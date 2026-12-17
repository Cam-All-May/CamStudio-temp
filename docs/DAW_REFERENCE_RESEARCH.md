# CAM Studio — DAW reference research and merge decisions

> **Brick status update (16 December 2026, Claude):** B1 tap tempo (beta.30), count-in and metronome level (beta.32; arrangement playback only) are done. B7b MIDI file import/export is done (beta.32); selectable instrument voices are not. B8 piano-roll drag/resize shipped in beta.31 (ChatGPT, test repaired by Claude); velocity lane, multi-select and touch long-press are not. B4, B9, B10, B11 and B12 remain open.

**Status:** Research and decision record. Documentation only; no runtime change, no app version change.
**Date:** 16 December 2026 (revised after reading `ClassicBrandCo/CamStudio:main` at `219f794`)
**Baseline:** CAM Studio 0.1.0-beta.27 in production (Worker version 96). Beta.26 (persistent preview dock) and beta.27 (playable MIDI foundation) shipped after the first draft of this document; the brick plan below has been corrected for that.
**Companions:** [AMPLED_STUDIO_WORKSTATION_SPEC.md](./AMPLED_STUDIO_WORKSTATION_SPEC.md), [AI_COPRODUCER_WORKSTATION_ROADMAP.md](./AI_COPRODUCER_WORKSTATION_ROADMAP.md)
**This document does not claim that any capability described here has shipped.**

The two companion documents already map the references onto CAM Studio and define the phases. Their reference sections say the Ampled/Veena material is unverified owner-supplied text. This document replaces that gap with evidence labels, explains how browser DAWs actually work, prices the free-tier architecture, and turns the phases into small bricks.

## 1. Evidence labels

| Label | Meaning |
|---|---|
| VERIFIED | Read in vendor documentation, an official platform doc or a published standard during this research |
| REPORTED | Stated by an aggregator, review site or press item; may be stale or wrong |
| UNVERIFIED | Appears only in the owner-supplied feature breakdowns, or the source could not be read |
| INFERENCE | Engineering reasoning from verified facts |

## 2. Corrections to the brief

1. **Product name.** The brief says "Ampled Studio" at `app.ampledstudio.com`. That host could not be fetched (robots.txt unreachable), so it was not read. The owner confirmed on 16 December that the product is **Amped Studio** (`ampedstudio.com`, built by Amptrack Technologies); the "Ampled" spelling in the brief and in `AMPLED_STUDIO_WORKSTATION_SPEC.md` is a typo. Its host is `app.ampedstudio.com`, which was still not fetched by the author, so its UI claims stay UNVERIFIED snapshots.
2. **Veena's own page** is rendered by JavaScript; only the title and meta description were readable. Every Veena capability below is REPORTED by aggregators or the owner's brief, not read from the app.
3. **Conflicting facts between sources:**
   - Veena Pro price: several sources say $20/month; one says $10/month. Use neither in CAM Studio material.
   - Amped Studio free plan: one source says 5 projects, 16 tracks, MP3 export, ads; another says unlimited projects, 16 tracks, no project export. Paid plans are reported at $6.99 (Premium) and $12.99 (Premium + AI).
4. **Details in the brief with no corroboration found:** "Limiter Mini", diamond gating of individual effects, the 27,356-sample count, the "GPT-6 Luna" model selector, the daily-allowance ring colours. Treat as UNVERIFIED snapshots of one moment in each UI.

## 3. How these DAWs actually work

### 3.1 Do they run on a virtual machine?

No evidence says so, and the physics argues against it. Live audio cannot be rendered on a server and streamed back without adding network latency and jitter on every note and every recorded sample. The standard design, and the one both products appear to use, is:

```text
Browser tab (user's device)                     Cloud (the vendor)
--------------------------------                -------------------------------
UI (DOM/Canvas)                                  Accounts, project storage, sync
Web Audio graph (mixer, effects)  <------------> Sample/loop catalogue (CDN)
AudioWorklet thread (custom DSP)                 AI service (planning, generation)
WebAssembly (heavy DSP, optional)                Collaboration/presence server
MediaRecorder / getUserMedia                     Billing
Web MIDI (Chromium, Firefox desktop)
```

