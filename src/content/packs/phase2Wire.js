/**
 * @file src/content/packs/phase2Wire.js
 * Lazy zero-eager-build override helper wiring Phase 2 S2/S4/S5 asset modules
 * into existing pack descriptors while preserving contract fields, budgetVariant,
 * and lazy pack chunking.
 */

import { Euler, Quaternion } from 'three';
import { MASTER, upgrade } from '../../core/VoxelV3SurfaceCraft.js';
import { actionNames } from '../../core/creature_motion/CreatureActions.js';
import { locomotors, motionDNA } from '../../core/creature_motion/CreatureMotionDNA.js';
import { readWaterLayout } from '../../core/water/WaterLayout.js';
import { BASE_CLASS_REGISTRY_METHODS } from './PackLoader.js';

function bindScopeDispose(handle, ctx) {
  if (handle && typeof handle.dispose === 'function' && ctx?.scope && typeof ctx.scope.onDispose === 'function') {
    const dispose = handle.dispose.bind(handle);
    const cancel = ctx.scope.onDispose(dispose);
    handle.dispose = () => {
      cancel?.();
      dispose();
    };
  }
  return handle;
}

function validBounds(b) {
  return (
    b &&
    b.min &&
    b.max &&
    Number.isFinite(b.min.x) &&
    Number.isFinite(b.min.y) &&
    Number.isFinite(b.min.z) &&
    Number.isFinite(b.max.x) &&
    Number.isFinite(b.max.y) &&
    Number.isFinite(b.max.z) &&
    b.max.x > b.min.x &&
    b.max.y > b.min.y &&
    b.max.z > b.min.z
  );
}

function spanFromBounds(b, vs) {
  const step = vs > 0 ? vs : 0.02;
  return [
    Math.max(1, Math.round((b.max.x - b.min.x) / step)),
    Math.max(1, Math.round((b.max.y - b.min.y) / step)),
    Math.max(1, Math.round((b.max.z - b.min.z) / step)),
  ];
}

function rescaleColliders(entry, bounds) {
  if (!Array.isArray(entry.colliders) || !validBounds(entry.bounds) || !validBounds(bounds)) {
    return entry.colliders;
  }
  const scalePoint = (p) =>
    Object.freeze(
      Object.fromEntries(
        ['x', 'y', 'z'].map((k) => {
          const oldSpan = entry.bounds.max[k] - entry.bounds.min[k];
          const ratio = oldSpan > 1e-6 ? (p[k] - entry.bounds.min[k]) / oldSpan : 0;
          return [k, +(bounds.min[k] + ratio * (bounds.max[k] - bounds.min[k])).toFixed(5)];
        })
      )
    );
  return Object.freeze(
    entry.colliders.map((c) =>
      c?.bounds ? Object.freeze({ ...c, bounds: Object.freeze({ min: scalePoint(c.bounds.min), max: scalePoint(c.bounds.max) }) }) : c
    )
  );
}

const KINETIC_MODE_ALIASES = Object.freeze({
  pendulum: Object.freeze({ mode: 'oscillate' }),
  swing: Object.freeze({ mode: 'oscillate' }),
  spin: Object.freeze({ mode: 'rotate' }),
  hinge: Object.freeze({ mode: 'actuator', travel: 'rotate' }),
  slide: Object.freeze({ mode: 'actuator', travel: 'slide' }),
  translate: Object.freeze({ mode: 'actuator', travel: 'slide' }),
});
const VALID_KINETIC_MODES = new Set(['rotate', 'oscillate', 'clock', 'gear', 'actuator', 'wind']);

const AXIS_MAP = Object.freeze({
  x: Object.freeze([1, 0, 0]),
  y: Object.freeze([0, 1, 0]),
  z: Object.freeze([0, 0, 1]),
  '-x': Object.freeze([-1, 0, 0]),
  '-y': Object.freeze([0, -1, 0]),
  '-z': Object.freeze([0, 0, -1]),
});

