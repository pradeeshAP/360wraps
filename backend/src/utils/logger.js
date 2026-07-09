const levels = { error: 0, warn: 1, info: 2, debug: 3 };
const currentLevel = levels[process.env.LOG_LEVEL] ?? (process.env.NODE_ENV === "production" ? levels.info : levels.debug);
const structured = process.env.NODE_ENV === "production";

function timestamp() {
  return new Date().toISOString();
}

// Renders one arg for the message string. Errors get their stack (far more
// useful in a log drain than `[object Error]`); anything else falls back to
// String() so numbers/booleans don't end up as `"5"` with stray quotes.
function renderArg(arg) {
  if (arg instanceof Error) return arg.stack || arg.message;
  if (typeof arg === "string") return arg;
  if (typeof arg === "object" && arg !== null) {
    try {
      return JSON.stringify(arg);
    } catch {
      return String(arg);
    }
  }
  return String(arg);
}

function log(level, ...args) {
  if (levels[level] > currentLevel) return;
  const message = args.map(renderArg).join(" ");

  if (structured) {
    // One JSON object per line — every hosted log drain (Render's own log
    // viewer, Datadog, Better Stack, ...) can parse this without a custom
    // pattern, and a level/message pair is filterable instead of grepped.
    const line = JSON.stringify({ timestamp: timestamp(), level, message });
    // eslint-disable-next-line no-console
    (level === "error" ? console.error : level === "warn" ? console.warn : console.log)(line);
    return;
  }

  const prefix = `[${timestamp()}] [${level.toUpperCase()}]`;
  if (level === "error") {
    // eslint-disable-next-line no-console
    console.error(prefix, message);
  } else if (level === "warn") {
    // eslint-disable-next-line no-console
    console.warn(prefix, message);
  } else {
    // eslint-disable-next-line no-console
    console.log(prefix, message);
  }
}

module.exports = {
  error: (...args) => log("error", ...args),
  warn: (...args) => log("warn", ...args),
  info: (...args) => log("info", ...args),
  debug: (...args) => log("debug", ...args),
};
