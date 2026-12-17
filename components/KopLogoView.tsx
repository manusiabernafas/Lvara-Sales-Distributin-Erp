'use client';

import React, { useRef, useState } from 'react';
import {
  CheckCircle2,
  FileSpreadsheet,
  FileText,
  ImagePlus,
  Lock,
  RotateCcw,
  Save,
  Trash2,
} from 'lucide-react';
import type { KopSuratConfig, UserAccount } from '@/types/erp';

interface KopLogoViewProps {
  kop: KopSuratConfig;
  currentUser: UserAccount;
  onSaveKop: (nextKop: KopSuratConfig) => void;
  onResetKop: () => void;
  onExportExcel: () => void;
  onExportPDF: () => void;
}

export default function KopLogoView({
  kop,
  currentUser,
  onSaveKop,
  onResetKop,
  onExportExcel,
  onExportPDF,
}: KopLogoViewProps) {
  const [draftForm, setDraftForm] = useState<KopSuratConfig | null>(null);
  const [savedMsg, setSavedMsg] = useState('');
  const [uploadError, setUploadError] = useState('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const form = draftForm ?? kop;
  const updateForm = (updater: KopSuratConfig | ((prev: KopSuratConfig) => KopSuratConfig)) => {
    setDraftForm((prev) => {
      const base = prev ?? kop;
      return typeof updater === 'function' ? updater(base) : updater;
    });
  };

  const isSuperAdmin = currentUser.role === 'super_admin';
  const todayFormatted = new Date().toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!isSuperAdmin) return;
    setUploadError('');
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setUploadError('Mohon unggah file gambar (PNG, JPG, WEBP, atau SVG).');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!dataUrl) return;

      // Normalize / resize to PNG max 360px so jsPDF & localStorage stay lightweight
      const img = new window.Image();
      img.onload = () => {
        const maxDim = 360;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, w, h);
          const pngBase64 = canvas.toDataURL('image/png');
          updateForm((prev) => ({ ...prev, logoBase64: pngBase64 }));
        } else {
          updateForm((prev) => ({ ...prev, logoBase64: dataUrl }));
        }
      };
      img.onerror = () => {
        updateForm((prev) => ({ ...prev, logoBase64: dataUrl }));
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSuperAdmin) return;
    onSaveKop(form);
    setDraftForm(null);
    setSavedMsg('Pengaturan Kop & Logo Laporan berhasil disimpan dan aktif untuk semua export.');
    setTimeout(() => setSavedMsg(''), 4000);
  };

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-8 md:px-6 space-y-6">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-pixel text-3xl font-bold text-[#0F1F15]">
            Custom Kop &amp; Logo Laporan
          </h1>
          <p className="mt-1 text-sm text-[#475A4E]">
            Atur identitas kop surat, logo perusahaan, NPWP, serta blok tanda tangan untuk ekspor
            PDF dan Excel.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onExportExcel}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#15803D] bg-white px-3.5 py-2 text-xs font-semibold text-[#15803D] hover:bg-[#ECFDF3]"
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>Uji Export Excel</span>
          </button>
          <button
            type="button"
            onClick={onExportPDF}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#15803D] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#052E16]"
          >
            <FileText className="w-4 h-4" />
            <span>Uji Export PDF</span>
          </button>
        </div>
      </div>

      {/* Role Banner */}
      {!isSuperAdmin && (
        <div className="rounded-xl border border-[#D97706]/40 bg-amber-50 p-4 flex items-center gap-3 text-xs sm:text-sm text-[#0F1F15]">
          <Lock className="w-5 h-5 text-[#D97706] shrink-0" />
          <span>
            <strong>Mode Pratinjau (Read-Only):</strong> Anda masuk sebagai <strong>Admin</strong>.
            Pengubahan Kop &amp; Logo hanya dapat dilakukan oleh <strong>Super Admin</strong>, namun
            seluruh file Excel &amp; PDF yang Anda unduh otomatis memakai kop surat di bawah ini.
          </span>
        </div>
      )}

      {savedMsg && (
        <div className="rounded-xl border border-[#15803D]/35 bg-[#ECFDF3] p-4 flex items-center gap-2.5 text-sm font-medium text-[#052E16]">
          <CheckCircle2 className="w-5 h-5 text-[#15803D] shrink-0" />
          <span>{savedMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Form Configuration */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-6 rounded-2xl border border-[#052E16]/15 bg-white p-5 space-y-4"
        >
          <h2 className="font-pixel text-xl font-bold text-[#0F1F15] border-b border-[#052E16]/10 pb-2.5">
            Konfigurasi Identitas Kop &amp; Tanda Tangan
          </h2>

          {/* Logo Uploader */}
          <div className="rounded-xl border border-[#052E16]/15 bg-[#F7F9F7] p-4">
            <label className="block text-xs font-semibold text-[#0F1F15] mb-2">
              Logo Perusahaan (Disimpan Offline sebagai Base64)
            </label>
            <div className="flex flex-wrap items-center gap-4">
              <div className="w-20 h-20 rounded-xl border border-[#052E16]/20 bg-white flex items-center justify-center overflow-hidden shrink-0">
                {form.logoBase64 ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={form.logoBase64}
                    alt="Preview logo"
                    className="w-full h-full object-contain p-1"
                  />
                ) : (
                  <span className="text-[11px] text-[#475A4E] text-center px-2">
                    Belum ada logo
                  </span>
                )}
              </div>

              <div className="flex-1 space-y-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  disabled={!isSuperAdmin}
                  onChange={handleLogoUpload}
                  className="hidden"
                />
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={!isSuperAdmin}
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#15803D] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#052E16] disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <ImagePlus className="w-3.5 h-3.5" />
                    <span>{form.logoBase64 ? 'Ganti Logo' : 'Unggah Logo'}</span>
                  </button>
                  {form.logoBase64 && (
                    <button
                      type="button"
                      disabled={!isSuperAdmin}
                      onClick={() => updateForm((prev) => ({ ...prev, logoBase64: '' }))}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#DC2626]/30 bg-white px-3 py-1.5 text-xs font-semibold text-[#DC2626] hover:bg-red-50 disabled:opacity-50"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Hapus Logo</span>
                    </button>
                  )}
                </div>
                <p className="text-[11px] text-[#475A4E]">
                  Format PNG/JPG/SVG disarankan rasio persegi atau horizontal.
                </p>
                {uploadError && <p className="text-xs text-[#DC2626] font-medium">{uploadError}</p>}
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-[#0F1F15] mb-1">
                Nama Perusahaan / Distributor
              </label>
              <input
                type="text"
                required
                disabled={!isSuperAdmin}
                value={form.companyName}
                onChange={(e) => updateForm({ ...form, companyName: e.target.value })}
                className="w-full rounded-xl border border-[#052E16]/20 bg-white px-3 py-2 text-sm disabled:bg-gray-50 disabled:text-[#475A4E]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0F1F15] mb-1">
                Bidang Usaha / Tagline
              </label>
              <input
                type="text"
                disabled={!isSuperAdmin}
                value={form.tagline}
                onChange={(e) => updateForm({ ...form, tagline: e.target.value })}
                className="w-full rounded-xl border border-[#052E16]/20 bg-white px-3 py-2 text-sm disabled:bg-gray-50 disabled:text-[#475A4E]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0F1F15] mb-1">
                Alamat Lengkap Kantor / Gudang Pusat
              </label>
              <textarea
                rows={2}
                required
                disabled={!isSuperAdmin}
                value={form.address}
                onChange={(e) => updateForm({ ...form, address: e.target.value })}
                className="w-full rounded-xl border border-[#052E16]/20 bg-white px-3 py-2 text-sm disabled:bg-gray-50 disabled:text-[#475A4E]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#0F1F15] mb-1">
                  Telepon / WhatsApp
                </label>
                <input
                  type="text"
                  disabled={!isSuperAdmin}
                  value={form.phone}
                  onChange={(e) => updateForm({ ...form, phone: e.target.value })}
                  className="w-full rounded-xl border border-[#052E16]/20 bg-white px-3 py-2 text-sm disabled:bg-gray-50 disabled:text-[#475A4E]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0F1F15] mb-1">
                  Email Resmi
                </label>
                <input
                  type="email"
                  disabled={!isSuperAdmin}
                  value={form.email}
                  onChange={(e) => updateForm({ ...form, email: e.target.value })}
                  className="w-full rounded-xl border border-[#052E16]/20 bg-white px-3 py-2 text-sm disabled:bg-gray-50 disabled:text-[#475A4E]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#0F1F15] mb-1">Website</label>
                <input
                  type="text"
                  disabled={!isSuperAdmin}
                  value={form.website}
                  onChange={(e) => updateForm({ ...form, website: e.target.value })}
                  className="w-full rounded-xl border border-[#052E16]/20 bg-white px-3 py-2 text-sm disabled:bg-gray-50 disabled:text-[#475A4E]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0F1F15] mb-1">
                  NPWP (Opsional)
                </label>
                <input
                  type="text"
                  disabled={!isSuperAdmin}
                  value={form.npwp}
                  onChange={(e) => updateForm({ ...form, npwp: e.target.value })}
                  placeholder="00.000.000.0-000.000"
                  className="w-full rounded-xl border border-[#052E16]/20 bg-white px-3 py-2 text-sm disabled:bg-gray-50 disabled:text-[#475A4E]"
                />
              </div>
            </div>

            <div className="border-t border-[#052E16]/10 pt-3">
              <p className="text-xs font-bold text-[#052E16] mb-2">
                Pengaturan Tanda Tangan Bawah PDF
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#0F1F15] mb-1">
                    Kota Terbit
                  </label>
                  <input
                    type="text"
                    disabled={!isSuperAdmin}
                    value={form.cityIssued}
                    onChange={(e) => updateForm({ ...form, cityIssued: e.target.value })}
                    className="w-full rounded-xl border border-[#052E16]/20 bg-white px-3 py-2 text-sm disabled:bg-gray-50 disabled:text-[#475A4E]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#0F1F15] mb-1">
                    Jabatan
                  </label>
                  <input
                    type="text"
                    disabled={!isSuperAdmin}
                    value={form.signatoryRole}
                    onChange={(e) => updateForm({ ...form, signatoryRole: e.target.value })}
                    className="w-full rounded-xl border border-[#052E16]/20 bg-white px-3 py-2 text-sm disabled:bg-gray-50 disabled:text-[#475A4E]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#0F1F15] mb-1">
                    Nama Penanggung Jawab
                  </label>
                  <input
                    type="text"
                    disabled={!isSuperAdmin}
                    value={form.signatoryName}
                    onChange={(e) => updateForm({ ...form, signatoryName: e.target.value })}
                    className="w-full rounded-xl border border-[#052E16]/20 bg-white px-3 py-2 text-sm disabled:bg-gray-50 disabled:text-[#475A4E]"
                  />
                </div>
              </div>
            </div>
          </div>

          {isSuperAdmin && (
            <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#052E16]/10">
              <button
                type="button"
                onClick={() => {
                  setDraftForm(null);
                  onResetKop();
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#052E16]/20 px-3.5 py-2 text-xs font-semibold text-[#475A4E] hover:bg-[#F7F9F7]"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Kop Default</span>
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#15803D] px-5 py-2 text-xs font-semibold text-white hover:bg-[#052E16]"
              >
                <Save className="w-4 h-4" />
                <span>Simpan Pengaturan Kop</span>
              </button>
            </div>
          )}
        </form>

        {/* Right: Live Preview Kop Laporan */}
        <div className="lg:col-span-6 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-pixel text-xl font-bold text-[#0F1F15]">
              Live Preview Kop Laporan (A4)
            </h2>
            <span className="text-xs font-medium text-[#475A4E]">
              Pembaruan real-time
            </span>
          </div>

          <div className="rounded-2xl border-2 border-[#052E16] bg-white p-6 sm:p-8 shadow-sm space-y-6">
            {/* Kop Header */}
            <div>
              <div className="flex items-start gap-4">
                {form.logoBase64 ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={form.logoBase64}
                    alt="Logo Perusahaan"
                    className="w-16 h-16 sm:w-20 sm:h-20 object-contain rounded-lg border border-[#052E16]/15 p-1 shrink-0"
                  />
                ) : (
                  <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-lg border border-dashed border-[#15803D]/50 bg-[#ECFDF3] flex items-center justify-center text-[10px] font-semibold text-[#15803D] text-center p-2 shrink-0">
                    AREA LOGO
                  </div>
                )}

                <div className="flex-1 min-w-0">
                  <h3 className="text-base sm:text-lg font-extrabold tracking-tight text-[#052E16]">
                    {form.companyName || 'NAMA PERUSAHAAN'}
                  </h3>
                  {form.tagline && (
                    <p className="text-xs font-semibold text-[#15803D] mt-0.5">
                      {form.tagline}
                    </p>
                  )}
                  <p className="text-xs text-[#475A4E] mt-1 leading-relaxed">
                    {form.address || 'Alamat perusahaan belum diisi'}
                  </p>
                  <p className="text-[11px] text-[#475A4E] mt-0.5">
                    Telp/WA: {form.phone || '-'} · Email: {form.email || '-'} · Web:{' '}
                    {form.website || '-'}
                  </p>
                  {form.npwp && (
                    <p className="text-[11px] font-mono text-[#0F1F15] mt-0.5">
                      NPWP: {form.npwp}
                    </p>
                  )}
                </div>
              </div>

              {/* Double Divider #052E16 & #15803D */}
              <div className="mt-4">
                <div className="h-[3px] w-full bg-[#052E16]" />
                <div className="h-[1.5px] w-full bg-[#15803D] mt-[3px]" />
              </div>
            </div>

            {/* Simulated Report Body */}
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-sm font-bold text-[#0F1F15]">
                    LAPORAN SALES &amp; DISTRIBUTION
                  </p>
                  <p className="text-[11px] text-[#475A4E]">
                    Dicetak oleh: {currentUser.name} (
                    {currentUser.role === 'super_admin' ? 'SUPER ADMIN' : 'ADMIN'}) ·{' '}
                    {todayFormatted}
                  </p>
                </div>
              </div>

              <div className="rounded-lg border border-[#052E16]/15 overflow-hidden">
                <div className="bg-[#15803D] text-white text-[11px] font-semibold grid grid-cols-4 px-3 py-2">
                  <span>No. SO</span>
                  <span>Outlet</span>
                  <span className="text-right">Total</span>
                  <span className="text-center">Status</span>
                </div>
                <div className="divide-y divide-[#052E16]/10 text-[11px] tabular-nums">
                  <div className="grid grid-cols-4 px-3 py-2 bg-white">
                    <span className="font-semibold">SO-2612-001</span>
                    <span>CV Berkah Sentosa</span>
                    <span className="text-right font-semibold">Rp 19.206.000</span>
                    <span className="text-center text-[#15803D] font-semibold">Terkirim</span>
                  </div>
                  <div className="grid grid-cols-4 px-3 py-2 bg-[#F7F9F7]">
                    <span className="font-semibold">SO-2612-005</span>
                    <span>Toko Sumber Rejeki</span>
                    <span className="text-right font-semibold">Rp 13.171.200</span>
                    <span className="text-center text-[#15803D] font-semibold">Terkirim</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Simulated PDF Signature Block */}
            <div className="flex justify-end pt-4">
              <div className="w-56 text-xs text-[#0F1F15]">
                <p>
                  {form.cityIssued || 'Kota'}, {todayFormatted}
                </p>
                <p className="text-[#475A4E]">{form.signatoryRole || 'Penanggung Jawab'}</p>
                <div className="h-14 border-b border-[#15803D]/60 my-1" />
                <p className="font-bold text-[#052E16]">
                  {form.signatoryName || 'Nama Pejabat'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
