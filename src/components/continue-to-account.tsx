"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { enterParentAccount } from "@/app/membership/actions";

export function ContinueToAccount({ sessionId }: { sessionId: string }) {
  const [missing, setMissing] = useState(false);

  useEffect(() => {
    let cancelled = false;
    enterParentAccount(sessionId).then((result) => {
      if (!cancelled && result === "missing") setMissing(true);
    });
    return () => {
      cancelled = true;
    };
  }, [sessionId]);

  if (missing) {
    return (
      <p className="mt-5 text-base leading-7 text-muted">
        The payment is saved. Set a password from{" "}
        <Link href="/login/player" className="font-semibold text-brand underline">
          Player login
        </Link>{" "}
        with the same email and phone, and your players will be there.
      </p>
    );
  }

  return <p className="mt-5 text-base leading-7 text-muted">Opening your account…</p>;
}
