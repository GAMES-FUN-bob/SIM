import React, { useState } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
} from 'recharts';
import { Info, ArrowUpRight, Download, Check } from 'lucide-react';
import { BASELINE_GLOBAL_MEAN_C, BASELINE_LABEL, CLIMATE_SERIES } from '../data/climateData';
import { buildClimateCsvContent, estimateGlobalMeanTempC } from '../utils/climateMath';

interface ClimateLaboratoryViewProps {
  yearBP: number;
  onJumpToYearBP: (yearBP: number) => void;
}

type LabChartTab = 'temperature' | 'co2' | 'sea-level' | 'glaciers' | 'comparison';

const CHART_TABS: { id: LabChartTab; label: string }[] = [
  { id: 'temperature', label: 'Temperature Anomaly' },
  { id: 'co2', label: 'Atmospheric CO₂' },
  { id: 'sea-level', label: 'Sea-Level Change' },
  { id: 'glaciers', label: 'Glacier Extent' },
  { id: 'comparison', label: 'Period Comparison' },
];

const QUICK_PERIODS = [
  { label: 'Eemian (~125k BP)', yearBP: 125000 },
  { label: 'MIS 4 (~65k BP)', yearBP: 65000 },
  { label: 'LGM (~21,000 BP)', yearBP: 21000 },
  { label: 'Late Glacial (~15,000 BP)', yearBP: 15000 },
  { label: 'Younger Dryas (~12,200 BP)', yearBP: 12200 },
  { label: 'Holocene Start (~11,700 BP)', yearBP: 11700 },
  { label: 'Mid-Holocene (~6,000 BP)', yearBP: 6000 },
  { label: 'Present Day', yearBP: 0 },
];

