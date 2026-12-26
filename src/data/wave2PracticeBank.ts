import type { ScienceQuestion } from '../types/science';

/**
 * Wave 2 MOE Science Expansion — 38 Official Questions extracted from Models 1–10
 * (covering all missing high-yield topics, mapped cleanly to AserScience S01–S18).
 */
export const WAVE2_SCIENCE_QUESTIONS: ScienceQuestion[] = [
  // ==================== S01: Chemical Reactivity Series & Metal Displacement ====================
  {
    id: 'W2-S01-1',
    archetypeId: 'S01',
    kind: 'essay',
    marks: 2,
    sourceTag: 'Model 1 · Q22',
    subType: 'give_reason',
    prompt:
      'Give a reason: Sodium reacts instantly and violently with cold water, while magnesium reacts only with hot water.',
    scaffoldChips: ['above magnesium', 'chemical reactivity series', 'reacts more readily', '2Na + 2H2O -> 2NaOH + H2'],
    conceptRubric: [
      {
        label: 'Positions sodium above magnesium in the chemical reactivity series',
        weight: 1.0,
        keywords: ['above magnesium', 'chemical reactivity series', 'more active'],
      },
      {
        label: 'Connects higher reactivity to reacting more readily with water',
        weight: 1.0,
        keywords: ['more readily', '2NaOH', 'Mg(OH)2', 'water'],
      },
    ],
    goldAnswerEn:
      'Sodium is above magnesium in the chemical reactivity series and reacts more readily with water. 2Na + 2H2O -> 2NaOH + H2; Mg + 2H2O -> Mg(OH)2 + H2.',
    trapFeedbackAr:
      'السبب الأساسي هو أن الصوديوم يسبق المغنيسيوم في متسلسلة النشاط الكيميائي فيكون أكثر نشاطاً ويتفاعل لحظياً وبعنف مع الماء البارد.',
  },
  {
    id: 'W2-S01-2',
    archetypeId: 'S01',
    kind: 'essay',
    marks: 2,
    sourceTag: 'Model 4 · Q21',
    subType: 'give_reason',
    prompt:
      'Give a reason: Using water to extinguish sodium fires is considered a catastrophic mistake. Support your answer with the balanced chemical equation.',
    scaffoldChips: ['reacts with water', 'heat', 'hydrogen gas', 'flammable', '2Na + 2H2O -> 2NaOH + H2 + heat'],
    conceptRubric: [
      {
        label: 'Explains reaction releases heat and flammable hydrogen gas',
        weight: 1.0,
        keywords: ['hydrogen gas', 'flammable', 'pop sound'],
      },
      {
        label: 'Provides the balanced equation',
        weight: 1.0,
        keywords: ['2Na + 2H2O', '2NaOH'],
      },
    ],
    goldAnswerEn:
      'Sodium reacts with water and releases heat and hydrogen gas. Hydrogen is flammable and burns with a pop sound. 2Na + 2H2O -> 2NaOH + H2 + heat.',
    trapFeedbackAr:
      'لا تكتب فقط (لأنه ينفجر)؛ لازم توضّح تصاعد غاز الهيدروجين القابل للاشتعال الذي يشتعل بفرقعة بفعل الحرارة المنطلقة، وتكتب المعادلة الموزونة.',
  },

  // ==================== S02: Oxidation, Reduction & Agents ====================
  {
    id: 'W2-S02-1',
    archetypeId: 'S02',
    kind: 'mcq',
    marks: 1,
    sourceTag: 'Model 3 · Q3',
    prompt:
      'When a magnesium ribbon burns in oxygen, the reaction is classified as a combustion reaction and can also be classified as a(n) ______ reaction.',
    options: ['Single displacement', 'Thermal decomposition', 'Oxidation–reduction', 'Double displacement'],
    correctIndex: 2,
    explanationEn: '2Mg + O2 -> 2MgO. Magnesium loses electrons (oxidized) and oxygen gains electrons (reduced).',
    trapFeedbackAr:
      'احتراق شريط المغنيسيوم في الأكسجين تفاعل اتحاد مباشر واحتراق، ويُصنَّف أيضاً تفاعل أكسدة واختزال لأن المغنيسيوم يفقد إلكترونات والأكسجين يكتسبها.',
  },

  // ==================== S03: Thermal Decomposition & Double Replacement ====================
  {
    id: 'W2-S03-1',
    archetypeId: 'S03',
    kind: 'mcq',
    marks: 1,
    sourceTag: 'Model 5 · Q9',
    prompt: 'The reaction: HCl(aq) + NaOH(aq) → NaCl(aq) + H₂O(l) is a reaction of __________.',
    options: ['Direct combination', 'Decomposition', 'Single replacement', 'Double replacement'],
    correctIndex: 3,
    explanationEn:
      'Neutralization between hydrochloric acid (HCl) and sodium hydroxide (NaOH) to form sodium chloride and water is a double replacement reaction.',
    trapFeedbackAr:
      'تفاعل التعادل بين حمض وقلوي لتكوين ملح وماء يُعد من تفاعلات الإحلال المزدوج (Double replacement) وليس الإحلال البسيط.',
  },
  {
    id: 'W2-S03-2',
    archetypeId: 'S03',
    kind: 'mcq',
    marks: 1,
    sourceTag: 'Model 9 · Q2',
    prompt: 'Burning steel wool in air is an example of a … reaction.',
    options: ['direct combination', 'thermal decomposition', 'single replacement', 'double replacement'],
    correctIndex: 0,
    explanationEn: 'Iron in the steel wool combines with oxygen in the air to form iron oxides.',
    trapFeedbackAr:
      'احتراق سلك تنظيف الأواني (الحديد) في الهواء تفاعل اتحاد مباشر (Direct combination) بين الحديد والأكسجين، وتزيد مساحة السطح الكبيرة من سرعة الاحتراق.',
  },

  // ==================== S04: Combustion, Gas Tests, Fire Triangle & Safety Match ====================
  {
    id: 'W2-S04-1',
    archetypeId: 'S04',
    kind: 'mcq',
    marks: 1,
    sourceTag: 'Model 2 · Q7',
    prompt:
      'For combustion to occur, the three factors in the combustion triangle must be present. One of them is …',
    options: ['nitrogen', 'carbon dioxide gas', 'oxygen', 'carbon monoxide gas'],
    correctIndex: 2,
    explanationEn: 'The combustion triangle consists of fuel, heat, and oxygen.',
    trapFeedbackAr:
      'مثلث الاحتراق يتكون من: الوقود + الحرارة + الأكسجين (O₂)؛ أما ثاني أكسيد الكربون والنيتروجين فلا يساعدان على الاشتعال.',
  },
  {
    id: 'W2-S04-2',
    archetypeId: 'S04',
    kind: 'essay',
    marks: 2,
    sourceTag: 'Model 6 · Q20',
    subType: 'determine',
    prompt: 'Which part of the fire triangle is removed when a fire is covered with a heavy blanket?',
    scaffoldChips: ['oxygen', 'supply', 'cut off'],
    conceptRubric: [
      { label: 'Identifies oxygen as the removed factor', weight: 1.0, keywords: ['oxygen'] },
      { label: 'Explains oxygen supply is cut off', weight: 1.0, keywords: ['supply', 'cut off', 'isolated', 'removed'] },
    ],
    goldAnswerEn: 'The oxygen supply is cut off.',
    trapFeedbackAr:
      'بطانية الحريق لا تُزيل الوقود ولا تُبرّد مباشرة، بل تعزل الحريق وتقطع إمداد غاز الأكسجين.',
  },
  {
    id: 'W2-S04-3',
    archetypeId: 'S04',
    kind: 'mcq',
    marks: 1,
    sourceTag: 'Model 3 · Q2',
    prompt: 'In the event of a fire in a facility, fire blankets are used to isolate ______.',
    options: ['Fuel', 'Heat', 'Oxygen gas', 'Carbon dioxide gas'],
    correctIndex: 2,
    explanationEn: 'A fire blanket cuts off the supply of oxygen to the fire.',
    trapFeedbackAr: 'بطانيات الحريق تُستخدم لعزل غاز الأكسجين عن المادة المشتعلة لإيقاف الاحتراق.',
  },
  {
    id: 'W2-S04-4',
    archetypeId: 'S04',
    kind: 'mcq',
    marks: 1,
    sourceTag: 'Model 10 · Q3',
    prompt: 'During a fire, a fire blanket isolates the burning material from …',
    options: ['Fuel', 'Heat', 'Oxygen gas', 'Carbon dioxide gas'],
    correctIndex: 2,
    explanationEn: 'Covering a fire with a fire blanket isolates the burning material from oxygen gas, breaking the fire triangle.',
    trapFeedbackAr: 'البطانية تعزل المادة المشتعلة عن غاز الأكسجين، وليس عن ثاني أكسيد الكربون.',
  },
  {
    id: 'W2-S04-5',
    archetypeId: 'S04',
    kind: 'mcq',
    marks: 1,
    sourceTag: 'Model 9 · Q3',
    prompt: 'The gas used in extinguishing fires because it is heavier than air and does not burn is …',
    options: ['oxygen.', 'nitrogen.', 'carbon monoxide.', 'carbon dioxide.'],
    correctIndex: 3,
    explanationEn: 'Carbon dioxide is non-flammable and denser than air, lowering oxygen concentration around the fire.',
    trapFeedbackAr:
      'ثاني أكسيد الكربون (CO₂) أثقل من الهواء ولا يشتعل ولا يساعد على الاشتعال، بينما أول أكسيد الكربون (CO) غاز سام قابل للاشتعال.',
  },
  {
    id: 'W2-S04-6',
    archetypeId: 'S04',
    kind: 'mcq',
    marks: 1,
    sourceTag: 'Model 9 · Q4',
    prompt: 'The color of anhydrous cobalt chloride changes from blue to pink in the presence of …',
    options: ['H₂O', 'CO₂', 'NO₂', 'SO₂'],
    correctIndex: 0,
    explanationEn: 'Water hydrates anhydrous cobalt chloride, producing the pink hydrated form.',
    trapFeedbackAr:
      'كلوريد الكوبالت اللامائي يكشف عن وجود الماء (H₂O) فيتحول من الأزرق إلى الوردي، بينما ماء الجير يكشف عن CO₂.',
  },
  {
    id: 'W2-S04-7',
    archetypeId: 'S04',
    kind: 'essay',
    marks: 2,
    sourceTag: 'Model 5 · Q18',
    subType: 'what_happens',
    prompt:
      'In a complete combustion experiment of natural gas (methane), the combustion gases pass over (1) anhydrous cobalt chloride and then through (2) clear limewater for two minutes. What happens to each of (1) and (2)?',
    scaffoldChips: ['anhydrous cobalt chloride', 'pale blue to pink', 'water vapor', 'limewater', 'turbid (milky)', 'CO2'],
    conceptRubric: [
      { label: 'Cobalt chloride turns from pale blue to pink', weight: 1.0, keywords: ['pink', 'cobalt chloride'] },
      { label: 'Limewater turns turbid (milky)', weight: 1.0, keywords: ['turbid', 'milky'] },
    ],
    goldAnswerEn:
      '(1) Anhydrous cobalt chloride changes from pale blue to pink (due to water vapor). (2) Limewater turns turbid (milky) due to CO2.',
    trapFeedbackAr:
      'تذكر: ناتج احتراق الميثان الكامل هو بخار الماء (يُحوّل كلوريد الكوبالت اللامائي من أزرق باهت إلى وردي) وثاني أكسيد الكربون (يُعكّر ماء الجير الرائق).',
  },
  {
    id: 'W2-S04-8',
    archetypeId: 'S04',
    kind: 'essay',
    marks: 2,
    sourceTag: 'Model 4 · Q17',
    subType: 'determine',
    prompt: 'Compare as indicated: The combustion of coal (carbon) and the combustion of magnesium in terms of the balanced chemical equation.',
    scaffoldChips: ['C + O2 -> CO2', '2Mg + O2 -> 2MgO', 'heating (Δ)'],
    conceptRubric: [
      { label: 'Balanced equation for combustion of coal (carbon)', weight: 1.0, keywords: ['CO2'] },
      { label: 'Balanced equation for combustion of magnesium', weight: 1.0, keywords: ['2MgO'] },
    ],
    goldAnswerEn: 'Combustion of coal (carbon): C + O2 -> CO2 (heat). Combustion of magnesium: 2Mg + O2 -> 2MgO (heat).',
    trapFeedbackAr:
      'لا تنسَ وزن معادلة المغنيسيوم (2Mg + O₂ → 2MgO) ووضع رمز التسخين (Δ) على السهم؛ الكربون يعطي CO₂ والمغنيسيوم يعطي MgO.',
  },
  {
    id: 'W2-S04-9',
    archetypeId: 'S04',
    kind: 'essay',
    marks: 2,
    sourceTag: 'Model 7 · Q23',
    subType: 'what_happens',
    prompt: 'What happens when a magnesium ribbon is burned over a Bunsen flame?',
    scaffoldChips: ['brilliant white flame', 'white powder', 'magnesium oxide', '2Mg + O2 -> 2MgO'],
    conceptRubric: [
      { label: 'Describes brilliant white flame and white powder of magnesium oxide', weight: 1.0, keywords: ['white flame', 'magnesium oxide', 'white powder'] },
      { label: 'Writes balanced combustion equation', weight: 1.0, keywords: ['2MgO'] },
    ],
    goldAnswerEn:
      'Magnesium burns with a brilliant white flame and reacts with oxygen to form a white powder of magnesium oxide: 2Mg + O2 -> 2MgO (on heating).',
    trapFeedbackAr:
      'لا تكتفِ بذكر اللون الأبيض؛ اذكر اللهب الأبيض الساطع وتكوّن مسحوق أبيض من أكسيد المغنيسيوم مع المعادلة الموزونة.',
  },

  // ==================== S05: Air Pollutants, Catalytic Converters & Smoking Hazards ====================
  {
    id: 'W2-S05-1',
    archetypeId: 'S05',
    kind: 'mcq',
    marks: 1,
    sourceTag: 'Model 8 · Q3',
    prompt:
      'When coal burns, it releases a colorless gas with a choking odor. The gas dissolves in water to form sulfurous acid. Which gas is it?',
    options: ['Carbon dioxide', 'Carbon monoxide', 'Sulfur dioxide', 'Methane'],
    correctIndex: 2,
    explanationEn:
      'Sulfur dioxide (SO2) is a colorless gas with a choking odor that dissolves in water to form sulfurous acid: SO2 + H2O -> H2SO3.',
    trapFeedbackAr:
      'انتبه: ثاني أكسيد الكبريت (SO₂) يذوب في الماء مكوناً حمض الكبريتوز (H₂SO₃) وليس حمض الكبريتيك (H₂SO₄)!',
  },
  {
    id: 'W2-S05-2',
    archetypeId: 'S05',
    kind: 'essay',
    marks: 2,
    sourceTag: 'Model 5 · Q14',
    subType: 'what_is_meant',
    prompt: 'What is meant by: Acid gas scrubbers (a device that reduces industrial pollution caused by combustion)?',
    scaffoldChips: ['factory chimneys', 'alkaline solutions', 'neutralization', 'safe precipitated salts', 'acid rain and smog'],
    conceptRubric: [
      { label: 'Explains spraying gases with alkaline solutions in chimneys', weight: 1.0, keywords: ['alkaline solutions', 'alkaline'] },
      { label: 'States neutralization produces safe precipitated salts and reduces acid rain/smog', weight: 1.0, keywords: ['neutralization', 'precipitated salts', 'acid rain'] },
    ],
    goldAnswerEn:
      'As the gases travel through factory chimneys, they pass through a spray of alkaline solutions. Neutralization reactions produce safe precipitated salts and reduce the possibility of acid rain and smog.',
    trapFeedbackAr:
      'أبراج غسيل الغازات الحمضية تعتمد على رش محاليل قلوية لحدوث تفاعل تعادل يُنتج أملاحاً مترسبة آمنة ويقلل من الأمطار الحمضية والضباب الدخاني.',
  },
  {
    id: 'W2-S05-3',
    archetypeId: 'S05',
    kind: 'mcq',
    marks: 1,
    sourceTag: 'Model 5 · Q1',
    prompt: 'Which of the following substances causes addiction to cigarette smoking?',
    options: ['Tar', 'Nicotine', 'Water vapour', 'Oxygen'],
    correctIndex: 1,
    explanationEn: 'Nicotine is the addictive substance in tobacco smoke that acts on the nervous system.',
    trapFeedbackAr:
      'النيكوتين هو المادة المسؤولة عن الإدمان والتأثير على الجهاز العصبي، أما القطران (Tar) فيدمر الحويصلات الهوائية.',
  },
  {
    id: 'W2-S05-4',
    archetypeId: 'S05',
    kind: 'essay',
    marks: 2,
    sourceTag: 'Model 3 · Q21',
    subType: 'give_reason',
    prompt: 'Give a reason: Smoking causes sleep disorders and increased anxiety in adolescents.',
    scaffoldChips: ['Nicotine', 'central nervous system', 'interfere with sleep', 'increase anxiety'],
    conceptRubric: [
      { label: 'Identifies nicotine affecting the central nervous system', weight: 1.0, keywords: ['nicotine', 'central nervous system'] },
      { label: 'Links it to sleep interference and increased anxiety', weight: 1.0, keywords: ['sleep', 'anxiety'] },
    ],
    goldAnswerEn: 'Nicotine affects the central nervous system, which can interfere with sleep and increase anxiety.',
    trapFeedbackAr: 'اذكر صراحةً مادة (النيكوتين) وتأثيرها على (الجهاز العصبي المركزي) وليس مجرد (التدخين ضار).',
  },
  {
    id: 'W2-S05-5',
    archetypeId: 'S05',
    kind: 'essay',
    marks: 2,
    sourceTag: 'Model 7 · Q15',
    subType: 'give_reason',
    prompt: 'Give a scientific reason: Electronic smoking is not a safe alternative to traditional smoking, as some believe.',
    scaffoldChips: ['High nicotine concentrations', 'dependence', 'cardiovascular', 'nervous system'],
    conceptRubric: [
      { label: 'States high nicotine concentrations cause rapid dependence', weight: 1.0, keywords: ['nicotine', 'dependence', 'addiction'] },
      { label: 'Mentions harm to cardiovascular and nervous system functions', weight: 1.0, keywords: ['cardiovascular', 'nervous system'] },
    ],
    goldAnswerEn:
      'High nicotine concentrations in e-cigarette products can cause dependence to develop quickly. Vaping can harm cardiovascular and nervous system functions.',
    trapFeedbackAr:
      'السجائر الإلكترونية تحتوي على تركيزات عالية من النيكوتين تسبب إدماناً سريعاً وتضر بالجهازين الدوري والعصبي.',
  },
  {
    id: 'W2-S05-6',
    archetypeId: 'S05',
    kind: 'essay',
    marks: 2,
    sourceTag: 'Model 6 · Q23',
    subType: 'what_happens',
    prompt: 'What happens to the nicotine when a cigarette is lit and its temperature rises?',
    scaffoldChips: ['evaporates', 'inhaled', 'heart rate', 'blood pressure', 'constricts blood vessels', 'atherosclerosis'],
    conceptRubric: [
      { label: 'Nicotine evaporates and is inhaled with smoke', weight: 1.0, keywords: ['evaporates', 'inhaled'] },
      { label: 'Increases heart rate, blood pressure and constricts blood vessels', weight: 1.0, keywords: ['heart rate', 'blood pressure', 'blood vessels'] },
    ],
    goldAnswerEn:
      'Nicotine evaporates, mixes with the smoke and is inhaled. It increases heart rate and blood pressure and constricts blood vessels, increasing the risk of heart disease and atherosclerosis.',
    trapFeedbackAr:
      'عند ارتفاع حرارة السيجارة يتبخر النيكوتين ويختلط بالدخان ويُستنشق، مما يرفع ضربات القلب وضغط الدم ويُضيق الأوعية الدموية.',
  },
  {
    id: 'W2-S05-7',
    archetypeId: 'S05',
    kind: 'short_correct',
    marks: 2,
    sourceTag: 'Model 6 · Q15',
    subType: 'identify_term',
    prompt: 'Write the scientific term: It relies on heating a nicotine-containing liquid with an electronic device.',
    acceptedKeywords: ['vaping', 'electronic smoking'],
    goldAnswerEn: 'Vaping (electronic smoking).',
    trapFeedbackAr: 'تسخين سائل يحتوي على النيكوتين بجهاز إلكتروني هو التدخين الإلكتروني (Vaping / electronic smoking).',
  },

  // ==================== S06: Electric Current, Potential Difference & Ohm's Law ====================
  {
    id: 'W2-S06-1',
    archetypeId: 'S06',
    kind: 'essay',
    marks: 2,
    sourceTag: 'Model 1 · Q20',
    subType: 'determine',
    prompt: 'Determine the effect of doubling the amount of electric charge passing through a conductor in one second.',
    scaffoldChips: ['electric current doubles', 'I = Q/t', 'time stays the same'],
    conceptRubric: [
      { label: 'States electric current doubles', weight: 1.0, keywords: ['doubles', 'increases to double'] },
      { label: 'Justifies with I = Q/t and constant time', weight: 1.0, keywords: ['time', 'directly proportional'] },
    ],
    goldAnswerEn: 'The electric current doubles because I = Q/t and the time stays the same.',
    trapFeedbackAr:
      'شدة التيار تتناسب طردياً مع كمية الشحنة عند ثبوت الزمن (I = Q/t)، لذا مضاعفة الشحنة في ثانية واحدة تضاعف شدة التيار.',
  },
  {
    id: 'W2-S06-2',
    archetypeId: 'S06',
    kind: 'essay',
    marks: 2,
    sourceTag: 'Model 3 · Q15',
    subType: 'what_is_meant',
    prompt: 'What is meant by: The electric current passing through a conductor has an intensity of 2 amperes?',
    scaffoldChips: ['2 coulombs', 'cross-section', 'each second', '2 C/s'],
    conceptRubric: [
      { label: 'Specifies a charge of 2 coulombs', weight: 1.0, keywords: ['2 coulombs'] },
      { label: 'Specifies passing through a cross-section in each second', weight: 1.0, keywords: ['cross-section', 'second'] },
    ],
    goldAnswerEn: 'A charge of 2 coulombs passes through a cross-section of the conductor in each second. 2 A equals 2 C/s.',
    trapFeedbackAr:
      'لا تنسَ وحدة الشحنة (كولوم) والزمن (في كل ثانية)؛ ٢ أمبير تعني مرور شحنة مقدارها ٢ كولوم عبر مقطع الموصل في الثانية الواحدة.',
  },

  // ==================== S10: Electromagnetism & Oersted Experiment ====================
  {
    id: 'W2-S10-1',
    archetypeId: 'S10',
    kind: 'mcq',
    marks: 1,
    sourceTag: 'Model 5 · Q12',
    prompt:
      'The scientist __________ discovered that the passage of an electric current through a wire produces a magnetic field around it.',
    options: ['George Simon', 'Mendel', 'Thomas Edison', 'Hans Oersted'],
    correctIndex: 3,
    explanationEn: 'Hans Oersted discovered that an electric current flowing through a wire produces a magnetic field around it.',
    trapFeedbackAr:
      'هانز أورستد (Hans Oersted) هو مكتشف التأثير المغناطيسي للتيار الكهربائي، بينما أوم لقانون المقاومة ومندل للوراثة.',
  },
  {
    id: 'W2-S10-2',
    archetypeId: 'S10',
    kind: 'mcq',
    marks: 1,
    sourceTag: 'Model 3 · Q8',
    prompt: 'When an electric current passes through a straight wire, it produces ______ around the wire.',
    options: ['An electric potential difference', 'A magnetic field', 'Air currents', 'Electric charges'],
    correctIndex: 1,
    explanationEn: 'A magnetic field forms around the wire when electric current flows.',
    trapFeedbackAr: 'مرور تيار كهربائي في سلك مستقيم يولّد مجالاً مغناطيسياً حوله (تجربة أورستد).',
  },

  // ==================== S12: Inherited Traits (Eye Color B/b) ====================
  {
    id: 'W2-S12-1',
    archetypeId: 'S12',
    kind: 'mcq',
    marks: 1,
    sourceTag: 'Model 4 · Q11',
    prompt: 'The allele for brown eyes (B) is dominant over the allele for blue eyes (b). The genotype of a blue-eyed person is …',
    options: ['BB', 'Bb', 'bb', 'bB'],
    correctIndex: 2,
    explanationEn: 'Blue eyes is a recessive trait, so it only appears when both alleles are recessive (bb).',
    trapFeedbackAr:
      'الصفة المتنحية (العيون الزرقاء) لا تظهر إلا في الحالة النقية المتنحية (bb)، أما BB و Bb فكلاهما يعطي عيوناً بنية.',
  },
  {
    id: 'W2-S12-2',
    archetypeId: 'S12',
    kind: 'essay',
    marks: 2,
    sourceTag: 'Model 5 · Q15',
    subType: 'determine',
    prompt: 'Compare between brown eye colour trait and blue eye colour trait in terms of the type of allele.',
    scaffoldChips: ['Dominant allele (B)', 'BB or Bb', 'Recessive allele (b)', 'bb'],
    conceptRubric: [
      { label: 'Brown eye colour is controlled by dominant allele (B)', weight: 1.0, keywords: ['dominant allele'] },
      { label: 'Blue eye colour is controlled by recessive allele (b)', weight: 1.0, keywords: ['recessive allele'] },
    ],
    goldAnswerEn: 'Brown eye colour trait: Dominant allele (B) -> BB or Bb. Blue eye colour trait: Recessive allele (b) -> bb.',
    trapFeedbackAr: 'لون العيون البنية صفة سائدة يمثلها الأليل السائد (B)، ولون العيون الزرقاء صفة متنحية يمثلها الأليل المتنحي (b).',
  },
  {
    id: 'W2-S12-3',
    archetypeId: 'S12',
    kind: 'essay',
    marks: 2,
    sourceTag: 'Model 6 · Q26',
    subType: 'determine',
    prompt:
      'Given that B is the dominant allele (brown eyes) and b is the recessive allele (blue eyes), state the expected phenotype for Individual (BB) and Individual (bb).',
    scaffoldChips: ['Individual (BB): Brown eyes', 'Individual (bb): Blue eyes'],
    conceptRubric: [
      { label: 'Identifies Individual (BB) as Brown eyes', weight: 1.0, keywords: ['brown eyes'] },
      { label: 'Identifies Individual (bb) as Blue eyes', weight: 1.0, keywords: ['blue eyes'] },
    ],
    goldAnswerEn: 'Individual (BB): Brown eyes. Individual (bb): Blue eyes.',
    trapFeedbackAr:
      'التركيب الجيني BB يحمل الأليل السائد فيظهر بعيون بنية، والتركيب bb يحمل الأليلين المتنحيين فيظهر بعيون زرقاء.',
  },
  {
    id: 'W2-S12-4',
    archetypeId: 'S12',
    kind: 'short_correct',
    marks: 2,
    sourceTag: 'Model 9 · Q20',
    subType: 'identify_term',
    prompt:
      'Determine the expected eye-color phenotype for an individual with genotype bb, given that B is dominant (brown) and b is recessive (blue).',
    acceptedKeywords: ['blue eyes', 'blue'],
    goldAnswerEn: 'Blue eyes (recessive phenotype).',
    trapFeedbackAr: 'الطراز الجيني bb يعبّر عن الصفة المتنحية وهي العيون الزرقاء (Blue eyes).',
  },

  // ==================== S13: Mendelian Monohybrid Crosses (601:199) ====================
  {
    id: 'W2-S13-1',
    archetypeId: 'S13',
    kind: 'essay',
    marks: 2,
    sourceTag: 'Model 3 · Q26',
    subType: 'determine',
    prompt:
      'In a breeding experiment involving hybrid green-podded pea plants, the next generation produced 601 plants with green pods and 199 plants with yellow pods. Calculate the simplest numerical ratio of green-podded to yellow-podded plants.',
    scaffoldChips: ['601 : 199', 'divide by 199', '3.02 : 1', 'approximately 3 : 1', 'Mendelian ratio'],
    conceptRubric: [
      { label: 'Divides 601 by 199 to get approximately 3.02 : 1', weight: 1.0, keywords: ['199', '3.02'] },
      { label: 'States simplest ratio is approximately 3 : 1 (Mendelian ratio)', weight: 1.0, keywords: ['3 1', '3:1', 'mendelian ratio'] },
    ],
    goldAnswerEn:
      'Dividing 601 : 199 by 199 gives 3.02 : 1, which is approximately 3 : 1 (the expected Mendelian ratio).',
    trapFeedbackAr: 'اقسم العددين على العدد الأصغر (199) لتحصل على 3.02 : 1 وهي تقريباً النسبة المندلية 3 : 1.',
  },

  // ==================== S15: Natural Selection (Peppered Moths / Butterflies) ====================
  {
    id: 'W2-S15-1',
    archetypeId: 'S15',
    kind: 'short_correct',
    marks: 2,
    sourceTag: 'Model 2 · Q20',
    subType: 'identify_term',
    prompt:
      'In an active region with dense trees, light-colored and dark-colored butterflies were observed. After several years, dark-colored butterflies became more widespread. Determine the factor that helped them survive.',
    acceptedKeywords: ['natural selection'],
    goldAnswerEn: 'Natural selection.',
    trapFeedbackAr:
      'انتشار الفراشات الداكنة وقدرتها على البقاء في البيئة المتغيرة مثال مباشر على الانتخاب الطبيعي (Natural selection) وليس الانتخاب الاصطناعي.',
  },

  // ==================== S17: Fossils, Amber, Petrified Wood, Paleoclimate & Mass Extinction ====================
  {
    id: 'W2-S17-1',
    archetypeId: 'S17',
    kind: 'essay',
    marks: 2,
    sourceTag: 'Model 10 · Q24',
    subType: 'what_happens',
    prompt: 'What would happen if an ancient insect fell into liquid resin secreted by a coniferous tree?',
    scaffoldChips: ['harden into amber', 'protecting from decay', 'whole insect', 'preserved as a fossil'],
    conceptRubric: [
      { label: 'Resin hardens into amber and protects from decay', weight: 1.0, keywords: ['amber', 'decay'] },
      { label: 'Whole insect is preserved as a fossil', weight: 1.0, keywords: ['whole insect', 'preserved', 'fossil'] },
    ],
    goldAnswerEn:
      'The resin gradually hardens into amber, protecting the insect from decay. The whole insect is preserved as a fossil in amber.',
    trapFeedbackAr: 'المادة الصمغية تتصلب مكونة الكهرمان (Amber) فتحمي الحشرة من التحلل وتُكوّن حفرية كائن كامل.',
  },
  {
    id: 'W2-S17-2',
    archetypeId: 'S17',
    kind: 'essay',
    marks: 2,
    sourceTag: 'Model 1 · Q23',
    subType: 'what_happens',
    prompt: 'What happens when silica gradually replaces the organic matter in the cells of old tree trunks?',
    scaffoldChips: ['solid petrified fossil', 'silica preserves', 'original structure of the wood'],
    conceptRubric: [
      { label: 'A solid petrified fossil forms', weight: 1.0, keywords: ['petrified fossil', 'petrified wood'] },
      { label: 'Silica preserves the original structure of the wood', weight: 1.0, keywords: ['original structure', 'preserves'] },
    ],
    goldAnswerEn: 'A solid petrified fossil forms. The silica preserves much of the original structure of the wood.',
    trapFeedbackAr:
      'إحلال السيليكا محل المادة العضوية للخشب يُكوّن حفرية متحجرة (أخشاب متحجرة) تحفظ تفاصيل البنية الأصلية للشجرة.',
  },
  {
    id: 'W2-S17-3',
    archetypeId: 'S17',
    kind: 'essay',
    marks: 2,
    sourceTag: 'Model 4 · Q16',
    subType: 'determine',
    prompt:
      'Petrified tree trunks were found in a dry desert region. Conclude the climate change that occurred in the region over time.',
    scaffoldChips: ['plant growth', 'forest formation', 'became dry', 'buried in sediment', 'minerals replaced'],
    conceptRubric: [
      { label: 'Concludes climate initially supported forests then became dry', weight: 1.0, keywords: ['forest', 'became dry'] },
      { label: 'Notes burial in sediment and mineral replacement', weight: 1.0, keywords: ['sediment', 'minerals replaced', 'organic matter'] },
    ],
    goldAnswerEn:
      'Conditions initially favoured plant growth and forest formation, then became dry. The trees were buried in sediment, and minerals replaced their organic matter.',
    trapFeedbackAr:
      'وجود أخشاب متحجرة في صحراء جافة يدل على أن المناخ كان رطباً ومناسباً لنمو الغابات قديماً ثم تغيّر وأصبح جافاً.',
  },
  {
    id: 'W2-S17-4',
    archetypeId: 'S17',
    kind: 'essay',
    marks: 2,
    sourceTag: 'Model 9 · Q24',
    subType: 'what_happens',
    prompt: 'What happens if silica gradually replaces the organic matter in the cells of ancient tree trunks?',
    scaffoldChips: ['Petrified wood', 'minerals preserve', 'original structure and details'],
    conceptRubric: [
      { label: 'Petrified wood forms', weight: 1.0, keywords: ['petrified wood'] },
      { label: 'Minerals preserve original structure and details', weight: 1.0, keywords: ['original structure', 'preserve'] },
    ],
    goldAnswerEn: 'Petrified wood forms. The minerals preserve the original structure and details of the wood.',
    trapFeedbackAr: 'عملية التحجر (Petrification) تُكوّن أخشاباً متحجرة تحتفظ بالتركيب والتفاصيل الأصلية للخشب.',
  },
  {
    id: 'W2-S17-5',
    archetypeId: 'S17',
    kind: 'essay',
    marks: 2,
    sourceTag: 'Model 5 · Q20',
    subType: 'determine',
    prompt: 'Determine two factors that may lead to mass extinction of living organisms.',
    scaffoldChips: ['cosmic catastrophes', 'climate changes', 'volcanic activity', 'changes in sea level'],
    conceptRubric: [
      { label: 'Identifies first major extinction factor', weight: 1.0, keywords: ['cosmic catastrophes', 'climate changes', 'asteroid'] },
      { label: 'Identifies second major extinction factor', weight: 1.0, keywords: ['volcanic activity', 'sea level', 'volcano'] },
    ],
    goldAnswerEn: 'Any two of: cosmic catastrophes, climate changes, volcanic activity, or changes in sea level.',
    trapFeedbackAr:
      'اذكر عاملين على الأقل من أسباب الانقراض الجماعي: الكوارث الكونية، التغيرات المناخية، النشاط البركاني، أو تغيّر مستوى سطح البحر.',
  },

  // ==================== S18: Geological Time Scale & Carbon-14 Half-Life ====================
  {
    id: 'W2-S18-1',
    archetypeId: 'S18',
    kind: 'essay',
    marks: 2,
    sourceTag: 'Model 1 · Q21',
    subType: 'give_reason',
    prompt: 'Give a reason: Scientists use carbon-14 to determine the ages of some fossils.',
    scaffoldChips: ['Carbon-14', 'decays', 'known half-life', 'organic material', 'time since the organism died'],
    conceptRubric: [
      { label: 'States Carbon-14 decays with a known half-life', weight: 1.0, keywords: ['half-life', 'decays'] },
      { label: 'Explains remaining amount estimates time since death', weight: 1.0, keywords: ['organic material', 'organism died', 'remains'] },
    ],
    goldAnswerEn:
      'Carbon-14 (14C) decays with a known half-life. Measuring how much remains in preserved organic material estimates the time since the organism died.',
    trapFeedbackAr:
      'كربون-14 نظير مشع يتحلل بفترة عمر نصف معروفة، وبقياس المتبقي منه في المادة العضوية يمكن تقدير الزمن منذ موت الكائن الحي (العمر المطلق).',
  },
  {
    id: 'W2-S18-2',
    archetypeId: 'S18',
    kind: 'essay',
    marks: 2,
    sourceTag: 'Model 5 · Q17',
    subType: 'determine',
    prompt:
      'Complete the geological time scale hierarchy: (1) → Eras → Periods → (2). What do (1) and (2) refer to?',
    scaffoldChips: ['Eons', 'Epochs'],
    conceptRubric: [
      { label: 'Identifies (1) as Eons', weight: 1.0, keywords: ['eons'] },
      { label: 'Identifies (2) as Epochs', weight: 1.0, keywords: ['epochs'] },
    ],
    goldAnswerEn: '(1) refers to Eons. (2) refers to Epochs.',
    trapFeedbackAr:
      'ترتيب السلم الجيولوجي من الأكبر للأصغر: الدهور (Eons) ← الحقب (Eras) ← العصور (Periods) ← الأزمنة (Epochs).',
  },
];
