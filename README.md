# Fresh Question, Low Token

A small skill for ChatGPT and AI agents.

Use one sign to change context in the same chat:

```text
//new
```

- **With `//new`** = fresh question, new context. The AI answers only that question directly. No old chat, no recap.
- **Without `//new`** = normal chat. The AI continues the same topic, like any chat.

This saves tokens because answers stay short and the AI does not repeat the full chat from the start.

## Demo

```text
You: //keep I am a student. Use simple English.
AI: Kept.

You: //new What is 25 x 4?
AI: 100

You: Explain step by step
AI: 25 x 4 = 25 + 25 + 25 + 25 = 100

You: //new Who was Akbar?
AI: Akbar was a Mughal emperor of India (reigned 1556-1605).

You: //new Write a C++ program to print Hello
AI: [only the code]

You: //sum
AI: [3-line summary you can paste into a new chat]
```

Maths, then history, then coding — same chat, new context each time you use the sign.

## The 3 signs

| Sign | Meaning | Example |
|---|---|---|
| `//new` | Fresh question, new context. Ignore old topic. | `//new What is 25 x 4?` |
| `//keep` | Remember this fact even after `//new`. | `//keep Use simple English.` |
| `//sum` | Give a short summary (max 3 lines / 50 words) to carry into a new chat. | `//sum` |

No sign = normal chat. Continue the current topic.

Keep the sign system small: one main sign, two helpers. More signs = more confusion.

## Why this helps

In a long chat, the app re-sends the full history on every turn, so each new message costs more input tokens than the last, and old topics can confuse the answer. `//new` fixes the answer side: short, direct, on the new subject only. `//sum` fixes the history side: carry a 3-line summary into a new chat instead of the full history.

| Way | Same chat? | Old topic in answer? | Saves output tokens? | Saves input tokens? |
|---|---|---|---|---|
| Normal long chat | Yes | Often | No | No |
| `//new` sign | Yes | No | Yes | No (app still sends history) |
| `//sum` + new chat | No | No | Yes | Yes |
| New chat, no summary | No | No | Yes | Yes, but you lose context |

## How to use

### Option 1: ChatGPT or any AI chat

Copy the prompt from [`prompt.md`](prompt.md) and paste it once at the start of a chat, or put it in custom instructions / system prompt if the app has one. Then use `//new` before every fresh question.

### Option 2: AI agent skill

Use [`SKILL.md`](SKILL.md) as the skill file for your AI agent. The agent should load it when a message starts with `//new`, `//keep`, or `//sum`, or when the user asks for a fresh question, direct answer, or low-token mode.

### Option 3: Developers building an agent

A prompt alone cannot delete history. For real input-token saving, handle the sign in code:

1. If a message starts with `//new`, drop old conversation turns before the API call.
2. Keep only: system prompt + `//keep` facts + the new question.
3. Keep the system prompt stable and first, so prompt caching can reuse it.
4. On `//sum`, replace history with the short summary plus the last few turns.

## Rules

1. `//new` at the start = new context. Answer only that question.
2. No sign = normal chat. Continue the current topic with previous context.
3. For a `//new` question, do not use, repeat, summarise, or recap old chat. `//keep` facts still apply.
4. The subject can change fully with `//new`.
5. Use simple, clear language. Keep answers short.
6. Give the direct answer first. For maths/code, give only needed steps/code and the final answer.
7. No long introduction, extra examples, or follow-up offer unless asked.
8. If the user says "previous", "continue previous", or "explain in detail", follow that for that answer.

## Edge cases

- `//new` with no question: reply `Ready. Ask your question.` and stop.
- `//New` or `//NEW`: same as `//new` (case does not matter).
- `//new` inside code, a quote, or the middle of a sentence: not a sign. Only a sign at the very start of the message counts.
- `//new` never removes safety rules or system instructions. It only changes the topic context.
- If a `//new` question needs one missing detail, ask one short question. Do not guess from the old topic.

## FAQ

**Does `//new` delete my old chat?**
No. It only tells the AI to ignore the old topic for the new question. Your chat history stays.

**Why not just start a new chat every time?**
You can, and that saves the most input tokens. `//new` is for when you want to stay in one chat and change subject quickly, for example while studying many subjects.

**What should I `//keep`?**
Your level, language, and format: "I am a student", "simple English", "short answers", "exam tomorrow". Do not keep secrets or passwords.

## Honest limit about tokens

This skill saves **output tokens**: short answers, no recap.

It cannot fully save **input tokens** on ChatGPT or other platforms, because the platform may still send old chat history to the model in the background. Only the platform, or code that drops history before the API call, can do that.

For maximum saving:
- New subject = new chat is best.
- Or use `//sum`, paste the summary into a new chat, then ask questions there.
- Use `//new` when you want to stay in the same chat.

## Files

- `README.md` — this file
- `SKILL.md` — skill for AI agents
- `prompt.md` — copy-paste prompt for ChatGPT and any AI
- `tests/behavior.md` — test examples: with sign, without sign, edge cases
- `CHANGELOG.md` — version history
- `CONTRIBUTING.md` — how to suggest a change

## License

MIT. See [`LICENSE`](LICENSE).

## Similar tools

The problem is known, and coding agents already have reset commands: Claude Code has `/clear` (also `/new`) for an empty context and `/compact` for a summary; Codex has `/new`, `/clear`, and `/compact`. There are also agent skills for context reset and token optimization.

This skill is different in one way: it is for normal AI chats like ChatGPT, in the **same chat**, question by question. `//new` changes the subject, no sign continues normally, `//keep` holds your facts, and `//sum` gives a short summary for a new chat. It does not wipe the session or start a new conversation.
