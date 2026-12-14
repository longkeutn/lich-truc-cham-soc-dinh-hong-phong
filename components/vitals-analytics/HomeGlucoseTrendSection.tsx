'use client';

import React, { useMemo, useState } from 'react';
import {
  CartesianGrid,
  ComposedChart,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AlertTriangle, Building2, Droplet, Pencil, Plus } from 'lucide-react';
import type { HealthProfileType, LabResultEntry } from '@/lib/types';
import { normalizeDateStr } from '@/lib/config';
import {
  extractHomeGlucosePoints,
  formatGlucoseNumber,
  formatGlucoseReading,
  glucoseToMgDl,
  glucoseToMmol,
  HEALTH_STATUS_GLUCOSE_CONTEXTS,
  HEALTH_STATUS_GLUCOSE_SOURCES,
  LOW_SELF_GLUCOSE_MMOL,
  type HealthStatusEntry,
  type HealthStatusGlucoseContext,
  type HealthStatusGlucoseUnit,
  type HomeGlucosePoint,
} from '@/lib/healthStatusJournal';
import { daysAgo, fmtDateFull, fmtDateShort } from './vitalsAnalyticsTypes';

type HomeGlucoseRange = '7d' | '14d' | '30d' | 'all';
type ContextFilter = 'all' | HealthStatusGlucoseContext;

interface LabGlucoseMilestone {
  id: string;
  date: string;
  facility?: string;
  rawValue: number;
  rawUnit: HealthStatusGlucoseUnit;
  mmol: number;
  mgDl: number;
  hba1c?: number;
}

interface HomeGlucoseChartRow {
  point: HomeGlucosePoint;
  xLabel: string;
  displayValue: number;
}

interface HomeGlucoseTrendSectionProps {
  entries: HealthStatusEntry[];
  labResults: LabResultEntry[];
  patientName: string;
  profileType: HealthProfileType;
  onEditEntry?: (entry: HealthStatusEntry, addFollowUp?: boolean) => void;
}

const CONTEXT_COLORS: Record<HealthStatusGlucoseContext | 'unspecified', { hex: string; badge: string; label: string }> = {
  symptomatic: { hex: '#e11d48', badge: 'bg-rose-100 text-rose-900 border-rose-200', label: HEALTH_STATUS_GLUCOSE_CONTEXTS.symptomatic },
  fasting: { hex: '#0284c7', badge: 'bg-sky-100 text-sky-900 border-sky-200', label: HEALTH_STATUS_GLUCOSE_CONTEXTS.fasting },
  before_meal: { hex: '#0d9488', badge: 'bg-teal-100 text-teal-900 border-teal-200', label: HEALTH_STATUS_GLUCOSE_CONTEXTS.before_meal },
  after_meal: { hex: '#d97706', badge: 'bg-amber-100 text-amber-950 border-amber-200', label: HEALTH_STATUS_GLUCOSE_CONTEXTS.after_meal },
  recheck: { hex: '#7c3aed', badge: 'bg-violet-100 text-violet-900 border-violet-200', label: HEALTH_STATUS_GLUCOSE_CONTEXTS.recheck },
  unspecified: { hex: '#475569', badge: 'bg-slate-100 text-slate-800 border-slate-200', label: 'Chưa chọn bối cảnh' },
};

const RANGE_OPTIONS: { value: HomeGlucoseRange; label: string }[] = [
  { value: '7d', label: '7 ngày' },
  { value: '14d', label: '14 ngày' },
  { value: '30d', label: '30 ngày' },
  { value: 'all', label: 'Tất cả' },
];

const CONTEXT_FILTERS: { value: ContextFilter; label: string }[] = [
  { value: 'all', label: 'Tất cả' },
  { value: 'symptomatic', label: 'Khi có triệu chứng' },
  { value: 'fasting', label: 'Lúc đói' },
  { value: 'before_meal', label: 'Trước ăn' },
  { value: 'after_meal', label: 'Sau ăn' },
  { value: 'recheck', label: 'Đo lại' },
];

