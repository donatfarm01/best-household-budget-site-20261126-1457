// seed.js — the starting household data for DompetKita.
//
// Keluarga Mahendra: Budi (ayah, karyawan), Sari (ibu, guru), Nadia (14)
// dan Rizky (9). All figures are in Indonesian Rupiah. The seed covers
// November 2026 in full, plus monthly totals for the five months before it
// so the Reports page can draw a trend. Nothing here is fetched anywhere:
// the app stores a copy in localStorage on first run and the family edits
// their own copy from then on.

export const HOUSEHOLD = {
  name: 'Keluarga Mahendra',
  members: [
    { name: 'Budi Mahendra', role: 'Ayah · Karyawan PT Cakra' },
    { name: 'Sari Mahendra', role: 'Ibu · Guru SD Harapan' },
    { name: 'Nadia Mahendra', role: 'Anak · 14 tahun' },
    { name: 'Rizky Mahendra', role: 'Anak · 9 tahun' },
  ],
  paydayDay: 1,
};

export const CATEGORIES = [
  { id: 'gaji', label: 'Gaji', kind: 'income', color: '#1e4d2c' },
  { id: 'freelance', label: 'Freelance', kind: 'income', color: '#2e7d46' },
  { id: 'belanja', label: 'Belanja Harian', kind: 'expense', color: '#d97706' },
  { id: 'makan', label: 'Makan & Minum', kind: 'expense', color: '#dc2626' },
  { id: 'transport', label: 'Transport', kind: 'expense', color: '#2563eb' },
  { id: 'listrik', label: 'Listrik & Air', kind: 'expense', color: '#0891b2' },
  { id: 'internet', label: 'Internet & HP', kind: 'expense', color: '#7c3aed' },
  { id: 'pendidikan', label: 'Pendidikan', kind: 'expense', color: '#059669' },
  { id: 'kesehatan', label: 'Kesehatan', kind: 'expense', color: '#db2777' },
  { id: 'hiburan', label: 'Hiburan', kind: 'expense', color: '#ea580c' },
  { id: 'cicilan', label: 'Cicilan', kind: 'expense', color: '#4d7c0f' },
  { id: 'lainnya', label: 'Lainnya', kind: 'expense', color: '#64748b' },
];

export const DEFAULT_BUDGETS = {
  belanja: 3000000,
  makan: 1800000,
  transport: 1200000,
  listrik: 800000,
  internet: 600000,
  pendidikan: 1500000,
  kesehatan: 700000,
  hiburan: 500000,
  cicilan: 900000,
  lainnya: 400000,
};

// Monthly totals for June–October 2026, so the trend chart has history.
// November is computed live from the transactions below.
export const PAST_MONTHS = [
  { month: '2026-06', income: 17800000, expense: 12400000 },
  { month: '2026-07', income: 18200000, expense: 11900000 },
  { month: '2026-08', income: 18500000, expense: 13100000 },
  { month: '2026-09', income: 18500000, expense: 11200000 },
  { month: '2026-10', income: 19100000, expense: 12800000 },
];

function tx(id, date, desc, category, amount, note = '') {
  return { id, date, desc, category, amount, note };
}

