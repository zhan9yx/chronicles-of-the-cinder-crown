/**
 * Palace Precinct Rampart Wall Span (宫城高墙马道标准跨)
 * Skill 19 Complex Prototype — 8m x 4m x 4m modular fortress wall & rampart walk span.
 *
 * Architectural features:
 * - Thick battered granite plinth and warm sandstone ashlar exterior wall (+Z) with 3 buttress piers
 * - Projecting machicolated cornice with carved stone rainwater drainage spouts (吐水石槽)
 * - Crenelated stone battlements (雉堞垛口女墙) reaching exact 4.0m with pierced arrow-slit loopholes
 * - Unobstructed east-west (+/-X) guard rampart walkway (2.2m x 2.6m portal) paved in bluestone slabs
 * - Inner palace-side (-Z) safety parapet with limestone coping, stone drainage channel & guard weapon rack
 * - True 3-tier LODs (0.10m / 0.20m / 0.25m) preserving exact 8x4x4m outer envelope
 */

import { paint } from '../../../core/VoxelV3SurfaceCraft.js';
import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../core/VoxelCraftKernel.js';
import { wallFrame, steppedPier } from '../../../core/ArchitecturalRelief.js';

const ENTRY_ID = 'cx_palace_precinct_wall';

const COMPLEX_META = Object.freeze({
  planId: 'palace_precinct',
  revision: 1,
  moduleId: 'wall',
  interfaceId: 'wall',
  sizeM: Object.freeze([8, 4, 4]),
  portals: Object.freeze([
    Object.freeze({
      face: '-X',
      centerM: Object.freeze([-4, 1.5, 0]),
      widthM: 2.2,
      heightM: 2.6,
      role: 'rampart_walk',
    }),
    Object.freeze({
      face: '+X',
      centerM: Object.freeze([4, 1.5, 0]),
      widthM: 2.2,
      heightM: 2.6,
      role: 'rampart_walk',
    }),
  ]),
  walkSurfaces: Object.freeze(['rampart_wall_walk']),
});

function clampVoxel(v, maxIdx) {
  return Math.max(0, Math.min(maxIdx, v));
}

function makeMeterHelpers(g, vs, dimX, dimY, dimZ) {
  const toVX = (mx) => Math.round((mx + 4.0) / vs);
  const toVY = (my) => Math.round(my / vs);
  const toVZ = (mz) => Math.round((mz + 2.0) / vs);

  function boxM(x0, y0, z0, x1, y1, z1, brush, mat = 'ashlar') {
    const vx0 = clampVoxel(toVX(Math.min(x0, x1)), dimX - 1);
    const vx1 = clampVoxel(toVX(Math.max(x0, x1)) - 1, dimX - 1);
    const vy0 = clampVoxel(toVY(Math.min(y0, y1)), dimY - 1);
    const vy1 = clampVoxel(toVY(Math.max(y0, y1)) - 1, dimY - 1);
    const vz0 = clampVoxel(toVZ(Math.min(z0, z1)), dimZ - 1);
    const vz1 = clampVoxel(toVZ(Math.max(z0, z1)) - 1, dimZ - 1);
    if (vx1 < vx0 || vy1 < vy0 || vz1 < vz0) return;
    g.box(vx0, vy0, vz0, vx1, vy1, vz1, brush, mat);
  }

  function clearM(x0, y0, z0, x1, y1, z1) {
    const vx0 = clampVoxel(toVX(Math.min(x0, x1)), dimX - 1);
    const vx1 = clampVoxel(toVX(Math.max(x0, x1)) - 1, dimX - 1);
    const vy0 = clampVoxel(toVY(Math.min(y0, y1)), dimY - 1);
    const vy1 = clampVoxel(toVY(Math.max(y0, y1)) - 1, dimY - 1);
    const vz0 = clampVoxel(toVZ(Math.min(z0, z1)), dimZ - 1);
    const vz1 = clampVoxel(toVZ(Math.max(z0, z1)) - 1, dimZ - 1);
    if (vx1 < vx0 || vy1 < vy0 || vz1 < vz0) return;
    g.clearBox(vx0, vy0, vz0, vx1, vy1, vz1);
  }

  return { boxM, clearM };
}

