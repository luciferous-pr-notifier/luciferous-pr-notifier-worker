import { loggingAsyncFunctionWrapper } from "@/utils/logger";

export const processInstallationScan = loggingAsyncFunctionWrapper(
  async (_batch: MessageBatch): Promise<void> => {},
  { name: "processInstallationScan" },
);
