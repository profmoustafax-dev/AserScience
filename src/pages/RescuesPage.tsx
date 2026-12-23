import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Clock, Wrench } from 'lucide-react';
import { RESCUES } from '../data/rescues';
import { useAserStore } from '../store/useAserStore';
import { RescueWhiteboard } from '../components/whiteboards/ScienceWhiteboards';
import { AudioWalkthroughPlayer } from '../components/audio/AudioWalkthroughPlayer';
import { TermPillButton } from '../components/audio/TermPill';
import type { ArchetypeId, RescueId } from '../types/science';

export const RescuesPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const completedRescues = useAserStore((s) => s.completedRescues);
  const markRescueCompleted = useAserStore((s) => s.markRescueCompleted);
  const clearSuspendedCheckpoint = useAserStore((s) => s.clearSuspendedCheckpoint);
  const setScreenContext = useAserStore((s) => s.setScreenContext);

  const selectedId = (searchParams.get('id') as RescueId | null) ?? 'T01';
  const fromArchetype = searchParams.get('from') as ArchetypeId | null;
  const fromQ = searchParams.get('q') ?? '0';

  const activeRescue = RESCUES.find((r) => r.id === selectedId) ?? RESCUES[0];

  const [picked, setPicked] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    setPicked(null);
    setChecked(false);
  }, [activeRescue.id]);

  useEffect(() => {
    setScreenContext({
      currentScreen: `90-Second Tool Unlock: ${activeRescue.id}`,
      currentArchetypeId: fromArchetype,
      currentArchetypeTitle: activeRescue.title,
      currentAudioScript: activeRescue.audioScriptAr,
      visibleControls: ['Rescue Selector T01–T06', 'Audio Player', 'Quick Check', 'Return to Checkpoint'],
      isSealedExam: false,
    });
  }, [activeRescue, fromArchetype, setScreenContext]);

  const handleCheck = () => {
    if (picked === null) return;
    setChecked(true);
    if (picked === activeRescue.quickCheck.correctIndex) {
      markRescueCompleted(activeRescue.id);
    }
  };

  const handleReturnToCheckpoint = () => {
    if (!fromArchetype) return;
    clearSuspendedCheckpoint(fromArchetype);
    navigate(`/archetype/${fromArchetype}?tab=practice&q=${fromQ}`);
  };

  return (
    <div className="max-w-3xl mx-auto px-3.5 sm:px-5 py-5 space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-100 flex items-center gap-2">
            <Wrench className="w-5 h-5 text-sky-400" />
            <span>90-Second Tool Unlocks</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Fast precision skills to lock 0.5-mark mechanics whenever a question slows you down.
          </p>
        </div>
      </div>

      {/* Return to Suspended Checkpoint CTA */}
      {fromArchetype && (
        <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-3 flex items-center justify-between gap-3">
          <div className="text-xs text-emerald-200">
            Paused at <span className="font-mono-num font-bold">{fromArchetype}</span> · Q
            {Number(fromQ) + 1}
          </div>
          <button
            type="button"
            onClick={handleReturnToCheckpoint}
            className="shrink-0 min-h-[40px] px-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Return to Checkpoint</span>
          </button>
        </div>
      )}

      {/* T01–T06 Selector Strip */}
      <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
        {RESCUES.map((r) => {
          const active = r.id === activeRescue.id;
          const done = Boolean(completedRescues[r.id]);
          return (
            <button
              key={r.id}
              type="button"
              onClick={() => {
                const next = new URLSearchParams(searchParams);
                next.set('id', r.id);
                setSearchParams(next);
              }}
              className={`min-h-[46px] px-2 py-1.5 rounded-xl border text-xs font-mono-num font-bold flex items-center justify-center gap-1 cursor-pointer ${
                active
                  ? 'border-sky-400 bg-sky-500/20 text-sky-200'
                  : 'border-slate-700 bg-slate-900/70 text-slate-300 hover:border-slate-500'
              }`}
            >
              <span>{r.id}</span>
              {done && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
            </button>
          );
        })}
      </div>

      {/* Active Rescue Content */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base sm:text-lg font-bold text-slate-100">
            {activeRescue.id} · {activeRescue.title}
          </h2>
          <span className="inline-flex items-center gap-1 text-xs font-mono-num text-slate-400">
            <Clock className="w-3.5 h-3.5 text-sky-400" />
            {activeRescue.durationSec}s
          </span>
        </div>

        <RescueWhiteboard id={activeRescue.id} title={activeRescue.title} />

        <AudioWalkthroughPlayer
          audioFile={activeRescue.audioFile}
          scriptAr={activeRescue.audioScriptAr}
          mode="ar-EG-rescue"
          title={`${activeRescue.id} Tool Unlock Audio`}
        />

        {/* English Terms */}
        <div className="flex flex-wrap gap-2">
          {activeRescue.englishTerms.map((t) => (
            <TermPillButton key={t.term} term={t.term} arabicCue={t.arabicCue} />
          ))}
        </div>

        {/* 1-Question Quick Check */}
        <div className="rounded-2xl border border-slate-700/80 bg-[#1E293B] p-4 space-y-3">
          <div className="text-xs font-semibold uppercase tracking-wide text-sky-400">
            Quick Verification Check
          </div>
          <p dir="ltr" className="text-sm font-semibold text-slate-100">
            {activeRescue.quickCheck.promptEn}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {activeRescue.quickCheck.options.map((opt, idx) => {
              const selected = picked === idx;
              const isCorrect = checked && idx === activeRescue.quickCheck.correctIndex;
              const isWrong = checked && selected && idx !== activeRescue.quickCheck.correctIndex;
              return (
                <button
                  key={opt}
                  type="button"
                  disabled={checked}
                  onClick={() => setPicked(idx)}
                  className={`min-h-[48px] px-3.5 py-2.5 rounded-xl border text-left text-sm font-medium cursor-pointer disabled:cursor-default ${
                    isCorrect
                      ? 'border-emerald-400 bg-emerald-500/15 text-emerald-100'
                      : isWrong
                        ? 'border-amber-400 bg-amber-500/15 text-amber-100'
                        : selected
                          ? 'border-sky-400 bg-sky-500/15 text-sky-100'
                          : 'border-slate-700 bg-slate-900/70 text-slate-200 hover:border-slate-500'
                  }`}
                >
                  {opt}
                </button>
              );
            })}
          </div>

          {!checked ? (
            <button
              type="button"
              disabled={picked === null}
              onClick={handleCheck}
              className="w-full min-h-[48px] rounded-xl bg-sky-500 hover:bg-sky-400 disabled:opacity-50 text-slate-950 font-bold text-sm cursor-pointer"
            >
              Verify Tool Unlock
            </button>
          ) : (
            <div className="space-y-3">
              <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-3">
                <p dir="rtl" className="text-sm text-slate-100 font-arabic leading-relaxed">
                  {activeRescue.quickCheck.explainAr}
                </p>
              </div>
              {fromArchetype && (
                <button
                  type="button"
                  onClick={handleReturnToCheckpoint}
                  className="w-full min-h-[48px] rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm cursor-pointer"
                >
                  Tool Locked — Return to {fromArchetype} Q{Number(fromQ) + 1}
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
