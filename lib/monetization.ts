export interface CommercialOffer {
  id: string;
  merchant: string;
  destinationUrl: string;
  campaign: string;
  relationship: "affiliate" | "cloud_gpu" | "sponsor" | "premium";
  disclosure: string;
  active: boolean;
  placement?: "workflow" | "compatibility" | "hardware" | "guide" | "lab";
}

// Offers stay inactive until a real agreement and destination are configured.
export const COMMERCIAL_OFFERS: CommercialOffer[] = [];

export interface HardwareRecommendation {
  id: string;
  productName: string;
  category: "GPU" | "RAM" | "NVMe SSD" | "AI workstation";
  merchant: string;
  destinationUrl: string;
  affiliateUrl: string;
  active: boolean;
  evidenceBasis: "TESTED_BY_NEURALDRIFT" | "SPEC_BASED_RECOMMENDATION" | "GENERAL_OPTION";
  editorialNote: string;
  disclosure: string;
}

// Products are intentionally empty until a real merchant relationship exists.
export const HARDWARE_RECOMMENDATIONS: HardwareRecommendation[] = [];

export interface ProductionPackManifest {
  id: string;
  name: string;
  status: "interest_only" | "available";
  workflowIds: string[];
  includedAssets: string[];
  missingAssets: string[];
}

export const PRODUCTION_PACKS: ProductionPackManifest[] = [{
  id: "local-image-creation-starter",
  name: "Local Image Creation Starter Production Pack",
  status: "interest_only",
  workflowIds: ["06", "03", "01", "27", "31", "22"],
  includedAssets: ["Existing workflow JSON files and public execution evidence where available"],
  missingAssets: ["Pack-specific presets", "Unified setup documentation", "Product delivery and checkout"],
}];

export const KPI_DEFINITIONS = {
  organicSessions: "Aggregate sessions attributed to organic search in the configured analytics provider.",
  workflowViews: "workflow_view events",
  workflowDownloads: "workflow_download events",
  downloadRate: "workflow_downloads divided by workflow_views",
  compatibilityChecks: "compatibility_check events",
  tutorialViews: "tutorial_view events",
  newsletterSignups: "newsletter_signup events",
  newsletterConversionRate: "newsletter_signups divided by newsletter CTA views",
  cloudGpuClicks: "cloud_gpu_click events",
  hardwareAffiliateClicks: "affiliate_hardware_click events",
  premiumPackInterest: "premium_pack_interest events",
} as const;

export function getActiveOffer(relationship: CommercialOffer["relationship"]): CommercialOffer | null {
  return COMMERCIAL_OFFERS.find((offer) => offer.active && offer.relationship === relationship) || null;
}

export interface CloudGpuOption {
  id: "runpod" | "vast" | "runcomfy";
  name: string;
  tagline: string;
  bestFor: string;
  referenceHourlyRange: string;
  referenceRateMidUsd: number;
  destinationUrl: string;
  isAffiliate: boolean;
  disclosure: string;
}

const AFFILIATE_DISCLOSURE =
  "Partner/affiliate link — NeuralDrift may earn a commission at no extra cost to you.";
const DIRECT_DISCLOSURE =
  "Direct link (non-affiliate). Public reference pricing varies by region and availability.";

function resolveRefUrl(envValue: string | undefined, fallback: string): { url: string; isAffiliate: boolean } {
  const trimmed = envValue?.trim();
  if (trimmed && /^https?:\/\//i.test(trimmed)) {
    return { url: trimmed, isAffiliate: true };
  }
  return { url: fallback, isAffiliate: false };
}

