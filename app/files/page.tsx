import Link from 'next/link';
import { pageMeta } from '@/lib/seo';
import { MODEL_FILES } from '@/lib/modelFiles';
import { ModelFileDirectory } from '@/components/files/ModelFileDirectory';
import { NewsletterSignup } from '@/components/newsletter/NewsletterSignup';

export const metadata = pageMeta(
  '/files',
  'ComfyUI Model File Paths & Download Directory',
  `Exact ComfyUI folder locations, CLI download commands, and compatible workflows for ${MODEL_FILES.length} checkpoint, diffusion model, text encoder, VAE, LoRA, and upscaler files.`
);

export default function ModelFilesIndexPage() {
  const downloadableCount = MODEL_FILES.filter((m) => Boolean(m.downloadUrl)).length;

  return (
    <div className="nd-site">
      <div className="nd-shell nd-page">
        <header className="nd-section">
          <p className="nd-eyebrow">COMFYUI FILE &amp; FOLDER DIRECTORY</p>
          <h1>Where does each ComfyUI model file go?</h1>
          <p className="nd-lead">
            Look up exact <code>ComfyUI/models/...</code> folder paths, copy one-line PowerShell or Linux download commands, and see which workflows require each file.
          </p>
          <div className="nd-actions">
            <Link className="nd-button" href="/workflows">
              Browse all workflows →
            </Link>
            <Link className="nd-button nd-secondary" href="/guides/model-folders">
              Read folder structure guide
            </Link>
            <span className="nd-subtle">
              {MODEL_FILES.length} tracked model files · {downloadableCount} with verified direct links
            </span>
          </div>
        </header>

        <ModelFileDirectory files={MODEL_FILES} />

        <NewsletterSignup source="model_files" />
      </div>
    </div>
  );
}
