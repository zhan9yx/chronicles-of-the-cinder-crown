/**
 * @file src/content/packs/cultures/concord_emerald_bough/la31_eb_bld_canopy_herb_tea_house.js
 * LA31 Seat 6 Standalone Architectural Module:
 * `c3_eb_bld_canopy_herb_tea_house` - 林冠草药茶屋 (Canopy Vine-Arch Starlight Herb Tea House).
 *
 * Concord Emerald Bough elven woodland tea house featuring:
 *  1. Deep solid mossy-stone & living-root foundation (`GRADE = 16`, `minY = -1.0m`), zero-error
 *     LOD0/LOD1 direct buffer Y-shift (`groundOffsetY = 0`), twisting heartwood root buttresses,
 *     and pale moon-stone walls framed by curved leaf-tile eaves.
 *  2. Front (+Z) vine-arch open tea veranda with woven rattan tea benches, copper teapot table,
 *     hanging dried herb bundles, orchid blossom vines, and 4 silk tea banners (`clothParts`,
 *     all `pin: 'top'`), paired with moon-silver lattice windows (`glassPanes`) on all 4 facades.
 *  3. West (-X) interior charcoal tea-boiling hearth with glowing embers, copper kettle, and an
 *     uninterrupted hollow vertical through-flue rising straight to a sculpted copper chimney cap
 *     above the leaf-tile roof (registered in `facilities.hearths`).
 *  4. East (+X) vine-trellis L-wing pergola sheltering a dry-masonry spring-fed tea-rinsing
 *     stone trough (ZERO baked static water voxels; empty stone cavity with moon-silver spout
 *     registered in `spec.waterBasin` and `interiorMeta.waterBasins`).
 *  5. Two-story walkable elven tea house interior with herb shelves, solid cedar staircase to
 *     the starlight tea loft, and wind-chime/herb-bundle/lantern metadata in `kineticMetadata`
 *     (`kineticParts = []`).
 */

import {
  finish,
  grid,
  lockRoof,
  paint,
} from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  archRing,
  steppedPier,
  wallFrame,
} from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c3_eb_bld_canopy_herb_tea_house';

const VS = 1 / 16;
const DIM_X = 204;
const DIM_Y = 180;
const DIM_Z = 168;
const GRADE = 16;
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const A = 32;
const B = 154;
const C = 30;
const D = 122;
const MID_X = 93;
const FLOOR1 = 21;
const FLOOR2 = 66;
const PLATE = 104;
const RISE = 34;
const RIDGE_Y = PLATE + RISE;

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D,
  mid: MID_X,
  grade: GRADE,
  plate: PLATE,
});

// Dry-masonry spring-fed tea-rinsing stone trough under East vine pergola (ZERO baked water voxels)
// Occupied footprint symmetric X: 16..186 (center 101), Z: 20..146 (center 83)
// Cavity voxel bounds: x = 166..176, y = 20..26, z = 90..104
const TEA_SPRING_BASIN = Object.freeze({
  id: 'canopy_teahouse_spring_rinse_basin',
  kind: 'dry_masonry_tea_rinse_trough',
  floorY: 0.25,
  rimY: 0.625,
  waterLevelY: 0.5,
  centerMeters: Object.freeze([4.375, 0.4375, 0.875]),
  sizeMeters: Object.freeze([0.625, 0.375, 0.875]),
  boundsMeters: Object.freeze({
    minX: 4.0625,
    maxX: 4.6875,
    minY: 0.25,
    maxY: 0.625,
    minZ: 0.4375,
    maxZ: 1.3125,
  }),
  inletMeters: Object.freeze({ x: 4.0, y: 0.9375, z: 0.875, width: 0.1875, direction: '+X' }),
  outletMeters: Object.freeze({ x: 4.75, y: 0.5, z: 0.875, width: 0.1875, direction: '+X' }),
  bakedWaterVoxels: 0,
});

const FACILITIES = Object.freeze({
  hearths: Object.freeze([
    Object.freeze({
      id: 'west_charcoal_tea_boiling_hearth',
      roomId: 'canopy_tea_parlor_1f',
      positionMeters: Object.freeze([-4.6875, 0.875, -0.75]),
      flueExitMeters: Object.freeze([-4.8125, 8.25, -0.75]),
      throughFlue: true,
    }),
  ]),
});

const KINETIC_METADATA = Object.freeze([
  Object.freeze({ id: 'veranda_moon_silver_windchime', kind: 'swaying_silver_windchime', pivotMeters: [-0.5, 3.25, 3.0], axis: 'z', amplitudeDeg: 6.5 }),
  Object.freeze({ id: 'eave_dried_herb_bundle_west', kind: 'swaying_herb_bundle', pivotMeters: [-2.25, 3.0, 2.75], axis: 'x', amplitudeDeg: 4.0 }),
  Object.freeze({ id: 'eave_dried_herb_bundle_east', kind: 'swaying_herb_bundle', pivotMeters: [1.75, 3.0, 2.75], axis: 'x', amplitudeDeg: 4.0 }),
  Object.freeze({ id: 'starlight_dew_lantern_entry', kind: 'swaying_jade_lantern', pivotMeters: [-0.5, 2.875, 2.875], axis: 'z', amplitudeDeg: 5.0 }),
]);

export const spec = Object.freeze({
  id: entryId,
  name: '林冠草药茶屋',
  nameEn: 'Canopy Vine-Arch Starlight Herb Tea House',
  lore: '翠枝盟约林冠步道旁的盘根活木草药茶屋，弧形青苔叶瓦飞檐下垂挂干草药束与月银风铃，月银琉璃花窗映出星露柔光，室内煮茶炭炉贯通垂直烟道直达叶顶铜烟帽，东翼藤编露台置干砌引泉洗茶石槽。',
  category: 'building',
  domain: 'cultures',
  baseClass: 'ArchitecturalMassingAndDecayBase',
  polityId: 'concord_emerald_bough',
  buildingRole: 'canopy_herb_tea_house',
  massingTopology: 'L_wing',
  stories: 2,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  minY: ORIGIN_Y,
  doorClearWidthM: 1.875,
  waterBasin: TEA_SPRING_BASIN,
  facilities: FACILITIES,
  tags: Object.freeze(['cultures', 'concord_emerald_bough', 'building', 'L_wing', 'tea_house', 'canopy_herb']),
});

