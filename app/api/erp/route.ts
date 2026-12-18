import { NextRequest, NextResponse } from 'next/server';
import {
  deleteCustomerSqlite,
  deleteOrderSqlite,
  getErpStateFromSqlite,
  getSqliteStats,
  insertAuditLogSqlite,
  insertCustomerSqlite,
  insertOrderSqlite,
  insertUserSqlite,
  resetDemoSqlite,
  saveKopSqlite,
  saveTargetsSqlite,
  updateOrderStatusSqlite,
  updateUserSqlite,
} from '@/lib/sqlite';
import type {
  AuditLogEntry,
  CustomerOutlet,
  KopSuratConfig,
  OrderStatus,
  SalesOrder,
  TargetConfig,
  UserAccount,
  UserRole,
} from '@/types/erp';

export const runtime = 'nodejs';

export async function GET() {
  try {
    const state = getErpStateFromSqlite();
    return NextResponse.json(state);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Gagal membaca database SQLite.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const action = body?.action as string | undefined;

    switch (action) {
      case 'create_order': {
        const order = body.order as SalesOrder;
        if (!order?.id || !order?.soNumber) {
          return NextResponse.json({ error: 'Data order tidak valid.' }, { status: 400 });
        }
        insertOrderSqlite(order);
        if (body.audit) insertAuditLogSqlite(body.audit as AuditLogEntry);
        break;
      }

      case 'update_order_status': {
        const { orderId, status, deliveredDate, onTime, reason, audit } = body as {
          orderId: string;
          status: OrderStatus;
          deliveredDate?: string;
          onTime?: boolean;
          reason?: string;
          audit?: AuditLogEntry;
        };
        if (!orderId || !status) {
          return NextResponse.json({ error: 'Parameter status order tidak lengkap.' }, { status: 400 });
        }
        updateOrderStatusSqlite(orderId, status, deliveredDate, onTime, reason);
        if (audit) insertAuditLogSqlite(audit);
        break;
      }

      case 'delete_order': {
        const { orderId, audit } = body as { orderId: string; audit?: AuditLogEntry };
        if (!orderId) {
          return NextResponse.json({ error: 'ID order wajib diisi.' }, { status: 400 });
        }
        deleteOrderSqlite(orderId);
        if (audit) insertAuditLogSqlite(audit);
        break;
      }

      case 'create_customer': {
        const customer = body.customer as CustomerOutlet;
        if (!customer?.id || !customer?.name) {
          return NextResponse.json({ error: 'Data outlet tidak valid.' }, { status: 400 });
        }
        insertCustomerSqlite(customer);
        if (body.audit) insertAuditLogSqlite(body.audit as AuditLogEntry);
        break;
      }

      case 'delete_customer': {
        const { customerId, audit } = body as { customerId: string; audit?: AuditLogEntry };
        if (!customerId) {
          return NextResponse.json({ error: 'ID outlet wajib diisi.' }, { status: 400 });
        }
        deleteCustomerSqlite(customerId);
        if (audit) insertAuditLogSqlite(audit);
        break;
      }

      case 'save_kop': {
        const kop = body.kop as KopSuratConfig;
        if (!kop?.companyName) {
          return NextResponse.json({ error: 'Nama perusahaan pada Kop wajib diisi.' }, { status: 400 });
        }
        saveKopSqlite(kop);
        if (body.audit) insertAuditLogSqlite(body.audit as AuditLogEntry);
        break;
      }

      case 'save_targets': {
        const targets = body.targets as TargetConfig;
        if (!targets) {
          return NextResponse.json({ error: 'Konfigurasi target tidak valid.' }, { status: 400 });
        }
        saveTargetsSqlite(targets);
        if (body.audit) insertAuditLogSqlite(body.audit as AuditLogEntry);
        break;
      }

      case 'create_user': {
        const user = body.user as UserAccount;
        if (!user?.id || !user?.email) {
          return NextResponse.json({ error: 'Data pengguna tidak valid.' }, { status: 400 });
        }
        insertUserSqlite(user);
        if (body.audit) insertAuditLogSqlite(body.audit as AuditLogEntry);
        break;
      }

      case 'toggle_user_active': {
        const { userId, active, audit } = body as {
          userId: string;
          active: boolean;
          audit?: AuditLogEntry;
        };
        updateUserSqlite(userId, { active });
        if (audit) insertAuditLogSqlite(audit);
        break;
      }

      case 'change_user_role': {
        const { userId, role, audit } = body as {
          userId: string;
          role: UserRole;
          audit?: AuditLogEntry;
        };
        updateUserSqlite(userId, { role });
        if (audit) insertAuditLogSqlite(audit);
        break;
      }

      case 'append_audit': {
        const audit = body.audit as AuditLogEntry;
        if (audit?.id) insertAuditLogSqlite(audit);
        break;
      }

      case 'reset_demo': {
        resetDemoSqlite();
        break;
      }

      default:
        return NextResponse.json({ error: 'Aksi SQLite tidak dikenali.' }, { status: 400 });
    }

    return NextResponse.json({ ok: true, sqliteStats: getSqliteStats() });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Gagal menyimpan ke database SQLite.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
