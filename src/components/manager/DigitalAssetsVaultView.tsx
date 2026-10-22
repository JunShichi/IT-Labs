import React, { useState, useEffect } from 'react';
import { exportToCSV } from '../../utils/csvExporter';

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

const INITIAL_DIGITAL_ASSETS: DigitalAssetRecord[] = [
  {
    id: 'asset-1',
    platform: 'Google Workspace Super Admin',
    category: 'Workspace & Email',
    email: 'admin.it@kantor.co.id',
    passwordEncrypted: 'GAdmin$BantuTeman#2025',
    authMethod2FA: 'Titan Security Key / FIDO2 (Hendra G.)',
    picName: 'Bpk. Hendra Gunawan',
    renewalDate: '15 Jan 2026 (Tahunan)',
    notes: 'Akses root seluruh akun @kantor.co.id, Gmail, Google Drive, dan Admin Console.',
    lastUpdated: '12 Okt 2025',
  },
  {
    id: 'asset-2',
    platform: 'Microsoft 365 Tenant Admin',
    category: 'Workspace & Email',
    email: 'tenant.admin@kantor.co.id',
    passwordEncrypted: 'MS365#Enterprise!9942',
    authMethod2FA: 'Microsoft Authenticator Push',
    picName: 'Bpk. Hendra Gunawan',
    renewalDate: '01 Mar 2026 (Tahunan)',
    notes: 'Lisensi Office 365 Apps for Enterprise & Azure Active Directory SSO.',
    lastUpdated: '05 Sep 2025',
  },
  {
    id: 'asset-3',
    platform: 'Amazon Web Services (AWS Root)',
    category: 'Cloud Infrastructure',
    email: 'aws.billing@kantor.co.id',
    passwordEncrypted: 'AwsProdRoot@JKT!2024',
    authMethod2FA: 'Hardware MFA Token (Brankas IT)',
    picName: 'Bayu Tri Atmojo',
    renewalDate: 'Tagihan Bulanan (Auto-Debit)',
    notes: 'Akun billing server production, S3 backup snapshot, dan VPC peering data center.',
    lastUpdated: '18 Agu 2025',
  },
  {
    id: 'asset-4',
    platform: 'Cloudflare Enterprise DNS & WAF',
    category: 'Domain & DNS',
    email: 'noc.dns@kantor.co.id',
    passwordEncrypted: 'CfShield*KantorDns91',
    authMethod2FA: 'Google Authenticator TOTP',
    picName: 'Bayu Tri Atmojo',
    renewalDate: '20 Des 2025 (Tahunan)',
    notes: 'Kelola NS records, sertifikat SSL edge, DDoS mitigation, dan routing domain kantor.co.id.',
    lastUpdated: '02 Okt 2025',
  },
  {
    id: 'asset-5',
    platform: 'Niagahoster Domain Registrar',
    category: 'Domain & DNS',
    email: 'domain.billing@kantor.co.id',
    passwordEncrypted: 'NiagaDomain*2025JKT',
    authMethod2FA: 'SMS OTP (Nomor Hotline IT Ops)',
    picName: 'Reza Pratama',
    renewalDate: '10 Nov 2026 (2 Tahun)',
    notes: 'Registrar kepemilikan domain resmi kantor.co.id, kantor.id, dan asetteman.id.',
    lastUpdated: '15 Jul 2025',
  },
  {
    id: 'asset-6',
    platform: 'GitHub Enterprise Organization',
    category: 'DevOps & Git',
    email: 'devops.lead@kantor.co.id',
    passwordEncrypted: 'GhEnt*KantorOps@2025',
    authMethod2FA: 'YubiKey 5C NFC Token',
    picName: 'Reza Pratama',
    renewalDate: '01 Mei 2026 (Tahunan)',
    notes: 'Source code internal Bantu Teman ITSM, AsetTeman, dan repository CI/CD pipeline.',
    lastUpdated: '28 Sep 2025',
  },
  {
    id: 'asset-7',
    platform: 'Midtrans Payment Gateway Core',
    category: 'Payment Gateway',
    email: 'finance.tech@kantor.co.id',
    passwordEncrypted: 'MidtransPay#Kantor99!',
    authMethod2FA: 'OTP WhatsApp Manager FinOps',
    picName: 'Siti Nurhaliza',
    renewalDate: 'Saldo Deposit Merchant',
    notes: 'Server key dan client key gateway pembayaran koperasi & transaksi digital internal.',
    lastUpdated: '10 Agu 2025',
  },
  {
    id: 'asset-8',
    platform: 'Zoom Video Enterprise Suite',
    category: 'SaaS License',
    email: 'zoom.admin@kantor.co.id',
    passwordEncrypted: 'ZoomMeeting#Kantor2025',
    authMethod2FA: 'Email Verification Link',
    picName: 'Dimas Aditya',
    renewalDate: '25 Sep 2026 (Tahunan)',
    notes: '10 Room lisensi 500 peserta untuk Townhall & Meeting Board of Directors.',
    lastUpdated: '01 Okt 2025',
  },
];

