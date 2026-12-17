'use client';

import React, { useMemo, useState } from 'react';
import {
  Building2,
  History,
  MapPin,
  Phone,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { formatRupiah, formatTanggalID } from '@/lib/format';
import { REGIONS } from '@/lib/seed-data';
import type { CustomerOutlet, RegionName, SalesOrder, UserAccount } from '@/types/erp';

interface OutletsViewProps {
  customers: CustomerOutlet[];
  orders: SalesOrder[];
  currentUser: UserAccount;
  onAddCustomer: (customer: Omit<CustomerOutlet, 'id' | 'code'>) => void;
  onDeleteCustomer: (id: string) => void;
}

export default function OutletsView({
  customers,
  orders,
  currentUser,
  onAddCustomer,
  onDeleteCustomer,
}: OutletsViewProps) {
  const [search, setSearch] = useState('');
  const [regionFilter, setRegionFilter] = useState<'Semua' | RegionName>('Semua');
  const [showAddModal, setShowAddModal] = useState(false);
  const [historyCustomer, setHistoryCustomer] = useState<CustomerOutlet | null>(null);

  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [region, setRegion] = useState<RegionName>('Jawa Timur');
  const [phone, setPhone] = useState('');
  const [picName, setPicName] = useState('');
  const [creditLimit, setCreditLimit] = useState(75000000);

  const isSuperAdmin = currentUser.role === 'super_admin';

  const orderTotalsByCustomer = useMemo(() => {
    const map = new Map<string, { count: number; total: number }>();
    for (const o of orders) {
      if (o.status === 'Retur / Batal') continue;
      const key = o.customerName.toLowerCase();
      const prev = map.get(key) ?? { count: 0, total: 0 };
      prev.count += 1;
      prev.total += o.total;
      map.set(key, prev);
    }
    return map;
  }, [orders]);

  const filteredCustomers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return customers.filter((c) => {
      if (regionFilter !== 'Semua' && c.region !== regionFilter) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.code.toLowerCase().includes(q) ||
        c.city.toLowerCase().includes(q) ||
        c.picName.toLowerCase().includes(q)
      );
    });
  }, [customers, search, regionFilter]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !city.trim()) return;
    onAddCustomer({
      name: name.trim(),
      address: address.trim() || `Area distribusi ${city.trim()}`,
      city: city.trim(),
      region,
      phone: phone.trim() || '-',
      picName: picName.trim() || 'Pemilik Toko',
      creditLimit: Math.max(1000000, creditLimit),
      active: true,
    });
    setShowAddModal(false);
    setName('');
    setAddress('');
    setCity('');
    setPhone('');
    setPicName('');
    setCreditLimit(75000000);
  };

  const historyOrders = useMemo(() => {
    if (!historyCustomer) return [];
    return orders.filter(
      (o) =>
        o.customerId === historyCustomer.id ||
        o.customerName.toLowerCase() === historyCustomer.name.toLowerCase(),
    );
  }, [historyCustomer, orders]);

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-8 md:px-6 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-pixel text-3xl font-bold text-[#0F1F15]">
            Database Outlet &amp; Pelanggan
          </h1>
          <p className="mt-1 text-sm text-[#475A4E]">
            Kelola mitra toko &amp; distributor, batas kredit, kontak PIC, serta riwayat transaksi
            tiap outlet.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAddModal(true)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#15803D] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#052E16] transition-colors self-start md:self-auto whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Outlet</span>
        </button>
      </div>

      {/* Filter Bar */}
      <div className="rounded-2xl border border-[#052E16]/15 bg-white p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#475A4E] absolute left-3.5 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari kode outlet, nama toko, kota, atau nama PIC..."
            className="w-full rounded-xl border border-[#052E16]/20 bg-[#F7F9F7] pl-10 pr-4 py-2 text-sm text-[#0F1F15] focus:border-[#15803D] focus:bg-white focus:outline-none"
          />
        </div>
        <select
          value={regionFilter}
          onChange={(e) => setRegionFilter(e.target.value as 'Semua' | RegionName)}
          className="rounded-xl border border-[#052E16]/20 bg-[#F7F9F7] px-3.5 py-2 text-sm font-medium text-[#0F1F15]"
        >
          <option value="Semua">Semua Wilayah</option>
          {REGIONS.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </select>
      </div>

      {/* Outlets Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredCustomers.map((outlet) => {
          const stats = orderTotalsByCustomer.get(outlet.name.toLowerCase()) ?? {
            count: 0,
            total: 0,
          };
          const creditRatio = Math.min(100, Math.round((stats.total / outlet.creditLimit) * 100));

          return (
            <div
              key={outlet.id}
              className="rounded-2xl border border-[#052E16]/15 bg-white p-5 flex flex-col justify-between gap-4 hover:border-[#15803D]/50 transition-colors"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[11px] font-mono font-semibold text-[#15803D]">
                      {outlet.code} · {outlet.region}
                    </span>
                    <h2 className="mt-0.5 text-base font-bold text-[#0F1F15] flex items-center gap-1.5">
                      <Building2 className="w-4 h-4 text-[#15803D] shrink-0" />
                      <span>{outlet.name}</span>
                    </h2>
                  </div>
                  {isSuperAdmin && (
                    <button
                      type="button"
                      onClick={() => onDeleteCustomer(outlet.id)}
                      title="Hapus Outlet (Khusus Super Admin)"
                      className="rounded-lg p-1.5 text-[#DC2626] hover:bg-red-50"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>

                <div className="mt-3 space-y-1.5 text-xs text-[#475A4E]">
                  <p className="flex items-start gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#15803D] mt-0.5 shrink-0" />
                    <span>
                      {outlet.address}, {outlet.city}
                    </span>
                  </p>
                  <p className="flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-[#15803D] shrink-0" />
                    <span>
                      {outlet.picName} · {outlet.phone}
                    </span>
                  </p>
                </div>
              </div>

              <div className="space-y-3 border-t border-[#052E16]/10 pt-3">
                <div className="flex items-center justify-between text-xs tabular-nums">
                  <span className="text-[#475A4E]">Akumulasi Order ({stats.count}x)</span>
                  <strong className="text-[#0F1F15]">{formatRupiah(stats.total)}</strong>
                </div>

                <div>
                  <div className="flex items-center justify-between text-[11px] text-[#475A4E] tabular-nums mb-1">
                    <span>Pemakaian Plafon Kredit</span>
                    <span>
                      {creditRatio}% dari {formatRupiah(outlet.creditLimit)}
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-[#ECFDF3] overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        creditRatio > 85 ? 'bg-[#D97706]' : 'bg-[#15803D]'
                      }`}
                      style={{ width: `${creditRatio}%` }}
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setHistoryCustomer(outlet)}
                  className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#15803D]/30 bg-[#ECFDF3] py-2 text-xs font-semibold text-[#052E16] hover:bg-[#15803D] hover:text-white transition-colors"
                >
                  <History className="w-3.5 h-3.5" />
                  <span>Riwayat Order Outlet</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add Outlet Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#052E16]/55 p-4">
          <div className="w-full max-w-lg rounded-2xl border-2 border-[#052E16] bg-[#F7F9F7] p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#052E16]/10 pb-3">
              <h2 className="font-pixel text-2xl font-bold text-[#0F1F15]">
                Tambah Outlet Pelanggan
              </h2>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="rounded-lg p-1 text-[#475A4E] hover:bg-[#ECFDF3]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-semibold text-[#0F1F15] mb-1">
                  Nama Toko / Distributor
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Contoh: Toko Sinar Abadi"
                  className="w-full rounded-xl border border-[#052E16]/20 bg-white px-3 py-2 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#0F1F15] mb-1">Kota</label>
                  <input
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Contoh: Malang"
                    className="w-full rounded-xl border border-[#052E16]/20 bg-white px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#0F1F15] mb-1">Wilayah</label>
                  <select
                    value={region}
                    onChange={(e) => setRegion(e.target.value as RegionName)}
                    className="w-full rounded-xl border border-[#052E16]/20 bg-white px-3 py-2 text-sm"
                  >
                    {REGIONS.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0F1F15] mb-1">
                  Alamat Lengkap
                </label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Jl. Raya utama..."
                  className="w-full rounded-xl border border-[#052E16]/20 bg-white px-3 py-2 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#0F1F15] mb-1">
                    Nama PIC
                  </label>
                  <input
                    type="text"
                    value={picName}
                    onChange={(e) => setPicName(e.target.value)}
                    placeholder="Nama pemilik"
                    className="w-full rounded-xl border border-[#052E16]/20 bg-white px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#0F1F15] mb-1">
                    Telepon / WA
                  </label>
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="0812-xxxx-xxxx"
                    className="w-full rounded-xl border border-[#052E16]/20 bg-white px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#0F1F15] mb-1">
                    Batas Kredit (Rp)
                  </label>
                  <input
                    type="number"
                    min={1000000}
                    step={5000000}
                    value={creditLimit}
                    onChange={(e) => setCreditLimit(Number(e.target.value) || 1000000)}
                    className="w-full rounded-xl border border-[#052E16]/20 bg-white px-3 py-2 text-sm tabular-nums"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="rounded-xl border border-[#052E16]/20 bg-white px-4 py-2 text-xs font-semibold text-[#475A4E]"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-[#15803D] px-5 py-2 text-xs font-semibold text-white hover:bg-[#052E16]"
                >
                  Simpan Outlet
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Order History Modal */}
      {historyCustomer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#052E16]/55 p-4">
          <div className="w-full max-w-xl rounded-2xl border-2 border-[#052E16] bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#052E16]/10 pb-3">
              <div>
                <h3 className="font-pixel text-xl font-bold text-[#0F1F15]">
                  Riwayat Order: {historyCustomer.name}
                </h3>
                <p className="text-xs text-[#475A4E]">
                  {historyCustomer.city} · {historyCustomer.region}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setHistoryCustomer(null)}
                className="rounded-lg p-1 text-[#475A4E] hover:bg-[#ECFDF3]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mt-4 max-h-80 overflow-y-auto space-y-2">
              {historyOrders.length === 0 ? (
                <p className="py-8 text-center text-sm text-[#475A4E]">
                  Belum ada riwayat Sales Order untuk outlet ini.
                </p>
              ) : (
                historyOrders.map((ord) => (
                  <div
                    key={ord.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-[#052E16]/10 bg-[#F7F9F7] px-3.5 py-2.5 text-xs"
                  >
                    <div>
                      <p className="font-bold text-[#0F1F15] tabular-nums">
                        {ord.soNumber} · {formatTanggalID(ord.date)}
                      </p>
                      <p className="text-[#475A4E]">
                        {ord.items.map((i) => `${i.productName} (${i.qty})`).join(', ')}
                      </p>
                    </div>
                    <div className="text-right tabular-nums shrink-0">
                      <p className="font-bold text-[#15803D]">{formatRupiah(ord.total)}</p>
                      <p className="text-[11px] font-semibold text-[#475A4E]">{ord.status}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
