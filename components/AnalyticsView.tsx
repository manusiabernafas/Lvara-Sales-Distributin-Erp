'use client';

import React, { useMemo, useState } from 'react';
import {
  Award,
  CheckCircle2,
  FileSpreadsheet,
  FileText,
  MapPin,
  PackageCheck,
  RotateCcw,
  ShoppingCart,
  Store,
  TrendingUp,
} from 'lucide-react';
import { computeAnalytics, formatRupiah, formatRupiahShort } from '@/lib/format';
import { HISTORICAL_MONTHLY_TREND } from '@/lib/seed-data';
import type { CustomerOutlet, SalesOrder, TargetConfig } from '@/types/erp';

interface AnalyticsViewProps {
  orders: SalesOrder[];
  customers: CustomerOutlet[];
  targets: TargetConfig;
  onExportExcel: () => void;
  onExportPDF: () => void;
}

export default function AnalyticsView({
  orders,
  customers,
  targets,
  onExportExcel,
  onExportPDF,
}: AnalyticsViewProps) {
  const [hoveredMonthIdx, setHoveredMonthIdx] = useState<number | null>(null);

  const analytics = useMemo(
    () => computeAnalytics(orders, customers, targets.monthlyTarget),
    [orders, customers, targets.monthlyTarget],
  );

  // Combine 5 historical months + current live month (Des)
  const monthlySeries = useMemo(
    () => [
      ...HISTORICAL_MONTHLY_TREND,
      {
        month: 'Des',
        actual: analytics.totalOmzet,
        target: targets.monthlyTarget,
      },
    ],
    [analytics.totalOmzet, targets.monthlyTarget],
  );

  const maxChartVal = useMemo(() => {
    const maxRaw = Math.max(
      ...monthlySeries.map((m) => Math.max(m.actual, m.target)),
      100_000_000,
    );
    return Math.ceil(maxRaw / 50_000_000) * 50_000_000;
  }, [monthlySeries]);

  const targetAchievementPct =
    targets.monthlyTarget > 0
      ? Math.round((analytics.totalOmzet / targets.monthlyTarget) * 100)
      : 0;

  const topReturnSkus = useMemo(
    () => [...analytics.skuAnalysis].sort((a, b) => b.qtyReturned - a.qtyReturned),
    [analytics.skuAnalysis],
  );

  const kpiCards = [
    {
      label: 'Total Omzet Aktif',
      value: formatRupiah(analytics.totalOmzet),
      sub: `${targetAchievementPct}% dari target ${formatRupiahShort(targets.monthlyTarget)}`,
      icon: TrendingUp,
      accent: 'text-[#15803D]',
    },
    {
      label: 'Total Sales Order',
      value: `${analytics.totalOrders} SO`,
      sub: `${analytics.activeOrdersCount} pesanan aktif berjalan`,
      icon: ShoppingCart,
      accent: 'text-[#2563EB]',
    },
    {
      label: 'On-Time Delivery (OTD)',
      value: `${analytics.otdPercent.toFixed(1)}%`,
      sub: 'Ketepatan jadwal surat jalan terkirim',
      icon: PackageCheck,
      accent: 'text-[#15803D]',
    },
    {
      label: 'Rata-rata Nilai Order (AOV)',
      value: formatRupiah(analytics.aov),
      sub: 'Rata-rata transaksi per Sales Order',
      icon: Award,
      accent: 'text-[#052E16]',
    },
    {
      label: 'Jumlah Outlet Aktif',
      value: `${analytics.activeOutlets} Outlet`,
      sub: 'Tersebar di 4 koridor Jawa–Jabodetabek',
      icon: Store,
      accent: 'text-[#15803D]',
    },
    {
      label: 'Tingkat Retur',
      value: `${analytics.returnRatePercent.toFixed(1)}%`,
      sub: 'Rasio unit retur terhadap total unit',
      icon: RotateCcw,
      accent: analytics.returnRatePercent > 5 ? 'text-[#DC2626]' : 'text-[#D97706]',
    },
  ];

  // SVG dimensions for Monthly Trend Chart
  const svgW = 640;
  const svgH = 240;
  const padL = 56;
  const padR = 20;
  const padT = 22;
  const padB = 34;
  const plotW = svgW - padL - padR;
  const plotH = svgH - padT - padB;
  const groupW = plotW / monthlySeries.length;

  const targetLinePoints = monthlySeries
    .map((m, idx) => {
      const cx = padL + idx * groupW + groupW / 2;
      const cy = padT + plotH - (m.target / maxChartVal) * plotH;
      return `${cx},${cy}`;
    })
    .join(' ');

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-8 md:px-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-pixel text-3xl font-bold text-[#0F1F15]">
            Analitik Sales &amp; Distribution
          </h1>
          <p className="mt-1 text-sm text-[#475A4E]">
            Pemantauan kinerja omzet, ketepatan distribusi wilayah, funnel pemenuhan order, serta
            performa SKU.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onExportExcel}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#15803D] bg-white px-3.5 py-2 text-xs font-semibold text-[#15803D] hover:bg-[#ECFDF3]"
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>Export Excel (.xlsx)</span>
          </button>
          <button
            type="button"
            onClick={onExportPDF}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#15803D] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#052E16]"
          >
            <FileText className="w-4 h-4" />
            <span>Export PDF (.pdf)</span>
          </button>
        </div>
      </div>

      {/* 1. 6 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {kpiCards.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="rounded-2xl border border-[#052E16]/15 bg-white p-5 flex items-start justify-between gap-4"
            >
              <div>
                <p className="text-xs font-semibold text-[#475A4E]">{kpi.label}</p>
                <p className="mt-1.5 text-2xl font-bold text-[#0F1F15] tabular-nums">
                  {kpi.value}
                </p>
                <p className="mt-1 text-xs text-[#475A4E]">{kpi.sub}</p>
              </div>
              <div className="rounded-xl bg-[#ECFDF3] border border-[#15803D]/20 p-2.5 shrink-0">
                <Icon className={`w-5 h-5 ${kpi.accent}`} />
              </div>
            </div>
          );
        })}
      </div>

      {/* 2. Grafik Tren Omzet vs Target Bulanan + 3. Order Pipeline Funnel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Monthly Revenue vs Target SVG Chart */}
        <div className="lg:col-span-7 rounded-2xl border border-[#052E16]/15 bg-white p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="font-pixel text-xl font-bold text-[#0F1F15]">
                Tren Omzet vs Target Bulanan
              </h2>
              <p className="text-xs text-[#475A4E]">
                Perbandingan realisasi penjualan 6 bulan terakhir terhadap target perusahaan
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs">
              <span className="inline-flex items-center gap-1.5 text-[#0F1F15] font-medium">
                <span className="w-3 h-3 rounded-xs bg-[#15803D] inline-block" />
                Realisasi
              </span>
              <span className="inline-flex items-center gap-1.5 text-[#0F1F15] font-medium">
                <span className="w-3 h-0.5 bg-[#052E16] inline-block" />
                Target
              </span>
            </div>
          </div>

          <div className="w-full overflow-x-auto">
            <svg
              viewBox={`0 0 ${svgW} ${svgH}`}
              className="w-full min-w-[460px] h-auto select-none"
              role="img"
              aria-label="Grafik tren omzet versus target bulanan"
            >
              {/* Horizontal Grid Lines */}
              {[0, 0.25, 0.5, 0.75, 1].map((tick) => {
                const y = padT + plotH - tick * plotH;
                const val = maxChartVal * tick;
                return (
                  <g key={tick}>
                    <line
                      x1={padL}
                      y1={y}
                      x2={svgW - padR}
                      y2={y}
                      stroke="#052E16"
                      strokeOpacity="0.1"
                      strokeDasharray={tick === 0 ? undefined : '3 3'}
                    />
                    <text
                      x={padL - 8}
                      y={y + 3.5}
                      textAnchor="end"
                      fontSize="10"
                      fill="#475A4E"
                      className="tabular-nums"
                    >
                      {val === 0 ? '0' : `${Math.round(val / 1_000_000)} Jt`}
                    </text>
                  </g>
                );
              })}

              {/* Bars */}
              {monthlySeries.map((m, idx) => {
                const barW = Math.min(42, groupW * 0.48);
                const cx = padL + idx * groupW + groupW / 2;
                const barH = (m.actual / maxChartVal) * plotH;
                const barY = padT + plotH - barH;
                const targetY = padT + plotH - (m.target / maxChartVal) * plotH;
                const metTarget = m.actual >= m.target;
                const isHovered = hoveredMonthIdx === idx;

                return (
                  <g
                    key={m.month}
                    onMouseEnter={() => setHoveredMonthIdx(idx)}
                    onMouseLeave={() => setHoveredMonthIdx(null)}
                    className="cursor-pointer"
                  >
                    {/* Target subtle backdrop bar */}
                    <rect
                      x={cx - barW / 2 - 4}
                      y={targetY}
                      width={barW + 8}
                      height={padT + plotH - targetY}
                      rx={4}
                      fill="#ECFDF3"
                    />
                    {/* Actual revenue bar */}
                    <rect
                      x={cx - barW / 2}
                      y={barY}
                      width={barW}
                      height={Math.max(2, barH)}
                      rx={4}
                      fill={metTarget ? '#15803D' : '#86EFAC'}
                      stroke="#052E16"
                      strokeWidth={isHovered ? 1.5 : 0.75}
                    />
                    <text
                      x={cx}
                      y={svgH - 12}
                      textAnchor="middle"
                      fontSize="11"
                      fontWeight={m.month === 'Des' ? '700' : '500'}
                      fill="#0F1F15"
                    >
                      {m.month}
                    </text>
                  </g>
                );
              })}

              {/* Target Trend Line */}
              <polyline
                fill="none"
                stroke="#052E16"
                strokeWidth="2"
                points={targetLinePoints}
              />
              {monthlySeries.map((m, idx) => {
                const cx = padL + idx * groupW + groupW / 2;
                const cy = padT + plotH - (m.target / maxChartVal) * plotH;
                return (
                  <circle
                    key={`pt-${m.month}`}
                    cx={cx}
                    cy={cy}
                    r={hoveredMonthIdx === idx ? 5 : 3.5}
                    fill="#FFFFFF"
                    stroke="#052E16"
                    strokeWidth="2"
                  />
                );
              })}
            </svg>
          </div>

          {/* Interactive Detail Strip */}
          <div className="mt-2 rounded-xl bg-[#F7F9F7] border border-[#052E16]/10 px-3.5 py-2 text-xs flex flex-wrap items-center justify-between gap-2 tabular-nums">
            {hoveredMonthIdx !== null ? (
              <>
                <span className="font-bold text-[#0F1F15]">
                  Bulan {monthlySeries[hoveredMonthIdx].month} 2026
                </span>
                <span className="text-[#15803D] font-semibold">
                  Realisasi: {formatRupiah(monthlySeries[hoveredMonthIdx].actual)}
                </span>
                <span className="text-[#475A4E]">
                  Target: {formatRupiah(monthlySeries[hoveredMonthIdx].target)}
                </span>
              </>
            ) : (
              <>
                <span className="text-[#475A4E]">
                  Arahkan kursor ke batang grafik untuk melihat rincian tiap bulan.
                </span>
                <span className="font-semibold text-[#15803D]">
                  Desember (Live): {formatRupiah(analytics.totalOmzet)}
                </span>
              </>
            )}
          </div>
        </div>

        {/* 3. Distribution & Order Pipeline Funnel */}
        <div className="lg:col-span-5 rounded-2xl border border-[#052E16]/15 bg-white p-5 flex flex-col justify-between">
          <div>
            <h2 className="font-pixel text-xl font-bold text-[#0F1F15]">
              Funnel Pemenuhan &amp; Pengiriman
            </h2>
            <p className="text-xs text-[#475A4E] mb-4">
              Alur status pesanan dari Order Baru hingga Terkirim / Lunas
            </p>

            <div className="space-y-3.5">
              {analytics.pipeline.map((step, index) => {
                const maxCount = Math.max(...analytics.pipeline.map((p) => p.count), 1);
                const widthPct = Math.max(12, Math.round((step.count / maxCount) * 100));
                const barColor =
                  index === 0
                    ? 'bg-[#2563EB]'
                    : index === 1
                      ? 'bg-[#052E16]'
                      : index === 2
                        ? 'bg-[#D97706]'
                        : 'bg-[#15803D]';

                return (
                  <div key={step.stage} className="space-y-1">
                    <div className="flex items-center justify-between text-xs tabular-nums">
                      <span className="font-semibold text-[#0F1F15]">
                        0{index + 1}. {step.stage}
                      </span>
                      <span className="text-[#475A4E]">
                        <strong className="text-[#0F1F15]">{step.count} SO</strong> (
                        {step.pctOfTotal}%) · {formatRupiahShort(step.value)}
                      </span>
                    </div>
                    <div className="h-6 w-full rounded-lg bg-[#F7F9F7] border border-[#052E16]/10 p-0.5">
                      <div
                        className={`h-full rounded-md ${barColor} transition-all duration-300`}
                        style={{ width: `${widthPct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-4 rounded-xl bg-[#ECFDF3] border border-[#15803D]/25 p-3 text-xs text-[#052E16] flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#15803D] shrink-0" />
            <span>
              Tingkat penyelesaian terkirim saat ini{' '}
              <strong className="tabular-nums">
                {analytics.pipeline[3]?.pctOfTotal ?? 0}%
              </strong>{' '}
              dari total volume order aktif.
            </span>
          </div>
        </div>
      </div>

      {/* 4. Performa Distribusi per Wilayah / Rute */}
      <div className="rounded-2xl border border-[#052E16]/15 bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div>
            <h2 className="font-pixel text-xl font-bold text-[#0F1F15]">
              Performa Distribusi per Wilayah / Rute
            </h2>
            <p className="text-xs text-[#475A4E]">
              Kontribusi omzet dan rasio ketepatan pengiriman (OTD) di 4 wilayah distribusi utama
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {analytics.regionalPerf.map((reg) => {
            const regTarget = targets.regionTargets[reg.region] ?? 50_000_000;
            const targetPct = Math.min(100, Math.round((reg.omzet / regTarget) * 100));
            return (
              <div
                key={reg.region}
                className="rounded-xl border border-[#052E16]/12 bg-[#F7F9F7] p-4 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-sm font-bold text-[#0F1F15]">
                    <MapPin className="w-4 h-4 text-[#15803D]" />
                    {reg.region}
                  </span>
                  <span className="text-xs font-bold text-[#15803D] tabular-nums">
                    {reg.sharePercent.toFixed(1)}%
                  </span>
                </div>

                <div className="tabular-nums">
                  <p className="text-lg font-bold text-[#0F1F15]">{formatRupiah(reg.omzet)}</p>
                  <p className="text-[11px] text-[#475A4E]">
                    {reg.ordersCount} SO · Target {formatRupiahShort(regTarget)} ({targetPct}%)
                  </p>
                </div>

                <div>
                  <div className="flex items-center justify-between text-[11px] mb-1 tabular-nums">
                    <span className="text-[#475A4E]">OTD Wilayah</span>
                    <span className="font-bold text-[#15803D]">{reg.otdPercent.toFixed(1)}%</span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-white border border-[#052E16]/10 overflow-hidden">
                    <div
                      className="h-full bg-[#15803D] rounded-full"
                      style={{ width: `${Math.min(100, reg.otdPercent)}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 5. Leaderboard Outlet & Salesman */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Outlet Leaderboard */}
        <div className="rounded-2xl border border-[#052E16]/15 bg-white p-5">
          <h2 className="font-pixel text-xl font-bold text-[#0F1F15] mb-1">
            Leaderboard Outlet Teratas
          </h2>
          <p className="text-xs text-[#475A4E] mb-4">
            Toko &amp; distributor dengan kontribusi pembelian terbesar
          </p>

          <div className="overflow-x-auto">
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="border-b border-[#052E16]/15 text-[#475A4E] text-left">
                  <th className="py-2 pr-2">#</th>
                  <th className="py-2 pr-2">Outlet</th>
                  <th className="py-2 pr-2">Wilayah</th>
                  <th className="py-2 pr-2 text-center">Order</th>
                  <th className="py-2 text-right">Total Pembelian</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#052E16]/10 tabular-nums">
                {analytics.outletLeaderboard.slice(0, 6).map((item, idx) => (
                  <tr key={item.customerName}>
                    <td className="py-2.5 pr-2 font-bold text-[#15803D]">0{idx + 1}</td>
                    <td className="py-2.5 pr-2 font-semibold text-[#0F1F15]">
                      {item.customerName}
                      <span className="block text-[11px] font-normal text-[#475A4E]">
                        {item.city}
                      </span>
                    </td>
                    <td className="py-2.5 pr-2 text-[#475A4E]">{item.region}</td>
                    <td className="py-2.5 pr-2 text-center font-medium">{item.orderCount}x</td>
                    <td className="py-2.5 text-right font-bold text-[#0F1F15]">
                      {formatRupiah(item.totalSpend)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Salesman Leaderboard */}
        <div className="rounded-2xl border border-[#052E16]/15 bg-white p-5">
          <h2 className="font-pixel text-xl font-bold text-[#0F1F15] mb-1">
            Pencapaian Tim Salesman
          </h2>
          <p className="text-xs text-[#475A4E] mb-4">
            Perolehan omzet tim sales dibandingkan kuota target individu
          </p>

          <div className="space-y-3.5">
            {analytics.salesLeaderboard.map((rep, idx) => (
              <div key={rep.salesman} className="space-y-1">
                <div className="flex items-center justify-between text-xs tabular-nums">
                  <span className="font-semibold text-[#0F1F15]">
                    {idx + 1}. {rep.salesman}{' '}
                    <span className="text-[#475A4E] font-normal">({rep.orderCount} SO)</span>
                  </span>
                  <span className="font-bold text-[#15803D]">
                    {formatRupiah(rep.totalOmzet)} ({rep.achievementPct}%)
                  </span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-[#ECFDF3] overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      rep.achievementPct >= 100 ? 'bg-[#052E16]' : 'bg-[#15803D]'
                    }`}
                    style={{ width: `${Math.min(100, rep.achievementPct)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 6. Analisis Produk Terlaris vs Retur Tertinggi */}
      <div className="rounded-2xl border border-[#052E16]/15 bg-white p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
          <div>
            <h2 className="font-pixel text-xl font-bold text-[#0F1F15]">
              Analisis Produk Terlaris vs Retur Tertinggi
            </h2>
            <p className="text-xs text-[#475A4E]">
              Evaluasi kecepatan serapan pasar tiap SKU serta kendala retur pengembalian barang
            </p>
          </div>
          {analytics.skuAnalysis[0] && topReturnSkus[0] && (
            <div className="flex flex-wrap gap-2 text-xs">
              <span className="rounded-lg bg-[#ECFDF3] border border-[#15803D]/25 px-2.5 py-1 font-semibold text-[#15803D]">
                Terlaris: {analytics.skuAnalysis[0].sku} ({analytics.skuAnalysis[0].qtySold} unit)
              </span>
              <span className="rounded-lg bg-red-50 border border-[#DC2626]/25 px-2.5 py-1 font-semibold text-[#DC2626]">
                Retur Tertinggi: {topReturnSkus[0].sku} ({topReturnSkus[0].qtyReturned} unit)
              </span>
            </div>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs border-collapse">
            <thead>
              <tr className="bg-[#ECFDF3] text-[#052E16] text-left font-semibold">
                <th className="p-3">Kode SKU</th>
                <th className="p-3">Nama Produk</th>
                <th className="p-3 text-right">Qty Terjual</th>
                <th className="p-3 text-right">Qty Retur</th>
                <th className="p-3 text-right">Rasio Retur (%)</th>
                <th className="p-3 text-right">Omzet Bersih (Rp)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#052E16]/10 tabular-nums">
              {analytics.skuAnalysis.map((sku) => (
                <tr key={sku.sku} className="hover:bg-[#F7F9F7]">
                  <td className="p-3 font-mono font-semibold text-[#052E16]">{sku.sku}</td>
                  <td className="p-3 font-medium text-[#0F1F15]">{sku.productName}</td>
                  <td className="p-3 text-right font-bold text-[#15803D]">{sku.qtySold}</td>
                  <td className="p-3 text-right font-semibold text-[#DC2626]">
                    {sku.qtyReturned}
                  </td>
                  <td className="p-3 text-right">
                    <span
                      className={`font-semibold ${
                        sku.returnPct > 10 ? 'text-[#DC2626]' : 'text-[#475A4E]'
                      }`}
                    >
                      {sku.returnPct.toFixed(1)}%
                    </span>
                  </td>
                  <td className="p-3 text-right font-bold text-[#0F1F15]">
                    {formatRupiah(sku.omzet)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
