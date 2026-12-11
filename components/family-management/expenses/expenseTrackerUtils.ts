import type {
  ExpenseCategory,
  ExpenseEntry,
  ExpenseStage,
  ExpenseType,
  PaymentSource,
} from '@/lib/types';
import { getVietnamDateStr, normalizeDateStr } from '@/lib/config';

// Expense tracker accounting utilities (fund balance, refunds, member advances)
export const PAYMENT_SOURCE_CONFIG: Record<
  PaymentSource,
  {
    label: string;
    shortLabel: string;
    icon: string;
    badgeClass: string;
    description: string;
  }
> = {
  fund_or_advance: {
    label: 'Chi từ Quỹ chung',
    shortLabel: 'Từ Quỹ chung',
    icon: '💼',
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
    description: 'Tiền rút trực tiếp từ Quỹ chăm sóc Bố (hoặc người giữ quỹ chi)',
  },
  direct_member: {
    label: 'Thành viên chi trực tiếp',
    shortLabel: 'Chi trực tiếp',
    icon: '🙋',
    badgeClass: 'bg-amber-50 text-amber-900 border-amber-300',
    description: 'Thành viên tự bỏ tiền túi trả trước; Quỹ chung chưa hoàn lại khoản này',
  },
  family_sent: {
    label: 'Tiền gia đình gửi',
    shortLabel: 'Tiền gia đình gửi',
    icon: '👪',
    badgeClass: 'bg-sky-50 text-sky-800 border-sky-200',
    description: 'Dùng tiền gia đình gửi để thanh toán',
  },
  personal_confirmed: {
    label: 'Tiền cá nhân đã xác nhận',
    shortLabel: 'Tiền cá nhân',
    icon: '🙋',
    badgeClass: 'bg-amber-50 text-amber-900 border-amber-300',
    description: 'Người thanh toán xác nhận đã dùng tiền cá nhân',
  },
  advance_reimbursed: {
    label: 'Đã đối trừ từ Quỹ',
    shortLabel: 'Đã hoàn từ Quỹ',
    icon: '✅',
    badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    description: 'Thành viên đã ứng trước và Quỹ chung đã thanh toán hoàn lại đủ',
  },
  advance_settled: {
    label: 'Đối trừ tiền Tạm ứng (Không trừ quỹ)',
    shortLabel: 'Đối trừ tạm ứng',
    icon: '🧾',
    badgeClass: 'bg-indigo-50 text-indigo-800 border-indigo-200',
    description: 'Ghi nhận bảng kê/hóa đơn đã khấu trừ từ tiền tạm ứng trước đó, không trừ quỹ lần 2',
  },
};

export function normalizePaymentSource(src?: PaymentSource | string): PaymentSource {
  if (
    src === 'direct_member' ||
    src === 'personal_confirmed' ||
    src === 'family_sent' ||
    src === 'advance_reimbursed' ||
    src === 'advance_settled' ||
    src === 'fund_or_advance'
  ) {
    return src;
  }
  return 'fund_or_advance';
}

export const STAGE_CONFIG: Record<
  ExpenseStage,
  { label: string; shortLabel: string; icon: string; badgeClass: string; barColor: string }
> = {
  emergency: {
    label: 'Giai đoạn Cấp cứu & Nằm viện',
    shortLabel: 'Cấp cứu / Nằm viện',
    icon: '🚑',
    badgeClass: 'bg-rose-50 text-rose-800 border-rose-200',
    barColor: 'bg-rose-500',
  },
  rehab_hospital: {
    label: 'Giai đoạn Tái khám & Phục hồi',
    shortLabel: 'Tái khám / Phục hồi',
    icon: '🏥',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
    barColor: 'bg-amber-500',
  },
  home_care: {
    label: 'Giai đoạn Chăm sóc tại nhà',
    shortLabel: 'Chăm sóc tại nhà',
    icon: '🏠',
    badgeClass: 'bg-teal-50 text-teal-800 border-teal-200',
    barColor: 'bg-teal-600',
  },
};

export const CATEGORY_CONFIG: Record<
  ExpenseCategory,
  {
    label: string;
    icon: string;
    type: ExpenseType;
    badgeClass: string;
    suggestions: string[];
  }
