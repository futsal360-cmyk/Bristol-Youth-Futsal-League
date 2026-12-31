import type { TermCoachReport } from "@/data/term-coach-report";
import { PdfDocument, type PdfColor, type PdfFont } from "@/lib/pdf-document";

const ink: PdfColor = [0.11, 0.1, 0.08];
const muted: PdfColor = [0.36, 0.33, 0.28];
const gold: PdfColor = [0.54, 0.42, 0.18];
const cream: PdfColor = [0.97, 0.95, 0.93];
const paper: PdfColor = [1, 0.99, 0.97];
const header: PdfColor = [0.1, 0.08, 0.16];
const goldSoft: PdfColor = [0.95, 0.83, 0.54];
const line: PdfColor = [0.89, 0.86, 0.81];
const up: PdfColor = [0.12, 0.48, 0.23];
const down: PdfColor = [0.61, 0.18, 0.16];
const margin = 40;
const contentWidth = 595.28 - margin * 2;

export function termCoachReportPdf(report: TermCoachReport, title = report.name) {
  const pdf = new PdfDocument();
  const writer = new ReportWriter(pdf, report, title);
  writer.draw();
  return pdf.toBuffer();
}

export function termCoachReportFilename(name: string, side: string, termLabel: string) {
  return `${name} ${side} ${termLabel} term coaches report`.replace(/[^\w]+/g, "-").replace(/^-|-$/g, "") + ".pdf";
}

class ReportWriter {
  private y = 0;

  constructor(
    private pdf: PdfDocument,
    private report: TermCoachReport,
    private title: string,
  ) {}

  draw() {
    this.cover();
    this.section("01", "Summary", () => {
      for (const line of this.report.summary) this.paragraph(line);
    });
    this.section("02", "The player this term", () => {
      this.figures();
      this.paragraph(
        `Net packing ${this.report.netPerTwenty} per 20 minutes. Weighted packing ${this.report.weightedPerTwenty} per 20 minutes.${
          this.report.shotsPerTwenty ? ` Shots ${this.report.shotsPerTwenty} per 20 minutes.` : ""
        }`,
      );
      this.paragraph(
        this.report.officialSeason
          ? `Season official competition record: ${this.report.officialSeason.appearances} appearances, ${this.report.officialSeason.goals} goals. These are not term totals.`
          : "Official competition goals are not recorded for this team on a term basis, so they are left out.",
      );
    });
    this.section("03", "The evidence", () => {
      this.paragraph("Each figure is the player's rate per 20 minutes in this term, set next to the ranking pool named above.");
      this.table(
        ["Action", "Player", "Squad", "Gap", "Rank"],
        this.report.evidence.map((row) => [
          row.lowerIsBetter ? `${row.label} (lower is stronger)` : row.label,
          row.playerText,
          row.squadText,
          row.gapText,
          row.rankText,
        ]),
        [170, 70, 70, 70, 95],
        this.report.evidence.map((row) => row.favourable),
      );
    });
    this.section("04", "Strengths and development", () => {
      const packing = this.report.packingReport;
      if (!packing) {
        this.paragraph(
          "There are not enough comparable packing games in this term to rank strengths against the squad. The figures above still come from the games that were played.",
        );
        return;
      }
      this.heading("Strengths");
      if (packing.strengths.length === 0) this.paragraph(packing.strength);
      packing.strengths.forEach((item) => {
        const figure = this.report.evidence.find((row) => row.label === item.title);
        this.card("Keep", item.title, figure ? `${figure.playerText} per 20 min | squad ${figure.squadText} | ${figure.rankText}` : null, [
          item.text,
          item.benefit,
        ]);
      });
      this.heading("Development priorities");
      if (packing.priorities.length === 0) this.paragraph(packing.development);
      packing.priorities.forEach((item, index) => {
        const figure = this.report.evidence.find((row) => row.label === item.title);
        this.card(
          index === 0 ? "Main priority" : "Secondary",
          item.title,
          figure ? `${figure.playerText} per 20 min | squad ${figure.squadText} | ${figure.rankText}` : null,
          [item.issue, item.why, item.how],
        );
      });
      this.heading("Next coaching action");
      this.paragraph(packing.nextStep);
    });
    this.section("05", "Matches in this term", () => {
      this.table(
        ["Date", "Opponent", "Result", "Rating", "Time", "Net packing"],
        this.report.matches.map((match) => [match.dateLabel, match.opponent, match.result, match.rating, match.time, match.packing]),
        [90, 145, 70, 55, 70, 85],
      );
    });
    this.section("06", "Awards and recognition", () => {
      if (this.report.playerOfTheTerm) this.paragraph(this.report.playerOfTheTerm);
      if (this.report.awards.length === 0) {
        this.paragraph(
          this.report.playerOfTheTerm
            ? "No other term award placed this player in the top three."
            : "No term award placed this player in the top three.",
        );
      } else {
        for (const award of this.report.awards) {
          this.paragraph(`${award.place} ${award.title}  ${award.stat}`);
        }
      }
      if (this.report.inProgress) this.paragraph("Player of the term is awarded only after the term has finished.");
    });
    this.section("07", "Coach notes", () => {
      this.paragraph("This space is for the coach. The notes above are written only from the recorded term figures.");
      this.need(78);
      for (let index = 0; index < 4; index += 1) {
        this.y -= 18;
        this.pdf.strokeLine(margin, this.y, margin + contentWidth, this.y, line, 0.8);
      }
      this.y -= 10;
    });
    this.need(48);
    this.y -= 16;
    this.pdf.strokeLine(margin, this.y + 10, margin + contentWidth, this.y + 10, line);
    this.paragraph(this.report.dataNote, 8, muted);
    this.paragraph("Prepared for player development. Futsal 360.", 8, muted);
    this.footers();
  }

