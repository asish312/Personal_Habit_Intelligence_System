import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';
const code = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');
let identity = 'owner@example.test';
const session = { getActiveUser: () => ({ getEmail: () => identity }) };
function sandbox(path, config) {
  const service = {
    getScriptProperties: () => ({
      getProperty: (k) => config[k] ?? null,
      setProperty: (k, v) => {
        config[k] = v;
      }
    })
  };
  const ctx = vm.createContext({ PropertiesService: service, Session: session, console });
  vm.runInContext(code(path), ctx);
  return ctx;
}
const year = new Date().getUTCFullYear();
const first = year + '-01-01',
  second = year + '-01-02';
const settings = {
  WORLD_ALLOWED_USERS: 'OWNER@example.test, second@example.test',
  FINORA_URL: 'https://example.org/'
};
const libraryConfig = { WORLD_SYNC_EMAIL: identity };
const lib = sandbox('bridge/Code.gs', libraryConfig);
const app = sandbox('access.gs', settings);
const read = () => JSON.parse(decodeURIComponent(app.worldLinks_()));
app.requireWorldAccess_();
assert.equal(read().finora, settings.FINORA_URL);
assert.deepEqual(read().sky, {});
const collect = () => [first, first, 'unrelated text', year + '-02-31', '1999-04-01'];
app.UniverseSky = lib;
app.worldSync_('memory', collect);
assert.equal(libraryConfig.SKY_memory, undefined);
settings.WORLD_SYNC_EMAIL = identity;
app.worldSync_('memory', collect);
app.worldSync_('habit', () => [second]);
app.worldSync_('win', () => [first]);
app.worldSync_('win', () => [second]);
assert.deepEqual(read().sky, { memory: [first], habit: [second], win: [first] });
assert(!JSON.stringify(read()).includes('@'));
assert(!JSON.stringify(libraryConfig).includes('unrelated'));
assert.throws(() => lib.publish('note', [first]));
identity = 'second@example.test';
app.requireWorldAccess_();
assert.deepEqual(read().sky, {});
assert.throws(() => lib.snapshot());
identity = '';
assert.throws(() => app.requireWorldAccess_());
identity = settings.WORLD_SYNC_EMAIL;
settings.WORLD_ALLOWED_USERS = 'owner@example.test,*';
assert.throws(() => app.requireWorldAccess_());
assert.throws(() => lib.publish('memory', {}));
console.log('Owner-only bridge, date validation, consent, redaction and access tests passed.');
