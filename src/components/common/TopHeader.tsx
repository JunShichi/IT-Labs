import React, { useState } from 'react';
import { UserRole, UserProfile, AppNotification } from '../../types/itsm';
import { COMPANY_CONFIG } from '../../config/company.config';
import { NotificationDropdown } from './NotificationDropdown';
import { LanguageSwitcher } from './LanguageSwitcher';
import { useTranslation } from '../../i18n';

interface TopHeaderProps {
  currentRole: UserRole;
  onOpenSearch: () => void;
  onOpenLogout: () => void;
  userProfile?: UserProfile;
  unreadCount?: number;
  notifications?: AppNotification[];
  onSelectNotification?: (notification: AppNotification) => void;
  onMarkAllAsRead?: () => void;
  sessionRemainingSeconds?: number;
  isMobileSidebarOpen?: boolean;
  onToggleMobileSidebar?: () => void;
  onRefreshData?: () => void;
  isRefreshing?: boolean;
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
  sessionRemainingSeconds = 1800,
  isMobileSidebarOpen,
  onToggleMobileSidebar,
  onRefreshData,
  isRefreshing = false,
}) => {
  const { t, language } = useTranslation();
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const isEmployee = currentRole === 'EMPLOYEE';
  const isManager = currentRole === 'IT_MANAGER';
  const isGA = currentRole === 'GENERAL_AFFAIRS';
  const officialRole = userProfile?.officialRoleTitle;
  const admin = COMPANY_CONFIG.initialAdmin;
  const userName =
    userProfile?.name ||
    (isGA
      ? language === 'en' ? 'GA / HC Staff' : 'Staff GA / HC'
      : isManager
      ? admin?.name || (language === 'en' ? 'IT Administrator' : 'Administrator IT')
      : isEmployee
      ? language === 'en' ? 'Corporate Employee' : 'Karyawan Pengguna'
      : language === 'en' ? 'IT Support Staff' : 'Staf IT Support');
  const userNik =
    userProfile?.nik ||
    (isGA ? 'GA-00001' : isManager ? (admin?.nik || 'ITM-00001') : isEmployee ? 'EMP-00001' : 'TECH-00001');
  const userDivision =
    userProfile?.division ||
    (isGA
      ? language === 'en' ? 'General Affairs & Human Capital' : 'General Affairs & Human Capital'
      : isManager
      ? admin?.division || (language === 'en' ? 'IT Operations Management' : 'IT Operations Management')
      : isEmployee
      ? language === 'en' ? 'Operations Division' : 'Divisi Operasional'
      : language === 'en' ? 'IT Support & Operations' : 'IT Support & Operations');
  const userAvatar =
    userProfile?.avatar ||
    (isGA ? 'GA' : isManager ? (admin?.avatar || 'AI') : isEmployee ? 'KP' : 'IT');

  // Count unread for the current role (dengan filtrasi spesifik multi-tier untuk role EMPLOYEE)
  const roleUnreadCount = notifications.filter((n) => {
    if (n.read) return false;
    if (n.targetRole === 'ALL') return true;
    if (n.targetRole !== currentRole) return false;
    if (currentRole === 'EMPLOYEE') {
      const userNikClean = (userProfile?.nik || '').replace(/[^a-zA-Z0-9]/g, '').toLowerCase();
      const targetNikClean = (n.targetNik || '').replace(/[^a-zA-Z0-9]/g, '').toLowerCase();
      const matchNik = Boolean(userNikClean && targetNikClean && userNikClean === targetNikClean);

      const userEmail = (userProfile?.email || '').trim().toLowerCase();
      const targetEmail = (n.targetEmail || '').trim().toLowerCase();
      const matchEmail = Boolean(
        userEmail &&
          targetEmail &&
          (userEmail === targetEmail ||
            (userEmail.includes('@') &&
              targetEmail.includes('@') &&
              userEmail.split('@')[0] === targetEmail.split('@')[0]))
      );

      const userName = (userProfile?.name || '').trim().toLowerCase();
      const targetName = (n.targetSubmitterName || '').trim().toLowerCase();
      const matchName = Boolean(
        userName &&
          targetName &&
          (userName === targetName ||
            userName.includes(targetName) ||
            targetName.includes(userName))
      );

      if (n.targetNik || n.targetSubmitterName || n.targetEmail) {
        return matchNik || matchEmail || matchName;
      }
    }
    return true;
  }).length;
  const effectiveUnreadCount = unreadCount || roleUnreadCount;

  return (
    <header className="h-13 sm:h-16 w-full max-w-full border-b border-[#3f4850]/40 bg-[#131b2e]/85 backdrop-blur-md sticky top-0 z-40 px-2.5 sm:px-4 lg:px-6 flex items-center justify-between gap-1.5 sm:gap-4 select-none">
      {/* Brand & Subtitle Lockup + Mobile Hamburger Toggle */}
      <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
        {currentRole !== 'GATE_LOGIN' && !isEmployee && onToggleMobileSidebar && (
          <button
            type="button"
            onClick={onToggleMobileSidebar}
            aria-label={isMobileSidebarOpen ? 'Tutup navigasi' : 'Buka navigasi'}
            className="lg:hidden w-7 h-7 sm:w-9 sm:h-9 rounded-lg sm:rounded-xl bg-[#222a3d] border border-[#3f4850]/60 flex items-center justify-center text-[#93ccff] hover:bg-[#2b354c] active:scale-95 transition-all shadow-sm shrink-0 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[17px] sm:text-[20px]">
              {isMobileSidebarOpen ? 'close' : 'menu'}
            </span>
          </button>
        )}
        <div className="flex items-center gap-1.5 sm:gap-2.5">
          <h1 className="font-headline font-bold text-sm sm:text-base text-[#dae2fd] tracking-tight leading-none">
            {COMPANY_CONFIG.brand.name}
          </h1>
          <div
            className={`px-1.5 sm:px-2.5 py-0.5 rounded-md text-[9px] sm:text-[11px] font-code font-bold border flex items-center gap-1 sm:gap-1.5 shadow-sm select-none ${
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
                ? t.roles.generalAffairs.portalTitle
                : isManager
                ? t.roles.manager.portalTitle
                : isEmployee
                ? t.roles.employee.portalTitle
                : t.roles.technician.portalTitle}
            </span>
            <span className="opacity-75 text-[10px] font-mono border-l border-current/30 pl-1.5 hidden sm:inline">
              {isGA
                ? '/hc-ga'
                : isManager
                ? '/admin'
                : isEmployee
                ? '/user'
                : '/support'}
            </span>
          </div>
        </div>
      </div>

      {/* Center Shortcut for Employee or Omnibox for Management */}
      {isEmployee ? (
        <div className="hidden md:flex items-center justify-center flex-1 mx-2 sm:mx-4">
          <button
            type="button"
            onClick={() => {
              const target = '/track';
              window.history.pushState({ trackingCode: '' }, '', target);
              window.dispatchEvent(new CustomEvent('itsm_navigate_tracking', { detail: { code: '' } }));
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#222a3d]/90 hover:bg-[#2d3449] border border-[#3f4850]/70 hover:border-[#93ccff]/50 text-[#93ccff] text-[11px] sm:text-xs font-semibold transition-all cursor-pointer shadow-sm active:scale-95 whitespace-nowrap"
            title={t.header.trackTicketTooltip}
          >
            <span className="material-symbols-outlined text-[16px] text-[#68dba9]">track_changes</span>
            <span>{t.header.trackTicketShort}</span>
          </button>
        </div>
      ) : (
        <div className="hidden xl:flex items-center flex-1 max-w-md mx-4 min-w-0">
          <button
            onClick={onOpenSearch}
            className="w-full relative flex items-center bg-[#060e20]/80 border border-[#3f4850]/60 hover:border-[#93ccff]/50 rounded-lg pl-9 pr-12 py-2 text-left text-xs font-body text-[#89929b] hover:text-[#dae2fd] transition-all shadow-inner group cursor-pointer"
            title={t.header.searchTooltip}
          >
            <span className="material-symbols-outlined absolute left-2.5 top-1/2 -translate-y-1/2 text-[#89929b] group-hover:text-[#93ccff] text-[18px] transition-colors">
              search
            </span>
            <span className="truncate">{t.header.searchPlaceholder}</span>
            <kbd className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] font-code bg-[#222a3d] border border-[#3f4850]/60 text-[#bfc7d2] px-1.5 py-0.5 rounded shadow-sm">
              ⌘K
            </kbd>
          </button>
        </div>
      )}

      {/* Right Controls: Language Switcher, Notifications, User Profile */}
      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 ml-auto">
        {/* Search icon button for screens below xl (Hanya untuk internal Manajemen & Staf IT) */}
        {!isEmployee && (
          <button
            type="button"
            onClick={onOpenSearch}
            className="xl:hidden p-1.5 sm:p-2 rounded-lg bg-[#060e20]/60 hover:bg-[#222a3d] border border-[#3f4850]/40 text-[#dae2fd] hover:text-[#93ccff] transition-all cursor-pointer shrink-0"
            title={t.header.searchTooltip}
            aria-label={t.common.search}
          >
            <span className="material-symbols-outlined text-[18px] sm:text-[19px]">search</span>
          </button>
        )}

        {/* 30-Minute Session Countdown Indicator */}
        {currentRole !== 'GATE_LOGIN' && (
          <div
            className={`flex items-center gap-1 sm:gap-1.5 px-2 sm:px-2.5 py-1 sm:py-1.5 rounded-lg border text-xs font-code font-semibold shadow-sm transition-all shrink-0 ${
              sessionRemainingSeconds > 600
                ? 'bg-[#25a475]/15 border-[#68dba9]/40 text-[#68dba9]'
                : sessionRemainingSeconds > 180
                ? 'bg-[#e0b757]/15 border-[#e0b757]/40 text-[#ffe082]'
                : 'bg-[#93000a]/25 border-[#ffb4ab]/60 text-[#ffb4ab] animate-pulse'
            }`}
            title={t.header.sessionLimitTooltip.replace(
              '{time}',
              `${Math.floor(sessionRemainingSeconds / 60)}m ${sessionRemainingSeconds % 60}s`
            )}
          >
            <span className="material-symbols-outlined text-[15px] sm:text-[16px] shrink-0">
              {sessionRemainingSeconds <= 180 ? 'timer_off' : 'timer'}
            </span>
            <span className="text-[10px] sm:text-[11px] font-bold tracking-wider">
              {Math.floor(sessionRemainingSeconds / 60)
                .toString()
                .padStart(2, '0')}
              :
              {(sessionRemainingSeconds % 60).toString().padStart(2, '0')}
            </span>
            <span className="hidden md:inline-block text-[9px] uppercase px-1 py-0.5 rounded bg-black/30 font-bold opacity-80">
              {t.header.session}
            </span>
          </div>
        )}

        {/* Quick Data Refresh & Cloud Sync Button */}
        {currentRole !== 'GATE_LOGIN' && onRefreshData && (
          <button
            type="button"
            onClick={onRefreshData}
            disabled={isRefreshing}
            className="flex items-center gap-1.5 p-1.5 sm:px-2.5 sm:py-1.5 rounded-lg bg-[#222a3d]/80 hover:bg-[#2d3449] border border-[#3f4850]/60 hover:border-[#68dba9]/50 text-[#bfc7d2] hover:text-[#68dba9] transition-all cursor-pointer shadow-sm active:scale-95 shrink-0"
            title={t.header.refreshData}
            aria-label={t.header.refreshData}
          >
            <span className={`material-symbols-outlined text-[16px] sm:text-[17px] text-[#68dba9] ${isRefreshing ? 'animate-spin' : ''}`}>
              sync
            </span>
            <span className="hidden xl:inline text-[11px] font-code font-semibold">
              {isRefreshing ? t.header.syncing : t.header.refreshData}
            </span>
          </button>
        )}

        {/* Interactive Multi-Language Switcher (EN | ID) */}
        <LanguageSwitcher variant="compact" />

        {/* Notifications Button & Dropdown Container */}
        <div className="relative shrink-0">
          <button
            type="button"
            className={`relative p-1.5 sm:p-2 rounded-lg border transition-all cursor-pointer ${
              isNotificationOpen
                ? 'bg-[#222a3d] border-[#93ccff]/60 text-[#93ccff] shadow-sm ring-1 ring-[#93ccff]/30'
                : 'bg-[#060e20]/60 hover:bg-[#222a3d] border-[#3f4850]/40 text-[#dae2fd]'
            }`}
            title={t.header.notificationsTitle}
            onClick={() => setIsNotificationOpen(!isNotificationOpen)}
          >
            <span className="material-symbols-outlined text-[18px] sm:text-[19px]">notifications</span>
            {effectiveUnreadCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[16px] h-[16px] sm:min-w-[18px] sm:h-[18px] px-1 rounded-full bg-[#ffb4ab] text-[#410002] font-code text-[9px] sm:text-[10px] font-bold flex items-center justify-center ring-2 ring-[#0b1326] animate-pulse">
                {effectiveUnreadCount}
              </span>
            )}
          </button>

          <NotificationDropdown
            isOpen={isNotificationOpen}
            onClose={() => setIsNotificationOpen(false)}
            notifications={notifications}
            currentRole={currentRole}
            userProfile={userProfile}
            onSelectNotification={(n) => {
              setIsNotificationOpen(false);
              if (onSelectNotification) onSelectNotification(n);
            }}
            onMarkAllAsRead={() => {
              if (onMarkAllAsRead) onMarkAllAsRead();
            }}
          />
        </div>

        {/* User Thumbnail Avatar (Hemat Spasi Header & Langsung Membuka Menu Profil/Logout) */}
        <button
          type="button"
          onClick={onOpenLogout}
          className="flex items-center gap-1.5 sm:gap-2 pl-1 sm:pl-1.5 pr-1.5 sm:pr-2 py-0.5 sm:py-1 rounded-xl hover:bg-[#222a3d]/80 border border-transparent hover:border-[#3f4850]/60 transition-all text-left group cursor-pointer shrink-0"
          title={t.header.profileTooltip}
          aria-label={t.header.profileTooltip}
        >
          {isGA ? (
            <>
              <div className="relative shrink-0">
                <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-[#e0b757]/20 border border-[#e0b757]/60 flex items-center justify-center text-[#ffe082] font-bold text-xs shadow-inner group-hover:scale-105 transition-transform">
                  {userAvatar}
                </div>
                <span className="absolute bottom-0 right-0 w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full bg-[#e0b757] ring-2 ring-[#131b2e]" title="Staf GA Online"></span>
              </div>
              <div className="hidden lg:block text-left leading-tight min-w-0 max-w-[140px]">
                <div className="flex items-center gap-1">
                  <p className="font-headline text-xs font-semibold text-[#dae2fd] group-hover:text-[#ffe082] transition-colors truncate">
                    {userName}
                  </p>
                  <span className="material-symbols-outlined text-[14px] text-[#89929b] group-hover:text-[#ffe082] transition-colors shrink-0">
                    expand_more
                  </span>
                </div>
                <p className="font-code text-[10px] text-[#ffe082] font-medium truncate">
                  {officialRole || 'HC / General Affairs'} • {userNik}
                </p>
              </div>
            </>
          ) : isManager ? (
            <>
              <div className="relative shrink-0">
                <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-[#a882ff]/20 border border-[#a882ff]/60 flex items-center justify-center text-[#c0a2ff] font-bold text-xs shadow-inner group-hover:scale-105 transition-transform">
                  {userAvatar}
                </div>
                <span className="absolute bottom-0 right-0 w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full bg-[#a882ff] ring-2 ring-[#131b2e]" title="Manager Online"></span>
              </div>
              <div className="hidden lg:block text-left leading-tight min-w-0 max-w-[140px]">
                <div className="flex items-center gap-1">
                  <p className="font-headline text-xs font-semibold text-[#dae2fd] group-hover:text-[#c0a2ff] transition-colors truncate">
                    {userName}
                  </p>
                  <span className="material-symbols-outlined text-[14px] text-[#89929b] group-hover:text-[#c0a2ff] transition-colors shrink-0">
                    expand_more
                  </span>
                </div>
                <p className="font-code text-[10px] text-[#c0a2ff] font-medium truncate">
                  {officialRole || 'IT Operations Manager'} • {userNik}
                </p>
              </div>
            </>
          ) : isEmployee ? (
            <>
              <div className="relative shrink-0">
                <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-[#3198dc]/20 border border-[#93ccff]/60 flex items-center justify-center text-[#93ccff] font-bold text-xs shadow-inner group-hover:scale-105 transition-transform">
                  {userAvatar}
                </div>
                <span className="absolute bottom-0 right-0 w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full bg-[#3198dc] ring-2 ring-[#131b2e]" title="Karyawan Online"></span>
              </div>
              <div className="hidden lg:block text-left leading-tight min-w-0 max-w-[140px]">
                <div className="flex items-center gap-1">
                  <p className="font-headline text-xs font-semibold text-[#dae2fd] group-hover:text-[#93ccff] transition-colors truncate">
                    {userName}
                  </p>
                  <span className="material-symbols-outlined text-[14px] text-[#89929b] group-hover:text-[#93ccff] transition-colors shrink-0">
                    expand_more
                  </span>
                </div>
                <p className="font-code text-[10px] text-[#93ccff] font-medium truncate">
                  {officialRole || 'Karyawan'} • {userNik}
                </p>
              </div>
            </>
          ) : (
            <>
              <div className="relative shrink-0">
                <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-[#25a475]/20 border border-[#68dba9]/60 flex items-center justify-center text-[#68dba9] font-bold text-xs shadow-inner group-hover:scale-105 transition-transform">
                  {userAvatar}
                </div>
                <span className="absolute bottom-0 right-0 w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full bg-[#25a475] ring-2 ring-[#131b2e]" title="Teknisi IT On-Duty"></span>
              </div>
              <div className="hidden lg:block text-left leading-tight min-w-0 max-w-[140px]">
                <div className="flex items-center gap-1">
                  <p className="font-headline text-xs font-semibold text-[#dae2fd] group-hover:text-[#68dba9] transition-colors truncate">
                    {userName}
                  </p>
                  <span className="material-symbols-outlined text-[14px] text-[#89929b] group-hover:text-[#68dba9] transition-colors shrink-0">
                    expand_more
                  </span>
                </div>
                <p className="font-code text-[10px] text-[#68dba9] font-medium truncate">
                  {officialRole || 'Spesialis Triage IT'} • {userNik}
                </p>
              </div>
            </>
          )}
        </button>
      </div>
    </header>
  );
};
