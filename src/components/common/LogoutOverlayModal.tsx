import React, { useState, useEffect, useMemo } from 'react';
import { UserRole, UserProfile } from '../../types/itsm';
import { getLiveClientHardwareSpecs, detectClientGpu } from '../../utils/deviceSpecsHelper';
import { COMPANY_CONFIG } from '../../config/company.config';
import { LanguageSwitcher } from './LanguageSwitcher';
import { useTranslation } from '../../i18n';

interface LogoutOverlayModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLogout: () => void;
  currentRole: UserRole;
  userProfile?: UserProfile;
}

export const LogoutOverlayModal: React.FC<LogoutOverlayModalProps> = ({
  isOpen,
  onClose,
  onLogout,
  currentRole,
  userProfile,
}) => {
  const { t, language } = useTranslation();
  const liveSpecs = useMemo(() => getLiveClientHardwareSpecs(), []);
  const gpuInfo = useMemo(() => detectClientGpu(), []);

  // Waktu Login Aktual Sesi Ini (Disimpan di sessionStorage saat pertama kali aktif)
  const [sessionLoginTime] = useState<string>(() => {
    try {
      const stored = sessionStorage.getItem('itsm_active_session_login_time');
      if (stored) return stored;
      const now = new Date();
      const timeStr = `Hari ini, ${now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })} WIB`;
      sessionStorage.setItem('itsm_active_session_login_time', timeStr);
      return timeStr;
    } catch (_) {
      return `Hari ini, ${new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })} WIB`;
    }
  });

  // Deteksi Jaringan & Endpoint IP Real-time
  const [clientEndpoint, setClientEndpoint] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      const host = window.location.hostname;
      return host === 'localhost' || host === '127.0.0.1' ? '127.0.0.1 (Localhost)' : `Client • ${host}`;
    }
    return 'Web Client (Real-time)';
  });

  useEffect(() => {
    let isMounted = true;
    try {
      const rtc = new RTCPeerConnection({ iceServers: [] });
      rtc.createDataChannel('');
      rtc.createOffer().then((offer) => rtc.setLocalDescription(offer));
      rtc.onicecandidate = (event) => {
        if (!event || !event.candidate) return;
        const candidate = event.candidate.candidate;
        const ipMatch = candidate.match(/([0-9]{1,3}(\.[0-9]{1,3}){3})/);
        if (ipMatch && ipMatch[1]) {
          if (isMounted) setClientEndpoint(`${ipMatch[1]} (LAN)`);
          rtc.close();
        }
      };
      setTimeout(() => {
        if (isMounted) {
          setClientEndpoint((prev) => {
            if (prev.includes('127.0.0.1') || prev.includes('(LAN)')) return prev;
            const host = window.location.hostname;
            return host === 'localhost' || host === '127.0.0.1' ? '127.0.0.1 (Localhost)' : `Koneksi Aktif (${host})`;
          });
        }
      }, 1200);
    } catch (_) {}
    return () => {
      isMounted = false;
    };
  }, []);

  // Nama Workstation yang terdeteksi secara real-time dari browser & hardware
  const realTimeWorkstation = useMemo(() => {
    const cores = typeof navigator !== 'undefined' ? navigator.hardwareConcurrency || 8 : 8;
    const ua = typeof navigator !== 'undefined' ? navigator.userAgent : '';
    const isWindows = /Windows/i.test(ua);
    const isMac = /Macintosh|Mac OS X/i.test(ua);
    const isLinux = /Linux/i.test(ua) && !/Android/i.test(ua);
    const isAndroid = /Android/i.test(ua);
    const isIOS = /iPhone|iPad/i.test(ua);

    if (gpuInfo.cleanRenderer && !gpuInfo.cleanRenderer.includes('Standard')) {
      const cleanGpu = gpuInfo.cleanRenderer
        .replace(/Laptop GPU|Direct3D.*|vs_.*|ps_.*/gi, '')
        .replace(/,/g, '')
        .trim();
      const osShort = isWindows ? 'Win11/10' : isMac ? 'macOS' : isLinux ? 'Linux' : isAndroid ? 'Android' : isIOS ? 'iOS' : 'Client';
      return `${osShort} • ${cleanGpu} (${cores}C)`;
    }

    if (isWindows) return `Windows PC/Laptop (${cores} Cores)`;
    if (isMac) return `Mac Workstation (${cores} Cores)`;
    if (isLinux) return `Linux PC (${cores} Cores)`;
    if (isAndroid) return `Perangkat Android (${cores} Cores)`;
    if (isIOS) return `Apple iOS Device`;
    return `${liveSpecs.platformLabel} (${cores} Cores)`;
  }, [gpuInfo, liveSpecs]);

  // Handle ESC key to close
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const isEmployee = currentRole === 'EMPLOYEE';
  const isManager = currentRole === 'IT_MANAGER';
  const isGA = currentRole === 'GENERAL_AFFAIRS';
  const isHumanCapital =
    userProfile?.name?.toLowerCase().includes('human capital') ||
    userProfile?.email?.toLowerCase().includes('humancapital');
  const officialRole = userProfile?.officialRoleTitle;
  const admin = COMPANY_CONFIG.initialAdmin;
  const userName =
    userProfile?.name ||
    (isGA ? (isHumanCapital ? 'Human Capital' : 'Staff GA / HC') : isManager ? (admin?.name || 'Administrator IT') : isEmployee ? 'Karyawan Pengguna' : 'Staf IT Support');
  const userEmail =
    userProfile?.email ||
    (isGA ? 'ga.hc@example.com' : isManager ? (admin?.email || 'admin.it@example.com') : isEmployee ? 'user@example.com' : 'support.it@example.com');
  const userNik =
    userProfile?.nik ||
    (isGA ? 'GA-00001' : isManager ? (admin?.nik || 'ITM-00001') : isEmployee ? 'EMP-00001' : 'TECH-00001');
  const userDivision =
    userProfile?.division ||
    (isGA ? 'General Affairs & Human Capital' : isManager ? (admin?.division || 'IT Operations') : isEmployee ? 'Divisi Operasional' : 'IT Support & Operations');
  const userAvatar =
    userProfile?.avatar ||
    (isGA ? 'GA' : isManager ? (admin?.avatar || 'AI') : isEmployee ? 'KP' : 'IT');

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#060e20]/80 backdrop-blur-md animate-fadeIn"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="w-full max-w-md bg-[#131b2e]/90 backdrop-blur-xl border border-[#3f4850] rounded-2xl shadow-2xl overflow-hidden flex flex-col text-[#dae2fd] animate-scaleUp"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="px-5 py-4 border-b border-[#3f4850]/50 bg-[#0b1326]/85 backdrop-blur-md flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#3198dc]/15 border border-[#93ccff]/40 flex items-center justify-center text-[#93ccff]">
              <span className="material-symbols-outlined text-[18px]">account_circle</span>
            </div>
            <div>
              <h3 className="font-headline font-bold text-sm text-[#dae2fd]">
                Sesi Akun Pengguna
              </h3>
              <p className="font-code text-[10px] text-[#89929b]">
                Otentikasi Terpusat • SSO Azure AD / Okta
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-7 h-7 rounded-lg bg-[#171f33] hover:bg-[#222a3d] border border-[#3f4850]/40 flex items-center justify-center text-[#89929b] hover:text-[#dae2fd] transition-colors"
            title="Tutup (ESC)"
          >
            <span className="material-symbols-outlined text-[16px]">close</span>
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 space-y-4">
          {/* User Profile Card */}
          <div className="p-4 rounded-xl bg-[#060e20]/80 border border-[#3f4850]/60 space-y-3">
            <div className="flex items-start gap-3.5">
              {/* Avatar */}
              <div className="relative shrink-0">
                <div
                  className={`w-12 h-12 rounded-xl flex items-center justify-center font-headline font-bold text-base shadow-inner border ${
                    officialRole === 'Direktur'
                      ? 'bg-[#e0b757]/20 text-[#ffe082] border-[#e0b757]/60 shadow-[0_0_10px_rgba(224,183,87,0.3)]'
                      : isGA
                      ? 'bg-[#e0b757]/20 text-[#ffe082] border-[#e0b757]/50'
                      : isManager
                      ? 'bg-[#a882ff]/20 text-[#c0a2ff] border-[#a882ff]/50'
                      : isEmployee
                      ? 'bg-[#3198dc]/20 text-[#93ccff] border-[#93ccff]/40'
                      : 'bg-[#25a475]/20 text-[#68dba9] border-[#68dba9]/40'
                  }`}
                >
                  {userAvatar}
                </div>
                <span
                  className="absolute -bottom-1 -right-1 w-3.5 h-3.5 rounded-full bg-[#68dba9] ring-2 ring-[#060e20] flex items-center justify-center"
                  title="Status Online"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse"></span>
                </span>
              </div>

              {/* Name & Identity */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h4 className="font-headline font-bold text-sm text-[#dae2fd] truncate">
                    {userName}
                  </h4>
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-code font-bold border ${
                      officialRole === 'Direktur'
                        ? 'bg-[#e0b757]/20 text-[#ffe082] border-[#e0b757]/50 font-bold'
                        : isGA
                        ? 'bg-[#e0b757]/20 text-[#ffe082] border-[#e0b757]/30'
                        : isManager
                        ? 'bg-[#a882ff]/20 text-[#c0a2ff] border-[#a882ff]/30'
                        : isEmployee
                        ? 'bg-[#3198dc]/20 text-[#93ccff] border-[#93ccff]/30'
                        : 'bg-[#25a475]/20 text-[#68dba9] border-[#68dba9]/30'
                    }`}
                  >
                    {officialRole ||
                      (isGA
                        ? 'Staf GA / HC'
                        : isManager
                        ? 'IT Operations Manager'
                        : isEmployee
                        ? 'Portal Karyawan'
                        : 'Tech L2 • On-Duty')}
                  </span>
                </div>
                <p className="font-code text-xs text-[#89929b] truncate mt-0.5">
                  {userEmail}
                </p>
                <p className="font-code text-[11px] text-[#bfc7d2] mt-0.5">
                  {userDivision} ({userNik})
                </p>
              </div>
            </div>

            {/* Session & Workstation Specs (Real-Time Detected) */}
            <div className="pt-2 border-t border-[#3f4850]/40 grid grid-cols-2 gap-2 text-[11px] font-code">
              <div className="space-y-0.5">
                <div className="flex items-center gap-1.5">
                  <span className="text-[#89929b] block text-[10px]">WORKSTATION</span>
                  <span className="px-1 py-0.2 rounded text-[8px] font-code bg-[#68dba9]/15 text-[#68dba9] border border-[#68dba9]/30 font-bold leading-none">
                    LIVE
                  </span>
                </div>
                <span
                  className="text-[#dae2fd] font-medium truncate block cursor-help"
                  title={`Spesifikasi Terdeteksi Real-Time:\n• Platform: ${liveSpecs.platformLabel}\n• OS: ${liveSpecs.osVersion}\n• CPU Threads: ${typeof navigator !== 'undefined' ? navigator.hardwareConcurrency || 8 : 8} Cores\n• GPU: ${gpuInfo.cleanRenderer}\n• Layar: ${typeof window !== 'undefined' ? `${window.screen.width} × ${window.screen.height}` : '1920x1080'} px`}
                >
                  {realTimeWorkstation}
                </span>
              </div>
              <div className="space-y-0.5">
                <span className="text-[#89929b] block text-[10px]">IP / ENDPOINT</span>
                <span className="text-[#68dba9] font-medium truncate block" title={clientEndpoint}>
                  {clientEndpoint}
                </span>
              </div>
              <div className="space-y-0.5">
                <span className="text-[#89929b] block text-[10px]">WAKTU LOGIN</span>
                <span className="text-[#dae2fd] font-medium block">
                  {sessionLoginTime}
                </span>
              </div>
              <div className="space-y-0.5">
                <span className="text-[#89929b] block text-[10px]">
                  {language === 'en' ? 'SESSION STATUS' : 'STATUS SESI'}
                </span>
                <span className="text-[#68dba9] font-medium flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#68dba9] animate-pulse"></span>
                  {language === 'en' ? 'Active & Verified' : 'Aktif & Terverifikasi'}
                </span>
              </div>
            </div>
          </div>

          {/* Interactive Language Selector */}
          <div className="p-3 rounded-xl bg-[#060e20]/80 border border-[#3f4850]/60 flex items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2 text-[#dae2fd]">
              <span className="material-symbols-outlined text-[18px] text-[#93ccff]">translate</span>
              <span className="font-semibold">{t.language.selectLanguage}</span>
            </div>
            <LanguageSwitcher variant="pill" />
          </div>

          {/* Logout Warning / Confirmation Callout */}
          <div className="p-3 rounded-xl bg-[#93000a]/15 border border-[#ffb4ab]/30 flex items-start gap-2.5 text-xs text-[#ffb4ab]">
            <span className="material-symbols-outlined text-[18px] text-[#ffb4ab] shrink-0 mt-0.5">
              logout
            </span>
            <div className="space-y-0.5 font-body">
              <p className="font-semibold font-headline">
                {language === 'en' ? 'Confirm Session Logout' : 'Konfirmasi Logout Sesi'}
              </p>
              <p className="text-[11px] text-[#bfc7d2] leading-relaxed">
                {language === 'en'
                  ? 'Are you sure you want to sign out? Your active session on this device will be terminated and redirected to the Authentication Gateway.'
                  : 'Apakah Anda yakin ingin keluar? Sesi aktif di perangkat ini akan diakhiri dan dialihkan kembali ke Gerbang Otentikasi SSO.'}
              </p>
            </div>
          </div>
        </div>

        {/* Modal Actions */}
        <div className="px-5 py-3.5 bg-[#0b1326] border-t border-[#3f4850]/50 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-2 rounded-xl bg-[#171f33] hover:bg-[#222a3d] text-[#bfc7d2] hover:text-[#dae2fd] border border-[#3f4850]/50 text-xs font-headline font-semibold transition-colors"
          >
            {language === 'en' ? 'Stay in Session' : 'Tetap di Sesi'}
          </button>

          <button
            type="button"
            onClick={() => {
              onClose();
              onLogout();
            }}
            className="px-4 py-2 rounded-xl bg-[#93000a] hover:bg-[#ba1a1a] text-white font-headline text-xs font-bold flex items-center gap-1.5 transition-all shadow-md active:scale-95 border border-[#ffb4ab]/30"
          >
            <span className="material-symbols-outlined text-[16px]">logout</span>
            <span>{language === 'en' ? 'Sign Out (Logout)' : 'Keluar Sesi (Logout)'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
