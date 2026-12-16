import { DeterministicPrngStream } from '../generation/WorldRngStreams.js';
import { DEFAULT_SHADER_QUALITY_TIER, SHADER_QUALITY_TIERS } from '../../engine/ShaderQuality.js';
import { SpatialDomainId } from '../../physics/SurfaceTypes.js';

/** Fixed compile-time GPU uniform slot count for local character brush contacts. */
export const PLANT_BRUSH_CAPACITY = 8;

const MAX_INPUT_BRUSHES = 1024;
const MAX_BRUSH_KEY_LENGTH = 256;
const MAX_BRUSH_RADIUS_M = 1000;
const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const BRUSH_KEYS = new Set(['key', 'position', 'radiusM', 'strength01', 'domainId']);
const VEC3_KEYS = new Set(['x', 'y', 'z']);
const TIER_BRUSH_LIMITS = Object.freeze({
  [SHADER_QUALITY_TIERS.LOW]: 2,
  [SHADER_QUALITY_TIERS.MEDIUM]: 4,
  [SHADER_QUALITY_TIERS.HIGH]: PLANT_BRUSH_CAPACITY,
});

// One vertex chunk for all forms and LODs. Supply the batch's wind clock
// and world velocity. Add the result AFTER the instance and parent transforms
// and BEFORE the view transform. A CPU-heaved instance supplies zero waveY.
const shader = `
attribute vec4 aPlantWind; // height, fixed collar, flexibility, flutter phase
attribute vec4 aPlantSite; // world XZ, floating flag, current surface heave

vec3 plantWindOffset(vec3 localPoint, float seconds, vec3 wind) {
  float floating = aPlantSite.z;
  float heave = floating * aPlantSite.w * smoothstep(-0.04, 0.0, localPoint.y);
  float rise = localPoint.y - aPlantWind.y;
  float span = aPlantWind.x - aPlantWind.y;
  float speed = length(wind);
  if (rise <= 0.0 || span <= 0.0 || speed <= 0.000001 || aPlantWind.z == 0.0)
    return vec3(0.0, heave, 0.0);

  vec3 dir = wind / speed;
  float h = min(rise / span, 1.0);
  float bend = span * aPlantWind.z * h * h * (speed / (speed + 3.0));
  vec2 site = aPlantSite.xy;
  float travel = dot(site, dir.xz) * 0.26 - seconds * 2.08;
  float across = dot(site, vec2(-dir.z, dir.x)) * 0.14;
  float grain = sin(travel + sin(across) * 0.55) * 0.68
              + sin(travel * 1.82 - seconds * 0.64 + 0.75) * 0.32;
  float gust = grain * (0.78 + 0.36 * sin(travel * 0.38 - seconds * 0.45));
  float flutter = sin(seconds * 4.65 + site.x * 2.15 + site.y * 1.85
                    + localPoint.x * 10.5 + localPoint.z * 7.0 + aPlantWind.w - h);
  vec2 sway = dir.xz * (0.08 + gust * 0.068) + vec2(-dir.z, dir.x) * (flutter * 0.013 * h);
  float lift = (1.0 - floating) * (dir.y * 0.025 - abs(gust) * 0.013);
  return vec3(sway.x * bend, heave + lift * bend, sway.y * bend);
}
`;

// Keep this reference in step with the vertex chunk. The travelling bands
// and gust envelope are shared with InstancedMicroFoliage3D. Only fine
// flutter is keyed per plant, so neighbouring crowns still lean together.
function displacement([x, y, z], { seconds, wind, waveY = 0 }, attributes) {
  const [height, collar, flex, phase] = attributes.aPlantWind;
  const [wx, wz, floating] = attributes.aPlantSite;
  // Match the vertex attribute precision even when a fitted root rounds down.
  const localY = Math.fround(y), stem = Math.fround(0.04);
  const t = Math.min(1, Math.max(0, (localY + stem) / stem));
  const heave = floating && t > 0 ? waveY * t * t * (3 - 2 * t) : 0;
  const span = height - collar, rise = localY - collar;
  const speed = Math.hypot(...wind);
  if (rise <= 0 || span <= 0 || speed <= 1e-6 || flex === 0) return [0, heave, 0];

  const dx = wind[0] / speed, dy = wind[1] / speed, dz = wind[2] / speed;
  const h = Math.min(rise / span, 1);
  const bend = span * flex * h * h * (speed / (speed + 3));
  const travel = (wx * dx + wz * dz) * 0.26 - seconds * 2.08;
  const across = (-wx * dz + wz * dx) * 0.14;
  const grain = Math.sin(travel + Math.sin(across) * 0.55) * 0.68
    + Math.sin(travel * 1.82 - seconds * 0.64 + 0.75) * 0.32;
  const gust = grain * (0.78 + 0.36 * Math.sin(travel * 0.38 - seconds * 0.45));
  const flutter = Math.sin(seconds * 4.65 + wx * 2.15 + wz * 1.85 + x * 10.5 + z * 7 + phase - h);
  const along = 0.08 + gust * 0.068, side = flutter * 0.013 * h;
  const lift = (1 - floating) * (dy * 0.025 - Math.abs(gust) * 0.013);
  return [(dx * along - dz * side) * bend, heave + lift * bend, (dz * along + dx * side) * bend];
}

