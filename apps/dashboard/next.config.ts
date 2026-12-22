import { fileURLToPath } from 'node:url';
import type { NextConfig } from 'next';

const config: NextConfig = {
  // The workspace packages are compiled by tsc into dist, which Next reads as it reads any package.
  reactStrictMode: true,
  poweredByHeader: false,
  // A server that runs on its own in the image (deploy/dashboard), with the files it needs from the repo root.
  output: 'standalone',
  outputFileTracingRoot: fileURLToPath(new URL('../..', import.meta.url)),
  // next dev would otherwise write an AGENTS.md into the app on every run.
  agentRules: false,
  experimental: { agentUpgrade: false },
  // The overview was the first page once. A link to it with its choices still leads there.
  redirects: () =>
    Promise.resolve(['size', 'direction', 'limit'].map((key) => ({ source: '/', has: [{ type: 'query' as const, key }], destination: '/overview', permanent: false }))),
};

export default config;