function toVec3(v) {
  if (typeof v === 'string') return AXIS_MAP[v.trim().toLowerCase()] ?? null;
  if (Array.isArray(v) && v.length === 3 && v.every(Number.isFinite)) return Object.freeze([v[0], v[1], v[2]]);
  if (v && typeof v === 'object' && [v.x, v.y, v.z].every(Number.isFinite)) return Object.freeze([v.x, v.y, v.z]);
  return null;
}

function normalizeKineticParts(parts) {
  if (!Array.isArray(parts) || parts.length === 0) return parts;
  const seen = new Set();
  const out = [];
  for (const p of parts) {
    if (!p || typeof p !== 'object' || typeof p.node !== 'string' || !p.node || seen.has(p.node)) continue;
    seen.add(p.node);
    const alias = KINETIC_MODE_ALIASES[p.mode];
    const mode = alias ? alias.mode : VALID_KINETIC_MODES.has(p.mode) ? p.mode : 'actuator';
    const next = { ...p, mode };
    const axis = toVec3(p.axis);
    next.axis = axis && axis[0] * axis[0] + axis[1] * axis[1] + axis[2] * axis[2] >= 1e-10 ? axis : AXIS_MAP.y;
    if (p.pivot !== undefined) {
      const piv = toVec3(p.pivot);
      if (piv) next.pivot = piv;
      else delete next.pivot;
    }
    if (next.speed === undefined && Number.isFinite(p.speedRadPerSec ?? p.speedMetersPerSec)) {
      next.speed = p.speedRadPerSec ?? p.speedMetersPerSec;
    }
    if (next.amplitude === undefined) {
      const span =
        Number.isFinite(p.maxAngleRad) && Number.isFinite(p.minAngleRad)
          ? Math.max(Math.abs(p.maxAngleRad), Math.abs(p.minAngleRad))
          : Number.isFinite(p.maxOffset) && Number.isFinite(p.minOffset)
            ? p.maxOffset - p.minOffset
            : undefined;
      if (Number.isFinite(span) && span !== 0) next.amplitude = span;
    }
    if (!Number.isFinite(next.phase ?? 0)) delete next.phase;
    if (!Number.isFinite(next.amplitude ?? 1)) delete next.amplitude;
    if (!Number.isFinite(next.speed ?? 1)) delete next.speed;
    if (alias?.travel && next.travel === undefined) next.travel = alias.travel;
    if (mode !== 'actuator') {
      delete next.travel;
      delete next.cycleSeconds;
    } else {
      if (next.travel !== undefined && next.travel !== 'slide' && next.travel !== 'rotate') delete next.travel;
      if (next.cycleSeconds !== undefined && !(Number.isFinite(next.cycleSeconds) && next.cycleSeconds > 0)) {
        delete next.cycleSeconds;
      }
    }
    if (next.wind !== undefined && mode !== 'wind' && mode !== 'rotate') delete next.wind;
    if (mode === 'wind' && next.wind !== true) next.wind = true;
    out.push(Object.freeze(next));
  }
  return Object.freeze(out);
}

const SHEET_COMMON_KEYS = ['position', 'size', 'rotation', 'tint', 'id', 'name', 'axis', 'rotationY', 'rotY', 'color'];
const GLASS_PANE_KEYS = new Set([...SHEET_COMMON_KEYS, 'opacity']);
const CLOTH_PART_KEYS = new Set([...SHEET_COMMON_KEYS, 'pin', 'pinnedEdge', 'amplitude', 'phase', 'kind', 'continuous']);
const _Q_ORIG = new Quaternion();
const _Q_TURN_Y = new Quaternion().setFromAxisAngle({ x: 0, y: 1, z: 0 }, Math.PI / 2);
const _Q_TURN_X = new Quaternion().setFromAxisAngle({ x: 1, y: 0, z: 0 }, -Math.PI / 2);
const _E_TMP = new Euler(0, 0, 0, 'XYZ');

