import { LazyAssetQueue } from '../../assets/LazyAssetQueue.js';
import { ResourceScope } from '../../core/ResourceScope.js';
import { PrototypeLease } from '../../core/asset_runtime/stream/PrototypeLease.js';

const token = s => typeof s === 'string' && s.length > 0 && s.trim() === s;
const triple = p => Array.isArray(p) && p.length === 3 && Array.from(p).every(Number.isFinite);
const fail = reason => ({ ok: false, reason });

function snapshot(site) {
  const { id, kind, center, extent, seed } = site ?? {};
  if (!token(id) || !['arch', 'mesa', 'gorge'].includes(kind) ||
      !Number.isInteger(seed) || seed < 0 || seed > 0xffffffff ||
      !triple(center) || !triple(extent) || !Number.isFinite(Math.hypot(extent[0], extent[2])) ||
      extent.some((n, i) => n <= 0 || !Number.isFinite(Math.abs(center[i]) + n))) return null;
  return { id, kind, center: [...center], seed, extent: [...extent] };
}

/**
 * One scope per live world, even for simultaneous sessions of the same save.
 * build(site, lod, signal) returns a prototype with instantiate() producing a
 * fresh instance handle. Both factories may be async. Both handles follow
 * PrototypeLease ownership (release/dispose, or owned:false for a loan).
 * site.seed is final for all consumers. A legacy volume builder taking a
 * placement with this seed must leave its additional seed argument at zero.
 */
export function createWonderScope({ worldSeed, generatorVersion, build }) {
  if (!token(worldSeed) || !Number.isSafeInteger(generatorVersion) || generatorVersion < 1 ||
      typeof build !== 'function') throw TypeError('Invalid wonder scope');

  const scope = new ResourceScope({ id: 'wonders', sessionId: JSON.stringify([worldSeed, generatorVersion]) });
  const queue = new LazyAssetQueue({ resourceScope: scope, cacheCapacity: 0 });
  const leases = new PrototypeLease({
    scope, queue,
    load(key, signal) {
      const { site, lod } = JSON.parse(key);
      Object.freeze(site.center);
      Object.freeze(site.extent);
      return build(Object.freeze(site), lod, signal);
    },
    instantiate: prototype => prototype.ok === false ? fail(prototype.reason) : prototype.instantiate(),
  });

  async function acquire(site, lod) {
    if (leases.disposed) return fail('disposed');
    if (!(Number.isSafeInteger(lod) && lod >= 0) && !token(lod)) return fail('invalid_lod');
    const request = snapshot(site);
    if (!request) return fail('invalid_site');
    // Snapshot before yielding. The same key also recreates the exact build
    // inputs, so no separate table can retain mutated sites or stale results.
    const key = JSON.stringify({ site: request, lod });
    let lease;
    try {
      lease = await leases.acquire(key, request.id);
      // Disposal can also run between the lease promise and this continuation.
      if (leases.disposed) {
        lease.release();
        return fail('disposed');
      }
      if (lease.instance.ok === false) {
        const { reason } = lease.instance;
        lease.release();
        return fail(token(reason) ? reason : 'build_failed');
      }
      return lease;
    } catch {
      lease?.release();
      return fail(leases.disposed ? 'disposed' : 'build_failed');
    }
  }

  function dispose() {
    if (leases.disposed) return;
    try {
      leases.dispose();
    } finally {
      scope.dispose();
    }
  }

  return Object.freeze({ acquire, dispose });
}
