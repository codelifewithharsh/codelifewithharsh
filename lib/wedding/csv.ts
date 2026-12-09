export type CsvCell = string | number | null;

function cell(value: CsvCell): string {
  let text = value === null ? "" : String(value);
  // Guests type some of this text, so stop a spreadsheet running it as a formula.
  // Plain phone numbers ("+9198…") are safe and stay as they are.
  if (typeof value === "string" && /^[=+\-@\t\r]/.test(text) && !/^\+\d+$/.test(text)) text = `'${text}`;
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

/** CSV with a UTF-8 BOM, so Excel shows Hindi and Punjabi names correctly. */
export function toCsv(rows: CsvCell[][]): string {
  return "\uFEFF" + rows.map((row) => row.map(cell).join(",")).join("\r\n") + "\r\n";
}
