import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Pravidla pro AI agenta máme v CLAUDE.md, AGENTS.md od Next nepotřebujeme.
  agentRules: false,
};

export default nextConfig;
