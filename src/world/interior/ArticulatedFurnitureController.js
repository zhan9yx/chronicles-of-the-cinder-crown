import { bindPart } from '../../core/asset_runtime/PartTransform.js';
import { compileFixtureBindings, parentLocalBounds } from '../architecture/FixtureBindings.js';
import { checkActuatorSweep } from '../machinery/ActuatorSweep.js';

/**
 * @typedef {{node:string,type:'slide'|'hinge'|'pivot',axis:number[],pivot?:number[],
 *            distance?:number,angle?:number,damping?:number}} Articulation
 * @typedef {{slots:number,kind:string,lockable?:boolean,locked?:boolean,lootTags?:string[]}} StorageProfile
 */
function validateProfile(profile) {
  if (profile && (!Number.isSafeInteger(profile.slots) || profile.slots<1 || !profile.kind ||
      (profile.locked && !profile.lockable))) throw Error('Invalid storage profile');
}

function findChildNode(root, nodeName) {
  if (!root || typeof root !== 'object' || root.name === nodeName) return null;
  const stack = Array.isArray(root.children) ? [...root.children] : [];
  const seen = new WeakSet([root]);
  let found = null;
  while (stack.length > 0) {
    const obj = stack.pop();
    if (!obj || typeof obj !== 'object' || seen.has(obj)) continue;
    seen.add(obj);
    if (obj.name === nodeName) {
      if (found) return null;
      found = obj;
    }
    if (Array.isArray(obj.children)) {
      for (let i = 0; i < obj.children.length; i += 1) stack.push(obj.children[i]);
    }
  }
  return found;
}

function motion(root,spec,target) {
  const slide = spec.type==='slide';
  const amount = slide ? spec.distance : spec.angle;
  const damping = spec.damping??12;
  if (!['slide','hinge','pivot'].includes(spec.type) || !Number.isFinite(amount) || !amount ||
      (slide && amount<0) || !Number.isFinite(damping) || damping<=0)
    throw RangeError('Invalid articulation '+spec.node);
  const resolvedTarget = target ?? findChildNode(root,spec.node);
  if (!resolvedTarget || resolvedTarget===root) throw Error('Missing movable child '+spec.node);
  const pivot = spec.pivot ? [...spec.pivot] : [resolvedTarget.position.x,resolvedTarget.position.y,resolvedTarget.position.z];
  const bindBounds = parentLocalBounds(resolvedTarget,spec.node);
  const apply = bindPart(root,spec,slide);
  const actuator = Object.freeze({
    node:spec.node,mode:'actuator',travel:slide?'slide':'rotate',
    axis:Object.freeze([...spec.axis]),pivot:Object.freeze(pivot),
    phase:0,amplitude:amount,speed:1,
  });
  return {node:spec.node,amount,damping,apply,value:0,open:false,target:resolvedTarget,actuator,bindBounds};
}

/** The interaction system owns transactions. This controller shares its authoritative container map. */
export class ArticulatedFurnitureController {
  constructor({onSound}={}) {
    this.onSound = onSound;
    this.bindings = new Map();
    this.moving = new Set();
    this.containers = new Map();
    this.saved = new Map();
    this.gaps = new Map();
    this.hits = new WeakMap();
  }

