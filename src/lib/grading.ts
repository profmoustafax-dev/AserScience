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
    .replace(/(\d),(?=\d)/g, '$1')
    .replace(/₂/g, '2')
    .replace(/₃/g, '3')
    .replace(/₄/g, '4')
    .replace(/²⁺/g, '2+')
    .replace(/⁺/g, '+')
    .replace(/⁻/g, '-')
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9+.\s-]/g, ' ')
    .replace(/(?<!\d)\.|\.(?!\d)/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const NEGATION_WORDS = new Set([
  'no',
  'not',
  'never',
  'neither',
  'nor',
  'without',
  'zero',
  'none',
  'nothing',
  'dont',
  'doesnt',
  'didnt',
  'wont',
  'cant',
  'cannot',
  'isnt',
  'arent',
  'wasnt',
  'werent',
  'hasnt',
  'havent',
]);

function isNegativeKeyword(normalizedKw: string): boolean {
  const words = normalizedKw.split(' ').filter(Boolean);
  return words.some((w) => NEGATION_WORDS.has(w) || w === 'lack' || w === 'lacks' || w === 'lacking');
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

function wordMatchesFuzzy(word: string, kw: string): boolean {
  if (word === kw) return true;
  const maxDist = kw.length >= 8 ? 2 : kw.length >= 5 ? 1 : 0;
  if (maxDist === 0) return false;
  if (Math.abs(word.length - kw.length) > maxDist) return false;
  return levenshtein(word, kw) <= maxDist;
}

function isNegatedAt(ansWords: string[], matchStartIdx: number): boolean {
  const windowStart = Math.max(0, matchStartIdx - 3);
  for (let i = windowStart; i < matchStartIdx; i++) {
    if (NEGATION_WORDS.has(ansWords[i])) return true;
  }
  return false;
}

/**
 * Checks if a student's normalized answer contains a concept keyword with minor English spelling
 * typo tolerance, optional strict word-order enforcement, and negation guarding for positive keywords.
 */
export function matchesKeywordFuzzy(
  answerRaw: string,
  keywordRaw: string,
  options?: { strictOrder?: boolean; skipNegationCheck?: boolean },
): boolean {
  const answer = normalizeText(answerRaw);
  const keyword = normalizeText(keywordRaw);
  if (!answer || !keyword) return false;

  const ansWords = answer.split(' ').filter(Boolean);
  const keyWords = keyword.split(' ').filter(Boolean);
  if (ansWords.length === 0 || keyWords.length === 0) return false;

  const checkNegation = !options?.skipNegationCheck && !isNegativeKeyword(keyword);

  // Strict ordered phrase match (contiguous or allowing at most 1 filler word between tokens)
  if (options?.strictOrder) {
    for (let start = 0; start < ansWords.length; start++) {
      if (!wordMatchesFuzzy(ansWords[start], keyWords[0])) continue;
      if (checkNegation && isNegatedAt(ansWords, start)) continue;
      let cursor = start;
      let allMatched = true;
      for (let k = 1; k < keyWords.length; k++) {
        let foundNext = -1;
        for (let step = 1; step <= 2 && cursor + step < ansWords.length; step++) {
          if (wordMatchesFuzzy(ansWords[cursor + step], keyWords[k])) {
            foundNext = cursor + step;
            break;
          }
        }
        if (foundNext === -1) {
          allMatched = false;
          break;
        }
        cursor = foundNext;
      }
      if (allMatched) return true;
    }
    return false;
  }

  // Single-word keyword match with negation guard
  if (keyWords.length === 1) {
    const kw = keyWords[0];
    for (let i = 0; i < ansWords.length; i++) {
      if (wordMatchesFuzzy(ansWords[i], kw)) {
        if (checkNegation && isNegatedAt(ansWords, i)) continue;
        return true;
      }
    }
    return false;
  }

  // Multi-word phrase: check contiguous/ordered match first (with negation guard)
  for (let start = 0; start < ansWords.length; start++) {
    if (!wordMatchesFuzzy(ansWords[start], keyWords[0])) continue;
    if (checkNegation && isNegatedAt(ansWords, start)) continue;
    let cursor = start;
    let allMatched = true;
    for (let k = 1; k < keyWords.length; k++) {
      let foundNext = -1;
      for (let step = 1; step <= 2 && cursor + step < ansWords.length; step++) {
        if (wordMatchesFuzzy(ansWords[cursor + step], keyWords[k])) {
          foundNext = cursor + step;
          break;
        }
      }
      if (foundNext === -1) {
        allMatched = false;
        break;
      }
      cursor = foundNext;
    }
    if (allMatched) return true;
  }

  // Fallback unordered content-word match (only when every content word appears un-negated)
  const important = keyWords.filter((w) => w.length >= 3);
  if (important.length === 0) return false;
  return important.every((kw) => {
    for (let i = 0; i < ansWords.length; i++) {
      if (wordMatchesFuzzy(ansWords[i], kw)) {
        if (checkNegation && isNegatedAt(ansWords, i)) continue;
        return true;
      }
    }
    return false;
  });
}

function parseChemSide(sideRaw: string): string[] {
  return sideRaw
    .split('+')
    .map((term) =>
      term
        .replace(/\((s|l|g|aq|Δ|heat)\)/gi, '')
        .replace(/[↑↓Δ]/g, '')
        .replace(/\s+/g, '')
        .toLowerCase()
        .replace(/^1(?=[a-z])/, ''),
    )
    .filter((t) => t.length > 0 && t !== 'heat' && t !== 'energy')
    .sort();
}

function sanitizeChemEquation(raw: string): string {
  return raw
    .split('|')[0]
    // Strip trailing English parenthetical notes like "(Double Replacement)" while keeping state symbols / chemical groups
    .replace(/\([a-z][a-z\s-]{2,}\)\s*$/i, '')
    .replace(/₂/g, '2')
    .replace(/₃/g, '3')
    .replace(/₄/g, '4')
    .replace(/²⁺/g, '2+')
    .replace(/⁺/g, '+')
    .replace(/⁻/g, '-')
    .replace(/—\s*Δ\s*→|-->|->|=>|→/g, '=')
    .trim();
}

/**
 * Deterministic balanced chemical equation grader:
 * - Splits strictly on reaction arrow (->, =>, →, =) into [reactants, products]
 * - Splits each side on '+'
 * - Strips state symbols (s)/(l)/(g)/(aq), gas/precipitate arrows ↑/↓, and "+ heat"
 * - Preserves stoichiometric coefficients (2HCl, 2Na, 2H2O, etc.)
 * - Rejects unbalanced or reversed equations!
 */
export function gradeChemicalEquationText(goldEquation: string, studentRaw: string): boolean {
  const goldClean = sanitizeChemEquation(goldEquation);
  const stuClean = sanitizeChemEquation(studentRaw);
  if (!goldClean || !stuClean) return false;

  const goldSides = goldClean.split('=');
  const stuSides = stuClean.split('=');
  if (goldSides.length !== 2 || stuSides.length !== 2) return false;

  const goldReactants = parseChemSide(goldSides[0]);
  const goldProducts = parseChemSide(goldSides[1]);
  const stuReactants = parseChemSide(stuSides[0]);
  const stuProducts = parseChemSide(stuSides[1]);

  if (
    goldReactants.length === 0 ||
    goldProducts.length === 0 ||
    stuReactants.length !== goldReactants.length ||
    stuProducts.length !== goldProducts.length
  ) {
    return false;
  }

  return (
    goldReactants.every((t, i) => stuReactants[i] === t) &&
    goldProducts.every((t, i) => stuProducts[i] === t)
  );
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
    const rejected =
      group.rejectIf &&
      group.rejectIf.some((bad) =>
        matchesKeywordFuzzy(text, bad, { strictOrder: true, skipNegationCheck: true }),
      );
    const hit =
      !rejected &&
      group.keywords.some((kw) =>
        matchesKeywordFuzzy(text, kw, { strictOrder: group.strictOrder }),
      );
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
