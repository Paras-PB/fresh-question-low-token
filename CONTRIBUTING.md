# Contributing

Keep it simple. This skill has one job: change context in the same chat with a sign, and save tokens.

Good changes:
- A clearer example
- A real edge case, with a test in `tests/behavior.md`
- A shorter, clearer rule

Please do not add many new signs. One main sign (`//new`) and two helpers (`//keep`, `//sum`) is the design. A new sign needs a strong reason.

Before you suggest a change, test it: one message with the sign, one without.
