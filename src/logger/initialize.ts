import { configure, getConsoleSink, jsonLinesFormatter } from "@logtape/logtape";
import { redactByField, type FieldPatterns } from "@logtape/redaction";

export async function initialize() {
  const patterns: FieldPatterns = [];
  await configure({
    sinks: {
      console: getConsoleSink({ formatter: redactByField(jsonLinesFormatter, patterns) }),
    },
    loggers: [
      { category: ["logtape", "meta"], sinks: ["console"], lowestLevel: "warning" },
      { category: ["app"], sinks: ["console"], lowestLevel: "debug" },
    ],
  });
}
