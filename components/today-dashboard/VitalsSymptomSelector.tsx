'use client';

import React, { useId, useState } from 'react';
import type { HealthProfileType } from '@/lib/types';
import { isQuickNoteTagSelected, toggleQuickNoteTag, type VitalsQuickNoteTag } from '@/lib/config';
import { getPriorityQuickNoteTags, getVitalsQuickNoteGroups, type QuickNoteMode } from '@/lib/vitalsQuickNoteGroups';

interface VitalsSymptomSelectorProps {
  profileType: HealthProfileType;
  profileId?: string;
  mode?: QuickNoteMode;
  note?: string;
  onChangeNote?: React.Dispatch<React.SetStateAction<string>>;
  selectedValues?: string[];
  onToggleValue?: (value: string) => void;
}

const selectedStyles = {
  warn: 'border-amber-700 bg-amber-100 text-amber-950',
  good: 'border-emerald-700 bg-emerald-100 text-emerald-950',
  neutral: 'border-teal-700 bg-teal-100 text-teal-950',
};

export function VitalsSymptomSelector({
  profileType,
  profileId,
  mode = 'measurement',
  note = '',
  onChangeNote,
  selectedValues,
  onToggleValue,
}: VitalsSymptomSelectorProps) {
  const id = useId();
  const [activeGroupId, setActiveGroupId] = useState('');
  const [showMore, setShowMore] = useState(false);
  const groups = getVitalsQuickNoteGroups(profileType, profileId, mode);
  const activeGroup = groups.find((group) => group.id === activeGroupId) ?? groups[0];
  const selectedTags = groups
    .flatMap((group) => group.tags)
    .filter((tag) => selectedValues ? selectedValues.includes(tag.value) : isQuickNoteTagSelected(note, tag.value));
  const activeTipTags = mode === 'measurement' ? selectedTags.filter((tag) => tag.clinicalTip) : [];
  const priorityTags = getPriorityQuickNoteTags(groups, profileType, profileId, mode);
  const hasTabs = groups.length > 1;
  const toggleTag = (tag: VitalsQuickNoteTag) => {
    if (onToggleValue) onToggleValue(tag.value);
    else onChangeNote?.((prev) => toggleQuickNoteTag(prev, tag.value));
  };
  const renderChip = (tag: VitalsQuickNoteTag) => {
    const selected = selectedTags.includes(tag);
    return (
      <button key={tag.id} type="button" aria-pressed={selected} onClick={() => toggleTag(tag)}
        className={`flex min-h-11 items-center gap-2 rounded-lg border px-2 py-1.5 text-left text-xs font-semibold text-slate-800 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-teal-700 sm:text-sm ${selected
          ? selectedStyles[tag.tone] : 'border-slate-200 bg-white hover:border-teal-500'}`}>
        <span aria-hidden="true" className={`flex size-4 shrink-0 items-center justify-center rounded border text-xs ${selected
          ? 'border-teal-800 bg-teal-800 text-white' : 'border-slate-400 bg-white'}`}>{selected && '✓'}</span>
        {tag.label}
      </button>
    );
  };

  const handleTabKeys = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const index = groups.indexOf(activeGroup);
    let nextIndex: number;
    switch (event.key) {
      case 'ArrowRight':
        nextIndex = (index + 1) % groups.length;
        break;
      case 'ArrowLeft':
        nextIndex = (index + groups.length - 1) % groups.length;
        break;
      case 'Home':
        nextIndex = 0;
        break;
      case 'End':
        nextIndex = groups.length - 1;
        break;
      default:
        return;
    }
    event.preventDefault();
    const nextGroup = groups[nextIndex];
    setActiveGroupId(nextGroup.id);
    document.getElementById(`${id}-tab-${nextGroup.id}`)?.focus();
  };

  return (
    <section aria-labelledby={`${id}-title`} className="rounded-2xl border border-slate-200 bg-slate-50 p-2.5 sm:p-3 space-y-2">
      <div className="flex items-center justify-between gap-2">
        <h3 id={`${id}-title`} className="text-sm font-extrabold text-slate-800">{mode === 'measurement' ? 'Chọn nhanh khi đo' : 'Chọn triệu chứng và bối cảnh'}</h3>
        <span aria-live="polite" className="text-xs font-medium text-slate-600">
          {selectedTags.length ? `Đã chọn ${selectedTags.length}` : 'Có thể chọn nhiều'}
        </span>
      </div>

      {!showMore && <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">{priorityTags.map(renderChip)}</div>}
      <button type="button" aria-expanded={showMore} onClick={() => setShowMore(!showMore)}
        className="min-h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm font-semibold text-teal-900 hover:border-teal-500">
        {showMore ? 'Thu gọn' : 'Xem thêm'}
      </button>

      {showMore && hasTabs && (
        <div
          role="tablist"
          aria-label="Nhóm ghi chú"
          onKeyDown={handleTabKeys}
          className="grid grid-cols-2 min-[360px]:grid-cols-4 gap-1"
        >
          {groups.map((group) => {
            const active = group.id === activeGroup.id;
            const count = group.tags.filter((tag) => selectedTags.includes(tag)).length;
            return (
              <button
                key={group.id}
                id={`${id}-tab-${group.id}`}
                type="button"
                role="tab"
                aria-selected={active}
                aria-controls={`${id}-panel-${group.id}`}
                tabIndex={active ? 0 : -1}
                onClick={() => setActiveGroupId(group.id)}
                className={`flex min-h-11 items-center justify-center gap-1 rounded-lg border px-1 text-xs font-bold cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-teal-700 sm:text-sm ${active
                  ? 'border-teal-800 bg-teal-800 text-white'
                  : 'border-slate-200 bg-white text-slate-700 hover:border-teal-500'}`}
              >
                {group.label}
                {count > 0 && <span className="shrink-0 rounded bg-white/95 px-1 text-[10px] text-teal-900 ring-1 ring-teal-700/15">{count}</span>}
              </button>
            );
          })}
        </div>
      )}

      {showMore && groups.map((group) => {
        const active = group.id === activeGroup.id;
        return (
          <div
            key={group.id}
            id={`${id}-panel-${group.id}`}
            role={hasTabs ? 'tabpanel' : undefined}
            aria-labelledby={hasTabs ? `${id}-tab-${group.id}` : undefined}
            hidden={!active}
          >
            {active && (
              <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
                {group.tags.map(renderChip)}
              </div>
            )}
          </div>
        );
      })}

      {selectedTags.length > 0 && (
        <ul aria-label="Các mục đã chọn" className="flex flex-wrap gap-1.5">
          {selectedTags.map((tag) => (
            <li key={tag.id}>
              <button
                type="button"
                aria-label={`Bỏ chọn ${tag.label}`}
                onClick={() => toggleTag(tag)}
                className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-teal-200 bg-white px-2 text-xs font-semibold text-teal-950 cursor-pointer hover:border-teal-600 focus-visible:outline-2 focus-visible:outline-teal-700"
              >
                {tag.label}
                <span aria-hidden="true" className="text-base leading-none">×</span>
              </button>
            </li>
          ))}
        </ul>
      )}

      {showMore && activeGroup.id === 'device' && <OmronGuide />}

      {selectedTags.some(tag => tag.id.startsWith('stroke_')) && (
        <p role="alert" className="rounded-lg bg-rose-100 p-2.5 text-sm font-bold text-rose-950">
          Nếu dấu hiệu mới xuất hiện đột ngột, gọi cấp cứu 115 ngay. Ghi lại giờ bắt đầu nếu biết.
        </p>
      )}

      {activeTipTags.length > 0 && (
        <details className="rounded-lg border border-slate-200 bg-white text-xs text-slate-700">
          <summary className="cursor-pointer px-2.5 py-2 font-bold">Lưu ý theo mục đã chọn ({activeTipTags.length})</summary>
          <ul className="space-y-1.5 px-2.5 pb-2.5 leading-relaxed">
            {activeTipTags.map((tag) => (
              <li key={tag.id}><strong>{tag.label}.</strong> {tag.clinicalTip}</li>
            ))}
          </ul>
        </details>
      )}
    </section>
  );
}

