import { ApiError } from '../../shared/api/index.mjs';
/** @typedef {import('../../../contracts/api.mjs').Snapshot} Snapshot */
/** @typedef {{snapshot:Snapshot|null,phase:'idle'|'loading'|'ready'|'stale'|'error',requestedDay:string|null,error:string|null}} DayState */
/** @param {import('../../shared/api/index.mjs').Client} client */
export function createDayStore(client) {
  /** @type {DayState} */
  let state = { snapshot: null, phase: 'idle', requestedDay: null, error: null };
  let generation = 0;
  /** @type {Set<(state:DayState)=>void>} */
  const listeners = new Set();
  /** @param {DayState} next */
  function publish(next) {
    state = next;
    for (const listener of listeners) listener(state);
  }
  return {
    get: () => state,
    /** @param {(state:DayState)=>void} listener */
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    /** @param {string|null} day */
    async load(day) {
      const current = ++generation;
      publish({ ...state, phase: 'loading', requestedDay: day, error: null });
      /** @type {Snapshot} */
      let snapshot;
      try {
        snapshot = await client.call('today.get', { day });
        if (current !== generation) return false;
        if (day !== null && snapshot.day !== day) throw new Error('Mismatched snapshot scope');
      } catch (error) {
        if (current !== generation) return false;
        publish({
          ...state,
          phase: state.snapshot ? 'stale' : 'error',
          error:
            error instanceof ApiError
              ? 'Could not load data (' + error.code + '). Reference: ' + error.correlationId
              : 'Could not load the selected date. Retry before making changes.'
        });
        return false;
      }
      try {
        publish({ snapshot, phase: 'ready', requestedDay: snapshot.day, error: null });
        return true;
      } catch (_) {
        // A rendering exception must not masquerade as a failed Sheets request.
        publish({
          snapshot: null,
          phase: 'error',
          requestedDay: day,
          error: 'Data received, but the dashboard could not render (UI_RENDER_FAILED).'
        });
        return false;
      }
    },
    invalidate() {
      generation++;
      publish({ ...state, phase: state.snapshot ? 'stale' : 'idle' });
    }
  };
}
/** @param {Snapshot} snapshot */
export function evidence(snapshot) {
  const observed = snapshot.activities.filter((a) => a.value !== null && a.value !== '');
  const due = snapshot.tasks.filter(
    (t) => t.status === 'OPEN' && (!t.date || t.date <= snapshot.day)
  );
  const next =
    due
      .slice()
      .sort(
        (a, b) =>
          (a.priority || 'P9').localeCompare(b.priority || 'P9') ||
          (a.date || '9999').localeCompare(b.date || '9999')
      )[0] ?? null;
  return {
    observed: observed.length,
    configured: snapshot.activities.length,
    due: due.length,
    next
  };
}

/** Read only the accepted daily aggregates. A gap or numeric zero never means "missed".
 * @param {Snapshot} snapshot */
export function groveState(snapshot) {
  const observed = snapshot.activities.filter(
    (a) => a.count > 0 && a.value !== null && a.value !== ''
  );
  const missed = observed.find((a) => a.type === 'CHECK' && a.value === 'MISSED_CONFIRMED');
  const reflected = observed.some((a) => a.type === 'TEXT');
  const completed = observed.find((a) => a.type === 'CHECK' && a.value === 'COMPLETED');
  const met = observed.find(
    (a) =>
      a.type === 'NUMBER' &&
      typeof a.value === 'number' &&
      a.target !== null &&
      a.target > 0 &&
      a.value >= a.target
  );
  const domains = new Set(observed.map((a) => a.dimension));
  let guardian = 'Stag',
    message = 'The stag visits on quiet days. Each recorded life domain adds a stream of light.',
    prompt = 'Which moment would you like to keep?';
  if (missed) {
    guardian = 'Wolf';
    message =
      'The wolf visits when you mark an activity missed. The current returns when there are no confirmed misses on the selected day.';
    prompt = 'What would make ' + missed.name + ' easier next time?';
  } else if (reflected) {
    guardian = 'Crane';
    message = 'The crane appears when a reflection is saved.';
    prompt = 'What would you add if you read this a year from now?';
  } else if (completed || met) {
    guardian = 'Tiger';
    message = completed
      ? 'The tiger visits when you mark an activity complete.'
      : 'The tiger appears when an observation reaches its configured target.';
    prompt = 'What did you notice about ' + (completed || met)?.name + ' today?';
  }
  return { guardian, paused: missed?.name || '', message, prompt, branches: domains.size };
}
