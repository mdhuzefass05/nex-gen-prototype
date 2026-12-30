# NexGen Creators | UI handoff

## Open the previews

1. Extract the entire ZIP. Keep the folders together.
2. Open `index.html` in Chrome or Edge. No server or login is needed.
3. Choose a screen and a viewport. Use the arrow keys to step between screens. Use Top, Middle and Bottom to inspect longer pages or dialogs.
4. Select **100%** for one image pixel per CSS pixel at normal browser zoom. **PNG** opens the full reference. **Layout** opens the responsive HTML for inspection at the current browser width.
5. Open `references/NexGen-Studio-Demo.html` to try the original interactive design. Reloading restores its sample data.

The library contains 60 screen states and 207 PNGs, including alternative scroll positions. **Demo capture** means a state rendered using the original interactive concept. **Supplemental design** means a new visual specification for an extra screen or behavior. Supplemental controls are illustrative. The project, admin and payroll records in this kit are fictional.

## Use the kit in VS Code

Keep this folder outside the app's published folder. Add it to your VS Code workspace as a second folder, or attach the relevant files to your coding assistant. Keep the existing app as the only implementation target. Give your assistant the following text.

> Work in my existing NexGen Creators application. Treat the NexGen-UI folder as read-only design references. Read START-HERE.md, references/NexGen-VS-Code-Prompt.md and design/MATCHING.md. Inspect the screenshots and layout source relevant to the current task. Use screen 01 as the visual baseline and screen 59 for the production account and sync controls. Preserve my current work, production functionality, authentication and data model. Use the supplied SVGs, actual CSS values and breakpoints for visual fidelity. Keep all test data outside the production app. Work through the master prompt in phases. Capture desktop, tablet and phone screenshots with isolated fixtures, compare them against the matching references, fix unintended differences, then report what still differs and what you verified. Do not deploy or modify live records.

If you want to tackle the look first, append this sentence to that request.

> For this pass, implement Phase B only. Preserve current behavior and list any changes requiring Phase A or C separately.

## Where to look

| Need | File or folder |
| --- | --- |
| All previews and screenshot overlay | `index.html` |
| Master implementation instructions | `references/NexGen-VS-Code-Prompt.md` |
| Clickable original concept | `references/NexGen-Studio-Demo.html` |
| Original overview image | `references/NexGen-Preview.png` |
| Findings, original UI examples and retest steps | `references/NexGen-Creators-Review.pdf` |
| Original frontend behavior replay | `references/NexGen-QA-Replay.zip` |
| Per-screen PNG files | `screens/desktop`, `screens/tablet`, `screens/phone`, `screens/compact` |
| Numbered list of screens | `design/SCREEN-LIST.md` |
| Exact base CSS and extra screen styles | `design/layout/studio.css` and `design/layout/additional.css` |
| Responsive sample markup and render functions | `design/layout/frame.html`, `studio.js`, `states.js` and `screens.js` in the same folder |
| Local artwork, brand mark and icons | `design/graphics` and `design/icons` |
| Measured layout for representative views | `design/measurements.json` |
| Dimensions, variants and filenames | `design/manifest.json` |
| Fictional comparison values only | `design/sample-layout-data.json` |

## Compare your implementation

Capture your local app with the same viewport, pixel ratio, data and scroll position. In the gallery, select the appropriate image, then choose **Compare** and open the screenshot. The slider blends the reference with your screenshot on your computer. The gallery makes no upload. Use **Clear** to remove the overlay. Selecting another screen also clears it.

Use the same browser and fonts for the closest match. Exact rendering may vary with platform, font availability, native form controls, scrollbar policy, local date format, anti-aliasing and real content. A close visual match still needs functional checks. The supplemental examples do not represent tested backend behavior.
