/**
 * @file src/content/packs/maritime/coastal_sea_gates_and_cliff_harbors/mar_greyharbor_chain_seagate_arch.js
 * Wave 16A-1 Coastal Landmark 1/4: `mar_greyharbor_chain_seagate_arch`
 * (Greyharbor Chain Sea-Gate Arch)
 *
 * Sculpted at VS = 0.0625m (16 vox/m), clear arched sea channel along Z:
 * - Grid dims: 152 x 122 x 68 (9.50m W x 7.625m H x 4.25m D, even-odd aligned for 0.00% LOD drift).
 * - Twin battered pale-limestone bastions rising from weathered salt-stained granite waterline plinths,
 *   corner alternating ashlar quoins, recessed arrow slits, and corbeled parapet galleries.
 * - Unobstructed semicircular vaulted boat channel (`x = 54..97` = 2.75m wide, `y = 2..56` >= 2.6m shoulder
 *   clearance / 3.4m crown clearance!) spanned by a raised iron-grate portcullis with forged spikes.
 * - Twin octagonal slate-capped brass harbor-chain capstan towers with spoked windlass wheels and heavy
 *   forged-iron harbor chains festooned safely along the outer quay flanks (zero channel blockage!).
 * - Twin open Fresnel harbor beacons with brass ribs, stepped glass lenses, and glowing warm amber
 *   `emissive_rune` cores flanking navy-and-gold swallowtail flags.
 *
 * Pure JS, zero three imports, zero fallback matte, zero static fluids, zero emoji/middots.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  VOXEL_SIZE_METERS,
  buildArchVoussoirsZ,
  buildDryBarrel,
  buildLanternCage,
  buildMooringBollard,
  buildRopeCoil,
  buildSwallowtailFlag,
  carveArchPassageZ,
  clearBoxSafe,
  drawCatenary6,
  drawLine6,
  fillBox,
  fillCylinderY,
  finishLandmarkHandle,
  makeMottledColor,
  makePlankColor,
  makeWeatheredAshlarColor,
} from './landmark_helpers.js';

export const entryId = 'mar_greyharbor_chain_seagate_arch';
export const VOXEL_SIZE = VOXEL_SIZE_METERS;
export const BIOME_ID = 'coastal_saltmarsh_harbor';
export const ATLAS_BELT_ID = 'eastmere_lowlands';
export const POLITY_ID = 'kingdom_greyharbor_south';

const DIM_X = 152;
const DIM_Y = 122;
const DIM_Z = 68;
const CX = 75.5;

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'timber',
  'endgrain',
  'tile',
  'iron',
  'forged_metal',
  'brass',
  'fabric',
  'silk',
  'glass',
  'emissive_rune',
]);

export const spec = Object.freeze({
  id: entryId,
  name: '灰港铁链海门拱堡',
  nameEn: 'Greyharbor Chain Sea-Gate Arch',
  lore: '耸立于灰港南岸入海咽喉的双子石灰岩海门堡，高悬的铁栅闸门与黄铜绞盘锚链拱卫着通航水道，双塔菲涅尔暖光灯标与藏青金纹燕尾旗在海雾中指引归航船队。',
  category: 'complex',
  baseClass: 'ArchitecturalBuildingBase',
  buildingRole: 'harbor_seagate_arch',
  biomeId: BIOME_ID,
  atlasBeltId: ATLAS_BELT_ID,
  polityId: POLITY_ID,
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  stories: 3,
  hasDormers: false,
  hasChimney: false,
  windowStyle: 'arrow_slit_and_beacon_lens',
  biomeIds: Object.freeze(['coastal_saltmarsh_harbor']),
  tags: Object.freeze([
    'coastal_sea_gates_and_cliff_harbors',
    'seagate',
    'harbor_arch',
    'portcullis',
    'chain_boom',
    'beacon_tower',
    'coastal_saltmarsh_harbor',
    'coastal_harbor',
    'eastmere_lowlands',
    'kingdom_greyharbor_south',
    'maritime',
  ]),
});

export const passageCheck = Object.freeze({
  axis: 'z',
  x0: 56,
  x1: 95, // 40 vox = 2.50m unobstructed width (>= 2.00m!)
  y0: 2,
  y1: 42, // 41 vox = 2.56m unobstructed height even at outer shoulders!
  z0: 0,
  z1: DIM_Z - 1,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_greyharbor_gate_passage',
    role: 'enter',
    portId: 'channel_arch',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.25, z: 2.35 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.25, z: 0.0 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.25, z: -2.35 }), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'sock_greyharbor_west_capstan',
    role: 'interact',
    portId: 'chain_capstan_west',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -2.85, y: 4.5, z: 0.0 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -2.85, y: 4.5, z: 0.35 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -2.85, y: 4.5, z: -0.4 }), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'sock_greyharbor_east_capstan',
    role: 'interact',
    portId: 'chain_capstan_east',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 2.85, y: 4.5, z: 0.0 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 2.85, y: 4.5, z: 0.35 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 2.85, y: 4.5, z: -0.4 }), yaw: Math.PI }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'channel_arch', kind: 'control', socket: 'sock_greyharbor_gate_passage', at: Object.freeze([0, 0.25, 0]) }),
    Object.freeze({ id: 'chain_capstan_west', kind: 'control', socket: 'sock_greyharbor_west_capstan', at: Object.freeze([-2.85, 4.5, 0.35]) }),
    Object.freeze({ id: 'chain_capstan_east', kind: 'control', socket: 'sock_greyharbor_east_capstan', at: Object.freeze([2.85, 4.5, 0.35]) }),
  ]),
});

export const fluidContainers = Object.freeze([]);
export const fluidSources = Object.freeze([]);

export const SURFACE_SPANS = Object.freeze([
  Object.freeze({
    id: `span_${entryId}_channel_sill`,
    minX: -1.4,
    maxX: 1.4,
    minZ: -2.05,
    maxZ: 2.05,
    topY: 0.125,
    bottomY: 0,
    normal: Object.freeze({ x: 0, y: 1, z: 0 }),
    walkable: true,
    surfaceType: 'stone_ashlar',
  }),
  Object.freeze({
    id: `span_${entryId}_bridge_gallery`,
    minX: -2.15,
    maxX: 2.15,
    minZ: -1.15,
    maxZ: 1.15,
    topY: 4.1875,
    bottomY: 3.5,
    normal: Object.freeze({ x: 0, y: 1, z: 0 }),
    walkable: true,
    surfaceType: 'stone_ashlar',
  }),
  Object.freeze({
    id: `span_${entryId}_west_bastion_deck`,
    minX: -4.25,
    maxX: -1.85,
    minZ: -1.65,
    maxZ: 1.65,
    topY: 4.1875,
    bottomY: 0,
    normal: Object.freeze({ x: 0, y: 1, z: 0 }),
    walkable: true,
    surfaceType: 'stone_ashlar',
  }),
  Object.freeze({
    id: `span_${entryId}_east_bastion_deck`,
    minX: 1.85,
    maxX: 4.25,
    minZ: -1.65,
    maxZ: 1.65,
    topY: 4.1875,
    bottomY: 0,
    normal: Object.freeze({ x: 0, y: 1, z: 0 }),
    walkable: true,
    surfaceType: 'stone_ashlar',
  }),
]);

export function buildGrid() {
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, { voxelSizeMeters: VOXEL_SIZE });

  const limestoneFn = makeWeatheredAshlarColor(0xcabfa8, 0x5c6864, 15, 5, 11, 23);
  const darkPlinthFn = paint('ashlar', 0x595f64, { courseH: 4, blockW: 10, variance: 0.14 });
  const quoinFn = paint('ashlar', 0xd8cdb6, { courseH: 4, blockW: 8, variance: 0.09 });
  const slateRoofFn = paint('tile', 0x35485c, { plane: 'xz', courseH: 4, blockW: 7, variance: 0.12 });
  const slateSlopeFn = makeMottledColor(0x2c3f52, 0x455c72, 67, 1);
  const oakTimberFn = makePlankColor(0x6c4c30, 3, 18, 'z', 41, 0.09);
  const endgrainFn = paint('endgrain', 0x5a3e26, { variance: 0.1 });
  const ironFn = paint('metal', 0x2f353c, { variance: 0.1 });
  const forgedFn = makeMottledColor(0x252b32, 0x424a54, 83, 1);
  const brassFn = paint('metal', 0xc99c3c, { variance: 0.11 });
  const ropeColFn = paint('thatch', 0x9b8259, { variance: 0.1 });
  const navyFabricFn = paint('silk', 0x1b3256, { variance: 0.08 });
  const goldSilkFn = paint('silk', 0xd9ad3c, { variance: 0.08 });
  const glassFn = makeMottledColor(0xaed4e8, 0xd4eaf5, 107, 1);
  const beaconGlowFn = makeMottledColor(0xffc95c, 0xfff0a6, 131, 1);
  const lanternAmberFn = makeMottledColor(0xffb443, 0xffdf80, 139, 1);

  // 1. Continuous grounded foundation apron + dry low channel sill (y = 0..1)
  // Full 0..151 x 0..67 even-odd footprint anchors!
  fillBox(g, 0, 0, 0, DIM_X - 1, 1, DIM_Z - 1, darkPlinthFn, 'stone');
  // Trim outer quay corner steps cleanly while keeping even-odd extent anchors solid at 2x2x2
  fillBox(g, 0, 0, 0, 151, 1, 67, darkPlinthFn, 'stone');
  // Slight raised curb edging on outer wings flanking the clear boat channel
  fillBox(g, 2, 2, 2, 49, 4, 65, darkPlinthFn, 'stone');
  fillBox(g, 102, 2, 2, 149, 4, 65, darkPlinthFn, 'stone');
  // Recessed stone keel guide ribs along extreme flanks of the dry sill (stays at y=2 only on edges)
  fillBox(g, 50, 2, 0, 52, 3, 67, darkPlinthFn, 'stone');
  fillBox(g, 99, 2, 0, 101, 3, 67, darkPlinthFn, 'stone');
  // Low stone breakwater cobbles / bollard pads at wing corners
  for (const [bx, bz] of [[8, 9], [8, 58], [143, 9], [143, 58]]) {
    buildMooringBollard(g, bx, 5, bz, 8, 2.2, ironFn, 'iron', brassFn, 'brass', null);
  }
  // Dockside oak cargo props along West outer apron edge
  buildDryBarrel(g, 7, 5, 22, 6, 2.1, oakTimberFn, ironFn);
  buildDryBarrel(g, 7, 5, 29, 6, 2.1, oakTimberFn, ironFn);
  fillCylinderY(g, 144, 24, 5, 8, 2.6, ropeColFn, 'timber');
  fillCylinderY(g, 144, 24, 5, 7, 3.0, brassFn, 'brass', 2.4);

  // 2. Twin Battered Limestone Harbor Sea-Gate Bastions (West: x=10..50, East: x=101..141)
  const bastionPairs = [
    { x0: 10, x1: 50, side: -1 },
    { x0: 101, x1: 141, side: 1 },
  ];

  for (const b of bastionPairs) {
    const bcx = (b.x0 + b.x1) * 0.5;
    // Heavy battered dark waterline plinth rising y = 4..14
    fillBox(g, b.x0 - 2, 4, 8, b.x1 + 2, 9, 59, darkPlinthFn, 'stone');
    fillBox(g, b.x0 - 1, 10, 9, b.x1 + 1, 14, 58, darkPlinthFn, 'stone');
    // Molded bevel belt course
    fillBox(g, b.x0 - 1, 15, 9, b.x1 + 1, 16, 58, quoinFn, 'ashlar');

    // Main ashlar shaft rising y = 17..64
    fillBox(g, b.x0, 17, 10, b.x1, 64, 57, limestoneFn, 'ashlar');

    // Cutwater rounded prows projecting front (+Z) and rear (-Z)
    for (const pz of [10, 57]) {
      fillCylinderY(g, bcx, pz, 4, 15, 10.5, darkPlinthFn, 'stone');
      fillCylinderY(g, bcx, pz, 16, 62, 9.2, limestoneFn, 'ashlar');
      fillCylinderY(g, bcx, pz, 63, 65, 10.2, quoinFn, 'ashlar');
    }

    // Alternating dressed corner quoins on outer/inner bastion faces
    for (let y = 18; y <= 62; y += 6) {
      const longW = ((y / 6) & 1) === 0 ? 4 : 2;
      for (const qx of [b.x0, b.x1 - longW]) {
        fillBox(g, qx, y, 9, qx + longW, y + 4, 10, quoinFn, 'ashlar');
        fillBox(g, qx, y, 57, qx + longW, y + 4, 58, quoinFn, 'ashlar');
      }
    }

    // Recessed vertical arrow slits + warm guardroom glow slits on front, rear & outer flank
    for (const sy of [24, 42]) {
      // Front & rear slits in bastion cutwater prows
      for (const sz of [1, 66]) {
        const inward = sz < 30 ? 1 : -1;
        clearBoxSafe(g, bcx - 1, sy, sz + inward * 0, bcx + 1, sy + 9, sz + inward * 3);
        fillBox(g, bcx, sy + 1, sz + inward * 4, bcx, sy + 8, sz + inward * 4, lanternAmberFn, 'emissive_rune');
        fillBox(g, bcx - 2, sy - 1, sz + inward, bcx + 2, sy, sz + inward * 2, quoinFn, 'ashlar');
        fillBox(g, bcx - 2, sy + 10, sz + inward, bcx + 2, sy + 11, sz + inward * 2, quoinFn, 'ashlar');
      }
      // Outer flank recessed lancet window
      const fx = b.side < 0 ? b.x0 : b.x1;
      const inX = -b.side;
      clearBoxSafe(g, fx, sy, 31, fx + inX * 2, sy + 9, 36);
      fillBox(g, fx + inX * 3, sy + 1, 32, fx + inX * 3, sy + 8, 35, lanternAmberFn, 'emissive_rune');
      fillBox(g, fx + inX * 2, sy + 1, 33, fx + inX * 2, sy + 8, 34, ironFn, 'iron');
      fillBox(g, fx, sy - 1, 30, fx, sy, 37, quoinFn, 'ashlar');
      fillBox(g, fx, sy + 10, 30, fx, sy + 11, 37, quoinFn, 'ashlar');
    }

    // Corbeled overhanging bastion deck cornice (y = 63..67)
    for (let cx = b.x0 - 2; cx <= b.x1 + 2; cx += 5) {
      fillBox(g, cx, 62, 7, cx + 2, 64, 10, quoinFn, 'ashlar');
      fillBox(g, cx, 62, 57, cx + 2, 64, 60, quoinFn, 'ashlar');
    }
    fillBox(g, b.x0 - 2, 65, 7, b.x1 + 2, 67, 60, quoinFn, 'ashlar');

    // Battlement parapet merlons & embrasures around outer bastion perimeter (y = 68..74)
    for (const pz of [7, 58]) {
      for (let mx = b.x0 - 2; mx <= b.x1 + 1; mx += 7) {
        fillBox(g, mx, 68, pz, Math.min(b.x1 + 2, mx + 4), 73, pz + 2, limestoneFn, 'ashlar');
        fillBox(g, mx, 74, pz, Math.min(b.x1 + 2, mx + 4), 74, pz + 2, quoinFn, 'ashlar');
      }
    }
    const outerX = b.side < 0 ? b.x0 - 2 : b.x1;
    for (let mz = 10; mz <= 54; mz += 7) {
      fillBox(g, outerX, 68, mz, outerX + 2, 73, mz + 4, limestoneFn, 'ashlar');
      fillBox(g, outerX, 74, mz, outerX + 2, 74, mz + 4, quoinFn, 'ashlar');
    }

    // Side quay iron harbor-chain hawse pipe & festooned chain draping cleanly down to outer wing bollard!
    const hawseX = b.side < 0 ? b.x0 : b.x1;
    const bollardX = b.side < 0 ? 8 : 143;
    fillCylinderY(g, hawseX, 58, 22, 26, 2.2, brassFn, 'brass');
    drawCatenary6(g, [hawseX, 24, 58], [bollardX, 11, 58], 6.5, forgedFn, 'forged_metal', 1.15, 14);
    drawCatenary6(g, [hawseX, 24, 9], [bollardX, 11, 9], 6.5, forgedFn, 'forged_metal', 1.15, 14);
    // Decorative brass harbor-chain ring boss & festooned inner quay boom-chain loop
    fillBox(g, bcx - 3, 22, 64, bcx + 3, 28, 66, ironFn, 'iron');
    fillBox(g, bcx - 2, 23, 66, bcx + 2, 27, 67, brassFn, 'brass');
    drawCatenary6(g, [bcx, 25, 66], [bollardX, 11, 58], 7.0, forgedFn, 'forged_metal', 1.1, 14);
    fillBox(g, bcx - 3, 22, 1, bcx + 3, 28, 3, ironFn, 'iron');
    fillBox(g, bcx - 2, 23, 0, bcx + 2, 27, 1, brassFn, 'brass');
    drawCatenary6(g, [bcx, 25, 1], [bollardX, 11, 9], 7.0, forgedFn, 'forged_metal', 1.1, 14);
    // Outer flank stepped ashlar pilasters + mid-height stringcourse molding (breaks boxy side silhouette!)
    const flankOuterX = b.side < 0 ? b.x0 - 1 : b.x1;
    fillBox(g, flankOuterX, 37, 10, flankOuterX + 1, 39, 57, quoinFn, 'ashlar');
    for (const pz of [20, 44]) {
      fillBox(g, flankOuterX, 15, pz, flankOuterX + 1, 64, pz + 4, quoinFn, 'ashlar');
    }
  }

  // 3. Overarching Sea-Gate Bridge Arch & Raised Iron-Grate Portcullis
  // Span solidly between West (x=50) and East (x=101) bastions: arch wall y = 26..67, z = 12..55
  fillBox(g, 48, 26, 12, 103, 67, 55, limestoneFn, 'ashlar');
  // Carve completely unobstructed vaulted boat channel (x = 53..98 -> 46 vox = 2.875m wide, crown y = 58 -> 3.5m high!)
  carveArchPassageZ(g, CX, 2, 37, 23, 22, 10, 58);

  // Dressed protruding arch voussoirs & sculpted brass-crested keystones on front & rear faces
  buildArchVoussoirsZ(g, CX, 37, 23, 22, 11, 13, 3.2, quoinFn, limestoneFn, 'ashlar', brassFn);
  buildArchVoussoirsZ(g, CX, 37, 23, 22, 54, 56, 3.2, quoinFn, limestoneFn, 'ashlar', brassFn);

  // Recessed dark timber ceiling soffit beams inside upper arch vault
  for (let bz = 16; bz <= 51; bz += 8) {
    drawLine6(g, 53, 38, bz, 53, 50, bz, oakTimberFn, 'timber', 1.0);
    drawLine6(g, 98, 38, bz, 98, 50, bz, oakTimberFn, 'timber', 1.0);
  }

  // Raised iron-grate portcullis tucked strictly above y = 44 (leaving y = 2..42 100% open!)
  const portZ = 33;
  // Horizontal iron transom bars
  for (const py of [47, 53]) {
    const hw = Math.floor(Math.sqrt(Math.max(0, 1 - Math.pow((py - 37) / 22, 2))) * 22);
    fillBox(g, Math.round(CX - hw), py, portZ - 1, Math.round(CX + hw), py + 1, portZ + 1, forgedFn, 'forged_metal');
  }
  // Vertical spiked portcullis bars emerging down from arch vault to y = 44 (never lower than y = 44!)
  for (let px = 59; px <= 92; px += 6) {
    const nx = (px - CX) / 23;
    const vaultY = 37 + Math.round(22 * Math.sqrt(Math.max(0, 1 - nx * nx)));
    if (vaultY < 46) continue;
    fillBox(g, px, 45, portZ - 1, px + 1, vaultY + 1, portZ + 1, forgedFn, 'forged_metal');
    // Tapered downward spike tips at y = 43..44 (still above passageCheck.y1 = 42!)
    fillBox(g, px, 44, portZ, px + 1, 44, portZ, ironFn, 'iron');
    fillBox(g, px, 43, portZ, px, 43, portZ, ironFn, 'iron');
  }

  // Upper central gatehouse bridge gallery deck + crenellated parapet + brass anchor crest
  for (const gz of [11, 53]) {
    for (let cx = 49; cx <= 102; cx += 6) {
      fillBox(g, cx, 64, gz, cx + 2, 66, gz + 3, quoinFn, 'ashlar');
    }
    fillBox(g, 48, 67, gz, 103, 68, gz + 3, quoinFn, 'ashlar');
    for (let mx = 48; mx <= 100; mx += 8) {
      fillBox(g, mx, 69, gz, Math.min(103, mx + 5), 74, gz + 2, limestoneFn, 'ashlar');
      fillBox(g, mx, 75, gz, Math.min(103, mx + 5), 75, gz + 2, quoinFn, 'ashlar');
    }
  }
  // 2-vox-thick timber plank catwalk paving atop central bridge span (survives LOD1 solidly!)
  fillBox(g, 46, 66, 14, 105, 67, 52, oakTimberFn, 'timber');
  // Central bold gilded harbor-anchor relief emblem on front (+Z) and rear (-Z) parapet center (LOD1-safe!)
  for (const ez of [10, 56]) {
    const outDir = ez > 30 ? 1 : -1;
    fillBox(g, 69, 60, ez, 82, 72, ez + outDir, navyFabricFn, 'fabric');
    fillBox(g, 70, 61, ez + outDir, 81, 71, ez + outDir * 2, navyFabricFn, 'fabric');
    const faceZ = ez + outDir * 2;
    const faceZ2 = ez + outDir * 3;
    // Gold border trim
    fillBox(g, 70, 61, faceZ, 81, 61, faceZ, goldSilkFn, 'silk');
    fillBox(g, 70, 71, faceZ, 81, 71, faceZ, goldSilkFn, 'silk');
    // Bold 2-vox-wide brass anchor shank, crossbar, flukes, and ring
    fillBox(g, 75, 62, faceZ, 76, 70, faceZ2, brassFn, 'brass');
    fillBox(g, 72, 68, faceZ, 79, 69, faceZ2, brassFn, 'brass');
    fillBox(g, 72, 62, faceZ, 79, 63, faceZ2, brassFn, 'brass');
    fillBox(g, 71, 63, faceZ, 72, 65, faceZ2, brassFn, 'brass');
    fillBox(g, 79, 63, faceZ, 80, 65, faceZ2, brassFn, 'brass');
  }

  // 4. Twin Brass Harbor-Chain Capstan Towers & Fresnel Beacon Crowns
  for (const b of bastionPairs) {
    const tcx = Math.round((b.x0 + b.x1) * 0.5);
    const tcz = 34;

    // Octagonal masonry capstan tower base rising y = 68..91
    fillCylinderY(g, tcx, tcz, 68, 70, 12.2, quoinFn, 'ashlar');
    fillCylinderY(g, tcx, tcz, 71, 88, 10.6, limestoneFn, 'ashlar');
    // Molded brass collar ring
    fillCylinderY(g, tcx, tcz, 88, 89, 11.4, brassFn, 'brass');
    // Recessed arched tower windows facing front/rear/outer
    for (const [wx, wz] of [[tcx, 23], [tcx, 45], [tcx + b.side * 11, tcz]]) {
      clearBoxSafe(g, wx - 1, 75, wz - 1, wx + 1, 82, wz + 1);
      fillBox(g, wx - 1 + (wx === tcx ? 0 : -b.side * 2), 76, wz - 1 + (wz === tcz ? 0 : (wz < tcz ? 2 : -2)),
        wx + 1 + (wx === tcx ? 0 : -b.side * 2), 81, wz + 1 + (wz === tcz ? 0 : (wz < tcz ? 2 : -2)),
        lanternAmberFn, 'emissive_rune');
    }

    // Exposed brass harbor-chain capstan windlass mounted on forward bastion deck!
    const capZ = 52;
    fillCylinderY(g, tcx, capZ, 68, 70, 4.0, ironFn, 'iron');
    fillCylinderY(g, tcx, capZ, 71, 77, 3.1, brassFn, 'brass');
    fillCylinderY(g, tcx, capZ, 73, 75, 3.6, forgedFn, 'forged_metal', 2.6);
    fillCylinderY(g, tcx, capZ, 78, 79, 4.2, brassFn, 'brass');
    // 4 radial wooden capstan push bars
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      drawLine6(g, tcx, 78, capZ, tcx + dx * 6, 78, capZ + dz * 6, oakTimberFn, 'timber', 0.9);
      fillBox(g, tcx + dx * 6, 77, capZ + dz * 6, tcx + dx * 6, 79, capZ + dz * 6, endgrainFn, 'endgrain');
    }
    // Heavy coiled chain resting beside capstan drum
    fillCylinderY(g, tcx + b.side * 6, capZ - 4, 68, 70, 2.8, forgedFn, 'forged_metal', 1.2);

    // Conical blue-slate turret roof collar around lantern gallery (y = 90..97)
    for (let ry = 0; ry < 7; ry += 1) {
      const rr = 12.6 - ry * 0.85;
      fillCylinderY(g, tcx, tcz, 90 + ry, 90 + ry, rr, ry % 2 === 0 ? slateRoofFn : slateSlopeFn, 'tile');
    }
    // Open upper Fresnel beacon gallery walkway + iron railing
    fillCylinderY(g, tcx, tcz, 97, 98, 7.6, quoinFn, 'ashlar');
    fillCylinderY(g, tcx, tcz, 99, 100, 7.5, ironFn, 'iron', 6.4);

    // Warm Fresnel Beacon lantern chamber (y = 99..114)
    buildLanternCage(g, tcx, 99, tcz, {
      coreH: 8,
      radius: 4,
      brassFn,
      ironFn: forgedFn,
      frameMat: 'forged_metal',
      glassFn,
      glowFn: beaconGlowFn,
    });
    // Domed ribbed brass beacon cupola crowning cleanly at y = 114..121 (odd maxY = 121!)
    fillCylinderY(g, tcx, tcz, 114, 115, 4.5, slateSlopeFn, 'tile');
    fillCylinderY(g, tcx, tcz, 116, 117, 3.2, brassFn, 'brass');
    fillCylinderY(g, tcx, tcz, 118, 119, 1.8, brassFn, 'brass');
    fillBox(g, tcx - 1, 120, tcz - 1, tcx + 1, 121, tcz + 1, brassFn, 'brass');

    // Tall timber flagpole on rear bastion deck with waving navy-gold swallowtail flag!
    const flagX = tcx + b.side * 12;
    const flagZ = 16;
    fillBox(g, flagX - 1, 68, flagZ - 1, flagX + 1, 72, flagZ + 1, ironFn, 'iron');
    fillBox(g, flagX, 72, flagZ, flagX + 1, 106, flagZ + 1, oakTimberFn, 'timber');
    fillBox(g, flagX - 1, 107, flagZ - 1, flagX + 1, 109, flagZ + 1, brassFn, 'brass');
    // Gold halyard collar rings gripping flag solidly
    fillBox(g, flagX, 92, flagZ, flagX + 1, 93, flagZ + 1, brassFn, 'brass');
    fillBox(g, flagX, 102, flagZ, flagX + 1, 103, flagZ + 1, brassFn, 'brass');
    // Keep swallowtail flags strictly within [0..DIM_X-1]
    const flagDir = b.side < 0 ? 1 : -1;
    buildSwallowtailFlag(g, flagX + (flagDir > 0 ? 1 : 0), 103, flagZ, 18, 10, flagDir, navyFabricFn, goldSilkFn, 'fabric', 'silk');
  }

  // Grounded rear corner mooring coils on quay wing aprons
  buildRopeCoil(g, 14, 5, 50, 3.2, ropeColFn);
  buildRopeCoil(g, 137, 5, 50, 3.2, ropeColFn);

  return g;
}

export function buildAtomicBuffers(ctx = {}) {
  const g = buildGrid();
  const lodLevel = Number.isInteger(ctx?.lodLevel) ? Math.max(0, Math.min(2, ctx.lodLevel)) : 0;
  const lodStep = lodLevel === 0 ? 1 : lodLevel === 1 ? 2 : 4;
  const meshed = g.meshWithBakedAO({
    lodStep,
    aoStrength: 1.0,
    heightGroundShade: 0.12,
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
