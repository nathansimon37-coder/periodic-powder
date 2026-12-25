// Keeps the game page up to date. Only the page is replaced, never the program around it.
// An update counts only if it is signed with the private key that matches update-key.pub.pem.
const crypto = require('crypto'), fs = require('fs'), path = require('path');
const VER = /^\d{1,4}\.\d{1,4}\.\d{1,4}$/, MAX = 20e6, SHELL = 1; // raise SHELL when an update needs a new program
const newer = (a, b) => { const x = a.split('.').map(Number), y = b.split('.').map(Number); for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] > y[i]; return false; };
const payload = m => Buffer.from(['periodic-powder', m.version, m.shell, m.size, m.sha256].join('\n'));
const fileName = v => `periodic-powder-${v}.html`;

function trusted(m, key) {
  try { return VER.test(m.version) && Number.isInteger(m.shell) && Number.isInteger(m.size) && m.size > 0 && m.size <= MAX && /^[0-9a-f]{64}$/.test(m.sha256) && crypto.verify(null, payload(m), key, Buffer.from(m.sig, 'base64')); } catch { return false; }
}
const intact = (m, body) => body.length === m.size && crypto.createHash('sha256').update(body).digest('hex') === m.sha256;

class Updater {
  constructor({ dir, current, url, key, fetch }) { Object.assign(this, { dir, current, url, key, fetch }); this.version = current; }
  read(name) { try { return JSON.parse(fs.readFileSync(path.join(this.dir, name), 'utf8')); } catch { return null; } }
  write(name, data) { fs.mkdirSync(this.dir, { recursive: true }); const f = path.join(this.dir, name); fs.writeFileSync(f + '.part', data); fs.renameSync(f + '.part', f); }
  // the saved update to run, or null to run the built-in game
  pick() {
    const m = this.read('latest.json'); this.version = this.current;
    if (!m || !trusted(m, this.key) || m.shell > SHELL || !newer(m.version, this.current)) return null;
    const s = this.read('state.json') || {}; if (s.bad === m.version) return null;
    const f = path.join(this.dir, fileName(m.version));
    try { if (!intact(m, fs.readFileSync(f))) return null; } catch { return null; }
    const tries = s.trying === m.version ? (s.tries || 0) + 1 : 1; // three starts in a row that never finished loading: give up on it
    if (tries > 3) { this.write('state.json', JSON.stringify({ bad: m.version })); return null; }
    this.write('state.json', JSON.stringify({ trying: m.version, tries })); this.version = m.version; return f;
  }
  worked() { try { this.write('state.json', '{}'); } catch {} }
  failed() { try { this.write('state.json', JSON.stringify({ bad: this.version })); } catch {} this.version = this.current; }
  // returns the version that was downloaded, 'program' if a new full download is needed, or null
  async check() {
    const get = async (name, max) => { const r = await this.fetch(this.url + name, { cache: 'no-store', signal: AbortSignal.timeout(60000) }); if (!r.ok) throw Error(name + ' ' + r.status); if (+r.headers.get('content-length') > max) throw Error('too big'); const b = Buffer.from(await r.arrayBuffer()); if (b.length > max) throw Error('too big'); return b; };
    const text = await get('latest.json', 5000), m = JSON.parse(text);
    if (!trusted(m, this.key)) throw Error('update is not signed by the right key');
    if (!newer(m.version, this.version)) return null;
    if (m.shell > SHELL) return 'program';
    if ((this.read('state.json') || {}).bad === m.version) return null;
    const body = await get(fileName(m.version), MAX); if (!intact(m, body)) throw Error('damaged download');
    this.write(fileName(m.version), body); this.write('latest.json', text);
    for (const f of fs.readdirSync(this.dir)) if (/^periodic-powder-.*\.html(\.part)?$/.test(f) && f !== fileName(m.version) && f !== fileName(this.version)) try { fs.unlinkSync(path.join(this.dir, f)); } catch {}
    return m.version;
  }
}
module.exports = { Updater, payload, fileName, newer, SHELL, VER };
