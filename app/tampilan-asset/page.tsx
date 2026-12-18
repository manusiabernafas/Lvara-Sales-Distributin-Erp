import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import TampilanAsset from '@/components/TampilanAsset';
import { getSqliteStats } from '@/lib/sqlite';

export const dynamic = 'force-dynamic';

export default function TampilanAssetPage() {
  const sqliteStats = getSqliteStats();

  return (
    <div className="min-h-screen bg-[#F7F9F7] text-[#0F1F15]">
      <header className="border-b border-[#052E16]/12 bg-white">
        <div className="mx-auto max-w-[1280px] px-4 py-3.5 md:px-6 flex items-center justify-between gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-xl border border-[#15803D]/30 bg-[#ECFDF3] px-3.5 py-2 text-xs font-semibold text-[#052E16] hover:bg-[#15803D] hover:text-white transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Kembali ke Aplikasi LvaraS&amp;D</span>
          </Link>
          <span className="font-pixel text-lg font-bold text-[#15803D]">
            Tampilan Asset — LvaraS&amp;D
          </span>
        </div>
      </header>

      <main>
        <TampilanAsset sqliteStats={sqliteStats} />
      </main>
    </div>
  );
}
