import React, { useState } from 'react';
import { UserRole, UserProfile, AppNotification } from '../../types/itsm';
import { NotificationDropdown } from './NotificationDropdown';

interface TopHeaderProps {
  currentRole: UserRole;
  onOpenSearch: () => void;
  onOpenLogout: () => void;
  userProfile?: UserProfile;
  unreadCount?: number;
  notifications?: AppNotification[];
  onSelectNotification?: (notification: AppNotification) => void;
  onMarkAllAsRead?: () => void;
}

export const TopHeader: React.FC<TopHeaderProps> = ({
  currentRole,
  onOpenSearch,
  onOpenLogout,
  userProfile,
  unreadCount = 0,
  notifications = [],
  onSelectNotification,
  onMarkAllAsRead,
}) => {
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const isEmployee = currentRole === 'EMPLOYEE';
  const isManager = currentRole === 'IT_MANAGER';
  const isGA = currentRole === 'GENERAL_AFFAIRS';
  const userName =
    userProfile?.name ||
    (isGA ? 'Dewi Lestari' : isManager ? 'Bpk. Hendra Gunawan' : isEmployee ? 'Rian Anggoro' : 'Reza Pratama');
  const userNik =
    userProfile?.nik ||
    (isGA ? 'GA-55409' : isManager ? 'ITM-00101' : isEmployee ? 'EMP-88204' : 'TECH-99104');
  const userDivision =
    userProfile?.division ||
    (isGA ? 'Human Capital & General Affairs' : isManager ? 'IT Operations Management' : isEmployee ? 'FinOps' : 'IT Operations Desk');
  const userAvatar =
    userProfile?.avatar ||
    (isGA ? 'DL' : isManager ? 'HG' : isEmployee ? 'RA' : 'RP');

  // Count unread for the current role
  const roleUnreadCount = notifications.filter(
    (n) => (n.targetRole === 'ALL' || n.targetRole === currentRole) && !n.read
  ).length;
  const effectiveUnreadCount = unreadCount || roleUnreadCount;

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
              IT Labs
            </h1>
            <div
              className={`px-2.5 py-0.5 rounded-md text-[11px] font-code font-bold border flex items-center gap-1.5 shadow-sm select-none ${
                isGA
                  ? 'bg-[#e0b757]/20 text-[#ffe082] border-[#e0b757]/40'
                  : isManager
                  ? 'bg-[#a882ff]/20 text-[#c0a2ff] border-[#a882ff]/40'
                  : isEmployee
                  ? 'bg-[#3198dc]/15 text-[#93ccff] border-[#93ccff]/40'
                  : 'bg-[#25a475]/15 text-[#68dba9] border-[#68dba9]/40'
              }`}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-current"></span>
              <span>
                {isGA
                  ? 'Portal GA / HC'
                  : isManager
                  ? 'Portal IT Manager'
                  : isEmployee
                  ? 'Portal Karyawan'
                  : 'Workspace Teknisi'}
              </span>
            </div>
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
        {/* Notifications Button & Dropdown Container */}
        <div className="relative">
          <button
            type="button"
            className={`relative p-2 rounded-lg border transition-all cursor-pointer ${
              isNotificationOpen
                ? 'bg-[#222a3d] border-[#93ccff]/60 text-[#93ccff] shadow-sm ring-1 ring-[#93ccff]/30'
                : 'bg-[#060e20]/60 hover:bg-[#222a3d] border-[#3f4850]/40 text-[#dae2fd]'
            }`}
            title="Pemberitahuan Sistem (Notifikasi)"
            onClick={() => setIsNotificationOpen(!isNotificationOpen)}
          >
            <span className="material-symbols-outlined text-[19px]">notifications</span>
            {effectiveUnreadCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#ffb4ab] text-[#410002] font-code text-[10px] font-bold flex items-center justify-center ring-2 ring-[#0b1326] animate-pulse">
                {effectiveUnreadCount}
              </span>
            )}
          </button>

          <NotificationDropdown
            isOpen={isNotificationOpen}
            onClose={() => setIsNotificationOpen(false)}
            notifications={notifications}
            currentRole={currentRole}
            onSelectNotification={(n) => {
              setIsNotificationOpen(false);
              if (onSelectNotification) onSelectNotification(n);
            }}
            onMarkAllAsRead={() => {
              if (onMarkAllAsRead) onMarkAllAsRead();
            }}
          />
        </div>

        <div className="h-6 w-px bg-[#3f4850]/40"></div>

        {/* Clickable Profile Card -> Opens Logout Overlay */}
        <button
          type="button"
          onClick={onOpenLogout}
          className="flex items-center gap-2.5 pl-1.5 pr-2 py-1 rounded-xl hover:bg-[#222a3d]/80 border border-transparent hover:border-[#3f4850]/60 transition-all text-left group cursor-pointer"
          title="Klik nama pengguna untuk melihat profil atau keluar sesi (Logout)"
        >
          {isGA ? (
            <>
              <div className="relative shrink-0">
                <div className="w-8 h-8 rounded-full bg-[#e0b757]/20 border border-[#e0b757]/60 flex items-center justify-center text-[#ffe082] font-bold text-xs shadow-inner group-hover:scale-105 transition-transform">
                  {userAvatar}
                </div>
                <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-[#e0b757] ring-2 ring-[#131b2e]" title="Staf GA Online"></span>
              </div>
              <div className="hidden sm:block text-left leading-tight">
                <div className="flex items-center gap-1">
                  <p className="font-headline text-xs font-semibold text-[#dae2fd] group-hover:text-[#ffe082] transition-colors">
                    {userName}
                  </p>
                  <span className="material-symbols-outlined text-[15px] text-[#89929b] group-hover:text-[#ffe082] transition-colors">
                    expand_more
                  </span>
                </div>
                <p className="font-code text-[10px] text-[#ffe082] font-medium flex items-center gap-1">
                  General Affairs • {userNik}
                </p>
              </div>
            </>
          ) : isManager ? (
            <>
              <div className="relative shrink-0">
                <div className="w-8 h-8 rounded-full bg-[#a882ff]/20 border border-[#a882ff]/60 flex items-center justify-center text-[#c0a2ff] font-bold text-xs shadow-inner group-hover:scale-105 transition-transform">
                  {userAvatar}
                </div>
                <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-[#e0b757] ring-2 ring-[#131b2e]" title="Supervisor Online"></span>
              </div>
              <div className="hidden sm:block text-left leading-tight">
                <div className="flex items-center gap-1">
                  <p className="font-headline text-xs font-semibold text-[#dae2fd] group-hover:text-[#c0a2ff] transition-colors">
                    {userName}
                  </p>
                  <span className="material-symbols-outlined text-[15px] text-[#89929b] group-hover:text-[#c0a2ff] transition-colors">
                    expand_more
                  </span>
                </div>
                <p className="font-code text-[10px] text-[#a882ff] font-medium flex items-center gap-1">
                  IT Operations Manager • {userNik}
                </p>
              </div>
            </>
          ) : isEmployee ? (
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
