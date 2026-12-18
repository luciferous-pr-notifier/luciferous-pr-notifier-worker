import { configure, getConsoleSink, jsonLinesFormatter } from "@logtape/logtape";
import { redactByPattern, type RedactionPatterns } from "@logtape/redaction";
import { env } from "cloudflare:workers";

export async function initializeLog() {
  const patterns: RedactionPatterns = [
    {
      pattern: new RegExp(env.GITHUB_APP_CLIENT_ID, "g"),
      replacement: "[REDACT GITHUB APP CLIENT ID]",
    },
    {
      pattern: new RegExp(env.GITHUB_APP_PRIVATE_KEY, "g"),
      replacement: "[REDACT GITHUB APP PRIVATE KEY]",
    },
    {
      pattern: new RegExp(env.GITHUB_APP_WEBHOOK_SECRET, "g"),
      replacement: "[REDACT GITHUB APP WEBHOOK SECRET]",
    },
    {
      pattern: new RegExp(env.GITHUB_USER_ID, "g"),
      replacement: "[REDACT GITHUB USER ID]",
    },
  ];
  await configure({
    sinks: {
      console: getConsoleSink({ formatter: redactByPattern(jsonLinesFormatter, patterns) }),
    },
    loggers: [
      { category: ["logtape", "meta"], sinks: ["console"], lowestLevel: "warning" },
      { category: ["app"], sinks: ["console"], lowestLevel: "debug" },
    ],
  });
}
