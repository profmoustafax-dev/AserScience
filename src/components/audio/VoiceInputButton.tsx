import React, { useRef, useState } from 'react';
import { Loader2, Mic, Square } from 'lucide-react';
import { apiUrl } from '../../lib/apiConfig';

interface VoiceInputButtonProps {
  language?: 'en' | 'ar' | 'auto';
  promptHint?: string;
  label?: string;
  disabled?: boolean;
  onTranscript: (text: string) => void;
}

export const VoiceInputButton: React.FC<VoiceInputButtonProps> = ({
  language = 'en',
  promptHint,
  label = 'Speak',
  disabled = false,
  onTranscript,
}) => {
  const [recording, setRecording] = useState(false);
  const [transcribing, setTranscribing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);

  const stopStream = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
  };

  const handleToggle = async () => {
    if (disabled || transcribing) return;
    setError(null);

    if (recording && recorderRef.current) {
      recorderRef.current.stop();
      setRecording(false);
      return;
    }

    if (!navigator.mediaDevices?.getUserMedia) {
      setError('Microphone not supported in this browser.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      chunksRef.current = [];

      const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
        ? 'audio/webm;codecs=opus'
        : MediaRecorder.isTypeSupported('audio/webm')
          ? 'audio/webm'
          : 'audio/mp4';

      const recorder = new MediaRecorder(stream, { mimeType });
      recorderRef.current = recorder;

      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };

      recorder.onstop = async () => {
        stopStream();
        const blob = new Blob(chunksRef.current, { type: mimeType });
        if (blob.size < 400) {
          setError('Recording too short — hold and speak clearly.');
          return;
        }
        setTranscribing(true);
        try {
          const base64 = await new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onloadend = () => {
              const str = String(reader.result || '');
              resolve(str.includes(',') ? str.split(',')[1] : str);
            };
            reader.onerror = () => reject(new Error('Failed to read audio'));
            reader.readAsDataURL(blob);
          });

          const res = await fetch(apiUrl('/api/stt'), {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              audioBase64: base64,
              mimeType,
              language,
              promptHint,
            }),
          });
          if (!res.ok) throw new Error('Transcription failed');
          const data = (await res.json()) as { text?: string };
          if (data.text?.trim()) {
            onTranscript(data.text.trim());
          } else {
            setError('Could not catch speech — try again.');
          }
        } catch {
          setError('Voice recognition unavailable right now — type instead.');
        } finally {
          setTranscribing(false);
        }
      };

      recorder.start();
      setRecording(true);
    } catch {
      stopStream();
      setError('Allow microphone access to dictate.');
    }
  };

  return (
    <div className="inline-flex flex-col items-start gap-1">
      <button
        type="button"
        disabled={disabled || transcribing}
        onClick={handleToggle}
        className={`inline-flex items-center gap-1.5 min-h-[44px] px-3 rounded-xl border text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50 ${
          recording
            ? 'border-amber-400 bg-amber-500/20 text-amber-200'
            : 'border-slate-700 bg-slate-900/90 text-slate-200 hover:border-sky-500/60 hover:text-sky-300'
        }`}
      >
        {transcribing ? (
          <Loader2 className="w-4 h-4 animate-spin text-sky-400" />
        ) : recording ? (
          <Square className="w-3.5 h-3.5 fill-current text-amber-400" />
        ) : (
          <Mic className="w-4 h-4 text-sky-400" />
        )}
        <span>{transcribing ? 'Transcribing…' : recording ? 'Stop' : label}</span>
      </button>
      {error && <span className="text-[11px] text-amber-300">{error}</span>}
    </div>
  );
};
