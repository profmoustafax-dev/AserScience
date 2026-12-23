import dns from 'node:dns';
import { Modality, ThinkingLevel, type LiveServerMessage } from '@google/genai';
import { MsEdgeTTS, OUTPUT_FORMAT } from 'msedge-tts';
import type { Request, Response } from 'express';
import { AI_MODELS, getLiveAiClient } from './aiRouter.ts';

try {
  dns.setDefaultResultOrder('ipv4first');
} catch {
  // Ignore if runtime restricts DNS order
}

export const MAX_TTS_CHARS = 3500;
export const SPEECH_CHUNK_MAX = 150;
export const SAMPLE_RATE = 24000;
export const TRAILING_SILENCE_MS = 450;

const FORMULA_REPLACEMENTS: Array<[RegExp, string]> = [
  [/H₂SO₄/g, 'sulfuric acid'],
  [/ZnSO₄/g, 'zinc sulfate'],
  [/CuSO₄/g, 'copper sulfate'],
  [/MgCl₂/g, 'magnesium chloride'],
  [/ZnCl₂/g, 'zinc chloride'],
  [/CaCl₂/g, 'calcium chloride'],
  [/CaCO₃/g, 'calcium carbonate'],
  [/Na₂CO₃/g, 'sodium carbonate'],
  [/NaOH/g, 'sodium hydroxide'],
  [/Mg\(OH\)₂/g, 'magnesium hydroxide'],
  [/Ca\(OH\)₂/g, 'calcium hydroxide'],
  [/AgNO₃/g, 'silver nitrate'],
  [/NaNO₃/g, 'sodium nitrate'],
  [/AgCl/g, 'silver chloride'],
  [/NaCl/g, 'sodium chloride'],
  [/HgO/g, 'mercury oxide'],
  [/MgO/g, 'magnesium oxide'],
  [/HCl/g, 'hydrochloric acid'],
  [/CH₄/g, 'methane'],
  [/CO₂/g, 'C O two'],
  [/SO₂/g, 'S O two'],
  [/NO₂/g, 'N O two'],
  [/H₂O/g, 'H two O'],
  [/O₂/g, 'O two'],
  [/H₂/g, 'H two'],
  [/\bCO\b/g, 'carbon monoxide'],
  [/Cu²⁺/g, 'copper two plus ions'],
  [/Zn²⁺/g, 'zinc two plus ions'],
  [/Mg²⁺/g, 'magnesium two plus ions'],
  [/Pb²⁺/g, 'lead two plus ions'],
  [/H⁺/g, 'hydrogen ions'],
  [/e⁻/g, 'electrons'],
  [/↑/g, ' gas evolves '],
  [/↓/g, ' precipitate '],
  [/Ω/g, ' ohm '],
  [/Δ/g, ' with heating '],
  [/→/g, ' gives '],
  [/e\.m\.f\./gi, 'electromotive force'],
  [/kWh/g, 'kilowatt hour'],
  [/\bReq\b/g, 'R equivalent'],
];

export function normalizeScienceSpeech(raw: string): string {
  let out = raw;
  for (const [pattern, replacement] of FORMULA_REPLACEMENTS) {
    out = out.replace(pattern, replacement);
  }
  return out;
}

