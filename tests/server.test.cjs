// Runs the real Worker locally and uses the app in a browser: passcode, syncing, offline.
const { chromium } = require('playwright'), { spawn } = require('child_process'), A = require('assert'), fs = require('fs'), os = require('os'), path = require('path');
const root = path.join(__dirname, '..'), PORT = 8799, U = `http://localhost:${PORT}`, CODE = 'test-setup-code', PASS = 'correct horse 9', OUT = __dirname + '/out/';
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'dayhue-')); fs.mkdirSync(OUT, { recursive: true });
const dev = spawn('npx', ['wrangler', 'dev', '--port', PORT, '--persist-to', tmp, '--var', 'SETUP_CODE:' + CODE], { cwd: root, detached: true, env: { ...process.env, WRANGLER_SEND_METRICS: 'false', CI: '1' } });
let log = ''; dev.stdout.on('data', d => log += d); dev.stderr.on('data', d => log += d);
const raw = (p, body, h = {}) => fetch(U + '/api/' + p, { method: body ? 'POST' : 'GET', headers: { ...(body ? { 'content-type': 'application/json', origin: U } : {}), ...h }, body: body && JSON.stringify(body) });
const wait = ms => new Promise(r => setTimeout(r, ms));
const until = async (f, what) => { for (let i = 0; i < 80; i++) { if (await f().catch(() => false)) return; await wait(100); } throw new Error('timed out: ' + what); };
(async () => {
  for (let i = 0; i < 300 && !(await fetch(U).catch(() => 0)).ok; i++) await wait(100);
  // closed to strangers
  A.equal((await raw('log')).status, 401);
  A.equal((await raw('log', { ops: [{ doc: 'settings', patch: { goal: 7 } }] })).status, 401);
  A.equal((await raw('login', { pass: 'x' })).status, 409);
  A.equal((await raw('seed', { code: 'wrong', ops: [] })).status, 403);
  A.equal((await raw('seed', { code: CODE, ops: [{ doc: '2026-12', patch: { e: { a: { t: 'squats', d: '2026-12-28', v: 40 }, b: { t: 'sick', d: '2026-12-28', kind: 'Flu', end: '' } } } }] }, { origin: 'https://evil.example' })).status, 403);
  A.equal((await raw('seed', { code: CODE, ops: [{ doc: '2026-12', patch: { e: { a: { t: 'squats', d: '2026-12-28', v: 40 }, b: { t: 'sick', d: '2026-12-28', kind: 'Flu', end: '' } } } }] })).status, 200);

  const b = await chromium.launch(), errs = [];
  const phone = async () => { const c = await b.newContext({ viewport: { width: 390, height: 844 }, timezoneId: 'Europe/London' }), p = await c.newPage(); p.setDefaultTimeout(8000);p.on('pageerror', e => errs.push(e.message)); p.on('console', m => /Content Security/.test(m.text()) && errs.push(m.text())); return [c, p]; };
  const [c1, p1] = await phone();
  // first use through the setup link
  await p1.goto(U + '/#setup-' + CODE); await p1.fill('#pc', PASS); await p1.fill('#pc2', PASS + 'x'); await p1.click('#lb'); A.match(await p1.textContent('#le'), /match/);
  await p1.screenshot({ path: OUT + 'setup.png' });
  await p1.fill('#pc2', PASS); await p1.click('#lb'); await p1.waitForSelector('#lock', { state: 'hidden' });
  A.match(await p1.textContent('#ill'), /Flu, day/); A.equal(new URL(p1.url()).hash, '');
  const cookie = (await c1.cookies())[0]; A.ok(cookie.httpOnly && cookie.secure && cookie.sameSite === 'Lax');
  A.equal((await raw('setup', { code: CODE, pass: 'another pass' })).status, 403, 'a setup link works once');
  A.equal((await raw('seed', { code: CODE, ops: [] })).status, 403);
  // log, reload, still there
  await p1.click('#types [data-t=squats]'); await p1.fill('#v', '30'); await p1.click('#f .save'); await until(async () => /30 today/.test(await p1.textContent('#types')), 'log');
  await p1.reload(); await until(async () => /30 today/.test(await p1.textContent('#types')), 'reload');
  // second device
  const [c2, p2] = await phone(); await p2.goto(U); await p2.fill('#pc', 'nope nope'); await p2.click('#lb'); await until(async () => /isn't right/.test(await p2.textContent('#le')), 'wrong');
  await p2.screenshot({ path: OUT + 'lock.png' });
  await p2.fill('#pc', PASS); await p2.click('#lb'); await until(async () => /30 today/.test(await p2.textContent('#types')), 'second device');
  // offline: open from cache, log on one device while the other logs online, then sync both
  await p1.evaluate(() => navigator.serviceWorker.ready); await p1.reload(); await until(() => p1.evaluate(() => !!navigator.serviceWorker.controller), 'worker');
  await c1.setOffline(true); await p1.reload(); await until(async () => /30 today/.test(await p1.textContent('#types')), 'offline open');
  await p1.click('#types [data-t=gym]'); await p1.fill('#v', '45'); await p1.click('#f .save'); await until(async () => /offline\. 1 change is saved/.test(await p1.textContent('#stat')), 'offline note');
  await p1.screenshot({ path: OUT + 'offline.png' });
  await p2.click('#types [data-t=running]'); await p2.fill('#v', '5'); await p2.click('#f .save'); await until(async () => /5 km today/.test(await p2.textContent('#types')), 'run');
  await p1.reload(); await until(async () => /45 min today/.test(await p1.textContent('#types')), 'queue survives reload');
  await c1.setOffline(false); await until(async () => { const t = await p1.textContent('#types'); return /5 km today/.test(t) && /45 min today/.test(t) && await p1.isHidden('#stat'); }, 'sync');
  await p2.reload(); await until(async () => /45 min today/.test(await p2.textContent('#types')), 'both');
  // bad documents refused
  const h = { cookie: 'dayhue=' + cookie.value };
  A.equal((await raw('log', { ops: [{ doc: '../x', patch: {} }] }, h)).status, 400);
  A.equal((await raw('log', { ops: [] }, { ...h, origin: 'https://evil.example' })).status, 403);
  // delete stays deleted, sign out clears the device
  await p2.click('nav a[href="#history"]'); await p2.locator('.it', { hasText: 'Gym' }).getByText('Delete').click(); await wait(400);
  A.ok(!JSON.stringify(await (await raw('log', null, h)).json()).includes('"gym"'));
  await p2.goto(U + '/#options'); await p2.click('#out'); await p2.waitForSelector('#lock:not([hidden])'); A.equal(await p2.evaluate(() => localStorage.getItem('dayhue:docs')), null);
  // guessing locks sign-in, but signed-in devices carry on
  for (let i = 0; i < 5; i++) await raw('login', { pass: 'guess' + i });
  A.equal((await raw('login', { pass: PASS })).status, 429); A.equal((await raw('log', null, h)).status, 200);
  A.deepEqual(errs, []); console.log('server ok'); await b.close();
})().catch(e => { console.log(e, log.slice(-1500)); process.exitCode = 1; }).finally(() => { try { process.kill(-dev.pid); } catch {} fs.rmSync(tmp, { recursive: true, force: true }); process.exit(); });
