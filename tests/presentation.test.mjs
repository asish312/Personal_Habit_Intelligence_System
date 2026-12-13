import assert from 'node:assert/strict';
import {
  shiftDay,
  formatValue,
  coverage,
  searchRank,
  applicable
} from '../src/frontend/shared/presentation/index.mjs';
assert.equal(shiftDay('2026-12-31', 1), '2027-01-01');
assert.equal(shiftDay('2024-03-01', -1), '2024-02-29');
assert.equal(formatValue(null, 'MINUTES'), 'Not recorded');
assert.equal(formatValue(0, 'MINUTES'), '0 min');
assert.equal(formatValue('MISSED_CONFIRMED', 'COMPLETION'), 'Confirmed missed');
assert.equal(applicable({ days: '7' }, '2026-12-13'), true);
assert.equal(applicable({ days: '1' }, '2026-12-13'), false);
assert.deepEqual(
  coverage({
    day: '2026-12-13',
    activities: [
      { days: '7', value: 0 },
      { days: '7', value: null },
      { days: '1', value: 10 }
    ]
  }),
  { configured: 2, observed: 1, ratio: 0.5 }
);
assert.equal(coverage({ day: '2026-12-13', activities: [] }).ratio, 0);
assert.ok(searchRank('read', 'Reading') > searchRank('read', 'Books', 'read'));
assert.equal(searchRank('unmatched', 'Reading'), 0);
console.log('Presentation date, missing-vs-zero, coverage and ranked search checks passed');
