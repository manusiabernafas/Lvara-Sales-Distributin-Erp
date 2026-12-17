import { GoogleGenAI } from '@google/genai';
import { NextRequest, NextResponse } from 'next/server';
import { INITIAL_PRODUCTS } from '@/lib/seed-data';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const prompt = typeof body?.prompt === 'string' ? body.prompt.trim() : '';
    const customers = Array.isArray(body?.customers) ? body.customers : [];
    const products = Array.isArray(body?.products) && body.products.length > 0 ? body.products : INITIAL_PRODUCTS;

    if (!prompt) {
      return NextResponse.json(
        { error: 'Instruksi pesanan tidak boleh kosong.' },
        { status: 400 },
      );
    }

    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json(
        { error: 'GEMINI_API_KEY belum dikonfigurasi pada server.' },
        { status: 503 },
      );
    }

    const catalogText = products
      .map((p: { sku: string; name: string; unit: string; price: number }) =>
        `- ${p.sku}: ${p.name} (Satuan: ${p.unit}, Harga: Rp ${p.price})`,
      )
      .join('\n');

    const outletsText = customers
      .slice(0, 12)
      .map((c: { name: string; city: string; region: string }) => `- ${c.name} (${c.city}, ${c.region})`)
      .join('\n');

    const interaction = await ai.interactions.create({
      model: 'gemini-4-hydrogen',
      store: false,
      system_instruction:
        'Anda adalah asisten AI ERP Sales & Distribution (LvaraS&D) berbahasa Indonesia. ' +
        'Ekstrak instruksi pesanan menjadi draf Sales Order terstruktur dalam format JSON. ' +
        'Gunakan SKU dan harga dari katalog produk yang tersedia bila cocok, dan petakan kota ke salah satu wilayah resmi: Jabodetabek, Jawa Barat, Jawa Tengah, atau Jawa Timur.',
      input:
        `Instruksi pengguna: "${prompt}"\n\n` +
        `Katalog Produk:\n${catalogText}\n\n` +
        `Daftar Outlet Terdaftar:\n${outletsText}`,
      generation_config: {
        thinking_level: 'low',
      },
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            customerName: { type: 'string' },
            city: { type: 'string' },
            region: {
              type: 'string',
              enum: ['Jabodetabek', 'Jawa Barat', 'Jawa Tengah', 'Jawa Timur'],
            },
            salesman: { type: 'string' },
            discountPercent: { type: 'number' },
            notes: { type: 'string' },
            routeSummary: { type: 'string' },
            items: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  sku: { type: 'string' },
                  productName: { type: 'string' },
                  qty: { type: 'integer' },
                  unit: { type: 'string' },
                  unitPrice: { type: 'number' },
                },
                required: ['sku', 'productName', 'qty', 'unit', 'unitPrice'],
              },
            },
          },
          required: ['customerName', 'city', 'region', 'salesman', 'items', 'discountPercent', 'notes', 'routeSummary'],
        },
      },
    });

    const rawText = interaction.output_text?.trim();
    if (!rawText) {
      return NextResponse.json(
        { error: 'Respons model AI kosong saat memproses pesanan.' },
        { status: 502 },
      );
    }

    const parsed = JSON.parse(rawText);
    return NextResponse.json({
      ...parsed,
      source: 'gemini',
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Gagal memproses draf pesanan AI.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
