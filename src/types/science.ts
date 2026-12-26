export type UnitId = 'unit1' | 'unit2' | 'unit3' | 'unit4';

export type ArchetypeId =
  | 'S01' | 'S02' | 'S03' | 'S04' | 'S05'
  | 'S06' | 'S07' | 'S08' | 'S09' | 'S10' | 'S11'
  | 'S12' | 'S13' | 'S14'
  | 'S15' | 'S16' | 'S17' | 'S18';

export type RescueId = 'T01' | 'T02' | 'T03' | 'T04' | 'T05' | 'T06';

export type WidgetKind =
  | 'mcq'
  | 'equation'
  | 'punnett'
  | 'circuit_ohm'
  | 'graph_compare'
  | 'essay'
  | 'short_correct';

export interface TermPill {
  term: string;
  arabicCue?: string;
}

export interface ArchetypeSpec {
  id: ArchetypeId;
  unitId: UnitId;
  unitName: string;
  title: string;
  shortTitle: string;
  examMarksWeight: number; // average raw marks per exam (sum ~ 40)
  writtenHeavy: boolean;
  estimatedMinutes: number;
  modelsCovered: number[]; // Strictly from Models 1–10
  rescueId: RescueId;
  englishTerms: TermPill[];
  classicTrapEn: string;
  classicTrapAr: string;
  audioScriptAr: string;
  audioFile: string; // relative path under public/
  fadedExample: {
    promptEn: string;
    givenStep: string;
    blankPrompt: string;
    options: string[];
    correctIndex: number;
    finalAnswer: string;
    explainAr: string;
  };
}

export interface RescueSpec {
  id: RescueId;
  title: string;
  durationSec: number;
  englishTerms: TermPill[];
  summaryAr: string;
  audioScriptAr: string;
  audioFile: string;
  quickCheck: {
    promptEn: string;
    options: string[];
    correctIndex: number;
    explainAr: string;
  };
}

export interface McqQuestion {
  id: string;
  archetypeId: ArchetypeId;
  kind: 'mcq';
  marks: 1 | 2;
  sourceTag: string;
  prompt: string;
  diagramKey?: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanationEn: string;
  trapFeedbackAr: string;
}

export interface EquationQuestion {
  id: string;
  archetypeId: ArchetypeId;
  kind: 'equation';
  marks: 2;
  sourceTag: string;
  prompt: string;
  reactionTypeOptions: string[];
  correctReactionType: string;
  /** Tokens rendered in the equation; slots with options are interactive tap-to-balance/pick */
  equationSlots: Array<
    | { type: 'static'; text: string }
    | { type: 'pick'; id: string; label: string; options: string[]; correct: string }
  >;
  redoxAsk?: {
    oxidizingOptions: string[];
    correctOxidizing: string;
    reducingOptions: string[];
    correctReducing: string;
  };
  goldEquation: string;
  trapFeedbackAr: string;
}

export interface PunnettQuestion {
  id: string;
  archetypeId: ArchetypeId;
  kind: 'punnett';
  marks: 2;
  sourceTag: string;
  prompt: string;
  parentCrossOptions: string[];
  correctParentCross: string;
  topGametes: string[];
  sideGametes: string[];
  /** Grid rows x cols (2x2 for monohybrid or 1x4 for dihybrid test cross) */
  expectedCells: string[][];
  cellOptions: string[];
  ratioQuestion: string;
  ratioOptions: string[];
  correctRatio: string;
  goldSummary: string;
  trapFeedbackAr: string;
}

export interface CircuitOhmQuestion {
  id: string;
  archetypeId: ArchetypeId;
  kind: 'circuit_ohm';
  marks: 2;
  sourceTag: string;
  prompt: string;
  diagramKey?: string;
  givenPairs: Array<{ symbol: string; value: string }>;
  formulaOptions: string[];
  correctFormula: string;
  expectedValue: number;
  tolerance: number;
  unitOptions: string[];
  correctUnit: string;
  partB?: {
    prompt: string;
    expectedValue: number;
    tolerance: number;
    correctUnit: string;
    formulaText: string;
  };
  goldSolution: string;
  trapFeedbackAr: string;
}

export interface GraphCompareQuestion {
  id: string;
  archetypeId: ArchetypeId;
  kind: 'graph_compare';
  marks: 2;
  sourceTag: string;
  mode: 'comparison_table' | 'graph_interpret';
  prompt: string;
  diagramKey?: string;
  colHeaders?: [string, string];
  rows: Array<{
    aspect: string;
    colAOptions: string[];
    correctA: string;
    colBOptions?: string[];
    correctB?: string;
  }>;
  goldSummary: string;
  trapFeedbackAr: string;
}

export interface EssayQuestion {
  id: string;
  archetypeId: ArchetypeId;
  kind: 'essay';
  marks: 2;
  sourceTag: string;
  subType: 'give_reason' | 'what_happens' | 'what_is_meant' | 'determine' | 'diagram_explain';
  prompt: string;
  diagramKey?: string;
  /** Keyword chip groups shown in Layers 1-3 (hidden in Layer 4 Sealed Mirror!) */
  scaffoldChips: string[];
  /** Concept groups for deterministic rubric grading: each group awards proportional credit */
  conceptRubric: Array<{
    label: string;
    weight: number; // sum = 2.0
    keywords: string[]; // any fuzzy match satisfies this concept group
    /** When true, requires exact ordered phrase match (prevents swapped-agent false positives) */
    strictOrder?: boolean;
    /** Normalized contradictory phrases that invalidate this concept group (e.g. swapped redox agents) */
    rejectIf?: string[];
  }>;
  goldAnswerEn: string;
  trapFeedbackAr: string;
}

export interface ShortCorrectQuestion {
  id: string;
  archetypeId: ArchetypeId;
  kind: 'short_correct';
  marks: 2;
  sourceTag: string;
  subType: 'correct_statement' | 'identify_term' | 'odd_one_out';
  prompt: string;
  underlinedPhrase?: string;
  options?: string[];
  correctOption?: string;
  acceptedKeywords: string[];
  goldAnswerEn: string;
  trapFeedbackAr: string;
}

export type ScienceQuestion =
  | McqQuestion
  | EquationQuestion
  | PunnettQuestion
  | CircuitOhmQuestion
  | GraphCompareQuestion
  | EssayQuestion
  | ShortCorrectQuestion;

export interface ArchetypeProgress {
  briefingCompleted: boolean;
  attempts: number;
  correctCount: number;
  consecutiveMisses: number;
  bestScoreRatio: number; // 0..1
  securedMarks: number; // 0..examMarksWeight
  lastPracticedAt?: number;
  suspendedCheckpoint?: {
    archetypeId: ArchetypeId;
    questionIndex: number;
    rescueId: RescueId;
  } | null;
}

export interface SealedExamSubmission {
  examId: 'model11' | 'model12';
  submittedAt: number;
  rawScore: number; // out of 40
  certificateScore: number; // rawScore / 2 out of 20
  percentage: number;
  elapsedSeconds: number;
  mcqScore: number; // out of 12
  writtenScore: number; // out of 28
  archetypeBreakdown: Record<
    string,
    { earned: number; possible: number; missedQuestionIds: string[] }
  >;
}

export interface DailyPlanMission {
  archetypeId: ArchetypeId;
  title: string;
  reason: string;
  estimatedMinutes: number;
  markYield: string;
}

export interface DailyPlanData {
  greeting: string;
  mentorNote: string;
  missions: DailyPlanMission[];
  generatedAt: number;
  source: 'ai' | 'offline';
}