export const interiorMeta = Object.freeze({
  interiorMode: 'procedural',
  floors: 2,
  walkable: true,
  storyHeightsMeters: Object.freeze([2.8125, 2.375]),
  doorBaseY: 0.3125,
  doorClearanceMeters: Object.freeze({ width: 1.875, height: 2.375 }),
  waterBasins: Object.freeze([TEA_SPRING_BASIN]),
  facilities: FACILITIES,
  plan: Object.freeze({
    a: A,
    b: B,
    c: C,
    d: D,
    mid: MID_X,
    grade: GRADE,
    floor: FLOOR1,
    floor2: FLOOR2,
    plate: PLATE,
    rise: RISE,
    doorHalf: 15,
    doorH: 38,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'canopy_tea_parlor_1f',
      name: '一层林冠煮茶正厅与藤编露台',
      floor: 1,
      boundsMeters: Object.freeze({ minX: -3.875, maxX: 2.875, minY: 0.3125, maxY: 3.125, minZ: -2.875, maxZ: 2.0 }),
      features: Object.freeze(['西墙贯通烟道煮茶炭炉与铜壶', '干草药百草格架', '藤编茶席与实心雪松楼梯']),
    }),
    Object.freeze({
      id: 'starlight_herb_loft_2f',
      name: '二层星露晾茶阁楼',
      floor: 2,
      boundsMeters: Object.freeze({ minX: -3.875, maxX: 2.875, minY: 3.125, maxY: 5.5, minZ: -2.875, maxZ: 2.0 }),
      features: Object.freeze(['月银琉璃花窗茶席', '垂挂香草晾晒架']),
    }),
  ]),
});

const PAL = Object.freeze({
  rootStone: paint('ashlar', 0x6d8278),
  mossQuoin: paint('ashlar', 0x889e93),
  teaStone: paint('plaster', 0xd6e2dc),
  cobble: paint('tile', 0x5d6e65),
  heartwood: paint('timber', 0x5c3e26),
  barkDark: paint('timber', 0x3e2818),
  teaPlank: paint('timber', 0x8a623f),
  rattan: paint('timber', 0xb6915f),
  mossyRoof: paint('tile', 0x277d65),
  canopyLeaf: paint('tile', 0x3d8c62),
  mossBright: paint('plaster', 0x68b878),
  orchidVine: paint('silk', 0xd8b4fe),
  herbDried: paint('timber', 0x9b8248),
  moonSilver: paint('metal', 0xc8d8e4),
  copperCap: paint('metal', 0xb87344),
  dewJadeGlow: 0xa7f3d0,
  hearthGlow: 0xff8a36,
});

function vxToWorld(vx, vy, vz, centerX = 101, centerZ = 83) {
  return [
    Number(((vx - centerX) * VS).toFixed(4)),
    Number(((vy - GRADE) * VS).toFixed(4)),
    Number(((vz - centerZ) * VS).toFixed(4)),
  ];
}

function addElvenWindowZ(g, x0, x1, y0, y1, wallZ, outDir, glassPanes) {
  const zIn = outDir > 0 ? wallZ - 5 : wallZ;
  const zOut = outDir > 0 ? wallZ : wallZ - 5;
  g.clear(x0 + 1, y0 + 1, zIn, x1 - 1, y1 - 1, zOut + (outDir > 0 ? 1 : -1));
  g.box(x0, y0, zIn, x0 + 1, y1, wallZ + outDir, PAL.heartwood);
  g.box(x1 - 1, y0, zIn, x1, y1, wallZ + outDir, PAL.heartwood);
  const sillZ0 = outDir > 0 ? wallZ - 1 : wallZ - 3;
  const sillZ1 = outDir > 0 ? wallZ + 3 : wallZ + 1;
  g.box(x0 - 2, y0 - 2, sillZ0, x1 + 2, y0, sillZ1, PAL.mossQuoin);
  g.box(x0 - 2, y1, sillZ0, x1 + 2, y1 + 2, sillZ1, PAL.heartwood);
  // Moon-silver botanical lattice mullions
  const mullZ = wallZ - outDir;
  const mx = Math.floor((x0 + x1) * 0.5);
  const my = Math.floor((y0 + y1) * 0.5);
  g.box(mx, y0 + 1, mullZ, mx, y1 - 1, mullZ, PAL.moonSilver, MAT_METAL);
  g.box(x0 + 2, my, mullZ, x1 - 2, my, mullZ, PAL.moonSilver, MAT_METAL);
  const paneZ = wallZ - outDir * 2;
  const [px, py, pz] = vxToWorld((x0 + x1) * 0.5, (y0 + y1) * 0.5, paneZ);
  glassPanes.push({
    position: [px, py, pz],
    size: [Number(((x1 - x0 - 2) * VS).toFixed(4)), Number(((y1 - y0 - 2) * VS).toFixed(4))],
    rotation: [0, 0, 0],
    tint: 0xa7f3d0,
  });
}

