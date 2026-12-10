/** @type {import("next").NextConfig} */
const nextConfig = {
  eslint: { ignoreDuringBuilds: false },
  typescript: { ignoreBuildErrors: false },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "**.supabase.co" },
      { protocol: "https", hostname: "neuraldrift" },
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "avatar.vercel.sh" },
      { protocol: "https", hostname: "comfyanonymous.github.io" },
    ],
  },
  async redirects() {
    return [
      // Canonicalize www host to apex so www.* never serves duplicate 200 pages
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.neuraldrift.io" }],
        destination: "https://neuraldrift.io/:path*",
        permanent: true,
      },
      // Legacy paths → canonical URLs (single hop, avoid chains)
      { source: "/workflows/:id([0-9])", destination: "/workflows/0:id", permanent: true },
      { source: "/proof", destination: "/proofs", permanent: true },
      { source: "/proof/upload", destination: "/proofs/upload", permanent: true },
      { source: "/loras", destination: "/lora-training", permanent: true },
      {
        source: "/tools/prompt-generator",
        destination: "/prompt-generator",
        permanent: true,
      },
    ];
  },
};
export default nextConfig;

