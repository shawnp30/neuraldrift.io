'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import type { ModelFileEntry } from '@/lib/modelFiles';

export function ModelFileDirectory({ files }: { files: ModelFileEntry[] }) {
  const [query, setQuery] = useState('');
  const [selectedFolder, setSelectedFolder] = useState('all');

  const folders = useMemo(() => {
    const counts = new Map<string, number>();
    for (const f of files) {
      counts.set(f.folderCategory, (counts.get(f.folderCategory) || 0) + 1);
    }
    return [...counts.entries()].sort((a, b) => b[1] - a[1]);
  }, [files]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return files.filter((item) => {
      if (selectedFolder !== 'all' && item.folderCategory !== selectedFolder) return false;
      if (!q) return true;
      return (
        item.file.toLowerCase().includes(q) ||
        item.dir.toLowerCase().includes(q) ||
        item.folderCategory.toLowerCase().includes(q)
      );
    });
  }, [files, query, selectedFolder]);

  return (
    <section className="nd-section">
      <div className="nd-card nd-filters" style={{ marginBottom: '1.5rem' }}>
        <div className="nd-search" style={{ flex: '1 1 280px' }}>
          <label htmlFor="model-file-search">Find a missing .safetensors or .ckpt filename</label>
          <input
            id="model-file-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Try flux1-dev, t5xxl_fp16, sd_xl_base, ae.safetensors…"
          />
        </div>
      </div>

      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1.5rem' }}>
        <button
          type="button"
          onClick={() => setSelectedFolder('all')}
          className={`nd-button ${selectedFolder === 'all' ? '' : 'nd-secondary'}`}
          style={{ padding: '0.4rem 0.85rem', fontSize: '0.78rem' }}
        >
          All folders ({files.length})
        </button>
        {folders.map(([folder, count]) => (
          <button
            key={folder}
            type="button"
            onClick={() => setSelectedFolder(folder)}
            className={`nd-button ${selectedFolder === folder ? '' : 'nd-secondary'}`}
            style={{ padding: '0.4rem 0.85rem', fontSize: '0.78rem' }}
          >
            {folder} ({count})
          </button>
        ))}
      </div>

      <p className="nd-subtle" style={{ marginBottom: '1rem' }}>
        Showing {filtered.length} of {files.length} model files extracted from NeuralDrift ComfyUI workflows.
      </p>

      <div className="nd-card nd-card-body" style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.84rem', textAlign: 'left' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid #334155', color: '#94a3b8' }}>
              <th style={{ padding: '0.6rem' }}>Filename</th>
              <th style={{ padding: '0.6rem' }}>Exact ComfyUI Folder</th>
              <th style={{ padding: '0.6rem' }}>Used In</th>
              <th style={{ padding: '0.6rem' }}>Source</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((item) => (
              <tr key={item.slug} style={{ borderBottom: '1px solid #1e293b' }}>
                <td style={{ padding: '0.6rem' }}>
                  <Link href={`/files/${item.slug}`} className="nd-text-link" style={{ fontWeight: 600 }}>
                    {item.file}
                  </Link>
                </td>
                <td style={{ padding: '0.6rem' }}>
                  <code style={{ fontSize: '0.78rem', color: '#5eead4' }}>{item.dir}</code>
                </td>
                <td style={{ padding: '0.6rem', color: '#cbd5e1' }}>
                  {item.workflowIds.length} {item.workflowIds.length === 1 ? 'workflow' : 'workflows'}
                  {item.testedWorkflowCount > 0 && (
                    <span className="nd-badge nd-badge-emerald" style={{ marginLeft: '0.5rem', fontSize: '0.65rem' }}>
                      {item.testedWorkflowCount} TESTED
                    </span>
                  )}
                </td>
                <td style={{ padding: '0.6rem' }}>
                  <Link href={`/files/${item.slug}`} className="nd-text-link" style={{ fontSize: '0.78rem' }}>
                    {item.downloadUrl ? 'Path & CLI →' : 'Folder & details →'}
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
