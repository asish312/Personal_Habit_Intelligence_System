# ADR-002 — Contract-first modular source and Apps Script packaging

Accepted direction; incremental migration. The source of truth for new architecture is src/, not generated HTML.

- Shared runtime decoders in src/contracts define both request and response shapes; checked JSDoc derives Input<K> and Output<K> from the same schemas. TypeScript is a build-time check, not a runtime dependency.
- Backend vertical slices expose public route factories and narrow ports. No module imports another module's implementation; the composition root wires handlers. The Apps Script bridge is transitional and invokes existing guarded storage operations. Do not add new raw sheet queries inside domain slices or frontend.
- Frontend uses FSD app → pages → widgets → features → entities → shared (imports downward, same-slice internal imports permitted). Backend and frontend only share contracts. The fictional preview is an explicit composition root; its memory store is not the live store.
- Server snapshot and request scope are isolated in a day store; stale reads cannot overwrite a newer request. Device preferences are normalized browser-local state, never server permissions. Form drafts stay in memory. No private records or API secrets in localStorage.
- Apps Script V8 does not support native ESM; generate an isolated server bundle and private HTML, with a separate public fictional build. The current dependency-free bundler accepts a deliberately limited named-static-import/export grammar, rejects unsupported syntax and cycles, and checks generated output against source. Prefer a standard bundler such as esbuild if language features or dependency graphs exceed that subset; do not extend this into a general-purpose compiler.
- Keep the prior UI and API available during pilot acceptance. The new UI uses yutoriRpc only, but legacy public RPCs still exist for rollback and enforce owner and write gates. Do not claim full isolation until they are retired.
- Do not rewrite the private workbook before schema and formula parity, recovery and actual device validation. Generated files are deployment artifacts, not authoring files.

References: https://feature-sliced.design/docs/reference ; https://developers.google.com/apps-script/guides/v8-runtime ; https://developers.google.com/apps-script/guides/support/best-practices ; https://esbuild.github.io/api/