function addElvenWindowX(g, z0, z1, y0, y1, wallX, outDir, glassPanes) {
  const xIn = outDir > 0 ? wallX - 5 : wallX;
  const xOut = outDir > 0 ? wallX : wallX - 5;
  g.clear(xIn, y0 + 1, z0 + 1, xOut + (outDir > 0 ? 1 : -1), y1 - 1, z1 - 1);
  g.box(xIn, y0, z0, wallX + outDir, y1, z0 + 1, PAL.heartwood);
  g.box(xIn, y0, z1 - 1, wallX + outDir, y1, z1, PAL.heartwood);
  const sillX0 = outDir > 0 ? wallX - 1 : wallX - 3;
  const sillX1 = outDir > 0 ? wallX + 3 : wallX + 1;
  g.box(sillX0, y0 - 2, z0 - 2, sillX1, y0, z1 + 2, PAL.mossQuoin);
  g.box(sillX0, y1, z0 - 2, sillX1, y1 + 2, z1 + 2, PAL.heartwood);
  const mullX = wallX - outDir;
  const mz = Math.floor((z0 + z1) * 0.5);
  const my = Math.floor((y0 + y1) * 0.5);
  g.box(mullX, y0 + 1, mz, mullX, y1 - 1, mz, PAL.moonSilver, MAT_METAL);
  g.box(mullX, my, z0 + 2, mullX, my, z1 - 2, PAL.moonSilver, MAT_METAL);
  const paneX = wallX - outDir * 2;
  const [px, py, pz] = vxToWorld(paneX, (y0 + y1) * 0.5, (z0 + z1) * 0.5);
  glassPanes.push({
    position: [px, py, pz],
    size: [Number(((z1 - z0 - 2) * VS).toFixed(4)), Number(((y1 - y0 - 2) * VS).toFixed(4))],
    rotation: [0, 1.570796, 0],
    tint: 0xa7f3d0,
  });
}

function drawHerbBundle(g, cx, topY, cz) {
  g.box(cx, topY - 2, cz, cx, topY, cz, PAL.rattan);
  g.box(cx - 1, topY - 8, cz - 1, cx + 1, topY - 3, cz + 1, PAL.herbDried);
  g.box(cx - 1, topY - 6, cz - 1, cx + 1, topY - 5, cz + 1, PAL.mossBright);
}

function drawJadeLantern(g, cx, topY, cz) {
  g.box(cx, topY - 2, cz, cx, topY, cz, PAL.moonSilver, MAT_METAL);
  g.box(cx - 2, topY - 3, cz - 2, cx + 2, topY - 3, cz + 2, PAL.moonSilver, MAT_METAL);
  g.box(cx - 1, topY - 7, cz - 1, cx + 1, topY - 4, cz + 1, PAL.dewJadeGlow, MAT_LAMP);
  g.box(cx - 2, topY - 8, cz - 2, cx + 2, topY - 8, cz + 2, PAL.moonSilver, MAT_METAL);
}

