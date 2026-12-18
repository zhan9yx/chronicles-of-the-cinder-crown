/**
 * @file src/content/packs/labyrinth_structures/deepwell_boss_arenas_and_relics/wt_03_miasma_exhaust_sluice.js
 * Phase 1 Procedural Water Features standalone dungeon prop module (WT-03 Seat 2):
 * `c8_dwb_mech_miasma_exhaust_sluice` (毒沼排风闸 / Miasma Exhaust Louver Damper).
 *
 * Corroded verdigris-copper and riveted iron dungeon miasma-exhaust louver damper grounded at y = 0:
 * - Seated atop a stepped mossy stone sump-drain basin with a deep recessed dry-stone sump
 *   cavity (ZERO baked flat fluid voxels).
 * - Heavy riveted iron housing clad in oxidized verdigris-copper plates with five angled
 *   exhaust louver vanes, an east-side counterweighted lever bar, an alchemical hazard
 *   warning plaque, and west-side glowing green pressure-gauge vials (`emissive_glass`).
 * - Exact `spec.waterBasin` (with `fluidKind: 'miasma_brine'`), `interiorMeta.waterCavities`,
 *   runtime `waterFeatures` (`tint: 0x3b6e42`), `kineticParts = []`, and `kineticMetadata`.
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_dwb_mech_miasma_exhaust_sluice';

const VOXEL_SIZE = 0.008; // 8mm small_props_culinary_relics V3 standard (<= 0.008m)
const DIM_X = 114; // 0.912m
const DIM_Y = 98; // 0.784m
const DIM_Z = 88; // 0.704m

const FLOOR_VY = 10; // 0.080m recessed dry-stone sump floor
const WATER_VY = 26; // 0.208m runtime miasma brine surface
const RIM_VY = 32; // 0.256m mossy stone sump rim crest

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

export const facadePlan = Object.freeze({
  a: 10,
  b: 104,
  c: 12,
  d: 76,
  grade: 6,
  plate: 92,
});

const WATER_BASIN = Object.freeze({
  id: 'miasma_sump_drain_cavity',
  kind: 'miasma_sump_basin',
  fluidKind: 'miasma_brine',
  floorY: r4(FLOOR_VY * VOXEL_SIZE),
  rimY: r4(RIM_VY * VOXEL_SIZE),
  waterY: r4(WATER_VY * VOXEL_SIZE),
  freeboard: r4((RIM_VY - WATER_VY) * VOXEL_SIZE),
  outlet: Object.freeze([0, r4(WATER_VY * VOXEL_SIZE), r4(34 * VOXEL_SIZE)]),
  boundsVoxels: Object.freeze({ x0: 16, x1: 96, y0: FLOOR_VY, y1: RIM_VY, z0: 20, z1: 68 }),
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  waterCavities: Object.freeze([
    Object.freeze({
      id: WATER_BASIN.id,
      kind: WATER_BASIN.kind,
      fluidKind: WATER_BASIN.fluidKind,
      bedYMeters: WATER_BASIN.floorY,
      rimYMeters: WATER_BASIN.rimY,
      surfaceYMeters: WATER_BASIN.waterY,
      freeboardMeters: WATER_BASIN.freeboard,
      outlet: WATER_BASIN.outlet,
      boundsVoxels: WATER_BASIN.boundsVoxels,
    }),
  ]),
});

export const kineticMetadata = Object.freeze([
  Object.freeze({
    id: 'exhaust_louver_vane_bank',
    mode: 'actuator',
    axis: 'x',
    minAngleRad: 0,
    maxAngleRad: r4(Math.PI * 0.28),
    description: 'Five linked iron exhaust louver vanes controlling miasma vent draft',
  }),
  Object.freeze({
    id: 'side_counterweight_lever',
    mode: 'actuator',
    axis: 'x',
    minAngleRad: r4(-Math.PI * 0.22),
    maxAngleRad: r4(Math.PI * 0.22),
    description: 'East-side forged-iron counterweight lever bar driving the louver linkage',
  }),
]);

export const spec = Object.freeze({
  id: entryId,
  name: '毒沼排风闸',
  nameZh: '毒沼排风闸',
  nameEn: 'Miasma Exhaust Louver Damper',
  lore: '苔石积液井之上架设铜绿蚀斑与铆钉铁排风百叶闸，侧置配重拉杆、炼金警示铭牌与幽绿气压玻璃管，直通地牢毒沼暗槽。',
  category: 'prop',
  archetype: 'IsekaiRelicAndGuildArtifactBase',
  baseClass: 'IsekaiRelicAndGuildArtifactBase',
  polityId: 'kingdom_deepwell_labyrinth',
  grade: 6,
  footprintW: r3(104 * VOXEL_SIZE),
  footprintD: r3(70 * VOXEL_SIZE),
  wallHeightM: r3(94 * VOXEL_SIZE),
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  waterBasin: WATER_BASIN,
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

function coarsePaint(kind, base, step = 6) {
  const fn = paint(kind, base);
  return (x, y, z) =>
    fn(Math.floor(x / step) * step, Math.floor(y / step) * step, Math.floor(z / step) * step);
}


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "miasma_sump_drain_cavity",
    closedShell: true,
    initialMass: 0,
    capacityL: 43,
    spillRimY: 0.256,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "miasma_sump_drain_cavity_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 0,
          y: 0.256,
          z: 0,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.1536,
      }),
      Object.freeze({
        id: "miasma_sump_drain_cavity_outlet",
        kind: "outlet",
        localPos: Object.freeze({
          x: 0,
          y: 0.208,
          z: 0.272,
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
    id: "miasma_sump_drain_cavity_source",
    kind: "channel_inlet",
    flowRateLs: 18,
    localPos: Object.freeze({
      x: 0,
      y: 0.506,
      z: 0,
    }),
    normal: Object.freeze({
      x: 0,
      y: -1,
      z: 0,
    }),
    radiusM: 0.15,
  }),
]);

function _buildDryRaw(ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);

  const P = {
    sumpFootDark: coarsePaint('ashlar', 0x3b403c, 6),
    sumpStone: coarsePaint('ashlar', 0x565c57, 6),
    sumpMoss: 0x455e3f,
    sumpCap: 0x717770,
    sumpBed: 0x313632,
    ironDark: 0x2c3036,
    ironMid: 0x444b54,
    ironRivet: 0x626b75,
    copperAged: 0x8f5236,
    copperRust: 0x6e3a24,
    verdigrisMid: 0x4b8773,
    verdigrisLight: 0x68ab94,
    verdigrisDeep: 0x346353,
    brassTrim: 0xc29540,
    hazardYellow: 0xdba62e,
    hazardBlack: 0x232528,
    miasmaGlowBright: 0x6bf57c,
    miasmaGlowMid: 0x34c44f,
    pipeDark: 0x3a4247,
  };

  // =========================================================================
  // 1. STEPPED MOSSY STONE SUMP-DRAIN BASIN & HOLLOW CAVITY (y = 0..32)
  //    Strictly hollow dry-stone cavity (ZERO baked flat fluid voxels!)
  // =========================================================================
  clampBox(g, 6, 0, 10, 106, 5, 78, P.sumpFootDark);
  clampBox(g, 9, 6, 13, 103, RIM_VY - 2, 75, P.sumpStone);
  // Projecting stone sump coping rim (y = 30..32)
  clampBox(g, 8, RIM_VY - 2, 12, 104, RIM_VY, 76, P.sumpCap);
  // Moss patches creeping up the sump stone corners
  for (const [mx, mz] of [[9, 13], [98, 13], [9, 69], [98, 69]]) {
    clampBox(g, mx, 6, mz, mx + 5, 18, mz + 6, P.sumpMoss);
  }
  // Carve deep recessed dry-stone sump cavity (x = 16..96, z = 20..68, y = 10..32)
  g.clearBox(16, FLOOR_VY, 20, 96, RIM_VY + 2, 68);
  clampBox(g, 16, FLOOR_VY - 2, 20, 96, FLOOR_VY - 1, 68, P.sumpBed);
  // Front overflow iron grate slot on south sump wall (x = 48..64, y = 25..29, z = 69..77)
  g.clearBox(48, WATER_VY - 1, 69, 64, WATER_VY + 2, 77);
  for (let gx = 49; gx <= 63; gx += 3) {
    clampBox(g, gx, WATER_VY - 1, 74, gx, WATER_VY + 2, 76, P.ironDark, 'forged_metal');
  }

  // =========================================================================
  // 2. CORRODED VERDIGRIS-COPPER & RIVETED IRON LOUVER DAMPER HOUSING (y = 32..92)
  // =========================================================================
  // Seated cleanly over the rear/middle sump walls (x = 18..94, z = 14..52)
  // leaving the front half of the sump basin (z = 52..68) open to view!
  clampBox(g, 18, RIM_VY, 14, 94, 90, 52, P.verdigrisMid);
  // Carve hollow exhaust air-duct throat opening straight down into the sump cavity!
  g.clearBox(24, RIM_VY, 20, 88, 84, 54);
  // Back duct shroud closed with corroded copper & verdigris plating
  clampBox(g, 20, RIM_VY, 14, 92, 88, 19, P.copperAged);
  clampBox(g, 26, 40, 14, 86, 78, 15, P.verdigrisDeep);

  // Heavy riveted iron perimeter structural frame & corner flanges
  for (const fx of [18, 91]) {
    clampBox(g, fx, RIM_VY, 14, fx + 3, 92, 53, P.ironDark, 'forged_metal');
    for (let ry = 36; ry <= 88; ry += 8) {
      clampBox(g, fx - 1, ry, 52, fx + 4, ry + 1, 54, P.ironRivet, 'forged_metal');
    }
  }
  // Top riveted iron duct cowl hood (y = 84..94) with copper exhaust stack collar
  clampBox(g, 17, 84, 13, 95, 92, 54, P.ironMid, 'forged_metal');
  clampBox(g, 22, 92, 16, 90, 94, 48, P.verdigrisLight);
  clampBox(g, 38, 94, 22, 74, 96, 42, P.copperRust, 'forged_metal');
  g.clearBox(42, 93, 26, 70, 97, 38);

  // Oxidized verdigris-copper side cladding bands on West & East housing cheeks
  for (const sx of [17, 94]) {
    clampBox(g, sx, 40, 20, sx, 80, 46, P.verdigrisLight);
    clampBox(g, sx, 54, 24, sx, 68, 42, P.copperAged);
  }

  // Five Angled Iron Exhaust Louver Vanes across the front duct throat (x = 24..88)
  for (const vy of [39, 48, 57, 66, 75]) {
    for (let step = 0; step < 5; step += 1) {
      clampBox(
        g,
        24,
        vy + 4 - step,
        45 + step,
        88,
        vy + 5 - step,
        46 + step,
        step === 0 ? P.ironRivet : P.ironMid,
        'forged_metal'
      );
    }
  }
  // Central vertical iron louver linkage bar
  clampBox(g, 55, 38, 49, 57, 80, 51, P.brassTrim, 'forged_metal');

  // =========================================================================
  // 3. WARNING ALCHEMICAL HAZARD PLAQUE ABOVE LOUVER THROAT (y = 84..91)
  // =========================================================================
  clampBox(g, 38, 84, 54, 74, 91, 56, P.hazardBlack);
  for (let hx = 40; hx <= 72; hx += 6) {
    clampBox(g, hx, 85, 56, hx + 2, 90, 56, P.hazardYellow);
  }
  clampBox(g, 52, 85, 56, 60, 90, 57, P.brassTrim, 'forged_metal');

  // =========================================================================
  // 4. EAST-SIDE COUNTERWEIGHT LEVER BAR (x = 95..110, y = 48..76)
  // =========================================================================
  // Rotary iron axle hub & flange bolted to east cheek
  clampBox(g, 94, 56, 34, 102, 62, 40, P.ironDark, 'forged_metal');
  clampBox(g, 96, 57, 35, 104, 61, 39, P.brassTrim, 'forged_metal');
  // Angled forged-iron lever arm rising to a heavy cast-iron counterweight ball
  for (let s = 0; s <= 18; s += 1) {
    const ly = 58 + s;
    const lz = 37 + Math.round(s * 0.45);
    clampBox(g, 101, ly, lz - 1, 103, ly + 1, lz + 1, P.ironMid, 'forged_metal');
  }
  // Cast-iron cylindrical counterweight mass & brass grip handle
  clampBox(g, 99, 74, 42, 106, 82, 49, P.ironDark, 'forged_metal');
  clampBox(g, 100, 76, 41, 105, 80, 50, P.brassTrim, 'forged_metal');
  // Lower pull-handle extension below pivot
  for (let s = 0; s <= 12; s += 1) {
    clampBox(g, 101, 56 - s, 36 - Math.round(s * 0.3), 103, 57 - s, 38 - Math.round(s * 0.3), P.ironMid, 'forged_metal');
  }
  clampBox(g, 100, 42, 31, 104, 45, 35, P.hazardYellow);

  // =========================================================================
  // 5. WEST-SIDE GLOWING GREEN PRESSURE-GAUGE VIALS (`emissive_glass`)
  // =========================================================================
  // Twin vertical alchemical glass pressure sight-vials in brass & iron cages (x = 10..17)
  for (const vz of [26, 40]) {
    clampBox(g, 11, 40, vz - 3, 17, 43, vz + 3, P.brassTrim, 'forged_metal');
    clampBox(g, 11, 70, vz - 3, 17, 73, vz + 3, P.brassTrim, 'forged_metal');
    clampBox(g, 12, 44, vz - 2, 16, 69, vz + 2, P.miasmaGlowMid, 'emissive_glass');
    clampBox(g, 13, 50, vz - 1, 15, 64, vz + 1, P.miasmaGlowBright, 'emissive_glass');
    // Iron sight-cage ribs
    clampBox(g, 11, 44, vz - 3, 12, 69, vz - 2, P.ironDark, 'forged_metal');
    clampBox(g, 11, 44, vz + 2, 12, 69, vz + 3, P.ironDark, 'forged_metal');
  }
  // Upper brass pressure gauge dial face glowing green (x = 12..17, y = 76..86, z = 29..37)
  clampBox(g, 13, 76, 29, 17, 86, 37, P.brassTrim, 'forged_metal');
  clampBox(g, 12, 78, 31, 13, 84, 35, P.miasmaGlowBright, 'emissive_glass');
  // Copper manifold pipe feeding from vials down into the sump rim
  clampBox(g, 13, 32, 32, 16, 40, 35, P.pipeDark, 'forged_metal');

  // =========================================================================
  // 6. LOCAL WORLD-SPACE MAPPING & RUNTIME `waterFeatures` (ZERO BAKED FLUID)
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

  // Toxic green miasma brine surface inside the recessed dry-stone sump cavity
  

  return finish(entryId, g, ctx, {
    spec,
    facadePlan,
    interiorMeta,
    kineticParts: Object.freeze([]),
    kineticMetadata,
    groundOffsetY: 0,
  });
}

export default Object.freeze({
  entryId,
  facadePlan,
  interiorMeta,
  kineticMetadata,
  spec,
  build,
});

export function build(...args) {
  const h = _buildDryRaw(...args);
  if (h && typeof h === 'object') {
    h.fluidContainers = fluidContainers;
    h.fluidSources = fluidSources;
    if (h.interiorMeta && typeof h.interiorMeta === 'object' && !Object.isFrozen(h.interiorMeta)) {
      h.interiorMeta.fluidContainers = fluidContainers;
    }
  }
  return h;
}
