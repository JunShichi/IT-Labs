/**
 * fileImporter.ts
 * Utilitas impor dan parsing berkas lokal (.CSV dan .JSON) untuk data master ITSM IT Labs.
 * Dilengkapi parser CSV RFC-4180 kompatibel dengan Excel, Google Sheets, dan UTF-8 BOM.
 */

import { EmployeeRecord } from '../components/manager/EmployeeDatabaseView';
import { OfficeAssetRecord } from '../components/manager/OfficeInventoryDatabaseView';
import { COMPANY_CONFIG } from '../config/company.config';

/**
 * Mem-parse teks CSV menjadi baris dan kolom dengan penanganan tanda petik (quotes) dan karakter khusus.
 * Otomatis mendeteksi pemisah koma (,) atau titik-koma (;) yang sering dihasilkan oleh Excel regional Indonesia.
 */
export function parseCSVToMatrix(rawText: string): string[][] {
  // Bersihkan UTF-8 BOM jika ada
  const text = rawText.charCodeAt(0) === 0xfeff ? rawText.slice(1) : rawText;

  // Deteksi otomatis delimiter: koma atau titik-koma
  const firstLine = text.split(/\r\n|\n|\r/)[0] || '';
  const commaCount = (firstLine.match(/,/g) || []).length;
  const semiCount = (firstLine.match(/;/g) || []).length;
  const delimiter = semiCount > commaCount ? ';' : ',';

  const rows: string[][] = [];
  let currentRow: string[] = [];
  let currentCell = '';
  let insideQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    const nextChar = text[i + 1];

    if (char === '"') {
      if (insideQuotes && nextChar === '"') {
        // Escaped quote: "" -> "
        currentCell += '"';
        i++; // lewati karakter kedua
      } else {
        // Toggle quote state
        insideQuotes = !insideQuotes;
      }
    } else if (char === delimiter && !insideQuotes) {
      currentRow.push(currentCell.trim());
      currentCell = '';
    } else if ((char === '\r' || char === '\n') && !insideQuotes) {
      if (char === '\r' && nextChar === '\n') {
        i++; // lewati \n pada Windows CRLF
      }
      currentRow.push(currentCell.trim());
      if (currentRow.some((cell) => cell.length > 0)) {
        rows.push(currentRow);
      }
      currentRow = [];
      currentCell = '';
    } else {
      currentCell += char;
    }
  }

  // Push sel terakhir jika ada
  if (currentCell.length > 0 || currentRow.length > 0) {
    currentRow.push(currentCell.trim());
    if (currentRow.some((cell) => cell.length > 0)) {
      rows.push(currentRow);
    }
  }

  return rows;
}

/**
 * Helper menghasilkan inisial avatar dari nama karyawan
 */
function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return name.slice(0, 2).toUpperCase() || 'EM';
}

/**
 * Mem-parse berkas CSV/JSON karyawan menjadi EmployeeRecord[].
 * Sepenuhnya mendukung format unduhan resmi Google Admin Console (users.csv).
 */
