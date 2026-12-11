import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { CATALOG, PRIMARY_CATEGORIES, measuredRuns, primaryCategory } from '@/lib/catalog';
import { evaluateCompatibility } from '@/lib/hardware/compatibility';
import { COMMON_GPUS, findGpuBySlug } from '@/lib/hardware/gpuData';
import { getHardwareUpgradeLinks } from '@/lib/monetization';
import { pageMeta } from '@/lib/seo';
import { hardwareGpuJsonLd } from '@/lib/structuredData';
import WorkflowCard from '@/components/workflows/WorkflowCard';
import { CloudGpuFallback } from '@/components/monetization/CloudGpuFallback';
import { NewsletterSignup } from '@/components/newsletter/NewsletterSignup';

export const dynamicParams = false;

export function generateStaticParams() {
  return COMMON_GPUS.filter((gpu) => gpu.id !== 'rtx-5080').map((gpu) => ({ slug: gpu.id }));
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const gpu = findGpuBySlug(params.slug);
  if (!gpu || gpu.id === 'rtx-5080') return {};

  const target = { gpu, vramGb: gpu.vramGb };
  const evals = CATALOG.map((w) => evaluateCompatibility(w, target));
  const fitCount = evals.filter(
    (r) =>
      r.state === 'CLOSE_TESTED' ||
      (r.state === 'ESTIMATED' && r.documentedMinimumVram !== null && r.documentedMinimumVram <= gpu.vramGb)
  ).length;
  const overLimitCount = evals.filter(
    (r) => r.documentedMinimumVram !== null && r.documentedMinimumVram > gpu.vramGb
  ).length;

  const description = `ComfyUI compatibility matrix for ${gpu.name}: ${fitCount} workflows fit within ${gpu.vramGb}GB VRAM estimates, ${overLimitCount} exceed VRAM. Compare against RTX 5080 measured baselines.`;
  return pageMeta(`/hardware/${gpu.id}`, `${gpu.shortName} (${gpu.vramGb}GB) ComfyUI Compatibility & Workflows`, description);
}

