/**
 * csvExporter.ts
 * Utilitas ekspor data tabular ke berkas CSV yang sepenuhnya kompatibel dengan Microsoft Excel dan Google Sheets.
 * Dilengkapi UTF-8 BOM (\uFEFF) untuk mempertahankan karakter aksen, tanda petik, dan simbol korporat.
 */

export interface CSVExportOptions {
  filename: string;
  headers: string[];
  rows: (string | number | boolean | null | undefined)[][];
}

/**
 * Menghasilkan dan memicu unduhan berkas CSV client-side
 */
export function exportToCSV({ filename, headers, rows }: CSVExportOptions): boolean {
  try {
    const escapeCell = (val: string | number | boolean | null | undefined): string => {
      if (val === null || val === undefined) return '""';
      const str = String(val);
      // Ganti tanda petik ganda menjadi double-quotes (" -> "")
      const escaped = str.replace(/"/g, '""');
      return `"${escaped}"`;
    };

    const headerLine = headers.map(escapeCell).join(',');
    const bodyLines = rows.map((row) => row.map(escapeCell).join(','));
    const csvContent = [headerLine, ...bodyLines].join('\r\n');

    // Sisipkan UTF-8 Byte Order Mark (\uFEFF) agar Microsoft Excel membaca encoding UTF-8 dengan benar
    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);

    const safeFilename = filename.endsWith('.csv') ? filename : `${filename}.csv`;
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', safeFilename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    return true;
  } catch (error) {
    console.error('Gagal mengekspor berkas CSV:', error);
    return false;
  }
}
