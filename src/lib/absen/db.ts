// Absensi RFID sementara (selama Taqlima.id down). Tabel di schema `absen`, terpisah dari tabel
// hajimuda dan tidak disentuh drizzle-kit (yang hanya mengelola schema `public`).
import { sql } from '@vercel/postgres';

const SKEMA = [
  `create schema if not exists absen`,
  `create table if not exists absen.absen_sementara (
     id bigserial primary key,
     client_id uuid not null unique,
     nomor_kartu text not null,
     waktu_tap timestamptz not null,
     waktu_diterima timestamptz not null default now(),
     perangkat text,
     sesi text,
     sudah_diimpor boolean not null default false
   )`,
  `create index if not exists absen_sementara_waktu_tap_idx on absen.absen_sementara (waktu_tap)`,
  `create table if not exists absen.anggota (nomor_kartu text primary key, nama text)`,
];

let siap: Promise<void> | undefined;

function pastikanSkema() {
  siap ??= (async () => {
    for (const perintah of SKEMA) await sql.query(perintah);
  })().catch((e) => {
    siap = undefined; // coba lagi di request berikutnya
    throw e;
  });
  return siap;
}

/** Jalankan query; tabel dibuat otomatis pada pemakaian pertama. */
export async function query<T extends Record<string, unknown>>(
  teks: string,
  param: unknown[] = []
): Promise<T[]> {
  await pastikanSkema();
  const hasil = await sql.query<T>(teks, param);
  return hasil.rows;
}
