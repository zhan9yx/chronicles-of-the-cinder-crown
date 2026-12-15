import { bindPart } from '../../core/asset_runtime/PartTransform.js';

/**
 * @typedef {{node:string,type:'slide'|'hinge'|'pivot',axis:number[],pivot?:number[],
 *            distance?:number,angle?:number,damping?:number}} Articulation
 * @typedef {{slots:number,kind:string,lockable?:boolean,locked?:boolean,lootTags?:string[]}} StorageProfile
 */
function validateProfile(profile) {
  if (profile && (!Number.isSafeInteger(profile.slots) || profile.slots<1 || !profile.kind ||
      (profile.locked && !profile.lockable))) throw Error('Invalid storage profile');
}

function motion(root,spec) {
  const slide = spec.type==='slide';
  const amount = slide ? spec.distance : spec.angle;
  const damping = spec.damping??12;
  if (!['slide','hinge','pivot'].includes(spec.type) || !Number.isFinite(amount) || !amount ||
      (slide && amount<0) || !Number.isFinite(damping) || damping<=0)
    throw RangeError('Invalid articulation '+spec.node);
  const apply = bindPart(root,spec,slide);
  return {node:spec.node,amount,damping,apply,value:0,open:false};
}

/** The interaction system owns transactions. This controller shares its authoritative container map. */
export class ArticulatedFurnitureController {
  constructor({onSound}={}) {
    this.onSound = onSound;
    this.bindings = new Map();
    this.moving = new Set();
    this.containers = new Map();
    this.saved = new Map();
    this.hits = new WeakMap();
  }

  bind(id,root,meta,containerId) {
    validateProfile(meta.storageProfile);
    const parts = new Map();
    for (const a of meta.articulations??[]) {
      if (parts.has(a.node)) throw Error('Repeated articulation '+a.node);
      parts.set(a.node,motion(root,a));
    }
    for (const s of meta.interactionSockets??[]) {
      if (s.part && !parts.has(s.part)) throw Error('Missing socket part '+s.part);
    }
    const b = {id,parts,containerId,root};
    this.bindings.set(id,b);
    for (const [name,part] of parts) {
      this.hits.set(root.getObjectByName(name),{id,node:name});
      this.applySaved(id,part);
    }
  }

  applySaved(id,part) {
    const state = this.saved.get(id)?.find(s=>s.node===part.node);
    part.open = state?.open===true;
    part.value = state?.value??0;
    part.apply(part.value*part.amount);
    if (part.value!==Number(part.open)) this.moving.add(part);
  }

  /** Accept a raycast intersection's object, including a handle nested under a drawer. */
  pick(object) {
    for (let o=object;o;o=o.parent) {
      const hit = this.hits.get(o);
      if (hit) return hit;
    }
    return null;
  }

  setLocked(containerId,locked) {
    const c = this.containers.get(containerId);
    if (!c?.profile?.lockable || c.lidState==='open') return false;
    c.locked = !!locked;
    return true;
  }

  setOpen(id,open,node) {
    const b = this.bindings.get(id);
    if (!b || (node && !b.parts.has(node))) return false;
    const c = this.containers.get(b.containerId);
    if (open && c?.locked) return false;
    for (const p of b.parts.values()) {
      const target = !!open && (!node || node===p.node);
      if (p.open===target) continue;
      p.open = target;
      this.moving.add(p);
      this.onSound?.(id,p.node,target);
    }
    if (c) c.lidState = open ? 'open' : 'closed';
    return true;
  }

  update(dt) {
    if (!(dt>0) || !Number.isFinite(dt)) return;
    for (const p of this.moving) {
      const target = Number(p.open);
      p.value += (target-p.value)*(1-Math.exp(-p.damping*dt));
      if (Math.abs(target-p.value)<0.0001) {
        p.value = target;
        this.moving.delete(p);
      }
      p.apply(p.amount*p.value);
    }
  }

  remember(b) {
    this.saved.set(b.id,Array.from(b.parts.values(),({node,value,open})=>({node,value,open})));
  }

  unbind(id) {
    const b = this.bindings.get(id);
    if (!b) return;
    this.remember(b);
    for (const p of b.parts.values()) {
      this.moving.delete(p);
      this.hits.delete(b.root.getObjectByName(p.node));
    }
    this.bindings.delete(id);
  }

  serialize() {
    for (const b of this.bindings.values()) this.remember(b);
    const containers = Array.from(this.containers.values(),c=>({...c,processedCommands:[...c.processedCommands]}));
    return structuredClone({version:1,containers,poses:[...this.saved]});
  }

  restore(snapshot) {
    if (snapshot?.version!==1) throw Error('Unsupported furniture save');
    const {containers,poses} = structuredClone(snapshot);
    const next = new Map();
    for (const c of containers) {
      validateProfile(c.profile);
      if ((c.profile && c.profile.slots!==c.capacitySlots) ||
          !['open','closed'].includes(c.lidState) || !c.containerId || next.has(c.containerId) || !Number.isSafeInteger(c.capacitySlots) ||
          c.capacitySlots<1 || c.items.length>c.capacitySlots ||
          c.items.some(i=>!i.itemId || !Number.isSafeInteger(i.quantity) || i.quantity<1) ||
          (c.locked && c.lidState==='open')) throw Error('Invalid container save');
      c.processedCommands = new Map(c.processedCommands);
      next.set(c.containerId,c);
    }
    for (const [,parts] of poses) for (const p of parts)
      if (!Number.isFinite(p.value) || p.value<0 || p.value>1) throw Error('Invalid saved pose');
    this.saved = new Map(poses);
    this.containers.clear();
    for (const [id,c] of next) this.containers.set(id,c);
    this.moving.clear();
    for (const b of this.bindings.values()) for (const p of b.parts.values()) this.applySaved(b.id,p);
  }
}
