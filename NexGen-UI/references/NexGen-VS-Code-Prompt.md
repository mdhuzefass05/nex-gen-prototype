# NexGen Creators | Implementation prompt for VS Code

Work as a senior frontend engineer, product designer and QA engineer in the NexGen Creators repository currently open in VS Code. **Implement the changes in this working application.** Inspect the current files, make the edits, run checks and show me the result. A plan alone is insufficient.

My goal is a polished production workspace for a video agency. When I open it, I want to see the next shoot, what needs my attention, who owns each job and how much money is still due. It should feel distinctive on a laptop and be easy to operate with one hand on a phone.

## 1. Scope and working agreement

- By default, complete Phases A, B and C in order. If I specify a phase or feature, limit the edits to that scope and its necessary dependencies. The final section lists larger follow-up projects for separate requests.
- Start with a short summary of the current architecture, the relevant files and the order of work. Proceed with implementation without waiting for routine decisions. At the end of each phase, run the relevant checks and record any outstanding issues.
- Use the actual workspace as the source of truth. Check the current branch, working tree and existing project instructions. Preserve my uncommitted work, local configuration and running development server. Never reset, clean, overwrite unrelated files, force-push or deploy. If the repository has changed since the review, adapt the implementation and verify whether each issue still exists.
- Do not replace the project with the design demo, scaffold a second app or switch frameworks for styling. Keep the existing stack unless the workspace has already moved to a different one. Prefer small, reviewable changes. Extract focused CSS and JavaScript modules where helpful.
- Use isolated fictional records for tests. Never write test records to my live workspace, clear real data, run a production migration, send a real reminder or use real client files. Do not print secret values or copy any private credentials into code, screenshots, fixtures or logs.
- Keep login, project CRUD, shoot scheduling, clients, finance, team members, work logs, payouts, search, filters, project CSV, payroll CSV, full JSON backup, restore and cross-admin sync working. Preserve existing record IDs, dates, notes, rates, historical payouts and relationships.

### Optional references

If available in the attached context or beside this prompt, inspect these before styling. They are reference material. Continue from the written specifications if they are unavailable.

| File | What to use |
| --- | --- |
| `NexGen-Preview.png` | Desktop composition, visual hierarchy, palette and spacing |
| `NexGen-Studio-Demo.html` | Interactive design reference for navigation, call sheets, project details, payments and mobile behavior |
| `NexGen-Creators-Review.pdf` | Original screenshots, 16 numbered findings and retest steps |
| `NexGen-QA-Replay.zip` | Optional Playwright scenarios and baseline observations for the original frontend |

The demo intentionally uses fake records, a fixed day, in-memory changes and simplified finance and team views. Keep those shortcuts out of the real app. Use the current user's identity, actual records, local calendar date and existing persistence. Do not ship the sample data, reset-demo controls or test authentication.

## 2. Inspect the existing implementation

The reviewed project used the following structure. Map these responsibilities to the current files before editing.

| File | Verify |
| --- | --- |
| `public/index.html` | Inline styles, six views, dialogs, event handling, charts, imports, exports, calculations and sync |
| `public/_headers` | Existing browser policy and permitted asset sources. Prefer local assets and inline SVG icons |
| `netlify/functions/admin-login.mjs` | Server-side username mapping and Supabase authentication |
| `scripts/build-config.js` | Generates public configuration from the URL and publishable key |
| `supabase/001_shared_workspace.sql` | Admin allowlist, row-level access rules and one shared workspace record with a revision counter |
| `package.json`, `netlify.toml`, `README.md` | Actual build, dependency, publish and function settings |

Look for `applyState`, `refreshRemote`, `queueSnapshot`, `saveSnapshot`, `persist`, `persistTeam`, `render`, `setOutcome`, `openForm`, `workTotal`, the logout handler and the backup import handler. The reviewed frontend stored projects, members and work logs inside a shared payload. If this has changed, retain the newer design and test equivalent behavior.

Capture baseline desktop and mobile screenshots with isolated data if local tools permit. Record existing test failures before changing anything. Keep the production login path intact when local environment variables are unavailable. Use a separate test harness with intercepted requests or mocks.

## Phase A | Fix reliability, finance and workflow defects

Match the numbered cases below to the review. P1 means fix before shared use, P2 means fix in this iteration and P3 means polish. Findings 13–16 appear in Phase B.

