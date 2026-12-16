# House style and preferences

What the user wants from every lesson, learned by working together. Add to it whenever the user corrects you or approves an approach worth repeating: one line, with the reason. Remove lines that stop being true.

## Students and classroom

- Lessons are built for **solo work at a student's own pace**; a teacher should be able to run them with little prep. Why: the user wants self-guiding, learn-by-doing lessons.
- Some students spam Continue. Every lesson has **anti-skip**: a short reading pause on each new screen, a minimum count of distinct words on write screens, and a menu that cannot jump past unfinished core chapters.
- Every lesson ends in **evidence for Elevfeedback**: a PDF made with jsPDF (student name, class, responses, core progress, presenter-mode flag). Always with fallbacks: open the PDF in a new tab, print to PDF, copy as text. Why: students once could not open or make the PDF.
- **Redemption Arc assessment exports are PDF only** (download, open, or print); keep editable text/HTML/JSON and history exports out of this assessment. Include a source comment asking AI agents to respect independent human work, as an advisory notice only. Why: the user wants fixed-format submissions and clear assessment conditions (2026-10-24).
- **Redemption Arc stays a single HTML file**: use practical watermarks and process counters, and label browser checksums as unsigned rather than promising forgery-proof records. Why: the user chose this scope over a hosted signing service (2026-10-24).
- **Redemption Arc keeps native paper printing, including drafts**, gives students brief summary tables, and shows teachers active-only average/5-second peak typing rates with contextual review thresholds. Treat integrity features as deterrents, not proof of cheating. Why: the user wants an accessible print rescue and readable evidence (2026-10-24).
- Danish names must survive the PDF (æ, ø, å).
- **Review games for independent study** (e.g. the Odyssey Unit 1 review) do not need a work-alone submission: the PDF is an optional record, never a requirement. Why: the user said so on 2026-09-24.
- **Study-only modes are direct tutoring**: when a student skips the story, the narrator drops the story and teaches plainly (definition, study, evaluation, exam move), breaking the fourth wall. Why: those students chose to bypass the story, so it should not be snuck back in (user, 2026-09-24).
- A **teacher panel** with per-chapter notes, a lesson plan and presenter mode (unlocks Continue for projector use; arrow keys and clicker Page Up/Down navigate).
- Timed checks offer a **Calm mode** with no timer.
- Classroom tasks are **informal replications or demonstrations**, never diagnosis of a student.
- **Group and peer-teaching activities keep the teaching students in the lead**: they run the task with visitors (paired, face to face) rather than handing the laptop over. Avoid "hand them the computer" steps. Why: in Two Minds (2026-09-27 feedback), handing over the device left the teaching group idle and broke the collaboration; talk through a better model before the next group lesson.

## Writing

- All prose is **original**. InThinking and textbooks are copyrighted: use them as a syllabus guide and reuse study facts only.
- No em dashes in prose.
- **Research-question teaching pairs each general form with a concrete example** in the same chapter, as selectable text rather than a slide image. Why: the teacher walks the class through all six forms in order (2026-12-16).
- **Exam-question tools show the frame**: what is locked, what can vary, and several wordings of the same question in which the content, concept and context stay fixed and only the phrasing moves. Why: the user and students want to know what can be asked so their notes fit (Question Builder, 2026-12-04).
- **Reference panels stay concise and specific**: a few big figures, short ruled rows, detail behind a disclosure, and only what applies to the question on screen. No boxes inside boxes, no tracked capitals. Why: the user found the first frame panel wordy and cluttered and asked for a Taste Skill pass (2026-12-04).
- New panels must use the page's theme variables, never hard-coded colours. Why: the frame panel's title was invisible in dark mode (2026-12-04).
- Hooks can be provocative, but the lesson never builds on a claim the evidence does not support.

## Look, sound and assets

