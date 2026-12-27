/**
 * @file src/content/packs/buildings_rural/roadside_waystations_and_shelters/wst_sunspire_caravan_shaded_wellhouse.js
 * Sunspire Caravan Shaded Wellhouse (`amber_canyon_badlands`, `sunspire_sultanate`).
 *
 * Sculpted at VS = 0.05m (6.40m W x 5.20m H x 5.60m D -> 128 x 104 x 112 occupied vox):
 * - Stepped ochre-sandstone desert terrace flanked by wind-swept amber sand drifts & oasis planters
 * - Four wide pointed sandstone ogee/horseshoe arches (`2.00m` clear!) with turquoise mosaic inlays
 * - Dramatic crimson-and-ivory striped scalloped fabric shade canopies over central pergola & side wings
 * - Recessed DRY turquoise-tiled oasis drinking cistern (`dryShell: true, initialMass: 0`) + draw-beam
 * - Cushioned traveler benches inside shaded colonnade bays & clustered terracotta water amphorae
 * - Pierced hanging brass oasis lantern (`emissive_rune`), niche lamps & brass lotus-crescent spire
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
  drawAmphora,
  drawBeam6,
  drawBench,
  drawHangingLantern,
  fillBox,
  fillCylinder,
  fillEllipsoid,
  finishWaystationHandle,
  hash2,
  hash3,
  pinFootprintBounds,
} from './waystation_helpers.js';

export const entryId = 'wst_sunspire_caravan_shaded_wellhouse';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'amber_canyon_badlands';
export const CANONICAL_SUB_BIOME_ID = 'amber_canyon_badlands';
export const ATLAS_BELT_ID = 'red_mesa';
export const POLITY_ID = 'sunspire_sultanate';
export const DOOR_CLEAR_WIDTH_M = 1.9; // 38 vox unobstructed pointed oasis arch!

export const MATERIAL_KEYS = Object.freeze([
  'sand',
  'stone',
  'ashlar',
  'plaster',
  'glaze',
  'tile',
  'fabric',
  'timber',
  'brass',
  'iron',
  'foliage',
  'emissive_rune',
]);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'cistern_sunspire_oasis_drinking',
    kind: 'open_basin',
    fluidType: 'water',
    centerMeters: Object.freeze({ x: 0.0, y: 0.35, z: 0.0 }),
    rimY: 0.7,
    capacityLiters: 1120,
    closedShell: true,
    dryShell: true,
    forbidStaticWater: true,
    initialMass: 0,
  }),
  Object.freeze({
    id: 'basin_sunspire_amphora_drip_bowl',
    kind: 'open_basin',
    fluidType: 'water',
    centerMeters: Object.freeze({ x: 1.95, y: 0.65, z: -1.1 }),
    rimY: 0.8,
    capacityLiters: 45,
    closedShell: true,
    dryShell: true,
    forbidStaticWater: true,
    initialMass: 0,
  }),
]);

function drawOasisPalmPlanter(g, px, baseY, pz, stoneFn, foliageFn) {
  fillBox(g, px - 5, baseY, pz - 5, px + 5, baseY + 6, pz + 5, stoneFn, 'stone');
  fillBox(g, px - 6, baseY + 6, pz - 6, px + 6, baseY + 7, pz + 6, stoneFn, 'ashlar');
  // Central rosette agave/dwarf oasis palm fronds
  for (let i = 0; i < 6; i += 1) {
    const ang = (i * Math.PI * 2) / 6;
    const tx = Math.round(px + Math.cos(ang) * 6.5);
    const tz = Math.round(pz + Math.sin(ang) * 6.5);
    drawBeam6(g, px, baseY + 8, pz, tx, baseY + 13, tz, foliageFn, 'foliage', 1, 1, 1);
  }
  fillEllipsoid(g, px, baseY + 11, pz, 4.0, 4.2, 4.0, foliageFn, 'foliage');
}

function drawStripedAwningWing(g, x0, x1, z0, z1, yWall, yOuter, dirX, stripeFn, timberFn, brassFn) {
  const span = Math.abs(x1 - x0);
  // Lush draped catenary crimson-and-ivory striped shade canopy (2 vox thick in Y for rich edges!)
  for (let x = Math.min(x0, x1); x <= Math.max(x0, x1); x += 1) {
    const t = dirX > 0 ? (x - x0) / Math.max(1, span) : (x1 - x) / Math.max(1, span);
    const sag = Math.sin(t * Math.PI) * 3.0;
    const cy = Math.round(yWall + (yOuter - yWall) * t - sag);
    fillBox(g, x, cy, z0, x, cy + 2, z1, stripeFn, 'fabric');
  }
  // Scalloped decorative hanging valance hem along outer edge (thickened 2 vox in X!)
  const hemX = dirX > 0 ? x1 : x0;
  const hemIn = dirX > 0 ? hemX - 1 : hemX + 1;
  for (let z = z0; z <= z1; z += 1) {
    const drop = 4 + ((Math.round(z / 2) % 2) * 2);
    fillBox(g, Math.min(hemX, hemIn), yOuter - drop, z, Math.max(hemX, hemIn), yOuter + 1, z, stripeFn, 'fabric');
  }
  // Outer fascia tie-bar supporting scalloped canopy edge
  drawBeam6(g, hemX, yOuter - 1, z0, hemX, yOuter - 1, z1, timberFn, 'timber', 0, 1, 0);
  // Front & rear awning corner brass-capped cedar support posts grounded on terrace!
  for (const pz of [z0 + 2, z1 - 3]) {
    fillBox(g, hemX - 1, 11, pz, hemX + 1, yOuter + 1, pz + 2, timberFn, 'timber');
    fillBox(g, hemX - 2, 11, pz - 1, hemX + 2, 14, pz + 3, brassFn, 'brass');
    fillBox(g, hemX - 1, yOuter + 1, pz, hemX + 1, yOuter + 3, pz + 2, brassFn, 'brass');
    // Overhead cedar rafter tie-bars running back to stone piers
    drawBeam6(g, x0, yWall - 1, pz, x1, yOuter - 1, pz, timberFn, 'timber', 0, 1, 1);
  }
}

function buildGrid() {
  // Occupied target bounds: X = 4..131 (128 = 6.40m), Y = 0..103 (104 = 5.20m), Z = 4..115 (112 = 5.60m)
  const g = new VoxelCraftGrid(136, 112, 120, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  const xMin = 4;
  const xMax = 131;
  const zMin = 4;
  const zMax = 115;
  const cx = 68;
  const cz = 60;

  // Cause-driven Sunspire sandstone, turquoise ceramic mosaic, crimson-ivory silk & amber sand painters
  const sandstoneXY = (x, y, z) => shadeColorHex(dressedBlockColor(x, y, z, {
    baseHex: 0xdeae72,
    plane: 'xy',
    courseH: 6,
    blockW: 10,
    mortarHex: 0x9c6e3d,
    variation: 0.08,
    seed: 2309,
  }), y <= 14 ? 0.91 : 1.0);
  const sandstoneZY = (x, y, z) => shadeColorHex(dressedBlockColor(x, y, z, {
    baseHex: 0xd5a467,
    plane: 'zy',
    courseH: 6,
    blockW: 10,
    mortarHex: 0x946636,
    variation: 0.08,
    seed: 2311,
  }), y <= 14 ? 0.91 : 1.0);
  const sandstoneXZ = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0xe2b67c,
    plane: 'xz',
    blockW: 8,
    blockD: 8,
    mortarHex: 0xa17647,
    variation: 0.07,
    seed: 2333,
  });
  const plinthStone = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0xb1764c,
    plane: 'xy',
    courseH: 5,
    blockW: 9,
    mortarHex: 0x74492b,
    variation: 0.09,
    seed: 2339,
  });
  const desertSand = (x, y, z) => lerpColorHex(0xe0b97b, 0xc79856, hash2(x >> 1, z >> 1, 2341));
  const limePlaster = paint('plaster', 0xf0e3c7, { plane: 'xy', variance: 0.04 });
  const terracottaFn = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0xc2613a,
    plane: 'xy',
    courseH: 4,
    blockW: 6,
    mortarHex: 0x863e22,
    variation: 0.09,
    seed: 2347,
  });
  const turqGlaze = (x, y, z) => {
    const p = Math.abs(((x + z) % 8) - 4) + Math.abs((y % 8) - 4);
    if (p <= 1) return 0x135362;
    if (p === 2) return 0x1d8d9b;
    if (p === 3) return 0x43c1c4;
    return lerpColorHex(0x1b7988, 0x2ea7b2, hash3(x >> 1, y >> 1, z >> 1, 2351));
  };
  const crimsonIvoryCanopy = (x, y, z) => {
    // Bold woven crimson-and-ivory awning stripes along Z with gold pin-stripe edge
    const band = Math.abs(Math.floor(z / 5)) % 2;
    const edge = Math.abs(z % 5);
    if (band === 0) return edge === 0 ? 0xd9ad4d : 0x9e2528;
    return edge === 0 ? 0xd9ad4d : 0xebdec2;
  };
  const crimsonIvoryValanceX = (x, y, z) => {
    // Orthogonal front/rear valance stripes running along X so arches show crisp crimson-and-ivory!
    const band = Math.abs(Math.floor(x / 4)) % 2;
    const edge = Math.abs(x % 4);
    if (band === 0) return edge === 0 ? 0xd9ad4d : 0x9e2528;
    return edge === 0 ? 0xd9ad4d : 0xebdec2;
  };
  const domeRibFn = (x, y, z) => {
    const ang = Math.atan2(z - 59.5, x - 67.5);
    const rib = Math.abs(Math.sin(ang * 6));
    if (rib < 0.16) return 0xebdec2; // ivory vertical meridian ribs
    return lerpColorHex(0x9e2528, 0xc2492f, Math.sin(y * 0.2 + ang * 3) * 0.5 + 0.5);
  };
  const cushionCloth = (x, y, z) => (((x + z) % 6) < 2 ? 0xdba83d : 0x9e2428);
  const cedarFn = paint('timber', 0x6f4324, { plane: 'xy', plankW: 3, plankLen: 14, variance: 0.07 });
  const brassFn = (x, y, z) => lerpColorHex(0xc4942e, 0xf4d36e, Math.sin(x * 0.3 + y * 0.32 + z * 0.3) * 0.5 + 0.5);
  const ironFn = paint('metal', 0x2e3136, { variance: 0.05 });
  const oasisPalm = (x, y, z) => {
    const h = hash3(x >> 1, y >> 1, z >> 1, 2357);
    return h > 0.62 ? 0x5c8b3c : h > 0.3 ? 0x3f6b29 : 0x2b4b1e;
  };
  const warmGlow = (x, y, z) => {
    const p = Math.sin(x * 0.36 + y * 0.38 + z * 0.34) * 0.5 + 0.5;
    return p > 0.6 ? 0xfff3c4 : p > 0.28 ? 0xffbf4d : 0xe37d1e;
  };

  // ---------------------------------------------------------------------------
  // 1. Desert Sand Apron & Stepped Golden Sandstone Terrace (y = 0..11)
  // ---------------------------------------------------------------------------
  fillBox(g, xMin, 0, zMin, xMax, 1, zMax, desertSand, 'sand');
  pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, desertSand, 'sand');

  const tx0 = 14;
  const tx1 = 121;
  const tz0 = 16;
  const tz1 = 103;
  fillBox(g, tx0 - 2, 0, tz0 - 2, tx1 + 2, 4, tz1 + 2, plinthStone, 'stone');
  fillBox(g, tx0, 5, tz0, tx1, 10, tz1, sandstoneXY, 'ashlar');
  fillBox(g, tx0 - 1, 10, tz0 - 1, tx1 + 1, 11, tz1 + 1, sandstoneXZ, 'ashlar');
  // Turquoise dado ribbon band wrapping terrace step
  fillBox(g, tx0, 7, tz0 - 1, tx1, 8, tz0 - 1, turqGlaze, 'glaze');
  fillBox(g, tx0, 7, tz1 + 1, tx1, 8, tz1 + 1, turqGlaze, 'glaze');
  fillBox(g, tx0 - 1, 7, tz0, tx0 - 1, 8, tz1, turqGlaze, 'glaze');
  fillBox(g, tx1 + 1, 7, tz0, tx1 + 1, 8, tz1, turqGlaze, 'glaze');

  // Wide front (+Z) & rear (-Z) sandstone approach steps
  for (let i = 0; i < 3; i += 1) {
    const sy = 3 + i * 3;
    fillBox(g, cx - 22, 1, 113 - i * 4, cx + 22, sy, 105 - i * 4, sandstoneXZ, 'ashlar');
    fillBox(g, cx - 22, 1, 6 + i * 4, cx + 22, sy, 14 + i * 4, sandstoneXZ, 'ashlar');
  }
  // Soft corner wind-blown sand drifts
  for (const [sx, sz] of [[12, 14], [123, 14], [12, 105], [123, 105]]) {
    fillEllipsoid(g, sx, 2, sz, 7.0, 3.2, 6.0, desertSand, 'sand');
  }
  // Twin corner oasis planters flanking front entrance
  drawOasisPalmPlanter(g, 26, 11, 95, plinthStone, oasisPalm);
  drawOasisPalmPlanter(g, 109, 11, 95, plinthStone, oasisPalm);

  // ---------------------------------------------------------------------------
  // 2. Recessed DRY Turquoise-Tiled Oasis Drinking Cistern (y = 2..14, ZERO fluid!)
  // ---------------------------------------------------------------------------
  const cwX0 = 50;
  const cwX1 = 85;
  const cwZ0 = 42;
  const cwZ1 = 77;
  g.clearBox(cwX0, 3, cwZ0, cwX1, 13, cwZ1);
  // Watertight DRY geometric glazed mosaic floor at y = 2
  fillBox(g, cwX0, 2, cwZ0, cwX1, 2, cwZ1, (x, y, z) => (
    ((Math.abs(x - cx) + Math.abs(z - cz)) % 6 < 3) ? turqGlaze(x, y, z) : sandstoneXZ(x, y, z)
  ), 'glaze');
  fillCylinder(g, cx - 0.5, cz - 0.5, 2, 2, 4.5, brassFn, 'brass');
  // Glazed turquoise inner wall lining
  for (let y = 3; y <= 11; y += 1) {
    fillBox(g, cwX0, y, cwZ0, cwX0, y, cwZ1, turqGlaze, 'glaze');
    fillBox(g, cwX1, y, cwZ0, cwX1, y, cwZ1, turqGlaze, 'glaze');
    fillBox(g, cwX0, y, cwZ0, cwX1, y, cwZ0, turqGlaze, 'glaze');
    fillBox(g, cwX0, y, cwZ1, cwX1, y, cwZ1, turqGlaze, 'glaze');
  }
  // Stepped terracotta brick coping rim rising to y = 14 around dry cistern edge
  fillBox(g, cwX0 - 2, 11, cwZ0 - 2, cwX1 + 2, 14, cwZ0, terracottaFn, 'tile');
  fillBox(g, cwX0 - 2, 11, cwZ1, cwX1 + 2, 14, cwZ1 + 2, terracottaFn, 'tile');
  fillBox(g, cwX0 - 2, 11, cwZ0 - 2, cwX0, 14, cwZ1 + 2, terracottaFn, 'tile');
  fillBox(g, cwX1, 11, cwZ0 - 2, cwX1 + 2, 14, cwZ1 + 2, terracottaFn, 'tile');
  // Cedar windlass draw-beam set slightly along NORTH cistern lip so front sightline stays open!
  fillBox(g, cwX0 + 2, 14, cwZ0 - 2, cwX0 + 5, 36, cwZ0 + 1, cedarFn, 'timber');
  fillBox(g, cwX1 - 5, 14, cwZ0 - 2, cwX1 - 2, 36, cwZ0 + 1, cedarFn, 'timber');
  drawBeam6(g, cwX0 + 1, 35, cwZ0 - 1, cwX1 - 1, 35, cwZ0 - 1, cedarFn, 'timber', 0, 2, 1);
  // Iron windlass spool bar + dry brass pulley hook hanging into cistern mouth
  drawBeam6(g, cwX0 + 5, 25, cwZ0, cwX1 - 5, 25, cwZ0, ironFn, 'iron', 0, 1, 1);
  drawBeam6(g, cx - 1, 35, cwZ0, cx - 1, 20, cwZ0, ironFn, 'iron', 1, 0, 1);
  fillBox(g, cx - 2, 19, cwZ0 - 1, cx + 1, 21, cwZ0 + 2, brassFn, 'brass');

  // ---------------------------------------------------------------------------
  // 3. Four-Sided Arched Sandstone Wellhouse Gazebo (y = 11..66, 2.00m clear arches!)
  // ---------------------------------------------------------------------------
  const px0 = 32;
  const px1 = 103;
  const pz0 = 24;
  const pz1 = 95;
  // Four solid corner sandstone piers inlaid with turquoise ceramic mosaic dadoes
  for (const [bx0, bx1, bz0, bz1] of [
    [px0, px0 + 14, pz0, pz0 + 14],
    [px1 - 14, px1, pz0, pz0 + 14],
    [px0, px0 + 14, pz1 - 14, pz1],
    [px1 - 14, px1, pz1 - 14, pz1],
  ]) {
    fillBox(g, bx0, 11, bz0, bx1, 61, bz1, sandstoneXY, 'ashlar');
    fillBox(g, bx0 - 1, 11, bz0 - 1, bx1 + 1, 15, bz1 + 1, brassFn, 'brass');
    fillBox(g, bx0 - 1, 51, bz0 - 1, bx1 + 1, 53, bz1 + 1, brassFn, 'brass');
    fillBox(g, bx0 + 2, 22, bz0 - 1, bx1 - 2, 46, bz0 - 1, turqGlaze, 'glaze');
    fillBox(g, bx0 + 2, 22, bz1 + 1, bx1 - 2, 46, bz1 + 1, turqGlaze, 'glaze');
    fillBox(g, bx0 - 1, 22, bz0 + 2, bx0 - 1, 46, bz1 - 2, turqGlaze, 'glaze');
    fillBox(g, bx1 + 1, 22, bz0 + 2, bx1 + 1, 46, bz1 - 2, turqGlaze, 'glaze');
  }

  // Front (+Z) & Rear (-Z) pointed ogee arches (`x = 47..88` -> 42 vox = 2.10m clear!)
  for (const [z0, z1] of [[pz0, pz0 + 14], [pz1 - 14, pz1]]) {
    fillBox(g, px0 + 14, 38, z0, px1 - 14, 61, z1, sandstoneXY, 'ashlar');
    fillBox(g, px0 + 16, 40, z0 + 1, px1 - 16, 54, z1 - 1, limePlaster, 'plaster');
    fillBox(g, px0 + 14, 53, z0 - 1, px1 - 14, 59, z0 - 1, turqGlaze, 'glaze');
    fillBox(g, px0 + 14, 53, z1 + 1, px1 - 14, 59, z1 + 1, turqGlaze, 'glaze');
    for (let y = 12; y <= 52; y += 1) {
      for (let x = 48; x <= 87; x += 1) {
        const ax = Math.abs(x - 67.5);
        const inside = y <= 36 ? ax <= 20 : ax <= Math.round(20 * Math.pow(1 - (y - 36) / 16, 0.65));
        if (inside) g.clearBox(x, y, z0 - 2, x, y, z1 + 2);
      }
    }
    fillBox(g, cx - 22, 57, z0 - 1, cx + 22, 59, z1 + 1, cedarFn, 'timber');
  }
  // West (-X) & East (+X) pointed arches (`z = 39..80` -> 42 vox = 2.10m clear!)
  for (const [x0, x1] of [[px0, px0 + 14], [px1 - 14, px1]]) {
    fillBox(g, x0, 38, pz0 + 14, x1, 61, pz1 - 14, sandstoneZY, 'ashlar');
    fillBox(g, x0 + 1, 40, pz0 + 16, x1 - 1, 54, pz1 - 16, limePlaster, 'plaster');
    fillBox(g, x0 - 1, 53, pz0 + 14, x0 - 1, 59, pz1 - 14, turqGlaze, 'glaze');
    fillBox(g, x1 + 1, 53, pz0 + 14, x1 + 1, 59, pz1 - 14, turqGlaze, 'glaze');
    for (let y = 12; y <= 52; y += 1) {
      for (let z = 40; z <= 79; z += 1) {
        const az = Math.abs(z - 59.5);
        const inside = y <= 36 ? az <= 20 : az <= Math.round(20 * Math.pow(1 - (y - 36) / 16, 0.65));
        if (inside) g.clearBox(x0 - 2, y, z, x1 + 2, y, z);
      }
    }
  }

  // Stepped cornice parapet, turquoise tile frieze & desert merlons
  fillBox(g, px0 - 3, 60, pz0 - 3, px1 + 3, 63, pz1 + 3, sandstoneXZ, 'ashlar');
  fillBox(g, px0 - 2, 63, pz0 - 2, px1 + 2, 65, pz1 + 2, turqGlaze, 'glaze');
  // Open central skywell oculus
  g.clearBox(46, 60, 38, 89, 66, 81);
  // Crisp desert merlon crenellations around perimeter
  for (let mx = px0 - 1; mx <= px1 - 2; mx += 7) {
    fillBox(g, mx, 65, pz0 - 2, mx + 3, 68, pz0, sandstoneXY, 'ashlar');
    fillBox(g, mx, 65, pz1, mx + 3, 68, pz1 + 2, sandstoneXY, 'ashlar');
  }

  // ---------------------------------------------------------------------------
  // 4. Crimson-and-Ivory Striped Shade Canopies & Central Ventilated Dome (y = 65..103)
  // ---------------------------------------------------------------------------
  // Overhead central draped striped shade sails spanning pergola ribs
  for (let x = 44; x <= 91; x += 1) {
    for (let z = 36; z <= 83; z += 1) {
      const dist = Math.hypot((x - 67.5) / 24, (z - 59.5) / 24);
      if (dist <= 0.72) continue; // open ring around central ventilated lantern dome!
      const sag = Math.sin(((x - 44) / 47) * Math.PI) * 2.5;
      const sy = Math.round(67 - sag);
      fillBox(g, x, sy, z, x, sy + 1, z, crimsonIvoryCanopy, 'fabric');
    }
  }
  // Scalloped crimson-and-ivory awning valance banners framing front & rear cornice arches
  for (let x = px0 + 10; x <= px1 - 10; x += 1) {
    const drop = 4 + ((Math.round(x / 3) % 2) * 2);
    fillBox(g, x, 60 - drop, pz1 + 3, x, 60, pz1 + 4, crimsonIvoryValanceX, 'fabric');
    fillBox(g, x, 60 - drop, pz0 - 4, x, 60, pz0 - 3, crimsonIvoryValanceX, 'fabric');
  }
  // Projecting West (-X) & East (+X) caravan shade canopies supported on cedar posts!
  drawStripedAwningWing(g, 14, px0, 32, 87, 50, 42, -1, crimsonIvoryCanopy, cedarFn, brassFn);
  drawStripedAwningWing(g, px1, 121, 32, 87, 50, 42, 1, crimsonIvoryCanopy, cedarFn, brassFn);

  // Low central sandstone drum + terracotta rib ring + crimson/ivory striped dome cap
  fillCylinder(g, 67.5, 59.5, 62, 69, 20.5, sandstoneXY, 'ashlar', 16.0);
  fillCylinder(g, 67.5, 59.5, 66, 67, 21.0, turqGlaze, 'glaze', 17.5);
  // Warm clerestory slits around dome collar
  for (let a = 0; a < 360; a += 45) {
    const rad = (a * Math.PI) / 180;
    const vx = Math.round(67.5 + Math.cos(rad) * 19.5);
    const vz = Math.round(59.5 + Math.sin(rad) * 19.5);
    fillBox(g, vx - 1, 64, vz - 1, vx + 1, 67, vz + 1, warmGlow, 'emissive_rune');
  }
  // Solid cross-truss ribs carrying hanging central brass oasis lantern
  drawBeam6(g, 49, 64, cz - 1, 86, 64, cz - 1, cedarFn, 'timber', 0, 2, 1);
  drawBeam6(g, cx - 1, 64, 41, cx - 1, 64, 78, cedarFn, 'timber', 1, 2, 0);

  // Graceful meridian-ribbed crimson-and-ivory oasis dome (`y = 70..92`)
  for (let y = 70; y <= 92; y += 1) {
    const t = (y - 70) / 22;
    const r = Math.max(2.0, 20.2 * Math.sqrt(Math.max(0, 1 - t * t * 0.94)));
    const isBand = (y === 73 || y === 89);
    fillCylinder(g, 67.5, 59.5, y, y, r, isBand ? turqGlaze : domeRibFn, isBand ? 'glaze' : 'tile', Math.max(0, r - 3.6));
  }
  // Gilded brass lotus collar & crescent-moon finial crowning exact y = 102..103 (5.20m!)
  fillCylinder(g, 67.5, 59.5, 91, 94, 4.6, brassFn, 'brass');
  fillCylinder(g, 67.5, 59.5, 95, 97, 2.8, brassFn, 'brass');
  fillBox(g, cx - 1, 97, cz - 1, cx, 103, cz, brassFn, 'brass');
  // Bold golden crescent ring silhouette flanking peak (2-vox thick!)
  drawBeam6(g, cx - 4, 99, cz - 1, cx - 4, 102, cz, brassFn, 'brass', 1, 0, 1);
  drawBeam6(g, cx - 4, 102, cz - 1, cx + 3, 102, cz, brassFn, 'brass', 0, 1, 1);
  drawBeam6(g, cx + 3, 99, cz - 1, cx + 3, 102, cz, brassFn, 'brass', 1, 0, 1);

  // ---------------------------------------------------------------------------
  // 5. Shaded Traveler Benches, Cushions, Stacked Terracotta Amphorae & Lanterns
  // ---------------------------------------------------------------------------
  // Shaded west caravan lounge bench with plush crimson-and-gold cushions
  drawBench(g, 20, 11, 42, 28, 76, cedarFn, ironFn, cushionCloth, 'e');
  // Shaded east caravan bench facing out toward oasis trade trail
  drawBench(g, 107, 11, 56, 115, 80, cedarFn, ironFn, cushionCloth, 'w');

  // Dry wooden amphora cradle + clustered terracotta water amphorae (`east bay`)
  fillBox(g, 105, 11, 34, 118, 15, 48, cedarFn, 'timber');
  drawAmphora(g, 109, 15, 38, 14, 3.6, terracottaFn, brassFn);
  drawAmphora(g, 114, 15, 44, 12, 3.2, terracottaFn, brassFn);
  drawAmphora(g, 104, 11, 49, 11, 3.0, terracottaFn, brassFn);
  // Extra pair resting beside north-west sandstone pier
  drawAmphora(g, 24, 11, 30, 13, 3.4, terracottaFn, brassFn);
  drawAmphora(g, 21, 11, 36, 10, 2.8, terracottaFn, brassFn);

  // Ornate central pierced hanging brass oasis lantern (`emissive_rune`)!
  drawHangingLantern(g, cx - 1, 63, cz - 1, 18, brassFn, 'brass', ironFn, warmGlow);
  // Corner archway glowing niche lamps welcoming dusk caravans
  drawHangingLantern(g, cx - 1, 56, pz1 - 7, 5, brassFn, 'brass', ironFn, warmGlow);
  drawHangingLantern(g, cx - 1, 56, pz0 + 7, 5, brassFn, 'brass', ironFn, warmGlow);
  // Grounded stair corner brass lamps flanking front +Z stairs
  fillBox(g, cx - 26, 11, 95, cx - 22, 24, 99, sandstoneXY, 'ashlar');
  fillBox(g, cx - 25, 25, 96, cx - 23, 29, 98, warmGlow, 'emissive_rune');
  fillBox(g, cx - 26, 30, 95, cx - 22, 31, 99, brassFn, 'brass');
  fillBox(g, cx + 22, 11, 95, cx + 26, 24, 99, sandstoneXY, 'ashlar');
  fillBox(g, cx + 23, 25, 96, cx + 25, 29, 98, warmGlow, 'emissive_rune');
  fillBox(g, cx + 22, 30, 95, cx + 26, 31, 99, brassFn, 'brass');

  return g;
}

export function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_terrace_deck`,
      minX: -2.7,
      maxX: 2.7,
      minZ: -2.2,
      maxZ: 2.2,
      topY: 0.6,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_dry_cistern_floor`,
      minX: -0.85,
      maxX: 0.85,
      minZ: -0.85,
      maxZ: 0.85,
      topY: 0.15,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'glaze',
    }),
    Object.freeze({
      id: `span_${entryId}_front_stairs`,
      minX: -1.1,
      maxX: 1.1,
      minZ: 2.2,
      maxZ: 2.7,
      topY: 0.45,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_rear_stairs`,
      minX: -1.1,
      maxX: 1.1,
      minZ: -2.7,
      maxZ: -2.2,
      topY: 0.45,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
  ]);
}

export const SURFACE_SPANS = buildSurfaceSpans();

export function buildVisual(ctx = {}) {
  const g = buildGrid();
  return finishWaystationHandle(entryId, g, ctx, {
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
  name: '日尖商队凉篷水井亭',
  nameEn: 'Sunspire Caravan Shaded Wellhouse',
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
