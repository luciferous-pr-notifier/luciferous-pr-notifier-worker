import type { EmitterWebhookEvent } from "@octokit/webhooks";
import { env } from "cloudflare:workers";

import { loggingAsyncFunctionWrapper } from "@/utils/logger";

import { createAppOctokit, createInstallationOctokit } from "./client.ts";

type Installation = EmitterWebhookEvent<"installation.created">["payload"]["installation"];

export const isOwnedInstallation = loggingAsyncFunctionWrapper(
  async (installation: Installation): Promise<boolean> => {
    const myUserId = Number(env.GITHUB_USER_ID);
    if (!Number.isSafeInteger(myUserId) || myUserId <= 0) {
      throw new Error("Invalid GITHUB_USER_ID");
    }

    const account = installation.account;
    if (!account) {
      throw new Error("Installation account unavailable");
    }
    if (!("type" in account)) {
      throw new Error("Unsupported installation account type");
    }

    switch (account.type) {
      case "User":
        return account.id === myUserId;
      case "Organization": {
        const octokit = createInstallationOctokit(installation.id);

        // Stop fetching pages once our user ID is found
        for await (const { data: owners } of octokit.paginate.iterator(
          octokit.rest.orgs.listMembers,
          { org: account.login, role: "admin", per_page: 100 },
        )) {
          if (owners.some((owner) => owner.id === myUserId)) {
            return true;
          }
        }
        return false;
      }
      default:
        // Unexpected account types should not cause an accidental suspension
        throw new Error("Unsupported installation account type");
    }
  },
  {
    name: "isOwnedInstallation",
  },
);

export const handleInstallationCreated = loggingAsyncFunctionWrapper(
  async (installation: Installation) => {
    const appOctokit = createAppOctokit();

    // A redelivered event may refer to an already suspended installation.
    const { data: current } = await appOctokit.rest.apps.getInstallation({
      installation_id: installation.id,
    });
    if (current.suspended_at != null) {
      return;
    }

    const owned = await isOwnedInstallation(installation);
    if (owned) {
      return;
    }

    await appOctokit.rest.apps.suspendInstallation({
      installation_id: installation.id,
    });
  },
  {
    name: "handleInstallationCreated",
  },
);
