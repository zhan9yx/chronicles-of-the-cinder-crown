import { PC_INPUT_STATES } from '../InputContextStack.js';
import { INPUT_ACTIONS } from '../KeyBindingMap.js';

const layers = ['modal', 'exit', 'combat', 'quest', 'interaction', 'shortcut'];
const key = value => typeof value === 'string' && value.length > 0 && value.trim() === value;
const compare = (a, b) => a < b ? -1 : a > b ? 1 : 0;
const denied = reason => ({ winner: null, blocked: true, reason });

function rank(a, b) {
  return layers.indexOf(a.layer) - layers.indexOf(b.layer) ||
    b.priority - a.priority || a.distanceM - b.distanceM ||
    compare(a.intentId, b.intentId) || compare(a.targetId ?? '', b.targetId ?? '') ||
    compare(a.actionId, b.actionId) || compare(a.labelKey, b.labelKey);
}

function eligible(row, context, modal, combat) {
  if (row.enabled !== true || !layers.includes(row.layer) ||
      !key(row.intentId) || !key(row.labelKey) ||
      !Number.isFinite(row.priority) || !Number.isFinite(row.distanceM) || row.distanceM < 0 ||
      (row.targetId !== null && !key(row.targetId))) return false;

  if (modal) return row.layer === 'modal';
  if (row.layer === 'modal') return false;
  // A second interact press belongs to the occupied socket. A stale or disabled
  // exit must never turn into a quest, a new seat or a generic interact fallback.
  if (row.layer === 'exit') return row.targetId !== null && row.targetId === context.activeSocketId;
  if (context.activeSocketId && row.actionId === INPUT_ACTIONS.INTERACT) return false;
  if (row.layer === 'combat') return combat;
  if (row.layer === 'interaction' || row.layer === 'quest') return !combat && row.targetId !== null;
  return true;
}

/**
 * Decide one discrete press from InputRouter's GameAction or a resolved actionId.
 * For HUD ordering the input can be a read-only Map of currently bound actions.
 * The caller supplies pcState, textFocused, isComposing, modalOpen, activeSocketId,
 * inCombat and optionally liveTargetIds (Set or array). Use null for a targetless
 * shortcut. Per-verb requirements such as camera availability belong in enabled.
 * The router retains all held keys and release ownership. Only NO_MATCH passes
 * an unhandled press through to another owner.
 */
export function chooseIntent(input, candidates, context) {
  const ctx = context ?? {};
  const preview = input instanceof Map;
  const actionId = input?.id ?? input?.actionId;
  const state = ctx.pcState ?? input?.pcState;
  const modal = ctx.modalOpen || ctx.menuOpen || state === PC_INPUT_STATES.MODAL_UI ||
    state === PC_INPUT_STATES.DIALOGUE;
  const combat = Boolean(ctx.inCombat || state === PC_INPUT_STATES.COMBAT_TURN);
  if (ctx.isComposing || input?.isComposing || input?.key === 'Process' || input?.keyCode === 229)
    return denied('IME');
  if (input?.repeat || input?.phase === 'held') return denied('REPEAT');
  if (input?.phase != null && input.phase !== 'pressed') return denied('NOT_PRESSED');
  if (!Array.isArray(candidates) || (!preview && !key(actionId))) return denied('INVALID_INPUT');
  if (input.pcState && ctx.pcState && input.pcState !== ctx.pcState) return denied('STALE_CONTEXT');
  if (!modal && (ctx.paused || ctx.inTitleFlythrough || ctx.playbarOpen || ctx.fishingOverlayOpen))
    return denied('WORLD_BLOCKED');

  const focused = ctx.textFocused || input.textFocused ||
    ctx.subMode === 'text_entry' || input.subMode === 'text_entry';
  if (focused) {
    // Match the router's explicit non-composing Escape exception for a modal.
    const cancel = preview ? input.get(INPUT_ACTIONS.CANCEL_OR_MENU) : input;
    if (!modal || ctx.allowEscapeInTextInputForModal === false || cancel?.code !== 'Escape' ||
        (cancel.device && cancel.device !== 'keyboard') ||
        (!preview && actionId !== INPUT_ACTIONS.CANCEL_OR_MENU)) return denied('TEXT_FOCUS');
  }

  const live = Array.isArray(ctx.liveTargetIds) ? new Set(ctx.liveTargetIds) : ctx.liveTargetIds;
  if (live != null && !(live instanceof Set)) return denied('INVALID_INPUT');
  let winner = null;
  let missing = false;
  for (const row of candidates) {
    if (!key(row?.actionId) || !(preview ? input.has(row.actionId) : row.actionId === actionId)) continue;
    if (focused && row.actionId !== INPUT_ACTIONS.CANCEL_OR_MENU) continue;
    if (!eligible(row, ctx, modal, combat)) continue;
    if (row.targetId !== null && live != null && !live.has(row.targetId)) {
      missing = true;
      continue;
    }
    if (!winner || rank(row, winner) < 0) winner = row;
  }
  // A click on a previously displayed prompt cannot retarget a different winner.
  if ((input.intentId != null && input.intentId !== winner?.intentId) ||
      (input.targetId != null && input.targetId !== winner?.targetId)) return denied('STALE_PROMPT');
  if (winner) return { winner, blocked: false, reason: null };
  if (modal) return denied('MODAL');
  if (missing) return denied('TARGET_GONE');
  if (ctx.activeSocketId && actionId === INPUT_ACTIONS.INTERACT) return denied('OCCUPIED');
  return { winner: null, blocked: false, reason: 'NO_MATCH' };
}
