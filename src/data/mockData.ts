import { Ticket, WorkflowStep, Runbook, AuditLogItem, AppNotification } from '../types/itsm';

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

export const INITIAL_TICKETS: Ticket[] = [
  {
    id: 'tkt-004',
    referenceCode: 'TKT-2023-0855',
    title: 'Penggantian Thermal Paste & Pembersihan Kipas Workstation Overheating',
    description: 'Suhu prosesor mencapai 94.8°C saat rendering laporan data warehouse mingguan, kipas berbunyi bising dan terjadi thermal throttling drastis.',
    realityDescription: 'Suhu prosesor laptop mencapai 94.8°C saat kompilasi data atau meeting, kipas berputar kencang tanpa henti dengan bunyi bising, dan sistem terasa lambat serta lag akibat thermal throttling.',
    expectationDescription: 'Suhu idle normal berada di kisaran 45-50°C, suhu beban penuh stabil di bawah 70°C, kipas beroperasi senyap, dan clock CPU mempertahankan frekuensi boost tanpa penurunan performa.',
    priority: 'P2',
    priorityLabel: 'P2 Tinggi',
    category: 'Perangkat Keras (Hardware)',
    device: 'Laptop ThinkPad T14 Gen 3 (Windows 11 Pro)',
    assetTag: 'LNV-T14-2023-088',
    ownership: 'Milik Perusahaan (Aset Inventaris)',
    submitterName: 'Siti Nurhaliza',
    submitterDivision: 'Human Capital & HR (EMP-77102)',
    submitterNik: 'EMP-77102',
    technicianName: 'Reza Pratama',
    technicianRole: 'Staf IT - Teknisi L2 (Hardware & Maintenance)',
    technicianAvatar: 'RP',
    status: 'UNDER_VERIFICATION',
    statusLabel: 'Menunggu Verifikasi IT Manager',
    createdAt: 'Hari ini, 10:20 WIB',
    slaTargetMinutes: 60,
    slaRemainingMinutes: 38,
    slaTargetFormatted: '38 Menit Tersisa',
    progressPercent: 100,
    currentStepLabel: 'Pembersihan Selesai • Thermal Test Pass (62°C)',
    location: 'Lab Klinik IT - Meja Hardware 01',
    benchStation: 'Hardware Bench-01',
    aiConfidence: '98.6%',
    verificationTier1Approved: false,
    verificationTier2Approved: false,
    revisionCount: 0,
    workflowSteps: WORKFLOW_STEPS_0855,
    evidenceFiles: [
      { name: 'hwmonitor_telemetry_dump.csv', size: '28 KB', type: 'log', verified: true },
      { name: 'esd_safety_checklist.pdf', size: '85 KB', type: 'doc', verified: true },
      { name: 'chassis_fan_cleaning_photo.jpg', size: '420 KB', type: 'image', verified: true },
      { name: 'thermal_paste_pattern.png', size: '310 KB', type: 'image', verified: true },
      { name: 'stress_test_thermal_graph.pdf', size: '240 KB', type: 'doc', verified: true },
    ],
    logs: [
      { time: '10:20 WIB', tag: '[INGEST]', message: 'Tiket diajukan oleh pemohon Siti Nurhaliza via Portal Karyawan.', type: 'system' },
      { time: '10:22 WIB', tag: '[TRIAGE]', message: 'Sistem AI Auto-Sentinel mendeteksi degradasi Thermal Interface Material (TIM). Otomatis disetujui di On-Desk Planner.', type: 'ai' },
      { time: '10:25 WIB', tag: '[DISPATCH]', message: 'Tiket diambil oleh Teknisi Reza Pratama. Pengerjaan meja hardware dimulai.', type: 'tech' },
      { time: '10:35 WIB', tag: '[WORKFLOW]', message: 'Langkah 1 & 2: Telemetri awal dan safety ESD battery isolation selesai.', type: 'tech' },
      { time: '10:48 WIB', tag: '[WORKFLOW]', message: 'Langkah 3: Pembersihan kerak pasta kering dengan Isopropyl Alkohol 99.8% dan debu kipas selesai.', type: 'tech' },
      { time: '11:02 WIB', tag: '[WORKFLOW]', message: 'Langkah 4: Aplikasi thermal paste Arctic MX-6 cross-dot pattern & re-torque baut selesai.', type: 'tech' },
      { time: '11:20 WIB', tag: '[COMPLETED]', message: 'Langkah 5: Stress test 15 menit PASS. Suhu stabil di 62.4°C. Pengerjaan teknis tuntas dan dikirim ke Verifikasi IT Manager.', type: 'live' },
    ],
  },
];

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
    executionCount: 142,
    successRate: '99.8%'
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
    executionCount: 380,
    successRate: '99.9%'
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
    executionCount: 88,
    successRate: '99.1%',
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
    executionCount: 64,
    successRate: '98.9%'
  }
];

