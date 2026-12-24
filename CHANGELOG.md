# Changelog

## 1.0.0 — 2026-12-24

- First release.
- Sign: `//new` for a fresh question with new context in the same chat.
- Helper signs: `//keep` (remember a fact after `//new`) and `//sum` (3-line summary for a new chat).
- Without a sign: normal chat, continue the current topic.
- Edge cases: sign only at message start, case does not matter, `//new` with no question, safety rules still apply.
- Developer note: drop old turns in code for real input-token saving; keep the system prompt stable for prompt caching.
- `SKILL.md` for AI agents and `prompt.md` for ChatGPT and any AI.
- Behavior tests in `tests/behavior.md`, including should-not-trigger cases.
