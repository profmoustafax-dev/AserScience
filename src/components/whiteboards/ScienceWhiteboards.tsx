import React from 'react';
import type { ArchetypeId, RescueId } from '../../types/science';
import { WhiteboardFrame } from './WhiteboardFrame';

/** Stacked horizontal fraction for authentic MOE math/physics typesetting */
const Frac: React.FC<{
  x: number;
  y: number;
  num: string;
  den: string;
  color?: string;
  width?: number;
}> = ({ x, y, num, den, color = '#10B981', width = 34 }) => (
  <g>
    <text x={x} y={y - 6} fill={color} fontSize="11.5" fontWeight="700" textAnchor="middle">
      {num}
    </text>
    <line x1={x - width / 2} y1={y} x2={x + width / 2} y2={y} stroke={color} strokeWidth="1.6" />
    <text x={x} y={y + 13} fill={color} fontSize="11.5" fontWeight="700" textAnchor="middle">
      {den}
    </text>
  </g>
);

const Box: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  stroke: string;
  fill?: string;
  title?: string;
  line1: string;
  line2?: string;
  titleColor?: string;
  textColor?: string;
}> = ({
  x,
  y,
  w,
  h,
  stroke,
  fill = '#111C33',
  title,
  line1,
  line2,
  titleColor = stroke,
  textColor = '#E2E8F0',
}) => {
  const cx = x + w / 2;
  const l1Size = w <= 170 && line1.length > 24 ? '9' : '10';
  const l2Size = w <= 170 && (line2?.length ?? 0) > 26 ? '8.6' : '9.3';
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx="8" fill={fill} stroke={stroke} strokeWidth="1.6" />
      {title ? (
        <>
          <text x={cx} y={y + 16} fill={titleColor} fontSize="9.5" fontWeight="700" textAnchor="middle">
            {title}
          </text>
          <text x={cx} y={y + (line2 ? 32 : 36)} fill={textColor} fontSize={l1Size} fontWeight="600" textAnchor="middle">
            {line1}
          </text>
          {line2 && (
            <text x={cx} y={y + 47} fill="#CBD5E1" fontSize={l2Size} textAnchor="middle">
              {line2}
            </text>
          )}
        </>
      ) : (
        <>
          <text x={cx} y={y + (line2 ? h / 2 - 3 : h / 2 + 4)} fill={textColor} fontSize={l1Size} fontWeight="600" textAnchor="middle">
            {line1}
          </text>
          {line2 && (
            <text x={cx} y={y + h / 2 + 12} fill="#CBD5E1" fontSize={l2Size} textAnchor="middle">
              {line2}
            </text>
          )}
        </>
      )}
    </g>
  );
};

interface ArchetypeWhiteboardProps {
  id: ArchetypeId;
  title: string;
}

