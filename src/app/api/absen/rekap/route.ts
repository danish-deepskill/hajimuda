import { ambilTap, daftarSesi } from '@/lib/absen/data';
import { json, tolakJikaKunciSalah } from '@/lib/absen/http';
import { hariIniWib, rentangTanggalWib } from '@/lib/absen/waktu';

export const dynamic = 'force-dynamic';

/** Data untuk halaman /absen/rekap. Query: tanggal=YYYY-MM-DD (WIB), sesi=... (opsional). */
export async function GET(request: Request) {
  const tolak = tolakJikaKunciSalah(request, 'x-admin-key', 'ADMIN_KEY');
  if (tolak) return tolak;

  const q = new URL(request.url).searchParams;
  const tanggal = q.get('tanggal') || hariIniWib();
  if (!rentangTanggalWib(tanggal)) {
    return json({ ok: false, error: 'Format tanggal harus YYYY-MM-DD' }, 400);
  }
  const sesi = q.get('sesi') || null;

  try {
    const [data, sesiTersedia] = await Promise.all([ambilTap(tanggal, sesi), daftarSesi(tanggal)]);
    return json({ ok: true, tanggal, sesi, sesi_tersedia: sesiTersedia, data });
  } catch (e) {
    console.error(e);
    return json({ ok: false, error: 'Database tidak bisa diakses' }, 503);
  }
}
