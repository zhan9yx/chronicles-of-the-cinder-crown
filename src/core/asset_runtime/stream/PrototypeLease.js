import { ASSET_LOAD_PRIORITIES, AssetLoadCancelledError } from '../../../assets/LazyAssetQueue.js';

// A factory transfers just its returned handle. In particular, release a retained
// ResourceHandle once, never force-dispose it or walk its geometry and materials.
function releaseHandle(handle) {
  if (!handle || handle.owned===false) return;
  if (typeof handle.release==='function') handle.release();
  else handle.dispose?.();
}

function retire(entry) {
  if (entry.users || entry.creating || !entry.prototype) return;
  const prototype=entry.prototype;
  entry.prototype=null;
  releaseHandle(prototype);
}

function releaseAll(releases) {
  const errors=[];
  for (const release of releases) {
    try { release(); } catch (error) { errors.push(error); }
  }
  if (errors.length) throw new AggregateError(errors,'Failed to release prototype leases');
}

/**
 * Replaces PackWorldHydrator's prototype table for streamed placements.
 * load(key, signal) builds one exact template. instantiate(template, ownerId, key)
 * returns a fresh instance with its own moving nodes and mount lifetime. Both
 * factories may be async. Use owned:false for a borrowed result.
 */
export class PrototypeLease {
  #queue;
  #load;
  #instantiate;
  #namespace;
  #detach;
  #entries=new Map();
  #owners=new Map();
  #instances=new WeakSet();
  #disposed=false;

  constructor({queue,scope,load,instantiate}) {
    if (queue?.disposed || scope?.disposed ||
        ![queue?.enqueue,queue?.cancelByOwner,scope?.onDispose,load,instantiate].every(f=>typeof f==='function'))
      throw TypeError('Invalid prototype dependencies');
    this.#queue=queue;
    this.#load=load;
    this.#instantiate=instantiate;
    this.#namespace=['prototype',scope.sessionId,scope.id];
    this.#detach=scope.onDispose(()=>this.dispose());
  }

  get disposed() { return this.#disposed; }

  #entry(key) {
    let entry=this.#entries.get(key);
    if (!entry) {
      // Even two overlapping sessions with the same scope name must never
      // borrow each other's in-flight result or cancel each other's waiters.
      let n=0, queueKey;
      do { queueKey=JSON.stringify([...this.#namespace,key,n++]); }
      while (this.#queue.isPending?.(queueKey));
      entry={key,queueKey,users:0,creating:0,prototype:null};
      this.#entries.set(key,entry);
    }
    return entry;
  }

  async #build(entry,signal) {
    const prototype=await this.#load(entry.key,signal);
    if (!prototype) throw Error('Missing prototype');
    // LazyAssetQueue drops a result after abort. Reclaim it here, before it
    // reaches the queue, even if the underlying importer ignored the signal.
    if (signal?.aborted || !entry.users) {
      releaseHandle(prototype);
      throw new AssetLoadCancelledError(entry.key);
    }
    entry.prototype=prototype;
    return prototype;
  }

  async acquire(key,ownerId,priority='normal') {
    if (this.#disposed) throw Error('PrototypeLease disposed');
    if (![key,ownerId].every(id=>typeof id==='string' && id.trim()===id && id.length) ||
        !ASSET_LOAD_PRIORITIES.includes(priority)) throw TypeError('Invalid prototype request');
    const entry=this.#entry(key);
    const owner=this.#owners.get(ownerId) ?? new Set();
    this.#owners.set(ownerId,owner);
    entry.users++;
    let closed=false, waiting=false, instance=null;
    const release=()=>{
      if (closed) return;
      closed=true;
      owner.delete(release);
      if (!owner.size) this.#owners.delete(ownerId);
      entry.users--;
      if (!entry.users) this.#entries.delete(key);
      try {
        if (waiting) this.#queue.cancelByOwner(ownerId,{key:entry.queueKey});
        if (instance) {
          this.#instances.delete(instance);
          releaseHandle(instance);
        }
      } finally {
        instance=null;
        retire(entry);
      }
    };
    owner.add(release);
    try {
      if (!entry.prototype) {
        // Give the queue one waiter per acquisition for promotion and selective
        // cancellation. Its LRU must never retain a released prototype.
        waiting=true;
        try {
          await this.#queue.enqueue(entry.queueKey,signal=>this.#build(entry,signal),
            {priority,ownerId,bypassCache:true});
        } finally { waiting=false; }
      }
      if (closed) throw new AssetLoadCancelledError(key);
      // An instance factory may synchronously unload its owner, or finish
      // asynchronously after disposal. Keep the template alive until it exits.
      entry.creating++;
      try {
        const result=await this.#instantiate(entry.prototype,ownerId,key);
        if (!result || typeof result!=='object' || result===entry.prototype || this.#instances.has(result))
          throw TypeError('Expected an independent instance');
        if (closed) {
          releaseHandle(result);
          throw new AssetLoadCancelledError(key);
        }
        instance=result;
        this.#instances.add(instance);
        return {instance,release};
      } finally {
        entry.creating--;
        retire(entry);
      }
    } catch (error) {
      release();
      throw error;
    }
  }

  releaseOwner(ownerId) {
    const owner=this.#owners.get(ownerId);
    if (owner) releaseAll([...owner]);
  }

  dispose() {
    if (this.#disposed) return;
    this.#disposed=true;
    this.#detach?.();
    releaseAll([...this.#owners.values()].flatMap(owner=>[...owner]));
  }
}
