import React from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  Thermometer,
  MountainSnow,
  Waves,
  Wind,
  ArrowRight,
  BookOpen,
  Globe2,
} from 'lucide-react';
import { HISTORICAL_EVENTS } from '../data/eventsData';
import { BASELINE_LABEL } from '../data/climateData';
import { SIMULATION_REGIONS } from '../data/regionsData';
import { AppSettings, IceAgeAnimal, NavSection, SimulationRegionId } from '../types/simulation';
import {
  estimateGlobalMeanTempC,
  formatShortYearBP,
  formatYearBP,
  getActiveAnimalsAtYear,
  getActiveEventForYear,
  interpolateClimateAtYear,
  MAX_YEAR_BP,
  MIN_YEAR_BP,
} from '../utils/climateMath';
import { GlacierViewport3D } from './GlacierViewport3D';

interface TimelineSimulatorViewProps {
  yearBP: number;
  region: SimulationRegionId;
  isPlaying: boolean;
  settings: AppSettings;
  onChangeYearBP: (year: number) => void;
  onChangeRegion: (region: SimulationRegionId) => void;
  onTogglePlay: () => void;
  onResetTimeline: () => void;
  onChangeSpeed: (speed: AppSettings['animationSpeed']) => void;
  onToggleSnowfall: () => void;
  onNavigate: (section: NavSection) => void;
  onSelectAnimal: (animal: IceAgeAnimal) => void;
}

