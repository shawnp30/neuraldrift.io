"use client";

import { useState } from "react";
import { ANALYTICS_EVENTS, trackEvent } from "@/lib/analytics";

export function PremiumPackInterest({ packName }: { packName: string }) {
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "invalid" | "error">("idle");
  const configured = process.env.NEXT_PUBLIC_NEWSLETTER_PROVIDER === "kit";

  async function handleJoin(e: React.FormEvent) {
    e.preventDefault();
    if (status === "loading") return;
    trackEvent(ANALYTICS_EVENTS.premiumPackInterest, { product: packName, step: "submit" });
    if (!email.includes("@")) {
      setStatus("invalid");
      return;
    }
    if (!configured) {
      setStatus("success");
      setEmail("");
      return;
    }
    setStatus("loading");
    try {
      const response = await fetch("/api/newsletter/subscribe", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email, source: "packs" }),
      });
      if (!response.ok) {
        setStatus(response.status === 400 ? "invalid" : "error");
        return;
      }
      setStatus("success");
      setEmail("");
    } catch {
      setStatus("error");
    }
  }

  return (
    <div style={{ marginTop: "0.75rem" }}>
      {!open ? (
        <button
          type="button"
          className="nd-button nd-secondary"
          onClick={() => {
            setOpen(true);
            trackEvent(ANALYTICS_EVENTS.premiumPackInterest, { product: packName, step: "open" });
          }}
        >
          Notify me when packs launch
        </button>
      ) : status === "success" ? (
        <p className="nd-subtle" style={{ color: "#34d399", margin: 0 }}>
          {configured
            ? `You're on the early-access list for ${packName}.`
            : `Interest recorded for ${packName}. Direct pack launch updates will be announced on NeuralDrift Weekly.`}
        </p>
      ) : (
        <form onSubmit={handleJoin} className="nd-actions" style={{ marginTop: "0.5rem" }}>
          <label className="sr-only" htmlFor="pack-waitlist-email">
            Email for pack launch notification
          </label>
          <input
            id="pack-waitlist-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            style={{ minWidth: "13rem" }}
          />
          <button type="submit" className="nd-button" disabled={status === "loading"}>
            {status === "loading" ? "Joining..." : "Join waitlist →"}
          </button>
        </form>
      )}
      {status === "invalid" && (
        <p role="alert" className="nd-subtle" style={{ color: "#fb7185", marginTop: "0.35rem" }}>
          Enter a valid email address.
        </p>
      )}
      {status === "error" && (
        <p role="alert" className="nd-subtle" style={{ color: "#fb7185", marginTop: "0.35rem" }}>
          Could not save waitlist request. Please try again.
        </p>
      )}
    </div>
  );
}
