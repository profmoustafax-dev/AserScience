import React, { useMemo } from 'react';
import { ARCHETYPES } from '../data/archetypes';
import { PRACTICE_BANK, getQuestionsForArchetype } from '../data/practiceBank';
import { ArchetypeWhiteboard } from '../components/whiteboards/ScienceWhiteboards';
import { QuestionDiagram } from '../components/whiteboards/QuestionDiagrams';
import { AudioWalkthroughPlayer } from '../components/audio/AudioWalkthroughPlayer';
import {
  gradeChemicalEquationText,
  gradeEquation,
  gradeEssay,
  gradeGraphCompare,
  gradeShortCorrect,
} from '../lib/grading';
import { useAserStore } from '../store/useAserStore';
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
import type { ArchetypeSpec, ScienceQuestion } from '../types/science';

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
      visual: q.diagramKey ? <QuestionDiagram diagramKey={q.diagramKey} /> : undefined,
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
    if (q.redoxAsk) {
      const pickSlots = q.equationSlots.filter(
        (s): s is Extract<typeof s, { type: 'pick' }> => s.type === 'pick',
      );
      const steps: Array<{ id: string; label: string; options: string[]; dir: 'ltr' }> = [
        {
          id: 'reactionType',
          label: '1) Select the Reaction Type:',
          options: shuffleArray(q.reactionTypeOptions),
          dir: 'ltr',
        },
        ...pickSlots.map((slot) => ({
          id: `slot:${slot.id}`,
          label: `Balance / Complete (${slot.label}):`,
          options: shuffleArray(slot.options),
          dir: 'ltr' as const,
        })),
        {
          id: 'oxidizingAgent',
          label: 'Oxidizing Agent (gains e⁻ / gives O):',
          options: shuffleArray(q.redoxAsk.oxidizingOptions),
          dir: 'ltr',
        },
        {
          id: 'reducingAgent',
          label: 'Reducing Agent (loses e⁻ / takes O):',
          options: shuffleArray(q.redoxAsk.reducingOptions),
          dir: 'ltr',
        },
      ];
      return {
        id: `${baseId}-${tag}`,
        baseId,
        formatBadge: 'Redox Equation',
        kind: 'multi_step',
        dir: 'ltr',
        context: q.sourceTag,
        prompt: q.prompt,
        steps,
        hint: q.trapFeedbackAr,
        grade: (ans: WizardAnswer) => {
          const ms = ans.multiStep ?? {};
          const slotValues: Record<string, string> = {};
          for (const slot of pickSlots) {
            if (ms[`slot:${slot.id}`]) slotValues[slot.id] = ms[`slot:${slot.id}`];
          }
          const res = gradeEquation(q, {
            reactionType: ms.reactionType,
            slotValues,
            oxidizingAgent: ms.oxidizingAgent,
            reducingAgent: ms.reducingAgent,
          });
          return {
            isCorrect: res.isFullCredit,
            userAnswerDisplay: `${ms.reactionType || '—'} | Ox: ${ms.oxidizingAgent || '—'} | Red: ${ms.reducingAgent || '—'}`,
            modelAnswerDisplay: `${q.correctReactionType} | ${q.goldEquation} | Ox: ${q.redoxAsk!.correctOxidizing}, Red: ${q.redoxAsk!.correctReducing}`,
            whyRight: res.feedbackAr,
            whyWrong: res.feedbackAr,
            explanation: q.trapFeedbackAr,
          };
        },
      };
    }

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
        const eqOk = gradeChemicalEquationText(q.goldEquation, typedEq);
        const ok = typeOk && eqOk;
        return {
          isCorrect: ok,
          userAnswerDisplay: `${pickedType || '—'} | ${typedEq || '—'}`,
          modelAnswerDisplay: `${q.correctReactionType} | ${q.goldEquation}`,
          whyRight: `صح! المعادلة الموزونة والنوع مظبوطين 100%. ${q.trapFeedbackAr}`,
          whyWrong: `${!typeOk ? `النوع الصح: ${q.correctReactionType}. ` : ''}${!eqOk ? `راجع وزن المعادلة واتجاه السهم. ` : ''}${q.trapFeedbackAr}`,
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
      visual: q.diagramKey ? <QuestionDiagram diagramKey={q.diagramKey} /> : undefined,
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
    if (q.options && q.options.length > 0 && q.correctOption) {
      const correctIdx = Math.max(0, q.options.indexOf(q.correctOption));
      const { options, correctIndex } = shuffleMcqOptions(q.options, correctIdx);
      return {
        id: `${baseId}-${tag}`,
        baseId,
        formatBadge: q.subType === 'odd_one_out' ? 'Odd One Out' : 'Short / Correct',
        kind: 'mcq',
        dir: 'ltr',
        context: q.underlinedPhrase
          ? `${q.sourceTag} · Underlined phrase: "${q.underlinedPhrase}"`
          : q.sourceTag,
        prompt: q.prompt,
        options,
        correctIndex,
        hint: q.trapFeedbackAr,
        grade: (ans: WizardAnswer) => {
          const picked = typeof ans.mcqIndex === 'number' ? options[ans.mcqIndex] : '';
          const res = gradeShortCorrect(q, picked);
          return {
            isCorrect: res.isFullCredit,
            userAnswerDisplay: picked || '—',
            modelAnswerDisplay: q.goldAnswerEn,
            whyRight: res.feedbackAr,
            whyWrong: res.feedbackAr,
            explanation: q.trapFeedbackAr,
          };
        },
      };
    }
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
    const givenLine = q.givenPairs.map((p) => `${p.symbol} = ${p.value}`).join('  |  ');
    if (q.partB) {
      return {
        id: `${baseId}-${tag}`,
        baseId,
        formatBadge: 'Physics 2-Part',
        kind: 'multi_input',
        dir: 'ltr',
        visual: q.diagramKey ? <QuestionDiagram diagramKey={q.diagramKey} /> : undefined,
        context: `${q.sourceTag}\nGiven: ${givenLine}\nFormula A: ${q.correctFormula} | Formula B: ${q.partB.formulaText}`,
        prompt: q.prompt,
        inputs: [
          {
            id: 'partA',
            label: `Part (a) value:`,
            placeholder: `Enter number...`,
            unit: q.correctUnit,
            dir: 'ltr',
          },
          {
            id: 'partB',
            label: `Part (b) — ${q.partB.prompt}`,
            placeholder: `Enter number...`,
            unit: q.partB.correctUnit,
            dir: 'ltr',
          },
        ],
        hint: q.trapFeedbackAr,
        grade: (ans: WizardAnswer) => {
          const rawA = (ans.multiInput?.partA ?? '').trim().replace(/[^\d.-]/g, '');
          const rawB = (ans.multiInput?.partB ?? '').trim().replace(/[^\d.-]/g, '');
          const numA = Number(rawA);
          const numB = Number(rawB);
          const aOk = Boolean(rawA) && Number.isFinite(numA) && Math.abs(numA - q.expectedValue) <= q.tolerance;
          const bOk =
            Boolean(rawB) &&
            Number.isFinite(numB) &&
            Math.abs(numB - q.partB!.expectedValue) <= q.partB!.tolerance;
          const ok = aOk && bOk;
          return {
            isCorrect: ok,
            userAnswerDisplay: `a) ${rawA || '—'} ${q.correctUnit} | b) ${rawB || '—'} ${q.partB!.correctUnit}`,
            modelAnswerDisplay: `a) ${q.expectedValue} ${q.correctUnit} | b) ${q.partB!.expectedValue} ${q.partB!.correctUnit}`,
            whyRight: `ممتاز! الجزئين صح 100%. ${q.goldSolution}`,
            whyWrong: `${q.trapFeedbackAr} (${q.goldSolution})`,
            explanation: q.goldSolution,
          };
        },
      };
    }
    const formulaOpts = shuffleArray(q.formulaOptions);
    return {
      id: `${baseId}-${tag}`,
      baseId,
      formatBadge: 'Physics Problem',
      kind: 'combo_choice_text',
      dir: 'ltr',
      visual: q.diagramKey ? <QuestionDiagram diagramKey={q.diagramKey} /> : undefined,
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
      visual: q.diagramKey ? <QuestionDiagram diagramKey={q.diagramKey} /> : undefined,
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
  const targetArch = ARCHETYPES.find((a) => a.id === lesson.archetypeId) ?? ARCHETYPES[0];
  return (
    <GuidedMissionWizard
      params={params}
      lesson={lesson}
      onRecordVerified={(attempts, passes) => {
        if (attempts <= 0) return;
        useAserStore.getState().recordAttempt({
          archetypeId: targetArch.id,
          earnedRatio: passes / attempts,
          markWeight: targetArch.examMarksWeight,
          rescueId: targetArch.rescueId,
        });
      }}
    />
  );
};