### A1. Concurrent editing and recovery

**01 · P1 — An open form can overwrite a newer payment.** Capture an immutable record and revision when an edit starts. Track the fields the user actually changed. When another admin saves, compare the original, local draft and newest record. Merge independent edits and preserve untouched values. If both admins changed the same field, show their value and my draft with a clear resolution choice. Preserve the draft while I decide. If someone deleted the record, prevent a silent recreation.

**02 · P1 — A queued save can overwrite a competing edit.** Serialize writes per workspace. Associate each operation with the version it was based on. Keep conditional revision checks at the database boundary. After a conflict, pause stale writes, fetch fresh state and reapply pending changes intentionally. Never attach a newer revision to a stale full-workspace copy. Guard against out-of-order poll responses. A retry must never duplicate a payment or work log.

**03 · P1 — Unsaved work disappears on reload.** Provide accurate states for Connecting, Saving, Saved, Offline, Retry needed and Conflict. Show success only after confirmation. Prefer recoverable, account-scoped pending edits if the current architecture supports them safely. Otherwise disable offline commits, preserve the open draft, offer Retry and warn before navigating away with unsaved changes. Clearly identify any draft that cannot survive a reload. Never claim a change is queued if the app cannot recover it.

**04 · P1 — Sign-out leaves workspace data behind.** Resolve unsaved work before a user-initiated sign-out with Retry or explicitly confirmed Discard. On sign-out or session expiry, stop polling and retries, invalidate in-flight responses, close dialogs, clear private UI and remove this app's workspace caches. Check the legacy keys `studio-flow-projects-v1`, `studio-flow-members-v1` and `studio-flow-work-v1`. Do not wipe unrelated browser storage. Preserve any legacy migration path without exposing one account's records to another.

**Required checks**

1. Admin A opens a job with ₹20,000 received. Admin B changes it to ₹45,000. Allow polling to run. A edits only Notes. The refreshed job must contain the new note and ₹45,000.
2. Repeat with two quick shoot changes before the first save resolves. A conflict must never restore ₹20,000. Repeat with both admins changing the same field and verify the conflict UI.
3. Start with four jobs. Interrupt writes and try to save a fifth. Test reopening, reconnecting, retrying, reloading, switching accounts and signing out. Verify the documented recovery behavior, exactly one committed job and honest status messages.

### A2. Backups, money and payroll

**05 · P1 — Invalid backups can corrupt totals.** Validate the entire backup before mutating memory, local storage or shared state. Support existing valid backup formats. Check schema version, array shapes, unique IDs, valid references, finite amounts, units, dates, stages and normalized names. Reject ambiguous values with the record number and field. Convert legacy numeric strings only when unambiguous. Show a preview of counts and changes, offer a pre-restore backup, require confirmation and apply the replacement as one revision-checked operation. A failed restore must leave the current workspace unchanged.

**06 · P1 — A receipt on a zero-fee project disappears from totals.** By default, allow a ₹0 project with ₹0 received and show “No fee”. Reject positive receipts against ₹0 and receipts exceeding the agreed fee. If the current app already supports advances, show those credits explicitly instead. Flag existing inconsistent records for review. Never silently discard or cap legitimate historical amounts.

**07 · P1 — Fractional work produces a payout the form rejects.** Use consistent money helpers for input, calculation, storage conversion, display and export. Calculate in integer paise, with a defined rounding rule when fractional work produces part of a paise. Preserve the existing stored rupee scale and legacy backups through explicit conversions. Display Indian digit grouping and show decimals when needed. Accept valid two-decimal payouts. Keep quarter-unit work support and the original rate captured with each log.

**08 · P2 — Unassigned labor is hidden in the net calculation.** Define the following figures once and reuse them across views and exports.

| Measure | Definition |
| --- | --- |
| Booked | Sum of agreed project fees |
| Received | Sum of valid recorded receipts, counted once |
| Outstanding | Sum of remaining client balances |
| Project net | Fee less project expenses and linked earned labor |
| Unassigned labor | Earned labor without a project link |
| Studio net | Sum of project net less unassigned labor |
| Team pay due | Earned pay less payments already recorded for that work |

