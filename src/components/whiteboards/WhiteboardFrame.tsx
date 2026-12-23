import React, { useState } from 'react';
import { Maximize2, X } from 'lucide-react';

interface WhiteboardFrameProps {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  showLegend?: boolean;
  compact?: boolean;
}

export const WhiteboardFrame: React.FC<WhiteboardFrameProps> = ({
  title,
  subtitle,
  children,
  showLegend = true,
  compact = false,
}) => {
  const [zoomed, setZoomed] = useState(false);

  return (
    <div className="w-full rounded-xl border border-slate-700/80 bg-[#0B1221] overflow-hidden">
      {/* Header row — non-overlapping top-right Zoom pill */}
      <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 border-b border-slate-800 bg-slate-900/70">
        <div className="min-w-0">
          <div className="text-xs font-semibold text-slate-200 truncate">{title}</div>
          {subtitle && <div className="text-[11px] text-slate-400 truncate">{subtitle}</div>}
        </div>
        <button
          type="button"
          onClick={() => setZoomed(true)}
          aria-label={`Zoom ${title}`}
          className="shrink-0 inline-flex items-center gap-1.5 min-h-[34px] px-2.5 py-1 rounded-lg border border-sky-500/40 bg-sky-500/10 text-sky-300 text-xs font-medium hover:bg-sky-500/20 active:scale-[0.98] transition-colors cursor-pointer"
        >
          <Maximize2 className="w-3.5 h-3.5" />
          <span>Zoom</span>
        </button>
      </div>

      {/* SVG Canvas */}
      <div className={`w-full flex justify-center bg-[#0B1221] ${compact ? 'p-2' : 'p-2.5'}`}>
        <div className="w-full max-w-[440px]">{children}</div>
      </div>

      {/* 4-Color Semantic Legend */}
      {showLegend && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-x-3 gap-y-1.5 px-3.5 py-2 border-t border-slate-800 bg-slate-900/60 text-[11px] text-slate-300">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-sky-400 shrink-0" />
            <span>Given / Flow</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-emerald-400 shrink-0" />
            <span>Secured Rule</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-amber-400 shrink-0" />
            <span>Condition / Alert</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-red-400 shrink-0" />
            <span>Exam Trap</span>
          </div>
        </div>
      )}

      {/* Lightbox Zoom Modal */}
      {zoomed && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/95 backdrop-blur-sm flex flex-col p-3 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={`Zoomed diagram: ${title}`}
        >
          <div className="flex items-center justify-between gap-3 pb-3 border-b border-slate-800">
            <div className="min-w-0">
              <div className="text-sm font-semibold text-slate-100 truncate">{title}</div>
              <div className="text-xs text-slate-400">Pinch to zoom · Tap close to return</div>
            </div>
            <button
              type="button"
              onClick={() => setZoomed(false)}
              className="shrink-0 inline-flex items-center justify-center w-11 h-11 rounded-xl border border-slate-700 bg-slate-800 text-slate-100 hover:bg-slate-700 cursor-pointer"
              aria-label="Close zoom view"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="flex-1 overflow-auto flex items-center justify-center py-4">
            <div className="w-full max-w-[640px]">{children}</div>
          </div>
        </div>
      )}
    </div>
  );
};
