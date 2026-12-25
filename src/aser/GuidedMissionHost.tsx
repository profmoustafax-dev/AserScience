import React, { useMemo } from 'react';
import { ARCHETYPES } from '../data/archetypes';
import { PRACTICE_BANK, getQuestionsForArchetype } from '../data/practiceBank';
import { ArchetypeWhiteboard } from '../components/whiteboards/ScienceWhiteboards';
import { AudioWalkthroughPlayer } from '../components/audio/AudioWalkthroughPlayer';
import {
  gradeEssay,
  gradeGraphCompare,
  gradeShortCorrect,
} from '../lib/grading';
import { parseDrop } from './contract';
import {
  GuidedMissionWizard,
  pickDiverseQuestions,
  shuffleArray,
  shuffleMcqOptions,
  type WizardAnswer,
  type WizardLessonBundle,
  type WizardQuestion,
} from './GuidedMissionWizard';
import type { ArchetypeSpec, EquationQuestion, ScienceQuestion } from '../types/science';

function normalizeChemEquation(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/₂/g, '2')
    .replace(/₃/g, '3')
    .replace(/₄/g, '4')
    .replace(/²⁺/g, '2+')
    .replace(/⁻/g, '-')
    .replace(/\((s|l|g|aq)\)/g, '')
    .replace(/[↑↓Δ]/g, '')
    .replace(/-->|->|=>|→|=/g, '=')
    .replace(/\+\s*heat/g, '')
    .replace(/\s+/g, '')
    .trim();
}

function checkBalancedEquationText(q: EquationQuestion, raw: string): boolean {
  const norm = normalizeChemEquation(raw);
  if (!norm || norm.length < 5) return false;

  // Match against gold equation (before any pipe '|' notes)
  const goldMain = normalizeChemEquation(q.goldEquation.split('|')[0].split('(')[0]);
  if (norm === goldMain) return true;

  // Verify every required pick slot token (coefficients + formulas) appears in normalized student equation
  const pickSlots = q.equationSlots.filter(
    (s): s is Extract<typeof s, { type: 'pick' }> => s.type === 'pick',
  );
  const hasArrow = norm.includes('=');
  const allPicksPresent = pickSlots.every((slot) => {
    const cleanExpected = normalizeChemEquation(slot.correct);
    return cleanExpected ? norm.includes(cleanExpected) : true;
  });

  // Also ensure key static chemical formulas appear
  const staticFormulas = q.equationSlots
    .filter((s): s is Extract<typeof s, { type: 'static' }> => s.type === 'static')
    .map((s) => normalizeChemEquation(s.text).replace(/[+=]/g, ''))
    .filter((tok) => /[a-z]/.test(tok) && tok !== 'heat');
  const allStaticsPresent = staticFormulas.every((f) => norm.includes(f));

  return hasArrow && allPicksPresent && allStaticsPresent;
}