/**
 * Builds the 8m x 4m granite foundation slab and dressed bluestone rampart walkway
 * with an inner rainwater drainage channel along the -Z parapet edge.
 */
function buildRampartWalkwayDeck(m, pal) {
  const { boxM } = m;

  // Full 8m x 4m granite foundation slab (y = 0..0.2)
  boxM(-4.0, 0.0, -2.0, 4.0, 0.2, 2.0, pal.graniteDark, 'stone');

  // Dressed bluestone & warm sandstone rampart walkway paving (y = 0.2..0.3, aligned with corner/gatehouse)
  boxM(-4.0, 0.2, -2.0, 4.0, 0.3, 2.0, (x, y, z) => {
    const slabX = Math.floor(x / 5);
    const slabZ = Math.floor((z + (slabX & 1) * 2) / 4);
    const seam = x % 5 === 0 || (z + (slabX & 1) * 2) % 4 === 0;
    if (seam) return pal.graniteDark(x, y, z);
    return ((slabX + slabZ) & 1) === 0 ? pal.bluestoneLight(x, y, z) : pal.bluestoneDark(x, y, z);
  }, 'tile');

  // Recessed-tone stone rainwater gutter channel along the inner walkway edge (z = -1.35..-1.1)
  boxM(-4.0, 0.2, -1.35, 4.0, 0.3, -1.1, pal.graniteWorn, 'stone');
}

/**
 * Builds the +Z monumental fortress wall face with buttress piers, ashlar masonry courses,
 * corbeled machicolation cornice, projecting rainwater spouts (吐水石槽), and battlements (雉堞).
 */
function buildOuterWallAndBattlements(m, pal, lod) {
  const { boxM, clearM } = m;

  // 1. Lower battered granite plinth along +Z (y = 0.4..1.05, z = 1.1..2.0)
  boxM(-4.0, 0.3, 1.1, 4.0, 1.05, 2.0, pal.graniteMid, 'stone');
  // Mid warm sandstone ashlar wall body (y = 1.05..2.55, z = 1.1..1.85)
  boxM(-4.0, 1.05, 1.1, 4.0, 2.55, 1.85, pal.sandstoneAshlar, 'ashlar');
  // Horizontal limestone stringcourse molding (y = 1.8..1.95)
  boxM(-4.0, 1.8, 1.8, 4.0, 1.95, 1.95, pal.limestoneLight, 'ashlar');
  if (lod === 0) {
    // Subtle weathering moss seam at the base of the +Z granite plinth
    boxM(-2.8, 0.3, 1.9, -1.0, 0.5, 2.0, pal.plinthMoss, 'foliage');
    boxM(1.0, 0.3, 1.9, 2.8, 0.5, 2.0, pal.plinthMoss, 'foliage');
  }

  // 2. Three heavy exterior buttress piers (扶壁石墩) at x = -4.0..-3.2, -0.45..+0.45, +3.2..+4.0
  const buttresses = [
    [-4.0, -3.2],
    [-0.45, 0.45],
    [3.2, 4.0],
  ];
  for (const [bx0, bx1] of buttresses) {
    boxM(bx0, 0.4, 1.5, bx1, 2.55, 2.0, pal.graniteMid, 'stone');
    // Stepped sandstone cap weathering on each buttress
    boxM(bx0, 2.35, 1.75, bx1, 2.55, 2.0, pal.limestoneLight, 'ashlar');
    if (lod === 0) {
      // Rusticated dark granite quoin bands on the buttress face
      boxM(bx0, 1.2, 1.88, bx1, 1.45, 2.0, pal.graniteDark, 'stone');
      boxM(bx0, 1.8, 1.88, bx1, 2.05, 2.0, pal.graniteDark, 'stone');
    }
  }

  // 3. Corbeled cornice band along the top of the wall body (y = 2.55..2.85, z = 1.1..2.0)
  boxM(-4.0, 2.55, 1.1, 4.0, 2.85, 1.95, pal.limestoneLight, 'ashlar');
  if (lod <= 1) {
    // Stepped granite machicolation corbels underneath the cornice
    for (let cx = -3.6; cx <= 3.6; cx += 0.8) {
      boxM(cx - 0.15, 2.35, 1.75, cx + 0.15, 2.55, 1.98, pal.graniteDark, 'stone');
    }
  }

  // 4. Projecting carved stone rainwater drainage spouts (吐水石槽) at x = -1.8 and +1.8
  for (const sx of [-1.8, 1.8]) {
    boxM(sx - 0.25, 2.45, 1.2, sx + 0.25, 2.8, 2.0, pal.graniteDark, 'stone');
    // Carved top water trough groove (clearM)
    clearM(sx - 0.1, 2.68, 1.35, sx + 0.1, 2.85, 2.0);
  }

  // 5. Continuous battlement breastwork parapet (y = 2.85..3.35, z = 1.1..1.85)
  boxM(-4.0, 2.85, 1.1, 4.0, 3.35, 1.85, pal.sandstoneAshlar, 'ashlar');
  // Inner firing step (banquette) along the +Z parapet base (y = 0.4..0.75, z = 0.95..1.15)
  boxM(-4.0, 0.3, 0.95, 4.0, 0.65, 1.15, pal.graniteMid, 'stone');

  // 6. Crenelated merlons (雉堞垛口) reaching exact y = 4.0m
  const merlons = [
    [-4.0, -2.65],
    [-1.75, -0.35],
    [0.35, 1.75],
    [2.65, 4.0],
  ];
  for (const [mx0, mx1] of merlons) {
    // Merlon masonry block (y = 3.35..3.85)
    boxM(mx0, 3.35, 1.15, mx1, 3.85, 1.85, pal.sandstoneAshlar, 'ashlar');
    // Molded limestone coping cap reaching exact y = 4.0m
    boxM(mx0, 3.85, 1.1, mx1, 4.0, 1.9, pal.limestoneLight, 'ashlar');

    // Pierced vertical arrow-slit loophole (箭眼) through the center of each merlon
    const mMid = (mx0 + mx1) * 0.5;
    if (lod <= 1) {
      clearM(mMid - 0.12, 3.05, 1.1, mMid + 0.12, 3.65, 1.55);
      clearM(mMid - 0.06, 3.1, 1.5, mMid + 0.06, 3.6, 1.9);
    }
  }

  // 7. Ceremonial bronze palace emblem on the central buttress & unlit iron banner sockets
  boxM(-0.3, 1.45, 1.9, 0.3, 2.15, 2.0, pal.bronzeTrim, 'bronze');
  if (lod <= 1) {
    boxM(-0.18, 1.58, 1.94, 0.18, 2.02, 2.0, pal.royalCrimson, 'silk');
    // Unlit wrought-iron banner sockets flanking the central crenel
    for (const bx of [-0.55, 0.55]) {
      boxM(bx - 0.08, 3.45, 1.1, bx + 0.08, 3.8, 1.25, pal.ironHardware, 'blackiron');
    }
  }
}

