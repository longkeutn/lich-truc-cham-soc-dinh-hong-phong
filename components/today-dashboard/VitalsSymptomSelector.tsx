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

export function VitalsSymptomSelector({
  profileType,
  patientDisplayName,
  note,
  onChangeNote,
}: VitalsSymptomSelectorProps) {
  const isPostStroke = profileType === 'post_stroke_cranioplasty';
  const quickNoteTags = getQuickNoteTagsForProfile(profileType);

  const renderTagButton = (tag: VitalsQuickNoteTag) => {
    const selected = isQuickNoteTagSelected(note, tag.value);
    const activeClass =
      tag.tone === 'warn'
        ? 'bg-amber-600 text-white border-amber-700 shadow-2xs'
        : tag.tone === 'good'
          ? 'bg-emerald-700 text-white border-emerald-800 shadow-2xs'
          : 'bg-teal-700 text-white border-teal-800 shadow-2xs';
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
        className={`min-h-[48px] min-w-[48px] px-3 py-2 rounded-xl text-xs sm:text-sm font-bold border transition-all cursor-pointer active:scale-95 inline-flex items-center ${
          selected ? activeClass : idleClass
        }`}
      >
        {tag.label}
      </button>
    );
  };

  const allDisplayedTags = [
    ...OMRON_HEM7183_VITALS_TAGS,
    ...(isPostStroke ? CRANIOPLASTY_FLAP_TAGS : []),
    ...quickNoteTags,
  ];

  const activeTipTags = allDisplayedTags.filter(
    (t, index, arr) =>
      Boolean(t.clinicalTip) &&
      isQuickNoteTagSelected(note, t.value) &&
      arr.findIndex((x) => x.value === t.value) === index
  );
  const [showWhyTags, setShowWhyTags] = React.useState(false);
  const [showOmronGuide, setShowOmronGuide] = React.useState(false);

  return (
    <div className="rounded-2xl bg-slate-50/80 border border-slate-200/90 p-3 space-y-2.5">
      {/* 1. KHỐI CẢNH BÁO TỪ MÁY ĐO OMRON HEM-7183T1 */}
      <div className="space-y-2 pb-2.5 border-b border-slate-200/80">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs sm:text-sm font-extrabold text-teal-950">
              🫀 Cảnh báo từ máy đo Omron HEM-7183T1 (chạm 1 lần nếu máy hiện biểu tượng):
            </span>
            <button
              type="button"
              onClick={() => setShowOmronGuide((v) => !v)}
              aria-expanded={showOmronGuide}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full border text-xs font-extrabold cursor-pointer transition ${
                showOmronGuide
                  ? 'bg-teal-700 text-white border-teal-800'
                  : 'bg-white hover:bg-teal-50 text-teal-900 border-teal-300'
              }`}
            >
              <span>{showOmronGuide ? 'Thu gọn chỉ dẫn ▴' : 'ℹ️ Chỉ dẫn biểu tượng Omron ▾'}</span>
            </button>
          </div>
        </div>

        {showOmronGuide && (
          <div className="p-3.5 rounded-xl bg-white border-2 border-teal-300 text-xs sm:text-sm text-slate-700 space-y-2.5 leading-relaxed shadow-xs">
            <div className="font-black text-teal-950 flex items-center gap-1.5">
              <span>📖 Hướng dẫn nhận diện &amp; xử trí các biểu tượng cảnh báo máy Omron HEM-7183T1:</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              <div className="p-2.5 rounded-lg bg-amber-50/80 border border-amber-300 text-amber-950 space-y-1">
                <div className="font-extrabold flex items-center gap-1 text-amber-900">
                  <span>💓 1. Biểu tượng Nhịp tim không đều:</span>
                </div>
                <p>
                  <strong>Hình dạng:</strong> Trái tim có 2 vòng sóng xung quanh.
                </p>
                <p>
                  <strong>Ý nghĩa:</strong> Xuất hiện khi máy phát hiện nhịp tim lệch &gt; 25% so với mức trung bình từ 2 lần trở lên trong lúc đo. Là dấu hiệu sàng lọc sớm ngoại tâm thu hoặc rung nhĩ (AFib).
                </p>
                <p className="text-rose-900 font-bold">
                  <strong>Xử trí:</strong> Ngồi nghỉ tĩnh 3-5 phút, không nói chuyện, quấn lại vòng bít ngang tim và đo lại. Nếu lặp lại liên tiếp nhiều lần cần đưa đi khám Bác sĩ Tim mạch để đo điện tâm đồ (ECG/Holter 24h).
                </p>
              </div>

              <div className="p-2.5 rounded-lg bg-amber-50/80 border border-amber-300 text-amber-950 space-y-1">
                <div className="font-extrabold flex items-center gap-1 text-amber-900">
                  <span>🏃 2. Biểu tượng Cử động người khi đo:</span>
                </div>
                <p>
                  <strong>Hình dạng:</strong> Biểu tượng hình người đang di chuyển/vận động.
                </p>
                <p>
                  <strong>Ý nghĩa:</strong> Người đo cử động, rung lắc tay hoặc nói chuyện khiến cảm biến đo bị nhiễu sóng xung động mạch (rất dễ kích hoạt nhịp tim không đều giả).
                </p>
                <p className="text-amber-900 font-bold">
                  <strong>Xử trí:</strong> Ngồi tựa lưng, chân chạm đất, thả lỏng cánh tay ngang tim, giữ yên lặng hoàn toàn và bấm đo lại.
                </p>
              </div>

              <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-300 text-slate-800 space-y-1">
                <div className="font-extrabold flex items-center gap-1 text-teal-950">
                  <span>🔄 3. Biểu tượng Vòng bít &amp; Chữ OK:</span>
                </div>
                <p>
                  <strong>Vòng bít quấn đúng (Chữ OK):</strong> Vòng bít đã được quấn đủ chặt và đúng vị trí bắp tay.
                </p>
                <p>
                  <strong>Vòng bít quấn lỏng/sai:</strong> Không hiện chữ OK hoặc báo lỏng. Cần quấn lại mép dưới cách nếp gấp khuỷu tay 1-2 cm, ôm khít bắp tay (chèn vừa 1 ngón tay).
                </p>
              </div>

              <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-300 text-slate-800 space-y-1">
                <div className="font-extrabold flex items-center gap-1 text-teal-950">
                  <span>🔋 4. Chỉ báo Pin yếu &amp; Huyết áp cao:</span>
                </div>
                <p>
                  <strong>Tăng huyết áp tại nhà:</strong> Biểu tượng hoặc số nhấp nháy khi Tâm thu &ge; 135 mmHg hoặc Tâm trương &ge; 85 mmHg.
                </p>
                <p>
                  <strong>Biểu tượng Pin nhấp nháy:</strong> Pin yếu làm áp lực bơm không đều. Nên thay mới đồng bộ cả 4 viên pin AA 1.5V (dữ liệu bộ nhớ máy không bị mất).
                </p>
              </div>
            </div>
          </div>
        )}

        <div className="flex flex-wrap gap-2">
          {OMRON_HEM7183_VITALS_TAGS.map(renderTagButton)}
        </div>
      </div>
      {isPostStroke && (
        <div className="space-y-2 pb-2.5 border-b border-slate-200/80">
          <div className="text-xs sm:text-sm font-extrabold text-teal-950">
            🧠 Kiểm tra nhanh vùng khuyết sọ &amp; dấu hiệu thần kinh (1 chạm):
          </div>
          <div className="flex flex-wrap gap-2">
            {CRANIOPLASTY_FLAP_TAGS.map(renderTagButton)}
          </div>
        </div>
      )}

      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs sm:text-sm font-extrabold text-slate-800">
            🏷️{' '}
            {isPostStroke
              ? 'Tình trạng sinh hoạt & phục hồi trong ngày'
              : `Chạm chọn nhanh tình trạng của ${patientDisplayName}`}{' '}
            <span className="font-normal text-slate-600">(tự điền vào ô Ghi chú)</span>:
          </span>
          {profileType === 'general_health' && (
            <button
              type="button"
              onClick={() => setShowWhyTags((v) => !v)}
              aria-expanded={showWhyTags}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full border text-xs font-extrabold cursor-pointer transition ${
                showWhyTags
                  ? 'bg-teal-700 text-white border-teal-800'
                  : 'bg-white hover:bg-teal-50 text-teal-900 border-teal-300'
              }`}
            >
              <span>{showWhyTags ? 'Thu gọn ▴' : 'ℹ️ Tại sao nên bấm thẻ? ▾'}</span>
            </button>
          )}
        </div>
        {note.trim() && (
          <button
            type="button"
            onClick={() => onChangeNote('')}
            className="min-h-[48px] min-w-[48px] px-2.5 rounded-lg text-xs font-bold text-slate-600 hover:text-rose-700 cursor-pointer"
          >
            Xóa ghi chú ✕
          </button>
        )}
      </div>

      {showWhyTags && profileType === 'general_health' && (
        <div className="p-3 rounded-xl bg-white border border-teal-300 text-xs sm:text-sm text-slate-700 space-y-1.5 leading-relaxed">
          <div className="font-black text-teal-950">
            💡 Bấm thẻ 1 chạm giúp Bác sĩ &amp; gia đình thấy ngay bối cảnh khi đo huyết áp:
          </div>
          {IS_YOUNG_FAMILY_MODE ? (
            <ul className="list-disc list-inside space-y-1">
              <li><strong>Đau lưng / căng rễ S1:</strong> Ghi nhận diễn biến L5/S1 trước và sau khi dùng đơn thuốc, kèm nhắc tư thế giải áp 90/90.</li>
              <li><strong>Sau Cardio / Gyro Ball:</strong> Tách biệt số đo lúc vừa tập với nhịp nghỉ nền khi đối chiếu cùng Amazfit/Zepp.</li>
              <li><strong>Hơi choáng / hạ HA tư thế:</strong> Theo dõi tác dụng phụ giãn cơ - thần kinh trên nền huyết áp ~100/65 mmHg.</li>
            </ul>
          ) : (
            <ul className="list-disc list-inside space-y-1">
              <li><strong>Rượu bia &amp; Thuốc lá:</strong> Làm tăng huyết áp, khởi phát sưng chân Gout, kích thích đau bụng ruột kích thích (IBS) và tăng men gan GGT.</li>
              <li><strong>Sau Tennis / Đạp xe:</strong> Giúp tách biệt số đo lúc vừa tập xong với số đo lúc nghỉ ngơi thật sự.</li>
              <li><strong>Đau khớp Gout / Đau bụng IBS / Tức hạ sườn phải:</strong> Tự động hiện lời khuyên xử trí an toàn và tổng hợp vào Phiếu Trình Bác Sĩ.</li>
            </ul>
          )}
        </div>
      )}

      <div className="flex flex-wrap gap-2">{quickNoteTags.map(renderTagButton)}</div>

      {activeTipTags.length > 0 && (
        <div className="space-y-1.5">
          {activeTipTags.map((wt) => (
            <div
              key={wt.id}
              className={`p-3 rounded-xl border text-xs sm:text-sm leading-relaxed ${
                wt.tone === 'warn'
                  ? 'bg-amber-50 border-amber-300 text-amber-950'
                  : 'bg-teal-50 border-teal-300 text-teal-950'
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
