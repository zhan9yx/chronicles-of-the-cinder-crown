import { readAtomicSpec, portVerbs } from './AtomicSpec.js';
import { AtomicTransfer } from './AtomicTransfer.js';

const moves=new Set(['place','take','deposit','withdraw']);
const fields=['actorId','hostId','portId','verb','commandId','sequence','expectedRevision','args'];
const itemFields=['itemId','instanceId','quantity'];
const choices=new Map([
  ['craft',['recipeId','quantity']],['trade',['offerId','quantity']],['fill',['instanceId']],
]);
const id=v=>typeof v==='string' && v.length>0 && v.length<=256 && v.trim()===v;
const actorIdValid=v=>id(v) && !v.startsWith('port/');
const count=v=>Number.isSafeInteger(v) && v>0;
const revision=v=>Number.isSafeInteger(v) && v>=0;
const fail=reason=>({ok:false,reason});

function record(obj,keys) {
  return obj && Object.getPrototypeOf(obj)===Object.prototype && Reflect.ownKeys(obj).every(k=>{
    const d=Object.getOwnPropertyDescriptor(obj,k);
    return keys.includes(k) && d.enumerable && 'value' in d;
  });
}

// Copy once in fixed key order. No client-supplied actor, clock, account or result.
function command(input) {
  if (!record(input,fields)) return null;
  const {actorId:actor,hostId,portId,verb,commandId,sequence,expectedRevision}=input;
  if (!actorIdValid(actor) || ![hostId,portId,verb,commandId].every(id) ||
      !count(sequence) || !revision(expectedRevision)) return null;
  const cmd={actorId:actor,hostId,portId,verb,commandId,sequence,expectedRevision};
  const move=moves.has(verb);
  if (move || Object.hasOwn(input,'args')) {
    const keys=move?itemFields:choices.get(verb)??[];
    if (!record(input.args,keys)) return null;
    const args={};
    for (const key of keys) if (Object.hasOwn(input.args,key)) {
      const value=input.args[key];
      if (!(key==='quantity'?count(value):id(value))) return null;
      args[key]=value;
    }
    if (move && (!args.itemId || !args.quantity || (args.instanceId && args.quantity!==1))) return null;
    cmd.args=Object.freeze(args);
  }
  return Object.freeze(cmd);
}

function receipt({cmd,revision},replay) {
  return {ok:true,commandId:cmd.commandId,sequence:cmd.sequence,revision,replay};
}

function samePort(session,cmd) {
  return session?.hostId===cmd.hostId && session.portId===cmd.portId;
}

// Handlers may also return private service objects as value. Only plain event
// data leaves the call and no events are persisted or sent again on replay.
function plain(value,seen=new Set()) {
  if (value===null || typeof value==='boolean' || typeof value==='string' || Number.isFinite(value)) return true;
  if (!value || typeof value!=='object' || seen.has(value)) return false;
  if (Object.hasOwn(value,'owner') || Object.hasOwn(value,'nextInstanceSeq')) return false;
  seen.add(value);
  const ok=Array.isArray(value)?value.every(v=>plain(v,seen)):
    record(value,Object.keys(value)) && Object.values(value).every(v=>plain(v,seen));
  seen.delete(value);
  return ok;
}

/** One authority per host session. The trusted authorize callback checks the
 * current sender and fills ctx.actor, ctx.tick and ctx.simMs from that session.
 * It receives the current lease (possibly null) before any new alignment.
 */
export class InteractionAuthority {
  #inventory;
  #lease;
  #authorize;
  #handlers;
  #transfer;
  #hosts=new Map();
  #receipts=new Map();
  #active=new Map();
  #busy=false;
  #disposed=false;