/**
 * Builds the inner palace-side (-Z) safety parapet wall, corner anchor piers,
 * and a tucked-in walnut & iron guard weapon rack clear of the 2.2m walkway.
 */
function buildInnerParapetAndGuardRack(m, pal, lod) {
  const { boxM, clearM } = m;

  // 1. Continuous inner safety parapet along -Z (z = -2.0..-1.35, y = 0.4..1.45)
  boxM(-4.0, 0.3, -2.0, 4.0, 0.85, -1.35, pal.graniteMid, 'stone');
  boxM(-4.0, 0.85, -2.0, 4.0, 1.35, -1.38, pal.sandstoneAshlar, 'ashlar');
  // Molded limestone coping rail along the top of the inner parapet (y = 1.35..1.55)
  boxM(-4.0, 1.35, -2.0, 4.0, 1.55, -1.3, pal.limestoneLight, 'ashlar');

  // 2. Corner & mid-span stone balustrade piers anchoring the -Z edge (z = -2.0..-1.3)
  for (const [px0, px1] of [
    [-4.0, -3.3],
    [-0.35, 0.35],
    [3.3, 4.0],
  ]) {
    boxM(px0, 0.3, -2.0, px1, 1.85, -1.3, pal.graniteMid, 'stone');
    boxM(px0, 1.85, -2.0, px1, 2.0, -1.3, pal.limestoneLight, 'ashlar');
    if (lod <= 1) {
      boxM((px0 + px1) * 0.5 - 0.12, 2.0, -1.78, (px0 + px1) * 0.5 + 0.12, 2.15, -1.52, pal.bronzeTrim, 'bronze');
    }
  }

  // 3. Guard walnut weapon & shield rack tucked against the inner parapet (x = 0.7..2.7, z = -1.38..-1.12)
  boxM(0.7, 0.3, -1.38, 2.7, 1.45, -1.15, pal.walnutDark, 'timber');
  if (lod <= 1) {
    // Forged-iron halberd & spear shafts resting vertically in the guard rack
    for (const sx of [1.0, 1.5, 2.0, 2.4]) {
      boxM(sx - 0.05, 0.45, -1.28, sx + 0.05, 2.15, -1.15, pal.ironHardware, 'steel');
    }
  }

  // 4. Guarantee +/-X rampart_walk portals (width 2.2m: z = -1.1..+1.1, height 2.6m: y = 0.4..3.0) are 100% clear
  clearM(-4.0, 0.3, -1.1, 4.0, 2.9, 1.1);
}

