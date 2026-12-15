import { query } from '@/lib/absen/db';
import { json, tolakJikaKunciSalah } from '@/lib/absen/http';

export const dynamic = 'force-dynamic';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const teksOpsional = (v: unknown) =>
  typeof v === 'string' && v.trim() ? v.trim().slice(0, 100) : null;

/** Cek koneksi dari halaman pengaturan HP: kunci benar dan database bisa diakses. */
export async function GET(request: Request) {
  const tolak = tolakJikaKunciSalah(request, 'x-absen-key', 'ABSEN_KEY');
  if (tolak) return tolak;
  try {
    await query('select 1');
    return json({ ok: true });
  } catch (e) {
    console.error(e);
    return json({ ok: false, error: 'Database tidak bisa diakses' }, 503);
  }
}

/** Simpan satu tap. Idempoten berdasarkan client_id. */
export async function POST(request: Request) {
  const tolak = tolakJikaKunciSalah(request, 'x-absen-key', 'ABSEN_KEY');
  if (tolak) return tolak;

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return json({ ok: false, error: 'Body bukan JSON' }, 400);
  }

  // Nomor kartu disimpan sebagai teks persis dari reader (hanya spasi di ujung yang dibuang).
  const nomor = typeof body?.nomor_kartu === 'string' ? body.nomor_kartu.trim() : '';
  if (!nomor) return json({ ok: false, error: 'nomor_kartu kosong' }, 400);
  if (nomor.length > 100) return json({ ok: false, error: 'nomor_kartu terlalu panjang' }, 400);

  const clientId = body.client_id;
  if (typeof clientId !== 'string' || !UUID.test(clientId)) {
    return json({ ok: false, error: 'client_id harus UUID' }, 400);
  }

  const t = new Date(String(body.waktu_tap));
  const waktuTap = Number.isNaN(t.getTime()) ? new Date() : t;

  try {
    const [row] = await query<{ id: string; nama: string | null }>(
      `with baru as (
         insert into absen.absen_sementara (client_id, nomor_kartu, waktu_tap, perangkat, sesi)
         values ($1, $2, $3, $4, $5)
         on conflict (client_id) do nothing
         returning id
       )
       select coalesce((select id from baru),
                       (select id from absen.absen_sementara where client_id = $1)) as id,
              (select nama from absen.anggota where nomor_kartu = $2) as nama`,
      [
        clientId,
        nomor,
        waktuTap.toISOString(),
        teksOpsional(body.perangkat),
        teksOpsional(body.sesi),
      ]
    );
    return json({ ok: true, id: Number(row.id), nama: row.nama ?? null });
  } catch (e) {
    console.error(e);
    return json({ ok: false, error: 'Gagal menyimpan ke database' }, 503);
  }
}
