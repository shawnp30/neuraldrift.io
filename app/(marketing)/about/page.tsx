import Link from "next/link";
import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { NewsletterSignup } from "@/components/newsletter/NewsletterSignup";

export const metadata: Metadata = pageMeta(
  "/about",
  "About NeuralDrift — Verification Standards & Sponsorships",
  "How NeuralDrift verifies ComfyUI workflows and local AI benchmarks on real hardware, plus our affiliate disclosure and B2B sponsorship standards."
);

export default function AboutPage() {
  return (
    <div className="nd-site">
      <div className="nd-shell nd-page">
        <header className="nd-section">
          <p className="nd-eyebrow">ABOUT NEURALDRIFT</p>
          <h1>Evidence-backed local AI infrastructure.</h1>
          <p className="nd-lead">
            NeuralDrift tests ComfyUI workflows, local audio runtimes, and inference workloads on physical hardware so builders know what fits their GPU before downloading 20+ GB of weights.
          </p>
          <div className="nd-actions">
            <Link className="nd-button" href="/lab">
              Explore NeuralDrift Lab →
            </Link>
            <Link className="nd-button nd-secondary" href="/compatibility">
              GPU Compatibility Matrix
            </Link>
            <Link className="nd-text-link" href="/files">
              Model file paths →
            </Link>
          </div>
        </header>

        <section className="nd-grid nd-section">
          <article className="nd-card nd-card-body">
            <p className="nd-eyebrow">VERIFICATION STANDARD</p>
            <h2>5-Level Validation &amp; Visible Failures</h2>
            <p>
              Every catalog workflow is checked from JSON schema and DAG connectivity through physical cold-start execution with device-wide <code>nvidia-smi</code> memory sampling. When a run fails, is blocked by frontend subgraphs, or requires an FP8 optimization, we publish the exact failure and changed settings instead of hiding them.
            </p>
            <Link className="nd-text-link" href="/hardware/rtx-5080">
              Inspect RTX 5080 evidence dossier →
            </Link>
          </article>

          <article className="nd-card nd-card-body">
            <p className="nd-eyebrow">COMMERCIAL TRANSPARENCY</p>
            <h2>Affiliate &amp; Partner Disclosure</h2>
            <p>
              Workflow JSONs, model path guides, and benchmark records are free without an account. To keep testing independent, NeuralDrift may earn commissions from clearly labeled cloud GPU referral links (such as RunPod, Vast.ai, or RunComfy) or hardware build links. Sponsorships never buy placement in compatibility verdicts or benchmark numbers.
            </p>
            <Link className="nd-text-link" href="/privacy">
              Read privacy policy →
            </Link>
          </article>
        </section>

        <section className="nd-card nd-card-body nd-section">
          <p className="nd-eyebrow">B2B SPONSORSHIPS &amp; TESTBENCHES</p>
          <h2>Sponsor NeuralDrift Weekly or Hardware Verification</h2>
          <p style={{ maxWidth: "70ch", lineHeight: 1.65 }}>
            Cloud GPU providers, workstation builders, and local inference runtime teams can sponsor issues of <em>NeuralDrift Weekly</em> or provide hardware/credit grants for reproducible benchmark runs. Every sponsored test uses the same locked workload definitions, SHA-256 artifact hashes, and errata policy as self-funded runs.
          </p>
          <div className="nd-actions">
            <Link className="nd-button" href="/newsletter">
              View NeuralDrift Weekly →
            </Link>
            <a
              className="nd-button nd-secondary"
              href="https://github.com/shawnp30/neuraldrift.io"
              target="_blank"
              rel="noopener noreferrer"
            >
              Open an issue on GitHub ↗
            </a>
          </div>
        </section>

        <NewsletterSignup source="homepage" />
      </div>
    </div>
  );
}
