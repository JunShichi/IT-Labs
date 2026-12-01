import React, { useState, useEffect, useRef, useMemo } from 'react';
import { exportToCSV } from '../../utils/csvExporter';
import { parseEmployeesFromContent } from '../../utils/fileImporter';
import { CORPORATE_MASTER_EMPLOYEES } from '../../data/corporateMasterEmployees';
import { subscribeToEmployees, saveEmployeeToFirestore, isFirebaseConfigured } from '../../services/firebase';
import { COMPANY_CONFIG } from '../../config/company.config';

export interface EmployeeRecord {
  nik: string;
  name: string;
  email: string;
  division: string;
  role: string;
  googleStatus: 'ACTIVE' | 'SUSPENDED' | '2FA_ENFORCED';
  deviceAssetTag?: string;
  avatar: string;
  joinDate: string;
}

export { CORPORATE_MASTER_EMPLOYEES };

export const ROLE_OPTIONS = [
  'Direktur',
  'IT Manager',
  'Human Capital Supervisor',
  'IT Staff',
  'HC Staff',
  'General Affairs Staff',
  'Karyawan',
];

export const EMPLOYEE_STORAGE_KEY = 'bantu_teman_employee_database_v20';
export const MASTER_DB_INIT_KEY = 'bantu_teman_master_db_initialized_v3';

export const isITStaffRole = (role: string): boolean => {
  const r = (role || '').trim().toLowerCase();
  return r === 'it staff' || r === 'staf it' || r === 'teknisi' || r.includes('staf it') || r.includes('it staff');
};

export const isITManagerRole = (role: string): boolean => {
  const r = (role || '').trim().toLowerCase();
  return r === 'it manager' || r === 'manajer it' || r === 'manager it' || r.includes('it manager');
};

export const isITRole = (role: string): boolean => isITStaffRole(role) || isITManagerRole(role);

export const normalizeEmployeeRole = (emp: EmployeeRecord): EmployeeRecord => {
  let role = emp.role;
  let name = emp.name;
  let email = emp.email;
  const nameLower = (emp.name || '').toLowerCase();
  const emailLower = (emp.email || '').toLowerCase();

  // 1. Standarisasi sinonim peran resmi secara generik
  const rLower = (role || '').trim().toLowerCase();

  if (rLower.includes('direktur')) {
    role = 'Direktur';
  } else if (rLower.includes('it manager') || rLower.includes('manajer it') || rLower.includes('head of it')) {
    role = 'IT Manager';
  } else if (rLower.includes('it staff') || rLower.includes('staf it') || rLower.includes('teknisi')) {
    role = 'IT Staff';
  } else if (rLower.includes('hc sup') || rLower.includes('human capital supervisor') || rLower.includes('spv hc')) {
    role = 'Human Capital Supervisor';
  } else if (rLower.includes('hc staff') || rLower.includes('staf hc') || rLower.includes('hr staff')) {
    role = 'HC Staff';
  } else if (rLower.includes('general affair') || rLower.includes('ga staff') || rLower.includes('staf ga')) {
    role = 'General Affairs Staff';
  } else if (role && role !== 'Karyawan') {
    // Pertahankan role terdaftar jika sudah valid
  } else {
    role = 'Karyawan';
  }

  // JIKA ROLE VALID SESUAI ROLE_OPTIONS, PERTAHANKAN 100% (JANGAN DI-RESET)
  if (!ROLE_OPTIONS.includes(role)) {
    role = 'Karyawan';
  }

  // deviceAssetTag sementara dikosongkan karena harus terdeteksi otomatis secara real-time dari perangkat yang sedang digunakan saat ini
  const deviceAssetTag = undefined;

  return { ...emp, name, email, role, deviceAssetTag };
};

export const checkIsMasterDbInitialized = (): boolean => {
  try {
    const val = localStorage.getItem(MASTER_DB_INIT_KEY);
    // Secara default, Master Database (208 akun terverifikasi) sudah aktif untuk seluruh perangkat baru/mobile
    if (val === null) {
      return true;
    }
    return val === 'true';
  } catch (e) {
    return true;
  }
};

export const setMasterDbInitialized = (val: boolean) => {
  try {
    if (val) {
      localStorage.setItem(MASTER_DB_INIT_KEY, 'true');
    } else {
      localStorage.setItem(MASTER_DB_INIT_KEY, 'false');
    }
    window.dispatchEvent(new Event('itsm_master_db_state_changed'));
  } catch (e) {
    console.error(e);
  }
};

export const saveStoredEmployees = (records: EmployeeRecord[]) => {
  try {
    const normalized = records.map(normalizeEmployeeRole);
    localStorage.setItem(EMPLOYEE_STORAGE_KEY, JSON.stringify(normalized));
    window.dispatchEvent(new Event('itsm_employees_updated'));
    // Sinkronisasi data karyawan ke Cloud Firestore secara asynchronous
    records.forEach((emp) => {
      saveEmployeeToFirestore(emp).catch(() => {});
    });
  } catch (e) {
    console.error('Failed to save registered employees', e);
  }
};

export const importCorporateMasterEmployees = (): EmployeeRecord[] => {
  // Versi online: direktori resmi sudah ada di Firestore. Jangan ditimpa dengan akun demo.
  if (isFirebaseConfigured) {
    setMasterDbInitialized(true);
    return getStoredEmployees();
  }
  saveStoredEmployees(CORPORATE_MASTER_EMPLOYEES);
  setMasterDbInitialized(true);
  return CORPORATE_MASTER_EMPLOYEES;
};

export const getStoredEmployees = (): EmployeeRecord[] => {
  try {
    const isInitialized = checkIsMasterDbInitialized();
    const saved =
      localStorage.getItem(EMPLOYEE_STORAGE_KEY) ||
      localStorage.getItem('bantu_teman_employee_database_v18') ||
      localStorage.getItem('bantu_teman_employee_database_v17') ||
      localStorage.getItem('bantu_teman_employee_database_v16') ||
      localStorage.getItem('bantu_teman_employee_database_v15') ||
      localStorage.getItem('bantu_teman_employee_database_v14') ||
      localStorage.getItem('bantu_teman_employee_database_v13') ||
      localStorage.getItem('bantu_teman_employee_database_v12') ||
      localStorage.getItem('bantu_teman_employee_database_v11') ||
      localStorage.getItem('bantu_teman_employee_database_v10');

    let list: EmployeeRecord[] = [];
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          list = parsed.map(normalizeEmployeeRole);
        }
      } catch (err) {
        console.error('Failed to parse saved employee database', err);
      }
    }

    // Inisialisasi daftar karyawan terdaftar dari Master Database jika belum ada.
    // Versi online tidak pernah diisi akun demo: direktori datang dari Firestore setelah login.
    if (list.length === 0 && !isFirebaseConfigured) {
      list = CORPORATE_MASTER_EMPLOYEES.map(normalizeEmployeeRole);
    }

    if (!isFirebaseConfigured) {
    // JAMINAN 1: Pastikan IT Manager selalu ada di daftar utama
    const managerIndex = list.findIndex((e) => e.role === 'IT Manager');
    if (managerIndex < 0) {
      const defaultManager = CORPORATE_MASTER_EMPLOYEES.find((e) => e.role === 'IT Manager') || CORPORATE_MASTER_EMPLOYEES[0];
      list.unshift(defaultManager);
    }

    // JAMINAN 2: Pastikan Staf IT selalu ada di daftar utama
    const staffIndex = list.findIndex((e) => e.role === 'IT Staff');
    if (staffIndex < 0) {
      const defaultStaff = CORPORATE_MASTER_EMPLOYEES.find((e) => e.role === 'IT Staff');
      if (defaultStaff) {
        const insertPos = list.findIndex((e) => e.role === 'IT Manager') + 1;
        list.splice(insertPos > 0 ? insertPos : 0, 0, defaultStaff);
      }
    }

    // JAMINAN 3: Pastikan perwakilan GA / HC Supervisor selalu ada
    const gaIndex = list.findIndex((e) => e.role === 'Human Capital Supervisor' || e.role === 'General Affairs Staff');
    if (gaIndex < 0) {
      const defaultGA = CORPORATE_MASTER_EMPLOYEES.find((e) => e.role === 'Human Capital Supervisor' || e.role === 'General Affairs Staff');
      if (defaultGA) list.push(defaultGA);
    }
    }

    // Bersihkan duplikasi akun jika sebelumnya sempat tersimpan dengan email atau NIK yang sama
    const uniqueList: EmployeeRecord[] = [];
    const seenEmails = new Set<string>();
    const seenNiks = new Set<string>();

    for (const emp of list) {
      const emailKey = (emp.email || '').trim().toLowerCase();
      const nikKey = (emp.nik || '').trim().toLowerCase();
      if (emailKey && seenEmails.has(emailKey)) continue;
      if (nikKey && seenNiks.has(nikKey)) continue;
      if (emailKey) seenEmails.add(emailKey);
      if (nikKey) seenNiks.add(nikKey);
      uniqueList.push(emp);
    }
    list = uniqueList;

    // Simpan list yang sudah terjamin konsistensinya ke storage v17
    try {
      localStorage.setItem(EMPLOYEE_STORAGE_KEY, JSON.stringify(list));
    } catch (_) {}

    return list;
  } catch (e) {
    console.error('Failed to load registered employees', e);
    return isFirebaseConfigured ? [] : CORPORATE_MASTER_EMPLOYEES;
  }
};

