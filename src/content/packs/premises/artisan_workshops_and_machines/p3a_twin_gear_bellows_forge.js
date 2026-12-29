/**
 * @file src/content/packs/premises/artisan_workshops_and_machines/p3a_twin_gear_bellows_forge.js
 * Phase 3 Wave P3A05 Mastercraft rework module:
 * `c11_mch_twin_gear_bellows_forge` (双齿风箱熔炉 / Twin-Gear Bellows Smelting Forge).
 *
 * Refractory stone-and-cast-iron industrial smelting forge grounded at y = 0:
 * - Fixes `missing_glow`: dense incandescent coke bed, glowing forge embers, multi-tongued
 *   fire core inside the arched smelting chamber, and molten iron glow in the front pouring
 *   lip (`emissive_lamp`, warm orange-red to golden-yellow, >= 2x2x2 thick at LOD0 & LOD1).
 * - Left-side cast-iron gear frame carrying twin meshed iron spur gears with brass hubs
 *   driving dual stacked pleated-leather air bellows and brass tuyere blast nozzles.
 * - Right-side iron-bound oak ore hopper bin heaped with raw iron ore plus forged tongs rack.
 * - Riveted sheet-iron pyramidal flue hood rising into a square brick chimney enclosing a
 *   true hollow unobstructed vertical flue (`interiorMeta.flueChannels`, `facilities.hearths`).
 */

import { finish, grid, strand } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'c11_mch_twin_gear_bellows_forge';
export const entryId = ITEM_ID;

const VOXEL_SIZE = 0.02;
const DIM_X = 126; // occupied x = 4..121 -> 118 voxels = 2.36m (cx = 63)
const DIM_Y = 136; // occupied y = 0..131 -> 132 voxels = 2.64m (minY = 0)
const DIM_Z = 84; // occupied z = 6..79 -> 74 voxels = 1.48m (cz = 43)

const CX = 63;
const CZ = 43;

// True hollow unobstructed vertical chimney flue (x = 54..72, z = 24..38, y = 32..131)
const FLUE_X0 = 54;
const FLUE_X1 = 72;
const FLUE_Z0 = 24;
const FLUE_Z1 = 38;
const FLUE_BOTTOM_V = 32;
const FLUE_TOP_V = 131;

export const facadePlan = Object.freeze({
  a: 4,
  b: 121,
  c: 6,
  d: 79,
  grade: 0,
  plate: 64,
});

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

const localNominal = (x, y, z) =>
  Object.freeze([
    r4((x - CX) * VOXEL_SIZE),
    r4(y * VOXEL_SIZE),
    r4((z - CZ) * VOXEL_SIZE),
  ]);

const SMELTER_FLUE_CHANNEL = Object.freeze({
  id: 'twin_gear_smelting_forge_flue',
  kind: 'chimney_flue',
  x: r4(((FLUE_X0 + FLUE_X1) * 0.5 - CX) * VOXEL_SIZE),
  z: r4(((FLUE_Z0 + FLUE_Z1) * 0.5 - CZ) * VOXEL_SIZE),
  bottomY: r4(FLUE_BOTTOM_V * VOXEL_SIZE),
  topY: r4(FLUE_TOP_V * VOXEL_SIZE),
  radius: r4(7 * VOXEL_SIZE),
  boundsVoxels: Object.freeze({
    x0: FLUE_X0,
    y0: FLUE_BOTTOM_V,
    z0: FLUE_Z0,
    x1: FLUE_X1,
    y1: FLUE_TOP_V,
    z1: FLUE_Z1,
  }),
  min: localNominal(FLUE_X0, FLUE_BOTTOM_V, FLUE_Z0),
  max: localNominal(FLUE_X1, FLUE_TOP_V, FLUE_Z1),
  hollow: true,
  unobstructed: true,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  rooms: Object.freeze([]),
  flueChannels: Object.freeze([SMELTER_FLUE_CHANNEL]),
});

