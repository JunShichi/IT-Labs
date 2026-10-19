import { UserRole, UserProfile } from '../../types/itsm';

interface TopHeaderProps {
  currentRole: UserRole;
  onOpenSearch: () => void;
  onOpenLogout: () => void;
  onSwitchRole?: (newRole: UserRole) => void;
  userProfile?: UserProfile;
  unreadCount?: number;
}

export const TopHeader: React.FC<TopHeaderProps> = ({
  currentRole,
  onOpenSearch,
  onOpenLogout,
  onSwitchRole,
  userProfile,
  unreadCount = 2,
}) => {
  const isEmployee = currentRole === 'EMPLOYEE';
  const userName = userProfile?.name || (isEmployee ? 'Rian Anggoro' : 'Reza Pratama');
  const userNik = userProfile?.nik || (isEmployee ? 'EMP-88204' : 'TECH-99104');
  const userDivision = userProfile?.division || (isEmployee ? 'FinOps' : 'IT Operations Desk');
  const userAvatar = userProfile?.avatar || (isEmployee ? 'RA' : 'RP');

  return (
    <header className="h-16 w-full border-b border-[#3f4850]/40 bg-[#131b2e]/95 backdrop-blur-md sticky top-0 z-40 px-4 lg:px-6 flex items-center justify-between gap-4 select-none">
      {/* Brand & Subtitle Lockup */}
      <div className="flex items-center gap-3 shrink-0">
        <div className="w-9 h-9 rounded-xl bg-[#3198dc]/15 border border-[#93ccff]/40 flex items-center justify-center text-[#93ccff] shadow-sm">
          <span className="material-symbols-outlined text-[20px]">terminal</span>
        </div>
        <div className="flex flex-col">
          <div className="flex items-center gap-2">
            <h1 className="font-headline font-bold text-base text-[#dae2fd] tracking-tight leading-none">
              Klinik IT / IT Labs
            </h1>
            <button
              type="button"
              onClick={() => onSwitchRole?.(isEmployee ? 'TECHNICIAN' : 'EMPLOYEE')}
              className={`px-2.5 py-0.5 rounded-md text-[11px] font-code font-bold border transition-all cursor-pointer flex items-center gap-1.5 shadow-sm active:scale-95 ${
                isEmployee
                  ? 'bg-[#3198dc]/15 text-[#93ccff] hover:bg-[#3198dc]/30 border-[#93ccff]/40'
                  : 'bg-[#25a475]/15 text-[#68dba9] hover:bg-[#25a475]/30 border-[#68dba9]/40'
              }`}
              title={isEmployee ? 'Klik untuk beralih ke Workspace Teknisi' : 'Klik untuk beralih ke Portal Karyawan'}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse"></span>
              <span>{isEmployee ? 'Portal Karyawan' : 'Workspace Teknisi'}</span>
              <span className="text-[10px] opacity-70 font-normal">⇄ Beralih</span>
            </button>
          </div>
          <p className="font-code text-[11px] text-[#89929b] mt-0.5 leading-none">
            by Bantu Teman ITSM • v2.4 Clinical Ops
          </p>
        </div>
      </div>

      {/* Center Search Omnibox */}
      <div className="hidden md:flex items-center flex-1 max-w-lg mx-4">
        <button
          onClick={onOpenSearch}
          className="w-full relative flex items-center bg-[#060e20]/80 border border-[#3f4850]/60 hover:border-[#93ccff]/50 rounded-lg pl-9 pr-12 py-2 text-left text-xs font-body text-[#89929b] hover:text-[#dae2fd] transition-all shadow-inner group"
        >
          <span className="material-symbols-outlined absolute left-2.5 top-1/2 -translate-y-1/2 text-[#89929b] group-hover:text-[#93ccff] text-[18px] transition-colors">
            search
          </span>
          <span className="truncate">Cari ID tiket, serial, kendala, atau skrip runbook...</span>
          <kbd className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] font-code bg-[#222a3d] border border-[#3f4850]/60 text-[#bfc7d2] px-1.5 py-0.5 rounded shadow-sm">
            ⌘K
          </kbd>
        </button>
      </div>

      {/* Right Controls: Notifications, User Profile with Logout Click */}
      <div className="flex items-center gap-3 shrink-0">
        {/* Notifications */}
        <button
          className="relative p-2 rounded-lg bg-[#060e20]/60 hover:bg-[#222a3d] border border-[#3f4850]/40 text-[#dae2fd] transition-colors cursor-pointer"
          title="Notifikasi Masuk"
          onClick={() => alert('Notifikasi: 1 Tiket Kritis (#INC-2025-0842) mendekati batas SLA 14 menit.')}
        >
          <span className="material-symbols-outlined text-[19px]">notifications</span>
          {unreadCount > 0 && (
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#ffb4ab] ring-2 ring-[#0b1326] animate-pulse"></span>
          )}
        </button>

        <div className="h-6 w-px bg-[#3f4850]/40"></div>

        {/* Clickable Profile Card -> Opens Logout Overlay */}
        <button
          type="button"
          onClick={onOpenLogout}
          className="flex items-center gap-2.5 pl-1.5 pr-2 py-1 rounded-xl hover:bg-[#222a3d]/80 border border-transparent hover:border-[#3f4850]/60 transition-all text-left group cursor-pointer"
          title="Klik nama pengguna untuk melihat profil atau keluar sesi (Logout)"
        >
          {isEmployee ? (
            <>
              <div className="w-8 h-8 rounded-full bg-[#3198dc]/20 border border-[#93ccff]/40 flex items-center justify-center text-[#93ccff] font-bold text-xs shadow-inner shrink-0 group-hover:scale-105 transition-transform">
                {userAvatar}
              </div>
              <div className="hidden sm:block text-left leading-tight">
                <div className="flex items-center gap-1">
                  <p className="font-headline text-xs font-semibold text-[#dae2fd] group-hover:text-[#93ccff] transition-colors">
                    {userName}
                  </p>
                  <span className="material-symbols-outlined text-[15px] text-[#89929b] group-hover:text-[#93ccff] transition-colors">
                    expand_more
                  </span>
                </div>
                <p className="font-code text-[10px] text-[#89929b]">
                  {userDivision} ({userNik})
                </p>
              </div>
            </>
          ) : (
            <>
              <div className="relative shrink-0">
                <div className="w-8 h-8 rounded-full bg-[#222a3d] border border-[#68dba9]/50 flex items-center justify-center text-[#68dba9] font-bold text-xs shadow-inner group-hover:scale-105 transition-transform">
                  {userAvatar}
                </div>
                <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-[#68dba9] ring-2 ring-[#131b2e]"></span>
              </div>
              <div className="hidden sm:block text-left leading-tight">
                <div className="flex items-center gap-1">
                  <p className="font-headline text-xs font-semibold text-[#dae2fd] group-hover:text-[#68dba9] transition-colors">
                    {userName}
                  </p>
                  <span className="material-symbols-outlined text-[15px] text-[#89929b] group-hover:text-[#68dba9] transition-colors">
                    expand_more
                  </span>
                </div>
                <p className="font-code text-[10px] text-[#68dba9] font-medium flex items-center gap-1">
                  Tech L2 • {userNik}
                </p>
              </div>
            </>
          )}
        </button>
      </div>
    </header>
  );
};
