export const HEALTH_STATUS_PULSE_SOURCES = {
  amazfit: 'Amazfit / Zepp',
  omron: 'Omron',
  manual: 'Đếm tay',
  other: 'Thiết bị khác',
} as const;

export type HealthStatusPulseSource = keyof typeof HEALTH_STATUS_PULSE_SOURCES;

export const HEALTH_STATUS_GLUCOSE_UNITS = {
  'mmol/L': 'mmol/L',
  'mg/dL': 'mg/dL',
} as const;

export type HealthStatusGlucoseUnit = keyof typeof HEALTH_STATUS_GLUCOSE_UNITS;

export const HEALTH_STATUS_GLUCOSE_CONTEXTS = {
  symptomatic: 'Khi có triệu chứng',
  fasting: 'Lúc đói',
  before_meal: 'Trước ăn',
  after_meal: 'Sau ăn',
  recheck: 'Đo lại',
} as const;

export type HealthStatusGlucoseContext = keyof typeof HEALTH_STATUS_GLUCOSE_CONTEXTS;

export const HEALTH_STATUS_GLUCOSE_SOURCES = {
  yuwell_582: 'Yuwell 582',
  other_meter: 'Máy khác',
} as const;

export type HealthStatusGlucoseSource = keyof typeof HEALTH_STATUS_GLUCOSE_SOURCES;

export const GLUCOSE_MG_PER_MMOL = 18;
export const LOW_SELF_GLUCOSE_MMOL = 3.9;

export interface HealthStatusFollowUp {
  id: string;
  time: string;
  glucose?: number;
  glucoseUnit?: HealthStatusGlucoseUnit;
  pulse?: number;
  afterFoodOrDrink?: boolean;
  symptomsRelieved?: boolean;
  note?: string;
}

export interface HealthStatusEntry {
  id: string;
  profileId: string;
  date: string;
  time: string;
  tags: string[];
  note: string;
  pulse?: number;
  pulseSource?: HealthStatusPulseSource;
  temperature?: number;
  durationMinutes?: number;
  followUpPulse?: number;
  followUpAfterMinutes?: number;
  glucose?: number;
  glucoseUnit?: HealthStatusGlucoseUnit;
  glucoseContext?: HealthStatusGlucoseContext;
  glucoseSource?: HealthStatusGlucoseSource;
  lastMealTime?: string;
  coffeeTime?: string;
  followUps?: HealthStatusFollowUp[];
  recordedBy: string;
}

export interface HomeGlucosePoint {
  pointId: string;
  entryId: string;
  isFollowUp: boolean;
  date: string;
  time: string;
  sortKey: string;
  value: number;
  unit: HealthStatusGlucoseUnit;
  mmol: number;
  mgDl: number;
  context: HealthStatusGlucoseContext | 'unspecified';
  source?: HealthStatusGlucoseSource;
  isLow: boolean;
  tags: string[];
  pulse?: number;
  lastMealTime?: string;
  coffeeTime?: string;
  afterFoodOrDrink?: boolean;
  symptomsRelieved?: boolean;
  note: string;
  entry: HealthStatusEntry;
}

const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

export function isHealthStatusProfileId(value: unknown): value is string {
  return typeof value === 'string' && /^[a-zA-Z0-9_-]{1,100}$/.test(value);
}

function isOptionalReading(value: unknown, min: number, max: number, integer = true) {
  return value === undefined || (
    typeof value === 'number' && Number.isFinite(value) &&
    value >= min && value <= max && (!integer || Number.isInteger(value))
  );
}

function isOptionalTime(value: unknown): boolean {
  return value === undefined || (typeof value === 'string' && TIME_PATTERN.test(value));
}

function isValidGlucosePair(value: unknown, unit: unknown): boolean {
  if (value === undefined) return unit === undefined;
  if (typeof unit !== 'string' || !Object.hasOwn(HEALTH_STATUS_GLUCOSE_UNITS, unit)) return false;
  if (typeof value !== 'number' || !Number.isFinite(value)) return false;
  return unit === 'mg/dL' ? (value >= 18 && value <= 900) : (value >= 1 && value <= 50);
}

export function isHealthStatusFollowUp(value: unknown): value is HealthStatusFollowUp {
  if (!value || typeof value !== 'object') return false;
  const fu = value as Partial<HealthStatusFollowUp>;
  if (
    typeof fu.id !== 'string' || !/^fu-[a-zA-Z0-9-]{1,60}$/.test(fu.id) ||
    typeof fu.time !== 'string' || !TIME_PATTERN.test(fu.time) ||
    !isValidGlucosePair(fu.glucose, fu.glucoseUnit) ||
    !isOptionalReading(fu.pulse, 1, 350) ||
    (fu.afterFoodOrDrink !== undefined && typeof fu.afterFoodOrDrink !== 'boolean') ||
    (fu.symptomsRelieved !== undefined && typeof fu.symptomsRelieved !== 'boolean') ||
    (fu.note !== undefined && (typeof fu.note !== 'string' || fu.note.length > 300))
  ) {
    return false;
  }
  return Boolean(
    fu.glucose !== undefined ||
    fu.pulse !== undefined ||
    fu.afterFoodOrDrink ||
    fu.symptomsRelieved ||
    fu.note?.trim()
  );
}

