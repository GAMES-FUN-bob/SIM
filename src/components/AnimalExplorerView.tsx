import React, { useMemo, useState } from 'react';
import { Search, X, Clock, MapPin, Ruler, Weight, ArrowRight } from 'lucide-react';
import { ICE_AGE_ANIMALS } from '../data/animalsData';
import { IceAgeAnimal } from '../types/simulation';
import { formatShortYearBP } from '../utils/climateMath';

interface AnimalExplorerViewProps {
  yearBP: number;
  selectedAnimal: IceAgeAnimal | null;
  onSelectAnimal: (animal: IceAgeAnimal | null) => void;
  onJumpToYearBP: (yearBP: number) => void;
}

/**
 * Custom taxonomic SVG plate for species without photographic/generated plate slots.
 */
const TaxonomicPlateSVG: React.FC<{ animal: IceAgeAnimal }> = ({ animal }) => {
  const renderIllustration = () => {
    switch (animal.id) {
      case 'dire-wolf':
        return (
          <g>
            {/* Distant prairie hills & scrub */}
            <path d="M0,126 Q60,114 120,122 T240,118 L240,155 L0,155 Z" fill="#172f4d" />
            <path d="M0,136 Q95,129 240,138 L240,155 L0,155 Z" fill="#1e3a5f" />
            {/* Dire Wolf anatomical profile */}
            <path
              d="M44,124 L56,102 L68,94 L98,90 L132,84 L152,66 L160,60 L166,68 L178,72 L178,78 L162,82 L156,92 L144,104 L138,132 L130,132 L128,108 L98,110 L92,135 L84,135 L86,110 L66,112 L58,134 L50,134 L54,114 L34,128 L30,124 Z"
              fill="#cbd5e1"
              stroke="#475569"
              strokeWidth="1.2"
            />
            {/* Fur ruff & shoulder shading */}
            <path d="M126,86 Q142,88 152,78 Q144,98 130,104 Z" fill="#94a3b8" />
            <path d="M68,94 Q98,98 128,94 L126,104 Q95,108 68,104 Z" fill="#64748b" opacity="0.55" />
            <circle cx="161" cy="70" r="1.5" fill="#0f172a" />
          </g>
        );
      case 'reindeer':
        return (
          <g>
            {/* Snowy ridge background */}
            <path d="M0,122 L50,98 L105,118 L175,92 L240,118 L240,155 L0,155 Z" fill="#172f4d" />
            <path d="M0,134 Q120,126 240,134 L240,155 L0,155 Z" fill="#234268" />
            {/* Reindeer body & winter neck ruff */}
            <path
              d="M52,134 L62,102 L84,96 L124,94 L144,72 L156,70 L170,76 L168,82 L154,84 L146,104 L138,136 L130,136 L128,110 L92,110 L86,136 L78,136 L80,112 L64,114 L58,134 Z"
              fill="#d6ccc2"
              stroke="#57534e"
              strokeWidth="1.2"
            />
            <path d="M132,84 Q146,92 144,106 L128,104 Z" fill="#f8fafc" />
            {/* Sweeping palmate antlers */}
            <path
              d="M148,70 Q136,46 116,38 M136,52 L148,44 M152,70 Q162,48 152,30 M158,50 L172,46 M160,72 L174,64"
              stroke="#e2e8f0"
              strokeWidth="2.4"
              fill="none"
              strokeLinecap="round"
            />
            <circle cx="158" cy="75" r="1.4" fill="#0f172a" />
          </g>
        );
      case 'musk-ox':
        return (
          <g>
            <path d="M0,122 L68,102 L145,116 L240,98 L240,155 L0,155 Z" fill="#172f4d" />
            <path d="M0,135 Q120,130 240,136 L240,155 L0,155 Z" fill="#1e3a5f" />
            {/* Heavy shaggy coat skirt */}
            <path
              d="M46,124 C46,92 68,78 104,76 C128,74 148,80 162,92 C168,98 166,114 156,120 L146,126 L142,138 L128,138 L126,126 L84,126 L80,138 L66,138 L64,126 C54,126 48,126 46,124 Z"
              fill="#5c4033"
              stroke="#3b271e"
              strokeWidth="1.2"
            />
            {/* Shaggy guard hair strands */}
            <path d="M62,114 L64,128 M76,114 L76,128 M92,114 L92,128 M108,114 L108,128 M124,114 L124,128" stroke="#3b271e" strokeWidth="1.4" />
            {/* Curved horn boss */}
            <path d="M144,78 Q158,76 160,92 Q162,102 172,96" stroke="#fde68a" strokeWidth="3.2" fill="none" strokeLinecap="round" />
            <circle cx="156" cy="92" r="1.5" fill="#0f172a" />
          </g>
        );
      case 'steppe-bison':
      default:
        return (
          <g>
            <path d="M0,122 Q80,108 160,118 T240,112 L240,155 L0,155 Z" fill="#172f4d" />
            <path d="M0,135 Q120,130 240,136 L240,155 L0,155 Z" fill="#1e3a5f" />
            {/* Massive shoulder hump & body */}
            <path
              d="M44,128 L54,102 C68,84 94,70 122,70 C142,70 156,82 164,98 L156,112 L144,116 L138,138 L128,138 L126,118 L86,120 L80,138 L70,138 L72,118 L54,118 L48,132 Z"
              fill="#6b4423"
              stroke="#3f2612"
              strokeWidth="1.2"
            />
            {/* Shaggy mane & beard */}
            <path d="M122,74 Q146,84 152,108 L134,118 Q122,104 122,74 Z" fill="#3f2612" opacity="0.7" />
            {/* Wide sweeping horns */}
            <path d="M148,80 Q162,64 152,52 M154,84 Q172,68 164,54" stroke="#fef3c7" strokeWidth="3" fill="none" strokeLinecap="round" />
            <circle cx="156" cy="90" r="1.5" fill="#0f172a" />
          </g>
        );
    }
  };

  return (
    <div className="w-full h-full bg-gradient-to-br from-[#0e1f38] via-[#102542] to-[#081324] flex flex-col justify-between p-4 text-sky-200">
      <div className="flex items-center justify-between text-[10px] font-mono text-sky-300/80">
        <span>TAXONOMIC SPECIMEN PLATE</span>
        <span>{animal.status === 'Extinct' ? 'PLEISTOCENE FOSSIL' : 'EXTANT SPECIES'}</span>
      </div>
      <svg viewBox="0 0 240 155" className="w-full h-40 text-sky-100/90" aria-hidden="true">
        {renderIllustration()}
        <line x1="16" y1="142" x2="224" y2="142" stroke="#38bdf8" strokeOpacity="0.4" strokeWidth="1" strokeDasharray="3 3" />
      </svg>
      <div className="flex items-center justify-between text-[10px] font-mono text-slate-300 border-t border-sky-400/20 pt-2">
        <span className="italic truncate">{animal.scientificName}</span>
        <span>{animal.heightOrLength.split('·')[0].trim()}</span>
      </div>
    </div>
  );
};

