import type { Request, Response } from 'express';
import { AI_MODELS, getAudioAiClient } from './aiRouter.ts';

interface SttRequestBody {
  audioBase64?: string;
  mimeType?: string;
  language?: 'en' | 'ar' | 'auto';
  promptHint?: string;
}

const ALLOWED_MIME_PREFIXES = ['audio/webm', 'audio/mp4', 'audio/mpeg', 'audio/ogg', 'audio/wav', 'audio/x-m4a'];

function cleanMimeType(raw?: string): string {
  const base = (raw ?? 'audio/webm').split(';')[0].trim().toLowerCase();
  if (ALLOWED_MIME_PREFIXES.includes(base)) {
    return base;
  }
  return 'audio/webm';
}

export async function handleSttRequest(req: Request, res: Response): Promise<void> {
  try {
    const body = (req.body ?? {}) as SttRequestBody;
    const audioBase64 = typeof body.audioBase64 === 'string' ? body.audioBase64.trim() : '';
    const language = body.language ?? 'auto';
    const promptHint = typeof body.promptHint === 'string' ? body.promptHint.slice(0, 400) : '';
    const mimeType = cleanMimeType(body.mimeType);

    if (!audioBase64 || audioBase64.length < 40) {
      res.status(400).json({ error: 'Missing or empty audio payload.' });
      return;
    }

    // Path 1: Groq Whisper (matches shared Vercel fra1 server when GROQ_API_KEY is present)
    const groqKey = process.env.GROQ_API_KEY;
    if (groqKey) {
      const buffer = Buffer.from(audioBase64, 'base64');
      const ext = mimeType.includes('mp4') || mimeType.includes('m4a')
        ? 'm4a'
        : mimeType.includes('wav')
          ? 'wav'
          : mimeType.includes('ogg')
            ? 'ogg'
            : 'webm';
      const form = new FormData();
      form.append('file', new Blob([buffer], { type: mimeType }), `recording.${ext}`);
      form.append('model', 'whisper-large-v3-turbo');
      if (language === 'en' || language === 'ar') {
        form.append('language', language);
      }
      if (promptHint) {
        form.append('prompt', promptHint);
      }

      const groqRes = await fetch('https://api.groq.com/openai/v1/audio/transcriptions', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${groqKey}`,
        },
        body: form,
      });

      if (groqRes.ok) {
        const data = (await groqRes.json()) as { text?: string };
        res.status(200).json({ ok: true, text: (data.text ?? '').trim(), provider: 'groq' });
        return;
      }
    }

    // Path 2: Gemini Audio Transcription (AI Studio native server-side transcription)
    const audioAi = getAudioAiClient();
    const langInstruction =
      language === 'en'
        ? 'Transcribe this spoken English science exam answer cleanly as plain English text only. Do not add commentary.'
        : language === 'ar'
          ? 'Transcribe this spoken Egyptian Arabic (with any English science terms preserved in English) cleanly. Output only the transcript.'
          : 'Transcribe this speech accurately, keeping Egyptian Arabic in Arabic script and English scientific terms in English. Output only the transcript.';

    const fullPrompt = promptHint
      ? `${langInstruction}\nContext terms: ${promptHint}`
      : langInstruction;

    const interaction = await audioAi.interactions.create({
      model: AI_MODELS.transcribe,
      input: [
        {
          type: 'audio',
          data: audioBase64,
          mime_type: mimeType,
        },
        {
          type: 'text',
          text: fullPrompt,
        },
      ],
      store: false,
    });

    const text = (interaction.output_text ?? '').trim();
    res.status(200).json({ ok: true, text, provider: 'gemini' });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Speech transcription failed';
    res.status(502).json({ error: message });
  }
}
