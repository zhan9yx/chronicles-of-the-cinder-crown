/**
 * One owner per renderer scope. The key identifies the complete geometry
 * variant, including node, part, LOD, reflection and color interpretation.
 * createGeometry(row) transfers a fresh disposable geometry, or returns
 * {geometry, owned:false} to lend a renderer-managed geometry. A loan must
 * outlive its users. Only owned geometries enter the supplied ResourceScope.
 */
export class BufferOwnership {
  #scope;
  #createGeometry;
  #detach;
  #entries = new Map();
  #disposed = false;

  constructor({scope, createGeometry}) {
    if (typeof scope?.retain !== 'function' || typeof scope.onDispose !== 'function' ||
        typeof createGeometry !== 'function') throw TypeError('Invalid buffer ownership setup');
    if (scope.disposed) throw Error('Buffer scope disposed');
    this.#scope = scope;
    this.#createGeometry = createGeometry;
    this.#detach = scope.onDispose(() => this.dispose());
  }

  #build(row) {
    const result = this.#createGeometry(row);
    const wrapped = result != null && Object.hasOwn(result, 'geometry');
    const geometry = wrapped ? result.geometry : result;
    const owned = wrapped ? result.owned : true;
    if (typeof owned !== 'boolean' || !geometry || typeof geometry !== 'object' ||
        geometry.disposed || (owned && typeof geometry.dispose !== 'function'))
      throw TypeError('Invalid geometry or ownership');

    // The factory may have synchronously closed the session. Roll back the
    // ownership transfer if registration fails, without touching a loan.
    try {
      if (this.#disposed || this.#scope.disposed) throw Error('Buffer owner disposed');
      const handle = owned ? this.#scope.retain(geometry, {kind:'geometry'}) : null;
      return {geometry, handle, users:0};
    } catch (error) {
      if (owned) geometry.dispose();
      throw error;
    }
  }

  acquire(key, row) {
    if (this.#disposed || this.#scope.disposed) throw Error('Buffer owner disposed');
    if (typeof key !== 'string' || !key.trim() || !row || typeof row !== 'object')
      throw TypeError('Expected geometry key and buffer row');
    let entry = this.#entries.get(key);
    if (entry === null) throw Error('Recursive geometry creation for ' + key);
    // A geometry disposal listener can run before the scope's onDispose callback.
    if (entry?.handle?.disposed) throw Error('Geometry already disposed for ' + key);
    if (!entry) {
      this.#entries.set(key, null);
      try {
        entry = this.#build(row);
        this.#entries.set(key, entry);
      } catch (error) {
        this.#entries.delete(key);
        throw error;
      }
    }
    entry.users++;
    let released = false;
    return {
      geometry:entry.geometry,
      release:() => {
        if (released || this.#disposed) return;
        released = true;
        if (--entry.users) return;
        this.#entries.delete(key);
        entry.handle?.release();
      },
    };
  }

  dispose() {
    if (this.#disposed) return;
    this.#disposed = true;
    this.#detach();
    // ResourceScope closes handles first. GPU session scopes run callbacks first.
    for (const entry of this.#entries.values()) {
      if (entry?.handle && !entry.handle.disposed) entry.handle.release();
    }
    this.#entries.clear();
  }
}
