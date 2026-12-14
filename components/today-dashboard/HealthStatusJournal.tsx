'use client';

import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { ClipboardPlus, Droplet, Pencil, Plus, Trash2 } from 'lucide-react';
import { getVietnamDateStr, getVietnamTimeStr } from '@/lib/config';
import {
  describeHealthStatus,
  formatGlucoseNumber,
  glucoseToMgDl,
  glucoseToMmol,
  HEALTH_STATUS_GLUCOSE_CONTEXTS,
  HEALTH_STATUS_GLUCOSE_SOURCES,
  HEALTH_STATUS_GLUCOSE_UNITS,
  HEALTH_STATUS_PULSE_SOURCES,
  isHealthStatusEntry,
  isLowSelfMeasuredGlucose,
  type HealthStatusEntry,
  type HealthStatusFollowUp,
  type HealthStatusGlucoseContext,
  type HealthStatusGlucoseSource,
  type HealthStatusGlucoseUnit,
  type HealthStatusPulseSource,
} from '@/lib/healthStatusJournal';
import type { FamilyMember, HealthProfileType } from '@/lib/types';
import type { HealthStatusJournal as Journal } from '@/hooks/useHealthStatusJournal';
import { VitalsSymptomSelector } from './VitalsSymptomSelector';

export interface HealthStatusEditRequest {
  entry: HealthStatusEntry;
  addFollowUp?: boolean;
  nonce: number;
}

interface Props {
  journal: Journal;
  profileId: string;
  profileType: HealthProfileType;
  patientName: string;
  recordedBy: string;
  members?: FamilyMember[];
  onChangeRecordedBy?: (name: string) => void;
  historyOnly?: boolean;
  onOpenReport?: () => void;
  editRequest?: HealthStatusEditRequest | null;
  onEditRequestHandled?: () => void;
}

function newestFirst(a: HealthStatusEntry, b: HealthStatusEntry) {
  return `${b.date}T${b.time}`.localeCompare(`${a.date}T${a.time}`) || b.id.localeCompare(a.id);
}

const inputClass = 'min-h-11 w-full rounded-lg border border-slate-300 bg-white px-2 text-base';

function freshEntry(profileId: string, recordedBy: string): HealthStatusEntry {
  const now = new Date();
  return {
    id: `hs-${crypto.randomUUID()}`,
    profileId,
    recordedBy,
    date: getVietnamDateStr(now),
    time: getVietnamTimeStr(now),
    tags: [],
    note: '',
  };
}

function freshFollowUp(defaultUnit: HealthStatusGlucoseUnit = 'mmol/L'): HealthStatusFollowUp {
  return {
    id: `fu-${crypto.randomUUID().slice(0, 12)}`,
    time: getVietnamTimeStr(new Date()),
    glucoseUnit: defaultUnit,
  };
}

