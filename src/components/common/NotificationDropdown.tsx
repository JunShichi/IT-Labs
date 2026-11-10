import React, { useState } from 'react';
import { AppNotification, NotificationType, UserRole, UserProfile } from '../../types/itsm';
import { useTranslation } from '../../i18n';

interface NotificationDropdownProps {
  isOpen: boolean;
  onClose: () => void;
  notifications: AppNotification[];
  currentRole: UserRole;
  userProfile?: UserProfile;
  onSelectNotification: (notification: AppNotification) => void;
  onMarkAllAsRead: () => void;
}

export const NotificationDropdown: React.FC<NotificationDropdownProps> = ({
  isOpen,
  onClose,
  notifications,
  currentRole,
  userProfile,
  onSelectNotification,
  onMarkAllAsRead,
}) => {
  const { t } = useTranslation();
  const [activeFilter, setActiveFilter] = useState<'all' | 'unread'>('all');

  if (!isOpen) return null;

  // Filter notifications relevant to current role or marked for ALL (dengan filtrasi spesifik multi-tier pelapor)
  const roleFiltered = notifications.filter((n) => {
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
  });

  const displayList = roleFiltered.filter((n) => {
    if (activeFilter === 'unread') return !n.read;
    return true;
  });

  const unreadCount = roleFiltered.filter((n) => !n.read).length;

  const getTypeMetadata = (type: NotificationType) => {
    switch (type) {
      case 'ON_DESK_NEW':
        return {
          icon: 'desk',
          color: 'text-[#93ccff]',
          bgColor: 'bg-[#3198dc]/20',
          borderColor: 'border-[#93ccff]/40',
          badgeText: 'On-Desk Triage (Staf IT)',
          actionHint: 'Buka On-Desk Planner →',
        };
      case 'TICKET_IN_PROGRESS':
        return {
          icon: 'play_circle',
          color: 'text-[#68dba9]',
          bgColor: 'bg-[#25a475]/20',
          borderColor: 'border-[#68dba9]/40',
          badgeText: 'Dalam Pengerjaan (Karyawan)',
          actionHint: 'Track di Tiket Saya →',
        };
      case 'MANAGER_REVIEW':
        return {
          icon: 'verified_user',
          color: 'text-[#ffb77c]',
          bgColor: 'bg-[#f97316]/20',
          borderColor: 'border-[#ffb77c]/40',
          badgeText: 'Review IT Manager',
          actionHint: 'Pantau Status Progres →',
        };
      case 'CLIENT_VALIDATION':
        return {
          icon: 'rate_review',
          color: 'text-[#3198dc]',
          bgColor: 'bg-[#3198dc]/25',
          borderColor: 'border-[#3198dc]/50',
          badgeText: 'Validasi Karyawan',
          actionHint: 'Buka Form Validasi & Rating →',
        };
      case 'TICKET_CLOSED_HISTORY':
        return {
          icon: 'inventory_2',
          color: 'text-[#d0bcff]',
          bgColor: 'bg-[#8257e5]/20',
          borderColor: 'border-[#d0bcff]/40',
          badgeText: 'Arsip Riwayat (Staf IT)',
          actionHint: 'Lihat di Closed Vault →',
        };
      case 'REVISION_REQUIRED':
        return {
          icon: 'build',
          color: 'text-[#ffb4ab]',
          bgColor: 'bg-[#ba1a1a]/20',
          borderColor: 'border-[#ffb4ab]/40',
          badgeText: 'Revisi IT Manager',
          actionHint: 'Buka Dalam Pengerjaan →',
        };
      case 'RE_VERIFICATION_SUBMITTED':
        return {
          icon: 'history_edu',
          color: 'text-[#c0a2ff]',
          bgColor: 'bg-[#a882ff]/20',
          borderColor: 'border-[#c0a2ff]/40',
          badgeText: 'Perbaikan Siap Ditinjau',
          actionHint: 'Buka Verifikasi Tier-1 →',
        };
      case 'CLARIFICATION_REQUESTED':
        return {
          icon: 'contact_support',
          color: 'text-[#ffb870]',
          bgColor: 'bg-[#e06d00]/20',
          borderColor: 'border-[#ffb870]/40',
          badgeText: 'Klarifikasi On-Desk',
          actionHint: 'Buka Tiket On-Desk →',
        };
      case 'TICKET_REJECTED':
        return {
          icon: 'cancel',
          color: 'text-[#ffb4ab]',
          bgColor: 'bg-[#ba1a1a]/20',
          borderColor: 'border-[#ffb4ab]/40',
          badgeText: 'Tiket Ditolak',
          actionHint: 'Lihat Alasan Penolakan →',
        };
      default:
        return {
          icon: 'notifications',
          color: 'text-[#dae2fd]',
          bgColor: 'bg-[#222a3d]',
          borderColor: 'border-[#3f4850]/40',
          badgeText: 'Notifikasi Sistem',
          actionHint: 'Lihat Detail →',
        };
    }
  };

  return (
    <>
      {/* Click-outside Backdrop Transparan */}
      <div className="fixed inset-0 z-[60] bg-transparent" onClick={onClose} />

      {/* Popover Card Glassmorphism */}
      <div className="fixed left-2 right-2 top-14 sm:absolute sm:left-auto sm:right-0 sm:top-12 sm:w-96 sm:max-w-md z-[70] rounded-2xl bg-[#0b1326]/85 backdrop-blur-xl border border-[#3f4850]/70 shadow-2xl overflow-hidden animate-fade-in flex flex-col max-h-[80vh] sm:max-h-[85vh]">
        {/* Header */}
        <div className="p-4 bg-[#131b2e]/85 backdrop-blur-md border-b border-[#3f4850]/40 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#222a3d] border border-[#93ccff]/40 text-[#93ccff] flex items-center justify-center">
              <span className="material-symbols-outlined text-[18px]">notifications_active</span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-headline font-bold text-sm text-[#dae2fd]">
                  {t.notifications.title}
                </h3>
                {unreadCount > 0 && (
                  <span className="px-1.5 py-0.2 rounded-full text-[10px] font-code font-bold bg-[#ffb4ab] text-[#410002]">
                    {unreadCount} {t.notifications.newBadge}
                  </span>
                )}
              </div>
              <p className="text-[10px] font-code text-[#89929b]">
                {currentRole === 'EMPLOYEE'
                  ? t.roles.employee.portalTitle
                  : currentRole === 'IT_MANAGER'
                  ? t.roles.manager.portalTitle
                  : currentRole === 'GENERAL_AFFAIRS'
                  ? t.roles.generalAffairs.portalTitle
                  : t.roles.technician.portalTitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={onMarkAllAsRead}
                className="px-2 py-1 rounded text-[10px] font-code text-[#93ccff] hover:bg-[#222a3d] transition-colors cursor-pointer"
                title={t.notifications.markAllRead}
              >
                {t.notifications.markAllRead}
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="p-1 rounded text-[#89929b] hover:text-[#dae2fd] hover:bg-[#222a3d] transition-colors"
            >
              <span className="material-symbols-outlined text-base">close</span>
            </button>
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="flex items-center gap-2 px-4 py-2 bg-[#060e20]/80 backdrop-blur-sm border-b border-[#3f4850]/30 text-xs">
          <button
            type="button"
            onClick={() => setActiveFilter('all')}
            className={`px-2.5 py-1 rounded-lg text-xs font-label transition-all cursor-pointer ${
              activeFilter === 'all'
                ? 'bg-[#222a3d] text-[#93ccff] font-semibold border border-[#93ccff]/30'
                : 'text-[#89929b] hover:text-[#dae2fd]'
            }`}
          >
            {t.notifications.allTab} ({roleFiltered.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveFilter('unread')}
            className={`px-2.5 py-1 rounded-lg text-xs font-label transition-all cursor-pointer ${
              activeFilter === 'unread'
                ? 'bg-[#222a3d] text-[#ffb4ab] font-semibold border border-[#ffb4ab]/30'
                : 'text-[#89929b] hover:text-[#dae2fd]'
            }`}
          >
            {t.notifications.unreadTab} ({unreadCount})
          </button>
        </div>

        {/* List of Notifications */}
        <div className="overflow-y-auto flex-1 divide-y divide-[#3f4850]/25">
          {displayList.length === 0 ? (
            <div className="p-8 text-center space-y-2">
              <span className="material-symbols-outlined text-3xl text-[#89929b]/60">
                notifications_off
              </span>
              <p className="text-xs text-[#89929b]">
                {activeFilter === 'unread'
                  ? (t.common.status === 'Status' ? 'All notifications have been read.' : 'Semua pemberitahuan telah dibaca.')
                  : t.notifications.emptyNotice}
              </p>
            </div>
          ) : (
            displayList.map((notif) => {
              const meta = getTypeMetadata(notif.type);
              return (
                <div
                  key={notif.id}
                  onClick={() => onSelectNotification(notif)}
                  className={`p-3.5 hover:bg-[#131b2e] cursor-pointer transition-all flex items-start gap-3 relative group ${
                    !notif.read ? 'bg-[#171f33]/60' : 'bg-transparent'
                  }`}
                >
                  {/* Left Icon */}
                  <div
                    className={`w-8 h-8 rounded-xl ${meta.bgColor} ${meta.borderColor} border ${meta.color} flex items-center justify-center shrink-0 mt-0.5 shadow-sm`}
                  >
                    <span className="material-symbols-outlined text-[18px]">{meta.icon}</span>
                  </div>

                  {/* Body Content */}
                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span
                          className={`text-[9px] font-code px-1.5 py-0.2 rounded font-semibold border ${meta.bgColor} ${meta.borderColor} ${meta.color}`}
                        >
                          {meta.badgeText}
                        </span>
                        {notif.referenceCode && (
                          <span className="text-[10px] font-code text-[#89929b]">
                            #{notif.referenceCode}
                          </span>
                        )}
                      </div>
                      <span className="text-[10px] font-code text-[#89929b] shrink-0">
                        {notif.timestamp}
                      </span>
                    </div>

                    <h4
                      className={`font-headline text-xs leading-snug ${
                        !notif.read ? 'text-[#dae2fd] font-bold' : 'text-[#bfc7d2] font-semibold'
                      }`}
                    >
                      {notif.title}
                    </h4>

                    <p className="text-[11px] text-[#89929b] leading-relaxed line-clamp-3">
                      {notif.message}
                    </p>

                    <div className="pt-1 flex items-center justify-between text-[10px] font-code text-[#93ccff] group-hover:translate-x-0.5 transition-transform">
                      <span className="flex items-center gap-1">
                        <span>{meta.actionHint}</span>
                      </span>
                      {!notif.read && (
                        <span className="w-1.5 h-1.5 rounded-full bg-[#ffb4ab] ring-1 ring-[#ffb4ab]/50"></span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="p-2.5 bg-[#060e20]/80 backdrop-blur-sm border-t border-[#3f4850]/40 flex items-center justify-between text-[10px] font-code text-[#89929b]">
          <span className="flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-[#68dba9] animate-pulse"></span>
            ITSM Event Broker Active
          </span>
          <span>Klik item untuk navigasi langsung</span>
        </div>
      </div>
    </>
  );
};
