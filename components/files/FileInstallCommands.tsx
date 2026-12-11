'use client';

import { useState } from 'react';
import type { InstallCommands } from '@/lib/modelFiles';

type Tab = 'powershell' | 'bash' | 'cloudPod';

export function FileInstallCommands({
  file,
  dir,
  commands,
}: {
  file: string;
  dir: string;
  commands: InstallCommands | null;
}) {
  const [tab, setTab] = useState<Tab>('powershell');
  const [copiedPath, setCopiedPath] = useState(false);
  const [copiedCmd, setCopiedCmd] = useState(false);

  async function copyText(text: string, which: 'path' | 'cmd') {
    try {
      await navigator.clipboard.writeText(text);
      if (which === 'path') {
        setCopiedPath(true);
        setTimeout(() => setCopiedPath(false), 2000);
      } else {
        setCopiedCmd(true);
        setTimeout(() => setCopiedCmd(false), 2000);
      }
    } catch {
      // Clipboard API may be unavailable in non-HTTPS contexts
    }
  }

  return (
    <section className="nd-card nd-card-body" style={{ marginTop: '1.5rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
        <div>
          <p className="nd-eyebrow" style={{ margin: 0 }}>EXACT COMFYUI FOLDER PLACEMENT</p>
          <p style={{ margin: '0.35rem 0 0', fontSize: '0.95rem' }}>
            Place <code style={{ color: '#f8fafc' }}>{file}</code> inside:
          </p>
        </div>
        <button
          type="button"
          className="nd-button nd-secondary"
          onClick={() => copyText(dir, 'path')}
        >
          {copiedPath ? 'Folder path copied!' : 'Copy folder path'}
        </button>
      </div>

      <pre style={{ marginTop: '0.75rem', marginBottom: commands ? '1.25rem' : 0 }}>
        {dir}
      </pre>

      {commands && (
        <>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '0.75rem' }}>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              {(
                [
                  ['powershell', 'Windows PowerShell'],
                  ['bash', 'Linux / macOS'],
                  ['cloudPod', 'RunPod / Cloud Pod'],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setTab(key)}
                  className={`nd-button ${tab === key ? '' : 'nd-secondary'}`}
                  style={{ padding: '0.4rem 0.85rem', fontSize: '0.78rem' }}
                >
                  {label}
                </button>
              ))}
            </div>
            <button
              type="button"
              className="nd-button"
              style={{ padding: '0.45rem 0.9rem', fontSize: '0.78rem' }}
              onClick={() => copyText(commands[tab], 'cmd')}
            >
              {copiedCmd ? 'Command copied!' : 'Copy download command'}
            </button>
          </div>
          <pre style={{ margin: 0, overflowX: 'auto' }}>{commands[tab]}</pre>
        </>
      )}
    </section>
  );
}