export function getCloudGpuOptions(): CloudGpuOption[] {
  const runpod = resolveRefUrl(
    process.env.NEXT_PUBLIC_RUNPOD_REF_URL,
    "https://www.runpod.io/gpu-instance/pricing"
  );
  const vast = resolveRefUrl(process.env.NEXT_PUBLIC_VAST_REF_URL, "https://vast.ai/");
  const runcomfy = resolveRefUrl(process.env.NEXT_PUBLIC_RUNCOMFY_REF_URL, "https://www.runcomfy.com/");

  return [
    {
      id: "runpod",
      name: "RunPod",
      tagline: "On-demand pods & persistent network volumes",
      bestFor: "Custom ComfyUI pods with 24GB–80GB VRAM & full SSH control",
      referenceHourlyRange: "~$0.34–$0.69/hr (24GB+ reference)",
      referenceRateMidUsd: 0.45,
      destinationUrl: runpod.url,
      isAffiliate: runpod.isAffiliate,
      disclosure: runpod.isAffiliate ? AFFILIATE_DISCLOSURE : DIRECT_DISCLOSURE,
    },
    {
      id: "vast",
      name: "Vast.ai",
      tagline: "Lowest-cost community GPU marketplace",
      bestFor: "Budget batch runs & spot 24GB–48GB GPUs",
      referenceHourlyRange: "~$0.20–$0.45/hr (community spot reference)",
      referenceRateMidUsd: 0.30,
      destinationUrl: vast.url,
      isAffiliate: vast.isAffiliate,
      disclosure: vast.isAffiliate ? AFFILIATE_DISCLOSURE : DIRECT_DISCLOSURE,
    },
    {
      id: "runcomfy",
      name: "RunComfy",
      tagline: "Managed browser ComfyUI workspace",
      bestFor: "Zero Linux/Docker setup with pre-installed nodes & models",
      referenceHourlyRange: "Managed ComfyUI cloud (browser-ready)",
      referenceRateMidUsd: 0.80,
      destinationUrl: runcomfy.url,
      isAffiliate: runcomfy.isAffiliate,
      disclosure: runcomfy.isAffiliate ? AFFILIATE_DISCLOSURE : DIRECT_DISCLOSURE,
    },
  ];
}

export function estimateCloudRunCost(
  runtimeSeconds: number,
  hourlyRateUsd: number
): { perRunUsd: number; per100RunsUsd: number } {
  const safeSeconds = Number.isFinite(runtimeSeconds) && runtimeSeconds > 0 ? runtimeSeconds : 0;
  const safeRate = Number.isFinite(hourlyRateUsd) && hourlyRateUsd > 0 ? hourlyRateUsd : 0;
  const perRunUsd = (safeSeconds / 3600) * safeRate;
  return {
    perRunUsd,
    per100RunsUsd: perRunUsd * 100,
  };
}

export interface HardwareUpgradeLink {
  id: string;
  merchant: string;
  label: string;
  url: string;
  isAffiliate: boolean;
  disclosure: string;
}

export function getHardwareUpgradeLinks(gpuSearchTerm: string): HardwareUpgradeLink[] {
  const computeAtlasId = process.env.NEXT_PUBLIC_COMPUTEATLAS_AFFILIATE_ID?.trim();
  const hasValidComputeAtlas = Boolean(
    computeAtlasId && computeAtlasId !== "your_affiliate_id"
  );
  const computeAtlasUrl = hasValidComputeAtlas
    ? `https://www.computeatlas.ai/recommended-builds?ref=${encodeURIComponent(computeAtlasId!)}`
    : "https://www.computeatlas.ai/recommended-builds";

  const amazonTag = process.env.NEXT_PUBLIC_AMAZON_AFFILIATE_TAG?.trim();
  const hasAmazonTag = Boolean(amazonTag);
  const query = encodeURIComponent(gpuSearchTerm.trim() || "RTX 5080 16GB GPU");
  const amazonUrl = hasAmazonTag
    ? `https://www.amazon.com/s?k=${query}&tag=${encodeURIComponent(amazonTag!)}`
    : `https://www.amazon.com/s?k=${query}`;

  return [
    {
      id: "computeatlas",
      merchant: "ComputeAtlas.ai",
      label: "Compare local AI workstation builds",
      url: computeAtlasUrl,
      isAffiliate: hasValidComputeAtlas,
      disclosure: hasValidComputeAtlas ? AFFILIATE_DISCLOSURE : DIRECT_DISCLOSURE,
    },
    {
      id: "amazon",
      merchant: "Amazon",
      label: `Search ${gpuSearchTerm.trim() || "RTX 5080 16GB"} pricing`,
      url: amazonUrl,
      isAffiliate: hasAmazonTag,
      disclosure: hasAmazonTag ? AFFILIATE_DISCLOSURE : DIRECT_DISCLOSURE,
    },
  ];
}
