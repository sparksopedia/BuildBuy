// Page design shared by the rubric and framework PDF reports.
export type RGB = [number, number, number];
export const SLATE: RGB = [30, 41, 59], AMBER: RGB = [212, 145, 58], BLUE: RGB = [59, 130, 246], VIOLET: RGB = [129, 140, 248];
export const SKY: RGB = [219, 234, 254], GRAY: RGB = [248, 250, 252], LINE: RGB = [226, 232, 240], MUTED: RGB = [90, 101, 120], WHITE: RGB = [255, 255, 255];
export const GREEN: RGB = [21, 128, 61], GOLD: RGB = [161, 107, 29], RED: RGB = [220, 38, 38];

export const W = 210, M = 16, COL = W - M * 2, BOTTOM = 280;

export async function createReport() {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const cursor = { y: 0 };

  const text = (t: string | string[], x: number, ty: number, size: number, color: RGB = SLATE, bold = false, align: "left" | "center" | "right" = "left") => {
    doc.setFont("helvetica", bold ? "bold" : "normal");
    doc.setFontSize(size);
    doc.setTextColor(...color);
    doc.text(t, x, ty, { align });
  };
  const box = (x: number, y: number, w: number, h: number, color: RGB, r = 2) => {
    doc.setFillColor(...color);
    doc.roundedRect(x, y, w, h, r, r, "F");
  };
  const wrap = (t: string, w: number, size: number, bold = false): string[] => {
    doc.setFont("helvetica", bold ? "bold" : "normal");
    doc.setFontSize(size);
    return doc.splitTextToSize(t, w);
  };
  const fit = (t: string, w: number, size: number, bold = false) => {
    const lines = wrap(t, w, size, bold);
    return lines.length > 1 ? `${lines[0].slice(0, -1)}…` : t;
  };
  const room = (h: number) => {
    if (cursor.y + h <= BOTTOM) return false;
    doc.addPage();
    cursor.y = 18;
    return true;
  };
  const heading = (title: string, note: string, keep = 30) => {
    room(keep);
    box(M, cursor.y - 4, 1.6, 6, AMBER, 0.5);
    text(title, M + 4, cursor.y + 0.8, 13, SLATE, true);
    text(note, M + 4, cursor.y + 6, 8, MUTED);
    cursor.y += 12;
  };

  // Slate cover band with the B/B mark
  const cover = (kind: string, title: string, subtitle: string) => {
    const titleLines = wrap(title, COL, 20, true);
    const band = 40 + titleLines.length * 9;
    box(0, 0, W, band, SLATE, 0);
    box(0, band, W, 1.8, AMBER, 0);
    box(M, 10, 17, 10, [51, 65, 85], 2);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(14);
    const b = doc.getTextWidth("B"), slash = doc.getTextWidth("/");
    let x = M + (17 - 2 * b - slash) / 2;
    for (const [glyph, color] of [["B", WHITE], ["/", BLUE], ["B", WHITE]] as [string, RGB][]) {
      text(glyph, x, 17.2, 14, color, true);
      x += doc.getTextWidth(glyph);
    }
    text("Build or Buy", M + 21, 16.8, 10, SKY, true);
    text(kind.toUpperCase(), W - M, 16.8, 8, SKY, true, "right");
    text(titleLines, M, 33, 20, WHITE, true);
    text(fit(subtitle, COL, 9), M, band - 6, 9, SKY);
    cursor.y = band + 10;
  };

  // Four headline numbers
  const tiles = (values: [label: string, value: string][]) => {
    const tw = (COL - 9) / 4;
    values.forEach(([label, value], i) => {
      const x = M + i * (tw + 3);
      box(x, cursor.y, tw, 20, GRAY);
      text(fit(value, tw - 6, 15, true), x + 4, cursor.y + 10, 15, SLATE, true);
      text(label.toUpperCase(), x + 4, cursor.y + 16, 6.5, MUTED, true);
    });
    cursor.y += 28;
  };

  // Call last, once every page exists
  const footer = (left = "Made with Build or Buy  ·  buildorbuy.app") => {
    const pages = doc.getNumberOfPages();
    for (let p = 1; p <= pages; p++) {
      doc.setPage(p);
      text(fit(left, COL - 30, 7.5), M, 290, 7.5, MUTED);
      text(`Page ${p} of ${pages}`, W - M, 290, 7.5, MUTED, false, "right");
    }
  };

  return { doc, cursor, text, box, wrap, fit, room, heading, cover, tiles, footer };
}
