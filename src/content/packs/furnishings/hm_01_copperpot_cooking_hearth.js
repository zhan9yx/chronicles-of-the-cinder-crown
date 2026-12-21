/**
 * @file src/content/packs/furnishings/hm_01_copperpot_cooking_hearth.js
 * HM-01 Seat 2 Mastercraft interior furnishing module:
 * `c1_furn_masonry_copperpot_cooking_hearth`
 * (青石烟罩铜锅炖煮灶台 / Bluestone Smoke-Hood Copper Cauldron Cooking Hearth).
 *
 * Dressed bluestone masonry kitchen cooking hearth:
 * - Grounded at y = 0 on a stepped bluestone flagstone hearth apron and masonry base.
 * - Recessed lower firewood cubby neatly stacked with split oak and birch logs.
 * - Raised bluestone hearth deck with arched voussoir firebox opening, carved keystone,
 *   and soot-darkened coursed firebrick backwall (ZERO baked fire or smoke voxels!).
 * - Forged-iron wall-mounted swing trivet crane and iron trivet ring suspending a
 *   hammered copper stew cauldron (`brass` material) prominently inside the firebox.
 * - Heavy oak mantel beam on carved bluestone corbels, glazed stoneware crocks, brass
 *   spice canisters, and an iron utensil rail with hanging soup ladle and skimmer.
 * - Corbeled bluestone smoke hood tapering to a square coursed chimney stack enclosing
 *   a TRUE hollow unobstructed vertical chimney flue (`interiorMeta.flueChannels`).
 */

import { finish, grid, strand, paint } from '../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'c1_furn_masonry_copperpot_cooking_hearth';
export const entryId = ITEM_ID;

const VOXEL_SIZE = 0.02; // 0.02m (<= 0.02m V3 furnishings_and_interiors standard)
const DIM_X = 98;  // 1.96m
const DIM_Y = 134; // 2.68m
const DIM_Z = 70;  // 1.40m

const CX = 49;
const CZ = 35;

// True unobstructed vertical flue bounds (x=40..57, z=18..28, y=33..131)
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
      fireboxCenter: localNominal(48, 36, 26),
      cauldronCenter: localNominal(48, 43, 37),
      flueChannelId: MAIN_FLUE_CHANNEL.id,
      topOutlet: localNominal(48.5, FLUE_TOP_V, 23),
      supportsCooking: true,
      bakedFireVoxels: false,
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

export const atomicSpec = Object.freeze({
  id: ITEM_ID,
  kind: 'cooking_hearth',
  category: 'furnishing',
  archetype: 'PlaceableInteriorFurnishingBase',
  voxelSizeMeters: VOXEL_SIZE,
  grade: 0,
  flueCount: 1,
  hearthCount: 1,
  bakedFireOrSmoke: false,
  materials: Object.freeze(['opaque_masonry_timber_ceramic', 'forged_metal', 'brass']),
});

