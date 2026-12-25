import React, { useMemo } from 'react';
import { ARCHETYPES } from '../data/archetypes';
import { PRACTICE_BANK, getQuestionsForArchetype } from '../data/practiceBank';
import { ArchetypeWhiteboard } from '../components/whiteboards/ScienceWhiteboards';
import { AudioWalkthroughPlayer } from '../components/audio/AudioWalkthroughPlayer';
import { parseDrop } from './contract';
import {
  GuidedMissionWizard,
  type WizardExamQuestion,
  type WizardLessonBundle,
  type WizardPracticeQuestion,
} from './GuidedMissionWizard';
import type { ArchetypeSpec, ScienceQuestion } from '../types/science';

function scienceQToWizard(q: ScienceQuestion, arch: ArchetypeSpec): WizardPracticeQuestion | null {
  if (q.kind === 'mcq') {
    return {
      id: q.id,
      prompt: q.prompt,
      options: q.options,
      correctIndex: q.correctIndex,
      hint: q.trapFeedbackAr || arch.classicTrapAr,
      whyRight: `${q.explanationEn} — ${q.trapFeedbackAr}`,
      whyWrong: `الإجابة الصحيحة: "${q.options[q.correctIndex]}". ${q.trapFeedbackAr}`,
      dir: 'ltr',
    };
  }
  if (q.kind === 'equation') {
    const idx = Math.max(0, q.reactionTypeOptions.indexOf(q.correctReactionType));
    return {
      id: q.id,
      context: q.goldEquation,
      prompt: `${q.prompt} — Identify the reaction type:`,
      options: q.reactionTypeOptions,
      correctIndex: idx,
      hint: q.trapFeedbackAr,
      whyRight: `صح! المعادلة الموزونة: ${q.goldEquation}. ${q.trapFeedbackAr}`,
      whyWrong: `النوع الصحيح هو ${q.correctReactionType} (${q.goldEquation}). ${q.trapFeedbackAr}`,
      dir: 'ltr',
    };
  }
  return null;
}

export const GuidedMissionHost: React.FC = () => {
  const params = useMemo(() => parseDrop(window.location.search), []);

  const lesson = useMemo<WizardLessonBundle | null>(() => {
    if (!params) return null;
    const arch = ARCHETYPES.find((a) => a.id === params.archetypeId) ?? ARCHETYPES[0];

    const pool: WizardPracticeQuestion[] = [
      {
        id: `${arch.id}-faded`,
        context: `${arch.fadedExample.promptEn}\n${arch.fadedExample.givenStep}`,
        prompt: arch.fadedExample.blankPrompt,
        options: arch.fadedExample.options,
        correctIndex: arch.fadedExample.correctIndex,
        hint: arch.classicTrapAr,
        whyRight: `${arch.fadedExample.explainAr} (${arch.fadedExample.finalAnswer})`,
        whyWrong: `الإجابة الصح: ${arch.fadedExample.finalAnswer} — ${arch.fadedExample.explainAr}`,
        dir: 'ltr',
      },
    ];

    for (const q of getQuestionsForArchetype(arch.id)) {
      const w = scienceQToWizard(q, arch);
      if (w) pool.push(w);
    }

    // Fill to >= 7 items using same-unit MCQ bank first, then general MCQ bank
    const sameUnitIds = new Set(ARCHETYPES.filter((a) => a.unitId === arch.unitId).map((a) => a.id));
    const extraBank = PRACTICE_BANK.filter(
      (q) => q.kind === 'mcq' && q.archetypeId !== arch.id && sameUnitIds.has(q.archetypeId),
    ).concat(PRACTICE_BANK.filter((q) => q.kind === 'mcq' && !sameUnitIds.has(q.archetypeId)));

    for (const q of extraBank) {
      if (pool.length >= 8) break;
      const qArch = ARCHETYPES.find((a) => a.id === q.archetypeId) ?? arch;
      const w = scienceQToWizard(q, qArch);
      if (w) pool.push(w);
    }

    const practice2 = pool.slice(0, 2);
    const exam5: WizardExamQuestion[] = pool.slice(2, 7).map((q, i) => ({
      id: `${q.id}-ex-${i}`,
      context: q.context,
      prompt: q.prompt,
      options: q.options,
      correctIndex: q.correctIndex,
      explanation: q.whyRight,
      dir: 'ltr',
    }));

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
      practice2,
      exam5,
    };
  }, [params]);

  if (!params || !lesson) return null;
  return <GuidedMissionWizard params={params} lesson={lesson} />;
};
