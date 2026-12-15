import { query } from './db';
import { rentangTanggalWib } from './waktu';

export type BarisTap = {
  id: string;
  nomor_kartu: string;
  nama: string | null;
  waktu_tap: Date;
  waktu_diterima: Date;
  perangkat: string | null;
  sesi: string | null;
  sudah_diimpor: boolean;
};

function rentang(tanggal: string) {
  const r = rentangTanggalWib(tanggal);
  if (!r) throw new Error('Format tanggal salah');
  return [r[0].toISOString(), r[1].toISOString()];
}

/** Semua tap pada satu tanggal WIB (opsional: satu sesi), urut waktu tap. */
export function ambilTap(tanggal: string, sesi: string | null) {
  const [awal, akhir] = rentang(tanggal);
  return query<BarisTap>(
    `select a.id, a.nomor_kartu, ag.nama, a.waktu_tap, a.waktu_diterima, a.perangkat, a.sesi,
            a.sudah_diimpor
       from absen.absen_sementara a
       left join absen.anggota ag on ag.nomor_kartu = a.nomor_kartu
      where a.waktu_tap >= $1 and a.waktu_tap < $2
        and ($3::text is null or a.sesi = $3)
      order by a.waktu_tap, a.id
      limit 20000`,
    [awal, akhir, sesi || null]
  );
}

/** Daftar sesi yang ada pada satu tanggal WIB. */
export async function daftarSesi(tanggal: string) {
  const [awal, akhir] = rentang(tanggal);
  const rows = await query<{ sesi: string }>(
    `select distinct coalesce(sesi, '') as sesi
       from absen.absen_sementara
      where waktu_tap >= $1 and waktu_tap < $2
      order by 1`,
    [awal, akhir]
  );
  return rows.map((r) => r.sesi).filter(Boolean);
}