export const EmployeeDatabaseView: React.FC = () => {
  const [employees, setEmployees] = useState<EmployeeRecord[]>(getStoredEmployees);
  const [isMasterDbInit, setIsMasterDbInit] = useState(checkIsMasterDbInitialized);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRoleFilter, setSelectedRoleFilter] = useState('ALL');
  const [selectedDivisionFilter, setSelectedDivisionFilter] = useState('ALL');
  const [showDuplicatesOnly, setShowDuplicatesOnly] = useState(false);

  // Deteksi Duplikasi Persis ("Sama", Bukan "Mirip") pada Nama dan Email
  const duplicateAnalysis = useMemo(() => {
    const emailMap = new Map<string, EmployeeRecord[]>();
    const nameMap = new Map<string, EmployeeRecord[]>();

    employees.forEach((emp) => {
      const emailKey = (emp.email || '').trim().toLowerCase();
      const nameKey = (emp.name || '').trim().toLowerCase();

      if (emailKey) {
        const list = emailMap.get(emailKey) || [];
        list.push(emp);
        emailMap.set(emailKey, list);
      }
      if (nameKey) {
        const list = nameMap.get(nameKey) || [];
        list.push(emp);
        nameMap.set(nameKey, list);
      }
    });

    const duplicateNikSet = new Set<string>();
    const duplicateEmailSet = new Set<string>();
    const duplicateNameSet = new Set<string>();
    const duplicateDetails = new Map<
      string,
      { isDuplicateName: boolean; isDuplicateEmail: boolean; dupNameCount: number; dupEmailCount: number }
    >();

    const duplicateGroups: Array<{
      keyType: 'name' | 'email';
      keyValue: string;
      reason: string;
      items: EmployeeRecord[];
    }> = [];

    emailMap.forEach((list, emailKey) => {
      if (list.length > 1) {
        duplicateGroups.push({
          keyType: 'email',
          keyValue: emailKey,
          reason: `Alamat email Google Workspace "${emailKey}" sama persis di ${list.length} akun karyawan`,
          items: list,
        });
      }
    });

    nameMap.forEach((list, nameKey) => {
      if (list.length > 1) {
        duplicateGroups.push({
          keyType: 'name',
          keyValue: nameKey,
          reason: `Nama lengkap karyawan "${list[0].name}" sama persis di ${list.length} akun karyawan`,
          items: list,
        });
      }
    });

    employees.forEach((emp) => {
      const emailKey = (emp.email || '').trim().toLowerCase();
      const nameKey = (emp.name || '').trim().toLowerCase();
      const emailCount = emailKey ? emailMap.get(emailKey)?.length || 0 : 0;
      const nameCount = nameKey ? nameMap.get(nameKey)?.length || 0 : 0;

      const isDuplicateEmail = emailCount > 1;
      const isDuplicateName = nameCount > 1;

      if (isDuplicateEmail || isDuplicateName) {
        duplicateNikSet.add(emp.nik);
        if (isDuplicateEmail && emailKey) duplicateEmailSet.add(emailKey);
        if (isDuplicateName && nameKey) duplicateNameSet.add(nameKey);

        duplicateDetails.set(emp.nik, {
          isDuplicateName,
          isDuplicateEmail,
          dupNameCount: nameCount,
          dupEmailCount: emailCount,
        });
      }
    });

    return {
      duplicateNikSet,
      duplicateEmailSet,
      duplicateNameSet,
      duplicateDetails,
      duplicateGroups,
      duplicateCount: duplicateNikSet.size,
      hasDuplicates: duplicateNikSet.size > 0,
    };
  }, [employees]);

  // Sorting state untuk baris awal (header tabel)
  type SortField = 'name' | 'nik' | 'email' | 'division' | 'role' | 'googleStatus' | 'deviceAssetTag';
  type SortDirection = 'asc' | 'desc';

  const [sortField, setSortField] = useState<SortField | null>(null);
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');

  const handleSort = (field: SortField) => {
    if (sortField !== field) {
      setSortField(field);
      setSortDirection('asc');
    } else if (sortDirection === 'asc') {
      setSortDirection('desc');
    } else {
      setSortField(null);
      setSortDirection('asc');
    }
  };

  // Overlay Query / Pertanyaan Resolusi Akun Duplikat
  const [selectedDuplicateGroup, setSelectedDuplicateGroup] = useState<{
    keyType: 'name' | 'email';
    keyValue: string;
    reason: string;
    items: EmployeeRecord[];
  } | null>(null);

  const handleResolveDeleteSingle = (targetEmp: EmployeeRecord) => {
    const confirmDelete = window.confirm(
      `Konfirmasi: Hapus akun ${targetEmp.name} (${targetEmp.email} - NIK: ${targetEmp.nik})?\nAkun duplikat lainnya akan dipertahankan.`
    );
    if (!confirmDelete) return;

    setEmployees((prev) => {
      const updated = prev.filter((e) => !(e.nik === targetEmp.nik && e.email === targetEmp.email));
      saveStoredEmployees(updated);
      return updated;
    });

    setSelectedDuplicateGroup(null);
    showToast(`✓ Berhasil menghapus akun ${targetEmp.name}. Akun duplikat lainnya dipertahankan.`);
  };

  const handleResolveDeleteBoth = (items: EmployeeRecord[]) => {
    const confirmDeleteBoth = window.confirm(
      `Konfirmasi Hapus Keduanya:\nApakah Anda yakin ingin menghapus seluruh ${items.length} entri akun duplikat ini sekaligus dari database?`
    );
    if (!confirmDeleteBoth) return;

    const niksToDelete = new Set(items.map((e) => e.nik));
    const emailsToDelete = new Set(items.map((e) => (e.email || '').toLowerCase()));

    setEmployees((prev) => {
      const updated = prev.filter((e) => !niksToDelete.has(e.nik) && !emailsToDelete.has((e.email || '').toLowerCase()));
      saveStoredEmployees(updated);
      return updated;
    });

    setSelectedDuplicateGroup(null);
    showToast(`✓ Seluruh ${items.length} akun duplikat berhasil dihapus dari sistem.`);
  };

  const handleOpenDuplicateResolutionForEmp = (emp: EmployeeRecord) => {
    const emailKey = (emp.email || '').trim().toLowerCase();
    const nameKey = (emp.name || '').trim().toLowerCase();

    const group = duplicateAnalysis.duplicateGroups.find((g) => {
      if (g.keyType === 'email' && emailKey && g.keyValue === emailKey) return true;
      if (g.keyType === 'name' && nameKey && g.keyValue === nameKey) return true;
      return false;
    });

    if (group) {
      setSelectedDuplicateGroup(group);
    } else {
      const matchingItems = employees.filter((e) => {
        const eEmail = (e.email || '').trim().toLowerCase();
        const eName = (e.name || '').trim().toLowerCase();
        return (emailKey && eEmail === emailKey) || (nameKey && eName === nameKey);
      });
      setSelectedDuplicateGroup({
        keyType: emailKey ? 'email' : 'name',
        keyValue: emailKey || nameKey,
        reason: emailKey ? `Alamat email "${emailKey}" persis sama` : `Nama karyawan "${emp.name}" persis sama`,
        items: matchingItems,
      });
    }
  };

  // Pembersihan Duplikasi Otomatis (Pertahankan 1 data unik pertama)
  const handleAutoCleanDuplicates = () => {
    if (!duplicateAnalysis.hasDuplicates) {
      showToast('Tidak ada data terduplikasi yang perlu dibersihkan.');
      return;
    }

    const confirmClean = window.confirm(
      `Ditemukan ${duplicateAnalysis.duplicateCount} entri karyawan dengan Nama atau Email yang persis sama.\n\nSistem akan mempertahankan data pertama yang terdaftar dan menghapus duplikat identik lainnya.\n\nLanjutkan pembersihan otomatis?`
    );
    if (!confirmClean) return;

    const seenEmails = new Set<string>();
    const seenNames = new Set<string>();
    const cleaned: EmployeeRecord[] = [];
    let removedCount = 0;

    employees.forEach((emp) => {
      const emailKey = (emp.email || '').trim().toLowerCase();
      const nameKey = (emp.name || '').trim().toLowerCase();

      const emailSeen = emailKey && seenEmails.has(emailKey);
      const nameSeen = nameKey && seenNames.has(nameKey);

      if (emailSeen || nameSeen) {
        removedCount++;
      } else {
        if (emailKey) seenEmails.add(emailKey);
        if (nameKey) seenNames.add(nameKey);
        cleaned.push(emp);
      }
    });

    saveStoredEmployees(cleaned);
    setEmployees(cleaned);
    setShowDuplicatesOnly(false);
    showToast(`✓ Berhasil menghapus ${removedCount} entri terduplikasi identik! Seluruh data karyawan kini unik.`);
  };

  // Fitur Simulasi Data Duplikat untuk keperluan Usability Testing / Validasi Pengguna
  const handleSimulateDuplicates = () => {
    const domain = COMPANY_CONFIG.domains.primaryDomain || 'example.com';
    const sampleDup1: EmployeeRecord = {
      nik: `DUP-${Date.now().toString().slice(-4)}-1`,
      name: 'Budi Santoso (Duplikat)',
      email: `budi.demo.${Date.now().toString().slice(-3)}@${domain}`,
      division: 'Divisi Operasional',
      role: 'Karyawan',
      googleStatus: 'ACTIVE',
      avatar: 'BS',
      joinDate: 'Hari Ini (Demo)',
    };
    const sampleDup2: EmployeeRecord = {
      nik: `DUP-${Date.now().toString().slice(-4)}-2`,
      name: `${COMPANY_CONFIG.initialAdmin?.name || 'Administrator IT'} (Kloning)`,
      email: COMPANY_CONFIG.initialAdmin?.email || `admin.it@${domain}`, // Duplikat Email sama persis dengan IT Manager
      division: 'IT Operations & Infrastructure',
      role: 'IT Staff',
      googleStatus: 'ACTIVE',
      avatar: 'AI',
      joinDate: 'Hari Ini (Demo)',
    };

    const next = [sampleDup1, sampleDup2, ...employees];
    saveStoredEmployees(next);
    setEmployees(next);
    setShowDuplicatesOnly(true);
    showToast('✓ 2 entri simulasi duplikat (Nama & Email persis sama) berhasil ditambahkan untuk menguji deteksi!');
  };

  // Modal Google Admin Import State
  const [isGoogleModalOpen, setIsGoogleModalOpen] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [importProgress, setImportProgress] = useState(0);
  const [importStatusText, setImportStatusText] = useState('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Modal Add Manual State
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newEmployee, setNewEmployee] = useState<Partial<EmployeeRecord>>({
    name: '',
    email: '',
    nik: '',
    division: 'FinOps & Keuangan',
    role: 'Karyawan',
    googleStatus: 'ACTIVE',
    deviceAssetTag: '',
  });

  // Sinkronisasi data ketika ada update dari tab lain, event lokal, atau Cloud Firestore
  useEffect(() => {
    const handleSync = () => {
      setEmployees(getStoredEmployees());
    };
    window.addEventListener('itsm_employees_updated', handleSync);
    window.addEventListener('storage', handleSync);

    const unsubscribeFirestore = subscribeToEmployees((remoteList) => {
      if (Array.isArray(remoteList) && remoteList.length > 0) {
        setEmployees((prev) => {
          if (remoteList.length >= prev.length) {
            const normalized = remoteList.map(normalizeEmployeeRole);
            try {
              localStorage.setItem(EMPLOYEE_STORAGE_KEY, JSON.stringify(normalized));
            } catch (_) {}
            return normalized;
          }
          return prev;
        });
      }
    });

    return () => {
      window.removeEventListener('itsm_employees_updated', handleSync);
      window.removeEventListener('storage', handleSync);
      unsubscribeFirestore();
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(EMPLOYEE_STORAGE_KEY, JSON.stringify(employees));
    } catch (e) {
      console.error(e);
    }
  }, [employees]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const handleRoleChange = (nik: string, newRole: string) => {
    setEmployees((prev) => {
      const updated = prev.map((emp) => (emp.nik === nik ? { ...emp, role: newRole } : emp));
      saveStoredEmployees(updated);
      return updated;
    });
    showToast(`✓ Role untuk NIK ${nik} berhasil diubah menjadi "${newRole}". Counter Staf IT & Manajer diperbarui!`);
  };

  const handleClearDeviceAssetTag = (nik: string) => {
    setEmployees((prev) => {
      const target = prev.find((e) => e.nik === nik);
      const updated = prev.map((emp) => (emp.nik === nik ? { ...emp, deviceAssetTag: undefined } : emp));
      saveStoredEmployees(updated);
      showToast(`✓ Tag aset perangkat untuk ${target?.name || nik} berhasil dikosongkan (menjadi '-').`);
      return updated;
    });
  };

  const handleClearAllDeviceAssetTags = () => {
    const hasTags = employees.some((emp) => emp.deviceAssetTag && emp.deviceAssetTag !== '-');
    if (!hasTags) {
      showToast('Seluruh tag aset perangkat karyawan sudah bersih (-).');
      return;
    }

    if (
      !window.confirm(
        'Bersihkan seluruh tag aset perangkat yang terlanjur terdaftar di semua karyawan?\n\nSemua tag aset template akan dikosongkan (menjadi -) agar siap menerima deteksi perangkat real-time.'
      )
    ) {
      return;
    }

    setEmployees((prev) => {
      const updated = prev.map((emp) => ({ ...emp, deviceAssetTag: undefined }));
      saveStoredEmployees(updated);
      showToast('✓ Berhasil membersihkan seluruh tag aset perangkat pada semua karyawan!');
      return updated;
    });
  };

  const handleToggleGoogleStatus = (nik: string) => {
    setEmployees((prev) => {
      const updated = prev.map((emp) => {
        if (emp.nik === nik) {
          const nextStatus: EmployeeRecord['googleStatus'] =
            emp.googleStatus === 'ACTIVE'
              ? '2FA_ENFORCED'
              : emp.googleStatus === '2FA_ENFORCED'
              ? 'SUSPENDED'
              : 'ACTIVE';
          return { ...emp, googleStatus: nextStatus };
        }
        return emp;
      });
      saveStoredEmployees(updated);
      return updated;
    });
  };

  // Google Admin Import Directory Sync
  const handleExecuteGoogleImport = () => {
    const org = COMPANY_CONFIG.brand.organizationName || 'Organisasi';
    setIsImporting(true);
    setImportProgress(15);
    setImportStatusText(`Menghubungkan ke Google Workspace Admin SDK (${org})...`);

    setTimeout(() => {
      setImportProgress(45);
      setImportStatusText('Mengunduh struktur Unit Organisasi (OU) direktori korporat...');
    }, 500);

    setTimeout(() => {
      setImportProgress(80);
      setImportStatusText('Menarik akun staf terdaftar dari direktori...');
    }, 1100);

    setTimeout(() => {
      setImportProgress(100);
      setImportStatusText(`Sinkronisasi selesai! Berhasil menarik data karyawan resmi ${org}.`);

      const imported = importCorporateMasterEmployees();
      setEmployees(imported);
      setIsMasterDbInit(true);

      setIsImporting(false);
      setIsGoogleModalOpen(false);
      showToast(`✓ Berhasil menyinkronkan akun karyawan resmi ${org} dari Konsol Admin Google!`);
    }, 1800);
  };

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleEmployeeFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      const content = evt.target?.result as string;
      if (!content) {
        showToast('Berkas kosong atau tidak dapat dibaca.');
        return;
      }

      const result = parseEmployeesFromContent(content, file.name);
      if (!result.success || result.data.length === 0) {
        showToast(result.message || 'Gagal memproses berkas karyawan.');
        return;
      }

      // Merge data karyawan: perbarui jika NIK cocok, atau tambahkan jika baru
      const existingMap = new Map(employees.map((emp) => [emp.nik.toLowerCase(), emp]));
      result.data.forEach((item) => {
        existingMap.set(item.nik.toLowerCase(), item);
      });

      const merged = Array.from(existingMap.values());
      saveStoredEmployees(merged);
      setEmployees(merged);

      // Inisiasi status master DB agar gerbang akses terbuka
      localStorage.setItem(MASTER_DB_INIT_KEY, 'true');
      setIsMasterDbInit(true);
      window.dispatchEvent(new CustomEvent('itsm_master_db_state_changed', { detail: { initialized: true } }));

      showToast(`✓ Berhasil mengimpor ${result.data.length} karyawan dari berkas ${file.name}! Portal kini aktif.`);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleAddManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEmployee.name || !newEmployee.email || !newEmployee.nik) {
      alert('Mohon lengkapi NIK, Nama, dan Email.');
      return;
    }

    const created: EmployeeRecord = {
      nik: newEmployee.nik.toUpperCase(),
      name: newEmployee.name,
      email: newEmployee.email.toLowerCase(),
      division: newEmployee.division || 'FinOps & Keuangan',
      role: newEmployee.role || 'Karyawan',
      googleStatus: (newEmployee.googleStatus as any) || 'ACTIVE',
      deviceAssetTag: newEmployee.deviceAssetTag?.trim() || undefined,
      avatar: newEmployee.name
        .split(' ')
        .map((p) => p[0])
        .join('')
        .slice(0, 2)
        .toUpperCase(),
      joinDate: 'Hari Ini',
    };

    setEmployees((prev) => {
      const next = [created, ...prev];
      saveStoredEmployees(next);
      setMasterDbInitialized(true);
      setIsMasterDbInit(true);
      return next;
    });
    setIsAddModalOpen(false);
    setNewEmployee({
      name: '',
      email: '',
      nik: '',
      division: 'FinOps & Keuangan',
      role: 'Karyawan',
      googleStatus: 'ACTIVE',
      deviceAssetTag: '',
    });
    showToast(`Karyawan ${created.name} (${created.nik}) berhasil didaftarkan ke sistem.`);
  };

  // Filter and Sorting logic
  const filteredEmployees = useMemo(() => {
    const list = employees.filter((emp) => {
      if (showDuplicatesOnly) {
        const emailKey = (emp.email || '').trim().toLowerCase();
        const nameKey = (emp.name || '').trim().toLowerCase();
        const isDup =
          duplicateAnalysis.duplicateNikSet.has(emp.nik) ||
          (emailKey && duplicateAnalysis.duplicateEmailSet.has(emailKey)) ||
          (nameKey && duplicateAnalysis.duplicateNameSet.has(nameKey));
        if (!isDup) return false;
      }

      const matchSearch =
        emp.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        emp.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        emp.nik.toLowerCase().includes(searchQuery.toLowerCase()) ||
        emp.division.toLowerCase().includes(searchQuery.toLowerCase());

      const matchRole =
        selectedRoleFilter === 'ALL' || emp.role === selectedRoleFilter;

      const matchDivision =
        selectedDivisionFilter === 'ALL' || emp.division === selectedDivisionFilter;

      return matchSearch && matchRole && matchDivision;
    });

    if (!sortField) return list;

    return [...list].sort((a, b) => {
      let valA = '';
      let valB = '';

      switch (sortField) {
        case 'name':
          valA = a.name.toLowerCase();
          valB = b.name.toLowerCase();
          break;
        case 'nik':
          valA = a.nik.toLowerCase();
          valB = b.nik.toLowerCase();
          break;
        case 'email':
          valA = a.email.toLowerCase();
          valB = b.email.toLowerCase();
          break;
        case 'division':
          valA = a.division.toLowerCase();
          valB = b.division.toLowerCase();
          break;
        case 'role':
          valA = a.role.toLowerCase();
          valB = b.role.toLowerCase();
          break;
        case 'googleStatus':
          valA = a.googleStatus.toLowerCase();
          valB = b.googleStatus.toLowerCase();
          break;
        case 'deviceAssetTag':
          valA = (a.deviceAssetTag || '').toLowerCase();
          valB = (b.deviceAssetTag || '').toLowerCase();
          break;
        default:
          return 0;
      }

      const comp = valA.localeCompare(valB, undefined, { numeric: true, sensitivity: 'base' });
      return sortDirection === 'asc' ? comp : -comp;
    });
  }, [
    employees,
    showDuplicatesOnly,
    duplicateAnalysis,
    searchQuery,
    selectedRoleFilter,
    selectedDivisionFilter,
    sortField,
    sortDirection,
  ]);

  const divisionsList = Array.from(new Set(employees.map((e) => e.division)));

  const handleExportEmployeeCSV = () => {
    const success = exportToCSV({
      filename: `Master_Direktori_Karyawan_ITLabs_${new Date().toISOString().slice(0, 10)}`,
      headers: [
        'NIK',
        'Nama Karyawan',
        'Email Google Workspace',
        'Divisi / Unit Kerja',
        'Peran Sistem ITSM',
        'Status Akun Google',
        'Asset Tag Perangkat Terpasang',
        'Tanggal Bergabung',
      ],
      rows: filteredEmployees.map((e) => [
        e.nik,
        e.name,
        e.email,
        e.division,
        e.role,
        e.googleStatus,
        e.deviceAssetTag || '-',
        e.joinDate,
      ]),
    });

    if (success) {
      showToast(`✓ Berhasil mengekspor ${filteredEmployees.length} data karyawan ke Excel/CSV!`);
    } else {
      showToast('Gagal mengekspor data karyawan ke CSV.');
    }
  };

  return (
    <div className="space-y-3.5 sm:space-y-6 max-w-7xl mx-auto pb-8 sm:pb-12">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center space-x-3 bg-[#131b2e] border-2 border-[#68dba9] px-4 py-3 rounded-xl shadow-2xl backdrop-blur-xl animate-bounce text-xs font-headline font-semibold text-[#68dba9]">
          <span className="material-symbols-outlined text-base">check_circle</span>
          <span className="text-[#dae2fd]">{toastMessage}</span>
        </div>
      )}

      {/* Top Header & Stat Cards */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3 sm:gap-4 pb-3 sm:pb-4 border-b border-[#3f4850]/40">
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-headline font-bold text-base sm:text-lg text-[#dae2fd]">
              Database Karyawan & Master Pengguna
            </h2>
            <span className="px-2 py-0.5 rounded-full text-[9px] sm:text-[10px] font-code bg-[#a882ff]/20 text-[#c0a2ff] border border-[#a882ff]/40 font-bold shrink-0">
              Google Admin Integrated
            </span>
          </div>
          <p className="font-body text-[11px] sm:text-xs text-[#bfc7d2] mt-0.5 sm:mt-1 leading-relaxed max-w-3xl">
            Kelola direktori seluruh karyawan perusahaan, peran otorisasi sistem ITSM, serta sinkronisasi akun Google Workspace.
          </p>
        </div>

        {/* Action Buttons: Import Google & Tambah */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 flex-wrap w-full xl:w-auto shrink-0">
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleEmployeeFileImport}
            accept=".csv,.json"
            style={{ display: 'none' }}
          />

          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-1.5 px-2.5 py-1.5 sm:px-3.5 sm:py-2 rounded-lg sm:rounded-xl bg-[#222a3d] hover:bg-[#2d3449] border border-[#3f4850]/60 text-[#dae2fd] font-headline text-[11px] sm:text-xs font-semibold transition-colors cursor-pointer"
            title="Unggah dan impor berkas karyawan lokal (.CSV atau .JSON)"
          >
            <span className="material-symbols-outlined text-[15px] sm:text-base text-[#93ccff]">upload_file</span>
            <span>Impor Berkas</span>
          </button>

          <button
            onClick={handleExportEmployeeCSV}
            className="flex items-center gap-1.5 px-2.5 py-1.5 sm:px-3.5 sm:py-2 rounded-lg sm:rounded-xl bg-[#25a475]/20 hover:bg-[#25a475] border border-[#68dba9]/40 text-[#68dba9] hover:text-[#00311f] font-headline text-[11px] sm:text-xs font-bold transition-all shadow-sm active:scale-95 cursor-pointer"
            title="Unduh seluruh data direktori karyawan dalam format CSV kompatibel Excel"
          >
            <span className="material-symbols-outlined text-[15px] sm:text-base">table_view</span>
            <span>Ekspor CSV</span>
          </button>

          <button
            onClick={() => setIsGoogleModalOpen(true)}
            className="flex items-center gap-1.5 sm:gap-2 px-2.5 py-1.5 sm:px-3.5 sm:py-2 rounded-lg sm:rounded-xl bg-gradient-to-r from-[#1a73e8] to-[#1557b0] hover:from-[#1557b0] hover:to-[#0d47a1] text-white font-headline text-[11px] sm:text-xs font-bold transition-all shadow-md active:scale-95 cursor-pointer border border-[#8ab4f8]/30"
          >
            <span className="material-symbols-outlined text-[15px] sm:text-base">cloud_sync</span>
            <span>Import Google</span>
          </button>

          {employees.some((e) => e.deviceAssetTag && e.deviceAssetTag !== '-') && (
            <button
              onClick={handleClearAllDeviceAssetTags}
              className="flex items-center gap-1.5 px-2.5 py-1.5 sm:px-3.5 sm:py-2 rounded-lg sm:rounded-xl bg-[#ffb4ab]/15 hover:bg-[#ffb4ab]/25 border border-[#ffb4ab]/40 text-[#ffb4ab] font-headline text-[11px] sm:text-xs font-bold transition-all shadow-sm active:scale-95 cursor-pointer"
              title="Kosongkan seluruh tag aset perangkat template yang terlanjur terdaftar di semua karyawan"
            >
              <span className="material-symbols-outlined text-[15px] sm:text-base">device_reset</span>
              <span>Bersihkan Tag Aset</span>
            </button>
          )}

          <button
            onClick={() => setIsAddModalOpen(true)}
            className="flex items-center gap-1.5 px-2.5 py-1.5 sm:px-3.5 sm:py-2 rounded-lg sm:rounded-xl bg-[#222a3d] hover:bg-[#2d3449] border border-[#3f4850]/60 text-[#dae2fd] font-headline text-[11px] sm:text-xs font-semibold transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[15px] sm:text-base text-[#93ccff]">person_add</span>
            <span>Tambah Manual</span>
          </button>
        </div>
      </div>

      {/* Master DB Initialization State Banner */}
      {!isMasterDbInit ? (
        <div className="p-4 rounded-2xl bg-[#93000a]/20 border-2 border-[#ffb4ab]/50 flex flex-col xl:flex-row xl:items-center justify-between gap-4 shadow-xl">
          <div className="flex items-start gap-3 flex-1 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[#93000a]/40 border border-[#ffb4ab]/40 flex items-center justify-center text-[#ffb4ab] shrink-0">
              <span className="material-symbols-outlined text-2xl">admin_panel_settings</span>
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-headline font-bold text-sm text-[#dae2fd]">
                  Database Master Belum Diinisiasi oleh IT Operations Manager
                </h3>
                <span className="px-2 py-0.5 rounded text-[10px] font-code bg-[#93000a]/50 text-[#ffdad6] font-bold shrink-0">
                  AKSI DIPERLUKAN
                </span>
              </div>
              <p className="font-body text-xs text-[#bfc7d2] mt-0.5 max-w-3xl leading-relaxed">
                Sebelum pihak HC/GA, Staf IT (Teknisi), dan Karyawan dapat masuk ke portal masing-masing, IT Operations Manager harus mengimpor atau mendaftarkan database master terlebih dahulu.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2.5 flex-wrap w-full xl:w-auto shrink-0">
            <button
              onClick={() => {
                const imported = importCorporateMasterEmployees();
                setEmployees(imported);
                setIsMasterDbInit(true);
                showToast('✓ Berhasil mengimpor Master Database Karyawan! Portal Staf IT, HC/GA, dan Karyawan kini aktif.');
              }}
              className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#25a475] to-[#68dba9] hover:brightness-110 text-[#00311f] font-headline text-xs font-bold transition-all shadow-lg active:scale-95 flex items-center gap-2 cursor-pointer"
            >
              <span className="material-symbols-outlined text-base">cloud_download</span>
              <span>Inisiasi Master Standar</span>
            </button>

            <button
              onClick={() => fileInputRef.current?.click()}
              className="px-4 py-2.5 rounded-xl bg-[#222a3d] hover:bg-[#2d3449] border border-[#3f4850]/60 text-[#dae2fd] font-headline text-xs font-bold transition-all shadow-md active:scale-95 flex items-center gap-2 cursor-pointer"
            >
              <span className="material-symbols-outlined text-base text-[#93ccff]">upload_file</span>
              <span>Unggah Berkas (CSV/JSON)</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="p-3.5 rounded-xl bg-[#25a475]/15 border border-[#68dba9]/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs shadow-sm">
          <div className="flex items-center gap-2.5">
            <span className="material-symbols-outlined text-[#68dba9] text-xl">check_circle</span>
            <div>
              <strong className="text-[#68dba9] font-headline">Master Database Terdaftar & Terverifikasi:</strong>
              <span className="text-[#bfc7d2] ml-1.5">
                Direktori karyawan telah diinisiasi ({employees.length} akun). Seluruh portal Staf IT, HC/GA, dan Karyawan aktif dan siap digunakan.
              </span>
            </div>
          </div>
          <span className="px-2 py-0.5 rounded font-code text-[10px] bg-[#060e20] text-[#68dba9] border border-[#68dba9]/30 font-bold shrink-0">
            PORTAL AKTIF
          </span>
        </div>
      )}

      {/* Stats Quick Badges */}
      <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-5 gap-2 sm:gap-3">
        <div className="p-2.5 sm:p-3.5 rounded-lg sm:rounded-xl bg-[#171f33]/90 border border-[#3f4850]/40 space-y-0.5 sm:space-y-1">
          <span className="font-label text-[9px] sm:text-[10px] text-[#89929b] uppercase block">Total Pengguna</span>
          <div className="font-headline text-lg sm:text-xl font-bold text-[#dae2fd]">{employees.length}</div>
          <span className="text-[9px] sm:text-[10px] font-code text-[#68dba9] truncate block">Terdaftar di Direktori</span>
        </div>

        <div className="p-2.5 sm:p-3.5 rounded-lg sm:rounded-xl bg-[#171f33]/90 border border-[#3f4850]/40 space-y-0.5 sm:space-y-1">
          <span className="font-label text-[9px] sm:text-[10px] text-[#89929b] uppercase block">Akun Google Aktif</span>
          <div className="font-headline text-lg sm:text-xl font-bold text-[#93ccff]">
            {employees.filter((e) => e.googleStatus !== 'SUSPENDED').length}
          </div>
          <span className="text-[9px] sm:text-[10px] font-code text-[#93ccff] truncate block">SSO Multi-Domain Active</span>
        </div>

        <div className="p-2.5 sm:p-3.5 rounded-lg sm:rounded-xl bg-[#171f33]/90 border border-[#a882ff]/50 space-y-0.5 sm:space-y-1">
          <div className="flex items-center justify-between">
            <span className="font-label text-[9px] sm:text-[10px] text-[#c0a2ff] uppercase block font-bold">Staf IT & Manajer</span>
            <span className="w-1.5 h-1.5 rounded-full bg-[#a882ff] animate-pulse"></span>
          </div>
          <div className="font-headline text-lg sm:text-xl font-bold text-[#a882ff] flex items-center gap-1.5 sm:gap-2">
            <span>{employees.filter((e) => isITRole(e.role)).length}</span>
            <span className="text-[9px] sm:text-[10px] px-1.5 py-0.2 sm:px-2 sm:py-0.5 rounded-full bg-[#a882ff]/20 text-[#c0a2ff] border border-[#a882ff]/40 font-code font-bold">
              Aktif
            </span>
          </div>
          <span className="text-[9px] sm:text-[10px] font-code text-[#c0a2ff] block truncate" title={`${employees.filter((e) => isITStaffRole(e.role)).length} Teknisi • ${employees.filter((e) => isITManagerRole(e.role)).length} IT Manager`}>
            {employees.filter((e) => isITStaffRole(e.role)).length} Teknisi • {employees.filter((e) => isITManagerRole(e.role)).length} IT Manager
          </span>
        </div>

        <div className="p-2.5 sm:p-3.5 rounded-lg sm:rounded-xl bg-[#171f33]/90 border border-[#3f4850]/40 space-y-0.5 sm:space-y-1">
          <span className="font-label text-[9px] sm:text-[10px] text-[#89929b] uppercase block">Keamanan 2FA</span>
          <div className="font-headline text-lg sm:text-xl font-bold text-[#e0b757]">
            {employees.filter((e) => e.googleStatus === '2FA_ENFORCED').length}
          </div>
          <span className="text-[9px] sm:text-[10px] font-code text-[#e0b757] truncate block">2-Step Verification On</span>
        </div>

        {/* Pendeteksi Duplikat (Nama & Email Identik) */}
        <div
          onClick={() => {
            if (duplicateAnalysis.hasDuplicates || showDuplicatesOnly) {
              setShowDuplicatesOnly(!showDuplicatesOnly);
            }
          }}
          className={`p-2.5 sm:p-3.5 rounded-lg sm:rounded-xl border space-y-0.5 sm:space-y-1 transition-all ${
            showDuplicatesOnly
              ? 'bg-[#e0b757]/20 border-[#e0b757] ring-1 ring-[#e0b757] cursor-pointer'
              : duplicateAnalysis.hasDuplicates
              ? 'bg-[#ffb4ab]/10 border-[#ffb4ab]/50 hover:border-[#ffb4ab] cursor-pointer'
              : 'bg-[#171f33]/90 border-[#3f4850]/40'
          }`}
          title={
            duplicateAnalysis.hasDuplicates
              ? 'Klik untuk memfilter dan menampilkan hanya data yang terduplikasi persis'
              : 'Seluruh nama dan email karyawan unik (tidak ada duplikasi)'
          }
        >
          <div className="flex items-center justify-between">
            <span className="font-label text-[9px] sm:text-[10px] text-[#89929b] uppercase block">Data Duplikat</span>
            <span
              className={`material-symbols-outlined text-sm ${
                duplicateAnalysis.hasDuplicates ? 'text-[#ffb4ab] animate-pulse' : 'text-[#68dba9]'
              }`}
            >
              {duplicateAnalysis.hasDuplicates ? 'warning' : 'verified'}
            </span>
          </div>
          <div
            className={`font-headline text-lg sm:text-xl font-bold ${
              duplicateAnalysis.hasDuplicates ? 'text-[#ffb4ab]' : 'text-[#68dba9]'
            }`}
          >
            {duplicateAnalysis.duplicateCount}
          </div>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-0.5 sm:gap-1 text-[9px] sm:text-[10px] font-code pt-1 border-t border-[#3f4850]/30">
            <span className={`truncate ${duplicateAnalysis.hasDuplicates ? 'text-[#ffb4ab]' : 'text-[#68dba9]'}`}>
              {duplicateAnalysis.hasDuplicates ? 'Identik' : '0 Duplikat'}
            </span>
            {duplicateAnalysis.hasDuplicates && (
              <span className="text-[#93ccff] underline font-medium shrink-0">
                {showDuplicatesOnly ? 'Semua' : 'Filter'}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Duplicate Alert & Resolution Banner (Selalu Tampil sebagai Panel Kontrol Integritas Data) */}
      {duplicateAnalysis.hasDuplicates ? (
        <div
          className={`p-3 sm:p-4 rounded-xl border flex flex-col xl:flex-row xl:items-center justify-between gap-2.5 sm:gap-4 text-xs transition-all ${
            showDuplicatesOnly
              ? 'bg-[#e0b757]/15 border-[#e0b757]/60'
              : 'bg-[#ffb4ab]/10 border-[#ffb4ab]/40'
          }`}
        >
          <div className="flex items-start md:items-center gap-2.5 sm:gap-3 flex-1 min-w-0">
            <div
              className={`w-8 h-8 sm:w-9 sm:h-9 rounded-lg sm:rounded-xl flex items-center justify-center shrink-0 border ${
                showDuplicatesOnly
                  ? 'bg-[#e0b757]/20 text-[#e0b757] border-[#e0b757]/50'
                  : 'bg-[#ffb4ab]/20 text-[#ffb4ab] border-[#ffb4ab]/50'
              }`}
            >
              <span className="material-symbols-outlined text-base sm:text-lg">content_copy</span>
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
                <span className="font-headline font-bold text-xs sm:text-sm text-[#dae2fd]">
                  Pendeteksi Duplikasi Data (Karakter Sama / Identik)
                </span>
                <span className="px-1.5 sm:px-2 py-0.2 sm:py-0.5 rounded text-[9px] sm:text-[10px] font-code bg-[#ffb4ab]/20 text-[#ffb4ab] border border-[#ffb4ab]/40 font-bold shrink-0">
                  {duplicateAnalysis.duplicateCount} Akun Terduplikasi
                </span>
                {showDuplicatesOnly && (
                  <span className="px-1.5 sm:px-2 py-0.2 sm:py-0.5 rounded text-[9px] sm:text-[10px] font-code bg-[#e0b757]/20 text-[#e0b757] border border-[#e0b757]/40 font-bold shrink-0">
                    Filter Duplikat Aktif
                  </span>
                )}
              </div>
              <p className="text-[10px] sm:text-[11px] text-[#bfc7d2] mt-0.5 sm:mt-1 leading-relaxed">
                Sistem mendeteksi entri yang memiliki <strong>Nama Lengkap atau Email Google Workspace yang persis sama</strong> (bukan mirip).
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 flex-wrap w-full xl:w-auto">
            {duplicateAnalysis.hasDuplicates && duplicateAnalysis.duplicateGroups.length > 0 && (
              <button
                type="button"
                onClick={() => setSelectedDuplicateGroup(duplicateAnalysis.duplicateGroups[0])}
                className="px-2.5 py-1.5 sm:px-3.5 sm:py-1.5 rounded-lg sm:rounded-xl bg-[#ffb4ab]/25 hover:bg-[#ffb4ab] border border-[#ffb4ab]/60 text-[#ffb4ab] hover:text-[#410002] font-headline text-[11px] sm:text-xs font-bold transition-all shadow-sm active:scale-95 cursor-pointer flex items-center gap-1 sm:gap-1.5 animate-pulse"
                title="Buka query resolusi untuk memilih mana akun yang harus dihapus atau hapus keduanya"
              >
                <span className="material-symbols-outlined text-[15px] sm:text-[16px]">call_split</span>
                <span>Resolusi Duplikat</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setShowDuplicatesOnly(!showDuplicatesOnly)}
              className={`px-2.5 py-1.5 sm:px-3 sm:py-1.5 rounded-lg sm:rounded-xl font-headline text-[11px] sm:text-xs font-semibold flex items-center gap-1 sm:gap-1.5 transition-all cursor-pointer ${
                showDuplicatesOnly
                  ? 'bg-[#e0b757] text-[#3e2c00] font-bold shadow-sm'
                  : 'bg-[#222a3d] hover:bg-[#2d3449] border border-[#3f4850]/60 text-[#dae2fd]'
              }`}
            >
              <span className="material-symbols-outlined text-[14px] sm:text-[15px]">
                {showDuplicatesOnly ? 'filter_list_off' : 'filter_list'}
              </span>
              <span>{showDuplicatesOnly ? 'Tampilkan Semua' : 'Filter Duplikat Saja'}</span>
            </button>

            <button
              type="button"
              onClick={handleAutoCleanDuplicates}
              className="px-2.5 py-1.5 sm:px-3.5 sm:py-1.5 rounded-lg sm:rounded-xl bg-[#25a475]/20 hover:bg-[#25a475] border border-[#68dba9]/50 text-[#68dba9] hover:text-[#00311f] font-headline text-[11px] sm:text-xs font-bold transition-all shadow-sm active:scale-95 cursor-pointer flex items-center gap-1 sm:gap-1.5"
              title="Pertahankan 1 data terdaftar dan bersihkan entri yang identik"
            >
              <span className="material-symbols-outlined text-[15px] sm:text-[16px]">auto_fix_high</span>
              <span>Bersihkan Otomatis</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="p-3 sm:p-3.5 rounded-xl bg-[#171f33]/80 border border-[#25a475]/30 flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-3 text-xs shadow-sm">
          <div className="flex items-center gap-2 sm:gap-2.5">
            <span className="material-symbols-outlined text-[#68dba9] text-base sm:text-lg">verified_user</span>
            <div>
              <span className="font-headline font-bold text-[11px] sm:text-xs text-[#dae2fd]">
                Pendeteksi Duplikasi Aktif (Sama Persis: Nama / Email)
              </span>
              <span className="text-[#89929b] text-[10px] sm:text-[11px] ml-1 sm:ml-2">
                Seluruh {employees.length} akun terverifikasi unik (0 duplikat identik).
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={handleSimulateDuplicates}
            className="px-2.5 py-1.5 sm:px-3 sm:py-1.5 rounded-lg bg-[#222a3d] hover:bg-[#2d3449] border border-[#93ccff]/40 text-[#93ccff] font-headline text-[10px] sm:text-[11px] font-semibold flex items-center gap-1 sm:gap-1.5 cursor-pointer transition-colors self-start sm:self-auto"
            title="Tambahkan 2 data duplikat contoh (Nama dan Email sama) untuk menguji fitur deteksi secara langsung"
          >
            <span className="material-symbols-outlined text-sm">science</span>
            <span>+ Uji Simulasi Duplikat</span>
          </button>
        </div>
      )}

      {/* Search & Filters */}
      <div className="p-2.5 sm:p-4 rounded-xl bg-[#171f33]/90 border border-[#3f4850]/50 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-2 sm:gap-3 shadow-sm">
        <div className="relative flex-1 w-full">
          <span className="material-symbols-outlined absolute left-2.5 sm:left-3 top-1/2 -translate-y-1/2 text-sm text-[#89929b]">
            search
          </span>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari berdasarkan nama karyawan, NIK, email, atau divisi..."
            className="w-full bg-[#060e20] border border-[#3f4850]/50 rounded-lg pl-8 sm:pl-9 pr-3 sm:pr-4 py-1.5 sm:py-2 text-[11px] sm:text-xs text-[#dae2fd] placeholder:text-[#89929b] outline-none focus:border-[#93ccff]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 w-full lg:w-auto">
          {/* Role Filter */}
          <select
            value={selectedRoleFilter}
            onChange={(e) => setSelectedRoleFilter(e.target.value)}
            className="bg-[#060e20] border border-[#3f4850]/50 rounded-lg px-3 py-2 text-xs text-[#bfc7d2] outline-none focus:border-[#93ccff]"
          >
            <option value="ALL">Semua Roles (Hak Akses)</option>
            {ROLE_OPTIONS.map((r, idx) => (
              <option key={idx} value={r}>
                {r}
              </option>
            ))}
          </select>

          {/* Division Filter */}
          <select
            value={selectedDivisionFilter}
            onChange={(e) => setSelectedDivisionFilter(e.target.value)}
            className="bg-[#060e20] border border-[#3f4850]/50 rounded-lg px-3 py-2 text-xs text-[#bfc7d2] outline-none focus:border-[#93ccff]"
          >
            <option value="ALL">Semua Departemen / Divisi</option>
            {divisionsList.map((d, idx) => (
              <option key={idx} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Main Table: Database Karyawan */}
      <div className="bg-[#171f33]/90 border border-[#3f4850]/50 rounded-2xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-body">
            <thead className="bg-[#060e20] border-b border-[#3f4850]/50 text-[11px] font-code uppercase">
              <tr>
                {/* Kolom 1: Karyawan / NIK */}
                <th
                  onClick={() => handleSort('name')}
                  className={`px-4 py-3.5 select-none cursor-pointer transition-colors hover:bg-[#1a233b] ${
                    sortField === 'name' ? 'text-[#93ccff] bg-[#1a233b]/80' : 'text-[#89929b]'
                  }`}
                  title="Klik baris awal untuk mengurutkan Nama Karyawan (A-Z / Z-A)"
                >
                  <div className="flex items-center gap-1.5 group">
                    <span>Karyawan / NIK</span>
                    <span
                      className={`material-symbols-outlined text-[15px] transition-transform ${
                        sortField === 'name'
                          ? sortDirection === 'asc'
                            ? 'text-[#68dba9]'
                            : 'text-[#e0b757] rotate-180'
                          : 'text-[#89929b]/40 group-hover:text-[#89929b]'
                      }`}
                    >
                      {sortField === 'name' ? 'arrow_upward' : 'unfold_more'}
                    </span>
                    {sortField === 'name' && (
                      <span className="text-[9px] px-1 py-0.2 rounded font-code bg-[#93ccff]/20 text-[#93ccff] font-bold">
                        {sortDirection === 'asc' ? 'A-Z' : 'Z-A'}
                      </span>
                    )}
                  </div>
                </th>

                {/* Kolom 2: Email Google Workspace */}
                <th
                  onClick={() => handleSort('email')}
                  className={`px-4 py-3.5 select-none cursor-pointer transition-colors hover:bg-[#1a233b] ${
                    sortField === 'email' ? 'text-[#93ccff] bg-[#1a233b]/80' : 'text-[#89929b]'
                  }`}
                  title="Klik baris awal untuk mengurutkan Email (A-Z / Z-A)"
                >
                  <div className="flex items-center gap-1.5 group">
                    <span>Email Google Workspace</span>
                    <span
                      className={`material-symbols-outlined text-[15px] transition-transform ${
                        sortField === 'email'
                          ? sortDirection === 'asc'
                            ? 'text-[#68dba9]'
                            : 'text-[#e0b757] rotate-180'
                          : 'text-[#89929b]/40 group-hover:text-[#89929b]'
                      }`}
                    >
                      {sortField === 'email' ? 'arrow_upward' : 'unfold_more'}
                    </span>
                    {sortField === 'email' && (
                      <span className="text-[9px] px-1 py-0.2 rounded font-code bg-[#93ccff]/20 text-[#93ccff] font-bold">
                        {sortDirection === 'asc' ? 'A-Z' : 'Z-A'}
                      </span>
                    )}
                  </div>
                </th>

                {/* Kolom 3: Departemen / Divisi */}
                <th
                  onClick={() => handleSort('division')}
                  className={`px-4 py-3.5 select-none cursor-pointer transition-colors hover:bg-[#1a233b] ${
                    sortField === 'division' ? 'text-[#93ccff] bg-[#1a233b]/80' : 'text-[#89929b]'
                  }`}
                  title="Klik baris awal untuk mengurutkan Departemen / Divisi (A-Z / Z-A)"
                >
                  <div className="flex items-center gap-1.5 group">
                    <span>Departemen / Divisi</span>
                    <span
                      className={`material-symbols-outlined text-[15px] transition-transform ${
                        sortField === 'division'
                          ? sortDirection === 'asc'
                            ? 'text-[#68dba9]'
                            : 'text-[#e0b757] rotate-180'
                          : 'text-[#89929b]/40 group-hover:text-[#89929b]'
                      }`}
                    >
                      {sortField === 'division' ? 'arrow_upward' : 'unfold_more'}
                    </span>
                    {sortField === 'division' && (
                      <span className="text-[9px] px-1 py-0.2 rounded font-code bg-[#93ccff]/20 text-[#93ccff] font-bold">
                        {sortDirection === 'asc' ? 'A-Z' : 'Z-A'}
                      </span>
                    )}
                  </div>
                </th>

                {/* Kolom 4: Role Akses (Dapat Diubah) */}
                <th
                  onClick={() => handleSort('role')}
                  className={`px-4 py-3.5 select-none cursor-pointer transition-colors hover:bg-[#1a233b] ${
                    sortField === 'role' ? 'text-[#c0a2ff] bg-[#1a233b]/80' : 'text-[#89929b]'
                  }`}
                  title="Klik baris awal untuk mengurutkan Role Otoritas (A-Z / Z-A)"
                >
                  <div className="flex items-center gap-1.5 group">
                    <span className="text-[#a882ff] font-bold">Role Akses (Dapat Diubah)</span>
                    <span
                      className={`material-symbols-outlined text-[15px] transition-transform ${
                        sortField === 'role'
                          ? sortDirection === 'asc'
                            ? 'text-[#68dba9]'
                            : 'text-[#e0b757] rotate-180'
                          : 'text-[#a882ff]/40 group-hover:text-[#a882ff]'
                      }`}
                    >
                      {sortField === 'role' ? 'arrow_upward' : 'unfold_more'}
                    </span>
                    {sortField === 'role' && (
                      <span className="text-[9px] px-1 py-0.2 rounded font-code bg-[#a882ff]/20 text-[#c0a2ff] font-bold">
                        {sortDirection === 'asc' ? 'A-Z' : 'Z-A'}
                      </span>
                    )}
                  </div>
                </th>

                {/* Kolom 5: Status Akun Google */}
                <th
                  onClick={() => handleSort('googleStatus')}
                  className={`px-4 py-3.5 select-none cursor-pointer transition-colors hover:bg-[#1a233b] ${
                    sortField === 'googleStatus' ? 'text-[#93ccff] bg-[#1a233b]/80' : 'text-[#89929b]'
                  }`}
                  title="Klik baris awal untuk mengurutkan Status Akun Google"
                >
                  <div className="flex items-center gap-1.5 group">
                    <span>Status Akun Google</span>
                    <span
                      className={`material-symbols-outlined text-[15px] transition-transform ${
                        sortField === 'googleStatus'
                          ? sortDirection === 'asc'
                            ? 'text-[#68dba9]'
                            : 'text-[#e0b757] rotate-180'
                          : 'text-[#89929b]/40 group-hover:text-[#89929b]'
                      }`}
                    >
                      {sortField === 'googleStatus' ? 'arrow_upward' : 'unfold_more'}
                    </span>
                    {sortField === 'googleStatus' && (
                      <span className="text-[9px] px-1 py-0.2 rounded font-code bg-[#93ccff]/20 text-[#93ccff] font-bold">
                        {sortDirection === 'asc' ? 'A-Z' : 'Z-A'}
                      </span>
                    )}
                  </div>
                </th>

                {/* Kolom 6: Perangkat Terdaftar */}
                <th
                  onClick={() => handleSort('deviceAssetTag')}
                  className={`px-4 py-3.5 select-none cursor-pointer transition-colors hover:bg-[#1a233b] ${
                    sortField === 'deviceAssetTag' ? 'text-[#93ccff] bg-[#1a233b]/80' : 'text-[#89929b]'
                  }`}
                  title="Klik baris awal untuk mengurutkan Asset Tag Perangkat"
                >
                  <div className="flex items-center gap-1.5 group">
                    <span>Perangkat Terdaftar</span>
                    <span
                      className={`material-symbols-outlined text-[15px] transition-transform ${
                        sortField === 'deviceAssetTag'
                          ? sortDirection === 'asc'
                            ? 'text-[#68dba9]'
                            : 'text-[#e0b757] rotate-180'
                          : 'text-[#89929b]/40 group-hover:text-[#89929b]'
                      }`}
                    >
                      {sortField === 'deviceAssetTag' ? 'arrow_upward' : 'unfold_more'}
                    </span>
                    {sortField === 'deviceAssetTag' && (
                      <span className="text-[9px] px-1 py-0.2 rounded font-code bg-[#93ccff]/20 text-[#93ccff] font-bold">
                        {sortDirection === 'asc' ? 'A-Z' : 'Z-A'}
                      </span>
                    )}
                  </div>
                </th>

                {/* Kolom 7: Aksi */}
                <th className="px-4 py-3.5 text-right text-[#89929b]">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#3f4850]/30 text-[#bfc7d2]">
              {filteredEmployees.map((emp, empIdx) => {
                const isITStaff = emp.role === 'IT Staff' || emp.role === 'IT Manager';
                const isDirektur = emp.role === 'Direktur';
                const emailKey = (emp.email || '').trim().toLowerCase();
                const nameKey = (emp.name || '').trim().toLowerCase();
                const dupInfo = duplicateAnalysis.duplicateDetails.get(emp.nik) || {
                  isDuplicateName: nameKey ? duplicateAnalysis.duplicateNameSet.has(nameKey) : false,
                  isDuplicateEmail: emailKey ? duplicateAnalysis.duplicateEmailSet.has(emailKey) : false,
                  dupNameCount: 2,
                  dupEmailCount: 2,
                };
                const isDup = dupInfo.isDuplicateName || dupInfo.isDuplicateEmail;

                return (
                  <tr
                    key={`${emp.nik}_${empIdx}`}
                    className={`transition-colors ${
                      isDup
                        ? 'bg-[#ffb4ab]/10 hover:bg-[#ffb4ab]/15 border-l-4 border-l-[#ffb4ab]'
                        : 'hover:bg-[#1a233b]/60'
                    }`}
                  >
                    {/* Karyawan / NIK */}
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs border ${
                            isDirektur
                              ? 'bg-[#e0b757]/20 text-[#e0b757] border-[#e0b757]/50 shadow-[0_0_8px_rgba(224,183,87,0.25)]'
                              : isITStaff
                              ? 'bg-[#a882ff]/20 text-[#c0a2ff] border-[#a882ff]/40'
                              : 'bg-[#3198dc]/20 text-[#93ccff] border-[#93ccff]/40'
                          }`}
                        >
                          {emp.avatar}
                        </div>
                        <div>
                          <div className="font-headline font-semibold text-xs text-[#dae2fd] flex items-center gap-1.5 flex-wrap">
                            <span>{emp.name}</span>
                            {isDirektur && (
                              <span className="px-1.5 py-0.2 rounded text-[9px] font-code bg-[#e0b757]/20 text-[#e0b757] border border-[#e0b757]/40 font-bold">
                                DIREKSI
                              </span>
                            )}
                            {isDup && (
                              <button
                                type="button"
                                onClick={() => handleOpenDuplicateResolutionForEmp(emp)}
                                className="px-2 py-0.5 rounded-full text-[10px] font-headline font-bold bg-[#ffb4ab]/25 hover:bg-[#ffb4ab] text-[#ffb4ab] hover:text-[#410002] border border-[#ffb4ab]/60 flex items-center gap-1 shadow-sm transition-all cursor-pointer active:scale-95 animate-pulse"
                                title="Klik untuk membuka query pertanyaan: mana akun yang harus dihapus atau hapus keduanya"
                              >
                                <span className="material-symbols-outlined text-[11px]">warning</span>
                                <span>Karyawan Duplikat</span>
                                <span className="material-symbols-outlined text-[10px]">open_in_new</span>
                              </button>
                            )}
                            {dupInfo?.isDuplicateName && (
                              <span
                                className="px-1.5 py-0.2 rounded text-[9px] font-code bg-[#ffb4ab]/20 text-[#ffb4ab] border border-[#ffb4ab]/50 font-bold flex items-center gap-0.5"
                                title={`Ditemukan ${dupInfo.dupNameCount} akun dengan Nama yang persis sama`}
                              >
                                <span className="material-symbols-outlined text-[10px]">warning</span>
                                Nama Sama ({dupInfo.dupNameCount}x)
                              </span>
                            )}
                          </div>
                          <div className="font-code text-[10px] text-[#89929b]">
                            NIK: {emp.nik}
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* Email Google Workspace */}
                    <td className="px-4 py-3 font-code text-[11px] text-[#93ccff]">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <div className="flex items-center gap-1.5">
                          <span className="material-symbols-outlined text-xs text-[#89929b]">mail</span>
                          <span>{emp.email}</span>
                        </div>
                        {dupInfo?.isDuplicateEmail && (
                          <span
                            className="px-1.5 py-0.2 rounded text-[9px] font-code bg-[#ffb4ab]/20 text-[#ffb4ab] border border-[#ffb4ab]/50 font-bold flex items-center gap-0.5"
                            title={`Ditemukan ${dupInfo.dupEmailCount} akun dengan Email yang persis sama`}
                          >
                            <span className="material-symbols-outlined text-[10px]">warning</span>
                            Email Sama ({dupInfo.dupEmailCount}x)
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Departemen */}
                    <td className="px-4 py-3 text-xs text-[#dae2fd]">
                      {emp.division}
                    </td>

                    {/* Role (Editable Dropdown) */}
                    <td className="px-4 py-3">
                      <select
                        value={emp.role}
                        onChange={(e) => handleRoleChange(emp.nik, e.target.value)}
                        className={`bg-[#060e20] border rounded-lg px-2.5 py-1.5 text-xs font-headline font-medium outline-none transition-colors cursor-pointer ${
                          isDirektur
                            ? 'border-[#e0b757]/60 text-[#e0b757] bg-[#e0b757]/10 font-bold focus:border-[#e0b757]'
                            : isITStaff
                            ? 'border-[#a882ff]/50 text-[#c0a2ff] focus:border-[#a882ff]'
                            : 'border-[#3f4850]/50 text-[#dae2fd] focus:border-[#93ccff]'
                        }`}
                      >
                        {ROLE_OPTIONS.map((r, rIdx) => (
                          <option key={rIdx} value={r}>
                            {r}
                          </option>
                        ))}
                      </select>
                    </td>

                    {/* Status Akun Google */}
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => handleToggleGoogleStatus(emp.nik)}
                        title="Klik untuk mengubah status akun Google"
                        className="cursor-pointer"
                      >
                        {emp.googleStatus === '2FA_ENFORCED' && (
                          <span className="px-2 py-0.5 rounded text-[10px] font-code bg-[#25a475]/20 text-[#68dba9] border border-[#68dba9]/30 flex items-center gap-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#68dba9]"></span>
                            2FA Verified
                          </span>
                        )}
                        {emp.googleStatus === 'ACTIVE' && (
                          <span className="px-2 py-0.5 rounded text-[10px] font-code bg-[#3198dc]/20 text-[#93ccff] border border-[#93ccff]/30 flex items-center gap-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#93ccff]"></span>
                            Aktif
                          </span>
                        )}
                        {emp.googleStatus === 'SUSPENDED' && (
                          <span className="px-2 py-0.5 rounded text-[10px] font-code bg-[#93000a]/20 text-[#ffb4ab] border border-[#ffb4ab]/30 flex items-center gap-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#ffb4ab]"></span>
                            Suspended
                          </span>
                        )}
                      </button>
                    </td>

                    {/* Perangkat Terdaftar */}
                    <td className="px-4 py-3 font-code text-[11px] text-[#bfc7d2]">
                      {emp.deviceAssetTag && emp.deviceAssetTag !== '-' ? (
                        <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-[#1a233b] border border-[#3f4850]/60 text-[#dae2fd]">
                          <span>{emp.deviceAssetTag}</span>
                          <button
                            type="button"
                            onClick={() => handleClearDeviceAssetTag(emp.nik)}
                            className="w-4 h-4 rounded-full hover:bg-[#ffb4ab]/30 text-[#89929b] hover:text-[#ffb4ab] flex items-center justify-center transition-colors cursor-pointer"
                            title={`Bersihkan tag aset "${emp.deviceAssetTag}" dari karyawan ini`}
                          >
                            <span className="material-symbols-outlined text-[13px]">close</span>
                          </button>
                        </div>
                      ) : (
                        <span className="text-[#89929b]">-</span>
                      )}
                    </td>

                    {/* Aksi */}
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {isDup && (
                          <button
                            type="button"
                            onClick={() => handleOpenDuplicateResolutionForEmp(emp)}
                            className="p-1.5 rounded-lg bg-[#ffb4ab]/25 hover:bg-[#ffb4ab] text-[#ffb4ab] hover:text-[#410002] transition-colors cursor-pointer"
                            title="Buka Query Resolusi: Mana akun yang harus dihapus atau hapus keduanya"
                          >
                            <span className="material-symbols-outlined text-base">call_split</span>
                          </button>
                        )}
                        {emp.deviceAssetTag && emp.deviceAssetTag !== '-' && (
                          <button
                            type="button"
                            onClick={() => handleClearDeviceAssetTag(emp.nik)}
                            className="p-1.5 rounded-lg hover:bg-[#ffb4ab]/20 text-[#89929b] hover:text-[#ffb4ab] transition-colors cursor-pointer"
                            title={`Lepas / Bersihkan Tag Aset Perangkat (${emp.deviceAssetTag})`}
                          >
                            <span className="material-symbols-outlined text-base">link_off</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => alert(`Reset link sandi Google Workspace dikirimkan ke email ${emp.email}`)}
                          className="p-1.5 rounded-lg hover:bg-[#222a3d] text-[#89929b] hover:text-[#93ccff] transition-colors"
                          title="Reset Sandi Google Workspace"
                        >
                          <span className="material-symbols-outlined text-base">lock_reset</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (confirm(`Hapus akun ${emp.name} dari database karyawan?`)) {
                              setEmployees((prev) => prev.filter((e) => e.nik !== emp.nik));
                              showToast(`Karyawan ${emp.name} dihapus.`);
                            }
                          }}
                          className="p-1.5 rounded-lg hover:bg-[#222a3d] text-[#89929b] hover:text-[#ffb4ab] transition-colors"
                          title="Hapus Karyawan"
                        >
                          <span className="material-symbols-outlined text-base">delete</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL GOOGLE ADMIN DIRECTORY SYNC */}
      {isGoogleModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#060e20]/80 backdrop-blur-md animate-fadeIn">
          <div className="w-full max-w-lg bg-[#131b2e] border border-[#3f4850] rounded-2xl shadow-2xl overflow-hidden flex flex-col text-[#dae2fd] animate-scaleUp">
            <div className="px-6 py-4 border-b border-[#3f4850]/50 bg-[#0b1326] flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#1a73e8]/20 border border-[#8ab4f8]/40 flex items-center justify-center text-[#8ab4f8]">
                  <span className="material-symbols-outlined text-xl">cloud_sync</span>
                </div>
                <div>
                  <h3 className="font-headline font-bold text-sm text-[#dae2fd]">
                    Sinkronisasi Google Workspace Admin SDK
                  </h3>
                  <p className="font-code text-[10px] text-[#8ab4f8]">
                    Domain: @{COMPANY_CONFIG.domains.primaryDomain || 'example.com'} (Directory API v1)
                  </p>
                </div>
              </div>
              {!isImporting && (
                <button
                  onClick={() => setIsGoogleModalOpen(false)}
                  className="w-7 h-7 rounded-lg bg-[#171f33] hover:bg-[#222a3d] border border-[#3f4850]/40 flex items-center justify-center text-[#89929b] hover:text-[#dae2fd]"
                >
                  <span className="material-symbols-outlined text-base">close</span>
                </button>
              )}
            </div>

            <div className="p-6 space-y-4 font-body text-xs">
              <div className="p-3.5 rounded-xl bg-[#060e20] border border-[#3f4850]/40 space-y-2">
                <div className="flex items-center justify-between text-[11px] font-code">
                  <span className="text-[#89929b]">KONSOL ADMIN GOOGLE:</span>
                  <span className="text-[#68dba9] font-semibold flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#68dba9]"></span> Terhubung
                  </span>
                </div>
                <div className="flex items-center justify-between text-[11px] font-code">
                  <span className="text-[#89929b]">ORGANISASI:</span>
                  <span className="text-[#dae2fd] font-semibold">{COMPANY_CONFIG.brand.organizationName || 'Enterprise'}</span>
                </div>
                <div className="flex items-center justify-between text-[11px] font-code">
                  <span className="text-[#89929b]">UNIT ORGANISASI (OU):</span>
                  <span className="text-[#93ccff]">/Core, /HQ, /Field Staff</span>
                </div>
                <div className="flex items-center justify-between text-[11px] font-code">
                  <span className="text-[#89929b]">DOMAIN TERDAFTAR:</span>
                  <span className="text-[#dae2fd]">{(COMPANY_CONFIG.domains.allowedEmailDomains || ['@example.com']).join(' & ')}</span>
                </div>
              </div>

              {isImporting ? (
                <div className="space-y-3 py-4">
                  <div className="flex items-center justify-between text-xs font-headline font-semibold">
                    <span className="text-[#93ccff]">{importStatusText}</span>
                    <span className="font-code text-[#68dba9]">{importProgress}%</span>
                  </div>
                  <div className="w-full bg-[#060e20] rounded-full h-2.5 overflow-hidden border border-[#3f4850]/40">
                    <div
                      className="bg-gradient-to-r from-[#1a73e8] to-[#68dba9] h-2.5 transition-all duration-300 rounded-full"
                      style={{ width: `${importProgress}%` }}
                    ></div>
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  <p className="text-[#bfc7d2] leading-relaxed">
                    Sistem akan menyinkronkan seluruh akun direktori resmi <strong>{COMPANY_CONFIG.brand.organizationName || 'organisasi'}</strong> (termasuk status Aktif dan Ditangguhkan) langsung ke direktori master ITSM.
                  </p>

                  <div className="p-3 rounded-xl bg-[#1e273d]/60 border border-[#3f4850]/50 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-[#93ccff] text-lg">download</span>
                      <div>
                        <p className="font-headline font-semibold text-xs text-[#dae2fd]">
                          Punya berkas ekspor Google Admin?
                        </p>
                        <p className="text-[10px] text-[#89929b]">
                          Hasil klik &quot;Download pengguna&quot; di Konsol Admin Google
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setIsGoogleModalOpen(false);
                        fileInputRef.current?.click();
                      }}
                      className="px-3 py-1.5 rounded-lg bg-[#222a3d] hover:bg-[#2d3449] border border-[#68dba9]/40 text-[#68dba9] font-headline text-[11px] font-bold shrink-0 transition-all cursor-pointer"
                    >
                      Unggah users.csv
                    </button>
                  </div>
                </div>
              )}

              <div className="pt-3 border-t border-[#3f4850]/40 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  disabled={isImporting}
                  onClick={() => setIsGoogleModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-[#171f33] hover:bg-[#222a3d] text-[#bfc7d2] hover:text-[#dae2fd] border border-[#3f4850]/50 text-xs font-headline font-semibold transition-colors disabled:opacity-50"
                >
                  Tutup
                </button>
                <button
                  type="button"
                  disabled={isImporting}
                  onClick={handleExecuteGoogleImport}
                  className="px-5 py-2 rounded-xl bg-[#1a73e8] hover:bg-[#1557b0] text-white font-headline text-xs font-bold shadow-md transition-all active:scale-95 flex items-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  <span className="material-symbols-outlined text-base">sync</span>
                  <span>{isImporting ? 'Menyinkronkan...' : `Mulai Tarik Akun ${COMPANY_CONFIG.brand.shortName}`}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL TAMBAH KARYAWAN MANUAL */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#060e20]/80 backdrop-blur-md animate-fadeIn">
          <div className="w-full max-w-lg bg-[#131b2e] border border-[#3f4850] rounded-2xl shadow-2xl overflow-hidden flex flex-col text-[#dae2fd] animate-scaleUp">
            <div className="px-6 py-4 border-b border-[#3f4850]/50 bg-[#0b1326] flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="material-symbols-outlined text-[#93ccff]">person_add</span>
                <h3 className="font-headline font-bold text-sm text-[#dae2fd]">
                  Tambah Karyawan Manual
                </h3>
              </div>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="w-7 h-7 rounded-lg bg-[#171f33] hover:bg-[#222a3d] border border-[#3f4850]/40 flex items-center justify-center text-[#89929b] hover:text-[#dae2fd]"
              >
                <span className="material-symbols-outlined text-base">close</span>
              </button>
            </div>

            <form onSubmit={handleAddManualSubmit} className="p-6 space-y-4 text-xs font-body">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-semibold text-[#dae2fd]">NIK Karyawan:</label>
                  <input
                    type="text"
                    required
                    value={newEmployee.nik}
                    onChange={(e) => setNewEmployee({ ...newEmployee, nik: e.target.value })}
                    placeholder="Contoh: EMP-10293"
                    className="w-full bg-[#060e20] border border-[#3f4850]/50 rounded-lg px-3 py-2 text-xs text-[#dae2fd] outline-none focus:border-[#93ccff]"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-[#dae2fd]">Nama Lengkap:</label>
                  <input
                    type="text"
                    required
                    value={newEmployee.name}
                    onChange={(e) => setNewEmployee({ ...newEmployee, name: e.target.value })}
                    placeholder="Nama lengkap karyawan..."
                    className="w-full bg-[#060e20] border border-[#3f4850]/50 rounded-lg px-3 py-2 text-xs text-[#dae2fd] outline-none focus:border-[#93ccff]"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-[#dae2fd]">Email Google Workspace:</label>
                <input
                  type="email"
                  required
                  value={newEmployee.email}
                  onChange={(e) => setNewEmployee({ ...newEmployee, email: e.target.value })}
                  placeholder={`nama.karyawan@${COMPANY_CONFIG.domains.primaryDomain || 'example.com'}`}
                  className="w-full bg-[#060e20] border border-[#3f4850]/50 rounded-lg px-3 py-2 text-xs text-[#dae2fd] outline-none focus:border-[#93ccff]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-semibold text-[#dae2fd]">Departemen / Divisi:</label>
                  <input
                    type="text"
                    value={newEmployee.division}
                    onChange={(e) => setNewEmployee({ ...newEmployee, division: e.target.value })}
                    placeholder="FinOps / Marketing / HR..."
                    className="w-full bg-[#060e20] border border-[#3f4850]/50 rounded-lg px-3 py-2 text-xs text-[#dae2fd] outline-none focus:border-[#93ccff]"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-[#dae2fd]">Role Otoritas:</label>
                  <select
                    value={newEmployee.role}
                    onChange={(e) => setNewEmployee({ ...newEmployee, role: e.target.value })}
                    className="w-full bg-[#060e20] border border-[#3f4850]/50 rounded-lg px-3 py-2 text-xs text-[#dae2fd] outline-none focus:border-[#93ccff]"
                  >
                    {ROLE_OPTIONS.map((r, idx) => (
                      <option key={idx} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="pt-3 border-t border-[#3f4850]/40 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-[#171f33] hover:bg-[#222a3d] text-[#bfc7d2] hover:text-[#dae2fd] border border-[#3f4850]/50 text-xs font-semibold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#3198dc] hover:bg-[#93ccff] hover:text-[#003351] text-white font-headline text-xs font-bold transition-all shadow-md"
                >
                  Simpan Karyawan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL OVERLAY QUERY RESOLUSI DUPLIKAT KARYAWAN */}
      {selectedDuplicateGroup && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#060e20]/85 backdrop-blur-md animate-fadeIn">
          <div className="w-full max-w-2xl bg-[#131b2e] border-2 border-[#ffb4ab]/60 rounded-3xl shadow-2xl overflow-hidden flex flex-col text-[#dae2fd] animate-scaleUp max-h-[90vh]">
            {/* Header Overlay */}
            <div className="px-6 py-4 border-b border-[#3f4850]/50 bg-[#0b1326] flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-[#ffb4ab]/20 border border-[#ffb4ab]/50 flex items-center justify-center text-[#ffb4ab] shrink-0">
                  <span className="material-symbols-outlined text-xl">content_copy</span>
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-headline font-bold text-base text-[#dae2fd]">
                      Resolusi Akun Karyawan Duplikat
                    </h3>
                    <span className="px-2 py-0.5 rounded text-[10px] font-code bg-[#ffb4ab]/20 text-[#ffb4ab] border border-[#ffb4ab]/40 font-bold">
                      Karyawan Duplikat
                    </span>
                  </div>
                  <p className="font-body text-xs text-[#ffb4ab] mt-0.5">
                    {selectedDuplicateGroup.reason}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelectedDuplicateGroup(null)}
                className="w-8 h-8 rounded-xl bg-[#171f33] hover:bg-[#222a3d] border border-[#3f4850]/40 flex items-center justify-center text-[#89929b] hover:text-[#dae2fd] transition-colors cursor-pointer"
                title="Tutup dialog"
              >
                <span className="material-symbols-outlined text-lg">close</span>
              </button>
            </div>

            {/* Body: Query Pertanyaan & Pilihan Tindakan */}
            <div className="p-6 space-y-5 font-body text-xs overflow-y-auto">
              {/* Pertanyaan Eksplisit */}
              <div className="p-4 rounded-2xl bg-[#ffb4ab]/10 border border-[#ffb4ab]/40 space-y-1.5">
                <div className="flex items-center gap-2 text-[#ffb4ab] font-headline font-bold text-sm">
                  <span className="material-symbols-outlined text-lg">help</span>
                  <span>Mana akun yang harus dihapus atau hapus keduanya?</span>
                </div>
                <p className="text-[#dae2fd] text-xs leading-relaxed">
                  Sistem mendeteksi <strong>{selectedDuplicateGroup.items.length} entri akun</strong> yang memiliki data sama persis. Silakan tentukan tindakan Anda di bawah: Anda dapat memilih salah satu akun untuk dihapus (akun lainnya akan tetap dipertahankan), atau menghapus seluruh entri duplikat ini sekaligus.
                </p>
              </div>

              {/* Daftar Komparasi Akun */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {selectedDuplicateGroup.items.map((item, idx) => (
                  <div
                    key={`${item.nik}_${idx}`}
                    className="p-4 rounded-2xl bg-[#060e20] border-2 border-[#3f4850]/60 hover:border-[#93ccff]/60 flex flex-col justify-between transition-all space-y-4"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between pb-2 border-b border-[#3f4850]/40">
                        <span className="px-2 py-0.5 rounded font-code text-[10px] bg-[#93ccff]/20 text-[#93ccff] font-bold">
                          Opsi Akun #{idx + 1}
                        </span>
                        <span className="font-code text-[11px] text-[#89929b]">NIK: {item.nik}</span>
                      </div>

                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-[#3198dc]/20 text-[#93ccff] border border-[#93ccff]/40 flex items-center justify-center font-bold text-sm shrink-0">
                          {item.avatar}
                        </div>
                        <div>
                          <h4 className="font-headline font-bold text-sm text-[#dae2fd]">{item.name}</h4>
                          <p className="font-code text-xs text-[#93ccff] mt-0.5">{item.email}</p>
                        </div>
                      </div>

                      <div className="space-y-1.5 text-[11px] text-[#bfc7d2] pt-2 border-t border-[#3f4850]/30">
                        <div className="flex items-center justify-between">
                          <span className="text-[#89929b]">Divisi:</span>
                          <span className="font-medium text-[#dae2fd] text-right">{item.division}</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-[#89929b]">Role Otoritas:</span>
                          <span className="font-bold text-[#c0a2ff]">{item.role}</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-[#89929b]">Status Google:</span>
                          <span className="font-code text-[#68dba9]">{item.googleStatus}</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-[#89929b]">Asset Tag:</span>
                          <span className="font-code text-[#dae2fd]">{item.deviceAssetTag || '-'}</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-[#89929b]">Bergabung:</span>
                          <span className="text-[#89929b]">{item.joinDate}</span>
                        </div>
                      </div>
                    </div>

                    {/* Tombol Hapus Akun Ini */}
                    <button
                      type="button"
                      onClick={() => handleResolveDeleteSingle(item)}
                      className="w-full py-2.5 px-3 rounded-xl bg-[#93000a]/25 hover:bg-[#93000a] border border-[#ffb4ab]/50 text-[#ffb4ab] hover:text-[#ffdad6] font-headline text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-sm active:scale-95"
                    >
                      <span className="material-symbols-outlined text-base">delete</span>
                      <span>Hapus Akun Ini (Pertahankan Lainnya)</span>
                    </button>
                  </div>
                ))}
              </div>

              {/* Footer Pilihan Global */}
              <div className="pt-4 border-t border-[#3f4850]/40 flex flex-col sm:flex-row items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => handleResolveDeleteBoth(selectedDuplicateGroup.items)}
                  className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-[#93000a] hover:bg-[#ba1a1a] text-[#ffdad6] font-headline text-xs font-bold transition-all shadow-md active:scale-95 flex items-center justify-center gap-2 cursor-pointer border border-[#ffb4ab]/40"
                >
                  <span className="material-symbols-outlined text-base">delete_sweep</span>
                  <span>Hapus Keduanya Sekaligus</span>
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedDuplicateGroup(null)}
                  className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-[#171f33] hover:bg-[#222a3d] text-[#bfc7d2] hover:text-[#dae2fd] border border-[#3f4850]/50 text-xs font-headline font-semibold transition-colors cursor-pointer"
                >
                  Batal / Pertahankan Keduanya
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
