import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Loader2, RefreshCw, Square, Volume2, X } from 'lucide-react';
import { ARCHETYPES } from '../../data/archetypes';
import { apiUrl, SUBJECT_CONFIG } from '../../lib/apiConfig';
import {
  buildOfflineDailyPlan,
  computeTotalSecuredMarks,
  getDaysToExam,
  rankArchetypesByROI,
} from '../../lib/offlinePlan';
import { useAserStore } from '../../store/useAserStore';
import type { ArchetypeId, DailyPlanData, DailyPlanMission } from '../../types/science';

interface MyPlanDrawerProps {
  open: boolean;
  onClose: () => void;
}

const VALID_IDS = new Set<string>(ARCHETYPES.map((a) => a.id));

export const MyPlanDrawer: React.FC<MyPlanDrawerProps> = ({ open, onClose }) => {
  const navigate = useNavigate();
  const progress = useAserStore((s) => s.progress);
  const recentTraps = useAserStore((s) => s.recentTraps);
  const dailyPlan = useAserStore((s) => s.dailyPlan);
  const setDailyPlan = useAserStore((s) => s.setDailyPlan);
  const playbackRate = useAserStore((s) => s.playbackRate);

  const [loading, setLoading] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [loadingAudio, setLoadingAudio] = useState(false);
  const hasAutoFetchedRef = useRef(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const blobRef = useRef<string | null>(null);

  const stopAudio = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    if (blobRef.current) {
      URL.revokeObjectURL(blobRef.current);
      blobRef.current = null;
    }
    setSpeaking(false);
  };

  const fetchPlan = useCallback(async () => {
    setLoading(true);
    try {
      const daysLeft = getDaysToExam();
      const securedMarks = computeTotalSecuredMarks(progress);
      const ranked = rankArchetypesByROI(progress);

      const weakArchetypes = ranked
        .filter((r) => (progress[r.archetype.id]?.attempts ?? 0) > 0 && r.recoverable > 0)
        .slice(0, 6)
        .map((r) => ({
          id: r.archetype.id,
          title: r.archetype.shortTitle,
          markWeight: r.archetype.examMarksWeight,
          misses:
            (progress[r.archetype.id]?.attempts ?? 0) -
            (progress[r.archetype.id]?.correctCount ?? 0),
        }));

      const unstudiedArchetypes = ranked
        .filter((r) => (progress[r.archetype.id]?.attempts ?? 0) === 0)
        .slice(0, 8)
        .map((r) => ({
          id: r.archetype.id,
          title: r.archetype.shortTitle,
          markWeight: r.archetype.examMarksWeight,
          writtenHeavy: r.archetype.writtenHeavy,
        }));

      const res = await fetch(apiUrl('/api/coach'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          requestKind: 'daily_plan',
          subjectId: SUBJECT_CONFIG.subjectId,
          studentAlias: SUBJECT_CONFIG.studentAlias,
          daysLeft,
          securedMarks,
          totalMarks: 40,
          weakArchetypes,
          unstudiedArchetypes,
          recentTraps,
        }),
      });

      if (!res.ok) throw new Error('Daily plan API unavailable');
      const data = (await res.json()) as {
        plan?: {
          greeting?: string;
          mentorNote?: string;
          missions?: DailyPlanMission[];
        };
      };

      const offlineFallback = buildOfflineDailyPlan(progress);
      const rawMissions = Array.isArray(data.plan?.missions) ? data.plan!.missions : [];
      const sanitizedMissions: DailyPlanMission[] = rawMissions
        .filter((m) => m && VALID_IDS.has(m.archetypeId))
        .slice(0, 3)
        .map((m) => ({
          archetypeId: m.archetypeId as ArchetypeId,
          title: m.title || ARCHETYPES.find((a) => a.id === m.archetypeId)?.shortTitle || m.archetypeId,
          reason: m.reason || 'High-ROI exam marks',
          estimatedMinutes: Number.isFinite(m.estimatedMinutes) ? m.estimatedMinutes : 18,
          markYield: m.markYield || '+2 raw marks',
        }));

      const finalPlan: DailyPlanData = {
        greeting: data.plan?.greeting?.trim() || offlineFallback.greeting,
        mentorNote: data.plan?.mentorNote?.trim() || offlineFallback.mentorNote,
        missions: sanitizedMissions.length > 0 ? sanitizedMissions : offlineFallback.missions,
        generatedAt: Date.now(),
        source: sanitizedMissions.length > 0 ? 'ai' : 'offline',
      };
      setDailyPlan(finalPlan);
    } catch {
      setDailyPlan(buildOfflineDailyPlan(progress));
    } finally {
      setLoading(false);
    }
  }, [progress, recentTraps, setDailyPlan]);

  // Auto-run once on fresh app open if plan is missing or older than 6 hours
  useEffect(() => {
    if (hasAutoFetchedRef.current) return;
    hasAutoFetchedRef.current = true;
    const isStale = !dailyPlan || Date.now() - dailyPlan.generatedAt > 6 * 60 * 60 * 1000;
    if (isStale) {
      void fetchPlan();
    }
  }, [dailyPlan, fetchPlan]);

  if (!open) return null;

  const plan = dailyPlan ?? buildOfflineDailyPlan(progress);

  const handleListen = async () => {
    if (speaking) {
      stopAudio();
      return;
    }
    stopAudio();
    setLoadingAudio(true);
    try {
      const spokenText = `${plan.greeting} ${plan.mentorNote} أول مهمة: ${plan.missions
        .map((m, i) => `مهمة ${i + 1}: ${m.title}. ${m.reason}`)
        .join(' ')}`;

      const res = await fetch(apiUrl('/api/tts'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: spokenText, mode: 'ar-EG-male' }),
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
      setSpeaking(true);
      audio.onended = () => setSpeaking(false);
      audio.onerror = () => setSpeaking(false);
      await audio.play();
    } catch {
      setSpeaking(false);
    } finally {
      setLoadingAudio(false);
    }
  };

  const handleStartMission = (id: ArchetypeId) => {
    stopAudio();
    onClose();
    navigate(`/archetype/${id}`);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="My Study Plan"
    >
      <div className="w-full max-w-md bg-[#0F172A] border-l border-slate-800 h-full flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between gap-2 px-4 py-3.5 border-b border-slate-800 bg-slate-900/80">
          <div>
            <div className="text-sm font-bold text-slate-100">My Plan</div>
            <div className="text-[11px] text-slate-400">
              {getDaysToExam()} days left · Thu 21 Jan Exam
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={loading}
              onClick={() => void fetchPlan()}
              className="inline-flex items-center gap-1.5 min-h-[38px] px-2.5 rounded-xl border border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold cursor-pointer disabled:opacity-60"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-emerald-400 ${loading ? 'animate-spin' : ''}`} />
              <span>Refresh Plan</span>
            </button>
            <button
              type="button"
              onClick={() => {
                stopAudio();
                onClose();
              }}
              aria-label="Close My Plan"
              className="w-10 h-10 rounded-xl border border-slate-700 bg-slate-800 text-slate-200 flex items-center justify-center hover:bg-slate-700 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4 pb-safe">
          {/* Mentor Briefing Card */}
          <div className="rounded-xl border border-emerald-500/35 bg-emerald-500/10 p-3.5 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-wide text-emerald-300">
                Today’s Tactical Briefing
              </span>
              <button
                type="button"
                onClick={() => void handleListen()}
                disabled={loadingAudio}
                className="inline-flex items-center gap-1.5 min-h-[34px] px-2.5 rounded-lg border border-emerald-400/50 bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-100 text-xs font-semibold cursor-pointer"
              >
                {loadingAudio ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : speaking ? (
                  <Square className="w-3 h-3 fill-current text-amber-300" />
                ) : (
                  <Volume2 className="w-3.5 h-3.5" />
                )}
                <span>{speaking ? 'Stop' : 'Listen'}</span>
              </button>
            </div>
            <p dir="rtl" className="text-sm text-slate-100 font-arabic leading-relaxed font-medium">
              {plan.greeting}
            </p>
            <p dir="rtl" className="text-xs text-slate-300 font-arabic leading-relaxed">
              {plan.mentorNote}
            </p>
          </div>

          {/* 3 Prioritized 1-Tap Start Missions */}
          <div className="space-y-2.5">
            <div className="text-xs font-semibold uppercase tracking-wide text-slate-400">
              Prioritized Missions (Highest Marks / Hour)
            </div>
            {loading && !dailyPlan ? (
              <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-6 flex items-center justify-center gap-2 text-xs text-slate-400">
                <Loader2 className="w-4 h-4 animate-spin text-sky-400" />
                <span>Building today’s plan…</span>
              </div>
            ) : (
              plan.missions.map((m, i) => (
                <div
                  key={`${m.archetypeId}-${i}`}
                  className="rounded-xl border border-slate-700/80 bg-slate-800/80 p-3.5 space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-xs font-mono-num font-bold text-sky-400">
                        Mission {i + 1} · {m.archetypeId}
                      </div>
                      <div className="text-sm font-bold text-slate-100 mt-0.5">{m.title}</div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-xs font-mono-num font-semibold text-emerald-300">
                        {m.markYield}
                      </div>
                      <div className="text-[11px] font-mono-num text-slate-400">
                        ~{m.estimatedMinutes} min
                      </div>
                    </div>
                  </div>
                  <p dir="rtl" className="text-xs text-slate-300 font-arabic leading-relaxed">
                    {m.reason}
                  </p>
                  <button
                    type="button"
                    onClick={() => handleStartMission(m.archetypeId)}
                    className="w-full min-h-[44px] px-3 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <span>Start {m.archetypeId}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