export const ArchetypeWhiteboard: React.FC<ArchetypeWhiteboardProps> = ({ id, title }) => {
  const renderBoard = (): React.ReactNode => {
    switch (id) {
      case 'S01':
        // Chemical Reactivity Series & Metal Displacement
        return (
          <svg viewBox="0 0 358 246" className="w-full h-auto block" role="img" aria-label="Chemical reactivity series and metal displacement whiteboard">
            <rect width="358" height="246" fill="#0B1221" rx="8" />
            <Box
              x={12}
              y={10}
              w={334}
              h={56}
              stroke="#38BDF8"
              title="CHEMICAL ACTIVITY SERIES (HIGH → LOW)"
              line1="K · Na · Ca · Mg · Al · Zn · Fe · Pb · [H]"
              line2="Below [H]: Cu · Hg · Ag · Au (No H₂ with dil. acids)"
            />
            <Box
              x={12}
              y={76}
              w={164}
              h={72}
              stroke="#10B981"
              title="ACTIVE METAL + WATER"
              line1="2Na + 2H₂O → 2NaOH + H₂↑"
              line2="Violent + heat · Mg: hot H₂O"
            />
            <Box
              x={182}
              y={76}
              w={164}
              h={72}
              stroke="#10B981"
              title="METAL DISPLACEMENT"
              line1="Zn + Pb²⁺ → Zn²⁺ + Pb↓"
              line2="Mg + 2HCl → MgCl₂ + H₂↑"
            />
            <Box
              x={12}
              y={160}
              w={334}
              h={74}
              stroke="#EF4444"
              title="EXAM TRAP: BELOW [H] OR LESS REACTIVE"
              line1="Ag + dil. HCl → No Reaction · Cu + MgSO₄ → No Reaction"
              line2="Why? Lower metal cannot displace a more reactive one!"
            />
          </svg>
        );

      case 'S02':
        // Oxidation, Reduction & Agents (Electron Transfer)
        return (
          <svg viewBox="0 0 358 246" className="w-full h-auto block" role="img" aria-label="Oxidation reduction and electron transfer whiteboard">
            <rect width="358" height="246" fill="#0B1221" rx="8" />
            <Box
              x={12}
              y={10}
              w={164}
              h={70}
              stroke="#38BDF8"
              title="OXIDATION (OIL)"
              line1="Loses electrons (e⁻)"
              line2="Zn → Zn²⁺ + 2e⁻"
            />
            <Box
              x={182}
              y={10}
              w={164}
              h={70}
              stroke="#10B981"
              title="REDUCTION (RIG)"
              line1="Gains electrons (e⁻)"
              line2="Cu²⁺ + 2e⁻ → Cu"
            />
            <line x1="94" y1="80" x2="94" y2="104" stroke="#F59E0B" strokeWidth="2" />
            <polygon points="94,106 89,98 99,98" fill="#F59E0B" />
            <line x1="264" y1="80" x2="264" y2="104" stroke="#F59E0B" strokeWidth="2" />
            <polygon points="264,106 259,98 269,98" fill="#F59E0B" />
            <Box
              x={12}
              y={106}
              w={164}
              h={58}
              stroke="#F59E0B"
              title="ACTS AS..."
              line1="Reducing Agent (Zn, Mg)"
              line2="Donates electrons"
            />
            <Box
              x={182}
              y={106}
              w={164}
              h={58}
              stroke="#F59E0B"
              title="ACTS AS..."
              line1="Oxidizing Agent (Cu²⁺, H⁺)"
              line2="Accepts electrons"
            />
            <Box
              x={12}
              y={176}
              w={334}
              h={58}
              stroke="#EF4444"
              title="CLASSIC AGENT FLIP TRAP"
              line1="Mg + 2HCl → MgCl₂ + H₂: Mg = Reducing · HCl = Oxidizing"
              line2="NEVER swap! Oxidized = Reducing · Reduced = Oxidizing"
            />
          </svg>
        );

      case 'S03':
        // Thermal Decomposition & Double Replacement Reactions
        return (
          <svg viewBox="0 0 358 246" className="w-full h-auto block" role="img" aria-label="Thermal decomposition and double replacement reactions whiteboard">
            <rect width="358" height="246" fill="#0B1221" rx="8" />
            <Box
              x={12}
              y={10}
              w={334}
              h={56}
              stroke="#10B981"
              title="THERMAL DECOMPOSITION (HEAT Δ)"
              line1="2HgO (red) —Δ→ 2Hg (silvery) + O₂(g)↑"
              line2="O₂ increases the glow of a burning splint!"
            />
            <Box
              x={12}
              y={76}
              w={164}
              h={74}
              stroke="#38BDF8"
              title="ACID + CARBONATE"
              line1="CaCO₃ + 2HCl → CaCl₂"
              line2="+ H₂O + CO₂↑ (fizz)"
            />
            <Box
              x={182}
              y={76}
              w={164}
              h={74}
              stroke="#38BDF8"
              title="PRECIPITATION / ALKALI"
              line1="AgNO₃ + NaCl → AgCl↓"
              line2="White ppt (insoluble)"
            />
            <Box
              x={12}
              y={162}
              w={334}
              h={72}
              stroke="#EF4444"
              title="EXAM TRAP: GAS TESTS (DO NOT MIX!)"
              line1="O₂: glows splint · H₂: pop sound · CO₂: milky limewater"
              line2="Neutralization: HCl + NaOH → NaCl + H₂O (Double Repl.)"
            />
          </svg>
        );

      case 'S04':
        // Combustion, Gas Tests, Fire Triangle & Safety Match
        return (
          <svg viewBox="0 0 358 246" className="w-full h-auto block" role="img" aria-label="Combustion, fire triangle, and gas tests whiteboard">
            <rect width="358" height="246" fill="#0B1221" rx="8" />
            <Box
              x={12}
              y={10}
              w={164}
              h={72}
              stroke="#10B981"
              title="COMPLETE COMBUSTION"
              line1="CH₄ + 2O₂ → CO₂ + 2H₂O"
              line2="Exothermic · Blue flame"
            />
            <Box
              x={182}
              y={10}
              w={164}
              h={72}
              stroke="#EF4444"
              title="INCOMPLETE (LOW O₂)"
              line1="Limited O₂ → CO + C (soot)"
              line2="Yellow flame · Toxic CO"
            />
            <Box
              x={12}
              y={94}
              w={164}
              h={66}
              stroke="#38BDF8"
              title="TEST FOR H₂O VAPOR"
              line1="Anhyd. Cobalt Chloride"
              line2="Turns Blue → Pink"
            />
            <Box
              x={182}
              y={94}
              w={164}
              h={66}
              stroke="#38BDF8"
              title="TEST FOR CO₂ GAS"
              line1="Clear Limewater Ca(OH)₂"
              line2="Turns turbid / milky"
            />
            <Box
              x={12}
              y={172}
              w={334}
              h={62}
              stroke="#F59E0B"
              title="FIRE TRIANGLE: FUEL + O₂ + HEAT"
              line1="Remove ANY side → Fire stops · 1 CH₄ needs 2 O₂"
              line2="Match friction: Mechanical → Thermal energy"
            />
          </svg>
        );

      case 'S05':
        // Air Pollutants, Catalytic Converters & Smoking Hazards
        return (
          <svg viewBox="0 0 358 246" className="w-full h-auto block" role="img" aria-label="Air pollutants, acid rain, smoking and vaping whiteboard">
            <rect width="358" height="246" fill="#0B1221" rx="8" />
            <Box
              x={12}
              y={10}
              w={164}
              h={68}
              stroke="#EF4444"
              title="CARBON MONOXIDE (CO)"
              line1="Binds hemoglobin strongly"
              line2="Blocks O₂ transport"
            />
            <Box
              x={182}
              y={10}
              w={164}
              h={68}
              stroke="#F59E0B"
              title="ACID GASES (SO₂ & NO₂)"
              line1="SO₂ + H₂O → H₂SO₃"
              line2="Sulfurous · NO₂ → HNO₂+HNO₃"
            />
            <Box
              x={12}
              y={90}
              w={334}
              h={62}
              stroke="#10B981"
              title="POLLUTION CONTROL TECHNOLOGIES"
              line1="Catalytic Converter: harmful gases → less harmful"
              line2="Acid Scrubbers: alkaline spray neutralizes acid gases"
            />
            <Box
              x={12}
              y={164}
              w={334}
              h={70}
              stroke="#38BDF8"
              title="SMOKING & VAPING HAZARDS (MOE EXACT)"
              line1="Tar → damages alveoli walls / reduces gas exchange"
              line2="Po-210 → DNA/lung cancer · Nicotine/Vaping → brain & heart"
            />
          </svg>
        );

      case 'S06':
        // Electric Current, Potential Difference, Resistance & Ohm's Law
        return (
          <svg viewBox="0 0 358 246" className="w-full h-auto block" role="img" aria-label="Electric current, potential difference, Ohm's law, and wire resistance whiteboard">
            <rect width="358" height="246" fill="#0B1221" rx="8" />
            {/* 3 Golden Triangles */}
            <rect x="12" y="10" width="106" height="82" rx="8" fill="#111C33" stroke="#38BDF8" strokeWidth="1.6" />
            <text x="65" y="26" fill="#38BDF8" fontSize="9.5" fontWeight="700" textAnchor="middle">CURRENT</text>
            <text x="36" y="55" fill="#E2E8F0" fontSize="12" fontWeight="700" textAnchor="middle">I =</text>
            <Frac x={74} y={51} num="Q" den="t" color="#38BDF8" width={26} />
            <text x="65" y="82" fill="#CBD5E1" fontSize="9.2" textAnchor="middle">A = C / s</text>

            <rect x="126" y="10" width="106" height="82" rx="8" fill="#111C33" stroke="#10B981" strokeWidth="1.6" />
            <text x="179" y="26" fill="#10B981" fontSize="9.5" fontWeight="700" textAnchor="middle">VOLTAGE</text>
            <text x="150" y="55" fill="#E2E8F0" fontSize="12" fontWeight="700" textAnchor="middle">V =</text>
            <Frac x={188} y={51} num="W" den="Q" color="#10B981" width={26} />
            <text x="179" y="82" fill="#CBD5E1" fontSize="9.2" textAnchor="middle">V = J / C</text>

            <rect x="240" y="10" width="106" height="82" rx="8" fill="#111C33" stroke="#F59E0B" strokeWidth="1.6" />
            <text x="293" y="26" fill="#F59E0B" fontSize="9.5" fontWeight="700" textAnchor="middle">OHM’S LAW</text>
            <text x="264" y="55" fill="#E2E8F0" fontSize="12" fontWeight="700" textAnchor="middle">R =</text>
            <Frac x={302} y={51} num="V" den="I" color="#F59E0B" width={26} />
            <text x="293" y="82" fill="#CBD5E1" fontSize="9.2" textAnchor="middle">Ω = V / A</text>

            {/* Wire Resistance */}
            <rect x="12" y="104" width="334" height="62" rx="8" fill="#111C33" stroke="#38BDF8" strokeWidth="1.6" />
            <text x="179" y="121" fill="#38BDF8" fontSize="9.5" fontWeight="700" textAnchor="middle">WIRE RESISTANCE FACTORS</text>
            <text x="58" y="146" fill="#E2E8F0" fontSize="12" fontWeight="700" textAnchor="middle">R =</text>
            <Frac x={98} y={142} num="ρ L" den="A" color="#38BDF8" width={36} />
            <text x="234" y="140" fill="#E2E8F0" fontSize="9.8" fontWeight="600" textAnchor="middle">Longer (L ↑) &amp; Thinner (A ↓) → R ↑</text>
            <text x="234" y="156" fill="#CBD5E1" fontSize="9.2" textAnchor="middle">Higher resistivity (ρ ↑) → R ↑</text>

            <Box
              x={12}
              y={178}
              w={334}
              h={56}
              stroke="#EF4444"
              title="OHM’S LAW EXAM TRAP (CONSTANT TEMP)"
              line1="Adjusting rheostat changes V & I — fixed R stays CONSTANT!"
              line2="V–I straight line through origin: Slope = V ÷ I = R"
            />
          </svg>
        );

      case 'S07':
        // Ammeter vs Voltmeter & Role of the Electric Source
        return (
          <svg viewBox="0 0 358 246" className="w-full h-auto block" role="img" aria-label="Ammeter, voltmeter, and electric source role whiteboard">
            <rect width="358" height="246" fill="#0B1221" rx="8" />
            <Box
              x={12}
              y={10}
              w={164}
              h={72}
              stroke="#38BDF8"
              title="AMMETER (A)"
              line1="Connected IN SERIES"
              line2="Measures Current I (A)"
            />
            <Box
              x={182}
              y={10}
              w={164}
              h={72}
              stroke="#10B981"
              title="VOLTMETER (V)"
              line1="Connected IN PARALLEL"
              line2="Measures V & open e.m.f. (V)"
            />

            {/* Mini visual circuit showing Series A + Parallel V across lamp */}
            <rect x="12" y="92" width="334" height="72" rx="8" fill="#111C33" stroke="#F59E0B" strokeWidth="1.4" />
            <line x1="36" y1="124" x2="322" y2="124" stroke="#38BDF8" strokeWidth="2.2" />
            <circle cx="96" cy="124" r="13" fill="#0B1221" stroke="#38BDF8" strokeWidth="2" />
            <text x="96" y="128" fill="#38BDF8" fontSize="11" fontWeight="700" textAnchor="middle">A</text>
            <text x="96" y="106" fill="#94A3B8" fontSize="8.8" textAnchor="middle">Series (1 path)</text>

            {/* Lamp */}
            <circle cx="222" cy="124" r="12" fill="#0B1221" stroke="#F59E0B" strokeWidth="2" />
            <line x1="214" y1="116" x2="230" y2="132" stroke="#F59E0B" strokeWidth="1.8" />
            <line x1="230" y1="116" x2="214" y2="132" stroke="#F59E0B" strokeWidth="1.8" />

            {/* Parallel Voltmeter across Lamp */}
            <path d="M 186 124 L 186 150 L 258 150 L 258 124" fill="none" stroke="#10B981" strokeWidth="1.8" />
            <circle cx="222" cy="150" r="10" fill="#0B1221" stroke="#10B981" strokeWidth="1.8" />
            <text x="222" y="153.5" fill="#10B981" fontSize="9.5" fontWeight="700" textAnchor="middle">V</text>
            <text x="292" y="150" fill="#10B981" fontSize="8.8" textAnchor="middle">Parallel</text>
            <text x="222" y="106" fill="#FCD34D" fontSize="8.8" textAnchor="middle">Lamp</text>

            <Box
              x={12}
              y={174}
              w={334}
              h={60}
              stroke="#EF4444"
              title="ROLE OF ELECTRIC SOURCE (BATTERY) TRAP"
              line1="DRIVES / causes existing charges to flow (maintains V)"
              line2="Does NOT produce or create new electric charges!"
            />
          </svg>
        );

      case 'S08':
        // Series vs Parallel Resistors & Electric Cells
        return (
          <svg viewBox="0 0 358 246" className="w-full h-auto block" role="img" aria-label="Series vs parallel resistors and electric cells whiteboard">
            <rect width="358" height="246" fill="#0B1221" rx="8" />
            <Box x={12} y={10} w={164} h={84} stroke="#38BDF8" title="SERIES RESISTORS" line1="Rₜ = R₁ + R₂ + R₃" line2="Same I · V splits · Rₜ ↑" />
            <rect x="182" y="10" width="164" height="84" rx="8" fill="#111C33" stroke="#10B981" strokeWidth="1.6" />
            <text x="264" y="26" fill="#10B981" fontSize="9.5" fontWeight="700" textAnchor="middle">PARALLEL RESISTORS</text>
            <Frac x={218} y={53} num="1" den="Rₜ" color="#10B981" width={24} />
            <text x="242" y="57" fill="#E2E8F0" fontSize="11" fontWeight="700" textAnchor="middle">=</text>
            <Frac x={266} y={53} num="1" den="R₁" color="#10B981" width={24} />
            <text x="290" y="57" fill="#E2E8F0" fontSize="11" fontWeight="700" textAnchor="middle">+</text>
            <Frac x={314} y={53} num="1" den="R₂" color="#10B981" width={24} />
            <text x="264" y="84" fill="#CBD5E1" fontSize="9.3" textAnchor="middle">Same V · I splits · Rₜ ↓</text>

            <Box x={12} y={106} w={164} h={64} stroke="#F59E0B" title="SERIES CELLS" line1="EMFₜ = n × E₁" line2="Highest voltage (torch)" />
            <Box x={182} y={106} w={164} h={64} stroke="#F59E0B" title="PARALLEL CELLS" line1="EMFₜ = E₁ (one cell)" line2="Longer battery life" />
            <Box
              x={12}
              y={182}
              w={334}
              h={54}
              stroke="#EF4444"
              title="EQUAL PARALLEL RESISTORS TRAP"
              line1="n equal parallel: Rₜ = R ÷ n → so R = n × Rₜ!"
              line2="3 parallel = 2 Ω → each R = 6 Ω → in series = 18 Ω"
            />
          </svg>
        );

      case 'S09':
        // Electric Power, Energy Consumption & Electricity Cost
        return (
          <svg viewBox="0 0 358 242" className="w-full h-auto block" role="img" aria-label="Electric power, energy, and kWh billing whiteboard">
            <rect width="358" height="242" fill="#0B1221" rx="8" />
            <rect x="12" y="10" width="164" height="82" rx="8" fill="#111C33" stroke="#10B981" strokeWidth="1.6" />
            <text x="94" y="27" fill="#10B981" fontSize="9.5" fontWeight="700" textAnchor="middle">ELECTRIC POWER</text>
            <text x="52" y="58" fill="#E2E8F0" fontSize="12" fontWeight="700" textAnchor="middle">P =</text>
            <Frac x={90} y={53} num="E" den="t" color="#10B981" width={30} />
            <text x="136" y="58" fill="#38BDF8" fontSize="11" fontWeight="700" textAnchor="middle">= V·I</text>
            <text x="94" y="82" fill="#CBD5E1" fontSize="9.3" textAnchor="middle">1 Watt (W) = 1 J / s</text>

            <Box x={182} y={10} w={164} h={82} stroke="#38BDF8" title="ENERGY FOR BILLING" line1="E (kWh) = P (kW) × t (h)" line2="Cost = E (kWh) × Rate" />
            <Box x={12} y={104} w={334} h={58} stroke="#F59E0B" title="UNIT CONVERSION RULE" line1="Watts → kW: DIVIDE by 1000 (1500 W = 1.5 kW)" line2="Weekly hours = Daily hours × 7 days" />
            <Box x={12} y={174} w={334} h={56} stroke="#EF4444" title="EXAM TRAP" line1="NEVER multiply Watts directly by hours for kWh!" line2="Double Power → Half Time for the same energy E" />
          </svg>
        );

      case 'S10':
        // Electromagnetism, Electromagnets & Magnetic Force on Wire
        return (
          <svg viewBox="0 0 358 242" className="w-full h-auto block" role="img" aria-label="Electromagnetism, Oersted, electromagnet, and magnetic force whiteboard">
            <rect width="358" height="242" fill="#0B1221" rx="8" />
            <Box x={12} y={10} w={164} h={72} stroke="#38BDF8" title="OERSTED DISCOVERY" line1="Current in wire produces" line2="a magnetic field around it" />
            <Box x={182} y={10} w={164} h={72} stroke="#10B981" title="ELECTROMAGNET CORE" line1="Soft Iron Core ONLY" line2="Gains & loses mag. easily" />
            <Box x={12} y={94} w={334} h={64} stroke="#F59E0B" title="INCREASE ELECTROMAGNET STRENGTH:" line1="1) Increase coil turns (N)   2) Increase current (I)" line2="Permanent: retains mag. · Electromagnet: off → loses mag." />
            <Box x={12} y={170} w={334} h={60} stroke="#EF4444" title="MAGNETIC FORCE ON WIRE TRAP" line1="Current in wire between N–S → Magnetic force moves it" line2="Reverse battery OR magnet poles → Motion REVERSES!" />
          </svg>
        );

      case 'S11':
        // Electric Motor vs Electric Generator & DC vs AC
        return (
          <svg viewBox="0 0 358 242" className="w-full h-auto block" role="img" aria-label="Electric motor, dynamo generator, and AC vs DC whiteboard">
            <rect width="358" height="242" fill="#0B1221" rx="8" />
            <Box x={12} y={10} w={164} h={76} stroke="#38BDF8" title="ELECTRIC MOTOR" line1="Electrical → Mechanical" line2="Torque on coil in B-field" />
            <Box x={182} y={10} w={164} h={76} stroke="#10B981" title="ELECTRIC GENERATOR" line1="Mechanical → Electrical" line2="Induced e.m.f. (induction)" />
            <Box x={12} y={98} w={164} h={68} stroke="#F59E0B" title="DIRECT CURRENT (DC)" line1="Unidirectional (1 dir.)" line2="Constant direction · Cells" />
            <Box x={182} y={98} w={164} h={68} stroke="#F59E0B" title="ALTERNATING (AC)" line1="Variable direction" line2="Periodically reverses" />
            <Box
              x={12}
              y={178}
              w={334}
              h={54}
              stroke="#EF4444"
              title="GRAPHITE BRUSHES & FAN-LED TRAP"
              line1="Graphite brushes: conduct current to rotating coil"
              line2="Spinning a DC motor by hand = Generator (faster → brighter)"
            />
          </svg>
        );

      case 'S12':
        // Chromosomes, DNA, Genes & Inherited vs Acquired Traits
        return (
          <svg viewBox="0 0 358 242" className="w-full h-auto block" role="img" aria-label="Chromosomes, DNA, genes, and inherited vs acquired traits whiteboard">
            <rect width="358" height="242" fill="#0B1221" rx="8" />
            <Box x={12} y={10} w={334} h={54} stroke="#38BDF8" title="GENETIC HIERARCHY (BIG → SMALL)" line1="Cell → Nucleus → Chromosomes → DNA → Genes" line2="DNA = two strands coiled in a Double Helix" />
            <Box x={12} y={76} w={164} h={78} stroke="#10B981" title="INHERITED TRAITS" line1="Passed parents → offspring" line2="Blood group · Eye · Hair" />
            <Box x={182} y={76} w={164} h={78} stroke="#F59E0B" title="ACQUIRED TRAITS" line1="Learned / practiced" line2="Languages · Swimming" />
            <Box x={12} y={166} w={334} h={64} stroke="#EF4444" title="EXAM TRAP: CHROMOSOME vs GENE" line1="Chromosome = DNA (nucleic acid) + Protein" line2="Gene = specific DNA segment controlling a hereditary trait" />
          </svg>
        );

      case 'S13':
        // Mendelian Monohybrid Crosses & Punnett Squares
        return (
          <svg viewBox="0 0 358 246" className="w-full h-auto block" role="img" aria-label="Mendel monohybrid cross and Punnett square whiteboard">
            <rect width="358" height="246" fill="#0B1221" rx="8" />
            {/* Authentic 2x2 Punnett Square with Gamete Headers */}
            <text x="84" y="21" fill="#38BDF8" fontSize="10" fontWeight="700" textAnchor="middle">Tt × Tt (F₁ → F₂)</text>
            {/* Header row/col */}
            <rect x="20" y="28" width="28" height="24" fill="#1E293B" stroke="#38BDF8" strokeWidth="1.2" />
            <text x="34" y="44" fill="#94A3B8" fontSize="9.5" fontWeight="700" textAnchor="middle">G</text>
            <rect x="48" y="28" width="46" height="24" fill="#1E293B" stroke="#38BDF8" strokeWidth="1.2" />
            <text x="71" y="44" fill="#38BDF8" fontSize="11.5" fontWeight="700" textAnchor="middle">T</text>
            <rect x="94" y="28" width="46" height="24" fill="#1E293B" stroke="#38BDF8" strokeWidth="1.2" />
            <text x="117" y="44" fill="#38BDF8" fontSize="11.5" fontWeight="700" textAnchor="middle">t</text>

            {/* Row 1 */}
            <rect x="20" y="52" width="28" height="44" fill="#1E293B" stroke="#38BDF8" strokeWidth="1.2" />
            <text x="34" y="78" fill="#10B981" fontSize="11.5" fontWeight="700" textAnchor="middle">T</text>
            <rect x="48" y="52" width="46" height="44" fill="#111C33" stroke="#38BDF8" strokeWidth="1.2" />
            <text x="71" y="79" fill="#10B981" fontSize="12.5" fontWeight="700" textAnchor="middle">TT</text>
            <rect x="94" y="52" width="46" height="44" fill="#111C33" stroke="#38BDF8" strokeWidth="1.2" />
            <text x="117" y="79" fill="#10B981" fontSize="12.5" fontWeight="700" textAnchor="middle">Tt</text>

            {/* Row 2 */}
            <rect x="20" y="96" width="28" height="44" fill="#1E293B" stroke="#38BDF8" strokeWidth="1.2" />
            <text x="34" y="122" fill="#10B981" fontSize="11.5" fontWeight="700" textAnchor="middle">t</text>
            <rect x="48" y="96" width="46" height="44" fill="#111C33" stroke="#38BDF8" strokeWidth="1.2" />
            <text x="71" y="123" fill="#10B981" fontSize="12.5" fontWeight="700" textAnchor="middle">Tt</text>
            <rect x="94" y="96" width="46" height="44" fill="#111C33" stroke="#38BDF8" strokeWidth="1.2" />
            <text x="117" y="123" fill="#F59E0B" fontSize="12.5" fontWeight="700" textAnchor="middle">tt</text>

            <rect x="152" y="28" width="194" height="112" rx="8" fill="#111C33" stroke="#10B981" strokeWidth="1.6" />
            <text x="249" y="45" fill="#10B981" fontSize="9.5" fontWeight="700" textAnchor="middle">3 CLASSIC MONOHYBRID RATIOS</text>
            <text x="249" y="65" fill="#E2E8F0" fontSize="9.8" fontWeight="600" textAnchor="middle">TT × tt → 100% Tt (Dom.)</text>
            <text x="249" y="83" fill="#E2E8F0" fontSize="9.8" fontWeight="600" textAnchor="middle">Tt × Tt → 3 Dom : 1 Rec</text>
            <text x="249" y="101" fill="#E2E8F0" fontSize="9.8" fontWeight="600" textAnchor="middle">Aa × aa → 1 : 1 (50% : 50%)</text>
            <text x="249" y="123" fill="#FCD34D" fontSize="9.5" fontWeight="700" textAnchor="middle">Genotype F₂ = 1 TT : 2 Tt : 1 tt</text>

            <Box
              x={12}
              y={154}
              w={334}
              h={80}
              stroke="#EF4444"
              title="PURE DOMINANT vs RECESSIVE TRAP"
              line1="In Rr × Rr: 25% Pure Dom (RR) · 50% Hybrid · 25% Rec (rr)"
              line2="Read carefully: PURE dominant is 25%, NOT 75%!"
            />
          </svg>
        );

      case 'S14':
        // Dihybrid Crosses, Genetic Screening & Artificial Selection
        return (
          <svg viewBox="0 0 358 242" className="w-full h-auto block" role="img" aria-label="Dihybrid cross, genetic screening, and artificial selection whiteboard">
            <rect width="358" height="242" fill="#0B1221" rx="8" />
            <Box
              x={12}
              y={10}
              w={334}
              h={64}
              stroke="#38BDF8"
              title="DIHYBRID CROSS (INDEPENDENT ASSORTMENT)"
              line1="PpAa × ppaa → Gametes: (PA, pA, Pa, pa) × (pa)"
              line2="Offspring Ratio = 1 : 1 : 1 : 1 (25% each phenotype)"
            />
            <Box x={12} y={86} w={164} h={74} stroke="#10B981" title="GENETIC SCREENING" line1="Premarital tests" line2="Early disorder detection" />
            <Box x={182} y={86} w={164} h={74} stroke="#F59E0B" title="ARTIFICIAL SELECTION" line1="Breed desirable traits" line2="Higher crop/herd yield" />
            <Box
              x={12}
              y={172}
              w={334}
              h={58}
              stroke="#EF4444"
              title="HAZARD OF ARTIFICIAL SELECTION"
              line1="Reduces genetic diversity → disease spreads rapidly"
              line2="Can cause population decline & food shortages!"
            />
          </svg>
        );

      case 'S15':
        // Population Growth Curve, Carrying Capacity & Speciation
        return (
          <svg viewBox="0 0 358 246" className="w-full h-auto block" role="img" aria-label="Population S-curve, carrying capacity, and speciation whiteboard">
            <rect width="358" height="246" fill="#0B1221" rx="8" />
            <Box x={12} y={10} w={164} h={64} stroke="#F59E0B" title="1. PHASE 1 (X)" line1="Adapt to environment" line2="Slow initial growth" />
            <Box x={182} y={10} w={164} h={64} stroke="#38BDF8" title="2. EXPONENTIAL (XY)" line1="Steepest rapid growth" line2="Abundant food & space" />
            <Box x={12} y={84} w={164} h={68} stroke="#EF4444" title="3. DECELERATION (YZ)" line1="Growth slows down" line2="Env. resistance rises" />
            <Box x={182} y={84} w={164} h={68} stroke="#10B981" title="4. STATIONARY (Z–O)" line1="Carrying Capacity (K)" line2="Net growth stops (B ≈ D)" />
            <Box
              x={12}
              y={164}
              w={334}
              h={70}
              stroke="#F59E0B"
              title="FACTORS & GEOGRAPHIC ISOLATION → SPECIATION"
              line1="Env: food, pollution, disease · Genetic: beak, thick fur"
              line2="Barrier stops gene flow → independent evolution → Speciation"
            />
          </svg>
        );

      case 'S16':
        // Homologous vs Analogous Structures & Transitional Fossils
        return (
          <svg viewBox="0 0 358 246" className="w-full h-auto block" role="img" aria-label="Homologous vs analogous structures and Archaeopteryx transitional fossil whiteboard">
            <rect width="358" height="246" fill="#0B1221" rx="8" />
            <Box
              x={12}
              y={10}
              w={334}
              h={56}
              stroke="#10B981"
              title="EVOLUTIONARY EVIDENCE"
              line1="Homologous bones prove inheritance from a Common Ancestor"
              line2="Transitional fossils show gradual change between groups"
            />
            <Box
              x={12}
              y={78}
              w={164}
              h={82}
              stroke="#38BDF8"
              title="HOMOLOGOUS"
              line1="SAME basic bone pattern"
              line2="Human arm · Whale · Bat"
            />
            <Box
              x={182}
              y={78}
              w={164}
              h={82}
              stroke="#F59E0B"
              title="ANALOGOUS"
              line1="SAME function, diff. origin"
              line2="Butterfly vs Bat wing"
            />
            <Box
              x={12}
              y={172}
              w={334}
              h={62}
              stroke="#EF4444"
              title="TRANSITIONAL FOSSIL: ARCHAEOPTERYX"
              line1="Reptile traits (teeth, bony tail) + Bird (feathered wings)"
              line2="Trap: Butterfly & Bat wings are ANALOGOUS, NOT homologous!"
            />
          </svg>
        );

      case 'S17':
        // Fossil Types, Preservation, Paleoclimate & Mass Extinction
        return (
          <svg viewBox="0 0 358 246" className="w-full h-auto block" role="img" aria-label="Fossil types, preservation conditions, and paleo-environment whiteboard">
            <rect width="358" height="246" fill="#0B1221" rx="8" />
            <Box x={12} y={10} w={164} h={68} stroke="#10B981" title="AMBER / BODY FOSSIL" line1="Resin traps whole insect" line2="Prevents decomposition" />
            <Box x={182} y={10} w={164} h={68} stroke="#38BDF8" title="PETRIFIED WOOD" line1="Silica replaces organic wood" line2="Preserves internal structure" />
            <Box x={12} y={90} w={164} h={68} stroke="#F59E0B" title="MOLD vs CAST" line1="Mold: external impression" line2="Cast: minerals fill cavity" />
            <Box x={182} y={90} w={164} h={68} stroke="#38BDF8" title="TRACE vs REMAINS" line1="Trace: while ALIVE (tunnels)" line2="Remains: AFTER death" />
            <Box
              x={12}
              y={170}
              w={334}
              h={64}
              stroke="#EF4444"
              title="PALEOCLIMATE & PRESERVATION TRAPS"
              line1="Himalaya marine fossils → ancient seafloor uplifted"
              line2="Soft-bodied lack hard parts & decay fast → rare fossils"
            />
          </svg>
        );

      case 'S18':
        // Geological Time, Superposition, Index Fossils & Radiometric Dating
        return (
          <svg viewBox="0 0 358 246" className="w-full h-auto block" role="img" aria-label="Geological time scale, superposition, index fossils, and carbon-14 whiteboard">
            <rect width="358" height="246" fill="#0B1221" rx="8" />
            <Box
              x={12}
              y={10}
              w={334}
              h={54}
              stroke="#38BDF8"
              title="GEOLOGICAL TIME (LARGEST → SMALLEST)"
              line1="Eons  →  Eras  →  Periods  →  Epochs"
              line2="Superposition: Bottom = Oldest · Top = Youngest"
            />
            <Box x={12} y={76} w={164} h={76} stroke="#10B981" title="INDEX FOSSIL (2 RULES)" line1="1) Geographically widespread" line2="2) Short geological interval" />
            <Box x={182} y={76} w={164} h={76} stroke="#F59E0B" title="RELATIVE vs ABSOLUTE" line1="Relative: older / younger" line2="Absolute: years (¹⁴C decay)" />
            <Box
              x={12}
              y={164}
              w={334}
              h={70}
              stroke="#EF4444"
              title="HALF-LIFE & ROCK vs FOSSIL RECORD"
              line1="Half-life: time for HALF of radioactive nuclei to decay"
              line2="Same index fossil in 2 areas → same relative age!"
            />
          </svg>
        );
    }
  };

  return (
    <WhiteboardFrame title={`${id} Visual Blueprint — ${title}`}>
      {renderBoard()}
    </WhiteboardFrame>
  );
};

