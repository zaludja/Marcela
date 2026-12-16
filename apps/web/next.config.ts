import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Pravidla pro AI agenta mám v CLAUDE.md, AGENTS.md od Next nepotřebuju.
  agentRules: false,
  // Moje balíčky z monorepa exportují přímo TypeScript, Next je proto musí přeložit sám.
  transpilePackages: ["@pujcovna/db", "@pujcovna/shared"],
  sassOptions: {
    // Bootstrap 5.3 uvnitř používá zastaralý zápis Sassu, varování by zahltila výstup.
    silenceDeprecations: ["import", "global-builtin", "color-functions", "if-function"],
  },
};

export default nextConfig;
