import React, { useState, useEffect } from 'react';
import { exportToCSV } from '../../utils/csvExporter';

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

export const INITIAL_EMPLOYEES: EmployeeRecord[] = [
  {
    nik: 'HC-00105',
    name: 'Ibu Ratna Paramitha',
    email: 'ratna.paramitha@kantor.co.id',
    division: 'Human Capital & General Affairs',
    role: 'Head of Human Capital & General Affairs',
    googleStatus: '2FA_ENFORCED',
    deviceAssetTag: 'LENOVO-X1C-G11',
    avatar: 'RP',
    joinDate: '15 Feb 2020',
  },
  {
    nik: 'GA-55409',
    name: 'Dewi Lestari',
    email: 'dewi.lestari@kantor.co.id',
    division: 'Human Capital & General Affairs',
    role: 'Staf General Affairs & Asset Management',
    googleStatus: '2FA_ENFORCED',
    deviceAssetTag: 'ITL-NBK-2023-88204',
    avatar: 'DL',
    joinDate: '20 Nov 2022',
  },
  {
    nik: 'GA-33105',
    name: 'Budi Santoso',
    email: 'budi.santoso@kantor.co.id',
    division: 'Human Capital & General Affairs',
    role: 'Staf General Affairs & Logistik Fasilitas',
    googleStatus: 'ACTIVE',
    deviceAssetTag: 'DELL-LAT-5420-104',
    avatar: 'BS',
    joinDate: '15 Jul 2023',
  },
  {
    nik: 'EMP-77102',
    name: 'Siti Nurhaliza',
    email: 'siti.nurhaliza@kantor.co.id',
    division: 'Human Capital & HR',
    role: 'HR People & Talent Specialist',
    googleStatus: 'ACTIVE',
    deviceAssetTag: 'LNV-T14-2023-088',
    avatar: 'SN',
    joinDate: '01 Mar 2022',
  },
  {
    nik: 'GA-22108',
    name: 'Ahmad Fauzi',
    email: 'ahmad.fauzi@kantor.co.id',
    division: 'Human Capital & General Affairs',
    role: 'Staf Pengadaan & Inventaris GA',
    googleStatus: 'ACTIVE',
    deviceAssetTag: 'HP-PB-440-209',
    avatar: 'AF',
    joinDate: '04 Mei 2024',
  },
  {
    nik: 'EMP-88204',
    name: 'Rian Anggoro',
    email: 'rian.anggoro@kantor.co.id',
    division: 'FinOps & Keuangan',
    role: 'Karyawan (End-User)',
    googleStatus: '2FA_ENFORCED',
    deviceAssetTag: 'ROG-G16-2024-001',
    avatar: 'RA',
    joinDate: '12 Jan 2023',
  },
  {
    nik: 'TECH-99104',
    name: 'Reza Pratama',
    email: 'reza.pratama@kantor.co.id',
    division: 'IT Operations Desk',
    role: 'Staf IT - Teknisi L2 (Hardware & Network)',
    googleStatus: '2FA_ENFORCED',
    deviceAssetTag: 'THINKPAD-P1-GEN5',
    avatar: 'RP',
    joinDate: '10 Feb 2021',
  },
  {
    nik: 'TECH-88201',
    name: 'Dimas Aditya',
    email: 'dimas.aditya@kantor.co.id',
    division: 'IT Service Desk & Support',
    role: 'Staf IT - Teknisi L1 (Helpdesk)',
    googleStatus: 'ACTIVE',
    deviceAssetTag: 'LNV-L14-2022-019',
    avatar: 'DA',
    joinDate: '01 Agu 2023',
  },
  {
    nik: 'TECH-77302',
    name: 'Bayu Tri Atmojo',
    email: 'bayu.atmojo@kantor.co.id',
    division: 'IT Infrastructure & Network',
    role: 'Staf IT - Teknisi L2 (Hardware & Network)',
    googleStatus: '2FA_ENFORCED',
    deviceAssetTag: 'DELL-PREC-3560',
    avatar: 'BA',
    joinDate: '18 Sep 2020',
  },
  {
    nik: 'TECH-66403',
    name: 'Fajar Nugroho',
    email: 'fajar.nugroho@kantor.co.id',
    division: 'IT Hardware & Field Ops',
    role: 'Staf IT - Teknisi L1 (Helpdesk)',
    googleStatus: 'ACTIVE',
    deviceAssetTag: 'HP-ZBOOK-FIREFLY',
    avatar: 'FN',
    joinDate: '11 Jan 2024',
  },
  {
    nik: 'ITM-00101',
    name: 'Bpk. Hendra Gunawan',
    email: 'hendra.gunawan@kantor.co.id',
    division: 'IT Management & Governance',
    role: 'IT Operations Manager',
    googleStatus: '2FA_ENFORCED',
    deviceAssetTag: 'MAC-MBP-16-M3MAX',
    avatar: 'HG',
    joinDate: '05 Jan 2019',
  },
];

