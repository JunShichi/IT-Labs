export type UserRole = 'EMPLOYEE' | 'TECHNICIAN' | 'IT_MANAGER' | 'GENERAL_AFFAIRS' | 'GATE_LOGIN';

export type TicketPriority = 'P1' | 'P2' | 'P3' | 'P4';

export type TicketStatus = 
  | 'ON_DESK' 
  | 'IN_PROGRESS' 
  | 'UNDER_VERIFICATION' 
  | 'RESOLVED' 
  | 'CLOSED';

export interface UserProfile {
  name: string;
  email: string;
  nik: string;
  role: UserRole;
  division: string;
  avatar: string;
  officialRoleTitle?: string;
}

export type DevicePlatform = 
  | 'windows' 
  | 'mac' 
  | 'linux' 
  | 'tablet_android' 
  | 'tablet_huawei' 
  | 'tablet_ios' 
  | 'android' 
  | 'huawei' 
  | 'iphone' 
  | 'other';

export type DeviceFormFactor = 'pc' | 'laptop' | 'tablet' | 'smartphone' | 'other';
export type DeviceResolutionMode = 'desktop' | 'mobile';

export interface DeviceSpecification {
  platform: DevicePlatform;
  platformLabel: string;
  toolName: string;
  modelName: string;
  osVersion: string;
  processor: string;
  memory: string;
  graphics?: string;
  storage: string;
  display?: string;
  batteryOrPower?: string;
  serialOrImei: string;
  formFactor?: DeviceFormFactor;
  resolutionMode?: DeviceResolutionMode;
  additionalInfo?: Record<string, string>;
  rawOutputSnippet?: string;
  isLiveDetected?: boolean;
  isUnregisteredTelemetry?: boolean;
}

export interface Ticket {
  id: string;
  referenceCode: string;
  title: string;
  description: string;
  priority: TicketPriority;
  priorityLabel: string;
  category: string;
  device: string;
  assetTag: string;
  ownership: string;
  submitterName: string;
  submitterDivision: string;
  submitterNik: string;
  submitterEmail?: string;
  reporterName?: string;
  reporterDivision?: string;
  reporterNik?: string;
  technicianName: string;
  technicianRole: string;
  technicianAvatar?: string;
  status: TicketStatus;
  statusLabel: string;
  createdAt: string;
  slaTargetMinutes: number;
  slaRemainingMinutes: number;
  slaTargetFormatted: string;
  progressPercent: number;
  currentStepLabel?: string;
  location?: string;
  benchStation?: string;
  aiConfidence?: string;
  realityDescription?: string;
  expectationDescription?: string;
  escalatedTo?: string;
  escalationReason?: string;
  isFinalClosed?: boolean;
  clientRating?: number;
  clientFeedback?: string;
  closedAt?: string;
  logs: { time: string; tag: string; message: string; type?: 'system' | 'ai' | 'tech' | 'live' }[];
  evidenceFiles?: { name: string; size: string; type: string; url?: string; verified?: boolean }[];
  verificationTier1Approved?: boolean; // IT Manager
  verificationTier2Approved?: boolean; // Client
  revisionCount?: number; // Jumlah iterasi revisi arahan IT Manager
  managerRevisionNotes?: string; // Catatan arahan revisi terkini dari IT Manager
  managerRevisionHistory?: {
    revisionNumber: number;
    requestedAt: string;
    notes: string;
    resolvedAt?: string;
  }[];
  workflowSteps?: WorkflowStep[];
  clarificationRequest?: {
    requestedAt: string;
    type: 'clarification' | 'rejection';
    message: string;
    technicianName: string;
    channels: string[];
    isResolved?: boolean;
    clientResponse?: string;
    clientRespondedAt?: string;
  };
  rcaAnalysis?: RCAAnalysis;
  deviceSpecs?: DeviceSpecification;
  targetDeviceType?: 'personal_workstation' | 'personal_byod' | 'other_device' | 'non_device_service';
  otherDeviceName?: string;
  isOtherDevice?: boolean;
  isNonDeviceService?: boolean;
  isDemoTicket?: boolean;
}

export interface RCAAnalysis {
  rootCause: string;
  confidence: string;
  model: string;
  recommendation: string;
  targetSubsystem?: string;
  telemetryLogs?: { time: string; tag: string; message: string; type?: 'system' | 'ai' | 'tech' | 'live' }[];
}

export interface WorkflowStep {
  stepNumber: number;
  title: string;
  description: string;
  type: string;
  status: 'COMPLETED' | 'PENDING' | 'BYPASSED';
  timestamp?: string;
  estimatedMinutes: number;
  risk: string;
  targetHost: string;
  logSnippet?: string;
  attachments?: { name: string; size: string; verified: boolean }[];
  justification?: string;
  isManual?: boolean;
}

export interface Runbook {
  id: string;
  name: string;
  category: string;
  description: string;
  command: string;
  target: string;
  risk: string;
  mttr: string;
  executionCount: number;
  successRate: string;
  needsApproval?: boolean;
}

export interface AuditLogItem {
  id: string;
  timestamp: string;
  actor: string;
  action: string;
  details: string;
  status: 'SUCCESS' | 'WARNING' | 'ALERT';
  hash: string;
  ipAddress: string;
}

export type NotificationType =
  | 'ON_DESK_NEW'               // 1. Staf IT: Tiket on desk baru untuk ditinjau
  | 'TICKET_IN_PROGRESS'        // 2. Karyawan: Tiket diambil oleh staf IT (track di Tiket Saya > Dalam Pengerjaan)
  | 'MANAGER_REVIEW'            // 3a. Karyawan: Pengerjaan selesai, verifikasi IT Manager
  | 'CLIENT_VALIDATION'         // 3b. Karyawan: Verifikasi & validasi pekerjaan staf IT di portal karyawan
  | 'TICKET_CLOSED_HISTORY'     // 4. Staf IT: Tiket ditutup & tersimpan di riwayat pekerjaan
  | 'REVISION_REQUIRED'         // IT Manager meminta revisi / perbaikan ke Teknisi
  | 'RE_VERIFICATION_SUBMITTED' // Teknisi kirim ulang perbaikan ke IT Manager
  | 'CLARIFICATION_REQUESTED'   // Permintaan klarifikasi informasi tiket on-desk
  | 'TICKET_REJECTED';          // Penolakan tiket on-desk

export interface AppNotification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  ticketId?: string;
  referenceCode?: string;
  targetRole: 'ALL' | 'EMPLOYEE' | 'TECHNICIAN' | 'IT_MANAGER' | 'GENERAL_AFFAIRS';
  targetNik?: string;
  targetSubmitterName?: string;
  targetEmail?: string;
  actionTarget?: {
    role: 'EMPLOYEE' | 'TECHNICIAN' | 'IT_MANAGER' | 'GENERAL_AFFAIRS';
    screen: string;
    subTab?: 'on_desk' | 'in_progress' | 'resolved' | string;
  };
}
