'use client';

import React, { useEffect, useRef, useState } from 'react';
import type {
  ExpenseCategory,
  ExpenseEntry,
  ExpenseStage,
  ExpenseType,
  FamilyMember,
  PaymentSource,
  TreatmentExpenseStage,
} from '@/lib/types';
import { getVietnamDateStr } from '@/lib/config';
import { Calendar, Camera, Minus, Plus, Tag, X } from 'lucide-react';
import {
  CATEGORY_CONFIG,
  compressReceiptImage,
  formatNumberInput,
  normalizePaymentSource,
  PAYMENT_SOURCE_CONFIG,
  QUICK_AMOUNTS,
  STAGE_CONFIG,
} from './expenseTrackerUtils';
import {
  getTreatmentCategoryLabel,
  getTreatmentEpisode,
  isPersonalHospitalRefund,
  makeTreatmentExpenseStage,
  TREATMENT_EXPENSE_OPTIONS,
  TREATMENT_PAYMENT_LABELS,
  treatmentExpenseTitle,
  type TreatmentExpenseGroup,
} from './treatmentExpenseJournal';

interface ExpenseEntryFormModalProps {
  isOpen: boolean;
  editingEntry: ExpenseEntry | null;
  initialType: ExpenseType;
  members: FamilyMember[];
  treatmentGroups?: TreatmentExpenseGroup[];
  preferredEpisode?: string;
  onClose: () => void;
  onSaveExpense: (entry: ExpenseEntry) => Promise<void>;
  showToast: (msg: string, type?: 'info' | 'success' | 'warn') => void;
}

