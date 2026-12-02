import { defineConfig } from '@playwright/test';
import { existsSync, readdirSync } from 'node:fs';

// Use the preinstalled Chromium if Playwright's own download is absent.
function findChromium() {
  const root = '/opt/pw-browsers';
  if (!existsSync(root)) return undefined;
  const dir = readdirSync(root).find((d) => /^chromium-\d+$/.test(d));
  const exe = dir && `${root}/${dir}/chrome-linux64/chrome`;
  return exe && existsSync(exe) ? exe : undefined;
}
const executablePath = process.env.PW_CHROMIUM || findChromium();
const launchOptions = executablePath ? { executablePath } : {};

export default defineConfig({
  testDir: 'tests/e2e',
  webServer: {
    command: 'npm run build && npm run preview',
    port: 4173,
    reuseExistingServer: true,
  },
  use: { baseURL: 'http://localhost:4173', launchOptions },
  projects: [
    { name: 'desktop', use: { viewport: { width: 1440, height: 900 } } },
    { name: 'mobile', use: { viewport: { width: 390, height: 844 } } },
  ],
});
