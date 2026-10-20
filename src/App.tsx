import React, { useState } from 'react';
import { UserRole, Ticket, TicketPriority, UserProfile, WorkflowStep } from './types/itsm';
import { INITIAL_TICKETS } from './data/mockData';
import { TopHeader } from './components/common/TopHeader';
import { GlobalSearchModal } from './components/common/GlobalSearchModal';
import { LogoutOverlayModal } from './components/common/LogoutOverlayModal';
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
import { TechnicianOnDeskPlanner } from './components/technician/TechnicianOnDeskPlanner';
import { TechnicianExecutionView } from './components/technician/TechnicianExecutionView';
import { TechnicianVerificationView } from './components/technician/TechnicianVerificationView';
import { ResolvedHistoryView } from './components/technician/ResolvedHistoryView';
import { AIDiagnosticView } from './components/technician/AIDiagnosticView';
import { ServiceCatalogView } from './components/technician/ServiceCatalogView';
import { AutomationScriptsView } from './components/technician/AutomationScriptsView';
import { SLAMonitorView } from './components/technician/SLAMonitorView';
import { AuditLogsView } from './components/technician/AuditLogsView';

const STORAGE_KEY = 'bantu_teman_itsm_tickets_v7';

function loadInitialTickets(): Ticket[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch (err) {
    console.error('Failed to parse saved tickets:', err);
  }
  return INITIAL_TICKETS;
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
  const [selectedTicket, setSelectedTicket] = useState<Ticket>(() => {
    const initialList = loadInitialTickets();
    return initialList[0] || INITIAL_TICKETS[0];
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
    };

    const initialPartial: Ticket = newTicketBase as unknown as Ticket;
    const generatedWorkflow = getTicketWorkflow(initialPartial);
    const generatedRCA = getTicketRCA(initialPartial);

    const newTicket: Ticket = {
      ...newTicketBase,
      workflowSteps: generatedWorkflow,
      rcaAnalysis: generatedRCA,
      aiConfidence: generatedRCA.confidence,
    };

    const nextTickets = [newTicket, ...tickets];
    updateTicketsState(nextTickets);
    setSelectedTicket(newTicket);
    setLastCreatedTicket(data);
    setEmployeeTab('ticket_created_success');
  };

  // Workflow handlers for Technician
  const handleApproveWorkflow = (ticketToApprove?: Ticket) => {
    const target = ticketToApprove || selectedTicket;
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
  };

  const handleCompleteAndSendToVerification = (bypassPrompt?: string) => {
    const nextTickets = tickets.map((t) =>
      t.id === selectedTicket.id
        ? {
            ...t,
            status: 'UNDER_VERIFICATION' as const,
            statusLabel: 'Menunggu Verifikasi Klien',
            progressPercent: 100,
            logs: [
              ...t.logs,
              { time: 'Baru Saja', tag: '[COMPLETED]', message: `Pengerjaan teknis tuntas. Tiket dikirim ke Verifikasi 2-Tahap.${bypassPrompt ? ` [Catatan Bypass: ${bypassPrompt}]` : ''}`, type: 'live' as const },
            ],
          }
        : t
    );
    updateTicketsState(nextTickets);
    const updated = nextTickets.find((t) => t.id === selectedTicket.id) || selectedTicket;
    setSelectedTicket(updated);
    setTechnicianMenu('verification');
  };

  const handleApproveITManager = (ticketId: string) => {
    const nextTickets = tickets.map((t) =>
      t.id === ticketId
        ? {
            ...t,
            verificationTier1Approved: true,
            statusLabel: 'Disetujui IT Manager • Menunggu Klien',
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
    if (updated && selectedTicket.id === ticketId) {
      setSelectedTicket(updated);
    }
  };

  const handleResolveTicket = (ticketId: string, rating: number = 5, feedback: string = '') => {
    const nextTickets = tickets.map((t) =>
      t.id === ticketId
        ? {
            ...t,
            // Tetap berstatus UNDER_VERIFICATION (Masa Observasi) sesuai Langkah 14
            verificationTier2Approved: true,
            clientRating: rating,
            clientFeedback: feedback,
            statusLabel: 'Terverifikasi 2-Tahap • Menunggu Penutupan Final',
            logs: [
              ...t.logs,
              {
                time: 'Baru Saja',
                tag: '[CLIENT-VERIFIED]',
                message: `Klien (${currentUser.name}) memverifikasi bahwa masalah telah teratasi dengan rating ${rating}/5 bintang. "${feedback || 'Puas dengan penanganan teknisi.'}" Tiket berada dalam masa observasi sebelum penutupan final.`,
                type: 'live' as const,
              },
            ],
          }
        : t
    );
    updateTicketsState(nextTickets);
    const updated = nextTickets.find((t) => t.id === ticketId);
    if (updated && selectedTicket.id === ticketId) {
      setSelectedTicket(updated);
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
    if (updated && selectedTicket.id === ticketId) {
      setSelectedTicket(updated);
    }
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
    if (updated && selectedTicket.id === ticketId) {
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
    if (updated && selectedTicket.id === ticketId) {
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
    if (updated && selectedTicket.id === ticketId) {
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
    if (updated && selectedTicket.id === ticketId) {
      setSelectedTicket(updated);
    }
  };

  // Helper for matching employee tickets
  const isEmployeeTicket = (t: Ticket) => {
    return (
      t.submitterNik === currentUser.nik ||
      t.submitterName === currentUser.name ||
      t.submitterNik === 'EMP-88204' ||
      t.submitterName === 'Rian Anggoro'
    );
  };

  // Counts for Sidebars (fully reactive)
  const employeeCounts = {
    totalMyTickets: tickets.filter(isEmployeeTicket).length,
    onDesk: tickets.filter((t) => isEmployeeTicket(t) && t.status === 'ON_DESK').length,
    inProgress: tickets.filter((t) => isEmployeeTicket(t) && t.status === 'IN_PROGRESS').length,
    resolved: tickets.filter((t) => isEmployeeTicket(t) && (t.status === 'RESOLVED' || t.status === 'UNDER_VERIFICATION')).length,
    history: tickets.filter((t) => isEmployeeTicket(t) && (t.status === 'RESOLVED' || t.status === 'CLOSED')).length,
  };

  const technicianCounts = {
    queue: tickets.length,
    onDesk: tickets.filter((t) => t.status === 'ON_DESK').length,
    inProgress: tickets.filter((t) => t.status === 'IN_PROGRESS').length,
    verification: tickets.filter((t) => t.status === 'UNDER_VERIFICATION').length,
    resolvedHistory: tickets.filter((t) => t.status === 'RESOLVED' || t.status === 'CLOSED').length,
  };

  // If in Gate Login mode
  if (role === 'GATE_LOGIN') {
    return (
      <LoginGateway
        onLoginSuccess={(selectedRole, profile) => {
          setRole(selectedRole);
          setCurrentUser(profile);
          if (selectedRole === 'EMPLOYEE') {
            setEmployeeTab('dashboard');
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
        onSwitchRole={(newRole) => {
          setRole(newRole);
          if (newRole === 'EMPLOYEE') {
            setCurrentUser({
              name: 'Rian Anggoro',
              email: 'rian.anggoro@kantor.co.id',
              nik: 'EMP-88204',
              role: 'EMPLOYEE',
              division: 'FinOps',
              avatar: 'RA',
            });
            setEmployeeTab('dashboard');
          } else {
            setCurrentUser({
              name: 'Reza Pratama',
              email: 'technician.reza@kantor.co.id',
              nik: 'TECH-99104',
              role: 'TECHNICIAN',
              division: 'IT Operations Desk',
              avatar: 'RP',
            });
            setTechnicianMenu('queue');
          }
        }}
        userProfile={currentUser}
      />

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
        onSelectTicket={(t) => {
          setSelectedTicket(t);
          if (role === 'EMPLOYEE') {
            setEmployeeTab('my_tickets');
            setMyTicketSubTab(t.status === 'RESOLVED' ? 'resolved' : t.status === 'ON_DESK' ? 'on_desk' : 'in_progress');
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
          } else if (['ai_diagnostic', 'service_catalog', 'automation_scripts', 'sla_monitor', 'audit_logs'].includes(screenId)) {
            setRole('TECHNICIAN');
            setTechnicianMenu(screenId);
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
              onSelectMenu={(menuId) => setTechnicianMenu(menuId)}
              onTriggerDiagnostic={() => setTechnicianMenu('ai_diagnostic')}
              counts={technicianCounts}
            />

            <main className="flex-1 min-w-0 bg-[#0b1326] p-6 lg:p-8">
              {/* Alur Penanganan: On Desk & Planner (SCREEN_5) */}
              {technicianMenu === 'on_desk' && (
                <TechnicianOnDeskPlanner
                  ticket={selectedTicket}
                  availableTickets={tickets}
                  onSelectTicket={(t) => setSelectedTicket(t)}
                  onApproveWorkflow={handleApproveWorkflow}
                  onRejectWorkflow={() => alert('Permintaan klarifikasi dikirimkan ke pemohon.')}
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

              {/* Alur Penanganan: Antrean Tiket Global */}
              {technicianMenu === 'queue' && (
                <div className="space-y-6 max-w-7xl mx-auto">
                  <div className="flex items-center justify-between pb-3 border-b border-[#3f4850]/40">
                    <div>
                      <h2 className="font-headline font-bold text-xl text-[#dae2fd]">
                        Antrean Tiket Global (Incident Queue)
                      </h2>
                      <p className="font-body text-xs text-[#bfc7d2]">
                        {tickets.length} insiden aktif dalam sistem. Triage otomatis diprioritaskan berdasarkan ambang batas SLA.
                      </p>
                    </div>
                    <button
                      onClick={() => setTechnicianMenu('on_desk')}
                      className="px-4 py-2 rounded-xl bg-[#93ccff] text-[#003351] font-headline text-xs font-bold hover:bg-[#3198dc] hover:text-white transition-all shadow-md active:scale-95"
                    >
                      Buka Triage Tiket Teratas →
                    </button>
                  </div>

                  <div className="overflow-x-auto rounded-2xl border border-[#3f4850]/40 bg-[#171f33]">
                    <table className="w-full text-left border-collapse font-body text-xs">
                      <thead>
                        <tr className="bg-[#131b2e] border-b border-[#3f4850]/40 font-code text-[11px] text-[#89929b]">
                          <th className="py-3 px-4">KODE TIKET</th>
                          <th className="py-3 px-4">RINGKASAN INSIDEN</th>
                          <th className="py-3 px-4">PELAPOR & DIVISI</th>
                          <th className="py-3 px-4">PRIORITAS</th>
                          <th className="py-3 px-4">STATUS ALUR</th>
                          <th className="py-3 px-4 text-right">AKSI CEPAT</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#3f4850]/30">
                        {tickets.map((t) => (
                          <tr key={t.id} className={`hover:bg-[#222a3d]/50 transition-colors ${t.createdAt.includes('Baru Saja') ? 'bg-[#3198dc]/10' : ''}`}>
                            <td className="py-3.5 px-4 font-code text-xs font-bold text-[#93ccff]">
                              <div className="flex items-center gap-1.5">
                                <span>{t.referenceCode}</span>
                                {t.createdAt.includes('Baru Saja') && (
                                  <span className="px-1.5 py-0.2 rounded text-[9px] bg-[#68dba9]/20 text-[#68dba9] border border-[#68dba9]/40 font-bold uppercase animate-pulse">
                                    Baru
                                  </span>
                                )}
                              </div>
                              <div className="text-[10px] text-[#89929b] font-normal">{t.createdAt}</div>
                            </td>
                            <td className="py-3.5 px-4">
                              <div className="font-headline font-semibold text-xs text-[#dae2fd]">{t.title}</div>
                              <div className="text-[11px] text-[#89929b] truncate max-w-md">{t.description}</div>
                            </td>
                            <td className="py-3.5 px-4">
                              <div className="font-semibold text-xs text-[#dae2fd]">{t.submitterName}</div>
                              <div className="font-code text-[10px] text-[#89929b]">{t.submitterDivision}</div>
                            </td>
                            <td className="py-3.5 px-4 font-code text-xs">
                              <span
                                className={`px-2 py-0.5 rounded font-bold ${
                                  t.priority === 'P1'
                                    ? 'bg-[#93000a]/40 text-[#ffb4ab] border border-[#ffb4ab]/40'
                                    : 'bg-[#3198dc]/20 text-[#93ccff] border border-[#93ccff]/40'
                                }`}
                              >
                                {t.priorityLabel}
                              </span>
                            </td>
                            <td className="py-3.5 px-4 font-code text-xs text-[#68dba9] font-medium">
                              {t.statusLabel}
                            </td>
                            <td className="py-3.5 px-4 text-right">
                              <button
                                onClick={() => {
                                  setSelectedTicket(t);
                                  setTechnicianMenu(t.status === 'UNDER_VERIFICATION' ? 'verification' : t.status === 'IN_PROGRESS' ? 'in_progress' : 'on_desk');
                                }}
                                className="px-3 py-1 rounded-lg bg-[#3198dc]/20 hover:bg-[#3198dc] text-[#93ccff] hover:text-white border border-[#93ccff]/30 text-xs font-headline font-semibold transition-all"
                              >
                                Buka Sesi →
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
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
            </main>
          </>
        )}
      </div>
    </div>
  );
}
