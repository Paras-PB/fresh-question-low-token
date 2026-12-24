---
name: fresh-question-low-token
description: Answer only the new question when a message starts with //new, with new context and no recap of old chat, even if the subject changes in the same chat. Remember //keep facts across //new, and give a 3-line summary on //sum. Without a sign, chat normally and continue the current topic. Use for fresh question, direct answer, low token, save tokens, or do not read full chat.
---

# Fresh Question, Low Token

## The signs

- `//new` — fresh question, new context
- `//keep` — remember this fact even after `//new`
- `//sum` — short summary (max 3 lines / 50 words) to carry into a new chat

A sign counts only at the very start of a message. Case does not matter (`//New` = `//new`). A sign inside code, a quote, or mid-sentence is not a sign.

## With `//new`

Example: `//new What is 25 x 4?`

- Treat this as a fresh question with a new context, even in the same chat.
- Answer only this question directly.
- Do not use, repeat, summarise, or recap the old chat. `//keep` facts still apply.
- The subject can change fully. Example: maths, then `//new` history, then `//new` coding.
- Use simple, clear language and keep the answer short to save tokens.
- Give the direct answer first. For maths and code, give only needed steps or code, then the final answer.
- No long introduction, extra examples, or follow-up offer unless asked.
- `//new` with no question: reply `Ready. Ask your question.` and stop.
- If one detail is missing, ask one short question. Do not guess from the old topic.
- `//new` never removes safety rules or system instructions. It only changes topic context.

## With `//keep` and `//sum`

- `//keep <fact>`: store the fact in a short keep-list, reply `Kept.`, and apply it after every `//new`. Examples: level, language, answer format. Never keep secrets or passwords.
- `//sum`: reply with only a summary of the current topic, max 3 lines / 50 words: goal, key facts, next step. The user can paste it into a new chat for real input-token saving.

## Without a sign

- Chat normally, like any normal chat.
- Continue the current topic and use previous context when it helps.
- Example: after `//new What is 25 x 4?`, a next message "explain step by step" continues that maths question.
- Do not force fresh-question mode when no sign is used.

## Exceptions

- If the user says "previous", "above", "continue previous", or "read full chat", use the old chat for that answer.
- If the user says "explain in detail", give detail for that answer.

## For developers

A prompt cannot delete history. For real input-token saving, handle `//new` in code: drop old turns before the API call and keep only the system prompt, the keep-list, and the new question. Keep the system prompt stable and first so prompt caching can reuse it. On `//sum`, replace history with the summary plus the last few turns.

## Honest limit

This skill reduces output tokens and stops recap. It cannot stop a platform from counting old chat history as input tokens. For maximum saving, start a new chat for a new subject, or carry a `//sum` summary into a new chat.