export const SEED_TRANSACTIONS = [
  tx('tx-001', '2026-11-01', 'Gaji Budi — PT Cakra', 'gaji', 12500000, 'Gaji bulanan, ditransfer tanggal 1'),
  tx('tx-002', '2026-11-01', 'Gaji Sari — SD Harapan', 'gaji', 4800000, 'Gaji guru, ditransfer tanggal 1'),
  tx('tx-003', '2026-11-02', 'Belanja mingguan Pasar Minggu', 'belanja', -486000),
  tx('tx-004', '2026-11-02', 'Bensin motor', 'transport', -52000),
  tx('tx-005', '2026-11-03', 'Makan siang keluarga di warteg', 'makan', -86000),
  tx('tx-006', '2026-11-04', 'Beras 10 kg dan minyak goreng', 'belanja', -214000),
  tx('tx-007', '2026-11-05', 'Internet rumah', 'internet', -389000),
  tx('tx-008', '2026-11-05', 'Pulsa Sari', 'internet', -50000),
  tx('tx-009', '2026-11-06', 'Sayur dan lauk pasar', 'belanja', -178000),
  tx('tx-010', '2026-11-07', 'Bensin mobil', 'transport', -250000),
  tx('tx-011', '2026-11-07', 'Makan malam restoran keluarga', 'makan', -420000, 'Traktiran ulang tahun Sari'),
  tx('tx-012', '2026-11-08', 'Makan malam bakso', 'makan', -124000),
  tx('tx-013', '2026-11-09', 'Belanja bulanan supermarket', 'belanja', -742000),
  tx('tx-014', '2026-11-10', 'SPP Nadia dan Rizky', 'pendidikan', -1250000),
  tx('tx-015', '2026-11-10', 'Pesan antar makan malam', 'makan', -186000),
  tx('tx-016', '2026-11-11', 'Les matematika Nadia', 'pendidikan', -150000),
  tx('tx-017', '2026-11-12', 'Kopi dan camilan', 'makan', -96000),
  tx('tx-018', '2026-11-13', 'Obat flu Rizky', 'kesehatan', -86000),
  tx('tx-019', '2026-11-14', 'Freelance desain logo', 'freelance', 1200000, 'Logo warung kopi tetangga'),
  tx('tx-020', '2026-11-14', 'Belanja mingguan pasar', 'belanja', -402000),
  tx('tx-021', '2026-11-15', 'Air PDAM', 'listrik', -128000),
  tx('tx-022', '2026-11-15', 'Nonton bioskop keluarga', 'hiburan', -210000),
  tx('tx-023', '2026-11-16', 'Parkir dan tol', 'transport', -64000),
  tx('tx-024', '2026-11-16', 'Sarapan dan kopi pagi', 'makan', -142000),
  tx('tx-025', '2026-11-17', 'Ayam dan telur', 'belanja', -156000),
  tx('tx-026', '2026-11-18', 'Makan siang kantor Budi', 'makan', -145000),
  tx('tx-027', '2026-11-19', 'Buku tulis dan pensil Rizky', 'pendidikan', -50000),
  tx('tx-028', '2026-11-19', 'Makan malam ayam bakar', 'makan', -245000),
  tx('tx-029', '2026-11-20', 'Listrik PLN', 'listrik', -642000),
  tx('tx-030', '2026-11-20', 'Bensin motor', 'transport', -48000),
  tx('tx-031', '2026-11-21', 'Belanja mingguan pasar', 'belanja', -388000),
  tx('tx-032', '2026-11-21', 'Langganan streaming', 'hiburan', -54000),
  tx('tx-033', '2026-11-22', 'Makan malam soto', 'makan', -168000),
  tx('tx-034', '2026-11-23', 'Vitamin dan suplemen', 'kesehatan', -124000),
  tx('tx-035', '2026-11-23', 'Ojek online', 'transport', -86000),
  tx('tx-036', '2026-11-24', 'Daging dan ikan pasar', 'belanja', -264000),
  tx('tx-037', '2026-11-24', 'Jajan anak sekolah', 'makan', -75000),
  tx('tx-038', '2026-11-25', 'Cicilan motor bulan November', 'cicilan', -875000, 'Dibayar lebih awal, jatuh tempo 28 Nov'),
  tx('tx-039', '2026-11-25', 'Pesan antar makan siang', 'makan', -158000),
  tx('tx-040', '2026-11-25', 'Servis motor', 'transport', -185000),
  tx('tx-041', '2026-11-25', 'Periksa gigi Sari', 'kesehatan', -210000),
  tx('tx-042', '2026-11-26', 'Ngopi dan kue sore', 'makan', -95000),
  tx('tx-043', '2026-11-26', 'Parkir bulanan kantor', 'transport', -120000),
  tx('tx-044', '2026-11-26', 'Pulsa Budi', 'internet', -60000),
  tx('tx-045', '2026-11-26', 'Kuota darurat', 'internet', -40000),
  tx('tx-046', '2026-11-26', 'Buku cerita anak', 'hiburan', -86000),
  tx('tx-047', '2026-11-26', 'Mainan edukasi Rizky', 'hiburan', -115000),
  tx('tx-048', '2026-11-26', 'Iuran RT', 'lainnya', -50000),
  tx('tx-049', '2026-11-26', 'Sumbangan tetangga', 'lainnya', -100000),
  tx('tx-050', '2026-11-26', 'Perbaiki kran bocor', 'lainnya', -160000),
];

export const SEED_GOALS = [
  { id: 'goal-1', name: 'Dana Darurat', target: 30000000, saved: 18500000, note: 'Cadangan 3 bulan pengeluaran, di rekening terpisah.' },
  { id: 'goal-2', name: 'Liburan ke Yogyakarta', target: 8000000, saved: 3200000, note: 'Berangkat libur sekolah Desember, 4 orang.' },
  { id: 'goal-3', name: 'Laptop untuk Nadia', target: 6500000, saved: 1800000, note: 'Untuk tugas sekolah dan belajar coding.' },
  { id: 'goal-4', name: 'Renovasi Dapur', target: 15000000, saved: 4000000, note: 'Ganti meja dapur dan pasang exhaust fan.' },
];

export const SEED_BILLS = [
  { id: 'bill-1', name: 'Listrik PLN', amount: 642000, due: '2026-11-20', paid: true },
  { id: 'bill-2', name: 'Internet Rumah', amount: 389000, due: '2026-11-05', paid: true },
  { id: 'bill-3', name: 'Air PDAM', amount: 128000, due: '2026-11-15', paid: true },
  { id: 'bill-4', name: 'SPP Sekolah', amount: 1250000, due: '2026-11-10', paid: true },
  { id: 'bill-5', name: 'Cicilan Motor', amount: 875000, due: '2026-11-28', paid: true },
  { id: 'bill-6', name: 'Iuran RT', amount: 50000, due: '2026-11-30', paid: false },
  { id: 'bill-7', name: 'Asuransi Kesehatan Keluarga', amount: 385000, due: '2026-12-05', paid: false },
];

export function freshSeed() {
  return {
    month: '2026-11',
    transactions: SEED_TRANSACTIONS.map((t) => ({ ...t })),
    budgets: { ...DEFAULT_BUDGETS },
    goals: SEED_GOALS.map((g) => ({ ...g })),
    bills: SEED_BILLS.map((b) => ({ ...b })),
  };
}
