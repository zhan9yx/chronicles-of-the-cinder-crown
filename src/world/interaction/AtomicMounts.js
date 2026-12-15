const isStand = part => part?.name === '__display_stand' || part?.userData?.isDisplayStand;

// Clone the hierarchy only. Geometry and materials remain owned by the builder.
function copyItem(source) {
  if (isStand(source) || isStand(source.geometry)) return null;
  const copy = source.clone(false);
  for (const child of source.children) {
    const part = copyItem(child);
    if (part) copy.add(part);
  }
  return copy;
}

// An item may itself contain a child named like an articulation. Only search the host.
function indexParts(root,mounted) {
  const parts = new Map();
  function visit(parent) {
    for (const child of parent.children) {
      if (mounted.has(child)) continue;
      if (child.name) parts.set(child.name,parts.has(child.name) ? null : child);
      visit(child);
    }
  }
  visit(root);
  return parts;
}

function place(group,localMatrix) {
  group.matrixAutoUpdate = false;
  group.matrix.fromArray(localMatrix);
  group.matrix.decompose(group.position,group.quaternion,group.scale);
  group.matrixWorldNeedsUpdate = true;
}

/** Transient views only. Each sync replaces one host's complete set of visible ports. */
export class AtomicMounts {
  #buildItem;
  #hosts = new Map();
  #mounted = new WeakSet();
  #users = new WeakMap();
  #disposed = false;

  constructor({buildItem}) {
    if (typeof buildItem !== 'function') throw TypeError('Missing buildItem');
    this.#buildItem = buildItem;
  }

  sync(host,rows,lod) {
    if (this.#disposed) return;
    const {id,root} = host;
    const previous = this.#hosts.get(id);
    const next = new Map();
    const added = [];
    let parts;
    for (const row of rows) {
      if (!root?.isObject3D || row?.hostId !== id || next.has(row.portId)) continue;
      const {portId,node,itemId,instanceId,localMatrix} = row;
      if (!portId || !itemId || !Array.isArray(localMatrix) || localMatrix.length !== 16 ||
          !localMatrix.every(Number.isFinite)) continue;
      if (node != null) parts ??= indexParts(root,this.#mounted);
      const parent = node == null ? root : parts.get(node);
      if (!parent) continue;
      const old = previous?.get(portId);
      if (old && old.parent === parent && old.lod === lod &&
          old.itemId === itemId && old.instanceId === instanceId) {
        if (localMatrix.some((v,i)=>v !== old.localMatrix[i])) {
          old.localMatrix = localMatrix.slice();
          if (old.group) place(old.group,old.localMatrix);
        }
        next.set(portId,old);
      } else {
        const slot = {parent,lod,itemId,instanceId,localMatrix:localMatrix.slice()};
        next.set(portId,slot);
        added.push({slot,row});
      }
    }

    // Publish before calling external builders or disposers. A retired slot never revives.
    if (next.size) this.#hosts.set(id,next);
    else this.#hosts.delete(id);
    if (previous) for (const [key,slot] of previous) {
      if (next.get(key) !== slot) this.#retire(slot);
    }
    for (const {slot,row} of added) if (slot.parent) this.#start(slot,row);
    const pending = [];
    for (const slot of next.values()) if (slot.pending) pending.push(slot.pending);
    if (pending.length === 1) return pending[0];
    if (pending.length) return Promise.all(pending);
  }

  #start(slot,row) {
    // Keep a failed slot empty until its identity, LOD or binding changes.
    let result;
    try {
      result = this.#buildItem(row,slot.lod);
    } catch {
      return;
    }
    if (typeof result?.then !== 'function') return this.#receive(slot,result);
    slot.pending = Promise.resolve(result)
      .then(handle=>this.#receive(slot,handle),()=>{})
      .finally(()=>{ slot.pending = null; });
  }

  #receive(slot,handle) {
    if (!handle || typeof handle !== 'object') return;
    // A shared handle stays live until its last independent instance is gone.
    const users = this.#users.get(handle);
    if (users === 0) return;
    this.#users.set(handle,(users ?? 0) + 1);
    try {
      if (!slot.parent || !handle.group?.isObject3D) return;
      const group = copyItem(handle.group);
      if (!group || !slot.parent) return;
      place(group,slot.localMatrix);
      this.#mounted.add(group);
      slot.group = group;
      slot.handle = handle;
      slot.parent.add(group);
    } catch {
      slot.group?.removeFromParent();
      slot.group = null;
    } finally {
      if (!slot.group) this.#release(handle);
    }
  }

  #release(handle) {
    const remaining = this.#users.get(handle) - 1;
    this.#users.set(handle,remaining);
    if (remaining) return;
    try {
      handle.dispose?.();
    } catch {
      // One faulty builder must not prevent other ports from being released.
    }
  }

  #retire(slot) {
    slot.parent = null;
    if (!slot.group) return;
    slot.group.removeFromParent();
    this.#release(slot.handle);
  }

  unmount(hostId) {
    const slots = this.#hosts.get(hostId);
    if (!slots) return;
    this.#hosts.delete(hostId);
    for (const slot of slots.values()) this.#retire(slot);
  }

  dispose() {
    this.#disposed = true;
    for (const id of this.#hosts.keys()) this.unmount(id);
  }
}