function build(options = {}) {
  const rawLod = options?.lod ?? options?.lodLevel ?? 0;
  const lod = Number.isFinite(rawLod) ? Math.max(0, Math.min(2, Math.round(rawLod))) : 0;
  // VoxelCraftGrid preserves voxelSizeMeters <= 0.25m natively:
  // LOD0=0.10m (80x40x40), LOD1=0.20m (40x20x20), LOD2=0.25m (32x16x16) with exact 8x4x4m span.
  const vs = lod === 0 ? 0.1 : lod === 1 ? 0.2 : 0.25;
  const dimX = Math.round(8.0 / vs);
  const dimY = Math.round(4.0 / vs);
  const dimZ = Math.round(4.0 / vs);

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, { voxelSizeMeters: vs, materialKeys: ['ashlar'] });

  const pal = {
    graniteDark: paint('ashlar', 0x4d4b48, { plane: 'xy', courseH: 3, blockW: 8 }),
    graniteMid: paint('ashlar', 0x6b6863, { plane: 'xy', courseH: 4, blockW: 10 }),
    graniteWorn: paint('tile', 0x575552, { plane: 'xz' }),
    sandstoneAshlar: paint('ashlar', 0xc2aa88, { plane: 'xy', courseH: 4, blockW: 10 }),
    limestoneLight: paint('plaster', 0xd9ccb4, { plane: 'xy' }),

    bluestoneDark: paint('tile', 0x676f75, { plane: 'xz' }),
    bluestoneLight: paint('tile', 0x899299, { plane: 'xz' }),

    walnutDark: paint('timber', 0x4f321e, { plane: 'xy' }),
    royalCrimson: paint('silk', 0x852026),
    plinthMoss: paint('plaster', 0x4e5c3e, { variance: 0.08 }),

    ironHardware: paint('metal', 0x2b2f36),
    bronzeTrim: paint('metal', 0xc99a3e),
  };

  const m = makeMeterHelpers(g, vs, dimX, dimY, dimZ);

  if (lod === 2) {
    // Lean LOD2 rampart wall silhouette on 32x16x16 @ 0.25m (exact 8x4x4m, bufMinY === 0, single channel).
    // Walkway floor sits at y = 0.25m (within 0.05m of LOD0 0.30m and LOD1 0.20m, matching corner LOD2),
    // leaving z = -1.25..+1.25 (2.50m) cleanly open for the 2.2m +/-X rampart_walk portals.
    const { boxM } = m;
    boxM(-4.0, 0.0, -2.0, 4.0, 0.25, 2.0, 0x676f75, 'tile');
    // Outer +Z fortress wall body (z = 1.25..2.00) with crenelated merlons to exact 4.00m
    boxM(-4.0, 0.25, 1.25, 4.0, 3.25, 2.0, 0xc2aa88, 'ashlar');
    for (const [mx0, mx1] of [[-4.0, -2.75], [-1.75, -0.25], [0.25, 1.75], [2.75, 4.0]]) {
      boxM(mx0, 3.25, 1.25, mx1, 4.0, 2.0, 0xd9ccb4, 'ashlar');
    }
    // Inner -Z safety parapet (z = -2.00..-1.25)
    boxM(-4.0, 0.25, -2.0, 4.0, 1.5, -1.25, 0x6b6863, 'stone');
  } else {
    // 1. 8m x 4m granite base & dressed bluestone rampart walkway
    buildRampartWalkwayDeck(m, pal);

    // 2. +Z monumental exterior fortress wall, buttress piers, drainage spouts & battlements
    buildOuterWallAndBattlements(m, pal, lod);

    // 3. -Z inner safety parapet, guard weapon rack & unobstructed +/-X rampart_walk portals
    buildInnerParapetAndGuardRack(m, pal, lod);
  }

  if (lod === 0) {
    const rawFront = wallFrame(g, 'front', 35);
    const stampFront = (u0, v0, d0, u1, v1, d1, color, mat) => rawFront(u0, v0, d0, u1, v1, d1, color, mat || 'ashlar');
    steppedPier(stampFront, { center: 14, base: 3, spring: 23, half: 2, stone: pal.sandstoneAshlar, trim: pal.limestoneLight });
    steppedPier(stampFront, { center: 65, base: 3, spring: 23, half: 2, stone: pal.sandstoneAshlar, trim: pal.limestoneLight });
  }

  options?.inspectGrid?.(g, 'root');

  const handle = buildCraftAssetHandle(ENTRY_ID, g, { lodLevel: 0 });
  handle.groundOffsetY = 0;
  handle.complexMeta = COMPLEX_META;
  handle.kineticParts = [];
  handle.interactionSockets = interactionSockets;
  handle.atomicSpec = atomicSpec;
  handle.roomKit = roomKit;
  if (handle.object3D) {
    handle.object3D.name = ENTRY_ID;
  }
  return handle;
}

