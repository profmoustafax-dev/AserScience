import React from 'react';
import type { EquationQuestion } from '../../types/science';
import type { EquationAnswer } from '../../lib/grading';

interface Props {
  question: EquationQuestion;
  value: EquationAnswer;
  onChange: (val: EquationAnswer) => void;
  disabled?: boolean;
  showGold?: boolean;
}

export const ChemicalEquationWidget: React.FC<Props> = ({
  question,
  value,
  onChange,
  disabled = false,
  showGold = false,
}) => {
  const slotValues = value.slotValues ?? {};

  return (
    <div className="space-y-4">
      {/* Step 1: Reaction Type */}
      <div className="space-y-2">
        <div className="text-xs font-semibold uppercase tracking-wide text-slate-400">
          Step 1 · Identify Reaction Type
        </div>
        <div className="grid grid-cols-2 gap-2">
          {question.reactionTypeOptions.map((opt) => {
            const active = value.reactionType === opt;
            const isCorrect = showGold && opt === question.correctReactionType;
            const isWrong = showGold && active && opt !== question.correctReactionType;
            return (
              <button
                key={opt}
                type="button"
                disabled={disabled}
                onClick={() => onChange({ ...value, reactionType: opt })}
                className={`min-h-[48px] px-3 py-2 rounded-xl border text-xs sm:text-sm font-medium text-left transition-colors cursor-pointer disabled:cursor-default ${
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

      {/* Step 2: Tap-to-Complete & Balance Equation */}
      <div className="space-y-2.5">
        <div className="text-xs font-semibold uppercase tracking-wide text-slate-400">
          Step 2 · Balance & Complete the Equation
        </div>
        <div
          dir="ltr"
          className="rounded-xl border border-slate-700 bg-slate-950/80 px-3.5 py-3 flex flex-wrap items-center gap-1.5 text-sm sm:text-base font-mono-num text-slate-100"
        >
          {question.equationSlots.map((slot, idx) => {
            if (slot.type === 'static') {
              return (
                <span key={idx} className="font-semibold text-slate-200">
                  {slot.text}
                </span>
              );
            }
            const chosen = slotValues[slot.id];
            const isCorrect = showGold && chosen === slot.correct;
            const isWrong = showGold && Boolean(chosen) && chosen !== slot.correct;
            return (
              <span
                key={slot.id}
                className={`inline-flex items-center px-2 py-0.5 rounded-md border font-bold ${
                  isCorrect
                    ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200'
                    : isWrong
                      ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                      : chosen
                        ? 'border-sky-400 bg-sky-500/20 text-sky-200'
                        : 'border-dashed border-slate-500 bg-slate-800 text-slate-400'
                }`}
              >
                {chosen || `[ ${slot.label} ]`}
              </span>
            );
          })}
        </div>

        {/* Slot Pickers */}
        <div className="space-y-2.5">
          {question.equationSlots
            .filter((s): s is Extract<typeof s, { type: 'pick' }> => s.type === 'pick')
            .map((slot) => (
              <div key={slot.id} className="rounded-xl border border-slate-800 bg-slate-900/50 p-2.5 space-y-2">
                <div className="text-xs font-medium text-slate-300">{slot.label}</div>
                <div className="flex flex-wrap gap-2">
                  {slot.options.map((opt) => {
                    const selected = slotValues[slot.id] === opt;
                    const isCorrect = showGold && opt === slot.correct;
                    return (
                      <button
                        key={opt}
                        type="button"
                        disabled={disabled}
                        onClick={() =>
                          onChange({
                            ...value,
                            slotValues: { ...slotValues, [slot.id]: opt },
                          })
                        }
                        className={`min-h-[44px] min-w-[54px] px-3 rounded-lg border text-sm font-mono-num font-semibold transition-colors cursor-pointer disabled:cursor-default ${
                          isCorrect
                            ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200'
                            : selected
                              ? 'border-sky-400 bg-sky-500/20 text-sky-200'
                              : 'border-slate-700 bg-slate-900 text-slate-200 hover:border-slate-500'
                        }`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
        </div>
      </div>

      {/* Step 3 (Optional): Redox Agents */}
      {question.redoxAsk && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-3 space-y-2">
            <div className="text-xs font-semibold text-sky-300">Oxidizing Agent (Gains e⁻)</div>
            <div className="flex flex-wrap gap-2">
              {question.redoxAsk.oxidizingOptions.map((opt) => {
                const active = value.oxidizingAgent === opt;
                const isCorrect = showGold && opt === question.redoxAsk?.correctOxidizing;
                return (
                  <button
                    key={opt}
                    type="button"
                    disabled={disabled}
                    onClick={() => onChange({ ...value, oxidizingAgent: opt })}
                    className={`min-h-[44px] px-3 rounded-lg border text-sm font-mono-num font-semibold cursor-pointer disabled:cursor-default ${
                      isCorrect
                        ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200'
                        : active
                          ? 'border-sky-400 bg-sky-500/20 text-sky-200'
                          : 'border-slate-700 bg-slate-900 text-slate-200 hover:border-slate-500'
                    }`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-3 space-y-2">
            <div className="text-xs font-semibold text-emerald-300">Reducing Agent (Loses e⁻)</div>
            <div className="flex flex-wrap gap-2">
              {question.redoxAsk.reducingOptions.map((opt) => {
                const active = value.reducingAgent === opt;
                const isCorrect = showGold && opt === question.redoxAsk?.correctReducing;
                return (
                  <button
                    key={opt}
                    type="button"
                    disabled={disabled}
                    onClick={() => onChange({ ...value, reducingAgent: opt })}
                    className={`min-h-[44px] px-3 rounded-lg border text-sm font-mono-num font-semibold cursor-pointer disabled:cursor-default ${
                      isCorrect
                        ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200'
                        : active
                          ? 'border-sky-400 bg-sky-500/20 text-sky-200'
                          : 'border-slate-700 bg-slate-900 text-slate-200 hover:border-slate-500'
                    }`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {showGold && (
        <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-3">
          <div className="text-[11px] font-semibold uppercase tracking-wide text-emerald-300">
            MOE Gold Balanced Equation
          </div>
          <div dir="ltr" className="mt-1 text-sm font-mono-num font-semibold text-slate-100">
            {question.goldEquation}
          </div>
        </div>
      )}
    </div>
  );
};
