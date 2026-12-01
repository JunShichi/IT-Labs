import React, { useState, useEffect, useRef } from 'react';
import { UserRole, Ticket, TicketPriority, UserProfile, WorkflowStep, DeviceSpecification, AppNotification } from './types/itsm';
import { INITIAL_TICKETS, INITIAL_NOTIFICATIONS, WORKFLOW_STEPS_0855 } from './data/mockData';
import { TopHeader } from './components/common/TopHeader';
import { ReviewerStageBar } from './components/common/ReviewerStageBar';
import { GlobalSearchModal } from './components/common/GlobalSearchModal';
import { LogoutOverlayModal } from './components/common/LogoutOverlayModal';
import { DeviceSpecificationModal } from './components/common/DeviceSpecificationModal';
import { PublicTicketTrackingView } from './components/common/PublicTicketTrackingView';
import { LoginGateway, mapOfficialRoleToPortal } from './components/auth/LoginGateway';
import { getTicketWorkflow, getTicketRCA } from './utils/workflowEngine';
import {
  testFirestoreConnection,
  seedInitialFirestoreData,
  subscribeToTickets,
  subscribeToNotifications,
  subscribeToEmployees,
  saveTicketToFirestore,
  deleteTicketFromFirestore,
  clearAllTicketsInFirestore,
  saveNotificationToFirestore,
  fetchTicketsFromFirestore,
  isFirebaseConfigured,
  auth,
  watchAuth,
  signOutGoogle,
  fetchEmployeeByEmail,
} from './services/firebase';

// Employee Portal Components
import { EmployeeSidebar } from './components/employee/EmployeeSidebar';
import { EmployeeDashboard } from './components/employee/EmployeeDashboard';
import { CreateTicketForm } from './components/employee/CreateTicketForm';
import { TicketCreatedSuccess } from './components/employee/TicketCreatedSuccess';
import { MyTicketsView } from './components/employee/MyTicketsView';
import { EmployeeTicketHistoryView } from './components/employee/EmployeeTicketHistoryView';

// Technician Workspace Components
import { TechnicianSidebar } from './components/technician/TechnicianSidebar';
import { TechnicianDashboard } from './components/technician/TechnicianDashboard';
import { TechnicianOnDeskPlanner } from './components/technician/TechnicianOnDeskPlanner';
import { TechnicianExecutionView } from './components/technician/TechnicianExecutionView';
import { TechnicianVerificationView } from './components/technician/TechnicianVerificationView';
import { ResolvedHistoryView } from './components/technician/ResolvedHistoryView';
import { AIDiagnosticView } from './components/technician/AIDiagnosticView';
import { ServiceCatalogView } from './components/technician/ServiceCatalogView';
import { AutomationScriptsView } from './components/technician/AutomationScriptsView';
import { SLAMonitorView } from './components/technician/SLAMonitorView';
import { AuditLogsView } from './components/technician/AuditLogsView';
import { getDeviceSpecification } from './utils/deviceSpecsHelper';

// IT Manager Portal Components
import { ITManagerSidebar } from './components/manager/ITManagerSidebar';
import { ITManagerVerificationView } from './components/manager/ITManagerVerificationView';
import { EmployeeDatabaseView, getStoredEmployees } from './components/manager/EmployeeDatabaseView';
import { EcosystemStatusView } from './components/manager/EcosystemStatusView';
import { DigitalAssetsVaultView } from './components/manager/DigitalAssetsVaultView';
import { OfficeInventoryDatabaseView, getStoredOfficeAssets } from './components/manager/OfficeInventoryDatabaseView';
import { GeneralAffairsSidebar } from './components/manager/GeneralAffairsSidebar';
import { COMPANY_CONFIG } from './config/company.config';
import { CORPORATE_MASTER_EMPLOYEES } from './data/corporateMasterEmployees';

const STORAGE_KEY = 'bantu_teman_itsm_tickets_clean_v4';

// Versi online: portal yang boleh dibuka menurut peran resmi di direktori karyawan.
// Staf IT, HC/GA, dan IT Manager tetap bisa membuka portal karyawan untuk tiket milik sendiri;
// IT Manager juga bisa membuka workspace teknisi untuk pengawasan.
const PORTAL_ACCESS: Record<Exclude<UserRole, 'GATE_LOGIN'>, UserRole[]> = {
  EMPLOYEE: ['EMPLOYEE'],
  TECHNICIAN: ['TECHNICIAN', 'EMPLOYEE'],
  GENERAL_AFFAIRS: ['GENERAL_AFFAIRS', 'EMPLOYEE'],
  IT_MANAGER: ['IT_MANAGER', 'TECHNICIAN', 'EMPLOYEE'],
};

const canOpenPortal = (ownRole: UserRole | null, target: UserRole): boolean =>
  !isFirebaseConfigured ||
  target === 'GATE_LOGIN' ||
  (ownRole !== null && ownRole !== 'GATE_LOGIN' && PORTAL_ACCESS[ownRole].includes(target));

// Pada versi online, tiket, notifikasi, dan direktori karyawan berasal dari Firestore dan hanya boleh
// dilihat setelah login. Salinannya di browser dihapus saat keluar supaya tidak tertinggal di perangkat bersama.
// Mode demo lokal (tanpa Firebase) memakai browser sebagai satu-satunya penyimpanan, jadi tidak dihapus.
function clearCachedOrgData() {
  if (!isFirebaseConfigured) return;
  try {
    Object.keys(localStorage)
      .filter(
        (k) =>
          k.startsWith('bantu_teman_itsm_tickets') ||
          k.startsWith('bantu_teman_itsm_notifications') ||
          k.startsWith('bantu_teman_employee_database')
      )
      .forEach((k) => localStorage.removeItem(k));
  } catch (_) {}
}

function loadInitialTickets(): Ticket[] {
  try {
    const legacyKeys = [
      'bantu_teman_itsm_tickets_v1',
      'bantu_teman_itsm_tickets_v2',
      'bantu_teman_itsm_tickets_v3',
      'bantu_teman_itsm_tickets_v4',
      'bantu_teman_itsm_tickets_v5',
      'bantu_teman_itsm_tickets_v6',
      'bantu_teman_itsm_tickets_v7',
      'bantu_teman_itsm_tickets_clean_v1',
      'bantu_teman_itsm_tickets_clean_v2',
      'bantu_teman_itsm_tickets_clean_v3',
      'bantu_teman_itsm_tickets_single_v1',
      'bantu_teman_itsm_tickets_single_v2',
    ];
    legacyKeys.forEach(k => {
      try { localStorage.removeItem(k); } catch (e) {}
    });

    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved !== null) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) {
        return parsed.map((t: Ticket) =>
          t.referenceCode === 'TKT-2023-0855' || t.id === 'tkt-004'
            ? {
                ...t,
                isDemoTicket: true,
                submitterName: 'Budi Santoso (Kasus Demo)',
                submitterDivision: 'Divisi Logistik & Operasional (EMP-11099)',
                submitterNik: 'EMP-11099',
              }
            : t
        );
      }
    }
  } catch (err) {
    console.error('Failed to parse saved tickets:', err);
  }
  // Default: Database kosongan dummy (0 tiket) untuk uji alur mandiri dari input Tiket Baru
  return [];
}

// Pemetaan URL Web Address Resmi Per Role Korporat
export const ROLE_PATHS: Record<UserRole, string> = {
  GATE_LOGIN: '/login',
  EMPLOYEE: '/user',
  TECHNICIAN: '/support',
  IT_MANAGER: '/admin',
  GENERAL_AFFAIRS: '/hc-ga',
};

// Deteksi Role dari URL Web Address saat ini
export function getRoleFromPath(pathname: string): UserRole | null {
  const p = pathname.toLowerCase();
  if (p === '/' || p === '/login' || p === '/gate') return 'GATE_LOGIN';
  if (p === '/user' || p.startsWith('/user') || p.startsWith('/portal/user') || p.startsWith('/employee') || p.startsWith('/tiket-baru')) return 'EMPLOYEE';
  if (p === '/support' || p.startsWith('/support') || p.startsWith('/portal/support') || p.startsWith('/technician')) return 'TECHNICIAN';
  if (p === '/admin' || p.startsWith('/admin') || p.startsWith('/portal/admin') || p.startsWith('/manager')) return 'IT_MANAGER';
  if (p === '/hc-ga' || p.startsWith('/hc-ga') || p === '/ga' || p.startsWith('/ga') || p === '/assets' || p.startsWith('/assets') || p.startsWith('/portal/assets') || p.startsWith('/general-affairs')) return 'GENERAL_AFFAIRS';
  return null;
}

// Deteksi Route Pelacakan Publik (Tanpa Login) dari URL Web Address saat ini
export function getTrackingCodeFromPath(pathname: string): string | null {
  const p = pathname.toLowerCase();
  if (p.startsWith('/track') || p.startsWith('/lacak') || p.startsWith('/tiket/')) {
    const segments = pathname.split('/').filter(Boolean);
    if (segments.length >= 2) {
      return decodeURIComponent(segments[1]);
    }
    if (typeof window !== 'undefined') {
      const search = window.location.search;
      if (search) {
        const params = new URLSearchParams(search);
        const c = params.get('code');
        if (c) return c;
      }
    }
    return ''; // Buka portal tracking tanpa kode awal
  }
  return null;
}

