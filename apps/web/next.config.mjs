const isProd = process.env.NODE_ENV === "production";

if (!process.env.NEXT_PUBLIC_API_URL) {
  throw new Error("API URL not found");
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "standalone",

  experimental: {
    optimizePackageImports: ["@remixicon/react", "motion"],
  },

  transpilePackages: ["@repo/types", "@repo/validations"],

  compiler: {
    removeConsole: isProd ? { exclude: ["error", "warn"] } : false,
  },

  images: {
    remotePatterns: [
      { protocol: "https", hostname: "vercel.com" },
      { protocol: "https", hostname: "utfs.io" },
      { protocol: "https", hostname: "*.ufs.sh" },
    ],
  },
};

export default nextConfig;
