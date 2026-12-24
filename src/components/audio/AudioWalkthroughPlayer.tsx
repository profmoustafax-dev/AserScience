import React, { useEffect, useRef, useState } from 'react';
import { Loader2, Pause, Play, RotateCcw, Volume2, FileText } from 'lucide-react';
import { apiUrl, assetUrl } from '../../lib/apiConfig';
import { getOfflineClip, putOfflineClip } from '../../lib/offlineAudioDb';
import { useAserStore } from '../../store/useAserStore';

interface AudioWalkthroughPlayerProps {
  audioFile?: string;
  scriptAr: string;
  mode?: 'ar-EG-male' | 'ar-EG-rescue';
  title?: string;
  onComplete?: () => void;
}

const SPEEDS: Array<1 | 1.15 | 1.25 | 1.5> = [1, 1.15, 1.25, 1.5];

export const AudioWalkthroughPlayer: React.FC<AudioWalkthroughPlayerProps> = ({
  audioFile,
  scriptAr,
  mode = 'ar-EG-male',
  title = 'Cairo Mentor Walkthrough',
  onComplete,
}) => {
  const playbackRate = useAserStore((s) => s.playbackRate);
  const setPlaybackRate = useAserStore((s) => s.setPlaybackRate);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const blobUrlRef = useRef<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [showScript, setShowScript] = useState(false);

  // Sync playbackRate + pitch preservation whenever rate changes
  useEffect(() => {
    const el = audioRef.current;
    if (el) {
      el.playbackRate = playbackRate;
      const extended = el as HTMLAudioElement & {
        preservesPitch?: boolean;
        webkitPreservesPitch?: boolean;
      };
      extended.preservesPitch = true;
      extended.webkitPreservesPitch = true;
    }
  }, [playbackRate]);

  // Cleanup when audioFile or script changes
  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
      }
      if (blobUrlRef.current) {
        URL.revokeObjectURL(blobUrlRef.current);
        blobUrlRef.current = null;
      }
    };
  }, [audioFile, scriptAr]);

  const applySpeedToElement = (el: HTMLAudioElement) => {
    el.playbackRate = playbackRate;
    const extended = el as HTMLAudioElement & {
      preservesPitch?: boolean;
      webkitPreservesPitch?: boolean;
    };
    extended.preservesPitch = true;
    extended.webkitPreservesPitch = true;
  };

  const storageKey = audioFile || `script:${mode}:${scriptAr.trim().slice(0, 80)}`;

  const fetchLiveTts = async (): Promise<Blob> => {
    const ac = new AbortController();
    const timer = window.setTimeout(() => ac.abort(), 90000);
    try {
      const res = await fetch(apiUrl('/api/tts'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: scriptAr,
          mode,
          voiceVariant: mode === 'ar-EG-rescue' ? 'Charon' : 'Orus',
        }),
        signal: ac.signal,
      });
      if (!res.ok) {
        throw new Error(`TTS failed (${res.status})`);
      }
      const blob = await res.blob();
      if (blob.size <= 512) throw new Error('Empty audio stream');
      return blob;
    } finally {
      window.clearTimeout(timer);
    }
  };

  const toBlobUrl = (blob: Blob): string => {
    if (blobUrlRef.current) {
      URL.revokeObjectURL(blobUrlRef.current);
    }
    const url = URL.createObjectURL(blob);
    blobUrlRef.current = url;
    return url;
  };

  const handleTogglePlay = async () => {
    setErrorMsg(null);
    const el = audioRef.current;
    if (!el) return;

    if (isPlaying) {
      el.pause();
      setIsPlaying(false);
      return;
    }

    // Resume if already loaded
    if (el.src && el.readyState >= 2 && !el.error) {
      applySpeedToElement(el);
      try {
        await el.play();
        setIsPlaying(true);
        return;
      } catch {
        // Fall through to reload
      }
    }

    setIsLoading(true);
    try {
      // 0. Check permanent IndexedDB offline store FIRST (0ms, iOS Safari Airplane-Mode safe!)
      let audioBlob: Blob | null = await getOfflineClip(storageKey);

      // 1. Try static .m4a file as Blob (avoids iOS Safari Range cache issues!)
      if (!audioBlob && audioFile) {
        const candidateUrl = assetUrl(audioFile);
        try {
          const res = await fetch(candidateUrl);
          const ctype = (res.headers.get('content-type') || '').toLowerCase();
          if (res.ok && (ctype.includes('audio') || ctype.includes('mp4') || ctype.includes('octet-stream'))) {
            const b = await res.blob();
            if (b.size > 512) audioBlob = b;
          }
        } catch {
          audioBlob = null;
        }
      }

      // 2. Fallback to live Vercel /api/tts
      if (!audioBlob) {
        audioBlob = await fetchLiveTts();
      }

      void putOfflineClip(storageKey, audioBlob);
      const playableUrl = toBlobUrl(audioBlob);

      el.src = playableUrl;
      el.load();
      applySpeedToElement(el);
      await el.play();
      setIsPlaying(true);
    } catch {
      setErrorMsg('Audio unavailable right now — open the Arabic script below to read the briefing.');
      setShowScript(true);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRestart = async () => {
    const el = audioRef.current;
    if (!el || !el.src) {
      void handleTogglePlay();
      return;
    }
    el.currentTime = 0;
    applySpeedToElement(el);
    try {
      await el.play();
      setIsPlaying(true);
    } catch {
      setIsPlaying(false);
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = Number(e.target.value);
    if (audioRef.current) {
      audioRef.current.currentTime = val;
      setCurrentTime(val);
    }
  };

  const formatSec = (s: number) => {
    if (!Number.isFinite(s) || s <= 0) return '0:00';
    const m = Math.floor(s / 60);
    const sec = Math.floor(s % 60);
    return `${m}:${sec.toString().padStart(2, '0')}`;
  };

  return (
    <div className="rounded-xl border border-slate-700/80 bg-slate-800/80 p-3.5 space-y-3">
      <audio
        ref={audioRef}
        preload="none"
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => {
          setDuration(e.currentTarget.duration);
          applySpeedToElement(e.currentTarget);
        }}
        onEnded={() => {
          setIsPlaying(false);
          onComplete?.();
        }}
        onPause={() => setIsPlaying(false)}
        onPlay={() => setIsPlaying(true)}
      />

      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-sky-500/15 border border-sky-500/30 flex items-center justify-center shrink-0">
            <Volume2 className="w-4 h-4 text-sky-400" />
          </div>
          <div className="min-w-0">
            <div className="text-xs font-semibold text-slate-100 truncate">{title}</div>
            <div className="text-[11px] text-slate-400">Egyptian Arabic · English Exam Terms</div>
          </div>
        </div>

        {/* Speed Selector (Default 1.15x) */}
        <div className="flex items-center gap-1 bg-slate-900/90 p-0.5 rounded-lg border border-slate-700/80 shrink-0">
          {SPEEDS.map((spd) => (
            <button
              key={spd}
              type="button"
              onClick={() => setPlaybackRate(spd)}
              className={`px-1.5 py-1 rounded-md text-[11px] font-mono-num font-semibold transition-colors cursor-pointer ${
                playbackRate === spd
                  ? 'bg-sky-500 text-slate-950'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {spd}×
            </button>
          ))}
        </div>
      </div>

      {/* Controls & Scrubber */}
      <div className="flex items-center gap-2.5">
        <button
          type="button"
          onClick={handleTogglePlay}
          disabled={isLoading}
          className="inline-flex items-center justify-center gap-2 min-h-[48px] px-4 rounded-xl bg-sky-500 hover:bg-sky-400 active:scale-[0.98] text-slate-950 font-semibold text-sm transition-all cursor-pointer disabled:opacity-70 shrink-0"
        >
          {isLoading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : isPlaying ? (
            <Pause className="w-4 h-4 fill-current" />
          ) : (
            <Play className="w-4 h-4 fill-current" />
          )}
          <span>{isLoading ? 'Loading…' : isPlaying ? 'Pause' : 'Listen'}</span>
        </button>

        <button
          type="button"
          onClick={handleRestart}
          aria-label="Restart audio"
          className="inline-flex items-center justify-center w-11 h-12 rounded-xl border border-slate-700 bg-slate-900/70 text-slate-300 hover:text-white hover:border-slate-600 cursor-pointer shrink-0"
        >
          <RotateCcw className="w-4 h-4" />
        </button>

        <div className="flex-1 min-w-0 space-y-1">
          <input
            type="range"
            min={0}
            max={duration || 1}
            step={0.1}
            value={currentTime}
            onChange={handleSeek}
            aria-label="Audio progress"
            className="w-full accent-sky-400 h-1.5 bg-slate-700 rounded-lg cursor-pointer"
          />
          <div className="flex justify-between text-[11px] font-mono-num text-slate-400">
            <span>{formatSec(currentTime)}</span>
            <span>{duration > 0 ? formatSec(duration) : 'Ready'}</span>
          </div>
        </div>
      </div>

      {errorMsg && (
        <div className="text-xs text-amber-300 bg-amber-500/10 border border-amber-500/30 rounded-lg px-3 py-2">
          {errorMsg}
        </div>
      )}

      {/* Optional Transcript Toggle */}
      <div>
        <button
          type="button"
          onClick={() => setShowScript((v) => !v)}
          className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-sky-300 transition-colors cursor-pointer"
        >
          <FileText className="w-3.5 h-3.5" />
          <span>{showScript ? 'Hide Arabic Walkthrough Text' : 'Read Arabic Walkthrough Text'}</span>
        </button>
        {showScript && (
          <div
            dir="rtl"
            className="mt-2 p-3 rounded-lg bg-slate-900/90 border border-slate-700/70 text-sm leading-relaxed text-slate-200 font-arabic"
          >
            {scriptAr}
          </div>
        )}
      </div>
    </div>
  );
};