export const spec = Object.freeze({
  id: ITEM_ID,
  name: '青石烟罩铜锅炖煮灶台',
  nameZh: '青石烟罩铜锅炖煮灶台',
  nameEn: 'Bluestone Smoke-Hood Copper Cauldron Cooking Hearth',
  lore: '精砌青石厨房炖煮灶台，拱形灶膛内置锻铁旋臂吊架与锤纹紫铜炖锅，下方设劈柴储木龛，青石挑檐烟罩向上收拢为方烟囱与通透直立烟道，木质壁炉搁板上陈列着彩釉陶罐、铜香料罐与悬挂铁勺。',
  category: 'furnishing',
  archetype: 'PlaceableInteriorFurnishingBase',
  baseClass: 'PlaceableInteriorFurnishingBase',
  grade: 0,
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  footprintW: r3(94 * VOXEL_SIZE),
  footprintD: r3(66 * VOXEL_SIZE),
  totalHeightM: r3(132 * VOXEL_SIZE),
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze(['furnishing', 'hearth', 'cooking', 'bluestone', 'copper_cauldron', 'flue']),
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
  if (color === 0) {
    g.clearBox(ax, ay, az, bx, by, bz);
  } else {
    g.box(ax, ay, az, bx, by, bz, color, mat);
  }
}

function buildGlazedCrock(g, cx, baseY, cz, r, h, bodyCol, rimCol, glazeBandCol) {
  for (let dy = 0; dy < h; dy += 1) {
    const t = dy / Math.max(1, h - 1);
    const rad = dy === 0 || dy >= h - 2 ? Math.max(2, r - 1) : r;
    for (let dz = -rad; dz <= rad; dz += 1) {
      for (let dx = -rad; dx <= rad; dx += 1) {
        if (dx * dx + dz * dz <= rad * rad + 0.5) {
          const isRim = dy >= h - 2;
          const isBand = t >= 0.45 && t <= 0.65;
          const col = isRim ? rimCol : isBand ? glazeBandCol : bodyCol;
          g.set(cx + dx, baseY + dy, cz + dz, col, 1);
        }
      }
    }
  }
  // Hollow crock mouth on top 2 layers
  for (let dy = h - 2; dy < h; dy += 1) {
    for (let dz = -1; dz <= 1; dz += 1) {
      for (let dx = -1; dx <= 1; dx += 1) {
        g.clear(cx + dx, baseY + dy, cz + dz);
      }
    }
  }
}

export function buildHm01CopperpotCookingHearth(options = {}) {
  const g = _w7CraftPaint(grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE));

  // Rich 28-color palette: dressed bluestone, soot firebrick, oak mantel, split firewood,
  // wrought iron, hammered copper, and glazed stoneware crocks
  const P = {
    bluestoneDeep: 0x3b444f,
    bluestoneDark: 0x4b5663,
    bluestoneMid: 0x5f6b79,
    bluestoneLight: 0x768392,
    bluestoneTrim: 0x8d9aa8,
    mortarGrey: 0x363c44,
    sootDark: 0x232528,
    sootMid: 0x303338,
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
  };

  // ---------------------------------------------------------------------------
  // 1. Stepped bluestone flagstone hearth apron & masonry base (y = 0..32)
  // ---------------------------------------------------------------------------
  // Grounded flagstone hearth apron extending forward (x = 2..95, z = 4..67, y = 0..3)
  clampBox(g, 2, 0, 4, 95, 2, 67, P.bluestoneDeep);
  // Alternating dressed bluestone flagstones on top of apron (y = 3)
  for (let z = 46; z <= 66; z += 7) {
    for (let x = 4; x <= 92; x += 11) {
      const alt = ((Math.floor(x / 11) + Math.floor(z / 7)) % 2) === 0;
      clampBox(g, x, 3, z, Math.min(94, x + 9), 3, Math.min(66, z + 5), alt ? P.bluestoneMid : P.bluestoneLight);
    }
  }
  // Low stone curb rim along apron perimeter
  clampBox(g, 2, 3, 66, 95, 4, 67, P.bluestoneTrim);
  clampBox(g, 2, 3, 46, 3, 4, 67, P.bluestoneTrim);
  clampBox(g, 94, 3, 46, 95, 4, 67, P.bluestoneTrim);

  // Main coursed bluestone hearth base block (x = 6..91, z = 4..48, y = 3..28)
  for (let y = 3; y <= 28; y += 1) {
    const course = Math.floor((y - 3) / 5);
    const isMortar = (y - 3) % 5 === 0;
    const col = isMortar ? P.mortarGrey : course % 2 === 0 ? P.bluestoneDark : P.bluestoneMid;
    clampBox(g, 6, y, 4, 91, y, 48, col);
  }
  // Corner dressed quoin blocks on lower base
  for (let y = 4; y <= 26; y += 6) {
    clampBox(g, 5, y, 44, 13, y + 3, 49, P.bluestoneLight);
    clampBox(g, 84, y, 44, 92, y + 3, 49, P.bluestoneLight);
  }

  // Carve recessed lower firewood cubby niche (x = 24..73, y = 5..24, z = 18..49)
  clampBox(g, 24, 5, 18, 73, 24, 49, 0);
  // Segmental arch lintel stones over firewood niche
  clampBox(g, 23, 24, 44, 74, 27, 49, P.bluestoneLight);
  clampBox(g, 24, 22, 44, 28, 24, 48, P.bluestoneDark);
  clampBox(g, 69, 22, 44, 73, 24, 48, P.bluestoneDark);

  // Neatly stacked split firewood logs inside lower niche (z = 21..44, y = 5..21)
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
      clampBox(g, lx - row.r + 1, row.y, 21, lx + row.r - 1, row.y + row.r + 1, lenFront, barkCol);
      clampBox(g, lx - row.r + 1, row.y + 1, lenFront, lx + row.r - 1, row.y + row.r, lenFront + 1, endCol);
    }
  }

  // Thick overhanging dressed bluestone hearth counter slab (y = 28..32, x = 4..93, z = 4..51)
  clampBox(g, 4, 28, 4, 93, 30, 50, P.bluestoneDark);
  clampBox(g, 4, 31, 4, 93, 32, 51, P.bluestoneTrim);

  // ---------------------------------------------------------------------------
  // 2. Arched firebox jamb piers, soot firebrick backwall & clean hearth bed
  // ---------------------------------------------------------------------------
  // Soot-darkened firebox floor bed (y = 32, clean flat masonry, NO fire voxels!)
  clampBox(g, 24, 32, 16, 73, 32, 46, P.sootDark);
  clampBox(g, 30, 32, 20, 67, 32, 40, P.sootMid);

  // Left & right bluestone firebox jamb piers (x = 7..24 and x = 73..90, y = 33..70, z = 6..46)
  for (let y = 33; y <= 70; y += 1) {
    const isMortar = (y - 33) % 6 === 0;
    const col = isMortar ? P.mortarGrey : Math.floor((y - 33) / 6) % 2 === 0 ? P.bluestoneDark : P.bluestoneMid;
    clampBox(g, 7, y, 6, 24, y, 46, col);
    clampBox(g, 73, y, 6, 90, y, 46, col);
    // Back masonry wall behind firebox (z = 6..13)
    clampBox(g, 24, y, 6, 73, y, 13, col);
  }
  // Refractory firebrick backwall lining inside firebox (z = 14..16, y = 33..68)
  for (let y = 33; y <= 68; y += 1) {
    const brickRow = Math.floor((y - 33) / 3);
    const isSootBand = y >= 50;
    const col = isSootBand ? P.sootMid : brickRow % 2 === 0 ? P.firebrickDark : P.firebrickMid;
    clampBox(g, 25, y, 14, 72, y, 16, col);
  }
  // Soot darkening along inner firebox side cheeks
  clampBox(g, 24, 33, 17, 24, 66, 38, P.sootMid);
  clampBox(g, 73, 33, 17, 73, 66, 38, P.sootMid);

  // Front arched voussoir lintel spanning across firebox opening (y = 54..70, z = 39..47)
  const archCx = 48.5;
  const archCy = 48;
  const archR = 23.5;
  for (let y = 54; y <= 70; y += 1) {
    for (let x = 22; x <= 75; x += 1) {
      const dist = Math.hypot(x - archCx, y - archCy);
      if (dist >= archR) {
        const isVoussoir = dist <= archR + 4.5;
        const col = isVoussoir ? P.bluestoneTrim : P.bluestoneMid;
        clampBox(g, x, y, 39, x, y, 47, col);
      }
    }
  }
  // Proud carved bluestone keystone at arch crown (x = 46..51, y = 65..72, z = 45..49)
  clampBox(g, 46, 65, 45, 51, 71, 49, P.bluestoneLight);
  clampBox(g, 45, 69, 46, 52, 72, 49, P.bluestoneTrim);

  // ---------------------------------------------------------------------------
  // 3. Forged-iron trivet crane & hammered copper stew cauldron (z = 31..43, clear of flue z = 18..28!)
  // ---------------------------------------------------------------------------
  // Wall-mounted iron pintle bracket on left firebox jamb (x = 24..27, y = 42..60, z = 36..38)
  clampBox(g, 24, 42, 36, 26, 60, 38, P.ironDark, 'forged_metal');
  clampBox(g, 25, 44, 36, 27, 46, 38, P.ironHighlight, 'forged_metal');
  clampBox(g, 25, 56, 36, 27, 58, 38, P.ironHighlight, 'forged_metal');

  // Horizontal forged-iron crane swing arm extending from left jamb to cauldron center (x = 26..53, y = 55..57, z = 36..38)
  clampBox(g, 26, 55, 36, 53, 57, 38, P.ironMid, 'forged_metal');
  // Diagonal iron tension strut under swing arm
  strand(g, [[26, 45, 37], [38, 51, 37], [46, 55, 37]], P.ironDark, 0, 'forged_metal');
  // Decorative scrolled tip at end of crane arm
  clampBox(g, 53, 56, 36, 55, 58, 38, P.ironHighlight, 'forged_metal');

  // Ratchet pot-hook hanger dropping from crane arm down to cauldron bail (x = 48, y = 49..55, z = 37)
  clampBox(g, 47, 49, 36, 49, 55, 38, P.ironDark, 'forged_metal');
  g.set(48, 52, 38, P.ironHighlight, 'forged_metal');

  // Forged-iron tripod trivet ring standing on front hearth bed beneath cauldron (y = 33..37, z = 32..42)
  const potCx = 48;
  const potCz = 37;
  for (let dz = -5; dz <= 5; dz += 1) {
    for (let dx = -5; dx <= 5; dx += 1) {
      const d = Math.hypot(dx, dz);
      if (d >= 4.0 && d <= 5.4) {
        g.set(potCx + dx, 36, potCz + dz, P.ironDark, 'forged_metal');
      }
    }
  }
  // Three forged-iron trivet legs resting on hearth bed y = 33..36
  for (const [lx, lz] of [[potCx - 4, potCz - 3], [potCx + 4, potCz - 3], [potCx, potCz + 5]]) {
    clampBox(g, lx, 33, lz, lx, 36, lz, P.ironMid, 'forged_metal');
  }

  // Hammered copper stew cauldron (`brass` material for warm metallic copper sheen)
  // Positioned at (potCx = 48, y = 37..47, potCz = 37), max radius 6 -> z = 31..43 (100% clear of flue z = 18..28!)
  for (let y = 37; y <= 47; y += 1) {
    const dy = y - 42;
    const rad = y === 47 ? 6.0 : y === 46 ? 5.2 : Math.sqrt(Math.max(0, 36 - dy * dy * 0.72));
    for (let dz = -6; dz <= 6; dz += 1) {
      for (let dx = -6; dx <= 6; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d <= rad) {
          // Keep interior top cavity hollow above y = 43
          if (y >= 43 && d < rad - 1.5) continue;
          const isRim = y === 47;
          const isPatina = y === 46 && (dx + dz) % 4 === 0;
          const col = isRim ? P.copperBright : isPatina ? P.copperPatina : (dx + y) % 3 === 0 ? P.copperDark : P.copperMid;
          g.set(potCx + dx, y, potCz + dz, col, 'brass');
        }
      }
    }
  }
  // Arched forged-iron bail handle curving over cauldron to meet pot-hook
  strand(
    g,
    [
      [potCx - 6, 47, potCz],
      [potCx - 4, 50, potCz],
      [potCx, 51, potCz],
      [potCx + 4, 50, potCz],
      [potCx + 6, 47, potCz],
    ],
    P.ironMid,
    0,
    'forged_metal',
  );

  // ---------------------------------------------------------------------------
  // 4. Heavy oak mantel shelf, corbels, stoneware crocks & hanging iron ladles
  // ---------------------------------------------------------------------------
  // Carved bluestone corbel brackets supporting mantel beam
  clampBox(g, 10, 66, 46, 17, 71, 51, P.bluestoneLight);
  clampBox(g, 11, 63, 46, 16, 66, 49, P.bluestoneDark);
  clampBox(g, 80, 66, 46, 87, 71, 51, P.bluestoneLight);
  clampBox(g, 81, 63, 46, 86, 66, 49, P.bluestoneDark);

  // Heavy adze-hewn oak mantel lintel beam (x = 5..92, y = 71..76, z = 44..53)
  clampBox(g, 5, 71, 44, 92, 74, 52, P.oakDark);
  clampBox(g, 5, 75, 44, 92, 76, 53, P.oakWarm);
  clampBox(g, 6, 76, 45, 91, 76, 52, P.oakLight);

  // Glazed stoneware crocks & spice canisters arranged on the oak mantel shelf (y = 77..87)
  buildGlazedCrock(g, 14, 77, 49, 3, 10, P.glazeCobalt, P.glazeCream, P.glazeCream);
  buildGlazedCrock(g, 24, 77, 49, 2, 8, P.glazeCream, P.glazeOchre, P.glazeOchre);
  buildGlazedCrock(g, 83, 77, 49, 3, 9, P.glazeTerra, P.glazeCream, P.glazeOchre);
  // Small hammered brass spice canisters & dried herb bundle on mantel
  clampBox(g, 71, 77, 48, 74, 82, 51, P.copperBright, 'brass');
  clampBox(g, 72, 83, 49, 73, 84, 50, P.copperDark, 'brass');
  clampBox(g, 33, 77, 49, 41, 79, 51, P.herbGreen);

  // Forged-iron ladle & skimmer rack mounted on right hearth pier (x = 75..88, y = 62..70, z = 47..49)
  clampBox(g, 75, 68, 47, 88, 69, 48, P.ironDark, 'forged_metal');
  // Hanging iron soup ladle (x = 78)
  clampBox(g, 78, 56, 48, 78, 68, 48, P.ironMid, 'forged_metal');
  clampBox(g, 77, 53, 47, 79, 56, 49, P.ironHighlight, 'forged_metal');
  // Hanging iron skimmer spoon (x = 84)
  clampBox(g, 84, 57, 48, 84, 68, 48, P.ironMid, 'forged_metal');
  clampBox(g, 83, 54, 48, 85, 57, 48, P.ironHighlight, 'forged_metal');

  // Tall stoneware oil crock & wooden spice box resting on left hearth counter wing (x = 8..22, y = 33..45)
  buildGlazedCrock(g, 14, 33, 41, 4, 12, P.glazeOchre, P.glazeTerra, P.glazeCobalt);
  clampBox(g, 78, 33, 40, 88, 39, 48, P.oakMid);
  clampBox(g, 78, 39, 40, 88, 40, 48, P.oakLight);

  // ---------------------------------------------------------------------------
  // 5. Corbeled bluestone smoke hood & square chimney stack (y = 71..131)
  //    Enclosing a TRUE hollow unobstructed vertical chimney flue!
  // ---------------------------------------------------------------------------
  // Tapered corbeled bluestone smoke hood (y = 71..106)
  for (let y = 71; y <= 106; y += 1) {
    const t = (y - 71) / (106 - 71);
    const stepT = Math.floor(t * 7) / 7; // 7 crisp corbeled bluestone masonry steps
    const x0 = Math.round(7 + stepT * 27);   // 7 -> 34
    const x1 = Math.round(90 - stepT * 27);  // 90 -> 63
    const z0 = Math.round(6 + stepT * 6);    // 6 -> 12
    const z1 = Math.round(45 - stepT * 11);  // 45 -> 34
    const isMortar = (y - 71) % 5 === 0;
    const col = isMortar
      ? P.mortarGrey
      : Math.floor((y - 71) / 5) % 2 === 0
        ? P.bluestoneMid
        : P.bluestoneDark;
    // Build outer shell while keeping interior funnel & flue hollow
    clampBox(g, x0, y, z0, x1, y, z1, col);
    // Highlight corbel lip edges
    if ((y - 71) % 5 === 4) {
      clampBox(g, x0, y, z1, x1, y, z1, P.bluestoneLight);
    }
    // Carve hollow smoke hood interior tapering cleanly to flue dimensions
    const ix0 = Math.min(FLUE_X0, x0 + 5);
    const ix1 = Math.max(FLUE_X1, x1 - 5);
    const iz0 = Math.min(FLUE_Z0, z0 + 5);
    const iz1 = Math.max(FLUE_Z1, z1 - 5);
    g.clearBox(ix0, y, iz0, ix1, y, iz1);
  }

  // Square coursed bluestone chimney stack (x = 34..63, z = 12..34, y = 107..131)
  for (let y = 107; y <= FLUE_TOP_V; y += 1) {
    const isMortar = (y - 107) % 5 === 0;
    const isCrown = y >= 127;
    const pad = y >= 129 ? 2 : isCrown ? 1 : 0;
    const col = isCrown
      ? y === FLUE_TOP_V ? P.bluestoneTrim : P.bluestoneLight
      : isMortar
        ? P.mortarGrey
        : Math.floor((y - 107) / 5) % 2 === 0
          ? P.bluestoneDark
          : P.bluestoneMid;
    clampBox(g, 34 - pad, y, 12 - pad, 63 + pad, y, 34 + pad, col);
  }

  // Final authoritative carve of the TRUE hollow unobstructed vertical chimney flue
  // from firebox bed (y = 33) straight up through hood & chimney stack to top outlet (y = 131)
  g.clearBox(FLUE_X0, FLUE_BOTTOM_V, FLUE_Z0, FLUE_X1, FLUE_TOP_V + 2, FLUE_Z1);

  // Measure bounds (for sanity; groundOffsetY is 0 since base rests at y = 0)
  measureOccupiedBounds(g);

  return finish(ITEM_ID, g, options, {
    spec,
    atomicSpec,
    facadePlan,
    interiorMeta,
    facilities,
    kineticParts: [],
    kineticMetadata,
    groundOffsetY: 0,
  });
}

export const build = buildHm01CopperpotCookingHearth;
export default buildHm01CopperpotCookingHearth;

function _w7CraftPaint(g, defaultPreset = 'metal') {
  if (!g || g._w7CraftPainted) return g;
  g._w7CraftPainted = true;
  const cache = new Map();
  const pickPreset = (matKey) => {
    const k = typeof matKey === 'string' ? matKey.toLowerCase() : '';
    if (!k || k === 'matte' || k === 'matte_voxel' || k === '1') return defaultPreset;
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