function composeSheetRotation(p, turnQuat) {
  let rx = 0;
  let ry = 0;
  let rz = 0;
  if (Array.isArray(p.rotation) && p.rotation.length === 3 && p.rotation.every(Number.isFinite)) {
    [rx, ry, rz] = p.rotation;
  } else if (Number.isFinite(p.rotationY ?? p.rotY)) {
    ry = p.rotationY ?? p.rotY;
  } else if (p.axis === 'x') {
    ry = Math.PI / 2;
  }
  if (!turnQuat) return [rx, ry, rz];
  _E_TMP.set(rx, ry, rz, 'XYZ');
  _Q_ORIG.setFromEuler(_E_TMP).multiply(turnQuat);
  _E_TMP.setFromQuaternion(_Q_ORIG, 'XYZ');
  return [+_E_TMP.x.toFixed(6), +_E_TMP.y.toFixed(6), +_E_TMP.z.toFixed(6)];
}

function normalizeSheetParts(parts, isCloth) {
  if (!Array.isArray(parts) || parts.length === 0) return parts;
  const allowed = isCloth ? CLOTH_PART_KEYS : GLASS_PANE_KEYS;
  let changed = false;
  const out = [];
  for (const p of parts) {
    if (!p || typeof p !== 'object' || Array.isArray(p)) {
      changed = true;
      continue;
    }
    const keys = Object.keys(p);
    const hasExtra = keys.some((k) => !allowed.has(k));
    const isVec3Size = Array.isArray(p.size) && p.size.length === 3 && p.size.every(Number.isFinite);
    if (!hasExtra && !isVec3Size) {
      out.push(p);
      continue;
    }
    changed = true;
    const next = {};
    for (const k of keys) {
      if (allowed.has(k)) next[k] = p[k];
    }
    if (isVec3Size) {
      const [dx, dy, dz] = p.size;
      if (dz <= dx && dz <= dy) {
        next.size = Object.freeze([dx, dy]);
      } else if (dx <= dy && dx <= dz) {
        next.size = Object.freeze([dz, dy]);
        next.rotation = Object.freeze(composeSheetRotation(p, _Q_TURN_Y));
        delete next.axis;
        delete next.rotationY;
        delete next.rotY;
      } else {
        next.size = Object.freeze([dx, dz]);
        next.rotation = Object.freeze(composeSheetRotation(p, _Q_TURN_X));
        delete next.axis;
        delete next.rotationY;
        delete next.rotY;
      }
    }
    out.push(Object.freeze(next));
  }
  return changed ? Object.freeze(out) : parts;
}

function sanitizeWaterId(raw, fallback, used) {
  let base = typeof raw === 'string' ? raw.toLowerCase().replace(/[^a-z0-9_]+/g, '_').replace(/^_+/, '') : '';
  if (!base || !/^[a-z]/.test(base)) base = `${fallback}_${base || used.size + 1}`;
  let cand = base;
  let n = 2;
  while (used.has(cand)) {
    cand = `${base}_${n}`;
    n += 1;
  }
  used.add(cand);
  return cand;
}

function rectOutline(minX, maxX, minZ, maxZ) {
  if (![minX, maxX, minZ, maxZ].every(Number.isFinite) || maxX <= minX + 1e-4 || maxZ <= minZ + 1e-4) return null;
  const r = (v) => +v.toFixed(5);
  return [
    [r(minX), r(minZ)],
    [r(maxX), r(minZ)],
    [r(maxX), r(maxZ)],
    [r(minX), r(maxZ)],
  ];
}

function regularPolyOutline(cx, cz, radius, sides = 8) {
  if (![cx, cz, radius].every(Number.isFinite) || radius <= 1e-4) return null;
  const pts = [];
  for (let i = 0; i < sides; i += 1) {
    const a = ((i + 0.5) * Math.PI * 2) / sides;
    pts.push([+(cx + radius * Math.cos(a)).toFixed(5), +(cz + radius * Math.sin(a)).toFixed(5)]);
  }
  return pts;
}

