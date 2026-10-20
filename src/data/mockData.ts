import { Ticket, WorkflowStep, Runbook, AuditLogItem } from '../types/itsm';

export const INITIAL_TICKETS: Ticket[] = [];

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
