/**
 * @file src/world/generation/WorldRngStreams.js
 * Six orthogonal deterministic PRNG streams for partitioned world generation
 * (Wave 8 Track B W8-B6-03, contractVersion = 1).
 *
 * Architectural guarantees:
 * 1. Region seeds derive deterministically from
 *    (worldSeed, generatorVersion, domainId, floorId, regionId).
 * 2. Every region splits into 6 strictly isolated PRNG streams:
 *    - terrain: heightfields, erosion, strata, biome boundaries
 *    - settlement: town siting, block topology, plot transforms, roads
 *    - population: resident NPC identities, names, professions, schedules
 *    - economy: trade routes, initial merchant stock, regional price factors
 *    - ecology: fauna/flora habitats, fish shoals, seasonal migration nodes
 *    - encounter: secret clues and rare opportunities (supports host-private isolation)
 * 3. Drawing 100 or 100,000 extra random numbers from any single stream (or forking
 *    sub-streams in arbitrary Worker completion order) NEVER alters any output of
 *    the remaining 5 streams.
 */

import { computeDeterministicHash128 } from '../../core/IdentityIds.js';

export const WORLD_RNG_SCHEMA_VERSION = 1;

export const WORLD_RNG_STREAM_NAMES = Object.freeze([
  'terrain',
  'settlement',
  'population',
  'economy',
  'ecology',
  'encounter',
]);

const VALID_STREAM_SET = new Set(WORLD_RNG_STREAM_NAMES);

export const ENCOUNTER_VISIBILITY_MODES = Object.freeze({
  HOST_AUTHORITATIVE: 'host_authoritative',
  VERIFIED_SERVER: 'verified_server',
  PUBLIC_SHARED: 'public_shared',
  GUEST_REDACTED: 'guest_redacted',
});

function assertNonEmptyString(value, label) {
  if (typeof value !== 'string' || value.trim().length === 0) {
    throw new TypeError(`${label} must be a non-empty string`);
  }
  return value.trim();
}

function assertInteger(value, label, minValue = -Infinity) {
  if (typeof value !== 'number' || !Number.isInteger(value) || value < minValue) {
    const boundMsg = Number.isFinite(minValue) ? ` >= ${minValue}` : '';
    throw new TypeError(`${label} must be an integer${boundMsg}, received ${JSON.stringify(value)}`);
  }
  return value;
}

/**
 * Normalizes and validates the 5-tuple region generation descriptor.
 *
 * @param {object} params
 * @param {string} params.worldSeed
 * @param {number} [params.generatorVersion=1]
 * @param {number} [params.domainId=0]
 * @param {number} [params.floorId=0]
 * @param {string} params.regionId
 */
export function normalizeRegionSeedDescriptor(params) {
  if (!params || typeof params !== 'object') {
    throw new TypeError('Region seed descriptor must be an object');
  }
  const worldSeed = assertNonEmptyString(params.worldSeed, 'worldSeed');
  const generatorVersion = assertInteger(
    params.generatorVersion !== undefined ? params.generatorVersion : 1,
    'generatorVersion',
    1
  );
  const domainId = assertInteger(
    params.domainId !== undefined ? params.domainId : 0,
    'domainId'
  );
  const floorId = assertInteger(
    params.floorId !== undefined ? params.floorId : 0,
    'floorId'
  );
  const regionId = assertNonEmptyString(params.regionId, 'regionId');

  return Object.freeze({
    worldSeed,
    generatorVersion,
    domainId,
    floorId,
    regionId,
  });
}

/**
 * Derives a deterministic 128-bit region seed from
 * `(worldSeed, generatorVersion, domainId, floorId, regionId)`.
 *
 * @param {object} params
 * @returns {string} Canonical prefixed region seed (`rseed_v1_<32-hex>`)
 */
