import { cloudflare } from "@cloudflare/vite-plugin";
import { defineConfig, type ViteUserConfig } from "vite-plus";

import oxfmtrc from "./.oxfmtrc.json" with { type: "json" };
import oxlintrc from "./.oxlintrc.json" with { type: "json" };

export default defineConfig({
  plugins: [cloudflare()],
  // Oxlint and Oxfmt validate these JSON configs, which are also used by the IDE.
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion
  fmt: oxfmtrc as ViteUserConfig["fmt"],
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion
  lint: oxlintrc as ViteUserConfig["lint"],
  resolve: {
    tsconfigPaths: true,
  },
});