function extractPoolOutline(b) {
  if (Array.isArray(b.outlineXZ) && b.outlineXZ.length >= 3) {
    return b.outlineXZ.map((pt) => (Array.isArray(pt) && pt.length === 2 ? [+pt[0], +pt[1]] : null)).filter(Boolean);
  }
  if (Number.isFinite(b.minX) && Number.isFinite(b.maxX) && Number.isFinite(b.minZ) && Number.isFinite(b.maxZ)) {
    return rectOutline(b.minX, b.maxX, b.minZ, b.maxZ);
  }
  if (b.bounds && Number.isFinite(b.bounds.minX) && Number.isFinite(b.bounds.maxX)) {
    return rectOutline(b.bounds.minX, b.bounds.maxX, b.bounds.minZ, b.bounds.maxZ);
  }
  if (Array.isArray(b.min) && b.min.length === 3 && Array.isArray(b.max) && b.max.length === 3) {
    return rectOutline(b.min[0], b.max[0], b.min[2], b.max[2]);
  }
  if (b.boundsMeters?.min && b.boundsMeters?.max) {
    return rectOutline(b.boundsMeters.min.x, b.boundsMeters.max.x, b.boundsMeters.min.z, b.boundsMeters.max.z);
  }
  const c = Array.isArray(b.center) ? b.center : null;
  const cx = c ? c[0] : b.center?.x;
  const cz = c ? (c.length === 3 ? c[2] : c[1]) : b.center?.z;
  if (Number.isFinite(cx) && Number.isFinite(cz)) {
    if (Array.isArray(b.halfExtents) && b.halfExtents.length >= 2) {
      const hx = b.halfExtents[0];
      const hz = b.halfExtents.length === 3 ? b.halfExtents[2] : b.halfExtents[1];
      return rectOutline(cx - hx, cx + hx, cz - hz, cz + hz);
    }
    const rad = b.innerRadiusMeters ?? b.radiusMeters ?? b.radius ?? b.outerRadiusMeters;
    if (Number.isFinite(rad)) {
      const sides = b.shape === 'hexagon' ? 6 : b.shape === 'circle' ? 12 : 8;
      return regularPolyOutline(cx, cz, rad, sides);
    }
  }
  return null;
}

function poolCentroid(outline) {
  let sx = 0;
  let sz = 0;
  for (const [x, z] of outline) {
    sx += x;
    sz += z;
  }
  return [sx / outline.length, sz / outline.length];
}

function tryAcceptFlow(pool, cand) {
  try {
    readWaterLayout({ version: 2, pools: [pool], flows: [cand] });
    return true;
  } catch (_err) {
    return false;
  }
}

