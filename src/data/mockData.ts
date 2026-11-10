import { Ticket, WorkflowStep, Runbook, AuditLogItem, AppNotification } from '../types/itsm';

export type { AuditLogItem };

export const WORKFLOW_STEPS_0842: WorkflowStep[] = [
  {
    stepNumber: 1,
    title: 'Validasi Root CA Cert GlobalProtect pada client repo',
    description: 'Memeriksa keabsahan Sertifikat Digital Internal Bank/Corp di path /etc/ssl/certs/gp-root-2025.crt pada workstation klien.',
    type: 'Auto-Diagnostic',
    status: 'COMPLETED',
    timestamp: '10:35 WIB',
    estimatedMinutes: 2,
    risk: 'Rendah (Read-only)',
    targetHost: 'Local Agent NB-FIN-089',
    logSnippet: 'Cert fingerprint match SHA-256 [A8:B2:...9C:12]. Exp: 2027-12-31',
    attachments: [{ name: 'cert_fingerprint.log', size: '14 KB', verified: true }]
  },
  {
    stepNumber: 2,
    title: 'Jalankan runbook update CA bundle gateway PaloAlto DC-JKT',
    description: 'Sinkronisasi intermediate CRL (Certificate Revocation List) pada controller firewall cluster.',
    type: 'Ansible / PAN-OS CLI',
    status: 'COMPLETED',
    timestamp: '10:39 WIB',
    estimatedMinutes: 5,
    risk: 'Sedang (SecOps Auth)',
    targetHost: 'Gateway: 10.14.0.1',
    logSnippet: 'ansible-playbook: playbook_paloalto_sync.yml executed. changed=2, exit code: 0',
    attachments: [{ name: 'ansible_report.pdf', size: '180 KB', verified: true }]
  },
  {
    stepNumber: 3,
    title: 'Flush DNS & Reset adapter VPN klien via agent remote',
    description: 'Mengeksekusi reset stack WINS/TCP-IP dan menghapus cache rute lama yang mengunci sesi tunnel.',
    type: 'Remote PowerCLI',
    status: 'COMPLETED',
    timestamp: '10:44 WIB',
    estimatedMinutes: 3,
    risk: 'Rendah',
    targetHost: 'Target: NB-FIN-089',
    logSnippet: 'ipconfig /flushdns executed successfully. Adapter PanGPS refreshed.',
    attachments: [{ name: 'screenshot_dns_cache.png', size: '240 KB', verified: true }]
  },
  {
    stepNumber: 4,
    title: 'Uji konektivitas TCP handshaking port 443 & 3389 SAP HANA',
    description: 'Melakukan synthetic network probe dari endpoint klien ke cluster SAP Database sap-hana-db01.corp:3389 dan HTTPS gateway :443.',
    type: 'Final Verification',
    status: 'BYPASSED',
    timestamp: '10:48 WIB',
    estimatedMinutes: 2,
    risk: 'Nol',
    targetHost: 'Target: SAP HANA Node-01',
    logSnippet: '[BYPASS OVERRIDE] Klien konfirmasi via telepon bahwa SAP sudah berhasil login normal pasca langkah 2.',
    attachments: [{ name: 'sap_gui_handshake_200.log', size: '310 KB', verified: true }]
  }
];

