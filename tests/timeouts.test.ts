import { describe, expect, it } from "@effect/vitest"
import { ConfigProvider, Effect } from "effect"
import { DEFAULT_TIMEOUT_MS, TimeoutMs, timeoutHint } from "../src/timeouts.js"

const runWithEnv = (env: Record<string, string>) =>
  Effect.runPromiseExit(
    Effect.gen(function*() {
      return yield* TimeoutMs
    }).pipe(Effect.provide(ConfigProvider.layer(ConfigProvider.fromEnv({ env })))),
  )

describe("TimeoutMs", () => {
  it("falls back to the default when PAPER7_TIMEOUT is unset", async () => {
    const exit = await runWithEnv({})
    expect(exit._tag).toBe("Success")
    if (exit._tag === "Success") expect(exit.value).toBe(DEFAULT_TIMEOUT_MS)
  })

  it("parses positive integer env values", async () => {
    const exit = await runWithEnv({ PAPER7_TIMEOUT: "30000" })
    expect(exit._tag).toBe("Success")
    if (exit._tag === "Success") expect(exit.value).toBe(30_000)
  })

  it("accepts zero", async () => {
    const exit = await runWithEnv({ PAPER7_TIMEOUT: "0" })
    expect(exit._tag).toBe("Success")
    if (exit._tag === "Success") expect(exit.value).toBe(0)
  })

  it("fails loudly on non-numeric values instead of silently falling back", async () => {
    const exit = await runWithEnv({ PAPER7_TIMEOUT: "abc" })
    expect(exit._tag).toBe("Failure")
  })

  it("fails loudly on negative values instead of silently falling back", async () => {
    const exit = await runWithEnv({ PAPER7_TIMEOUT: "-5" })
    expect(exit._tag).toBe("Failure")
  })

  it("fails loudly on float values instead of silently falling back", async () => {
    const exit = await runWithEnv({ PAPER7_TIMEOUT: "3.5" })
    expect(exit._tag).toBe("Failure")
  })
})

describe("timeoutHint", () => {
  it("mentions PAPER7_TIMEOUT so users know which env var to set", () => {
    expect(timeoutHint).toContain("PAPER7_TIMEOUT")
  })
})