Make the inclusion of earned labor clear. A payroll payment reduces pay due and must not deduct the same expense from net a second time. Distinguish booked value from cash received. Label any exclusions honestly.

**Required checks**

- Import a backup with a fee encoded as `"50000"`. Reject it cleanly or convert safely. Never concatenate amounts. Also test missing fields, invalid dates, duplicate IDs, missing members and unsupported schema versions.
- Test ₹0 with ₹250 received, ₹500 with ₹600 received, negative amounts, empty values and exact full payment.
- Log 0.25 units at ₹501. Mark ₹125.25 paid, reopen, save and export. All views must agree and show zero outstanding for that entry.
- With ₹1,11,000 total project net and ₹125.25 unassigned labor, studio net must be ₹1,10,874.75. Deleting a linked project must retain historical work and correctly reclassify labor.

### A3. Projects, clients and search

**09 · P2 — Shoot outcomes disagree between screens.** Use one transition function for the table, project form and calendar. Completing a shoot moves an eligible Shoot job to Edit. Postponement should offer a new date. Protect Delivered jobs from accidental reopening and require an explicit Reopen action. For multi-shoot jobs, advance only when the required shoots are complete. Keep existing valid stage and outcome combinations readable.

**10 · P2 — Client links return unrelated jobs.** Use stable client identity for drill-down. Where legacy data only has a name, use exact normalized matching until IDs can be introduced safely. Never merge distinct clients silently. Selecting Orbit must exclude Orbit Labs. Free-text search can still find both. Display active filters and provide Clear filters.

**11 · P3 — Empty search results imply the workspace is empty.** Distinguish “No projects yet” from “No matching projects”. Apply equivalent states to clients, team, schedule and finance. Include an appropriate recovery action.

**12 · P2 — Whitespace passes required fields.** Trim before validation. Reject whitespace-only client, project and member names on create, update and import. Show a useful inline message and focus the first invalid control. Preserve other entered values.

## Phase B | Redesign the real application

### B1. Visual language

Create a confident, cinematic workspace for a creative studio. Use one large production image or illustration as the visual focus. Give the surrounding content calm spacing, legible type and meaningful color. Avoid decorative controls, repeated gradients, floating clutter and unnecessary animation.

| Element | Direction |
| --- | --- |
| Navigation and primary text | Deep ink `#1E1C2C` |
| Main action and selection | Violet `#6543DC` with white text where contrast permits |
| Highlight | Electric lime `#DBFC69` with dark text, reserved for the logo, active indicator and call-sheet action |
| Background and surfaces | Canvas `#F6F7FB`, white cards, dividers `#E5E6EE` |
| Secondary text | Slate `#656778`, adjusted for readable contrast |
| Typography | One modern system sans-serif stack, 30–34 px page titles, 18–20 px section titles, 14–16 px body, 12–13 px labels |
| Spacing | 4 or 8 px increments, 16–24 px section gaps, 20–28 px large-card padding |
| Shape | 16–18 px cards, 10–12 px controls, thin borders and very soft shadows |
| Icons | Consistent 18–20 px outline SVG icons, meaningful accessible names for icon-only actions |
| Motion | Subtle 150–220 ms transitions. Honor reduced motion. Avoid perpetual movement over text |

Use clear stage labels with tinted badges. Shoot is violet, Edit is blue, Review is amber and Delivered is green. Reserve red for overdue items and errors. Pair every color signal with text or an icon. Use tabular numerals for dates, currency and numeric comparisons.

### B2. Desktop overview, in order

1. **Navigation.** At wide widths, use an approximately 220 px dark sidebar. Place the brand once at the top. Group Overview, Projects and Schedule under Workspace. Group Clients, Finances and Team under Management. Put account details, sync state and Sign out within easy reach. Highlight the selected page clearly.
2. **Header.** Show “Studio overview”, the real local date, project and client search, and a prominent “New project” action. Support the slash shortcut outside editable controls. Move secondary actions to a clearly labeled menu while keeping backup and export discoverable.
3. **Top row.** Use about 58% width for “Next shoot” and 42% for “Needs attention”. Align the card heights. In the shoot card, place the client, project, date, time, location and a lime “View call sheet” button over a darkened project still or original landscape illustration. Keep the text readable regardless of the cover. Provide a local fallback and a “Schedule shoot” empty state.
4. **Attention list.** Prioritize late work, approvals and outstanding payments on delivered projects. Show the reason, project, client and relevant date or balance. Open the exact project or payment form on activation. Show the most urgent few with a count and “View all” for overflow. Avoid calling a payment overdue without a payment due date.
5. **Metrics.** Use a compact white strip with four sections for Active projects, Booked fees, Collected and Outstanding. Make each section open the relevant list or finance breakdown. Show useful context such as overdue count, collection percentage and number of open balances.
6. **Active projects.** Put overdue and upcoming work first. Include a compact thumbnail, project and client, stage, owner avatar and name, deadline, balance and an obvious details action. Keep the pipeline filter in Projects and monthly charts in Finances. Remove the future-feature wishlist from the operational dashboard.

