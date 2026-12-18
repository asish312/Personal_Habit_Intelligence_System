// Optional, unbound, single-owner Apps Script library. Deploy as a versioned
// library only. No web endpoint, spreadsheet access, or network requests.
function ownerStore_() {
  const store = PropertiesService.getScriptProperties();
  const owner = String(store.getProperty('WORLD_SYNC_EMAIL') || '')
    .trim()
    .toLowerCase();
  const active = String(Session.getActiveUser().getEmail() || '')
    .trim()
    .toLowerCase();
  if (!owner || owner !== active) throw Error('Sky sync is private.');
  return { store, owner };
}

function dates_(dates, year) {
  return [
    ...new Set(
      dates.filter((date) => {
        if (
          typeof date !== 'string' ||
          !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
          date.slice(0, 4) !== year
        )
          return false;
        const day = new Date(date + 'T00:00:00Z');
        return Number.isFinite(day.getTime()) && day.toISOString().slice(0, 10) === date;
      })
    )
  ].sort();
}

function publish(kind, dates) {
  if (!['habit', 'memory', 'win'].includes(kind) || !Array.isArray(dates))
    throw Error('Invalid event');
  const { store, owner } = ownerStore_();
  const year = String(new Date().getUTCFullYear());
  const key = 'SKY_' + kind;
  const previous = store.getProperty(key);
  const days = dates_(dates, year);
  // Financial targets have no historical completion date. Keep only the
  // first observation of a fully funded goal, never the balance or target.
  if (kind === 'win' && previous) {
    const old = JSON.parse(previous);
    if (old.owner === owner && dates_(old.days, year).length) return;
  }
  const next = JSON.stringify({ owner, days });
  if (previous !== next) store.setProperty(key, next);
}

function snapshot() {
  const { store, owner } = ownerStore_();
  const year = String(new Date().getUTCFullYear());
  const result = {};
  for (const kind of ['habit', 'memory', 'win']) {
    const data = JSON.parse(store.getProperty('SKY_' + kind) || 'null');
    if (data && data.owner === owner) result[kind] = dates_(data.days, year);
  }
  return result;
}
