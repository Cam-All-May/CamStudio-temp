# AI integration architecture (CoProducer)

**Written by:** Claude (`claude-sonnet-5-5`, Claude Code session) for the owner, 19 December 2026. Status: the registry, the provider interface and the offline provider are DONE (beta.35). Any model provider is PLANNED.

## Principles
1. **Local-first.** The default provider runs in the browser and sends nothing anywhere.
2. **Propose, never act.** A provider returns `Proposal { commandId, confidence, reason }`. The app, not the provider, decides what runs.
3. **One action surface.** Everything a person or an assistant can do is a command in `src/lib/commands/registry.ts`. If it is not a command, an assistant cannot do it.
4. **Human confirmation for risk.** Commands flagged `destructive` (delete) need a second click. `describeForAgents()` also marks new session and import as needing confirmation.
5. **Never trust model output.** `validateProposals` drops any id that is not in the registry and clamps confidence and reason length.
6. **No silent uploads.** A remote provider must be off by default, must show what will be sent, and must never include audio or project files without an explicit per-action choice. This matches the repo invariant "no automatic uploads".

## Parts
- `src/lib/commands/registry.ts`: command list, ranking search (deterministic), agent catalogue.
- `src/lib/commands/run.ts`: executes a command (app action, toggle panel, apply layout, full screen).
- `src/lib/assistant/provider.ts`: `AssistantProvider` interface, `localCommandProvider`, `validateProposals`.
- `src/components/dock/panels.tsx`: the CoProducer panel (input, suggestions, confirm step, status line).

## Adding a provider later (PLANNED)
Implement `AssistantProvider.propose(input)` and return only registry ids. Send the model the catalogue from `describeForAgents()` (titles and ids, no user data) and the user's sentence. Parameters (for example "set BPM to 90") need typed command arguments with schema validation; that is a registry change planned for phase 6 and is not built. Add a visible indicator when a provider is not local, a settings switch that is off by default, a log of what was sent, and one undo step per AI action.

## Not built, not claimed
No language model is connected. The panel matches words against command names and keywords; it cannot understand free-form requests such as "make the vocal brighter". Nothing in this beta analyses audio with AI.
