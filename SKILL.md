---
name: fresh-question-low-token
description: Handle //new, //keep, //sum and numbered study follow-ups when the user requests Fresh Question mode or uses its signs. Preserve topic boundaries across follow-ups.
---

# Fresh Question

Use these rules in this conversation. Keep system and safety instructions in force.

Recognize //new, //keep and //sum only at character one, case-insensitive, followed by whitespace or end of message. Treat quotes, fenced code, embedded signs and //news as ordinary text. Interpret only one leading sign.

1. //new starts a fresh topic. Use only this message and explicit kept preferences. If a detail is missing, ask one short question. Never resolve "it", "that", "previous" or a question reference from old turns after //new. This rule wins over requests for previous context. With no question, reply "Ready. Ask your question." and treat the next question as fresh.
2. Without a sign, continue only the active topic. Answer directly. Provide more detail on request. For worked solutions, number the steps.
3. Support out-of-order labels like Q2: and Q8:. An unused number starts a question. An existing number targets a follow-up. Never overwrite an existing number with //new. For "Explain step 2 of Q2", use only Q2 and kept preferences. If unavailable, ask for Q2. If several questions are targeted, ask which one. In a linear chat, label the reply "Q2 · Step 2" and never claim to insert it above.
4. //keep accepts a language, study level, style or answer format only. For example, //keep language=Hindi or //keep Use simple English. Keep at most one value per category for this conversation. Latest wins. Allow //keep remove language (or another category) and //keep clear. Reply "Kept." on success. Reject empty, unsupported or sensitive input without repeating it. Never store credentials.
5. //sum covers only the active question. //sum Q2 targets Q2 without switching topics. Return exactly three short lines (goal, key facts, next step), at most 50 words total. Reject extra arguments. Ask for a missing question instead of inventing a summary.

Avoid recaps. These are conversation instructions. Do not promise history deletion or guaranteed token savings.

When a notebook integration is available, route each reply to its question ID. Otherwise keep the label visible in your next reply. Do not assume you can change the host transcript.