> = {
  hospital_fee: {
    label: 'Viện phí & Thủ thuật',
    icon: '🏥',
    type: 'out',
    badgeClass: 'bg-red-50 text-red-800 border-red-200',
    suggestions: [
      'Đóng tạm ứng viện phí',
      'Thanh toán viện phí ra viện',
      'Chi phí chụp CT / MRI',
      'Chi phí xét nghiệm cận lâm sàng',
      'Tiền giường điều trị nội trú',
    ],
  },
  medicine: {
    label: 'Thuốc men & Vật tư y tế',
    icon: '💊',
    type: 'out',
    badgeClass: 'bg-blue-50 text-blue-800 border-blue-200',
    suggestions: [
      'Mua thuốc theo đơn bác sĩ',
      'Thuốc điều trị ngoài danh mục BHYT',
      'Mua vật tư y tế (bông, gạc, cồn, nước muối)',
      'Thuốc bổ não / phục hồi thần kinh',
    ],
  },
  equipment: {
    label: 'Thiết bị & Dụng cụ hỗ trợ',
    icon: '🦽',
    type: 'out',
    badgeClass: 'bg-indigo-50 text-indigo-800 border-indigo-200',
    suggestions: [
      'Mua đệm hơi chống loét',
      'Giường y tế đa năng',
      'Máy đo huyết áp / SpO2',
      'Xe lăn / Khung tập đi',
      'Dụng cụ tập vật lý trị liệu',
    ],
  },
  nutrition_diaper: {
    label: 'Dinh dưỡng & Bỉm sữa',
    icon: '🥛',
    type: 'out',
    badgeClass: 'bg-amber-50 text-amber-900 border-amber-200',
    suggestions: [
      'Mua sữa dinh dưỡng y tế cho bố',
      'Mua bỉm / tã dán người lớn',
      'Tấm lót chống thấm & khăn ướt',
      'Thực phẩm dinh dưỡng / Yến chưng',
    ],
  },
  transport: {
    label: 'Xe cộ & Vận chuyển',
    icon: '🚕',
    type: 'out',
    badgeClass: 'bg-purple-50 text-purple-800 border-purple-200',
    suggestions: [
      'Chi phí xe cấp cứu chuyển viện',
      'Thuê xe dịch vụ đưa bố xuất viện về nhà',
      'Xe taxi đưa đón bố đi tái khám',
    ],
  },
  care_service: {
    label: 'Dịch vụ chăm sóc & Tập PHCN',
    icon: '🤝',
    type: 'out',
    badgeClass: 'bg-teal-50 text-teal-800 border-teal-200',
    suggestions: [
      'Thuê hộ lý hỗ trợ chăm sóc tại viện',
      'Chi phí kỹ thuật viên tập PHCN tại nhà',
      'Dịch vụ điều dưỡng chăm sóc tại nhà',
    ],
  },
  internal_transfer: {
    label: 'Chuyển quỹ nội bộ (Không tính chi)',
    icon: '🔄',
    type: 'out',
    badgeClass: 'bg-sky-50 text-sky-800 border-sky-200',
    suggestions: [
      'Chuyển tiền mặt giữa các thành viên giữ quỹ',
      'Bàn giao tiền quỹ chăm sóc Bố',
    ],
  },
  other_expense: {
    label: 'Chi phí khác',
    icon: '📦',
    type: 'out',
    badgeClass: 'bg-slate-100 text-slate-800 border-slate-300',
    suggestions: [
      'Mua đồ dùng sinh hoạt tại viện',
      'Chi phí photo hồ sơ / giấy tờ bệnh án',
    ],
  },
  family_contrib: {
    label: 'Gia đình gửi vào quỹ',
    icon: '👨‍👩‍👧‍👦',
    type: 'in',
    badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    suggestions: [
      'Gửi vào quỹ chăm sóc bố',
      'Chuyển khoản đóng góp quỹ điều trị',
      'Bổ sung quỹ chi tiêu thuốc men cho bố',
    ],
  },
  insurance_support: {
    label: 'Hoàn trả tạm ứng / BHYT',
    icon: '🛡️',
    type: 'in',
    badgeClass: 'bg-cyan-50 text-cyan-800 border-cyan-200',
    suggestions: [
      'Hoàn trả tiền thừa tạm ứng viện phí',
      'Tiền hoàn trả viện phí BHYT',
      'Khoản chi trả từ bảo hiểm y tế',
    ],
  },
  family_reimbursement: {
    label: 'Gia đình gửi lại tiền đã chi',
    icon: '↩️',
    type: 'in',
    badgeClass: 'bg-sky-50 text-sky-800 border-sky-200',
    suggestions: [],
  },
  visitation_gift: {
    label: 'Tiền thăm hỏi hỗ trợ',
    icon: '🎁',
    type: 'in',
    badgeClass: 'bg-pink-50 text-pink-800 border-pink-200',
    suggestions: [
      'Tiền họ hàng / người thân thăm hỏi bố',
      'Tiền cơ quan / đồng nghiệp thăm bệnh',
    ],
  },
  other_income: {
    label: 'Khoản thu khác',
    icon: '📥',
    type: 'in',
    badgeClass: 'bg-slate-100 text-slate-800 border-slate-300',
    suggestions: ['Khoản thu bổ sung vào quỹ'],
  },
};