export default function App() {
  // Inisialisasi awal role & otentikasi berdasarkan Web Address (URL)
  const initialPathRole = typeof window !== 'undefined' ? getRoleFromPath(window.location.pathname) : null;
  const initialTrackingCode = typeof window !== 'undefined' ? getTrackingCodeFromPath(window.location.pathname) : null;
  const hasActiveSession = typeof window !== 'undefined' && !!sessionStorage.getItem('itsm_session_start_time');

  const [publicTrackingCode, setPublicTrackingCode] = useState<string | null>(initialTrackingCode);

  const [role, setRoleState] = useState<UserRole>(() => {
    if (hasActiveSession && initialPathRole && initialPathRole !== 'GATE_LOGIN') {
      return initialPathRole;
    }
    return 'GATE_LOGIN';
  });

  // Peran resmi akun yang login, dibaca ulang dari direktori karyawan di Firestore (bukan dari URL
  // atau sessionStorage yang bisa diubah pengguna). Semua perpindahan portal dicek terhadap peran ini.
  const [portalRole, setPortalRoleState] = useState<UserRole | null>(null);
  const portalRoleRef = useRef<UserRole | null>(null);
  const setPortalRole = (next: UserRole | null) => {
    portalRoleRef.current = next;
    setPortalRoleState(next);
  };
  const setRole = (next: UserRole) => {
    const own = portalRoleRef.current;
    if (own && !canOpenPortal(own, next)) {
      setRoleState(own);
      return;
    }
    setRoleState(next);
  };

  const [currentUser, setCurrentUser] = useState<UserProfile>(() => {
    try {
      const saved = sessionStorage.getItem('itsm_current_user');
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    const admin = COMPANY_CONFIG.initialAdmin;
    return {
      name: admin?.name || 'Administrator IT',
      email: admin?.email || 'admin.it@example.com',
      nik: admin?.nik || 'ITM-00001',
      role: 'IT_MANAGER',
      division: admin?.division || 'IT Operations Management',
      avatar: admin?.avatar || 'AI',
    };
  });
  const [tickets, setTickets] = useState<Ticket[]>(loadInitialTickets);
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(() => {
    const initialList = loadInitialTickets();
    return initialList.length > 0 ? initialList[0] : null;
  });
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  // Status login Google (Firebase Auth). Tanpa Firebase (mode demo lokal) dianggap langsung siap.
  const [authEmail, setAuthEmail] = useState<string | null>(null);
  const [authResolved, setAuthResolved] = useState<boolean>(!isFirebaseConfigured);
  const needsGoogleLogin = isFirebaseConfigured && !authEmail;

  useEffect(
    () =>
      watchAuth((email) => {
        setAuthEmail(email);
        setAuthResolved(true);
        if (!email) {
          setPortalRole(null);
          return;
        }
        fetchEmployeeByEmail(email)
          .then((employee) => {
            if (!employee || employee.googleStatus === 'SUSPENDED') {
              setPortalRole(null);
              signOutGoogle();
              return;
            }
            setPortalRole(mapOfficialRoleToPortal(employee.role));
          })
          .catch((err) => {
            console.warn('[Auth] Gagal membaca peran dari direktori karyawan:', err);
            setPortalRole(null);
            signOutGoogle();
          });
      }),
    []
  );

  // Portal yang terbuka bukan hak peran resmi (mis. diketik di URL): pindahkan ke portal milik sendiri.
  useEffect(() => {
    if (portalRole && !canOpenPortal(portalRole, role)) setRoleState(portalRole);
  }, [portalRole, role]);

  // Sesi portal tersimpan tetapi login Google sudah tidak aktif: kembali ke halaman login.
  useEffect(() => {
    if (!isFirebaseConfigured || !authResolved || authEmail || auth.currentUser) return;
    if (role !== 'GATE_LOGIN') {
      sessionStorage.removeItem('itsm_session_start_time');
      sessionStorage.removeItem('itsm_current_user');
      clearCachedOrgData();
      setRole('GATE_LOGIN');
    }
  }, [authResolved, authEmail, role]);

  // Set Dynamic Document Title
  useEffect(() => {
    const org = COMPANY_CONFIG.brand.shortName || COMPANY_CONFIG.brand.organizationName || 'Enterprise';
    document.title = `${COMPANY_CONFIG.brand.name} | ${org} ITSM`;
  }, []);

  // Sinkronisasi URL Web Address setiap kali Role berubah
  useEffect(() => {
    if (publicTrackingCode !== null) return;
    setIsMobileSidebarOpen(false);
    const targetPath = ROLE_PATHS[role] || '/login';
    if (window.location.pathname !== targetPath) {
      window.history.pushState({ role }, '', targetPath);
    }
  }, [role, publicTrackingCode]);

  // Sinkronisasi Sesi Profil Karyawan ke SessionStorage
  useEffect(() => {
    if (role !== 'GATE_LOGIN' && currentUser) {
      try {
        sessionStorage.setItem('itsm_current_user', JSON.stringify(currentUser));
      } catch (e) {}
    }
  }, [role, currentUser]);

  // Handle Browser Back / Forward buttons (popstate)
  useEffect(() => {
    const handlePopState = () => {
      const trackingCode = getTrackingCodeFromPath(window.location.pathname);
      if (trackingCode !== null) {
        setPublicTrackingCode(trackingCode);
        return;
      }
      setPublicTrackingCode(null);

      const matched = getRoleFromPath(window.location.pathname);
      const isAuth = !!sessionStorage.getItem('itsm_session_start_time');
      if (matched) {
        if (matched === 'GATE_LOGIN') {
          setRole('GATE_LOGIN');
        } else if (isAuth) {
          setRole(matched);
        } else {
          window.history.replaceState({ role: 'GATE_LOGIN' }, '', '/login');
          setRole('GATE_LOGIN');
        }
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Handle event navigasi tracking dari header atau tombol shortcut
  useEffect(() => {
    const handleTrackingEvent = (e: any) => {
      const code = e?.detail?.code ?? '';
      setPublicTrackingCode(code);
    };
    window.addEventListener('itsm_navigate_tracking', handleTrackingEvent);
    return () => window.removeEventListener('itsm_navigate_tracking', handleTrackingEvent);
  }, []);

  // Manajemen Batas Sesi 30 Menit per User (1800 Detik) untuk Mencegah Server Overload
  const SESSION_DURATION_SECONDS = 30 * 60; // 30 Menit = 1800 Detik
  const [sessionRemainingSeconds, setSessionRemainingSeconds] = useState<number>(() => {
    try {
      const stored = sessionStorage.getItem('itsm_session_start_time');
      if (stored) {
        const elapsed = Math.floor((Date.now() - parseInt(stored, 10)) / 1000);
        return Math.max(0, SESSION_DURATION_SECONDS - elapsed);
      }
    } catch (e) {}
    return SESSION_DURATION_SECONDS;
  });
  const [isSessionExpiredModalOpen, setIsSessionExpiredModalOpen] = useState(false);

  // Live Timer Countdown Sesi 30 Menit & Auto-Logout dengan Auto-Save Darurat
  useEffect(() => {
    if (role === 'GATE_LOGIN') return;

    let startStr = sessionStorage.getItem('itsm_session_start_time');
    if (!startStr) {
      startStr = Date.now().toString();
      sessionStorage.setItem('itsm_session_start_time', startStr);
    }
    const startTime = parseInt(startStr, 10);

    const timer = setInterval(() => {
      const elapsed = Math.floor((Date.now() - startTime) / 1000);
      const remaining = Math.max(0, SESSION_DURATION_SECONDS - elapsed);
      setSessionRemainingSeconds(remaining);

      if (remaining <= 0) {
        clearInterval(timer);
        // Dispatch sinyal auto-save darurat untuk mengamankan seluruh form input yang sedang aktif
        window.dispatchEvent(new CustomEvent('itsm_force_autosave'));
        sessionStorage.removeItem('itsm_session_start_time');
        sessionStorage.removeItem('itsm_current_user');
        clearCachedOrgData();
        signOutGoogle();
        setIsSessionExpiredModalOpen(true);
        setRole('GATE_LOGIN');
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [role]);

  // Real-time Firestore sync & connection test (versi online: baru berjalan setelah login Google)
  useEffect(() => {
    if (needsGoogleLogin) return;
    testFirestoreConnection();
    seedInitialFirestoreData();

    // 1. Direct one-time fetch saat boot untuk memastikan state langsung terisi instan
    fetchTicketsFromFirestore().then((initialCloudTickets) => {
      if (initialCloudTickets.length > 0) {
        setTickets(initialCloudTickets);
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(initialCloudTickets));
        } catch (_) {}
      }
    });

    // 2. Subscribe to cloud tickets in real-time
    let hasInitializedCloudSync = false;
    const unsubscribeTickets = subscribeToTickets((cloudTickets) => {
      if (!hasInitializedCloudSync) {
        hasInitializedCloudSync = true;
        // Check if there are unsynced tickets stored locally that are not yet in Cloud Firestore
        const localSaved = loadInitialTickets();
        const cloudIdSet = new Set(cloudTickets.map((t) => t.id));
        const unsyncedTickets = localSaved.filter((t) => !cloudIdSet.has(t.id));
        if (unsyncedTickets.length > 0) {
          console.log('[Firestore] Migrating unsynced local tickets to Cloud Firestore:', unsyncedTickets.length);
          unsyncedTickets.forEach((t) => {
            saveTicketToFirestore(t).catch((err) =>
              console.warn('[Firestore] Failed to migrate local ticket to Firestore:', err)
            );
          });
        }
      }

      setTickets(cloudTickets);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(cloudTickets));
      } catch (e) {}
      setSelectedTicket((prev) => {
        if (!prev) return cloudTickets[0] || null;
        const matched = cloudTickets.find((t) => t.id === prev.id);
        return matched || cloudTickets[0] || null;
      });
    });

    // Subscribe to cloud notifications in real-time
    const unsubscribeNotifs = subscribeToNotifications((cloudNotifs) => {
      if (cloudNotifs.length > 0) {
        setNotifications(cloudNotifs);
        try {
          localStorage.setItem(NOTIF_STORAGE_KEY, JSON.stringify(cloudNotifs));
        } catch (e) {}
      }
    });

    return () => {
      unsubscribeTickets();
      unsubscribeNotifs();
    };
  }, [needsGoogleLogin]);

  // Helper to persist tickets (both local cache and Cloud Firestore)
  const updateTicketsState = (newTickets: Ticket[]) => {
    const currentIds = new Set(newTickets.map((t) => t.id));
    const removed = tickets.filter((prev) => !currentIds.has(prev.id));

    setTickets(newTickets);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newTickets));
    } catch (e) {
      console.error('Error storing tickets in localStorage', e);
    }

    if (newTickets.length === 0) {
      clearAllTicketsInFirestore().catch((err) =>
        console.warn('[Firestore] Async clear all warning:', err)
      );
    } else {
      // Delete removed tickets from Cloud Firestore
      removed.forEach((r) => {
        deleteTicketFromFirestore(r.id).catch((err) =>
          console.warn('[Firestore] Async delete warning:', err)
        );
      });
      // Save current tickets to Cloud Firestore
      newTickets.forEach((t) => {
        saveTicketToFirestore(t).catch((err) =>
          console.warn('[Firestore] Async save warning:', err)
        );
      });
    }
  };

  // Notification System State & Handlers (Event Broker)
  const NOTIF_STORAGE_KEY = 'bantu_teman_itsm_notifications_clean_v3';
  const INITIAL_EMPTY_NOTIFICATIONS: AppNotification[] = [
    {
      id: 'notif-welcome-empty',
      type: 'ON_DESK_NEW',
      title: 'Database Bersih Siap Digunakan',
      message: 'Database disiapkan dalam kondisi kosong (0 tiket). Silakan input "Tiket Baru" untuk menguji alur penanganan ITSM dari awal.',
      timestamp: 'Baru Saja',
      read: false,
      targetRole: 'ALL',
    },
  ];
  const [notifications, setNotifications] = useState<AppNotification[]>(() => {
    try {
      try { localStorage.removeItem('bantu_teman_itsm_notifications_v2'); } catch (e) {}
      const saved = localStorage.getItem(NOTIF_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.error('Failed to load notifications from storage', e);
    }
    return INITIAL_EMPTY_NOTIFICATIONS;
  });
  const [activeToast, setActiveToast] = useState<AppNotification | null>(null);

  const addNotification = (notifData: Omit<AppNotification, 'id' | 'timestamp' | 'read'>) => {
    const newNotif: AppNotification = {
      ...notifData,
      id: `notif-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      timestamp: 'Baru Saja',
      read: false,
    };
    setNotifications((prev) => {
      const updated = [newNotif, ...prev];
      try {
        localStorage.setItem(NOTIF_STORAGE_KEY, JSON.stringify(updated));
      } catch (e) {
        console.error('Failed to store notifications', e);
      }
      return updated;
    });
    // Sync to Cloud Firestore
    saveNotificationToFirestore(newNotif).catch((err) =>
      console.warn('[Firestore] Async notif save warning:', err)
    );
    // Hanya tampilkan floating toast jika ditujukan untuk role/user yang sedang aktif
    const isTargetRole = newNotif.targetRole === 'ALL' || newNotif.targetRole === role;
    let isTargetUser = true;
    if (role === 'EMPLOYEE' && (newNotif.targetNik || newNotif.targetSubmitterName || newNotif.targetEmail)) {
      const myNik = (currentUser?.nik || '').replace(/[^a-zA-Z0-9]/g, '').toLowerCase();
      const notifNik = (newNotif.targetNik || '').replace(/[^a-zA-Z0-9]/g, '').toLowerCase();
      const matchNik = Boolean(myNik && notifNik && myNik === notifNik);

      const myEmail = (currentUser?.email || '').trim().toLowerCase();
      const notifEmail = (newNotif.targetEmail || '').trim().toLowerCase();
      const matchEmail = Boolean(
        myEmail &&
          notifEmail &&
          (myEmail === notifEmail ||
            (myEmail.includes('@') &&
              notifEmail.includes('@') &&
              myEmail.split('@')[0] === notifEmail.split('@')[0]))
      );

      const myName = (currentUser?.name || '').trim().toLowerCase();
      const notifName = (newNotif.targetSubmitterName || '').trim().toLowerCase();
      const matchName = Boolean(
        myName &&
          notifName &&
          (myName === notifName ||
            myName.includes(notifName) ||
            notifName.includes(myName))
      );

      isTargetUser = matchNik || matchEmail || matchName;
    }

    if (isTargetRole && isTargetUser) {
      setActiveToast(newNotif);
      setTimeout(() => {
        setActiveToast((cur) => (cur?.id === newNotif.id ? null : cur));
      }, 6000);
    }
  };

  const handleSelectNotification = (notif: AppNotification) => {
    // Mark as read
    setNotifications((prev) => {
      const updated = prev.map((n) => (n.id === notif.id ? { ...n, read: true } : n));
      try {
        localStorage.setItem(NOTIF_STORAGE_KEY, JSON.stringify(updated));
      } catch (e) {}
      return updated;
    });

    // Find and select target ticket
    if (notif.ticketId || notif.referenceCode) {
      const found = tickets.find(
        (t) => t.id === notif.ticketId || t.referenceCode === notif.referenceCode
      );
      if (found) {
        setSelectedTicket(found);
      }
    }

    // Direct navigation based on actionTarget
    if (notif.actionTarget) {
      const targetRole = notif.actionTarget.role;
      setRole(targetRole);
      if (targetRole === 'EMPLOYEE') {
        setEmployeeTab(notif.actionTarget.screen as any);
        if (notif.actionTarget.subTab) {
          setMyTicketSubTab(notif.actionTarget.subTab as 'in_progress' | 'on_desk' | 'resolved');
        }
      } else if (targetRole === 'TECHNICIAN') {
        setTechnicianMenu(notif.actionTarget.screen);
      } else if (targetRole === 'IT_MANAGER') {
        setManagerMenu(notif.actionTarget.screen);
      }
    }
  };

  const handleMarkAllNotificationsRead = () => {
    setNotifications((prev) => {
      const updated = prev.map((n) =>
        n.targetRole === 'ALL' || n.targetRole === role ? { ...n, read: true } : n
      );
      try {
        localStorage.setItem(NOTIF_STORAGE_KEY, JSON.stringify(updated));
      } catch (e) {}
      return updated;
    });
  };

  // Baca menu awal dari parameter URL jika ada (?menu=...)
  const getInitialMenuFromUrl = (defaultMenu: string): string => {
    if (typeof window === 'undefined') return defaultMenu;
    try {
      const params = new URLSearchParams(window.location.search);
      const urlMenu = params.get('menu');
      if (urlMenu) return urlMenu;
    } catch (_) {}
    return defaultMenu;
  };

  // State sinkronisasi refresh data otomatis saat menu berganti
  const [isMenuSyncing, setIsMenuSyncing] = useState<boolean>(false);
  const [syncNotice, setSyncNotice] = useState<string | null>(null);
  const [menuRefreshTimestamp, setMenuRefreshTimestamp] = useState<number>(() => Date.now());

  // Fungsi sentral untuk menyegarkan seluruh data aplikasi baik cloud maupun lokal
  const triggerDeepDataRefresh = async (options?: { silent?: boolean; notice?: string }) => {
    setIsMenuSyncing(true);
    setMenuRefreshTimestamp(Date.now());
    if (!options?.silent) {
      setSyncNotice(options?.notice || 'Menyegarkan & menyinkronkan data...');
    }

    try {
      // 1. Re-fetch cloud tickets langsung dari Cloud Firestore
      const remoteTickets = await fetchTicketsFromFirestore();
      if (remoteTickets && remoteTickets.length > 0) {
        setTickets(remoteTickets);
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(remoteTickets));
        } catch (_) {}
      }

      // 2. Broadcast event storage agar seluruh child component membaca ulang data terbaru
      window.dispatchEvent(new CustomEvent('itsm_employees_updated'));
      window.dispatchEvent(new CustomEvent('itsm_assets_updated'));
      window.dispatchEvent(new CustomEvent('itsm_digital_assets_updated'));
      window.dispatchEvent(new CustomEvent('itsm_master_db_state_changed'));
      window.dispatchEvent(new Event('storage'));
      window.dispatchEvent(new CustomEvent('itsm_sync_refresh', { detail: { timestamp: Date.now() } }));

      // 3. Perbarui hitungan badge
      setLiveEmployeeCount(getStoredEmployees().length);
      setLiveInventoryCount(getStoredOfficeAssets().length);

      if (!options?.silent) {
        setSyncNotice('Data berhasil diperbarui (Real-Time)');
        setTimeout(() => setSyncNotice(null), 1800);
      }
    } catch (err) {
      console.warn('[DataSync] Error refreshing data:', err);
    } finally {
      setTimeout(() => {
        setIsMenuSyncing(false);
      }, 400);
    }
  };

  // Employee State: Default langsung ke Form Input Tiket Baru (Sesuai Arahan Manajemen)
  const [employeeTab, setEmployeeTab] = useState<
    'dashboard' | 'create_ticket' | 'ticket_created_success' | 'my_tickets' | 'ticket_history' | 'self_service'
  >(() => getInitialMenuFromUrl('create_ticket') as any);
  const [myTicketSubTab, setMyTicketSubTab] = useState<'on_desk' | 'in_progress' | 'resolved'>('in_progress');
  const [lastCreatedTicket, setLastCreatedTicket] = useState<{
    referenceCode: string;
    title: string;
    category: string;
    device: string;
    assetTag: string;
    ownership?: string;
    priority: TicketPriority;
    description: string;
  } | null>(null);

  // Technician State: Default next flow adalah Antrean Tiket (Note 3)
  const [technicianMenu, setTechnicianMenu] = useState<string>(() => getInitialMenuFromUrl('queue'));

  // IT Manager State: Default next flow adalah Verifikasi & Approval
  const [managerMenu, setManagerMenu] = useState<string>(() => getInitialMenuFromUrl('verification'));

  // General Affairs State (Under Human Capital): Default adalah Database Inventaris Kantor
  const [gaMenu, setGaMenu] = useState<string>(() => getInitialMenuFromUrl('office_inventory'));

  // Navigation Handlers with automatic deep data refresh & URL sync
  const handleSelectManagerMenu = (menuId: string) => {
    setManagerMenu(menuId);
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.set('menu', menuId);
      window.history.replaceState({ role, menu: menuId }, '', url.toString());
    }
    if (menuId === 'verification') {
      const match = tickets.find((t) => t.status === 'UNDER_VERIFICATION' && !t.isFinalClosed);
      if (match) {
        if (selectedTicket?.status !== 'UNDER_VERIFICATION' || selectedTicket?.isFinalClosed) {
          setSelectedTicket(match);
        }
      } else {
        if (selectedTicket && (selectedTicket.status !== 'UNDER_VERIFICATION' || selectedTicket.isFinalClosed)) {
          setSelectedTicket(null);
        }
      }
    } else if (menuId === 'resolved_history') {
      const match = tickets.find((t) => t.status === 'RESOLVED' || t.status === 'CLOSED' || t.isFinalClosed);
      if (match && selectedTicket?.status !== 'RESOLVED' && selectedTicket?.status !== 'CLOSED' && !selectedTicket?.isFinalClosed) {
        setSelectedTicket(match);
      }
    } else if (menuId === 'on_desk') {
      const match = tickets.find((t) => t.status === 'ON_DESK');
      if (match && selectedTicket?.status !== 'ON_DESK') {
        setSelectedTicket(match);
      }
    } else if (menuId === 'in_progress') {
      const match = tickets.find((t) => t.status === 'IN_PROGRESS');
      if (match && selectedTicket?.status !== 'IN_PROGRESS') {
        setSelectedTicket(match);
      }
    }
    triggerDeepDataRefresh({ notice: 'Memperbarui data menu...' });
  };

  const handleSelectGaMenu = (menuId: string) => {
    setGaMenu(menuId);
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.set('menu', menuId);
      window.history.replaceState({ role, menu: menuId }, '', url.toString());
    }
    triggerDeepDataRefresh({ notice: 'Memperbarui data menu...' });
  };

  const handleSelectTechnicianMenu = (menuId: string) => {
    setTechnicianMenu(menuId);
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.set('menu', menuId);
      window.history.replaceState({ role, menu: menuId }, '', url.toString());
    }
    if (menuId === 'on_desk') {
      const match = tickets.find((t) => t.status === 'ON_DESK');
      if (match && selectedTicket?.status !== 'ON_DESK') {
        setSelectedTicket(match);
      }
    } else if (menuId === 'in_progress') {
      const match = tickets.find((t) => t.status === 'IN_PROGRESS');
      if (match && selectedTicket?.status !== 'IN_PROGRESS') {
        setSelectedTicket(match);
      }
    } else if (menuId === 'verification') {
      const match = tickets.find((t) => t.status === 'UNDER_VERIFICATION' && !t.isFinalClosed);
      if (match) {
        if (selectedTicket?.status !== 'UNDER_VERIFICATION' || selectedTicket?.isFinalClosed) {
          setSelectedTicket(match);
        }
      } else {
        if (selectedTicket && (selectedTicket.status !== 'UNDER_VERIFICATION' || selectedTicket.isFinalClosed)) {
          setSelectedTicket(null);
        }
      }
    } else if (menuId === 'resolved_history') {
      const match = tickets.find((t) => t.status === 'RESOLVED' || t.status === 'CLOSED' || t.isFinalClosed);
      if (match && selectedTicket?.status !== 'RESOLVED' && selectedTicket?.status !== 'CLOSED' && !selectedTicket?.isFinalClosed) {
        setSelectedTicket(match);
      }
    }
    triggerDeepDataRefresh({ notice: 'Memperbarui data menu...' });
  };

  const handleSelectEmployeeTab = (tab: typeof employeeTab) => {
    setEmployeeTab(tab);
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.set('menu', tab);
      window.history.replaceState({ role, menu: tab }, '', url.toString());
    }
    triggerDeepDataRefresh({ notice: 'Memperbarui data form...' });
  };

  // Global Hardware Diagnostic Modal State
  const [globalSpecsModalOpen, setGlobalSpecsModalOpen] = useState(false);
  const [globalSpecsData, setGlobalSpecsData] = useState<DeviceSpecification | undefined>(undefined);
  const [globalSpecsRefCode, setGlobalSpecsRefCode] = useState<string | undefined>(undefined);

  const handleOpenGlobalSpecs = (t?: Ticket) => {
    if (t) {
      setGlobalSpecsData(t.deviceSpecs || getDeviceSpecification(t.device, t.assetTag));
      setGlobalSpecsRefCode(t.referenceCode);
    } else {
      setGlobalSpecsData(getDeviceSpecification('live'));
      setGlobalSpecsRefCode(undefined);
    }
    setGlobalSpecsModalOpen(true);
  };


  // Stage Navigator for Reviewing every page of this case
  const handleSetTicketStage = (stage: 'ON_DESK' | 'IN_PROGRESS' | 'UNDER_VERIFICATION' | 'CLOSED') => {
    const targetTicket = selectedTicket || (tickets.length > 0 ? tickets[0] : null);
    if (!targetTicket) {
      alert('Belum ada tiket dalam antrean. Silakan klik "+ Input Tiket Baru" untuk memulai pengujian alur.');
      return;
    }

    const baseSteps = (targetTicket.workflowSteps && targetTicket.workflowSteps.length > 0)
      ? targetTicket.workflowSteps
      : getTicketWorkflow(targetTicket);

    const nextTickets = tickets.map((t) => {
      if (t.id === targetTicket.id) {
        if (stage === 'ON_DESK') {
          const onDeskSteps: WorkflowStep[] = baseSteps.map((s) => ({
            ...s,
            status: 'PENDING' as const,
          }));
          return {
            ...t,
            status: 'ON_DESK' as const,
            statusLabel: 'Menunggu Alokasi & Review On-Desk',
            progressPercent: 15,
            verificationTier1Approved: false,
            verificationTier2Approved: false,
            isFinalClosed: false,
            workflowSteps: onDeskSteps,
          };
        } else if (stage === 'IN_PROGRESS') {
          const inProgressSteps: WorkflowStep[] = baseSteps.map((s, idx) => ({
            ...s,
            status: idx < 3 ? ('COMPLETED' as const) : ('PENDING' as const),
          }));
          return {
            ...t,
            status: 'IN_PROGRESS' as const,
            statusLabel: (t.revisionCount || 0) > 0 ? `Perlu Revisi IT Manager (Revisi #${t.revisionCount})` : 'Sedang Dikerjakan Teknisi',
            progressPercent: 65,
            verificationTier1Approved: false,
            verificationTier2Approved: false,
            isFinalClosed: false,
            workflowSteps: inProgressSteps,
          };
        } else if (stage === 'UNDER_VERIFICATION') {
          const underVerifSteps: WorkflowStep[] = baseSteps.map((s) => ({
            ...s,
            status: 'COMPLETED' as const,
          }));
          return {
            ...t,
            status: 'UNDER_VERIFICATION' as const,
            statusLabel: t.verificationTier1Approved ? 'Disetujui IT Manager • Menunggu Validasi Klien' : 'Menunggu Verifikasi IT Manager',
            progressPercent: 100,
            verificationTier1Approved: false,
            verificationTier2Approved: false,
            isFinalClosed: false,
            workflowSteps: underVerifSteps,
          };
        } else if (stage === 'CLOSED') {
          const closedSteps: WorkflowStep[] = baseSteps.map((s) => ({
            ...s,
            status: 'COMPLETED' as const,
          }));
          return {
            ...t,
            status: 'CLOSED' as const,
            statusLabel: 'Ditutup Secara Final',
            progressPercent: 100,
            verificationTier1Approved: true,
            verificationTier2Approved: true,
            isFinalClosed: true,
            clientRating: t.clientRating || 5,
            closedAt: t.closedAt || 'Hari ini, 12:00 WIB',
            workflowSteps: closedSteps,
          };
        }
      }
      return t;
    });

    updateTicketsState(nextTickets);
    const updated = nextTickets.find((t) => t.id === targetTicket.id) || targetTicket;
    setSelectedTicket(updated);

    // Auto route to screen corresponding to stage
    if (role === 'EMPLOYEE') {
      setEmployeeTab('my_tickets');
      if (stage === 'ON_DESK') setMyTicketSubTab('on_desk');
      else if (stage === 'IN_PROGRESS') setMyTicketSubTab('in_progress');
      else setMyTicketSubTab('resolved');
    } else if (role === 'TECHNICIAN') {
      if (stage === 'ON_DESK') setTechnicianMenu('on_desk');
      else if (stage === 'IN_PROGRESS') setTechnicianMenu('in_progress');
      else if (stage === 'UNDER_VERIFICATION') setTechnicianMenu('verification');
      else if (stage === 'CLOSED') setTechnicianMenu('resolved_history');
    } else if (role === 'IT_MANAGER') {
      if (stage === 'ON_DESK') setManagerMenu('on_desk');
      else if (stage === 'IN_PROGRESS') setManagerMenu('in_progress');
      else if (stage === 'UNDER_VERIFICATION') setManagerMenu('verification');
      else if (stage === 'CLOSED') setManagerMenu('resolved_history');
    }
  };

  const handleSwitchRole = (newRole: UserRole) => {
    setRole(newRole);
    // Resolving profil dinamis dari Database Karyawan yang diregistrasikan oleh IT Manager & HC
    const registeredEmployees = getStoredEmployees();

    if (newRole === 'EMPLOYEE') {
      // Pertahankan profil karyawan yang sudah login saat ini jika ada
      let registered: UserProfile | null = currentUser && currentUser.role === 'EMPLOYEE' ? currentUser : null;
      if (!registered) {
        try {
          const saved = sessionStorage.getItem('itsm_current_user');
          if (saved) {
            const parsed = JSON.parse(saved);
            if (parsed && parsed.role === 'EMPLOYEE') registered = parsed;
          }
        } catch (_) {}
      }
      if (!registered) {
        const found =
          registeredEmployees.find(
            (e) => e.googleStatus !== 'SUSPENDED' && (e.role === 'Karyawan' || e.role === 'Direktur')
          ) || {
            name: 'Budi Santoso',
            email: 'budi.santoso@example.com',
            nik: 'EMP-00101',
            division: 'Divisi Operasional',
            role: 'Karyawan',
            googleStatus: 'ACTIVE' as const,
            avatar: 'BS',
            joinDate: '15 Jan 2025',
          };
        registered = {
          name: found.name,
          email: found.email,
          nik: found.nik,
          role: 'EMPLOYEE',
          division: found.division,
          avatar: found.avatar,
          officialRoleTitle: found.role,
        };
      }

      setCurrentUser(registered);
      setEmployeeTab('create_ticket');
    } else if (newRole === 'TECHNICIAN') {
      const techFallback = CORPORATE_MASTER_EMPLOYEES.find((e) => e.role === 'IT Staff') || {
        name: 'Staf IT Support',
        email: 'support.it@example.com',
        nik: 'TECH-00001',
        role: 'IT Staff',
        googleStatus: '2FA_ENFORCED' as const,
        avatar: 'IT',
        division: 'IT Support & Operations',
        joinDate: '26 Okt 2026',
      };
      const registered =
        registeredEmployees.find(
          (e) => e.googleStatus !== 'SUSPENDED' && e.role === 'IT Staff'
        ) || techFallback;

      setCurrentUser({
        name: registered.name,
        email: registered.email,
        nik: registered.nik,
        role: 'TECHNICIAN',
        division: registered.division,
        avatar: registered.avatar,
        officialRoleTitle: registered.role,
      });
      setTechnicianMenu('queue');
    } else if (newRole === 'IT_MANAGER') {
      const adminFallback = {
        name: COMPANY_CONFIG.initialAdmin?.name || 'Administrator IT',
        email: COMPANY_CONFIG.initialAdmin?.email || 'admin.it@example.com',
        nik: COMPANY_CONFIG.initialAdmin?.nik || 'ITM-00001',
        role: 'IT Manager',
        googleStatus: '2FA_ENFORCED' as const,
        avatar: COMPANY_CONFIG.initialAdmin?.avatar || 'AI',
        division: COMPANY_CONFIG.initialAdmin?.division || 'IT Operations & Infrastructure',
        joinDate: '26 Okt 2026',
      };
      const registered =
        registeredEmployees.find(
          (e) => e.googleStatus !== 'SUSPENDED' && e.role === 'IT Manager'
        ) || adminFallback;

      setCurrentUser({
        name: registered.name,
        email: registered.email,
        nik: registered.nik,
        role: 'IT_MANAGER',
        division: registered.division,
        avatar: registered.avatar,
        officialRoleTitle: registered.role,
      });
      setManagerMenu('verification');
    } else if (newRole === 'GENERAL_AFFAIRS') {
      const gaFallback = CORPORATE_MASTER_EMPLOYEES.find(
        (e) =>
          e.role === 'Human Capital Supervisor' ||
          e.role === 'HC Staff' ||
          e.role === 'General Affairs Staff'
      ) || {
        name: 'GA & HC Operations',
        email: 'ga.hc@example.com',
        nik: 'GA-00001',
        role: 'Human Capital Supervisor',
        division: 'Human Capital Directorate',
        avatar: 'GA',
        googleStatus: '2FA_ENFORCED' as const,
        joinDate: '10 Jan 2025',
      };
      const registered =
        registeredEmployees.find(
          (e) =>
            e.googleStatus !== 'SUSPENDED' &&
            (e.role === 'Human Capital Supervisor' ||
              e.role === 'HC Staff' ||
              e.role === 'General Affairs Staff')
        ) || gaFallback;

      setCurrentUser({
        name: registered.name,
        email: registered.email,
        nik: registered.nik,
        role: 'GENERAL_AFFAIRS',
        division: registered.division,
        avatar: registered.avatar,
        officialRoleTitle: registered.role,
      });
      setGaMenu('office_inventory');
    }
  };

  const handleClearDatabaseToEmpty = () => {
    updateTicketsState([]);
    setSelectedTicket(null);
    const cleanNotifs: AppNotification[] = [
      {
        id: `notif-clean-${Date.now()}`,
        type: 'ON_DESK_NEW',
        title: 'Database Dummy Dikosongkan (0 Tiket)',
        message: 'Database siap untuk pengujian alur mandiri. Silakan klik "+ Input Tiket Baru" untuk memulai.',
        timestamp: 'Baru Saja',
        read: false,
        targetRole: 'ALL',
      },
    ];
    setNotifications(cleanNotifs);
    try {
      localStorage.setItem(NOTIF_STORAGE_KEY, JSON.stringify(cleanNotifs));
    } catch (e) {}

    // Tetap berada di portal dan halaman pengguna yang sedang aktif (tidak loncat ke IT Manager)
    alert('Seluruh data tiket demo berhasil dibersihkan (database 0 tiket). Anda tetap berada di halaman portal saat ini.');
  };

  const handleLoadSampleDatabase = () => {
    updateTicketsState(INITIAL_TICKETS);
    setSelectedTicket(INITIAL_TICKETS.length > 0 ? INITIAL_TICKETS[0] : null);
    alert('Database tiket bersih aktif (0 tiket bawaan).');
  };

  const handleResetSingleTicket = () => {
    handleClearDatabaseToEmpty();
  };

  const handleRefreshTickets = async () => {
    try {
      const remote = await fetchTicketsFromFirestore();
      if (remote.length > 0) {
        setTickets(remote);
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(remote));
        } catch (_) {}
      }
      const myCount = remote.filter(isEmployeeTicket).length;
      alert(`✓ Status berhasil disinkronkan langsung dari Cloud Firestore! Terdeteksi ${remote.length} tiket aktif di sistem (${myCount} tiket milik Anda).`);
    } catch (e) {
      alert('Gagal menyinkronkan status dari Cloud Firestore. Mohon periksa koneksi internet.');
    }
  };

  // Handle new ticket submission from employee
  const handleTicketCreated = (data: {
    referenceCode: string;
    title: string;
    category: string;
    device: string;
    assetTag: string;
    ownership?: string;
    priority: TicketPriority;
    description: string;
    realityDescription?: string;
    expectationDescription?: string;
    deviceSpecs?: DeviceSpecification;
    targetDeviceType?: 'personal_workstation' | 'personal_byod' | 'other_device' | 'non_device_service';
    otherDeviceName?: string;
    isOtherDevice?: boolean;
    isNonDeviceService?: boolean;
    reporterName?: string;
    reporterDivision?: string;
    reporterNik?: string;
  }) => {
    const priorityLabels: Record<TicketPriority, string> = {
      P1: 'P1 Kritis',
      P2: 'P2 Tinggi',
      P3: 'P3 Normal',
      P4: 'P4 Rendah',
    };

    const newTicketBase = {
      id: `tkt-${Date.now()}`,
      referenceCode: data.referenceCode,
      title: data.title,
      description: data.description,
      realityDescription: data.realityDescription,
      expectationDescription: data.expectationDescription,
      priority: data.priority,
      priorityLabel: priorityLabels[data.priority] || 'P3 Normal',
      category: data.category,
      device: data.device,
      assetTag: data.assetTag,
      ownership: data.ownership || 'Milik Perusahaan (Aset Inventaris)',
      submitterName: data.reporterName || currentUser.name || 'Karyawan',
      submitterDivision: data.reporterDivision || currentUser.division || 'Divisi Operasional',
      submitterNik: data.reporterNik || currentUser.nik || 'EMP-77102',
      submitterEmail: currentUser.email || '',
      technicianName: 'Meja Triage IT Desk',
      technicianRole: 'On-Desk Triage',
      technicianAvatar: 'IT',
      status: 'ON_DESK' as const,
      statusLabel: 'Menunggu Penugasan',
      createdAt: 'Hari ini, Baru Saja',
      slaTargetMinutes: data.priority === 'P1' ? 60 : data.priority === 'P2' ? 240 : data.priority === 'P3' ? 480 : 1440,
      slaRemainingMinutes: data.priority === 'P1' ? 60 : data.priority === 'P2' ? 240 : data.priority === 'P3' ? 480 : 1440,
      slaTargetFormatted: data.priority === 'P1' ? '< 1 Jam' : data.priority === 'P2' ? '< 4 Jam' : data.priority === 'P3' ? '< 8 Jam' : '< 24 Jam',
      progressPercent: 5,
      location: `${currentUser.division || 'Divisi Operasional'} Workstation`,
      benchStation: 'Lab NOC Triage Meja #01',
      aiConfidence: '96.5%',
      logs: [
        { time: 'Baru Saja', tag: '[SUBMIT]', message: `Tiket baru didaftarkan via Portal Karyawan oleh ${currentUser.name || 'Karyawan'}.`, type: 'system' as const },
        { time: 'Baru Saja', tag: '[TRIAGE]', message: `Tiket berhasil masuk antrean On-Desk Workspace Teknisi (Triage Manual Helpdesk).`, type: 'system' as const },
      ],
      evidenceFiles: [
        { name: 'telemetri_intake.log', size: '22 KB', type: 'log', verified: true }
      ],
      verificationTier1Approved: false,
      verificationTier2Approved: false,
      targetDeviceType: data.targetDeviceType,
      otherDeviceName: data.otherDeviceName,
      isOtherDevice: data.isOtherDevice,
      isNonDeviceService: data.isNonDeviceService,
    };

    const initialPartial: Ticket = newTicketBase as unknown as Ticket;
    const generatedWorkflow = getTicketWorkflow(initialPartial);
    const generatedRCA = getTicketRCA(initialPartial);
    const generatedSpecs = data.isNonDeviceService
      ? getDeviceSpecification('Layanan Non-Perangkat (Akses/Software)')
      : getDeviceSpecification(data.device, data.assetTag);

    const newTicket: Ticket = {
      ...newTicketBase,
      workflowSteps: generatedWorkflow,
      rcaAnalysis: generatedRCA,
      aiConfidence: generatedRCA.confidence,
      deviceSpecs: data.deviceSpecs || generatedSpecs,
    };

    const nextTickets = [newTicket, ...tickets];
    updateTicketsState(nextTickets);
    setSelectedTicket(newTicket);
    setLastCreatedTicket(data);
    if (role === 'GENERAL_AFFAIRS') {
      setGaMenu('ticket_created_success');
    } else {
      setEmployeeTab('ticket_created_success');
    }

    // Trigger Notifikasi 1A: Staf IT mendapatkan pemberitahuan tiket on desk untuk meninjau permasalahan tiket baru karyawan
    addNotification({
      type: 'ON_DESK_NEW',
      title: 'Tiket Baru di Meja On-Desk',
      message: `Tiket #${data.referenceCode} ("${data.title}") diajukan oleh ${currentUser.name || 'Karyawan'} (${currentUser.division || 'Divisi Operasional'}). Menunggu peninjauan teknis di On-Desk Planner.`,
      ticketId: newTicket.id,
      referenceCode: data.referenceCode,
      targetRole: 'TECHNICIAN',
      actionTarget: {
        role: 'TECHNICIAN',
        screen: 'on_desk',
      },
    });

    // Trigger Notifikasi 1B: Karyawan pelapor mendapatkan konfirmasi bahwa tiket berhasil masuk ke antrean On-Desk
    addNotification({
      type: 'ON_DESK_NEW',
      title: 'Tiket Berhasil Diajukan',
      message: `Tiket #${data.referenceCode} ("${data.title}") berhasil diajukan dan masuk ke antrean On-Desk untuk ditinjau oleh staf IT.`,
      ticketId: newTicket.id,
      referenceCode: data.referenceCode,
      targetRole: 'EMPLOYEE',
      targetNik: currentUser.nik,
      targetSubmitterName: currentUser.name,
      targetEmail: currentUser.email,
      actionTarget: {
        role: 'EMPLOYEE',
        screen: 'my_tickets',
        subTab: 'on_desk',
      },
    });
  };

  // Handle new ticket submission from technician portal (Input Tiket Baru oleh Staf IT)
  const handleTechnicianEmergencyTicketCreated = (data: {
    referenceCode: string;
    title: string;
    category: string;
    device: string;
    assetTag: string;
    ownership?: string;
    priority: TicketPriority;
    description: string;
    realityDescription?: string;
    expectationDescription?: string;
    deviceSpecs?: DeviceSpecification;
    targetDeviceType?: 'personal_workstation' | 'personal_byod' | 'other_device' | 'non_device_service';
    otherDeviceName?: string;
    isOtherDevice?: boolean;
    isNonDeviceService?: boolean;
    reporterName?: string;
    reporterDivision?: string;
    reporterNik?: string;
    assignedTechnician?: {
      name: string;
      role: string;
      avatar: string;
      nik: string;
    };
  }) => {
    const priorityLabels: Record<TicketPriority, string> = {
      P1: 'P1 Kritis',
      P2: 'P2 Tinggi',
      P3: 'P3 Normal',
      P4: 'P4 Rendah',
    };

    const submitterName = data.reporterName || 'Karyawan';
    const submitterDivision = data.reporterDivision || 'Divisi Operasional';
    const submitterNik = data.reporterNik || 'EMP-77102';

    const assignedTech = data.assignedTechnician || {
      name: currentUser.name || 'Staf IT Support',
      role: 'Staf IT Specialist',
      avatar: currentUser.avatar || 'IT',
      nik: 'TECH-00001',
    };

    const newTicketBase = {
      id: `tkt-${Date.now()}`,
      referenceCode: data.referenceCode,
      title: data.title,
      description: data.description,
      realityDescription: data.realityDescription,
      expectationDescription: data.expectationDescription,
      priority: data.priority,
      priorityLabel: priorityLabels[data.priority] || 'P3 Normal',
      category: data.category,
      device: data.device,
      assetTag: data.assetTag,
      ownership: data.ownership || 'Milik Perusahaan (Aset Inventaris)',
      submitterName,
      submitterDivision,
      submitterNik,
      technicianName: assignedTech.name,
      technicianRole: assignedTech.role,
      technicianAvatar: assignedTech.avatar,
      status: 'IN_PROGRESS' as const, // Langsung diajukan ke Dalam Pengerjaan
      statusLabel: 'Sedang Ditangani',
      createdAt: 'Hari ini, Baru Saja',
      slaTargetMinutes: data.priority === 'P1' ? 60 : data.priority === 'P2' ? 240 : data.priority === 'P3' ? 480 : 1440,
      slaRemainingMinutes: data.priority === 'P1' ? 60 : data.priority === 'P2' ? 240 : data.priority === 'P3' ? 480 : 1440,
      slaTargetFormatted: data.priority === 'P1' ? '< 1 Jam' : data.priority === 'P2' ? '< 4 Jam' : data.priority === 'P3' ? '< 8 Jam' : '< 24 Jam',
      progressPercent: 25,
      location: `${submitterDivision} Workstation`,
      benchStation: 'Lab NOC Triage Meja #01',
      aiConfidence: '98.0%',
      logs: [
        {
          time: 'Baru Saja',
          tag: '[IT-INTAKE]',
          message: `Tiket didaftarkan oleh staf IT (${currentUser.name}) untuk pelaporan karyawan (${submitterName} - ${submitterDivision}).`,
          type: 'live' as const,
        },
        {
          time: 'Baru Saja',
          tag: '[PIC-ASSIGNED]',
          message: `Tiket langsung berstatus 'Dalam Pengerjaan'. Penugasan PIC dialokasikan kepada ${assignedTech.name} (${assignedTech.role}).`,
          type: 'tech' as const,
        },
      ],
      evidenceFiles: [
        { name: 'telemetri_pelaporan_intake.log', size: '18 KB', type: 'log', verified: true },
      ],
      verificationTier1Approved: false,
      verificationTier2Approved: false,
      targetDeviceType: data.targetDeviceType,
      otherDeviceName: data.otherDeviceName,
      isOtherDevice: data.isOtherDevice,
      isNonDeviceService: data.isNonDeviceService,
    };

    const initialPartial: Ticket = newTicketBase as unknown as Ticket;
    const generatedWorkflow = getTicketWorkflow(initialPartial);
    const generatedRCA = getTicketRCA(initialPartial);
    const generatedSpecs = data.isNonDeviceService
      ? getDeviceSpecification('Layanan Non-Perangkat (Akses/Software)')
      : getDeviceSpecification(data.device, data.assetTag);

    const newTicket: Ticket = {
      ...newTicketBase,
      workflowSteps: generatedWorkflow,
      rcaAnalysis: generatedRCA,
      aiConfidence: generatedRCA.confidence,
      deviceSpecs: data.deviceSpecs || generatedSpecs,
    };

    const nextTickets = [newTicket, ...tickets];
    updateTicketsState(nextTickets);
    setSelectedTicket(newTicket);
    setTechnicianMenu('in_progress'); // Langsung diarahkan ke Tiket Dalam Pengerjaan!

    // Trigger Notifikasi 2: Staf Karyawan mendapatkan pemberitahuan bahwa tiket diambil oleh staf IT dan bisa langsung track di Tiket Saya > Dalam Pengerjaan
    addNotification({
      type: 'TICKET_IN_PROGRESS',
      title: 'Tiket Diproses oleh Staf IT',
      message: `Tiket #${data.referenceCode} ("${data.title}") telah ditugaskan kepada ${assignedTech.name} (${assignedTech.role}) dan berstatus Dalam Pengerjaan. Anda dapat langsung melacak progres di Tiket Saya > Dalam Pengerjaan.`,
      ticketId: newTicket.id,
      referenceCode: data.referenceCode,
      targetRole: 'EMPLOYEE',
      targetNik: submitterNik,
      targetSubmitterName: submitterName,
      actionTarget: {
        role: 'EMPLOYEE',
        screen: 'my_tickets',
        subTab: 'in_progress',
      },
    });
  };

  // Workflow handlers for Technician
  const handleApproveWorkflow = (ticketToApprove?: Ticket) => {
    const target = ticketToApprove || selectedTicket;
    if (!target) return;
    const nextTickets = tickets.map((t) =>
      t.id === target.id
        ? {
            ...t,
            ...target,
            status: 'IN_PROGRESS' as const,
            statusLabel: 'Sedang Ditangani',
            technicianName: currentUser.name || 'Staf IT Support',
            technicianRole: 'Tech L2 • Assigned Specialist',
            technicianAvatar: currentUser.avatar || 'IT',
            workflowSteps: target.workflowSteps || t.workflowSteps,
            rcaAnalysis: target.rcaAnalysis || t.rcaAnalysis,
            logs: [
              ...t.logs,
              { time: 'Baru Saja', tag: '[DISPATCH]', message: `Workflow disetujui oleh teknisi ${currentUser.name || 'Staf IT Support'}. Pengerjaan investigasi teknis dimulai.`, type: 'tech' as const },
            ],
          }
        : t
    );
    updateTicketsState(nextTickets);
    const updated = nextTickets.find((t) => t.id === target.id) || target;
    setSelectedTicket(updated);
    setTechnicianMenu('in_progress');

    // Trigger Notifikasi 2: Staf Karyawan mendapatkan pemberitahuan bahwa tiket diambil oleh staf IT dan bisa langsung track di Tiket Saya > Dalam Pengerjaan
    addNotification({
      type: 'TICKET_IN_PROGRESS',
      title: 'Tiket Diambil oleh Staf IT',
      message: `Tiket #${target.referenceCode} telah diambil oleh ${currentUser.name || 'Staf IT Support'} dan kini berstatus Dalam Pengerjaan. Anda dapat langsung melacak progres pengerjaan di Tiket Saya > Dalam Pengerjaan.`,
      ticketId: target.id,
      referenceCode: target.referenceCode,
      targetRole: 'EMPLOYEE',
      targetNik: target.submitterNik,
      targetSubmitterName: target.submitterName,
      actionTarget: {
        role: 'EMPLOYEE',
        screen: 'my_tickets',
        subTab: 'in_progress',
      },
    });
  };

  const handleRequestClarification = (
    ticketId: string,
    payload: {
      type: 'clarification' | 'rejection';
      message: string;
      channels: string[];
    }
  ) => {
    const target = tickets.find((t) => t.id === ticketId) || selectedTicket;
    if (!target) return;

    const isRejection = payload.type === 'rejection';
    const logTag = isRejection ? '[TICKET-REJECTED]' : '[CLARIFICATION-REQ]';
    const logMessage = isRejection
      ? `Tiket ditolak oleh ${currentUser.name || 'Staf IT'}. Alasan: "${payload.message}". Notifikasi diteruskan via [${payload.channels.join(', ')}].`
      : `Permintaan klarifikasi dikirim ke ${target.submitterName} oleh ${currentUser.name || 'Staf IT'}: "${payload.message}". Saluran: [${payload.channels.join(', ')}].`;

    const nextTickets = tickets.map((t) =>
      t.id === target.id
        ? {
            ...t,
            status: isRejection ? ('CLOSED' as const) : t.status,
            statusLabel: isRejection ? 'Ditolak (Closed)' : t.statusLabel,
            isFinalClosed: isRejection ? true : t.isFinalClosed,
            closedAt: isRejection ? 'Hari ini, Baru Saja' : t.closedAt,
            clarificationRequest: {
              requestedAt: 'Hari ini, Baru Saja',
              type: payload.type,
              message: payload.message,
              technicianName: currentUser.name || 'Staf IT Support',
              channels: payload.channels,
              isResolved: false,
            },
            logs: [
              ...t.logs,
              {
                time: 'Baru Saja',
                tag: logTag,
                message: logMessage,
                type: 'tech' as const,
              },
            ],
          }
        : t
    );

    updateTicketsState(nextTickets);
    const updated = nextTickets.find((t) => t.id === target.id) || target;
    setSelectedTicket(updated);

    addNotification({
      type: isRejection ? 'TICKET_REJECTED' : 'CLARIFICATION_REQUESTED',
      title: isRejection ? 'Tiket Ditolak oleh Tim IT Labs' : 'Permintaan Klarifikasi Tiket',
      message: `${isRejection ? 'Penolakan' : 'Permintaan klarifikasi'} tiket ${target.referenceCode}: "${payload.message.slice(0, 75)}..."`,
      ticketId: target.id,
      referenceCode: target.referenceCode,
      targetRole: 'EMPLOYEE',
      targetNik: target.submitterNik,
      targetSubmitterName: target.submitterName,
      actionTarget: {
        role: 'EMPLOYEE',
        screen: 'my_tickets',
        subTab: 'on_desk',
      },
    });
  };

  const handleCompleteAndSendToVerification = (bypassPrompt?: string) => {
    if (!selectedTicket) return;
    const isRevisionResubmit = (selectedTicket.revisionCount || 0) > 0;
    const nextTickets = tickets.map((t) => {
      if (t.id === selectedTicket.id) {
        const curSteps = t.workflowSteps && t.workflowSteps.length > 0 ? t.workflowSteps : getTicketWorkflow(t);
        const finalizedSteps = curSteps.map((s) => {
          if (s.status === 'PENDING') {
            return {
              ...s,
              status: bypassPrompt ? ('BYPASSED' as const) : ('COMPLETED' as const),
              timestamp: s.timestamp || 'Baru Saja',
              logSnippet: s.logSnippet || (bypassPrompt ? `[BYPASS OVERRIDE] ${bypassPrompt}` : 'Diagnostik dan remediasi selesai terverifikasi.'),
            };
          }
          return s;
        });

        return {
          ...t,
          status: 'UNDER_VERIFICATION' as const,
          statusLabel: isRevisionResubmit
            ? `Menunggu Verifikasi Ulang IT Manager (Revisi #${t.revisionCount})`
            : 'Menunggu Verifikasi IT Manager',
          progressPercent: 100,
          verificationTier1Approved: false,
          workflowSteps: finalizedSteps,
          logs: [
            ...t.logs,
            {
              time: 'Baru Saja',
              tag: isRevisionResubmit ? '[RE-SUBMIT]' : '[COMPLETED]',
              message: isRevisionResubmit
                ? `Staf IT (${currentUser.name}) telah menyelesaikan perbaikan revisi #${t.revisionCount} dan mengirimkan kembali ke IT Manager untuk verifikasi ulang.${bypassPrompt ? ` [Catatan Bypass: ${bypassPrompt}]` : ''}`
                : `Pengerjaan teknis tuntas. Tiket dikirim ke Verifikasi 2-Tahap.${bypassPrompt ? ` [Catatan Bypass: ${bypassPrompt}]` : ''}`,
              type: 'live' as const,
            },
          ],
        };
      }
      return t;
    });
    updateTicketsState(nextTickets);
    const updated = nextTickets.find((t) => t.id === selectedTicket.id) || selectedTicket;
    setSelectedTicket(updated);
    setTechnicianMenu('verification');

    if (isRevisionResubmit) {
      // Trigger Notifikasi ke IT Manager: Hasil perbaikan revisi siap ditinjau ulang
      addNotification({
        type: 'RE_VERIFICATION_SUBMITTED',
        title: `Hasil Perbaikan Revisi #${selectedTicket.revisionCount} Siap Ditinjau`,
        message: `Staf IT (${selectedTicket.technicianName}) telah menyelesaikan arahan perbaikan pada tiket #${selectedTicket.referenceCode} dan mengirimkan kembali untuk verifikasi kepatuhan SOP oleh IT Manager.`,
        ticketId: selectedTicket.id,
        referenceCode: selectedTicket.referenceCode,
        targetRole: 'IT_MANAGER',
        actionTarget: {
          role: 'IT_MANAGER',
          screen: 'verification',
        },
      });
    } else {
      // Trigger Notifikasi 3A1 ke IT Manager: Tiket siap untuk audit & verifikasi kepatuhan SOP Tier-1
      addNotification({
        type: 'MANAGER_REVIEW',
        title: 'Tiket Menunggu Verifikasi Tier-1',
        message: `Pengerjaan perbaikan tiket #${selectedTicket.referenceCode} ("${selectedTicket.title}") telah diselesaikan oleh Teknisi ${selectedTicket.technicianName || currentUser.name}. Menunggu verifikasi kepatuhan SOP oleh IT Operations Manager.`,
        ticketId: selectedTicket.id,
        referenceCode: selectedTicket.referenceCode,
        targetRole: 'IT_MANAGER',
        actionTarget: {
          role: 'IT_MANAGER',
          screen: 'verification',
        },
      });

      // Trigger Notifikasi 3A2 ke Karyawan: Status pengerjaan tuntas & sedang diaudit SOP oleh IT Manager
      addNotification({
        type: 'MANAGER_REVIEW',
        title: 'Pengerjaan Tuntas • Menunggu Verifikasi SOP',
        message: `Seluruh checklist pengerjaan tiket #${selectedTicket.referenceCode} telah diselesaikan oleh ${selectedTicket.technicianName || currentUser.name}. Saat ini sedang dalam tahap verifikasi kepatuhan SOP oleh IT Operations Manager sebelum validasi akhir oleh Anda.`,
        ticketId: selectedTicket.id,
        referenceCode: selectedTicket.referenceCode,
        targetRole: 'EMPLOYEE',
        targetNik: selectedTicket.submitterNik,
        targetSubmitterName: selectedTicket.submitterName,
        actionTarget: {
          role: 'EMPLOYEE',
          screen: 'my_tickets',
          subTab: 'in_progress',
        },
      });
    }
  };

  const handleApproveITManager = (ticketId: string) => {
    const nextTickets = tickets.map((t) =>
      t.id === ticketId
        ? {
            ...t,
            verificationTier1Approved: true,
            statusLabel: 'Disetujui IT Manager • Menunggu Validasi Klien',
            logs: [
              ...t.logs,
              {
                time: 'Baru Saja',
                tag: '[MGR-APPROVED]',
                message: `IT Operations Manager (${COMPANY_CONFIG.initialAdmin?.name || 'IT Manager'}) menyetujui seluruh kepatuhan SOP pengerjaan tiket.`,
                type: 'system' as const,
              },
            ],
          }
        : t
    );
    updateTicketsState(nextTickets);
    const updated = nextTickets.find((t) => t.id === ticketId);
    if (updated && selectedTicket?.id === ticketId) {
      setSelectedTicket(updated);
    }

    // Trigger Notifikasi 3B1: IT Manager menyetujui, staf karyawan mendapatkan notifikasi validasi pekerjaan staf IT di portal karyawan
    addNotification({
      type: 'CLIENT_VALIDATION',
      title: 'IT Manager Setuju • Validasi Hasil Pekerjaan',
      message: `IT Operations Manager telah menyetujui hasil perbaikan tiket #${updated?.referenceCode || ticketId}. Silakan lakukan peninjauan dan validasi konfirmasi penyelesaian pekerjaan di Portal Karyawan.`,
      ticketId: ticketId,
      referenceCode: updated?.referenceCode,
      targetRole: 'EMPLOYEE',
      targetNik: updated?.submitterNik,
      targetSubmitterName: updated?.submitterName,
      actionTarget: {
        role: 'EMPLOYEE',
        screen: 'my_tickets',
        subTab: 'resolved',
      },
    });

    // Trigger Notifikasi 3B2 ke Staf IT (Teknisi): Tiket disetujui IT Manager & diteruskan ke klien
    addNotification({
      type: 'CLIENT_VALIDATION',
      title: 'SOP Tier-1 Disetujui IT Manager',
      message: `Tiket #${updated?.referenceCode || ticketId} telah disetujui oleh IT Manager dan kini diteruskan ke pemohon (${updated?.submitterName || 'Karyawan'}) untuk validasi akhir & rating kepuasan.`,
      ticketId: ticketId,
      referenceCode: updated?.referenceCode,
      targetRole: 'TECHNICIAN',
      actionTarget: {
        role: 'TECHNICIAN',
        screen: 'verification',
      },
    });
  };

  const handleRevisionITManager = (ticketId: string, revisionNotes: string) => {
    const target = tickets.find((t) => t.id === ticketId);
    const newRevCount = ((target?.revisionCount || 0) + 1);
    const nowTime = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) + ' WIB';

    const nextTickets = tickets.map((t) => {
      if (t.id === ticketId) {
        const historyItem = {
          revisionNumber: newRevCount,
          requestedAt: nowTime,
          notes: revisionNotes,
        };
        const prevHist = t.managerRevisionHistory || [];
        return {
          ...t,
          status: 'IN_PROGRESS' as const,
          statusLabel: `Perlu Revisi IT Manager (Revisi #${newRevCount})`,
          verificationTier1Approved: false,
          revisionCount: newRevCount,
          managerRevisionNotes: revisionNotes,
          managerRevisionHistory: [...prevHist, historyItem],
          logs: [
            ...t.logs,
            {
              time: 'Baru Saja',
              tag: '[MGR-REVISION]',
              message: `IT Operations Manager (${COMPANY_CONFIG.initialAdmin?.name || 'IT Manager'}) meminta perbaikan (Revisi #${newRevCount}): "${revisionNotes}". Status pekerjaan dikembalikan ke Dalam Pengerjaan teknisi ${t.technicianName}.`,
              type: 'system' as const,
            },
          ],
        };
      }
      return t;
    });

    updateTicketsState(nextTickets);
    const updated = nextTickets.find((t) => t.id === ticketId);
    if (updated && selectedTicket?.id === ticketId) {
      setSelectedTicket(updated);
    }

    // Trigger Notifikasi ke Staf IT (Teknisi): Ada permintaan revisi dari IT Manager
    addNotification({
      type: 'REVISION_REQUIRED',
      title: `Revisi Pekerjaan dari IT Manager (#${newRevCount})`,
      message: `${COMPANY_CONFIG.initialAdmin?.name || 'IT Operations Manager'} meminta perbaikan pada tiket #${updated?.referenceCode || ticketId}: "${revisionNotes}". Silakan sempurnakan to-do list pengerjaan di Dalam Pengerjaan.`,
      ticketId: ticketId,
      referenceCode: updated?.referenceCode,
      targetRole: 'TECHNICIAN',
      actionTarget: {
        role: 'TECHNICIAN',
        screen: 'in_progress',
      },
    });
  };

  const handleResolveTicket = (ticketId: string, rating: number = 5, feedback: string = '') => {
    const nowTime = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) + ' WIB';
    const nextTickets = tickets.map((t) =>
      t.id === ticketId
        ? {
            ...t,
            status: 'CLOSED' as const,
            isFinalClosed: true,
            statusLabel: 'Ditutup Secara Final',
            closedAt: nowTime,
            verificationTier1Approved: true,
            verificationTier2Approved: true,
            clientRating: rating,
            clientFeedback: feedback,
            logs: [
              ...t.logs,
              {
                time: 'Baru Saja',
                tag: '[CLIENT-VERIFIED]',
                message: `Klien (${currentUser.name}) memverifikasi kendala tuntas dengan rating ${rating}/5 bintang: "${feedback || 'Puas dengan penanganan teknisi.'}". Kasus resmi ditutup dan diarsipkan ke Riwayat Tiket.`,
                type: 'live' as const,
              },
              {
                time: 'Baru Saja',
                tag: '[FINAL-CLOSED]',
                message: `Tiket resmi ditutup secara final oleh pemohon (${currentUser.name}) pada ${nowTime}. Kasus diarsipkan permanen ke riwayat selesai.`,
                type: 'live' as const,
              },
            ],
          }
        : t
    );
    updateTicketsState(nextTickets);
    const updated = nextTickets.find((t) => t.id === ticketId);
    if (updated && selectedTicket?.id === ticketId) {
      setSelectedTicket(updated);
    }

    // Trigger Notifikasi 4A: Setelah tiket ditutup, staf IT yang terkait diberitahukan tersimpan di riwayat pekerjaan
    addNotification({
      type: 'TICKET_CLOSED_HISTORY',
      title: 'Tiket Selesai & Tersimpan di Riwayat',
      message: `Tiket #${updated?.referenceCode || ticketId} ("${updated?.title || 'Kasus IT'}") telah divalidasi oleh karyawan (${currentUser.name}) dan resmi ditutup. Seluruh data & log pengerjaan tersimpan aman di Riwayat Selesai / Closed Vault.`,
      ticketId: ticketId,
      referenceCode: updated?.referenceCode,
      targetRole: 'TECHNICIAN',
      actionTarget: {
        role: 'TECHNICIAN',
        screen: 'resolved_history',
      },
    });

    // Trigger Notifikasi 4B ke Karyawan: Konfirmasi tiket telah selesai divalidasi & ditutup
    addNotification({
      type: 'TICKET_CLOSED_HISTORY',
      title: 'Tiket Selesai Ditutup & Diarsipkan',
      message: `Terima kasih atas penilaian Anda (${rating}/5 Bintang). Tiket #${updated?.referenceCode || ticketId} telah resmi diselesaikan dan diarsipkan di Riwayat Tiket.`,
      ticketId: ticketId,
      referenceCode: updated?.referenceCode,
      targetRole: 'EMPLOYEE',
      targetNik: updated?.submitterNik || currentUser.nik,
      targetSubmitterName: updated?.submitterName || currentUser.name,
      actionTarget: {
        role: 'EMPLOYEE',
        screen: 'ticket_history',
      },
    });

    // Trigger Notifikasi 4C ke IT Manager: Ringkasan penyelesaian kasus
    addNotification({
      type: 'TICKET_CLOSED_HISTORY',
      title: `Tiket #${updated?.referenceCode || ticketId} Ditutup Klien (${rating}★)`,
      message: `Tiket #${updated?.referenceCode || ticketId} telah divalidasi oleh pemohon (${currentUser.name}) dengan skor kepuasan ${rating}/5 bintang. Kasus resmi ditutup dan diarsipkan.`,
      ticketId: ticketId,
      referenceCode: updated?.referenceCode,
      targetRole: 'IT_MANAGER',
      actionTarget: {
        role: 'IT_MANAGER',
        screen: 'verification',
      },
    });

    // Otomatis arahkan tampilan karyawan ke Riwayat Tiket
    if (role === 'EMPLOYEE') {
      setEmployeeTab('ticket_history');
    }
  };

  const handleFinalCloseTicket = (ticketId: string) => {
    const nowTime = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) + ' WIB';
    const nextTickets = tickets.map((t) =>
      t.id === ticketId
        ? {
            ...t,
            status: 'CLOSED' as const,
            isFinalClosed: true,
            statusLabel: 'Ditutup Secara Final',
            closedAt: nowTime,
            logs: [
              ...t.logs,
              {
                time: 'Baru Saja',
                tag: '[FINAL-CLOSED]',
                message: `Tiket resmi ditutup secara final oleh pemohon (${currentUser.name}) pada ${nowTime}. Kasus diarsipkan permanen ke riwayat selesai.`,
                type: 'live' as const,
              },
            ],
          }
        : t
    );
    updateTicketsState(nextTickets);
    const updated = nextTickets.find((t) => t.id === ticketId);
    if (updated && selectedTicket?.id === ticketId) {
      setSelectedTicket(updated);
    }

    // Trigger Notifikasi 4A: Setelah tiket ditutup, staf IT yang terkait diberitahukan tersimpan di riwayat pekerjaan
    addNotification({
      type: 'TICKET_CLOSED_HISTORY',
      title: 'Tiket Selesai & Tersimpan di Riwayat',
      message: `Tiket #${updated?.referenceCode || ticketId} ("${updated?.title || 'Kasus IT'}") telah divalidasi oleh karyawan dan resmi ditutup. Seluruh data & log pengerjaan tersimpan aman di Riwayat Selesai / Closed Vault.`,
      ticketId: ticketId,
      referenceCode: updated?.referenceCode,
      targetRole: 'TECHNICIAN',
      actionTarget: {
        role: 'TECHNICIAN',
        screen: 'resolved_history',
      },
    });

    // Trigger Notifikasi 4B ke Karyawan: Konfirmasi tiket ditutup
    addNotification({
      type: 'TICKET_CLOSED_HISTORY',
      title: 'Tiket Selesai Ditutup & Diarsipkan',
      message: `Tiket #${updated?.referenceCode || ticketId} telah resmi ditutup dan diarsipkan di Riwayat Tiket.`,
      ticketId: ticketId,
      referenceCode: updated?.referenceCode,
      targetRole: 'EMPLOYEE',
      targetNik: updated?.submitterNik || currentUser.nik,
      targetSubmitterName: updated?.submitterName || currentUser.name,
      actionTarget: {
        role: 'EMPLOYEE',
        screen: 'ticket_history',
      },
    });
  };

  const handleAddManualStep = (ticketId: string, newStep: WorkflowStep) => {
    const nextTickets = tickets.map((t) => {
      if (t.id === ticketId) {
        const curSteps = t.workflowSteps && t.workflowSteps.length > 0 ? t.workflowSteps : getTicketWorkflow(t);
        const updatedSteps = [...curSteps, newStep];
        return {
          ...t,
          workflowSteps: updatedSteps,
          logs: [
            ...t.logs,
            {
              time: 'Baru Saja',
              tag: '[MANUAL-STEP]',
              message: `Teknisi (${currentUser.name}) menambahkan langkah manual: "${newStep.title}".`,
              type: 'tech' as const,
            },
          ],
        };
      }
      return t;
    });
    updateTicketsState(nextTickets);
    const updated = nextTickets.find((t) => t.id === ticketId);
    if (updated && selectedTicket?.id === ticketId) {
      setSelectedTicket(updated);
    }
  };

  const handleStepJustification = (ticketId: string, stepNumber: number, justification: string) => {
    const nextTickets = tickets.map((t) => {
      if (t.id === ticketId) {
        const curSteps = t.workflowSteps && t.workflowSteps.length > 0 ? t.workflowSteps : getTicketWorkflow(t);
        const updatedSteps = curSteps.map((s) =>
          s.stepNumber === stepNumber
            ? { ...s, justification, status: 'COMPLETED' as const, timestamp: 'Baru Saja' }
            : s
        );
        const completedCount = updatedSteps.filter((s) => s.status === 'COMPLETED').length;
        const newPercent = Math.min(100, Math.round((completedCount / updatedSteps.length) * 100));

        return {
          ...t,
          workflowSteps: updatedSteps,
          progressPercent: newPercent,
          logs: [
            ...t.logs,
            {
              time: 'Baru Saja',
              tag: '[JUSTIFICATION]',
              message: `Langkah 0${stepNumber} diselesaikan dengan justifikasi teknisi: "${justification}".`,
              type: 'tech' as const,
            },
          ],
        };
      }
      return t;
    });
    updateTicketsState(nextTickets);
    const updated = nextTickets.find((t) => t.id === ticketId);
    if (updated && selectedTicket?.id === ticketId) {
      setSelectedTicket(updated);
    }
  };

  const handleEscalateTicket = (ticketId: string, specialist: string, reason: string) => {
    const nextTickets = tickets.map((t) =>
      t.id === ticketId
        ? {
            ...t,
            escalatedTo: specialist,
            escalationReason: reason,
            technicianRole: `Dieskalasikan ke ${specialist}`,
            logs: [
              ...t.logs,
              {
                time: 'Baru Saja',
                tag: '[ESCALATED]',
                message: `Tiket dieskalasikan ke spesialis ${specialist}. Alasan: "${reason}".`,
                type: 'tech' as const,
              },
            ],
          }
        : t
    );
    updateTicketsState(nextTickets);
    const updated = nextTickets.find((t) => t.id === ticketId);
    if (updated && selectedTicket?.id === ticketId) {
      setSelectedTicket(updated);
    }
  };

  const handleTakeoverTicket = (
    ticketId: string,
    newTechnician: { name: string; role: string; avatar: string; nik: string },
    reason: string
  ) => {
    const nextTickets = tickets.map((t) => {
      if (t.id === ticketId) {
        return {
          ...t,
          technicianName: newTechnician.name,
          technicianRole: newTechnician.role,
          technicianAvatar: newTechnician.avatar,
          logs: [
            ...t.logs,
            {
              time: 'Baru Saja',
              tag: '[TAKEOVER]',
              message: `Pekerjaan tiket dialihkan (Takeover) kepada ${newTechnician.name} (${newTechnician.role}) dari PIC sebelumnya (${t.technicianName}). Catatan serah terima tugas: "${reason}".`,
              type: 'tech' as const,
            },
          ],
        };
      }
      return t;
    });
    updateTicketsState(nextTickets);
    const updated = nextTickets.find((t) => t.id === ticketId);
    if (updated && selectedTicket?.id === ticketId) {
      setSelectedTicket(updated);
    }
  };

  const handleReopenTicket = (ticketId: string, reason: string = '') => {
    const nextTickets = tickets.map((t) =>
      t.id === ticketId
        ? {
            ...t,
            status: 'IN_PROGRESS' as const,
            statusLabel: 'Pengerjaan Ulang (Reopened)',
            progressPercent: 50,
            verificationTier2Approved: false,
            logs: [
              ...t.logs,
              {
                time: 'Baru Saja',
                tag: '[REOPENED]',
                message: `Klien (${currentUser.name}) membuka kembali tiket: "${reason || 'Kendala masih berulang.'}". Dikembalikan ke antrean aktif teknisi.`,
                type: 'live' as const,
              },
            ],
          }
        : t
    );
    updateTicketsState(nextTickets);
    const updated = nextTickets.find((t) => t.id === ticketId);
    if (updated && selectedTicket?.id === ticketId) {
      setSelectedTicket(updated);
    }
  };

  const handleDeleteTicket = (ticketId: string, reason: string = 'Tiket duplikat dihapus oleh staf IT') => {
    const target = tickets.find((t) => t.id === ticketId);
    const refCode = target?.referenceCode || ticketId;
    const nextTickets = tickets.filter((t) => t.id !== ticketId);
    updateTicketsState(nextTickets);

    if (selectedTicket?.id === ticketId) {
      const remainingOnDesk = nextTickets.find((t) => t.status === 'ON_DESK');
      setSelectedTicket(remainingOnDesk || (nextTickets.length > 0 ? nextTickets[0] : null));
    }

    addNotification({
      type: 'ON_DESK_NEW',
      title: 'Tiket Duplikat Berhasil Dihapus',
      message: `Tiket #${refCode} (${target?.title || 'Kasus'}) telah dihapus dari antrean On-Desk oleh staf IT (${currentUser.name}). Alasan: "${reason}".`,
      targetRole: 'TECHNICIAN',
      actionTarget: {
        role: 'TECHNICIAN',
        screen: 'on_desk',
      },
    });
  };

  // Helper for matching employee tickets (Koleksi tiket milik karyawan pelapor yang sedang aktif login)
  const isEmployeeTicket = (t: Ticket) => {
    if (!currentUser) return false;

    // 1. Cocokkan NIK karyawan (tahan variasi spasi / karakter non-alphanumeric)
    const currentNikClean = (currentUser.nik || '').replace(/[^a-zA-Z0-9]/g, '').toLowerCase();
    const submitterNikClean = (t.submitterNik || '').replace(/[^a-zA-Z0-9]/g, '').toLowerCase();
    const matchNik = Boolean(currentNikClean && submitterNikClean && currentNikClean === submitterNikClean);

    // 2. Cocokkan Email resmi korporat
    const currentEmail = (currentUser.email || '').trim().toLowerCase();
    const submitterEmail = (t.submitterEmail || '').trim().toLowerCase();
    const matchEmail = Boolean(
      currentEmail &&
        submitterEmail &&
        (currentEmail === submitterEmail ||
          (currentEmail.includes('@') &&
            submitterEmail.includes('@') &&
            currentEmail.split('@')[0] === submitterEmail.split('@')[0]))
    );

    // 3. Cocokkan Nama lengkap karyawan (termasuk kecocokan substring/nama panggilan)
    const currentName = (currentUser.name || '').trim().toLowerCase();
    const submitterName = (t.submitterName || '').trim().toLowerCase();
    const matchName = Boolean(
      currentName &&
        submitterName &&
        (currentName === submitterName ||
          currentName.includes(submitterName) ||
          submitterName.includes(currentName))
    );

    // Jika salah satu dari NIK, Email, atau Nama cocok, maka tiket ini milik karyawan aktif
    return matchNik || matchEmail || matchName;
  };

  // Koleksi tiket khusus milik karyawan yang sedang aktif login
  const myEmployeeTickets = tickets.filter(isEmployeeTicket);

  // Counts for Sidebars (fully reactive and synchronised with canvas tabs)
  const employeeOnDeskCount = myEmployeeTickets.filter((t) => t.status === 'ON_DESK').length;
  const employeeInProgressCount = myEmployeeTickets.filter((t) => t.status === 'IN_PROGRESS').length;
  const employeeResolvedCount = myEmployeeTickets.filter((t) => t.status === 'UNDER_VERIFICATION' && !t.isFinalClosed).length;
  const employeeHistoryCount = myEmployeeTickets.filter((t) => (t.status === 'RESOLVED' || t.status === 'CLOSED' || t.isFinalClosed)).length;

  const employeeCounts = {
    totalMyTickets: employeeOnDeskCount + employeeInProgressCount + employeeResolvedCount,
    onDesk: employeeOnDeskCount,
    inProgress: employeeInProgressCount,
    resolved: employeeResolvedCount,
    history: employeeHistoryCount,
  };

  // Live counts untuk Direktori Karyawan, Inventaris Kantor, dan Aset Digital
  const [liveEmployeeCount, setLiveEmployeeCount] = useState<number>(() => {
    try {
      return getStoredEmployees().length;
    } catch (e) {}
    return 208;
  });

  const [liveInventoryCount, setLiveInventoryCount] = useState<number>(() => {
    try {
      return getStoredOfficeAssets().length;
    } catch (e) {}
    return 0;
  });

  const [liveDigitalAssetsCount, setLiveDigitalAssetsCount] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('bantu_teman_digital_assets_vault_v3');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed.length;
      }
    } catch (e) {}
    return 0;
  });

  useEffect(() => {
    const handleUpdate = () => {
      try {
        setLiveEmployeeCount(getStoredEmployees().length);
      } catch (e) {
        setLiveEmployeeCount(0);
      }
      try {
        setLiveInventoryCount(getStoredOfficeAssets().length);
      } catch (e) {
        setLiveInventoryCount(0);
      }
      try {
        const saved = localStorage.getItem('bantu_teman_digital_assets_vault_v3');
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed)) setLiveDigitalAssetsCount(parsed.length);
          else setLiveDigitalAssetsCount(0);
        } else {
          setLiveDigitalAssetsCount(0);
        }
      } catch (e) {
        setLiveDigitalAssetsCount(0);
      }
    };

    window.addEventListener('itsm_employees_updated', handleUpdate);
    window.addEventListener('itsm_assets_updated', handleUpdate);
    window.addEventListener('itsm_digital_assets_updated', handleUpdate);
    window.addEventListener('storage', handleUpdate);

    // Direktori karyawan hanya diambil dari Firestore setelah login Google.
    const unsubscribeFirestoreEmployees = needsGoogleLogin
      ? () => {}
      : subscribeToEmployees((remoteList) => {
          if (Array.isArray(remoteList) && remoteList.length > 0) {
            setLiveEmployeeCount(remoteList.length);
            if (remoteList.length >= 200) {
              try {
                localStorage.setItem('bantu_teman_employee_database_v20', JSON.stringify(remoteList));
              } catch (_) {}
            }
          }
        });

    return () => {
      window.removeEventListener('itsm_employees_updated', handleUpdate);
      window.removeEventListener('itsm_assets_updated', handleUpdate);
      window.removeEventListener('itsm_digital_assets_updated', handleUpdate);
      window.removeEventListener('storage', handleUpdate);
      unsubscribeFirestoreEmployees();
    };
  }, [needsGoogleLogin]);

  const isTicketClosed = (t: Ticket) => t.status === 'CLOSED' || t.status === 'RESOLVED' || Boolean(t.isFinalClosed);
  const activeQueueTickets = tickets.filter((t) => !isTicketClosed(t));
  const resolvedHistoryTickets = tickets.filter((t) => isTicketClosed(t));

  const technicianCounts = {
    queue: activeQueueTickets.length,
    onDesk: activeQueueTickets.filter((t) => t.status === 'ON_DESK').length,
    inProgress: activeQueueTickets.filter((t) => t.status === 'IN_PROGRESS').length,
    verification: activeQueueTickets.filter((t) => t.status === 'UNDER_VERIFICATION').length,
    resolvedHistory: resolvedHistoryTickets.length,
  };

  const managerCounts = {
    queue: activeQueueTickets.length,
    onDesk: activeQueueTickets.filter((t) => t.status === 'ON_DESK').length,
    inProgress: activeQueueTickets.filter((t) => t.status === 'IN_PROGRESS').length,
    verification: activeQueueTickets.filter((t) => t.status === 'UNDER_VERIFICATION' && !t.verificationTier1Approved).length,
    resolvedHistory: resolvedHistoryTickets.length,
    employeeCount: liveEmployeeCount,
    digitalAssetsCount: liveDigitalAssetsCount,
    inventoryCount: liveInventoryCount,
  };

  // Versi online: tunggu Firebase memastikan status login sebelum menampilkan portal mana pun.
  if (!authResolved) {
    return (
      <div className="min-h-screen bg-[#0b1326] text-[#89929b] flex items-center justify-center gap-2 font-body text-xs">
        <span className="material-symbols-outlined text-[20px] text-[#93ccff] animate-spin">progress_activity</span>
        <span>Memeriksa sesi login…</span>
      </div>
    );
  }

  // Versi online: sudah login tetapi peran resmi belum terbaca, atau portal yang diminta bukan haknya.
  // Jangan tampilkan portal apa pun sampai pemeriksaan selesai.
  if (
    isFirebaseConfigured &&
    authEmail &&
    role !== 'GATE_LOGIN' &&
    !(portalRole && canOpenPortal(portalRole, role))
  ) {
    return (
      <div className="min-h-screen bg-[#0b1326] text-[#89929b] flex items-center justify-center gap-2 font-body text-xs">
        <span className="material-symbols-outlined text-[20px] text-[#93ccff] animate-spin">progress_activity</span>
        <span>Memeriksa hak akses…</span>
      </div>
    );
  }

  // Mode pelacakan tiket. Versi online wajib login Google dulu (ditangani blok login di bawah).
  if (publicTrackingCode !== null && !needsGoogleLogin) {
    return (
      <PublicTicketTrackingView
        initialCode={publicTrackingCode}
        tickets={tickets}
        onNavigateToUserPortal={() => {
          setPublicTrackingCode(null);
          const isAuth = !!sessionStorage.getItem('itsm_session_start_time');
          if (isAuth) {
            setRole('EMPLOYEE');
            setEmployeeTab('create_ticket');
            window.history.pushState({ role: 'EMPLOYEE' }, '', '/user');
          } else {
            setRole('GATE_LOGIN');
            window.history.pushState({ role: 'GATE_LOGIN' }, '', '/login');
          }
        }}
        onNavigateToLogin={() => {
          setPublicTrackingCode(null);
          setRole('GATE_LOGIN');
          window.history.pushState({ role: 'GATE_LOGIN' }, '', '/login');
        }}
      />
    );
  }

  // If in Gate Login mode (atau versi online tanpa login Google yang aktif)
  if (role === 'GATE_LOGIN' || needsGoogleLogin) {
    return (
      <>
        <LoginGateway
          notice={
            publicTrackingCode !== null
              ? 'Masuk dengan akun Google organisasi untuk melacak tiket.'
              : undefined
          }
          onLoginSuccess={(selectedRole, profile) => {
            sessionStorage.setItem('itsm_session_start_time', Date.now().toString());
            setSessionRemainingSeconds(SESSION_DURATION_SECONDS);
            setIsSessionExpiredModalOpen(false);
            if (isFirebaseConfigured) setPortalRole(selectedRole);
            setRole(selectedRole);
            setCurrentUser(profile);
            if (tickets.length > 0 && !selectedTicket) {
              setSelectedTicket(tickets[0]);
            }
            if (selectedRole === 'EMPLOYEE') {
              setEmployeeTab('create_ticket');
            } else if (selectedRole === 'IT_MANAGER') {
              setManagerMenu('verification');
            } else if (selectedRole === 'GENERAL_AFFAIRS') {
              setGaMenu('office_inventory');
            } else {
              // Next flow untuk Workspace Teknisi adalah : Frame Antrean Tiket (Note 3)
              setTechnicianMenu('queue');
            }
          }}
        />

        {/* Modal Sesi Berakhir (30 Menit Proteksi Overload Server) */}
        {isSessionExpiredModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
            <div className="max-w-md w-full bg-[#131b2e] border-2 border-[#ffb4ab]/80 rounded-2xl p-6 shadow-2xl space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-[#93000a]/30 border border-[#ffb4ab]/60 flex items-center justify-center text-[#ffb4ab] shrink-0">
                  <span className="material-symbols-outlined text-2xl">timer_off</span>
                </div>
                <div>
                  <h3 className="font-headline font-bold text-base text-[#dae2fd]">
                    Batas Sesi 30 Menit Tercapai
                  </h3>
                  <span className="text-[11px] font-code text-[#ffb4ab] font-semibold">
                    Mencegah Server Overload • Auto-Save Aktif
                  </span>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-[#060e20] border border-[#3f4850]/50 text-xs text-[#bfc7d2] leading-relaxed space-y-2">
                <p>
                  Untuk menjaga stabilitas performa sistem dan <strong className="text-[#dae2fd]">menghindari server overload</strong>, masing-masing user dibatasi waktu sesi maksimal <strong className="text-[#ffe082]">30 menit</strong> per sekali login.
                </p>
                <div className="flex items-start gap-2.5 text-[#68dba9] bg-[#25a475]/15 p-2.5 rounded-lg border border-[#68dba9]/40">
                  <span className="material-symbols-outlined text-[18px] shrink-0 mt-0.5">verified_user</span>
                  <p className="text-[11px] leading-relaxed">
                    <strong>Draft Form Tersimpan Aman:</strong> Seluruh isian field formulir (seperti Tiket Baru) telah disimpan otomatis setiap interval 1 menit dan saat sesi berakhir. Data Anda akan langsung dipulihkan saat masuk kembali.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsSessionExpiredModalOpen(false)}
                className="w-full py-2.5 px-4 rounded-xl bg-[#93ccff] text-[#003351] hover:bg-[#3198dc] hover:text-white font-headline text-xs font-bold flex items-center justify-center gap-2 shadow-lg transition-all cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">login</span>
                <span>Masuk Kembali ke Sistem</span>
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return (
    <div className="h-screen w-full max-w-full overflow-hidden bg-[#0b1326] text-[#dae2fd] flex flex-col font-body selection:bg-[#3198dc] selection:text-[#002c47]">
      {/* 1. Standardized Global Top Header with Real-Time Refresh */}
      <TopHeader
        currentRole={role}
        onOpenSearch={() => setIsSearchOpen(true)}
        onOpenLogout={() => setIsLogoutModalOpen(true)}
        userProfile={currentUser}
        notifications={notifications}
        onSelectNotification={handleSelectNotification}
        onMarkAllAsRead={handleMarkAllNotificationsRead}
        sessionRemainingSeconds={sessionRemainingSeconds}
        isMobileSidebarOpen={isMobileSidebarOpen}
        onToggleMobileSidebar={() => setIsMobileSidebarOpen(!isMobileSidebarOpen)}
        onRefreshData={() => triggerDeepDataRefresh({ notice: 'Menyegarkan seluruh data...' })}
        isRefreshing={isMenuSyncing}
      />

      {/* Top Real-Time Sync Indicator Bar & Floating Toast */}
      {isMenuSyncing && (
        <div className="fixed top-0 left-0 right-0 z-[100] h-1 bg-gradient-to-r from-[#3198dc] via-[#68dba9] to-[#3198dc] animate-pulse shadow-[0_0_12px_rgba(104,219,169,0.8)]" />
      )}
      {syncNotice && (
        <div className="fixed top-14 right-4 z-[90] px-3.5 py-1.5 rounded-xl bg-[#0b1326]/85 border border-[#68dba9]/40 text-[#68dba9] text-xs font-code font-semibold shadow-xl backdrop-blur-md flex items-center gap-2 animate-fadeIn pointer-events-none">
          <span className={`material-symbols-outlined text-[16px] ${isMenuSyncing ? 'animate-spin' : ''}`}>
            {isMenuSyncing ? 'sync' : 'check_circle'}
          </span>
          <span>{syncNotice}</span>
        </div>
      )}

      {/* Floating Push Notification Toast */}
      {activeToast && (
        <aside
          role="status"
          aria-live="polite"
          onClick={() => {
            handleSelectNotification(activeToast);
            setActiveToast(null);
          }}
          className="fixed top-16 sm:top-20 left-3 right-3 sm:left-auto sm:right-4 sm:max-w-sm z-[80] bg-[#131b2e]/85 border-2 border-[#93ccff]/60 rounded-2xl p-3.5 shadow-2xl flex items-start gap-3 cursor-pointer hover:border-[#93ccff] transition-all backdrop-blur-md"
        >
          <div className="w-8 h-8 rounded-xl bg-[#3198dc]/20 text-[#93ccff] flex items-center justify-center shrink-0 border border-[#93ccff]/40">
            <span className="material-symbols-outlined text-[18px]">notifications_active</span>
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-1">
              <span className="text-[10px] font-code text-[#68dba9] font-bold tracking-wider">
                NOTIFIKASI BARU
              </span>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveToast(null);
                }}
                className="text-[#89929b] hover:text-[#dae2fd] p-0.5 rounded transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-sm">close</span>
              </button>
            </div>
            <h5 className="font-headline font-bold text-xs text-[#dae2fd] mt-0.5 truncate">
              {activeToast.title}
            </h5>
            <p className="text-[11px] text-[#89929b] line-clamp-2 mt-0.5">
              {activeToast.message}
            </p>
            <span className="text-[10px] font-code text-[#93ccff] mt-1.5 flex items-center gap-1 font-semibold">
              <span>Buka Sekarang</span>
              <span className="material-symbols-outlined text-[13px]">arrow_forward</span>
            </span>
          </div>
        </aside>
      )}

      {/* 2. Global Logout Overlay Modal */}
      <LogoutOverlayModal
        isOpen={isLogoutModalOpen}
        onClose={() => setIsLogoutModalOpen(false)}
        onLogout={() => {
          setIsLogoutModalOpen(false);
          // Auto-save form draft sebelum keluar sesi
          window.dispatchEvent(new CustomEvent('itsm_force_autosave'));
          sessionStorage.removeItem('itsm_session_start_time');
          sessionStorage.removeItem('itsm_current_user');
          clearCachedOrgData();
          signOutGoogle();
          setPortalRole(null);
          if (isFirebaseConfigured) {
            setTickets([]);
            setSelectedTicket(null);
            setNotifications([]);
          }
          setSessionRemainingSeconds(SESSION_DURATION_SECONDS);
          setRole('GATE_LOGIN');
        }}
        currentRole={role}
        userProfile={currentUser}
      />

      {/* 3. Global Omnibox Search Modal (⌘K) */}
      <GlobalSearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        tickets={tickets}
        currentRole={role}
        onSelectTicket={(t) => {
          setSelectedTicket(t);
          if (role === 'EMPLOYEE') {
            setEmployeeTab('my_tickets');
            setMyTicketSubTab(t.status === 'RESOLVED' ? 'resolved' : t.status === 'ON_DESK' ? 'on_desk' : 'in_progress');
          } else if (role === 'IT_MANAGER') {
            setManagerMenu(
              t.status === 'UNDER_VERIFICATION'
                ? 'verification'
                : t.status === 'IN_PROGRESS'
                ? 'in_progress'
                : (t.status === 'CLOSED' || t.status === 'RESOLVED')
                ? 'resolved_history'
                : 'on_desk'
            );
          } else {
            setTechnicianMenu(
              t.status === 'UNDER_VERIFICATION'
                ? 'verification'
                : t.status === 'IN_PROGRESS'
                ? 'in_progress'
                : (t.status === 'CLOSED' || t.status === 'RESOLVED')
                ? 'resolved_history'
                : 'on_desk'
            );
          }
        }}
        onNavigateScreen={(screenId) => {
          if (screenId === 'dashboard') {
            setRole('EMPLOYEE');
            setEmployeeTab('create_ticket');
          } else if (screenId === 'create_ticket') {
            if (role === 'GENERAL_AFFAIRS') {
              setGaMenu('create_ticket');
            } else {
              setRole('EMPLOYEE');
              setEmployeeTab('create_ticket');
            }
          } else if (screenId === 'my_tickets_progress') {
            setRole('EMPLOYEE');
            setEmployeeTab('my_tickets');
            setMyTicketSubTab('in_progress');
          } else if (screenId === 'my_tickets_done') {
            setRole('EMPLOYEE');
            setEmployeeTab('my_tickets');
            setMyTicketSubTab('resolved');
          } else if (screenId === 'ticket_history') {
            setRole('EMPLOYEE');
            setEmployeeTab('ticket_history');
          } else if (screenId === 'tech_create_ticket') {
            setRole('TECHNICIAN');
            setTechnicianMenu('create_ticket');
          } else if (screenId === 'tech_queue') {
            setRole('TECHNICIAN');
            setTechnicianMenu('queue');
          } else if (screenId === 'tech_desk') {
            setRole('TECHNICIAN');
            setTechnicianMenu('on_desk');
          } else if (screenId === 'tech_execution') {
            setRole('TECHNICIAN');
            setTechnicianMenu('in_progress');
          } else if (screenId === 'tech_verification') {
            setRole('TECHNICIAN');
            setTechnicianMenu('verification');
          } else if (screenId === 'tech_resolved') {
            setRole('TECHNICIAN');
            setTechnicianMenu('resolved_history');
          } else if (screenId === 'mgr_verification') {
            setRole('IT_MANAGER');
            setManagerMenu('verification');
          } else if (screenId === 'mgr_employee_db' || screenId === 'ga_employee_db') {
            if (role === 'GENERAL_AFFAIRS') {
              setGaMenu('employee_db');
            } else {
              setRole('IT_MANAGER');
              setManagerMenu('employee_db');
            }
          } else if (screenId === 'mgr_digital_assets' || screenId === 'ga_digital_assets') {
            if (role === 'GENERAL_AFFAIRS') {
              setGaMenu('digital_assets');
            } else {
              setRole('IT_MANAGER');
              setManagerMenu('digital_assets');
            }
          } else if (screenId === 'ga_office_inventory') {
            if (role === 'GENERAL_AFFAIRS') {
              setGaMenu('office_inventory');
            } else {
              setRole('IT_MANAGER');
              setManagerMenu('office_inventory');
            }
          } else if (screenId === 'mgr_office_inventory') {
            if (role === 'GENERAL_AFFAIRS') {
              setGaMenu('office_inventory');
            } else {
              setRole('IT_MANAGER');
              setManagerMenu('office_inventory');
            }
          } else if (screenId === 'mgr_ecosystem_status') {
            setRole('IT_MANAGER');
            setManagerMenu('ecosystem_status');
          } else if (['ai_diagnostic', 'service_catalog', 'automation_scripts', 'sla_monitor', 'audit_logs', 'office_inventory'].includes(screenId)) {
            if (role === 'IT_MANAGER') {
              setManagerMenu(screenId);
            } else {
              setRole('TECHNICIAN');
              setTechnicianMenu(screenId);
            }
          }
        }}
      />

      {/* 3. Main Workspace Split (Sidebar + Canvas) */}
      <div className="flex flex-1 min-h-0 w-full max-w-full min-w-0 overflow-hidden relative">
        {/* Mobile Sidebar Overlay dengan Backdrop Blur */}
        {isMobileSidebarOpen && (
          <div
            className="fixed inset-0 z-40 bg-black/60 backdrop-blur-md lg:hidden cursor-pointer animate-fadeIn"
            onClick={() => setIsMobileSidebarOpen(false)}
            aria-label="Tutup navigasi"
          />
        )}

        {/* Floating Action Pill Menu Navigasi di Layar Mobile (Hanya untuk Admin / Teknisi / GA) */}
        {role !== 'EMPLOYEE' && (
          <button
            type="button"
            onClick={() => setIsMobileSidebarOpen(true)}
            className="lg:hidden fixed bottom-3 left-3 z-30 flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-[#17223b]/85 border border-[#3198dc]/50 text-[#93ccff] shadow-lg text-[10px] font-semibold backdrop-blur-md active:scale-95 transition-all hover:bg-[#202d4d] cursor-pointer"
            aria-label="Buka Menu Navigasi"
          >
            <span className="material-symbols-outlined text-[15px]">menu</span>
            <span>Menu Navigasi</span>
          </button>
        )}

        {/* ================= PORTAL KARYAWAN ================= */}
        {/* Sesuai Arahan Manajemen: Tanpa Sidebar & Langsung ke Form Tiket Baru */}
        {role === 'EMPLOYEE' && (
          <main key={`${employeeTab}-${menuRefreshTimestamp}`} className="w-full flex-1 min-w-0 h-full overflow-y-auto bg-[#0b1326] p-3 sm:p-5 lg:p-8">
            <div className="max-w-5xl mx-auto">
              {employeeTab === 'ticket_created_success' && lastCreatedTicket ? (
                <TicketCreatedSuccess
                  ticketData={lastCreatedTicket}
                  onCreateAnother={() => handleSelectEmployeeTab('create_ticket')}
                  onOpenTracking={(refCode) => {
                    const cleanCode = refCode.replace(/#/g, '');
                    const targetPath = `/track/${cleanCode}`;
                    window.history.pushState({ trackingCode: cleanCode }, '', targetPath);
                    setPublicTrackingCode(cleanCode);
                  }}
                />
              ) : (
                <CreateTicketForm
                  currentUser={currentUser}
                  existingTickets={tickets}
                  onSubmitSuccess={handleTicketCreated}
                  onCancel={() => {
                    window.dispatchEvent(new CustomEvent('itsm_reset_ticket_form'));
                  }}
                />
              )}
            </div>
          </main>
        )}

        {/* ================= WORKSPACE TEKNISI ================= */}
        {role === 'TECHNICIAN' && (
          <>
            <TechnicianSidebar
              currentMenu={technicianMenu}
              onSelectMenu={handleSelectTechnicianMenu}
              onTriggerDiagnostic={() => handleSelectTechnicianMenu('ai_diagnostic')}
              onOpenDeviceSpecs={() => handleOpenGlobalSpecs()}
              counts={technicianCounts}
              onClearDemoTickets={handleClearDatabaseToEmpty}
              isMobileOpen={isMobileSidebarOpen}
              onCloseMobile={() => setIsMobileSidebarOpen(false)}
              onOpenLogout={() => setIsLogoutModalOpen(true)}
            />

            <div className="flex-1 min-w-0 h-full flex flex-col overflow-hidden">
              <ReviewerStageBar
                currentTicket={selectedTicket || (tickets.length > 0 ? tickets[0] : null)}
                ticketCount={tickets.length}
                currentRole={role}
                onSwitchRole={handleSwitchRole}
                onClearDatabase={handleClearDatabaseToEmpty}
                onOpenCreateTicket={() => handleSelectTechnicianMenu('create_ticket')}
              />

              <main key={`${technicianMenu}-${menuRefreshTimestamp}`} className="flex-1 min-w-0 h-full overflow-y-auto bg-[#0b1326] p-2.5 sm:p-4 lg:p-5">
                {/* Alur Penanganan: Input Tiket Baru untuk Workspace Teknisi (Otomatis Masuk Dalam Pengerjaan & Auto PIC) */}
                {technicianMenu === 'create_ticket' && (
                  <CreateTicketForm
                    existingTickets={tickets}
                    isTechnicianEmergencyMode={true}
                    technicianUser={currentUser}
                    onSubmitSuccess={handleTechnicianEmergencyTicketCreated}
                    onCancel={() => handleSelectTechnicianMenu('in_progress')}
                  />
                )}

                {/* Alur Penanganan: On Desk & Planner (SCREEN_5) */}
                {technicianMenu === 'on_desk' && (
                  <TechnicianOnDeskPlanner
                    ticket={selectedTicket}
                    availableTickets={tickets}
                    onSelectTicket={(t) => setSelectedTicket(t)}
                    onApproveWorkflow={handleApproveWorkflow}
                    onRejectWorkflow={() => alert('Permintaan klarifikasi dikirimkan ke pemohon.')}
                    onRequestClarification={handleRequestClarification}
                    onDeleteTicket={handleDeleteTicket}
                  />
                )}

                {/* Alur Penanganan: Dalam Pengerjaan & Detail Eksekusi (SCREEN_4) */}
                {technicianMenu === 'in_progress' && (
                  <TechnicianExecutionView
                    ticket={selectedTicket}
                    availableTickets={tickets}
                    onSelectTicket={(t) => setSelectedTicket(t)}
                    onCompleteAndSendToVerification={handleCompleteAndSendToVerification}
                    onAddManualStep={handleAddManualStep}
                    onStepJustification={handleStepJustification}
                    onEscalateTicket={handleEscalateTicket}
                    onTakeoverTicket={handleTakeoverTicket}
                  />
                )}

                {/* Alur Penanganan: Verifikasi 2-Tahap & Galeri Bukti (SCREEN_2) */}
                {technicianMenu === 'verification' && (
                  <TechnicianVerificationView
                    ticket={selectedTicket}
                    availableTickets={tickets}
                    onSelectTicket={(t) => setSelectedTicket(t)}
                    onSendReminderToClient={() => {
                      // notification sent
                    }}
                    onReturnToQueue={() => {
                      setTechnicianMenu('queue');
                    }}
                    onApproveITManager={handleApproveITManager}
                    onApproveClientVerification={(ticketId) => handleResolveTicket(ticketId, 5, 'Diverifikasi langsung melalui simulasi portal klien')}
                    onFinalCloseTicket={handleFinalCloseTicket}
                  />
                )}

                {/* Alur Penanganan: Dashboard Teknisi (Incident Ops & Telemetry) */}
                {technicianMenu === 'queue' && (
                  <TechnicianDashboard
                    tickets={tickets}
                    onClearDemoTickets={handleClearDatabaseToEmpty}
                    onSelectTicket={(t) => {
                      setSelectedTicket(t);
                      setTechnicianMenu(
                        t.status === 'UNDER_VERIFICATION'
                          ? 'verification'
                          : t.status === 'IN_PROGRESS'
                          ? 'in_progress'
                          : (t.status === 'CLOSED' || t.status === 'RESOLVED')
                          ? 'resolved_history'
                          : 'on_desk'
                      );
                    }}
                    onOpenCreateTicket={() => {
                      setTechnicianMenu('create_ticket');
                    }}
                  />
                )}

                {/* Riwayat Selesai (Dummy Table & Review Modal - Note 5) */}
                {technicianMenu === 'resolved_history' && (
                  <ResolvedHistoryView
                    tickets={tickets}
                    onSelectTicket={(t) => setSelectedTicket(t)}
                  />
                )}

                {/* Peralatan: Diagnostik AI (SCREEN_10) */}
                {technicianMenu === 'ai_diagnostic' && (
                  <AIDiagnosticView
                    ticket={selectedTicket}
                    onApplySolution={() => {
                      alert('Solusi otomatis cert-sync diaplikasikan! Status diperbarui.');
                    }}
                  />
                )}

                {/* Peralatan: Katalog Layanan & Penanganan (SCREEN_9) */}
                {technicianMenu === 'service_catalog' && <ServiceCatalogView />}

                {/* Peralatan: Skrip Otomasi (SCREEN_8) */}
                {technicianMenu === 'automation_scripts' && <AutomationScriptsView />}

                {/* Peralatan: Pemantau SLA (SCREEN_7) */}
                {technicianMenu === 'sla_monitor' && <SLAMonitorView tickets={tickets} />}

                {/* Peralatan: Log Audit (SCREEN_6) */}
                {technicianMenu === 'audit_logs' && <AuditLogsView />}

                {/* Peralatan: Database Inventaris Kantor (CMDB IT & General Affairs) */}
                {technicianMenu === 'office_inventory' && <OfficeInventoryDatabaseView currentUserRole="TECHNICIAN" />}
              </main>
            </div>
          </>
        )}

        {/* ================= PORTAL IT OPERATIONS MANAGER ================= */}
        {role === 'IT_MANAGER' && (
          <>
            <ITManagerSidebar
              currentMenu={managerMenu}
              onSelectMenu={handleSelectManagerMenu}
              onTriggerDiagnostic={() => handleSelectManagerMenu('ai_diagnostic')}
              onOpenDeviceSpecs={() => handleOpenGlobalSpecs()}
              counts={managerCounts}
              isMobileOpen={isMobileSidebarOpen}
              onCloseMobile={() => setIsMobileSidebarOpen(false)}
              onOpenLogout={() => setIsLogoutModalOpen(true)}
            />

            <div className="flex-1 min-w-0 h-full flex flex-col overflow-hidden">
              <ReviewerStageBar
                currentTicket={selectedTicket || (tickets.length > 0 ? tickets[0] : null)}
                ticketCount={tickets.length}
                currentRole={role}
                onSwitchRole={handleSwitchRole}
                onClearDatabase={handleClearDatabaseToEmpty}
                onOpenCreateTicket={() => handleSelectManagerMenu('verification')}
              />

              <main key={`${managerMenu}-${menuRefreshTimestamp}`} className="flex-1 min-w-0 h-full overflow-y-auto bg-[#0b1326] p-2.5 sm:p-4 lg:p-5">
                {/* 1. Verifikasi & Approval SOP IT Manager (Fitur Inti: Setujui vs Perlu Perbaikan) */}
                {managerMenu === 'verification' && (
                  <ITManagerVerificationView
                    ticket={selectedTicket}
                    availableTickets={tickets}
                    onSelectTicket={(t) => setSelectedTicket(t)}
                    onApprove={handleApproveITManager}
                    onRequestRevision={handleRevisionITManager}
                    onOpenDeviceSpecs={handleOpenGlobalSpecs}
                  />
                )}

                {/* 2. Database Inventaris Kantor (CMDB IT & General Affairs) */}
                {managerMenu === 'office_inventory' && <OfficeInventoryDatabaseView currentUserRole="IT_MANAGER" />}

                {/* 3. Database Karyawan (Google Admin Sync & Role Mapping) */}
                {managerMenu === 'employee_db' && <EmployeeDatabaseView />}

                {/* 4. Database Aset Digital (Email & Password Vault) */}
                {managerMenu === 'digital_assets' && <DigitalAssetsVaultView />}

                {/* 5. Status Platform Ekosistem Enterprise (Hyperlinked Cards) */}
                {managerMenu === 'ecosystem_status' && <EcosystemStatusView />}

                {/* 5. Operasional Tiket & Pengawasan (Fitur yang serupa dengan Workspace Teknisi) */}
                {managerMenu === 'queue' && (
                  <TechnicianDashboard
                    tickets={tickets}
                    onSelectTicket={(t) => {
                      setSelectedTicket(t);
                      setManagerMenu(
                        t.status === 'UNDER_VERIFICATION'
                          ? 'verification'
                          : t.status === 'IN_PROGRESS'
                          ? 'in_progress'
                          : (t.status === 'CLOSED' || t.status === 'RESOLVED')
                          ? 'resolved_history'
                          : 'on_desk'
                      );
                    }}
                    onOpenCreateTicket={() => setManagerMenu('verification')}
                  />
                )}

                {managerMenu === 'on_desk' && (
                  <TechnicianOnDeskPlanner
                    ticket={selectedTicket}
                    availableTickets={tickets}
                    onSelectTicket={(t) => setSelectedTicket(t)}
                    onApproveWorkflow={handleApproveWorkflow}
                    onRejectWorkflow={() => alert('Permintaan klarifikasi dikirimkan ke pemohon.')}
                    onRequestClarification={handleRequestClarification}
                  />
                )}

                {managerMenu === 'in_progress' && (
                  <TechnicianExecutionView
                    ticket={selectedTicket}
                    availableTickets={tickets}
                    onSelectTicket={(t) => setSelectedTicket(t)}
                    onCompleteAndSendToVerification={handleCompleteAndSendToVerification}
                    onAddManualStep={handleAddManualStep}
                    onStepJustification={handleStepJustification}
                    onEscalateTicket={handleEscalateTicket}
                    onTakeoverTicket={handleTakeoverTicket}
                  />
                )}

                {managerMenu === 'resolved_history' && (
                  <ResolvedHistoryView
                    tickets={tickets}
                    onSelectTicket={(t) => setSelectedTicket(t)}
                  />
                )}

                {/* Peralatan & Analitik */}
                {managerMenu === 'ai_diagnostic' && (
                  <AIDiagnosticView
                    ticket={selectedTicket}
                    onApplySolution={() => {
                      alert('Solusi otomatis cert-sync diaplikasikan! Status diperbarui.');
                    }}
                  />
                )}

                {managerMenu === 'service_catalog' && <ServiceCatalogView />}

                {managerMenu === 'automation_scripts' && <AutomationScriptsView />}

                {managerMenu === 'sla_monitor' && <SLAMonitorView tickets={tickets} />}

                {managerMenu === 'audit_logs' && <AuditLogsView />}
              </main>
            </div>
          </>
        )}

        {/* ================= PORTAL GENERAL AFFAIRS (HUMAN CAPITAL & GENERAL AFFAIRS) ================= */}
        {role === 'GENERAL_AFFAIRS' && (
          <>
            <GeneralAffairsSidebar
              currentMenu={gaMenu}
              onSelectMenu={handleSelectGaMenu}
              inventoryCount={managerCounts.inventoryCount ?? 0}
              employeeCount={managerCounts.employeeCount ?? 0}
              digitalAssetsCount={managerCounts.digitalAssetsCount ?? 0}
              isMobileOpen={isMobileSidebarOpen}
              onCloseMobile={() => setIsMobileSidebarOpen(false)}
              onOpenLogout={() => setIsLogoutModalOpen(true)}
            />

            <div className="flex-1 min-w-0 h-full flex flex-col overflow-hidden">
              <main key={`${gaMenu}-${menuRefreshTimestamp}`} className="flex-1 min-w-0 h-full overflow-y-auto bg-[#0b1326] p-2.5 sm:p-4 lg:p-5">
                {gaMenu === 'office_inventory' && (
                  <OfficeInventoryDatabaseView currentUserRole="GENERAL_AFFAIRS" />
                )}
                {gaMenu === 'employee_db' && (
                  <EmployeeDatabaseView />
                )}
                {gaMenu === 'digital_assets' && (
                  <DigitalAssetsVaultView />
                )}
                {gaMenu === 'create_ticket' && (
                  <div className="max-w-5xl mx-auto">
                    <CreateTicketForm
                      currentUser={currentUser}
                      existingTickets={tickets}
                      onSubmitSuccess={handleTicketCreated}
                      onCancel={() => handleSelectGaMenu('office_inventory')}
                    />
                  </div>
                )}
                {gaMenu === 'ticket_created_success' && lastCreatedTicket && (
                  <div className="max-w-5xl mx-auto">
                    <TicketCreatedSuccess
                      ticketData={lastCreatedTicket}
                      onCreateAnother={() => handleSelectGaMenu('create_ticket')}
                      onOpenTracking={(refCode) => {
                        const cleanCode = refCode.replace(/#/g, '');
                        const targetPath = `/track/${cleanCode}`;
                        window.history.pushState({ trackingCode: cleanCode }, '', targetPath);
                        setPublicTrackingCode(cleanCode);
                      }}
                    />
                  </div>
                )}
              </main>
            </div>
          </>
        )}
      </div>

      {/* 4. Global Hardware Diagnostic Modal */}
      <DeviceSpecificationModal
        isOpen={globalSpecsModalOpen}
        onClose={() => setGlobalSpecsModalOpen(false)}
        initialSpec={globalSpecsData}
        ticketReferenceCode={globalSpecsRefCode}
      />
    </div>
  );
}
