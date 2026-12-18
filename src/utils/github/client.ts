import { createAppAuth } from "@octokit/auth-app";
import { Octokit } from "@octokit/rest";
import { env } from "cloudflare:workers";

import { loggingSyncFunctionWrapper } from "@/utils/logger";

export const createAppOctokit = loggingSyncFunctionWrapper(
  (): Octokit => {
    return new Octokit({
      authStrategy: createAppAuth,
      auth: {
        appId: env.GITHUB_APP_CLIENT_ID,
        privateKey: env.GITHUB_APP_PRIVATE_KEY,
      },
    });
  },
  {
    name: "createAppOctokit",
  },
);

export const createInstallationOctokit = loggingSyncFunctionWrapper(
  (installationId: number) => {
    return new Octokit({
      authStrategy: createAppAuth,
      auth: {
        appId: env.GITHUB_APP_CLIENT_ID,
        privateKey: env.GITHUB_APP_PRIVATE_KEY,
        installationId,
      },
    });
  },
  {
    name: "createInstallationOctokit",
  },
);
