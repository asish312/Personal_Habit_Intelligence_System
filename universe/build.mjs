import { readFileSync } from 'node:fs';

export function universeFiles() {
  const read = (file) => readFileSync('universe/' + file, 'utf8');
  const script = ['surfaces', 'orbits', 'renderer', 'controls']
    .map((id) => read(id + '.js'))
    .join('\n');
  new Function(script);
  const fragment =
    read('scene.html') + '<script>\n(function(){\n' + script + '\n})();\n</script>\n';
  const earth = readFileSync('src/frontend/assets/earth.webp').toString('base64');
  const standalone =
    '<!doctype html><html lang="en" data-runtime="universe"><head><meta charset="utf-8">' +
    '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">' +
    '<title>YUTORI · A universe that grows with you</title></head><body style="background:black">' +
    '<img id="art-earth" hidden alt="" src="data:image/webp;base64,' + earth + '">' +
    fragment + '</body></html>\n';
  return { fragment, standalone };
}