function normalizeWaterLayout(raw) {
  if (!raw || typeof raw !== 'object') return null;
  try {
    readWaterLayout(raw);
    return raw;
  } catch (_err) {
    // Convert authoring shorthand (basins/spouts/from-to flows/scalar spanXZ) to strict v2 input shape.
  }
  const srcPools = Array.isArray(raw.pools) ? raw.pools : Array.isArray(raw.basins) ? raw.basins : [];
  if (!srcPools.length) return null;
  const usedIds = new Set();
  const pools = [];
  const rawIdToPool = new Map();
  for (const b of srcPools) {
    if (!b || typeof b !== 'object') continue;
    const outlineXZ = extractPoolOutline(b);
    if (!outlineXZ || outlineXZ.length < 3) continue;
    const bottomY = b.bottomY ?? b.floorY ?? b.basinFloorY ?? b.min?.[1] ?? b.boundsMeters?.min?.y;
    const rimY = b.rimY ?? b.rimTopY ?? b.max?.[1] ?? b.boundsMeters?.max?.y;
    let levelY = b.levelY ?? b.surfaceY ?? b.waterSurfaceY ?? b.waterLevelY;
    if (![bottomY, rimY, levelY].every(Number.isFinite) || rimY <= bottomY + 1e-4) continue;
    if (!(bottomY < levelY && levelY < rimY)) {
      levelY = +(bottomY + (rimY - bottomY) * 0.72).toFixed(5);
    }
    const maxWave = Math.min((levelY - bottomY) * 0.25, (rimY - levelY) * 0.25);
    const waveM = +Math.max(0, Math.min(Number.isFinite(b.waveM) ? b.waveM : 0.015, maxWave)).toFixed(5);
    const id = sanitizeWaterId(b.id, 'pool', usedIds);
    const pool = { id, outlineXZ, bottomY, levelY, rimY, waveM };
    try {
      readWaterLayout({ version: 2, pools: [pool], flows: [] });
      pools.push(pool);
      rawIdToPool.set(b.id ?? id, pool);
      rawIdToPool.set(id, pool);
    } catch (_poolErr) {
      // Skip degenerate basin.
    }
  }
  if (!pools.length) return null;

  const flows = [];
  const srcFlows = Array.isArray(raw.flows) ? raw.flows : [];
  for (const f of srcFlows) {
    if (!f || typeof f !== 'object') continue;
    if (['jet', 'pour', 'cascade'].includes(f.kind) && Array.isArray(f.source) && Array.isArray(f.landingXZ)) {
      const pool = rawIdToPool.get(f.receiver);
      if (!pool) continue;
      const cand = {
        id: sanitizeWaterId(f.id, 'flow', usedIds),
        kind: f.kind,
        source: f.source.slice(0, 3),
        receiver: pool.id,
        landingXZ: f.landingXZ.slice(0, 2),
        widthM: Number.isFinite(f.widthM) && f.widthM > 0 ? f.widthM : 0.2,
      };
      if (f.kind === 'jet' && Number.isFinite(f.apexY)) cand.apexY = f.apexY;
      if (f.kind === 'cascade') {
        if (Array.isArray(f.spanXZ) && f.spanXZ.length === 2 && f.spanXZ.every(Number.isFinite)) {
          const len = Math.hypot(f.spanXZ[0], f.spanXZ[1]);
          cand.spanXZ = len > 1e-6 ? [f.spanXZ[0] / len, f.spanXZ[1] / len] : [1, 0];
        } else {
          const dx = cand.landingXZ[0] - cand.source[0];
          const dz = cand.landingXZ[1] - cand.source[2];
          const len = Math.hypot(dx, dz);
          cand.spanXZ = len > 1e-6 ? [-dz / len, dx / len] : [1, 0];
        }
      }
      if (tryAcceptFlow(pool, cand)) flows.push(cand);
    } else if (Array.isArray(f.from) && f.from.length === 3 && Array.isArray(f.to) && f.to.length === 3) {
      const targetXZ = [f.to[0], f.to[2]];
      for (const pool of pools) {
        if (f.to[1] <= pool.levelY + pool.waveM + 0.05) continue;
        const cand = {
          id: sanitizeWaterId(f.id, 'flow', usedIds),
          kind: 'pour',
          source: f.to.slice(0, 3),
          receiver: pool.id,
          landingXZ: targetXZ,
          widthM: Number.isFinite(f.widthM) && f.widthM > 0 ? Math.min(f.widthM, 0.45) : 0.2,
        };
        if (tryAcceptFlow(pool, cand)) {
          flows.push(cand);
          break;
        }
      }
    }
  }
  const srcSpouts = Array.isArray(raw.spouts) ? raw.spouts : [];
  for (const s of srcSpouts) {
    if (!s || typeof s !== 'object' || !Array.isArray(s.position) || s.position.length !== 3) continue;
    const pool = rawIdToPool.get(s.target ?? s.receiver);
    if (!pool || s.position[1] <= pool.levelY + pool.waveM + 0.02) continue;
    const [cx, cz] = poolCentroid(pool.outlineXZ);
    const id = sanitizeWaterId(s.id, 'spout', usedIds);
    const base = { id, kind: 'pour', source: s.position.slice(0, 3), receiver: pool.id, widthM: 0.12 };
    const candidates = [
      [s.position[0], s.position[2]],
      [(s.position[0] + cx) * 0.5, (s.position[2] + cz) * 0.5],
      [cx, cz],
    ];
    for (const landingXZ of candidates) {
      const cand = { ...base, landingXZ };
      if (tryAcceptFlow(pool, cand)) {
        flows.push(cand);
        break;
      }
    }
  }

  const result = { version: 2, pools, flows };
  try {
    readWaterLayout(result);
    return Object.freeze(result);
  } catch (_err) {
    const fallback = { version: 2, pools, flows: [] };
    try {
      readWaterLayout(fallback);
      return Object.freeze(fallback);
    } catch (_err2) {
      return null;
    }
  }
}