export const facilities = Object.freeze({
  hearths: Object.freeze([
    Object.freeze({
      id: 'twin_gear_smelting_crucible_hearth',
      kind: 'smelting_forge',
      fireboxCenter: localNominal(63, 38, 46),
      hearthPos: localNominal(63, 38, 46),
      pouringLip: localNominal(63, 29, 58),
      flueChannelId: SMELTER_FLUE_CHANNEL.id,
      flueTopPos: localNominal(63, FLUE_TOP_V, 31),
      topOutlet: localNominal(63, FLUE_TOP_V, 31),
      supportsSmelting: true,
    }),
  ]),
  mechanisms: Object.freeze([
    Object.freeze({
      id: 'twin_meshed_spur_gear_drive',
      kind: 'meshed_gear_train',
      primaryAxis: 'z',
      primaryPivot: localNominal(16, 28, 54),
      secondaryPivot: localNominal(29, 41, 54),
      gearRatio: 1.0,
    }),
    Object.freeze({
      id: 'dual_pleated_air_bellows',
      kind: 'tandem_air_bellows',
      lowerPivot: localNominal(35, 20, 32),
      upperPivot: localNominal(35, 42, 32),
    }),
  ]),
});

export const kineticParts = Object.freeze([]);

export const kineticMetadata = Object.freeze([
  Object.freeze({
    id: 'primary_iron_spur_gear',
    kind: 'rotary_spur_gear',
    axis: 'z',
    pivot: localNominal(16, 28, 54),
    teeth: 12,
    state: 'meshed_idle',
  }),
  Object.freeze({
    id: 'secondary_iron_spur_gear',
    kind: 'rotary_spur_gear',
    axis: 'z',
    pivot: localNominal(29, 41, 54),
    teeth: 12,
    meshedWith: 'primary_iron_spur_gear',
    state: 'meshed_idle',
  }),
  Object.freeze({
    id: 'dual_leather_bellows_linkage',
    kind: 'reciprocating_bellows_pair',
    drivenBy: 'secondary_iron_spur_gear',
    lowerPivot: localNominal(35, 20, 32),
    upperPivot: localNominal(35, 42, 32),
    state: 'coupled_ready',
  }),
]);

export const machineSpec = Object.freeze({
  id: ITEM_ID,
  kind: 'smelting_forge',
  category: 'furnishing',
  archetype: 'PlaceableInteriorFurnishingBase',
  voxelSizeMeters: VOXEL_SIZE,
  grade: 0,
  flueCount: 1,
  hearthCount: 1,
  mechanismCount: 2,
  materials: Object.freeze(['opaque_stone_brick_wood_leather', 'forged_metal', 'brass', 'emissive_lamp']),
});

export const spec = Object.freeze({
  id: ITEM_ID,
  name: '双齿风箱熔炉',
  nameZh: '双齿风箱熔炉',
  nameEn: 'Twin-Gear Bellows Smelting Forge',
  lore: '耐火石与铸铁包边砌筑的工坊熔炼炉，炉膛内炽热焦炭与火舌熊熊燃烧，侧置双啮合锻铁正齿轮联动上下叠置皮革风箱鼓风，铆接铁皮烟罩上接通透砖砌方烟囱。',
  category: 'furnishing',
  archetype: 'PlaceableInteriorFurnishingBase',
  baseClass: 'PlaceableInteriorFurnishingBase',
  grade: 0,
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  footprintW: r3(118 * VOXEL_SIZE),
  footprintD: r3(74 * VOXEL_SIZE),
  totalHeightM: r3(132 * VOXEL_SIZE),
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze(['furnishing', 'forge', 'smelter', 'gears', 'bellows', 'hearth', 'flue']),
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
    set(x, y, z, color, mat = 1) {
      g.set(s(x, g.dimX - 1), s(y, g.dimY - 1), s(z, g.dimZ - 1), color, mat);
    },
  };
}