export const WORKFLOW_STEPS_0855: WorkflowStep[] = [
  {
    stepNumber: 1,
    title: 'Diagnostik Awal Sensor Suhu Core & Verifikasi Thermal Throttling',
    description: 'Menjalankan HWMonitor telemetri probe untuk membaca sensor temperatur CPU package & core. Tercatat suhu idle 68°C dan peak load 94.8°C dengan PROCHOT throttling 35% pada clock 1.8 GHz.',
    type: 'Hardware Sensor Probe',
    status: 'COMPLETED',
    timestamp: '10:25 WIB',
    estimatedMinutes: 3,
    risk: 'Rendah (Read-only)',
    targetHost: 'Workstation ThinkPad T14 (LNV-T14-2023-088)',
    logSnippet: 'CPU Package: 94.8°C | PROCHOT Throttling: ACTIVE | Fan RPM: 4,820 (Max Acoustic Whine).',
    attachments: [{ name: 'hwmonitor_telemetry_dump.csv', size: '28 KB', verified: true }],
  },
  {
    stepNumber: 2,
    title: 'Pembongkaran Chassis Bawah, Disconnect Baterai Internal & Grounding ESD',
    description: 'Membuka baut captive casing bawah ThinkPad T14 Gen 3, memasang gelang anti-statis ESD mat, dan melepas konektor daya baterai internal 52.5Wh sebelum intervensi motherboard.',
    type: 'Mechanical Safety SOP',
    status: 'COMPLETED',
    timestamp: '10:35 WIB',
    estimatedMinutes: 5,
    risk: 'Sedang (ESD Safety)',
    targetHost: 'Hardware Bench-01',
    logSnippet: 'Battery ribbon isolated. Motherboard discharged. ESD wrist strap connected to earth ground.',
    attachments: [{ name: 'esd_safety_checklist.pdf', size: '85 KB', verified: true }],
  },
  {
    stepNumber: 3,
    title: 'Pembersihan Kerak Thermal Compound Kering & Pembersihan Sirip Kipas Blower',
    description: 'Membersihkan residu silikon thermal paste lama yang mengeras pada die CPU dan copper vapor chamber menggunakan Isopropyl Alkohol (IPA) 99.8% serta pembersihan debu fin exhaust.',
    type: 'Thermal Surface Prep',
    status: 'COMPLETED',
    timestamp: '10:48 WIB',
    estimatedMinutes: 8,
    risk: 'Rendah',
    targetHost: 'CPU Vapor Chamber Heatsink',
    logSnippet: 'Die surface cleaned to mirror-finish. 1.4g micro-fiber dust removed from dual-blade fan exhaust.',
    attachments: [{ name: 'chassis_fan_cleaning_photo.jpg', size: '420 KB', verified: true }],
  },
  {
    stepNumber: 4,
    title: 'Aplikasi Thermal Compound Performa Tinggi (Arctic MX-6) & Re-Torque Heatsink',
    description: 'Mengaplikasikan 0.2ml compound konduktivitas tinggi Arctic MX-6 dengan metode cross-dot 5-titik merata, memasang kembali heatsink, dan mengencangkan 4 baut pegas diagonal dengan torsi 0.4 Nm.',
    type: 'Precision Thermal Application',
    status: 'COMPLETED',
    timestamp: '11:02 WIB',
    estimatedMinutes: 6,
    risk: 'Sedang',
    targetHost: 'AMD Ryzen 7 PRO CPU Die',
    logSnippet: 'Arctic MX-6 (10.5 W/mK) applied. Spring-loaded screws torqued diagonally #1 -> #2 -> #3 -> #4.',
    attachments: [{ name: 'thermal_paste_pattern.png', size: '310 KB', verified: true }],
  },
  {
    stepNumber: 5,
    title: 'Stress Test Beban Penuh AIDA64 / Prime95 15 Menit & Verifikasi Akustik Kipas',
    description: 'Menjalankan continuous synthetic stress test 100% FPU load selama 15 menit untuk memvalidasi stabilitas disipasi panas, penurunan temperatur kerja, dan efisiensi akustik kipas pendingin.',
    type: 'Final Verification',
    status: 'COMPLETED',
    timestamp: '11:20 WIB',
    estimatedMinutes: 15,
    risk: 'Rendah',
    targetHost: 'Workstation ThinkPad T14',
    logSnippet: 'Stress Test: 15/15 Menit PASS. Max temp: 62.4°C (Turun 32.4°C). Zero Throttling. Fan noise: 26 dB (Senyap).',
    attachments: [{ name: 'stress_test_thermal_graph.pdf', size: '240 KB', verified: true }],
  },
];

export const INITIAL_TICKETS: Ticket[] = [];