function scienceQToWizardQuestion(
  q: ScienceQuestion,
  arch: ArchetypeSpec,
  tag: string,
): WizardQuestion | null {
  const baseId = q.id;

  if (q.kind === 'mcq') {
    const { options, correctIndex } = shuffleMcqOptions(q.options, q.correctIndex);
    return {
      id: `${baseId}-${tag}`,
      baseId,
      formatBadge: 'MCQ',
      kind: 'mcq',
      dir: 'ltr',
      context: q.sourceTag,
      prompt: q.prompt,
      options,
      correctIndex,
      hint: q.trapFeedbackAr || arch.classicTrapAr,
      grade: (ans: WizardAnswer) => {
        const ok = ans.mcqIndex === correctIndex;
        const picked = typeof ans.mcqIndex === 'number' ? options[ans.mcqIndex] : '—';
        return {
          isCorrect: ok,
          userAnswerDisplay: picked,
          modelAnswerDisplay: options[correctIndex],
          whyRight: `${q.explanationEn} — ${q.trapFeedbackAr}`,
          whyWrong: `الإجابة الصحيحة: "${options[correctIndex]}". ${q.trapFeedbackAr}`,
          explanation: `${q.explanationEn} — ${q.trapFeedbackAr}`,
        };
      },
    };
  }

  if (q.kind === 'equation') {
    const typeOpts = shuffleArray(q.reactionTypeOptions);
    return {
      id: `${baseId}-${tag}`,
      baseId,
      formatBadge: 'Balanced Equation',
      kind: 'combo_choice_text',
      dir: 'ltr',
      context: `${q.sourceTag} · Use normal numbers & arrow (e.g. 2Na + 2H2O -> 2NaOH + H2)`,
      prompt: q.prompt,
      choiceLabel: '1) Select the Reaction Type:',
      choiceOptions: typeOpts,
      choiceDir: 'ltr',
      textLabel: '2) Type the balanced chemical equation:',
      textPlaceholder: 'e.g. 2Na + 2H2O -> 2NaOH + H2',
      textMultiline: false,
      textDir: 'ltr',
      hint: q.trapFeedbackAr,
      grade: (ans: WizardAnswer) => {
        const pickedType = ans.choiceValue ?? '';
        const typedEq = (ans.text ?? '').trim();
        const typeOk = pickedType === q.correctReactionType;
        const eqOk = checkBalancedEquationText(q, typedEq);
        const ok = typeOk && eqOk;
        return {
          isCorrect: ok,
          userAnswerDisplay: `${pickedType || '—'} | ${typedEq || '—'}`,
          modelAnswerDisplay: `${q.correctReactionType} | ${q.goldEquation}`,
          whyRight: `صح! المعادلة الموزونة والنوع مظبوطين 100%. ${q.trapFeedbackAr}`,
          whyWrong: `${!typeOk ? `النوع الصح: ${q.correctReactionType}. ` : ''}${!eqOk ? `راجع وزن المعادلة. ` : ''}${q.trapFeedbackAr}`,
          explanation: q.trapFeedbackAr,
        };
      },
    };
  }

  if (q.kind === 'essay') {
    return {
      id: `${baseId}-${tag}`,
      baseId,
      formatBadge: 'Give Reason / Essay',
      kind: 'textarea',
      dir: 'ltr',
      inputDir: 'ltr',
      context: q.sourceTag,
      prompt: q.prompt,
      placeholder: 'Write your scientific answer in clear English...',
      hint: `Key ideas: ${q.scaffoldChips.join(' · ')} — ${q.trapFeedbackAr}`,
      grade: (ans: WizardAnswer) => {
        const raw = (ans.text ?? '').trim();
        const res = gradeEssay(q, raw);
        return {
          isCorrect: res.isFullCredit || res.ratio >= 0.75,
          userAnswerDisplay: raw || '—',
          modelAnswerDisplay: q.goldAnswerEn,
          whyRight: res.feedbackAr,
          whyWrong: res.feedbackAr,
          explanation: res.feedbackAr,
        };
      },
    };
  }

  if (q.kind === 'short_correct') {
    return {
      id: `${baseId}-${tag}`,
      baseId,
      formatBadge: 'Short / Correct',
      kind: 'text',
      dir: 'ltr',
      inputDir: 'ltr',
      context: q.underlinedPhrase
        ? `${q.sourceTag} · Underlined phrase: "${q.underlinedPhrase}"`
        : q.sourceTag,
      prompt: q.prompt,
      placeholder: 'Type the corrected scientific term or phrase...',
      hint: q.trapFeedbackAr,
      grade: (ans: WizardAnswer) => {
        const raw = (ans.text ?? '').trim();
        const res = gradeShortCorrect(q, raw);
        return {
          isCorrect: res.isFullCredit,
          userAnswerDisplay: raw || '—',
          modelAnswerDisplay: q.goldAnswerEn,
          whyRight: res.feedbackAr,
          whyWrong: res.feedbackAr,
          explanation: q.trapFeedbackAr,
        };
      },
    };
  }

  if (q.kind === 'circuit_ohm') {
    const formulaOpts = shuffleArray(q.formulaOptions);
    const givenLine = q.givenPairs.map((p) => `${p.symbol} = ${p.value}`).join('  |  ');
    return {
      id: `${baseId}-${tag}`,
      baseId,
      formatBadge: 'Physics Problem',
      kind: 'combo_choice_text',
      dir: 'ltr',
      context: `${q.sourceTag}\nGiven: ${givenLine}`,
      prompt: q.prompt,
      choiceLabel: '1) Pick the correct formula:',
      choiceOptions: formulaOpts,
      choiceDir: 'ltr',
      textLabel: `2) Type the numerical result (${q.correctUnit}):`,
      textPlaceholder: `Enter number (${q.correctUnit})...`,
      textMultiline: false,
      textDir: 'ltr',
      hint: q.trapFeedbackAr,
      grade: (ans: WizardAnswer) => {
        const pickedFormula = ans.choiceValue ?? '';
        const rawNum = (ans.text ?? '').trim().replace(/[^\d.-]/g, '');
        const parsed = Number(rawNum);
        const formulaOk = pickedFormula === q.correctFormula;
        const numOk =
          Boolean(rawNum) && Number.isFinite(parsed) && Math.abs(parsed - q.expectedValue) <= q.tolerance;
        const ok = formulaOk && numOk;
        return {
          isCorrect: ok,
          userAnswerDisplay: `${pickedFormula || '—'} | ${ans.text?.trim() || '—'} ${q.correctUnit}`,
          modelAnswerDisplay: `${q.correctFormula} → ${q.expectedValue} ${q.correctUnit}`,
          whyRight: `ممتاز! القانون والرقم مظبوطين. ${q.goldSolution}`,
          whyWrong: `${q.trapFeedbackAr} (${q.goldSolution})`,
          explanation: q.goldSolution,
        };
      },
    };
  }

  if (q.kind === 'graph_compare') {
    const steps: Array<{ id: string; label: string; options: string[]; dir: 'ltr' }> = [];
    q.rows.forEach((row, idx) => {
      steps.push({
        id: `${idx}-A`,
        label: q.colHeaders ? `${row.aspect} — ${q.colHeaders[0]}` : row.aspect,
        options: shuffleArray(row.colAOptions),
        dir: 'ltr',
      });
      if (row.colBOptions && row.correctB) {
        steps.push({
          id: `${idx}-B`,
          label: q.colHeaders ? `${row.aspect} — ${q.colHeaders[1]}` : `${row.aspect} (2)`,
          options: shuffleArray(row.colBOptions),
          dir: 'ltr',
        });
      }
    });
    return {
      id: `${baseId}-${tag}`,
      baseId,
      formatBadge: 'Compare / Graph',
      kind: 'multi_step',
      dir: 'ltr',
      context: q.sourceTag,
      prompt: q.prompt,
      steps,
      hint: q.trapFeedbackAr,
      grade: (ans: WizardAnswer) => {
        const res = gradeGraphCompare(q, { selections: ans.multiStep ?? {} });
        const userSummary = steps
          .map((s) => `${s.label}: ${ans.multiStep?.[s.id] || '—'}`)
          .join(' | ');
        return {
          isCorrect: res.isFullCredit,
          userAnswerDisplay: userSummary,
          modelAnswerDisplay: q.goldSummary,
          whyRight: res.feedbackAr,
          whyWrong: res.feedbackAr,
          explanation: q.goldSummary,
        };
      },
    };
  }

  if (q.kind === 'punnett') {
    return {
      id: `${baseId}-${tag}`,
      baseId,
      formatBadge: 'Genetics Cross',
      kind: 'multi_step',
      dir: 'ltr',
      context: q.sourceTag,
      prompt: q.prompt,
      steps: [
        {
          id: 'parents',
          label: 'Select the correct parental cross:',
          options: shuffleArray(q.parentCrossOptions),
          dir: 'ltr',
        },
        {
          id: 'ratio',
          label: q.ratioQuestion,
          options: shuffleArray(q.ratioOptions),
          dir: 'ltr',
        },
      ],
      hint: q.trapFeedbackAr,
      grade: (ans: WizardAnswer) => {
        const pPick = ans.multiStep?.parents ?? '';
        const rPick = ans.multiStep?.ratio ?? '';
        const ok = pPick === q.correctParentCross && rPick === q.correctRatio;
        return {
          isCorrect: ok,
          userAnswerDisplay: `${pPick || '—'} | ${rPick || '—'}`,
          modelAnswerDisplay: `${q.correctParentCross} → ${q.correctRatio}`,
          whyRight: `ممتاز! ${q.goldSummary}`,
          whyWrong: `${q.trapFeedbackAr} (${q.goldSummary})`,
          explanation: q.goldSummary,
        };
      },
    };
  }

  return null;
}