function buildCanopyHerbTeaHouseVoxels() {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const glassPanes = [];
  const clothParts = [];

  // =========================================================================
  // 1. DEEP MOSSY ROOT-STONE FOUNDATION & TWISTING HEARTWOOD ROOT BUTTRESSES
  // =========================================================================
  // Continuous buried foundation pad (y = 0..GRADE-1) ensuring minY = -1.0m on slopes
  g.box(16, 0, 20, 186, GRADE - 1, 146, PAL.rootStone);
  g.box(18, GRADE, 22, 184, GRADE + 1, 144, PAL.cobble);
  g.box(A - 4, GRADE + 1, C - 4, B + 4, FLOOR1 - 1, D + 4, PAL.mossQuoin);
  g.box(A + 4, FLOOR1 - 1, C + 4, B - 4, FLOOR1 - 1, D - 4, PAL.teaPlank);

  // Sculpted living heartwood roots gripping the four corners of the mossy stone terrace
  for (const [rx, rz, dx, dz] of [
    [A - 2, D + 2, -1, 1],
    [B + 2, D + 2, 1, 1],
    [A - 2, C - 2, -1, -1],
    [B + 2, C - 2, 1, -1],
  ]) {
    for (let k = 0; k < 10; k += 1) {
      g.box(rx + dx * k - 1, GRADE + 1, rz + dz * Math.floor(k / 2) - 1, rx + dx * k + 1, FLOOR1 + 6 - Math.floor(k / 2), rz + dz * Math.floor(k / 2) + 1, k % 2 === 0 ? PAL.heartwood : PAL.barkDark);
    }
    g.box(rx - 3, GRADE + 1, rz - 3, rx + 3, GRADE + 4, rz + 3, PAL.mossBright);
  }

  // =========================================================================
  // 2. TWO-STORY MOON-STONE & HEARTWOOD TEA HOUSE SHELL
  // =========================================================================
  g.box(A, FLOOR1, C, B, FLOOR1 + 12, D, PAL.mossQuoin);
  g.box(A, FLOOR1 + 13, C, B, PLATE, D, PAL.teaStone);
  g.clear(A + 5, FLOOR1, C + 5, B - 5, FLOOR2 - 2, D - 5);
  g.box(A + 5, FLOOR2 - 1, C + 5, B - 5, FLOOR2, D - 5, PAL.teaPlank);
  g.clear(A + 5, FLOOR2 + 1, C + 5, B - 5, PLATE - 1, D - 5);

  // Carved Heartwood Corner Pilasters, Belt Courses & Moon-Silver Trim
  for (const [cy, ch, col, mat] of [
    [FLOOR1 + 12, 2, PAL.heartwood, undefined],
    [FLOOR2 - 2, 3, PAL.heartwood, undefined],
    [FLOOR2 + 1, 1, PAL.moonSilver, MAT_METAL],
    [PLATE - 3, 3, PAL.heartwood, undefined],
  ]) {
    g.box(A - 2, cy, C - 2, B + 2, cy + ch - 1, C + 1, col, mat);
    g.box(A - 2, cy, D - 1, B + 2, cy + ch - 1, D + 2, col, mat);
    g.box(A - 2, cy, C - 2, A + 1, cy + ch - 1, D + 2, col, mat);
    g.box(B - 1, cy, C - 2, B + 2, cy + ch - 1, D + 2, col, mat);
  }

  const frontStamp = wallFrame(g, 'front', D);
  const rearStamp = wallFrame(g, 'rear', C);
  const leftStamp = wallFrame(g, 'left', A);
  const rightStamp = wallFrame(g, 'right', B);
  for (const bx of [A + 8, MID_X - 24, MID_X + 24, B - 8]) {
    steppedPier(frontStamp, { center: bx, base: GRADE + 2, spring: PLATE - 3, half: 3, stone: PAL.heartwood, trim: PAL.mossQuoin });
    steppedPier(rearStamp, { center: bx, base: GRADE + 2, spring: PLATE - 3, half: 3, stone: PAL.heartwood, trim: PAL.mossQuoin });
  }
  for (const bz of [C + 10, Math.floor((C + D) / 2), D - 10]) {
    steppedPier(leftStamp, { center: bz, base: GRADE + 2, spring: PLATE - 3, half: 3, stone: PAL.heartwood, trim: PAL.mossQuoin });
    steppedPier(rightStamp, { center: bz, base: GRADE + 2, spring: PLATE - 3, half: 3, stone: PAL.heartwood, trim: PAL.mossQuoin });
  }

  // =========================================================================
  // 3. FRONT (+Z) VINE-ARCH RATTAN TEA VERANDA, HERB BUNDLES & BANNERS
  // =========================================================================
  const doorHalf = 15;
  const doorH = 38;
  g.clear(MID_X - doorHalf, FLOOR1, D - 5, MID_X + doorHalf, FLOOR1 + doorH, D + 3);
  archRing(frontStamp, {
    center: MID_X,
    spring: FLOOR1 + doorH - 13,
    radius: doorHalf,
    thickness: 3,
    depth: 3,
    stone: PAL.heartwood,
    joint: PAL.barkDark,
    key: PAL.moonSilver,
  });

  // Elevated cedar & rattan veranda deck (z = D+1..D+20) + approach steps
  g.box(A + 8, GRADE + 1, D + 1, B - 8, FLOOR1 - 1, D + 20, PAL.teaPlank);
  for (let s = 0; s < 3; s += 1) {
    g.box(MID_X - 18, GRADE + 1, D + 21 + s * 2, MID_X + 18, FLOOR1 - 1 - s, D + 22 + s * 2, PAL.mossQuoin);
  }
  // Living heartwood vine-arch veranda columns & curved leaf-tile awning roof
  for (const px of [A + 12, MID_X - 22, MID_X + 22, B - 12]) {
    g.box(px - 2, FLOOR1, D + 17, px + 2, FLOOR2 - 6, D + 20, PAL.heartwood);
    g.box(px - 3, FLOOR2 - 10, D + 16, px + 3, FLOOR2 - 6, D + 21, PAL.canopyLeaf);
    g.box(px - 2, FLOOR2 - 9, D + 21, px + 2, FLOOR2 - 7, D + 22, PAL.orchidVine);
  }
  // Veranda woven rattan balustrades & outdoor tea seating
  g.box(A + 12, FLOOR1, D + 18, MID_X - 22, FLOOR1 + 9, D + 20, PAL.rattan);
  g.box(MID_X + 22, FLOOR1, D + 18, B - 12, FLOOR1 + 9, D + 20, PAL.rattan);
  g.box(A + 18, FLOOR1, D + 6, A + 34, FLOOR1 + 7, D + 14, PAL.rattan);
  g.box(A + 23, FLOOR1 + 8, D + 8, A + 29, FLOOR1 + 11, D + 12, PAL.copperCap, MAT_METAL);
  // Sloped curved leaf-tile veranda canopy roof
  for (let j = 0; j <= 20; j += 1) {
    const ry = FLOOR2 - 6 + Math.floor((20 - j) / 2);
    g.box(A + 6, ry, D + 1 + j, B - 6, ry + 2, D + 1 + j, j % 3 === 0 ? PAL.canopyLeaf : PAL.mossyRoof);
  }
  // Hanging dried herb bundles & starlight jade lanterns under front veranda eaves
  for (const hx of [A + 22, A + 34, B - 34, B - 22]) {
    drawHerbBundle(g, hx, FLOOR2 - 7, D + 15);
  }
  drawJadeLantern(g, MID_X, FLOOR2 - 7, D + 16);
  drawJadeLantern(g, MID_X - 22, FLOOR2 - 7, D + 16);
  drawJadeLantern(g, MID_X + 22, FLOOR2 - 7, D + 16);

  // 4 Concord Emerald Bough Silk Tea Banners (`clothParts`, all `pin: 'top'` strictly!)
  const bannerDefs = [
    { vx: A + 18, vy: FLOOR2 - 14, vz: D + 21.2, w: 0.56, h: 1.25, tint: 0x277d65, ph: 0.3 },
    { vx: B - 18, vy: FLOOR2 - 14, vz: D + 21.2, w: 0.56, h: 1.25, tint: 0x277d65, ph: 1.4 },
    { vx: MID_X - 24, vy: PLATE - 14, vz: D + 3.2, w: 0.52, h: 1.25, tint: 0xd8b4fe, ph: 2.5 },
    { vx: MID_X + 24, vy: PLATE - 14, vz: D + 3.2, w: 0.52, h: 1.25, tint: 0xd8b4fe, ph: 3.6 },
  ];
  for (const bd of bannerDefs) {
    const [wx, wy, wz] = vxToWorld(bd.vx, bd.vy, bd.vz);
    clothParts.push({
      position: [wx, wy, wz],
      size: [bd.w, bd.h],
      rotation: [0, 0, 0],
      tint: bd.tint,
      pin: 'top',
      amplitude: 0.065,
      phase: bd.ph,
    });
  }

  // =========================================================================
  // 4. WEST (-X) CHARCOAL TEA-BOILING HEARTH & TRUE VERTICAL FLUE + COPPER CAP
  // =========================================================================
  // Weathered mossy stone & heartwood hearth stack (x = 18..A+2, z = 60..82)
  g.box(18, 0, 60, A + 2, FLOOR1 + 26, 82, PAL.mossQuoin);
  g.box(17, FLOOR1, 59, A + 2, FLOOR1 + 5, 83, PAL.rootStone);
  g.box(20, FLOOR1 + 27, 62, A, FLOOR2 + 16, 80, PAL.teaStone);
  // Chimney flue rising cleanly above leaf-tile roof to sculpted copper chimney cap (y = 148)
  g.box(21, FLOOR2 + 17, 65, 31, 144, 77, PAL.mossQuoin);
  g.box(20, 144, 64, 32, 148, 78, PAL.copperCap, MAT_METAL);
  // Interior charcoal tea-boiling firebox opening facing +X + glowing coals + copper kettle
  g.clear(23, FLOOR1 + 5, 66, A + 6, FLOOR1 + 19, 76);
  g.box(23, FLOOR1 + 4, 67, 34, FLOOR1 + 6, 75, PAL.hearthGlow, MAT_LAMP);
  g.box(A, FLOOR1 + 7, 69, A + 4, FLOOR1 + 11, 73, PAL.copperCap, MAT_METAL);
  // TRUE UNINTERRUPTED HOLLOW VERTICAL THROUGH-FLUE from firebox straight to open copper cap!
  g.clear(23, FLOOR1 + 7, 68, 29, 150, 74);

  // =========================================================================
  // 5. EAST (+X) VINE-TRELLIS PERGOLA & DRY SPRING TEA-RINSING BASIN (0 WATER)
  // =========================================================================
  const epX1 = 184;
  const epZ0 = 42;
  const epZ1 = 112;
  g.box(B + 1, GRADE + 1, epZ0, epX1, FLOOR1 - 1, epZ1, PAL.teaPlank);
  for (const pz of [epZ0 + 4, 77, epZ1 - 4]) {
    g.box(epX1 - 4, FLOOR1, pz - 1, epX1 - 2, FLOOR2 - 8, pz + 1, PAL.heartwood);
  }
  for (let j = 0; j <= epX1 - B + 2; j += 1) {
    const ry = FLOOR2 - 9 + Math.floor(j / 2);
    g.box(epX1 + 1 - j, ry, epZ0 - 2, epX1 + 1 - j, ry + 2, epZ1 + 2, j % 3 === 0 ? PAL.canopyLeaf : PAL.mossyRoof);
  }
  // Vine blossom trim along East pergola eaves + rattan tea lounge set
  g.box(epX1 - 2, FLOOR2 - 11, epZ0 + 12, epX1, FLOOR2 - 8, epZ0 + 26, PAL.orchidVine);
  g.box(B + 6, FLOOR1, epZ0 + 14, B + 20, FLOOR1 + 7, epZ0 + 34, PAL.rattan);

  // Dry-Masonry Spring-Fed Tea-Rinsing Stone Trough (ZERO baked static water voxels!)
  // Outer stone rim: x = 164..178, y = 17..26, z = 88..106
  // Inner empty dry cavity: x = 166..176, y = 20..26, z = 90..104
  g.box(164, GRADE + 1, 88, 178, GRADE + 10, 106, PAL.rootStone);
  g.box(163, GRADE + 9, 87, 179, GRADE + 10, 107, PAL.mossQuoin);
  g.clear(166, GRADE + 4, 90, 176, GRADE + 12, 104);
  // Moon-silver & bamboo spring water spout above dry basin cavity
  g.box(B + 1, GRADE + 14, 96, 168, GRADE + 15, 98, PAL.moonSilver, MAT_METAL);
  g.box(163, GRADE + 10, 87, 167, GRADE + 12, 91, PAL.mossBright);

  // =========================================================================
  // 6. REAR (-Z) HERBAL ALCOVE HOOD & CURVED EMERALD LEAF-TILE ROOF
  // =========================================================================
  // Rear herb-drying bay window & mossy leaf hood for strong North (-Z) relief
  g.box(MID_X - 24, FLOOR1 + 8, C - 8, MID_X + 24, FLOOR1 + 14, C - 1, PAL.heartwood);
  g.box(MID_X - 22, FLOOR1 + 14, C - 7, MID_X + 22, FLOOR1 + 16, C - 2, PAL.mossBright);
  g.box(MID_X - 18, FLOOR1 + 16, C - 6, MID_X + 18, FLOOR1 + 18, C - 3, PAL.orchidVine);
  for (let j = 0; j <= 10; j += 1) {
    const ry = FLOOR2 - 12 + Math.floor(j / 2);
    g.box(MID_X - 28, ry, C - 11 + j, MID_X + 28, ry + 2, C - 11 + j, j % 2 === 0 ? PAL.canopyLeaf : PAL.mossyRoof);
  }
  drawHerbBundle(g, MID_X - 14, FLOOR2 - 13, C - 8);
  drawHerbBundle(g, MID_X + 14, FLOOR2 - 13, C - 8);

  // Hipped-Gable Curved Emerald Leaf-Tile Pavilion Roof
  lockRoof(g, {
    x0: A - 2,
    x1: B + 2,
    z0: C - 2,
    z1: D + 2,
    plate: PLATE,
    rise: RISE,
    hip: true,
    cover: PAL.mossyRoof,
    wall: PAL.heartwood,
    over: 8,
  });
  // Layered bright-moss leaf accents along eaves & moon-silver botanical finial spire
  g.box(A - 8, PLATE, D + 7, B + 8, PLATE + 2, D + 9, PAL.canopyLeaf);
  g.box(A - 8, PLATE, C - 9, B + 8, PLATE + 2, C - 7, PAL.canopyLeaf);
  g.box(MID_X - 16, RIDGE_Y, Math.floor((C + D) / 2) - 1, MID_X + 16, RIDGE_Y + 2, Math.floor((C + D) / 2) + 1, PAL.moonSilver, MAT_METAL);
  g.box(MID_X - 2, RIDGE_Y + 2, Math.floor((C + D) / 2) - 2, MID_X + 2, RIDGE_Y + 6, Math.floor((C + D) / 2) + 2, PAL.copperCap, MAT_METAL);
  g.box(MID_X, RIDGE_Y + 7, Math.floor((C + D) / 2), MID_X, RIDGE_Y + 13, Math.floor((C + D) / 2), PAL.moonSilver, MAT_METAL);

  // =========================================================================
  // 7. MOON-SILVER LATTICE WINDOWS (`glassPanes`) & 2-STORY WALKABLE INTERIOR
  // =========================================================================
  addElvenWindowZ(g, A + 16, A + 32, FLOOR1 + 16, FLOOR1 + 36, D, 1, glassPanes);
  addElvenWindowZ(g, B - 32, B - 16, FLOOR1 + 16, FLOOR1 + 36, D, 1, glassPanes);
  addElvenWindowZ(g, A + 16, A + 32, FLOOR2 + 8, FLOOR2 + 28, D, 1, glassPanes);
  addElvenWindowZ(g, MID_X - 9, MID_X + 9, FLOOR2 + 8, FLOOR2 + 28, D, 1, glassPanes);
  addElvenWindowZ(g, B - 32, B - 16, FLOOR2 + 8, FLOOR2 + 28, D, 1, glassPanes);

  addElvenWindowZ(g, A + 16, A + 32, FLOOR1 + 16, FLOOR1 + 36, C, -1, glassPanes);
  addElvenWindowZ(g, B - 32, B - 16, FLOOR1 + 16, FLOOR1 + 36, C, -1, glassPanes);
  addElvenWindowZ(g, A + 16, A + 32, FLOOR2 + 8, FLOOR2 + 28, C, -1, glassPanes);
  addElvenWindowZ(g, MID_X - 9, MID_X + 9, FLOOR2 + 8, FLOOR2 + 28, C, -1, glassPanes);
  addElvenWindowZ(g, B - 32, B - 16, FLOOR2 + 8, FLOOR2 + 28, C, -1, glassPanes);

  addElvenWindowX(g, C + 14, C + 28, FLOOR1 + 16, FLOOR1 + 36, A, -1, glassPanes);
  addElvenWindowX(g, D - 28, D - 14, FLOOR1 + 16, FLOOR1 + 36, A, -1, glassPanes);
  addElvenWindowX(g, C + 16, C + 30, FLOOR2 + 8, FLOOR2 + 28, A, -1, glassPanes);
  addElvenWindowX(g, D - 30, D - 16, FLOOR2 + 8, FLOOR2 + 28, A, -1, glassPanes);

  addElvenWindowX(g, C + 16, C + 30, FLOOR2 + 8, FLOOR2 + 28, B, 1, glassPanes);
  addElvenWindowX(g, D - 30, D - 16, FLOOR2 + 8, FLOOR2 + 28, B, 1, glassPanes);

  // 1F Interior Herb Apothecary Shelves, Low Tea Table & Solid 15-Step Cedar Staircase
  g.box(A + 12, FLOOR1, C + 8, A + 46, FLOOR1 + 22, C + 16, PAL.heartwood);
  g.box(A + 14, FLOOR1 + 6, C + 9, A + 44, FLOOR1 + 18, C + 15, PAL.herbDried);
  g.box(MID_X - 10, FLOOR1, 70, MID_X + 10, FLOOR1 + 8, 86, PAL.teaPlank);
  g.box(MID_X - 2, FLOOR1 + 9, 76, MID_X + 2, FLOOR1 + 12, 80, PAL.copperCap, MAT_METAL);

  const stX0 = B - 22;
  const stX1 = B - 8;
  g.clear(stX0 - 1, FLOOR2 - 1, C + 40, stX1 + 1, FLOOR2 + 2, D - 10);
  for (let i = 0; i < 15; i += 1) {
    const sy = FLOOR1 + Math.floor(((i + 1) * (FLOOR2 - FLOOR1)) / 15);
    const sz0 = D - 14 - i * 2;
    g.box(stX0, FLOOR1, sz0, stX1, sy, sz0 + 1, PAL.teaPlank);
  }
  drawJadeLantern(g, MID_X, PLATE - 4, Math.floor((C + D) / 2));

  return { g, glassPanes, clothParts };
}

