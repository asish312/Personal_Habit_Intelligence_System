import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { format } from 'prettier';

function walk(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory() ? walk(join(dir, entry.name)) : [join(dir, entry.name)]
  );
}

const paths = ['src', 'apps-script', 'scripts', 'tests']
  .flatMap(walk)
  .map((path) => path.replaceAll('\\', '/'))
  .filter((path) => /\.(mjs|cjs|gs|css|ts)$/.test(path) && path !== 'apps-script/Gateway.gs');
const write = process.argv.includes('--write');
const mismatches = [];

for (const path of paths) {
  const source = readFileSync(path, 'utf8');
  const formatted = await format(source, {
    filepath: path,
    parser: path.endsWith('.gs') ? 'babel' : undefined,
    printWidth: 100,
    singleQuote: true,
    trailingComma: 'none'
  });
  if (formatted === source) continue;
  if (write) writeFileSync(path, formatted);
  else mismatches.push(path);
}

if (mismatches.length) {
  console.error('Formatting required:\n' + mismatches.join('\n'));
  process.exitCode = 1;
} else {
  console.log('Formatting ' + (write ? 'applied' : 'verified') + ': ' + paths.length + ' source files');
}
