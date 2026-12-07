// emberwick-shots.mjs — live playtest + 4 screenshots for Emberwick Lantern.
// Serves game/ over localhost, plays the WHOLE game with real mouse clicks
// (all 32 puzzles, ending in the festival), asserts the state after every
// step, then shoots the four staged views.
// Run: node emberwick-shots.mjs   (from the entry directory)

import { createServer } from 'node:http';
import { createReadStream, existsSync, mkdirSync, statSync, writeFileSync } from 'node:fs';
import { extname, join } from 'node:path';
import { createRequire } from 'node:module';

const requireShot = createRequire('/tmp/node_modules/playwright-core/index.js');
const { chromium } = requireShot('playwright-core');

const ENTRY = '/home/hatch/workspace/makefun/entries/best-point-and-click-game-20261206-2000';
const GAME_DIR = join(ENTRY, 'game');
const SHOTS_DIR = join(ENTRY, 'screenshots');
const CHROME = '/home/hatch/workspace/makefun/shot/chrome/chrome-headless-shell-linux64/chrome-headless-shell';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
};

const VIEWS = [
  { file: '1-cover.jpg', path: '/index.html?shot=cover', note: 'Square, 3 lamps lit, Maren talking, cat following, full pack' },
  { file: '2-workshop.jpg', path: '/index.html?shot=workshop', note: 'Workshop, forge stoked, lantern pieces, blueprint' },
  { file: '3-library.jpg', path: '/index.html?shot=library', note: 'Library, Ink the ghost, candle lit, cabinet open' },
  { file: '4-lighthouse.jpg', path: '/index.html?shot=lighthouse', note: 'Festival ending, 7/7 lamps, 32/32 puzzles' },
];

function serveFile(res, filePath) {
  if (!existsSync(filePath) || !statSync(filePath).isFile()) {
    res.writeHead(404, { 'content-type': 'text/plain' });
    res.end('not found');
    return;
  }
  res.writeHead(200, { 'content-type': MIME[extname(filePath)] || 'application/octet-stream' });
  createReadStream(filePath).pipe(res);
}

