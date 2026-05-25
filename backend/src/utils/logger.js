/**
 * Lightweight structured logger.
 * Wraps console with level filtering and consistent formatting.
 */

const LEVELS = { debug: 0, info: 1, warn: 2, error: 3 };
const currentLevel = LEVELS[process.env.LOG_LEVEL] ?? LEVELS.info;

const timestamp = () => new Date().toISOString();

const logger = {
  debug: (...args) => currentLevel <= LEVELS.debug && console.debug(`[${timestamp()}] DEBUG`, ...args),
  info:  (...args) => currentLevel <= LEVELS.info  && console.log(`[${timestamp()}] INFO `, ...args),
  warn:  (...args) => currentLevel <= LEVELS.warn  && console.warn(`[${timestamp()}] WARN `, ...args),
  error: (...args) => currentLevel <= LEVELS.error && console.error(`[${timestamp()}] ERROR`, ...args),
};

module.exports = logger;
