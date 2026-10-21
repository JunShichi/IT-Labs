import React, { useEffect } from 'react';
import { UserRole, UserProfile } from '../../types/itsm';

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
  const userName =
    userProfile?.name ||
    (isGA ? 'Dewi Lestari' : isManager ? 'Bpk. Hendra Gunawan' : isEmployee ? 'Rian Anggoro' : 'Reza Pratama');
  const userEmail =
    userProfile?.email ||
    (isGA ? 'dewi.lestari@kantor.co.id' : isManager ? 'hendra.gunawan@kantor.co.id' : isEmployee ? 'karyawan.rian@kantor.co.id' : 'technician.reza@kantor.co.id');
  const userNik =
    userProfile?.nik ||
    (isGA ? 'GA-55409' : isManager ? 'ITM-00101' : isEmployee ? 'EMP-88204' : 'TECH-99104');
  const userDivision =
    userProfile?.division ||
    (isGA ? 'Human Capital & General Affairs' : isManager ? 'IT Operations Management' : isEmployee ? 'FinOps' : 'IT Operations Desk');
  const userAvatar =
    userProfile?.avatar ||
    (isGA ? 'DL' : isManager ? 'HG' : isEmployee ? 'RA' : 'RP');

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#060e20]/80 backdrop-blur-md animate-fadeIn"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="w-full max-w-md bg-[#131b2e] border border-[#3f4850] rounded-2xl shadow-2xl overflow-hidden flex flex-col text-[#dae2fd] animate-scaleUp"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="px-5 py-4 border-b border-[#3f4850]/50 bg-[#0b1326] flex items-center justify-between">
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
                    isGA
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
                      isGA
                        ? 'bg-[#e0b757]/20 text-[#ffe082] border-[#e0b757]/30'
                        : isManager
                        ? 'bg-[#a882ff]/20 text-[#c0a2ff] border-[#a882ff]/30'
                        : isEmployee
                        ? 'bg-[#3198dc]/20 text-[#93ccff] border-[#93ccff]/30'
                        : 'bg-[#25a475]/20 text-[#68dba9] border-[#68dba9]/30'
                    }`}
                  >
                    {isGA
                      ? 'Staf GA / HC'
                      : isManager
                      ? 'IT Operations Manager'
                      : isEmployee
                      ? 'Portal Karyawan'
                      : 'Tech L2 • On-Duty'}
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

            {/* Session & Workstation Specs */}
            <div className="pt-2 border-t border-[#3f4850]/40 grid grid-cols-2 gap-2 text-[11px] font-code">
              <div className="space-y-0.5">
                <span className="text-[#89929b] block text-[10px]">WORKSTATION</span>
                <span className="text-[#dae2fd] font-medium truncate block">
                  ThinkPad P1 Gen 5
                </span>
              </div>
              <div className="space-y-0.5">
                <span className="text-[#89929b] block text-[10px]">IP INTERNAL</span>
                <span className="text-[#68dba9] font-medium block">
                  10.24.112.42
                </span>
              </div>
              <div className="space-y-0.5">
                <span className="text-[#89929b] block text-[10px]">WAKTU LOGIN</span>
                <span className="text-[#dae2fd] font-medium block">
                  Hari ini, 08:30 WIB
                </span>
              </div>
              <div className="space-y-0.5">
                <span className="text-[#89929b] block text-[10px]">STATUS SESI</span>
                <span className="text-[#68dba9] font-medium flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#68dba9]"></span> Aktif & Aman
                </span>
              </div>
            </div>
          </div>

          {/* Logout Warning / Confirmation Callout */}
          <div className="p-3 rounded-xl bg-[#93000a]/15 border border-[#ffb4ab]/30 flex items-start gap-2.5 text-xs text-[#ffb4ab]">
            <span className="material-symbols-outlined text-[18px] text-[#ffb4ab] shrink-0 mt-0.5">
              logout
            </span>
            <div className="space-y-0.5 font-body">
              <p className="font-semibold font-headline">Konfirmasi Logout Sesi</p>
              <p className="text-[11px] text-[#bfc7d2] leading-relaxed">
                Apakah Anda yakin ingin keluar? Sesi aktif di workstation ini akan diakhiri dan dialihkan kembali ke Gerbang Otentikasi SSO.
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
            Tetap di Sesi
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
            <span>Keluar Sesi (Logout)</span>
          </button>
        </div>
      </div>
    </div>
  );
};
