# 🏥 IT Labs — Open Enterprise ITSM Starter Framework
> **Modern, Multi-Role IT Service Management (ITSM) & Precision Incident Triage Starter Template for Teams & Enterprises**

[English](README.md) • [Bahasa Indonesia](README.id.md)

[![Template Repository](https://img.shields.io/badge/GitHub-Template_Repository-2ea44f?style=for-the-badge&logo=github)](https://github.com/JunShichi/IT-Labs)
[![Live Demo](https://img.shields.io/badge/Live_Demo-Available-25a475?style=for-the-badge&logo=firebase&logoColor=white)](https://itlabs-bantuteman.web.app)
[![React](https://img.shields.io/badge/React-19.0-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4.0-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![Firebase](https://img.shields.io/badge/Firebase-Firestore_%26_Hosting-FFCA28?style=for-the-badge&logo=firebase&logoColor=black)](https://firebase.google.com)
[![White Label Ready](https://img.shields.io/badge/White_Label-Ready_(1_Config_File)-8A2BE2?style=for-the-badge)](#-panduan-kustomisasi--white-label)

---

> [!IMPORTANT]
> **REPOSITORI INI ADALAH STARTER FRAMEWORK / BOILERPLATE TEMPLATE PUBLIK**  
> Repositori ini disediakan sebagai fondasi open-source bagi tim IT kantor, yayasan, startup, kampus, maupun korporat mana pun yang ingin memiliki sistem Helpdesk / ITSM internal yang siap pakai, aman, dan modular.
> 
> - 🟢 **Siap Pakai Sebagai Template**: Klik tombol hijau **`Use this template`** di pojok kanan atas GitHub untuk membuat repositori Anda sendiri.
> - 🟢 **Aman & Terisolasi**: Codebase ini **bersih dari kredensial privat, API key produksi, maupun database internal**.
> - 🟢 **Zero-Config Standalone Demo**: Dapat langsung dijalankan secara lokal (`npm run dev`) tanpa wajib setup Firebase di awal.
> - 🟢 **White-Label 60 Detik**: Cukup ubah 1 file konfigurasi (`src/config/company.config.ts`) untuk mengganti nama perusahaan, domain email, format tiket, dan penanggung jawab IT Manager.

---

## 📑 Daftar Isi

- [🚀 Alur Penerapan Template & Onboarding Developer](#-alur-penerapan-template--onboarding-developer)
- [🏢 Panduan Kustomisasi & White-Label Terpusat](#-panduan-kustomisasi--white-label-terpusat)
- [👥 4 Portal Peran Operasional](#-4-portal-peran-operasional)
- [🔄 Alur Kerja Siklus Hidup Tiket (ITSM Workflow)](#-alur-kerja-siklus-hidup-tiket-itsm-workflow)
- [🖥️ Diagnostik Telemetri Hardware & Layanan Non-Perangkat](#-diagnostik-telemetri-hardware--layanan-non-perangkat)
- [🔐 Arsitektur Keamanan & Proteksi Data Pribadi](#-arsitektur-keamanan--proteksi-data-pribadi)
- [🏗️ Arsitektur Teknologi](#️-arsitektur-teknologi)
- [📁 Struktur Repositori](#-struktur-repositori)
- [📜 Lisensi & Atribusi](#-lisensi--atribusi)

---

## 🚀 Alur Penerapan Template & Onboarding Developer

Untuk mengadopsi framework ini bagi perusahaan atau kantor Anda, ikuti alur standar 4-langkah berikut:

```mermaid
flowchart LR
    A["1. Clone & Beri Nama ITSM Bebas"] --> B["2. Akses Pertama: IT Manager (Admin Tertinggi)"]
    B --> C["3. Registrasi Karyawan & Bagikan Role di /admin"]
    C --> D["4. Seluruh Tim Mulai Operasional Sesuai Workflow ITSM"]
```

### Langkah 1: Kloning Repositori dengan Nama ITSM Anda Sendiri
Developer dapat mengklon template ini dan menamai direktori serta sistem sesuai nama proyek ITSM yang diinginkan:
```bash
git clone https://github.com/JunShichi/IT-Labs.git nama-itsm-perusahaan-anda
cd nama-itsm-perusahaan-anda
npm install
npm run dev
```
Aplikasi langsung aktif di `http://localhost:3000` dalam **Standalone Local Demo Mode**.

---

### Langkah 2: Dapatkan Akses Pertama sebagai IT Manager (Level Tertinggi IT)
Sistem ini mengadopsi validasi peran ketat (**Role-Based Access Control / RBAC**). Pengguna umum (karyawan, teknisi, GA) **tidak dapat mengakses sistem sebelum identitas mereka terdaftar di direktori master karyawan**.

Oleh karena itu, **developer / cloner wajib memiliki akses pertama kali sebagai IT Manager (Level Tertinggi IT)**:
1. Buka file konfigurasi [`src/config/company.config.ts`](file:///c:/Projects/IT-Labs/src/config/company.config.ts).
2. Di bagian `initialAdmin`, masukkan identitas penanggung jawab IT Anda:
   ```typescript
   initialAdmin: {
     name: 'Nama Anda / IT Lead',
     email: 'it.manager@perusahaan-anda.com',
     nik: 'ITM-00101',
     division: 'IT Operations Management',
     avatar: 'IT',
   }
   ```
3. Buka halaman login di browser, ketik kata kunci cepat: **`manager`** (atau ketik nama / email IT Manager yang telah Anda daftarkan di atas).
4. Anda akan langsung masuk ke **Portal IT Manager (`/admin`)** dengan hak akses penuh.

---

### Langkah 3: Registrasi Data Karyawan & Pembagian Hak Akses Role
Ini adalah langkah paling krusial agar staf dan karyawan lain dapat masuk ke aplikasi:

1. Di Portal IT Manager (`/admin`), buka menu **Database Karyawan (Google Workspace Sync / Direktori Karyawan)** di bilah navigasi samping kiri.
2. Daftarkan staf organisasi Anda:
   - **Tambah Manual**: Klik tombol `+ Tambah Manual` untuk memasukkan Nama, NIK, Email, Divisi, dan Peran.
   - **Batch Import (CSV / JSON)**: Klik tombol `Sync / Import Data` untuk mengunggah daftar karyawan dari Google Workspace Admin atau format CSV perusahaan Anda.
   - **Atau via File Template**: Anda juga dapat menyunting berkas starter [`src/data/corporateMasterEmployees.ts`](file:///c:/Projects/IT-Labs/src/data/corporateMasterEmployees.ts).
3. **Tetapkan Role yang Tepat**:
   - Staf dengan role **`IT Staff`** ➔ Otomatis mendapat akses ke **Workspace Teknisi (`/support`)** untuk menangani antrean tiket insiden.
   - Staf dengan role **`Human Capital Supervisor`** atau **`General Affairs Staff`** ➔ Otomatis mendapat akses ke **Portal GA / HC (`/assets`)** untuk pengelolaan fasilitas & brankas sandi digital.
   - Staf dengan role **`Karyawan`** ➔ Otomatis mendapat akses ke **Portal Karyawan (`/user`)** untuk pelaporan kendala dan permohonan akses.

> [!TIP]
> Begitu karyawan terdaftar di direktori ini, mereka dapat langsung login di halaman depan cukup dengan memasukkan **Email**, **NIK**, atau **Nama** mereka tanpa perlu registrasi ulang.

---

### Langkah 4: Operasional Penuh Berjalan Sesuai Workflow ITSM
Setelah pembagian akun dan peran selesai, alur penanganan tiket dapat dijalankan secara penuh:
- Karyawan membuat tiket di `/user` ➔
- Masuk ke On-Desk Triage Teknisi di `/support` ➔
- Teknisi mengeksekusi runbook SOP & mengunggah bukti perbaikan ➔
- Verifikasi 2-Tahap (Tier-1 IT Manager di `/admin` & Tier-2 Validasi Karyawan di `/user`) ➔
- Kasus selesai & diarsipkan ke Closed Vault (dokumen BAST resmi siap cetak).

---

## 🏢 Panduan Kustomisasi & White-Label Terpusat

Framework ini mengadopsi prinsip **Single Source of Truth** untuk identitas organisasi. Cukup sesuaikan satu berkas konfigurasi [`src/config/company.config.ts`](file:///c:/Projects/IT-Labs/src/config/company.config.ts):

```typescript
export const COMPANY_CONFIG = {
  brand: {
    name: 'TechOps Core',                     // Nama sistem ITSM / Helpdesk Anda
    organizationName: 'PT Teknologi Mandiri', // Nama resmi badan usaha
    shortName: 'TeknoMandiri',                // Singkatan organisasi
    tagline: 'Internal IT Service Management',
    copyrightYear: 2026,
    complianceStandard: 'ISO/IEC 20000-1 Certified',
  },
  domains: {
    primaryDomain: 'teknomandiri.co.id',
    allowedEmailDomains: ['@teknomandiri.co.id'], // Domain email resmi login staf
    ssoProviderName: 'Google Workspace Corporate SSO',
  },
  roles: {
    employee: { label: 'Karyawan', portalTitle: 'Portal Karyawan' },
    technician: { label: 'Staf IT', portalTitle: 'Workspace Teknisi' },
    manager: { label: 'IT Manager', portalTitle: 'Portal IT Manager' },
    generalAffairs: { label: 'GA & Asset', portalTitle: 'Portal Fasilitas & GA' },
  },
  standards: {
    ticketPrefix: 'TKT',                      // Awalan format nomor tiket (TKT-2026-0001)
    assetTagPrefix: 'AST',                    // Awalan nomor tag inventaris (AST-PC-001)
    defaultSlaHours: 8,                       // Target SLA pengerjaan standar (jam)
  },
  support: {
    helpdeskEmail: 'it-support@teknomandiri.co.id',
    hotlineContact: '0812-XXXX-XXXX',
    operatingHours: 'Senin - Jumat, 08:30 - 17:30 WIB',
  },
  initialAdmin: {
    name: 'Nama IT Manager Anda',
    email: 'it.manager@teknomandiri.co.id',
    nik: 'ITM-00101',
    division: 'IT Operations Management',
  },
};
```
*Seluruh kop cetak Berita Acara (BAST), judul navbar, formulir login, dan hak akses domain email otomatis mengikuti konfigurasi ini.*

### (Opsional) Hubungkan ke Cloud Firestore Anda Sendiri
Jika Anda ingin data tersinkronisasi secara real-time antar-perangkat via cloud:
1. Buat proyek di [Firebase Console](https://console.firebase.google.com).
2. Salin berkas template kredensial:
   ```bash
   cp firebase-applet-config.example.json firebase-applet-config.json
   ```
3. Buka `firebase-applet-config.json` dan tempelkan kunci proyek Anda:
   ```json
   {
     "projectId": "proyek-itsm-anda",
     "appId": "1:xxxx:web:xxxx",
     "apiKey": "AIzaSy...",
     "authDomain": "proyek-itsm-anda.firebaseapp.com",
     "firestoreDatabaseId": "(default)"
   }
   ```
4. Deploy aturan keamanan:
   ```bash
   npx firebase-tools deploy --only firestore:rules
   ```

---

## 👥 4 Portal Peran Operasional

| Portal | Role | Routing URL | Sasaran Pengguna & Tanggung Jawab |
|---|---|---|---|
| **Portal Karyawan** | `EMPLOYEE` | `/user` | Pelaporan tiket insiden/layanan, pelacakan real-time, panduan mandiri (*Knowledge Base*), serta validasi akhir tuntas & rating bintang. |
| **Workspace Teknisi** | `TECHNICIAN` | `/support` | Meja On-Desk Triage Planner, filter duplikasi tiket, eksekusi checklist SOP terpandu, upload bukti perbaikan, dan pengajuan audit QC. |
| **Portal IT Manager** | `IT_MANAGER` | `/admin` | Pengawasan antrean insiden global, persetujuan Tier-1 (QC Review), master direktori karyawan, CMDB inventaris kantor, dan audit SIEM. |
| **Portal GA / HC** | `GENERAL_AFFAIRS` | `/assets` | Manajemen fasilitas umum kantor, perlengkapan non-IT, serta Brankas Sandi Digital (*Digital Assets & License Vault*). |

---

## 🔄 Alur Kerja Siklus Hidup Tiket (ITSM Workflow)

```mermaid
flowchart TD
    classDef startNode fill:#003351,stroke:#93ccff,stroke-width:2px,color:#dae2fd;
    classDef stepNode fill:#171f33,stroke:#3f4850,stroke-width:1.5px,color:#dae2fd;
    classDef alertNode fill:#3b1b1f,stroke:#ffb4ab,stroke-width:1.5px,color:#ffb4ab;
    classDef successNode fill:#0a291f,stroke:#68dba9,stroke-width:2px,color:#68dba9;
    classDef closedNode fill:#0b1326,stroke:#82d3ff,stroke-width:2px,color:#82d3ff;

    A(["1. Pelaporan Tiket oleh Karyawan (Portal /user)"]) --> B["Otomasi Intake & Telemetri Peramban"]
    B --> C["Status: ON_DESK (Meja Triage Teknisi)"]:::startNode
    
    subgraph TAHAP_1["Tahap 1: On-Desk Triage & Intake"]
        C --> D{"Pemeriksaan Duplikasi & Alokasi"}:::stepNode
        D -- "Duplikat Terdeteksi" --> D1["Tandai Duplikat / Gabungkan"]:::alertNode
        D -- "Valid" --> E["Penetapan PIC Teknisi & Target SLA"]:::stepNode
    end

    E --> F["Status: IN_PROGRESS (Dalam Pengerjaan)"]:::startNode

    subgraph TAHAP_2["Tahap 2: Remediasi & Eksekusi SOP"]
        F --> G["Teknisi Menerapkan Checklist Runbook SOP"]:::stepNode
        G --> H["Pencatatan Log Remediasi & Bukti / Evidence"]:::stepNode
        H --> I["Pengerjaan Teknis Selesai"]:::stepNode
    end

    I --> J["Status: UNDER_VERIFICATION (Verifikasi 2-Tahap)"]:::startNode

    subgraph TAHAP_3["Tahap 3: Verifikasi Bertingkat (Dual-Tier Sign-Off)"]
        J --> K{"Tier 1: Review IT Manager"}:::stepNode
        K -- "Perlu Perbaikan" --> K_REVISE["Revisi Kembali ke Teknisi"]:::alertNode
        K_REVISE --> F
        K -- "Disetujui (Approved)" --> L{"Tier 2: Validasi Klien Pelapor"}:::stepNode
        L -- "Masalah Belum Tuntas" --> L_REJECT["Klien Minta Peninjauan Ulang"]:::alertNode
        L_REJECT --> F
        L -- "Tuntas & Berikan Rating" --> M["Validasi Selesai (Bintang 1-5 & Feedback)"]:::successNode
    end

    M --> N["Status: CLOSED (Ditutup Secara Final)"]:::closedNode

    subgraph TAHAP_4["Tahap 4: Pengarsipan & Riwayat Selesai"]
        N --> O["Dikeluarkan dari Antrean Tiket Global (Antrean Bersih: 0)"]:::closedNode
        O --> P["Diarsipkan Secara Permanen di Riwayat Selesai (Closed Vault)"]:::closedNode
        P --> Q["Dokumen BAST & Laporan Kasus Siap Cetak / Ekspor CSV"]:::closedNode
    end
```

---

## 🖥️ Diagnostik Telemetri Hardware & Layanan Non-Perangkat

Sistem dilengkapi **Live Hardware Diagnostic & Specification Inspector**:
- **Perangkat Fisik (Laptop / Desktop / PC)**: Mendeteksi langsung (*read-only*) vendor GPU WebGL aktif, jumlah logical core prosesor, memori estimasi, dan resolusi layar pengguna.
- **Layanan Non-Perangkat (Akses Software / Lisensi SaaS)**: Jika tiket berkategori software/akun (seperti lisensi Canva Pro, Office 365, atau akses VPN), dashboard otomatis menampilkan ringkasan lisensi dan akun IAM tanpa merender komponen hardware fisik palsu.

---

## 🔐 Arsitektur Keamanan & Proteksi Data Pribadi

1. **Decoupled Configuration**:
   Berkas `firebase-applet-config.json` dikecualikan secara ketat dari Git (`.gitignore`). Kredensial cloud tidak pernah terekspos ke repositori publik.
2. **Aturan Database Ketat (`firestore.rules`)**:
   Aturan Cloud Firestore dirancang khusus untuk mencegah manipulasi data tidak sah, dengan kebijakan *default deny* pada seluruh koleksi di luar alur operasional.
3. **Penyimpanan Brankas Sandi Digital Klien**:
   Kredensial dan sandi di dalam menu *Sandi Vault* tersimpan secara lokal di peramban staf penanggung jawab dan **tidak pernah dikirimkan atau disimpan ke cloud publik**.

---

## 🏗️ Arsitektur Teknologi

```
IT-Labs Starter Framework/
├── Client Tier      : React 19 (Hooks, Context, Strict State)
├── Bundler & Dev    : Vite 8.3 (Fast HMR & Chunk Split Optimization)
├── Styling & Design : Tailwind CSS v4.0 + Google Material Symbols Outlined
├── Type Safety      : TypeScript 5.x (Strict Type Contracts & ITSM Schemas)
├── Cloud Database   : Google Cloud Firestore (Real-time NoSQL Collections)
└── Cloud Edge       : Firebase Hosting (Edge CDN Deployment)
```

---

## 📁 Struktur Repositori

```
IT-Labs/
├── firebase-applet-config.example.json # Template konfigurasi Firebase
├── .env.example                        # Contoh variabel lingkungan lokal
├── firestore.rules                     # Aturan keamanan database Firestore
├── firebase.json                       # Konfigurasi routing Firebase Hosting
├── package.json                        # Paket dependensi proyek
├── src/
│   ├── config/
│   │   └── company.config.ts           # 🌟 KONFIGURASI TUNGGAL IDENTITAS PERUSAHAAN & IT MANAGER (WHITE-LABEL)
│   ├── components/
│   │   ├── auth/                       # Login gateway & otentikasi peran
│   │   ├── common/                     # TopHeader, Notifikasi, BAST Modal, Telemetri
│   │   ├── employee/                   # Portal Karyawan (CreateTicket, MyTickets)
│   │   ├── manager/                    # Portal IT Manager & GA/HC (QC Review, CMDB, Vault)
│   │   └── technician/                 # Workspace Teknisi (OnDesk, Executing, Closed Vault)
│   ├── data/
│   │   ├── corporateMasterEmployees.ts # Direktori master starter akun demo
│   │   └── mockData.ts                 # Sample workflow steps, runbook & audit log
│   ├── services/
│   │   └── firebase.ts                 # Pemuat aman koneksi Firestore & subscribers
│   ├── types/
│   │   └── itsm.ts                     # Definisi tipe TypeScript alur ITSM
│   ├── utils/                          # Helper telemetri, deteksi duplikasi, exporter
│   ├── App.tsx                         # State root aplikasi & router peran
│   ├── main.tsx                        # Entry point React
│   └── index.css                       # Tema visual Clinical Precision Tech
└── vite.config.ts                      # Konfigurasi build Vite & manual chunks
```

---

## 📜 Lisensi & Atribusi

Proyek ini dibuat dan dikembangkan secara independen oleh **Harits Maulana Muzakki** ([@JunShichi](https://github.com/JunShichi)) sebagai **Open-Source Starter Template** di bawah lisensi [MIT](LICENSE).

Anda bebas mengkloning, memodifikasi, dan menggunakan kerangka kerja ini untuk keperluan internal perusahaan, komunitas, lembaga nirlaba, maupun proyek komersial Anda.

Hak Cipta © 2026 **Harits Maulana Muzakki**. Seluruh hak cipta dilindungi undang-undang.