  bind(id,root,meta,containerId,options) {
    const opts = options && typeof options === 'object' ? options : null;
    const effectiveMeta = meta && typeof meta === 'object'
      ? meta
      : (opts?.entry?.furnishingMeta && typeof opts.entry.furnishingMeta === 'object' ? opts.entry.furnishingMeta : {});
    validateProfile(effectiveMeta.storageProfile);
    const entry = opts?.entry ?? {
      id: typeof id === 'string' && id.trim() ? id.trim() : 'fixture',
      furnishingMeta: effectiveMeta,
      ...(Object.prototype.hasOwnProperty.call(effectiveMeta,'articulationMetadata')
        ? {articulationMetadata:effectiveMeta.articulationMetadata} : {}),
    };
    const compileInput = {entry,root};
    if (opts?.layout !== undefined) compileInput.layout = opts.layout;
    if (opts?.handle !== undefined) compileInput.handle = opts.handle;
    if (opts?.grid !== undefined) compileInput.grid = opts.grid;
    if (opts?.blocked !== undefined) compileInput.blocked = opts.blocked;
    if (opts?.boundsFor !== undefined) compileInput.boundsFor = opts.boundsFor;
    if (opts?.worldId !== undefined) compileInput.worldId = opts.worldId;
    if (opts?.hostId !== undefined) compileInput.hostId = opts.hostId;
    const compiled = compileFixtureBindings(compileInput);
    if (compiled.ok === false) return compiled;

    const rawArts = effectiveMeta.articulations;
    const rawArtCount = Array.isArray(rawArts) ? rawArts.length : (rawArts !== undefined && rawArts !== null ? 1 : 0);
    const blockingGaps = compiled.gaps.filter(g =>
      g.scope === 'sweep' || (g.scope === 'articulation' && g.reason !== 'unsplit_articulation_metadata'));
    if ((opts?.strict === true && blockingGaps.length > 0) ||
        (rawArtCount > 0 && compiled.bindings.articulations.length === 0)) {
      return Object.freeze({ok:false,reason:blockingGaps[0]?.reason ?? 'no_valid_articulations',gaps:compiled.gaps});
    }

    const parts = new Map();
    const rawByNode = new Map();
    if (Array.isArray(rawArts)) {
      for (const a of rawArts) if (a?.node && !rawByNode.has(a.node)) rawByNode.set(a.node,a);
    }
    try {
      for (const a of compiled.bindings.articulations) {
        const target = findChildNode(root,a.node);
        if (!target || target === root) {
          return Object.freeze({ok:false,reason:'missing_node',gaps:compiled.gaps});
        }
        const raw = rawByNode.get(a.node);
        const part = motion(root,a,target);
        if (raw?.bounds !== undefined) part.customBounds = raw.bounds;
        parts.set(a.node,part);
      }
    } catch {
      return Object.freeze({ok:false,reason:'bind_failed',gaps:compiled.gaps});
    }

    const prev = this.bindings.get(id);
    if (prev) {
      for (const p of prev.parts.values()) {
        this.moving.delete(p);
        const oldNode = p.target ?? prev.root?.getObjectByName?.(p.node);
        if (oldNode) this.hits.delete(oldNode);
      }
    }
    const b = {
      id,parts,containerId,root,
      fixtures:compiled.bindings,gaps:compiled.gaps,
      blocked:opts?.blocked ?? null,boundsFor:opts?.boundsFor ?? null,
    };
    this.bindings.set(id,b);
    this.gaps.set(id,compiled.gaps);
    for (const [name,part] of parts) {
      this.hits.set(part.target,{id,node:name});
      this.applySaved(id,part);
    }
    return Object.freeze({ok:true,bindings:compiled.bindings,gaps:compiled.gaps});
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

  setOpen(id,open,node,options) {
    const b = this.bindings.get(id);
    if (!b || (node && !b.parts.has(node))) return false;
    const c = this.containers.get(b.containerId);
    if (open && c?.locked) return false;
    if (b.parts.size === 0 && !c) return false;
    const blocked = options && Object.prototype.hasOwnProperty.call(options,'blocked') ? options.blocked : b.blocked;
    const boundsFor = options && Object.prototype.hasOwnProperty.call(options,'boundsFor') ? options.boundsFor : b.boundsFor;
    if (blocked !== null && blocked !== undefined) {
      if (typeof blocked !== 'function') return false;
      for (const p of b.parts.values()) {
        const target = !!open && (!node || node===p.node);
        if (p.open===target || p.value===Number(target)) continue;
        let bounds = p.customBounds ?? p.bindBounds;
        if (typeof boundsFor === 'function') {
          try {
            const custom = boundsFor(p.node,p.target,p.actuator);
            if (custom !== undefined && custom !== null) bounds = custom;
          } catch {
            return false;
          }
        }
        const report = checkActuatorSweep(p.actuator,{from:p.value,to:Number(target),bounds,blocked});
        if (!report.ok || report.status !== 'passed') return false;
      }
    }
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
      const target = p.target ?? b.root?.getObjectByName?.(p.node);
      if (target) this.hits.delete(target);
    }
    this.bindings.delete(id);
    this.gaps.delete(id);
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
