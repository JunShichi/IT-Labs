import React, { useState, useEffect } from 'react';
import { Ticket, TicketPriority, DeviceSpecification, DevicePlatform, DeviceFormFactor, UserProfile } from '../../types/itsm';
import {
  getDeviceSpecification,
  detectClientDeviceEnvironment,
  detectDeviceResolutionMode,
  FORM_FACTOR_OPTIONS,
  extractHardwareSerialOrImei,
} from '../../utils/deviceSpecsHelper';
import { DeviceSpecificationModal } from '../common/DeviceSpecificationModal';
import { IT_STAFF_MEMBERS, ITStaffMember } from '../../data/mockData';
import { detectDuplicateTicket, DuplicateDetectionResult } from '../../utils/duplicateDetector';

interface CreateTicketFormProps {
  onSubmitSuccess: (ticketData: {
    referenceCode: string;
    title: string;
    category: string;
    device: string;
    assetTag: string;
    ownership: string;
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
    isEmergencyTechnicianIntake?: boolean;
    assignedTechnician?: {
      name: string;
      role: string;
      avatar: string;
      nik: string;
    };
  }) => void;
  onCancel: () => void;
  isTechnicianEmergencyMode?: boolean;
  technicianUser?: UserProfile;
  existingTickets?: Ticket[];
}

