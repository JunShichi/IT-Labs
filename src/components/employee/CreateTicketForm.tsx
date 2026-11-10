import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Ticket, TicketPriority, DeviceSpecification, DevicePlatform, DeviceFormFactor, UserProfile } from '../../types/itsm';
import {
  getDeviceSpecification,
  detectClientDeviceEnvironment,
  detectDeviceResolutionMode,
  FORM_FACTOR_OPTIONS,
  extractHardwareSerialOrImei,
  getLiveClientHardwareSpecs,
  getAllPlatformExtractionGuides,
  PlatformExtractionGuideItem,
} from '../../utils/deviceSpecsHelper';
import { DeviceSpecificationModal } from '../common/DeviceSpecificationModal';
import { IT_STAFF_MEMBERS, ITStaffMember } from '../../data/mockData';
import { detectDuplicateTicket, DuplicateDetectionResult } from '../../utils/duplicateDetector';
import { getStoredEmployees } from '../manager/EmployeeDatabaseView';
import { getStoredOfficeAssets } from '../manager/OfficeInventoryDatabaseView';
import { COMPANY_CONFIG } from '../../config/company.config';
import { useTranslation } from '../../i18n';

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
  currentUser?: UserProfile;
  existingTickets?: Ticket[];
}

export const CreateTicketForm: React.FC<CreateTicketFormProps> = ({
  onSubmitSuccess,
  onCancel,
  isTechnicianEmergencyMode = false,
  technicianUser,
  currentUser,
  existingTickets,
}) => {
  const { t, language } = useTranslation();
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
  const evidenceFileInputRef = useRef<HTMLInputElement | null>(null);

  const handleEvidenceFileChange = (file?: File | null) => {
    if (!file) return;
    const sizeFormatted = file.size > 1024 * 1024
      ? `${(file.size / (1024 * 1024)).toFixed(1)} MB`
      : `${Math.round(file.size / 1024)} KB`;
    setAttachedFile({ name: file.name, size: sizeFormatted });
  };

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selfResolved, setSelfResolved] = useState(false);
  const [showSpecModal, setShowSpecModal] = useState(false);
  const [copiedNotification, setCopiedNotification] = useState<string | null>(null);

  // State Deteksi Duplikasi Tiket (Live Duplicate Prevention)
  const [isDuplicateConfirmModalOpen, setIsDuplicateConfirmModalOpen] = useState(false);
  const [bypassDuplicateWarning, setBypassDuplicateWarning] = useState(false);

  // Data Master Karyawan & Aset Terdaftar di Sistem (Tersinkronisasi Real-Time dengan IT Manager & GA)
  const [storedEmployees, setStoredEmployees] = useState(getStoredEmployees);
  const [storedOfficeAssets, setStoredOfficeAssets] = useState(getStoredOfficeAssets);

  useEffect(() => {
    const handleEmpUpdate = () => {
      setStoredEmployees(getStoredEmployees());
    };
    const handleAssetUpdate = () => {
      setStoredOfficeAssets(getStoredOfficeAssets());
    };
    window.addEventListener('itsm_employees_updated', handleEmpUpdate);
    window.addEventListener('itsm_assets_updated', handleAssetUpdate);
    window.addEventListener('itsm_master_db_state_changed', handleEmpUpdate);
    window.addEventListener('itsm_master_db_state_changed', handleAssetUpdate);
    return () => {
      window.removeEventListener('itsm_employees_updated', handleEmpUpdate);
      window.removeEventListener('itsm_assets_updated', handleAssetUpdate);
      window.removeEventListener('itsm_master_db_state_changed', handleEmpUpdate);
      window.removeEventListener('itsm_master_db_state_changed', handleAssetUpdate);
    };
  }, []);

  const REGISTERED_EMPLOYEES = storedEmployees.map((emp) => ({
    name: emp.name,
    division: emp.division,
    nik: emp.nik,
  }));

  const initialEmp = currentUser
    ? {
      name: currentUser.name,
      division: currentUser.division,
      nik: currentUser.nik,
    }
    : REGISTERED_EMPLOYEES[0] || {
      name: COMPANY_CONFIG.initialAdmin?.name || 'Administrator IT',
      division: COMPANY_CONFIG.initialAdmin?.division || 'IT Operations Management',
      nik: COMPANY_CONFIG.initialAdmin?.nik || 'ITM-00001',
    };

  // State Identitas Karyawan Pelapor (Workspace Teknisi & Portal Karyawan)
  // Nama: input sendiri / manual dengan search otomatis dari yang terdaftar di sistem
  // Ketika Workspace Teknisi (isTechnicianEmergencyMode = true), kolom pelapor WAJIB KOSONG sejak awal (tanpa sampel bawaan)
  const [reporterName, setReporterName] = useState(() => (isTechnicianEmergencyMode ? '' : initialEmp.name));
  const [reporterDivision, setReporterDivision] = useState(() => (isTechnicianEmergencyMode ? '' : `${initialEmp.division} (${initialEmp.nik})`));
  const [reporterNik, setReporterNik] = useState(() => (isTechnicianEmergencyMode ? '' : initialEmp.nik));
  const [isReporterDropdownOpen, setIsReporterDropdownOpen] = useState(false);

  useEffect(() => {
    if (currentUser && !isTechnicianEmergencyMode) {
      setReporterName(currentUser.name);
      setReporterDivision(`${currentUser.division} (${currentUser.nik})`);
      setReporterNik(currentUser.nik);
    } else if (isTechnicianEmergencyMode) {
      setReporterName('');
      setReporterDivision('');
      setReporterNik('');
    }
  }, [currentUser, isTechnicianEmergencyMode]);

  // Helper pencarian live karyawan
  const handleReporterNameChange = (val: string) => {
    setReporterName(val);
    setIsReporterDropdownOpen(Boolean(val.trim()));
    // Cek apakah ada kecocokan nama langsung (case-insensitive) di sistem
    if (!val.trim()) {
      setReporterDivision('');
      setReporterNik('');
      return;
    }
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

  const matchedEmployee = reporterName.trim()
    ? REGISTERED_EMPLOYEES.find(
      (emp) => emp.name.toLowerCase() === reporterName.trim().toLowerCase()
    )
    : undefined;

  // Filter pilihan staf IT yang bisa menangani tiket (hanya staf teknisi IT aktif, kecuali IT Manager)
  const AVAILABLE_IT_STAFF: ITStaffMember[] = useMemo(() => {
    // Ambil dari database karyawan lokal jika terdapat staf IT terdaftar
    const dbItStaff = storedEmployees
      .filter((e) => e.role === 'IT Staff' || e.role === 'IT Support' || e.nik === 'TECH-00101')
      .map((e) => ({
        name: e.name,
        role: 'Staf IT Hardware & Systems Specialist',
        specialty: 'Hardware Diagnostik, Jaringan, & IT Service Desk',
        nik: e.nik,
        avatar: e.avatar || (e.name ? e.name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase() : 'HM'),
        status: 'ONLINE' as const,
        activeTicketsCount: 0,
      }));

    if (dbItStaff.length > 0) {
      return dbItStaff;
    }
    return IT_STAFF_MEMBERS.filter((s) => !s.isManager);
  }, [storedEmployees]);

  const [selectedTechnicianPIC, setSelectedTechnicianPIC] = useState<ITStaffMember>(() => {
    const matched = AVAILABLE_IT_STAFF.find(
      (s) =>
        s.nik === technicianUser?.nik ||
        s.name.toLowerCase() === (technicianUser?.name || '').toLowerCase() ||
        s.name.toLowerCase().includes('harits')
    );
    return matched || AVAILABLE_IT_STAFF[0];
  });

  // ================= DRAFT & AUTO-SAVE INTERVAL 1 MENIT =================
  // Key Storage Draft Tiket Unik per User / NIK
  const DRAFT_STORAGE_KEY = `itsm_ticket_form_draft_${currentUser?.nik || reporterNik || 'anonymous'}`;
  const [lastAutoSavedTime, setLastAutoSavedTime] = useState<string | null>(null);
  const [isAutoSaving, setIsAutoSaving] = useState(false);
  const [draftRestoredNotice, setDraftRestoredNotice] = useState<{ savedAt: string } | null>(null);

  // Ref penampung state formulir terkini untuk mencegah closure stale pada interval auto-save 1 menit
  const currentFormStateRef = useRef({
    title,
    category,
    ownership,
    activeFormFactor,
    activePlatform,
    selectedDeviceSlot,
    otherDeviceName,
    otherDevicePlatform,
    tagRegStatus,
    customAssetTag,
    realityDescription,
    expectationDescription,
    urgency,
    reporterName,
    reporterDivision,
    reporterNik,
  });

  useEffect(() => {
    currentFormStateRef.current = {
      title,
      category,
      ownership,
      activeFormFactor,
      activePlatform,
      selectedDeviceSlot,
      otherDeviceName,
      otherDevicePlatform,
      tagRegStatus,
      customAssetTag,
      realityDescription,
      expectationDescription,
      urgency,
      reporterName,
      reporterDivision,
      reporterNik,
    };
  }, [
    title,
    category,
    ownership,
    activeFormFactor,
    activePlatform,
    selectedDeviceSlot,
    otherDeviceName,
    otherDevicePlatform,
    tagRegStatus,
    customAssetTag,
    realityDescription,
    expectationDescription,
    urgency,
    reporterName,
    reporterDivision,
    reporterNik,
  ]);

  // Fitur Pemulihan Draft (Auto-Restore) saat Form Pertama Kali Dimuat
  useEffect(() => {
    try {
      const saved = localStorage.getItem(DRAFT_STORAGE_KEY);
      if (saved) {
        const draft = JSON.parse(saved);
        if (
          draft.title ||
          draft.realityDescription ||
          draft.expectationDescription ||
          draft.otherDeviceName
        ) {
          if (draft.title) setTitle(draft.title);
          if (draft.category) setCategory(draft.category);
          if (draft.ownership) setOwnership(draft.ownership);
          if (draft.activeFormFactor) setActiveFormFactor(draft.activeFormFactor);
          if (draft.activePlatform) setActivePlatform(draft.activePlatform);
          if (draft.selectedDeviceSlot) setSelectedDeviceSlot(draft.selectedDeviceSlot);
          if (draft.otherDeviceName) setOtherDeviceName(draft.otherDeviceName);
          if (draft.otherDevicePlatform) setOtherDevicePlatform(draft.otherDevicePlatform);
          if (draft.tagRegStatus) setTagRegStatus(draft.tagRegStatus);
          if (draft.customAssetTag) setCustomAssetTag(draft.customAssetTag);
          if (draft.realityDescription) setRealityDescription(draft.realityDescription);
          if (draft.expectationDescription) setExpectationDescription(draft.expectationDescription);
          if (draft.urgency) setUrgency(draft.urgency);
          const adminName = COMPANY_CONFIG.initialAdmin?.name || 'Administrator IT';
          const adminNik = COMPANY_CONFIG.initialAdmin?.nik || 'ITM-00001';
          if (draft.reporterName && isTechnicianEmergencyMode && draft.reporterName !== adminName) {
            setReporterName(draft.reporterName);
          }
          if (draft.reporterDivision && isTechnicianEmergencyMode && !draft.reporterDivision.includes(adminNik)) {
            setReporterDivision(draft.reporterDivision);
          }
          if (draft.reporterNik && isTechnicianEmergencyMode && draft.reporterNik !== adminNik) {
            setReporterNik(draft.reporterNik);
          }

          setLastAutoSavedTime(draft.savedAt || 'Sesi Sebelumnya');
          setDraftRestoredNotice({ savedAt: draft.savedAt || 'Sesi Sebelumnya' });
        }
      }
    } catch (err) {
      console.warn('Gagal memulihkan draft tiket:', err);
    }
  }, [DRAFT_STORAGE_KEY, isTechnicianEmergencyMode]);

  // Fitur Auto-Save Interval 1 Menit (60.000 ms) & Proteksi Sesi 30 Menit
  useEffect(() => {
    const executeAutoSave = () => {
      const current = currentFormStateRef.current;
      const hasContent = Boolean(
        current.title.trim() ||
        current.realityDescription.trim() ||
        current.expectationDescription.trim() ||
        current.otherDeviceName.trim()
      );
      if (!hasContent) return;

      const now = new Date();
      const timeStr = now.toLocaleTimeString('id-ID', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      });

      const draftPayload = {
        ...current,
        savedAt: `${timeStr} WIB`,
        savedTimestamp: now.getTime(),
      };

      try {
        localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(draftPayload));
        setLastAutoSavedTime(`${timeStr} WIB`);
        setIsAutoSaving(true);
        setTimeout(() => setIsAutoSaving(false), 2000);
      } catch (err) {
        console.warn('Peringatan auto-save local storage:', err);
      }
    };

    // Jalankan auto-save berkala setiap interval 1 menit (60 detik)
    const intervalTimer = setInterval(executeAutoSave, 60000);

    // Tangkap sinyal darurat (misal timeout sesi 30 menit atau browser ditutup)
    const handleEmergencySave = () => executeAutoSave();
    window.addEventListener('itsm_force_autosave', handleEmergencySave);
    window.addEventListener('beforeunload', handleEmergencySave);

    return () => {
      clearInterval(intervalTimer);
      window.removeEventListener('itsm_force_autosave', handleEmergencySave);
      window.removeEventListener('beforeunload', handleEmergencySave);
    };
  }, [DRAFT_STORAGE_KEY]);

  // Handler Hapus / Buang Draft
  const handleDiscardDraft = () => {
    if (window.confirm('Buang draf formulir yang tersimpan dan bersihkan isian?')) {
      try {
        localStorage.removeItem(DRAFT_STORAGE_KEY);
      } catch (e) { }
      setTitle('');
      setRealityDescription('');
      setExpectationDescription('');
      setOtherDeviceName('');
      setDraftRestoredNotice(null);
      setLastAutoSavedTime(null);
      setCustomAssetTag(FORM_FACTOR_OPTIONS[activeFormFactor].defaultAssetTag);
      setTagRegStatus('registered');
      if (isTechnicianEmergencyMode) {
        setReporterName('');
        setReporterDivision('');
        setReporterNik('');
      }
    }
  };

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

  // Spesifikasi aktif perangkat yang terdeteksi langsung dari peramban
  const liveClientSpec = getLiveClientHardwareSpecs();
  const activeDetectedSpec = liveClientSpec;
  const activeHardwareIdentity = extractHardwareSerialOrImei(activeDetectedSpec);

  // State untuk penyesuaian Serial Number / IMEI manual jika pengguna ingin memasukkan S/N fisik
  const [manualSerialNumber, setManualSerialNumber] = useState<string>('');
  const [isEditingSerial, setIsEditingSerial] = useState<boolean>(false);
  const [tempManualSerial, setTempManualSerial] = useState<string>('');
  const [showExtractionGuide, setShowExtractionGuide] = useState<boolean>(false);
  const [activeGuidePlatform, setActiveGuidePlatform] = useState<string>('all');
  const allExtractionGuides = useMemo(() => getAllPlatformExtractionGuides(), []);

  // Identitas hardware efektif: jika pengguna memasukkan S/N fisik manual, gunakan itu; jika tidak, gunakan telemetri live
  const effectiveHardwareIdentity = useMemo(() => {
    if (manualSerialNumber.trim()) {
      const clean = manualSerialNumber.trim();
      const rawDigits = clean.replace(/[\s-]/g, '');
      const isImei = /^\d{15}$/.test(rawDigits);
      const displayString = isImei
        ? `IMEI: ${rawDigits}`
        : clean.toUpperCase().startsWith('S/N:') || clean.toUpperCase().startsWith('SN:')
          ? clean.toUpperCase()
          : `S/N: ${clean.toUpperCase()}`;
      return {
        displayString,
        serialNumber: clean.replace(/^(?:S\/N|SN|IMEI):\s*/i, '').toUpperCase(),
        imei: isImei ? rawDigits : undefined,
        isCellular: isImei || activeHardwareIdentity.isCellular,
        isManualOverride: true,
      };
    }
    return {
      ...activeHardwareIdentity,
      isManualOverride: false,
    };
  }, [manualSerialNumber, activeHardwareIdentity]);

  // Perangkat aktif yang sedang dimuat
  const getDynamicDeviceName = () => {
    if (selectedDeviceSlot === 'tv') return 'Televisi Ruang Rapat';
    if (selectedDeviceSlot === 'projector') return 'Proyektor Ruang Rapat';
    if (selectedDeviceSlot === 'printer') return 'Printer Jaringan Kantor';
    if (selectedDeviceSlot === 'router') return 'Router & Switch Jaringan';
    return activeDetectedSpec.modelName;
  };

  const currentDeviceName = getDynamicDeviceName();
  const device = currentDeviceName;
  const assetTag = tagRegStatus === 'pending_registration' ? '[MENUNGGU REGISTRASI IT MANAGER]' : customAssetTag;

  const detectedSpec: DeviceSpecification =
    selectedDeviceSlot === 'tv'
      ? getDeviceSpecification('Smart TV Display', customAssetTag || 'ITL-TV-2026-001')
      : selectedDeviceSlot === 'projector'
        ? getDeviceSpecification('Proyektor Ruang Rapat', customAssetTag || 'ITL-PRJ-2026-001')
        : selectedDeviceSlot === 'printer'
          ? getDeviceSpecification('Printer Jaringan', customAssetTag || 'ITL-PRN-2026-001')
          : selectedDeviceSlot === 'router'
            ? getDeviceSpecification('Router & Core Switch', customAssetTag || 'ITL-NET-2026-001')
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
          submitterName: isTechnicianEmergencyMode ? reporterName : (technicianUser?.name || 'Karyawan'),
          createdAt: 'Hari ini, Baru Saja',
          device: currentDeviceName,
        },
        existingTickets
      )
      : null;

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();

    if (isTechnicianEmergencyMode && !reporterName.trim()) {
      alert('Mohon masukkan atau pilih Nama Karyawan Pelapor terlebih dahulu.');
      return;
    }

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
      const hwIdentity = selectedDeviceSlot === 'active_detected'
        ? effectiveHardwareIdentity
        : extractHardwareSerialOrImei(resolvedSpecs);

      if (!isHardwareCategory) {
        targetDeviceType = 'non_device_service';
        finalDeviceName = 'Layanan Non-Perangkat (Akses/Software)';
        finalAssetTag = 'N/A (Layanan Non-Perangkat)';
        deviceContextNote = `[KONTEKS LINGKUP LAYANAN]:\n• Status: Layanan Sistem / Akun / Software Korporat (Bukan Kerusakan Fisik Hardware)\n• Kondisi Workstation Pelapor: Normal & Operasional\n• Catatan: Tiket ditujukan untuk konfigurasi sistem/hak akses, bukan perbaikan fisik hardware workstation.\n\n`;
      } else if (selectedDeviceSlot === 'tv') {
        targetDeviceType = 'other_device';
        finalDeviceName = 'Televisi Ruang Rapat (Sarana Presentasi)';
        finalAssetTag = customAssetTag || 'ITL-TV-2026-001';
        resolvedSpecs = undefined as any;
        deviceContextNote = `[KONTEKS TARGET PERANGKAT]:\n• Status: SARANA TELEVISI PRESENTASI RUANG RAPAT (Fasilitas Bersama Kantor)\n• Unit: Televisi Ruang Rapat (Layar Presentasi)\n• Tag Inventaris CMDB: ${finalAssetTag}\n\n`;
      } else if (selectedDeviceSlot === 'projector') {
        targetDeviceType = 'other_device';
        finalDeviceName = 'Proyektor Ruang Rapat (Sarana Presentasi)';
        finalAssetTag = customAssetTag || 'ITL-PRJ-2026-001';
        resolvedSpecs = undefined as any;
        deviceContextNote = `[KONTEKS TARGET PERANGKAT]:\n• Status: SARANA PROYEKTOR PRESENTASI RUANG RAPAT (Fasilitas Bersama Kantor)\n• Unit: Proyektor Ruang Rapat (Sistem Proyeksi)\n• Tag Inventaris CMDB: ${finalAssetTag}\n\n`;
      } else if (selectedDeviceSlot === 'printer') {
        targetDeviceType = 'other_device';
        finalDeviceName = 'Printer Jaringan Kantor (Periferal)';
        finalAssetTag = customAssetTag || 'ITL-PRN-2026-001';
        resolvedSpecs = undefined as any;
        deviceContextNote = `[KONTEKS TARGET PERANGKAT]:\n• Status: PERIFERAL PRINTER JARINGAN KANTOR (Fasilitas Bersama Kantor)\n• Unit: Printer Jaringan Kantor (Multi-Function)\n• Tag Inventaris CMDB: ${finalAssetTag}\n\n`;
      } else if (selectedDeviceSlot === 'router') {
        targetDeviceType = 'other_device';
        finalDeviceName = 'Router & Switch Jaringan (Infrastruktur)';
        finalAssetTag = customAssetTag || 'ITL-NET-2026-001';
        resolvedSpecs = undefined as any;
        deviceContextNote = `[KONTEKS TARGET PERANGKAT]:\n• Status: INFRASTRUKTUR JARINGAN KANTOR (Fasilitas Jaringan Gedung)\n• Unit: Router & Core Switch Jaringan Kantor\n• Tag Inventaris CMDB: ${finalAssetTag}\n\n`;
      } else if (ownership === 'other_device') {
        targetDeviceType = 'other_device';
        const customName = otherDeviceName.trim() || 'Perangkat Fasilitas Kantor';
        finalDeviceName = `${customName} (${currentDeviceName})`;
        finalAssetTag = customAssetTag || 'FASILITAS-BERSAMA';
        resolvedSpecs = undefined as any;
        deviceContextNote = `[KONTEKS TARGET PERANGKAT]:\n• Status: PERANGKAT LAIN / BERSAMA (Bukan Perangkat Kerja Pribadi Pelapor)\n• Nama Unit Target: ${customName}\n• Catatan: Tiket dilaporkan untuk unit bersama/fasilitas kantor/rekan kerja, bukan perangkat utama yang sedang digunakan karyawan saat melapor.\n\n`;
      } else if (ownership === 'byod') {
        targetDeviceType = 'personal_byod';
        finalDeviceName = `${currentDeviceName} (BYOD Pribadi)`;
        finalAssetTag = `BYOD (S/N: ${hwIdentity.serialNumber})`;
        resolvedSpecs = detectedSpec;
        deviceContextNote = `[KONTEKS TARGET PERANGKAT]:\n• Status: PERANGKAT PRIBADI (BYOD KARYAWAN)\n• Jenis Form Factor: ${FORM_FACTOR_OPTIONS[activeFormFactor].label}\n• Unit: ${currentDeviceName}\n• Telemetri Hardware (Auto-Detected): ${hwIdentity.displayString}\n• Tag Inventaris Kantor: Tidak Diperlukan (Perangkat Pribadi / BYOD Terverifikasi via Serial/IMEI)\n\n`;
      } else {
        // Aset Dinas / Inventaris Resmi Kantor (PC / Laptop Workstation)
        targetDeviceType = 'personal_workstation';
        finalDeviceName = `${currentDeviceName} (Perangkat Aktif Pelapor)`;
        finalAssetTag = tagRegStatus === 'pending_registration' ? '[NON-CMDB] Telemetri Live' : (customAssetTag || 'TELEMETRI-LIVE-SESSION');
        resolvedSpecs = detectedSpec;
        deviceContextNote = `[KONTEKS TARGET PERANGKAT]:\n• Status: PERANGKAT AKTIF PELAPOR (Live Browser Telemetry Probe)\n• Unit: ${currentDeviceName}\n• Telemetri Hardware (Live WebGL/Browser): ${hwIdentity.displayString}\n• Status CMDB: NON-REGISTERED (Hanya Telemetri • Tidak Didaftarkan Otomatis ke Master Inventaris Kantor)\n\n`;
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
        deviceSpecs: isHardwareCategory && selectedDeviceSlot === 'active_detected' ? resolvedSpecs : undefined,
        targetDeviceType,
        otherDeviceName: ownership === 'other_device' ? (otherDeviceName.trim() || 'Perangkat Fasilitas Kantor') : undefined,
        isOtherDevice: ownership === 'other_device',
        isNonDeviceService: !isHardwareCategory,
        reporterName: reporterName.trim() || undefined,
        reporterDivision: reporterDivision.trim() || undefined,
        reporterNik: reporterNik.trim() || undefined,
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

      // Hapus draft tersimpan saat tiket berhasil diajukan
      try {
        localStorage.removeItem(DRAFT_STORAGE_KEY);
      } catch (e) { }
    }, 900);
  };

  const handleReset = () => {
    if (window.confirm('Bersihkan isian formulir dan kembalikan ke nilai awal?')) {
      try {
        localStorage.removeItem(DRAFT_STORAGE_KEY);
      } catch (e) { }
      setTitle('');
      setRealityDescription('');
      setExpectationDescription('');
      setCustomAssetTag(FORM_FACTOR_OPTIONS[activeFormFactor].defaultAssetTag);
      setTagRegStatus('registered');
      setOtherDeviceName('');
      setDraftRestoredNotice(null);
      setLastAutoSavedTime(null);
      if (isTechnicianEmergencyMode) {
        setReporterName('');
        setReporterDivision('');
        setReporterNik('');
      }
    }
  };

  return (
    <div className="space-y-3 sm:space-y-4 pb-6 sm:pb-10">
      {/* Header & Sub-Actions */}
      <header className="pb-2.5 sm:pb-3.5 border-b border-[#3f4850]/40 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-2.5 sm:gap-3">
        <div className="min-w-0">
          <nav className="flex items-center gap-1.5 text-[10px] sm:text-xs font-label text-[#89929b] mb-1">
            <button onClick={onCancel} className="hover:text-[#93ccff] transition-colors flex items-center gap-1 cursor-pointer">
              <span className="material-symbols-outlined text-[13px] sm:text-[14px]">
                {isTechnicianEmergencyMode ? 'build' : 'home'}
              </span>
              {isTechnicianEmergencyMode ? 'Workspace Teknisi' : 'Portal Karyawan'}
            </button>
            <span className="text-[#3f4850]">/</span>
            <span className="text-[#93ccff] font-semibold flex items-center gap-1">
              <span className="material-symbols-outlined text-[13px] sm:text-[14px]">add_circle</span>
              Tiket Baru
            </span>
          </nav>

          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-headline font-bold text-sm sm:text-lg md:text-xl text-[#dae2fd] tracking-tight">
              {isTechnicianEmergencyMode
                ? (language === 'en' ? 'Direct Technical Incident Intake' : 'Input Tiket Permasalahan IT Baru')
                : t.ticket.intakeTitle}
            </h2>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-code bg-[#3198dc]/20 text-[#93ccff] border border-[#93ccff]/40 font-medium whitespace-nowrap">
              {isTechnicianEmergencyMode ? (language === 'en' ? 'Direct Workflow' : 'Alur Pengerjaan Langsung') : 'ITSM Intake Modul'}
            </span>
          </div>

          <p className="font-body text-[11px] text-[#bfc7d2]/90 mt-0.5 max-w-2xl leading-normal">
            {isTechnicianEmergencyMode
              ? (language === 'en'
                  ? 'Ticket immediately enters Work-in-Progress with technician assigned as PIC.'
                  : 'Tiket langsung masuk status Dalam Pengerjaan dengan pilihan staf IT sebagai PIC penanganan.')
              : t.ticket.intakeSubtitle}
          </p>
        </div>

        {/* Action & Status Toolbar - Compact, responsive single-line pills */}
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 shrink-0">
          {/* Status PIC Teknisi (Jika Mode Teknisi) */}
          {isTechnicianEmergencyMode && (
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#131b2e] border border-[#3f4850]/50 text-[#93ccff] text-[10px] sm:text-[11px] font-code whitespace-nowrap shadow-xs">
              <span className="w-2 h-2 rounded-full bg-[#68dba9] animate-pulse shrink-0"></span>
              <span className="text-[#89929b]">PIC:</span>
              <span className="text-[#dae2fd] font-semibold">{selectedTechnicianPIC.name}</span>
            </div>
          )}

          {/* Indikator Auto-Save Live (Interval 1 Menit & Sesi 30 Menit) */}
          <div
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#131b2e] border border-[#3f4850]/40 text-[#89929b] text-[10px] sm:text-[11px] font-code whitespace-nowrap shadow-xs select-none"
            title="Auto-Save"
          >
            <span
              className={`w-2 h-2 rounded-full shrink-0 transition-all ${isAutoSaving
                  ? 'bg-[#93ccff] scale-125 animate-ping'
                  : lastAutoSavedTime
                    ? 'bg-[#68dba9]'
                    : 'bg-[#e0b757]'
                }`}
            ></span>
            <span className="text-[#dae2fd] font-medium">
              {isAutoSaving ? (language === 'en' ? 'Saving...' : 'Menyimpan...') : t.ticket.autoSaveNotice}
            </span>
            <span className="text-[10px] text-[#89929b]">
              {lastAutoSavedTime ? `(${lastAutoSavedTime})` : '(1m)'}
            </span>
          </div>

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#222a3d]/70 hover:bg-[#2d3449] text-[#bfc7d2] hover:text-[#ffb4ab] border border-[#3f4850]/50 hover:border-[#ffb4ab]/40 font-label text-[11px] sm:text-xs whitespace-nowrap transition-colors cursor-pointer"
            title={t.ticket.resetForm}
          >
            <span className="material-symbols-outlined text-[15px]">restart_alt</span>
            <span>{t.ticket.resetForm}</span>
          </button>

          {!isTechnicianEmergencyMode && (
            <button
              type="button"
              onClick={() => {
                const target = '/track';
                window.history.pushState({ trackingCode: '' }, '', target);
                window.dispatchEvent(new CustomEvent('itsm_navigate_tracking', { detail: { code: '' } }));
              }}
              className="md:hidden inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#3198dc]/20 hover:bg-[#3198dc]/35 text-[#93ccff] hover:text-white border border-[#93ccff]/40 font-label text-[11px] sm:text-xs whitespace-nowrap transition-all cursor-pointer shadow-xs active:scale-95"
              title={t.header.trackTicketTooltip}
            >
              <span className="material-symbols-outlined text-[15px] text-[#68dba9]">track_changes</span>
              <span>{t.header.trackTicketShort}</span>
            </button>
          )}
        </div>
      </header>

      {/* Banner Notifikasi Pemulihan Draft Otomatis */}
      {draftRestoredNotice && (
        <div className="p-3 rounded-xl bg-[#25a475]/15 border border-[#68dba9]/40 text-[#68dba9] text-xs font-body flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5 shadow-md animate-fadeIn">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[20px] text-[#68dba9] shrink-0">history_edu</span>
            <div>
              <p className="font-headline font-bold text-xs text-[#dae2fd]">
                Draft Formulir Otomatis Dipulihkan ({draftRestoredNotice.savedAt})
              </p>
              <p className="text-[11px] text-[#bfc7d2] leading-tight">
                Data isian field yang Anda ketik sebelumnya telah diamankan oleh sistem Auto-Save (interval 1 menit).
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0 self-end sm:self-auto">
            <button
              type="button"
              onClick={() => setDraftRestoredNotice(null)}
              className="px-2.5 py-0.5 rounded-lg bg-[#25a475]/30 hover:bg-[#25a475]/50 text-[#dae2fd] text-[11px] font-semibold transition-colors cursor-pointer"
            >
              Lanjutkan
            </button>
            <button
              type="button"
              onClick={handleDiscardDraft}
              className="px-2.5 py-0.5 rounded-lg bg-[#93000a]/30 hover:bg-[#93000a]/50 text-[#ffb4ab] text-[11px] font-semibold transition-colors cursor-pointer"
            >
              Buang Draft
            </button>
          </div>
        </div>
      )}

      {/* Frame Identitas Karyawan Pelapor (Khusus Workspace Teknisi) */}
      {isTechnicianEmergencyMode && (
        <div className="bg-[#171f33] border border-[#3f4850]/50 rounded-xl sm:rounded-2xl p-3 sm:p-4 md:p-5 shadow-sm space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2.5 border-b border-[#3f4850]/40">
            <div className="flex items-start sm:items-center gap-2.5 min-w-0 flex-1">
              <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-[#222a3d] border border-[#93ccff]/40 text-[#93ccff] flex items-center justify-center shadow-inner shrink-0 mt-0.5 sm:mt-0">
                <span className="material-symbols-outlined text-base sm:text-lg">person_search</span>
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                  <h3 className="font-headline font-bold text-xs sm:text-sm text-[#dae2fd]">
                    Identitas Karyawan Pelapor
                  </h3>
                  <span className="px-1.5 py-0.5 rounded text-[9px] sm:text-[10px] font-code bg-[#25a475]/20 text-[#68dba9] border border-[#68dba9]/30 shrink-0">
                    Direktori Karyawan Aktif
                  </span>
                </div>
                <p className="text-[11px] text-[#89929b] mt-0.5 leading-normal">
                  Ketik nama karyawan atau gunakan pencarian otomatis. Bidang pekerjaan terisi otomatis dari sistem.
                </p>
              </div>
            </div>
            {matchedEmployee && (
              <div className="flex items-center gap-1.5 text-xs font-code text-[#68dba9] bg-[#131b2e] px-2.5 py-0.5 rounded-lg border border-[#68dba9]/30 self-start sm:self-auto shrink-0">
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
                  required={isTechnicianEmergencyMode}
                  value={reporterName}
                  onChange={(e) => handleReporterNameChange(e.target.value)}
                  onFocus={() => setIsReporterDropdownOpen(true)}
                  placeholder="Ketik nama karyawan atau NIK..."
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
        <div className="bg-[#171f33]/90 border border-[#3f4850]/40 rounded-xl sm:rounded-2xl p-3.5 sm:p-5 md:p-6 shadow-sm space-y-3.5 sm:space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 sm:gap-4 pb-3 border-b border-[#3f4850]/40">
            <div className="flex items-start gap-2.5 min-w-0 flex-1">
              <span className="w-7 h-7 rounded bg-[#3198dc]/20 text-[#93ccff] font-code font-bold text-xs flex items-center justify-center border border-[#93ccff]/40 shrink-0 mt-0.5">
                01
              </span>
              <div className="min-w-0 flex-1">
                <label className="font-headline font-bold text-sm text-[#dae2fd] block leading-snug">Kategori Bantuan IT</label>
                <p className="text-xs text-[#89929b] mt-0.5 leading-relaxed">Pilih domain utama kendala teknis atau layanan yang Anda butuhkan</p>
              </div>
            </div>
            <div className="flex items-center gap-2 pl-9 sm:pl-0 shrink-0">
              <span className="text-[11px] font-code text-[#93ccff] bg-[#222a3d] px-2.5 py-0.5 sm:py-1 rounded border border-[#3f4850]/40 font-medium">
                Wajib Dipilih
              </span>
            </div>
          </div>

          {/* Tampilan Mobile: Dropdown Pilihan Kategori */}
          <div className="sm:hidden space-y-2">
            <label className="text-[11px] font-code text-[#93ccff] font-semibold flex items-center gap-1.5">
              <span className="material-symbols-outlined text-[16px]">category</span>
              <span>Pilih Kategori Kendala IT:</span>
            </label>
            <div className="relative">
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as any)}
                className="w-full appearance-none bg-[#0b1326] border-2 border-[#3198dc]/60 rounded-xl px-3.5 py-3 pr-10 text-xs font-headline font-semibold text-[#dae2fd] focus:outline-none focus:border-[#93ccff] focus:ring-1 focus:ring-[#93ccff]/40 shadow-inner"
              >
                <option value="hardware_network">Hardware • Perangkat & Konektivitas (Laptop, Monitor, LAN, Wi-Fi)</option>
                <option value="software">Software • ERP, Office & Aplikasi (Crash SAP, M365, OS)</option>
                <option value="access_account">Security • Manajemen Akun & Akses (Password SSO, 2FA, VPN)</option>
                <option value="support_user">Layanan • Onboarding & Digital (Akun baru, periferal, asistensi)</option>
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-[#93ccff]">
                <span className="material-symbols-outlined text-[20px]">expand_more</span>
              </div>
            </div>
            <p className="text-[11px] text-[#89929b] font-body">
              {category === 'hardware_network' && 'Mencakup kendala fisik PC/laptop, printer, kabel LAN, dan sinyal Wi-Fi kantor.'}
              {category === 'software' && 'Mencakup aplikasi enterprise, lisensi Office, freeze, atau error aplikasi kerja.'}
              {category === 'access_account' && 'Mencakup permohonan akses shared drive, pemulihan 2FA, dan reset password domain.'}
              {category === 'support_user' && 'Mencakup pendampingan perangkat baru dan panduan operasional IT kantor.'}
            </p>
          </div>

          {/* Tampilan Desktop: Kartu Pilihan Kategori */}
          <div className="hidden sm:grid grid-cols-2 lg:grid-cols-4 gap-3.5">
            {/* Card 1 */}
            <div
              onClick={() => setCategory('hardware_network')}
              className={`p-4 rounded-xl border-2 transition-all cursor-pointer flex flex-col justify-between min-h-[160px] ${category === 'hardware_network'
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
              className={`p-4 rounded-xl border-2 transition-all cursor-pointer flex flex-col justify-between min-h-[160px] ${category === 'software'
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
              className={`p-4 rounded-xl border-2 transition-all cursor-pointer flex flex-col justify-between min-h-[160px] ${category === 'access_account'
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
              className={`p-4 rounded-xl border-2 transition-all cursor-pointer flex flex-col justify-between min-h-[160px] ${category === 'support_user'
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
            <div className="bg-[#171f33]/90 border border-[#3f4850]/40 rounded-xl sm:rounded-2xl p-3.5 sm:p-5 md:p-6 shadow-sm space-y-3.5 sm:space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 sm:gap-4 pb-3 border-b border-[#3f4850]/40">
                <div className="flex items-start gap-2.5 min-w-0 flex-1">
                  <span className="w-7 h-7 rounded bg-[#3198dc]/20 text-[#93ccff] font-code font-bold text-xs flex items-center justify-center border border-[#93ccff]/40 shrink-0 mt-0.5">
                    02
                  </span>
                  <div className="min-w-0 flex-1">
                    <label className="font-headline font-bold text-sm text-[#dae2fd] block leading-snug">
                      Jenis Perangkat yang Mengalami Kendala
                    </label>
                    <p className="text-xs text-[#89929b] mt-0.5 leading-relaxed">
                      Pendeteksian otomatis PC/Laptop/Tablet atau pilih sarana presentasi rapat (TV, Proyektor), printer & jaringan
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 flex-wrap pl-9 sm:pl-0 shrink-0">
                  <span
                    className={`text-[10px] font-code px-2 py-0.5 rounded font-bold border ${resolutionMode === 'desktop'
                        ? 'bg-[#3198dc]/20 text-[#93ccff] border-[#93ccff]/40'
                        : 'bg-[#ffb77c]/20 text-[#ffb77c] border-[#ffb77c]/40'
                      }`}
                  >
                    {resolutionMode === 'desktop' ? '🖥️ Layar Desktop / Tablet' : '📱 Layar Mobile Smartphone'} ({viewportWidth}px)
                  </span>
                  <span className="text-xs font-label text-[#89929b]">Pilih 1 unit</span>
                </div>
              </div>

              {/* Tampilan Mobile: Dropdown Jenis Perangkat */}
              <div className="sm:hidden space-y-2">
                <label className="text-[11px] font-code text-[#93ccff] font-semibold flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[16px]">devices</span>
                  <span>Pilih Jenis Perangkat yang Terkendala:</span>
                </label>
                <div className="relative">
                  <select
                    value={selectedDeviceSlot}
                    onChange={(e) => {
                      const val = e.target.value as 'active_detected' | 'tv' | 'projector' | 'printer' | 'router';
                      setSelectedDeviceSlot(val);
                      if (val === 'active_detected') {
                        if (tagRegStatus === 'registered') {
                          setCustomAssetTag(FORM_FACTOR_OPTIONS[activeFormFactor].defaultAssetTag);
                        }
                      } else if (val === 'tv') {
                        setCustomAssetTag('ITL-TV-2026-001');
                        setOwnership('company_asset');
                      } else if (val === 'projector') {
                        setCustomAssetTag('ITL-PRJ-2026-001');
                        setOwnership('company_asset');
                      } else if (val === 'printer') {
                        setCustomAssetTag('ITL-PRN-2026-001');
                        setOwnership('company_asset');
                      } else if (val === 'router') {
                        setCustomAssetTag('ITL-NET-2026-001');
                        setOwnership('company_asset');
                      }
                    }}
                    className="w-full appearance-none bg-[#0b1326] border-2 border-[#3198dc]/60 rounded-xl px-3.5 py-3 pr-10 text-xs font-headline font-semibold text-[#dae2fd] focus:outline-none focus:border-[#93ccff] focus:ring-1 focus:ring-[#93ccff]/40 shadow-inner"
                  >
                    <option value="active_detected">
                      Perangkat Anda ({activeDetectedSpec.modelName.split('(')[0].trim()}) • Live Telemetri
                    </option>
                    <option value="tv">Televisi Rapat • Smart TV Fasilitas Presentasi</option>
                    <option value="projector">Proyektor Rapat • Laser / LCD Sarana Rapat</option>
                    <option value="printer">Printer Jaringan • Periferal Cetak Kantor</option>
                    <option value="router">Router & Switch • Infrastruktur Jaringan LAN</option>
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-[#93ccff]">
                    <span className="material-symbols-outlined text-[20px]">expand_more</span>
                  </div>
                </div>
              </div>

              {/* Tampilan Desktop: Lima Kartu Pilihan Perangkat */}
              <div className="hidden sm:grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                {/* KARTU 1: Perangkat Anda (Live Telemetri) */}
                <button
                  type="button"
                  onClick={() => {
                    setSelectedDeviceSlot('active_detected');
                    if (tagRegStatus === 'registered') {
                      setCustomAssetTag(FORM_FACTOR_OPTIONS[activeFormFactor].defaultAssetTag);
                    }
                  }}
                  className={`flex flex-col items-center justify-center p-3 rounded-xl border transition-all text-center relative overflow-hidden cursor-pointer ${selectedDeviceSlot === 'active_detected'
                      ? 'border-2 border-[#93ccff] bg-[#3198dc]/15 text-[#93ccff] shadow-md ring-1 ring-[#93ccff]/30'
                      : 'border-[#3f4850]/50 bg-[#131b2e] hover:border-[#89929b] text-[#bfc7d2]'
                    }`}
                >
                  <div className="absolute top-1.5 right-1.5 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#68dba9] animate-pulse"></span>
                    <span className="text-[8px] font-code text-[#68dba9] font-bold">Auto</span>
                  </div>
                  <span className="material-symbols-outlined text-[26px] mb-1 text-[#93ccff]">
                    {activeDetectedSpec.formFactor === 'smartphone'
                      ? 'smartphone'
                      : activeDetectedSpec.formFactor === 'tablet'
                        ? 'tablet'
                        : activeDetectedSpec.platform === 'mac'
                          ? 'laptop_mac'
                          : 'laptop_windows'}
                  </span>
                  <span className="text-xs font-bold leading-tight text-[#dae2fd]">
                    Perangkat Anda
                  </span>
                  <span className="text-[10px] font-code text-[#93ccff] mt-0.5 max-w-[90%] truncate">
                    {activeDetectedSpec.modelName.split('(')[0].trim()}
                  </span>
                  <span className="text-[9px] font-code text-[#68dba9] mt-1 bg-[#060e20] px-2 py-0.5 rounded border border-[#68dba9]/40 font-semibold">
                    Live Telemetri
                  </span>
                </button>

                {/* KARTU 2: Televisi Rapat */}
                <button
                  type="button"
                  onClick={() => {
                    setSelectedDeviceSlot('tv');
                    setCustomAssetTag('ITL-TV-2026-001');
                    setOwnership('company_asset');
                  }}
                  className={`flex flex-col items-center justify-center p-3 rounded-xl border transition-all text-center relative overflow-hidden cursor-pointer ${selectedDeviceSlot === 'tv'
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
                    Fasilitas Rapat
                  </span>
                </button>

                {/* KARTU 3: Proyektor Rapat */}
                <button
                  type="button"
                  onClick={() => {
                    setSelectedDeviceSlot('projector');
                    setCustomAssetTag('ITL-PRJ-2026-001');
                    setOwnership('company_asset');
                  }}
                  className={`flex flex-col items-center justify-center p-3 rounded-xl border transition-all text-center relative overflow-hidden cursor-pointer ${selectedDeviceSlot === 'projector'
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
                    Fasilitas Rapat
                  </span>
                </button>

                {/* KARTU 4: Printer Jaringan */}
                <button
                  type="button"
                  onClick={() => {
                    setSelectedDeviceSlot('printer');
                    setCustomAssetTag('ITL-PRN-2026-001');
                    setOwnership('company_asset');
                  }}
                  className={`flex flex-col items-center justify-center p-3 rounded-xl border transition-all text-center relative overflow-hidden cursor-pointer ${selectedDeviceSlot === 'printer'
                      ? 'border-2 border-[#93ccff] bg-[#3198dc]/15 text-[#93ccff] shadow-md ring-1 ring-[#93ccff]/30'
                      : 'border-[#3f4850]/50 bg-[#131b2e] hover:border-[#89929b] text-[#bfc7d2]'
                    }`}
                >
                  <div className="absolute top-1.5 right-1.5">
                    <span className="text-[8px] font-code font-bold px-1.5 py-0.2 rounded bg-[#ff9800]/20 text-[#ffe082] border border-[#ff9800]/40">
                      Periferal
                    </span>
                  </div>
                  <span className="material-symbols-outlined text-[26px] mb-1 text-[#ffe082]">print</span>
                  <span className="text-xs font-bold leading-tight text-[#dae2fd]">Printer Jaringan</span>
                  <span className="text-[10px] font-code text-[#89929b] mt-0.5">Periferal Cetak</span>
                  <span className="text-[9px] font-code text-[#89929b] mt-1 bg-[#060e20] px-2 py-0.5 rounded border border-[#3f4850]/40">
                    Periferal Kantor
                  </span>
                </button>

                {/* KARTU 5: Router & Switch */}
                <button
                  type="button"
                  onClick={() => {
                    setSelectedDeviceSlot('router');
                    setCustomAssetTag('ITL-NET-2026-001');
                    setOwnership('company_asset');
                  }}
                  className={`flex flex-col items-center justify-center p-3 rounded-xl border transition-all text-center relative overflow-hidden cursor-pointer ${selectedDeviceSlot === 'router'
                      ? 'border-2 border-[#93ccff] bg-[#3198dc]/15 text-[#93ccff] shadow-md ring-1 ring-[#93ccff]/30'
                      : 'border-[#3f4850]/50 bg-[#131b2e] hover:border-[#89929b] text-[#bfc7d2]'
                    }`}
                >
                  <div className="absolute top-1.5 right-1.5">
                    <span className="text-[8px] font-code font-bold px-1.5 py-0.2 rounded bg-[#00bcd4]/20 text-[#80deea] border border-[#00bcd4]/40">
                      Jaringan
                    </span>
                  </div>
                  <span className="material-symbols-outlined text-[26px] mb-1 text-[#80deea]">router</span>
                  <span className="text-xs font-bold leading-tight text-[#dae2fd]">Router & Switch</span>
                  <span className="text-[10px] font-code text-[#89929b] mt-0.5">Infrastruktur LAN</span>
                  <span className="text-[9px] font-code text-[#89929b] mt-1 bg-[#060e20] px-2 py-0.5 rounded border border-[#3f4850]/40">
                    Infrastruktur LAN
                  </span>
                </button>
              </div>

              {/* PANEL KONTROL KARTU 1: DETEKSI PERANGKAT ANDA SAAT INI (LIVE TELEMETRI) */}
              {selectedDeviceSlot === 'active_detected' && (
                <div className="p-4 rounded-xl bg-[#0e172a] border border-[#68dba9]/30 space-y-3 animate-fadeIn">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-[#3f4850]/40">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#68dba9] animate-pulse"></span>
                      <span className="text-xs font-headline font-bold text-[#dae2fd]">
                        Telemetri Perangkat Nyata: {activeDetectedSpec.modelName}
                      </span>
                      <span className="px-1.5 py-0.2 rounded text-[10px] font-code bg-[#25a475]/20 text-[#68dba9] border border-[#68dba9]/40 font-bold">
                        Live Detected
                      </span>
                      <span className="px-1.5 py-0.2 rounded text-[10px] font-code bg-[#ffb77c]/20 text-[#ffb77c] border border-[#ffb77c]/40 font-bold">
                        Tidak Terdaftar di CMDB
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowSpecModal(true)}
                      className="px-2.5 py-1 rounded-lg bg-[#222a3d] hover:bg-[#3198dc] text-[#93ccff] hover:text-[#002c47] font-headline text-[11px] font-bold border border-[#3f4850]/50 flex items-center gap-1 transition-all cursor-pointer self-start sm:self-auto shrink-0"
                    >
                      <span className="material-symbols-outlined text-xs">visibility</span>
                      <span>Buka Detail Probe</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 text-[11px] font-code">
                    <div className="bg-[#131b2e] p-2 rounded-lg border border-[#3f4850]/30">
                      <span className="text-[#89929b] block text-[9px]">KARTU GRAFIS (GPU ASLI)</span>
                      <span className="text-[#68dba9] font-bold block truncate" title={activeDetectedSpec.graphics}>
                        {activeDetectedSpec.graphics?.split('•')[0] || 'WebGL GPU'}
                      </span>
                    </div>
                    <div className="bg-[#131b2e] p-2 rounded-lg border border-[#3f4850]/30">
                      <span className="text-[#89929b] block text-[9px]">CPU LOGICAL THREADS</span>
                      <span className="text-[#93ccff] font-bold block truncate">
                        {activeDetectedSpec.processor?.split('(')[0] || 'Multi-Core CPU'}
                      </span>
                    </div>
                    <div className="bg-[#131b2e] p-2 rounded-lg border border-[#3f4850]/30">
                      <span className="text-[#89929b] block text-[9px]">ESTIMASI MEMORI RAM</span>
                      <span className="text-[#dae2fd] font-bold block truncate">
                        {activeDetectedSpec.memory?.split('(')[0] || '8 - 16 GB'}
                      </span>
                    </div>
                    <div className="bg-[#131b2e] p-2 rounded-lg border border-[#3f4850]/30">
                      <span className="text-[#89929b] block text-[9px]">RESOLUSI DISPLAY ASLI</span>
                      <span className="text-[#ffe082] font-bold block truncate">
                        {activeDetectedSpec.display?.split('(')[0] || `${viewportWidth}x${viewportHeight}`}
                      </span>
                    </div>
                  </div>

                  <div className="p-2.5 rounded-lg bg-[#25a475]/10 border border-[#68dba9]/30 flex items-start gap-2 text-[11px]">
                    <span className="material-symbols-outlined text-[#68dba9] text-[16px] shrink-0 mt-0.5">verified_user</span>
                    <p className="text-[#bfc7d2] leading-relaxed">
                      Spesifikasi dibaca langsung dari peramban perangkat yang Anda gunakan sekarang untuk mempermudah analisa teknisi.
                      <strong className="text-[#dae2fd]"> Data ini bersifat Read-Only untuk tiket ini dan TIDAK akan didaftarkan otomatis ke database inventaris aset kantor (CMDB).</strong>
                    </p>
                  </div>
                </div>
              )}

              {/* KETERANGAN FASILITAS BERSAMA (NON-TELEMETRI UNTUK TV, PROYEKTOR, PRINTER, DAN ROUTER) */}
              {selectedDeviceSlot !== 'active_detected' && (
                <div className="p-3.5 sm:p-4 rounded-xl bg-[#0e172a] border border-[#3f4850]/40 flex items-start gap-3 text-xs animate-fadeIn">
                  <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-[#3198dc]/20 text-[#93ccff] flex items-center justify-center shrink-0 mt-0.5 border border-[#93ccff]/30">
                    <span className="material-symbols-outlined text-[18px] sm:text-[20px]">
                      {selectedDeviceSlot === 'tv'
                        ? 'tv'
                        : selectedDeviceSlot === 'projector'
                        ? 'present_to_all'
                        : selectedDeviceSlot === 'printer'
                        ? 'print'
                        : 'router'}
                    </span>
                  </div>
                  <div className="space-y-1 min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-headline font-bold text-xs sm:text-sm text-[#dae2fd]">
                        {selectedDeviceSlot === 'tv'
                          ? 'Televisi Ruang Rapat (Sarana Presentasi)'
                          : selectedDeviceSlot === 'projector'
                          ? 'Proyektor Ruang Rapat (Sarana Proyeksi)'
                          : selectedDeviceSlot === 'printer'
                          ? 'Printer Jaringan Kantor'
                          : 'Router & Switch Jaringan Kantor'}
                      </span>
                      <span className="text-[10px] font-code bg-[#3198dc]/20 text-[#93ccff] border border-[#93ccff]/40 px-2 py-0.5 rounded font-semibold">
                        Fasilitas Kantor
                      </span>
                    </div>
                    <p className="text-[#bfc7d2] text-[11px] leading-relaxed">
                      {selectedDeviceSlot === 'tv'
                        ? 'Tiket ditujukan untuk perbaikan atau kendala display televisi presentasi ruang rapat kantor. Masukkan nomor tag aset atau lokasi ruang rapat pada Bagian 03 di bawah.'
                        : selectedDeviceSlot === 'projector'
                        ? 'Tiket ditujukan untuk penanganan proyektor ruang rapat (kendala optik, lampu proyektor, keystone, input sinyal HDMI/VGA, atau filter suhu pendingin).'
                        : selectedDeviceSlot === 'printer'
                        ? 'Tiket ditujukan untuk perbaikan printer jaringan bersama kantor (paper jam, toner habis, error print spooler, kendala scan to email, atau koneksi LAN printer).'
                        : 'Tiket ditujukan untuk kendala infrastruktur jaringan bersama gedung (port LAN meja mati, access point Wi-Fi kantor drop, masalah patch cord server rack, atau routing switch).'}
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* SECTION 03: STATUS KEPEMILIKAN & IDENTITAS PERANGKAT */}
            <div className="bg-[#171f33]/90 border border-[#3f4850]/40 rounded-xl sm:rounded-2xl p-3.5 sm:p-5 md:p-6 shadow-sm space-y-3.5 sm:space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 sm:gap-4 pb-3 border-b border-[#3f4850]/40">
                <div className="flex items-start gap-2.5 min-w-0 flex-1">
                  <span className="w-7 h-7 rounded bg-[#3198dc]/20 text-[#93ccff] font-code font-bold text-xs flex items-center justify-center border border-[#93ccff]/40 shrink-0 mt-0.5">
                    03
                  </span>
                  <div className="min-w-0 flex-1">
                    <label className="font-headline font-bold text-sm text-[#dae2fd] block leading-snug">
                      Status Kepemilikan & Identitas Perangkat
                    </label>
                    <p className="text-xs text-[#89929b] mt-0.5 leading-relaxed">
                      Klasifikasi kepemilikan, telemetri Serial/IMEI otomatis, dan verifikasi registrasi tag CMDB
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 pl-9 sm:pl-0 shrink-0">
                  {selectedDeviceSlot === 'active_detected' ? (
                    <span className="text-xs font-code text-[#68dba9] bg-[#25a475]/15 px-2.5 py-0.5 sm:py-1 rounded border border-[#68dba9]/30 flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-[15px]">verified</span>
                      <span>Hardware Telemetry Synced</span>
                    </span>
                  ) : (
                    <span className="text-xs font-code text-[#93ccff] bg-[#3198dc]/15 px-2.5 py-0.5 sm:py-1 rounded border border-[#93ccff]/30 flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-[15px]">apartment</span>
                      <span>Fasilitas Bersama Kantor</span>
                    </span>
                  )}
                </div>
              </div>

              {/* Tampilan Mobile: Dropdown Pilihan Status Kepemilikan */}
              <div className="sm:hidden space-y-2">
                <label className="text-[11px] font-code text-[#93ccff] font-semibold flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[16px]">verified_user</span>
                  <span>Pilih Status Kepemilikan Unit:</span>
                </label>
                <div className="relative">
                  <select
                    value={ownership}
                    onChange={(e) => setOwnership(e.target.value as any)}
                    className="w-full appearance-none bg-[#0b1326] border-2 border-[#3198dc]/60 rounded-xl px-3.5 py-3 pr-10 text-xs font-headline font-semibold text-[#dae2fd] focus:outline-none focus:border-[#93ccff] focus:ring-1 focus:ring-[#93ccff]/40 shadow-inner"
                  >
                    <option value="company_asset">Aset Inventaris Kantor • Dikeluarkan resmi IT & Terdata di CMDB</option>
                    <option value="byod">Perangkat Pribadi (BYOD) • Milik karyawan untuk keperluan kerja</option>
                    <option value="other_device">Perangkat Lain / Bersama • Fasilitas bersama / proyektor / rekan</option>
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-[#93ccff]">
                    <span className="material-symbols-outlined text-[20px]">expand_more</span>
                  </div>
                </div>
              </div>

              {/* Tampilan Desktop: Tiga Kartu Pilihan Kepemilikan */}
              <div className="hidden sm:grid grid-cols-1 md:grid-cols-3 gap-3">
                <label
                  onClick={() => setOwnership('company_asset')}
                  className={`flex items-start gap-3 p-4 rounded-xl border-2 cursor-pointer transition-all ${ownership === 'company_asset'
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
                  className={`flex items-start gap-3 p-4 rounded-xl border-2 cursor-pointer transition-all ${ownership === 'byod'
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
                  className={`flex items-start gap-3 p-4 rounded-xl border-2 cursor-pointer transition-all ${ownership === 'other_device'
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
                <div className="p-4 rounded-xl bg-[#060e20] border border-[#3f4850]/60 space-y-3 shadow-inner">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <label className="text-xs font-label font-medium text-[#dae2fd] flex items-center gap-2">
                      <span className="material-symbols-outlined text-[18px] text-[#68dba9]">fingerprint</span>
                      <span>Serial Number (S/N) / IMEI Hardware (Deteksi Live Real-Time)</span>
                    </label>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {effectiveHardwareIdentity.isManualOverride ? (
                        <span className="text-[10px] font-code text-[#ffb77c] bg-[#ffb77c]/15 px-2.5 py-0.5 rounded border border-[#ffb77c]/30 flex items-center gap-1 font-semibold">
                          <span className="material-symbols-outlined text-[13px]">tune</span>
                          <span>S/N Manual Disesuaikan</span>
                        </span>
                      ) : (
                        <span className="text-[10px] font-code text-[#68dba9] bg-[#25a475]/15 px-2.5 py-0.5 rounded border border-[#68dba9]/30 flex items-center gap-1 font-semibold">
                          <span className="material-symbols-outlined text-[13px]">sensors</span>
                          <span>Live Probe: {effectiveHardwareIdentity.isCellular ? 'Baseband Modem / IMEI' : 'BIOS SMBIOS Chip'}</span>
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Input Box & Action Buttons */}
                  {!isEditingSerial ? (
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                      <div className="relative flex-1 flex items-center">
                        <input
                          type="text"
                          readOnly
                          value={effectiveHardwareIdentity.displayString}
                          className="w-full px-4 py-2.5 pr-20 rounded-xl bg-[#0b1326] border border-[#3f4850]/80 text-[#68dba9] font-code font-bold text-xs focus:outline-none cursor-default select-all"
                        />
                        <button
                          type="button"
                          onClick={() => handleCopyText(effectiveHardwareIdentity.displayString)}
                          className="absolute right-2 px-2.5 py-1 rounded-lg bg-[#222a3d] hover:bg-[#2d3449] text-[#bfc7d2] hover:text-[#93ccff] font-code text-[11px] border border-[#3f4850]/50 flex items-center gap-1 transition-all"
                        >
                          <span className="material-symbols-outlined text-[13px]">content_copy</span>
                          <span>{copiedNotification === effectiveHardwareIdentity.displayString ? 'Tersalin!' : 'Salin'}</span>
                        </button>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0 flex-wrap">
                        <button
                          type="button"
                          onClick={() => {
                            setTempManualSerial(effectiveHardwareIdentity.serialNumber);
                            setIsEditingSerial(true);
                          }}
                          className="px-3 py-2 rounded-xl bg-[#131b2e] hover:bg-[#1e293b] text-[#93ccff] hover:text-white font-code text-xs border border-[#3198dc]/40 hover:border-[#3198dc] flex items-center gap-1.5 transition-all shadow-sm"
                          title="Sesuaikan nomor seri dengan stiker fisik atau hasil perintah BIOS di perangkat Anda"
                        >
                          <span className="material-symbols-outlined text-[15px]">edit</span>
                          <span>Sesuaikan S/N</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setShowExtractionGuide(!showExtractionGuide)}
                          className={`px-3 py-2 rounded-xl font-code text-xs border flex items-center gap-1.5 transition-all ${
                            showExtractionGuide
                              ? 'bg-[#3198dc]/20 text-[#93ccff] border-[#3198dc]'
                              : 'bg-[#1b2333] hover:bg-[#222c40] text-[#bfc7d2] border-[#3f4850]/50'
                          }`}
                          title="Panduan resmi cara memeriksa nomor seri/IMEI asli pada berbagai sistem operasi"
                        >
                          <span className="material-symbols-outlined text-[15px]">help_outline</span>
                          <span>Cara Cek di OS</span>
                        </button>

                        {effectiveHardwareIdentity.isManualOverride && (
                          <button
                            type="button"
                            onClick={() => {
                              setManualSerialNumber('');
                              setIsEditingSerial(false);
                            }}
                            className="px-2.5 py-2 rounded-xl bg-[#ffb77c]/10 hover:bg-[#ffb77c]/20 text-[#ffb77c] font-code text-xs border border-[#ffb77c]/30 flex items-center gap-1 transition-all"
                            title="Kembalikan nomor seri ke hasil deteksi telemetri live hardware"
                          >
                            <span className="material-symbols-outlined text-[14px]">history</span>
                            <span>Reset Live</span>
                          </button>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-2 p-3 rounded-xl bg-[#0b1326] border border-[#3198dc]/50">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-label text-[#93ccff] font-semibold flex items-center gap-1.5">
                          <span className="material-symbols-outlined text-[14px]">edit_note</span>
                          <span>Input Nomor Seri / IMEI Fisik Manual:</span>
                        </span>
                        <span className="text-[10px] text-[#89929b] font-code">
                          Tekan Simpan setelah selesai
                        </span>
                      </div>
                      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                        <input
                          type="text"
                          value={tempManualSerial}
                          onChange={(e) => setTempManualSerial(e.target.value)}
                          placeholder="Ketik S/N dari stiker / BIOS (contoh: PF-4X89K2 atau IMEI 15 digit)..."
                          className="flex-1 px-4 py-2 rounded-xl bg-[#060e20] border border-[#3198dc]/60 text-white font-code text-xs focus:outline-none focus:border-[#93ccff] select-all"
                          autoFocus
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              if (tempManualSerial.trim()) {
                                setManualSerialNumber(tempManualSerial.trim());
                              }
                              setIsEditingSerial(false);
                            } else if (e.key === 'Escape') {
                              setIsEditingSerial(false);
                            }
                          }}
                        />
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              if (tempManualSerial.trim()) {
                                setManualSerialNumber(tempManualSerial.trim());
                              }
                              setIsEditingSerial(false);
                            }}
                            className="px-3 py-2 rounded-xl bg-[#25a475] hover:bg-[#25a475]/80 text-white font-code text-xs font-bold flex items-center gap-1 shadow-sm transition-all"
                          >
                            <span className="material-symbols-outlined text-[14px]">check</span>
                            <span>Simpan</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setIsEditingSerial(false)}
                            className="px-3 py-2 rounded-xl bg-[#222a3d] hover:bg-[#2d3449] text-[#bfc7d2] font-code text-xs border border-[#3f4850]/50 flex items-center gap-1 transition-all"
                          >
                            <span>Batal</span>
                          </button>
                          {effectiveHardwareIdentity.isManualOverride && (
                            <button
                              type="button"
                              onClick={() => {
                                setManualSerialNumber('');
                                setIsEditingSerial(false);
                              }}
                              className="px-2.5 py-2 rounded-xl bg-[#ffb77c]/10 text-[#ffb77c] font-code text-xs border border-[#ffb77c]/30 flex items-center gap-1 transition-all"
                            >
                              <span>Reset Live</span>
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                  <p className="text-[11px] font-body text-[#89929b] leading-relaxed">
                    Nomor seri unik hardware diekstrak secara otomatis dari platform peramban aktif Anda (<strong>{activeDetectedSpec.platformLabel}</strong>). Jika Anda memiliki nomor seri fisik dari stiker mesin atau BIOS, Anda dapat menekan tombol <strong>Sesuaikan S/N</strong> di atas.
                  </p>

                  {/* PANDUAN EKSTRAKSI SERIAL NUMBER PER PERANGKAT (EXPANDABLE) */}
                  {showExtractionGuide && (
                    <div className="pt-3 border-t border-[#3f4850]/50 space-y-3">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-[#10192e] p-3 rounded-xl border border-[#3198dc]/30">
                        <div className="flex items-center gap-2">
                          <span className="material-symbols-outlined text-[18px] text-[#93ccff]">menu_book</span>
                          <span className="text-xs font-headline font-bold text-[#dae2fd]">
                            Panduan Cara Ekstraksi Serial Number & IMEI Asli Perangkat
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => setShowExtractionGuide(false)}
                          className="text-[#89929b] hover:text-white p-1 rounded-lg hover:bg-[#222a3d] self-end sm:self-auto transition-colors"
                          title="Tutup Panduan"
                        >
                          <span className="material-symbols-outlined text-[16px]">close</span>
                        </button>
                      </div>

                      {/* Filter Platform Tabs */}
                      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-thin">
                        <button
                          type="button"
                          onClick={() => setActiveGuidePlatform('all')}
                          className={`px-2.5 py-1 rounded-lg font-code text-[11px] shrink-0 border transition-all ${
                            activeGuidePlatform === 'all'
                              ? 'bg-[#3198dc] text-white border-[#3198dc]'
                              : 'bg-[#0b1326] text-[#bfc7d2] border-[#3f4850]/60 hover:border-[#89929b]'
                          }`}
                        >
                          Semua Platform
                        </button>
                        {allExtractionGuides.map((guide) => {
                          const isCurrentClientPlatform =
                            (guide.platform === 'windows' && activeDetectedSpec.platform === 'windows') ||
                            (guide.platform === 'android' && (activeDetectedSpec.platform === 'android' || activeDetectedSpec.platform === 'tablet_android')) ||
                            (guide.platform === 'iphone' && (activeDetectedSpec.platform === 'iphone' || activeDetectedSpec.platform === 'tablet_ios')) ||
                            (guide.platform === 'mac' && activeDetectedSpec.platform === 'mac') ||
                            (guide.platform === 'linux' && activeDetectedSpec.platform === 'linux');

                          return (
                            <button
                              key={guide.platform}
                              type="button"
                              onClick={() => setActiveGuidePlatform(guide.platform)}
                              className={`px-2.5 py-1 rounded-lg font-code text-[11px] shrink-0 border flex items-center gap-1.5 transition-all ${
                                activeGuidePlatform === guide.platform
                                  ? 'bg-[#3198dc] text-white border-[#3198dc]'
                                  : 'bg-[#0b1326] text-[#bfc7d2] border-[#3f4850]/60 hover:border-[#89929b]'
                              }`}
                            >
                              <span className="material-symbols-outlined text-[13px]">{guide.icon}</span>
                              <span>{guide.platform === 'windows' ? 'Windows' : guide.platform === 'android' ? 'Android' : guide.platform === 'iphone' ? 'iOS' : guide.platform === 'mac' ? 'Mac' : 'Linux'}</span>
                              {isCurrentClientPlatform && (
                                <span className="w-1.5 h-1.5 rounded-full bg-[#68dba9]"></span>
                              )}
                            </button>
                          );
                        })}
                      </div>

                      {/* Guide Cards */}
                      <div className="space-y-2.5">
                        {allExtractionGuides
                          .filter((g) => activeGuidePlatform === 'all' || activeGuidePlatform === g.platform)
                          .map((guide) => {
                            const isCurrentClientPlatform =
                              (guide.platform === 'windows' && activeDetectedSpec.platform === 'windows') ||
                              (guide.platform === 'android' && (activeDetectedSpec.platform === 'android' || activeDetectedSpec.platform === 'tablet_android')) ||
                              (guide.platform === 'iphone' && (activeDetectedSpec.platform === 'iphone' || activeDetectedSpec.platform === 'tablet_ios')) ||
                              (guide.platform === 'mac' && activeDetectedSpec.platform === 'mac') ||
                              (guide.platform === 'linux' && activeDetectedSpec.platform === 'linux');

                            return (
                              <div
                                key={guide.platform}
                                className={`p-3.5 rounded-xl border space-y-2.5 transition-all ${
                                  isCurrentClientPlatform
                                    ? 'bg-[#0d182e] border-[#3198dc]/60 ring-1 ring-[#3198dc]/30'
                                    : 'bg-[#081024] border-[#3f4850]/40'
                                }`}
                              >
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 pb-1 border-b border-[#3f4850]/30">
                                  <div className="flex items-center gap-2">
                                    <span className="material-symbols-outlined text-[17px] text-[#93ccff]">{guide.icon}</span>
                                    <span className="text-xs font-headline font-bold text-[#dae2fd]">
                                      {guide.platformName}
                                    </span>
                                  </div>
                                  {isCurrentClientPlatform && (
                                    <span className="text-[10px] font-code text-[#68dba9] bg-[#25a475]/20 px-2 py-0.5 rounded border border-[#68dba9]/30 font-semibold self-start sm:self-auto">
                                      Perangkat Aktif Anda
                                    </span>
                                  )}
                                </div>

                                {/* Primary Method */}
                                <div className="space-y-1">
                                  <span className="text-[11px] font-label text-[#89929b] block">
                                    {guide.primaryMethodName}:
                                  </span>
                                  <div className="flex items-center gap-2">
                                    <code className="flex-1 px-3 py-1.5 rounded-lg bg-[#040813] border border-[#3f4850]/60 font-code text-xs text-[#93ccff] break-all select-all">
                                      {guide.primaryCommandOrStep}
                                    </code>
                                    {guide.primaryCommandType === 'command' || guide.primaryCommandType === 'code' ? (
                                      <button
                                        type="button"
                                        onClick={() => handleCopyText(guide.primaryCommandOrStep)}
                                        className="px-2.5 py-1.5 rounded-lg bg-[#222a3d] hover:bg-[#2d3449] text-[#bfc7d2] hover:text-[#93ccff] font-code text-[11px] border border-[#3f4850]/50 shrink-0 flex items-center gap-1 transition-all"
                                        title="Salin Perintah"
                                      >
                                        <span className="material-symbols-outlined text-[13px]">content_copy</span>
                                        <span>{copiedNotification === guide.primaryCommandOrStep ? 'Tersalin!' : 'Salin'}</span>
                                      </button>
                                    ) : null}
                                  </div>
                                </div>

                                {/* Secondary Method if present */}
                                {guide.secondaryMethodName && guide.secondaryCommandOrStep && (
                                  <div className="space-y-1">
                                    <span className="text-[11px] font-label text-[#89929b] block">
                                      {guide.secondaryMethodName}:
                                    </span>
                                    <div className="flex items-center gap-2">
                                      <code className="flex-1 px-3 py-1.5 rounded-lg bg-[#040813] border border-[#3f4850]/60 font-code text-xs text-[#dae2fd] break-all select-all">
                                        {guide.secondaryCommandOrStep}
                                      </code>
                                      {guide.secondaryCommandType === 'command' || guide.secondaryCommandType === 'code' ? (
                                        <button
                                          type="button"
                                          onClick={() => handleCopyText(guide.secondaryCommandOrStep!)}
                                          className="px-2.5 py-1.5 rounded-lg bg-[#222a3d] hover:bg-[#2d3449] text-[#bfc7d2] hover:text-[#93ccff] font-code text-[11px] border border-[#3f4850]/50 shrink-0 flex items-center gap-1 transition-all"
                                          title="Salin Perintah"
                                        >
                                          <span className="material-symbols-outlined text-[13px]">content_copy</span>
                                          <span>{copiedNotification === guide.secondaryCommandOrStep ? 'Tersalin!' : 'Salin'}</span>
                                        </button>
                                      ) : null}
                                    </div>
                                  </div>
                                )}

                                {/* Physical Sticker Note */}
                                <p className="text-[10px] font-body text-[#89929b] flex items-start gap-1.5 pt-0.5">
                                  <span className="material-symbols-outlined text-[13px] text-[#ffb77c] shrink-0 mt-0.5">info</span>
                                  <span>{guide.notes}</span>
                                </p>
                              </div>
                            );
                          })}
                      </div>
                    </div>
                  )}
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
                      Verifikasi IT Manager
                    </span>
                  </div>

                  <p className="text-xs font-body text-[#bfc7d2] leading-relaxed">
                    Sesuai kebijakan tata kelola IT, seluruh aset dinas kantor wajib terdaftar dalam CMDB IT. Jika unit Anda merupakan perangkat baru atau belum memiliki stiker barcode tag aset kantor, nomor tag harus diregistrasikan terlebih dahulu di portal IT Manager.
                  </p>

                  {/* Pilihan Status Registrasi Tag Inventaris */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    <label
                      onClick={() => setTagRegStatus('registered')}
                      className={`p-3 rounded-xl border cursor-pointer transition-all flex items-start gap-2.5 ${tagRegStatus === 'registered'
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
                      className={`p-3 rounded-xl border cursor-pointer transition-all flex items-start gap-2.5 ${tagRegStatus === 'pending_registration'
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
                        Tiket ini akan otomatis menyertakan <strong>Permohonan Registrasi Aset Baru</strong> ke antrean verifikasi <strong>IT Operations Manager</strong>. IT Manager akan memvalidasi faktur pengadaan & telemetri hardware di portal IT Manager, lalu mencetak serta menerbitkan nomor stiker barcode CMDB resmi untuk unit ini.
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
                    Karena status kepemilikan merupakan <strong>Perangkat Pribadi Karyawan (BYOD)</strong>, perangkat ini tidak memerlukan Nomor Tag Inventaris Korporat. Identitas dan riwayat servis perangkat sepenuhnya diikat pada <strong>Serial Number / IMEI Hardware ({effectiveHardwareIdentity.displayString})</strong> yang terdeteksi otomatis di atas.
                  </p>
                </div>
              )}

              {/* Input Nomor Tag Inventaris jika memilih TV, Proyektor, Printer, atau Router */}
              {selectedDeviceSlot !== 'active_detected' && ownership !== 'other_device' && (
                <div className="p-4 rounded-xl bg-[#131b2e] border border-[#3198dc]/30 space-y-3">
                  <div className="flex items-center justify-between pb-2 border-b border-[#3f4850]/40">
                    <label className="text-xs font-label font-bold text-[#dae2fd] flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-[16px] text-[#93ccff]">barcode_scanner</span>
                      {selectedDeviceSlot === 'tv'
                        ? 'Nomor Tag Inventaris Televisi / Display Ruang Rapat'
                        : selectedDeviceSlot === 'projector'
                          ? 'Nomor Tag Inventaris Proyektor Ruang Rapat'
                          : selectedDeviceSlot === 'printer'
                            ? 'Nomor Tag Inventaris Printer Jaringan'
                            : 'Nomor Tag Inventaris Router & Switch'}
                    </label>
                    <span className="text-[10px] font-code text-[#68dba9] bg-[#25a475]/15 px-2 py-0.5 rounded border border-[#68dba9]/30">
                      Aset Fasilitas Kantor
                    </span>
                  </div>

                  <p className="text-xs font-body text-[#bfc7d2] leading-relaxed">
                    Nomor stiker tag aset fisik yang tertempel pada perangkat bersama / sarana rapat.
                  </p>

                  <div className="relative">
                    <input
                      type="text"
                      value={customAssetTag}
                      onChange={(e) => setCustomAssetTag(e.target.value)}
                      placeholder={
                        selectedDeviceSlot === 'tv'
                          ? 'Contoh: ITL-TV-2026-001 (Layar Ruang Rapat Lt. 2)'
                          : selectedDeviceSlot === 'projector'
                            ? 'Contoh: ITL-PRJ-2026-001 (Proyektor Rapat Serbaguna)'
                            : selectedDeviceSlot === 'printer'
                              ? 'Contoh: ITL-PRN-2026-001 (Printer Jaringan Kantor)'
                              : 'Contoh: ITL-NET-2026-001 (Switch LAN / Access Point)'
                      }
                      className="w-full px-4 py-2.5 rounded-xl bg-[#060e20] border border-[#3f4850]/70 text-[#dae2fd] font-code text-xs focus:outline-none focus:border-[#93ccff] focus:ring-1 focus:ring-[#93ccff]/40 transition-all"
                      required
                    />
                    <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1.5 text-[#68dba9] text-xs font-code">
                      <span className="material-symbols-outlined text-[15px]">verified</span>
                      <span>Aset Terverifikasi di CMDB</span>
                    </div>
                  </div>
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


            </div>
          </>
        )}

        {/* SECTION 04: DESKRIPSI MASALAH: REALITA VS EKSPEKTASI */}
        <div className="bg-[#171f33]/90 border border-[#3f4850]/40 rounded-xl sm:rounded-2xl p-3.5 sm:p-5 md:p-6 shadow-sm space-y-3.5 sm:space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 sm:gap-4 pb-3 border-b border-[#3f4850]/40">
            <div className="flex items-start gap-2.5 min-w-0 flex-1">
              <span className="w-7 h-7 rounded bg-[#3198dc]/20 text-[#93ccff] font-code font-bold text-xs flex items-center justify-center border border-[#93ccff]/40 shrink-0 mt-0.5">
                {isHardwareCategory ? '04' : '02'}
              </span>
              <div className="min-w-0 flex-1">
                <label className="font-headline font-bold text-sm text-[#dae2fd] block leading-snug">
                  Deskripsi Masalah: Realita Saat Ini vs Ekspektasi yang Diinginkan
                </label>
                <p className="text-xs text-[#89929b] mt-0.5 leading-relaxed">
                  Jelaskan kondisi riil yang sedang Anda alami dan kondisi normal yang Anda harapkan
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 pl-9 sm:pl-0 shrink-0">
              <span className="text-xs text-[#ffb4ab] font-medium">* Wajib Diisi</span>
            </div>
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
                category === 'software'
                  ? 'Contoh: Aplikasi SAP / Google Workspace mengalami error sinkronisasi atau crash saat dibuka'
                  : category === 'access_account'
                    ? 'Contoh: Akun Google Workspace terblokir / Permintaan hak akses shared drive departemen'
                    : selectedDeviceSlot === 'tv'
                      ? 'Contoh: Televisi ruang rapat tidak mendeteksi display HDMI laptop / Screen mirroring terputus'
                      : selectedDeviceSlot === 'projector'
                        ? 'Contoh: Proyektor buram atau mati mendadak saat presentasi di ruang rapat'
                        : selectedDeviceSlot === 'printer'
                          ? 'Contoh: Printer jaringan paper jam / Hasil cetak bergaris di lantai kantor'
                          : selectedDeviceSlot === 'router'
                            ? 'Contoh: Sinyal Wi-Fi ruang rapat sering drop / Port switch LAN mati'
                            : 'Contoh: Layar laptop flickering saat terhubung dock HDMI / PC workstation sering freeze'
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
        <div className="bg-[#171f33]/90 border border-[#3f4850]/40 rounded-xl sm:rounded-2xl p-3.5 sm:p-5 md:p-6 shadow-sm space-y-3.5 sm:space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 sm:gap-4 pb-3 border-b border-[#3f4850]/40">
            <div className="flex items-start gap-2.5 min-w-0 flex-1">
              <span className="w-7 h-7 rounded bg-[#3198dc]/20 text-[#93ccff] font-code font-bold text-xs flex items-center justify-center border border-[#93ccff]/40 shrink-0 mt-0.5">
                {isHardwareCategory ? '05' : '03'}
              </span>
              <div className="min-w-0 flex-1">
                <label className="font-headline font-bold text-sm text-[#dae2fd] block leading-snug">
                  Tingkat Urgensi & Matriks SLA Penanganan
                </label>
                <p className="text-xs text-[#89929b] mt-0.5 leading-relaxed">Tingkat eskalasi SLA menentukan batas waktu penanganan awal staf teknisi</p>
              </div>
            </div>
            <div className="flex items-center gap-2 pl-9 sm:pl-0 shrink-0">
              <span className="text-xs font-label text-[#89929b]">Pilih 1 prioritas</span>
            </div>
          </div>

          {/* Tampilan Mobile: Dropdown Tingkat Urgensi & SLA */}
          <div className="sm:hidden space-y-2">
            <label className="text-[11px] font-code text-[#93ccff] font-semibold flex items-center gap-1.5">
              <span className="material-symbols-outlined text-[16px]">priority_high</span>
              <span>Pilih Prioritas & Waktu Penanganan SLA:</span>
            </label>
            <div className="relative">
              <select
                value={urgency}
                onChange={(e) => setUrgency(e.target.value as any)}
                className="w-full appearance-none bg-[#0b1326] border-2 border-[#3198dc]/60 rounded-xl px-3.5 py-3 pr-10 text-xs font-headline font-semibold text-[#dae2fd] focus:outline-none focus:border-[#93ccff] focus:ring-1 focus:ring-[#93ccff]/40 shadow-inner"
              >
                <option value="P4">Rendah (P4) • SLA: &lt; 24 Jam (Pekerjaan rutin tidak terhambat)</option>
                <option value="P3">Normal (P3) • SLA: &lt; 8 Jam (Ada alternatif kerja sementara)</option>
                <option value="P2">Tinggi (P2) • SLA: &lt; 4 Jam (Pekerjaan utama terganggu signifikan)</option>
                <option value="P1">Kritis (P1) • SLA: &lt; 1 Jam (Operasional departemen/klien lumpuh)</option>
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-[#93ccff]">
                <span className="material-symbols-outlined text-[20px]">expand_more</span>
              </div>
            </div>
            <div className="p-2.5 rounded-lg bg-[#0b1326] border border-[#3f4850]/40 text-[11px] font-code flex items-center justify-between">
              <span className="text-[#89929b]">Batas Waktu Penanganan:</span>
              <span className={`font-bold ${
                urgency === 'P1' ? 'text-[#ffb4ab]' : urgency === 'P2' ? 'text-[#93ccff]' : urgency === 'P3' ? 'text-[#93ccff]' : 'text-[#68dba9]'
              }`}>
                {urgency === 'P1' ? 'Maksimal 1 Jam (Darurat)' : urgency === 'P2' ? 'Maksimal 4 Jam (Tinggi)' : urgency === 'P3' ? 'Maksimal 8 Jam (Standar Hari Ini)' : 'Maksimal 24 Jam (Rutin)'}
              </span>
            </div>
          </div>

          {/* Tampilan Desktop: Grid Kartu Prioritas */}
          <div className="hidden sm:grid grid-cols-2 lg:grid-cols-4 gap-3.5">
            {/* P4 */}
            <div
              onClick={() => setUrgency('P4')}
              className={`p-4 rounded-xl border-2 transition-all cursor-pointer flex flex-col justify-between min-h-[135px] ${urgency === 'P4'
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
              className={`p-4 rounded-xl border-2 transition-all cursor-pointer flex flex-col justify-between min-h-[135px] ${urgency === 'P3'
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
              className={`p-4 rounded-xl border-2 transition-all cursor-pointer flex flex-col justify-between min-h-[135px] ${urgency === 'P2'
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
              className={`p-4 rounded-xl border-2 transition-all cursor-pointer flex flex-col justify-between min-h-[135px] ${urgency === 'P1'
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
        <div className="bg-[#171f33]/90 border border-[#3f4850]/40 rounded-xl sm:rounded-2xl p-3.5 sm:p-5 md:p-6 shadow-sm space-y-3.5 sm:space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 sm:gap-4 pb-3 border-b border-[#3f4850]/40">
            <div className="flex items-start gap-2.5 min-w-0 flex-1">
              <span className="w-7 h-7 rounded bg-[#3198dc]/20 text-[#93ccff] font-code font-bold text-xs flex items-center justify-center border border-[#93ccff]/40 shrink-0 mt-0.5">
                {isHardwareCategory ? '06' : '04'}
              </span>
              <div className="min-w-0 flex-1">
                <h3 className="font-headline font-bold text-sm text-[#dae2fd] block leading-snug">
                  Lampiran Bukti Media & AI Diagnostic Analyzer
                </h3>
                <p className="text-xs text-[#89929b] mt-0.5 leading-relaxed">Sertakan tangkapan layar, foto perangkat, atau log error</p>
              </div>
            </div>
            <div className="flex items-center gap-2 pl-9 sm:pl-0 shrink-0">
              <span className="text-[11px] font-code text-[#89929b] bg-[#222a3d] px-2.5 py-0.5 rounded border border-[#3f4850]/40">
                Opsional
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* Upload Area */}
            <div
              onClick={() => evidenceFileInputRef.current?.click()}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                const file = e.dataTransfer.files?.[0];
                if (file) handleEvidenceFileChange(file);
              }}
              className="border-2 border-dashed border-[#3f4850]/70 hover:border-[#93ccff] rounded-xl p-5 text-center bg-[#060e20]/60 flex flex-col justify-between cursor-pointer transition-colors group"
            >
              <input
                type="file"
                ref={evidenceFileInputRef}
                onChange={(e) => handleEvidenceFileChange(e.target.files?.[0])}
                accept="image/*,.pdf,.txt,.log,.mp4"
                style={{ display: 'none' }}
              />

              <div className="py-2">
                <div className="w-12 h-12 mx-auto rounded-full bg-[#222a3d] flex items-center justify-center text-[#93ccff] group-hover:scale-110 transition-transform">
                  <span className="material-symbols-outlined text-[26px]">upload_file</span>
                </div>
                <p className="font-headline font-semibold text-xs text-[#dae2fd] mt-2">
                  Seret & Lepas berkas tangkapan layar atau foto di sini
                </p>
                <p className="text-[11px] text-[#89929b] mt-0.5">
                  atau <span className="text-[#93ccff] underline font-semibold">telusuri file dari perangkat</span>
                </p>
                <p className="text-[10px] text-[#89929b] font-code mt-2">
                  Format didukung: PNG, JPG, MP4 (&lt;30s), PDF, TXT Logs (Maks. 25MB)
                </p>
              </div>

              {/* Attached file preview */}
              {attachedFile ? (
                <div className="mt-2 pt-3 border-t border-[#3f4850]/40 text-left" onClick={(e) => e.stopPropagation()}>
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
                <div className="mt-2 pt-3 border-t border-[#3f4850]/40 text-left flex items-center justify-between">
                  <span className="text-[11px] text-[#89929b]">Klik area ini untuk memilih berkas dari PC</span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      const sampleName = isHardwareCategory ? 'foto_kondisi_perangkat.jpg' : 'screenshot_error_aplikasi.png';
                      setAttachedFile({ name: sampleName, size: '1.4 MB' });
                    }}
                    className="text-[10px] text-[#93ccff] hover:underline flex items-center gap-1 font-body ml-auto"
                  >
                    <span className="material-symbols-outlined text-xs">attach_file</span>
                    <span>Simulasi Lampiran</span>
                  </button>
                </div>
              )}
            </div>

            {/* Lampiran Media Card (Fitur AI Non-Aktif) */}
            <div className="rounded-xl border border-[#3f4850]/50 bg-[#060e20] p-5 flex flex-col justify-between space-y-3">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-lg bg-[#222a3d] text-[#89929b] flex items-center justify-center">
                      <span className="material-symbols-outlined text-[17px]">psychology</span>
                    </div>
                    <span className="font-headline font-bold text-xs text-[#dae2fd]">AI Media Diagnostic Vision</span>
                  </div>
                  <span className="px-2 py-0.5 rounded text-[10px] font-code bg-[#222a3d] text-[#89929b] border border-[#3f4850]/40 font-semibold">
                    Pengetesan Demo
                  </span>
                </div>

                <div className="p-4 rounded-lg bg-[#131b2e] border border-[#3f4850]/40 space-y-2">
                  <div className="flex items-start gap-2.5 text-xs text-[#bfc7d2] leading-relaxed">
                    <span className="material-symbols-outlined text-[#e0b757] text-lg shrink-0 mt-0.5">construction</span>
                    <p className="font-body">
                      Saat ini hanya pengetesan demo, jadi AI Media Diagnostic Vision belum berjalan. DIperlukan modelling agar dapat difungsikan.
                    </p>
                  </div>
                </div>
              </div>

              <div className="p-3 rounded-lg bg-[#060e20] border-l-2 border-[#3f4850] text-[11px] text-[#89929b] leading-relaxed">
                <span className="font-semibold text-[#dae2fd] block mb-0.5">Penanganan Berkas:</span>
                Berkas screenshot atau log error yang Anda lampirkan akan langsung ditinjau dan diperiksa secara manual oleh Staf Teknisi IT Helpdesk.
              </div>
            </div>
          </div>
        </div>

        {/* SECTION 07: RINGKASAN KENDALA & PANDUAN MANDIRI */}
        <div className="bg-[#171f33]/90 border border-[#3f4850]/40 rounded-xl sm:rounded-2xl p-3.5 sm:p-5 md:p-6 shadow-sm space-y-3.5 sm:space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 sm:gap-4 pb-3 border-b border-[#3f4850]/40">
            <div className="flex items-start gap-2.5 min-w-0 flex-1">
              <span className="w-7 h-7 rounded bg-[#3198dc]/20 text-[#93ccff] font-code font-bold text-xs flex items-center justify-center border border-[#93ccff]/40 shrink-0 mt-0.5">
                {isHardwareCategory ? '07' : '05'}
              </span>
              <div className="min-w-0 flex-1">
                <h3 className="font-headline font-bold text-sm text-[#dae2fd] block leading-snug">
                  Ringkasan Pelaporan Kendala & Panduan Mandiri
                </h3>
                <p className="text-xs text-[#89929b] mt-0.5 leading-relaxed">
                  Ringkasan isian tiket pelapor sebelum pengiriman beserta langkah awal coba selesaikan sendiri
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 pl-9 sm:pl-0 shrink-0">
              <span className="px-2.5 py-0.5 sm:py-1 rounded text-[10px] font-code bg-[#222a3d] text-[#89929b] border border-[#3f4850]/50 font-semibold flex items-center gap-1.5">
                Fitur AI Non-Aktif
              </span>
            </div>
          </div>

          {/* Sub-container: Notice Pengetesan Demo AI */}
          <div className="p-4 sm:p-6 rounded-xl bg-[#060e20] border border-[#3f4850]/50 flex flex-col items-center justify-center text-center space-y-3">
            <div className="w-12 h-12 rounded-xl bg-[#e0b757]/10 border border-[#e0b757]/30 flex items-center justify-center text-[#e0b757]">
              <span className="material-symbols-outlined text-2xl">construction</span>
            </div>
            <div className="space-y-1 max-w-lg">
              <h4 className="font-headline font-bold text-sm text-[#dae2fd]">
                Fitur Dalam Tahap Pengetesan Demo
              </h4>
              <p className="text-xs text-[#bfc7d2] leading-relaxed">
                Saat ini hanya pengetesan demo, jadi AI Analyzer dan Smart Summarizer belum berjalan. DIperlukan modelling agar dapat difungsikan.
              </p>
            </div>
            <span className="px-2.5 py-0.5 rounded text-[10px] font-code bg-[#222a3d] text-[#89929b] border border-[#3f4850]/50 font-semibold">
              Status: Menunggu Modelling AI
            </span>
          </div>
        </div>

        {/* SECTION 08: KONFIRMASI & PENGIRIMAN TIKET */}
        <div className="bg-[#171f33]/90 border border-[#3f4850]/40 rounded-xl sm:rounded-2xl p-3.5 sm:p-5 md:p-6 shadow-sm space-y-3.5 sm:space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 sm:gap-4 pb-3 border-b border-[#3f4850]/40">
            <div className="flex items-start gap-2.5 min-w-0 flex-1">
              <span className="w-7 h-7 rounded bg-[#3198dc]/20 text-[#93ccff] font-code font-bold text-xs flex items-center justify-center border border-[#93ccff]/40 shrink-0 mt-0.5">
                {isHardwareCategory ? '08' : '06'}
              </span>
              <div className="min-w-0 flex-1">
                <h3 className="font-headline font-bold text-sm text-[#dae2fd] block leading-snug">
                  Konfirmasi & Pengiriman Tiket ke Staf IT
                </h3>
                <p className="text-xs text-[#89929b] mt-0.5 leading-relaxed">
                  Verifikasi ringkasan pelapor, kepemilikan aset, dan finalisasi
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 flex-wrap pl-9 sm:pl-0 shrink-0">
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
            <div className="p-3.5 sm:p-4 rounded-xl bg-[#060e20] border border-[#3f4850]/50 space-y-3">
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

              {/* Tampilan Mobile: Dropdown Pilihan Staf PIC */}
              <div className="sm:hidden space-y-2 pt-1">
                <div className="relative">
                  <select
                    value={selectedTechnicianPIC.nik}
                    onChange={(e) => {
                      const match = AVAILABLE_IT_STAFF.find((s) => s.nik === e.target.value);
                      if (match) setSelectedTechnicianPIC(match);
                    }}
                    className="w-full appearance-none bg-[#0b1326] border-2 border-[#3198dc]/60 rounded-xl px-3.5 py-3 pr-10 text-xs font-headline font-semibold text-[#dae2fd] focus:outline-none focus:border-[#93ccff] focus:ring-1 focus:ring-[#93ccff]/40 shadow-inner"
                  >
                    {AVAILABLE_IT_STAFF.map((staff) => (
                      <option key={staff.nik} value={staff.nik}>
                        {staff.name} ({staff.role}) • {staff.specialty.split(',')[0]}
                      </option>
                    ))}
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-[#93ccff]">
                    <span className="material-symbols-outlined text-[20px]">expand_more</span>
                  </div>
                </div>
              </div>

              {/* Tampilan Desktop: Grid Kartu Staf PIC */}
              <div className="hidden sm:grid grid-cols-2 lg:grid-cols-3 gap-2.5 pt-1">
                {AVAILABLE_IT_STAFF.map((staff) => {
                  const isSelected = selectedTechnicianPIC.nik === staff.nik;
                  const isCurrentLoggedUser =
                    staff.nik === technicianUser?.nik ||
                    staff.name.toLowerCase() === (technicianUser?.name || '').toLowerCase() ||
                    staff.name.toLowerCase().includes('harits');
                  return (
                    <div
                      key={staff.nik}
                      onClick={() => setSelectedTechnicianPIC(staff)}
                      className={`p-3 rounded-xl border transition-all cursor-pointer flex flex-col justify-between gap-2.5 text-left group ${isSelected
                          ? 'border-[#93ccff] bg-[#3198dc]/20 shadow-md ring-1 ring-[#93ccff]/50'
                          : 'border-[#3f4850]/40 bg-[#131b2e] hover:border-[#89929b]'
                        }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div
                            className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs shrink-0 ${isSelected ? 'bg-[#93ccff] text-[#003351]' : 'bg-[#222a3d] text-[#dae2fd]'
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
                          className={`material-symbols-outlined text-base shrink-0 ${isSelected ? 'text-[#93ccff]' : 'text-[#3f4850] group-hover:text-[#89929b]'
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
                          className={`px-1.5 py-0.2 rounded ${staff.activeTicketsCount === 0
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

          <div className="p-3 sm:p-4 rounded-xl bg-[#131b2e] border border-[#3f4850]/40 space-y-2.5 sm:space-y-3">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 sm:gap-4">
              <div className="flex items-center gap-2.5 sm:gap-3">
                <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full border bg-[#222a3d] border-[#93ccff]/40 text-[#93ccff] flex items-center justify-center font-bold text-xs sm:text-sm shrink-0">
                  {isTechnicianEmergencyMode
                    ? (reporterName.trim() ? reporterName.trim().split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() : 'KP')
                    : (initialEmp?.name?.split(' ').map(n => n[0]).join('').slice(0, 2) || 'YS')}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-headline font-bold text-xs text-[#dae2fd]">
                      {isTechnicianEmergencyMode
                        ? (reporterName.trim() || 'Karyawan Pelapor (Belum Diisi)')
                        : (reporterName || initialEmp.name)}
                    </span>
                    <span className="px-2 py-0.2 rounded text-[10px] font-code bg-[#25a475]/20 text-[#68dba9] border border-[#68dba9]/30">
                      {isTechnicianEmergencyMode
                        ? (matchedEmployee ? 'Terdaftar di Sistem' : reporterName.trim() ? 'Karyawan Manual' : 'Wajib Diisi')
                        : 'Pelapor Terverifikasi'}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#89929b] font-code mt-0.5">
                    {isTechnicianEmergencyMode
                      ? (reporterDivision.trim() ? `Divisi: ${reporterDivision.trim()} • Dicatat oleh: ${technicianUser?.name || 'Staf IT'}` : `Dicatat oleh: ${technicianUser?.name || 'Staf IT'}`)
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
                  <span>{t.ticket.submitting}</span>
                </>
              ) : isTechnicianEmergencyMode ? (
                <>
                  <span className="material-symbols-outlined text-[20px]">assignment_turned_in</span>
                  <span>
                    {language === 'en'
                      ? `Dispatch Ticket & Assign to ${selectedTechnicianPIC.name.split(' ')[0]} (PIC)`
                      : `Terbitkan Tiket & Tugaskan ke ${selectedTechnicianPIC.name.split(' ')[0]} (PIC)`}
                  </span>
                </>
              ) : (
                <>
                  <span className="material-symbols-outlined text-[20px]">send</span>
                  <span>{t.ticket.submitTicket}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() =>
                alert(
                  language === 'en'
                    ? 'Ticket draft saved successfully to browser cache.'
                    : 'Draf tiket pelaporan karyawan berhasil disimpan secara lokal.'
                )
              }
              className="w-full sm:w-auto py-3 px-5 rounded-xl bg-[#222a3d] hover:bg-[#2d3449] border border-[#3f4850]/50 text-[#dae2fd] font-label text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-[17px]">bookmark_border</span>
              <span>{language === 'en' ? 'Save Draft' : 'Simpan sebagai Draf'}</span>
            </button>
          </div>

          <p className="text-[11px] text-center text-[#89929b]">
            {language === 'en'
              ? 'By submitting, device telemetry diagnostics and incident logs are securely recorded in compliance with Corporate IT Policies.'
              : 'Dengan mengirim laporan, data diagnostik perangkat dan log kendala dicatat ke repositori ITSM sesuai Kebijakan TI Enterprise.'}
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
