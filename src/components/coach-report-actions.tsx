"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { TermOption } from "@/data/term-coach-report";

export function CoachReportDownloads({
  terms,
  filenameBase,
  source,
  name,
  side,
}: {
  terms: TermOption[];
  filenameBase: string;
  source: "seniors" | "youth";
  name: string;
  side: string;
}) {
  const [open, setOpen] = useState(false);
  const [busyTerm, setBusyTerm] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const menuId = useId();
  const ready = terms.some((term) => term.available);

  useEffect(() => {
    if (!open) return;
    const close = (event: MouseEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className="scout-report-downloads" ref={root}>
      <button
        type="button"
        className="scout-report-download"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen((value) => !value)}
      >
        Download Reports
      </button>
      {open ? (
        <div className="scout-report-download-menu" id={menuId} role="menu">
          {terms.length === 0 ? (
            <p>No packing games are recorded for this team yet, so a term report cannot be downloaded.</p>
          ) : (
            <>
              <p>
                {ready
                  ? "Download a term report when this player has two games in that two-month term."
                  : "A term report can be downloaded after two games in a two-month term."}
              </p>
              {error ? <p className="scout-report-download-error">{error}</p> : null}
              <ul>
                {terms.map((term) => (
                  <li key={term.term}>
                    <div>
                      <strong>{term.label}</strong>
                      <span>
                        {term.games} {term.games === 1 ? "game" : "games"}
                        {term.available ? "" : " · needs 2 games"}
                      </span>
                    </div>
                    {term.available ? (
                      <button
                        type="button"
                        className="scout-report-download"
                        disabled={busyTerm === term.term}
                        onClick={() =>
                          downloadTermReportPdf({
                            source,
                            name,
                            side,
                            term,
                            filenameBase,
                            onBusy: setBusyTerm,
                            onError: setError,
                          })
                        }
                      >
                        {busyTerm === term.term ? "Preparing PDF" : "Download"}
                      </button>
                    ) : (
                      <span className="scout-report-download-locked">Locked</span>
                    )}
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      ) : null}
    </div>
  );
}

async function downloadTermReportPdf({
  source,
  name,
  side,
  term,
  filenameBase,
  onBusy,
  onError,
}: {
  source: "seniors" | "youth";
  name: string;
  side: string;
  term: TermOption;
  filenameBase: string;
  onBusy: (term: string | null) => void;
  onError: (message: string | null) => void;
}) {
  onBusy(term.term);
  onError(null);
  const query = new URLSearchParams({ source, name, side, term: term.term });
  try {
    const response = await fetch(`/api/term-coach-report?${query.toString()}`, { credentials: "same-origin" });
    if (!response.ok) {
      const payload = (await response.json().catch(() => null)) as { error?: string } | null;
      throw new Error(payload?.error || "The PDF could not be downloaded.");
    }
    const blob = await response.blob();
    if (blob.type && blob.type !== "application/pdf" && !blob.type.includes("pdf")) {
      throw new Error("The PDF could not be downloaded.");
    }
    const filename =
      filenameFromHeader(response.headers.get("Content-Disposition")) ||
      `${filenameBase} ${term.label}`.replace(/[^\w]+/g, "-").replace(/^-|-$/g, "") + ".pdf";
    const objectUrl = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = objectUrl;
    link.download = filename;
    link.rel = "noopener";
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
  } catch (caught) {
    onError(caught instanceof Error ? caught.message : "The PDF could not be downloaded.");
  } finally {
    onBusy(null);
  }
}

function filenameFromHeader(header: string | null) {
  const match = header?.match(/filename="([^"]+)"/);
  return match?.[1] ?? null;
}
