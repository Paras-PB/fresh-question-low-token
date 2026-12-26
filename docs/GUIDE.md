# Question Book user guide

[Quick start](#quick-start) · [Study out of order](#study-out-of-order) · [Commands](#commands) · [Automatic answers](#automatic-answers) · [Troubleshooting](#troubleshooting)

## Quick start

Pick the way you want to work.

| Goal | What to open | Where the reply appears |
|---|---|---|
| Keep each answer with its follow-ups | `index.html` in the extracted project | Under the selected question, after you save the answer |
| Generate answers inside the notebook | [Local server](#automatic-answers) with an API key | Under the question you asked about |
| Use only ChatGPT or another chat | Copy the rules from [prompt.md](prompt.md) into a new chat | At the bottom of that chat, labelled with the question number |
| Use an agent that supports skill files | [SKILL.md](../SKILL.md) | In the agent's conversation unless it has a notebook integration |

### Open the notebook on Windows

1. On GitHub, open the branch containing this guide. Click **Code → Download ZIP**.
2. In File Explorer, right-click the ZIP and choose **Extract All**.
3. Open the extracted folder and double-click **index.html**. Keep the `src/` folder beside `index.html`. It contains the notebook scripts and styles.
4. Choose **Algebra example**. On first use it opens at Q8 with six questions answered. No installation, account or API key is needed for the example.

For a single portable file, open a terminal in the extracted folder and run `npm run build` with Node.js 22 or newer. Open `dist/Question-Book.html`. This file works offline. It does not contain your previously saved notes.

## Study out of order

### Try Q2 while viewing Q8

The example has Q1, Q2, Q3, Q6, Q7 and Q8 answered. Q4, Q5, Q9 and Q10 are open.

1. In Q8, click **Explain step 2 of Q2**. You can also type that request in the follow-up box and click **Add follow-up**.
2. The notebook opens Q2. Its original answer stays at the top. Find **Follow-up 1** immediately underneath.
3. Read the prepared explanation. After subtracting 6, the equation is `3x = 15`. Dividing both sides by 3 gives `x = 5`.
4. Click **Back to Q8**. The Q8 solution is unchanged. Select Q2 again to revisit its explanation.

The example shortcut is shown until the first Q2 follow-up. To repeat it from scratch, select **Algebra example** and use **Reset notebook**. This erases changes to that example.

### Use your own ten questions

1. Choose **My questions**. Pick Q1 and enter your first problem. Click **Add question**.
2. Type your solution into **Answer for Q1** and click **Save answer**. To use an AI chat instead, see [Copy a prompt](#copy-a-prompt).
3. Repeat for Q2, Q3, Q6, Q7 and Q8. Click the number directly to skip empty slots. The progress count reflects questions with a saved first answer.
4. While on Q8, enter `Q2: Explain step 2 in simple English.` and click **Add follow-up**. The notebook switches to Q2.
5. Save the explanation there or use **Ask AI** if enabled. Choose **Back to Q8** when finished. Return to Q4 whenever you like.

**Tip for an existing chat.** Select Q2, paste the original question and click **Add question**. Paste its complete answer, including the numbered steps, and click **Save answer**. Repeat for other questions you want to keep. There is no automatic import from old chats.

### Copy a prompt

1. On a question waiting for an answer, click **Copy prompt**. If the copy dialog opens, select the text and press Ctrl+C on Windows or Command+C on Mac.
2. Paste into a fresh AI chat and send it. For a Q2 follow-up, the copied prompt includes Q2's earlier turns, your preferences and the follow-up. It excludes the Q8 transcript.
3. Copy the response back into **Answer for Q2** and click **Save answer**. The notebook keeps the original solution and the new explanation together.

## Commands

Type one command at the very beginning of the question or follow-up box and submit it. Commands ignore case. A space or line break must separate a sign from its argument. `//NEW` works. `//news` and `//newspaper` are ordinary words.

| What you want | Enter | Result |
|---|---|---|
| Start a specific unused slot | `//new Q6: What is a stack?` | A fresh Q6 with no old turns |
| Start the next number | `//new Solve 3x = 15` | Uses the number after the highest used question |
| Prepare a new slot | `//new` | Ready for another question |
| Go back to Q2 | `Q2` | Selects Q2 without adding a message |
| Ask about Q2 from Q8 | `Explain step 2 of Q2` | A pending follow-up below Q2 in your notebook |
| Continue the active question | `Why divide by 3?` | Adds a follow-up to that question |
| Get a short extract | `//sum` or `//sum Q2` | Three lines, at most 50 words, without switching questions |
| Change a preference | `//keep language=Hindi` | Replaces the earlier language setting |
| Remove one preference | `//keep remove language` | Keeps other settings unchanged |
| Remove all preferences | `//keep clear` | Keeps all questions and answers |

Use `Q2: Explain step 2` for a follow-up. Adding `//new` requests a fresh topic and prevents access to the old solution. An occupied number is protected against replacement. For reliable targeting, use one explicit question number at a time.

### Preferences

Save one setting per category. A later value in the same category replaces the previous one. Each notebook has its own settings. These settings affect prompts you build after the change.

| Category | Supported values |
|---|---|
| `language` | English, Hindi, Hinglish, Tamil, Telugu, French, German, Spanish, Bengali, Marathi, Gujarati, Kannada, Malayalam, Punjabi, Urdu, Japanese, Chinese, Portuguese, Arabic |
| `level` | beginner, student, intermediate, advanced |
| `style` | simple, technical |
| `format` | short answers, step by step, code only, bullet points, detailed answers |

For beginner-friendly solutions, submit these separately.

```text
//keep level=beginner
//keep style=simple
//keep format=step by step
```

## Automatic answers

This optional setup sends the selected question's thread and preferences to the OpenAI API when you choose **Ask AI**. API usage may cost money. Use copy and paste if you prefer to use your existing chat.

1. Install [Node.js](https://nodejs.org/) version 22 or newer. Open a terminal in the extracted folder containing `package.json`.
2. Run `node --version` to check your version. No dependency installation is required.
3. To start with a key, use the commands for your terminal below. Enter the key only at the hidden prompt. Do not paste it into a question, source file or GitHub. The server does not read a .env file.
4. Open [http://127.0.0.1:4173/](http://127.0.0.1:4173/) in your browser. Keep the terminal open. Opening `index.html` directly stays in offline mode.
5. Select **My questions**, enter a question and click **Add question**. Click **Ask AI** to generate its answer. The saved reply includes usage when the API reports it.
6. Press Ctrl+C to stop the server. Close the terminal when finished.

**Windows PowerShell**

```powershell
$secret = Read-Host "OpenAI API key" -AsSecureString
$env:OPENAI_API_KEY = [System.Net.NetworkCredential]::new("", $secret).Password
try { npm.cmd start } finally { Remove-Item Env:OPENAI_API_KEY -ErrorAction SilentlyContinue }
```

**Bash on macOS or Linux**

```bash
read -rsp "OpenAI API key: " OPENAI_API_KEY
echo
OPENAI_API_KEY="$OPENAI_API_KEY" npm start
unset OPENAI_API_KEY
```

The default model is `gpt-5-mini`. You can set `OPENAI_MODEL` in the same terminal before starting the server. If your key is already available in the environment, just run `npm start`.

## Troubleshooting

| What you see | What to do |
|---|---|
| Q2 has no answer yet | Open Q2 and save the original question and solution first. |
| No follow-up box | Finish the pending answer, or choose **Edit question** to revise it. Save any draft you need first. |
| An answer appears in the wrong place in ChatGPT | Chat replies appear at the bottom. Use the notebook to group replies under Q2. |
| No **Ask AI** button | Check the server terminal, key and local address. Restart the server after changing the key. |
| Model request fails | The question stays pending. Retry, check your API access and model selection, or paste an answer manually. |
| Question list is empty | Check the selected notebook, browser profile and original file or local address. Opening a different copy may use different storage. |
| A long thread becomes expensive | Use **Summarize**, copy the extract and include only what you need in a fresh question. Summarizing leaves the original thread intact. |

**Saving and privacy.** Saved answers use local browser storage when available. Drafts are temporary. Anyone with access to that browser profile may be able to read the notes. Keep a separate copy of important solutions. Clearing site data or resetting the selected notebook can erase saved work.

## Project folders

| Folder | Contents |
|---|---|
| [src/](../src/) | Notebook interface, question routing, styles and local server |
| [docs/](./) | This guide, the [chat prompt](prompt.md), [changelog](CHANGELOG.md) and [contributing instructions](CONTRIBUTING.md) |
| [scripts/](../scripts/) | Portable HTML builder and request-size benchmark |
| [tests/](../tests/) | Automated tests and manual study scenarios |
| [.github/workflows/](../.github/workflows/) | Checks that run on GitHub |

[Back to README](../README.md) · [Manual test scenarios](../tests/behavior.md)
