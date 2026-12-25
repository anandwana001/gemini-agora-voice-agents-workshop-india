# Host guide: DevFest Jodhpur, 45 minutes

## Plan

| Minutes | Part | Everyone should have |
| --- | --- | --- |
| 0–2 | Welcome and plan | The slides open on their laptop |
| 2–10 | Hear the finished agent, see how it works | An idea of what they are building |
| 10–24 | Install the CLI, create the app, run it | An English hello from their own laptop |
| 24–35 | Change two lines, add the Marwadi persona | “खम्मा घणी सा!” |
| 35–42 | Shop, fort guide or wedding helper | An agent with a job |
| 42–45 | Android repo and close | The QR code scanned |

If you run late, shorten “make it yours”. Do not skip the English hello: it proves the keys work.

## Before the day

1. Run `agora upgrade` and `agora login`. The `--recipe` option needs CLI 0.2.9 or newer.
2. Add the Agora keys to this folder, or the host login fails with “Agora environment is not configured”:
   `agora project env write .env.local --project <your-project> --template standard`
3. In `marwadi-agent`, create `.env.local` with the Agora keys and `GOOGLE_API_KEY`.
4. Talk to the agent. Ask a native speaker to check the greeting, the word list and the three lines on the “Hear it first” slide. If you change `marwadi-agent/lib/agent-persona.ts`, copy the new text into the `personaFile` block in `public/index.html`. A test checks that the two match.
5. Record one good conversation as a backup.
6. If you put the slides online, set `joinUrl` and `qrUrl` in `workshop-join.json`, rebuild, and scan the QR code from the projector. Set `WORKSHOP_HOST_KEY` too, because the default password is public. While both are blank, the QR code points at the address you opened the slides from.

## On the day

Run the slides and the finished agent in two terminals:

```sh
pnpm dev                                      # slides, localhost:3000
cd marwadi-agent && pnpm dev --port 3001      # finished agent, localhost:3001
```

Open `/host` for your view. Attendees use the main address. Keys: **H** settings and venue Wi-Fi, **N** notes, **T** timings, **O** Mac/Linux/Windows commands, **F** full screen. Notes are also at `/host-notes` for your phone.

## When something breaks

- **CLI will not install:** use step 2B, clone the app.
- **No Node 22:** pair them with a neighbour.
- **No voice:** check the three values in `.env.local`, then restart `pnpm dev`.
- **Still English:** choose Gemini Live 1 on the start screen and start a new call.
- **Key limit reached:** use a neighbour’s laptop. Do not share one key with the room.
- **Echo or self-interruption:** use headphones.
