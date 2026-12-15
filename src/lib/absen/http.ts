import { createHash, timingSafeEqual } from 'node:crypto';

export function json(data: unknown, status = 200) {
  return Response.json(data, { status, headers: { 'cache-control': 'no-store' } });
}

function sama(a: string | null, b: string) {
  const ha = createHash('sha256')
    .update(a ?? '')
    .digest();
  const hb = createHash('sha256').update(b).digest();
  return timingSafeEqual(ha, hb);
}

/** Cek header kunci. Mengembalikan Response error, atau undefined jika lolos. */
export function tolakJikaKunciSalah(
  request: Request,
  header: 'x-absen-key' | 'x-admin-key',
  namaEnv: 'ABSEN_KEY' | 'ADMIN_KEY'
) {
  const benar = process.env[namaEnv];
  if (!benar) return json({ ok: false, error: `${namaEnv} belum diatur di server` }, 500);
  if (!sama(request.headers.get(header), benar)) {
    return json({ ok: false, error: 'Kunci salah' }, 401);
  }
  return undefined;
}