function sanitizeEntryForSave(raw: HealthStatusEntry): HealthStatusEntry {
  const hasGlucose = raw.glucose !== undefined;
  const glucoseUnit: HealthStatusGlucoseUnit | undefined = hasGlucose
    ? (raw.glucoseUnit ?? 'mmol/L')
    : undefined;
  const cleanedFollowUps: HealthStatusFollowUp[] = (raw.followUps ?? [])
    .map((fu): HealthStatusFollowUp => {
      const hasFuGlucose = fu.glucose !== undefined;
      const cleaned: HealthStatusFollowUp = {
        id: fu.id,
        time: fu.time,
      };
      if (hasFuGlucose) {
        cleaned.glucose = fu.glucose;
        cleaned.glucoseUnit = fu.glucoseUnit ?? glucoseUnit ?? 'mmol/L';
      }
      if (fu.pulse !== undefined) cleaned.pulse = fu.pulse;
      if (fu.afterFoodOrDrink) cleaned.afterFoodOrDrink = true;
      if (fu.symptomsRelieved) cleaned.symptomsRelieved = true;
      if (fu.note && fu.note.trim()) cleaned.note = fu.note.trim();
      return cleaned;
    })
    .filter((fu) =>
      fu.glucose !== undefined ||
      fu.pulse !== undefined ||
      fu.afterFoodOrDrink ||
      fu.symptomsRelieved ||
      Boolean(fu.note)
    );

  return {
    ...raw,
    pulseSource: raw.pulse === undefined ? undefined : raw.pulseSource,
    followUpAfterMinutes: raw.followUpPulse === undefined ? undefined : raw.followUpAfterMinutes,
    glucose: hasGlucose ? raw.glucose : undefined,
    glucoseUnit,
    glucoseContext: hasGlucose ? raw.glucoseContext : undefined,
    glucoseSource: hasGlucose ? raw.glucoseSource : undefined,
    lastMealTime: raw.lastMealTime?.trim() ? raw.lastMealTime.trim() : undefined,
    coffeeTime: raw.coffeeTime?.trim() ? raw.coffeeTime.trim() : undefined,
    followUps: cleanedFollowUps.length > 0 ? cleanedFollowUps : undefined,
    note: raw.note.trim(),
  };
}