- VERIFIED: Chrome's engineering guidance describes AudioWorklet as the way to run custom audio code off the main thread, with WebAssembly as the usual companion for heavy DSP. A bachelor thesis prototype of a browser DAW engine uses the same stack (AudioWorklet, SharedArrayBuffer, Web Workers).
- VERIFIED (dated trade press, undated in the result): Amped Studio runs in Chromium-based browsers and did not fully work in Firefox or Safari. REPORTED: Veena targets Chrome and a latency around 300 ms; output 48 kHz / 32-bit float.
- INFERENCE: browser latency of this size is why neither product markets itself for tracking through hardware monitoring.

### 3.2 Third-party plugins (VST/AU)

- VERIFIED (vendor docs): Amped Studio's **VST Remote** is a small bridge app. The plugin runs on the user's computer; the browser tab talks to it. Audiotool's **VST Bridge** works the same way, and its manual says block size sets latency (128 is best) and that recording latency can get worse through the bridge.
- REPORTED: Veena offers a "Veena Bridge" for VST3/AU.
- REPORTED: Amped Studio also lists **WAMs** (plugins ported to run inside the browser).
- VERIFIED: **Web Audio Modules 2.0** is an open plugin standard (published 2022, ACM Web Conference) covering audio, MIDI, automation and state; a plugin is loaded by URI and runs in the browser.
- Consequence for CAM Studio: a desktop bridge is out of scope (it contradicts the browser-only, local-first, free model and would need a signed native installer). WAM is the only plugin route that fits, and only after MIDI and routing exist.

### 3.3 The AI layer

- REPORTED: Veena's CoProducer plans a song, then generates beats, bass, chords, melody and arrangement as editable MIDI or audio, layer by layer. Aggregators repeat the "three options per part" description from the brief.
- UNVERIFIED: which model or provider powers it; whether generation is rule-based, LLM-driven or a licensed generator. A press release describes a partnership with Soundverse; it is vendor PR, not technical documentation.
- REPORTED: Amped Studio sells a "Premium + AI" tier and an AI stem splitter; free users get a one-time AI demo.

### 3.4 An open-source reference: openDAW

- VERIFIED: openDAW is a browser DAW under **AGPL v3 or later**, with a separate commercial licence. Its repository describes a local-first design: browser storage for projects, an in-browser assistant ("Odie") that talks from the browser straight to an LLM provider, and a roadmap item for a WASM audio engine.
- **Licence consequence:** AGPL section 13 reaches network use. Copying openDAW code into CAM Studio (a hosted web app) would oblige CAM Studio to publish its corresponding source. Use it to study architecture only; do not import or paste its code.

## 4. What "free" costs on CAM Studio's stack

| Capability | Where it runs | Cost / limit | Label |
|---|---|---|---|
| Playback, mixing, effects, recording, MIDI editing, beat sequencing | User's browser | No server cost | INFERENCE |
| Deterministic generator ("suggest a beat") | User's browser | No server cost, works offline | INFERENCE |
| Static site delivery | Cloudflare Worker `camstudio` | Worker free tier: 100,000 requests/day and 10 ms CPU per request | VERIFIED (pricing page) |
| Optional LLM planner | Cloudflare Workers AI | 10,000 Neurons/day free, reset 00:00 UTC; how many requests that buys depends on the model and is unmeasured; a July 2026 changelog says some models now need Workers Paid, so list models at build time | VERIFIED |
| Auth and manual cloud snapshots | Supabase (existing) | Existing plan limits; unchanged | VERIFIED (repo docs) |

Architecture consequences:

- The current Worker serves static assets only (`SYSTEM_MAP.md` §7). An AI endpoint needs a Worker script and `assets.run_worker_first` for an `/api/*` path.
- VERIFIED: custom headers in `_headers` apply to static assets only, not to responses generated by Worker code. The API route must set its own security headers (CSP, nosniff, CORS locked to the app origin).
- API keys never ship in the client bundle. Per-user rate limiting uses the existing Supabase identity; anonymous use of the AI route is not allowed.
- **Recommendation:** CoProducer v0 is the deterministic local generator, with no model at all. The LLM planner is an optional later brick that only turns a typed request ("dark drill, 140 BPM, F minor") into validated parameters for the same local generator. The model never writes project data directly.

