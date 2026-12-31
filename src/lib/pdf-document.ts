const pageWidth = 595.28;
const pageHeight = 841.89;

const helvetica: number[] = [
  278, 278, 355, 556, 556, 889, 667, 191, 333, 333, 389, 584, 278, 333, 278, 278, 556, 556, 556, 556, 556, 556, 556, 556,
  556, 556, 278, 278, 584, 584, 584, 556, 1015, 667, 667, 722, 722, 667, 611, 778, 722, 278, 500, 667, 556, 833, 722, 778,
  667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611, 278, 278, 278, 469, 556, 333, 556, 556, 500, 556, 556, 278, 556,
  556, 222, 222, 500, 222, 833, 556, 556, 556, 556, 333, 500, 278, 556, 500, 722, 500, 500, 500, 334, 260, 334, 584,
];

const helveticaBold: number[] = [
  278, 333, 474, 556, 556, 889, 722, 238, 333, 333, 389, 584, 278, 333, 278, 278, 556, 556, 556, 556, 556, 556, 556, 556,
  556, 556, 333, 333, 584, 584, 584, 611, 975, 722, 722, 722, 722, 667, 611, 778, 722, 278, 556, 722, 611, 833, 722, 778,
  667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611, 333, 278, 333, 584, 556, 333, 556, 611, 556, 611, 556, 333, 611,
  611, 278, 278, 556, 278, 889, 611, 611, 611, 611, 389, 556, 333, 611, 556, 778, 556, 556, 500, 389, 280, 389, 584,
];

export type PdfFont = "regular" | "bold";

export type PdfColor = [number, number, number];

export class PdfDocument {
  readonly width = pageWidth;
  readonly height = pageHeight;
  private pages: string[][] = [[]];
  private page = 0;

  get pageCount() {
    return this.pages.length;
  }

  addPage() {
    this.pages.push([]);
    this.page = this.pages.length - 1;
  }

  usePage(index: number) {
    if (index >= 0 && index < this.pages.length) this.page = index;
  }

  fillRect(x: number, y: number, width: number, height: number, color: PdfColor) {
    this.op(`${fmt(color[0])} ${fmt(color[1])} ${fmt(color[2])} rg`);
    this.op(`${fmt(x)} ${fmt(y)} ${fmt(width)} ${fmt(height)} re f`);
  }

  strokeLine(x1: number, y1: number, x2: number, y2: number, color: PdfColor, weight = 0.6) {
    this.op(`${fmt(weight)} w`);
    this.op(`${fmt(color[0])} ${fmt(color[1])} ${fmt(color[2])} RG`);
    this.op(`${fmt(x1)} ${fmt(y1)} m ${fmt(x2)} ${fmt(y2)} l S`);
  }

  text(value: string, x: number, y: number, options: { font?: PdfFont; size?: number; color?: PdfColor } = {}) {
    const font = options.font ?? "regular";
    const size = options.size ?? 10;
    const color = options.color ?? [0.11, 0.1, 0.08];
    this.op("BT");
    this.op(`/${font === "bold" ? "F2" : "F1"} ${fmt(size)} Tf`);
    this.op(`${fmt(color[0])} ${fmt(color[1])} ${fmt(color[2])} rg`);
    this.op(`${fmt(x)} ${fmt(y)} Td`);
    this.op(`(${escapePdf(value)}) Tj`);
    this.op("ET");
  }

  textWidth(value: string, font: PdfFont, size: number) {
    const widths = font === "bold" ? helveticaBold : helvetica;
    let total = 0;
    for (const char of winAnsi(value)) {
      const code = char.charCodeAt(0);
      total += code >= 32 && code <= 126 ? (widths[code - 32] ?? 500) : 500;
    }
    return (total * size) / 1000;
  }

  wrap(value: string, font: PdfFont, size: number, width: number) {
    const words = value.replace(/\s+/g, " ").trim().split(" ").filter(Boolean);
    if (words.length === 0) return [""];
    const lines: string[] = [];
    let current = words[0] ?? "";
    for (const word of words.slice(1)) {
      const next = `${current} ${word}`;
      if (this.textWidth(next, font, size) <= width) current = next;
      else {
        lines.push(current);
        current = word;
      }
    }
    lines.push(current);
    return lines;
  }

  toBuffer() {
    const objects: string[] = [];
    const add = (body: string) => {
      objects.push(body);
      return objects.length;
    };
    const font1 = add("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>");
    const font2 = add("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>");
    const pageIds: number[] = [];
    const contentIds: number[] = [];
    for (const commands of this.pages) {
      const stream = commands.join("\n");
      contentIds.push(add(`<< /Length ${Buffer.byteLength(stream, "utf8")} >>\nstream\n${stream}\nendstream`));
      pageIds.push(0);
    }
    const pagesId = objects.length + this.pages.length + 1;
    for (let index = 0; index < this.pages.length; index += 1) {
      pageIds[index] = add(
        `<< /Type /Page /Parent ${pagesId} 0 R /MediaBox [0 0 ${fmt(pageWidth)} ${fmt(pageHeight)}] /Resources << /Font << /F1 ${font1} 0 R /F2 ${font2} 0 R >> >> /Contents ${contentIds[index]} 0 R >>`,
      );
    }
    const kids = pageIds.map((id) => `${id} 0 R`).join(" ");
    add(`<< /Type /Pages /Kids [${kids}] /Count ${pageIds.length} >>`);
    const catalog = add(`<< /Type /Catalog /Pages ${pagesId} 0 R >>`);
    let offset = 0;
    const chunks = ["%PDF-1.4\n"];
    offset = Buffer.byteLength(chunks[0] ?? "", "utf8");
    const xref = [0];
    objects.forEach((body, index) => {
      xref.push(offset);
      const object = `${index + 1} 0 obj\n${body}\nendobj\n`;
      chunks.push(object);
      offset += Buffer.byteLength(object, "utf8");
    });
    const xrefStart = offset;
    const xrefTable = [`xref\n0 ${objects.length + 1}\n`, "0000000000 65535 f \n"];
    for (const position of xref.slice(1)) {
      xrefTable.push(`${String(position).padStart(10, "0")} 00000 n \n`);
    }
    chunks.push(xrefTable.join(""));
    chunks.push(`trailer\n<< /Size ${objects.length + 1} /Root ${catalog} 0 R >>\nstartxref\n${xrefStart}\n%%EOF\n`);
    return Buffer.from(chunks.join(""), "utf8");
  }

  private op(command: string) {
    this.pages[this.page]?.push(command);
  }
}

function fmt(value: number) {
  return (Math.round(value * 100) / 100).toString();
}

function escapePdf(value: string) {
  return winAnsi(value).replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
}

function winAnsi(value: string) {
  return value
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, "-")
    .replace(/\u00B7|\u2022/g, " | ")
    .replace(/\u2026/g, "...")
    .replace(/[^\x20-\x7E]/g, "?");
}