export default function ExpenseEntryFormModal({
  isOpen,
  editingEntry,
  initialType,
  members,
  treatmentGroups,
  preferredEpisode,
  onClose,
  onSaveExpense,
  showToast,
}: ExpenseEntryFormModalProps) {
  const [formType, setFormType] = useState<ExpenseType>('out');
  const [formDate, setFormDate] = useState<string>(() => getVietnamDateStr());
  const [formAmountStr, setFormAmountStr] = useState<string>('');
  const usesTreatmentEpisodes = treatmentGroups !== undefined;
  const [formStage, setFormStage] = useState<ExpenseEntry['stage'] | 'new-episode'>('home_care');
  const [newEpisodeName, setNewEpisodeName] = useState('');
  const [formCategory, setFormCategory] = useState<ExpenseCategory>('medicine');
  const [formTitle, setFormTitle] = useState<string>('');
  const [formPersonName, setFormPersonName] = useState<string>('');
  const [formPaymentSource, setFormPaymentSource] = useState<PaymentSource>('fund_or_advance');
  const [formNote, setFormNote] = useState<string>('');
  const [formReceiptImage, setFormReceiptImage] = useState<string>('');
  const [isSaving, setIsSaving] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setNewEpisodeName('');
    if (editingEntry) {
      setFormType(editingEntry.type);
      setFormDate(editingEntry.date);
      setFormAmountStr(formatNumberInput(editingEntry.amount));
      const safeStage: ExpenseStage =
        editingEntry.stage === 'emergency' ||
        editingEntry.stage === 'rehab_hospital' ||
        editingEntry.stage === 'home_care'
          ? editingEntry.stage
          : 'emergency';
      setFormStage(usesTreatmentEpisodes ? getTreatmentEpisode(editingEntry) : safeStage);
      setFormCategory(editingEntry.category);
      setFormTitle(usesTreatmentEpisodes ? treatmentExpenseTitle(editingEntry) : editingEntry.title);
      setFormPersonName(editingEntry.personName || '');
      setFormPaymentSource(usesTreatmentEpisodes && isPersonalHospitalRefund(editingEntry)
        ? 'direct_member' : normalizePaymentSource(editingEntry.paymentSource));
      setFormNote(editingEntry.note || '');
      setFormReceiptImage(editingEntry.receiptImage || '');
    } else {
      setFormType(initialType);
      setFormDate(getVietnamDateStr());
      setFormAmountStr('');
      setFormStage(usesTreatmentEpisodes
        ? (preferredEpisode?.startsWith('episode:') ? preferredEpisode as TreatmentExpenseStage : 'episode:other')
        : 'home_care');
      setFormCategory(initialType === 'out' ? 'medicine' : 'family_contrib');
      setFormTitle('');
      setFormPersonName('');
      setFormPaymentSource('fund_or_advance');
      setFormNote('');
      setFormReceiptImage('');
    }
  }, [isOpen, editingEntry, initialType, usesTreatmentEpisodes, preferredEpisode]);

  if (!isOpen) return null;

  const availableCategories = (Object.keys(CATEGORY_CONFIG) as ExpenseCategory[]).filter(
    (k) => CATEGORY_CONFIG[k].type === formType && (usesTreatmentEpisodes || k !== 'family_reimbursement')
  );
  const episodeOptions = new Map<TreatmentExpenseStage, string>(
    TREATMENT_EXPENSE_OPTIONS.map(({ id, label }) => [id, label])
  );
  treatmentGroups?.forEach(({ id, label }) => episodeOptions.set(id, label));

  const handleSwitchFormType = (nextType: ExpenseType) => {
    if (nextType !== formType && usesTreatmentEpisodes) setFormPaymentSource('fund_or_advance');
    setFormType(nextType);
    if (nextType === 'out' && CATEGORY_CONFIG[formCategory]?.type !== 'out') {
      setFormCategory('medicine');
    } else if (nextType === 'in' && CATEGORY_CONFIG[formCategory]?.type !== 'in') {
      setFormCategory('family_contrib');
    }
  };

  const handleReceiptUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressReceiptImage(file);
      setFormReceiptImage(compressed);
      showToast('Đã đính kèm ảnh hóa đơn / biên lai', 'info');
    } catch {
      showToast('Không thể đọc file ảnh này', 'warn');
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleSaveForm = async (e: React.FormEvent) => {
    e.preventDefault();
    const rawAmount = Number(formAmountStr.replace(/\D/g, ''));
    if (!rawAmount || rawAmount <= 0) {
      showToast('Vui lòng nhập số tiền hợp lệ lớn hơn 0', 'warn');
      return;
    }
    if (!formTitle.trim()) {
      showToast('Vui lòng nhập nội dung khoản thu/chi', 'warn');
      return;
    }
    if (formStage === 'new-episode' && !newEpisodeName.trim()) {
      showToast('Nhập tên đợt điều trị mới.', 'warn');
      return;
    }
    if (usesTreatmentEpisodes && formStage === 'episode:other' && (
      formCategory === 'family_reimbursement' ||
      (formCategory === 'insurance_support' && formPaymentSource === 'direct_member')
    )) {
      showToast('Chọn đợt điều trị để đối chiếu khoản tiền nhận lại.', 'warn');
      return;
    }

    setIsSaving(true);
    try {
      const nowIso = new Date().toISOString();
      const entry: ExpenseEntry = {
        id: editingEntry?.id || `exp-${Date.now()}`,
        date: formDate || getVietnamDateStr(),
        type: formType,
        amount: rawAmount,
        stage: formStage === 'new-episode' ? makeTreatmentExpenseStage(newEpisodeName) : formStage,
        category: formCategory,
        title: formTitle.trim(),
        personName: formPersonName.trim() || undefined,
        paymentSource: formType === 'out' || (usesTreatmentEpisodes && formCategory === 'insurance_support')
          ? formPaymentSource : 'fund_or_advance',
        note: formNote.trim() || undefined,
        receiptImage: formReceiptImage || undefined,
        createdAt: editingEntry?.createdAt || nowIso,
        updatedAt: nowIso,
      };

      await onSaveExpense(entry);
      onClose();
      showToast(
        editingEntry ? 'Đã cập nhật khoản thu chi!' : 'Đã ghi vào Sổ Thu Chi!',
        'success'
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-lg w-full max-h-[92vh] overflow-y-auto p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h3 className="text-lg font-extrabold text-slate-900">
            {editingEntry ? 'Chỉnh Sửa Khoản Thu / Chi' : 'Ghi Chép Khoản Thu / Chi Mới'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng biểu mẫu thu chi"
            className="min-h-[48px] min-w-[48px] rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSaveForm} className="space-y-4">
          <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-xl">
            <button
              type="button"
              onClick={() => handleSwitchFormType('out')}
              className={`min-h-[48px] min-w-[48px] py-2.5 rounded-lg text-xs sm:text-sm font-extrabold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                formType === 'out'
                  ? 'bg-rose-600 text-white shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Minus className="w-4 h-4" />
              <span>Khoản Chi Điều Trị</span>
            </button>
            <button
              type="button"
              onClick={() => handleSwitchFormType('in')}
              className={`min-h-[48px] min-w-[48px] py-2.5 rounded-lg text-xs sm:text-sm font-extrabold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                formType === 'in'
                  ? 'bg-emerald-600 text-white shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Plus className="w-4 h-4" />
              <span>{usesTreatmentEpisodes ? 'Khoản nhận' : 'Khoản Thu Vào Quỹ'}</span>
            </button>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              Số tiền (VNĐ) *
            </label>
            <div className="relative">
              <input
                type="text"
                inputMode="numeric"
                value={formAmountStr}
                onChange={(e) => setFormAmountStr(formatNumberInput(e.target.value))}
                placeholder="VD: 1.500.000"
                className="w-full min-h-[52px] px-4 py-3 pr-12 rounded-xl border border-slate-300 bg-slate-50 focus:bg-white text-lg font-extrabold text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600"
              />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-extrabold text-slate-600">
                VNĐ
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5 mt-2">
              {QUICK_AMOUNTS.map((qa) => (
                <button
                  key={qa.value}
                  type="button"
                  onClick={() => setFormAmountStr(formatNumberInput(qa.value))}
                  className="min-h-[48px] min-w-[48px] px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-teal-50 hover:text-teal-800 border border-slate-200 text-xs font-bold text-slate-700 transition cursor-pointer"
                >
                  {qa.label}
                </button>
              ))}
            </div>
          </div>

          {formType === 'out' && formCategory !== 'internal_transfer' && (
            <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3.5 space-y-2">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                {usesTreatmentEpisodes ? 'Nguồn tiền thanh toán' : 'Nguồn tiền chi trả *'}
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {(Object.keys(PAYMENT_SOURCE_CONFIG) as PaymentSource[]).filter(
                  (src) => usesTreatmentEpisodes
                    ? src !== 'direct_member' || formPaymentSource === 'direct_member'
                    : src !== 'family_sent' && src !== 'personal_confirmed',
                ).map((src) => {
                  const cfg = PAYMENT_SOURCE_CONFIG[src];
                  const active = formPaymentSource === src;
                  return (
                    <button
                      key={src}
                      type="button"
                      onClick={() => setFormPaymentSource(src)}
                      className={`min-h-[48px] text-left p-2.5 rounded-xl border transition cursor-pointer ${
                        active
                          ? 'bg-teal-700 text-white border-teal-700 shadow-xs'
                          : 'bg-white hover:bg-slate-100 text-slate-800 border-slate-200'
                      }`}
                    >
                      <div className="text-xs font-extrabold">
                        {usesTreatmentEpisodes ? TREATMENT_PAYMENT_LABELS[src] : `${cfg.icon} ${cfg.shortLabel}`}
                      </div>
                      {!usesTreatmentEpisodes && <div
                        className={`text-[11px] mt-0.5 leading-snug ${
                          active ? 'text-teal-50' : 'text-slate-600'
                        }`}
                      >
                        {cfg.description}
                      </div>}
                    </button>
                  );
                })}
              </div>
              {usesTreatmentEpisodes && formPaymentSource === 'family_sent' && (
                <p className="text-xs text-slate-600">Có thể ghi tên người gửi hoặc thông tin khoản chuyển trong ghi chú.</p>
              )}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                <Calendar className="w-3.5 h-3.5 inline mr-1" />
                Ngày phát sinh *
              </label>
              <input
                type="date"
                value={formDate}
                onChange={(e) => setFormDate(e.target.value)}
                className="w-full min-h-[48px] px-3.5 py-2.5 rounded-xl border border-slate-300 bg-slate-50 text-sm font-bold text-slate-800"
              />
            </div>

            <div>
              <label htmlFor="expense-treatment-stage" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                {usesTreatmentEpisodes ? 'Đợt điều trị' : 'Giai đoạn điều trị'}
              </label>
              <select
                id="expense-treatment-stage"
                value={formStage}
                onChange={(e) => setFormStage(e.target.value as typeof formStage)}
                className="w-full min-h-[48px] px-3 py-2.5 rounded-xl border border-slate-300 bg-slate-50 text-sm font-bold text-slate-800"
              >
                {usesTreatmentEpisodes ? (
                  <>
                    {Array.from(episodeOptions, ([id, label]) => <option key={id} value={id}>{label}</option>)}
                    <option value="new-episode">Thêm đợt điều trị mới</option>
                  </>
                ) : (Object.keys(STAGE_CONFIG) as ExpenseStage[]).map((stg) => (
                  <option key={stg} value={stg}>
                    {STAGE_CONFIG[stg].icon} {STAGE_CONFIG[stg].shortLabel}
                  </option>
                ))}
              </select>
              {usesTreatmentEpisodes && formCategory === 'insurance_support' && (
                <p className="mt-1 text-xs text-slate-600">
                  Chọn cùng đợt với khoản đã nộp để tiền nhận lại được tính vào đúng đợt.
                </p>
              )}
              {formStage === 'new-episode' && (
                <input
                  type="text"
                  aria-label="Tên đợt điều trị mới"
                  required
                  maxLength={100}
                  value={newEpisodeName}
                  onChange={(e) => setNewEpisodeName(e.target.value)}
                  placeholder="Ví dụ: Phục hồi chức năng tháng 1"
                  className="mt-2 w-full min-h-[48px] rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                />
              )}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              <Tag className="w-3.5 h-3.5 inline mr-1" />
              Nhóm danh mục *
            </label>
            <select
              value={formCategory}
              onChange={(e) => {
                setFormCategory(e.target.value as ExpenseCategory);
                if (formType === 'in') setFormPaymentSource('fund_or_advance');
              }}
              className="w-full min-h-[48px] px-3.5 py-2.5 rounded-xl border border-slate-300 bg-slate-50 text-sm font-bold text-slate-800"
            >
              {availableCategories.map((cat) => (
                <option key={cat} value={cat}>
                  {CATEGORY_CONFIG[cat].icon} {usesTreatmentEpisodes
                    ? getTreatmentCategoryLabel(cat, CATEGORY_CONFIG[cat].label)
                    : CATEGORY_CONFIG[cat].label}
                </option>
              ))}
            </select>
          </div>

          {usesTreatmentEpisodes && formCategory === 'insurance_support' && (
            <label className="block text-xs font-bold text-slate-700">
              Khoản viện hoàn thuộc nguồn tiền nào?
              <select
                value={formPaymentSource}
                onChange={(e) => setFormPaymentSource(e.target.value as PaymentSource)}
                className="mt-1 w-full min-h-[48px] rounded-xl border border-slate-300 bg-white px-3 text-sm"
              >
                <option value="fund_or_advance">Chưa xác định</option>
                <option value="direct_member">Tiền cá nhân của người nhận đã chi trong đợt này</option>
                <option value="family_sent">Tiền gia đình gửi để chi</option>
              </select>
            </label>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              Nội dung chi tiết *
            </label>
            <input
              type="text"
              value={formTitle}
              onChange={(e) => setFormTitle(e.target.value)}
              placeholder={
                formType === 'out'
                  ? 'VD: Đóng tạm ứng viện phí đợt cấp cứu / Mua thuốc huyết áp...'
                  : usesTreatmentEpisodes ? 'Ví dụ: Gia đình gửi để chăm sóc Bố' : 'VD: Anh Dũng chuyển vào quỹ chăm sóc bố...'
              }
              className="w-full min-h-[48px] px-3.5 py-2.5 rounded-xl border border-slate-300 bg-slate-50 focus:bg-white text-sm font-bold text-slate-900"
            />
            {CATEGORY_CONFIG[formCategory]?.suggestions?.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-2">
                {(usesTreatmentEpisodes && formCategory === 'family_contrib'
                  ? ['Gửi Thành Long để chi cho Bố']
                  : CATEGORY_CONFIG[formCategory].suggestions).map((sug) => (
                  <button
                    key={sug}
                    type="button"
                    onClick={() => setFormTitle(sug)}
                    className="min-h-[48px] min-w-[48px] px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700 transition cursor-pointer"
                  >
                    + {sug}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              {formType === 'in'
                ? usesTreatmentEpisodes
                  ? formCategory === 'insurance_support' ? 'Người nhận tiền viện hoàn'
                    : formCategory === 'family_reimbursement' ? 'Người nhận tiền gửi lại'
                    : 'Người gửi tiền'
                  : 'Người gửi vào quỹ / Nguồn đóng góp'
                : 'Người trực tiếp đi thanh toán (Tùy chọn)'}
            </label>
            {usesTreatmentEpisodes && formCategory === 'family_contrib' && (
              <p className="mb-1.5 text-xs text-slate-600">Người nhận để chi cho Bố là Thành Long.</p>
            )}
            {usesTreatmentEpisodes && formCategory === 'family_reimbursement' && (
              <p className="mb-1.5 text-xs text-slate-600">Chọn đúng đợt điều trị và ghi tên người gửi lại trong ghi chú.</p>
            )}
            {formType === 'out' && !usesTreatmentEpisodes && (
              <p className="text-xs text-slate-600 mb-1.5">
                Ghi tên để tiện nhớ ai đã đi đóng/mua khoản này. Mọi khoản chi đều tính chung vào quỹ.
              </p>
            )}
            <input
              type="text"
              required={usesTreatmentEpisodes && (
                formCategory === 'family_reimbursement' ||
                ((formPaymentSource === 'direct_member' || formPaymentSource === 'personal_confirmed') &&
                  formCategory !== 'internal_transfer')
              )}
              value={formPersonName}
              onChange={(e) => setFormPersonName(e.target.value)}
              placeholder={usesTreatmentEpisodes ? 'Chọn bên dưới hoặc nhập tên'
                : formType === 'in' ? 'Chọn bên dưới hoặc nhập tên (VD: Anh Dũng, BHYT...)'
                : 'Để trống nếu là chi từ quỹ chung...'}
              className="w-full min-h-[48px] px-3.5 py-2.5 rounded-xl border border-slate-300 bg-slate-50 focus:bg-white text-sm font-semibold text-slate-800"
            />
            <div className="flex flex-wrap gap-1.5 mt-2">
              {formType === 'out' && (
                <button
                  type="button"
                  onClick={() => setFormPersonName('')}
                  className={
                    'min-h-[48px] px-3 py-1.5 rounded-xl border text-xs font-bold transition cursor-pointer ' +
                    (formPersonName === ''
                      ? 'bg-teal-700 text-white border-teal-700'
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200')
                  }
                >
                  {usesTreatmentEpisodes ? 'Không ghi tên' : '💼 Quỹ chung (không ghi tên)'}
                </button>
              )}
              {members.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setFormPersonName(m.name)}
                  className={
                    'min-h-[48px] px-3 py-1.5 rounded-xl border text-xs font-bold transition cursor-pointer ' +
                    (formPersonName === m.name
                      ? 'bg-teal-700 text-white border-teal-700'
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200')
                  }
                >
                  {m.name}
                </button>
              ))}
            </div>
          </div>

          {formType === 'out' && formCategory !== 'internal_transfer' && (
            <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3.5 space-y-2">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                Nguồn tiền chi trả *
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {(Object.keys(PAYMENT_SOURCE_CONFIG) as PaymentSource[]).map((src) => {
                  const cfg = PAYMENT_SOURCE_CONFIG[src];
                  const active = formPaymentSource === src;
                  return (
                    <button
                      key={src}
                      type="button"
                      onClick={() => setFormPaymentSource(src)}
                      className={`min-h-[48px] text-left p-2.5 rounded-xl border transition cursor-pointer ${
                        active
                          ? 'bg-teal-700 text-white border-teal-700 shadow-xs'
                          : 'bg-white hover:bg-slate-100 text-slate-800 border-slate-200'
                      }`}
                    >
                      <div className="text-xs font-extrabold">
                        {cfg.icon} {cfg.shortLabel}
                      </div>
                      <div
                        className={`text-[11px] mt-0.5 leading-snug ${
                          active ? 'text-teal-50' : 'text-slate-600'
                        }`}
                      >
                        {cfg.description}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Ghi chú thêm (nếu có)
              </label>
              <input
                type="text"
                value={formNote}
                onChange={(e) => setFormNote(e.target.value)}
                placeholder="Số biên lai, tên nhà thuốc, ghi chú..."
                className="w-full min-h-[48px] px-3.5 py-2.5 rounded-xl border border-slate-300 bg-slate-50 text-xs sm:text-sm text-slate-800"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Ảnh hóa đơn / biên lai
              </label>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleReceiptUpload}
                className="hidden"
              />
              {!formReceiptImage ? (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full min-h-[48px] py-2.5 px-3 rounded-xl border border-dashed border-slate-300 bg-slate-50 hover:bg-slate-100 text-xs font-bold text-slate-700 flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Camera className="w-4 h-4 text-teal-700" />
                  <span>Chụp / Chọn ảnh biên lai</span>
                </button>
              ) : (
                <div className="min-h-[48px] min-w-[48px] flex items-center justify-between px-3 py-1 rounded-xl bg-teal-50 border border-teal-200">
                  <span className="text-xs font-bold text-teal-800 truncate">
                    ✅ Đã đính kèm ảnh
                  </span>
                  <button
                    type="button"
                    onClick={() => setFormReceiptImage('')}
                    className="min-h-[48px] min-w-[48px] px-2 text-xs font-extrabold text-rose-600 hover:underline ml-2 cursor-pointer inline-flex items-center"
                  >
                    Xóa ảnh
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[48px] min-w-[48px] px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs sm:text-sm font-bold cursor-pointer"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="min-h-[48px] min-w-[48px] px-5 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 disabled:opacity-50 text-white text-xs sm:text-sm font-extrabold shadow-sm cursor-pointer"
            >
              {isSaving
                ? 'Đang lưu...'
                : editingEntry
                ? 'Lưu cập nhật'
                : 'Lưu vào Sổ Thu Chi'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
