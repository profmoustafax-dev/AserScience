import { GoogleGenAI } from '@google/genai';

function createClient(apiVersion?: 'v1beta') {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured on the server.');
  }
  return new GoogleGenAI({
    apiKey,
    ...(apiVersion ? { apiVersion } : {}),
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

let cachedAi: GoogleGenAI | null = null;
let cachedLiveAi: GoogleGenAI | null = null;
let cachedAudioAi: GoogleGenAI | null = null;

export function getAiClient(): GoogleGenAI {
  if (!cachedAi) {
    cachedAi = createClient();
  }
  return cachedAi;
}

export function getLiveAiClient(): GoogleGenAI {
  if (!cachedLiveAi) {
    cachedLiveAi = createClient('v1beta');
  }
  return cachedLiveAi;
}

export function getAudioAiClient(): GoogleGenAI {
  if (!cachedAudioAi) {
    cachedAudioAi = createClient('v1beta');
  }
  return cachedAudioAi;
}

export const AI_MODELS = {
  coach: 'gemini-helium',
  liveTts: 'gemini-4-live',
  transcribe: 'gemini-3.5-transcribe',
} as const;
