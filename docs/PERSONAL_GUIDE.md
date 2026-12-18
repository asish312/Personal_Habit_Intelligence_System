# A personal practice for today

YUTORI holds one individual's goals. Give each adult a private workbook copy and an owner-only project. Keep child activity in [Growing Together](https://github.com/asish312/GrowingTogether/blob/main/docs/FAMILY_JOURNAL.md).

1. Use the existing private staging setup with `OWNER_EMAIL`, `WORKBOOK_ID` and `STAGING_ONLY=TRUE`. Keep real records out of public or link-accessible files. Install all matching Apps Script files.
2. Run `setupPersonalGuide_` in the editor. It creates a missing **Personal_Guide** tab or validates existing headers. It preserves previous records.
3. Pick one principle row. Enter a goal, a small next step and optionally an enabled activity ID from **Activity_Config**. Set **active** to TRUE. The first active goal wins. The practice column is a reference. The trusted principles live in `personalPrinciples_`.
4. Open Today and scroll below the scene. For a reading goal you might choose **practice**, enter “Try one idea from my book” and link `READING` if configured. The guide shows how many distinct days have a log in the past week. Once you record today's activity, it invites reflection. Missing data carries no penalty. Past dates never request advice.

## Optional AI

Local guidance works without a key. To add one Gemini suggestion on the first eligible Today read each day, set `DAILY_GUIDANCE_CONSENT=TRUE` and `GEMINI_API_KEY` in Script Properties. Configure `GEMINI_ENABLED`, `GEMINI_MODEL` and a positive `GEMINI_MAX_DAILY_CALLS` in Control_Center. The normal staging write gates must be open. This consumes the shared Gemini quota. AI capture remains a separate choice.

Gemini receives the standard principles, selected principle key, number of logged days, whether an activity was logged today and a same-day family memory flag. The latter can be true only with the optional [private bridge](WORLDS.md). Goals, activity names, next steps, child notes, raw records, exact dates and identities stay out of this request. Local code combines the response with your plan. A changed signal, failed request or exhausted quota falls back to local guidance. Remove consent to stop further calls and remove `YUTORI_DAILY_PRACTICE` to clear the latest cached advice. Advice cannot edit an activity or goal.
