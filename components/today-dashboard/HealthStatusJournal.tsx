'use client';

import { useId, useRef, useState, type FormEvent } from 'react';
import { ClipboardPlus, Pencil } from 'lucide-react';
import { getVietnamDateStr, getVietnamTimeStr } from '@/lib/config';
import {
  describeHealthStatus, HEALTH_STATUS_PULSE_SOURCES, isHealthStatusEntry,
  type HealthStatusEntry, type HealthStatusPulseSource,
} from '@/lib/healthStatusJournal';
import type { HealthProfileType } from '@/lib/types';
import type { HealthStatusJournal as Journal } from '@/hooks/useHealthStatusJournal';
import { VitalsSymptomSelector } from './VitalsSymptomSelector';

interface Props {
  journal: Journal;
  profileId: string;
  profileType: HealthProfileType;
  patientName: string;
  recordedBy: string;
  historyOnly?: boolean;
  onOpenReport?: () => void;
}

function newestFirst(a: HealthStatusEntry, b: HealthStatusEntry) {
  return `${b.date}T${b.time}`.localeCompare(`${a.date}T${a.time}`) || b.id.localeCompare(a.id);
}

const inputClass = 'min-h-11 w-full rounded-lg border border-slate-300 bg-white px-2 text-base';

function freshEntry(profileId: string, recordedBy: string): HealthStatusEntry {
  const now = new Date();
  return {
    id: `hs-${crypto.randomUUID()}`, profileId, recordedBy,
    date: getVietnamDateStr(now), time: getVietnamTimeStr(now), tags: [], note: '',
  };
}

export function HealthStatusJournal({ journal, profileId, profileType, patientName, recordedBy, historyOnly, onOpenReport }: Props) {
  const id = useId();
  const [entry, setEntry] = useState<HealthStatusEntry>();
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string }>();
  const [isSaving, setIsSaving] = useState(false);
  const isSavingRef = useRef(false);
  const [filterDate, setFilterDate] = useState('');
  const [filterText, setFilterText] = useState('');
  const [limit, setLimit] = useState(10);
  const headingRef = useRef<HTMLDivElement>(null);

  const edit = (initial?: HealthStatusEntry) => {
    setFeedback(undefined);
    setDetailsOpen(Boolean(initial));
    setEntry(initial ?? freshEntry(profileId, recordedBy));
    if (initial) headingRef.current?.scrollIntoView?.({ block: 'start' });
  };
  const update = (patch: Partial<HealthStatusEntry>) =>
    setEntry(current => current ? { ...current, ...patch } : current);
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
    const clean = {
      ...entry,
      pulseSource: entry.pulse === undefined ? undefined : entry.pulseSource,
      followUpAfterMinutes: entry.followUpPulse === undefined ? undefined : entry.followUpAfterMinutes,
      note: entry.note.trim(),
    };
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

  return (
    <section ref={headingRef} aria-labelledby={`${id}-title`}
      className="space-y-2 rounded-2xl border border-slate-200 bg-white p-3 sm:p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id={`${id}-title`} className="text-sm font-extrabold text-slate-800">
          {historyOnly ? `Lịch sử trạng thái · ${patientName}` : 'Trạng thái cơ thể'}
        </h2>
        {historyOnly && journal.entries.length > 0 && onOpenReport && (
          <button type="button" onClick={onOpenReport}
            className="min-h-11 rounded-xl border border-teal-300 px-3 text-sm font-bold text-teal-900">
            Phiếu trình bác sĩ
          </button>
        )}
        {!historyOnly && !entry && (
          <button type="button" onClick={() => edit()}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-teal-800 px-3 text-sm font-bold text-white hover:bg-teal-900">
            <ClipboardPlus className="size-4" aria-hidden="true" /> Ghi trạng thái cơ thể
          </button>
        )}
      </div>

      {entry && (
        <form className="space-y-3" onSubmit={submit}>
          <p className="text-sm font-semibold text-slate-700">Đang ghi cho {patientName}</p>
          <fieldset disabled={isSaving} className="space-y-3">
            <VitalsSymptomSelector profileType={profileType} profileId={profileId} mode="observation"
              key={entry.id} selectedValues={entry.tags}
              onToggleValue={value => update({ tags: entry.tags.includes(value)
                ? entry.tags.filter(tag => tag !== value) : [...entry.tags, value] })} />
            <label className="block text-sm font-semibold text-slate-700">
              Ghi chú
              <input className={inputClass} value={entry.note} maxLength={1000}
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
            <button type="button" aria-expanded={detailsOpen} onClick={() => setDetailsOpen(!detailsOpen)}
              className="min-h-10 rounded-lg border border-slate-200 px-3 text-sm font-semibold text-teal-900">
              {detailsOpen ? 'Thu gọn thông tin thêm' : 'Thời điểm, nhiệt độ và mạch đo lại'}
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
                {numberField('temperature', 'Nhiệt độ (°C)', 50, 20, 0.1)}
                {numberField('durationMinutes', 'Kéo dài (phút)', 10080)}
                {numberField('followUpPulse', 'Mạch đo lại', 350)}
                {numberField('followUpAfterMinutes', 'Đo lại sau (phút)', 1440)}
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
            <label className="min-w-0 text-sm font-semibold">Tìm triệu chứng
              <input className={inputClass} type="search" value={filterText} onChange={e => setFilterText(e.target.value)} />
            </label>
          </div>
          {journal.loading && <p role="status" className="text-sm text-slate-600">Đang tải nhật ký…</p>}
          {!journal.loading && !journal.failed && visible.length === 0 && <p className="text-sm text-slate-600">Chưa có trạng thái phù hợp.</p>}
        </>
      )}
      {visible.length > 0 && (
        <ul className="space-y-2" aria-label="Các trạng thái đã ghi">
          {visible.slice(0, historyOnly ? limit : 2).map(row => (
            <li key={row.id} className="flex items-start justify-between gap-2 rounded-lg bg-slate-50 p-2.5 text-sm text-slate-800">
              <div className="min-w-0">
                <p className="text-xs font-bold text-slate-600">{row.time} · {row.date.split('-').reverse().join('/')} · {row.recordedBy}</p>
                <p className="break-words">{describeHealthStatus(row)}</p>
              </div>
              <button type="button" onClick={() => edit(row)} disabled={isSaving || Boolean(entry)}
                className="inline-flex min-h-10 shrink-0 items-center gap-1 rounded-lg px-2 text-xs font-bold text-teal-900 disabled:opacity-50">
                <Pencil className="size-3.5" aria-hidden="true" /> Sửa
              </button>
            </li>
          ))}
        </ul>
      )}
      {historyOnly && visible.length > limit && <button type="button" onClick={() => setLimit(limit + 10)}
        className="min-h-10 rounded-lg border border-slate-200 px-3 text-sm font-semibold text-teal-900">Xem thêm bản ghi</button>}
    </section>
  );
}
