/**
 * @file src/content/packs/biomes/wt_01_saltflat_mirror_basin.js
 * Phase 1 Procedural Water Features standalone biome wonder module (WT-01 Seat 2):
 * `c1_biome_saltflat_mirror_prism_basin` (南风盐晶镜面棱柱盆地 / Southwind Saltflat Mirror and Halite Prism Basin).
 *
 * Hexagonal polygonal-crusted saltflat mirror basin grounded at y = 0:
 * - Stepped travertine-and-salt crust terraces enclosing a broad shallow dry-stone mirror
 *   brine cavity with raised hexagonal salt pressure ridges on the floor (ZERO baked flat
 *   water voxels).
 * - Faceted crystalline halite prism spires erupting around the northern, western, and
 *   eastern salt rims in pale ice-cyan, rose-halite, and alabaster crystalline tones.
 * - Sun-bleached driftwood marker stakes with bronze survey rings along the saltpan rim.
 * - Exact `spec.waterBasin`, `interiorMeta.waterCavities`, and runtime `waterFeatures`
 *   surface sheets using standard array vectors (`position`, `size`, `rotation`).
 */

import { finish, grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c1_biome_saltflat_mirror_prism_basin';

const VOXEL_SIZE = 0.04; // 4cm flora_and_landforms V3 standard (<= 0.05m)
const DIM_X = 148; // 5.92m
const DIM_Y = 86; // 3.44m
const DIM_Z = 148; // 5.92m

const CX = 74;
const CZ = 74;

const FLOOR_VY = 6; // 0.24m dry-stone polygonal salt bed
const WATER_VY = 12; // 0.48m runtime brine mirror water surface
const RIM_VY = 15; // 0.60m travertine-and-salt basin rim crest

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

export const facadePlan = Object.freeze({
  a: 12,
  b: 136,
  c: 12,
  d: 136,
  grade: FLOOR_VY,
  plate: 56,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
});

export const spec = Object.freeze({
  id: entryId,
  name: 'Southwind Saltflat Mirror and Halite Prism Basin',
  nameZh: '南风盐晶镜面棱柱盆地',
  nameEn: 'Southwind Saltflat Mirror and Halite Prism Basin',
  lore: 'Hexagonal cracked salt-crust and stepped travertine terrace enclosing a dry mirror-basin cavity ringed by pale halite prism towers.',
  category: 'biome_wonder',
  archetype: 'BiomeAndLandformBase',
  baseClass: 'BiomeAndLandformBase',
  polityId: 'kingdom_greyharbor_south',
  grade: FLOOR_VY,
  footprintW: r3(140 * VOXEL_SIZE),
  footprintD: r3(140 * VOXEL_SIZE),
  wallHeightM: r3(82 * VOXEL_SIZE),
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  hasStaticWaterVoxels: false,
});

function measureOccupiedBounds(g) {
  let minVX = g.dimX;
  let minVY = g.dimY;
  let minVZ = g.dimZ;
  let maxVX = -1;
  let maxVY = -1;
  let maxVZ = -1;
  for (let y = 0; y < g.dimY; y += 1) {
    for (let z = 0; z < g.dimZ; z += 1) {
      for (let x = 0; x < g.dimX; x += 1) {
        if (!g.get(x, y, z)) continue;
        if (x < minVX) minVX = x;
        if (x > maxVX) maxVX = x;
        if (y < minVY) minVY = y;
        if (y > maxVY) maxVY = y;
        if (z < minVZ) minVZ = z;
        if (z > maxVZ) maxVZ = z;
      }
    }
  }
  return { minVX, minVY, minVZ, maxVX, maxVY, maxVZ };
}

function clampBox(g, x0, y0, z0, x1, y1, z1, color, mat = 1) {
  const ax = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
  const bx = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
  const ay = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const by = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const az = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
  const bz = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
  g.box(ax, ay, az, bx, by, bz, color, mat);
}

function coarsePaint(kind, base, step = 4) {
  const fn = paint(kind, base);
  return (x, y, z) =>
    fn(Math.floor(x / step) * step, Math.floor(y / step) * step, Math.floor(z / step) * step);
}

// Regular hexagonal distance metric (flat-topped hexagon)
function hexDist(dx, dz) {
  const ax = Math.abs(dx);
  const az = Math.abs(dz);
  return Math.max(az, ax * 0.8660254 + az * 0.5);
}

// Build a faceted hexagonal halite crystal prism spire with beveled pyramid tip
function addHalitePrismSpire(g, px, yBase, pz, radius, height, tiltX, tiltZ, bodyCol, facetCol, coreCol) {
  for (let dy = 0; dy <= height; dy += 1) {
    const t = dy / height;
    const tipT = t > 0.78 ? (t - 0.78) / 0.22 : 0;
    const r = Math.max(1, radius * (1 - t * 0.16) * (1 - tipT * 0.88));
    const cx = px + tiltX * dy;
    const cz = pz + tiltZ * dy;
    const rInt = Math.ceil(r);
    for (let dz = -rInt; dz <= rInt; dz += 1) {
      for (let dx = -rInt; dx <= rInt; dx += 1) {
        const hd = hexDist(dx, dz);
        if (hd <= r) {
          const isEdge = hd > r - 1.3;
          const isTip = tipT > 0.35;
          const col = isTip ? coreCol : (isEdge ? facetCol : bodyCol);
          const mat = isTip ? 'emissive_glass' : 1;
          clampBox(g, cx + dx, yBase + dy, cz + dz, cx + dx, yBase + dy, cz + dz, col, mat);
        }
      }
    }
  }
}

// Sun-bleached driftwood marker stake driven into the salt crust with rope & bronze ring
function addDriftwoodStake(g, sx, yBase, sz, height, leanX, P) {
  for (let dy = 0; dy <= height; dy += 1) {
    const x = sx + Math.round(leanX * (dy / height));
    const col = dy % 5 === 0 ? P.driftwoodLight : P.driftwoodDark;
    clampBox(g, x - 1, yBase + dy, sz - 1, x + 1, yBase + dy, sz + 1, col);
  }
  const topX = sx + Math.round(leanX * 0.72);
  const ringY = yBase + Math.round(height * 0.72);
  clampBox(g, topX - 2, ringY, sz - 2, topX + 2, ringY + 1, sz + 2, P.ropeWrap);
  clampBox(g, topX - 2, ringY + 2, sz - 2, topX + 2, ringY + 3, sz + 2, P.bronzeRing, 'forged_metal');
}

export function build(ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);

  const P = {
    bedrockDark: coarsePaint('ashlar', 0x6f685d, 5),
    travertineWarm: coarsePaint('ashlar', 0xbcae97, 4),
    travertineCream: coarsePaint('ashlar', 0xd6cbb8, 4),
    saltCrustWhite: coarsePaint('plaster', 0xedeae1, 5),
    saltCrustIvory: 0xe3dfd2,
    saltRidgeTint: 0xd1cdc0,
    brineBedSlate: coarsePaint('ashlar', 0x99958b, 4),
    haliteCyan: coarsePaint('plaster', 0xbde4ee, 4),
    haliteFacetCyan: 0x8cc9db,
    haliteCoreCyan: 0xdff7ff,
    haliteRose: coarsePaint('plaster', 0xebd0d6, 4),
    haliteFacetRose: 0xd4a4b0,
    haliteCoreRose: 0xffe8ee,
    haliteAlabaster: coarsePaint('plaster', 0xe2e8ea, 4),
    driftwoodDark: coarsePaint('timber', 0x7a7368, 4),
    driftwoodLight: 0xa69f92,
    ropeWrap: 0x8c7352,
    bronzeRing: 0xc29546,
  };

  // =========================================================================
  // 1. HEXAGONAL TERRACED TRAVERTINE & SALT-CRUST BASIN (y = 0..17)
  //    Strictly dry-stone polygonal bed (ZERO baked flat water planes!)
  // =========================================================================
  for (let z = 4; z <= 143; z += 1) {
    for (let x = 4; x <= 143; x += 1) {
      const dx = x - CX;
      const dz = z - CZ;
      const hd = hexDist(dx, dz);
      // Organic wavy rim perturbation
      const wave = Math.sin(dx * 0.14) * 2.2 + Math.cos(dz * 0.14) * 2.2;
      const effR = hd + wave;

      if (effR > 67) continue;

      // Grounded bedrock & travertine base layer (y = 0..FLOOR_VY)
      if (effR > 58) {
        // Outer stepped travertine skirt grounded at y = 0..11
        const skirtH = Math.max(4, Math.round(13 - (effR - 58) * 1.1));
        clampBox(g, x, 0, z, x, 3, z, P.bedrockDark);
        clampBox(g, x, 4, z, x, skirtH, z, skirtH >= 10 ? P.travertineCream : P.travertineWarm);
      } else if (effR > 48) {
        // Raised crystalline travertine & salt-crust basin rim (y = 0..RIM_VY)
        const rimBump = effR > 52 && effR < 56 ? 2 : 0;
        // Carve natural south-east overflow outlet notch around (dx ~ 22, dz ~ 52)
        const isOutlet = dx >= 16 && dx <= 28 && dz >= 44 && dz <= 60;
        const rimH = isOutlet ? WATER_VY - 1 : RIM_VY + rimBump;
        clampBox(g, x, 0, z, x, 5, z, P.bedrockDark);
        clampBox(g, x, 6, z, x, rimH - 2, z, P.travertineWarm);
        clampBox(g, x, rimH - 1, z, x, rimH, z, P.saltCrustWhite);
      } else {
        // Recessed dry-stone saltflat basin floor (y = 0..FLOOR_VY)
        clampBox(g, x, 0, z, x, 3, z, P.bedrockDark);
        clampBox(g, x, 4, z, x, FLOOR_VY - 1, z, P.brineBedSlate);

        // Polygonal hexagonal salt-crust pressure ridges across the dry basin bed (y = FLOOR_VY..FLOOR_VY+1)
        const cellX = ((x % 18) + 18) % 18;
        const cellZ = ((z + Math.floor(x / 18) * 9) % 18 + 18) % 18;
        const onRidge = hexDist(cellX - 9, cellZ - 9) > 6.8;
        clampBox(
          g,
          x,
          FLOOR_VY,
          z,
          x,
          onRidge ? FLOOR_VY + 1 : FLOOR_VY,
          z,
          onRidge ? P.saltCrustWhite : P.saltCrustIvory
        );
      }
    }
  }

  // Stepped inner salt-crust terrace shelf along the north-west quadrant (above water level)
  for (let z = 22; z <= 58; z += 1) {
    for (let x = 22; x <= 62; x += 1) {
      const d = Math.hypot(x - 36, z - 36);
      if (d <= 20) {
        const h = d < 12 ? 19 : 16;
        clampBox(g, x, FLOOR_VY, z, x, h - 1, z, P.travertineCream);
        clampBox(g, x, h, z, x, h, z, P.saltCrustWhite);
      }
    }
  }

  // =========================================================================
  // 2. CRYSTALLINE HALITE PRISM SPIRES AROUND THE BASIN RIMS (y = 14..83)
  // =========================================================================
  // North-West primary tall cyan & alabaster halite prism cluster
  addHalitePrismSpire(g, 34, 15, 34, 10, 66, 0.08, 0.06, P.haliteCyan, P.haliteFacetCyan, P.haliteCoreCyan);
  addHalitePrismSpire(g, 48, 14, 26, 7.5, 48, 0.14, 0.04, P.haliteAlabaster, P.haliteFacetCyan, P.haliteCoreCyan);
  addHalitePrismSpire(g, 24, 13, 46, 7, 42, -0.06, 0.12, P.haliteRose, P.haliteFacetRose, P.haliteCoreRose);

  // North-East rose-halite & cyan crystal cluster
  addHalitePrismSpire(g, 110, 14, 34, 9.5, 58, -0.09, 0.08, P.haliteRose, P.haliteFacetRose, P.haliteCoreRose);
  addHalitePrismSpire(g, 122, 13, 48, 7, 40, -0.12, 0.05, P.haliteCyan, P.haliteFacetCyan, P.haliteCoreCyan);
  addHalitePrismSpire(g, 98, 14, 24, 6.5, 34, -0.04, 0.1, P.haliteAlabaster, P.haliteFacetRose, P.haliteCoreRose);

  // East & West flank crystal outcrops
  addHalitePrismSpire(g, 126, 13, 86, 8, 44, -0.1, -0.06, P.haliteCyan, P.haliteFacetCyan, P.haliteCoreCyan);
  addHalitePrismSpire(g, 22, 13, 94, 7.5, 38, 0.11, -0.08, P.haliteRose, P.haliteFacetRose, P.haliteCoreRose);

  // South-West low crystalline salt formations framing the viewpoint
  addHalitePrismSpire(g, 44, 13, 122, 6.5, 28, 0.08, -0.1, P.haliteCyan, P.haliteFacetCyan, P.haliteCoreCyan);
  addHalitePrismSpire(g, 114, 13, 118, 6, 26, -0.08, -0.09, P.haliteAlabaster, P.haliteFacetCyan, P.haliteCoreCyan);

  // Small hexagonal salt crystal clusters emerging near the shallow basin shore
  addHalitePrismSpire(g, 62, FLOOR_VY, 44, 4, 18, 0.05, 0.05, P.haliteCyan, P.haliteFacetCyan, P.haliteCoreCyan);
  addHalitePrismSpire(g, 96, FLOOR_VY, 96, 4.5, 16, -0.05, -0.05, P.haliteRose, P.haliteFacetRose, P.haliteCoreRose);

  // =========================================================================
  // 3. SUN-BLEACHED DRIFTWOOD MARKER STAKES ALONG THE SALTPAN RIM
  // =========================================================================
  addDriftwoodStake(g, 60, 14, 126, 26, -2, P);
  addDriftwoodStake(g, 82, 14, 128, 22, 2, P);
  addDriftwoodStake(g, 26, 14, 68, 24, 2, P);
  addDriftwoodStake(g, 122, 14, 66, 25, -2, P);

  // =========================================================================
  // 4. LOCAL WORLD-SPACE MAPPING & RUNTIME `waterFeatures` (ZERO BAKED WATER)
  // =========================================================================
  const { minVX, minVY, minVZ, maxVX, maxVZ } = measureOccupiedBounds(g);
  const cx = (minVX + maxVX + 1) * 0.5;
  const cz = (minVZ + maxVZ + 1) * 0.5;
  const local = (x, y, z) =>
    Object.freeze([
      r4((x - cx) * VOXEL_SIZE),
      r4((y - minVY) * VOXEL_SIZE),
      r4((z - cz) * VOXEL_SIZE),
    ]);

  // Shallow mirror brine surface inside the carved hexagonal cavity at WATER_VY
  const waterFeatures = Object.freeze([
    Object.freeze({
      kind: 'surface',
      position: local(CX, WATER_VY, CZ),
      size: Object.freeze([r3(88 * VOXEL_SIZE), r3(88 * VOXEL_SIZE)]),
      rotation: Object.freeze([r4(-Math.PI * 0.5), 0, 0]),
      tint: 0x9adceb,
      amplitude: 0.015,
      phase: 0,
    }),
  ]);

    _w22aRetagMatte(g, (x, y, z, r, gr, b) => {
    if (r > 185 && gr > 185 && b > 180) return 'crystal';
    if (b > r + 10 && b > 150) return 'crystal';
    if (r > gr + 14 && r > 120) return 'sandstone';
    if (y <= 5 && r < 110) return 'soil';
    return 'stone';
  });
  return finish(entryId, g, ctx, {
    spec,
    facadePlan,
    interiorMeta,
    fluidContainers,
    fluidSources,
    weatherCurtainSpec,
    interactionSockets,
    atomicSpec,
    kineticParts: Object.freeze([]),
    groundOffsetY: 0,
  });
}

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'saltflat_mirror_dry_basin',
    closedShell: true,
    initialMass: 0,
    capacityL: 16500,
    spillRimY: 0.56,
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([Object.freeze({ id: 'open_top', kind: 'open_top', localPos: Object.freeze({ x: 0, y: 0.56, z: 0 }) })]),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: 'saltflat_brine_seep_sheet',
    kind: 'shallow_mirror_sheet',
    thicknessM: 0.55,
    aeratedCore: true,
    flowVelocityMps: 0.35,
    causticDepthAbsorption: 0.32,
    plungePoolFoamAnchors: Object.freeze([
      Object.freeze({ x: -1.1, y: 0.48, z: -0.6 }),
      Object.freeze({ x: 1.0, y: 0.48, z: 0.5 }),
    ]),
  }),
]);