export const TimelineSimulatorView: React.FC<TimelineSimulatorViewProps> = ({
  yearBP,
  region,
  isPlaying,
  settings,
  onChangeYearBP,
  onChangeRegion,
  onTogglePlay,
  onResetTimeline,
  onChangeSpeed,
  onToggleSnowfall,
  onNavigate,
  onSelectAnimal,
}) => {
  const activeRegionConfig =
    SIMULATION_REGIONS.find((r) => r.id === region) ?? SIMULATION_REGIONS[0];
  const climate = interpolateClimateAtYear(yearBP);
  const activeEvent = getActiveEventForYear(yearBP);
  const activeAnimals = getActiveAnimalsAtYear(yearBP);
  const estimatedAbsC = estimateGlobalMeanTempC(climate.tempAnomalyC);

  // Events sorted chronologically oldest -> newest (26,000 BP -> 0 BP)
  const eventIndex = HISTORICAL_EVENTS.findIndex((e) => e.id === activeEvent.id);
  const hasPrev = eventIndex > 0;
  const hasNext = eventIndex < HISTORICAL_EVENTS.length - 1;

  const handlePrevEvent = () => {
    if (hasPrev) {
      onChangeYearBP(HISTORICAL_EVENTS[eventIndex - 1].yearBP);
    }
  };

  const handleNextEvent = () => {
    if (hasNext) {
      onChangeYearBP(HISTORICAL_EVENTS[eventIndex + 1].yearBP);
    }
  };

  // Slider value runs left-to-right from 0 (26,000 BP) to 26,000 (0 BP = Present)
  const sliderProgress = MAX_YEAR_BP - yearBP;

  return (
    <div className="space-y-5">
      {/* Compact Hero Status Strip */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-sky-600 dark:text-sky-400">
            Discover Earth&apos;s Frozen Past · Interactive Paleoclimate Simulation
          </p>
          <h1 className="font-display font-bold text-2xl sm:text-3xl tracking-tight text-slate-900 dark:text-white mt-0.5">
            {formatYearBP(yearBP)}{' '}
            <span className="text-slate-500 dark:text-sky-300/80 font-medium text-lg sm:text-xl">
              — {climate.periodName}
            </span>
          </h1>
        </div>
        <div className="text-xs text-slate-600 dark:text-slate-400 font-mono">
          Quaternary Ice Age · Reconstructed Educational Model
        </div>
      </div>

      {/* Region / World Location Switcher */}
      <section
        aria-label="Simulation Geographic Location"
        className="rounded-xl border border-slate-200 dark:border-sky-400/20 bg-white dark:bg-[#0B172A] p-3 sm:p-3.5 flex flex-col lg:flex-row lg:items-center justify-between gap-3"
      >
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300 mr-1">
            <Globe2 className="w-4 h-4 text-sky-500" aria-hidden="true" />
            <span>Region:</span>
          </span>
          {SIMULATION_REGIONS.map((r) => {
            const active = r.id === region;
            return (
              <button
                key={r.id}
                type="button"
                onClick={() => onChangeRegion(r.id)}
                aria-pressed={active}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-sky-600 text-white border-sky-500'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 text-slate-700 dark:text-slate-300 hover:border-sky-400/50'
                }`}
              >
                {r.shortLabel}
              </button>
            );
          })}
        </div>
        <p className="text-xs text-slate-600 dark:text-slate-400 lg:text-right max-w-xl">
          <strong className="text-slate-800 dark:text-slate-200">{activeRegionConfig.location}:</strong>{' '}
          {activeRegionConfig.description}
        </p>
      </section>

      {/* Main 3D Glacier & Biome Simulation Stage */}
      <GlacierViewport3D
        yearBP={yearBP}
        region={region}
        snowfallEnabled={settings.snowfallEnabled}
        onToggleSnowfall={onToggleSnowfall}
        graphicsQuality={settings.graphicsQuality}
      />

      {/* Interactive Timeline Control Deck */}
      <section
        aria-label="Interactive Ice Age Timeline Controls"
        className="rounded-xl border border-slate-200 dark:border-sky-400/20 bg-white dark:bg-[#0B172A] p-4 sm:p-5 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Transport Controls */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onTogglePlay}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold bg-sky-600 hover:bg-sky-500 text-white transition-colors whitespace-nowrap"
            >
              {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              <span>{isPlaying ? 'Pause Timeline' : 'Play Through Time'}</span>
            </button>

            <button
              type="button"
              onClick={handlePrevEvent}
              disabled={!hasPrev}
              aria-label="Previous historical event"
              className="inline-flex items-center gap-1 px-3 py-2 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 disabled:pointer-events-none transition-colors whitespace-nowrap"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Previous Stage</span>
            </button>

            <button
              type="button"
              onClick={handleNextEvent}
              disabled={!hasNext}
              aria-label="Next historical event"
              className="inline-flex items-center gap-1 px-3 py-2 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 disabled:pointer-events-none transition-colors whitespace-nowrap"
            >
              <span>Next Stage</span>
              <ChevronRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={onResetTimeline}
              aria-label="Reset timeline to Last Glacial Maximum"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset (21,000 BP)</span>
            </button>
          </div>

          {/* Simulation Speed Selector */}
          <div className="flex items-center gap-1.5">
            <span className="text-xs text-slate-500 dark:text-slate-400 mr-1">Speed:</span>
            {([0.5, 1, 2, 4] as const).map((spd) => (
              <button
                key={spd}
                type="button"
                onClick={() => onChangeSpeed(spd)}
                aria-pressed={settings.animationSpeed === spd}
                className={`px-2.5 py-1 rounded text-xs font-mono font-medium transition-colors ${
                  settings.animationSpeed === spd
                    ? 'bg-sky-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {spd}x
              </button>
            ))}
          </div>
        </div>

        {/* Continuous Range Slider (125,000 BP -> Present Day) */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs font-mono text-slate-500 dark:text-slate-400">
            <span>125,000 years ago</span>
            <span className="text-sky-600 dark:text-sky-300 font-semibold">
              Selected: {formatShortYearBP(yearBP)}
            </span>
            <span>Present Day (0 BP)</span>
          </div>
          <label htmlFor="timeline-year-slider" className="sr-only">
            Timeline Year Before Present
          </label>
          <input
            id="timeline-year-slider"
            type="range"
            min={MIN_YEAR_BP}
            max={MAX_YEAR_BP}
            step={250}
            value={sliderProgress}
            onChange={(e) => onChangeYearBP(MAX_YEAR_BP - Number(e.target.value))}
            className="w-full ice-slider bg-slate-200 dark:bg-slate-800 rounded-full h-1.5"
          />
        </div>

        {/* Clickable Historical Milestones (125,000 BP to Present) */}
        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-7 gap-1.5 pt-1">
          {HISTORICAL_EVENTS.map((ev) => {
            const isSelected = activeEvent.id === ev.id;
            return (
              <button
                key={ev.id}
                type="button"
                onClick={() => onChangeYearBP(ev.yearBP)}
                className={`px-2 py-2 rounded-lg text-left border transition-colors ${
                  isSelected
                    ? 'border-sky-500 bg-sky-500/15 text-sky-700 dark:text-sky-200'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 text-slate-700 dark:text-slate-300 hover:border-sky-400/50'
                }`}
              >
                <div className="font-mono text-[11px] font-semibold truncate">
                  {ev.yearBP === 0
                    ? 'Present'
                    : ev.yearBP >= 30000
                    ? `${Math.round(ev.yearBP / 1000)}k BP`
                    : `${(ev.yearBP / 1000).toFixed(1)}k BP`}
                </div>
                <div className="text-[11px] opacity-85 truncate mt-0.5">{ev.stageTag}</div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Live Climate Indicators (4-Column Strip) */}
      <section aria-label="Paleoclimate Indicators" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-slate-200 dark:border-sky-400/20 bg-white dark:bg-[#0B172A] p-4">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Global Temp Anomaly</span>
            <Thermometer className="w-4 h-4 text-sky-500" aria-hidden="true" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-mono font-bold text-2xl text-slate-900 dark:text-white">
              {climate.tempAnomalyC > 0 ? `+${climate.tempAnomalyC.toFixed(1)}` : climate.tempAnomalyC.toFixed(1)} °C
            </span>
            <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
              ±{climate.tempUncertaintyC.toFixed(1)} °C
            </span>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1.5">
            Est. global mean: ~{estimatedAbsC} °C ({BASELINE_LABEL})
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-sky-400/20 bg-white dark:bg-[#0B172A] p-4">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Land Glacier Coverage</span>
            <MountainSnow className="w-4 h-4 text-sky-500" aria-hidden="true" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-mono font-bold text-2xl text-slate-900 dark:text-white">
              {climate.glacierCoveragePct.toFixed(1)}%
            </span>
            <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
              ~{climate.iceAreaMillionKm2}M km²
            </span>
          </div>
          <div className="w-full h-1.5 bg-slate-200 dark:bg-slate-800 rounded-full mt-2.5 overflow-hidden">
            <div
              className="h-full bg-sky-500 transition-all duration-300"
              style={{ width: `${Math.min(100, (climate.glacierCoveragePct / 32) * 100)}%` }}
            />
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-sky-400/20 bg-white dark:bg-[#0B172A] p-4">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Global Mean Sea Level</span>
            <Waves className="w-4 h-4 text-sky-500" aria-hidden="true" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-mono font-bold text-2xl text-slate-900 dark:text-white">
              {climate.seaLevelM === 0 ? '0.0 m' : `${climate.seaLevelM.toFixed(0)} m`}
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400">vs. today</span>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1.5">
            {climate.seaLevelM < -40
              ? 'Exposed continental shelves (Beringia & Doggerland)'
              : 'Approaching modern coastal shorelines'}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-sky-400/20 bg-white dark:bg-[#0B172A] p-4">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Atmospheric CO₂</span>
            <Wind className="w-4 h-4 text-sky-500" aria-hidden="true" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-mono font-bold text-2xl text-slate-900 dark:text-white">
              {climate.co2Ppm} ppm
            </span>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1.5">
            {yearBP > 500
              ? 'Reconstructed from Antarctic ice core air bubbles'
              : 'Modern instrumental Mauna Loa observation'}
          </p>
        </div>
      </section>

      {/* Historical Event + Active Fauna Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Historical Event Context */}
        <section
          aria-label="Current Stage Historical Context"
          className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-sky-400/20 bg-white dark:bg-[#0B172A] p-5 flex flex-col justify-between"
        >
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-mono text-sky-600 dark:text-sky-400">
                {activeEvent.dateLabel} · {activeEvent.stageTag}
              </span>
              <button
                type="button"
                onClick={() => onNavigate('climate-lab')}
                className="inline-flex items-center gap-1 text-xs font-medium text-sky-600 dark:text-sky-300 hover:underline"
              >
                <span>Inspect graphs</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
            <h2 className="font-display font-semibold text-xl text-slate-900 dark:text-white">
              {activeEvent.title}
            </h2>
            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              {activeEvent.summary}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-200 dark:border-slate-800 text-xs">
              <div>
                <div className="font-semibold text-slate-900 dark:text-slate-100 mb-1">
                  Climate Conditions
                </div>
                <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                  {activeEvent.climateConditions}
                </p>
              </div>
              <div>
                <div className="font-semibold text-slate-900 dark:text-slate-100 mb-1">
                  Environmental Changes
                </div>
                <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                  {activeEvent.environmentalChanges}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-200 dark:border-slate-800 flex items-start gap-2.5 text-xs text-slate-600 dark:text-slate-400">
            <BookOpen className="w-4 h-4 text-sky-500 shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              <strong className="text-slate-900 dark:text-slate-200">Scientific Evidence:</strong>{' '}
              {activeEvent.scientificDiscoveries}
            </span>
          </div>
        </section>

        {/* Active Wildlife for Current Period */}
        <section
          aria-label="Historically Active Wildlife"
          className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-sky-400/20 bg-white dark:bg-[#0B172A] p-5 flex flex-col"
        >
          <div className="flex items-center justify-between mb-3">
            <div>
              <h2 className="font-display font-semibold text-lg text-slate-900 dark:text-white">
                Wildlife Active Around {formatShortYearBP(yearBP)}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {activeAnimals.length} species documented in regional fossil/modern records
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('animals')}
              className="text-xs font-medium text-sky-600 dark:text-sky-300 hover:underline whitespace-nowrap"
            >
              All 10 species
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 flex-1">
            {activeAnimals.slice(0, 6).map((animal) => (
              <button
                key={animal.id}
                type="button"
                onClick={() => {
                  onSelectAnimal(animal);
                  onNavigate('animals');
                }}
                className="text-left p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 hover:border-sky-400/60 transition-colors flex flex-col justify-between"
              >
                <div>
                  <div className="font-semibold text-xs text-slate-900 dark:text-white truncate">
                    {animal.name}
                  </div>
                  <div className="text-[11px] italic text-slate-500 dark:text-slate-400 truncate">
                    {animal.scientificName}
                  </div>
                </div>
                <div className="text-[11px] text-sky-600 dark:text-sky-400 mt-1.5 truncate">
                  {animal.regionNote}
                </div>
              </button>
            ))}
          </div>

          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-3 pt-2.5 border-t border-slate-200 dark:border-slate-800">
            Note: Species shown lived in distinct regions (e.g., Eurasia vs. South America) and did not all share a single habitat.
          </p>
        </section>
      </div>
    </div>
  );
};
