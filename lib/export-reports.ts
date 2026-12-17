import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import {
  computeAnalytics,
  formatRupiah,
  formatTanggalID,
  getTodayISO,
} from '@/lib/format';
import type {
  AuditLogEntry,
  CustomerOutlet,
  KopSuratConfig,
  SalesOrder,
  TargetConfig,
  UserAccount,
} from '@/types/erp';

interface ExportPayload {
  orders: SalesOrder[];
  customers: CustomerOutlet[];
  kop: KopSuratConfig;
  targets: TargetConfig;
  auditLogs: AuditLogEntry[];
  currentUser: UserAccount;
}

function buildKopRows(kop: KopSuratConfig, currentUser: UserAccount, printDateLabel: string): string[][] {
  const roleLabel = currentUser.role === 'super_admin' ? 'SUPER ADMIN' : 'ADMIN';
  const contactLine = `Alamat: ${kop.address} | Telp/WA: ${kop.phone}`;
  const webLine = `Email: ${kop.email} | Website: ${kop.website}${kop.npwp ? ` | NPWP: ${kop.npwp}` : ''}`;
  const metaLine = `Tanggal Cetak: ${printDateLabel} | Dicetak Oleh: ${currentUser.name} (${roleLabel})`;

  return [
    [kop.companyName],
    [kop.tagline],
    [contactLine],
    [webLine],
    [metaLine],
    [],
  ];
}

export function exportReportsToExcel(payload: ExportPayload): string {
  const { orders, customers, kop, targets, auditLogs, currentUser } = payload;
  const today = getTodayISO();
  const printDateLabel = new Date().toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });
  const kopHeader = buildKopRows(kop, currentUser, printDateLabel);
  const analytics = computeAnalytics(orders, customers, targets.monthlyTarget);

  const wb = XLSX.utils.book_new();

  // Sheet 1: Sales_Order
  const soHeader = [
    'No. SO',
    'No. DO',
    'Tanggal',
    'Outlet Pelanggan',
    'Kota',
    'Wilayah',
    'Salesman',
    'Item Pesanan',
    'Subtotal (Rp)',
    'Diskon (%)',
    'Total (Rp)',
    'Status',
    'Catatan',
  ];
  const soRows = orders.map((o) => [
    o.soNumber,
    o.doNumber,
    o.date,
    o.customerName,
    o.city,
    o.region,
    o.salesman,
    o.items.map((it) => `${it.productName} (${it.qty} ${it.unit})`).join('; '),
    o.subtotal,
    o.discountPercent,
    o.total,
    o.status,
    o.notes || '-',
  ]);
  const wsOrders = XLSX.utils.aoa_to_sheet([...kopHeader, soHeader, ...soRows]);
  wsOrders['!cols'] = [
    { wch: 15 },
    { wch: 15 },
    { wch: 12 },
    { wch: 26 },
    { wch: 16 },
    { wch: 14 },
    { wch: 18 },
    { wch: 42 },
    { wch: 16 },
    { wch: 11 },
    { wch: 16 },
    { wch: 18 },
    { wch: 32 },
  ];
  XLSX.utils.book_append_sheet(wb, wsOrders, 'Sales_Order');

  // Sheet 2: Distribusi_Wilayah
  const regionHeader = [
    'Wilayah Distribusi',
    'Jumlah Order',
    'Total Omzet (Rp)',
    'Kontribusi Omzet (%)',
    'On-Time Delivery / OTD (%)',
    'Target Wilayah (Rp)',
  ];
  const regionRows = analytics.regionalPerf.map((r) => [
    r.region,
    r.ordersCount,
    Math.round(r.omzet),
    Number(r.sharePercent.toFixed(1)),
    Number(r.otdPercent.toFixed(1)),
    targets.regionTargets[r.region] ?? 0,
  ]);
  const wsRegions = XLSX.utils.aoa_to_sheet([...kopHeader, regionHeader, ...regionRows]);
  wsRegions['!cols'] = [
    { wch: 22 },
    { wch: 15 },
    { wch: 20 },
    { wch: 20 },
    { wch: 24 },
    { wch: 20 },
  ];
  XLSX.utils.book_append_sheet(wb, wsRegions, 'Distribusi_Wilayah');

  // Sheet 3: Analitik_Outlet
  const outletHeader = [
    'Peringkat Outlet',
    'Nama Outlet',
    'Kota',
    'Wilayah',
    'Jumlah Order',
    'Total Pembelian (Rp)',
  ];
  const outletRows = analytics.outletLeaderboard.map((out, idx) => [
    idx + 1,
    out.customerName,
    out.city,
    out.region,
    out.orderCount,
    Math.round(out.totalSpend),
  ]);
  const salesSectionTitle = [[], ['LEADERBOARD TIM SALES'], [
    'Peringkat',
    'Nama Salesman',
    'Jumlah Order',
    'Total Omzet (Rp)',
    'Target (Rp)',
    'Pencapaian (%)',
  ]];
  const salesRows = analytics.salesLeaderboard.map((rep, idx) => [
    idx + 1,
    rep.salesman,
    rep.orderCount,
    Math.round(rep.totalOmzet),
    rep.targetAmount,
    rep.achievementPct,
  ]);
  const wsOutlets = XLSX.utils.aoa_to_sheet([
    ...kopHeader,
    outletHeader,
    ...outletRows,
    ...salesSectionTitle,
    ...salesRows,
  ]);
  wsOutlets['!cols'] = [
    { wch: 18 },
    { wch: 28 },
    { wch: 16 },
    { wch: 16 },
    { wch: 16 },
    { wch: 22 },
  ];
  XLSX.utils.book_append_sheet(wb, wsOutlets, 'Analitik_Outlet');

  // Sheet 4: Audit_Log (Khusus Super Admin)
  if (currentUser.role === 'super_admin') {
    const auditHeader = [
      'Waktu',
      'Nama Pengguna',
      'Email',
      'Role',
      'Aksi',
      'Target',
      'Detail Perubahan',
    ];
    const auditRows = auditLogs.map((a) => [
      a.timestamp,
      a.actorName,
      a.actorEmail,
      a.actorRole === 'super_admin' ? 'SUPER ADMIN' : 'ADMIN',
      a.action,
      a.target,
      a.detail,
    ]);
    const wsAudit = XLSX.utils.aoa_to_sheet([...kopHeader, auditHeader, ...auditRows]);
    wsAudit['!cols'] = [
      { wch: 18 },
      { wch: 20 },
      { wch: 24 },
      { wch: 14 },
      { wch: 22 },
      { wch: 18 },
      { wch: 48 },
    ];
    XLSX.utils.book_append_sheet(wb, wsAudit, 'Audit_Log');
  }

  const filename = `lvarasnd-laporan-${today}.xlsx`;
  XLSX.writeFile(wb, filename);
  return filename;
}

