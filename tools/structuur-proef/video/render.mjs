// Rendert een tijdlijn met stage.html, frame voor frame (JPEG naar ffmpeg, één mp4 per blok). Kopie uit videos-v12, bescheiden:
// standaard 24 fps, 1280x720 (SCALE 2/3 van het 1920x1080-podium), één werker, CRF 23, -preset veryfast.
//   node render.mjs timeline.json jobs.json          (jobs: [{f0, f1, out}])
//   node render.mjs timeline.json --poster t out.jpg  (één beeld, zonder ondertitel)
//   node render.mjs timeline.json --stills t1,t2 prefix  (testbeelden)
import fs from 'node:fs'; import path from 'node:path'; import { spawn } from 'node:child_process';
const { chromium } = await import('/home/claude/escape18/tests/e2e/node_modules/playwright/index.mjs');
const HERE = path.dirname(new URL(import.meta.url).pathname); const BOUW = path.dirname(HERE);
const REC = 'file://' + BOUW + '/rec/', PRINT = 'file://' + BOUW + '/rec/print/';
const FPS = Number(process.env.FPS || 24); const WORKERS = Number(process.env.WORKERS || 1); const SCALE = Number(process.env.SCALE || 2 / 3);
const [tlPath, mode, a3, a4] = process.argv.slice(2);
const TL = JSON.parse(fs.readFileSync(tlPath, 'utf8'));
const browser = await chromium.launch({ channel: 'chrome', args: ['--allow-file-access-from-files', '--disable-web-security', '--font-render-hinting=none'] });
async function mkPage() {
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: SCALE });
  page.on('pageerror', e => console.error('stage:', e.message));
  await page.goto('file://' + HERE + '/stage.html');
  await page.evaluate(([tl, r, p]) => window.loadTimeline(tl, r, p), [TL, REC, PRINT]);
  await page.evaluate(() => window.ready());
  return page;
}
const shot = async (page, t, opts = {}) => { await page.evaluate(t => window.seek(t), t); return page.screenshot({ type: 'jpeg', quality: opts.q || 90, ...(opts.path ? { path: opts.path } : {}) }); };
if (mode === '--poster') {
  const page = await mkPage(); await page.evaluate(() => { document.getElementById('cap').style.display = 'none'; });
  await shot(page, Number(a3), { path: a4, q: 92 }); console.log('poster', a4);
} else if (mode === '--stills') {
  const page = await mkPage();
  for (const t of a3.split(',').map(Number)) { const p = `${a4}-${t.toFixed(2)}.jpg`; await shot(page, t, { path: p }); console.log(p); }
} else {
  const jobs = JSON.parse(fs.readFileSync(mode, 'utf8'));
  let next = 0; const t0 = Date.now();
  async function worker(id) {
    const page = await mkPage();
    while (next < jobs.length) {
      const j = jobs[next++]; const tmp = j.out.replace(/\.mp4$/, '.tmp.mp4');
      const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', String(FPS), '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '23', '-pix_fmt', 'yuv420p', '-r', String(FPS), '-g', '60', tmp], { stdio: ['pipe', 'inherit', 'inherit'] });
      const done = new Promise((ok, no) => ff.on('close', c => c === 0 ? ok() : no(new Error('ffmpeg ' + c))));
      for (let f = j.f0; f < j.f1; f++) { const buf = await shot(page, f / FPS); if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r)); }
      ff.stdin.end(); await done; fs.renameSync(tmp, j.out);
      console.log(`[${id}] ${path.basename(j.out)} ${j.f1 - j.f0} frames, ${((Date.now() - t0) / 1000).toFixed(0)} s`);
    }
  }
  await Promise.all(Array.from({ length: Math.min(WORKERS, jobs.length) }, (_, i) => worker(i)));
}
await browser.close();
