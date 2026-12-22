# Learning Objectives Builder

A tool that walks you through writing a clear learning objective, along with a way to test it. For teachers, trainers and speakers, on any subject.

- Works offline and can be installed. No account, tracking or AI inside.
- Up to three objectives for the same audience in one plan.
- Every objective gets a test, and a plan for your talk or lesson: open, practise, try it, afterwards.
- Type any verb or pick from the suggestions. Vague ones are flagged.
- Light and dark mode, and a progress bar.
- Optional: ADHD-aware planning, and a linked objective for management.
- Also works as a skill for AI agents.

## Use the app

**Online:** https://gianna-brachetti.com/tools/learning-objectives/

You can install the online version like an app. It then also works offline.

- Android: open it in Chrome and choose "Install app" or "Add to Home screen" in the menu.
- iPhone and iPad: open it in Safari, tap Share, then "Add to Home Screen".
- Computer: use the install option in Chrome or Edge.

**Downloaded:** download this repository, unpack it and open `index.html`.

What you write is stored in your browser and is not sent anywhere. To move it to another device, choose "Save to a file". The online version is hosted on GitHub Pages, where GitHub logs visitors' IP addresses.

## Use it with an AI agent

Copy the folder `skills/learning-objectives` into your agent's skills folder, for example `~/.claude/skills/` for Claude Code or `~/.agents/skills/` for Codex and OpenCode. Then ask for learning objectives. The check script needs Node.js; without it, the agent applies the same rules by reading them.

What you share with an agent goes to whoever runs that agent.

## Evidence

`evidence.html` lists the studies behind the questions and what is still untested. The tool itself has not been evaluated.

## Contribute

See `AGENTS.md`. Run the tests with `node --test tests/`.

## Licence and thanks

MIT, see `LICENSE`. The typeface Space Grotesk is under the SIL Open Font License, see `fonts/OFL.txt`.

Inspired by the [UCF Objective Builder](https://github.com/ucfopen/objective-builder) from the University of Central Florida. No code or word lists were copied from it.