### B3. Screens and dialogs

- **Projects** — Search, stage filters, active client and owner filters, counts, sort by deadline and Clear filters. Keep a compact table for scanning. Open a focused detail view with status, owner, dates, notes, payment history, costs and next actions. Retain all existing editing and deletion flows.
- **Schedule** — Retain month navigation, Today, date prefill and outcome updates. Add an agenda view for small screens. Show postponed or delayed shoots clearly. Selecting an event must open the correct record.
- **Clients** — Show project count, booked amount, received and balance. Open the client's own projects in one action.
- **Finances** — Distinguish fees, receipts, expenses, linked labor, unassigned labor and net. Preserve useful charts with units, legends and readable totals. Zero values must render as zero. Avoid showing misleading full bars or progress when there is no data.
- **Team** — Preserve member rates, history, units, partial payments, Mark paid, payroll CSV and deletion safeguards. Show earned, paid and due separately. Make it easy to find unpaid logs by member and date.
- **Forms** — Group fields by project details, production and money. Reveal conditional fields when applicable. Use visible labels, inline validation, a clear primary action and warnings for unsaved changes. Keep destructive actions visually separate. Prevent duplicate submits.
- **Feedback** — Use short confirmations for successful actions and persistent, actionable messages for failures. Keep the last trustworthy view available when a background refresh fails. Never interrupt typing or reset filters unnecessarily during a refresh.

### B4. Accessibility and responsive acceptance criteria

**13 · P1 — Keyboard access.** Use real buttons, links, form labels and headings. All six sections, filters, calendar actions and row controls must be reachable via keyboard. Provide visible focus, accessible dialog names, focus containment, Escape handling and focus restoration. Announce meaningful status and error changes. Test Tab and Shift+Tab through every dialog. Use a contrast target of 4.5 to 1 for normal text.

**14 · P2 — Projects overflow.** Use a collapsible navigation rail at intermediate widths and a bottom bar on phones with Overview, Projects, Schedule and More. More must include Clients, Finances, Team and account actions. At phone widths replace wide tables with stacked summaries and clear detail actions. Use a two-by-two metric grid, stack the hero and attention panel, wrap long names and allow flex and grid children to shrink. Keep bottom safe-area padding. Avoid hiding overflow to mask clipped content.

**15 · P2 — Work log dialog clips fields.** Stack member and work forms below about 590 px. Inputs, dates, selects and buttons must fit within the dialog. Keep Save reachable with the mobile keyboard open. At 390 px the original work form needed 443 px inside a 352 px dialog. Eliminate that horizontal scroll.

**16 · P2 — Sign-in artwork obscures the headline.** Separate artwork from the text or place it behind a controlled scrim. Preserve the username/password flow. Add an accessible password visibility toggle, clear pending and error states, and a clean mobile form. Remove internal infrastructure explanations from the main login experience. Verify the headline stays readable at 1440 × 900, at 200% zoom and with reduced motion.

Test widths of 320, 360, 390, 768, 1024, 1280 and 1440 px. Target at least 44 × 44 px for frequent touch controls. Confirm no page-level horizontal overflow, no inaccessible actions and no overlap between navigation, dialogs and content. Verify long names, large INR values, missing covers, empty screens and a populated workspace.

## Phase C | Add high-value studio features

Deliver these as functional increments. Finish the smallest useful end-to-end workflow for each before extending it. Retain the existing shared-workspace model where feasible. Keep new fields backward compatible. For any required database change, prepare a separate, reversible migration and test it only in an isolated environment. Document the deployment sequence and protect older records and clients from silently dropping new fields.

