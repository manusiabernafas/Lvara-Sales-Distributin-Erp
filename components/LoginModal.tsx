'use client';

import React, { useState } from 'react';
import { KeyRound, ShieldCheck, UserCheck, X } from 'lucide-react';
import type { UserAccount } from '@/types/erp';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  users: UserAccount[];
  currentUser: UserAccount;
  onLoginSuccess: (user: UserAccount) => void;
}

export default function LoginModal({
  isOpen,
  onClose,
  users,
  currentUser,
  onLoginSuccess,
}: LoginModalProps) {
  const [email, setEmail] = useState('admin@lvarasnd.id');
  const [pin, setPin] = useState('1111');
  const [errorMsg, setErrorMsg] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    const matched = users.find(
      (u) =>
        u.active &&
        u.email.toLowerCase() === email.trim().toLowerCase() &&
        u.pin === pin.trim(),
    );
    if (!matched) {
      setErrorMsg('Email atau PIN tidak cocok, atau akun sedang dinonaktifkan.');
      return;
    }
    onLoginSuccess(matched);
    onClose();
  };

  const quickLogin = (targetRole: 'admin' | 'super_admin') => {
    const found = users.find((u) => u.active && u.role === targetRole);
    if (found) {
      onLoginSuccess(found);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#052E16]/55 p-4">
      <div className="w-full max-w-md rounded-2xl border-2 border-[#052E16] bg-[#F7F9F7] p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="font-pixel text-2xl font-bold text-[#0F1F15]">
              Masuk Akun LvaraS&amp;D
            </h2>
            <p className="mt-1 text-xs text-[#475A4E]">
              Aktif saat ini:{' '}
              <strong className="text-[#0F1F15]">{currentUser.name}</strong> (
              {currentUser.role === 'super_admin' ? 'Super Admin' : 'Admin S&D'})
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal login"
            className="rounded-lg p-1.5 text-[#475A4E] hover:bg-[#ECFDF3] hover:text-[#0F1F15]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Quick Demo Role Buttons */}
        <div className="mt-4 rounded-xl border border-[#15803D]/25 bg-[#ECFDF3] p-3.5">
          <p className="text-xs font-semibold text-[#052E16] mb-2">
            Akses Cepat Demo (1-Klik):
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => quickLogin('admin')}
              className="flex flex-col items-start rounded-lg border border-[#15803D]/30 bg-white p-2.5 text-left hover:border-[#15803D] transition-colors"
            >
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#15803D]">
                <UserCheck className="w-3.5 h-3.5" />
                Admin S&amp;D
              </span>
              <span className="mt-1 text-[11px] text-[#475A4E] font-mono">
                admin@lvarasnd.id
              </span>
              <span className="text-[11px] text-[#475A4E] font-mono">PIN: 1111</span>
            </button>

            <button
              type="button"
              onClick={() => quickLogin('super_admin')}
              className="flex flex-col items-start rounded-lg border border-[#052E16]/30 bg-white p-2.5 text-left hover:border-[#052E16] transition-colors"
            >
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#052E16]">
                <ShieldCheck className="w-3.5 h-3.5" />
                Super Admin
              </span>
              <span className="mt-1 text-[11px] text-[#475A4E] font-mono">
                superadmin@lvarasnd.id
              </span>
              <span className="text-[11px] text-[#475A4E] font-mono">PIN: 9999</span>
            </button>
          </div>
        </div>

        {/* Manual Email + PIN Form */}
        <form onSubmit={handleSubmit} className="mt-4 space-y-3">
          <div>
            <label className="block text-xs font-semibold text-[#0F1F15] mb-1">
              Email Pengguna
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full rounded-xl border border-[#052E16]/20 bg-white px-3.5 py-2.5 text-sm text-[#0F1F15] focus:border-[#15803D] focus:outline-none"
              placeholder="admin@lvarasnd.id"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#0F1F15] mb-1">
              PIN Akses (4 digit)
            </label>
            <div className="relative">
              <KeyRound className="w-4 h-4 text-[#475A4E] absolute left-3.5 top-3" />
              <input
                type="password"
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                required
                maxLength={8}
                className="w-full rounded-xl border border-[#052E16]/20 bg-white pl-10 pr-3.5 py-2.5 text-sm font-mono text-[#0F1F15] focus:border-[#15803D] focus:outline-none"
                placeholder="••••"
              />
            </div>
          </div>

          {errorMsg && (
            <p className="rounded-lg bg-red-50 border border-[#DC2626]/30 px-3 py-2 text-xs font-medium text-[#DC2626]">
              {errorMsg}
            </p>
          )}

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-[#052E16]/20 bg-white px-4 py-2 text-sm font-medium text-[#475A4E] hover:bg-[#ECFDF3]"
            >
              Batal
            </button>
            <button
              type="submit"
              className="rounded-xl bg-[#15803D] px-5 py-2 text-sm font-semibold text-white hover:bg-[#052E16] transition-colors"
            >
              Masuk
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