export function deriveRegionSeed(params) {
  const desc = normalizeRegionSeedDescriptor(params);
  const canonicalKey = [
    'cinder:region_seed:v1',
    `ws=${encodeURIComponent(desc.worldSeed)}`,
    `gv=${desc.generatorVersion}`,
    `dom=${desc.domainId}`,
    `fl=${desc.floorId}`,
    `reg=${encodeURIComponent(desc.regionId)}`,
  ].join('|');

  const digest = computeDeterministicHash128(canonicalKey);
  return `rseed_v1_${digest}`;
}

/**
 * Derives an isolated per-stream seed from a `regionSeed` and `streamName`.
 * When `streamName === 'encounter'` and `options.hostEncounterSecret` is supplied,
 * the secret is mixed ONLY into the `encounter` stream so host-private encounters
 * never alter shared terrain, settlement, population, economy, or ecology streams.
 *
 * @param {string} regionSeed
 * @param {string} streamName
 * @param {object} [options]
 * @param {string} [options.hostEncounterSecret]
 * @returns {string}
 */
export function deriveStreamSeed(regionSeed, streamName, options = {}) {
  const cleanRegionSeed = assertNonEmptyString(regionSeed, 'regionSeed');
  const cleanStream = assertNonEmptyString(streamName, 'streamName');
  if (!VALID_STREAM_SET.has(cleanStream)) {
    throw new RangeError(
      `Unknown world RNG stream "${cleanStream}". Expected one of: ${WORLD_RNG_STREAM_NAMES.join(', ')}`
    );
  }

  let secretSegment = 'public';
  if (
    cleanStream === 'encounter' &&
    options &&
    typeof options.hostEncounterSecret === 'string' &&
    options.hostEncounterSecret.trim().length > 0
  ) {
    const secretDigest = computeDeterministicHash128(
      `cinder:encounter_secret:v1|${options.hostEncounterSecret.trim()}`
    );
    secretSegment = `host_secret:${secretDigest}`;
  }

  const digest = computeDeterministicHash128(
    `cinder:rng_stream:v1|region=${cleanRegionSeed}|stream=${cleanStream}|scope=${secretSegment}`
  );
  return `sseed_v1_${cleanStream}_${digest}`;
}

function parseHexTo4x32Lanes(seedMaterial) {
  const hex = computeDeterministicHash128(`cinder:sfc32_init:v1|${seedMaterial}`);
  const a = Number.parseInt(hex.slice(0, 8), 16) >>> 0;
  const b = Number.parseInt(hex.slice(8, 16), 16) >>> 0;
  const c = Number.parseInt(hex.slice(16, 24), 16) >>> 0;
  const d = Number.parseInt(hex.slice(24, 32), 16) >>> 0;
  // Guard against the degenerate all-zero fixed point
  if ((a | b | c | d) === 0) {
    return [0x9e3779b9, 0x243f6a88, 0xb7e15162, 0x8aed2a6b];
  }
  return [a, b, c, d];
}

/**
 * Pure 128-bit state (`sfc32`) deterministic pseudo-random number stream.
 * Zero shared global state; `fork(subKey)` derives a key-addressed child stream
 * WITHOUT advancing the parent stream's counter, guaranteeing complete invariance
 * across out-of-order Web Worker tasks.
 */
export class DeterministicPrngStream {
  /**
   * @param {string} seedString
   * @param {object} [options]
   * @param {string} [options.streamName='custom']
   * @param {boolean} [options.redacted=false]
   */
  constructor(seedString, options = {}) {
    this.seedString = assertNonEmptyString(seedString, 'seedString');
    this.streamName =
      typeof options.streamName === 'string' && options.streamName.trim()
        ? options.streamName.trim()
        : 'custom';
    this.isRedacted = Boolean(options.redacted);

    const [a, b, c, d] = parseHexTo4x32Lanes(this.seedString);
    this._a = a >>> 0;
    this._b = b >>> 0;
    this._c = c >>> 0;
    this._d = d >>> 0;
    this._drawCount = 0;

    // Warm up 16 rounds for thorough state diffusion
    for (let i = 0; i < 16; i += 1) {
      this._stepRaw();
    }
    this._initialState = Object.freeze([this._a, this._b, this._c, this._d]);
  }

