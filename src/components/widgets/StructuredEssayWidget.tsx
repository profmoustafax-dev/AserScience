import React from 'react';
import { CheckCircle2, AlertTriangle } from 'lucide-react';
import type { EssayQuestion } from '../../types/science';
import type { GradeResult } from '../../lib/grading';
import { VoiceInputButton } from '../audio/VoiceInputButton';

interface Props {
  question: EssayQuestion;
  value: string;
  onChange: (val: string) => void;
  disabled?: boolean;
  showGold?: boolean;
  gradeResult?: GradeResult | null;
  isSealedExam?: boolean;
}

const SUBTYPE_LABEL: Record<EssayQuestion['subType'], string> = {
  give_reason: 'Give Reason',
  what_happens: 'What Happens When',
  what_is_meant: 'What Is Meant By',
  determine: 'Determine / Explain',
  diagram_explain: 'Figure Analysis',
};

export const StructuredEssayWidget: React.FC<Props> = ({
  question,
  value,
  onChange,
  disabled = false,
  showGold = false,
  gradeResult,
  isSealedExam = false,
}) => {
  const appendChip = (chip: string) => {
    if (disabled || isSealedExam) return;
    const trimmed = value.trim();
    if (!trimmed) {
      onChange(chip);
    } else if (!trimmed.toLowerCase().includes(chip.toLowerCase())) {
      onChange(`${trimmed} ${chip}`);
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold uppercase tracking-wide text-sky-300">
          Written Essay · {SUBTYPE_LABEL[question.subType]}
        </span>
        <span className="text-[11px] font-mono-num text-slate-400">
          {question.marks} raw marks
        </span>
      </div>

      {/* Keyword Chip Scaffold — ONLY in Layers 1–3, STRICTLY hidden in Layer 4 Sealed Exam */}
      {!isSealedExam && !disabled && question.scaffoldChips.length > 0 && (
        <div className="space-y-1.5">
          <div className="text-[11px] text-slate-400">
            Tap key terms to insert into your English answer:
          </div>
          <div className="flex flex-wrap gap-1.5">
            {question.scaffoldChips.map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => appendChip(chip)}
                className="min-h-[38px] px-2.5 py-1 rounded-lg border border-sky-500/35 bg-sky-500/10 hover:bg-sky-500/20 text-sky-200 text-xs font-medium cursor-pointer active:scale-[0.98]"
              >
                + {chip}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* English Answer Input */}
      <textarea
        dir="ltr"
        lang="en"
        rows={4}
        disabled={disabled}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={
          isSealedExam
            ? 'Write your concise scientific answer in English…'
            : 'Type your English exam answer here (or tap chips / Speak)…'
        }
        className="w-full rounded-xl border border-slate-700 bg-slate-950 p-3.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-sky-400 focus:outline-none leading-relaxed disabled:opacity-80"
      />

      {/* English Voice Dictation — ONLY in Layers 1–3, STRICTLY disabled in Layer 4 */}
      {!isSealedExam && !disabled && (
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <VoiceInputButton
            language="en"
            label="Speak English Answer"
            promptHint={`Prep 3 Science exam answer: ${question.scaffoldChips.join(', ')}`}
            onTranscript={(spoken) => {
              const trimmed = value.trim();
              onChange(trimmed ? `${trimmed} ${spoken}` : spoken);
            }}
          />
          {value.trim().length > 0 && (
            <button
              type="button"
              onClick={() => onChange('')}
              className="text-xs text-slate-400 hover:text-slate-200 px-2 py-1 cursor-pointer"
            >
              Clear
            </button>
          )}
        </div>
      )}

      {/* MOE Gold Phrasing Comparison Card (shown after submission) */}
      {showGold && (
        <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-3.5 space-y-2.5">
          <div className="text-[11px] font-semibold uppercase tracking-wide text-emerald-300">
            MOE Gold Phrasing Comparison
          </div>
          <div dir="ltr" className="text-sm text-slate-100 leading-relaxed font-medium">
            {question.goldAnswerEn}
          </div>

          {gradeResult && (gradeResult.matchedLabels.length > 0 || gradeResult.missedLabels.length > 0) && (
            <div className="pt-2 border-t border-emerald-500/20 grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              {gradeResult.matchedLabels.length > 0 && (
                <div className="space-y-1">
                  <div className="text-emerald-300 font-semibold flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Concepts Secured</span>
                  </div>
                  <ul className="space-y-0.5 text-slate-200 pl-4 list-disc">
                    {gradeResult.matchedLabels.map((m, i) => (
                      <li key={i}>{m}</li>
                    ))}
                  </ul>
                </div>
              )}
              {gradeResult.missedLabels.length > 0 && (
                <div className="space-y-1">
                  <div className="text-amber-300 font-semibold flex items-center gap-1">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>Missing for Full 2/2</span>
                  </div>
                  <ul className="space-y-0.5 text-slate-300 pl-4 list-disc">
                    {gradeResult.missedLabels.map((m, i) => (
                      <li key={i}>{m}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
