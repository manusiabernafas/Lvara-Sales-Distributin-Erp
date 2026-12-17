'use client';

import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Plus,
  RotateCcw,
  Save,
  Search,
  ShieldAlert,
  ShieldCheck,
  UserPlus,
} from 'lucide-react';
import { formatRupiah } from '@/lib/format';
import { REGIONS } from '@/lib/seed-data';
import type {
  AuditLogEntry,
  RegionName,
  TargetConfig,
  UserAccount,
  UserRole,
} from '@/types/erp';

interface SuperAdminViewProps {
  currentUser: UserAccount;
  users: UserAccount[];
  targets: TargetConfig;
  auditLogs: AuditLogEntry[];
  onSaveTargets: (nextTargets: TargetConfig) => void;
  onAddUser: (user: Omit<UserAccount, 'id'>) => void;
  onToggleUserActive: (userId: string) => void;
  onChangeUserRole: (userId: string, role: UserRole) => void;
  onResetDemoData: () => void;
  onSwitchToSuperAdmin: () => void;
}

export default function SuperAdminView({
  currentUser,
  users,
  targets,
  auditLogs,
  onSaveTargets,
  onAddUser,
  onToggleUserActive,
  onChangeUserRole,
  onResetDemoData,
  onSwitchToSuperAdmin,
}: SuperAdminViewProps) {
  const [draftTargets, setDraftTargets] = useState<TargetConfig | null>(null);
  const [savedTargetMsg, setSavedTargetMsg] = useState('');

  // Add User Form
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPin, setNewPin] = useState('3333');
  const [newRole, setNewRole] = useState<UserRole>('admin');
  const [newArea, setNewArea] = useState('Jawa Timur');

  // Audit Log search
  const [auditQuery, setAuditQuery] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);

  const targetForm = draftTargets ?? targets;

  const filteredLogs = useMemo(() => {
    const q = auditQuery.trim().toLowerCase();
    if (!q) return auditLogs;
    return auditLogs.filter(
      (a) =>
        a.actorName.toLowerCase().includes(q) ||
        a.action.toLowerCase().includes(q) ||
        a.target.toLowerCase().includes(q) ||
        a.detail.toLowerCase().includes(q),
    );
  }, [auditLogs, auditQuery]);

  if (currentUser.role !== 'super_admin') {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <div className="rounded-2xl border-2 border-[#052E16] bg-white p-8 space-y-4">
          <div className="mx-auto w-12 h-12 rounded-xl bg-[#ECFDF3] border border-[#15803D]/30 flex items-center justify-center">
            <ShieldAlert className="w-6 h-6 text-[#15803D]" />
          </div>
          <h1 className="font-pixel text-2xl font-bold text-[#0F1F15]">
            Akses Khusus Super Admin
          </h1>
          <p className="text-sm text-[#475A4E]">
            Pengaturan target penjualan, manajemen akun pengguna, Audit Log, dan Reset Data Demo
            hanya tersedia untuk role <strong>Super Admin</strong>.
          </p>
          <button
            type="button"
            onClick={onSwitchToSuperAdmin}
            className="inline-flex items-center gap-2 rounded-xl bg-[#15803D] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#052E16]"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Beralih ke Super Admin (Demo)</span>
          </button>
        </div>
      </div>
    );
  }

  const handleSaveTargets = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveTargets(targetForm);
    setDraftTargets(null);
    setSavedTargetMsg('Target penjualan & batas diskon Admin berhasil diperbarui.');
    setTimeout(() => setSavedTargetMsg(''), 4000);
  };

  const handleCreateUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newEmail.trim()) return;
    onAddUser({
      name: newName.trim(),
      email: newEmail.trim().toLowerCase(),
      pin: newPin.trim() || '1111',
      role: newRole,
      area: newArea.trim() || 'Nasional',
      active: true,
    });
    setNewName('');
    setNewEmail('');
    setNewPin('3333');
  };

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-8 md:px-6 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-pixel text-3xl font-bold text-[#0F1F15]">
            Pengaturan Target, Akun &amp; Audit Log
          </h1>
          <p className="mt-1 text-sm text-[#475A4E]">
            Kontrol penuh Super Admin untuk target omzet, otoritas diskon, manajemen pengguna, dan
            riwayat perubahan sistem.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setConfirmReset(true)}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#DC2626]/40 bg-red-50 px-4 py-2 text-xs font-semibold text-[#DC2626] hover:bg-[#DC2626] hover:text-white transition-colors self-start md:self-auto"
        >
          <RotateCcw className="w-4 h-4" />
          <span>Reset Data Demo</span>
        </button>
      </div>

      {savedTargetMsg && (
        <div className="rounded-xl border border-[#15803D]/35 bg-[#ECFDF3] p-4 flex items-center gap-2 text-sm font-medium text-[#052E16]">
          <CheckCircle2 className="w-5 h-5 text-[#15803D]" />
          <span>{savedTargetMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Target & Discount Policy */}
        <form
          onSubmit={handleSaveTargets}
          className="lg:col-span-5 rounded-2xl border border-[#052E16]/15 bg-white p-5 space-y-4"
        >
          <h2 className="font-pixel text-xl font-bold text-[#0F1F15] border-b border-[#052E16]/10 pb-2.5">
            Target Penjualan &amp; Batas Diskon
          </h2>

          <div>
            <label className="block text-xs font-semibold text-[#0F1F15] mb-1">
              Target Omzet Bulanan Nasional (Rp)
            </label>
            <input
              type="number"
              min={10000000}
              step={5000000}
              value={targetForm.monthlyTarget}
              onChange={(e) =>
                setDraftTargets({ ...targetForm, monthlyTarget: Number(e.target.value) || 0 })
              }
              className="w-full rounded-xl border border-[#052E16]/20 px-3 py-2 text-sm font-bold tabular-nums"
            />
            <p className="mt-1 text-[11px] text-[#475A4E] tabular-nums">
              Terformat: {formatRupiah(targetForm.monthlyTarget)}
            </p>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#0F1F15] mb-1">
              Batas Maksimal Diskon Admin (%)
            </label>
            <input
              type="number"
              min={0}
              max={30}
              value={targetForm.maxAdminDiscountPercent}
              onChange={(e) =>
                setDraftTargets({
                  ...targetForm,
                  maxAdminDiscountPercent: Math.min(30, Math.max(0, Number(e.target.value) || 0)),
                })
              }
              className="w-full rounded-xl border border-[#052E16]/20 px-3 py-2 text-sm font-bold tabular-nums"
            />
          </div>

          <div className="space-y-2 pt-2 border-t border-[#052E16]/10">
            <p className="text-xs font-bold text-[#052E16]">Target per Wilayah (Rp)</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {REGIONS.map((reg: RegionName) => (
                <div key={reg}>
                  <label className="block text-[11px] font-medium text-[#475A4E] mb-0.5">
                    {reg}
                  </label>
                  <input
                    type="number"
                    min={5000000}
                    step={5000000}
                    value={targetForm.regionTargets[reg]}
                    onChange={(e) =>
                      setDraftTargets({
                        ...targetForm,
                        regionTargets: {
                          ...targetForm.regionTargets,
                          [reg]: Number(e.target.value) || 0,
                        },
                      })
                    }
                    className="w-full rounded-lg border border-[#052E16]/20 px-2.5 py-1.5 text-xs font-semibold tabular-nums"
                  />
                </div>
              ))}
            </div>
          </div>

          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#15803D] py-2.5 text-xs font-semibold text-white hover:bg-[#052E16]"
          >
            <Save className="w-4 h-4" />
            <span>Simpan Target &amp; Kebijakan</span>
          </button>
        </form>

        {/* User Management */}
        <div className="lg:col-span-7 rounded-2xl border border-[#052E16]/15 bg-white p-5 space-y-4">
          <h2 className="font-pixel text-xl font-bold text-[#0F1F15] border-b border-[#052E16]/10 pb-2.5">
            Manajemen Akun Admin &amp; Super Admin
          </h2>

          <div className="overflow-x-auto">
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="bg-[#ECFDF3] text-[#052E16] text-left font-semibold">
                  <th className="p-2.5">Nama &amp; Email</th>
                  <th className="p-2.5">Area</th>
                  <th className="p-2.5">PIN</th>
                  <th className="p-2.5">Role</th>
                  <th className="p-2.5 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#052E16]/10">
                {users.map((u) => (
                  <tr key={u.id}>
                    <td className="p-2.5">
                      <div className="font-bold text-[#0F1F15]">{u.name}</div>
                      <div className="text-[11px] text-[#475A4E] font-mono">{u.email}</div>
                    </td>
                    <td className="p-2.5 text-[#475A4E]">{u.area}</td>
                    <td className="p-2.5 font-mono text-[#0F1F15]">{u.pin}</td>
                    <td className="p-2.5">
                      <select
                        value={u.role}
                        disabled={u.id === currentUser.id}
                        onChange={(e) => onChangeUserRole(u.id, e.target.value as UserRole)}
                        className="rounded-lg border border-[#052E16]/20 bg-white px-2 py-1 text-xs font-semibold disabled:opacity-60"
                      >
                        <option value="admin">Admin</option>
                        <option value="super_admin">Super Admin</option>
                      </select>
                    </td>
                    <td className="p-2.5 text-right">
                      <button
                        type="button"
                        disabled={u.id === currentUser.id}
                        onClick={() => onToggleUserActive(u.id)}
                        className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold border disabled:opacity-50 ${
                          u.active
                            ? 'border-[#15803D]/30 bg-[#ECFDF3] text-[#15803D]'
                            : 'border-[#DC2626]/30 bg-red-50 text-[#DC2626]'
                        }`}
                      >
                        {u.active ? 'Aktif' : 'Nonaktif'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Add New User Form */}
          <form
            onSubmit={handleCreateUser}
            className="rounded-xl border border-[#052E16]/15 bg-[#F7F9F7] p-3.5 space-y-2.5"
          >
            <p className="text-xs font-bold text-[#052E16] flex items-center gap-1.5">
              <UserPlus className="w-4 h-4 text-[#15803D]" />
              <span>Tambah Akun Pengguna Baru</span>
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-5 gap-2">
              <input
                type="text"
                required
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Nama lengkap"
                className="sm:col-span-2 rounded-lg border border-[#052E16]/20 bg-white px-2.5 py-1.5 text-xs"
              />
              <input
                type="email"
                required
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                placeholder="email@lvarasnd.id"
                className="sm:col-span-2 rounded-lg border border-[#052E16]/20 bg-white px-2.5 py-1.5 text-xs"
              />
              <input
                type="text"
                required
                maxLength={6}
                value={newPin}
                onChange={(e) => setNewPin(e.target.value)}
                placeholder="PIN"
                className="rounded-lg border border-[#052E16]/20 bg-white px-2.5 py-1.5 text-xs font-mono"
              />
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={newRole}
                onChange={(e) => setNewRole(e.target.value as UserRole)}
                className="rounded-lg border border-[#052E16]/20 bg-white px-2.5 py-1.5 text-xs font-medium"
              >
                <option value="admin">Admin S&amp;D</option>
                <option value="super_admin">Super Admin</option>
              </select>
              <input
                type="text"
                value={newArea}
                onChange={(e) => setNewArea(e.target.value)}
                placeholder="Area tugas"
                className="flex-1 min-w-[140px] rounded-lg border border-[#052E16]/20 bg-white px-2.5 py-1.5 text-xs"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1 rounded-lg bg-[#15803D] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#052E16]"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Tambah User</span>
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Audit Log */}
      <div className="rounded-2xl border border-[#052E16]/15 bg-white p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-pixel text-xl font-bold text-[#0F1F15]">
              Audit Log Aktivitas Sistem
            </h2>
            <p className="text-xs text-[#475A4E]">
              Jejak riwayat seluruh pembuatan order, perubahan status, retur, dan pembaruan kop
              surat.
            </p>
          </div>
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-[#475A4E] absolute left-3 top-2.5" />
            <input
              type="text"
              value={auditQuery}
              onChange={(e) => setAuditQuery(e.target.value)}
              placeholder="Cari aktor, aksi, atau target..."
              className="w-full rounded-xl border border-[#052E16]/20 bg-[#F7F9F7] pl-9 pr-3 py-1.5 text-xs focus:border-[#15803D] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <div className="overflow-x-auto max-h-96 overflow-y-auto">
          <table className="w-full text-xs border-collapse">
            <thead>
              <tr className="bg-[#052E16] text-white text-left font-semibold sticky top-0">
                <th className="p-2.5 whitespace-nowrap">Waktu</th>
                <th className="p-2.5 whitespace-nowrap">Aktor</th>
                <th className="p-2.5 whitespace-nowrap">Role</th>
                <th className="p-2.5 whitespace-nowrap">Aksi</th>
                <th className="p-2.5 whitespace-nowrap">Target</th>
                <th className="p-2.5">Detail</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#052E16]/10 tabular-nums">
              {filteredLogs.map((log) => (
                <tr key={log.id} className="hover:bg-[#F7F9F7]">
                  <td className="p-2.5 whitespace-nowrap font-mono text-[#475A4E]">
                    {log.timestamp}
                  </td>
                  <td className="p-2.5 whitespace-nowrap font-semibold text-[#0F1F15]">
                    {log.actorName}
                  </td>
                  <td className="p-2.5 whitespace-nowrap">
                    <span
                      className={`font-bold ${
                        log.actorRole === 'super_admin' ? 'text-[#052E16]' : 'text-[#15803D]'
                      }`}
                    >
                      {log.actorRole === 'super_admin' ? 'SUPER ADMIN' : 'ADMIN'}
                    </span>
                  </td>
                  <td className="p-2.5 whitespace-nowrap font-semibold text-[#0F1F15]">
                    {log.action}
                  </td>
                  <td className="p-2.5 whitespace-nowrap font-mono text-[#15803D]">
                    {log.target}
                  </td>
                  <td className="p-2.5 text-[#475A4E]">{log.detail}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Confirm Reset Modal */}
      {confirmReset && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#052E16]/55 p-4">
          <div className="w-full max-w-md rounded-2xl border-2 border-[#DC2626] bg-white p-6 shadow-2xl space-y-4">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-red-50 p-2.5 text-[#DC2626]">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-pixel text-xl font-bold text-[#0F1F15]">
                  Konfirmasi Reset Data Demo
                </h3>
                <p className="text-xs text-[#475A4E]">
                  Semua perubahan di localStorage akan dikembalikan ke data awal LvaraS&amp;D.
                </p>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="rounded-xl border border-[#052E16]/20 px-4 py-2 text-xs font-semibold text-[#475A4E]"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => {
                  onResetDemoData();
                  setConfirmReset(false);
                }}
                className="rounded-xl bg-[#DC2626] px-4 py-2 text-xs font-semibold text-white hover:bg-red-700"
              >
                Ya, Reset Sekarang
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
