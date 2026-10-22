import React, { useState, useEffect } from 'react';
import { UserRole } from '../../types/itsm';
import { AssetAssignModal, AssetAssignPayload } from '../common/AssetAssignModal';
import { exportToCSV } from '../../utils/csvExporter';

export interface OfficeAssetRecord {
  tagNumber: string;
  name: string;
  category: 'workstation' | 'presentation' | 'peripheral' | 'network' | 'mobile';
  categoryLabel: string;
  assignedTo: string;
  userRoleDept: string;
  location: string;
  serialNumber: string;
  ipOrMacAddress?: string;
  condition: 'GRADE_A' | 'GRADE_B' | 'GRADE_C';
  status: 'ACTIVE' | 'PENDING_REGISTRATION' | 'IN_REPAIR' | 'STANDBY';
  telemetrySpecs: {
    processor: string;
    ram: string;
    storage: string;
    displayOrOptics: string;
    osVersion: string;
  };
  gaDetails: {
    roomType: 'meeting_room' | 'presentation_hall' | 'employee_desk' | 'server_room' | 'shared_facility';
    poNumber: string;
    vendor: string;
    acquisitionDate: string;
    assetValue: string;
    bastNumber?: string;
    lastPhysicalAudit: string;
  };
  managedBy: {
    itManager: string;
    generalAffairs: string;
  };
  notes?: string;
}

