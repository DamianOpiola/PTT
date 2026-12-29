/**
 * Writes the files that describe the site to robots and AI agents into public/:
 * llms.txt, llms-full.txt, robots.txt and (when the public address is known) sitemap.xml.
 * Runs before `npm run dev` and `npm run build`, so the files always match the app.
 * Set SITE_URL (e.g. https://ptt.example.com) to get absolute links and a sitemap.
 */
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import {
  buildLlmsFullTxt,
  buildLlmsTxt,
  buildRobotsTxt,
  buildSitemap,
} from '../src/features/transform/engine/llmsText.js';

const SITEMAP = 'sitemap.xml';
const siteUrl = (process.env.SITE_URL ?? '').trim().replace(/\/+$/, '');
if (siteUrl && !/^https?:\/\/[^\s/]+/.test(siteUrl)) {
  throw new Error(`SITE_URL must look like https://example.com, got "${siteUrl}"`);
}

const publicDir = fileURLToPath(new URL('../public/', import.meta.url));
const files = {
  'llms.txt': buildLlmsTxt(siteUrl),
  'llms-full.txt': buildLlmsFullTxt(siteUrl),
  'robots.txt': buildRobotsTxt(siteUrl),
  ...(siteUrl ? { [SITEMAP]: buildSitemap(siteUrl) } : {}),
};

mkdirSync(publicDir, { recursive: true });
// A sitemap from an earlier build with another address would point to the wrong site.
if (!siteUrl) rmSync(`${publicDir}${SITEMAP}`, { force: true });
for (const [name, content] of Object.entries(files)) {
  writeFileSync(`${publicDir}${name}`, content, 'utf8');
}
