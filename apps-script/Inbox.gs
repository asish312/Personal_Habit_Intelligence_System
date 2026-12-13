/** Owns Manual_Entry. Only explicit READY rows enter the capture command. */
function reconcileInbox() {
  return mutation_('inbox.reconcile', (c) => {
    const table = table_(c.db, 'Manual_Entry', [
      'entry_id',
      'local_date',
      'activity_id',
      'value_number',
      'value_text',
      'source',
      'submission_status',
      'validation_status',
      'validation_message',
      'linked_event_id',
      'updated_at'
    ]);
    const result = { accepted: 0, rejected: 0 };
    const limit = Math.max(1, Math.min(100, Number(c.cfg.MAX_BATCH_SIZE) || 50));
    for (const row of table.rows
      .filter((r) => r.submission_status === 'READY' && r.source !== 'GEMINI_DRAFT')
      .slice(0, limit)) {
      try {
        let id = String(row.entry_id || '');
        if (!id) {
          id = 'MAN-' + Utilities.getUuid();
          patch_(table, row._row, { entry_id: id });
          SpreadsheetApp.flush();
        }
        const activity = c.activities.find((a) => a.id === row.activity_id);
        if (!activity) throw Error('Unknown activity');
        const value =
          activity.type === 'NUMBER'
            ? row.value_number
            : activity.type === 'CHECK'
              ? row.event_type === 'ACTIVITY_MISSED'
                ? 'MISSED_CONFIRMED'
                : row.event_type === 'ACTIVITY_COMPLETION'
                  ? 'COMPLETED'
                  : row.value_text
              : row.value_text;
        const receipt = insertEvent_(
          c,
          {
            activity: activity.id,
            date: row.local_date ? date_(row.local_date, c.tz) : c.today,
            value,
            notes: String(row.notes || '')
          },
          'MANUAL_ENTRY',
          'INBOX:' + id
        );
        patch_(table, row._row, {
          submission_status: 'SUBMITTED',
          validation_status: 'VALIDATED',
          validation_message: 'Accepted',
          linked_event_id: receipt.id,
          updated_at: new Date().toISOString()
        });
        result.accepted++;
      } catch (error) {
        patch_(table, row._row, {
          submission_status: 'NEEDS_REVIEW',
          validation_status: 'REJECTED',
          validation_message: String(error.message).slice(0, 220),
          updated_at: new Date().toISOString()
        });
        result.rejected++;
      }
    }
    return result;
  });
}
