/**
 * @file src/content/packs/biomes/ancient_ruins_and_shrines/la30_run_moss_roof_prayer_pavilion.js
 * LA30 Seat 5 Standalone Architectural Module:
 * `c10_run_moss_roof_prayer_pavilion` - 苔顶古祈祷石亭遗迹 (Woodland Moss-Roof Prayer Pavilion).
 *
 * Ancient woodland folk-shrine stone-and-cedar prayer pavilion ruin featuring:
 *  1. Deep solid bluestone foundation (`GRADE = 16`, `minY = -1.0m`), zero-error LOD0/LOD1
 *     direct buffer Y-shift (`groundOffsetY = 0`), mossy flagstone approach terrace, and a
 *     carved 4-facade Sumeru bluestone pedestal (`FLOOR1 = 24`) with front & rear stone stairs.
 *  2. Six stout weathered cedar pillars with dougong corbel brackets, carved stone sanctuary
 *     alcove walls with recessed lattice shrine windows (`glassPanes`), arched walk-through
 *     portals (`2.25m` clear width), wooden ema prayer-plaque hanging racks, and a tiered
 *     clerestory roof thickly carpeted in layered emerald, forest, and lime moss cushions.
 *  3. East (+X) covered dry-masonry sacred ablution stone basin (ZERO baked static water voxels;
 *     empty carved stone cavity with bronze spout registered in `spec.waterBasin` and
 *     `interiorMeta.waterBasins`).
 *  4. West (-X) weathered stone eternal prayer hearth with glowing embers and an uninterrupted
 *     hollow vertical through-flue rising to a carved stone smoke-lantern chimney crown
 *     (registered in `facilities.hearths`), paired with a central bronze tripod incense altar.
 *  5. Four crimson-and-gold ritual prayer banners (`clothParts`, all `pin: 'top'`) and warm
 *     hanging paper lanterns (swaying descriptors in `kineticMetadata`, `kineticParts = []`).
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

export const entryId = 'c10_run_moss_roof_prayer_pavilion';

const VS = 1 / 16;
const DIM_X = 188;
const DIM_Y = 176;
const DIM_Z = 176;
const GRADE = 16;
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const A = 30;
const B = 150;
const C = 30;
const D = 126;
const MID_X = 90;
const FLOOR1 = 24;
const FLOOR2 = 68;
const PLATE = 102;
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

// Dry-masonry sacred ablution stone basin under East moss-shingle spring canopy (ZERO baked water voxels)
// Occupied footprint symmetric X: 14..172 (center 93), Z: 16..148 (center 82)
// Cavity voxel bounds: x = 158..168, y = 20..27, z = 68..88
const ABLUTION_BASIN = Object.freeze({
  id: 'shrine_sacred_ablution_basin',
  kind: 'dry_masonry_purification_basin',
  floorY: 0.25,
  rimY: 0.6875,
  waterLevelY: 0.5625,
  centerMeters: Object.freeze([4.375, 0.4688, -0.25]),
  sizeMeters: Object.freeze([0.625, 0.4375, 1.25]),
  boundsMeters: Object.freeze({
    minX: 4.0625,
    maxX: 4.6875,
    minY: 0.25,
    maxY: 0.6875,
    minZ: -0.875,
    maxZ: 0.375,
  }),
  inletMeters: Object.freeze({ x: 4.0, y: 0.9375, z: -0.25, width: 0.1875, direction: '+X' }),
  outletMeters: Object.freeze({ x: 4.75, y: 0.5625, z: -0.25, width: 0.1875, direction: '+X' }),
  bakedWaterVoxels: 0,
});

const FACILITIES = Object.freeze({
  hearths: Object.freeze([
    Object.freeze({
      id: 'west_eternal_prayer_hearth',
      roomId: 'moss_pavilion_sanctuary_1f',
      positionMeters: Object.freeze([-4.375, 0.875, -1.875]),
      flueExitMeters: Object.freeze([-4.375, 6.5, -1.875]),
      throughFlue: true,
    }),
  ]),
});

const KINETIC_METADATA = Object.freeze([
  Object.freeze({ id: 'shrine_paper_lantern_front_west', kind: 'swaying_paper_lantern', pivotMeters: [-2.125, 3.0, 2.75], axis: 'z', amplitudeDeg: 5.0 }),
  Object.freeze({ id: 'shrine_paper_lantern_front_east', kind: 'swaying_paper_lantern', pivotMeters: [2.125, 3.0, 2.75], axis: 'z', amplitudeDeg: 5.0 }),
  Object.freeze({ id: 'shrine_bronze_windchime_center', kind: 'swaying_bronze_chime', pivotMeters: [0.0, 5.125, 2.75], axis: 'x', amplitudeDeg: 6.0 }),
  Object.freeze({ id: 'shrine_paper_lantern_rear_center', kind: 'swaying_paper_lantern', pivotMeters: [0.0, 3.0, -3.5], axis: 'x', amplitudeDeg: 4.5 }),
]);

export const spec = Object.freeze({
  id: entryId,
  name: '苔顶古祈祷石亭遗迹',
  nameEn: 'Woodland Moss-Roof Prayer Pavilion',
  lore: '须弥青石台基上六柱老雪松承托厚铺青苔的古石瓦重檐祈祷亭，檐下悬挂手写祈福木牌、朱金经幡与暖黄纸灯，西侧置贯通烟道长明石火塘，东檐设干砌净手圣水石盆。',
  category: 'building',
  baseClass: 'ArchitecturalMassingAndDecayBase',
  massingTopology: 'courtyard_compound',
  familyId: 'fam_c10_folk_wayshrines',
  appearanceSignature: 'four_post_timber_pavilion_lush_moss_hipped_roof',
  interactionPurpose: 'rest_and_hang_wooden_prayer_plaque',
  rarityTier: 2,
  stories: 1,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  minY: ORIGIN_Y,
  doorClearWidthM: 2.25,
  waterBasin: ABLUTION_BASIN,
  facilities: FACILITIES,
  tags: Object.freeze(['wilderness_shrine', 'folk_shrine', 'prayer_pavilion', 'moss_roof', 'ancient_ruin']),
});

export const interiorMeta = Object.freeze({
  interiorMode: 'procedural',
  floors: 1,
  walkable: true,
  storyHeightsMeters: Object.freeze([2.75]),
  doorBaseY: 0.5,
  doorClearanceMeters: Object.freeze({ width: 2.25, height: 2.375 }),
  waterBasins: Object.freeze([ABLUTION_BASIN]),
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
    doorHalf: 18,
    doorH: 38,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'moss_pavilion_sanctuary_1f',
      name: '覆苔古石祈祷亭正殿',
      floor: 1,
      boundsMeters: Object.freeze({ minX: -3.5, maxX: 3.5, minY: 0.5, maxY: 4.5, minZ: -2.75, maxZ: 2.25 }),
      features: Object.freeze(['须弥青石祭坛与青铜香鼎', '手写祈福木牌挂架', '西壁贯通烟道长明石火塘', '东檐干砌净手圣水石盆']),
    }),
  ]),
});

const PAL = Object.freeze({
  bluestoneDark: paint('ashlar', 0x4d545c),
  bluestone: paint('ashlar', 0x6c757e),
  bluestoneSlab: paint('ashlar', 0x88919a),
  sumeruTrim: paint('ashlar', 0xa9afb5),
  cobble: paint('tile', 0x5c635c),
  forestMoss: paint('plaster', 0x375f32),
  mossLush: paint('plaster', 0x5b8e3e),
  mossLime: paint('plaster', 0x7ba946),
  cedarDark: paint('timber', 0x523524),
  cedarWarm: paint('timber', 0x7d5336),
  plaqueWood: paint('timber', 0xd6b07a),
  shingleWood: paint('tile', 0x5a4838),
  shingleDark: paint('tile', 0x423428),
  crimsonSilk: paint('silk', 0xc62c35),
  bronze: paint('metal', 0x4d8c78),
  brass: paint('metal', 0xd5a13d),
  iron: paint('metal', 0x2f343a),
  lanternGlow: 0xffcf70,
  emberGlow: 0xff7c2e,
});

function vxToWorld(vx, vy, vz, centerX = 93, centerZ = 82) {
  return [
    Number(((vx - centerX) * VS).toFixed(4)),
    Number(((vy - GRADE) * VS).toFixed(4)),
    Number(((vz - centerZ) * VS).toFixed(4)),
  ];
}

function drawShrineLantern(g, cx, topY, cz) {
  g.box(cx, topY - 2, cz, cx, topY, cz, PAL.iron, MAT_METAL);
  g.box(cx - 2, topY - 3, cz - 2, cx + 2, topY - 3, cz + 2, PAL.cedarDark);
  g.box(cx - 2, topY - 8, cz - 2, cx + 2, topY - 4, cz + 2, PAL.lanternGlow, MAT_LAMP);
  g.box(cx - 2, topY - 9, cz - 2, cx + 2, topY - 9, cz + 2, PAL.cedarDark);
  g.box(cx, topY - 11, cz, cx, topY - 10, cz, PAL.crimsonSilk);
}

function addShrineWindowZ(g, x0, x1, y0, y1, wallZ, outDir, glassPanes) {
  const zIn = outDir > 0 ? wallZ - 4 : wallZ;
  const zOut = outDir > 0 ? wallZ : wallZ - 4;
  g.clear(x0 + 1, y0 + 1, zIn, x1 - 1, y1 - 1, zOut + (outDir > 0 ? 1 : -1));
  g.box(x0, y0, zIn, x0 + 1, y1, wallZ + outDir, PAL.cedarDark);
  g.box(x1 - 1, y0, zIn, x1, y1, wallZ + outDir, PAL.cedarDark);
  g.box(x0, y1 - 1, zIn, x1, y1, wallZ + outDir, PAL.cedarDark);
  const sillZ0 = outDir > 0 ? wallZ - 1 : wallZ - 3;
  const sillZ1 = outDir > 0 ? wallZ + 3 : wallZ + 1;
  g.box(x0 - 2, y0 - 2, sillZ0, x1 + 2, y0, sillZ1, PAL.sumeruTrim);
  g.box(x0 - 2, y1 + 1, sillZ0, x1 + 2, y1 + 3, sillZ1, PAL.cedarDark);
  const mullZ = wallZ - outDir;
  const midU = Math.floor((x0 + x1) * 0.5);
  const midY = Math.floor((y0 + y1) * 0.5);
  g.box(midU, y0 + 1, mullZ, midU, y1 - 1, mullZ, PAL.cedarWarm);
  g.box(x0 + 2, midY, mullZ, x1 - 2, midY, mullZ, PAL.cedarWarm);
  const paneZ = wallZ - outDir * 2;
  const [px, py, pz] = vxToWorld((x0 + x1) * 0.5, (y0 + y1) * 0.5, paneZ);
  glassPanes.push({
    position: [px, py, pz],
    size: [Number(((x1 - x0 - 2) * VS).toFixed(4)), Number(((y1 - y0 - 2) * VS).toFixed(4))],
    rotation: [0, 0, 0],
    tint: 0xebdcb8,
  });
}

function addShrineWindowX(g, z0, z1, y0, y1, wallX, outDir, glassPanes) {
  const xIn = outDir > 0 ? wallX - 4 : wallX;
  const xOut = outDir > 0 ? wallX : wallX - 4;
  g.clear(xIn, y0 + 1, z0 + 1, xOut + (outDir > 0 ? 1 : -1), y1 - 1, z1 - 1);
  g.box(xIn, y0, z0, wallX + outDir, y1, z0 + 1, PAL.cedarDark);
  g.box(xIn, y0, z1 - 1, wallX + outDir, y1, z1, PAL.cedarDark);
  g.box(xIn, y1 - 1, z0, wallX + outDir, y1, z1, PAL.cedarDark);
  const sillX0 = outDir > 0 ? wallX - 1 : wallX - 3;
  const sillX1 = outDir > 0 ? wallX + 3 : wallX + 1;
  g.box(sillX0, y0 - 2, z0 - 2, sillX1, y0, z1 + 2, PAL.sumeruTrim);
  g.box(sillX0, y1 + 1, z0 - 2, sillX1, y1 + 3, z1 + 2, PAL.cedarDark);
  const mullX = wallX - outDir;
  const midU = Math.floor((z0 + z1) * 0.5);
  const midY = Math.floor((y0 + y1) * 0.5);
  g.box(mullX, y0 + 1, midU, mullX, y1 - 1, midU, PAL.cedarWarm);
  g.box(mullX, midY, z0 + 2, mullX, midY, z1 - 2, PAL.cedarWarm);
  const paneX = wallX - outDir * 2;
  const [px, py, pz] = vxToWorld(paneX, (y0 + y1) * 0.5, (z0 + z1) * 0.5);
  glassPanes.push({
    position: [px, py, pz],
    size: [Number(((z1 - z0 - 2) * VS).toFixed(4)), Number(((y1 - y0 - 2) * VS).toFixed(4))],
    rotation: [0, 1.570796, 0],
    tint: 0xebdcb8,
  });
}

function drawEmaPlaqueRack(g, x0, x1, y0, z0) {
  // Cedar frame holding dangling wooden prayer plaques
  g.box(x0, y0, z0, x0 + 1, y0 + 20, z0 + 1, PAL.cedarDark);
  g.box(x1 - 1, y0, z0, x1, y0 + 20, z0 + 1, PAL.cedarDark);
  g.box(x0 - 2, y0 + 19, z0 - 2, x1 + 2, y0 + 21, z0 + 3, PAL.shingleDark);
  g.box(x0 - 1, y0 + 21, z0 - 1, x1 + 1, y0 + 22, z0 + 2, PAL.mossLush);
  for (const ry of [y0 + 7, y0 + 14]) {
    g.box(x0 + 1, ry, z0, x1 - 1, ry, z0 + 1, PAL.cedarWarm);
    for (let px = x0 + 3; px <= x1 - 4; px += 4) {
      g.box(px, ry - 4, z0, px + 2, ry - 1, z0 + 1, PAL.plaqueWood);
    }
  }
}

function buildMossRoofPrayerPavilionVoxels() {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const PAL_MAT = new Map([
    [PAL.bluestoneDark, 'ashlar'],
    [PAL.bluestone, 'ashlar'],
    [PAL.bluestoneSlab, 'ashlar'],
    [PAL.sumeruTrim, 'ashlar'],
    [PAL.cobble, 'tile'],
    [PAL.forestMoss, 'foliage'],
    [PAL.mossLush, 'foliage'],
    [PAL.mossLime, 'foliage'],
    [PAL.cedarDark, 'timber'],
    [PAL.cedarWarm, 'timber'],
    [PAL.plaqueWood, 'timber'],
    [PAL.shingleWood, 'tile'],
    [PAL.shingleDark, 'tile'],
    [PAL.crimsonSilk, 'silk'],
    [PAL.bronze, 'brass'],
    [PAL.brass, 'brass'],
    [PAL.iron, 'forged_metal'],
    [PAL.lanternGlow, MAT_LAMP],
    [PAL.emberGlow, MAT_LAMP],
  ]);
  const _origBox = g.box.bind(g);
  g.box = (x0, y0, z0, x1, y1, z1, color, key) =>
    _origBox(x0, y0, z0, x1, y1, z1, color, key ?? PAL_MAT.get(color) ?? 'ashlar');
  const _origSet = g.set.bind(g);
  g.set = (x, y, z, color, key) =>
    _origSet(x, y, z, color, key ?? PAL_MAT.get(color) ?? 'ashlar');
  const glassPanes = [];
  const clothParts = [];

  // =========================================================================
  // 1. DEEP SOLID BLUESTONE FOUNDATION & CARVED 4-FACADE SUMERU PEDESTAL
  // =========================================================================
  // Continuous buried foundation pad (y = 0..GRADE-1) ensuring minY = -1.0m on slopes
  g.box(16, 0, 16, 172, GRADE - 1, 148, PAL.bluestoneDark);
  // Mossy woodland flagstone apron at grade
  g.box(16, GRADE, 16, 172, GRADE + 1, 148, PAL.forestMoss);
  g.box(22, GRADE + 1, 22, 166, GRADE + 2, 142, PAL.cobble);

  // Carved 4-Facade Bluestone Sumeru Pedestal (base y = 18..20, recessed waist 21..22, deck cap 23..24)
  g.box(A - 4, GRADE + 2, C - 4, B + 4, GRADE + 4, D + 4, PAL.bluestone);
  g.box(A - 1, GRADE + 5, C - 1, B + 1, GRADE + 6, D + 1, PAL.sumeruTrim);
  g.box(A - 3, GRADE + 7, C - 3, B + 3, FLOOR1, D + 3, PAL.bluestoneSlab);

  // Corner lotus quoins & waist pilasters on Sumeru pedestal
  for (const cx of [A - 4, B + 1]) {
    for (const cz of [C - 4, D + 1]) {
      g.box(cx, GRADE + 2, cz, cx + 3, FLOOR1, cz + 3, PAL.sumeruTrim);
    }
  }
  for (const px of [A + 22, B - 25]) {
    g.box(px, GRADE + 3, C - 5, px + 3, FLOOR1 - 1, C - 3, PAL.sumeruTrim);
    g.box(px, GRADE + 3, D + 3, px + 3, FLOOR1 - 1, D + 5, PAL.sumeruTrim);
  }
  // Front (+Z) & Rear (-Z) Wide Carved Stone Approach Steps
  for (let s = 0; s < 4; s += 1) {
    const sy = GRADE + 2 + s * 2;
    g.box(MID_X - 22, GRADE + 2, D + 4 + (3 - s) * 3, MID_X + 22, sy, D + 6 + (3 - s) * 3, PAL.sumeruTrim);
    g.box(MID_X - 22, GRADE + 2, C - 6 - (3 - s) * 3, MID_X + 22, sy, C - 4 - (3 - s) * 3, PAL.sumeruTrim);
  }
  // Moss cushions nestled along the stone pedestal corners
  g.box(A - 6, GRADE + 2, D + 2, A - 2, GRADE + 5, D + 6, PAL.mossLush);
  g.box(B + 2, GRADE + 2, D + 2, B + 6, GRADE + 5, D + 6, PAL.mossLush);
  g.box(A - 6, GRADE + 2, C - 6, A - 2, GRADE + 5, C - 2, PAL.mossLush);
  g.box(B + 2, GRADE + 2, C - 6, B + 6, GRADE + 5, C - 2, PAL.mossLush);

  // =========================================================================
  // 2. STONE-AND-CEDAR PRAYER PAVILION SANCTUARY & DOUGONG CORBEL COLONNADE
  // =========================================================================
  const IA = A + 6;
  const IB = B - 6;
  const IC = C + 6;
  const ID = D - 6;

  // Weathered bluestone lower sanctuary walls & warm cedar upper timber framing
  g.box(IA, FLOOR1 + 1, IC, IB, FLOOR1 + 20, ID, PAL.bluestone);
  g.box(IA, FLOOR1 + 21, IC, IB, FLOOR2 - 1, ID, PAL.bluestoneSlab);
  g.clear(IA + 5, FLOOR1 + 1, IC + 5, IB - 5, FLOOR2 - 2, ID - 5);

  // Wide Front (+Z) & Rear (-Z) Arched Sanctuary Portals (clear width 2.25m = 36 vx)
  const doorHalf = 18;
  const doorH = 38;
  g.clear(MID_X - doorHalf, FLOOR1 + 1, ID - 5, MID_X + doorHalf, FLOOR1 + doorH, ID + 4);
  g.clear(MID_X - doorHalf, FLOOR1 + 1, IC - 4, MID_X + doorHalf, FLOOR1 + doorH, IC + 5);
  const frontCoreStamp = wallFrame(g, 'front', ID);
  const rearCoreStamp = wallFrame(g, 'rear', IC);
  const leftCoreStamp = wallFrame(g, 'left', IA);
  const rightCoreStamp = wallFrame(g, 'right', IB);

  archRing(frontCoreStamp, {
    center: MID_X,
    spring: FLOOR1 + doorH - 14,
    radius: doorHalf,
    thickness: 3,
    depth: 3,
    stone: PAL.sumeruTrim,
    joint: PAL.bluestoneDark,
    key: PAL.brass,
  });
  archRing(rearCoreStamp, {
    center: MID_X,
    spring: FLOOR1 + doorH - 14,
    radius: doorHalf,
    thickness: 3,
    depth: 3,
    stone: PAL.sumeruTrim,
    joint: PAL.bluestoneDark,
    key: PAL.brass,
  });

  // Stepped Ancient Stone Sanctuary Buttress Pilasters on all 4 facades
  for (const bx of [IA + 8, IB - 8]) {
    steppedPier(frontCoreStamp, { center: bx, base: FLOOR1, spring: FLOOR2 - 2, half: 4, stone: PAL.bluestone, trim: PAL.sumeruTrim });
    steppedPier(rearCoreStamp, { center: bx, base: FLOOR1, spring: FLOOR2 - 2, half: 4, stone: PAL.bluestone, trim: PAL.sumeruTrim });
  }
  for (const bz of [IC + 12, 78, ID - 12]) {
    steppedPier(leftCoreStamp, { center: bz, base: FLOOR1, spring: FLOOR2 - 2, half: 4, stone: PAL.bluestone, trim: PAL.sumeruTrim });
    steppedPier(rightCoreStamp, { center: bz, base: FLOOR1, spring: FLOOR2 - 2, half: 4, stone: PAL.bluestone, trim: PAL.sumeruTrim });
  }

  // Six Stout Weathered Cedar Outer Pavilion Pillars + Stepped Dougong Corbel Brackets
  const pillarCoords = [
    [A, C],
    [B, C],
    [A, 78],
    [B, 78],
    [A, D],
    [B, D],
    [MID_X - 24, D],
    [MID_X + 24, D],
    [MID_X - 24, C],
    [MID_X + 24, C],
  ];
  for (const [px, pz] of pillarCoords) {
    g.box(px - 3, FLOOR1 + 1, pz - 3, px + 3, FLOOR1 + 4, pz + 3, PAL.sumeruTrim);
    g.box(px - 2, FLOOR1 + 5, pz - 2, px + 2, FLOOR2 - 2, pz + 2, PAL.cedarDark);
    // Stepped wooden dougong corbel brackets beneath lower eaves
    for (let t = 0; t < 3; t += 1) {
      const sp = 3 + t * 2;
      const by = FLOOR2 - 8 + t * 2;
      g.box(px - sp, by, pz - 2, px + sp, by + 1, pz + 2, PAL.cedarWarm);
      g.box(px - 2, by, pz - sp, px + 2, by + 1, pz + sp, PAL.cedarWarm);
    }
  }
  // Perimeter cedar ring-beams & lower mossy skirt eave
  g.box(A - 2, FLOOR2 - 4, C - 2, B + 2, FLOOR2 - 1, C + 2, PAL.cedarDark);
  g.box(A - 2, FLOOR2 - 4, D - 2, B + 2, FLOOR2 - 1, D + 2, PAL.cedarDark);
  g.box(A - 2, FLOOR2 - 4, C - 2, A + 2, FLOOR2 - 1, D + 2, PAL.cedarDark);
  g.box(B - 2, FLOOR2 - 4, C - 2, B + 2, FLOOR2 - 1, D + 2, PAL.cedarDark);
  for (let j = 0; j < 7; j += 1) {
    const ry = FLOOR2 - 1 + Math.floor(j / 2);
    const pad = 7 - j;
    const roofCol = j % 3 === 1 ? PAL.mossLush : PAL.shingleWood;
    g.box(A - pad, ry, C - pad, B + pad, ry + 1, C - pad + 2, roofCol);
    g.box(A - pad, ry, D + pad - 2, B + pad, ry + 1, D + pad, roofCol);
    g.box(A - pad, ry, C - pad, A - pad + 2, ry + 1, D + pad, roofCol);
    g.box(B + pad - 2, ry, C - pad, B + pad, ry + 1, D + pad, roofCol);
  }

  // Hanging Wooden Ema Prayer-Plaque Racks flanking the front portal
  drawEmaPlaqueRack(g, A + 8, MID_X - 26, FLOOR1 + 1, D - 1);
  drawEmaPlaqueRack(g, MID_X + 26, B - 8, FLOOR1 + 1, D - 1);

  // =========================================================================
  // 3. WEST (-X) ETERNAL PRAYER STONE HEARTH WITH TRUE HOLLOW THROUGH-FLUE
  // =========================================================================
  // Weathered bluestone hearth stack on West-Rear flank (x = 16..IA-1, z = 44..60)
  g.box(16, 0, 44, IA, FLOOR1 + 26, 60, PAL.bluestone);
  g.box(15, FLOOR1, 43, IA, FLOOR1 + 5, 61, PAL.sumeruTrim);
  g.box(18, FLOOR1 + 27, 46, IA - 2, FLOOR2 + 16, 58, PAL.bluestoneSlab);
  g.box(19, FLOOR2 + 17, 47, 29, 118, 57, PAL.bluestone);
  g.box(18, 117, 46, 30, 120, 58, PAL.sumeruTrim);
  // Moss tuft on stone chimney ledge
  g.box(18, FLOOR1 + 27, 45, 22, FLOOR1 + 29, 59, PAL.mossLush);
  // Arched firebox facing West + glowing eternal prayer embers
  g.clear(16, FLOOR1 + 6, 48, 27, FLOOR1 + 18, 56);
  g.box(19, FLOOR1 + 6, 49, 26, FLOOR1 + 8, 55, PAL.emberGlow, MAT_LAMP);
  // TRUE UNINTERRUPTED HOLLOW VERTICAL THROUGH-FLUE from firebox straight to open stone crown!
  g.clear(21, FLOOR1 + 9, 49, 27, 122, 55);

  // =========================================================================
  // 4. EAST (+X) DRY-MASONRY SACRED ABLUTION STONE BASIN (ZERO BAKED WATER!)
  // =========================================================================
  // Covered moss-tiled timber spring canopy over East purification basin (x = B+4..172, z = 62..94)
  g.box(B + 4, 0, 62, 172, GRADE - 1, 94, PAL.bluestoneDark);
  g.box(B + 4, GRADE, 62, 172, GRADE + 1, 94, PAL.cobble);
  for (const pz of [64, 92]) {
    g.box(168, GRADE + 2, pz - 1, 170, FLOOR2 - 12, pz + 1, PAL.cedarDark);
  }
  for (let j = 0; j <= 18; j += 1) {
    const ry = FLOOR2 - 13 + Math.floor(j / 2);
    const col = j % 3 === 0 ? PAL.mossLush : PAL.shingleDark;
    g.box(172 - j, ry, 60, 172 - j, ry + 1, 96, col);
  }
  // Carved Bluestone Purification Basin (outer x = 156..170, y = 17..27, z = 66..90)
  // Empty dry cavity: x = 158..168, y = 20..27, z = 68..88 (ZERO baked water voxels!)
  g.box(156, GRADE + 1, 66, 170, GRADE + 11, 90, PAL.bluestone);
  g.box(155, GRADE + 10, 65, 171, GRADE + 11, 91, PAL.sumeruTrim);
  g.clear(158, GRADE + 4, 68, 168, GRADE + 13, 88);
  // Bronze purification spring spout projecting above the dry basin cavity
  g.box(B + 1, GRADE + 14, 77, 160, GRADE + 15, 79, PAL.bronze, MAT_METAL);
  g.box(156, GRADE + 11, 65, 160, GRADE + 13, 68, PAL.mossLime);

  // =========================================================================
  // 5. UPPER CLERESTORY PAVILION & LUSH MOSS-CARPETED ANCIENT HIPPED ROOF
  // =========================================================================
  const UA = IA + 4;
  const UB = IB - 4;
  const UC = IC + 4;
  const UD = ID - 4;

  g.box(UA, FLOOR2, UC, UB, PLATE, UD, PAL.bluestoneSlab);
  g.clear(UA + 4, FLOOR2 + 1, UC + 4, UB - 4, PLATE - 2, UD - 4);
  for (const px of [UA, MID_X - 18, MID_X + 18, UB]) {
    g.box(px - 1, FLOOR2, UD - 1, px + 1, PLATE, UD + 1, PAL.cedarDark);
    g.box(px - 1, FLOOR2, UC - 1, px + 1, PLATE, UC + 1, PAL.cedarDark);
  }
  for (const pz of [UC, 78, UD]) {
    g.box(UA - 1, FLOOR2, pz - 1, UA + 1, PLATE, pz + 1, PAL.cedarDark);
    g.box(UB - 1, FLOOR2, pz - 1, UB + 1, PLATE, pz + 1, PAL.cedarDark);
  }

  // Ancient Shingle/Stone-Tile Hipped Roof Crowned with Thick Layered Woodland Moss
  lockRoof(g, {
    x0: UA - 2,
    x1: UB + 2,
    z0: UC - 2,
    z1: UD + 2,
    plate: PLATE,
    rise: RISE,
    hip: true,
    cover: PAL.shingleWood,
    wall: PAL.cedarDark,
    over: 8,
  });

  // Organic Multi-Tone Moss Blankets draped across the hipped roof slopes & ridge!
  for (let step = 0; step <= RISE; step += 2) {
    const shrink = Math.floor((step * 34) / RISE);
    const rx0 = UA - 8 + shrink;
    const rx1 = UB + 8 - shrink;
    const rz0 = UC - 8 + shrink;
    const rz1 = UD + 8 - shrink;
    const ry = PLATE + step + 1;
    if (rx1 - rx0 < 8 || rz1 - rz0 < 8) continue;
    const mCol = step % 6 === 0 ? PAL.mossLime : step % 4 === 0 ? PAL.mossLush : PAL.forestMoss;
    // Draped moss bands along all 4 hipped slopes
    g.box(rx0 + 4, ry, rz1 - 2, rx0 + Math.floor((rx1 - rx0) * 0.45), ry + 1, rz1, mCol);
    g.box(rx1 - Math.floor((rx1 - rx0) * 0.42), ry, rz0, rx1 - 4, ry + 1, rz0 + 2, mCol);
    g.box(rx0, ry, rz0 + 4, rx0 + 2, ry + 1, rz1 - 4, step % 4 === 0 ? PAL.mossLush : PAL.forestMoss);
    g.box(rx1 - 2, ry, rz0 + 6, rx1, ry + 1, rz1 - 6, step % 6 === 0 ? PAL.mossLime : PAL.mossLush);
  }
  // Thick mossy ridge crest & ancient bronze lotus temple finial
  g.box(MID_X - 16, RIDGE_Y, 76, MID_X + 16, RIDGE_Y + 3, 80, PAL.mossLush);
  g.box(MID_X - 3, RIDGE_Y + 2, 75, MID_X + 3, RIDGE_Y + 6, 81, PAL.bronze, MAT_METAL);
  g.box(MID_X - 1, RIDGE_Y + 7, 77, MID_X + 1, RIDGE_Y + 12, 79, PAL.brass, MAT_METAL);

  // =========================================================================
  // 6. RECESSED SHRINE WINDOWS (`glassPanes`), LANTERNS, BANNERS & ALTAR
  // =========================================================================
  addShrineWindowZ(g, IA + 18, IA + 32, FLOOR1 + 18, FLOOR1 + 36, ID, 1, glassPanes);
  addShrineWindowZ(g, IB - 32, IB - 18, FLOOR1 + 18, FLOOR1 + 36, ID, 1, glassPanes);
  addShrineWindowZ(g, IA + 18, IA + 32, FLOOR1 + 18, FLOOR1 + 36, IC, -1, glassPanes);
  addShrineWindowZ(g, IB - 32, IB - 18, FLOOR1 + 18, FLOOR1 + 36, IC, -1, glassPanes);
  addShrineWindowX(g, IC + 22, IC + 36, FLOOR1 + 18, FLOOR1 + 36, IA, -1, glassPanes);
  addShrineWindowX(g, ID - 36, ID - 22, FLOOR1 + 18, FLOOR1 + 36, IA, -1, glassPanes);
  addShrineWindowX(g, IC + 22, IC + 36, FLOOR1 + 18, FLOOR1 + 36, IB, 1, glassPanes);
  addShrineWindowX(g, ID - 36, ID - 22, FLOOR1 + 18, FLOOR1 + 36, IB, 1, glassPanes);
  // Upper Clerestory Shuttered Windows on all 4 facades
  addShrineWindowZ(g, UA + 16, UA + 30, FLOOR2 + 8, FLOOR2 + 24, UD, 1, glassPanes);
  addShrineWindowZ(g, MID_X - 7, MID_X + 7, FLOOR2 + 8, FLOOR2 + 24, UD, 1, glassPanes);
  addShrineWindowZ(g, UB - 30, UB - 16, FLOOR2 + 8, FLOOR2 + 24, UD, 1, glassPanes);
  addShrineWindowZ(g, UA + 16, UA + 30, FLOOR2 + 8, FLOOR2 + 24, UC, -1, glassPanes);
  addShrineWindowZ(g, MID_X - 7, MID_X + 7, FLOOR2 + 8, FLOOR2 + 24, UC, -1, glassPanes);
  addShrineWindowZ(g, UB - 30, UB - 16, FLOOR2 + 8, FLOOR2 + 24, UC, -1, glassPanes);
  addShrineWindowX(g, UC + 18, UC + 32, FLOOR2 + 8, FLOOR2 + 24, UA, -1, glassPanes);
  addShrineWindowX(g, UD - 32, UD - 18, FLOOR2 + 8, FLOOR2 + 24, UA, -1, glassPanes);
  addShrineWindowX(g, UC + 18, UC + 32, FLOOR2 + 8, FLOOR2 + 24, UB, 1, glassPanes);
  addShrineWindowX(g, UD - 32, UD - 18, FLOOR2 + 8, FLOOR2 + 24, UB, 1, glassPanes);

  // Warm Hanging Woodland Paper Lanterns beneath lower eaves
  for (const lx of [MID_X - 34, MID_X, MID_X + 34]) {
    drawShrineLantern(g, lx, FLOOR2 - 3, D + 4);
    drawShrineLantern(g, lx, FLOOR2 - 3, C - 4);
  }
  drawShrineLantern(g, A - 4, FLOOR2 - 3, 78);
  drawShrineLantern(g, B + 4, FLOOR2 - 3, 78);

  // 4 Crimson-and-Gold Ritual Prayer Banners (`clothParts`, all `pin: 'top'`)
  const bannerDefs = [
    { vx: MID_X - 28, vy: FLOOR2 - 14, vz: D + 4.2, w: 0.62, h: 1.45, tint: 0xb42e34, ph: 0.35 },
    { vx: MID_X + 28, vy: FLOOR2 - 14, vz: D + 4.2, w: 0.62, h: 1.45, tint: 0xc89238, ph: 1.95 },
    { vx: MID_X - 28, vy: FLOOR2 - 14, vz: C - 4.2, w: 0.62, h: 1.45, tint: 0xc89238, ph: 3.2 },
    { vx: MID_X + 28, vy: FLOOR2 - 14, vz: C - 4.2, w: 0.62, h: 1.45, tint: 0xb42e34, ph: 4.65 },
  ];
  for (const bd of bannerDefs) {
    const [wx, wy, wz] = vxToWorld(bd.vx, bd.vy, bd.vz);
    clothParts.push({
      position: [wx, wy, wz],
      size: [bd.w, bd.h],
      rotation: [0, 0, 0],
      tint: bd.tint,
      pin: 'top',
      amplitude: 0.075,
      phase: bd.ph,
    });
  }

  // Interior Central Bluestone Prayer Altar & Bronze Tripod Incense Brazier
  g.box(MID_X - 12, FLOOR1 + 1, 70, MID_X + 12, FLOOR1 + 10, 86, PAL.bluestone);
  g.box(MID_X - 13, FLOOR1 + 10, 69, MID_X + 13, FLOOR1 + 12, 87, PAL.sumeruTrim);
  g.box(MID_X - 4, FLOOR1 + 13, 74, MID_X + 4, FLOOR1 + 19, 82, PAL.bronze, MAT_METAL);
  g.box(MID_X - 2, FLOOR1 + 19, 76, MID_X + 2, FLOOR1 + 21, 80, PAL.emberGlow, MAT_LAMP);
  // Wooden kneeling prayer benches flanking the altar
  g.box(IA + 10, FLOOR1 + 1, 68, IA + 18, FLOOR1 + 7, 88, PAL.cedarWarm);
  g.box(IB - 18, FLOOR1 + 1, 68, IB - 10, FLOOR1 + 7, 88, PAL.cedarWarm);

  return { g, glassPanes, clothParts };
}

function _s2w6BaseBuild(id = entryId, ctx = {}) {
  const { g, glassPanes, clothParts } = buildMossRoofPrayerPavilionVoxels();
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
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":4.9375},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":4.0375},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":4.9375},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-1.0369,"y":0,"z":0.1219},"yaw":3.1416},"contactLocal":{"position":{"x":-1.0369,"y":0,"z":-0.6281},"yaw":3.1416},"exitLocal":{"position":{"x":-1.0369,"y":0,"z":0.1219},"yaw":6.2832}},{"id":"sock_service_counter","kind":"counter","approachLocal":{"position":{"x":1.0369,"y":0,"z":1.1269},"yaw":3.1416},"contactLocal":{"position":{"x":1.0369,"y":0,"z":0.3769},"yaw":3.1416},"exitLocal":{"position":{"x":1.0369,"y":0,"z":1.1269},"yaw":6.2832}},{"id":"sock_ledger_lectern_text","kind":"text","approachLocal":{"position":{"x":0.7406,"y":0.85,"z":0.0719},"yaw":3.1416},"contactLocal":{"position":{"x":0.7406,"y":0.85,"z":-0.6281},"yaw":3.1416},"exitLocal":{"position":{"x":0.7406,"y":0.85,"z":0.0719},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}},{"id":"sock_basin_water_draw","kind":"water","approachLocal":{"position":{"x":0,"y":0.6,"z":3.8375},"yaw":3.1416},"contactLocal":{"position":{"x":0,"y":0.6,"z":2.9875},"yaw":3.1416},"exitLocal":{"position":{"x":0,"y":0.6,"z":3.8375},"yaw":6.2832}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,4.0375]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-1.0369,0,-0.6281],"domain":"scribing"},{"id":"service_counter","kind":"counter","socket":"sock_service_counter","at":[1.0369,0,0.3769]},{"id":"ledger_lectern_text","kind":"text","socket":"sock_ledger_lectern_text","at":[0.7406,0.85,-0.6281]},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]},{"id":"basin_water_draw","kind":"water","socket":"sock_basin_water_draw","at":[0,0.6,2.9875]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.675,10.1125,9.175],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.1014,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_main_nave","floorId":0,"kind":"hall","x":-1.8012,"z":0,"hx":1.9513,"hz":3.1825,"floorY":0,"ceiling":3.25},{"roomId":"f0_archive_alcove","floorId":0,"kind":"storage","x":1.9913,"z":0,"hx":1.7612,"hz":3.1825,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_main_nave","to":"f0_archive_alcove","points":[[-0.8255,0,0],[1.1107,0,0]]}],"targets":[{"id":"target_f0_main_nave","kind":"room","at":[-1.8012,0,0]},{"id":"target_f0_archive_alcove","kind":"room","at":[1.9913,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_main_nave"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_main_nave","floorId":0,"kind":"hall","x":-2.1014,"z":0,"hx":1.6511,"hz":3.1825,"floorY":0,"ceiling":3.25},{"roomId":"f0_archive_alcove","floorId":0,"kind":"storage","x":1.6911,"z":0,"hx":2.0614,"hz":3.1825,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_main_nave","to":"f0_archive_alcove","points":[[-1.2758,0,0],[0.6604,0,0]]}],"targets":[{"id":"target_f0_main_nave","kind":"room","at":[-2.1014,0,0]},{"id":"target_f0_archive_alcove","kind":"room","at":[1.6911,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_main_nave"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
export const fluidContainers = Object.freeze([{"id":"c10_run_moss_roof_prayer_pavilion_basin","closedShell":true,"initialMass":0,"capacityL":240,"spillRimY":0.75,"allowedKinds":["water"],"ports":[{"id":"c10_run_moss_roof_prayer_pavilion_basin_open_top","kind":"open_top","localPos":{"x":0,"y":0.75,"z":0},"normal":{"x":0,"y":1,"z":0},"radiusM":0.65}]}]);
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
    if (!Array.isArray(handle.kineticParts)) handle.kineticParts = kineticParts;
    handle.fluidContainers = fluidContainers;
    delete handle.waterLayout;
    delete handle.waterFeatures;
  }
  return handle;
}
export const buildVisual = build;
