# Fresh Question, Low Token

**[Read the step-by-step user guide](GUIDE.md)** · [Q2 from Q8 walkthrough](GUIDE.md#study-out-of-order) · [Commands](GUIDE.md#commands) · [Set up AI answers](GUIDE.md#automatic-answers) · [Troubleshooting](GUIDE.md#troubleshooting)

A study notebook and a chat prompt for switching between numbered questions. Start Q1, Q2, Q3, Q6, Q7 and Q8 in any order. Ask about step 2 of Q2 from Q8. **Question Book puts the explanation beneath Q2’s answer** and keeps Q8 intact.

## Try it in a minute

For a first run, use the included algebra example. For a blank study notebook, switch to **My questions**. The **How to use** button opens the guide inside the notebook, including when you are offline.

1. Download the repository ZIP from **Code → Download ZIP**. Extract it and open **index.html** in a browser. Keep the other files beside it.
2. In **Algebra example**, Q8 is selected. Click **Explain step 2 of Q2**. The prepared explanation appears under Q2. Click **Back to Q8**.
3. Switch to **My questions** for a blank ten-question notebook. Pick any slot, enter a question and click **Add question**. You can skip numbers or add more slots.
4. Write your own answer, or click **Copy prompt**, paste it into a fresh AI chat, then paste the reply into the notebook and click **Save answer**.
5. Enter `Explain step 2 of Q2` from any answered question. You can also select Q2 and ask a follow-up directly. Each follow-up stays below that question.

The example contains one prepared explanation. Offline mode does not generate answers. For automatic answers, use the optional server below. The notebook cannot rearrange previous messages in the ChatGPT transcript. You can transfer an existing solution into its slot by pasting the question and answer.

Notes and preferences are separate for each notebook. They are stored in this browser profile when local storage is available. A file opened directly and a server address can use different storage. Do not enter secrets. Resetting a notebook removes its saved changes. Unsaved drafts do not survive a reload.

For a portable offline copy, run `npm run build` with Node.js 22 or later and open `dist/Question-Book.html`. The portable file contains the interface and offline modes. It does not contain a server or an API key.

## Three commands

| Input | Effect |
|---|---|
| `//new Q6: Solve 3x = 9` | Use the empty Q6 slot. Refuse to overwrite an existing question. |
| `//new What is a stack?` | Start a fresh number after the highest used number. Exclude old turns. |
| `//new` | Detach from the current topic and prepare an empty slot. |
| `Q2: Why divide by 3?` | Ask within Q2. A bare `Q2` selects that slot. |
| `Explain step 2 of Q2` | Switch to the saved Q2 and add a follow-up there. |
| `//keep language=Hindi` | Set the language. A later language replaces it. |
| `//keep remove language` or `//keep clear` | Remove one category or all preferences. |
| `//sum` or `//sum Q2` | Show a three-line extract of one question, up to 50 words. Leave the active selection unchanged. |

A sign must begin the message and end at whitespace or the end of the message. Matching ignores case. `//news`, quoted signs, code fences and signs in the middle are ordinary text. Only the first sign is parsed. Use a code fence for literal code starting with a sign. A fresh request always wins over a reference to a previous turn. Unmarked messages continue the selected question. Use the explicit `Q2:` prefix when a natural-language request is ambiguous.

The notebook accepts four preference categories. See [the allowed values](core.js) for the full list. Examples include `language=English`, `level=student`, `style=simple` and `format=step by step`. It rejects arbitrary free text and unsupported values. Do not use the keep-list as a password manager. Preferences affect the next prompt you build.

## Optional automatic AI answers

Use Node.js 22 or later. No package installation is needed. Run `npm start` from this folder and open [the local notebook](http://127.0.0.1:4173/). The server listens on 127.0.0.1 only. Without a key the notebook stays in copy-and-paste mode.

To enable **Ask AI**, set the server process environment variable `OPENAI_API_KEY` before starting it. Keep the key out of the source files and browser. Set `OPENAI_MODEL` to change the default `gpt-5-mini`. The server does not read .env files. The API may incur charges.

Choose **Ask AI** on a pending question to send that thread and the selected preferences to the [Responses API](https://developers.openai.com/api/docs/guides/text). The request uses `store: false`, no previous response ID, and no shared conversation ID. The server returns the answer and reported usage. A failed request leaves the question available for a retry or manual answer. This server is intended for local single-user use only.

## Use only the prompt or agent skill

- Copy [prompt.md](prompt.md) into a new chat, or load [SKILL.md](SKILL.md) in an agent supporting that format.
- The prompt can ask the model to disregard prior context. It cannot change the host's message order, history, memory settings or request payload. A follow-up in a linear chat is labelled with its question number at the bottom.
- For stronger isolation, use the notebook's local server or paste the copied request into a fresh conversation. A single long thread can still grow. Use a summary to start a new topic when appropriate.

## What was measured

Run `npm run bench` to compare the same follow-up after six fixed algebra problems. The fixture uses the same instructions and model in both cases.

| Payload | Messages | UTF-8 JSON bytes |
|---|---:|---:|
| All six questions and answers plus follow-up | 13 | 1,373 |
| Q2 and its answer plus follow-up | 3 | 638 |

These are serialized request sizes for the default benchmark. Bytes are not tokens. To measure model input tokens for this fixture, set the API key and run `npm run bench -- --tokens`. It sends two synthetic requests to the [token counting endpoint](https://developers.openai.com/api/docs/guides/token-counting/). Exact usage and cost depend on the model, instructions, history and answer length. Short answers and token savings are not guaranteed.

## Development

Run `npm test` for command, state, request, server and simulated interface tests. No network access or API key is required. See [manual checks](tests/behavior.md) for model and browser verification. [Core routing](core.js) is shared by the browser and Node.js. To integrate elsewhere, call `route` and `apply` on a notebook, then pass only the selected thread and preferences to `request`. Save the response with `respond` using the original question ID.

[Changelog](CHANGELOG.md) · [Contributing](CONTRIBUTING.md) · [MIT license](LICENSE)
