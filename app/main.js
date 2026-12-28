const { app, BrowserWindow, Menu, net } = require('electron');
const path = require('path'), fs = require('fs');
const { Updater } = require('./update');
Menu.setApplicationMenu(null);
app.commandLine.appendSwitch('enable-features', 'SharedArrayBuffer'); // lets the game share its memory between processor cores. The window only ever shows our own signed page, so nothing else gets at it
const test = !app.isPackaged && process.env; // tests may point at their own server, the real program cannot
if (test && test.PP_DATA) app.setPath('userData', test.PP_DATA);
app.whenReady().then(() => {
  const up = new Updater({ dir: path.join(app.getPath('userData'), 'update'), current: (test && test.PP_VERSION) || app.getVersion(),
    url: (test && test.PP_URL) || 'https://raw.githubusercontent.com/nathansimon37-coder/periodic-powder/main/update/',
    key: fs.readFileSync(path.join(__dirname, 'update-key.pub.pem')), fetch: (u, o) => net.fetch(u, o) });
  const win = new BrowserWindow({ width: 1440, height: 900, minWidth: 720, minHeight: 600, backgroundColor: '#1d3fa8', title: 'Periodic Powder', icon: path.join(__dirname, 'icon.png'),
    webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true } });
  const wc = win.webContents, title = s => { if (!win.isDestroyed()) win.setTitle(`Periodic Powder ${up.version}${s || ''}`); };
  win.on('page-title-updated', e => e.preventDefault());
  wc.setWindowOpenHandler(() => ({ action: 'deny' }));
  wc.on('will-navigate', e => e.preventDefault());
  wc.on('before-input-event', (e, i) => {
    if (i.type !== 'keyDown') return;
    if (i.key === 'F11') win.setFullScreen(!win.isFullScreen());
    if (i.key === 'Escape' && win.isFullScreen()) win.setFullScreen(false);
  });
  const builtIn = () => { title(); return win.loadFile(path.join(__dirname, 'index.html')).catch(() => {}); };
  let file = null; try { file = up.pick(); } catch {}
  const start = async () => {
    if (!file) return builtIn();
    let gone; const crash = new Promise(r => { gone = () => r(false); wc.once('render-process-gone', gone); });
    const run = win.loadFile(file).then(() => wc.executeJavaScript('!!(window.game&&game.count)')).catch(() => false);
    const ok = await Promise.race([run, crash]); wc.off('render-process-gone', gone);
    if (win.isDestroyed()) return;
    if (ok) { up.worked(); title(); } else { up.failed(); await builtIn(); }
  };
  start().then(() => up.check()).then(v => {
    if (v === 'program') title(' (a new version needs a full download)');
    else if (v) title(` (${v} is ready, restart to use it)`);
  }).catch(e => console.log('Update check:', e.message)); // offline or blocked: carry on with this version
});
app.on('window-all-closed', () => app.quit());
