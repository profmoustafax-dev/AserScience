import React from 'react';
import { CheckCircle2, AlertTriangle } from 'lucide-react';
import type { ScienceQuestion } from '../../types/science';
import type {
  CircuitOhmAnswer,
  EquationAnswer,
  GradeResult,
  GraphCompareAnswer,
  PunnettAnswer,
} from '../../lib/grading';
import { QuestionDiagram } from '../whiteboards/QuestionDiagrams';
import { ChemicalEquationWidget } from './ChemicalEquationWidget';
import { PunnettGeneticsWidget } from './PunnettGeneticsWidget';
import { CircuitOhmWidget } from './CircuitOhmWidget';
import { GraphAndCompareWidget } from './GraphAndCompareWidget';
import { StructuredEssayWidget } from './StructuredEssayWidget';
import { McqWidget, ShortCorrectWidget } from './McqAndShortWidgets';

interface QuestionRendererProps {
  question: ScienceQuestion;
  answer: unknown;
  onChange: (next: unknown) => void;
  disabled?: boolean;
  showGold?: boolean;
  gradeResult?: GradeResult | null;
  isSealedExam?: boolean;
  questionNumber?: number;
}

export const QuestionRenderer: React.FC<QuestionRendererProps> = ({
  question,
  answer,
  onChange,
  disabled = false,
  showGold = false,
  gradeResult = null,
  isSealedExam = false,
  questionNumber,
}) => {
  const diagramKey = 'diagramKey' in question ? question.diagramKey : undefined;

  return (
    <div className="space-y-4">
      {/* Prompt Header */}
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2 text-xs text-slate-400">
          <span className="font-mono-num font-semibold text-sky-400">
            {questionNumber !== undefined ? `Q${questionNumber}` : question.archetypeId}
            {!isSealedExam && (
              <span className="text-slate-400 font-normal"> · {question.sourceTag}</span>
            )}
          </span>
          <span className="font-mono-num text-slate-300">
            {question.marks} {question.marks === 1 ? 'raw mark' : 'raw marks'}
          </span>
        </div>

        <p dir="ltr" className="text-sm sm:text-base font-semibold text-slate-100 leading-relaxed">
          {question.prompt}
        </p>
      </div>

      {/* Optional Embedded Diagram */}
      {diagramKey && <QuestionDiagram diagramKey={diagramKey} />}

      {/* Widget Dispatch */}
      {question.kind === 'mcq' && (
        <McqWidget
          question={question}
          value={typeof answer === 'number' ? answer : null}
          onChange={onChange}
          disabled={disabled}
          showGold={showGold}
        />
      )}

      {question.kind === 'equation' && (
        <ChemicalEquationWidget
          question={question}
          value={(answer as EquationAnswer) ?? {}}
          onChange={onChange}
          disabled={disabled}
          showGold={showGold}
        />
      )}

      {question.kind === 'punnett' && (
        <PunnettGeneticsWidget
          question={question}
          value={(answer as PunnettAnswer) ?? {}}
          onChange={onChange}
          disabled={disabled}
          showGold={showGold}
        />
      )}

      {question.kind === 'circuit_ohm' && (
        <CircuitOhmWidget
          question={question}
          value={(answer as CircuitOhmAnswer) ?? {}}
          onChange={onChange}
          disabled={disabled}
          showGold={showGold}
        />
      )}

      {question.kind === 'graph_compare' && (
        <GraphAndCompareWidget
          question={question}
          value={(answer as GraphCompareAnswer) ?? {}}
          onChange={onChange}
          disabled={disabled}
          showGold={showGold}
        />
      )}

      {question.kind === 'essay' && (
        <StructuredEssayWidget
          question={question}
          value={typeof answer === 'string' ? answer : ''}
          onChange={onChange}
          disabled={disabled}
          showGold={showGold}
          gradeResult={gradeResult}
          isSealedExam={isSealedExam}
        />
      )}

      {question.kind === 'short_correct' && (
        <ShortCorrectWidget
          question={question}
          value={typeof answer === 'string' ? answer : ''}
          onChange={onChange}
          disabled={disabled}
          showGold={showGold}
        />
      )}

      {/* Wise Feedback Banner (Emerald for Secured, Amber for Diagnostic Trap — NEVER harsh red) */}
      {showGold && gradeResult && (
        <div
          className={`rounded-xl border p-3.5 space-y-1.5 ${
            gradeResult.isFullCredit
              ? 'border-emerald-500/50 bg-emerald-500/10'
              : 'border-amber-500/50 bg-amber-500/10'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-xs font-bold">
              {gradeResult.isFullCredit ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span className="text-emerald-300">Secured</span>
                </>
              ) : (
                <>
                  <AlertTriangle className="w-4 h-4 text-amber-400" />
                  <span className="text-amber-300">Diagnostic Review</span>
                </>
              )}
            </div>
            <span className="text-xs font-mono-num font-bold text-slate-100">
              {gradeResult.earned} / {gradeResult.possible} raw
            </span>
          </div>
          {!isSealedExam && (
            <p dir="rtl" className="text-sm leading-relaxed text-slate-100 font-arabic">
              {gradeResult.feedbackAr}
            </p>
          )}
        </div>
      )}
    </div>
  );
};
