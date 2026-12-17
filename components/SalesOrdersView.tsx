'use client';

import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  FileSpreadsheet,
  FileText,
  Lock,
  Package,
  Plus,
  Printer,
  RotateCcw,
  Search,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import {
  addDaysISO,
  formatRupiah,
  formatTanggalID,
  getTodayISO,
} from '@/lib/format';
import { REGIONS, SALESMEN_LIST } from '@/lib/seed-data';
import type {
  CustomerOutlet,
  KopSuratConfig,
  OrderItem,
  OrderStatus,
  ProductSKU,
  RegionName,
  SalesOrder,
  UserAccount,
} from '@/types/erp';

interface SalesOrdersViewProps {
  orders: SalesOrder[];
  customers: CustomerOutlet[];
  products: ProductSKU[];
  kop: KopSuratConfig;
  currentUser: UserAccount;
  maxAdminDiscount: number;
  onCreateOrder: (order: Omit<SalesOrder, 'id' | 'soNumber' | 'doNumber'>) => void;
  onUpdateStatus: (orderId: string, nextStatus: OrderStatus, reason?: string) => void;
  onDeleteOrder: (orderId: string) => void;
  onExportExcel: () => void;
  onExportPDF: () => void;
}

const STATUS_FILTERS: Array<'Semua' | OrderStatus> = [
  'Semua',
  'Order Baru',
  'Diproses Gudang',
  'Dalam Pengiriman',
  'Terkirim / Lunas',
  'Retur / Batal',
];