const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'wall_west_portal',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -4.5, y: 0.3, z: 0 }), yaw: Math.PI / 2 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -4.0, y: 0.3, z: 0 }), yaw: Math.PI / 2 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -3.0, y: 0.3, z: 0 }), yaw: Math.PI / 2 }),
  }),
  Object.freeze({
    id: 'wall_east_portal',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 3.0, y: 0.3, z: 0 }), yaw: Math.PI / 2 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 4.0, y: 0.3, z: 0 }), yaw: Math.PI / 2 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 4.5, y: 0.3, z: 0 }), yaw: Math.PI / 2 }),
  }),
]);

const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'wall_west_portal', kind: 'door', socket: 'wall_west_portal', at: Object.freeze([-4.0, 0.3, 0]) }),
    Object.freeze({ id: 'wall_east_portal', kind: 'door', socket: 'wall_east_portal', at: Object.freeze([4.0, 0.3, 0]) }),
  ]),
});

const roomKit = Object.freeze({
  slots: Object.freeze([
    Object.freeze({ id: 'plan', kind: 'plan', at: Object.freeze([0, 0, 0]), yaw: 0, sizeM: Object.freeze([8, 4, 4]), options: Object.freeze(['primary_plan']) }),
    Object.freeze({ id: 'finish_trim', kind: 'wall', at: Object.freeze([0, 0, 0]), yaw: 0, sizeM: Object.freeze([2, 2, 0.25]), options: Object.freeze(['trim_standard', 'trim_weathered']) }),
  ]),
  variants: Object.freeze([
    Object.freeze({
      id: 'primary_plan',
      kind: 'plan',
      use: 'landmark',
      rooms: Object.freeze([
        Object.freeze({ roomId: 'main_zone', floorId: 0, kind: 'wall', x: 0, z: 0, hx: 3.5, hz: 1.5, floorY: 0, ceiling: 3.6 }),
      ]),
      connectors: Object.freeze([]),
      targets: Object.freeze([
        Object.freeze({ id: 'primary_focus', kind: 'room', at: Object.freeze([0, 0, 0]) }),
      ]),
      parts: Object.freeze([
        Object.freeze({ id: 'finish_trim', roomId: 'main_zone' }),
      ]),
    }),
    Object.freeze({ id: 'trim_standard', kind: 'wall', material: 'sandstone_ashlar' }),
    Object.freeze({ id: 'trim_weathered', kind: 'wall', material: 'granite_ashlar' }),
  ]),
});

export default Object.freeze({
  id: ENTRY_ID,
  name: '宫城高墙马道标准跨',
  pack: 'pack_cx_complex_prototypes',
  category: 'complex_prototype',
  groundOffsetY: 0,
  complexMeta: COMPLEX_META,
  interactionSockets,
  atomicSpec,
  roomKit,
  build,
});
