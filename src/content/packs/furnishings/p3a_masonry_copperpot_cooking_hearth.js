/**
 * @file src/content/packs/furnishings/p3a_masonry_copperpot_cooking_hearth.js
 * Phase 3 Wave P3A06 Mastercraft rework module:
 * `c1_furn_masonry_copperpot_cooking_hearth`
 * (青石烟罩铜锅炖煮灶台 / Bluestone Smoke-Hood Copper Cauldron Cooking Hearth).
 *
 * Dressed bluestone masonry kitchen cooking hearth grounded at y = 0:
 * - Fixes `missing_glow`: dense glowing charcoal bed, incandescent embers, and licking
 *   flame tongues beneath and flanking the hammered copper cauldron (`emissive_lamp`,
 *   warm orange-red to golden-yellow, >= 2x2x2 thick at both LOD0 and LOD1).
 * - Stepped bluestone flagstone apron, lower firewood cubby stacked with split oak/birch
 *   logs, forged-iron swing trivet crane suspending a hammered copper stew cauldron, oak
 *   mantel beam with glazed crocks and hanging iron utensils.
 * - Corbeled bluestone smoke hood tapering to a square chimney stack with a true hollow
 *   unobstructed vertical flue (`interiorMeta.flueChannels`, `facilities.hearths`).
 */

import { finish, grid, strand, paint } from '../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'c1_furn_masonry_copperpot_cooking_hearth';
export const entryId = ITEM_ID;

const VOXEL_SIZE = 0.02;
const DIM_X = 98; // occupied x = 2..95 -> 94 voxels = 1.88m (cx = 49)
const DIM_Y = 134; // occupied y = 0..131 -> 132 voxels = 2.64m (minY = 0)
const DIM_Z = 70; // occupied z = 4..67 -> 64 voxels = 1.28m (cz = 36)

const CX = 49;
const CZ = 36;

// True unobstructed vertical flue bounds (x = 40..57, z = 18..28, y = 33..131)
const FLUE_X0 = 40;
const FLUE_X1 = 57;
const FLUE_Z0 = 18;
const FLUE_Z1 = 28;
const FLUE_BOTTOM_V = 33;
const FLUE_TOP_V = 131;

export const facadePlan = Object.freeze({
  a: 6,
  b: 91,
  c: 4,
  d: 67,
  grade: 0,
  plate: 76,
});

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

const localNominal = (x, y, z) =>
  Object.freeze([
    r4((x - CX) * VOXEL_SIZE),
    r4(y * VOXEL_SIZE),
    r4((z - CZ) * VOXEL_SIZE),
  ]);

const MAIN_FLUE_CHANNEL = Object.freeze({
  id: 'bluestone_hearth_main_flue',
  kind: 'chimney_flue',
  x: r4(((FLUE_X0 + FLUE_X1) * 0.5 - CX) * VOXEL_SIZE),
  z: r4(((FLUE_Z0 + FLUE_Z1) * 0.5 - CZ) * VOXEL_SIZE),
  bottomY: r4(FLUE_BOTTOM_V * VOXEL_SIZE),
  topY: r4(FLUE_TOP_V * VOXEL_SIZE),
  radius: r4(5 * VOXEL_SIZE),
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
  flueChannels: Object.freeze([MAIN_FLUE_CHANNEL]),
});

export const facilities = Object.freeze({
  hearths: Object.freeze([
    Object.freeze({
      id: 'bluestone_copperpot_cooking_hearth',
      kind: 'cooking_hearth',
      fireboxCenter: localNominal(48, 36, 37),
      hearthPos: localNominal(48, 36, 37),
      cauldronCenter: localNominal(48, 43, 37),
      flueChannelId: MAIN_FLUE_CHANNEL.id,
      flueTopPos: localNominal(48.5, FLUE_TOP_V, 23),
      topOutlet: localNominal(48.5, FLUE_TOP_V, 23),
      supportsCooking: true,
    }),
  ]),
});

