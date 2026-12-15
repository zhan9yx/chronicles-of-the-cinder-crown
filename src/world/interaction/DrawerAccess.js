import { portVerbs, readAtomicSpec } from './AtomicSpec.js';

const fail = reason => ({ok:false, reason});
const motion = verb => verb==='open' || verb==='close';
// Keep the last 5% of the controller's damped travel as settling tolerance.
const safeOpening = 0.95;
const envelope = ['actorId','hostId','portId','verb','commandId','sequence','expectedRevision'];
const stockFields = ['itemId','instanceId','quantity'];
const record = value => value && Object.getPrototypeOf(value)===Object.prototype;

// Authority can check the original command or the flattened AtomicTransfer command.
function validCommand(cmd,port) {
  if (!record(cmd) || !['storage','door'].includes(port?.kind) ||
      !portVerbs[port.kind].includes(cmd.verb) || cmd.portId!==port.id) return false;
  const fields = motion(cmd.verb) ? [] : stockFields;
  if ('args' in cmd && (!record(cmd.args) || Object.keys(cmd.args).some(k=>!fields.includes(k))))
    return false;
  return Object.keys(cmd).every(k=>envelope.includes(k) || k==='args' ||
    (!('args' in cmd) && fields.includes(k)));
}

// Each storage node controls its own stock. Additional door ports must be explicitly
// routed by the host, never by a mesh name or by their order in the declaration.
function route(ports,port,doorToStorage,parts) {
  const declared = ports.find(p=>p.id===port.id);
  if (declared?.kind!==port.kind || declared.node!==port.node || declared.socket!==port.socket)
    return null;
  const chambers = new Map();
  for (const p of ports) {
    if (p.kind!=='storage' && p.kind!=='door') continue;
    const target = p.kind==='storage' ? p.id :
      Object.hasOwn(doorToStorage,p.id) ? doorToStorage[p.id] : null;
    if (target===null) continue;
    if (p.kind==='door' && (!p.node || !ports.some(s=>s.id===target && s.kind==='storage')))
      return null;
    if (!p.node) continue;
    if (!parts.has(p.node) || chambers.has(p.node)) return null;
    chambers.set(p.node,target);
  }
  const storageId = port.kind==='storage' ? port.id :
    Object.hasOwn(doorToStorage,port.id) && doorToStorage[port.id];
  if (!storageId) return null;
  const nodes = [...chambers].filter(([,id])=>id===storageId).map(([node])=>node);
  if (!nodes.length) return null;
  return nodes;
}

function setPose(controller,binding,open,node) {
  // setOpen invokes sound callbacks between parts. If one throws, undo only the
  // target changes it made before the exception. No animation frame has elapsed.
  const before = [...binding.parts.values()].map(p=>[p,p.open,controller.moving.has(p)]);
  try {
    return controller.setOpen(binding.id,open,node);
  } catch {
    for (const [part,target,moving] of before) {
      part.open = target;
      if (!moving) controller.moving.delete(part);
    }
    return false;
  }
}

/**
 * containerFor(hostId, portId) returns the bound container or its ID. A host may
 * supply {containerId, doorToStorage:{doorPortId:storagePortId}} over the live lock.
 * clearSweep(cmd, ctx, node) must synchronously approve each affected part.
 * All poses, including interrupted travel, live in ArticulatedFurnitureController.
 */
export class DrawerAccess {
  #busy = false;

  constructor({articulated,containerFor,clearSweep}) {
    if (!articulated?.bindings || typeof articulated.setOpen!=='function' ||
        typeof containerFor!=='function' || typeof clearSweep!=='function')
      throw TypeError('Missing furniture controller, container lookup or sweep check');
    this.articulated = articulated;
    this.containerFor = containerFor;
    this.clearSweep = clearSweep;
  }

  handle(cmd,ctx) {
    if (!motion(cmd?.verb)) return fail('unsupported');
    return this.#run(cmd,ctx,true);
  }

  allows(cmd,ctx) {
    return this.#run(cmd,ctx,false).ok;
  }

  #run(cmd,ctx,commit) {
    if (this.#busy) return fail('busy');
    this.#busy = true;
    try {
      const {host,port,inventory} = ctx;
      if (!validCommand(cmd,port) || cmd.hostId!==host.id) return fail('invalid_command');
      const controller = this.articulated;
      const binding = controller.bindings.get(host.id);
      if (!binding || binding.root!==host.root) return fail('unbound');
      const info = this.containerFor(host.id,port.id);
      const id = typeof info==='string' ? info : info?.containerId;
      if (!id || binding.containerId!==id) return fail('wrong_container');
      const live = controller.containers.get(id);
      const locked = () => (live?.locked ?? info.locked)!==false || info.locked===true;
      if (locked()) return fail('locked');
      if (inventory.disposed || inventory.getRevision()!==cmd.expectedRevision) return fail('stale');
      const nodes = route(readAtomicSpec(host.entry)?.ports,port,info.doorToStorage??{},binding.parts);
      if (!nodes) return fail('unmapped');

      const transfer = !motion(cmd.verb);
      // setOpen also retracts all other parts. Never move a sibling as a side effect,
      // even when its target is closed but its actual travel is still nonzero.
      const targets = transfer ? nodes : port.node ? [port.node] : nodes;
      if (!transfer && !port.node && targets.length!==binding.parts.size) return fail('unmapped');
      const interference = () => [...binding.parts.values()].some(p=>
        !targets.includes(p.node) && (p.open || p.value!==0));
      if (interference()) return fail('interference');
      const exposed = node => {
        const p = binding.parts.get(node);
        return p.open && p.value>=safeOpening && p.value<=1;
      };
      const sweep = transfer ? targets.filter(exposed) : targets;
      if (!sweep.length) return fail('closed');
      if (!sweep.every(node=>this.clearSweep(cmd,ctx,node)===true)) return fail('obstructed');
      if (controller.bindings.get(host.id)!==binding || controller.containers.get(id)!==live ||
          locked() || interference() || (transfer && !sweep.every(exposed)) ||
          inventory.disposed || inventory.getRevision()!==cmd.expectedRevision)
        return fail('stale');
      if (!commit) return {ok:true};
      const open = cmd.verb==='open';
      if (!setPose(controller,binding,open,port.node)) return fail('rejected');
      return {ok:true,value:{hostId:host.id,portId:port.id,open}};
    } catch {
      return fail('invalid_access');
    } finally {
      this.#busy = false;
    }
  }
}
