import ExcelJS from 'exceljs';

export interface ParsedExcelRow {
  [key: string]: any;
}

export class ExcelClientService {
  /**
   * Parse an Excel file on the client side (browser)
   * - Uses the first row as headers
   * - Empty cells return empty string
   * - Supports Date, Formula, and RichText cells
   */
  static async parseFile(file: File): Promise<ParsedExcelRow[]> {
    // Convert File to ArrayBuffer
    const buffer = await file.arrayBuffer();

    // Create a new ExcelJS workbook
    const workbook = new ExcelJS.Workbook();

    // Load Excel data from ArrayBuffer
    await workbook.xlsx.load(buffer);

    // Get the first worksheet
    const worksheet = workbook.worksheets[0];
    if (!worksheet) return [];

    // Read the first row as headers
    const headerRow = worksheet.getRow(1);
    const headers = headerRow.values as string[];

    const rows: ParsedExcelRow[] = [];

    // Iterate through all rows
    worksheet.eachRow((row, rowNumber) => {
      // Skip header row
      if (rowNumber === 1) return;

      const rowData: ParsedExcelRow = {};

      headers.forEach((header, colIndex) => {
        if (!header) return;

        // ExcelJS uses 1-based column index
        const cell = row.getCell(colIndex);
        const value = cell.value;

        // Handle Date values
        if (value instanceof Date) {
          rowData[header] = value;
        }
        // Handle Formula / RichText cells
        else if (typeof value === 'object' && value !== null) {
          rowData[header] = cell.text || '';
        }
        // Handle primitive values
        else {
          rowData[header] = value ?? '';
        }
      });

      rows.push(rowData);
    });

    return rows;
  }
}
