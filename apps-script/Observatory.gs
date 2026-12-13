/** Historical evidence read model: bounded scope, no invented values or unit conversion. */
function rhythmEvidence_(activityId, end, days) {
  const c = context_();
  end = yDate_(end);
  if (end > c.today || ![7, 30, 90].includes(days)) throw Error('Invalid history range.');
  const activity = c.activities.find((a) => a.id === activityId && a.type === 'NUMBER');
  if (!activity) throw Error('Unknown numeric activity.');
  const last = Date.parse(end + 'T00:00:00Z'),
    first = last - (days - 1) * 86400000;
  const keys = Array.from({ length: days }, (_, i) =>
    new Date(first + i * 86400000).toISOString().slice(0, 10)
  );
  const grouped = new Map(keys.map((key) => [key, []]));
  for (const row of acceptedActivityEvents_(c)) {
    if (row.activity_id !== activityId || !grouped.has(row.local_date)) continue;
    if (
      row.unit !== activity.unit ||
      typeof row.value_number === 'boolean' ||
      row.value_number === null ||
      String(row.value_number).trim() === '' ||
      !Number.isFinite(Number(row.value_number))
    ) {
      throw Error('Incompatible history. Review units and numeric evidence before comparison.');
    }
    grouped.get(row.local_date).push(row);
  }
  return {
    activityId,
    unit: activity.unit,
    aggregation: activity.aggregation,
    points: keys.map((date) => {
      const value = yAggregate_(activity, grouped.get(date));
      return {
        date,
        value: typeof value.value === 'number' && Number.isFinite(value.value) ? value.value : null,
        count: value.count
      };
    })
  };
}
