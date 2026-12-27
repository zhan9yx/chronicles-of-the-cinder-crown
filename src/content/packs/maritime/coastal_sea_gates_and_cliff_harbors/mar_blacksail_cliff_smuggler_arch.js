/**
 * @file src/content/packs/maritime/coastal_sea_gates_and_cliff_harbors/mar_blacksail_cliff_smuggler_arch.js
 * Wave 16A-1 Coastal Landmark 2/4: `mar_blacksail_cliff_smuggler_arch`
 * (Blacksail Cliff Smuggler Arch)
 *
 * Sculpted at VS = 0.0625m (16 vox/m), clear smuggler cove arch along Z:
 * - Grid dims: 152 x 116 x 80 (9.50m W x 7.25m H x 5.00m D, even-odd aligned for 0.00% LOD drift).
 * - Craggy sea-carved columnar basalt cove cliffs with horizontal wave-cut ledges, stratified rock
 *   overhangs, olive coastal scrub/moss cushions on wet upper shelves.
 * - Unobstructed boat cove tunnel (`x = 56..95` = 2.50m wide, `y = 2..40` = 2.44m clear even at outer
 *   shoulders, >= 3.2m at vault crown — well above >= 1.80m!).
 * - Lashed driftwood smuggling catwalks hugging the left/right cliff tiers, braced diagonal stairs
 *   rising to a cliffside gantry deck, timber A-frame crane jib & hanging iron pulley hook over a
 *   side loading shelf (zero channel blockage!).
 * - Stacked iron-hooped rum barrels, contraband crates, hemp hawser coils, tattered black-and-crimson
 *   smuggler banner, and cantilevered hooded emerald-green smuggler signal lamp (`emissive_rune`).
 *
 * Pure JS, zero three imports, zero fallback matte, zero static fluids, zero emoji/middots.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  VOXEL_SIZE_METERS,
  buildCargoCrate,
  buildDryBarrel,
  buildLanternCage,
  buildRopeCoil,
  buildSwallowtailFlag,
  carveArchPassageZ,
  clearBoxSafe,
  drawCatenary6,
  drawLine6,
  drawTaperedBeam6,
  fillBox,
  fillCylinderY,
  fillEllipsoid,
  finishLandmarkHandle,
  hash2,
  hash3,
  makeMottledColor,
  makePlankColor,
  makeWeatheredAshlarColor,
} from './landmark_helpers.js';

export const entryId = 'mar_blacksail_cliff_smuggler_arch';
export const VOXEL_SIZE = VOXEL_SIZE_METERS;
export const BIOME_ID = 'coastal_saltmarsh_harbor';
export const ATLAS_BELT_ID = 'eastmere_lowlands';
export const POLITY_ID = 'black_sail_brotherhood';

const DIM_X = 152;
const DIM_Y = 116;
const DIM_Z = 80;
const CX = 75.5;

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'timber',
  'endgrain',
  'iron',
  'brass',
  'thatch',
  'fabric',
  'silk',
  'foliage',
  'glass',
  'emissive_rune',
]);

export const spec = Object.freeze({
  id: entryId,
  name: '黑帆岩崖走私拱窟',
  nameEn: 'Blacksail Cliff Smuggler Arch',
  lore: '玄武岩海蚀峭壁雕凿而成的隐秘走私拱门，捆扎漂流木栈道盘旋悬壁，岸侧木质起重吊钩、朗姆酒桶垛、残破黑红旗帜与带罩翡翠绿暗号灯笼在暗潮夜幕中静候黑帆快船。',
  category: 'complex',
  baseClass: 'ArchitecturalBuildingBase',
  buildingRole: 'smuggler_cliff_arch',
  biomeId: BIOME_ID,
  atlasBeltId: ATLAS_BELT_ID,
  polityId: POLITY_ID,
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  stories: 2,
  hasDormers: false,
  hasChimney: false,
  windowStyle: 'cliff_cove_arch_and_signal_lamp',
  biomeIds: Object.freeze(['coastal_saltmarsh_harbor']),
  tags: Object.freeze([
    'coastal_sea_gates_and_cliff_harbors',
    'smuggler_cove',
    'cliff_arch',
    'basalt',
    'crane_pulley',
    'signal_lamp',
    'coastal_saltmarsh_harbor',
    'coastal_harbor',
    'eastmere_lowlands',
    'black_sail_brotherhood',
    'maritime',
  ]),
});

export const passageCheck = Object.freeze({
  axis: 'z',
  x0: 56,
  x1: 95, // 40 vox = 2.50m unobstructed width (>= 1.80m!)
  y0: 2,
  y1: 38, // 37 vox = 2.31m unobstructed height even at outer shoulders!
  z0: 0,
  z1: DIM_Z - 1,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_blacksail_cove_arch',
    role: 'enter',
    portId: 'smuggler_cove_passage',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.25, z: 2.75 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.25, z: 0.0 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.25, z: -2.75 }), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'sock_blacksail_crane_winch',
    role: 'interact',
    portId: 'crane_winch',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 2.3, y: 4.0, z: 0.4 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 2.3, y: 4.0, z: 0.75 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 2.3, y: 4.0, z: -0.2 }), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'sock_blacksail_rum_stash',
    role: 'interact',
    portId: 'rum_barrel_stash',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -2.6, y: 0.5, z: 1.55 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -2.6, y: 0.5, z: 1.2 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -2.6, y: 0.5, z: 1.85 }), yaw: Math.PI }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'smuggler_cove_passage', kind: 'control', socket: 'sock_blacksail_cove_arch', at: Object.freeze([0, 0.25, 0]) }),
    Object.freeze({ id: 'crane_winch', kind: 'control', socket: 'sock_blacksail_crane_winch', at: Object.freeze([2.3, 4.0, 0.75]) }),
    Object.freeze({ id: 'rum_barrel_stash', kind: 'clue', socket: 'sock_blacksail_rum_stash', at: Object.freeze([-2.6, 0.5, 1.2]) }),
  ]),
});

export const fluidContainers = Object.freeze([]);
export const fluidSources = Object.freeze([]);

export const SURFACE_SPANS = Object.freeze([
  Object.freeze({
    id: `span_${entryId}_cove_shingle_floor`,
    minX: -1.45,
    maxX: 1.45,
    minZ: -2.4,
    maxZ: 2.4,
    topY: 0.125,
    bottomY: 0,
    normal: Object.freeze({ x: 0, y: 1, z: 0 }),
    walkable: true,
    surfaceType: 'stone_basalt',
  }),
  Object.freeze({
    id: `span_${entryId}_west_smuggler_catwalk`,
    minX: -3.55,
    maxX: -1.85,
    minZ: -1.25,
    maxZ: 2.1,
    topY: 1.1875,
    bottomY: 0,
    normal: Object.freeze({ x: 0, y: 1, z: 0 }),
    walkable: true,
    surfaceType: 'timber_plank',
  }),
  Object.freeze({
    id: `span_${entryId}_upper_crane_terrace`,
    minX: 1.3,
    maxX: 3.45,
    minZ: -0.95,
    maxZ: 1.35,
    topY: 4.0,
    bottomY: 3.2,
    normal: Object.freeze({ x: 0, y: 1, z: 0 }),
    walkable: true,
    surfaceType: 'timber_plank',
  }),
]);

export function buildGrid() {
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, { voxelSizeMeters: VOXEL_SIZE });

  const basaltA = paint('ashlar', 0x454b54, { courseH: 6, blockW: 9, variance: 0.14 });
  const basaltB = paint('ashlar', 0x2d3239, { courseH: 6, blockW: 9, variance: 0.14 });
  const basaltC = paint('ashlar', 0x383e47, { courseH: 6, blockW: 9, variance: 0.14 });
  const basaltFn = (x, y, z) => {
    const strata = Math.sin(y * 0.28 + Math.sin(x * 0.08 + z * 0.07) * 1.4);
    if (strata > 0.35) return basaltA(x, y, z);
    if (strata < -0.3) return basaltB(x, y, z);
    return basaltC(x, y, z);
  };
  const basaltAshlarFn = makeWeatheredAshlarColor(0x4f5660, 0x252a30, 18, 6, 10, 53);
  const darkRockFn = makeMottledColor(0x282d34, 0x3c434d, 41, 2);
  const driftwoodFn = makePlankColor(0x7a6552, 3, 16, 'z', 29, 0.11);
  const darkOakFn = makePlankColor(0x4d3a2c, 3, 16, 'x', 61, 0.09);
  const endgrainFn = paint('endgrain', 0x5e4937, { variance: 0.1 });
  const ironFn = paint('metal', 0x2c323a, { variance: 0.1 });
  const brassFn = paint('metal', 0xb88b3a, { variance: 0.1 });
  const ropeFn = paint('thatch', 0x998055, { variance: 0.12 });
  const blackClothFn = paint('silk', 0x1e2128, { variance: 0.08 });
  const crimsonSilkFn = paint('silk', 0x9f232b, { variance: 0.09 });
  const seaMossFn = makeMottledColor(0x3a5233, 0x567042, 79, 1);
  const glassGreenFn = makeMottledColor(0x6bd498, 0xa8f0c4, 109, 1);
  const greenSignalFn = makeMottledColor(0x3ef08e, 0x9fffd0, 137, 1);
  const amberGlowFn = makeMottledColor(0xffb84a, 0xffe28a, 149, 1);

  // 1. Grounded dark basalt shingle base slab spanning exact even-odd bounds (0..151, 0..79)
  fillBox(g, 0, 0, 0, DIM_X - 1, 1, DIM_Z - 1, darkRockFn, 'stone');
  // Scatter organic low basalt tidal boulders around outer apron edges to break rectangular silhouette
  for (const [bx, bz, rx, ry, rz] of [
    [9, 68, 7, 6, 6], [16, 73, 5, 4, 4], [140, 69, 8, 7, 6], [132, 74, 5, 4, 4],
    [10, 11, 7, 6, 6], [141, 12, 8, 6, 6], [42, 74, 4, 3, 3], [122, 10, 6, 5, 5],
  ]) {
    fillEllipsoid(g, bx, 2, bz, rx, ry, rz, darkRockFn, 'stone');
    fillEllipsoid(g, bx, 2 + Math.floor(ry * 0.65), bz, Math.max(2, rx - 2), 1.4, Math.max(2, rz - 2), seaMossFn, 'foliage');
  }

  // 2. Sculpted craggy sea-carved columnar basalt cliff arch body
  for (let z = 6; z <= 73; z += 1) {
    const nz = (z - 39.5) / 34;
    for (let x = 2; x <= 149; x += 1) {
      const nx = (x - CX) / 73;
      const distEdge = Math.hypot(nx * 0.92, nz * 1.15);
      // Taper cliff profile organically with taller shoulders and craggy ridge crest
      const colNoise = hash2(Math.floor(x / 6), Math.floor(z / 6), 17);
      const ridgeWave = Math.sin(x * 0.075) * 6 + Math.cos(z * 0.11) * 5;
      const saddleDip = 1.0 - 0.14 * Math.exp(-Math.pow((x - CX) / 28, 2));
      const baseH = 88 * saddleDip + ridgeWave + colNoise * 12;
      const falloff = Math.max(0, 1 - Math.pow(distEdge, 2.2));
      const maxH = Math.round(baseH * falloff);
      if (maxH <= 2) continue;

      // Stratified overhang bulge mid-height
      const topY = Math.min(96, maxH);
      for (let y = 2; y <= topY; y += 1) {
        // Carve recessed sea-wave undercut at y = 6..18 on extreme outer flanks
        const undercut = (y >= 6 && y <= 18 && Math.abs(x - CX) > 58 && Math.abs(z - 39.5) > 22);
        if (undercut) continue;
        // Hex-column basalt texture on vertical rock walls
        const isWallCol = colNoise > 0.6 && y > 18;
        g.set(x, y, z, isWallCol ? basaltAshlarFn(x, y, z) : basaltFn(x, y, z), isWallCol ? 'ashlar' : 'stone');
      }
      // Coastal olive sea-moss & lichen ledges on horizontal upward shelves above tide line
      if (topY > 24 && colNoise > 0.35 && ((x >> 2) + (z >> 2)) % 3 !== 0) {
        g.set(x, topY, z, seaMossFn(x, topY, z), 'foliage');
        if (colNoise > 0.62 && topY + 1 < 98) {
          g.set(x, topY + 1, z, seaMossFn(x, topY + 1, z), 'foliage');
        }
      }
    }
  }

  // Sculpted jagged basalt pinnacle spire flanking the west ridge (anchors upper silhouette!)
  fillCylinderY(g, 34, 34, 52, 86, 13, darkRockFn, 'stone');
  fillCylinderY(g, 34, 34, 86, 98, 9, basaltAshlarFn, 'ashlar');
  fillCylinderY(g, 34, 34, 98, 106, 5, darkRockFn, 'stone');
  // Natural stepped rock buttress columns anchoring East cliff edge
  for (const [cxB, czB, hB, rB] of [[124, 56, 56, 8], [134, 42, 42, 7], [22, 54, 48, 8], [14, 24, 40, 7]]) {
    fillCylinderY(g, cxB, czB, 1, hB, rB, basaltAshlarFn, 'ashlar');
    fillCylinderY(g, cxB, czB, hB, hB + 1, Math.max(2, rB - 1), seaMossFn, 'foliage');
  }

  // 3. Carve Honest Unobstructed Sea-Carved Smuggler Cove Passage along Z
  // Arch opening x = 53..98 (46 vox = 2.875m wide, crown y = 57 -> 3.5m high, shoulders well above 2.31m!)
  carveArchPassageZ(g, CX, 2, 34, 24, 24, 0, DIM_Z - 1);
  // Grounded projecting rough rock brow ribs tightly knitted into the cliff body (0 floating voxels!)
  for (let i = 0; i <= 20; i += 1) {
    const a = (i / 20) * Math.PI;
    const tx = Math.round(CX + Math.cos(a) * 24.5);
    const ty = Math.round(34 + Math.sin(a) * 24.5);
    if (ty > 40) {
      fillBox(g, tx - 2, ty - 1, 7, tx + 2, ty + 3, 18, darkRockFn, 'stone');
      fillBox(g, tx - 2, ty - 1, 61, tx + 2, ty + 3, 72, darkRockFn, 'stone');
    }
  }

  // 4. Lashed Driftwood Smuggling Catwalks & Cove Stash Alcove (strictly outside x = 56..95!)
  // West lower unloading landing dock (x = 18..51, y = 16..18, z = 44..72)
  fillBox(g, 18, 16, 44, 51, 18, 72, driftwoodFn, 'timber');
  fillBox(g, 18, 16, 72, 51, 18, 73, endgrainFn, 'endgrain');
  // Stout timber pilings grounded solidly into basal rock (y = 0..16)
  for (const px of [21, 35, 48]) {
    for (const pz of [52, 69]) {
      fillBox(g, px - 1, 0, pz - 1, px + 1, 17, pz + 1, darkOakFn, 'timber');
      // Hemp lashings wrapping piling joints
      fillBox(g, px - 2, 14, pz - 2, px + 2, 15, pz + 2, ropeFn, 'thatch');
    }
  }
  // Low driftwood safety railing along inner edge of west dock (x = 50..51, clear of x = 56..95!)
  for (const rz of [48, 59, 70]) {
    fillBox(g, 49, 19, rz, 50, 27, rz + 1, darkOakFn, 'timber');
  }
  drawLine6(g, 49, 26, 48, 49, 26, 70, ropeFn, 'thatch', 0.9);
  drawLine6(g, 49, 22, 48, 49, 22, 70, ropeFn, 'thatch', 0.9);

  // Carved smuggler stash recess + shuttered door on West front cliff face
  clearBoxSafe(g, 24, 19, 44, 41, 35, 52);
  fillBox(g, 23, 19, 43, 42, 36, 45, darkOakFn, 'timber');
  fillBox(g, 27, 20, 46, 37, 32, 46, driftwoodFn, 'timber');
  fillBox(g, 27, 24, 47, 37, 25, 47, ironFn, 'iron');
  fillBox(g, 27, 29, 47, 37, 30, 47, ironFn, 'iron');
  // Warm amber stash lantern nestled right beside door frame
  buildLanternCage(g, 43, 25, 49, {
    coreH: 4,
    radius: 2,
    brassFn,
    ironFn,
    glowFn: amberGlowFn,
  });
  fillBox(g, 42, 24, 46, 44, 24, 51, ironFn, 'iron');

  // Stacked rum barrels, contraband crates, hemp coils & draped canvas on West landing!
  buildDryBarrel(g, 24, 19, 60, 7, 2.5, driftwoodFn, ironFn);
  buildDryBarrel(g, 30, 19, 59, 7, 2.5, darkOakFn, ironFn);
  buildDryBarrel(g, 27, 19, 66, 7, 2.5, driftwoodFn, ironFn);
  buildDryBarrel(g, 27, 26, 61, 6, 2.2, darkOakFn, ironFn);
  buildCargoCrate(g, 35, 19, 60, 7, 6, 7, driftwoodFn, ironFn);
  buildCargoCrate(g, 36, 25, 61, 5, 5, 5, darkOakFn, brassFn);
  // Tattered black tarp corner draped over crate
  fillBox(g, 35, 30, 61, 41, 31, 66, blackClothFn, 'fabric');
  fillBox(g, 41, 26, 61, 42, 30, 65, blackClothFn, 'fabric');
  buildRopeCoil(g, 44, 19, 56, 2.9, ropeFn);

  // Diagonal braced wooden ladder/stair hugging East lower ledge up toward crane terrace
  for (let i = 0; i <= 14; i += 1) {
    const sy = 18 + Math.round(i * 3.1);
    const sz = 64 - i * 1;
    fillBox(g, 102, sy - 1, sz - 1, 114, sy, sz + 2, driftwoodFn, 'timber');
    if (i % 4 === 0) {
      fillBox(g, 103, 0, sz, 104, sy - 1, sz + 1, darkOakFn, 'timber');
      fillBox(g, 112, 0, sz, 113, sy - 1, sz + 1, darkOakFn, 'timber');
    }
  }
  // East cliff lower landing shelf
  fillBox(g, 100, 16, 54, 118, 18, 72, driftwoodFn, 'timber');
  fillBox(g, 102, 0, 69, 104, 16, 71, darkOakFn, 'timber');
  fillBox(g, 114, 0, 69, 116, 16, 71, darkOakFn, 'timber');
  buildDryBarrel(g, 108, 19, 68, 6, 2.2, darkOakFn, ironFn);
  buildRopeCoil(g, 113, 19, 62, 2.7, ropeFn);
  // Warm amber cove-entry lantern post on East lower dock balancing the emerald signal lamp
  fillBox(g, 115, 19, 69, 116, 31, 70, darkOakFn, 'timber');
  fillBox(g, 114, 31, 68, 117, 31, 71, ironFn, 'iron');
  buildLanternCage(g, 115, 32, 69, {
    coreH: 4,
    radius: 2,
    brassFn,
    ironFn,
    glowFn: amberGlowFn,
  });

  // 5. Upper Smuggler Cliff Catwalk & Heavy Crane Pulley Gantry (y = 62..64)
  fillBox(g, 46, 62, 22, 128, 64, 58, driftwoodFn, 'timber');
  // Overhanging upper lookout gallery projecting right above front arch rim (z = 59..68, y = 62..64)
  fillBox(g, 92, 62, 58, 126, 64, 68, driftwoodFn, 'timber');
  // Timber knee braces angling solidly from cliff wall into overhang underside
  for (const bx of [96, 110, 122]) {
    drawLine6(g, bx, 48, 56, bx, 62, 66, darkOakFn, 'timber', 1.1);
  }
  // Upper timber railing along cliff catwalk
  for (const rx of [48, 62, 76, 90, 104, 118, 126]) {
    fillBox(g, rx, 65, 57, rx + 1, 73, 58, darkOakFn, 'timber');
  }
  drawLine6(g, 48, 72, 57, 92, 72, 57, ropeFn, 'thatch', 0.9);
  drawLine6(g, 92, 72, 67, 126, 72, 67, ropeFn, 'thatch', 0.9);
  fillBox(g, 93, 65, 66, 94, 73, 67, darkOakFn, 'timber');
  fillBox(g, 110, 65, 66, 111, 73, 67, darkOakFn, 'timber');
  fillBox(g, 124, 65, 66, 125, 73, 67, darkOakFn, 'timber');

  // Heavy Timber Crane Kingpost, Jib Arm, Pulley Wheel, Chain & Forged Hook!
  // Positioned over East side unloading shelf (x = 109..114, strictly clear of x = 56..95!)
  const kX = 110;
  const kZ = 58;
  fillBox(g, kX - 3, 65, kZ - 3, kX + 3, 68, kZ + 3, ironFn, 'iron');
  fillBox(g, kX - 2, 68, kZ - 2, kX + 2, 96, kZ + 2, darkOakFn, 'timber');
  // Diagonal back-brace into cliff deck
  drawTaperedBeam6(g, [kX, 90, kZ], [kX + 14, 65, kZ - 14], 1.35, 1.35, darkOakFn, 'timber');
  // Projecting angled jib arm extending out past front cliff edge to z = 75
  drawTaperedBeam6(g, [kX, 74, kZ], [kX, 94, 75], 1.6, 1.25, driftwoodFn, 'timber');
  // Horizontal iron tie stay from kingpost peak to jib tip
  drawLine6(g, kX, 95, kZ, kX, 94, 75, ironFn, 'iron', 0.95);
  // Winch drum & hemp crank behind kingpost
  fillBox(g, kX - 4, 69, kZ - 7, kX + 4, 74, kZ - 3, driftwoodFn, 'timber');
  fillBox(g, kX - 5, 71, kZ - 5, kX + 5, 72, kZ - 5, ironFn, 'iron');
  // Iron pulley block & hanging cargo chain + forged hook dangling down to y = 40 (over East shelf x=110!)
  fillBox(g, kX - 2, 89, 73, kX + 2, 93, 77, brassFn, 'brass');
  drawLine6(g, kX, 89, 75, kX, 42, 75, ironFn, 'iron', 0.95);
  // Forged U-hook at chain bottom (y = 35..41, x = 110 -> cleanly over East side shelf!)
  fillBox(g, kX - 1, 39, 74, kX + 1, 42, 76, ironFn, 'iron');
  drawLine6(g, kX, 39, 75, kX + 3, 36, 75, ironFn, 'iron', 0.95);
  drawLine6(g, kX + 3, 36, 75, kX, 33, 75, ironFn, 'iron', 0.95);
  drawLine6(g, kX, 33, 75, kX - 2, 36, 75, ironFn, 'iron', 0.95);
  // Side cargo sling crate resting on East upper shelf beside winch
  buildCargoCrate(g, 99, 65, 59, 6, 5, 6, driftwoodFn, ironFn);

  // 6. Tattered Black-and-Crimson Smuggler Banner crowning West basalt spire!
  const poleX = 34;
  const poleZ = 34;
  fillBox(g, poleX - 2, 99, poleZ - 2, poleX + 2, 104, poleZ + 2, ironFn, 'iron');
  fillBox(g, poleX - 1, 103, poleZ - 1, poleX, 114, poleZ, darkOakFn, 'timber');
  fillBox(g, poleX - 1, 114, poleZ - 1, poleX + 1, 115, poleZ + 1, brassFn, 'brass');
  // Flag staff & hanging tattered banner waving toward +X (odd maxY = 115!)
  buildSwallowtailFlag(g, poleX + 1, 112, poleZ, 26, 12, 1, blackClothFn, crimsonSilkFn, 'fabric', 'silk');
  // Add dramatic tattered vertical notches at lower banner edge
  clearBoxSafe(g, poleX + 10, 99, poleZ - 3, poleX + 12, 102, poleZ + 4);
  clearBoxSafe(g, poleX + 19, 98, poleZ - 3, poleX + 20, 101, poleZ + 4);

  // 7. Hooded Green Smuggler Signal Lamp cantilevered over West cove mouth!
  // Base anchored solidly into West cliff face (x = 46, y = 46, z = 64..74 — clear of x = 56..95!)
  fillBox(g, 42, 44, 58, 49, 49, 64, ironFn, 'iron');
  drawLine6(g, 46, 46, 62, 49, 54, 74, ironFn, 'iron', 1.15);
  drawLine6(g, 46, 46, 62, 49, 48, 74, ironFn, 'iron', 0.95);
  // Hanging chain link + forged weather hood + emerald-green emissive_rune core + glass lenses
  buildLanternCage(g, 49, 41, 74, {
    coreH: 6,
    radius: 3,
    brassFn,
    ironFn,
    glassFn: glassGreenFn,
    glowFn: greenSignalFn,
  });
  // Broad sloping black-iron signal hood shielding lamp from sea spray above
  fillBox(g, 45, 51, 70, 53, 52, 78, ironFn, 'iron');
  fillBox(g, 46, 53, 71, 52, 54, 77, ironFn, 'iron');
  drawLine6(g, 49, 54, 74, 49, 55, 74, brassFn, 'brass', 0.9);

  // Secondary catwalk rope festoon anchoring upper cliff lip to west spire
  drawCatenary6(g, [35, 78, 36], [48, 72, 57], 3.5, ropeFn, 'thatch', 0.9, 10);

  return g;
}

export function buildAtomicBuffers(ctx = {}) {
  const g = buildGrid();
  const lodLevel = Number.isInteger(ctx?.lodLevel) ? Math.max(0, Math.min(2, ctx.lodLevel)) : 0;
  const lodStep = lodLevel === 0 ? 1 : lodLevel === 1 ? 2 : 4;
  const meshed = g.meshWithBakedAO({
    lodStep,
    aoStrength: 1.0,
    heightGroundShade: 0.14,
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
  const handle = finishLandmarkHandle(entryId, g, ctx, {
    biomeId: BIOME_ID,
    atlasBeltId: ATLAS_BELT_ID,
    polityId: POLITY_ID,
    surfaceSpans: SURFACE_SPANS,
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
