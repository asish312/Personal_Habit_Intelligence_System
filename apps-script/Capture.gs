/** Owns Raw_Events; other features use these operations and evidence projections. */
function eventTable_(c) {
  return table_(c.db, 'Raw_Events', [
    'event_id','idempotency_key','occurred_at','local_date','event_type','domain',
    'activity_id','metric_code','value_number','value_text','unit','source',
    'captured_at','quality_status','schema_version','payload_json'
  ]);
}

function acceptedActivityEvents_(c) {
  return eventTable_(c).rows
    .filter(row => row.event_id && row.quality_status === 'VALID' &&
      !String(row.source || '').startsWith('TEST'))
    .map(row => ({
      event_id: String(row.event_id), local_date: date_(row.local_date, c.tz),
      event_type: String(row.event_type), activity_id: String(row.activity_id),
      value_number: row.value_number, value_text: row.value_text,
      unit: String(row.unit || ''), source: String(row.source || ''),
      quality_status: 'VALID'
    }));
}

function confirmedActivityReceipt_(c, id) {
  const row = eventTable_(c).rows.find(r => r.idempotency_key === id &&
    r.source === 'AI_CONFIRMED' && r.quality_status === 'VALID');
  return row ? {ok:true, id:String(row.event_id), duplicate:true} : null;
}

/** Caller must hold the script mutation lock. */
function insertEvent_(c, input, source, id) {
  const req = yValidate_(input, c.activities, c.today);
  const table = eventTable_(c), key = yRequestId_(id);
  const prior = table.rows.find(row => row.idempotency_key === key);
  if (prior) {
    let payload;
    try { payload = JSON.parse(prior.payload_json); } catch (_) {}
    if (!payload || JSON.stringify(payload.request) !== JSON.stringify(req)) {
      throw Error('Request ID already used for another record.');
    }
    if (prior.quality_status !== 'VALID') throw Error('Prior observation needs review.');
    return {ok:true, id:String(prior.event_id), duplicate:true};
  }
  const now = new Date().toISOString(), eventId = 'YUT-' + Utilities.getUuid();
  const eventType = req.type === 'CHECK'
    ? (req.value === 'COMPLETED' ? 'ACTIVITY_COMPLETION' : 'ACTIVITY_MISSED')
    : (req.domain === 'HEALTH' ? 'HEALTH_METRIC' : 'ACTIVITY_OBSERVATION');
  append_(table, {
    event_id:eventId, idempotency_key:key, occurred_at:now, local_date:ySerial_(req.date),
    event_type:eventType, domain:req.domain, activity_id:req.activity, metric_code:req.activity,
    value_number:req.type === 'NUMBER' ? req.value : req.type === 'CHECK' ? (req.value === 'COMPLETED' ? 1 : 0) : '',
    value_text:typeof req.value === 'string' ? req.value : req.notes,
    unit:req.unit, source, captured_at:now, quality_status:'VALID',
    schema_version:String(c.cfg.SCHEMA_VERSION || '1.0.0'), payload_json:JSON.stringify({request:req})
  });
  table.s.getRange(table.s.getLastRow(), table.h.indexOf('local_date')+1).setNumberFormat('yyyy-mm-dd');
  SpreadsheetApp.flush();
  return {ok:true, id:eventId, duplicate:false};
}

function saveActivity(input) {
  return mutation_('activity.save', c => insertEvent_(c, input, 'WEB_MANUAL', input.id));
}
