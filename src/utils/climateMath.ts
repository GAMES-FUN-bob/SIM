import { BASELINE_GLOBAL_MEAN_C, CLIMATE_SERIES } from '../data/climateData';
import { HISTORICAL_EVENTS } from '../data/eventsData';
import { ICE_AGE_ANIMALS } from '../data/animalsData';
import { QUIZ_QUESTIONS } from '../data/educationData';
import { ClimateDataPoint, HistoricalEvent, IceAgeAnimal } from '../types/simulation';

export const MIN_YEAR_BP = 0;
export const MAX_YEAR_BP = 125000;

export interface LandscapeParameters {
  glacierExtentNormalized: number; // 0 (Eemian/present minimum) to 1 (LGM maximum)
  snowlineHeight: number; // 3D terrain elevation threshold for permanent snow/ice
  vegetationCoverage: number; // 0 (barren steppe/tundra) to 1 (lush interglacial forest/meadow)
  meltwaterLevel: number; // River and lake water level
  lakeFreezeFactor: number; // 0 (liquid blue water) to 1 (frozen ice sheet lake)
  seaLevelM: number; // Relative to modern sea level (+5 m Eemian to -125 m LGM)
  seaLevelNormalized: number; // 0 (LGM -125 m) to 1 (Eemian/Present highstand)
  fogDensity: number;
  skyTopHex: number;
  skyHorizonHex: number;
  snowfallIntensity: number; // 0.2 (light) to 1.0 (heavy glacial)
}

export function clampYearBP(yearBP: number): number {
  if (!Number.isFinite(yearBP)) return 21000;
  return Math.max(MIN_YEAR_BP, Math.min(MAX_YEAR_BP, Math.round(yearBP)));
}

/**
 * Linearly interpolates reconstructed paleoclimate variables at any year BP between 125,000 and 0.
 */
export function interpolateClimateAtYear(yearBP: number): ClimateDataPoint {
  const y = clampYearBP(yearBP);
  // CLIMATE_SERIES is sorted descending from 125000 down to 0
  if (y >= CLIMATE_SERIES[0].yearBP) return { ...CLIMATE_SERIES[0] };
  const last = CLIMATE_SERIES[CLIMATE_SERIES.length - 1];
  if (y <= last.yearBP) return { ...last };

  for (let i = 0; i < CLIMATE_SERIES.length - 1; i++) {
    const older = CLIMATE_SERIES[i];
    const younger = CLIMATE_SERIES[i + 1];
    if (y <= older.yearBP && y >= younger.yearBP) {
      const span = older.yearBP - younger.yearBP;
      const t = span === 0 ? 0 : (older.yearBP - y) / span; // 0 at older, 1 at younger
      const lerp = (a: number, b: number) => Number((a + (b - a) * t).toFixed(2));
      return {
        yearBP: y,
        label: formatYearBP(y),
        tempAnomalyC: lerp(older.tempAnomalyC, younger.tempAnomalyC),
        tempUncertaintyC: lerp(older.tempUncertaintyC, younger.tempUncertaintyC),
        co2Ppm: Math.round(lerp(older.co2Ppm, younger.co2Ppm)),
        seaLevelM: Math.round(lerp(older.seaLevelM, younger.seaLevelM) * 10) / 10,
        glacierCoveragePct: Number(lerp(older.glacierCoveragePct, younger.glacierCoveragePct).toFixed(1)),
        iceAreaMillionKm2: Number(lerp(older.iceAreaMillionKm2, younger.iceAreaMillionKm2).toFixed(1)),
        periodName: t < 0.5 ? older.periodName : younger.periodName,
      };
    }
  }
  return { ...last };
}

export function estimateGlobalMeanTempC(tempAnomalyC: number): number {
  return Number((BASELINE_GLOBAL_MEAN_C + tempAnomalyC).toFixed(1));
}

export function formatYearBP(yearBP: number): string {
  const y = clampYearBP(yearBP);
  if (y === 0) return 'Present Day';
  return `${y.toLocaleString('en-US')} years ago`;
}

export function formatShortYearBP(yearBP: number): string {
  const y = clampYearBP(yearBP);
  if (y === 0) return 'Present';
  return `${y.toLocaleString('en-US')} BP`;
}

/**
 * Derives 3D landscape visual parameters from the paleoclimate state at yearBP.
 */
export function getLandscapeParameters(yearBP: number): LandscapeParameters {
  const climate = interpolateClimateAtYear(yearBP);
  // glacierCoveragePct ranges roughly 9.2% (Eemian) / 10.2% (Present) to 30.2% (LGM)
  const glacierNorm = Math.max(0, Math.min(1, (climate.glacierCoveragePct - 9.8) / 20.4));
  const tempNorm = Math.max(0, Math.min(1, (climate.tempAnomalyC + 5.8) / 6.9)); // 0 at -5.8°C, 1 at +1.1°C
  const seaLevelNorm = Math.max(0, Math.min(1, (climate.seaLevelM + 125) / 130)); // 0 at -125m, 1 at +5m

  return {
    glacierExtentNormalized: glacierNorm,
    // Lower snowline during glacial periods; higher up mountain peaks during interglacials
    snowlineHeight: 0.75 + (1 - glacierNorm) * 3.4,
    vegetationCoverage: Math.max(0.05, Math.min(1, tempNorm * 0.92 + (1 - glacierNorm) * 0.15)),
    // Higher valley water/river flow during deglaciation & Holocene
    meltwaterLevel: -1.1 + (1 - glacierNorm) * 0.6,
    lakeFreezeFactor: Math.max(0, Math.min(1, (glacierNorm - 0.36) / 0.45)),
    seaLevelM: climate.seaLevelM,
    seaLevelNormalized: seaLevelNorm,
    fogDensity: 0.011 + glacierNorm * 0.008,
    skyTopHex: glacierNorm > 0.5 ? 0x1e3a5f : 0x1d4e89,
    skyHorizonHex: glacierNorm > 0.5 ? 0x9bb7d4 : 0xa5d8ff,
    snowfallIntensity: 0.22 + glacierNorm * 0.78,
  };
}

