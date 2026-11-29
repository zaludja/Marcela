import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Pravidla pro AI agenta máme v CLAUDE.md, AGENTS.md od Next nepotřebujeme.
  agentRules: false,
  sassOptions: {
    // Bootstrap 5.3 uvnitř používá zastaralý zápis Sassu, varování by zahltila výstup.
    silenceDeprecations: ["import", "global-builtin", "color-functions", "if-function"],
  },
};

export default nextConfig;
