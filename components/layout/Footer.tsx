"use client";

import Link from "next/link";
import React from "react";

export function Footer() {
  return (
    <footer className="border-t border-[#1a1e2e] py-12 bg-[#06080d]">
      <div className="mx-auto max-w-[1320px] px-6 md:px-12 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-[2fr_1fr_1fr_1fr] gap-12">
          {/* Brand Col */}
          <div className="flex flex-col">
            <Link
              href="/"
              className="flex items-center gap-3 text-white no-underline group"
            >
              <div className="relative flex h-8 w-8 items-center justify-center">
                <svg viewBox="0 0 32 32" fill="none" className="w-full h-full">
                  <circle cx="16" cy="16" r="5" fill="#00e5a0" opacity=".8" />
                  <circle
                    cx="16"
                    cy="16"
                    r="9"
                    stroke="#00e5a0"
                    strokeWidth="1"
                    strokeDasharray="3 3"
                    opacity=".3"
                    className="group-hover:animate-spin-slow origin-center"
                  />
                </svg>
              </div>
              <span className="font-[family-name:var(--font-syne)] text-[0.95rem] font-[800] uppercase tracking-[0.12em]">
                Neural<span className="text-[#00e5a0]">Drift</span>
              </span>
            </Link>
            <p className="text-sm text-[#a8b0c4] leading-relaxed mt-4 max-w-[300px] font-mono">
              Find ComfyUI workflows for your GPU. Browse workflows, read setup guides, and check hardware compatibility.
            </p>
          </div>

          {/* Links Col 1 */}
          <div className="flex flex-col">
            <h4 className="font-[family-name:var(--font-syne)] font-[600] text-[0.75rem] tracking-[0.06em] uppercase text-[#c8ccd8] mb-4">
              Workflows &amp; Hardware
            </h4>
            <Link href="/workflows" className="block text-[0.8rem] text-[#a8b0c4] py-1.5 hover:text-[#22d3ee] transition-colors duration-200">Browse catalog</Link>
            <Link href="/compatibility" className="block text-[0.8rem] text-[#a8b0c4] py-1.5 hover:text-[#22d3ee] transition-colors duration-200">GPU compatibility</Link>
            <Link href="/hardware" className="block text-[0.8rem] text-[#a8b0c4] py-1.5 hover:text-[#22d3ee] transition-colors duration-200">Hardware hub</Link>
            <Link href="/hardware/rtx-5080" className="block text-[0.8rem] text-[#a8b0c4] py-1.5 hover:text-[#22d3ee] transition-colors duration-200">RTX 5080 evidence</Link>
            <Link href="/files" className="block text-[0.8rem] text-[#a8b0c4] py-1.5 hover:text-[#22d3ee] transition-colors duration-200">Model file paths</Link>
            <Link href="/tools/vram-calculator" className="block text-[0.8rem] text-[#a8b0c4] py-1.5 hover:text-[#22d3ee] transition-colors duration-200">VRAM calculator</Link>
          </div>

          {/* Links Col 2 */}
          <div className="flex flex-col">
            <h4 className="font-[family-name:var(--font-syne)] font-[600] text-[0.75rem] tracking-[0.06em] uppercase text-[#c8ccd8] mb-4">
              Guides &amp; Lab
            </h4>
            <Link href="/guides" className="block text-[0.8rem] text-[#a8b0c4] py-1.5 hover:text-[#22d3ee] transition-colors duration-200">All guides</Link>
            <Link href="/tutorials" className="block text-[0.8rem] text-[#a8b0c4] py-1.5 hover:text-[#22d3ee] transition-colors duration-200">Video tutorials</Link>
            <Link href="/lab" className="block text-[0.8rem] text-[#a8b0c4] py-1.5 hover:text-[#22d3ee] transition-colors duration-200">NeuralDrift Lab</Link>
            <Link href="/guides/installation" className="block text-[0.8rem] text-[#a8b0c4] py-1.5 hover:text-[#22d3ee] transition-colors duration-200">ComfyUI installation</Link>
            <Link href="/guides/model-folders" className="block text-[0.8rem] text-[#a8b0c4] py-1.5 hover:text-[#22d3ee] transition-colors duration-200">Model folder guide</Link>
            <Link href="https://docs.comfy.org/" target="_blank" rel="noopener noreferrer" className="block text-[0.8rem] text-[#a8b0c4] py-1.5 hover:text-[#22d3ee] transition-colors duration-200">ComfyUI docs (official)</Link>
          </div>

          {/* Links Col 3 */}
          <div className="flex flex-col">
            <h4 className="font-[family-name:var(--font-syne)] font-[600] text-[0.75rem] tracking-[0.06em] uppercase text-[#c8ccd8] mb-4">
              Project
            </h4>
            <Link href="/newsletter" className="block text-[0.8rem] text-[#a8b0c4] py-1.5 hover:text-[#22d3ee] transition-colors duration-200">NeuralDrift Weekly</Link>
            <Link href="/about" className="block text-[0.8rem] text-[#a8b0c4] py-1.5 hover:text-[#22d3ee] transition-colors duration-200">About &amp; Sponsorships</Link>
            <Link href="https://github.com/shawnp30/neuraldrift.io" target="_blank" rel="noopener noreferrer" className="block text-[0.8rem] text-[#a8b0c4] py-1.5 hover:text-[#22d3ee] transition-colors duration-200">GitHub</Link>
            <Link href="/privacy" className="block text-[0.8rem] text-[#a8b0c4] py-1.5 hover:text-[#22d3ee] transition-colors duration-200">Privacy</Link>
            <Link href="/terms" className="block text-[0.8rem] text-[#a8b0c4] py-1.5 hover:text-[#22d3ee] transition-colors duration-200">Terms</Link>
          </div>
        </div>

        <div className="mt-10 pt-5 border-t border-[#1a1e2e] flex flex-col md:flex-row justify-between items-center text-[0.7rem] text-[#9ca6ba] gap-4">
          <span>© {new Date().getFullYear()} NeuralDrift. All rights reserved.</span>
          <div className="flex gap-4">
            <Link href="/compatibility" className="hover:text-[#22d3ee] transition-colors duration-200">Compatibility methodology</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

