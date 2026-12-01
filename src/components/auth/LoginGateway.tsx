import React, { useState, useEffect } from 'react';
import { UserRole, UserProfile } from '../../types/itsm';
import { COMPANY_CONFIG } from '../../config/company.config';
import { CORPORATE_MASTER_EMPLOYEES } from '../../data/corporateMasterEmployees';
import { LanguageSwitcher } from '../common/LanguageSwitcher';
import { useTranslation } from '../../i18n';
import {
  getStoredEmployees,
  saveStoredEmployees,
  checkIsMasterDbInitialized,
} from '../manager/EmployeeDatabaseView';
import {
  isFirebaseConfigured,
  signInWithGoogle,
  signOutGoogle,
  fetchEmployeeByEmail,
} from '../../services/firebase';

interface LoginGatewayProps {
  onLoginSuccess: (role: UserRole, userProfile: UserProfile) => void;
  /** Pesan di atas tombol masuk, mis. saat pengguna membuka tautan lacak tiket sebelum login. */
  notice?: string;
}

type PortalRole = 'EMPLOYEE' | 'TECHNICIAN' | 'IT_MANAGER' | 'GENERAL_AFFAIRS';

// Pemetaan jabatan resmi di direktori karyawan ke portal IT Labs.
export const mapOfficialRoleToPortal = (officialRole: string): PortalRole => {
  if (officialRole === 'IT Manager') return 'IT_MANAGER';
  if (officialRole === 'IT Staff') return 'TECHNICIAN';
  if (
    officialRole === 'Human Capital Supervisor' ||
    officialRole === 'HC Staff' ||
    officialRole === 'General Affairs Staff'
  ) {
    return 'GENERAL_AFFAIRS';
  }
  return 'EMPLOYEE';
};

const allowedDomains = (): string[] =>
  (COMPANY_CONFIG.domains?.allowedEmailDomains || []).map((d) => d.trim().toLowerCase().replace(/^@?/, '@'));

const GOOGLE_ERROR_MESSAGES: Record<string, string> = {
  'auth/popup-blocked': 'Browser memblokir jendela login Google. Izinkan pop-up untuk situs ini, lalu coba lagi.',
  'auth/operation-not-allowed': 'Login Google belum diaktifkan di Firebase Authentication. Hubungi IT Manager.',
  'auth/configuration-not-found': 'Firebase Authentication belum disiapkan untuk project ini. IT Manager perlu mengaktifkan login Google di Firebase Console.',
  'auth/unauthorized-domain': 'Alamat situs ini belum diizinkan untuk login Google di Firebase. Hubungi IT Manager.',
  'auth/network-request-failed': 'Koneksi ke Google terputus. Periksa internet, lalu coba lagi.',
  'permission-denied': 'Direktori karyawan tidak bisa dibaca dengan akun ini. Hubungi IT Manager.',
};