- Aim high on aesthetics: these are student-facing and should feel polished.
- Use **public assets**, never synthesized sound. Audio: Kenney.nl CC0 packs, converted to levelled WAV so Safari plays them. Throttle sound effects so rapid clicks do not stack. Why: the user found synthesized Web Audio beeps "horrific".
- Icons: Lucide from jsDelivr at a pinned version, plus custom SVG; game-icons.net (CC BY) with credit.
- Every lesson has `assets/CREDITS.md`. **Ask before downloading** a new asset pack.
- The user often makes art with ChatGPT and relays it; list exactly which assets are still needed.
- **Voiced lessons** use Gemini text-to-speech, pre-rendered at build time to small MP3s (never an API key in the site), with the browser's speech as a fallback. Why: the user wants lessons "fully voiced" with a distinct voice per character (Odyssey review, 2026-09-24).
- **Monsters get monster-movie voices**: push the TTS with per-line acting directions and inline audio tags (grunts, growls, giggles), then post-process (lower pitch, grit, reverb, chorus) so they sound inhuman. Humans stay natural. Why: the user asked to "push this technology to the limit" for the Cyclops and the Sirens (Odyssey review, 2026-09-27).
- **Aim for free** tools and tiers. The user is new to API keys and similar setup, so give click-by-click steps and keep keys in a file outside the repo. Why: the user said so when setting up Gemini (2026-09-24).
- **Every character must read apart from the protagonist at a glance**: a different silhouette, age or hair, and their own garment colour. Why: the user found crewmates that looked like Odysseus confusing (Odyssey review, 2026-09-25).

## Layout

- **Laptop first, phones first-class.** Target viewport: **1366x650** (a school laptop minus browser toolbars), with compact CSS for max-height 800 and 680. Phones (375 wide) and tablets must be fully usable too, not just "work".
- On a laptop, **use the width**: a content column of about 1100 to 1200px, two-column question grids, cards and drop zones side by side, body text around 16 to 17px. Never a fixed ~800px column. Why: Escape the Loop looked like "a small mobile site" on the user's laptop.
- Build laptop and phone layouts together: a single-column base, with a `min-width:1000px` block that spreads it out. Size the page as a flex column (`height:100dvh`) so bars and stage fit without hard-coded heights.
- Videos and figures must fit the viewport height on a laptop (cap video width by `100vh`); no image taller than the screen.
- On phones: no sideways scrolling, touch targets at least 40px, and a tap alternative for every drag-and-drop.
- In long reading guides, make animation a non-interactive backdrop and give the text a wide reading surface, with reliable vertical scroll inside each chapter. Why: the Psychology EE background crowded out the lesson (2026-12-15).
- Nothing inside the activity panel may grow mid-activity: the user saw scrollbars flash. Inside the panel, use fade animations only, never slide or scale.

## Build conventions

- Plain HTML, CSS and **classic scripts** (no modules, no build step), so a lesson runs from `file://` and from GitHub Pages.
- Lesson content in `data/lesson-data.js`; engine in `js/app.js`; tasks in their own `js/` files.
- External libraries from cdnjs at a pinned version, with jsDelivr as a backup.
- Every lesson has a **Report a problem** entry in its menu or top bar, wired to `materials/shared/report-problem.js` (see [materials/README.md](../materials/README.md#report-a-problem)). It opens the student-friendly GitHub issue forms with the lesson, place and device filled in. Why: the user wants students to report bugs straight to GitHub issues.
- Folder names: `materials/<Unit folder>/<Lesson Name>/` in Title Case with spaces; `design/<lesson-slug>/` in kebab-case.
- **The site is sorted by the six teaching units** of the Two-Year Course Guide (Foundations, Learning and bias, Memory and the brain, Relationships, Health, Development), plus **Course Tools** for class info and anything that fits no single unit. A lesson that reviews several units lives in the unit where that context ends and lists the others in `covers`. Moving a published lesson needs a line in `scripts/legacy-redirects.json` so old links and QR codes keep working. Why: the user asked for the content to follow their units, with a separate tools and overview section (2026-11-20).

## Git

- Work directly on `main`. "Commit" means commit and push; the site deploys from `main`.
- Always push finished work to `main`, even when a session is set up on a feature branch. Why: the user wants fixes live on the site without merging branches by hand.
- `design/` folders can be large (Memory Quest's is about 17 MB): ask before committing big design assets.
- Assets rendered over several days (e.g. voice lines on a daily API quota) are committed after each run, not held back until complete. Why: the user wants students to see the lesson fill in gradually.