function extractLabGlucoseMilestones(labResults: LabResultEntry[]): LabGlucoseMilestone[] {
  return labResults
    .filter((r) => (!r.recordKind || r.recordKind === 'lab') && typeof r.glucose === 'number' && Number.isFinite(r.glucose))
    .map((r) => {
      const rawUnit: HealthStatusGlucoseUnit = r.glucoseUnit || (r.glucose! > 25 ? 'mg/dL' : 'mmol/L');
      return {
        id: r.id,
        date: normalizeDateStr(r.date),
        facility: r.facility,
        rawValue: r.glucose!,
        rawUnit,
        mmol: glucoseToMmol(r.glucose!, rawUnit),
        mgDl: glucoseToMgDl(r.glucose!, rawUnit),
        hba1c: r.hba1c,
      };
    })
    .sort((a, b) => b.date.localeCompare(a.date));
}

function CustomGlucoseTooltip({
  active,
  payload,
  displayUnit,
}: {
  active?: boolean;
  payload?: Array<{ payload: HomeGlucoseChartRow }>;
  displayUnit: HealthStatusGlucoseUnit;
}) {
  if (!active || !payload || payload.length === 0) return null;
  const row = payload[0]?.payload;
  if (!row) return null;
  const { point } = row;
  const ctxMeta = CONTEXT_COLORS[point.context];

  return (
    <div className="max-w-[290px] space-y-1.5 rounded-xl border border-slate-200 bg-white p-3 text-xs shadow-lg">
      <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-1">
        <span className="font-extrabold text-slate-900">
          {fmtDateFull(point.date)} · {point.time}
        </span>
        <span className="rounded bg-teal-50 px-1.5 py-0.5 text-[10px] font-bold text-teal-900">
          Tự đo mao mạch
        </span>
      </div>
      <div className="flex items-baseline justify-between gap-2">
        <span className="font-bold text-slate-600">Đường huyết:</span>
        <span className={`text-sm font-black ${point.isLow ? 'text-rose-700' : 'text-slate-900'}`}>
          {displayUnit === 'mmol/L'
            ? `${formatGlucoseNumber(point.mmol, 'mmol/L')} mmol/L (${point.mgDl} mg/dL)`
            : `${point.mgDl} mg/dL (${formatGlucoseNumber(point.mmol, 'mmol/L')} mmol/L)`}
        </span>
      </div>
      {point.unit !== displayUnit && (
        <p className="text-[11px] text-slate-500">
          Giá trị nhập gốc: {formatGlucoseNumber(point.value, point.unit)} {point.unit}
        </p>
      )}
      <div className="flex flex-wrap gap-1">
        <span className={`rounded border px-1.5 py-0.5 text-[11px] font-bold ${ctxMeta.badge}`}>
          {ctxMeta.label}
        </span>
        {point.isLow && (
          <span className="rounded border border-rose-300 bg-rose-100 px-1.5 py-0.5 text-[11px] font-bold text-rose-900">
            Điểm đo thấp (&lt; 3,9 mmol/L)
          </span>
        )}
        {point.source && (
          <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[11px] font-semibold text-slate-700">
            {HEALTH_STATUS_GLUCOSE_SOURCES[point.source]}
          </span>
        )}
      </div>
      {point.tags.length > 0 && (
        <p className="text-slate-700">
          <strong>Triệu chứng:</strong> {point.tags.join(', ')}
        </p>
      )}
      {point.pulse !== undefined && (
        <p className="text-slate-700">
          <strong>Mạch:</strong> {point.pulse} lần/phút
        </p>
      )}
      {(point.afterFoodOrDrink || point.symptomsRelieved) && (
        <p className="font-semibold text-emerald-800">
          {[point.afterFoodOrDrink ? 'Đã ăn/uống' : '', point.symptomsRelieved ? 'Triệu chứng đã dịu' : ''].filter(Boolean).join(' · ')}
        </p>
      )}
      {(point.lastMealTime || point.coffeeTime) && (
        <p className="text-[11px] text-slate-600">
          {[point.lastMealTime ? `Ăn gần nhất: ${point.lastMealTime}` : '', point.coffeeTime ? `Cà phê: ${point.coffeeTime}` : ''].filter(Boolean).join(' · ')}
        </p>
      )}
    </div>
  );
}

