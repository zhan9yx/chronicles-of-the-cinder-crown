/**
 * @file src/content/packs/buildings_rural/regional_bridges_waterways_and_dams/inf_desert_qanat_stepwell_pavilion.js
 * Desert Qanat Stepwell Oasis Pavilion (`amber_canyon_badlands`, `commonwealth_copperanvil`).
 *
 * Sculpted at VS = 0.05m (6.40m W x 5.80m H x 5.20m D -> 128 x 116 x 104 vox):
 * - Elevated ochre-sandstone terrace plinth with blind-arch frieze, sand drifts & oasis planters
 * - Recessed DRY geometric turquoise-tiled stepwell shaft descending from y = 24 down to y = 2
 *   framed by symmetrical crisscrossing baori sandstone stair flights (ZERO static water!)
 * - Dry carved qanat inflow sandstone spout trough at North shaft rim (`fluidContainers`)
 * - Four wide shaded pointed ogee arches (1.70m clear width each!) with turquoise tile spandrels
 * - Sweeping ribbed turquoise-glazed oasis dome with golden sandstone meridian ribs & corner chhatris
 * - Ornate hanging pierced bronze oasis lanterns & stair-pillar lamps (`emissive_rune`)
 *
 * Strict hygiene: zero Three.js imports, canonical semantic materials only, zero static fluids,
 * zero fallback matte, zero spaced middots, zero Unicode emoji.
 */

import {
  VoxelCraftGrid,
  lerpColorHex,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import { dressedBlockColor, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  VOXEL_SIZE_METERS,
  drawHangingLantern,
  fillBox,
  fillCylinder,
  fillEllipsoid,
  finishInfraHandle,
  hash2,
  hash3,
  pinFootprintBounds,
} from './infra_helpers.js';

export const entryId = 'inf_desert_qanat_stepwell_pavilion';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'amber_canyon_badlands';
export const CANONICAL_SUB_BIOME_ID = 'amber_canyon_badlands';
export const ATLAS_BELT_ID = 'red_mesa';
export const POLITY_ID = 'commonwealth_copperanvil';
export const DOOR_CLEAR_WIDTH_M = 1.7; // 34 vox unobstructed arched ogee portals!

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'sand',
  'plaster',
  'tile',
  'glaze',
  'timber',
  'brass',
  'iron',
  'fabric',
  'foliage',
  'emissive_rune',
]);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'basin_qanat_stepwell_shaft',
    kind: 'open_basin',
    fluidType: 'water',
    centerMeters: Object.freeze({ x: 0.0, y: 0.55, z: 0.0 }),
    rimY: 1.2,
    capacityLiters: 1850,
    closedShell: true,
    dryShell: true,
    forbidStaticWater: true,
    initialMass: 0,
  }),
  Object.freeze({
    id: 'channel_qanat_runnel_north',
    kind: 'open_basin',
    fluidType: 'water',
    centerMeters: Object.freeze({ x: 0.0, y: 1.2, z: -2.0 }),
    rimY: 1.4,
    capacityLiters: 140,
    closedShell: true,
    dryShell: true,
    forbidStaticWater: true,
    initialMass: 0,
  }),
]);

function drawCornerChhatri(g, chx, chz, baseY, sandAshlar, turqGlaze, brassFn) {
  fillBox(g, chx - 5, baseY, chz - 5, chx + 5, baseY + 2, chz + 5, sandAshlar, 'ashlar');
  for (const [ox, oz] of [[-4, -4], [4, -4], [-4, 4], [4, 4]]) {
    fillBox(g, chx + ox, baseY + 3, chz + oz, chx + ox + (ox < 0 ? 1 : -1), baseY + 11, chz + oz + (oz < 0 ? 1 : -1), sandAshlar, 'ashlar');
  }
  fillBox(g, chx - 5, baseY + 11, chz - 5, chx + 5, baseY + 12, chz + 5, sandAshlar, 'ashlar');
  for (let dy = 0; dy <= 7; dy += 1) {
    const t = dy / 7;
    const r = Math.max(1.2, Math.sqrt(Math.max(0, 1 - t * t * 0.92)) * 4.8);
    fillCylinder(g, chx, chz, baseY + 13 + dy, baseY + 13 + dy, r, turqGlaze, 'glaze');
  }
  fillBox(g, chx, baseY + 20, chz, chx, baseY + 22, chz, brassFn, 'brass');
}

