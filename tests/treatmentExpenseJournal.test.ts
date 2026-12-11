import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { ExpenseEntry } from '../lib/types';
import {
  buildTreatmentExpenseReportText,
  computeTreatmentExpenseTotals,
  getTreatmentEpisode,
  groupTreatmentExpenses,
  makeTreatmentExpenseStage,
  reconcileTreatmentPerson,
  summarizeTreatmentFamilyMoney,
  treatmentExpensePerson,
} from '../components/family-management/expenses/treatmentExpenseJournal';

function expense(id: string, fields: Partial<ExpenseEntry>): ExpenseEntry {
  return {
    id,
    date: '2026-11-28',
    type: 'out',
    amount: 0,
    stage: 'emergency',
    category: 'hospital_fee',
    title: '',
    createdAt: '',
    ...fields,
  };
}

test('grouped hospital costs keep deposits and refunds and count the bill once', () => {
  const entries = [
    expense('deposit-1', { title: 'Đóng tạm ứng viện phí mổ ghép sọ', amount: 2_000_000 }),
    expense('deposit-2', { date: '2026-11-29', title: 'Đóng tạm ứng viện phí mổ ghép sọ', amount: 1_000_000 }),
    expense('refund', { date: '2026-12-03', type: 'in', category: 'insurance_support', amount: 200_000 }),
    expense('medicine', { date: '2026-12-03', stage: 'home_care', category: 'medicine', title: 'Mua thuốc ra viện', amount: 400_000 }),
    expense('statement', { date: '2026-12-03', title: 'Bảng kê ghép sọ', paymentSource: 'advance_settled', amount: 2_800_000 }),
    expense('contribution', { type: 'in', category: 'family_contrib', amount: 500_000 }),
    expense('family-paid', { date: '2026-09-18', title: 'Phí bảo quản sọ', paymentSource: 'direct_member', amount: 300_000 }),
  ];
  const groups = groupTreatmentExpenses(entries);
  const admission = groups.find(({ label }) => label === 'Đợt ghép sọ');
  assert.ok(admission);
  assert.equal(admission.entries.length, 5);
  assert.deepEqual(admission.totals, {
    spent: 3_200_000, refunded: 200_000, familySent: 0, hospital: 2_800_000, medicine: 400_000,
  });
  assert.equal(computeTreatmentExpenseTotals(entries).spent, 3_500_000);
  assert.equal(computeTreatmentExpenseTotals(entries).familySent, 500_000);
  assert.equal(groups.reduce((sum, { totals }) => sum + totals.spent, 0), 3_500_000);

  const report = buildTreatmentExpenseReportText({
    patientName: 'Bố', entries, groups, donors: [], includeSummary: true,
    includeGroups: true, includeDonors: false, includeDetails: true,
  });
  assert.match(report, /Viện phí sau khi nhận lại tạm ứng 2\.800\.000 đ/);
  assert.match(report, /Phí bảo quản sọ · -300\.000 đ \(Chi bằng tiền cá nhân\)/);
  assert.match(report, /Bảng kê ghép sọ · 2\.800\.000 đ/);
  assert.doesNotMatch(report, /quỹ chung|cần hoàn/i);
});

