"""Joins the sources into one offline page: app/index.html (and game/game.js, which the tests load)."""
import base64, os, re
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); G = os.path.join(R, 'game')
rd = lambda f: open(os.path.join(G, f), encoding='utf8').read()
g = rd('game.tmpl.js')
core = rd('core.js').replace('__MAP__', open(os.path.join(R, 'rust', 'map.json')).read()).replace('__WASM__', base64.b64encode(open(os.path.join(R, 'rust', 'sim.wasm'), 'rb').read()).decode())
assert g.count('//CORE\n') == 1; g = g.replace('//CORE\n', core)
for mark, f in (('//CHEM\n', 'chem.js'), ('//MOVE\n', 'phys.js'), ('//SOFT\n', 'soft.js'), ('//MELEE\n', 'melee.js'), ('//GEL\n', 'gel.js'), ('//EXPAND\n', 'expand.js'), ('//WILD\n', 'wild.js'), ('//WEATHER\n', 'weather.js'), ('//WIRES\n', 'wires.js'), ('//REACTOR\n', 'reactor.js'), ('//CLONE\n', 'clone.js'), ('//LASER\n', 'laser.js'), ('//SITE\n', 'site.js'), ('//NEWT\n', 'newt.js'), ('//PULL\n', 'pull.js'), ('//DAILY\n', 'daily.js'), ('//ELECTRO\n', 'electro.js'), ('//WARMTH\n', 'warmth.js'), ('//COLLIDE\n', 'collide.js'), ('//FUN\n', 'fun.js'), ('//STUFF\n', 'stuff.js'), ('//STRANGE\n', 'strange.js'), ('//NOTES\n', 'notes.js'), ('//ACID\n', 'acid.js'), ('//PEOPLE\n', 'people.js'), ('//ANIMALS\n', 'animals.js'), ('//GRAVITY\n', 'gravity.js'), ('//STORM\n', 'storm.js'), ('//HEROES\n', 'heroes.js'), ('//FISSION\n', 'fission.js'), ('//ULT\n', 'ult.js'), ('//BURST\n', 'burst.js'), ('//NUKE\n', 'nuke.js'), ('//RIPPLE\n', 'ripple.js'), ('//TIME\n', 'time.js'), ('//FLUID\n', 'fluid.js'), ('//WATER\n', 'water.js'), ('//FLOW\n', 'flow.js'), ('//PARTICLES\n', 'particles.js'), ('//TEXTURE\n', 'texture.js'), ('//LOOKS\n', 'gl.js'), ('//SOUND\n', 'sound.js'), ('//MENU\n', 'menu.js'), ('//STAMPS\n', 'stamps.js'), ('//FOLDER\n', 'folder.js'), ('//BUILDS\n', 'builds.js'), ('//MAPS\n', 'maps.js'), ('//GOALS\n', 'goals.js'), ('//ALLOY\n', 'alloy.js'), ('//CREATE\n', 'create.js'), ('//MAKER\n', 'maker.js')):
    assert g.count(mark) == 1, mark; g = g.replace(mark, rd(f))
open(os.path.join(G, 'game.js'), 'w', encoding='utf8').write(g)
css = ''
for fam, pkg, ws in (('Barlow', 'barlow', (400, 500, 600)), ('Barlow Semi Condensed', 'barlow-semi-condensed', (500, 600, 700))):
    for w in ws:
        b = base64.b64encode(open(os.path.join(G, 'fonts', f'{pkg}-latin-{w}-normal.woff2'), 'rb').read()).decode()
        css += f"@font-face{{font-family:'{fam}';font-weight:{w};src:url(data:font/woff2;base64,{b}) format('woff2')}}\n"
h = re.sub(r'<link rel="stylesheet"[^>]*>\n', '', rd('index.html')).replace('<style>', '<style>\n' + css)
for f, src in (('elements.js', rd('elements.js')), ('compounds.js', rd('compounds.js')), ('game.js', g)): h = h.replace(f'<script src="{f}"></script>', '<script>\n' + src + '\n</script>')
assert 'http' not in re.sub(r'base64,[^)]*', '', h), 'the page must not load anything from the internet'
open(os.path.join(R, 'app', 'index.html'), 'w', encoding='utf8').write(h)
