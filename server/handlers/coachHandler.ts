import type { Request, Response } from 'express';
import { AI_MODELS, getAiClient } from './aiRouter.ts';

interface CoachRequestBody {
  requestKind?: 'ask_tutor' | 'daily_plan' | 'wise_feedback';
  subjectId?: string;
  studentAlias?: string;
  currentScreen?: string;
  currentArchetypeId?: string;
  currentArchetypeTitle?: string;
  currentAudioScript?: string;
  visibleControls?: string[];
  isSealedExam?: boolean;
  question?: string;
  daysLeft?: number;
  securedMarks?: number;
  totalMarks?: number;
  weakArchetypes?: Array<{ id: string; title: string; markWeight: number; misses: number }>;
  unstudiedArchetypes?: Array<{ id: string; title: string; markWeight: number; writtenHeavy: boolean }>;
  recentTraps?: string[];
}

const TUTOR_BASE_RULES = `
You are Aser's direct, respectful Prep 3 Science private tutor in Egypt (Official Language Schools - Term 1 2026-2027).
CRITICAL LANGUAGE & PSYCHOLOGY RULES:
1. Speak in calm, natural, respectful masculine Cairo Egyptian Arabic (e.g., "بص يا آسر، خليك معايا، ركّز في النقطة دي").
2. NEVER use standalone Arabic-only science terms. Aser studies Science strictly in English. ALWAYS write exact official English exam terms (e.g., Oxidation, Reduction, Oxidizing Agent, Reducing Agent, Chemical Activity Series, Ohm's Law, Potential Difference, Carrying Capacity, Dominant Allele, Recessive Allele, Index Fossil, Homologous Structures, Analogous Structures) directly in English, or immediately pair any Arabic intuition with the English term right beside it.
3. STRICTLY BANNED words/phrases: "دي سهلة جداً", "شاطر", "يا بطل", "Remedial", "Basics", "Grade 6", "Grade 7", "Grade 8".
4. Never use ^ carets or * multiplication signs in formulas — write H₂O, CO₂, Cu²⁺, ×, → cleanly.
5. Keep answers concise, tactical, and focused strictly on scoring marks in the 40-raw-mark MOE Prep 3 Science exam.
`.trim();

