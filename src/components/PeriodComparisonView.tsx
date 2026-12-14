import React, { useRef, useState } from 'react';
import { MoveHorizontal, Info } from 'lucide-react';
import { estimateGlobalMeanTempC, interpolateClimateAtYear } from '../utils/climateMath';

const GLACIAL_OPTIONS = [
  { label: 'Last Glacial Maximum (21,000 BP)', yearBP: 21000 },
  { label: 'LGM Developing (26,000 BP)', yearBP: 26000 },
  { label: 'MIS 4 Ice Advance (65,000 BP)', yearBP: 65000 },
  { label: 'Late Glacial (15,000 BP)', yearBP: 15000 },
  { label: 'Younger Dryas (12,200 BP)', yearBP: 12200 },
];

const INTERGLACIAL_OPTIONS = [
  { label: 'Present Day (Modern Interglacial)', yearBP: 0 },
  { label: 'Late Holocene (4,000 BP)', yearBP: 4000 },
  { label: 'Early–Mid Holocene (8,000 BP)', yearBP: 8000 },
  { label: 'Beginning of Holocene (11,700 BP)', yearBP: 11700 },
  { label: 'Eemian Last Interglacial (125,000 BP)', yearBP: 125000 },
];

const BiomeSceneSVG: React.FC<{
  mode: 'glacial' | 'interglacial';
  yearBP: number;
}> = ({ mode, yearBP }) => {
  const climate = interpolateClimateAtYear(yearBP);
  const iceFactor = Math.max(0, Math.min(1, (climate.glacierCoveragePct - 10.2) / 20));
  const isCold = mode === 'glacial' || iceFactor > 0.45;

  return (
    <svg viewBox="0 0 800 380" className="w-full h-full select-none" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id={`sky-${mode}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={isCold ? '#0c2340' : '#0c4a6e'} />
          <stop offset="100%" stopColor={isCold ? '#93c5fd' : '#bae6fd'} />
        </linearGradient>
        <linearGradient id={`iceWall-${mode}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="65%" stopColor="#bae6fd" />
          <stop offset="100%" stopColor="#0284c7" />
        </linearGradient>
      </defs>

      {/* Sky */}
      <rect width="800" height="380" fill={`url(#sky-${mode})`} />

      {/* Distant Mountain Range */}
      <polygon
        points="0,240 120,120 240,210 380,95 510,195 650,110 800,220 800,380 0,380"
        fill={isCold ? '#475569' : '#334155'}
      />
      {/* Mountain Snow Caps */}
      <polygon
        points={isCold ? '120,120 185,170 60,175' : '120,120 155,148 88,150'}
        fill="#f1f5f9"
      />
      <polygon
        points={isCold ? '380,95 450,152 308,156' : '380,95 415,125 344,126'}
        fill="#f8fafc"
      />
      <polygon
        points={isCold ? '650,110 725,168 580,166' : '650,110 688,140 615,138'}
        fill="#f1f5f9"
      />

      {/* Continental Glacier Wall (Expands in Glacial, retreats to high cirque in Interglacial) */}
      {isCold ? (
        <path
          d={`M 0,215 Q 190,${170 - iceFactor * 25} 370,225 T 760,238 L 800,295 L 0,295 Z`}
          fill={`url(#iceWall-${mode})`}
        />
      ) : (
        <path
          d="M 290,175 Q 375,160 440,195 L 410,212 L 320,212 Z"
          fill={`url(#iceWall-${mode})`}
          opacity="0.9"
        />
      )}

      {/* Valley Ground: Tundra Steppe vs Lush Boreal Meadow */}
      <path
        d="M 0,275 Q 240,255 480,272 T 800,268 L 800,380 L 0,380 Z"
        fill={isCold ? '#78716c' : '#2e5e38'}
      />

      {/* Sea Level / Fjord Water on Right Foreground */}
      <path
        d={
          isCold
            ? 'M 540,320 Q 650,312 800,322 L 800,380 L 500,380 Z'
            : 'M 410,292 Q 590,282 800,292 L 800,380 L 380,380 Z'
        }
        fill={isCold ? '#7dd3fc' : '#0284c7'}
        opacity="0.88"
      />

      {/* Conifer Trees in Interglacial */}
      {!isCold && (
        <g fill="#14532d">
          {[70, 120, 165, 225, 280, 345].map((tx, idx) => (
            <g key={tx} transform={`translate(${tx}, ${262 + (idx % 2) * 8})`}>
              <polygon points="0,-32 -14,0 14,0" />
              <polygon points="0,-48 -10,-18 10,-18" />
            </g>
          ))}
        </g>
      )}

      {/* Representative Wildlife Silhouette */}
      {isCold ? (
        /* Woolly Mammoth silhouette on tundra */
        <g transform="translate(150, 290)" fill="#3b2f2f">
          <ellipse cx="32" cy="18" rx="26" ry="18" />
          <circle cx="56" cy="10" r="11" />
          <path d="M64,14 Q74,30 66,38" stroke="#3b2f2f" strokeWidth="5" fill="none" strokeLinecap="round" />
          <path d="M62,18 Q78,24 82,10" stroke="#fef3c7" strokeWidth="3" fill="none" strokeLinecap="round" />
          <rect x="14" y="28" width="7" height="18" rx="2" />
          <rect x="40" y="28" width="7" height="18" rx="2" />
        </g>
      ) : (
        /* Modern Deer / Caribou in woodland edge */
        <g transform="translate(190, 296)" fill="#5c4033">
          <ellipse cx="22" cy="14" rx="16" ry="9" />
          <rect x="34" y="2" width="5" height="14" />
          <circle cx="38" cy="2" r="5" />
          <rect x="10" y="20" width="4" height="14" />
          <rect x="28" y="20" width="4" height="14" />
        </g>
      )}
    </svg>
  );
};

export const PeriodComparisonView: React.FC = () => {
  const [leftYear, setLeftYear] = useState(21000);
  const [rightYear, setRightYear] = useState(0);
  const [dividerPct, setDividerPct] = useState(50);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef(false);

  const leftClimate = interpolateClimateAtYear(leftYear);
  const rightClimate = interpolateClimateAtYear(rightYear);

  const updateDividerFromClientX = (clientX: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setDividerPct(Math.max(8, Math.min(92, Math.round(pct))));
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display font-bold text-2xl sm:text-3xl text-slate-900 dark:text-white">
          Glacial vs. Interglacial Comparison
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
          Drag the split-screen divider to compare cold glacial maxima against warm interglacial intervals within the Quaternary Ice Age.
        </p>
      </div>

      {/* Period Selectors */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-xl border border-slate-200 dark:border-sky-400/20 bg-white dark:bg-[#0B172A] p-4 flex items-center justify-between gap-3">
          <div>
            <div className="text-xs font-mono text-sky-600 dark:text-sky-400">LEFT PANEL · GLACIAL PERIOD</div>
            <div className="font-display font-semibold text-base text-slate-900 dark:text-white mt-0.5">
              {leftClimate.periodName}
            </div>
          </div>
          <label className="sr-only" htmlFor="left-glacial-select">Select Glacial Period</label>
          <select
            id="left-glacial-select"
            value={leftYear}
            onChange={(e) => setLeftYear(Number(e.target.value))}
            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-xs font-medium"
          >
            {GLACIAL_OPTIONS.map((opt) => (
              <option key={opt.yearBP} value={opt.yearBP}>{opt.label}</option>
            ))}
          </select>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-sky-400/20 bg-white dark:bg-[#0B172A] p-4 flex items-center justify-between gap-3">
          <div>
            <div className="text-xs font-mono text-amber-600 dark:text-amber-400">RIGHT PANEL · INTERGLACIAL PERIOD</div>
            <div className="font-display font-semibold text-base text-slate-900 dark:text-white mt-0.5">
              {rightClimate.periodName}
            </div>
          </div>
          <label className="sr-only" htmlFor="right-interglacial-select">Select Interglacial Period</label>
          <select
            id="right-interglacial-select"
            value={rightYear}
            onChange={(e) => setRightYear(Number(e.target.value))}
            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-xs font-medium"
          >
            {INTERGLACIAL_OPTIONS.map((opt) => (
              <option key={opt.yearBP} value={opt.yearBP}>{opt.label}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Interactive Split-Screen Visual Comparator */}
      <div className="rounded-xl border border-slate-200 dark:border-sky-400/20 bg-white dark:bg-[#0B172A] p-4 space-y-3">
        <div
          ref={containerRef}
          className="relative w-full h-[280px] sm:h-[340px] rounded-lg overflow-hidden border border-slate-300 dark:border-slate-700 cursor-ew-resize select-none"
          onPointerDown={(e) => {
            draggingRef.current = true;
            updateDividerFromClientX(e.clientX);
          }}
          onPointerMove={(e) => {
            if (draggingRef.current) updateDividerFromClientX(e.clientX);
          }}
          onPointerUp={() => {
            draggingRef.current = false;
          }}
          onPointerLeave={() => {
            draggingRef.current = false;
          }}
        >
          {/* Base Layer: Right (Interglacial) */}
          <div className="absolute inset-0">
            <BiomeSceneSVG mode="interglacial" yearBP={rightYear} />
            <div className="absolute top-3 right-3 bg-slate-950/85 border border-amber-400/40 rounded-lg px-3 py-1.5 text-xs text-white">
              <div className="font-semibold text-amber-300">INTERGLACIAL · {rightClimate.label}</div>
              <div className="font-mono text-[11px] text-slate-300">
                Anomaly {rightClimate.tempAnomalyC > 0 ? `+${rightClimate.tempAnomalyC}` : rightClimate.tempAnomalyC} °C · Ice {rightClimate.glacierCoveragePct}%
              </div>
            </div>
          </div>

          {/* Clipped Top Layer: Left (Glacial) */}
          <div
            className="absolute inset-0 overflow-hidden"
            style={{ clipPath: `inset(0 ${100 - dividerPct}% 0 0)` }}
          >
            <BiomeSceneSVG mode="glacial" yearBP={leftYear} />
            <div className="absolute top-3 left-3 bg-slate-950/85 border border-sky-400/40 rounded-lg px-3 py-1.5 text-xs text-white">
              <div className="font-semibold text-sky-300">GLACIAL · {leftClimate.label}</div>
              <div className="font-mono text-[11px] text-slate-300">
                Anomaly {leftClimate.tempAnomalyC} °C · Ice {leftClimate.glacierCoveragePct}%
              </div>
            </div>
          </div>

          {/* Draggable Divider Line & Handle */}
          <div
            className="absolute top-0 bottom-0 w-0.5 bg-white shadow-[0_0_8px_rgba(0,0,0,0.6)] pointer-events-none"
            style={{ left: `${dividerPct}%` }}
          >
            <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-9 h-9 rounded-full bg-sky-500 text-white border-2 border-white flex items-center justify-center shadow-lg">
              <MoveHorizontal className="w-4 h-4" />
            </div>
          </div>
        </div>

        {/* Accessible keyboard slider for split position */}
        <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
          <label htmlFor="comparison-divider-slider" className="whitespace-nowrap">
            Split Position ({dividerPct}%):
          </label>
          <input
            id="comparison-divider-slider"
            type="range"
            min={8}
            max={92}
            value={dividerPct}
            onChange={(e) => setDividerPct(Number(e.target.value))}
            className="w-full ice-slider bg-slate-200 dark:bg-slate-800 rounded-full h-1.5"
          />
        </div>
      </div>

      {/* Quantitative Side-by-Side Comparison Matrix */}
      <div className="rounded-xl border border-slate-200 dark:border-sky-400/20 bg-white dark:bg-[#0B172A] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 text-xs text-slate-500 dark:text-slate-400">
                <th className="py-3 px-4 font-semibold">Environmental Indicator</th>
                <th className="py-3 px-4 font-semibold text-sky-600 dark:text-sky-300">
                  Glacial ({leftClimate.label})
                </th>
                <th className="py-3 px-4 font-semibold text-amber-600 dark:text-amber-300">
                  Interglacial ({rightClimate.label})
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-xs sm:text-sm">
              <tr>
                <td className="py-3 px-4 font-medium">Global Temp Anomaly (Est. Mean)</td>
                <td className="py-3 px-4 font-mono">
                  {leftClimate.tempAnomalyC} °C (~{estimateGlobalMeanTempC(leftClimate.tempAnomalyC)} °C)
                </td>
                <td className="py-3 px-4 font-mono">
                  {rightClimate.tempAnomalyC > 0 ? `+${rightClimate.tempAnomalyC}` : rightClimate.tempAnomalyC} °C (~{estimateGlobalMeanTempC(rightClimate.tempAnomalyC)} °C)
                </td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-medium">Continental Glacier Extent</td>
                <td className="py-3 px-4 font-mono">
                  {leftClimate.glacierCoveragePct}% of land (~{leftClimate.iceAreaMillionKm2}M km²)
                </td>
                <td className="py-3 px-4 font-mono">
                  {rightClimate.glacierCoveragePct}% of land (~{rightClimate.iceAreaMillionKm2}M km²)
                </td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-medium">Global Mean Sea Level</td>
                <td className="py-3 px-4 font-mono">{leftClimate.seaLevelM} m vs. today</td>
                <td className="py-3 px-4 font-mono">{rightClimate.seaLevelM} m vs. today</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-medium">Dominant High-Latitude Vegetation</td>
                <td className="py-3 px-4 text-slate-600 dark:text-slate-300">
                  Dry mammoth steppe, sparse sedges, polar desert near ice sheets
                </td>
                <td className="py-3 px-4 text-slate-600 dark:text-slate-300">
                  Boreal taiga, birch-pine woodlands, temperate forests & peatlands
                </td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-medium">Representative Wildlife Habitats</td>
                <td className="py-3 px-4 text-slate-600 dark:text-slate-300">
                  Woolly mammoth, woolly rhinoceros, steppe bison, southward-shifted reindeer
                </td>
                <td className="py-3 px-4 text-slate-600 dark:text-slate-300">
                  Reindeer & musk ox contracted to Arctic; temperate forest fauna expanded
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Scientific Clarification Callout */}
      <div className="rounded-xl border border-slate-200 dark:border-sky-400/20 bg-white dark:bg-[#0B172A] p-4 flex items-start gap-3 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
        <Info className="w-5 h-5 text-sky-500 shrink-0 mt-0.5" aria-hidden="true" />
        <div>
          <strong className="text-slate-900 dark:text-white">
            Important Distinction — Ice Age vs. Glacial Period:
          </strong>{' '}
          An ice age lasts millions of years and alternates between cold <strong>glacial periods</strong> and warmer <strong>interglacial periods</strong>. Because Antarctica and Greenland still carry continental ice sheets, Earth today remains inside the Quaternary Ice Age—specifically within its Holocene interglacial.
        </div>
      </div>
    </div>
  );
};