function _s2w6BaseBuild(id = entryId, ctx = {}) {
  const { g, glassPanes, clothParts } = buildCanopyHerbTeaHouseVoxels();
  ctx.inspectGrid?.(g, 'root');
  const h = finish(id, g, ctx, {
    spec,
    facadePlan,
    interiorMeta,
    interiorMode: 'procedural',
    groundOffsetY: 0,
    glassPanes,
    clothParts,
    kineticParts: [],
    kineticMetadata: KINETIC_METADATA,
  });

  for (let bi = 0; bi < h.object3D.buffers.length; bi += 1) {
    const buf = h.object3D.buffers[bi];
    for (let i = 1; i < buf.positions.length; i += 3) {
      buf.positions[i] += ORIGIN_Y;
    }
    if (buf.bounds?.min && buf.bounds?.max) {
      buf.bounds.min.y = +(buf.bounds.min.y + ORIGIN_Y).toFixed(4);
      buf.bounds.max.y = +(buf.bounds.max.y + ORIGIN_Y).toFixed(4);
    }
  }
  h.groundOffsetY = 0;
  h.bounds.min.y = +(h.bounds.min.y + ORIGIN_Y).toFixed(4);
  h.bounds.max.y = +(h.bounds.max.y + ORIGIN_Y).toFixed(4);
  h.object3D.bounds = h.bounds;
  h.spec = spec;
  h.facadePlan = facadePlan;
  h.interiorMeta = interiorMeta;
  h.kineticParts = [];
  h.kineticMetadata = KINETIC_METADATA;
  return h;
}

