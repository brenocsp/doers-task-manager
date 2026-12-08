import "server-only";
import pino, { type DestinationStream, type Logger } from "pino";

/**
 * JSON logs on stdout (QA-15, observability §1): one line per API call. They show up in the
 * terminal, in `docker logs` and in the Vercel "Runtime Logs" panel. The level comes from the
 * optional LOG_LEVEL variable (default "info"; tests use "silent").
 */
export function createLogger(destination?: DestinationStream, level?: string): Logger {
  const options = {
    level: level ?? process.env.LOG_LEVEL ?? "info",
    base: undefined, // no pid / hostname: they add noise and nothing useful here
    timestamp: pino.stdTimeFunctions.isoTime,
  };
  return destination ? pino(options, destination) : pino(options);
}

const globalStore = globalThis as typeof globalThis & { __doersLogger?: Logger };

export function getLogger(): Logger {
  globalStore.__doersLogger ??= createLogger();
  return globalStore.__doersLogger;
}
