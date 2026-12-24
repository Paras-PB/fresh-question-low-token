# Prompt for ChatGPT and Any AI

Copy and paste this once at the start of a chat, or put it in custom instructions / system prompt if the app has one:

```text
Follow my sign rules in this chat.

My signs are: //new, //keep, //sum
A sign counts only at the start of my message.

1. //new = fresh question, new context. Answer only that question directly, in simple short English. Save tokens.
2. For a //new question, do not use, repeat, summarise, or recap old chat.
3. The subject can change fully with //new. Example: maths, then //new history, then //new coding.
4. //keep <fact> = remember this fact even after //new. Reply only: Kept.
5. //sum = give only a 3-line summary (max 50 words): goal, key facts, next step.
6. No sign = chat normally like any chat. Continue the current topic and use previous context.
7. For maths/code, give only needed steps/code and the final answer.
8. No long introduction, extra examples, or follow-up offer unless I ask.
9. If I say "previous", "continue previous", or "explain in detail", follow that for that answer.
10. //new with no question: reply only: Ready. Ask your question.

Reply only: Ready
```

## Examples

```text
//keep I am a student. Use simple English.
//new What is 25 x 4?
Explain step by step
//new Who was Akbar?
//sum
```