  constructor({inventory,lookupItem,lease,authorize,handlers}) {
    if (!lease || typeof authorize!=='function') throw TypeError('Missing lease or authority');
    this.#inventory=inventory;
    this.#lease=lease;
    this.#authorize=authorize;
    this.#handlers=new Map(handlers instanceof Map?handlers:Object.entries(handlers??{}));
    this.#transfer=new AtomicTransfer({inventory,lookupItem,authorize:(cmd,port)=>
      port.id===cmd.portId && samePort(lease.current(cmd.actorId),cmd)});
  }

  #exclusive(fn) {
    if (this.#disposed || this.#busy) throw Error('Interaction authority unavailable');
    this.#busy=true;
    try { return fn(); }
    finally { this.#busy=false; }
  }

  bind(host) {
    return this.#exclusive(()=>{
      const {id:hostId,entry}=host;
      const spec=readAtomicSpec(entry);
      if (!spec?.ports || !id(hostId) || this.#hosts.has(hostId)) throw Error('Invalid or duplicate host');
      const ports=new Map(spec.ports.map(p=>[p.id,p]));
      const unbind=this.#transfer.bind(hostId,entry);
      const row={host,ports,unbind};
      this.#hosts.set(hostId,row);
      return ()=>{
        if (this.#hosts.get(hostId)===row) this.#exclusive(()=>this.#unbind(hostId));
      };
    });
  }

  #unbind(hostId) {
    for (const [actor,session] of this.#active)
      if (session.hostId===hostId) this.#release(actor,'ENTITY_DISPOSED');
    this.#lease.releaseHost(hostId);
    this.#hosts.get(hostId).unbind();
    this.#hosts.delete(hostId);
  }

  // Host-only query for access checks, production and visible mount projection.
  rolePort(actorId) { return this.#active.get(actorId)?.portId; }

  nextSequence(actorId) {
    return (this.#receipts.get(actorId)?.cmd.sequence??0)+1;
  }

  inspect(hostId,portId) {
    return this.#transfer.inspect(hostId,portId);
  }

  #context(cmd,host,port) {
    const session=this.#lease.current(cmd.actorId);
    const base={host,port,session,inventory:this.#inventory,inspect:this.inspect.bind(this)};
    const ctx={...base,actor:null,tick:0,simMs:0};
    if (this.#authorize(cmd,ctx)!==true) return null;
    const {actor,tick,simMs}=ctx;
    if ((actor?.actorId??actor?.id)!==cmd.actorId || !revision(tick) ||
        !Number.isFinite(simMs) || simMs<0) return null;
    return {...base,actor,tick,simMs};
  }

  #supports(port,verb) {
    if (!port || !portVerbs[port.kind].includes(verb)) return false;
    const handler=this.#handlers.get(port.kind);
    return moves.has(verb) || typeof handler==='function' || typeof handler?.handle==='function';
  }

  // Accessing a supply port at the same contact point does not move or end
  // the actor's station session. Only its owning port may change that role.
  #canUse(cmd,ctx) {
    const role=this.#active.get(cmd.actorId);
    if (role && role.reservationId===ctx.session?.reservationId)
      return !portVerbs[ctx.port.kind].includes('leave') || samePort(role,cmd);
    return cmd.verb!=='leave' || samePort(ctx.session,cmd);
  }

  offers(actorId,hostId) {
    const row=this.#hosts.get(hostId);
    if (!row || this.#busy || this.#disposed || !actorIdValid(actorId)) return [];
    return this.#exclusive(()=>{
      const offers=[];
      for (const port of row.ports.values()) {
        const verbs=portVerbs[port.kind].filter(verb=>{
          if (!this.#supports(port,verb)) return false;
          const cmd=Object.freeze({actorId,hostId,portId:port.id,verb});
          try {
            const ctx=this.#context(cmd,row.host,port);
            if (!ctx || !this.#canUse(cmd,ctx)) return false;
            return this.#lease.reachable(ctx.actor,row.host,port)===true;
          } catch { return false; }
        });
        if (verbs.length) offers.push({hostId,portId:port.id,kind:port.kind,verbs});
      }
      return offers;
    });
  }

  execute(input) {
    if (this.#busy || this.#disposed) return fail('unavailable');
    return this.#exclusive(()=>{
      try {
        const cmd=command(input);
        if (!cmd) return fail('invalid_command');
        const row=this.#hosts.get(cmd.hostId);
        const port=row?.ports.get(cmd.portId);
        if (!this.#supports(port,cmd.verb)) return fail('unsupported');
        const ctx=this.#context(cmd,row.host,port);
        if (!ctx) return fail('denied');
        const last=this.#receipts.get(cmd.actorId);
        if (last && cmd.sequence<=last.cmd.sequence)
          return last.kind===port.kind && JSON.stringify(cmd)===JSON.stringify(last.cmd)
            ?receipt(last,true):fail('sequence_conflict');
        if (last?.cmd.commandId===cmd.commandId) return fail('command_conflict');
        if (cmd.expectedRevision!==this.#inventory.getRevision()) return fail('stale');
        if (!this.#canUse(cmd,ctx)) return fail('not_occupied');
        const role=this.#active.get(cmd.actorId);
        if (role && role.reservationId!==ctx.session?.reservationId)
          this.#endRole(cmd.actorId,'USER_CANCELLED');
        return this.#dispatch(cmd,ctx);
      } catch { return fail('interaction_failed'); }
    });
  }

  #dispatch(cmd,ctx) {
    const {actorId,verb}=cmd;
    const {actor,host,port}=ctx;
    const handler=this.#handlers.get(port.kind);
    const acquired=this.#lease.acquire(actor,host,port);
    if (!acquired.ok) return fail(acquired.reason);
    const session=acquired.session;
    let keep=acquired.reused, committed=false;
    try {
      const active=Object.freeze({...ctx,session});
      if (moves.has(verb) && handler?.allows && handler.allows(cmd,active)!==true) return fail('denied');
      if (cmd.expectedRevision!==this.#inventory.getRevision()) return fail('stale');
      if (!samePort(session,cmd) || this.#lease.current(actorId)!==session) return fail('lost_reservation');
      let result;
      if (moves.has(verb)) {
        const {args,...base}=cmd;
        result=this.#transfer.execute({...base,...args});
      } else {
        result=typeof handler==='function'?handler(cmd,active):handler.handle(cmd,active);
      }
      if (result?.ok!==true || typeof result.then==='function')
        return fail(id(result?.reason)?result.reason:'invalid_result');
      const row={cmd,kind:port.kind,revision:this.#inventory.getRevision()};
      this.#receipts.set(actorId,row);
      committed=true;
      if (verb==='leave') {
        this.#active.delete(actorId);
        keep=false;
      } else if (portVerbs[port.kind].includes('leave')) {
        this.#active.set(actorId,{hostId:host.id,portId:port.id,reservationId:session.reservationId,handler});
        keep=true;
      }
      const response=receipt(row,false);
      // A malformed visual notification cannot turn a committed action into a failure.
      try {
        if (Array.isArray(result.events) && plain(result.events)) response.events=structuredClone(result.events);
      } catch { /* Keep the receipt even if a handler returned an uncloneable event. */ }
      return response;
    } finally {
      if (!keep) this.#lease.release(actorId,committed?'leave':'USER_CANCELLED');
    }
  }

  #endRole(actorId,reason) {
    const active=this.#active.get(actorId);
    this.#active.delete(actorId);
    try { active?.handler.release?.(actorId,reason); }
    catch { /* An interrupted domain must not strand its socket or the rest of the host. */ }
  }

  #release(actorId,reason) {
    this.#endRole(actorId,reason);
    return this.#lease.release(actorId,reason);
  }

  releaseHost(id,reason) {
    if (this.#busy || this.#disposed) return;
    this.#exclusive(()=>{
      for (const [actor,role] of this.#active) if (role.hostId===id) this.#release(actor,reason);
      this.#lease.releaseHost(id);
    });
  }

  release(actorId,reason) {
    if (this.#busy || this.#disposed) return false;
    return this.#exclusive(()=>this.#release(actorId,reason));
  }

  serialize() {
    return this.#exclusive(()=>({version:1,revision:this.#inventory.getRevision(),
      receipts:structuredClone([...this.#receipts.values()]),transfer:this.#transfer.serialize()}));
  }

  // Inventory is restored first. Leases, scene bindings and event projections
  // are transient. Only the outer mixed stream is authoritative for replays.
  restore(save) {
    this.#exclusive(()=>{
      if (this.#hosts.size || save?.version!==1 || save.revision!==this.#inventory.getRevision() ||
          !Array.isArray(save.receipts) || !Array.isArray(save.transfer?.receipts))
        throw Error('Mismatched interaction snapshot');
      const next=new Map();
      for (const row of save.receipts) {
        const cmd=command(row.cmd);
        const {kind,revision:rev}=row;
        if (!cmd || next.has(cmd.actorId) || !id(kind) || !Object.hasOwn(portVerbs,kind) ||
            !portVerbs[kind].includes(cmd.verb) || !revision(rev) || rev>save.revision ||
            rev<cmd.expectedRevision || (moves.has(cmd.verb) && rev!==cmd.expectedRevision+1))
          throw Error('Invalid interaction receipt');
        next.set(cmd.actorId,{cmd,kind,revision:rev});
      }
      // Preserve AtomicTransfer's last item commandId across intervening domain
      // actions. A transfer receipt may never advance the outer sequence.
      const items=new Map(save.transfer.receipts);
      for (const [actor,move] of items) {
        const row=next.get(actor);
        if (!row || move.sequence>row.cmd.sequence || move.result.revision>row.revision ||
            (move.sequence===row.cmd.sequence && !moves.has(row.cmd.verb)))
          throw Error('Unmatched transfer receipt');
      }
      for (const [actor,{cmd}] of next) {
        if (!moves.has(cmd.verb)) continue;
        const move=items.get(actor);
        if (move?.sequence!==cmd.sequence || move.result.commandId!==cmd.commandId ||
            move.result.revision!==cmd.expectedRevision+1) throw Error('Missing transfer receipt');
      }
      this.#transfer.restore(save.transfer);
      this.#receipts=next;
    });
  }

  dispose() {
    if (this.#disposed) return;
    this.#exclusive(()=>{
      for (const id of this.#hosts.keys()) this.#unbind(id);
      this.#receipts.clear();
      this.#disposed=true;
    });
  }
}
