/**
 * @file src/content/packs/buildings_civic/regional_courtyard_fountains_and_wells/plz_morningstar_sunlion_tiered_fountain.js
 * Morningstar Sun-Lion Tiered Plaza Fountain (`wildflower_meadow`, `kingdom_morningstar`).
 *
 * Sculpted at VS = 0.05m (6.40m W x 4.60m H x 6.40m D -> 128 x 92 x 128 vox):
 * - Stepped octagonal cream-limestone plaza terrace with inlaid radial bronze compass ribs
 *   and four corner meadow wildflower beds (emerald foliage, royal-blue & golden blossoms)
 * - Four diagonal low carved stone seating curbs leaving wide unobstructed cardinal walks
 *   right up to the basin rim, anchored by wrought-iron & bronze bollard lanterns
 * - Deeply recessed DRY octagonal carved limestone basin (0.55m drop below coping rim) with
 *   radial cream-and-ochre flagstone floor, concentric bronze drain grate, and zero static water
 * - Fluted limestone & royal-blue glazed pedestal bearing 4 cardinal sculpted roaring bronze
 *   lion-head water spouts arching over the dry basin
 * - Upper scalloped dry chalice tier crowned by a heroic gilded-bronze roaring sun-lion
 *   statue braced on a Morningstar heraldic shield with radiant solar halo mane reaching 4.60m
 *
 * Strict hygiene: zero Three.js imports, canonical semantic materials only, dry shell only,
 * zero static fluids, zero spaced middots, zero Unicode emoji.
 */

import { VoxelCraftGrid, lerpColorHex, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { dressedBlockColor, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  VOXEL_SIZE_METERS,
  clearOctPrism,
  drawBeam6,
  drawLine6,
  fillBox,
  fillCylinder,
  fillEllipsoid,
  fillOctPrism,
  finishFountainHandle,
  hash2,
  hash3,
  makeToneNoise,
  octNorm,
  pinFootprintBounds,
  tintHeight,
} from './fountain_helpers.js';

export const entryId = 'plz_morningstar_sunlion_tiered_fountain';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'wildflower_meadow';
export const CANONICAL_SUB_BIOME_ID = 'dawncrest_alluvial_farmland';
export const ATLAS_BELT_ID = 'windward_meadows';
export const POLITY_ID = 'kingdom_morningstar';
export const forbidStaticWater = true;

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'plaster',
  'tile',
  'brass',
  'iron',
  'soil',
  'foliage',
  'glaze',
  'emissive_rune',
]);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'basin_morningstar_lower_dry',
    kind: 'open_basin',
    fluidType: 'water',
    allowedKinds: Object.freeze(['water']),
    centerMeters: Object.freeze({ x: 0.0, y: 0.85, z: 0.0 }),
    floorY: 0.6,
    rimY: 1.15,
    spillRimY: 1.15,
    capacityLiters: 1650,
    capacityL: 1650,
    closedShell: true,
    dryShell: true,
    forbidStaticWater: true,
    initialMass: 0,
    ports: Object.freeze([
      Object.freeze({
        id: 'basin_morningstar_lower_dry_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: 0.0, y: 1.15, z: 0.0 }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 1.48,
      }),
    ]),
  }),
  Object.freeze({
    id: 'basin_morningstar_upper_dry',
    kind: 'open_basin',
    fluidType: 'water',
    allowedKinds: Object.freeze(['water']),
    centerMeters: Object.freeze({ x: 0.0, y: 2.3, z: 0.0 }),
    floorY: 2.15,
    rimY: 2.45,
    spillRimY: 2.45,
    capacityLiters: 240,
    capacityL: 240,
    closedShell: true,
    dryShell: true,
    forbidStaticWater: true,
    initialMass: 0,
    ports: Object.freeze([
      Object.freeze({
        id: 'basin_morningstar_upper_dry_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: 0.0, y: 2.45, z: 0.0 }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.8,
      }),
    ]),
  }),
]);

