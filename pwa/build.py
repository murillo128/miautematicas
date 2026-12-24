"""Build the standalone web edition from the Android game's shared sources."""
import hashlib, json, shutil, sys
from pathlib import Path
src = Path(__file__).resolve().parent
repo = src.parent
out = Path(sys.argv[1]) if len(sys.argv)>1 else repo/'dist/pwa'
out.mkdir(parents=True,exist_ok=True)
for path in (repo/'web').rglob('*'):
    if not path.is_file() or path.name=='privacy.js': continue
    target=out/path.relative_to(repo/'web')
    target.parent.mkdir(exist_ok=True,parents=True)
    shutil.copyfile(path,target)
for name in ['site.webmanifest','install.js','privacy.js','apple-touch-icon.png','icon-192.png']:
    shutil.copyfile(src/name,out/name)
shutil.copyfile(repo/'store-listing/es-ES/graphics/app-icon-512.png',out/'icon-512.png')
def replace(name,old,new):
    path=out/name
    text=path.read_text()
    assert text.count(old)==1,old
    path.write_text(text.replace(old,new))
replace('index.html',', viewport-fit=cover','')
replace('index.html',"connect-src 'none'", "connect-src 'self'; worker-src 'self'; manifest-src 'self'")
replace('index.html','  <title>', '''  <link rel="manifest" href="./site.webmanifest">
  <link rel="apple-touch-icon" href="./apple-touch-icon.png">
  <link rel="icon" href="./icon-192.png">
  <meta name="apple-mobile-web-app-title" content="Miautemáticas">
  <meta name="apple-mobile-web-app-capable" content="yes">
  <meta name="mobile-web-app-capable" content="yes">
  <meta name="description" content="Aprende las tablas del 1 al 10, practica divisiones y reúne una pandilla de doce gatitos.">
  <script defer src="./install.js"></script>
  <title>''')
replace('app.js','Sin internet, sin anuncios y sin compras.<br>Tu progreso se guarda en este dispositivo.', 'Sin anuncios ni compras.<br>Tu progreso se guarda en este navegador o app web.<br><span id="offline-state" role="status">${window.offlineLabel}</span><br>${window.installHint}')
replace('app.js','Miautemáticas · ${VERSION}', 'Miautemáticas web · ${VERSION}')
# Wire the private test controls into the web build only. Every insertion
# must match exactly once so a game refactor cannot silently change the hooks.
replace('app.js', "(() => {\n  'use strict';", "(async () => {\n  'use strict';")
replace('app.js', "  const STORAGE_KEY = 'miautematicas.progress.v1';",
        (src/'debug.js').read_text() + """
  const debug = location.search ? await openDebugMode() : null;
  const STORAGE_KEY = debug ? 'miautematicas.debug.v1' : 'miautematicas.progress.v1';""")
def after(anchor, line):
    replace('app.js', anchor, anchor + '\n' + line)
after('    screen.dataset.view = state.screen;', '    debug?.decorate(screen);')
after('  function resultsView() {', '    const discovery = debug?.result();\n    if (discovery) return discovery;')
replace('app.js', "    setScreen(state.session?.completed ? 'results' : 'home');",
        "    if (!debug?.returnToGame()) setScreen(state.session?.completed ? 'results' : 'home');")
after("    if (state.screen === 'achievement') { continueDream(); return true; }",
      '    if (debug?.advance()) return true;')
replace('app.js', "      case 'welcome': welcomePandilla(); break;", """      case 'debug-continue': debug?.advance(); break;
      case 'welcome': if (!debug?.advance()) welcomePandilla(); break;""")
replace('app.js', 'Borrar el progreso', "${debug ? 'Reiniciar la partida de pruebas' : 'Borrar el progreso'}")
replace('app.js', '¿Borrar todo el progreso?', "${debug ? '¿Reiniciar solo las pruebas?' : '¿Borrar todo el progreso?'}")
replace('app.js', 'Empezarás de nuevo con Miso.',
        "Empezarás de nuevo con Miso.${debug ? ' Tu partida habitual se conserva.' : ''}")
with (out/'styles.css').open('a') as css:
    css.write('\n' + (src/'results.css').read_text())
    css.write('\n' + (src/'debug.css').read_text())
# Keep the recovery page outside the cache, even on successive builds.
shutil.copyfile(src/'actualizar.html',out/'actualizar.html')
files=sorted(p.relative_to(out).as_posix() for p in out.rglob('*') if p.is_file() and p.name not in ('sw.js','actualizar.html'))
assert all(p.split('/')[0] in ('art','fonts') or '/' not in p for p in files)
sw=(src/'sw.js').read_text()
digest=hashlib.sha256(sw.encode())
for f in files:
    digest.update(f.encode())
    digest.update((out/f).read_bytes())
(out/'sw.js').write_text(sw.replace('__FILES__',json.dumps(files)).replace('__VERSION__',digest.hexdigest()[:16]))
print(len(files),'assets',digest.hexdigest()[:16])