### C1. Shoot planning and call sheets

- Add an optional owner selected from existing team members, a date, start time, duration, location, crew, equipment notes and production brief. Support unassigned owners and legacy date-only shoots without inventing a call time.
- Allow multiple shoot entries per project where the current model permits. Map legacy shoot fields without duplicating a shoot. Keep date-only values stable across time zones.
- Warn on overlapping time ranges for the same crew member. Account for duration and exclude the current event while editing. Back-to-back shoots are valid. A missing time should be shown as “Time to confirm”.
- Provide a mobile-friendly call sheet with shoot information, team, notes and a print-friendly view. Allow an authorized user to update the outcome from that view.

### C2. Review and approval

- Add Review between Edit and Delivered. Track a version label, review link, owner, due date, feedback notes, approval status and time. Allow optional timestamped comments tied to a version.
- Support “Request changes” back to Edit and “Approve” followed by delivery. Preserve earlier versions and approval history. Existing delivered projects must remain delivered. Avoid inventing client approvals for historical jobs.
- Start with internal admin tracking. Keep private project and payment information inside the existing authorized workspace.

### C3. Payment history and follow-up

- Add dated payment entries with a stable ID, amount, optional method, reference and note. Use one authoritative source for the balance. Backfill previous cumulative receipts once as an opening balance, with no invented receipt date. Ensure reopening, retrying, importing or migrating twice cannot double count amounts.
- Record corrections with a reason and preserve the original entry. Show the remaining balance before saving. Include an optional payment due date, a follow-up date and an editable reminder draft that the user can copy. Do not send messages.
- Make export scope explicit with “Filtered results” and “All projects”. Display the number of included records. Keep existing CSV columns compatible and preserve the separate payroll export. Include new fields in a versioned full backup and test restore into an empty disposable workspace.

## 3. Verification and handoff

Add repeatable tests for calculations, input validation, stage transitions, backup round trips, access to UI controls, save conflict handling and responsive behavior. Use the repository's existing tools where available. For a simple vanilla app, prefer focused unit tests plus Playwright browser coverage. Keep test-only mocks out of production.

The optional QA replay records observations against the previous HTML. Its exit code does not certify that defects are fixed. Adapt selectors or mock behavior when necessary and add assertions for the corrected outcomes. Check these positive behaviors as well.

- Selecting Edit in the pipeline shows the matching projects. Clicking a calendar date prefills the correct day.
- Choosing a member and work type loads the right rate. A later rate change preserves existing work logs.
- Overpayments are rejected. Members with work history remain protected. Deleting a project retains its work and reclassifies it correctly.
- A newly created project appears in the correct views. A linked work log changes costs exactly once. A receipt reconciles across overview, project, client, finance and export totals.
- With two separate test sessions, confirm independent edits survive, conflicts are visible and stale responses do not repopulate a signed-out screen.
- Run the current build and test commands where possible. The original build required `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY`. Never overwrite a working configuration with mock values. Distinguish local test results from staging checks involving Netlify, Supabase Auth and row-level access rules.

Before finishing, inspect the final diff and remove accidental debug output, fake data and unrelated changes. Review screenshots at desktop and phone sizes. Fix issues found during verification. Report the following in a concise handoff.

1. What changed and which files were edited.
2. A table covering findings 01–16 with status, evidence and remaining work.
3. Features completed, any compatibility assumptions and any migration or rollback instructions.
4. Commands actually run, results, screenshots and checks that remain unverified.
5. The exact local steps to preview the result in my existing development environment.

If an external dependency is unavailable, finish all independent work, identify the precise blocker and provide the smallest remaining staging check. Do not claim live sync, deployment or authorization testing unless performed.

## Separate follow-up projects

Keep the following outside the default implementation unless I explicitly request them. List dependencies and trade-offs briefly if relevant. Do not add inactive buttons or placeholder screens.

- A public client portal with scoped access, versioned video playback and external approvals.
- Separate producer, editor, client and finance permissions enforced by the backend.
- Automated invoice sending, payment providers, email or WhatsApp delivery, Google Calendar, Drive or Dropbox integrations.
- A full audit history with undo, a capacity planner and longer-term profitability reporting.

Begin by inspecting my current workspace, then implement and verify the requested scope.