  private cover() {
    this.pdf.fillRect(0, 0, this.pdf.width, this.pdf.height, cream);
    this.pdf.fillRect(0, this.pdf.height - 168, this.pdf.width, 168, header);
    this.pdf.text("FUTSAL 360  |  CONFIDENTIAL DEVELOPMENT REPORT", margin, this.pdf.height - 42, {
      font: "bold",
      size: 8,
      color: goldSoft,
    });
    this.pdf.text("TERM COACHES REPORT", margin, this.pdf.height - 58, { font: "bold", size: 9, color: cream });
    this.pdf.text(this.title, margin, this.pdf.height - 92, { font: "bold", size: 22, color: cream });
    const meta = `${this.report.side}  |  ${this.report.termLabel}${this.report.inProgress ? "  |  term in progress" : ""}`;
    this.pdf.text(meta, margin, this.pdf.height - 114, { font: "bold", size: 11, color: goldSoft });
    const pool = this.pdf.wrap(this.report.poolLine, "regular", 9, contentWidth);
    pool.forEach((lineText, index) => {
      this.pdf.text(lineText, margin, this.pdf.height - 134 - index * 12, { size: 9, color: [0.84, 0.8, 0.89] });
    });
    this.y = this.pdf.height - 188;
  }

  private section(index: string, title: string, body: () => void) {
    this.need(52);
    this.y -= 8;
    this.pdf.strokeLine(margin, this.y + 18, margin + contentWidth, this.y + 18, line);
    this.pdf.text(index, margin, this.y, { font: "bold", size: 8, color: gold });
    this.y -= 16;
    this.pdf.text(title, margin, this.y, { font: "bold", size: 14, color: ink });
    this.y -= 16;
    body();
    this.y -= 8;
  }

  private heading(title: string) {
    this.need(22);
    this.y -= 6;
    this.pdf.text(title, margin, this.y, { font: "bold", size: 11, color: ink });
    this.y -= 14;
  }

  private paragraph(text: string, size = 10, color: PdfColor = muted) {
    const lines = this.pdf.wrap(text, "regular", size, contentWidth);
    for (const lineText of lines) {
      this.need(size + 5);
      this.pdf.text(lineText, margin, this.y, { size, color });
      this.y -= size + 4;
    }
    this.y -= 4;
  }

