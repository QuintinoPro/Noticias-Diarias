import { writeFileSync, appendFileSync, mkdirSync } from 'fs';
import { join } from 'path';
import { LOGS_DIR } from './paths.js';
import { format } from 'date-fns';

const LEVELS = { debug: 0, info: 1, warn: 2, error: 3 };
const currentLevel = LEVELS[process.env.LOG_LEVEL || 'info'] || 1;

function getLogFile() {
  mkdirSync(LOGS_DIR, { recursive: true });
  return join(LOGS_DIR, `${format(new Date(), 'yyyy-MM-dd')}.log`);
}

function log(level, ...args) {
  if (LEVELS[level] < currentLevel) return;

  const timestamp = format(new Date(), 'HH:mm:ss');
  const prefix = `[${timestamp}] [${level.toUpperCase()}]`;
  const message = args.map(a => typeof a === 'object' ? JSON.stringify(a, null, 2) : a).join(' ');

  console.log(`${prefix} ${message}`);

  try {
    appendFileSync(getLogFile(), `${prefix} ${message}\n`);
  } catch { /* ignore fs errors in logging */ }
}

export const logger = {
  debug: (...args) => log('debug', ...args),
  info: (...args) => log('info', ...args),
  warn: (...args) => log('warn', ...args),
  error: (...args) => log('error', ...args),
};
