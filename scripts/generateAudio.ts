import 'dotenv/config';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { ARCHETYPES } from '../src/data/archetypes.ts';
import { RESCUES } from '../src/data/rescues.ts';
import {
  SAMPLE_RATE,
  synthesizeGeminiLivePcm,
  wrapPcmToWav,
} from '../server/handlers/ttsHandler.ts';

const execFileAsync = promisify(execFile);

interface AudioJob {
  id: string;
  outRelPath: string;
  scriptAr: string;
  voice: 'Orus' | 'Charon';
}

async function encodeWavToM4a(wavPath: string, m4aPath: string): Promise<void> {
  await execFileAsync('ffmpeg', [
    '-y',
    '-i',
    wavPath,
    '-af',
    'loudnorm=I=-16:TP=-1.5:LRA=11',
    '-ar',
    '24000',
    '-ac',
    '1',
    '-c:a',
    'aac',
    '-b:a',
    '32k',
    '-movflags',
    '+faststart',
    m4aPath,
  ]);
}

async function getDurationSec(filePath: string): Promise<number> {
  try {
    const { stdout } = await execFileAsync('ffprobe', [
      '-v',
      'error',
      '-show_entries',
      'format=duration',
      '-of',
      'default=noprint_wrappers=1:nokey=1',
      filePath,
    ]);
    return Math.round(Number(stdout.trim()) * 10) / 10;
  } catch {
    return 0;
  }
}

async function runJob(job: AudioJob, force: boolean): Promise<{ id: string; ok: boolean; bytes: number; sec: number; err?: string }> {
  const outPath = path.resolve(process.cwd(), 'public', job.outRelPath);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });

  if (!force && fs.existsSync(outPath) && fs.statSync(outPath).size > 5000) {
    const sec = await getDurationSec(outPath);
    return { id: job.id, ok: true, bytes: fs.statSync(outPath).size, sec };
  }

  const tmpWav = path.join(os.tmpdir(), `aser_${job.id}_${Date.now()}.wav`);
  try {
    const pcm = await synthesizeGeminiLivePcm(job.scriptAr, job.voice);
    const wav = wrapPcmToWav(pcm, SAMPLE_RATE);
    fs.writeFileSync(tmpWav, wav);
    await encodeWavToM4a(tmpWav, outPath);
    const bytes = fs.statSync(outPath).size;
    const sec = await getDurationSec(outPath);
    return { id: job.id, ok: true, bytes, sec };
  } catch (err) {
    return {
      id: job.id,
      ok: false,
      bytes: 0,
      sec: 0,
      err: err instanceof Error ? err.message : String(err),
    };
  } finally {
    if (fs.existsSync(tmpWav)) {
      fs.unlinkSync(tmpWav);
    }
  }
}

async function main() {
  const force = process.argv.includes('--force');
  const limitArg = process.argv.find((a) => a.startsWith('--limit='));
  const limit = limitArg ? Math.max(1, Number(limitArg.split('=')[1])) : Infinity;

  const allJobs: AudioJob[] = [
    ...ARCHETYPES.map((a) => ({
      id: a.id,
      outRelPath: a.audioFile,
      scriptAr: a.audioScriptAr,
      voice: 'Orus' as const,
    })),
    ...RESCUES.map((r) => ({
      id: r.id,
      outRelPath: r.audioFile,
      scriptAr: r.audioScriptAr,
      voice: 'Charon' as const,
    })),
  ];

  const pendingJobs = allJobs.filter((j) => {
    const outPath = path.resolve(process.cwd(), 'public', j.outRelPath);
    return force || !fs.existsSync(outPath) || fs.statSync(outPath).size <= 5000;
  });

  const jobs = Number.isFinite(limit) ? pendingJobs.slice(0, limit) : pendingJobs;
  console.log(
    `Pending ${pendingJobs.length}/${allJobs.length} clips — processing ${jobs.length} in this batch (32 kbps mono AAC-LC, 24kHz, -16 LUFS)...`,
  );

  const concurrency = 2;
  const results: Array<{ id: string; ok: boolean; bytes: number; sec: number; err?: string }> = [];
  let cursor = 0;

  async function worker() {
    while (cursor < jobs.length) {
      const idx = cursor++;
      const job = jobs[idx];
      const res = await runJob(job, force);
      results.push(res);
      if (res.ok) {
        console.log(`  [OK] ${res.id} -> ${(res.bytes / 1024).toFixed(1)} KB (${res.sec}s)`);
      } else {
        console.error(`  [FAIL] ${res.id}: ${res.err}`);
      }
    }
  }

  await Promise.all(Array.from({ length: concurrency }, () => worker()));

  const okCount = results.filter((r) => r.ok).length;
  const totalBytes = results.reduce((sum, r) => sum + r.bytes, 0);
  console.log(
    `\nDone: ${okCount}/${jobs.length} clips ready · Total size: ${(totalBytes / (1024 * 1024)).toFixed(2)} MB`,
  );

  if (okCount < jobs.length) {
    process.exitCode = 1;
  }
}

void main();
