import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { test } from 'node:test';
import {
  describeHealthStatus,
  extractHomeGlucosePoints,
  formatGlucoseReading,
  glucoseToMgDl,
  glucoseToMmol,
  isHealthStatusEntry,
  isLowSelfMeasuredGlucose,
  type HealthStatusEntry,
} from '../lib/healthStatusJournal';

function baseEntry(overrides: Partial<HealthStatusEntry> = {}): HealthStatusEntry {
  return {
    id: 'hs-20261214-001',
    profileId: 'father',
    date: '2026-12-14',
    time: '16:45',
    tags: ['Bủn rủn', 'Run tay', 'Vã mồ hôi'],
    note: '',
    recordedBy: 'Thành Long',
    ...overrides,
  };
}

test('validates symptom-only, capillary glucose, and multi-reading follow-up episodes', () => {
  // Symptom-only without meter
  assert.equal(isHealthStatusEntry(baseEntry()), true);

  // Glucose-only in mmol/L (no symptoms needed)
  assert.equal(
    isHealthStatusEntry(
      baseEntry({
        tags: [],
        glucose: 4.8,
        glucoseUnit: 'mmol/L',
        glucoseContext: 'fasting',
        glucoseSource: 'yuwell_582',
      })
    ),
    true
  );

  // Episode with capillary glucose in mg/dL, meal/coffee times, and follow-ups
  const full = baseEntry({
    glucose: 68,
    glucoseUnit: 'mg/dL',
    glucoseContext: 'symptomatic',
    glucoseSource: 'yuwell_582',
    pulse: 108,
    pulseSource: 'amazfit',
    lastMealTime: '12:15',
    coffeeTime: '08:30',
    followUps: [
      {
        id: 'fu-recheck-1',
        time: '17:02',
        glucose: 95,
        glucoseUnit: 'mg/dL',
        pulse: 86,
        afterFoodOrDrink: true,
        symptomsRelieved: true,
        note: 'Uống 15g đường nhanh rồi nghỉ',
      },
    ],
  });
  assert.equal(isHealthStatusEntry(full), true);

  // Reject invalid glucose unit/value combinations
  assert.equal(isHealthStatusEntry(baseEntry({ glucose: 4.8 })), false);
  assert.equal(isHealthStatusEntry(baseEntry({ glucose: 4.8, glucoseUnit: 'mg/dL' })), false); // out of mg/dL range (18..900)
  assert.equal(isHealthStatusEntry(baseEntry({ glucose: 85, glucoseUnit: 'mmol/L' })), false); // out of mmol/L range (1..50)
  assert.equal(isHealthStatusEntry(baseEntry({ glucoseContext: 'fasting' })), false); // context without glucose
  assert.equal(isHealthStatusEntry(baseEntry({ lastMealTime: '25:00' })), false);
  assert.equal(
    isHealthStatusEntry(
      baseEntry({
        followUps: [{ id: 'fu-empty', time: '17:00' }],
      })
    ),
    false
  );
});

test('preserves original glucose value/unit while converting accurately and flagging low readings', () => {
  assert.equal(glucoseToMgDl(4.6, 'mmol/L'), 83);
  assert.equal(glucoseToMmol(83, 'mg/dL'), 4.61);
  assert.equal(formatGlucoseReading(4.6, 'mmol/L'), '4.6 mmol/L (83 mg/dL)');
  assert.equal(formatGlucoseReading(68, 'mg/dL'), '68 mg/dL (3.78 mmol/L)');

  assert.equal(isLowSelfMeasuredGlucose(3.8, 'mmol/L'), true);
  assert.equal(isLowSelfMeasuredGlucose(3.9, 'mmol/L'), false);
  assert.equal(isLowSelfMeasuredGlucose(69, 'mg/dL'), true);
  assert.equal(isLowSelfMeasuredGlucose(72, 'mg/dL'), false);
});

test('extractHomeGlucosePoints flattens initial and follow-up readings chronologically', () => {
  const episode = baseEntry({
    time: '16:45',
    glucose: 3.7,
    glucoseUnit: 'mmol/L',
    glucoseContext: 'symptomatic',
    glucoseSource: 'yuwell_582',
    pulse: 112,
    followUps: [
      {
        id: 'fu-1',
        time: '17:00',
        glucose: 5.2,
        glucoseUnit: 'mmol/L',
        pulse: 88,
        afterFoodOrDrink: true,
        symptomsRelieved: true,
      },
      {
        id: 'fu-2',
        time: '17:15',
        pulse: 82,
        symptomsRelieved: true,
      },
    ],
  });

  const points = extractHomeGlucosePoints([episode]);
  assert.equal(points.length, 2);
  assert.equal(points[0].time, '16:45');
  assert.equal(points[0].isLow, true);
  assert.equal(points[0].context, 'symptomatic');
  assert.equal(points[1].time, '17:00');
  assert.equal(points[1].isFollowUp, true);
  assert.equal(points[1].isLow, false);
  assert.equal(points[1].context, 'recheck');
  assert.equal(points[1].afterFoodOrDrink, true);
  assert.equal(points[1].symptomsRelieved, true);

  const summary = describeHealthStatus(episode);
  assert.match(summary, /Đường huyết tự đo 3\.7 mmol\/L \(67 mg\/dL\)/);
  assert.match(summary, /Đo lại lúc 17:00/);
  assert.match(summary, /Đã ăn\/uống/);
  assert.match(summary, /Triệu chứng đã dịu/);
});

test('Code.gs isValidHealthStatusJournalEntry matches TypeScript validation rules', () => {
  const codeGs = fs.readFileSync(path.join(process.cwd(), 'Code.gs'), 'utf8');
  const start = codeGs.indexOf('function isValidHealthStatusJournalEntry');
  const end = codeGs.indexOf('function jsonResponse', start);
  assert.ok(start > 0 && end > start, 'Could not locate isValidHealthStatusJournalEntry in Code.gs');

  const fnSource = codeGs.slice(start, end);
  const ctx: { validate?: (entry: unknown) => boolean } = {};
  vm.runInNewContext(`${fnSource}\nvalidate = isValidHealthStatusJournalEntry;`, ctx);
  assert.equal(typeof ctx.validate, 'function');

  const validEpisode = baseEntry({
    glucose: 4.5,
    glucoseUnit: 'mmol/L',
    glucoseContext: 'symptomatic',
    glucoseSource: 'yuwell_582',
    lastMealTime: '12:00',
    coffeeTime: '08:15',
    followUps: [
      {
        id: 'fu-check-1',
        time: '17:05',
        glucose: 5.4,
        glucoseUnit: 'mmol/L',
        pulse: 84,
        afterFoodOrDrink: true,
        symptomsRelieved: true,
      },
    ],
  });
  assert.equal(ctx.validate!(validEpisode), true);
  assert.equal(ctx.validate!(baseEntry({ glucose: 4.5 })), false);
  assert.equal(ctx.validate!(baseEntry({ glucose: 4.5, glucoseUnit: 'mg/dL' })), false);
  assert.equal(ctx.validate!(baseEntry({ coffeeTime: '99:99' })), false);
});
