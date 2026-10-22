import React, { useState } from 'react';
import { UserRole, UserProfile } from '../../types/itsm';
import { getStoredEmployees } from '../manager/EmployeeDatabaseView';

interface LoginGatewayProps {
  onLoginSuccess: (role: UserRole, userProfile: UserProfile) => void;
}

export const LoginGateway: React.FC<LoginGatewayProps> = ({ onLoginSuccess }) => {
  const [identity, setIdentity] = useState('hendra.gunawan');
  const [password, setPassword] = useState('OpsShield#2025!');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [targetRole, setTargetRole] = useState<'EMPLOYEE' | 'TECHNICIAN' | 'IT_MANAGER' | 'GENERAL_AFFAIRS'>('IT_MANAGER');

  const generateProfile = (role: 'EMPLOYEE' | 'TECHNICIAN' | 'IT_MANAGER' | 'GENERAL_AFFAIRS', idText: string): UserProfile => {
    const cleanId = idText.trim();
    const storedEmployees = getStoredEmployees();
    const cleanLower = cleanId.toLowerCase();

    // 1. Cek kecocokan di database resmi yang didaftarkan oleh IT Manager & HC
    const matched = storedEmployees.find((e) => {
      const emailPrefix = e.email.split('@')[0].toLowerCase();
      return (
        e.email.toLowerCase() === cleanLower ||
        emailPrefix === cleanLower ||
        e.nik.toLowerCase() === cleanLower ||
        e.name.toLowerCase() === cleanLower ||
        (cleanLower.length > 3 && e.name.toLowerCase().includes(cleanLower))
      );
    });

    if (matched) {
      return {
        name: matched.name,
        email: matched.email,
        nik: matched.nik,
        role: role,
        division: matched.division,
        avatar: matched.avatar,
      };
    }

    const defaultEmail =
      role === 'EMPLOYEE'
        ? 'siti.nurhaliza'
        : role === 'IT_MANAGER'
        ? 'hendra.gunawan'
        : role === 'GENERAL_AFFAIRS'
        ? 'dewi.lestari'
        : 'technician.reza';
    const email = cleanId.includes('@') ? cleanId : `${cleanId || defaultEmail}@kantor.co.id`;
    
    let name = '';
    let nik = '';
    let division = '';
    
    if (role === 'EMPLOYEE') {
      if (cleanId === 'siti.nurhaliza' || cleanId.toLowerCase().includes('siti')) {
        name = 'Siti Nurhaliza';
        nik = 'EMP-77102';
        division = 'Human Capital & HR';
      } else if (cleanId === 'karyawan.rian' || cleanId.toLowerCase().includes('rian')) {
        name = 'Rian Anggoro';
        nik = 'EMP-88204';
        division = 'FinOps Department';
      } else {
        const base = cleanId.split('@')[0].replace(/[^a-zA-Z0-9.]/g, '');
        name = base.split('.').map((s) => s.charAt(0).toUpperCase() + s.slice(1)).join(' ') || 'Siti Nurhaliza';
        nik = 'EMP-77102';
        division = 'Human Capital & HR';
      }
    } else if (role === 'IT_MANAGER') {
      name = 'Bpk. Hendra Gunawan';
      nik = 'ITM-00101';
      division = 'IT Operations Management';
    } else if (role === 'GENERAL_AFFAIRS') {
      if (cleanId.toLowerCase().includes('budi')) {
        name = 'Budi Santoso';
        nik = 'GA-33105';
      } else {
        name = 'Dewi Lestari';
        nik = 'GA-55409';
      }
      division = 'General Affairs & Asset Management';
    } else {
      if (cleanId === 'technician.reza' || cleanId.toLowerCase().includes('reza')) {
        name = 'Reza Pratama';
        nik = 'TECH-99104';
      } else {
        const base = cleanId.split('@')[0].replace(/[^a-zA-Z0-9.]/g, '');
        name = base.split('.').map((s) => s.charAt(0).toUpperCase() + s.slice(1)).join(' ') || 'Reza Pratama';
        nik = 'TECH-99104';
      }
      division = 'IT Operations Desk';
    }

    const initials =
      role === 'IT_MANAGER'
        ? 'HG'
        : role === 'GENERAL_AFFAIRS'
        ? name.split(' ').map((p) => p.charAt(0)).join('').slice(0, 2).toUpperCase() || 'DL'
        : name
            .split(' ')
            .map((p) => p.charAt(0))
            .join('')
            .slice(0, 2)
            .toUpperCase() || (role === 'EMPLOYEE' ? 'SN' : 'RP');

    return {
      name,
      email,
      nik,
      role,
      division,
      avatar: initials,
    };
  };

  const handleExecuteLogin = (forcedRole?: 'EMPLOYEE' | 'TECHNICIAN' | 'IT_MANAGER' | 'GENERAL_AFFAIRS') => {
    setIsLoading(true);
    const chosenRole =
      forcedRole ||
      (targetRole === 'GENERAL_AFFAIRS' || identity.toLowerCase().includes('ga') || identity.toLowerCase().includes('dewi') || identity.toLowerCase().includes('affairs')
        ? 'GENERAL_AFFAIRS'
        : identity.toLowerCase().includes('hendra') || targetRole === 'IT_MANAGER'
        ? 'IT_MANAGER'
        : identity.toLowerCase().includes('karyawan') || identity.toLowerCase().includes('siti') || targetRole === 'EMPLOYEE'
        ? 'EMPLOYEE'
        : 'TECHNICIAN');
    const profile = generateProfile(chosenRole, identity);

    setTimeout(() => {
      setIsLoading(false);
      onLoginSuccess(chosenRole, profile);
    }, 700);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleExecuteLogin();
  };

  const handleQuickRole = (role: 'EMPLOYEE' | 'TECHNICIAN' | 'IT_MANAGER' | 'GENERAL_AFFAIRS') => {
    setTargetRole(role);
    if (role === 'EMPLOYEE') {
      setIdentity('siti.nurhaliza');
    } else if (role === 'IT_MANAGER') {
      setIdentity('hendra.gunawan');
    } else if (role === 'GENERAL_AFFAIRS') {
      setIdentity('dewi.lestari');
    } else {
      setIdentity('technician.reza');
    }
  };

  return (
    <div className="min-h-screen bg-[#0b1326] text-[#dae2fd] flex flex-col justify-between selection:bg-[#3198dc] selection:text-[#002c47] relative overflow-hidden select-none">
      {/* Ambient Tech Grid Backdrop */}
      <div className="absolute inset-0 grid-lines pointer-events-none opacity-40"></div>

      {/* Top Enterprise Status Banner */}
      <header className="w-full bg-[#060e20] border-b border-[#3f4850]/40 sticky top-0 z-50">
        <div className="max-w-[1720px] mx-auto px-4 md:px-8 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-lg bg-[#222a3d] border border-[#3f4850]/50 flex items-center justify-center text-[#93ccff] shadow-sm">
              <span className="material-symbols-outlined text-[20px]">terminal</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="font-headline font-bold text-sm tracking-tight text-[#dae2fd]">
                IT Labs
              </span>
              <span className="text-[#3f4850] text-[14px]">/</span>
              <span className="font-label text-xs text-[#bfc7d2] font-medium">Bantu Teman ITSM</span>
              <span className="hidden sm:inline-flex px-2 py-0.5 rounded text-[10px] font-code bg-[#222a3d] text-[#93ccff] border border-[#93ccff]/20">
                v2.4 Clinical Ops
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 md:gap-4">
            <div className="hidden lg:flex items-center gap-3 pr-4 border-r border-[#3f4850]/30 text-[#bfc7d2] text-[11px] font-label">
              <span className="flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[14px] text-[#68dba9]">verified_user</span> ISO 27001
              </span>
              <span className="flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[14px] text-[#68dba9]">lock</span> 256-bit AES
              </span>
              <span className="flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[14px] text-[#93ccff]">badge</span> SSO / SAML 2.0 Ready
              </span>
            </div>
            <div className="flex items-center gap-2 bg-[#131b2e] px-3 py-1 rounded-full border border-[#3f4850]/50">
              <span className="w-2 h-2 rounded-full bg-[#68dba9] animate-pulse"></span>
              <span className="font-code text-[11px] text-[#68dba9] font-bold">99.98% OPERATIONAL</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Authentication Center */}
      <main className="flex-1 w-full max-w-[1720px] mx-auto flex items-center justify-center p-4 py-8 z-10">
        <div className="w-full max-w-[480px] space-y-6">
          {/* Header Title */}
          <div className="text-center space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#222a3d] border border-[#3f4850]/60 mb-1">
              <span className="material-symbols-outlined text-[15px] text-[#93ccff]">terminal</span>
              <span className="font-code text-[11px] text-[#93ccff] uppercase tracking-wider font-semibold">
                Enterprise IT Service Management
              </span>
            </div>
            <h2 className="font-headline font-extrabold text-2xl md:text-3xl text-[#dae2fd] tracking-tight">
              Masuk ke IT Labs
            </h2>
            <p className="font-body text-xs text-[#bfc7d2]">
              Sistem Manajemen Layanan IT Korporat & Triage Presisi
            </p>
          </div>

          {/* Quick Role Gateway Toggle Buttons (4 Portals: IT Manager, General Affairs, Teknisi, Karyawan) */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-1.5 bg-[#060e20] rounded-xl border border-[#3f4850]/60 text-xs font-label">
            <button
              type="button"
              onClick={() => handleQuickRole('IT_MANAGER')}
              className={`py-2 px-2 rounded-lg flex items-center justify-center gap-1.5 transition-all font-semibold ${
                targetRole === 'IT_MANAGER'
                  ? 'bg-[#a882ff] text-[#120826] shadow-sm'
                  : 'text-[#bfc7d2] hover:text-[#dae2fd]'
              }`}
            >
              <span className="material-symbols-outlined text-[15px]">verified_user</span>
              <span className="truncate">IT Manager</span>
            </button>
            <button
              type="button"
              onClick={() => handleQuickRole('GENERAL_AFFAIRS')}
              className={`py-2 px-2 rounded-lg flex items-center justify-center gap-1.5 transition-all font-semibold ${
                targetRole === 'GENERAL_AFFAIRS'
                  ? 'bg-[#e0b757] text-[#3e2c00] shadow-sm'
                  : 'text-[#bfc7d2] hover:text-[#dae2fd]'
              }`}
            >
              <span className="material-symbols-outlined text-[15px]">domain</span>
              <span className="truncate">GA / HC</span>
            </button>
            <button
              type="button"
              onClick={() => handleQuickRole('TECHNICIAN')}
              className={`py-2 px-2 rounded-lg flex items-center justify-center gap-1.5 transition-all font-semibold ${
                targetRole === 'TECHNICIAN'
                  ? 'bg-[#3198dc] text-[#002c47] shadow-sm'
                  : 'text-[#bfc7d2] hover:text-[#dae2fd]'
              }`}
            >
              <span className="material-symbols-outlined text-[15px]">engineering</span>
              <span className="truncate">Teknisi</span>
            </button>
            <button
              type="button"
              onClick={() => handleQuickRole('EMPLOYEE')}
              className={`py-2 px-2 rounded-lg flex items-center justify-center gap-1.5 transition-all font-semibold ${
                targetRole === 'EMPLOYEE'
                  ? 'bg-[#25a475] text-[#00311f] shadow-sm'
                  : 'text-[#bfc7d2] hover:text-[#dae2fd]'
              }`}
            >
              <span className="material-symbols-outlined text-[15px]">badge</span>
              <span className="truncate">Karyawan</span>
            </button>
          </div>

          {/* Glass Form Container */}
          <div className="custom-glass p-6 md:p-7 rounded-2xl shadow-2xl space-y-5">
            {/* SSO Corporate Button */}
            <button
              type="button"
              onClick={() => handleExecuteLogin(targetRole)}
              className="w-full flex items-center justify-between py-2.5 px-4 rounded-xl bg-[#222a3d] border border-[#3f4850]/60 hover:bg-[#2d3449] hover:border-[#93ccff]/50 text-[#dae2fd] font-label text-xs font-semibold transition-all shadow-sm active:scale-[0.99] group"
            >
              <div className="flex items-center gap-2.5">
                <span className="material-symbols-outlined text-[20px] text-[#93ccff] group-hover:rotate-12 transition-transform">
                  fingerprint
                </span>
                <span>Masuk dengan SSO Akun Korporat</span>
              </div>
              <span className="text-[10px] text-[#89929b] px-2 py-0.5 rounded bg-[#060e20] font-code border border-[#3f4850]/30">
                Azure AD / Okta
              </span>
            </button>

            {/* Divider */}
            <div className="relative my-4 flex items-center justify-center">
              <div className="border-t border-[#3f4850]/50 w-full"></div>
              <span className="bg-[#131b2e] px-3 py-0.5 rounded text-[10px] font-code uppercase tracking-wider text-[#89929b] absolute border border-[#3f4850]/40">
                atau Kredensial Domain / NIK
              </span>
            </div>

            {/* Login Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-1.5 text-xs font-label">
                  <label htmlFor="identity" className="text-[#dae2fd] font-medium">
                    Email Korporat / NIK / ID Karyawan
                  </label>
                  <span className="text-[#68dba9] font-code text-[11px] flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#68dba9]"></span> Domain Sync Active
                  </span>
                </div>
                <div className="relative flex rounded-xl border border-[#3f4850]/70 bg-[#060e20]/80 focus-within:border-[#93ccff] focus-within:ring-1 focus-within:ring-[#93ccff]/30 transition-all">
                  <div className="pl-3.5 flex items-center pointer-events-none text-[#89929b]">
                    <span className="material-symbols-outlined text-[19px]">badge</span>
                  </div>
                  <input
                    id="identity"
                    type="text"
                    value={identity}
                    onChange={(e) => setIdentity(e.target.value)}
                    required
                    placeholder="nama.user atau NIK"
                    className="w-full bg-transparent border-0 px-3 py-2.5 text-[#dae2fd] text-xs font-body focus:ring-0 focus:outline-none"
                  />
                  <div className="pr-3 flex items-center">
                    <span className="text-[11px] font-code text-[#bfc7d2] bg-[#222a3d] px-2 py-1 rounded border border-[#3f4850]/40">
                      @kantor.co.id
                    </span>
                  </div>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5 text-xs font-label">
                  <label htmlFor="password" className="text-[#dae2fd] font-medium">
                    Kata Sandi / Domain Password
                  </label>
                  <a
                    href="#forgot"
                    onClick={(e) => {
                      e.preventDefault();
                      alert('Silakan hubungi IT Helpdesk ext. 114 untuk reset kata sandi darurat.');
                    }}
                    className="text-[#93ccff] hover:underline text-[11px]"
                  >
                    Lupa Sandi?
                  </a>
                </div>
                <div className="relative flex items-center rounded-xl border border-[#3f4850]/70 bg-[#060e20]/80 focus-within:border-[#93ccff] focus-within:ring-1 focus-within:ring-[#93ccff]/30 transition-all">
                  <div className="pl-3.5 flex items-center pointer-events-none text-[#89929b]">
                    <span className="material-symbols-outlined text-[19px]">key</span>
                  </div>
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    placeholder="••••••••••••"
                    className="w-full bg-transparent border-0 px-3 py-2.5 text-[#dae2fd] text-xs font-body focus:ring-0 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="pr-3.5 text-[#89929b] hover:text-[#dae2fd] transition-colors focus:outline-none"
                  >
                    <span className="material-symbols-outlined text-[19px]">
                      {showPassword ? 'visibility_off' : 'visibility'}
                    </span>
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between pt-1 text-xs">
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    defaultChecked
                    className="w-4 h-4 rounded bg-[#222a3d] border-[#3f4850] text-[#3198dc] focus:ring-[#3198dc]"
                  />
                  <span className="text-[#bfc7d2] font-body text-xs">Ingat sesi di workstation ini</span>
                </label>
                <a
                  href="#helpdesk"
                  onClick={(e) => {
                    e.preventDefault();
                    alert('Hotline Helpdesk Darurat 24 Jam: Ext 114 / (021) 555-0114');
                  }}
                  className="inline-flex items-center gap-1 font-label text-xs text-[#68dba9] hover:underline"
                >
                  <span className="material-symbols-outlined text-[14px]">phone_in_talk</span>
                  <span>Helpdesk Darurat (Ext 114)</span>
                </a>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 px-4 rounded-xl bg-[#93ccff] text-[#003351] hover:bg-[#3198dc] hover:text-white font-headline text-sm font-bold flex items-center justify-center gap-2 shadow-lg shadow-[#3198dc]/20 transition-all duration-150 active:scale-[0.98] disabled:opacity-75"
              >
                {isLoading ? (
                  <>
                    <span className="material-symbols-outlined text-[20px] animate-spin">progress_activity</span>
                    <span>Mengotentikasi Sesi...</span>
                  </>
                ) : (
                  <>
                    <span className="material-symbols-outlined text-[20px]">login</span>
                    <span>Masuk ke Sistem</span>
                    <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
                  </>
                )}
              </button>
            </form>

            <div className="mt-4 pt-3.5 border-t border-[#3f4850]/40 flex items-center justify-between text-[11px] text-[#89929b] font-code">
              <span className="flex items-center gap-1">
                <span className="material-symbols-outlined text-[14px] text-[#68dba9]">shield</span>
                Sesi terenkripsi & dipantau SIEM
              </span>
              <span>IP: 10.24.112.42 (Internal)</span>
            </div>
          </div>

          <div className="text-center text-xs text-[#89929b]">
            <a href="#sop" className="hover:text-[#93ccff] transition-colors underline">
              SOP Keamanan Siber & Privasi IT Korporat
            </a>
          </div>
        </div>
      </main>

      {/* Global Enterprise Footer */}
      <footer className="w-full bg-[#060e20] border-t border-[#3f4850]/40 py-3.5 px-4 sm:px-8 text-[#89929b] text-[11px] font-body">
        <div className="max-w-[1720px] mx-auto flex flex-col md:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="text-[#dae2fd] font-semibold">IT Labs</span>
            <span>oleh Bantu Teman ITSM Platform © 2025. Seluruh Hak Cipta Dilindungi.</span>
            <span className="px-2 py-0.5 rounded bg-[#131b2e] text-[#89929b] text-[10px] font-code">
              Prod v2.4-b429
            </span>
          </div>
          <div className="flex items-center gap-2 text-outline">
            <span className="material-symbols-outlined text-[14px] text-[#68dba9]">lock</span>
            <span>Akses diaudit ketat sesuai SOP Keamanan Siber & RBAC Tier-1 Enterprise.</span>
          </div>
          <div className="flex items-center gap-4 text-xs font-label">
            <a href="#privacy" className="hover:text-[#93ccff] transition-colors">Kebijakan Privasi</a>
            <a href="#audit" className="hover:text-[#93ccff] transition-colors">Audit Log Policy</a>
            <a href="#noc" className="hover:text-[#93ccff] transition-colors">Pusat Bantuan NOC</a>
          </div>
        </div>
      </footer>
    </div>
  );
};