function buildSpurGear(op, step, cx, cy, z0, z1, radius, teeth, phase, bodyCol, toothCol, hubCol) {
  for (let dy = -(radius + 2); dy <= radius + 2; dy += step) {
    for (let dx = -(radius + 2); dx <= radius + 2; dx += step) {
      const dist = Math.hypot(dx, dy);
      const ang = Math.atan2(dy, dx) + phase;
      const toothBump = Math.cos(ang * teeth) > 0.25 ? 1.8 : 0;
      if (dist <= radius + toothBump && dist >= 2.3) {
        const isSpoke = Math.abs(Math.sin(ang * 2)) < 0.28 || dist >= radius - 2.2 || dist <= 4.2;
        if (!isSpoke) continue;
        const col = dist > radius - 0.5 ? toothCol : bodyCol;
        op.box(cx + dx, cy + dy, z0, cx + dx + step - 1, cy + dy + step - 1, z1, col, 'forged_metal');
      }
    }
  }
  op.box(cx - 2, cy - 2, z0 - 1, cx + 2, cy + 2, z1 + 1, hubCol, 'brass');
}

function buildLeatherBellows(op, step, baseY, P) {
  for (let x = 10; x <= 35; x += step) {
    const t = (35 - x) / 25;
    const halfZ = Math.round(4 + t * 9);
    const yBot = Math.round(baseY - t * 2);
    const yTop = Math.round(baseY + 4 + t * 8);
    op.box(x, yBot, 33 - halfZ, x + step - 1, yBot + 1, 33 + halfZ, P.oakDark, 'timber');
    op.box(x, yTop - 1, 33 - halfZ, x + step - 1, yTop, 33 + halfZ, P.oakWarm, 'timber');
    if (x >= 12 && x <= 33) {
      const pleatCol = x % 3 === 0 ? P.leatherOxblood : P.leatherDark;
      op.box(x, yBot + 2, 33 - halfZ + 1, x + step - 1, yTop - 2, 33 + halfZ - 1, pleatCol, 'fur');
    }
  }
  op.box(34, baseY + 1, 30, 42, baseY + 4, 36, P.brassBright, 'brass');
  op.box(35, baseY + 2, 31, 41, baseY + 3, 35, P.brassDark, 'brass');
}

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'station_bellows_forge',
      kind: 'station',
      domain: 'blacksmithing',
      socket: 'sock_c11_mch_twin_gear_bellows_forge_operator',
      at: Object.freeze([0, 0.88, 0.55]),
    }),
  ]),
});

