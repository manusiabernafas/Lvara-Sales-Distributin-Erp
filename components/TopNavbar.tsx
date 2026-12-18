'use client';

import React, { useState } from 'react';
import {
  Download,
  LogIn,
  Menu,
  RefreshCw,
  ShieldCheck,
  UserCheck,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react';
import { PixelBrandCrate } from '@/components/PixelArt';
import type { NavTab, UserAccount } from '@/types/erp';

interface TopNavbarProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  currentUser: UserAccount;
  onSwitchRoleQuick: () => void;
  onOpenLoginModal: () => void;
  isOnline: boolean;
  pwaInstallable: boolean;
  pwaInstalled: boolean;
  pwaIsIOS: boolean;
  onInstallPWA: () => Promise<boolean>;
}

const NAV_ITEMS: Array<{ id: NavTab; label: string; superOnly?: boolean }> = [
  { id: 'beranda', label: 'Beranda' },
  { id: 'orders', label: 'Sales Order' },
  { id: 'outlets', label: 'Outlet' },
  { id: 'analitik', label: 'Analitik' },
  { id: 'kop', label: 'Kop & Logo' },
  { id: 'aset', label: 'Tampilan Asset' },
  { id: 'pengaturan', label: 'Pengaturan & Audit', superOnly: true },
];

