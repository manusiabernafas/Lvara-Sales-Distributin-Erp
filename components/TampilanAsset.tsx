'use client';

import React, { useState } from 'react';
import {
  Database,
  Download,
  Image as ImageIcon,
  Maximize2,
  X,
} from 'lucide-react';
import type { SqliteStats } from '@/types/erp';

export interface AssetShowcaseItem {
  id: string;
  title: string;
  category: 'Logo 1:1' | 'Thumbnail 1920x720' | 'Screenshot Fitur';
  dimensions: string;
  src: string;
  description: string;
  filename: string;
}

export const LVARA_ASSET_ITEMS: AssetShowcaseItem[] = [
  {
    id: 'logo-1x1',
    title: 'Logo & Nama Brand LvaraS&D (Rasio 1:1)',
    category: 'Logo 1:1',
    dimensions: '1024 × 1024 px · PNG',
    src: '/assets/lvarasnd-logo-1x1.png',
    description:
      'Logo resmi LvaraS&D berkonsep Retro Pixel-Art Forest Sage dengan maskot kotak pengiriman piksel berbingkai #052E16 dan tipografi Pixelify Sans.',
    filename: 'lvarasnd-logo-1x1.png',
  },
  {
    id: 'thumb-1920x720',
    title: 'Thumbnail Landscape LvaraS&D (1920 × 720)',
    category: 'Thumbnail 1920x720',
    dimensions: '1920 × 720 px · PNG Landscape',
    src: '/assets/lvarasnd-thumbnail-1920x720.png',
    description:
      'Banner landscape 1920×720 yang merangkum daftar fitur utama aplikasi beserta cuplikan antarmuka asli LvaraS&D.',
    filename: 'lvarasnd-thumbnail-1920x720.png',
  },
  {
    id: 'shot-hero',
    title: '01. Beranda & AI Sales Prompt Bar',
    category: 'Screenshot Fitur',
    dimensions: '1440 × 900 px · PNG',
    src: '/assets/01-beranda-hero.png',
    description:
      'Halaman utama dengan latar micro-grid Forest Sage, maskot kurir piksel, AI Prompt Bar, Stepped Pixel Divider, dan 3 kartu fitur utama.',
    filename: '01-beranda-hero.png',
  },
  {
    id: 'shot-ai-draft',
    title: '02. Draf Sales Order Otomatis dari AI',
    category: 'Screenshot Fitur',
    dimensions: '1440 × 900 px · PNG',
    src: '/assets/02-ai-draft-order.png',
    description:
      'Hasil parsing instruksi bahasa Indonesia menjadi draf Sales Order siap simpan lengkap dengan pelanggan, rute wilayah, qty, dan estimasi total.',
    filename: '02-ai-draft-order.png',
  },
  {
    id: 'shot-orders',
    title: '03. Manajemen Sales Order & Surat Jalan',
    category: 'Screenshot Fitur',
    dimensions: '1440 × 900 px · PNG',
    src: '/assets/03-sales-order.png',
    description:
      'Tabel Sales Order & DO lengkap dengan filter status, pencarian, kontrol diskon & persetujuan retur sesuai role, dan tombol Export Excel/PDF.',
    filename: '03-sales-order.png',
  },
  {
    id: 'shot-outlets',
    title: '04. Database Outlet & Plafon Kredit',
    category: 'Screenshot Fitur',
    dimensions: '1440 × 900 px · PNG',
    src: '/assets/04-outlet-pelanggan.png',
    description:
      'Direktori toko dan distributor per wilayah dengan indikator pemakaian plafon kredit, kontak PIC, dan riwayat order outlet.',
    filename: '04-outlet-pelanggan.png',
  },
  {
    id: 'shot-analitik',
    title: '05. Dasbor Analitik Sales & Distribution',
    category: 'Screenshot Fitur',
    dimensions: '1440 × 900 px · PNG',
    src: '/assets/05-analitik-sd.png',
    description:
      '6 KPI Cards, grafik SVG tren omzet vs target bulanan, funnel pengiriman, performa 4 wilayah, leaderboard outlet & salesman, serta analisis SKU.',
    filename: '05-analitik-sd.png',
  },
  {
    id: 'shot-kop',
    title: '06. Custom Kop & Logo Laporan (Preview A4)',
    category: 'Screenshot Fitur',
    dimensions: '1440 × 900 px · PNG',
    src: '/assets/06-kop-logo.png',
    description:
      'Pengaturan upload logo Base64, NPWP, alamat, dan tanda tangan PDF dengan live preview A4 real-time.',
    filename: '06-kop-logo.png',
  },
  {
    id: 'shot-superadmin',
    title: '07. Panel Super Admin, Target & Audit Log',
    category: 'Screenshot Fitur',
    dimensions: '1440 × 900 px · PNG',
    src: '/assets/07-super-admin.png',
    description:
      'Pengelolaan target omzet nasional & wilayah, batas diskon Admin, akun pengguna, Audit Log sistem, serta Reset Data Demo.',
    filename: '07-super-admin.png',
  },
];