export const AUDIT_LOGS: AuditLogItem[] = [
  {
    id: 'audit-001',
    timestamp: 'Hari Ini, 10:48:05 WIB',
    actor: 'Rian Anggoro (Tech L2)',
    action: 'RUNBOOK_EXECUTE_SUCCESS',
    details: 'Eksekusi rb-panos-0842 pada PaloAlto DC-JKT-01 sukses. Exit code 0. Validitas diperpanjang 365 hari.',
    status: 'SUCCESS',
    hash: 'sha256:7b42f9a...83d0',
    ipAddress: '10.24.112.42'
  },
  {
    id: 'audit-002',
    timestamp: 'Hari Ini, 10:47:10 WIB',
    actor: 'Hendra Gunawan (IT Manager)',
    action: 'OVERRIDE_BYPASS_APPROVAL',
    details: 'Menyetujui manual bypass langkah 4 untuk tiket #INC-2025-0842 berdasarkan konfirmasi verbal klien Siti Rahma.',
    status: 'SUCCESS',
    hash: 'sha256:4c91a0f...112e',
    ipAddress: '10.24.110.12'
  },
  {
    id: 'audit-003',
    timestamp: 'Hari Ini, 09:41:02 WIB',
    actor: 'AI Auto-Sentinel Watchdog',
    action: 'BREACH_PREVENTION_TRIGGER',
    details: 'Mencegah potensi SLA breach tiket FinOps #INC-2025-0842. Auto-escalate ke L2 queue dalam 42 detik.',
    status: 'WARNING',
    hash: 'sha256:91bca72...49e1',
    ipAddress: '10.24.1.1'
  },
  {
    id: 'audit-004',
    timestamp: 'Kemarin, 17:30:15 WIB',
    actor: 'Dispatch Router v2.4',
    action: 'AUTO_REASSIGN_OFFDUTY',
    details: 'Tiket #TKT-2023-0795 dialihkan otomatis dari offline staff ke Sarah Amelia. SLA terjaga 100%.',
    status: 'SUCCESS',
    hash: 'sha256:3290ddb...77aa',
    ipAddress: '10.24.10.8'
  }
];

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
    name: 'Reza Pratama',
    role: 'Staf IT Hardware & Client Specialist',
    specialty: 'Hardware Diagnostik, Perangkat Endpoint & Workstation',
    nik: 'TECH-99104',
    avatar: 'RP',
    status: 'ONLINE',
    activeTicketsCount: 2,
  },
  {
    name: 'Dimas Aditya',
    role: 'Staf IT Network & Systems Specialist',
    specialty: 'Jaringan, VPN GlobalProtect, Switch & Firewall',
    nik: 'TECH-99105',
    avatar: 'DA',
    status: 'ONLINE',
    activeTicketsCount: 1,
  },
  {
    name: 'Bayu Tri Atmojo',
    role: 'Staf IT Application & Database Specialist',
    specialty: 'SAP ERP, Database Oracle/PostgreSQL & Integrasi',
    nik: 'TECH-99106',
    avatar: 'BA',
    status: 'ONLINE',
    activeTicketsCount: 3,
  },
  {
    name: 'Fajar Nugroho',
    role: 'Staf IT Desktop & Peripherals Field Support',
    specialty: 'Printer Jaringan, Proyektor, OS Deploy & Field Inspection',
    nik: 'TECH-99107',
    avatar: 'FN',
    status: 'ONLINE',
    activeTicketsCount: 0,
  },
  {
    name: 'Siti Rahmawati',
    role: 'Staf IT Cloud & Security Ops',
    specialty: 'Sertifikat SSL/CA, Active Directory & Akun Cloud',
    nik: 'TECH-99108',
    avatar: 'SR',
    status: 'ONLINE',
    activeTicketsCount: 1,
  },
  {
    name: 'Budi Santoso, S.Kom, M.T.',
    role: 'IT Operations Manager (Head of ITSM)',
    specialty: 'Approver Tier-1, Strategic IT Governance & SLA Approval',
    nik: 'MGR-10001',
    avatar: 'BS',
    status: 'ONLINE',
    activeTicketsCount: 0,
    isManager: true, // EXCLUDED from field takeover!
  },
];

export const INITIAL_NOTIFICATIONS: AppNotification[] = [
  {
    id: 'notif-thermal-01',
    type: 'MANAGER_REVIEW',
    title: 'Verifikasi Tier-1: Review IT Manager',
    message: 'Seluruh checklist penggantian thermal paste & pembersihan kipas (#TKT-2023-0855) telah diselesaikan oleh Reza Pratama. Menunggu review & persetujuan SOP oleh IT Operations Manager.',
    timestamp: '15 menit lalu',
    read: false,
    ticketId: 'tkt-004',
    referenceCode: 'TKT-2023-0855',
    targetRole: 'IT_MANAGER',
    actionTarget: {
      role: 'IT_MANAGER',
      screen: 'verification',
    },
  },
  {
    id: 'notif-thermal-02',
    type: 'TICKET_IN_PROGRESS',
    title: 'Pengerjaan Unit ThinkPad T14 Selesai',
    message: 'Teknisi Reza Pratama telah menuntaskan penggantian thermal paste pada tiket #TKT-2023-0855. Saat ini masuk tahap verifikasi kepatuhan SOP oleh IT Manager sebelum konfirmasi Anda.',
    timestamp: '25 menit lalu',
    read: false,
    ticketId: 'tkt-004',
    referenceCode: 'TKT-2023-0855',
    targetRole: 'EMPLOYEE',
    actionTarget: {
      role: 'EMPLOYEE',
      screen: 'my_tickets',
      subTab: 'in_progress',
    },
  },
  {
    id: 'notif-thermal-03',
    type: 'ON_DESK_NEW',
    title: 'Tiket Baru di Meja On-Desk',
    message: 'Tiket #TKT-2023-0855 ("Penggantian Thermal Paste ThinkPad T14") diajukan oleh Siti Nurhaliza. Workflow & analitik RCA siap ditinjau di On-Desk Planner.',
    timestamp: '1 jam lalu',
    read: true,
    ticketId: 'tkt-004',
    referenceCode: 'TKT-2023-0855',
    targetRole: 'TECHNICIAN',
    actionTarget: {
      role: 'TECHNICIAN',
      screen: 'on_desk',
    },
  },
];


