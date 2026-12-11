"use client";

import {
  estimateCloudRunCost,
  getActiveOffer,
  getCloudGpuOptions,
} from "@/lib/monetization";
import { ANALYTICS_EVENTS, trackEvent } from "@/lib/analytics";

export interface CloudGpuFallbackProps {
  workflowTitle?: string;
  requiredVramGb?: number | null;
  selectedVramGb?: number;
  measuredSeconds?: number | null;
  placement?: string;
  compact?: boolean;
}

export function CloudGpuFallback({
  workflowTitle,
  requiredVramGb,
  selectedVramGb,
  measuredSeconds,
  placement = "general",
  compact = false,
}: CloudGpuFallbackProps) {
  const customOffer = getActiveOffer("cloud_gpu");
  const options = getCloudGpuOptions();
  const hasAffiliate = Boolean(customOffer?.active) || options.some((opt) => opt.isAffiliate);
  const runpodRate = options[0]?.referenceRateMidUsd ?? 0.45;
  const costRef =
    measuredSeconds && measuredSeconds > 0
      ? estimateCloudRunCost(measuredSeconds, runpodRate)
      : null;

  const heading =
    requiredVramGb && selectedVramGb && selectedVramGb < requiredVramGb
      ? `Exceeds ${selectedVramGb}GB VRAM — Run ${workflowTitle ? "this workflow" : "it"} on Cloud GPUs`
      : workflowTitle
      ? `Need more VRAM for ${workflowTitle}?`
      : "Need more VRAM? Run ComfyUI on Cloud GPUs";

  const subcopy =
    requiredVramGb && selectedVramGb && selectedVramGb < requiredVramGb
      ? `Documented memory requirement is ${requiredVramGb}GB+, above your ${selectedVramGb}GB selection. Rent a 24GB–48GB GPU by the minute instead of hitting OOM errors.`
      : "Spin up a 24GB–80GB cloud GPU pod or managed ComfyUI workspace when local VRAM or model disk space is tight.";

  return (
    <aside
      className="nd-card nd-card-body"
      aria-label="Cloud GPU fallback options"
      style={{
        marginTop: compact ? "1rem" : "1.5rem",
        background: "linear-gradient(180deg, rgba(16, 26, 44, 0.92) 0%, rgba(11, 18, 30, 0.92) 100%)",
        border: "1px solid rgba(56, 189, 248, 0.28)",
      }}
    >
      <p className="nd-eyebrow" style={{ color: "#38bdf8", marginTop: 0 }}>
        CLOUD GPU OPTION · NO LOCAL OOM
      </p>
      <h3 style={{ margin: "0.25rem 0 0.5rem", fontSize: compact ? "1.05rem" : "1.2rem", color: "#f8fafc" }}>
        {heading}
      </h3>
      <p style={{ margin: "0 0 0.9rem", color: "#cbd5e1", fontSize: "0.88rem", lineHeight: 1.55 }}>
        {subcopy}
      </p>

      {costRef && (
        <p
          className="nd-subtle"
          style={{
            margin: "0 0 1rem",
            padding: "0.55rem 0.8rem",
            borderRadius: "6px",
            background: "rgba(56, 189, 248, 0.08)",
            border: "1px solid rgba(56, 189, 248, 0.2)",
            color: "#bae6fd",
            fontSize: "0.8rem",
          }}
        >
          Reference estimate based on {measuredSeconds!.toFixed(1)}s measured RTX 5080 runtime at ~$
          {runpodRate.toFixed(2)}/hr: ~${costRef.perRunUsd.toFixed(4)}/run (~$
          {costRef.per100RunsUsd.toFixed(2)} per 100 runs, excluding pod startup/model download time).
        </p>
      )}

      {customOffer && (
        <div style={{ marginBottom: "0.9rem" }}>
          <a
            className="nd-button"
            href={customOffer.destinationUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() =>
              trackEvent(ANALYTICS_EVENTS.cloudGpuCtaClick, {
                offerId: customOffer.id,
                provider: customOffer.merchant,
                placement,
              })
            }
          >
            Run on {customOffer.merchant} →
          </a>
        </div>
      )}

      <div
        style={{
          display: "grid",
          gridTemplateColumns: compact ? "1fr" : "repeat(auto-fit, minmax(210px, 1fr))",
          gap: "0.75rem",
        }}
      >
        {options.map((opt) => (
          <a
            key={opt.id}
            href={opt.destinationUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() =>
              trackEvent(ANALYTICS_EVENTS.cloudGpuCtaClick, {
                provider: opt.id,
                placement,
                workflow: workflowTitle,
              })
            }
            style={{
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              gap: "0.45rem",
              padding: "0.85rem 1rem",
              borderRadius: "8px",
              background: "#0a111e",
              border: "1px solid #26364d",
              textDecoration: "none",
            }}
          >
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.5rem" }}>
                <strong style={{ color: "#f8fafc", fontSize: "0.95rem" }}>{opt.name}</strong>
                <span style={{ color: "#5eead4", fontSize: "0.75rem", fontFamily: "var(--font-ibm-plex-mono), monospace" }}>
                  Launch ↗
                </span>
              </div>
              <p style={{ margin: "0.25rem 0 0", fontSize: "0.78rem", color: "#94a3b8", lineHeight: 1.45 }}>
                {opt.bestFor}
              </p>
            </div>
            <span
              style={{
                fontSize: "0.74rem",
                color: "#38bdf8",
                fontFamily: "var(--font-ibm-plex-mono), monospace",
              }}
            >
              {opt.referenceHourlyRange}
            </span>
          </a>
        ))}
      </div>

      <p className="nd-subtle" style={{ marginTop: "0.85rem", marginBottom: 0, fontSize: "0.74rem" }}>
        {hasAffiliate
          ? "Disclosure: Some cloud links may be partner/affiliate links at no extra cost to you. Public hourly rates are reference estimates and vary by GPU availability."
          : "Direct reference links (non-affiliate). Public hourly rates are reference estimates and vary by region and GPU availability."}
      </p>
    </aside>
  );
}
