import type { RescueSpec } from '../types/science';

export const RESCUES: RescueSpec[] = [
  {
    id: 'T01',
    title: 'Chemical Activity Series Ladder',
    durationSec: 90,
    englishTerms: [
      { term: 'Chemical Activity Series' },
      { term: 'Displacement' },
      { term: 'Hydrogen (H)' },
    ],
    summaryAr: 'سلم سريع يحسم أي سؤال تفاعل فلز مع ماء أو حمض أو محلول ملح في 5 ثواني.',
    audioFile: 'subjects/science-prep3/audio/T01.m4a',
    audioScriptAr:
      'بص يا آسر، دي أداة سريعة 90 ثانية هتحللك أي سؤال Single Replacement من غير حفظ عشوائي. عينك على السلم قدامك من فوق لتحت: فوق خالص فيه Potassium و Sodium — دول أنشط فلزات وبيتفاعلوا بعنف مع المية الباردة. تحتهم Magnesium و Aluminum و Zinc و Iron و Lead — دول أنشط من الـ Hydrogen فيقدروا يطردوه من الأحماض زي dilute HCl، وكل واحد فيهم يقدر يطرد اللي تحته من محلول ملحه، يعني Zinc يطرد Lead و Copper، و Magnesium يطرد Zinc. في النص خط أحمر اسمه Hydrogen. تحت الـ Hydrogen فيه Copper و Mercury و Silver و Gold. القاعدة في جملة واحدة: اللي فوق يطرد اللي تحت، واللي تحت مستحيل يطرد اللي فوق! يعني Silver مع HCl أو مع ZnSO₄ يساوي No Reaction فوراً.',
    quickCheck: {
      promptEn: 'Which metal can displace Zinc from Zinc Sulfate (ZnSO₄) solution?',
      options: ['Magnesium (Mg)', 'Copper (Cu)', 'Silver (Ag)', 'Lead (Pb)'],
      correctIndex: 0,
      explainAr: 'ممتاز يا آسر — الـ Magnesium أعلى من الـ Zinc في الـ Chemical Activity Series فبيطرده.',
    },
  },
  {
    id: 'T02',
    title: 'Balancing Equations & Valency Check',
    durationSec: 90,
    englishTerms: [
      { term: 'Coefficients' },
      { term: 'Subscripts' },
      { term: 'Balanced Equation' },
    ],
    summaryAr: 'إزاي توزن أي معادلة في الامتحان من غير ما تبوّظ الصيغ الكيميائية.',
    audioFile: 'subjects/science-prep3/audio/T02.m4a',
    audioScriptAr:
      'بص يا آسر، في المربع الأحمر قدامك غلطة بتضيع نص الدرجة في المعادلات: أوعى تغيّر الأرقام الصغيرة اللي تحت العناصر اللي اسمها Subscripts! يعني H₂O و MgCl₂ و CaCO₃ صيغ ثابتة مبتتغيرش. إنت بس بتحط أرقام كبيرة قدام المركب اسمها Coefficients عشان عدد الذرات شمال السهم يساوي يمين السهم. جربها معايا على أشهر تلات معادلات: 1) 2HgO → 2Hg + O₂: عشان O₂ فيها 2 أكسجين، حطينا 2 قدام HgO و 2 قدام Hg. 2) Mg + 2HCl → MgCl₂ + H₂: عشان عندنا 2 Cl و 2 H على اليمين، حطينا 2 قدام HCl. 3) CH₄ + 2O₂ → CO₂ + 2H₂O: فيها 4 هيدروجين على الشمال فحطينا 2 قدام H₂O، وعدينا الأكسجين على اليمين لقيناهم 4 فحطينا 2 قدام O₂. عد الذرات قبل ما تنقل للسؤال اللي بعده وهتاخد الدرجة كاملة.',
    quickCheck: {
      promptEn: 'What coefficient is needed before HCl to balance: CaCO₃ + ___ HCl → CaCl₂ + H₂O + CO₂?',
      options: ['2', '1', '3', '4'],
      correctIndex: 0,
      explainAr: 'مظبوط — محتاجين 2 HCl عشان نوازن ذرتين Cl وذرتين H على اليمين.',
    },
  },
  {
    id: 'T03',
    title: 'Redox Electron Transfer (OIL RIG)',
    durationSec: 90,
    englishTerms: [
      { term: 'Oxidation (Loss e⁻)' },
      { term: 'Reduction (Gain e⁻)' },
      { term: 'Reducing Agent' },
      { term: 'Oxidizing Agent' },
    ],
    summaryAr: 'كود OIL RIG اللي يمنعك تماماً من عكس الـ Oxidizing Agent والـ Reducing Agent.',
    audioFile: 'subjects/science-prep3/audio/T03.m4a',
    audioScriptAr:
      'بص يا آسر على كود OIL RIG المرسوم على السبورة. O-I-L معناها Oxidation Is Loss of electrons. و R-I-G معناها Reduction Is Gain of electrons. الفلز النشيط زي Na أو Mg أو Zn بيفقد إلكترونات ويبقى أيون موجب زي Zn²⁺ — يعني حصلّه Oxidation. والسر اللي بيمنع أي لخبطة في الـ Agent: الـ Agent دايماً عكس اسم العملية! اللي حصلّه Oxidation هو الـ Reducing Agent (لأنه ساعد التاني يحصله Reduction). واللي حصلّه Reduction زي Cu²⁺ أو H⁺ هو الـ Oxidizing Agent. امشي بالترتيب ده في الامتحان: شوف مين فقد e⁻ ← اكتب جنبه Oxidation + Reducing Agent، والطرف التاني فوراً Reduction + Oxidizing Agent.',
    quickCheck: {
      promptEn: 'In Mg + 2HCl → MgCl₂ + H₂, Magnesium loses 2 electrons (Mg → Mg²⁺ + 2e⁻). Magnesium is:',
      options: ['Oxidized and acts as the Reducing Agent', 'Reduced and acts as the Oxidizing Agent', 'Oxidized and acts as the Oxidizing Agent', 'Neither oxidized nor reduced'],
      correctIndex: 0,
      explainAr: 'كده تمام يا آسر — فقد إلكترونات = Oxidized = Reducing Agent.',
    },
  },
  {
    id: 'T04',
    title: "Ohm's Law, Power & SI Units Triangles",
    durationSec: 90,
    englishTerms: [
      { term: 'Ampere (A = C/s)' },
      { term: 'Volt (V = J/C)' },
      { term: 'Ohm (Ω = V/A)' },
      { term: 'Watt (W = J/s)' },
    ],
    summaryAr: 'الأربع مثلثات والوحدات المكافئة اللي بتغطي كل مسائل الكهرباء في الامتحان.',
    audioFile: 'subjects/science-prep3/audio/T04.m4a',
    audioScriptAr:
      'بص يا آسر، كل مسائل الكهرباء في المنهج بتتحل بأربع مثلثات بس قدامك على السبورة. غطي الحاجة اللي عايز تحسبها بإيدك: 1) فوق Q وتحت I × t، يبقى I = Q ÷ t ووحدة الـ Ampere بتساوي C/s. 2) فوق W وتحت V × Q، يبقى V = W ÷ Q ووحدة الـ Volt بتساوي J/C. 3) فوق V وتحت I × R، يبقى R = V ÷ I و V = I × R ووحدة الـ Ohm بتساوي V/A. 4) فوق E وتحت P × t، ووحدة الـ Power هي الـ Watt = J/s، وللفواتير بنشتغل بـ kW × hours = kWh. خليك فاكر تكتب القانون الأول وبعدين تعوض وبعدين تحط الـ Unit عشان متخسرش نص درجة في الورقة.',
    quickCheck: {
      promptEn: 'Which unit is equivalent to a Joule per Coulomb (J/C)?',
      options: ['Volt (V)', 'Ampere (A)', 'Ohm (Ω)', 'Watt (W)'],
      correctIndex: 0,
      explainAr: 'مظبوط — لأن V = W ÷ Q فـ 1 Volt = 1 Joule / Coulomb.',
    },
  },
  {
    id: 'T05',
    title: 'Alleles & 2×2 Punnett Square Builder',
    durationSec: 90,
    englishTerms: [
      { term: 'Dominant (Capital)' },
      { term: 'Recessive (Lowercase)' },
      { term: 'Genotype Ratio' },
      { term: 'Phenotype Ratio' },
    ],
    summaryAr: 'بناء أي جدول Punnett Square في 30 ثانية وقراءة النسب بدون غلط.',
    audioFile: 'subjects/science-prep3/audio/T05.m4a',
    audioScriptAr:
      'بص يا آسر على خطوات الـ Punnett Square التلاتة على السبورة: الخطوة 1 — اكتب الـ Parents بحرفين لكل أب: لو قالك Pure dominant يبقى حرفين كبار زي YY، لو قالك Hybrid أو Heterozygous يبقى حرف كبير وحرف صغير زي Yy، ولو قالك Recessive يبقى حرفين صغيرين زي yy. الخطوة 2 — افصل الحرفين عشان تطلع الـ Gametes: حط جاميتات الأب الأول فوق الجدول وجاميتات الأب التاني على الجنب. الخطوة 3 — اجمع كل صف مع كل عمود جوه الـ 4 مربعات واكتب الحرف الكبير الأول لو موجود (Yy مش yY). كل مربع يساوي 25%! يعني مربع واحد = 25%، مربعين = 50%، تلات مربعات = 75%، أربعة = 100%.',
    quickCheck: {
      promptEn: 'In a Punnett square for Yy × yy, how many of the 4 boxes are recessive (yy)?',
      options: ['2 boxes (50%)', '1 box (25%)', '3 boxes (75%)', '0 boxes (0%)'],
      correctIndex: 0,
      explainAr: 'تمام يا آسر — Yy × yy بيدي اتنين Yy واتنين yy يعني 50% : 50%.',
    },
  },
  {
    id: 'T06',
    title: 'Reading Science Graphs & Comparison Tables',
    durationSec: 90,
    englishTerms: [
      { term: 'Slope (Rate)' },
      { term: 'Direct Proportion' },
      { term: 'Comparison Aspect' },
    ],
    summaryAr: 'إزاي تقرأ أي رسم بياني وتجاوب جداول المقارنة بجمل MOE مختصرة تاخد الدرجة كاملة.',
    audioFile: 'subjects/science-prep3/audio/T06.m4a',
    audioScriptAr:
      'بص يا آسر، في الامتحان فيه سؤالين مضمونين هما Graph Interpretation و Comparison Table. في أي رسم بياني، الأول اقرأ محور الـ Y ومحور الـ X: في منحنى الأرانب Population vs Time، كل ما الخط يكون واقف أكتر steeper يعني معدل النمو أسرع (XY)، وأول ما الخط يبقى أفقي flat معناه النمو وقف ووصلنا للـ Carrying Capacity (Z). وفي منحنى Ohm\'s Law، اقرأ أي نقطة على الخط: خد رقم الـ V واقسمه على رقم الـ I يطلعلك الـ Resistance R فوراً! أما في جداول المقارنة: أوعى تكتب كلام عام؛ بص على الـ Aspect المطلوب في العمود الأول — لو قالك Connection method اكتب Series قصاد Parallel، لو قالك Measuring unit اكتب Ampere قصاد Volt، لو قالك Direction of current اكتب Unidirectional قصاد Variable direction. إجابة محددة ومختصرة بتضمنلك الـ 2 marks.',
    quickCheck: {
      promptEn: 'On an Ohm’s Law graph, a point lies at V = 16 V and I = 4 A. What is the resistance R?',
      options: ['4 Ω (16 ÷ 4)', '64 Ω (16 × 4)', '0.25 Ω (4 ÷ 16)', '12 Ω (16 − 4)'],
      correctIndex: 0,
      explainAr: 'ممتاز يا آسر — دايماً اقسم V على I تطلع R = 16 ÷ 4 = 4 Ω.',
    },
  },
];

export const RESCUE_MAP: Record<string, RescueSpec> = Object.fromEntries(
  RESCUES.map((r) => [r.id, r]),
);

export function getRescueById(id: string): RescueSpec | undefined {
  return RESCUE_MAP[id];
}
