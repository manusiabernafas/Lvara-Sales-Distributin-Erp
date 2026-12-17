import type {
  CustomerOutlet,
  OrderItem,
  ParsedOrderDraft,
  ProductSKU,
  RegionName,
  SalesOrder,
} from '@/types/erp';

export function formatRupiah(value: number): string {
  const rounded = Math.round(value);
  return `Rp ${rounded.toLocaleString('id-ID')}`;
}

export function formatRupiahShort(value: number): string {
  if (value >= 1_000_000_000) {
    return `Rp ${(value / 1_000_000_000).toFixed(2).replace('.', ',')} M`;
  }
  if (value >= 1_000_000) {
    return `Rp ${(value / 1_000_000).toFixed(1).replace('.', ',')} Jt`;
  }
  return formatRupiah(value);
}

export function formatTanggalID(dateStr?: string): string {
  if (!dateStr) return '-';
  const parsed = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function getTodayISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDaysISO(baseISO: string, days: number): string {
  const dt = new Date(`${baseISO}T00:00:00`);
  dt.setDate(dt.getDate() + days);
  const y = dt.getFullYear();
  const m = String(dt.getMonth() + 1).padStart(2, '0');
  const d = String(dt.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

const CITY_TO_REGION: Array<{ keywords: string[]; city: string; region: RegionName }> = [
  { keywords: ['jakarta', 'bekasi', 'depok', 'tangerang', 'bogor'], city: 'Jakarta', region: 'Jabodetabek' },
  { keywords: ['bandung', 'cirebon', 'sukabumi', 'tasikmalaya', 'karawang', 'garut'], city: 'Bandung', region: 'Jawa Barat' },
  { keywords: ['semarang', 'solo', 'surakarta', 'magelang', 'tegal', 'purwokerto', 'jogja', 'yogyakarta'], city: 'Semarang', region: 'Jawa Tengah' },
  { keywords: ['malang', 'surabaya', 'sidoarjo', 'kediri', 'jember', 'madiun', 'gresik'], city: 'Malang', region: 'Jawa Timur' },
];

export function parseOrderLocally(
  prompt: string,
  customers: CustomerOutlet[],
  products: ProductSKU[],
): ParsedOrderDraft {
  const lower = prompt.toLowerCase();

  // Match customer from known database
  const matchedCustomer = customers.find((c) => {
    const cleanName = c.name.toLowerCase().replace(/^(toko|cv|ud|pt|depot)\s+/i, '');
    return lower.includes(c.name.toLowerCase()) || lower.includes(cleanName);
  });

  // Detect city / region
  let detectedCity = matchedCustomer?.city || 'Malang';
  let detectedRegion: RegionName = matchedCustomer?.region || 'Jawa Timur';

  for (const entry of CITY_TO_REGION) {
    const hit = entry.keywords.find((kw) => lower.includes(kw));
    if (hit) {
      detectedCity = hit.charAt(0).toUpperCase() + hit.slice(1);
      detectedRegion = entry.region;
      break;
    }
  }

  // Extract customer name if not in DB
  let customerName = matchedCustomer?.name || '';
  if (!customerName) {
    const tokoMatch = prompt.match(/(?:dari|untuk|ke|outlet)\s+((?:Toko|CV|UD|PT|Depot)\s+[A-Za-z0-9\s]{2,32}?)(?=\s+(?:kirim|ke|sebanyak|qty|@|,|$))/i);
    if (tokoMatch && tokoMatch[1]) {
      customerName = tokoMatch[1].trim();
    } else {
      customerName = `Toko Mitra ${detectedCity}`;
    }
  }

  // Extract quantity
  const qtyMatch = prompt.match(/(\d+)\s*(?:dus|karton|box|ctn|pak|pack|pcs)?/i);
  const parsedQty = qtyMatch ? Math.max(1, Math.min(5000, parseInt(qtyMatch[1], 10))) : 25;

  // Match product SKU
  let matchedProduct = products[0];
  if (lower.includes('teh')) {
    matchedProduct = products.find((p) => p.sku === 'SKU-TEH-02') || products[0];
  } else if (lower.includes('kopi')) {
    matchedProduct = products.find((p) => p.sku === 'SKU-KOPI-03') || products[0];
  } else if (lower.includes('keripik') || lower.includes('snack')) {
    matchedProduct = products.find((p) => p.sku === 'SKU-SNK-04') || products[0];
  } else if (lower.includes('biskuit')) {
    matchedProduct = products.find((p) => p.sku === 'SKU-BIS-05') || products[0];
  } else if (lower.includes('minyak')) {
    matchedProduct = products.find((p) => p.sku === 'SKU-MYK-06') || products[0];
  }

  const items: OrderItem[] = [
    {
      sku: matchedProduct.sku,
      productName: matchedProduct.name,
      qty: parsedQty,
      unit: matchedProduct.unit,
      unitPrice: matchedProduct.price,
    },
  ];

  // Check optional discount
  const discMatch = prompt.match(/diskon\s*(\d{1,2})\s*%/i);
  const discountPercent = discMatch ? Math.min(15, parseInt(discMatch[1], 10)) : 0;

  return {
    customerName,
    city: detectedCity,
    region: detectedRegion,
    salesman:
      detectedRegion === 'Jabodetabek'
        ? 'Rama Wijaya'
        : detectedRegion === 'Jawa Barat'
          ? 'Dian Pratama'
          : detectedRegion === 'Jawa Tengah'
            ? 'Nadia Kusuma'
            : 'Bagus Santoso',
    items,
    discountPercent,
    notes: `Draf otomatis dari instruksi: "${prompt.trim()}"`,
    routeSummary: `Hub Utama Cikarang → Rute Distribusi ${detectedRegion} (${detectedCity})`,
    source: 'offline-local',
  };
}

export interface AnalyticsSummary {
  totalOmzet: number;
  totalOrders: number;
  activeOrdersCount: number;
  otdPercent: number;
  aov: number;
  activeOutlets: number;
  returnRatePercent: number;
  pipeline: Array<{
    stage: string;
    count: number;
    value: number;
    pctOfTotal: number;
  }>;
  regionalPerf: Array<{
    region: RegionName;
    omzet: number;
    ordersCount: number;
    otdPercent: number;
    sharePercent: number;
  }>;
  outletLeaderboard: Array<{
    customerName: string;
    city: string;
    region: RegionName;
    totalSpend: number;
    orderCount: number;
  }>;
  salesLeaderboard: Array<{
    salesman: string;
    totalOmzet: number;
    orderCount: number;
    targetAmount: number;
    achievementPct: number;
  }>;
  skuAnalysis: Array<{
    sku: string;
    productName: string;
    qtySold: number;
    qtyReturned: number;
    returnPct: number;
    omzet: number;
  }>;
}

export function computeAnalytics(
  orders: SalesOrder[],
  outlets: CustomerOutlet[],
  monthlyTarget: number,
): AnalyticsSummary {
  const nonCancelled = orders.filter((o) => o.status !== 'Retur / Batal');
  const totalOmzet = nonCancelled.reduce((acc, o) => acc + o.total, 0);
  const totalOrders = orders.length;
  const activeOrdersCount = nonCancelled.length;

  const delivered = orders.filter((o) => o.status === 'Terkirim / Lunas');
  const onTimeCount = delivered.filter((o) => o.onTime !== false).length;
  const otdPercent = delivered.length > 0 ? (onTimeCount / delivered.length) * 100 : 100;

  const aov = nonCancelled.length > 0 ? totalOmzet / nonCancelled.length : 0;
  const activeOutlets = outlets.filter((c) => c.active).length;

  let totalUnitsOrdered = 0;
  let totalUnitsReturned = 0;
  for (const order of orders) {
    for (const item of order.items) {
      totalUnitsOrdered += item.qty;
      if (order.status === 'Retur / Batal') {
        totalUnitsReturned += item.returnedQty ?? item.qty;
      } else {
        totalUnitsReturned += item.returnedQty ?? 0;
      }
    }
  }
  const returnRatePercent =
    totalUnitsOrdered > 0 ? (totalUnitsReturned / totalUnitsOrdered) * 100 : 0;

  const stages: Array<SalesOrder['status']> = [
    'Order Baru',
    'Diproses Gudang',
    'Dalam Pengiriman',
    'Terkirim / Lunas',
  ];
  const pipeline = stages.map((stage) => {
    const matched = orders.filter((o) => o.status === stage);
    const value = matched.reduce((sum, o) => sum + o.total, 0);
    return {
      stage,
      count: matched.length,
      value,
      pctOfTotal: totalOrders > 0 ? Math.round((matched.length / totalOrders) * 100) : 0,
    };
  });

  const regions: RegionName[] = ['Jabodetabek', 'Jawa Barat', 'Jawa Tengah', 'Jawa Timur'];
  const regionalPerf = regions.map((region) => {
    const regOrders = nonCancelled.filter((o) => o.region === region);
    const regDelivered = regOrders.filter((o) => o.status === 'Terkirim / Lunas');
    const regOnTime = regDelivered.filter((o) => o.onTime !== false).length;
    const omzet = regOrders.reduce((s, o) => s + o.total, 0);
    return {
      region,
      omzet,
      ordersCount: regOrders.length,
      otdPercent: regDelivered.length > 0 ? (regOnTime / regDelivered.length) * 100 : 100,
      sharePercent: totalOmzet > 0 ? (omzet / totalOmzet) * 100 : 0,
    };
  });

  const outletMap = new Map<
    string,
    { customerName: string; city: string; region: RegionName; totalSpend: number; orderCount: number }
  >();
  for (const o of nonCancelled) {
    const prev = outletMap.get(o.customerName);
    if (prev) {
      prev.totalSpend += o.total;
      prev.orderCount += 1;
    } else {
      outletMap.set(o.customerName, {
        customerName: o.customerName,
        city: o.city,
        region: o.region,
        totalSpend: o.total,
        orderCount: 1,
      });
    }
  }
  const outletLeaderboard = Array.from(outletMap.values()).sort(
    (a, b) => b.totalSpend - a.totalSpend,
  );

  const salesMap = new Map<string, { salesman: string; totalOmzet: number; orderCount: number }>();
  for (const o of nonCancelled) {
    const prev = salesMap.get(o.salesman);
    if (prev) {
      prev.totalOmzet += o.total;
      prev.orderCount += 1;
    } else {
      salesMap.set(o.salesman, {
        salesman: o.salesman,
        totalOmzet: o.total,
        orderCount: 1,
      });
    }
  }
  const perRepTarget = Math.max(25000000, Math.round(monthlyTarget / Math.max(1, salesMap.size)));
  const salesLeaderboard = Array.from(salesMap.values())
    .map((rep) => ({
      ...rep,
      targetAmount: perRepTarget,
      achievementPct: Math.round((rep.totalOmzet / perRepTarget) * 100),
    }))
    .sort((a, b) => b.totalOmzet - a.totalOmzet);

  const skuMap = new Map<
    string,
    { sku: string; productName: string; qtySold: number; qtyReturned: number; omzet: number }
  >();
  for (const order of orders) {
    for (const item of order.items) {
      const prev = skuMap.get(item.sku) ?? {
        sku: item.sku,
        productName: item.productName,
        qtySold: 0,
        qtyReturned: 0,
        omzet: 0,
      };
      if (order.status === 'Retur / Batal') {
        prev.qtyReturned += item.returnedQty ?? item.qty;
      } else {
        prev.qtySold += item.qty;
        prev.qtyReturned += item.returnedQty ?? 0;
        prev.omzet += item.qty * item.unitPrice * (1 - order.discountPercent / 100);
      }
      skuMap.set(item.sku, prev);
    }
  }
  const skuAnalysis = Array.from(skuMap.values())
    .map((s) => {
      const totalHandled = s.qtySold + s.qtyReturned;
      return {
        ...s,
        returnPct: totalHandled > 0 ? (s.qtyReturned / totalHandled) * 100 : 0,
      };
    })
    .sort((a, b) => b.qtySold - a.qtySold);

  return {
    totalOmzet,
    totalOrders,
    activeOrdersCount,
    otdPercent,
    aov,
    activeOutlets,
    returnRatePercent,
    pipeline,
    regionalPerf,
    outletLeaderboard,
    salesLeaderboard,
    skuAnalysis,
  };
}
