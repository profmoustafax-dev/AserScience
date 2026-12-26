import React from 'react';
import { WhiteboardFrame } from './WhiteboardFrame';

interface QuestionDiagramProps {
  diagramKey: string;
  /** When true (active question / sealed exam), hides any answer-leaking annotations */
  hideAnswer?: boolean;
}

export const QuestionDiagram: React.FC<QuestionDiagramProps> = ({
  diagramKey,
  hideAnswer = true,
}) => {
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
              {/* Straight Line through (0,0), (2,8), (4,16) */}
              <line x1="68" y1="168" x2="292" y2="40" stroke="#38BDF8" strokeWidth="3" />
              {/* Dashed guide at (2 A, 8 V) */}
              <line x1="180" y1="104" x2="180" y2="168" stroke="#F59E0B" strokeWidth="1.2" strokeDasharray="4 3" />
              <line x1="68" y1="104" x2="180" y2="104" stroke="#F59E0B" strokeWidth="1.2" strokeDasharray="4 3" />
              <circle cx="124" cy="136" r="3.5" fill="#38BDF8" />
              <circle cx="180" cy="104" r="4.5" fill="#10B981" stroke="#0B1221" strokeWidth="1.5" />
              <circle cx="236" cy="72" r="3.5" fill="#38BDF8" />
              <circle cx="292" cy="40" r="4.5" fill="#10B981" stroke="#0B1221" strokeWidth="1.5" />
              <rect x="190" y="108" width="84" height="22" rx="6" fill="#1E293B" stroke="#10B981" strokeWidth="1" />
              <text x="232" y="123" fill="#10B981" fontSize="10" fontWeight="700" textAnchor="middle">
                (2 A, 8 V)
              </text>
              <rect x="242" y="50" width="90" height="22" rx="6" fill="#1E293B" stroke="#10B981" strokeWidth="1" />
              <text x="287" y="65" fill="#10B981" fontSize="10" fontWeight="700" textAnchor="middle">
                (4 A, 16 V)
              </text>
            </svg>
          ),
        };

      case 'ammeter_circuit':
      case 'ammeter_circuit_m11': {
        // P-S07-3 asks about device (X) with a light bulb & battery (NO A/V leak!)
        // M11-Q13 shows a single circled device labeled (A) in series with battery, switch & lamp (NO V leak!)
        const deviceSymbol = diagramKey === 'ammeter_circuit_m11' ? 'A' : 'X';
        const deviceCaption = diagramKey === 'ammeter_circuit_m11' ? 'Circled Device' : 'Device (X)';
        return {
          title:
            diagramKey === 'ammeter_circuit_m11'
              ? 'Electric Circuit Diagram'
              : 'Electric Circuit — Device (X)',
          svg: (
            <svg viewBox="0 0 358 210" className="w-full h-auto block" role="img" aria-label="Single-loop electric circuit with battery, closed switch, light bulb, and circled measuring device">
              <rect x="0" y="0" width="358" height="210" fill="#0B1221" rx="8" />
              {/* Main single series loop */}
              <rect x="52" y="54" width="254" height="110" fill="none" stroke="#38BDF8" strokeWidth="2.5" rx="6" />

              {/* Battery on left wire */}
              <rect x="38" y="90" width="28" height="38" fill="#0B1221" />
              <line x1="40" y1="100" x2="64" y2="100" stroke="#10B981" strokeWidth="3" />
              <line x1="46" y1="110" x2="58" y2="110" stroke="#F59E0B" strokeWidth="2.2" />
              <line x1="40" y1="120" x2="64" y2="120" stroke="#10B981" strokeWidth="3" />
              <text x="26" y="104" fill="#10B981" fontSize="12" fontWeight="700" textAnchor="middle">+</text>
              <text x="26" y="124" fill="#F59E0B" fontSize="12" fontWeight="700" textAnchor="middle">−</text>
              <text x="26" y="144" fill="#CBD5E1" fontSize="9.5" textAnchor="middle">Battery</text>

              {/* Circled Device (X or A) on top-left in series */}
              <circle cx="132" cy="54" r="19" fill="#0F172A" stroke="#38BDF8" strokeWidth="2.4" />
              <text x="132" y="59" fill="#38BDF8" fontSize="14" fontWeight="700" textAnchor="middle">
                {deviceSymbol}
              </text>
              <text x="132" y="26" fill="#CBD5E1" fontSize="10" fontWeight="600" textAnchor="middle">
                {deviceCaption}
              </text>

              {/* Light Bulb (Lamp) on top-right in series */}
              <circle cx="236" cy="54" r="17" fill="#0F172A" stroke="#F59E0B" strokeWidth="2.2" />
              <line x1="224" y1="42" x2="248" y2="66" stroke="#F59E0B" strokeWidth="2" />
              <line x1="248" y1="42" x2="224" y2="66" stroke="#F59E0B" strokeWidth="2" />
              <text x="236" y="26" fill="#FCD34D" fontSize="10" fontWeight="600" textAnchor="middle">
                Light Bulb (Lamp)
              </text>

              {/* Closed Switch on bottom wire */}
              <rect x="148" y="154" width="62" height="20" fill="#0B1221" />
              <circle cx="152" cy="164" r="3.5" fill="#E2E8F0" />
              <circle cx="206" cy="164" r="3.5" fill="#E2E8F0" />
              <line x1="154" y1="164" x2="204" y2="164" stroke="#10B981" strokeWidth="2.5" />
              <text x="179" y="190" fill="#94A3B8" fontSize="10" textAnchor="middle">
                Closed Switch (K)
              </text>
            </svg>
          ),
        };
      }

      case 'three_parallel_resistors':
        // Official MOE Model 1 Q13: Two 3V cells in series (= 6V), Ammeter reads 2 A, 3 identical resistors R in parallel (answer R = 9 Ω)
        return {
          title: 'Circuit — Three Identical Parallel Resistors',
          svg: (
            <svg viewBox="0 0 358 220" className="w-full h-auto block" role="img" aria-label="Two 3 volt cells in series with a 2 ampere ammeter and three identical resistors R in parallel">
              <rect x="0" y="0" width="358" height="220" fill="#0B1221" rx="8" />
              {/* Parallel branch rails */}
              <line x1="88" y1="34" x2="88" y2="122" stroke="#38BDF8" strokeWidth="2.4" />
              <line x1="270" y1="34" x2="270" y2="122" stroke="#38BDF8" strokeWidth="2.4" />
              {/* 3 Identical Resistor Branches (NO answer leak!) */}
              {[34, 78, 122].map((y, idx) => (
                <g key={y}>
                  <line x1="88" y1={y} x2="270" y2={y} stroke="#38BDF8" strokeWidth="2" />
                  <rect x="139" y={y - 12} width="80" height="24" rx="5" fill="#1E293B" stroke="#10B981" strokeWidth="1.8" />
                  <text x="179" y={y + 4} fill="#E2E8F0" fontSize="11" fontWeight="700" textAnchor="middle">
                    R{idx === 0 ? '₁' : idx === 1 ? '₂' : '₃'} = R
                  </text>
                </g>
              ))}
              <circle cx="88" cy="78" r="3.5" fill="#F59E0B" />
              <circle cx="270" cy="78" r="3.5" fill="#F59E0B" />

              {/* Bottom return loop with Battery (two 3V cells in series) + Ammeter (2 A) */}
              <path d="M 88 78 L 44 78 L 44 176 L 314 176 L 314 78 L 270 78" fill="none" stroke="#38BDF8" strokeWidth="2.4" />

              {/* Two 3 V cells in series on bottom-left */}
              <rect x="92" y="160" width="84" height="32" rx="6" fill="#1E293B" stroke="#10B981" strokeWidth="1.8" />
              <text x="134" y="180" fill="#10B981" fontSize="10.5" fontWeight="700" textAnchor="middle">
                3 V + 3 V
              </text>
              <text x="134" y="206" fill="#94A3B8" fontSize="9.5" textAnchor="middle">
                2 cells in series
              </text>

              {/* Series Ammeter reading 2 A on bottom-right */}
              <circle cx="238" cy="176" r="17" fill="#0F172A" stroke="#F59E0B" strokeWidth="2.2" />
              <text x="238" y="180" fill="#F59E0B" fontSize="11" fontWeight="700" textAnchor="middle">
                A
              </text>
              <text x="238" y="206" fill="#FCD34D" fontSize="9.8" fontWeight="700" textAnchor="middle">
                I = 2 A
              </text>
            </svg>
          ),
        };

      case 'electromagnet_nail':
        return {
          title: 'Electromagnet — Coil Around Iron Nail',
          svg: (
            <svg viewBox="0 0 358 205" className="w-full h-auto block" role="img" aria-label="Insulated copper coil wound around an iron nail connected to a battery attracting paper clips">
              <rect x="0" y="0" width="358" height="205" fill="#0B1221" rx="8" />
              {/* Iron Nail */}
              <rect x="74" y="64" width="186" height="26" rx="5" fill="#334155" stroke="#94A3B8" strokeWidth="2" />
              <polygon points="260,64 282,77 260,90" fill="#475569" stroke="#94A3B8" strokeWidth="1.8" />
              <text x="167" y="81" fill="#F8FAFC" fontSize="10.5" fontWeight="700" textAnchor="middle">Iron Nail</text>
              {/* Insulated Copper Coil Windings */}
              {[94, 114, 134, 154, 174, 194, 214, 234].map((x) => (
                <path
                  key={x}
                  d={`M ${x} 58 C ${x + 5} 52, ${x + 11} 52, ${x + 11} 96`}
                  fill="none"
                  stroke="#F59E0B"
                  strokeWidth="2.5"
                />
              ))}
              {/* Leads to Battery */}
              <path d="M 94 58 L 94 146 L 148 146" fill="none" stroke="#38BDF8" strokeWidth="2.2" />
              <path d="M 245 96 L 245 146 L 204 146" fill="none" stroke="#38BDF8" strokeWidth="2.2" />
              {/* Battery */}
              <rect x="148" y="132" width="56" height="28" rx="6" fill="#1E293B" stroke="#10B981" strokeWidth="1.8" />
              <text x="176" y="150" fill="#10B981" fontSize="10.5" fontWeight="700" textAnchor="middle">Battery</text>
              {/* Attracted paper clips near nail tip */}
              <rect x="288" y="68" width="18" height="7" rx="3.5" fill="none" stroke="#38BDF8" strokeWidth="1.8" />
              <rect x="296" y="80" width="18" height="7" rx="3.5" fill="none" stroke="#38BDF8" strokeWidth="1.8" />
              <rect x="286" y="92" width="18" height="7" rx="3.5" fill="none" stroke="#38BDF8" strokeWidth="1.8" />
              <text x="305" y="114" fill="#94A3B8" fontSize="9.2" textAnchor="middle">Paper clips</text>

              <text x="179" y="34" fill="#FCD34D" fontSize="10.5" fontWeight="600" textAnchor="middle">
                Insulated Copper Wire Coiled Around Iron Nail
              </text>
              <text x="179" y="186" fill="#94A3B8" fontSize="10" textAnchor="middle">
                Experimental setup: closed circuit with DC battery
              </text>
            </svg>
          ),
        };

      case 'chromosome_dna':
        return {
          title: 'Genetic Material Diagram',
          svg: (
            <svg viewBox="0 0 358 205" className="w-full h-auto block" role="img" aria-label="Chromosome with centromere unwinding into DNA double helix with a gene bracket">
              <rect x="0" y="0" width="358" height="205" fill="#0B1221" rx="8" />
              {/* X-shaped Chromosome */}
              <path d="M 54 38 C 66 72, 74 88, 84 102 C 74 116, 66 132, 54 166" fill="none" stroke="#38BDF8" strokeWidth="14" strokeLinecap="round" />
              <path d="M 114 38 C 102 72, 94 88, 84 102 C 94 116, 102 132, 114 166" fill="none" stroke="#38BDF8" strokeWidth="14" strokeLinecap="round" />
              <circle cx="84" cy="102" r="9" fill="#F59E0B" stroke="#0B1221" strokeWidth="2" />
              <text x="84" y="190" fill="#E2E8F0" fontSize="10.5" fontWeight="600" textAnchor="middle">Chromosome</text>
              <text x="84" y="24" fill="#FCD34D" fontSize="10" textAnchor="middle">Centromere</text>

              {/* Arrow to Double Helix */}
              <line x1="130" y1="102" x2="174" y2="102" stroke="#10B981" strokeWidth="2" />
              <polygon points="178,102 170,97 170,107" fill="#10B981" />

              {/* DNA Double Helix */}
              <path d="M 192 52 Q 214 78, 236 52 T 280 52 T 324 52" fill="none" stroke="#10B981" strokeWidth="3" />
              <path d="M 192 84 Q 214 58, 236 84 T 280 84 T 324 84" fill="none" stroke="#38BDF8" strokeWidth="3" />
              {[202, 224, 246, 268, 290, 312].map((x) => (
                <line key={x} x1={x} y1="60" x2={x} y2="76" stroke="#F59E0B" strokeWidth="2" />
              ))}
              <text x="258" y="36" fill="#38BDF8" fontSize="10.5" fontWeight="700" textAnchor="middle">DNA</text>

              {/* Gene Bracket */}
              <path d="M 234 98 L 234 106 L 284 106 L 284 98" fill="none" stroke="#F59E0B" strokeWidth="1.8" />
              <text x="259" y="122" fill="#FCD34D" fontSize="10.5" fontWeight="700" textAnchor="middle">
                {hideAnswer ? 'Gene' : 'Gene (DNA Segment)'}
              </text>

              <rect x="190" y="140" width="144" height="40" rx="8" fill="#1E293B" stroke="#10B981" strokeWidth="1.4" />
              <text x="262" y="157" fill="#E2E8F0" fontSize="10" fontWeight="700" textAnchor="middle">Cell → Nucleus</text>
              <text x="262" y="172" fill="#10B981" fontSize="10" fontWeight="600" textAnchor="middle">
                {hideAnswer ? 'Chromosome → DNA' : 'DNA + Protein'}
              </text>
            </svg>
          ),
        };

      case 'population_curve':
      case 'population_curve_zo': {
        const isZO = diagramKey === 'population_curve_zo';
        return {
          title: 'Rabbit Population Growth Curve',
          svg: (
            <svg viewBox="0 0 358 215" className="w-full h-auto block" role="img" aria-label="S-shaped population growth curve with labeled points X, Y, Z, and O">
              <rect x="0" y="0" width="358" height="215" fill="#0B1221" rx="8" />
              {/* Axes */}
              <line x1="56" y1="172" x2="330" y2="172" stroke="#94A3B8" strokeWidth="2" />
              <line x1="56" y1="172" x2="56" y2="24" stroke="#94A3B8" strokeWidth="2" />
              <polygon points="330,172 322,168 322,176" fill="#94A3B8" />
              <polygon points="56,24 52,32 60,32" fill="#94A3B8" />
              <text x="194" y="198" fill="#E2E8F0" fontSize="11" fontWeight="600" textAnchor="middle">Time</text>
              <text x="22" y="100" fill="#E2E8F0" fontSize="10.5" fontWeight="600" textAnchor="middle" transform="rotate(-90 22 100)">
                Population Size
              </text>

              {/* Carrying Capacity Dashed Line */}
              <line x1="56" y1="54" x2="322" y2="54" stroke="#10B981" strokeWidth="1.4" strokeDasharray="5 4" />
              {!isZO && (
                <text x="134" y="45" fill="#10B981" fontSize="9.8" fontWeight="600" textAnchor="middle">
                  Carrying Capacity
                </text>
              )}

              {/* S-Curve passing smoothly through X(96,158), Y(178,86), Z(248,54), O(314,54) */}
              <path
                d="M 60 166 C 78 165, 86 162, 96 158 C 128 145, 152 114, 178 86 C 202 62, 224 54, 248 54 L 314 54"
                fill="none"
                stroke="#38BDF8"
                strokeWidth="3.2"
              />

              {/* Distinct Stage Boundary Points: X, Y, Z, (and O for Model 12 Q14) */}
              <circle cx="96" cy="158" r="4.5" fill="#F59E0B" />
              <text x="96" y="146" fill="#FCD34D" fontSize="11.5" fontWeight="700" textAnchor="middle">X</text>

              <circle cx="178" cy="86" r="4.5" fill="#38BDF8" />
              <text x="166" y="78" fill="#38BDF8" fontSize="11.5" fontWeight="700" textAnchor="middle">Y</text>

              <circle cx="248" cy="54" r="4.5" fill="#10B981" />
              <text x="248" y="42" fill="#10B981" fontSize="11.5" fontWeight="700" textAnchor="middle">Z</text>

              {isZO && (
                <>
                  <circle cx="314" cy="54" r="4.5" fill="#10B981" />
                  <text x="314" y="42" fill="#10B981" fontSize="11.5" fontWeight="700" textAnchor="middle">O</text>
                </>
              )}
            </svg>
          ),
        };
      }

      case 'three_wires_m11':
        // Official MOE Model 11 Q12:
        // R1 = medium length L, thin (height 12)
        // R2 = same medium length L, thick (height 28) -> R2 < R1
        // R3 = longer length 2L, same thinness as R1 (height 12) -> R3 > R1
        // Exact visual & physical order: R3 > R1 > R2
        return {
          title: 'Three Wires of the Same Metal (Constant Temp)',
          svg: (
            <svg viewBox="0 0 358 206" className="w-full h-auto block" role="img" aria-label="Three wires of the same metal: R1 medium length thin, R2 same medium length thick, R3 long thin">
              <rect x="0" y="0" width="358" height="206" fill="#0B1221" rx="8" />
              {/* Vertical dashed length alignment guide at L (x = 186) */}
              <line x1="56" y1="22" x2="56" y2="176" stroke="#334155" strokeWidth="1" strokeDasharray="3 3" />
              <line x1="186" y1="22" x2="186" y2="176" stroke="#334155" strokeWidth="1" strokeDasharray="3 3" />
              <text x="121" y="18" fill="#94A3B8" fontSize="9.5" textAnchor="middle">Length L</text>

              {/* Wire R1: Medium length (130px), Thin (12px) */}
              <text x="28" y="54" fill="#38BDF8" fontSize="12" fontWeight="700" textAnchor="middle">R₁</text>
              <rect x="56" y="44" width="130" height="12" rx="6" fill="#1E293B" stroke="#38BDF8" strokeWidth="2" />
              <text x="266" y="54" fill="#CBD5E1" fontSize="10" textAnchor="middle">Length L · Thin</text>

              {/* Wire R2: Same medium length (130px), Thick (28px) */}
              <text x="28" y="106" fill="#10B981" fontSize="12" fontWeight="700" textAnchor="middle">R₂</text>
              <rect x="56" y="88" width="130" height="28" rx="10" fill="#1E293B" stroke="#10B981" strokeWidth="2" />
              <text x="266" y="106" fill="#CBD5E1" fontSize="10" textAnchor="middle">Length L · Thick</text>

              {/* Wire R3: Long (220px), Thin (12px — same thickness as R1) */}
              <text x="28" y="156" fill="#F59E0B" fontSize="12" fontWeight="700" textAnchor="middle">R₃</text>
              <rect x="56" y="146" width="220" height="12" rx="6" fill="#1E293B" stroke="#F59E0B" strokeWidth="2" />
              <text x="166" y="178" fill="#FCD34D" fontSize="10" fontWeight="600" textAnchor="middle">
                Longer length (2L) · Same thinness as R₁
              </text>
            </svg>
          ),
        };

      case 'wire_magnetic_force':
        // Official MOE Model 12 Q13: Straight wire resting on two copper rods between N & S poles with battery & switch.
        // ZERO "Motion" arrow leak when hideAnswer is true!
        return {
          title: 'Straight Wire Between Magnetic Poles',
          svg: (
            <svg viewBox="0 0 358 205" className="w-full h-auto block" role="img" aria-label="Straight wire resting on two copper rods between north and south magnet poles connected to a battery and switch">
              <rect x="0" y="0" width="358" height="205" fill="#0B1221" rx="8" />
              {/* U-Magnet N & S poles */}
              <rect x="116" y="24" width="126" height="24" rx="5" fill="#1E3A8A" stroke="#38BDF8" strokeWidth="1.8" />
              <text x="179" y="40" fill="#E0F2FE" fontSize="11" fontWeight="700" textAnchor="middle">North Pole (N)</text>
              <rect x="116" y="144" width="126" height="24" rx="5" fill="#7F1D1D" stroke="#EF4444" strokeWidth="1.8" />
              <text x="179" y="160" fill="#FEE2E2" fontSize="11" fontWeight="700" textAnchor="middle">South Pole (S)</text>

              {/* Magnetic field lines */}
              {[136, 164, 194, 222].map((x) => (
                <line key={x} x1={x} y1="50" x2={x} y2="142" stroke="#475569" strokeWidth="1.2" strokeDasharray="4 3" />
              ))}

              {/* Two copper rods & resting straight wire */}
              <line x1="60" y1="80" x2="306" y2="80" stroke="#94A3B8" strokeWidth="2.2" />
              <line x1="60" y1="114" x2="306" y2="114" stroke="#94A3B8" strokeWidth="2.2" />
              <line x1="179" y1="70" x2="179" y2="124" stroke="#F59E0B" strokeWidth="5" strokeLinecap="round" />
              <text x="278" y="72" fill="#94A3B8" fontSize="9.5" textAnchor="middle">Copper rods</text>

              {/* Only show motion arrow AFTER submission / gold review (NEVER in exam or before checking) */}
              {!hideAnswer && (
                <g>
                  <line x1="192" y1="97" x2="254" y2="97" stroke="#10B981" strokeWidth="2.6" />
                  <polygon points="260,97 250,91 250,103" fill="#10B981" />
                  <text x="286" y="101" fill="#10B981" fontSize="10.5" fontWeight="700" textAnchor="middle">Moves</text>
                </g>
              )}

              {/* Battery & Switch on left */}
              <rect x="14" y="76" width="46" height="42" rx="6" fill="#1E293B" stroke="#38BDF8" strokeWidth="1.6" />
              <text x="37" y="94" fill="#38BDF8" fontSize="9.5" fontWeight="700" textAnchor="middle">Battery</text>
              <text x="37" y="109" fill="#FCD34D" fontSize="9" fontWeight="600" textAnchor="middle">+ Switch</text>

              <text x="179" y="190" fill="#94A3B8" fontSize="9.8" textAnchor="middle">
                Straight wire resting freely on two copper rods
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
