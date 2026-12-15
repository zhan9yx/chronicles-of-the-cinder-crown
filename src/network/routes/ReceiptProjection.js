const id = v => typeof v === 'string' && v.length > 0 && v.length <= 256 && v.trim() === v;
const field = (row,key) => Object.getOwnPropertyDescriptor(row,key)?.value;

function mayInspect(viewerId,actorId,canInspect) {
  if (!id(actorId) || actorId.startsWith('port/') || viewerId !== actorId) return false;
  if (typeof canInspect !== 'function') return canInspect === true;
  try {
    return canInspect(viewerId,actorId) === true;
  } catch {
    return false;
  }
}

/**
 * Everyone sees success and the global inventory revision, or a generic refusal.
 * Only the authorized sender sees commandId, sequence, replay or a rejection code.
 * Event payloads, service values, inventory snapshots and scene objects stay on the host.
 */
export function projectReceipt(result,{viewerId,actorId,canInspect}) {
  if (!result || Object.getPrototypeOf(result) !== Object.prototype)
    return {ok:false,reason:'invalid_result'};
  const ok = field(result,'ok');
  if (typeof ok !== 'boolean') return {ok:false,reason:'invalid_result'};
  const own = mayInspect(viewerId,actorId,canInspect);
  if (!ok) {
    const reason = own && field(result,'reason');
    return {ok:false,reason:typeof reason === 'string' && /^[a-z][a-z0-9_]{0,63}$/i.test(reason)
      ? reason : 'denied'};
  }

  const receipt = {ok:true};
  const revision = field(result,'revision');
  if (Number.isSafeInteger(revision) && revision >= 0) receipt.revision = revision;
  if (own) {
    const commandId = field(result,'commandId');
    const sequence = field(result,'sequence');
    const replay = field(result,'replay');
    if (id(commandId)) receipt.commandId = commandId;
    if (Number.isSafeInteger(sequence) && sequence > 0) receipt.sequence = sequence;
    if (typeof replay === 'boolean') receipt.replay = replay;
  }
  return receipt;
}