function fadedExampleToQuestion(arch: ArchetypeSpec, tag: string): WizardQuestion {
  const { options, correctIndex } = shuffleMcqOptions(
    arch.fadedExample.options,
    arch.fadedExample.correctIndex,
  );
  const baseId = `${arch.id}-faded`;
  return {
    id: `${baseId}-${tag}`,
    baseId,
    formatBadge: 'Faded Example',
    kind: 'mcq',
    dir: 'ltr',
    context: `${arch.fadedExample.promptEn}\n${arch.fadedExample.givenStep}`,
    prompt: arch.fadedExample.blankPrompt,
    options,
    correctIndex,
    hint: arch.classicTrapAr,
    grade: (ans: WizardAnswer) => {
      const ok = ans.mcqIndex === correctIndex;
      const picked = typeof ans.mcqIndex === 'number' ? options[ans.mcqIndex] : '—';
      return {
        isCorrect: ok,
        userAnswerDisplay: picked,
        modelAnswerDisplay: `${options[correctIndex]} (${arch.fadedExample.finalAnswer})`,
        whyRight: `${arch.fadedExample.explainAr} (${arch.fadedExample.finalAnswer})`,
        whyWrong: `الإجابة الصح: ${arch.fadedExample.finalAnswer} — ${arch.fadedExample.explainAr}`,
        explanation: arch.fadedExample.explainAr,
      };
    },
  };
}

