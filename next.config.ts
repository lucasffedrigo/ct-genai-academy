import type { NextConfig } from "next";

const config: NextConfig = {
  agentRules: false,
  output: process.env.ACADEMY_STANDALONE === "1" ? "standalone" : undefined,
  experimental: { agentUpgrade: false },
};

export default config;
