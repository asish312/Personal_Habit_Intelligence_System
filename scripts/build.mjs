import { readFileSync, readdirSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { part, server, browser, page } from './module-bundle.mjs';
function walk(dir) {
  return readdirSync(dir, { withFileTypes: true })
    .flatMap((e) => (e.isDirectory() ? walk(join(dir, e.name)) : join(dir, e.name)))
    .map((x) => x.replaceAll('\\', '/'));
}
function read(paths) {
  return Object.fromEntries(paths.map((p) => [p, readFileSync(p, 'utf8')]));
}
const files = walk('src').filter((p) => p.endsWith('.mjs')),
  contracts = files.filter((p) => p.startsWith('src/contracts/')),
  backend = files.filter((p) => p.startsWith('src/backend/')),
  frontend = files.filter((p) => p.startsWith('src/frontend/'));
const corePaths = [
    ...contracts,
    ...frontend.filter((p) => /src\/frontend\/(shared|entities|features)\//.test(p))
  ],
  uiPaths = frontend.filter((p) => !corePaths.includes(p));
const core = part(read(corePaths)),
  ui = part(read(uiPaths)),
  demo = part(
    read([
      ...backend.filter((p) => !p.includes('/adapters/')),
      ...files.filter((p) => p.startsWith('src/preview/'))
    ])
  );
const shell = readFileSync('src/frontend/app/shell.html', 'utf8'),
  photo = readFileSync('src/frontend/assets/cassini-pia06193.jpg').toString('base64'),
  css = readFileSync('src/frontend/app/styles.css', 'utf8').replace(
    '__CASSINI_IMAGE__',
    'data:image/jpeg;base64,' + photo
  );
const privateScript = browser(core, ui, '', 'load("src/frontend/app/private-entry.mjs");'),
  publicScript = browser(core, ui, demo, 'load("src/preview/entry.mjs").startPreview();'),
  gateway = server(read([...contracts, ...backend]));
new Function(privateScript);
new Function(publicScript);
new Function(gateway);
const outputs = {
  'apps-script/Gateway.gs': gateway,
  'apps-script/Index.html': page(shell, css, privateScript, 'private'),
  'docs/index.html': page(shell, css, publicScript, 'demo')
};
for (const [path, content] of Object.entries(outputs)) {
  if (process.argv.includes('--write')) {
    mkdirSync(path.slice(0, path.lastIndexOf('/')), { recursive: true });
    writeFileSync(path, content);
  } else if (readFileSync(path, 'utf8') !== content) throw Error('Stale generated output ' + path);
}
console.log('YUTORI build ' + (process.argv.includes('--write') ? 'generated' : 'verified'));