export function parseEmployeesFromContent(
  content: string,
  filename: string
): { success: boolean; data: EmployeeRecord[]; message: string } {
  try {
    if (filename.toLowerCase().endsWith('.json')) {
      const parsed = JSON.parse(content);
      const list = Array.isArray(parsed) ? parsed : parsed.employees || [];
      if (!Array.isArray(list) || list.length === 0) {
        return { success: false, data: [], message: 'Format JSON tidak valid atau tidak berisi array karyawan.' };
      }

      const validEmployees: EmployeeRecord[] = list.map((item, idx) => {
        let name = String(item.name || 'Karyawan Tanpa Nama');
        const domain = COMPANY_CONFIG.domains.primaryDomain || 'example.com';
        const email = String(item.email || `karyawan_${idx}@${domain}`).toLowerCase();
        const nameLower = name.toLowerCase();

        let role = 'Karyawan';
        const adminEmail = (COMPANY_CONFIG.initialAdmin.email || '').toLowerCase();
        const adminName = (COMPANY_CONFIG.initialAdmin.name || '').toLowerCase();
        if (
          nameLower.includes('direktur') ||
          nameLower.includes('director') ||
          email.includes('director') ||
          email.includes('direktur')
        ) {
          role = 'Direktur';
        } else if (
          (adminEmail && email === adminEmail) ||
          (adminName && nameLower.includes(adminName)) ||
          nameLower.includes('it manager') ||
          nameLower.includes('manager it') ||
          nameLower.includes('manajer it') ||
          email.includes('admin.it') ||
          email.includes('itmanager')
        ) {
          role = 'IT Manager';
        } else if (
          nameLower.includes('supervisor') ||
          email.includes('humancapital') ||
          email.includes('human.capital') ||
          nameLower.includes('hc supervisor')
        ) {
          role = 'Human Capital Supervisor';
        } else if (nameLower.includes('it staff') || nameLower.includes('teknisi') || email.includes('support.it')) {
          role = 'IT Staff';
        } else if (nameLower.includes('hc staff') || email.includes('hc.staff')) {
          role = 'HC Staff';
        } else if (
          nameLower.includes('ga staff') ||
          email.includes('generalaffair') ||
          email.includes('general.affair') ||
          nameLower.includes('general affairs staff')
        ) {
          role = 'General Affairs Staff';
        } else {
          role = 'Karyawan';
        }

        return {
          nik: String(item.nik || `NIK-${1000 + idx}`),
          name,
          email,
          division: String(item.division || COMPANY_CONFIG.brand.organizationName || 'Divisi Operasional'),
          role,
          googleStatus: item.googleStatus === 'SUSPENDED' ? 'SUSPENDED' : item.googleStatus === '2FA_ENFORCED' ? '2FA_ENFORCED' : 'ACTIVE',
          deviceAssetTag: item.deviceAssetTag || undefined,
          avatar: item.avatar || getInitials(name),
          joinDate: item.joinDate || new Date().toISOString().slice(0, 10),
        };
      });

      return {
        success: true,
        data: validEmployees,
        message: `Berhasil memproses ${validEmployees.length} data karyawan dari berkas JSON.`,
      };
    }

    // Default: CSV Parser
    const matrix = parseCSVToMatrix(content);
    if (matrix.length < 2) {
      return { success: false, data: [], message: 'Berkas CSV kosong atau tidak memiliki baris data.' };
    }

    const headers = matrix[0].map((h) => h.toLowerCase());
    const findIndex = (patterns: string[]) => headers.findIndex((h) => patterns.some((p) => h.includes(p)));

    // Pencocokan kolom (mendukung format Google Admin Console dan ITSM)
    const nikIdx = findIndex(['nik', 'employee id', 'id karyawan', 'nomor induk']);
    const singleNameIdx = findIndex(['nama lengkap', 'nama karyawan', 'name', 'nama']);
    const firstNameIdx = findIndex(['first name', 'nama depan']);
    const lastNameIdx = findIndex(['last name', 'nama belakang']);
    const emailIdx = findIndex(['email address', 'alamat email', 'email', 'mail', 'surel']);
    const divIdx = findIndex(['org unit', 'unit organisasi', 'jalur unit', 'divisi', 'unit', 'dept', 'departemen']);
    const roleIdx = findIndex(['peran', 'role', 'jabatan', 'title']);
    const statusIdx = findIndex(['status', 'google']);
    const deviceIdx = findIndex(['tag', 'perangkat', 'asset', 'device']);
    const joinDateIdx = findIndex(['tanggal', 'join', 'date', 'masuk']);

    const results: EmployeeRecord[] = [];

    for (let i = 1; i < matrix.length; i++) {
      const row = matrix[i];
      if (!row || row.length === 0 || row.every((c) => !c)) continue;

      let name = '';
      if (firstNameIdx !== -1 && row[firstNameIdx]) {
        const first = row[firstNameIdx].trim();
        const last = lastNameIdx !== -1 && row[lastNameIdx] ? row[lastNameIdx].trim() : '';
        name = `${first} ${last}`.trim();
      } else if (singleNameIdx !== -1 && row[singleNameIdx]) {
        name = row[singleNameIdx].trim();
      } else {
        name = `Karyawan ${i}`;
      }

      const domain = COMPANY_CONFIG.domains.primaryDomain || 'example.com';
      const email = emailIdx !== -1 && row[emailIdx] ? row[emailIdx].trim().toLowerCase() : `user_${i}@${domain}`;

      let division = COMPANY_CONFIG.brand.organizationName || 'Divisi Operasional';
      if (divIdx !== -1 && row[divIdx]) {
        const rawDiv = row[divIdx].replace(/^\//, '').trim();
        if (rawDiv) {
          division = rawDiv;
        }
      }

      let role = 'Karyawan';
      const nameLower = name.toLowerCase();
      const emailLower = email.toLowerCase();
      const adminEmail = (COMPANY_CONFIG.initialAdmin.email || '').toLowerCase();
      const adminName = (COMPANY_CONFIG.initialAdmin.name || '').toLowerCase();
      if (
        nameLower.includes('direktur') ||
        nameLower.includes('director') ||
        emailLower.includes('director') ||
        emailLower.includes('direktur')
      ) {
        role = 'Direktur';
      } else if (
        (adminEmail && emailLower === adminEmail) ||
        (adminName && nameLower.includes(adminName)) ||
        nameLower.includes('it manager') ||
        nameLower.includes('manager it') ||
        nameLower.includes('manajer it') ||
        emailLower.includes('admin.it') ||
        emailLower.includes('itmanager')
      ) {
        role = 'IT Manager';
      } else if (
        nameLower.includes('supervisor') ||
        emailLower.includes('humancapital') ||
        emailLower.includes('human.capital') ||
        nameLower.includes('hc supervisor')
      ) {
        role = 'Human Capital Supervisor';
      } else if (nameLower.includes('it staff') || nameLower.includes('teknisi') || emailLower.includes('support.it')) {
        role = 'IT Staff';
      } else if (nameLower.includes('hc staff') || emailLower.includes('hc.staff')) {
        role = 'HC Staff';
      } else if (
        nameLower.includes('ga staff') ||
        emailLower.includes('generalaffair') ||
        emailLower.includes('general.affair') ||
        nameLower.includes('general affairs staff')
      ) {
        role = 'General Affairs Staff';
      } else {
        role = 'Karyawan';
      }

      let googleStatus: EmployeeRecord['googleStatus'] = 'ACTIVE';
      if (statusIdx !== -1 && row[statusIdx]) {
        const rawStatus = row[statusIdx].toLowerCase();
        if (rawStatus.includes('ditangguhkan') || rawStatus.includes('suspend')) {
          googleStatus = 'SUSPENDED';
        } else if (rawStatus.includes('2fa') || rawStatus.includes('enforced')) {
          googleStatus = '2FA_ENFORCED';
        }
      }

      const deviceAssetTag = deviceIdx !== -1 && row[deviceIdx] && row[deviceIdx] !== '-' ? row[deviceIdx] : undefined;
      const joinDate = joinDateIdx !== -1 && row[joinDateIdx] ? row[joinDateIdx] : new Date().toISOString().slice(0, 10);

      const nik = nikIdx !== -1 && row[nikIdx]
        ? row[nikIdx]
        : `EMP-${String(100 + i).padStart(4, '0')}`;

      results.push({
        nik,
        name,
        email,
        division,
        role,
        googleStatus,
        deviceAssetTag,
        avatar: getInitials(name),
        joinDate,
      });
    }

    if (results.length === 0) {
      return { success: false, data: [], message: 'Tidak ada baris data karyawan yang berhasil dibaca dari CSV.' };
    }

    return {
      success: true,
      data: results,
      message: `Berhasil mengekstrak ${results.length} data karyawan dari berkas CSV.`,
    };
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : String(err);
    return { success: false, data: [], message: `Terjadi kesalahan saat memproses berkas: ${errorMsg}` };
  }
}

/**
 * Mem-parse berkas CSV/JSON inventaris aset menjadi OfficeAssetRecord[]
 */
export function parseOfficeAssetsFromContent(
  content: string,
  filename: string
): { success: boolean; data: OfficeAssetRecord[]; message: string } {
  try {
    if (filename.toLowerCase().endsWith('.json')) {
      const parsed = JSON.parse(content);
      const list = Array.isArray(parsed) ? parsed : parsed.assets || [];
      if (!Array.isArray(list) || list.length === 0) {
        return { success: false, data: [], message: 'Format JSON tidak valid atau tidak berisi array aset.' };
      }

      const validAssets: OfficeAssetRecord[] = list.map((item, idx) => ({
        tagNumber: item.tagNumber || `ITL-AST-2026-${100 + idx}`,
        name: item.name || 'Perangkat Aset Kantor',
        category: ['workstation', 'presentation', 'peripheral', 'network', 'mobile'].includes(item.category)
          ? item.category
          : 'workstation',
        categoryLabel: item.categoryLabel || 'Laptop & Workstation',
        assignedTo: item.assignedTo || 'Buffer Stock Gudang Lab IT (Siap Dialokasikan)',
        userRoleDept: item.userRoleDept || 'Operasional Unit Cadangan Lab IT',
        location: item.location || 'Gedung Utama, Lt. 1 - Rak Buffer Lab IT',
        serialNumber: item.serialNumber || `SN-${Date.now().toString().slice(-6)}`,
        ipOrMacAddress: item.ipOrMacAddress,
        condition: ['GRADE_A', 'GRADE_B', 'GRADE_C'].includes(item.condition) ? item.condition : 'GRADE_A',
        status: ['ACTIVE', 'PENDING_REGISTRATION', 'IN_REPAIR', 'STANDBY'].includes(item.status) ? item.status : 'STANDBY',
        telemetrySpecs: {
          processor: item.telemetrySpecs?.processor || 'Standard Specification',
          ram: item.telemetrySpecs?.ram || '16 GB',
          storage: item.telemetrySpecs?.storage || '512 GB NVMe SSD',
          displayOrOptics: item.telemetrySpecs?.displayOrOptics || 'Standard Display',
          osVersion: item.telemetrySpecs?.osVersion || 'Corporate Standard OS',
        },
        gaDetails: {
          roomType: item.gaDetails?.roomType || 'shared_facility',
          poNumber: item.gaDetails?.poNumber || 'PO-2026-ITLABS-GEN',
          vendor: item.gaDetails?.vendor || 'PT Mitra Solusi Korporasi',
          warrantyExpiry: item.gaDetails?.warrantyExpiry || '2028-12-31',
          acquisitionDate: item.gaDetails?.acquisitionDate || '2026-01-15',
          assetValue: item.gaDetails?.assetValue || 'Rp 15.000.000',
          bastNumber: item.gaDetails?.bastNumber || 'BAST-2026-ITL-GEN',
          lastPhysicalAudit: item.gaDetails?.lastPhysicalAudit || new Date().toISOString().slice(0, 10),
        },
        managedBy: {
          itManager: item.managedBy?.itManager || 'IT Operations Manager',
          generalAffairs: item.managedBy?.generalAffairs || 'General Affairs Staff',
        },
        notes: item.notes,
      }));

      return {
        success: true,
        data: validAssets,
        message: `Berhasil memproses ${validAssets.length} data aset dari berkas JSON.`,
      };
    }

    // Default: CSV Parser
    const matrix = parseCSVToMatrix(content);
    if (matrix.length < 2) {
      return { success: false, data: [], message: 'Berkas CSV inventaris kosong atau tidak memiliki baris data.' };
    }

    const headers = matrix[0].map((h) => h.toLowerCase());
    const findIndex = (patterns: string[]) => headers.findIndex((h) => patterns.some((p) => h.includes(p)));

    const tagIdx = findIndex(['tag', 'cmdb']);
    const nameIdx = findIndex(['nama', 'perangkat', 'asset']);
    const catIdx = findIndex(['kategori', 'category']);
    const assignedIdx = findIndex(['pemegang', 'pic', 'assigned']);
    const locIdx = findIndex(['ruang', 'lantai', 'lokasi', 'location']);
    const snIdx = findIndex(['serial', 's/n', 'sn']);
    const condIdx = findIndex(['kondisi', 'condition']);
    const statusIdx = findIndex(['status']);
    const vendorIdx = findIndex(['vendor', 'suplier']);
    const poIdx = findIndex(['po', 'purchase']);
    const bastIdx = findIndex(['bast']);
    const valueIdx = findIndex(['nilai', 'value', 'harga']);
    const auditIdx = findIndex(['audit', 'tanggal']);

    const results: OfficeAssetRecord[] = [];

    for (let i = 1; i < matrix.length; i++) {
      const row = matrix[i];
      if (!row || row.length === 0 || row.every((c) => !c)) continue;

      const tagNumber = tagIdx !== -1 && row[tagIdx] ? row[tagIdx] : `ITL-AST-2026-${100 + i}`;
      const name = nameIdx !== -1 && row[nameIdx] ? row[nameIdx] : `Aset Inventaris #${i}`;

      const rawCat = catIdx !== -1 && row[catIdx] ? row[catIdx].toLowerCase() : '';
      let category: OfficeAssetRecord['category'] = 'workstation';
      let categoryLabel = 'Laptop & Workstation';

      if (rawCat.includes('tv') || rawCat.includes('presentasi') || rawCat.includes('proyektor') || rawCat.includes('display')) {
        category = 'presentation';
        categoryLabel = 'Sarana Presentasi & Rapat';
      } else if (rawCat.includes('printer') || rawCat.includes('cetak') || rawCat.includes('peripheral') || rawCat.includes('scanner')) {
        category = 'peripheral';
        categoryLabel = 'Periferal & Alat Cetak Dokumen';
      } else if (rawCat.includes('router') || rawCat.includes('jaringan') || rawCat.includes('switch') || rawCat.includes('network') || rawCat.includes('ap')) {
        category = 'network';
        categoryLabel = 'Perangkat Jaringan & WiFi';
      } else if (rawCat.includes('ipad') || rawCat.includes('tablet') || rawCat.includes('mobile') || rawCat.includes('smartphone')) {
        category = 'mobile';
        categoryLabel = 'Perangkat Mobile Operasional';
      }

      const assignedTo = assignedIdx !== -1 && row[assignedIdx] ? row[assignedIdx] : 'Buffer Stock Gudang Lab IT (Siap Dialokasikan)';
      const location = locIdx !== -1 && row[locIdx] ? row[locIdx] : 'Gedung Utama, Lt. 1 - Rak Buffer Lab IT';
      const serialNumber = snIdx !== -1 && row[snIdx] ? row[snIdx] : `SN-${Date.now().toString().slice(-6)}${i}`;

      const rawCond = condIdx !== -1 && row[condIdx] ? row[condIdx].toLowerCase() : '';
      let condition: OfficeAssetRecord['condition'] = 'GRADE_A';
      if (rawCond.includes('b') || rawCond.includes('cukup') || rawCond.includes('bekas')) condition = 'GRADE_B';
      else if (rawCond.includes('c') || rawCond.includes('rusak') || rawCond.includes('perlu perbaikan')) condition = 'GRADE_C';

      const rawStatus = statusIdx !== -1 && row[statusIdx] ? row[statusIdx].toLowerCase() : '';
      let status: OfficeAssetRecord['status'] = 'STANDBY';
      if (rawStatus.includes('aktif') || rawStatus.includes('active') || rawStatus.includes('in_use')) status = 'ACTIVE';
      else if (rawStatus.includes('registrasi') || rawStatus.includes('pending')) status = 'PENDING_REGISTRATION';
      else if (rawStatus.includes('perbaikan') || rawStatus.includes('repair')) status = 'IN_REPAIR';

      const vendor = vendorIdx !== -1 && row[vendorIdx] ? row[vendorIdx] : 'PT Mitra Pengadaan Utama';
      const poNumber = poIdx !== -1 && row[poIdx] ? row[poIdx] : 'PO-2026-IMP';
      const bastNumber = bastIdx !== -1 && row[bastIdx] ? row[bastIdx] : 'BAST-2026-IMP';
      const assetValue = valueIdx !== -1 && row[valueIdx] ? row[valueIdx] : 'Rp 15.000.000';
      const lastPhysicalAudit = auditIdx !== -1 && row[auditIdx] ? row[auditIdx] : new Date().toISOString().slice(0, 10);

      results.push({
        tagNumber,
        name,
        category,
        categoryLabel,
        location,
        assignedTo,
        userRoleDept: 'Operasional Unit Lab IT',
        condition,
        status,
        serialNumber,
        telemetrySpecs: {
          processor: 'Intel Core i5 / Apple M-Series (Standard)',
          ram: '16 GB Unified Memory / DDR4',
          storage: '512 GB NVMe SSD',
          displayOrOptics: 'FHD IPS Corporate Standard',
          osVersion: 'Standard Enterprise OS',
        },
        gaDetails: {
          roomType: category === 'presentation' ? 'meeting_room' : 'shared_facility',
          vendor,
          poNumber,
          bastNumber,
          assetValue,
          lastPhysicalAudit,
          acquisitionDate: '2026-01-10',
          warrantyExpiry: '2028-12-31',
        },
        managedBy: {
          itManager: 'IT Operations Manager',
          generalAffairs: 'General Affairs Staff',
        },
      });
    }

    if (results.length === 0) {
      return { success: false, data: [], message: 'Tidak ada baris data aset yang berhasil dibaca dari CSV.' };
    }

    return {
      success: true,
      data: results,
      message: `Berhasil mengekstrak ${results.length} data aset inventaris dari berkas CSV.`,
    };
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : String(err);
    return { success: false, data: [], message: `Terjadi kesalahan saat memproses berkas: ${errorMsg}` };
  }
}