const INITIAL_OFFICE_ASSETS: OfficeAssetRecord[] = [
  {
    tagNumber: 'ITL-NBK-2023-88204',
    name: 'Laptop ASUS ROG Strix G16 (2024)',
    category: 'workstation',
    categoryLabel: 'Laptop & Workstation',
    assignedTo: 'Rian Anggoro',
    userRoleDept: 'FinOps & Keuangan (EMP-88204)',
    location: 'Gedung Utama, Lt. 2 - Sayap Barat Meja W-14',
    serialNumber: 'ROG-G16-992014-ID',
    ipOrMacAddress: '10.24.112.42 (DHCP Lease / VLAN-CORP)',
    condition: 'GRADE_A',
    status: 'ACTIVE',
    telemetrySpecs: {
      processor: 'Intel Core i9-13980HX (24 Cores / 32 Threads)',
      ram: '32 GB DDR5-4800 MHz Dual-Channel',
      storage: '1 TB NVMe PCIe 4.0 SSD (Free: 640 GB)',
      displayOrOptics: '16.0" QHD+ 240Hz ROG Nebula Display',
      osVersion: 'Windows 11 Enterprise x64 (Build 23H2.22631)',
    },
    gaDetails: {
      roomType: 'employee_desk',
      poNumber: 'PO-GA-2023-0188',
      vendor: 'PT Metrodata Electronics Tbk',
      acquisitionDate: '15 Jan 2023',
      assetValue: 'Rp 29.800.000',
      bastNumber: 'BAST/GA-IT/2023/042',
      lastPhysicalAudit: '12 Okt 2026',
    },
    managedBy: {
      itManager: 'Bpk. Hendra Gunawan (IT Manager - Verified)',
      generalAffairs: 'Dewi Lestari (Staf General Affairs - Verified)',
    },
    notes: 'Unit terdaftar resmi di portal CMDB. Stiker barcode fisik terverifikasi terpasang di sasis bawah.',
  },
  {
    tagNumber: 'ITL-TV-2023-072',
    name: 'Samsung Commercial Smart TV 75" 4K UHD',
    category: 'presentation',
    categoryLabel: 'Sarana Presentasi Rapat',
    assignedTo: 'Ruang Rapat Utama (Boardroom Lt. 2)',
    userRoleDept: 'Fasilitas Pertemuan & Presentasi Bersama',
    location: 'Gedung Utama, Lt. 2 - Ruang Rapat Eksekutif RR-201',
    serialNumber: 'TV-DISP-75-0842-SAM',
    ipOrMacAddress: '10.24.110.15 (Static IP / VLAN-MEDIA)',
    condition: 'GRADE_A',
    status: 'ACTIVE',
    telemetrySpecs: {
      processor: 'Quantum Processor 4K Dual-Core Video Engine',
      ram: '4 GB Internal Framebuffer System RAM',
      storage: '16 GB eMMC Solid-State Firmware Storage',
      displayOrOptics: '75" Ultra HD 4K (3840x2160 @ 60Hz), HDR10+, 500 nits',
      osVersion: 'Samsung Tizen OS 7.0 for Commercial Displays',
    },
    gaDetails: {
      roomType: 'meeting_room',
      poNumber: 'PO-GA-2023-0094',
      vendor: 'PT Samsung Electronics Indonesia',
      acquisitionDate: '20 Feb 2023',
      assetValue: 'Rp 34.500.000',
      bastNumber: 'BAST/GA-FAC/2023/019',
      lastPhysicalAudit: '15 Okt 2026',
    },
    managedBy: {
      itManager: 'Bpk. Hendra Gunawan (IT Manager - Verified)',
      generalAffairs: 'Budi Santoso (Staf General Affairs - Verified)',
    },
    notes: 'Sarana presentasi rapat harian. Dilengkapi wall-mount bracket, switcher 3x HDMI 2.1, dan Miracast/AirPlay 2 nirkabel.',
  },
  {
    tagNumber: 'ITL-PRJ-2023-019',
    name: 'Epson WUXGA 3LCD Laser Projector (5,000 Lumens)',
    category: 'presentation',
    categoryLabel: 'Sarana Presentasi Rapat',
    assignedTo: 'Ruang Rapat Serbaguna & Aula Lt. 3',
    userRoleDept: 'Fasilitas Presentasi Skala Besar & Townhall',
    location: 'Gedung Utama, Lt. 3 - Auditorium Serbaguna RR-305',
    serialNumber: 'PRJ-LASER-5K-019-EPS',
    ipOrMacAddress: '10.24.110.18 (Static IP / PJLink Utility)',
    condition: 'GRADE_A',
    status: 'ACTIVE',
    telemetrySpecs: {
      processor: 'PixelWorks Video Processor & Microcontroller 1.5GHz',
      ram: '2 GB DDR3 Scaling Memory',
      storage: '8 GB Flash Network Presentation Storage',
      displayOrOptics: 'WUXGA Native 1920x1200, 5,000 ANSI Lumens, Kontras 2.500.000:1',
      osVersion: 'Embedded Laser Engine Controller Firmware v2.10',
    },
    gaDetails: {
      roomType: 'presentation_hall',
      poNumber: 'PO-GA-2023-0112',
      vendor: 'PT Epson Indonesia Authorized Partner',
      acquisitionDate: '10 Mar 2023',
      assetValue: 'Rp 42.000.000',
      bastNumber: 'BAST/GA-FAC/2023/028',
      lastPhysicalAudit: '14 Okt 2026',
    },
    managedBy: {
      itManager: 'Bpk. Hendra Gunawan (IT Manager - Verified)',
      generalAffairs: 'Dewi Lestari (Staf General Affairs - Verified)',
    },
    notes: 'Terpasang ceiling bracket auditorium. Jam operasi laser terpakai 1.420 jam dari estimasi umur 20.000 jam.',
  },
  {
    tagNumber: 'ITL-NBK-2023-07710',
    name: 'Lenovo ThinkPad T14 Gen 3',
    category: 'workstation',
    categoryLabel: 'Laptop & Workstation',
    assignedTo: 'Siti Nurhaliza',
    userRoleDept: 'Human Capital & HR (EMP-77102)',
    location: 'Gedung Utama, Lt. 1 - Meja HC-08',
    serialNumber: 'PF-491K02-LNV',
    ipOrMacAddress: '10.24.112.88 (DHCP Lease / VLAN-CORP)',
    condition: 'GRADE_A',
    status: 'ACTIVE',
    telemetrySpecs: {
      processor: 'Intel Core i7-1260P vPro (12 Cores / 16 Threads)',
      ram: '16 GB DDR4-3200 MHz Onboard + SODIMM',
      storage: '512 GB NVMe PCIe 4.0 SSD',
      displayOrOptics: '14.0" WUXGA IPS Anti-glare 400 nits Low Power',
      osVersion: 'Windows 11 Pro 64-bit Corporate Image v23H2',
    },
    gaDetails: {
      roomType: 'employee_desk',
      poNumber: 'PO-GA-2023-0055',
      vendor: 'PT Lenovo Indonesia Partner',
      acquisitionDate: '01 Mar 2023',
      assetValue: 'Rp 22.400.000',
      bastNumber: 'BAST/GA-IT/2023/011',
      lastPhysicalAudit: '10 Okt 2026',
    },
    managedBy: {
      itManager: 'Bpk. Hendra Gunawan (IT Manager - Verified)',
      generalAffairs: 'Dewi Lestari (Staf General Affairs - Verified)',
    },
    notes: 'Baru saja tuntas perawatan penggantian thermal paste Arctic MX-6 & pembersihan heatsink via tiket #TKT-2023-0855.',
  },
  {
    tagNumber: 'ITL-PRN-2023-44102',
    name: 'HP LaserJet Enterprise MFP M630 (Network MFP)',
    category: 'peripheral',
    categoryLabel: 'Periferal Kantor',
    assignedTo: 'Subnet Cetak Bersama Lantai 2',
    userRoleDept: 'Fasilitas Cetak, Copy & Scan Seluruh Divisi',
    location: 'Gedung Utama, Lt. 2 - Koridor Tengah Printer Hub',
    serialNumber: 'PRN-ENT-M630-9941',
    ipOrMacAddress: '10.24.112.45 (Static IP / VLAN-PRINTERS)',
    condition: 'GRADE_A',
    status: 'ACTIVE',
    telemetrySpecs: {
      processor: 'ARM Dual-Core 1.2GHz Embedded Print Processor',
      ram: '1.5 GB Print Buffer Memory',
      storage: '320 GB HP Encrypted Hard Disk',
      displayOrOptics: '8.0" SVGA Color Graphic Touchscreen',
      osVersion: 'HP FutureSmart Firmware v5.6',
    },
    gaDetails: {
      roomType: 'shared_facility',
      poNumber: 'PO-GA-2022-0941',
      vendor: 'PT Astra Graphia Tbk / HP Authorized',
      acquisitionDate: '18 Nov 2022',
      assetValue: 'Rp 38.500.000',
      bastNumber: 'BAST/GA-FAC/2022/108',
      lastPhysicalAudit: '08 Okt 2026',
    },
    managedBy: {
      itManager: 'Bpk. Hendra Gunawan (IT Manager - Verified)',
      generalAffairs: 'Budi Santoso (Staf General Affairs - Verified)',
    },
    notes: 'Toner level 68%. Paper Tray 2 siap 420 lembar A4 80g. Terintegrasi kartu RFID Badge Tap untuk pencetakan dokumen rahasia.',
  },
  {
    tagNumber: 'ITL-NET-2023-11029',
    name: 'Cisco Catalyst 9200L 48-Port Switch & Aruba AP-515',
    category: 'network',
    categoryLabel: 'Infrastruktur Jaringan',
    assignedTo: 'Server Room Distribution Rack & Wi-Fi Area',
    userRoleDept: 'Infrastruktur Backbone LAN & Wi-Fi 6',
    location: 'Gedung Utama, Lt. 1 - Data Center & Network Rack 02',
    serialNumber: 'CSCO-CAT9200L-48P-JKT',
    ipOrMacAddress: '10.24.0.2 / VLAN-MGMT-1',
    condition: 'GRADE_A',
    status: 'ACTIVE',
    telemetrySpecs: {
      processor: 'Cisco UADP 2.0 Mini ASIC & Multi-Core ARM 1.4GHz',
      ram: '4 GB High-Speed Packet Buffer Memory',
      storage: '4 GB Onboard Flash Storage',
      displayOrOptics: '48x 1G PoE+ (370W Budget) + 4x 10G SFP+ Uplink',
      osVersion: 'Cisco IOS-XE Amsterdam 17.9.4a Enterprise',
    },
    gaDetails: {
      roomType: 'server_room',
      poNumber: 'PO-GA-2023-0012',
      vendor: 'PT Computrade Technology International (CTI)',
      acquisitionDate: '10 Jan 2023',
      assetValue: 'Rp 65.000.000',
      bastNumber: 'BAST/GA-IT/2023/004',
      lastPhysicalAudit: '01 Okt 2026',
    },
    managedBy: {
      itManager: 'Bpk. Hendra Gunawan (IT Manager - Verified)',
      generalAffairs: 'Budi Santoso (Staf General Affairs - Verified)',
    },
    notes: 'Infrastruktur kritikal kantor. Suhu rack 21.5°C dengan dual power supply redundant. Uptime 428 hari tanpa gangguan.',
  },
  {
    tagNumber: 'ITL-PC-2023-99104',
    name: 'Dell Precision 3660 Tower Linux Workstation',
    category: 'workstation',
    categoryLabel: 'Laptop & Workstation',
    assignedTo: 'Reza Pratama',
    userRoleDept: 'IT Operations Desk & Klinik Lab (TECH-99104)',
    location: 'Gedung Utama, Lt. 1 - Lab Teknisi Hardware Bench-01',
    serialNumber: '8K90FL2-PRECISION',
    ipOrMacAddress: '10.24.112.42 (Static IP / enp4s0)',
    condition: 'GRADE_A',
    status: 'ACTIVE',
    telemetrySpecs: {
      processor: 'AMD Ryzen 7 PRO 7840U / Intel i7-13700 16-Core',
      ram: '32 GB DDR5-4800 MHz ECC Memory',
      storage: '1 TB NVMe PCIe Gen4 M.2 SSD + 2 TB HDD',
      displayOrOptics: 'Dual 27" Dell UltraSharp QHD 2560x1440',
      osVersion: 'Ubuntu 24.04.1 LTS x86_64 (Kernel 6.8.0)',
    },
    gaDetails: {
      roomType: 'employee_desk',
      poNumber: 'PO-GA-2023-0210',
      vendor: 'PT Dell Indonesia Direct Corporate',
      acquisitionDate: '22 Apr 2023',
      assetValue: 'Rp 31.200.000',
      bastNumber: 'BAST/GA-IT/2023/058',
      lastPhysicalAudit: '16 Okt 2026',
    },
    managedBy: {
      itManager: 'Bpk. Hendra Gunawan (IT Manager - Verified)',
      generalAffairs: 'Dewi Lestari (Staf General Affairs - Verified)',
    },
    notes: 'Workstation diagnostik hardware utama lab IT Labs.',
  },
  {
    tagNumber: 'ITL-TV-2023-088',
    name: 'LG UltraFine 65" Commercial 4K Interactive Display',
    category: 'presentation',
    categoryLabel: 'Sarana Presentasi Rapat',
    assignedTo: 'Ruang Kolaborasi Tim Desain & Produk Lt. 4',
    userRoleDept: 'Sarana Presentasi & Brainstorming Tim',
    location: 'Gedung Utama, Lt. 4 - Ruang Kolaborasi RR-402',
    serialNumber: 'LG-DISP-65-8810-ID',
    ipOrMacAddress: '10.24.110.22 (Wi-Fi 6 Dedicated / VLAN-MEDIA)',
    condition: 'GRADE_A',
    status: 'ACTIVE',
    telemetrySpecs: {
      processor: 'LG Alpha 7 Gen 5 4K AI Video Processor',
      ram: '3 GB DDR4 Video Memory',
      storage: '16 GB Flash Storage',
      displayOrOptics: '65" 4K UHD (3840x2160), Anti-Glare Coating, Direct-LED',
      osVersion: 'LG webOS 23 Commercial Edition',
    },
    gaDetails: {
      roomType: 'meeting_room',
      poNumber: 'PO-GA-2023-0311',
      vendor: 'PT LG Electronics Indonesia Partner',
      acquisitionDate: '05 Jun 2023',
      assetValue: 'Rp 27.800.000',
      bastNumber: 'BAST/GA-FAC/2023/074',
      lastPhysicalAudit: '11 Okt 2026',
    },
    managedBy: {
      itManager: 'Bpk. Hendra Gunawan (IT Manager - Verified)',
      generalAffairs: 'Dewi Lestari (Staf General Affairs - Verified)',
    },
    notes: 'Digunakan untuk presentasi review sprint mingguan, screen cast laptop tim, dan demo produk.',
  },
  {
    tagNumber: 'ITL-TAB-2023-55112',
    name: 'Samsung Galaxy Tab S9 Ultra 5G (DeX Mode)',
    category: 'mobile',
    categoryLabel: 'Tablet & Smartphone',
    assignedTo: 'Putri Ananda',
    userRoleDept: 'Public Relations & CSR (EMP-55112)',
    location: 'Gedung Utama, Lt. 3 - Divisi Komunikasi Publik',
    serialNumber: 'SM-X916B-R52X801-ID',
    ipOrMacAddress: '10.24.112.92 (Wireless / 5G Enterprise APN)',
    condition: 'GRADE_A',
    status: 'ACTIVE',
    telemetrySpecs: {
      processor: 'Snapdragon 8 Gen 2 for Galaxy (8-Core 3.36 GHz)',
      ram: '12 GB LPDDR5X RAM',
      storage: '512 GB UFS 4.0 Internal Flash',
      displayOrOptics: '14.6" Dynamic AMOLED 2X 120Hz LTPO',
      osVersion: 'Android 14 (One UI 6.1 for Tablet / DeX Enabled)',
    },
    gaDetails: {
      roomType: 'employee_desk',
      poNumber: 'PO-GA-2023-0401',
      vendor: 'PT Samsung Electronics Indonesia',
      acquisitionDate: '12 Agu 2023',
      assetValue: 'Rp 21.500.000',
      bastNumber: 'BAST/GA-IT/2023/092',
      lastPhysicalAudit: '05 Okt 2026',
    },
    managedBy: {
      itManager: 'Bpk. Hendra Gunawan (IT Manager - Verified)',
      generalAffairs: 'Dewi Lestari (Staf General Affairs - Verified)',
    },
    notes: 'Dilengkapi S-Pen dan Keyboard Cover resmi untuk mobilitas media conference dan liputan korporat.',
  },
  {
    tagNumber: 'ITL-MAC-2023-44210',
    name: 'Apple MacBook Pro 16" (Apple M3 Max Chip)',
    category: 'workstation',
    categoryLabel: 'Laptop & Workstation',
    assignedTo: 'Hendra Wijaya',
    userRoleDept: 'Engineering & Dev Lead (EMP-44210)',
    location: 'Gedung Utama, Lt. 4 - Tech Core Wing',
    serialNumber: 'C02G9941M3X-APL',
    ipOrMacAddress: '10.24.112.55 (DHCP Lease / VLAN-ENG)',
    condition: 'GRADE_A',
    status: 'ACTIVE',
    telemetrySpecs: {
      processor: 'Apple M3 Max (16-Core CPU, 40-Core GPU, 16-Core Neural Engine)',
      ram: '48 GB Unified Memory (300 GB/s bandwidth)',
      storage: '1 TB PCIe High-Speed SSD',
      displayOrOptics: '16.2" Liquid Retina XDR (3456x2234 @ 120Hz ProMotion)',
      osVersion: 'macOS Sonoma 14.5 (Darwin 23.5.0)',
    },
    gaDetails: {
      roomType: 'employee_desk',
      poNumber: 'PO-GA-2023-0520',
      vendor: 'iBox / PT Erajaya Swasembada Tbk',
      acquisitionDate: '18 Nov 2023',
      assetValue: 'Rp 58.900.000',
      bastNumber: 'BAST/GA-IT/2023/118',
      lastPhysicalAudit: '09 Okt 2026',
    },
    managedBy: {
      itManager: 'Bpk. Hendra Gunawan (IT Manager - Verified)',
      generalAffairs: 'Budi Santoso (Staf General Affairs - Verified)',
    },
    notes: 'Unit engineering workstation dengan enkripsi FileVault aktif & MDM Jamf Pro enrollment.',
  },
  // PENDING REGISTRATION ASSETS (HASIL PENGAJUAN FORM TIKET KARYAWAN: "Belum Diregistrasikan (Wajib IT Manager)")
  {
    tagNumber: '[PENDING-REG] ITM-2026-091',
    name: 'Lenovo ThinkPad X1 Carbon Gen 11',
    category: 'workstation',
    categoryLabel: 'Laptop & Workstation',
    assignedTo: 'Ahmad Fauzi (Karyawan Baru)',
    userRoleDept: 'Marketing & Digital Sales (EMP-66301)',
    location: 'Gedung Utama, Lt. 2 - Meja MKT-04',
    serialNumber: 'PF-99401X-LNV-NEW',
    ipOrMacAddress: 'Belum dialokasikan (Menunggu Setup)',
    condition: 'GRADE_A',
    status: 'PENDING_REGISTRATION',
    telemetrySpecs: {
      processor: 'Intel Core i7-1365U vPro (10 Cores / 12 Threads)',
      ram: '16 GB LPDDR5-6400 MHz',
      storage: '512 GB NVMe SSD',
      displayOrOptics: '14.0" WUXGA IPS Low Power 400 nits',
      osVersion: 'Windows 11 Pro 64-bit (Factory Image)',
    },
    gaDetails: {
      roomType: 'employee_desk',
      poNumber: 'PO-GA-2026-0044',
      vendor: 'PT Lenovo Indonesia Partner',
      acquisitionDate: '19 Okt 2026',
      assetValue: 'Rp 26.500.000',
      bastNumber: 'Menunggu Pengesahan BAST',
      lastPhysicalAudit: '20 Okt 2026',
    },
    managedBy: {
      itManager: 'Menunggu Verifikasi & Tag Barcode IT Manager',
      generalAffairs: 'Dewi Lestari (Staf General Affairs - Diajukan)',
    },
    notes: 'Unit baru pengadaan karyawan baru. Diajukan melalui form tiket pengaduan dengan status [Belum Diregistrasikan (Wajib IT Manager)]. Menunggu penerbitan nomor tag CMDB permanen.',
  },
  {
    tagNumber: '[PENDING-REG] ITM-2026-044',
    name: 'BenQ Conference Laser Projector 4,500 Lumens',
    category: 'presentation',
    categoryLabel: 'Sarana Presentasi Rapat',
    assignedTo: 'Ruang Rapat Diskusi Lt. 4 (Ruang Baru)',
    userRoleDept: 'Fasilitas Presentasi Rapat & Koordinasi Tim',
    location: 'Gedung Utama, Lt. 4 - Ruang Rapat RR-406',
    serialNumber: 'BNQ-LH730-99214-ID',
    ipOrMacAddress: '10.24.110.35 (Standby)',
    condition: 'GRADE_A',
    status: 'PENDING_REGISTRATION',
    telemetrySpecs: {
      processor: 'BenQ Smart Laser Optical Processor 1.2GHz',
      ram: '2 GB DDR3 Memory',
      storage: '4 GB Embedded Storage',
      displayOrOptics: 'Full HD 1080p, 4,500 ANSI Lumens, 4LED Solid State',
      osVersion: 'BenQ Corporate Display OS v1.8',
    },
    gaDetails: {
      roomType: 'meeting_room',
      poNumber: 'PO-GA-2026-0051',
      vendor: 'PT BenQ Electronic Indonesia',
      acquisitionDate: '20 Okt 2026',
      assetValue: 'Rp 24.200.000',
      bastNumber: 'Menunggu Pengesahan BAST',
      lastPhysicalAudit: '21 Okt 2026',
    },
    managedBy: {
      itManager: 'Menunggu Verifikasi & Tag Barcode IT Manager',
      generalAffairs: 'Budi Santoso (Staf General Affairs - Diajukan)',
    },
    notes: 'Pengadaan sarana presentasi proyektor ruang rapat baru lantai 4. Menunggu validasi nomor barcode CMDB resmi dari IT Manager.',
  },
];

