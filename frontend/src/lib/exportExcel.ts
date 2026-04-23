import * as XLSX from 'xlsx';

type ExportCell = string | number | boolean | null | undefined;
type ExportRow = Record<string, ExportCell>;

export function exportRowsToExcel(filename: string, rows: ExportRow[], sheetName = 'DuLieu') {
  if (rows.length === 0) {
    window.alert('Không có dữ liệu để xuất Excel.');
    return;
  }

  const worksheet = XLSX.utils.json_to_sheet(rows);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);
  XLSX.writeFile(workbook, filename.endsWith('.xlsx') ? filename : `${filename}.xlsx`);
}