export const kineticParts = Object.freeze([]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'copperpot_cooking_hearth_station',
      kind: 'station',
      domain: 'cooking',
      socket: 'sock_c1_furn_masonry_copperpot_cooking_hearth_cook_front',
      at: localNominal(48, 43, 37),
    }),
    Object.freeze({
      id: 'copperpot_cooking_hearth_light',
      kind: 'light',
      socket: 'sock_c1_furn_masonry_copperpot_cooking_hearth_cook_front',
      at: localNominal(48, 36, 37),
    }),
  ]),
});

export const kineticMetadata = Object.freeze([
  Object.freeze({
    id: 'forged_iron_trivet_crane',
    kind: 'hinged_swing_crane',
    axis: 'y',
    pivot: localNominal(26, 54, 37),
    swingRangeRad: Object.freeze([-0.45, 0.55]),
    state: 'centered_over_firebox',
  }),
  Object.freeze({
    id: 'hammered_copper_stew_cauldron',
    kind: 'suspended_vessel',
    parentKineticId: 'forged_iron_trivet_crane',
    pivot: localNominal(48, 55, 37),
    vesselCenter: localNominal(48, 43, 37),
    state: 'hanging_idle',
  }),
]);

export const hearthSpec = Object.freeze({
  id: ITEM_ID,
  kind: 'cooking_hearth',
  category: 'furnishing',
  archetype: 'PlaceableInteriorFurnishingBase',
  voxelSizeMeters: VOXEL_SIZE,
  grade: 0,
  flueCount: 1,
  hearthCount: 1,
  materials: Object.freeze(['opaque_masonry_timber_ceramic', 'forged_metal', 'brass', 'emissive_lamp']),
});

