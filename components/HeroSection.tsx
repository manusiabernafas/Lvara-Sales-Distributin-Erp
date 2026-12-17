'use client';

import React, { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Loader2,
  MapPin,
  Send,
  Sparkles,
  Truck,
} from 'lucide-react';
import {
  PixelCloud,
  PixelCourierMascot,
  PixelFeatureIcon,
  SteppedPixelDivider,
} from '@/components/PixelArt';
import { formatRupiah, parseOrderLocally } from '@/lib/format';
import { REGIONS, SALESMEN_LIST } from '@/lib/seed-data';
import type {
  CustomerOutlet,
  NavTab,
  ParsedOrderDraft,
  ProductSKU,
  RegionName,
} from '@/types/erp';

interface HeroSectionProps {
  customers: CustomerOutlet[];
  products: ProductSKU[];
  isOnline: boolean;
  maxDiscountAllowed: number;
  onSaveDraftOrder: (draft: ParsedOrderDraft) => void;
  onNavigateTab: (tab: NavTab) => void;
}

const SAMPLE_PROMPTS = [
  'Order 30 dus Air Mineral dari Toko Sumber Rejeki kirim ke Malang',
  'Kirim 45 dus Kopi Susu Gula Aren untuk CV Berkah Sentosa Jakarta diskon 3%',
  'Order 25 karton Keripik Singkong ke UD Makmur Jaya Bandung',
];