export const LoginGateway: React.FC<LoginGatewayProps> = ({ onLoginSuccess, notice }) => {
  const { t, language } = useTranslation();
  const isMasterInitialized = checkIsMasterDbInitialized();
  const [isMasterDbInit, setIsMasterDbInit] = useState(isMasterInitialized);
  const [identity, setIdentity] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [lockNotice, setLockNotice] = useState<string | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);

  // Login dengan akun Google organisasi; peran diambil dari direktori karyawan di Firestore.
  const handleGoogleLogin = async () => {
    setAuthError(null);
    setIsLoading(true);
    try {
      const account = await signInWithGoogle();
      const domains = allowedDomains();
      if (!account.email || !domains.some((d) => account.email.endsWith(d))) {
        await signOutGoogle();
        setAuthError(
          `Akun ${account.email || 'ini'} bukan akun organisasi. Masuk dengan akun Google ${domains.join(', ')}.`
        );
        return;
      }
      if (!account.emailVerified) {
        await signOutGoogle();
        setAuthError('Email akun Google ini belum terverifikasi.');
        return;
      }
      const employee = await fetchEmployeeByEmail(account.email);
      if (!employee) {
        await signOutGoogle();
        setAuthError(
          `Akun ${account.email} belum terdaftar di direktori karyawan ${COMPANY_CONFIG.brand.name}. Hubungi IT Manager untuk didaftarkan.`
        );
        return;
      }
      if (employee.googleStatus === 'SUSPENDED') {
        await signOutGoogle();
        setAuthError(
          `Akun ${employee.name || account.email} sedang ditangguhkan. Hubungi IT Manager atau HC untuk mengaktifkannya kembali.`
        );
        return;
      }
      const portal = mapOfficialRoleToPortal(employee.role);
      onLoginSuccess(portal, {
        name: employee.name || account.displayName || account.email,
        email: account.email,
        nik: employee.nik || '',
        role: portal,
        division: employee.division || '',
        avatar: employee.avatar || (employee.name || account.email).slice(0, 2).toUpperCase(),
        officialRoleTitle: employee.role,
      });
    } catch (err: any) {
      const code: string = err?.code || '';
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') return;
      await signOutGoogle();
      setAuthError(GOOGLE_ERROR_MESSAGES[code] || `Gagal masuk (${code || err?.message || 'kesalahan tidak dikenal'}).`);
    } finally {
      setIsLoading(false);
    }
  };

  // Sync state master DB initialization across tabs/portals
  useEffect(() => {
    const handleDbChange = () => {
      const init = checkIsMasterDbInitialized();
      setIsMasterDbInit(init);
    };
    window.addEventListener('itsm_master_db_state_changed', handleDbChange);
    window.addEventListener('itsm_employees_updated', handleDbChange);
    return () => {
      window.removeEventListener('itsm_master_db_state_changed', handleDbChange);
      window.removeEventListener('itsm_employees_updated', handleDbChange);
    };
  }, []);

  // Resolusi profil dan pemetaan portal berdasarkan peran resmi korporat terdaftar
  const resolveLoginAccount = (
    idText: string
  ): { portal: 'EMPLOYEE' | 'TECHNICIAN' | 'IT_MANAGER' | 'GENERAL_AFFAIRS'; profile: UserProfile } => {
    const cleanId = idText.trim();
    const storedEmployees = getStoredEmployees();
    const cleanLower = cleanId.toLowerCase();
    const inputPrefix = cleanLower.includes('@') ? cleanLower.split('@')[0] : cleanLower;

    // 1. Cari kecocokan di database master karyawan terdaftar
    const matched = storedEmployees.find((e) => {
      const emailLower = e.email.toLowerCase();
      const emailPrefix = emailLower.split('@')[0];
      return (
        emailLower === cleanLower ||
        emailPrefix === cleanLower ||
        emailPrefix === inputPrefix ||
        e.nik.toLowerCase() === cleanLower ||
        e.name.toLowerCase() === cleanLower ||
        (cleanLower.length > 3 && e.name.toLowerCase().includes(cleanLower))
      );
    });

    if (matched) {
      // Validasi akun Google Workspace berstatus ditangguhkan (SUSPENDED)
      if (matched.googleStatus === 'SUSPENDED') {
        throw new Error(`SUSPENDED_ACCOUNT:${matched.name}:${matched.email}`);
      }

      // Pemetaan Hak Akses Resmi ke Portal Sesuai Kebijakan:
      // 1. IT Manager -> IT_MANAGER
      // 2. Human Capital Supervisor / General Affairs -> GENERAL_AFFAIRS
      // 3. IT Staff / Support Technician -> TECHNICIAN
      // 4. HC Staff / GA Staff -> GENERAL_AFFAIRS
      // 5. Seluruh staf lainnya -> EMPLOYEE
      let portalRole: 'EMPLOYEE' | 'TECHNICIAN' | 'IT_MANAGER' | 'GENERAL_AFFAIRS' = 'EMPLOYEE';
      if (matched.role === 'IT Manager') {
        portalRole = 'IT_MANAGER';
      } else if (matched.role === 'IT Staff') {
        portalRole = 'TECHNICIAN';
      } else if (
        matched.role === 'Human Capital Supervisor' ||
        matched.role === 'HC Staff' ||
        matched.role === 'General Affairs Staff'
      ) {
        portalRole = 'GENERAL_AFFAIRS';
      } else {
        portalRole = 'EMPLOYEE';
      }

      return {
        portal: portalRole,
        profile: {
          name: matched.name,
          email: matched.email,
          nik: matched.nik,
          role: portalRole,
          division: matched.division,
          avatar: matched.avatar,
          officialRoleTitle: matched.role,
        },
      };
    }

    // 2. Fallback darurat jika database master belum diinisiasi untuk pemegang peran resmi
    const adminConfig = COMPANY_CONFIG.initialAdmin;
    const adminEmailMatch = Boolean(adminConfig?.email && cleanLower === adminConfig.email.toLowerCase());
    const adminNameMatch = Boolean(adminConfig?.name && cleanLower.includes(adminConfig.name.toLowerCase()));
    const adminNikMatch = Boolean(adminConfig?.nik && cleanLower === adminConfig.nik.toLowerCase());

    if (cleanLower.includes('admin') || cleanLower.includes('manager') || adminEmailMatch || adminNameMatch || adminNikMatch) {
      return {
        portal: 'IT_MANAGER',
        profile: {
          name: adminConfig?.name || 'Administrator IT',
          email: adminConfig?.email || 'admin.it@example.com',
          nik: adminConfig?.nik || 'ITM-00001',
          role: 'IT_MANAGER',
          division: adminConfig?.division || 'IT Operations Management',
          avatar: adminConfig?.avatar || 'AI',
          officialRoleTitle: 'IT Manager',
        },
      };
    }

    if (cleanLower.includes('teknisi') || cleanLower.includes('staf it') || cleanLower.includes('it staff')) {
      const tech = storedEmployees.find((e) => e.role === 'IT Staff') || CORPORATE_MASTER_EMPLOYEES.find((e) => e.role === 'IT Staff');
      return {
        portal: 'TECHNICIAN',
        profile: {
          name: tech?.name || 'Staf IT Support',
          email: tech?.email || 'support.it@example.com',
          nik: tech?.nik || 'TECH-00001',
          role: 'TECHNICIAN',
          division: tech?.division || 'IT Support & Operations',
          avatar: tech?.avatar || 'IT',
          officialRoleTitle: 'IT Staff',
        },
      };
    }

    if (cleanLower.includes('ga') || cleanLower.includes('hc') || cleanLower.includes('human capital') || cleanLower.includes('general affair')) {
      const gaEmp = storedEmployees.find((e) => e.role === 'Human Capital Supervisor' || e.role === 'General Affairs Staff' || e.role === 'HC Staff') ||
        CORPORATE_MASTER_EMPLOYEES.find((e) => e.role === 'Human Capital Supervisor' || e.role === 'General Affairs Staff');
      return {
        portal: 'GENERAL_AFFAIRS',
        profile: {
          name: gaEmp?.name || 'GA & HC Operations',
          email: gaEmp?.email || 'ga.hc@example.com',
          nik: gaEmp?.nik || 'GA-00001',
          role: 'GENERAL_AFFAIRS',
          division: gaEmp?.division || 'General Affairs & Human Capital',
          avatar: gaEmp?.avatar || 'GA',
          officialRoleTitle: gaEmp?.role || 'General Affairs Staff',
        },
      };
    }

    // Jika akun tidak ditemukan di database master
    throw new Error(`UNREGISTERED_EMPLOYEE:${cleanId}`);
  };

  const handleExecuteLogin = () => {
    const targetId = identity.trim();
    if (!targetId) {
      alert('Mohon masukkan Email Korporat atau NIK Karyawan Anda terlebih dahulu.');
      return;
    }

    try {
      const { portal, profile } = resolveLoginAccount(targetId);

      // Validasi urutan akses: master database aktif jika terinisiasi atau direktori terisi
      const isMasterInit = checkIsMasterDbInitialized() || getStoredEmployees().length > 0;
      if (!isMasterInit && portal !== 'IT_MANAGER') {
        const roleLabel =
          portal === 'GENERAL_AFFAIRS'
            ? 'HC / General Affairs'
            : portal === 'TECHNICIAN'
              ? 'Staf IT Teknisi'
              : 'Karyawan';
        setLockNotice(
          `Portal ${roleLabel} terkunci. Sesuai tata kelola IT, database master karyawan dan aset kantor harus diinisiasi terlebih dahulu oleh IT Operations Manager (${COMPANY_CONFIG.initialAdmin.name}).`
        );
        return;
      }

      setIsLoading(true);
      setTimeout(() => {
        setIsLoading(false);
        onLoginSuccess(portal, profile);
      }, 400);
    } catch (err: any) {
      if (err.message && err.message.startsWith('SUSPENDED_ACCOUNT:')) {
        const [, name, email] = err.message.split(':');
        alert(
          `AKSES DITOLAK: Akun "${name}" (${email}) berstatus DITANGGUHKAN (SUSPENDED) pada Konsol Admin Google Workspace.\n\nSesuai standar keamanan korporat, akun yang ditangguhkan tidak dapat mengakses portal IT Labs. Silakan hubungi IT Manager atau HC untuk reaktivasi.`
        );
      } else if (err.message && err.message.startsWith('UNREGISTERED_EMPLOYEE:')) {
        const id = err.message.split(':')[1] || targetId;
        alert(
          `Akun karyawan "${id}" belum terdaftar di Database Master Karyawan IT Labs.\n\nSesuai tata kelola korporat, hanya akun resmi yang terdaftar yang dapat masuk ke sistem. Silakan periksa kembali email atau NIK Anda.`
        );
      } else {
        alert(err.message || 'Gagal melakukan autentikasi.');
      }
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleExecuteLogin();
  };

  return (
    <div className="min-h-screen bg-[#0b1326] text-[#dae2fd] flex items-center justify-center p-4 selection:bg-[#3198dc] selection:text-[#002c47] relative overflow-hidden select-none">
      {/* Ambient Tech Grid Backdrop */}
      <div className="absolute inset-0 grid-lines pointer-events-none opacity-40"></div>

      {/* Top Floating Language Switcher */}
      <div className="absolute top-4 right-4 z-20">
        <LanguageSwitcher variant="compact" />
      </div>

      {/* Main Authentication Center */}
      <main className="w-full max-w-[440px] z-10 py-6">
        <div className="space-y-6">
          {/* Header Title */}
          <div className="text-center space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#222a3d] border border-[#3f4850]/60 mb-1">
              <span className="material-symbols-outlined text-[15px] text-[#93ccff]">terminal</span>
              <span className="font-code text-[11px] text-[#93ccff] uppercase tracking-wider font-semibold">
                {t.auth.systemBadge}
              </span>
            </div>
            <h2 className="font-headline font-extrabold text-2xl md:text-3xl text-[#dae2fd] tracking-tight">
              {language === 'en' ? 'Sign in to' : 'Masuk ke'} {COMPANY_CONFIG.brand.name}
            </h2>
            <p className="font-body text-xs text-[#89929b] font-medium tracking-wide">
              {COMPANY_CONFIG.brand.tagline}
            </p>
          </div>

          {/* Lock Notice Banner (Jika Master Database belum diinisiasi) */}
          {lockNotice && (
            <div className="p-3.5 rounded-xl bg-[#93000a]/30 border border-[#ffb4ab]/60 text-[#ffdad6] text-xs font-body flex items-start justify-between gap-3 animate-fadeIn">
              <div className="flex items-start gap-2.5">
                <span className="material-symbols-outlined text-[18px] text-[#ffb4ab] shrink-0 mt-0.5">lock</span>
                <div className="space-y-1">
                  <span className="font-headline font-bold text-xs text-[#dae2fd] block">Akses Portal Terkunci</span>
                  <p className="text-[11px] text-[#ffdad6] leading-relaxed">{lockNotice}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setLockNotice(null)}
                className="text-[#ffb4ab] hover:text-[#dae2fd] cursor-pointer"
              >
                <span className="material-symbols-outlined text-sm">close</span>
              </button>
            </div>
          )}

          {notice && (
            <div className="p-3.5 rounded-xl bg-[#3198dc]/15 border border-[#93ccff]/40 text-[#dae2fd] text-xs font-body flex items-start gap-2.5">
              <span className="material-symbols-outlined text-[18px] text-[#93ccff] shrink-0">info</span>
              <p className="leading-relaxed">{notice}</p>
            </div>
          )}

          {authError && (
            <div role="alert" className="p-3.5 rounded-xl bg-[#93000a]/30 border border-[#ffb4ab]/60 text-[#ffdad6] text-xs font-body flex items-start justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <span className="material-symbols-outlined text-[18px] text-[#ffb4ab] shrink-0 mt-0.5">error</span>
                <div className="space-y-1">
                  <span className="font-headline font-bold text-xs text-[#dae2fd] block">
                    {language === 'en' ? 'Could not sign in' : 'Tidak bisa masuk'}
                  </span>
                  <p className="text-[11px] text-[#ffdad6] leading-relaxed">{authError}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setAuthError(null)}
                aria-label={language === 'en' ? 'Dismiss' : 'Tutup pesan'}
                className="text-[#ffb4ab] hover:text-[#dae2fd] cursor-pointer"
              >
                <span className="material-symbols-outlined text-sm">close</span>
              </button>
            </div>
          )}

          {/* Glass Form Container */}
          <div className="custom-glass p-6 md:p-7 rounded-2xl shadow-2xl space-y-5">
            {isFirebaseConfigured ? (
              <div className="space-y-3">
                <button
                  type="button"
                  onClick={handleGoogleLogin}
                  disabled={isLoading}
                  className="w-full py-3 px-4 rounded-xl bg-white text-[#1f1f1f] hover:bg-[#f2f2f2] font-headline text-sm font-bold flex items-center justify-center gap-3 shadow-lg transition-all duration-150 active:scale-[0.98] disabled:opacity-75 cursor-pointer"
                >
                  {isLoading ? (
                    <>
                      <span className="material-symbols-outlined text-[20px] animate-spin">progress_activity</span>
                      <span>{t.auth.authenticating}</span>
                    </>
                  ) : (
                    <>
                      <svg aria-hidden="true" width="18" height="18" viewBox="0 0 48 48">
                        <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/>
                        <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/>
                        <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/>
                        <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/>
                      </svg>
                      <span>{language === 'en' ? 'Sign in with Google' : 'Masuk dengan Google'}</span>
                    </>
                  )}
                </button>
                <p className="font-body text-[11px] text-[#89929b] text-center leading-relaxed">
                  {language === 'en' ? 'Use your organization Google account: ' : 'Gunakan akun Google organisasi: '}
                  {allowedDomains().join(', ')}
                </p>
              </div>
            ) : (
            <form onSubmit={handleSubmit} className="space-y-4" autoComplete="off">
              <div>
                <div className="flex items-center justify-between mb-1.5 text-xs font-label">
                  <label htmlFor="identity" className="text-[#dae2fd] font-medium">
                    {t.auth.emailLabel}
                  </label>
                  <span className="text-[#68dba9] font-code text-[11px] flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#68dba9]"></span> Akun {COMPANY_CONFIG.brand.shortName}
                  </span>
                </div>
                <div className="relative flex items-center rounded-xl border border-[#3f4850]/70 bg-[#060e20] focus-within:border-[#93ccff] focus-within:ring-1 focus-within:ring-[#93ccff]/30 transition-all overflow-hidden">
                  <div className="pl-3.5 flex items-center pointer-events-none text-[#89929b] shrink-0">
                    <span className="material-symbols-outlined text-[19px]">account_circle</span>
                  </div>
                  <input
                    id="identity"
                    name="corporate_user_identity"
                    type="text"
                    value={identity}
                    onChange={(e) => setIdentity(e.target.value)}
                    required
                    autoComplete="off"
                    autoCorrect="off"
                    autoCapitalize="none"
                    spellCheck="false"
                    placeholder={`Contoh: ${COMPANY_CONFIG.initialAdmin?.email || 'admin.it@example.com'}`}
                    className="w-full bg-[#060e20] border-0 px-3 py-3 text-[#dae2fd] text-xs font-body focus:ring-0 focus:outline-none placeholder:text-[#89929b]"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 px-4 rounded-xl bg-[#93ccff] text-[#003351] hover:bg-[#3198dc] hover:text-white font-headline text-sm font-bold flex items-center justify-center gap-2 shadow-lg shadow-[#3198dc]/20 transition-all duration-150 active:scale-[0.98] disabled:opacity-75 cursor-pointer mt-2"
              >
                {isLoading ? (
                  <>
                    <span className="material-symbols-outlined text-[20px] animate-spin">progress_activity</span>
                    <span>{t.auth.authenticating}</span>
                  </>
                ) : (
                  <>
                    <span className="material-symbols-outlined text-[20px]">login</span>
                    <span>{t.auth.loginButton}</span>
                    <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
                  </>
                )}
              </button>
            </form>
            )}

            {/* Public Ticket Tracking Quick Access (hanya mode demo lokal; versi online wajib login dulu) */}
            {!isFirebaseConfigured && (
            <div className="pt-3 border-t border-[#3f4850]/50 text-center space-y-2">
              <span className="font-body text-[11px] text-[#89929b] block">
                {language === 'en'
                  ? 'Already have a ticket and want to track progress?'
                  : 'Sudah memiliki tiket dan ingin memantau progres?'}
              </span>
              <button
                type="button"
                onClick={() => {
                  window.history.pushState({ trackingCode: '' }, '', '/track');
                  window.dispatchEvent(new CustomEvent('itsm_navigate_tracking', { detail: { code: '' } }));
                }}
                className="w-full py-2.5 px-3 rounded-xl bg-[#222a3d]/80 hover:bg-[#2d3449] border border-[#3f4850]/60 hover:border-[#93ccff]/40 text-[#93ccff] hover:text-white font-headline text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer active:scale-95 shadow-sm"
              >
                <span className="material-symbols-outlined text-[16px] text-[#68dba9]">track_changes</span>
                <span>{t.header.trackTicketShort}</span>
                <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
              </button>
            </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};
