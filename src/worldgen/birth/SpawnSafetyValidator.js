/**
 * @file src/worldgen/birth/SpawnSafetyValidator.js
 * Physical, hydrological, and ecological Lv.1 safety validator for seed-driven
 * world spawn coordinates on MacroWorldGraph.
 *
 * Enforces hard gates:
 * 1. Within walkable continent bounds [-1300m, +1300m].
 * 2. Strictly outside the legacy (0,0) Mill Gorge 45m funnel radius
 *    (unless explicitly opted in via custom_homeland = homeland_mill_gorge_inn).
 * 3. Dry walkable ground above sea and local water datums (`y > SEA_LEVEL_Y + 0.4`,
 *    non-ocean, non-lake, non-river, non-waterfall, non-lava).
 * 4. Strictly outside all 5 hostile dark faction domains, hostile anchors, and
 *    sunken labyrinth skylight shafts, with gentle standing slope (`<= 30 deg`)
 *    and clear of solid structure footprints.
 */

import { CHUNK_SIZE_M, SEA_LEVEL_Y, WATER_LEVEL_Y } from '../../world/MacroWorldGraph.js';

export const CONTINENT_SAFE_BOUND_M = 1300;
export const MILL_GORGE_EXCLUSION_RADIUS_M = 45;
export const MIN_ABOVE_SEA_LEVEL_M = 0.4;
export const MIN_ABOVE_LOCAL_WATER_M = 0.35;
export const MAX_SAFE_SLOPE_DEG = 30;
export const MIN_HOSTILE_DOMAIN_MARGIN_M = 32;
export const MIN_LABYRINTH_RIM_MARGIN_M = 8;

const HOSTILE_ANCHOR_IDS = new Set([
  'anchor_goblin_watch',
  'anchor_abyss_cathedral',
  'anchor_sunken_abbey',
]);

