import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, Layers, Wrench, FileCheck2 } from 'lucide-react';

const TABS = [
  { to: '/', label: 'Home', Icon: Home },
  { to: '/archetypes', label: 'Archetypes', Icon: Layers },
  { to: '/rescues', label: 'Rescues', Icon: Wrench },
  { to: '/exams', label: 'Exams', Icon: FileCheck2 },
];

export const BottomNav: React.FC = () => {
  const location = useLocation();

  return (
    <nav
      aria-label="Mobile navigation"
      className="md:hidden fixed bottom-0 inset-x-0 z-30 border-t border-slate-800 bg-[#0F172A]/95 backdrop-blur-md pb-safe"
    >
      <div className="grid grid-cols-4 h-16 max-w-md mx-auto">
        {TABS.map(({ to, label, Icon }) => {
          const active = to === '/' ? location.pathname === '/' : location.pathname.startsWith(to);
          return (
            <Link
              key={to}
              to={to}
              className={`flex flex-col items-center justify-center gap-1 text-[11px] font-semibold transition-colors ${
                active ? 'text-sky-400' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span>{label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
};
