'use client';

import { ChevronDown } from 'lucide-react';
import { formatDateVN, formatVND } from './expenseTrackerUtils';
import {
  describeTreatmentExpense,
  getTreatmentExpenseParts,
  TREATMENT_EXPENSE_LABELS,
  type computeTreatmentExpenseTotals,
  type TreatmentExpenseGroup,
} from './treatmentExpenseJournal';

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
                          {formatDateVN(entry.date)}{entry.personName && ` · ${entry.personName}`}
                        </p>
                        <p className="font-medium text-slate-900">{entry.title}</p>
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
