import type { NextConfig } from "next";

const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";
const MONACO_CDN = "https://cdn.jsdelivr.net";

// CSP tuned for this app:
// - Monaco is loaded from jsdelivr (script/style/font/worker) and spins up
//   web workers from blob: URLs; our client code runner also uses blob workers.
// - 'unsafe-eval' is required by Monaco's language services and the sandboxed
//   `new Function` runner; 'unsafe-inline' by Next's bootstrap and Tailwind.
// - connect-src must include the API origin (differs per environment).
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline' 'unsafe-eval' blob: ${MONACO_CDN}`,
  `style-src 'self' 'unsafe-inline' ${MONACO_CDN}`,
  `font-src 'self' data: ${MONACO_CDN}`,
  "img-src 'self' data: https:",
  `worker-src 'self' blob: ${MONACO_CDN}`,
  `connect-src 'self' ${apiUrl} ${MONACO_CDN}`,
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const nextConfig: NextConfig = {
  reactCompiler: true,
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