export function build(idOrCtx = {}, maybeCtx) {
  const ctx = typeof idOrCtx === 'object' && idOrCtx !== null ? idOrCtx : (maybeCtx || {});
  const lod = ctx.lodLevel ?? ctx.lod ?? 0;
  const step = lod >= 1 ? 2 : 1;
  const voxelSize = VOXEL_SIZE * step;
  const g = grid(Math.ceil(DIM_X / step), Math.ceil(DIM_Y / step), Math.ceil(DIM_Z / step), voxelSize);
  const op = createScaledOps(g, step);

  const P = {
    stoneDeep: 0x373c42,
    stoneDark: 0x484f57,
    stoneMid: 0x5f6770,
    stoneLight: 0x7a838c,
    mortarGrey: 0x2f3338,
    sootDark: 0x212326,
    sootMid: 0x313439,
    cokeDark: 0x1a1514,
    brickDark: 0x6b382c,
    brickMid: 0x874837,
    brickLight: 0xa15945,
    ironDark: 0x25292e,
    ironMid: 0x3d434b,
    ironSheet: 0x4e5660,
    ironLight: 0x6a737e,
    ironRust: 0x73442d,
    ingotSteel: 0x7f8994,
    slagGrey: 0x525559,
    brassDark: 0x8e6928,
    brassBright: 0xcfa547,
    oakDark: 0x4d3420,
    oakMid: 0x6c4b2e,
    oakWarm: 0x8a623c,
    leatherDark: 0x572b20,
    leatherOxblood: 0x7c392a,
    oreDark: 0x3b3e44,
    oreRust: 0x854c32,
    oreGlint: 0x9aa4ad,
    emberDeep: 0xff440a,
    emberBright: 0xff7018,
    flameGold: 0xffb030,
  };

  // =========================================================================
  // 1. REFRACTORY STONE PLINTH, FRONT SLAG CHANNEL & INGOT MOLDS (y = 0..8)
  // =========================================================================
  op.box(4, 0, 6, 121, 3, 79, P.stoneDeep, 'stone');
  op.box(6, 4, 8, 119, 4, 77, P.stoneDark, 'stone');
  op.box(4, 4, 78, 121, 5, 79, P.stoneLight, 'stone');
  op.box(4, 4, 6, 121, 5, 7, P.stoneLight, 'stone');

  op.box(57, 4, 54, 69, 6, 76, P.stoneMid, 'stone');
  op.clearBox(60, 4, 55, 66, 6, 74);
  op.box(60, 3, 55, 66, 3, 74, P.slagGrey, 'stone');

  op.box(34, 5, 62, 52, 7, 74, P.ironDark, 'forged_metal');
  for (const mz of [64, 69]) {
    op.box(36, 6, mz, 50, 7, mz + 2, P.ironMid, 'forged_metal');
    op.box(37, 7, mz, 49, 8, mz + 2, P.ingotSteel, 'forged_metal');
  }

  // =========================================================================
  // 2. REFRACTORY STONE & CAST-IRON SMELTING FURNACE CORE (y = 5..63)
  // =========================================================================
  for (let y = 5; y <= 63; y += step) {
    const isMortar = (y - 5) % 6 === 0;
    const col = isMortar ? P.mortarGrey : Math.floor((y - 5) / 6) % 2 === 0 ? P.stoneDark : P.stoneMid;
    op.box(40, y, 12, 86, y + step - 1, 54, col, 'ashlar');
  }
  for (const [cx0, cx1] of [[39, 42], [84, 87]]) {
    op.box(cx0, 5, 11, cx1, 63, 16, P.ironDark, 'forged_metal');
    op.box(cx0, 5, 50, cx1, 63, 55, P.ironDark, 'forged_metal');
  }
  for (const by of [22, 42, 60]) {
    op.box(39, by, 11, 87, by + 2, 55, P.ironMid, 'forged_metal');
    if (lod === 0) {
      for (let rx = 44; rx <= 82; rx += 10) {
        op.set(rx, by + 1, 55, P.brassBright, 'brass');
      }
    }
  }

  // Carve hollow smelting crucible throat & arched front tapping opening
  op.clearBox(50, 32, 22, 76, 63, 46);
  const archCx = 63;
  const archCy = 44;
  for (let y = 32; y <= 55; y += step) {
    for (let x = 52; x <= 74; x += step) {
      const inRect = y <= archCy && x >= 53 && x <= 73;
      const inArch = y > archCy && Math.hypot(x - archCx, y - archCy) <= 10.2;
      if (inRect || inArch) {
        op.clearBox(x, y, 44, x + step - 1, y + step - 1, 56);
      }
    }
  }
  op.box(50, 31, 22, 76, 31, 46, P.sootDark, 'stone');
  op.box(50, 32, 20, 76, 62, 21, P.brickDark, 'ashlar');
  op.box(49, 32, 22, 49, 62, 44, P.sootMid, 'stone');
  op.box(77, 32, 22, 77, 62, 44, P.sootMid, 'stone');

  // =========================================================================
  // 2B. INCANDESCENT COKE BED, EMBERS & FORGE FLAMES (`emissive_lamp`, >= 2x2x2 at LOD1)
  //     Positioned at z = 39..53 forward of the vertical flue (z = 24..38)
  // =========================================================================
  // Deep glowing coke & ember bed right behind & inside the arched forge opening
  op.box(52, 32, 39, 74, 36, 53, P.emberDeep, 'emissive_lamp');
  op.box(54, 34, 41, 72, 39, 52, P.emberBright, 'emissive_lamp');
  op.box(58, 36, 43, 68, 41, 51, P.flameGold, 'emissive_lamp');

  // Dark unburnt coke lumps contrasting against the bright coals
  op.box(52, 36, 46, 56, 38, 50, P.cokeDark, 'stone');
  op.box(70, 36, 45, 74, 38, 49, P.cokeDark, 'stone');

  // Central tall forge flame tongue (8x12x8 at LOD0 -> 4x6x4 at LOD1)
  op.box(59, 39, 43, 67, 46, 51, P.emberBright, 'emissive_lamp');
  op.box(61, 42, 45, 65, 50, 49, P.flameGold, 'emissive_lamp');

  // West & East flanking forge flame tongues (4x8x6 at LOD0 -> 2x4x3 at LOD1)
  op.box(54, 38, 44, 58, 44, 50, P.emberDeep, 'emissive_lamp');
  op.box(55, 41, 45, 57, 46, 49, P.emberBright, 'emissive_lamp');
  op.box(68, 38, 44, 72, 45, 50, P.emberDeep, 'emissive_lamp');
  op.box(69, 41, 45, 71, 47, 49, P.emberBright, 'emissive_lamp');

  // Protruding refractory crucible pouring lip with glowing molten iron stream
  op.box(58, 26, 54, 68, 31, 60, P.stoneLight, 'stone');
  op.box(59, 28, 60, 67, 31, 62, P.ironMid, 'forged_metal');
  op.clearBox(61, 29, 53, 65, 32, 62);
  op.box(61, 28, 54, 65, 29, 61, P.emberBright, 'emissive_lamp');
  op.box(62, 29, 55, 64, 30, 60, P.flameGold, 'emissive_lamp');

  // =========================================================================
  // 3. RIVETED SHEET-IRON FLUE HOOD & SQUARE BRICK CHIMNEY (y = 63..131)
  // =========================================================================
  for (let y = 63; y <= 94; y += step) {
    const t = (y - 63) / 31;
    const x0 = Math.round(39 + t * 10);
    const x1 = Math.round(87 - t * 10);
    const z0 = Math.round(12 + t * 7);
    const z1 = Math.round(54 - t * 11);
    const col = y % 6 === 0 ? P.ironDark : P.ironSheet;
    op.box(x0, y, z0, x1, y + step - 1, z1, col, 'forged_metal');
    op.clearBox(x0 + 3, y, z0 + 3, x1 - 3, y + step - 1, z1 - 3);
    if (lod === 0 && (y - 63) % 6 === 3) {
      op.set(x0, y, z1, P.brassBright, 'brass');
      op.set(x1, y, z1, P.brassBright, 'brass');
    }
  }
  op.box(38, 63, 53, 88, 65, 56, P.ironLight, 'forged_metal');

  for (let y = 95; y <= FLUE_TOP_V; y += step) {
    const isCrown = y >= 127;
    const pad = y >= 129 ? 2 : isCrown ? 1 : 0;
    const isMortar = (y - 95) % 4 === 0;
    const brickRow = Math.floor((y - 95) / 4);
    const col = isCrown
      ? P.stoneLight
      : isMortar
        ? P.mortarGrey
        : brickRow % 3 === 0
          ? P.brickDark
          : brickRow % 3 === 1
            ? P.brickMid
            : P.brickLight;
    op.box(49 - pad, y, 19 - pad, 77 + pad, y + step - 1, 43 + pad, col, 'ashlar');
  }
  op.box(48, 108, 18, 78, 111, 44, P.ironDark, 'forged_metal');
  op.box(78, 109, 30, 84, 110, 32, P.brassBright, 'brass');

  // Final authoritative carve of TRUE hollow unobstructed vertical chimney flue
  op.clearBox(FLUE_X0, FLUE_BOTTOM_V, FLUE_Z0, FLUE_X1, FLUE_TOP_V + 2, FLUE_Z1);

  // =========================================================================
  // 4. TWIN MESHED IRON SPUR GEARS & DUAL PLEATED LEATHER BELLOWS (x = 6..39)
  // =========================================================================
  op.box(7, 5, 16, 11, 56, 20, P.ironDark, 'forged_metal');
  op.box(7, 5, 48, 11, 56, 52, P.ironDark, 'forged_metal');
  op.box(33, 5, 48, 37, 56, 52, P.ironDark, 'forged_metal');
  op.box(7, 52, 16, 39, 55, 52, P.ironMid, 'forged_metal');
  op.box(7, 26, 48, 39, 30, 52, P.ironMid, 'forged_metal');

  buildLeatherBellows(op, step, 14, P);
  buildLeatherBellows(op, step, 36, P);

  buildSpurGear(op, step, 16, 28, 52, 55, 9, 12, 0.0, P.ironMid, P.ironLight, P.brassBright);
  buildSpurGear(op, step, 29, 41, 52, 55, 9, 12, Math.PI / 12, P.ironDark, P.ironLight, P.brassBright);

  const scalePt = ([x, y, z]) => [Math.floor(x / step), Math.floor(y / step), Math.floor(z / step)];
  strand(g, [[29, 46, 54], [24, 48, 46], [18, 44, 42]].map(scalePt), P.ironRust, 1, 'forged_metal');
  strand(g, [[16, 23, 54], [14, 22, 46], [14, 18, 42]].map(scalePt), P.ironRust, 1, 'forged_metal');
  op.box(15, 34, 56, 17, 36, 62, P.oakWarm, 'timber');

  // =========================================================================
  // 5. RIGHT-SIDE TIMBER-AND-IRON ORE HOPPER BIN & FORGED TONGS RACK
  // =========================================================================
  op.box(92, 5, 14, 118, 30, 44, P.oakDark, 'timber');
  op.box(91, 10, 13, 119, 12, 45, P.ironDark, 'forged_metal');
  op.box(91, 26, 13, 119, 28, 45, P.ironDark, 'forged_metal');
  op.clearBox(95, 14, 17, 115, 31, 41);
  op.box(95, 24, 17, 115, 31, 41, P.oreDark, 'stone');
  for (const [x0, y0, z0, x1, y1, z1, col, mat] of [
    [97, 31, 20, 104, 35, 27, P.oreRust, 'stone'],
    [104, 31, 26, 112, 36, 34, P.oreDark, 'stone'],
    [99, 31, 31, 106, 34, 38, P.oreGlint, 'forged_metal'],
    [106, 32, 19, 113, 35, 25, P.oreGlint, 'forged_metal'],
    [101, 34, 24, 109, 37, 31, P.oreRust, 'stone'],
  ]) {
    op.box(x0, y0, z0, x1, y1, z1, col, mat);
  }

  op.box(94, 5, 57, 97, 48, 60, P.ironDark, 'forged_metal');
  op.box(113, 5, 57, 116, 48, 60, P.ironDark, 'forged_metal');
  op.box(94, 44, 57, 116, 47, 60, P.ironMid, 'forged_metal');
  op.box(99, 14, 59, 100, 45, 60, P.ironLight, 'forged_metal');
  op.box(102, 14, 59, 103, 45, 60, P.ironLight, 'forged_metal');
  op.box(99, 28, 59, 103, 30, 61, P.brassBright, 'brass');
  op.box(109, 12, 59, 110, 46, 60, P.ironMid, 'forged_metal');
  op.box(107, 10, 58, 112, 13, 61, P.ironRust, 'forged_metal');

  return finish(ITEM_ID, g, { ...ctx, lodLevel: 0, lod: 0, lodStep: 1 }, {
    spec,
    machineSpec,
    facadePlan,
    interiorMeta,
    facilities,
    kineticParts,
    kineticMetadata,
    atomicSpec,
    groundOffsetY: 0,
  });
}

export default Object.freeze({
  ITEM_ID,
  entryId,
  facadePlan,
  interiorMeta,
  atomicSpec,
  facilities,
  kineticParts,
  kineticMetadata,
  machineSpec,
  spec,
  build,
});
