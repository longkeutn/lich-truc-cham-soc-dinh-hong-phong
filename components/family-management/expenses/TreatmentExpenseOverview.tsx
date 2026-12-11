'use client';

import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import type { ExpenseEntry } from '@/lib/types';
import { formatDateVN, formatVND } from './expenseTrackerUtils';
import {
  describeTreatmentExpense,
  FAMILY_MONEY_RECIPIENT,
  getTreatmentExpenseParts,
  reconcileTreatmentPerson,
  summarizeTreatmentFamilyMoney,
  TREATMENT_EXPENSE_LABELS,
  treatmentExpensePerson,
  treatmentExpenseTitle,
  type computeTreatmentExpenseTotals,
  type TreatmentExpenseGroup,
} from './treatmentExpenseJournal';

export function TreatmentExpenseReconciliation({
  groups,
  onEdit,
}: {
  groups: TreatmentExpenseGroup[];
  onEdit: (entry: ExpenseEntry) => void;
}) {
  const names = [...new Set(groups.flatMap((group) => group.entries
    .filter((entry) => entry.type === 'out' || entry.category === 'insurance_support' ||
      entry.category === 'family_reimbursement' || entry.category === 'family_contrib')
    .map((entry) => entry.category === 'family_contrib' ? FAMILY_MONEY_RECIPIENT : entry.personName?.trim() || '')
    .filter(Boolean)))].sort((a, b) => a.localeCompare(b, 'vi'));
  const [selection, setSelected] = useState<string | null>(null);
  const selected = selection ?? (names.includes(FAMILY_MONEY_RECIPIENT) ? FAMILY_MONEY_RECIPIENT : '');
  const rows = selected ? reconcileTreatmentPerson(groups, selected) : [];
  const provisional = rows.some((row) => row.pending);
  const familyMoney = summarizeTreatmentFamilyMoney(rows);
  const unclearPayments = rows.reduce((sum, row) => sum + row.unclearPayments, 0);
  const unclearRefunds = rows.reduce((sum, row) => sum + row.unclearRefunds, 0);
  const remaining = rows.reduce((sum, row) => sum + row.remaining, 0);

  if (!names.length) return null;
  return (
    <details className="rounded-2xl border border-slate-200 bg-white">
      <summary className="cursor-pointer p-4 font-semibold text-slate-900">Đối chiếu tiền đã nhận và đã chi</summary>
      <div className="space-y-3 border-t border-slate-100 p-4">
        <label className="block text-sm font-semibold text-slate-700">
          Chọn người để xem đối chiếu
          <select value={selected} onChange={(event) => setSelected(event.target.value)}
            className="mt-1 block min-h-[48px] w-full rounded-xl border border-slate-300 bg-white px-3 sm:w-auto">
            <option value="">Chọn thành viên</option>
            {names.map((name) => <option key={name}>{name}</option>)}
          </select>
        </label>
        {rows.length > 0 && (
          <div className="grid gap-2 text-sm sm:grid-cols-2">
            {selected === FAMILY_MONEY_RECIPIENT && (
              <div className="rounded-xl bg-slate-50 p-3">
                <h3 className="font-bold text-slate-900">Gia đình gửi Thành Long</h3>
                <dl className="mt-2 grid grid-cols-[1fr_auto] gap-x-3 gap-y-1 tabular-nums">
                  <dt>Đã nhận</dt><dd>{formatVND(familyMoney.received)}</dd>
                  <dt>Đã chi qua các đợt</dt><dd>{formatVND(familyMoney.paid)}</dd>
                  {familyMoney.refunded > 0 && <><dt>Viện hoàn từ nguồn này</dt><dd>{formatVND(familyMoney.refunded)}</dd></>}
                  <dt className="font-bold">{provisional ? 'Tạm còn theo sổ' : 'Còn lại theo sổ'}</dt>
                  <dd className="font-bold">{formatVND(familyMoney.remaining)}</dd>
                </dl>
                {familyMoney.inferred > 0 && (
                  <p className="mt-2 text-xs text-slate-700">Đã tạm ghép {formatVND(familyMoney.inferred)} theo ngày, số tiền và đợt điều trị.</p>
                )}
              </div>
            )}
            <div className="rounded-xl bg-teal-50 p-3 text-teal-950">
              <h3 className="font-bold">Tiền cá nhân đã bỏ ra</h3>
              <p className="mt-2">
                {provisional ? 'Tạm tính sau khi trừ tiền đã nhận lại' : 'Còn lại sau khi trừ tiền đã nhận lại'}
                {' · '}<strong>{formatVND(remaining)}</strong>
              </p>
            </div>
          </div>
        )}
        {provisional && (
          <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-950">
            Cần xác nhận nguồn tiền
            {unclearPayments > 0 && ` · Đã thanh toán ${formatVND(unclearPayments)}`}
            {unclearRefunds > 0 && ` · Đã nhận viện hoàn ${formatVND(unclearRefunds)}`}
            {familyMoney.inferred > 0 && ' · Có khoản sổ đã tạm ghép với tiền gia đình gửi.'}
          </p>
        )}
        {selected && rows.length === 0 && <p className="text-sm text-slate-600">Chưa có khoản để đối chiếu.</p>}
        {rows.map((row) => (
          <details key={row.id} className="rounded-xl border border-slate-200 p-3 text-sm">
            <summary className="cursor-pointer font-semibold text-slate-900">{row.label}</summary>
            <dl className="mt-2 grid grid-cols-[1fr_auto] gap-x-3 gap-y-1 tabular-nums">
              {row.receivedToSpend > 0 && <><dt>Gia đình gửi để thanh toán</dt><dd>{formatVND(row.receivedToSpend)}</dd></>}
              {row.paidFromFamily + row.matchedFamilyAmount > 0 && (
                <><dt>Đã chi từ tiền gia đình gửi</dt><dd>{formatVND(row.paidFromFamily + row.matchedFamilyAmount)}</dd></>
              )}
              {row.refundToFamilyMoney > 0 && <><dt>Viện hoàn từ tiền gia đình gửi</dt><dd>{formatVND(row.refundToFamilyMoney)}</dd></>}
              {row.paidPersonally > 0 && <><dt>Đã chi bằng tiền cá nhân</dt><dd>{formatVND(row.paidPersonally)}</dd></>}
              {row.hospitalRefund > 0 && <><dt>Viện hoàn vào phần tiền cá nhân</dt><dd>{formatVND(row.hospitalRefund)}</dd></>}
              {row.familyReturned > 0 && <><dt>Gia đình đã gửi lại</dt><dd>{formatVND(row.familyReturned)}</dd></>}
              {(row.paidPersonally > 0 || row.hospitalRefund > 0 || row.familyReturned > 0) &&
                <><dt className="font-semibold">Tiền cá nhân còn lại</dt><dd className="font-semibold">{formatVND(row.remaining)}</dd></>}
            </dl>
            {row.pending && <p className="mt-2 text-amber-900">Có khoản cần đối chiếu nguồn tiền.</p>}
            <ul className="mt-2 divide-y divide-slate-100">
              {row.entries.map((entry) => {
                const { label, sign } = describeTreatmentExpense(entry);
                const matchedDeposit = row.matchedFamilyPayments.get(entry.id);
                return (
                  <li key={entry.id} className="flex justify-between gap-3 py-2">
                    <div>
                      <p>{treatmentExpenseTitle(entry)}</p>
                      <p className="text-xs text-slate-600">
                        {[formatDateVN(entry.date), treatmentExpensePerson(entry), matchedDeposit ? '' : label, entry.note].filter(Boolean).join(' · ')}
                      </p>
                      {matchedDeposit && (
                        <p className="text-xs text-amber-900">Tạm ghép với khoản {matchedDeposit.personName || 'gia đình'} gửi cùng ngày.</p>
                      )}
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="tabular-nums">{sign}{formatVND(entry.amount)}</p>
                      {(entry.type === 'out' || entry.category === 'insurance_support') && (
                        <button type="button" onClick={() => onEdit(entry)}
                          aria-label={`Sửa nguồn tiền cho khoản ${entry.title}`}
                          className="min-h-[44px] font-semibold text-teal-800 underline">
                          {label === 'Chưa xác định nguồn tiền' ? 'Xác nhận nguồn' : 'Sửa nguồn'}
                        </button>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          </details>
        ))}
      </div>
    </details>
  );
}

export function TreatmentExpenseTotals({
  totals,
}: {
  totals: ReturnType<typeof computeTreatmentExpenseTotals>;
}) {
  return (
    <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3">
      <div className="rounded-2xl border border-teal-200 bg-teal-50/60 p-4">
        <dt className="text-sm font-semibold text-teal-950">{TREATMENT_EXPENSE_LABELS.spent}</dt>
        <dd className="mt-1 text-2xl font-extrabold tabular-nums text-teal-950">{formatVND(totals.spent)}</dd>
        {totals.refunded > 0 && (
          <dd className="mt-1 text-xs text-teal-900">
            Đã trừ {formatVND(totals.refunded)} tiền nhận lại từ bệnh viện.
          </dd>
        )}
      </div>
      <div className="rounded-2xl border border-slate-200 bg-white p-4">
        <dt className="text-sm font-semibold text-slate-700">{TREATMENT_EXPENSE_LABELS.family}</dt>
        <dd className="mt-1 text-2xl font-extrabold tabular-nums text-slate-900">{formatVND(totals.familySent)}</dd>
      </div>
    </dl>
  );
}

export function TreatmentExpenseOverview({
  groups,
  onOpenJournal,
}: {
  groups: TreatmentExpenseGroup[];
  onOpenJournal: (episode: TreatmentExpenseGroup['id']) => void;
}) {
  return (
    <section aria-label="Các đợt điều trị" className="space-y-2">
      {groups.length === 0 && (
        <p className="rounded-2xl border border-slate-200 bg-white p-4 text-sm text-slate-600">
          Chưa có khoản nào được ghi vào sổ.
        </p>
      )}
      {groups.map((group) => {
        const parts = getTreatmentExpenseParts(group.totals);
        return (
          <details key={group.id} className="group rounded-2xl border border-slate-200 bg-white">
            <summary className="min-h-[56px] flex cursor-pointer flex-wrap items-center justify-between gap-x-3 gap-y-1 p-4 list-none [&::-webkit-details-marker]:hidden">
              <div className="flex-1 min-w-[12rem]">
                <h3 className="text-base font-bold text-slate-950">{group.label}</h3>
                <p className="text-xs text-slate-600">{group.period} · {group.entries.length} giao dịch</p>
                {parts && <p className="mt-1 text-xs text-slate-700">{parts}</p>}
              </div>
              <div className="flex items-center gap-3">
                <div className="text-right">
                  <p className="text-xs text-slate-600">{TREATMENT_EXPENSE_LABELS.spent}</p>
                  <p className="font-bold tabular-nums text-slate-900">{formatVND(group.totals.spent)}</p>
                </div>
                <ChevronDown aria-hidden="true" className="size-4 shrink-0 text-slate-600 group-open:rotate-180" />
              </div>
            </summary>
            <div className="border-t border-slate-100 px-4 pb-3">
              <ul className="divide-y divide-slate-100">
                {[...group.entries].reverse().map((entry) => {
                  const { sign, label } = describeTreatmentExpense(entry);
                  return (
                    <li key={entry.id} className="flex justify-between gap-3 py-3 text-sm">
                      <div>
                        <p className="text-xs text-slate-600">
                          {[formatDateVN(entry.date), treatmentExpensePerson(entry)].filter(Boolean).join(' · ')}
                        </p>
                        <p className="font-medium text-slate-900">{treatmentExpenseTitle(entry)}</p>
                        {label && <p className="text-xs text-slate-600">{label}</p>}
                        {entry.note && <p className="text-xs text-slate-600">{entry.note}</p>}
                      </div>
                      <span className="shrink-0 font-semibold tabular-nums">
                        {sign}{formatVND(entry.amount)}
                      </span>
                    </li>
                  );
                })}
              </ul>
              <button
                type="button"
                onClick={() => onOpenJournal(group.id)}
                className="min-h-[48px] rounded-xl px-3 text-sm font-semibold text-teal-800 hover:bg-teal-50"
              >
                Mở trong nhật ký
              </button>
            </div>
          </details>
        );
      })}
    </section>
  );
}
