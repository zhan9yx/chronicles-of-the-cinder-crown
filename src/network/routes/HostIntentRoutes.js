import { CONTRACT_VERSION, WIRE_PROTOCOL_VERSION, validateNetworkCommandEnvelope } from '../WireProtocol.js';
import { portVerbs } from '../../world/interaction/AtomicSpec.js';
import { projectReceipt } from './ReceiptProjection.js';

const envelopeKeys = ['contractVersion','protocolVersion','commandId','clientId','actorId',
  'roomId','clientSeq','expectedRevision','type','payload','issuedAtMs','digest'];
const verbs = new Set(Object.values(portVerbs).flat());
const moves = new Set(['place','take','deposit','withdraw']);
const choices = new Map([
  ['craft',['recipeId','quantity']], ['trade',['offerId','quantity']], ['fill',['instanceId']],
]);
const id = v => typeof v === 'string' && v.length > 0 && v.length <= 256 && v.trim() === v;
const positive = n => Number.isSafeInteger(n) && n > 0;
const fail = reason => ({ok:false,reason});
const synchronous = fn => typeof fn === 'function' && Object.prototype.toString.call(fn) === '[object Function]';

// Reject unknown fields before wire canonicalization can omit or coerce them.
function record(value,keys) {
  return value && Object.getPrototypeOf(value) === Object.prototype && Reflect.ownKeys(value).every(k => {
    const d = Object.getOwnPropertyDescriptor(value,k);
    return keys.includes(k) && d.enumerable && 'value' in d;
  });
}

function readIntent(payload) {
  if (!record(payload,['hostId','portId','verb','args']) ||
      !['hostId','portId','verb'].every(k => Object.hasOwn(payload,k))) return null;
  const {hostId,portId,verb} = payload;
  if (!id(hostId) || !id(portId) || !verbs.has(verb)) return null;
  const intent = {hostId,portId,verb};
  const move = moves.has(verb);
  if (move && !Object.hasOwn(payload,'args')) return null;
  if (Object.hasOwn(payload,'args')) {
    const keys = move ? ['itemId','instanceId','quantity'] : choices.get(verb) ?? [];
    const {args} = payload;
    if (!record(args,keys)) return null;
    const copy = {};
    for (const key of keys) {
      if (!Object.hasOwn(args,key)) continue;
      const value = args[key];
      if (!(key === 'quantity' ? positive(value) : id(value))) return null;
      copy[key] = value;
    }
    if (move && (!copy.itemId || !copy.quantity || (copy.instanceId && copy.quantity !== 1))) return null;
    intent.args = Object.freeze(copy);
  }
  return Object.freeze(intent);
}

function readEnvelope(input) {
  if (!record(input,envelopeKeys) || !envelopeKeys.every(k => Object.hasOwn(input,k)) ||
      input.contractVersion !== CONTRACT_VERSION || input.protocolVersion !== WIRE_PROTOCOL_VERSION ||
      ![input.clientId,input.actorId,input.roomId,input.commandId].every(id) ||
      !positive(input.clientSeq) || !Number.isSafeInteger(input.issuedAtMs) ||
      !Number.isSafeInteger(input.expectedRevision) || input.expectedRevision < 0 ||
      input.type !== 'interaction/port' || typeof input.digest !== 'string') return null;
  const payload = readIntent(input.payload);
  if (!payload) return null;
  const envelope = Object.freeze({...input,payload});
  return validateNetworkCommandEnvelope(envelope).ok ? envelope : null;
}

/**
 * Only the interaction/port branch of _executeDomainCommandOnHost. Bind sessionId
 * to the current wire roomId and dispose on leave. actorFor resolves a live actor
 * ID or a connected PeerIdentity on every call. validate uses the v1 validator
 * signature and may impose stricter host checks. The host consumes any domain
 * events inside execute before returning the sender's receipt to the network.
 */
export function createHostIntentRoutes({sessionId,actorFor,execute,validate}) {
  if (!id(sessionId) || ![actorFor,execute,validate].every(synchronous))
    throw TypeError('Invalid host intent routes');
  let disposed = false;
  let busy = false;

  function dispatch(peerId,envelope) {
    if (disposed) return fail('disposed');
    if (busy) return fail('busy');
    busy = true;
    try {
      const env = readEnvelope(envelope);
      if (!env) return fail('invalid_envelope');
      if (env.roomId !== sessionId) return fail('session_mismatch');
      if (peerId !== env.clientId) return fail('unauthorized_actor');
      if (validate !== validateNetworkCommandEnvelope) {
        const decision = validate(env);
        if (decision !== true && (decision?.ok !== true || typeof decision.then === 'function'))
          return fail('invalid_envelope');
      }
      if (disposed) return fail('disposed');
      const member = actorFor(peerId);
      const actorId = typeof member === 'string' ? member :
        member?.peerId === peerId && member.connected === true ? member.actorId : null;
      if (disposed) return fail('disposed');
      if (actorId !== env.actorId || actorId.startsWith('port/')) return fail('unauthorized_actor');

      // Forward every retry unchanged. Only the authority owns the sequence and receipts.
      const {commandId,clientSeq:sequence,expectedRevision} = env;
      const result = execute(Object.freeze({actorId,...env.payload,commandId,sequence,expectedRevision}));
      if (typeof result?.then === 'function' ||
          (result?.commandId !== undefined && result.commandId !== commandId) ||
          (result?.sequence !== undefined && result.sequence !== sequence)) return fail('invalid_result');
      return projectReceipt(result,{viewerId:actorId,actorId,canInspect:true});
    } catch {
      return fail('interaction_failed');
    } finally {
      busy = false;
    }
  }

  function dispose() {
    disposed = true;
    actorFor = execute = validate = null;
  }
  return Object.freeze({dispatch,dispose});
}
