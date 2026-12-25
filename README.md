# Build a voice agent that speaks Marwadi

A 45-minute hands-on workshop for DevFest Jodhpur 2026, by [Akshay Nandwana](https://github.com/anandwana001). You run a voice agent on your laptop with Gemini Live and Agora, then teach it Marwadi.

| Folder | What it is |
| --- | --- |
| This folder | The workshop slides, as a website the host and attendees share |
| [`marwadi-agent/`](marwadi-agent/) | The finished voice agent |

## Build the agent

You need Node.js 22+, pnpm, a free [Agora account](https://console.agora.io) and your own [Google API key](https://aistudio.google.com/apikey).

**With the Agora CLI** (0.2.9 or newer):

```bash
agora login
agora init marwadi-agent --recipe agora-gemini-mllm-nextjs
```

**Without the CLI**, clone the starter app and add your Agora App ID and App Certificate to `.env.local`:

```bash
git clone https://github.com/AgoraIO-Community/agora-gemini-mllm-nextjs.git marwadi-agent
cd marwadi-agent
cp .env.local.example .env.local
```

Then, in the `marwadi-agent` folder, set `GOOGLE_API_KEY` in `.env.local` and run:

```bash
pnpm install
pnpm dev
```

Follow the slides to switch it to Marwadi, or compare your code with the finished [`marwadi-agent/`](marwadi-agent/).

**Android, to try at home:** [recipe-client-android-quickstart](https://github.com/AgoraIO-Conversational-AI/recipe-client-android-quickstart). It starts in English and does not use Gemini, so adding Gemini and Marwadi is your homework.

## Run the slides

```bash
pnpm install
agora project env write .env.local --project <your-project> --template standard
pnpm dev
```

- Host: `localhost:3000/host`
- Attendees: `localhost:3000`

Attendees’ slides follow the host. Both sides use today’s date as the session name. To rehearse separately, add the same `?channel=rehearsal` to both addresses.

The host password has a public default in `src/rtm-token.js`. Set `WORKSHOP_HOST_KEY` before you put the slides online.

See [HOST-GUIDE.md](HOST-GUIDE.md) for the timing, setup and fixes.

## Change the slides

- Slides and speaker notes: `public/index.html`
- Setup commands and code excerpts: `STARTER` and `CODE_EDITS` in the same file
- Styles: `public/workshop-design.css`
- Join link and QR code: `workshop-join.json`

Run `pnpm verify` before you publish changes.

## Deploy the slides

Deploy this folder as a Next.js app and set `NEXT_PUBLIC_AGORA_APP_ID`, `NEXT_AGORA_APP_CERTIFICATE` and `WORKSHOP_HOST_KEY`. The QR code points to the deployed address unless you set one in `workshop-join.json`.

Do not set a Google key here. The slides do not need one, and it would switch on `/demo`, an English demo left over from the original site that anyone could use on your key.

## Credits

The slides are adapted from Agora’s [gemini-agora-voice-agents-workshop](https://github.com/AgoraIO-Community/gemini-agora-voice-agents-workshop). The agent is adapted from [agora-gemini-mllm-nextjs](https://github.com/AgoraIO-Community/agora-gemini-mllm-nextjs) (MIT).
