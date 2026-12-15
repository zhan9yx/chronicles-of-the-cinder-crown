import { normalizeBinding } from '../KeyBindingMap.js';
import { chooseIntent } from './IntentPriority.js';

/**
 * Snapshot router.getActiveKeyHints({includeMouse:false}) for the keyboard.
 * For other devices supply {actionId,device,binding} with a display label from
 * the current button map and glyph profile. Never fall back to another device.
 * Use the first usable binding in router preference order for each action.
 */
export function projectPrompts(candidates, context, bindings) {
  if (!Array.isArray(candidates) || !Array.isArray(bindings)) return [];
  const ctx = Array.isArray(context?.liveTargetIds)
    ? { ...context, liveTargetIds: new Set(context.liveTargetIds) } : context;
  const device = context?.device ?? 'keyboard';
  const groups = new Map();
  for (const row of candidates) {
    if (!row) continue;
    if (!groups.has(row.actionId)) groups.set(row.actionId, []);
    groups.get(row.actionId).push(row);
  }

  // Test each binding as a press. For example, text focus can mask the primary
  // key while leaving a secondary Escape binding available to the modal.
  const pending = new Map();
  const winners = [];
  for (const hint of bindings) {
    if (!hint || (hint.device ?? 'keyboard') !== device || pending.has(hint.actionId)) continue;
    if (hint.state && context?.pcState && hint.state !== context.pcState) continue;
    const group = groups.get(hint.actionId);
    if (!group) continue;
    const keys = Array.isArray(hint.keys) ? hint.keys : [hint.binding];
    for (const binding of keys) {
      if (typeof binding !== 'string' || !binding.trim()) continue;
      const chord = device === 'keyboard' ? normalizeBinding(binding) : null;
      const action = { actionId: hint.actionId, device, code: chord?.split('+').at(-1) };
      const { winner } = chooseIntent(action, group, ctx);
      if (!winner) continue;
      winners.push(winner);
      pending.set(hint.actionId, { ...action, binding, chord });
      break;
    }
  }

  // Rank only the distinct winners so a long list of nearby targets is scanned once.
  const prompts = [];
  const shown = new Set();
  while (pending.size) {
    const { winner } = chooseIntent(pending, winners, ctx);
    if (!winner) break;
    const { actionId, intentId, labelKey } = winner;
    const { binding, chord } = pending.get(actionId);
    pending.delete(actionId);
    if (shown.has(chord ?? binding)) continue;
    shown.add(chord ?? binding);
    prompts.push({ intentId, labelKey, device, binding });
  }
  return prompts;
}
