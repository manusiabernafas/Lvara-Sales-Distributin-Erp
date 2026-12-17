'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  CheckCircle2,
  FileSpreadsheet,
  FileText,
} from 'lucide-react';
import AnalyticsView from '@/components/AnalyticsView';
import HeroSection from '@/components/HeroSection';
import KopLogoView from '@/components/KopLogoView';
import LoginModal from '@/components/LoginModal';
import OutletsView from '@/components/OutletsView';
import SalesOrdersView from '@/components/SalesOrdersView';
import SuperAdminView from '@/components/SuperAdminView';
import TopNavbar from '@/components/TopNavbar';
import { useOnlineStatus, usePWAInstall } from '@/hooks/use-pwa';
import { exportReportsToExcel, exportReportsToPDF } from '@/lib/export-reports';
import { addDaysISO, computeAnalytics, formatRupiah, getTodayISO } from '@/lib/format';
import {
  INITIAL_AUDIT_LOGS,
  INITIAL_CUSTOMERS,
  INITIAL_KOP_CONFIG,
  INITIAL_ORDERS,
  INITIAL_PRODUCTS,
  INITIAL_TARGET_CONFIG,
  INITIAL_USERS,
} from '@/lib/seed-data';
import type {
  AuditLogEntry,
  CustomerOutlet,
  KopSuratConfig,
  NavTab,
  OrderStatus,
  ParsedOrderDraft,
  SalesOrder,
  TargetConfig,
  UserAccount,
  UserRole,
} from '@/types/erp';

const STORAGE_KEYS = {
  orders: 'lvarasnd_orders_v1',
  customers: 'lvarasnd_customers_v1',
  kop: 'lvarasnd_kop_v1',
  targets: 'lvarasnd_targets_v1',
  users: 'lvarasnd_users_v1',
  audit: 'lvarasnd_audit_v1',
  currentUserId: 'lvarasnd_current_user_v1',
};

