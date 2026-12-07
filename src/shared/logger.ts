function isDebugEnabled(): boolean {
  if (typeof process === 'undefined' || !process.env) {
    return false;
  }

  return (
    process.env.NODE_ENV === 'development' &&
    process.env.DEBUG === 'true'
  );
}

export const logger = {
  debug(message: string, meta?: unknown): void {
    if (!isDebugEnabled()) {
      return;
    }

    if (meta !== undefined) {
      console.debug(`[DEBUG] ${message}`, meta);
    } else {
      console.debug(`[DEBUG] ${message}`);
    }
  },

  info(message: string, meta?: unknown): void {
    if (meta !== undefined) {
      console.info(`[INFO] ${message}`, meta);
    } else {
      console.info(`[INFO] ${message}`);
    }
  },

  warn(message: string, meta?: unknown): void {
    if (meta !== undefined) {
      console.warn(`[WARN] ${message}`, meta);
    } else {
      console.warn(`[WARN] ${message}`);
    }
  },

  error(message: string, error?: unknown): void {
    if (error !== undefined) {
      console.error(`[ERROR] ${message}`, error);
    } else {
      console.error(`[ERROR] ${message}`);
    }
  },
};