function hashStringToUint32(text) {
  let h = 0x811c9dc5;
  const s = String(text || '');
  for (let i = 0; i < s.length; i += 1) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

function sampleElevationAt(graph, x, z) {
  if (typeof graph.sampleAt === 'function') {
    const sample = graph.sampleAt(x, z);
    const y = Number.isFinite(sample?.walkableY) ? sample.walkableY : Number(sample?.height || 0);
    return { y, sample };
  }
  const y =
    typeof graph.getWalkableHeightAt === 'function'
      ? Number(graph.getWalkableHeightAt(x, z))
      : typeof graph.getHeightAt === 'function'
        ? Number(graph.getHeightAt(x, z))
        : 6.0;
  return { y, sample: null };
}

function computeLocalSlopeDeg(graph, x, z) {
  const step = 1.5;
  const hL = sampleElevationAt(graph, x - step, z).y;
  const hR = sampleElevationAt(graph, x + step, z).y;
  const hD = sampleElevationAt(graph, x, z - step).y;
  const hU = sampleElevationAt(graph, x, z + step).y;
  const dX = (hR - hL) / (2 * step);
  const dZ = (hU - hD) / (2 * step);
  const grad = Math.hypot(dX, dZ);
  return (Math.atan(grad) * 180) / Math.PI;
}

function overlapsAnyChunkStructure(graph, x, z, marginM = 1.2) {
  if (typeof graph.getStructuresInChunk !== 'function') return false;
  const cx = Math.floor(x / CHUNK_SIZE_M);
  const cz = Math.floor(z / CHUNK_SIZE_M);
  for (let dx = -1; dx <= 1; dx += 1) {
    for (let dz = -1; dz <= 1; dz += 1) {
      const list = graph.getStructuresInChunk(cx + dx, cz + dz);
      if (!Array.isArray(list)) continue;
      for (const st of list) {
        if (!st) continue;
        if (
          Number.isFinite(st.minX) &&
          Number.isFinite(st.maxX) &&
          Number.isFinite(st.minZ) &&
          Number.isFinite(st.maxZ)
        ) {
          if (
            x >= st.minX - marginM &&
            x <= st.maxX + marginM &&
            z >= st.minZ - marginM &&
            z <= st.maxZ + marginM
          ) {
            return true;
          }
        } else if (Number.isFinite(st.x) && Number.isFinite(st.z)) {
          const halfW = Number(st.halfWidth ?? st.radius ?? 2.5) + marginM;
          const halfD = Number(st.halfDepth ?? st.radius ?? 2.5) + marginM;
          if (Math.abs(x - st.x) <= halfW && Math.abs(z - st.z) <= halfD) {
            return true;
          }
        }
      }
    }
  }
  return false;
}

/**
 * Validates a single `(x, z)` candidate against all W6-B6 physical and Lv.1 safety gates.
 */
export function validateSpawnCandidate(graph, x, z, options = {}) {
  const allowMillGorgeCustom = Boolean(options.allowMillGorgeCustom);

  if (!Number.isFinite(x) || !Number.isFinite(z)) {
    return {
      ok: false,
      code: 'NON_FINITE_COORDINATE',
      reason: 'Spawn coordinates must be finite numbers',
    };
  }

  if (Math.abs(x) > CONTINENT_SAFE_BOUND_M || Math.abs(z) > CONTINENT_SAFE_BOUND_M) {
    return {
      ok: false,
      code: 'OUT_OF_CONTINENT_BOUNDS',
      reason: `Coordinate (${x.toFixed(1)}, ${z.toFixed(1)}) exceeds safe continent bound +-1300m`,
    };
  }

  const distFromMillGorgeM = Math.hypot(x, z);
  if (!allowMillGorgeCustom && distFromMillGorgeM < MILL_GORGE_EXCLUSION_RADIUS_M) {
    return {
      ok: false,
      code: 'INSIDE_LEGACY_MILL_GORGE_FUNNEL',
      reason: `Coordinate (${x.toFixed(1)}, ${z.toFixed(1)}) falls inside legacy (0,0) Mill Gorge 45m exclusion zone`,
      distFromMillGorgeM,
    };
  }

  const { y, sample } = sampleElevationAt(graph, x, z);
  const seaLevel = Number.isFinite(graph?.seaLevel) ? graph.seaLevel : SEA_LEVEL_Y;
  const elevationAboveSeaM = y - seaLevel;

  if (!Number.isFinite(y) || y <= seaLevel + MIN_ABOVE_SEA_LEVEL_M) {
    return {
      ok: false,
      code: 'BELOW_SAFE_SEA_ELEVATION',
      reason: `Ground elevation ${y.toFixed(2)}m is not safely above sea level ${(seaLevel + MIN_ABOVE_SEA_LEVEL_M).toFixed(2)}m`,
      elevationAboveSeaM,
    };
  }

  if (sample) {
    const localWaterY = Number.isFinite(sample.waterY) ? sample.waterY : WATER_LEVEL_Y;
    if (
      sample.isWater ||
      sample.isOcean ||
      sample.isLake ||
      sample.isRiver ||
      sample.isWaterfall ||
      sample.isLava ||
      (sample.waterType && sample.waterType !== 'none' && y <= localWaterY + MIN_ABOVE_LOCAL_WATER_M)
    ) {
      return {
        ok: false,
        code: 'SUBMERGED_OR_HAZARD_SURFACE',
        reason: 'Candidate lies on ocean, lake, river channel, waterfall, or lava hazard',
        elevationAboveSeaM,
      };
    }
    if (sample.macroZone === 'active_volcano' || sample.biome === 'abyssal_crag') {
      return {
        ok: false,
        code: 'VOLCANIC_HAZARD_ZONE',
        reason: 'Candidate lies inside active volcanic caldera hazard zone',
      };
    }
  }

  // Check hostile dark faction domains (5 macro boss territories)
  let minHostileClearanceM = Infinity;
  const hostileDomains = Array.isArray(graph?.hostileFactionDomains)
    ? graph.hostileFactionDomains
    : [];
  for (const dom of hostileDomains) {
    const cx = Number(dom.x ?? dom.center?.x ?? 0);
    const cz = Number(dom.z ?? dom.center?.z ?? 0);
    const r = Number(dom.radius || 130);
    const clearance = Math.hypot(x - cx, z - cz) - r;
    if (clearance < minHostileClearanceM) {
      minHostileClearanceM = clearance;
    }
    if (clearance < MIN_HOSTILE_DOMAIN_MARGIN_M) {
      return {
        ok: false,
        code: 'INSIDE_HOSTILE_FACTION_DOMAIN',
        reason: `Candidate is too close to hostile faction domain ${dom.id}`,
        minHostileClearanceM: clearance,
      };
    }
  }

  if (typeof graph?.getHostileAtmosphereInfluenceAt === 'function') {
    const inf = graph.getHostileAtmosphereInfluenceAt(x, z);
    if (inf && (inf.inDomain === true || Number(inf.corruptionStrength || 0) >= 0.12)) {
      return {
        ok: false,
        code: 'HOSTILE_CORRUPTION_AURA',
        reason: `Candidate lies under hostile corruption influence (${inf.dominantDomainId || 'unknown'})`,
      };
    }
  }

  // Check hostile fixed anchors (goblin watch, abyss cathedral, sunken abbey)
  const anchors = Array.isArray(graph?.anchors) ? graph.anchors : [];
  for (const anc of anchors) {
    if (!HOSTILE_ANCHOR_IDS.has(anc.id)) continue;
    const dist = Math.hypot(x - anc.x, z - anc.z);
    if (dist < Number(anc.blendRadius || anc.radius || 60) + 15) {
      return {
        ok: false,
        code: 'NEAR_HOSTILE_ANCHOR',
        reason: `Candidate overlaps hostile encounter anchor ${anc.id}`,
      };
    }
  }

  // Check sunken labyrinth entrances / skylight pits
  const labyrinths = Array.isArray(graph?.labyrinthSurfaceEntrances)
    ? graph.labyrinthSurfaceEntrances
    : [];
  for (const ent of labyrinths) {
    const dist = Math.hypot(x - ent.x, z - ent.z);
    const rimR = Number(ent.rimRadiusM || 15);
    if (dist < rimR + MIN_LABYRINTH_RIM_MARGIN_M) {
      return {
        ok: false,
        code: 'INSIDE_LABYRINTH_SHAFT',
        reason: `Candidate is inside sunken labyrinth entrance ${ent.id}`,
      };
    }
  }

  const slopeDeg = computeLocalSlopeDeg(graph, x, z);
  if (slopeDeg > MAX_SAFE_SLOPE_DEG) {
    return {
      ok: false,
      code: 'STEEP_UNWALKABLE_SLOPE',
      reason: `Local slope ${slopeDeg.toFixed(1)} deg exceeds safe standing limit ${MAX_SAFE_SLOPE_DEG} deg`,
      slopeDeg,
    };
  }

  if (overlapsAnyChunkStructure(graph, x, z, 1.2)) {
    return {
      ok: false,
      code: 'INSIDE_SOLID_STRUCTURE',
      reason: 'Candidate overlaps an existing solid building or wall footprint',
    };
  }

  if (Array.isArray(options.exclusionBoxes) && options.exclusionBoxes.length > 0) {
    const pad = 1.05;
    for (let i = 0; i < options.exclusionBoxes.length; i += 1) {
      const b = options.exclusionBoxes[i];
      if (!b) continue;
      if (
        typeof b.minX === 'number' &&
        typeof b.maxX === 'number' &&
        typeof b.minZ === 'number' &&
        typeof b.maxZ === 'number'
      ) {
        if (x >= b.minX - pad && x <= b.maxX + pad && z >= b.minZ - pad && z <= b.maxZ + pad) {
          return {
            ok: false,
            code: 'INSIDE_SOLID_STRUCTURE',
            reason: 'Candidate overlaps a settlement building collider footprint',
          };
        }
      }
    }
  }

  return {
    ok: true,
    code: 'SAFE_LV1_SPAWN',
    position: {
      x: Number(x.toFixed(2)),
      y: Number(y.toFixed(2)),
      z: Number(z.toFixed(2)),
    },
    slopeDeg: Number(slopeDeg.toFixed(2)),
    elevationAboveSeaM: Number(elevationAboveSeaM.toFixed(2)),
    distFromMillGorgeM: Number(distFromMillGorgeM.toFixed(2)),
    minHostileClearanceM: Number.isFinite(minHostileClearanceM)
      ? Number(minHostileClearanceM.toFixed(2))
      : 9999,
    biome: sample?.biome || 'temperate_plain',
    macroZone: sample?.macroZone || 'alluvial_plain',
    roadFactor: Number(sample?.roadFactor || 0),
  };
}

/**
 * Searches deterministically around a settlement plaza / street / gate apron
 * using a seeded golden-angle spiral until a 100% safe Lv.1 standing point is confirmed.
 */
export function findSafeSettlementSpawn(graph, site, options = {}) {
  const cx = Number(site?.x ?? site?.center?.x ?? 240);
  const cz = Number(site?.z ?? site?.center?.z ?? 410);
  const siteRadius = Math.max(18, Number(site?.radius ?? site?.coreRadiusM ?? 28));
  const allowMillGorgeCustom = Boolean(options.allowMillGorgeCustom);

  const hashSeed = hashStringToUint32(
    `${options.seed || 'cinder'}:${site?.id || 'site'}:${options.salt || ''}`
  );
  const baseAngle = ((hashSeed % 3600) / 3600) * Math.PI * 2;
  const goldenAngle = 2.399963229728653;

  const plazaCoreProbes = 36;
  const maxAttempts = 72;
  for (let step = 0; step < maxAttempts; step += 1) {
    // Phase 1 (steps 0..35): Prioritize main settlement plaza / village hearth core (5.6m ~ 13.6m)
    // Phase 2 (steps 36..71): Graceful outward fallback only if inner plaza core has water/cliff
    let radiusM;
    if (step < plazaCoreProbes) {
      radiusM = step === 0 ? 7.6 : 5.6 + (step / (plazaCoreProbes - 1)) * 8.0;
    } else {
      const tOut = (step - plazaCoreProbes) / Math.max(1, maxAttempts - plazaCoreProbes - 1);
      radiusM = 14.0 + tOut * Math.min(58, siteRadius * 1.25);
    }
    const angle = baseAngle + step * goldenAngle;
    const candX = cx + Math.cos(angle) * radiusM;
    const candZ = cz + Math.sin(angle) * radiusM;

    const check = validateSpawnCandidate(graph, candX, candZ, {
      allowMillGorgeCustom,
      exclusionBoxes: options.exclusionBoxes,
    });
    if (check.ok) {
      // Face inward across the settlement main plaza / hearth lantern core
      const facingYaw = Number(Math.atan2(cx - check.position.x, cz - check.position.z).toFixed(4));
      const distFromPlazaCenterM = Number(
        Math.hypot(check.position.x - cx, check.position.z - cz).toFixed(2)
      );
      return {
        ok: true,
        position: check.position,
        facingYaw,
        plazaCenter: { x: Number(cx.toFixed(2)), z: Number(cz.toFixed(2)) },
        distanceFromPlazaCenterM: distFromPlazaCenterM,
        inPlazaHearthCore: distFromPlazaCenterM >= 5.0 && distFromPlazaCenterM <= 14.2,
        attempts: step + 1,
        report: check,
      };
    }
  }

  return {
    ok: false,
    position: null,
    facingYaw: 0,
    attempts: maxAttempts,
    report: {
      ok: false,
      code: 'NO_SAFE_POINT_NEAR_SITE',
      reason: `Exhausted ${maxAttempts} spiral probes around ${site?.id || 'unknown_site'}`,
    },
  };
}