function readStored<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function LvaraApp() {
  const [activeTab, setActiveTab] = useState<NavTab>('beranda');
  const [hydrated, setHydrated] = useState(false);

  const [orders, setOrders] = useState<SalesOrder[]>(INITIAL_ORDERS);
  const [customers, setCustomers] = useState<CustomerOutlet[]>(INITIAL_CUSTOMERS);
  const [kop, setKop] = useState<KopSuratConfig>(INITIAL_KOP_CONFIG);
  const [targets, setTargets] = useState<TargetConfig>(INITIAL_TARGET_CONFIG);
  const [users, setUsers] = useState<UserAccount[]>(INITIAL_USERS);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(INITIAL_AUDIT_LOGS);
  const [currentUserId, setCurrentUserId] = useState<string>(INITIAL_USERS[0].id);

  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState('');

  const isOnline = useOnlineStatus();
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();

  // Hydrate from localStorage on mount cleanly without SSR mismatch
  useEffect(() => {
    let cancelled = false;
    Promise.resolve().then(() => {
      if (cancelled) return;
      setOrders(readStored(STORAGE_KEYS.orders, INITIAL_ORDERS));
      setCustomers(readStored(STORAGE_KEYS.customers, INITIAL_CUSTOMERS));
      setKop(readStored(STORAGE_KEYS.kop, INITIAL_KOP_CONFIG));
      setTargets(readStored(STORAGE_KEYS.targets, INITIAL_TARGET_CONFIG));
      setUsers(readStored(STORAGE_KEYS.users, INITIAL_USERS));
      setAuditLogs(readStored(STORAGE_KEYS.audit, INITIAL_AUDIT_LOGS));
      setCurrentUserId(readStored(STORAGE_KEYS.currentUserId, INITIAL_USERS[0].id));
      setHydrated(true);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // Persist states automatically
  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEYS.orders, JSON.stringify(orders));
    } catch {
      // Ignore quota errors gracefully
    }
  }, [orders, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEYS.customers, JSON.stringify(customers));
    } catch {
      // Ignore
    }
  }, [customers, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEYS.kop, JSON.stringify(kop));
    } catch {
      // Ignore
    }
  }, [kop, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEYS.targets, JSON.stringify(targets));
    } catch {
      // Ignore
    }
  }, [targets, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEYS.users, JSON.stringify(users));
    } catch {
      // Ignore
    }
  }, [users, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEYS.audit, JSON.stringify(auditLogs));
    } catch {
      // Ignore
    }
  }, [auditLogs, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEYS.currentUserId, JSON.stringify(currentUserId));
    } catch {
      // Ignore
    }
  }, [currentUserId, hydrated]);

  const currentUser = useMemo(
    () => users.find((u) => u.id === currentUserId) ?? users[0] ?? INITIAL_USERS[0],
    [users, currentUserId],
  );

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 3600);
  };

  const appendAudit = (
    action: string,
    target: string,
    detail: string,
    actor: UserAccount = currentUser,
  ) => {
    const now = new Date();
    const stamp = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
      now.getDate(),
    ).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(
      now.getMinutes(),
    ).padStart(2, '0')}`;
    const entry: AuditLogEntry = {
      id: `aud-${Date.now()}`,
      timestamp: stamp,
      actorName: actor.name,
      actorEmail: actor.email,
      actorRole: actor.role,
      action,
      target,
      detail,
    };
    setAuditLogs((prev) => [entry, ...prev]);
  };

  const handleQuickRoleSwitch = () => {
    const targetRole: UserRole =
      currentUser.role === 'super_admin' ? 'admin' : 'super_admin';
    const nextUser = users.find((u) => u.active && u.role === targetRole);
    if (nextUser) {
      setCurrentUserId(nextUser.id);
      if (targetRole === 'admin' && activeTab === 'pengaturan') {
        setActiveTab('beranda');
      }
      showToast(
        `Beralih ke ${nextUser.name} (${
          nextUser.role === 'super_admin' ? 'SUPER ADMIN' : 'ADMIN'
        })`,
      );
    }
  };

  const handleCreateOrder = (orderInput: Omit<SalesOrder, 'id' | 'soNumber' | 'doNumber'>) => {
    const nextSeq = String(orders.length + 1).padStart(3, '0');
    const soNumber = `SO-2612-${nextSeq}`;
    const doNumber = `DO-2612-${nextSeq}`;
    const newOrder: SalesOrder = {
      ...orderInput,
      id: `so-${Date.now()}`,
      soNumber,
      doNumber,
    };
    setOrders((prev) => [newOrder, ...prev]);
    appendAudit(
      'Buat Sales Order',
      soNumber,
      `Order baru untuk ${newOrder.customerName} senilai ${formatRupiah(newOrder.total)}.`,
    );
    showToast(`Sales Order ${soNumber} berhasil disimpan.`);
  };

  const handleSaveAIDraftOrder = (draft: ParsedOrderDraft) => {
    const matchedCust = customers.find(
      (c) => c.name.toLowerCase() === draft.customerName.toLowerCase(),
    );
    let customerId = matchedCust?.id;

    if (!customerId) {
      const codePrefix = draft.region.slice(0, 3).toUpperCase();
      const newCust: CustomerOutlet = {
        id: `out-${Date.now()}`,
        code: `OUT-${codePrefix}-${String(customers.length + 1).padStart(3, '0')}`,
        name: draft.customerName,
        address: `Area distribusi ${draft.city}`,
        city: draft.city,
        region: draft.region,
        phone: '-',
        picName: 'PIC Outlet',
        creditLimit: 75000000,
        active: true,
      };
      setCustomers((prev) => [newCust, ...prev]);
      customerId = newCust.id;
    }

    const subtotal = draft.items.reduce((s, it) => s + it.qty * it.unitPrice, 0);
    const total = subtotal * (1 - draft.discountPercent / 100);
    const today = getTodayISO();

    handleCreateOrder({
      date: today,
      dueDate: addDaysISO(today, 2),
      customerId,
      customerName: draft.customerName,
      region: draft.region,
      city: draft.city,
      salesman: draft.salesman,
      items: draft.items,
      subtotal,
      discountPercent: draft.discountPercent,
      total,
      status: 'Order Baru',
      notes: draft.notes,
      createdBy: currentUser.name,
    });
  };

  const handleUpdateOrderStatus = (
    orderId: string,
    nextStatus: OrderStatus,
    reason?: string,
  ) => {
    if (nextStatus === 'Retur / Batal' && currentUser.role !== 'super_admin') {
      showToast('Persetujuan retur/batal hanya dapat dilakukan oleh Super Admin.');
      return;
    }

    let targetSo = '';
    setOrders((prev) =>
      prev.map((ord) => {
        if (ord.id !== orderId) return ord;
        targetSo = ord.soNumber;
        const today = getTodayISO();
        return {
          ...ord,
          status: nextStatus,
          deliveredDate: nextStatus === 'Terkirim / Lunas' ? today : ord.deliveredDate,
          onTime:
            nextStatus === 'Terkirim / Lunas'
              ? today <= ord.dueDate
              : ord.onTime,
          returnReason: reason ?? ord.returnReason,
        };
      }),
    );

    appendAudit(
      nextStatus === 'Retur / Batal' ? 'Persetujuan Retur' : 'Update Status Pengiriman',
      targetSo || orderId,
      reason
        ? `Status diubah menjadi ${nextStatus}. Alasan: ${reason}`
        : `Status pengiriman diperbarui menjadi ${nextStatus}.`,
    );
    showToast(`Status ${targetSo} diperbarui menjadi ${nextStatus}.`);
  };

  const handleDeleteOrder = (orderId: string) => {
    if (currentUser.role !== 'super_admin') return;
    const found = orders.find((o) => o.id === orderId);
    setOrders((prev) => prev.filter((o) => o.id !== orderId));
    if (found) {
      appendAudit(
        'Hapus Sales Order',
        found.soNumber,
        `Menghapus order ${found.customerName} (${formatRupiah(found.total)}).`,
      );
      showToast(`Sales Order ${found.soNumber} dihapus.`);
    }
  };

  const handleAddCustomer = (custInput: Omit<CustomerOutlet, 'id' | 'code'>) => {
    const codePrefix = custInput.region.slice(0, 3).toUpperCase();
    const newCust: CustomerOutlet = {
      ...custInput,
      id: `out-${Date.now()}`,
      code: `OUT-${codePrefix}-${String(customers.length + 1).padStart(3, '0')}`,
    };
    setCustomers((prev) => [newCust, ...prev]);
    appendAudit(
      'Tambah Outlet',
      newCust.code,
      `Menambahkan outlet baru ${newCust.name} (${newCust.city}, ${newCust.region}).`,
    );
    showToast(`Outlet ${newCust.name} berhasil ditambahkan.`);
  };

  const handleDeleteCustomer = (id: string) => {
    if (currentUser.role !== 'super_admin') return;
    const found = customers.find((c) => c.id === id);
    setCustomers((prev) => prev.filter((c) => c.id !== id));
    if (found) {
      appendAudit('Hapus Outlet', found.code, `Menghapus outlet ${found.name}.`);
      showToast(`Outlet ${found.name} dihapus.`);
    }
  };

  const handleSaveKop = (nextKop: KopSuratConfig) => {
    if (currentUser.role !== 'super_admin') return;
    setKop(nextKop);
    appendAudit(
      'Perbarui Kop & Logo',
      'KopSuratConfig',
      `Memperbarui kop laporan untuk ${nextKop.companyName}.`,
    );
  };

  const handleResetKop = () => {
    if (currentUser.role !== 'super_admin') return;
    setKop(INITIAL_KOP_CONFIG);
    appendAudit('Reset Kop Laporan', 'KopSuratConfig', 'Mengembalikan kop ke pengaturan awal.');
    showToast('Kop & Logo dikembalikan ke default.');
  };

  const handleSaveTargets = (nextTargets: TargetConfig) => {
    if (currentUser.role !== 'super_admin') return;
    setTargets(nextTargets);
    appendAudit(
      'Perbarui Target & Diskon',
      'TargetConfig',
      `Target bulanan ${formatRupiah(nextTargets.monthlyTarget)}, maks diskon Admin ${
        nextTargets.maxAdminDiscountPercent
      }%.`,
    );
  };

  const handleAddUser = (u: Omit<UserAccount, 'id'>) => {
    if (currentUser.role !== 'super_admin') return;
    const created: UserAccount = { ...u, id: `usr-${Date.now()}` };
    setUsers((prev) => [...prev, created]);
    appendAudit('Tambah Pengguna', created.email, `Menambahkan ${created.name} (${created.role}).`);
    showToast(`Akun ${created.name} ditambahkan.`);
  };

  const handleToggleUserActive = (userId: string) => {
    if (currentUser.role !== 'super_admin') return;
    setUsers((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, active: !u.active } : u)),
    );
    appendAudit('Ubah Status Akun', userId, 'Mengubah status aktif pengguna.');
  };

  const handleChangeUserRole = (userId: string, role: UserRole) => {
    if (currentUser.role !== 'super_admin') return;
    setUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, role } : u)));
    appendAudit('Ubah Role Pengguna', userId, `Mengubah role menjadi ${role}.`);
  };

  const handleResetDemoData = () => {
    if (currentUser.role !== 'super_admin') return;
    setOrders(INITIAL_ORDERS);
    setCustomers(INITIAL_CUSTOMERS);
    setKop(INITIAL_KOP_CONFIG);
    setTargets(INITIAL_TARGET_CONFIG);
    setUsers(INITIAL_USERS);
    setAuditLogs(INITIAL_AUDIT_LOGS);
    setCurrentUserId(INITIAL_USERS[1].id);
    Object.values(STORAGE_KEYS).forEach((k) => window.localStorage.removeItem(k));
    showToast('Seluruh data demo berhasil direset ke kondisi awal.');
  };

  const handleExportExcel = () => {
    const filename = exportReportsToExcel({
      orders,
      customers,
      kop,
      targets,
      auditLogs,
      currentUser,
    });
    appendAudit('Export Excel', filename, 'Mengunduh laporan Sales & Distribution (.xlsx).');
    showToast(`Berhasil mengunduh ${filename}`);
  };

  const handleExportPDF = () => {
    const filename = exportReportsToPDF({
      orders,
      customers,
      kop,
      targets,
      auditLogs,
      currentUser,
    });
    appendAudit('Export PDF', filename, 'Mengunduh laporan resmi berkop surat (.pdf).');
    showToast(`Berhasil mengunduh ${filename}`);
  };

  const homeSummary = useMemo(
    () => computeAnalytics(orders, customers, targets.monthlyTarget),
    [orders, customers, targets.monthlyTarget],
  );

  const maxAllowedDiscount =
    currentUser.role === 'super_admin' ? 50 : targets.maxAdminDiscountPercent;

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F9F7] text-[#0F1F15]">
      <TopNavbar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        currentUser={currentUser}
        onSwitchRoleQuick={handleQuickRoleSwitch}
        onOpenLoginModal={() => setLoginModalOpen(true)}
        isOnline={isOnline}
        pwaInstallable={isInstallable}
        pwaInstalled={isInstalled}
        pwaIsIOS={isIOS}
        onInstallPWA={install}
      />

      {/* Non-intrusive Toast Notification */}
      {toastMsg && (
        <div className="fixed bottom-4 right-4 z-50 max-w-sm rounded-xl border-2 border-[#052E16] bg-[#ECFDF3] px-4 py-3 shadow-lg flex items-center gap-2.5 text-xs font-semibold text-[#052E16]">
          <CheckCircle2 className="w-4 h-4 text-[#15803D] shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}

      <main className="flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
          >
            {activeTab === 'beranda' && (
              <>
                <HeroSection
                  customers={customers}
                  products={INITIAL_PRODUCTS}
                  isOnline={isOnline}
                  maxDiscountAllowed={maxAllowedDiscount}
                  onSaveDraftOrder={handleSaveAIDraftOrder}
                  onNavigateTab={setActiveTab}
                />

                {/* Quick Operational Overview & Export Strip below Feature Cards */}
                <section className="mx-auto max-w-[1160px] px-4 py-10 md:px-6 space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <h2 className="font-pixel text-2xl font-bold text-[#0F1F15]">
                        Ringkasan Operasional Hari Ini
                      </h2>
                      <p className="text-xs sm:text-sm text-[#475A4E]">
                        Data tersimpan otomatis di perangkat (offline-first) atas nama{' '}
                        <strong className="text-[#0F1F15]">{kop.companyName}</strong>.
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={handleExportExcel}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-[#15803D] bg-white px-3.5 py-2 text-xs font-semibold text-[#15803D] hover:bg-[#ECFDF3]"
                      >
                        <FileSpreadsheet className="w-4 h-4" />
                        <span>Export Excel</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleExportPDF}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#15803D] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#052E16]"
                      >
                        <FileText className="w-4 h-4" />
                        <span>Export PDF Berkop</span>
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 tabular-nums">
                    <div className="rounded-2xl border border-[#052E16]/15 bg-white p-4">
                      <p className="text-xs text-[#475A4E] font-medium">Total Omzet Aktif</p>
                      <p className="mt-1 text-xl font-bold text-[#15803D]">
                        {formatRupiah(homeSummary.totalOmzet)}
                      </p>
                    </div>
                    <div className="rounded-2xl border border-[#052E16]/15 bg-white p-4">
                      <p className="text-xs text-[#475A4E] font-medium">Volume Sales Order</p>
                      <p className="mt-1 text-xl font-bold text-[#0F1F15]">
                        {homeSummary.totalOrders} SO
                      </p>
                    </div>
                    <div className="rounded-2xl border border-[#052E16]/15 bg-white p-4">
                      <p className="text-xs text-[#475A4E] font-medium">Ketepatan Kirim (OTD)</p>
                      <p className="mt-1 text-xl font-bold text-[#15803D]">
                        {homeSummary.otdPercent.toFixed(1)}%
                      </p>
                    </div>
                    <div className="rounded-2xl border border-[#052E16]/15 bg-white p-4">
                      <p className="text-xs text-[#475A4E] font-medium">Outlet Terdaftar</p>
                      <p className="mt-1 text-xl font-bold text-[#0F1F15]">
                        {homeSummary.activeOutlets} Toko
                      </p>
                    </div>
                  </div>

                  <div className="rounded-2xl border border-[#052E16]/15 bg-white p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <p className="text-sm font-bold text-[#0F1F15]">
                        Pesanan Terbaru: {orders[0]?.soNumber} — {orders[0]?.customerName}
                      </p>
                      <p className="text-xs text-[#475A4E] mt-0.5 tabular-nums">
                        {orders[0]?.city} ({orders[0]?.region}) · {formatRupiah(orders[0]?.total ?? 0)}{' '}
                        · Status: <strong className="text-[#15803D]">{orders[0]?.status}</strong>
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveTab('orders')}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-[#15803D] hover:text-[#052E16] whitespace-nowrap"
                    >
                      <span>Buka Semua Sales Order</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </section>
              </>
            )}

            {activeTab === 'orders' && (
              <SalesOrdersView
                orders={orders}
                customers={customers}
                products={INITIAL_PRODUCTS}
                kop={kop}
                currentUser={currentUser}
                maxAdminDiscount={targets.maxAdminDiscountPercent}
                onCreateOrder={handleCreateOrder}
                onUpdateStatus={handleUpdateOrderStatus}
                onDeleteOrder={handleDeleteOrder}
                onExportExcel={handleExportExcel}
                onExportPDF={handleExportPDF}
              />
            )}

            {activeTab === 'outlets' && (
              <OutletsView
                customers={customers}
                orders={orders}
                currentUser={currentUser}
                onAddCustomer={handleAddCustomer}
                onDeleteCustomer={handleDeleteCustomer}
              />
            )}

            {activeTab === 'analitik' && (
              <AnalyticsView
                orders={orders}
                customers={customers}
                targets={targets}
                onExportExcel={handleExportExcel}
                onExportPDF={handleExportPDF}
              />
            )}

            {activeTab === 'kop' && (
              <KopLogoView
                kop={kop}
                currentUser={currentUser}
                onSaveKop={handleSaveKop}
                onResetKop={handleResetKop}
                onExportExcel={handleExportExcel}
                onExportPDF={handleExportPDF}
              />
            )}

            {activeTab === 'pengaturan' && (
              <SuperAdminView
                currentUser={currentUser}
                users={users}
                targets={targets}
                auditLogs={auditLogs}
                onSaveTargets={handleSaveTargets}
                onAddUser={handleAddUser}
                onToggleUserActive={handleToggleUserActive}
                onChangeUserRole={handleChangeUserRole}
                onResetDemoData={handleResetDemoData}
                onSwitchToSuperAdmin={() => {
                  const superUsr = users.find((u) => u.active && u.role === 'super_admin');
                  if (superUsr) setCurrentUserId(superUsr.id);
                }}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      <footer className="border-t border-[#052E16]/12 bg-white py-5 mt-8">
        <div className="mx-auto max-w-[1280px] px-4 md:px-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#475A4E]">
          <div>
            <span className="font-pixel text-sm font-bold text-[#052E16]">LvaraS&amp;D</span>{' '}
            <span>· ERP Sales &amp; Distribution Offline-First PWA</span>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => setActiveTab('kop')}
              className="hover:text-[#15803D] font-medium"
            >
              Kop &amp; Logo Laporan
            </button>
            <button
              type="button"
              onClick={() => setLoginModalOpen(true)}
              className="hover:text-[#15803D] font-medium"
            >
              Ganti Akun ({currentUser.role === 'super_admin' ? 'Super Admin' : 'Admin'})
            </button>
          </div>
        </div>
      </footer>

      <LoginModal
        isOpen={loginModalOpen}
        onClose={() => setLoginModalOpen(false)}
        users={users}
        currentUser={currentUser}
        onLoginSuccess={(u) => {
          setCurrentUserId(u.id);
          if (u.role !== 'super_admin' && activeTab === 'pengaturan') {
            setActiveTab('beranda');
          }
          showToast(
            `Berhasil masuk sebagai ${u.name} (${
              u.role === 'super_admin' ? 'SUPER ADMIN' : 'ADMIN'
            })`,
          );
        }}
      />
    </div>
  );
}
