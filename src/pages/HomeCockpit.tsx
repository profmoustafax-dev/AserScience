import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Clock, ShieldCheck, Target, RotateCcw } from 'lucide-react';
import {
  computeTotalSecuredMarks,
  getDaysToExam,
  rankArchetypesByROI,
} from '../lib/offlinePlan';
import { useAserStore } from '../store/useAserStore';
import { PWAInstallButton } from '../components/pwa/PWAInstallButton';
import { OfflineAudioCard } from '../components/audio/OfflineAudioCard';

export const HomeCockpit: React.FC = () => {
  const navigate = useNavigate();
  const progress = useAserStore((s) => s.progress);
  const setScreenContext = useAserStore((s) => s.setScreenContext);

  useEffect(() => {
    setScreenContext({
      currentScreen: 'Home Cockpit (Mark-Rescue Tracker & Top 2 Missions)',
      currentArchetypeId: null,
      currentArchetypeTitle: null,
      currentAudioScript: '',
      visibleControls: ['Start Mission 1', 'Start Mission 2', 'Ask Tutor', 'My Plan', 'Archetypes', 'Rescues', 'Exams'],
      isSealedExam: false,
    });
  }, [setScreenContext]);

  const securedRaw = computeTotalSecuredMarks(progress);
  const securedCert = Math.round((securedRaw / 2) * 10) / 10;
  const pct = Math.min(100, Math.round((securedRaw / 40) * 100));
  const daysLeft = getDaysToExam();

  // Strictly AT MOST 2 high-ROI 15–25 min missions on the Home Cockpit
  const ranked = rankArchetypesByROI(progress);
  const topTwoMissions = ranked.slice(0, 2);

  return (
    <div className="max-w-3xl mx-auto px-3.5 sm:px-5 py-5 space-y-5">
      {/* Mark-Rescue Tracker */}
      <section className="rounded-2xl border border-slate-700/80 bg-[#1E293B] p-4 sm:p-6 space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-sky-400">
              Mark-Rescue Tracker · Prep 3 Science
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-100 mt-1">
              Term 1 Certificate Exam
            </h1>
          </div>
          <div className="text-right shrink-0 rounded-xl border border-slate-700 bg-slate-900/80 px-3 py-2">
            <div className="text-lg sm:text-xl font-mono-num font-bold text-sky-300 leading-none">
              {daysLeft}d
            </div>
            <div className="text-[11px] text-slate-400 mt-1">Thu 21 Jan</div>
          </div>
        </div>

        {/* Dual Raw / Certificate Score Bar */}
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-xl border border-slate-700/80 bg-slate-900/70 p-3.5">
            <div className="text-[11px] uppercase tracking-wide text-slate-400 font-semibold">
              Secured Raw Marks
            </div>
            <div className="mt-1 flex items-baseline gap-1.5 font-mono-num">
              <span className="text-2xl sm:text-3xl font-bold text-emerald-400">
                {securedRaw}
              </span>
              <span className="text-sm text-slate-400">/ 40</span>
            </div>
          </div>

          <div className="rounded-xl border border-slate-700/80 bg-slate-900/70 p-3.5">
            <div className="text-[11px] uppercase tracking-wide text-slate-400 font-semibold">
              Certificate Marks (÷ 2)
            </div>
            <div className="mt-1 flex items-baseline gap-1.5 font-mono-num">
              <span className="text-2xl sm:text-3xl font-bold text-sky-300">
                {securedCert}
              </span>
              <span className="text-sm text-slate-400">/ 20</span>
            </div>
          </div>
        </div>

        {/* Progress Track */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs text-slate-300">
            <span>Exam Paper Coverage (70% Written · 30% MCQ)</span>
            <span className="font-mono-num font-bold text-emerald-300">{pct}%</span>
          </div>
          <div className="h-2.5 w-full rounded-full bg-slate-900 overflow-hidden border border-slate-800">
            <div
              className="h-full bg-emerald-400 transition-all duration-500"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>
      </section>

      {/* At Most 2 High-ROI Missions */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
            <Target className="w-4 h-4 text-sky-400" />
            <span>Next High-ROI Missions</span>
          </h2>
          <span className="text-xs text-slate-400">Ranked by Marks / Hour</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {topTwoMissions.map((item, idx) => {
            const { archetype, recoverable, roiPerHour, hasSuspendedCheckpoint } = item;
            return (
              <div
                key={archetype.id}
                className="rounded-2xl border border-slate-700/80 bg-[#1E293B] p-4 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-mono-num font-bold text-sky-400">
                      Mission {idx + 1} · {archetype.id}
                    </span>
                    <span className="font-mono-num text-emerald-300 font-semibold">
                      {roiPerHour} marks/hr
                    </span>
                  </div>

                  <div>
                    <h3 className="text-base font-bold text-slate-100 leading-snug">
                      {archetype.title}
                    </h3>
                    <p className="text-xs text-slate-400 mt-1">{archetype.unitName}</p>
                  </div>

                  <div className="flex items-center gap-4 text-xs text-slate-300 font-mono-num pt-1">
                    <span className="inline-flex items-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                      +{recoverable > 0 ? recoverable : archetype.examMarksWeight} raw marks
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-sky-400" />
                      {archetype.estimatedMinutes} min
                    </span>
                  </div>

                  {hasSuspendedCheckpoint && (
                    <div className="rounded-lg border border-amber-500/40 bg-amber-500/10 px-2.5 py-1.5 text-xs text-amber-200 flex items-center gap-1.5">
                      <RotateCcw className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                      <span>Checkpoint paused — resume to lock these marks</span>
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => navigate(`/archetype/${archetype.id}`)}
                  className="w-full min-h-[48px] px-4 rounded-xl bg-sky-500 hover:bg-sky-400 active:scale-[0.99] text-slate-950 font-bold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <span>{hasSuspendedCheckpoint ? 'Resume Mission' : 'Start Mission'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Permanent IndexedDB Offline Audio Download for iPhone / PWA */}
      <OfflineAudioCard />

      {/* PWA Install Button (only visible when installable) */}
      <PWAInstallButton />
    </div>
  );
};
