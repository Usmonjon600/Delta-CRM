import { useState } from 'react';
import { BarChart3, LineChart } from 'lucide-react';
import type { ChartDataPoint, PeriodType } from '../types/dashboard';
import { formatCurrency } from '../utils/formatters';

interface FinanceChartProps {
  data: ChartDataPoint[];
  period: PeriodType;
  periodLabel: string;
}

type ChartMode = 'bar' | 'line';

const PERIOD_SUBTITLE: Record<PeriodType, string> = {
  daily: 'Soatlar kesimida Kirim, Chiqim va Foyda dinamikasi',
  monthly: 'Oy kunlari kesimida Kirim, Chiqim va Foyda dinamikasi',
  yearly: 'Oylar kesimida yillik Kirim, Chiqim va Foyda dinamikasi',
};

export function FinanceChart({ data, period, periodLabel }: FinanceChartProps) {
  const [mode, setMode] = useState<ChartMode>('bar');
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const svgWidth = 860;
  const svgHeight = 320;
  const padding = { top: 24, right: 20, bottom: 38, left: 68 };
  const plotWidth = svgWidth - padding.left - padding.right;
  const plotHeight = svgHeight - padding.top - padding.bottom;

  const maxVal = Math.max(
    1,
    ...data.flatMap((d) => [d.income, d.expense, Math.max(0, d.profit)])
  );
  const yMax = Math.ceil(maxVal * 1.15);
  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((ratio) => Math.round(yMax * ratio));

  const getY = (value: number) => {
    const clamped = Math.max(0, value);
    return padding.top + plotHeight - (clamped / yMax) * plotHeight;
  };

  const slotWidth = plotWidth / Math.max(data.length, 1);
  const getCenterX = (index: number) => padding.left + slotWidth * index + slotWidth / 2;

  const buildPolyline = (getter: (d: ChartDataPoint) => number) =>
    data.map((d, i) => `${getCenterX(i)},${getY(getter(d))}`).join(' ');

  const hoveredPoint = hoveredIndex !== null ? data[hoveredIndex] : null;

  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-2xs">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">
            Kirim, Chiqim va Foyda dinamikasi
          </h2>
          <p className="mt-0.5 text-sm text-slate-500">
            {PERIOD_SUBTITLE[period]} · <span className="font-medium text-emerald-700">{periodLabel}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-3 text-xs font-medium text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
              Kirim
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-rose-500" />
              Chiqim
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-800" />
              Foyda
            </span>
          </div>

          <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1">
            <button
              type="button"
              onClick={() => setMode('bar')}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors ${
                mode === 'bar'
                  ? 'bg-white text-emerald-700 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <BarChart3 className="h-3.5 w-3.5" />
              Ustunli
            </button>
            <button
              type="button"
              onClick={() => setMode('line')}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors ${
                mode === 'line'
                  ? 'bg-white text-emerald-700 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <LineChart className="h-3.5 w-3.5" />
              Chiziqli
            </button>
          </div>
        </div>
      </div>

      <div className="relative mt-6">
        {hoveredPoint && hoveredIndex !== null && (
          <div
            className="pointer-events-none absolute top-2 right-2 z-10 w-56 rounded-xl border border-slate-200 bg-white/95 p-3 shadow-lg backdrop-blur-xs"
            role="status"
          >
            <p className="border-b border-slate-100 pb-1.5 text-xs font-semibold text-slate-900">
              {hoveredPoint.label}
            </p>
            <div className="mt-2 space-y-1 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-1.5 text-slate-600">
                  <span className="h-2 w-2 rounded-full bg-emerald-500" />
                  Kirim:
                </span>
                <span className="font-semibold text-slate-900 tabular-nums">
                  {formatCurrency(hoveredPoint.income)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-1.5 text-slate-600">
                  <span className="h-2 w-2 rounded-full bg-rose-500" />
                  Chiqim:
                </span>
                <span className="font-semibold text-slate-900 tabular-nums">
                  {formatCurrency(hoveredPoint.expense)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2 border-t border-slate-100 pt-1">
                <span className="flex items-center gap-1.5 font-medium text-emerald-800">
                  <span className="h-2 w-2 rounded-full bg-emerald-800" />
                  Foyda:
                </span>
                <span className="font-bold text-emerald-700 tabular-nums">
                  {formatCurrency(hoveredPoint.profit)}
                </span>
              </div>
            </div>
          </div>
        )}

        <div className="w-full overflow-x-auto">
          <svg
            viewBox={`0 0 ${svgWidth} ${svgHeight}`}
            className="h-72 w-full min-w-[540px] select-none"
            onMouseLeave={() => setHoveredIndex(null)}
          >
            {/* Horizontal grid lines & Y-axis labels */}
            {yTicks.map((tick) => {
              const y = getY(tick);
              return (
                <g key={tick}>
                  <line
                    x1={padding.left}
                    y1={y}
                    x2={svgWidth - padding.right}
                    y2={y}
                    stroke="#e2e8f0"
                    strokeDasharray="4 4"
                    strokeWidth="1"
                  />
                  <text
                    x={padding.left - 10}
                    y={y + 4}
                    textAnchor="end"
                    className="fill-slate-400 text-[11px]"
                  >
                    {formatCurrency(tick, { compact: true })}
                  </text>
                </g>
              );
            })}

            {/* Hover highlight column */}
            {hoveredIndex !== null && (
              <rect
                x={padding.left + slotWidth * hoveredIndex + 4}
                y={padding.top}
                width={Math.max(0, slotWidth - 8)}
                height={plotHeight}
                rx={8}
                fill="#ecfdf5"
                opacity={0.75}
              />
            )}

            {/* Bar Chart Mode */}
            {mode === 'bar' &&
              data.map((d, i) => {
                const centerX = getCenterX(i);
                const barWidth = Math.min(20, Math.max(8, slotWidth * 0.2));
                const gap = 4;
                const totalGroupWidth = barWidth * 3 + gap * 2;
                const startX = centerX - totalGroupWidth / 2;

                const incomeY = getY(d.income);
                const expenseY = getY(d.expense);
                const profitY = getY(d.profit);
                const baseY = padding.top + plotHeight;

                return (
                  <g key={d.label}>
                    <rect
                      x={startX}
                      y={incomeY}
                      width={barWidth}
                      height={Math.max(2, baseY - incomeY)}
                      rx={4}
                      fill="#10b981"
                      className="transition-opacity duration-150"
                      opacity={hoveredIndex === null || hoveredIndex === i ? 1 : 0.45}
                    />
                    <rect
                      x={startX + barWidth + gap}
                      y={expenseY}
                      width={barWidth}
                      height={Math.max(2, baseY - expenseY)}
                      rx={4}
                      fill="#f43f5e"
                      className="transition-opacity duration-150"
                      opacity={hoveredIndex === null || hoveredIndex === i ? 1 : 0.45}
                    />
                    <rect
                      x={startX + (barWidth + gap) * 2}
                      y={profitY}
                      width={barWidth}
                      height={Math.max(2, baseY - profitY)}
                      rx={4}
                      fill="#065f46"
                      className="transition-opacity duration-150"
                      opacity={hoveredIndex === null || hoveredIndex === i ? 1 : 0.45}
                    />
                  </g>
                );
              })}

            {/* Line Chart Mode */}
            {mode === 'line' && (
              <g>
                <polyline
                  fill="none"
                  stroke="#10b981"
                  strokeWidth="2.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  points={buildPolyline((d) => d.income)}
                />
                <polyline
                  fill="none"
                  stroke="#f43f5e"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  points={buildPolyline((d) => d.expense)}
                />
                <polyline
                  fill="none"
                  stroke="#065f46"
                  strokeWidth="2.75"
                  strokeDasharray="6 4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  points={buildPolyline((d) => d.profit)}
                />

                {data.map((d, i) => {
                  const cx = getCenterX(i);
                  const active = hoveredIndex === i;
                  return (
                    <g key={d.label}>
                      <circle
                        cx={cx}
                        cy={getY(d.income)}
                        r={active ? 5.5 : 4}
                        fill="#10b981"
                        stroke="#ffffff"
                        strokeWidth="2"
                      />
                      <circle
                        cx={cx}
                        cy={getY(d.expense)}
                        r={active ? 5.5 : 4}
                        fill="#f43f5e"
                        stroke="#ffffff"
                        strokeWidth="2"
                      />
                      <circle
                        cx={cx}
                        cy={getY(d.profit)}
                        r={active ? 5.5 : 4}
                        fill="#065f46"
                        stroke="#ffffff"
                        strokeWidth="2"
                      />
                    </g>
                  );
                })}
              </g>
            )}

            {/* X-axis labels & interactive hover targets */}
            {data.map((d, i) => {
              const cx = getCenterX(i);
              return (
                <g key={`axis-${d.label}`}>
                  <text
                    x={cx}
                    y={svgHeight - 12}
                    textAnchor="middle"
                    className={`text-[12px] font-medium ${
                      hoveredIndex === i ? 'fill-emerald-700 font-semibold' : 'fill-slate-500'
                    }`}
                  >
                    {d.label}
                  </text>
                  <rect
                    x={padding.left + slotWidth * i}
                    y={padding.top}
                    width={slotWidth}
                    height={plotHeight + 24}
                    fill="transparent"
                    className="cursor-pointer"
                    onMouseEnter={() => setHoveredIndex(i)}
                  />
                </g>
              );
            })}
          </svg>
        </div>
      </div>
    </section>
  );
}
