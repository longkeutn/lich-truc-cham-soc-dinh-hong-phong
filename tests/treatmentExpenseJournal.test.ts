import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { ExpenseEntry } from '../lib/types';
import {
  buildTreatmentExpenseReportText,
  computeTreatmentExpenseTotals,
  getTreatmentEpisode,
  groupTreatmentExpenses,
  makeTreatmentExpenseStage,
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
  assert.match(report, /Phí bảo quản sọ · -300\.000 đ \(Chi trực tiếp\)/);
  assert.match(report, /Bảng kê ghép sọ · 2\.800\.000 đ/);
  assert.doesNotMatch(report, /quỹ chung|cần hoàn/i);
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