function drawPillarLamp(g, lx, baseY, lz, sandAshlar, brassFn, glowFn, ironFn) {
  fillBox(g, lx - 2, baseY, lz - 2, lx + 2, baseY + 8, lz + 2, sandAshlar, 'ashlar');
  fillBox(g, lx - 3, baseY + 8, lz - 3, lx + 3, baseY + 9, lz + 3, brassFn, 'brass');
  for (const [ox, oz] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) {
    fillBox(g, lx + ox, baseY + 10, lz + oz, lx + ox, baseY + 14, lz + oz, ironFn, 'iron');
  }
  fillBox(g, lx - 1, baseY + 10, lz - 1, lx + 1, baseY + 14, lz + 1, glowFn, 'emissive_rune');
  fillBox(g, lx - 2, baseY + 15, lz - 2, lx + 2, baseY + 16, lz + 2, brassFn, 'brass');
}

function buildGrid() {
  // Occupied target bounds: X = 4..131 (128 = 6.40m), Y = 0..115 (116 = 5.80m), Z = 4..107 (104 = 5.20m)
  const g = new VoxelCraftGrid(136, 124, 112, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  const xMin = 4;
  const xMax = 131;
  const zMin = 4;
  const zMax = 107;
  const cx = 68;
  const cz = 56;

  // Cause-driven ochre-sandstone, turquoise glazed mosaic & desert oasis painters
  const sandstoneXY = (x, y, z) => shadeColorHex(dressedBlockColor(x, y, z, {
    baseHex: 0xd9a76a,
    plane: 'xy',
    courseH: 6,
    blockW: 10,
    mortarHex: 0x9b6d3c,
    variation: 0.08,
    seed: 1801,
  }), y <= 10 ? 0.91 : 1.0);
  const sandstoneZY = (x, y, z) => shadeColorHex(dressedBlockColor(x, y, z, {
    baseHex: 0xd19f62,
    plane: 'zy',
    courseH: 6,
    blockW: 10,
    mortarHex: 0x946738,
    variation: 0.08,
    seed: 1811,
  }), y <= 10 ? 0.91 : 1.0);
  const sandstoneXZ = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0xdcae73,
    plane: 'xz',
    blockW: 8,
    blockD: 8,
    mortarHex: 0x9c7244,
    variation: 0.07,
    seed: 1823,
  });
  const baseRock = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0xa67448,
    plane: 'xy',
    courseH: 5,
    blockW: 9,
    mortarHex: 0x6e4a2b,
    variation: 0.09,
    seed: 1831,
  });
  const desertSand = (x, y, z) => lerpColorHex(0xddb77a, 0xc79b5c, hash2(x >> 1, z >> 1, 1847));
  const limePlaster = paint('plaster', 0xf0e0c0, { plane: 'xy', variance: 0.05 });
  const terracottaTile = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0xba653b,
    plane: 'xz',
    blockW: 6,
    blockD: 6,
    mortarHex: 0x824224,
    variation: 0.07,
    seed: 1861,
  });
  const turqGlaze = (x, y, z) => {
    // Crisp Islamic/Persian geometric diamond lattice glazed ceramic tiles
    const p = (Math.abs((x + z) % 8 - 4) + Math.abs(y % 8 - 4));
    if (p <= 1) return 0x165e6b;
    if (p === 2) return 0x2299a4;
    if (p === 3) return 0x45c2c6;
    return lerpColorHex(0x1f7e8a, 0x33aab5, hash3(x >> 1, y >> 1, z >> 1, 1867));
  };
  const domeGlaze = (x, y, z) => {
    const ang = Math.atan2(z - cz, x - cx);
    const rib = Math.abs(Math.sin(ang * 8));
    if (rib < 0.14) return 0xe3b95c; // luminous golden glazed ribs!
    return lerpColorHex(0x1a7f8c, 0x42bcc2, Math.sin(y * 0.25 + ang * 4) * 0.5 + 0.5);
  };
  const cedarFn = paint('timber', 0x6e4327, { plane: 'xy', plankW: 3, plankLen: 14, variance: 0.07 });
  const brassFn = (x, y, z) => lerpColorHex(0xbc8e2c, 0xf2d16b, Math.sin(x * 0.28 + y * 0.3 + z * 0.28) * 0.5 + 0.5);
  const ironFn = paint('metal', 0x2c2f33, { variance: 0.05 });
  const saffronCloth = (x, y, z) => ((x + z) % 8 < 4 ? 0xd48e2a : 0x255a85);
  const oasisPalm = (x, y, z) => {
    const h = hash3(x >> 1, y >> 1, z >> 1, 1871);
    return h > 0.62 ? 0x56823a : h > 0.3 ? 0x3a6429 : 0x28471c;
  };
  const warmGlow = (x, y, z) => {
    const p = Math.sin(x * 0.35 + y * 0.35 + z * 0.35) * 0.5 + 0.5;
    return p > 0.6 ? 0xfff2bd : p > 0.3 ? 0xffc04f : 0xe08020;
  };

  // ---------------------------------------------------------------------------
  // 1. Elevated Ochre-Sandstone Terrace Plinth (y = 0..23) & Desert Sand Drifts
  // ---------------------------------------------------------------------------
  const pX0 = 12;
  const pX1 = 123;
  const pZ0 = 12;
  const pZ1 = 99;
  // Ground skirt reaching outer perimeter `x = 4..131, z = 4..107` cleanly!
  fillBox(g, xMin, 0, zMin, xMax, 1, zMax, desertSand, 'sand');
  fillBox(g, pX0 - 4, 0, pZ0 - 4, pX1 + 4, 3, pZ1 + 4, baseRock, 'stone');
  pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, desertSand, 'sand');

  // Solid elevated terrace supporting pavilion colonnade & stepwell excavation
  fillBox(g, pX0, 4, pZ0, pX1, 22, pZ1, (x, y, z) => (
    x <= pX0 + 2 || x >= pX1 - 2 ? sandstoneZY(x, y, z) : sandstoneXY(x, y, z)
  ), 'ashlar');
  fillBox(g, pX0 - 1, 22, pZ0 - 1, pX1 + 1, 24, pZ1 + 1, sandstoneXZ, 'ashlar');
  // Inset turquoise ceramic dado frieze band wrapping terrace exterior
  fillBox(g, pX0, 14, pZ0 - 1, pX1, 17, pZ0 - 1, turqGlaze, 'glaze');
  fillBox(g, pX0, 14, pZ1 + 1, pX1, 17, pZ1 + 1, turqGlaze, 'glaze');
  fillBox(g, pX0 - 1, 14, pZ0, pX0 - 1, 17, pZ1, turqGlaze, 'glaze');
  fillBox(g, pX1 + 1, 14, pZ0, pX1 + 1, 17, pZ1, turqGlaze, 'glaze');

  // External wide sandstone approach stairs (+Z and -Z) descending down to y = 0!
  for (let i = 0; i < 6; i += 1) {
    const sy = 4 + i * 3;
    const szSouth = 107 - i * 2;
    const szNorth = 4 + i * 2;
    fillBox(g, cx - 18, 2, szSouth - 2, cx + 18, sy, szSouth, sandstoneXZ, 'ashlar');
    fillBox(g, cx - 18, 2, szNorth, cx + 18, sy, szNorth + 2, sandstoneXZ, 'ashlar');
  }
  // Low wind-swept sand drift fillets at corner plinth bases
  for (const [sx, sz] of [[10, 10], [125, 10], [10, 101], [125, 101]]) {
    fillEllipsoid(g, sx, 2, sz, 6.5, 3.0, 5.5, desertSand, 'sand');
  }
  // Four corner sandstone oasis fern planters flanking terrace stairs
  for (const [px, pz] of [[24, 92], [112, 92], [24, 20], [112, 20]]) {
    fillBox(g, px - 4, 24, pz - 4, px + 4, 29, pz + 4, baseRock, 'stone');
    fillEllipsoid(g, px, 32, pz, 4.5, 3.5, 4.5, oasisPalm, 'foliage');
  }

  // ---------------------------------------------------------------------------
  // 2. Deep Recessed DRY Turquoise-Tiled Stepwell Shaft (Hollowed y = 24 down to y = 2!)
  // ---------------------------------------------------------------------------
  const swX0 = 42;
  const swX1 = 94;
  const swZ0 = 32;
  const swZ1 = 80;
  g.clearBox(swX0, 3, swZ0, swX1, 25, swZ1);
  // Watertight DRY geometric turquoise & terracotta tiled basin floor at y = 2!
  fillBox(g, swX0, 2, swZ0, swX1, 2, swZ1, (x, y, z) => (
    ((Math.abs(x - cx) + Math.abs(z - cz)) % 8 < 4) ? turqGlaze(x, y, z) : terracottaTile(x, y, z)
  ), 'glaze');
  // Inset carved bronze central qanat rosette medallion (dry!)
  fillCylinder(g, cx, cz, 2, 2, 6.5, brassFn, 'brass');
  fillCylinder(g, cx, cz, 2, 2, 3.0, terracottaTile, 'tile');
  // Line inner stepwell walls cleanly with turquoise glazed mosaic tile
  for (let y = 3; y <= 23; y += 1) {
    fillBox(g, swX0, y, swZ0, swX0, y, swZ1, turqGlaze, 'glaze');
    fillBox(g, swX1, y, swZ0, swX1, y, swZ1, turqGlaze, 'glaze');
    fillBox(g, swX0, y, swZ0, swX1, y, swZ0, turqGlaze, 'glaze');
    fillBox(g, swX0, y, swZ1, swX1, y, swZ1, turqGlaze, 'glaze');
  }
  // Dramatic crisscrossing symmetrical baori dry sandstone stepwell flights!
  for (let step = 0; step < 7; step += 1) {
    const sy = 22 - step * 3;
    // West flight descending North-to-South
    fillBox(g, swX0 + 1, 3, swZ0 + 2 + step * 5, swX0 + 9, sy, swZ0 + 7 + step * 5, sandstoneXZ, 'ashlar');
    // East flight descending North-to-South
    fillBox(g, swX1 - 9, 3, swZ0 + 2 + step * 5, swX1 - 1, sy, swZ0 + 7 + step * 5, sandstoneXZ, 'ashlar');
    // South flanking stepped ledges descending inward from corner landings
    fillBox(g, swX0 + 1 + step * 2, 3, swZ1 - 6, swX0 + 8 + step * 2, sy, swZ1 - 1, sandstoneXZ, 'ashlar');
    fillBox(g, swX1 - 8 - step * 2, 3, swZ1 - 6, swX1 - 1 - step * 2, sy, swZ1 - 1, sandstoneXZ, 'ashlar');
  }
  // Carved dry sandstone qanat inflow channel runnel + brass spout along North terrace rim!
  fillBox(g, cx - 5, 22, pZ0 + 2, cx + 5, 26, swZ0 + 4, baseRock, 'stone');
  g.clearBox(cx - 2, 24, pZ0 + 3, cx + 2, 27, swZ0 + 5);
  fillBox(g, cx - 3, 22, swZ0 + 1, cx + 3, 25, swZ0 + 6, brassFn, 'brass');
  g.clearBox(cx - 1, 24, swZ0 + 1, cx + 1, 26, swZ0 + 7);

  // Low turquoise-and-brass safety parapet lip edging the recessed well-shaft
  fillBox(g, swX0 - 1, 24, swZ0 - 1, swX1 + 1, 27, swZ0, sandstoneXY, 'ashlar');
  fillBox(g, swX0 - 1, 24, swZ1, swX1 + 1, 27, swZ1 + 1, sandstoneXY, 'ashlar');
  fillBox(g, swX0 - 1, 24, swZ0 - 1, swX0, 27, swZ1 + 1, sandstoneZY, 'ashlar');
  fillBox(g, swX1, 24, swZ0 - 1, swX1 + 1, 27, swZ1 + 1, sandstoneZY, 'ashlar');
  // Open narrow stair entries at West & East edges so players can descend into the stepwell!
  g.clearBox(swX0 - 1, 25, swZ0 + 2, swX0 + 1, 28, swZ0 + 9);
  g.clearBox(swX1 - 1, 25, swZ0 + 2, swX1 + 1, 28, swZ0 + 9);

  // ---------------------------------------------------------------------------
  // 3. Four-Sided Geometric Arched Oasis Pavilion (y = 24..72, 1.70m clear arches!)
  // ---------------------------------------------------------------------------
  const pvX0 = 32;
  const pvX1 = 104;
  const pvZ0 = 22;
  const pvZ1 = 90;
  // Solid thick corner masonry piers framing four wide unobstructed iwan portals!
  for (const [px0, px1, pz0, pz1] of [
    [pvX0, pvX0 + 16, pvZ0, pvZ0 + 14],
    [pvX1 - 16, pvX1, pvZ0, pvZ0 + 14],
    [pvX0, pvX0 + 16, pvZ1 - 14, pvZ1],
    [pvX1 - 16, pvX1, pvZ1 - 14, pvZ1],
  ]) {
    fillBox(g, px0, 24, pz0, px1, 72, pz1, sandstoneXY, 'ashlar');
    // Turquoise ceramic dado panel inlays & brass capitals/bases
    fillBox(g, px0 - 1, 24, pz0 - 1, px1 + 1, 27, pz1 + 1, brassFn, 'brass');
    fillBox(g, px0 - 1, 61, pz0 - 1, px1 + 1, 63, pz1 + 1, brassFn, 'brass');
    fillBox(g, px0 + 2, 32, pz0 - 1, px1 - 2, 54, pz0 - 1, turqGlaze, 'glaze');
    fillBox(g, px0 + 2, 32, pz1 + 1, px1 - 2, 54, pz1 + 1, turqGlaze, 'glaze');
    fillBox(g, px0 - 1, 32, pz0 + 2, px0 - 1, 54, pz1 - 2, turqGlaze, 'glaze');
    fillBox(g, px1 + 1, 32, pz0 + 2, px1 + 1, 54, pz1 - 2, turqGlaze, 'glaze');
  }

  // Span upper arch spandrel walls & carve crisp pointed ogee arches (`1.70m` clear!)
  // Front (+Z) & Rear (-Z) arches spanning x = 49..87 -> clear 39 vox = 1.95m! (core 34 vox = 1.70m!)
  for (const [z0, z1] of [[pvZ0, pvZ0 + 14], [pvZ1 - 14, pvZ1]]) {
    fillBox(g, pvX0 + 16, 48, z0, pvX1 - 16, 72, z1, sandstoneXY, 'ashlar');
    // Subtle recessed cream-plaster inner iwan tympanum border
    fillBox(g, pvX0 + 18, 49, z0 + 1, pvX1 - 18, 61, z1 - 1, limePlaster, 'plaster');
    // Geometric turquoise spandrel tile frieze above arch apex
    fillBox(g, pvX0 + 16, 62, z0 - 1, pvX1 - 16, 70, z0 - 1, turqGlaze, 'glaze');
    fillBox(g, pvX0 + 16, 62, z1 + 1, pvX1 - 16, 70, z1 + 1, turqGlaze, 'glaze');
    // Carve sweeping pointed horseshoe/ogee arch cleanly!
    for (let y = 24; y <= 63; y += 1) {
      for (let x = cx - 19; x <= cx + 19; x += 1) {
        const ax = Math.abs(x - cx);
        const inside = y <= 46 ? ax <= 19 : (ax <= Math.round(19 * Math.pow(1 - (y - 46) / 18, 0.65)));
        if (inside) g.clearBox(x, y, z0 - 2, x, y, z1 + 2);
      }
    }
    // Carved timber mashrabiya lattice transom band along very top corner spandrel
    fillBox(g, cx - 22, 68, z0 - 1, cx + 22, 70, z1 + 1, cedarFn, 'timber');
    // Woven saffron & cobalt desert banner valances flanking archway shoulders (front & rear!)
    fillBox(g, pvX0 + 14, 52, z1 + 1, pvX0 + 19, 61, z1 + 2, saffronCloth, 'fabric');
    fillBox(g, pvX1 - 19, 52, z1 + 1, pvX1 - 14, 61, z1 + 2, saffronCloth, 'fabric');
    fillBox(g, pvX0 + 14, 52, z0 - 2, pvX0 + 19, 61, z0 - 1, saffronCloth, 'fabric');
    fillBox(g, pvX1 - 19, 52, z0 - 2, pvX1 - 14, 61, z0 - 1, saffronCloth, 'fabric');
  }
  // West (-X) & East (+X) arches spanning z = 37..75 -> clear 39 vox = 1.95m!
  for (const [x0, x1] of [[pvX0, pvX0 + 16], [pvX1 - 16, pvX1]]) {
    fillBox(g, x0, 48, pvZ0 + 14, x1, 72, pvZ1 - 14, sandstoneZY, 'ashlar');
    fillBox(g, x0 + 1, 49, pvZ0 + 16, x1 - 1, 61, pvZ1 - 16, limePlaster, 'plaster');
    fillBox(g, x0 - 1, 62, pvZ0 + 14, x0 - 1, 70, pvZ1 - 14, turqGlaze, 'glaze');
    fillBox(g, x1 + 1, 62, pvZ0 + 14, x1 + 1, 70, pvZ1 - 14, turqGlaze, 'glaze');
    for (let y = 24; y <= 63; y += 1) {
      for (let z = cz - 19; z <= cz + 19; z += 1) {
        const az = Math.abs(z - cz);
        const inside = y <= 46 ? az <= 19 : (az <= Math.round(19 * Math.pow(1 - (y - 46) / 18, 0.65)));
        if (inside) g.clearBox(x0 - 2, y, z, x1 + 2, y, z);
      }
    }
  }

  // Stepped sandstone muqarnas/dentil roof cornice & desert merlon parapet (y = 70..78)
  fillBox(g, pvX0 - 3, 70, pvZ0 - 3, pvX1 + 3, 73, pvZ1 + 3, sandstoneXZ, 'ashlar');
  fillBox(g, pvX0 - 2, 73, pvZ0 - 2, pvX1 + 2, 75, pvZ1 + 2, turqGlaze, 'glaze');
  // Open central oculus shaft above stepwell so zenith sunlight reaches recessed dry tiles!
  g.clearBox(swX0 + 4, 70, swZ0 + 4, swX1 - 4, 76, swZ1 - 4);
  // Stepped desert merlon crenellations along all 4 parapet edges
  for (let mx = pvX0 - 1; mx <= pvX1 - 2; mx += 7) {
    fillBox(g, mx, 75, pvZ0 - 2, mx + 3, 78, pvZ0, sandstoneXY, 'ashlar');
    fillBox(g, mx, 75, pvZ1, mx + 3, 78, pvZ1 + 2, sandstoneXY, 'ashlar');
  }
  for (let mz = pvZ0 + 4; mz <= pvZ1 - 4; mz += 7) {
    fillBox(g, pvX0 - 2, 75, mz, pvX0, 78, mz + 3, sandstoneZY, 'ashlar');
    fillBox(g, pvX1, 75, mz, pvX1 + 2, 78, mz + 3, sandstoneZY, 'ashlar');
  }

  // Four charming corner chhatri mini-domed finials
  for (const [chx, chz] of [[pvX0 + 6, pvZ0 + 6], [pvX1 - 6, pvZ0 + 6], [pvX0 + 6, pvZ1 - 6], [pvX1 - 6, pvZ1 - 6]]) {
    drawCornerChhatri(g, chx, chz, 74, sandstoneXY, turqGlaze, brassFn);
  }

  // ---------------------------------------------------------------------------
  // 4. Stepped Octagonal Drum & Ribbed Turquoise-Tiled Oasis Dome (y = 74..115)
  // ---------------------------------------------------------------------------
  fillCylinder(g, cx, cz, 74, 83, 25.0, sandstoneXY, 'ashlar');
  fillCylinder(g, cx, cz, 78, 80, 25.6, turqGlaze, 'glaze');
  // Recessed glowing clerestory slit vents around drum perimeter
  for (let a = 0; a < 360; a += 45) {
    const rad = (a * Math.PI) / 180;
    const vx = Math.round(cx + Math.cos(rad) * 24.5);
    const vz = Math.round(cz + Math.sin(rad) * 24.5);
    fillBox(g, vx - 1, 77, vz - 1, vx + 1, 81, vz + 1, warmGlow, 'emissive_rune');
  }
  // Hollow dome interior opening straight down to central stepwell skylight
  for (let y = 74; y <= 82; y += 1) {
    for (let dz = -20; dz <= 20; dz += 1) {
      for (let dx = -20; dx <= 20; dx += 1) {
        if (dx * dx + dz * dz <= 360) g.clear(cx + dx, y, cz + dz);
      }
    }
  }
  // Sweeping pointed bulbous ribbed turquoise ceramic dome (`y = 83..108`)
  for (let y = 83; y <= 108; y += 1) {
    const t = (y - 83) / 25;
    const bulge = Math.sin(Math.min(1, t * 1.15) * Math.PI * 0.52);
    const r = Math.max(1.8, 22.8 * (1 - Math.pow(t, 1.35)) + bulge * 3.8 * (1 - t));
    fillCylinder(g, cx, cz, y, y, r, domeGlaze, 'glaze', Math.max(0, r - 3.6));
  }
  // Golden-brass lotus base & finial spire reaching exact y = 115 (5.80m!)
  fillCylinder(g, cx, cz, 107, 109, 4.4, brassFn, 'brass');
  fillCylinder(g, cx, cz, 110, 112, 2.8, brassFn, 'brass');
  fillBox(g, cx - 1, 112, cz - 1, cx + 1, 115, cz + 1, brassFn, 'brass');

  // ---------------------------------------------------------------------------
  // 5. Glowing Warm Bronze Lanterns (`emissive_rune`) Inside Arches & Terrace Stairs
  // ---------------------------------------------------------------------------
  // Anchor chains solidly into arch crown soffit (`y = 64..67`)
  drawHangingLantern(g, cx - 1, 66, pvZ1 - 7, 6, brassFn, 'brass', ironFn, warmGlow);
  drawHangingLantern(g, cx - 1, 66, pvZ0 + 7, 6, brassFn, 'brass', ironFn, warmGlow);
  drawHangingLantern(g, pvX0 + 7, 66, cz - 1, 6, brassFn, 'brass', ironFn, warmGlow);
  drawHangingLantern(g, pvX1 - 7, 66, cz - 1, 6, brassFn, 'brass', ironFn, warmGlow);

  // Corner stair pillar lamps illuminating desert approach steps
  drawPillarLamp(g, cx - 21, 24, pvZ1 + 5, sandstoneXY, brassFn, warmGlow, ironFn);
  drawPillarLamp(g, cx + 21, 24, pvZ1 + 5, sandstoneXY, brassFn, warmGlow, ironFn);
  drawPillarLamp(g, cx - 21, 24, pvZ0 - 5, sandstoneXY, brassFn, warmGlow, ironFn);
  drawPillarLamp(g, cx + 21, 24, pvZ0 - 5, sandstoneXY, brassFn, warmGlow, ironFn);

  return g;
}