export default function GpuCompatibilityHubPage({ params }: { params: { slug: string } }) {
  const gpu = findGpuBySlug(params.slug);
  if (!gpu || gpu.id === 'rtx-5080') notFound();

  const target = { gpu, vramGb: gpu.vramGb };
  const evaluated = CATALOG.map((workflow) => ({
    workflow,
    compat: evaluateCompatibility(workflow, target),
    category: primaryCategory(workflow),
    rtx5080Run: measuredRuns(workflow.id),
  }));

  const closeTested = evaluated.filter((e) => e.compat.state === 'CLOSE_TESTED');
  const estimatedFit = evaluated.filter(
    (e) =>
      e.compat.state === 'ESTIMATED' &&
      e.compat.documentedMinimumVram !== null &&
      e.compat.documentedMinimumVram <= gpu.vramGb
  );
  const fitting = [...closeTested, ...estimatedFit];
  const exceeding = evaluated.filter(
    (e) =>
      (e.compat.documentedMinimumVram !== null && e.compat.documentedMinimumVram > gpu.vramGb) ||
      e.compat.state === 'BLOCKED' ||
      e.compat.state === 'TESTED_FAILURE'
  );
  const unknown = evaluated.filter((e) => e.compat.state === 'UNKNOWN');

  const path = `/hardware/${gpu.id}`;
  const description = `ComfyUI workflow compatibility guide for ${gpu.name}: ${fitting.length} workflows fit within ${gpu.vramGb}GB VRAM, ${exceeding.length} exceed VRAM or are blocked.`;
  const structuredData = hardwareGpuJsonLd(gpu, path, description);

  const fittingByCategory = PRIMARY_CATEGORIES.map((cat) => ({
    category: cat,
    items: fitting.filter((item) => item.category === cat.id),
  })).filter((group) => group.items.length > 0);

  const upgradeLinks = getHardwareUpgradeLinks('RTX 5080 16GB GPU');
  const peerGpus = COMMON_GPUS.filter((g) => g.id !== gpu.id).slice(0, 12);

  return (
    <div className="nd-site">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <div className="nd-shell nd-page">
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
          <Link className="nd-text-link" href="/compatibility">
            ← Full Compatibility Matrix
          </Link>
          <span className="nd-subtle">·</span>
          <Link className="nd-text-link" href="/hardware">
            Hardware Hub
          </Link>
          <span className="nd-subtle">·</span>
          <Link className="nd-text-link" href="/hardware/rtx-5080">
            RTX 5080 Testbench Dossier
          </Link>
        </div>

        <header className="nd-section" style={{ marginTop: '1rem' }}>
          <p className="nd-eyebrow">GPU COMPATIBILITY GUIDE · {gpu.vendor.toUpperCase()} {gpu.arch.toUpperCase()}</p>
          <h1>{gpu.name}</h1>
          <p className="nd-lead">
            Evidence-calibrated ComfyUI workflow compatibility for the {gpu.shortName} ({gpu.vramGb}GB VRAM). NeuralDrift separates RTX 5080 physical measurements from catalog memory estimates so you know what fits before downloading multi-gigabyte checkpoints.
          </p>
          {gpu.notes && <p className="nd-subtle">{gpu.notes}</p>}
        </header>

        {/* Hardware Summary & Vendor Caveats */}
        <section className="nd-card nd-card-body" style={{ marginBottom: '2rem' }}>
          <h2 style={{ marginTop: 0 }}>Hardware Profile &amp; Evaluation Summary</h2>
          <dl style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '1rem', margin: '0 0 1.25rem' }}>
            <div>
              <dt style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Dedicated Memory</dt>
              <dd style={{ margin: 0, fontWeight: 700, color: '#f8fafc' }}>{gpu.vramGb} GB VRAM</dd>
            </div>
            <div>
              <dt style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Architecture</dt>
              <dd style={{ margin: 0, fontWeight: 700, color: '#38bdf8' }}>{gpu.arch} · {gpu.generation}</dd>
            </div>
            <div>
              <dt style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Likely Compatible (CUDA)</dt>
              <dd style={{ margin: 0, fontWeight: 700, color: '#fbbf24' }}>{closeTested.length} workflows</dd>
            </div>
            <div>
              <dt style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Estimated Within {gpu.vramGb}GB</dt>
              <dd style={{ margin: 0, fontWeight: 700, color: '#60a5fa' }}>{estimatedFit.length} workflows</dd>
            </div>
            <div>
              <dt style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Exceeds / Blocked</dt>
              <dd style={{ margin: 0, fontWeight: 700, color: '#fb7185' }}>{exceeding.length} workflows</dd>
            </div>
            <div>
              <dt style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Unknown Requirement</dt>
              <dd style={{ margin: 0, fontWeight: 700, color: '#cbd5e1' }}>{unknown.length} workflows</dd>
            </div>
          </dl>

          {gpu.vendor !== 'NVIDIA' && (
            <div
              style={{
                padding: '0.85rem 1rem',
                borderRadius: '8px',
                background: 'rgba(245, 158, 11, 0.08)',
                border: '1px solid rgba(245, 158, 11, 0.3)',
                color: '#fde68a',
                fontSize: '0.85rem',
              }}
            >
              <strong>Cross-backend notice:</strong> NeuralDrift physical tests run on NVIDIA CUDA (RTX 5080).{' '}
              {gpu.vendor === 'AMD'
                ? 'AMD GPUs require ROCm (Linux) or DirectML/ZLUDA; CUDA performance and custom-node support do not transfer directly.'
                : 'Apple Silicon uses Metal/MPS unified memory; FP8 kernels and CUDA-only custom nodes may not run.'}
            </div>
          )}

          <div className="nd-actions" style={{ marginTop: '1rem' }}>
            <Link className="nd-button" href={`/workflows?gpu=${gpu.id}`}>
              Filter catalog for {gpu.shortName} →
            </Link>
            <Link className="nd-button nd-secondary" href={`/compatibility?gpu=${gpu.id}`}>
              Open interactive matrix
            </Link>
            <Link className="nd-text-link" href="/tools/vram-calculator">
              VRAM Calculator →
            </Link>
          </div>
        </section>

        {/* Workflows that fit */}
        <section className="nd-section">
          <h2>Workflows Fitting {gpu.shortName} ({fitting.length})</h2>
          <p className="nd-subtle">
            {gpu.vendor === 'NVIDIA'
              ? `Includes ${closeTested.length} workflows with current RTX 5080 CUDA runs where ${gpu.vramGb}GB meets or exceeds the testbench capacity, plus ${estimatedFit.length} catalog estimates within ${gpu.vramGb}GB.`
              : `Catalog memory estimates within ${gpu.vramGb}GB. Exact runtime and backend compatibility remain unverified on ${gpu.vendor}.`}
          </p>

          {fittingByCategory.map(({ category, items }) => (
            <div key={category.id} style={{ marginTop: '2rem' }}>
              <h3 style={{ marginBottom: '0.75rem' }}>
                {category.label} ({items.length})
              </h3>
              <div className="nd-grid">
                {items.map(({ workflow }) => (
                  <WorkflowCard key={workflow.id} workflow={workflow} targetHardware={target} />
                ))}
              </div>
            </div>
          ))}
        </section>

        {/* Workflows Exceeding VRAM + Cloud GPU Fallback */}
        {exceeding.length > 0 && (
          <section className="nd-section">
            <h2>Workflows Exceeding {gpu.vramGb}GB or Blocked ({exceeding.length})</h2>
            <p className="nd-subtle">
              These pipelines document memory footprints above {gpu.vramGb}GB VRAM or require frontend subgraph expansion. Use quantized/offloaded guides or spin up a 24GB+ cloud pod below.
            </p>
            <div className="nd-card nd-card-body" style={{ overflowX: 'auto', marginTop: '1rem' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.84rem', textAlign: 'left' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid #334155', color: '#94a3b8' }}>
                    <th style={{ padding: '0.55rem' }}>Workflow</th>
                    <th style={{ padding: '0.55rem' }}>Model</th>
                    <th style={{ padding: '0.55rem' }}>Status</th>
                    <th style={{ padding: '0.55rem' }}>RTX 5080 Evidence</th>
                  </tr>
                </thead>
                <tbody>
                  {exceeding.map(({ workflow, compat, rtx5080Run }) => (
                    <tr key={workflow.id} style={{ borderBottom: '1px solid #1e293b' }}>
                      <td style={{ padding: '0.55rem' }}>
                        <Link href={`/workflows/${workflow.id}`} className="nd-text-link">
                          {workflow.title}
                        </Link>
                      </td>
                      <td style={{ padding: '0.55rem', color: '#cbd5e1' }}>{workflow.model}</td>
                      <td style={{ padding: '0.55rem' }}>
                        <span className={`nd-badge nd-badge-${compat.badgeTone}`}>{compat.badgeLabel}</span>
                      </td>
                      <td style={{ padding: '0.55rem', color: '#94a3b8', fontFamily: 'var(--font-ibm-plex-mono), monospace' }}>
                        {rtx5080Run ? `${rtx5080Run.medianSeconds.toFixed(1)}s (16GB)` : 'Not measured'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <CloudGpuFallback selectedVramGb={gpu.vramGb} placement="hardware" />
          </section>
        )}

        {/* Upgrade Comparison for <16GB Cards */}
        {gpu.vramGb < 16 && (
          <section className="nd-card nd-card-body" style={{ marginTop: '2rem', border: '1px solid #334155' }}>
            <p className="nd-eyebrow">UPGRADING FROM {gpu.vramGb}GB VRAM</p>
            <h2 style={{ marginTop: '0.2rem' }}>What stepping up to 16GB (RTX 5080 tier) unlocks</h2>
            <p style={{ color: '#cbd5e1', lineHeight: 1.6 }}>
              Moving from {gpu.vramGb}GB to a 16GB card unlocks {CATALOG.filter((w) => {
                const m = evaluateCompatibility(w, target).documentedMinimumVram;
                return m !== null && m > gpu.vramGb && m <= 16;
              }).length} additional catalog workflows in the 12–16GB tier (including Flux.1 Dev and LTX Video FP8 baselines measured on our RTX 5080 testbench).
            </p>
            <div className="nd-actions" style={{ marginTop: '0.75rem' }}>
              <Link className="nd-button" href="/hardware/rtx-5080">
                Inspect RTX 5080 (16GB) evidence →
              </Link>
              {upgradeLinks.map((link) => (
                <a
                  key={link.id}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="nd-button nd-secondary"
                >
                  {link.label} ({link.merchant}) ↗
                </a>
              ))}
            </div>
            <p className="nd-subtle" style={{ marginTop: '0.6rem', marginBottom: 0 }}>
              {upgradeLinks.some((l) => l.isAffiliate)
                ? 'Hardware upgrade links may include partner/affiliate tags at no extra cost to you.'
                : 'Direct hardware search links (non-affiliate).'}
            </p>
          </section>
        )}

        {/* Compare Other GPUs */}
        <section className="nd-section">
          <h2>Compare Other GPUs</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))', gap: '0.75rem', marginTop: '1rem' }}>
            {peerGpus.map((peer) => (
              <Link
                key={peer.id}
                href={`/hardware/${peer.id}`}
                className="nd-card nd-card-body"
                style={{ textDecoration: 'none', padding: '0.85rem 1rem' }}
              >
                <strong style={{ color: '#f8fafc', display: 'block' }}>{peer.shortName}</strong>
                <span className="nd-subtle" style={{ fontSize: '0.78rem' }}>
                  {peer.vramGb}GB · {peer.arch}
                </span>
              </Link>
            ))}
          </div>
        </section>

        <NewsletterSignup source="hardware" />
      </div>
    </div>
  );
}
