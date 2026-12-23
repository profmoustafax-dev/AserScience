import React from 'react';
import { Delete } from 'lucide-react';
import type { CircuitOhmQuestion } from '../../types/science';
import type { CircuitOhmAnswer } from '../../lib/grading';

interface Props {
  question: CircuitOhmQuestion;
  value: CircuitOhmAnswer;
  onChange: (val: CircuitOhmAnswer) => void;
  disabled?: boolean;
  showGold?: boolean;
}

const KEYS = ['7', '8', '9', '4', '5', '6', '1', '2', '3', '.', '0', 'BACK'];

export const CircuitOhmWidget: React.FC<Props> = ({
  question,
  value,
  onChange,
  disabled = false,
  showGold = false,
}) => {
  const [activeField, setActiveField] = React.useState<'A' | 'B'>('A');

  const handleKey = (k: string) => {
    if (disabled) return;
    const current = activeField === 'A' ? (value.numericValue ?? '') : (value.partBValue ?? '');
    let next = current;
    if (k === 'BACK') {
      next = current.slice(0, -1);
    } else if (k === '.') {
      if (!current.includes('.')) next = current ? `${current}.` : '0.';
    } else {
      if (current.length < 10) next = `${current}${k}`;
    }
    if (activeField === 'A') {
      onChange({ ...value, numericValue: next });
    } else {
      onChange({ ...value, partBValue: next });
    }
  };

  return (
    <div className="space-y-4">
      {/* Given Strip */}
      <div className="flex flex-wrap gap-2">
        {question.givenPairs.map((g, i) => (
          <div
            key={i}
            className="rounded-lg border border-sky-500/30 bg-sky-500/10 px-2.5 py-1.5 text-xs font-mono-num"
          >
            <span className="text-sky-300 font-bold">{g.symbol}</span>
            <span className="text-slate-400"> = </span>
            <span className="text-slate-100 font-semibold">{g.value}</span>
          </div>
        ))}
      </div>

      {/* Step 1: Select Formula (0.5 mark) */}
      <div className="space-y-2">
        <div className="text-xs font-semibold uppercase tracking-wide text-slate-400">
          Step 1 · Select Physics Formula (0.5 mark)
        </div>
        <div className="grid grid-cols-2 gap-2">
          {question.formulaOptions.map((f) => {
            const active = value.formula === f;
            const isCorrect = showGold && f === question.correctFormula;
            const isWrong = showGold && active && f !== question.correctFormula;
            return (
              <button
                key={f}
                type="button"
                disabled={disabled}
                onClick={() => onChange({ ...value, formula: f })}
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
                {f}
              </button>
            );
          })}
        </div>
      </div>

      {/* Step 2: Numeric Answer + SI Unit */}
      <div className="space-y-2.5">
        <div className="text-xs font-semibold uppercase tracking-wide text-slate-400">
          Step 2 · Calculate Value & Pick SI Unit
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <div>
            <label className="block text-[11px] text-slate-400 mb-1">
              {question.partB ? 'Part (a) Result' : 'Calculated Value'}
            </label>
            <input
              type="text"
              inputMode="decimal"
              disabled={disabled}
              value={value.numericValue ?? ''}
              onFocus={() => setActiveField('A')}
              onChange={(e) => onChange({ ...value, numericValue: e.target.value.replace(/[^0-9.-]/g, '') })}
              placeholder="Enter number…"
              className={`w-full min-h-[48px] px-3.5 rounded-xl border bg-slate-950 font-mono-num text-base font-bold text-slate-100 placeholder:text-slate-600 focus:outline-none ${
                activeField === 'A' && !disabled ? 'border-sky-400' : 'border-slate-700'
              }`}
            />
          </div>

          <div>
            <div className="text-[11px] text-slate-400 mb-1">SI Unit (0.5 mark)</div>
            <div className="flex flex-wrap gap-1.5">
              {question.unitOptions.map((u) => {
                const active = value.unit === u;
                const isCorrect = showGold && u === question.correctUnit;
                return (
                  <button
                    key={u}
                    type="button"
                    disabled={disabled}
                    onClick={() => onChange({ ...value, unit: u })}
                    className={`min-h-[48px] min-w-[52px] px-3 rounded-xl border text-sm font-mono-num font-bold cursor-pointer disabled:cursor-default ${
                      isCorrect
                        ? 'border-emerald-400 bg-emerald-500/15 text-emerald-200'
                        : active
                          ? 'border-sky-400 bg-sky-500/15 text-sky-200'
                          : 'border-slate-700 bg-slate-900/70 text-slate-200 hover:border-slate-500'
                    }`}
                  >
                    {u}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Optional Part B */}
        {question.partB && (
          <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-3 space-y-2">
            <div className="text-xs font-medium text-slate-200">{question.partB.prompt}</div>
            <div className="flex items-center gap-2">
              <input
                type="text"
                inputMode="decimal"
                disabled={disabled}
                value={value.partBValue ?? ''}
                onFocus={() => setActiveField('B')}
                onChange={(e) => onChange({ ...value, partBValue: e.target.value.replace(/[^0-9.-]/g, '') })}
                placeholder="Part (b) value…"
                className={`flex-1 min-h-[48px] px-3.5 rounded-xl border bg-slate-950 font-mono-num text-base font-bold text-slate-100 placeholder:text-slate-600 focus:outline-none ${
                  activeField === 'B' && !disabled ? 'border-sky-400' : 'border-slate-700'
                }`}
              />
              <span className="px-3 py-2.5 rounded-xl border border-slate-700 bg-slate-800 font-mono-num text-sm font-bold text-sky-300">
                {question.partB.correctUnit}
              </span>
            </div>
          </div>
        )}

        {/* Compact Touch Keypad */}
        {!disabled && (
          <div className="grid grid-cols-6 gap-1.5 pt-1">
            {KEYS.map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => handleKey(k)}
                className="min-h-[44px] rounded-lg border border-slate-700/80 bg-slate-900 hover:bg-slate-800 active:scale-[0.97] text-slate-100 font-mono-num text-sm font-semibold flex items-center justify-center cursor-pointer"
                aria-label={k === 'BACK' ? 'Backspace' : k}
              >
                {k === 'BACK' ? <Delete className="w-4 h-4 text-amber-300" /> : k}
              </button>
            ))}
          </div>
        )}
      </div>

      {showGold && (
        <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-3">
          <div className="text-[11px] font-semibold uppercase tracking-wide text-emerald-300">
            MOE Gold Worked Solution
          </div>
          <div className="mt-1 text-xs sm:text-sm font-mono-num text-slate-100 leading-relaxed">
            {question.goldSolution}
          </div>
        </div>
      )}
    </div>
  );
};
