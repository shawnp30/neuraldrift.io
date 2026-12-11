'use client';

import { useState } from 'react';
import type { InstallCommands } from '@/lib/modelFiles';
import { getCloudGpuOptions } from '@/lib/monetization';
import { ANALYTICS_EVENTS, trackEvent } from '@/lib/analytics';

type Tab = 'powershell' | 'bash' | 'cloudPod';

export function WorkflowInstallCommands({
  workflowId,
  workflowTitle,
  commands,
}: {
  workflowId: string;
  workflowTitle: string;
  commands: InstallCommands;
}) {
  const [tab, setTab] = useState<Tab>('powershell');
  const [copied, setCopied] = useState(false);
  const cloudOptions = getCloudGpuOptions();

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(commands[tab]);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API may be unavailable
    }
  }

  return (
    <div className="nd-card nd-card-body" style={{ marginTop: '1.5rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '0.75rem' }}>
        <div>
          <p className="nd-eyebrow" style={{ margin: 0 }}>ONE-COPY MODEL &amp; NODE SETUP</p>
          <h3 style={{ margin: '0.25rem 0 0', fontSize: '1.05rem' }}>
            Install dependencies for {workflowTitle}
          </h3>
        </div>
        <button type="button" className="nd-button" onClick={handleCopy} style={{ padding: '0.45rem 0.9rem', fontSize: '0.8rem' }}>
          {copied ? 'Copied script!' : 'Copy setup script'}
        </button>
      </div>

      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.75rem' }}>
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

      <pre style={{ margin: 0, overflowX: 'auto' }}>{commands[tab]}</pre>

      {tab === 'cloudPod' && cloudOptions.length > 0 && (
        <div style={{ marginTop: '0.85rem', display: 'flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'center' }}>
          <span className="nd-subtle">Need a pod?</span>
          {cloudOptions.slice(0, 2).map((opt) => (
            <a
              key={opt.id}
              href={opt.destinationUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="nd-text-link"
              onClick={() =>
                trackEvent(ANALYTICS_EVENTS.cloudGpuCtaClick, {
                  provider: opt.id,
                  placement: 'workflow_install_script',
                  workflow: workflowId,
                })
              }
            >
              {opt.name} ({opt.referenceHourlyRange}) ↗
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
