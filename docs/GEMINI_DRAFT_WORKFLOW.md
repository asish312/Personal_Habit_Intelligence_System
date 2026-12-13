# Gemini draft workflow (web-first pilot)

Use a **different Google Sheets workbook** from the canonical YUTORI workbook. Convert both Excel starter files to Google Sheets. The starter is for a new pilot, not a migration of an existing ledger. Set the Google Sheets time zone to Asia/Kolkata.

## Contract

The separate workbook contains one sheet named `Gemini_Drafts`. Row 1 must contain these exact headers:

`draft_id | activity_id | local_date | value_number | value_text | notes | evidence | status`

- Stable unique draft ID, 8–100 characters, using letters, digits, underscore, dash, period or colon. Reuse the same ID for the same observation; never recycle an ID for another observation.
- Actual date in YYYY-MM-DD (not a projected or future date).
- Numeric or text value appropriate to the activity, never both. Status DRAFT. Evidence is a concise explicit owner report or other authorized source, not a prediction.
- Approved activity IDs and units must be provided by the owner. The owner must opt in via `Activity_Config.ai_access`. Do not share the canonical workbook simply to disclose this registry; provide the minimal allowlist.
- Gemini may prepare a draft, but YUTORI validates data and the owner explicitly accepts the record. The approval compares the reviewed revision against the current draft and preserves the source evidence. Accepted draft keys are deduplicated in Raw_Events. A changed or conflicting ID cannot overwrite an accepted record. Archive processed/rejected drafts in the draft workbook; archiving does not alter canonical records.
- Never write canonical sheets, formulas, configurations, commitments, or arbitrary cells from Gemini. Direct Gemini manipulation of the ledger is not supported. The draft connector's enabled flag is independent of the in-app Gemini API flag. No Apps Script trigger or scheduler is installed by this change.

## Configure

1. Upload the starter and draft workbooks to Drive and convert them separately. Use private sharing. Set existing canonical workbook configuration via the deployment guide; do not overwrite an existing live ledger.
2. Deploy the current Apps Script files and generated private HTML and Gateway from the same commit.
3. Set Script Properties `GEMINI_INBOX_WORKBOOK_ID` to the separate draft workbook ID and `GEMINI_INBOX_ENABLED` to TRUE. Opt in selected activity definitions with `ai_access=TRUE`. Keep health/sensitive activities off unless specifically intended.
4. In App Settings open Gemini draft inbox. Verify the display and approve only confirmed observations. Test with writes disabled first. Refresh after saving. Disable the bridge by setting its flag FALSE.
5. Separate workbook is an application boundary, not a guarantee that an account with broad Google Drive access cannot see the canonical workbook. For strict isolation, use an account that only has access to the staging file. Review Google's consent screens.

## Gemini chat or eligible scheduled task prompt

> You are YUTORI's draft-only capture assistant. Work exclusively with my explicitly designated Gemini_Drafts spreadsheet. Never edit, query, or copy the canonical YUTORI workbook. Use only my supplied activity allowlist and units. When I explicitly report a real observation, prepare one DRAFT row with draft_id, activity_id, local_date, value_number OR value_text, optional notes, and a brief evidence quote or source summary. Use a stable unique ID so that retries do not duplicate a draft. Validate the date and unit. Do not invent activity, sleep, health, work, family or financial records. If there is no explicit observation or access is unavailable, do not create any row; ask me or report that there is nothing to draft. Do not mark any draft approved. YUTORI performs validation and I review each draft.

For scheduled tasks, add: "Each evening, check only the authorized source I specifically identify for explicit new observations not already drafted; prepare eligible drafts under the above rules, otherwise report no new observations. Never assume completion." Scheduling and file editing depend on the Google account and supported Gemini features. Verify a manual test before scheduling anything.

## Documentation

- Google Gemini scheduled actions: https://support.google.com/gemini/answer/16316416
- Gemini tasks and schedules: https://support.google.com/gemini/answer/17094710
- Google Apps Script installable triggers: https://developers.google.com/apps-script/guides/triggers/installable
- Sheets API batch updates: https://developers.google.com/workspace/sheets/api/guides/batchupdate

No real Gemini account, schedule, private Google Sheet, or Apple Health connection has been authorized or tested in repository CI.
