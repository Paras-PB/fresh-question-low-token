# Changelog

## Unreleased

- Follow-ups such as `Step 2 of Q2?` now reach Q2.
- Added bold and code formatting, notebook export and import, and deleting one question.
- Grouped notebook code in `src/`, tools in `scripts/` and guides in `docs/`. Open `index.html` from the project root as before.

## 2.0.0 — 2026-12-26

- Added Question Book with numbered questions, out-of-order study, saved answers, follow-ups and return navigation.
- Added copy-and-paste mode and an optional local Node.js adapter for isolated AI requests.
- Gave fresh questions priority over old references. Aligned the chat prompt and agent instructions.
- Defined command boundaries, scoped summaries, preference updates, removal and validation.
- Added an offline benchmark, optional model token counts, automated tests and manual scenarios.

## 1.0.0 — 2026-12-24

- First release.
- Sign: `//new` for a fresh question with new context in the same chat.
- Helper signs: `//keep` (remember a fact after `//new`) and `//sum` (3-line summary for a new chat).
- Without a sign: normal chat, continue the current topic.
- Edge cases: sign only at message start, case does not matter, `//new` with no question, safety rules still apply.
- Developer note: drop old turns in code for real input-token saving; keep the system prompt stable for prompt caching.
- `SKILL.md` for AI agents and `prompt.md` for ChatGPT and any AI.
- Behavior tests in `tests/behavior.md`, including should-not-trigger cases.