const ROLE_OPTIONS = [
  'Karyawan (End-User)',
  'Head of Human Capital & General Affairs',
  'Staf General Affairs & Asset Management',
  'Staf General Affairs & Logistik Fasilitas',
  'Staf Pengadaan & Inventaris GA',
  'HR People & Talent Specialist',
  'HR Generalist',
  'Staf IT - Teknisi L1 (Helpdesk)',
  'Staf IT - Teknisi L2 (Hardware & Network)',
  'IT Operations Manager',
  'Admin Divisi (Finance)',
];

export const EMPLOYEE_STORAGE_KEY = 'bantu_teman_employee_database_v2';

export const getStoredEmployees = (): EmployeeRecord[] => {
  try {
    try { localStorage.removeItem('bantu_teman_employee_database_v1'); } catch (e) {}
    const saved = localStorage.getItem(EMPLOYEE_STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch (e) {
    console.error('Failed to load registered employees', e);
  }
  return INITIAL_EMPLOYEES;
};

export const EmployeeDatabaseView: React.FC = () => {
  const [employees, setEmployees] = useState<EmployeeRecord[]>(getStoredEmployees);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRoleFilter, setSelectedRoleFilter] = useState('ALL');
  const [selectedDivisionFilter, setSelectedDivisionFilter] = useState('ALL');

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
    role: 'Karyawan (End-User)',
    googleStatus: 'ACTIVE',
    deviceAssetTag: '',
  });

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
    setEmployees((prev) =>
      prev.map((emp) => (emp.nik === nik ? { ...emp, role: newRole } : emp))
    );
    showToast(`Role untuk NIK ${nik} berhasil diperbarui menjadi ${newRole}`);
  };

  const handleToggleGoogleStatus = (nik: string) => {
    setEmployees((prev) =>
      prev.map((emp) => {
        if (emp.nik === nik) {
          const nextStatus =
            emp.googleStatus === 'ACTIVE'
              ? '2FA_ENFORCED'
              : emp.googleStatus === '2FA_ENFORCED'
              ? 'SUSPENDED'
              : 'ACTIVE';
          return { ...emp, googleStatus: nextStatus };
        }
        return emp;
      })
    );
  };

  // Google Admin Import Simulation
  const handleExecuteGoogleImport = () => {
    setIsImporting(true);
    setImportProgress(10);
    setImportStatusText('Menghubungkan ke Google Workspace Admin SDK Directory API...');

    setTimeout(() => {
      setImportProgress(40);
      setImportStatusText('Mengunduh data unit organisasi (OU) domain @kantor.co.id...');
    }, 700);

    setTimeout(() => {
      setImportProgress(75);
      setImportStatusText('Mencocokkan NIK, email SSO, dan lisensi Google Workspace...');
    }, 1400);

    setTimeout(() => {
      setImportProgress(100);
      setImportStatusText('Sinkronisasi selesai! Menambahkan profil baru ke database...');

      const newAccountsFromGoogle: EmployeeRecord[] = [
        {
          nik: 'EMP-44118',
          name: 'Nadia Rahmawati',
          email: 'nadia.rahma@kantor.co.id',
          division: 'Legal & Compliance',
          role: 'Karyawan (End-User)',
          googleStatus: '2FA_ENFORCED',
          deviceAssetTag: 'LNV-E14-2024-118',
          avatar: 'NR',
          joinDate: 'Baru Diimpor',
        },
        {
          nik: 'EMP-33219',
          name: 'Gilang Ramadhan',
          email: 'gilang.ramadhan@kantor.co.id',
          division: 'Digital Marketing & SEO',
          role: 'Karyawan (End-User)',
          googleStatus: 'ACTIVE',
          deviceAssetTag: 'ASUS-ZENBOOK-332',
          avatar: 'GR',
          joinDate: 'Baru Diimpor',
        },
        {
          nik: 'TECH-55108',
          name: 'Sarah Anindya',
          email: 'sarah.anindya@kantor.co.id',
          division: 'IT Network Operations',
          role: 'Staf IT - Teknisi L1 (Helpdesk)',
          googleStatus: '2FA_ENFORCED',
          deviceAssetTag: 'DELL-VOSTRO-551',
          avatar: 'SA',
          joinDate: 'Baru Diimpor',
        },
      ];

      setEmployees((prev) => {
        // Prevent duplicate by NIK or email
        const existingEmails = new Set(prev.map((e) => e.email.toLowerCase()));
        const toAdd = newAccountsFromGoogle.filter((a) => !existingEmails.has(a.email.toLowerCase()));
        return [...toAdd, ...prev];
      });

      setIsImporting(false);
      setIsGoogleModalOpen(false);
      showToast('Berhasil mengimpor 3 akun karyawan baru dari Google Admin Directory!');
    }, 2200);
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
      role: newEmployee.role || 'Karyawan (End-User)',
      googleStatus: (newEmployee.googleStatus as any) || 'ACTIVE',
      deviceAssetTag: newEmployee.deviceAssetTag || `ASSET-${Date.now().toString().slice(-4)}`,
      avatar: newEmployee.name
        .split(' ')
        .map((p) => p[0])
        .join('')
        .slice(0, 2)
        .toUpperCase(),
      joinDate: 'Hari Ini',
    };

    setEmployees((prev) => [created, ...prev]);
    setIsAddModalOpen(false);
    setNewEmployee({
      name: '',
      email: '',
      nik: '',
      division: 'FinOps & Keuangan',
      role: 'Karyawan (End-User)',
      googleStatus: 'ACTIVE',
      deviceAssetTag: '',
    });
    showToast(`Karyawan ${created.name} (${created.nik}) berhasil didaftarkan ke sistem.`);
  };

  // Filter logic
  const filteredEmployees = employees.filter((emp) => {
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
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center space-x-3 bg-[#131b2e] border-2 border-[#68dba9] px-4 py-3 rounded-xl shadow-2xl backdrop-blur-xl animate-bounce text-xs font-headline font-semibold text-[#68dba9]">
          <span className="material-symbols-outlined text-base">check_circle</span>
          <span className="text-[#dae2fd]">{toastMessage}</span>
        </div>
      )}

      {/* Top Header & Stat Cards */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-[#3f4850]/40">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="font-headline font-bold text-lg text-[#dae2fd]">
              Database Karyawan & Master Pengguna
            </h2>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-code bg-[#a882ff]/20 text-[#c0a2ff] border border-[#a882ff]/40 font-bold">
              Google Admin Integrated
            </span>
          </div>
          <p className="font-body text-xs text-[#bfc7d2] mt-0.5">
            Kelola direktori seluruh karyawan perusahaan, peran otorisasi sistem ITSM, serta sinkronisasi akun Google Workspace.
          </p>
        </div>

        {/* Action Buttons: Import Google & Tambah */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            onClick={handleExportEmployeeCSV}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#25a475]/20 hover:bg-[#25a475] border border-[#68dba9]/40 text-[#68dba9] hover:text-[#00311f] font-headline text-xs font-bold transition-all shadow-sm active:scale-95 cursor-pointer"
            title="Unduh seluruh data direktori karyawan dalam format CSV kompatibel Excel"
          >
            <span className="material-symbols-outlined text-base">table_view</span>
            <span>Ekspor CSV</span>
          </button>

          <button
            onClick={() => setIsGoogleModalOpen(true)}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#1a73e8] to-[#1557b0] hover:from-[#1557b0] hover:to-[#0d47a1] text-white font-headline text-xs font-bold transition-all shadow-md active:scale-95 cursor-pointer border border-[#8ab4f8]/30"
          >
            <span className="material-symbols-outlined text-base">cloud_sync</span>
            <span>Import dari Admin Google</span>
          </button>

          <button
            onClick={() => setIsAddModalOpen(true)}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#222a3d] hover:bg-[#2d3449] border border-[#3f4850]/60 text-[#dae2fd] font-headline text-xs font-semibold transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-base text-[#93ccff]">person_add</span>
            <span>Tambah Manual</span>
          </button>
        </div>
      </div>

      {/* Stats Quick Badges */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-3.5 rounded-xl bg-[#171f33]/90 border border-[#3f4850]/40 space-y-1">
          <span className="font-label text-[10px] text-[#89929b] uppercase block">Total Pengguna</span>
          <div className="font-headline text-xl font-bold text-[#dae2fd]">{employees.length}</div>
          <span className="text-[10px] font-code text-[#68dba9]">Terdaftar di Direktori</span>
        </div>

        <div className="p-3.5 rounded-xl bg-[#171f33]/90 border border-[#3f4850]/40 space-y-1">
          <span className="font-label text-[10px] text-[#89929b] uppercase block">Akun Google Aktif</span>
          <div className="font-headline text-xl font-bold text-[#93ccff]">
            {employees.filter((e) => e.googleStatus !== 'SUSPENDED').length}
          </div>
          <span className="text-[10px] font-code text-[#93ccff]">SSO Workspace @kantor.co.id</span>
        </div>

        <div className="p-3.5 rounded-xl bg-[#171f33]/90 border border-[#3f4850]/40 space-y-1">
          <span className="font-label text-[10px] text-[#89929b] uppercase block">Staf IT & Manajer</span>
          <div className="font-headline text-xl font-bold text-[#a882ff]">
            {employees.filter((e) => e.role.includes('Staf IT') || e.role.includes('IT Operations')).length}
          </div>
          <span className="text-[10px] font-code text-[#a882ff]">Teknisi L1, L2, & IT Ops Mgr</span>
        </div>

        <div className="p-3.5 rounded-xl bg-[#171f33]/90 border border-[#3f4850]/40 space-y-1">
          <span className="font-label text-[10px] text-[#89929b] uppercase block">Keamanan 2FA</span>
          <div className="font-headline text-xl font-bold text-[#e0b757]">
            {employees.filter((e) => e.googleStatus === '2FA_ENFORCED').length}
          </div>
          <span className="text-[10px] font-code text-[#e0b757]">2-Step Verification On</span>
        </div>
      </div>

      {/* Search & Filters */}
      <div className="p-4 rounded-xl bg-[#171f33]/90 border border-[#3f4850]/50 flex flex-col md:flex-row items-center justify-between gap-3 shadow-sm">
        <div className="relative flex-1 w-full">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-sm text-[#89929b]">
            search
          </span>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari berdasarkan nama karyawan, NIK, email Google Workspace, atau divisi..."
            className="w-full bg-[#060e20] border border-[#3f4850]/50 rounded-lg pl-9 pr-4 py-2 text-xs text-[#dae2fd] placeholder:text-[#89929b] outline-none focus:border-[#93ccff]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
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
            <thead className="bg-[#060e20] border-b border-[#3f4850]/50 text-[11px] font-code text-[#89929b] uppercase">
              <tr>
                <th className="px-4 py-3.5">Karyawan / NIK</th>
                <th className="px-4 py-3.5">Email Google Workspace</th>
                <th className="px-4 py-3.5">Departemen / Divisi</th>
                <th className="px-4 py-3.5">
                  <span className="text-[#a882ff] font-bold">Role Akses (Dapat Diubah)</span>
                </th>
                <th className="px-4 py-3.5">Status Akun Google</th>
                <th className="px-4 py-3.5">Perangkat Terdaftar</th>
                <th className="px-4 py-3.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#3f4850]/30 text-[#bfc7d2]">
              {filteredEmployees.map((emp) => {
                const isITStaff = emp.role.includes('Staf IT') || emp.role.includes('IT Operations');
                return (
                  <tr key={emp.nik} className="hover:bg-[#1a233b]/60 transition-colors">
                    {/* Karyawan / NIK */}
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs border ${
                            isITStaff
                              ? 'bg-[#a882ff]/20 text-[#c0a2ff] border-[#a882ff]/40'
                              : 'bg-[#3198dc]/20 text-[#93ccff] border-[#93ccff]/40'
                          }`}
                        >
                          {emp.avatar}
                        </div>
                        <div>
                          <div className="font-headline font-semibold text-xs text-[#dae2fd]">
                            {emp.name}
                          </div>
                          <div className="font-code text-[10px] text-[#89929b]">
                            NIK: {emp.nik}
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* Email Google Workspace */}
                    <td className="px-4 py-3 font-code text-[11px] text-[#93ccff]">
                      <div className="flex items-center gap-1.5">
                        <span className="material-symbols-outlined text-xs text-[#89929b]">mail</span>
                        <span>{emp.email}</span>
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
                          isITStaff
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
                      {emp.deviceAssetTag || '-'}
                    </td>

                    {/* Aksi */}
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-1.5">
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
                    Domain: @kantor.co.id (Directory API v1)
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
                  <span className="text-[#89929b]">KONEKSI SERVICE ACCOUNT:</span>
                  <span className="text-[#68dba9] font-semibold flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#68dba9]"></span> Terhubung
                  </span>
                </div>
                <div className="flex items-center justify-between text-[11px] font-code">
                  <span className="text-[#89929b]">ORGANIZATIONAL UNIT (OU):</span>
                  <span className="text-[#dae2fd]">/Semua Divisi Kantor</span>
                </div>
                <div className="flex items-center justify-between text-[11px] font-code">
                  <span className="text-[#89929b]">HAK AKSES ADMIN:</span>
                  <span className="text-[#93ccff]">https://www.googleapis.com/auth/admin.directory.user.readonly</span>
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
                <p className="text-[#bfc7d2] leading-relaxed">
                  Fitur ini akan mengimpor seluruh akun karyawan yang terdaftar di Google Admin Console ke dalam database ITSM IT Labs. NIK dan departemen akan disinkronkan otomatis sesuai atribut profil Google Workspace.
                </p>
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
                  <span>{isImporting ? 'Menyinkronkan...' : 'Mulai Tarik Akun Google Admin'}</span>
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
                  placeholder="nama.karyawan@kantor.co.id"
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
    </div>
  );
};