## 5. Feature decisions

Decision key: **KEEP** (already in CAM Studio), **ADAPT** (take the pattern, fit it to CAM Studio's design), **BUILD** (new work, order in section 8), **SKIP** (do not build, reason given).

| Capability | Amped Studio | Veena | CAM Studio today | Decision |
|---|---|---|---|---|
| Five work zones (transport, tracks, timeline, inspector/FX, library) | Yes (brief) | Similar (brief) | Mostly present; see Ampled spec §3 | ADAPT, per existing spec |
| Track header: volume, pan, M/S/arm, meter | Yes | Yes | Implemented (`TrackHeader`, `ChannelStrip`) | KEEP; align compact header with Mixer |
| Right-click clip menu | Yes (brief) | Not described | A menu path exists; exact actions not audited | Audit first, then extend |
| Bottom dock switching track FX / master | Yes (brief) | Not described | Inspector has clip and track modes; no master mode | ADAPT after master graph exists |
| Sound library with BPM/key, categories, mini-player | Yes | Large catalogue (brief) | Project Library plus `AudioPreview`; beta.26 adds dock | In progress (beta.26); no bundled catalogue until licensing is defined |
| Piano roll / note editor | Yes (vendor blog: free) | Yes (REPORTED) | Beta.27: 16-beat piano roll with numeric note editing; no drag/resize yet | KEEP; BUILD drag/resize/velocity lane (B8) |
| Beat maker (16-step) | Yes (REPORTED) | Yes | None; MIDI model exists since beta.27 | BUILD as an editor over MIDI (B9) |
| AI producer with alternatives | AI tier (REPORTED) | Core feature | None; MIDI target exists since beta.27 | BUILD local-first, section 6 |
| Tap tempo, count-in | — | Yes (brief) | Count-in not implemented (`RELEASE_GAPS`) | BUILD early; small and self-contained |
| Audio recording dialog with mic calibration | — | Yes (brief) | Record workspace; no measured calibration | ADAPT honestly: report real latency, no fake offset |
| MIDI recording / hardware input | — | Yes | None (listed as remaining in beta.27) | BUILD; Web MIDI is not available everywhere (section 7) |
| Audio to MIDI | Yes (brief) | — | None; YIN pitch tracker exists from beta.8 vocal tune | BUILD later; reuse the pitch tracker |
| Stem separation | AI splitter (REPORTED) | 4-stem (REPORTED) | None | SKIP for now: model size, licence and CPU cost on low-spec devices |
| Export WAV | Premium (REPORTED) | Yes | Stereo PCM WAV (kept) | KEEP |
| Export MIDI, stems | — | Yes | None; Standard MIDI File I/O is listed as remaining | BUILD MIDI file export (B7b); stems after offline-render parity |
| Export MP3, MP4 video | MP3 on free (REPORTED) | Yes (brief) | None | SKIP until an encoder with a clear licence is chosen |
| Real-time collaboration | Yes | Yes | None | Later (P3); needs RLS, revision protocol, conflict rules |
| Third-party VST via bridge | Yes | Yes (REPORTED) | Not applicable | SKIP; WAM later if ever |
| Phone-first layout | PWA | Pocket Studio | Mobile-first shell shipped | KEEP; already a strength |
| Per-effect premium gates, upgrade pills | Yes | Pro tier | Free | SKIP; CAM Studio is free and has no entitlement model |

## 6. CoProducer for CAM Studio (summary of the roadmap, with the cost decision)

Keep the roadmap's pipeline: read, plan, generate, validate, preview, approve, commit, report. This document adds one decision: **the generator is local and deterministic at first.**

- The beta.27 MIDI clip/note contract (beat-relative, strictly validated, immutable edit operations) is the commit target for generated parts; the generator must emit that contract and nothing else.
- The owner's composer engine (router, shared core, genre engines for trap/drill, afro, soul-pop and boom-bap, phrase-based bass) already produces structured notes, drums and arrangement. Porting it to TypeScript and mapping its output to the project's MIDI schema gives a free, offline, no-model "suggest three options" feature.
- Candidates are previewed through the shared playback owner and are not saved until chosen.
- Commit is one atomic undoable command with provenance `generated:local-composer`.
- Original material only. Learn structure, layering, velocity and groove; do not reproduce any real song's arrangement or melody.
- The optional LLM planner (section 4) may fill the request fields; it cannot call storage, network or arbitrary commands, and unknown commands fail closed.

## 7. Constraints and risks

**Web MIDI support (VERIFIED, caniuse):** Chrome 43+, Edge 79+, Opera and Firefox 108+ on desktop support it. Chrome for Android and Android WebView-based browsers support it. Safari and every iOS browser do not. Firefox for Android is reported unsupported. Therefore MIDI hardware input must be optional; mouse and touch note entry must always work, and the UI must say plainly when Web MIDI is unavailable.

**Cross-origin isolation (VERIFIED):** `SharedArrayBuffer` needs `Cross-Origin-Opener-Policy: same-origin` and `Cross-Origin-Embedder-Policy: require-corp`. A `_headers` file can set these for static assets. Cost: with `require-corp`, cross-origin resources (Supabase storage URLs, fonts, images) must be CORS-eligible or send CORP, and the offline service worker must not break. INFERENCE: not needed for the next bricks; AudioWorklet plus message passing is enough. Defer until measured need.

**Low-spec targets:** the owner's laptop (HP i5, 8 GB) and mid-range Android phones in Uganda are the real test devices. Any new DSP or generator needs a measured CPU budget before it is on by default. No heavy WASM default.

**Licensing and branding:**
- Do not use Amped, Ampled or Veena names, icons, pack art or colour palettes. Adopt interaction patterns only.
- No bundled samples or instruments without a recorded licence and attribution.
- Do not copy openDAW code (section 3.4).

**Security for any AI route:** typed command allowlist, `zod` schema validation (already a dependency), size limits, per-user rate limit, origin-locked CORS, redacted logs, no automatic upload of audio or project data, no service-role secrets in client code.

**Honesty rules carried over from AGENTS.md:** no fake LUFS or true-peak meters, no fake buffer-size slider, no desktop VST-folder field, no processor labelled mastered or analog unless the DSP warrants it.

## 8. Brick plan

Each brick is one coherent change (code, tests, version, lockfile, changelog, ledger, system map) promoted once through ClassicBrandCo source CI, per `AGENTS.md`. Runtime bricks need a new SemVer prerelease. File lists are starting points to confirm by reading the source; they are not audited here.

| Brick | Scope | Depends on | Runtime? | Exit evidence |
|---|---|---|---|---|
| B0 | This document, changelog/ledger/README links | none | No (docs) | Source CI green, mirror SHA match |
| B1 | Tap tempo popover, count-in (Off/1/2 bars), metronome level | none; touches engine pump, coordinate with beta.26 | Yes | Unit tests for count-in timing; no second clock |
| B2 | Clip context-menu audit (read-only report), then missing safe actions | none | Audit: No | Audit lists real menu actions vs spec |
| B3 | Settings audio diagnostics: sample rate, base/output latency where exposed, recorder MIME | none | Yes | Values read from the running context, not constants |
| B4 | FX browser by category, insert into selected track, unavailable labels | none | Yes | Insert/reorder/bypass tests; offline parity unchanged |
| B5 | Library: category/key/BPM filters from known metadata | beta.26 merged | Yes | Unknown metadata shown as unknown |
| B6 | MIDI schema ADR | none | No (docs) | SUPERSEDED: schema shipped in beta.27 without a separate ADR. Optional: write a retroactive ADR (PPQ choice, beat-relative timing, CAMX round trip) so SMF import/export and the generator share one documented contract |
| B7 | MIDI model and shared-engine scheduler | B6 | Yes | DONE in beta.27 (runs #127-#135, 61 unit and 34 Playwright tests); NOT RUN: hardware, listening |
| B7b | Standard MIDI File import/export, selectable instrument voices | B7 | Yes | SMF round trip; malformed file rejection; size bounds |
| B8 | Piano roll completion: drag/resize, velocity lane, multi-select, touch | B7 | Yes | Beta.27 has basic roll with numeric editing; keyboard, touch and 44 px targets in Playwright |
| B9 | 16-step drum maker over MIDI | B7 | Yes | Produces ordinary MIDI clips |
| B10 | Local generator (port of composer engine), three candidates, commit/undo | B7, B8 | Yes | Candidates not saved until chosen; one undo step |
| B11 | Optional Worker AI planner with strict schema | B10 | Yes | Fails closed; rate-limited; no keys in bundle |
| B12 | Master graph ownership, real limiter, real LUFS/true-peak meter | none, but large | Yes | Offline/real-time parity, overshoot tests |
| Later | Buses/sends, automation, collaboration, WAM plugins, extra export formats | B7+ | Yes | Separate ADRs |

Ordering advice (revised): B1, B3, B4 are small and visible and independent of MIDI. Next MIDI work is B8 and B7b, then B9, then B10. The schema is already shipped, so any change to it now needs a versioned migration and CAMX round-trip tests (`AGENTS.md`). Beta.27 playback uses oscillator voices, so audible quality of generated parts depends on B7b's selectable instruments.

## 9. What was not done

- No code was written or executed, and no CI ran. Source CI will run on promotion.
- Neither app was opened. Everything about their interfaces comes from the owner's text; everything about their technology comes from the sources below.
- Physical Android/iOS, real Windows scaling, real audio hardware, MIDI hardware and human listening remain NOT RUN for CAM Studio itself.
- One documentation inconsistency was seen: the roadmap's section 3 named beta.24 as the baseline while its header said beta.25. Corrected in the same docs commit, together with the roadmap's status line (now beta.27).

## 10. Open questions for the owner

1. (Answered 16 December: it is Amped Studio.)
2. First brick: B1 (tap tempo and count-in), B4 (FX browser), B8 (piano-roll drag/resize) or B7b (MIDI file I/O and instruments)?
3. Should the composer engine be ported for the free local CoProducer (B10), or should B11's LLM planner come first?

## 11. Sources

- Amped Studio: SOS "Amped Studio gains VST3 support" (soundonsound.com); Amped Studio VST Remote and blog pages (my.ampedstudio.com/vstremote, ampedstudio.com/blog); Bedroom Producers Blog 2017 launch article; KVR product listing; aggregator pricing pages (toolradar.com, geekchamp.com, listicler.com), which conflict on free-plan limits.
- Veena: aimusicpreneur.com, toolify.ai, futuretools.io, slashdot.org, alternativeto.net (aggregators); Soundverse/Veena press release (einpresswire.com); daw.veena.studio (page not readable without JavaScript).
- Browser audio: developer.chrome.com "Audio worklet design pattern"; HAW Hamburg thesis on a browser DAW engine; Web Audio Modules 2.0 paper (ACM WWW '22) and `@webaudiomodules/api`.
- Plugin bridges: Audiotool VST Bridge manual (audiotool.com/help).
- Web MIDI: caniuse.com/webmidi and related pages.
- Cloudflare: Workers AI pricing (developers.cloudflare.com/workers-ai/platform/pricing), Workers pricing page, Workers static assets headers documentation, 28 July 2026 changelog on models requiring Workers Paid.
- openDAW: github.com/andremichelle/openDAW (licence section) and BPB review, 22 August 2026.
- Cross-origin isolation: web-a2e wiki "Worker Architecture" and R. Dannenberg's WebAudio/WASM notes.
- Repository facts: `AGENTS.md`, `README.md`, `SYSTEM_MAP.md`, `docs/RELEASE_GAPS.md`, `docs/CHANGELOG.md`, `docs/BUILD_LEDGER.md`, the two companion docs. First read on `Classic4440/CamStudio` main (`ddd4a186`, beta.25/26); revised against `ClassicBrandCo/CamStudio` main (`219f794`, beta.27).