export const QUICK_AMOUNTS = [
  { label: '100k', value: 100000 },
  { label: '200k', value: 200000 },
  { label: '500k', value: 500000 },
  { label: '1 triệu', value: 1000000 },
  { label: '2 triệu', value: 2000000 },
  { label: '5 triệu', value: 5000000 },
  { label: '10 triệu', value: 10000000 },
];

export function formatVND(amount: number): string {
  return Math.round(amount).toLocaleString('vi-VN') + ' đ';
}

export function formatNumberInput(val: number | string): string {
  const digits = String(val).replace(/\D/g, '');
  if (!digits) return '';
  return Number(digits).toLocaleString('vi-VN');
}

export function formatDateVN(dateStr: string): string {
  if (!dateStr) return '';
  const norm = normalizeDateStr(dateStr);
  const parts = norm.split('-');
  if (parts.length !== 3) return dateStr;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

export async function compressReceiptImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX_WIDTH = 900;
        const MAX_HEIGHT = 900;
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > MAX_WIDTH) {
            height = Math.round((height * MAX_WIDTH) / width);
            width = MAX_WIDTH;
          }
        } else {
          if (height > MAX_HEIGHT) {
            width = Math.round((width * MAX_HEIGHT) / height);
            height = MAX_HEIGHT;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Không thể xử lý ảnh'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.68));
      };
      img.onerror = () => reject(new Error('Lỗi đọc file ảnh'));
      img.src = e.target?.result as string;
    };
    reader.onerror = () => reject(new Error('Lỗi đọc file'));
    reader.readAsDataURL(file);
  });
}

export interface ExpenseComputedStats {
  totalIn: number;
  totalContribIn: number;
  totalRefundIn: number;
  totalOut: number;
  grossOut: number;
  cashFundOut: number;
  cashFundBalance: number;
  pendingReimbursementTotal: number;
  netOverallBalance: number;
  inCount: number;
  contribInCount: number;
  refundInCount: number;
  outCount: number;
  sharedFundOut: number;
  sharedFundCount: number;
  namedPayerOut: number;
  internalTransferTotal: number;
  byStage: Record<ExpenseStage, number>;
  byCategory: Partial<Record<ExpenseCategory, number>>;
  inContributorList: { name: string; amount: number; count: number }[];
  refundInList: { name: string; amount: number; count: number }[];
  outPayerList: { name: string; amount: number; count: number }[];
  pendingReimbursementList: { name: string; amount: number; count: number }[];
  allPersonNames: string[];
}

