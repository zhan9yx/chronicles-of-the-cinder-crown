/**
 * @file src/content/packs/maritime/coastal_fishing_hamlet_and_saltworks/mrt_coast_smokehouse_and_herring_rack.js
 * Wave 17B-2 Coastal Hamlet 3/4: `mrt_coast_smokehouse_and_herring_rack`
 * (Coast Smokehouse and Herring Rack)
 *
 * Sculpted at VS = 0.05m (20 vox/m), sturdy sea-cobble & dark tarred-timber coastal smokehouse:
 * - Grid dims: 152 x 136 x 116, occupied X = 4..147 (7.20m), Y = 0..131 (6.60m), Z = 4..111 (5.40m).
 * - Heavy battered sea-cobble masonry base with granite corner quoins & dark tarred vertical planking.
 * - Tall tapered stone chimney (`y = 2..131` = 6.60m) with iron bands & spark-cap crown.
 * - Steep slate gable roof topped by a louvered smoke-lantern cupola (`emissive_rune`).
 * - Glowing dry charcoal firebox (`emissive_rune`) recessed inside an arched granite hearth mouth.
 * - Two sturdy exterior A-frame salted-fish drying racks hung with 16 sculpted silver-blue & smoked-amber
 *   herring (`scale` + `thatch` twine), oak curing barrels (dry!), cordwood pile (`endgrain`), and awning.
 * - Unobstructed open doorway (`x = 38..67` = 1.50m wide, `y = 5..43` = 1.95m tall, 0 blocked voxels).
 *
 * Pure JS, zero three imports, zero fallback matte, zero static fluids, zero emoji/middots.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  VOXEL_SIZE_METERS,
  clearBoxSafe,
  drawBeam6,
  drawDryBarrel,
  drawHangingFish,
  drawHangingLantern,
  drawPostLantern,
  drawRopeCoil,
  drawWoodpile,
  fillBox,
  fillCylinderY,
  fillEllipsoid,
  finishCoastalHandle,
  hash3,
  lerpColorHex,
  makeMottledColor,
  makeShingleColor,
  makeTidalCobbleColor,
  makeWeatheredPlankColor,
  pinFootprintBounds,
  shadeColorHex,
} from './coastal_helpers.js';

export const entryId = 'mrt_coast_smokehouse_and_herring_rack';
export const VOXEL_SIZE = VOXEL_SIZE_METERS;
export const BIOME_ID = 'coastal_saltmarsh_harbor';
export const ATLAS_BELT_ID = 'eastmere_lowlands';
export const POLITY_ID = 'kingdom_greyharbor_south';
export const RARITY_TIER = 2;
export const SETTLEMENT_ROLE = 'coast_smokehouse_and_herring_rack';

const DIM_X = 152;
const DIM_Y = 136;
const DIM_Z = 116;

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'timber',
  'endgrain',
  'tile',
  'scale',
  'iron',
  'brass',
  'thatch',
  'fabric',
  'foliage',
  'emissive_rune',
]);

export const spec = Object.freeze({
  id: entryId,
  name: '海岸熏鱼坊与鲱鱼晾架',
  nameEn: 'Coast Smokehouse and Herring Rack',
  lore: '海蚀卵石与沥青黑木筑成的坚固海滨熏鱼坊，高耸的石砌锥形烟囱与百叶排烟灯亭吞吐着赤杨木清香，屋外双排人字木架挂满银蓝微金的咸渍海鲱鱼，橡木腌桶整洁排布于门前。',
  category: 'complex',
  baseClass: 'ArchitecturalBuildingBase',
  buildingRole: SETTLEMENT_ROLE,
  biomeId: BIOME_ID,
  atlasBeltId: ATLAS_BELT_ID,
  polityId: POLITY_ID,
  rarityTier: RARITY_TIER,
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  stories: 1,
  hasDormers: false,
  hasChimney: true,
  windowStyle: 'louvered_smoke_shutter',
  biomeIds: Object.freeze(['coastal_saltmarsh_harbor']),
  tags: Object.freeze([
    'coastal_fishing_hamlet_and_saltworks',
    'smokehouse',
    'herring_rack',
    'fish_curing',
    'coastal_saltmarsh_harbor',
    'eastmere_lowlands',
    'kingdom_greyharbor_south',
    'maritime',
  ]),
});

export const passageCheck = Object.freeze({
  axis: 'z',
  x0: 38,
  x1: 67, // 30 vox = 1.50m unobstructed doorway width!
  y0: 5,
  y1: 43, // 39 vox = 1.95m unobstructed headroom!
  z0: 72,
  z1: 111,
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'barrel_herring_cure_01',
    kind: 'open_basin',
    fluidType: 'water',
    centerMeters: Object.freeze({ x: 0.9, y: 0.35, z: 1.8 }),
    rimY: 0.7,
    capacityLiters: 115,
    closedShell: true,
    dryShell: true,
    forbidStaticWater: true,
    initialMass: 0,
  }),
]);

export const fluidSources = Object.freeze([]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_smokehouse_door',
    role: 'enter',
    portId: 'smokehouse_door',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -1.15, y: 0.2, z: 2.35 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -1.15, y: 0.2, z: 0.95 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -1.15, y: 0.2, z: -0.3 }), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'sock_herring_rack',
    role: 'interact',
    portId: 'herring_rack',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 2.15, y: 0.15, z: 1.5 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 2.15, y: 0.15, z: 0.8 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 2.15, y: 0.15, z: 1.8 }), yaw: Math.PI }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'smokehouse_door', kind: 'control', socket: 'sock_smokehouse_door', at: Object.freeze([-1.15, 0.2, 0.95]) }),
    Object.freeze({ id: 'herring_rack', kind: 'control', socket: 'sock_herring_rack', at: Object.freeze([2.15, 0.15, 0.8]) }),
  ]),
});

export const SURFACE_SPANS = Object.freeze([
  Object.freeze({
    id: `span_${entryId}_yard`,
    minX: -3.4,
    maxX: 3.4,
    minZ: -2.5,
    maxZ: 2.5,
    topY: 0.1,
    bottomY: 0.0,
    normal: Object.freeze({ x: 0, y: 1, z: 0 }),
    walkable: true,
    surfaceType: 'stone_ashlar',
  }),
  Object.freeze({
    id: `span_${entryId}_interior`,
    minX: -2.55,
    maxX: 0.45,
    minZ: -1.75,
    maxZ: 0.95,
    topY: 0.25,
    bottomY: 0.0,
    normal: Object.freeze({ x: 0, y: 1, z: 0 }),
    walkable: true,
    surfaceType: 'ashlar',
  }),
  Object.freeze({
    id: `span_${entryId}_rack_apron`,
    minX: 0.8,
    maxX: 3.45,
    minZ: -1.8,
    maxZ: 2.2,
    topY: 0.15,
    bottomY: 0.0,
    normal: Object.freeze({ x: 0, y: 1, z: 0 }),
    walkable: true,
    surfaceType: 'stone_ashlar',
  }),
]);

function drawAFrameHerringRack(g, x0, x1, cz, baseY, height, beamFn, plankFn, fishA, fishB, finFn, twineFn, ironFn) {
  const halfSpanZ = 10;
  const topY = baseY + height;
  // Twin sturdy A-frame ends with horizontal tie-beams
  for (const ax of [x0, x1 - 3]) {
    drawBeam6(g, ax, baseY, cz - halfSpanZ, ax, topY, cz - 1, beamFn, 'timber', 2, 1, 2);
    drawBeam6(g, ax, baseY, cz + halfSpanZ, ax, topY, cz + 1, beamFn, 'timber', 2, 1, 2);
    // Horizontal cross-strut stabilizing A-frame
    fillBox(g, ax, baseY + 12, cz - 7, ax + 2, baseY + 15, cz + 7, plankFn, 'timber');
    // Iron bolt plate at apex
    fillBox(g, ax, topY - 2, cz - 2, ax + 2, topY + 1, cz + 2, ironFn, 'iron');
  }
  // Upper ridge pole + two flanking lower drying rails
  fillBox(g, x0 - 2, topY - 2, cz - 1, x1 + 2, topY, cz + 1, plankFn, 'timber');
  fillBox(g, x0 - 1, baseY + 28, cz - 6, x1 + 1, baseY + 30, cz - 4, plankFn, 'timber');
  fillBox(g, x0 - 1, baseY + 28, cz + 4, x1 + 1, baseY + 30, cz + 6, plankFn, 'timber');
  // Hang plump silver-blue and golden-smoked herring solidly along both lower rails!
  let count = 0;
  for (let fx = x0 + 5; fx <= x1 - 7; fx += 7) {
    drawHangingFish(g, fx, baseY + 28, cz - 6, 7 + (count % 3), (count & 1) === 0 ? fishA : fishB, finFn, twineFn);
    drawHangingFish(g, fx + 2, baseY + 28, cz + 4, 8 + ((count + 1) % 3), (count & 1) === 0 ? fishB : fishA, finFn, twineFn);
    count += 1;
  }
}

export function buildGrid() {
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VOXEL_SIZE,
    materialKeys: MATERIAL_KEYS,
  });

  const seaCobbleFn = makeTidalCobbleColor(0x6c7276, 0x455c4a, 10, 2111);
  const graniteFn = paint('ashlar', 0x9aa0a2, { plane: 'xz', blockW: 8, blockD: 7, variance: 0.1 });
  const quoinFn = paint('ashlar', 0xb7bab4, { plane: 'xy', courseH: 5, blockW: 9, variance: 0.08 });
  const tarTimberFn = (x, y, z) => {
    const p = makeWeatheredPlankColor(0x3f3026, 3, 20, 'y', 2131, 0.1)(x, y, z);
    const soot = y > 54 ? 0.85 : 1.0;
    return shadeColorHex(p, soot);
  };
  const warmOakFn = makeWeatheredPlankColor(0x7e5a3a, 3, 18, 'x', 2141, 0.08);
  const endgrainFn = paint('endgrain', 0xd1ad74, { variance: 0.09 });
  const slateRoofFn = makeShingleColor(0x343f48, 0x4a5955, 3, 5, 2153);
  const ridgeCapFn = paint('tile', 0x5c3e32, { plane: 'xz', courseH: 4, blockW: 6, variance: 0.09 });
  const silverFishFn = paint('scale', 0x9cb9c9, { variance: 0.1 });
  const smokedFishFn = paint('scale', 0xc98a4b, { variance: 0.11 });
  const finDarkFn = paint('scale', 0x526b7a, { variance: 0.09 });
  const ironFn = paint('metal', 0x2a2f35, { variance: 0.08 });
  const brassFn = paint('metal', 0xc99c3c, { variance: 0.1 });
  const twineFn = makeMottledColor(0x9b7e50, 0xc2a573, 2161, 1);
  const russetAwningFn = paint('silk', 0x8f3f2c, { variance: 0.07 });
  const linenAwningFn = paint('silk', 0xe2d5be, { variance: 0.07 });
  const grassFn = (x, y, z) => lerpColorHex(0x4b6e35, 0x769948, hash3(x >> 1, y >> 1, z >> 1, 2179));
  const emberGlowFn = (x, y, z) => {
    const p = Math.sin(x * 0.44 + y * 0.36 + z * 0.4) * 0.5 + 0.5;
    return p > 0.65 ? 0xfff0a3 : p > 0.28 ? 0xff8e2b : 0xcc3a10;
  };

  // 1. Cobble Yard Apron & Even-Odd Ground Pins (y = 0..1)
  fillBox(g, 4, 0, 4, 147, 1, 111, graniteFn, 'ashlar');
  pinFootprintBounds(g, 4, 147, 4, 111, 75, 57, seaCobbleFn, 'stone');
  // Coastal dune-grass & sea-buckthorn tufts along outer yard edges
  for (const [gx, gz, r] of [[10, 12, 4], [12, 102, 5], [140, 12, 5], [141, 103, 4], [86, 105, 4]]) {
    fillEllipsoid(g, gx, 2, gz, r, 3.0, r, grassFn, 'foliage');
    fillEllipsoid(g, gx + 1, 4, gz, r * 0.55, 2.5, r * 0.55, grassFn, 'foliage');
  }

  // 2. Main Sea-Cobble & Dark-Timber Smokehouse (`x = 20..88, z = 18..82`)
  const wx0 = 20;
  const wx1 = 88;
  const wz0 = 18;
  const wz1 = 82;
  // Heavy battered sea-cobble masonry base (`y = 2..30`)
  fillBox(g, wx0 - 2, 2, wz0 - 2, wx1 + 2, 12, wz1 + 2, seaCobbleFn, 'stone');
  fillBox(g, wx0 - 1, 13, wz0 - 1, wx1 + 1, 30, wz1 + 1, seaCobbleFn, 'stone');
  // Molded granite belt course
  fillBox(g, wx0 - 2, 30, wz0 - 2, wx1 + 2, 32, wz1 + 2, quoinFn, 'ashlar');
  // Dark tarred-timber upper board-and-batten shell (`y = 33..64`)
  fillBox(g, wx0, 33, wz0, wx1, 64, wz1, tarTimberFn, 'timber');
  // Hollow cozy smokehouse interior
  clearBoxSafe(g, wx0 + 5, 5, wz0 + 5, wx1 - 5, 60, wz1 - 5);
  fillBox(g, wx0 + 4, 2, wz0 + 4, wx1 - 4, 4, wz1 - 4, graniteFn, 'ashlar');

  // Alternating dressed granite corner quoins & rear timber-trimmed buttress pilasters (breaks flat rear wall!)
  for (let y = 4; y <= 26; y += 6) {
    const w = ((y / 6) & 1) === 0 ? 5 : 3;
    for (const [qx, qz] of [[wx0 - 2, wz0 - 2], [wx1 + 2 - w, wz0 - 2], [wx0 - 2, wz1 + 2 - 2], [wx1 + 2 - w, wz1 + 2 - 2]]) {
      fillBox(g, qx, y, qz, qx + w, y + 4, qz + 2, quoinFn, 'ashlar');
    }
  }
  for (const bx of [36, 54, 72]) {
    fillBox(g, bx - 2, 2, wz0 - 4, bx + 2, 29, wz0 - 2, quoinFn, 'ashlar');
    fillBox(g, bx - 2, 27, wz0 - 5, bx + 2, 29, wz0 - 2, graniteFn, 'ashlar');
  }
  // Recessed rear iron-strapped alder wood-loading hatch
  fillBox(g, 41, 8, wz0 - 3, 51, 22, wz0 - 1, warmOakFn, 'timber');
  fillBox(g, 42, 11, wz0 - 4, 50, 12, wz0 - 3, ironFn, 'iron');
  fillBox(g, 42, 18, wz0 - 4, 50, 19, wz0 - 3, ironFn, 'iron');
  fillBox(g, 48, 14, wz0 - 4, 49, 16, wz0 - 4, brassFn, 'brass');
  // Exposed timber battens & iron tie-plates along upper smokehouse walls
  for (const px of [wx0, 34, 70, wx1 - 3]) {
    fillBox(g, px - 1, 32, wz0 - 1, px + 3, 64, wz0 + 1, warmOakFn, 'timber');
    fillBox(g, px - 1, 32, wz1 - 1, px + 3, 64, wz1 + 1, warmOakFn, 'timber');
  }
  fillBox(g, wx0 - 1, 61, wz0 - 1, wx1 + 1, 64, wz1 + 1, warmOakFn, 'timber');
  clearBoxSafe(g, wx0 + 5, 59, wz0 + 5, wx1 - 5, 65, wz1 - 5);

  // Unobstructed Open Smokehouse Doorway (`x = 38..67` = 1.50m wide, `y = 5..43` = 1.95m tall!)
  clearBoxSafe(g, 38, 5, wz1 - 6, 67, 43, wz1 + 3);
  // Heavy dressed timber door frame strictly outside clear box!
  fillBox(g, 34, 4, wz1 - 2, 37, 45, wz1 + 3, warmOakFn, 'timber');
  fillBox(g, 68, 4, wz1 - 2, 71, 45, wz1 + 3, warmOakFn, 'timber');
  fillBox(g, 33, 44, wz1 - 2, 72, 47, wz1 + 3, quoinFn, 'ashlar');
  fillBox(g, 37, 4, wz1 - 1, 68, 4, wz1 + 5, graniteFn, 'ashlar');
  // Heavy iron-strapped timber door swung open against interior west jamb
  fillBox(g, 29, 5, wz1 - 18, 32, 41, wz1 - 6, warmOakFn, 'timber');
  for (const hy of [11, 24, 35]) {
    fillBox(g, 31, hy, wz1 - 17, 33, hy + 1, wz1 - 6, ironFn, 'iron');
  }
  fillBox(g, 33, 21, wz1 - 16, 33, 23, wz1 - 14, brassFn, 'brass');

  // Interior smoking racks anchored solidly into side walls & overhead ceiling tie-beam for lantern
  fillBox(g, 22, 32, 30, 86, 34, 32, warmOakFn, 'timber');
  drawHangingFish(g, 40, 32, 30, 8, smokedFishFn, finDarkFn, twineFn);
  drawHangingFish(g, 52, 32, 30, 9, smokedFishFn, finDarkFn, twineFn);
  drawHangingFish(g, 64, 32, 30, 8, silverFishFn, finDarkFn, twineFn);
  fillBox(g, 22, 60, 48, 86, 62, 52, warmOakFn, 'timber');
  drawHangingLantern(g, 52, 60, 49, 4, ironFn, 'iron', brassFn, emberGlowFn);

  // Louvered side & rear smoke-vent windows
  for (const [wx, outDir] of [[wx1, 1]]) {
    clearBoxSafe(g, wx - 2, 38, 40, wx + 3, 52, 58);
    fillBox(g, wx - outDir * 2, 38, 40, wx - outDir, 52, 58, emberGlowFn, 'emissive_rune');
    for (let ly = 40; ly <= 50; ly += 4) {
      fillBox(g, wx, ly, 40, wx + outDir, ly + 1, 58, warmOakFn, 'timber');
    }
    fillBox(g, wx + outDir, 36, 38, wx + outDir * 2, 37, 60, quoinFn, 'ashlar');
  }
  clearBoxSafe(g, 44, 38, wz0 - 2, 64, 52, wz0 + 3);
  fillBox(g, 44, 38, wz0 + 2, 64, 52, wz0 + 3, emberGlowFn, 'emissive_rune');
  for (let ly = 40; ly <= 50; ly += 4) {
    fillBox(g, 44, ly, wz0 - 1, 64, ly + 1, wz0, warmOakFn, 'timber');
  }

  // Front Striped Russet & Linen Market Awning over doorway (kept strictly y >= 47!)
  for (let dz = 0; dz <= 16; dz += 1) {
    const ry = Math.round(56 - dz * 0.35);
    const z = wz1 + 1 + dz;
    for (let x = 33; x <= 72; x += 1) {
      const stripe = Math.floor((x - 33) / 6) % 2 === 0;
      fillBox(g, x, ry, z, x, ry + 1, z, stripe ? russetAwningFn : linenAwningFn, 'fabric');
    }
  }
  // Sturdy angled awning brackets anchored cleanly to outer doorway frame
  drawBeam6(g, 35, 45, wz1 + 2, 35, 51, wz1 + 14, warmOakFn, 'timber', 1, 1, 1);
  drawBeam6(g, 70, 45, wz1 + 2, 70, 51, wz1 + 14, warmOakFn, 'timber', 1, 1, 1);
  fillBox(g, 34, 49, wz1 + 15, 71, 51, wz1 + 16, warmOakFn, 'timber');

  // 3. Steep Slate Gable Roof & Louvered Smoke-Lantern Cupola (`y = 60..118`)
  const ridgeZ = 50;
  const roofBaseY = 60;
  const roofPeakY = 98;
  for (let y = roofBaseY; y <= roofPeakY; y += 1) {
    const t = (y - roofBaseY) / (roofPeakY - roofBaseY);
    const half = Math.max(0, Math.round(33 * (1 - t)));
    if (half >= 1) {
      fillBox(g, wx0, y, ridgeZ - half, wx0 + 3, y, ridgeZ + half, tarTimberFn, 'timber');
      fillBox(g, wx1 - 3, y, ridgeZ - half, wx1, y, ridgeZ + half, tarTimberFn, 'timber');
    }
  }
  for (let rx = 18; rx <= 90; rx += 10) {
    drawBeam6(g, rx, roofBaseY - 2, 12, rx, roofPeakY - 2, ridgeZ - 1, warmOakFn, 'timber', 1, 1, 1);
    drawBeam6(g, rx, roofBaseY - 2, 88, rx, roofPeakY - 2, ridgeZ + 1, warmOakFn, 'timber', 1, 1, 1);
  }
  for (let dz = 0; dz <= 39; dz += 1) {
    const t = dz / 39;
    const ry = Math.round(roofPeakY - t * 38);
    fillBox(g, 15, ry - 1, ridgeZ - dz, 93, ry + 1, ridgeZ - dz, slateRoofFn, 'tile');
    fillBox(g, 15, ry - 1, ridgeZ + dz, 93, ry + 1, ridgeZ + dz, slateRoofFn, 'tile');
    if (dz > 2 && dz < 37 && dz % 6 === 0) {
      fillBox(g, 15, ry + 2, ridgeZ - dz, 93, ry + 2, ridgeZ - dz, ridgeCapFn, 'tile');
      fillBox(g, 15, ry + 2, ridgeZ + dz, 93, ry + 2, ridgeZ + dz, ridgeCapFn, 'tile');
    }
  }
  fillBox(g, 14, roofPeakY + 1, ridgeZ - 2, 94, roofPeakY + 4, ridgeZ + 2, ridgeCapFn, 'tile');

  // Louvered Smoke-Lantern Cupola straddling the roof ridge (`x = 44..66, z = 39..61, y = 94..119`)
  fillBox(g, 44, 92, 39, 66, 102, 61, tarTimberFn, 'timber');
  for (const [cx, cz] of [[44, 39], [63, 39], [44, 58], [63, 58]]) {
    fillBox(g, cx, 100, cz, cx + 3, 111, cz + 3, warmOakFn, 'timber');
  }
  // Glowing lantern heart deep behind slatted smoke louvers
  fillBox(g, 52, 102, 47, 58, 109, 53, emberGlowFn, 'emissive_rune');
  for (const ly of [104, 108]) {
    fillBox(g, 47, ly, 40, 63, ly + 1, 41, warmOakFn, 'timber');
    fillBox(g, 47, ly, 59, 63, ly + 1, 60, warmOakFn, 'timber');
    fillBox(g, 45, ly, 42, 46, ly + 1, 58, warmOakFn, 'timber');
    fillBox(g, 64, ly, 42, 65, ly + 1, 58, warmOakFn, 'timber');
  }
  for (let k = 0; k <= 6; k += 1) {
    const r = 13 - k * 1.7;
    fillBox(g, Math.round(55 - r), 111 + k, Math.round(50 - r), Math.round(55 + r), 112 + k, Math.round(50 + r), slateRoofFn, 'tile');
  }
  fillBox(g, 54, 118, 49, 56, 121, 51, brassFn, 'brass');

  // 4. Tall Tapered Sea-Cobble Chimney (`x = 5..27, z = 28..56, y = 2..131` = 6.60m!)
  const chCx = 16;
  const chCz = 42;
  // Battered lower chimney breast tied solidly into west wall
  fillBox(g, 5, 2, 26, 26, 36, 56, seaCobbleFn, 'stone');
  fillBox(g, 4, 2, 25, 27, 10, 57, seaCobbleFn, 'stone');
  // Tapered upper stone chimney shaft rising dramatically above gable roofline
  for (let y = 37; y <= 118; y += 1) {
    const t = (y - 37) / 81;
    const hw = Math.round(10.5 - t * 4.5);
    fillBox(g, chCx - hw, y, chCz - hw, chCx + hw, y, chCz + hw, seaCobbleFn, 'stone');
    if (y === 56 || y === 82 || y === 104) {
      fillBox(g, chCx - hw - 1, y, chCz - hw - 1, chCx + hw + 1, y + 1, chCz + hw + 1, ironFn, 'iron');
    }
  }
  // Stepped dressed granite chimney crown & forged spark-arrester cage
  fillBox(g, chCx - 8, 118, chCz - 8, chCx + 8, 121, chCz + 8, quoinFn, 'ashlar');
  fillBox(g, chCx - 6, 122, chCz - 6, chCx + 6, 124, chCz + 6, quoinFn, 'ashlar');
  clearBoxSafe(g, chCx - 3, 120, chCz - 3, chCx + 3, 125, chCz + 3);
  for (const [ox, oz] of [[-4, -4], [3, -4], [-4, 3], [3, 3]]) {
    fillBox(g, chCx + ox, 125, chCz + oz, chCx + ox + 1, 128, chCz + oz + 1, ironFn, 'iron');
  }
  fillBox(g, chCx - 5, 128, chCz - 5, chCx + 5, 129, chCz + 5, ironFn, 'iron');
  // Even-odd aligned brass spark finial capping y = 130..131!
  fillBox(g, chCx - 2, 130, chCz - 2, chCx + 1, 131, chCz + 1, brassFn, 'brass');

  // 5. Glowing Dry Charcoal Firebox Hearth (`x = 7..25, z = 54..76, y = 2..29`, FULLY UNOBSTRUCTED!)
  fillBox(g, 7, 2, 54, 24, 27, 76, seaCobbleFn, 'stone');
  fillBox(g, 6, 2, 54, 25, 5, 78, graniteFn, 'ashlar');
  fillBox(g, 6, 26, 54, 25, 29, 77, quoinFn, 'ashlar');
  // Raised ashlar hearth apron extending forward in front of grate
  fillBox(g, 7, 2, 76, 24, 4, 83, graniteFn, 'ashlar');
  // Carve arched glowing hearth mouth opening forward (+Z)
  for (let y = 6; y <= 22; y += 1) {
    for (let x = 9; x <= 22; x += 1) {
      const dx = (x - 15.5) / 6.5;
      const ok = y <= 15 ? Math.abs(dx) <= 1.0 : dx * dx + ((y - 15) / 7) ** 2 <= 1.0;
      if (ok) clearBoxSafe(g, x, y, 59, x, y, 78);
    }
  }
  // Vivid glowing dry charcoal ember bed recessed cleanly behind open iron grate!
  fillBox(g, 9, 5, 57, 22, 11, 71, emberGlowFn, 'emissive_rune');
  fillBox(g, 11, 12, 57, 20, 17, 66, emberGlowFn, 'emissive_rune');
  // Dark smoking alder logs resting over glowing embers
  fillBox(g, 11, 8, 66, 18, 10, 68, tarTimberFn, 'timber');
  fillBox(g, 14, 10, 64, 20, 12, 66, tarTimberFn, 'timber');
  // Forged iron grate bars framing open firebox cleanly (thin spaced bars let ember glow shine!)
  for (const gx of [11, 15, 19]) {
    fillBox(g, gx, 6, 73, gx + 1, 20, 74, ironFn, 'iron');
  }
  fillBox(g, 9, 13, 73, 22, 14, 74, ironFn, 'iron');

  // 6. Exterior A-Frame Salted-Fish Drying Racks (`x = 96..143, z = 24..92`)
  drawAFrameHerringRack(g, 96, 143, 38, 2, 42, warmOakFn, tarTimberFn, silverFishFn, smokedFishFn, finDarkFn, twineFn, ironFn);
  drawAFrameHerringRack(g, 96, 143, 76, 2, 42, warmOakFn, tarTimberFn, silverFishFn, smokedFishFn, finDarkFn, twineFn, ironFn);

  // 7. Dry Oak Curing Barrels, Relocated Cordwood Pile, Fish-Filleting Table & Harbor Lantern
  drawDryBarrel(g, 93, 2, 94, 12, 4.6, warmOakFn, ironFn, endgrainFn, true);
  drawDryBarrel(g, 83, 2, 95, 11, 4.2, warmOakFn, ironFn, endgrainFn, false);
  drawDryBarrel(g, 77, 2, 87, 12, 4.4, warmOakFn, ironFn, endgrainFn, false);
  drawDryBarrel(g, 132, 2, 98, 11, 4.1, warmOakFn, ironFn, endgrainFn, false);
  // Relocated smoking alder cordwood stack behind the chimney (z=8..23) so front firebox shines freely!
  drawWoodpile(g, 9, 2, 8, 28, 23, 4, tarTimberFn, endgrainFn, seaCobbleFn);
  // Exterior timber herring filleting bench with fresh silver fish & cleaver between barrels and racks!
  fillBox(g, 102, 2, 94, 105, 13, 97, tarTimberFn, 'timber');
  fillBox(g, 121, 2, 94, 124, 13, 97, tarTimberFn, 'timber');
  fillBox(g, 100, 14, 92, 126, 16, 102, warmOakFn, 'timber');
  fillBox(g, 104, 17, 94, 115, 18, 99, silverFishFn, 'scale');
  fillBox(g, 117, 17, 95, 121, 18, 99, ironFn, 'iron');
  fillBox(g, 121, 17, 97, 124, 18, 98, endgrainFn, 'endgrain');
  // Tall brass-and-iron harbor lantern post flanking open doorway (shifted cleanly left of door!)
  drawPostLantern(g, 31, 2, 95, 28, tarTimberFn, 'timber', ironFn, 'iron', brassFn, 'brass', emberGlowFn);
  // Hanging carved fish signboard on front-right corner post
  fillBox(g, 74, 34, 83, 76, 36, 92, ironFn, 'iron');
  fillBox(g, 74, 24, 84, 76, 33, 95, warmOakFn, 'timber');
  fillBox(g, 73, 26, 86, 77, 30, 93, silverFishFn, 'scale');
  // Coiled dockside hemp line beside far-east rack apron
  drawRopeCoil(g, 139, 2, 60, 4.0, twineFn);

  return g;
}

export function buildAtomicBuffers(ctx = {}) {
  const g = buildGrid();
  const lodLevel = Number.isInteger(ctx?.lodLevel) ? Math.max(0, Math.min(2, ctx.lodLevel)) : 0;
  const lodStep = lodLevel === 0 ? 1 : lodLevel === 1 ? 2 : 4;
  const meshed = g.meshWithBakedAO({
    lodStep,
    aoStrength: 1.0,
    heightGroundShade: 0.11,
    pivotOrigin: 'feet_bottom_center',
  });
  return {
    buffers: meshed.buffers,
    bounds: meshed.bounds,
    stats: meshed.stats,
    voxelGrid: g,
  };
}

export function buildVisual(ctx = {}) {
  const g = buildGrid();
  const handle = finishCoastalHandle(entryId, g, ctx, {
    biomeId: BIOME_ID,
    canonicalSubBiomeId: BIOME_ID,
    atlasBeltId: ATLAS_BELT_ID,
    polityId: POLITY_ID,
    surfaceSpans: SURFACE_SPANS,
    fluidContainers,
  });
  handle.interactionSockets = interactionSockets;
  handle.atomicSpec = atomicSpec;
  handle.passageCheck = passageCheck;
  handle.buildAtomicBuffers = (innerCtx = ctx) => buildAtomicBuffers(innerCtx);
  return handle;
}

export function build(idOrCtx = entryId, ctxArg = {}) {
  const ctx = (idOrCtx && typeof idOrCtx === 'object' && !Array.isArray(idOrCtx)) ? idOrCtx : (ctxArg || {});
  return buildVisual(ctx);
}

export default Object.freeze({
  entryId,
  spec,
  MATERIAL_KEYS,
  interactionSockets,
  atomicSpec,
  passageCheck,
  fluidContainers,
  fluidSources,
  SURFACE_SPANS,
  buildGrid,
  build,
  buildVisual,
  buildAtomicBuffers,
});
