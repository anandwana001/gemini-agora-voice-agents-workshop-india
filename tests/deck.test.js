import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const html = readFileSync(new URL("../public/index.html", import.meta.url), "utf8");
const slideIds = [...html.matchAll(/<section class="slide[^"]*" data-slide-id="([^"]+)"/g)].map((m) => m[1]);

describe("DevFest Jodhpur deck", () => {
  it("goes from hearing the agent to running, teaching and changing it", () => {
    expect(slideIds).toEqual([
      "welcome", "run-of-show", "live-demo", "mllm-pipeline",
      "room-setup", "install-cli", "init-recipe", "clone-repo", "run-recipe",
      "set-language", "teach-marwadi", "test-your-agent",
      "make-it-yours", "android-at-home", "close"
    ]);
  });

  it("fits in 45 minutes with cues in order", () => {
    const cues = [...html.matchAll(/data-slide-id="[^"]+"[^>]*data-cue="0:(\d\d)"/g)].map((m) => Number(m[1]));
    expect(cues).toHaveLength(slideIds.length);
    expect(cues).toEqual([...cues].sort((a, b) => a - b));
    expect(cues.at(-1)).toBeLessThan(45);
  });

  it("lists the four parts in the plan", () => {
    const steps = [...html.matchAll(/<li class="agenda-item[^"]*">.*?<strong>(.*?)<\/strong>/g)].map((m) => m[1]);
    expect(steps).toEqual(["Hear it", "Run it", "Teach it Marwadi", "Make it yours"]);
  });

  it("leaves nothing from the three-stage pipeline or the 90-minute site", () => {
    expect(html).not.toMatch(/Hydrogen|GeminiSTT|GeminiTTS|NEXT_GOOGLE_API_KEY|bit\.ly/);
  });

  it("builds every setup command for the starter app", () => {
    const code = html.slice(html.indexOf("      var APP_DIR ="), html.indexOf("      var DEFAULTS ="));
    const step = html.slice(html.indexOf("      function commandFor(step)"), html.indexOf("      function renderCommand"));
    const out = new Function(code + step + "\nreturn { INIT_COMMAND, CLONE_COMMAND, TERMINAL_ENVIRONMENTS, commandFor };")();
    expect(out.INIT_COMMAND).toBe("agora init marwadi-agent --recipe agora-gemini-mllm-nextjs");
    expect(out.CLONE_COMMAND.split("\n")).toEqual([
      "git clone https://github.com/AgoraIO-Community/agora-gemini-mllm-nextjs.git marwadi-agent",
      "cd marwadi-agent", "cp .env.local.example .env.local"
    ]);
    expect(out.TERMINAL_ENVIRONMENTS.mac.install).toContain("install.sh");
    expect(out.TERMINAL_ENVIRONMENTS.pc.install).toContain("install.ps1");
    expect(["enter", "key", "install", "run"].map(out.commandFor)).toEqual([
      "cd marwadi-agent", "# open .env.local and set\nGOOGLE_API_KEY=your_google_api_key", "pnpm install", "pnpm dev"
    ]);
  });

  it("gives every copy button something to copy", () => {
    const ids = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
    const targets = [...html.matchAll(/data-copy-target="([^"]+)"/g)].map((m) => m[1]);
    expect(targets.length).toBeGreaterThan(8);
    expect(targets.filter((id) => !ids.has(id))).toEqual([]);
  });

  it("offers only jobs that the persona file defines", () => {
    const persona = html.slice(html.indexOf('<pre id="personaFile">'), html.indexOf("</pre>", html.indexOf('<pre id="personaFile">')));
    for (const [, job] of html.matchAll(/const JOB = JOBS\.(\w+);/g)) expect(persona).toContain(`  ${job}: \``);
  });

  it("shows the same persona file that the finished agent uses", () => {
    const start = html.indexOf('<pre id="personaFile">') + '<pre id="personaFile">'.length;
    const shown = html.slice(start, html.indexOf("</pre>", start)).replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
    const file = readFileSync(new URL("../marwadi-agent/lib/agent-persona.ts", import.meta.url), "utf8");
    expect(shown.trim()).toBe(file.trim());
  });

  it("shows the native loop with SD-RTN underneath and timed in/out paths", () => {
    expect(html).toContain('data-slide-id="mllm-pipeline"');
    expect(html).toContain('class="native-loop"');
    expect(html).toContain('class="loop-band"');
    expect(html).toContain('class="loop-lane"');
    expect(html).toContain('class="loop-seg h"');
    expect((html.match(/class="loop-dot (in|out)"/g) || []).length).toBe(6);
    expect(html).toContain("AUDIO → AUDIO");
    expect(html).toContain("animation: loop-out-left var(--loop-cycle)");
  });

  it("shares architecture and track with the audience but never a credential", () => {
    const sharedKeys = html.slice(html.indexOf("var SHARED_CONFIG_KEYS"), html.indexOf("var SHARED_CONFIG_ENUMS"));
    expect(sharedKeys).toContain('"architecture"');
    expect(sharedKeys).toContain('"track"');
    expect(sharedKeys).not.toMatch(/apiKey|googleKey|secret|certificate|password/i);
    expect(html).not.toContain("PHONE_CLAIM");
    expect(html).not.toContain("sipClaimDialog");
  });

  it("only touches DOM ids that exist in the markup", () => {
    const script = html.slice(html.indexOf("<script>"), html.indexOf("</script>"));
    const referenced = new Set([...script.matchAll(/getElementById\("([^"]+)"\)/g)].map((m) => m[1]));
    const defined = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
    for (const scope of ["quickstart"]) { referenced.add(`${scope}Command`); referenced.add(`${scope}CommandLabel`); }
    expect([...referenced].filter((id) => !defined.has(id))).toEqual([]);
  });

  describe("syntax highlighting", () => {
    // Evaluate the tokenizer straight out of the page so the test covers the shipped code.
    const start = html.indexOf("      var CODE_LANGUAGES = {");
    const end = html.indexOf("      function renderAgentCode(");
    const tokenize = new Function(html.slice(start, end) + "\nreturn tokenizeCodeLine;")();
    const types = (line, language) => tokenize(line, language).filter((t) => t.type).map((t) => `${t.type}:${t.text}`);

    it("defines a colour for every token class the tokenizer emits", () => {
      for (const cls of ["comment", "string", "number", "keyword", "type", "fn", "key", "punct"]) {
        expect(html).toMatch(new RegExp(`\\.code-${cls} \\{ color: #[0-9a-fA-F]{6}`));
      }
    });

    it("tokenizes TypeScript: keywords, types, calls, object keys, strings", () => {
      expect(types("const agent = new Agent({", "typescript")).toEqual([
        "keyword:const", "punct:=", "keyword:new", "type:Agent", "punct:({"
      ]);
      expect(types("  apiKey: googleApiKey, model: 'gemini-4-hydrogen', // note", "typescript")).toEqual([
        "key:apiKey", "punct::", "punct:,", "key:model", "punct::", "string:'gemini-4-hydrogen'", "punct:,", "comment:// note"
      ]);
      expect(types("advancedFeatures: { enable_rtm: true },", "typescript")).toContain("number:true");
      expect(types("const agentId = await session.start();", "typescript")).toContain("fn:start");
    });

    it("tokenizes Python: kwargs as keys, literals, hash comments, no // comments", () => {
      expect(types('llm = Gemini(api_key=key, model="gemini-4-hydrogen")  # llm', "python")).toEqual([
        "key:llm", "punct:=", "type:Gemini", "punct:(", "key:api_key", "punct:=", "punct:,", "key:model", "punct:=",
        'string:"gemini-4-hydrogen"', "punct:)", "comment:# llm"
      ]);
      expect(types("from agora_agent.agentkit import Agent as AgoraAgent", "python")).toEqual([
        "keyword:from", "punct:.", "keyword:import", "type:Agent", "keyword:as", "type:AgoraAgent"
      ]);
      expect(types("x = a // b", "python")).not.toContainEqual(expect.stringMatching(/^comment:/));
      expect(types("transcribe_agent=True,", "python")).toContain("number:True");
    });

    it("tokenizes Go: struct fields as keys, := is not a key, constructors as types, nil literal", () => {
      expect(types("agent := agentkit.NewAgent(", "go")).toEqual([
        "punct::=", "punct:.", "type:NewAgent", "punct:("
      ]);
      expect(types('    APIKey: s.googleAPIKey, Model: "gemini-4-hydrogen",', "go")).toEqual([
        "key:APIKey", "punct::", "punct:.", "punct:,", "key:Model", "punct::", 'string:"gemini-4-hydrogen"', "punct:,"
      ]);
      expect(types("TranscribeAgent: boolPtr(true),", "go")).toEqual([
        "key:TranscribeAgent", "punct::", "fn:boolPtr", "punct:(", "number:true", "punct:),"
      ]);
      expect(types("if err != nil {", "go")).toContain("number:nil");
    });

    it("keeps every character of the code edits", () => {
      const block = html.slice(html.indexOf("var CODE_EDITS = {"), html.indexOf("var TERMINAL_ENVIRONMENTS"));
      const snippets = [...block.matchAll(/code: ("(?:[^"\\]|\\.)*")/g)].map((m) => JSON.parse(m[1]));
      expect(snippets).toHaveLength(2);
      for (const line of snippets.join("\n").split("\n")) {
        expect(tokenize(line, "typescript").map((t) => t.text).join("")).toBe(line);
      }
    });
  });
});