export function isHealthStatusEntry(value: unknown): value is HealthStatusEntry {
  if (!value || typeof value !== 'object') return false;
  const entry = value as Partial<HealthStatusEntry>;
  if (
    typeof entry.id !== 'string' || !/^hs-[a-zA-Z0-9-]{1,80}$/.test(entry.id) ||
    !isHealthStatusProfileId(entry.profileId) ||
    typeof entry.date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(entry.date) ||
    typeof entry.time !== 'string' || !TIME_PATTERN.test(entry.time) ||
    !Array.isArray(entry.tags) || entry.tags.length > 30 ||
    !entry.tags.every(t => typeof t === 'string' && t.length > 0 && t.length <= 150) ||
    typeof entry.note !== 'string' || entry.note.length > 1000 ||
    typeof entry.recordedBy !== 'string' || entry.recordedBy.length > 100 ||
    !isOptionalReading(entry.pulse, 1, 350) ||
    !isOptionalReading(entry.temperature, 20, 50, false) ||
    !isOptionalReading(entry.durationMinutes, 1, 10080) ||
    !isOptionalReading(entry.followUpPulse, 1, 350) ||
    !isOptionalReading(entry.followUpAfterMinutes, 1, 1440) ||
    (entry.followUpAfterMinutes !== undefined && entry.followUpPulse === undefined) ||
    (entry.pulseSource !== undefined && (
      entry.pulse === undefined || !Object.hasOwn(HEALTH_STATUS_PULSE_SOURCES, entry.pulseSource)
    )) ||
    !isValidGlucosePair(entry.glucose, entry.glucoseUnit) ||
    (entry.glucoseContext !== undefined && (
      entry.glucose === undefined || !Object.hasOwn(HEALTH_STATUS_GLUCOSE_CONTEXTS, entry.glucoseContext)
    )) ||
    (entry.glucoseSource !== undefined && (
      entry.glucose === undefined || !Object.hasOwn(HEALTH_STATUS_GLUCOSE_SOURCES, entry.glucoseSource)
    )) ||
    !isOptionalTime(entry.lastMealTime) ||
    !isOptionalTime(entry.coffeeTime) ||
    (entry.followUps !== undefined && (
      !Array.isArray(entry.followUps) ||
      entry.followUps.length > 10 ||
      !entry.followUps.every(isHealthStatusFollowUp)
    ))
  ) return false;

  const date = new Date(`${entry.date}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === entry.date &&
    Boolean(
      entry.tags.length ||
      entry.note.trim() ||
      entry.pulse !== undefined ||
      entry.temperature !== undefined ||
      entry.followUpPulse !== undefined ||
      entry.glucose !== undefined ||
      (entry.followUps && entry.followUps.length > 0)
    );
}

export function glucoseToMmol(value: number, unit: HealthStatusGlucoseUnit): number {
  const raw = unit === 'mg/dL' ? value / GLUCOSE_MG_PER_MMOL : value;
  return Math.round(raw * 100) / 100;
}

export function glucoseToMgDl(value: number, unit: HealthStatusGlucoseUnit): number {
  const raw = unit === 'mmol/L' ? value * GLUCOSE_MG_PER_MMOL : value;
  return Math.round(raw);
}

export function formatGlucoseNumber(value: number, unit: HealthStatusGlucoseUnit): string {
  if (unit === 'mg/dL') return String(Math.round(value));
  const rounded = Math.round(value * 100) / 100;
  return Number.isInteger(rounded) ? rounded.toFixed(1) : String(rounded);
}

export function formatGlucoseReading(
  value: number,
  unit: HealthStatusGlucoseUnit,
  includeConverted = true,
): string {
  const original = `${formatGlucoseNumber(value, unit)} ${unit}`;
  if (!includeConverted) return original;
  if (unit === 'mmol/L') {
    return `${original} (${glucoseToMgDl(value, unit)} mg/dL)`;
  }
  return `${original} (${formatGlucoseNumber(glucoseToMmol(value, unit), 'mmol/L')} mmol/L)`;
}

export function isLowSelfMeasuredGlucose(value: number, unit: HealthStatusGlucoseUnit): boolean {
  return glucoseToMmol(value, unit) < LOW_SELF_GLUCOSE_MMOL;
}

export function formatFollowUpSummary(fu: HealthStatusFollowUp): string {
  const parts: string[] = [`Đo lại lúc ${fu.time}`];
  if (fu.glucose !== undefined && fu.glucoseUnit) {
    const lowTag = isLowSelfMeasuredGlucose(fu.glucose, fu.glucoseUnit) ? ' [Thấp]' : '';
    parts.push(`ĐH ${formatGlucoseReading(fu.glucose, fu.glucoseUnit)}${lowTag}`);
  }
  if (fu.pulse !== undefined) parts.push(`Mạch ${fu.pulse} l/p`);
  if (fu.afterFoodOrDrink) parts.push('Đã ăn/uống');
  if (fu.symptomsRelieved) parts.push('Triệu chứng đã dịu');
  if (fu.note?.trim()) parts.push(fu.note.trim());
  return parts.join(' - ');
}

export function describeHealthStatus(entry: HealthStatusEntry): string {
  const source = entry.pulseSource ? ` (${HEALTH_STATUS_PULSE_SOURCES[entry.pulseSource]})` : '';
  const glucosePart = entry.glucose !== undefined && entry.glucoseUnit
    ? [
        `Đường huyết tự đo ${formatGlucoseReading(entry.glucose, entry.glucoseUnit)}`,
        entry.glucoseContext ? HEALTH_STATUS_GLUCOSE_CONTEXTS[entry.glucoseContext] : '',
        entry.glucoseSource ? HEALTH_STATUS_GLUCOSE_SOURCES[entry.glucoseSource] : '',
        isLowSelfMeasuredGlucose(entry.glucose, entry.glucoseUnit) ? 'Điểm đo thấp' : '',
      ].filter(Boolean).join(', ')
    : '';
  const followUpParts = (entry.followUps ?? []).map(formatFollowUpSummary);
  return [
    ...entry.tags,
    glucosePart,
    entry.pulse !== undefined ? `Mạch ${entry.pulse} lần/phút${source}` : '',
    entry.followUpPulse !== undefined
      ? `Mạch đo lại ${entry.followUpPulse} lần/phút${entry.followUpAfterMinutes ? ` sau ${entry.followUpAfterMinutes} phút` : ''}`
      : '',
    ...followUpParts,
    entry.lastMealTime ? `Ăn gần nhất ${entry.lastMealTime}` : '',
    entry.coffeeTime ? `Uống cà phê ${entry.coffeeTime}` : '',
    entry.temperature !== undefined ? `Nhiệt độ ${entry.temperature} °C` : '',
    entry.durationMinutes !== undefined ? `Kéo dài ${entry.durationMinutes} phút` : '',
    entry.note.trim(),
  ].filter(Boolean).join(' · ');
}

export function extractHomeGlucosePoints(entries: HealthStatusEntry[]): HomeGlucosePoint[] {
  const points: HomeGlucosePoint[] = [];
  for (const entry of entries) {
    if (entry.glucose !== undefined && entry.glucoseUnit) {
      const mmol = glucoseToMmol(entry.glucose, entry.glucoseUnit);
      const mgDl = glucoseToMgDl(entry.glucose, entry.glucoseUnit);
      points.push({
        pointId: entry.id,
        entryId: entry.id,
        isFollowUp: false,
        date: entry.date,
        time: entry.time,
        sortKey: `${entry.date}T${entry.time}:00`,
        value: entry.glucose,
        unit: entry.glucoseUnit,
        mmol,
        mgDl,
        context: entry.glucoseContext ?? 'unspecified',
        source: entry.glucoseSource,
        isLow: mmol < LOW_SELF_GLUCOSE_MMOL,
        tags: entry.tags,
        pulse: entry.pulse,
        lastMealTime: entry.lastMealTime,
        coffeeTime: entry.coffeeTime,
        note: entry.note,
        entry,
      });
    }
    for (const fu of entry.followUps ?? []) {
      if (fu.glucose !== undefined && fu.glucoseUnit) {
        const mmol = glucoseToMmol(fu.glucose, fu.glucoseUnit);
        const mgDl = glucoseToMgDl(fu.glucose, fu.glucoseUnit);
        points.push({
          pointId: `${entry.id}:${fu.id}`,
          entryId: entry.id,
          isFollowUp: true,
          date: entry.date,
          time: fu.time,
          sortKey: `${entry.date}T${fu.time}:01`,
          value: fu.glucose,
          unit: fu.glucoseUnit,
          mmol,
          mgDl,
          context: 'recheck',
          source: entry.glucoseSource,
          isLow: mmol < LOW_SELF_GLUCOSE_MMOL,
          tags: entry.tags,
          pulse: fu.pulse,
          lastMealTime: entry.lastMealTime,
          coffeeTime: entry.coffeeTime,
          afterFoodOrDrink: fu.afterFoodOrDrink,
          symptomsRelieved: fu.symptomsRelieved,
          note: fu.note?.trim() || entry.note,
          entry,
        });
      }
    }
  }
  return points.sort((a, b) => a.sortKey.localeCompare(b.sortKey) || a.pointId.localeCompare(b.pointId));
}
