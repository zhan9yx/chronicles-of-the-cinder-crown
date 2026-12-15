import { readAtomicSpec, fitItem, visibleKinds, stockKinds, portVerbs } from './AtomicSpec.js';

const prefix='port/';
const id=v=>typeof v==='string' && !!v && v===v.trim() && v.length<=256;
const actorId=v=>id(v) && !v.startsWith(prefix);
const positive=n=>Number.isSafeInteger(n) && n>0;
const fail=reason=>({ok:false,reason});
const address=(hostId,portId)=>prefix+JSON.stringify([hostId,portId]);
const verbs=['place','take','deposit','withdraw'];
const fields=['actorId','sequence','commandId','expectedRevision','hostId','portId','verb','itemId','instanceId','quantity'];
function valid(c) {
  return c && Object.getPrototypeOf(c)===Object.prototype && Object.keys(c).every(k=>fields.includes(k)) && actorId(c.actorId) &&
    [c.commandId,c.hostId,c.portId,c.itemId].every(id) && positive(c.sequence) &&
    Number.isSafeInteger(c.expectedRevision) && c.expectedRevision>=0 &&
    verbs.includes(c.verb) && positive(c.quantity) &&
    (!('instanceId' in c) || (id(c.instanceId) && c.quantity===1));
}

// One writer per authoritative InventoryService. No copies of inventories in the scene or in saves.
// sequence is a host-issued, per-actor monotone number. Only the last success can be replayed.
export class AtomicTransfer {
  #hosts=new Map();
  #receipts=new Map();
  #busy=false;

  constructor({inventory,lookupItem,authorize}) {
    if (!inventory || typeof lookupItem!=='function' || typeof authorize!=='function')
      throw TypeError('Missing inventory, lookupItem or authority');
    this.inventory=inventory;
    this.lookupItem=lookupItem;
    this.authorize=authorize;
  }

  bind(hostId,entry) {
    const spec=readAtomicSpec(entry);
    if (!id(hostId) || this.#hosts.has(hostId) || !spec?.ports) throw Error('Invalid or duplicate host');
    const ports=new Map();
    for (const p of spec.ports) {
      const owner=address(hostId,p.id);
      const visible=visibleKinds.includes(p.kind);
      if (visible || stockKinds.includes(p.kind)) {
        const slots=visible?1:p.slots;
        if (this.inventory.hasActor(owner)) {
          const items=this.inventory.getInventory(owner);
          if (this.inventory.getCapacity(owner).maxSlots!==slots ||
              items.some(i=>(visible && i.quantity!==1) || !fitItem(p,this.lookupItem(i.id)).ok))
            throw Error('Migrate incompatible port before binding '+owner);
        }
      }
      ports.set(p.id,p);
    }
    for (const p of ports.values()) {
      if (visibleKinds.includes(p.kind) || stockKinds.includes(p.kind))
        this.inventory.configureActor(address(hostId,p.id),{maxSlots:p.slots??1});
    }
    this.#hosts.set(hostId,ports);
    return ()=>{if (this.#hosts.get(hostId)===ports) this.#hosts.delete(hostId);};
  }

  // Host-only snapshot. Replicate visible attachments, never private drawer contents.
  inspect(hostId,portId) {
    const port=this.#hosts.get(hostId)?.get(portId);
    if (!port) return null;
    const owner=address(hostId,portId);
    const items=this.inventory.getInventory(owner);
    const mounted=items.length && visibleKinds.includes(port.kind)
      ? fitItem(port,this.lookupItem(items[0].id)).localMatrix : null;
    return {port,owner,items,localMatrix:mounted};
  }

  execute(command) {
    if (this.#busy || !valid(command)) return fail('invalid_command');
    this.#busy=true;
    try { return this.#move(Object.freeze({...command})); }
    finally { this.#busy=false; }
  }

  #move(c) {
    const {hostId,portId,actorId,commandId,sequence,verb,itemId,quantity,instanceId,expectedRevision}=c;
    const last=this.#receipts.get(actorId);
    const signature=JSON.stringify(fields.map(k=>c[k]));
    if (last && sequence<=last.sequence)
      return signature===last.signature ? {...last.result,replay:true} : fail('sequence_conflict');
    if (last?.result.commandId===commandId) return fail('command_conflict');
    const port=this.#hosts.get(hostId)?.get(portId);
    if (!port || !portVerbs[port.kind].includes(verb)) return fail('unsupported');
    const inv=this.inventory;
    if (!inv.hasActor(actorId) || this.authorize(c,port)!==true) return fail('denied');
    if (expectedRevision!==inv.getRevision()) return fail('stale');
    const owner=address(hostId,portId);
    const put=verb==='place' || verb==='deposit';
    const [fromActorId,toActorId]=put?[actorId,owner]:[owner,actorId];
    if (visibleKinds.includes(port.kind) && (quantity!==1 || (put && inv.getInventory(owner).length)))
      return fail('occupied_or_quantity');
    const fit=fitItem(port,this.lookupItem(itemId));
    if (!fit.ok) return fit;
    // Never let an ambiguous generic stack request silently select a unique or dyed item.
    const matches=inv.getInventory(fromActorId).filter(i=>i.id===itemId);
    if (!instanceId && matches.some(i=>i.instanceId)) return fail('instance_required');
    const key=prefix+JSON.stringify([actorId,sequence,commandId]);
    const receipt=inv.transfer({commandId:key,expectedRevision,fromActorId,toActorId,
      items:[{id:itemId,quantity,instanceId}]});
    if (!receipt.ok) return fail(receipt.code);
    const result=Object.freeze({ok:true,commandId,sequence,revision:receipt.committedRevision,replay:false});
    this.#receipts.set(actorId,{sequence,signature,result});
    return result;
  }

  serialize() {
    return structuredClone({version:1,revision:this.inventory.getRevision(),receipts:[...this.#receipts]});
  }

  // Restore after inventory, before any scene binds. Rebuild leases and visual links separately.
  restore(save) {
    if (this.#busy || this.#hosts.size || save?.version!==1 || save.revision!==this.inventory.getRevision() ||
        !Array.isArray(save.receipts)) throw Error('Mismatched port snapshot');
    const next=new Map();
    for (const [actor,{signature,sequence,result}] of structuredClone(save.receipts)) {
      const values=JSON.parse(signature);
      const command=Object.fromEntries(fields.flatMap((k,i)=>values[i]===null?[]:[[k,values[i]]]));
      if (!valid(command) || actor!==command.actorId || next.has(actor) || sequence!==command.sequence ||
          result?.sequence!==sequence || result.commandId!==command.commandId || result.ok!==true ||
          result.revision!==command.expectedRevision+1 || result.revision>save.revision)
        throw Error('Invalid port receipt');
      next.set(actor,{signature,sequence,result:Object.freeze(result)});
    }
    this.#receipts=next;
  }
}