  private figures() {
    const columns = 2;
    const gap = 8;
    const boxWidth = (contentWidth - gap) / columns;
    for (let index = 0; index < this.report.figures.length; index += columns) {
      const pair = this.report.figures.slice(index, index + columns);
      const notes = pair.map((figure) => this.pdf.wrap(figure.note, "regular", 7, boxWidth - 16));
      const boxHeight = 50 + Math.max(...notes.map((lines) => lines.length)) * 9;
      this.need(boxHeight + 8);
      pair.forEach((figure, column) => {
        const x = margin + column * (boxWidth + gap);
        const top = this.y;
        this.pdf.fillRect(x, top - boxHeight, boxWidth, boxHeight, paper);
        this.pdf.strokeLine(x, top - boxHeight, x + boxWidth, top - boxHeight, line);
        this.pdf.strokeLine(x, top, x + boxWidth, top, line);
        this.pdf.text(figure.label.toUpperCase(), x + 8, top - 14, { font: "bold", size: 7, color: gold });
        this.pdf.text(figure.player, x + 8, top - 32, { font: "bold", size: 14, color: ink });
        this.pdf.text(`Squad ${figure.squad}  |  ${figure.rank}`, x + 8, top - 46, { size: 8, color: muted });
        (notes[column] ?? []).forEach((note, lineIndex) => {
          this.pdf.text(note, x + 8, top - 58 - lineIndex * 9, { size: 7, color: muted });
        });
      });
      this.y -= boxHeight + 8;
    }
  }

  private card(kicker: string, title: string, figure: string | null, lines: string[]) {
    const wrapped = lines.flatMap((lineText) => this.pdf.wrap(lineText, "regular", 9, contentWidth - 20));
    const height = 36 + (figure ? 12 : 0) + wrapped.length * 12;
    this.need(height + 8);
    const top = this.y;
    this.pdf.fillRect(margin, top - height, contentWidth, height, paper);
    this.pdf.text(kicker.toUpperCase(), margin + 10, top - 14, { font: "bold", size: 7, color: gold });
    this.pdf.text(title, margin + 10, top - 28, { font: "bold", size: 11, color: ink });
    let cursor = top - 42;
    if (figure) {
      this.pdf.text(figure, margin + 10, cursor, { font: "bold", size: 8, color: ink });
      cursor -= 12;
    }
    for (const lineText of wrapped) {
      this.pdf.text(lineText, margin + 10, cursor, { size: 9, color: muted });
      cursor -= 12;
    }
    this.y -= height + 8;
  }

  private table(
    headers: string[],
    rows: string[][],
    widths: number[],
    favourable: Array<boolean | null> = [],
  ) {
    const rowHeight = 16;
    const drawHeader = () => {
      this.need(rowHeight + 4);
      let x = margin;
      headers.forEach((headerText, index) => {
        this.pdf.text(headerText.toUpperCase(), x, this.y, { font: "bold", size: 7, color: gold });
        x += widths[index] ?? 60;
      });
      this.y -= 6;
      this.pdf.strokeLine(margin, this.y, margin + contentWidth, this.y, line);
      this.y -= 12;
    };
    drawHeader();
    rows.forEach((row, rowIndex) => {
      if (this.y < 64) {
        this.newPage();
        drawHeader();
      }
      let x = margin;
      row.forEach((cell, index) => {
        const color = index === 3 && favourable[rowIndex] != null ? (favourable[rowIndex] ? up : down) : ink;
        const font: PdfFont = index === 0 ? "bold" : "regular";
        const text = clip(this.pdf, cell, font, 8, (widths[index] ?? 60) - 6);
        this.pdf.text(text, x, this.y, { font, size: 8, color });
        x += widths[index] ?? 60;
      });
      this.y -= 4;
      this.pdf.strokeLine(margin, this.y, margin + contentWidth, this.y, line, 0.4);
      this.y -= 12;
    });
    this.y -= 4;
  }

  private need(height: number) {
    if (this.y - height < 48) this.newPage();
  }

  private newPage() {
    this.pdf.addPage();
    this.pdf.fillRect(0, 0, this.pdf.width, this.pdf.height, cream);
    this.pdf.fillRect(0, this.pdf.height - 28, this.pdf.width, 28, header);
    this.pdf.text(`${this.title}  |  ${this.report.termLabel}`, margin, this.pdf.height - 18, {
      font: "bold",
      size: 8,
      color: goldSoft,
    });
    this.y = this.pdf.height - 48;
  }

  private footers() {
    const total = this.pdf.pageCount;
    for (let index = 0; index < total; index += 1) {
      this.pdf.usePage(index);
      this.pdf.text(`Futsal 360  |  ${this.report.termLabel}  |  Page ${index + 1} of ${total}`, margin, 28, {
        size: 8,
        color: muted,
      });
    }
  }
}

function clip(pdf: PdfDocument, value: string, font: PdfFont, size: number, width: number) {
  if (pdf.textWidth(value, font, size) <= width) return value;
  let text = value;
  while (text.length > 1 && pdf.textWidth(`${text}...`, font, size) > width) text = text.slice(0, -1);
  return `${text}...`;
}