export const RUNBOOKS: Runbook[] = [
  {
    id: 'rb-panos-0842',
    name: 'Sinkronisasi & Pembaruan CA-Bundle Gateway PaloAlto GlobalProtect',
    category: 'Jaringan / SSL',
    description: 'Meremediasi kendala kegagalan handshake SSL VPN karyawan cabang secara otomatis dengan memperbarui sertifikat root trust store tanpa memutus sesi pengguna aktif.',
    command: 'pan-os-cli: # cert-sync --renew ca-bundle-fin --reload-daemon',
    target: 'DC-JKT-01 (10.24.12.0/24)',
    risk: 'Rendah (Zero-Downtime)',
    mttr: '2 Menit',
    executionCount: 0,
    successRate: 'Standby'
  },
  {
    id: 'rb-win-network',
    name: 'Flush DNS Cache, Reset Winsock & Auto-Renew DHCP Klien Windows',
    category: 'Endpoint & OS Fix',
    description: 'Membersihkan tumpukan socket jaringan lokal, menghapus entri DNS kadaluwarsa, dan merequest ulang lease IP DHCP pada perangkat kerja laptop remote tanpa restart OS.',
    command: 'powershell -ExecutionPolicy Bypass -File .\\Reset-NetworkStack.ps1 -TargetEndpoint $HostIP',
    target: 'Laptop Karyawan',
    risk: 'Rendah',
    mttr: '45 Detik',
    executionCount: 0,
    successRate: 'Standby'
  },
  {
    id: 'rb-ad-bitlocker',
    name: 'Buka Blokir Akun Domain AD & Terbitkan PIN Pemulihan BitLocker L1',
    category: 'Keamanan / AD',
    description: 'Validasi status lockout akibat kesalahan password berulang, mereset token status di DC primer, dan mengambil key ID BitLocker yang terotentikasi melalui dual signature.',
    command: 'ad-cli: Unlock-ADAccount -Identity $SAMAccountName -AuditLog "L1-Triage"',
    target: 'Domain Controller (AD-DC-01)',
    risk: 'Sedang (Otorisasi L1/L2)',
    mttr: '3 Menit',
    executionCount: 0,
    successRate: 'Standby',
    needsApproval: true
  },
  {
    id: 'rb-sap-daemon',
    name: 'Restart Daemon SAP GUI Client Connector & Bersihkan Cache Sesi Menggantung',
    category: 'Aplikasi SAP',
    description: 'Melepaskan thread pool RFC gateway yang mengalami status deadlock pada server application layer tanpa mempengaruhi modul database transaksional HANA aktif.',
    command: 'sapcontrol -nr 00 -function RestartInstance -cleanIPC true',
    target: 'SAP-PRD-APP02',
    risk: 'Rendah (Downtime < 3 Detik)',
    mttr: '1.5 Menit',
    executionCount: 0,
    successRate: 'Standby'
  }
];

export const AUDIT_LOGS: AuditLogItem[] = [];

export interface ITStaffMember {
  name: string;
  role: string;
  specialty: string;
  nik: string;
  avatar: string;
  status: 'ONLINE' | 'BUSY' | 'ON_FIELD';
  activeTicketsCount: number;
  isManager?: boolean;
}

export const IT_STAFF_MEMBERS: ITStaffMember[] = [
  {
    name: 'Budi Santoso',
    role: 'Staf IT Hardware & Systems Specialist',
    specialty: 'Hardware Diagnostik, Jaringan, & IT Service Desk',
    nik: 'TECH-00001',
    avatar: 'BS',
    status: 'ONLINE',
    activeTicketsCount: 0,
  },
  {
    name: 'Administrator IT',
    role: 'IT Operations Manager (Head of ITSM)',
    specialty: 'Approver Tier-1, Strategic IT Governance & SLA Approval',
    nik: 'ITM-00001',
    avatar: 'AI',
    status: 'ONLINE',
    activeTicketsCount: 0,
    isManager: true, // EXCLUDED from field takeover!
  },
];

export const INITIAL_NOTIFICATIONS: AppNotification[] = [];


