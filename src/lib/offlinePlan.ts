import { ARCHETYPES } from '../data/archetypes';
import type { ArchetypeProgress, ArchetypeSpec, DailyPlanData } from '../types/science';

/** First Term 2026–2027 Prep 3 Science Certificate Exam: Thursday, 21 January 2027 */
export const EXAM_DATE_ISO = '2027-01-21T09:00:00+02:00';

export function getDaysToExam(): number {
  const target = new Date(EXAM_DATE_ISO).getTime();
  const now = Date.now();
  const diff = Math.ceil((target - now) / (1000 * 60 * 60 * 24));
  return Math.max(0, diff);
}

export function computeTotalSecuredMarks(progress: Record<string, ArchetypeProgress>): number {
  let sum = 0;
  for (const a of ARCHETYPES) {
    const p = progress[a.id];
    if (p) {
      sum += Math.min(a.examMarksWeight, p.securedMarks);
    }
  }
  return Math.min(40, Math.round(sum * 2) / 2);
}

export interface RankedArchetype {
  archetype: ArchetypeSpec;
  secured: number;
  recoverable: number;
  roiPerHour: number;
  hasSuspendedCheckpoint: boolean;
}

export function rankArchetypesByROI(progress: Record<string, ArchetypeProgress>): RankedArchetype[] {
  return ARCHETYPES.map((a) => {
    const p = progress[a.id];
    const secured = Math.min(a.examMarksWeight, p?.securedMarks ?? 0);
    const recoverable = Math.max(0, Math.round((a.examMarksWeight - secured) * 2) / 2);
    const hours = Math.max(0.2, a.estimatedMinutes / 60);
    const writtenBonus = a.writtenHeavy ? 1.12 : 1.0;
    const roiPerHour = Math.round((recoverable / hours) * writtenBonus * 10) / 10;
    return {
      archetype: a,
      secured,
      recoverable,
      roiPerHour,
      hasSuspendedCheckpoint: Boolean(p?.suspendedCheckpoint),
    };
  }).sort((x, y) => {
    // Prioritize suspended checkpoints first, then highest ROI
    if (x.hasSuspendedCheckpoint !== y.hasSuspendedCheckpoint) {
      return x.hasSuspendedCheckpoint ? -1 : 1;
    }
    return y.roiPerHour - x.roiPerHour;
  });
}

export function buildOfflineDailyPlan(progress: Record<string, ArchetypeProgress>): DailyPlanData {
  const daysLeft = getDaysToExam();
  const secured = computeTotalSecuredMarks(progress);
  const ranked = rankArchetypesByROI(progress);
  const top3 = ranked.filter((r) => r.recoverable > 0).slice(0, 3);
  const chosen = top3.length > 0 ? top3 : ranked.slice(0, 3);

  return {
    greeting: `أهلاً يا آسر — فاضل ${daysLeft} يوم على امتحان الـ Science يوم الخميس 21 يناير، ومثبت لحد دلوقتي ${secured} من 40 خام (${(secured / 2).toFixed(1)} / 20 شهادة).`,
    mentorNote:
      'خلينا نركز النهاردة على أعلى ٣ أنماط مضمونة في أسئلة الـ Written (70% من الامتحان) عشان نرفع الدرجة بأسرع عائد في الساعة.',
    missions: chosen.map((item) => ({
      archetypeId: item.archetype.id,
      title: item.archetype.shortTitle,
      reason: item.hasSuspendedCheckpoint
        ? `كمّل النقطة اللي وقفنا عندها في ${item.archetype.id} وثبّت ${item.recoverable} درجة.`
        : `نمط عالي العائد (${item.roiPerHour} درجة/ساعة) — فاضل فيه ${item.recoverable} درجة من ${item.archetype.examMarksWeight}.`,
      estimatedMinutes: item.archetype.estimatedMinutes,
      markYield: `+${item.recoverable > 0 ? item.recoverable : item.archetype.examMarksWeight} raw marks`,
    })),
    generatedAt: Date.now(),
    source: 'offline',
  };
}