/**
 * Returns the nearest historical event stage for a given year BP.
 */
export function getActiveEventForYear(yearBP: number): HistoricalEvent {
  const y = clampYearBP(yearBP);
  let best = HISTORICAL_EVENTS[0];
  let bestDist = Math.abs(y - best.yearBP);
  for (const ev of HISTORICAL_EVENTS) {
    const dist = Math.abs(y - ev.yearBP);
    if (dist < bestDist) {
      best = ev;
      bestDist = dist;
    }
  }
  return best;
}

/**
 * Returns animals that existed during the specified year BP (startBP >= yearBP >= endBP).
 */
export function getActiveAnimalsAtYear(yearBP: number): IceAgeAnimal[] {
  const y = clampYearBP(yearBP);
  return ICE_AGE_ANIMALS.filter((animal) => y <= animal.startBP && y >= animal.endBP);
}

/**
 * Evaluates a student quiz answer and returns correctness + educational feedback.
 */
export function gradeQuizAnswer(
  questionId: string,
  selectedIndex: number
): { correct: boolean; correctIndex: number; explanation: string } {
  const question = QUIZ_QUESTIONS.find((q) => q.id === questionId);
  if (!question) {
    return { correct: false, correctIndex: -1, explanation: 'Question not found.' };
  }
  return {
    correct: selectedIndex === question.correctIndex,
    correctIndex: question.correctIndex,
    explanation: question.explanation,
  };
}

export interface QuizTopicStat {
  topic: string;
  correct: number;
  total: number;
}

export interface QuizSummaryResult {
  totalQuestions: number;
  answeredCount: number;
  correctCount: number;
  accuracyPct: number;
  masteryLabel: string;
  topicBreakdown: QuizTopicStat[];
}

/**
 * Computes full quiz summary metrics and per-topic breakdown from selected answers.
 */
export function computeQuizSummary(selectedAnswers: Record<string, number>): QuizSummaryResult {
  const totalQuestions = QUIZ_QUESTIONS.length;
  let answeredCount = 0;
  let correctCount = 0;
  const topicMap = new Map<string, { correct: number; total: number }>();

  for (const q of QUIZ_QUESTIONS) {
    const entry = topicMap.get(q.topic) ?? { correct: 0, total: 0 };
    entry.total += 1;

    const chosen = selectedAnswers[q.id];
    if (chosen !== undefined) {
      answeredCount += 1;
      if (chosen === q.correctIndex) {
        correctCount += 1;
        entry.correct += 1;
      }
    }
    topicMap.set(q.topic, entry);
  }

  const accuracyPct = totalQuestions === 0 ? 0 : Math.round((correctCount / totalQuestions) * 100);
  let masteryLabel = 'Ice Age Explorer';
  if (accuracyPct >= 88) {
    masteryLabel = 'Lead Paleoclimatologist';
  } else if (accuracyPct >= 63) {
    masteryLabel = 'Glaciology Researcher';
  } else if (accuracyPct >= 38) {
    masteryLabel = 'Field Expedition Student';
  }

  const topicBreakdown: QuizTopicStat[] = Array.from(topicMap.entries()).map(([topic, stats]) => ({
    topic,
    correct: stats.correct,
    total: stats.total,
  }));

  return {
    totalQuestions,
    answeredCount,
    correctCount,
    accuracyPct,
    masteryLabel,
    topicBreakdown,
  };
}

function escapeCsvCell(value: string | number): string {
  const str = String(value);
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/**
 * Generates RFC 4180 CSV content for the currently viewed Climate Laboratory data
 * (temperature anomalies, CO2 levels, sea-level change, and optional comparison rows).
 */
export function buildClimateCsvContent(options?: {
  rows?: ClimateDataPoint[];
  viewContext?: string;
}): string {
  const rows = options?.rows && options.rows.length > 0 ? options.rows : CLIMATE_SERIES;
  const viewContext = options?.viewContext ?? 'Full Paleoclimate Series (26,000 BP to Present)';

  const headers = [
    'Year BP',
    'Period Label',
    'Climate Stage',
    'Temperature Anomaly (°C vs 1961–1990 Baseline)',
    'Temperature Uncertainty (±°C)',
    'Estimated Global Mean Temperature (°C)',
    'Atmospheric CO2 (ppm)',
    'Sea-Level Change (m vs Present)',
    'Land Glacier Coverage (%)',
    'Estimated Ice Area (Million km²)',
    'Exported View Context',
  ];

  const lines = [headers.map(escapeCsvCell).join(',')];

  for (const row of rows) {
    lines.push(
      [
        row.yearBP,
        row.label,
        row.periodName,
        row.tempAnomalyC,
        row.tempUncertaintyC,
        estimateGlobalMeanTempC(row.tempAnomalyC),
        row.co2Ppm,
        row.seaLevelM,
        row.glacierCoveragePct,
        row.iceAreaMillionKm2,
        viewContext,
      ]
        .map(escapeCsvCell)
        .join(',')
    );
  }

  return lines.join('\r\n');
}

