import { CATALOG, hasCurrentRun, WORKFLOW_ASSETS, type WorkflowAsset } from '@/lib/catalog';

export interface ModelFileEntry {
  slug: string;
  file: string;
  dir: string;
  folderCategory: string;
  downloadUrl: string | null;
  workflowIds: string[];
  testedWorkflowCount: number;
}

export const CUSTOM_NODE_REPOS: Record<string, string> = {
  ADE_AnimateDiffLoaderWithContext: 'https://github.com/Kosinkadink/ComfyUI-AnimateDiff-Evolved',
  VHS_VideoCombine: 'https://github.com/Kosinkadink/ComfyUI-VideoHelperSuite',
};

function toSlug(file: string): string {
  return file
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

function extractFolderCategory(dir: string): string {
  const cleaned = dir.replace(/^ComfyUI\/models\//i, '').replace(/\/+$/, '');
  if (!cleaned || cleaned === dir.replace(/\/+$/, '')) return 'other';
  return cleaned.split('/')[0] || 'other';
}

function buildModelFiles(): ModelFileEntry[] {
  const byFile = new Map<
    string,
    {
      file: string;
      dir: string;
      downloadUrl: string | null;
      workflowIds: Set<string>;
    }
  >();

  for (const workflow of CATALOG) {
    const asset = WORKFLOW_ASSETS[workflow.id];
    if (!asset) continue;
    for (const model of asset.models) {
      const existing = byFile.get(model.file);
      if (existing) {
        existing.workflowIds.add(workflow.id);
        if (!existing.downloadUrl && model.downloadUrl) {
          existing.downloadUrl = model.downloadUrl;
        }
      } else {
        byFile.set(model.file, {
          file: model.file,
          dir: model.dir,
          downloadUrl: model.downloadUrl,
          workflowIds: new Set([workflow.id]),
        });
      }
    }
  }

  const usedSlugs = new Set<string>();
  const rawEntries = [...byFile.values()].sort(
    (a, b) => b.workflowIds.size - a.workflowIds.size || a.file.localeCompare(b.file)
  );

  return rawEntries.map((item) => {
    const baseSlug = toSlug(item.file) || 'model-file';
    let slug = baseSlug;
    let suffix = 2;
    while (usedSlugs.has(slug)) {
      slug = `${baseSlug}-${suffix}`;
      suffix += 1;
    }
    usedSlugs.add(slug);

    const workflowIds = [...item.workflowIds].sort((a, b) => a.localeCompare(b));
    const testedWorkflowCount = workflowIds.filter((id) => hasCurrentRun(id)).length;

    return {
      slug,
      file: item.file,
      dir: item.dir,
      folderCategory: extractFolderCategory(item.dir),
      downloadUrl: item.downloadUrl,
      workflowIds,
      testedWorkflowCount,
    };
  });
}

export const MODEL_FILES: ModelFileEntry[] = buildModelFiles();

const BY_SLUG = new Map(MODEL_FILES.map((entry) => [entry.slug, entry]));
const BY_FILE = new Map(MODEL_FILES.map((entry) => [entry.file, entry]));

export function getModelFileBySlug(slug: string): ModelFileEntry | undefined {
  return BY_SLUG.get(slug);
}

export function getModelFileByName(file: string): ModelFileEntry | undefined {
  return BY_FILE.get(file);
}

export interface InstallCommands {
  powershell: string;
  bash: string;
  cloudPod: string;
}

export function buildFileInstallCommands(
  file: string,
  dir: string,
  downloadUrl: string | null
): InstallCommands | null {
  if (!downloadUrl) return null;
  const relDir = dir.replace(/\/+$/, '');
  const targetPath = `${relDir}/${file}`;

  return {
    powershell: `New-Item -ItemType Directory -Force -Path "${relDir}" | Out-Null\ncurl.exe -L "${downloadUrl}" -o "${targetPath}"`,
    bash: `mkdir -p "${relDir}"\ncurl -L "${downloadUrl}" -o "${targetPath}"`,
    cloudPod: `mkdir -p "/workspace/${relDir}"\nwget -c "${downloadUrl}" -O "/workspace/${targetPath}"`,
  };
}

export function buildWorkflowInstallCommands(
  asset: WorkflowAsset,
  customNodeRepos: Record<string, string> = CUSTOM_NODE_REPOS
): InstallCommands {
  const downloadable = asset.models.filter((m) => Boolean(m.downloadUrl));
  const missing = asset.models.filter((m) => !m.downloadUrl);
  const repos = Array.from(
    new Set(
      asset.nodeTypes
        .map((nodeType) => customNodeRepos[nodeType])
        .filter((repo): repo is string => Boolean(repo))
    )
  );

  const psLines: string[] = [];
  const bashLines: string[] = [];
  const podLines: string[] = [];

  for (const m of downloadable) {
    const relDir = m.dir.replace(/\/+$/, '');
    const targetPath = `${relDir}/${m.file}`;
    psLines.push(`New-Item -ItemType Directory -Force -Path "${relDir}" | Out-Null`);
    psLines.push(`curl.exe -L "${m.downloadUrl}" -o "${targetPath}"`);
    bashLines.push(`mkdir -p "${relDir}" && curl -L "${m.downloadUrl}" -o "${targetPath}"`);
    podLines.push(`mkdir -p "/workspace/${relDir}" && wget -c "${m.downloadUrl}" -O "/workspace/${targetPath}"`);
  }

  for (const repo of repos) {
    const folderName = repo.split('/').pop() || 'custom-node';
    psLines.push(`git clone "${repo}.git" "ComfyUI/custom_nodes/${folderName}"`);
    bashLines.push(`git clone "${repo}.git" "ComfyUI/custom_nodes/${folderName}"`);
    podLines.push(`git clone "${repo}.git" "/workspace/ComfyUI/custom_nodes/${folderName}"`);
  }

  if (missing.length > 0) {
    const note = `# Manual download needed (source unverified): ${missing.map((m) => `${m.file} -> ${m.dir}`).join(', ')}`;
    psLines.push(note);
    bashLines.push(note);
    podLines.push(note);
  }

  if (psLines.length === 0) {
    const emptyNote = '# No model downloads or custom nodes required for this graph.';
    return { powershell: emptyNote, bash: emptyNote, cloudPod: emptyNote };
  }

  return {
    powershell: psLines.join('\n'),
    bash: bashLines.join('\n'),
    cloudPod: podLines.join('\n'),
  };
}
