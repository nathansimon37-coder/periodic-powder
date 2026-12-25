// Runs the real program against a local server. Needs: ELECTRON (path to electron), KEY (private key file), playwright.
const { _electron } = require('playwright'), http = require('http'), fs = require('fs'), os = require('os'), path = require('path'), { execFileSync } = require('child_process');
const R = path.join(__dirname, '..'), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'pp-')), web = path.join(tmp, 'web'), data = path.join(tmp, 'data'); let up = true;
const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) process.exitCode = 1; };
const srv = http.createServer((q, r) => { try { if (!up) throw 0; const b = fs.readFileSync(path.join(web, path.basename(q.url))); r.end(b); } catch { r.statusCode = 404; r.end(); } });
const publish = v => execFileSync('node', [path.join(R, 'tools/publish.js'), process.env.KEY, web], { env: { ...process.env, PP_VERSION: v } });
const run = async (f, wait = 1500) => { const a = await _electron.launch({ executablePath: process.env.ELECTRON, args: ['--no-sandbox', path.join(R, 'app')], env: { ...process.env, PP_DATA: data, PP_URL: `http://127.0.0.1:${srv.address().port}/`, PP_VERSION: '1.0.0' } });
  const p = await a.firstWindow(); await p.waitForFunction('window.game', null, { timeout: 15000 }); await p.waitForTimeout(wait); const t = await a.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows()[0].getTitle()); const v = f && await p.evaluate(f); await a.close(); return [t, v]; };
srv.listen(0, '127.0.0.1', async () => { try {
  let r; const page = path.join(R, 'app/index.html'), J = path.join(web, 'latest.json'), edit = f => fs.writeFileSync(J, JSON.stringify(f(JSON.parse(fs.readFileSync(J)))));
  r = await run(() => localStorage.setItem('keep', 'my save')); ok(r[0] === 'Periodic Powder 1.0.0', 'nothing published: ' + r[0]);
  publish('1.1.0'); r = await run(); ok(/1\.0\.0 \(1\.1\.0 is ready/.test(r[0]), 'downloads: ' + r[0]);
  up = false; r = await run(() => localStorage.getItem('keep')); ok(r[0] === 'Periodic Powder 1.1.0', 'offline, runs the update: ' + r[0]); ok(r[1] === 'my save', 'saves carry over'); up = true;
  publish('1.2.0'); const good = fs.readFileSync(J); edit(m => ({ ...m, version: '9.0.0' })); fs.copyFileSync(path.join(web, 'periodic-powder-1.2.0.html'), path.join(web, 'periodic-powder-9.0.0.html')); r = await run(); ok(r[0] === 'Periodic Powder 1.1.0', 'forged version refused: ' + r[0]);
  fs.writeFileSync(J, good); fs.appendFileSync(path.join(web, 'periodic-powder-1.2.0.html'), '<script>evil</script>'); r = await run(); ok(r[0] === 'Periodic Powder 1.1.0', 'altered page refused: ' + r[0]);
  fs.appendFileSync(path.join(data, 'update/periodic-powder-1.1.0.html'), 'x'); up = false; r = await run(); ok(r[0] === 'Periodic Powder 1.0.0', 'file damaged on disk, uses built-in: ' + r[0]); up = true;
  const src = fs.readFileSync(page); try { fs.writeFileSync(page, '<!doctype html><title>broken</title>'); publish('1.3.0'); } finally { fs.writeFileSync(page, src); }
  // a broken but signed release: downloaded, tried once, then dropped for the built-in game
  r = await run(); r = await run(); ok(r[0] === 'Periodic Powder 1.0.0', 'broken release falls back: ' + r[0]); publish('1.4.0'); await run(); r = await run(); ok(r[0] === 'Periodic Powder 1.4.0', 'and the next good one still installs: ' + r[0]);
} catch (e) { console.log('FAIL', e.message); process.exitCode = 1; } srv.close(); fs.rmSync(tmp, { recursive: true, force: true }); });