export function HomeGlucoseTrendSection({
  entries,
  labResults,
  patientName,
  profileType,
  onEditEntry,
}: HomeGlucoseTrendSectionProps) {
  const [range, setRange] = useState<HomeGlucoseRange>('30d');
  const [contextFilter, setContextFilter] = useState<ContextFilter>('all');
  const [displayUnit, setDisplayUnit] = useState<HealthStatusGlucoseUnit>('mmol/L');
  const [showLabComparison, setShowLabComparison] = useState(false);
  const [selectedPointId, setSelectedPointId] = useState<string | null>(null);

  const allHomePoints = useMemo(() => extractHomeGlucosePoints(entries), [entries]);
  const labMilestones = useMemo(() => extractLabGlucoseMilestones(labResults), [labResults]);

  const rangedPoints = useMemo(() => {
    if (range === 'all') return allHomePoints;
    const daysMap: Record<Exclude<HomeGlucoseRange, 'all'>, number> = {
      '7d': 6,
      '14d': 13,
      '30d': 29,
    };
    const cutoff = daysAgo(daysMap[range]);
    return allHomePoints.filter((pt) => pt.date >= cutoff);
  }, [allHomePoints, range]);

  const filteredPoints = useMemo(() => {
    if (contextFilter === 'all') return rangedPoints;
    return rangedPoints.filter((pt) => pt.context === contextFilter);
  }, [rangedPoints, contextFilter]);

  const chartData = useMemo<HomeGlucoseChartRow[]>(
    () =>
      filteredPoints.map((point) => ({
        point,
        xLabel: `${fmtDateShort(point.date)} ${point.time}`,
        displayValue: displayUnit === 'mmol/L' ? point.mmol : point.mgDl,
      })),
    [filteredPoints, displayUnit]
  );

  const stats = useMemo(() => {
    if (filteredPoints.length === 0) return null;
    const values = filteredPoints.map((pt) => (displayUnit === 'mmol/L' ? pt.mmol : pt.mgDl));
    const lowCount = filteredPoints.filter((pt) => pt.isLow).length;
    return {
      latest: filteredPoints[filteredPoints.length - 1],
      min: Math.min(...values),
      max: Math.max(...values),
      lowCount,
    };
  }, [filteredPoints, displayUnit]);

  const lowThreshold = displayUnit === 'mmol/L' ? LOW_SELF_GLUCOSE_MMOL : 70;

  const yDomain = useMemo<[number, number]>(() => {
    const vals: number[] = chartData.map((d) => d.displayValue);
    vals.push(lowThreshold);
    if (showLabComparison) {
      for (const lab of labMilestones.slice(0, 2)) {
        vals.push(displayUnit === 'mmol/L' ? lab.mmol : lab.mgDl);
      }
    }
    const minVal = Math.min(...vals);
    const maxVal = Math.max(...vals);
    if (displayUnit === 'mmol/L') {
      return [Math.max(1, Math.floor((minVal - 0.8) * 10) / 10), Math.ceil((maxVal + 1) * 10) / 10];
    }
    return [Math.max(20, Math.floor((minVal - 15) / 10) * 10), Math.ceil((maxVal + 20) / 10) * 10];
  }, [chartData, displayUnit, lowThreshold, showLabComparison, labMilestones]);

  const selectedPoint = useMemo(() => {
    if (filteredPoints.length === 0) return null;
    if (selectedPointId) {
      const match = filteredPoints.find((pt) => pt.pointId === selectedPointId);
      if (match) return match;
    }
    return filteredPoints[filteredPoints.length - 1];
  }, [filteredPoints, selectedPointId]);

  if (allHomePoints.length === 0) {
    if (profileType === 'pediatric' && labMilestones.length === 0) return null;
    const latestLab = labMilestones[0];
    return (
      <section className="rounded-2xl border border-slate-200 bg-white p-3.5 text-sm text-slate-700 space-y-1.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="inline-flex items-center gap-1.5 text-sm font-extrabold text-slate-800">
            <Droplet className="size-4 text-teal-700" aria-hidden="true" />
            Xu hướng đường huyết tự đo tại nhà (mao mạch)
          </h3>
          {latestLab && (
            <span className="inline-flex items-center gap-1 rounded-lg border border-indigo-200 bg-indigo-50 px-2 py-0.5 text-xs font-bold text-indigo-900">
              <Building2 className="size-3.5" aria-hidden="true" />
              Mốc viện gần nhất ({fmtDateShort(latestLab.date)}): {formatGlucoseReading(latestLab.rawValue, latestLab.rawUnit, false)}
            </span>
          )}
        </div>
        <p className="text-xs leading-relaxed text-slate-600">
          Chưa có lần tự đo đường huyết nào cho {patientName}. Nhập chỉ số máy đo cầm tay (VD: Yuwell 582) trong mục <strong>Ghi trạng thái cơ thể</strong> để xem xu hướng theo bối cảnh và bật đối chiếu riêng với xét nghiệm viện mà không làm lẫn bảng Hóa sinh.
        </p>
      </section>
    );
  }

  const renderCustomDot = (props: { cx?: number; cy?: number; payload?: HomeGlucoseChartRow }) => {
    const { cx, cy, payload } = props;
    if (cx === undefined || cy === undefined || !payload) return <g />;
    const pt = payload.point;
    const color = CONTEXT_COLORS[pt.context].hex;
    const isSelected = selectedPoint?.pointId === pt.pointId;
    return (
      <g
        key={pt.pointId}
        onClick={() => setSelectedPointId(pt.pointId)}
        style={{ cursor: 'pointer' }}
      >
        {pt.isLow && (
          <circle cx={cx} cy={cy} r={10} fill="#ffe4e6" stroke="#be123c" strokeWidth={2} />
        )}
        <circle
          cx={cx}
          cy={cy}
          r={isSelected ? 7 : 5.5}
          fill={color}
          stroke="#ffffff"
          strokeWidth={2}
        />
      </g>
    );
  };

  return (
    <section
      aria-label="Xu hướng đường huyết tự đo tại nhà"
      className="space-y-3 rounded-2xl border border-teal-200 bg-white p-3.5 sm:p-4 shadow-2xs"
    >
      {/* Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-0.5">
          <div className="flex flex-wrap items-center gap-2">
            <Droplet className="size-5 text-teal-700 shrink-0" aria-hidden="true" />
            <h2 className="text-base font-black text-slate-900">
              Xu Hướng Đường Huyết Tự Đo Tại Nhà · {patientName}
            </h2>
            <span className="rounded-md bg-teal-50 px-2 py-0.5 text-[11px] font-bold text-teal-900 ring-1 ring-teal-200">
              Máu mao mạch · tách riêng xét nghiệm viện
            </span>
          </div>
          <p className="text-xs text-slate-600">
            Tổng {allHomePoints.length} lần tự đo (đang hiển thị {filteredPoints.length} điểm)
          </p>
        </div>

        {/* Unit switcher */}
        <div className="inline-flex self-start rounded-xl border border-slate-200 bg-slate-100 p-0.5 text-xs font-extrabold">
          {(['mmol/L', 'mg/dL'] as const).map((unit) => (
            <button
              key={unit}
              type="button"
              onClick={() => setDisplayUnit(unit)}
              className={`min-h-9 rounded-lg px-3 transition cursor-pointer ${
                displayUnit === unit
                  ? 'bg-teal-800 text-white shadow-2xs'
                  : 'text-slate-700 hover:bg-white/70'
              }`}
            >
              {unit}
            </button>
          ))}
        </div>
      </div>

      {/* Range + Context Filters + Hospital Lab Toggle */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {RANGE_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setRange(opt.value)}
              className={`min-h-10 rounded-xl border px-3 text-xs font-extrabold transition cursor-pointer ${
                range === opt.value
                  ? 'border-teal-800 bg-teal-800 text-white'
                  : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
              }`}
            >
              {opt.label}
            </button>
          ))}

          <label className="ml-auto inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50/70 px-3 text-xs font-extrabold text-indigo-950">
            <input
              type="checkbox"
              checked={showLabComparison}
              disabled={labMilestones.length === 0}
              onChange={(e) => setShowLabComparison(e.target.checked)}
            />
            <Building2 className="size-3.5 text-indigo-700 shrink-0" aria-hidden="true" />
            <span>
              Hiện mốc xét nghiệm viện để đối chiếu ({labMilestones.length})
            </span>
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {CONTEXT_FILTERS.map((cf) => {
            const count = cf.value === 'all'
              ? rangedPoints.length
              : rangedPoints.filter((pt) => pt.context === cf.value).length;
            const active = contextFilter === cf.value;
            return (
              <button
                key={cf.value}
                type="button"
                onClick={() => setContextFilter(cf.value)}
                className={`min-h-9 rounded-lg border px-2.5 text-xs font-bold transition cursor-pointer ${
                  active
                    ? 'border-slate-900 bg-slate-900 text-white'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-teal-500'
                }`}
              >
                {cf.label} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {/* Summary KPI cards */}
      {stats ? (
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-2.5">
            <div className="text-[11px] font-bold uppercase text-slate-500">Lần tự đo gần nhất</div>
            <div className={`mt-0.5 text-base font-black ${stats.latest.isLow ? 'text-rose-700' : 'text-slate-900'}`}>
              {displayUnit === 'mmol/L'
                ? `${formatGlucoseNumber(stats.latest.mmol, 'mmol/L')} mmol/L`
                : `${stats.latest.mgDl} mg/dL`}
              <span className="ml-1.5 text-xs font-semibold text-slate-500">
                ({displayUnit === 'mmol/L' ? `${stats.latest.mgDl} mg/dL` : `${formatGlucoseNumber(stats.latest.mmol, 'mmol/L')} mmol/L`})
              </span>
            </div>
            <div className="text-[11px] font-semibold text-slate-600">
              {fmtDateShort(stats.latest.date)} {stats.latest.time} · {CONTEXT_COLORS[stats.latest.context].label}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-2.5">
            <div className="text-[11px] font-bold uppercase text-slate-500">Biên độ tự đo trong kỳ</div>
            <div className="mt-0.5 text-base font-black text-slate-900">
              {formatGlucoseNumber(stats.min, displayUnit)} - {formatGlucoseNumber(stats.max, displayUnit)} {displayUnit}
            </div>
            <div className="text-[11px] font-semibold text-slate-600">
              {filteredPoints.length} điểm đo mao mạch
            </div>
          </div>

          <div className={`rounded-xl border p-2.5 ${stats.lowCount > 0 ? 'border-rose-200 bg-rose-50' : 'border-emerald-200 bg-emerald-50/70'}`}>
            <div className="text-[11px] font-bold uppercase text-slate-600">Điểm đo thấp (&lt; 3,9 mmol/L)</div>
            <div className={`mt-0.5 text-base font-black ${stats.lowCount > 0 ? 'text-rose-800' : 'text-emerald-800'}`}>
              {stats.lowCount} lần
            </div>
            <div className="text-[11px] font-semibold text-slate-600">
              {stats.lowCount > 0 ? 'Nên xem lại cùng triệu chứng & báo bác sĩ' : 'Chưa ghi nhận điểm dưới 3,9 mmol/L'}
            </div>
          </div>
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-3 text-xs text-slate-600 flex flex-wrap items-center justify-between gap-2">
          <span>Không có điểm tự đo nào khớp bộ lọc đang chọn.</span>
          {(range !== 'all' || contextFilter !== 'all') && (
            <button
              type="button"
              onClick={() => { setRange('all'); setContextFilter('all'); }}
              className="min-h-9 rounded-lg border border-teal-300 bg-white px-2.5 font-bold text-teal-900"
            >
              Xem toàn bộ ({allHomePoints.length})
            </button>
          )}
        </div>
      )}

      {/* Chart */}
      {chartData.length > 0 && (
        <div className="space-y-2">
          <div className="h-[250px] w-full rounded-xl border border-slate-100 bg-slate-50/40 p-2">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={chartData} margin={{ top: 16, right: 16, left: -12, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis
                  dataKey="xLabel"
                  tick={{ fontSize: 11, fill: '#475569' }}
                  tickMargin={6}
                />
                <YAxis
                  domain={yDomain}
                  tick={{ fontSize: 11, fill: '#475569' }}
                  width={48}
                />
                <Tooltip content={<CustomGlucoseTooltip displayUnit={displayUnit} />} />

                {/* Mốc cần xem cùng triệu chứng (3.9 mmol/L / 70 mg/dL) - KHÔNG vẽ đường 5.6 mmol/L của lab đói */}
                <ReferenceLine
                  y={lowThreshold}
                  stroke="#e11d48"
                  strokeDasharray="4 4"
                  strokeWidth={1.5}
                  label={{
                    value: displayUnit === 'mmol/L' ? '3,9 mmol/L' : '70 mg/dL',
                    position: 'insideBottomRight',
                    fill: '#be123c',
                    fontSize: 10,
                    fontWeight: 700,
                  }}
                />

                {/* Lớp đối chiếu xét nghiệm tại viện (chỉ hiển thị khi bật công tắc) */}
                {showLabComparison && labMilestones.slice(0, 2).map((lab) => {
                  const labVal = displayUnit === 'mmol/L' ? lab.mmol : lab.mgDl;
                  return (
                    <ReferenceLine
                      key={lab.id}
                      y={labVal}
                      stroke="#4338ca"
                      strokeDasharray="6 4"
                      strokeWidth={2}
                      label={{
                        value: `Viện ${fmtDateShort(lab.date)}: ${formatGlucoseNumber(labVal, displayUnit)}`,
                        position: 'insideTopRight',
                        fill: '#3730a3',
                        fontSize: 10,
                        fontWeight: 800,
                      }}
                    />
                  );
                })}

                <Line
                  type="monotone"
                  dataKey="displayValue"
                  stroke="#94a3b8"
                  strokeWidth={1.5}
                  strokeDasharray="3 3"
                  dot={renderCustomDot}
                  activeDot={{ r: 7, stroke: '#0f766e', strokeWidth: 2, fill: '#ffffff' }}
                  isAnimationActive={false}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>

          {/* Legend */}
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-semibold text-slate-700">
            {(['symptomatic', 'fasting', 'before_meal', 'after_meal', 'recheck'] as const).map((ctx) => (
              <span key={ctx} className="inline-flex items-center gap-1">
                <span className="inline-block size-2.5 rounded-full" style={{ backgroundColor: CONTEXT_COLORS[ctx].hex }} />
                {CONTEXT_COLORS[ctx].label}
              </span>
            ))}
            <span className="inline-flex items-center gap-1 text-rose-800">
              <span className="inline-block size-3 rounded-full border-2 border-rose-700 bg-rose-100" />
              Điểm thấp (&lt; 3,9 mmol/L)
            </span>
            {showLabComparison && labMilestones.length > 0 && (
              <span className="inline-flex items-center gap-1 text-indigo-800">
                <span className="inline-block w-4 border-t-2 border-dashed border-indigo-700" />
                Mốc viện (máu tĩnh mạch)
              </span>
            )}
          </div>
        </div>
      )}

      {/* Hospital Lab Comparison Strip (when toggled ON) */}
      {showLabComparison && labMilestones.length > 0 && (
        <div className="rounded-xl border border-indigo-200 bg-indigo-50/70 p-3 space-y-1.5">
          <div className="flex items-center gap-1.5 text-xs font-extrabold text-indigo-950">
            <Building2 className="size-4 text-indigo-700 shrink-0" aria-hidden="true" />
            Mốc xét nghiệm đường huyết tại cơ sở y tế (Máu tĩnh mạch · lớp đối chiếu riêng)
          </div>
          <div className="flex flex-wrap gap-2">
            {labMilestones.slice(0, 6).map((lab) => (
              <div
                key={lab.id}
                className="rounded-lg border border-indigo-200 bg-white px-2.5 py-1.5 text-xs text-slate-800"
              >
                <span className="mr-1.5 rounded bg-indigo-100 px-1.5 py-0.5 text-[10px] font-extrabold text-indigo-900">
                  Viện
                </span>
                <strong>{fmtDateFull(lab.date)}</strong>: {formatGlucoseReading(lab.rawValue, lab.rawUnit)}
                {lab.hba1c !== undefined ? ` · HbA1c ${lab.hba1c}%` : ''}
                {lab.facility ? <span className="text-slate-500"> ({lab.facility})</span> : null}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Selected Point Inspector */}
      {selectedPoint && (
        <div className={`rounded-xl border p-3 text-xs space-y-1.5 ${selectedPoint.isLow ? 'border-rose-200 bg-rose-50/50' : 'border-slate-200 bg-slate-50'}`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="font-extrabold text-slate-900">
                Điểm đang xem: {selectedPoint.time} · {fmtDateFull(selectedPoint.date)}
              </span>
              <span className={`rounded border px-1.5 py-0.5 text-[11px] font-bold ${CONTEXT_COLORS[selectedPoint.context].badge}`}>
                {CONTEXT_COLORS[selectedPoint.context].label}
              </span>
              {selectedPoint.source && (
                <span className="rounded bg-white px-1.5 py-0.5 text-[11px] font-semibold text-slate-700 ring-1 ring-slate-200">
                  {HEALTH_STATUS_GLUCOSE_SOURCES[selectedPoint.source]}
                </span>
              )}
            </div>
            {onEditEntry && (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => onEditEntry(selectedPoint.entry, true)}
                  className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-teal-300 bg-white px-2.5 text-xs font-bold text-teal-900 hover:bg-teal-50"
                >
                  <Plus className="size-3.5" aria-hidden="true" /> Thêm lần đo lại
                </button>
                <button
                  type="button"
                  onClick={() => onEditEntry(selectedPoint.entry, false)}
                  className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 text-xs font-bold text-slate-800 hover:bg-slate-100"
                >
                  <Pencil className="size-3.5" aria-hidden="true" /> Sửa cơn này
                </button>
              </div>
            )}
          </div>
          <p className="text-sm font-black text-slate-900">
            {formatGlucoseReading(selectedPoint.value, selectedPoint.unit)}
            {selectedPoint.pulse !== undefined ? ` · Mạch ${selectedPoint.pulse} lần/phút` : ''}
          </p>
          {selectedPoint.tags.length > 0 && (
            <p className="text-slate-700"><strong>Triệu chứng:</strong> {selectedPoint.tags.join(', ')}</p>
          )}
          {(selectedPoint.afterFoodOrDrink || selectedPoint.symptomsRelieved) && (
            <p className="font-bold text-emerald-800">
              {[selectedPoint.afterFoodOrDrink ? 'Đã ăn/uống' : '', selectedPoint.symptomsRelieved ? 'Triệu chứng đã dịu' : ''].filter(Boolean).join(' · ')}
            </p>
          )}
          {(selectedPoint.lastMealTime || selectedPoint.coffeeTime) && (
            <p className="text-slate-600">
              {[selectedPoint.lastMealTime ? `Ăn gần nhất: ${selectedPoint.lastMealTime}` : '', selectedPoint.coffeeTime ? `Uống cà phê: ${selectedPoint.coffeeTime}` : ''].filter(Boolean).join(' · ')}
            </p>
          )}
          {selectedPoint.note && <p className="text-slate-700"><strong>Ghi chú:</strong> {selectedPoint.note}</p>}
        </div>
      )}

      {/* Disclaimer */}
      <p className="flex items-start gap-1.5 text-[11px] leading-relaxed text-slate-600">
        <AlertTriangle className="mt-0.5 size-3.5 shrink-0 text-amber-600" aria-hidden="true" />
        <span>
          Số liệu tự đo máu mao mạch tại nhà chỉ dùng để theo dõi cùng triệu chứng, không thay thế xét nghiệm máu tĩnh mạch tại phòng xét nghiệm để xác nhận hạ đường huyết hay tiền đái tháo đường.
        </span>
      </p>
    </section>
  );
}

export default HomeGlucoseTrendSection;