export const AnimalExplorerView: React.FC<AnimalExplorerViewProps> = ({
  yearBP,
  selectedAnimal,
  onSelectAnimal,
  onJumpToYearBP,
}) => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'Extinct' | 'Extant (Surviving)'>('all');
  const [dietFilter, setDietFilter] = useState<'all' | 'Herbivore' | 'Carnivore'>('all');
  const [onlyCurrentTimeline, setOnlyCurrentTimeline] = useState(false);
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  const filteredAnimals = useMemo(() => {
    const q = search.trim().toLowerCase();
    return ICE_AGE_ANIMALS.filter((a) => {
      if (statusFilter !== 'all' && a.status !== statusFilter) return false;
      if (dietFilter !== 'all' && a.diet !== dietFilter) return false;
      if (onlyCurrentTimeline && !(yearBP <= a.startBP && yearBP >= a.endBP)) return false;
      if (q) {
        const hay = `${a.name} ${a.scientificName} ${a.habitat} ${a.historicalRange}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [search, statusFilter, dietFilter, onlyCurrentTimeline, yearBP]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
        <div>
          <h1 className="font-display font-bold text-2xl sm:text-3xl text-slate-900 dark:text-white">
            Ice Age Wildlife Explorer
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
            Explore 10 Pleistocene and Holocene mammals with authentic geological timelines and regional distributions.
          </p>
        </div>
        <div className="font-mono text-xs text-slate-500 dark:text-slate-400">
          Showing {filteredAnimals.length} of {ICE_AGE_ANIMALS.length} species
        </div>
      </div>

      {/* Search and Filter Toolbar */}
      <div className="rounded-xl border border-slate-200 dark:border-sky-400/20 bg-white dark:bg-[#0B172A] p-3.5 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
          <label htmlFor="animal-search-input" className="sr-only">
            Search Ice Age animals
          </label>
          <input
            id="animal-search-input"
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by species, scientific name, or region..."
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-sky-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900">
            {(['all', 'Extinct', 'Extant (Surviving)'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-2.5 py-1 rounded text-xs font-medium transition-colors whitespace-nowrap ${
                  statusFilter === st
                    ? 'bg-sky-600 text-white'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {st === 'all' ? 'All Statuses' : st === 'Extinct' ? 'Extinct' : 'Surviving'}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900">
            {(['all', 'Herbivore', 'Carnivore'] as const).map((dt) => (
              <button
                key={dt}
                type="button"
                onClick={() => setDietFilter(dt)}
                className={`px-2.5 py-1 rounded text-xs font-medium transition-colors whitespace-nowrap ${
                  dietFilter === dt
                    ? 'bg-sky-600 text-white'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {dt === 'all' ? 'All Diets' : dt}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setOnlyCurrentTimeline((v) => !v)}
            aria-pressed={onlyCurrentTimeline}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap ${
              onlyCurrentTimeline
                ? 'border-sky-500 bg-sky-500/15 text-sky-700 dark:text-sky-200'
                : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>Active at {formatShortYearBP(yearBP)}</span>
          </button>
        </div>
      </div>

      {/* Empty Filter State */}
      {filteredAnimals.length === 0 ? (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B172A] p-10 text-center">
          <p className="font-display font-semibold text-base text-slate-900 dark:text-white">
            No species match your current filters
          </p>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Try clearing your search query or disabling the timeline filter.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setStatusFilter('all');
              setDietFilter('all');
              setOnlyCurrentTimeline(false);
            }}
            className="mt-4 px-4 py-2 rounded-lg text-xs font-semibold bg-sky-600 text-white hover:bg-sky-500"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        /* Museum Species Grid */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {filteredAnimals.map((animal) => {
            const activeNow = yearBP <= animal.startBP && yearBP >= animal.endBP;
            const showPhoto = Boolean(animal.imageUrl && !brokenImages[animal.id]);

            return (
              <article
                key={animal.id}
                className="rounded-xl border border-slate-200 dark:border-sky-400/20 bg-white dark:bg-[#0B172A] overflow-hidden flex flex-col justify-between transition-transform hover:-translate-y-0.5"
              >
                <div>
                  <div className="aspect-[4/3] w-full bg-slate-900 overflow-hidden relative">
                    {showPhoto ? (
                      <img
                        src={animal.imageUrl}
                        alt={`${animal.name} (${animal.scientificName}) scientific illustration`}
                        referrerPolicy="no-referrer"
                        onError={() => setBrokenImages((prev) => ({ ...prev, [animal.id]: true }))}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <TaxonomicPlateSVG animal={animal} />
                    )}
                  </div>

                  <div className="p-4 space-y-2">
                    <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                      {animal.diet} · {animal.status === 'Extinct' ? 'Extinct' : 'Surviving'} ·{' '}
                      <span className={activeNow ? 'text-sky-600 dark:text-sky-300 font-semibold' : ''}>
                        {activeNow ? `Active at ${formatShortYearBP(yearBP)}` : `Ended ~${animal.endBP.toLocaleString()} BP`}
                      </span>
                    </div>

                    <div>
                      <h2 className="font-display font-semibold text-lg text-slate-900 dark:text-white leading-snug">
                        {animal.name}
                      </h2>
                      <p className="text-xs italic text-slate-500 dark:text-slate-400">
                        {animal.scientificName}
                      </p>
                    </div>

                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-3">
                      {animal.habitat}. {animal.regionNote}.
                    </p>
                  </div>
                </div>

                <div className="px-4 pb-4 pt-2 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between">
                  <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                    {animal.endBP === 0
                      ? '26k BP – Present'
                      : `${(animal.startBP / 1000).toFixed(0)}k – ${(animal.endBP / 1000).toFixed(1)}k BP`}
                  </span>
                  <button
                    type="button"
                    onClick={() => onSelectAnimal(animal)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-sky-600 dark:text-sky-300 hover:underline"
                  >
                    <span>Inspect Species</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Animal Detail Modal */}
      {selectedAnimal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75"
          role="dialog"
          aria-modal="true"
          aria-labelledby="animal-detail-title"
        >
          <div className="w-full max-w-2xl rounded-xl border border-slate-200 dark:border-sky-400/25 bg-white dark:bg-[#0B172A] text-slate-900 dark:text-slate-100 shadow-2xl overflow-hidden max-h-[88vh] flex flex-col">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-slate-800">
              <div>
                <h2 id="animal-detail-title" className="font-display font-bold text-xl">
                  {selectedAnimal.name}
                </h2>
                <p className="text-xs italic text-slate-500 dark:text-slate-400">
                  {selectedAnimal.scientificName} · {selectedAnimal.diet} · {selectedAnimal.status}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onSelectAnimal(null)}
                aria-label="Close animal details"
                className="p-2 rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="overflow-y-auto p-5 space-y-5">
              <div className="aspect-[16/9] w-full rounded-lg overflow-hidden bg-slate-900">
                {selectedAnimal.imageUrl && !brokenImages[selectedAnimal.id] ? (
                  <img
                    src={selectedAnimal.imageUrl}
                    alt={selectedAnimal.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <TaxonomicPlateSVG animal={selectedAnimal} />
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 flex items-start gap-2.5">
                  <Ruler className="w-4 h-4 text-sky-500 shrink-0 mt-0.5" />
                  <div>
                    <div className="text-slate-500 dark:text-slate-400">Size</div>
                    <div className="font-medium mt-0.5">{selectedAnimal.heightOrLength}</div>
                  </div>
                </div>
                <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 flex items-start gap-2.5">
                  <Weight className="w-4 h-4 text-sky-500 shrink-0 mt-0.5" />
                  <div>
                    <div className="text-slate-500 dark:text-slate-400">Estimated Mass</div>
                    <div className="font-medium mt-0.5">{selectedAnimal.weightEstimate}</div>
                  </div>
                </div>
                <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-sky-500 shrink-0 mt-0.5" />
                  <div>
                    <div className="text-slate-500 dark:text-slate-400">Historical Range</div>
                    <div className="font-medium mt-0.5">{selectedAnimal.historicalRange}</div>
                  </div>
                </div>
                <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 flex items-start gap-2.5">
                  <Clock className="w-4 h-4 text-sky-500 shrink-0 mt-0.5" />
                  <div>
                    <div className="text-slate-500 dark:text-slate-400">Timeline Presence</div>
                    <div className="font-medium mt-0.5">{selectedAnimal.timelineSummary}</div>
                  </div>
                </div>
              </div>

              <div className="space-y-3 text-sm">
                <div>
                  <h3 className="font-display font-semibold text-base">Physical Adaptations</h3>
                  <p className="text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                    {selectedAnimal.physicalCharacteristics}
                  </p>
                </div>

                <div>
                  <h3 className="font-display font-semibold text-base">Key Museum Facts</h3>
                  <ul className="mt-1.5 space-y-1.5 text-slate-600 dark:text-slate-300 list-disc pl-5">
                    {selectedAnimal.interestingFacts.map((fact, idx) => (
                      <li key={idx}>{fact}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  Region note: {selectedAnimal.regionNote}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    const targetYear = Math.min(selectedAnimal.startBP, Math.max(selectedAnimal.endBP, 21000));
                    onJumpToYearBP(targetYear);
                    onSelectAnimal(null);
                  }}
                  className="px-4 py-2 rounded-lg text-xs font-semibold bg-sky-600 hover:bg-sky-500 text-white transition-colors"
                >
                  Simulate Era When Species Lived
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
