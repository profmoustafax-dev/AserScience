import React, { useRef, useState } from 'react';
import { Loader2, Lock, Send, Volume2, X, Square } from 'lucide-react';
import { apiUrl, SUBJECT_CONFIG } from '../../lib/apiConfig';
import { useAserStore } from '../../store/useAserStore';
import { VoiceInputButton } from '../audio/VoiceInputButton';

interface TutorMessage {
  id: string;
  role: 'user' | 'tutor';
  text: string;
}

interface AskTutorDrawerProps {
  open: boolean;
  onClose: () => void;
}

const QUICK_CHIPS = [
  'Explain another way',
  'What does this button do?',
  'Give me the exam trap here',
];

export const AskTutorDrawer: React.FC<AskTutorDrawerProps> = ({ open, onClose }) => {
  const screenContext = useAserStore((s) => s.screenContext);
  const playbackRate = useAserStore((s) => s.playbackRate);

  const [messages, setMessages] = useState<TutorMessage[]>([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [loadingAudioId, setLoadingAudioId] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const blobRef = useRef<string | null>(null);

  if (!open) return null;

  const stopAudio = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    if (blobRef.current) {
      URL.revokeObjectURL(blobRef.current);
      blobRef.current = null;
    }
    setSpeakingId(null);
  };

  const handleClose = () => {
    stopAudio();
    onClose();
  };

  const ask = async (questionText: string) => {
    const q = questionText.trim();
    if (!q || sending) return;

    const userMsg: TutorMessage = { id: `u-${Date.now()}`, role: 'user', text: q };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setSending(true);

    try {
      const res = await fetch(apiUrl('/api/coach'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          requestKind: 'ask_tutor',
          subjectId: SUBJECT_CONFIG.subjectId,
          studentAlias: SUBJECT_CONFIG.studentAlias,
          currentScreen: screenContext.currentScreen,
          currentArchetypeId: screenContext.currentArchetypeId,
          currentArchetypeTitle: screenContext.currentArchetypeTitle,
          currentAudioScript: screenContext.currentAudioScript,
          visibleControls: screenContext.visibleControls,
          isSealedExam: screenContext.isSealedExam,
          question: q,
        }),
      });
      if (!res.ok) throw new Error('Coach unavailable');
      const data = (await res.json()) as { reply?: string };
      const replyText =
        data.reply?.trim() ||
        'بص يا آسر، الاتصال بالـ AI متقطع لحظة. راجع الـ Whiteboard اللي قدامك أو جرّب تسأل تاني كمان ثانية.';

      setMessages((prev) => [
        ...prev,
        { id: `t-${Date.now()}`, role: 'tutor', text: replyText },
      ]);
    } catch {
      const fallback = screenContext.isSealedExam
        ? 'بص يا آسر، إنت جوه Sealed Mirror Exam دلوقتي، فالمساعدة مقتصرة بس على استخدام زراير الشاشة. استخدم الأسهم للتنقل وSubmit لما تخلص.'
        : 'الاتصال مش مستقر دلوقتي يا آسر — راجع الـ Visual Blueprint والـ MOE Gold Answer في الشاشة، وجرّب Ask Tutor لما النت يرجع.';
      setMessages((prev) => [
        ...prev,
        { id: `t-${Date.now()}`, role: 'tutor', text: fallback },
      ]);
    } finally {
      setSending(false);
    }
  };

  const speakMessage = async (msg: TutorMessage) => {
    if (speakingId === msg.id) {
      stopAudio();
      return;
    }
    stopAudio();
    setLoadingAudioId(msg.id);
    try {
      const res = await fetch(apiUrl('/api/tts'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: msg.text, mode: 'ar-EG-male' }),
      });
      if (!res.ok) throw new Error('TTS failed');
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      blobRef.current = url;
      const audio = new Audio(url);
      audio.playbackRate = playbackRate;
      const ext = audio as HTMLAudioElement & {
        preservesPitch?: boolean;
        webkitPreservesPitch?: boolean;
      };
      ext.preservesPitch = true;
      ext.webkitPreservesPitch = true;
      audioRef.current = audio;
      setSpeakingId(msg.id);
      audio.onended = () => setSpeakingId(null);
      audio.onerror = () => setSpeakingId(null);
      await audio.play();
    } catch {
      setSpeakingId(null);
    } finally {
      setLoadingAudioId(null);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Ask Tutor"
    >
      <div className="w-full max-w-md bg-[#0F172A] border-l border-slate-800 h-full flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between gap-2 px-4 py-3.5 border-b border-slate-800 bg-slate-900/80">
          <div className="min-w-0">
            <div className="text-sm font-bold text-slate-100">Ask Tutor</div>
            <div className="text-[11px] text-slate-400 truncate">
              {screenContext.currentArchetypeId
                ? `Context: ${screenContext.currentArchetypeId} · ${screenContext.currentArchetypeTitle ?? ''}`
                : `Screen: ${screenContext.currentScreen}`}
            </div>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close Ask Tutor"
            className="w-10 h-10 rounded-xl border border-slate-700 bg-slate-800 text-slate-200 flex items-center justify-center hover:bg-slate-700 cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Hermetic Exam Guard Notice */}
        {screenContext.isSealedExam && (
          <div className="mx-4 mt-3 rounded-xl border border-amber-500/40 bg-amber-500/10 px-3 py-2.5 flex items-start gap-2.5 text-xs text-amber-200">
            <Lock className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold">Sealed Mirror Exam Lock Active:</span> Science hints
              and answers are disabled until you submit. UI navigation help remains available.
            </div>
          </div>
        )}

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
          {messages.length === 0 && (
            <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3.5 space-y-2">
              <div dir="rtl" className="text-sm text-slate-200 font-arabic leading-relaxed">
                بص يا آسر — اسألني في أي خطوة في الشاشة دي، سواء بصوتك أو بالكتابة، أو اختار سؤال سريع تحت.
              </div>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {QUICK_CHIPS.map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => void ask(chip)}
                    className="min-h-[38px] px-3 py-1.5 rounded-lg border border-sky-500/40 bg-sky-500/10 hover:bg-sky-500/20 text-sky-200 text-xs font-medium cursor-pointer"
                  >
                    {chip}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((m) => (
            <div
              key={m.id}
              className={`rounded-xl p-3 space-y-2 ${
                m.role === 'user'
                  ? 'ml-8 bg-sky-500/15 border border-sky-500/35 text-slate-100'
                  : 'mr-4 bg-slate-800/90 border border-slate-700 text-slate-100'
              }`}
            >
              <div
                dir="auto"
                className={`text-sm leading-relaxed whitespace-pre-wrap ${
                  m.role === 'tutor' ? 'font-arabic' : ''
                }`}
              >
                {m.text}
              </div>
              {m.role === 'tutor' && (
                <div className="pt-1 flex justify-end">
                  <button
                    type="button"
                    onClick={() => void speakMessage(m)}
                    disabled={loadingAudioId === m.id}
                    className="inline-flex items-center gap-1.5 min-h-[34px] px-2.5 rounded-lg border border-sky-500/40 bg-sky-500/10 hover:bg-sky-500/20 text-sky-200 text-xs font-semibold cursor-pointer"
                  >
                    {loadingAudioId === m.id ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : speakingId === m.id ? (
                      <Square className="w-3 h-3 fill-current text-amber-300" />
                    ) : (
                      <Volume2 className="w-3.5 h-3.5 text-sky-400" />
                    )}
                    <span>{speakingId === m.id ? 'Stop' : `Listen (${playbackRate}×)`}</span>
                  </button>
                </div>
              )}
            </div>
          ))}

          {sending && (
            <div className="mr-8 rounded-xl border border-slate-800 bg-slate-900/70 px-3.5 py-3 flex items-center gap-2 text-xs text-slate-300">
              <Loader2 className="w-4 h-4 animate-spin text-sky-400" />
              <span>Preparing explanation…</span>
            </div>
          )}
        </div>

        {/* Quick Chips Row when conversation started */}
        {messages.length > 0 && (
          <div className="px-4 py-2 border-t border-slate-800/80 flex gap-1.5 overflow-x-auto">
            {QUICK_CHIPS.map((chip) => (
              <button
                key={chip}
                type="button"
                disabled={sending}
                onClick={() => void ask(chip)}
                className="shrink-0 min-h-[34px] px-2.5 rounded-lg border border-slate-700 bg-slate-900 hover:border-sky-500/50 text-slate-300 text-xs cursor-pointer"
              >
                {chip}
              </button>
            ))}
          </div>
        )}

        {/* Input Composer */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void ask(input);
          }}
          className="p-3 border-t border-slate-800 bg-slate-900/90 space-y-2 pb-safe"
        >
          <div className="flex items-center gap-2">
            <input
              type="text"
              dir="auto"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask in Arabic or English…"
              className="flex-1 min-h-[46px] px-3.5 rounded-xl border border-slate-700 bg-slate-950 text-sm text-slate-100 placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
            />
            <button
              type="submit"
              disabled={sending || !input.trim()}
              aria-label="Send question"
              className="w-12 h-[46px] rounded-xl bg-sky-500 hover:bg-sky-400 disabled:opacity-50 text-slate-950 flex items-center justify-center cursor-pointer shrink-0"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
          <div className="flex items-center justify-between">
            <VoiceInputButton
              language="auto"
              label="Speak Question"
              promptHint="Egyptian Arabic and English Prep 3 Science question"
              onTranscript={(spoken) => setInput((prev) => (prev ? `${prev} ${spoken}` : spoken))}
            />
            <span className="text-[11px] text-slate-500">Cairo mentor · English exam terms</span>
          </div>
        </form>
      </div>
    </div>
  );
};
