import { chromium } from 'playwright';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const wavPath = path.join(__dirname, 'test-fixtures/test.wav');
const BASE = process.env.PLAYWRIGHT_BASE_URL || 'http://localhost:5173';

const IGNORED_PAGE_ERRORS = [
  'signal is aborted without reason',
  'Spectrogram request cancelled',
  'Analysis cancelled',
];

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));

await page.goto(`${BASE}/console`, { waitUntil: 'networkidle', timeout: 30000 });

await page.locator('input[type="file"]').first().setInputFiles(wavPath);
await page.waitForSelector('text=Ready for analysis', { timeout: 15000 });
console.log('✓ Upload card stays visible');

await page.waitForSelector('text=Waveform', { timeout: 10000 });
console.log('✓ Visualization panel visible');

const runBtn = page.getByRole('button', { name: 'Run Analysis' });
await runBtn.waitFor({ state: 'visible', timeout: 10000 });
await page.waitForFunction(
  (btn) => !btn.disabled,
  await runBtn.elementHandle(),
  { timeout: 10000 },
);
await runBtn.click();

// Fast backends may skip the analyzing state — accept either path
await Promise.race([
  page.waitForSelector('text=Analyzing...', { timeout: 5000 }),
  page.waitForSelector('text=Primary Detection', { timeout: 60000 }),
]);
console.log('✓ Analysis started or completed');

const overlayVisible = await page.locator('text=Analyzing signatures').count();
if (overlayVisible > 0) console.log('✓ Processing overlay active');

await page.waitForSelector('text=Primary Detection', { timeout: 60000 });
console.log('✓ Results revealed');

const overlayCount = await page.locator('text=Analyzing signatures').count();
if (overlayCount !== 0) throw new Error('Overlay still visible after completion');
console.log('✓ Overlay removed on response');

await page.getByRole('button', { name: 'Run Again' }).click();
await Promise.race([
  page.waitForSelector('text=Analyzing...', { timeout: 5000 }),
  page.waitForSelector('text=Primary Detection', { timeout: 60000 }),
]);
await page.waitForSelector('text=Primary Detection', { timeout: 60000 });
console.log('✓ Re-analysis completed without reset');

const critical = errors.filter(
  (msg) => !IGNORED_PAGE_ERRORS.some((ignored) => msg.includes(ignored)),
);
if (critical.length) {
  console.error('Page errors:', critical);
  process.exitCode = 1;
} else {
  console.log('All workflow checks passed.');
}

await browser.close();