  _assertAccessible() {
    if (this.isRedacted) {
      const err = new Error(
        `RNG stream "${this.streamName}" is host-isolated and redacted on non-authoritative guest instances`
      );
      err.code = 'ERR_ENCOUNTER_STREAM_HOST_ONLY';
      throw err;
    }
  }

  _stepRaw() {
    const a = this._a >>> 0;
    const b = this._b >>> 0;
    const c = this._c >>> 0;
    const d = (this._d + 1) >>> 0;
    this._d = d;

    const t = (((a + b) >>> 0) + d) >>> 0;
    this._a = (b ^ (b >>> 9)) >>> 0;
    this._b = (c + (c << 3)) >>> 0;
    this._c = (((c << 21) | (c >>> 11)) + t) >>> 0;
    return t >>> 0;
  }

  get drawCount() {
    return this._drawCount;
  }

  /**
   * Draws an unsigned 32-bit integer in `[0, 4294967295]`.
   * @returns {number}
   */
  nextUint32() {
    this._assertAccessible();
    this._drawCount += 1;
    return this._stepRaw();
  }

  /**
   * Draws a uniform floating-point number in `[0, 1)`.
   * @returns {number}
   */
  nextFloat() {
    return this.nextUint32() / 4294967296;
  }

  /** Alias matching legacy SeededRNG interface. */
  next() {
    return this.nextFloat();
  }

  /** Alias matching legacy SeededRNG interface. */
  float() {
    return this.nextFloat();
  }

  /**
   * Draws a uniform floating-point number in `[min, max)`.
   * @param {number} min
   * @param {number} max
   * @returns {number}
   */
  nextRange(min, max) {
    const lo = Number(min);
    const hi = Number(max);
    if (!Number.isFinite(lo) || !Number.isFinite(hi) || hi < lo) {
      throw new RangeError(`Invalid range [${min}, ${max}]`);
    }
    return lo + (hi - lo) * this.nextFloat();
  }

  range(min, max) {
    return this.nextRange(min, max);
  }

  /**
   * Draws an inclusive integer in `[min, max]`.
   * @param {number} min
   * @param {number} max
   * @returns {number}
   */
  nextInt(min, max) {
    const lo = Math.ceil(Number(min));
    const hi = Math.floor(Number(max));
    if (!Number.isFinite(lo) || !Number.isFinite(hi) || hi < lo) {
      throw new RangeError(`Invalid integer bounds [${min}, ${max}]`);
    }
    const span = hi - lo + 1;
    return lo + Math.floor(this.nextFloat() * span);
  }

  int(min, max) {
    return this.nextInt(min, max);
  }

  /**
   * Draws a boolean with `probability` of returning `true`.
   * @param {number} [probability=0.5]
   * @returns {boolean}
   */
  nextBool(probability = 0.5) {
    const p = Number(probability);
    if (!Number.isFinite(p)) {
      throw new TypeError('probability must be a finite number');
    }
    if (p <= 0) {
      this.nextUint32();
      return false;
    }
    if (p >= 1) {
      this.nextUint32();
      return true;
    }
    return this.nextFloat() < p;
  }

  chance(probability = 0.5) {
    return this.nextBool(probability);
  }

  /**
   * Picks a single item uniformly from a non-empty array.
   * @template T
   * @param {ReadonlyArray<T>} items
   * @returns {T | undefined}
   */
  pick(items) {
    this._assertAccessible();
    if (!Array.isArray(items) || items.length === 0) {
      return undefined;
    }
    const idx = Math.floor(this.nextFloat() * items.length);
    return items[idx];
  }