test('personal payments and their refunds are reconciled by person and episode', () => {
  const personName = 'Thành Long';
  const stroke = { date: '2026-09-17', stage: 'episode:stroke-admission', personName } as const;
  const rehab = { date: '2026-09-28', stage: 'episode:rehab-108', personName } as const;
  const lateOctober = { date: '2026-10-29', stage: 'episode:october-emergency', personName } as const;
  const entries = [
    expense('personal', { ...stroke, amount: 46_500_000, paymentSource: 'direct_member' }),
    expense('family-payment', { ...stroke, amount: 50_000_000, paymentSource: 'family_sent' }),
    expense('sent', { ...stroke, type: 'in', category: 'family_contrib', amount: 50_000_000, personName: 'Thanh Hằng' }),
    expense('exp-1792727101971', { ...stroke, type: 'in', category: 'insurance_support', amount: 3_750_000 }),
    expense('rehab-personal', { ...rehab, amount: 20_000_000, paymentSource: 'direct_member' }),
    expense('exp-1792727302779', { ...rehab, type: 'in', category: 'insurance_support', amount: 9_250_000 }),
    expense('unclear-payment', { ...lateOctober, amount: 3_000_000 }),
    expense('unclear-refund', { ...lateOctober, type: 'in', category: 'insurance_support', amount: 1_763_000 }),
    expense('another-recipient', { ...stroke, type: 'in', category: 'insurance_support', amount: 100_000, personName: 'Thanh Hằng' }),
    expense('funded-refund', { ...stroke, type: 'in', category: 'insurance_support', amount: 500_000, paymentSource: 'family_sent' }),
    expense('sent-later', {
      ...lateOctober, stage: 'episode:custom:Khoản gửi riêng', type: 'in',
      category: 'family_contrib', amount: 4_000_000, personName: 'Mẹ Phương',
    }),
  ];
  const rows = reconcileTreatmentPerson(groupTreatmentExpenses(entries), personName);
  assert.equal(rows.reduce((sum, row) => sum + row.remaining, 0), 53_500_000);
  assert.equal(rows.find(({ id }) => id === lateOctober.stage)?.pending, true);
  assert.equal(rows.find(({ id }) => id === lateOctober.stage)?.unclearPayments, 3_000_000);
  assert.equal(rows.find(({ id }) => id === lateOctober.stage)?.unclearRefunds, 1_763_000);
  const strokeRow = rows.find(({ id }) => id === stroke.stage);
  assert.equal(strokeRow?.receivedToSpend, 50_000_000);
  assert.equal(strokeRow?.paidFromFamily, 50_000_000);
  assert.equal(strokeRow?.refundToFamilyMoney, 500_000);
  const misclassified = entries.map((entry) => entry.id === 'family-payment'
    ? { ...entry, paymentSource: 'direct_member' as const } : entry);
  const flagged = reconcileTreatmentPerson(groupTreatmentExpenses(misclassified), personName)
    .find(({ id }) => id === stroke.stage);
  assert.equal(flagged?.matchedFamilyPayments.get('family-payment')?.id, 'sent');
  assert.equal(flagged?.paidFromFamily, 0);
  assert.equal(flagged?.matchedFamilyAmount, 50_000_000);
  const crossEpisode = expense('later-family-payment', { ...lateOctober, amount: 2_000_000, paymentSource: 'family_sent' });
  assert.deepEqual(summarizeTreatmentFamilyMoney(reconcileTreatmentPerson(
    groupTreatmentExpenses([...misclassified, crossEpisode]), personName,
  )), { received: 54_000_000, paid: 52_000_000, refunded: 500_000, inferred: 50_000_000, remaining: 2_500_000 });
  const explicitlyPersonal = entries.map((entry) => entry.id === 'family-payment'
    ? { ...entry, paymentSource: 'personal_confirmed' as const } : entry);
  assert.equal(reconcileTreatmentPerson(groupTreatmentExpenses(explicitlyPersonal), personName)
    .find(({ id }) => id === stroke.stage)?.matchedFamilyAmount, 0);
  const ambiguous = [...misclassified, { ...entries[2], id: 'second-equal-transfer' }];
  assert.equal(reconcileTreatmentPerson(groupTreatmentExpenses(ambiguous), personName)
    .find(({ id }) => id === stroke.stage)?.matchedFamilyAmount, 0);
  assert.equal(rows.find(({ id }) => id === 'episode:custom:Khoản gửi riêng')?.receivedToSpend, 4_000_000);
  assert.equal(reconcileTreatmentPerson(groupTreatmentExpenses(entries), 'Thanh Hằng')
    .some((row) => row.receivedToSpend > 0), false);
  assert.equal(treatmentExpensePerson(entries[2]), 'Thanh Hằng gửi Thành Long');
  const familyReturned = expense('returned', { ...stroke, type: 'in', category: 'family_reimbursement', amount: 1_000_000 });
  const updated = [...entries, familyReturned];
  assert.equal(computeTreatmentExpenseTotals(updated).familySent, 54_000_000);
  assert.equal(computeTreatmentExpenseTotals(updated).spent, computeTreatmentExpenseTotals(entries).spent);
  const updatedRows = reconcileTreatmentPerson(groupTreatmentExpenses(updated), personName);
  assert.equal(updatedRows.reduce((sum, row) => sum + row.remaining, 0), 52_500_000);
});

test('an explicit episode overrides legacy inference on a shared date', () => {
  const refund = expense('refund', {
    date: '2026-09-28', type: 'in', category: 'insurance_support', amount: 100_000,
  });
  const rehab = expense('rehab', {
    date: refund.date, title: 'Đóng tạm ứng viện phí Cấp cứu Viện 108', amount: 200_000,
  });
  assert.equal(getTreatmentEpisode(refund), 'episode:stroke-admission');
  assert.equal(getTreatmentEpisode(rehab), 'episode:rehab-108');
  const customStage = makeTreatmentExpenseStage('  Tập phục hồi   tháng 1 ');
  const [group] = groupTreatmentExpenses([{ ...refund, stage: customStage }]);
  assert.equal(group.label, 'Tập phục hồi tháng 1');
  assert.equal(group.totals.spent, -100_000);
});
