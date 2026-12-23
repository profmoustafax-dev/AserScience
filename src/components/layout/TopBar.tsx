import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Atom, CalendarCheck2, MessageSquareText, Lock } from 'lucide-react';
import { useAserStore } from '../../store/useAserStore';

interface TopBarProps {
  onOpenTutor: () => void;
  onOpenPlan: () => void;
}

const DESKTOP_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/archetypes', label: 'Archetypes' },
  { to: '/rescues', label: 'Rescues' },
  { to: '/exams', label: 'Mirror Exams' },
];

export const TopBar: React.FC<TopBarProps> = ({ onOpenTutor, onOpenPlan }) => {
  const location = useLocation();
  const isSealedExam = useAserStore((s) => s.screenContext.isSealedExam);

  return (
    <header className="sticky top-0 z-30 h-14 border-b border-slate-800/90 bg-[#0F172A]/95 backdrop-blur-md">
      <div className="max-w-5xl mx-auto h-full px-3 sm:px-5 flex items-center justify-between gap-2">
        {/* Left: Brand Mark */}
        <Link to="/" className="flex items-center gap-2 min-w-0 shrink">
          <div className="w-8 h-8 rounded-lg bg-sky-500/15 border border-sky-500/40 flex items-center justify-center shrink-0">
            <Atom className="w-4 h-4 text-sky-400" />
          </div>
          <div className="min-w-0 leading-tight">
            <div className="text-sm font-bold text-slate-100 truncate">Aser Science</div>
            <div className="text-[10px] text-slate-400 hidden sm:block">Prep 3 · Term 1</div>
          </div>
        </Link>

        {/* Center: Desktop Nav */}
        <nav className="hidden md:flex items-center gap-1" aria-label="Primary navigation">
          {DESKTOP_LINKS.map((item) => {
            const active =
              item.to === '/'
                ? location.pathname === '/'
                : location.pathname.startsWith(item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-slate-800 text-sky-300'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/50'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Right: TWO Permanently Pinned English AI Assistant Buttons */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onOpenTutor}
            className={`inline-flex items-center gap-1.5 min-h-[38px] px-2.5 sm:px-3 rounded-lg border text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
              isSealedExam
                ? 'border-amber-500/50 bg-amber-500/10 text-amber-200 hover:bg-amber-500/20'
                : 'border-sky-500/50 bg-sky-500/15 text-sky-200 hover:bg-sky-500/25'
            }`}
          >
            {isSealedExam ? (
              <Lock className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            ) : (
              <MessageSquareText className="w-3.5 h-3.5 text-sky-400 shrink-0" />
            )}
            <span>Ask Tutor</span>
          </button>

          <button
            type="button"
            onClick={onOpenPlan}
            className="inline-flex items-center gap-1.5 min-h-[38px] px-2.5 sm:px-3 rounded-lg border border-emerald-500/45 bg-emerald-500/15 text-emerald-200 hover:bg-emerald-500/25 text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer"
          >
            <CalendarCheck2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span>My Plan</span>
          </button>
        </div>
      </div>
    </header>
  );
};
