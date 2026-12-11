import { SITE_URL } from '@/lib/seo';
import type { WorkflowEntry } from '@/lib/workflowsData';
import type { WorkflowAsset } from '@/lib/catalog';
import type { ColdStartSummary } from '@/lib/hardware/executions';
import type { Tutorial } from '@/lib/tutorials';
import { tutorialDurationIso } from '@/lib/tutorials';
import type { GPUDefinition } from '@/lib/hardware/gpuData';
import type { ModelFileEntry } from '@/lib/modelFiles';

export interface BreadcrumbItem {
  name: string;
  path: string;
}

export function breadcrumbJsonLd(items: BreadcrumbItem[]) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: `${SITE_URL}${item.path.startsWith('/') ? item.path : `/${item.path}`}`,
    })),
  };
}

export function websiteJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        name: 'NeuralDrift',
        url: SITE_URL,
        logo: `${SITE_URL}/og-image.png`,
      },
      {
        '@type': 'WebSite',
        name: 'NeuralDrift',
        url: SITE_URL,
        description:
          'Execution-tested ComfyUI workflows, exact model folder paths, GPU compatibility verification, and local AI hardware benchmarks.',
      },
    ],
  };
}

export function workflowJsonLd(
  workflow: WorkflowEntry,
  asset: WorkflowAsset | undefined,
  run: ColdStartSummary | null
) {
  const url = `${SITE_URL}/workflows/${workflow.id}`;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      breadcrumbJsonLd([
        { name: 'Home', path: '/' },
        { name: 'Workflows', path: '/workflows' },
        { name: workflow.title, path: `/workflows/${workflow.id}` },
      ]),
      {
        '@type': 'SoftwareSourceCode',
        name: workflow.title,
        description: workflow.description,
        codeSampleType: 'ComfyUI workflow',
        programmingLanguage: 'JSON',
        runtimePlatform: 'ComfyUI',
        url,
        version: workflow.version,
        ...(run?.latestTestDate ? { dateModified: run.latestTestDate.slice(0, 10) } : {}),
        ...(asset?.license ? { license: asset.license } : {}),
        publisher: {
          '@type': 'Organization',
          name: 'NeuralDrift',
          url: SITE_URL,
        },
      },
    ],
  };
}

export function guideJsonLd(
  title: string,
  description: string,
  slug: string,
  publishedAt?: string
) {
  const url = `${SITE_URL}/guides/${slug}`;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      breadcrumbJsonLd([
        { name: 'Home', path: '/' },
        { name: 'Guides', path: '/guides' },
        { name: title, path: `/guides/${slug}` },
      ]),
      {
        '@type': 'TechArticle',
        headline: title,
        description,
        url,
        ...(publishedAt ? { datePublished: publishedAt } : {}),
        author: {
          '@type': 'Organization',
          name: 'NeuralDrift',
          url: SITE_URL,
        },
        publisher: {
          '@type': 'Organization',
          name: 'NeuralDrift',
          url: SITE_URL,
        },
      },
    ],
  };
}

export function tutorialJsonLd(tutorial: Tutorial) {
  const url = `${SITE_URL}/tutorials/${tutorial.slug}`;
  const isoDuration = tutorialDurationIso(tutorial.duration);
  return {
    '@context': 'https://schema.org',
    '@graph': [
      breadcrumbJsonLd([
        { name: 'Home', path: '/' },
        { name: 'Tutorials', path: '/tutorials' },
        { name: tutorial.title, path: `/tutorials/${tutorial.slug}` },
      ]),
      {
        '@type': 'VideoObject',
        name: tutorial.title,
        description: tutorial.description,
        url,
        embedUrl: `https://www.youtube.com/embed/${tutorial.videoId}`,
        thumbnailUrl: `https://i.ytimg.com/vi/${tutorial.videoId}/hqdefault.jpg`,
        ...(isoDuration ? { duration: isoDuration } : {}),
      },
    ],
  };
}

export function hardwareGpuJsonLd(
  gpu: Pick<GPUDefinition, 'id' | 'name' | 'shortName'>,
  path: string,
  description: string
) {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      breadcrumbJsonLd([
        { name: 'Home', path: '/' },
        { name: 'Hardware', path: '/hardware' },
        { name: gpu.shortName, path },
      ]),
      {
        '@type': 'TechArticle',
        headline: `${gpu.name} ComfyUI Compatibility & Workflows`,
        description,
        url: `${SITE_URL}${path}`,
        author: {
          '@type': 'Organization',
          name: 'NeuralDrift',
          url: SITE_URL,
        },
      },
    ],
  };
}

export function modelFileJsonLd(entry: ModelFileEntry) {
  const path = `/files/${entry.slug}`;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      breadcrumbJsonLd([
        { name: 'Home', path: '/' },
        { name: 'Model Files', path: '/files' },
        { name: entry.file, path },
      ]),
      {
        '@type': 'TechArticle',
        headline: `${entry.file} — ComfyUI Folder Path (${entry.dir})`,
        description: `Exact ComfyUI folder placement (${entry.dir}) and ${entry.workflowIds.length} compatible workflows for ${entry.file}.`,
        url: `${SITE_URL}${path}`,
        author: {
          '@type': 'Organization',
          name: 'NeuralDrift',
          url: SITE_URL,
        },
      },
    ],
  };
}
