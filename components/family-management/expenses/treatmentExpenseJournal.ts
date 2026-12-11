import type { ExpenseEntry, PaymentSource, TreatmentExpenseStage } from '@/lib/types';
import { computeExpenseStats, formatDateVN, formatVND, normalizePaymentSource } from './expenseTrackerUtils';

const STROKE_ADMISSION = 'episode:stroke-admission';
const REHAB_108 = 'episode:rehab-108';
const OCTOBER_CHECKUP = 'episode:october-checkup';
const OCTOBER_EMERGENCY = 'episode:october-emergency';
const CRANIOPLASTY = 'episode:cranioplasty';
const HOME_CARE = 'episode:home-care';
const OTHER = 'episode:other';
const CUSTOM_PREFIX = 'episode:custom:';
const OTHER_LABEL = 'Các khoản chưa gắn với đợt điều trị';
export const FAMILY_MONEY_RECIPIENT = 'Thành Long';

export const TREATMENT_EXPENSE_OPTIONS = [
  { id: STROKE_ADMISSION, label: 'Cấp cứu và điều trị đột quỵ' },
  { id: REHAB_108, label: 'Phục hồi chức năng tại Viện 108' },
  { id: OCTOBER_CHECKUP, label: 'Tái khám ngày 22/10/2026' },
  { id: OCTOBER_EMERGENCY, label: 'Cấp cứu cuối tháng 10/2026' },
  { id: CRANIOPLASTY, label: 'Đợt ghép sọ' },
  { id: HOME_CARE, label: 'Chăm sóc tại nhà' },
  { id: OTHER, label: OTHER_LABEL },
] as const;

export const TREATMENT_EXPENSE_LABELS = {
  spent: 'Đã chi cho điều trị và chăm sóc Bố',
  family: 'Gia đình đã gửi Thành Long để chi cho Bố',
  refund: 'Tiền nhận lại từ bệnh viện',
};

export const TREATMENT_PAYMENT_LABELS: Record<PaymentSource, string> = {
  fund_or_advance: 'Chưa xác định nguồn tiền',
  family_sent: 'Dùng tiền gia đình gửi',
  direct_member: 'Chi bằng tiền cá nhân',
  personal_confirmed: 'Đã xác nhận chi bằng tiền cá nhân',
  advance_reimbursed: 'Khoản cá nhân đã được gửi lại đủ',
  advance_settled: 'Bảng kê đã tính vào tạm ứng',
};

export function getTreatmentCategoryLabel(category: ExpenseEntry['category'], fallback: string) {
  if (category === 'family_contrib') return 'Gửi Thành Long để chi cho Bố';
  if (category === 'insurance_support') return TREATMENT_EXPENSE_LABELS.refund;
  if (category === 'internal_transfer') return 'Tiền chuyển giữa các thành viên gia đình';
  return fallback;
}

export function makeTreatmentExpenseStage(name: string): TreatmentExpenseStage {
  return `episode:custom:${name.trim().replace(/\s+/g, ' ')}`;
}

export function getTreatmentEpisodeLabel(id: TreatmentExpenseStage): string {
  return TREATMENT_EXPENSE_OPTIONS.find((option) => option.id === id)?.label ??
    (id.startsWith(CUSTOM_PREFIX) ? id.slice(CUSTOM_PREFIX.length) : OTHER_LABEL);
}

export function sortExpenseJournal(entries: ExpenseEntry[]): ExpenseEntry[] {
  return [...entries].sort((a, b) =>
    b.date.localeCompare(a.date) || (b.createdAt || '').localeCompare(a.createdAt || '')
  );
}

