import { getCommand, searchCommands } from '@/lib/commands/registry';

/**
 * Assistant boundary. A provider only PROPOSES command ids; the app decides whether to run them.
 * The default provider is local and deterministic (no network, no uploads). A future LLM provider
 * must implement the same interface, must only return ids that exist in the registry, and its
 * proposals for destructive commands always go through human confirmation.
 */
export interface Proposal { commandId: string; confidence: number; reason: string }
export interface AssistantProvider { id: string; label: string; local: boolean; propose(input: string): Promise<Proposal[]> }

export const localCommandProvider: AssistantProvider = {
  id: 'local-command-match',
  label: 'Local command matcher (offline)',
  local: true,
  async propose(input: string) {
    const matches = searchCommands(input, 5);
    const top = matches[0]?.score ?? 0;
    return matches.filter(m => m.score > 0).map(m => ({ commandId: m.command.id, confidence: top ? Math.round((m.score / top) * 100) / 100 : 0, reason: `Matched "${input.trim()}" against the command name and keywords.` }));
  },
};

/** Drop anything a provider returns that is not a real command. Never trust model output. */
export function validateProposals(raw: unknown): Proposal[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter((p): p is Proposal => !!p && typeof p === 'object' && typeof (p as Proposal).commandId === 'string' && !!getCommand((p as Proposal).commandId))
    .map(p => ({ commandId: p.commandId, confidence: Math.min(1, Math.max(0, Number(p.confidence) || 0)), reason: String(p.reason ?? '').slice(0, 240) }));
}
