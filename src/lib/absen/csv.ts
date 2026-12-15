import type { BarisTap } from './data';
import { formatWib } from './waktu';

// ============================================================================
// ATUR KOLOM CSV DI SINI agar cocok dengan template impor Taqlima.
// Ubah judul kolom, urutan baris, atau hapus/tambah kolom sesuai kebutuhan.
// ============================================================================
export const KOLOM_CSV: [string, (r: BarisTap) => unknown][] = [
  ['nomor_kartu', (r) => r.nomor_kartu],
  ['nama', (r) => r.nama ?? ''],
  ['waktu_tap (WIB)', (r) => formatWib(r.waktu_tap)],
  ['waktu_diterima (WIB)', (r) => formatWib(r.waktu_diterima)],
  ['perangkat', (r) => r.perangkat ?? ''],
  ['sesi', (r) => r.sesi ?? ''],
];

// Pemisah kolom. Excel berbahasa Indonesia kadang butuh ';' agar kolom terpisah.
export const PEMISAH = ',';
// ============================================================================

function sel(nilai: unknown) {
  const s = String(nilai ?? '');
  return /[",;\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

/** Judul kolom dan isi sel (teks) untuk ekspor Excel, memakai KOLOM_CSV yang sama. */
export function keTabel(rows: BarisTap[]) {
  return {
    judul: KOLOM_CSV.map(([judul]) => judul),
    baris: rows.map((r) => KOLOM_CSV.map(([, ambil]) => String(ambil(r) ?? ''))),
  };
}

export function keCsv(rows: BarisTap[]) {
  const baris = [KOLOM_CSV.map(([judul]) => sel(judul)).join(PEMISAH)];
  for (const r of rows) baris.push(KOLOM_CSV.map(([, ambil]) => sel(ambil(r))).join(PEMISAH));
  return baris.join('\r\n') + '\r\n';
}
