export type UserRole = 'admin' | 'super_admin';

export type RegionName = 'Jabodetabek' | 'Jawa Barat' | 'Jawa Tengah' | 'Jawa Timur';

export type OrderStatus =
  | 'Order Baru'
  | 'Diproses Gudang'
  | 'Dalam Pengiriman'
  | 'Terkirim / Lunas'
  | 'Retur / Batal';

export type NavTab =
  | 'beranda'
  | 'orders'
  | 'outlets'
  | 'analitik'
  | 'kop'
  | 'aset'
  | 'pengaturan';

export interface SqliteStats {
  engine: string;
  dbPath: string;
  counts: {
    orders: number;
    customers: number;
    products: number;
    users: number;
    auditLogs: number;
  };
}

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  pin: string;
  role: UserRole;
  area: string;
  active: boolean;
}

export interface CustomerOutlet {
  id: string;
  code: string;
  name: string;
  address: string;
  city: string;
  region: RegionName;
  phone: string;
  picName: string;
  creditLimit: number;
  active: boolean;
}

export interface ProductSKU {
  sku: string;
  name: string;
  category: string;
  unit: string;
  price: number;
  stock: number;
}

export interface OrderItem {
  sku: string;
  productName: string;
  qty: number;
  unit: string;
  unitPrice: number;
  returnedQty?: number;
}

export interface SalesOrder {
  id: string;
  soNumber: string;
  doNumber: string;
  date: string; // YYYY-MM-DD
  dueDate: string; // YYYY-MM-DD
  deliveredDate?: string; // YYYY-MM-DD
  onTime?: boolean;
  customerId: string;
  customerName: string;
  region: RegionName;
  city: string;
  salesman: string;
  items: OrderItem[];
  subtotal: number;
  discountPercent: number;
  total: number;
  status: OrderStatus;
  notes: string;
  createdBy: string;
  returnReason?: string;
}

export interface KopSuratConfig {
  companyName: string;
  tagline: string;
  address: string;
  phone: string;
  email: string;
  website: string;
  npwp: string;
  logoBase64: string;
  cityIssued: string;
  signatoryRole: string;
  signatoryName: string;
}

export interface TargetConfig {
  monthlyTarget: number;
  maxAdminDiscountPercent: number;
  regionTargets: Record<RegionName, number>;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  actorName: string;
  actorEmail: string;
  actorRole: UserRole;
  action: string;
  target: string;
  detail: string;
}

export interface ParsedOrderDraft {
  customerName: string;
  city: string;
  region: RegionName;
  salesman: string;
  items: OrderItem[];
  discountPercent: number;
  notes: string;
  routeSummary: string;
  source: 'gemini' | 'offline-local';
}