export const ClimateLaboratoryView: React.FC<ClimateLaboratoryViewProps> = ({
  yearBP,
  onJumpToYearBP,
}) => {
  const [activeTab, setActiveTab] = useState<LabChartTab>('temperature');
  const [periodA, setPeriodA] = useState(21000);
  const [periodB, setPeriodB] = useState(0);
  const [exportConfirmed, setExportConfirmed] = useState(false);

  // Format data chronologically left-to-right (26,000 BP -> 0 BP)
  const chartData = CLIMATE_SERIES.map((d) => ({
    ...d,
    shortYear: d.yearBP === 0 ? 'Present' : `${(d.yearBP / 1000).toFixed(1)}k`,
    estimatedAbsC: estimateGlobalMeanTempC(d.tempAnomalyC),
  }));

  const rowA = CLIMATE_SERIES.reduce((prev, curr) =>
    Math.abs(curr.yearBP - periodA) < Math.abs(prev.yearBP - periodA) ? curr : prev
  );
  const rowB = CLIMATE_SERIES.reduce((prev, curr) =>
    Math.abs(curr.yearBP - periodB) < Math.abs(prev.yearBP - periodB) ? curr : prev
  );

  const comparisonBarData = [
    {
      metric: 'Temp Anomaly (°C)',
      [rowA.label]: rowA.tempAnomalyC,
      [rowB.label]: rowB.tempAnomalyC,
    },
    {
      metric: 'Land Ice (%)',
      [rowA.label]: rowA.glacierCoveragePct,
      [rowB.label]: rowB.glacierCoveragePct,
    },
    {
      metric: 'Sea Level (m)',
      [rowA.label]: rowA.seaLevelM,
      [rowB.label]: rowB.seaLevelM,
    },
  ];

  const activePoint = CLIMATE_SERIES.reduce((prev, curr) =>
    Math.abs(curr.yearBP - yearBP) < Math.abs(prev.yearBP - yearBP) ? curr : prev
  );

  const handleExportCsv = () => {
    const isComparison = activeTab === 'comparison';
    const exportRows = isComparison ? [rowA, rowB] : CLIMATE_SERIES;
    const tabLabel = CHART_TABS.find((t) => t.id === activeTab)?.label ?? 'Climate Series';
    const viewContext = isComparison
      ? `Period Comparison: ${rowA.label} vs ${rowB.label}`
      : `${tabLabel} View (26,000 BP to Present)`;

    const csv = buildClimateCsvContent({ rows: exportRows, viewContext });
    const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const filename = isComparison
      ? `ice-age-explorer-comparison-${rowA.yearBP}BP-vs-${rowB.yearBP}BP.csv`
      : `ice-age-explorer-${activeTab}-data.csv`;

    link.href = url;
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setExportConfirmed(true);
    window.setTimeout(() => setExportConfirmed(false), 2600);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
        <div>
          <h1 className="font-display font-bold text-2xl sm:text-3xl text-slate-900 dark:text-white">
            Paleoclimate Laboratory
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
            Approximate reconstructed global paleoclimate series from Antarctic ice cores, marine sediments, and coral sea-level archives.
          </p>
        </div>
        <div className="font-mono text-xs text-slate-500 dark:text-slate-400">
          Reference: {BASELINE_LABEL}
        </div>
      </div>

      {/* Period Jump Strip */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-medium text-slate-500 dark:text-slate-400 mr-1">
          Inspect period:
        </span>
        {QUICK_PERIODS.map((p) => (
          <button
            key={p.yearBP}
            type="button"
            onClick={() => onJumpToYearBP(p.yearBP)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
              Math.abs(yearBP - p.yearBP) < 400
                ? 'bg-sky-600 text-white border-sky-500'
                : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B172A] text-slate-700 dark:text-slate-300 hover:border-sky-400/50'
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      {/* Chart Switcher Tabs */}
      <div className="rounded-xl border border-slate-200 dark:border-sky-400/20 bg-white dark:bg-[#0B172A] p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5 p-1 rounded-lg bg-slate-100 dark:bg-slate-900">
            {CHART_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'bg-sky-600 text-white'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="font-mono text-xs text-sky-600 dark:text-sky-300">
              Active Marker: {activePoint.label} ({activePoint.periodName})
            </div>
            <button
              type="button"
              onClick={handleExportCsv}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap ${
                exportConfirmed
                  ? 'bg-emerald-600 text-white border-emerald-500'
                  : 'border-sky-500/40 bg-sky-600/15 hover:bg-sky-600/25 text-sky-700 dark:text-sky-300'
              }`}
            >
              {exportConfirmed ? <Check className="w-3.5 h-3.5" /> : <Download className="w-3.5 h-3.5" />}
              <span>{exportConfirmed ? 'CSV Exported' : 'Export CSV'}</span>
            </button>
          </div>
        </div>

        {/* Active Graph Container */}
        <div className="h-[340px] w-full">
          {activeTab === 'temperature' && (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 12, right: 20, left: 0, bottom: 8 }}>
                <defs>
                  <linearGradient id="tempGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#38bdf8" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.35} />
                <XAxis dataKey="shortYear" stroke="#94a3b8" fontSize={12} />
                <YAxis
                  stroke="#94a3b8"
                  fontSize={12}
                  domain={[-7, 2]}
                  tickFormatter={(v) => `${v > 0 ? `+${v}` : v}°C`}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#091529',
                    borderColor: '#38bdf8',
                    borderRadius: '8px',
                    fontSize: '12px',
                    color: '#f8fafc',
                  }}
                  formatter={(value, _name, item) => {
                    const num = Number(value ?? 0);
                    return [
                      `${num > 0 ? `+${num}` : num} °C (±${item?.payload?.tempUncertaintyC ?? 0.5} °C) · Est. mean ~${item?.payload?.estimatedAbsC ?? 14} °C`,
                      'Temp Anomaly (reconstructed)',
                    ];
                  }}
                  labelFormatter={(lbl, payload) =>
                    payload?.[0]?.payload
                      ? `${payload[0].payload.label} — ${payload[0].payload.periodName}`
                      : lbl
                  }
                />
                <ReferenceLine y={0} stroke="#f59e0b" strokeDasharray="4 4" label={{ value: '1961–1990 Baseline (0 °C)', fill: '#f59e0b', fontSize: 11, position: 'insideTopRight' }} />
                <Area
                  type="monotone"
                  dataKey="tempAnomalyC"
                  stroke="#38bdf8"
                  strokeWidth={2.5}
                  fill="url(#tempGrad)"
                  activeDot={{ r: 6 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          )}

          {activeTab === 'co2' && (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 12, right: 20, left: 0, bottom: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.35} />
                <XAxis dataKey="shortYear" stroke="#94a3b8" fontSize={12} />
                <YAxis stroke="#94a3b8" fontSize={12} domain={[160, 450]} tickFormatter={(v) => `${v} ppm`} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#091529',
                    borderColor: '#38bdf8',
                    borderRadius: '8px',
                    fontSize: '12px',
                    color: '#f8fafc',
                  }}
                  formatter={(value) => [`${value ?? 0} ppm (Ice-core / Mauna Loa)`, 'Atmospheric CO₂']}
                />
                <ReferenceLine y={280} stroke="#94a3b8" strokeDasharray="4 4" label={{ value: 'Pre-industrial ~280 ppm', fill: '#94a3b8', fontSize: 11, position: 'insideTopLeft' }} />
                <Line
                  type="monotone"
                  dataKey="co2Ppm"
                  stroke="#34d399"
                  strokeWidth={2.5}
                  dot={{ r: 3.5 }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          )}

          {activeTab === 'sea-level' && (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 12, right: 20, left: 0, bottom: 8 }}>
                <defs>
                  <linearGradient id="seaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.45} />
                    <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0.05} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.35} />
                <XAxis dataKey="shortYear" stroke="#94a3b8" fontSize={12} />
                <YAxis stroke="#94a3b8" fontSize={12} domain={[-140, 10]} tickFormatter={(v) => `${v} m`} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#091529',
                    borderColor: '#38bdf8',
                    borderRadius: '8px',
                    fontSize: '12px',
                    color: '#f8fafc',
                  }}
                  formatter={(value) => [`${value ?? 0} m relative to present`, 'Estimated Global Sea Level']}
                />
                <ReferenceLine y={0} stroke="#38bdf8" strokeDasharray="4 4" />
                <Area
                  type="monotone"
                  dataKey="seaLevelM"
                  stroke="#0ea5e9"
                  strokeWidth={2.5}
                  fill="url(#seaGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          )}

          {activeTab === 'glaciers' && (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 12, right: 20, left: 0, bottom: 8 }}>
                <defs>
                  <linearGradient id="iceChartGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#e0f2fe" stopOpacity={0.45} />
                    <stop offset="95%" stopColor="#38bdf8" stopOpacity={0.05} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.35} />
                <XAxis dataKey="shortYear" stroke="#94a3b8" fontSize={12} />
                <YAxis stroke="#94a3b8" fontSize={12} domain={[0, 35]} tickFormatter={(v) => `${v}%`} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#091529',
                    borderColor: '#38bdf8',
                    borderRadius: '8px',
                    fontSize: '12px',
                    color: '#f8fafc',
                  }}
                  formatter={(value, _name, item) => [
                    `${value ?? 0}% of land (~${item?.payload?.iceAreaMillionKm2 ?? 0}M km²)`,
                    'Estimated Glacier Coverage',
                  ]}
                />
                <Area
                  type="monotone"
                  dataKey="glacierCoveragePct"
                  stroke="#bae6fd"
                  strokeWidth={2.5}
                  fill="url(#iceChartGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          )}

          {activeTab === 'comparison' && (
            <div className="h-full flex flex-col space-y-4">
              <div className="flex flex-wrap items-center gap-4">
                <label className="text-xs flex items-center gap-2">
                  <span className="text-slate-500 dark:text-slate-400">Period A:</span>
                  <select
                    value={periodA}
                    onChange={(e) => setPeriodA(Number(e.target.value))}
                    className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs"
                  >
                    {CLIMATE_SERIES.map((pt) => (
                      <option key={`a-${pt.yearBP}`} value={pt.yearBP}>
                        {pt.label} ({pt.periodName})
                      </option>
                    ))}
                  </select>
                </label>
                <label className="text-xs flex items-center gap-2">
                  <span className="text-slate-500 dark:text-slate-400">Period B:</span>
                  <select
                    value={periodB}
                    onChange={(e) => setPeriodB(Number(e.target.value))}
                    className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs"
                  >
                    {CLIMATE_SERIES.map((pt) => (
                      <option key={`b-${pt.yearBP}`} value={pt.yearBP}>
                        {pt.label} ({pt.periodName})
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="flex-1 min-h-[240px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={comparisonBarData} margin={{ top: 10, right: 20, left: 0, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.35} />
                    <XAxis dataKey="metric" stroke="#94a3b8" fontSize={12} />
                    <YAxis stroke="#94a3b8" fontSize={12} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#091529',
                        borderColor: '#38bdf8',
                        borderRadius: '8px',
                        fontSize: '12px',
                        color: '#f8fafc',
                      }}
                    />
                    <Bar dataKey={rowA.label} fill="#38bdf8" radius={[4, 4, 0, 0]} />
                    <Bar dataKey={rowB.label} fill="#f59e0b" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}
        </div>

        {/* Scientific Explanation + Anomaly vs Absolute Note */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-slate-200 dark:border-slate-800 text-xs">
          <div className="space-y-1.5">
            <div className="font-semibold text-slate-900 dark:text-white inline-flex items-center gap-1.5">
              <Info className="w-4 h-4 text-sky-500" />
              <span>Why Temperature Anomalies Differ from Absolute Temperatures</span>
            </div>
            <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
              A <strong>temperature anomaly</strong> measures departure from a reference baseline ({BASELINE_LABEL}, ~{BASELINE_GLOBAL_MEAN_C} °C global mean). Regional cooling near ice sheets (e.g., Greenland or Northern Europe) was far larger than the global average, and pre-instrumental values are reconstructed estimates with ±0.3 to ±1.1 °C uncertainty.
            </p>
          </div>
          <div className="space-y-1.5">
            <div className="font-semibold text-slate-900 dark:text-white">
              Scientific Dataset Sources
            </div>
            <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
              Educational curves synthesize approximate ranges from NOAA Paleoclimatology / EPICA Dome C CO₂ (Bereiter et al., 2015), global LGM surface temperature assimilation (Osman et al., 2021), coral sea-level reconstructions (Lambeck et al., 2014), and modern Mauna Loa / NASA GISTEMP observations.
            </p>
            <a
              href="https://www.ncei.noaa.gov/products/paleoclimatology"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-sky-600 dark:text-sky-400 hover:underline font-medium"
            >
              <span>NOAA NCEI Paleoclimatology Archive</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
