"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { TermOption } from "@/data/term-coach-report";

export function CoachReportDownloads({
  terms,
  filenameBase,
}: {
  terms: TermOption[];
  filenameBase: string;
}) {
  const [open, setOpen] = useState(false);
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
                        onClick={() => downloadTermReport(term, filenameBase)}
                      >
                        Download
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

function downloadTermReport(term: TermOption, filenameBase: string) {
  const reports = document.querySelectorAll<HTMLElement>(".scout-report");
  reports.forEach((report) => {
    report.classList.toggle("is-print-target", report.dataset.term === term.term);
  });
  document.body.classList.add("is-printing-term-report");
  const previous = document.title;
  document.title = `${filenameBase} ${term.label}`.replace(/[^\w]+/g, "-").replace(/^-|-$/g, "");
  const restore = () => {
    document.title = previous;
    document.body.classList.remove("is-printing-term-report");
    reports.forEach((report) => report.classList.remove("is-print-target"));
    window.removeEventListener("afterprint", restore);
  };
  window.addEventListener("afterprint", restore);
  window.print();
}
