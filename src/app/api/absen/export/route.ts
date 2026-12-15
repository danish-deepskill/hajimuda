import { keCsv, keTabel } from '@/lib/absen/csv';
import { ambilTap } from '@/lib/absen/data';
import { json, tolakJikaKunciSalah } from '@/lib/absen/http';
import { hariIniWib, rentangTanggalWib } from '@/lib/absen/waktu';
import { buatXlsx } from '@/lib/absen/xlsx';

export const dynamic = 'force-dynamic';

/**
 * Unduh CSV atau Excel. Query: tanggal=YYYY-MM-DD (WIB), sesi=... (opsional), format=csv|xlsx.
 * Kolom diatur di lib/absen/csv.ts.
 */
export async function GET(request: Request) {
  const tolak = tolakJikaKunciSalah(request, 'x-admin-key', 'ADMIN_KEY');
  if (tolak) return tolak;

  const q = new URL(request.url).searchParams;
  const tanggal = q.get('tanggal') || hariIniWib();
  if (!rentangTanggalWib(tanggal)) {
    return json({ ok: false, error: 'Format tanggal harus YYYY-MM-DD' }, 400);
  }
  const sesi = q.get('sesi') || null;
  const excel = q.get('format') === 'xlsx';

  try {
    const rows = await ambilTap(tanggal, sesi);
    const dasar = `absen-${tanggal}${sesi ? '-' + sesi.replace(/[^\w-]+/g, '_') : ''}`;
    if (excel) {
      const { judul, baris } = keTabel(rows);
      return new Response(new Uint8Array(buatXlsx(sesi || tanggal, judul, baris)), {
        headers: {
          'content-type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
          'content-disposition': `attachment; filename="${dasar}.xlsx"`,
          'cache-control': 'no-store',
        },
      });
    }
    return new Response(keCsv(rows), {
      headers: {
        'content-type': 'text/csv; charset=utf-8',
        'content-disposition': `attachment; filename="${dasar}.csv"`,
        'cache-control': 'no-store',
      },
    });
  } catch (e) {
    console.error(e);
    return json({ ok: false, error: 'Database tidak bisa diakses' }, 503);
  }
}
