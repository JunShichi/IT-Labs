export interface EmployeeRecord {
  nik: string;
  name: string;
  email: string;
  division: string;
  role: string;
  googleStatus: 'ACTIVE' | 'SUSPENDED' | '2FA_ENFORCED';
  deviceAssetTag?: string;
  avatar: string;
  joinDate: string;
}

/*
 * Direktori karyawan asli TIDAK lagi dimuat ke dalam build. Semua yang diimpor di sini ikut terkirim ke
 * browser dan bisa diunduh siapa saja dari situs yang dideploy. Pada versi online, direktori karyawan hanya
 * dibaca dari Firestore (koleksi `employees`) setelah login Google. Berkas lokal
 * corporateMasterEmployees.private.ts (diabaikan Git) tidak lagi dipakai oleh aplikasi.
 */

/**
 * ==============================================================================
 * GENERIC WHITE-LABEL STARTER CORPORATE MASTER EMPLOYEES TEMPLATE
 * ==============================================================================
 * Berkas template ini berisi akun demonstrasi generik (dummy) dan peran standar
 * untuk keperluan repositori open-source publik (IT Manager, IT Staff, GA/HC, & Karyawan).
 * 
 * Data asli staf internal organisasi disimpan secara aman pada berkas privat
 * lokal (corporateMasterEmployees.private.ts) yang diabaikan oleh Git (*.private.*).
 * ==============================================================================
 */
export const GENERIC_STARTER_EMPLOYEES: EmployeeRecord[] = [
  {
    nik: 'ITM-00001',
    name: 'Administrator IT',
    email: 'admin.it@example.com',
    division: 'IT Operations & Infrastructure',
    role: 'IT Manager',
    googleStatus: '2FA_ENFORCED',
    avatar: 'AI',
    joinDate: '26 Okt 2026'
  },
  {
    nik: 'TECH-00001',
    name: 'Budi Santoso',
    email: 'budi.it@example.com',
    division: 'IT Support & Operations',
    role: 'IT Staff',
    googleStatus: '2FA_ENFORCED',
    avatar: 'BS',
    joinDate: '26 Okt 2026'
  },
  {
    nik: 'HC-SUP-001',
    name: 'Siti Rahma',
    email: 'siti.hc@example.com',
    division: 'Human Capital Directorate',
    role: 'Human Capital Supervisor',
    googleStatus: '2FA_ENFORCED',
    avatar: 'SR',
    joinDate: '10 Jan 2025'
  },
  {
    nik: 'HC-00001',
    name: 'Human Capital Desk',
    email: 'humancapital@example.com',
    division: 'Human Capital Directorate',
    role: 'Human Capital Supervisor',
    googleStatus: '2FA_ENFORCED',
    avatar: 'HC',
    joinDate: '01 Jan 2024'
  },
  {
    nik: 'GA-00001',
    name: 'Ahmad Fauzi',
    email: 'ahmad.ga@example.com',
    division: 'General Affairs & Asset Facility',
    role: 'General Affairs Staff',
    googleStatus: '2FA_ENFORCED',
    avatar: 'AF',
    joinDate: '01 Mar 2025'
  },
  {
    nik: 'HC-00002',
    name: 'Dewi Lestari, S.Psi',
    email: 'dewi.hc@example.com',
    division: 'Human Capital & People Operations',
    role: 'HC Staff',
    googleStatus: '2FA_ENFORCED',
    avatar: 'DL',
    joinDate: '15 Feb 2025'
  },
  {
    nik: 'EMP-00001',
    name: 'Rizky Pratama',
    email: 'rizky.pratama@example.com',
    division: 'Divisi Operasional',
    role: 'Karyawan',
    googleStatus: 'ACTIVE',
    avatar: 'RP',
    joinDate: '12 Jan 2025'
  },
  {
    nik: 'EMP-00002',
    name: 'Alex Wijaya',
    email: 'alex.wijaya@example.com',
    division: 'Finance & Administration',
    role: 'Karyawan',
    googleStatus: 'ACTIVE',
    avatar: 'AW',
    joinDate: '01 Jan 2024'
  }
];

// Akun demo generik untuk mode demo lokal (tanpa Firebase).
export const CORPORATE_MASTER_EMPLOYEES: EmployeeRecord[] = GENERIC_STARTER_EMPLOYEES;