export function exportReportsToPDF(payload: ExportPayload): string {
  const { orders, customers, kop, targets, currentUser } = payload;
  const today = getTodayISO();
  const printDateLabel = new Date().toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });
  const roleLabel = currentUser.role === 'super_admin' ? 'SUPER ADMIN' : 'ADMIN';
  const analytics = computeAnalytics(orders, customers, targets.monthlyTarget);

  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const marginX = 14;
  let cursorY = 14;

  // Custom Kop & Logo
  const hasLogo = Boolean(kop.logoBase64 && kop.logoBase64.startsWith('data:image/'));
  const textStartX = hasLogo ? marginX + 26 : marginX;

  if (hasLogo) {
    try {
      const mimePart = kop.logoBase64.slice(5, kop.logoBase64.indexOf(';')).toUpperCase();
      const format = mimePart.includes('PNG') ? 'PNG' : mimePart.includes('WEBP') ? 'WEBP' : 'JPEG';
      doc.addImage(kop.logoBase64, format, marginX, cursorY - 2, 22, 22, undefined, 'FAST');
    } catch {
      // Skip logo drawing if malformed
    }
  }

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(5, 46, 22); // #052E16
  doc.text(kop.companyName || 'PT LVARA NIAGA DISTRIBUSI', textStartX, cursorY + 3);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(21, 128, 61); // #15803D
  doc.text(kop.tagline || '', textStartX, cursorY + 8);

  doc.setFontSize(8);
  doc.setTextColor(71, 90, 78); // #475A4E
  const addressWrapped = doc.splitTextToSize(kop.address || '', pageWidth - textStartX - marginX);
  doc.text(addressWrapped, textStartX, cursorY + 12.5);

  const afterAddrY = cursorY + 12.5 + Math.max(1, addressWrapped.length) * 3.6;
  const contactText = `Telp/WA: ${kop.phone || '-'}  |  Email: ${kop.email || '-'}  |  Web: ${kop.website || '-'}`;
  doc.text(contactText, textStartX, afterAddrY);

  let headerBottomY = afterAddrY + 3.8;
  if (kop.npwp) {
    doc.text(`NPWP: ${kop.npwp}`, textStartX, headerBottomY);
    headerBottomY += 4;
  }

  const dividerY = Math.max(cursorY + 23, headerBottomY + 1.5);
  // Double Divider (#052E16 + #15803D)
  doc.setDrawColor(5, 46, 22);
  doc.setLineWidth(0.9);
  doc.line(marginX, dividerY, pageWidth - marginX, dividerY);
  doc.setDrawColor(21, 128, 61);
  doc.setLineWidth(0.35);
  doc.line(marginX, dividerY + 1.3, pageWidth - marginX, dividerY + 1.3);

  cursorY = dividerY + 8;

  // Report Heading & Metadata
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(15, 31, 21);
  doc.text('LAPORAN SALES & DISTRIBUTION', marginX, cursorY);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(71, 90, 78);
  doc.text(
    `Dicetak oleh: ${currentUser.name} (${roleLabel})  |  Tanggal Cetak: ${printDateLabel}`,
    marginX,
    cursorY + 5,
  );

  cursorY += 10;

  // KPI Summary Strip
  doc.setFillColor(236, 253, 243); // #ECFDF3
  doc.setDrawColor(21, 128, 61);
  doc.setLineWidth(0.25);
  doc.roundedRect(marginX, cursorY, pageWidth - marginX * 2, 18, 2, 2, 'FD');

  const kpis = [
    { label: 'Total Omzet', val: formatRupiah(analytics.totalOmzet) },
    { label: 'Total Order', val: `${analytics.totalOrders} SO` },
    { label: 'On-Time Delivery', val: `${analytics.otdPercent.toFixed(1)}%` },
    { label: 'Rata-rata Order', val: formatRupiah(analytics.aov) },
    { label: 'Outlet Aktif', val: `${analytics.activeOutlets} Toko` },
    { label: 'Tingkat Retur', val: `${analytics.returnRatePercent.toFixed(1)}%` },
  ];

  const colW = (pageWidth - marginX * 2) / 3;
  kpis.forEach((k, idx) => {
    const col = idx % 3;
    const row = Math.floor(idx / 3);
    const x = marginX + 4 + col * colW;
    const y = cursorY + 5.5 + row * 8;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(71, 90, 78);
    doc.text(`${k.label}:`, x, y);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(5, 46, 22);
    doc.text(k.val, x + 26, y);
  });

  cursorY += 23;

  // Sales Orders Table
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(15, 31, 21);
  doc.text('Daftar Sales Order & Pengiriman', marginX, cursorY);

  autoTable(doc, {
    startY: cursorY + 2.5,
    margin: { left: marginX, right: marginX },
    head: [['No. SO / DO', 'Tanggal', 'Outlet & Kota', 'Salesman', 'Total', 'Status']],
    body: orders.map((o) => [
      `${o.soNumber}\n${o.doNumber}`,
      formatTanggalID(o.date),
      `${o.customerName}\n${o.city} (${o.region})`,
      o.salesman,
      formatRupiah(o.total),
      o.status,
    ]),
    headStyles: {
      fillColor: [21, 128, 61], // #15803D
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 8,
    },
    bodyStyles: {
      fontSize: 7.5,
      textColor: [15, 31, 21],
      cellPadding: 2.2,
    },
    alternateRowStyles: {
      fillColor: [247, 249, 247],
    },
    columnStyles: {
      4: { halign: 'right', fontStyle: 'bold' },
      5: { halign: 'center' },
    },
  });

  const afterOrdersY = (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? cursorY + 40;

  // Regional Performance Table
  let regStartY = afterOrdersY + 8;
  if (regStartY > 245) {
    doc.addPage();
    regStartY = 18;
  }

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(15, 31, 21);
  doc.text('Ringkasan Distribusi per Wilayah', marginX, regStartY);

  autoTable(doc, {
    startY: regStartY + 2.5,
    margin: { left: marginX, right: marginX },
    head: [['Wilayah', 'Jumlah SO', 'Omzet', 'Kontribusi', 'OTD (%)']],
    body: analytics.regionalPerf.map((r) => [
      r.region,
      String(r.ordersCount),
      formatRupiah(r.omzet),
      `${r.sharePercent.toFixed(1)}%`,
      `${r.otdPercent.toFixed(1)}%`,
    ]),
    headStyles: {
      fillColor: [5, 46, 22], // #052E16
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 8,
    },
    bodyStyles: {
      fontSize: 8,
      textColor: [15, 31, 21],
    },
    columnStyles: {
      1: { halign: 'center' },
      2: { halign: 'right', fontStyle: 'bold' },
      3: { halign: 'right' },
      4: { halign: 'right' },
    },
  });

  const afterRegY = (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? regStartY + 35;

  // Signature Block (Bottom Right)
  let signY = afterRegY + 12;
  if (signY > 255) {
    doc.addPage();
    signY = 24;
  }

  const signX = pageWidth - marginX - 62;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(15, 31, 21);
  doc.text(`${kop.cityIssued || 'Bekasi'}, ${printDateLabel}`, signX, signY);
  doc.text(kop.signatoryRole || 'Head of Sales & Distribution', signX, signY + 4.5);

  doc.setDrawColor(21, 128, 61);
  doc.setLineWidth(0.3);
  doc.line(signX, signY + 22, signX + 58, signY + 22);

  doc.setFont('helvetica', 'bold');
  doc.text(kop.signatoryName || 'Penanggung Jawab', signX, signY + 26.5);

  const filename = `lvarasnd-laporan-${today}.pdf`;
  doc.save(filename);
  return filename;
}
