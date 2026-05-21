import { Config, Effect } from "effect"
import { ConfigError } from "effect/Config"
import { SourceError } from "effect/ConfigProvider"

const TIMEOUT_ENV_VAR = "PAPER7_TIMEOUT"

export const DEFAULT_TIMEOUT_MS = 20_000

export const TimeoutMs = Config.int(TIMEOUT_ENV_VAR).pipe(
  Config.mapOrFail((value): Effect.Effect<number, ConfigError> =>
    value >= 0
      ? Effect.succeed(value)
      : Effect.fail(
          new ConfigError(
            new SourceError({
              message: `${TIMEOUT_ENV_VAR} must be a non-negative integer (got ${value})`,
            }),
          ),
        ),
  ),
  Config.withDefault(DEFAULT_TIMEOUT_MS),
)

export const timeoutHint = `Hint: set ${TIMEOUT_ENV_VAR}=<ms> to extend the budget.`
