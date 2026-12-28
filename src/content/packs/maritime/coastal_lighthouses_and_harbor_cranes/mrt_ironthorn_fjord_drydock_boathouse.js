/**
 * @file src/content/packs/maritime/coastal_lighthouses_and_harbor_cranes/mrt_ironthorn_fjord_drydock_boathouse.js
 * Wave 18A-2 Harbor Landmark 4/4: `mrt_ironthorn_fjord_drydock_boathouse`
 * (Ironthorn Fjord Dry-Dock Boathouse)
 *
 * Sculpted at VS = 0.05m (20 vox/m), snow-draped northern pine-log fjord longship dry-dock:
 * - Grid dims: 156 x 156 x 144, occupied X = 4..151 (7.40m), Y = 0..151 (7.60m), Z = 4..139 (6.80m).
 * - Frost-rimmed basalt fjord plinth & dry timber slipway floor (ZERO static water!).
 * - Wide open gabled entrance bay (`x = 56..99` = 2.20m clear width, `y = 7..60` = 2.70m clear headroom).
 * - Dry transverse timber hull-cradle rollers & notched oak keel blocks inside work bay (`z = 22..82`).
 * - Interlocking horizontal pine-log walls with notched protruding endgrain tails & rear wheel window.
 * - Steep snow-laden shingled gable roof, hanging glacial icicles (`ice`), carved dragon-prow ridge finials.
 * - Painted round heraldic shields lining both eaves & portal; roaring warm iron harbor braziers (`emissive_rune`).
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
  drawIronBrazier,
  drawRopeCoil,
  drawRoundShield,
  fillBox,
  fillCylinderX,
  fillEllipsoid,
  finishHarborHandle,
  hash2,
  hash3,
  lerpColorHex,
  makeMottledColor,
  makeShingleColor,
  makeSnowColor,
  makeTidalCobbleColor,
  makeWeatheredPlankColor,
  pinFootprintBounds,
} from './harbor_helpers.js';

export const entryId = 'mrt_ironthorn_fjord_drydock_boathouse';
export const VOXEL_SIZE = VOXEL_SIZE_METERS;
export const BIOME_ID = 'alpine_frost_ridge';
export const ATLAS_BELT_ID = 'snow_divide';
export const POLITY_ID = 'marches_ironthorn';
export const RARITY_TIER = 3;
export const PORT_ROLE = 'fjord_drydock_boathouse';

const DIM_X = 156;
const DIM_Y = 156;
const DIM_Z = 144;

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'timber',
  'endgrain',
  'tile',
  'snow',
  'ice',
  'iron',
  'brass',
  'fabric',
  'thatch',
  'emissive_rune',
]);

export const spec = Object.freeze({
  id: entryId,
  name: '铁棘峡湾长船干坞船库',
  nameEn: 'Ironthorn Fjord Dry-Dock Boathouse',
  lore: '坐落于霜岭峡湾玄武岩礁岸的北欧松木干坞船库，陡峭积雪木瓦人字屋顶悬着冰棱与雕龙脊首，敞阔山墙拱口内整齐排列着干爽的橡木船底滚木与龙骨墩，檐下圆盾排列，门前铁火盆炽烈迎航。',
  category: 'complex',
  baseClass: 'ArchitecturalBuildingBase',
  buildingRole: PORT_ROLE,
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
  windowStyle: 'nordic_gable_wheel',
  biomeIds: Object.freeze(['alpine_frost_ridge']),
  tags: Object.freeze([
    'coastal_lighthouses_and_harbor_cranes',
    'drydock_boathouse',
    'fjord_slipway',
    'longship_cradle',
    'alpine_frost_ridge',
    'snow_divide',
    'marches_ironthorn',
    'maritime',
  ]),
});

export const passageCheck = Object.freeze({
  axis: 'z',
  x0: 56,
  x1: 99, // 44 vox = 2.20m unobstructed gabled dry-dock bay (>= 1.80m!)
  y0: 7,
  y1: 60, // 54 vox = 2.70m unobstructed headroom
  z0: 88,
  z1: 139,
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'barrel_drydock_tar_tub',
    kind: 'open_basin',
    fluidType: 'water',
    centerMeters: Object.freeze({ x: -2.4, y: 1.0, z: 0.45 }),
    rimY: 1.3,
    capacityLiters: 80,
    closedShell: true,
    dryShell: true,
    forbidStaticWater: true,
    initialMass: 0,
  }),
]);

export const fluidSources = Object.freeze([]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_drydock_slipway_entry',
    role: 'enter',
    portId: 'slipway_bay',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.35, z: 2.95 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.35, z: 1.65 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.35, z: -0.2 }), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'sock_drydock_brazier_hearth',
    role: 'interact',
    portId: 'harbor_brazier',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 2.75, y: 0.7, z: 2.15 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 2.75, y: 0.7, z: 2.85 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 2.75, y: 0.7, z: 1.75 }), yaw: Math.PI }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'slipway_bay', kind: 'control', socket: 'sock_drydock_slipway_entry', at: Object.freeze([0, 0.35, 1.65]) }),
    Object.freeze({ id: 'harbor_brazier', kind: 'control', socket: 'sock_drydock_brazier_hearth', at: Object.freeze([2.75, 0.7, 2.85]) }),
  ]),
});

export const SURFACE_SPANS = Object.freeze([
  Object.freeze({
    id: `span_${entryId}_dry_slipway`,
    minX: -1.6,
    maxX: 1.6,
    minZ: -2.9,
    maxZ: 3.3,
    topY: 0.35,
    bottomY: 0.0,
    normal: Object.freeze({ x: 0, y: 1, z: 0 }),
    walkable: true,
    surfaceType: 'timber',
  }),
  Object.freeze({
    id: `span_${entryId}_west_catwalk`,
    minX: -3.2,
    maxX: -1.65,
    minZ: -2.9,
    maxZ: 3.1,
    topY: 0.7,
    bottomY: 0.0,
    normal: Object.freeze({ x: 0, y: 1, z: 0 }),
    walkable: true,
    surfaceType: 'timber',
  }),
  Object.freeze({
    id: `span_${entryId}_east_catwalk`,
    minX: 1.65,
    maxX: 3.2,
    minZ: -2.9,
    maxZ: 3.1,
    topY: 0.7,
    bottomY: 0.0,
    normal: Object.freeze({ x: 0, y: 1, z: 0 }),
    walkable: true,
    surfaceType: 'timber',
  }),
]);

export function buildGrid() {
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VOXEL_SIZE,
    materialKeys: MATERIAL_KEYS,
  });

  // Frost-nordic palette: dark basalt, tarred pine logs, bright endgrain, snow blanket, pale ice, iron, warm brazier embers
  const basaltFn = makeTidalCobbleColor(0x4a525c, 0x677987, 7, 4813);
  const ashlarRimFn = paint('ashlar', 0x7e8792, { plane: 'xz', blockW: 8, blockD: 7, variance: 0.08 });
  const pineLogFn = makeWeatheredPlankColor(0x6d472c, 4, 24, 'z', 4831, 0.09);
  const tarredOakFn = paint('timber', 0x3b291d, { plane: 'xy', plankW: 3, plankLen: 16, variance: 0.08 });
  const slipwayPlankFn = makeWeatheredPlankColor(0x7c5d41, 3, 22, 'z', 4861, 0.08);
  const endgrainFn = paint('endgrain', 0xcfa368, { variance: 0.09 });
  const shingleDarkFn = makeShingleColor(0x3a3735, 0x4b423a, 3, 5, 4871);
  const snowFn = makeSnowColor(0xdbe6f2, 0xf5f8fd, 4889);
  const iceFn = (x, y, z) => lerpColorHex(0x8ec8e8, 0xcff0ff, hash3(x, y, z, 4903));
  const ironFn = paint('metal', 0x2a2f36, { variance: 0.08 });
  const brassFn = paint('metal', 0xcf9f3b, { variance: 0.09 });
  const tarpFabricFn = makeMottledColor(0x7e6d56, 0x9b8a70, 4909, 1);
  const ropeFn = makeMottledColor(0x9a7d52, 0xc7aa74, 4919, 1);
  const fireGlowFn = (x, y, z) => {
    const p = Math.sin(x * 0.4 + y * 0.36 + z * 0.4) * 0.5 + 0.5;
    return p > 0.62 ? 0xfff0b8 : p > 0.25 ? 0xffa634 : 0xd9561a;
  };
  // Heraldic painted round-shield colors
  const shCrimson = paint('timber', 0x9e2d28, { variance: 0.07 });
  const shBone = paint('timber', 0xe6dcc4, { variance: 0.06 });
  const shSlate = paint('timber', 0x2c4b6e, { variance: 0.07 });
  const shOchre = paint('timber', 0xcf9430, { variance: 0.08 });
  const shTeal = paint('timber', 0x2b6b64, { variance: 0.07 });

  // 1. Frost-Rimmed Basalt Fjord Wharf & Dry Timber Slipway Ramp (`y = 0..13`, ZERO static water!)
  // Full basalt base footing
  fillBox(g, 4, 0, 4, 151, 5, 139, basaltFn, 'stone');
  pinFootprintBounds(g, 4, 151, 4, 139, 77, 71, basaltFn, 'stone');
  // Central dry timber slipway floor (`x = 46..109`, topY = 0.35m -> y = 6)
  fillBox(g, 46, 5, 4, 109, 6, 139, slipwayPlankFn, 'timber');
  // Heavy raised side wharf catwalk ledges (`x = 12..45` & `110..143`, topY = 0.70m -> y = 13)
  fillBox(g, 12, 5, 4, 45, 12, 139, basaltFn, 'stone');
  fillBox(g, 110, 5, 4, 143, 12, 139, basaltFn, 'stone');
  fillBox(g, 12, 12, 4, 45, 13, 139, slipwayPlankFn, 'timber');
  fillBox(g, 110, 12, 4, 143, 13, 139, slipwayPlankFn, 'timber');
  // Stone coping edge curbs framing dry slipway channel
  fillBox(g, 43, 6, 4, 46, 13, 139, ashlarRimFn, 'ashlar');
  fillBox(g, 109, 6, 4, 112, 13, 139, ashlarRimFn, 'ashlar');
  // Wind-packed corner snow drifts clinging to basalt shoulders (strictly inside 4..151 and outside entrance 56..99)
  for (const [sx, sz, rx, rz] of [
    [10, 132, 5.5, 5.5], [145, 132, 5.5, 5.5], [10, 14, 5.5, 7.5], [145, 14, 5.5, 7.5],
    [12, 66, 4, 10], [143, 76, 4, 10],
  ]) {
    fillEllipsoid(g, sx, 7, sz, rx, 3.2, rz, snowFn, 'snow');
  }

  // 2. Dry Timber Hull-Cradle Rollers & Keel Blocks (`z = 22..82`, ZERO static water!)
  // Clear visibility straight down the open gabled slipway bay!
  for (const rz of [26, 40, 54, 68, 80]) {
    // Low turned pine hull-roller cylinder centered along X (`cy = 9`, r = 2.6 -> flush on y = 6..12)
    fillCylinderX(g, 9, rz, 54, 101, 2.5, slipwayPlankFn, 'timber');
    fillBox(g, 54, 7, rz - 1, 54, 11, rz + 1, endgrainFn, 'endgrain');
    fillBox(g, 101, 7, rz - 1, 101, 11, rz + 1, endgrainFn, 'endgrain');
    // Forged-iron bearing cheek blocks bolting rollers down solidly to slipway floor
    fillBox(g, 51, 7, rz - 3, 55, 11, rz + 3, ironFn, 'iron');
    fillBox(g, 100, 7, rz - 3, 104, 11, rz + 3, ironFn, 'iron');
    // Flanking V-angled timber hull-shore chocks cradling an absent longship keel
    fillBox(g, 60, 7, rz - 2, 64, 14, rz + 2, tarredOakFn, 'timber');
    fillBox(g, 91, 7, rz - 2, 95, 14, rz + 2, tarredOakFn, 'timber');
  }
  // Longitudinal dry oak keel skid rails beneath rollers
  fillBox(g, 68, 7, 18, 72, 8, 86, tarredOakFn, 'timber');
  fillBox(g, 83, 7, 18, 87, 8, 86, tarredOakFn, 'timber');

  // 3. Interlocking Pine-Log Northern Boathouse Walls (`x = 16..139, z = 12..118, y = 14..64`)
  const wx0 = 16;
  const wx1 = 139;
  const wz0 = 12;
  const wz1 = 118;
  // Horizontal stacked round-log courses along West & East outer walls
  for (let y = 14; y <= 63; y += 1) {
    const course = Math.floor((y - 14) / 5);
    const phase = (y - 14) % 5;
    const protrude = (phase >= 1 && phase <= 3) ? 1 : 0;
    fillBox(g, wx0 - protrude, y, wz0, wx0 + 5, y, wz1, pineLogFn, 'timber');
    fillBox(g, wx1 - 5, y, wz0, wx1 + protrude, y, wz1, pineLogFn, 'timber');
    // Notched interlocking corner log tails showing bright round endgrain rings!
    if ((course & 1) === 0 && phase >= 1 && phase <= 3) {
      fillBox(g, wx0 - 5, y, wz0, wx0 - 1, y, wz0 + 5, pineLogFn, 'timber');
      fillBox(g, wx0 - 6, y, wz0 + 1, wx0 - 6, y, wz0 + 4, endgrainFn, 'endgrain');
      fillBox(g, wx1 + 1, y, wz0, wx1 + 5, y, wz0 + 5, pineLogFn, 'timber');
      fillBox(g, wx1 + 6, y, wz0 + 1, wx1 + 6, y, wz0 + 4, endgrainFn, 'endgrain');
      fillBox(g, wx0 - 5, y, wz1 - 5, wx0 - 1, y, wz1, pineLogFn, 'timber');
      fillBox(g, wx0 - 6, y, wz1 - 4, wx0 - 6, y, wz1 - 1, endgrainFn, 'endgrain');
      fillBox(g, wx1 + 1, y, wz1 - 5, wx1 + 5, y, wz1, pineLogFn, 'timber');
      fillBox(g, wx1 + 6, y, wz1 - 4, wx1 + 6, y, wz1 - 1, endgrainFn, 'endgrain');
    }
  }
  // North closed stern wall (`z = 12..17`) with triangular pine gable up to peak
  fillBox(g, wx0, 14, wz0, wx1, 63, wz0 + 5, pineLogFn, 'timber');
  // Heavy iron buttress straps & corner vertical log posts
  for (const px of [wx0 + 1, 46, 105, wx1 - 6]) {
    fillBox(g, px, 14, wz1 - 5, px + 4, 66, wz1, tarredOakFn, 'timber');
  }
  // Heavy carved front wall wings flanking the grand open gabled bay (`x = 56..99` stays wide open!)
  fillBox(g, wx0, 14, wz1 - 5, 51, 63, wz1, pineLogFn, 'timber');
  fillBox(g, 104, 14, wz1 - 5, wx1, 63, wz1, pineLogFn, 'timber');
  // Bold A-frame portal arch pillars & lintel beam strictly outside `56..99, y = 7..60`
  fillBox(g, 50, 7, wz1 - 6, 55, 65, wz1 + 2, tarredOakFn, 'timber');
  fillBox(g, 100, 7, wz1 - 6, 105, 65, wz1 + 2, tarredOakFn, 'timber');
  fillBox(g, 48, 61, wz1 - 6, 107, 67, wz1 + 2, tarredOakFn, 'timber');
  fillBox(g, 52, 62, wz1 + 2, 103, 66, wz1 + 3, ironFn, 'iron');
  // Diagonal arch truss braces strictly above headroom (`y >= 61`) inside gable triangle
  fillBox(g, 50, 14, wz1 - 6, 55, 61, wz1 - 5, ironFn, 'iron');
  fillBox(g, 100, 14, wz1 - 6, 105, 61, wz1 - 5, ironFn, 'iron');

  // 4. Steep Snow-Draped Nordic Shingled Gable Roof & Glacial Icicles (`y = 56..151`)
  const ridgeX = 77.5;
  const roofEaveY = 56;
  const roofPeakY = 128;
  // Triangular timber gable pediment walls closing North stern completely & South truss above `y = 67`
  for (let y = 64; y <= roofPeakY; y += 1) {
    const t = (y - 64) / (roofPeakY - 64);
    const half = Math.max(0, Math.round(62 * (1 - t)));
    if (half >= 2) {
      fillBox(g, Math.round(ridgeX - half), y, wz0, Math.round(ridgeX + half), y, wz0 + 5, pineLogFn, 'timber');
      if (y >= 67) {
        fillBox(g, Math.round(ridgeX - half), y, wz1 - 4, Math.round(ridgeX + half), y, wz1, pineLogFn, 'timber');
      }
    }
  }
  // High glowing forge/lantern wheel-window stamped AFTER gable pediment so North stern shines warmly!
  clearBoxSafe(g, 66, 66, wz0 - 1, 89, 89, wz0 + 6);
  fillBox(g, 65, 65, wz0, 90, 90, wz0 + 5, ironFn, 'iron');
  fillBox(g, 68, 68, wz0, 87, 87, wz0 + 5, fireGlowFn, 'emissive_rune');
  fillBox(g, 76, 64, wz0 - 1, 79, 91, wz0 + 5, tarredOakFn, 'timber');
  fillBox(g, 64, 76, wz0 - 1, 91, 79, wz0 + 5, tarredOakFn, 'timber');
  // Open front Nordic latticework carving / cross-braces crowning South gable pediment
  drawBeam6(g, 48, 67, wz1 + 1, 77, 122, wz1 + 1, tarredOakFn, 'timber', 1, 2, 1);
  drawBeam6(g, 106, 67, wz1 + 1, 77, 122, wz1 + 1, tarredOakFn, 'timber', 1, 2, 1);
  fillBox(g, 68, 92, wz1 + 1, 87, 96, wz1 + 2, tarredOakFn, 'timber');
  // Re-stamp warm small round gable vent eye above South portal
  fillBox(g, 73, 102, wz1 - 5, 82, 112, wz1 + 1, ironFn, 'iron');
  fillBox(g, 75, 104, wz1 - 3, 80, 110, wz1 + 2, fireGlowFn, 'emissive_rune');
  // Heavy exposed transverse oak roof trusses inside hollow bay (visible looking upward!)
  for (let tz = wz0 + 18; tz <= wz1 - 12; tz += 22) {
    fillBox(g, wx0 + 2, 62, tz, wx1 - 2, 66, tz + 3, tarredOakFn, 'timber');
    drawBeam6(g, wx0 + 4, 64, tz, ridgeX, roofPeakY - 4, tz, tarredOakFn, 'timber', 1, 2, 2);
    drawBeam6(g, wx1 - 6, 64, tz, ridgeX, roofPeakY - 4, tz, tarredOakFn, 'timber', 1, 2, 2);
  }
  // Thick 3-vox dark shingle gable slopes + layered wind-packed snow blanket (`x = 6..149`)
  for (let dx = 0; dx <= 71; dx += 1) {
    const t = dx / 71;
    const ry = Math.round(roofPeakY - t * (roofPeakY - roofEaveY));
    fillBox(g, Math.floor(ridgeX - dx), ry - 2, wz0 - 4, Math.floor(ridgeX - dx), ry + 1, wz1 + 6, shingleDarkFn, 'tile');
    fillBox(g, Math.ceil(ridgeX + dx), ry - 2, wz0 - 4, Math.ceil(ridgeX + dx), ry + 1, wz1 + 6, shingleDarkFn, 'tile');
    // Sculpted snow blanket clinging thickly across upper 84% of slope with organic scalloped drifts
    for (let z = wz0 - 4; z <= wz1 + 6; z += 1) {
      const edgeScallop = 6 + Math.round(Math.sin(z * 0.14) * 3.5 + hash2(z >> 2, 1, 4951) * 3);
      if (dx <= 71 - edgeScallop) {
        const thick = 2 + Math.round(Math.cos(t * Math.PI * 0.45) * 1.6 + Math.sin(z * 0.11 + dx * 0.08) * 0.8);
        fillBox(g, Math.floor(ridgeX - dx), ry + 2, z, Math.floor(ridgeX - dx), ry + 2 + thick, z, snowFn, 'snow');
        fillBox(g, Math.ceil(ridgeX + dx), ry + 2, z, Math.ceil(ridgeX + dx), ry + 2 + thick, z, snowFn, 'snow');
      }
    }
  }
  // Hanging pale-blue glacial icicles anchored solidly underneath West & East outer roof eaves (`rawPruned === 0`!)
  for (let iz = wz0; iz <= wz1; iz += 9) {
    const icLen = 4 + (Math.floor(hash2(iz, 7, 4969) * 4));
    for (const ex of [8, 147]) {
      fillBox(g, ex - 1, roofEaveY - 2, iz, ex + 1, roofEaveY, iz + 1, iceFn, 'ice');
      fillBox(g, ex, roofEaveY - icLen, iz, ex + 1, roofEaveY - 2, iz + 1, iceFn, 'ice');
    }
  }
  // Dark carved ridge beam cap crowned with snow drift
  fillBox(g, 74, roofPeakY + 1, wz0 - 6, 81, roofPeakY + 6, wz1 + 8, tarredOakFn, 'timber');
  fillBox(g, 75, roofPeakY + 7, wz0 + 2, 80, roofPeakY + 9, wz1, snowFn, 'snow');
  // Twin Iconic Carved Nordic Dragon-Prow Ridge Finials reaching exact odd `y = 151` (7.60m!)
  for (const [fz, dir] of [[wz1 + 7, 1], [wz0 - 5, -1]]) {
    drawBeam6(g, 76, roofPeakY + 2, fz, 76, 144, fz + dir * 7, tarredOakFn, 'timber', 3, 2, 2);
    // Curved dragon snout, neck crest & golden brass eye collar
    fillBox(g, 76, 143, fz + dir * 6, 79, 148, fz + dir * 10, tarredOakFn, 'timber');
    fillBox(g, 76, 146, fz + dir * 9, 79, 149, fz + dir * 13, tarredOakFn, 'timber');
    fillBox(g, 75, 145, fz + dir * 8, 80, 147, fz + dir * 9, brassFn, 'brass');
    // Grounded 4x2x4 peak horn cap aligned strictly at even-odd `y = 150..151`
    fillBox(g, 76, 148, fz + dir * 5, 79, 151, fz + dir * 8, brassFn, 'brass');
  }

  // 5. Painted Nordic Round Heraldic Shields Lining Both Eaves & Portal (`10` side + `2` front!)
  const palettes = [
    [shCrimson, shBone],
    [shSlate, shOchre],
    [shTeal, shBone],
    [shOchre, shCrimson],
    [shSlate, shBone],
  ];
  const shieldZs = [26, 46, 66, 86, 106];
  for (let i = 0; i < shieldZs.length; i += 1) {
    const [ca, cb] = palettes[i % palettes.length];
    drawRoundShield(g, wx0 - 3, 47, shieldZs[i], 5.6, 'x', ca, cb, ironFn, brassFn);
    drawRoundShield(g, wx1 + 2, 47, shieldZs[i], 5.6, 'x', cb, ca, ironFn, brassFn);
  }
  // Two bold heraldic shields flanking the grand South gabled entrance bay
  drawRoundShield(g, 36, 45, wz1 + 1, 6.2, 'z', shCrimson, shBone, ironFn, brassFn);
  drawRoundShield(g, 119, 45, wz1 + 1, 6.2, 'z', shSlate, shOchre, ironFn, brassFn);

  // 6. Shipwright Catwalk Props (dry tar tub, folded sail tarp, rope coils & spare pine mast)
  // Dry coopered tar/pitch tub (`initialMass: 0`, ZERO static water!)
  drawDryBarrel(g, 29, 14, 80, 12, 4.6, tarredOakFn, ironFn, 'iron', endgrainFn, true);
  drawRopeCoil(g, 28, 14, 102, 4.4, ropeFn);
  drawRopeCoil(g, 128, 14, 96, 4.4, ropeFn);
  // Folded weatherproof wool-canvas boat tarp bundle resting on East catwalk
  fillBox(g, 120, 14, 48, 134, 21, 70, tarpFabricFn, 'fabric');
  fillBox(g, 120, 17, 48, 134, 18, 70, ropeFn, 'thatch');
  // Grounded spare pine oar/mast beams showing warm endgrain along West catwalk
  fillBox(g, 22, 14, 28, 30, 18, 66, pineLogFn, 'timber');
  fillBox(g, 23, 15, 67, 29, 17, 67, endgrainFn, 'endgrain');

  // 7. Roaring Warm Iron Harbor Braziers (`emissive_rune`, flanking front wharf corners!)
  drawIronBrazier(g, 26, 14, 128, basaltFn, ironFn, brassFn, fireGlowFn);
  drawIronBrazier(g, 129, 14, 128, basaltFn, ironFn, brassFn, fireGlowFn);

  // Final honest clear-bay sweep ensuring 0 blocked voxels inside entrance `56..99, y = 7..60, z = 88..139`
  clearBoxSafe(g, 56, 7, 88, 99, 60, 139);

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
  const handle = finishHarborHandle(entryId, g, ctx, {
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
