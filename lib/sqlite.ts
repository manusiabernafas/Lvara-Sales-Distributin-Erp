import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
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
  OrderItem,
  OrderStatus,
  ProductSKU,
  RegionName,
  SalesOrder,
  TargetConfig,
  UserAccount,
  UserRole,
} from '@/types/erp';

const require = createRequire(import.meta.url);
const { DatabaseSync } = require('node:sqlite') as typeof import('node:sqlite');

const DB_DIR = path.join(process.cwd(), 'data');
const DB_PATH = path.join(DB_DIR, 'lvarasnd.db');

let dbInstance: InstanceType<typeof DatabaseSync> | null = null;

function getDb() {
  if (dbInstance) return dbInstance;
  if (!fs.existsSync(DB_DIR)) {
    fs.mkdirSync(DB_DIR, { recursive: true });
  }
  const db = new DatabaseSync(DB_PATH);
  db.exec('PRAGMA journal_mode = WAL;');
  db.exec('PRAGMA foreign_keys = ON;');

  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      pin TEXT NOT NULL,
      role TEXT NOT NULL,
      area TEXT NOT NULL,
      active INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS customers (
      id TEXT PRIMARY KEY,
      code TEXT NOT NULL,
      name TEXT NOT NULL,
      address TEXT NOT NULL,
      city TEXT NOT NULL,
      region TEXT NOT NULL,
      phone TEXT NOT NULL,
      picName TEXT NOT NULL,
      creditLimit INTEGER NOT NULL,
      active INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS products (
      sku TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      unit TEXT NOT NULL,
      price INTEGER NOT NULL,
      stock INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS sales_orders (
      id TEXT PRIMARY KEY,
      soNumber TEXT NOT NULL,
      doNumber TEXT NOT NULL,
      date TEXT NOT NULL,
      dueDate TEXT NOT NULL,
      deliveredDate TEXT,
      onTime INTEGER,
      customerId TEXT NOT NULL,
      customerName TEXT NOT NULL,
      region TEXT NOT NULL,
      city TEXT NOT NULL,
      salesman TEXT NOT NULL,
      itemsJson TEXT NOT NULL,
      subtotal REAL NOT NULL,
      discountPercent REAL NOT NULL,
      total REAL NOT NULL,
      status TEXT NOT NULL,
      notes TEXT NOT NULL,
      createdBy TEXT NOT NULL,
      returnReason TEXT,
      createdAt INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS kop_config (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      companyName TEXT NOT NULL,
      tagline TEXT NOT NULL,
      address TEXT NOT NULL,
      phone TEXT NOT NULL,
      email TEXT NOT NULL,
      website TEXT NOT NULL,
      npwp TEXT NOT NULL,
      logoBase64 TEXT NOT NULL,
      cityIssued TEXT NOT NULL,
      signatoryRole TEXT NOT NULL,
      signatoryName TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS target_config (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      monthlyTarget INTEGER NOT NULL,
      maxAdminDiscountPercent INTEGER NOT NULL,
      regionTargetsJson TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS audit_logs (
      id TEXT PRIMARY KEY,
      timestamp TEXT NOT NULL,
      actorName TEXT NOT NULL,
      actorEmail TEXT NOT NULL,
      actorRole TEXT NOT NULL,
      action TEXT NOT NULL,
      target TEXT NOT NULL,
      detail TEXT NOT NULL,
      createdAt INTEGER NOT NULL DEFAULT 0
    );
  `);

  dbInstance = db;
  seedIfEmpty(db);
  return db;
}

function seedIfEmpty(db: InstanceType<typeof DatabaseSync>) {
  const userCountRow = db.prepare('SELECT COUNT(*) as cnt FROM users').get();
  const hasUsers = Number(userCountRow?.cnt ?? 0) > 0;
  if (hasUsers) return;

  seedAllData(db);
}

function seedAllData(db: InstanceType<typeof DatabaseSync>) {
  const insertUser = db.prepare(
    'INSERT OR REPLACE INTO users (id, name, email, pin, role, area, active) VALUES (?, ?, ?, ?, ?, ?, ?)',
  );
  for (const u of INITIAL_USERS) {
    insertUser.run(u.id, u.name, u.email, u.pin, u.role, u.area, u.active ? 1 : 0);
  }

  const insertCustomer = db.prepare(
    'INSERT OR REPLACE INTO customers (id, code, name, address, city, region, phone, picName, creditLimit, active) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
  );
  for (const c of INITIAL_CUSTOMERS) {
    insertCustomer.run(
      c.id,
      c.code,
      c.name,
      c.address,
      c.city,
      c.region,
      c.phone,
      c.picName,
      c.creditLimit,
      c.active ? 1 : 0,
    );
  }

  const insertProduct = db.prepare(
    'INSERT OR REPLACE INTO products (sku, name, category, unit, price, stock) VALUES (?, ?, ?, ?, ?, ?)',
  );
  for (const p of INITIAL_PRODUCTS) {
    insertProduct.run(p.sku, p.name, p.category, p.unit, p.price, p.stock);
  }

  const insertOrder = db.prepare(`
    INSERT OR REPLACE INTO sales_orders (
      id, soNumber, doNumber, date, dueDate, deliveredDate, onTime,
      customerId, customerName, region, city, salesman, itemsJson,
      subtotal, discountPercent, total, status, notes, createdBy, returnReason, createdAt
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  INITIAL_ORDERS.forEach((o, idx) => {
    insertOrder.run(
      o.id,
      o.soNumber,
      o.doNumber,
      o.date,
      o.dueDate,
      o.deliveredDate ?? null,
      o.onTime === undefined ? null : o.onTime ? 1 : 0,
      o.customerId,
      o.customerName,
      o.region,
      o.city,
      o.salesman,
      JSON.stringify(o.items),
      o.subtotal,
      o.discountPercent,
      o.total,
      o.status,
      o.notes,
      o.createdBy,
      o.returnReason ?? null,
      INITIAL_ORDERS.length - idx,
    );
  });

  db.prepare(`
    INSERT OR REPLACE INTO kop_config (
      id, companyName, tagline, address, phone, email, website, npwp,
      logoBase64, cityIssued, signatoryRole, signatoryName
    ) VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    INITIAL_KOP_CONFIG.companyName,
    INITIAL_KOP_CONFIG.tagline,
    INITIAL_KOP_CONFIG.address,
    INITIAL_KOP_CONFIG.phone,
    INITIAL_KOP_CONFIG.email,
    INITIAL_KOP_CONFIG.website,
    INITIAL_KOP_CONFIG.npwp,
    INITIAL_KOP_CONFIG.logoBase64,
    INITIAL_KOP_CONFIG.cityIssued,
    INITIAL_KOP_CONFIG.signatoryRole,
    INITIAL_KOP_CONFIG.signatoryName,
  );

  db.prepare(`
    INSERT OR REPLACE INTO target_config (
      id, monthlyTarget, maxAdminDiscountPercent, regionTargetsJson
    ) VALUES (1, ?, ?, ?)
  `).run(
    INITIAL_TARGET_CONFIG.monthlyTarget,
    INITIAL_TARGET_CONFIG.maxAdminDiscountPercent,
    JSON.stringify(INITIAL_TARGET_CONFIG.regionTargets),
  );

  const insertAudit = db.prepare(`
    INSERT OR REPLACE INTO audit_logs (
      id, timestamp, actorName, actorEmail, actorRole, action, target, detail, createdAt
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  INITIAL_AUDIT_LOGS.forEach((a, idx) => {
    insertAudit.run(
      a.id,
      a.timestamp,
      a.actorName,
      a.actorEmail,
      a.actorRole,
      a.action,
      a.target,
      a.detail,
      INITIAL_AUDIT_LOGS.length - idx,
    );
  });
}

export interface SqliteStats {
  engine: 'SQLite (node:sqlite)';
  dbPath: string;
  counts: {
    orders: number;
    customers: number;
    products: number;
    users: number;
    auditLogs: number;
  };
}

export function getSqliteStats(): SqliteStats {
  const db = getDb();
  const orders = Number(db.prepare('SELECT COUNT(*) as cnt FROM sales_orders').get()?.cnt ?? 0);
  const customers = Number(db.prepare('SELECT COUNT(*) as cnt FROM customers').get()?.cnt ?? 0);
  const products = Number(db.prepare('SELECT COUNT(*) as cnt FROM products').get()?.cnt ?? 0);
  const users = Number(db.prepare('SELECT COUNT(*) as cnt FROM users').get()?.cnt ?? 0);
  const auditLogs = Number(db.prepare('SELECT COUNT(*) as cnt FROM audit_logs').get()?.cnt ?? 0);

  return {
    engine: 'SQLite (node:sqlite)',
    dbPath: 'data/lvarasnd.db',
    counts: { orders, customers, products, users, auditLogs },
  };
}

export function getErpStateFromSqlite(): {
  users: UserAccount[];
  customers: CustomerOutlet[];
  products: ProductSKU[];
  orders: SalesOrder[];
  kop: KopSuratConfig;
  targets: TargetConfig;
  auditLogs: AuditLogEntry[];
  sqliteStats: SqliteStats;
} {
  const db = getDb();

  const users: UserAccount[] = db
    .prepare('SELECT id, name, email, pin, role, area, active FROM users')
    .all()
    .map((r) => ({
      id: String(r.id),
      name: String(r.name),
      email: String(r.email),
      pin: String(r.pin),
      role: String(r.role) as UserRole,
      area: String(r.area),
      active: Number(r.active) === 1,
    }));

  const customers: CustomerOutlet[] = db
    .prepare(
      'SELECT id, code, name, address, city, region, phone, picName, creditLimit, active FROM customers',
    )
    .all()
    .map((r) => ({
      id: String(r.id),
      code: String(r.code),
      name: String(r.name),
      address: String(r.address),
      city: String(r.city),
      region: String(r.region) as RegionName,
      phone: String(r.phone),
      picName: String(r.picName),
      creditLimit: Number(r.creditLimit),
      active: Number(r.active) === 1,
    }));

  const products: ProductSKU[] = db
    .prepare('SELECT sku, name, category, unit, price, stock FROM products')
    .all()
    .map((r) => ({
      sku: String(r.sku),
      name: String(r.name),
      category: String(r.category),
      unit: String(r.unit),
      price: Number(r.price),
      stock: Number(r.stock),
    }));

  const orders: SalesOrder[] = db
    .prepare(
      'SELECT id, soNumber, doNumber, date, dueDate, deliveredDate, onTime, customerId, customerName, region, city, salesman, itemsJson, subtotal, discountPercent, total, status, notes, createdBy, returnReason FROM sales_orders ORDER BY createdAt DESC, date DESC',
    )
    .all()
    .map((r) => ({
      id: String(r.id),
      soNumber: String(r.soNumber),
      doNumber: String(r.doNumber),
      date: String(r.date),
      dueDate: String(r.dueDate),
      deliveredDate: r.deliveredDate ? String(r.deliveredDate) : undefined,
      onTime: r.onTime === null || r.onTime === undefined ? undefined : Number(r.onTime) === 1,
      customerId: String(r.customerId),
      customerName: String(r.customerName),
      region: String(r.region) as RegionName,
      city: String(r.city),
      salesman: String(r.salesman),
      items: JSON.parse(String(r.itemsJson)) as OrderItem[],
      subtotal: Number(r.subtotal),
      discountPercent: Number(r.discountPercent),
      total: Number(r.total),
      status: String(r.status) as OrderStatus,
      notes: String(r.notes),
      createdBy: String(r.createdBy),
      returnReason: r.returnReason ? String(r.returnReason) : undefined,
    }));

  const kopRow = db
    .prepare(
      'SELECT companyName, tagline, address, phone, email, website, npwp, logoBase64, cityIssued, signatoryRole, signatoryName FROM kop_config WHERE id = 1',
    )
    .get();
  const kop: KopSuratConfig = kopRow
    ? {
        companyName: String(kopRow.companyName),
        tagline: String(kopRow.tagline),
        address: String(kopRow.address),
        phone: String(kopRow.phone),
        email: String(kopRow.email),
        website: String(kopRow.website),
        npwp: String(kopRow.npwp),
        logoBase64: String(kopRow.logoBase64),
        cityIssued: String(kopRow.cityIssued),
        signatoryRole: String(kopRow.signatoryRole),
        signatoryName: String(kopRow.signatoryName),
      }
    : INITIAL_KOP_CONFIG;

  const targetRow = db
    .prepare(
      'SELECT monthlyTarget, maxAdminDiscountPercent, regionTargetsJson FROM target_config WHERE id = 1',
    )
    .get();
  const targets: TargetConfig = targetRow
    ? {
        monthlyTarget: Number(targetRow.monthlyTarget),
        maxAdminDiscountPercent: Number(targetRow.maxAdminDiscountPercent),
        regionTargets: JSON.parse(String(targetRow.regionTargetsJson)) as Record<
          RegionName,
          number
        >,
      }
    : INITIAL_TARGET_CONFIG;

  const auditLogs: AuditLogEntry[] = db
    .prepare(
      'SELECT id, timestamp, actorName, actorEmail, actorRole, action, target, detail FROM audit_logs ORDER BY createdAt DESC, timestamp DESC',
    )
    .all()
    .map((r) => ({
      id: String(r.id),
      timestamp: String(r.timestamp),
      actorName: String(r.actorName),
      actorEmail: String(r.actorEmail),
      actorRole: String(r.actorRole) as UserRole,
      action: String(r.action),
      target: String(r.target),
      detail: String(r.detail),
    }));

  return {
    users,
    customers,
    products,
    orders,
    kop,
    targets,
    auditLogs,
    sqliteStats: getSqliteStats(),
  };
}

export function insertOrderSqlite(order: SalesOrder) {
  const db = getDb();
  db.prepare(`
    INSERT OR REPLACE INTO sales_orders (
      id, soNumber, doNumber, date, dueDate, deliveredDate, onTime,
      customerId, customerName, region, city, salesman, itemsJson,
      subtotal, discountPercent, total, status, notes, createdBy, returnReason, createdAt
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    order.id,
    order.soNumber,
    order.doNumber,
    order.date,
    order.dueDate,
    order.deliveredDate ?? null,
    order.onTime === undefined ? null : order.onTime ? 1 : 0,
    order.customerId,
    order.customerName,
    order.region,
    order.city,
    order.salesman,
    JSON.stringify(order.items),
    order.subtotal,
    order.discountPercent,
    order.total,
    order.status,
    order.notes,
    order.createdBy,
    order.returnReason ?? null,
    Date.now(),
  );
}

export function updateOrderStatusSqlite(
  orderId: string,
  status: OrderStatus,
  deliveredDate?: string,
  onTime?: boolean,
  returnReason?: string,
) {
  const db = getDb();
  db.prepare(`
    UPDATE sales_orders
    SET status = ?,
        deliveredDate = COALESCE(?, deliveredDate),
        onTime = COALESCE(?, onTime),
        returnReason = COALESCE(?, returnReason)
    WHERE id = ?
  `).run(
    status,
    deliveredDate ?? null,
    onTime === undefined ? null : onTime ? 1 : 0,
    returnReason ?? null,
    orderId,
  );
}

export function deleteOrderSqlite(orderId: string) {
  const db = getDb();
  db.prepare('DELETE FROM sales_orders WHERE id = ?').run(orderId);
}

export function insertCustomerSqlite(c: CustomerOutlet) {
  const db = getDb();
  db.prepare(
    'INSERT OR REPLACE INTO customers (id, code, name, address, city, region, phone, picName, creditLimit, active) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
  ).run(
    c.id,
    c.code,
    c.name,
    c.address,
    c.city,
    c.region,
    c.phone,
    c.picName,
    c.creditLimit,
    c.active ? 1 : 0,
  );
}

export function deleteCustomerSqlite(customerId: string) {
  const db = getDb();
  db.prepare('DELETE FROM customers WHERE id = ?').run(customerId);
}

export function saveKopSqlite(kop: KopSuratConfig) {
  const db = getDb();
  db.prepare(`
    INSERT OR REPLACE INTO kop_config (
      id, companyName, tagline, address, phone, email, website, npwp,
      logoBase64, cityIssued, signatoryRole, signatoryName
    ) VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    kop.companyName,
    kop.tagline,
    kop.address,
    kop.phone,
    kop.email,
    kop.website,
    kop.npwp,
    kop.logoBase64,
    kop.cityIssued,
    kop.signatoryRole,
    kop.signatoryName,
  );
}

export function saveTargetsSqlite(targets: TargetConfig) {
  const db = getDb();
  db.prepare(`
    INSERT OR REPLACE INTO target_config (
      id, monthlyTarget, maxAdminDiscountPercent, regionTargetsJson
    ) VALUES (1, ?, ?, ?)
  `).run(
    targets.monthlyTarget,
    targets.maxAdminDiscountPercent,
    JSON.stringify(targets.regionTargets),
  );
}

export function insertUserSqlite(u: UserAccount) {
  const db = getDb();
  db.prepare(
    'INSERT OR REPLACE INTO users (id, name, email, pin, role, area, active) VALUES (?, ?, ?, ?, ?, ?, ?)',
  ).run(u.id, u.name, u.email, u.pin, u.role, u.area, u.active ? 1 : 0);
}

export function updateUserSqlite(
  userId: string,
  patch: { active?: boolean; role?: UserRole },
) {
  const db = getDb();
  if (patch.active !== undefined) {
    db.prepare('UPDATE users SET active = ? WHERE id = ?').run(patch.active ? 1 : 0, userId);
  }
  if (patch.role !== undefined) {
    db.prepare('UPDATE users SET role = ? WHERE id = ?').run(patch.role, userId);
  }
}

export function insertAuditLogSqlite(entry: AuditLogEntry) {
  const db = getDb();
  db.prepare(`
    INSERT OR REPLACE INTO audit_logs (
      id, timestamp, actorName, actorEmail, actorRole, action, target, detail, createdAt
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    entry.id,
    entry.timestamp,
    entry.actorName,
    entry.actorEmail,
    entry.actorRole,
    entry.action,
    entry.target,
    entry.detail,
    Date.now(),
  );
}

export function resetDemoSqlite() {
  const db = getDb();
  db.exec(`
    DELETE FROM sales_orders;
    DELETE FROM customers;
    DELETE FROM products;
    DELETE FROM users;
    DELETE FROM kop_config;
    DELETE FROM target_config;
    DELETE FROM audit_logs;
  `);
  seedAllData(db);
}
