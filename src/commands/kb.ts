import { Console, Effect } from "effect"
import type { GetError } from "../get.js"
import {
  type BatchAttempt,
  type BatchIngestError,
  type KbEnvironment,
  type KbError,
  KbIngestBatchFailed,
  type KbIngestBatchResult,
  runKb,
  runKbIngestBatch,
} from "../kb.js"
import type { CliCommand } from "../parser.js"

export const runKbCommand = (
  command: Extract<CliCommand, { readonly tag: `kb-${string}` }>
): Effect.Effect<void, KbError | GetError, KbEnvironment> => {
  if (command.tag === "kb-ingest-batch") {
    return Effect.gen(function*() {
      const result = yield* runKbIngestBatch(command.rawIds)
      yield* Console.log(renderBatchSummary(result))
      const ingested = result.attempts.filter((attempt) => attempt._tag === "Ingested").length
      if (ingested === 0 && result.attempts.length > 0) {
        return yield* new KbIngestBatchFailed({ message: "all kb ingests failed" })
      }
    })
  }
  return runKb(command).pipe(Effect.flatMap((output) => Console.log(output)))
}

const renderBatchSummary = (result: KbIngestBatchResult): string => {
  const ingested = result.attempts.filter((attempt) => attempt._tag === "Ingested").length
  const header = `Ingested: ${ingested}/${result.attempts.length} papers to ${result.sourcesDir}`
  const failed = result.attempts.filter(
    (attempt): attempt is Extract<BatchAttempt, { readonly _tag: "Failed" }> => attempt._tag === "Failed"
  )
  if (failed.length === 0) return header
  return [
    header,
    "Failed:",
    ...failed.map((attempt) => `  ${attempt.raw} — ${formatBatchError(attempt.error)}`),
  ].join("\n")
}

const formatBatchError = (error: BatchIngestError): string => {
  switch (error._tag) {
    case "KbInvalidIdentifier":
      return "invalid identifier"
    case "GetArxivError":
    case "GetAr5ivError":
    case "GetPubmedError":
    case "GetCrossrefError":
      return error.error.message
  }
}