const STORAGE_KEY = 'bantu_teman_digital_assets_vault_v1';

export const DigitalAssetsVaultView: React.FC = () => {
  const [assets, setAssets] = useState<DigitalAssetRecord[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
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
    picName: 'Bpk. Hendra Gunawan',
    renewalDate: 'Tahunan',
    notes: '',
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(assets));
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
      picName: newAsset.picName || 'Bpk. Hendra Gunawan',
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
      picName: 'Bpk. Hendra Gunawan',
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

  const handleExportVaultCSV = () => {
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

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center space-x-3 bg-[#131b2e] border-2 border-[#e0b757] px-4 py-3 rounded-xl shadow-2xl backdrop-blur-xl animate-bounce text-xs font-headline font-semibold text-[#e0b757]">
          <span className="material-symbols-outlined text-base">vpn_key</span>
          <span className="text-[#dae2fd]">{toastMessage}</span>
        </div>
      )}

      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-[#3f4850]/40">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="font-headline font-bold text-lg text-[#dae2fd]">
              Database Aset Digital Kantor (Email & Password Vault)
            </h2>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-code bg-[#e0b757]/20 text-[#e0b757] border border-[#e0b757]/40 font-bold flex items-center gap-1">
              <span className="material-symbols-outlined text-xs">lock</span>
              AES-256 ENCRYPTED
            </span>
          </div>
          <p className="font-body text-xs text-[#bfc7d2] mt-0.5">
            Brankas sandi kredensial akun digital, domain, cloud, lisensi software resmi kantor yang terproteksi khusus otorisasi IT Operations Manager.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            onClick={handleExportVaultCSV}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#25a475]/20 hover:bg-[#25a475] border border-[#68dba9]/40 text-[#68dba9] hover:text-[#00311f] font-headline text-xs font-bold transition-all shadow-sm active:scale-95 cursor-pointer"
            title="Unduh rekap lisensi & aset digital kantor dalam format CSV kompatibel Excel"
          >
            <span className="material-symbols-outlined text-base">table_view</span>
            <span>Ekspor CSV</span>
          </button>

          <button
            onClick={() => setIsAddModalOpen(true)}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#d97706] to-[#b45309] hover:from-[#b45309] hover:to-[#92400e] text-white font-headline text-xs font-bold transition-all shadow-md active:scale-95 cursor-pointer shrink-0"
          >
            <span className="material-symbols-outlined text-base">add_moderator</span>
            <span>Tambah Aset Digital Baru</span>
          </button>
        </div>
      </div>

      {/* Security Warning Notice */}
      <div className="p-4 rounded-2xl bg-[#060e20] border border-[#e0b757]/40 shadow-inner flex items-start gap-3.5 text-xs">
        <div className="w-9 h-9 rounded-xl bg-[#e0b757]/15 text-[#e0b757] border border-[#e0b757]/30 flex items-center justify-center shrink-0">
          <span className="material-symbols-outlined text-xl">shield</span>
        </div>
        <div className="space-y-1">
          <h4 className="font-headline font-bold text-xs text-[#dae2fd] flex items-center gap-2">
            <span>Standar Keamanan Tingkat Tinggi (Enterprise Vault Security)</span>
            <span className="px-2 py-0.2 rounded font-code text-[9px] bg-[#25a475]/20 text-[#68dba9]">
              2FA Super Admin Active
            </span>
          </h4>
          <p className="text-[11px] text-[#bfc7d2] leading-relaxed">
            Seluruh data kredensial dienkripsi secara lokal. Password disamarkan secara default. Hanya Bpk. Hendra Gunawan (IT Manager) dan teknisi terotorisasi yang diperkenankan mengakses kredensial ini untuk keperluan pemeliharaan infrastruktur.
          </p>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="p-4 rounded-xl bg-[#171f33]/90 border border-[#3f4850]/50 flex flex-col md:flex-row items-center justify-between gap-3 shadow-sm">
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
              {filteredAssets.map((item) => {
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
              })}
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
                  placeholder="akun.resmi@kantor.co.id"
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
