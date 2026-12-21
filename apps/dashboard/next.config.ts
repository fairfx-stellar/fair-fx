import type { NextConfig } from 'next';

const config: NextConfig = {
  // The workspace packages are compiled by tsc into dist, which Next reads as it reads any package.
  reactStrictMode: true,
  poweredByHeader: false,
  // next dev would otherwise write an AGENTS.md into the app on every run.
  agentRules: false,
  experimental: { agentUpgrade: false },
};

export default config;
