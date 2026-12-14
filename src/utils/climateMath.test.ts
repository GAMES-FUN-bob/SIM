import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildClimateCsvContent,
  clampYearBP,
  computeQuizSummary,
  estimateGlobalMeanTempC,
  formatYearBP,
  getActiveAnimalsAtYear,
  getActiveEventForYear,
  getLandscapeParameters,
  gradeQuizAnswer,
  interpolateClimateAtYear,
} from './climateMath';

test('clampYearBP restricts simulation range to 0..125000', () => {
  assert.equal(clampYearBP(150000), 125000);
  assert.equal(clampYearBP(-500), 0);
  assert.equal(clampYearBP(11700), 11700);
});

test('interpolateClimateAtYear reproduces Eemian, LGM peak, and Present Day benchmarks', () => {
  const eemian = interpolateClimateAtYear(125000);
  assert.equal(eemian.tempAnomalyC, 1.1);
  assert.equal(eemian.seaLevelM, 5);
  assert.ok(eemian.glacierCoveragePct < 10);

  const lgm = interpolateClimateAtYear(21000);
  assert.equal(lgm.tempAnomalyC, -5.8);
  assert.equal(lgm.seaLevelM, -125);
  assert.equal(lgm.co2Ppm, 186);
  assert.ok(lgm.glacierCoveragePct > 29);

  const present = interpolateClimateAtYear(0);
  assert.equal(present.seaLevelM, 0);
  assert.equal(present.co2Ppm, 422);
  assert.ok(present.glacierCoveragePct < 11);
});

test('Younger Dryas shows a cold reversal compared to 14,000 BP Bølling-Allerød', () => {
  const preYD = interpolateClimateAtYear(14000);
  const midYD = interpolateClimateAtYear(12200);
  const holocene = interpolateClimateAtYear(11700);

  assert.ok(midYD.tempAnomalyC < preYD.tempAnomalyC, 'Younger Dryas should cool relative to 14,000 BP');
  assert.ok(holocene.tempAnomalyC > midYD.tempAnomalyC, 'Holocene onset should warm sharply after Younger Dryas');
});

test('getLandscapeParameters expands glaciers at LGM and boosts vegetation in Holocene', () => {
  const lgmLandscape = getLandscapeParameters(21000);
  const holoceneLandscape = getLandscapeParameters(6000);

  assert.ok(lgmLandscape.glacierExtentNormalized > 0.9);
  assert.ok(holoceneLandscape.glacierExtentNormalized < 0.1);
  assert.ok(holoceneLandscape.vegetationCoverage > lgmLandscape.vegetationCoverage);
  assert.ok(lgmLandscape.lakeFreezeFactor > holoceneLandscape.lakeFreezeFactor);
});

test('getActiveAnimalsAtYear enforces historical survival windows accurately', () => {
  const at25k = getActiveAnimalsAtYear(25000).map((a) => a.id);
  assert.ok(at25k.includes('cave-bear'), 'Cave bear existed at 25,000 BP');

  const at21k = getActiveAnimalsAtYear(21000).map((a) => a.id);
  assert.ok(!at21k.includes('cave-bear'), 'Cave bear was extinct by ~24,000 BP');
  assert.ok(at21k.includes('woolly-mammoth'));
  assert.ok(at21k.includes('woolly-rhinoceros'));

  const at4k = getActiveAnimalsAtYear(4000).map((a) => a.id);
  assert.ok(at4k.includes('woolly-mammoth'), 'Wrangel Island mammoth survived to ~4,000 BP');
  assert.ok(!at4k.includes('saber-toothed-cat'), 'Smilodon was extinct by ~10,000 BP');

  const present = getActiveAnimalsAtYear(0).map((a) => a.id);
  assert.deepEqual(present.sort(), ['musk-ox', 'reindeer']);
});

test('getActiveEventForYear and formatting helpers match key stages', () => {
  assert.equal(getActiveEventForYear(11700).id, 'holocene-start');
  assert.equal(getActiveEventForYear(21000).id, 'lgm-peak');
  assert.equal(formatYearBP(0), 'Present Day');
  assert.equal(estimateGlobalMeanTempC(-5.8), 8.2);
});

test('gradeQuizAnswer verifies correct and incorrect choices', () => {
  const right = gradeQuizAnswer('q3', 0);
  assert.equal(right.correct, true);
  assert.ok(right.explanation.includes('11,700'));

  const wrong = gradeQuizAnswer('q3', 2);
  assert.equal(wrong.correct, false);
  assert.equal(wrong.correctIndex, 0);
});

test('computeQuizSummary calculates score, mastery tier, and topic breakdown', () => {
  const summary = computeQuizSummary({
    q1: 0,
    q2: 0,
    q3: 0,
    q4: 0,
    q5: 0,
    q6: 0,
    q7: 0,
    q8: 1, // incorrect
  });
  assert.equal(summary.totalQuestions, 8);
  assert.equal(summary.answeredCount, 8);
  assert.equal(summary.correctCount, 7);
  assert.equal(summary.accuracyPct, 88);
  assert.equal(summary.masteryLabel, 'Lead Paleoclimatologist');
  assert.ok(summary.topicBreakdown.length >= 5);
});

test('buildClimateCsvContent outputs properly formatted RFC 4180 CSV rows', () => {
  const csv = buildClimateCsvContent({
    rows: [interpolateClimateAtYear(21000), interpolateClimateAtYear(0)],
    viewContext: 'Period Comparison (21,000 BP vs Present Day)',
  });
  const lines = csv.split('\r\n');
  assert.equal(lines.length, 3);
  assert.ok(lines[0].includes('Temperature Anomaly'));
  assert.ok(lines[0].includes('Atmospheric CO2 (ppm)'));
  assert.ok(lines[0].includes('Sea-Level Change (m vs Present)'));
  assert.ok(lines[1].includes('21000,"21,000 years ago",Last Glacial Maximum,-5.8'));
  assert.ok(lines[2].includes('0,Present Day,Modern Interglacial,0.9'));
});

