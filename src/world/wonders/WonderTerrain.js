import { SpatialDomainId, SurfaceFlags } from '../../physics/SpatialWorld.js';
import { DEFAULT_MIN_GROUND_NORMAL_Y, SURFACE_CELL_SIZE_M as cell } from '../../physics/SurfaceRegistry.js';
import { fuseWonderChunk } from './ChunkFusion.js';
import { sampleWonder, gorgeWaterAt, gorgeWaterSection } from './WonderField.js';
import { routeWatercourse } from './Watercourse.js';

const colors = {
  limestone: 0xb7a88a, tidal_limestone: 0x736f60, coral: 0xd67563, chalk: 0xd4c9a7,
  ironstone: 0x975238, ochre: 0xcc8654, caprock: 0x814832, sandstone: 0xb06945, sand: 0xcbab7c,
  river_gravel: 0x626b63, slate: 0x636b77, granite: 0x8a8480, scree: 0x827568,
};
const colorFor = material => colors[material] ?? 0x857c6a;

function terrainField(plan, world, min, max) {
  // R already classified the entire circumscribed footprint against settlement
  // polygons and road segments. Also check actual occupied structure boxes,
  // including the unloaded half of a site crossing a chunk edge.
  const boxes = (world.collisionBoxes ?? []).filter(b => b.maxX >= min[0] && b.minX <= max[0] &&
    b.maxZ >= min[2] && b.minZ <= max[2]);
  let lastX, lastZ, height, material;
  return fuseWonderChunk(plan, {
    bounds: { min, max }, cellM: cell, sparse: true, sampleWonder,
    protectedAt: (x, z, r) => boxes.some(b => b.maxX >= x - r && b.minX <= x + r &&
      b.maxZ >= z - r && b.minZ <= z + r),
    base([x, y, z]) {
      if (x !== lastX || z !== lastZ) {
        const sample = world.sampleMacro(x, z);
        height = sample.height;
        material = sample.biome;
        lastX = x;
        lastZ = z;
      }
      return { distanceM: y - height, material, blend: 0 };
    },
  });
}

function watercourse(plan, field) {
  const waterAt = (x, z) => gorgeWaterAt(plan, x, z);
  const route = routeWatercourse(plan, {
    waterAt,
    bedAt(x, z) {
      const y = waterAt(x, z);
      // Across the channel the signed field is y - bed. The routed sections
      // lie entirely inside the full-weight part of the surveyed footprint.
      return y - field.sample(x, y, z).distanceM;
    },
  });
  if (!route.ok || !route.sections.length) return route;
  const [dx, dz] = plan.features.axisXZ;
  const stations = route.sections.map(({ at: [x, y, z] }) => ({ d: dx * x + dz * z, y }));
  // Use the accepted source-to-mouth sequence for both the renderer and
  // swimmers. Never accumulate length separately inside individual chunks.
  const levelAt = d => {
    let a = 0, b = stations.length - 1;
    while (a + 1 < b) {
      const mid = (a + b) >> 1;
      if (stations[mid].d < d) a = mid;
      else b = mid;
    }
    const lo = stations[a], hi = stations[b];
    const t = Math.max(0, Math.min(1, (d - lo.d) / (hi.d - lo.d)));
    return lo.y + (hi.y - lo.y) * t;
  };
  const level = (x, z) => waterAt(x, z) === null ? null : levelAt(dx * x + dz * z);
  function vertex(x, z) {
    // A wet 0.5 m quad extends beyond its last wet 0.25 m sample. Stop the
    // extrapolation at its halo to avoid re-levelling unrelated water bodies.
    const section = gorgeWaterSection(plan, x, z, 1);
    if (!section) return null;
    const d = dx * x + dz * z;
    const slope = (levelAt(d + cell) - levelAt(d - cell)) / (2 * cell);
    const t = (d - stations[0].d) / (stations.at(-1).d - stations[0].d);
    return { y: levelAt(d), dYdx: slope * dx, dYdz: slope * dz,
      u: Math.max(0, Math.min(1, 0.5 + 0.5 * section.offset / section.width)),
      v: Math.max(0, Math.min(1, t)) };
  }
  return { route, level, vertex };
}

// A solid run owns [bottomY, topY). Keep gaps as air for tunnels, undercuts and
// headroom. Compress material bands rather than retaining a second voxel grid.
function runsAt(plan, field, x, z, baseY, min, max) {
  const start = Math.floor(Math.min(min[1], baseY - cell) / cell);
  const end = Math.ceil(Math.max(max[1], baseY + cell) / cell);
  const sample = vy => field.sample(x, (vy + 0.5) * cell, z);
  const runs = [];
  let run;
  function add(vy, material) {
    if (!run) {
      run = { bottomY: vy * cell, bands: [] };
      runs.push(run);
    }
    if (run.material !== material) {
      run.bands.push({ y: vy * cell, color: colorFor(material) });
      run.material = material;
    }
    run.topY = (vy + 1) * cell;
  }
  if (plan.kind === 'gorge') {
    // H's valley is a height field. Locate the crest and sample only exposed
    // strata. Full vertical scans remain mandatory for bridges and eroded fins.
    let lo = start - 1, hi = end;
    while (lo + 1 < hi) {
      const mid = Math.floor((lo + hi) / 2);
      if (sample(mid).distanceM <= 0) lo = mid;
      else hi = mid;
    }
    add(start, 'granite');
    for (let vy = Math.max(start, lo - 8); vy <= lo; vy++) add(vy, sample(vy).material);
  } else {
    const low = Math.floor((plan.kind === 'mesa' ? baseY : Math.min(baseY,
      plan.features.waterY - plan.features.bedDepthM * 1.1)) / cell) - 1;
    add(start, plan.kind === 'mesa' ? 'sand' : 'tidal_limestone');
    for (let vy = Math.max(start, low); vy < end; vy++) {
      const s = sample(vy);
      if (s.distanceM <= 0) add(vy, s.material);
      else run = null;
    }
  }
  return runs;
}

