/**
 * @file src/content/packs/maritime/coastal_fishing_hamlet_and_saltworks/mrt_tidewater_shell_diver_shrine_pavilion.js
 * Wave 17B-2 Coastal Hamlet 4/4: `mrt_tidewater_shell_diver_shrine_pavilion`
 * (Tidewater Shell-Diver Shrine Pavilion)
 *
 * Sculpted at VS = 0.05m (20 vox/m), airy octagonal driftwood & coral-limestone coastal shrine:
 * - Grid dims: 148 x 138 x 148, occupied X = 4..143 (7.00m), Y = 0..133 (6.70m), Z = 4..143 (7.00m).
 * - Stepped octagonal tide-basalt & coral-limestone terrace with 4 broad cardinal approaches.
 * - 8 sculpted driftwood & coral-limestone corner piers creating >= 1.80m wide x >= 2.00m tall
 *   unobstructed open promenade arches on ALL 4 cardinal sides (North, South, East, West!).
 * - Dramatic two-tier scalloped teal/seafoam-glazed tile octagonal roof with upturned coastal eaves,
 *   draped silk prayer ribbons, and ornate stepped brass lotus spire finial (`y = 133` = 6.70m).
 * - Suspended octagonal brass tide-bell with clapper anchored solidly inside the sanctuary rafters.
 * - Luminous turquoise sea-glass vigil lanterns (`emissive_rune`) on 4 diagonal piers & altar table.
 * - Central dry coral offering table bearing a dry brass offering bowl (`initialMass: 0`).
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
  fillBox,
  fillCylinderY,
  fillEllipsoid,
  fillOctagonY,
  finishCoastalHandle,
  hash3,
  lerpColorHex,
  makeMottledColor,
  makeTidalCobbleColor,
  makeWeatheredPlankColor,
  pinFootprintBounds,
} from './coastal_helpers.js';

export const entryId = 'mrt_tidewater_shell_diver_shrine_pavilion';
export const VOXEL_SIZE = VOXEL_SIZE_METERS;
export const BIOME_ID = 'coastal_saltmarsh_harbor';
export const ATLAS_BELT_ID = 'eastmere_lowlands';
export const POLITY_ID = 'kingdom_greyharbor_south';
export const RARITY_TIER = 3;
export const SETTLEMENT_ROLE = 'tidewater_shell_diver_shrine_pavilion';

const DIM_X = 148;
const DIM_Y = 138;
const DIM_Z = 148;
const CX = 73.5;
const CZ = 73.5;

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'plaster',
  'timber',
  'endgrain',
  'glaze',
  'tile',
  'brass',
  'iron',
  'silk',
  'foliage',
  'emissive_rune',
]);

export const spec = Object.freeze({
  id: entryId,
  name: '潮汐采贝者八角海神亭',
  nameEn: 'Tidewater Shell-Diver Shrine Pavilion',
  lore: '矗立于礁石岬角的八角浮木与珊瑚石灰岩敞亭，四面通透的宽阔拱廊供渔人绕行祈福，青釉扇贝瓦双层飞檐下悬挂着铜铸潮汐钟，碧蓝海玻璃长明灯守护着干珊瑚供桌与洁白海螺。',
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
  windowStyle: 'open_octagonal_promenade',
  biomeIds: Object.freeze(['coastal_saltmarsh_harbor']),
  tags: Object.freeze([
    'coastal_fishing_hamlet_and_saltworks',
    'tide_shrine',
    'octagonal_pavilion',
    'shell_diver',
    'coastal_saltmarsh_harbor',
    'eastmere_lowlands',
    'kingdom_greyharbor_south',
    'maritime',
  ]),
});

// All 4 cardinal promenade arches remain >= 1.80m wide x >= 2.00m tall (0 blocked voxels!)
export const cardinalArchChecks = Object.freeze([
  Object.freeze({ side: 'south', x0: 56, x1: 91, y0: 8, y1: 47, z0: 103, z1: 143 }),
  Object.freeze({ side: 'north', x0: 56, x1: 91, y0: 8, y1: 47, z0: 4, z1: 44 }),
  Object.freeze({ side: 'east', x0: 103, x1: 143, y0: 8, y1: 47, xAxis: true, z0: 56, z1: 91 }),
  Object.freeze({ side: 'west', x0: 4, x1: 44, y0: 8, y1: 47, xAxis: true, z0: 56, z1: 91 }),
]);

export const passageCheck = Object.freeze({
  axis: 'z',
  x0: 56,
  x1: 91, // 36 vox = 1.80m unobstructed south promenade arch (>= 1.60m!)
  y0: 8,
  y1: 47, // 40 vox = 2.00m unobstructed headroom!
  z0: 103,
  z1: 143,
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'basin_tide_shrine_offering',
    kind: 'open_basin',
    fluidType: 'water',
    centerMeters: Object.freeze({ x: 0, y: 1.25, z: 0 }),
    rimY: 1.4,
    capacityLiters: 28,
    closedShell: true,
    dryShell: true,
    forbidStaticWater: true,
    initialMass: 0,
  }),
]);

export const fluidSources = Object.freeze([]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_shrine_offering_altar',
    role: 'interact',
    portId: 'offering_altar',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.4, z: 1.2 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.4, z: 0.6 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.4, z: 1.6 }), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'sock_shrine_tide_bell',
    role: 'interact',
    portId: 'tide_bell',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.4, z: -1.1 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.4, z: -0.55 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.4, z: -1.55 }), yaw: Math.PI }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'offering_altar', kind: 'control', socket: 'sock_shrine_offering_altar', at: Object.freeze([0, 0.4, 0.6]) }),
    Object.freeze({ id: 'tide_bell', kind: 'control', socket: 'sock_shrine_tide_bell', at: Object.freeze([0, 0.4, -0.55]) }),
  ]),
});

export const SURFACE_SPANS = Object.freeze([
  Object.freeze({
    id: `span_${entryId}_outer_terrace`,
    minX: -3.2,
    maxX: 3.2,
    minZ: -3.2,
    maxZ: 3.2,
    topY: 0.2,
    bottomY: 0.0,
    normal: Object.freeze({ x: 0, y: 1, z: 0 }),
    walkable: true,
    surfaceType: 'stone_ashlar',
  }),
  Object.freeze({
    id: `span_${entryId}_sanctuary_dais`,
    minX: -2.4,
    maxX: 2.4,
    minZ: -2.4,
    maxZ: 2.4,
    topY: 0.4,
    bottomY: 0.0,
    normal: Object.freeze({ x: 0, y: 1, z: 0 }),
    walkable: true,
    surfaceType: 'ashlar',
  }),
  Object.freeze({
    id: `span_${entryId}_south_promenade`,
    minX: -0.9,
    maxX: 0.9,
    minZ: 1.45,
    maxZ: 3.4,
    topY: 0.4,
    bottomY: 0.0,
    normal: Object.freeze({ x: 0, y: 1, z: 0 }),
    walkable: true,
    surfaceType: 'ashlar',
  }),
  Object.freeze({
    id: `span_${entryId}_north_promenade`,
    minX: -0.9,
    maxX: 0.9,
    minZ: -3.4,
    maxZ: -1.45,
    topY: 0.4,
    bottomY: 0.0,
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

  // Ethereal coastal coral-limestone, silvered driftwood, teal glazed scallops & turquoise sea-glass lanterns
  const basaltFn = makeTidalCobbleColor(0x5d686c, 0x3f6157, 8, 2311);
  const coralStoneFn = paint('ashlar', 0xe2d9c6, { plane: 'xz', blockW: 8, blockD: 8, variance: 0.07 });
  const coralWallFn = paint('ashlar', 0xd8cfc0, { plane: 'xy', courseH: 5, blockW: 9, variance: 0.07 });
  const friezePlasterFn = paint('plaster', 0xf0ece0, { plane: 'xy', variance: 0.05 });
  const driftwoodFn = makeWeatheredPlankColor(0x9a8d7a, 3, 20, 'y', 2333, 0.08);
  const darkDriftFn = paint('timber', 0x695947, { plane: 'xy', plankW: 3, plankLen: 16, variance: 0.08 });
  const endgrainFn = paint('endgrain', 0xd4b686, { variance: 0.08 });
  const tealGlazeFn = (x, y, z) => {
    const sc = Math.sin(x * 0.65) + Math.cos(z * 0.65);
    const h = hash3(x >> 1, y, z >> 1, 2347);
    if (sc > 0.7) return lerpColorHex(0x2d9c9c, 0x5cd0c6, h);
    return lerpColorHex(0x1f767c, 0x37a8a4, h);
  };
  const ridgeTileFn = paint('tile', 0x1a535c, { plane: 'xz', courseH: 4, blockW: 6, variance: 0.09 });
  const coralAccentFn = paint('tile', 0xd87f6d, { plane: 'xy', courseH: 3, blockW: 5, variance: 0.09 });
  const pearlGlazeFn = paint('glaze', 0xeef5f4, { variance: 0.06 });
  const brassFn = paint('metal', 0xd1a441, { variance: 0.1 });
  const ironFn = paint('metal', 0x313840, { variance: 0.08 });
  const silkSeafoamFn = paint('silk', 0x60c2b8, { variance: 0.07 });
  const silkPearlFn = paint('silk', 0xe6e0d2, { variance: 0.06 });
  const kelpFoliageFn = (x, y, z) => lerpColorHex(0x2f6b51, 0x589b6e, hash3(x >> 1, y >> 1, z >> 1, 2371));
  const turquoiseGlowFn = (x, y, z) => {
    const p = Math.sin(x * 0.36 + y * 0.4 + z * 0.36) * 0.5 + 0.5;
    return p > 0.62 ? 0xc2fff7 : p > 0.25 ? 0x45e3d8 : 0x1da8ab;
  };

  // 1. Stepped Octagonal Coral-Limestone Terrace & 4 Cardinal Promenade Steps (`y = 0..7`)
  fillOctagonY(g, CX, CZ, 0, 3, 64, basaltFn, 'stone');
  fillOctagonY(g, CX, CZ, 4, 7, 56, coralStoneFn, 'ashlar');
  // Subtle recessed pale decorative octagonal sanctuary inlay ring
  fillOctagonY(g, CX, CZ, 7, 7, 46, friezePlasterFn, 'plaster', 42);
  fillOctagonY(g, CX, CZ, 7, 7, 26, friezePlasterFn, 'plaster', 23);
  // Cardinal stone approach stair pads extending to exact even-odd bounds (`4..143` -> 0.00% drift!)
  fillBox(g, 54, 0, 128, 93, 3, 143, basaltFn, 'stone');
  fillBox(g, 54, 0, 4, 93, 3, 19, basaltFn, 'stone');
  fillBox(g, 128, 0, 54, 143, 3, 93, basaltFn, 'stone');
  fillBox(g, 4, 0, 54, 19, 3, 93, basaltFn, 'stone');
  // Upper step transitions smoothly up to terrace y = 7
  fillBox(g, 55, 4, 123, 92, 5, 134, coralStoneFn, 'ashlar');
  fillBox(g, 55, 4, 13, 92, 5, 24, coralStoneFn, 'ashlar');
  fillBox(g, 123, 4, 55, 134, 5, 92, coralStoneFn, 'ashlar');
  fillBox(g, 13, 4, 55, 24, 5, 92, coralStoneFn, 'ashlar');
  pinFootprintBounds(g, 4, 143, 4, 143, 73, 73, basaltFn, 'stone');
  // Sea-grass & tidal moss sprigs hugging diagonal stepped plinth rocks
  for (const [sx, sz] of [[24, 24], [123, 24], [24, 123], [123, 123]]) {
    fillEllipsoid(g, sx, 2, sz, 4.5, 2.5, 4.5, basaltFn, 'stone');
    fillEllipsoid(g, sx, 4, sz, 3.4, 2.4, 3.4, kelpFoliageFn, 'foliage');
  }

  // 2. Eight Sculpted Octagonal Driftwood & Coral-Limestone Corner Piers
  // Placed at exact offsets (±51, ±21) & (±21, ±51) so ALL 4 cardinal arches span >= 1.80m clear width!
  const pierOffsets = [
    [-51, -21], [-51, 21],
    [51, -21], [51, 21],
    [-21, -51], [21, -51],
    [-21, 51], [21, 51],
  ];
  for (const [ox, oz] of pierOffsets) {
    const px = Math.round(CX + ox);
    const pz = Math.round(CZ + oz);
    // Coral-limestone stepped pedestal plinth (`y = 8..19`, max width 6 so inner arch stays >= 1.80m!)
    fillBox(g, px - 2, 8, pz - 2, px + 2, 13, pz + 2, coralWallFn, 'ashlar');
    fillBox(g, px - 2, 14, pz - 2, px + 2, 17, pz + 2, friezePlasterFn, 'plaster');
    fillBox(g, px - 1, 18, pz - 1, px + 1, 19, pz + 1, brassFn, 'brass');
    // Sun-silvered sculpted driftwood main column (`y = 20..59`)
    fillCylinderY(g, px, pz, 20, 59, 2.4, driftwoodFn, 'timber');
    // Carved iron tie collar & upper capital corbel bracket
    fillCylinderY(g, px, pz, 48, 49, 2.7, ironFn, 'iron');
    fillBox(g, px - 3, 56, pz - 3, px + 3, 60, pz + 3, darkDriftFn, 'timber');
    fillBox(g, px - 2, 60, pz - 2, px + 2, 62, pz + 2, endgrainFn, 'endgrain');
  }

  // Diagonal low balustrade railings connecting diagonal pier pairs (cardinal arches STAY 100% OPEN!)
  const diagPairs = [
    [[-51, -21], [-21, -51]],
    [[51, -21], [21, -51]],
    [[-51, 21], [-21, 51]],
    [[51, 21], [21, 51]],
  ];
  for (const [[ax, az], [bx, bz]] of diagPairs) {
    const p0x = Math.round(CX + ax);
    const p0z = Math.round(CZ + az);
    const p1x = Math.round(CX + bx);
    const p1z = Math.round(CZ + bz);
    // Low coral curb & upper driftwood rail spanning diagonal corner side
    drawBeam6(g, p0x, 8, p0z, p1x, 8, p1z, coralWallFn, 'ashlar', 1, 3, 1);
    drawBeam6(g, p0x, 18, p0z, p1x, 18, p1z, driftwoodFn, 'timber', 1, 1, 1);
    // Turquoise sea-glass vigil lantern standing atop diagonal outer corner stone!
    const mx = Math.round((p0x + p1x) * 0.5 + Math.sign(ax + bx) * 14);
    const mz = Math.round((p0z + p1z) * 0.5 + Math.sign(az + bz) * 14);
    drawPostLantern(g, mx, 4, mz, 18, coralWallFn, 'ashlar', ironFn, 'iron', brassFn, 'brass', turquoiseGlowFn);
  }

  // Upper Octagonal Ring Beam & Carved Frieze (strictly above y = 52 -> >= 2.20m arch headroom!)
  for (let i = 0; i < 8; i += 1) {
    const order = [
      [-51, -21], [-21, -51], [21, -51], [51, -21],
      [51, 21], [21, 51], [-21, 51], [-51, 21],
    ];
    const [ax, az] = order[i];
    const [bx, bz] = order[(i + 1) % 8];
    const p0x = Math.round(CX + ax);
    const p0z = Math.round(CZ + az);
    const p1x = Math.round(CX + bx);
    const p1z = Math.round(CZ + bz);
    drawBeam6(g, p0x, 56, p0z, p1x, 56, p1z, darkDriftFn, 'timber', 2, 3, 2);
    drawBeam6(g, p0x, 60, p0z, p1x, 60, p1z, friezePlasterFn, 'plaster', 1, 2, 1);
    // Graceful high curved knee braces framing cardinal arches (strictly y >= 49!)
    const mx = Math.round((p0x + p1x) * 0.5);
    const mz = Math.round((p0z + p1z) * 0.5);
    drawBeam6(g, p0x, 49, p0z, Math.round((p0x + mx) * 0.5), 57, Math.round((p0z + mz) * 0.5), driftwoodFn, 'timber', 1, 1, 1);
    drawBeam6(g, p1x, 49, p1z, Math.round((p1x + mx) * 0.5), 57, Math.round((p1z + mz) * 0.5), driftwoodFn, 'timber', 1, 1, 1);
  }

  // 3. Heavy Internal Tide-Bell Crossbeam Ring & Suspended Brass Tide-Bell (`y = 37..70`, CLEARLY VISIBLE!)
  drawBeam6(g, 26, 65, Math.round(CZ), 120, 65, Math.round(CZ), darkDriftFn, 'timber', 1, 3, 2);
  drawBeam6(g, Math.round(CX), 65, 26, Math.round(CX), 65, 120, darkDriftFn, 'timber', 2, 3, 1);
  fillBox(g, 69, 64, 69, 78, 69, 78, brassFn, 'brass');
  // Thick 2-vox forged iron yoke & suspension chain dropping bell straight into clear view!
  fillBox(g, 72, 52, 72, 75, 65, 75, ironFn, 'iron');
  // Flared Hollow Octagonal Brass Tide-Bell (`y = 38..52`, visible through all 4 open arches!)
  for (let by = 38; by <= 52; by += 1) {
    const t = (by - 38) / 14;
    const outerR = 8.4 * (1 - t * 0.38) + (t < 0.16 ? 1.1 : 0);
    const innerR = by >= 50 ? -1 : Math.max(1.8, outerR - 2.0);
    const isBand = by === 41 || by === 47;
    fillCylinderY(g, CX, CZ, by, by, outerR, isBand ? ironFn : brassFn, isBand ? 'iron' : 'brass', innerR);
  }
  // Solidly anchored bell clapper shaft hanging cleanly from interior bell crown
  fillBox(g, 73, 35, 73, 74, 51, 74, ironFn, 'iron');
  fillEllipsoid(g, CX, 35, CZ, 2.2, 1.9, 2.2, brassFn, 'brass');

  // 4. Two-Tier Scalloped Teal-Glazed Tile Octagonal Roof & Upturned Coastal Eaves (`y = 58..133`)
  // Lower sweeping concave-curved octagonal eaves (y = 58..88, radius 64 -> 26)
  for (let y = 58; y <= 88; y += 1) {
    const t = (y - 58) / 30;
    const r = Math.round(63 - Math.pow(t, 0.72) * 38);
    const inner = Math.max(1, r - 6);
    const isScallopBand = (y % 4 === 0);
    fillOctagonY(
      g,
      CX,
      CZ,
      y,
      y,
      r,
      isScallopBand ? ridgeTileFn : tealGlazeFn,
      isScallopBand ? 'tile' : 'glaze',
      inner
    );
    // Warm timber underside soffit ring visible from below arches
    if (y === 60 || y === 64 || y === 70) {
      fillOctagonY(g, CX, CZ, y - 1, y - 1, r - 2, driftwoodFn, 'timber', Math.max(1, inner - 1));
    }
  }
  // 8 upturned Lurelin/East-coastal dragon-wave corner eave ribs + hanging turquoise sea-glass lanterns!
  const cornerAngles = [22.5, 67.5, 112.5, 157.5, 202.5, 247.5, 292.5, 337.5];
  for (let i = 0; i < cornerAngles.length; i += 1) {
    const a = (cornerAngles[i] * Math.PI) / 180;
    const ex0 = Math.round(CX + Math.cos(a) * 28);
    const ez0 = Math.round(CZ + Math.sin(a) * 28);
    const ex1 = Math.round(CX + Math.cos(a) * 65);
    const ez1 = Math.round(CZ + Math.sin(a) * 65);
    drawBeam6(g, ex0, 86, ez0, ex1, 61, ez1, ridgeTileFn, 'tile', 1, 2, 1);
    // Graceful tapered upward-curling brass wave-horn corner finial!
    const ux = Math.sign(Math.cos(a));
    const uz = Math.sign(Math.sin(a));
    fillBox(g, ex1 - 1, 61, ez1 - 1, ex1 + 1, 63, ez1 + 1, brassFn, 'brass');
    fillBox(g, ex1 + ux - 1, 63, ez1 + uz - 1, ex1 + ux + 1, 65, ez1 + uz + 1, brassFn, 'brass');
    fillBox(g, ex1 + ux * 2, 65, ez1 + uz * 2, ex1 + ux * 2 + 1, 67, ez1 + uz * 2 + 1, brassFn, 'brass');
    // Alternate draped silk prayer ribbons & glowing turquoise sea-glass hanging lanterns!
    const lx = Math.round(CX + Math.cos(a) * 58);
    const lz = Math.round(CZ + Math.sin(a) * 58);
    if (i % 2 === 0) {
      drawHangingLantern(g, lx, 63, lz, 3, ironFn, 'iron', brassFn, turquoiseGlowFn);
    } else {
      fillBox(g, lx, 44, lz, lx + 2, 63, lz + 2, silkSeafoamFn, 'silk');
      fillBox(g, lx, 40, lz, lx + 1, 44, lz + 1, silkPearlFn, 'silk');
    }
  }
  // Slimmed silk blessing bunting tucked high on arch frieze (y = 55..58, zero occlusion on tide-bell!)
  for (const [bx, bz, isX] of [[73, 21, true], [73, 125, true], [21, 73, false], [125, 73, false]]) {
    if (isX) {
      fillBox(g, bx - 12, 56, bz, bx + 12, 58, bz + 2, silkPearlFn, 'silk');
      fillBox(g, bx - 12, 54, bz, bx - 7, 56, bz + 1, silkSeafoamFn, 'silk');
      fillBox(g, bx + 7, 54, bz, bx + 12, 56, bz + 1, silkSeafoamFn, 'silk');
    } else {
      fillBox(g, bx, 56, bz - 12, bx + 2, 58, bz + 12, silkPearlFn, 'silk');
      fillBox(g, bx, 54, bz - 12, bx + 1, 56, bz - 7, silkSeafoamFn, 'silk');
      fillBox(g, bx, 54, bz + 7, bx + 1, 56, bz + 12, silkSeafoamFn, 'silk');
    }
  }

  // Upper Lantern Clerestory Neck Collar (`y = 87..97`)
  fillOctagonY(g, CX, CZ, 87, 96, 26, coralWallFn, 'ashlar', 20);
  // Subtle recessed turquoise glow clerestory slits facing 4 cardinal angles
  for (const [sx, sz] of [[CX, 47], [CX, 99], [47, CZ], [99, CZ]]) {
    fillBox(g, Math.round(sx) - 3, 90, Math.round(sz) - 3, Math.round(sx) + 3, 94, Math.round(sz) + 3, turquoiseGlowFn, 'emissive_rune');
  }
  fillOctagonY(g, CX, CZ, 96, 98, 28, darkDriftFn, 'timber', 18);

  // Upper Scalloped Crown Roof (`y = 97..119`, radius 33 -> 6)
  for (let y = 97; y <= 119; y += 1) {
    const t = (y - 97) / 22;
    const r = Math.max(4, Math.round(33 - Math.pow(t, 0.78) * 28));
    const isBand = (y % 4 === 0);
    fillOctagonY(g, CX, CZ, y, y, r, isBand ? ridgeTileFn : tealGlazeFn, isBand ? 'tile' : 'glaze');
  }
  // Ornate Stepped Brass Lotus & Conch Spire Finial (`y = 119..133`, exact 6.70m even-odd peak!)
  fillCylinderY(g, CX, CZ, 119, 122, 6.2, brassFn, 'brass');
  fillCylinderY(g, CX, CZ, 123, 125, 4.4, coralAccentFn, 'tile');
  fillCylinderY(g, CX, CZ, 126, 128, 3.2, brassFn, 'brass');
  fillBox(g, 71, 129, 71, 76, 131, 76, pearlGlazeFn, 'glaze');
  // Grounded 4x2x4 peak cap aligned strictly at y = 132..133
  fillBox(g, 72, 132, 72, 75, 133, 75, brassFn, 'brass');

  // 5. Central Dry Coral Offering Table & Offerings (`x = 64..83, z = 64..83, y = 8..25`)
  // Carved stepped coral-limestone pedestal base
  fillBox(g, 65, 8, 65, 82, 10, 82, coralWallFn, 'ashlar');
  fillBox(g, 67, 11, 67, 80, 17, 80, friezePlasterFn, 'plaster');
  // Tabletop slab with chamfered corners & dry coral accent frieze
  fillBox(g, 64, 18, 64, 83, 21, 83, coralStoneFn, 'ashlar');
  fillBox(g, 64, 19, 64, 83, 19, 83, coralAccentFn, 'tile');
  // Dry scalloped brass offering bowl centered cleanly (ZERO static water inside!)
  fillCylinderY(g, CX, CZ, 22, 23, 4.2, brassFn, 'brass');
  fillCylinderY(g, CX, CZ, 24, 25, 5.2, brassFn, 'brass', 3.4);
  clearBoxSafe(g, 71, 24, 71, 76, 27, 76);
  // Giant pearl-white conch shell & pink-coral branch fan offerings flanking bowl
  fillEllipsoid(g, 67, 23, 70, 2.5, 1.8, 3.2, pearlGlazeFn, 'glaze');
  fillBox(g, 79, 22, 68, 80, 28, 69, coralAccentFn, 'tile');
  drawBeam6(g, 79, 25, 68, 82, 29, 71, coralAccentFn, 'tile', 1, 1, 1);
  // Small glowing turquoise sea-glass vigil candles sitting on altar front corners
  for (const [cx, cz] of [[67, 80], [80, 80]]) {
    fillBox(g, cx - 1, 22, cz - 1, cx + 1, 23, cz + 1, brassFn, 'brass');
    fillBox(g, cx, 24, cz, cx + 1, 27, cz + 1, turquoiseGlowFn, 'emissive_rune');
  }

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
  handle.cardinalArchChecks = cardinalArchChecks;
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
  cardinalArchChecks,
  fluidContainers,
  fluidSources,
  SURFACE_SPANS,
  buildGrid,
  build,
  buildVisual,
  buildAtomicBuffers,
});
