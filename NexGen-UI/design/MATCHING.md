# Reference matching checklist

Use the exact PNGs in the screens folder as visual targets. The values below describe the rendered kit. The master prompt defines the behavior. Protect existing data, accessibility and functionality when reconciling these two references.

## Baseline

- Primary image 01 is the previously supplied demo overview at 1440 × 1050. The desktop PNG matches the original file byte for byte. The panel at the bottom of its sidebar contains demo-only content.
- For real integration, apply the account and data controls in 59, menu in 54 and sync behavior in 51–55. Remove the fixed date, “Demo”, “Reset demo” and all sample records.
- Use 14 for the simple demo decision. Follow 46–47 for a detailed production review with separate approval and delivery. Use 37 to extend 33–36 with dates and paise. Use 41–45 for the original team's payroll functions alongside 39–40. Keep the real month calendar and agenda with screens 22–23.
- The local fixtures have a fixed date of 29 December 2026. Across seven sample projects, five are active, booked fees are ₹3,60,000, collected receipts are ₹1,95,000 and the remaining balance is ₹1,65,000. Screens depicting an edit may deliberately change these values. The charts use simulated cost and assignment details. Production must derive them from its own data.
- `sample-layout-data.json` is a visual fixture. Never upload it as a backup or run its data against real accounts.

## Capture setup

| View | Width | Height | Coverage |
| --- | ---: | ---: | --- |
| Desktop | 1440 | 1050 | Wide navigation, two-column feature area and project rows |
| Tablet | 1024 | 1152 | Narrow rail and compact project table |
| Phone | 390 | 844 | Stacked sections, bottom bar, project summaries and single-column forms |
| Compact tablet | 768 | 1024 | Overview breakpoint sample 60 |

Use Chrome on Windows at 100% zoom, device scale factor 1, reduced motion and Asia/Kolkata time. The actual browser build is recorded in `manifest.json`. The phone and tablet PNGs use responsive browser widths. They do not represent physical-device tests. Keep browser chrome out of screenshots. Wait for fonts, artwork and data to settle. Park the pointer on unused background.

## Exact design sources

- `layout/studio.css` contains the original CSS used for the primary reference, including responsive breakpoints. Extract the needed rules into your own styles. Avoid applying its global reset on top of an unrelated UI.
- `layout/additional.css` adds the new screen treatments. Open `layout/frame.html#44-work` in a browser to inspect the work log, or replace the hash with any key from the screen list. The gallery's Layout link does this automatically.
- `measurements.json` uses screen key plus device, then selector. Each box is [x, y, width, height] in CSS pixels. Repeated selectors use the first visible match. The file also records padding, gaps, computed colors, radius, grid columns, shadow and type for representative screens.
- Use the existing 21 SVG icons with their 24-unit view boxes. The stroke uses currentColor when embedded inline. Prefer the provided mark and six illustrated covers. Supply meaningful alt text for informative images and hide decorative art from screen readers.
- Use Segoe UI Variable Text, Segoe UI, Arial and sans-serif in that order. The original uses #1B1C2A for text, #1E1C2C for the sidebar, #6543DC for primary actions, #DBFC69 for lime highlights, #F6F7FB for desktop canvas and #E5E6EE for separators.
- The desktop rail measures 222 px, narrows to 184 px at 1220 px and to 84 px at 1050 px. The bottom bar starts at 760 px and below. At 450 px and below forms stack. Check the specific media rules for the full cascade.
- The 1440 px overview uses a 20 px gap between a 1.42 fraction feature column and a one-fraction attention column. Default cards use an 18 px radius. Match the measured dimensions before tuning colors or shadows.

## Compare in order

1. **Geometry.** Align the shell, sidebar, main padding, hero, task list, metrics and table. Check the same scroll position. Top, Middle and Bottom denote actual scroll positions. Screen 26 initially shows the conflict near the bottom on phones.
2. **Typography.** Match the font stack, weight, line height, letter spacing, INR grouping, truncation and badge height. Do not turn text or screens into bitmap backgrounds.
3. **Details.** Match icon size, corner radii, borders, shadows, artwork crop, tint and accent colors. Keep visible keyboard focus even when a screenshot happened to be captured without it.
4. **Device behavior.** Verify the six destinations, touch reach, dialogs and native keyboard. Check at 320, 360, 390, 768, 1024, 1280 and 1440 px. Inspect both sides of every breakpoint. Avoid horizontal page scrolling.
5. **States.** Check empty, overdue, invalid, failed sync, conflict and confirmed save. Verify the selected dates, client, owner and project survive background refresh.
6. **Evidence.** Save before and after screenshots from the same test fixtures. Use Compare at 50% to locate double edges, then move to 0% and 100% to inspect changes. Document intentional differences for live names, data and production controls. Do not claim exact equality without a matching render.

## What to open for each workflow

| Workflow | Screen numbers |
| --- | --- |
| Overview, production account area and mobile menu | 01, 56, 58–60 |
| Sign-in, account and sign-out | 02–03, 54–55 |
| Projects, filters, editing and search | 04–21 |
| Shoots, call sheets and conflict handling | 22–28 |
| Clients and project drill-down | 29–30 |
| Finance, receipts, follow-up and confirmation | 31–38, 57 |
| Team assignments, member forms and payroll | 39–45 |
| Version review and changes | 46–47 |
| Exports and backup validation | 48–50 |
| Save progress, offline mode and resolving conflicts | 51–53 |