function aggregateExpenseLedger(expenses: ExpenseEntry[]) {
  let totalContribIn = 0;
  let totalRefundIn = 0;
  let contribInCount = 0;
  let refundInCount = 0;
  let grossOut = 0;
  let cashFundOut = 0;
  let pendingReimbursementTotal = 0;
  let internalTransferTotal = 0;
  let outCount = 0;
  let sharedFundOut = 0;
  let sharedFundCount = 0;
  let namedPayerOut = 0;

  const byStage: Record<ExpenseStage, number> = {
    emergency: 0,
    rehab_hospital: 0,
    home_care: 0,
  };
  const byCategory: Partial<Record<ExpenseCategory, number>> = {};
  const byInContributor: Record<string, { amount: number; count: number }> = {};
  const byRefundIn: Record<string, { amount: number; count: number }> = {};
  const byOutPayer: Record<string, { amount: number; count: number }> = {};
  const byPendingReimburse: Record<string, { amount: number; count: number }> = {};

  for (const item of expenses) {
    const amt = Number(item.amount) || 0;
    const stg: ExpenseStage =
      item.stage === 'emergency' || item.stage === 'rehab_hospital' || item.stage === 'home_care'
        ? item.stage
        : 'emergency';

    if (item.type === 'in') {
      if (item.category === 'family_reimbursement') continue;
      const contributor = (item.personName || 'Quỹ gia đình / Khác').trim();
      if (item.category === 'insurance_support') {
        totalRefundIn += amt;
        refundInCount++;
        if (!byRefundIn[contributor]) byRefundIn[contributor] = { amount: 0, count: 0 };
        byRefundIn[contributor].amount += amt;
        byRefundIn[contributor].count += 1;
        // Giảm trừ hoàn trả tạm ứng vào giai đoạn & viện phí tương ứng
        byStage[stg] = (byStage[stg] || 0) - amt;
        byCategory.hospital_fee = (byCategory.hospital_fee || 0) - amt;
      } else {
        totalContribIn += amt;
        contribInCount++;
        if (!byInContributor[contributor]) byInContributor[contributor] = { amount: 0, count: 0 };
        byInContributor[contributor].amount += amt;
        byInContributor[contributor].count += 1;
      }
      continue;
    }

    // Khoản chi (type === 'out')
    const cat = item.category || 'other_expense';
    const paySrc = normalizePaymentSource(item.paymentSource);

    if (cat === 'internal_transfer') {
      internalTransferTotal += amt;
      continue;
    }

    if (paySrc === 'advance_settled') {
      // Đối chiếu bảng kê từ tiền tạm ứng đã chi: không tính vào dòng tiền quỹ và tổng chi lần 2
      continue;
    }

    outCount++;
    grossOut += amt;
    byStage[stg] = (byStage[stg] || 0) + amt;
    byCategory[cat] = (byCategory[cat] || 0) + amt;

    if (paySrc === 'direct_member' || paySrc === 'personal_confirmed') {
      pendingReimbursementTotal += amt;
      const memberName = (item.personName || 'Thành viên ứng trước').trim();
      if (!byPendingReimburse[memberName]) byPendingReimburse[memberName] = { amount: 0, count: 0 };
      byPendingReimburse[memberName].amount += amt;
      byPendingReimburse[memberName].count += 1;
    } else {
      cashFundOut += amt;
    }

    const rawPayer = (item.personName || '').trim();
    if (rawPayer) {
      namedPayerOut += amt;
      if (!byOutPayer[rawPayer]) byOutPayer[rawPayer] = { amount: 0, count: 0 };
      byOutPayer[rawPayer].amount += amt;
      byOutPayer[rawPayer].count += 1;
    } else {
      sharedFundOut += amt;
      sharedFundCount += 1;
    }
  }

  // Giữ các nhóm giai đoạn/danh mục không âm sau khi đối trừ hoàn trả
  (Object.keys(byStage) as ExpenseStage[]).forEach((s) => {
    if (byStage[s] < 0) byStage[s] = 0;
  });
  (Object.keys(byCategory) as ExpenseCategory[]).forEach((c) => {
    if ((byCategory[c] || 0) < 0) byCategory[c] = 0;
  });

  const netTreatmentOut = grossOut - totalRefundIn;
  const cashFundBalance = totalContribIn + totalRefundIn - cashFundOut;
  const netOverallBalance = cashFundBalance - pendingReimbursementTotal;

  const toSortedList = (map: Record<string, { amount: number; count: number }>) =>
    Object.entries(map)
      .map(([name, val]) => ({ name, ...val }))
      .sort((a, b) => b.amount - a.amount);

  return {
    totalIn: totalContribIn + totalRefundIn,
    totalContribIn,
    totalRefundIn,
    totalOut: netTreatmentOut,
    grossOut,
    cashFundOut,
    cashFundBalance,
    pendingReimbursementTotal,
    netOverallBalance,
    inCount: contribInCount + refundInCount,
    contribInCount,
    refundInCount,
    outCount,
    sharedFundOut,
    sharedFundCount,
    namedPayerOut,
    internalTransferTotal,
    byStage,
    byCategory,
    inContributorList: toSortedList(byInContributor),
    refundInList: toSortedList(byRefundIn),
    outPayerList: toSortedList(byOutPayer),
    pendingReimbursementList: toSortedList(byPendingReimburse),
    allPersonNames: Array.from(
      new Set([
        ...Object.keys(byOutPayer),
        ...Object.keys(byInContributor),
        ...Object.keys(byRefundIn),
        ...Object.keys(byPendingReimburse),
      ])
    ),
  };
}

