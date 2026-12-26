// the particle list sorted by a characteristic
const { chromium } = require('playwright'), path = require('path');
(async () => { const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1366, height: 720 } }), bad = []; let fail = 0; p.on('pageerror', e => bad.push(e.message));
  const ok = (n, v, x) => { console.log(v ? 'ok  ' : 'FAIL', n, v ? '' : JSON.stringify(x).slice(0, 400)); if (!v) fail = 1; };
  await p.goto('file://' + path.join(__dirname, '../game/index.html')); await p.waitForFunction('window.game');
  await p.evaluate(() => { localStorage.setItem('pp-mine', JSON.stringify([{ f: '1:6.6:3.7:6.8:6', n: 'RDX', k: 'real', ml: 478, bl: 0, den: 1.82, h: 70 }, { k: 'mix', n: 'U + TNT', p: [['U', 1], ['TNT', 1]] }])); }); await p.reload(); await p.waitForFunction('window.game');
  await p.click('#tabs [data-k=mat]'); const top = () => p.evaluate(() => [...document.querySelectorAll('#pal .ranked button')].map(b => [b.getAttribute('aria-label'), b.querySelector('.fig').textContent])), sort = async k => { await p.selectOption('#sortby', k); return top(); };
  const num = s => parseFloat(s.replace('−', '-').replace(/,/g, '')) * (/billion/.test(s) ? 1e9 : /million/.test(s) ? 1e6 : 1), down = l => l.every((e, i) => !i || num(e[1]) <= num(l[i - 1][1]) * 1.001 + .51), names = l => l.map(e => e[0]);
  const keys = await p.evaluate(() => [...document.querySelector('#sortby').options].map(o => o.value).filter(Boolean)); ok('at least ten ways to sort', keys.length >= 10, keys);
  for (const k of keys) { const l = await sort(k); console.log('    ', k, l.length, l.slice(0, 4).map(e => e.join(' ')).join(' | '), '...', l.slice(-2).map(e => e.join(' ')).join(' | ')); ok(k + ' runs from high to low', l.length > 2 && down(l), l.slice(0, 12)); }
  let l = await sort('den'); ok('lead is denser than iron, iron than water', names(l).indexOf('Lead') < names(l).indexOf('Iron') && names(l).indexOf('Iron') < names(l).indexOf('Water'), names(l).slice(0, 20)); ok('the periodic table makes room', await p.isHidden('#eltab')); ok('mixtures and the like are counted, not guessed', /no figure/.test(await p.textContent('#pal')));
  l = await sort('ml'); ok('tungsten is among the last to melt', names(l).slice(0, 8).includes('Tungsten'), l.slice(0, 8));
  l = await sort('det'); ok('RDX I made beats TNT', names(l).includes('RDX') && names(l).indexOf('RDX') < names(l).indexOf('TNT'), l);
  await p.click('#sortup'); l = await top(); ok('and the other way round', names(l).indexOf('RDX') > names(l).indexOf('TNT'), l); await p.click('#sortup');
  await p.click('#cat [data-k=gas]'); l = await sort('den'); ok('with a filter: only gases', names(l).includes('Radon') && !names(l).includes('Iron'), l); await p.click('#cat [data-k=gas]');
  await p.fill('#q', 'iron'); l = await top(); ok('with a search', names(l).includes('Iron') && l.length < 15, l); await p.fill('#q', '');
  if (process.env.SHOT) await sort('mj'), await p.screenshot({ path: process.env.SHOT || 'n31.png' }); await p.click('#pal .ranked button'); ok('picking works', await p.isHidden('#tray'));
  await p.click('#tabs [data-k=mat]'); await sort(''); ok('usual order comes back', await p.isVisible('#eltab') && !(await top()).length); ok('no errors', !bad.length, bad); await b.close(); process.exit(fail); })();
