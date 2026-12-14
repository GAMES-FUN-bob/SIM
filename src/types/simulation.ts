export type NavSection =
  | 'timeline'
  | 'ice-sheets'
  | 'climate-lab'
  | 'animals'
  | 'comparison'
  | 'about';

export type GraphicsQuality = 'high' | 'balanced' | 'simplified';

export interface AppSettings {
  soundEnabled: boolean;
  snowfallEnabled: boolean;
  animationSpeed: 0.5 | 1 | 2 | 4;
  graphicsQuality: GraphicsQuality;
  theme: 'dark' | 'light';
}

export interface ClimateDataPoint {
  yearBP: number;
  label: string;
  tempAnomalyC: number; // °C relative to 1961–1990 / pre-industrial late Holocene reference (~14.0 °C global mean)
  tempUncertaintyC: number; // ± °C approximate reconstruction uncertainty
  co2Ppm: number; // Atmospheric CO2 in parts per million (Antarctic ice cores + modern Mauna Loa)
  seaLevelM: number; // Meters relative to present-day mean sea level (0 m)
  glacierCoveragePct: number; // Global land area covered by ice sheets/glaciers (%)
  iceAreaMillionKm2: number; // Approximate global grounded ice area (million km²)
  periodName: string;
}

export interface HistoricalEvent {
  id: string;
  yearBP: number;
  dateLabel: string;
  title: string;
  stageTag: string;
  summary: string;
  climateConditions: string;
  environmentalChanges: string;
  scientificDiscoveries: string;
}

export type IceSheetEra = 'lgm' | 'late-glacial' | 'early-holocene' | 'present';

export interface IceSheetRegion {
  id: string;
  name: string;
  hemisphere: 'Northern Hemisphere' | 'Southern Hemisphere';
  maxAreaMillionKm2: number;
  presentAreaMillionKm2: number;
  maxThicknessMeters: number;
  seaLevelEquivalentM: number;
  description: string;
  climateImpact: string;
  modernRemnant: string;
  labelPos: { x: number; y: number };
  paths: Record<IceSheetEra, string>;
}

export type SimulationRegionId =
  | 'alpine-valley'
  | 'laurentide-shield'
  | 'beringia-steppe'
  | 'patagonia-fjord';

export interface SimulationRegionConfig {
  id: SimulationRegionId;
  name: string;
  location: string;
  shortLabel: string;
  description: string;
  seaLevelSensitive: boolean;
}

export interface IceAgeAnimal {
  id: string;
  name: string;
  scientificName: string;
  diet: 'Herbivore' | 'Carnivore' | 'Omnivore';
  status: 'Extinct' | 'Extant (Surviving)';
  habitat: string;
  historicalRange: string;
  timelineSummary: string;
  startBP: number; // Oldest relevant range in simulation window (up to 125000)
  endBP: number; // Most recent presence in BP (0 = alive today)
  heightOrLength: string;
  weightEstimate: string;
  physicalCharacteristics: string;
  interestingFacts: string[];
  imageUrl?: string;
  regionNote: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  topic: string;
}

export interface GlossaryTerm {
  term: string;
  definition: string;
}

export interface ScientificReference {
  id: string;
  organization: string;
  title: string;
  description: string;
  citationNote: string;
  url: string;
}