// Leave headroom for squared lengths and phase products in highp floats.
const scalar = n => Number.isFinite(n) && Math.abs(n) <= 1e18;
const point = p => Array.isArray(p) && p.length === 3 && scalar(p[0]) && scalar(p[1]) && scalar(p[2]);
const validFrame = f => f && scalar(f.seconds) && f.seconds >= 0 && point(f.wind) &&
  (f.waveY === undefined || scalar(f.waveY));
const forms = new Set(['tree', 'shrub', 'stump', 'log', 'reed', 'floating']);
const updated = Object.freeze({ ok: true });
const disposed = Object.freeze({ ok: false, reason: 'disposed' });
const fail = reason => Object.freeze({ ok: false, reason });
const isNonEmptyTrimmed = s => typeof s === 'string' && s.length > 0 && s === s.trim();

/**
 * Shared GPU vertex chunk for fixed-capacity local character brush bending.
 * Computed alongside `plantWindOffset` in the vertex shader with zero readback.
 * Roots and collars (`localPoint.y <= aPlantWind.y`) and rigid parts
 * (`aPlantWind.z <= 0.0` or `brushResponse <= 0.0`) always evaluate to zero.
 *
 * Consumed by `PlantBatch.js` in hybrid foliage mode.
 */
export const PLANT_BRUSH_SHADER = `
#define PLANT_MAX_BRUSHES ${PLANT_BRUSH_CAPACITY}
uniform vec4 uPlantBrushPosRadius[PLANT_MAX_BRUSHES]; // world xyz (m), radiusM
uniform vec4 uPlantBrushState[PLANT_MAX_BRUSHES];     // strength01, unused, unused, unused
uniform int uPlantBrushCount;

vec3 plantBrushOffset(vec3 localPoint, vec3 worldPoint, float brushResponse) {
  float rise = localPoint.y - aPlantWind.y;
  float span = aPlantWind.x - aPlantWind.y;
  float flex = aPlantWind.z;
  if (rise <= 0.0 || span <= 0.0 || flex <= 0.0 || brushResponse <= 0.0 || uPlantBrushCount <= 0) {
    return vec3(0.0);
  }
  float h = min(rise / span, 1.0);
  float bendWeight = flex * brushResponse * h * h;
  vec2 totalPush = vec2(0.0);
  for (int i = 0; i < PLANT_MAX_BRUSHES; i++) {
    if (i >= uPlantBrushCount) break;
    vec4 br = uPlantBrushPosRadius[i];
    float strength = uPlantBrushState[i].x;
    float radius = br.w;
    if (radius <= 0.0 || strength <= 0.0) continue;
    vec2 deltaXZ = worldPoint.xz - br.xz;
    float distXZ = length(deltaXZ);
    if (distXZ >= radius) continue;
    float absDy = abs(worldPoint.y - br.y);
    float vert = 1.0 - smoothstep(radius * 0.6 + 0.5, radius * 2.0 + 1.8, absDy);
    if (vert <= 0.0) continue;
    float f = 1.0 - smoothstep(0.0, radius, distXZ);
    vec2 dirXZ = distXZ > 0.0001
      ? deltaXZ / distXZ
      : vec2(cos(aPlantWind.w), sin(aPlantWind.w));
    totalPush += dirXZ * (f * f * vert * strength * radius * bendWeight);
  }
  float maxPush = min(span * 0.72, 1.25);
  float pushLen = length(totalPush);
  if (pushLen > maxPush) {
    totalPush *= maxPush / pushLen;
    pushLen = maxPush;
  }
  float droop = -min(rise * 0.45, (pushLen * pushLen) / max(span * 2.0, 0.25));
  return vec3(totalPush.x, droop, totalPush.y);
}
`;