// Older rows only store the broad treatment stage. Recover the known admissions
// at read time and let a choice in the form take precedence.
export function getTreatmentEpisode(entry: ExpenseEntry): TreatmentExpenseStage {
  if (entry.stage?.startsWith('episode:')) return entry.stage as TreatmentExpenseStage;
  if (entry.type === 'in' && entry.category !== 'insurance_support') return OTHER;

  const { date, stage, category } = entry;
  const title = (entry.title || '').toLocaleLowerCase('vi');
  if (date >= '2026-11-27' && date <= '2026-12-03' &&
      (title.includes('ghép sọ') || category === 'insurance_support' ||
        (date === '2026-12-03' && category === 'medicine' && title.includes('ra viện')))) {
    return CRANIOPLASTY;
  }
  if (date >= '2026-10-29' && date <= '2026-10-30' &&
      (category === 'insurance_support' || title.includes('cấp cứu'))) return OCTOBER_EMERGENCY;
  if (date === '2026-10-22' && stage === 'rehab_hospital') return OCTOBER_CHECKUP;
  if (date >= '2026-09-28' && date <= '2026-10-12' &&
      (title.includes('108') || title.includes('phục hồi chức năng') ||
        (date === '2026-09-28' && category === 'transport' && title.includes('chuyển viện')))) {
    return REHAB_108;
  }
  if (stage === 'emergency' && date >= '2026-09-17' && date <= '2026-09-28' &&
      (date < '2026-09-28' || category === 'insurance_support')) return STROKE_ADMISSION;
  return stage === 'home_care' ? HOME_CARE : OTHER;
}

export function computeTreatmentExpenseTotals(entries: ExpenseEntry[]) {
  const { totalOut, totalRefundIn, byCategory } = computeExpenseStats(entries);
  const familySent = entries.reduce((total, entry) =>
    entry.type === 'in' && entry.category === 'family_contrib' ? total + entry.amount : total, 0);
  return {
    spent: totalOut,
    refunded: totalRefundIn,
    familySent,
    hospital: byCategory.hospital_fee || 0,
    medicine: byCategory.medicine || 0,
  };
}

export function groupTreatmentExpenses(entries: ExpenseEntry[]) {
  const groups = new Map<TreatmentExpenseStage, ExpenseEntry[]>();
  for (const entry of sortExpenseJournal(entries)) {
    const id = getTreatmentEpisode(entry);
    const group = groups.get(id);
    if (group) group.push(entry);
    else groups.set(id, [entry]);
  }
  return Array.from(groups, ([id, rows]) => {
    const firstDate = rows[rows.length - 1].date;
    const lastDate = rows[0].date;
    return {
      id,
      label: getTreatmentEpisodeLabel(id),
      period: firstDate === lastDate
        ? formatDateVN(firstDate)
        : `${formatDateVN(firstDate)} - ${formatDateVN(lastDate)}`,
      entries: rows,
      totals: computeTreatmentExpenseTotals(rows),
    };
  });
}

export type TreatmentExpenseGroup = ReturnType<typeof groupTreatmentExpenses>[number];

export function getTreatmentExpenseParts(totals: TreatmentExpenseGroup['totals']) {
  return [
    totals.hospital > 0 && `Viện phí${totals.refunded > 0 ? ' sau khi nhận lại tạm ứng' : ''} ${formatVND(totals.hospital)}`,
    totals.medicine > 0 && `Thuốc ${formatVND(totals.medicine)}`,
    totals.hospital === 0 && totals.refunded > 0 && `Đã nhận lại ${formatVND(totals.refunded)}`,
  ].filter(Boolean).join(' · ');
}

export function describeTreatmentExpense(entry: ExpenseEntry) {
  if (entry.type === 'in') {
    const label = entry.category !== 'insurance_support' ? ''
      : isPersonalHospitalRefund(entry) ? 'Hoàn vào phần tiền cá nhân'
        : entry.paymentSource === 'family_sent' ? 'Viện hoàn từ tiền gia đình gửi' : 'Chưa xác định nguồn tiền';
    return { sign: '+', label };
  }
  if (entry.category === 'internal_transfer') {
    return { sign: '', label: 'Tiền chuyển giữa các thành viên gia đình' };
  }
  const source = normalizePaymentSource(entry.paymentSource);
  return {
    sign: source === 'advance_settled' ? '' : '-',
    label: TREATMENT_PAYMENT_LABELS[source],
  };
}

