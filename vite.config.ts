import { cloudflare } from "@cloudflare/vite-plugin";
import { defineConfig, type ViteUserConfig } from "vite-plus";

import oxfmtrc from "./.oxfmtrc.json" with { type: "json" };

export default defineConfig({
  plugins: [cloudflare()],
  fmt: oxfmtrc as ViteUserConfig["fmt"],
  lint: {
    options: { typeAware: true, typeCheck: true },
  },
  resolve: {
    tsconfigPaths: true,
  },
});