interface RescueWhiteboardProps {
  id: RescueId;
  title: string;
}

export const RescueWhiteboard: React.FC<RescueWhiteboardProps> = ({ id, title }) => {
  const renderBoard = (): React.ReactNode => {
    switch (id) {
      case 'T01':
        // Chemical Activity Series Ladder
        return (
          <svg viewBox="0 0 358 216" className="w-full h-auto block" role="img" aria-label="Chemical activity series ladder rescue whiteboard">
            <rect width="358" height="216" fill="#0B1221" rx="8" />
            <Box
              x={12}
              y={10}
              w={334}
              h={58}
              stroke="#38BDF8"
              title="TOP OF LADDER (MOST REACTIVE)"
              line1="K · Na (violent with cold water) · Ca"
              line2="Mg · Al · Zn · Fe · Pb (displace H₂ from dil. HCl)"
            />
            <Box
              x={12}
              y={78}
              w={334}
              h={46}
              stroke="#F59E0B"
              title="THE DIVIDING LINE: HYDROGEN [H]"
              line1="Higher metal displaces ANY lower metal or [H]"
            />
            <Box
              x={12}
              y={134}
              w={334}
              h={70}
              stroke="#EF4444"
              title="BELOW [H] → NO REACTION WITH ACIDS!"
              line1="Cu · Hg · Ag · Au (least reactive)"
              line2="Ag + dil. HCl = No Reaction · Cu + ZnSO₄ = No Reaction"
            />
          </svg>
        );

      case 'T02':
        // Balancing Equations & Valency Check
        return (
          <svg viewBox="0 0 358 216" className="w-full h-auto block" role="img" aria-label="Equation balancing and subscripts rescue whiteboard">
            <rect width="358" height="216" fill="#0B1221" rx="8" />
            <Box
              x={12}
              y={10}
              w={334}
              h={58}
              stroke="#10B981"
              title="STEP 1: COUNT ATOMS LEFT = RIGHT"
              line1="2HgO → 2Hg + O₂   |   Mg + 2HCl → MgCl₂ + H₂"
              line2="CaCO₃ + 2HCl → CaCl₂ + H₂O + CO₂"
            />
            <Box x={12} y={78} w={164} h={60} stroke="#38BDF8" title="COEFFICIENTS (FRONT)" line1="Big number in front" line2="Multiplies whole formula" />
            <Box x={182} y={78} w={164} h={60} stroke="#EF4444" title="SUBSCRIPTS (LOCKED)" line1="Small bottom numbers" line2="NEVER edit to balance!" />
            <Box
              x={12}
              y={148}
              w={334}
              h={56}
              stroke="#F59E0B"
              title="CH₄ COMBUSTION ORDER: C → H → O"
              line1="CH₄ + 2O₂ → CO₂ + 2H₂O"
              line2="Left: 1C, 4H, 4O  |  Right: 1C, 4H, 4O ✓"
            />
          </svg>
        );

      case 'T03':
        // Redox Electron Transfer (OIL RIG)
        return (
          <svg viewBox="0 0 358 216" className="w-full h-auto block" role="img" aria-label="OIL RIG and redox agent flip rescue whiteboard">
            <rect width="358" height="216" fill="#0B1221" rx="8" />
            <Box x={12} y={10} w={164} h={64} stroke="#38BDF8" title="OIL" line1="Oxidation Is Loss" line2="of electrons (e⁻)" />
            <Box x={182} y={10} w={164} h={64} stroke="#10B981" title="RIG" line1="Reduction Is Gain" line2="of electrons (e⁻)" />
            <Box
              x={12}
              y={84}
              w={334}
              h={56}
              stroke="#F59E0B"
              title="THE AGENT FLIP RULE"
              line1="Oxidized (loses e⁻) = Reducing Agent"
              line2="Reduced (gains e⁻) = Oxidizing Agent"
            />
            <Box
              x={12}
              y={150}
              w={334}
              h={54}
              stroke="#EF4444"
              title="INSTANT CHECK: Mg + 2HCl → MgCl₂ + H₂"
              line1="Mg loses 2e⁻ → Reducing Agent"
              line2="H⁺ in HCl gains e⁻ → Oxidizing Agent"
            />
          </svg>
        );

      case 'T04':
        // Ohm's Law, Power & SI Units Triangles
        return (
          <svg viewBox="0 0 358 216" className="w-full h-auto block" role="img" aria-label="Ohm's law, power, and SI unit triangles rescue whiteboard">
            <rect width="358" height="216" fill="#0B1221" rx="8" />
            {/* 4 compact formula cards */}
            <rect x="12" y="10" width="79" height="82" rx="8" fill="#111C33" stroke="#38BDF8" strokeWidth="1.5" />
            <text x="51" y="25" fill="#38BDF8" fontSize="8.8" fontWeight="700" textAnchor="middle">CURRENT</text>
            <Frac x={51} y={50} num="Q" den="t" color="#38BDF8" width={26} />
            <text x="51" y="81" fill="#CBD5E1" fontSize="8.8" textAnchor="middle">I (A=C/s)</text>

            <rect x="97" y="10" width="79" height="82" rx="8" fill="#111C33" stroke="#10B981" strokeWidth="1.5" />
            <text x="136" y="25" fill="#10B981" fontSize="8.8" fontWeight="700" textAnchor="middle">VOLTAGE</text>
            <Frac x={136} y={50} num="W" den="Q" color="#10B981" width={26} />
            <text x="136" y="81" fill="#CBD5E1" fontSize="8.8" textAnchor="middle">V (V=J/C)</text>

            <rect x="182" y="10" width="79" height="82" rx="8" fill="#111C33" stroke="#F59E0B" strokeWidth="1.5" />
            <text x="221" y="25" fill="#F59E0B" fontSize="8.8" fontWeight="700" textAnchor="middle">OHM</text>
            <Frac x={221} y={50} num="V" den="I" color="#F59E0B" width={26} />
            <text x="221" y="81" fill="#CBD5E1" fontSize="8.8" textAnchor="middle">R (Ω=V/A)</text>

            <rect x="267" y="10" width="79" height="82" rx="8" fill="#111C33" stroke="#38BDF8" strokeWidth="1.5" />
            <text x="306" y="25" fill="#38BDF8" fontSize="8.8" fontWeight="700" textAnchor="middle">POWER</text>
            <Frac x={306} y={50} num="E" den="t" color="#38BDF8" width={26} />
            <text x="306" y="81" fill="#CBD5E1" fontSize="8.8" textAnchor="middle">P (W=J/s)</text>

            <Box
              x={12}
              y={104}
              w={334}
              h={100}
              stroke="#EF4444"
              title="SI CONVERSIONS THAT SAVE 0.5 MARKS"
              line1="Min → Sec: × 60  |  Watts → kW: ÷ 1000 (kWh = kW × h)"
              line2="Always write Formula → Substitution → Value + SI Unit!"
            />
          </svg>
        );

      case 'T05':
        // Alleles & 2x2 Punnett Square Builder
        return (
          <svg viewBox="0 0 358 216" className="w-full h-auto block" role="img" aria-label="Punnett square 3-step method rescue whiteboard">
            <rect width="358" height="216" fill="#0B1221" rx="8" />
            <Box x={12} y={10} w={334} h={56} stroke="#38BDF8" title="STEP 1: IDENTIFY PARENTS (P)" line1="Pure Dom = YY · Hybrid = Yy · Recessive = yy" />
            <Box x={12} y={76} w={334} h={56} stroke="#10B981" title="STEP 2: SPLIT INTO GAMETES (G)" line1="Separate alleles: top parent across, side parent down" />
            <Box x={12} y={142} w={334} h={62} stroke="#F59E0B" title="STEP 3: COMBINE & COUNT (CAPITAL FIRST)" line1="Write Yy (never yY) · Each of 4 boxes = 25%" />
          </svg>
        );

      case 'T06':
        // Reading Science Graphs & Comparison Tables
        return (
          <svg viewBox="0 0 358 216" className="w-full h-auto block" role="img" aria-label="Reading science graphs and comparison tables rescue whiteboard">
            <rect width="358" height="216" fill="#0B1221" rx="8" />
            <Box
              x={12}
              y={10}
              w={164}
              h={82}
              stroke="#38BDF8"
              title="S-CURVE GRAPHS"
              line1="Steep (XY) = Fast growth"
              line2="Flat (Z) = Carrying cap."
            />
            <Box
              x={182}
              y={10}
              w={164}
              h={82}
              stroke="#10B981"
              title="OHM V–I GRAPH"
              line1="Pick any point: R = V ÷ I"
              line2="Ex: 16 V ÷ 4 A = 4 Ω"
            />
            <Box
              x={12}
              y={104}
              w={334}
              h={100}
              stroke="#F59E0B"
              title="MOE COMPARISON TABLE RULE (2 MARKS)"
              line1="Match the EXACT Aspect column — short & direct!"
              line2="Series vs Parallel · Ampere vs Volt · Unidir. vs Variable"
            />
          </svg>
        );
    }
  };

  return (
    <WhiteboardFrame title={`Tool Unlock ${id} — ${title}`} compact>
      {renderBoard()}
    </WhiteboardFrame>
  );
};