export const weatherCurtainSpec = Object.freeze({
  everydayProfile: Object.freeze({
    fogDensity: 0.008,
    mistLayerHeightM: 0.65,
    sprayIntensity: 0.12,
    windDriftMps: 2.2,
  }),
  anomalyOverrideSpec: Object.freeze({
    eventGated: true,
    defaultActive: false,
    anomalyKind: 'saltflat_mirage_inversion',
  }),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_saltflat_water',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.56, z: 1.5 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.48, z: 0.8 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.56, z: 1.8 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_halite_resource',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 1.3, y: 0.56, z: -1.0 }), yaw: Math.PI / 2 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 1.8, y: 0.9, z: -1.0 }), yaw: Math.PI / 2 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 1.0, y: 0.56, z: -1.0 }), yaw: -Math.PI / 2 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'saltflat_water', kind: 'water', socket: 'sock_saltflat_water', at: Object.freeze([0, 0.48, 0.8]) }),
    Object.freeze({ id: 'halite_resource', kind: 'resource', socket: 'sock_halite_resource', at: Object.freeze([1.8, 0.9, -1.0]) }),
  ]),
});

export default Object.freeze({
  entryId,
  facadePlan,
  interiorMeta,
  spec,
  fluidContainers,
  fluidSources,
  weatherCurtainSpec,
  interactionSockets,
  atomicSpec,
  build,
});