export function treatmentExpenseTitle(entry: ExpenseEntry) {
  if (entry.category !== 'family_contrib') return entry.title;
  return entry.title.replace(/Gửi vào quỹ chăm sóc bố/giu, 'Gửi Thành Long để chi cho Bố');
}

export function treatmentExpensePerson(entry: ExpenseEntry) {
  const person = entry.personName?.trim();
  if (entry.category === 'family_contrib') {
    return person ? `${person} gửi Thành Long` : 'Người nhận: Thành Long';
  }
  if (!person) return '';
  if (entry.type === 'out') return `Người thanh toán: ${person}`;
  if (entry.category === 'insurance_support') return `Người nhận tiền viện hoàn: ${person}`;
  if (entry.category === 'family_reimbursement') return `Người nhận tiền gửi lại: ${person}`;
  return `Người gửi: ${person}`;
}

// The family confirmed these two historical refunds were received against personal payments.
const confirmedLegacyRefunds = new Map<string, TreatmentExpenseStage>([
  ['exp-1792727101971', STROKE_ADMISSION],
  ['exp-1792727302779', REHAB_108],
]);

export function isPersonalHospitalRefund(entry: ExpenseEntry) {
  return entry.type === 'in' && entry.category === 'insurance_support' &&
    (entry.paymentSource === 'direct_member' ||
      (normalizePaymentSource(entry.paymentSource) === 'fund_or_advance' &&
        entry.personName?.trim() === 'Thành Long' &&
        confirmedLegacyRefunds.get(entry.id) === getTreatmentEpisode(entry)));
}

export function reconcileTreatmentPerson(groups: TreatmentExpenseGroup[], person: string) {
  return groups.flatMap((group) => {
    const entries = group.entries.filter((entry) => {
      if (entry.type === 'in' && entry.category === 'family_contrib') {
        return person === FAMILY_MONEY_RECIPIENT;
      }
      if (entry.personName?.trim() !== person) return false;
      if (entry.type === 'out') {
        return entry.category !== 'internal_transfer' && entry.paymentSource !== 'advance_settled';
      }
      return entry.category === 'insurance_support' || entry.category === 'family_reimbursement';
    });
    if (!entries.length) return [];

    const depositsByDayAndAmount = new Map<string, ExpenseEntry[]>();
    const paymentsByDayAndAmount = new Map<string, ExpenseEntry[]>();
    for (const entry of entries) {
      const index = entry.category === 'family_contrib' ? depositsByDayAndAmount
        : entry.type === 'out' && entry.category === 'hospital_fee' ? paymentsByDayAndAmount : undefined;
      if (!index) continue;
      const key = `${entry.date}:${entry.amount}`;
      const matches = index.get(key) ?? [];
      matches.push(entry);
      index.set(key, matches);
    }
    const matchedFamilyPayments = new Map<string, ExpenseEntry>();
    for (const [key, deposits] of depositsByDayAndAmount) {
      const payments = paymentsByDayAndAmount.get(key);
      if (deposits.length !== 1 || payments?.length !== 1) continue;
      const [payment] = payments;
      if (!['direct_member', 'fund_or_advance'].includes(normalizePaymentSource(payment.paymentSource))) continue;
      matchedFamilyPayments.set(payment.id, deposits[0]);
    }

    let paidPersonally = 0;
    let hospitalRefund = 0;
    let familyReturned = 0;
    let receivedToSpend = 0;
    let paidFromFamily = 0;
    let refundToFamilyMoney = 0;
    let unclearPayments = 0;
    let unclearRefunds = 0;
    let matchedFamilyAmount = 0;
    for (const entry of entries) {
      if (entry.type === 'out') {
        if (matchedFamilyPayments.has(entry.id)) {
          matchedFamilyAmount += entry.amount;
        } else {
          if (entry.paymentSource === 'direct_member' || entry.paymentSource === 'personal_confirmed') {
            paidPersonally += entry.amount;
          }
          if (entry.paymentSource === 'family_sent') paidFromFamily += entry.amount;
          if (normalizePaymentSource(entry.paymentSource) === 'fund_or_advance') unclearPayments += entry.amount;
        }
      } else if (entry.category === 'family_contrib') {
        receivedToSpend += entry.amount;
      } else if (entry.category === 'family_reimbursement') {
        familyReturned += entry.amount;
      } else if (isPersonalHospitalRefund(entry)) {
        hospitalRefund += entry.amount;
      } else if (entry.paymentSource === 'family_sent') {
        refundToFamilyMoney += entry.amount;
      } else {
        unclearRefunds += entry.amount;
      }
    }

    return [{
      ...group, entries, paidPersonally, hospitalRefund, familyReturned,
      receivedToSpend, paidFromFamily, refundToFamilyMoney, unclearPayments, unclearRefunds,
      matchedFamilyPayments, matchedFamilyAmount,
      remaining: paidPersonally - hospitalRefund - familyReturned,
      pending: unclearPayments > 0 || unclearRefunds > 0 || matchedFamilyPayments.size > 0,
    }];
  });
}