function gradient(sample, x, y, z) {
  const dx = sample(x + cell, y, z).distanceM - sample(x - cell, y, z).distanceM;
  const dy = sample(x, y + cell, z).distanceM - sample(x, y - cell, z).distanceM;
  const dz = sample(x, y, z + cell).distanceM - sample(x, y, z - cell).distanceM;
  const length = Math.hypot(dx, dy, dz) || 1;
  return [dx / length, dy / length, dz / length];
}

export function createWonderTerrain(plan, world) {
  const min = plan.center.map((v, i) => Math.floor((v - plan.extent[i]) / cell) * cell);
  const max = plan.center.map((v, i) => Math.ceil((v + plan.extent[i]) / cell) * cell);
  const field = terrainField(plan, world, min, max);
  if (!field.ok) return field;
  const water = watercourse(plan, field);
  if (water.ok === false) return water;
  const chunks = [];
  for (let cz = Math.floor(min[2] / 16); cz < Math.ceil(max[2] / 16); cz++) {
    for (let cx = Math.floor(min[0] / 16); cx < Math.ceil(max[0] / 16); cx++) chunks.push(cx + ',' + cz);
  }
  const caches = new Map();
  const tileId = (cx, cz) => cz * 65536 + cx;
  function forgetChunk(cx, cz) {
    caches.delete(tileId(cx, cz));
  }
  function column(wx, wz) {
    if (wx < min[0] || wz < min[2] || wx >= max[0] || wz >= max[2]) return null;
    const tile = tileId(Math.floor(wx / 16), Math.floor(wz / 16));
    let cache = caches.get(tile);
    if (!cache) caches.set(tile, cache = new Map());
    const ix = Math.floor(wx / cell), iz = Math.floor(wz / cell);
    const key = iz * 65536 + ix;
    if (cache.has(key)) return cache.get(key);
    const x = (ix + 0.5) * cell, z = (iz + 0.5) * cell;
    if (!sampleWonder(plan, [x, plan.center[1], z]).blend) {
      cache.set(key, null);
      return null;
    }
    const raw = world.sampleMacro(x, z);
    const baseY = raw.height;
    let waterY = raw.isWater ? raw.waterY : null;
    const runs = runsAt(plan, field, x, z, baseY, min, max);
    const groundY = runs[0].topY;
    if (plan.kind === 'arch') waterY = plan.features.waterY;
    if (water.level) waterY = water.level(x, z);
    if (waterY !== null && waterY <= groundY + 0.05) waterY = null;
    for (const run of runs) run.normal = gradient(field.sample, x, run.topY, z);
    const result = { x, z, kind: plan.kind, groundY, baseY, waterY, runs, material: runs[0].material,
      normal: runs[0].normal, color: colorFor(runs[0].material) };
    cache.set(key, result);
    return result;
  }
  function hasWall(col) {
    if (col.normal[1] < DEFAULT_MIN_GROUND_NORMAL_Y) return true;
    // Grounding already follows the floor spans. Registering a second solid
    // wall on every 25 cm tread blocks the capsule at ordinary downhill steps.
    // Keep the solid sides of abrupt cliffs, including flat-topped piers.
    for (const [dx, dz] of [[cell, 0], [-cell, 0], [0, cell], [0, -cell]]) {
      const x = col.x + dx, z = col.z + dz;
      if (col.groundY - (column(x, z)?.groundY ?? world.sampleMacro(x, z).height) > cell) return true;
    }
    return false;
  }
  function collectColliders({ min: a, max: b }, out) {
    if (a.x > max[0] || a.z > max[2] || b.x < min[0] || b.z < min[2] || a.y > max[1]) return;
    const endX = Math.min(max[0], b.x), endZ = Math.min(max[2], b.z);
    for (let z = Math.max(min[2], Math.floor(a.z / cell) * cell); z <= endZ; z += cell) {
      for (let x = Math.max(min[0], Math.floor(a.x / cell) * cell); x <= endX; x += cell) {
        const col = column(x, z);
        if (!col) continue;
        for (const [i, run] of col.runs.entries()) {
          if (a.y > run.topY || b.y < run.bottomY) continue;
          if (i === 0 && !hasWall(col)) continue;
          out.push({ id: 'rock/' + plan.id + '/' + x + '/' + z + '/' + i, kind: 'aabb',
            ownerId: plan.id, domainId: SpatialDomainId.OVERWORLD, floorId: i, isTrigger: false,
            surfaceFlags: SurfaceFlags.NONE, bounds: {
              min: { x, y: run.bottomY, z }, max: { x: x + cell, y: run.topY, z: z + cell },
            } });
        }
      }
    }
  }
  return { plan, min, max, chunks, column, collectColliders, forgetChunk,
    dispose: () => caches.clear(), waterVertex: water.vertex, route: water.route ?? water };
}
