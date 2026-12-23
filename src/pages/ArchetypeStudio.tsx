import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Sparkles,
  Wrench,
} from 'lucide-react';
import { getArchetypeById } from '../data/archetypes';
import { getQuestionsForArchetype } from '../data/practiceBank';
import { getRescueById } from '../data/rescues';
import { gradeQuestion, type GradeResult } from '../lib/grading';
import { useAserStore } from '../store/useAserStore';
import { ArchetypeWhiteboard } from '../components/whiteboards/ScienceWhiteboards';
import { AudioWalkthroughPlayer } from '../components/audio/AudioWalkthroughPlayer';
import { TermPillButton } from '../components/audio/TermPill';
import { QuestionRenderer } from '../components/widgets/QuestionRenderer';
import type { ArchetypeId } from '../types/science';

type StudioTab = 'briefing' | 'worked' | 'practice';

export const ArchetypeStudio: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const archetype = getArchetypeById((id ?? 'S01') as ArchetypeId);
  const questions = useMemo(
    () => (archetype ? getQuestionsForArchetype(archetype.id) : []),
    [archetype],
  );
  const rescue = archetype ? getRescueById(archetype.rescueId) : undefined;

  const progress = useAserStore((s) => (archetype ? s.progress[archetype.id] : undefined));
  const markBriefingDone = useAserStore((s) => s.markBriefingDone);
  const recordAttempt = useAserStore((s) => s.recordAttempt);
  const clearSuspendedCheckpoint = useAserStore((s) => s.clearSuspendedCheckpoint);
  const setScreenContext = useAserStore((s) => s.setScreenContext);

  const initialTab = (searchParams.get('tab') as StudioTab | null) ?? 'briefing';
  const resumeIdx = Number(searchParams.get('q') ?? 0);

  const [tab, setTab] = useState<StudioTab>(initialTab);
  const [qIdx, setQIdx] = useState(
    Number.isFinite(resumeIdx) && resumeIdx >= 0 && resumeIdx < questions.length ? resumeIdx : 0,
  );
  const [answer, setAnswer] = useState<unknown>(null);
  const [gradeResult, setGradeResult] = useState<GradeResult | null>(null);
  const [breakerAlert, setBreakerAlert] = useState(false);

  // Faded Worked Example interactive state
  const [fadedPick, setFadedPick] = useState<number | null>(null);
  const [fadedChecked, setFadedChecked] = useState(false);

  // Reset local state when navigating between archetypes
  useEffect(() => {
    const requestedTab = (searchParams.get('tab') as StudioTab | null) ?? 'briefing';
    const requestedQ = Number(searchParams.get('q') ?? 0);
    setTab(requestedTab);
    setQIdx(Number.isFinite(requestedQ) && requestedQ >= 0 && requestedQ < questions.length ? requestedQ : 0);
    setAnswer(null);
    setGradeResult(null);
    setBreakerAlert(false);
    setFadedPick(null);
    setFadedChecked(false);
  }, [id, searchParams, questions.length]);

  useEffect(() => {
    if (!archetype) return;
    setScreenContext({
      currentScreen: `Archetype Studio (${tab}): ${archetype.id}`,
      currentArchetypeId: archetype.id,
      currentArchetypeTitle: archetype.title,
      currentAudioScript: archetype.audioScriptAr,
      visibleControls: [
        'Briefing Tab (SVG Whiteboard + Cairo Audio + Term Pills)',
        'Worked Example Tab (Faded Step)',
        'Practice Tab (MOE 0.5-mark Graded Questions)',
        `Tool Unlock ${archetype.rescueId}`,
        'Ask Tutor',
        'My Plan',
      ],
      isSealedExam: false,
    });
  }, [archetype, tab, setScreenContext]);

  if (!archetype) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-10 text-center space-y-4">
        <p className="text-slate-300">Archetype not found.</p>
        <button
          type="button"
          onClick={() => navigate('/archetypes')}
          className="px-4 py-2.5 rounded-xl bg-sky-500 text-slate-950 font-semibold text-sm cursor-pointer"
        >
          Back to Archetypes
        </button>
      </div>
    );
  }

  const currentQuestion = questions[qIdx];

  const handleCheckPractice = () => {
    if (!currentQuestion) return;
    const res = gradeQuestion(currentQuestion, answer);
    setGradeResult(res);

    const { triggeredCircuitBreaker } = recordAttempt({
      archetypeId: archetype.id,
      earnedRatio: res.ratio,
      markWeight: archetype.examMarksWeight,
      trapNote: !res.isFullCredit ? `${archetype.id}: ${archetype.classicTrapEn}` : undefined,
      questionIndex: qIdx,
      rescueId: archetype.rescueId,
    });

    if (triggeredCircuitBreaker) {
      setBreakerAlert(true);
    }
  };

  const handleNextQuestion = () => {
    const next = (qIdx + 1) % questions.length;
    setQIdx(next);
    setAnswer(null);
    setGradeResult(null);
    setBreakerAlert(false);
  };

  const handleRetryQuestion = () => {
    setAnswer(null);
    setGradeResult(null);
    setBreakerAlert(false);
  };

  const handleResumeCheckpoint = () => {
    const cp = progress?.suspendedCheckpoint;
    if (cp) {
      setQIdx(Math.min(questions.length - 1, Math.max(0, cp.questionIndex)));
      clearSuspendedCheckpoint(archetype.id);
    }
    setTab('practice');
    setAnswer(null);
    setGradeResult(null);
    setBreakerAlert(false);
  };

  return (
    <div className="max-w-3xl mx-auto px-3.5 sm:px-5 py-4 space-y-4">
      {/* Top Breadcrumb & Title */}
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1 min-w-0">
          <button
            type="button"
            onClick={() => navigate('/archetypes')}
            className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-sky-300 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>All Archetypes</span>
          </button>
          <h1 className="text-lg sm:text-xl font-bold text-slate-100 leading-snug">
            <span className="font-mono-num text-sky-400 mr-1.5">{archetype.id}</span>
            {archetype.title}
          </h1>
          <div className="text-xs text-slate-400">
            {archetype.unitName} · {archetype.examMarksWeight} raw marks · Models{' '}
            {archetype.modelsCovered.join(', ')}
          </div>
        </div>
      </div>

      {/* 3-Stage Mode Switcher */}
      <div className="grid grid-cols-3 gap-1.5 bg-slate-900/90 p-1 rounded-xl border border-slate-800">
        {[
          { key: 'briefing' as const, label: '1. Briefing', Icon: BookOpen },
          { key: 'worked' as const, label: '2. Worked Step', Icon: Sparkles },
          { key: 'practice' as const, label: `3. Practice (${questions.length})`, Icon: ClipboardCheck },
        ].map(({ key, label, Icon }) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={`min-h-[44px] px-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
              tab === key
                ? 'bg-sky-500 text-slate-950'
                : 'text-slate-300 hover:bg-slate-800'
            }`}
          >
            <Icon className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">{label}</span>
          </button>
        ))}
      </div>

      {/* Suspended Checkpoint Banner */}
      {progress?.suspendedCheckpoint && tab !== 'practice' && (
        <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-3 flex items-center justify-between gap-3">
          <div className="text-xs text-amber-200">
            Checkpoint saved at Practice Q{progress.suspendedCheckpoint.questionIndex + 1}. Ready to return?
          </div>
          <button
            type="button"
            onClick={handleResumeCheckpoint}
            className="shrink-0 min-h-[38px] px-3 rounded-lg bg-amber-400 text-slate-950 text-xs font-bold cursor-pointer"
          >
            Resume Q{progress.suspendedCheckpoint.questionIndex + 1}
          </button>
        </div>
      )}

      {/* STAGE 1: BRIEFING */}
      {tab === 'briefing' && (
        <div className="space-y-4">
          <ArchetypeWhiteboard id={archetype.id} title={archetype.shortTitle} />

          <AudioWalkthroughPlayer
            audioFile={archetype.audioFile}
            scriptAr={archetype.audioScriptAr}
            mode="ar-EG-male"
            title={`${archetype.id} Walkthrough — ${archetype.shortTitle}`}
            onComplete={() => markBriefingDone(archetype.id)}
          />

          {/* Tap-to-Pronounce Official English Exam Terms */}
          <div className="rounded-xl border border-slate-700/80 bg-[#1E293B] p-3.5 space-y-2.5">
            <div className="text-xs font-semibold uppercase tracking-wide text-slate-300">
              Official Exam Terms (Tap to Hear English Pronunciation)
            </div>
            <div className="flex flex-wrap gap-2">
              {archetype.englishTerms.map((t) => (
                <TermPillButton key={t.term} term={t.term} arabicCue={t.arabicCue} />
              ))}
            </div>
          </div>

          {/* Classic MOE Exam Trap */}
          <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-3.5 space-y-1.5">
            <div className="text-xs font-bold uppercase tracking-wide text-amber-300 flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4" />
              <span>Classic MOE Exam Trap</span>
            </div>
            <p dir="ltr" className="text-xs sm:text-sm text-slate-100 font-medium">
              {archetype.classicTrapEn}
            </p>
            <p dir="rtl" className="text-xs sm:text-sm text-amber-100/90 font-arabic leading-relaxed">
              {archetype.classicTrapAr}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5">
            <button
              type="button"
              onClick={() => {
                markBriefingDone(archetype.id);
                setTab('worked');
              }}
              className="flex-1 min-h-[48px] px-4 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Continue to Worked Step</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            {rescue && (
              <button
                type="button"
                onClick={() => navigate(`/rescues?id=${rescue.id}&from=${archetype.id}`)}
                className="min-h-[48px] px-4 rounded-xl border border-slate-700 bg-slate-800 hover:border-sky-500/60 text-slate-200 font-semibold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Wrench className="w-4 h-4 text-sky-400" />
                <span>90s Tool Unlock ({rescue.id})</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* STAGE 2: FADED WORKED EXAMPLE */}
      {tab === 'worked' && (
        <div className="rounded-2xl border border-slate-700/80 bg-[#1E293B] p-4 sm:p-5 space-y-4">
          <div className="space-y-1">
            <div className="text-xs font-semibold uppercase tracking-wide text-sky-400">
              Faded Worked Example · Lock the Method
            </div>
            <p dir="ltr" className="text-sm sm:text-base font-bold text-slate-100 leading-relaxed">
              {archetype.fadedExample.promptEn}
            </p>
          </div>

          <div className="rounded-xl border border-emerald-500/35 bg-emerald-500/10 p-3 space-y-1">
            <div className="text-[11px] font-semibold uppercase text-emerald-300">
              Step 1 (Given Setup)
            </div>
            <div dir="ltr" className="text-sm font-mono-num text-slate-100">
              {archetype.fadedExample.givenStep}
            </div>
          </div>

          <div className="space-y-2">
            <div className="text-xs font-semibold text-sky-300">
              Step 2 (Your Turn): {archetype.fadedExample.blankPrompt}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {archetype.fadedExample.options.map((opt, idx) => {
                const selected = fadedPick === idx;
                const isCorrect = fadedChecked && idx === archetype.fadedExample.correctIndex;
                const isWrong = fadedChecked && selected && idx !== archetype.fadedExample.correctIndex;
                return (
                  <button
                    key={opt}
                    type="button"
                    disabled={fadedChecked}
                    onClick={() => setFadedPick(idx)}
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
          </div>

          {!fadedChecked ? (
            <button
              type="button"
              disabled={fadedPick === null}
              onClick={() => setFadedChecked(true)}
              className="w-full min-h-[48px] rounded-xl bg-sky-500 hover:bg-sky-400 disabled:opacity-50 text-slate-950 font-bold text-sm cursor-pointer"
            >
              Check Step
            </button>
          ) : (
            <div className="space-y-3">
              <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-3.5 space-y-1.5">
                <div className="text-xs font-bold text-emerald-300 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Final Exam Answer: {archetype.fadedExample.finalAnswer}</span>
                </div>
                <p dir="rtl" className="text-sm text-slate-100 font-arabic leading-relaxed">
                  {archetype.fadedExample.explainAr}
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    if (progress?.suspendedCheckpoint) {
                      handleResumeCheckpoint();
                    } else {
                      setTab('practice');
                    }
                  }}
                  className="flex-1 min-h-[48px] px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>Start Practice Drill</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                {rescue && (
                  <button
                    type="button"
                    onClick={() => navigate(`/rescues?id=${rescue.id}&from=${archetype.id}&q=${qIdx}`)}
                    className="min-h-[48px] px-4 rounded-xl border border-amber-500/50 bg-amber-500/10 text-amber-200 font-semibold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Wrench className="w-4 h-4 text-amber-400" />
                    <span>Open 90s {rescue.id} Rescue</span>
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* STAGE 3: INTERACTIVE PRACTICE */}
      {tab === 'practice' && currentQuestion && (
        <div className="space-y-4">
          {/* Question Stepper */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              {questions.map((q, idx) => (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => {
                    setQIdx(idx);
                    setAnswer(null);
                    setGradeResult(null);
                    setBreakerAlert(false);
                  }}
                  className={`min-w-[40px] h-9 rounded-lg border text-xs font-mono-num font-bold cursor-pointer ${
                    idx === qIdx
                      ? 'border-sky-400 bg-sky-500/20 text-sky-200'
                      : 'border-slate-700 bg-slate-900 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Q{idx + 1}
                </button>
              ))}
            </div>
            <span className="text-xs text-slate-400 font-mono-num">
              {qIdx + 1} / {questions.length}
            </span>
          </div>

          {/* 2-Fail Circuit Breaker Intervention Card (Calm Amber — NEVER harsh red) */}
          {breakerAlert && (
            <div className="rounded-2xl border border-amber-500/60 bg-amber-500/10 p-4 space-y-3">
              <div className="flex items-start gap-2.5">
                <Wrench className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <div className="text-sm font-bold text-amber-200">
                    2-Fail Circuit Breaker · Quick Tool Unlock Recommended
                  </div>
                  <p dir="rtl" className="text-xs sm:text-sm text-slate-200 font-arabic leading-relaxed">
                    بص يا آسر، حصلت غلطتين ورا بعض في نفس الفكرة — حفظنا مكانك هنا عند Q{qIdx + 1}. خلينا ناخد 90 ثانية نثبّت الأداة في {rescue?.id ?? 'Worked Step'} ونرجع نقفلها صح.
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                {rescue && (
                  <button
                    type="button"
                    onClick={() =>
                      navigate(`/rescues?id=${rescue.id}&from=${archetype.id}&q=${qIdx}`)
                    }
                    className="min-h-[44px] px-4 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                  >
                    <Wrench className="w-4 h-4" />
                    <span>Launch 90s {rescue.id}: {rescue.title}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setFadedPick(null);
                    setFadedChecked(false);
                    setTab('worked');
                  }}
                  className="min-h-[44px] px-3.5 rounded-xl border border-slate-600 bg-slate-800 text-slate-200 font-semibold text-xs cursor-pointer"
                >
                  Open Faded Worked Example
                </button>
              </div>
            </div>
          )}

          {/* Question Card */}
          <div className="rounded-2xl border border-slate-700/80 bg-[#1E293B] p-4 sm:p-5 space-y-4">
            <QuestionRenderer
              question={currentQuestion}
              answer={answer}
              onChange={setAnswer}
              disabled={gradeResult !== null}
              showGold={gradeResult !== null}
              gradeResult={gradeResult}
              isSealedExam={false}
              questionNumber={qIdx + 1}
            />

            {gradeResult === null ? (
              <button
                type="button"
                onClick={handleCheckPractice}
                className="w-full min-h-[48px] rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-sm cursor-pointer"
              >
                Check Answer (MOE Rubric)
              </button>
            ) : (
              <div className="flex gap-2.5">
                <button
                  type="button"
                  onClick={handleRetryQuestion}
                  className="min-h-[48px] px-4 rounded-xl border border-slate-700 bg-slate-900 hover:bg-slate-800 text-slate-200 font-semibold text-sm cursor-pointer"
                >
                  Retry
                </button>
                <button
                  type="button"
                  onClick={handleNextQuestion}
                  className="flex-1 min-h-[48px] px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>
                    {qIdx < questions.length - 1 ? `Next Question (Q${qIdx + 2})` : 'Cycle to Q1'}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
