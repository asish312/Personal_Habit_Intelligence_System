/** Today read model. Composes feature-owned evidence, never queries another feature's table. */
function getState(day) {
  const c = context_();
  day = yDate_(day || c.today);
  const accepted = acceptedActivityEvents_(c);
  const events = accepted.filter((row) => row.local_date === day);
  if (
    c.cfg.YUTORI_CONTRACT === '0.2-staging' &&
    yBool_(c.cfg.SYSTEM_ENABLED) &&
    !yBool_(c.cfg.DRY_RUN_MODE)
  )
    worldSync_('habit', () =>
      accepted
        .filter((row) => row.event_type === 'ACTIVITY_COMPLETION' && row.local_date <= c.today)
        .map((row) => row.local_date)
    );
  return {
    mode: 'live',
    day,
    today: c.today,
    profile: String(c.cfg.DISPLAY_NAME || ''),
    intention: String(c.cfg.DAILY_INTENTION || 'Make room for what matters.'),
    ai: aiEnabled_(c),
    writesEnabled:
      c.cfg.YUTORI_CONTRACT === '0.2-staging' &&
      yBool_(c.cfg.SYSTEM_ENABLED) &&
      !yBool_(c.cfg.DRY_RUN_MODE),
    tasksEnabled: yBool_(c.cfg.FEATURE_TASKS_FOCUS_ENABLED),
    activities: c.activities.map((activity) => ({ ...activity, ...yAggregate_(activity, events) })),
    tasks: readCommitments_(c, day),
    events: events
      .map((row) => ({
        id: row.event_id,
        activity: row.activity_id,
        value:
          row.unit === 'COMPLETION' && row.event_type === 'ACTIVITY_COMPLETION'
            ? 'COMPLETED'
            : row.unit === 'COMPLETION' && row.event_type === 'ACTIVITY_MISSED'
              ? 'MISSED_CONFIRMED'
              : row.value_number === ''
                ? String(row.value_text || '')
                : row.value_number,
        unit: row.unit,
        source: row.source
      }))
      .reverse()
      .slice(0, 80)
  };
}
