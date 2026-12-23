
/**
 * exportSheets(filename, sheets)
 *   filename  e.g. "attendance-1-2026-12-21.xlsx"
 *   sheets    array of { name: string, rows: any[][] }
 *
 * Creates an .xlsx workbook and triggers a browser download.
 */
export async function exportSheets(filename, sheets) {
  if (!Array.isArray(sheets) || sheets.length === 0) {
    console.warn("exportSheets: no sheets provided");
    return;
  }

  const XLSX = await import("xlsx");
  const wb = XLSX.utils.book_new();

  for (const s of sheets) {
    const rows = Array.isArray(s.rows) ? s.rows : [];
    const ws = XLSX.utils.aoa_to_sheet(rows);

    // Column widths — auto-size based on the widest cell in each column
    const widths = [];
    for (const row of rows) {
      (row || []).forEach((cell, ci) => {
        const len = String(cell ?? "").length;
        widths[ci] = Math.max(widths[ci] || 10, Math.min(len + 2, 40));
      });
    }
    ws["!cols"] = widths.map((w) => ({ wch: w }));

    // Sheet names: max 31 chars, no \ / ? * [ ] :
    const safeName = String(s.name || "Sheet")
      .slice(0, 31)
      .replace(/[\\/?*[\]:]/g, " ")
      .trim() || "Sheet";

    XLSX.utils.book_append_sheet(wb, ws, safeName);
  }

  XLSX.writeFile(wb, filename);
}