'use client';

import React from 'react';
import type { HealthProfileType } from '@/lib/types';
import {
  IS_YOUNG_FAMILY_MODE,
  getQuickNoteTagsForProfile,
  isQuickNoteTagSelected,
  toggleQuickNoteTag,
  OMRON_HEM7183_VITALS_TAGS,
  type VitalsQuickNoteTag,
} from '@/lib/config';
import { CRANIOPLASTY_FLAP_TAGS } from '@/lib/adaptiveProfileConfig';

export interface VitalsSymptomSelectorProps {
  profileType: HealthProfileType;
  patientDisplayName: string;
  note: string;
  onChangeNote: React.Dispatch<React.SetStateAction<string>>;
}

const DEFAULT_VISIBLE_TAGS = 5;
const POST_STROKE_DUPLICATE_IDS = new Set([
  'fine',
  'flap_normal',
  'flap_tense',
  'flap_sunken',
  'dizzy_headache',
]);

export function VitalsSymptomSelector({
  profileType,
  note,
  onChangeNote,
}: VitalsSymptomSelectorProps) {
  const isPostStroke = profileType === 'post_stroke_cranioplasty';
  const isPediatric = profileType === 'pediatric';
  const quickNoteTags = getQuickNoteTagsForProfile(profileType);

  const [showAllTags, setShowAllTags] = React.useState(false);
  const [showOmronGuide, setShowOmronGuide] = React.useState(false);
  const [showWhyTags, setShowWhyTags] = React.useState(false);

  // Gộp trực tiếp các thẻ quan trọng nhất lên đầu, không chia tab ẩn
  const mergedTags: VitalsQuickNoteTag[] = React.useMemo(() => {
    if (isPediatric) {
      return quickNoteTags;
    }
    if (isPostStroke) {
      const fineTag = quickNoteTags.find((t) => t.id === 'fine');
      const remainingGeneral = quickNoteTags.filter((t) => !POST_STROKE_DUPLICATE_IDS.has(t.id));
      return [
        ...(fineTag ? [fineTag] : []),
        ...OMRON_HEM7183_VITALS_TAGS,
        ...CRANIOPLASTY_FLAP_TAGS,
        ...remainingGeneral,
      ];
    }
    const firstTag = quickNoteTags[0];
    const restTags = quickNoteTags.slice(1);
    return [
      ...(firstTag ? [firstTag] : []),
      ...OMRON_HEM7183_VITALS_TAGS,
      ...restTags,
    ];
  }, [isPediatric, isPostStroke, quickNoteTags]);

  const primaryTags = mergedTags.slice(0, DEFAULT_VISIBLE_TAGS);
  const extraTags = mergedTags.slice(DEFAULT_VISIBLE_TAGS);
  const selectedExtraTags = extraTags.filter((t) => isQuickNoteTagSelected(note, t.value));
  const hiddenCount = extraTags.length - selectedExtraTags.length;

  const displayedTags = showAllTags ? mergedTags : [...primaryTags, ...selectedExtraTags];

  const activeTipTags = mergedTags.filter(
    (t, index, arr) =>
      Boolean(t.clinicalTip) &&
      isQuickNoteTagSelected(note, t.value) &&
      arr.findIndex((x) => x.value === t.value) === index
  );

  const renderTagButton = (tag: VitalsQuickNoteTag) => {
    const selected = isQuickNoteTagSelected(note, tag.value);
    const activeClass =
      tag.tone === 'warn'
        ? 'bg-amber-600 text-white border-amber-700 shadow-2xs font-extrabold'
        : tag.tone === 'good'
          ? 'bg-emerald-700 text-white border-emerald-800 shadow-2xs font-extrabold'
          : 'bg-teal-700 text-white border-teal-800 shadow-2xs font-extrabold';
    const idleClass =
      tag.tone === 'warn'
        ? 'bg-white hover:bg-amber-50 text-amber-950 border-amber-300'
        : tag.tone === 'good'
          ? 'bg-white hover:bg-emerald-50 text-emerald-900 border-emerald-200'
          : 'bg-white hover:bg-slate-100 text-slate-800 border-slate-200';

    return (
      <button
        key={tag.id}
        type="button"
        onClick={() => onChangeNote((prev) => toggleQuickNoteTag(prev, tag.value))}
        className={`min-h-[38px] px-2.5 py-1 rounded-lg text-xs sm:text-sm font-bold border transition-all cursor-pointer active:scale-95 inline-flex items-center gap-1 shadow-2xs ${
          selected ? activeClass : idleClass
        }`}
      >
        {selected && <span className="text-[11px] leading-none">✓</span>}
        <span>{tag.label}</span>
      </button>
    );
  };

  return (
    <div className="rounded-2xl bg-slate-50/90 border border-slate-200/90 p-2.5 sm:p-3 space-y-2">
      {/* 1. THANH TIÊU ĐỀ NHỎ GỌN */}
      <div className="flex items-center justify-between gap-1.5 flex-wrap">
        <span className="text-xs sm:text-sm font-extrabold text-slate-800">
          🏷️ Chọn nhanh tình trạng &amp; cảnh báo:
        </span>

        <div className="flex items-center gap-1.5 flex-wrap">
          {!isPediatric && (
            <button
              type="button"
              onClick={() => setShowOmronGuide((v) => !v)}
              aria-expanded={showOmronGuide}
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-[11px] sm:text-xs font-extrabold cursor-pointer transition ${
                showOmronGuide
                  ? 'bg-teal-700 text-white border-teal-800'
                  : 'bg-white hover:bg-teal-50 text-teal-900 border-teal-300'
              }`}
            >
              <span>{showOmronGuide ? 'Đóng Omron ▴' : 'ℹ️ Chỉ dẫn Omron ▾'}</span>
            </button>
          )}

          {profileType === 'general_health' && (
            <button
              type="button"
              onClick={() => setShowWhyTags((v) => !v)}
              aria-expanded={showWhyTags}
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-[11px] sm:text-xs font-extrabold cursor-pointer transition ${
                showWhyTags
                  ? 'bg-teal-700 text-white border-teal-800'
                  : 'bg-white hover:bg-slate-100 text-slate-700 border-slate-300'
              }`}
            >
              <span>{showWhyTags ? 'Ẩn lý do ▴' : 'Tại sao bấm?'}</span>
            </button>
          )}

          {note.trim() && (
            <button
              type="button"
              onClick={() => onChangeNote('')}
              className="px-2 py-0.5 rounded-lg text-[11px] sm:text-xs font-bold text-slate-500 hover:text-rose-700 cursor-pointer"
            >
              Xóa ✕
            </button>
          )}
        </div>
      </div>

      {/* 2. DANH SÁCH THẺ TRỰC DIỆN (MẶC ĐỊNH 5 THẺ CHÍNH + NÚT XEM THÊM) */}
      <div className="flex flex-wrap gap-1.5">
        {displayedTags.map(renderTagButton)}

        {extraTags.length > 0 && (showAllTags || hiddenCount > 0) && (
          <button
            type="button"
            onClick={() => setShowAllTags((v) => !v)}
            className="min-h-[38px] px-2.5 py-1 rounded-lg text-xs sm:text-sm font-extrabold border border-dashed border-slate-300 bg-white/70 hover:bg-slate-100 text-slate-700 cursor-pointer inline-flex items-center gap-1 transition"
          >
            <span>{showAllTags ? 'Thu gọn ▴' : `+ Khác (${hiddenCount}) ▾`}</span>
          </button>
        )}
      </div>

      {/* 3. CHỈ DẪN BIỂU TƯỢNG MÁY OMRON HEM-7183T1 (CHỈ HIỆN KHI BẤM) */}
      {showOmronGuide && !isPediatric && (
        <div className="p-2.5 sm:p-3 rounded-xl bg-white border-2 border-teal-300 text-xs text-slate-700 space-y-2 leading-relaxed shadow-xs">
          <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-1">
            <span className="font-black text-teal-950">
              📖 Chỉ dẫn biểu tượng cảnh báo máy Omron HEM-7183T1:
            </span>
            <button
              type="button"
              onClick={() => setShowOmronGuide(false)}
              className="px-1.5 py-0.5 rounded text-xs font-bold text-slate-400 hover:text-slate-700 cursor-pointer"
            >
              ✕ Đóng
            </button>
          </div>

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
      )}

      {/* 4. GIẢI THÍCH TẠI SAO NÊN BẤM THẺ (CHỈ HIỆN KHI BẤM) */}
      {showWhyTags && profileType === 'general_health' && (
        <div className="p-2.5 rounded-xl bg-white border border-teal-300 text-xs text-slate-700 space-y-1 leading-relaxed">
          <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-1">
            <span className="font-black text-teal-950">
              💡 Bấm thẻ 1 chạm giúp Bác sĩ &amp; gia đình thấy bối cảnh khi đo:
            </span>
            <button
              type="button"
              onClick={() => setShowWhyTags(false)}
              className="px-1.5 py-0.5 rounded text-xs font-bold text-slate-400 hover:text-slate-700 cursor-pointer"
            >
              ✕ Đóng
            </button>
          </div>
          {IS_YOUNG_FAMILY_MODE ? (
            <ul className="list-disc list-inside space-y-0.5">
              <li><strong>Đau lưng L5/S1:</strong> Ghi nhận diễn biến trước/sau thuốc và tư thế giải áp 90/90.</li>
              <li><strong>Sau Cardio / Gyro Ball:</strong> Tách biệt lúc vừa tập với nhịp nghỉ nền Zepp.</li>
              <li><strong>Hơi choáng / hạ HA:</strong> Theo dõi tác dụng phụ giãn cơ (Myonal, Lyrica).</li>
            </ul>
          ) : (
            <ul className="list-disc list-inside space-y-0.5">
              <li><strong>Rượu bia &amp; Thuốc lá:</strong> Ghi nhận yếu tố tăng HA, bùng Gout và IBS.</li>
              <li><strong>Sau Tennis / Đạp xe:</strong> Tách biệt số đo lúc vừa tập với số đo lúc nghỉ.</li>
              <li><strong>Đau khớp Gout / IBS / Túi mật:</strong> Tự động tổng hợp vào Phiếu Trình Bác Sĩ.</li>
            </ul>
          )}
        </div>
      )}

      {/* 5. HỘP LƯU Ý LÂM SÀNG KHI CÓ THẺ CẦN CHÚ Ý */}
      {activeTipTags.length > 0 && (
        <div className="space-y-1 pt-0.5">
          {activeTipTags.map((wt) => (
            <div
              key={wt.id}
              className={`p-2 rounded-lg border text-xs leading-relaxed ${
                wt.tone === 'warn'
                  ? 'bg-amber-50/90 border-amber-300 text-amber-950'
                  : 'bg-teal-50/90 border-teal-300 text-teal-950'
              }`}
            >
              <strong>💡 Lưu ý ({wt.value}):</strong> {wt.clinicalTip}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
