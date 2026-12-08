/**
 * One quoted CSV cell. Values that a spreadsheet would run as a formula
 * (leading =, +, -, @, tab or carriage return) get a leading apostrophe so
 * they open as plain text.
 */
export function csvCell(value: unknown): string {
  let text = String(value ?? "");
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
}
