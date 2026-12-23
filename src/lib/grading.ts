import type {
  CircuitOhmQuestion,
  EquationQuestion,
  EssayQuestion,
  GraphCompareQuestion,
  McqQuestion,
  PunnettQuestion,
  ScienceQuestion,
  ShortCorrectQuestion,
} from '../types/science';

export interface GradeResult {
  earned: number;
  possible: number;
  ratio: number; // 0..1
  isFullCredit: boolean;
  isBlank: boolean;
  matchedLabels: string[];
  missedLabels: string[];
  feedbackAr: string;
}

/** Normalize string for typo-tolerant scientific concept matching */
function normalizeText(input: string): string {
  return input
    .toLowerCase()
    .replace(/₂/g, '2')
    .replace(/₃/g, '3')
    .replace(/₄/g, '4')
    .replace(/²⁺/g, '2+')
    .replace(/⁻/g, '-')
    .replace(/[^a-z0-9+.\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  const dp: number[] = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let prev = dp[0];
    dp[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const temp = dp[j];
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[j] = Math.min(dp[j] + 1, dp[j - 1] + 1, prev + cost);
      prev = temp;
    }
  }
  return dp[b.length];
}

/** Checks if a student's normalized answer contains a concept keyword with minor English spelling typo tolerance */
export function matchesKeywordFuzzy(answerRaw: string, keywordRaw: string): boolean {
  const answer = normalizeText(answerRaw);
  const keyword = normalizeText(keywordRaw);
  if (!answer || !keyword) return false;

  if (answer.includes(keyword)) return true;

  const ansWords = answer.split(' ').filter(Boolean);
  const keyWords = keyword.split(' ').filter(Boolean);

  if (keyWords.length === 1) {
    const kw = keyWords[0];
    const maxDist = kw.length >= 8 ? 2 : kw.length >= 5 ? 1 : 0;
    return ansWords.some((w) => {
      if (w === kw) return true;
      if (maxDist === 0) return false;
      if (Math.abs(w.length - kw.length) > maxDist) return false;
      return levenshtein(w, kw) <= maxDist;
    });
  }

  // Multi-word phrase: every content word (>= 3 chars) matches with fuzzy tolerance
  const important = keyWords.filter((w) => w.length >= 3);
  if (important.length === 0) return answer.includes(keyword);
  return important.every((kw) => {
    const maxDist = kw.length >= 8 ? 2 : kw.length >= 5 ? 1 : 0;
    return ansWords.some((w) => w === kw || (maxDist > 0 && Math.abs(w.length - kw.length) <= maxDist && levenshtein(w, kw) <= maxDist));
  });
}

function roundHalf(val: number): number {
  return Math.round(val * 2) / 2;
}

export function gradeMcq(q: McqQuestion, selectedIndex: number | null | undefined): GradeResult {
  if (selectedIndex === null || selectedIndex === undefined) {
    return {
      earned: 0,
      possible: q.marks,
      ratio: 0,
      isFullCredit: false,
      isBlank: true,
      matchedLabels: [],
      missedLabels: ['No option selected'],
      feedbackAr: 'لم يتم اختيار إجابة — 0 درجة.',
    };
  }
  const ok = selectedIndex === q.correctIndex;
  return {
    earned: ok ? q.marks : 0,
    possible: q.marks,
    ratio: ok ? 1 : 0,
    isFullCredit: ok,
    isBlank: false,
    matchedLabels: ok ? ['Correct option'] : [],
    missedLabels: ok ? [] : [`Correct answer: ${q.options[q.correctIndex]}`],
    feedbackAr: ok
      ? `ممتاز يا آسر — خدت ${q.marks} / ${q.marks}. ثبتّ الفكرة الصح.`
      : q.trapFeedbackAr,
  };
}

export interface EquationAnswer {
  reactionType?: string;
  slotValues?: Record<string, string>;
  oxidizingAgent?: string;
  reducingAgent?: string;
}

export function gradeEquation(q: EquationQuestion, ans: EquationAnswer | null | undefined): GradeResult {
  if (!ans) {
    return {
      earned: 0,
      possible: q.marks,
      ratio: 0,
      isFullCredit: false,
      isBlank: true,
      matchedLabels: [],
      missedLabels: ['Unanswered'],
      feedbackAr: 'لم يتم حل المعادلة — 0 درجة.',
    };
  }
  const pickSlots = q.equationSlots.filter((s): s is Extract<typeof s, { type: 'pick' }> => s.type === 'pick');
  const hasAny =
    Boolean(ans.reactionType) ||
    Boolean(ans.oxidizingAgent) ||
    Boolean(ans.reducingAgent) ||
    Object.values(ans.slotValues ?? {}).some(Boolean);

  if (!hasAny) {
    return {
      earned: 0,
      possible: q.marks,
      ratio: 0,
      isFullCredit: false,
      isBlank: true,
      matchedLabels: [],
      missedLabels: ['Unanswered'],
      feedbackAr: 'لم يتم حل المعادلة — 0 درجة.',
    };
  }

  let partsTotal = 1 + pickSlots.length + (q.redoxAsk ? 2 : 0);
  let partsCorrect = 0;
  const matched: string[] = [];
  const missed: string[] = [];

  if (ans.reactionType === q.correctReactionType) {
    partsCorrect += 1;
    matched.push(`Type: ${q.correctReactionType}`);
  } else {
    missed.push(`Type should be ${q.correctReactionType}`);
  }

  for (const slot of pickSlots) {
    if (ans.slotValues?.[slot.id] === slot.correct) {
      partsCorrect += 1;
      matched.push(`${slot.label}: ${slot.correct}`);
    } else {
      missed.push(`${slot.label} should be ${slot.correct}`);
    }
  }

  let swappedAgents = false;
  if (q.redoxAsk) {
    if (ans.oxidizingAgent === q.redoxAsk.correctOxidizing) {
      partsCorrect += 1;
      matched.push(`Oxidizing Agent: ${q.redoxAsk.correctOxidizing}`);
    } else {
      missed.push(`Oxidizing Agent: ${q.redoxAsk.correctOxidizing}`);
    }
    if (ans.reducingAgent === q.redoxAsk.correctReducing) {
      partsCorrect += 1;
      matched.push(`Reducing Agent: ${q.redoxAsk.correctReducing}`);
    } else {
      missed.push(`Reducing Agent: ${q.redoxAsk.correctReducing}`);
    }
    if (
      ans.oxidizingAgent === q.redoxAsk.correctReducing &&
      ans.reducingAgent === q.redoxAsk.correctOxidizing
    ) {
      swappedAgents = true;
    }
  }

  const rawEarned = roundHalf((partsCorrect / Math.max(1, partsTotal)) * q.marks);
  const ratio = rawEarned / q.marks;
  const feedbackAr =
    rawEarned === q.marks
      ? `ممتاز يا آسر — خدت ${q.marks} / ${q.marks} كاملة على الوزن والنوع.`
      : swappedAgents
        ? `خدت ${rawEarned} / ${q.marks}. خلي بالك إنت عكست الـ Oxidizing Agent والـ Reducing Agent! اللي بيفقد e⁻ (Oxidation) هو الـ Reducing Agent.`
        : `خدت ${rawEarned} / ${q.marks}. ${q.trapFeedbackAr}`;

  return {
    earned: rawEarned,
    possible: q.marks,
    ratio,
    isFullCredit: rawEarned === q.marks,
    isBlank: false,
    matchedLabels: matched,
    missedLabels: missed,
    feedbackAr,
  };
}

export interface PunnettAnswer {
  parentCross?: string;
  cells?: Record<string, string>; // key "r-c"
  ratio?: string;
}

export function gradePunnett(q: PunnettQuestion, ans: PunnettAnswer | null | undefined): GradeResult {
  if (!ans) {
    return {
      earned: 0,
      possible: q.marks,
      ratio: 0,
      isFullCredit: false,
      isBlank: true,
      matchedLabels: [],
      missedLabels: ['Unanswered'],
      feedbackAr: 'لم يتم بناء الـ Punnett Square — 0 درجة.',
    };
  }
  const hasAny =
    Boolean(ans.parentCross) ||
    Boolean(ans.ratio) ||
    Object.values(ans.cells ?? {}).some(Boolean);

  if (!hasAny) {
    return {
      earned: 0,
      possible: q.marks,
      ratio: 0,
      isFullCredit: false,
      isBlank: true,
      matchedLabels: [],
      missedLabels: ['Unanswered'],
      feedbackAr: 'لم يتم بناء الـ Punnett Square — 0 درجة.',
    };
  }

  let earned = 0;
  const matched: string[] = [];
  const missed: string[] = [];

  // 0.5 mark for Parents
  if (ans.parentCross === q.correctParentCross) {
    earned += 0.5;
    matched.push(`Parents: ${q.correctParentCross}`);
  } else {
    missed.push(`Parents: ${q.correctParentCross}`);
  }

  // 1.0 mark for Punnett cells
  let totalCells = 0;
  let correctCells = 0;
  q.expectedCells.forEach((row, r) => {
    row.forEach((expected, c) => {
      totalCells += 1;
      const val = (ans.cells?.[`${r}-${c}`] ?? '').trim();
      if (val === expected) {
        correctCells += 1;
      }
    });
  });

  const cellCredit = roundHalf((correctCells / Math.max(1, totalCells)) * 1.0);
  earned += cellCredit;
  if (correctCells === totalCells) {
    matched.push('All Punnett cells correct');
  } else {
    missed.push(`${correctCells}/${totalCells} Punnett cells matched`);
  }

  // 0.5 mark for Ratio/Percentage
  if (ans.ratio === q.correctRatio) {
    earned += 0.5;
    matched.push(`Result: ${q.correctRatio}`);
  } else {
    missed.push(`Expected: ${q.correctRatio}`);
  }

  earned = Math.min(q.marks, roundHalf(earned));
  return {
    earned,
    possible: q.marks,
    ratio: earned / q.marks,
    isFullCredit: earned === q.marks,
    isBlank: false,
    matchedLabels: matched,
    missedLabels: missed,
    feedbackAr:
      earned === q.marks
        ? `ممتاز يا آسر — الـ Punnett Square والنسبة ${q.marks} / ${q.marks} كاملة.`
        : `خدت ${earned} / ${q.marks}. ${q.trapFeedbackAr}`,
  };
}

export interface CircuitOhmAnswer {
  formula?: string;
  numericValue?: string;
  unit?: string;
  partBValue?: string;
  partBUnit?: string;
}

export function gradeCircuitOhm(q: CircuitOhmQuestion, ans: CircuitOhmAnswer | null | undefined): GradeResult {
  if (!ans) {
    return {
      earned: 0,
      possible: q.marks,
      ratio: 0,
      isFullCredit: false,
      isBlank: true,
      matchedLabels: [],
      missedLabels: ['Unanswered'],
      feedbackAr: 'لم يتم إدخال الحل — 0 درجة.',
    };
  }
  const hasAny =
    Boolean(ans.formula) ||
    Boolean(ans.numericValue?.trim()) ||
    Boolean(ans.unit) ||
    Boolean(ans.partBValue?.trim());

  if (!hasAny) {
    return {
      earned: 0,
      possible: q.marks,
      ratio: 0,
      isFullCredit: false,
      isBlank: true,
      matchedLabels: [],
      missedLabels: ['Unanswered'],
      feedbackAr: 'لم يتم إدخال الحل — 0 درجة.',
    };
  }

  let earned = 0;
  const matched: string[] = [];
  const missed: string[] = [];

  // Formula step: 0.5 mark
  if (ans.formula === q.correctFormula) {
    earned += 0.5;
    matched.push(`Formula: ${q.correctFormula}`);
  } else {
    missed.push(`Formula should be ${q.correctFormula}`);
  }

  const parsedNum = Number(ans.numericValue);
  const numOk =
    Boolean(ans.numericValue?.trim()) &&
    Number.isFinite(parsedNum) &&
    Math.abs(parsedNum - q.expectedValue) <= q.tolerance;

  const unitOk = ans.unit === q.correctUnit;

  if (q.partB) {
    // Part A num + unit = 0.75 (0.5 + 0.25), Part B num + unit = 0.75
    let scoreFloat = ans.formula === q.correctFormula ? 0.5 : 0;
    if (numOk) {
      scoreFloat += 0.5;
      matched.push(`Part A value: ${q.expectedValue}`);
    } else {
      missed.push(`Part A value: ${q.expectedValue}`);
    }
    if (unitOk) {
      scoreFloat += 0.25;
      matched.push(`Unit: ${q.correctUnit}`);
    } else {
      missed.push(`Unit: ${q.correctUnit}`);
    }
    const parsedB = Number(ans.partBValue);
    const bNumOk =
      Boolean(ans.partBValue?.trim()) &&
      Number.isFinite(parsedB) &&
      Math.abs(parsedB - q.partB.expectedValue) <= q.partB.tolerance;
    const bUnitOk = !ans.partBUnit || ans.partBUnit === q.partB.correctUnit;
    if (bNumOk && bUnitOk) {
      scoreFloat += 0.75;
      matched.push(`Part B: ${q.partB.expectedValue} ${q.partB.correctUnit}`);
    } else if (bNumOk) {
      scoreFloat += 0.5;
      missed.push(`Part B unit: ${q.partB.correctUnit}`);
    } else {
      missed.push(`Part B: ${q.partB.expectedValue} ${q.partB.correctUnit}`);
    }
    earned = Math.min(q.marks, roundHalf(scoreFloat));
  } else {
    if (numOk) {
      earned += 1.0;
      matched.push(`Value: ${q.expectedValue}`);
    } else {
      missed.push(`Value: ${q.expectedValue}`);
    }
    if (unitOk) {
      earned += 0.5;
      matched.push(`SI Unit: ${q.correctUnit}`);
    } else {
      missed.push(`SI Unit: ${q.correctUnit}`);
    }
    earned = Math.min(q.marks, roundHalf(earned));
  }

  return {
    earned,
    possible: q.marks,
    ratio: earned / q.marks,
    isFullCredit: earned === q.marks,
    isBlank: false,
    matchedLabels: matched,
    missedLabels: missed,
    feedbackAr:
      earned === q.marks
        ? `ممتاز يا آسر — خطوات القانون والرقم والـ SI Unit خدت ${q.marks} / ${q.marks}.`
        : `خدت ${earned} / ${q.marks}. ${q.trapFeedbackAr}`,
  };
}

export interface GraphCompareAnswer {
  selections?: Record<string, string>; // key "rowIdx-A" or "rowIdx-B"
}

export function gradeGraphCompare(q: GraphCompareQuestion, ans: GraphCompareAnswer | null | undefined): GradeResult {
  const sels = ans?.selections ?? {};
  const hasAny = Object.values(sels).some(Boolean);
  if (!hasAny) {
    return {
      earned: 0,
      possible: q.marks,
      ratio: 0,
      isFullCredit: false,
      isBlank: true,
      matchedLabels: [],
      missedLabels: ['Unanswered'],
      feedbackAr: 'لم يتم اختيار عناصر المقارنة/الرسم — 0 درجة.',
    };
  }

  let totalSlots = 0;
  let correctSlots = 0;
  const matched: string[] = [];
  const missed: string[] = [];

  q.rows.forEach((row, idx) => {
    totalSlots += 1;
    if (sels[`${idx}-A`] === row.correctA) {
      correctSlots += 1;
      matched.push(`${row.aspect}: ${row.correctA}`);
    } else {
      missed.push(`${row.aspect}: ${row.correctA}`);
    }
    if (row.correctB) {
      totalSlots += 1;
      if (sels[`${idx}-B`] === row.correctB) {
        correctSlots += 1;
        matched.push(`${row.aspect} (2): ${row.correctB}`);
      } else {
        missed.push(`${row.aspect} (2): ${row.correctB}`);
      }
    }
  });

  const earned = roundHalf((correctSlots / Math.max(1, totalSlots)) * q.marks);
  return {
    earned,
    possible: q.marks,
    ratio: earned / q.marks,
    isFullCredit: earned === q.marks,
    isBlank: false,
    matchedLabels: matched,
    missedLabels: missed,
    feedbackAr:
      earned === q.marks
        ? `ممتاز يا آسر — قراءة دقيقة وخدت ${q.marks} / ${q.marks} كاملة.`
        : `خدت ${earned} / ${q.marks}. ${q.trapFeedbackAr}`,
  };
}

export function gradeEssay(q: EssayQuestion, textRaw: string | null | undefined): GradeResult {
  const text = (textRaw ?? '').trim();
  if (!text) {
    return {
      earned: 0,
      possible: q.marks,
      ratio: 0,
      isFullCredit: false,
      isBlank: true,
      matchedLabels: [],
      missedLabels: q.conceptRubric.map((c) => c.label),
      feedbackAr: 'لم يتم كتابة إجابة — 0 درجة.',
    };
  }

  let score = 0;
  const matched: string[] = [];
  const missed: string[] = [];

  for (const group of q.conceptRubric) {
    const hit = group.keywords.some((kw) => matchesKeywordFuzzy(text, kw));
    if (hit) {
      score += group.weight;
      matched.push(group.label);
    } else {
      missed.push(group.label);
    }
  }

  const earned = Math.min(q.marks, roundHalf(score));
  return {
    earned,
    possible: q.marks,
    ratio: earned / q.marks,
    isFullCredit: earned === q.marks,
    isBlank: false,
    matchedLabels: matched,
    missedLabels: missed,
    feedbackAr:
      earned === q.marks
        ? `ممتاز يا آسر — كتبت كل الـ scientific concepts المطلوبة وخدت ${q.marks} / ${q.marks}.`
        : earned > 0
          ? `خدت ${earned} / ${q.marks} على الأفكار الصح، بس ناقص تذكر: ${missed.join(' + ')}. قارنها بالـ MOE Gold Phrasing.`
          : `خدت 0 / ${q.marks}. ${q.trapFeedbackAr}`,
  };
}

export function gradeShortCorrect(
  q: ShortCorrectQuestion,
  answerRaw: string | null | undefined,
): GradeResult {
  const val = (answerRaw ?? '').trim();
  if (!val) {
    return {
      earned: 0,
      possible: q.marks,
      ratio: 0,
      isFullCredit: false,
      isBlank: true,
      matchedLabels: [],
      missedLabels: ['Unanswered'],
      feedbackAr: 'لم يتم إدخال إجابة — 0 درجة.',
    };
  }

  const ok =
    (q.correctOption && val === q.correctOption) ||
    q.acceptedKeywords.some((kw) => matchesKeywordFuzzy(val, kw));

  return {
    earned: ok ? q.marks : 0,
    possible: q.marks,
    ratio: ok ? 1 : 0,
    isFullCredit: ok,
    isBlank: false,
    matchedLabels: ok ? ['Correct scientific statement/term'] : [],
    missedLabels: ok ? [] : [q.goldAnswerEn],
    feedbackAr: ok
      ? `ممتاز يا آسر — تصحيح دقيق وخدت ${q.marks} / ${q.marks}.`
      : q.trapFeedbackAr,
  };
}

export function gradeQuestion(q: ScienceQuestion, answer: unknown): GradeResult {
  switch (q.kind) {
    case 'mcq':
      return gradeMcq(q, answer as number | null | undefined);
    case 'equation':
      return gradeEquation(q, answer as EquationAnswer | null | undefined);
    case 'punnett':
      return gradePunnett(q, answer as PunnettAnswer | null | undefined);
    case 'circuit_ohm':
      return gradeCircuitOhm(q, answer as CircuitOhmAnswer | null | undefined);
    case 'graph_compare':
      return gradeGraphCompare(q, answer as GraphCompareAnswer | null | undefined);
    case 'essay':
      return gradeEssay(q, answer as string | null | undefined);
    case 'short_correct':
      return gradeShortCorrect(q, answer as string | null | undefined);
  }
}
