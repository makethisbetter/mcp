import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { MakeThisBetterClient } from "../api/client.js";
import { feedbackReferenceSchema } from "../project-handle.js";
import { runTool } from "./shared.js";

export function registerReadyTool(server: McpServer, client: MakeThisBetterClient): void {
  server.registerTool("ready", {
    title: "Mark Feedback Ready",
    description: [
      "Save a user-facing summary of the fix and move in-progress Feedback to pending_release.",
      "Call this only after focused verification passes, the implementation is committed, and",
      "the reachable Git history contains the exact `Feedback: <handle/FB-n>` commit trailer in",
      "the commit's final contiguous trailer paragraph (no blank line before Co-Authored-By).",
      "Keep resolution_summary suitable for the Reporter-facing Closing Comment: describe only",
      "user-visible changes and omit PR numbers, internal issue IDs, commit SHAs, file paths,",
      "class/controller names, or test details.",
      "This tool does not inspect Git, release the Feedback, or notify the Reporter.",
    ].join(" "),
    inputSchema: {
      feedback_id: feedbackReferenceSchema.describe("Project-scoped feedback reference (e.g. acme/FB-42)."),
      resolution_summary: z.string().trim().min(1).describe(
        "User-facing summary of what changed for the Reporter; omit PR numbers, internal issue IDs, commit SHAs, and internal implementation details.",
      ),
    },
    annotations: {
      readOnlyHint: false,
      idempotentHint: false,
      openWorldHint: true,
    },
  }, async ({ feedback_id, resolution_summary }) => runTool(
    () => client.readyFeedback(feedback_id, resolution_summary),
  ));
}