export const GuidedMissionHost: React.FC = () => {
  const params = useMemo(() => parseDrop(window.location.search), []);

  const lesson = useMemo<WizardLessonBundle | null>(() => {
    if (!params) return null;
    const arch = ARCHETYPES.find((a) => a.id === params.archetypeId) ?? ARCHETYPES[0];
    const archMap = new Map(ARCHETYPES.map((a) => [a.id, a]));
    const sameUnitIds = new Set(ARCHETYPES.filter((a) => a.unitId === arch.unitId).map((a) => a.id));

    const buildOwn = (tag: string): WizardQuestion[] => {
      const out: WizardQuestion[] = [fadedExampleToQuestion(arch, tag)];
      for (const q of getQuestionsForArchetype(arch.id)) {
        const w = scienceQToWizardQuestion(q, arch, tag);
        if (w) out.push(w);
      }
      return out;
    };

    const orderedPeerBank = PRACTICE_BANK.filter(
      (q) => q.archetypeId !== arch.id && sameUnitIds.has(q.archetypeId),
    ).concat(
      PRACTICE_BANK.filter((q) => q.archetypeId !== arch.id && !sameUnitIds.has(q.archetypeId)),
    );

    const buildPeers = (tag: string): WizardQuestion[] => {
      const out: WizardQuestion[] = [];
      for (const q of orderedPeerBank) {
        const qArch = archMap.get(q.archetypeId) ?? arch;
        const w = scienceQToWizardQuestion(q, qArch, tag);
        if (w) out.push(w);
      }
      for (const otherArch of ARCHETYPES) {
        if (otherArch.id !== arch.id) {
          out.push(fadedExampleToQuestion(otherArch, tag));
        }
      }
      return out;
    };

    // Practice (5): Anchor 2 from target lesson + diverse MOE Science formats (Equation, Essay/Give Reason, Short/Correct, Physics/Compare, MCQ, Faded)
    const ownP = buildOwn('p');
    const peerP = buildPeers('p');
    const pAnchor = pickDiverseQuestions(ownP, 'science', 2);
    const pExclude = new Set(pAnchor.map((q) => q.baseId ?? q.id));
    const pFormats = new Set(pAnchor.map((q) => q.formatBadge));
    const pRest = pickDiverseQuestions(peerP, 'science', 5 - pAnchor.length, pExclude, pFormats);
    const practice5 = [...pAnchor, ...pRest].slice(0, 5);

    // Exam (5): Strictly non-overlapping MOE-format Science exam mix
    const examExclude = new Set(practice5.map((q) => q.baseId ?? q.id));
    const ownE = buildOwn('e');
    const peerE = buildPeers('e');
    const eAnchor = pickDiverseQuestions(ownE, 'science', 2, examExclude);
    const eExclude2 = new Set([...examExclude, ...eAnchor.map((q) => q.baseId ?? q.id)]);
    const eFormats = new Set(eAnchor.map((q) => q.formatBadge));
    const eRest = pickDiverseQuestions(peerE, 'science', 5 - eAnchor.length, eExclude2, eFormats);
    const exam5 = [...eAnchor, ...eRest].slice(0, 5);

    return {
      subjectId: 'science',
      subjectLabelEn: 'Science',
      archetypeId: arch.id,
      title: arch.title,
      titleDir: 'ltr',
      keyRule: arch.classicTrapAr,
      keyRuleDir: 'rtl',
      whiteboard: <ArchetypeWhiteboard id={arch.id} title={arch.shortTitle} />,
      audioPlayer: (
        <AudioWalkthroughPlayer
          audioFile={arch.audioFile}
          scriptAr={arch.audioScriptAr}
          title="Listen to Cairo Explanation"
        />
      ),
      practice5,
      exam5,
    };
  }, [params]);

  if (!params || !lesson) return null;
  return <GuidedMissionWizard params={params} lesson={lesson} />;
};