function wireCraftEntry(entry, cfg) {
  const { mod, vs, span, bounds: cfgBounds, kineticParts: cfgKp, furnishingMeta: cfgFm, interactionSockets: cfgSock, articulations: cfgArt } = cfg;
  const def = mod.default;
  const rawBuild = typeof mod.build === 'function' ? mod.build : typeof def?.build === 'function' ? def.build : null;
  if (!rawBuild) return entry;

  const baseEntry = entry.budgetVariant ?? entry;
  const useVs = vs > 0 ? vs : entry.budget?.voxelSizeMeters ?? 0.02;
  const useSpan = Array.isArray(span) && span.length === 3 ? span : validBounds(cfgBounds) ? spanFromBounds(cfgBounds, useVs) : [32, 32, 32];

  const modWaterLayout = normalizeWaterLayout(mod.waterLayout ?? def?.waterLayout ?? null);
  const modClothParts = normalizeSheetParts(mod.clothParts ?? def?.clothParts ?? null, true);
  const modGlassPanes = normalizeSheetParts(mod.glassPanes ?? def?.glassPanes ?? null, false);
  const modAtomic = mod.atomicSpec ?? def?.atomicSpec ?? null;
  const modFurn = mod.furnishingMeta ?? def?.furnishingMeta ?? cfgFm ?? null;
  const modSpec = mod.spec ?? def?.spec ?? null;
  const modFacade = mod.facadePlan ?? def?.facadePlan ?? null;
  const modInterior = mod.interiorMeta ?? def?.interiorMeta ?? null;
  const modFacilities = mod.facilities ?? def?.facilities ?? null;
  const modKinetic = mod.kineticMetadata ?? def?.kineticMetadata ?? null;
  const modKineticParts = mod.kineticParts ?? def?.kineticParts ?? cfgKp ?? null;
  const modBuilding = mod.buildingMeta ?? def?.buildingMeta ?? null;

  const buildFn = (id, ctx = {}) => {
    let handle = rawBuild(id, ctx);
    if (!handle || (!handle.stats && !handle.object3D && !handle.buffers)) {
      handle = rawBuild(ctx);
    }
    if (handle) {
      handle.craftTier = MASTER;
      if (modAtomic && !handle.atomicSpec) handle.atomicSpec = modAtomic;
      if (handle.waterLayout) {
        const normWater = normalizeWaterLayout(handle.waterLayout);
        if (normWater) handle.waterLayout = normWater;
        else delete handle.waterLayout;
      } else if (modWaterLayout) {
        handle.waterLayout = modWaterLayout;
      }
      if (handle.waterLayout && handle.waterFeatures) delete handle.waterFeatures;
      if (Array.isArray(handle.clothParts) && handle.clothParts.length) {
        handle.clothParts = normalizeSheetParts(handle.clothParts, true);
      } else if (Array.isArray(modClothParts) && modClothParts.length) {
        handle.clothParts = modClothParts;
      }
      if (Array.isArray(handle.glassPanes) && handle.glassPanes.length) {
        handle.glassPanes = normalizeSheetParts(handle.glassPanes, false);
      } else if (Array.isArray(modGlassPanes) && modGlassPanes.length) {
        handle.glassPanes = modGlassPanes;
      }
      if (Array.isArray(handle.kineticParts) && handle.kineticParts.length) {
        handle.kineticParts = normalizeKineticParts(handle.kineticParts);
      }
    }
    return handle;
  };

  const upgraded = upgrade(baseEntry, buildFn, useVs, useSpan);
  const outBounds = validBounds(cfgBounds) ? cfgBounds : upgraded.bounds;
  const outColliders = validBounds(cfgBounds) ? rescaleColliders(baseEntry, cfgBounds) : upgraded.colliders;
  const mergedFurn =
    modFurn || cfgSock || cfgArt
      ? Object.freeze({
          ...(upgraded.furnishingMeta ?? {}),
          ...(modFurn ?? {}),
          ...(cfgSock && !modFurn?.interactionSockets ? { interactionSockets: cfgSock } : {}),
          ...(cfgArt && !modFurn?.articulations ? { articulations: cfgArt } : {}),
          ...(outColliders ? { colliders: outColliders } : {}),
          heightM: +(outBounds.max.y - outBounds.min.y).toFixed(5),
        })
      : upgraded.furnishingMeta;

  const out = {
    ...upgraded,
    bounds: outBounds,
    ...(outColliders ? { colliders: outColliders } : {}),
    budgetVariant: baseEntry,
    allowSubmergedBelowZero: outBounds.min.y < 0 ? true : false,
    ...(modBuilding ? { buildingMeta: modBuilding } : {}),
    ...(modSpec ? { spec: modSpec } : {}),
    ...(modFacade ? { facadePlan: modFacade } : {}),
    ...(modInterior ? { interiorMeta: modInterior } : {}),
    ...(modFacilities ? { facilities: modFacilities } : {}),
    ...(modKinetic ? { kineticMetadata: modKinetic } : {}),
    ...(Array.isArray(modKineticParts) && modKineticParts.length
      ? { kineticParts: normalizeKineticParts(modKineticParts) }
      : {}),
    ...(modAtomic && modAtomic.version === 1 ? { atomicSpec: modAtomic } : {}),
    ...(mergedFurn ? { furnishingMeta: mergedFurn } : {}),
    ...(mergedFurn?.interactionSockets ? { interactionSockets: mergedFurn.interactionSockets } : {}),
    ...(Array.isArray(modClothParts) && modClothParts.length ? { clothParts: modClothParts } : {}),
    ...(Array.isArray(modGlassPanes) && modGlassPanes.length ? { glassPanes: modGlassPanes } : {}),
    ...(modWaterLayout ? { waterLayout: modWaterLayout } : {}),
  };
  if (out.waterLayout) delete out.waterFeatures;
  return Object.freeze(out);
}

