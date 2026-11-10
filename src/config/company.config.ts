/**
 * ==============================================================================
 * IT LABS — CENTRALIZED TENANT & COMPANY CONFIGURATION (WHITE-LABEL TEMPLATE)
 * ==============================================================================
 * File ini merupakan satu-satunya sumber kebenaran (Single Source of Truth) untuk
 * identitas organisasi, domain, hak akses, dan pengaturan branding ITSM.
 * 
 * JIKA ANDA MENGGUNAKAN PROYEK INI SEBAGAI TEMPLATE UNTUK PERUSAHAAN / KANTOR LAIN:
 * Cukup ubah nilai pada objek `COMPANY_CONFIG` di bawah ini tanpa perlu memodifikasi
 * kode komponen antarmuka maupun database logika.
 * ==============================================================================
 */

export interface CompanyConfig {
  brand: {
    /** Nama sistem ITSM / platform (contoh: 'IT Labs', 'Helpdesk Core', 'TechOps') */
    name: string;
    /** Nama resmi entitas perusahaan / yayasan */
    organizationName: string;
    /** Nama panggilan pendek organisasi (contoh: 'Global Corp', 'Acme Ltd') */
    shortName: string;
    /** Subtitle singkat di bawah logo login (contoh: 'Enterprise ITSM Platform') */
    tagline: string;
    /** Deskripsi lengkap sistem operasional */
    systemSubtitle: string;
    /** Tahun hak cipta */
    copyrightYear: number;
    /** Standar kepatuhan audit & sertifikasi */
    complianceStandard: string;
  };

  domains: {
    /** Domain utama organisasi */
    primaryDomain: string;
    /** Daftar domain email yang diizinkan untuk otentikasi login */
    allowedEmailDomains: string[];
    /** Nama penyedia Single Sign-On (SSO) */
    ssoProviderName: string;
  };

  roles: {
    employee: {
      label: string;
      portalTitle: string;
      route: string;
      description: string;
    };
    technician: {
      label: string;
      portalTitle: string;
      route: string;
      description: string;
    };
    manager: {
      label: string;
      portalTitle: string;
      route: string;
      description: string;
    };
    generalAffairs: {
      label: string;
      portalTitle: string;
      route: string;
      description: string;
    };
  };

  standards: {
    /** Format awalan kode tiket (contoh: 'TKT' -> TKT-2026-XXXX) */
    ticketPrefix: string;
    /** Format awalan nomor tag aset kantor (contoh: 'ITL' -> ITL-PC-2026-001) */
    assetTagPrefix: string;
    /** Target SLA pengerjaan standar (dalam satuan jam) */
    defaultSlaHours: number;
    /** Interval auto-save draft formulir (dalam menit) */
    draftAutoSaveMinutes: number;
  };

  support: {
    /** Alamat email helpdesk resmi */
    helpdeskEmail: string;
    /** Hotline / WhatsApp kontak bantuan teknis */
    hotlineContact: string;
    /** Jam operasional helpdesk */
    operatingHours: string;
  };

  initialAdmin: {
    /** Nama penanggung jawab IT tertinggi / cloner yang melakukan setup pertama kali */
    name: string;
    /** Email korporat IT Manager */
    email: string;
    /** NIK / ID pegawai IT Manager */
    nik: string;
    /** Divisi operasional IT */
    division?: string;
    /** Avatar inisial */
    avatar?: string;
  };

  i18n?: {
    /** Bahasa default sistem ('en' untuk publik open-source, 'id' untuk internal organisasi) */
    defaultLanguage: 'en' | 'id' | string;
    /** Daftar bahasa yang didukung oleh sistem */
    supportedLanguages: Array<{
      code: string;
      label: string;
      flag?: string;
    }>;
  };
}

/**
 * Safe fallback loader for private company configuration (if present on local/internal environment)
 */
const privateConfigs: Record<string, any> = import.meta.glob('./company.config.private.ts', { eager: true });
const privateCompanyConfig: CompanyConfig | undefined = privateConfigs['./company.config.private.ts']?.COMPANY_CONFIG_PRIVATE;

/**
 * ==============================================================================
 * GENERIC WHITE-LABEL DEFAULT CONFIGURATION (FOR OPEN-SOURCE & PUBLIC REPOSITORY)
 * ==============================================================================
 * Konfigurasi default ini bersifat generic (dummy) untuk melindungi privasi entitas
 * organisasi saat kode diunggah ke repositori publik.
 * ==============================================================================
 */
export const GENERIC_DEFAULT_COMPANY_CONFIG: CompanyConfig = {
  brand: {
    name: 'IT Labs',
    organizationName: 'ACME Global Enterprises Ltd.',
    shortName: 'ACME Global',
    tagline: 'Enterprise ITSM Framework',
    systemSubtitle: 'Sistem Manajemen Layanan IT Korporat & Triage Presisi',
    copyrightYear: 2026,
    complianceStandard: 'ISO/IEC 20000-1 & ISO 27001 Operational Certified',
  },

  domains: {
    primaryDomain: 'example.com',
    allowedEmailDomains: ['@example.com', '@corp.local'],
    ssoProviderName: 'Enterprise Corporate SSO',
  },

  roles: {
    employee: {
      label: 'Karyawan',
      portalTitle: 'Portal Karyawan',
      route: '/user',
      description: 'Form input tiket baru cepat tanpa menu berbelit, dengan pelacakan progres mandiri via kode unik.',
    },
    technician: {
      label: 'Staf IT',
      portalTitle: 'Workspace Teknisi',
      route: '/support',
      description: 'Triage Meja On-Desk, guided runbook SOP, pencatatan evidence, dan eskalasi review.',
    },
    manager: {
      label: 'IT Manager',
      portalTitle: 'Portal IT Manager',
      route: '/admin',
      description: 'Pengawasan antrean global, persetujuan Tier-1 QC, master direktori, dan CMDB kantor.',
    },
    generalAffairs: {
      label: 'GA / HC',
      portalTitle: 'Portal HC / GA',
      route: '/hc-ga',
      description: 'Pengelolaan fasilitas kantor bersama, inventaris non-IT, dan Sandi Vault aset digital.',
    },
  },

  standards: {
    ticketPrefix: 'TKT',
    assetTagPrefix: 'ITL',
    defaultSlaHours: 8,
    draftAutoSaveMinutes: 1,
  },

  support: {
    helpdeskEmail: 'it-helpdesk@example.com',
    hotlineContact: '0812-XXXX-XXXX',
    operatingHours: 'Senin - Jumat, 08:00 - 17:00 WIB',
  },

  initialAdmin: {
    name: 'Administrator IT',
    email: 'admin.it@example.com',
    nik: 'ITM-00001',
    division: 'IT Operations Management',
    avatar: 'AI',
  },

  i18n: {
    defaultLanguage: 'en',
    supportedLanguages: [
      { code: 'en', label: 'English', flag: 'EN' },
      { code: 'id', label: 'Bahasa Indonesia', flag: 'ID' },
    ],
  },
};

export const COMPANY_CONFIG: CompanyConfig = privateCompanyConfig || GENERIC_DEFAULT_COMPANY_CONFIG;