export function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_terrace_rim`,
      minX: -2.75,
      maxX: 2.75,
      minZ: -2.15,
      maxZ: 2.15,
      topY: 1.2,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_stepwell_dry_basin`,
      minX: -1.3,
      maxX: 1.3,
      minZ: -1.2,
      maxZ: 1.2,
      topY: 0.15,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'glaze',
    }),
    Object.freeze({
      id: `span_${entryId}_west_stepwell_stairs`,
      minX: -1.3,
      maxX: -0.85,
      minZ: -1.1,
      maxZ: 0.9,
      topY: 0.95,
      bottomY: 0.15,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_east_stepwell_stairs`,
      minX: 0.85,
      maxX: 1.3,
      minZ: -1.1,
      maxZ: 0.9,
      topY: 0.95,
      bottomY: 0.15,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
  ]);
}

export const SURFACE_SPANS = buildSurfaceSpans();

export function buildVisual(ctx = {}) {
  const g = buildGrid();
  return finishInfraHandle(entryId, g, ctx, {
    biomeId: BIOME_ID,
    canonicalSubBiomeId: CANONICAL_SUB_BIOME_ID,
    atlasBeltId: ATLAS_BELT_ID,
    polityId: POLITY_ID,
    surfaceSpans: SURFACE_SPANS,
    fluidContainers,
    aoStrength: 1.0,
    heightGroundShade: 0.1,
  });
}

export function build(idOrCtx = entryId, ctx = {}) {
  if (idOrCtx !== null && typeof idOrCtx === 'object' && !Array.isArray(idOrCtx)) {
    return buildVisual(idOrCtx);
  }
  return buildVisual(ctx);
}

export const entry = Object.freeze({
  id: entryId,
  name: '大漠坎儿井阶梯井凉亭',
  nameEn: 'Desert Qanat Stepwell Oasis Pavilion',
  biomeId: BIOME_ID,
  canonicalSubBiomeId: CANONICAL_SUB_BIOME_ID,
  atlasBeltId: ATLAS_BELT_ID,
  polityId: POLITY_ID,
  voxelSizeMeters: VOXEL_SIZE_METERS,
  materialKeys: MATERIAL_KEYS,
  surfaceSpans: SURFACE_SPANS,
  fluidContainers,
  forbidStaticWater: true,
  buildVisual,
  build,
});

export default entry;
