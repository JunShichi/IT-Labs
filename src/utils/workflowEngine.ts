import { Ticket, WorkflowStep, RCAAnalysis } from '../types/itsm';
import { WORKFLOW_STEPS_0842 } from '../data/mockData';

// 0. WORKFLOW SPECIFIC: Penggantian Thermal Paste & Pembersihan Kipas Workstation Overheating
export const WORKFLOW_STEPS_THERMAL_PASTE: WorkflowStep[] = [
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

export const RCA_THERMAL_PASTE: RCAAnalysis = {
  rootCause:
    'Degradasi dan pump-out effect pada thermal interface material (TIM) silikon bawaan pabrik yang telah mengering dan mengeras pasca 24 bulan pemakaian operasional rendering intensif, diperparah oleh akumulasi serat debu mikro pada fin radiator heatpipe tembaga. Akibatnya, thermal conductivity turun drastis dari 8.5 W/mK menjadi < 1.2 W/mK, memicu CPU Package temp melonjak hingga 94.8°C dan mengaktifkan proteksi thermal throttling (PROCHOT CPU frequency cut 45%).',
  confidence: '98.6% Match',
  model: 'IT-Clinic HardwareTelemetry Analyzer v3.1 (Thermodynamic & Acoustic Core)',
  targetSubsystem: 'Laptop ThinkPad T14 Gen 3 (LNV-T14-2023-088) • Heatpipe & Fan Assembly (FRU: 5H40X89412)',
  recommendation:
    'Lakukan pembongkaran casing dan heatsink sesuai standar ESD, bersihkan residu thermal paste kering dengan Isopropyl Alkohol 99.8%, bersihkan sirip radiator kipas, aplikasikan thermal paste non-konduktif performa tinggi (Arctic MX-6), dan lakukan burn-in stress test beban penuh selama 15 menit.',
  telemetryLogs: [
    { time: '10:20:15', tag: '[HW-PROBE]', message: 'Suhu core CPU 1: 94.2°C, Core 2: 95.1°C, Core 3: 93.8°C. Rata-rata 94.8°C.', type: 'system' },
    { time: '10:20:45', tag: '[THROTTLE]', message: 'PROCHOT interrupt trigger. CPU frequency throttled down from 4.2 GHz to 1.8 GHz.', type: 'ai' },
    { time: '10:21:10', tag: '[FAN-RPM]', message: 'Blower fan running at 4,820 RPM max speed. Acoustic sensor recorded 48.5 dB whine noise.', type: 'tech' },
    { time: '11:20:00', tag: '[PASS-VERIFY]', message: 'Post-service test: Temp dropped to 62.4°C under 100% load. Acoustic 26 dB.', type: 'live' },
  ],
};

// 1. WORKFLOW SPECIFIC: Layar Flickering / Blackout / Display / HDMI / GPU
export const WORKFLOW_STEPS_FLICKERING: WorkflowStep[] = [
  {
    stepNumber: 1,
    title: 'Diagnostik Signal Loopback HDMI & Verifikasi EDID Handshake',
    description: 'Menguji integritas transmisi paket data digital TMDS clock, deteksi hot-plug (HPD) pin 19, dan validasi paket handshake EDID antara GPU internal dan display eksternal.',
    type: 'Hardware Bus Probe',
    status: 'COMPLETED',
    timestamp: '10:15 WIB',
    estimatedMinutes: 3,
    risk: 'Rendah (Read-only)',
    targetHost: 'Display Bus: HDMI 2.1 (Bus 0)',
    logSnippet: 'EDID handshake timeout after 240ms on hot-plug detection pin 19. TMDS clock jitter detected.',
    attachments: [{ name: 'edid_telemetry_dump.bin', size: '32 KB', verified: true }],
  },
  {
    stepNumber: 2,
    title: 'Rollback & Clean Reinstall Driver GPU Diskrit via DDU (Safe Mode)',
    description: 'Mengeksekusi pembersihan total cache shader yang korup pasca Windows Update dan memasang OEM WHQL certified graphics driver package.',
    type: 'Driver Patch Script',
    status: 'COMPLETED',
    timestamp: '10:24 WIB',
    estimatedMinutes: 8,
    risk: 'Sedang (Display Restart)',
    targetHost: 'OS: Windows 11 Corp Image',
    logSnippet: 'pnputil /delete-driver oem142.inf /uninstall /force. Clean install WHQL v537.58 successful.',
    attachments: [{ name: 'driver_install_log.txt', size: '115 KB', verified: true }],
  },
  {
    stepNumber: 3,
    title: 'Konfigurasi Refresh Rate Panel (60Hz Static) & Disable VRR / G-Sync',
    description: 'Mengunci display adapter profile pada resolusi native 1080p/4K 60Hz static untuk mencegah desinkronisasi panel saat koneksi proyektor/monitor ruang rapat.',
    type: 'Display Config CLI',
    status: 'COMPLETED',
    timestamp: '10:35 WIB',
    estimatedMinutes: 4,
    risk: 'Rendah',
    targetHost: 'Display Subsystem Engine',
    logSnippet: 'Set-DisplayResolution -RefreshRate 60 -StrictTiming true applied.',
    attachments: [{ name: 'display_profile_config.xml', size: '18 KB', verified: true }],
  },
  {
    stepNumber: 4,
    title: 'Stress Test GPU Rendering & Verifikasi Dual-Screen Multi-Monitor',
    description: 'Menjalankan loop benchmark rendering grafis FurMark 4K selama 5 menit untuk memastikan kestabilan tegangan VRAM dan mengeliminasi gejala flickering layar.',
    type: 'Final Verification',
    status: 'PENDING',
    timestamp: '10:42 WIB',
    estimatedMinutes: 5,
    risk: 'Rendah',
    targetHost: 'Workstation Client',
    logSnippet: 'Thermal 68°C stable, 0 frame drops across 18,000 frames. 0 blackout events recorded.',
    attachments: [{ name: 'stress_test_graph.png', size: '340 KB', verified: true }],
  },
];

export const RCA_FLICKERING: RCAAnalysis = {
  rootCause:
    'Handshake TMDS/eDP desynchronization & timing mismatch refresh rate (60Hz vs dynamic variable refresh rate) pasca update display driver grafis. Saat port HDMI eksternal dicolokkan ke monitor/proyektor, negoisasi EDID gagal mempertahankan clock frequency stabil, memicu GPU switching collision (Intel Iris Xe / Nvidia RTX) dan menyebabkan blackout & kedipan (flickering) layar acak.',
  confidence: '97.2% Match',
  model: 'IT-Clinic DeepDiagnostics v2.4 (Display & Bus Matrix)',
  targetSubsystem: 'Workstation ThinkPad P1 Gen 5 • Port HDMI 2.1 / Nvidia RTX GPU',
  recommendation:
    'Lakukan pengujian integritas pin TMDS port HDMI, rollback & clean re-install paket driver grafis OEM WHQL tersertifikasi, kunci display timing profile ke 60Hz static, serta jalankan stress test multi-monitor rendering.',
  telemetryLogs: [
    { time: '10:15:02', tag: '[EDID-BUS]', message: 'Query EDID payload over I2C bus: checksum valid, supported timing 1920x1080@60Hz, 3840x2160@30Hz.', type: 'system' },
    { time: '10:15:30', tag: '[DRIVER-LOG]', message: 'Kernel-PnP warning event 411: Display driver nvldumdx.dll failed to transition power state D0.', type: 'ai' },
    { time: '10:16:12', tag: '[TMDS-CLK]', message: 'TMDS clock jitter detected on HDMI Pin 19 (HPD) exceeding ±15ppm tolerance.', type: 'tech' },
    { time: '10:16:45', tag: '[LIVE-NOW]', message: 'GPU switching interrupt hook: Intel Iris Xe -> Nvidia RTX A4000 frame drops recorded.', type: 'live' },
  ],
};

// 2. WORKFLOW SPECIFIC: Printer Jam & Spooler
export const WORKFLOW_STEPS_PRINTER: WorkflowStep[] = [
  {
    stepNumber: 1,
    title: 'Isolasi Print Spooler Server & Purge Antrean Dokumen Macet',
    description: 'Menghentikan service Spooler Windows Print Server sementara untuk menghapus file SHD/SPL yang corrupt akibat paper jam.',
    type: 'Remote Service CLI',
    status: 'COMPLETED',
    timestamp: '09:18 WIB',
    estimatedMinutes: 3,
    risk: 'Rendah',
    targetHost: 'Print Server: PRN-SRV-01',
    logSnippet: 'net stop spooler; Remove-Item C:\\Windows\\System32\\spool\\PRINTERS\\* -Force; net start spooler',
    attachments: [{ name: 'spooler_purge.log', size: '12 KB', verified: true }],
  },
  {
    stepNumber: 2,
    title: 'Pembersihan Mekanis Pickup Roller & Optical Sensor Paper Path Tray 2',
    description: 'Membersihkan akumulasi residu toner dan debu kertas pada rol penarik karet dengan larutan isopropyl alkohol 99%.',
    type: 'Hardware Maintenance',
    status: 'COMPLETED',
    timestamp: '09:30 WIB',
    estimatedMinutes: 10,
    risk: 'Rendah (Physical)',
    targetHost: 'HP LaserJet Enterprise (PRN-FL3-012)',
    logSnippet: 'Roller friction test: 98% grip restored. Optical photo-interrupter sensor cleared of obstruction.',
    attachments: [{ name: 'maintenance_checklist.pdf', size: '85 KB', verified: true }],
  },
  {
    stepNumber: 3,
    title: 'Uji Cetak Duplex 20 Halaman & Kalibrasi Penjajaran Kertas',
    description: 'Menjalankan diagnostik internal engine test print 20 halaman duplex untuk memverifikasi kelancaran jalur feed kertas.',
    type: 'Final Verification',
    status: 'PENDING',
    timestamp: '09:42 WIB',
    estimatedMinutes: 5,
    risk: 'Rendah',
    targetHost: 'Printer Endpoint',
    logSnippet: 'Test print 20/20 pages completed with zero misfeed errors. Page registration tolerance: 0.2mm.',
    attachments: [{ name: 'test_print_scan.png', size: '190 KB', verified: true }],
  },
];

export const RCA_PRINTER: RCAAnalysis = {
  rootCause:
    'Sensor optik paper path terhalang residu mikro-partikel kertas dan roller feed pickup tray 2 mengalami slip mekanis, memicu error hardware 13.02 yang menyebabkan print spooler server korporat menahan antrean cetak batch slip pajak.',
  confidence: '95.1% Match',
  model: 'IT-Clinic DeepDiagnostics v2.4 (Peripheral Optics & Mechanical)',
  targetSubsystem: 'Unit Printer HP LaserJet Enterprise (PRN-FL3-012) • Tray 2 Pickup Assembly',
  recommendation:
    'Purge spooler queue di print server, bersihkan rol penarik kertas serta optik sensor dari residu, lalu jalankan kalibrasi uji cetak duplex.',
};

// 3. WORKFLOW SPECIFIC: Wifi / Network RTO
export const WORKFLOW_STEPS_WIFI: WorkflowStep[] = [
  {
    stepNumber: 1,
    title: 'Analisis Spektrum Radio Frequency (RF) & Pemindaian Noise Floor',
    description: 'Memeriksa level saturasi spektrum frekuensi 2.4GHz dan 5GHz di Ruang Rapat Direksi menggunakan analyzer Cisco DNA Spaces.',
    type: 'RF Spectrum Probe',
    status: 'COMPLETED',
    timestamp: '09:35 WIB',
    estimatedMinutes: 4,
    risk: 'Rendah (Passive)',
    targetHost: 'Cisco AP-CISCO-EXEC-05',
    logSnippet: 'Co-channel interference index: 88%. Channel 36 saturated by rogue personal hotspots.',
    attachments: [{ name: 'rf_heat_map.png', size: '520 KB', verified: true }],
  },
  {
    stepNumber: 2,
    title: 'Re-alokasi Dynamic Channel Assignment (DCA) pada Cisco Controller',
    description: 'Memindahkan alokasi frekuensi radio AP ke channel 149 (UNII-3 Clean Band) dan mengoptimalkan Transmit Power Control (TPC).',
    type: 'Network Controller CLI',
    status: 'COMPLETED',
    timestamp: '09:44 WIB',
    estimatedMinutes: 3,
    risk: 'Sedang (Brief Re-association)',
    targetHost: 'WLC: Cisco Catalyst 9800',
    logSnippet: 'Radio 5GHz shifted to Ch 149 (80MHz width). Tx power optimized to level 3 (14 dBm).',
    attachments: [{ name: 'wlc_channel_plan.log', size: '28 KB', verified: true }],
  },
  {
    stepNumber: 3,
    title: 'Continuous Synthetic Ping 1000 Paket & Validasi Bandwidth Video Call',
    description: 'Melakukan stress test ICMP ping 1000 paket dan throughput test UDP ke gateway korporat untuk menjamin kelancaran Zoom Meeting.',
    type: 'Final Verification',
    status: 'PENDING',
    timestamp: '09:50 WIB',
    estimatedMinutes: 4,
    risk: 'Rendah',
    targetHost: 'AP-CISCO-EXEC-05 Endpoint',
    logSnippet: 'Packet loss: 0.0%, average latency: 4ms, jitter: 1.1ms. Ready for Board of Directors session.',
    attachments: [{ name: 'latency_benchmark.pdf', size: '140 KB', verified: true }],
  },
];

export const RCA_WIFI: RCAAnalysis = {
  rootCause:
    'Saturasi radio frekuensi kanal 5GHz mencapai 88% dengan co-channel interference tinggi pada BSSID Ruang Rapat Direksi akibat kepadatan sinyal perangkat BYOD dan tethering personal, memicu packet loss 65% dan lonjakan latency.',
  confidence: '96.8% Match',
  model: 'IT-Clinic DeepDiagnostics v2.4 (Wireless & RF Mesh)',
  targetSubsystem: 'Access Point Cisco Catalyst 9120AX (AP-CISCO-EXEC-05)',
  recommendation:
    'Jalankan Dynamic Channel Assignment (DCA) ke kanal UNII-3 bersih, sesuaikan batas daya transmisi (TPC), dan aktifkan band steering 5GHz.',
};

// 4. WORKFLOW SPECIFIC: SAP ERP Deadlock
export const WORKFLOW_STEPS_SAP_DEADLOCK: WorkflowStep[] = [
  {
    stepNumber: 1,
    title: 'Analisis Enqueue Lock di Transaksi SM12 & Identifikasi Holding Work Process',
    description: 'Memeriksa session lock pada tabel FAGLFLEXA di SAP Central Instance untuk menemukan thread proses yang menggantung.',
    type: 'SAP Kernel Diagnostic',
    status: 'COMPLETED',
    timestamp: '09:02 WIB',
    estimatedMinutes: 3,
    risk: 'Rendah (Read-only)',
    targetHost: 'SAP-PRD-APP02 (CI-00)',
    logSnippet: 'Lock argument FAGLFLEXA-2025-01 held by user WP_DIA_14 (PID 88421). Idle for 42 minutes.',
    attachments: [{ name: 'sm12_lock_dump.txt', size: '44 KB', verified: true }],
  },
  {
    stepNumber: 2,
    title: 'Release Exclusive Lock Table FAGLFLEXA & Kill Idle RFC Session ID',
    description: 'Melepaskan thread lock session yang mengunci modul General Ledger tanpa mempengaruhi koneksi modul SAP transaksional lainnya.',
    type: 'ABAP Engine CLI',
    status: 'COMPLETED',
    timestamp: '09:10 WIB',
    estimatedMinutes: 4,
    risk: 'Sedang (Kernel Op)',
    targetHost: 'SAP S/4HANA App Node',
    logSnippet: 'sapcontrol -nr 00 -function KillProcess PID 88421. Table lock released successfully.',
    attachments: [{ name: 'rfc_release_confirm.log', size: '18 KB', verified: true }],
  },
  {
    stepNumber: 3,
    title: 'Re-trigger Batch Posting Jurnal Penutupan FinOps & Verifikasi Balance',
    description: 'Mengeksekusi ulang job batch posting jurnal transaksi bulanan dan memastikan konsistensi saldo di tabel pembukuan GL.',
    type: 'Final Verification',
    status: 'PENDING',
    timestamp: '09:18 WIB',
    estimatedMinutes: 5,
    risk: 'Rendah',
    targetHost: 'SAP Database Node 01',
    logSnippet: 'Job FAGL_POST_BATCH completed with Return Code 0. 1,420 transactions successfully committed.',
    attachments: [{ name: 'batch_post_receipt.pdf', size: '210 KB', verified: true }],
  },
];

export const RCA_SAP_DEADLOCK: RCAAnalysis = {
  rootCause:
    'RFC deadlock exclusive lock table FAGLFLEXA akibat sesi background job yang menggantung (hanging session ID 88421) pada application server SAP-PRD-APP02, memicu error RFC_DEADLOCK_EXCLUSIVE_LOCK_TABLE saat closing bulanan.',
  confidence: '97.5% Match',
  model: 'IT-Clinic DeepDiagnostics v2.4 (ERP & Database Core)',
  targetSubsystem: 'SAP S/4HANA Central Instance (SAP-PRD-APP02)',
  recommendation:
    'Lepaskan exclusive lock via transaksi SM12, terminasi thread idle RFC session, dan jalankan ulang batch posting job dengan pemantauan saldo.',
};

// 5. WORKFLOW SPECIFIC: Microsoft Outlook Corrupt OST
export const WORKFLOW_STEPS_OUTLOOK: WorkflowStep[] = [
  {
    stepNumber: 1,
    title: 'Backup Profile Mail & Jalankan Diagnostic Repair Tool ScanPST',
    description: 'Membuat snapshot arsip email lokal klien dan mengeksekusi ScanPST untuk memulihkan struktur MAPI file OST yang korup.',
    type: 'Data Integrity Scan',
    status: 'COMPLETED',
    timestamp: '09:45 WIB',
    estimatedMinutes: 6,
    risk: 'Rendah (Read-only Backup)',
    targetHost: 'Endpoint: ITL-DT-2022-1088',
    logSnippet: 'ScanPST: 14 corrupted header blocks detected in Outlook.ost and repaired successfully.',
    attachments: [{ name: 'scanpst_report.log', size: '36 KB', verified: true }],
  },
  {
    stepNumber: 2,
    title: 'Regenerasi Unduhan Offline Address Book (OAB) dari Exchange Hybrid Server',
    description: 'Menghapus cache OAB lama dan memicu download sinkronisasi penuh Global Address List terbaru dari Exchange Online.',
    type: 'MAPI Cache Sync',
    status: 'COMPLETED',
    timestamp: '09:55 WIB',
    estimatedMinutes: 4,
    risk: 'Rendah',
    targetHost: 'Exchange Online Tenant',
    logSnippet: 'OAB version 4 full download completed (18MB). Error 0x8004010F cleared.',
    attachments: [{ name: 'oab_sync_metrics.xml', size: '19 KB', verified: true }],
  },
  {
    stepNumber: 3,
    title: 'Uji Sinkronisasi Send/Receive & Verifikasi Update Global Address List',
    description: 'Mengirimkan pesan uji coba loopback email dan memastikan status seluruh folder berstatus "All folders are up to date".',
    type: 'Final Verification',
    status: 'PENDING',
    timestamp: '10:05 WIB',
    estimatedMinutes: 3,
    risk: 'Rendah',
    targetHost: 'Microsoft 365 Outlook Client',
    logSnippet: 'Sync status: Connected to Microsoft Exchange. Send/Receive completed with 0 errors.',
    attachments: [{ name: 'outlook_sync_success.png', size: '160 KB', verified: true }],
  },
];

export const RCA_OUTLOOK: RCAAnalysis = {
  rootCause:
    'Offline Address Book (OAB) mengalami korupsi header pasca restrukturisasi organisasi Active Directory, menyebabkan kegagalan proses sinkronisasi MAPI dan memunculkan kode error 0x8004010F saat pengiriman email.',
  confidence: '94.2% Match',
  model: 'IT-Clinic DeepDiagnostics v2.4 (Client Messaging & Exchange)',
  targetSubsystem: 'Microsoft 365 Desktop Client (ITL-DT-2022-1088)',
  recommendation:
    'Lakukan scan & perbaikan file OST, hapus cache OAB lama, dan paksa unduh full address list dari Exchange server.',
};

// Helper to determine ticket type
export function isFlickeringOrDisplayTicket(ticket: Ticket): boolean {
  const combined = `${ticket.title} ${ticket.description} ${ticket.device} ${ticket.category}`.toLowerCase();
  return (
    combined.includes('flicker') ||
    combined.includes('kedip') ||
    combined.includes('blackout') ||
    combined.includes('layar') ||
    combined.includes('hdmi') ||
    combined.includes('edid') ||
    combined.includes('display') ||
    combined.includes('proyektor') ||
    combined.includes('monitor eksternal')
  );
}

export function isPrinterTicket(ticket: Ticket): boolean {
  const combined = `${ticket.title} ${ticket.description} ${ticket.device}`.toLowerCase();
  return combined.includes('printer') || combined.includes('cetak') || combined.includes('spooler') || combined.includes('roller');
}

export function isWifiTicket(ticket: Ticket): boolean {
  const combined = `${ticket.title} ${ticket.description} ${ticket.device}`.toLowerCase();
  return combined.includes('wifi') || combined.includes('router') || combined.includes('access point') || combined.includes('rto') || combined.includes('cisco');
}

export function isSapDeadlockTicket(ticket: Ticket): boolean {
  const combined = `${ticket.title} ${ticket.description}`.toLowerCase();
  return combined.includes('faglflexa') || combined.includes('deadlock') || combined.includes('batch posting') || combined.includes('sap s/4hana');
}

export function isSapVpnTicket(ticket: Ticket): boolean {
  const combined = `${ticket.title} ${ticket.description}`.toLowerCase();
  return combined.includes('globalprotect') || combined.includes('sertifikat ssl') || combined.includes('ca-bundle') || combined.includes('paloalto');
}

export function isOutlookTicket(ticket: Ticket): boolean {
  const combined = `${ticket.title} ${ticket.description}`.toLowerCase();
  return combined.includes('outlook') || combined.includes('ost') || combined.includes('0x8004010f') || combined.includes('email');
}

export function isThermalPasteTicket(ticket: Ticket): boolean {
  const combined = `${ticket.title} ${ticket.description} ${ticket.category} ${ticket.device}`.toLowerCase();
  return (
    combined.includes('thermal paste') ||
    combined.includes('thermal') ||
    combined.includes('overheat') ||
    combined.includes('kipas') ||
    combined.includes('suhu') ||
    combined.includes('throttling')
  );
}

// Generate tailored workflow steps for any ticket
export function getTicketWorkflow(ticket: Ticket): WorkflowStep[] {
  // If ticket explicitly has customized steps, use them
  if (ticket.workflowSteps && ticket.workflowSteps.length > 0) {
    return ticket.workflowSteps;
  }

  // 0. Thermal Paste & Overheating Workstation
  if (isThermalPasteTicket(ticket)) {
    return WORKFLOW_STEPS_THERMAL_PASTE;
  }

  // 1. Layar flickering / Display issues
  if (isFlickeringOrDisplayTicket(ticket)) {
    return WORKFLOW_STEPS_FLICKERING;
  }

  // 2. Printer / Paper jam
  if (isPrinterTicket(ticket)) {
    return WORKFLOW_STEPS_PRINTER;
  }

  // 3. Wifi / Router
  if (isWifiTicket(ticket)) {
    return WORKFLOW_STEPS_WIFI;
  }

  // 4. SAP S/4HANA Deadlock
  if (isSapDeadlockTicket(ticket)) {
    return WORKFLOW_STEPS_SAP_DEADLOCK;
  }

  // 5. SAP GlobalProtect VPN
  if (isSapVpnTicket(ticket)) {
    return WORKFLOW_STEPS_0842;
  }

  // 6. Outlook OST
  if (isOutlookTicket(ticket)) {
    return WORKFLOW_STEPS_OUTLOOK;
  }

  // Dynamic fallback for any other ticket:
  return [
    {
      stepNumber: 1,
      title: `Diagnostik Awal & Verifikasi Telemetri Endpoint (${ticket.device})`,
      description: `Menjalankan automated telemetry probe untuk memeriksa status koneksi, integritas sistem, dan log anomali terkait kendala "${ticket.title}".`,
      type: 'Auto-Diagnostic',
      status: 'COMPLETED',
      timestamp: 'Baru Saja',
      estimatedMinutes: 3,
      risk: 'Rendah (Read-only)',
      targetHost: ticket.assetTag || 'Workstation Karyawan',
      logSnippet: `Endpoint probe responded. Incident scope verified for category: ${ticket.category}.`,
      attachments: [{ name: 'telemetry_probe.log', size: '24 KB', verified: true }],
    },
    {
      stepNumber: 2,
      title: `Remediasi Teknis & Konfigurasi Sistem (${ticket.category})`,
      description: `Mengeksekusi langkah perbaikan deterministik dan sinkronisasi parameter layanan untuk mengatasi gejala yang dilaporkan oleh ${ticket.submitterName}.`,
      type: 'Remediation Runbook',
      status: 'PENDING',
      timestamp: 'Dalam Antrean',
      estimatedMinutes: 6,
      risk: 'Sedang',
      targetHost: ticket.assetTag || 'Central Host',
      logSnippet: 'Remediation script queued for dispatch by assigned technician.',
      attachments: [{ name: 'execution_plan.pdf', size: '75 KB', verified: true }],
    },
    {
      stepNumber: 3,
      title: 'Uji Fungsionalitas Menyeluruh & Validasi Bersama Klien',
      description: `Melakukan verifikasi hasil perbaikan pada endpoint target guna memastikan fungsionalitas normal dan kesesuaian SLA operasional.`,
      type: 'Final Verification',
      status: 'PENDING',
      timestamp: 'Tahap Akhir',
      estimatedMinutes: 4,
      risk: 'Rendah',
      targetHost: 'Target Client Endpoint',
      logSnippet: 'Awaiting technician execution and client functional acceptance sign-off.',
      attachments: [{ name: 'verification_checklist.png', size: '180 KB', verified: true }],
    },
  ];
}

// Generate tailored Root Cause Analysis (RCA) for any ticket
export function getTicketRCA(ticket: Ticket): RCAAnalysis {
  if (ticket.rcaAnalysis) {
    return ticket.rcaAnalysis;
  }

  if (isThermalPasteTicket(ticket)) {
    return RCA_THERMAL_PASTE;
  }

  if (isFlickeringOrDisplayTicket(ticket)) {
    return RCA_FLICKERING;
  }

  if (isPrinterTicket(ticket)) {
    return RCA_PRINTER;
  }

  if (isWifiTicket(ticket)) {
    return RCA_WIFI;
  }

  if (isSapDeadlockTicket(ticket)) {
    return RCA_SAP_DEADLOCK;
  }

  if (isSapVpnTicket(ticket)) {
    return {
      rootCause:
        'Koneksi terputus akibat kedaluwarsa sertifikat SSL intermediate pada gateway GlobalProtect PaloAlto subnet 10.24.12.0/24. Host klien menolak TLS handshake mutual auth.',
      confidence: '98.2% Match',
      model: 'IT-Clinic DeepDiagnostics v2.4 (Network SecOps Matrix)',
      targetSubsystem: 'Gateway PaloAlto DC-JKT (10.24.12.0/24) • Port 443 / IPSec',
      recommendation:
        'Validasi keabsahan root CA cert, jalankan runbook sinkronisasi CA-bundle gateway PaloAlto, lakukan flush DNS stack, dan verifikasi TCP handshake.',
    };
  }

  if (isOutlookTicket(ticket)) {
    return RCA_OUTLOOK;
  }

  // Default dynamic RCA
  return {
    rootCause: `Analisis telemetri mendeteksi kegagalan sinkronisasi atau anomali operasional pada "${ticket.device}" (${ticket.assetTag}) dalam kategori ${ticket.category}. Masalah terkonfirmasi dari laporan kronologi pelapor: "${ticket.description.slice(0, 120)}..."`,
    confidence: ticket.aiConfidence || '93.5% Match',
    model: 'IT-Clinic DeepDiagnostics v2.4 (ITSM Multi-Vector Engine)',
    targetSubsystem: `${ticket.device} (${ticket.assetTag})`,
    recommendation:
      'Tinjau parameter rantai langkah remediasi otomatis, konfirmasi kepatuhan terhadap standar operasional prosedur (SOP), dan lakukan pengujian sebelum sign-off klien.',
  };
}
