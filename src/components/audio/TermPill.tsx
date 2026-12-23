import React, { useState } from 'react';
import { Loader2, Volume2 } from 'lucide-react';
import { apiUrl } from '../../lib/apiConfig';

const termAudioCache = new Map<string, string>();
let activeTermAudio: HTMLAudioElement | null = null;

interface TermPillProps {
  term: string;
  arabicCue?: string;
}

export const TermPillButton: React.FC<TermPillProps> = ({ term, arabicCue }) => {
  const [loading, setLoading] = useState(false);
  const [playing, setPlaying] = useState(false);

  const speakTerm = async () => {
    try {
      if (activeTermAudio) {
        activeTermAudio.pause();
        activeTermAudio = null;
      }

      let url = termAudioCache.get(term);
      if (!url) {
        setLoading(true);
        const res = await fetch(apiUrl('/api/tts'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: term, mode: 'en-term' }),
        });
        if (!res.ok) throw new Error('Term TTS failed');
        const blob = await res.blob();
        url = URL.createObjectURL(blob);
        termAudioCache.set(term, url);
        setLoading(false);
      }

      const audio = new Audio(url);
      activeTermAudio = audio;
      setPlaying(true);
      audio.onended = () => setPlaying(false);
      audio.onerror = () => setPlaying(false);
      await audio.play();
    } catch {
      setLoading(false);
      setPlaying(false);
    }
  };

  return (
    <button
      type="button"
      onClick={speakTerm}
      className={`inline-flex items-center gap-1.5 min-h-[38px] px-2.5 py-1.5 rounded-lg border text-xs transition-colors cursor-pointer ${
        playing
          ? 'border-sky-400 bg-sky-500/20 text-sky-200'
          : 'border-slate-700 bg-slate-900/90 text-slate-100 hover:border-sky-500/60 hover:bg-slate-800'
      }`}
      title={`Listen to pronunciation of ${term}`}
    >
      {loading ? (
        <Loader2 className="w-3.5 h-3.5 text-sky-400 animate-spin shrink-0" />
      ) : (
        <Volume2 className={`w-3.5 h-3.5 shrink-0 ${playing ? 'text-sky-300' : 'text-sky-400'}`} />
      )}
      <bdi dir="ltr" lang="en" translate="no" className="font-semibold tracking-tight">
        {term}
      </bdi>
      {arabicCue && (
        <span dir="rtl" className="text-[11px] text-slate-400 font-arabic border-r border-slate-700 pr-1.5">
          {arabicCue}
        </span>
      )}
    </button>
  );
};
