'use client';

import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { formatDateVN, formatVND } from './expenseTrackerUtils';
import {
  describeTreatmentExpense,
  getTreatmentExpenseParts,
  reconcileTreatmentPerson,
  TREATMENT_EXPENSE_LABELS,
  treatmentExpensePerson,
  treatmentExpenseTitle,
  type computeTreatmentExpenseTotals,
  type TreatmentExpenseGroup,
} from './treatmentExpenseJournal';

export function TreatmentExpenseReconciliation({ groups }: { groups: TreatmentExpenseGroup[] }) {
  const names = [...new Set(groups.flatMap((group) => group.entries
    .filter((entry) => entry.type === 'out' || entry.category === 'insurance_support' ||
      entry.category === 'family_reimbursement')
    .map((entry) => entry.personName?.trim() || '')
    .filter(Boolean)))].sort((a, b) => a.localeCompare(b, 'vi'));
  const [selected, setSelected] = useState('');
  const rows = selected ? reconcileTreatmentPerson(groups, selected) : [];
  const provisional = rows.some((row) => row.pending);

  if (!names.length) return null;
  return (
    <details className="rounded-2xl border border-slate-200 bg-white">
      <summary className="cursor-pointer p-4 font-semibold text-slate-900">Ai đã chi, ai đã nhận lại</summary>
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
          <p className="rounded-xl bg-teal-50 p-3 text-sm text-teal-950">
            {provisional ? 'Tạm tính theo các khoản đã xác nhận' : 'Tiền cá nhân còn lại sau đối chiếu'}
            {' · '}<strong>{formatVND(rows.reduce((sum, row) => sum + row.remaining, 0))}</strong>
          </p>
        )}
        {selected && rows.length === 0 && <p className="text-sm text-slate-600">Chưa có khoản để đối chiếu.</p>}
        {rows.map((row) => (
          <details key={row.id} className="rounded-xl border border-slate-200 p-3 text-sm">
            <summary className="cursor-pointer font-semibold text-slate-900">{row.label}</summary>
            <dl className="mt-2 grid grid-cols-[1fr_auto] gap-x-3 gap-y-1 tabular-nums">
              <dt>Đã chi bằng tiền cá nhân</dt><dd>{formatVND(row.paidPersonally)}</dd>
              <dt>Viện hoàn vào phần tiền cá nhân</dt><dd>{formatVND(row.hospitalRefund)}</dd>
              {row.familyReturned > 0 && <><dt>Gia đình đã gửi lại</dt><dd>{formatVND(row.familyReturned)}</dd></>}
              <dt className="font-semibold">Còn lại sau đối chiếu</dt><dd className="font-semibold">{formatVND(row.remaining)}</dd>
            </dl>
            {row.pending && <p className="mt-2 text-amber-900">Có khoản cần đối chiếu nguồn tiền.</p>}
            <ul className="mt-2 divide-y divide-slate-100">
              {row.entries.map((entry) => {
                const { label, sign } = describeTreatmentExpense(entry);
                return (
                  <li key={entry.id} className="flex justify-between gap-3 py-2">
                    <div>
                      <p>{treatmentExpenseTitle(entry)}</p>
                      <p className="text-xs text-slate-600">
                        {[formatDateVN(entry.date), label, entry.note].filter(Boolean).join(' · ')}
                      </p>
                    </div>
                    <span className="shrink-0 tabular-nums">{sign}{formatVND(entry.amount)}</span>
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