function smoothstep(edge0, edge1, x) {
  const t = Math.min(1, Math.max(0, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

// Keep in exact step with `PLANT_BRUSH_SHADER` for CPU reference probes.
function brushDisplacement(localPoint, worldPoint, brushResponse, brushes, attributes) {
  const [height, collar, flex, phase] = attributes.aPlantWind;
  const localY = Math.fround(localPoint[1]);
  const rise = localY - collar;
  const span = height - collar;
  if (rise <= 0 || span <= 0 || flex <= 0 || brushResponse <= 0 || !brushes.length) {
    return [0, 0, 0];
  }
  const h = Math.min(rise / span, 1);
  const bendWeight = flex * brushResponse * h * h;
  let pushX = 0;
  let pushZ = 0;
  const limit = Math.min(brushes.length, PLANT_BRUSH_CAPACITY);
  for (let i = 0; i < limit; i += 1) {
    const b = brushes[i];
    const radius = b.radiusM;
    const strength = b.strength01;
    if (!(radius > 0) || !(strength > 0)) continue;
    const dx = worldPoint[0] - b.x;
    const dz = worldPoint[2] - b.z;
    const distXZ = Math.hypot(dx, dz);
    if (distXZ >= radius) continue;
    const absDy = Math.abs(worldPoint[1] - b.y);
    const vert = 1 - smoothstep(radius * 0.6 + 0.5, radius * 2.0 + 1.8, absDy);
    if (vert <= 0) continue;
    const f = 1 - smoothstep(0, radius, distXZ);
    const dirX = distXZ > 0.0001 ? dx / distXZ : Math.cos(phase);
    const dirZ = distXZ > 0.0001 ? dz / distXZ : Math.sin(phase);
    const mag = f * f * vert * strength * radius * bendWeight;
    pushX += dirX * mag;
    pushZ += dirZ * mag;
  }
  const maxPush = Math.min(span * 0.72, 1.25);
  let pushLen = Math.hypot(pushX, pushZ);
  if (pushLen > maxPush) {
    const scale = maxPush / pushLen;
    pushX *= scale;
    pushZ *= scale;
    pushLen = maxPush;
  }
  const droop = -Math.min(rise * 0.45, (pushLen * pushLen) / Math.max(span * 2.0, 0.25));
  return [pushX, droop, pushZ];
}

function isPlainRecord(value) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

function readPlainRecord(value, allowedKeys, invalidReason) {
  if (!isPlainRecord(value)) return fail(invalidReason);
  const out = {};
  for (const key of Reflect.ownKeys(value)) {
    if (typeof key !== 'string') return fail('invalid_field_key');
    if (DANGEROUS_KEYS.has(key)) return fail('dangerous_property');
    const desc = Object.getOwnPropertyDescriptor(value, key);
    if (!desc) return fail(invalidReason);
    if (!Object.hasOwn(desc, 'value')) return fail('accessor_property');
    if (!desc.enumerable) return fail('non_enumerable_property');
    if (!allowedKeys.has(key)) return fail('unknown_field');
    out[key] = desc.value;
  }
  return out;
}

function isDensePlainArray(value) {
  if (!Array.isArray(value) || Object.getPrototypeOf(value) !== Array.prototype) return false;
  if (Reflect.ownKeys(value).length !== value.length + 1) return false;
  for (let i = 0; i < value.length; i += 1) {
    const desc = Object.getOwnPropertyDescriptor(value, i);
    if (!desc || !desc.enumerable || !Object.hasOwn(desc, 'value')) return false;
  }
  return true;
}

/**
 * Resolve the active brush slot limit for a canonical `ShaderQuality` tier,
 * clamped by an optional integer `override` and `PLANT_BRUSH_CAPACITY`.
 *
 * Consumed by `PlantBatch.js`.
 */
export function plantBrushCapacityForTier(tier, override = PLANT_BRUSH_CAPACITY) {
  const key = Object.hasOwn(TIER_BRUSH_LIMITS, tier) ? tier : DEFAULT_SHADER_QUALITY_TIER;
  const tierCap = TIER_BRUSH_LIMITS[key];
  const bound = Number.isSafeInteger(override) ? Math.max(0, Math.min(PLANT_BRUSH_CAPACITY, override)) : PLANT_BRUSH_CAPACITY;
  return Math.min(tierCap, bound);
}

/**
 * Validate, filter to the caller's spatial domain, sort deterministically by
 * distance from `reference` then code-point `key`, and truncate to `capacity`.
 * Each entry is `{ key, position: { x, y, z }, radiusM, strength01, domainId? }`.
 * Never invokes accessors or mutates inputs.
 *
 * Consumed by `PlantBatch.js`.
 */
export function selectPlantBrushes(brushes, {
  reference = { x: 0, y: 0, z: 0 },
  capacity = PLANT_BRUSH_CAPACITY,
  domainId = SpatialDomainId.OVERWORLD,
} = {}) {
  if (!isDensePlainArray(brushes)) return fail('invalid_brushes');
  if (brushes.length > MAX_INPUT_BRUSHES) return fail('too_many_brushes');
  if (!Number.isSafeInteger(domainId)) return fail('invalid_domain');
  const cap = Number.isSafeInteger(capacity) ? Math.max(0, Math.min(PLANT_BRUSH_CAPACITY, capacity)) : 0;
  const refX = scalar(reference?.x) ? reference.x : 0;
  const refY = scalar(reference?.y) ? reference.y : 0;
  const refZ = scalar(reference?.z) ? reference.z : 0;

  const seen = new Set();
  const candidates = [];
  let filteredDomain = 0;
  let totalValid = 0;

  for (let i = 0; i < brushes.length; i += 1) {
    const raw = Object.getOwnPropertyDescriptor(brushes, i).value;
    const rec = readPlainRecord(raw, BRUSH_KEYS, 'invalid_brush');
    if (rec.ok === false) return rec;
    const { key, position, radiusM, strength01, domainId: rawDomain } = rec;
    if (!isNonEmptyTrimmed(key) || key.length > MAX_BRUSH_KEY_LENGTH) return fail('invalid_brush');
    const pos = readPlainRecord(position, VEC3_KEYS, 'invalid_brush');
    if (pos.ok === false) return pos;
    if (!Object.hasOwn(pos, 'x') || !Object.hasOwn(pos, 'y') || !Object.hasOwn(pos, 'z')) {
      return fail('invalid_brush');
    }
    if (!scalar(pos.x) || !scalar(pos.y) || !scalar(pos.z)) return fail('invalid_brush');
    if (typeof radiusM !== 'number' || !Number.isFinite(radiusM) || radiusM < 0 || radiusM > MAX_BRUSH_RADIUS_M) {
      return fail('invalid_brush');
    }
    if (typeof strength01 !== 'number' || !Number.isFinite(strength01) || strength01 < 0 || strength01 > 1) {
      return fail('invalid_brush');
    }
    let entryDomain = domainId;
    if (rawDomain !== undefined) {
      if (typeof rawDomain !== 'number' || !Number.isSafeInteger(rawDomain)) return fail('invalid_brush');
      entryDomain = rawDomain;
    }
    const dedupKey = entryDomain + '\0' + key;
    if (seen.has(dedupKey)) return fail('duplicate_brush_key');
    seen.add(dedupKey);
    totalValid += 1;
    if (entryDomain !== domainId) {
      filteredDomain += 1;
      continue;
    }
    if (radiusM === 0 || strength01 === 0) continue;
    const dist = Math.hypot(pos.x - refX, pos.y - refY, pos.z - refZ);
    candidates.push({
      key,
      x: pos.x === 0 ? 0 : pos.x,
      y: pos.y === 0 ? 0 : pos.y,
      z: pos.z === 0 ? 0 : pos.z,
      radiusM: radiusM === 0 ? 0 : radiusM,
      strength01: strength01 === 0 ? 0 : strength01,
      dist,
    });
  }

  candidates.sort((a, b) => {
    if (a.dist !== b.dist) return a.dist - b.dist;
    return a.key < b.key ? -1 : a.key > b.key ? 1 : 0;
  });

  const truncated = Math.max(0, candidates.length - cap);
  const selected = candidates.slice(0, cap);
  return { ok: true, selected, totalValid, filteredDomain, truncated };
}

/**
 * Pack the two vec4s into the host's instanced buffers. The optional at and
 * contacts come directly from fitPlantRoots for spatial wind and uphill roots.
 * Use fitted local positions for the bed, y=0 for a floating pad. Its upper
 * four centimetres of stem flex with the water down to the minimum bed depth.
 */
export function plantWindBinding(habit, { lod = 0, at = [0, 0, 0], contacts } = {}) {
  const { id, form, heightM, flex, rootOffsets } = habit ?? {};
  if (typeof id !== 'string' || !id.trim() || !forms.has(form) ||
      !scalar(heightM) || Math.fround(heightM) <= 0 || !scalar(flex) || flex < 0 ||
      !Array.isArray(rootOffsets) || !rootOffsets.length || ![0, 1, 2].includes(lod) || !point(at)) {
    throw new TypeError('Invalid plant wind binding');
  }
  if (contacts !== undefined && (!Array.isArray(contacts) || contacts.length !== rootOffsets.length)) {
    throw new TypeError('Expected one contact per root');
  }
  let collar = 0;
  for (let i = 0; i < rootOffsets.length; i++) {
    const root = rootOffsets[i], fitted = contacts === undefined ? root : contacts[i]?.local;
    if (!point(root) || !point(fitted) || root[0] !== fitted[0] || root[2] !== fitted[2]) {
      throw new TypeError('Invalid or misordered root point');
    }
    collar = Math.max(collar, root[1], fitted[1]);
  }
  const phase = new DeterministicPrngStream(id).fork('plant.wind.flutter').nextFloat() * Math.PI * 2;
  const flexibility = form === 'log' || form === 'stump' ? 0 : Math.min(flex, 1);
  const attributes = Object.freeze({
    aPlantWind: new Float32Array([heightM, collar, flexibility, phase]),
    aPlantSite: new Float32Array([at[0], at[2], Number(form === 'floating'), 0]),
  });
  // No per-instance uniform registration, scene nodes, textures or timers.
  // Keep a private snapshot for repeated CPU probes, never retain a host frame.
  const baseY = at[1];
  let current = { seconds: 0, wind: [0, 0, 0], waveY: 0 };
  return {
    lod, attributes, shader,
    update(frame) {
      if (!current) return disposed;
      if (!validFrame(frame)) return { ok: false, reason: 'invalid_frame' };
      current.seconds = frame.seconds;
      for (let i = 0; i < 3; i++) current.wind[i] = frame.wind[i];
      current.waveY = frame.waveY ?? 0;
      attributes.aPlantSite[3] = current.waveY;
      return updated;
    },
    offset(localPoint, frame = current) {
      if (!current) return disposed;
      if (!point(localPoint)) return { ok: false, reason: 'invalid_point' };
      if (!validFrame(frame)) return { ok: false, reason: 'invalid_frame' };
      const base = displacement(localPoint, frame, attributes);
      if (frame.brushes === undefined) return base;
      const response = frame.brushResponse === undefined ? 1 : frame.brushResponse;
      if (typeof response !== 'number' || !Number.isFinite(response) || response < 0 || response > 1) {
        return { ok: false, reason: 'invalid_frame' };
      }
      const worldPoint = frame.worldPoint === undefined
        ? [attributes.aPlantSite[0] + localPoint[0], baseY + localPoint[1], attributes.aPlantSite[1] + localPoint[2]]
        : frame.worldPoint;
      if (!point(worldPoint)) return { ok: false, reason: 'invalid_frame' };
      const sel = selectPlantBrushes(frame.brushes, {
        reference: { x: worldPoint[0], y: worldPoint[1], z: worldPoint[2] },
        capacity: PLANT_BRUSH_CAPACITY,
        domainId: frame.domainId === undefined ? SpatialDomainId.OVERWORLD : frame.domainId,
      });
      if (!sel.ok) return sel;
      const push = brushDisplacement(localPoint, worldPoint, response, sel.selected, attributes);
      return [base[0] + push[0], base[1] + push[1], base[2] + push[2]];
    },
    dispose() {
      current = null;
    },
  };
}