function OmronGuide() {
  return (
    <details className="rounded-lg border border-slate-200 bg-white text-xs text-slate-700">
      <summary className="cursor-pointer px-2.5 py-2 font-bold">Chỉ dẫn máy Omron HEM-7183T1</summary>
      <div className="px-2.5 pb-2.5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          <div className="p-2 rounded-lg bg-amber-50/80 border border-amber-300 text-amber-950 space-y-0.5">
            <div className="font-extrabold text-amber-900">💓 1. Nhịp tim không đều ((♥)):</div>
            <p>Lệch &gt;25% so với mức trung bình từ 2 lần trở lên. Sàng lọc sớm ngoại tâm thu hoặc rung nhĩ.</p>
            <p className="text-rose-900 font-bold">Xử trí: Nghỉ 3-5 phút đo lại. Nếu lặp lại nhiều lần cần đo điện tâm đồ (ECG/Holter 24h).</p>
          </div>

          <div className="p-2 rounded-lg bg-amber-50/80 border border-amber-300 text-amber-950 space-y-0.5">
            <div className="font-extrabold text-amber-900">🏃 2. Cử động người khi đo:</div>
            <p>Rung tay, cử động hoặc nói chuyện làm nhiễu sóng mạch (rất dễ báo loạn nhịp giả).</p>
            <p className="text-amber-900 font-bold">Xử trí: Ngồi tựa lưng, chân chạm đất, tay ngang tim, giữ yên lặng rồi đo lại.</p>
          </div>

          <div className="p-2 rounded-lg bg-slate-50 border border-slate-300 text-slate-800 space-y-0.5">
            <div className="font-extrabold text-teal-950">🔄 3. Vòng bít &amp; Chữ OK:</div>
            <p>Chữ OK sáng = quấn đúng. Không hiện OK = quấn lỏng/sai (cần quấn lại cách nếp khuỷu tay 1-2 cm, chèn vừa 1 ngón tay).</p>
          </div>

          <div className="p-2 rounded-lg bg-slate-50 border border-slate-300 text-slate-800 space-y-0.5">
            <div className="font-extrabold text-teal-950">🔋 4. Pin yếu &amp; Huyết áp cao:</div>
            <p>Tăng HA tại nhà khi &ge; 135/85 mmHg. Biểu tượng pin nhấp nháy cần thay đồng bộ cả 4 pin AA 1.5V.</p>
          </div>
        </div>
      </div>
    </details>
  );
}
