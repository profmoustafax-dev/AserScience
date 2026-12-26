import React, { useMemo, useState } from 'react';
import type { PunnettQuestion } from '../../types/science';
import type { PunnettAnswer } from '../../lib/grading';

interface Props {
  question: PunnettQuestion;
  value: PunnettAnswer;
  onChange: (val: PunnettAnswer) => void;
  disabled?: boolean;
  showGold?: boolean;
}

/**
 * Derive gamete headers ONLY from the student's selected Step 1 parental cross
 * (so the grid NEVER leaks the correct parental cross before Step 1 is answered!).
 */
function deriveGametesFromCross(
  cross: string | undefined,
  topLen: number,
  sideLen: number,
): { top: string[]; side: string[] } {
  const blanks = {
    top: Array.from({ length: topLen }, () => '?'),
    side: Array.from({ length: sideLen }, () => '?'),
  };
  if (!cross) return blanks;
  const parts = cross.split(/[×x]/i).map((p) => p.trim()).filter(Boolean);
  if (parts.length !== 2) return blanks;

  const extractGametes = (parent: string, count: number): string[] => {
    if (parent.length === 2 && count === 2) {
      return [parent[0], parent[1]];
    }
    if (parent.length === 4 && count === 4) {
      return [
        `${parent[0]}${parent[2]}`,
        `${parent[1]}${parent[2]}`,
        `${parent[0]}${parent[3]}`,
        `${parent[1]}${parent[3]}`,
      ];
    }
    if (parent.length === 4 && count === 1) {
      return [`${parent[0]}${parent[2]}`];
    }
    if (parent.length === 2 && count === 1) {
      return [parent[0]];
    }
    return Array.from({ length: count }, () => '?');
  };

  return {
    top: extractGametes(parts[0], topLen),
    side: extractGametes(parts[1], sideLen),
  };
}