function buildGrid() {
  const dimX = 136;
  const dimY = 96;
  const dimZ = 136;
  const cx = 68;
  const cz = 68;
  // Exact even-aligned outer footprint:
  // x: [4..131] = 128 vox (6.40m), y: [0..91] = 92 vox (4.60m), z: [4..131] = 128 vox (6.40m)
  const xMin = 4;
  const xMax = 131;
  const zMin = 4;
  const zMax = 131;

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  const creamAshlarXY = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0xe6dec8,
    plane: 'xy',
    courseH: 5,
    blockW: 10,
    mortarHex: 0xa39880,
    variation: 0.055,
    seed: 401,
  });
  const creamAshlarZY = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0xe0d7be,
    plane: 'zy',
    courseH: 5,
    blockW: 10,
    mortarHex: 0x9c9079,
    variation: 0.055,
    seed: 403,
  });
  const creamWallAuto = (x, y, z) => (
    Math.abs(x - cx) >= Math.abs(z - cz) ? creamAshlarZY(x, y, z) : creamAshlarXY(x, y, z)
  );
  const terracePavingXZ = (x, y, z) => {
    const dx = x - cx;
    const dz = z - cz;
    const r = Math.hypot(dx, dz);
    const ring = Math.floor(r / 6);
    const ang = Math.atan2(dz, dx);
    const seg = Math.floor(((ang + Math.PI) / (Math.PI * 2)) * 16);
    const base = ((ring + seg) & 1) === 0 ? 0xe0d6be : 0xcabfa3;
    const grout = (r % 6 < 0.7) ? 0.78 : (0.94 + 0.08 * hash2(seg, ring, 71));
    return shadeColorHex(base, grout);
  };
  const wetLookDryStone = paint('ashlar', 0x7c7970, { plane: 'xz', courseH: 4, blockW: 8, variance: 0.06 });
  const limestoneCap = paint('ashlar', 0xf0e9d6, { plane: 'xz', courseH: 4, blockW: 10, variance: 0.04, mortar: false });
  const graniteBase = paint('ashlar', 0x8d887c, { plane: 'xz', courseH: 4, blockW: 10, variance: 0.06 });
  const warmPlaster = paint('plaster', 0xf2e9d2, { variance: 0.04 });
  const royalBlueTile = paint('tile', 0x264b8c, { plane: 'xy', courseH: 4, blockW: 6, variance: 0.05 });
  const cobaltGlaze = paint('glaze', 0x2d66b8, { variance: 0.06 });
  const gildedBronze = (x, y, z) => tintHeight(
    paint('metal', 0xd1a23f, { variance: 0.05 })(x, y, z),
    y,
    8,
    91,
    0.84,
    1.12
  );
  const darkBronze = paint('metal', 0x8c6626, { variance: 0.05 });
  const wroughtIron = paint('metal', 0x2f353d, { variance: 0.05 });
  const loamSoil = makeToneNoise(0x4b3828, 0x624a34, 91, 1);
  const lushGrass = makeToneNoise(0x3a6f33, 0x5c9442, 97, 1);
  const flowerGold = (x, y, z) => lerpColorHex(0xf2be38, 0xffe06e, hash3(x, y, z, 11));
  const flowerAzure = (x, y, z) => lerpColorHex(0x3b74c9, 0x6ea6ed, hash3(x, y, z, 19));
  const lanternGlow = (x, y, z) => lerpColorHex(0xffb648, 0xffe694, hash3(x, y, z, 29));

  // 1. Stepped octagonal cream-limestone plaza terrace (even-aligned outer extent 4..131)
  fillOctPrism(g, cx, cz, 0, 3, 63.0, (x, y, z) => (octNorm(x - cx, z - cz, 63.0) > 0.94 ? graniteBase(x, y, z) : terracePavingXZ(x, y, z)), 'ashlar');
  // Ground-pin outer cardinal 4x2x4 stone treads so LOD1 keeps exact 6.40m bounds and minY = 0
  pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, graniteBase, 'stone');
  // Lower curb stone skirt band for crisp grounding shadow
  fillOctPrism(g, cx, cz, 0, 1, 62.6, graniteBase, 'stone', 60.0);

  // Step 2 upper plaza terrace (y = 4..7)
  fillOctPrism(g, cx, cz, 4, 7, 54.5, (x, y, z) => (octNorm(x - cx, z - cz, 54.5) > 0.93 ? creamWallAuto(x, y, z) : terracePavingXZ(x, y, z)), 'ashlar');
  // Inlaid radial gilded bronze compass strips flush in terrace paving (N/E/S/W + diagonals)
  for (let i = 34; i <= 52; i += 1) {
    fillBox(g, cx - 1, 7, cz + i, cx + 1, 7, cz + i, darkBronze, 'brass');
    fillBox(g, cx - 1, 7, cz - i, cx + 1, 7, cz - i, darkBronze, 'brass');
    fillBox(g, cx + i, 7, cz - 1, cx + i, 7, cz + 1, darkBronze, 'brass');
    fillBox(g, cx - i, 7, cz - 1, cx - i, 7, cz + 1, darkBronze, 'brass');
  }

  // 2. Low perimeter stone seating curbs on the 4 diagonal flanks
  //    (leaves 4 wide unobstructed cardinal walkways straight up to the basin!)
  const irSeat = 53;
  for (let dz = -irSeat; dz <= irSeat; dz += 1) {
    for (let dx = -irSeat; dx <= irSeat; dx += 1) {
      const on = octNorm(dx, dz, 52.0);
      if (on > 1.0 || on < 0.855) continue;
      const ax = Math.abs(dx);
      const az = Math.abs(dz);
      // Leave wide open cardinal walkways (28 vox = 1.40m wide on N/S/E/W)
      if (ax < 15 || az < 15) continue;
      // Solid seat pedestal base (recessed reveal for shadow line)
      fillBox(g, cx + dx, 8, cz + dz, cx + dx, 12, cz + dz, creamWallAuto, 'ashlar');
      // Slightly overhanging cream bullnose bench slab
      const isOver = on > 0.835 && on <= 1.015;
      if (isOver) {
        g.set(cx + dx, 13, cz + dz, limestoneCap(cx + dx, 13, cz + dz), 'ashlar');
        g.set(cx + dx, 14, cz + dz, limestoneCap(cx + dx, 14, cz + dz), 'ashlar');
      }
    }
  }
  // Smooth bench lip overhang facing inward & outward slightly
  for (let dz = -irSeat; dz <= irSeat; dz += 1) {
    for (let dx = -irSeat; dx <= irSeat; dx += 1) {
      const on = octNorm(dx, dz, 53.2);
      if (on > 1.0 || on < 0.825) continue;
      if (Math.abs(dx) < 14 || Math.abs(dz) < 14) continue;
      g.set(cx + dx, 14, cz + dz, limestoneCap(cx + dx, 14, cz + dz), 'ashlar');
    }
  }

  // 4 Corner diagonal wildflower beds nestled cleanly behind the bench corners
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    const bx = cx + sx * 39;
    const bz = cz + sz * 39;
    // Low stone planter edging
    fillBox(g, bx - 6, 4, bz - 6, bx + 6, 7, bz + 6, creamWallAuto, 'ashlar');
    fillBox(g, bx - 5, 6, bz - 5, bx + 5, 7, bz + 5, loamSoil, 'soil');
    // Lush mounded meadow herbs & wildflowers
    fillEllipsoid(g, bx, 8, bz, 4.6, 2.2, 4.6, lushGrass, 'foliage');
    for (const [ox, oz, fn] of [
      [-2, -2, flowerGold], [2, 1, flowerAzure], [0, -1, flowerGold],
      [-1, 2, flowerAzure], [2, -2, flowerGold],
    ]) {
      fillBox(g, bx + ox, 9, bz + oz, bx + ox + 1, 10, bz + oz + 1, fn, 'glaze');
    }

    // Grounded wrought-iron & bronze bollard lantern standing at the outer bench shoulder
    const lx = cx + sx * 31;
    const lz = cz + sz * 31;
    fillBox(g, lx - 3, 8, lz - 3, lx + 3, 18, lz + 3, creamWallAuto, 'ashlar');
    fillBox(g, lx - 3, 18, lz - 3, lx + 3, 19, lz + 3, limestoneCap, 'ashlar');
    fillBox(g, lx - 2, 20, lz - 2, lx + 2, 21, lz + 2, wroughtIron, 'iron');
    fillBox(g, lx - 1, 22, lz - 1, lx + 1, 29, lz + 1, wroughtIron, 'iron');
    // Lantern base plate, glowing core, iron corner bars, brass spire cap
    fillBox(g, lx - 2, 30, lz - 2, lx + 2, 31, lz + 2, gildedBronze, 'brass');
    fillBox(g, lx - 1, 32, lz - 1, lx + 1, 36, lz + 1, lanternGlow, 'emissive_rune');
    for (const [cxo, czo] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) {
      fillBox(g, lx + cxo, 32, lz + czo, lx + cxo, 36, lz + czo, wroughtIron, 'iron');
    }
    fillBox(g, lx - 2, 37, lz - 2, lx + 2, 38, lz + 2, gildedBronze, 'brass');
    fillBox(g, lx - 1, 39, lz - 1, lx + 1, 40, lz + 1, gildedBronze, 'brass');
    fillBox(g, lx, 41, lz, lx + 1, 43, lz + 1, gildedBronze, 'brass');
  }

  // 3. Carved DRY lower octagonal fountain basin (outer r = 36, inner r = 29, rim y = 22)
  //    Deep dry drop: floor top at y = 11 -> 11 vox = 0.55m dry basin depth!
  fillOctPrism(g, cx, cz, 8, 11, 36.5, (x, y, z) => (
    y === 11 && octNorm(x - cx, z - cz, 29.0) <= 1.0
      ? wetLookDryStone(x, y, z)
      : creamWallAuto(x, y, z)
  ), 'ashlar');
  // Radial inlaid cream & royal-blue star mosaic floor inside the DRY basin (y = 11)
  for (let dz = -29; dz <= 29; dz += 1) {
    for (let dx = -29; dx <= 29; dx += 1) {
      if (octNorm(dx, dz, 29.0) > 1.0) continue;
      const d = Math.hypot(dx, dz);
      const ang = Math.atan2(dz, dx);
      const star = Math.cos(ang * 8) * 3.0;
      const px = cx + dx;
      const pz = cz + dz;
      if (d < 16.5 + star && d > 13.0) {
        g.set(px, 11, pz, cobaltGlaze(px, 11, pz), 'glaze');
      } else if (d < 25.0 && d > 22.8) {
        g.set(px, 11, pz, darkBronze(px, 11, pz), 'brass');
      } else if (d < 13.0) {
        g.set(px, 11, pz, warmPlaster(px, 11, pz), 'plaster');
      }
    }
  }
  // Concentric sunken bronze & iron floor drain grates along the dry basin floor
  for (const [gx, gz] of [[0, 21], [0, -21], [21, 0], [-21, 0]]) {
    fillCylinder(g, cx + gx, cz + gz, 11, 11, 2.5, wroughtIron, 'iron');
    fillBox(g, cx + gx - 1, 11, cz + gz, cx + gx + 1, 11, cz + gz, gildedBronze, 'brass');
    fillBox(g, cx + gx, 11, cz + gz - 1, cx + gx, 11, cz + gz + 1, gildedBronze, 'brass');
  }

  // Thick carved outer octagonal basin parapet wall
  fillOctPrism(g, cx, cz, 8, 20, 35.8, creamWallAuto, 'ashlar', 29.2);
  // Subtle dark-stone weathered damp band at basin floor seam (still completely dry stone!)
  fillOctPrism(g, cx, cz, 12, 13, 30.2, wetLookDryStone, 'stone', 29.0);
  // Recessed royal-blue tile panel band & projecting gilded bronze sunburst medallions on all 8 faces
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2;
    const isCard = i % 2 === 0;
    const dist = isCard ? 35.2 : 34.4;
    const mx = Math.round(cx + Math.cos(a) * dist);
    const mz = Math.round(cz + Math.sin(a) * dist);
    const ox = Math.round(-Math.sin(a));
    const oz = Math.round(Math.cos(a));
    // Fluted medallion frame in dark bronze & gilded sun center
    fillBox(g, mx - ox * 4, 13, mz - oz * 4, mx + ox * 4, 17, mz + oz * 4, royalBlueTile, 'tile');
    fillBox(g, mx - ox * 2, 14, mz - oz * 2, mx + ox * 2, 16, mz + oz * 2, gildedBronze, 'brass');
    fillBox(g, mx + Math.round(Math.cos(a)), 14, mz + Math.round(Math.sin(a)), mx + Math.round(Math.cos(a)), 16, mz + Math.round(Math.sin(a)), gildedBronze, 'brass');
    // Corner pilasters marking the 8 octagonal vertices
    const pa = a + Math.PI / 8;
    const px = Math.round(cx + Math.cos(pa) * 37.5);
    const pz = Math.round(cz + Math.sin(pa) * 37.5);
    fillBox(g, px - 2, 8, pz - 2, px + 2, 20, pz + 2, creamWallAuto, 'ashlar');
  }
  // Overhanging bullnose cream-limestone coping rim (y = 20..22)
  fillOctPrism(g, cx, cz, 20, 22, 37.8, limestoneCap, 'ashlar', 28.0);
  fillOctPrism(g, cx, cz, 22, 22, 36.2, (x, y, z) => (
    octNorm(x - cx, z - cz, 36.2) > 0.94 ? gildedBronze(x, y, z) : limestoneCap(x, y, z)
  ), 'ashlar', 28.8);
  // Thin gilded brass accent collar inlaid cleanly around the top outer rim lip
  fillOctPrism(g, cx, cz, 21, 21, 38.0, gildedBronze, 'brass', 37.2);
  // Ensure clean open cavity above floor inside basin
  clearOctPrism(g, cx, cz, 12, 24, 28.0);

  // 4. Fluted central pedestal column rising from dry basin floor (y = 12..39)
  fillOctPrism(g, cx, cz, 12, 14, 13.8, graniteBase, 'stone');
  fillOctPrism(g, cx, cz, 15, 18, 12.2, creamWallAuto, 'ashlar');
  fillOctPrism(g, cx, cz, 19, 20, 13.0, gildedBronze, 'brass');
  // Waist drum with cobalt glazed ceramic heraldic inlay band
  fillOctPrism(g, cx, cz, 21, 29, 10.6, creamWallAuto, 'ashlar');
  fillOctPrism(g, cx, cz, 22, 23, 10.9, cobaltGlaze, 'glaze', 9.2);
  // Fluted vertical shaft ribs
  fillCylinder(g, cx, cz, 30, 36, 8.2, warmPlaster, 'plaster');
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2;
    const rx = Math.round(cx + Math.cos(a) * 8.2);
    const rz = Math.round(cz + Math.sin(a) * 8.2);
    fillBox(g, rx - 1, 30, rz - 1, rx + 1, 36, rz + 1, creamWallAuto, 'ashlar');
  }
  // Ornate gilded acanthus capital flare supporting upper chalice bowl
  fillCylinder(g, cx, cz, 37, 38, 10.2, gildedBronze, 'brass');
  fillCylinder(g, cx, cz, 39, 40, 12.6, creamWallAuto, 'ashlar');

  // Four cardinal sculpted roaring bronze lion-head water spouts (projecting to d = 17 over dry basin!)
  for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const isX = dx !== 0;
    const putSpout = (fwd, lat, y0, y1, mat, colFn) => {
      const px0 = cx + (isX ? dx * fwd : lat);
      const pz0 = cz + (isX ? lat : dz * fwd);
      fillBox(g, px0, y0, pz0, px0, y1, pz0, colFn, mat);
    };
    // Radiant bronze lion mane collar bolted to waist drum
    for (let lat = -4; lat <= 4; lat += 1) {
      for (let y = 21; y <= 31; y += 1) {
        const maned = Math.hypot(lat, y - 26);
        if (maned <= 4.7) {
          putSpout(10, lat, y, y, 'brass', gildedBronze);
          if (maned <= 3.9) putSpout(11, lat, y, y, 'brass', gildedBronze);
        }
      }
    }
    // Forehead brow & cheek ridges
    for (let lat = -2; lat <= 2; lat += 1) {
      putSpout(12, lat, 27, 29, 'brass', gildedBronze);
      putSpout(13, lat, 26, 28, 'brass', gildedBronze);
    }
    // Projecting square bronze lip spout with dark hollow bore (dry, no static water!)
    for (let fwd = 11; fwd <= 17; fwd += 1) {
      putSpout(fwd, -1, 24, 24, 'brass', gildedBronze);
      putSpout(fwd, 0, 24, 24, 'brass', darkBronze);
      putSpout(fwd, 1, 24, 24, 'brass', gildedBronze);
      putSpout(fwd, -1, 25, 26, 'brass', gildedBronze);
      putSpout(fwd, 1, 25, 26, 'brass', gildedBronze);
      putSpout(fwd, 0, 26, 26, 'brass', gildedBronze);
      putSpout(fwd, 0, 25, 25, 'iron', wroughtIron);
    }
    // Lower chin & drooping lip curl
    putSpout(17, -1, 23, 24, 'brass', darkBronze);
    putSpout(17, 1, 23, 24, 'brass', darkBronze);
    putSpout(18, 0, 23, 23, 'brass', gildedBronze);
    putSpout(18, 0, 24, 24, 'brass', darkBronze);
  }

  // 5. Dry upper scalloped chalice basin (y = 40..49, outer r = 20, hollow dry bowl!)
  for (let y = 40; y <= 49; y += 1) {
    const t = (y - 40) / 9;
    const outerR = 12.2 + Math.pow(t, 0.72) * 7.8;
    const innerR = y <= 42 ? -1 : 10.0 + Math.pow((y - 42) / 7, 0.75) * 6.4;
    const ir = Math.ceil(outerR + 1.5);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const d = Math.hypot(dx, dz);
        const scallop = y >= 45 ? Math.cos(Math.atan2(dz, dx) * 12) * 0.75 : 0;
        if (d > outerR + scallop) continue;
        if (innerR >= 0 && d < innerR) continue;
        const isRimGold = y === 49 || (y === 48 && d > outerR + scallop - 1.2);
        const isBottomWet = y === 43 && d < 10.8;
        const px = cx + dx;
        const pz = cz + dz;
        if (isRimGold) {
          g.set(px, y, pz, gildedBronze(px, y, pz), 'brass');
        } else if (isBottomWet) {
          g.set(px, y, pz, wetLookDryStone(px, y, pz), 'stone');
        } else {
          g.set(px, y, pz, creamWallAuto(px, y, pz), 'ashlar');
        }
      }
    }
  }
  // Small dark drain ring at dry upper bowl bottom
  fillCylinder(g, cx, cz, 43, 43, 6.2, wetLookDryStone, 'stone');
  fillCylinder(g, cx, cz, 43, 43, 2.2, wroughtIron, 'iron');

  // 6. Central gilded-bronze roaring sun-lion statue finial (y = 44..91, peaking at 4.60m exact!)
  //    Sturdy octagonal stone plinth core seated inside the dry upper chalice floor
  fillOctPrism(g, cx, cz, 44, 52, 7.6, creamWallAuto, 'ashlar');
  fillOctPrism(g, cx, cz, 50, 54, 6.2, gildedBronze, 'brass');
  fillCylinder(g, cx, cz, 54, 56, 6.8, darkBronze, 'brass');

  // Sculpted sitting/rearing heraldic lion facing +Z
  // Muscular haunches & seated hind legs
  fillEllipsoid(g, cx, 61, cz - 2, 5.2, 5.2, 5.6, gildedBronze, 'brass');
  fillBox(g, cx - 5, 56, cz - 6, cx - 2, 62, cz - 1, gildedBronze, 'brass');
  fillBox(g, cx + 2, 56, cz - 6, cx + 5, 62, cz - 1, gildedBronze, 'brass');
  // Broad proud barrel chest leaning forward toward +Z
  fillEllipsoid(g, cx, 67, cz + 1, 5.0, 6.0, 4.6, gildedBronze, 'brass');
  // Forelegs braced solidly on a tapered knightly Morningstar heater shield
  for (let sy = 56; sy <= 63; sy += 1) {
    const hw = sy <= 57 ? 2 : 3;
    fillBox(g, cx - hw, sy, cz + 4, cx + hw, sy, cz + 6, darkBronze, 'brass');
    if (sy >= 57 && sy <= 62) {
      fillBox(g, cx - hw + 1, sy, cz + 7, cx + hw - 1, sy, cz + 7, royalBlueTile, 'tile');
    }
  }
  fillBox(g, cx - 1, 58, cz + 8, cx + 1, 61, cz + 8, gildedBronze, 'brass');
  drawBeam6(g, cx - 4, 68, cz + 2, cx - 4, 61, cz + 4, gildedBronze, 'brass', 1, 1, 1);
  drawBeam6(g, cx + 3, 68, cz + 2, cx + 3, 61, cz + 4, gildedBronze, 'brass', 1, 1, 1);
  // Sweeping S-curve lion tail rising up behind haunches with tufted tassel
  drawLine6(g, cx, 59, cz - 7, cx + 2, 67, cz - 8, gildedBronze, 'brass', 1.15);
  drawLine6(g, cx + 2, 67, cz - 8, cx + 1, 75, cz - 5, gildedBronze, 'brass', 1.05);
  fillEllipsoid(g, cx + 1, 76, cz - 5, 2.0, 2.2, 1.9, darkBronze, 'brass');

  // Sweeping radiant sunburst mane encircling head & shoulders
  fillEllipsoid(g, cx, 75, cz + 1, 6.6, 6.8, 5.2, darkBronze, 'brass');
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2;
    const rx = Math.round(cx + Math.cos(a) * 9.5);
    const ry = Math.round(75 + Math.sin(a) * 9.5);
    if (ry < 65) continue;
    drawLine6(g, cx + Math.cos(a) * 4.5, 75 + Math.sin(a) * 4.5, cz, rx, ry, cz - 1, gildedBronze, 'brass', 0.95);
  }
  // Sculpted lion cranium, brows, fierce dark-iron eyes, cheek ruff & roaring muzzle (+Z)
  fillEllipsoid(g, cx, 75, cz + 3, 4.0, 4.2, 3.8, gildedBronze, 'brass');
  fillBox(g, cx - 2, 74, cz + 6, cx + 2, 77, cz + 8, gildedBronze, 'brass');
  fillBox(g, cx - 2, 76, cz + 7, cx - 2, 76, cz + 7, wroughtIron, 'iron');
  fillBox(g, cx + 2, 76, cz + 7, cx + 2, 76, cz + 7, wroughtIron, 'iron');
  // Open roaring mouth recess
  fillBox(g, cx - 1, 73, cz + 7, cx + 1, 74, cz + 8, wroughtIron, 'iron');
  fillBox(g, cx - 2, 71, cz + 6, cx + 2, 72, cz + 8, gildedBronze, 'brass');
  // Sculpted pointed lion ears
  fillBox(g, cx - 4, 79, cz + 2, cx - 2, 81, cz + 3, gildedBronze, 'brass');
  fillBox(g, cx + 2, 79, cz + 2, cx + 4, 81, cz + 3, gildedBronze, 'brass');

  // Heroic Morningstar solar halo crest rising behind lion head to exact y = 91 (4.60m!)
  fillBox(g, cx - 1, 80, cz - 1, cx + 1, 89, cz + 1, gildedBronze, 'brass');
  fillBox(g, cx - 1, 89, cz - 1, cx + 1, 91, cz + 1, gildedBronze, 'brass');
  // Flanking shorter solar spikes anchored cleanly into crown halo
  drawLine6(g, cx - 1, 82, cz, cx - 6, 87, cz, gildedBronze, 'brass', 0.85);
  drawLine6(g, cx + 1, 82, cz, cx + 6, 87, cz, gildedBronze, 'brass', 0.85);
  // Glowing golden sun-gem nestled inside the lion crest halo
  fillBox(g, cx - 1, 84, cz - 1, cx + 1, 86, cz + 1, lanternGlow, 'emissive_rune');

  return g;
}

function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_step1_outer`,
      minX: -3.1,
      maxX: 3.1,
      minZ: -3.1,
      maxZ: 3.1,
      topY: 0.2,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_terrace_upper`,
      minX: -2.6,
      maxX: 2.6,
      minZ: -2.6,
      maxZ: 2.6,
      topY: 0.4,
      bottomY: 0.2,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_approach_south`,
      minX: -0.7,
      maxX: 0.7,
      minZ: 1.85,
      maxZ: 3.1,
      topY: 0.4,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_approach_north`,
      minX: -0.7,
      maxX: 0.7,
      minZ: -3.1,
      maxZ: -1.85,
      topY: 0.4,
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
  return finishFountainHandle(entryId, g, ctx, {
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
  name: '晨星狮首多层石雕干喷泉',
  nameEn: 'Morningstar Sunlion Tiered Dry Fountain',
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