function _w22aRetagMatte(g, classify) {
  const matteIdx = g.materialKeys.indexOf('matte_voxel');
  if (matteIdx === -1) return;
  const matteId = matteIdx + 1;
  const oldKeys = g.materialKeys;
  const newKeys = [];
  const newIndex = new Map();
  const getNewId = (key) => {
    let id = newIndex.get(key);
    if (!id) {
      newKeys.push(key);
      id = newKeys.length;
      newIndex.set(key, id);
    }
    return id;
  };
  const { _strideY, _strideZ, cells } = g;
  for (let idx = 0; idx < cells.length; idx += 1) {
    const v = cells[idx];
    if (v === 0) continue;
    const oldId = (v >>> 24) & 0xff;
    const rgb = v & 0xffffff;
    let key;
    if (oldId === matteId) {
      const y = (idx / _strideY) | 0;
      const rem = idx - y * _strideY;
      const z = (rem / _strideZ) | 0;
      const x = rem - z * _strideZ;
      key = classify(x, y, z, (rgb >>> 16) & 255, (rgb >>> 8) & 255, rgb & 255);
    } else {
      key = oldKeys[oldId - 1] || 'stone';
    }
    cells[idx] = ((getNewId(key) << 24) | rgb) >>> 0;
  }
  g.materialKeys = newKeys.length > 0 ? newKeys : ['stone'];
  g._matIndexByKey = new Map(g.materialKeys.map((k, i) => [k, i + 1]));
}
