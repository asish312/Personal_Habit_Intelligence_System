/** The pilot's artistic day/night clock, not an astronomical ephemeris. @param {Date} now */
export function horizonClock(now) {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23'
  }).formatToParts(now);
  const hour = Number(parts.find((p) => p.type === 'hour')?.value || 0);
  const minute = Number(parts.find((p) => p.type === 'minute')?.value || 0);
  const hours = hour + minute / 60;
  const phase =
    hours < 5 || hours >= 19 ? 'night' : hours < 7 ? 'dawn' : hours < 17 ? 'day' : 'dusk';
  return {
    hours,
    phase,
    label: String(hour).padStart(2, '0') + ':' + String(minute).padStart(2, '0') + ' IST'
  };
}

/** @typedef {import('../../../contracts/api.mjs').Snapshot} Snapshot */
const colors = ['#a4e6d4', '#e9cb93', '#c4b0f4', '#87c6ed', '#eab0d2', '#a6d79d'];

/** @param {Snapshot|null} snapshot */
export function worldEvidence(snapshot) {
  /** @type {Map<string,{name:string,observed:number,total:number,color:string}>} */
  const groups = new Map();
  for (const activity of snapshot?.activities || []) {
    const name = activity.dimension.trim() || 'Observations';
    const group = groups.get(name) || {
      name,
      observed: 0,
      total: 0,
      color: colors[groups.size % colors.length]
    };
    group.total++;
    if (activity.count > 0 && activity.value !== null) group.observed++;
    groups.set(name, group);
  }
  return Array.from(groups.values());
}