function wireCreatureEntry(entry, cfg) {
  const { mod, vs, bounds: cfgBounds } = cfg;
  const def = mod.default && typeof mod.default === 'object' ? mod.default : {};
  const rawBuildVisual =
    typeof mod.buildVisual === 'function'
      ? mod.buildVisual
      : typeof def.buildVisual === 'function'
        ? def.buildVisual
        : typeof mod.build === 'function'
          ? mod.build
          : null;
  if (!rawBuildVisual) return entry;

  const baseEntry = entry.budgetVariant ?? entry;
  const useBounds = validBounds(def.bounds) ? def.bounds : validBounds(cfgBounds) ? cfgBounds : entry.bounds;
  const useVs = mod.VOXEL_SIZE ?? vs ?? def.budget?.voxelSizeMeters ?? entry.budget?.voxelSizeMeters;
  const useColliders = rescaleColliders(baseEntry, useBounds);
  const createInstance =
    typeof entry.createInstance === 'function'
      ? entry.createInstance
      : typeof mod.createInstance === 'function'
        ? mod.createInstance
        : typeof def.createInstance === 'function'
          ? def.createInstance
          : undefined;

  const modActions = mod.AVAILABLE_ACTIONS ?? def.availableActions;
  const rawMergedActions = [
    ...(Array.isArray(entry.availableActions) ? entry.availableActions : []),
    ...(Array.isArray(modActions) ? modActions : []),
  ].filter((k) => typeof k === 'string' && Object.hasOwn(actionNames, k));
  const mergedActions = rawMergedActions.length ? Object.freeze([...new Set(rawMergedActions)]) : undefined;

  const modMotion = mod.MOTION_PROFILE ?? def.motionProfile;
  let useMotion = entry.motionProfile;
  if (modMotion && typeof modMotion === 'object' && Object.hasOwn(locomotors, modMotion.archetype)) {
    const familyOk = !entry.creatureFamily || !entry.motionProfile?.archetype || modMotion.archetype === entry.motionProfile.archetype;
    if (familyOk) {
      try {
        motionDNA(modMotion);
        useMotion = modMotion;
      } catch (_err) {
        useMotion = entry.motionProfile;
      }
    }
  }

  const out = {
    ...entry,
    craftTier: MASTER,
    bounds: useBounds,
    ...(useColliders ? { colliders: useColliders } : {}),
    budgetVariant: baseEntry,
    ...(useVs ? { budget: Object.freeze({ ...(entry.budget ?? {}), voxelSizeMeters: useVs }) } : {}),
    ...(entry.creatureMeta
      ? {
          creatureMeta: Object.freeze({
            ...entry.creatureMeta,
            ...(useColliders ? { colliders: useColliders } : {}),
            ...(useVs ? { voxelSizeMeters: useVs } : {}),
          }),
        }
      : {}),
    ...(useMotion ? { motionProfile: useMotion } : {}),
    ...(mergedActions ? { availableActions: mergedActions } : {}),
    ...(mod.MOTION_FIT ?? def.motionFit ? { motionFit: mod.MOTION_FIT ?? def.motionFit } : {}),
    ...(def.rigSchema ? { rigSchema: def.rigSchema } : {}),
    ...(def.variantMatrix ?? mod.VARIANT_MATRIX ? { variantMatrix: def.variantMatrix ?? mod.VARIANT_MATRIX } : {}),
    ...(createInstance ? { createInstance } : {}),
    buildVisual(ctx = {}) {
      if (ctx.contractBudget && typeof baseEntry.buildVisual === 'function') {
        return baseEntry.buildVisual(ctx);
      }
      const nextCtx = mergedActions && !ctx.availableActions ? { ...ctx, availableActions: mergedActions } : ctx;
      const handle = rawBuildVisual(nextCtx);
      if (handle && mergedActions && Array.isArray(handle.availableActions) && Object.isExtensible(handle)) {
        const filtered = [...new Set([...handle.availableActions, ...mergedActions])].filter((k) =>
          Object.hasOwn(actionNames, k)
        );
        handle.availableActions = Object.freeze(filtered);
      }
      return bindScopeDispose(handle, ctx);
    },
  };
  return Object.freeze(out);
}

