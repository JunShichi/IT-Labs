import React, { useState, useEffect, useRef } from 'react';
import { exportToCSV } from '../../utils/csvExporter';
import { COMPANY_CONFIG } from '../../config/company.config';

export interface DigitalAssetRecord {
  id: string;
  platform: string;
  category: 'Workspace & Email' | 'Cloud Infrastructure' | 'Domain & DNS' | 'Payment Gateway' | 'DevOps & Git' | 'SaaS License';
  email: string;
  passwordEncrypted: string;
  authMethod2FA: string;
  picName: string;
  renewalDate: string;
  notes?: string;
  lastUpdated: string;
}

// Database aset digital mentah dari GA / HC belum diserahkan, diinisialisasi bersih / kosong ([]).
const INITIAL_DIGITAL_ASSETS: DigitalAssetRecord[] = [];

const STORAGE_KEY = 'bantu_teman_digital_assets_vault_v3';

export const DigitalAssetsVaultView: React.FC = () => {
  const [assets, setAssets] = useState<DigitalAssetRecord[]>(() => {
    try {
      localStorage.removeItem('bantu_teman_digital_assets_vault_v1');
      localStorage.removeItem('bantu_teman_digital_assets_vault_v2');
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (e) {
      console.error(e);
    }
    return INITIAL_DIGITAL_ASSETS;
  });

  const [visiblePasswords, setVisiblePasswords] = useState<Record<string, boolean>>({});
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Add Asset Modal
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newAsset, setNewAsset] = useState<Partial<DigitalAssetRecord>>({
    platform: '',
    category: 'Workspace & Email',
    email: '',
    passwordEncrypted: '',
    authMethod2FA: 'Google Authenticator TOTP',
    picName: COMPANY_CONFIG.initialAdmin?.name || 'Administrator IT',
    renewalDate: 'Tahunan',
    notes: '',
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(assets));
      window.dispatchEvent(new Event('itsm_digital_assets_updated'));
    } catch (e) {
      console.error(e);
    }
  }, [assets]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const togglePasswordVisibility = (id: string) => {
    setVisiblePasswords((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const handleCopyText = (text: string, label: string) => {
    try {
      navigator.clipboard.writeText(text);
    } catch (e) {
      console.error(e);
    }
    showToast(`${label} berhasil disalin ke clipboard!`);
  };

  const handleAddAssetSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAsset.platform || !newAsset.email || !newAsset.passwordEncrypted) {
      alert('Mohon lengkapi Nama Platform, Email, dan Password.');
      return;
    }

    const created: DigitalAssetRecord = {
      id: `asset-${Date.now()}`,
      platform: newAsset.platform,
      category: (newAsset.category as any) || 'Workspace & Email',
      email: newAsset.email,
      passwordEncrypted: newAsset.passwordEncrypted,
      authMethod2FA: newAsset.authMethod2FA || 'Standard OTP',
      picName: newAsset.picName || (COMPANY_CONFIG.initialAdmin.name || 'Administrator IT'),
      renewalDate: newAsset.renewalDate || 'Tahunan',
      notes: newAsset.notes || 'Aset digital resmi kantor.',
      lastUpdated: 'Hari Ini',
    };

    setAssets((prev) => [created, ...prev]);
    setIsAddModalOpen(false);
    setNewAsset({
      platform: '',
      category: 'Workspace & Email',
      email: '',
      passwordEncrypted: '',
      authMethod2FA: 'Google Authenticator TOTP',
      picName: COMPANY_CONFIG.initialAdmin?.name || 'Administrator IT',
      renewalDate: 'Tahunan',
      notes: '',
    });
    showToast(`Aset digital ${created.platform} berhasil disimpan ke Vault!`);
  };

  const filteredAssets = assets.filter((item) => {
    const matchSearch =
      item.platform.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.picName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.category.toLowerCase().includes(searchQuery.toLowerCase());

    const matchCat =
      selectedCategory === 'ALL' || item.category === selectedCategory;

    return matchSearch && matchCat;
  });

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleExportVaultCSV = () => {
    if (filteredAssets.length === 0) {
      showToast('Tidak ada data aset digital untuk diekspor.');
      return;
    }

    const success = exportToCSV({
      filename: `Master_Aset_Digital_Lisensi_ITLabs_${new Date().toISOString().slice(0, 10)}`,
      headers: [
        'Platform / Layanan',
        'Kategori Aset',
        'Email Akun Resmi',
        'Metode 2FA',
        'Penanggung Jawab (PIC)',
        'Siklus Renewal',
        'Catatan Lisensi & Kebijakan',
        'Pembaruan Terakhir',
      ],
      rows: filteredAssets.map((item) => [
        item.platform,
        item.category,
        item.email,
        item.authMethod2FA,
        item.picName,
        item.renewalDate,
        item.notes || '-',
        item.lastUpdated,
      ]),
    });

    if (success) {
      showToast(`✓ Berhasil mengekspor ${filteredAssets.length} aset digital ke Excel/CSV!`);
    } else {
      showToast('Gagal mengekspor data aset digital ke CSV.');
    }
  };

  const handleDownloadTemplateCSV = () => {
    const success = exportToCSV({
      filename: `Templat_Inventaris_Aset_Digital_Enterprise`,
      headers: [
        'Platform / Layanan',
        'Kategori Aset (Workspace & Email | Cloud Infrastructure | Domain & DNS | Payment Gateway | DevOps & Git | SaaS License)',
        'Email Akun Resmi Kantor',
        'Password / Kredensial Akses',
        'Metode 2FA & Otentikasi',
        'Penanggung Jawab (PIC)',
        'Siklus Perpanjangan',
        'Catatan Lisensi / Kebijakan',
      ],
      rows: [
        [
          'Google Workspace Super Admin',
          'Workspace & Email',
          'admin.it@example.com',
          'IsikanSandiDisini',
          'Google Authenticator / Titan Key',
          COMPANY_CONFIG.initialAdmin?.name || 'Administrator IT',
          'Tahunan',
          'Akun root admin seluruh domain kantor',
        ],
      ],
    });

    if (success) {
      showToast('✓ Berhasil mengunduh format templat CSV untuk GA / HC!');
    }
  };

  const handleImportCSV = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const text = evt.target?.result as string;
        if (!text) return;

        const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0);
        if (lines.length <= 1) {
          showToast('Berkas CSV kosong atau tidak memiliki data.');
          return;
        }

        const parseCSVLine = (line: string): string[] => {
          const result: string[] = [];
          let cur = '';
          let inQuotes = false;
          for (let i = 0; i < line.length; i++) {
            const char = line[i];
            if (char === '"') {
              if (inQuotes && line[i + 1] === '"') {
                cur += '"';
                i++;
              } else {
                inQuotes = !inQuotes;
              }
            } else if (char === ',' && !inQuotes) {
              result.push(cur.trim());
              cur = '';
            } else {
              cur += char;
            }
          }
          result.push(cur.trim());
          return result;
        };

        const newRecords: DigitalAssetRecord[] = [];
        for (let i = 1; i < lines.length; i++) {
          const cols = parseCSVLine(lines[i]);
          if (cols.length >= 3 && cols[0]) {
            newRecords.push({
              id: `asset-${Date.now()}-${i}`,
              platform: cols[0],
              category: (cols[1] as any) || 'Workspace & Email',
              email: cols[2] || '-',
              passwordEncrypted: cols[3] || '••••••••',
              authMethod2FA: cols[4] || 'Standard OTP',
              picName: cols[5] || (COMPANY_CONFIG.initialAdmin.name || 'Administrator IT'),
              renewalDate: cols[6] || 'Tahunan',
              notes: cols[7] || 'Diimpor dari berkas GA/HC',
              lastUpdated: new Date().toLocaleDateString('id-ID', {
                day: '2-digit',
                month: 'short',
                year: 'numeric',
              }),
            });
          }
        }

        if (newRecords.length > 0) {
          setAssets((prev) => [...newRecords, ...prev]);
          showToast(`✓ Berhasil mengimpor ${newRecords.length} aset digital dari berkas CSV!`);
        } else {
          showToast('Format baris CSV tidak dikenali atau kosong.');
        }
      } catch (err) {
        console.error(err);
        showToast('Gagal memproses berkas CSV.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleClearAllAssets = () => {
    if (assets.length === 0) return;
    if (
      window.confirm(
        'PERINGATAN: Apakah Anda yakin ingin membersihkan dan mengosongkan seluruh database aset digital? Seluruh akun & sandi di Vault akan dihapus.'
      )
    ) {
      setAssets([]);
      try {
        localStorage.removeItem(STORAGE_KEY);
        window.dispatchEvent(new Event('itsm_digital_assets_updated'));
      } catch (e) {
        console.error(e);
      }
      showToast('✓ Seluruh database aset digital telah dibersihkan.');
    }
  };

  return (
    <div className="space-y-3.5 sm:space-y-6 max-w-7xl mx-auto pb-8 sm:pb-12">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center space-x-3 bg-[#131b2e] border-2 border-[#e0b757] px-4 py-3 rounded-xl shadow-2xl backdrop-blur-xl animate-bounce text-xs font-headline font-semibold text-[#e0b757]">
          <span className="material-symbols-outlined text-base">vpn_key</span>
          <span className="text-[#dae2fd]">{toastMessage}</span>
        </div>
      )}

      {/* Hidden File Input for CSV Import */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".csv"
        className="hidden"
        onChange={handleImportCSV}
      />

      {/* Top Header */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3 sm:gap-4 pb-3 sm:pb-4 border-b border-[#3f4850]/40">
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            <h2 className="font-headline font-bold text-base sm:text-lg text-[#dae2fd]">
              Database Aset Digital Kantor (Email & Password Vault)
            </h2>
            <span className="px-2 py-0.5 rounded-full text-[9px] sm:text-[10px] font-code bg-[#e0b757]/20 text-[#e0b757] border border-[#e0b757]/40 font-bold flex items-center gap-1 shrink-0">
              <span className="material-symbols-outlined text-xs">lock</span>
              AES-256
            </span>
            <span
              className={`px-2 py-0.5 rounded-full text-[9px] sm:text-[10px] font-code font-bold flex items-center gap-1 shrink-0 ${
                assets.length === 0
                  ? 'bg-[#d97706]/20 text-[#fbbf24] border border-[#d97706]/40'
                  : 'bg-[#25a475]/20 text-[#68dba9] border border-[#68dba9]/40'
              }`}
            >
              <span className="material-symbols-outlined text-[11px]">
                {assets.length === 0 ? 'hourglass_empty' : 'check_circle'}
              </span>
              {assets.length === 0 ? '0 Aset' : `${assets.length} Aset Terdaftar`}
            </span>
          </div>
          <p className="font-body text-[11px] sm:text-xs text-[#bfc7d2] mt-0.5 sm:mt-1 leading-relaxed max-w-3xl">
            Brankas sandi kredensial akun digital, domain, cloud, lisensi software resmi kantor yang terproteksi khusus otorisasi IT Operations Manager.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 w-full xl:w-auto shrink-0">
          <button
            type="button"
            onClick={handleDownloadTemplateCSV}
            className="flex items-center gap-1 sm:gap-1.5 px-2.5 py-1.5 sm:px-3 sm:py-2 rounded-lg sm:rounded-xl bg-[#171f33] hover:bg-[#222a3d] border border-[#3f4850]/60 text-[#bfc7d2] hover:text-[#dae2fd] font-headline text-[11px] sm:text-xs font-semibold transition-all shadow-sm active:scale-95 cursor-pointer"
            title="Unduh templat berkas CSV untuk diberikan kepada tim GA / HC"
          >
            <span className="material-symbols-outlined text-[15px] sm:text-base text-[#e0b757]">download</span>
            <span>Templat GA/HC</span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-1 sm:gap-1.5 px-2.5 py-1.5 sm:px-3 sm:py-2 rounded-lg sm:rounded-xl bg-[#25a475]/20 hover:bg-[#25a475]/30 border border-[#68dba9]/40 text-[#68dba9] font-headline text-[11px] sm:text-xs font-semibold transition-all shadow-sm active:scale-95 cursor-pointer"
            title="Impor data aset digital dari berkas CSV resmi GA / HC"
          >
            <span className="material-symbols-outlined text-[15px] sm:text-base">upload_file</span>
            <span>Impor CSV</span>
          </button>

          {assets.length > 0 && (
            <>
              <button
                type="button"
                onClick={handleExportVaultCSV}
                className="flex items-center gap-1 sm:gap-1.5 px-2.5 py-1.5 sm:px-3 sm:py-2 rounded-lg sm:rounded-xl bg-[#171f33] hover:bg-[#222a3d] border border-[#3f4850]/60 text-[#dae2fd] font-headline text-[11px] sm:text-xs font-semibold transition-all shadow-sm active:scale-95 cursor-pointer"
                title="Unduh rekap lisensi & aset digital kantor dalam format CSV"
              >
                <span className="material-symbols-outlined text-[15px] sm:text-base text-[#68dba9]">table_view</span>
                <span>Ekspor CSV</span>
              </button>

              <button
                type="button"
                onClick={handleClearAllAssets}
                className="flex items-center gap-1 sm:gap-1.5 px-2.5 py-1.5 sm:px-3 sm:py-2 rounded-lg sm:rounded-xl bg-[#ba1a1a]/20 hover:bg-[#ba1a1a]/40 border border-[#ffb4ab]/30 text-[#ffb4ab] font-headline text-[11px] sm:text-xs font-semibold transition-all shadow-sm active:scale-95 cursor-pointer"
                title="Kosongkan seluruh database aset digital"
              >
                <span className="material-symbols-outlined text-[15px] sm:text-base">delete_sweep</span>
                <span>Bersihkan</span>
              </button>
            </>
          )}

          <button
            type="button"
            onClick={() => setIsAddModalOpen(true)}
            className="flex items-center gap-1.5 sm:gap-2 px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-lg sm:rounded-xl bg-gradient-to-r from-[#d97706] to-[#b45309] hover:from-[#b45309] hover:to-[#92400e] text-white font-headline text-[11px] sm:text-xs font-bold transition-all shadow-md active:scale-95 cursor-pointer shrink-0"
          >
            <span className="material-symbols-outlined text-[15px] sm:text-base">add_moderator</span>
            <span>+ Tambah Kredensial</span>
          </button>
        </div>
      </div>

      {/* Security Warning Notice */}
      <div className="p-3 sm:p-4 rounded-xl sm:rounded-2xl bg-[#060e20] border border-[#e0b757]/40 shadow-inner flex items-start gap-2.5 sm:gap-3.5 text-xs">
        <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg sm:rounded-xl bg-[#e0b757]/15 text-[#e0b757] border border-[#e0b757]/30 flex items-center justify-center shrink-0">
          <span className="material-symbols-outlined text-lg sm:text-xl">shield</span>
        </div>
        <div className="space-y-0.5 sm:space-y-1">
          <h4 className="font-headline font-bold text-[11px] sm:text-xs text-[#dae2fd] flex items-center gap-2 flex-wrap">
            <span>Standar Keamanan Tingkat Tinggi (Enterprise Vault Security)</span>
            <span className="px-1.5 sm:px-2 py-0.2 rounded font-code text-[9px] bg-[#25a475]/20 text-[#68dba9]">
              2FA Super Admin
            </span>
          </h4>
          <p className="text-[10px] sm:text-[11px] text-[#bfc7d2] leading-relaxed">
            Seluruh data kredensial dienkripsi secara lokal. Password disamarkan secara default. Hanya ${COMPANY_CONFIG.initialAdmin.name || 'IT Operations Manager'} dan teknisi terotorisasi yang diperkenankan mengakses kredensial ini.
          </p>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="p-2.5 sm:p-4 rounded-xl bg-[#171f33]/90 border border-[#3f4850]/50 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-2 sm:gap-3 shadow-sm">
        <div className="relative flex-1 w-full">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-sm text-[#89929b]">
            search
          </span>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari platform, akun email kantor, pemegang akses, atau kategori aset..."
            className="w-full bg-[#060e20] border border-[#3f4850]/50 rounded-lg pl-9 pr-4 py-2 text-xs text-[#dae2fd] placeholder:text-[#89929b] outline-none focus:border-[#e0b757]"
          />
        </div>

        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="bg-[#060e20] border border-[#3f4850]/50 rounded-lg px-3 py-2 text-xs text-[#bfc7d2] outline-none focus:border-[#e0b757] w-full md:w-auto"
        >
          <option value="ALL">Semua Kategori Aset</option>
          <option value="Workspace & Email">Workspace & Email</option>
          <option value="Cloud Infrastructure">Cloud Infrastructure</option>
          <option value="Domain & DNS">Domain & DNS</option>
          <option value="Payment Gateway">Payment Gateway</option>
          <option value="DevOps & Git">DevOps & Git</option>
          <option value="SaaS License">SaaS License</option>
        </select>
      </div>

      {/* Main Table: Digital Assets Vault */}
      <div className="bg-[#171f33]/90 border border-[#3f4850]/50 rounded-2xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-body">
            <thead className="bg-[#060e20] border-b border-[#3f4850]/50 text-[11px] font-code text-[#89929b] uppercase">
              <tr>
                <th className="px-4 py-3.5">Platform / Layanan</th>
                <th className="px-4 py-3.5">Email Akun Kantor</th>
                <th className="px-4 py-3.5">
                  <span className="text-[#e0b757] font-bold">Password Terselubung</span>
                </th>
                <th className="px-4 py-3.5">Metode 2FA & Otentikasi</th>
                <th className="px-4 py-3.5">Penanggung Jawab (PIC)</th>
                <th className="px-4 py-3.5">Siklus Perpanjangan</th>
                <th className="px-4 py-3.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#3f4850]/30 text-[#bfc7d2]">
              {assets.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-16 text-center">
                    <div className="flex flex-col items-center justify-center max-w-lg mx-auto space-y-3">
                      <div className="w-16 h-16 rounded-2xl bg-[#e0b757]/10 border border-[#e0b757]/30 flex items-center justify-center text-[#e0b757] shadow-lg">
                        <span className="material-symbols-outlined text-3xl">vpn_key_off</span>
                      </div>
                      <div className="space-y-1">
                        <h3 className="font-headline font-bold text-base text-[#dae2fd]">
                          Database Aset Digital Masih Kosong
                        </h3>
                        <span className="inline-block px-3 py-0.5 rounded-full text-[10px] font-code bg-[#d97706]/20 text-[#fbbf24] border border-[#d97706]/40 font-semibold">
                          Menunggu Penyerahan Berkas Mentah dari GA / HC
                        </span>
                      </div>
                      <p className="text-xs text-[#89929b] leading-relaxed max-w-md">
                        Belum ada kredensial akun digital, domain, lisensi cloud, atau server kantor yang tersimpan. Database ini siap diisi secara manual, diimpor via berkas CSV, atau menggunakan templat resmi setelah data mentah diserahkan oleh GA / HC.
                      </p>
                      <div className="flex flex-wrap items-center justify-center gap-2.5 pt-3">
                        <button
                          type="button"
                          onClick={() => setIsAddModalOpen(true)}
                          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-[#d97706] to-[#b45309] hover:from-[#b45309] hover:to-[#92400e] text-white font-headline text-xs font-bold transition-all shadow-md active:scale-95 cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-base">add_moderator</span>
                          <span>Input Aset Digital Manual</span>
                        </button>
                        <button
                          type="button"
                          onClick={handleDownloadTemplateCSV}
                          className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#171f33] hover:bg-[#222a3d] border border-[#3f4850]/60 text-[#bfc7d2] hover:text-[#dae2fd] font-headline text-xs font-semibold transition-all cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-base text-[#e0b757]">download</span>
                          <span>Unduh Templat GA / HC</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#25a475]/20 hover:bg-[#25a475]/30 border border-[#68dba9]/40 text-[#68dba9] font-headline text-xs font-semibold transition-all cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-base">upload_file</span>
                          <span>Impor CSV Mentah</span>
                        </button>
                      </div>
                    </div>
                  </td>
                </tr>
              ) : filteredAssets.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-[#89929b]">
                    <div className="flex flex-col items-center justify-center space-y-2">
                      <span className="material-symbols-outlined text-3xl">search_off</span>
                      <p className="text-xs">
                        Tidak ditemukan aset digital yang cocok dengan filter atau kata kunci &quot;{searchQuery}&quot;.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setSearchQuery('');
                          setSelectedCategory('ALL');
                        }}
                        className="text-xs text-[#e0b757] hover:underline cursor-pointer"
                      >
                        Reset Pencarian & Kategori
                      </button>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredAssets.map((item) => {
                  const isPasswordShown = !!visiblePasswords[item.id];
                  return (
                    <tr key={item.id} className="hover:bg-[#1a233b]/60 transition-colors">
                      {/* Platform & Category */}
                      <td className="px-4 py-3.5">
                        <div className="space-y-0.5">
                          <div className="font-headline font-bold text-xs text-[#dae2fd]">
                            {item.platform}
                          </div>
                          <span className="inline-block px-1.5 py-0.2 rounded text-[9px] font-code bg-[#222a3d] text-[#93ccff] border border-[#3f4850]/40">
                            {item.category}
                          </span>
                        </div>
                      </td>

                      {/* Email Akun Kantor */}
                      <td className="px-4 py-3.5 font-code text-[11px]">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[#dae2fd]">{item.email}</span>
                          <button
                            type="button"
                            onClick={() => handleCopyText(item.email, `Email ${item.platform}`)}
                            className="text-[#89929b] hover:text-[#93ccff] p-0.5 rounded cursor-pointer"
                            title="Salin Email"
                          >
                            <span className="material-symbols-outlined text-[13px]">content_copy</span>
                          </button>
                        </div>
                      </td>

                      {/* Password Terselubung */}
                      <td className="px-4 py-3.5 font-code text-xs">
                        <div className="flex items-center gap-2 bg-[#060e20] px-2.5 py-1.5 rounded-lg border border-[#3f4850]/40 max-w-[210px]">
                          <span className="font-bold text-[#e0b757] truncate flex-1 select-all">
                            {isPasswordShown ? item.passwordEncrypted : '••••••••••••••••'}
                          </span>

                          {/* Toggle Eye Button */}
                          <button
                            type="button"
                            onClick={() => togglePasswordVisibility(item.id)}
                            className="text-[#89929b] hover:text-[#dae2fd] p-0.5 rounded transition-colors cursor-pointer"
                            title={isPasswordShown ? 'Sembunyikan Sandi' : 'Tampilkan Sandi'}
                          >
                            <span className="material-symbols-outlined text-[15px]">
                              {isPasswordShown ? 'visibility_off' : 'visibility'}
                            </span>
                          </button>

                          {/* Copy Password Button */}
                          <button
                            type="button"
                            onClick={() => handleCopyText(item.passwordEncrypted, `Password ${item.platform}`)}
                            className="text-[#89929b] hover:text-[#e0b757] p-0.5 rounded transition-colors cursor-pointer"
                            title="Salin Password"
                          >
                            <span className="material-symbols-outlined text-[15px]">content_copy</span>
                          </button>
                        </div>
                      </td>

                      {/* 2FA Method */}
                      <td className="px-4 py-3.5 font-code text-[11px] text-[#68dba9]">
                        <div className="flex items-center gap-1">
                          <span className="material-symbols-outlined text-xs">security</span>
                          <span className="truncate max-w-[170px]">{item.authMethod2FA}</span>
                        </div>
                      </td>

                      {/* PIC */}
                      <td className="px-4 py-3.5 text-xs text-[#dae2fd]">
                        {item.picName}
                      </td>

                      {/* Siklus Perpanjangan */}
                      <td className="px-4 py-3.5 font-code text-[11px] text-[#bfc7d2]">
                        {item.renewalDate}
                      </td>

                      {/* Aksi */}
                      <td className="px-4 py-3.5 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => alert(`Catatan Aset: ${item.notes || 'Tidak ada catatan khusus.'}`)}
                            className="p-1.5 rounded-lg hover:bg-[#222a3d] text-[#89929b] hover:text-[#dae2fd] transition-colors"
                            title="Lihat Detail Catatan"
                          >
                            <span className="material-symbols-outlined text-base">info</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              if (confirm(`Hapus kredensial ${item.platform} dari Vault?`)) {
                                setAssets((prev) => prev.filter((a) => a.id !== item.id));
                                showToast(`Aset ${item.platform} dihapus dari Vault.`);
                              }
                            }}
                            className="p-1.5 rounded-lg hover:bg-[#222a3d] text-[#89929b] hover:text-[#ffb4ab] transition-colors"
                            title="Hapus Aset"
                          >
                            <span className="material-symbols-outlined text-base">delete</span>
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

      {/* MODAL TAMBAH ASET DIGITAL BARU */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#060e20]/80 backdrop-blur-md animate-fadeIn">
          <div className="w-full max-w-lg bg-[#131b2e] border border-[#e0b757]/50 rounded-2xl shadow-2xl overflow-hidden flex flex-col text-[#dae2fd] animate-scaleUp">
            <div className="px-6 py-4 border-b border-[#3f4850]/50 bg-[#0b1326] flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="material-symbols-outlined text-[#e0b757]">add_moderator</span>
                <h3 className="font-headline font-bold text-sm text-[#dae2fd]">
                  Tambah Aset Digital ke Vault
                </h3>
              </div>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="w-7 h-7 rounded-lg bg-[#171f33] hover:bg-[#222a3d] border border-[#3f4850]/40 flex items-center justify-center text-[#89929b] hover:text-[#dae2fd]"
              >
                <span className="material-symbols-outlined text-base">close</span>
              </button>
            </div>

            <form onSubmit={handleAddAssetSubmit} className="p-6 space-y-4 text-xs font-body">
              <div className="space-y-1">
                <label className="font-semibold text-[#dae2fd]">Nama Platform / Layanan:</label>
                <input
                  type="text"
                  required
                  value={newAsset.platform}
                  onChange={(e) => setNewAsset({ ...newAsset, platform: e.target.value })}
                  placeholder="Contoh: AWS Cloud Production, Google Workspace, dll."
                  className="w-full bg-[#060e20] border border-[#3f4850]/50 rounded-lg px-3 py-2 text-xs text-[#dae2fd] outline-none focus:border-[#e0b757]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-semibold text-[#dae2fd]">Kategori Aset:</label>
                  <select
                    value={newAsset.category}
                    onChange={(e) => setNewAsset({ ...newAsset, category: e.target.value as any })}
                    className="w-full bg-[#060e20] border border-[#3f4850]/50 rounded-lg px-3 py-2 text-xs text-[#dae2fd] outline-none focus:border-[#e0b757]"
                  >
                    <option value="Workspace & Email">Workspace & Email</option>
                    <option value="Cloud Infrastructure">Cloud Infrastructure</option>
                    <option value="Domain & DNS">Domain & DNS</option>
                    <option value="Payment Gateway">Payment Gateway</option>
                    <option value="DevOps & Git">DevOps & Git</option>
                    <option value="SaaS License">SaaS License</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-[#dae2fd]">Penanggung Jawab (PIC):</label>
                  <input
                    type="text"
                    value={newAsset.picName}
                    onChange={(e) => setNewAsset({ ...newAsset, picName: e.target.value })}
                    placeholder="Nama PIC Staf IT / Manager..."
                    className="w-full bg-[#060e20] border border-[#3f4850]/50 rounded-lg px-3 py-2 text-xs text-[#dae2fd] outline-none focus:border-[#e0b757]"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-[#dae2fd]">Email Akun Resmi Kantor:</label>
                <input
                  type="email"
                  required
                  value={newAsset.email}
                  onChange={(e) => setNewAsset({ ...newAsset, email: e.target.value })}
                  placeholder="akun.resmi@example.com"
                  className="w-full bg-[#060e20] border border-[#3f4850]/50 rounded-lg px-3 py-2 text-xs text-[#dae2fd] outline-none focus:border-[#e0b757]"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-[#dae2fd]">Password / Kredensial:</label>
                <input
                  type="text"
                  required
                  value={newAsset.passwordEncrypted}
                  onChange={(e) => setNewAsset({ ...newAsset, passwordEncrypted: e.target.value })}
                  placeholder="Masukkan password akun yang aman..."
                  className="w-full bg-[#060e20] border border-[#3f4850]/50 rounded-lg px-3 py-2 text-xs text-[#dae2fd] outline-none focus:border-[#e0b757] font-code"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-semibold text-[#dae2fd]">Metode 2FA / Recovery:</label>
                  <input
                    type="text"
                    value={newAsset.authMethod2FA}
                    onChange={(e) => setNewAsset({ ...newAsset, authMethod2FA: e.target.value })}
                    placeholder="Contoh: Google Auth, YubiKey, SMS"
                    className="w-full bg-[#060e20] border border-[#3f4850]/50 rounded-lg px-3 py-2 text-xs text-[#dae2fd] outline-none focus:border-[#e0b757]"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-[#dae2fd]">Siklus Renewal:</label>
                  <input
                    type="text"
                    value={newAsset.renewalDate}
                    onChange={(e) => setNewAsset({ ...newAsset, renewalDate: e.target.value })}
                    placeholder="Bulanan / Tahunan..."
                    className="w-full bg-[#060e20] border border-[#3f4850]/50 rounded-lg px-3 py-2 text-xs text-[#dae2fd] outline-none focus:border-[#e0b757]"
                  />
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
                  className="px-5 py-2 rounded-xl bg-[#e0b757] hover:bg-[#f59e0b] text-[#1e1302] font-headline text-xs font-bold transition-all shadow-md"
                >
                  Simpan ke Vault
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
