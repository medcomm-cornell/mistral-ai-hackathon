/**
 * Simple console logger utility
 */

export interface Logger {
  info: (message: string, ...args: any[]) => void;
  warn: (message: string, ...args: any[]) => void;
  error: (message: string, error?: any, ...args: any[]) => void;
  debug: (message: string, ...args: any[]) => void;
}

export function createLogger(namespace: string): Logger {
  const timestamp = () => new Date().toISOString();

  return {
    info: (message: string, ...args: any[]) => {
      console.log(`[${timestamp()}] [${namespace}] INFO: ${message}`, ...args);
    },
    warn: (message: string, ...args: any[]) => {
      console.warn(`[${timestamp()}] [${namespace}] WARN: ${message}`, ...args);
    },
    error: (message: string, error?: any, ...args: any[]) => {
      console.error(`[${timestamp()}] [${namespace}] ERROR: ${message}`, error, ...args);
    },
    debug: (message: string, ...args: any[]) => {
      if (process.env.DEBUG) {
        console.debug(`[${timestamp()}] [${namespace}] DEBUG: ${message}`, ...args);
      }
    },
  };
}
