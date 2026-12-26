# Contributing

Keep the three signs small. Prefer numbered questions and explicit references over new commands.

1. Add a regression test in tests/ before changing a rule. Update [the prompt](prompt.md) and [the agent skill](../SKILL.md) together.
2. From the project root, run `npm test`, `npm run build` and `npm run bench` with Node.js 22 or later. Never commit an API key or private transcript.
3. Follow [the manual checks](../tests/behavior.md) for the paths affected. Record the model and actual results for prompt changes.
4. Keep the offline interface usable by opening index.html directly. Preserve the original answer, thread order and unrelated questions.
