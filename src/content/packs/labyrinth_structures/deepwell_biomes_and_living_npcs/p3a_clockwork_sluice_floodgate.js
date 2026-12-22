/**
 * @file src/content/packs/labyrinth_structures/deepwell_biomes_and_living_npcs/p3a_clockwork_sluice_floodgate.js
 * Phase 3 Wave P3A02 — Ancient Brass Cogwheel Sluiceway (发条水闸门)
 *
 * Complete Phase 3 rework of `c7_dw_clockwork_sluice_floodgate`:
 * - Encloses both upstream impounded canal and downstream tailrace canal with watertight
 *   basalt-and-bronze floor troughs, side embankments, and solid North/South retaining weir
 *   headwalls so neither pool leaks or hangs over open air.
 * - Preserves the monumental vaulted basalt sluiceway arch, partially raised riveted bronze
 *   floodgate bulkhead, twin vertical toothed iron counterweight racks, flanking iron
 *   counterweights, and interlocking verdigris-brass clockwork cogwheels.
 * - Replaces legacy `legacyWaterList` and forbidden `glow_panel` with Turn 14 3D
 *   volumetric fluid sidecars (dry closed-shell upstream + tailrace basins)
 *   and `ice_crystal` teal canal marker crystal clusters.
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c7_dw_clockwork_sluice_floodgate';

const VOXEL_SIZE = 0.04;
const DIM_X = 132; // occupied x = 2..129 -> 128 voxels = 5.12m
const DIM_Y = 116; // occupied y = 0..111 -> 112 voxels = 4.48m
const DIM_Z = 100; // occupied z = 2..97 -> 96 voxels = 3.84m

export const facadePlan = Object.freeze({
  a: 8,
  b: 124,
  c: 34,
  d: 64,
  grade: 8,
  plate: 88,
});

const r4 = (n) => Number(n.toFixed(4));
const r5 = (n) => Number(n.toFixed(5));

// Occupied footprint spans x = 2..129 (cx = 66), z = 2..97 (cz = 50), y = 0..111 (minY = 0)
const NOMINAL_CX = 66;
const NOMINAL_CZ = 50;
const localPos = (x, y, z) =>
  Object.freeze([
    r4((x - NOMINAL_CX) * VOXEL_SIZE),
    r4(y * VOXEL_SIZE),
    r4((z - NOMINAL_CZ) * VOXEL_SIZE),
  ]);

const UPSTREAM_FLOOR_VY = 8; // 0.32m
const UPSTREAM_RIM_VY = 26; // 1.04m
const UPSTREAM_WATER_VY = 22; // 0.88m
const TAILRACE_FLOOR_VY = 6; // 0.24m
const TAILRACE_RIM_VY = 24; // 0.96m
const TAILRACE_WATER_VY = 15; // 0.60m

const SLUICE_UPSTREAM_BASIN = Object.freeze({
  id: 'deepwell_sluice_upstream_canal',
  kind: 'subterranean_sluice_canal',
  floorY: r4(UPSTREAM_FLOOR_VY * VOXEL_SIZE),
  rimY: r4(UPSTREAM_RIM_VY * VOXEL_SIZE),
  waterY: r4(UPSTREAM_WATER_VY * VOXEL_SIZE),
  freeboard: r4((UPSTREAM_RIM_VY - UPSTREAM_WATER_VY) * VOXEL_SIZE),
  outlet: localPos(66, TAILRACE_WATER_VY, 93),
  bedYMeters: r4(UPSTREAM_FLOOR_VY * VOXEL_SIZE),
  rimYMeters: r4(UPSTREAM_RIM_VY * VOXEL_SIZE),
  surfaceYMeters: r4(UPSTREAM_WATER_VY * VOXEL_SIZE),
  boundsVoxels: Object.freeze({ x0: 36, y0: UPSTREAM_FLOOR_VY, z0: 6, x1: 96, y1: UPSTREAM_RIM_VY, z1: 47 }),
  rimBoundsVoxels: Object.freeze({ x0: 2, y0: 0, z0: 2, x1: 129, y1: 28, z1: 97 }),
  min: localPos(36, UPSTREAM_FLOOR_VY, 6),
  max: localPos(96, UPSTREAM_RIM_VY, 47),
});

const SLUICE_TAILRACE_CANAL = Object.freeze({
  id: 'deepwell_sluice_tailrace_canal',
  kind: 'subterranean_tailrace_canal',
  floorY: r4(TAILRACE_FLOOR_VY * VOXEL_SIZE),
  rimY: r4(TAILRACE_RIM_VY * VOXEL_SIZE),
  waterY: r4(TAILRACE_WATER_VY * VOXEL_SIZE),
  freeboard: r4((TAILRACE_RIM_VY - TAILRACE_WATER_VY) * VOXEL_SIZE),
  outlet: localPos(66, TAILRACE_WATER_VY, 93),
  bedYMeters: r4(TAILRACE_FLOOR_VY * VOXEL_SIZE),
  rimYMeters: r4(TAILRACE_RIM_VY * VOXEL_SIZE),
  surfaceYMeters: r4(TAILRACE_WATER_VY * VOXEL_SIZE),
  boundsVoxels: Object.freeze({ x0: 36, y0: TAILRACE_FLOOR_VY, z0: 51, x1: 96, y1: TAILRACE_RIM_VY, z1: 93 }),
  min: localPos(36, TAILRACE_FLOOR_VY, 51),
  max: localPos(96, TAILRACE_RIM_VY, 93),
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  waterCavities: Object.freeze([SLUICE_UPSTREAM_BASIN, SLUICE_TAILRACE_CANAL]),
});

// Turn 14 3D fluidContainers/fluidSources v2: sealed upstream + tailrace pools with strong waveM (0.032-0.036m)
// and pressurized under-gate cascade flow.
// Strictly satisfies bottomY < levelY and levelY + waveM < rimY for both pools.


export const kineticParts = Object.freeze([]);

export const spec = Object.freeze({
  id: entryId,
  name: '发条水闸门',
  nameZh: '发条水闸门',
  nameEn: 'Ancient Brass Cogwheel Sluiceway',
  lore: '深井古工坊横跨暗河石渠的玄武岩巨型水闸拱门，前后双密闭石砌青铜水渠承蓄暗河活水，顶冠咬合铜绿黄铜大齿轮与铁齿配重齿条，铆接青铜闸板控流泄水。',
  category: 'biome_wonder',
  archetype: 'SubterraneanStratumBiomeBase',
  baseClass: 'SubterraneanStratumBiomeBase',
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  grade: facadePlan.grade,
  footprintW: r4(128 * VOXEL_SIZE),
  footprintD: r4(96 * VOXEL_SIZE),
  totalHeightM: r4(112 * VOXEL_SIZE),
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  waterBasin: SLUICE_UPSTREAM_BASIN,
  tags: Object.freeze(['deepwell', 'subterranean', 'clockwork', 'sluiceway', 'water_feature']),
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

function clampBox(g, x0, y0, z0, x1, y1, z1, color, mat = 'matte_voxel') {
  const ax = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
  const bx = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
  const ay = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const by = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const az = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
  const bz = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
  g.box(ax, ay, az, bx, by, bz, color, mat);
}

function coarsePaint(kind, base, step = 6) {
  const fn = paint(kind, base);
  return (x, y, z) =>
    fn(Math.floor(x / step) * step, Math.floor(y / step) * step, Math.floor(z / step) * step);
}

// Sculpt an interlocking spoked clockwork cogwheel oriented in the XY plane
function addClockworkCogwheel(g, cx, cy, cz, radius, thickness, teethCount, P) {
  const z0 = cz - Math.floor(thickness * 0.5);
  const z1 = z0 + thickness - 1;
  const innerR = Math.max(3, radius - 4);
  for (let deg = 0; deg < 360; deg += 3) {
    const rad = (deg * Math.PI) / 180;
    for (let r = innerR; r <= radius; r += 1) {
      const px = cx + Math.round(Math.cos(rad) * r);
      const py = cy + Math.round(Math.sin(rad) * r);
      const isVerdigris = (px + py) % 7 === 0;
      const col = isVerdigris ? P.verdigris : r === radius ? P.brassBright : P.brass;
      clampBox(g, px, py, z0, px, py, z1, col, 'forged_metal');
    }
  }
  for (let t = 0; t < teethCount; t += 1) {
    const rad = (t * Math.PI * 2) / teethCount;
    for (let r = radius + 1; r <= radius + 3; r += 1) {
      const tx = cx + Math.round(Math.cos(rad) * r);
      const ty = cy + Math.round(Math.sin(rad) * r);
      clampBox(
        g,
        tx - 1,
        ty - 1,
        z0,
        tx + 1,
        ty + 1,
        z1,
        r === radius + 3 ? P.brassBright : P.brass,
        'forged_metal'
      );
    }
  }
  for (let s = 0; s < 6; s += 1) {
    const rad = (s * Math.PI) / 3;
    for (let r = 3; r <= innerR; r += 1) {
      const sx = cx + Math.round(Math.cos(rad) * r);
      const sy = cy + Math.round(Math.sin(rad) * r);
      clampBox(g, sx - 1, sy - 1, z0 + 1, sx + 1, sy + 1, z1 - 1, P.bronzeDark, 'forged_metal');
    }
  }
  g.ellipsoid(cx, cy, cz, 4, 4, thickness * 0.8, P.iron, 'forged_metal');
  clampBox(g, cx - 1, cy - 1, z0 - 2, cx + 1, cy + 1, z1 + 2, P.brassBright, 'forged_metal');
}

// Sculpted turquoise canal marker crystal clusters using ice_crystal (no glow_panel)
function addCrystalCluster(g, cx, cy, cz, height, P) {
  clampBox(g, cx - 2, cy - 1, cz - 2, cx + 2, cy, cz + 2, P.bronzeDark, 'forged_metal');
  clampBox(g, cx - 1, cy + 1, cz - 1, cx + 1, cy + height, cz + 1, P.crystalCyan, 'ice_crystal');
  clampBox(g, cx, cy + height, cz, cx, cy + height + 2, cz, P.crystalCore, 'ice_crystal');
  clampBox(
    g,
    cx - 2,
    cy + 1,
    cz,
    cx - 2,
    cy + Math.max(2, height - 3),
    cz + 1,
    P.crystalDeep,
    'ice_crystal'
  );
  clampBox(
    g,
    cx + 2,
    cy + 1,
    cz - 1,
    cx + 2,
    cy + Math.max(2, height - 2),
    cz,
    P.crystalCyan,
    'ice_crystal'
  );
}


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "deepwell_sluice_upstream_canal",
    closedShell: true,
    initialMass: 0,
    capacityL: 2639,
    spillRimY: 1.04,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "deepwell_sluice_upstream_canal_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 0,
          y: 1.04,
          z: -0.93,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.632,
      }),
      Object.freeze({
        id: "deepwell_sluice_upstream_canal_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: 0,
          y: 1.19,
          z: -1.57,
        }),
        normal: Object.freeze({
          x: 0,
          y: -1,
          z: 0,
        }),
        radiusM: 0.15,
      }),
    ]),
  }),
  Object.freeze({
    id: "deepwell_sluice_tailrace_canal",
    closedShell: true,
    initialMass: 0,
    capacityL: 2673,
    spillRimY: 0.96,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "deepwell_sluice_tailrace_canal_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 0,
          y: 0.96,
          z: 0.88,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.64,
      }),
      Object.freeze({
        id: "deepwell_sluice_tailrace_canal_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: 0,
          y: 1.11,
          z: 0.23,
        }),
        normal: Object.freeze({
          x: 0,
          y: -1,
          z: 0,
        }),
        radiusM: 0.15,
      }),
    ]),
  }),
]);
export const fluidSources = Object.freeze([
  Object.freeze({
    id: "deepwell_sluice_upstream_canal_source",
    kind: "channel_inlet",
    fluidKind: "water",
    targetContainerId: "deepwell_sluice_upstream_canal",
    position: Object.freeze([0, 1.29, -0.93]),
    normal: Object.freeze([0, -1, 0]),
    thicknessM: 0.74,
    aeratedCore: true,
    flowVelocityMps: 1.65,
    causticDepthAbsorption: 0.56,
    plungePoolFoamAnchors: Object.freeze([
      Object.freeze({ position: Object.freeze([0, 0.35, 0.85]), radiusM: 0.48 }),
    ]),
    flowRateLs: 18,
    radiusM: 0.15,
  }),
]);

function _buildDryRaw(idOrCtx = {}, maybeCtx) {
  const ctx = (typeof idOrCtx === 'string' ? maybeCtx : idOrCtx) || {};
  const lod = ctx.lodLevel ?? ctx.lod ?? 0;
  const finishCtx = { ...ctx, lodLevel: lod };

  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);

  const P = {
    basaltDark: coarsePaint('ashlar', 0x333840, 6),
    basaltMid: coarsePaint('ashlar', 0x4b525c, 6),
    basaltLight: coarsePaint('ashlar', 0x67707c, 6),
    basaltCap: 0x7e8792,
    wetCanalBed: 0x292f36,
    mortarDark: 0x2a2e33,
    mossDeep: 0x2f543b,
    mossBright: 0x4c7c52,
    brass: 0xc2933f,
    brassBright: 0xe0b65c,
    bronzeDark: 0x7d5d2b,
    bronzePlate: 0x997335,
    verdigris: 0x4c8a7d,
    iron: 0x2c323b,
    ironBright: 0x525c69,
    crystalCyan: 0x45d2c8,
    crystalCore: 0x9beee8,
    crystalDeep: 0x2a8e96,
  };

  // =========================================================================
  // 1. WATERTIGHT ENCLOSED UPSTREAM & TAILRACE CANAL TROUGHS (y = 0..27)
  //    Solid bottom slabs, side embankments, AND North/South retaining weir walls!
  // =========================================================================
  // Full continuous basalt foundation slab grounded at y = 0 (x = 2..129, z = 2..97)
  clampBox(g, 2, 0, 2, 129, 5, 97, P.basaltDark);

  // West & East canal embankment walls framing both basins
  clampBox(g, 2, 6, 2, 35, UPSTREAM_RIM_VY, 49, P.basaltMid);
  clampBox(g, 97, 6, 2, 129, UPSTREAM_RIM_VY, 49, P.basaltMid);
  clampBox(g, 2, 6, 50, 35, TAILRACE_RIM_VY, 97, P.basaltMid);
  clampBox(g, 97, 6, 50, 129, TAILRACE_RIM_VY, 97, P.basaltMid);

  // Granite embankment coping ledges along West & East sides
  clampBox(g, 2, UPSTREAM_RIM_VY, 2, 35, UPSTREAM_RIM_VY + 1, 49, P.basaltCap);
  clampBox(g, 97, UPSTREAM_RIM_VY, 2, 129, UPSTREAM_RIM_VY + 1, 49, P.basaltCap);
  clampBox(g, 2, TAILRACE_RIM_VY, 50, 35, TAILRACE_RIM_VY + 1, 97, P.basaltCap);
  clampBox(g, 97, TAILRACE_RIM_VY, 50, 129, TAILRACE_RIM_VY + 1, 97, P.basaltCap);

  // Sealed solid canal floor beds (upstream y = 6..7 -> floorY=8; tailrace y = 5 -> floorY=6)
  clampBox(g, 36, 6, 2, 96, UPSTREAM_FLOOR_VY - 1, 48, P.wetCanalBed);
  clampBox(g, 36, 5, 49, 96, TAILRACE_FLOOR_VY - 1, 97, P.wetCanalBed);

  // Bronze canal floor drainage ribs inset into the trough bottoms
  for (const bx of [46, 66, 86]) {
    clampBox(g, bx - 1, UPSTREAM_FLOOR_VY - 1, 7, bx + 1, UPSTREAM_FLOOR_VY - 1, 46, P.bronzeDark, 'forged_metal');
    clampBox(g, bx - 1, TAILRACE_FLOOR_VY - 1, 52, bx + 1, TAILRACE_FLOOR_VY - 1, 92, P.bronzeDark, 'forged_metal');
  }

  // WATERTIGHT NORTH HEADWALL (z = 2..5, y = 6..27) sealing the upstream basin completely!
  clampBox(g, 35, 6, 2, 97, UPSTREAM_RIM_VY, 5, P.basaltMid);
  clampBox(g, 35, UPSTREAM_RIM_VY, 2, 97, UPSTREAM_RIM_VY + 1, 6, P.basaltCap);
  // Bronze intake grate trim inset on the inner face of the North headwall
  clampBox(g, 42, 10, 5, 90, 22, 6, P.bronzeDark, 'forged_metal');
  for (let gx = 46; gx <= 86; gx += 8) {
    clampBox(g, gx, 10, 5, gx + 1, 23, 6, P.brass, 'forged_metal');
  }

  // WATERTIGHT SOUTH TAILRACE WEIR WALL (z = 94..97, y = 5..25) sealing the downstream basin completely!
  clampBox(g, 35, 5, 94, 97, TAILRACE_RIM_VY, 97, P.basaltMid);
  clampBox(g, 35, TAILRACE_RIM_VY, 93, 97, TAILRACE_RIM_VY + 1, 97, P.basaltCap);
  // Bronze outflow sluice-grate trim & cap bar on the South retaining weir
  clampBox(g, 42, 9, 93, 90, 18, 94, P.bronzeDark, 'forged_metal');
  for (let gx = 46; gx <= 86; gx += 8) {
    clampBox(g, gx, 9, 93, gx + 1, 20, 94, P.brass, 'forged_metal');
  }
  clampBox(g, 36, TAILRACE_RIM_VY - 1, 93, 96, TAILRACE_RIM_VY, 94, P.verdigris, 'forged_metal');

  // Strictly hollow interior water cavities (strictly inside the sealed retaining walls!)
  g.clearBox(36, UPSTREAM_FLOOR_VY, 7, 96, 30, 47);
  g.clearBox(36, TAILRACE_FLOOR_VY, 51, 96, 30, 92);

  // =========================================================================
  // 2. MONUMENTAL CARVED-BASALT SLUICEWAY ARCH & MOSSY BUTTRESS TOWERS
  // =========================================================================
  clampBox(g, 8, 6, 34, 36, 86, 64, P.basaltMid);
  clampBox(g, 96, 6, 34, 124, 86, 64, P.basaltMid);
  clampBox(g, 4, 6, 38, 10, 56, 60, P.basaltDark);
  clampBox(g, 122, 6, 38, 128, 56, 60, P.basaltDark);
  clampBox(g, 8, 66, 34, 124, 86, 64, P.basaltMid);
  clampBox(g, 6, 86, 32, 126, 88, 66, P.basaltCap);

  // Carve monumental semicircular canal archway opening through the basalt spandrel (x = 36..96)
  for (let x = 36; x <= 96; x += 1) {
    const dx = (x - 66) / 30;
    const archTop = Math.round(52 + 24 * Math.sqrt(Math.max(0, 1 - dx * dx)));
    g.clearBox(x, UPSTREAM_FLOOR_VY, 32, x, archTop, 48);
    g.clearBox(x, TAILRACE_FLOOR_VY, 49, x, archTop, 66);
  }

  // Architectural relief on Front & Rear sluiceway arch faces (`steppedPier`, `archRing`)
  const fFront = wallFrame(g, 'front', 64);
  const fRear = wallFrame(g, 'rear', 34);
  for (const stamp of [fFront, fRear]) {
    for (const px of [12, 32, 100, 120]) {
      steppedPier(stamp, { center: px, base: 10, spring: 84, half: 3, stone: P.basaltLight, trim: P.basaltCap });
    }
    archRing(stamp, {
      center: 66,
      spring: 52,
      radius: 28,
      thickness: 5,
      depth: 4,
      stone: P.basaltLight,
      joint: P.mortarDark,
      key: P.brass,
    });
    stamp(8, 82, 1, 124, 84, 3, P.verdigris);
    stamp(8, 28, 1, 35, 30, 3, P.basaltCap);
    stamp(97, 28, 1, 124, 30, 3, P.basaltCap);
  }

  // Flanking iron counterweight vertical slots & suspended cast-iron counterweights
  for (const cx of [20, 112]) {
    g.clearBox(cx - 4, 32, 60, cx + 4, 78, 66);
    clampBox(g, cx - 3, 36, 61, cx + 3, 52, 65, P.iron, 'forged_metal');
    clampBox(g, cx - 3, 42, 61, cx + 3, 44, 65, P.brass, 'forged_metal');
    clampBox(g, cx, 53, 63, cx, 84, 63, P.ironBright, 'forged_metal');
  }

  // Subterranean moss cushions clinging to damp masonry buttresses & embankments
  for (const [mx, my, mz, rx, ry, rz, col] of [
    [14, 28, 18, 6, 3, 8, P.mossDeep],
    [118, 28, 20, 6, 3, 8, P.mossBright],
    [14, 26, 78, 6, 3, 9, P.mossBright],
    [118, 26, 80, 6, 3, 9, P.mossDeep],
    [34, 40, 34, 3, 8, 3, P.mossDeep],
    [98, 42, 64, 3, 9, 3, P.mossBright],
  ]) {
    g.ellipsoid(mx, my, mz, rx, ry, rz, col, 'matte_voxel');
  }

  // =========================================================================
  // 3. RIVETED BRONZE FLOODGATE BULKHEAD & TOOTHED IRON COUNTERWEIGHT RACKS
  // =========================================================================
  // Partially raised riveted bronze bulkhead (x = 35..97, z = 48..50, y = 16..56)
  // Leaves active under-gate discharge slot open between upstream & tailrace pools!
  clampBox(g, 35, 16, 48, 97, 56, 50, P.bronzePlate, 'forged_metal');
  for (const rx of [37, 52, 66, 80, 95]) {
    clampBox(g, rx - 1, 16, 47, rx + 1, 56, 51, P.bronzeDark, 'forged_metal');
  }
  for (const ry of [17, 29, 41, 52]) {
    clampBox(g, 35, ry, 47, 97, ry + 2, 51, P.brass, 'forged_metal');
    for (let x = 40; x <= 92; x += 6) {
      clampBox(g, x, ry + 1, 46, x, ry + 1, 52, P.brassBright, 'forged_metal');
    }
  }
  clampBox(g, 38, 19, 48, 94, 23, 50, P.verdigris, 'forged_metal');

  // Twin vertical toothed iron counterweight racks rising through gallery deck (x = 46 & 86)
  for (const rx of [46, 86]) {
    clampBox(g, rx - 2, 56, 48, rx + 2, 98, 50, P.iron, 'forged_metal');
    for (let ry = 60; ry <= 96; ry += 4) {
      clampBox(g, rx - 3, ry, 48, rx + 3, ry + 1, 50, P.ironBright, 'forged_metal');
    }
  }

  // =========================================================================
  // 4. INTERLOCKING VERDIGRIS-BRASS CLOCKWORK COGWHEELS (y = 76..111)
  // =========================================================================
  for (const gx of [30, 56, 76, 102]) {
    clampBox(g, gx - 2, 88, 44, gx + 2, 102, 54, P.iron, 'forged_metal');
    clampBox(g, gx - 3, 88, 43, gx + 3, 90, 55, P.bronzeDark, 'forged_metal');
  }
  clampBox(g, 28, 96, 47, 104, 98, 51, P.ironBright, 'forged_metal');

  // Central master verdigris-brass cogwheel, side pinions & rear escapement wheel
  addClockworkCogwheel(g, 66, 95, 49, 13, 5, 16, P);
  addClockworkCogwheel(g, 44, 90, 49, 8, 5, 12, P);
  addClockworkCogwheel(g, 88, 90, 49, 8, 5, 12, P);
  addClockworkCogwheel(g, 66, 97, 41, 9, 3, 12, P);

  // =========================================================================
  // 5. TURQUOISE CANAL MARKER CRYSTAL CLUSTERS (`ice_crystal`, zero glow_panel)
  // =========================================================================
  addCrystalCluster(g, 32, UPSTREAM_RIM_VY + 2, 18, 8, P);
  addCrystalCluster(g, 100, UPSTREAM_RIM_VY + 2, 18, 8, P);
  addCrystalCluster(g, 32, TAILRACE_RIM_VY + 2, 80, 8, P);
  addCrystalCluster(g, 100, TAILRACE_RIM_VY + 2, 80, 8, P);
  addCrystalCluster(g, 16, 89, 49, 10, P);
  addCrystalCluster(g, 116, 89, 49, 10, P);

  // =========================================================================
  // 6. KINETIC METADATA & RUNTIME `fluidContainers/fluidSources` v2
  // =========================================================================
  const { minVX, minVY, minVZ, maxVX, maxVZ } = measureOccupiedBounds(g);
  const cx = (minVX + maxVX + 1) * 0.5;
  const cz = (minVZ + maxVZ + 1) * 0.5;
  const toLocal = (x, y, z) =>
    Object.freeze([
      r5((x - cx) * VOXEL_SIZE),
      r5((y - minVY) * VOXEL_SIZE),
      r5((z - cz) * VOXEL_SIZE),
    ]);

  const kineticMetadata = Object.freeze([
    Object.freeze({
      id: 'master_brass_cogwheel',
      kind: 'rotating_cogwheel',
      pivot: toLocal(66, 95, 49),
      axis: Object.freeze([0, 0, 1]),
      rpm: 2.5,
    }),
    Object.freeze({
      id: 'west_rack_pinion',
      kind: 'rotating_cogwheel',
      pivot: toLocal(44, 90, 49),
      axis: Object.freeze([0, 0, -1]),
      rpm: 3.33,
    }),
    Object.freeze({
      id: 'east_rack_pinion',
      kind: 'rotating_cogwheel',
      pivot: toLocal(88, 90, 49),
      axis: Object.freeze([0, 0, -1]),
      rpm: 3.33,
    }),
    Object.freeze({
      id: 'bronze_floodgate_bulkhead',
      kind: 'vertical_gate_lift',
      pivot: toLocal(66, 35, 49),
      axis: Object.freeze([0, 1, 0]),
      travelMeters: r4(26 * VOXEL_SIZE),
    }),
  ]);

    _w22aRetagMatte(g, (x, y, z, r, gr, b) => {
    if (gr > r + 10 && gr > b + 6) return 'moss';
    if (r > gr + 15 && r > 80 && b < 80) return 'timber';
    if (r < 78 && gr < 80 && b < 88) return 'basalt';
    return 'stone';
  });
  return finish(entryId, g, finishCtx, {
    spec,
    facadePlan,
    interiorMeta,
    kineticParts,
    kineticMetadata,
    groundOffsetY: 0,
  });
}

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_p3a_sluice_water',
    kind: 'water',
    label: 'Inspect the pressurized upstream and tailrace sluice channels',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.0, z: 2.2 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.0, z: 1.4 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.0, z: 2.4 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_p3a_sluice_clue',
    kind: 'clue',
    label: 'Inspect toothed iron counterweight rack and verdigris-brass gears',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 1.4, y: 1.2, z: 0.4 }), yaw: -Math.PI * 0.5 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.9, y: 1.4, z: 0.1 }), yaw: -Math.PI * 0.5 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 1.6, y: 1.2, z: 0.5 }), yaw: Math.PI * 0.5 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'p3a_sluice_water_port',
      kind: 'water',
      socket: 'sock_p3a_sluice_water',
      at: Object.freeze([0, 1.0, 1.4]),
    }),
    Object.freeze({
      id: 'p3a_sluice_gear_clue',
      kind: 'clue',
      socket: 'sock_p3a_sluice_clue',
      at: Object.freeze([0.9, 1.4, 0.1]),
    }),
  ]),
});

export const atmosphereProfile = Object.freeze({
  mode: 'everyday_calm',
  fogDensity: 0.015,
  mistLayerHeightM: 0.95,
  sprayIntensity: 0.22,
  windDriftMps: 1.3,
  ambientWarmth: 0.46,
});

export default Object.freeze({
  entryId,
  facadePlan,
  interiorMeta,
  kineticParts,
  spec,
  fluidContainers,
  fluidSources,
  interactionSockets,
  atomicSpec,
  atmosphereProfile,
  build,
});

export function build(...args) {
  const h = _buildDryRaw(...args);
  if (h && typeof h === 'object') {
    h.fluidContainers = fluidContainers;
    h.fluidSources = fluidSources;
    h.interactionSockets = interactionSockets;
    h.atomicSpec = atomicSpec;
    h.atmosphereProfile = atmosphereProfile;
    if (h.interiorMeta && typeof h.interiorMeta === 'object' && !Object.isFrozen(h.interiorMeta)) {
      h.interiorMeta.fluidContainers = fluidContainers;
    }
  }
  return h;
}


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
