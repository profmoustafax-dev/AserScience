import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Clock, FileCheck2, Lock, ShieldAlert } from 'lucide-react';
import { SEALED_EXAMS } from '../data/sealedExams';
import { useAserStore } from '../store/useAserStore';

export const MirrorExamsPage: React.FC = () => {
  const navigate = useNavigate();
  const submissions = useAserStore((s) => s.sealedSubmissions);
  const setScreenContext = useAserStore((s) => s.setScreenContext);

  useEffect(() => {
    setScreenContext({
      currentScreen: 'Layer 4 Sealed Mirror Exams Hub (Models 11 & 12)',
      currentArchetypeId: null,
      currentArchetypeTitle: null,
      currentAudioScript: '',
      visibleControls: ['Start Model 11', 'Start Model 12', 'Ask Tutor', 'My Plan'],
      isSealedExam: false,
    });
  }, [setScreenContext]);

  const examList = [SEALED_EXAMS.model11, SEALED_EXAMS.model12];

  return (
    <div className="max-w-3xl mx-auto px-3.5 sm:px-5 py-5 space-y-5">
      <div className="space-y-1">
        <div className="text-xs font-semibold uppercase tracking-wider text-sky-400 flex items-center gap-1.5">
          <Lock className="w-3.5 h-3.5" />
          <span>Layer 4 · Unseen Official Certificate Mirrors</span>
        </div>
        <h1 className="text-xl font-bold text-slate-100">Sealed Mirror Exams (Models 11 & 12)</h1>
        <p className="text-xs sm:text-sm text-slate-400">
          Held strictly out of briefings and practice. Full 120-minute English exam conditions: 12 MCQ (12 raw) + 14 Written (28 raw) = 40 Raw Marks (÷ 2 = 20 Certificate Marks).
        </p>
      </div>

      {/* Exam Rules Card */}
      <div className="rounded-xl border border-amber-500/35 bg-amber-500/10 p-3.5 flex items-start gap-3 text-xs text-amber-100">
        <ShieldAlert className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
        <div className="space-y-1 leading-relaxed">
          <div className="font-bold text-amber-200">Official Exam Simulation Conditions</div>
          <p>
            Keyword scaffolds, voice dictation, Arabic hints, and AI science tutoring are locked during the paper. After submission, your score unlocks a full Marks-Recoverable/Hour Debrief and MOE Gold Answer key.
          </p>
        </div>
      </div>

      {/* Model 11 & Model 12 Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {examList.map((exam) => {
          const latest = submissions.find((s) => s.examId === exam.id);
          return (
            <div
              key={exam.id}
              className="rounded-2xl border border-slate-700/80 bg-[#1E293B] p-4 sm:p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-mono-num font-bold text-sky-400 uppercase">
                    {exam.id === 'model11' ? 'MOE Model 11' : 'MOE Model 12'}
                  </span>
                  <span className="inline-flex items-center gap-1 font-mono-num text-slate-400">
                    <Clock className="w-3.5 h-3.5" />
                    {exam.durationMinutes} min
                  </span>
                </div>

                <h2 className="text-base font-bold text-slate-100">{exam.title}</h2>
                <p className="text-xs text-slate-400 leading-relaxed">{exam.subtitle}</p>

                <div className="grid grid-cols-2 gap-2 pt-1 text-xs font-mono-num">
                  <div className="rounded-lg bg-slate-900/80 border border-slate-800 px-2.5 py-2">
                    <div className="text-slate-400 text-[10px]">Group 1</div>
                    <div className="text-slate-100 font-bold">12 MCQ (12m)</div>
                  </div>
                  <div className="rounded-lg bg-slate-900/80 border border-slate-800 px-2.5 py-2">
                    <div className="text-slate-400 text-[10px]">Group 2</div>
                    <div className="text-slate-100 font-bold">14 Written (28m)</div>
                  </div>
                </div>

                {latest && (
                  <div className="rounded-xl border border-emerald-500/35 bg-emerald-500/10 p-2.5 text-xs flex items-center justify-between">
                    <span className="text-emerald-200 font-semibold flex items-center gap-1.5">
                      <FileCheck2 className="w-3.5 h-3.5 text-emerald-400" />
                      Last Score
                    </span>
                    <span className="font-mono-num font-bold text-slate-100">
                      {latest.rawScore}/40 ({latest.certificateScore}/20 · {latest.percentage}%)
                    </span>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => navigate(`/exams/${exam.id}`)}
                className="w-full min-h-[48px] px-4 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-sm flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>{latest ? 'Retake Sealed Mirror' : 'Start Sealed Exam'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          );
        })}
      </div>

      {/* Previous Attempts Log */}
      {submissions.length > 0 && (
        <section className="space-y-2.5">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Recent Mirror Submissions
          </h2>
          <div className="space-y-2">
            {submissions.slice(0, 6).map((sub, i) => (
              <div
                key={`${sub.examId}-${sub.submittedAt}-${i}`}
                className="rounded-xl border border-slate-800 bg-slate-900/60 px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs"
              >
                <div>
                  <span className="font-bold text-slate-100 uppercase">{sub.examId}</span>
                  <span className="text-slate-400 ml-2">
                    MCQ {sub.mcqScore}/12 · Written {sub.writtenScore}/28
                  </span>
                </div>
                <div className="font-mono-num font-bold text-emerald-300">
                  {sub.rawScore}/40 → {sub.certificateScore}/20 ({sub.percentage}%)
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
