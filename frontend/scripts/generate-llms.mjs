/**
 * Writes public/llms.txt and public/llms-full.txt from the tool registry.
 * Runs before `npm run dev` and `npm run build`, so the files always match the app.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { buildLlmsFullTxt, buildLlmsTxt } from '../src/features/transform/engine/llmsText.js';

const publicDir = fileURLToPath(new URL('../public/', import.meta.url));
const files = { 'llms.txt': buildLlmsTxt(), 'llms-full.txt': buildLlmsFullTxt() };

mkdirSync(publicDir, { recursive: true });
for (const [name, content] of Object.entries(files)) {
  writeFileSync(`${publicDir}${name}`, content, 'utf8');
}
