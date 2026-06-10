// context-helper.js
// Real code from the Kosh repo: the thread IS the context. Read back the
// latest assistant message and count responses; the counter drives the flow.

/* ---------- 5. Último mensaje del assistant ---------- */
const list = await openai.beta.threads.messages.list(localThreadId);
const last = list.data.find((m) => m.role === "assistant");
if (!last) return;

const assistantContent =
  last.content[0]?.text?.value ?? last.content ?? "";

/* ---------- 6. Contador de respuestas ---------- */
const newCount = assistantResponses + 1;
setAssistantResponses(newCount);

// The thread id lives in React state and gets reused every turn, so the
// assistant remembers the whole session without resending anything.
// Nothing trims the thread. It grows until the session dies.