export function computeExpenseStats(expenses: ExpenseEntry[]): ExpenseComputedStats {
  return aggregateExpenseLedger(expenses);
}

export interface ExpenseReportData {
  list: ExpenseEntry[];
  rIn: number;
  rContribIn: number;
  rRefundIn: number;
  rOut: number;
  rGrossOut: number;
  rCashFundBalance: number;
  rPendingReimburse: number;
  rNetOverallBalance: number;
  rStage: Record<ExpenseStage, number>;
  rCat: Partial<Record<ExpenseCategory, number>>;
  rInList: { name: string; amount: number }[];
  rOutPayerList: { name: string; amount: number; count: number }[];
  rPendingList: { name: string; amount: number; count: number }[];
}

export function computeReportData(
  expenses: ExpenseEntry[],
  reportStageFilter: 'all' | ExpenseStage
): ExpenseReportData {
  const list =
    reportStageFilter === 'all'
      ? expenses
      : expenses.filter((e) => e.stage === reportStageFilter);

  const agg = aggregateExpenseLedger(list);

  return {
    list,
    rIn: agg.totalContribIn,
    rContribIn: agg.totalContribIn,
    rRefundIn: agg.totalRefundIn,
    rOut: agg.totalOut,
    rGrossOut: agg.grossOut,
    rCashFundBalance: agg.cashFundBalance,
    rPendingReimburse: agg.pendingReimbursementTotal,
    rNetOverallBalance: agg.netOverallBalance,
    rStage: agg.byStage,
    rCat: agg.byCategory,
    rInList: agg.inContributorList.map(({ name, amount }) => ({ name, amount })),
    rOutPayerList: agg.outPayerList,
    rPendingList: agg.pendingReimbursementList,
  };
}

