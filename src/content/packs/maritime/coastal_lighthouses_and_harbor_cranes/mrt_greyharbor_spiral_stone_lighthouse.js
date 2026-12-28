/**
 * @file src/content/packs/maritime/coastal_lighthouses_and_harbor_cranes/mrt_greyharbor_spiral_stone_lighthouse.js
 * Wave 18A-2 Harbor Landmark 1/4: `mrt_greyharbor_spiral_stone_lighthouse`
 * (Greyharbor Spiral Stone Lighthouse)
 *
 * Sculpted at VS = 0.05m (20 vox/m), towering banded cream-and-crimson masonry coastal beacon:
 * - Grid dims: 136 x 220 x 136, occupied X = 4..131 (6.40m), Y = 0..215 (10.80m), Z = 4..131 (6.40m).
 * - Stepped octagonal mossy sea-stone plinth & dressed ashlar podium with broad south staircase.
 * - Unobstructed timber keeper doorway (`x = 54..81` = 1.40m wide, `y = 12..53` = 2.10m tall, 0 blocked voxels).
 * - Bold tapered helical cream-limestone and crimson dressed ashlar spiral bands ascending to corbelled gallery.
 * - Wrought-iron upper catwalk balustrade, watch-room drum, open brass-ribbed lantern beacon dome (`emissive_rune`).
 * - Dry empty rain cistern barrel (`initialMass: 0`), mooring bollards, coastal moss tufts, wind-pennant mast.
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
  drawPostLantern,
  fillBox,
  fillCylinderY,
  fillEllipsoid,
  fillOctagonY,
  finishHarborHandle,
  hash3,
  lerpColorHex,
  makeMottledColor,
  makeTidalCobbleColor,
  makeWeatheredPlankColor,
  pinFootprintBounds,
  shadeColorHex,
} from './harbor_helpers.js';

export const entryId = 'mrt_greyharbor_spiral_stone_lighthouse';
export const VOXEL_SIZE = VOXEL_SIZE_METERS;
export const BIOME_ID = 'coastal_saltmarsh_harbor';
export const ATLAS_BELT_ID = 'eastmere_lowlands';
export const POLITY_ID = 'kingdom_greyharbor_south';
export const RARITY_TIER = 3;
export const PORT_ROLE = 'spiral_stone_lighthouse';

const DIM_X = 136;
const DIM_Y = 220;
const DIM_Z = 136;
const CX = 67.5;
const CZ = 67.5;

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'plaster',
  'timber',
  'endgrain',
  'tile',
  'iron',
  'brass',
  'glass',
  'fabric',
  'foliage',
  'emissive_rune',
]);

export const spec = Object.freeze({
  id: entryId,
  name: '灰港螺旋石砌灯塔',
  nameEn: 'Greyharbor Spiral Stone Lighthouse',
  lore: '矗立于灰港海蚀礁角的螺旋彩带石砌灯塔，奶白石灰岩与深绯红条带盘旋而上，八角石台敞开宽阔木门迎接守塔人，顶部铸铁廊桥环绕黄铜肋骨玻璃灯室与炽亮导航穹顶。',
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
  stories: 4,
  hasDormers: false,
  hasChimney: false,
  windowStyle: 'spiral_stair_slit',
  biomeIds: Object.freeze(['coastal_saltmarsh_harbor']),
  tags: Object.freeze([
    'coastal_lighthouses_and_harbor_cranes',
    'lighthouse',
    'spiral_tower',
    'beacon',
    'coastal_saltmarsh_harbor',
    'eastmere_lowlands',
    'kingdom_greyharbor_south',
    'maritime',
  ]),
});

export const passageCheck = Object.freeze({
  axis: 'z',
  x0: 54,
  x1: 81, // 28 vox = 1.40m unobstructed keeper doorway width
  y0: 12,
  y1: 53, // 42 vox = 2.10m unobstructed headroom
  z0: 76,
  z1: 131,
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'cistern_lighthouse_rain_barrel',
    kind: 'open_basin',
    fluidType: 'water',
    centerMeters: Object.freeze({ x: -1.65, y: 0.9, z: 1.85 }),
    rimY: 1.25,
    capacityLiters: 110,
    closedShell: true,
    dryShell: true,
    forbidStaticWater: true,
    initialMass: 0,
  }),
]);

export const fluidSources = Object.freeze([]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_lighthouse_keeper_door',
    role: 'enter',
    portId: 'keeper_door',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.6, z: 2.55 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.6, z: 1.45 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.6, z: 0.35 }), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'sock_lighthouse_beacon_gallery',
    role: 'interact',
    portId: 'beacon_gallery',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 7.9, z: 1.35 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 7.9, z: 0.95 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 7.9, z: 1.45 }), yaw: 0 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'keeper_door', kind: 'control', socket: 'sock_lighthouse_keeper_door', at: Object.freeze([0, 0.6, 1.45]) }),
    Object.freeze({ id: 'beacon_gallery', kind: 'control', socket: 'sock_lighthouse_beacon_gallery', at: Object.freeze([0, 7.9, 0.95]) }),
  ]),
});

export const SURFACE_SPANS = Object.freeze([
  Object.freeze({
    id: `span_${entryId}_sea_plinth`,
    minX: -2.9,
    maxX: 2.9,
    minZ: -2.9,
    maxZ: 2.9,
    topY: 0.4,
    bottomY: 0.0,
    normal: Object.freeze({ x: 0, y: 1, z: 0 }),
    walkable: true,
    surfaceType: 'stone',
  }),
  Object.freeze({
    id: `span_${entryId}_keeper_threshold`,
    minX: -0.7,
    maxX: 0.7,
    minZ: 0.35,
    maxZ: 2.4,
    topY: 0.6,
    bottomY: 0.0,
    normal: Object.freeze({ x: 0, y: 1, z: 0 }),
    walkable: true,
    surfaceType: 'ashlar',
  }),
  Object.freeze({
    id: `span_${entryId}_vestibule_floor`,
    minX: -1.1,
    maxX: 1.1,
    minZ: -1.1,
    maxZ: 1.1,
    topY: 0.6,
    bottomY: 0.4,
    normal: Object.freeze({ x: 0, y: 1, z: 0 }),
    walkable: true,
    surfaceType: 'ashlar',
  }),
  Object.freeze({
    id: `span_${entryId}_upper_catwalk`,
    minX: -1.55,
    maxX: 1.55,
    minZ: -1.55,
    maxZ: 1.55,
    topY: 7.9,
    bottomY: 7.7,
    normal: Object.freeze({ x: 0, y: 1, z: 0 }),
    walkable: true,
    surfaceType: 'ashlar',
  }),
]);

export function buildGrid() {
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VOXEL_SIZE,
    materialKeys: MATERIAL_KEYS,
  });

  // Palette: damp mossy sea-basalt, warm cream limestone, harbor crimson bands, dark oak, verdigris dome & golden Fresnel light
  const seaStoneFn = makeTidalCobbleColor(0x636b70, 0x3b594b, 10, 4111);
  const ashlarCreamFn = paint('ashlar', 0xe5dac2, { plane: 'xy', courseH: 5, blockW: 9, variance: 0.07 });
  const ashlarDeckFn = paint('ashlar', 0xcac3b2, { plane: 'xz', blockW: 7, blockD: 7, variance: 0.08 });
  const crimsonBandFn = paint('ashlar', 0x9b312a, { plane: 'xy', courseH: 5, blockW: 9, variance: 0.08 });
  const plasterInteriorFn = paint('plaster', 0xdcd3bf, { plane: 'xy', variance: 0.05 });
  const darkOakFn = paint('timber', 0x4d3524, { plane: 'xy', plankW: 3, plankLen: 16, variance: 0.09 });
  const deckOakFn = makeWeatheredPlankColor(0x8a6b48, 3, 18, 'x', 4127, 0.08);
  const endgrainFn = paint('endgrain', 0xc9a674, { variance: 0.08 });
  const domeVerdigrisFn = paint('tile', 0x2c6e68, { plane: 'xz', courseH: 4, blockW: 6, variance: 0.09 });
  const ironFn = paint('metal', 0x2b3138, { variance: 0.08 });
  const brassFn = paint('metal', 0xd2a43c, { variance: 0.1 });
  const glassFn = paint('glaze', 0xbde6f0, { variance: 0.05 });
  const pennantFabricFn = paint('silk', 0xc83e32, { variance: 0.08 });
  const kelpMossFn = (x, y, z) => lerpColorHex(0x2f5e42, 0x528858, hash3(x >> 1, y >> 1, z >> 1, 4153));
  const beaconGlowFn = (x, y, z) => {
    const p = Math.sin(x * 0.42 + y * 0.34 + z * 0.42) * 0.5 + 0.5;
    return p > 0.62 ? 0xfff8d6 : p > 0.28 ? 0xffcf5e : 0xf09226;
  };
  const slitGlowFn = (x, y, z) => {
    const p = Math.sin(y * 0.45 + x * 0.2) * 0.5 + 0.5;
    return p > 0.55 ? 0xffe49c : 0xe39b3d;
  };
  const spiralAshlarFn = (x, y, z) => {
    const ang = Math.atan2(z - CZ, x - CX);
    const turn = ((ang + Math.PI) / (Math.PI * 2)) * 52;
    const band = Math.floor((y + turn) / 21);
    const isEdge = Math.abs(((y + turn) % 21 + 21) % 21) < 1.25;
    if (isEdge) {
      return shadeColorHex(0xc8bfb0, 0.8);
    }
    return (band & 1) === 0 ? ashlarCreamFn(x, y, z) : crimsonBandFn(x, y, z);
  };

  // 1. Stepped Octagonal Sea-Stone Plinth & Tide Apron (`y = 0..23`)
  fillOctagonY(g, CX, CZ, 0, 7, 60, seaStoneFn, 'stone');
  fillOctagonY(g, CX, CZ, 8, 11, 52, ashlarDeckFn, 'ashlar');
  fillOctagonY(g, CX, CZ, 12, 22, 44, ashlarCreamFn, 'ashlar');
  // Chamfered plinth base molding & projecting water-table cornice
  fillOctagonY(g, CX, CZ, 12, 13, 46, seaStoneFn, 'stone');
  fillOctagonY(g, CX, CZ, 22, 24, 46, ashlarDeckFn, 'ashlar');
  // Corner alternating dressed stone quoins along podium faces
  for (let i = 0; i < 8; i += 1) {
    const a = (i * 45 + 22.5) * (Math.PI / 180);
    const qx = Math.round(CX + Math.cos(a) * 43);
    const qz = Math.round(CZ + Math.sin(a) * 43);
    fillBox(g, qx - 3, 12, qz - 3, qx + 3, 22, qz + 3, seaStoneFn, 'stone');
  }
  // Cardinal footprint pins aligned strictly to even 4 .. odd 131 for exact 0.00% drift
  pinFootprintBounds(g, 4, 131, 4, 131, 67, 67, seaStoneFn, 'stone');
  // Broad South Approach Staircase leading smoothly from `z = 131` up to keeper threshold `y = 11`
  fillBox(g, 48, 0, 122, 87, 3, 131, seaStoneFn, 'stone');
  fillBox(g, 50, 0, 114, 85, 7, 123, ashlarDeckFn, 'ashlar');
  fillBox(g, 50, 0, 102, 85, 11, 115, ashlarDeckFn, 'ashlar');
  // Low flanking stone stair cheek walls (`x = 45..49` and `86..90`, outside clear `54..81`)
  fillBox(g, 44, 0, 104, 49, 13, 128, seaStoneFn, 'stone');
  fillBox(g, 86, 0, 104, 91, 13, 128, seaStoneFn, 'stone');
  fillBox(g, 44, 14, 104, 49, 15, 128, ashlarDeckFn, 'ashlar');
  fillBox(g, 86, 14, 104, 91, 15, 128, ashlarDeckFn, 'ashlar');
  // Coastal moss & sea-rock tufts nestled around diagonal sea-wall apron
  for (const [rx, rz] of [[24, 24], [111, 24], [24, 111], [111, 111]]) {
    fillEllipsoid(g, rx, 5, rz, 5.5, 4.0, 5.5, seaStoneFn, 'stone');
    fillEllipsoid(g, rx, 9, rz, 3.8, 2.6, 3.8, kelpMossFn, 'foliage');
  }
  // Iron harbor mooring bollards on NW and NE apron corners + dry empty rain cistern barrel
  for (const [bx, bz] of [[32, 34], [103, 34]]) {
    fillCylinderY(g, bx, bz, 8, 17, 2.8, ironFn, 'iron');
    fillCylinderY(g, bx, bz, 17, 19, 3.5, ironFn, 'iron');
  }
  // Dry empty rain cistern barrel sitting flush on left terrace (`initialMass: 0`, ZERO static water!)
  drawDryBarrel(g, 34, 12, 104, 13, 4.8, deckOakFn, ironFn, 'iron', endgrainFn, true);

  // 2. Banded Cream-and-Crimson Tapered Spiral Stone Tower Shaft (`y = 24..152`)
  for (let y = 24; y <= 152; y += 1) {
    const t = (y - 24) / 128;
    // Slight classic coastal lighthouse entasis curve
    const outerR = 35.2 - t * 12.2 - Math.sin(t * Math.PI) * 1.1;
    const innerR = outerR - 6.2;
    fillCylinderY(g, CX, CZ, y, y, outerR, spiralAshlarFn, 'ashlar', innerR);
    // Warm lime-plaster lining inside lower visible vestibule
    if (y <= 60) {
      fillCylinderY(g, CX, CZ, y, y, innerR, plasterInteriorFn, 'plaster', innerR - 1.4);
    }
  }
  // Subtle raised dressed-stone horizontal stringcourse bands breaking up the tall silhouette
  for (const sy of [60, 94, 126]) {
    const t = (sy - 24) / 128;
    const bandR = 35.2 - t * 12.2 - Math.sin(t * Math.PI) * 1.1 + 1.4;
    fillCylinderY(g, CX, CZ, sy, sy + 2, bandR, ashlarDeckFn, 'ashlar', bandR - 3.5);
  }
  // Ascending spiral stair-slit windows wrapping cleanly above the keeper entrance (`y = 66..140`)
  const slitAngles = [20, 75, 130, 185, 240, 295, 345];
  const slitYs = [66, 78, 90, 102, 114, 126, 138];
  for (let i = 0; i < slitYs.length; i += 1) {
    const wy = slitYs[i];
    const t = (wy - 24) / 128;
    const rad = 35.2 - t * 12.2 - Math.sin(t * Math.PI) * 1.1;
    const ang = (slitAngles[i] * Math.PI) / 180;
    const wx = Math.round(CX + Math.cos(ang) * rad);
    const wz = Math.round(CZ + Math.sin(ang) * rad);
    const gx = Math.round(CX + Math.cos(ang) * (rad - 2.5));
    const gz = Math.round(CZ + Math.sin(ang) * (rad - 2.5));
    // Projecting stone frame collar & sill
    fillBox(g, wx - 2, wy - 4, wz - 2, wx + 2, wy + 5, wz + 2, seaStoneFn, 'stone');
    fillBox(g, wx - 3, wy - 5, wz - 3, wx + 3, wy - 4, wz + 3, ashlarDeckFn, 'ashlar');
    // Glowing amber recessed interior stair slit
    fillBox(g, gx - 1, wy - 2, gz - 1, gx + 1, wy + 3, gz + 1, slitGlowFn, 'emissive_rune');
    // Thin vertical iron drip bar
    fillBox(g, wx, wy - 2, wz, wx, wy + 3, wz, ironFn, 'iron');
  }
  // Lower keeper-room side windows embedded solidly into the tapered shaft on West & East faces
  for (const dir of [-1, 1]) {
    const xOuter = dir < 0 ? 31 : 104;
    const xInner = dir < 0 ? 39 : 96;
    const xMin = Math.min(xOuter, xInner);
    const xMax = Math.max(xOuter, xInner);
    const gxMin = dir < 0 ? 31 : 101;
    const gxMax = dir < 0 ? 34 : 104;
    const xIron = dir < 0 ? 30 : 105;
    const sillX0 = dir < 0 ? 30 : 105;
    const sillX1 = dir < 0 ? 39 : 96;
    fillBox(g, xMin, 26, 62, xMax, 43, 73, seaStoneFn, 'stone');
    fillBox(g, Math.min(sillX0, sillX1), 25, 61, Math.max(sillX0, sillX1), 27, 74, ashlarDeckFn, 'ashlar');
    fillBox(g, Math.min(sillX0, sillX1), 42, 61, Math.max(sillX0, sillX1), 44, 74, ashlarDeckFn, 'ashlar');
    // Glowing recessed amber pane visible flush on outer window reveal (strictly 6-connected to frame & shaft!)
    fillBox(g, gxMin, 29, 64, gxMax, 40, 71, slitGlowFn, 'emissive_rune');
    // Outer iron mullion cross proud of the glowing pane
    fillBox(g, xIron, 28, 67, xIron, 41, 68, ironFn, 'iron');
    fillBox(g, xIron, 34, 62, xIron, 35, 73, ironFn, 'iron');
    // Solid stone apron bracket grounding lower sill neatly into the podium deck y = 22..25
    fillBox(g, xMin, 22, 62, xMax, 25, 73, seaStoneFn, 'stone');
  }

  // 3. Recessed Ground-Floor Vestibule & Unobstructed Timber Keeper Doorway (`x = 54..81, y = 12..53`)
  // Projecting south stone porch housing overlapping tower base
  fillBox(g, 46, 12, 86, 89, 61, 108, ashlarCreamFn, 'ashlar');
  fillBox(g, 46, 60, 86, 89, 64, 110, seaStoneFn, 'stone');
  // Pitched stone portico cap draining seaward
  for (let i = 0; i < 6; i += 1) {
    fillBox(g, 48 + i * 2, 64 + i, 86, 87 - i * 2, 65 + i, 108 - i, domeVerdigrisFn, 'tile');
  }
  // Hollow circular vestibule floor & clear doorway tunnel straight through porch and shaft wall
  fillCylinderY(g, CX, CZ, 12, 56, 25.0, plasterInteriorFn, 'plaster');
  clearBoxSafe(g, 46, 12, 46, 89, 55, 89);
  fillOctagonY(g, CX, CZ, 0, 11, 40, ashlarDeckFn, 'ashlar');
  // Decorative carved timber framing strictly OUTSIDE clear `54..81 x 12..53`
  fillBox(g, 49, 12, 102, 53, 56, 109, darkOakFn, 'timber');
  fillBox(g, 82, 12, 102, 86, 56, 109, darkOakFn, 'timber');
  fillBox(g, 48, 54, 101, 87, 58, 110, darkOakFn, 'timber');
  // Dressed voussoir arch stones & brass keystone crest plaque above header (`y >= 54`)
  for (let vx = 49; vx <= 86; vx += 6) {
    const isKey = vx >= 64 && vx <= 70;
    fillBox(g, vx, isKey ? 55 : 54, 108, vx + 4, isKey ? 60 : 58, 110, isKey ? brassFn : crimsonBandFn, isKey ? 'brass' : 'ashlar');
  }
  // Heavy ajar oak plank keeper door swung inside West jamb (`x = 46..50`, strictly outside `54..81`!)
  fillBox(g, 46, 12, 86, 50, 52, 99, darkOakFn, 'timber');
  for (const hy of [19, 32, 45]) {
    fillBox(g, 50, hy, 87, 51, hy + 1, 98, ironFn, 'iron');
  }
  fillBox(g, 51, 30, 96, 51, 32, 97, brassFn, 'brass');
  // Interior winding timber step flight tucked along West curve & warm hearth lantern visible through open door
  for (let st = 0; st < 7; st += 1) {
    const sy0 = 12 + st * 4;
    const sz0 = 66 - st * 3;
    fillBox(g, 45, 12, sz0, 53, sy0 + 3, sz0 + 4, deckOakFn, 'timber');
  }
  fillBox(g, 64, 12, 48, 71, 22, 54, seaStoneFn, 'stone');
  fillBox(g, 66, 23, 49, 69, 28, 52, slitGlowFn, 'emissive_rune');
  // CRITICAL: Final honest clear-passage sweep across the entire keeper doorway!
  clearBoxSafe(g, 54, 12, 76, 81, 53, 131);

  // Twin glowing wrought-iron vigil post lanterns flanking south stair cheek walls (outside `54..81`!)
  drawPostLantern(g, 46, 15, 122, 16, ironFn, 'iron', ironFn, 'iron', brassFn, 'brass', beaconGlowFn);
  drawPostLantern(g, 89, 15, 122, 16, ironFn, 'iron', ironFn, 'iron', brassFn, 'brass', beaconGlowFn);

  // 4. Corbelled Stone Gallery Deck & Wrought-Iron Upper Catwalk Rail (`y = 148..171`)
  // 12 radial projecting dressed-stone machicolation corbels supporting the flared deck
  for (let i = 0; i < 12; i += 1) {
    const a = (i * 30 * Math.PI) / 180;
    const x0 = Math.round(CX + Math.cos(a) * 19);
    const z0 = Math.round(CZ + Math.sin(a) * 19);
    const x1 = Math.round(CX + Math.cos(a) * 29);
    const z1 = Math.round(CZ + Math.sin(a) * 29);
    drawBeam6(g, x0, 145, z0, x1, 154, z1, seaStoneFn, 'stone', 2, 2, 2);
  }
  // Thick flared stone cornice & walkable octagonal catwalk deck (`y = 154..157`, topY = 7.90m)
  fillOctagonY(g, CX, CZ, 152, 153, 28, seaStoneFn, 'stone', 16);
  fillOctagonY(g, CX, CZ, 154, 157, 32, ashlarDeckFn, 'ashlar', 14);
  // Subtle brass outer deck drip band
  fillOctagonY(g, CX, CZ, 156, 157, 33, ironFn, 'iron', 31.4);
  // 16 thick wrought-iron stanchions & double horizontal iron catwalk balustrade (`y = 158..170`)
  const railVerts = [];
  for (let i = 0; i < 8; i += 1) {
    const a = ((i * 45 + 22.5) * Math.PI) / 180;
    const rx = Math.round(CX + Math.cos(a) * 30.5);
    const rz = Math.round(CZ + Math.sin(a) * 30.5);
    railVerts.push([rx, rz]);
    fillBox(g, rx - 1, 158, rz - 1, rx + 1, 170, rz + 1, ironFn, 'iron');
    fillBox(g, rx - 1, 171, rz - 1, rx + 1, 172, rz + 1, brassFn, 'brass');
  }
  for (let i = 0; i < 8; i += 1) {
    const [ax, az] = railVerts[i];
    const [bx, bz] = railVerts[(i + 1) % 8];
    const mx = Math.round((ax + bx) * 0.5);
    const mz = Math.round((az + bz) * 0.5);
    fillBox(g, mx - 1, 158, mz - 1, mx + 1, 169, mz + 1, ironFn, 'iron');
    drawBeam6(g, ax, 163, az, bx, 163, bz, ironFn, 'iron', 1, 1, 1);
    drawBeam6(g, ax, 169, az, bx, 169, bz, ironFn, 'iron', 1, 1, 1);
  }
  // Small projecting signal windsock pennant mast anchored firmly on West gallery stanchion
  const [mastX, mastZ] = railVerts[3];
  fillBox(g, mastX - 1, 169, mastZ - 1, mastX + 1, 186, mastZ + 1, ironFn, 'iron');
  fillBox(g, mastX - 12, 181, mastZ - 1, mastX - 1, 185, mastZ + 1, pennantFabricFn, 'fabric');
  fillBox(g, mastX - 16, 182, mastZ, mastX - 12, 184, mastZ + 1, ashlarCreamFn, 'fabric');

  // 5. Watch-Room Drum, Blazing Brass-Ribbed Lantern Room & Verdigris Cupola Dome (`y = 158..215`)
  fillCylinderY(g, CX, CZ, 158, 169, 20.5, ironFn, 'iron', 14.0);
  fillCylinderY(g, CX, CZ, 158, 159, 22.0, brassFn, 'brass', 19.0);
  fillCylinderY(g, CX, CZ, 168, 169, 22.2, brassFn, 'brass', 14.0);
  // Decorative riveted brass portholes around watch drum
  for (let i = 0; i < 4; i += 1) {
    const a = (i * 90 * Math.PI) / 180;
    const px = Math.round(CX + Math.cos(a) * 20);
    const pz = Math.round(CZ + Math.sin(a) * 20);
    fillBox(g, px - 2, 161, pz - 2, px + 2, 166, pz + 2, brassFn, 'brass');
    fillBox(g, px - 1, 162, pz - 1, px + 1, 165, pz + 1, slitGlowFn, 'emissive_rune');
  }

  // Massive blazing golden Fresnel beacon core (`y = 170..191`, r = 10.5 -> unmistakable at LOD0 & LOD1!)
  fillCylinderY(g, CX, CZ, 170, 191, 10.5, beaconGlowFn, 'emissive_rune');
  // Subtle concentric Fresnel prism brass rings hugging inner beacon lens
  for (const fy of [174, 180, 186]) {
    fillCylinderY(g, CX, CZ, fy, fy + 1, 11.8, brassFn, 'brass', 10.4);
  }
  // Thin cyan-tinted lantern storm-glass collar strictly at top & bottom bands so center light blazes unobstructed!
  fillCylinderY(g, CX, CZ, 170, 173, 16.5, glassFn, 'glass', 14.8);
  fillCylinderY(g, CX, CZ, 188, 191, 16.5, glassFn, 'glass', 14.8);
  // 8 bold vertical brass lantern cage mullions framing the open blazing lens
  for (let i = 0; i < 8; i += 1) {
    const a = ((i * 45 + 22.5) * Math.PI) / 180;
    const mx = Math.round(CX + Math.cos(a) * 18.2);
    const mz = Math.round(CZ + Math.sin(a) * 18.2);
    fillBox(g, mx - 1, 169, mz - 1, mx + 1, 193, mz + 1, brassFn, 'brass');
  }

  // Ribbed Verdigris-Tile Cupola Dome & Brass Crown Cornice (`y = 192..207`)
  fillCylinderY(g, CX, CZ, 192, 194, 21.8, brassFn, 'brass');
  for (let y = 195; y <= 206; y += 1) {
    const t = (y - 195) / 12;
    const r = Math.max(4.5, Math.round(19.5 * Math.cos(t * Math.PI * 0.44)));
    fillOctagonY(g, CX, CZ, y, y, r, domeVerdigrisFn, 'tile');
    // 8 raised golden brass dome ribs sweeping upward into crown collar
    for (let i = 0; i < 8; i += 1) {
      const a = ((i * 45 + 22.5) * Math.PI) / 180;
      const rx = Math.round(CX + Math.cos(a) * r);
      const rz = Math.round(CZ + Math.sin(a) * r);
      fillBox(g, rx - 1, y, rz - 1, rx + 1, y, rz + 1, brassFn, 'brass');
    }
  }
  // Ornate brass cupola sphere & lightning-rod spire finial capped strictly at even-odd `y = 214..215` (10.80m!)
  fillCylinderY(g, CX, CZ, 207, 209, 5.2, brassFn, 'brass');
  fillEllipsoid(g, CX, 211, CZ, 3.2, 2.8, 3.2, brassFn, 'brass');
  fillBox(g, 66, 213, 66, 69, 215, 69, brassFn, 'brass');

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
