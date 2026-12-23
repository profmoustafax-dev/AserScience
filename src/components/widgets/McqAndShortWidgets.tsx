import React from 'react';
import type { McqQuestion, ShortCorrectQuestion } from '../../types/science';

const LETTERS = ['A', 'B', 'C', 'D'];

interface McqProps {
  question: McqQuestion;
  value: number | null;
  onChange: (idx: number) => void;
  disabled?: boolean;
  showGold?: boolean;
}

export const McqWidget: React.FC<McqProps> = ({
  question,
  value,
  onChange,
  disabled = false,
  showGold = false,
}) => {
  return (
    <div className="space-y-2.5">
      {question.options.map((opt, idx) => {
        const selected = value === idx;
        const isCorrect = showGold && idx === question.correctIndex;
        const isWrong = showGold && selected && idx !== question.correctIndex;
        return (
          <button
            key={idx}
            type="button"
            disabled={disabled}
            onClick={() => onChange(idx)}
            className={`w-full min-h-[52px] px-3.5 py-3 rounded-xl border text-left flex items-start gap-3 transition-colors cursor-pointer disabled:cursor-default ${
              isCorrect
                ? 'border-emerald-400 bg-emerald-500/15 text-emerald-100'
                : isWrong
                  ? 'border-amber-400 bg-amber-500/15 text-amber-100'
                  : selected
                    ? 'border-sky-400 bg-sky-500/15 text-sky-100'
                    : 'border-slate-700 bg-slate-900/70 text-slate-200 hover:border-slate-500'
            }`}
          >
            <span
              className={`w-7 h-7 rounded-lg shrink-0 flex items-center justify-center text-xs font-mono-num font-bold border ${
                isCorrect
                  ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200'
                  : isWrong
                    ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                    : selected
                      ? 'border-sky-400 bg-sky-500/20 text-sky-200'
                      : 'border-slate-600 bg-slate-800 text-slate-300'
              }`}
            >
              {LETTERS[idx]}
            </span>
            <span dir="ltr" className="text-sm leading-snug pt-0.5 font-medium">
              {opt}
            </span>
          </button>
        );
      })}

      {showGold && (
        <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-3">
          <div className="text-[11px] font-semibold uppercase tracking-wide text-emerald-300">
            Official Explanation
          </div>
          <div dir="ltr" className="mt-1 text-xs sm:text-sm text-slate-100 leading-relaxed">
            {question.explanationEn}
          </div>
        </div>
      )}
    </div>
  );
};

interface ShortProps {
  question: ShortCorrectQuestion;
  value: string;
  onChange: (val: string) => void;
  disabled?: boolean;
  showGold?: boolean;
}

export const ShortCorrectWidget: React.FC<ShortProps> = ({
  question,
  value,
  onChange,
  disabled = false,
  showGold = false,
}) => {
  return (
    <div className="space-y-3">
      {question.underlinedPhrase && (
        <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-200">
          Underlined phrase to replace:{' '}
          <span className="font-bold underline decoration-amber-400 underline-offset-4">
            {question.underlinedPhrase}
          </span>
        </div>
      )}

      {question.options && question.options.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {question.options.map((opt) => {
            const active = value === opt;
            const isCorrect = showGold && opt === question.correctOption;
            const isWrong = showGold && active && opt !== question.correctOption;
            return (
              <button
                key={opt}
                type="button"
                disabled={disabled}
                onClick={() => onChange(opt)}
                className={`min-h-[48px] px-3.5 py-2.5 rounded-xl border text-left text-sm font-medium cursor-pointer disabled:cursor-default ${
                  isCorrect
                    ? 'border-emerald-400 bg-emerald-500/15 text-emerald-100'
                    : isWrong
                      ? 'border-amber-400 bg-amber-500/15 text-amber-100'
                      : active
                        ? 'border-sky-400 bg-sky-500/15 text-sky-100'
                        : 'border-slate-700 bg-slate-900/70 text-slate-200 hover:border-slate-500'
                }`}
              >
                {opt}
              </button>
            );
          })}
        </div>
      ) : (
        <input
          type="text"
          dir="ltr"
          lang="en"
          disabled={disabled}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Write the exact scientific term / correction in English…"
          className="w-full min-h-[48px] px-3.5 rounded-xl border border-slate-700 bg-slate-950 text-sm text-slate-100 placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
        />
      )}

      {showGold && (
        <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-3">
          <div className="text-[11px] font-semibold uppercase tracking-wide text-emerald-300">
            MOE Gold Answer
          </div>
          <div dir="ltr" className="mt-1 text-sm font-semibold text-slate-100">
            {question.goldAnswerEn}
          </div>
        </div>
      )}
    </div>
  );
};