export function buildZaloReportText(opts: {
  patientName: string;
  reportStageFilter: 'all' | ExpenseStage;
  reportData: ExpenseReportData;
  reportIncludeSummary: boolean;
  reportIncludeStageAndCat: boolean;
  reportIncludeContributors: boolean;
  reportIncludeDetails: boolean;
}): string {
  const {
    patientName,
    reportStageFilter,
    reportData,
    reportIncludeSummary,
    reportIncludeStageAndCat,
    reportIncludeContributors,
    reportIncludeDetails,
  } = opts;
  const todayVN = formatDateVN(getVietnamDateStr());
  const lines: string[] = [];
  lines.push(`📋 TỔNG HỢP THU CHI ĐIỀU TRỊ CỦA BỐ (${patientName.toUpperCase()})`);
  lines.push(`📅 Cập nhật đến ngày: ${todayVN}`);
  if (reportStageFilter !== 'all') {
    lines.push(`📌 Phạm vi: ${STAGE_CONFIG[reportStageFilter].label}`);
  }
  lines.push('--------------------');

  if (reportIncludeSummary) {
    lines.push('1. TỔNG HỢP QUỸ ĐIỀU TRỊ:');
    lines.push(`• Đóng góp vào quỹ: +${formatVND(reportData.rContribIn)}`);
    if (reportData.rRefundIn > 0) {
      lines.push(
        `• Tổng chi tạm ứng/mua sắm: -${formatVND(reportData.rGrossOut)} | Hoàn trả BHYT/tạm ứng: +${formatVND(reportData.rRefundIn)}`
      );
    }
    lines.push(`• Chi điều trị thực tế (sau hoàn trả): -${formatVND(reportData.rOut)}`);
    lines.push(
      `• Tiền mặt Quỹ chung hiện còn: ${
        reportData.rCashFundBalance >= 0
          ? '+' + formatVND(reportData.rCashFundBalance)
          : '-' + formatVND(Math.abs(reportData.rCashFundBalance))
      }`
    );
    if (reportData.rPendingReimburse > 0) {
      lines.push(`• Thành viên đang ứng trước (chưa hoàn): ${formatVND(reportData.rPendingReimburse)}`);
    }
    if (reportData.rNetOverallBalance >= 0) {
      lines.push(`• Tổng đối soát chung: +${formatVND(reportData.rNetOverallBalance)}`);
    } else {
      lines.push(
        `• Tổng đối soát chung: -${formatVND(Math.abs(reportData.rNetOverallBalance))} (Chi đang vượt đóng góp)`
      );
    }
    lines.push('--------------------');
  }

  if (reportIncludeStageAndCat && reportData.rOut > 0) {
    lines.push('2. CHI PHÍ THỰC TẾ THEO GIAI ĐOẠN & DANH MỤC:');
    (Object.keys(STAGE_CONFIG) as ExpenseStage[]).forEach((stg) => {
      const val = reportData.rStage[stg] || 0;
      if (val > 0) {
        lines.push(`• ${STAGE_CONFIG[stg].icon} ${STAGE_CONFIG[stg].shortLabel}: ${formatVND(val)}`);
      }
    });
    lines.push('--- Theo nhóm chi phí ---');
    (Object.keys(CATEGORY_CONFIG) as ExpenseCategory[]).forEach((cat) => {
      const val = reportData.rCat[cat] || 0;
      if (val > 0 && CATEGORY_CONFIG[cat].type === 'out' && cat !== 'internal_transfer') {
        lines.push(`  - ${CATEGORY_CONFIG[cat].icon} ${CATEGORY_CONFIG[cat].label}: ${formatVND(val)}`);
      }
    });
    lines.push('--------------------');
  }

  if (
    reportIncludeContributors &&
    (reportData.rInList.length > 0 ||
      reportData.rOutPayerList.length > 0 ||
      reportData.rPendingList.length > 0)
  ) {
    lines.push('3. GHI NHẬN ĐÓNG GÓP & ỨNG TRƯỚC:');
    reportData.rInList.forEach((c) => {
      lines.push(`• 🌱 ${c.name} đóng góp vào quỹ: ${formatVND(c.amount)}`);
    });
    reportData.rPendingList.forEach((p) => {
      lines.push(`• ⏳ ${p.name} đang ứng trước (chưa hoàn): ${formatVND(p.amount)} (${p.count} khoản)`);
    });
    reportData.rOutPayerList.forEach((c) => {
      lines.push(`• 🤝 ${c.name} trực tiếp đi chi/ứng: ${formatVND(c.amount)} (${c.count} khoản)`);
    });
    lines.push('--------------------');
  }

  if (reportIncludeDetails && reportData.list.length > 0) {
    lines.push(`4. CHI TIẾT CÁC KHOẢN THU / CHI (${reportData.list.length} khoản):`);
    reportData.list.slice(0, 50).forEach((item) => {
      const sign = item.type === 'in' ? '[+THU]' : '[-CHI]';
      const who = item.personName ? ' (' + item.personName + ')' : '';
      const srcTag =
        item.type === 'out' && normalizePaymentSource(item.paymentSource) === 'direct_member'
          ? ' [Chi trực tiếp]'
          : '';
      lines.push(`• ${formatDateVN(item.date)} ${sign} ${item.title}: ${formatVND(item.amount)}${who}${srcTag}`);
    });
    if (reportData.list.length > 50) {
      lines.push(`... và ${reportData.list.length - 50} khoản khác trong sổ.`);
    }
    lines.push('--------------------');
  }

  lines.push('💡 Số liệu được ghi chép tại Sổ Sức Khỏe Bố để gia đình tiện theo dõi & đối chiếu.');
  return lines.join('\n');
}