export const spec = Object.freeze({
  id: ITEM_ID,
  name: '青石烟罩铜锅炖煮灶台',
  nameZh: '青石烟罩铜锅炖煮灶台',
  nameEn: 'Bluestone Smoke-Hood Copper Cauldron Cooking Hearth',
  lore: '精砌青石厨房炖煮灶台，拱形灶膛内炭火通红映照锤纹紫铜炖锅，下方设劈柴储木龛，青石挑檐烟罩向上收拢为方烟囱与通透直立烟道。',
  category: 'furnishing',
  archetype: 'PlaceableInteriorFurnishingBase',
  baseClass: 'PlaceableInteriorFurnishingBase',
  grade: 0,
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  footprintW: r3(94 * VOXEL_SIZE),
  footprintD: r3(64 * VOXEL_SIZE),
  totalHeightM: r3(132 * VOXEL_SIZE),
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze(['furnishing', 'hearth', 'cooking', 'bluestone', 'copper_cauldron', 'flue']),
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

function buildGlazedCrock(op, step, cx, baseY, cz, r, h, bodyCol, rimCol, glazeBandCol) {
  for (let dy = 0; dy < h; dy += step) {
    const t = dy / Math.max(1, h - 1);
    const rad = dy === 0 || dy >= h - 2 ? Math.max(2, r - 1) : r;
    for (let dz = -rad; dz <= rad; dz += step) {
      for (let dx = -rad; dx <= rad; dx += step) {
        if (dx * dx + dz * dz <= rad * rad + 0.5) {
          const isRim = dy >= h - 2;
          const isBand = t >= 0.45 && t <= 0.65;
          const col = isRim ? rimCol : isBand ? glazeBandCol : bodyCol;
          op.box(cx + dx, baseY + dy, cz + dz, cx + dx + step - 1, baseY + dy + step - 1, cz + dz + step - 1, col, 1);
        }
      }
    }
  }
  op.clearBox(cx - 1, baseY + h - 2, cz - 1, cx + 1, baseY + h - 1, cz + 1);
}

export function build(idOrCtx = {}, maybeCtx) {
  const ctx = typeof idOrCtx === 'object' && idOrCtx !== null ? idOrCtx : (maybeCtx || {});
  const lod = ctx.lodLevel ?? ctx.lod ?? 0;
  const step = lod >= 1 ? 2 : 1;
  const voxelSize = VOXEL_SIZE * step;
  const g = _w7CraftPaint(grid(Math.ceil(DIM_X / step), Math.ceil(DIM_Y / step), Math.ceil(DIM_Z / step), voxelSize));
  g.materialKeys[0] = 'stone_ashlar';
  g._matIndexByKey.delete('matte_voxel');
  g._matIndexByKey.set('stone_ashlar', 1);
  const op = createScaledOps(g, step);

  const P = {
    bluestoneDeep: 0x3b444f,
    bluestoneDark: 0x4b5663,
    bluestoneMid: 0x5f6b79,
    bluestoneLight: 0x768392,
    bluestoneCap: 0x8d9aa8,
    mortarGrey: 0x363c44,
    sootDark: 0x232528,
    sootMid: 0x303338,
    charcoalDark: 0x1a1514,
    firebrickDark: 0x61382d,
    firebrickMid: 0x7a4738,
    oakDark: 0x4c3420,
    oakMid: 0x6b4b2e,
    oakWarm: 0x855e3b,
    oakLight: 0x9e774f,
    barkDark: 0x3f2c1d,
    birchBark: 0xc2b8a3,
    splitWoodPale: 0xcba675,
    splitWoodGold: 0xb68a52,
    ironDark: 0x262a2f,
    ironMid: 0x3e444c,
    ironHighlight: 0x5c646e,
    copperDark: 0x8f4726,
    copperMid: 0xb86234,
    copperBright: 0xd98148,
    copperPatina: 0x4c7a6b,
    glazeCobalt: 0x35588a,
    glazeCream: 0xd6cbb8,
    glazeOchre: 0xc28a3a,
    glazeTerra: 0xa4543a,
    herbGreen: 0x4b6e3a,
    emberDeep: 0xff440a,
    emberBright: 0xff7018,
    flameGold: 0xffb030,
  };

  // =========================================================================
  // 1. STEPPED BLUESTONE FLAGSTONE HEARTH APRON & MASONRY BASE (y = 0..32)
  // =========================================================================
  op.box(2, 0, 4, 95, 2, 67, P.bluestoneDeep);
  for (let z = 46; z <= 66; z += 7) {
    for (let x = 4; x <= 92; x += 11) {
      const alt = (Math.floor(x / 11) + Math.floor(z / 7)) % 2 === 0;
      op.box(x, 3, z, Math.min(94, x + 9), 3, Math.min(66, z + 5), alt ? P.bluestoneMid : P.bluestoneLight);
    }
  }
  op.box(2, 3, 66, 95, 4, 67, P.bluestoneCap);
  op.box(2, 3, 46, 3, 4, 67, P.bluestoneCap);
  op.box(94, 3, 46, 95, 4, 67, P.bluestoneCap);

  for (let y = 3; y <= 28; y += step) {
    const course = Math.floor((y - 3) / 5);
    const isMortar = (y - 3) % 5 === 0;
    const col = isMortar ? P.mortarGrey : course % 2 === 0 ? P.bluestoneDark : P.bluestoneMid;
    op.box(6, y, 4, 91, y + step - 1, 48, col);
  }
  for (let y = 4; y <= 26; y += 6) {
    op.box(5, y, 44, 13, y + 3, 49, P.bluestoneLight);
    op.box(84, y, 44, 92, y + 3, 49, P.bluestoneLight);
  }

  // Carve recessed lower firewood cubby niche cleanly via clearBox
  op.clearBox(24, 5, 18, 73, 24, 49);
  op.box(23, 24, 44, 74, 27, 49, P.bluestoneLight);
  op.box(24, 22, 44, 28, 24, 48, P.bluestoneDark);
  op.box(69, 22, 44, 73, 24, 48, P.bluestoneDark);

  const logRows = [
    { y: 5, xs: [26, 33, 40, 47, 54, 61, 68], r: 3 },
    { y: 11, xs: [29, 36, 43, 50, 57, 64], r: 3 },
    { y: 17, xs: [33, 40, 47, 54, 61], r: 2 },
  ];
  for (let rIdx = 0; rIdx < logRows.length; rIdx += 1) {
    const row = logRows[rIdx];
    for (let i = 0; i < row.xs.length; i += 1) {
      const lx = row.xs[i];
      const isBirch = (i + rIdx) % 3 === 1;
      const barkCol = isBirch ? P.birchBark : P.barkDark;
      const endCol = i % 2 === 0 ? P.splitWoodPale : P.splitWoodGold;
      const lenFront = 42 + ((i * 3 + rIdx) % 3);
      op.box(lx - row.r + 1, row.y, 21, lx + row.r - 1, row.y + row.r + 1, lenFront, barkCol);
      op.box(lx - row.r + 1, row.y + 1, lenFront, lx + row.r - 1, row.y + row.r, lenFront + 1, endCol);
    }
  }

  op.box(4, 28, 4, 93, 30, 50, P.bluestoneDark);
  op.box(4, 31, 4, 93, 32, 51, P.bluestoneCap);

  // =========================================================================
  // 2. ARCHED FIREBOX JAMB PIERS, SOOT FIREBRICK BACKWALL & HEARTH BED
  // =========================================================================
  op.box(24, 32, 16, 73, 32, 46, P.sootDark);
  op.box(30, 32, 20, 67, 32, 40, P.sootMid);

  for (let y = 33; y <= 70; y += step) {
    const isMortar = (y - 33) % 6 === 0;
    const col = isMortar ? P.mortarGrey : Math.floor((y - 33) / 6) % 2 === 0 ? P.bluestoneDark : P.bluestoneMid;
    op.box(7, y, 6, 24, y + step - 1, 46, col);
    op.box(73, y, 6, 90, y + step - 1, 46, col);
    op.box(24, y, 6, 73, y + step - 1, 13, col);
  }
  for (let y = 33; y <= 68; y += step) {
    const brickRow = Math.floor((y - 33) / 3);
    const isSootBand = y >= 50;
    const col = isSootBand ? P.sootMid : brickRow % 2 === 0 ? P.firebrickDark : P.firebrickMid;
    op.box(25, y, 14, 72, y + step - 1, 16, col);
  }
  op.box(24, 33, 17, 24, 66, 38, P.sootMid);
  op.box(73, 33, 17, 73, 66, 38, P.sootMid);

  const archCx = 48.5;
  const archCy = 48;
  const archR = 23.5;
  for (let y = 54; y <= 70; y += step) {
    for (let x = 22; x <= 75; x += step) {
      const dist = Math.hypot(x - archCx, y - archCy);
      if (dist >= archR) {
        const isVoussoir = dist <= archR + 4.5;
        const col = isVoussoir ? P.bluestoneCap : P.bluestoneMid;
        op.box(x, y, 39, x + step - 1, y + step - 1, 47, col);
      }
    }
  }
  op.box(46, 65, 45, 51, 71, 49, P.bluestoneLight);
  op.box(45, 69, 46, 52, 72, 49, P.bluestoneCap);

  // =========================================================================
  // 2B. GLOWING CHARCOAL BED, EMBERS & FLAME TONGUES BENEATH CAULDRON (`emissive_lamp`)
  //     Positioned at z = 30..45 (forward of vertical flue z = 18..28)
  // =========================================================================
  // Thick glowing charcoal & ember coal bed directly beneath the copper cauldron
  op.box(34, 33, 30, 62, 35, 45, P.emberDeep, 'emissive_lamp');
  op.box(38, 34, 31, 58, 36, 44, P.emberBright, 'emissive_lamp');
  op.box(42, 34, 33, 54, 37, 42, P.flameGold, 'emissive_lamp');

  // Charred split-wood logs nestled into the glowing coal bed
  op.box(33, 34, 38, 41, 36, 43, P.charcoalDark);
  op.box(55, 34, 38, 63, 36, 43, P.charcoalDark);

  // Flanking licking flame tongues curving up around both sides of the cauldron (>= 2x2x2 at LOD1)
  op.box(36, 35, 33, 41, 41, 41, P.emberDeep, 'emissive_lamp');
  op.box(37, 37, 35, 40, 44, 39, P.emberBright, 'emissive_lamp');
  op.box(38, 40, 36, 40, 45, 38, P.flameGold, 'emissive_lamp');

  op.box(55, 35, 33, 60, 41, 41, P.emberDeep, 'emissive_lamp');
  op.box(56, 37, 35, 59, 44, 39, P.emberBright, 'emissive_lamp');
  op.box(56, 40, 36, 58, 45, 38, P.flameGold, 'emissive_lamp');

  // Front licking flame crest & glowing spilled embers on hearth sill
  op.box(44, 35, 41, 52, 38, 45, P.emberBright, 'emissive_lamp');
  op.box(46, 36, 42, 50, 39, 44, P.flameGold, 'emissive_lamp');

  // =========================================================================
  // 3. FORGED-IRON TRIVET CRANE & HAMMERED COPPER STEW CAULDRON (z = 31..43)
  // =========================================================================
  op.box(24, 42, 36, 26, 60, 38, P.ironDark, 'forged_metal');
  op.box(25, 44, 36, 27, 46, 38, P.ironHighlight, 'forged_metal');
  op.box(25, 56, 36, 27, 58, 38, P.ironHighlight, 'forged_metal');
  op.box(26, 55, 36, 53, 57, 38, P.ironMid, 'forged_metal');

  const scalePt = ([x, y, z]) => [Math.floor(x / step), Math.floor(y / step), Math.floor(z / step)];
  strand(g, [[26, 45, 37], [38, 51, 37], [46, 55, 37]].map(scalePt), P.ironDark, 0, 'forged_metal');
  op.box(53, 56, 36, 55, 58, 38, P.ironHighlight, 'forged_metal');
  op.box(47, 49, 36, 49, 55, 38, P.ironDark, 'forged_metal');
  if (lod === 0) op.set(48, 52, 38, P.ironHighlight, 'forged_metal');

  const potCx = 48;
  const potCz = 37;
  for (let dz = -5; dz <= 5; dz += step) {
    for (let dx = -5; dx <= 5; dx += step) {
      const d = Math.hypot(dx, dz);
      if (d >= 4.0 && d <= 5.4) {
        op.box(potCx + dx, 36, potCz + dz, potCx + dx + step - 1, 36, potCz + dz + step - 1, P.ironDark, 'forged_metal');
      }
    }
  }
  for (const [lx, lz] of [[potCx - 4, potCz - 3], [potCx + 4, potCz - 3], [potCx, potCz + 5]]) {
    op.box(lx, 33, lz, lx, 36, lz, P.ironMid, 'forged_metal');
  }

  for (let y = 37; y <= 47; y += step) {
    const dy = y - 42;
    const rad = y === 47 ? 6.0 : y === 46 ? 5.2 : Math.sqrt(Math.max(0, 36 - dy * dy * 0.72));
    for (let dz = -6; dz <= 6; dz += step) {
      for (let dx = -6; dx <= 6; dx += step) {
        const d = Math.hypot(dx, dz);
        if (d <= rad) {
          if (y >= 43 && d < rad - 1.5) continue;
          const isRim = y === 47;
          const isPatina = y === 46 && (dx + dz) % 4 === 0;
          const col = isRim ? P.copperBright : isPatina ? P.copperPatina : (dx + y) % 3 === 0 ? P.copperDark : P.copperMid;
          op.box(potCx + dx, y, potCz + dz, potCx + dx + step - 1, y + step - 1, potCz + dz + step - 1, col, 'brass');
        }
      }
    }
  }
  strand(
    g,
    [
      [potCx - 6, 47, potCz],
      [potCx - 4, 50, potCz],
      [potCx, 51, potCz],
      [potCx + 4, 50, potCz],
      [potCx + 6, 47, potCz],
    ].map(scalePt),
    P.ironMid,
    0,
    'forged_metal',
  );

  // =========================================================================
  // 4. HEAVY OAK MANTEL SHELF, CORBELS, STONEWARE CROCKS & IRON LADLES
  // =========================================================================
  op.box(10, 66, 46, 17, 71, 51, P.bluestoneLight);
  op.box(11, 63, 46, 16, 66, 49, P.bluestoneDark);
  op.box(80, 66, 46, 87, 71, 51, P.bluestoneLight);
  op.box(81, 63, 46, 86, 66, 49, P.bluestoneDark);

  op.box(5, 71, 44, 92, 74, 52, P.oakDark);
  op.box(5, 75, 44, 92, 76, 53, P.oakWarm);
  op.box(6, 76, 45, 91, 76, 52, P.oakLight);

  buildGlazedCrock(op, step, 14, 77, 49, 3, 10, P.glazeCobalt, P.glazeCream, P.glazeCream);
  buildGlazedCrock(op, step, 24, 77, 49, 2, 8, P.glazeCream, P.glazeOchre, P.glazeOchre);
  buildGlazedCrock(op, step, 83, 77, 49, 3, 9, P.glazeTerra, P.glazeCream, P.glazeOchre);
  op.box(71, 77, 48, 74, 82, 51, P.copperBright, 'brass');
  op.box(72, 83, 49, 73, 84, 50, P.copperDark, 'brass');
  op.box(33, 77, 49, 41, 79, 51, P.herbGreen);

  op.box(75, 68, 47, 88, 69, 48, P.ironDark, 'forged_metal');
  op.box(78, 56, 48, 78, 68, 48, P.ironMid, 'forged_metal');
  op.box(77, 53, 47, 79, 56, 49, P.ironHighlight, 'forged_metal');
  op.box(84, 57, 48, 84, 68, 48, P.ironMid, 'forged_metal');
  op.box(83, 54, 48, 85, 57, 48, P.ironHighlight, 'forged_metal');

  buildGlazedCrock(op, step, 14, 33, 41, 4, 12, P.glazeOchre, P.glazeTerra, P.glazeCobalt);
  op.box(78, 33, 40, 88, 39, 48, P.oakMid);
  op.box(78, 39, 40, 88, 40, 48, P.oakLight);

  // =========================================================================
  // 5. CORBELED BLUESTONE SMOKE HOOD & SQUARE CHIMNEY STACK (y = 71..131)
  // =========================================================================
  for (let y = 71; y <= 106; y += step) {
    const t = (y - 71) / (106 - 71);
    const stepT = Math.floor(t * 7) / 7;
    const x0 = Math.round(7 + stepT * 27);
    const x1 = Math.round(90 - stepT * 27);
    const z0 = Math.round(6 + stepT * 6);
    const z1 = Math.round(45 - stepT * 11);
    const isMortar = (y - 71) % 5 === 0;
    const col = isMortar
      ? P.mortarGrey
      : Math.floor((y - 71) / 5) % 2 === 0
        ? P.bluestoneMid
        : P.bluestoneDark;
    op.box(x0, y, z0, x1, y + step - 1, z1, col);
    if ((y - 71) % 5 === 4) {
      op.box(x0, y, z1, x1, y + step - 1, z1, P.bluestoneLight);
    }
    const ix0 = Math.min(FLUE_X0, x0 + 5);
    const ix1 = Math.max(FLUE_X1, x1 - 5);
    const iz0 = Math.min(FLUE_Z0, z0 + 5);
    const iz1 = Math.max(FLUE_Z1, z1 - 5);
    op.clearBox(ix0, y, iz0, ix1, y + step - 1, iz1);
  }

  for (let y = 107; y <= FLUE_TOP_V; y += step) {
    const isMortar = (y - 107) % 5 === 0;
    const isCrown = y >= 127;
    const pad = y >= 129 ? 2 : isCrown ? 1 : 0;
    const col = isCrown
      ? y === FLUE_TOP_V ? P.bluestoneCap : P.bluestoneLight
      : isMortar
        ? P.mortarGrey
        : Math.floor((y - 107) / 5) % 2 === 0
          ? P.bluestoneDark
          : P.bluestoneMid;
    op.box(34 - pad, y, 12 - pad, 63 + pad, y + step - 1, 34 + pad, col);
  }

  // Final authoritative carve of TRUE hollow unobstructed vertical chimney flue
  op.clearBox(FLUE_X0, FLUE_BOTTOM_V, FLUE_Z0, FLUE_X1, FLUE_TOP_V + 2, FLUE_Z1);

  return finish(ITEM_ID, g, { ...ctx, lodLevel: 0, lod: 0, lodStep: 1 }, {
    spec,
    hearthSpec,
    facadePlan,
    interiorMeta,
    facilities,
    kineticParts,
    kineticMetadata,
    groundOffsetY: 0,
  });
}

export default Object.freeze({
  ITEM_ID,
  entryId,
  facadePlan,
  interiorMeta,
  facilities,
  kineticParts,
  kineticMetadata,
  hearthSpec,
  spec,
  build,
});

function _w7CraftPaint(g, defaultPreset = 'metal') {
  if (!g || g._w7CraftPainted) return g;
  g._w7CraftPainted = true;
  const cache = new Map();
  const pickPreset = (matKey) => {
    const k = typeof matKey === 'string' ? matKey.toLowerCase() : '';
    if (!k || k === 'matte' || k === '1') return defaultPreset;
    if (/emissive|glow|flame|lava|fire|crystal_glow/.test(k)) return null;
    if (/metal|iron|steel|brass|bronze|copper|gold|silver/.test(k)) return 'metal';
    if (/endgrain/.test(k)) return 'endgrain';
    if (/timber|wood|oak|birch|bark|bamboo|walnut/.test(k)) return 'timber';
    if (/ashlar|stone|granite|slate|marble|obsidian|basalt|rock/.test(k)) return 'ashlar';
    if (/plaster|clay|terracotta|bone|ivory|horn|chalk|parchment/.test(k)) return 'plaster';
    if (/tile|brick/.test(k)) return 'tile';
    if (/thatch|straw|rope|hemp|wicker|rattan|burlap/.test(k)) return 'thatch';
    if (/silk|cloth|fabric|velvet|linen|banner|tapestry/.test(k)) return 'silk';
    if (/fur|hide|leather|pelt/.test(k)) return 'fur';
    if (/feather|plume/.test(k)) return 'feather';
    if (/scale|chitin|shell|carapace/.test(k)) return 'scale';
    if (/glaze|ceramic|porcelain|glass|crystal|gem|amber|jade/.test(k)) return 'glaze';
    return defaultPreset;
  };
  const sampler = (preset, hex) => {
    const key = preset + ':' + (hex >>> 0);
    let fn = cache.get(key);
    if (!fn) {
      fn = paint(preset, hex);
      cache.set(key, fn);
    }
    return fn;
  };
  const origSet = g.set.bind(g);
  const origBox = g.box.bind(g);
  const origEllipsoid = g.ellipsoid.bind(g);
  g.set = (x, y, z, colorHex, matKey = 1) => {
    if (typeof colorHex === 'number') {
      const preset = pickPreset(matKey);
      if (preset) return origSet(x, y, z, sampler(preset, colorHex), matKey);
    }
    return origSet(x, y, z, colorHex, matKey);
  };
  g.box = (x0, y0, z0, x1, y1, z1, colorHex, matKey = 1) => {
    if (typeof colorHex === 'number') {
      const preset = pickPreset(matKey);
      if (preset) return origBox(x0, y0, z0, x1, y1, z1, sampler(preset, colorHex), matKey);
    }
    return origBox(x0, y0, z0, x1, y1, z1, colorHex, matKey);
  };
  g.ellipsoid = (cx, cy, cz, rx, ry, rz, colorHex, matKey = 1) => {
    if (typeof colorHex === 'number') {
      const preset = pickPreset(matKey);
      if (preset) return origEllipsoid(cx, cy, cz, rx, ry, rz, sampler(preset, colorHex), matKey);
    }
    return origEllipsoid(cx, cy, cz, rx, ry, rz, colorHex, matKey);
  };
  return g;
}