const STORAGE_KEY = 'bantu_teman_office_inventory_v1';

interface OfficeInventoryDatabaseViewProps {
  currentUserRole?: UserRole;
}

export const OfficeInventoryDatabaseView: React.FC<OfficeInventoryDatabaseViewProps> = ({
  currentUserRole,
}) => {
  const isGARole = currentUserRole === 'GENERAL_AFFAIRS';
  const [assets, setAssets] = useState<OfficeAssetRecord[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.error('Failed to load inventory from storage', e);
    }
    return INITIAL_OFFICE_ASSETS;
  });

  // Active Manager Persona Mode:
  // 'ALL' = Kolaborasi Terpadu (IT Manager & GA)
  // 'IT_MGR' = Sudut Pandang IT Manager (Bpk. Hendra Gunawan)
  // 'GA_STAFF' = Sudut Pandang Staf General Affairs (Dewi Lestari / Budi Santoso)
  const [activePersona, setActivePersona] = useState<'ALL' | 'IT_MGR' | 'GA_STAFF'>(
    isGARole ? 'GA_STAFF' : 'ALL'
  );

  // Filter Tab
  const [categoryFilter, setCategoryFilter] = useState<'all' | 'presentation' | 'workstation' | 'peripheral' | 'network' | 'pending'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [conditionFilter, setConditionFilter] = useState<'ALL' | 'GRADE_A' | 'GRADE_B' | 'GRADE_C'>('ALL');

  // Live Barcode Scanner / Tag Verifier
  const [barcodeInput, setBarcodeInput] = useState('ITL-NBK-2023-88204');
  const [verifiedAsset, setVerifiedAsset] = useState<OfficeAssetRecord | null>(null);

  // Selected asset for modal view
  const [selectedAssetForDetail, setSelectedAssetForDetail] = useState<OfficeAssetRecord | null>(null);
  const [selectedAssetForBarcode, setSelectedAssetForBarcode] = useState<OfficeAssetRecord | null>(null);
  const [selectedAssetForAssign, setSelectedAssetForAssign] = useState<OfficeAssetRecord | null>(null);

  // Modal Tambah Aset Baru
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newAssetForm, setNewAssetForm] = useState<Partial<OfficeAssetRecord>>({
    category: 'workstation',
    condition: 'GRADE_A',
    status: 'ACTIVE',
  });

  // Feedback Notification
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Save to localStorage helper
  const saveAssets = (newAssets: OfficeAssetRecord[]) => {
    setAssets(newAssets);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newAssets));
    } catch (e) {
      console.error('Error saving assets to localStorage', e);
    }
  };

  // Handler Penautan Aset / Mutasi Pemegang
  const handleAssignSuccess = (payload: AssetAssignPayload) => {
    const updated = assets.map((a) => {
      if (a.tagNumber === payload.assetTag) {
        return {
          ...a,
          assignedTo: payload.assignedTo,
          userRoleDept: payload.userRoleDept,
          location: payload.location,
          gaDetails: {
            ...a.gaDetails,
            bastNumber: payload.bastNumber || a.gaDetails.bastNumber,
            lastPhysicalAudit: '22 Okt 2026',
          },
          notes: payload.notes
            ? `${a.notes ? a.notes + ' | ' : ''}Mutasi: ${payload.notes}`
            : a.notes,
        };
      }
      return a;
    });

    saveAssets(updated);
    if (selectedAssetForDetail && selectedAssetForDetail.tagNumber === payload.assetTag) {
      const refreshed = updated.find((a) => a.tagNumber === payload.assetTag);
      if (refreshed) setSelectedAssetForDetail(refreshed);
    }
    showToast(`Berhasil menautkan aset ${payload.assetTag} kepada ${payload.assignedTo} (BAST: ${payload.bastNumber || '-'})`);
  };

  // Run barcode verification when input changes
  useEffect(() => {
    const q = barcodeInput.trim().toLowerCase();
    if (!q) {
      setVerifiedAsset(null);
      return;
    }
    const found = assets.find((a) => a.tagNumber.toLowerCase() === q);
    setVerifiedAsset(found || null);
  }, [barcodeInput, assets]);

  // Counts calculation
  const totalCount = assets.length;
  const presentationCount = assets.filter((a) => a.category === 'presentation').length;
  const workstationCount = assets.filter((a) => a.category === 'workstation').length;
  const peripheralNetworkCount = assets.filter((a) => a.category === 'peripheral' || a.category === 'network').length;
  const pendingCount = assets.filter((a) => a.status === 'PENDING_REGISTRATION').length;

  // Filtered Assets list
  const filteredAssets = assets.filter((item) => {
    // Category tab filter
    if (categoryFilter === 'presentation' && item.category !== 'presentation') return false;
    if (categoryFilter === 'workstation' && item.category !== 'workstation') return false;
    if (categoryFilter === 'peripheral' && item.category !== 'peripheral') return false;
    if (categoryFilter === 'network' && item.category !== 'network') return false;
    if (categoryFilter === 'pending' && item.status !== 'PENDING_REGISTRATION') return false;

    // Condition filter
    if (conditionFilter !== 'ALL' && item.condition !== conditionFilter) return false;

    // Search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const match =
        item.tagNumber.toLowerCase().includes(q) ||
        item.name.toLowerCase().includes(q) ||
        item.assignedTo.toLowerCase().includes(q) ||
        item.location.toLowerCase().includes(q) ||
        item.serialNumber.toLowerCase().includes(q) ||
        item.gaDetails.vendor.toLowerCase().includes(q);
      if (!match) return false;
    }

    return true;
  });

  // Approve a pending registration asset
  const handleApprovePendingAsset = (asset: OfficeAssetRecord) => {
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const prefix = asset.category === 'presentation' ? 'ITL-PRJ' : asset.category === 'peripheral' ? 'ITL-PRN' : 'ITL-NBK';
    const newTag = `${prefix}-2026-${randomSuffix}`;

    const updated = assets.map((a) => {
      if (a.tagNumber === asset.tagNumber) {
        return {
          ...a,
          tagNumber: newTag,
          status: 'ACTIVE' as const,
          managedBy: {
            itManager: 'Bpk. Hendra Gunawan (IT Manager - Approved & Barcoded)',
            generalAffairs: 'Dewi Lestari (Staf General Affairs - Verified)',
          },
          notes: `Aset telah disetujui & diverifikasi resmi oleh IT Manager dan Staf General Affairs pada ${new Date().toLocaleDateString('id-ID')}. Nomor tag fisik diterbitkan: ${newTag}.`,
        };
      }
      return a;
    });

    saveAssets(updated);
    showToast(`✓ Permohonan aset disetujui! Nomor tag resmi CMDB diterbitkan: ${newTag}`);
  };

  // Reset to default sample
  const handleResetDefaults = () => {
    if (window.confirm('Reset database inventaris kantor ke data master awal?')) {
      saveAssets(INITIAL_OFFICE_ASSETS);
      showToast('Database inventaris di-reset ke data master awal.');
    }
  };

  // Handle Export CSV
  const handleExportCSV = () => {
    const success = exportToCSV({
      filename: `CMDB_Inventaris_Kantor_IT_GA_${new Date().toISOString().slice(0, 10)}`,
      headers: [
        'Nomor Tag CMDB',
        'Nama Perangkat',
        'Kategori',
        'Pemegang / PIC',
        'Ruang / Lantai',
        'Serial Number',
        'Kondisi Fisik',
        'Status Operasional',
        'Vendor Pengadaan',
        'Nomor PO',
        'Nomor BAST',
        'Nilai Aset',
        'Audit Fisik Terakhir',
      ],
      rows: assets.map((a) => [
        a.tagNumber,
        a.name,
        a.categoryLabel,
        a.assignedTo,
        a.location,
        a.serialNumber,
        a.condition,
        a.status,
        a.gaDetails.vendor,
        a.gaDetails.poNumber,
        a.gaDetails.bastNumber || '-',
        a.gaDetails.assetValue,
        a.gaDetails.lastPhysicalAudit,
      ]),
    });

    if (success) {
      showToast('✓ Laporan CSV inventaris kantor berhasil diunduh (Kompatibel Excel).');
    } else {
      showToast('Gagal mengekspor data inventaris ke CSV.');
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto select-none">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#131b2e] border-2 border-[#68dba9] text-[#68dba9] px-4 py-3 rounded-xl shadow-2xl flex items-center gap-2.5 animate-fadeIn font-headline text-xs font-bold">
          <span className="material-symbols-outlined text-[20px]">check_circle</span>
          <span>{toastMessage}</span>
        </div>
      )}

      {/* TOP BANNER: HEADER & DUAL-MANAGEMENT ROLES */}
      <div className="bg-[#131b2e] border border-[#3f4850]/50 rounded-2xl p-6 shadow-xl relative overflow-hidden">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          <div className="space-y-2">
            <div className="flex items-center gap-2.5">
              <span className="w-10 h-10 rounded-xl bg-[#25a475]/20 text-[#68dba9] flex items-center justify-center border border-[#68dba9]/40 shadow-inner">
                <span className="material-symbols-outlined text-[24px]">inventory_2</span>
              </span>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="font-headline font-extrabold text-xl md:text-2xl text-[#dae2fd] tracking-tight">
                    Database Inventaris Kantor (CMDB IT & GA / HC)
                  </h1>
                  <span className="px-2.5 py-0.5 rounded text-[10px] font-code font-bold bg-[#3198dc]/20 text-[#93ccff] border border-[#93ccff]/40">
                    Dual Governance IT × GA
                  </span>
                  <span className="px-2.5 py-0.5 rounded text-[10px] font-code font-bold bg-[#68dba9]/20 text-[#68dba9] border border-[#68dba9]/40">
                    ISO 27001 & ISO 55001 Asset Mgmt
                  </span>
                </div>
                <p className="text-xs text-[#89929b] mt-0.5">
                  Tata kelola terpadu aset kantor: validasi hardware & konektivitas oleh <strong>IT Manager (Bpk. Hendra Gunawan)</strong> dan tata kelola fisik, sarana presentasi rapat, serta pengadaan oleh <strong>Staf GA / HC (Dewi Lestari & Budi Santoso)</strong>.
                </p>
              </div>
            </div>
          </div>

          {/* Action Buttons Top Right */}
          <div className="flex items-center gap-2.5 shrink-0 flex-wrap">
            <button
              type="button"
              onClick={handleExportCSV}
              className="px-3.5 py-2 rounded-xl bg-[#060e20] hover:bg-[#1e273d] text-[#bfc7d2] hover:text-[#dae2fd] font-headline text-xs font-semibold border border-[#3f4850]/60 flex items-center gap-1.5 transition-all shadow-sm cursor-pointer"
            >
              <span className="material-symbols-outlined text-[17px]">download</span>
              <span>Ekspor CSV</span>
            </button>

            <button
              type="button"
              onClick={() => setIsAddModalOpen(true)}
              className="px-4 py-2 rounded-xl bg-[#25a475] hover:bg-[#1e8b62] text-[#00311f] font-headline text-xs font-bold shadow-md shadow-[#25a475]/20 flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">add_circle</span>
              <span>Registrasi Aset Baru</span>
            </button>
          </div>
        </div>

        {/* GA Dedicated Session Banner */}
        {isGARole && (
          <div className="mt-4 p-3.5 bg-[#e0b757]/15 border border-[#e0b757]/50 rounded-xl flex items-center justify-between gap-3 text-xs text-[#ffe082]">
            <div className="flex items-center gap-2.5">
              <span className="material-symbols-outlined text-[20px] text-[#e0b757]">domain_verification</span>
              <div>
                <span className="font-headline font-bold text-[#ffe082]">
                  Sesi Aktif: Staf GA / HC & Asset Management (Dewi Lestari / Budi Santoso)
                </span>
                <p className="text-[11px] text-[#bfc7d2] font-body mt-0.5">
                  Hak kelola: Registrasi pengadaan aset kantor, audit nomor PO & BAST, pemeriksaan sarana presentasi rapat (TV & proyektor), serta pencetakan label barcode CMDB.
                </p>
              </div>
            </div>
            <span className="px-2.5 py-1 rounded-lg bg-[#e0b757]/20 border border-[#e0b757]/40 font-code font-bold text-[10px] shrink-0 text-[#ffe082]">
              RBAC: GA / HC
            </span>
          </div>
        )}

        {/* INTERACTIVE MANAGER PERSONA SELECTOR */}
        <div className="mt-5 pt-4 border-t border-[#3f4850]/40 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 text-[#bfc7d2]">
            <span className="material-symbols-outlined text-[18px] text-[#93ccff]">swap_horiz</span>
            <span className="font-headline font-bold text-xs text-[#dae2fd]">Sudut Pandang Pengelola Aktif:</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 bg-[#060e20] p-1 rounded-xl border border-[#3f4850]/60">
            <button
              type="button"
              onClick={() => setActivePersona('ALL')}
              className={`px-3 py-1.5 rounded-lg flex items-center justify-center gap-1.5 transition-all font-headline font-bold text-[11px] cursor-pointer ${
                activePersona === 'ALL'
                  ? 'bg-[#3198dc] text-[#002c47] shadow-sm'
                  : 'text-[#89929b] hover:text-[#bfc7d2]'
              }`}
            >
              <span className="material-symbols-outlined text-[15px]">groups</span>
              <span>Tampilan Kolaborasi (IT × GA)</span>
            </button>

            <button
              type="button"
              onClick={() => setActivePersona('IT_MGR')}
              className={`px-3 py-1.5 rounded-lg flex items-center justify-center gap-1.5 transition-all font-headline font-bold text-[11px] cursor-pointer ${
                activePersona === 'IT_MGR'
                  ? 'bg-[#a882ff] text-[#120826] shadow-sm'
                  : 'text-[#89929b] hover:text-[#bfc7d2]'
              }`}
            >
              <span className="material-symbols-outlined text-[15px]">verified_user</span>
              <span>Bpk. Hendra (IT Manager)</span>
            </button>

            <button
              type="button"
              onClick={() => setActivePersona('GA_STAFF')}
              className={`px-3 py-1.5 rounded-lg flex items-center justify-center gap-1.5 transition-all font-headline font-bold text-[11px] cursor-pointer ${
                activePersona === 'GA_STAFF'
                  ? 'bg-[#e0b757] text-[#2c2000] shadow-sm'
                  : 'text-[#89929b] hover:text-[#bfc7d2]'
              }`}
            >
              <span className="material-symbols-outlined text-[15px]">domain</span>
              <span>Staf GA / HC (Dewi/Budi)</span>
            </button>
          </div>
        </div>

        {/* Persona Guidance Banner */}
        <div className="mt-3 px-3.5 py-2 rounded-xl bg-[#060e20]/80 border border-[#3f4850]/40 flex items-center justify-between gap-3 text-[11px]">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[#68dba9] text-[16px]">info</span>
            <span className="text-[#bfc7d2]">
              {activePersona === 'IT_MGR' ? (
                <>
                  <strong className="text-[#c0a2ff]">Mode IT Manager:</strong> Memfokuskan audit telemetri hardware (CPU/RAM/OS), registrasi tag CMDB, alamat IP jaringan, dan approval permohonan tiket pelaporan.
                </>
              ) : activePersona === 'GA_STAFF' ? (
                <>
                  <strong className="text-[#ffe082]">Mode Staf GA / HC:</strong> Memfokuskan tata letak gedung/ruangan, sarana presentasi rapat (TV, Proyektor, Bracket), nomor PO pengadaan vendor, dan BAST serah terima fisik.
                </>
              ) : (
                <>
                  <strong className="text-[#93ccff]">Mode Kolaborasi Terpadu:</strong> Menampilkan seluruh data gabungan IT dan GA / HC secara simultan untuk akuntabilitas aset enterprise.
                </>
              )}
            </span>
          </div>
          <span className="text-[10px] font-code text-[#89929b] hidden md:inline shrink-0">
            Sinkronisasi Otomatis CMDB v2.4
          </span>
        </div>
      </div>

      {/* SECTION BARCODE VALIDATOR DIRECT MIRROR (SEPERTI PADA SCREENSHOT FORM PENGAJUAN TIKET) */}
      <div className="bg-[#171f33] border-2 border-[#3198dc]/50 rounded-2xl p-5 shadow-lg space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[#3f4850]/40">
          <div className="flex items-center gap-2.5">
            <span className="material-symbols-outlined text-[22px] text-[#93ccff]">barcode_scanner</span>
            <div>
              <span className="font-headline font-bold text-sm text-[#dae2fd] block">
                Live Barcode & Tag CMDB Validator
              </span>
              <span className="text-xs text-[#89929b]">
                Pengecekan keabsahan barcode tag fisik yang diinput karyawan pada form pengajuan tiket baru
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-code text-[#68dba9] bg-[#25a475]/15 px-2.5 py-0.5 rounded border border-[#68dba9]/30 font-bold">
              Verifikasi IT Manager (Hendra Gunawan) & GA
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
          <div className="lg:col-span-7 space-y-2">
            <label className="text-xs font-label font-medium text-[#dae2fd] flex items-center justify-between">
              <span>Masukkan atau Tempel Nomor Tag Inventaris Kantor:</span>
              {verifiedAsset ? (
                <span className="text-[11px] font-code text-[#68dba9] bg-[#25a475]/20 px-2 py-0.5 rounded border border-[#68dba9]/30 font-bold flex items-center gap-1">
                  <span className="material-symbols-outlined text-[14px]">check</span>
                  ✓ Terdaftar di Database CMDB IT & GA
                </span>
              ) : (
                <span className="text-[11px] font-code text-[#ffb4ab] bg-[#ffb4ab]/10 px-2 py-0.5 rounded border border-[#ffb4ab]/30">
                  Tag Belum Ditemukan di Database
                </span>
              )}
            </label>

            <div className="relative">
              <input
                type="text"
                value={barcodeInput}
                onChange={(e) => setBarcodeInput(e.target.value)}
                placeholder="Contoh: ITL-NBK-2023-88204 atau ITL-TV-2023-072"
                className="w-full px-4 py-2.5 rounded-xl bg-[#060e20] border-2 border-[#3198dc]/60 text-[#dae2fd] font-code text-sm focus:outline-none focus:border-[#93ccff] focus:ring-2 focus:ring-[#93ccff]/40 transition-all"
              />
              <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1.5">
                {verifiedAsset ? (
                  <span className="text-[#68dba9] text-xs font-code font-bold bg-[#25a475]/20 px-2.5 py-1 rounded-lg border border-[#68dba9]/40 flex items-center gap-1">
                    <span className="material-symbols-outlined text-[16px]">verified</span>
                    <span>Barcode Valid</span>
                  </span>
                ) : (
                  <span className="text-[#89929b] text-xs font-code flex items-center gap-1">
                    <span className="material-symbols-outlined text-[16px]">search</span>
                    <span>Cari CMDB</span>
                  </span>
                )}
              </div>
            </div>

            {/* Quick Tag Pills for Testing */}
            <div className="flex items-center gap-1.5 flex-wrap pt-1">
              <span className="text-[10px] font-code text-[#89929b]">Contoh Tag Cepat:</span>
              {['ITL-NBK-2023-88204', 'ITL-TV-2023-072', 'ITL-PRJ-2023-019', 'ITL-PRN-2023-44102'].map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setBarcodeInput(tag)}
                  className="px-2 py-0.5 rounded text-[10px] font-code bg-[#060e20] hover:bg-[#222a3d] text-[#93ccff] border border-[#3f4850]/60 transition-colors cursor-pointer"
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>

          {/* Quick Info Card for verified asset */}
          <div className="lg:col-span-5 bg-[#060e20] rounded-xl p-3.5 border border-[#3f4850]/50 min-h-[92px] flex items-center">
            {verifiedAsset ? (
              <div className="w-full space-y-1 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-headline font-bold text-[#dae2fd] truncate">{verifiedAsset.name}</span>
                  <span className="text-[10px] font-code text-[#68dba9] font-bold">{verifiedAsset.condition}</span>
                </div>
                <div className="text-[11px] text-[#bfc7d2]">
                  📍 {verifiedAsset.location}
                </div>
                <div className="text-[11px] text-[#89929b] flex items-center justify-between pt-1 border-t border-[#3f4850]/30">
                  <span>Pemegang: <strong className="text-[#dae2fd]">{verifiedAsset.assignedTo.split('(')[0]}</strong></span>
                  <button
                    type="button"
                    onClick={() => setSelectedAssetForDetail(verifiedAsset)}
                    className="text-[#93ccff] hover:underline font-bold text-[10px] flex items-center gap-0.5 cursor-pointer"
                  >
                    <span>Detail CMDB</span>
                    <span className="material-symbols-outlined text-[13px]">arrow_forward</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="text-center w-full text-xs text-[#89929b]">
                <span className="material-symbols-outlined text-[20px] text-[#89929b] block mb-1">qr_code_scanner</span>
                <span>Ketik nomor tag aset untuk melihat status kepemilikan dan verifikasi barcode.</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* KPI METRIC CARDS */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
        {/* Total Aset Terdaftar */}
        <div className="bg-[#171f33] border border-[#3f4850]/40 rounded-xl p-4 space-y-1 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-label text-[#89929b]">Total Aset CMDB</span>
            <span className="material-symbols-outlined text-[20px] text-[#93ccff]">inventory_2</span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="font-code font-extrabold text-2xl text-[#dae2fd]">{totalCount}</span>
            <span className="text-[10px] font-code text-[#68dba9]">Unit Aktif</span>
          </div>
          <p className="text-[10px] text-[#89929b] leading-tight">Terdata di CMDB IT & GA</p>
        </div>

        {/* Sarana Presentasi (TV & Proyektor) */}
        <div
          onClick={() => setCategoryFilter('presentation')}
          className={`border rounded-xl p-4 space-y-1 shadow-sm cursor-pointer transition-all ${
            categoryFilter === 'presentation'
              ? 'bg-[#3198dc]/15 border-[#93ccff] ring-1 ring-[#93ccff]/30'
              : 'bg-[#171f33] border-[#3f4850]/40 hover:border-[#89929b]'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-label text-[#89929b]">Sarana Presentasi</span>
            <span className="material-symbols-outlined text-[20px] text-[#d1c4e9]">tv</span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="font-code font-extrabold text-2xl text-[#dae2fd]">{presentationCount}</span>
            <span className="text-[10px] font-code text-[#a882ff]">TV & Proyektor</span>
          </div>
          <p className="text-[10px] text-[#89929b] leading-tight">Ruang Rapat & Aula</p>
        </div>

        {/* Workstation & Laptop */}
        <div
          onClick={() => setCategoryFilter('workstation')}
          className={`border rounded-xl p-4 space-y-1 shadow-sm cursor-pointer transition-all ${
            categoryFilter === 'workstation'
              ? 'bg-[#3198dc]/15 border-[#93ccff] ring-1 ring-[#93ccff]/30'
              : 'bg-[#171f33] border-[#3f4850]/40 hover:border-[#89929b]'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-label text-[#89929b]">Workstation & PC</span>
            <span className="material-symbols-outlined text-[20px] text-[#93ccff]">laptop_mac</span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="font-code font-extrabold text-2xl text-[#dae2fd]">{workstationCount}</span>
            <span className="text-[10px] font-code text-[#68dba9]">Unit Dinas</span>
          </div>
          <p className="text-[10px] text-[#89929b] leading-tight">Laptop & PC Karyawan</p>
        </div>

        {/* Periferal & Network */}
        <div
          onClick={() => setCategoryFilter('peripheral')}
          className={`border rounded-xl p-4 space-y-1 shadow-sm cursor-pointer transition-all ${
            categoryFilter === 'peripheral'
              ? 'bg-[#3198dc]/15 border-[#93ccff] ring-1 ring-[#93ccff]/30'
              : 'bg-[#171f33] border-[#3f4850]/40 hover:border-[#89929b]'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-label text-[#89929b]">Periferal & LAN</span>
            <span className="material-symbols-outlined text-[20px] text-[#ffe082]">print</span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="font-code font-extrabold text-2xl text-[#dae2fd]">{peripheralNetworkCount}</span>
            <span className="text-[10px] font-code text-[#ffb77c]">Unit Bersama</span>
          </div>
          <p className="text-[10px] text-[#89929b] leading-tight">Printer, Switch, AP</p>
        </div>

        {/* Permohonan Registrasi Baru (Pending) */}
        <div
          onClick={() => setCategoryFilter('pending')}
          className={`border rounded-xl p-4 space-y-1 shadow-sm cursor-pointer transition-all ${
            categoryFilter === 'pending'
              ? 'bg-[#ffb77c]/20 border-[#ffb77c] ring-1 ring-[#ffb77c]/40'
              : 'bg-[#171f33] border-[#3f4850]/40 hover:border-[#ffb77c]/60'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-label text-[#ffb77c] font-bold">Pending Registrasi</span>
            <span className="material-symbols-outlined text-[20px] text-[#ffb77c]">pending_actions</span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="font-code font-extrabold text-2xl text-[#ffb77c]">{pendingCount}</span>
            <span className="text-[10px] font-code text-[#ffb77c] animate-pulse font-bold">Wajib IT/GA</span>
          </div>
          <p className="text-[10px] text-[#89929b] leading-tight">Dari Tiket Form Karyawan</p>
        </div>
      </div>

      {/* FILTER CONTROLS & SEARCH BAR */}
      <div className="bg-[#171f33] border border-[#3f4850]/40 rounded-2xl p-4 shadow-sm space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          {/* Category Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1">
            {[
              { id: 'all', label: 'Semua Aset', count: totalCount },
              { id: 'presentation', label: '📺 Sarana Presentasi (TV & Proyektor)', count: presentationCount },
              { id: 'workstation', label: '💻 Workstation & Laptop', count: workstationCount },
              { id: 'peripheral', label: '🖨️ Periferal Kantor', count: assets.filter((a) => a.category === 'peripheral').length },
              { id: 'network', label: '🌐 Jaringan & Switch', count: assets.filter((a) => a.category === 'network').length },
              { id: 'pending', label: '⏳ Pending Verifikasi', count: pendingCount, highlight: true },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setCategoryFilter(tab.id as any)}
                className={`px-3 py-1.5 rounded-lg text-xs font-headline font-semibold transition-all shrink-0 cursor-pointer flex items-center gap-1.5 ${
                  categoryFilter === tab.id
                    ? tab.highlight
                      ? 'bg-[#ffb77c] text-[#3e2000] shadow-sm'
                      : 'bg-[#3198dc] text-[#002c47] shadow-sm'
                    : tab.highlight && tab.count > 0
                    ? 'bg-[#ffb77c]/15 text-[#ffb77c] border border-[#ffb77c]/30 hover:bg-[#ffb77c]/25'
                    : 'text-[#bfc7d2] hover:bg-[#222a3d] hover:text-[#dae2fd]'
                }`}
              >
                <span>{tab.label}</span>
                <span className="px-1.5 py-0.2 rounded text-[10px] font-code bg-black/20 font-bold">
                  {tab.count}
                </span>
              </button>
            ))}
          </div>

          {/* Condition Filter */}
          <div className="flex items-center gap-2 shrink-0">
            <span className="text-[11px] font-code text-[#89929b]">Kondisi Fisik:</span>
            <select
              value={conditionFilter}
              onChange={(e) => setConditionFilter(e.target.value as any)}
              className="bg-[#060e20] border border-[#3f4850]/60 rounded-lg px-2.5 py-1 text-xs text-[#dae2fd] font-code focus:outline-none focus:border-[#93ccff]"
            >
              <option value="ALL">Semua Grade</option>
              <option value="GRADE_A">Grade A (Sangat Baik / Baru)</option>
              <option value="GRADE_B">Grade B (Normal)</option>
              <option value="GRADE_C">Grade C (Perlu Perawatan)</option>
            </select>
          </div>
        </div>

        {/* Search Bar & Results Counter */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-[#3f4850]/30">
          <div className="relative flex-1">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-[#89929b] text-[18px]">
              search
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari berdasarkan tag, nama aset, ruangan, serial number, atau nama pemegang..."
              className="w-full pl-9 pr-4 py-2 rounded-xl bg-[#060e20] border border-[#3f4850]/60 text-xs text-[#dae2fd] placeholder-[#89929b] focus:outline-none focus:border-[#93ccff]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#89929b] hover:text-[#dae2fd] text-xs"
              >
                ✕
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 text-xs text-[#89929b] shrink-0">
            <span>Menampilkan <strong>{filteredAssets.length}</strong> dari {totalCount} aset</span>
            <button
              type="button"
              onClick={handleResetDefaults}
              className="px-2.5 py-1 rounded-lg bg-[#060e20] hover:bg-[#1a233a] text-[#89929b] hover:text-[#dae2fd] border border-[#3f4850]/50 text-[10px] font-code cursor-pointer"
            >
              Reset Data
            </button>
          </div>
        </div>
      </div>

      {/* ASSET TABLE & CARD LISTING */}
      <div className="bg-[#171f33] border border-[#3f4850]/40 rounded-2xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-[#dae2fd] border-collapse">
            <thead>
              <tr className="bg-[#0b1326] border-b border-[#3f4850]/50 text-[#89929b] font-headline font-bold text-[11px] uppercase tracking-wider">
                <th className="py-3.5 px-4">Tag Barcode CMDB</th>
                <th className="py-3.5 px-4">Nama Perangkat & Kategori</th>
                <th className="py-3.5 px-4">Penempatan Ruang & Pemegang (GA)</th>
                <th className="py-3.5 px-4">Spesifikasi Hardware & Telemetri (IT)</th>
                <th className="py-3.5 px-4">Kondisi & Status</th>
                <th className="py-3.5 px-4 text-center">Aksi Pengelolaan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#3f4850]/30 font-body">
              {filteredAssets.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-[#89929b] text-xs">
                    <span className="material-symbols-outlined text-[36px] text-[#3f4850] block mb-2">inventory_2</span>
                    Tidak ada aset yang cocok dengan kriteria pencarian atau filter yang dipilih.
                  </td>
                </tr>
              ) : (
                filteredAssets.map((asset) => {
                  const isPending = asset.status === 'PENDING_REGISTRATION';
                  const isPresentation = asset.category === 'presentation';

                  return (
                    <tr
                      key={asset.tagNumber}
                      className={`hover:bg-[#1f2942]/60 transition-colors ${
                        isPending ? 'bg-[#ffb77c]/5' : ''
                      }`}
                    >
                      {/* 1. Tag Barcode CMDB */}
                      <td className="py-3.5 px-4 align-top">
                        <div className="space-y-1">
                          <div className="flex items-center gap-1.5">
                            <span
                              className={`px-2 py-0.5 rounded font-code font-bold text-[11px] border ${
                                isPending
                                  ? 'bg-[#ffb77c]/20 text-[#ffb77c] border-[#ffb77c]/40'
                                  : 'bg-[#3198dc]/20 text-[#93ccff] border-[#93ccff]/40'
                              }`}
                            >
                              {asset.tagNumber}
                            </span>
                            {!isPending && (
                              <button
                                type="button"
                                onClick={() => setSelectedAssetForBarcode(asset)}
                                title="Lihat & Cetak Barcode Fisik"
                                className="w-6 h-6 rounded bg-[#060e20] hover:bg-[#3198dc] text-[#93ccff] hover:text-[#002c47] flex items-center justify-center border border-[#3f4850]/50 transition-all cursor-pointer"
                              >
                                <span className="material-symbols-outlined text-[14px]">qr_code</span>
                              </button>
                            )}
                          </div>
                          <span className="text-[10px] font-code text-[#89929b] block">
                            S/N: {asset.serialNumber}
                          </span>
                        </div>
                      </td>

                      {/* 2. Nama Perangkat & Kategori */}
                      <td className="py-3.5 px-4 align-top">
                        <div className="space-y-1 max-w-[260px]">
                          <div className="flex items-center gap-1.5">
                            <span
                              className={`material-symbols-outlined text-[17px] ${
                                isPresentation ? 'text-[#a882ff]' : 'text-[#93ccff]'
                              }`}
                            >
                              {isPresentation
                                ? asset.name.toLowerCase().includes('tv')
                                  ? 'tv'
                                  : 'present_to_all'
                                : asset.category === 'workstation'
                                ? 'laptop_mac'
                                : asset.category === 'peripheral'
                                ? 'print'
                                : asset.category === 'network'
                                ? 'router'
                                : 'smartphone'}
                            </span>
                            <span className="font-headline font-bold text-xs text-[#dae2fd] leading-tight">
                              {asset.name}
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span
                              className={`text-[9px] font-code px-1.5 py-0.2 rounded border font-semibold ${
                                isPresentation
                                  ? 'bg-[#7c4dff]/20 text-[#d1c4e9] border-[#7c4dff]/40'
                                  : 'bg-[#222a3d] text-[#89929b] border-[#3f4850]/50'
                              }`}
                            >
                              {asset.categoryLabel}
                            </span>
                            {isPresentation && (
                              <span className="text-[9px] font-code px-1.5 py-0.2 rounded bg-[#3198dc]/20 text-[#93ccff] border border-[#93ccff]/30 font-bold">
                                Sarana Rapat
                              </span>
                            )}
                          </div>
                        </div>
                      </td>

                      {/* 3. Penempatan Ruang & Pemegang (GA) */}
                      <td className="py-3.5 px-4 align-top">
                        <div className="space-y-1 max-w-[240px]">
                          <div className="flex items-center gap-1.5 text-xs text-[#dae2fd] font-semibold">
                            <span className="material-symbols-outlined text-[15px] text-[#e0b757]">location_on</span>
                            <span className="truncate">{asset.assignedTo}</span>
                          </div>
                          <p className="text-[11px] text-[#89929b] leading-tight">
                            {asset.location}
                          </p>
                          <div className="text-[10px] font-code text-[#bfc7d2] pt-0.5">
                            PO: <span className="text-[#89929b]">{asset.gaDetails.poNumber}</span> • Vendor: <span className="text-[#89929b]">{asset.gaDetails.vendor.split(' ')[1] || asset.gaDetails.vendor}</span>
                          </div>
                        </div>
                      </td>

                      {/* 4. Spesifikasi Hardware & Telemetri (IT) */}
                      <td className="py-3.5 px-4 align-top">
                        <div className="space-y-0.5 text-[11px] font-code text-[#bfc7d2] max-w-[260px]">
                          <div className="truncate text-[#dae2fd]">
                            ⚙️ {asset.telemetrySpecs.processor}
                          </div>
                          <div className="text-[#89929b] truncate">
                            💾 {asset.telemetrySpecs.ram} • {asset.telemetrySpecs.storage}
                          </div>
                          <div className="text-[#89929b] truncate">
                            🖥️ {asset.telemetrySpecs.displayOrOptics}
                          </div>
                          {asset.ipOrMacAddress && (
                            <div className="text-[10px] text-[#68dba9] truncate">
                              🌐 {asset.ipOrMacAddress}
                            </div>
                          )}
                        </div>
                      </td>

                      {/* 5. Kondisi & Status */}
                      <td className="py-3.5 px-4 align-top">
                        <div className="space-y-1.5">
                          <div>
                            {isPending ? (
                              <span className="px-2 py-0.5 rounded text-[10px] font-code font-bold bg-[#ffb77c]/20 text-[#ffb77c] border border-[#ffb77c]/40 flex items-center gap-1 w-fit">
                                <span className="w-1.5 h-1.5 rounded-full bg-[#ffb77c] animate-pulse"></span>
                                <span>Pending Approval</span>
                              </span>
                            ) : (
                              <span className="px-2 py-0.5 rounded text-[10px] font-code font-bold bg-[#25a475]/20 text-[#68dba9] border border-[#68dba9]/30 flex items-center gap-1 w-fit">
                                <span className="w-1.5 h-1.5 rounded-full bg-[#68dba9]"></span>
                                <span>Terdaftar Aktif</span>
                              </span>
                            )}
                          </div>
                          <span
                            className={`px-1.5 py-0.2 rounded text-[10px] font-code font-bold block w-fit border ${
                              asset.condition === 'GRADE_A'
                                ? 'bg-[#3198dc]/15 text-[#93ccff] border-[#93ccff]/30'
                                : asset.condition === 'GRADE_B'
                                ? 'bg-[#e0b757]/15 text-[#e0b757] border-[#e0b757]/30'
                                : 'bg-[#ffb4ab]/15 text-[#ffb4ab] border-[#ffb4ab]/30'
                            }`}
                          >
                            {asset.condition === 'GRADE_A' ? 'Grade A (Prima)' : asset.condition === 'GRADE_B' ? 'Grade B (Normal)' : 'Grade C (Perlu Servis)'}
                          </span>
                        </div>
                      </td>

                      {/* 6. Aksi Pengelolaan */}
                      <td className="py-3.5 px-4 align-top text-center">
                        <div className="flex flex-col gap-1.5 items-center justify-center">
                          {isPending ? (
                            <button
                              type="button"
                              onClick={() => handleApprovePendingAsset(asset)}
                              className="px-3 py-1 rounded-lg bg-[#ffb77c] hover:bg-[#ffa756] text-[#3e2000] font-headline text-[11px] font-bold shadow-sm flex items-center gap-1 cursor-pointer transition-all"
                            >
                              <span className="material-symbols-outlined text-[14px]">verified</span>
                              <span>Setujui & Buat Tag</span>
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setSelectedAssetForDetail(asset)}
                              className="px-3 py-1 rounded-lg bg-[#222a3d] hover:bg-[#3198dc] text-[#93ccff] hover:text-[#002c47] font-headline text-[11px] font-bold border border-[#3f4850]/60 flex items-center gap-1 cursor-pointer transition-all"
                            >
                              <span className="material-symbols-outlined text-[14px]">visibility</span>
                              <span>Rincian CMDB</span>
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => setSelectedAssetForBarcode(asset)}
                            className="px-2.5 py-0.5 rounded text-[10px] font-code text-[#bfc7d2] hover:text-[#dae2fd] hover:bg-[#060e20] flex items-center gap-1 cursor-pointer"
                          >
                            <span className="material-symbols-outlined text-[13px]">print</span>
                            <span>Cetak Barcode</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => setSelectedAssetForAssign(asset)}
                            className="px-2.5 py-0.5 rounded text-[10px] font-headline text-[#93ccff] hover:text-[#dae2fd] hover:bg-[#3198dc]/20 border border-[#3198dc]/30 flex items-center gap-1 cursor-pointer transition-all"
                            title="Tautkan pemegang / mutasi lokasi aset"
                          >
                            <span className="material-symbols-outlined text-[13px]">person_add</span>
                            <span>Tautkan</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL 1: RINCIAN ASET LENGKAP & AUDIT TRAIL CMDB */}
      {selectedAssetForDetail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#060e20]/80 backdrop-blur-md animate-fadeIn">
          <div className="w-full max-w-3xl bg-[#131b2e] border border-[#3f4850] rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            {/* Header Modal */}
            <div className="px-6 py-4 border-b border-[#3f4850]/50 bg-[#0b1326] flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="w-9 h-9 rounded-xl bg-[#3198dc]/20 text-[#93ccff] flex items-center justify-center border border-[#93ccff]/30">
                  <span className="material-symbols-outlined text-[20px]">devices</span>
                </span>
                <div>
                  <h3 className="font-headline font-bold text-base text-[#dae2fd]">
                    Detail Identitas Aset CMDB: {selectedAssetForDetail.tagNumber}
                  </h3>
                  <span className="text-xs text-[#89929b]">
                    Data Verifikasi Bersama IT Operations Manager & Staf General Affairs
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedAssetForDetail(null)}
                className="w-8 h-8 rounded-lg bg-[#060e20] hover:bg-[#222a3d] text-[#89929b] hover:text-[#dae2fd] flex items-center justify-center border border-[#3f4850]/50 cursor-pointer text-sm"
              >
                ✕
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto space-y-5 text-xs">
              {/* Top Banner Tag & Kondisi */}
              <div className="p-4 rounded-xl bg-[#060e20] border border-[#3198dc]/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-1 rounded-md text-sm font-code font-bold bg-[#3198dc]/20 text-[#93ccff] border border-[#93ccff]/40">
                      {selectedAssetForDetail.tagNumber}
                    </span>
                    <span className="px-2 py-0.5 rounded text-[11px] font-code font-bold bg-[#25a475]/20 text-[#68dba9] border border-[#68dba9]/30">
                      ✓ Terdaftar di Database CMDB IT & GA
                    </span>
                  </div>
                  <h4 className="font-headline font-bold text-sm text-[#dae2fd] mt-2">
                    {selectedAssetForDetail.name}
                  </h4>
                  <p className="text-[#89929b] text-xs">Serial Number: {selectedAssetForDetail.serialNumber}</p>
                </div>

                <div className="flex sm:flex-col items-center sm:items-end justify-between gap-1 shrink-0">
                  <span className="px-2.5 py-1 rounded text-xs font-code font-bold bg-[#e0b757]/20 text-[#ffe082] border border-[#e0b757]/40">
                    {selectedAssetForDetail.condition}
                  </span>
                  <span className="text-[10px] text-[#89929b]">Audit: {selectedAssetForDetail.gaDetails.lastPhysicalAudit}</span>
                </div>
              </div>

              {/* Grid 2 Kolom: Kolom IT Manager vs Kolom General Affairs */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Kolom Kiri: Verifikasi IT Manager */}
                <div className="bg-[#0b1326] p-4 rounded-xl border border-[#a882ff]/30 space-y-3">
                  <div className="flex items-center gap-2 pb-2 border-b border-[#3f4850]/40 text-[#c0a2ff]">
                    <span className="material-symbols-outlined text-[18px]">verified_user</span>
                    <span className="font-headline font-bold text-xs">Bidang Tata Kelola IT Manager</span>
                  </div>
                  <div className="space-y-2 text-[11px]">
                    <div>
                      <span className="text-[#89929b] block">Processor / Core Engine:</span>
                      <span className="font-code text-[#dae2fd]">{selectedAssetForDetail.telemetrySpecs.processor}</span>
                    </div>
                    <div>
                      <span className="text-[#89929b] block">Memory & Storage:</span>
                      <span className="font-code text-[#dae2fd]">{selectedAssetForDetail.telemetrySpecs.ram} • {selectedAssetForDetail.telemetrySpecs.storage}</span>
                    </div>
                    <div>
                      <span className="text-[#89929b] block">Layar / Optik Tampilan:</span>
                      <span className="font-code text-[#dae2fd]">{selectedAssetForDetail.telemetrySpecs.displayOrOptics}</span>
                    </div>
                    <div>
                      <span className="text-[#89929b] block">Sistem Operasi / Firmware:</span>
                      <span className="font-code text-[#68dba9]">{selectedAssetForDetail.telemetrySpecs.osVersion}</span>
                    </div>
                    <div>
                      <span className="text-[#89929b] block">Alamat Jaringan / IP VLAN:</span>
                      <span className="font-code text-[#93ccff]">{selectedAssetForDetail.ipOrMacAddress || 'Dynamic IP'}</span>
                    </div>
                    <div className="pt-2 border-t border-[#3f4850]/30 text-[10px] text-[#89929b]">
                      Diverifikasi: <strong className="text-[#c0a2ff]">{selectedAssetForDetail.managedBy.itManager}</strong>
                    </div>
                  </div>
                </div>

                {/* Kolom Kanan: Verifikasi Staf General Affairs */}
                <div className="bg-[#0b1326] p-4 rounded-xl border border-[#e0b757]/30 space-y-3">
                  <div className="flex items-center gap-2 pb-2 border-b border-[#3f4850]/40 text-[#ffe082]">
                    <span className="material-symbols-outlined text-[18px]">domain</span>
                    <span className="font-headline font-bold text-xs">Bidang Tata Kelola GA / HC</span>
                  </div>
                  <div className="space-y-2 text-[11px]">
                    <div>
                      <span className="text-[#89929b] block">Penanggung Jawab / Pemegang:</span>
                      <span className="font-bold text-[#dae2fd]">{selectedAssetForDetail.assignedTo}</span>
                    </div>
                    <div>
                      <span className="text-[#89929b] block">Lokasi Fisik Ruangan / Lantai:</span>
                      <span className="text-[#dae2fd]">{selectedAssetForDetail.location}</span>
                    </div>
                    <div>
                      <span className="text-[#89929b] block">Nomor PO & Vendor Pengadaan:</span>
                      <span className="font-code text-[#ffe082]">{selectedAssetForDetail.gaDetails.poNumber}</span> • <span className="text-[#dae2fd]">{selectedAssetForDetail.gaDetails.vendor}</span>
                    </div>
                    <div>
                      <span className="text-[#89929b] block">Tanggal Pembelian & Nilai Aset:</span>
                      <span className="text-[#dae2fd]">{selectedAssetForDetail.gaDetails.acquisitionDate} ({selectedAssetForDetail.gaDetails.assetValue})</span>
                    </div>
                    <div>
                      <span className="text-[#89929b] block">Berita Acara Serah Terima (BAST):</span>
                      <span className="font-code text-[#dae2fd]">{selectedAssetForDetail.gaDetails.bastNumber || 'BAST Terverifikasi'}</span>
                    </div>
                    <div className="pt-2 border-t border-[#3f4850]/30 text-[10px] text-[#89929b]">
                      Diverifikasi: <strong className="text-[#ffe082]">{selectedAssetForDetail.managedBy.generalAffairs}</strong>
                    </div>
                  </div>
                </div>
              </div>

              {/* Catatan Khusus */}
              {selectedAssetForDetail.notes && (
                <div className="p-3.5 rounded-xl bg-[#060e20] border border-[#3f4850]/40 space-y-1">
                  <span className="text-[10px] font-code text-[#89929b] uppercase font-bold">Catatan Inventaris & Riwayat Operasional:</span>
                  <p className="text-xs text-[#bfc7d2] leading-relaxed">{selectedAssetForDetail.notes}</p>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-3.5 border-t border-[#3f4850]/50 bg-[#0b1326] flex items-center justify-between">
              <span className="text-[11px] font-code text-[#89929b]">
                Status Barcode: <strong className="text-[#68dba9]">Valid di CMDB</strong>
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const target = selectedAssetForDetail;
                    setSelectedAssetForAssign(target);
                  }}
                  className="px-3.5 py-1.5 rounded-xl bg-[#3198dc]/20 hover:bg-[#3198dc] text-[#93ccff] hover:text-[#002c47] font-headline text-xs font-bold border border-[#3198dc]/50 flex items-center gap-1.5 transition-all cursor-pointer"
                >
                  <span className="material-symbols-outlined text-sm">swap_horiz</span>
                  <span>Tautkan / Pindahkan Aset</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const target = selectedAssetForDetail;
                    setSelectedAssetForDetail(null);
                    setSelectedAssetForBarcode(target);
                  }}
                  className="px-3.5 py-1.5 rounded-xl bg-[#222a3d] hover:bg-[#3198dc] text-[#93ccff] hover:text-[#002c47] font-headline text-xs font-bold border border-[#3f4850]/60 flex items-center gap-1.5 transition-all cursor-pointer"
                >
                  <span className="material-symbols-outlined text-sm">print</span>
                  <span>Cetak Stiker Barcode</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedAssetForDetail(null)}
                  className="px-4 py-1.5 rounded-xl bg-[#060e20] hover:bg-[#1a233a] text-[#bfc7d2] hover:text-[#dae2fd] font-headline text-xs font-bold border border-[#3f4850]/50 cursor-pointer"
                >
                  Tutup
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: CETAK STIKER BARCODE FISIK CMDB */}
      {selectedAssetForBarcode && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#060e20]/80 backdrop-blur-md animate-fadeIn">
          <div className="w-full max-w-md bg-[#131b2e] border border-[#3f4850] rounded-2xl shadow-2xl overflow-hidden flex flex-col">
            <div className="px-5 py-3.5 border-b border-[#3f4850]/50 bg-[#0b1326] flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-headline font-bold text-[#dae2fd]">
                <span className="material-symbols-outlined text-[#93ccff] text-[18px]">print</span>
                <span>Preview Stiker Barcode Fisik CMDB</span>
              </div>
              <button
                type="button"
                onClick={() => setSelectedAssetForBarcode(null)}
                className="text-[#89929b] hover:text-[#dae2fd] text-xs cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="p-6 space-y-5 text-center">
              <p className="text-xs text-[#bfc7d2]">
                Stiker barcode ini dicetak dan ditempelkan langsung pada sasis fisik unit oleh tim General Affairs dan di-scan verifikasi oleh IT Operations.
              </p>

              {/* Simulasi Stiker Barcode Fisik Kantor (Tampilan Stiker Perak Anti-Koyak) */}
              <div className="bg-gradient-to-b from-[#e6ebf5] to-[#c5d0e3] text-[#060e20] p-4 rounded-xl border-2 border-[#dae2fd] shadow-xl text-left space-y-2 select-text font-sans">
                <div className="flex items-center justify-between border-b border-[#060e20]/20 pb-1.5">
                  <div className="flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-[16px] text-[#002c47]">business</span>
                    <span className="font-extrabold text-[11px] tracking-tight text-[#002c47]">IT LABS × GA / HC</span>
                  </div>
                  <span className="text-[9px] font-bold text-[#002c47] px-1 bg-white/70 rounded">CMDB TAG</span>
                </div>

                <div className="text-center py-2 space-y-1">
                  <span className="font-extrabold font-mono text-xl tracking-widest text-[#001f3f] block">
                    {selectedAssetForBarcode.tagNumber}
                  </span>
                  {/* Simulasi Garis Barcode */}
                  <div className="h-8 w-4/5 mx-auto bg-repeat-x flex items-center justify-center tracking-tighter text-[9px] font-mono text-[#001f3f]/60 border-y border-[#001f3f]/30">
                    ||||| | |||| ||| |||||| | ||||| || |||||| | |||| ||
                  </div>
                  <span className="text-[9px] font-mono font-semibold text-[#001f3f] block">
                    S/N: {selectedAssetForBarcode.serialNumber}
                  </span>
                </div>

                <div className="border-t border-[#060e20]/20 pt-1.5 text-[9px] leading-tight text-[#002c47] flex items-center justify-between">
                  <div>
                    <span className="font-bold block truncate max-w-[200px]">{selectedAssetForBarcode.name}</span>
                    <span className="text-[#002c47]/80 block truncate max-w-[200px]">{selectedAssetForBarcode.location}</span>
                  </div>
                  <span className="text-[8px] font-mono text-right text-[#002c47]/70">
                    Valid CMDB<br />2026-ITSM
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    showToast(`✓ Mencetak stiker barcode CMDB untuk ${selectedAssetForBarcode.tagNumber}...`);
                    setSelectedAssetForBarcode(null);
                  }}
                  className="px-5 py-2 rounded-xl bg-[#3198dc] hover:bg-[#2080c0] text-[#002c47] font-headline text-xs font-bold shadow-lg flex items-center gap-1.5 cursor-pointer transition-all"
                >
                  <span className="material-symbols-outlined text-[17px]">print</span>
                  <span>Kirim ke Printer Barcode Zebra</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedAssetForBarcode(null)}
                  className="px-3.5 py-2 rounded-xl bg-[#060e20] hover:bg-[#1e273d] text-[#bfc7d2] font-headline text-xs font-bold border border-[#3f4850]/60 cursor-pointer"
                >
                  Tutup
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 3: REGISTRASI ASET BARU (KOLABORASI IT × GA) */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#060e20]/80 backdrop-blur-md animate-fadeIn">
          <div className="w-full max-w-2xl bg-[#131b2e] border border-[#3f4850] rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="px-6 py-4 border-b border-[#3f4850]/50 bg-[#0b1326] flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-headline font-bold text-[#dae2fd]">
                <span className="material-symbols-outlined text-[#68dba9] text-[20px]">add_box</span>
                <span>Registrasi Aset Baru ke CMDB (IT × GA / HC)</span>
              </div>
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                className="text-[#89929b] hover:text-[#dae2fd] text-xs cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                const randomId = Math.floor(1000 + Math.random() * 9000);
                const tagGen = newAssetForm.tagNumber || `ITL-AST-2026-${randomId}`;
                const newAsset: OfficeAssetRecord = {
                  tagNumber: tagGen,
                  name: newAssetForm.name || 'Unit Baru Kantor',
                  category: newAssetForm.category || 'workstation',
                  categoryLabel:
                    newAssetForm.category === 'presentation'
                      ? 'Sarana Presentasi Rapat'
                      : newAssetForm.category === 'peripheral'
                      ? 'Periferal Kantor'
                      : newAssetForm.category === 'network'
                      ? 'Infrastruktur Jaringan'
                      : 'Laptop & Workstation',
                  assignedTo: newAssetForm.assignedTo || 'Karyawan / Ruang Rapat',
                  userRoleDept: newAssetForm.userRoleDept || 'Divisi Operasional',
                  location: newAssetForm.location || 'Gedung Utama, Lt. 2',
                  serialNumber: newAssetForm.serialNumber || `SN-${randomId}-NEW`,
                  condition: (newAssetForm.condition as any) || 'GRADE_A',
                  status: 'ACTIVE',
                  telemetrySpecs: {
                    processor: 'Multi-Core Enterprise Processor',
                    ram: '16 GB RAM',
                    storage: '512 GB SSD Storage',
                    displayOrOptics: 'Display Output Ready',
                    osVersion: 'Corporate Verified OS / Firmware',
                  },
                  gaDetails: {
                    roomType: 'meeting_room',
                    poNumber: newAssetForm.gaDetails?.poNumber || `PO-GA-2026-${randomId}`,
                    vendor: newAssetForm.gaDetails?.vendor || 'Vendor Terdaftar GA',
                    acquisitionDate: new Date().toLocaleDateString('id-ID'),
                    assetValue: newAssetForm.gaDetails?.assetValue || 'Rp 15.000.000',
                    lastPhysicalAudit: new Date().toLocaleDateString('id-ID'),
                  },
                  managedBy: {
                    itManager: 'Bpk. Hendra Gunawan (IT Manager - Approved)',
                    generalAffairs: 'Dewi Lestari (Staf General Affairs - Verified)',
                  },
                  notes: 'Aset baru berhasil didaftarkan langsung ke portal CMDB bersama.',
                };

                saveAssets([newAsset, ...assets]);
                setIsAddModalOpen(false);
                showToast(`✓ Aset baru berhasil didaftarkan ke CMDB: ${tagGen}`);
              }}
              className="p-6 overflow-y-auto space-y-4 text-xs"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-label font-medium text-[#dae2fd] block mb-1">
                    Nama / Tipe Aset Perangkat <span className="text-[#ffb4ab]">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: Smart TV LG 65 / Laptop ThinkPad X1"
                    onChange={(e) => setNewAssetForm({ ...newAssetForm, name: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#060e20] border border-[#3f4850]/70 text-[#dae2fd] focus:outline-none focus:border-[#93ccff]"
                  />
                </div>

                <div>
                  <label className="text-xs font-label font-medium text-[#dae2fd] block mb-1">
                    Kategori Sarana / Perangkat <span className="text-[#ffb4ab]">*</span>
                  </label>
                  <select
                    value={newAssetForm.category}
                    onChange={(e) => setNewAssetForm({ ...newAssetForm, category: e.target.value as any })}
                    className="w-full px-3 py-2 rounded-xl bg-[#060e20] border border-[#3f4850]/70 text-[#dae2fd] focus:outline-none focus:border-[#93ccff]"
                  >
                    <option value="presentation">Sarana Presentasi Rapat (TV, Proyektor)</option>
                    <option value="workstation">Laptop / Desktop PC Workstation</option>
                    <option value="peripheral">Periferal Cetak / Scanner Kantor</option>
                    <option value="network">Infrastruktur Jaringan (Switch, AP)</option>
                    <option value="mobile">Tablet & Handphone Dinas</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-label font-medium text-[#dae2fd] block mb-1">
                    Serial Number / IMEI Hardware <span className="text-[#ffb4ab]">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: 8K90FL2 / TV-65-8842"
                    onChange={(e) => setNewAssetForm({ ...newAssetForm, serialNumber: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#060e20] border border-[#3f4850]/70 text-[#dae2fd] font-code focus:outline-none focus:border-[#93ccff]"
                  />
                </div>

                <div>
                  <label className="text-xs font-label font-medium text-[#dae2fd] block mb-1">
                    Nomor Tag CMDB (Opsional, kosongkan untuk auto-generate)
                  </label>
                  <input
                    type="text"
                    placeholder="Contoh: ITL-TV-2026-099"
                    onChange={(e) => setNewAssetForm({ ...newAssetForm, tagNumber: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#060e20] border border-[#3f4850]/70 text-[#dae2fd] font-code focus:outline-none focus:border-[#93ccff]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-label font-medium text-[#dae2fd] block mb-1">
                    Lokasi Penempatan Ruangan / Lantai (GA) <span className="text-[#ffb4ab]">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: Gedung Utama, Lt. 3 - Ruang Rapat RR-302"
                    onChange={(e) => setNewAssetForm({ ...newAssetForm, location: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#060e20] border border-[#3f4850]/70 text-[#dae2fd] focus:outline-none focus:border-[#93ccff]"
                  />
                </div>

                <div>
                  <label className="text-xs font-label font-medium text-[#dae2fd] block mb-1">
                    Pemegang / Penanggung Jawab Ruangan <span className="text-[#ffb4ab]">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: Ruang Rapat Utama / Siti Nurhaliza (HR)"
                    onChange={(e) => setNewAssetForm({ ...newAssetForm, assignedTo: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#060e20] border border-[#3f4850]/70 text-[#dae2fd] focus:outline-none focus:border-[#93ccff]"
                  />
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-[#060e20] border border-[#3f4850]/50 space-y-2">
                <span className="text-[10px] font-code text-[#68dba9] font-bold block">
                  Persetujuan Kolaborasi Bersama:
                </span>
                <p className="text-[11px] text-[#bfc7d2] leading-relaxed">
                  Pendaftaran aset baru ini akan langsung disetujui bersama oleh <strong>IT Operations Manager</strong> (validasi spesifikasi & sistem) serta <strong>Staf General Affairs</strong> (validasi fisik & penempatan gedung), dan nomor barcode CMDB resmi diterbitkan otomatis.
                </p>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#3f4850]/30">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-[#060e20] hover:bg-[#1e273d] text-[#bfc7d2] font-headline text-xs font-bold border border-[#3f4850]/50 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#25a475] hover:bg-[#1e8b62] text-[#00311f] font-headline text-xs font-bold shadow-lg cursor-pointer"
                >
                  Daftarkan ke CMDB
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 4: PENAUTAN ASET & BAST MUTASI */}
      <AssetAssignModal
        isOpen={Boolean(selectedAssetForAssign)}
        onClose={() => setSelectedAssetForAssign(null)}
        asset={selectedAssetForAssign}
        mode="reassign_asset"
        onAssignSuccess={handleAssignSuccess}
      />
    </div>
  );
};