/**
 * Wrap a pack descriptor lazily, applying Phase 2 module overrides by entry.id.
 * @param {object} basePack
 * @param {Record<string, { mod: object, creature?: boolean, vs?: number, span?: number[], bounds?: object }>} overrides
 */
export function applyPhase2Pack(basePack, overrides) {
  if (!basePack || !Array.isArray(basePack.entries) || !overrides) return basePack;
  const entries = Object.freeze(
    basePack.entries.map((entry) => {
      if (!entry?.id || !Object.hasOwn(overrides, entry.id)) return entry;
      const cfg = overrides[entry.id];
      return cfg.creature ? wireCreatureEntry(entry, cfg) : wireCraftEntry(entry, cfg);
    })
  );

  const wrapped = {
    ...basePack,
    entries,
    async load(scope = null) {
      const baseLoaded = typeof basePack.load === 'function' ? await basePack.load(scope) : null;
      const instances = Object.freeze(
        entries.map((e) => (typeof e.createInstance === 'function' ? e.createInstance() : e))
      );
      if (baseLoaded && typeof baseLoaded === 'object') {
        return Object.freeze({
          ...baseLoaded,
          entries,
          instances,
          dispose() {
            baseLoaded.dispose?.();
          },
        });
      }
      let disposed = false;
      const dispose = () => {
        disposed = true;
      };
      if (scope && !scope.disposed && typeof scope.onDispose === 'function') {
        scope.onDispose(dispose);
      }
      return Object.freeze({
        packId: basePack.packId,
        entries,
        instances,
        get disposed() {
          return disposed;
        },
        dispose,
      });
    },
  };

  if (typeof basePack.registerInto === 'function') {
    const canUseMap = entries.every((e) => e?.baseClass && Object.hasOwn(BASE_CLASS_REGISTRY_METHODS, e.baseClass));
    if (canUseMap) {
      wrapped.registerInto = (registry) => {
        if (!registry || typeof registry !== 'object') {
          throw new TypeError('Target WorldContentRegistry instance is required');
        }
        let count = 0;
        for (const entry of entries) {
          const method = BASE_CLASS_REGISTRY_METHODS[entry.baseClass];
          if (typeof registry[method] !== 'function') {
            throw new TypeError(`Target WorldContentRegistry must expose ${method}()`);
          }
          registry[method](typeof entry.createInstance === 'function' ? entry.createInstance() : entry);
          count += 1;
        }
        return count;
      };
    }
  }

  return Object.freeze(wrapped);
}
