/**
 * @file src/content/packs/maritime/coastal_fishing_hamlet_and_saltworks/mrt_saltmarsh_solar_evaporation_salthouse.js
 * Wave 17B-2 Coastal Hamlet 2/4: `mrt_saltmarsh_solar_evaporation_salthouse`
 * (Saltmarsh Solar Evaporation Salthouse)
 *
 * Sculpted at VS = 0.05m (20 vox/m), sun-bleached BotW-Lurelin coastal saltworks complex:
 * - Grid dims: 164 x 114 x 124, occupied X = 4..159 (7.80m), Y = 0..109 (5.50m), Z = 4..119 (5.80m).
 * - Whitewashed lime-plaster & timber saltworks packing shed with louvered vent cupola (`y = 109`).
 * - Adjoining dry shallow terraced timber-and-limestone crystal pans heaped with crisp snow-white dry
 *   salt crystals (`snow` + faceted `glaze`, ZERO static water / brine voxels!).
 * - Bold striped navy-and-cream canvas shade canopy shading the front sack-packing porch.
 * - Stacked plump burlap salt sacks (`fabric` + `thatch` twine), dry timber rake-rack holding 4 salt rakes,
 *   hanging signboard, and warm porch lantern (`emissive_rune`).
 * - Unobstructed open double doorway (`x = 28..57` = 1.50m wide, `y = 5..43` = 1.95m tall, 0 blocked voxels).
 *
 * Pure JS, zero three imports, zero fallback matte, zero static fluids, zero emoji/middots.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  VOXEL_SIZE_METERS,
  clearBoxSafe,
  drawBeam6,
  drawHangingLantern,
  drawPostLantern,
  drawRopeCoil,
  drawSaltSack,
  fillBox,
  fillCylinderY,
  fillEllipsoid,
  finishCoastalHandle,
  lerpColorHex,
  makeMottledColor,
  makeSaltCrystalColor,
  makeShingleColor,
  makeTidalCobbleColor,
  makeWeatheredPlankColor,
  pinFootprintBounds,
} from './coastal_helpers.js';

export const entryId = 'mrt_saltmarsh_solar_evaporation_salthouse';
export const VOXEL_SIZE = VOXEL_SIZE_METERS;
export const BIOME_ID = 'coastal_saltmarsh_harbor';
export const ATLAS_BELT_ID = 'eastmere_lowlands';
export const POLITY_ID = 'kingdom_greyharbor_south';
export const RARITY_TIER = 2;
export const SETTLEMENT_ROLE = 'solar_evaporation_salthouse';

const DIM_X = 164;
const DIM_Y = 114;
const DIM_Z = 124;

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'plaster',
  'timber',
  'endgrain',
  'tile',
  'snow',
  'glaze',
  'fabric',
  'thatch',
  'iron',
  'emissive_rune',
]);

export const spec = Object.freeze({
  id: entryId,
  name: '盐沼日晒盐场木棚',
  nameEn: 'Saltmarsh Solar Evaporation Salthouse',
  lore: '坐落于灰港浅滩畔的灰白抹灰晒盐工棚，相邻的阶梯状干燥木框盐田堆起晶莹如雪的粗粒海盐，蓝白条纹遮阳帆布下整齐码放着麻布盐袋与长柄晒盐木耙。',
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
  hasChimney: false,
  windowStyle: 'louvered_salt_vent',
  biomeIds: Object.freeze(['coastal_saltmarsh_harbor']),
  tags: Object.freeze([
    'coastal_fishing_hamlet_and_saltworks',
    'saltworks',
    'solar_evaporation',
    'salt_pan',
    'coastal_saltmarsh_harbor',
    'eastmere_lowlands',
    'kingdom_greyharbor_south',
    'maritime',
  ]),
});

export const passageCheck = Object.freeze({
  axis: 'z',
  x0: 28,
  x1: 57, // 30 vox = 1.50m unobstructed double doorway width!
  y0: 5,
  y1: 43, // 39 vox = 1.95m unobstructed headroom!
  z0: 68,
  z1: 112,
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'pan_salt_upper_evap',
    kind: 'open_basin',
    fluidType: 'water',
    centerMeters: Object.freeze({ x: 1.75, y: 0.45, z: -1.3 }),
    rimY: 0.7,
    capacityLiters: 420,
    closedShell: true,
    dryShell: true,
    forbidStaticWater: true,
    initialMass: 0,
  }),
  Object.freeze({
    id: 'pan_salt_mid_crystal',
    kind: 'open_basin',
    fluidType: 'water',
    centerMeters: Object.freeze({ x: 1.75, y: 0.3, z: 0.2 }),
    rimY: 0.5,
    capacityLiters: 360,
    closedShell: true,
    dryShell: true,
    forbidStaticWater: true,
    initialMass: 0,
  }),
]);

export const fluidSources = Object.freeze([]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_salthouse_door',
    role: 'enter',
    portId: 'salthouse_door',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -1.95, y: 0.2, z: 2.3 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -1.95, y: 0.2, z: 0.75 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -1.95, y: 0.2, z: -0.5 }), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'sock_salthouse_rakes',
    role: 'interact',
    portId: 'salt_rake_rack',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 3.15, y: 0.15, z: -0.6 }), yaw: -Math.PI * 0.5 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 3.45, y: 0.15, z: -0.6 }), yaw: -Math.PI * 0.5 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 2.95, y: 0.15, z: -0.6 }), yaw: Math.PI * 0.5 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'salthouse_door', kind: 'control', socket: 'sock_salthouse_door', at: Object.freeze([-1.95, 0.2, 0.75]) }),
    Object.freeze({ id: 'salt_rake_rack', kind: 'control', socket: 'sock_salthouse_rakes', at: Object.freeze([3.45, 0.15, -0.6]) }),
  ]),
});

export const SURFACE_SPANS = Object.freeze([
  Object.freeze({
    id: `span_${entryId}_apron`,
    minX: -3.7,
    maxX: 3.7,
    minZ: -2.7,
    maxZ: 2.7,
    topY: 0.1,
    bottomY: 0.0,
    normal: Object.freeze({ x: 0, y: 1, z: 0 }),
    walkable: true,
    surfaceType: 'stone_ashlar',
  }),
  Object.freeze({
    id: `span_${entryId}_shed_interior`,
    minX: -3.2,
    maxX: -0.45,
    minZ: -2.15,
    maxZ: 0.65,
    topY: 0.25,
    bottomY: 0.0,
    normal: Object.freeze({ x: 0, y: 1, z: 0 }),
    walkable: true,
    surfaceType: 'ashlar',
  }),
  Object.freeze({
    id: `span_${entryId}_packing_porch`,
    minX: -3.3,
    maxX: -0.2,
    minZ: 0.85,
    maxZ: 2.45,
    topY: 0.2,
    bottomY: 0.0,
    normal: Object.freeze({ x: 0, y: 1, z: 0 }),
    walkable: true,
    surfaceType: 'timber',
  }),
  Object.freeze({
    id: `span_${entryId}_salt_pan_walkway`,
    minX: -0.1,
    maxX: 3.6,
    minZ: -2.4,
    maxZ: 2.5,
    topY: 0.2,
    bottomY: 0.0,
    normal: Object.freeze({ x: 0, y: 1, z: 0 }),
    walkable: true,
    surfaceType: 'ashlar',
  }),
]);

function drawSaltMound(g, cx, baseY, cz, rx, ry, rz, snowFn, crystalFn) {
  const irx = Math.ceil(rx + 0.5);
  const irz = Math.ceil(rz + 0.5);
  for (let dz = -irz; dz <= irz; dz += 1) {
    for (let dx = -irx; dx <= irx; dx += 1) {
      const dist = Math.hypot(dx / Math.max(1, rx), dz / Math.max(1, rz));
      if (dist > 1.0) continue;
      // Crisp conical pyramidal salt-harvest heap with sparkling crystal peak
      const h = Math.round(ry * Math.pow(1 - dist, 1.15));
      for (let dy = 0; dy <= h; dy += 1) {
        const isTip = dy >= h - 1 && (dy >= Math.max(1, ry * 0.45) || ((dx + dz) & 1) === 0);
        fillBox(
          g,
          cx + dx,
          baseY + dy,
          cz + dz,
          cx + dx,
          baseY + dy,
          cz + dz,
          isTip ? crystalFn : snowFn,
          isTip ? 'glaze' : 'snow'
        );
      }
    }
  }
}

export function buildGrid() {
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VOXEL_SIZE,
    materialKeys: MATERIAL_KEYS,
  });

  // Sun-bleached Lurelin coastal saltworks palette
  const cobbleFn = makeTidalCobbleColor(0x9a9c96, 0x62735e, 7, 1901);
  const ashlarFn = paint('ashlar', 0xdcd4c0, { plane: 'xz', blockW: 8, blockD: 8, variance: 0.07 });
  const ashlarWallFn = paint('ashlar', 0xd4cbb6, { plane: 'xy', courseH: 5, blockW: 10, variance: 0.07 });
  const whitewashXY = paint('plaster', 0xf6f0e2, { plane: 'xy', variance: 0.05 });
  const whitewashZY = paint('plaster', 0xf0e9d9, { plane: 'zy', variance: 0.05 });
  const bleachedTimberFn = makeWeatheredPlankColor(0x9d866b, 3, 18, 'x', 1913, 0.08);
  const darkBeamFn = paint('timber', 0x634b35, { plane: 'xy', plankW: 3, plankLen: 16, variance: 0.08 });
  const endgrainFn = paint('endgrain', 0xc9ab7d, { variance: 0.08 });
  const roofSlateFn = makeShingleColor(0x466d85, 0x63889e, 3, 6, 1931);
  const roofTerracottaFn = paint('tile', 0xc47e54, { plane: 'xz', courseH: 4, blockW: 6, variance: 0.09 });
  const saltSnowFn = makeSaltCrystalColor(0xeef2f5, 0xffffff, 1949);
  const saltGlazeFn = (x, y, z) => {
    const k = (x * 3 + z * 5 + y * 2) & 7;
    return k > 4 ? 0xffffff : k > 2 ? 0xe6f4fa : 0xddebf2;
  };
  const canopyNavyFn = paint('silk', 0x1d3f6b, { variance: 0.06 });
  const canopyCreamFn = paint('silk', 0xe8dfd0, { variance: 0.06 });
  const burlapFn = paint('thatch', 0xb89668, { variance: 0.1 });
  const twineFn = makeMottledColor(0x8e6f45, 0xba9b6a, 1973, 1);
  const ironFn = paint('metal', 0x333840, { variance: 0.08 });
  const glowAmberFn = (x, y, z) => {
    const p = Math.sin(x * 0.4 + y * 0.36 + z * 0.38) * 0.5 + 0.5;
    return p > 0.6 ? 0xfff2b2 : p > 0.25 ? 0xffb347 : 0xde7a24;
  };

  // 1. Coastal Limestone & Sea-Cobble Ground Apron (y = 0..1, even-odd aligned!)
  fillBox(g, 4, 0, 4, 159, 1, 119, ashlarFn, 'ashlar');
  pinFootprintBounds(g, 4, 159, 4, 119, 81, 61, cobbleFn, 'stone');
  // Subtle raised cobble retaining border framing entire saltworks yard
  fillBox(g, 4, 2, 4, 159, 3, 7, cobbleFn, 'stone');
  fillBox(g, 4, 2, 115, 159, 3, 118, cobbleFn, 'stone');
  fillBox(g, 4, 2, 4, 7, 3, 118, cobbleFn, 'stone');
  fillBox(g, 156, 2, 4, 159, 3, 118, cobbleFn, 'stone');

  // 2. Whitewashed Lime-Plaster & Timber Saltworks Shed (`x = 12..74, z = 14..78`)
  const wx0 = 12;
  const wx1 = 74;
  const wz0 = 14;
  const wz1 = 78;
  // Sea-cobble plinth skirt
  fillBox(g, wx0 - 1, 2, wz0 - 1, wx1 + 1, 12, wz1 + 1, cobbleFn, 'stone');
  // Whitewashed lime-plaster shell
  fillBox(g, wx0, 13, wz0, wx1, 53, wz1, (x, y, z) => (
    x <= wx0 + 3 || x >= wx1 - 3 ? whitewashZY(x, y, z) : whitewashXY(x, y, z)
  ), 'plaster');
  clearBoxSafe(g, wx0 + 4, 5, wz0 + 4, wx1 - 4, 50, wz1 - 4);
  // Dressed limestone interior floor & front porch deck (`z = 78..112`)
  fillBox(g, wx0 + 3, 2, wz0 + 3, wx1 - 3, 4, wz1 - 3, ashlarFn, 'ashlar');
  fillBox(g, 10, 2, wz1 - 1, 78, 3, 112, bleachedTimberFn, 'timber');
  fillBox(g, 10, 2, 112, 78, 2, 114, ashlarFn, 'ashlar');

  // Bleached driftwood framing posts & belt rails
  for (const px of [wx0, wx1 - 3]) {
    for (const pz of [wz0, 44, wz1 - 3]) {
      fillBox(g, px - 1, 12, pz - 1, px + 3, 54, pz + 3, darkBeamFn, 'timber');
    }
  }
  for (const ry of [12, 34, 51]) {
    fillBox(g, wx0 - 1, ry, wz0 - 1, wx1 + 1, ry + 2, wz0 + 1, darkBeamFn, 'timber');
    fillBox(g, wx0 - 1, ry, wz1 - 1, wx1 + 1, ry + 2, wz1 + 1, darkBeamFn, 'timber');
    fillBox(g, wx0 - 1, ry, wz0 - 1, wx0 + 1, ry + 2, wz1 + 1, darkBeamFn, 'timber');
    fillBox(g, wx1 - 1, ry, wz0 - 1, wx1 + 1, ry + 2, wz1 + 1, darkBeamFn, 'timber');
  }
  // Exposed timber beam pegs on front corners
  fillBox(g, wx0 - 2, 51, wz1, wx0 - 1, 53, wz1 + 2, endgrainFn, 'endgrain');
  fillBox(g, wx1 + 1, 51, wz1, wx1 + 2, 53, wz1 + 2, endgrainFn, 'endgrain');

  // Unobstructed Open Double Doorway (`x = 28..57` = 1.50m wide, `y = 5..43` = 1.95m tall!)
  clearBoxSafe(g, 28, 5, wz1 - 6, 57, 43, wz1 + 2);
  // Dressed limestone threshold step & oak door lintel strictly outside clear opening!
  fillBox(g, 24, 4, wz1 - 2, 27, 45, wz1 + 2, darkBeamFn, 'timber');
  fillBox(g, 58, 4, wz1 - 2, 61, 45, wz1 + 2, darkBeamFn, 'timber');
  fillBox(g, 24, 44, wz1 - 2, 61, 47, wz1 + 2, darkBeamFn, 'timber');
  fillBox(g, 27, 4, wz1 - 1, 58, 4, wz1 + 2, ashlarWallFn, 'ashlar');
  // Twin louvered double shed doors pinned open inside left & right jambs
  fillBox(g, 19, 5, wz1 - 14, 22, 41, wz1 - 5, bleachedTimberFn, 'timber');
  fillBox(g, 62, 5, wz1 - 14, 65, 41, wz1 - 5, bleachedTimberFn, 'timber');
  for (const hy of [13, 30]) {
    fillBox(g, 21, hy, wz1 - 13, 23, hy + 1, wz1 - 5, ironFn, 'iron');
    fillBox(g, 61, hy, wz1 - 13, 63, hy + 1, wz1 - 5, ironFn, 'iron');
  }

  // Interior sack-packing bench, stacked salt sacks & hanging lantern (visible through wide doorway!)
  fillBox(g, 24, 5, 24, 60, 16, 36, bleachedTimberFn, 'timber');
  clearBoxSafe(g, 27, 5, 26, 57, 13, 34);
  drawSaltSack(g, 34, 17, 30, 4.2, 5.2, 4.2, burlapFn, twineFn, 'fabric');
  drawSaltSack(g, 48, 17, 30, 4.0, 4.8, 4.0, burlapFn, twineFn, 'fabric');
  // Pure salt scoop tray atop bench
  fillBox(g, 39, 17, 27, 43, 19, 33, bleachedTimberFn, 'timber');
  fillBox(g, 40, 19, 28, 42, 20, 32, saltGlazeFn, 'glaze');
  drawHangingLantern(g, 42, 50, 49, 4, ironFn, 'iron', ironFn, glowAmberFn, 'iron');

  // Louvered coastal salt-drying wall windows (West, Rear & East upper wall)
  const buildLouverWinX = (wallX, outDir, z0, z1, y0, y1) => {
    clearBoxSafe(g, wallX - 2, y0, z0, wallX + 3, y1, z1);
    fillBox(g, wallX - outDir * 2, y0, z0, wallX - outDir, y1, z1, glowAmberFn, 'emissive_rune');
    for (let ly = y0 + 2; ly <= y1 - 1; ly += 4) {
      fillBox(g, wallX, ly, z0, wallX + outDir, ly + 1, z1, bleachedTimberFn, 'timber');
    }
    fillBox(g, wallX + outDir, y0 - 2, z0 - 2, wallX + outDir * 2, y0 - 1, z1 + 2, ashlarWallFn, 'ashlar');
    fillBox(g, wallX + outDir, y1 + 1, z0 - 2, wallX + outDir * 2, y1 + 2, z1 + 2, darkBeamFn, 'timber');
  };
  buildLouverWinX(wx0, -1, 28, 43, 22, 37);
  buildLouverWinX(wx0, -1, 52, 66, 22, 37);
  // East (+X) gable upper window overlooking the solar evaporation salt pans!
  buildLouverWinX(wx1, 1, 38, 54, 24, 38);
  fillBox(g, wx1 + 1, 58, 40, wx1 + 3, 71, 52, darkBeamFn, 'timber');
  fillBox(g, wx1 + 2, 61, 42, wx1 + 3, 63, 50, bleachedTimberFn, 'timber');
  fillBox(g, wx1 + 2, 66, 42, wx1 + 3, 68, 50, bleachedTimberFn, 'timber');
  // Rear arched vent window
  clearBoxSafe(g, 33, 22, wz0 - 2, 53, 37, wz0 + 3);
  fillBox(g, 33, 22, wz0 + 2, 53, 37, wz0 + 3, glowAmberFn, 'emissive_rune');
  for (let ly = 24; ly <= 35; ly += 4) {
    fillBox(g, 33, ly, wz0 - 1, 53, ly + 1, wz0, bleachedTimberFn, 'timber');
  }
  fillBox(g, 31, 20, wz0 - 2, 55, 21, wz0 - 1, ashlarWallFn, 'ashlar');
  fillBox(g, 31, 38, wz0 - 2, 55, 39, wz0 - 1, darkBeamFn, 'timber');

  // 3. Coastal Slate-Blue Gable Roof & Louvered Roof Vent Cupola (`y = 50..109`)
  const ridgeZ = 46;
  const roofBaseY = 50;
  const roofPeakY = 86;
  for (let y = roofBaseY; y <= roofPeakY; y += 1) {
    const t = (y - roofBaseY) / (roofPeakY - roofBaseY);
    const half = Math.max(0, Math.round(33 * (1 - t)));
    if (half >= 1) {
      fillBox(g, wx0, y, ridgeZ - half, wx0 + 3, y, ridgeZ + half, whitewashZY, 'plaster');
      fillBox(g, wx1 - 3, y, ridgeZ - half, wx1, y, ridgeZ + half, whitewashZY, 'plaster');
    }
  }
  // Exposed rafter tails
  for (let rx = 10; rx <= 76; rx += 10) {
    drawBeam6(g, rx, roofBaseY - 2, 7, rx, roofPeakY - 2, ridgeZ - 1, darkBeamFn, 'timber', 1, 1, 1);
    drawBeam6(g, rx, roofBaseY - 2, 85, rx, roofPeakY - 2, ridgeZ + 1, darkBeamFn, 'timber', 1, 1, 1);
  }
  for (let dz = 0; dz <= 39; dz += 1) {
    const t = dz / 39;
    const ry = Math.round(roofPeakY - t * 36);
    fillBox(g, 8, ry - 1, ridgeZ - dz, 78, ry + 1, ridgeZ - dz, roofSlateFn, 'tile');
    fillBox(g, 8, ry - 1, ridgeZ + dz, 78, ry + 1, ridgeZ + dz, roofSlateFn, 'tile');
    if (dz > 2 && dz < 38 && dz % 6 === 0) {
      fillBox(g, 8, ry + 2, ridgeZ - dz, 78, ry + 2, ridgeZ - dz, roofTerracottaFn, 'tile');
      fillBox(g, 8, ry + 2, ridgeZ + dz, 78, ry + 2, ridgeZ + dz, roofTerracottaFn, 'tile');
    }
  }
  fillBox(g, 7, roofPeakY + 1, ridgeZ - 2, 79, roofPeakY + 3, ridgeZ + 2, roofTerracottaFn, 'tile');

  // Raised Louvered Salt-Drying Roof Vent Cupola crowning cleanly at y = 109 (5.50m!)
  fillBox(g, 31, 80, 35, 55, 92, 57, whitewashXY, 'plaster');
  clearBoxSafe(g, 35, 84, 39, 51, 93, 53);
  for (const [cx, cz] of [[31, 35], [52, 35], [31, 54], [52, 54]]) {
    fillBox(g, cx, 84, cz, cx + 3, 98, cz + 3, darkBeamFn, 'timber');
  }
  // Louvered air slats
  for (let ly = 89; ly <= 96; ly += 3) {
    fillBox(g, 35, ly, 36, 51, ly + 1, 37, bleachedTimberFn, 'timber');
    fillBox(g, 35, ly, 55, 51, ly + 1, 56, bleachedTimberFn, 'timber');
    fillBox(g, 32, ly, 39, 33, ly + 1, 53, bleachedTimberFn, 'timber');
    fillBox(g, 53, ly, 39, 54, ly + 1, 53, bleachedTimberFn, 'timber');
  }
  // Pyramidal cupola cap + iron weathervane peak (y = 106..109 even-odd aligned!)
  for (let k = 0; k <= 7; k += 1) {
    const r = 15 - k * 1.6;
    fillBox(g, Math.round(43 - r), 98 + k, Math.round(46 - r), Math.round(43 + r), 99 + k, Math.round(46 + r), roofSlateFn, 'tile');
  }
  fillBox(g, 41, 105, 44, 45, 107, 48, roofTerracottaFn, 'tile');
  fillBox(g, 42, 108, 45, 44, 109, 47, ironFn, 'iron');

  // 4. Bold Striped Navy & Cream Canvas Shade Canopy over Front Packing Porch (`x = 10..78, z = 78..112`)
  for (const [px, pz] of [[12, 108], [23, 108], [60, 108], [74, 108]]) {
    fillBox(g, px, 3, pz, px + 3, 47, pz + 3, darkBeamFn, 'timber');
    fillBox(g, px - 1, 3, pz - 1, px + 4, 6, pz + 4, ashlarWallFn, 'ashlar');
  }
  fillBox(g, 11, 45, 108, 77, 47, 111, bleachedTimberFn, 'timber');
  // Sloped 2-vox thick striped navy-and-cream canvas sailcloth canopy!
  for (let dz = 0; dz <= 36; dz += 1) {
    const ry = Math.round(57 - dz * 0.30);
    const z = 77 + dz;
    for (let x = 10; x <= 78; x += 1) {
      const stripe = Math.floor((x - 10) / 7) % 2 === 0;
      const sway = Math.round(Math.sin(((x - 10) / 68) * Math.PI * 3) * 0.6);
      fillBox(g, x, ry + sway, z, x, ry + 1 + sway, z, stripe ? canopyNavyFn : canopyCreamFn, 'fabric');
    }
  }
  // Scalloped front valance drop (`y = 44..47`, cleanly above `passageCheck.y1 = 43`!)
  for (let x = 10; x <= 78; x += 1) {
    const stripe = Math.floor((x - 10) / 7) % 2 === 0;
    const scallop = (x % 7 === 0 || x % 7 === 6) ? 0 : -1;
    fillBox(g, x, 44 - (scallop < 0 ? 0 : 0), 113, x, 47, 114, stripe ? canopyNavyFn : canopyCreamFn, 'fabric');
  }
  // Warm lanterns flanking front doorway + framed salt-crystal signboard!
  drawPostLantern(g, 20, 4, 101, 22, darkBeamFn, 'timber', ironFn, 'iron', endgrainFn, 'timber', glowAmberFn);
  drawHangingLantern(g, 62, 46, 108, 2, ironFn, 'iron', ironFn, glowAmberFn, 'iron');
  fillBox(g, 64, 31, 111, 75, 42, 113, darkBeamFn, 'timber');
  fillBox(g, 65, 32, 112, 74, 41, 113, canopyCreamFn, 'fabric');
  fillBox(g, 68, 35, 113, 71, 38, 114, saltGlazeFn, 'glaze');
  fillBox(g, 66, 42, 111, 67, 45, 113, ironFn, 'iron');
  fillBox(g, 72, 42, 111, 73, 45, 113, ironFn, 'iron');

  // 5. Adjoining Dry Terraced Solar Evaporation Salt Crystal Pans (`x = 82..148, z = 14..108`)
  // ZERO static water! Pure dressed limestone & bleached timber basins heaped with dry white salt crystals!
  const pans = [
    { x0: 82, x1: 146, z0: 14, z1: 48, floorY: 7, rimY: 13, mode: 'mounds' },
    { x0: 82, x1: 146, z0: 52, z1: 80, floorY: 4, rimY: 9, mode: 'furrows' },
    { x0: 82, x1: 146, z0: 84, z1: 108, floorY: 2, rimY: 7, mode: 'harvest' },
  ];
  for (const pan of pans) {
    // Solid dressed limestone outer basin walls & watertight dry floor
    fillBox(g, pan.x0, 2, pan.z0, pan.x1, pan.rimY, pan.z1, ashlarWallFn, 'ashlar');
    // Timber weir curbing capping pan rim
    fillBox(g, pan.x0, pan.rimY, pan.z0, pan.x1, pan.rimY + 1, pan.z0 + 2, bleachedTimberFn, 'timber');
    fillBox(g, pan.x0, pan.rimY, pan.z1 - 2, pan.x1, pan.rimY + 1, pan.z1, bleachedTimberFn, 'timber');
    fillBox(g, pan.x0, pan.rimY, pan.z0, pan.x0 + 2, pan.rimY + 1, pan.z1, bleachedTimberFn, 'timber');
    fillBox(g, pan.x1 - 2, pan.rimY, pan.z0, pan.x1, pan.rimY + 1, pan.z1, bleachedTimberFn, 'timber');
    // Hollow dry pan interior cleanly down to floorY
    clearBoxSafe(g, pan.x0 + 3, pan.floorY + 1, pan.z0 + 3, pan.x1 - 3, pan.rimY + 3, pan.z1 - 3);
    // Dry pale salt-crusted floor dusting (`snow` + subtle `glaze` rim crust!)
    fillBox(g, pan.x0 + 3, pan.floorY, pan.z0 + 3, pan.x1 - 3, pan.floorY, pan.z1 - 3, saltSnowFn, 'snow');
    // Corner iron strap brackets holding timber sluice planks
    for (const [bx, bz] of [[pan.x0, pan.z0], [pan.x1 - 1, pan.z0], [pan.x0, pan.z1 - 1], [pan.x1 - 1, pan.z1 - 1]]) {
      fillBox(g, bx, pan.rimY - 2, bz, bx + 1, pan.rimY + 1, bz + 1, ironFn, 'iron');
    }

    if (pan.mode === 'mounds') {
      // Sparkling crusted dry crystal edge & corner heaps (leaves open swept pan center showing dry basin!)
      fillBox(g, pan.x0 + 3, pan.floorY + 1, pan.z0 + 3, pan.x1 - 3, pan.floorY + 1, pan.z0 + 5, saltGlazeFn, 'glaze');
      drawSaltMound(g, pan.x0 + 16, pan.floorY + 1, pan.z0 + 16, 10, 7, 9, saltSnowFn, saltGlazeFn);
      drawSaltMound(g, pan.x1 - 16, pan.floorY + 1, pan.z0 + 18, 9, 6, 8, saltSnowFn, saltGlazeFn);
    } else if (pan.mode === 'furrows') {
      // Parallel raked solar-evaporation dry salt ridges (`snow` + sparkling `glaze` crests!)
      for (let z = pan.z0 + 6; z <= pan.z1 - 6; z += 6) {
        fillBox(g, pan.x0 + 6, pan.floorY + 1, z - 1, pan.x1 - 6, pan.floorY + 2, z + 1, saltSnowFn, 'snow');
        fillBox(g, pan.x0 + 7, pan.floorY + 3, z, pan.x1 - 7, pan.floorY + 3, z, saltGlazeFn, 'glaze');
      }
    } else {
      // Front harvest pan heaped tall with freshly raked pyramidal salt cones ready for bagging!
      drawSaltMound(g, pan.x0 + 16, pan.floorY + 1, pan.z0 + 12, 11, 11, 9, saltSnowFn, saltGlazeFn);
      drawSaltMound(g, pan.x0 + 36, pan.floorY + 1, pan.z0 + 12, 12, 13, 10, saltSnowFn, saltGlazeFn);
      drawSaltMound(g, pan.x0 + 53, pan.floorY + 1, pan.z0 + 13, 8, 8, 8, saltSnowFn, saltGlazeFn);
    }
  }
  // Wooden sluice gate chute linking Upper -> Middle -> Lower dry pans
  fillBox(g, 112, 9, 48, 118, 14, 52, bleachedTimberFn, 'timber');
  clearBoxSafe(g, 114, 11, 47, 116, 15, 53);
  fillBox(g, 112, 6, 80, 118, 10, 84, bleachedTimberFn, 'timber');
  clearBoxSafe(g, 114, 8, 79, 116, 11, 85);

  // 6. Stacked Burlap Salt Sacks on Wooden Duckboard Pallet (`x = 60..76, z = 82..106`)
  fillBox(g, 62, 4, 82, 76, 5, 102, darkBeamFn, 'timber');
  drawSaltSack(g, 66, 6, 87, 3.8, 4.4, 3.8, burlapFn, twineFn, 'fabric');
  drawSaltSack(g, 72, 6, 87, 3.6, 4.2, 3.6, burlapFn, twineFn, 'fabric');
  drawSaltSack(g, 69, 6, 96, 4.0, 4.6, 4.0, burlapFn, twineFn, 'fabric');
  // Upper stacked sack leaning securely atop base layer
  drawSaltSack(g, 69, 12, 88, 3.4, 3.8, 3.4, burlapFn, twineFn, 'fabric');
  // Extra pair of sacks on far-left porch corner
  drawSaltSack(g, 15, 4, 86, 4.0, 4.8, 4.0, burlapFn, twineFn, 'fabric');
  drawSaltSack(g, 15, 4, 96, 3.6, 4.4, 3.6, burlapFn, twineFn, 'fabric');

  // 7. Compact Dry Timber Salt Rake-Rack (`x = 148..155, z = 22..64`) with Rain-Hood Cap!
  fillBox(g, 149, 2, 22, 153, 33, 25, darkBeamFn, 'timber');
  fillBox(g, 149, 2, 60, 153, 33, 63, darkBeamFn, 'timber');
  fillBox(g, 149, 26, 22, 153, 28, 63, bleachedTimberFn, 'timber');
  fillBox(g, 149, 12, 22, 153, 14, 63, bleachedTimberFn, 'timber');
  // Cute overhanging slate-blue weather hood protecting wooden rake rack
  fillBox(g, 147, 33, 20, 155, 35, 65, roofSlateFn, 'tile');
  fillBox(g, 148, 36, 22, 154, 36, 63, roofTerracottaFn, 'tile');
  // 3 cleanly spaced sturdy salt rakes resting inside rack beneath hood
  for (const rz of [31, 42, 53]) {
    fillBox(g, 151, 2, rz, 152, 32, rz + 1, bleachedTimberFn, 'timber');
    fillBox(g, 151, 32, rz, 152, 33, rz + 1, endgrainFn, 'endgrain');
    // Broad T-shaped iron-shod salt scraper blade grounded cleanly on stone floor
    fillBox(g, 149, 2, rz - 2, 154, 5, rz + 3, bleachedTimberFn, 'timber');
    fillBox(g, 149, 2, rz - 2, 154, 3, rz + 3, ironFn, 'iron');
  }
  // Small wooden dry-salt hand-barrow cart beside front-right pan walkway (`x = 147..155, z = 99..113`)
  fillBox(g, 148, 5, 100, 154, 9, 109, darkBeamFn, 'timber');
  fillBox(g, 149, 9, 101, 153, 11, 108, saltSnowFn, 'snow');
  fillBox(g, 150, 12, 102, 152, 12, 106, saltGlazeFn, 'glaze');
  fillBox(g, 148, 2, 108, 149, 5, 109, darkBeamFn, 'timber');
  fillBox(g, 153, 2, 108, 154, 5, 109, darkBeamFn, 'timber');
  fillBox(g, 149, 2, 100, 153, 6, 102, ironFn, 'iron');
  fillBox(g, 148, 7, 109, 149, 8, 114, endgrainFn, 'endgrain');
  fillBox(g, 153, 7, 109, 154, 8, 114, endgrainFn, 'endgrain');

  // Grounded woven rope coil & open woven salt basket near front-east apron
  drawRopeCoil(g, 152, 2, 92, 3.6, twineFn);
  fillCylinderY(g, 152, 78, 2, 9, 4.2, burlapFn, 'thatch', 2.8);
  fillCylinderY(g, 152, 78, 2, 5, 3.2, saltSnowFn, 'snow');
  fillCylinderY(g, 152, 78, 6, 7, 2.2, saltGlazeFn, 'glaze');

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
