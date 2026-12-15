import { el, field, submitButton } from '../../shared/ui/index.mjs';
/** @typedef {import('../../../contracts/api.mjs').Snapshot['activities'][number]} Activity */
/** @typedef {import('../../../contracts/api.mjs').Input<'capture.log'>} CaptureDraft */
/** @param {import('../../shared/api/index.mjs').Client} client @param {CaptureDraft} draft */
export function logActivity(client, draft) {
  return client.call('capture.log', draft);
}
/** @param {Activity} activity @param {string} date @param {string} today @param {(draft:CaptureDraft,submit:HTMLButtonElement)=>Promise<void>} onSave @param {number} [initial] */
export function captureForm(activity, date, today, onSave, initial) {
  const form = el('form'),
    day = el('input'),
    notes = el('textarea');
  day.type = 'date';
  day.required = true;
  day.value = date;
  day.max = today;
  notes.maxLength = 1000;
  notes.rows = 3;
  /** @type {HTMLInputElement|HTMLTextAreaElement|HTMLSelectElement} */ let value;
  if (activity.type === 'NUMBER') {
    const input = el('input');
    input.type = 'number';
    input.step = 'any';
    if (initial !== undefined) input.value = String(initial);
    input.min = String(activity.minimum);
    input.max = String(activity.maximum);
    value = input;
  } else if (activity.type === 'TEXT') {
    const input = el('textarea');
    input.rows = 6;
    input.maxLength = 2000;
    value = input;
  } else {
    const input = el('select');
    const empty = el('option', 'Select…');
    empty.value = '';
    input.append(empty);
    for (const choice of activity.type === 'CHECK'
      ? ['COMPLETED', 'MISSED_CONFIRMED']
      : activity.options) {
      const option = el(
        'option',
        choice === 'COMPLETED'
          ? 'Completed'
          : choice === 'MISSED_CONFIRMED'
            ? 'Confirmed missed'
            : choice
      );
      option.value = choice;
      input.append(option);
    }
    value = input;
  }
  value.required = true;
  const save = submitButton('Save observation'),
    hint = el(
      'p',
      'If the connection fails, retry this same draft. Do not start a second capture.',
      'sub'
    );
  const requestId =
    crypto.randomUUID?.() || 'web-' + Date.now() + '-' + Math.random().toString(36).slice(2);
  /** @type {CaptureDraft|null} */ let submitted = null;
  form.append(
    el(
      'p',
      activity.aggregation === 'SUM'
        ? 'Adds a session.'
        : activity.aggregation === 'LATEST'
          ? 'Preserves prior observations; the latest accepted value is shown.'
          : 'Counts accepted observations.',
      'sub'
    ),
    field(activity.name + (activity.unit ? ' · ' + activity.unit : ''), value),
    field('Date', day),
    field('Optional note', notes),
    save,
    hint
  );
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (save.disabled) return;
    const draft = submitted ?? {
      requestId,
      activityId: activity.id,
      date: day.value,
      value: activity.type === 'NUMBER' ? Number(value.value) : value.value,
      notes: notes.value
    };
    submitted = draft;
    value.disabled = true;
    day.disabled = true;
    notes.disabled = true;
    save.disabled = true;
    try {
      await onSave(draft, save);
    } finally {
      save.disabled = false;
    }
  });
  return form;
}

/** @param {import('../../../contracts/api.mjs').Snapshot['events'][number]} event @param {string} name @param {(reason:string)=>Promise<void>} save */
export function correctionForm(event, name, save) {
  const form = el('form'),
    reason = el('textarea'),
    submit = submitButton('Exclude this observation');
  reason.required = true;
  reason.maxLength = 240;
  reason.rows = 3;
  form.append(
    el('p', name + ' · ' + String(event.value) + ' ' + event.unit, 'correction-value'),
    el(
      'p',
      'The original record and reason remain in the ledger. This observation will no longer contribute to totals or trends. To correct a value, exclude it and log the correct one.',
      'sub'
    ),
    field('Why exclude this record?', reason),
    submit
  );
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (submit.disabled || !reason.value.trim()) return;
    submit.disabled = true;
    reason.disabled = true;
    try {
      await save(reason.value);
    } finally {
      submit.disabled = false;
    }
  });
  return form;
}