async function main() {
  mkdirSync(SHOTS_DIR, { recursive: true });
  const server = createServer((req, res) => {
    const url = new URL(req.url, 'http://127.0.0.1');
    const rel = url.pathname === '/' ? '/index.html' : url.pathname;
    serveFile(res, join(GAME_DIR, decodeURIComponent(rel)));
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const port = server.address().port;
  const base = 'http://127.0.0.1:' + port;

  const browser = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox'] });
  let failures = 0;
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    const errors = [];
    page.on('pageerror', (err) => errors.push(String(err)));
    page.on('console', (msg) => { if (msg.type() === 'error') errors.push(msg.text()); });
    await page.goto(base + '/index.html?new=1', { waitUntil: 'networkidle' });
    await page.waitForTimeout(600);

    const snap = () => page.evaluate(() => window.__emberwick.snapshot());
    const click = (x, y) => page.evaluate(([cx, cy]) => window.__emberwick.click(cx, cy), [x, y]);
    async function waitFor(check, label, timeout = 9000) {
      const t0 = Date.now();
      for (;;) {
        const s = await snap();
        if (check(s)) return s;
        if (Date.now() - t0 > timeout) throw new Error(`TIMEOUT waiting for ${label}; last snapshot ${JSON.stringify(s)}`);
        await page.waitForTimeout(200);
      }
    }
    async function advanceDialogue() {
      for (let i = 0; i < 12; i++) {
        const s = await snap();
        if (!s.dialogueOpen) return;
        await click(640, 620);
        await page.waitForTimeout(250);
      }
      throw new Error('dialogue did not close after 12 clicks');
    }
    async function drainDialogue() {
      for (let i = 0; i < 12; i++) {
        const s = await snap();
        if (!s.dialogueOpen) return;
        await click(640, 620);
        await page.waitForTimeout(200);
      }
      throw new Error('dialogue did not close while draining');
    }
    // Click a hotspot/exit/slot only after any open dialogue is closed,
    // otherwise the click would just advance the dialogue.
    async function clickHot(x, y) {
      await drainDialogue();
      await click(x, y);
    }
    function check(cond, label, s) {
      if (cond) console.log('  ok:', label);
      else { failures++; console.log('  FAIL:', label, JSON.stringify(s)); }
    }

    // --- the full playthrough, every puzzle in order ---
    let s = await snap();
    check(s.dialogueOpen, 'intro dialogue opens (Maren)', s);
    await advanceDialogue();

    await clickHot(180, 668); s = await waitFor((v) => v.puzzlesSolved >= 2, 'take chalk');
    check(s.inventory.includes('chalk'), 'chalk in pack', s);
    await clickHot(452, 628); s = await waitFor((v) => v.puzzlesSolved >= 3, 'pet cat');
    await advanceDialogue();
    check(s.inventory.includes('old_key'), 'pet cat -> old key', s);
    await clickHot(560, 500); s = await waitFor((v) => v.puzzlesSolved >= 4, 'read notice board');
    await advanceDialogue();

    await clickHot(52, 380); s = await waitFor((v) => v.scene === 'workshop', 'exit to workshop');
    await clickHot(210, 330); s = await waitFor((v) => v.puzzlesSolved >= 5, 'take frame');
    await clickHot(430, 420); s = await waitFor((v) => v.puzzlesSolved >= 6, 'take wick');
    await clickHot(640, 480); s = await waitFor((v) => v.inventory.includes('oil_can_empty'), 'empty can from barrel');
    await advanceDialogue();
    await clickHot(640, 480); s = await waitFor((v) => v.puzzlesSolved >= 7, 'fill oil can');
    await advanceDialogue();
    await clickHot(880, 470); s = await waitFor((v) => v.inventory.includes('lantern_frame_wick'), 'frame + wick fitted');
    await advanceDialogue();
    await clickHot(880, 470); s = await waitFor((v) => v.puzzlesSolved >= 8, 'build lantern');
    check(s.inventory.includes('lantern'), 'lantern built', s);
    await clickHot(1000, 600); s = await waitFor((v) => v.puzzlesSolved >= 9, 'take bellows');
    await clickHot(1120, 420); s = await waitFor((v) => v.puzzlesSolved >= 10, 'stoke forge');
    // Select the lantern (inventory slot 2) and use it on the forge.
    await clickHot(172, 744); await page.waitForTimeout(200);
    await clickHot(1120, 420); s = await waitFor((v) => v.puzzlesSolved >= 11, 'light lantern at forge');
    check(s.inventory.includes('lantern_lit'), 'lantern is lit', s);
    await advanceDialogue();
    await clickHot(760, 300); s = await waitFor((v) => v.puzzlesSolved >= 12, 'read blueprint');
    await advanceDialogue();
    await clickHot(120, 300); s = await waitFor((v) => v.puzzlesSolved >= 13, 'light workshop lamp');
    check(s.lampsLit === 1, '1 lamp lit', s);

    await clickHot(1228, 380); s = await waitFor((v) => v.scene === 'square', 'back to square');
    await clickHot(985, 500); s = await waitFor((v) => v.puzzlesSolved >= 14, 'light square lamp');
    await advanceDialogue();
    await clickHot(1228, 380); s = await waitFor((v) => v.scene === 'library', 'exit to library');
    await clickHot(300, 520); await waitFor((v) => v.dialogueOpen, 'Ink talks'); await advanceDialogue();
    await clickHot(620, 430); s = await waitFor((v) => v.puzzlesSolved >= 15, 'move ladder');
    await clickHot(620, 220); s = await waitFor((v) => v.puzzlesSolved >= 16, 'take star chart');
    await advanceDialogue();
    await clickHot(900, 520); s = await waitFor((v) => v.puzzlesSolved >= 17, 'light candle');
    await advanceDialogue();
    await clickHot(900, 520); s = await waitFor((v) => v.puzzlesSolved >= 18, 'take brass key');
    await advanceDialogue();
    await clickHot(1120, 420); s = await waitFor((v) => v.puzzlesSolved >= 19, 'open cabinet');
    await advanceDialogue();
    check(s.inventory.includes('brass_gear') && s.inventory.includes('lens_cloth'), 'gear + cloth from cabinet', s);
    await clickHot(150, 320); s = await waitFor((v) => v.puzzlesSolved >= 20, 'light library lamp');
    await advanceDialogue();

    await clickHot(52, 380); s = await waitFor((v) => v.scene === 'square', 'back to square 2');
    await clickHot(640, 660); s = await waitFor((v) => v.scene === 'pier', 'exit to pier');
    await clickHot(560, 560); s = await waitFor((v) => v.puzzlesSolved >= 21, 'search crates -> twine');
    await clickHot(300, 540); await waitFor((v) => v.dialogueOpen, 'Bram talks'); await advanceDialogue();
    // Select twine (find its slot) and use it on Bram.
    s = await snap();
    const twineIdx = s.inventory.indexOf('twine');
    await clickHot(16 + twineIdx * 64 + 28, 744); await page.waitForTimeout(200);
    await clickHot(300, 540); s = await waitFor((v) => v.puzzlesSolved >= 22, 'trade twine for fish');
    await advanceDialogue();
    check(s.inventory.includes('fish'), 'fish in pack', s);
    await clickHot(180, 480); s = await waitFor((v) => v.puzzlesSolved >= 23, 'light pier lamp');
    await advanceDialogue();
    s = await snap();
    const fishIdx = s.inventory.indexOf('fish');
    await clickHot(16 + fishIdx * 64 + 28, 744); await page.waitForTimeout(200);
    await clickHot(980, 420); s = await waitFor((v) => v.puzzlesSolved >= 24, 'feed gull -> harbour key');
    await advanceDialogue();
    check(s.inventory.includes('harbour_key'), 'harbour key in pack', s);

    await clickHot(1228, 380); s = await waitFor((v) => v.scene === 'clocktower', 'exit to clock tower');
    await clickHot(560, 380); s = await waitFor((v) => v.puzzlesSolved >= 25, 'oil gears');
    await advanceDialogue();
    await clickHot(640, 180); s = await waitFor((v) => v.puzzlesSolved >= 26, 'fit brass gear');
    await advanceDialogue();
    await clickHot(640, 180); s = await waitFor((v) => v.puzzlesSolved >= 27, 'set clock to midnight');
    await advanceDialogue();
    await clickHot(1060, 400); s = await waitFor((v) => v.puzzlesSolved >= 28, 'ring midnight bell');
    await advanceDialogue();
    await clickHot(1180, 560); s = await waitFor((v) => v.puzzlesSolved >= 29, 'light tower lamp');
    await advanceDialogue();

    await clickHot(52, 380); s = await waitFor((v) => v.scene === 'pier', 'back to pier');
    await clickHot(640, 660); s = await waitFor((v) => v.scene === 'square', 'back to square 3');
    await clickHot(1180, 520); s = await waitFor((v) => v.scene === 'lighthouse', 'unlock lighthouse door');
    await advanceDialogue();
    await clickHot(640, 330); s = await waitFor((v) => v.puzzlesSolved >= 30, 'clean great lens');
    await advanceDialogue();
    await clickHot(1180, 560); s = await waitFor((v) => v.puzzlesSolved >= 31, 'light stair lamp');
    await advanceDialogue();
    await clickHot(640, 480); s = await waitFor((v) => v.puzzlesSolved >= 32, 'light great lamp');
    s = await snap();
    check(s.ending === 'festival', 'festival ending (7/7 lamps)', s);
    check(s.lampsLit === 7 && s.puzzlesSolved === 32, '7 lamps, 32 puzzles', s);
    console.log('PLAYTEST ERRORS:', errors.length ? errors.join(' | ') : 'none');
    console.log('PLAYTEST FAILURES:', failures);
    await page.close();

    // --- screenshots ---
    for (const view of VIEWS) {
      const sp = await browser.newPage({ viewport: { width: 1280, height: 800 } });
      const errs = [];
      sp.on('pageerror', (err) => errs.push(String(err)));
      sp.on('console', (msg) => { if (msg.type() === 'error') errs.push(msg.text()); });
      await sp.goto(base + view.path, { waitUntil: 'networkidle' });
      await sp.waitForTimeout(700);
      await sp.evaluate(() => window.__emberwick.restage());
      await sp.waitForTimeout(120);
      const shot = await sp.screenshot({ type: 'jpeg', quality: 82 });
      writeFileSync(join(SHOTS_DIR, view.file), shot);
      console.log(view.file, shot.length + ' bytes', shot.length <= 262144 ? 'under 256 KiB' : 'OVER 256 KiB!', errs.length ? 'ERRORS: ' + errs.join(' | ') : 'ok', '-', view.note);
      await sp.close();
    }
  } finally {
    await browser.close();
    server.close();
  }
  console.log(failures === 0 ? 'DONE — all checks passed' : `DONE — ${failures} FAILURES`);
  process.exit(failures === 0 ? 0 : 1);
}

main().catch((err) => { console.error(err); process.exit(1); });
