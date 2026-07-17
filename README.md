# Kosh

Kosh is a jewelry e-commerce I built end to end: a storefront plus a custom admin panel, currently being relaunched. This showcase documents one piece in depth, the AI jewelry designer, because that's the part with code worth sharing. Someone describes a ring, bracelet, or earrings, and DALL-E 3 draws it. The store and admin code live in private repos.

## The bigger project

Beyond the AI designer, Kosh is a full store. A custom admin panel handles products, categories, prices, per-category sizing, orders, and editable collection covers. Product images upload to AWS S3 through a dedicated endpoint. The checkout runs on MercadoPago and PSE in Colombian pesos, with document type, shipping address, and order records. Built with Next.js, MongoDB, Mongoose and NextAuth, deployed on Vercel. That code is private, but it's the production side of the same project, now being relaunched with the client loading the catalog.

## Why the AI designer exists

Kosh started as a real site for a friend's jewelry business: store, catalog, custom designs. The launch stalled for the most boring reason possible, the client never took photos of the products, so the storefront sat waiting. It's back on now.

I built the AI designer during that gap, because I wanted to know how the OpenAI Threads API actually worked. How you keep context between messages without resending everything. How you build something that feels like a conversation instead of a form with extra steps.

The domain helped. Jewelry has enough technical vocabulary (setting, carats, pavé, band width, stone cut) that the conversation isn't trivial. If the assistant can hold all of that across a session and produce a coherent image at the end, the experiment worked.

## What it does

- Guided conversation with an assistant (we called it SONA): gold type, stone, cut, inspiration
- Image generation with DALL-E 3 based on the accumulated context
- Thread management to keep context between turns
- The finished design goes to WhatsApp for a quote, image included

## How it works

Next.js 13 frontend, OpenAI Threads API for the conversation, DALL-E 3 for the images. The honest version: during the prototype phase the OpenAI calls ran straight from the browser. There's an Express server file in the repo that was supposed to be the backend and never got wired in. It just sits there. The user talks to an assistant (we called it SONA) through guided steps: gold type, stone, cut, inspiration. The accumulated thread becomes the prompt.

```mermaid
flowchart LR
    A[User] --> B[Guided steps:<br>gold, stone, cut, inspiration]
    B --> C[Assistant thread<br>OpenAI Threads API]
    C -->|more steps left| B
    C -->|design complete| D[DALL-E 3<br>draws the ring]
    D --> E[WhatsApp<br>quote with image]
```

Three things that defined the project:

### 1. Waiting for the assistant

Runs on the Threads API are asynchronous. You create a run, and then it's your problem to find out when it finished. There are no callbacks. So: polling. Ask for the run status, sleep 2 seconds, ask again, give up after enough attempts so a stuck run doesn't hang the UI forever. It works. It's also the part of the codebase I like the least, more on that below.

The polling loop and thread setup are in [docs/snippets/thread-setup.js](./docs/snippets/thread-setup.js).

### 2. Keeping context without drowning in it

The whole point of threads is that OpenAI stores the conversation for you. You create one thread per design session, keep the id, and append messages to it. The assistant remembers that the user said "white gold" four turns ago without you resending anything. The catch: the thread only grows. Every run rereads everything, and tokens are money. The helper that manages the thread lifecycle is in [docs/snippets/context-helper.js](./docs/snippets/context-helper.js).

### 3. From conversation to image

The flow is guided on purpose. Free chat sounds nice until a user types something sideways in step two and the whole design derails. So the user picks from options (gold type, stone, cut) and only writes freely at the inspiration step. The assistant can't get lost because the user can't get lost.

When the design has enough detail, the assistant's own summary of the conversation becomes the DALL-E prompt. The model that understood "art deco but subtle" writes a better prompt than any template I could build by hand. The generation call is in [docs/snippets/image-generation.js](./docs/snippets/image-generation.js).

One conversation, one image. That was the design, not a missing feature: the assistant gathers the data, generates the ring the client described, and the result goes straight to WhatsApp for a quote. It looks a bit dated now, today I'd build it with fewer moving parts, but at the time the Assistants API was the newest thing OpenAI had and this was the way to use it.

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
