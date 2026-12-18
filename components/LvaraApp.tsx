'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  CheckCircle2,
  Database,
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
import TampilanAsset from '@/components/TampilanAsset';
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
  SqliteStats,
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
  const [sqliteStats, setSqliteStats] = useState<SqliteStats | null>(null);

  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState('');

  const isOnline = useOnlineStatus();
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();

  const syncToSqlite = async (payload: Record<string, unknown>) => {
    try {
      const res = await fetch('/api/erp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        const data = await res.json();
        if (data?.sqliteStats) {
          setSqliteStats(data.sqliteStats as SqliteStats);
        }
      }
    } catch {
      // Offline mode: localStorage already caches changes cleanly
    }
  };

  // Hydrate from SQLite when online, falling back seamlessly to localStorage
  useEffect(() => {
    let cancelled = false;
    const initLoad = async () => {
      try {
        const res = await fetch('/api/erp', { cache: 'no-store' });
        if (res.ok && !cancelled) {
          const dbData = await res.json();
          if (Array.isArray(dbData.orders)) setOrders(dbData.orders);
          if (Array.isArray(dbData.customers)) setCustomers(dbData.customers);
          if (dbData.kop) setKop(dbData.kop);
          if (dbData.targets) setTargets(dbData.targets);
          if (Array.isArray(dbData.users)) setUsers(dbData.users);
          if (Array.isArray(dbData.auditLogs)) setAuditLogs(dbData.auditLogs);
          if (dbData.sqliteStats) setSqliteStats(dbData.sqliteStats as SqliteStats);
          setCurrentUserId(readStored(STORAGE_KEYS.currentUserId, INITIAL_USERS[0].id));
          setHydrated(true);
          return;
        }
      } catch {
        // Fallback to localStorage below
      }
      if (cancelled) return;
      setOrders(readStored(STORAGE_KEYS.orders, INITIAL_ORDERS));
      setCustomers(readStored(STORAGE_KEYS.customers, INITIAL_CUSTOMERS));
      setKop(readStored(STORAGE_KEYS.kop, INITIAL_KOP_CONFIG));
      setTargets(readStored(STORAGE_KEYS.targets, INITIAL_TARGET_CONFIG));
      setUsers(readStored(STORAGE_KEYS.users, INITIAL_USERS));
      setAuditLogs(readStored(STORAGE_KEYS.audit, INITIAL_AUDIT_LOGS));
      setCurrentUserId(readStored(STORAGE_KEYS.currentUserId, INITIAL_USERS[0].id));
      setHydrated(true);
    };
    initLoad();
    return () => {
      cancelled = true;
    };
  }, []);

  // Persist states automatically to localStorage as offline-first cache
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

  const makeAuditEntry = (
    action: string,
    target: string,
    detail: string,
    actor: UserAccount = currentUser,
  ): AuditLogEntry => {
    const now = new Date();
    const stamp = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
      now.getDate(),
    ).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(
      now.getMinutes(),
    ).padStart(2, '0')}`;
    return {
      id: `aud-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      timestamp: stamp,
      actorName: actor.name,
      actorEmail: actor.email,
      actorRole: actor.role,
      action,
      target,
      detail,
    };
  };

  const appendAudit = (
    action: string,
    target: string,
    detail: string,
    syncStandalone = false,
    actor: UserAccount = currentUser,
  ): AuditLogEntry => {
    const entry = makeAuditEntry(action, target, detail, actor);
    setAuditLogs((prev) => [entry, ...prev]);
    if (syncStandalone) {
      void syncToSqlite({ action: 'append_audit', audit: entry });
    }
    return entry;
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
    const audit = appendAudit(
      'Buat Sales Order',
      soNumber,
      `Order baru untuk ${newOrder.customerName} senilai ${formatRupiah(newOrder.total)}.`,
    );
    void syncToSqlite({ action: 'create_order', order: newOrder, audit });
    showToast(`Sales Order ${soNumber} berhasil disimpan ke SQLite.`);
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
      void syncToSqlite({ action: 'create_customer', customer: newCust });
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

    const existing = orders.find((o) => o.id === orderId);
    const today = getTodayISO();
    const deliveredDate = nextStatus === 'Terkirim / Lunas' ? today : existing?.deliveredDate;
    const onTime =
      nextStatus === 'Terkirim / Lunas'
        ? today <= (existing?.dueDate ?? today)
        : existing?.onTime;

    setOrders((prev) =>
      prev.map((ord) => {
        if (ord.id !== orderId) return ord;
        return {
          ...ord,
          status: nextStatus,
          deliveredDate,
          onTime,
          returnReason: reason ?? ord.returnReason,
        };
      }),
    );

    const targetSo = existing?.soNumber || orderId;
    const audit = appendAudit(
      nextStatus === 'Retur / Batal' ? 'Persetujuan Retur' : 'Update Status Pengiriman',
      targetSo,
      reason
        ? `Status diubah menjadi ${nextStatus}. Alasan: ${reason}`
        : `Status pengiriman diperbarui menjadi ${nextStatus}.`,
    );
    void syncToSqlite({
      action: 'update_order_status',
      orderId,
      status: nextStatus,
      deliveredDate,
      onTime,
      reason,
      audit,
    });
    showToast(`Status ${targetSo} diperbarui menjadi ${nextStatus}.`);
  };

  const handleDeleteOrder = (orderId: string) => {
    if (currentUser.role !== 'super_admin') return;
    const found = orders.find((o) => o.id === orderId);
    setOrders((prev) => prev.filter((o) => o.id !== orderId));
    if (found) {
      const audit = appendAudit(
        'Hapus Sales Order',
        found.soNumber,
        `Menghapus order ${found.customerName} (${formatRupiah(found.total)}).`,
      );
      void syncToSqlite({ action: 'delete_order', orderId, audit });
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
    const audit = appendAudit(
      'Tambah Outlet',
      newCust.code,
      `Menambahkan outlet baru ${newCust.name} (${newCust.city}, ${newCust.region}).`,
    );
    void syncToSqlite({ action: 'create_customer', customer: newCust, audit });
    showToast(`Outlet ${newCust.name} berhasil ditambahkan.`);
  };

  const handleDeleteCustomer = (id: string) => {
    if (currentUser.role !== 'super_admin') return;
    const found = customers.find((c) => c.id === id);
    setCustomers((prev) => prev.filter((c) => c.id !== id));
    if (found) {
      const audit = appendAudit('Hapus Outlet', found.code, `Menghapus outlet ${found.name}.`);
      void syncToSqlite({ action: 'delete_customer', customerId: id, audit });
      showToast(`Outlet ${found.name} dihapus.`);
    }
  };

  const handleSaveKop = (nextKop: KopSuratConfig) => {
    if (currentUser.role !== 'super_admin') return;
    setKop(nextKop);
    const audit = appendAudit(
      'Perbarui Kop & Logo',
      'KopSuratConfig',
      `Memperbarui kop laporan untuk ${nextKop.companyName}.`,
    );
    void syncToSqlite({ action: 'save_kop', kop: nextKop, audit });
  };

  const handleResetKop = () => {
    if (currentUser.role !== 'super_admin') return;
    setKop(INITIAL_KOP_CONFIG);
    const audit = appendAudit(
      'Reset Kop Laporan',
      'KopSuratConfig',
      'Mengembalikan kop ke pengaturan awal.',
    );
    void syncToSqlite({ action: 'save_kop', kop: INITIAL_KOP_CONFIG, audit });
    showToast('Kop & Logo dikembalikan ke default.');
  };

  const handleSaveTargets = (nextTargets: TargetConfig) => {
    if (currentUser.role !== 'super_admin') return;
    setTargets(nextTargets);
    const audit = appendAudit(
      'Perbarui Target & Diskon',
      'TargetConfig',
      `Target bulanan ${formatRupiah(nextTargets.monthlyTarget)}, maks diskon Admin ${
        nextTargets.maxAdminDiscountPercent
      }%.`,
    );
    void syncToSqlite({ action: 'save_targets', targets: nextTargets, audit });
  };

  const handleAddUser = (u: Omit<UserAccount, 'id'>) => {
    if (currentUser.role !== 'super_admin') return;
    const created: UserAccount = { ...u, id: `usr-${Date.now()}` };
    setUsers((prev) => [...prev, created]);
    const audit = appendAudit(
      'Tambah Pengguna',
      created.email,
      `Menambahkan ${created.name} (${created.role}).`,
    );
    void syncToSqlite({ action: 'create_user', user: created, audit });
    showToast(`Akun ${created.name} ditambahkan.`);
  };

  const handleToggleUserActive = (userId: string) => {
    if (currentUser.role !== 'super_admin') return;
    const existing = users.find((u) => u.id === userId);
    const nextActive = existing ? !existing.active : true;
    setUsers((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, active: !u.active } : u)),
    );
    const audit = appendAudit('Ubah Status Akun', userId, 'Mengubah status aktif pengguna.');
    void syncToSqlite({ action: 'toggle_user_active', userId, active: nextActive, audit });
  };

  const handleChangeUserRole = (userId: string, role: UserRole) => {
    if (currentUser.role !== 'super_admin') return;
    setUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, role } : u)));
    const audit = appendAudit('Ubah Role Pengguna', userId, `Mengubah role menjadi ${role}.`);
    void syncToSqlite({ action: 'change_user_role', userId, role, audit });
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
    void syncToSqlite({ action: 'reset_demo' });
    showToast('Seluruh data demo SQLite & lokal berhasil direset.');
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
    appendAudit('Export Excel', filename, 'Mengunduh laporan Sales & Distribution (.xlsx).', true);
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
    appendAudit('Export PDF', filename, 'Mengunduh laporan resmi berkop surat (.pdf).', true);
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
                        Tersinkron ke SQLite (<code className="text-[#15803D]">data/lvarasnd.db</code>) &amp;
                        cache offline atas nama <strong className="text-[#0F1F15]">{kop.companyName}</strong>.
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

            {activeTab === 'aset' && <TampilanAsset sqliteStats={sqliteStats} />}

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
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-pixel text-sm font-bold text-[#052E16]">LvaraS&amp;D</span>
            <span>· ERP Sales &amp; Distribution PWA + SQLite</span>
            {sqliteStats && (
              <span className="inline-flex items-center gap-1 text-[#15803D] font-semibold">
                <Database className="w-3.5 h-3.5" />
                <span>{sqliteStats.dbPath}</span>
              </span>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => setActiveTab('aset')}
              className="hover:text-[#15803D] font-medium"
            >
              Tampilan Asset (PNG)
            </button>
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