export default function HeroSection({
  customers,
  products,
  isOnline,
  maxDiscountAllowed,
  onSaveDraftOrder,
  onNavigateTab,
}: HeroSectionProps) {
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [draft, setDraft] = useState<ParsedOrderDraft | null>(null);
  const [savedNotice, setSavedNotice] = useState('');

  const handleAnalyzePrompt = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = prompt.trim();
    if (!cleaned) return;

    setLoading(true);
    setErrorMsg('');
    setSavedNotice('');

    if (!isOnline) {
      const localDraft = parseOrderLocally(cleaned, customers, products);
      setDraft(localDraft);
      setLoading(false);
      return;
    }

    try {
      const res = await fetch('/api/parse-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: cleaned,
          customers: customers.map((c) => ({
            name: c.name,
            city: c.city,
            region: c.region,
          })),
          products,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || 'Gagal memproses pesanan dengan AI.');
      }
      setDraft(data as ParsedOrderDraft);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Terjadi kendala saat menghubungi AI.';
      setErrorMsg(message);
    } finally {
      setLoading(false);
    }
  };

  const handleFallbackOfflineParse = () => {
    if (!prompt.trim()) return;
    setErrorMsg('');
    setDraft(parseOrderLocally(prompt.trim(), customers, products));
  };

  const updateDraftQty = (idx: number, qty: number) => {
    if (!draft) return;
    const nextItems = draft.items.map((it, i) =>
      i === idx ? { ...it, qty: Math.max(1, qty || 1) } : it,
    );
    setDraft({ ...draft, items: nextItems });
  };

  const draftSubtotal =
    draft?.items.reduce((sum, item) => sum + item.qty * item.unitPrice, 0) ?? 0;
  const clampedDiscount = Math.min(maxDiscountAllowed, Math.max(0, draft?.discountPercent ?? 0));
  const draftTotal = draftSubtotal * (1 - clampedDiscount / 100);

  const handleConfirmSaveDraft = () => {
    if (!draft) return;
    onSaveDraftOrder({
      ...draft,
      discountPercent: clampedDiscount,
    });
    setSavedNotice(
      `Draf pesanan untuk ${draft.customerName} berhasil disimpan ke daftar Sales Order!`,
    );
    setDraft(null);
    setPrompt('');
  };

  return (
    <section className="w-full">
      {/* Upper Hero Canvas: #F7F9F7 with 20px x 20px micro-grid */}
      <div className="bg-hero-grid relative overflow-hidden pt-10 pb-8 md:pt-14 md:pb-12">
        <div className="mx-auto max-w-[1120px] px-4 md:px-6 relative">
          {/* Decorative Pixel Clouds */}
          <div className="hidden md:block absolute left-4 top-2 opacity-90 pointer-events-none">
            <PixelCloud className="w-24 h-12" />
          </div>
          <div className="hidden md:block absolute right-6 top-6 opacity-90 pointer-events-none">
            <PixelCloud className="w-20 h-10" />
          </div>

          {/* Mascot + Centered 2-line Pixel Headline */}
          <div className="flex flex-col items-center text-center">
            <div className="mb-4 flex items-center justify-center">
              <PixelCourierMascot className="w-20 h-20 md:w-24 md:h-24" />
            </div>

            <h1 className="font-pixel text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight text-[#0F1F15] leading-[1.08] max-w-2xl text-balance">
              Order lancar.
              <br />
              Distribusi akurat.
            </h1>

            <p className="mt-4 max-w-xl text-sm sm:text-base text-[#475A4E] leading-relaxed">
              Kelola Sales Order, pantau armada pengiriman antar wilayah, dan ekspor laporan
              Excel maupun PDF berkop surat kustom langsung dari satu ruang kerja offline-first.
            </p>
          </div>

          {/* Interactive AI Sales & Distribution Prompt Bar */}
          <div className="mx-auto mt-8 max-w-3xl">
            <form
              onSubmit={handleAnalyzePrompt}
              className="rounded-2xl border-[1.5px] border-[#15803D] bg-white p-2 shadow-sm flex flex-col sm:flex-row items-stretch sm:items-center gap-2"
            >
              <div className="flex items-center gap-2.5 flex-1 px-2.5 py-1.5">
                <Sparkles className="w-5 h-5 text-[#15803D] shrink-0" />
                <input
                  type="text"
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="Ketik pesanan, misal: Order 30 dus dari Toko Sumber Rejeki kirim ke Malang..."
                  className="w-full bg-transparent text-sm text-[#0F1F15] placeholder:text-[#475A4E]/75 focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={loading || !prompt.trim()}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#15803D] px-5 py-3 text-sm font-semibold text-white hover:bg-[#052E16] disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Memproses...</span>
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    <span>Buat Draf SO</span>
                  </>
                )}
              </button>
            </form>

            {/* Quick Prompt Examples */}
            <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
              <span className="text-xs font-medium text-[#475A4E]">Contoh cepat:</span>
              {SAMPLE_PROMPTS.map((sample) => (
                <button
                  key={sample}
                  type="button"
                  onClick={() => {
                    setPrompt(sample);
                    setErrorMsg('');
                  }}
                  className="rounded-lg border border-[#15803D]/25 bg-[#ECFDF3] px-2.5 py-1 text-xs font-medium text-[#052E16] hover:border-[#15803D] transition-colors text-left"
                >
                  {sample}
                </button>
              ))}
            </div>

            {/* Error Notice + Offline Fallback Action */}
            {errorMsg && (
              <div className="mt-4 rounded-xl border border-[#DC2626]/30 bg-red-50 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <p className="text-xs sm:text-sm text-[#DC2626] font-medium">{errorMsg}</p>
                <button
                  type="button"
                  onClick={handleFallbackOfflineParse}
                  className="rounded-lg bg-[#052E16] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#15803D] whitespace-nowrap shrink-0"
                >
                  Gunakan Parser Lokal (Mode Offline)
                </button>
              </div>
            )}

            {/* Saved Success Toast */}
            {savedNotice && (
              <div className="mt-4 rounded-xl border border-[#15803D]/35 bg-[#ECFDF3] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-sm font-medium text-[#052E16]">
                  <CheckCircle2 className="w-5 h-5 text-[#15803D] shrink-0" />
                  <span>{savedNotice}</span>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigateTab('orders')}
                  className="inline-flex items-center gap-1 text-xs font-bold text-[#15803D] hover:underline whitespace-nowrap shrink-0"
                >
                  Lihat di Sales Order
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {/* Parsed Draft Sales Order Card */}
            {draft && (
              <div className="mt-5 rounded-2xl border-2 border-[#052E16] bg-white p-5 shadow-md">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#052E16]/10 pb-3">
                  <div>
                    <h3 className="font-pixel text-xl font-bold text-[#0F1F15]">
                      Draf Sales Order Otomatis
                    </h3>
                    <p className="text-xs text-[#475A4E] flex items-center gap-1.5 mt-0.5">
                      <MapPin className="w-3.5 h-3.5 text-[#15803D]" />
                      <span>{draft.routeSummary}</span>
                    </p>
                  </div>
                  <span className="text-xs font-semibold text-[#15803D] bg-[#ECFDF3] border border-[#15803D]/25 rounded-lg px-2.5 py-1">
                    {draft.source === 'gemini' ? 'Diproses Gemini AI' : 'Parser Lokal Offline'}
                  </span>
                </div>

                <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
                  <div>
                    <label className="block text-xs font-semibold text-[#475A4E] mb-1">
                      Outlet Pelanggan
                    </label>
                    <input
                      type="text"
                      value={draft.customerName}
                      onChange={(e) => setDraft({ ...draft, customerName: e.target.value })}
                      className="w-full rounded-lg border border-[#052E16]/20 px-3 py-1.5 text-sm font-medium text-[#0F1F15]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#475A4E] mb-1">
                      Kota &amp; Wilayah
                    </label>
                    <div className="flex gap-1.5">
                      <input
                        type="text"
                        value={draft.city}
                        onChange={(e) => setDraft({ ...draft, city: e.target.value })}
                        className="w-1/2 rounded-lg border border-[#052E16]/20 px-2.5 py-1.5 text-sm text-[#0F1F15]"
                      />
                      <select
                        value={draft.region}
                        onChange={(e) =>
                          setDraft({ ...draft, region: e.target.value as RegionName })
                        }
                        className="w-1/2 rounded-lg border border-[#052E16]/20 px-2 py-1.5 text-sm text-[#0F1F15]"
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
                    <label className="block text-xs font-semibold text-[#475A4E] mb-1">
                      Salesman
                    </label>
                    <select
                      value={draft.salesman}
                      onChange={(e) => setDraft({ ...draft, salesman: e.target.value })}
                      className="w-full rounded-lg border border-[#052E16]/20 px-2.5 py-1.5 text-sm text-[#0F1F15]"
                    >
                      {SALESMEN_LIST.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Items */}
                <div className="mt-4 space-y-2">
                  {draft.items.map((item, idx) => (
                    <div
                      key={`${item.sku}-${idx}`}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#F7F9F7] border border-[#052E16]/10 px-3.5 py-2.5 text-sm"
                    >
                      <div>
                        <p className="font-semibold text-[#0F1F15]">{item.productName}</p>
                        <p className="text-xs text-[#475A4E] tabular-nums">
                          {item.sku} · {formatRupiah(item.unitPrice)} / {item.unit}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="flex items-center gap-1.5">
                          <label className="text-xs text-[#475A4E]">Qty:</label>
                          <input
                            type="number"
                            min={1}
                            value={item.qty}
                            onChange={(e) => updateDraftQty(idx, parseInt(e.target.value, 10))}
                            className="w-20 rounded-lg border border-[#052E16]/20 bg-white px-2.5 py-1 text-sm font-semibold text-right tabular-nums"
                          />
                        </div>
                        <span className="font-bold text-[#15803D] tabular-nums min-w-[110px] text-right">
                          {formatRupiah(item.qty * item.unitPrice)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Summary & Actions */}
                <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-[#052E16]/10 pt-3">
                  <div className="flex flex-wrap items-center gap-4 text-sm">
                    <div className="flex items-center gap-2">
                      <label className="text-xs font-semibold text-[#475A4E]">
                        Diskon (maks {maxDiscountAllowed}%):
                      </label>
                      <input
                        type="number"
                        min={0}
                        max={maxDiscountAllowed}
                        value={clampedDiscount}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            discountPercent: Math.min(
                              maxDiscountAllowed,
                              Math.max(0, Number(e.target.value) || 0),
                            ),
                          })
                        }
                        className="w-16 rounded-lg border border-[#052E16]/20 px-2 py-1 text-xs font-semibold text-right tabular-nums"
                      />
                    </div>
                    <div>
                      <span className="text-xs text-[#475A4E]">Estimasi Total: </span>
                      <strong className="text-base font-bold text-[#0F1F15] tabular-nums">
                        {formatRupiah(draftTotal)}
                      </strong>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setDraft(null)}
                      className="rounded-xl border border-[#052E16]/20 px-4 py-2 text-xs font-semibold text-[#475A4E] hover:bg-[#F7F9F7]"
                    >
                      Batalkan
                    </button>
                    <button
                      type="button"
                      onClick={handleConfirmSaveDraft}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#15803D] px-4 py-2 text-xs font-semibold text-white hover:bg-[#052E16]"
                    >
                      <Truck className="w-4 h-4" />
                      <span>Simpan ke Sales Order</span>
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Stepped Pixel Divider transitioning to Forest Green (#15803D) */}
      <SteppedPixelDivider />

      {/* Forest Green Feature Block (#15803D) with 3-Column Feature Cards (#ECFDF3) */}
      <div className="bg-[#15803D] py-10 md:py-14">
        <div className="mx-auto max-w-[1160px] px-4 md:px-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {/* Feature Card 1 */}
            <div className="rounded-2xl border-2 border-[#052E16] bg-[#ECFDF3] p-5 flex items-start gap-4">
              <PixelFeatureIcon variant="order" />
              <div className="flex-1 min-w-0">
                <h2 className="font-pixel text-xl font-bold text-[#0F1F15]">
                  Sales &amp; Delivery Order
                </h2>
                <p className="mt-1.5 text-xs sm:text-sm text-[#475A4E] leading-relaxed">
                  Buat SO &amp; Surat Jalan otomatis, lacak status armada, dan kendalikan batas
                  diskon sesuai otoritas role.
                </p>
                <button
                  type="button"
                  onClick={() => onNavigateTab('orders')}
                  className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-[#15803D] hover:text-[#052E16]"
                >
                  <span>Kelola Pesanan</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Feature Card 2 */}
            <div className="rounded-2xl border-2 border-[#052E16] bg-[#ECFDF3] p-5 flex items-start gap-4">
              <PixelFeatureIcon variant="analytics" />
              <div className="flex-1 min-w-0">
                <h2 className="font-pixel text-xl font-bold text-[#0F1F15]">
                  Analitik Distribusi
                </h2>
                <p className="mt-1.5 text-xs sm:text-sm text-[#475A4E] leading-relaxed">
                  Pantau KPI OTD%, tren omzet vs target, funnel pengiriman, performa 4 wilayah,
                  hingga rasio retur SKU.
                </p>
                <button
                  type="button"
                  onClick={() => onNavigateTab('analitik')}
                  className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-[#15803D] hover:text-[#052E16]"
                >
                  <span>Buka Analitik</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Feature Card 3 */}
            <div className="rounded-2xl border-2 border-[#052E16] bg-[#ECFDF3] p-5 flex items-start gap-4">
              <PixelFeatureIcon variant="kop" />
              <div className="flex-1 min-w-0">
                <h2 className="font-pixel text-xl font-bold text-[#0F1F15]">
                  Kop &amp; Logo Laporan
                </h2>
                <p className="mt-1.5 text-xs sm:text-sm text-[#475A4E] leading-relaxed">
                  Atur logo perusahaan, NPWP, dan tanda tangan resmi yang otomatis tercetak pada
                  ekspor Excel (.xlsx) &amp; PDF (.pdf).
                </p>
                <button
                  type="button"
                  onClick={() => onNavigateTab('kop')}
                  className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-[#15803D] hover:text-[#052E16]"
                >
                  <span>Atur Kop Laporan</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
