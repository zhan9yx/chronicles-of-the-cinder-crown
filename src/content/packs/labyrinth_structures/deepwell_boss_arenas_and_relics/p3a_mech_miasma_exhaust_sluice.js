/**
 * @file src/content/packs/labyrinth_structures/deepwell_boss_arenas_and_relics/p3a_mech_miasma_exhaust_sluice.js
 * Phase 3 Wave P3A02 Mastercraft rework module:
 * `c8_dwb_mech_miasma_exhaust_sluice` (毒沼排风闸 / Miasma Exhaust Louver Damper).
 *
 * Corroded verdigris-copper, bronze, and riveted cast-iron deepwell miasma-exhaust sluice
 * grounded at y = 0:
 * - Watertight stepped mossy stone sump-drain basin with a deep recessed dry-stone sump
 *   cavity (zero baked flat fluid voxels).
 * - Heavy riveted iron housing clad in oxidized verdigris-copper plates with five angled
 *   exhaust louver vanes, twin bronze condensate discharge spouts, an east-side
 *   counterweighted lever bar, an alchemical hazard warning plaque (`emissive_rune`),
 *   and west-side glowing green pressure-gauge vials (`emissive_lamp`).
 * - Turn 14 3D `waterLayout` v2 with high-amplitude miasma brine ripples (`waveM: 0.034`)
 *   and active dual-spout condensate cascades plus a central sluice drain stream.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_dwb_mech_miasma_exhaust_sluice';

const VOXEL_SIZE = 0.008;
const DIM_X = 114; // occupied x = 6..107 -> 102 voxels = 0.816m (cx = 57)
const DIM_Y = 98; // occupied y = 0..95 -> 96 voxels = 0.768m (minY = 0)
const DIM_Z = 88; // occupied z = 10..77 -> 68 voxels = 0.544m (cz = 44)

const FLOOR_VY = 8; // bottomY = 0.064m
const WATER_VY = 24; // levelY = 0.192m
const RIM_VY = 32; // rimY = 0.256m
const WAVE_M = 0.034; // 0.064 < 0.158 && 0.226 < 0.256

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
  id: 'miasma_sump_pool',
  kind: 'miasma_sump_basin',
  fluidKind: 'miasma_brine',
  floorY: r4(FLOOR_VY * VOXEL_SIZE),
  rimY: r4(RIM_VY * VOXEL_SIZE),
  waterY: r4(WATER_VY * VOXEL_SIZE),
  freeboard: r4((RIM_VY - WATER_VY) * VOXEL_SIZE),
  outlet: Object.freeze([0, r4(WATER_VY * VOXEL_SIZE), r4(24 * VOXEL_SIZE)]),
  boundsVoxels: Object.freeze({ x0: 16, x1: 97, y0: FLOOR_VY, y1: RIM_VY, z0: 20, z1: 67 }),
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

export const kineticParts = Object.freeze([]);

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
  lore: '苔石积液井之上架设青铜蚀斑与铸铁排风百叶闸，双侧青铜凝液排口倾泻毒沼卤水，侧置配重拉杆、符文警示牌与幽绿气压管。',
  category: 'prop',
  archetype: 'IsekaiRelicAndGuildArtifactBase',
  baseClass: 'IsekaiRelicAndGuildArtifactBase',
  polityId: 'kingdom_deepwell_labyrinth',
  grade: 6,
  footprintW: r3(102 * VOXEL_SIZE),
  footprintD: r3(68 * VOXEL_SIZE),
  wallHeightM: r3(96 * VOXEL_SIZE),
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  waterBasin: WATER_BASIN,
});

function createScaledOps(g, step) {
  const s = (v, max) => Math.max(0, Math.min(max, Math.floor(v / step)));
  return {
    box(x0, y0, z0, x1, y1, z1, color, mat = 1) {
      g.box(
        s(Math.min(x0, x1), g.dimX - 1),
        s(Math.min(y0, y1), g.dimY - 1),
        s(Math.min(z0, z1), g.dimZ - 1),
        s(Math.max(x0, x1), g.dimX - 1),
        s(Math.max(y0, y1), g.dimY - 1),
        s(Math.max(z0, z1), g.dimZ - 1),
        color,
        mat,
      );
    },
    clearBox(x0, y0, z0, x1, y1, z1) {
      g.clearBox(
        s(Math.min(x0, x1), g.dimX - 1),
        s(Math.min(y0, y1), g.dimY - 1),
        s(Math.min(z0, z1), g.dimZ - 1),
        s(Math.max(x0, x1), g.dimX - 1),
        s(Math.max(y0, y1), g.dimY - 1),
        s(Math.max(z0, z1), g.dimZ - 1),
      );
    },
  };
}

function coarsePaint(kind, base, block = 6) {
  const fn = paint(kind, base);
  return (x, y, z) =>
    fn(Math.floor(x / block) * block, Math.floor(y / block) * block, Math.floor(z / block) * block);
}


// Dry watertight closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'sluice_channel',
    closedShell: true,
    initialMass: 0,
    capacityLiters: 320,
    rimHeightM: 0.9,
    innerBounds: Object.freeze({
      min: Object.freeze([-0.6, 0.1, -0.5]),
      max: Object.freeze([0.6, 0.85, 0.5]),
    }),
  }),
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sluice_wheel_control',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.62, y: 0, z: -0.02 }), yaw: -Math.PI * 0.5 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.36, y: 0.46, z: -0.05 }), yaw: -Math.PI * 0.5 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.68, y: 0, z: -0.02 }), yaw: Math.PI * 0.5 }),
  }),
  Object.freeze({
    id: 'sluice_drain_basin',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.56 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.256, z: 0.24 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.62 }), yaw: 0 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'sluice_gate_control',
      kind: 'control',
      socket: 'sluice_wheel_control',
      at: Object.freeze([0.36, 0.46, -0.05]),
    }),
    Object.freeze({
      id: 'sluice_basin_water',
      kind: 'water',
      socket: 'sluice_drain_basin',
      at: Object.freeze([0, 0.256, 0.08]),
    }),
  ]),
});

export const fluidSources = Object.freeze([
  Object.freeze({
    id: "miasma_sump_pool_source",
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

function _buildDryRaw(idOrOpts = entryId, maybeOpts = {}) {
  const isObj = idOrOpts && typeof idOrOpts === 'object';
  const resolvedId = isObj ? entryId : (typeof idOrOpts === 'string' && idOrOpts ? idOrOpts : entryId);
  const ctx = isObj ? idOrOpts : (maybeOpts && typeof maybeOpts === 'object' ? maybeOpts : {});
  const lod = Number(ctx.lodLevel ?? ctx.lod ?? 0);
  const step = lod >= 1 ? 2 : 1;
  const voxelSize = VOXEL_SIZE * step;
  const g = new VoxelCraftGrid(
    Math.ceil(DIM_X / step),
    Math.ceil(DIM_Y / step),
    Math.ceil(DIM_Z / step),
    {
      voxelSizeMeters: voxelSize,
      materialKeys: ['stone', 'forged_metal', 'emissive_rune', 'emissive_lamp'],
    },
  );
  const op = createScaledOps(g, step);

  const P = {
    sumpFootDark: coarsePaint('ashlar', 0x3b403c, step === 1 ? 6 : 3),
    sumpStone: coarsePaint('ashlar', 0x565c57, step === 1 ? 6 : 3),
    sumpMoss: 0x455e3f,
    sumpCap: 0x717770,
    sumpBed: 0x2f3530,
    ironDark: 0x2c3036,
    ironMid: 0x444b54,
    ironRivet: 0x626b75,
    copperAged: 0x8f5236,
    copperRust: 0x6e3a24,
    verdigrisMid: 0x4b8773,
    verdigrisLight: 0x68ab94,
    verdigrisDeep: 0x346353,
    bronzeValve: 0xb8893c,
    hazardYellow: 0xdba62e,
    hazardBlack: 0x232528,
    miasmaGlowBright: 0x6bf57c,
    miasmaGlowMid: 0x34c44f,
    pipeDark: 0x3a4247,
  };

  // =========================================================================
  // 1. WATERTIGHT STEPPED MOSSY STONE SUMP-DRAIN BASIN (y = 0..32)
  // =========================================================================
  op.box(6, 0, 10, 107, 5, 77, P.sumpFootDark);
  op.box(9, 6, 13, 104, RIM_VY - 2, 74, P.sumpStone);
  // Projecting stone sump coping rim (y = 30..32)
  op.box(8, RIM_VY - 2, 12, 105, RIM_VY, 75, P.sumpCap);
  // Moss patches creeping up the sump stone corners
  for (const [mx, mz] of [[9, 13], [99, 13], [9, 68], [99, 68]]) {
    op.box(mx, 6, mz, mx + 5, 18, mz + 6, P.sumpMoss);
  }
  // Carve deep recessed dry-stone sump cavity (x = 16..97, z = 20..67, y = 8..34)
  op.clearBox(16, FLOOR_VY, 20, 97, RIM_VY + 2, 67);
  op.box(16, FLOOR_VY - 2, 20, 97, FLOOR_VY - 1, 67, P.sumpBed);
  // Front high-water overflow iron grate slot above wave crest (y = 29..31, z = 71..75)
  if (lod === 0) {
    op.clearBox(48, 29, 71, 65, 31, 75);
    for (let gx = 49; gx <= 64; gx += 3) {
      op.box(gx, 29, 73, gx, 31, 75, P.ironDark, 'forged_metal');
    }
  }

  // =========================================================================
  // 2. CORRODED VERDIGRIS-COPPER & RIVETED IRON LOUVER DAMPER HOUSING (y = 32..95)
  // =========================================================================
  op.box(18, RIM_VY, 14, 95, 90, 51, P.verdigrisMid);
  // Hollow exhaust air-duct throat opening down into the sump cavity
  op.clearBox(24, RIM_VY, 20, 89, 84, 53);
  // Back duct shroud closed with corroded copper & verdigris plating
  op.box(20, RIM_VY, 14, 93, 88, 19, P.copperAged);
  op.box(26, 40, 14, 87, 78, 15, P.verdigrisDeep);

  // Heavy riveted iron perimeter structural frame & corner flanges
  for (const fx of [18, 92]) {
    op.box(fx, RIM_VY, 14, fx + 3, 92, 52, P.ironDark, 'forged_metal');
    if (lod === 0) {
      for (let ry = 36; ry <= 88; ry += 8) {
        op.box(fx - 1, ry, 51, fx + 4, ry + 1, 53, P.ironRivet, 'forged_metal');
      }
    }
  }
  // Top riveted iron duct cowl hood (y = 84..95) with bronze-copper exhaust stack collar
  op.box(17, 84, 13, 96, 92, 53, P.ironMid, 'forged_metal');
  op.box(22, 92, 16, 91, 93, 48, P.verdigrisLight);
  op.box(38, 93, 22, 75, 95, 42, P.copperRust, 'forged_metal');
  op.clearBox(42, 92, 26, 71, 96, 38);

  // Oxidized verdigris-copper side cladding bands on West & East housing cheeks
  for (const sx of [17, 95]) {
    op.box(sx, 40, 20, sx, 80, 46, P.verdigrisLight);
    op.box(sx, 54, 24, sx, 68, 42, P.copperAged);
  }

  // Twin Bronze Condensate Discharge Spouts + Central Drain Pipe (y = 33..37, z = 49..55)
  for (const [sx0, sx1] of [[34, 44], [70, 80]]) {
    op.box(sx0, 33, 49, sx1, 37, 55, P.bronzeValve, 'forged_metal');
    op.clearBox(sx0 + 2, 34, 50, sx1 - 2, 36, 56);
    op.box(sx0 - 1, 33, 50, sx1 + 1, 38, 52, P.ironDark, 'forged_metal');
  }
  // Central bronze condensate valve pipe & wheel
  op.box(54, 33, 49, 60, 37, 55, P.pipeDark, 'forged_metal');
  op.clearBox(56, 34, 51, 58, 35, 56);
  op.box(55, 37, 51, 59, 39, 53, P.bronzeValve, 'forged_metal');

  // Five Angled Iron Exhaust Louver Vanes across the front duct throat (x = 24..89)
  for (const vy of [40, 49, 58, 67, 76]) {
    for (let s = 0; s < 5; s += step) {
      op.box(
        24,
        vy + 4 - s,
        45 + s,
        89,
        vy + 5 - s,
        46 + s,
        s === 0 ? P.ironRivet : P.ironMid,
        'forged_metal',
      );
    }
  }
  // Central vertical bronze louver linkage bar
  op.box(56, 39, 49, 58, 81, 51, P.bronzeValve, 'forged_metal');

  // =========================================================================
  // 3. ALCHEMICAL HAZARD WARNING PLAQUE ABOVE LOUVER THROAT (y = 84..91)
  // =========================================================================
  op.box(38, 84, 53, 75, 91, 55, P.hazardBlack);
  if (lod === 0) {
    for (let hx = 40; hx <= 72; hx += 6) {
      op.box(hx, 85, 55, hx + 2, 90, 55, P.hazardYellow);
    }
  }
  op.box(52, 85, 55, 61, 90, 56, P.bronzeValve, 'forged_metal');
  // Subtle glowing miasma warning rune inlay at center of plaque
  op.box(55, 86, 56, 58, 89, 56, P.miasmaGlowBright, 'emissive_rune');

  // =========================================================================
  // 4. EAST-SIDE COUNTERWEIGHT LEVER BAR & VALVE WHEEL (x = 95..107, y = 42..82)
  // =========================================================================
  op.box(95, 56, 34, 102, 62, 40, P.ironDark, 'forged_metal');
  op.box(97, 57, 35, 104, 61, 39, P.bronzeValve, 'forged_metal');
  for (let s = 0; s <= 18; s += step) {
    const ly = 58 + s;
    const lz = 37 + Math.round(s * 0.45);
    op.box(101, ly, lz - 1, 103, ly + 1, lz + 1, P.ironMid, 'forged_metal');
  }
  op.box(99, 74, 42, 106, 82, 49, P.ironDark, 'forged_metal');
  op.box(100, 76, 41, 105, 80, 50, P.bronzeValve, 'forged_metal');
  for (let s = 0; s <= 12; s += step) {
    op.box(101, 56 - s, 36 - Math.round(s * 0.3), 103, 57 - s, 38 - Math.round(s * 0.3), P.ironMid, 'forged_metal');
  }
  op.box(100, 42, 31, 104, 45, 35, P.hazardYellow);

  // =========================================================================
  // 5. WEST-SIDE GLOWING MIASMA PRESSURE-GAUGE VIALS (`emissive_lamp`)
  // =========================================================================
  for (const vz of [26, 40]) {
    op.box(11, 40, vz - 3, 17, 43, vz + 3, P.bronzeValve, 'forged_metal');
    op.box(11, 70, vz - 3, 17, 73, vz + 3, P.bronzeValve, 'forged_metal');
    op.box(12, 44, vz - 2, 16, 69, vz + 2, P.miasmaGlowMid, 'emissive_lamp');
    op.box(13, 50, vz - 1, 15, 64, vz + 1, P.miasmaGlowBright, 'emissive_lamp');
    if (lod === 0) {
      op.box(11, 44, vz - 3, 12, 69, vz - 2, P.ironDark, 'forged_metal');
      op.box(11, 44, vz + 2, 12, 69, vz + 3, P.ironDark, 'forged_metal');
    }
  }
  // Upper bronze pressure gauge dial face glowing green
  op.box(13, 76, 29, 17, 86, 37, P.bronzeValve, 'forged_metal');
  op.box(12, 78, 31, 13, 84, 35, P.miasmaGlowBright, 'emissive_lamp');
  // Cast-iron manifold pipe feeding from vials down into the sump rim
  op.box(13, 32, 32, 16, 40, 35, P.pipeDark, 'forged_metal');

  ctx.inspectGrid?.(g, 'root');
  return finish(resolvedId, g, { ...ctx, lodLevel: 0, lod: 0, lodStep: 1 }, {
    spec,
    facadePlan,
    interiorMeta,
    kineticParts,
    kineticMetadata,
    interactionSockets,
    atomicSpec,
    fluidContainers,
    fluidSources,
    groundOffsetY: 0,
  });
}

export function build(idOrOpts = entryId, maybeOpts = {}) {
  const h = _buildDryRaw(idOrOpts, maybeOpts);
  if (h && typeof h === 'object') {
    h.fluidContainers = fluidContainers;
    h.fluidSources = fluidSources;
    h.interactionSockets = interactionSockets;
    h.atomicSpec = atomicSpec;
    if (h.interiorMeta && typeof h.interiorMeta === 'object' && !Object.isFrozen(h.interiorMeta)) {
      h.interiorMeta.fluidContainers = fluidContainers;
    }
  }
  return h;
}

export const buildVisual = build;

export default Object.freeze({
  entryId,
  facadePlan,
  interiorMeta,
  kineticParts,
  kineticMetadata,
  interactionSockets,
  atomicSpec,
  fluidContainers,
  fluidSources,
  spec,
  build,
  buildVisual,
});