export function summarizeTreatmentFamilyMoney(rows: ReturnType<typeof reconcileTreatmentPerson>) {
  const totals = { received: 0, paid: 0, refunded: 0, inferred: 0 };
  for (const row of rows) {
    totals.received += row.receivedToSpend;
    totals.paid += row.paidFromFamily + row.matchedFamilyAmount;
    totals.refunded += row.refundToFamilyMoney;
    totals.inferred += row.matchedFamilyAmount;
  }
  return { ...totals, remaining: totals.received - totals.paid + totals.refunded };
}

export function buildTreatmentExpenseReportText({
  patientName,
  scope,
  entries,
  groups,
  donors,
  includeSummary,
  includeGroups,
  includeDonors,
  includeDetails,
}: {
  patientName: string;
  scope?: string;
  entries: ExpenseEntry[];
  groups: TreatmentExpenseGroup[];
  donors: { name: string; amount: number }[];
  includeSummary: boolean;
  includeGroups: boolean;
  includeDonors: boolean;
  includeDetails: boolean;
}) {
  const text = [`Thu chi chăm sóc Bố · ${patientName}`, scope || 'Toàn bộ quá trình điều trị'];
  if (includeSummary) {
    const totals = computeTreatmentExpenseTotals(entries);
    text.push('', `${TREATMENT_EXPENSE_LABELS.spent} · ${formatVND(totals.spent)}`);
    if (totals.refunded > 0) {
      text.push(`Đã trừ ${formatVND(totals.refunded)} tiền nhận lại từ bệnh viện.`);
    }
    text.push(`${TREATMENT_EXPENSE_LABELS.family} · ${formatVND(totals.familySent)}`);
  }
  if (includeGroups && groups.length > 0) {
    text.push('', 'Theo đợt điều trị');
    for (const group of groups) {
      text.push(`• ${group.label} · ${group.period} · Đã chi ${formatVND(group.totals.spent)}`);
      const parts = getTreatmentExpenseParts(group.totals);
      if (parts) text.push(`  ${parts}`);
    }
  }
  if (includeDonors && donors.length > 0) {
    text.push('', 'Các khoản gia đình gửi');
    donors.forEach(({ name, amount }) => text.push(`• ${name} gửi Thành Long · ${formatVND(amount)}`));
  }
  if (includeDetails && entries.length > 0) {
    text.push('', 'Nhật ký theo ngày');
    for (const entry of sortExpenseJournal(entries)) {
      const { sign, label } = describeTreatmentExpense(entry);
      const details = [treatmentExpensePerson(entry), label].filter(Boolean).join(' · ');
      text.push(`• ${formatDateVN(entry.date)} · ${treatmentExpenseTitle(entry)} · ${sign}${formatVND(entry.amount)}${details ? ` (${details})` : ''}`);
    }
  }
  return text.join('\n');
}
