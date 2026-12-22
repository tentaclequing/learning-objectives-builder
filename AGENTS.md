# Working on this project

This file is for people and agents changing the code. To use the tool as a skill, see `skills/learning-objectives/SKILL.md`.

- `skills/learning-objectives/assets/rules.js`: verbs, checks and templates. The only copy; the app and the skill both read it.
- `skills/learning-objectives/assets/engine.js`: builds sentences and runs checks. No interface code.
- `strings.en.js`: interface text and steps. `app.js`: interface. `style.css`: design. `theme.js`: light and dark mode.
- `sw.js`, `pwa.js`, `manifest.webmanifest`: installing and offline use of the online version.
- `scripts/copy-app.js`: copies the app files to a website.
- `evidence.html`: sources and limits.

Rules:

- It must work by opening `index.html` from disk: no build step, modules, CDNs or network requests. Only `sw.js` may use `fetch`, for the files of the app.
- After changing an app file, run `node scripts/stamp.js`. Otherwise installed apps keep the old version. A test checks this.
- Insert user text as text, never as HTML. Keep the content security policy.
- WCAG 2.1 AA. Pink, lime and green are backgrounds for black text only, in both modes. Check changes in light and dark.
- A new check needs a test, and a source or an honest "our judgement" in `evidence.html`.
- To add a language, translate `rules.js` and `strings.en.js` into new files and load those instead.

Test with `node --test tests/`.
