# Marwadi voice agent

A voice agent called Dhapu that talks to you in Marwadi, in your browser. It uses Gemini Live 1 for listening, thinking and speaking, and Agora for the live audio.

This is the finished version from the [DevFest Jodhpur workshop](../README.md). It starts from Agora’s [agora-gemini-mllm-nextjs](https://github.com/AgoraIO-Community/agora-gemini-mllm-nextjs) app, with three changes:

| File | Change |
| --- | --- |
| `lib/gemini-live-models.ts` | The default model is Gemini Live 1, because Duplex 1 is English only |
| `app/api/invite-agent/route.ts` | The language is Hindi (`languageCodes: ['hi']`) |
| `lib/agent-persona.ts` | The personality, Marwadi word list, greeting and three jobs |

Marwadi is not on Gemini’s list of supported languages, so the agent can slip into Hindi. Add the right word to the list in `lib/agent-persona.ts` when it does.

## Run it

You need Node.js 22+, [pnpm](https://pnpm.io/), an [Agora project](https://console.agora.io/) with Conversational AI and Signaling (RTM) turned on, and a [Google API key](https://aistudio.google.com/apikey).

```bash
cp .env.local.example .env.local
pnpm install
pnpm dev
```

Fill in these values in `.env.local` before you run `pnpm dev`:

| Variable | Description |
| --- | --- |
| `NEXT_PUBLIC_AGORA_APP_ID` | Agora App ID |
| `NEXT_AGORA_APP_CERTIFICATE` | Agora App Certificate (server only) |
| `GOOGLE_API_KEY` | Google API key (server only) |

## Give it a different job

In `lib/agent-persona.ts`, change `JOBS.shop` to `JOBS.fort` or `JOBS.wedding`, or write your own.

## How it works

- The browser joins an Agora RTC channel and gets its token from `/api/generate-agora-token`.
- `/api/invite-agent` starts an agent for the selected model (Gemini Live 1 by default) in that channel through the `agora-agents` SDK. The agent greets you first.
- Transcripts, connection status and errors arrive over Agora RTM.
- `/api/stop-conversation` stops the agent.

The prompt, greeting and model settings are in `lib/agent-persona.ts` and `app/api/invite-agent/route.ts`.

## Models

The pre-call screen has a model dropdown with five choices:

| Model | Model ID | SDK class | Thinking level | Notes |
|---|---|---|---|---|
| Gemini Live Duplex 1 | `models/gemini-live-duplex-1` | `GeminiLiveDuplex` | Optional | Full-duplex. English (en-US) only, server VAD only, no conversation history or text input, prebuilt voices only. |
| **Gemini Live 1** (default) | `models/gemini-live-1` | `GeminiLive` | Optional | Set to Hindi. Use this for Marwadi. |
| Gemini 4 Live | `gemini-4-live` | `GeminiLive` | Optional | |
| Gemini 3.8 Live | `models/gemini-3.8-live` | `GeminiLive` | Not supported | A thinking level returns 400. |
| Gemini 3.8 Extended Thinking | `models/gemini-3.8-live-extended-thinking` | `GeminiLive` | Optional | |

Gemini Live Duplex 1 and Gemini Live 1 need `agora-agents` 2.20.0 or later. The SDK also supports `gemini-4-live-translate` for speech translation; this demo is conversational and does not offer it.

The dropdown sends the choice in the `model` field of `/api/invite-agent`, and the call screen shows which model is running. The route reads the Gemini Live 1 and Live Duplex 1 IDs from the SDK constants (`GeminiLiveModels.Live1`, `GeminiLiveDuplexModels.LiveDuplex1`). Gemini Live Duplex 1 uses the SDK's separate `GeminiLiveDuplex` vendor (`gemini_duplex`) and the recipe sends none of the unsupported settings. The default is `DEFAULT_MODEL` in `lib/gemini-live-models.ts`.

A thinking level slider (Default, Low, Medium or High) shows for Gemini Live Duplex 1, Gemini Live 1, Gemini 4 Live and Gemini 3.8 Extended Thinking. It is hidden for Gemini 3.8 Live, which has no thinking level, and switching to it clears any level. When no level is set, `thinking_level` is omitted and the model default applies.

## Verify

```bash
pnpm run lint
pnpm run typecheck
pnpm run verify:api
pnpm run build
```

`pnpm run verify` runs these plus `pnpm run doctor`, which needs `.env.local`. `verify:api` mocks the session start and never calls Agora or Google.

With real credentials, `node --import tsx scripts/live-gemini-smoke.ts` starts a live agent, confirms it is running and stops it. This incurs usage.

## License

[MIT](./LICENSE), from the original Agora app.
