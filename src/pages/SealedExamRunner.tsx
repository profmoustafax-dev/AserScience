import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Lock,
  Send,
  Target,
  AlertTriangle,
} from 'lucide-react';
import { SEALED_EXAMS } from '../data/sealedExams';
import { getArchetypeById } from '../data/archetypes';
import { gradeQuestion, type GradeResult } from '../lib/grading';
import { useAserStore } from '../store/useAserStore';
import { QuestionRenderer } from '../components/widgets/QuestionRenderer';
import type { ArchetypeId, SealedExamSubmission } from '../types/science';

function isAnswered(val: unknown): boolean {
  if (val === null || val === undefined) return false;
  if (typeof val === 'number') return true;
  if (typeof val === 'string') return val.trim().length > 0;
  if (typeof val === 'object') {
    const obj = val as Record<string, unknown>;
    return Object.values(obj).some((v) => {
      if (typeof v === 'string') return v.trim().length > 0;
      if (v && typeof v === 'object') {
        return Object.values(v as Record<string, unknown>).some(
          (nested) => typeof nested === 'string' && nested.trim().length > 0,
        );
      }
      return false;
    });
  }
  return false;
}

export const SealedExamRunner: React.FC = () => {
  const { examId } = useParams<{ examId: string }>();
  const navigate = useNavigate();

  const exam = examId === 'model12' ? SEALED_EXAMS.model12 : SEALED_EXAMS.model11;
  const saveSealedSubmission = useAserStore((s) => s.saveSealedSubmission);
  const setScreenContext = useAserStore((s) => s.setScreenContext);

  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, unknown>>({});
  const [secondsLeft, setSecondsLeft] = useState(exam.durationMinutes * 60);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [resultsById, setResultsById] = useState<Record<string, GradeResult>>({});
  const [submission, setSubmission] = useState<SealedExamSubmission | null>(null);
  const [showFullReview, setShowFullReview] = useState(false);

  // Reset when switching between model11 and model12
  useEffect(() => {
    setCurrentIdx(0);
    setAnswers({});
    setSecondsLeft(exam.durationMinutes * 60);
    setConfirmOpen(false);
    setSubmitted(false);
    setResultsById({});
    setSubmission(null);
    setShowFullReview(false);
  }, [exam.id, exam.durationMinutes]);

  // Hermetic Exam Guard context lock while running
  useEffect(() => {
    setScreenContext({
      currentScreen: submitted
        ? `Sealed Mirror Exam Debrief (${exam.id})`
        : `Layer 4 Sealed Mirror Exam Active (${exam.id} · Q${currentIdx + 1})`,
      currentArchetypeId: null,
      currentArchetypeTitle: exam.title,
      currentAudioScript: '',
      visibleControls: submitted
        ? ['Repair Weak Archetype', 'Review Gold Answers', 'Ask Tutor', 'My Plan']
        : ['Question Navigator Q1–Q26', 'Previous / Next Question', 'Submit Exam Paper', 'Timer'],
      isSealedExam: !submitted,
    });

    return () => {
      setScreenContext({ isSealedExam: false });
    };
  }, [submitted, exam.id, exam.title, currentIdx, setScreenContext]);

  // Countdown timer while exam active
  useEffect(() => {
    if (submitted) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [submitted]);

  const answeredCount = useMemo(
    () => exam.questions.filter((q) => isAnswered(answers[q.id])).length,
    [exam.questions, answers],
  );

  const handleSubmitExam = () => {
    const resMap: Record<string, GradeResult> = {};
    let rawTotal = 0;
    let mcqScore = 0;
    let writtenScore = 0;
    const breakdown: SealedExamSubmission['archetypeBreakdown'] = {};

    for (const q of exam.questions) {
      const r = gradeQuestion(q, answers[q.id]);
      resMap[q.id] = r;
      rawTotal += r.earned;
      if (q.kind === 'mcq') {
        mcqScore += r.earned;
      } else {
        writtenScore += r.earned;
      }
      if (!breakdown[q.archetypeId]) {
        breakdown[q.archetypeId] = { earned: 0, possible: 0, missedQuestionIds: [] };
      }
      breakdown[q.archetypeId].earned =
        Math.round((breakdown[q.archetypeId].earned + r.earned) * 2) / 2;
      breakdown[q.archetypeId].possible += r.possible;
      if (!r.isFullCredit) {
        breakdown[q.archetypeId].missedQuestionIds.push(q.id);
      }
    }

    rawTotal = Math.round(rawTotal * 2) / 2;
    const certScore = Math.round((rawTotal / 2) * 100) / 100;
    const pct = Math.round((rawTotal / exam.totalRawMarks) * 100);
    const elapsedSeconds = exam.durationMinutes * 60 - secondsLeft;

    const sub: SealedExamSubmission = {
      examId: exam.id,
      submittedAt: Date.now(),
      rawScore: rawTotal,
      certificateScore: certScore,
      percentage: pct,
      elapsedSeconds,
      mcqScore: Math.round(mcqScore * 2) / 2,
      writtenScore: Math.round(writtenScore * 2) / 2,
      archetypeBreakdown: breakdown,
    };

    setResultsById(resMap);
    setSubmission(sub);
    setSubmitted(true);
    setConfirmOpen(false);
    saveSealedSubmission(sub);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const currentQuestion = exam.questions[currentIdx];

  // ---------------- DEBRIEF SCREEN AFTER SUBMISSION ----------------
  if (submitted && submission) {
    const repairList = Object.entries(submission.archetypeBreakdown)
      .map(([aid, stats]) => {
        const spec = getArchetypeById(aid as ArchetypeId);
        const lost = Math.max(0, Math.round((stats.possible - stats.earned) * 2) / 2);
        const hours = Math.max(0.2, (spec?.estimatedMinutes ?? 18) / 60);
        const roi = Math.round((lost / hours) * 10) / 10;
        return { aid: aid as ArchetypeId, spec, lost, roi, stats };
      })
      .filter((item) => item.lost > 0)
      .sort((a, b) => b.roi - a.roi);

    return (
      <div className="max-w-3xl mx-auto px-3.5 sm:px-5 py-5 space-y-5">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => navigate('/exams')}
            className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-sky-300 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Mirror Exams</span>
          </button>
          <span className="text-xs font-mono-num text-emerald-400 font-semibold">
            Debrief Unlocked
          </span>
        </div>

        {/* Official Dual Score Card */}
        <section className="rounded-2xl border border-slate-700/80 bg-[#1E293B] p-5 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-sky-400">
                Official MOE Scoring · {exam.id.toUpperCase()}
              </div>
              <h1 className="text-xl font-bold text-slate-100 mt-0.5">{exam.title}</h1>
            </div>
            <div className="text-right font-mono-num">
              <div className="text-2xl sm:text-3xl font-bold text-emerald-400">
                {submission.percentage}%
              </div>
              <div className="text-[11px] text-slate-400">Overall Score</div>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 font-mono-num">
            <div className="rounded-xl border border-slate-700 bg-slate-900/70 p-3">
              <div className="text-[10px] uppercase text-slate-400">Raw Score</div>
              <div className="text-lg font-bold text-slate-100 mt-0.5">
                {submission.rawScore} / 40
              </div>
            </div>
            <div className="rounded-xl border border-slate-700 bg-slate-900/70 p-3">
              <div className="text-[10px] uppercase text-slate-400">Certificate (÷2)</div>
              <div className="text-lg font-bold text-sky-300 mt-0.5">
                {submission.certificateScore} / 20
              </div>
            </div>
            <div className="rounded-xl border border-slate-700 bg-slate-900/70 p-3">
              <div className="text-[10px] uppercase text-slate-400">Group 1 MCQ</div>
              <div className="text-lg font-bold text-slate-100 mt-0.5">
                {submission.mcqScore} / 12
              </div>
            </div>
            <div className="rounded-xl border border-slate-700 bg-slate-900/70 p-3">
              <div className="text-[10px] uppercase text-slate-400">Group 2 Written</div>
              <div className="text-lg font-bold text-slate-100 mt-0.5">
                {submission.writtenScore} / 28
              </div>
            </div>
          </div>
        </section>

        {/* ROI Exam Debrief — Marks Recoverable / Hour */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-200 flex items-center gap-2">
              <Target className="w-4 h-4 text-amber-400" />
              <span>ROI Repair Queue (Marks Recoverable / Hour)</span>
            </h2>
          </div>

          {repairList.length === 0 ? (
            <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-4 text-sm text-emerald-200 flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
              <span>Full 40 / 40 Raw Marks secured across every archetype in this paper.</span>
            </div>
          ) : (
            <div className="space-y-2.5">
              {repairList.map((item) => (
                <div
                  key={item.aid}
                  className="rounded-xl border border-slate-700/80 bg-[#1E293B] p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-0.5 min-w-0">
                    <div className="flex items-center gap-2 text-xs font-mono-num">
                      <span className="font-bold text-sky-400">{item.aid}</span>
                      <span className="text-amber-300 font-semibold">
                        −{item.lost} raw marks missed
                      </span>
                      <span className="text-emerald-300">({item.roi} marks/hr ROI)</span>
                    </div>
                    <div className="text-sm font-bold text-slate-100 truncate">
                      {item.spec?.title ?? item.aid}
                    </div>
                    <div className="text-[11px] text-slate-400">
                      Missed questions: {item.stats.missedQuestionIds.join(', ')}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate(`/archetype/${item.aid}`)}
                    className="shrink-0 min-h-[44px] px-4 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <span>Repair {item.aid}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Full Paper Review Toggle */}
        <section className="space-y-3">
          <button
            type="button"
            onClick={() => setShowFullReview((v) => !v)}
            className="w-full min-h-[48px] rounded-xl border border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-100 font-semibold text-sm cursor-pointer"
          >
            {showFullReview
              ? 'Hide Question-by-Question MOE Gold Review'
              : 'Open Question-by-Question MOE Gold Review (All 26 Questions)'}
          </button>

          {showFullReview && (
            <div className="space-y-4">
              {exam.questions.map((q, idx) => (
                <div
                  key={q.id}
                  className="rounded-2xl border border-slate-700/80 bg-[#1E293B] p-4"
                >
                  <QuestionRenderer
                    question={q}
                    answer={answers[q.id]}
                    onChange={() => {}}
                    disabled
                    showGold
                    gradeResult={resultsById[q.id] ?? null}
                    isSealedExam={false}
                    questionNumber={idx + 1}
                  />
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    );
  }

  // ---------------- ACTIVE SEALED EXAM RUNNER ----------------
  return (
    <div className="max-w-3xl mx-auto px-3.5 sm:px-5 py-4 space-y-4">
      {/* Exam Header Strip */}
      <div className="rounded-xl border border-amber-500/35 bg-slate-900/90 px-3.5 py-2.5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <Lock className="w-4 h-4 text-amber-400 shrink-0" />
          <div className="min-w-0">
            <div className="text-xs font-bold text-slate-100 truncate">{exam.title}</div>
            <div className="text-[11px] text-slate-400 font-mono-num">
              Answered {answeredCount} / {exam.questions.length}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-800 border border-slate-700 font-mono-num text-xs font-bold text-sky-300">
            <Clock className="w-3.5 h-3.5" />
            <span>{formatTimer(secondsLeft)}</span>
          </div>
          <button
            type="button"
            onClick={() => setConfirmOpen(true)}
            className="min-h-[38px] px-3 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs flex items-center gap-1 cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Submit</span>
          </button>
        </div>
      </div>

      {/* Question Navigator Grid */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-3 space-y-2">
        <div className="flex items-center justify-between text-[11px] text-slate-400">
          <span>
            {currentIdx < 12
              ? 'Group 1: MCQ (Q1–Q12 · 1 mark each)'
              : 'Group 2: Structured Written (Q13–Q26 · 2 marks each)'}
          </span>
          <span className="font-mono-num">
            Q{currentIdx + 1} / {exam.questions.length}
          </span>
        </div>
        <div className="grid grid-cols-9 sm:grid-cols-13 gap-1">
          {exam.questions.map((q, idx) => {
            const active = idx === currentIdx;
            const done = isAnswered(answers[q.id]);
            return (
              <button
                key={q.id}
                type="button"
                onClick={() => setCurrentIdx(idx)}
                className={`h-8 rounded-md border text-[11px] font-mono-num font-bold cursor-pointer ${
                  active
                    ? 'border-sky-400 bg-sky-500 text-slate-950'
                    : done
                      ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-200'
                      : 'border-slate-700 bg-slate-950 text-slate-400 hover:text-slate-200'
                }`}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Question Card (100% English, Zero Hints/Scaffolds/Voice) */}
      <div className="rounded-2xl border border-slate-700/80 bg-[#1E293B] p-4 sm:p-5">
        <QuestionRenderer
          question={currentQuestion}
          answer={answers[currentQuestion.id]}
          onChange={(val) =>
            setAnswers((prev) => ({
              ...prev,
              [currentQuestion.id]: val,
            }))
          }
          disabled={false}
          showGold={false}
          isSealedExam
          questionNumber={currentIdx + 1}
        />
      </div>

      {/* Prev / Next Navigation */}
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          disabled={currentIdx === 0}
          onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
          className="min-h-[48px] px-4 rounded-xl border border-slate-700 bg-slate-900 disabled:opacity-40 text-slate-200 font-semibold text-sm flex items-center gap-1.5 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Previous</span>
        </button>

        {currentIdx < exam.questions.length - 1 ? (
          <button
            type="button"
            onClick={() => setCurrentIdx((i) => Math.min(exam.questions.length - 1, i + 1))}
            className="flex-1 sm:flex-none min-h-[48px] px-6 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-sm flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <span>Next Question (Q{currentIdx + 2})</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmOpen(true)}
            className="flex-1 sm:flex-none min-h-[48px] px-6 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Send className="w-4 h-4" />
            <span>Finish & Submit Paper</span>
          </button>
        )}
      </div>

      {/* Submit Confirmation Modal */}
      {confirmOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Confirm exam submission"
        >
          <div className="w-full max-w-sm rounded-2xl border border-slate-700 bg-[#1E293B] p-5 space-y-4">
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <h2 className="text-base font-bold text-slate-100">Submit Sealed Mirror Exam?</h2>
                <p className="text-xs text-slate-300 leading-relaxed">
                  You have answered{' '}
                  <span className="font-mono-num font-bold text-sky-300">
                    {answeredCount} of {exam.questions.length}
                  </span>{' '}
                  questions. Unanswered questions strictly score 0 marks.
                </p>
              </div>
            </div>

            <div className="flex gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmOpen(false)}
                className="flex-1 min-h-[46px] rounded-xl border border-slate-700 bg-slate-900 text-slate-200 font-semibold text-sm cursor-pointer"
              >
                Keep Working
              </button>
              <button
                type="button"
                onClick={handleSubmitExam}
                className="flex-1 min-h-[46px] rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm cursor-pointer"
              >
                Submit & Grade
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
