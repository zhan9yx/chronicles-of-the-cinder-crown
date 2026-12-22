/**
 * @file src/content/packs/labyrinth_structures/deepwell_biomes_and_living_npcs/wt_02_clockwork_sluice_floodgate.js
 * Phase 1 Procedural Water Features (WT-02 Seat 9) Mastercraft module:
 * `c7_dw_clockwork_sluice_floodgate` (发条水闸门 / Ancient Brass Cogwheel Sluiceway).
 *
 * Subterranean deepwell monumental clockwork sluiceway arch:
 * - Grounded at y = 0 with carved basalt canal embankments, stepped mossy masonry
 *   buttresses, and a monumental vaulted basalt arch spanning a strictly hollow
 *   recessed dry-stone subterranean canal (zero baked static flat water voxels).
 * - Partially raised riveted bronze floodgate bulkhead with twin vertical toothed
 *   iron counterweight racks, flanking iron counterweights, and interlocking
 *   verdigris-brass clockwork cogwheels crowning the machinery gallery (`kineticMetadata`).
 * - Bioluminescent cyan-teal canal marker crystal clusters (`emissive_glass`) set in
 *   bronze sconces along the canal walls and buttress finials.
 * - Registered `spec.waterBasin`, `interiorMeta.waterCavities`, and live runtime
 *   `waterFeatures` (`surface` + `cascade`).
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c7_dw_clockwork_sluice_floodgate';

const VOXEL_SIZE = 0.04; // <= 0.05m (flora_and_landforms V3 standard)
const DIM_X = 132; // 5.28m (occupied x = 2..129 -> 128 voxels = 5.12m)
const DIM_Y = 116; // 4.64m (occupied y = 0..111 -> 112 voxels = 4.48m)
const DIM_Z = 100; // 4.00m (occupied z = 2..97 -> 96 voxels = 3.84m)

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

const UPSTREAM_FLOOR_VY = 8;
const UPSTREAM_RIM_VY = 26;
const UPSTREAM_WATER_VY = 22.0;
const TAILRACE_FLOOR_VY = 6;
const TAILRACE_RIM_VY = 24;
const TAILRACE_WATER_VY = 14.5;

const SLUICE_UPSTREAM_BASIN = Object.freeze({
  id: 'deepwell_sluice_upstream_canal',
  kind: 'subterranean_sluice_canal',
  floorY: r4(UPSTREAM_FLOOR_VY * VOXEL_SIZE),
  rimY: r4(UPSTREAM_RIM_VY * VOXEL_SIZE),
  waterY: r4(UPSTREAM_WATER_VY * VOXEL_SIZE),
  freeboard: r4((UPSTREAM_RIM_VY - UPSTREAM_WATER_VY) * VOXEL_SIZE),
  outlet: localPos(66, TAILRACE_WATER_VY, 96),
  bedYMeters: r4(UPSTREAM_FLOOR_VY * VOXEL_SIZE),
  rimYMeters: r4(UPSTREAM_RIM_VY * VOXEL_SIZE),
  surfaceYMeters: r4(UPSTREAM_WATER_VY * VOXEL_SIZE),
  boundsVoxels: Object.freeze({ x0: 36, y0: UPSTREAM_FLOOR_VY, z0: 2, x1: 96, y1: UPSTREAM_RIM_VY, z1: 47 }),
  rimBoundsVoxels: Object.freeze({ x0: 2, y0: 0, z0: 2, x1: 129, y1: 28, z1: 97 }),
  min: localPos(36, UPSTREAM_FLOOR_VY, 2),
  max: localPos(97, UPSTREAM_RIM_VY, 48),
});

const SLUICE_TAILRACE_CANAL = Object.freeze({
  id: 'deepwell_sluice_tailrace_canal',
  kind: 'subterranean_tailrace_canal',
  floorY: r4(TAILRACE_FLOOR_VY * VOXEL_SIZE),
  rimY: r4(TAILRACE_RIM_VY * VOXEL_SIZE),
  waterY: r4(TAILRACE_WATER_VY * VOXEL_SIZE),
  freeboard: r4((TAILRACE_RIM_VY - TAILRACE_WATER_VY) * VOXEL_SIZE),
  outlet: localPos(66, TAILRACE_WATER_VY, 97),
  bedYMeters: r4(TAILRACE_FLOOR_VY * VOXEL_SIZE),
  rimYMeters: r4(TAILRACE_RIM_VY * VOXEL_SIZE),
  surfaceYMeters: r4(TAILRACE_WATER_VY * VOXEL_SIZE),
  boundsVoxels: Object.freeze({ x0: 36, y0: TAILRACE_FLOOR_VY, z0: 52, x1: 96, y1: TAILRACE_RIM_VY, z1: 97 }),
  min: localPos(36, TAILRACE_FLOOR_VY, 52),
  max: localPos(97, TAILRACE_RIM_VY, 98),
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  waterCavities: Object.freeze([SLUICE_UPSTREAM_BASIN, SLUICE_TAILRACE_CANAL]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '发条水闸门',
  nameZh: '发条水闸门',
  nameEn: 'Ancient Brass Cogwheel Sluiceway',
  lore: '深井古工坊横跨暗河石渠的玄武岩巨型水闸拱门，顶冠咬合铜绿黄铜大齿轮与铁齿配重齿条，铆接青铜闸板控流泄水，渠壁嵌幽蓝荧光导流晶簇。',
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
  return (x, y, z) => fn(Math.floor(x / step) * step, Math.floor(y / step) * step, Math.floor(z / step) * step);
}

// Sculpt an interlocking spoked clockwork cogwheel oriented in the XY plane
function addClockworkCogwheel(g, cx, cy, cz, radius, thickness, teethCount, P) {
  const z0 = cz - Math.floor(thickness * 0.5);
  const z1 = z0 + thickness - 1;
  const innerR = Math.max(3, radius - 4);
  // Outer toothed rim ring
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
  // Sculpted perimeter gear teeth
  for (let t = 0; t < teethCount; t += 1) {
    const rad = (t * Math.PI * 2) / teethCount;
    for (let r = radius + 1; r <= radius + 3; r += 1) {
      const tx = cx + Math.round(Math.cos(rad) * r);
      const ty = cy + Math.round(Math.sin(rad) * r);
      clampBox(g, tx - 1, ty - 1, z0, tx + 1, ty + 1, z1, r === radius + 3 ? P.brassBright : P.brass, 'forged_metal');
    }
  }
  // 6 heavy radial spokes
  for (let s = 0; s < 6; s += 1) {
    const rad = (s * Math.PI) / 3;
    for (let r = 3; r <= innerR; r += 1) {
      const sx = cx + Math.round(Math.cos(rad) * r);
      const sy = cy + Math.round(Math.sin(rad) * r);
      clampBox(g, sx - 1, sy - 1, z0 + 1, sx + 1, sy + 1, z1 - 1, P.bronzeDark, 'forged_metal');
    }
  }
  // Forged-iron central hub & axle shaft
  g.ellipsoid(cx, cy, cz, 4, 4, thickness * 0.8, P.iron, 'forged_metal');
  clampBox(g, cx - 1, cy - 1, z0 - 2, cx + 1, cy + 1, z1 + 2, P.brassBright, 'forged_metal');
}

function addCrystalCluster(g, cx, cy, cz, height, P) {
  clampBox(g, cx - 2, cy - 1, cz - 2, cx + 2, cy, cz + 2, P.bronzeDark, 'forged_metal');
  clampBox(g, cx - 1, cy + 1, cz - 1, cx + 1, cy + height, cz + 1, P.crystalCyan, 'emissive_glass');
  clampBox(g, cx, cy + height, cz, cx, cy + height + 2, cz, P.crystalCore, 'emissive_glass');
  clampBox(g, cx - 2, cy + 1, cz, cx - 2, cy + Math.max(2, height - 3), cz + 1, P.crystalDeep, 'emissive_glass');
  clampBox(g, cx + 2, cy + 1, cz - 1, cx + 2, cy + Math.max(2, height - 2), cz, P.crystalCyan, 'emissive_glass');
}


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "deepwell_sluice_upstream_canal",
    closedShell: true,
    initialMass: 0,
    capacityL: 3110,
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
          z: 0,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.72,
      }),
      Object.freeze({
        id: "deepwell_sluice_upstream_canal_outlet",
        kind: "outlet",
        localPos: Object.freeze({
          x: 0,
          y: 0.58,
          z: 1.84,
        }),
        normal: Object.freeze({
          x: 0,
          y: 0,
          z: 1,
        }),
        radiusM: 0.12,
      }),
    ]),
  }),
  Object.freeze({
    id: "deepwell_sluice_tailrace_canal",
    closedShell: true,
    initialMass: 0,
    capacityL: 3110,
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
          z: 0,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.72,
      }),
      Object.freeze({
        id: "deepwell_sluice_tailrace_canal_outlet",
        kind: "outlet",
        localPos: Object.freeze({
          x: 0,
          y: 0.58,
          z: 1.88,
        }),
        normal: Object.freeze({
          x: 0,
          y: 0,
          z: 1,
        }),
        radiusM: 0.12,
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
    position: Object.freeze([0, 1.29, 0]),
    normal: Object.freeze([0, -1, 0]),
    thicknessM: 0.72,
    aeratedCore: true,
    flowVelocityMps: 1.55,
    causticDepthAbsorption: 0.54,
    plungePoolFoamAnchors: Object.freeze([
      Object.freeze({ position: Object.freeze([0, 0.35, 0.9]), radiusM: 0.48 }),
    ]),
    flowRateLs: 18,
    radiusM: 0.15,
  }),
]);

function _buildDryRaw(ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);

  const P = {
    basaltDark: coarsePaint('ashlar', 0x333840, 5),
    basaltMid: coarsePaint('ashlar', 0x4b525c, 5),
    basaltLight: coarsePaint('ashlar', 0x67707c, 5),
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
    crystalCyan: 0x45e8dc,
    crystalCore: 0xa2fff7,
    crystalDeep: 0x289fa8,
  };

  // =========================================================================
  // 1. RECESSED SUBTERRANEAN DRY-STONE CANAL & BASALT EMBANKMENTS (y = 0..27)
  //    (STRICTLY HOLLOW waterCavities - ZERO BAKED STATIC WATER VOXELS!)
  // =========================================================================
  // Full grounded basalt canal bed & subterranean walkway piers (x = 2..129, z = 2..97)
  clampBox(g, 2, 0, 2, 129, 5, 97, P.basaltDark);
  // West & East canal embankment walls framing the deep recessed canal
  clampBox(g, 2, 6, 2, 35, UPSTREAM_RIM_VY, 49, P.basaltMid);
  clampBox(g, 97, 6, 2, 129, UPSTREAM_RIM_VY, 49, P.basaltMid);
  clampBox(g, 2, 6, 50, 35, TAILRACE_RIM_VY, 97, P.basaltMid);
  clampBox(g, 97, 6, 50, 129, TAILRACE_RIM_VY, 97, P.basaltMid);
  // Granite embankment coping ledges
  clampBox(g, 2, UPSTREAM_RIM_VY, 2, 35, UPSTREAM_RIM_VY + 1, 49, P.basaltCap);
  clampBox(g, 97, UPSTREAM_RIM_VY, 2, 129, UPSTREAM_RIM_VY + 1, 49, P.basaltCap);
  clampBox(g, 2, TAILRACE_RIM_VY, 50, 35, TAILRACE_RIM_VY + 1, 97, P.basaltCap);
  clampBox(g, 97, TAILRACE_RIM_VY, 50, 129, TAILRACE_RIM_VY + 1, 97, P.basaltCap);

  // Carve strictly hollow dry-stone canal bed (upstream y = 8, downstream y = 6)
  clampBox(g, 36, 6, 2, 96, UPSTREAM_FLOOR_VY - 1, 48, P.wetCanalBed);
  g.clearBox(36, UPSTREAM_FLOOR_VY, 2, 96, 30, 48);
  clampBox(g, 36, 5, 49, 96, TAILRACE_FLOOR_VY - 1, 97, P.wetCanalBed);
  g.clearBox(36, TAILRACE_FLOOR_VY, 49, 96, 30, 97);

  // =========================================================================
  // 2. MONUMENTAL CARVED-BASALT SLUICEWAY ARCH & MOSSY BUTTRESS TOWERS
  // =========================================================================
  // Twin heavy battered basalt pylon towers (West x = 8..36, East x = 96..124, z = 34..64)
  clampBox(g, 8, 6, 34, 36, 86, 64, P.basaltMid);
  clampBox(g, 96, 6, 34, 124, 86, 64, P.basaltMid);
  // Battered outer buttress wings stepping out to x = 4 and x = 128
  clampBox(g, 4, 6, 38, 10, 56, 60, P.basaltDark);
  clampBox(g, 122, 6, 38, 128, 56, 60, P.basaltDark);
  // Overhead basalt arch spandrel bridge & machinery gallery deck (x = 8..124, y = 66..88)
  clampBox(g, 8, 66, 34, 124, 86, 64, P.basaltMid);
  clampBox(g, 6, 86, 32, 126, 88, 66, P.basaltCap);

  // Carve monumental semicircular canal archway opening through the basalt spandrel (x = 36..96)
  for (let x = 36; x <= 96; x += 1) {
    const dx = (x - 66) / 30;
    const archTop = Math.round(52 + 24 * Math.sqrt(Math.max(0, 1 - dx * dx)));
    g.clearBox(x, TAILRACE_FLOOR_VY, 32, x, archTop, 66);
  }

  // Architectural Relief on Front & Rear sluiceway arch faces (`steppedPier`, `archRing`)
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
    // Horizontal carved basalt cornice & verdigris bronze frieze band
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

  // Subterranean moss curtains clinging to damp masonry buttresses & canal embankments
  for (const [mx, my, mz, rx, ry, rz, col] of [
    [14, 28, 18, 6, 3, 8, P.mossDeep],
    [118, 28, 20, 6, 3, 8, P.mossBright],
    [14, 26, 78, 6, 3, 9, P.mossBright],
    [118, 26, 80, 6, 3, 9, P.mossDeep],
    [34, 40, 34, 3, 8, 3, P.mossDeep],
    [98, 42, 64, 3, 9, 3, P.mossBright],
  ]) {
    g.ellipsoid(mx, my, mz, rx, ry, rz, col);
  }

  // =========================================================================
  // 3. RIVETED BRONZE FLOODGATE BULKHEAD & TOOTHED IRON COUNTERWEIGHT RACKS
  // =========================================================================
  // Partially raised riveted bronze bulkhead (x = 35..97, z = 47..51, y = 15..56)
  // Leaves active pressurized underflow discharge slot y = 8..14 open beneath the gate!
  clampBox(g, 35, 15, 48, 97, 56, 50, P.bronzePlate, 'forged_metal');
  // Recessed verdigris patina panels & raised riveted bronze cross-ribs
  for (const rx of [37, 52, 66, 80, 95]) {
    clampBox(g, rx - 1, 15, 47, rx + 1, 56, 51, P.bronzeDark, 'forged_metal');
  }
  for (const ry of [16, 28, 40, 52]) {
    clampBox(g, 35, ry, 47, 97, ry + 2, 51, P.brass, 'forged_metal');
    for (let x = 40; x <= 92; x += 6) {
      clampBox(g, x, ry + 1, 46, x, ry + 1, 52, P.brassBright, 'forged_metal');
    }
  }
  // Subtle verdigris patina oxidation band near waterline of the bronze bulkhead
  clampBox(g, 38, 18, 48, 94, 23, 50, P.verdigris, 'forged_metal');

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
  // Cast-iron machinery gantry stanchions rising from the gallery deck (y = 88..104)
  for (const gx of [30, 56, 76, 102]) {
    clampBox(g, gx - 2, 88, 44, gx + 2, 102, 54, P.iron, 'forged_metal');
    clampBox(g, gx - 3, 88, 43, gx + 3, 90, 55, P.bronzeDark, 'forged_metal');
  }
  clampBox(g, 28, 96, 47, 104, 98, 51, P.ironBright, 'forged_metal');

  // Central Master Verdigris-Brass Cogwheel (x = 66, y = 95, z = 49, radius = 13 + 3 teeth -> y = 111!)
  addClockworkCogwheel(g, 66, 95, 49, 13, 5, 16, P);
  // Twin Meshing Side Pinion Cogwheels engaging the master gear & vertical toothed racks
  addClockworkCogwheel(g, 44, 90, 49, 8, 5, 12, P);
  addClockworkCogwheel(g, 88, 90, 49, 8, 5, 12, P);
  // Secondary Rear Escapement Cogwheel offset at z = 41
  addClockworkCogwheel(g, 66, 97, 41, 9, 3, 12, P);

  // =========================================================================
  // 5. BIOLUMINESCENT CANAL MARKER CRYSTALS (`emissive_glass`)
  // =========================================================================
  // Glowing cyan-teal marker crystal clusters along both canal embankments & tower crowns
  addCrystalCluster(g, 32, UPSTREAM_RIM_VY + 2, 18, 8, P);
  addCrystalCluster(g, 100, UPSTREAM_RIM_VY + 2, 18, 8, P);
  addCrystalCluster(g, 32, TAILRACE_RIM_VY + 2, 80, 8, P);
  addCrystalCluster(g, 100, TAILRACE_RIM_VY + 2, 80, 8, P);
  addCrystalCluster(g, 16, 89, 49, 10, P);
  addCrystalCluster(g, 116, 89, 49, 10, P);

  // =========================================================================
  // 6. LOCAL WORLD-SPACE MAPPING FOR `waterFeatures` & `kineticMetadata`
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

  

  const kineticParts = Object.freeze([]);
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

  return finish(entryId, g, ctx, {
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
    id: 'sock_wt02_sluice_water',
    kind: 'water',
    label: 'Inspect the dry upstream and tailrace clockwork sluice canals',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.0, z: 2.2 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.0, z: 1.4 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.0, z: 2.4 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_wt02_sluice_clue',
    kind: 'clue',
    label: 'Inspect brass clockwork cogwheels and counterweight rack',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -1.4, y: 1.2, z: 0.4 }), yaw: Math.PI * 0.5 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -0.9, y: 1.4, z: 0.1 }), yaw: Math.PI * 0.5 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -1.6, y: 1.2, z: 0.5 }), yaw: -Math.PI * 0.5 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'wt02_sluice_water_port',
      kind: 'water',
      socket: 'sock_wt02_sluice_water',
      at: Object.freeze([0, 1.0, 1.4]),
    }),
    Object.freeze({
      id: 'wt02_sluice_gear_clue',
      kind: 'clue',
      socket: 'sock_wt02_sluice_clue',
      at: Object.freeze([-0.9, 1.4, 0.1]),
    }),
  ]),
});

export const atmosphereProfile = Object.freeze({
  mode: 'everyday_calm',
  fogDensity: 0.015,
  mistLayerHeightM: 0.9,
  sprayIntensity: 0.2,
  windDriftMps: 1.2,
  ambientWarmth: 0.48,
});

export default Object.freeze({
  entryId,
  facadePlan,
  interiorMeta,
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
