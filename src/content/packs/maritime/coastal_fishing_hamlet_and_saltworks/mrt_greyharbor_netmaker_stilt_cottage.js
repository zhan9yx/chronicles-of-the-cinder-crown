/**
 * @file src/content/packs/maritime/coastal_fishing_hamlet_and_saltworks/mrt_greyharbor_netmaker_stilt_cottage.js
 * Wave 17B-2 Coastal Hamlet 1/4: `mrt_greyharbor_netmaker_stilt_cottage`
 * (Greyharbor Netmaker's Stilt Cottage)
 *
 * Sculpted at VS = 0.05m (20 vox/m), BotW-Lurelin / DQB2-inspired driftwood coastal stilt home:
 * - Grid dims: 144 x 124 x 116, occupied X = 4..139 (6.80m), Y = 0..119 (6.00m), Z = 4..111 (5.40m).
 * - Dry rippled low-tide sandbar pad & barnacled cobble footings (ZERO static water!).
 * - 12 heavy cross-braced driftwood/oak stilts supporting an open wraparound boardwalk deck (`y = 18..20`).
 * - Steep weathered cedar-shingle gable roof with exposed rafter tails, front dormer, fish weathervane finial.
 * - Draped 2-vox diamond-mesh drying fish-nets (`fabric`), wicker lobster pots (`thatch`), coiled hemp ropes,
 *   navy/amber pennant bunting (`silk`), glowing oil-lamp porch lanterns (`emissive_rune`), and dry brine cask.
 * - Unobstructed open doorway (`x = 44..71` = 1.40m wide, `y = 21..58` = 1.90m tall, 0 blocked voxels).
 *
 * Pure JS, zero three imports, zero fallback matte, zero static fluids, zero emoji/middots.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  VOXEL_SIZE_METERS,
  clearBoxSafe,
  drawBeam6,
  drawCatenary6,
  drawDryBarrel,
  drawHangingLantern,
  drawLine6,
  drawLobsterPot,
  drawPostLantern,
  drawRopeCoil,
  fillBox,
  fillCylinderY,
  fillEllipsoid,
  finishCoastalHandle,
  hash2,
  hash3,
  lerpColorHex,
  makeMottledColor,
  makeShingleColor,
  makeTidalCobbleColor,
  makeWeatheredPlankColor,
  pinFootprintBounds,
  shadeColorHex,
} from './coastal_helpers.js';

export const entryId = 'mrt_greyharbor_netmaker_stilt_cottage';
export const VOXEL_SIZE = VOXEL_SIZE_METERS;
export const BIOME_ID = 'coastal_saltmarsh_harbor';
export const ATLAS_BELT_ID = 'eastmere_lowlands';
export const POLITY_ID = 'kingdom_greyharbor_south';
export const RARITY_TIER = 1;
export const SETTLEMENT_ROLE = 'netmaker_stilt_cottage';

const DIM_X = 144;
const DIM_Y = 124;
const DIM_Z = 116;

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'sand',
  'timber',
  'endgrain',
  'tile',
  'thatch',
  'fabric',
  'silk',
  'brass',
  'iron',
  'emissive_rune',
]);

export const spec = Object.freeze({
  id: entryId,
  name: '灰港织网人高脚木屋',
  nameEn: "Greyharbor Netmaker's Stilt Cottage",
  lore: '架设于退潮沙洲卵石上的灰港风化浮木高脚小屋，雪松木瓦坡顶与敞阔木栈道间悬满晒干的渔网与编藤龙虾笼，门廊油灯在咸湿海风中摇曳暖光，迎接归港渔船。',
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
  hasDormers: true,
  hasChimney: false,
  windowStyle: 'shuttered_harbor_casement',
  biomeIds: Object.freeze(['coastal_saltmarsh_harbor']),
  tags: Object.freeze([
    'coastal_fishing_hamlet_and_saltworks',
    'netmaker_cottage',
    'stilt_house',
    'fishing_village',
    'coastal_saltmarsh_harbor',
    'eastmere_lowlands',
    'kingdom_greyharbor_south',
    'maritime',
  ]),
});

export const passageCheck = Object.freeze({
  axis: 'z',
  x0: 44,
  x1: 71, // 28 vox = 1.40m exact unobstructed doorway width!
  y0: 21,
  y1: 58, // 38 vox = 1.90m unobstructed headroom!
  z0: 66,
  z1: 96,
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'cask_netmaker_brine_barrel',
    kind: 'open_basin',
    fluidType: 'water',
    centerMeters: Object.freeze({ x: -1.9, y: 1.3, z: 0.45 }),
    rimY: 1.65,
    capacityLiters: 90,
    closedShell: true,
    dryShell: true,
    forbidStaticWater: true,
    initialMass: 0,
  }),
]);

export const fluidSources = Object.freeze([]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_netmaker_door',
    role: 'enter',
    portId: 'cottage_door',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -0.7, y: 1.05, z: 2.0 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -0.7, y: 1.05, z: 0.75 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -0.7, y: 1.05, z: -0.4 }), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'sock_netmaker_drying_rack',
    role: 'interact',
    portId: 'net_drying_rack',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 2.15, y: 1.05, z: 0.8 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 2.15, y: 1.05, z: 0.25 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 2.15, y: 1.05, z: 1.1 }), yaw: Math.PI }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'cottage_door', kind: 'control', socket: 'sock_netmaker_door', at: Object.freeze([-0.7, 1.05, 0.75]) }),
    Object.freeze({ id: 'net_drying_rack', kind: 'control', socket: 'sock_netmaker_drying_rack', at: Object.freeze([2.15, 1.05, 0.25]) }),
  ]),
});

export const SURFACE_SPANS = Object.freeze([
  Object.freeze({
    id: `span_${entryId}_tidal_sandbar`,
    minX: -3.2,
    maxX: 3.2,
    minZ: -2.5,
    maxZ: 2.5,
    topY: 0.1,
    bottomY: 0.0,
    normal: Object.freeze({ x: 0, y: 1, z: 0 }),
    walkable: true,
    surfaceType: 'sand',
  }),
  Object.freeze({
    id: `span_${entryId}_boardwalk_porch`,
    minX: -2.9,
    maxX: 2.4,
    minZ: 0.75,
    maxZ: 1.95,
    topY: 1.05,
    bottomY: 0.9,
    normal: Object.freeze({ x: 0, y: 1, z: 0 }),
    walkable: true,
    surfaceType: 'timber',
  }),
  Object.freeze({
    id: `span_${entryId}_cottage_interior`,
    minX: -2.3,
    maxX: 0.9,
    minZ: -1.65,
    maxZ: 0.75,
    topY: 1.05,
    bottomY: 0.9,
    normal: Object.freeze({ x: 0, y: 1, z: 0 }),
    walkable: true,
    surfaceType: 'timber',
  }),
  Object.freeze({
    id: `span_${entryId}_side_net_deck`,
    minX: 1.05,
    maxX: 2.85,
    minZ: -1.5,
    maxZ: 1.5,
    topY: 1.05,
    bottomY: 0.9,
    normal: Object.freeze({ x: 0, y: 1, z: 0 }),
    walkable: true,
    surfaceType: 'timber',
  }),
]);

function drawDrapedFishNetX(g, x0, x1, yTop, yBot, zBase, netFn, floatFn, ropeFn) {
  // 2-vox top headrope anchored across horizontal spar
  fillBox(g, x0, yTop - 1, zBase, x1, yTop, zBase + 1, ropeFn, 'thatch');
  // Cork float beads along top headrope
  for (let x = x0 + 4; x <= x1 - 4; x += 9) {
    fillBox(g, x, yTop - 1, zBase - 1, x + 2, yTop + 1, zBase + 2, floatFn, 'thatch');
  }
  const span = Math.max(1, x1 - x0);
  // Thick 2-vox scalloped diamond fish-net lattice (6-connected up to headrope & bottom edge!)
  for (let x = x0; x <= x1; x += 1) {
    const t = (x - x0) / span;
    const scallop = Math.round(Math.sin(t * Math.PI) * 5.0 + Math.sin(t * Math.PI * 3) * 1.4);
    const localBot = yBot + (x === x0 || x === x1 ? 0 : Math.max(0, 6 - scallop));
    const swayZ = Math.round(Math.sin(t * Math.PI) * 2.0);
    for (let y = localBot; y <= yTop - 1; y += 1) {
      const dy = yTop - y;
      const depthZ = zBase + Math.round(swayZ * (dy / Math.max(1, yTop - localBot)));
      const d1 = (x + y) % 6;
      const d2 = (x - y + 600) % 6;
      const isBorder = x <= x0 + 1 || x >= x1 - 1 || y <= localBot + 1;
      if (isBorder || d1 <= 1 || d2 <= 1) {
        fillBox(g, x, y, depthZ, x, y, depthZ + 1, netFn, 'fabric');
      }
    }
  }
  // Bottom weighted lead-line border tying cleanly into posts
  for (let x = x0; x <= x1; x += 1) {
    const t = (x - x0) / span;
    const scallop = Math.round(Math.sin(t * Math.PI) * 5.0 + Math.sin(t * Math.PI * 3) * 1.4);
    const localBot = yBot + (x === x0 || x === x1 ? 0 : Math.max(0, 6 - scallop));
    const depthZ = zBase + Math.round(Math.sin(t * Math.PI) * 2.0);
    fillBox(g, x, localBot, depthZ, x, localBot + 1, depthZ + 1, ropeFn, 'thatch');
  }
}

export function buildGrid() {
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VOXEL_SIZE,
    materialKeys: MATERIAL_KEYS,
  });

  // Grounded palette: weathered driftwood, warm oak, mossy cedar shingles, seafoam/sage fish-nets, golden oil lamps
  const sandFn = (x, y, z) => {
    const ripple = Math.sin(z * 0.24 + Math.sin(x * 0.08) * 1.6) * 0.5 + 0.5;
    const h = hash2(x >> 2, z >> 2, 1711);
    return lerpColorHex(0xcab68f, 0xe0cfa9, ripple * 0.55 + h * 0.45);
  };
  const cobbleFn = makeTidalCobbleColor(0x7c8284, 0x4b6350, 9, 1721);
  const ashlarStepFn = paint('ashlar', 0xbab4a4, { plane: 'xz', blockW: 7, blockD: 6, variance: 0.09 });
  const driftwoodFn = (x, y, z) => {
    const base = makeWeatheredPlankColor(0x8a7d6c, 3, 20, 'x', 1733, 0.09)(x, y, z);
    const damp = y <= 8 ? 0.68 + (y / 8) * 0.32 : 1.0;
    return shadeColorHex(base, damp);
  };
  const darkOakFn = paint('timber', 0x523b2a, { plane: 'xy', plankW: 3, plankLen: 16, variance: 0.09 });
  const deckPlankFn = makeWeatheredPlankColor(0x9a7b58, 3, 22, 'x', 1741, 0.09);
  const endgrainFn = paint('endgrain', 0xc9a36f, { variance: 0.09 });
  const shingleFn = makeShingleColor(0x6e4e38, 0x4f615d, 3, 5, 1753);
  const ridgeTileFn = paint('tile', 0x3b5862, { plane: 'xz', courseH: 4, blockW: 6, variance: 0.09 });
  const wickerFn = paint('thatch', 0xb5915b, { variance: 0.1 });
  const ropeFn = makeMottledColor(0x8e7249, 0xb89b6a, 1759, 1);
  const netFabricFn = makeMottledColor(0x5f7d76, 0x99aba0, 1777, 1);
  const sailNavyFn = paint('silk', 0x203a5e, { variance: 0.08 });
  const pennantGoldFn = paint('silk', 0xdba83e, { variance: 0.08 });
  const brassFn = paint('metal', 0xc99c3c, { variance: 0.1 });
  const ironFn = paint('metal', 0x32373f, { variance: 0.08 });
  const glowAmberFn = (x, y, z) => {
    const p = Math.sin(x * 0.36 + y * 0.4 + z * 0.36) * 0.5 + 0.5;
    return p > 0.68 ? 0xfff2be : p > 0.3 ? 0xf6bc5a : 0xd68934;
  };
  const shutterTealFn = paint('timber', 0x326a73, { plane: 'xy', plankW: 3, plankLen: 14, variance: 0.08 });

  // 1. Dry Rippled Tidal Sandbar Pad & Barnacled Cobble Footings (y = 0..1)
  fillBox(g, 4, 0, 4, 139, 1, 111, sandFn, 'sand');
  pinFootprintBounds(g, 4, 139, 4, 111, 71, 57, sandFn, 'sand');
  // Scattered dry river-cobble landing clusters around stilt base
  for (const [rx, rz, rr] of [
    [14, 16, 6], [24, 98, 5], [116, 100, 6], [128, 22, 5], [88, 98, 4], [108, 18, 5],
  ]) {
    fillEllipsoid(g, rx, 2, rz, rr, 2.4, rr * 0.85, cobbleFn, 'stone');
  }
  // Broad dressed flagstone dry step apron at bottom of front staircase
  fillBox(g, 38, 0, 96, 77, 2, 111, ashlarStepFn, 'ashlar');
  fillBox(g, 40, 2, 99, 75, 2, 110, ashlarStepFn, 'ashlar');

  // 2. Heavy Cross-Braced Driftwood & Oak Stilts (y = 2..19)
  const stiltXs = [16, 42, 72, 96, 128];
  const stiltZs = [16, 52, 90];
  for (const sx of stiltXs) {
    for (const sz of stiltZs) {
      // Barnacled coastal boulder footing collar grounding each stilt firmly
      fillCylinderY(g, sx, sz, 1, 4, 4.1, cobbleFn, 'stone');
      // Heavy 5x5 weathered driftwood timber pile rising solidly into deck joists
      fillBox(g, sx - 2, 2, sz - 2, sx + 2, 19, sz + 2, driftwoodFn, 'timber');
      // Dark iron banding near mid-height
      fillBox(g, sx - 2, 11, sz - 2, sx + 2, 12, sz + 2, ironFn, 'iron');
    }
  }
  // Diagonal cross-braces between adjacent stilts (kept outside central stair entry!)
  const xPairs = [[16, 42], [72, 96], [96, 128]];
  for (const [xa, xb] of xPairs) {
    for (const sz of [16, 90]) {
      drawBeam6(g, xa, 6, sz - 1, xb, 17, sz - 1, darkOakFn, 'timber', 1, 1, 1);
      drawBeam6(g, xa, 17, sz - 1, xb, 6, sz - 1, darkOakFn, 'timber', 1, 1, 1);
    }
  }
  for (const [za, zb] of [[16, 52], [52, 90]]) {
    for (const sx of [16, 128]) {
      drawBeam6(g, sx - 1, 6, za, sx - 1, 17, zb, darkOakFn, 'timber', 1, 1, 1);
      drawBeam6(g, sx - 1, 17, za, sx - 1, 6, zb, darkOakFn, 'timber', 1, 1, 1);
    }
  }
  // Heavy under-deck timber girder beams
  for (const sz of stiltZs) {
    fillBox(g, 12, 16, sz - 2, 132, 18, sz + 2, darkOakFn, 'timber');
  }
  for (const sx of stiltXs) {
    fillBox(g, sx - 2, 16, 12, sx + 2, 18, 94, darkOakFn, 'timber');
  }

  // 3. Elevated Wraparound Boardwalk Deck (y = 18..20, topY = 1.05m)
  fillBox(g, 12, 18, 12, 132, 20, 94, deckPlankFn, 'timber');
  // Exposed oak joist endgrain pegs protruding neatly along outer deck fascia
  for (let x = 14; x <= 130; x += 8) {
    fillBox(g, x, 17, 94, x + 2, 19, 95, endgrainFn, 'endgrain');
    fillBox(g, x, 17, 11, x + 2, 19, 12, endgrainFn, 'endgrain');
  }
  for (let z = 14; z <= 92; z += 8) {
    fillBox(g, 11, 17, z, 12, 19, z + 2, endgrainFn, 'endgrain');
    fillBox(g, 132, 17, z, 133, 19, z + 2, endgrainFn, 'endgrain');
  }

  // Broad Unobstructed Front Timber Dock Stairs rising y = 2..20 along z = 109..94 (`x = 44..71`)
  for (let step = 0; step < 9; step += 1) {
    const syTop = 2 + step * 2;
    const sz = 109 - step * 2;
    fillBox(g, 42, 0, sz - 1, 73, syTop, sz + 1, deckPlankFn, 'timber');
    // Side stair stringers grounding cleanly down to sandbar
    fillBox(g, 39, 0, sz - 1, 41, syTop + 2, sz + 1, darkOakFn, 'timber');
    fillBox(g, 74, 0, sz - 1, 76, syTop + 2, sz + 1, darkOakFn, 'timber');
  }
  // Staircase handrails anchored from bottom newel posts to porch rail posts
  fillBox(g, 38, 1, 108, 41, 19, 111, darkOakFn, 'timber');
  fillBox(g, 38, 20, 108, 41, 21, 111, endgrainFn, 'endgrain');
  fillBox(g, 74, 1, 108, 77, 19, 111, darkOakFn, 'timber');
  fillBox(g, 74, 20, 108, 77, 21, 111, endgrainFn, 'endgrain');
  drawBeam6(g, 39, 17, 109, 39, 34, 93, driftwoodFn, 'timber', 1, 1, 1);
  drawBeam6(g, 75, 17, 109, 75, 34, 93, driftwoodFn, 'timber', 1, 1, 1);

  // Outer Wraparound Deck Railings (leaving stair mouth x = 42..73 completely open!)
  const drawRailSpanX = (x0, x1, z) => {
    fillBox(g, x0, 32, z - 1, x1, 33, z + 1, driftwoodFn, 'timber');
    fillBox(g, x0, 25, z, x1, 26, z + 1, darkOakFn, 'timber');
    for (let x = x0; x <= x1; x += 8) {
      fillBox(g, x, 20, z - 1, x + 1, 33, z + 1, darkOakFn, 'timber');
    }
    // Rope swag lacing along rail lower bay
    drawCatenary6(g, [x0, 29, z + 1], [x1, 29, z + 1], 2.5, ropeFn, 'thatch', 0.85, 10);
  };
  const drawRailSpanZ = (x, z0, z1) => {
    fillBox(g, x - 1, 32, z0, x + 1, 33, z1, driftwoodFn, 'timber');
    fillBox(g, x, 25, z0, x + 1, 26, z1, darkOakFn, 'timber');
    for (let z = z0; z <= z1; z += 8) {
      fillBox(g, x - 1, 20, z, x + 1, 33, z + 1, darkOakFn, 'timber');
    }
  };
  drawRailSpanX(13, 39, 92);
  drawRailSpanX(75, 130, 92);
  drawRailSpanX(13, 130, 14);
  drawRailSpanZ(14, 14, 92);
  drawRailSpanZ(130, 14, 92);

  // Corner Tall Wharf Mooring Posts with Rope Coils & Brass Caps
  for (const [px, pz] of [[14, 92], [130, 92], [14, 14], [130, 14]]) {
    fillBox(g, px - 2, 20, pz - 2, px + 2, 38, pz + 2, darkOakFn, 'timber');
    fillBox(g, px - 2, 39, pz - 2, px + 2, 40, pz + 2, brassFn, 'brass');
  }

  // 4. Driftwood & Oak Netmaker Cottage Shell (`x = 22..93, z = 20..73, y = 21..64`)
  const wx0 = 22;
  const wx1 = 93;
  const wz0 = 20;
  const wz1 = 73;
  fillBox(g, wx0, 21, wz0, wx1, 64, wz1, driftwoodFn, 'timber');
  // Hollow cozy interior
  clearBoxSafe(g, wx0 + 4, 21, wz0 + 4, wx1 - 4, 61, wz1 - 4);
  // Corner heavy oak posts & horizontal belt rails
  for (const px of [wx0, wx1 - 3]) {
    for (const pz of [wz0, wz1 - 3]) {
      fillBox(g, px - 1, 21, pz - 1, px + 3, 65, pz + 3, darkOakFn, 'timber');
    }
  }
  for (const ry of [21, 42, 62]) {
    fillBox(g, wx0 - 1, ry, wz0 - 1, wx1 + 1, ry + 2, wz0 + 1, darkOakFn, 'timber');
    fillBox(g, wx0 - 1, ry, wz1 - 1, wx1 + 1, ry + 2, wz1 + 1, darkOakFn, 'timber');
    fillBox(g, wx0 - 1, ry, wz0 - 1, wx0 + 1, ry + 2, wz1 + 1, darkOakFn, 'timber');
    fillBox(g, wx1 - 1, ry, wz0 - 1, wx1 + 1, ry + 2, wz1 + 1, darkOakFn, 'timber');
  }
  // Diagonal braces on outer cottage bays
  drawBeam6(g, wx0 + 2, 44, wz1, wx0 + 16, 61, wz1, darkOakFn, 'timber', 1, 1, 1);
  drawBeam6(g, wx1 - 4, 44, wz1, wx1 - 17, 61, wz1, darkOakFn, 'timber', 1, 1, 1);

  // Unobstructed Open Doorway (`x = 44..71` = 1.40m wide, `y = 21..58` = 1.90m tall!)
  clearBoxSafe(g, 44, 21, wz1 - 6, 71, 58, wz1 + 2);
  // Carved timber jambs & brass header trim strictly outside clear box!
  fillBox(g, 40, 21, wz1 - 2, 43, 60, wz1 + 2, darkOakFn, 'timber');
  fillBox(g, 72, 21, wz1 - 2, 75, 60, wz1 + 2, darkOakFn, 'timber');
  fillBox(g, 39, 59, wz1 - 2, 76, 62, wz1 + 2, darkOakFn, 'timber');
  fillBox(g, 43, 59, wz1 + 2, 72, 60, wz1 + 3, brassFn, 'brass');
  // Heavy ajar plank cottage door tucked inside west jamb (`x = 34..37`, safely outside 44..71!)
  fillBox(g, 34, 21, wz1 - 16, 37, 56, wz1 - 5, darkOakFn, 'timber');
  for (const hy of [27, 40, 50]) {
    fillBox(g, 36, hy, wz1 - 15, 38, hy + 1, wz1 - 5, ironFn, 'iron');
  }
  fillBox(g, 38, 37, wz1 - 14, 38, 39, wz1 - 12, brassFn, 'brass');

  // Cozy interior net-mending table & hanging lantern visible through open door
  fillBox(g, 40, 21, 30, 74, 32, 40, darkOakFn, 'timber');
  clearBoxSafe(g, 43, 21, 32, 71, 29, 38);
  fillBox(g, 46, 33, 33, 58, 36, 38, netFabricFn, 'fabric');
  fillBox(g, 62, 33, 34, 67, 36, 37, wickerFn, 'thatch');
  drawHangingLantern(g, 57, 62, 49, 4, ironFn, 'iron', brassFn, glowAmberFn);

  // Shuttered glowing casement windows on West, East, Rear, and right Front face
  const buildSideWindowX = (wallX, outDir, z0, z1, y0, y1) => {
    const mz = Math.round((z0 + z1) * 0.5);
    const my = Math.round((y0 + y1) * 0.5);
    clearBoxSafe(g, wallX - 2, y0, z0, wallX + 3, y1, z1);
    fillBox(g, wallX - outDir * 2, y0, z0, wallX - outDir, y1, z1, glowAmberFn, 'emissive_rune');
    fillBox(g, wallX, y0, mz, wallX + outDir, y1, mz + 1, darkOakFn, 'timber');
    fillBox(g, wallX, my, z0, wallX + outDir, my + 1, z1, darkOakFn, 'timber');
    // Sill & header
    fillBox(g, wallX + outDir, y0 - 2, z0 - 2, wallX + outDir * 3, y0 - 1, z1 + 2, endgrainFn, 'endgrain');
    fillBox(g, wallX + outDir, y1 + 1, z0 - 2, wallX + outDir * 2, y1 + 2, z1 + 2, darkOakFn, 'timber');
    // Open coastal teal louvered shutters flanking window
    fillBox(g, wallX + outDir, y0, z0 - 6, wallX + outDir * 2, y1, z0 - 1, shutterTealFn, 'timber');
    fillBox(g, wallX + outDir, y0, z1 + 1, wallX + outDir * 2, y1, z1 + 6, shutterTealFn, 'timber');
  };
  buildSideWindowX(wx0, -1, 38, 54, 34, 49);
  buildSideWindowX(wx1, 1, 38, 54, 34, 49);
  // Front-left small porthole-style window (cleanly left of doorway!)
  clearBoxSafe(g, 26, 35, wz1 - 2, 37, 49, wz1 + 2);
  fillBox(g, 26, 35, wz1 - 3, 37, 49, wz1 - 2, glowAmberFn, 'emissive_rune');
  fillBox(g, 31, 35, wz1, 32, 49, wz1 + 1, darkOakFn, 'timber');
  fillBox(g, 26, 41, wz1, 37, 42, wz1 + 1, darkOakFn, 'timber');
  fillBox(g, 24, 33, wz1 + 1, 39, 34, wz1 + 3, endgrainFn, 'endgrain');
  // Front-right casement window
  clearBoxSafe(g, 78, 35, wz1 - 2, 88, 49, wz1 + 2);
  fillBox(g, 78, 35, wz1 - 3, 88, 49, wz1 - 2, glowAmberFn, 'emissive_rune');
  fillBox(g, 82, 35, wz1, 83, 49, wz1 + 1, darkOakFn, 'timber');
  fillBox(g, 78, 41, wz1, 88, 42, wz1 + 1, darkOakFn, 'timber');
  fillBox(g, 76, 33, wz1 + 1, 90, 34, wz1 + 3, endgrainFn, 'endgrain');
  // Rear twin windows (with interior mullions so interior sightlines stay cozy instead of flat orange!)
  for (const [rx0, rx1] of [[33, 49], [66, 82]]) {
    clearBoxSafe(g, rx0, 34, wz0 - 2, rx1, 49, wz0 + 3);
    fillBox(g, rx0, 34, wz0 + 1, rx1, 49, wz0 + 2, glowAmberFn, 'emissive_rune');
    const midX = Math.round((rx0 + rx1) * 0.5);
    fillBox(g, midX, 34, wz0 - 1, midX + 1, 49, wz0 + 3, darkOakFn, 'timber');
    fillBox(g, rx0, 41, wz0 - 1, rx1, 42, wz0 + 3, darkOakFn, 'timber');
    fillBox(g, rx0 - 2, 32, wz0 - 3, rx1 + 2, 33, wz0 - 1, endgrainFn, 'endgrain');
    fillBox(g, rx0 - 6, 34, wz0 - 2, rx0 - 1, 49, wz0 - 1, shutterTealFn, 'timber');
    fillBox(g, rx1 + 1, 34, wz0 - 2, rx1 + 6, 49, wz0 - 1, shutterTealFn, 'timber');
  }
  // Decorative side driftwood planter shelf & timber gable louvers on East (+X) and West (-X) faces
  fillBox(g, wx1 + 1, 68, 41, wx1 + 3, 82, 51, darkOakFn, 'timber');
  fillBox(g, wx1 + 2, 71, 43, wx1 + 4, 73, 49, shutterTealFn, 'timber');
  fillBox(g, wx1 + 2, 77, 43, wx1 + 4, 79, 49, shutterTealFn, 'timber');
  fillBox(g, wx0 - 3, 68, 41, wx0 - 1, 82, 51, darkOakFn, 'timber');
  fillBox(g, wx0 - 4, 71, 43, wx0 - 2, 73, 49, shutterTealFn, 'timber');
  fillBox(g, wx0 - 4, 77, 43, wx0 - 2, 79, 49, shutterTealFn, 'timber');
  // Leaning carved wooden rowing oar beside East cottage corner wall
  drawBeam6(g, wx1 + 6, 21, 56, wx1 + 1, 55, 59, endgrainFn, 'endgrain', 1, 1, 1);
  fillBox(g, wx1 + 5, 21, 54, wx1 + 7, 30, 58, shutterTealFn, 'timber');

  // 5. Steep Cedar-Shingle Gable Roof, Front Dormer & Fish Weathervane (`y = 60..119`)
  const ridgeZ = 46;
  const roofBaseY = 60;
  const roofPeakY = 102;
  // Triangular driftwood gable end walls at West & East ends
  for (let y = roofBaseY; y <= roofPeakY; y += 1) {
    const t = (y - roofBaseY) / (roofPeakY - roofBaseY);
    const half = Math.max(0, Math.round(28 * (1 - t)));
    if (half >= 1) {
      fillBox(g, wx0, y, ridgeZ - half, wx0 + 3, y, ridgeZ + half, driftwoodFn, 'timber');
      fillBox(g, wx1 - 3, y, ridgeZ - half, wx1, y, ridgeZ + half, driftwoodFn, 'timber');
      if (y === 74 || y === 88) {
        fillBox(g, wx0 - 1, y, ridgeZ - half, wx0, y + 1, ridgeZ + half, darkOakFn, 'timber');
        fillBox(g, wx1, y, ridgeZ - half, wx1 + 1, y + 1, ridgeZ + half, darkOakFn, 'timber');
      }
    }
  }
  // Exposed oak rafter tails (y >= 59 keeps porch doorway headroom completely clear!)
  for (let rx = 18; rx <= 98; rx += 10) {
    drawBeam6(g, rx, roofBaseY - 1, 13, rx, roofPeakY - 2, ridgeZ - 1, darkOakFn, 'timber', 1, 1, 1);
    drawBeam6(g, rx, roofBaseY - 1, 79, rx, roofPeakY - 2, ridgeZ + 1, darkOakFn, 'timber', 1, 1, 1);
  }
  // Thick 3-vox cedar shingle roof slopes overhanging gables cleanly
  for (let dz = 0; dz <= 34; dz += 1) {
    const t = dz / 34;
    const ry = Math.round(roofPeakY - t * 42);
    fillBox(g, 16, ry - 1, ridgeZ - dz, 99, ry + 1, ridgeZ - dz, shingleFn, 'tile');
    fillBox(g, 16, ry - 1, ridgeZ + dz, 99, ry + 1, ridgeZ + dz, shingleFn, 'tile');
    // Subtle raised weathered shingle lip bands
    if (dz > 1 && dz < 33 && dz % 5 === 0) {
      fillBox(g, 16, ry + 2, ridgeZ - dz, 99, ry + 2, ridgeZ - dz, ridgeTileFn, 'tile');
      fillBox(g, 16, ry + 2, ridgeZ + dz, 99, ry + 2, ridgeZ + dz, ridgeTileFn, 'tile');
    }
  }
  // Teal-slate ridge cap & curved timber bargeboard trim
  fillBox(g, 15, roofPeakY + 1, ridgeZ - 2, 100, roofPeakY + 4, ridgeZ + 2, ridgeTileFn, 'tile');
  fillBox(g, 15, roofPeakY + 5, ridgeZ - 1, 19, roofPeakY + 7, ridgeZ + 1, brassFn, 'brass');
  fillBox(g, 96, roofPeakY + 5, ridgeZ - 1, 100, roofPeakY + 7, ridgeZ + 1, brassFn, 'brass');

  // Charming Pitched Attic Dormer on Front Slope (`x = 46..68, z = 48..70`)
  fillBox(g, 46, 72, 48, 68, 88, 68, driftwoodFn, 'timber');
  clearBoxSafe(g, 50, 75, 62, 64, 84, 70);
  fillBox(g, 50, 75, 63, 64, 84, 64, glowAmberFn, 'emissive_rune');
  fillBox(g, 56, 75, 66, 58, 84, 68, darkOakFn, 'timber');
  fillBox(g, 50, 79, 66, 64, 80, 68, darkOakFn, 'timber');
  for (let dx = 0; dx <= 13; dx += 1) {
    const ry = Math.round(97 - dx * 0.72);
    fillBox(g, 57 - dx, ry, 47, 57 - dx, ry + 2, 71, shingleFn, 'tile');
    fillBox(g, 57 + dx, ry, 47, 57 + dx, ry + 2, 71, shingleFn, 'tile');
  }
  fillBox(g, 56, 97, 47, 58, 99, 71, ridgeTileFn, 'tile');

  // Tall Brass & Iron Fish Weathervane Finial crowning peak at `y = 119` (6.00m, 2x2 aligned!)
  fillBox(g, 56, roofPeakY + 2, ridgeZ - 1, 59, 113, ridgeZ + 2, ironFn, 'iron');
  fillBox(g, 55, 108, ridgeZ - 1, 60, 109, ridgeZ + 2, brassFn, 'brass');
  // Stylized 2-vox thick brass fish pointing toward harbor breeze
  fillBox(g, 46, 112, ridgeZ, 66, 115, ridgeZ + 1, brassFn, 'brass');
  fillBox(g, 52, 116, ridgeZ, 62, 117, ridgeZ + 1, brassFn, 'brass');
  fillBox(g, 66, 111, ridgeZ, 69, 116, ridgeZ + 1, brassFn, 'brass');
  // Grounded peak finial cap pinned across y = 118..119 (even-odd aligned!)
  fillBox(g, 56, 116, ridgeZ - 1, 59, 119, ridgeZ + 2, brassFn, 'brass');

  // 6. Open Front Porch Awning & Oil-Lamp Lanterns (keeps `y = 21..58` doorway 100% open!)
  fillBox(g, 36, 20, 88, 39, 61, 91, darkOakFn, 'timber');
  fillBox(g, 76, 20, 88, 79, 61, 91, darkOakFn, 'timber');
  fillBox(g, 35, 60, 87, 80, 63, 91, darkOakFn, 'timber');
  // Sloped coastal porch canopy roof anchored straight into cottage wall above lintel
  for (let dz = 0; dz <= 20; dz += 1) {
    const ry = Math.round(69 - dz * 0.30);
    fillBox(g, 33, ry, 72 + dz, 82, ry + 2, 72 + dz, shingleFn, 'tile');
  }
  // Glowing front porch oil-lamp post lanterns flanking doorway safely outside clear box
  drawPostLantern(g, 34, 21, 90, 26, darkOakFn, 'timber', ironFn, 'iron', brassFn, 'brass', glowAmberFn);
  drawPostLantern(g, 82, 21, 90, 26, darkOakFn, 'timber', ironFn, 'iron', brassFn, 'brass', glowAmberFn);
  // Decorative navy-and-gold pennant bunting strung cleanly along upper porch beam (y = 59..61)
  // plus central carved brass harbor-crest medallion framing the open doorway header!
  for (let i = 0; i < 5; i += 1) {
    const bx = 40 + i * 8;
    const isGold = (i & 1) === 1;
    fillBox(g, bx, 60, 92, bx + 5, 62, 93, isGold ? pennantGoldFn : sailNavyFn, 'silk');
    fillBox(g, bx + 1, 59, 92, bx + 4, 60, 93, isGold ? pennantGoldFn : sailNavyFn, 'silk');
  }
  fillBox(g, 52, 62, 91, 63, 68, 93, darkOakFn, 'timber');
  fillBox(g, 54, 64, 92, 61, 67, 94, brassFn, 'brass');
  fillBox(g, 56, 65, 93, 59, 66, 94, sailNavyFn, 'silk');
  // Small hanging brass oil-lamp lantern right under outer front porch beam (`x = 76`, outside clear box!)
  drawHangingLantern(g, 76, 61, 91, 2, ironFn, 'iron', brassFn, glowAmberFn);
  // Crisp flanking bunting draped safely across left & right outer deck corners (`x = 18..34`, `x = 81..96`)
  for (const bx of [19, 27, 83, 91]) {
    const isGold = bx === 27 || bx === 83;
    fillBox(g, bx, 27, 93, bx + 4, 32, 94, isGold ? pennantGoldFn : sailNavyFn, 'silk');
    fillBox(g, bx + 1, 25, 93, bx + 3, 27, 94, isGold ? pennantGoldFn : sailNavyFn, 'silk');
  }

  // 7. Right-Side Net-Drying Timber Gantry & Draped Drying Fish-Nets (`x = 98..129, z = 24..76`)
  for (const [gx, gz] of [[100, 28], [126, 28], [100, 74], [126, 74]]) {
    fillBox(g, gx, 20, gz, gx + 3, 66, gz + 3, darkOakFn, 'timber');
  }
  // Crossbars & sturdy knee braces
  fillBox(g, 99, 64, 28, 130, 67, 31, driftwoodFn, 'timber');
  fillBox(g, 99, 64, 74, 130, 67, 77, driftwoodFn, 'timber');
  fillBox(g, 100, 64, 28, 103, 67, 77, driftwoodFn, 'timber');
  fillBox(g, 126, 64, 28, 129, 67, 77, driftwoodFn, 'timber');
  drawBeam6(g, 102, 54, 29, 111, 64, 29, darkOakFn, 'timber', 1, 1, 1);
  drawBeam6(g, 126, 54, 29, 117, 64, 29, darkOakFn, 'timber', 1, 1, 1);
  drawBeam6(g, 102, 54, 75, 111, 64, 75, darkOakFn, 'timber', 1, 1, 1);
  drawBeam6(g, 126, 54, 75, 117, 64, 75, darkOakFn, 'timber', 1, 1, 1);
  // Two billowing draped drying fish-nets (`fabric`, 2-vox thick, 6-connected to posts & spars!)
  drawDrapedFishNetX(g, 102, 127, 64, 34, 74, netFabricFn, wickerFn, ropeFn);
  drawDrapedFishNetX(g, 102, 127, 64, 38, 28, netFabricFn, wickerFn, ropeFn);
  // Side wooden bench for mending nets beneath gantry
  fillBox(g, 104, 21, 50, 107, 27, 64, darkOakFn, 'timber');
  fillBox(g, 121, 21, 50, 124, 27, 64, darkOakFn, 'timber');
  fillBox(g, 102, 27, 48, 126, 29, 66, deckPlankFn, 'timber');
  // Draped spare fishing net trailing cleanly over left front porch rail
  drawDrapedFishNetX(g, 15, 36, 33, 21, 92, netFabricFn, wickerFn, ropeFn);

  // 8. Storytelling Props: Wicker Lobster Pots, Dry Brine Barrel, Rope Coils & Net Buoys
  drawLobsterPot(g, 16, 21, 76, 13, 9, 6, darkOakFn, wickerFn, ropeFn);
  drawLobsterPot(g, 18, 21, 62, 12, 8, 5, darkOakFn, wickerFn, ropeFn);
  drawLobsterPot(g, 84, 2, 99, 13, 9, 6, darkOakFn, wickerFn, ropeFn);
  drawLobsterPot(g, 102, 21, 79, 12, 9, 6, darkOakFn, wickerFn, ropeFn);
  // Dry stave rainwater/brine barrel on left porch deck (matches `fluidContainers`, ZERO water inside!)
  drawDryBarrel(g, 33, 21, 66, 12, 4.4, deckPlankFn, ironFn, endgrainFn, true);
  // Heavy coiled hemp mooring lines & glass/wood net buoys
  drawRopeCoil(g, 118, 21, 82, 4.2, ropeFn);
  drawRopeCoil(g, 26, 21, 48, 3.6, ropeFn);
  drawRopeCoil(g, 26, 2, 101, 4.5, ropeFn);
  // Colored painted timber harbor buoy hanging solidly against right front post
  drawLine6(g, 128, 36, 92, 124, 30, 93, ropeFn, 'thatch', 0.9);
  fillEllipsoid(g, 124, 28, 93, 2.8, 3.4, 2.8, pennantGoldFn, 'silk');
  fillBox(g, 122, 27, 91, 126, 28, 95, sailNavyFn, 'silk');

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
