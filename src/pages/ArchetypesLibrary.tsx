import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Clock } from 'lucide-react';
import { ARCHETYPES } from '../data/archetypes';
import { useAserStore } from '../store/useAserStore';
import type { UnitId } from '../types/science';

const UNIT_FILTERS: Array<{ id: 'all' | UnitId; label: string }> = [
  { id: 'all', label: 'All 18' },
  { id: 'unit1', label: 'Unit 1 · Chem' },
  { id: 'unit2', label: 'Unit 2 · Elec' },
  { id: 'unit3', label: 'Unit 3 · Genetics' },
  { id: 'unit4', label: 'Unit 4 · Eco & Fossils' },
];

export const ArchetypesLibrary: React.FC = () => {
  const navigate = useNavigate();
  const progress = useAserStore((s) => s.progress);
  const setScreenContext = useAserStore((s) => s.setScreenContext);
  const [unitFilter, setUnitFilter] = useState<'all' | UnitId>('all');

  useEffect(() => {
    setScreenContext({
      currentScreen: 'Archetypes Library (All 18 Term 1 Exam Archetypes from Models 1–10)',
      currentArchetypeId: null,
      currentArchetypeTitle: null,
      currentAudioScript: '',
      visibleControls: ['Unit Filter Tabs', 'Open Archetype Briefing & Practice', 'Ask Tutor', 'My Plan'],
      isSealedExam: false,
    });
  }, [setScreenContext]);

  const filtered =
    unitFilter === 'all' ? ARCHETYPES : ARCHETYPES.filter((a) => a.unitId === unitFilter);

  return (
    <div className="max-w-5xl mx-auto px-3.5 sm:px-5 py-5 space-y-4">
      <div className="space-y-1">
        <h1 className="text-xl font-bold text-slate-100">18 Exam Archetypes (Models 1–10)</h1>
        <p className="text-xs sm:text-sm text-slate-400">
          Every recurring question pattern across Term 1 Units 1–4. Models 11 & 12 remain strictly sealed in Mirror Exams.
        </p>
      </div>

      {/* Filter Bar */}
      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {UNIT_FILTERS.map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => setUnitFilter(f.id)}
            className={`shrink-0 min-h-[40px] px-3.5 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
              unitFilter === f.id
                ? 'border-sky-400 bg-sky-500/15 text-sky-200'
                : 'border-slate-700 bg-slate-900/70 text-slate-300 hover:border-slate-500'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Archetypes Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {filtered.map((a) => {
          const p = progress[a.id];
          const secured = Math.min(a.examMarksWeight, p?.securedMarks ?? 0);
          const isMastered = secured >= a.examMarksWeight * 0.85;

          return (
            <button
              key={a.id}
              type="button"
              onClick={() => navigate(`/archetype/${a.id}`)}
              className="text-left rounded-2xl border border-slate-700/80 bg-[#1E293B] hover:border-sky-500/60 p-4 flex flex-col justify-between gap-3 transition-colors cursor-pointer"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-mono-num font-bold text-sky-400">{a.id}</span>
                  <span
                    className={`font-mono-num font-semibold flex items-center gap-1 ${
                      isMastered ? 'text-emerald-400' : 'text-slate-300'
                    }`}
                  >
                    {isMastered && <CheckCircle2 className="w-3.5 h-3.5" />}
                    {secured} / {a.examMarksWeight} raw
                  </span>
                </div>

                <div className="text-sm font-bold text-slate-100 leading-snug">{a.title}</div>
                <div className="text-[11px] text-slate-400">
                  Models {a.modelsCovered.join(', ')} · {a.writtenHeavy ? 'Written Heavy (2m)' : 'MCQ + Short'}
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-800 text-xs">
                <span className="inline-flex items-center gap-1 text-slate-400 font-mono-num">
                  <Clock className="w-3.5 h-3.5" />
                  {a.estimatedMinutes} min
                </span>
                <span className="inline-flex items-center gap-1 text-sky-300 font-semibold">
                  <span>Open</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
