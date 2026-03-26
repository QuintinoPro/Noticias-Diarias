import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

export const PROJECT_ROOT = join(__dirname, '..', '..');
export const SRC_DIR = join(PROJECT_ROOT, 'src');
export const OUTPUT_DIR = join(PROJECT_ROOT, 'output');
export const ARTS_DIR = join(OUTPUT_DIR, 'arts');
export const DATA_DIR = join(OUTPUT_DIR, 'data');
export const LOGS_DIR = join(PROJECT_ROOT, 'logs');
export const PROJECTS_DIR = join(PROJECT_ROOT, 'projects');
export const TEMPLATES_DIR = join(SRC_DIR, 'templates');
