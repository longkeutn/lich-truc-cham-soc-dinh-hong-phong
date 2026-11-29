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
  note,
  onChangeNote,
}: VitalsSymptomSelectorProps) {
  const isPostStroke = profileType === 'post_stroke_cranioplasty';
  const quickNoteTags = getQuickNoteTagsForProfile(profileType);

  const [activeTab, setActiveTab] = React.useState<'omron' | 'symptoms' | 'flap'>('omron');
  const [isCollapsed, setIsCollapsed] = React.useState(false);
  const [showOmronGuide, setShowOmronGuide] = React.useState(false);
  const [showWhyTags, setShowWhyTags] = React.useState(false);

  const allDisplayedTags = [
    ...OMRON_HEM7183_VITALS_TAGS,
    ...(isPostStroke ? CRANIOPLASTY_FLAP_TAGS : []),
    ...quickNoteTags,
  ];

  const selectedTags = allDisplayedTags.filter(
    (t, idx, arr) =>
      isQuickNoteTagSelected(note, t.value) &&
      arr.findIndex((x) => x.value === t.value) === idx
  );

  const omronSelectedCount = OMRON_HEM7183_VITALS_TAGS.filter((t) =>
    isQuickNoteTagSelected(note, t.value)
  ).length;

  const symptomSelectedCount = quickNoteTags.filter((t) =>
    isQuickNoteTagSelected(note, t.value)
  ).length;

  const flapSelectedCount = isPostStroke
    ? CRANIOPLASTY_FLAP_TAGS.filter((t) => isQuickNoteTagSelected(note, t.value)).length
    : 0;

  const totalSelectedCount = selectedTags.length;

  const activeTipTags = selectedTags.filter((t) => Boolean(t.clinicalTip));

  const currentTabTags =
    activeTab === 'omron'
      ? OMRON_HEM7183_VITALS_TAGS
      : activeTab === 'flap' && isPostStroke
        ? CRANIOPLASTY_FLAP_TAGS
        : quickNoteTags;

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
        className={`min-h-[40px] px-2.5 py-1.5 rounded-lg text-xs sm:text-sm font-bold border transition-all cursor-pointer active:scale-95 inline-flex items-center gap-1 shadow-2xs ${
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
      {/* 1. THANH TIÊU ĐỀ SIÊU GỌN GÀNG */}
      <div className="flex items-center justify-between gap-1.5 flex-wrap">
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-xs sm:text-sm font-extrabold text-slate-800">
            🏷️ Thẻ chọn nhanh khi đo:
          </span>
          {totalSelectedCount > 0 && (
            <span className="px-2 py-0.5 rounded-full bg-teal-100 text-teal-900 text-[11px] font-black border border-teal-300">
              {totalSelectedCount} đã chọn
            </span>
          )}
        </div>

        <div className="flex items-center gap-1">
          {note.trim() && (
            <button
              type="button"
              onClick={() => onChangeNote('')}
              className="px-2 py-1 rounded-lg text-xs font-bold text-slate-500 hover:text-rose-700 cursor-pointer"
            >
              Xóa ghi chú ✕
            </button>
          )}
          <button
            type="button"
            onClick={() => setIsCollapsed((v) => !v)}
            aria-expanded={!isCollapsed}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 cursor-pointer"
          >
            <span>{isCollapsed ? 'Mở chọn thẻ ▾' : 'Thu gọn ▴'}</span>
          </button>
        </div>
      </div>

      {/* 2. DẢI THẺ ĐÃ CHỌN (HIỆN THỊ NGAY CẢ KHI THU GỌN ĐỂ KHÔNG BỊ QUÊN) */}
      {selectedTags.length > 0 && (
        <div className="flex flex-wrap items-center gap-1 pt-0.5">
          <span className="text-[11px] font-extrabold text-slate-500 uppercase tracking-tight mr-0.5">
            Đã chọn:
          </span>
          {selectedTags.map((t) => (
            <span
              key={t.id}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-bold bg-teal-50 text-teal-900 border border-teal-300 shadow-2xs"
            >
              <span>{t.label}</span>
              <button
                type="button"
                onClick={() => onChangeNote((prev) => toggleQuickNoteTag(prev, t.value))}
                className="hover:text-rose-700 cursor-pointer p-0.5 text-slate-400 hover:text-rose-600 font-black"
                title="Bỏ chọn thẻ này"
              >
                ✕
              </button>
            </span>
          ))}
        </div>
      )}

      {/* 3. NỘI DUNG CHỌN THEO TAB (CHỈ CHIẾM 1-2 HÀNG CHIỀU CAO) */}
      {!isCollapsed && (
        <div className="space-y-2 pt-1 border-t border-slate-200/80">
          {/* Thanh Tab Chuyển Nhóm */}
          <div className="flex items-center justify-between gap-1 flex-wrap">
            <div className="flex items-center gap-1 p-0.5 bg-slate-200/80 rounded-xl overflow-x-auto no-scrollbar">
              <button
                type="button"
                onClick={() => setActiveTab('omron')}
                className={`px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-lg text-xs font-black transition cursor-pointer shrink-0 flex items-center gap-1.5 ${
                  activeTab === 'omron'
                    ? 'bg-white text-rose-900 shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <span>🫀 Máy Omron</span>
                {omronSelectedCount > 0 && (
                  <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-rose-600 text-white font-extrabold">
                    {omronSelectedCount}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('symptoms')}
                className={`px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-lg text-xs font-black transition cursor-pointer shrink-0 flex items-center gap-1.5 ${
                  activeTab === 'symptoms'
                    ? 'bg-white text-teal-900 shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <span>🏷️ Triệu chứng</span>
                {symptomSelectedCount > 0 && (
                  <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-teal-600 text-white font-extrabold">
                    {symptomSelectedCount}
                  </span>
                )}
              </button>

              {isPostStroke && (
                <button
                  type="button"
                  onClick={() => setActiveTab('flap')}
                  className={`px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-lg text-xs font-black transition cursor-pointer shrink-0 flex items-center gap-1.5 ${
                    activeTab === 'flap'
                      ? 'bg-white text-teal-900 shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <span>🧠 Khuyết sọ</span>
                  {flapSelectedCount > 0 && (
                    <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-amber-600 text-white font-extrabold">
                      {flapSelectedCount}
                    </span>
                  )}
                </button>
              )}
            </div>

            {/* Nút Hướng Dẫn Biểu Tượng */}
            {activeTab === 'omron' && (
              <button
                type="button"
                onClick={() => setShowOmronGuide((v) => !v)}
                className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg border text-xs font-extrabold cursor-pointer transition ${
                  showOmronGuide
                    ? 'bg-teal-700 text-white border-teal-800'
                    : 'bg-white hover:bg-teal-50 text-teal-900 border-teal-300'
                }`}
              >
                <span>{showOmronGuide ? 'Đóng chỉ dẫn ▴' : 'ℹ️ Chỉ dẫn biểu tượng ▾'}</span>
              </button>
            )}

            {activeTab === 'symptoms' && profileType === 'general_health' && (
              <button
                type="button"
                onClick={() => setShowWhyTags((v) => !v)}
                className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg border text-xs font-extrabold cursor-pointer transition ${
                  showWhyTags
                    ? 'bg-teal-700 text-white border-teal-800'
                    : 'bg-white hover:bg-teal-50 text-teal-900 border-teal-300'
                }`}
              >
                <span>{showWhyTags ? 'Thu gọn ▴' : 'ℹ️ Tại sao bấm thẻ? ▾'}</span>
              </button>
            )}
          </div>

          {/* Bảng Chỉ Dẫn Biểu Tượng Omron (Chỉ Hiện Khi Bấm) */}
          {showOmronGuide && (
            <div className="p-3 rounded-xl bg-white border-2 border-teal-300 text-xs text-slate-700 space-y-2 leading-relaxed shadow-xs">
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
                  <div className="font-extrabold text-amber-900">🏃 2. Lỗi cử động khi đo:</div>
                  <p>Rung tay, cử động hoặc nói chuyện làm nhiễu sóng xung động mạch (dễ báo loạn nhịp giả).</p>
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

          {/* Khung Giải Thích Tại Sao Bấm Thẻ */}
          {showWhyTags && profileType === 'general_health' && (
            <div className="p-3 rounded-xl bg-white border border-teal-300 text-xs text-slate-700 space-y-1 leading-relaxed">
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

          {/* Lưới Thẻ Nút Bấm Của Tab Hiện Tại (Gọn gàng trong 1-2 hàng) */}
          <div className="flex flex-wrap gap-1.5 pt-0.5">
            {currentTabTags.map(renderTagButton)}
          </div>
        </div>
      )}

      {/* 4. HỘP LƯU Ý LÂM SÀNG GỌN GÀNG KHI CÓ THẺ CẦN CHÚ Ý */}
      {activeTipTags.length > 0 && !isCollapsed && (
        <div className="space-y-1 pt-1 border-t border-slate-200/80">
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