export const CreateTicketForm: React.FC<CreateTicketFormProps> = ({
  onSubmitSuccess,
  onCancel,
  isTechnicianEmergencyMode = false,
  technicianUser,
  existingTickets,
}) => {
  // Status resolusi layar viewport
  const [viewportWidth, setViewportWidth] = useState<number>(
    typeof window !== 'undefined' ? window.innerWidth : 1280
  );
  const [viewportHeight, setViewportHeight] = useState<number>(
    typeof window !== 'undefined' ? window.innerHeight : 800
  );

  useEffect(() => {
    const handleResize = () => {
      setViewportWidth(window.innerWidth);
      setViewportHeight(window.innerHeight);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const resolutionMode = detectDeviceResolutionMode(viewportWidth);
  const clientEnv = detectClientDeviceEnvironment(viewportWidth);

  // Inisialisasi form factor dinamis dari resolusi / user-agent
  const initialFormFactor: 'laptop' | 'pc' | 'smartphone' | 'tablet' =
    clientEnv.recommendedFormFactor === 'pc'
      ? 'pc'
      : clientEnv.recommendedFormFactor === 'tablet'
      ? 'tablet'
      : clientEnv.recommendedFormFactor === 'smartphone'
      ? 'smartphone'
      : 'laptop';

  // State pemilihan form factor dinamis (Laptop / PC / Handphone / Tablet)
  const [activeFormFactor, setActiveFormFactor] = useState<'laptop' | 'pc' | 'smartphone' | 'tablet'>(initialFormFactor);
  const [activePlatform, setActivePlatform] = useState<DevicePlatform>(() => clientEnv.recommendedPlatform);
  
  // Slot pemilihan perangkat: 'active_detected' (unit kerja aktif) | 'tv' | 'projector' | 'printer' | 'router'
  const [selectedDeviceSlot, setSelectedDeviceSlot] = useState<
    'active_detected' | 'tv' | 'projector' | 'printer' | 'router'
  >('active_detected');

  const [category, setCategory] = useState<'hardware_network' | 'software' | 'access_account' | 'support_user'>('hardware_network');
  const [ownership, setOwnership] = useState<'company_asset' | 'byod' | 'other_device'>('company_asset');
  const [otherDeviceName, setOtherDeviceName] = useState('');
  const [otherDevicePlatform, setOtherDevicePlatform] = useState<DevicePlatform>('other');

  // Status Registrasi Tag Inventaris Kantor (khusus company_asset): 'registered' | 'pending_registration'
  const [tagRegStatus, setTagRegStatus] = useState<'registered' | 'pending_registration'>('registered');
  const [customAssetTag, setCustomAssetTag] = useState<string>(() => FORM_FACTOR_OPTIONS[initialFormFactor].defaultAssetTag);

  const [title, setTitle] = useState('');
  const [realityDescription, setRealityDescription] = useState('');
  const [expectationDescription, setExpectationDescription] = useState('');
  const [urgency, setUrgency] = useState<TicketPriority>('P3');
  const [attachedFile, setAttachedFile] = useState<{ name: string; size: string } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selfResolved, setSelfResolved] = useState(false);
  const [showSpecModal, setShowSpecModal] = useState(false);
  const [copiedNotification, setCopiedNotification] = useState<string | null>(null);

  // State Deteksi Duplikasi Tiket (Live Duplicate Prevention)
  const [isDuplicateConfirmModalOpen, setIsDuplicateConfirmModalOpen] = useState(false);
  const [bypassDuplicateWarning, setBypassDuplicateWarning] = useState(false);

  // Data Master Karyawan Terdaftar di Sistem
  const REGISTERED_EMPLOYEES = [
    { name: 'Rian Anggoro', division: 'FinOps & Keuangan', nik: 'EMP-88204' },
    { name: 'Siti Nurhaliza', division: 'Human Capital & HR', nik: 'EMP-77102' },
    { name: 'Dewi Lestari', division: 'Human Capital & General Affairs', nik: 'GA-55409' },
    { name: 'Budi Santoso', division: 'Human Capital & General Affairs', nik: 'GA-33105' },
    { name: 'Ibu Ratna Paramitha', division: 'Human Capital & General Affairs', nik: 'HC-00105' },
    { name: 'Ahmad Fauzi', division: 'Human Capital & General Affairs', nik: 'GA-22108' },
    { name: 'Hendra Wijaya', division: 'Engineering & Dev', nik: 'EMP-44210' },
    { name: 'Maya Indah', division: 'Legal & Compliance', nik: 'EMP-22108' },
    { name: 'Kevin Pratama', division: 'Business Intelligence & Data', nik: 'EMP-11904' },
    { name: 'Putri Ananda', division: 'Public Relations & CSR', nik: 'EMP-55112' },
    { name: 'Dimas Wicaksono', division: 'Enterprise Sales', nik: 'EMP-66290' },
  ];

  // State Identitas Karyawan Pelapor (Workspace Teknisi)
  // Nama: input sendiri / manual dengan search otomatis dari yang terdaftar di sistem
  // Bidang Pekerjaan: otomatis dari pencarian nama karena sudah terdaftar di sistem
  const [reporterName, setReporterName] = useState('Rian Anggoro');
  const [reporterDivision, setReporterDivision] = useState('FinOps & Keuangan (EMP-88204)');
  const [reporterNik, setReporterNik] = useState('EMP-88204');
  const [isReporterDropdownOpen, setIsReporterDropdownOpen] = useState(false);

  // Helper pencarian live karyawan
  const handleReporterNameChange = (val: string) => {
    setReporterName(val);
    setIsReporterDropdownOpen(true);
    // Cek apakah ada kecocokan nama langsung (case-insensitive) di sistem
    const matched = REGISTERED_EMPLOYEES.find(
      (emp) => emp.name.toLowerCase() === val.trim().toLowerCase()
    );
    if (matched) {
      setReporterDivision(`${matched.division} (${matched.nik})`);
      setReporterNik(matched.nik);
    }
  };

  const handleSelectEmployee = (emp: { name: string; division: string; nik: string }) => {
    setReporterName(emp.name);
    setReporterDivision(`${emp.division} (${emp.nik})`);
    setReporterNik(emp.nik);
    setIsReporterDropdownOpen(false);
  };

  // Filter karyawan yang cocok untuk dropdown
  const filteredEmployees = REGISTERED_EMPLOYEES.filter((emp) => {
    if (!reporterName) return true;
    const q = reporterName.toLowerCase();
    return (
      emp.name.toLowerCase().includes(q) ||
      emp.division.toLowerCase().includes(q) ||
      emp.nik.toLowerCase().includes(q)
    );
  });

  const matchedEmployee = REGISTERED_EMPLOYEES.find(
    (emp) => emp.name.toLowerCase() === reporterName.trim().toLowerCase()
  );

  // Filter pilihan staf IT yang bisa menangani tiket (kecuali IT Manager)
  const AVAILABLE_IT_STAFF = IT_STAFF_MEMBERS.filter((s) => !s.isManager);
  const [selectedTechnicianPIC, setSelectedTechnicianPIC] = useState<ITStaffMember>(() => {
    const matched = AVAILABLE_IT_STAFF.find((s) => s.name === technicianUser?.name);
    return matched || AVAILABLE_IT_STAFF[0];
  });

  // Kategori Perangkat & Konektivitas menentukan visibilitas pemilihan perangkat dan status kepemilikan aset
  const isHardwareCategory = category === 'hardware_network';

  // Handler saat beralih form factor dinamis (Laptop, PC, Handphone, Tablet)
  const handleSelectFormFactor = (ff: 'laptop' | 'pc' | 'smartphone' | 'tablet') => {
    setActiveFormFactor(ff);
    const defPlat = FORM_FACTOR_OPTIONS[ff].defaultPlatform;
    setActivePlatform(defPlat);
    if (tagRegStatus === 'registered') {
      setCustomAssetTag(FORM_FACTOR_OPTIONS[ff].defaultAssetTag);
    }
  };

  // Handler saat beralih varian OS / Platform
  const handleSelectPlatformVariant = (plat: DevicePlatform) => {
    setActivePlatform(plat);
  };

  // Copy helper untuk S/N atau IMEI
  const handleCopyText = (val: string) => {
    navigator.clipboard.writeText(val);
    setCopiedNotification(val);
    setTimeout(() => setCopiedNotification(null), 2500);
  };

  // Spesifikasi aktif perangkat yang terdeteksi
  const activeDetectedSpec = getDeviceSpecification(activePlatform);
  const activeHardwareIdentity = extractHardwareSerialOrImei(activeDetectedSpec);

  // Perangkat aktif yang sedang dimuat
  const getDynamicDeviceName = () => {
    if (selectedDeviceSlot === 'tv') return 'Smart TV / Display Ruang Rapat';
    if (selectedDeviceSlot === 'projector') return 'Proyektor Ruang Rapat & Presentasi';
    if (selectedDeviceSlot === 'printer') return 'Printer Jaringan Multi-fungsi';
    if (selectedDeviceSlot === 'router') return 'Router & Core Switch Jaringan';
    const foundPlatform = FORM_FACTOR_OPTIONS[activeFormFactor].platforms.find((p) => p.platform === activePlatform);
    return foundPlatform ? foundPlatform.modelName : activeDetectedSpec.modelName;
  };

  const currentDeviceName = getDynamicDeviceName();
  const device = currentDeviceName;
  const assetTag = tagRegStatus === 'pending_registration' ? '[MENUNGGU REGISTRASI IT MANAGER]' : customAssetTag;

  const detectedSpec: DeviceSpecification =
    selectedDeviceSlot === 'tv'
      ? getDeviceSpecification('Smart TV Display', customAssetTag)
      : selectedDeviceSlot === 'projector'
      ? getDeviceSpecification('Proyektor Ruang Rapat', customAssetTag)
      : selectedDeviceSlot === 'printer'
      ? getDeviceSpecification('Printer Jaringan', customAssetTag)
      : selectedDeviceSlot === 'router'
      ? getDeviceSpecification('Router & Core Switch', customAssetTag)
      : ownership === 'other_device'
      ? getDeviceSpecification(
          otherDevicePlatform === 'other' ? (otherDeviceName || 'Perangkat Bersama') : otherDevicePlatform,
          customAssetTag
        )
      : activeDetectedSpec;

  const duplicateAlert: DuplicateDetectionResult | null =
    existingTickets && title.trim().length >= 4
      ? detectDuplicateTicket(
          {
            title,
            submitterNik: isTechnicianEmergencyMode ? reporterNik : (technicianUser?.nik || 'EMP-77102'),
            submitterName: isTechnicianEmergencyMode ? reporterName : (technicianUser?.name || 'Siti Nurhaliza'),
            createdAt: 'Hari ini, Baru Saja',
            device: currentDeviceName,
          },
          existingTickets
        )
      : null;

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();

    if (duplicateAlert && !bypassDuplicateWarning) {
      setIsDuplicateConfirmModalOpen(true);
      return;
    }

    processSubmission();
  };

  const handleConfirmDuplicateBypass = () => {
    setBypassDuplicateWarning(true);
    setIsDuplicateConfirmModalOpen(false);
    processSubmission();
  };

  const processSubmission = () => {
    setIsSubmitting(true);

    setTimeout(() => {
      setIsSubmitting(false);
      const generatedCode = `#TKT-2023-${Math.floor(1000 + Math.random() * 9000)}`;
      const finalCategory =
        category === 'hardware_network'
          ? 'Perangkat & Konektivitas'
          : category === 'software'
          ? 'ERP, Office & Aplikasi'
          : category === 'access_account'
          ? 'Manajemen Akun & Akses'
          : 'Konsultasi & Layanan IT';

      let deviceContextNote = '';
      let targetDeviceType: 'personal_workstation' | 'personal_byod' | 'other_device' | 'non_device_service' = 'personal_workstation';
      let finalDeviceName = currentDeviceName;
      let finalAssetTag = customAssetTag;
      let resolvedSpecs = detectedSpec;
      const hwIdentity = extractHardwareSerialOrImei(resolvedSpecs);

      if (!isHardwareCategory) {
        targetDeviceType = 'non_device_service';
        finalDeviceName = 'Layanan Non-Perangkat (Akses/Software)';
        finalAssetTag = 'N/A (Layanan Non-Perangkat)';
        deviceContextNote = `[KONTEKS LINGKUP LAYANAN]:\n• Status: Layanan Sistem / Akun / Software Korporat (Bukan Kerusakan Fisik Hardware)\n• Kondisi Workstation Pelapor: Normal & Operasional\n• Catatan: Tiket ditujukan untuk konfigurasi sistem/hak akses, bukan perbaikan fisik hardware workstation.\n\n`;
      } else if (ownership === 'other_device') {
        targetDeviceType = 'other_device';
        const customName = otherDeviceName.trim() || 'Perangkat Fasilitas Kantor';
        finalDeviceName = `${customName} (${currentDeviceName})`;
        finalAssetTag = customAssetTag || 'FASILITAS-BERSAMA';
        resolvedSpecs = getDeviceSpecification(
          otherDevicePlatform === 'other' ? 'Perangkat Bersama' : otherDevicePlatform,
          finalAssetTag
        );
        deviceContextNote = `[KONTEKS TARGET PERANGKAT]:\n• Status: PERANGKAT LAIN / BERSAMA (Bukan Perangkat Kerja Pribadi Pelapor)\n• Nama Unit Target: ${customName}\n• Tipe Platform: ${resolvedSpecs.platformLabel}\n• Catatan: Tiket dilaporkan untuk unit bersama/fasilitas kantor/rekan kerja, bukan perangkat utama yang sedang digunakan karyawan saat melapor.\n\n`;
      } else if (ownership === 'byod') {
        targetDeviceType = 'personal_byod';
        finalDeviceName = `${currentDeviceName} (BYOD Pribadi)`;
        finalAssetTag = `BYOD (S/N: ${hwIdentity.serialNumber})`;
        resolvedSpecs = detectedSpec;
        deviceContextNote = `[KONTEKS TARGET PERANGKAT]:\n• Status: PERANGKAT PRIBADI (BYOD KARYAWAN)\n• Jenis Form Factor: ${FORM_FACTOR_OPTIONS[activeFormFactor].label}\n• Unit: ${currentDeviceName}\n• Telemetri Hardware (Auto-Detected): ${hwIdentity.displayString}\n• Tag Inventaris Kantor: Tidak Diperlukan (Perangkat Pribadi / BYOD Terverifikasi via Serial/IMEI)\n\n`;
      } else {
        // Aset Dinas / Inventaris Resmi Kantor
        if (selectedDeviceSlot === 'tv') {
          targetDeviceType = 'other_device';
          finalDeviceName = `${currentDeviceName} (Fasilitas Ruang Rapat)`;
          finalAssetTag = customAssetTag || 'ITL-TV-2023-072';
          resolvedSpecs = detectedSpec;
          deviceContextNote = `[KONTEKS TARGET PERANGKAT]:\n• Status: SARANA PRESENTASI & DISPLAY RUANG RAPAT (Aset Resmi Perusahaan)\n• Unit: ${currentDeviceName}\n• Peruntukan: Sarana Presentasi Ruang Rapat & Kolaborasi (Screen Mirroring, HDMI, Video Conference)\n• Tag Inventaris CMDB: ${finalAssetTag}\n\n`;
        } else if (selectedDeviceSlot === 'projector') {
          targetDeviceType = 'other_device';
          finalDeviceName = `${currentDeviceName} (Fasilitas Ruang Rapat)`;
          finalAssetTag = customAssetTag || 'ITL-PRJ-2023-019';
          resolvedSpecs = detectedSpec;
          deviceContextNote = `[KONTEKS TARGET PERANGKAT]:\n• Status: SARANA PROYEKTOR PRESENTASI RUANG RAPAT (Aset Resmi Perusahaan)\n• Unit: ${currentDeviceName}\n• Peruntukan: Sarana Proyeksi Rapat & Pertemuan (HDMI / VGA Presentation)\n• Tag Inventaris CMDB: ${finalAssetTag}\n\n`;
        } else if (selectedDeviceSlot === 'printer') {
          targetDeviceType = 'other_device';
          finalDeviceName = `${currentDeviceName} (Periferal Kantor)`;
          finalAssetTag = customAssetTag || 'ITL-PRN-2023-44102';
          resolvedSpecs = detectedSpec;
          deviceContextNote = `[KONTEKS TARGET PERANGKAT]:\n• Status: PERIFERAL CETAK KANTOR (Aset Resmi Perusahaan)\n• Unit: ${currentDeviceName}\n• Tag Inventaris CMDB: ${finalAssetTag}\n\n`;
        } else if (selectedDeviceSlot === 'router') {
          targetDeviceType = 'other_device';
          finalDeviceName = `${currentDeviceName} (Infrastruktur)`;
          finalAssetTag = customAssetTag || 'ITL-NET-2023-11029';
          resolvedSpecs = detectedSpec;
          deviceContextNote = `[KONTEKS TARGET PERANGKAT]:\n• Status: INFRASTRUKTUR JARINGAN KANTOR (Aset Resmi Perusahaan)\n• Unit: ${currentDeviceName}\n• Tag Inventaris CMDB: ${finalAssetTag}\n\n`;
        } else {
          targetDeviceType = 'personal_workstation';
          finalDeviceName = `${currentDeviceName} (Aset Dinas)`;
          if (tagRegStatus === 'pending_registration') {
            finalAssetTag = '[PENDING-REG] IT Manager Hendra Gunawan';
          } else {
            finalAssetTag = customAssetTag || FORM_FACTOR_OPTIONS[activeFormFactor].defaultAssetTag;
          }
          resolvedSpecs = detectedSpec;
          deviceContextNote = `[KONTEKS TARGET PERANGKAT]:\n• Status: ASET INVENTARIS KANTOR RESMI\n• Jenis Form Factor: ${FORM_FACTOR_OPTIONS[activeFormFactor].label}\n• Unit: ${currentDeviceName}\n• Telemetri Hardware (Auto-Detected): ${hwIdentity.displayString}\n• Status Tag Inventaris: ${
            tagRegStatus === 'pending_registration'
              ? 'Menunggu Registrasi & Penerbitan Tag di Portal IT Manager (Hendra Gunawan)'
              : `Terdaftar Resmi (${finalAssetTag})`
          }\n\n`;
        }
      }

      const ownershipLabel = isHardwareCategory
        ? ownership === 'company_asset'
          ? 'Milik Perusahaan (Aset Dinas Aktif)'
          : ownership === 'byod'
          ? 'Milik Pribadi (BYOD Karyawan Aktif)'
          : 'Perangkat Lain (Fasilitas Kantor / Bersama)'
        : 'Layanan Terpusat Perusahaan (Non-Perangkat)';

      const combinedDescription = `${deviceContextNote}[Kondisi Realita Saat Ini]:\n${realityDescription}\n\n[Ekspektasi yang Diinginkan]:\n${expectationDescription}`;

      onSubmitSuccess({
        referenceCode: generatedCode,
        title,
        category: finalCategory,
        device: finalDeviceName,
        assetTag: finalAssetTag,
        ownership: ownershipLabel,
        priority: urgency,
        description: combinedDescription,
        realityDescription,
        expectationDescription,
        deviceSpecs: isHardwareCategory ? resolvedSpecs : undefined,
        targetDeviceType,
        otherDeviceName: ownership === 'other_device' ? (otherDeviceName.trim() || 'Perangkat Fasilitas Kantor') : undefined,
        isOtherDevice: ownership === 'other_device',
        isNonDeviceService: !isHardwareCategory,
        reporterName: isTechnicianEmergencyMode ? (reporterName.trim() || 'Karyawan Pelapor') : undefined,
        reporterDivision: isTechnicianEmergencyMode ? (reporterDivision.trim() || 'Divisi Karyawan') : undefined,
        reporterNik: isTechnicianEmergencyMode ? (reporterNik.trim() || 'EMP-INTERNAL') : undefined,
        isEmergencyTechnicianIntake: isTechnicianEmergencyMode,
        assignedTechnician: isTechnicianEmergencyMode
          ? {
              name: selectedTechnicianPIC.name,
              role: selectedTechnicianPIC.role,
              avatar: selectedTechnicianPIC.avatar,
              nik: selectedTechnicianPIC.nik,
            }
          : undefined,
      });
    }, 900);
  };

  const handleReset = () => {
    if (window.confirm('Bersihkan isian formulir dan kembalikan ke nilai awal?')) {
      setTitle('');
      setRealityDescription('');
      setExpectationDescription('');
      setCustomAssetTag(FORM_FACTOR_OPTIONS[activeFormFactor].defaultAssetTag);
      setTagRegStatus('registered');
      setOtherDeviceName('');
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header & Sub-Actions */}
      {/* Header & Sub-Actions */}
      <header className="pb-5 border-b border-[#3f4850]/40 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <nav className="flex items-center gap-2 text-xs font-label text-[#89929b] mb-1.5">
            <button onClick={onCancel} className="hover:text-[#93ccff] transition-colors flex items-center gap-1 cursor-pointer">
              <span className="material-symbols-outlined text-[14px]">
                {isTechnicianEmergencyMode ? 'build' : 'home'}
              </span>
              {isTechnicianEmergencyMode ? 'Workspace Teknisi' : 'Portal Karyawan'}
            </button>
            <span className="text-[#3f4850]">/</span>
            <span className="text-[#93ccff] font-semibold flex items-center gap-1">
              <span className="material-symbols-outlined text-[14px]">add_circle</span>
              Tiket Baru
            </span>
          </nav>
          <h2 className="font-headline font-bold text-2xl text-[#dae2fd] tracking-tight flex items-center gap-3">
            {isTechnicianEmergencyMode ? 'Input Tiket Permasalahan IT Baru' : 'Buat Tiket Permasalahan IT Baru'}
            <span className="px-2.5 py-0.5 rounded-full text-xs font-code bg-[#3198dc]/20 text-[#93ccff] border border-[#93ccff]/40 font-medium">
              {isTechnicianEmergencyMode ? 'Alur Langsung Dalam Pengerjaan' : 'ITSM Intake Modul'}
            </span>
          </h2>
          <p className="font-body text-xs text-[#bfc7d2] mt-1 max-w-2xl">
            {isTechnicianEmergencyMode
              ? 'Formulir input tiket permasalahan IT karyawan. Tiket langsung diajukan ke status Dalam Pengerjaan dengan pilihan staf IT yang ditugaskan sebagai PIC penanganan.'
              : 'Laporkan kendala perangkat keras, software, jaringan, atau permintaan akses dengan bantuan AI Diagnostic Analyzer.'}
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0 self-start md:self-auto">
          {isTechnicianEmergencyMode ? (
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#131b2e] border border-[#3f4850]/50 text-[#93ccff]">
              <span className="w-2 h-2 rounded-full bg-[#68dba9] animate-pulse"></span>
              <span className="font-code text-[11px] font-bold">PIC Ditugaskan: {selectedTechnicianPIC.name}</span>
            </div>
          ) : (
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#131b2e] border border-[#3f4850]/40 text-[#89929b]">
              <span className="w-2 h-2 rounded-full bg-[#68dba9]"></span>
              <span className="font-code text-[11px] text-[#dae2fd]">Draft Tersimpan Otomatis</span>
              <span className="font-code text-[10px] text-[#89929b]">14:28:10</span>
            </div>
          )}
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#222a3d]/70 hover:bg-[#2d3449] text-[#bfc7d2] hover:text-[#93ccff] border border-[#3f4850]/50 hover:border-[#93ccff]/50 font-label text-xs transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[16px]">restart_alt</span>
            <span>Reset Form</span>
          </button>
        </div>
      </header>

      {/* Frame Identitas Karyawan Pelapor (Khusus Workspace Teknisi) */}
      {isTechnicianEmergencyMode && (
        <div className="bg-[#171f33] border border-[#3f4850]/50 rounded-2xl p-6 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#3f4850]/40">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#222a3d] border border-[#93ccff]/40 text-[#93ccff] flex items-center justify-center shadow-inner">
                <span className="material-symbols-outlined text-xl">person_search</span>
              </div>
              <div>
                <h3 className="font-headline font-bold text-sm text-[#dae2fd] flex items-center gap-2">
                  Identitas Karyawan Pelapor
                  <span className="px-2 py-0.5 rounded text-[10px] font-code bg-[#25a475]/20 text-[#68dba9] border border-[#68dba9]/30">
                    Direktori Karyawan Aktif
                  </span>
                </h3>
                <p className="text-xs text-[#89929b]">
                  Ketik nama karyawan atau gunakan fitur pencarian otomatis terdaftar. Bidang pekerjaan (departemen/divisi) terisi otomatis dari sistem.
                </p>
              </div>
            </div>
            {matchedEmployee && (
              <div className="flex items-center gap-1.5 text-xs font-code text-[#68dba9] bg-[#131b2e] px-3 py-1 rounded-lg border border-[#68dba9]/30 self-start sm:self-auto">
                <span className="material-symbols-outlined text-sm">verified</span>
                Terdaftar: {matchedEmployee.nik}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Field 1: Nama Karyawan (Input Sendiri/Manual dengan Fitur Search Otomatis) */}
            <div className="relative">
              <label className="text-xs font-semibold text-[#bfc7d2] block mb-1.5 flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-sm text-[#93ccff]">badge</span>
                  Nama Karyawan Pelapor:
                  <span className="text-[#ffb4ab]">*</span>
                </span>
                <span className="text-[10px] font-code text-[#89929b]">Input Manual / Auto-Search</span>
              </label>

              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 material-symbols-outlined text-sm text-[#89929b]">
                  search
                </span>
                <input
                  type="text"
                  value={reporterName}
                  onChange={(e) => handleReporterNameChange(e.target.value)}
                  onFocus={() => setIsReporterDropdownOpen(true)}
                  placeholder="Ketik nama karyawan (misal: Rian, Siti, Ahmad, Dewi...)"
                  className="w-full pl-9 pr-9 py-2.5 rounded-xl bg-[#060e20] border border-[#3f4850]/60 text-xs text-[#dae2fd] placeholder:text-[#89929b]/60 focus:border-[#93ccff] focus:ring-1 focus:ring-[#93ccff]/40 outline-none transition-all"
                />
                {reporterName && (
                  <button
                    type="button"
                    onClick={() => {
                      setReporterName('');
                      setReporterDivision('');
                      setReporterNik('');
                      setIsReporterDropdownOpen(true);
                    }}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#89929b] hover:text-[#dae2fd] transition-colors cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-sm">close</span>
                  </button>
                )}
              </div>

              {/* Autocomplete / Search Dropdown yang terdaftar di sistem */}
              {isReporterDropdownOpen && filteredEmployees.length > 0 && (
                <div className="absolute z-30 left-0 right-0 mt-1.5 max-h-56 overflow-y-auto rounded-xl bg-[#060e20] border border-[#93ccff]/40 shadow-2xl p-1.5 space-y-1">
                  <div className="px-2.5 py-1 text-[10px] font-code text-[#89929b] uppercase tracking-wider flex items-center justify-between border-b border-[#3f4850]/30">
                    <span>Hasil Pencarian Direktori Karyawan ({filteredEmployees.length})</span>
                    <span>Klik untuk Pilih</span>
                  </div>
                  {filteredEmployees.map((emp) => (
                    <div
                      key={emp.nik}
                      onMouseDown={() => handleSelectEmployee(emp)}
                      className="p-2 rounded-lg hover:bg-[#222a3d] cursor-pointer flex items-center justify-between transition-colors group"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-7 h-7 rounded-full bg-[#131b2e] border border-[#3f4850]/50 text-[#93ccff] group-hover:border-[#93ccff] flex items-center justify-center font-bold text-xs shrink-0">
                          {emp.name.split(' ').map((n) => n[0]).join('').slice(0, 2)}
                        </div>
                        <div className="min-w-0">
                          <span className="font-headline font-bold text-xs text-[#dae2fd] group-hover:text-[#93ccff] block truncate">
                            {emp.name}
                          </span>
                          <span className="text-[10px] font-code text-[#89929b] block truncate">
                            {emp.division} • {emp.nik}
                          </span>
                        </div>
                      </div>
                      <span className="text-[10px] font-code px-2 py-0.5 rounded bg-[#222a3d] group-hover:bg-[#3198dc]/30 text-[#93ccff] shrink-0 border border-[#3f4850]/40">
                        Pilih
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Field 2: Bidang Pekerjaan (Departemen/Divisi) - Otomatis dari pencarian nama */}
            <div>
              <label className="text-xs font-semibold text-[#bfc7d2] block mb-1.5 flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-sm text-[#93ccff]">business</span>
                  Bidang Pekerjaan (Departemen / Divisi):
                  <span className="text-[#ffb4ab]">*</span>
                </span>
                <span className="text-[10px] font-code text-[#68dba9] flex items-center gap-1">
                  <span className="material-symbols-outlined text-[12px]">auto_fix_high</span>
                  Otomatis dari Sistem
                </span>
              </label>

              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 material-symbols-outlined text-sm text-[#89929b]">
                  corporate_fare
                </span>
                <input
                  type="text"
                  value={reporterDivision}
                  onChange={(e) => setReporterDivision(e.target.value)}
                  placeholder="Otomatis terisi dari hasil pencarian nama karyawan"
                  className="w-full pl-9 pr-9 py-2.5 rounded-xl bg-[#060e20] border border-[#3f4850]/60 text-xs text-[#dae2fd] placeholder:text-[#89929b]/60 focus:border-[#93ccff] outline-none transition-all"
                />
                {reporterDivision && (
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 material-symbols-outlined text-sm text-[#68dba9]">
                    check_circle
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Single-Column Vertical Scroll Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* SECTION 01: KATEGORI BANTUAN IT */}
        <div className="bg-[#171f33]/90 border border-[#3f4850]/40 rounded-2xl p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#3f4850]/40">
            <div className="flex items-center gap-2.5">
              <span className="w-7 h-7 rounded bg-[#3198dc]/20 text-[#93ccff] font-code font-bold text-xs flex items-center justify-center border border-[#93ccff]/40">
                01
              </span>
              <div>
                <label className="font-headline font-bold text-sm text-[#dae2fd] block">Kategori Bantuan IT</label>
                <span className="text-xs text-[#89929b]">Pilih domain utama kendala teknis atau layanan yang Anda butuhkan</span>
              </div>
            </div>
            <span className="text-xs font-code text-[#93ccff] bg-[#222a3d] px-2.5 py-1 rounded border border-[#3f4850]/40 font-medium">
              Wajib Dipilih
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {/* Card 1 */}
            <div
              onClick={() => setCategory('hardware_network')}
              className={`p-4 rounded-xl border-2 transition-all cursor-pointer flex flex-col justify-between min-h-[160px] ${
                category === 'hardware_network'
                  ? 'border-[#93ccff] bg-[#3198dc]/15 shadow-md'
                  : 'border-[#3f4850]/50 bg-[#131b2e]/70 hover:border-[#89929b]'
              }`}
            >
              <div>
                <div className="flex items-start justify-between">
                  <div className="w-9 h-9 rounded-lg bg-[#3198dc]/20 text-[#93ccff] flex items-center justify-center">
                    <span className="material-symbols-outlined text-[20px]">devices</span>
                  </div>
                  <span className="px-2 py-0.5 rounded text-[10px] font-code bg-[#93ccff]/20 text-[#93ccff] font-medium">
                    Hardware
                  </span>
                </div>
                <h4 className="font-headline font-bold text-xs text-[#dae2fd] mt-2.5">Perangkat & Konektivitas</h4>
                <p className="font-body text-[11px] text-[#bfc7d2] mt-1 leading-snug">
                  Laptop/PC, monitor, printer kantor, Wi-Fi terputus, atau gangguan LAN.
                </p>
              </div>
              <div className="mt-3 pt-2 border-t border-[#3f4850]/30 flex items-center justify-between text-[11px] text-[#93ccff] font-medium">
                <span>{category === 'hardware_network' ? '✓ Terpilih' : 'Pilih Kategori'}</span>
                <span className="font-code text-[#89929b]">L1 Desk</span>
              </div>
            </div>

            {/* Card 2 */}
            <div
              onClick={() => setCategory('software')}
              className={`p-4 rounded-xl border-2 transition-all cursor-pointer flex flex-col justify-between min-h-[160px] ${
                category === 'software'
                  ? 'border-[#93ccff] bg-[#3198dc]/15 shadow-md'
                  : 'border-[#3f4850]/50 bg-[#131b2e]/70 hover:border-[#89929b]'
              }`}
            >
              <div>
                <div className="flex items-start justify-between">
                  <div className="w-9 h-9 rounded-lg bg-[#3131c0]/20 text-[#c0c1ff] flex items-center justify-center">
                    <span className="material-symbols-outlined text-[20px]">apps</span>
                  </div>
                  <span className="px-2 py-0.5 rounded text-[10px] font-code bg-[#c0c1ff]/20 text-[#c0c1ff] font-medium">
                    Software
                  </span>
                </div>
                <h4 className="font-headline font-bold text-xs text-[#dae2fd] mt-2.5">ERP, Office & Aplikasi</h4>
                <p className="font-body text-[11px] text-[#bfc7d2] mt-1 leading-snug">
                  Crash aplikasi SAP, error Microsoft 365, lisensi kadaluarsa, freeze OS.
                </p>
              </div>
              <div className="mt-3 pt-2 border-t border-[#3f4850]/30 flex items-center justify-between text-[11px] text-[#bfc7d2]">
                <span>{category === 'software' ? '✓ Terpilih' : 'Pilih Kategori'}</span>
                <span className="font-code text-[#89929b]">L2 Desk</span>
              </div>
            </div>

            {/* Card 3 */}
            <div
              onClick={() => setCategory('access_account')}
              className={`p-4 rounded-xl border-2 transition-all cursor-pointer flex flex-col justify-between min-h-[160px] ${
                category === 'access_account'
                  ? 'border-[#93ccff] bg-[#3198dc]/15 shadow-md'
                  : 'border-[#3f4850]/50 bg-[#131b2e]/70 hover:border-[#89929b]'
              }`}
            >
              <div>
                <div className="flex items-start justify-between">
                  <div className="w-9 h-9 rounded-lg bg-[#25a475]/20 text-[#68dba9] flex items-center justify-center">
                    <span className="material-symbols-outlined text-[20px]">admin_panel_settings</span>
                  </div>
                  <span className="px-2 py-0.5 rounded text-[10px] font-code bg-[#68dba9]/20 text-[#68dba9] font-medium">
                    Security
                  </span>
                </div>
                <h4 className="font-headline font-bold text-xs text-[#dae2fd] mt-2.5">Manajemen Akun & Akses</h4>
                <p className="font-body text-[11px] text-[#bfc7d2] mt-1 leading-snug">
                  Reset password SSO, drive bersama, 2FA hilang, akses VPN kantor.
                </p>
              </div>
              <div className="mt-3 pt-2 border-t border-[#3f4850]/30 flex items-center justify-between text-[11px] text-[#bfc7d2]">
                <span>{category === 'access_account' ? '✓ Terpilih' : 'Pilih Kategori'}</span>
                <span className="font-code text-[#89929b]">IAM Desk</span>
              </div>
            </div>

            {/* Card 4 */}
            <div
              onClick={() => setCategory('support_user')}
              className={`p-4 rounded-xl border-2 transition-all cursor-pointer flex flex-col justify-between min-h-[160px] ${
                category === 'support_user'
                  ? 'border-[#93ccff] bg-[#3198dc]/15 shadow-md'
                  : 'border-[#3f4850]/50 bg-[#131b2e]/70 hover:border-[#89929b]'
              }`}
            >
              <div>
                <div className="flex items-start justify-between">
                  <div className="w-9 h-9 rounded-lg bg-[#222a3d] text-[#cce5ff] flex items-center justify-center">
                    <span className="material-symbols-outlined text-[20px]">support_agent</span>
                  </div>
                  <span className="px-2 py-0.5 rounded text-[10px] font-code bg-[#cce5ff]/20 text-[#cce5ff] font-medium">
                    Layanan
                  </span>
                </div>
                <h4 className="font-headline font-bold text-xs text-[#dae2fd] mt-2.5">Konsultasi & Onboarding</h4>
                <p className="font-body text-[11px] text-[#bfc7d2] mt-1 leading-snug">
                  Setup ruang rapat digital, instalasi periferal, asistensi perangkat baru.
                </p>
              </div>
              <div className="mt-3 pt-2 border-t border-[#3f4850]/30 flex items-center justify-between text-[11px] text-[#bfc7d2]">
                <span>{category === 'support_user' ? '✓ Terpilih' : 'Pilih Kategori'}</span>
                <span className="font-code text-[#89929b]">Support</span>
              </div>
            </div>
          </div>

          {/* Callout untuk Kategori Non-Perangkat */}
          {!isHardwareCategory && (
            <div className="mt-3 p-4 rounded-xl bg-[#060e20] border border-[#68dba9]/30 flex items-start gap-3">
              <span className="material-symbols-outlined text-[#68dba9] text-xl mt-0.5">verified_user</span>
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-headline font-bold text-xs text-[#dae2fd]">
                    Topik Permasalahan Non-Perangkat (Aplikasi / Hak Akses / Konsultasi)
                  </span>
                  <span className="px-2 py-0.5 rounded text-[10px] font-code bg-[#25a475]/20 text-[#68dba9] border border-[#68dba9]/30 font-bold">
                    Bukan Kerusakan Laptop Pribadi
                  </span>
                </div>
                <p className="font-body text-xs text-[#bfc7d2] leading-relaxed">
                  Tiket ini akan otomatis tercatat sebagai permohonan layanan non-perangkat. Laptop/workstation pribadi Anda berstatus operasional normal dan tidak memerlukan diagnosa hardware fisik.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* SECTION 02 & 03: JENIS PERANGKAT & IDENTITAS ASET (HANYA DITAMPILKAN JIKA KATEGORI PERANGKAT & KONEKTIVITAS) */}
        {isHardwareCategory && (
          <>
            {/* SECTION 02: JENIS PERANGKAT */}
            <div className="bg-[#171f33]/90 border border-[#3f4850]/40 rounded-2xl p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-[#3f4850]/40">
                <div className="flex items-center gap-2.5">
                  <span className="w-7 h-7 rounded bg-[#3198dc]/20 text-[#93ccff] font-code font-bold text-xs flex items-center justify-center border border-[#93ccff]/40">
                    02
                  </span>
                  <div>
                    <label className="font-headline font-bold text-sm text-[#dae2fd] block">
                      Jenis Perangkat yang Mengalami Kendala
                    </label>
                    <span className="text-xs text-[#89929b]">
                      Pendeteksian otomatis PC/Laptop/Tablet atau pilih sarana presentasi rapat (TV, Proyektor), printer & jaringan
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className={`text-[10px] font-code px-2 py-0.5 rounded font-bold border ${
                      resolutionMode === 'desktop'
                        ? 'bg-[#3198dc]/20 text-[#93ccff] border-[#93ccff]/40'
                        : 'bg-[#ffb77c]/20 text-[#ffb77c] border-[#ffb77c]/40'
                    }`}
                  >
                    {resolutionMode === 'desktop' ? '🖥️ Layar Desktop / Tablet' : '📱 Layar Mobile Smartphone'} ({viewportWidth}px)
                  </span>
                  <span className="text-xs font-label text-[#89929b]">Pilih 1 unit</span>
                </div>
              </div>

              {/* Lima Kartu Pilihan Perangkat (Workstation Aktif, TV Presentasi, Proyektor, Printer, Router) */}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                {/* KARTU 1: Perangkat Aktif Pelapor (PC / Laptop / Handphone / Tablet) */}
                <button
                  type="button"
                  onClick={() => {
                    setSelectedDeviceSlot('active_detected');
                    if (tagRegStatus === 'registered') {
                      setCustomAssetTag(FORM_FACTOR_OPTIONS[activeFormFactor].defaultAssetTag);
                    }
                  }}
                  className={`flex flex-col items-center justify-center p-3 rounded-xl border transition-all text-center relative overflow-hidden ${
                    selectedDeviceSlot === 'active_detected'
                      ? 'border-2 border-[#93ccff] bg-[#3198dc]/15 text-[#93ccff] shadow-md ring-1 ring-[#93ccff]/30'
                      : 'border-[#3f4850]/50 bg-[#131b2e] hover:border-[#89929b] text-[#bfc7d2]'
                  }`}
                >
                  <div className="absolute top-1.5 right-1.5 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#68dba9] animate-pulse"></span>
                    <span className="text-[8px] font-code text-[#68dba9] font-bold">Auto</span>
                  </div>
                  <span className="material-symbols-outlined text-[26px] mb-1 text-[#93ccff]">
                    {FORM_FACTOR_OPTIONS[activeFormFactor].icon}
                  </span>
                  <span className="text-xs font-bold leading-tight text-[#dae2fd]">
                    {FORM_FACTOR_OPTIONS[activeFormFactor].label.split('/')[0].trim()}
                  </span>
                  <span className="text-[10px] font-code text-[#93ccff] mt-0.5 max-w-[90%] truncate">
                    {activeDetectedSpec.modelName.split('(')[0].trim()}
                  </span>
                  <span className="text-[9px] font-code text-[#89929b] mt-1 bg-[#060e20] px-2 py-0.5 rounded border border-[#3f4850]/40">
                    {activeDetectedSpec.osVersion.split('(')[0].trim()}
                  </span>
                </button>

                {/* KARTU 2: Televisi Ruang Rapat (Sarana Presentasi) */}
                <button
                  type="button"
                  onClick={() => {
                    setSelectedDeviceSlot('tv');
                    setCustomAssetTag('ITL-TV-2023-072');
                    setOwnership('company_asset');
                  }}
                  className={`flex flex-col items-center justify-center p-3 rounded-xl border transition-all text-center relative overflow-hidden ${
                    selectedDeviceSlot === 'tv'
                      ? 'border-2 border-[#93ccff] bg-[#3198dc]/15 text-[#93ccff] shadow-md ring-1 ring-[#93ccff]/30'
                      : 'border-[#3f4850]/50 bg-[#131b2e] hover:border-[#89929b] text-[#bfc7d2]'
                  }`}
                >
                  <div className="absolute top-1.5 right-1.5">
                    <span className="text-[8px] font-code font-bold px-1.5 py-0.2 rounded bg-[#7c4dff]/20 text-[#d1c4e9] border border-[#7c4dff]/40">
                      Presentasi
                    </span>
                  </div>
                  <span className="material-symbols-outlined text-[26px] mb-1 text-[#d1c4e9]">tv</span>
                  <span className="text-xs font-bold leading-tight text-[#dae2fd]">Televisi Rapat</span>
                  <span className="text-[10px] font-code text-[#89929b] mt-0.5">Smart TV Presentasi</span>
                  <span className="text-[9px] font-code text-[#89929b] mt-1 bg-[#060e20] px-2 py-0.5 rounded border border-[#3f4850]/40">
                    Samsung 75" 4K
                  </span>
                </button>

                {/* KARTU 3: Proyektor Ruang Rapat (Sarana Presentasi) */}
                <button
                  type="button"
                  onClick={() => {
                    setSelectedDeviceSlot('projector');
                    setCustomAssetTag('ITL-PRJ-2023-019');
                    setOwnership('company_asset');
                  }}
                  className={`flex flex-col items-center justify-center p-3 rounded-xl border transition-all text-center relative overflow-hidden ${
                    selectedDeviceSlot === 'projector'
                      ? 'border-2 border-[#93ccff] bg-[#3198dc]/15 text-[#93ccff] shadow-md ring-1 ring-[#93ccff]/30'
                      : 'border-[#3f4850]/50 bg-[#131b2e] hover:border-[#89929b] text-[#bfc7d2]'
                  }`}
                >
                  <div className="absolute top-1.5 right-1.5">
                    <span className="text-[8px] font-code font-bold px-1.5 py-0.2 rounded bg-[#7c4dff]/20 text-[#d1c4e9] border border-[#7c4dff]/40">
                      Presentasi
                    </span>
                  </div>
                  <span className="material-symbols-outlined text-[26px] mb-1 text-[#d1c4e9]">present_to_all</span>
                  <span className="text-xs font-bold leading-tight text-[#dae2fd]">Proyektor Rapat</span>
                  <span className="text-[10px] font-code text-[#89929b] mt-0.5">Laser / LCD Proyeksi</span>
                  <span className="text-[9px] font-code text-[#89929b] mt-1 bg-[#060e20] px-2 py-0.5 rounded border border-[#3f4850]/40">
                    Epson 5,000 Lm
                  </span>
                </button>

                {/* KARTU 4: Printer Jaringan */}
                <button
                  type="button"
                  onClick={() => {
                    setSelectedDeviceSlot('printer');
                    setCustomAssetTag('ITL-PRN-2023-44102');
                    setOwnership('company_asset');
                  }}
                  className={`flex flex-col items-center justify-center p-3 rounded-xl border transition-all text-center relative overflow-hidden ${
                    selectedDeviceSlot === 'printer'
                      ? 'border-2 border-[#93ccff] bg-[#3198dc]/15 text-[#93ccff] shadow-md ring-1 ring-[#93ccff]/30'
                      : 'border-[#3f4850]/50 bg-[#131b2e] hover:border-[#89929b] text-[#bfc7d2]'
                  }`}
                >
                  <div className="absolute top-1.5 right-1.5">
                    <span className="text-[8px] font-code font-bold px-1.5 py-0.2 rounded bg-[#ff9800]/20 text-[#ffe082] border border-[#ff9800]/40">
                      Periferal
                    </span>
                  </div>
                  <span className="material-symbols-outlined text-[26px] mb-1 text-[#bfc7d2]">print</span>
                  <span className="text-xs font-bold leading-tight text-[#dae2fd]">Printer Jaringan</span>
                  <span className="text-[10px] font-code text-[#89929b] mt-0.5">Periferal Cetak</span>
                  <span className="text-[9px] font-code text-[#89929b] mt-1 bg-[#060e20] px-2 py-0.5 rounded border border-[#3f4850]/40">
                    HP LaserJet MFP
                  </span>
                </button>

                {/* KARTU 5: Router & Core Switch */}
                <button
                  type="button"
                  onClick={() => {
                    setSelectedDeviceSlot('router');
                    setCustomAssetTag('ITL-NET-2023-11029');
                    setOwnership('company_asset');
                  }}
                  className={`flex flex-col items-center justify-center p-3 rounded-xl border transition-all text-center relative overflow-hidden ${
                    selectedDeviceSlot === 'router'
                      ? 'border-2 border-[#93ccff] bg-[#3198dc]/15 text-[#93ccff] shadow-md ring-1 ring-[#93ccff]/30'
                      : 'border-[#3f4850]/50 bg-[#131b2e] hover:border-[#89929b] text-[#bfc7d2]'
                  }`}
                >
                  <div className="absolute top-1.5 right-1.5">
                    <span className="text-[8px] font-code font-bold px-1.5 py-0.2 rounded bg-[#00bcd4]/20 text-[#80deea] border border-[#00bcd4]/40">
                      Jaringan
                    </span>
                  </div>
                  <span className="material-symbols-outlined text-[26px] mb-1 text-[#bfc7d2]">router</span>
                  <span className="text-xs font-bold leading-tight text-[#dae2fd]">Router & Switch</span>
                  <span className="text-[10px] font-code text-[#89929b] mt-0.5">Infrastruktur LAN</span>
                  <span className="text-[9px] font-code text-[#89929b] mt-1 bg-[#060e20] px-2 py-0.5 rounded border border-[#3f4850]/40">
                    Cisco / AP Wi-Fi
                  </span>
                </button>
              </div>

              {/* PANEL KONTROL: DETEKSI PC / LAPTOP / HANDPHONE / TABLET BESERTA SPEK DAN OS (HANYA KETIKA KARTU WORKSTATION DIPILIH) */}
              {selectedDeviceSlot === 'active_detected' && (
                <div className="p-4 rounded-xl bg-[#0e172a] border border-[#3198dc]/30 space-y-3.5 animate-fadeIn">
                  {/* Sub-heading & Switcher Form Factor */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <span className="material-symbols-outlined text-[#93ccff] text-base">tune</span>
                        <span className="text-xs font-headline font-bold text-[#dae2fd]">
                          Pendeteksian Form Factor Hardware:
                        </span>
                      </div>
                      <span className="text-[10px] font-code text-[#89929b]">
                        Klik untuk beralih form factor unit pelapor
                      </span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {(['laptop', 'pc', 'smartphone', 'tablet'] as const).map((ff) => {
                        const opt = FORM_FACTOR_OPTIONS[ff];
                        const isSelected = activeFormFactor === ff;
                        return (
                          <button
                            key={ff}
                            type="button"
                            onClick={() => handleSelectFormFactor(ff)}
                            className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-left transition-all ${
                              isSelected
                                ? 'border-[#93ccff] bg-[#3198dc]/20 text-[#dae2fd] shadow-sm ring-1 ring-[#93ccff]/40'
                                : 'border-[#3f4850]/40 bg-[#131b2e]/60 hover:bg-[#1e273d] text-[#bfc7d2]'
                            }`}
                          >
                            <span className={`material-symbols-outlined text-[18px] ${isSelected ? 'text-[#93ccff]' : 'text-[#89929b]'}`}>
                              {opt.icon}
                            </span>
                            <div className="min-w-0">
                              <span className="text-[11px] font-bold block truncate leading-tight">
                                {opt.label.split(' ')[0]}
                              </span>
                              <span className="text-[9px] font-code text-[#89929b] block truncate">
                                {opt.badge.split(' ')[0]}
                              </span>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Telemetri Hardware Probe Preview Bar */}
                  <div className="pt-2 border-t border-[#3f4850]/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-9 h-9 rounded-xl bg-[#3198dc]/20 text-[#93ccff] flex items-center justify-center shrink-0 border border-[#93ccff]/30 shadow-inner">
                        <span className="material-symbols-outlined text-[19px]">memory</span>
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-xs font-headline font-bold text-[#dae2fd]">
                            Telemetri Perangkat: {activeDetectedSpec.toolName.split(' ')[0]}
                          </span>
                          <span className="px-1.5 py-0.2 rounded text-[10px] font-code bg-[#25a475]/20 text-[#68dba9] border border-[#68dba9]/30 font-bold">
                            {activeDetectedSpec.modelName.split('(')[0].trim()}
                          </span>
                        </div>
                        <p className="text-[11px] font-code text-[#bfc7d2] truncate mt-0.5">
                          CPU: {activeDetectedSpec.processor.split('(')[0].trim()} • RAM: {activeDetectedSpec.memory.split('(')[0].trim()} • OS: {activeDetectedSpec.osVersion.split('(')[0].trim()}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowSpecModal(true)}
                      className="px-3.5 py-1.5 rounded-xl bg-[#222a3d] hover:bg-[#3198dc] text-[#93ccff] hover:text-[#002c47] font-headline text-xs font-bold border border-[#3f4850]/50 flex items-center gap-1.5 transition-all cursor-pointer self-start sm:self-auto shrink-0 shadow-sm"
                    >
                      <span className="material-symbols-outlined text-sm">visibility</span>
                      <span>Lihat Detail {activeDetectedSpec.toolName.split(' ')[0]}</span>
                    </button>
                  </div>
                </div>
              )}

              {/* PANEL INFORMASI: TELEMETRI SMART TV DISPLAY RUANG RAPAT */}
              {selectedDeviceSlot === 'tv' && (
                <div className="p-4 rounded-xl bg-[#0e172a] border border-[#7c4dff]/40 space-y-3 animate-fadeIn">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-xl bg-[#7c4dff]/20 text-[#d1c4e9] flex items-center justify-center shrink-0 border border-[#7c4dff]/40 shadow-inner">
                        <span className="material-symbols-outlined text-[22px]">tv</span>
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-xs font-headline font-bold text-[#dae2fd]">
                            Sarana Presentasi: Samsung Commercial Smart TV 75" 4K UHD
                          </span>
                          <span className="px-1.5 py-0.2 rounded text-[10px] font-code bg-[#25a475]/20 text-[#68dba9] border border-[#68dba9]/30 font-bold">
                            Ruang Rapat Utama (Lt. 2)
                          </span>
                          <span className="px-1.5 py-0.2 rounded text-[10px] font-code bg-[#7c4dff]/20 text-[#d1c4e9] border border-[#7c4dff]/40 font-bold">
                            Tag: {customAssetTag || 'ITL-TV-2023-072'}
                          </span>
                        </div>
                        <p className="text-[11px] font-code text-[#bfc7d2] truncate mt-0.5">
                          Display: 3840x2160 UHD @ 60Hz • HDMI 2.1 (eARC) • Wireless Cast (Miracast / AirPlay 2) • Tizen OS
                        </p>
                        <p className="text-[10px] text-[#89929b] mt-0.5 flex items-center gap-1">
                          <span className="material-symbols-outlined text-[13px] text-[#93ccff]">info</span>
                          Sarana ruang rapat untuk menampilkan materi slide presentasi, laptop sharing HDMI, dan video conference.
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowSpecModal(true)}
                      className="px-3.5 py-1.5 rounded-xl bg-[#222a3d] hover:bg-[#7c4dff] text-[#d1c4e9] hover:text-white font-headline text-xs font-bold border border-[#7c4dff]/50 flex items-center gap-1.5 transition-all cursor-pointer self-start sm:self-auto shrink-0 shadow-sm"
                    >
                      <span className="material-symbols-outlined text-sm">visibility</span>
                      <span>Lihat Detail Spesifikasi TV</span>
                    </button>
                  </div>
                </div>
              )}

              {/* PANEL INFORMASI: TELEMETRI PROYEKTOR RUANG RAPAT */}
              {selectedDeviceSlot === 'projector' && (
                <div className="p-4 rounded-xl bg-[#0e172a] border border-[#7c4dff]/40 space-y-3 animate-fadeIn">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-xl bg-[#7c4dff]/20 text-[#d1c4e9] flex items-center justify-center shrink-0 border border-[#7c4dff]/40 shadow-inner">
                        <span className="material-symbols-outlined text-[22px]">present_to_all</span>
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-xs font-headline font-bold text-[#dae2fd]">
                            Sarana Presentasi: Epson Laser Projector WUXGA (5,000 Lumens)
                          </span>
                          <span className="px-1.5 py-0.2 rounded text-[10px] font-code bg-[#25a475]/20 text-[#68dba9] border border-[#68dba9]/30 font-bold">
                            Ruang Rapat Serbaguna & Aula
                          </span>
                          <span className="px-1.5 py-0.2 rounded text-[10px] font-code bg-[#7c4dff]/20 text-[#d1c4e9] border border-[#7c4dff]/40 font-bold">
                            Tag: {customAssetTag || 'ITL-PRJ-2023-019'}
                          </span>
                        </div>
                        <p className="text-[11px] font-code text-[#bfc7d2] truncate mt-0.5">
                          Optik: 3LCD Solid-State Laser (5,000 ANSI Lumens) • Dual HDMI + VGA Backup • Ceiling Mounted • PJLink v3.2
                        </p>
                        <p className="text-[10px] text-[#89929b] mt-0.5 flex items-center gap-1">
                          <span className="material-symbols-outlined text-[13px] text-[#93ccff]">info</span>
                          Sarana ruang rapat & pertemuan untuk memproyeksikan layar laptop, presentasi skala besar, dan townhall.
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowSpecModal(true)}
                      className="px-3.5 py-1.5 rounded-xl bg-[#222a3d] hover:bg-[#7c4dff] text-[#d1c4e9] hover:text-white font-headline text-xs font-bold border border-[#7c4dff]/50 flex items-center gap-1.5 transition-all cursor-pointer self-start sm:self-auto shrink-0 shadow-sm"
                    >
                      <span className="material-symbols-outlined text-sm">visibility</span>
                      <span>Lihat Detail Spesifikasi Proyektor</span>
                    </button>
                  </div>
                </div>
              )}

              {/* PANEL INFORMASI: TELEMETRI PRINTER JARINGAN */}
              {selectedDeviceSlot === 'printer' && (
                <div className="p-4 rounded-xl bg-[#0e172a] border border-[#ff9800]/40 space-y-3 animate-fadeIn">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-xl bg-[#ff9800]/20 text-[#ffe082] flex items-center justify-center shrink-0 border border-[#ff9800]/40 shadow-inner">
                        <span className="material-symbols-outlined text-[22px]">print</span>
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-xs font-headline font-bold text-[#dae2fd]">
                            Periferal Cetak: HP LaserJet Enterprise MFP M630
                          </span>
                          <span className="px-1.5 py-0.2 rounded text-[10px] font-code bg-[#25a475]/20 text-[#68dba9] border border-[#68dba9]/30 font-bold">
                            Subnet Lantai 2 / LAN Office
                          </span>
                          <span className="px-1.5 py-0.2 rounded text-[10px] font-code bg-[#ff9800]/20 text-[#ffe082] border border-[#ff9800]/40 font-bold">
                            Tag: {customAssetTag || 'ITL-PRN-2023-44102'}
                          </span>
                        </div>
                        <p className="text-[11px] font-code text-[#bfc7d2] truncate mt-0.5">
                          Fungsi: Print, Copy, Scan to Email/SMB • Toner: 68% • Paper Tray: A4 Ready • Static IP 10.24.112.45
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowSpecModal(true)}
                      className="px-3.5 py-1.5 rounded-xl bg-[#222a3d] hover:bg-[#ff9800] text-[#ffe082] hover:text-[#211200] font-headline text-xs font-bold border border-[#ff9800]/50 flex items-center gap-1.5 transition-all cursor-pointer self-start sm:self-auto shrink-0 shadow-sm"
                    >
                      <span className="material-symbols-outlined text-sm">visibility</span>
                      <span>Lihat Detail Spesifikasi Printer</span>
                    </button>
                  </div>
                </div>
              )}

              {/* PANEL INFORMASI: TELEMETRI ROUTER & SWITCH */}
              {selectedDeviceSlot === 'router' && (
                <div className="p-4 rounded-xl bg-[#0e172a] border border-[#00bcd4]/40 space-y-3 animate-fadeIn">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-xl bg-[#00bcd4]/20 text-[#80deea] flex items-center justify-center shrink-0 border border-[#00bcd4]/40 shadow-inner">
                        <span className="material-symbols-outlined text-[22px]">router</span>
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-xs font-headline font-bold text-[#dae2fd]">
                            Infrastruktur Jaringan: Cisco Catalyst 9200L & Aruba AP-515
                          </span>
                          <span className="px-1.5 py-0.2 rounded text-[10px] font-code bg-[#25a475]/20 text-[#68dba9] border border-[#68dba9]/30 font-bold">
                            Server Room & Distribution Floor
                          </span>
                          <span className="px-1.5 py-0.2 rounded text-[10px] font-code bg-[#00bcd4]/20 text-[#80deea] border border-[#00bcd4]/40 font-bold">
                            Tag: {customAssetTag || 'ITL-NET-2023-11029'}
                          </span>
                        </div>
                        <p className="text-[11px] font-code text-[#bfc7d2] truncate mt-0.5">
                          48-Port PoE+ Gigabit Switch • Wi-Fi 6 Enterprise AP • Uplink 10G SFP+ • Dual Power Supply
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowSpecModal(true)}
                      className="px-3.5 py-1.5 rounded-xl bg-[#222a3d] hover:bg-[#00bcd4] text-[#80deea] hover:text-[#002830] font-headline text-xs font-bold border border-[#00bcd4]/50 flex items-center gap-1.5 transition-all cursor-pointer self-start sm:self-auto shrink-0 shadow-sm"
                    >
                      <span className="material-symbols-outlined text-sm">visibility</span>
                      <span>Lihat Detail Spesifikasi Jaringan</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* SECTION 03: STATUS KEPEMILIKAN & IDENTITAS PERANGKAT */}
            <div className="bg-[#171f33]/90 border border-[#3f4850]/40 rounded-2xl p-6 shadow-sm space-y-5">
              <div className="flex items-center justify-between pb-3 border-b border-[#3f4850]/40">
                <div className="flex items-center gap-2.5">
                  <span className="w-7 h-7 rounded bg-[#3198dc]/20 text-[#93ccff] font-code font-bold text-xs flex items-center justify-center border border-[#93ccff]/40">
                    03
                  </span>
                  <div>
                    <label className="font-headline font-bold text-sm text-[#dae2fd] block">
                      Status Kepemilikan & Identitas Perangkat
                    </label>
                    <span className="text-xs text-[#89929b]">
                      Klasifikasi kepemilikan, telemetri Serial/IMEI otomatis, dan verifikasi registrasi tag CMDB
                    </span>
                  </div>
                </div>
                <span className="text-xs font-code text-[#68dba9] bg-[#25a475]/15 px-2.5 py-1 rounded border border-[#68dba9]/30 flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[15px]">verified</span>
                  <span>Hardware Telemetry Synced</span>
                </span>
              </div>

              {/* Tiga Kartu Pilihan Kepemilikan */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <label
                  onClick={() => setOwnership('company_asset')}
                  className={`flex items-start gap-3 p-4 rounded-xl border-2 cursor-pointer transition-all ${
                    ownership === 'company_asset'
                      ? 'border-[#93ccff] bg-[#3198dc]/10 shadow-sm'
                      : 'border-[#3f4850]/50 bg-[#131b2e] hover:border-[#89929b]'
                  }`}
                >
                  <input
                    type="radio"
                    checked={ownership === 'company_asset'}
                    onChange={() => setOwnership('company_asset')}
                    className="mt-0.5 text-[#3198dc] focus:ring-[#3198dc]"
                  />
                  <div>
                    <span className="font-headline font-semibold text-xs text-[#dae2fd] block">Aset Inventaris Kantor</span>
                    <span className="text-[11px] text-[#89929b] mt-0.5 block leading-snug">
                      Dikeluarkan resmi oleh IT Procurement & Terdata di CMDB Enterprise
                    </span>
                  </div>
                </label>

                <label
                  onClick={() => setOwnership('byod')}
                  className={`flex items-start gap-3 p-4 rounded-xl border-2 cursor-pointer transition-all ${
                    ownership === 'byod'
                      ? 'border-[#93ccff] bg-[#3198dc]/10 shadow-sm'
                      : 'border-[#3f4850]/50 bg-[#131b2e] hover:border-[#89929b]'
                  }`}
                >
                  <input
                    type="radio"
                    checked={ownership === 'byod'}
                    onChange={() => setOwnership('byod')}
                    className="mt-0.5 text-[#3198dc] focus:ring-[#3198dc]"
                  />
                  <div>
                    <span className="font-headline font-semibold text-xs text-[#dae2fd] block">Perangkat Pribadi (BYOD)</span>
                    <span className="text-[11px] text-[#89929b] mt-0.5 block leading-snug">
                      Milik pribadi karyawan untuk keperluan bekerja di kantor
                    </span>
                  </div>
                </label>

                <label
                  onClick={() => setOwnership('other_device')}
                  className={`flex items-start gap-3 p-4 rounded-xl border-2 cursor-pointer transition-all ${
                    ownership === 'other_device'
                      ? 'border-[#ffb74d] bg-[#ffb74d]/10 ring-1 ring-[#ffb74d]/40 shadow-sm'
                      : 'border-[#3f4850]/50 bg-[#131b2e] hover:border-[#89929b]'
                  }`}
                >
                  <input
                    type="radio"
                    checked={ownership === 'other_device'}
                    onChange={() => setOwnership('other_device')}
                    className="mt-0.5 text-[#ffb74d] focus:ring-[#ffb74d]"
                  />
                  <div>
                    <span className="font-headline font-semibold text-xs text-[#dae2fd] flex items-center gap-1.5">
                      <span>Perangkat Lain / Bersama</span>
                      <span className="text-[10px] font-code px-1.5 py-0.2 rounded bg-[#ffb74d]/20 text-[#ffb74d] font-bold border border-[#ffb74d]/40">
                        Bukan Unit Pribadi
                      </span>
                    </span>
                    <span className="text-[11px] text-[#89929b] mt-0.5 block leading-snug">
                      Fasilitas kantor, proyektor, PC kasir, laptop rekan kerja, printer divisi
                    </span>
                  </div>
                </label>
              </div>

              {/* OTOMATISASI SERIAL NUMBER ATAU IMEI UNTUK PC / LAPTOP / HANDPHONE / TABLET (BAIK ASET KANTOR MAUPUN BYOD) */}
              {selectedDeviceSlot === 'active_detected' && ownership !== 'other_device' && (
                <div className="p-4 rounded-xl bg-[#060e20] border border-[#3f4850]/60 space-y-2.5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <label className="text-xs font-label font-medium text-[#dae2fd] flex items-center gap-2">
                      <span className="material-symbols-outlined text-[18px] text-[#68dba9]">fingerprint</span>
                      <span>Serial Number (S/N) / IMEI Hardware (Terdeteksi Otomatis)</span>
                    </label>
                    <span className="text-[10px] font-code text-[#68dba9] bg-[#25a475]/15 px-2.5 py-0.5 rounded border border-[#68dba9]/30 flex items-center gap-1 font-semibold self-start sm:self-auto">
                      <span className="material-symbols-outlined text-[13px]">lock</span>
                      <span>Auto-Detected via Telemetri Hardware (BIOS/Firmware Chip)</span>
                    </span>
                  </div>

                  <div className="relative flex items-center">
                    <input
                      type="text"
                      readOnly
                      value={activeHardwareIdentity.displayString}
                      className="w-full px-4 py-2.5 pr-24 rounded-xl bg-[#0b1326] border border-[#3f4850]/80 text-[#68dba9] font-code font-bold text-xs focus:outline-none cursor-default select-all"
                    />
                    <button
                      type="button"
                      onClick={() => handleCopyText(activeHardwareIdentity.displayString)}
                      className="absolute right-2 px-2.5 py-1 rounded-lg bg-[#222a3d] hover:bg-[#2d3449] text-[#bfc7d2] hover:text-[#93ccff] font-code text-[11px] border border-[#3f4850]/50 flex items-center gap-1 transition-all"
                    >
                      <span className="material-symbols-outlined text-[13px]">content_copy</span>
                      <span>{copiedNotification === activeHardwareIdentity.displayString ? 'Tersalin!' : 'Salin'}</span>
                    </button>
                  </div>
                  <p className="text-[11px] font-body text-[#89929b] leading-relaxed">
                    Nomor seri atau IMEI unik hardware diekstrak langsung dari chip motherboard/modem perangkat yang sedang Anda gunakan dan terkunci otomatis untuk menjamin keaslian riwayat perbaikan ITSM.
                  </p>
                </div>
              )}

              {/* IDENTITAS TAG INVENTARIS: KONDISI ASET KANTOR VS PERANGKAT PRIBADI (BYOD) VS PERANGKAT LAIN */}
              {ownership === 'company_asset' && selectedDeviceSlot === 'active_detected' && (
                <div className="p-4 rounded-xl bg-[#131b2e] border border-[#3198dc]/30 space-y-3.5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-[#3f4850]/40">
                    <label className="text-xs font-label font-bold text-[#dae2fd] flex items-center gap-2">
                      <span className="material-symbols-outlined text-[18px] text-[#93ccff]">barcode_scanner</span>
                      <span>Nomor Tag Inventaris Kantor (Database CMDB IT)</span>
                    </label>
                    <span className="text-[10px] font-code text-[#93ccff] bg-[#3198dc]/15 px-2 py-0.5 rounded border border-[#93ccff]/30 font-medium self-start sm:self-auto">
                      Verifikasi IT Manager (Hendra Gunawan)
                    </span>
                  </div>

                  <p className="text-xs font-body text-[#bfc7d2] leading-relaxed">
                    Sesuai kebijakan tata kelola IT, seluruh aset dinas kantor wajib terdaftar dalam CMDB IT. Jika unit Anda merupakan perangkat baru atau belum memiliki stiker barcode tag aset kantor, nomor tag harus diregistrasikan terlebih dahulu di portal IT Manager (Hendra Gunawan).
                  </p>

                  {/* Pilihan Status Registrasi Tag Inventaris */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    <label
                      onClick={() => setTagRegStatus('registered')}
                      className={`p-3 rounded-xl border cursor-pointer transition-all flex items-start gap-2.5 ${
                        tagRegStatus === 'registered'
                          ? 'border-[#93ccff] bg-[#3198dc]/15 shadow-sm'
                          : 'border-[#3f4850]/50 bg-[#060e20] hover:border-[#89929b]'
                      }`}
                    >
                      <input
                        type="radio"
                        checked={tagRegStatus === 'registered'}
                        onChange={() => setTagRegStatus('registered')}
                        className="mt-0.5 text-[#3198dc] focus:ring-[#3198dc]"
                      />
                      <div>
                        <span className="text-xs font-headline font-bold text-[#dae2fd] block">
                          Tag Inventaris Sudah Terdaftar
                        </span>
                        <span className="text-[11px] text-[#89929b] mt-0.5 block leading-snug">
                          Stiker barcode tag aset fisik sudah tertempel pada unit
                        </span>
                      </div>
                    </label>

                    <label
                      onClick={() => setTagRegStatus('pending_registration')}
                      className={`p-3 rounded-xl border cursor-pointer transition-all flex items-start gap-2.5 ${
                        tagRegStatus === 'pending_registration'
                          ? 'border-[#ffb77c] bg-[#ffb77c]/15 shadow-sm'
                          : 'border-[#3f4850]/50 bg-[#060e20] hover:border-[#89929b]'
                      }`}
                    >
                      <input
                        type="radio"
                        checked={tagRegStatus === 'pending_registration'}
                        onChange={() => setTagRegStatus('pending_registration')}
                        className="mt-0.5 text-[#ffb77c] focus:ring-[#ffb77c]"
                      />
                      <div>
                        <span className="text-xs font-headline font-bold text-[#dae2fd] block flex items-center gap-1.5">
                          <span>Belum Diregistrasikan</span>
                          <span className="text-[9px] font-code px-1.5 py-0.2 rounded bg-[#ffb77c]/20 text-[#ffb77c] font-bold border border-[#ffb77c]/40">
                            Wajib IT Manager
                          </span>
                        </span>
                        <span className="text-[11px] text-[#89929b] mt-0.5 block leading-snug">
                          Unit baru / belum memiliki stiker barcode tag kantor
                        </span>
                      </div>
                    </label>
                  </div>

                  {/* Input Nomor Tag jika sudah terdaftar */}
                  {tagRegStatus === 'registered' ? (
                    <div className="pt-2">
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="text-xs font-label font-medium text-[#dae2fd]">
                          Masukkan Nomor Tag Inventaris Kantor <span className="text-[#ffb4ab]">*</span>
                        </label>
                        <span className="text-[10px] font-code text-[#68dba9] bg-[#25a475]/15 px-2 py-0.5 rounded border border-[#68dba9]/30">
                          ✓ Terdaftar di Database CMDB IT
                        </span>
                      </div>
                      <div className="relative">
                        <input
                          type="text"
                          value={customAssetTag}
                          onChange={(e) => setCustomAssetTag(e.target.value)}
                          placeholder="Contoh: ITL-NBK-2023-88204"
                          className="w-full px-4 py-2.5 rounded-xl bg-[#060e20] border border-[#3f4850]/70 text-[#dae2fd] font-code text-xs focus:outline-none focus:border-[#93ccff] focus:ring-1 focus:ring-[#93ccff]/40 transition-all"
                          required
                        />
                        <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1.5 text-[#68dba9] text-xs font-code">
                          <span className="material-symbols-outlined text-[15px]">verified</span>
                          <span>Barcode Valid</span>
                        </div>
                      </div>
                    </div>
                  ) : (
                    /* Notice Registrasi ke Portal IT Manager */
                    <div className="p-3.5 rounded-xl bg-[#060e20] border border-[#ffb77c]/40 space-y-2">
                      <div className="flex items-center gap-2 text-[#ffb77c]">
                        <span className="material-symbols-outlined text-[19px]">assignment_ind</span>
                        <span className="text-xs font-headline font-bold text-[#dae2fd]">
                          Alur Registrasi Tag Inventaris Baru di Portal IT Manager:
                        </span>
                      </div>
                      <p className="text-xs font-body text-[#bfc7d2] leading-relaxed">
                        Tiket ini akan otomatis menyertakan <strong>Permohonan Registrasi Aset Baru</strong> ke antrean verifikasi <strong>Hendra Gunawan (IT Manager)</strong>. IT Manager akan memvalidasi faktur pengadaan & telemetri hardware di portal IT Manager, lalu mencetak serta menerbitkan nomor stiker barcode CMDB resmi untuk unit ini.
                      </p>
                      <div className="flex items-center gap-2 pt-1">
                        <span className="text-[10px] font-code text-[#ffb77c] bg-[#ffb77c]/15 px-2.5 py-1 rounded border border-[#ffb77c]/30 font-bold">
                          Status Tag: [MENUNGGU REGISTRASI PORTAL IT MANAGER]
                        </span>
                        <span className="text-[10px] font-code text-[#89929b]">
                          Otomatis diteruskan saat tiket disubmit
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* KONDISI PERANGKAT PRIBADI (BYOD): TAG INVENTARIS KANTOR TIDAK DIPERLUKAN */}
              {ownership === 'byod' && selectedDeviceSlot === 'active_detected' && (
                <div className="p-4 rounded-xl bg-[#25a475]/10 border border-[#68dba9]/30 space-y-2.5">
                  <div className="flex items-center gap-2 text-[#68dba9]">
                    <span className="material-symbols-outlined text-[20px]">verified_user</span>
                    <span className="text-xs font-headline font-bold text-[#dae2fd]">
                      Nomor Tag Inventaris Kantor: Tidak Diperlukan (Perangkat Pribadi / BYOD)
                    </span>
                    <span className="text-[10px] font-code px-2 py-0.5 rounded bg-[#25a475]/20 text-[#68dba9] border border-[#68dba9]/30 font-bold ml-auto">
                      BYOD Authorized
                    </span>
                  </div>
                  <p className="text-xs font-body text-[#bfc7d2] leading-relaxed">
                    Karena status kepemilikan merupakan <strong>Perangkat Pribadi Karyawan (BYOD)</strong>, perangkat ini tidak memerlukan Nomor Tag Inventaris Korporat. Identitas dan riwayat servis perangkat sepenuhnya diikat pada <strong>Serial Number / IMEI Hardware ({activeHardwareIdentity.displayString})</strong> yang terdeteksi otomatis di atas.
                  </p>
                </div>
              )}

              {/* Opsi Tambahan Jika Memilih "Perangkat Lain" */}
              {ownership === 'other_device' && (
                <div className="p-4 rounded-xl bg-[#060e20] border border-[#ffb74d]/40 space-y-3.5 animate-fadeIn">
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-[#ffb74d] text-base">devices_other</span>
                    <span className="font-headline font-bold text-xs text-[#dae2fd]">
                      Spesifikasi & Identitas Perangkat Lain Tersebut
                    </span>
                    <span className="text-[10px] font-code px-2 py-0.5 rounded bg-[#ffb74d]/15 text-[#ffb74d] border border-[#ffb74d]/30 font-semibold">
                      Konteks: Bukan Perangkat Kerja Pribadi Pelapor
                    </span>
                  </div>
                  <p className="font-body text-xs text-[#bfc7d2] leading-relaxed">
                    Karena keluhan ini bukan mengenai perangkat yang sedang Anda gunakan saat ini, sebutkan nama unit perangkat dan pilih platform teknisnya agar teknisi dapat menyiapkan suku cadang atau remote diagnostic yang tepat.
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    <div>
                      <label className="text-xs font-label font-medium text-[#dae2fd] block mb-1.5">
                        Nama / Jenis Perangkat Lain yang Dikeluhkan <span className="text-[#ffb4ab]">*</span>
                      </label>
                      <input
                        type="text"
                        value={otherDeviceName}
                        onChange={(e) => setOtherDeviceName(e.target.value)}
                        placeholder="Contoh: Proyektor Ruang Rapat Lt. 2, PC Kasir Sales, Laptop Rekan Kerja"
                        className="w-full bg-[#131b2e] border border-[#3f4850]/60 rounded-xl px-3.5 py-2 text-xs font-body text-[#dae2fd] placeholder-[#89929b] focus:outline-none focus:border-[#ffb74d]"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-label font-medium text-[#dae2fd] block mb-1.5">
                        Platform / Tipe Sistem Perangkat Tersebut
                      </label>
                      <select
                        value={otherDevicePlatform}
                        onChange={(e) => setOtherDevicePlatform(e.target.value as DevicePlatform)}
                        className="w-full bg-[#131b2e] border border-[#3f4850]/60 rounded-xl px-3 py-2 text-xs font-code text-[#dae2fd] outline-none focus:border-[#ffb74d]"
                      >
                        <optgroup label="🖥️ PC & Laptop (Resolusi Desktop)">
                          <option value="windows">Windows PC / Laptop (DxDiag & msinfo32)</option>
                          <option value="mac">Apple Mac (macOS System Profiler)</option>
                          <option value="linux">Linux Workstation / Server (Neofetch)</option>
                        </optgroup>
                        <optgroup label="📋 Tablet (Resolusi Desktop / Produktivitas)">
                          <option value="tablet_android">Tablet Android (Samsung Galaxy Tab DeX)</option>
                          <option value="tablet_huawei">Tablet Huawei (MatePad Pro HarmonyOS)</option>
                          <option value="tablet_ios">Tablet Apple iPad (iPad Pro M4 iPadOS)</option>
                        </optgroup>
                        <optgroup label="📱 Smartphone (Resolusi Mobile)">
                          <option value="android">Smartphone Android (Samsung / Xiaomi / CPU-Z)</option>
                          <option value="huawei">Smartphone Huawei (Pura 70 / Mate 60 HarmonyOS)</option>
                          <option value="iphone">Smartphone Apple iPhone (iOS Diagnostics)</option>
                        </optgroup>
                        <optgroup label="🏢 Perangkat Bersama / Fasilitas Kantor">
                          <option value="other">Perangkat Bersama (Proyektor, Printer, Switch LAN)</option>
                        </optgroup>
                      </select>
                    </div>
                  </div>

                  <div className="pt-1">
                    <label className="text-xs font-label font-medium text-[#dae2fd] block mb-1.5">
                      Nomor Tag Inventaris / Label Fasilitas Bersama
                    </label>
                    <input
                      type="text"
                      value={customAssetTag}
                      onChange={(e) => setCustomAssetTag(e.target.value)}
                      placeholder="Contoh: FAS-RR-02 atau PRN-FL3-01"
                      className="w-full px-4 py-2 rounded-xl bg-[#131b2e] border border-[#3f4850]/70 text-[#dae2fd] font-code text-xs focus:outline-none focus:border-[#ffb74d]"
                    />
                  </div>
                </div>
              )}

              {/* Input Nomor Tag Inventaris jika memilih TV, Proyektor, Printer, atau Router */}
              {selectedDeviceSlot !== 'active_detected' && ownership !== 'other_device' && (
                <div className="pt-1">
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-xs font-label font-medium text-[#dae2fd] flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-[16px] text-[#93ccff]">barcode_scanner</span>
                      {selectedDeviceSlot === 'tv'
                        ? 'Nomor Tag Inventaris Televisi / Display Ruang Rapat'
                        : selectedDeviceSlot === 'projector'
                        ? 'Nomor Tag Inventaris Proyektor Ruang Rapat'
                        : selectedDeviceSlot === 'printer'
                        ? 'Nomor Tag Inventaris Printer Jaringan'
                        : 'Nomor Tag Inventaris Router & Switch'}
                    </label>
                    <span className="text-[11px] font-code text-[#89929b]">Tertera pada stiker barcode fisik unit</span>
                  </div>
                  <div className="relative">
                    <input
                      type="text"
                      value={customAssetTag}
                      onChange={(e) => setCustomAssetTag(e.target.value)}
                      placeholder={
                        selectedDeviceSlot === 'tv'
                          ? 'Contoh: ITL-TV-2023-072 (Layar Ruang Rapat Lt. 2)'
                          : selectedDeviceSlot === 'projector'
                          ? 'Contoh: ITL-PRJ-2023-019 (Proyektor Rapat Serbaguna)'
                          : selectedDeviceSlot === 'printer'
                          ? 'Contoh: ITL-PRN-2023-44102 (HP LaserJet MFP)'
                          : 'Contoh: ITL-NET-2023-11029 (Cisco Switch / AP)'
                      }
                      className="w-full px-4 py-2.5 rounded-xl bg-[#060e20] border border-[#3f4850]/70 text-[#dae2fd] font-code text-xs focus:outline-none focus:border-[#93ccff] focus:ring-1 focus:ring-[#93ccff]/40 transition-all"
                      required
                    />
                    <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1.5 text-[#68dba9] text-xs font-code bg-[#25a475]/15 px-2.5 py-1 rounded-md border border-[#68dba9]/30">
                      <span className="material-symbols-outlined text-[15px]">verified</span>
                      <span>Aset Terverifikasi di CMDB</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </>
        )}

        {/* SECTION 04: DESKRIPSI MASALAH: REALITA VS EKSPEKTASI */}
        <div className="bg-[#171f33]/90 border border-[#3f4850]/40 rounded-2xl p-6 shadow-sm space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-[#3f4850]/40">
            <div className="flex items-center gap-2.5">
              <span className="w-7 h-7 rounded bg-[#3198dc]/20 text-[#93ccff] font-code font-bold text-xs flex items-center justify-center border border-[#93ccff]/40">
                {isHardwareCategory ? '04' : '02'}
              </span>
              <div>
                <label className="font-headline font-bold text-sm text-[#dae2fd] block">
                  Deskripsi Masalah: Realita Saat Ini vs Ekspektasi yang Diinginkan
                </label>
                <span className="text-xs text-[#89929b]">
                  Jelaskan kondisi riil yang sedang Anda alami dan kondisi normal yang Anda harapkan
                </span>
              </div>
            </div>
            <span className="text-xs text-[#ffb4ab] font-medium">* Wajib Diisi</span>
          </div>

          <div>
            <label className="block text-xs font-label font-medium text-[#dae2fd] mb-1.5">
              Judul Singkat Masalah <span className="text-[#ffb4ab]">*</span>
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={
                selectedDeviceSlot === 'tv'
                  ? 'Contoh: TV ruang rapat tidak mendeteksi display HDMI laptop / Screen mirroring terputus'
                  : selectedDeviceSlot === 'projector'
                  ? 'Contoh: Proyektor buram atau mati mendadak saat presentasi di ruang rapat serbaguna'
                  : selectedDeviceSlot === 'printer'
                  ? 'Contoh: Printer paper jam di Tray 2 / Hasil cetak bergaris di lantai 2'
                  : selectedDeviceSlot === 'router'
                  ? 'Contoh: Sinyal Wi-Fi ruang rapat sering drop / Port switch LAN mati'
                  : 'Contoh: Layar laptop flickering saat terhubung dock HDMI / PC workstation crash'
              }
              className="w-full px-4 py-2.5 rounded-xl bg-[#060e20] border border-[#3f4850]/70 text-[#dae2fd] text-xs font-body focus:outline-none focus:border-[#93ccff] focus:ring-1 focus:ring-[#93ccff]/40 transition-all"
              required
            />
            {duplicateAlert && (
              <div className="mt-2.5 p-3 rounded-xl bg-[#ba1a1a]/15 border border-[#ffb4ab]/50 text-xs space-y-1.5 animate-fadeIn">
                <div className="flex items-center gap-1.5 text-[#ffb4ab] font-bold font-headline">
                  <span className="material-symbols-outlined text-base animate-pulse">warning</span>
                  <span>Peringatan Duplikasi: Kendala Serupa Pernah Diajukan ({duplicateAlert.confidence}% Mirip)</span>
                </div>
                <p className="text-[11px] text-[#dae2fd] leading-relaxed">
                  Sistem mendeteksi pelapor <strong>{duplicateAlert.reporterDetail}</strong> telah mengajukan tiket dengan kendala serupa baru-baru ini:
                </p>
                <div className="p-2 rounded-lg bg-[#060e20] border border-[#ffb4ab]/30 font-code text-[11px] flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[#93ccff]">#{duplicateAlert.matchedTicket.referenceCode} • "{duplicateAlert.matchedTicket.title}"</span>
                  <span className="text-[#ffb4ab] font-bold text-[10px]">Status: {duplicateAlert.matchedTicket.statusLabel}</span>
                </div>
                <p className="text-[10px] text-[#bfc7d2]">
                  Pastikan Anda tidak membuat tiket ganda untuk masalah yang sama agar penanganan IT tidak tumpang tindih.
                </p>
              </div>
            )}
          </div>

          {/* Grid Realita vs Ekspektasi */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Input Realita */}
            <div className="p-4 rounded-xl bg-[#060e20]/80 border border-[#ffb4ab]/30 space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-headline font-bold text-[#ffb4ab] flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[16px]">error</span>
                  Realita Saat Ini (Kondisi Kendala) <span className="text-[#ffb4ab]">*</span>
                </label>
                <span className="text-[10px] font-code text-[#89929b]">{realityDescription.length} karakter</span>
              </div>
              <p className="text-[11px] text-[#89929b]">
                Apa yang sebenarnya sedang terjadi, pesan error yang muncul, atau perilaku tidak normal perangkat/aplikasi.
              </p>
              <textarea
                value={realityDescription}
                onChange={(e) => setRealityDescription(e.target.value)}
                rows={4}
                placeholder="Contoh: Setiap kali mencolokkan kabel HDMI, layar berkedip hitam 3 detik lalu freeze..."
                className="w-full p-3 rounded-xl bg-[#131b2e] border border-[#3f4850]/70 text-[#dae2fd] text-xs font-body leading-relaxed focus:outline-none focus:border-[#ffb4ab] focus:ring-1 focus:ring-[#ffb4ab]/40 transition-all"
                required
              />
            </div>

            {/* Input Ekspektasi */}
            <div className="p-4 rounded-xl bg-[#060e20]/80 border border-[#68dba9]/30 space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-headline font-bold text-[#68dba9] flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[16px]">task_alt</span>
                  Ekspektasi yang Diinginkan <span className="text-[#68dba9]">*</span>
                </label>
                <span className="text-[10px] font-code text-[#89929b]">{expectationDescription.length} karakter</span>
              </div>
              <p className="text-[11px] text-[#89929b]">
                Kondisi normal yang Anda harapkan setelah penanganan selesai oleh staf teknisi IT.
              </p>
              <textarea
                value={expectationDescription}
                onChange={(e) => setExpectationDescription(e.target.value)}
                rows={4}
                placeholder="Contoh: Laptop dapat terhubung mulus ke proyektor eksternal dengan resolusi 1080p tanpa flickering..."
                className="w-full p-3 rounded-xl bg-[#131b2e] border border-[#3f4850]/70 text-[#dae2fd] text-xs font-body leading-relaxed focus:outline-none focus:border-[#68dba9] focus:ring-1 focus:ring-[#68dba9]/40 transition-all"
                required
              />
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs text-[#89929b] pt-1">
            <span className="material-symbols-outlined text-[16px] text-[#93ccff]">tips_and_updates</span>
            <span>Kedua deskripsi ini akan dijadikan tolak ukur penanganan teknisi serta verifikasi hasil akhir oleh Anda.</span>
          </div>
        </div>

        {/* SECTION 05: TINGKAT URGENSI & MATRIKS SLA */}
        <div className="bg-[#171f33]/90 border border-[#3f4850]/40 rounded-2xl p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#3f4850]/40">
            <div className="flex items-center gap-2.5">
              <span className="w-7 h-7 rounded bg-[#3198dc]/20 text-[#93ccff] font-code font-bold text-xs flex items-center justify-center border border-[#93ccff]/40">
                {isHardwareCategory ? '05' : '03'}
              </span>
              <div>
                <label className="font-headline font-bold text-sm text-[#dae2fd] block">
                  Tingkat Urgensi & Matriks SLA Penanganan
                </label>
                <span className="text-xs text-[#89929b]">Tingkat eskalasi SLA menentukan batas waktu penanganan awal staf teknisi</span>
              </div>
            </div>
            <span className="text-xs font-label text-[#89929b]">Pilih 1 prioritas</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {/* P4 */}
            <div
              onClick={() => setUrgency('P4')}
              className={`p-4 rounded-xl border-2 transition-all cursor-pointer flex flex-col justify-between min-h-[135px] ${
                urgency === 'P4'
                  ? 'border-[#93ccff] bg-[#3198dc]/15 shadow-md'
                  : 'border-[#3f4850]/50 bg-[#131b2e] hover:border-[#89929b]'
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-headline font-semibold text-xs text-[#dae2fd]">Rendah</span>
                  <span className="px-1.5 py-0.2 rounded text-[10px] font-code bg-[#222a3d] text-[#bfc7d2]">P4</span>
                </div>
                <div className="mt-2 flex items-center gap-1.5 text-xs text-[#68dba9] font-code">
                  <span className="material-symbols-outlined text-[15px]">timer</span>
                  <span>SLA: &lt; 24 Jam</span>
                </div>
                <p className="text-[11px] text-[#89929b] mt-1 leading-snug">
                  Pekerjaan rutin tidak terhambat dan ada alternatif lain.
                </p>
              </div>
            </div>

            {/* P3 */}
            <div
              onClick={() => setUrgency('P3')}
              className={`p-4 rounded-xl border-2 transition-all cursor-pointer flex flex-col justify-between min-h-[135px] ${
                urgency === 'P3'
                  ? 'border-[#93ccff] bg-[#3198dc]/15 shadow-md'
                  : 'border-[#3f4850]/50 bg-[#131b2e] hover:border-[#89929b]'
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-headline font-semibold text-xs text-[#dae2fd]">Normal</span>
                  <span className="px-1.5 py-0.2 rounded text-[10px] font-code bg-[#222a3d] text-[#93ccff]">P3</span>
                </div>
                <div className="mt-2 flex items-center gap-1.5 text-xs text-[#93ccff] font-code">
                  <span className="material-symbols-outlined text-[15px]">timer</span>
                  <span>SLA: &lt; 8 Jam</span>
                </div>
                <p className="text-[11px] text-[#89929b] mt-1 leading-snug">
                  Ada alternatif kerja sementara atau workaround tim.
                </p>
              </div>
            </div>

            {/* P2 (Selected) */}
            <div
              onClick={() => setUrgency('P2')}
              className={`p-4 rounded-xl border-2 transition-all cursor-pointer flex flex-col justify-between min-h-[135px] ${
                urgency === 'P2'
                  ? 'border-[#93ccff] bg-[#3198dc]/20 shadow-md ring-1 ring-[#93ccff]/40'
                  : 'border-[#3f4850]/50 bg-[#131b2e] hover:border-[#89929b]'
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-headline font-bold text-xs text-[#93ccff]">Tinggi</span>
                  <span className="px-2 py-0.5 rounded text-[10px] font-code bg-[#3198dc] text-[#002c47] font-bold">
                    P2 Terpilih
                  </span>
                </div>
                <div className="mt-2 flex items-center gap-1.5 text-xs text-[#93ccff] font-code font-semibold">
                  <span className="material-symbols-outlined text-[15px]">timer</span>
                  <span>SLA: &lt; 4 Jam</span>
                </div>
                <p className="text-[11px] text-[#dae2fd] mt-1 leading-snug font-medium">
                  Aktivitas pekerjaan tim utama terganggu secara signifikan.
                </p>
              </div>
            </div>

            {/* P1 */}
            <div
              onClick={() => setUrgency('P1')}
              className={`p-4 rounded-xl border-2 transition-all cursor-pointer flex flex-col justify-between min-h-[135px] ${
                urgency === 'P1'
                  ? 'border-[#ffb4ab] bg-[#93000a]/30 shadow-md'
                  : 'border-[#93000a]/40 bg-[#93000a]/10 hover:border-[#ffb4ab]'
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-headline font-bold text-xs text-[#ffb4ab] flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-[#ffb4ab] animate-ping"></span> Kritis
                  </span>
                  <span className="px-1.5 py-0.2 rounded text-[10px] font-code bg-[#93000a] text-[#ffdad6] font-bold">P1</span>
                </div>
                <div className="mt-2 flex items-center gap-1.5 text-xs text-[#ffb4ab] font-code font-semibold">
                  <span className="material-symbols-outlined text-[15px]">fmd_bad</span>
                  <span>SLA: &lt; 1 Jam</span>
                </div>
                <p className="text-[11px] text-[#89929b] mt-1 leading-snug">
                  Operasional departemen atau layanan klien lumpuh total.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* SECTION 06: LAMPIRAN BUKTI MEDIA & AI DIAGNOSTIC ANALYZER */}
        <div className="bg-[#171f33]/90 border border-[#3f4850]/40 rounded-2xl p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#3f4850]/40">
            <div className="flex items-center gap-2.5">
              <span className="w-7 h-7 rounded bg-[#3198dc]/20 text-[#93ccff] font-code font-bold text-xs flex items-center justify-center border border-[#93ccff]/40">
                {isHardwareCategory ? '06' : '04'}
              </span>
              <div>
                <h3 className="font-headline font-bold text-sm text-[#dae2fd]">
                  Lampiran Bukti Media & AI Diagnostic Analyzer
                </h3>
                <span className="text-xs text-[#89929b]">Sertakan tangkapan layar, foto perangkat, atau log error</span>
              </div>
            </div>
            <span className="text-[11px] font-code text-[#89929b] bg-[#222a3d] px-2 py-0.5 rounded border border-[#3f4850]/40">
              Opsional
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* Upload Area */}
            <div className="border-2 border-dashed border-[#3f4850]/70 hover:border-[#93ccff] rounded-xl p-5 text-center bg-[#060e20]/60 flex flex-col justify-between cursor-pointer transition-colors group">
              <div className="py-2">
                <div className="w-12 h-12 mx-auto rounded-full bg-[#222a3d] flex items-center justify-center text-[#93ccff] group-hover:scale-110 transition-transform">
                  <span className="material-symbols-outlined text-[26px]">upload_file</span>
                </div>
                <p className="font-headline font-semibold text-xs text-[#dae2fd] mt-2">
                  Seret & Lepas berkas tangkapan layar atau foto di sini
                </p>
                <p className="text-[11px] text-[#89929b] mt-0.5">
                  atau <span className="text-[#93ccff] underline">telusuri file dari perangkat</span>
                </p>
                <p className="text-[10px] text-[#89929b] font-code mt-2">
                  Format didukung: PNG, JPG, MP4 (&lt;30s), PDF, TXT Logs (Maks. 25MB)
                </p>
              </div>

              {/* Attached file preview */}
              {attachedFile ? (
                <div className="mt-2 pt-3 border-t border-[#3f4850]/40 text-left">
                  <div className="p-2.5 rounded-lg bg-[#131b2e] border border-[#3f4850]/50 flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <span className="material-symbols-outlined text-[#93ccff] text-[20px]">image</span>
                      <div>
                        <p className="font-code text-xs text-[#dae2fd] font-medium truncate max-w-[200px]">
                          {attachedFile.name}
                        </p>
                        <p className="text-[10px] text-[#89929b] font-code">{attachedFile.size} • Baru saja diunggah</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-code text-[#68dba9] bg-[#25a475]/15 px-2 py-0.5 rounded border border-[#68dba9]/30">
                        Terlampir
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setAttachedFile(null);
                        }}
                        className="p-1 rounded text-[#89929b] hover:text-[#ffb4ab] transition-colors"
                        title="Hapus lampiran"
                      >
                        <span className="material-symbols-outlined text-sm">close</span>
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="mt-2 pt-3 border-t border-[#3f4850]/40 text-left">
                  <button
                    type="button"
                    onClick={() => {
                      const sampleName = isHardwareCategory ? 'foto_kondisi_perangkat.jpg' : 'screenshot_error_aplikasi.png';
                      setAttachedFile({ name: sampleName, size: '1.4 MB' });
                    }}
                    className="text-[11px] text-[#93ccff] hover:underline flex items-center gap-1 font-body"
                  >
                    <span className="material-symbols-outlined text-xs">attach_file</span>
                    <span>Klik untuk simulasi lampirkan berkas bukti</span>
                  </button>
                </div>
              )}
            </div>

            {/* AI Vision Card */}
            <div className="rounded-xl border border-[#c0c1ff]/30 bg-[#3131c0]/10 p-5 flex flex-col justify-between space-y-3">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-lg bg-[#3131c0]/30 text-[#c0c1ff] flex items-center justify-center">
                      <span className="material-symbols-outlined text-[17px]">psychology</span>
                    </div>
                    <span className="font-headline font-bold text-xs text-[#dae2fd]">AI Media Diagnostic Vision</span>
                  </div>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-code border flex items-center gap-1 font-semibold ${
                    realityDescription || attachedFile
                      ? 'bg-[#25a475]/20 text-[#68dba9] border-[#68dba9]/30'
                      : 'bg-[#222a3d] text-[#89929b] border-[#3f4850]/40'
                  }`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${realityDescription || attachedFile ? 'bg-[#68dba9] pulse-dot' : 'bg-[#89929b]'}`}></span>
                    {realityDescription || attachedFile ? 'Analisis Aktif' : 'Menunggu Input'}
                  </span>
                </div>

                <div className="p-3.5 rounded-lg bg-[#060e20] border border-[#3f4850]/40 space-y-2">
                  <div className="flex items-start gap-2 text-xs text-[#dae2fd] leading-relaxed">
                    <span className="material-symbols-outlined text-[#c0c1ff] text-[18px] shrink-0 mt-0.5">auto_awesome</span>
                    <p>
                      {realityDescription || attachedFile ? (
                        <>
                          AI mendeteksi indikasi anomali pada <strong className="text-[#93ccff]">{device || 'perangkat/layanan'}</strong> terkait <strong className="text-[#dae2fd]">{title || 'kendala yang dilaporkan'}</strong>. Telemetri otomatis disiapkan untuk alur triage teknisi.
                        </>
                      ) : (
                        <span className="text-[#89929b]">
                          Ketikkan ringkasan kendala atau lampirkan foto/log error untuk mengaktifkan pra-diagnostik telemetri otomatis AI.
                        </span>
                      )}
                    </p>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-[#3f4850]/30 text-[11px] font-code">
                    <span className="text-[#89929b]">Tingkat Keyakinan (Confidence Score):</span>
                    <span className="text-[#68dba9] font-bold bg-[#25a475]/15 px-2 py-0.5 rounded border border-[#68dba9]/30">
                      {realityDescription ? '94.2% Match' : 'Siaga (Standby)'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="p-3 rounded-lg bg-[#131b2e] border-l-2 border-[#93ccff] text-[11px] text-[#bfc7d2] leading-relaxed">
                <span className="font-semibold text-[#93ccff] block mb-0.5">Catatan Verifikasi Berkas:</span>
                Jika AI tidak dapat mengenali masalah dari media secara otomatis, Staf Teknisi IT Helpdesk akan langsung memverifikasi dan menganalisis berkas secara manual.
              </div>
            </div>
          </div>
        </div>

        {/* SECTION 07: AI PROBLEM ANALYZER & SMART SUMMARIZER */}
        <div className="bg-[#171f33]/90 border border-[#3f4850]/40 rounded-2xl p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#3f4850]/40">
            <div className="flex items-center gap-2.5">
              <span className="w-7 h-7 rounded bg-[#3198dc]/20 text-[#93ccff] font-code font-bold text-xs flex items-center justify-center border border-[#93ccff]/40">
                {isHardwareCategory ? '07' : '05'}
              </span>
              <div>
                <h3 className="font-headline font-bold text-sm text-[#dae2fd]">
                  AI Problem Analyzer & Smart Summarizer
                </h3>
                <span className="text-xs text-[#89929b]">Sintesis cerdas sebelum pengiriman tiket, panduan mandiri, dan alur eskalasi</span>
              </div>
            </div>
            <span className="px-2.5 py-1 rounded text-[10px] font-code bg-[#25a475]/15 text-[#68dba9] border border-[#68dba9]/30 font-semibold flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#68dba9] pulse-dot"></span> Live Form Analysis
            </span>
          </div>

          {/* Sintesis Kendala */}
          <div className="p-4 rounded-xl bg-[#131b2e] border border-[#3f4850]/40 space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#93ccff]">
              <span className="material-symbols-outlined text-[16px]">auto_awesome</span>
              <span>Sintesis Kendala Terdeteksi:</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs leading-relaxed text-[#bfc7d2] pt-1">
              <div className="bg-[#060e20] p-3 rounded-lg border border-[#3f4850]/40">
                <strong className="text-[#dae2fd] block mb-0.5 font-headline">Kategori & Aset:</strong>
                <span>
                  {isHardwareCategory
                    ? `${device} (ThinkPad P1 Gen 5 • ${assetTag || 'ASET-IT'})`
                    : category === 'software'
                    ? 'ERP, Office & Aplikasi (Akses Cloud)'
                    : category === 'access_account'
                    ? 'Manajemen Akun & Akses (IAM Domain)'
                    : 'Konsultasi & Onboarding Layanan TI'}
                </span>
              </div>
              <div className="bg-[#060e20] p-3 rounded-lg border border-[#3f4850]/40">
                <strong className="text-[#dae2fd] block mb-0.5 font-headline">Realita Kendala:</strong>
                <span className="line-clamp-2">{realityDescription || 'Belum ada deskripsi realita kendala yang diisi.'}</span>
              </div>
              <div className="bg-[#060e20] p-3 rounded-lg border border-[#3f4850]/40">
                <strong className="text-[#dae2fd] block mb-0.5 font-headline">Ekspektasi & Target SLA:</strong>
                <span className="line-clamp-2">{urgency} ({urgency === 'P1' ? '< 1 Jam' : urgency === 'P2' ? '< 4 Jam' : urgency === 'P3' ? '< 8 Jam' : '< 24 Jam'}) • {expectationDescription || 'Belum ada ekspektasi terisi.'}</span>
              </div>
            </div>
          </div>

          {/* 3 Langkah Rekomendasi Coba Selesaikan Sendiri */}
          <div className="p-4 rounded-xl border border-[#68dba9]/30 bg-[#25a475]/10 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#68dba9] flex items-center gap-1.5 font-headline">
                <span className="material-symbols-outlined text-[17px]">tips_and_updates</span>
                💡 Rekomendasi Coba Selesaikan Sendiri (Self-Troubleshoot):
              </span>
              <span className="text-[11px] font-code text-[#89929b]">3 Langkah Cepat Sebelum Kirim</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs text-[#dae2fd]">
              <div className="bg-[#060e20]/80 p-3 rounded-lg border border-[#3f4850]/40 space-y-1">
                <span className="font-code text-[#68dba9] font-bold">1. Reset Driver GPU</span>
                <p className="text-[11px] text-[#bfc7d2]">
                  Tekan <kbd className="px-1.5 py-0.5 rounded bg-[#222a3d] text-[#93ccff] font-code text-[10px] border border-[#3f4850]">Win + Ctrl + Shift + B</kbd> untuk merestart driver grafik instan.
                </p>
              </div>
              <div className="bg-[#060e20]/80 p-3 rounded-lg border border-[#3f4850]/40 space-y-1">
                <span className="font-code text-[#68dba9] font-bold">2. Power-Cycle Kabel</span>
                <p className="text-[11px] text-[#bfc7d2]">
                  Lepas kabel/adapter HDMI selama 10 detik, lalu colokkan kembali ke port display alternatif.
                </p>
              </div>
              <div className="bg-[#060e20]/80 p-3 rounded-lg border border-[#3f4850]/40 space-y-1">
                <span className="font-code text-[#68dba9] font-bold">3. Refresh Rate Lock</span>
                <p className="text-[11px] text-[#bfc7d2]">
                  Ubah refresh rate monitor eksternal ke mode standar <strong>60Hz</strong> pada Display Settings.
                </p>
              </div>
            </div>

            <div className="pt-1 flex justify-end">
              <button
                type="button"
                onClick={() => {
                  setSelfResolved(true);
                  alert('Luar biasa! Masalah berhasil diselesaikan sendiri. Form ditutup tanpa membuat tiket.');
                  onCancel();
                }}
                className="py-1.5 px-3.5 rounded-lg text-xs font-label font-semibold text-[#68dba9] hover:bg-[#68dba9]/15 border border-[#68dba9]/40 transition-colors flex items-center gap-1.5 active:scale-95"
              >
                <span className="material-symbols-outlined text-[16px]">check_circle</span>
                <span>Berhasil Selesaikan Sendiri (Tutup / Batal Lapor)</span>
              </button>
            </div>
          </div>
        </div>

        {/* SECTION 08: KONFIRMASI & PENGIRIMAN TIKET */}
        <div className="bg-[#171f33]/90 border border-[#3f4850]/40 rounded-2xl p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#3f4850]/40">
            <div className="flex items-center gap-2.5">
              <span className="w-7 h-7 rounded bg-[#3198dc]/20 text-[#93ccff] font-code font-bold text-xs flex items-center justify-center border border-[#93ccff]/40">
                {isHardwareCategory ? '08' : '06'}
              </span>
              <div>
                <h3 className="font-headline font-bold text-sm text-[#dae2fd]">
                  Konfirmasi & Pengiriman Tiket ke Staf IT
                </h3>
                <span className="text-xs text-[#89929b]">Verifikasi ringkasan pelapor, kepemilikan aset, dan finalisasi</span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded text-[10px] font-code bg-[#25a475]/15 text-[#68dba9] border border-[#68dba9]/30 font-semibold flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-[#68dba9] pulse-dot"></span> Siap Dikirim
              </span>
              <span className="text-xs font-code text-[#93ccff] flex items-center gap-1">
                <span className="material-symbols-outlined text-[14px]">lock</span> Terenkripsi
              </span>
            </div>
          </div>

          {/* Pilihan Staf IT yang Menangani (Penetapan PIC) - Khusus Portal Teknisi */}
          {isTechnicianEmergencyMode && (
            <div className="p-4 rounded-xl bg-[#060e20] border border-[#3f4850]/50 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-[#3f4850]/30">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-[#93ccff] text-base">engineering</span>
                  <label className="text-xs font-semibold text-[#dae2fd]">
                    Penetapan PIC: Pilih Staf IT yang Akan Menangani Permasalahan:
                    <span className="text-[#ffb4ab] ml-1">*</span>
                  </label>
                </div>
                <span className="text-[10px] font-code text-[#89929b]">
                  {AVAILABLE_IT_STAFF.length} Staf IT Teknisi Siaga
                </span>
              </div>
              <p className="text-[11px] text-[#89929b]">
                Pilih staf teknisi yang sekiranya dapat menangani kendala ini. Pengisi form tidak otomatis menjadi PIC, melainkan didelegasikan kepada staf IT yang Anda pilih di bawah.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 pt-1">
                {AVAILABLE_IT_STAFF.map((staff) => {
                  const isSelected = selectedTechnicianPIC.nik === staff.nik;
                  const isCurrentLoggedUser = staff.name === technicianUser?.name;
                  return (
                    <div
                      key={staff.nik}
                      onClick={() => setSelectedTechnicianPIC(staff)}
                      className={`p-3 rounded-xl border transition-all cursor-pointer flex flex-col justify-between gap-2.5 text-left group ${
                        isSelected
                          ? 'border-[#93ccff] bg-[#3198dc]/20 shadow-md ring-1 ring-[#93ccff]/50'
                          : 'border-[#3f4850]/40 bg-[#131b2e] hover:border-[#89929b]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div
                            className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs shrink-0 ${
                              isSelected ? 'bg-[#93ccff] text-[#003351]' : 'bg-[#222a3d] text-[#dae2fd]'
                            }`}
                          >
                            {staff.avatar}
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="font-headline font-bold text-xs text-[#dae2fd] truncate">
                                {staff.name}
                              </span>
                              {isCurrentLoggedUser && (
                                <span className="text-[9px] font-code px-1.5 py-0.2 rounded bg-[#3198dc]/30 text-[#93ccff] border border-[#93ccff]/30">
                                  Anda
                                </span>
                              )}
                            </div>
                            <span className="text-[10px] font-code text-[#89929b] block truncate">
                              {staff.role}
                            </span>
                          </div>
                        </div>
                        <span
                          className={`material-symbols-outlined text-base shrink-0 ${
                            isSelected ? 'text-[#93ccff]' : 'text-[#3f4850] group-hover:text-[#89929b]'
                          }`}
                        >
                          {isSelected ? 'check_circle' : 'radio_button_unchecked'}
                        </span>
                      </div>

                      <div className="pt-2 border-t border-[#3f4850]/20 flex items-center justify-between text-[10px] font-code">
                        <span className="text-[#89929b] truncate max-w-[140px]" title={staff.specialty}>
                          {staff.specialty.split(',')[0]}
                        </span>
                        <span
                          className={`px-1.5 py-0.2 rounded ${
                            staff.activeTicketsCount === 0
                              ? 'bg-[#25a475]/20 text-[#68dba9]'
                              : 'bg-[#222a3d] text-[#bfc7d2]'
                          }`}
                        >
                          {staff.activeTicketsCount} Tiket Aktif
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <div className="p-4 rounded-xl bg-[#131b2e] border border-[#3f4850]/40 space-y-3">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full border bg-[#222a3d] border-[#93ccff]/40 text-[#93ccff] flex items-center justify-center font-bold text-sm">
                  {isTechnicianEmergencyMode
                    ? (reporterName.trim().split(' ').map(n => n[0]).join('').slice(0, 2) || 'KP')
                    : 'RA'}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-headline font-bold text-xs text-[#dae2fd]">
                      {isTechnicianEmergencyMode
                        ? (reporterName.trim() || 'Karyawan Pelapor')
                        : 'Rian Anggoro'}
                    </span>
                    <span className="px-2 py-0.2 rounded text-[10px] font-code bg-[#25a475]/20 text-[#68dba9] border border-[#68dba9]/30">
                      {isTechnicianEmergencyMode
                        ? (matchedEmployee ? 'Terdaftar di Sistem' : 'Karyawan Pelapor')
                        : 'Pelapor Terverifikasi'}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#89929b] font-code mt-0.5">
                    {isTechnicianEmergencyMode
                      ? `Divisi: ${reporterDivision.trim() || 'Umum'} • Dicatat oleh: ${technicianUser?.name || 'Staf IT'}`
                      : 'ID: EMP-88204 • Divisi FinOps • Gedung Utama Lt. 2'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4 text-xs font-code border-t md:border-t-0 md:border-l border-[#3f4850]/40 pt-2 md:pt-0 md:pl-4">
                <div>
                  <span className="text-[#89929b] block text-[10px] uppercase">
                    {isTechnicianEmergencyMode ? 'PIC Ditugaskan' : (isHardwareCategory ? 'Aset Terverifikasi' : 'Klasifikasi Layanan')}
                  </span>
                  <span className="text-[#93ccff] font-bold">
                    {isTechnicianEmergencyMode
                      ? `${selectedTechnicianPIC.name} (${selectedTechnicianPIC.role.replace('Staf IT ', '')})`
                      : (isHardwareCategory ? assetTag || 'ASET-KANTOR-GEN' : 'Layanan Digital/Akses')}
                  </span>
                </div>
                <div>
                  <span className="text-[#89929b] block text-[10px] uppercase">Status Tiket</span>
                  <span className="text-[#68dba9] font-bold">
                    {isTechnicianEmergencyMode ? 'Dalam Pengerjaan' : '< 4 Jam (P2)'}
                  </span>
                </div>
              </div>
            </div>

            <div className="pt-2 border-t border-[#3f4850]/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-1.5 text-[#bfc7d2]">
                <span className="material-symbols-outlined text-[#93ccff] text-[16px]">alt_route</span>
                <span>
                  {isTechnicianEmergencyMode
                    ? `Destinasi Routing: Langsung ke Tiket Dalam Pengerjaan (PIC: ${selectedTechnicianPIC.name})`
                    : 'Destinasi Routing: Tiket Saya (Portal Klien) & Incident Queue (Meja IT Desk)'}
                </span>
              </div>
              <span className="text-[#89929b] font-code text-[11px] flex items-center gap-1">
                <span className="material-symbols-outlined text-[14px] text-[#68dba9]">notifications_active</span>
                Notifikasi: Live Session Active
              </span>
            </div>
          </div>

          {/* Action Submit Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full sm:flex-1 py-3.5 px-6 rounded-xl font-headline text-sm font-bold shadow-lg flex items-center justify-center gap-2 transition-all active:scale-95 disabled:opacity-75 cursor-pointer bg-[#93ccff] text-[#003351] hover:bg-[#3198dc] hover:text-white shadow-[#3198dc]/20"
            >
              {isSubmitting ? (
                <>
                  <span className="material-symbols-outlined text-[20px] animate-spin">progress_activity</span>
                  <span>Mendaftarkan Tiket & Menugaskan ke {selectedTechnicianPIC.name.split(' ')[0]}...</span>
                </>
              ) : isTechnicianEmergencyMode ? (
                <>
                  <span className="material-symbols-outlined text-[20px]">assignment_turned_in</span>
                  <span>Terbitkan Tiket & Tugaskan ke {selectedTechnicianPIC.name.split(' ')[0]} (PIC)</span>
                </>
              ) : (
                <>
                  <span className="material-symbols-outlined text-[20px]">send</span>
                  <span>Kirim Laporan Tiket (Teruskan ke Staf IT)</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => alert('Draf tiket pelaporan karyawan berhasil disimpan secara lokal.')}
              className="w-full sm:w-auto py-3 px-5 rounded-xl bg-[#222a3d] hover:bg-[#2d3449] border border-[#3f4850]/50 text-[#dae2fd] font-label text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-[17px]">bookmark_border</span>
              <span>Simpan sebagai Draf</span>
            </button>
          </div>

          <p className="text-[11px] text-center text-[#89929b]">
            Dengan mengirim laporan, data diagnostik perangkat dan log kendala dicatat ke repositori ITSM sesuai Kebijakan TI Enterprise.
          </p>
        </div>
      </form>

      {/* Modal Konfirmasi Peringatan Duplikat Sebelum Submit */}
      {isDuplicateConfirmModalOpen && duplicateAlert && (
        <div
          className="fixed inset-0 z-[90] bg-[#060e20]/85 backdrop-blur-md flex items-center justify-center p-4 animate-fadeIn"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsDuplicateConfirmModalOpen(false);
          }}
        >
          <div className="bg-[#131b2e] border-2 border-[#ffb4ab]/60 rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4 animate-scaleUp">
            <div className="flex items-center justify-between pb-3 border-b border-[#3f4850]/40">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#ba1a1a]/25 text-[#ffb4ab] flex items-center justify-center border border-[#ffb4ab]/50">
                  <span className="material-symbols-outlined text-xl animate-pulse">difference</span>
                </div>
                <div>
                  <h3 className="font-headline font-bold text-sm text-[#dae2fd]">
                    Peringatan: Terdeteksi Tiket Serupa!
                  </h3>
                  <p className="font-code text-[11px] text-[#ffb4ab]">
                    Tingkat Kemiripan: {duplicateAlert.confidence}% Match
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsDuplicateConfirmModalOpen(false)}
                className="text-[#89929b] hover:text-[#dae2fd] cursor-pointer p-1 rounded-lg hover:bg-[#222a3d] transition-colors"
                title="Tutup Modal"
              >
                <span className="material-symbols-outlined text-base">close</span>
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="p-3.5 rounded-xl bg-[#ba1a1a]/15 border border-[#ffb4ab]/30 space-y-2 text-[#dae2fd]">
                <p className="text-xs leading-relaxed font-body">
                  Sistem mendeteksi Anda ({duplicateAlert.reporterDetail}) baru saja mengajukan tiket kendala yang serupa dalam waktu berdekatan.
                </p>
                <div className="p-2.5 rounded-lg bg-[#060e20] border border-[#ffb4ab]/30 space-y-1 font-code text-[11px]">
                  <div className="flex items-center justify-between">
                    <span className="text-[#93ccff] font-bold">#{duplicateAlert.matchedTicket.referenceCode}</span>
                    <span className="text-[#ffb4ab] font-bold text-[10px]">Status: {duplicateAlert.matchedTicket.statusLabel}</span>
                  </div>
                  <div className="text-[#dae2fd]">"{duplicateAlert.matchedTicket.title}"</div>
                  <div className="text-[#89929b] text-[10px]">{duplicateAlert.timeDetail}</div>
                </div>
                <p className="text-[11px] text-[#bfc7d2]">
                  Jika ini adalah masalah yang sama dan Anda tidak sengaja mengklik dua kali, mohon batalkan pengajuan ini agar staf IT tidak menangani tiket duplikat.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-end gap-2.5 pt-3 border-t border-[#3f4850]/40">
                <button
                  type="button"
                  onClick={() => {
                    setIsDuplicateConfirmModalOpen(false);
                    onCancel();
                  }}
                  className="w-full sm:w-auto px-4 py-2.5 text-xs text-[#dae2fd] bg-[#222a3d] hover:bg-[#2d3449] border border-[#3f4850]/60 rounded-xl transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <span className="material-symbols-outlined text-sm">arrow_back</span>
                  <span>Batalkan & Lihat Tiket Saya</span>
                </button>
                <button
                  type="button"
                  onClick={handleConfirmDuplicateBypass}
                  className="w-full sm:w-auto px-4 py-2.5 bg-[#ba1a1a] hover:bg-[#ff5449] text-white font-headline text-xs font-bold rounded-xl transition-all shadow-md active:scale-95 cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <span>Tetap Ajukan Tiket Baru</span>
                  <span className="material-symbols-outlined text-sm">send</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <DeviceSpecificationModal
        isOpen={showSpecModal}
        onClose={() => setShowSpecModal(false)}
        initialSpec={detectedSpec}
      />
    </div>
  );
};
