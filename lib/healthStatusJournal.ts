export const HEALTH_STATUS_PULSE_SOURCES = {
  amazfit: 'Amazfit / Zepp',
  omron: 'Omron',
  manual: 'Đếm tay',
  other: 'Thiết bị khác',
} as const;

export type HealthStatusPulseSource = keyof typeof HEALTH_STATUS_PULSE_SOURCES;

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
  recordedBy: string;
}

export function isHealthStatusProfileId(value: unknown): value is string {
  return typeof value === 'string' && /^[a-zA-Z0-9_-]{1,100}$/.test(value);
}

function isOptionalReading(value: unknown, min: number, max: number, integer = true) {
  return value === undefined || (
    typeof value === 'number' && Number.isFinite(value) &&
    value >= min && value <= max && (!integer || Number.isInteger(value))
  );
}

export function isHealthStatusEntry(value: unknown): value is HealthStatusEntry {
  if (!value || typeof value !== 'object') return false;
  const entry = value as Partial<HealthStatusEntry>;
  if (
    typeof entry.id !== 'string' || !/^hs-[a-zA-Z0-9-]{1,80}$/.test(entry.id) ||
    !isHealthStatusProfileId(entry.profileId) ||
    typeof entry.date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(entry.date) ||
    typeof entry.time !== 'string' || !/^([01]\d|2[0-3]):[0-5]\d$/.test(entry.time) ||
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
    ))
  ) return false;

  const date = new Date(`${entry.date}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === entry.date &&
    Boolean(entry.tags.length || entry.note.trim() || entry.pulse !== undefined ||
      entry.temperature !== undefined || entry.followUpPulse !== undefined);
}

export function describeHealthStatus(entry: HealthStatusEntry): string {
  const source = entry.pulseSource ? ` (${HEALTH_STATUS_PULSE_SOURCES[entry.pulseSource]})` : '';
  return [
    ...entry.tags,
    entry.pulse !== undefined ? `Mạch ${entry.pulse} lần/phút${source}` : '',
    entry.followUpPulse !== undefined
      ? `Mạch đo lại ${entry.followUpPulse} lần/phút${entry.followUpAfterMinutes ? ` sau ${entry.followUpAfterMinutes} phút` : ''}`
      : '',
    entry.temperature !== undefined ? `Nhiệt độ ${entry.temperature} °C` : '',
    entry.durationMinutes !== undefined ? `Kéo dài ${entry.durationMinutes} phút` : '',
    entry.note.trim(),
  ].filter(Boolean).join(' · ');
}
