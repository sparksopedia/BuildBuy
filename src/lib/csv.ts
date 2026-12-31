// Quotes one CSV cell. Text that a spreadsheet would run as a formula gets a leading apostrophe.
// Real numbers are left alone, so negative values stay numeric.
export function csvCell(value: unknown): string {
  let text = String(value ?? "");
  if (typeof value === "string" && /^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
}