export async function handleCoachRequest(req: Request, res: Response): Promise<void> {
  try {
    const body = (req.body ?? {}) as CoachRequestBody;
    const requestKind = body.requestKind ?? 'ask_tutor';
    const studentAlias = typeof body.studentAlias === 'string' && body.studentAlias.trim()
      ? body.studentAlias.trim().slice(0, 40)
      : 'Aser';

    const ai = getAiClient();

    if (requestKind === 'daily_plan') {
      const daysLeft = Number.isFinite(body.daysLeft) ? Math.max(0, Math.round(body.daysLeft!)) : 29;
      const securedMarks = Number.isFinite(body.securedMarks) ? body.securedMarks! : 0;
      const totalMarks = Number.isFinite(body.totalMarks) ? body.totalMarks! : 40;
      const weak = Array.isArray(body.weakArchetypes) ? body.weakArchetypes.slice(0, 8) : [];
      const unstudied = Array.isArray(body.unstudiedArchetypes) ? body.unstudiedArchetypes.slice(0, 10) : [];
      const recentTraps = Array.isArray(body.recentTraps) ? body.recentTraps.slice(0, 6) : [];

      const prompt = `
Student: ${studentAlias} (Prep 3 Science, Term 1 Exam on Thu 21 Jan).
Days left: ${daysLeft}.
Secured Marks: ${securedMarks} / ${totalMarks} Raw (${(securedMarks / 2).toFixed(1)} / 20 Certificate).
Weak Archetypes: ${JSON.stringify(weak)}
Unstudied Archetypes: ${JSON.stringify(unstudied)}
Recent Traps: ${JSON.stringify(recentTraps)}

Build today's focused study plan with EXACTLY 3 prioritized missions (picking IDs strictly from Weak or Unstudied archetypes provided above, prioritizing weak archetypes and high-ROI 2-mark written archetypes first).
Return JSON matching the schema.
      `.trim();

      const interaction = await ai.interactions.create({
        model: AI_MODELS.coach,
        system_instruction: `${TUTOR_BASE_RULES}\nFor daily_plan, output a calm, practical Cairo mentor greeting (1 sentence), a sharp strategic mentorNote (2 sentences max), and 3 concrete missions with valid archetypeId values from the provided lists.`,
        input: prompt,
        generation_config: { thinking_level: 'low' },
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              greeting: { type: 'string' },
              mentorNote: { type: 'string' },
              missions: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    archetypeId: { type: 'string' },
                    title: { type: 'string' },
                    reason: { type: 'string' },
                    estimatedMinutes: { type: 'integer' },
                    markYield: { type: 'string' },
                  },
                  required: ['archetypeId', 'title', 'reason', 'estimatedMinutes', 'markYield'],
                },
              },
            },
            required: ['greeting', 'mentorNote', 'missions'],
          },
        },
        store: false,
      });

      const raw = interaction.output_text?.trim() || '{}';
      const parsed = JSON.parse(raw);
      res.status(200).json({ ok: true, plan: parsed });
      return;
    }

    // Hermetic Exam Guard for Sealed Mirror Exams
    const isSealedExam = Boolean(body.isSealedExam);
    const question = typeof body.question === 'string' ? body.question.trim().slice(0, 800) : '';
    if (!question) {
      res.status(400).json({ error: 'Question cannot be empty.' });
      return;
    }

    const screenContext = {
      currentScreen: body.currentScreen ?? 'home',
      currentArchetypeId: body.currentArchetypeId ?? null,
      currentArchetypeTitle: body.currentArchetypeTitle ?? null,
      visibleControls: Array.isArray(body.visibleControls) ? body.visibleControls.slice(0, 12) : [],
      currentAudioScriptExcerpt:
        typeof body.currentAudioScript === 'string' ? body.currentAudioScript.slice(0, 1200) : '',
    };

    const systemInstruction = isSealedExam
      ? `${TUTOR_BASE_RULES}
HERMETIC SEALED MIRROR EXAM LOCK (NON-NEGOTIABLE):
Aser is currently inside a Layer 4 Sealed Mirror Exam.
- You may ONLY answer questions about how the app UI buttons, timer, question navigator, or submit controls work.
- If Aser asks ANY science question, formula, definition, hint, equation, or answer verification, you MUST politely refuse in 2 short calm Cairo Arabic sentences ("بص يا آسر، إنت دلوقتي جوه Sealed Mirror Exam، فمش مسموح أدي أي تلميح علمي قبل ما تعمل Submit. لو محتاج تعرف أي زرار بيعمل إيه في الشاشة أنا معاك، وبعد ما تسلم الورقة هنراجع كل سؤال سوا.") and give ZERO scientific hints.`
      : `${TUTOR_BASE_RULES}
Answer Aser's question clearly in 2 to 5 concise sentences in Cairo Egyptian Arabic using exact English scientific exam terms. If he asks what a button/control does, explain it clearly using the visibleControls context. If he asks for the exam trap, name the exact MOE trap and give one concrete rule to lock the mark.`;

    const interaction = await ai.interactions.create({
      model: AI_MODELS.coach,
      system_instruction: systemInstruction,
      input: `Context: ${JSON.stringify(screenContext)}\n\nStudent (${studentAlias}) asks: ${question}`,
      generation_config: { thinking_level: 'low' },
      store: false,
    });

    const reply = interaction.output_text?.trim();
    if (!reply) {
      res.status(502).json({ error: 'Empty response from tutor model.' });
      return;
    }

    res.status(200).json({
      ok: true,
      reply,
      isSealedGuardActive: isSealedExam,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Coach request failed';
    res.status(502).json({ error: message });
  }
}