export function sanitizeSpeechText(raw: string): string {
  const normalized = normalizeScienceSpeech(String(raw ?? ''))
    .replace(/[*_`#~^<>[\]]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return normalized.slice(0, MAX_TTS_CHARS);
}

export function splitSpeechChunks(text: string, maxLen = SPEECH_CHUNK_MAX): string[] {
  const clean = sanitizeSpeechText(text);
  if (!clean) return [];
  if (clean.length <= maxLen) return [clean];

  const sentenceUnits = clean
    .split(/(?<=[.!?؟،,;:])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const chunks: string[] = [];
  let current = '';

  const pushWordSplit = (segment: string) => {
    const words = segment.split(/\s+/);
    let buf = '';
    for (const word of words) {
      if (!buf) {
        buf = word;
      } else if ((buf + ' ' + word).length <= maxLen) {
        buf += ' ' + word;
      } else {
        chunks.push(buf);
        buf = word;
      }
    }
    if (buf) chunks.push(buf);
  };

  for (const unit of sentenceUnits) {
    if (unit.length > maxLen) {
      if (current) {
        chunks.push(current);
        current = '';
      }
      pushWordSplit(unit);
      continue;
    }
    if (!current) {
      current = unit;
    } else if ((current + ' ' + unit).length <= maxLen) {
      current += ' ' + unit;
    } else {
      chunks.push(current);
      current = unit;
    }
  }
  if (current) chunks.push(current);
  return chunks;
}

export function wrapPcmToWav(pcm: Buffer, sampleRate = SAMPLE_RATE): Buffer {
  const numChannels = 1;
  const bitsPerSample = 16;
  const byteRate = (sampleRate * numChannels * bitsPerSample) / 8;
  const blockAlign = (numChannels * bitsPerSample) / 8;
  const header = Buffer.alloc(44);

  header.write('RIFF', 0);
  header.writeUInt32LE(36 + pcm.length, 4);
  header.write('WAVE', 8);
  header.write('fmt ', 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(numChannels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(blockAlign, 32);
  header.writeUInt16LE(bitsPerSample, 34);
  header.write('data', 36);
  header.writeUInt32LE(pcm.length, 40);

  return Buffer.concat([header, pcm]);
}

async function synthesizeChunkWithGeminiLive(
  chunk: string,
  voiceName: 'Orus' | 'Charon',
): Promise<Buffer> {
  const liveAi = getLiveAiClient();
  return new Promise<Buffer>((resolve, reject) => {
    const pcmBuffers: Buffer[] = [];
    let settled = false;
    let sessionRef: { close: () => void; sendClientContent: (arg: unknown) => void } | null = null;

    const finish = (err?: Error) => {
      if (settled) return;
      settled = true;
      clearTimeout(timeoutId);
      try {
        sessionRef?.close();
      } catch {
        // Ignore close errors
      }
      if (err) {
        reject(err);
      } else {
        resolve(Buffer.concat(pcmBuffers));
      }
    };

    const timeoutId = setTimeout(() => {
      if (pcmBuffers.length > 0) {
        finish();
      } else {
        finish(new Error('Gemini Live TTS chunk timed out'));
      }
    }, 28000);

    liveAi.live
      .connect({
        model: AI_MODELS.liveTts,
        config: {
          responseModalities: [Modality.AUDIO],
          thinkingConfig: {
            thinkingLevel: ThinkingLevel.MINIMAL,
          },
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: {
                voiceName,
              },
            },
          },
          systemInstruction:
            'You are a voice-over reader for a 16-year-old Egyptian Prep 3 Science student. Speak in lively, brisk, natural Cairo Egyptian Arabic male accent while pronouncing all English scientific terms clearly in natural English. Read ONLY the exact text inside <read>...</read> verbatim from the very first word to the very last word without adding greetings, commentary, or skipping a single word.',
        },
        callbacks: {
          onmessage: (message: LiveServerMessage) => {
            const parts = message.serverContent?.modelTurn?.parts ?? [];
            for (const part of parts) {
              if (part.inlineData?.data) {
                pcmBuffers.push(Buffer.from(part.inlineData.data, 'base64'));
              }
            }
            if (message.serverContent?.turnComplete) {
              finish();
            }
          },
          onerror: (event: unknown) => {
            const msg = event instanceof Error ? event.message : 'Gemini Live socket error';
            finish(new Error(msg));
          },
          onclose: () => {
            if (!settled) {
              if (pcmBuffers.length > 0) {
                finish();
              } else {
                finish(new Error('Gemini Live closed before delivering audio'));
              }
            }
          },
        },
      })
      .then((session) => {
        sessionRef = session as unknown as {
          close: () => void;
          sendClientContent: (arg: unknown) => void;
        };
        if (settled) {
          try {
            session.close();
          } catch {
            // ignore
          }
          return;
        }
        session.sendClientContent({
          turns: [
            {
              role: 'user',
              parts: [{ text: `<read>${chunk}</read>` }],
            },
          ],
          turnComplete: true,
        });
      })
      .catch((err) => {
        finish(err instanceof Error ? err : new Error(String(err)));
      });
  });
}

export async function synthesizeGeminiLivePcm(
  text: string,
  voiceName: 'Orus' | 'Charon' = 'Orus',
): Promise<Buffer> {
  const chunks = splitSpeechChunks(text, SPEECH_CHUNK_MAX);
  if (chunks.length === 0) {
    throw new Error('No speakable text provided');
  }

  const allPcm: Buffer[] = [];
  const interChunkPause = Buffer.alloc(Math.round(SAMPLE_RATE * 2 * 0.12));

  for (let i = 0; i < chunks.length; i++) {
    const chunk = chunks[i];
    const minExpectedBytes = Math.max(12000, Math.round(chunk.length * 1050));
    let bestBuffer: Buffer = Buffer.alloc(0);

    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        const pcm = await synthesizeChunkWithGeminiLive(chunk, voiceName);
        if (pcm.length > bestBuffer.length) {
          bestBuffer = pcm;
        }
        if (pcm.length >= minExpectedBytes) {
          break;
        }
      } catch (err) {
        if (attempt === 3 && bestBuffer.length === 0) {
          throw err;
        }
      }
      await new Promise((r) => setTimeout(r, 250 * attempt));
    }

    if (bestBuffer.length === 0) {
      throw new Error(`Empty PCM output for chunk ${i + 1}`);
    }
    allPcm.push(bestBuffer);
    if (i < chunks.length - 1) {
      allPcm.push(interChunkPause);
    }
  }

  // Append 450 ms trailing silence PCM before WAV wrapping / AAC encoding so final word never clips
  const trailingSilence = Buffer.alloc(Math.round(SAMPLE_RATE * 2 * (TRAILING_SILENCE_MS / 1000)));
  allPcm.push(trailingSilence);
  return Buffer.concat(allPcm);
}

export async function synthesizeEnglishTermMp3(term: string): Promise<Buffer> {
  const clean = sanitizeSpeechText(term).slice(0, 260);
  if (!clean) {
    throw new Error('Empty term');
  }
  const tts = new MsEdgeTTS();
  await tts.setMetadata('en-US-GuyNeural', OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);
  const { audioStream } = tts.toStream(clean);
  const chunks: Buffer[] = [];
  for await (const chunk of audioStream) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  return Buffer.concat(chunks);
}

export async function handleTtsRequest(req: Request, res: Response): Promise<void> {
  try {
    const body = (req.body ?? {}) as {
      text?: string;
      mode?: 'ar-EG-male' | 'ar-EG-rescue' | 'en-term';
    };
    const rawText = typeof body.text === 'string' ? body.text.trim() : '';
    const mode = body.mode ?? 'ar-EG-male';

    if (!rawText) {
      res.status(400).json({ error: 'Missing text for speech synthesis.' });
      return;
    }

    if (mode === 'en-term') {
      const mp3 = await synthesizeEnglishTermMp3(rawText);
      res.setHeader('Content-Type', 'audio/mpeg');
      res.setHeader('Cache-Control', 'public, max-age=86400');
      res.status(200).send(mp3);
      return;
    }

    const voiceName: 'Orus' | 'Charon' = mode === 'ar-EG-rescue' ? 'Charon' : 'Orus';
    const pcm = await synthesizeGeminiLivePcm(rawText, voiceName);
    const wav = wrapPcmToWav(pcm, SAMPLE_RATE);

    res.setHeader('Content-Type', 'audio/wav');
    res.setHeader('Cache-Control', 'no-store');
    res.status(200).send(wav);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'TTS synthesis failed';
    res.status(502).json({ error: message });
  }
}
