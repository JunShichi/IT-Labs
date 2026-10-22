import React, { useState } from 'react';
import { UserRole, Ticket, TicketPriority, UserProfile, WorkflowStep, DeviceSpecification, AppNotification } from './types/itsm';
import { INITIAL_TICKETS, INITIAL_NOTIFICATIONS, WORKFLOW_STEPS_0855 } from './data/mockData';
import { TopHeader } from './components/common/TopHeader';
import { ReviewerStageBar } from './components/common/ReviewerStageBar';
import { GlobalSearchModal } from './components/common/GlobalSearchModal';
import { LogoutOverlayModal } from './components/common/LogoutOverlayModal';
import { DeviceSpecificationModal } from './components/common/DeviceSpecificationModal';
import { LoginGateway } from './components/auth/LoginGateway';
import { getTicketWorkflow, getTicketRCA } from './utils/workflowEngine';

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
import { OfficeInventoryDatabaseView } from './components/manager/OfficeInventoryDatabaseView';
import { GeneralAffairsSidebar } from './components/manager/GeneralAffairsSidebar';

const STORAGE_KEY = 'bantu_teman_itsm_tickets_clean_v3';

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

export default function App() {
  // Flow awal dimulai dari halaman login (Note 1)
  const [role, setRole] = useState<UserRole>('GATE_LOGIN');
  const [currentUser, setCurrentUser] = useState<UserProfile>({
    name: 'Reza Pratama',
    email: 'technician.reza@kantor.co.id',
    nik: 'TECH-99104',
    role: 'TECHNICIAN',
    division: 'IT Operations Desk',
    avatar: 'RP',
  });
  const [tickets, setTickets] = useState<Ticket[]>(loadInitialTickets);
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(() => {
    const initialList = loadInitialTickets();
    return initialList.length > 0 ? initialList[0] : null;
  });
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);

  // Helper to persist tickets
  const updateTicketsState = (newTickets: Ticket[]) => {
    setTickets(newTickets);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newTickets));
    } catch (e) {
      console.error('Error storing tickets in localStorage', e);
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
    setActiveToast(newNotif);
    setTimeout(() => {
      setActiveToast((cur) => (cur?.id === newNotif.id ? null : cur));
    }, 6000);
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

  // Employee State
  const [employeeTab, setEmployeeTab] = useState<
    'dashboard' | 'create_ticket' | 'ticket_created_success' | 'my_tickets' | 'ticket_history' | 'self_service'
  >('dashboard');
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
  const [technicianMenu, setTechnicianMenu] = useState<string>('queue');

  // IT Manager State: Default next flow adalah Verifikasi & Approval
  const [managerMenu, setManagerMenu] = useState<string>('verification');

  // General Affairs State (Under Human Capital): Default adalah Database Inventaris Kantor
  const [gaMenu, setGaMenu] = useState<string>('office_inventory');

  // Global Hardware Diagnostic Modal State
  const [globalSpecsModalOpen, setGlobalSpecsModalOpen] = useState(false);
  const [globalSpecsData, setGlobalSpecsData] = useState<DeviceSpecification | undefined>(undefined);
  const [globalSpecsRefCode, setGlobalSpecsRefCode] = useState<string | undefined>(undefined);

  const handleOpenGlobalSpecs = (t?: Ticket) => {
    if (t) {
      setGlobalSpecsData(t.deviceSpecs || getDeviceSpecification(t.device, t.assetTag));
      setGlobalSpecsRefCode(t.referenceCode);
    } else {
      setGlobalSpecsData(
        getDeviceSpecification(
          role === 'EMPLOYEE'
            ? 'Laptop ASUS ROG Strix G16 (Windows 11 Enterprise)'
            : 'Laptop ThinkPad T14 (Windows 11 Pro)'
        )
      );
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
      const registered =
        registeredEmployees.find(
          (e) =>
            e.googleStatus !== 'SUSPENDED' &&
            (e.role.toLowerCase().includes('karyawan') || e.nik.startsWith('EMP'))
        ) || registeredEmployees[0];

      setCurrentUser({
        name: registered.name,
        email: registered.email,
        nik: registered.nik,
        role: 'EMPLOYEE',
        division: registered.division,
        avatar: registered.avatar,
      });
      setEmployeeTab('dashboard');
    } else if (newRole === 'TECHNICIAN') {
      const registered =
        registeredEmployees.find(
          (e) =>
            e.googleStatus !== 'SUSPENDED' &&
            (e.role.toLowerCase().includes('teknisi') || e.nik.startsWith('TECH'))
        ) || registeredEmployees[6];

      setCurrentUser({
        name: registered.name,
        email: registered.email,
        nik: registered.nik,
        role: 'TECHNICIAN',
        division: registered.division,
        avatar: registered.avatar,
      });
      setTechnicianMenu('queue');
    } else if (newRole === 'IT_MANAGER') {
      const registered =
        registeredEmployees.find(
          (e) =>
            e.googleStatus !== 'SUSPENDED' &&
            (e.role.toLowerCase().includes('it operations manager') || e.nik.startsWith('ITM'))
        ) || registeredEmployees[10];

      setCurrentUser({
        name: registered.name,
        email: registered.email,
        nik: registered.nik,
        role: 'IT_MANAGER',
        division: registered.division,
        avatar: registered.avatar,
      });
      setManagerMenu('verification');
    } else if (newRole === 'GENERAL_AFFAIRS') {
      const registered =
        registeredEmployees.find(
          (e) =>
            e.googleStatus !== 'SUSPENDED' &&
            (e.role.toLowerCase().includes('general affairs') || e.nik.startsWith('GA'))
        ) || registeredEmployees[1];

      setCurrentUser({
        name: registered.name,
        email: registered.email,
        nik: registered.nik,
        role: 'GENERAL_AFFAIRS',
        division: registered.division,
        avatar: registered.avatar,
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

    // Navigate to create ticket tab in employee
    setRole('EMPLOYEE');
    setCurrentUser({
      name: 'Rian Anggoro',
      email: 'karyawan.rian@kantor.co.id',
      nik: 'EMP-88204',
      role: 'EMPLOYEE',
      division: 'FinOps Department',
      avatar: 'RA',
    });
    setEmployeeTab('create_ticket');

    alert('Database tiket berhasil dikosongkan (0 tiket)! Anda dialihkan ke formulir "Input Tiket Baru" di Portal Karyawan.');
  };

  const handleLoadSampleDatabase = () => {
    updateTicketsState(INITIAL_TICKETS);
    setSelectedTicket(INITIAL_TICKETS[0]);
    alert('Data sampel demo (#TKT-2023-0855) berhasil dimuat kembali ke antrean.');
  };

  const handleResetSingleTicket = () => {
    handleClearDatabaseToEmpty();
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
      submitterName: currentUser.name || 'Rian Anggoro',
      submitterDivision: currentUser.division || 'FinOps (EMP-88204)',
      submitterNik: currentUser.nik || 'EMP-88204',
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
      location: `${currentUser.division || 'FinOps'} Workstation`,
      benchStation: 'Lab NOC Triage Meja #01',
      aiConfidence: '96.5%',
      logs: [
        { time: 'Baru Saja', tag: '[SUBMIT]', message: `Tiket baru didaftarkan via Portal Karyawan oleh ${currentUser.name || 'Rian Anggoro'}.`, type: 'system' as const },
        { time: 'Baru Saja', tag: '[AI-TRIAGE]', message: `AI Analyzer mendeteksi kendala ${data.category}. Otomatis masuk antrean On-Desk Workspace Teknisi.`, type: 'ai' as const },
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
    const generatedSpecs = getDeviceSpecification(data.device, data.assetTag);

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
    setEmployeeTab('ticket_created_success');

    // Trigger Notifikasi 1: Staf IT mendapatkan pemberitahuan tiket on desk untuk meninjau permasalahan tiket baru karyawan
    addNotification({
      type: 'ON_DESK_NEW',
      title: 'Tiket Baru di Meja On-Desk',
      message: `Tiket #${data.referenceCode} ("${data.title}") diajukan oleh ${currentUser.name || 'Rian Anggoro'} (${currentUser.division || 'FinOps'}). Menunggu peninjauan teknis di On-Desk Planner.`,
      ticketId: newTicket.id,
      referenceCode: data.referenceCode,
      targetRole: 'TECHNICIAN',
      actionTarget: {
        role: 'TECHNICIAN',
        screen: 'on_desk',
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

    const submitterName = data.reporterName || 'Rian Anggoro';
    const submitterDivision = data.reporterDivision || 'FinOps (EMP-88204)';
    const submitterNik = data.reporterNik || 'EMP-88204';

    const assignedTech = data.assignedTechnician || {
      name: currentUser.name || 'Reza Pratama',
      role: 'Staf IT Specialist',
      avatar: currentUser.avatar || 'RP',
      nik: 'TECH-99104',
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
    const generatedSpecs = getDeviceSpecification(data.device, data.assetTag);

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
            technicianName: currentUser.name || 'Reza Pratama',
            technicianRole: 'Tech L2 • Assigned Specialist',
            technicianAvatar: currentUser.avatar || 'RP',
            workflowSteps: target.workflowSteps || t.workflowSteps,
            rcaAnalysis: target.rcaAnalysis || t.rcaAnalysis,
            logs: [
              ...t.logs,
              { time: 'Baru Saja', tag: '[DISPATCH]', message: `Workflow disetujui oleh teknisi ${currentUser.name || 'Reza Pratama'}. Pengerjaan investigasi teknis dimulai.`, type: 'tech' as const },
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
      message: `Tiket #${target.referenceCode} telah diambil oleh ${currentUser.name || 'Reza Pratama'} dan kini berstatus Dalam Pengerjaan. Anda dapat langsung melacak progres pengerjaan di Tiket Saya > Dalam Pengerjaan.`,
      ticketId: target.id,
      referenceCode: target.referenceCode,
      targetRole: 'EMPLOYEE',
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
              technicianName: currentUser.name || 'Reza Pratama',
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
      // Trigger Notifikasi 3A: Pengerjaan tuntas, staf karyawan mendapatkan pemberitahuan verifikasi IT Manager
      addNotification({
        type: 'MANAGER_REVIEW',
        title: 'Verifikasi Tier-1: Review IT Manager',
        message: `Seluruh checklist & to-do list pengerjaan tiket #${selectedTicket.referenceCode} telah diselesaikan oleh ${selectedTicket.technicianName}. Saat ini sedang dalam tahap verifikasi kepatuhan SOP oleh IT Operations Manager.`,
        ticketId: selectedTicket.id,
        referenceCode: selectedTicket.referenceCode,
        targetRole: 'EMPLOYEE',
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
                message: 'IT Operations Manager (Bpk. Hendra Gunawan) menyetujui seluruh kepatuhan SOP pengerjaan tiket.',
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

    // Trigger Notifikasi 3B: IT Manager menyetujui, staf karyawan mendapatkan notifikasi validasi pekerjaan staf IT di portal karyawan
    addNotification({
      type: 'CLIENT_VALIDATION',
      title: 'IT Manager Setuju • Validasi Hasil Pekerjaan',
      message: `IT Operations Manager telah menyetujui hasil perbaikan tiket #${updated?.referenceCode || ticketId}. Silakan lakukan peninjauan dan validasi konfirmasi penyelesaian pekerjaan di Portal Karyawan.`,
      ticketId: ticketId,
      referenceCode: updated?.referenceCode,
      targetRole: 'EMPLOYEE',
      actionTarget: {
        role: 'EMPLOYEE',
        screen: 'my_tickets',
        subTab: 'resolved',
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
              message: `IT Operations Manager (Bpk. Hendra Gunawan) meminta perbaikan (Revisi #${newRevCount}): "${revisionNotes}". Status pekerjaan dikembalikan ke Dalam Pengerjaan teknisi ${t.technicianName}.`,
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
      message: `Bpk. Hendra Gunawan meminta perbaikan pada tiket #${updated?.referenceCode || ticketId}: "${revisionNotes}". Silakan sempurnakan to-do list pengerjaan di Dalam Pengerjaan.`,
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

    // Trigger Notifikasi 4: Setelah tiket ditutup, staf IT yang terkait diberitahukan tersimpan di riwayat pekerjaan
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

    // Trigger Notifikasi 4: Setelah tiket ditutup, staf IT yang terkait diberitahukan tersimpan di riwayat pekerjaan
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

  // Helper for matching employee tickets
  const isEmployeeTicket = (t: Ticket) => {
    // 1. Kasus sampel / demo interaktif (selalu aktif di portal karyawan untuk demo)
    if (t.isDemoTicket || t.referenceCode === 'TKT-2023-0855') return true;

    // 2. Tiket yang sesuai dengan profil karyawan yang sedang login
    if (
      (currentUser.nik && t.submitterNik === currentUser.nik) ||
      (currentUser.name && t.submitterName === currentUser.name)
    ) {
      return true;
    }

    // 3. Akun simulasi / demo fallback
    if (
      t.submitterNik === 'EMP-77102' ||
      t.submitterName === 'Siti Nurhaliza' ||
      t.submitterNik === 'EMP-88204' ||
      t.submitterName === 'Rian Anggoro' ||
      t.submitterNik === 'EMP-11099' ||
      Boolean(t.submitterName && t.submitterName.includes('Budi Santoso'))
    ) {
      return true;
    }

    return !t.submitterNik;
  };

  // Counts for Sidebars (fully reactive and synchronised with canvas tabs)
  const employeeOnDeskCount = tickets.filter((t) => isEmployeeTicket(t) && t.status === 'ON_DESK').length;
  const employeeInProgressCount = tickets.filter((t) => isEmployeeTicket(t) && t.status === 'IN_PROGRESS').length;
  const employeeResolvedCount = tickets.filter((t) => isEmployeeTicket(t) && t.status === 'UNDER_VERIFICATION' && !t.isFinalClosed).length;
  const employeeHistoryCount = tickets.filter((t) => isEmployeeTicket(t) && (t.status === 'RESOLVED' || t.status === 'CLOSED' || t.isFinalClosed)).length;

  const employeeCounts = {
    totalMyTickets: employeeOnDeskCount + employeeInProgressCount + employeeResolvedCount,
    onDesk: employeeOnDeskCount,
    inProgress: employeeInProgressCount,
    resolved: employeeResolvedCount,
    history: employeeHistoryCount,
  };

  const technicianCounts = {
    queue: tickets.length,
    onDesk: tickets.filter((t) => t.status === 'ON_DESK').length,
    inProgress: tickets.filter((t) => t.status === 'IN_PROGRESS').length,
    verification: tickets.filter((t) => t.status === 'UNDER_VERIFICATION').length,
    resolvedHistory: tickets.filter((t) => t.status === 'RESOLVED' || t.status === 'CLOSED').length,
  };

  const managerCounts = {
    queue: tickets.length,
    onDesk: tickets.filter((t) => t.status === 'ON_DESK').length,
    inProgress: tickets.filter((t) => t.status === 'IN_PROGRESS').length,
    verification: tickets.filter((t) => t.status === 'UNDER_VERIFICATION' && !t.verificationTier1Approved).length,
    resolvedHistory: tickets.filter((t) => t.status === 'RESOLVED' || t.status === 'CLOSED').length,
    employeeCount: 11,
    digitalAssetsCount: 8,
    inventoryCount: 12,
  };

  // If in Gate Login mode
  if (role === 'GATE_LOGIN') {
    return (
      <LoginGateway
        onLoginSuccess={(selectedRole, profile) => {
          setRole(selectedRole);
          setCurrentUser(profile);
          if (tickets.length > 0 && !selectedTicket) {
            setSelectedTicket(tickets[0]);
          }
          if (selectedRole === 'EMPLOYEE') {
            setEmployeeTab('dashboard');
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
    );
  }

  return (
    <div className="min-h-screen bg-[#0b1326] text-[#dae2fd] flex flex-col font-body selection:bg-[#3198dc] selection:text-[#002c47]">
      {/* 1. Standardized Global Top Header */}
      <TopHeader
        currentRole={role}
        onOpenSearch={() => setIsSearchOpen(true)}
        onOpenLogout={() => setIsLogoutModalOpen(true)}
        userProfile={currentUser}
        notifications={notifications}
        onSelectNotification={handleSelectNotification}
        onMarkAllAsRead={handleMarkAllNotificationsRead}
      />

      {/* 2. Interactive Reviewer & Stage Navigator Bar (Khusus alur tiket IT) */}
      {role !== 'GENERAL_AFFAIRS' && (
        <ReviewerStageBar
          currentTicket={selectedTicket || (tickets.length > 0 ? tickets[0] : null)}
          ticketCount={tickets.length}
          currentRole={role}
          onSwitchRole={handleSwitchRole}
          onSetStage={handleSetTicketStage}
          onResetTicket={handleResetSingleTicket}
          onClearDatabase={handleClearDatabaseToEmpty}
          onLoadSampleData={handleLoadSampleDatabase}
          onOpenCreateTicket={() => {
            setRole('EMPLOYEE');
            setCurrentUser({
              name: 'Rian Anggoro',
              email: 'karyawan.rian@kantor.co.id',
              nik: 'EMP-88204',
              role: 'EMPLOYEE',
              division: 'FinOps Department',
              avatar: 'RA',
            });
            setEmployeeTab('create_ticket');
          }}
        />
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
          className="fixed top-20 right-4 z-50 max-w-sm w-full bg-[#131b2e] border-2 border-[#93ccff]/60 rounded-2xl p-3.5 shadow-2xl flex items-start gap-3 cursor-pointer hover:border-[#93ccff] transition-all backdrop-blur-md"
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
            setManagerMenu(t.status === 'UNDER_VERIFICATION' ? 'verification' : t.status === 'ON_DESK' ? 'on_desk' : 'in_progress');
          } else {
            setTechnicianMenu(t.status === 'UNDER_VERIFICATION' ? 'verification' : t.status === 'ON_DESK' ? 'on_desk' : 'in_progress');
          }
        }}
        onNavigateScreen={(screenId) => {
          if (screenId === 'dashboard') {
            setRole('EMPLOYEE');
            setEmployeeTab('dashboard');
          } else if (screenId === 'create_ticket') {
            setRole('EMPLOYEE');
            setEmployeeTab('create_ticket');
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
      <div className="flex flex-1 min-h-[calc(100vh-4rem)] items-start">
        {/* ================= PORTAL KARYAWAN ================= */}
        {role === 'EMPLOYEE' && (
          <>
            <EmployeeSidebar
              currentTab={employeeTab}
              myTicketSubTab={myTicketSubTab}
              onSelectTab={(tab, sub) => {
                setEmployeeTab(tab as any);
                if (sub) setMyTicketSubTab(sub);
              }}
              onOpenDeviceSpecs={() => handleOpenGlobalSpecs()}
              counts={employeeCounts}
            />

            <main className="flex-1 min-w-0 bg-[#0b1326] p-6 lg:p-8">
              {employeeTab === 'dashboard' && (
                <EmployeeDashboard
                  tickets={tickets}
                  onOpenCreateTicket={() => setEmployeeTab('create_ticket')}
                  onSelectTicket={(t) => {
                    setSelectedTicket(t);
                    setEmployeeTab('my_tickets');
                    setMyTicketSubTab(t.status === 'RESOLVED' ? 'resolved' : t.status === 'ON_DESK' ? 'on_desk' : 'in_progress');
                  }}
                  onRefresh={() => alert('Status live tiket berhasil disinkronkan dari ITSM Gateway.')}
                />
              )}

              {employeeTab === 'create_ticket' && (
                <CreateTicketForm
                  existingTickets={tickets}
                  onSubmitSuccess={handleTicketCreated}
                  onCancel={() => setEmployeeTab('dashboard')}
                />
              )}

              {employeeTab === 'ticket_created_success' && lastCreatedTicket && (
                <TicketCreatedSuccess
                  ticketData={lastCreatedTicket}
                  onCreateAnother={() => setEmployeeTab('create_ticket')}
                  onViewMyTickets={() => {
                    setEmployeeTab('my_tickets');
                    setMyTicketSubTab('on_desk');
                  }}
                />
              )}

              {employeeTab === 'my_tickets' && (
                <MyTicketsView
                  initialSubTab={myTicketSubTab}
                  tickets={tickets}
                  onOpenCreateTicket={() => setEmployeeTab('create_ticket')}
                  onSelectTicket={(t) => setSelectedTicket(t)}
                  onRefresh={() => alert('Status live tiket diperbarui.')}
                  onSubTabChange={(sub) => setMyTicketSubTab(sub)}
                  onResolveTicket={handleResolveTicket}
                  onReopenTicket={handleReopenTicket}
                  onFinalCloseTicket={handleFinalCloseTicket}
                  onNavigateToHistory={() => setEmployeeTab('ticket_history')}
                />
              )}

              {employeeTab === 'ticket_history' && (
                <EmployeeTicketHistoryView
                  tickets={tickets}
                  onOpenCreateTicket={() => setEmployeeTab('create_ticket')}
                  onSelectTicket={(t) => setSelectedTicket(t)}
                />
              )}

              {employeeTab === 'self_service' && (
                <div className="max-w-4xl mx-auto space-y-6">
                  <div className="p-6 bg-[#171f33] border border-[#3f4850]/40 rounded-2xl space-y-3">
                    <div className="flex items-center gap-3">
                      <span className="material-symbols-outlined text-[#93ccff] text-2xl">menu_book</span>
                      <h3 className="font-headline font-bold text-lg text-[#dae2fd]">
                        Solusi Mandiri & Knowledge Base Karyawan
                      </h3>
                    </div>
                    <p className="font-body text-xs text-[#bfc7d2] leading-relaxed">
                      Temukan panduan praktis penanganan mandiri kendala harian: reset password Microsoft 365, konfigurasi VPN GlobalProtect, setup proyektor ruang rapat, dan setting printer jaringan lantai.
                    </p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
                      <div className="p-3 bg-[#060e20] rounded-xl border border-[#3f4850]/40 space-y-1">
                        <span className="font-headline font-semibold text-xs text-[#93ccff]">
                          Panduan VPN GlobalProtect 2025
                        </span>
                        <p className="text-[11px] text-[#89929b]">Langkah update profil CA bundle jika muncul error certificate expired.</p>
                      </div>
                      <div className="p-3 bg-[#060e20] rounded-xl border border-[#3f4850]/40 space-y-1">
                        <span className="font-headline font-semibold text-xs text-[#68dba9]">
                          Reset Password Akun Domain
                        </span>
                        <p className="text-[11px] text-[#89929b]">Gunakan portal Self-Care dengan verifikasi nomor telepon terdaftar.</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </main>
          </>
        )}

        {/* ================= WORKSPACE TEKNISI ================= */}
        {role === 'TECHNICIAN' && (
          <>
            <TechnicianSidebar
              currentMenu={technicianMenu}
              onSelectMenu={(menuId) => {
                setTechnicianMenu(menuId);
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
                  const match = tickets.find((t) => t.status === 'UNDER_VERIFICATION');
                  if (match && selectedTicket?.status !== 'UNDER_VERIFICATION') {
                    setSelectedTicket(match);
                  }
                } else if (menuId === 'resolved_history') {
                  const match = tickets.find((t) => t.status === 'RESOLVED' || t.status === 'CLOSED');
                  if (match && selectedTicket?.status !== 'RESOLVED' && selectedTicket?.status !== 'CLOSED') {
                    setSelectedTicket(match);
                  }
                }
              }}
              onTriggerDiagnostic={() => setTechnicianMenu('ai_diagnostic')}
              onOpenDeviceSpecs={() => handleOpenGlobalSpecs()}
              counts={technicianCounts}
            />

            <main className="flex-1 min-w-0 bg-[#0b1326] p-6 lg:p-8">
              {/* Alur Penanganan: Input Tiket Baru untuk Workspace Teknisi (Otomatis Masuk Dalam Pengerjaan & Auto PIC) */}
              {technicianMenu === 'create_ticket' && (
                <CreateTicketForm
                  existingTickets={tickets}
                  isTechnicianEmergencyMode={true}
                  technicianUser={currentUser}
                  onSubmitSuccess={handleTechnicianEmergencyTicketCreated}
                  onCancel={() => setTechnicianMenu('in_progress')}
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
                  onSelectTicket={(t) => {
                    setSelectedTicket(t);
                    setTechnicianMenu(
                      t.status === 'UNDER_VERIFICATION'
                        ? 'verification'
                        : t.status === 'IN_PROGRESS'
                        ? 'in_progress'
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
              {technicianMenu === 'sla_monitor' && <SLAMonitorView />}

              {/* Peralatan: Log Audit (SCREEN_6) */}
              {technicianMenu === 'audit_logs' && <AuditLogsView />}

              {/* Peralatan: Database Inventaris Kantor (CMDB IT & General Affairs) */}
              {technicianMenu === 'office_inventory' && <OfficeInventoryDatabaseView currentUserRole="TECHNICIAN" />}
            </main>
          </>
        )}

        {/* ================= PORTAL IT OPERATIONS MANAGER ================= */}
        {role === 'IT_MANAGER' && (
          <>
            <ITManagerSidebar
              currentMenu={managerMenu}
              onSelectMenu={(menuId) => setManagerMenu(menuId)}
              onTriggerDiagnostic={() => setManagerMenu('ai_diagnostic')}
              onOpenDeviceSpecs={() => handleOpenGlobalSpecs()}
              counts={managerCounts}
            />

            <main className="flex-1 min-w-0 bg-[#0b1326] p-6 lg:p-8">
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

              {/* 5. Status Platform Ekosistem Bantu Teman (Hyperlinked Cards) */}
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

              {managerMenu === 'sla_monitor' && <SLAMonitorView />}

              {managerMenu === 'audit_logs' && <AuditLogsView />}
            </main>
          </>
        )}

        {/* ================= PORTAL GENERAL AFFAIRS (HUMAN CAPITAL & GENERAL AFFAIRS) ================= */}
        {role === 'GENERAL_AFFAIRS' && (
          <>
            <GeneralAffairsSidebar
              currentMenu={gaMenu}
              onSelectMenu={(menuId) => setGaMenu(menuId)}
              inventoryCount={managerCounts.inventoryCount || 12}
              employeeCount={managerCounts.employeeCount || 10}
              digitalAssetsCount={managerCounts.digitalAssetsCount || 8}
            />

            <main className="flex-1 min-w-0 bg-[#0b1326] p-6 lg:p-8">
              {gaMenu === 'office_inventory' && (
                <OfficeInventoryDatabaseView currentUserRole="GENERAL_AFFAIRS" />
              )}
              {gaMenu === 'employee_db' && (
                <EmployeeDatabaseView />
              )}
              {gaMenu === 'digital_assets' && (
                <DigitalAssetsVaultView />
              )}
            </main>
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
