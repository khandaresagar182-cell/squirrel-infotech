// Bake the drawn home-hero backdrop to assets/studio/hero-meadow-{1440,2880}.webp:
//   node scripts/bake-meadow.mjs
// Needs a local Chrome or Edge (set CHROME=<path> to choose one). Run it after changing
// meadowBackdrop() in woodland.mjs, then run render.mjs to refresh the asset manifest.
// To use a painted plate instead, save 1440 × 810 and 2880 × 1620 WebP files under those names.
import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { meadowBackdrop } from './woodland.mjs';

const root = new URL('../', import.meta.url);
const candidates = [process.env.CHROME,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome', '/usr/bin/chromium'].filter(Boolean);
const chrome = candidates.find(path => existsSync(path));
if (!chrome) throw new Error('No Chrome or Edge found. Set CHROME to its executable path.');

const work = mkdtempSync(join(tmpdir(), 'bake-meadow-'));
const page = join(work, 'backdrop.html');
const art = new URL('assets/studio/', root).href;
writeFileSync(page, `<!doctype html><style>html,body{margin:0;background:#000}svg{display:block}</style>${meadowBackdrop(art)}`);

const port = 9400 + Math.floor(Math.random() * 500);
const browser = spawn(chrome, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--allow-file-access-from-files',
  `--remote-debugging-port=${port}`, `--user-data-dir=${join(work, 'profile')}`, 'about:blank'], { stdio: 'ignore' });
const pause = ms => new Promise(resolve => setTimeout(resolve, ms));
try {
  let target;
  for (let i = 0; i < 150 && !target; i++) {
    await pause(200);
    try { target = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(t => t.type === 'page'); } catch {}
  }
  if (!target) throw new Error('Chrome did not start.');
  const socket = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => { socket.onopen = resolve; socket.onerror = reject; });
  let id = 0;
  const waiting = new Map();
  socket.onmessage = ({ data }) => {
    const message = JSON.parse(data);
    waiting.get(message.id)?.(message);
    waiting.delete(message.id);
  };
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    waiting.set(++id, message => message.error ? reject(new Error(message.error.message)) : resolve(message.result));
    socket.send(JSON.stringify({ id, method, params }));
  });

  for (const [width, scale] of [[1440, .75], [2880, 1.5]]) {
    await send('Emulation.setDeviceMetricsOverride', { width: 1920, height: 1080, deviceScaleFactor: scale, mobile: false });
    await send('Page.navigate', { url: pathToFileURL(page).href });
    // Wait for the oak plate to decode, then for two frames so the filters have painted.
    await send('Runtime.evaluate', { awaitPromise: true, expression: `new Promise(done => {
      const check = () => document.readyState === 'complete' ? requestAnimationFrame(() => requestAnimationFrame(done)) : setTimeout(check, 50);
      check(); })` });
    await pause(400);
    const { data } = await send('Page.captureScreenshot', { format: 'webp', quality: 84, clip: { x: 0, y: 0, width: 1920, height: 1080, scale: 1 } });
    const out = fileURLToPath(new URL(`assets/studio/hero-meadow-${width}.webp`, root));
    writeFileSync(out, Buffer.from(data, 'base64'));
    console.log(`${out}  ${Math.round(Buffer.from(data, 'base64').length / 1024)} KB`);
  }
  socket.close();
} finally {
  browser.kill();
  await pause(300);
  // Chrome can hold its profile for a moment after exiting; a leftover temp folder is harmless.
  try { rmSync(work, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 }); } catch {}
}