export const PunnettGeneticsWidget: React.FC<Props> = ({
  question,
  value,
  onChange,
  disabled = false,
  showGold = false,
}) => {
  const [activeCell, setActiveCell] = useState<string>('0-0');
  const cells = value.cells ?? {};

  // Show official gametes ONLY on gold review; otherwise derive from student's Step 1 pick (or '?' if none picked)
  const displayedGametes = useMemo(() => {
    if (showGold) {
      return { top: question.topGametes, side: question.sideGametes };
    }
    return deriveGametesFromCross(
      value.parentCross,
      question.topGametes.length,
      question.sideGametes.length,
    );
  }, [showGold, value.parentCross, question.topGametes, question.sideGametes]);

  const handleAssignCell = (genotype: string) => {
    if (disabled) return;
    const nextCells = { ...cells, [activeCell]: genotype };
    onChange({ ...value, cells: nextCells });

    // Auto-advance to next empty cell
    const allKeys: string[] = [];
    question.expectedCells.forEach((row, r) =>
      row.forEach((_, c) => allKeys.push(`${r}-${c}`)),
    );
    const curIdx = allKeys.indexOf(activeCell);
    const nextKey =
      allKeys.slice(curIdx + 1).find((k) => !nextCells[k]) ??
      allKeys.find((k) => !nextCells[k]);
    if (nextKey) setActiveCell(nextKey);
  };

  return (
    <div className="space-y-4">
      {/* Step 1: Parents Cross */}
      <div className="space-y-2">
        <div className="text-xs font-semibold uppercase tracking-wide text-slate-400">
          Step 1 · Select Parental Cross (P)
        </div>
        <div className="grid grid-cols-2 gap-2">
          {question.parentCrossOptions.map((opt) => {
            const active = value.parentCross === opt;
            const isCorrect = showGold && opt === question.correctParentCross;
            const isWrong = showGold && active && opt !== question.correctParentCross;
            return (
              <button
                key={opt}
                type="button"
                disabled={disabled}
                onClick={() => onChange({ ...value, parentCross: opt })}
                className={`min-h-[48px] px-3 rounded-xl border text-sm font-mono-num font-semibold cursor-pointer disabled:cursor-default ${
                  isCorrect
                    ? 'border-emerald-400 bg-emerald-500/15 text-emerald-200'
                    : isWrong
                      ? 'border-amber-400 bg-amber-500/15 text-amber-200'
                      : active
                        ? 'border-sky-400 bg-sky-500/15 text-sky-200'
                        : 'border-slate-700 bg-slate-900/70 text-slate-200 hover:border-slate-500'
                }`}
              >
                {opt}
              </button>
            );
          })}
        </div>
      </div>

      {/* Step 2: Interactive Punnett Grid */}
      <div className="space-y-2.5">
        <div className="text-xs font-semibold uppercase tracking-wide text-slate-400">
          Step 2 · Fill Offspring Genotypes (Tap Cell → Tap Allele Pair)
        </div>
        {!value.parentCross && !showGold && (
          <div className="text-xs text-amber-300/90">
            Select Parental Cross in Step 1 first to split gametes into the table headers.
          </div>
        )}
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-center">
            <thead>
              <tr>
                <th className="p-2 text-xs text-slate-400 font-semibold border border-slate-800 bg-slate-900/80 w-16">
                  G
                </th>
                {displayedGametes.top.map((g, c) => (
                  <th
                    key={`top-${c}`}
                    className={`p-2 text-sm font-mono-num font-bold border border-slate-800 bg-slate-900/80 ${
                      g === '?' ? 'text-slate-500' : 'text-sky-300'
                    }`}
                  >
                    {g}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {displayedGametes.side.map((sg, r) => (
                <tr key={`row-${r}`}>
                  <th
                    className={`p-2 text-sm font-mono-num font-bold border border-slate-800 bg-slate-900/80 ${
                      sg === '?' ? 'text-slate-500' : 'text-emerald-300'
                    }`}
                  >
                    {sg}
                  </th>
                  {displayedGametes.top.map((_, c) => {
                    const key = `${r}-${c}`;
                    const val = cells[key] ?? '';
                    const expected = question.expectedCells[r]?.[c];
                    const isFocused = !disabled && activeCell === key;
                    const isCorrect = showGold && val === expected;
                    const isWrong = showGold && val !== expected;

                    return (
                      <td key={key} className="p-1.5 border border-slate-800 bg-slate-950/60">
                        <button
                          type="button"
                          disabled={disabled}
                          onClick={() => setActiveCell(key)}
                          className={`w-full min-h-[48px] rounded-lg border text-sm font-mono-num font-bold transition-colors cursor-pointer disabled:cursor-default ${
                            isCorrect
                              ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200'
                              : isWrong
                                ? 'border-amber-400 bg-amber-500/15 text-amber-200'
                                : isFocused
                                  ? 'border-sky-400 bg-sky-500/20 text-sky-100 ring-1 ring-sky-400'
                                  : val
                                    ? 'border-slate-600 bg-slate-800 text-slate-100'
                                    : 'border-dashed border-slate-700 bg-slate-900/50 text-slate-500'
                          }`}
                        >
                          {val || '?'}
                        </button>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Genotype Token Bank */}
        {!disabled && (
          <div className="flex flex-wrap gap-2 pt-1">
            {question.cellOptions.map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => handleAssignCell(opt)}
                className="min-h-[44px] min-w-[60px] px-3.5 rounded-xl border border-sky-500/40 bg-sky-500/10 hover:bg-sky-500/20 text-sky-200 font-mono-num text-sm font-bold cursor-pointer active:scale-[0.98]"
              >
                {opt}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Step 3: Phenotypic Ratio / Probability */}
      <div className="space-y-2">
        <div className="text-xs font-semibold uppercase tracking-wide text-slate-400">
          Step 3 · {question.ratioQuestion}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {question.ratioOptions.map((opt) => {
            const active = value.ratio === opt;
            const isCorrect = showGold && opt === question.correctRatio;
            const isWrong = showGold && active && opt !== question.correctRatio;
            return (
              <button
                key={opt}
                type="button"
                disabled={disabled}
                onClick={() => onChange({ ...value, ratio: opt })}
                className={`min-h-[48px] px-3 py-2 rounded-xl border text-xs sm:text-sm font-medium text-left cursor-pointer disabled:cursor-default ${
                  isCorrect
                    ? 'border-emerald-400 bg-emerald-500/15 text-emerald-200'
                    : isWrong
                      ? 'border-amber-400 bg-amber-500/15 text-amber-200'
                      : active
                        ? 'border-sky-400 bg-sky-500/15 text-sky-200'
                        : 'border-slate-700 bg-slate-900/70 text-slate-200 hover:border-slate-500'
                }`}
              >
                {opt}
              </button>
            );
          })}
        </div>
      </div>

      {showGold && (
        <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-3">
          <div className="text-[11px] font-semibold uppercase tracking-wide text-emerald-300">
            MOE Gold Genetics Summary
          </div>
          <div className="mt-1 text-xs sm:text-sm text-slate-100 leading-relaxed">
            {question.goldSummary}
          </div>
        </div>
      )}
    </div>
  );
};
