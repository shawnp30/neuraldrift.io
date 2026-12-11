import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { CATALOG } from '@/lib/catalog';
import {
  buildFileInstallCommands,
  getModelFileBySlug,
  MODEL_FILES,
} from '@/lib/modelFiles';
import { pageMeta } from '@/lib/seo';
import { modelFileJsonLd } from '@/lib/structuredData';
import WorkflowCard from '@/components/workflows/WorkflowCard';
import { FileInstallCommands } from '@/components/files/FileInstallCommands';
import { CloudGpuFallback } from '@/components/monetization/CloudGpuFallback';
import { NewsletterSignup } from '@/components/newsletter/NewsletterSignup';

export const dynamicParams = false;

export function generateStaticParams() {
  return MODEL_FILES.map((m) => ({ slug: m.slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const entry = getModelFileBySlug(params.slug);
  if (!entry) return {};
  return pageMeta(
    `/files/${entry.slug}`,
    `${entry.file} — ComfyUI Folder Path & Download`,
    `Exact ComfyUI folder path (${entry.dir}), CLI download commands, and ${entry.workflowIds.length} compatible workflows using ${entry.file}.`
  );
}

export default function ModelFileDetailPage({ params }: { params: { slug: string } }) {
  const entry = getModelFileBySlug(params.slug);
  if (!entry) notFound();

  const workflows = entry.workflowIds
    .map((id) => CATALOG.find((w) => w.id === id))
    .filter((w): w is NonNullable<typeof w> => Boolean(w));
  const commands = buildFileInstallCommands(entry.file, entry.dir, entry.downloadUrl);
  const relatedFiles = MODEL_FILES.filter(
    (m) => m.slug !== entry.slug && m.folderCategory === entry.folderCategory
  ).slice(0, 8);
  const structuredData = modelFileJsonLd(entry);

  return (
    <div className="nd-site">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <div className="nd-shell nd-page">
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
          <Link className="nd-text-link" href="/files">
            ← All model files
          </Link>
          <span className="nd-subtle">·</span>
          <Link className="nd-text-link" href="/guides/model-folders">
            ComfyUI folder guide
          </Link>
        </div>

        <header className="nd-section" style={{ marginTop: '1rem' }}>
          <p className="nd-eyebrow">COMFYUI MODEL FILE · {entry.folderCategory.toUpperCase()}</p>
          <h1 style={{ wordBreak: 'break-word' }}>{entry.file}</h1>
          <p className="nd-lead">
            Required by {workflows.length} {workflows.length === 1 ? 'workflow' : 'workflows'} in the NeuralDrift catalog
            {entry.testedWorkflowCount > 0
              ? ` (${entry.testedWorkflowCount} execution-tested on RTX 5080).`
              : '.'}
          </p>
          <div className="nd-actions">
            {entry.downloadUrl ? (
              <a
                href={entry.downloadUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="nd-button"
              >
                Download from upstream source ↗
              </a>
            ) : (
              <span className="nd-badge nd-badge-amber">
                Exact upstream download source still needs confirmation
              </span>
            )}
            <Link className="nd-button nd-secondary" href="/workflows">
              Browse workflow catalog
            </Link>
          </div>
        </header>

        <FileInstallCommands file={entry.file} dir={entry.dir} commands={commands} />

        <section className="nd-section">
          <h2>Workflows Using {entry.file} ({workflows.length})</h2>
          <p className="nd-subtle">
            Each workflow below loads <code>{entry.file}</code> from <code>{entry.dir}</code>. Check the workflow&apos;s compatibility inspector before running locally.
          </p>
          <div className="nd-grid" style={{ marginTop: '1rem' }}>
            {workflows.map((workflow) => (
              <WorkflowCard key={workflow.id} workflow={workflow} />
            ))}
          </div>
        </section>

        <section className="nd-card nd-card-body nd-prose" style={{ marginTop: '2rem' }}>
          <h2 style={{ marginTop: 0 }}>Troubleshooting Missing File Errors</h2>
          <ul>
            <li>
              <strong>Loader shows old or missing filename:</strong> Verify the file sits directly in{' '}
              <code>{entry.dir}</code> with the exact filename <code>{entry.file}</code>, then refresh ComfyUI (<code>R</code> or reload browser).
            </li>
            <li>
              <strong>Wrong folder category:</strong> Checkpoints vs diffusion UNET models vs text encoders belong in distinct subfolders.{' '}
              <Link href="/guides/model-folders" className="nd-text-link">
                Read the full folder reference →
              </Link>
            </li>
            <li>
              <strong>Out of VRAM (OOM) after loading:</strong> Inspect your card&apos;s compatibility in our{' '}
              <Link href="/compatibility" className="nd-text-link">
                GPU Compatibility Matrix
              </Link>{' '}
              or check <Link href="/guides/gpu-errors" className="nd-text-link">GPU Error Fixes</Link>.
            </li>
          </ul>
        </section>

        <CloudGpuFallback placement="model_file" />

        {relatedFiles.length > 0 && (
          <section className="nd-section">
            <h2>Other Files in {entry.folderCategory}</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '0.75rem', marginTop: '1rem' }}>
              {relatedFiles.map((item) => (
                <Link
                  key={item.slug}
                  href={`/files/${item.slug}`}
                  className="nd-card nd-card-body"
                  style={{ textDecoration: 'none', padding: '0.85rem 1rem' }}
                >
                  <strong style={{ color: '#f8fafc', display: 'block', wordBreak: 'break-word', fontSize: '0.9rem' }}>
                    {item.file}
                  </strong>
                  <span className="nd-subtle" style={{ fontSize: '0.76rem' }}>
                    {item.workflowIds.length} {item.workflowIds.length === 1 ? 'workflow' : 'workflows'}
                  </span>
                </Link>
              ))}
            </div>
          </section>
        )}

        <NewsletterSignup source="model_files" />
      </div>
    </div>
  );
}