export default function TopNavbar({
  activeTab,
  onSelectTab,
  currentUser,
  onSwitchRoleQuick,
  onOpenLoginModal,
  isOnline,
  pwaInstallable,
  pwaInstalled,
  pwaIsIOS,
  onInstallPWA,
}: TopNavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showIOSGuide, setShowIOSGuide] = useState(false);
  const [showManualPWAGuide, setShowManualPWAGuide] = useState(false);

  const visibleNavItems = NAV_ITEMS.filter(
    (item) => !item.superOnly || currentUser.role === 'super_admin',
  );

  const handleInstallClick = async () => {
    if (pwaInstallable) {
      await onInstallPWA();
    } else if (pwaIsIOS) {
      setShowIOSGuide(true);
    } else {
      setShowManualPWAGuide(true);
    }
  };

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-[#052E16]/12 bg-[#F7F9F7]/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-4 px-4 py-3 md:px-6">
          {/* Brand Logo */}
          <button
            type="button"
            onClick={() => onSelectTab('beranda')}
            className="flex items-center gap-2.5 whitespace-nowrap shrink-0 text-left focus-visible:outline-2 focus-visible:outline-[#15803D] rounded-lg"
          >
            <PixelBrandCrate className="w-8 h-8" />
            <span className="font-pixel text-2xl font-bold tracking-tight text-[#0F1F15]">
              LvaraS&amp;D
            </span>
          </button>

          {/* Desktop Navigation Links */}
          <nav
            aria-label="Navigasi Utama"
            className="hidden lg:flex items-center gap-1"
          >
            {visibleNavItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  className={`whitespace-nowrap shrink-0 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                    active
                      ? 'bg-[#15803D] text-white'
                      : 'text-[#475A4E] hover:bg-[#ECFDF3] hover:text-[#0F1F15]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Right Action Controls */}
          <div className="flex items-center gap-2 shrink-0">
            {/* Online / Offline Ready Indicator */}
            <div
              title={
                isOnline
                  ? 'Terhubung ke jaringan — Sinkronisasi lokal aktif'
                  : 'Mode Offline Aktif — Data tersimpan aman di perangkat'
              }
              className={`hidden sm:inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 ${
                isOnline
                  ? 'border-[#15803D]/30 bg-[#ECFDF3] text-[#15803D]'
                  : 'border-[#D97706]/40 bg-amber-50 text-[#D97706]'
              }`}
            >
              {isOnline ? <Wifi className="w-3.5 h-3.5" /> : <WifiOff className="w-3.5 h-3.5" />}
              <span>{isOnline ? 'ONLINE' : 'OFFLINE READY'}</span>
            </div>

            {/* PWA Install Button */}
            {!pwaInstalled && (
              <button
                type="button"
                onClick={handleInstallClick}
                className="hidden md:inline-flex items-center gap-1.5 rounded-lg border border-[#15803D]/35 bg-white px-3 py-1.5 text-xs font-semibold text-[#15803D] hover:bg-[#ECFDF3] transition-colors whitespace-nowrap shrink-0"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Install Aplikasi (PWA)</span>
              </button>
            )}

            {/* Quick Role Switcher */}
            <button
              type="button"
              onClick={onSwitchRoleQuick}
              title="Klik untuk ganti cepat antara Admin & Super Admin"
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-colors whitespace-nowrap shrink-0 border ${
                currentUser.role === 'super_admin'
                  ? 'border-[#052E16] bg-[#052E16] text-[#86EFAC] hover:bg-[#15803D] hover:text-white'
                  : 'border-[#15803D] bg-[#ECFDF3] text-[#15803D] hover:bg-[#15803D] hover:text-white'
              }`}
            >
              {currentUser.role === 'super_admin' ? (
                <ShieldCheck className="w-3.5 h-3.5" />
              ) : (
                <UserCheck className="w-3.5 h-3.5" />
              )}
              <span>{currentUser.role === 'super_admin' ? 'SUPER ADMIN' : 'ADMIN'}</span>
              <RefreshCw className="w-3 h-3 opacity-80" />
            </button>

            {/* Login Modal Button */}
            <button
              type="button"
              onClick={onOpenLoginModal}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#15803D] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#052E16] transition-colors whitespace-nowrap shrink-0"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Akun</span>
            </button>

            {/* Mobile Hamburger */}
            <button
              type="button"
              aria-label="Buka menu navigasi"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="inline-flex lg:hidden items-center justify-center rounded-lg border border-[#052E16]/15 bg-white p-2 text-[#0F1F15] hover:bg-[#ECFDF3]"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-[#052E16]/10 bg-white px-4 py-3 space-y-2">
            <div className="grid grid-cols-2 gap-2">
              {visibleNavItems.map((item) => {
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onSelectTab(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`rounded-lg px-3 py-2.5 text-left text-sm font-medium transition-colors ${
                      active
                        ? 'bg-[#15803D] text-white'
                        : 'bg-[#F7F9F7] text-[#0F1F15] hover:bg-[#ECFDF3]'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
            <div className="flex items-center justify-between pt-2 border-t border-[#052E16]/10 text-xs">
              <span className="text-[#475A4E]">
                Aktif: <strong className="text-[#0F1F15]">{currentUser.name}</strong>
              </span>
              {!pwaInstalled && (
                <button
                  type="button"
                  onClick={handleInstallClick}
                  className="inline-flex items-center gap-1 font-semibold text-[#15803D]"
                >
                  <Download className="w-3.5 h-3.5" />
                  Install PWA
                </button>
              )}
            </div>
          </div>
        )}
      </header>

      {/* iOS Safari Install Guide Modal */}
      {showIOSGuide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#052E16]/50 p-4">
          <div className="w-full max-w-sm rounded-2xl border border-[#15803D] bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="font-pixel text-xl font-bold text-[#0F1F15]">
                Install LvaraS&amp;D di iPhone / iPad
              </h3>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="rounded-lg p-1 text-[#475A4E] hover:bg-[#ECFDF3]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <ol className="mt-3 space-y-2 text-sm text-[#475A4E] list-decimal list-inside">
              <li>
                Ketuk tombol <strong className="text-[#0F1F15]">Bagikan (Share)</strong> di bilah
                bawah Safari.
              </li>
              <li>
                Gulir ke bawah dan pilih{' '}
                <strong className="text-[#0F1F15]">Tambah ke Layar Utama</strong>.
              </li>
              <li>
                Ketuk <strong className="text-[#0F1F15]">Tambah</strong> untuk menjalankan sebagai
                aplikasi mandiri offline-ready.
              </li>
            </ol>
            <button
              type="button"
              onClick={() => setShowIOSGuide(false)}
              className="mt-5 w-full rounded-xl bg-[#15803D] py-2.5 text-sm font-semibold text-white hover:bg-[#052E16]"
            >
              Mengerti
            </button>
          </div>
        </div>
      )}

      {/* Desktop/Android Manual PWA Info Modal when browser prompt hasn't fired */}
      {showManualPWAGuide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#052E16]/50 p-4">
          <div className="w-full max-w-md rounded-2xl border border-[#15803D] bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="font-pixel text-xl font-bold text-[#0F1F15]">
                Install Aplikasi LvaraS&amp;D (PWA)
              </h3>
              <button
                type="button"
                onClick={() => setShowManualPWAGuide(false)}
                className="rounded-lg p-1 text-[#475A4E] hover:bg-[#ECFDF3]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="mt-3 text-sm text-[#475A4E] leading-relaxed">
              Aplikasi ini sudah dilengkapi <code className="font-mono text-[#15803D]">manifest.json</code>{' '}
              dan Service Worker offline-first. Jika dialog instalasi otomatis belum muncul di
              peramban Anda:
            </p>
            <ul className="mt-3 space-y-2 text-sm text-[#0F1F15] list-disc list-inside bg-[#ECFDF3] p-3.5 rounded-xl border border-[#15803D]/20">
              <li>
                <strong>Chrome / Edge Desktop:</strong> Klik ikon layar dengan tanda panah di kanan
                address bar, lalu pilih <em>Install LvaraS&amp;D</em>.
              </li>
              <li>
                <strong>Chrome Android:</strong> Ketuk menu titik tiga (⋮) lalu pilih{' '}
                <em>Install app</em> / <em>Tambahkan ke layar utama</em>.
              </li>
            </ul>
            <button
              type="button"
              onClick={() => setShowManualPWAGuide(false)}
              className="mt-5 w-full rounded-xl bg-[#15803D] py-2.5 text-sm font-semibold text-white hover:bg-[#052E16]"
            >
              Tutup
            </button>
          </div>
        </div>
      )}
    </>
  );
}