// [s2w6-upgrade] Pure-data Wave 6 interface upgrade (zero geometry rewrite)
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":4.8125},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":3.9125},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":4.8125},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-1.1222,"y":0,"z":0.1406},"yaw":3.1416},"contactLocal":{"position":{"x":-1.1222,"y":0,"z":-0.6094},"yaw":3.1416},"exitLocal":{"position":{"x":-1.1222,"y":0,"z":0.1406},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.1222,"y":0,"z":-0.0312},"yaw":3.1416},"contactLocal":{"position":{"x":1.1222,"y":0,"z":-0.7312},"yaw":3.1416},"exitLocal":{"position":{"x":1.1222,"y":0,"z":-0.0312},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}},{"id":"sock_basin_water_draw","kind":"water","approachLocal":{"position":{"x":0,"y":0.6,"z":3.7125},"yaw":3.1416},"contactLocal":{"position":{"x":0,"y":0.6,"z":2.8625},"yaw":3.1416},"exitLocal":{"position":{"x":0,"y":0.6,"z":3.7125},"yaw":6.2832}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,3.9125]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-1.1222,0,-0.6094],"domain":"cooking"},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.1222,0,-0.7312],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]},{"id":"basin_water_draw","kind":"water","socket":"sock_basin_water_draw","at":[0,0.6,2.8625]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.4876,10.3,8.925],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.2743,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_hearth_hall","floorId":0,"kind":"hall","x":-1.9494,"z":0,"hx":2.1119,"hz":3.0875,"floorY":0,"ceiling":3.25},{"roomId":"f0_pantry_store","floorId":0,"kind":"storage","x":2.1519,"z":0,"hx":1.9094,"hz":3.0875,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_hearth_hall","to":"f0_pantry_store","points":[[-0.8934,0,0],[1.1972,0,0]]}],"targets":[{"id":"target_f0_hearth_hall","kind":"room","at":[-1.9494,0,0]},{"id":"target_f0_pantry_store","kind":"room","at":[2.1519,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_hearth_hall"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_hearth_hall","floorId":0,"kind":"hall","x":-2.2743,"z":0,"hx":1.787,"hz":3.0875,"floorY":0,"ceiling":3.25},{"roomId":"f0_pantry_store","floorId":0,"kind":"storage","x":1.827,"z":0,"hx":2.2344,"hz":3.0875,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_hearth_hall","to":"f0_pantry_store","points":[[-1.3808,0,0],[0.7098,0,0]]}],"targets":[{"id":"target_f0_hearth_hall","kind":"room","at":[-2.2743,0,0]},{"id":"target_f0_pantry_store","kind":"room","at":[1.827,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_hearth_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
export const fluidContainers = Object.freeze([{"id":"c3_eb_bld_canopy_herb_tea_house_basin","closedShell":true,"initialMass":0,"capacityL":240,"spillRimY":0.75,"allowedKinds":["water"],"ports":[{"id":"c3_eb_bld_canopy_herb_tea_house_basin_open_top","kind":"open_top","localPos":{"x":0,"y":0.75,"z":0},"normal":{"x":0,"y":1,"z":0},"radiusM":0.65}]}]);
export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _s2w6BaseBuild(...args);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altPlan = (layout?.planId === 'plan_alt') || (Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'plan' && s?.variantId === 'plan_alt'));
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'finish_trim' && s?.variantId === 'trim_weathered');
    if (altPlan || altTrim) {
      const bufs = Array.isArray(handle.object3D?.buffers) && handle.object3D.buffers.length
        ? handle.object3D.buffers
        : Array.isArray(handle.buffers) && handle.buffers.length
          ? handle.buffers
          : (handle.object3D?.children ?? []).flatMap((c) => c?.buffers ?? []);
      for (const b of bufs) {
        if (b?.colors && b.colors.length >= 3) {
          const rMul = (altTrim ? 0.94 : 1.0) * (altPlan ? 0.97 : 1.0);
          const gMul = (altTrim ? 0.96 : 1.0) * (altPlan ? 0.99 : 1.0);
          const bMul = (altTrim ? 1.02 : 1.0) * (altPlan ? 0.95 : 1.0);
          b.colors[0] = Math.max(0, Math.min(1, b.colors[0] * rMul));
          b.colors[1] = Math.max(0, Math.min(1, b.colors[1] * gMul));
          b.colors[2] = Math.max(0, Math.min(1, b.colors[2] * bMul));
          break;
        }
      }
    }
    const prevMeta = (handle.interiorMeta && typeof handle.interiorMeta === 'object') ? handle.interiorMeta : {};
    const floors = Array.isArray(prevMeta.floors) && prevMeta.floors.length ? prevMeta.floors : _S2W6_FLOORS;
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: 'enterable' });
    handle.roomKit = roomKit;
    handle.atomicSpec = atomicSpec;
    if (Array.isArray(handle.glassPanes) && handle.glassPanes.length) {
      handle.glassPanes = handle.glassPanes.map((gp) => {
        const rawP = Array.isArray(gp.position) ? gp.position : (Array.isArray(gp.pos) ? gp.pos : (Array.isArray(gp.center) ? gp.center : (Array.isArray(gp.origin) ? gp.origin : (Number.isFinite(gp.cx) && Number.isFinite(gp.cy) && Number.isFinite(gp.cz) ? [gp.cx, gp.cy, gp.cz] : (Number.isFinite(gp.x) && Number.isFinite(gp.y) && Number.isFinite(gp.z) ? [gp.x, gp.y, gp.z] : [0, 1.5, 0])))));
        const pos = [0, 1, 2].map((i) => (Number.isFinite(rawP[i]) ? rawP[i] : (i === 1 ? 1.5 : 0)));
        const nrm = Array.isArray(gp.normal) && gp.normal.length >= 3 ? gp.normal : null;
        const s3 = Array.isArray(gp.size) && gp.size.length === 3 ? gp.size : null;
        const yaw = typeof gp.rotationY === 'number' ? gp.rotationY : (typeof gp.rotY === 'number' ? gp.rotY : (gp.axis === 'x' ? Math.PI / 2 : (nrm && (nrm[0] || nrm[2]) ? Math.atan2(nrm[0], nrm[2]) : (s3 && s3[0] <= s3[1] && s3[0] <= s3[2] ? Math.PI / 2 : 0))));
        const rawR = Array.isArray(gp.rotation) ? gp.rotation : (Array.isArray(gp.rot) ? gp.rot : [0, yaw, 0]);
        const rot = [0, 1, 2].map((i) => (Number.isFinite(rawR[i]) ? rawR[i] : 0));
        const sz = Array.isArray(gp.size) && gp.size.length === 2 ? gp.size : (s3 ? (s3[2] <= s3[0] && s3[2] <= s3[1] ? [s3[0], s3[1]] : (s3[0] <= s3[1] && s3[0] <= s3[2] ? [s3[2], s3[1]] : [s3[0], s3[2]])) : [gp.w ?? gp.width ?? 0.5, gp.h ?? gp.height ?? 0.7]);
        const tint = typeof gp.tint === 'number' && Number.isFinite(gp.tint) ? gp.tint : (typeof gp.color === 'number' && Number.isFinite(gp.color) ? gp.color : 0x8ea4a8);
        return gp.opacity !== undefined ? { position: pos, rotation: rot, size: sz, tint, opacity: gp.opacity } : { position: pos, rotation: rot, size: sz, tint };
      });
    }
    if (Array.isArray(handle.clothParts) && handle.clothParts.length) {
      handle.clothParts = handle.clothParts.map((cp) => {
        const rawP = Array.isArray(cp.position) ? cp.position : (Array.isArray(cp.pos) ? cp.pos : (Array.isArray(cp.center) ? cp.center : (Array.isArray(cp.origin) ? cp.origin : (Number.isFinite(cp.cx) && Number.isFinite(cp.cy) && Number.isFinite(cp.cz) ? [cp.cx, cp.cy, cp.cz] : (Number.isFinite(cp.x) && Number.isFinite(cp.y) && Number.isFinite(cp.z) ? [cp.x, cp.y, cp.z] : [0, 2.0, 0])))));
        const pos = [0, 1, 2].map((i) => (Number.isFinite(rawP[i]) ? rawP[i] : (i === 1 ? 2.0 : 0)));
        const nrm = Array.isArray(cp.normal) && cp.normal.length >= 3 ? cp.normal : null;
        const s3 = Array.isArray(cp.size) && cp.size.length === 3 ? cp.size : null;
        const yaw = typeof cp.rotationY === 'number' ? cp.rotationY : (typeof cp.rotY === 'number' ? cp.rotY : (cp.axis === 'x' ? Math.PI / 2 : (nrm && (nrm[0] || nrm[2]) ? Math.atan2(nrm[0], nrm[2]) : (s3 && s3[0] <= s3[1] && s3[0] <= s3[2] ? Math.PI / 2 : 0))));
        const rawR = Array.isArray(cp.rotation) ? cp.rotation : (Array.isArray(cp.rot) ? cp.rot : [0, yaw, 0]);
        const rot = [0, 1, 2].map((i) => (Number.isFinite(rawR[i]) ? rawR[i] : 0));
        const sz = Array.isArray(cp.size) && cp.size.length === 2 ? cp.size : (s3 ? (s3[2] <= s3[0] && s3[2] <= s3[1] ? [s3[0], s3[1]] : (s3[0] <= s3[1] && s3[0] <= s3[2] ? [s3[2], s3[1]] : [s3[0], s3[2]])) : [cp.w ?? cp.width ?? 0.45, cp.h ?? cp.height ?? 1.1]);
        const tint = typeof cp.tint === 'number' && Number.isFinite(cp.tint) ? cp.tint : (typeof cp.color === 'number' && Number.isFinite(cp.color) ? cp.color : 0x8b3a2e);
        const out = { position: pos, rotation: rot, size: sz, tint };
        const pin = cp.pin ?? cp.pinnedEdge;
        if (pin === 'top' || pin === 'left') out.pin = pin;
        if (typeof cp.amplitude === 'number' && Number.isFinite(cp.amplitude)) out.amplitude = cp.amplitude;
        if (typeof cp.phase === 'number' && Number.isFinite(cp.phase)) out.phase = cp.phase;
        return out;
      });
    }
    handle.interactionSockets = interactionSockets;
    handle.furnishingMeta = Object.freeze({ ...(handle.furnishingMeta && typeof handle.furnishingMeta === 'object' ? handle.furnishingMeta : {}), interactionSockets });
    if (Array.isArray(handle.kineticParts) && handle.kineticParts.length) {
      const childNames = new Set((handle.object3D?.children ?? []).map((c) => c?.name).filter(Boolean));
      const validModes = new Set(['rotate', 'oscillate', 'clock', 'gear', 'actuator', 'wind']);
      const validK = handle.kineticParts.filter((p) => p && typeof p.node === 'string' && validModes.has(p.mode) && childNames.has(p.node));
      if (validK.length !== handle.kineticParts.length) {
        handle.kineticMetadata = handle.kineticMetadata ?? handle.kineticParts;
        handle.kineticParts = validK;
      }
    } else if (!Array.isArray(handle.kineticParts)) {
      handle.kineticParts = kineticParts;
    }
    handle.fluidContainers = fluidContainers;
    delete handle.waterLayout;
    delete handle.waterFeatures;
  }
  return handle;
}
export const buildVisual = build;