  /**
   * Picks an item deterministically by non-negative weight.
   * To ensure Worker order invariance, callers with unordered maps should pass
   * items pre-sorted by stable ID or supply `sortById`.
   *
   * @template T
   * @param {ReadonlyArray<T>} items
   * @param {(item: T, index: number) => number} weightFn
   * @returns {T | undefined}
   */
  weightedPick(items, weightFn) {
    this._assertAccessible();
    if (!Array.isArray(items) || items.length === 0) {
      return undefined;
    }
    if (typeof weightFn !== 'function') {
      throw new TypeError('weightFn must be a function');
    }
    let total = 0;
    const weights = new Array(items.length);
    for (let i = 0; i < items.length; i += 1) {
      const w = Math.max(0, Number(weightFn(items[i], i)) || 0);
      weights[i] = w;
      total += w;
    }
    if (total <= 0) {
      return this.pick(items);
    }
    const target = this.nextFloat() * total;
    let acc = 0;
    for (let i = 0; i < items.length; i += 1) {
      acc += weights[i];
      if (target < acc || i === items.length - 1) {
        return items[i];
      }
    }
    return items[items.length - 1];
  }

  /**
   * Returns a new deterministically shuffled shallow copy of `items` (Fisher-Yates).
   * @template T
   * @param {ReadonlyArray<T>} items
   * @returns {T[]}
   */
  shuffle(items) {
    this._assertAccessible();
    if (!Array.isArray(items)) {
      throw new TypeError('shuffle requires an array');
    }
    const copy = items.slice();
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(this.nextFloat() * (i + 1));
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  /**
   * Forks an isolated child stream keyed by `subKey` WITHOUT mutating or advancing
   * this parent stream. Calling `fork('npc_01')` and `fork('npc_02')` in any Worker
   * order yields identical sub-streams and leaves the parent stream untouched.
   *
   * @param {string} subKey
   * @returns {DeterministicPrngStream}
   */
  fork(subKey) {
    const cleanSubKey = assertNonEmptyString(subKey, 'subKey');
    const childSeed = `sseed_fork_${computeDeterministicHash128(
      `cinder:rng_fork:v1|parent=${this.seedString}|sub=${cleanSubKey}`
    )}`;
    return new DeterministicPrngStream(childSeed, {
      streamName: `${this.streamName}:${cleanSubKey}`,
      redacted: this.isRedacted,
    });
  }

  /**
   * Resets the stream back to its post-warmup initial state (`drawCount = 0`).
   */
  reset() {
    [this._a, this._b, this._c, this._d] = this._initialState;
    this._drawCount = 0;
    return this;
  }

  /**
   * Exports a JSON-serializable state snapshot for deterministic pause/resume.
   */
  getState() {
    return Object.freeze({
      seedString: this.seedString,
      streamName: this.streamName,
      isRedacted: this.isRedacted,
      lanes: Object.freeze([this._a, this._b, this._c, this._d]),
      drawCount: this._drawCount,
    });
  }

  /**
   * Restores internal PRNG lanes and draw counter from a prior `getState()` snapshot.
   */
  restoreState(snapshot) {
    if (
      !snapshot ||
      typeof snapshot !== 'object' ||
      !Array.isArray(snapshot.lanes) ||
      snapshot.lanes.length !== 4
    ) {
      throw new TypeError('Invalid PRNG state snapshot');
    }
    this._a = snapshot.lanes[0] >>> 0;
    this._b = snapshot.lanes[1] >>> 0;
    this._c = snapshot.lanes[2] >>> 0;
    this._d = snapshot.lanes[3] >>> 0;
    this._drawCount = Math.max(0, Math.floor(Number(snapshot.drawCount) || 0));
    return this;
  }

  /**
   * Clones this stream at its exact current draw position.
   * @returns {DeterministicPrngStream}
   */
  clone() {
    const copy = new DeterministicPrngStream(this.seedString, {
      streamName: this.streamName,
      redacted: this.isRedacted,
    });
    copy.restoreState(this.getState());
    return copy;
  }
}

/**
 * Creates the canonical 6-stream orthogonal RNG bundle for a world region:
 * `terrain`, `settlement`, `population`, `economy`, `ecology`, and `encounter`.
 *
 * @param {object} regionParams
 * @param {string} regionParams.worldSeed
 * @param {number} [regionParams.generatorVersion=1]
 * @param {number} [regionParams.domainId=0]
 * @param {number} [regionParams.floorId=0]
 * @param {string} regionParams.regionId
 * @param {object} [options]
 * @param {string} [options.hostEncounterSecret] Optional host/server secret isolating `encounter` stream
 * @param {'host_authoritative' | 'verified_server' | 'public_shared' | 'guest_redacted'} [options.encounterVisibility='host_authoritative']
 */
export function createRegionRngStreams(regionParams, options = {}) {
  const descriptor = normalizeRegionSeedDescriptor(regionParams);
  const regionSeed = deriveRegionSeed(descriptor);
  const encounterVisibility =
    options?.encounterVisibility || ENCOUNTER_VISIBILITY_MODES.HOST_AUTHORITATIVE;
  const redactEncounter = encounterVisibility === ENCOUNTER_VISIBILITY_MODES.GUEST_REDACTED;

  const streamMap = {};
  const streamSeeds = {};

  for (const name of WORLD_RNG_STREAM_NAMES) {
    const isEncounter = name === 'encounter';
    const sSeed = deriveStreamSeed(regionSeed, name, {
      hostEncounterSecret: isEncounter ? options?.hostEncounterSecret : undefined,
    });
    streamSeeds[name] = isEncounter && redactEncounter ? 'REDACTED_HOST_PRIVATE_SEED' : sSeed;
    streamMap[name] = new DeterministicPrngStream(sSeed, {
      streamName: name,
      redacted: isEncounter && redactEncounter,
    });
  }

  const streams = Object.freeze(streamMap);
  const frozenSeeds = Object.freeze(streamSeeds);

  return Object.freeze({
    schemaVersion: WORLD_RNG_SCHEMA_VERSION,
    descriptor,
    regionSeed,
    encounterVisibility,
    streamSeeds: frozenSeeds,
    streams,
    terrain: streams.terrain,
    settlement: streams.settlement,
    population: streams.population,
    economy: streams.economy,
    ecology: streams.ecology,
    encounter: streams.encounter,

    /**
     * Retrieves one of the 6 named streams with strict name validation.
     * @param {string} streamName
     * @returns {DeterministicPrngStream}
     */
    getStream(streamName) {
      if (!VALID_STREAM_SET.has(streamName)) {
        throw new RangeError(
          `Unknown world RNG stream "${String(streamName)}". Expected one of: ${WORLD_RNG_STREAM_NAMES.join(', ')}`
        );
      }
      return streams[streamName];
    },

    /**
     * Forks a deterministic entity-scoped sub-stream (e.g. `forkEntityStream('population', 'npc_smith_01')`)
     * without advancing the parent domain stream, guaranteeing Worker execution order invariance.
     *
     * @param {string} streamName
     * @param {string} stableEntityId
     * @returns {DeterministicPrngStream}
     */
    forkEntityStream(streamName, stableEntityId) {
      const parent = this.getStream(streamName);
      return parent.fork(assertNonEmptyString(stableEntityId, 'stableEntityId'));
    },

    /**
     * Returns current draw counts for all 6 streams for audit and telemetry.
     */
    snapshotDrawCounts() {
      return Object.freeze({
        terrain: streams.terrain.drawCount,
        settlement: streams.settlement.drawCount,
        population: streams.population.drawCount,
        economy: streams.economy.drawCount,
        ecology: streams.ecology.drawCount,
        encounter: streams.encounter.drawCount,
      });
    },
  });
}
