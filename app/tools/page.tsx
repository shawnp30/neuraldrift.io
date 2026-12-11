import Link from "next/link";

const TOOLS = [
  {
    href: "/tools/vram-calculator",
    icon: "🖥️",
    title: "VRAM Calculator",
    desc: "Estimate VRAM needs for image, video, audio, and LLM models against your GPU.",
  },
  {
    href: "/files",
    icon: "📁",
    title: "Model File Path Directory",
    desc: "Look up exact ComfyUI/models/... folders and copy one-line PowerShell or Linux download scripts.",
  },
  {
    href: "/tools/caption-generator",
    icon: "💬",
    title: "Caption Generator",
    desc: "Auto-caption training datasets using WD14, BLIP2, or LLaVA.",
  },
  {
    href: "/compatibility",
    icon: "⚡",
    title: "GPU Compatibility Matrix",
    desc: "Check 50 ComfyUI workflows against RTX 5080 physical runs and VRAM estimates.",
  },
];

export default function ToolsPage() {
  return (
    <main className="pt-28 pb-20 px-6 md:px-10 max-w-7xl mx-auto">
      <p className="font-mono text-xs text-accent tracking-widest uppercase mb-4">{"// Tools"}</p>
      <h1 className="font-syne text-4xl md:text-5xl font-black tracking-tight text-white mb-4">Builder Utilities.</h1>
      <p className="text-muted max-w-lg leading-relaxed mb-12">
        Free tools for local AI builders — VRAM calculators, exact model folder paths, dataset captioning, and GPU compatibility checks.
      </p>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        {TOOLS.map((t) => (
          <Link
            key={t.href}
            href={t.href}
            className="bg-card border border-border rounded-lg p-7 block hover:-translate-y-1 hover:border-accent/30 transition-all duration-200"
          >
            <span className="text-3xl block mb-4">{t.icon}</span>
            <h2 className="font-syne text-base font-bold text-white mb-2">{t.title}</h2>
            <p className="text-sm text-muted leading-relaxed">{t.desc}</p>
          </Link>
        ))}
      </div>
    </main>
  );
}
