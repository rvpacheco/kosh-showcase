# Kosh

Kosh - AI jewelry designer. Someone describes a ring, bracelet, or earrings. DALL-E 3 draws it.

Demo offline for now. The repo is private; this showcase exists so the project has documentation.

## Why this exists

No client was waiting for this. Kosh started as a technical exploration: I wanted to understand how the OpenAI Threads API actually worked. How you keep context between messages without resending everything. How you chain image generation so one result feeds the next. How you build something that feels like a conversation instead of a form with extra steps.

Jewelry was the domain because it has enough technical vocabulary to make the conversation non-trivial. Setting, carats, pavé, band width, stone cut. If the assistant can hold all of that across ten turns and produce a coherent image at the end, the experiment worked. If the domain had been "pick a t-shirt color" there would have been nothing to learn.

## What it does

- Conversation with an assistant to understand the design: materials, style, occasion
- Image generation with DALL-E 3 based on the accumulated context
- Thread management to keep context between turns
- Iteration and chained generation ("make the band thinner", one image informing the next) were the plan. They never shipped. More on that below.

## How it works

Next.js 13 frontend, OpenAI Threads API for the conversation, DALL-E 3 for the images. The honest version: during the prototype phase the OpenAI calls ran straight from the browser. There's an Express server file in the repo that was supposed to be the backend and never got wired in. It just sits there. The user talks to an assistant (we called it SONA) through guided steps: gold type, stone, cut, inspiration. The accumulated thread becomes the prompt.

Three things that defined the project:

### 1. Waiting for the assistant

Runs on the Threads API are asynchronous. You create a run, and then it's your problem to find out when it finished. There are no callbacks. So: polling. Ask for the run status, sleep 2 seconds, ask again, give up after enough attempts so a stuck run doesn't hang the UI forever. It works. It's also the part of the codebase I like the least, more on that below.

The polling loop and thread setup are in [docs/snippets/thread-setup.js](./docs/snippets/thread-setup.js).

### 2. Keeping context without drowning in it

The whole point of threads is that OpenAI stores the conversation for you. You create one thread per design session, keep the id, and append messages to it. The assistant remembers that the user said "white gold" four turns ago without you resending anything. The catch: the thread only grows. Every run rereads everything, and tokens are money. The helper that manages the thread lifecycle is in [docs/snippets/context-helper.js](./docs/snippets/context-helper.js).

### 3. From conversation to image

When the design has enough detail, the assistant's own summary of the conversation becomes the DALL-E prompt. The model that understood "art deco but subtle" writes a better prompt than any template I could build by hand. The generation call is in [docs/snippets/image-generation.js](./docs/snippets/image-generation.js).

Iteration was supposed to come next: the description that produced image one gets amended with "thinner band" and becomes the prompt for image two. DALL-E can't see the previous image, so the textual description would be the source of truth. I never built it. The flow that shipped ends at the first image: the input disappears and the restart button is literally `window.location.reload()`. The plan, and what exists instead, is documented in [docs/snippets/chained-generation.js](./docs/snippets/chained-generation.js).

All keys live in env vars (`process.env.TU_API_KEY` style). Nothing in this repo is live.

## What I'd do differently

The polling is ugly and I know it. A fixed 2 second interval with a max attempt cap means a slow run dies at the deadline and a fast run still waited the full interval. Webhooks, or at least exponential backoff. Anything but this.

No image cache. Every generation is a fresh DALL-E call, even when two users ask for nearly the same ring. At DALL-E 3 prices that adds up fast.

The UI locks up while generating. The await chain blocks the input, the user stares at a spinner for 20 seconds and can't do anything but wait. Generation should run in the background with the chat staying alive.

The thread context grows without limit. Long design sessions get more expensive per turn and there's no summarization step, no trimming, nothing. Eventually a thread is carrying ten turns of "hmm what about rose gold" that no longer matter.

The OpenAI calls ran from the browser, API key included in the bundle. This was my first project and I didn't know better: the SDK has a flag literally called `dangerouslyAllowBrowser` and I turned it on without asking myself why the word "dangerously" was in there. Today I know the fix is boring and known: every OpenAI call goes through the backend, the key never leaves the server. Back then I was just happy the chat answered.

Some magic numbers survived longer than they should have. The image fires on the fifth assistant response. Why five? Because four steps plus a greeting. The flow is hardcoded to that shape and adding a step means touching everything.

## Closing

The project did what it was built for: now I know how the Threads API works, where it shines and where it bills you. The snippets in `docs/` are the parts worth keeping.

## Screenshots

Coming soon. These will land here:

- [Chat flow](./docs/screenshots/chat-flow.png)
- [Design steps](./docs/screenshots/design-steps.png)
- [Generated ring](./docs/screenshots/generated-ring.png)
- [Fullscreen result](./docs/screenshots/fullscreen-result.png)
