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
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx="8" fill={fill} stroke={stroke} strokeWidth="1.6" />
      {title ? (
        <>
          <text x={cx} y={y + 17} fill={titleColor} fontSize="10" fontWeight="700" textAnchor="middle">
            {title}
          </text>
          <text x={cx} y={y + (line2 ? 33 : 37)} fill={textColor} fontSize="10.5" fontWeight="600" textAnchor="middle">
            {line1}
          </text>
          {line2 && (
            <text x={cx} y={y + 48} fill="#CBD5E1" fontSize="9.8" textAnchor="middle">
              {line2}
            </text>
          )}
        </>
      ) : (
        <>
          <text x={cx} y={y + (line2 ? h / 2 - 3 : h / 2 + 4)} fill={textColor} fontSize="10.5" fontWeight="600" textAnchor="middle">
            {line1}
          </text>
          {line2 && (
            <text x={cx} y={y + h / 2 + 12} fill="#CBD5E1" fontSize="9.8" textAnchor="middle">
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
        return (
          <svg viewBox="0 0 358 242" className="w-full h-auto block" role="img" aria-label="Chemical reactions and balancing equations whiteboard">
            <rect width="358" height="242" fill="#0B1221" rx="8" />
            <Box x={12} y={10} w={334} h={52} stroke="#10B981" title="LAW OF CONSERVATION OF MASS" line1="Mass of Reactants = Mass of Products" line2="Balance COEFFICIENTS only — NEVER touch subscripts!" />
            <Box x={12} y={74} w={106} h={66} stroke="#38BDF8" title="COMBINATION" line1="2Mg + O₂ →" line2="2MgO (white)" />
            <Box x={126} y={74} w={106} h={66} stroke="#F59E0B" title="DECOMPOSITION" line1="CaCO₃ —Δ→" line2="CaO + CO₂↑" />
            <Box x={240} y={74} w={106} h={66} stroke="#10B981" title="NEUTRALIZATION" line1="Acid + Alkali →" line2="Salt + H₂O" />
            <Box x={12} y={152} w={164} h={78} stroke="#38BDF8" title="EXOTHERMIC vs ENDO" line1="Exo: releases heat (ΔT ↑)" line2="Endo: absorbs heat (ΔT ↓)" />
            <Box x={184} y={152} w={162} h={78} stroke="#EF4444" title="EXAM TRAP" line1="Do NOT write H₂O₂" line2="to balance 2H₂ + O₂ → 2H₂O!" />
          </svg>
        );

      case 'S02':
        return (
          <svg viewBox="0 0 358 246" className="w-full h-auto block" role="img" aria-label="Chemical activity series and metal displacement whiteboard">
            <rect width="358" height="246" fill="#0B1221" rx="8" />
            <Box x={12} y={10} w={334} h={54} stroke="#38BDF8" title="CHEMICAL ACTIVITY SERIES (HIGH → LOW)" line1="K · Na · Ca · Mg · Al · Zn · Fe · [H]" line2="Below [H]: Cu · Hg · Ag · Au (No H₂ with acids!)" />
            <Box x={12} y={76} w={164} h={74} stroke="#10B981" title="DISPLACEMENT WORKS" line1="Zn + CuSO₄ → ZnSO₄ + Cu↓" line2="Blue fades · Red-brown Cu↓" />
            <Box x={184} y={76} w={162} h={74} stroke="#EF4444" title="NO REACTION TRAP" line1="Cu + ZnSO₄ → No Reaction" line2="Cu + dil. HCl → No Reaction" />
            <Box x={12} y={162} w={334} h={72} stroke="#F59E0B" title="ALUMINUM DELAY & DOUBLE SUBSTITUTION" line1="Al₂O₃ oxide layer delays Al + HCl briefly" line2="AgNO₃ + NaCl → NaNO₃ + AgCl↓ (white ppt)" />
          </svg>
        );

      case 'S03':
        return (
          <svg viewBox="0 0 358 242" className="w-full h-auto block" role="img" aria-label="Oxidation reduction and electron transfer whiteboard">
            <rect width="358" height="242" fill="#0B1221" rx="8" />
            <Box x={12} y={10} w={164} h={74} stroke="#38BDF8" title="OXIDATION (OIL)" line1="Loses electrons (e⁻)" line2="Zn → Zn²⁺ + 2e⁻" />
            <Box x={182} y={10} w={164} h={74} stroke="#10B981" title="REDUCTION (RIG)" line1="Gains electrons (e⁻)" line2="Cu²⁺ + 2e⁻ → Cu" />
            {/* Crossed arrows showing Agent Flip */}
            <line x1="94" y1="84" x2="94" y2="108" stroke="#F59E0B" strokeWidth="2" />
            <line x1="264" y1="84" x2="264" y2="108" stroke="#F59E0B" strokeWidth="2" />
            <Box x={12} y={108} w={164} h={56} stroke="#F59E0B" title="IS THE..." line1="Reducing Agent (Zn)" line2="Donates electrons" />
            <Box x={182} y={108} w={164} h={56} stroke="#F59E0B" title="IS THE..." line1="Oxidizing Agent (Cu²⁺)" line2="Accepts electrons" />
            <Box x={12} y={176} w={334} h={56} stroke="#EF4444" title="CLASSIC REDOX TRAP" line1="Agents are ALWAYS reversed from their process!" line2="Traditional: +O / −H = Oxidation · −O / +H = Reduction" />
          </svg>
        );

      case 'S04':
        return (
          <svg viewBox="0 0 358 246" className="w-full h-auto block" role="img" aria-label="Combustion, fire triangle, and gas tests whiteboard">
            <rect width="358" height="246" fill="#0B1221" rx="8" />
            <Box x={12} y={10} w={164} h={72} stroke="#10B981" title="COMPLETE COMBUSTION" line1="CH₄ + 2O₂ → CO₂ + 2H₂O" line2="Excess O₂ · Blue flame" />
            <Box x={182} y={10} w={164} h={72} stroke="#EF4444" title="INCOMPLETE (TRAP)" line1="Limited O₂ → CO + C (soot)" line2="Yellow flame · Toxic CO gas" />
            <Box x={12} y={94} w={164} h={66} stroke="#38BDF8" title="TEST FOR H₂O VAPOR" line1="Anhydrous CuSO₄: White → Blue" line2="Cobalt chloride: Blue → Pink" />
            <Box x={182} y={94} w={164} h={66} stroke="#38BDF8" title="TEST FOR CO₂ GAS" line1="Clear Limewater Ca(OH)₂" line2="Turns milky (CaCO₃↓)" />
            <Box x={12} y={172} w={334} h={62} stroke="#F59E0B" title="FIRE TRIANGLE: FUEL + O₂ + IGNITION TEMP" line1="Remove ANY ONE side → Fire stops!" line2="Matchstick: friction provides ignition temperature" />
          </svg>
        );

      case 'S05':
        return (
          <svg viewBox="0 0 358 246" className="w-full h-auto block" role="img" aria-label="Air pollutants, acid rain, smoking and vaping whiteboard">
            <rect width="358" height="246" fill="#0B1221" rx="8" />
            <Box x={12} y={10} w={164} h={68} stroke="#EF4444" title="CARBON MONOXIDE (CO)" line1="Binds hemoglobin strongly" line2="Blocks O₂ → suffocation" />
            <Box x={182} y={10} w={164} h={68} stroke="#F59E0B" title="ACID RAIN (SO₂ & NO₂)" line1="React with H₂O → H₂SO₄ / HNO₃" line2="Corrodes marble & harms soil" />
            <Box x={12} y={90} w={334} h={62} stroke="#10B981" title="CONTROL TECHNOLOGIES" line1="Catalytic Converter: converts CO & NOₓ → CO₂ + N₂" line2="Acid Scrubbers (limestone): trap SO₂ in chimneys" />
            <Box x={12} y={164} w={334} h={70} stroke="#38BDF8" title="SMOKING & VAPING HAZARDS" line1="Nicotine → Addiction · Tar → Lung Cancer" line2="Polonium-210 → Radioactive · Vaping damages alveoli" />
          </svg>
        );

      case 'S06':
        return (
          <svg viewBox="0 0 358 246" className="w-full h-auto block" role="img" aria-label="Electric current, voltage, and electric source role whiteboard">
            <rect width="358" height="246" fill="#0B1221" rx="8" />
            {/* Formula 1 */}
            <rect x="12" y="10" width="164" height="84" rx="8" fill="#111C33" stroke="#38BDF8" strokeWidth="1.6" />
            <text x="94" y="28" fill="#38BDF8" fontSize="10" fontWeight="700" textAnchor="middle">CURRENT INTENSITY</text>
            <text x="58" y="60" fill="#E2E8F0" fontSize="13" fontWeight="700" textAnchor="middle">I =</text>
            <Frac x={100} y={55} num="Q" den="t" color="#38BDF8" width={36} />
            <text x="94" y="84" fill="#CBD5E1" fontSize="9.8" textAnchor="middle">Ampere (A) = C / s</text>

            {/* Formula 2 */}
            <rect x="182" y="10" width="164" height="84" rx="8" fill="#111C33" stroke="#10B981" strokeWidth="1.6" />
            <text x="264" y="28" fill="#10B981" fontSize="10" fontWeight="700" textAnchor="middle">POTENTIAL DIFFERENCE</text>
            <text x="228" y="60" fill="#E2E8F0" fontSize="13" fontWeight="700" textAnchor="middle">V =</text>
            <Frac x={270} y={55} num="W" den="Q" color="#10B981" width={36} />
            <text x="264" y="84" fill="#CBD5E1" fontSize="9.8" textAnchor="middle">Volt (V) = J / C</text>

            <Box x={12} y={106} w={334} h={58} stroke="#F59E0B" title="ROLE OF BATTERY / ELECTRIC SOURCE" line1="Pumps & drives existing free electrons" line2="Does NOT create charges from nothing!" />
            <Box x={12} y={176} w={334} h={58} stroke="#EF4444" title="TIME CONVERSION TRAP" line1="ALWAYS convert minutes → seconds (× 60)!" line2="Open circuit EMF = V across battery terminals" />
          </svg>
        );

      case 'S07':
        return (
          <svg viewBox="0 0 358 246" className="w-full h-auto block" role="img" aria-label="Ohm's law, resistance factors, and V-I graph whiteboard">
            <rect width="358" height="246" fill="#0B1221" rx="8" />
            <rect x="12" y="10" width="164" height="86" rx="8" fill="#111C33" stroke="#10B981" strokeWidth="1.6" />
            <text x="94" y="28" fill="#10B981" fontSize="10" fontWeight="700" textAnchor="middle">OHM’S LAW</text>
            <text x="58" y="61" fill="#E2E8F0" fontSize="13" fontWeight="700" textAnchor="middle">R =</text>
            <Frac x={100} y={56} num="V" den="I" color="#10B981" width={36} />
            <text x="94" y="86" fill="#CBD5E1" fontSize="9.8" textAnchor="middle">Slope of V–I graph = R (Ω)</text>

            <rect x="182" y="10" width="164" height="86" rx="8" fill="#111C33" stroke="#38BDF8" strokeWidth="1.6" />
            <text x="264" y="28" fill="#38BDF8" fontSize="10" fontWeight="700" textAnchor="middle">WIRE RESISTANCE</text>
            <text x="224" y="61" fill="#E2E8F0" fontSize="13" fontWeight="700" textAnchor="middle">R =</text>
            <Frac x={270} y={56} num="ρ L" den="A" color="#38BDF8" width={40} />
            <text x="264" y="86" fill="#CBD5E1" fontSize="9.8" textAnchor="middle">Long & Thin = Higher R</text>

            <Box x={12} y={108} w={334} h={58} stroke="#F59E0B" title="CONSTANT TEMPERATURE CONDITION" line1="V ∝ I ONLY at constant temperature!" line2="Steeper V–I slope → Larger Resistance R" />
            <Box x={12} y={178} w={334} h={56} stroke="#EF4444" title="EXAM TRAP: DOES V CHANGE R?" line1="Doubling V doubles I — R stays CONSTANT!" line2="Only L, A, material, or temp change R" />
          </svg>
        );

      case 'S08':
        return (
          <svg viewBox="0 0 358 246" className="w-full h-auto block" role="img" aria-label="Series vs parallel resistors and electric cells whiteboard">
            <rect width="358" height="246" fill="#0B1221" rx="8" />
            <Box x={12} y={10} w={164} h={84} stroke="#38BDF8" title="SERIES RESISTORS" line1="Rₜ = R₁ + R₂ + R₃" line2="Same I · V splits · Rₜ ↑" />
            <rect x="182" y="10" width="164" height="84" rx="8" fill="#111C33" stroke="#10B981" strokeWidth="1.6" />
            <text x="264" y="27" fill="#10B981" fontSize="10" fontWeight="700" textAnchor="middle">PARALLEL RESISTORS</text>
            <Frac x={218} y={53} num="1" den="Rₜ" color="#10B981" width={24} />
            <text x="242" y="57" fill="#E2E8F0" fontSize="11" fontWeight="700" textAnchor="middle">=</text>
            <Frac x={266} y={53} num="1" den="R₁" color="#10B981" width={24} />
            <text x="290" y="57" fill="#E2E8F0" fontSize="11" fontWeight="700" textAnchor="middle">+</text>
            <Frac x={314} y={53} num="1" den="R₂" color="#10B981" width={24} />
            <text x="264" y="84" fill="#CBD5E1" fontSize="9.8" textAnchor="middle">Same V · I splits · Rₜ ↓</text>

            <Box x={12} y={106} w={164} h={64} stroke="#F59E0B" title="SERIES CELLS" line1="EMFₜ = n × E₁" line2="Highest voltage output" />
            <Box x={182} y={106} w={164} h={64} stroke="#F59E0B" title="PARALLEL CELLS" line1="EMFₜ = E₁ (one cell)" line2="Longer battery life" />
            <Box x={12} y={182} w={334} h={52} stroke="#EF4444" title="PARALLEL RECIPROCAL TRAP" line1="Don't forget to FLIP 1/Rₜ at the end!" line2="Equal n branches: Rₜ = R / n · Homes use parallel" />
          </svg>
        );

      case 'S09':
        return (
          <svg viewBox="0 0 358 242" className="w-full h-auto block" role="img" aria-label="Electric power, energy, and kWh billing whiteboard">
            <rect width="358" height="242" fill="#0B1221" rx="8" />
            <rect x="12" y="10" width="164" height="82" rx="8" fill="#111C33" stroke="#10B981" strokeWidth="1.6" />
            <text x="94" y="28" fill="#10B981" fontSize="10" fontWeight="700" textAnchor="middle">ELECTRIC POWER</text>
            <text x="52" y="59" fill="#E2E8F0" fontSize="12.5" fontWeight="700" textAnchor="middle">P =</text>
            <Frac x={90} y={54} num="W" den="t" color="#10B981" width={30} />
            <text x="136" y="59" fill="#38BDF8" fontSize="11.5" fontWeight="700" textAnchor="middle">= V·I</text>
            <text x="94" y="82" fill="#CBD5E1" fontSize="9.8" textAnchor="middle">1 Watt (W) = 1 Joule / sec</text>

            <Box x={182} y={10} w={164} h={82} stroke="#38BDF8" title="ENERGY FOR BILLING" line1="E (kWh) = P (kW) × t (h)" line2="Cost = E (kWh) × Price" />
            <Box x={12} y={104} w={334} h={58} stroke="#F59E0B" title="UNIT CONVERSION RULE" line1="Watts → kW: DIVIDE by 1000" line2="Weekly hours = Daily hours × 7 days" />
            <Box x={12} y={174} w={334} h={56} stroke="#EF4444" title="EXAM TRAP" line1="Never multiply Watts directly by hours for kWh!" line2="Example: 2000 W = 2 kW · 2 kW × 3 h = 6 kWh" />
          </svg>
        );

      case 'S10':
        return (
          <svg viewBox="0 0 358 242" className="w-full h-auto block" role="img" aria-label="Electromagnetism, Oersted, electromagnet, and magnetic force whiteboard">
            <rect width="358" height="242" fill="#0B1221" rx="8" />
            <Box x={12} y={10} w={164} h={72} stroke="#38BDF8" title="OERSTED EXPERIMENT" line1="Current in wire produces" line2="magnetic field (compass deflects)" />
            <Box x={182} y={10} w={164} h={72} stroke="#10B981" title="ELECTROMAGNET CORE" line1="Soft Iron Core ONLY" line2="Magnetizes & demagnetizes fast" />
            <Box x={12} y={94} w={334} h={64} stroke="#F59E0B" title="INCREASE MAGNETIC STRENGTH BY:" line1="1) More coil turns (N)   2) Stronger current (I)" line2="3) Inserting a soft iron core inside the solenoid" />
            <Box x={12} y={170} w={334} h={60} stroke="#EF4444" title="MAGNETIC FORCE DIRECTION TRAP" line1="Flip I OR flip poles → Force REVERSES" line2="Flip BOTH together → Force stays SAME direction!" />
          </svg>
        );

      case 'S11':
        return (
          <svg viewBox="0 0 358 242" className="w-full h-auto block" role="img" aria-label="Electric motor, dynamo generator, and AC vs DC whiteboard">
            <rect width="358" height="242" fill="#0B1221" rx="8" />
            <Box x={12} y={10} w={164} h={78} stroke="#38BDF8" title="ELECTRIC MOTOR" line1="Electrical → Kinetic" line2="Uses battery + magnetic force" />
            <Box x={182} y={10} w={164} h={78} stroke="#10B981" title="GENERATOR (DYNAMO)" line1="Kinetic → Electrical" line2="Electromagnetic induction" />
            <Box x={12} y={100} w={164} h={68} stroke="#F59E0B" title="DIRECT CURRENT (DC)" line1="Constant intensity & 1 dir." line2="Source: Cells · Short dist." />
            <Box x={182} y={100} w={164} h={68} stroke="#F59E0B" title="ALTERNATING (AC)" line1="Variable intensity & 2 dir." line2="Source: Dynamo · Long dist." />
            <Box x={12} y={180} w={334} h={52} stroke="#EF4444" title="BRUSHES & CONVERSION TRAP" line1="Graphite brushes conduct current without jamming coil" line2="AC → DC possible · DC → AC NOT easy directly" />
          </svg>
        );

      case 'S12':
        return (
          <svg viewBox="0 0 358 242" className="w-full h-auto block" role="img" aria-label="Chromosomes, DNA, genes, and inherited vs acquired traits whiteboard">
            <rect width="358" height="242" fill="#0B1221" rx="8" />
            <Box x={12} y={10} w={334} h={54} stroke="#38BDF8" title="GENETIC HIERARCHY (BIG → SMALL)" line1="Nucleus → Chromosomes → DNA → Genes" line2="Chromosome = DNA (genetic info) + Protein" />
            <Box x={12} y={76} w={164} h={78} stroke="#10B981" title="INHERITED TRAITS" line1="Passed parents → offspring" line2="Eye color · Blood group · Height" />
            <Box x={182} y={76} w={164} h={78} stroke="#F59E0B" title="ACQUIRED TRAITS" line1="Learned / from environment" line2="Swimming · Languages · Scars" />
            <Box x={12} y={166} w={334} h={64} stroke="#EF4444" title="EXAM TRAP: CHROMOSOME vs GENE" line1="Chromosome = DNA + Protein (NOT DNA alone!)" line2="Gene = specific DNA segment coding 1 trait / enzyme" />
          </svg>
        );

      case 'S13':
        return (
          <svg viewBox="0 0 358 246" className="w-full h-auto block" role="img" aria-label="Mendel monohybrid cross and Punnett square whiteboard">
            <rect width="358" height="246" fill="#0B1221" rx="8" />
            {/* 2x2 Punnett visual */}
            <text x="86" y="24" fill="#38BDF8" fontSize="10.5" fontWeight="700" textAnchor="middle">Tt × Tt (F₁ → F₂)</text>
            <rect x="34" y="34" width="104" height="104" rx="6" fill="#111C33" stroke="#38BDF8" strokeWidth="1.6" />
            <line x1="86" y1="34" x2="86" y2="138" stroke="#38BDF8" strokeWidth="1.4" />
            <line x1="34" y1="86" x2="138" y2="86" stroke="#38BDF8" strokeWidth="1.4" />
            <text x="60" y="65" fill="#10B981" fontSize="13" fontWeight="700" textAnchor="middle">TT</text>
            <text x="112" y="65" fill="#10B981" fontSize="13" fontWeight="700" textAnchor="middle">Tt</text>
            <text x="60" y="117" fill="#10B981" fontSize="13" fontWeight="700" textAnchor="middle">Tt</text>
            <text x="112" y="117" fill="#F59E0B" fontSize="13" fontWeight="700" textAnchor="middle">tt</text>

            <Box x={152} y={24} w={194} h={114} stroke="#10B981" title="3 CLASSIC RATIOS" line1="TT × tt → 100% Tt (Dom)" line2="Tt × Tt → 3:1 · Tt × tt → 1:1" />
            <text x="249" y="116" fill="#FCD34D" fontSize="10" fontWeight="600" textAnchor="middle">Genotype F₂ = 1 TT : 2 Tt : 1 tt</text>
            <Box x={12} y={154} w={334} h={80} stroke="#EF4444" title="CARRIER & SYMBOL RULE" line1="Recessive trait appears ONLY when pure (tt / rr)" line2="Carrier × Carrier (Rr × Rr) → 25% affected (rr)" />
          </svg>
        );

      case 'S14':
        return (
          <svg viewBox="0 0 358 242" className="w-full h-auto block" role="img" aria-label="Dihybrid cross, genetic screening, and artificial selection whiteboard">
            <rect width="358" height="242" fill="#0B1221" rx="8" />
            <Box x={12} y={10} w={334} h={64} stroke="#38BDF8" title="MENDEL’S 2ND LAW (INDEPENDENT ASSORTMENT)" line1="Hybrid × Recessive (PpAa × ppaa) → 4 gametes: PA, Pa, pA, pa" line2="Offspring Phenotypic Ratio = 1 : 1 : 1 : 1 (25% each)" />
            <Box x={12} y={86} w={164} h={74} stroke="#10B981" title="GENETIC SCREENING" line1="Premarital blood & DNA tests" line2="Detects recessive carriers early" />
            <Box x={182} y={86} w={164} h={74} stroke="#F59E0B" title="ARTIFICIAL SELECTION" line1="Humans breed useful traits" line2="High-yield crops & livestock" />
            <Box x={12} y={172} w={334} h={58} stroke="#EF4444" title="HAZARD OF ARTIFICIAL SELECTION" line1="Reduces genetic diversity → whole population" line2="becomes vulnerable to ONE new disease!" />
          </svg>
        );

      case 'S15':
        return (
          <svg viewBox="0 0 358 246" className="w-full h-auto block" role="img" aria-label="Population S-curve and carrying capacity whiteboard">
            <rect width="358" height="246" fill="#0B1221" rx="8" />
            <Box x={12} y={10} w={164} h={66} stroke="#F59E0B" title="1. LAG / ADAPT (X)" line1="Slow initial growth" line2="Adapting to new habitat" />
            <Box x={182} y={10} w={164} h={66} stroke="#38BDF8" title="2. EXPONENTIAL (XY)" line1="Fastest rapid increase" line2="Abundant food & space" />
            <Box x={12} y={88} w={164} h={68} stroke="#EF4444" title="3. DECELERATION (YZ)" line1="Growth rate slows down" line2="Competition & predators rise" />
            <Box x={182} y={88} w={164} h={68} stroke="#10B981" title="4. STATIONARY (Z–O)" line1="Carrying Capacity (K)" line2="Birth rate ≈ Death rate" />
            <Box x={12} y={168} w={334} h={66} stroke="#F59E0B" title="GENETIC vs ENVIRONMENTAL FACTORS" line1="Environmental: food, climate, disease, predators" line2="Stationary does NOT mean zero births — Births = Deaths!" />
          </svg>
        );

      case 'S16':
        return (
          <svg viewBox="0 0 358 246" className="w-full h-auto block" role="img" aria-label="Natural selection, speciation, and homologous vs analogous structures whiteboard">
            <rect width="358" height="246" fill="#0B1221" rx="8" />
            <Box x={12} y={10} w={334} h={56} stroke="#10B981" title="NATURAL SELECTION ENGINE" line1="Genetic Variation → Survival of Best Adapted → Reproduction" line2="Geographic isolation + different habitats → Speciation" />
            <Box x={12} y={78} w={164} h={82} stroke="#38BDF8" title="HOMOLOGOUS" line1="SAME bone origin" line2="DIFFERENT function (bat/whale)" />
            <Box x={182} y={78} w={164} h={82} stroke="#F59E0B" title="ANALOGOUS" line1="DIFFERENT origin" line2="SAME function (bird/insect wing)" />
            <Box x={12} y={172} w={334} h={62} stroke="#EF4444" title="TRANSITIONAL FOSSIL (ARCHAEOPTERYX)" line1="Links Reptiles (teeth, claws, bony tail) + Birds (feathers)" line2="Do NOT confuse Homologous (same origin) & Analogous!" />
          </svg>
        );

      case 'S17':
        return (
          <svg viewBox="0 0 358 246" className="w-full h-auto block" role="img" aria-label="Fossil types, preservation conditions, and paleo-environment whiteboard">
            <rect width="358" height="246" fill="#0B1221" rx="8" />
            <Box x={12} y={10} w={164} h={68} stroke="#10B981" title="COMPLETE BODY" line1="Amber (insects) · Ice (mammoth)" line2="Rapid burial prevents decay" />
            <Box x={182} y={10} w={164} h={68} stroke="#38BDF8" title="PETRIFIED FOSSIL" line1="Minerals replace organic wood" line2="Cell by cell (Petrified Wood)" />
            <Box x={12} y={90} w={164} h={68} stroke="#F59E0B" title="MOLD vs CAST" line1="Mold = hollow impression" line2="Cast = filled solid replica" />
            <Box x={182} y={90} w={164} h={68} stroke="#38BDF8" title="TRACE vs REMAINS" line1="Trace: activity while ALIVE" line2="Remains: parts AFTER death" />
            <Box x={12} y={170} w={334} h={64} stroke="#EF4444" title="EXAM EVIDENCE & TRAPS" line1="Marine fossils in Himalayas → area was an ancient sea floor!" line2="Soft-bodied organisms decay fast → rarely form fossils" />
          </svg>
        );

      case 'S18':
        return (
          <svg viewBox="0 0 358 246" className="w-full h-auto block" role="img" aria-label="Geological time scale, superposition, index fossils, and carbon-14 whiteboard">
            <rect width="358" height="246" fill="#0B1221" rx="8" />
            <Box x={12} y={10} w={334} h={52} stroke="#38BDF8" title="GEOLOGICAL TIME UNITS (LARGEST → SMALLEST)" line1="Eons  →  Eras  →  Periods  →  Epochs" line2="Law of Superposition: Bottom layer = Oldest · Top = Youngest" />
            <Box x={12} y={74} w={164} h={78} stroke="#10B981" title="INDEX FOSSIL RULES" line1="1) Short time range" line2="2) Wide geographic spread" />
            <Box x={182} y={74} w={164} h={78} stroke="#F59E0B" title="RELATIVE vs ABSOLUTE" line1="Relative: older / younger" line2="Absolute: exact years (¹⁴C)" />
            <Box x={12} y={164} w={334} h={70} stroke="#EF4444" title="CARBON-14 & HALF-LIFE TRAP" line1="Each half-life cuts radioactive ¹⁴C by HALF (100→50→25%)" line2="Rock Record = layers · Fossil Record = ancient life sequence" />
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
        return (
          <svg viewBox="0 0 358 216" className="w-full h-auto block" role="img" aria-label="Equation balancing and subscripts rescue whiteboard">
            <rect width="358" height="216" fill="#0B1221" rx="8" />
            <Box x={12} y={10} w={334} h={60} stroke="#10B981" title="STEP 1: COUNT ATOMS LEFT vs RIGHT" line1="2H₂ + O₂  →  2H₂O" line2="Left: 4 H, 2 O   |   Right: 4 H, 2 O  ✓" />
            <Box x={12} y={82} w={164} h={58} stroke="#38BDF8" title="COEFFICIENTS (FRONT)" line1="Big number in front" line2="Multiplies whole molecule" />
            <Box x={182} y={82} w={164} h={58} stroke="#EF4444" title="SUBSCRIPTS (LOCKED)" line1="Small bottom number" line2="NEVER edit to balance!" />
            <Box x={12} y={152} w={334} h={52} stroke="#F59E0B" title="CH₄ COMBUSTION ORDER: C → H → O" line1="1 C → 1 CO₂  ·  4 H → 2 H₂O  ·  4 O → 2 O₂" />
          </svg>
        );

      case 'T02':
        return (
          <svg viewBox="0 0 358 216" className="w-full h-auto block" role="img" aria-label="OIL RIG and redox agent flip rescue whiteboard">
            <rect width="358" height="216" fill="#0B1221" rx="8" />
            <Box x={12} y={10} w={164} h={68} stroke="#38BDF8" title="OIL" line1="Oxidation Is Loss" line2="of electrons (e⁻)" />
            <Box x={182} y={10} w={164} h={68} stroke="#10B981" title="RIG" line1="Reduction Is Gain" line2="of electrons (e⁻)" />
            <Box x={12} y={90} w={334} h={54} stroke="#F59E0B" title="THE AGENT FLIP RULE" line1="Oxidized substance  =  Reducing Agent" line2="Reduced substance   =  Oxidizing Agent" />
            <Box x={12} y={156} w={334} h={48} stroke="#EF4444" title="INSTANT CHECK: Zn + Cu²⁺ → Zn²⁺ + Cu" line1="Zn loses 2e⁻ (Reducing Agent) · Cu²⁺ gains 2e⁻ (Oxidizing)" />
          </svg>
        );

      case 'T03':
        return (
          <svg viewBox="0 0 358 216" className="w-full h-auto block" role="img" aria-label="Formula triangles and SI unit conversion rescue whiteboard">
            <rect width="358" height="216" fill="#0B1221" rx="8" />
            {/* 3 stacked fraction cards */}
            <rect x="12" y="10" width="106" height="82" rx="8" fill="#111C33" stroke="#38BDF8" strokeWidth="1.6" />
            <text x="65" y="27" fill="#38BDF8" fontSize="10" fontWeight="700" textAnchor="middle">OHM</text>
            <text x="36" y="57" fill="#E2E8F0" fontSize="12" fontWeight="700" textAnchor="middle">R =</text>
            <Frac x={74} y={53} num="V" den="I" color="#38BDF8" width={26} />
            <text x="65" y="83" fill="#CBD5E1" fontSize="9.5" textAnchor="middle">V = I × R</text>

            <rect x="126" y="10" width="106" height="82" rx="8" fill="#111C33" stroke="#10B981" strokeWidth="1.6" />
            <text x="179" y="27" fill="#10B981" fontSize="10" fontWeight="700" textAnchor="middle">CURRENT</text>
            <text x="150" y="57" fill="#E2E8F0" fontSize="12" fontWeight="700" textAnchor="middle">I =</text>
            <Frac x={188} y={53} num="Q" den="t" color="#10B981" width={26} />
            <text x="179" y="83" fill="#CBD5E1" fontSize="9.5" textAnchor="middle">Q = I × t</text>

            <rect x="240" y="10" width="106" height="82" rx="8" fill="#111C33" stroke="#F59E0B" strokeWidth="1.6" />
            <text x="293" y="27" fill="#F59E0B" fontSize="10" fontWeight="700" textAnchor="middle">VOLTAGE</text>
            <text x="264" y="57" fill="#E2E8F0" fontSize="12" fontWeight="700" textAnchor="middle">V =</text>
            <Frac x={302} y={53} num="W" den="Q" color="#F59E0B" width={26} />
            <text x="293" y="83" fill="#CBD5E1" fontSize="9.5" textAnchor="middle">W = V × Q</text>

            <Box x={12} y={104} w={334} h={100} stroke="#EF4444" title="SI CONVERSIONS THAT SAVE 0.5 MARKS" line1="Minutes → Seconds: × 60   |   Watts → kW: ÷ 1000" line2="Every answer MUST end with: A · V · Ω · C · J · W · kWh" />
          </svg>
        );

      case 'T04':
        return (
          <svg viewBox="0 0 358 216" className="w-full h-auto block" role="img" aria-label="Series vs parallel fraction flip rescue whiteboard">
            <rect width="358" height="216" fill="#0B1221" rx="8" />
            <Box x={12} y={10} w={164} h={84} stroke="#38BDF8" title="SERIES (1 PATH)" line1="Add directly: Rₜ = R₁ + R₂" line2="Example: 6 + 6 = 12 Ω" />
            <Box x={182} y={10} w={164} h={84} stroke="#10B981" title="PARALLEL (BRANCHES)" line1="Add reciprocals, THEN FLIP!" line2="6 Ω || 6 Ω → 6 / 2 = 3 Ω" />
            <Box x={12} y={106} w={334} h={98} stroke="#F59E0B" title="3-SECOND SANITY CHECK" line1="Parallel Rₜ MUST be SMALLER than the smallest branch!" line2="Equal branches shortcut: Rₜ = R ÷ n (three 6 Ω → 2 Ω)" />
          </svg>
        );

      case 'T05':
        return (
          <svg viewBox="0 0 358 216" className="w-full h-auto block" role="img" aria-label="Punnett square 3-step method rescue whiteboard">
            <rect width="358" height="216" fill="#0B1221" rx="8" />
            <Box x={12} y={10} w={334} h={56} stroke="#38BDF8" title="STEP 1: IDENTIFY PARENTS (P)" line1="Pure Dominant = TT  ·  Hybrid = Tt  ·  Recessive = tt" />
            <Box x={12} y={76} w={334} h={56} stroke="#10B981" title="STEP 2: SPLIT INTO GAMETES (G)" line1="Each gamete carries ONLY ONE allele per trait (T or t)" />
            <Box x={12} y={142} w={334} h={62} stroke="#F59E0B" title="STEP 3: COMBINE & COUNT (CAPITAL FIRST!)" line1="Write Tt (never tT) · Each of 4 boxes = 25% of offspring" />
          </svg>
        );

      case 'T06':
        return (
          <svg viewBox="0 0 358 216" className="w-full h-auto block" role="img" aria-label="S-curve and half-life graph reading rescue whiteboard">
            <rect width="358" height="216" fill="#0B1221" rx="8" />
            <Box x={12} y={10} w={164} h={84} stroke="#38BDF8" title="SLOPE READING" line1="Flat line = Constant (0 rate)" line2="Steep line = Fast change" />
            <Box x={182} y={10} w={164} h={84} stroke="#10B981" title="HALF-LIFE HALVING" line1="100% → 50% → 25% → 12.5%" line2="Count arrows = # half-lives" />
            <Box x={12} y={106} w={334} h={98} stroke="#F59E0B" title="EXAM FORMULA: AGE = n × T½" line1="Example: 25% left = 2 half-lives → 2 × 5730 = 11,460 yrs" line2="S-curve flat top = Carrying Capacity (Births ≈ Deaths)" />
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