export function HealthStatusJournal({
  journal,
  profileId,
  profileType,
  patientName,
  recordedBy,
  members = [],
  onChangeRecordedBy,
  historyOnly,
  onOpenReport,
  editRequest,
  onEditRequestHandled,
}: Props) {
  const id = useId();
  const [entry, setEntry] = useState<HealthStatusEntry>();
  const [isEditingExisting, setIsEditingExisting] = useState(false);
  const [glucoseUnitDraft, setGlucoseUnitDraft] = useState<HealthStatusGlucoseUnit>('mmol/L');
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string }>();
  const [isSaving, setIsSaving] = useState(false);
  const isSavingRef = useRef(false);
  const [filterDate, setFilterDate] = useState('');
  const [filterText, setFilterText] = useState('');
  const [limit, setLimit] = useState(10);
  const headingRef = useRef<HTMLDivElement>(null);

  const edit = (initial?: HealthStatusEntry, appendFollowUp = false) => {
    setFeedback(undefined);
    const base = initial
      ? {
          ...initial,
          tags: [...initial.tags],
          followUps: initial.followUps ? initial.followUps.map(fu => ({ ...fu })) : undefined,
        }
      : freshEntry(profileId, recordedBy);
    const defaultUnit = base.glucoseUnit ?? 'mmol/L';
    setGlucoseUnitDraft(defaultUnit);
    if (appendFollowUp) {
      base.followUps = [...(base.followUps ?? []), freshFollowUp(defaultUnit)];
    }
    setDetailsOpen(Boolean(
      initial && (
        initial.lastMealTime ||
        initial.coffeeTime ||
        initial.temperature !== undefined ||
        initial.durationMinutes !== undefined ||
        initial.followUpPulse !== undefined
      )
    ));
    setIsEditingExisting(Boolean(initial));
    setEntry(base);
    if (initial) headingRef.current?.scrollIntoView?.({ block: 'start' });
  };

  useEffect(() => {
    if (!isEditingExisting) {
      setEntry(current => current ? { ...current, recordedBy } : current);
    }
  }, [recordedBy, isEditingExisting]);

  useEffect(() => {
    if (!editRequest) return;
    edit(editRequest.entry, Boolean(editRequest.addFollowUp));
    onEditRequestHandled?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editRequest?.nonce]);

  const update = (patch: Partial<HealthStatusEntry>) =>
    setEntry(current => current ? { ...current, ...patch } : current);

  const updateFollowUp = (fuId: string, patch: Partial<HealthStatusFollowUp>) => {
    setEntry(current => {
      if (!current) return current;
      const list = (current.followUps ?? []).map(fu =>
        fu.id === fuId ? { ...fu, ...patch } : fu
      );
      return { ...current, followUps: list };
    });
  };

  const addFollowUpRow = () => {
    setEntry(current => {
      if (!current) return current;
      const existing = current.followUps ?? [];
      if (existing.length >= 10) return current;
      return {
        ...current,
        followUps: [...existing, freshFollowUp(current.glucoseUnit ?? glucoseUnitDraft)],
      };
    });
  };

  const removeFollowUpRow = (fuId: string) => {
    setEntry(current => {
      if (!current) return current;
      const remaining = (current.followUps ?? []).filter(fu => fu.id !== fuId);
      return { ...current, followUps: remaining.length > 0 ? remaining : undefined };
    });
  };

  const numberField = (
    name: 'pulse' | 'temperature' | 'durationMinutes' | 'followUpPulse' | 'followUpAfterMinutes',
    label: string, max: number, min = 1, step = 1,
  ) => (
    <label className="min-w-0 text-sm font-semibold text-slate-700">
      {label}
      <input className={inputClass} type="number" min={min} max={max} step={step}
        inputMode={step === 1 ? 'numeric' : 'decimal'} value={entry?.[name] ?? ''}
        onChange={event => update({ [name]: event.target.value === '' ? undefined : Number(event.target.value) })} />
    </label>
  );

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!entry || isSavingRef.current) return;
    const clean = sanitizeEntryForSave(entry);
    if (!isHealthStatusEntry(clean)) {
      setFeedback({ ok: false, text: 'Chọn một trạng thái, nhập ghi chú hoặc thêm một số đo hợp lệ.' });
      return;
    }
    isSavingRef.current = true;
    setIsSaving(true);
    setFeedback(undefined);
    try {
      if (await journal.save(clean)) {
        setEntry(undefined);
        setFeedback({ ok: true, text: `Đã lưu trạng thái của ${patientName}.` });
      } else {
        setFeedback({ ok: false, text: 'Chưa xác nhận được trên Google Sheets. Nội dung vẫn còn, bạn có thể bấm lưu lại.' });
      }
    } finally {
      setIsSaving(false);
      isSavingRef.current = false;
    }
  };

  const normalizedFilter = filterText.trim().toLocaleLowerCase('vi');
  const visible = journal.entries.filter(row =>
    (!filterDate || row.date === filterDate) &&
    (!normalizedFilter || describeHealthStatus(row).toLocaleLowerCase('vi').includes(normalizedFilter))
  ).sort(newestFirst);

  const activeGlucoseUnit: HealthStatusGlucoseUnit = entry?.glucoseUnit ?? glucoseUnitDraft;
  const hasEntryGlucose = entry?.glucose !== undefined && Number.isFinite(entry.glucose);
  const entryGlucoseLow = hasEntryGlucose && isLowSelfMeasuredGlucose(entry!.glucose!, activeGlucoseUnit);

  return (
    <section ref={headingRef} aria-labelledby={`${id}-title`}
      className="space-y-2 rounded-2xl border border-slate-200 bg-white p-3 sm:p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id={`${id}-title`} className="text-sm font-extrabold text-slate-800">
          {historyOnly ? `Lịch sử trạng thái & tự đo · ${patientName}` : 'Trạng thái cơ thể'}
        </h2>
        <div className="flex flex-wrap items-center gap-2">
          {historyOnly && journal.entries.length > 0 && onOpenReport && (
            <button type="button" onClick={onOpenReport}
              className="min-h-11 rounded-xl border border-teal-300 px-3 text-sm font-bold text-teal-900">
              Phiếu trình bác sĩ
            </button>
          )}
          {!entry && (
            <button type="button" onClick={() => edit()}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-teal-800 px-3 text-sm font-bold text-white hover:bg-teal-900">
              <ClipboardPlus className="size-4" aria-hidden="true" /> Ghi trạng thái cơ thể
            </button>
          )}
        </div>
      </div>

      {entry && (
        <form className="space-y-3" onSubmit={submit}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-semibold text-slate-700">Đang ghi cho {patientName}</p>
            <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700">
              <span>Người ghi:</span>
              {members.length > 0 ? (
                <select
                  aria-label="Chọn người ghi trạng thái"
                  className="min-h-9 rounded-lg border border-slate-300 bg-white px-2 text-xs font-bold text-slate-800"
                  value={entry.recordedBy}
                  onChange={event => {
                    const nextRecorder = event.target.value;
                    update({ recordedBy: nextRecorder });
                    onChangeRecordedBy?.(nextRecorder);
                  }}
                >
                  {!members.some(m => m.name === entry.recordedBy) && entry.recordedBy && (
                    <option value={entry.recordedBy}>{entry.recordedBy}</option>
                  )}
                  {members.map(m => (
                    <option key={m.id} value={m.name}>{m.name} ({m.relation})</option>
                  ))}
                </select>
              ) : (
                <span className="font-bold text-slate-900">{entry.recordedBy}</span>
              )}
            </label>
          </div>
          <fieldset disabled={isSaving} className="space-y-3">
            <VitalsSymptomSelector profileType={profileType} profileId={profileId} mode="observation"
              key={entry.id} selectedValues={entry.tags}
              onToggleValue={value => update({ tags: entry.tags.includes(value)
                ? entry.tags.filter(tag => tag !== value) : [...entry.tags, value] })} />

            <label className="block text-sm font-semibold text-slate-700">
              Ghi chú
              <input className={inputClass} value={entry.note} maxLength={1000}
                placeholder="VD: Bủn rủn trước giờ tan làm, chưa ăn tối..."
                onChange={event => update({ note: event.target.value })} />
            </label>

            <div className="grid grid-cols-2 gap-2">
              {numberField('pulse', 'Mạch (lần/phút)', 350)}
              <label className="text-sm font-semibold text-slate-700">
                Nguồn đo mạch
                <select className={inputClass} value={entry.pulseSource ?? ''}
                  disabled={entry.pulse === undefined}
                  onChange={event => update({ pulseSource: (event.target.value || undefined) as HealthStatusPulseSource | undefined })}>
                  <option value="">Chưa chọn</option>
                  {Object.entries(HEALTH_STATUS_PULSE_SOURCES).map(([value, label]) => (
                    <option key={value} value={value}>{label}</option>
                  ))}
                </select>
              </label>
            </div>

            {/* Cụm Tự đo đường huyết tại nhà (mao mạch, tách khỏi xét nghiệm viện) */}
            <div className="space-y-2.5 rounded-xl border border-teal-200 bg-teal-50/40 p-3">
              <div className="flex flex-wrap items-center justify-between gap-1.5">
                <span className="inline-flex items-center gap-1.5 text-sm font-extrabold text-teal-950">
                  <Droplet className="size-4 text-teal-700" aria-hidden="true" />
                  Tự đo đường huyết tại nhà (tùy chọn)
                </span>
                <span className="rounded-md bg-white px-2 py-0.5 text-[11px] font-bold text-teal-900 ring-1 ring-teal-200">
                  Mao mạch · tách riêng xét nghiệm viện
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <label className="min-w-0 text-sm font-semibold text-slate-700">
                  Đường huyết
                  <input
                    className={inputClass}
                    type="number"
                    min={activeGlucoseUnit === 'mg/dL' ? 18 : 1}
                    max={activeGlucoseUnit === 'mg/dL' ? 900 : 50}
                    step={activeGlucoseUnit === 'mg/dL' ? 1 : 0.1}
                    inputMode="decimal"
                    placeholder={activeGlucoseUnit === 'mg/dL' ? 'VD: 83' : 'VD: 4.6'}
                    value={entry.glucose ?? ''}
                    onChange={event => {
                      const rawVal = event.target.value;
                      if (rawVal === '') {
                        update({
                          glucose: undefined,
                          glucoseUnit: undefined,
                          glucoseContext: undefined,
                          glucoseSource: undefined,
                        });
                      } else {
                        const num = Number(rawVal);
                        update({
                          glucose: num,
                          glucoseUnit: activeGlucoseUnit,
                          glucoseContext: entry.glucoseContext ?? (entry.tags.length > 0 ? 'symptomatic' : undefined),
                        });
                      }
                    }}
                  />
                </label>

                <label className="min-w-0 text-sm font-semibold text-slate-700">
                  Đơn vị
                  <select
                    className={inputClass}
                    value={activeGlucoseUnit}
                    onChange={event => {
                      const nextUnit = event.target.value as HealthStatusGlucoseUnit;
                      setGlucoseUnitDraft(nextUnit);
                      if (entry.glucose !== undefined) {
                        update({ glucoseUnit: nextUnit });
                      }
                    }}
                  >
                    {Object.entries(HEALTH_STATUS_GLUCOSE_UNITS).map(([value, label]) => (
                      <option key={value} value={value}>{label}</option>
                    ))}
                  </select>
                </label>
              </div>

              {hasEntryGlucose && (
                <p className="text-xs font-semibold text-teal-900">
                  Quy đổi tham khảo:{' '}
                  <strong>
                    {activeGlucoseUnit === 'mmol/L'
                      ? `${glucoseToMgDl(entry.glucose!, 'mmol/L')} mg/dL`
                      : `${formatGlucoseNumber(glucoseToMmol(entry.glucose!, 'mg/dL'), 'mmol/L')} mmol/L`}
                  </strong>{' '}
                  (lưu nguyên giá trị gốc {formatGlucoseNumber(entry.glucose!, activeGlucoseUnit)} {activeGlucoseUnit})
                </p>
              )}

              {entryGlucoseLow && (
                <p role="alert" className="rounded-lg border border-rose-300 bg-rose-50 p-2 text-xs font-bold text-rose-900">
                  Điểm đo thấp (&lt; 3,9 mmol/L hay 70 mg/dL). Nếu đang có triệu chứng và tỉnh táo, cân nhắc ăn/uống 15g đường hấp thu nhanh rồi bấm &ldquo;Thêm lần đo lại&rdquo; sau 15 phút để theo dõi.
                </p>
              )}

              <div className="grid grid-cols-2 gap-2">
                <label className="min-w-0 text-sm font-semibold text-slate-700">
                  Bối cảnh đo
                  <select
                    className={inputClass}
                    value={entry.glucoseContext ?? ''}
                    disabled={entry.glucose === undefined}
                    onChange={event => update({
                      glucoseContext: (event.target.value || undefined) as HealthStatusGlucoseContext | undefined,
                    })}
                  >
                    <option value="">Chưa chọn</option>
                    {Object.entries(HEALTH_STATUS_GLUCOSE_CONTEXTS).map(([value, label]) => (
                      <option key={value} value={value}>{label}</option>
                    ))}
                  </select>
                </label>

                <label className="min-w-0 text-sm font-semibold text-slate-700">
                  Thiết bị đo
                  <select
                    className={inputClass}
                    value={entry.glucoseSource ?? ''}
                    disabled={entry.glucose === undefined}
                    onChange={event => update({
                      glucoseSource: (event.target.value || undefined) as HealthStatusGlucoseSource | undefined,
                    })}
                  >
                    <option value="">Chưa chọn</option>
                    {Object.entries(HEALTH_STATUS_GLUCOSE_SOURCES).map(([value, label]) => (
                      <option key={value} value={value}>{label}</option>
                    ))}
                  </select>
                </label>
              </div>
            </div>

            {/* Các lần đo lại trong cùng một cơn / sự kiện */}
            <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/70 p-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-sm font-extrabold text-slate-800">
                    Đo lại trong cùng cơn ({entry.followUps?.length ?? 0})
                  </p>
                  <p className="text-xs text-slate-600">
                    Ghi thêm lần đo sau khi ăn nhẹ hoặc ngồi nghỉ để theo dõi diễn biến cùng một sự kiện.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={addFollowUpRow}
                  disabled={(entry.followUps?.length ?? 0) >= 10}
                  className="inline-flex min-h-10 items-center gap-1 rounded-lg border border-teal-700 bg-white px-3 text-xs font-bold text-teal-900 hover:bg-teal-50 disabled:opacity-50"
                >
                  <Plus className="size-4" aria-hidden="true" /> Thêm lần đo lại
                </button>
              </div>

              {(entry.followUps ?? []).map((fu, idx) => {
                const fuUnit: HealthStatusGlucoseUnit = fu.glucoseUnit ?? activeGlucoseUnit;
                const fuHasGlucose = fu.glucose !== undefined && Number.isFinite(fu.glucose);
                const fuIsLow = fuHasGlucose && isLowSelfMeasuredGlucose(fu.glucose!, fuUnit);
                return (
                  <div key={fu.id} className="space-y-2 rounded-xl border border-slate-200 bg-white p-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-extrabold text-teal-900">Lần đo lại #{idx + 1}</span>
                      <button
                        type="button"
                        onClick={() => removeFollowUpRow(fu.id)}
                        className="inline-flex min-h-9 items-center gap-1 rounded-lg px-2 text-xs font-bold text-rose-700 hover:bg-rose-50"
                      >
                        <Trash2 className="size-3.5" aria-hidden="true" /> Xóa
                      </button>
                    </div>
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                      <label className="min-w-0 text-xs font-semibold text-slate-700">
                        Giờ đo thực tế
                        <input
                          className={inputClass}
                          required
                          type="time"
                          value={fu.time}
                          onChange={event => updateFollowUp(fu.id, { time: event.target.value })}
                        />
                      </label>
                      <label className="min-w-0 text-xs font-semibold text-slate-700">
                        Đường huyết
                        <input
                          className={inputClass}
                          type="number"
                          min={fuUnit === 'mg/dL' ? 18 : 1}
                          max={fuUnit === 'mg/dL' ? 900 : 50}
                          step={fuUnit === 'mg/dL' ? 1 : 0.1}
                          inputMode="decimal"
                          placeholder={fuUnit === 'mg/dL' ? 'VD: 98' : 'VD: 5.4'}
                          value={fu.glucose ?? ''}
                          onChange={event => {
                            const v = event.target.value;
                            updateFollowUp(fu.id, v === ''
                              ? { glucose: undefined, glucoseUnit: undefined }
                              : { glucose: Number(v), glucoseUnit: fuUnit });
                          }}
                        />
                      </label>
                      <label className="min-w-0 text-xs font-semibold text-slate-700">
                        Đơn vị
                        <select
                          className={inputClass}
                          value={fuUnit}
                          onChange={event => {
                            const nextUnit = event.target.value as HealthStatusGlucoseUnit;
                            updateFollowUp(fu.id, { glucoseUnit: nextUnit });
                          }}
                        >
                          {Object.entries(HEALTH_STATUS_GLUCOSE_UNITS).map(([value, label]) => (
                            <option key={value} value={value}>{label}</option>
                          ))}
                        </select>
                      </label>
                      <label className="min-w-0 text-xs font-semibold text-slate-700">
                        Mạch (l/p)
                        <input
                          className={inputClass}
                          type="number"
                          min={1}
                          max={350}
                          step={1}
                          inputMode="numeric"
                          value={fu.pulse ?? ''}
                          onChange={event => updateFollowUp(fu.id, {
                            pulse: event.target.value === '' ? undefined : Number(event.target.value),
                          })}
                        />
                      </label>
                    </div>
                    {fuIsLow && (
                      <p className="text-xs font-bold text-rose-800">
                        Điểm đo lại vẫn dưới 3,9 mmol/L (70 mg/dL) - cần tiếp tục theo dõi sát.
                      </p>
                    )}
                    <div className="flex flex-wrap gap-2">
                      <label className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs font-bold text-slate-800">
                        <input
                          type="checkbox"
                          checked={Boolean(fu.afterFoodOrDrink)}
                          onChange={event => updateFollowUp(fu.id, { afterFoodOrDrink: event.target.checked })}
                        />
                        Đã ăn/uống
                      </label>
                      <label className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs font-bold text-slate-800">
                        <input
                          type="checkbox"
                          checked={Boolean(fu.symptomsRelieved)}
                          onChange={event => updateFollowUp(fu.id, { symptomsRelieved: event.target.checked })}
                        />
                        Triệu chứng đã dịu
                      </label>
                    </div>
                    <input
                      className={inputClass}
                      value={fu.note ?? ''}
                      maxLength={300}
                      placeholder="Ghi chú ngắn cho lần đo lại (tùy chọn)"
                      onChange={event => updateFollowUp(fu.id, { note: event.target.value })}
                    />
                  </div>
                );
              })}
            </div>

            <button type="button" aria-expanded={detailsOpen} onClick={() => setDetailsOpen(!detailsOpen)}
              className="min-h-10 rounded-lg border border-slate-200 px-3 text-sm font-semibold text-teal-900">
              {detailsOpen ? 'Thu gọn thông tin thêm' : 'Thời điểm, giờ ăn gần nhất, giờ cà phê, nhiệt độ'}
            </button>
            {detailsOpen && (
              <div className="grid grid-cols-2 gap-2">
                <label className="min-w-0 text-sm font-semibold text-slate-700">
                  Ngày xảy ra
                  <input className={inputClass} required type="date" value={entry.date}
                    onChange={event => update({ date: event.target.value })} />
                </label>
                <label className="min-w-0 text-sm font-semibold text-slate-700">
                  Giờ xảy ra
                  <input className={inputClass} required type="time" value={entry.time}
                    onChange={event => update({ time: event.target.value })} />
                </label>
                <label className="min-w-0 text-sm font-semibold text-slate-700">
                  Giờ ăn gần nhất (tùy chọn)
                  <input className={inputClass} type="time" value={entry.lastMealTime ?? ''}
                    onChange={event => update({ lastMealTime: event.target.value || undefined })} />
                </label>
                <label className="min-w-0 text-sm font-semibold text-slate-700">
                  Giờ uống cà phê (tùy chọn)
                  <input className={inputClass} type="time" value={entry.coffeeTime ?? ''}
                    onChange={event => update({ coffeeTime: event.target.value || undefined })} />
                </label>
                {numberField('temperature', 'Nhiệt độ (°C)', 50, 20, 0.1)}
                {numberField('durationMinutes', 'Kéo dài (phút)', 10080)}
                {(entry.followUpPulse !== undefined || entry.followUpAfterMinutes !== undefined) && (
                  <>
                    {numberField('followUpPulse', 'Mạch đo lại (cũ)', 350)}
                    {numberField('followUpAfterMinutes', 'Đo lại sau (phút)', 1440)}
                  </>
                )}
              </div>
            )}

            <div className="flex gap-2">
              <button type="submit" className="min-h-11 rounded-xl bg-teal-800 px-4 text-sm font-bold text-white disabled:opacity-50">
                {isSaving ? 'Đang lưu…' : 'Lưu trạng thái'}
              </button>
              <button type="button" onClick={() => { setEntry(undefined); setFeedback(undefined); }}
                className="min-h-11 rounded-xl border border-slate-300 px-4 text-sm font-bold text-slate-700">
                Đóng
              </button>
            </div>
          </fieldset>
        </form>
      )}

      {feedback && <p role={feedback.ok ? 'status' : 'alert'} className={`text-sm font-semibold ${feedback.ok ? 'text-emerald-800' : 'text-rose-800'}`}>{feedback.text}</p>}
      {journal.failed && (
        <div className="flex flex-wrap items-center gap-2 text-sm text-slate-700">
          Chưa tải được nhật ký.
          <button type="button" onClick={() => void journal.reload()} className="min-h-10 px-2 font-bold text-teal-900">Tải lại</button>
        </div>
      )}
      {historyOnly && (
        <>
          <div className="grid grid-cols-2 gap-2">
            <label className="min-w-0 text-sm font-semibold">Lọc theo ngày
              <input className={inputClass} type="date" value={filterDate} onChange={e => setFilterDate(e.target.value)} />
            </label>
            <label className="min-w-0 text-sm font-semibold">Tìm triệu chứng / đường huyết
              <input className={inputClass} type="search" value={filterText} onChange={e => setFilterText(e.target.value)} />
            </label>
          </div>
          {journal.loading && <p role="status" className="text-sm text-slate-600">Đang tải nhật ký…</p>}
          {!journal.loading && !journal.failed && visible.length === 0 && <p className="text-sm text-slate-600">Chưa có trạng thái phù hợp.</p>}
        </>
      )}
      {visible.length > 0 && (
        <ul className="space-y-2" aria-label="Các trạng thái đã ghi">
          {visible.slice(0, historyOnly ? limit : 2).map(row => {
            const hasLow = (row.glucose !== undefined && row.glucoseUnit && isLowSelfMeasuredGlucose(row.glucose, row.glucoseUnit)) ||
              (row.followUps ?? []).some(fu => fu.glucose !== undefined && fu.glucoseUnit && isLowSelfMeasuredGlucose(fu.glucose, fu.glucoseUnit));
            return (
              <li key={row.id} className={`flex items-start justify-between gap-2 rounded-lg p-2.5 text-sm text-slate-800 ${hasLow ? 'border border-rose-200 bg-rose-50/50' : 'bg-slate-50'}`}>
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-1.5 text-xs font-bold text-slate-600">
                    <span>{row.time} · {row.date.split('-').reverse().join('/')} · {row.recordedBy}</span>
                    {row.glucose !== undefined && row.glucoseUnit && (
                      <span className={`rounded px-1.5 py-0.5 text-[11px] font-extrabold ${hasLow ? 'bg-rose-100 text-rose-900' : 'bg-teal-100 text-teal-900'}`}>
                        Mao mạch: {formatGlucoseNumber(row.glucose, row.glucoseUnit)} {row.glucoseUnit}
                      </span>
                    )}
                    {row.followUps && row.followUps.length > 0 && (
                      <span className="rounded bg-purple-100 px-1.5 py-0.5 text-[11px] font-bold text-purple-900">
                        +{row.followUps.length} lần đo lại
                      </span>
                    )}
                  </div>
                  <p className="break-words">{describeHealthStatus(row)}</p>
                </div>
                <div className="flex shrink-0 flex-col gap-1 sm:flex-row">
                  <button type="button" onClick={() => edit(row, true)} disabled={isSaving || Boolean(entry)}
                    className="inline-flex min-h-10 items-center justify-center gap-1 rounded-lg border border-teal-200 bg-white px-2 text-xs font-bold text-teal-900 disabled:opacity-50">
                    <Plus className="size-3.5" aria-hidden="true" /> Đo lại
                  </button>
                  <button type="button" onClick={() => edit(row)} disabled={isSaving || Boolean(entry)}
                    className="inline-flex min-h-10 items-center justify-center gap-1 rounded-lg px-2 text-xs font-bold text-teal-900 disabled:opacity-50">
                    <Pencil className="size-3.5" aria-hidden="true" /> Sửa
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
      {historyOnly && visible.length > limit && <button type="button" onClick={() => setLimit(limit + 10)}
        className="min-h-10 rounded-lg border border-slate-200 px-3 text-sm font-semibold text-teal-900">Xem thêm bản ghi</button>}
    </section>
  );
}