interface TampilanAssetProps {
  sqliteStats?: SqliteStats | null;
}

export default function TampilanAsset({ sqliteStats }: TampilanAssetProps) {
  const [previewItem, setPreviewItem] = useState<AssetShowcaseItem | null>(null);

  const logoItem = LVARA_ASSET_ITEMS[0];
  const thumbItem = LVARA_ASSET_ITEMS[1];
  const screenshotItems = LVARA_ASSET_ITEMS.slice(2);

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-8 md:px-6 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-pixel text-3xl font-bold text-[#0F1F15]">
            Tampilan Asset &amp; Status Database SQLite
          </h1>
          <p className="mt-1 text-sm text-[#475A4E]">
            Koleksi logo 1:1, thumbnail landscape 1920×720, serta screenshot seluruh halaman dan
            fitur LvaraS&amp;D dalam format PNG siap unduh.
          </p>
        </div>

        {sqliteStats && (
          <div className="rounded-xl border border-[#15803D]/35 bg-[#ECFDF3] px-4 py-2.5 text-xs text-[#052E16] flex items-center gap-3">
            <Database className="w-4 h-4 text-[#15803D] shrink-0" />
            <div className="tabular-nums">
              <p className="font-bold">
                {sqliteStats.engine} · <code>{sqliteStats.dbPath}</code>
              </p>
              <p className="text-[#475A4E]">
                {sqliteStats.counts.orders} SO · {sqliteStats.counts.customers} Outlet ·{' '}
                {sqliteStats.counts.users} User · {sqliteStats.counts.auditLogs} Audit Log
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Brand Identity Assets: 1:1 Logo & 1920x720 Thumbnail */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Logo 1:1 */}
        <div className="lg:col-span-4 rounded-2xl border-2 border-[#052E16] bg-white p-5 flex flex-col justify-between gap-4">
          <div>
            <div className="flex items-center justify-between gap-2 mb-3">
              <span className="text-xs font-bold text-[#15803D]">{logoItem.dimensions}</span>
              <span className="text-[11px] font-semibold text-[#475A4E]">Rasio 1:1</span>
            </div>
            <div className="aspect-square w-full overflow-hidden rounded-xl border border-[#052E16]/15 bg-[#F7F9F7] flex items-center justify-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={logoItem.src}
                alt={logoItem.title}
                className="w-full h-full object-contain"
              />
            </div>
            <h2 className="mt-3 font-pixel text-xl font-bold text-[#0F1F15]">{logoItem.title}</h2>
            <p className="mt-1 text-xs text-[#475A4E] leading-relaxed">{logoItem.description}</p>
          </div>

          <div className="flex items-center gap-2 pt-2 border-t border-[#052E16]/10">
            <button
              type="button"
              onClick={() => setPreviewItem(logoItem)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#052E16]/20 px-3 py-2 text-xs font-semibold text-[#0F1F15] hover:bg-[#ECFDF3]"
            >
              <Maximize2 className="w-3.5 h-3.5" />
              <span>Perbesar</span>
            </button>
            <a
              href={logoItem.src}
              download={logoItem.filename}
              className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#15803D] px-3 py-2 text-xs font-semibold text-white hover:bg-[#052E16]"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Unduh PNG 1:1</span>
            </a>
          </div>
        </div>

        {/* Thumbnail 1920x720 */}
        <div className="lg:col-span-8 rounded-2xl border-2 border-[#052E16] bg-white p-5 flex flex-col justify-between gap-4">
          <div>
            <div className="flex items-center justify-between gap-2 mb-3">
              <span className="text-xs font-bold text-[#15803D]">{thumbItem.dimensions}</span>
              <span className="text-[11px] font-semibold text-[#475A4E]">
                Banner Fitur Landscape
              </span>
            </div>
            <div className="w-full overflow-hidden rounded-xl border border-[#052E16]/15 bg-[#F7F9F7]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={thumbItem.src}
                alt={thumbItem.title}
                className="w-full h-auto object-cover"
              />
            </div>
            <h2 className="mt-3 font-pixel text-xl font-bold text-[#0F1F15]">{thumbItem.title}</h2>
            <p className="mt-1 text-xs text-[#475A4E] leading-relaxed">{thumbItem.description}</p>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#052E16]/10">
            <button
              type="button"
              onClick={() => setPreviewItem(thumbItem)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#052E16]/20 px-3.5 py-2 text-xs font-semibold text-[#0F1F15] hover:bg-[#ECFDF3]"
            >
              <Maximize2 className="w-3.5 h-3.5" />
              <span>Perbesar</span>
            </button>
            <a
              href={thumbItem.src}
              download={thumbItem.filename}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#15803D] px-4 py-2 text-xs font-semibold text-white hover:bg-[#052E16]"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Unduh Thumbnail PNG</span>
            </a>
          </div>
        </div>
      </div>

      {/* Screenshots of All Screens & Features */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-pixel text-2xl font-bold text-[#0F1F15] flex items-center gap-2">
              <ImageIcon className="w-5 h-5 text-[#15803D]" />
              <span>Screenshot Seluruh Tampilan &amp; Fitur (PNG)</span>
            </h2>
            <p className="text-xs text-[#475A4E]">
              Tangkapan layar asli langsung dari aplikasi LvaraS&amp;D yang berjalan.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {screenshotItems.map((item) => (
            <div
              key={item.id}
              className="rounded-2xl border border-[#052E16]/15 bg-white p-4 flex flex-col justify-between gap-3 hover:border-[#15803D]/60 transition-colors"
            >
              <div>
                <button
                  type="button"
                  onClick={() => setPreviewItem(item)}
                  className="w-full overflow-hidden rounded-xl border border-[#052E16]/15 bg-[#F7F9F7] block group"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.src}
                    alt={item.title}
                    className="w-full aspect-video object-cover object-top group-hover:scale-[1.02] transition-transform duration-200"
                  />
                </button>
                <div className="mt-3 flex items-center justify-between text-[11px] text-[#475A4E]">
                  <span className="font-semibold text-[#15803D]">{item.category}</span>
                  <span className="tabular-nums">{item.dimensions}</span>
                </div>
                <h3 className="mt-1 text-sm font-bold text-[#0F1F15]">{item.title}</h3>
                <p className="mt-1 text-xs text-[#475A4E] leading-relaxed">{item.description}</p>
              </div>

              <div className="flex items-center gap-2 pt-2 border-t border-[#052E16]/10">
                <button
                  type="button"
                  onClick={() => setPreviewItem(item)}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#052E16]/20 px-2.5 py-1.5 text-xs font-semibold text-[#0F1F15] hover:bg-[#ECFDF3]"
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                  <span>Preview</span>
                </button>
                <a
                  href={item.src}
                  download={item.filename}
                  className="flex-1 inline-flex items-center justify-center gap-1 rounded-lg bg-[#15803D] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#052E16]"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Unduh PNG</span>
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Lightbox Modal */}
      {previewItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#052E16]/75 p-4">
          <div className="w-full max-w-5xl rounded-2xl border-2 border-[#052E16] bg-white p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between gap-4 border-b border-[#052E16]/10 pb-3">
              <div>
                <h3 className="font-pixel text-xl font-bold text-[#0F1F15]">
                  {previewItem.title}
                </h3>
                <p className="text-xs text-[#475A4E]">{previewItem.dimensions}</p>
              </div>
              <div className="flex items-center gap-2">
                <a
                  href={previewItem.src}
                  download={previewItem.filename}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#15803D] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#052E16]"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Unduh PNG</span>
                </a>
                <button
                  type="button"
                  onClick={() => setPreviewItem(null)}
                  className="rounded-lg p-1.5 text-[#475A4E] hover:bg-[#ECFDF3]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="max-h-[75vh] overflow-auto rounded-xl border border-[#052E16]/15 bg-[#F7F9F7] flex items-center justify-center p-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={previewItem.src}
                alt={previewItem.title}
                className="max-w-full h-auto rounded-lg"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
