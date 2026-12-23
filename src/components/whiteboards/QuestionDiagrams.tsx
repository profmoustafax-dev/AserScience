import React from 'react';
import { WhiteboardFrame } from './WhiteboardFrame';

interface QuestionDiagramProps {
  diagramKey: string;
}

export const QuestionDiagram: React.FC<QuestionDiagramProps> = ({ diagramKey }) => {
  const renderSvg = () => {
    switch (diagramKey) {
      case 'ohm_graph':
        return {
          title: 'V – I Graph (Ohm’s Law)',
          svg: (
            <svg viewBox="0 0 358 210" className="w-full h-auto block" role="img" aria-label="V against I straight line graph passing through origin">
              <rect x="0" y="0" width="358" height="210" fill="#0B1221" rx="8" />
              {/* Grid lines */}
              {[1, 2, 3, 4].map((i) => (
                <g key={i}>
                  <line x1={68 + i * 56} y1="28" x2={68 + i * 56} y2="168" stroke="#1E293B" strokeWidth="1" />
                  <line x1="68" y1={168 - i * 32} x2="310" y2={168 - i * 32} stroke="#1E293B" strokeWidth="1" />
                </g>
              ))}
              {/* Axes */}
              <line x1="68" y1="168" x2="320" y2="168" stroke="#94A3B8" strokeWidth="2" />
              <line x1="68" y1="168" x2="68" y2="20" stroke="#94A3B8" strokeWidth="2" />
              <polygon points="320,168 312,164 312,172" fill="#94A3B8" />
              <polygon points="68,20 64,28 72,28" fill="#94A3B8" />
              {/* Labels */}
              <text x="200" y="198" fill="#E2E8F0" fontSize="11" fontWeight="600" textAnchor="middle">
                Current Intensity I (A)
              </text>
              <text x="24" y="96" fill="#E2E8F0" fontSize="11" fontWeight="600" textAnchor="middle" transform="rotate(-90 24 96)">
                Voltage V (V)
              </text>
              {/* Tick values */}
              <text x="64" y="182" fill="#94A3B8" fontSize="10" textAnchor="end">0</text>
              {[1, 2, 3, 4].map((i) => (
                <g key={`t-${i}`}>
                  <text x={68 + i * 56} y="182" fill="#94A3B8" fontSize="10" textAnchor="middle">{i}</text>
                  <text x="60" y={172 - i * 32} fill="#94A3B8" fontSize="10" textAnchor="end">{i * 4}</text>
                </g>
              ))}
              {/* Straight Line through (0,0) and (4,16) */}
              <line x1="68" y1="168" x2="292" y2="40" stroke="#38BDF8" strokeWidth="3" />
              {/* Dashed guide at (3, 12) */}
              <line x1="236" y1="72" x2="236" y2="168" stroke="#F59E0B" strokeWidth="1.2" strokeDasharray="4 3" />
              <line x1="68" y1="72" x2="236" y2="72" stroke="#F59E0B" strokeWidth="1.2" strokeDasharray="4 3" />
              <circle cx="236" cy="72" r="4.5" fill="#10B981" stroke="#0B1221" strokeWidth="1.5" />
              <circle cx="124" cy="136" r="3.5" fill="#38BDF8" />
              <circle cx="180" cy="104" r="3.5" fill="#38BDF8" />
              <circle cx="292" cy="40" r="3.5" fill="#38BDF8" />
              <rect x="246" y="76" width="94" height="24" rx="6" fill="#1E293B" stroke="#10B981" strokeWidth="1" />
              <text x="293" y="92" fill="#10B981" fontSize="10.5" fontWeight="700" textAnchor="middle">
                (3 A, 12 V)
              </text>
            </svg>
          ),
        };

      case 'ammeter_circuit':
        return {
          title: 'Circuit Diagram — Ammeter & Voltmeter',
          svg: (
            <svg viewBox="0 0 358 210" className="w-full h-auto block" role="img" aria-label="Electric circuit with battery, switch, series ammeter, resistor, and parallel voltmeter">
              <rect x="0" y="0" width="358" height="210" fill="#0B1221" rx="8" />
              {/* Main loop */}
              <rect x="44" y="54" width="270" height="114" fill="none" stroke="#38BDF8" strokeWidth="2.5" rx="6" />
              {/* Battery on left wire */}
              <rect x="30" y="92" width="28" height="36" fill="#0B1221" />
              <line x1="34" y1="102" x2="54" y2="102" stroke="#10B981" strokeWidth="3" />
              <line x1="39" y1="112" x2="49" y2="112" stroke="#F59E0B" strokeWidth="2" />
              <line x1="34" y1="120" x2="54" y2="120" stroke="#10B981" strokeWidth="3" />
              <text x="22" y="106" fill="#10B981" fontSize="11" fontWeight="700" textAnchor="middle">+</text>
              <text x="22" y="126" fill="#F59E0B" fontSize="11" fontWeight="700" textAnchor="middle">−</text>
              <text x="24" y="146" fill="#CBD5E1" fontSize="9.5" textAnchor="middle">12 V</text>

              {/* Series Ammeter (A) on top-left */}
              <circle cx="112" cy="54" r="18" fill="#0F172A" stroke="#38BDF8" strokeWidth="2.2" />
              <text x="112" y="58" fill="#38BDF8" fontSize="13" fontWeight="700" textAnchor="middle">A</text>
              <text x="112" y="28" fill="#94A3B8" fontSize="10" textAnchor="middle">Device (1) · Series</text>

              {/* Resistor R on top-right */}
              <rect x="182" y="42" width="76" height="24" rx="5" fill="#1E293B" stroke="#10B981" strokeWidth="2" />
              <text x="220" y="58" fill="#E2E8F0" fontSize="11" fontWeight="700" textAnchor="middle">R = 6 Ω</text>

              {/* Parallel Voltmeter (V) across R */}
              <line x1="170" y1="54" x2="170" y2="114" stroke="#F59E0B" strokeWidth="2" />
              <line x1="270" y1="54" x2="270" y2="114" stroke="#F59E0B" strokeWidth="2" />
              <line x1="170" y1="114" x2="270" y2="114" stroke="#F59E0B" strokeWidth="2" />
              <circle cx="220" cy="114" r="18" fill="#0F172A" stroke="#F59E0B" strokeWidth="2.2" />
              <text x="220" y="119" fill="#F59E0B" fontSize="13" fontWeight="700" textAnchor="middle">V</text>
              <text x="220" y="144" fill="#FCD34D" fontSize="10" textAnchor="middle">Device (2) · Parallel</text>

              {/* Switch on bottom wire */}
              <rect x="132" y="158" width="54" height="20" fill="#0B1221" />
              <circle cx="136" cy="168" r="3.5" fill="#E2E8F0" />
              <circle cx="182" cy="168" r="3.5" fill="#E2E8F0" />
              <line x1="138" y1="168" x2="180" y2="168" stroke="#10B981" strokeWidth="2.5" />
              <text x="159" y="192" fill="#94A3B8" fontSize="10" textAnchor="middle">Closed Switch (K)</text>
            </svg>
          ),
        };

      case 'three_parallel_resistors':
        return {
          title: 'Three Parallel Branches (6 Ω each)',
          svg: (
            <svg viewBox="0 0 358 205" className="w-full h-auto block" role="img" aria-label="Three 6 ohm resistors connected in parallel">
              <rect x="0" y="0" width="358" height="205" fill="#0B1221" rx="8" />
              {/* Left & Right rails */}
              <line x1="36" y1="102" x2="86" y2="102" stroke="#38BDF8" strokeWidth="2.5" />
              <line x1="272" y1="102" x2="322" y2="102" stroke="#38BDF8" strokeWidth="2.5" />
              <line x1="86" y1="42" x2="86" y2="162" stroke="#38BDF8" strokeWidth="2.5" />
              <line x1="272" y1="42" x2="272" y2="162" stroke="#38BDF8" strokeWidth="2.5" />
              {/* 3 Branches */}
              {[42, 102, 162].map((y, idx) => (
                <g key={y}>
                  <line x1="86" y1={y} x2="272" y2={y} stroke="#38BDF8" strokeWidth="2" />
                  <rect x="134" y={y - 14} width="90" height="28" rx="6" fill="#1E293B" stroke="#10B981" strokeWidth="2" />
                  <text x="179" y={y + 4} fill="#E2E8F0" fontSize="11.5" fontWeight="700" textAnchor="middle">
                    R{idx === 0 ? '₁' : idx === 1 ? '₂' : '₃'} = 6 Ω
                  </text>
                </g>
              ))}
              <circle cx="86" cy="102" r="4" fill="#F59E0B" />
              <circle cx="272" cy="102" r="4" fill="#F59E0B" />
              <text x="58" y="92" fill="#F59E0B" fontSize="10" fontWeight="700" textAnchor="middle">Iₜ</text>
              <text x="300" y="92" fill="#F59E0B" fontSize="10" fontWeight="700" textAnchor="middle">Iₜ</text>
              <text x="179" y="194" fill="#94A3B8" fontSize="10.5" textAnchor="middle">
                Equal parallel resistors: Rₜ is smaller than any single branch
              </text>
            </svg>
          ),
        };

      case 'electromagnet_nail':
        return {
          title: 'Electromagnet — Soft Iron Core & Coil',
          svg: (
            <svg viewBox="0 0 358 205" className="w-full h-auto block" role="img" aria-label="Insulated copper coil wound around a soft iron nail connected to a battery">
              <rect x="0" y="0" width="358" height="205" fill="#0B1221" rx="8" />
              {/* Soft Iron Core Bar */}
              <rect x="78" y="64" width="202" height="28" rx="6" fill="#334155" stroke="#94A3B8" strokeWidth="2" />
              <text x="179" y="82" fill="#F8FAFC" fontSize="11" fontWeight="700" textAnchor="middle">Soft Iron Core</text>
              {/* Insulated Copper Coil Windings */}
              {[98, 120, 142, 164, 186, 208, 230, 252].map((x) => (
                <path
                  key={x}
                  d={`M ${x} 58 C ${x + 6} 52, ${x + 12} 52, ${x + 12} 98`}
                  fill="none"
                  stroke="#F59E0B"
                  strokeWidth="2.6"
                />
              ))}
              {/* Leads to Battery */}
              <path d="M 98 58 L 98 144 L 154 144" fill="none" stroke="#38BDF8" strokeWidth="2.2" />
              <path d="M 264 98 L 264 144 L 204 144" fill="none" stroke="#38BDF8" strokeWidth="2.2" />
              {/* Battery */}
              <rect x="154" y="130" width="50" height="28" rx="6" fill="#1E293B" stroke="#10B981" strokeWidth="1.8" />
              <text x="179" y="148" fill="#10B981" fontSize="11" fontWeight="700" textAnchor="middle">DC Cell</text>
              {/* Pole labels */}
              <text x="54" y="82" fill="#38BDF8" fontSize="13" fontWeight="700" textAnchor="middle">N</text>
              <text x="304" y="82" fill="#EF4444" fontSize="13" fontWeight="700" textAnchor="middle">S</text>
              <text x="179" y="34" fill="#FCD34D" fontSize="10.5" fontWeight="600" textAnchor="middle">
                Insulated Copper Wire (N turns)
              </text>
              <text x="179" y="186" fill="#94A3B8" fontSize="10.5" textAnchor="middle">
                Strength increases with: (1) More turns N  (2) Higher current I
              </text>
            </svg>
          ),
        };

      case 'chromosome_dna':
        return {
          title: 'Chromosome Structure — DNA + Protein',
          svg: (
            <svg viewBox="0 0 358 205" className="w-full h-auto block" role="img" aria-label="Chromosome with two chromatids joined at centromere unwinding into DNA double helix">
              <rect x="0" y="0" width="358" height="205" fill="#0B1221" rx="8" />
              {/* X-shaped Chromosome */}
              <path d="M 54 38 C 66 72, 74 88, 84 102 C 74 116, 66 132, 54 166" fill="none" stroke="#38BDF8" strokeWidth="14" strokeLinecap="round" />
              <path d="M 114 38 C 102 72, 94 88, 84 102 C 94 116, 102 132, 114 166" fill="none" stroke="#38BDF8" strokeWidth="14" strokeLinecap="round" />
              <circle cx="84" cy="102" r="9" fill="#F59E0B" stroke="#0B1221" strokeWidth="2" />
              <text x="84" y="190" fill="#E2E8F0" fontSize="10.5" fontWeight="600" textAnchor="middle">Chromosome</text>
              <text x="84" y="24" fill="#FCD34D" fontSize="10" textAnchor="middle">2 Chromatids + Centromere</text>

              {/* Arrow to Double Helix */}
              <line x1="130" y1="102" x2="174" y2="102" stroke="#10B981" strokeWidth="2" />
              <polygon points="178,102 170,97 170,107" fill="#10B981" />

              {/* DNA Double Helix */}
              <path d="M 192 52 Q 214 78, 236 52 T 280 52 T 324 52" fill="none" stroke="#10B981" strokeWidth="3" />
              <path d="M 192 84 Q 214 58, 236 84 T 280 84 T 324 84" fill="none" stroke="#38BDF8" strokeWidth="3" />
              {[202, 224, 246, 268, 290, 312].map((x) => (
                <line key={x} x1={x} y1="60" x2={x} y2="76" stroke="#F59E0B" strokeWidth="2" />
              ))}
              {/* Gene Bracket */}
              <path d="M 234 98 L 234 106 L 284 106 L 284 98" fill="none" stroke="#F59E0B" strokeWidth="1.8" />
              <text x="259" y="122" fill="#FCD34D" fontSize="10.5" fontWeight="700" textAnchor="middle">Gene (DNA Segment)</text>
              <rect x="190" y="138" width="144" height="44" rx="8" fill="#1E293B" stroke="#10B981" strokeWidth="1.5" />
              <text x="262" y="156" fill="#E2E8F0" fontSize="10.5" fontWeight="700" textAnchor="middle">Chemical Composition</text>
              <text x="262" y="173" fill="#10B981" fontSize="10.5" fontWeight="600" textAnchor="middle">DNA + Protein</text>
            </svg>
          ),
        };

      case 'population_curve':
      case 'population_curve_zo': {
        const isZO = diagramKey === 'population_curve_zo';
        return {
          title: 'Population Growth S-Curve (Rabbits)',
          svg: (
            <svg viewBox="0 0 358 215" className="w-full h-auto block" role="img" aria-label="S-shaped population growth curve showing adaptation, exponential growth, deceleration, and carrying capacity">
              <rect x="0" y="0" width="358" height="215" fill="#0B1221" rx="8" />
              {/* Axes */}
              <line x1="56" y1="172" x2="330" y2="172" stroke="#94A3B8" strokeWidth="2" />
              <line x1="56" y1="172" x2="56" y2="24" stroke="#94A3B8" strokeWidth="2" />
              <text x="194" y="198" fill="#E2E8F0" fontSize="11" fontWeight="600" textAnchor="middle">Time</text>
              <text x="22" y="100" fill="#E2E8F0" fontSize="10.5" fontWeight="600" textAnchor="middle" transform="rotate(-90 22 100)">
                Population Size
              </text>
              {/* Carrying Capacity Dashed Line */}
              <line x1="56" y1="54" x2="322" y2="54" stroke="#10B981" strokeWidth="1.5" strokeDasharray="5 4" />
              <text x="132" y="46" fill="#10B981" fontSize="10" fontWeight="600" textAnchor="middle">
                Carrying Capacity (K)
              </text>
              {/* S-Curve */}
              <path
                d="M 62 166 C 95 164, 112 158, 134 134 C 162 102, 184 72, 224 58 C 254 53, 286 54, 316 54"
                fill="none"
                stroke="#38BDF8"
                strokeWidth="3.2"
              />
              {/* Stage Points */}
              <circle cx="96" cy="161" r="4.5" fill="#F59E0B" />
              <text x="96" y="150" fill="#FCD34D" fontSize="11" fontWeight="700" textAnchor="middle">X</text>

              <circle cx="154" cy="112" r="4.5" fill="#38BDF8" />
              <text x="136" y="106" fill="#38BDF8" fontSize="11" fontWeight="700" textAnchor="middle">XY</text>

              <circle cx="212" cy="63" r="4.5" fill="#EF4444" />
              <text x="196" y="56" fill="#FCA5A5" fontSize="11" fontWeight="700" textAnchor="middle">Y</text>

              <circle cx="268" cy="54" r="4.5" fill="#10B981" />
              <text x="268" y="42" fill="#10B981" fontSize="11" fontWeight="700" textAnchor="middle">Z</text>

              {isZO && (
                <>
                  <circle cx="314" cy="54" r="4.5" fill="#10B981" />
                  <text x="314" y="42" fill="#10B981" fontSize="11" fontWeight="700" textAnchor="middle">O</text>
                  <rect x="234" y="70" width="96" height="24" rx="6" fill="#1E293B" stroke="#10B981" strokeWidth="1" />
                  <text x="282" y="86" fill="#10B981" fontSize="10" fontWeight="700" textAnchor="middle">Stage Z → O</text>
                </>
              )}
            </svg>
          ),
        };
      }

      case 'three_wires_m11':
        return {
          title: 'Three Wires of Same Material (L & A)',
          svg: (
            <svg viewBox="0 0 358 200" className="w-full h-auto block" role="img" aria-label="Three copper wires with different lengths and cross-sectional areas">
              <rect x="0" y="0" width="358" height="200" fill="#0B1221" rx="8" />
              {/* Wire X: Short & Thick */}
              <text x="28" y="52" fill="#10B981" fontSize="12" fontWeight="700">X</text>
              <rect x="52" y="34" width="110" height="28" rx="14" fill="#1E293B" stroke="#10B981" strokeWidth="2" />
              <text x="242" y="52" fill="#CBD5E1" fontSize="10.5" textAnchor="middle">L = 1 m · Area = 2A</text>

              {/* Wire Y: Medium */}
              <text x="28" y="106" fill="#38BDF8" fontSize="12" fontWeight="700">Y</text>
              <rect x="52" y="92" width="150" height="18" rx="9" fill="#1E293B" stroke="#38BDF8" strokeWidth="2" />
              <text x="266" y="105" fill="#CBD5E1" fontSize="10.5" textAnchor="middle">L = 2 m · Area = A</text>

              {/* Wire Z: Long & Thin */}
              <text x="28" y="156" fill="#F59E0B" fontSize="12" fontWeight="700">Z</text>
              <rect x="52" y="147" width="210" height="10" rx="5" fill="#1E293B" stroke="#F59E0B" strokeWidth="2" />
              <text x="200" y="180" fill="#FCD34D" fontSize="10.5" fontWeight="600" textAnchor="middle">
                Wire Z: L = 3 m · Thin (Area = 0.5A)
              </text>
            </svg>
          ),
        };

      case 'wire_magnetic_force':
        return {
          title: 'Current-Carrying Wire in Magnetic Field',
          svg: (
            <svg viewBox="0 0 358 205" className="w-full h-auto block" role="img" aria-label="Wire resting on metallic rails inside a U-shaped magnet connected to a battery">
              <rect x="0" y="0" width="358" height="205" fill="#0B1221" rx="8" />
              {/* U-Magnet */}
              <rect x="116" y="28" width="126" height="24" rx="5" fill="#1E3A8A" stroke="#38BDF8" strokeWidth="1.8" />
              <text x="179" y="44" fill="#E0F2FE" fontSize="11.5" fontWeight="700" textAnchor="middle">North Pole (N)</text>
              <rect x="116" y="148" width="126" height="24" rx="5" fill="#7F1D1D" stroke="#EF4444" strokeWidth="1.8" />
              <text x="179" y="164" fill="#FEE2E2" fontSize="11.5" fontWeight="700" textAnchor="middle">South Pole (S)</text>
              {/* Magnetic field lines */}
              {[136, 164, 194, 222].map((x) => (
                <line key={x} x1={x} y1="54" x2={x} y2="144" stroke="#64748B" strokeWidth="1.3" strokeDasharray="4 3" />
              ))}
              {/* Rails & Wire */}
              <line x1="48" y1="84" x2="306" y2="84" stroke="#94A3B8" strokeWidth="2" />
              <line x1="48" y1="118" x2="306" y2="118" stroke="#94A3B8" strokeWidth="2" />
              <line x1="179" y1="74" x2="179" y2="128" stroke="#F59E0B" strokeWidth="5" strokeLinecap="round" />
              {/* Motion Arrow */}
              <line x1="194" y1="101" x2="262" y2="101" stroke="#10B981" strokeWidth="2.8" />
              <polygon points="268,101 258,95 258,107" fill="#10B981" />
              <text x="284" y="105" fill="#10B981" fontSize="11" fontWeight="700" textAnchor="middle">Motion</text>
              {/* Battery on left */}
              <rect x="16" y="84" width="44" height="34" rx="6" fill="#1E293B" stroke="#38BDF8" strokeWidth="1.6" />
              <text x="38" y="105" fill="#38BDF8" fontSize="10" fontWeight="700" textAnchor="middle">DC</text>
              <text x="179" y="192" fill="#94A3B8" fontSize="10" textAnchor="middle">
                Reversing current OR magnet poles reverses wire motion
              </text>
            </svg>
          ),
        };

      default:
        return null;
    }
  };

  const rendered = renderSvg();
  if (!rendered) return null;

  return (
    <WhiteboardFrame title={rendered.title} showLegend={false} compact>
      {rendered.svg}
    </WhiteboardFrame>
  );
};
