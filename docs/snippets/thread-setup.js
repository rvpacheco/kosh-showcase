// thread-setup.js
// Creates or reuses an OpenAI thread, sends the user message, launches a run
// and polls the run status until it completes or gives up.

// Placeholder. The real code from the Kosh repo lands here, anonymized
// (process.env.TU_API_KEY, process.env.TU_ASSISTANT_ID).

// What it will show:
// - thread create on first message, reuse of the thread id after that
// - messages.create with role "user"
// - runs.create with the assistant id
// - the polling loop: retrieve run status, sleep 2s, retry, max attempts cap
