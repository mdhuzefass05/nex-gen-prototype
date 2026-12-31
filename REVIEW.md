# NexGen Creators review

## Preview on this computer

Run `npm run preview` from the project root and open [the studio](http://127.0.0.1:4173). On a fresh checkout, run `npm ci` first. The loopback server uses fictional data and never loads the production configuration. Open a second tab at [a second admin session](http://127.0.0.1:4173/?user=Dev) to try shared editing. Restart the command to reset the preview. The interactive app uses local time. Screenshot tests set the clock to 29 December 2026 at 10 am in Kolkata.

## Quick project updates

Click the stage on an active project to open the [desktop picker](review/quick/desktop-stage.png) or [phone sheet](review/quick/phone-stage.png). The check mark shows the current stage. Choosing Review starts or opens a cut. Returning to Shoot after all shoots are complete prompts for a new booking. Delivery requires an approved cut and confirmation.

Click an owner or deadline to change it, or a balance to open payments. The **⋯** menu also lists project actions. Click a stage in the overview chart to filter Projects, then use **Select** to change owners, deadlines or eligible Shoot and Edit stages together. Review decisions and delivery stay individual. Simple edits offer **Undo** for 10 seconds.

Press **?** for keyboard shortcuts, **N** for a new project or **/** to search. With a project row focused, use **S** for stage, **O** for owner or **D** for deadline. Use the arrow keys and Enter to choose an option. Press Ctrl + Enter or ⌘ + Enter to submit a form.

## Current UI

Preview the [overview](http://127.0.0.1:4173/), [sign-in screen](http://127.0.0.1:4173/?user=login) or [8 px alignment grid](http://127.0.0.1:4173/?grid=8). The grid is available only in the local preview. The motion button pauses or resumes the reflection on the lake. Reduced motion keeps the photograph still and hides the button.

| View | Desktop | Tablet | Compact | Phone |
| --- | --- | --- | --- | --- |
| Overview | [1440 px](review/enhanced/desktop-overview.png) | [1024 px](review/enhanced/tablet-overview.png) | [768 px](review/enhanced/compact-overview.png) | [390 px](review/enhanced/phone-overview.png) |
| Sign in | [1440 px](review/enhanced/login-1440.png) | [1024 px](review/enhanced/tablet-login.png) | [720 px](review/enhanced/login-720.png) | [320 px](review/enhanced/login-320.png) |
| Projects | [1440 px](review/enhanced/desktop-projects.png) | [1024 px](review/enhanced/tablet-projects.png) | [768 px](review/enhanced/compact-projects.png) | [390 px](review/enhanced/phone-projects.png) |

The overview gives the next shoot a full-width banner. A dark gradient keeps the shoot details legible. The totals overlap the banner, with the active project list, attention queue and a breakdown by stage below. The cards use an 8 px spacing scale and soft shadows. The 60/30/10 palette uses light surfaces, deep plum and photography, then violet and lime accents. Manrope headings pair with DM Sans for labels and controls. Both fonts and their licenses are in `public/fonts`.

The built-in image generator created the [lakeside photograph](public/graphics/lakeside.webp) from this [prompt](review/enhanced/lakeside-prompt.txt). The cinemagraph uses an animated SVG over the water. The photograph stays fixed. The sign-in form, shoot label and motion button use translucent surfaces. Project thumbnails and the [call sheet](review/enhanced/call-sheet.png) keep their selected artwork.

To refresh these captures in PowerShell, run `node tests/capture.mjs enhanced` and then `$env:REVIEW_DIR='enhanced'` followed by `npm run test:browser`. The captures use reduced motion. The browser suite also enables motion to check pause, resume and navigation.

## Previous visual baseline

The following review and pixel comparisons describe the earlier design. Compare [desktop before](review/before/desktop-overview.png) and [desktop after](review/after/desktop-overview.png). Check [tablet](review/after/tablet-overview.png), [compact](review/after/compact-overview.png), [phone before](review/before/phone-overview.png), [phone after](review/after/phone-overview.png), [work entry](review/after/phone-work.png), [call sheet](review/after/call-sheet.png), [cut review](review/after/cut-review.png) and [conflict resolution](review/after/conflict.png). All captures are local and use fictional records.

## Changes to review

- The existing `public/index.html` loads the studio styles, local graphics and browser modules. `app.mjs` handles authentication, navigation and refresh. `ui.mjs`, `icons.mjs`, `views.mjs`, `dialog.mjs` and `forms.mjs` implement the responsive interface.
- `model.mjs`, `sync.mjs` and `data.mjs` handle calculations, validation, revision-checked changes, exports and restore. `workflows.mjs` handles shoots, call sheets, version decisions and receipts. Review links open separately. Follow-up messages can be copied manually.
- The Netlify function, production build script, Supabase allowlist and existing table definitions remain in place. The new SQL guard is separate. Development dependencies and repeatable checks are in `package.json`, `package-lock.json` and `tests/`.
- A failed save leaves its draft open for retry. Drafts live only in memory. Reloading or losing a session clears them. On sign-out the app clears its old workspace cache keys. Export any standalone records from the old app before switching.

## Findings

| ID | Local result | Evidence and remaining checks |
| --- | --- | --- |
| 01 | Passed | Two Chrome sessions retained a payment during a notes edit and presented both values for competing notes. Retest with two staging accounts. |
| 02 | Passed | Queued shoot edits kept ₹45,000 received. A lost response followed by a different write did not duplicate a receipt. |
| 03 | Passed locally | Interrupted write, manual retry, lost reply and explicit draft discard exercised. No durable offline queue. |
| 04 | Passed locally | Sign-out preserved unrelated storage. Session expiration closed the private form. A stopped session ignored a late poll. Verify real Auth expiration in staging. |
| 05 | Passed | Valid v1, numeric strings, unsupported versions, invalid records, stale revision and v2 restore to an empty workspace covered. |
| 06 | Passed | ₹0 with a receipt and receipts above the fee were rejected. Existing overpayments are flagged and included in collections. |
| 07 | Passed | 0.25 units at ₹501 earned ₹125.25. Reopening, changing the member's rate and exporting left zero due. |
| 08 | Passed | ₹1,11,000 less ₹125.25 of unassigned work gave ₹1,10,874.75. Project deletion kept the log. |
| 09 | Passed | Shared transition logic covers completed, multiple and delivered shoots. Chrome exercised calendar prefill and call-sheet updates. |
| 10 | Passed | Exact normalized client identity separates Orbit and Orbit Labs. Free-text search finds both. |
| 11 | Passed | Empty results and empty workspace use distinct messages and recovery actions. |
| 12 | Passed | Whitespace validation focused the client field. Member and backup validation covered in the model tests. |
| 13 | Partial verification | Native dialogs, focus restoration, Tab, Shift+Tab, Escape and slash search checked on representative paths. Full screen-reader and keyboard audit remains. |
| 14 | Passed in Chrome | Six views checked at 19 widths, including both sides of major breakpoints. Stress tests used long names, missing artwork and large amounts. |
| 15 | Passed in Chrome | Single-column work and member forms, reachable save controls and horizontal fit checked. Physical phone keyboards remain unverified. |
| 16 | Passed in Chrome | [1440 × 900](review/after/login-1440.png), [720 × 450](review/after/login-720.png) and [320 × 568](review/after/login-320.png) captured with reduced motion. The half-size viewport approximates 200% zoom. |

## Visual comparison

The 11 local tests and the Chrome 159 browser suite passed. These are the percentages of pixels that differed by more than 16 in at least one RGB channel in the final captures. This comparison covers selected states. It does not certify all 60 reference states or physical devices.

| Reference | Desktop | Tablet | Phone |
| --- | ---: | ---: | ---: |
| 59 · Production overview | 0.04% | 0.16% | 0.11% |
| 02 · Sign in | 0.38% | 0.66% | 0.37% |
| 04 · Projects | 0.25% | 0.14% | 3.08% |
| 44 · Work log | 5.21% | 6.78% | 4.55% |
| 39 · Assignments | 2.76% | 2.90% | 9.13% |

The 768 px overview differed from screen 60 by 0.17%. The overview adds the client name to overdue tasks. The production shell replaces demo controls on every page. Projects adds filters and larger phone targets. Work entries use native date inputs and sticky save controls. Team exposes payroll, member editing and work logging alongside assignments. The cut review opens an administrator-provided link from a dialog and keeps decisions inside the studio.

## Reproduce the checks

Use Node 22 and local Chrome. The commands run from the repository root.

- `npm test` runs the calculation, concurrency, backup, isolated build and PGlite database checks. The database test supplies a minimal local Auth identity function. It does not contact a Supabase project.
- `npm run test:browser` runs two-session workflows, download checks, restore, auth simulation and responsive tests with Playwright.
- `node tests/capture.mjs after` captures the current login and overview. The original captures used the pre-edit HTML with the same preview fixture.
- `node tests/compare.mjs` compares local screenshots to the matching reference PNGs in `NexGen-UI`. The comparator counts a pixel when any RGB channel differs by more than 16.
- `npm run build` in the original shell reported missing `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY`. The automated build test copies the generator into a temporary directory and checks its output with isolated settings. No local production configuration was generated.

## Release and rollback

No deployment or live database operation was performed.

1. Back up the workspace and retain the currently deployed frontend. Verify the backup and baseline in an isolated staging project. Keep the existing Netlify build and function settings.
2. Apply `supabase/002_workspace_format.sql` to staging before testing the new client. The guard does not modify records. It blocks a downgrade after a v2 payload is saved. Run the same migration in production only as part of an approved release.
3. Test both allowlisted accounts and a denied identity through the real staging login function. Verify polling, a simultaneous save, session expiry and a rejected write from an older browser tab. Ask both admins to refresh when the updated client is released.
4. The first saved change writes the extended JSON payload. Existing IDs and rupee amounts stay in place. A legacy cumulative receipt becomes one undated opening balance. Date-only shoots keep their date. Original shoot and cumulative paid fields are derived for compatibility. Labor rounds half a paise up per work log.
5. Before any rollback, pause edits and export the latest v2 backup. The old app cannot represent all new histories. Reconcile changes made since the release and verify a compatible snapshot in staging before restoring an earlier client. `supabase/002_workspace_format.rollback.sql` removes only the guard. It does not convert or restore data.

