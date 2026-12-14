import React, { useRef, useState } from 'react';
import { ZoomIn, ZoomOut, RotateCcw, MapPin, Layers } from 'lucide-react';
import {
  CONTINENT_PATHS,
  ERA_METADATA,
  EXPOSED_SHELF_PATHS,
  ICE_SHEETS,
} from '../data/iceSheetsData';
import { IceSheetEra, IceSheetRegion } from '../types/simulation';

interface IceSheetExplorerViewProps {
  onJumpToYearBP: (yearBP: number) => void;
}

const ERA_ORDER: { id: IceSheetEra; shortLabel: string }[] = [
  { id: 'lgm', shortLabel: 'Last Glacial Maximum (~21k BP)' },
  { id: 'late-glacial', shortLabel: 'Late Glacial (~15k BP)' },
  { id: 'early-holocene', shortLabel: 'Holocene Start (~11.7k BP)' },
  { id: 'present', shortLabel: 'Present Day' },
];

export const IceSheetExplorerView: React.FC<IceSheetExplorerViewProps> = ({
  onJumpToYearBP,
}) => {
  const [selectedEra, setSelectedEra] = useState<IceSheetEra>('lgm');
  const [selectedSheet, setSelectedSheet] = useState<IceSheetRegion>(ICE_SHEETS[0]);
  const [showShelves, setShowShelves] = useState(true);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const dragRef = useRef<{ active: boolean; startX: number; startY: number; origX: number; origY: number }>({
    active: false,
    startX: 0,
    startY: 0,
    origX: 0,
    origY: 0,
  });

  const eraInfo = ERA_METADATA[selectedEra];

  const handleResetView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if ((e.target as HTMLElement).closest('[data-ice-sheet-btn]')) return;
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      origX: pan.x,
      origY: pan.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    setPan({
      x: Math.max(-280, Math.min(280, dragRef.current.origX + dx)),
      y: Math.max(-180, Math.min(180, dragRef.current.origY + dy)),
    });
  };

  const handlePointerUp = () => {
    dragRef.current.active = false;
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
        <div>
          <h1 className="font-display font-bold text-2xl sm:text-3xl text-slate-900 dark:text-white">
            Global Ice Sheet Explorer
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
            Inspect reconstructed continental ice-sheet boundaries and exposed glacial shelves from the LGM to today.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onJumpToYearBP(eraInfo.yearBP)}
          className="self-start md:self-auto px-3.5 py-2 rounded-lg text-xs font-semibold bg-sky-600 hover:bg-sky-500 text-white transition-colors whitespace-nowrap"
        >
          Sync 3D Simulator to {eraInfo.yearBP === 0 ? 'Present' : `${eraInfo.yearBP.toLocaleString()} BP`}
        </button>
      </div>

      {/* Era Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-sky-400/20 bg-white dark:bg-[#0B172A] p-3">
        <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Geological ice sheet eras">
          {ERA_ORDER.map((era) => {
            const active = selectedEra === era.id;
            return (
              <button
                key={era.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedEra(era.id)}
                className={`px-3 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-sky-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800'
                }`}
              >
                {era.shortLabel}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowShelves((v) => !v)}
            aria-pressed={showShelves}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
              showShelves
                ? 'border-amber-400/40 bg-amber-500/10 text-amber-700 dark:text-amber-300'
                : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Exposed Shelves</span>
          </button>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(2.6, Number((z + 0.3).toFixed(2))))}
            aria-label="Zoom in map"
            className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(1, Number((z - 0.3).toFixed(2))))}
            aria-label="Zoom out map"
            className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleResetView}
            aria-label="Reset map zoom and pan"
            className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Map + Details Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Interactive Map Container */}
        <div className="lg:col-span-8 rounded-xl border border-slate-200 dark:border-sky-400/20 bg-[#071326] overflow-hidden flex flex-col">
          <div className="px-4 py-2.5 border-b border-sky-400/15 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-300">
            <span className="font-medium text-sky-200">{eraInfo.label}</span>
            <span className="font-mono text-slate-400">
              Sea Level: {eraInfo.seaLevelM === 0 ? '0 m (modern)' : `${eraInfo.seaLevelM} m`} · Zoom {zoom.toFixed(1)}x
            </span>
          </div>

          <div className="relative flex-1 min-h-[340px] sm:min-h-[420px] overflow-hidden">
            <svg
              viewBox="0 0 1000 500"
              className="w-full h-full cursor-grab active:cursor-grabbing select-none"
              role="img"
              aria-label="Interactive Global Ice Sheet Map"
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerLeave={handlePointerUp}
            >
              <defs>
                <radialGradient id="oceanGrad" cx="50%" cy="45%" r="70%">
                  <stop offset="0%" stopColor="#0e2240" />
                  <stop offset="100%" stopColor="#050d1c" />
                </radialGradient>
                <linearGradient id="iceFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#f0f9ff" stopOpacity="0.95" />
                  <stop offset="100%" stopColor="#7dd3fc" stopOpacity="0.88" />
                </linearGradient>
                <linearGradient id="iceSelected" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#ffffff" stopOpacity="1" />
                  <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.96" />
                </linearGradient>
              </defs>

              <rect width="1000" height="500" fill="url(#oceanGrad)" />

              <g transform={`translate(${500 + pan.x}, ${250 + pan.y}) scale(${zoom}) translate(-500, -250)`}>
                {/* Lat/Lon Graticule */}
                {[100, 200, 300, 400].map((y) => (
                  <line key={`lat-${y}`} x1="0" y1={y} x2="1000" y2={y} stroke="#1e3a5f" strokeWidth="0.6" strokeDasharray="4 4" />
                ))}
                {[125, 250, 375, 500, 625, 750, 875].map((x) => (
                  <line key={`lon-${x}`} x1={x} y1="0" x2={x} y2="500" stroke="#1e3a5f" strokeWidth="0.6" strokeDasharray="4 4" />
                ))}
                {/* Equator */}
                <line x1="0" y1="250" x2="1000" y2="250" stroke="#38bdf8" strokeOpacity="0.22" strokeWidth="0.9" />

                {/* Exposed Continental Shelves during low sea levels */}
                {showShelves && selectedEra !== 'present' && (
                  <g opacity={selectedEra === 'lgm' ? 0.78 : selectedEra === 'late-glacial' ? 0.55 : 0.3}>
                    {EXPOSED_SHELF_PATHS.map((shelf) => (
                      <path
                        key={shelf.id}
                        d={shelf.d}
                        fill="#786b4f"
                        stroke="#a89872"
                        strokeWidth="0.8"
                        strokeDasharray="2 2"
                      />
                    ))}
                  </g>
                )}

                {/* Modern Continental Landmasses */}
                {CONTINENT_PATHS.map((c) => (
                  <path
                    key={c.id}
                    d={c.d}
                    fill="#2b3d4f"
                    stroke="#47637d"
                    strokeWidth="1"
                  />
                ))}

                {/* 7 Major Ice Sheets */}
                {ICE_SHEETS.map((sheet) => {
                  const pathD = sheet.paths[selectedEra];
                  const isSelected = selectedSheet.id === sheet.id;
                  if (!pathD) return null;

                  return (
                    <g
                      key={sheet.id}
                      data-ice-sheet-btn="true"
                      className="cursor-pointer"
                      onClick={() => setSelectedSheet(sheet)}
                    >
                      <path
                        d={pathD}
                        fill={isSelected ? 'url(#iceSelected)' : 'url(#iceFill)'}
                        stroke={isSelected ? '#f59e0b' : '#38bdf8'}
                        strokeWidth={isSelected ? 2.2 : 1.1}
                        className="transition-opacity hover:opacity-100"
                      />
                      <circle
                        cx={sheet.labelPos.x}
                        cy={sheet.labelPos.y}
                        r={isSelected ? 4.2 : 3}
                        fill={isSelected ? '#f59e0b' : '#0284c7'}
                        stroke="#ffffff"
                        strokeWidth="1"
                      />
                      <text
                        x={sheet.labelPos.x}
                        y={sheet.id === 'antarctic' ? sheet.labelPos.y - 10 : sheet.labelPos.y - 8}
                        textAnchor="middle"
                        fontSize={sheet.id === 'british-irish' ? '7.5' : '9'}
                        fontWeight="600"
                        fill={isSelected ? '#fef3c7' : '#f0f9ff'}
                        stroke="#050d1c"
                        strokeWidth="2.4"
                        paintOrder="stroke"
                        style={{ pointerEvents: 'none', fontFamily: 'var(--font-sans)' }}
                      >
                        {sheet.name.replace(' Ice Sheet', '')}
                      </text>
                    </g>
                  );
                })}
              </g>
            </svg>

            {/* Map Legend Overlay */}
            <div className="absolute bottom-3 left-3 bg-slate-950/90 border border-sky-400/20 rounded-lg px-3 py-2 text-[11px] text-slate-200 flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-sm bg-sky-200 border border-sky-400 inline-block" />
                Ice Sheet Extent
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-sm bg-[#2b3d4f] border border-slate-500 inline-block" />
                Modern Landmass
              </span>
              {selectedEra !== 'present' && (
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-sm bg-[#786b4f] inline-block" />
                  Exposed Seafloor Shelf
                </span>
              )}
            </div>
          </div>

          {/* Quick Ice Sheet Selector Strip */}
          <div className="p-3 bg-[#09172d] border-t border-sky-400/15 flex flex-wrap gap-1.5">
            {ICE_SHEETS.map((sheet) => {
              const active = selectedSheet.id === sheet.id;
              const presentInEra = Boolean(sheet.paths[selectedEra]);
              return (
                <button
                  key={sheet.id}
                  type="button"
                  onClick={() => setSelectedSheet(sheet)}
                  className={`px-2.5 py-1.5 rounded text-xs font-medium transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-sky-500 text-slate-950 font-semibold'
                      : 'bg-slate-900 text-slate-300 hover:bg-slate-800 border border-slate-700/70'
                  }`}
                >
                  {sheet.name.replace(' Ice Sheet', '')}
                  {!presentInEra ? ' (Melted)' : ''}
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Ice Sheet Information Card */}
        <aside className="lg:col-span-4 rounded-xl border border-slate-200 dark:border-sky-400/20 bg-white dark:bg-[#0B172A] p-5 flex flex-col justify-between space-y-4">
          <div className="space-y-4">
            <div>
              <div className="flex items-center gap-1.5 text-xs text-sky-600 dark:text-sky-400 font-medium">
                <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{selectedSheet.hemisphere}</span>
              </div>
              <h2 className="font-display font-bold text-xl text-slate-900 dark:text-white mt-1">
                {selectedSheet.name}
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">
                {selectedSheet.description}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-3 border-t border-slate-200 dark:border-slate-800">
              <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
                <div className="text-[11px] text-slate-500 dark:text-slate-400">LGM Max Area</div>
                <div className="font-mono font-bold text-lg text-slate-900 dark:text-white mt-0.5">
                  ~{selectedSheet.maxAreaMillionKm2}M km²
                </div>
              </div>
              <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
                <div className="text-[11px] text-slate-500 dark:text-slate-400">Present Area</div>
                <div className="font-mono font-bold text-lg text-slate-900 dark:text-white mt-0.5">
                  {selectedSheet.presentAreaMillionKm2 === 0
                    ? '0.0M km²'
                    : `~${selectedSheet.presentAreaMillionKm2}M km²`}
                </div>
              </div>
              <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
                <div className="text-[11px] text-slate-500 dark:text-slate-400">Est. Peak Thickness</div>
                <div className="font-mono font-bold text-lg text-slate-900 dark:text-white mt-0.5">
                  ~{selectedSheet.maxThicknessMeters.toLocaleString()} m
                </div>
              </div>
              <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
                <div className="text-[11px] text-slate-500 dark:text-slate-400">Sea-Level Equivalent</div>
                <div className="font-mono font-bold text-lg text-slate-900 dark:text-white mt-0.5">
                  ~{selectedSheet.seaLevelEquivalentM} m
                </div>
              </div>
            </div>

            <div className="space-y-3 text-xs pt-2">
              <div>
                <div className="font-semibold text-slate-900 dark:text-white mb-1">
                  Climate & Circulation Impact
                </div>
                <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                  {selectedSheet.climateImpact}
                </p>
              </div>
              <div>
                <div className="font-semibold text-slate-900 dark:text-white mb-1">
                  Modern Status
                </div>
                <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                  {selectedSheet.modernRemnant}
                </p>
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-200 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400">
            Era overview: {eraInfo.summary}
          </div>
        </aside>
      </div>
    </div>
  );
};
