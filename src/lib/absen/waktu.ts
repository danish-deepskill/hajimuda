const ZONA = 'Asia/Jakarta';

/** Tanggal hari ini di WIB, format YYYY-MM-DD. */
export function hariIniWib() {
  return new Intl.DateTimeFormat('en-CA', { timeZone: ZONA }).format(new Date());
}

/** [awal, akhir) dalam UTC untuk satu tanggal WIB, atau null jika format salah. */
export function rentangTanggalWib(tanggal: string | null): [Date, Date] | null {
  if (typeof tanggal !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(tanggal)) return null;
  const awal = new Date(`${tanggal}T00:00:00+07:00`);
  if (Number.isNaN(awal.getTime())) return null;
  return [awal, new Date(awal.getTime() + 24 * 60 * 60 * 1000)];
}

const fmt = new Intl.DateTimeFormat('en-GB', {
  timeZone: ZONA,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
});

/** "YYYY-MM-DD HH:mm:ss" dalam WIB. */
export function formatWib(waktu: Date | string | null | undefined) {
  if (waktu == null) return '';
  const d = new Date(waktu);
  if (Number.isNaN(d.getTime())) return '';
  const p = Object.fromEntries(fmt.formatToParts(d).map((x) => [x.type, x.value]));
  return `${p.year}-${p.month}-${p.day} ${p.hour}:${p.minute}:${p.second}`;
}
