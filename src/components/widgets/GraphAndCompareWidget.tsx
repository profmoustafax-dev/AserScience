import React from 'react';
import type { GraphCompareQuestion } from '../../types/science';
import type { GraphCompareAnswer } from '../../lib/grading';

interface Props {
  question: GraphCompareQuestion;
  value: GraphCompareAnswer;
  onChange: (val: GraphCompareAnswer) => void;
  disabled?: boolean;
  showGold?: boolean;
}

export const GraphAndCompareWidget: React.FC<Props> = ({
  question,
  value,
  onChange,
  disabled = false,
  showGold = false,
}) => {
  const selections = value.selections ?? {};

  const setPick = (key: string, val: string) => {
    if (disabled) return;
    onChange({
      selections: { ...selections, [key]: val },
    });
  };

  return (
    <div className="space-y-3.5">
      {question.rows.map((row, idx) => {
        const hasTwoCols = Boolean(row.colBOptions && row.correctB);
        return (
          <div
            key={idx}
            className="rounded-xl border border-slate-700/80 bg-slate-900/60 p-3 space-y-2.5"
          >
            <div className="text-xs font-semibold text-sky-300">{row.aspect}</div>

            <div className={hasTwoCols ? 'grid grid-cols-1 sm:grid-cols-2 gap-3' : 'space-y-2'}>
              {/* Column A */}
              <div className="space-y-1.5">
                {question.colHeaders?.[0] && (
                  <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                    {question.colHeaders[0]}
                  </div>
                )}
                <div className="flex flex-col gap-1.5">
                  {row.colAOptions.map((opt) => {
                    const key = `${idx}-A`;
                    const active = selections[key] === opt;
                    const isCorrect = showGold && opt === row.correctA;
                    const isWrong = showGold && active && opt !== row.correctA;
                    return (
                      <button
                        key={opt}
                        type="button"
                        disabled={disabled}
                        onClick={() => setPick(key, opt)}
                        className={`min-h-[46px] px-3 py-2 rounded-lg border text-xs sm:text-sm text-left font-medium transition-colors cursor-pointer disabled:cursor-default ${
                          isCorrect
                            ? 'border-emerald-400 bg-emerald-500/15 text-emerald-200'
                            : isWrong
                              ? 'border-amber-400 bg-amber-500/15 text-amber-200'
                              : active
                                ? 'border-sky-400 bg-sky-500/15 text-sky-200'
                                : 'border-slate-700 bg-slate-950/70 text-slate-200 hover:border-slate-500'
                        }`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Column B */}
              {hasTwoCols && row.colBOptions && (
                <div className="space-y-1.5">
                  {question.colHeaders?.[1] && (
                    <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                      {question.colHeaders[1]}
                    </div>
                  )}
                  <div className="flex flex-col gap-1.5">
                    {row.colBOptions.map((opt) => {
                      const key = `${idx}-B`;
                      const active = selections[key] === opt;
                      const isCorrect = showGold && opt === row.correctB;
                      const isWrong = showGold && active && opt !== row.correctB;
                      return (
                        <button
                          key={opt}
                          type="button"
                          disabled={disabled}
                          onClick={() => setPick(key, opt)}
                          className={`min-h-[46px] px-3 py-2 rounded-lg border text-xs sm:text-sm text-left font-medium transition-colors cursor-pointer disabled:cursor-default ${
                            isCorrect
                              ? 'border-emerald-400 bg-emerald-500/15 text-emerald-200'
                              : isWrong
                                ? 'border-amber-400 bg-amber-500/15 text-amber-200'
                                : active
                                  ? 'border-sky-400 bg-sky-500/15 text-sky-200'
                                  : 'border-slate-700 bg-slate-950/70 text-slate-200 hover:border-slate-500'
                          }`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        );
      })}

      {showGold && (
        <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-3">
          <div className="text-[11px] font-semibold uppercase tracking-wide text-emerald-300">
            MOE Gold Answer
          </div>
          <div className="mt-1 text-xs sm:text-sm text-slate-100 leading-relaxed">
            {question.goldSummary}
          </div>
        </div>
      )}
    </div>
  );
};