function StatusBadge({ status }: { status: OrderStatus }) {
  if (status === 'Terkirim / Lunas') {
    return (
      <span className="inline-flex items-center gap-1 rounded-md border border-[#15803D]/30 bg-[#ECFDF3] px-2 py-0.5 text-xs font-semibold text-[#15803D] whitespace-nowrap">
        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
        <span>Terkirim / Lunas</span>
      </span>
    );
  }
  if (status === 'Dalam Pengiriman') {
    return (
      <span className="inline-flex items-center gap-1 rounded-md border border-[#D97706]/35 bg-amber-50 px-2 py-0.5 text-xs font-semibold text-[#D97706] whitespace-nowrap">
        <Truck className="w-3.5 h-3.5 shrink-0" />
        <span>Dalam Pengiriman</span>
      </span>
    );
  }
  if (status === 'Diproses Gudang') {
    return (
      <span className="inline-flex items-center gap-1 rounded-md border border-[#052E16]/25 bg-[#F7F9F7] px-2 py-0.5 text-xs font-semibold text-[#052E16] whitespace-nowrap">
        <Package className="w-3.5 h-3.5 shrink-0" />
        <span>Diproses Gudang</span>
      </span>
    );
  }
  if (status === 'Order Baru') {
    return (
      <span className="inline-flex items-center gap-1 rounded-md border border-[#2563EB]/30 bg-blue-50 px-2 py-0.5 text-xs font-semibold text-[#2563EB] whitespace-nowrap">
        <Clock className="w-3.5 h-3.5 shrink-0" />
        <span>Order Baru</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-md border border-[#DC2626]/30 bg-red-50 px-2 py-0.5 text-xs font-semibold text-[#DC2626] whitespace-nowrap">
      <RotateCcw className="w-3.5 h-3.5 shrink-0" />
      <span>Retur / Batal</span>
    </span>
  );
}

export default function SalesOrdersView({
  orders,
  customers,
  products,
  kop,
  currentUser,
  maxAdminDiscount,
  onCreateOrder,
  onUpdateStatus,
  onDeleteOrder,
  onExportExcel,
  onExportPDF,
}: SalesOrdersViewProps) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'Semua' | OrderStatus>('Semua');
  const [regionFilter, setRegionFilter] = useState<'Semua' | RegionName>('Semua');

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [detailOrder, setDetailOrder] = useState<SalesOrder | null>(null);
  const [returnTargetOrder, setReturnTargetOrder] = useState<SalesOrder | null>(null);
  const [returnReason, setReturnReason] = useState('');

  // Form state for new SO
  const [selectedCustomerId, setSelectedCustomerId] = useState(customers[0]?.id ?? '');
  const [selectedSalesman, setSelectedSalesman] = useState(SALESMEN_LIST[0]);
  const [formItems, setFormItems] = useState<OrderItem[]>([
    {
      sku: products[0]?.sku ?? 'SKU-MIN-01',
      productName: products[0]?.name ?? 'Air Mineral Segar 600ml (Dus 24)',
      qty: 20,
      unit: products[0]?.unit ?? 'Dus',
      unitPrice: products[0]?.price ?? 48000,
    },
  ]);
  const [discountPercent, setDiscountPercent] = useState(0);
  const [orderStatus, setOrderStatus] = useState<OrderStatus>('Order Baru');
  const [notes, setNotes] = useState('');

  const isSuperAdmin = currentUser.role === 'super_admin';
  const maxAllowedDiscount = isSuperAdmin ? 50 : maxAdminDiscount;

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      if (statusFilter !== 'Semua' && o.status !== statusFilter) return false;
      if (regionFilter !== 'Semua' && o.region !== regionFilter) return false;
      if (!q) return true;
      return (
        o.soNumber.toLowerCase().includes(q) ||
        o.doNumber.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.city.toLowerCase().includes(q) ||
        o.salesman.toLowerCase().includes(q)
      );
    });
  }, [orders, search, statusFilter, regionFilter]);

  const formSubtotal = formItems.reduce((s, it) => s + it.qty * it.unitPrice, 0);
  const validDiscount = Math.min(maxAllowedDiscount, Math.max(0, discountPercent));
  const formTotal = formSubtotal * (1 - validDiscount / 100);

  const handleAddItemRow = () => {
    const p = products[0];
    if (!p) return;
    setFormItems((prev) => [
      ...prev,
      { sku: p.sku, productName: p.name, qty: 10, unit: p.unit, unitPrice: p.price },
    ]);
  };

  const handleItemProductChange = (idx: number, sku: string) => {
    const p = products.find((item) => item.sku === sku);
    if (!p) return;
    setFormItems((prev) =>
      prev.map((row, i) =>
        i === idx
          ? { ...row, sku: p.sku, productName: p.name, unit: p.unit, unitPrice: p.price }
          : row,
      ),
    );
  };

  const handleItemQtyChange = (idx: number, qty: number) => {
    setFormItems((prev) =>
      prev.map((row, i) => (i === idx ? { ...row, qty: Math.max(1, qty || 1) } : row)),
    );
  };

  const handleRemoveItemRow = (idx: number) => {
    if (formItems.length <= 1) return;
    setFormItems((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmitCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const customer = customers.find((c) => c.id === selectedCustomerId) ?? customers[0];
    if (!customer) return;

    const today = getTodayISO();
    onCreateOrder({
      date: today,
      dueDate: addDaysISO(today, 2),
      deliveredDate: orderStatus === 'Terkirim / Lunas' ? today : undefined,
      onTime: orderStatus === 'Terkirim / Lunas' ? true : undefined,
      customerId: customer.id,
      customerName: customer.name,
      region: customer.region,
      city: customer.city,
      salesman: selectedSalesman,
      items: formItems,
      subtotal: formSubtotal,
      discountPercent: validDiscount,
      total: formTotal,
      status: orderStatus,
      notes: notes.trim() || 'Pesanan reguler distribusi',
      createdBy: currentUser.name,
    });
    setShowCreateModal(false);
    setNotes('');
    setDiscountPercent(0);
  };

  const handleConfirmReturn = (e: React.FormEvent) => {
    e.preventDefault();
    if (!returnTargetOrder) return;
    onUpdateStatus(
      returnTargetOrder.id,
      'Retur / Batal',
      returnReason.trim() || 'Disetujui oleh Super Admin',
    );
    setReturnTargetOrder(null);
    setReturnReason('');
  };

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-8 md:px-6 space-y-6">
      {/* Header & Action Buttons */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-pixel text-3xl font-bold text-[#0F1F15]">
            Sales Order &amp; Surat Jalan (DO)
          </h1>
          <p className="mt-1 text-sm text-[#475A4E]">
            Kelola pesanan pelanggan, ubah status pengiriman armada, dan ekspor laporan dengan Kop
            &amp; Logo resmi.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onExportExcel}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#15803D] bg-white px-3.5 py-2 text-xs font-semibold text-[#15803D] hover:bg-[#ECFDF3] transition-colors whitespace-nowrap"
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>Export Excel (.xlsx)</span>
          </button>
          <button
            type="button"
            onClick={onExportPDF}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#052E16] bg-white px-3.5 py-2 text-xs font-semibold text-[#052E16] hover:bg-[#ECFDF3] transition-colors whitespace-nowrap"
          >
            <FileText className="w-4 h-4" />
            <span>Export PDF (.pdf)</span>
          </button>
          <button
            type="button"
            onClick={() => setShowCreateModal(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#15803D] px-4 py-2 text-xs font-semibold text-white hover:bg-[#052E16] transition-colors whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>Buat Sales Order</span>
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="rounded-2xl border border-[#052E16]/15 bg-white p-4 space-y-3">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#475A4E] absolute left-3.5 top-3" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari No. SO, No. DO, nama toko, kota, atau salesman..."
              className="w-full rounded-xl border border-[#052E16]/20 bg-[#F7F9F7] pl-10 pr-4 py-2 text-sm text-[#0F1F15] focus:border-[#15803D] focus:bg-white focus:outline-none"
            />
          </div>

          <select
            value={regionFilter}
            onChange={(e) => setRegionFilter(e.target.value as 'Semua' | RegionName)}
            className="rounded-xl border border-[#052E16]/20 bg-[#F7F9F7] px-3.5 py-2 text-sm font-medium text-[#0F1F15] focus:border-[#15803D] focus:outline-none"
          >
            <option value="Semua">Semua Wilayah</option>
            {REGIONS.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>

        {/* Status Segmented Tabs */}
        <div className="flex flex-wrap items-center gap-1.5">
          {STATUS_FILTERS.map((st) => {
            const active = statusFilter === st;
            return (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-[#15803D] text-white'
                    : 'bg-[#F7F9F7] text-[#475A4E] hover:bg-[#ECFDF3] hover:text-[#0F1F15]'
                }`}
              >
                {st}
              </button>
            );
          })}
        </div>
      </div>

      {/* Orders Table */}
      <div className="rounded-2xl border border-[#052E16]/15 bg-white overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#15803D] text-white text-xs font-semibold">
                <th className="px-4 py-3 whitespace-nowrap">No. SO / DO</th>
                <th className="px-4 py-3 whitespace-nowrap">Tanggal</th>
                <th className="px-4 py-3">Outlet &amp; Wilayah</th>
                <th className="px-4 py-3 whitespace-nowrap">Salesman</th>
                <th className="px-4 py-3">Item Ringkas</th>
                <th className="px-4 py-3 text-right whitespace-nowrap">Total (Rp)</th>
                <th className="px-4 py-3 whitespace-nowrap">Status</th>
                <th className="px-4 py-3 text-right whitespace-nowrap">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#052E16]/10 text-sm">
              {filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-12 text-center text-[#475A4E]">
                    <p className="font-medium text-[#0F1F15]">
                      Tidak ada Sales Order yang cocok dengan filter saat ini.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setSearch('');
                        setStatusFilter('Semua');
                        setRegionFilter('Semua');
                      }}
                      className="mt-2 text-xs font-semibold text-[#15803D] hover:underline"
                    >
                      Reset Filter Pencarian
                    </button>
                  </td>
                </tr>
              ) : (
                filteredOrders.map((order) => {
                  const totalQty = order.items.reduce((s, it) => s + it.qty, 0);
                  return (
                    <tr
                      key={order.id}
                      className="hover:bg-[#ECFDF3]/50 transition-colors align-top"
                    >
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="font-bold text-[#0F1F15] tabular-nums">
                          {order.soNumber}
                        </div>
                        <div className="text-xs text-[#475A4E] tabular-nums">
                          {order.doNumber}
                        </div>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-xs text-[#475A4E] tabular-nums">
                        <div>{formatTanggalID(order.date)}</div>
                        <div>Est: {formatTanggalID(order.dueDate)}</div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-semibold text-[#0F1F15]">{order.customerName}</div>
                        <div className="text-xs text-[#475A4E]">
                          {order.city} · {order.region}
                        </div>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-xs font-medium text-[#0F1F15]">
                        {order.salesman}
                      </td>
                      <td className="px-4 py-3 text-xs text-[#475A4E] max-w-[220px]">
                        <div className="font-medium text-[#0F1F15] truncate">
                          {order.items[0]?.productName}
                        </div>
                        <div>
                          Total {totalQty} unit ({order.items.length} SKU)
                          {order.discountPercent > 0 ? ` · Diskon ${order.discountPercent}%` : ''}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap font-bold text-[#0F1F15] tabular-nums">
                        {formatRupiah(order.total)}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <StatusBadge status={order.status} />
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          {/* Quick next-stage selector (non-return stages for Admin) */}
                          {order.status !== 'Retur / Batal' && (
                            <select
                              aria-label={`Ubah status ${order.soNumber}`}
                              value={order.status}
                              onChange={(e) => {
                                const next = e.target.value as OrderStatus;
                                if (next === 'Retur / Batal') return;
                                onUpdateStatus(order.id, next);
                              }}
                              className="rounded-lg border border-[#052E16]/20 bg-white px-2 py-1 text-xs font-medium text-[#0F1F15]"
                            >
                              <option value="Order Baru">Order Baru</option>
                              <option value="Diproses Gudang">Diproses Gudang</option>
                              <option value="Dalam Pengiriman">Dalam Pengiriman</option>
                              <option value="Terkirim / Lunas">Terkirim / Lunas</option>
                            </select>
                          )}

                          {/* Surat Jalan / Detail */}
                          <button
                            type="button"
                            onClick={() => setDetailOrder(order)}
                            title="Lihat Detail & Surat Jalan"
                            className="rounded-lg border border-[#052E16]/20 bg-white p-1.5 text-[#0F1F15] hover:bg-[#ECFDF3]"
                          >
                            <Printer className="w-3.5 h-3.5" />
                          </button>

                          {/* Retur Approval (Super Admin Only) */}
                          {order.status !== 'Retur / Batal' && (
                            <button
                              type="button"
                              disabled={!isSuperAdmin}
                              onClick={() => setReturnTargetOrder(order)}
                              title={
                                isSuperAdmin
                                  ? 'Setujui Retur / Batalkan SO'
                                  : 'Persetujuan Retur hanya untuk Super Admin'
                              }
                              className={`rounded-lg border p-1.5 transition-colors ${
                                isSuperAdmin
                                  ? 'border-[#DC2626]/30 bg-white text-[#DC2626] hover:bg-red-50'
                                  : 'border-[#052E16]/10 bg-gray-50 text-gray-400 cursor-not-allowed'
                              }`}
                            >
                              {isSuperAdmin ? (
                                <RotateCcw className="w-3.5 h-3.5" />
                              ) : (
                                <Lock className="w-3.5 h-3.5" />
                              )}
                            </button>
                          )}

                          {/* Delete (Super Admin Only) */}
                          {isSuperAdmin && (
                            <button
                              type="button"
                              onClick={() => onDeleteOrder(order.id)}
                              title="Hapus Sales Order"
                              className="rounded-lg border border-[#DC2626]/30 bg-white p-1.5 text-[#DC2626] hover:bg-red-50"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create SO Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#052E16]/55 p-4 overflow-y-auto">
          <div className="w-full max-w-2xl rounded-2xl border-2 border-[#052E16] bg-[#F7F9F7] p-6 shadow-2xl my-8">
            <div className="flex items-center justify-between border-b border-[#052E16]/10 pb-3">
              <h2 className="font-pixel text-2xl font-bold text-[#0F1F15]">
                Buat Sales Order Baru
              </h2>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="rounded-lg p-1 text-[#475A4E] hover:bg-[#ECFDF3]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitCreate} className="mt-4 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#0F1F15] mb-1">
                    Outlet Pelanggan
                  </label>
                  <select
                    value={selectedCustomerId}
                    onChange={(e) => setSelectedCustomerId(e.target.value)}
                    className="w-full rounded-xl border border-[#052E16]/20 bg-white px-3 py-2 text-sm text-[#0F1F15]"
                  >
                    {customers.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} — {c.city} ({c.region})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#0F1F15] mb-1">
                    Salesman Penanggung Jawab
                  </label>
                  <select
                    value={selectedSalesman}
                    onChange={(e) => setSelectedSalesman(e.target.value)}
                    className="w-full rounded-xl border border-[#052E16]/20 bg-white px-3 py-2 text-sm text-[#0F1F15]"
                  >
                    {SALESMEN_LIST.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Items List */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-semibold text-[#0F1F15]">
                    Daftar Item Produk
                  </label>
                  <button
                    type="button"
                    onClick={handleAddItemRow}
                    className="inline-flex items-center gap-1 text-xs font-bold text-[#15803D] hover:underline"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Tambah Baris SKU
                  </button>
                </div>
                <div className="space-y-2">
                  {formItems.map((row, idx) => (
                    <div
                      key={idx}
                      className="flex flex-wrap sm:flex-nowrap items-center gap-2 rounded-xl border border-[#052E16]/15 bg-white p-2.5"
                    >
                      <select
                        value={row.sku}
                        onChange={(e) => handleItemProductChange(idx, e.target.value)}
                        className="flex-1 min-w-[200px] rounded-lg border border-[#052E16]/15 px-2.5 py-1.5 text-xs font-medium text-[#0F1F15]"
                      >
                        {products.map((p) => (
                          <option key={p.sku} value={p.sku}>
                            {p.name} ({formatRupiah(p.price)})
                          </option>
                        ))}
                      </select>
                      <input
                        type="number"
                        min={1}
                        value={row.qty}
                        onChange={(e) => handleItemQtyChange(idx, parseInt(e.target.value, 10))}
                        className="w-20 rounded-lg border border-[#052E16]/15 px-2.5 py-1.5 text-xs font-semibold text-right tabular-nums"
                      />
                      <span className="text-xs font-bold text-[#15803D] tabular-nums min-w-[100px] text-right">
                        {formatRupiah(row.qty * row.unitPrice)}
                      </span>
                      {formItems.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveItemRow(idx)}
                          className="p-1 text-[#DC2626] hover:bg-red-50 rounded-md"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#0F1F15] mb-1">
                    Diskon (%) — Maksimal{' '}
                    {isSuperAdmin ? '50% (Super Admin)' : `${maxAdminDiscount}% (Batas Admin)`}
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={maxAllowedDiscount}
                    value={validDiscount}
                    onChange={(e) => setDiscountPercent(Number(e.target.value) || 0)}
                    className="w-full rounded-xl border border-[#052E16]/20 bg-white px-3 py-2 text-sm font-semibold tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#0F1F15] mb-1">
                    Status Awal
                  </label>
                  <select
                    value={orderStatus}
                    onChange={(e) => setOrderStatus(e.target.value as OrderStatus)}
                    className="w-full rounded-xl border border-[#052E16]/20 bg-white px-3 py-2 text-sm"
                  >
                    <option value="Order Baru">Order Baru</option>
                    <option value="Diproses Gudang">Diproses Gudang</option>
                    <option value="Dalam Pengiriman">Dalam Pengiriman</option>
                    <option value="Terkirim / Lunas">Terkirim / Lunas</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0F1F15] mb-1">
                  Catatan Pengiriman / Rute
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Contoh: Kirim pagi sebelum jam 11.00 WIB, hubungkan ke gudang belakang"
                  className="w-full rounded-xl border border-[#052E16]/20 bg-white px-3 py-2 text-sm"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#15803D]/30 bg-[#ECFDF3] p-3.5">
                <div className="text-xs text-[#052E16]">
                  <div>
                    Subtotal: <strong className="tabular-nums">{formatRupiah(formSubtotal)}</strong>
                  </div>
                  <div className="text-sm font-bold text-[#15803D] mt-0.5 tabular-nums">
                    Total Bersih: {formatRupiah(formTotal)}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowCreateModal(false)}
                    className="rounded-xl border border-[#052E16]/20 bg-white px-4 py-2 text-xs font-semibold text-[#475A4E]"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="rounded-xl bg-[#15803D] px-5 py-2 text-xs font-semibold text-white hover:bg-[#052E16]"
                  >
                    Simpan Sales Order
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Return Approval Modal (Super Admin Only) */}
      {returnTargetOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#052E16]/55 p-4">
          <div className="w-full max-w-md rounded-2xl border-2 border-[#DC2626] bg-white p-6 shadow-2xl">
            <h3 className="font-pixel text-xl font-bold text-[#0F1F15]">
              Persetujuan Retur / Batal Order
            </h3>
            <p className="mt-1 text-xs text-[#475A4E]">
              Anda akan mengubah status <strong>{returnTargetOrder.soNumber}</strong> (
              {returnTargetOrder.customerName}) menjadi <strong>Retur / Batal</strong>.
            </p>
            <form onSubmit={handleConfirmReturn} className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-semibold text-[#0F1F15] mb-1">
                  Alasan Retur / Pembatalan
                </label>
                <textarea
                  rows={3}
                  required
                  value={returnReason}
                  onChange={(e) => setReturnReason(e.target.value)}
                  placeholder="Contoh: Kemasan rusak saat transit atau kelebihan stok di outlet"
                  className="w-full rounded-xl border border-[#052E16]/20 px-3 py-2 text-sm"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setReturnTargetOrder(null)}
                  className="rounded-xl border border-[#052E16]/20 px-4 py-2 text-xs font-semibold text-[#475A4E]"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-[#DC2626] px-4 py-2 text-xs font-semibold text-white hover:bg-red-700"
                >
                  Setujui Retur / Batal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Detail & Surat Jalan Preview Modal (with Custom Kop) */}
      {detailOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#052E16]/55 p-4 overflow-y-auto">
          <div className="w-full max-w-2xl rounded-2xl border-2 border-[#052E16] bg-white p-6 shadow-2xl my-8">
            <div className="flex items-center justify-between border-b border-[#052E16]/10 pb-3 mb-4">
              <span className="text-xs font-bold text-[#15803D]">
                Pratinjau Dokumen Surat Jalan &amp; Faktur Order
              </span>
              <button
                type="button"
                onClick={() => setDetailOrder(null)}
                className="rounded-lg p-1 text-[#475A4E] hover:bg-[#ECFDF3]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Live Kop Header */}
            <div className="flex items-start gap-4 pb-3 border-b-2 border-[#052E16]">
              {kop.logoBase64 && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={kop.logoBase64}
                  alt="Logo Perusahaan"
                  className="w-16 h-16 object-contain border border-[#052E16]/15 rounded-lg p-1 shrink-0"
                />
              )}
              <div className="flex-1">
                <h3 className="text-lg font-bold text-[#052E16]">{kop.companyName}</h3>
                <p className="text-xs font-medium text-[#15803D]">{kop.tagline}</p>
                <p className="text-xs text-[#475A4E] mt-0.5">{kop.address}</p>
                <p className="text-[11px] text-[#475A4E]">
                  Telp/WA: {kop.phone} · Email: {kop.email}
                  {kop.npwp ? ` · NPWP: ${kop.npwp}` : ''}
                </p>
              </div>
            </div>
            <div className="h-[2px] bg-[#15803D] mt-0.5 mb-4" />

            <div className="grid grid-cols-2 gap-4 text-xs mb-4">
              <div>
                <p className="text-[#475A4E]">Kepada Outlet:</p>
                <p className="font-bold text-sm text-[#0F1F15]">{detailOrder.customerName}</p>
                <p className="text-[#475A4E]">
                  {detailOrder.city}, {detailOrder.region}
                </p>
              </div>
              <div className="text-right tabular-nums">
                <p>
                  No. SO: <strong className="text-[#0F1F15]">{detailOrder.soNumber}</strong>
                </p>
                <p>
                  Surat Jalan: <strong className="text-[#0F1F15]">{detailOrder.doNumber}</strong>
                </p>
                <p>Tanggal: {formatTanggalID(detailOrder.date)}</p>
                <p>Salesman: {detailOrder.salesman}</p>
              </div>
            </div>

            <table className="w-full text-xs border border-[#052E16]/20 mb-4">
              <thead className="bg-[#15803D] text-white">
                <tr>
                  <th className="p-2 text-left">SKU &amp; Nama Produk</th>
                  <th className="p-2 text-right">Qty</th>
                  <th className="p-2 text-right">Harga Satuan</th>
                  <th className="p-2 text-right">Jumlah</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#052E16]/10 tabular-nums">
                {detailOrder.items.map((it, idx) => (
                  <tr key={idx}>
                    <td className="p-2">
                      <span className="font-semibold text-[#0F1F15]">{it.productName}</span>
                      <span className="block text-[11px] text-[#475A4E]">{it.sku}</span>
                    </td>
                    <td className="p-2 text-right">
                      {it.qty} {it.unit}
                    </td>
                    <td className="p-2 text-right">{formatRupiah(it.unitPrice)}</td>
                    <td className="p-2 text-right font-semibold">
                      {formatRupiah(it.qty * it.unitPrice)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#052E16]/15 pt-3 text-xs">
              <div className="max-w-sm text-[#475A4E]">
                <strong>Catatan:</strong> {detailOrder.notes}
                {detailOrder.returnReason && (
                  <p className="text-[#DC2626] mt-1">
                    <strong>Alasan Retur:</strong> {detailOrder.returnReason}
                  </p>
                )}
              </div>
              <div className="text-right tabular-nums space-y-0.5">
                <div>Subtotal: {formatRupiah(detailOrder.subtotal)}</div>
                <div>Diskon ({detailOrder.discountPercent}%): -{formatRupiah(detailOrder.subtotal - detailOrder.total)}</div>
                <div className="text-base font-bold text-[#15803D]">
                  Total: {formatRupiah(detailOrder.total)}
                </div>
              </div>
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#15803D] px-4 py-2 text-xs font-semibold text-[#15803D] hover:bg-[#ECFDF3]"
              >
                <Printer className="w-4 h-4" />
                Cetak Halaman
              </button>
              <button
                type="button"
                onClick={() => setDetailOrder(null)}
                className="rounded-xl bg-[#15803D] px-4 py-2 text-xs font-semibold text-white hover:bg-[#052E16]"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
