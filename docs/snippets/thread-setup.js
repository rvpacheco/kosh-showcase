// thread-setup.js
// Real code from the Kosh repo: create or reuse the thread, send the user
// message, launch a run and poll until it finishes or gives up.
// Assistant id anonymized.

/* ---------- 1. Crear / reutilizar hilo ---------- */
let localThreadId = threadId;
if (!localThreadId) {
  const newThread = await openai.beta.threads.create();
  localThreadId = newThread.id;
  setThreadId(localThreadId);
}

/* ---------- 2. Enviar mensaje del usuario ---------- */
await openai.beta.threads.messages.create(localThreadId, {
  role: "user",
  content: question,
});

/* ---------- 3. Lanzar run del assistant ---------- */
const run = await openai.beta.threads.runs.create(localThreadId, {
  assistant_id: process.env.TU_ASSISTANT_ID,
});

/* ---------- 4. Polling (máx 10 intentos) ---------- */
let runStatus = await openai.beta.threads.runs.retrieve(
  localThreadId,
  run.id
);
let attempt = 0;
const MAX_ATTEMPTS = 10;

while (runStatus.status !== "completed" && attempt < MAX_ATTEMPTS) {
  await new Promise((r) => setTimeout(r, 2_000));
  runStatus = await openai.beta.threads.runs.retrieve(
    localThreadId,
    run.id
  );
  attempt += 1;
}

if (runStatus.status !== "completed") {
  throw new Error("El asistente no completó la ejecución a tiempo.");
}

// 10 attempts x 2 seconds = a 20 second budget. A slow run dies at the
// deadline, a fast one still waited the full 2 seconds. I know.
