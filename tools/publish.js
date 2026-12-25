// node tools/publish.js <private key file> [output folder]   Signs app/index.html as the version in app/package.json.
const fs = require('fs'), path = require('path'), crypto = require('crypto'), R = path.join(__dirname, '..');
const { payload, fileName, newer, SHELL, VER } = require('../app/update');
const [keyFile, out = path.join(R, 'update')] = process.argv.slice(2), key = crypto.createPrivateKey(fs.readFileSync(keyFile));
const pub = crypto.createPublicKey(key).export({ type: 'spki', format: 'pem' });
if (pub.trim() !== fs.readFileSync(path.join(R, 'app/update-key.pub.pem'), 'utf8').trim()) throw Error('this key does not match app/update-key.pub.pem');
const version = process.env.PP_VERSION || JSON.parse(fs.readFileSync(path.join(R, 'app/package.json'))).version; if (!VER.test(version)) throw Error('bad version');
fs.mkdirSync(out, { recursive: true }); let old; try { old = JSON.parse(fs.readFileSync(path.join(out, 'latest.json'))).version; } catch {}
if (old && !newer(version, old)) throw Error(`raise the version in app/package.json first (${old} is already published)`);
const body = fs.readFileSync(path.join(R, 'app/index.html')), m = { version, shell: SHELL, size: body.length, sha256: crypto.createHash('sha256').update(body).digest('hex') };
m.sig = crypto.sign(null, payload(m), key).toString('base64');
for (const f of fs.readdirSync(out)) if (/^periodic-powder-.*\.html$/.test(f) && f !== fileName(old || '')) fs.unlinkSync(path.join(out, f)); // keep the previous one for downloads in progress
fs.writeFileSync(path.join(out, fileName(version)), body); fs.writeFileSync(path.join(out, 'latest.json'), JSON.stringify(m, null, 1) + '\n'); console.log('published', version, 'to', out);
