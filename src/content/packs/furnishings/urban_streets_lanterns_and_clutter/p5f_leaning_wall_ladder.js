/**
 * @file src/content/packs/furnishings/urban_streets_lanterns_and_clutter/p5f_leaning_wall_ladder.js
 * Phase 5 S2 Pure-Hard-Voxel upgrade module for `pack_c10_urban_streets_lanterns_and_clutter`:
 * `c10_urb_leaning_wall_ladder` (斜靠修墙梯 / Mason Leaning Wall-Repair Ladder).
 *
 * Pure deterministic hard-voxel urban masonry fixture (zero fluid/cloth/hybrid flora channels):
 * - Grounded cobblestone work-pad with brick anti-slip chock strip (`groundOffsetY = 0`), a neat
 *   stack of spare terracotta wall-repair bricks, a wooden mortar mixing board, and a grounded
 *   forged-iron mason's work lantern with 4 storm-glass panes (`glassPanes`) and a `3x3x3`
 *   `emissive_glow` flame core.
 * - Slanted hard-oak and aged-pine double-rail repair ladder (8 mortise-and-tenon rungs with
 *   pegged oak tenons, forged-iron anti-slip foot shoes, top wall bumper pads, and a side-mounted
 *   iron trowel holster).
 * - Two separable pivot-centered kinetic sub-meshes (`position: {x, y, z}` object, zero
 *   double-offset): hanging iron-hooped lime-mortar wooden pail (`mode: 'oscillate'`) and upper
 *   suspended warm-glow mason's night-work lantern (`mode: 'oscillate'`, `emissive_glow` core).
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_urb_leaning_wall_ladder';

const VS = 0.025; // 40 voxels/m (~2.40m tall leaning mason ladder)
const W = 48; // 1.20m
const H = 104; // 2.60m
const D = 44; // 1.10m

const MID_X = 24;
const MID_Z = 22;
const CX = 24;
const CZ = 22;

const PAIL_NODE = 'mortar_pail_swing';
const LANTERN_NODE = 'mason_lantern_swing';

const r4 = (n) => Number(n.toFixed(4));

const staticPos = (vx, vy, vz) =>
  Object.freeze({
    x: r4((vx - CX) * VS),
    y: r4(vy * VS),
    z: r4((vz - CZ) * VS),
  });

const staticVec3 = (vx, vy, vz) =>
  Object.freeze([
    r4((vx - CX) * VS),
    r4(vy * VS),
    r4((vz - CZ) * VS),
  ]);

const INTERACTION_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'sock_ladder_repair_station',
    role: 'station',
    label: '登梯修补墙面灰缝并校核铅垂线',
    approachLocal: Object.freeze({ position: staticPos(MID_X, 0, 38) }),
    contactLocal: Object.freeze({ position: staticPos(MID_X, 34, 24) }),
    exitLocal: Object.freeze({ position: staticPos(MID_X, 0, 42) }),
  }),
  Object.freeze({
    id: 'sock_mason_tool_storage',
    role: 'storage',
    label: '从梯侧抹刀架与砖垛取放抹泥铁镘和备用红砖',
    approachLocal: Object.freeze({ position: staticPos(10, 0, 34) }),
    contactLocal: Object.freeze({ position: staticPos(10, 8, 17) }),
    exitLocal: Object.freeze({ position: staticPos(6, 0, 38) }),
  }),
  Object.freeze({
    id: 'sock_mason_work_lantern',
    role: 'light',
    label: '点亮或熄灭修墙梯侧暖光夜间施工提灯',
    approachLocal: Object.freeze({ position: staticPos(38, 0, 30) }),
    contactLocal: Object.freeze({ position: staticPos(37, 10, 16) }),
    exitLocal: Object.freeze({ position: staticPos(42, 0, 34) }),
  }),
  Object.freeze({
    id: 'sock_mortar_pail_hook',
    role: 'control',
    label: '轻晃或取下梯侧铁钩悬挂的白灰浆木桶',
    approachLocal: Object.freeze({ position: staticPos(10, 0, 30) }),
    contactLocal: Object.freeze({ position: staticPos(10, 62, 16) }),
    exitLocal: Object.freeze({ position: staticPos(6, 0, 34) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  familyId: 'c10_family_wells_notices_alley_fixtures',
  variantId: 'p5f_leaning_wall_ladder',
  storageProfile: Object.freeze({
    kind: 'mason_trowel_and_brick_caddy',
    slots: 4,
  }),
  interactionSockets: INTERACTION_SOCKETS,
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: PAIL_NODE,
    node: PAIL_NODE,
    label: '梯侧铁钩悬挂白灰浆木桶',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    range: Object.freeze([-0.18, 0.18]),
    speed: 0.95,
    phase: 0.0,
    pivot: staticVec3(10, 67, 16),
  }),
  Object.freeze({
    id: LANTERN_NODE,
    node: LANTERN_NODE,
    label: '高梯右翼悬挂暖光修墙提灯',
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    range: Object.freeze([-0.22, 0.22]),
    speed: 1.15,
    phase: 0.7,
    pivot: staticVec3(38, 78, 14),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_ladder_repair_station',
      kind: 'station',
      domain: 'masonry',
      socket: 'sock_ladder_repair_station',
      at: staticVec3(MID_X, 34, 24),
    }),
    Object.freeze({
      id: 'port_mason_tool_storage',
      kind: 'storage',
      socket: 'sock_mason_tool_storage',
      at: staticVec3(10, 8, 17),
      slots: 4,
      accepts: Object.freeze(['trowel', 'mortar_pail', 'red_brick', 'plumb_line']),
    }),
    Object.freeze({
      id: 'port_mason_work_lantern',
      kind: 'light',
      socket: 'sock_mason_work_lantern',
      at: staticVec3(37, 10, 16),
    }),
    Object.freeze({
      id: 'port_mortar_pail_hook',
      kind: 'control',
      socket: 'sock_mortar_pail_hook',
      node: PAIL_NODE,
      at: staticVec3(10, 67, 16),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '斜靠修墙梯',
  nameEn: 'Mason Leaning Wall-Repair Ladder',
  category: 'furnishing',
  familyId: 'c10_family_wells_notices_alley_fixtures',
  variantId: 'p5f_leaning_wall_ladder',
  functionalSlotType: 'workbench_anvil',
  voxelSize: VS,
  dimensions: Object.freeze([W, H, D]),
  furnishingMeta,
  kineticParts,
  atomicSpec,
});

// Evaluated surface paint palette (>= 6 distinct colors, strictly legal surface names)
const P = Object.freeze({
  cobbleDark: paint('ashlar', 0x525861),
  cobbleMid: paint('ashlar', 0x727a84),
  cobbleLight: paint('ashlar', 0x9aa2ac),
  brickRed: paint('ashlar', 0xb24a34),
  brickDeep: paint('ashlar', 0x873322),
  limeMortar: paint('plaster', 0xeee9df),
  limeShadow: paint('plaster', 0xd2cbc0),
  oakDark: paint('timber', 0x5e4124),
  oakMid: paint('timber', 0x855e36),
  pineWarm: paint('timber', 0xb38854),
  pinePale: paint('timber', 0xcfa46e),
  ironDark: paint('metal', 0x252a32),
  ironMid: paint('metal', 0x4d5563),
  steelBright: paint('metal', 0x9ea8b6),
  brassGold: paint('metal', 0xdba942),
  flameAmber: paint('glaze', 0xffae34),
  flameCore: paint('glaze', 0xfff0a6),
});

function evalColor(c, x, y, z) {
  return typeof c === 'function' ? c(x, y, z) : c;
}

function measureOccupied(g) {
  const gx = g.dimX ?? g.w ?? g.width;
  const gy = g.dimY ?? g.h ?? g.height;
  const gz = g.dimZ ?? g.d ?? g.depth;
  const cells = g.cells;
  const strideY = g._strideY ?? gx * gz;
  const strideZ = g._strideZ ?? gx;
  let minX = gx;
  let maxX = -1;
  let minY = gy;
  let maxY = -1;
  let minZ = gz;
  let maxZ = -1;
  for (let y = 0; y < gy; y += 1) {
    const yOff = y * strideY;
    for (let z = 0; z < gz; z += 1) {
      const zOff = yOff + z * strideZ;
      for (let x = 0; x < gx; x += 1) {
        if (cells[zOff + x] !== 0) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
          if (z < minZ) minZ = z;
          if (z > maxZ) maxZ = z;
        }
      }
    }
  }
  if (maxX < minX) {
    return { minX: 0, maxX: gx - 1, minY: 0, maxY: gy - 1, minZ: 0, maxZ: gz - 1, cx: gx / 2, cz: gz / 2 };
  }
  return {
    minX,
    maxX,
    minY,
    maxY,
    minZ,
    maxZ,
    cx: (minX + maxX + 1) * 0.5,
    cz: (minZ + maxZ + 1) * 0.5,
  };
}

function setCell(g, x, y, z, color, mat = null) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= g.dimX || iy < 0 || iy >= g.dimY || iz < 0 || iz >= g.dimZ) return;
  const col = evalColor(color, ix, iy, iz);
  if (mat) {
    g.set(ix, iy, iz, col, mat);
  } else {
    g.set(ix, iy, iz, col);
  }
}

function fillBox(g, x0, y0, z0, x1, y1, z1, color, mat = null) {
  const ax = Math.max(0, Math.round(Math.min(x0, x1)));
  const bx = Math.min(g.dimX - 1, Math.round(Math.max(x0, x1)));
  const ay = Math.max(0, Math.round(Math.min(y0, y1)));
  const by = Math.min(g.dimY - 1, Math.round(Math.max(y0, y1)));
  const az = Math.max(0, Math.round(Math.min(z0, z1)));
  const bz = Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1)));
  if (mat) {
    g.box(ax, ay, az, bx, by, bz, color, mat);
  } else {
    g.box(ax, ay, az, bx, by, bz, color);
  }
}

// Compute slanted Z position of ladder rail center for height y (y = 2 -> z = 30, y = 94 -> z = 11)
function ladderZ(y) {
  const t = Math.max(0, Math.min(1, (y - 2) / 92));
  return Math.round(30 - t * 19);
}

function buildLadderGeometry(g) {
  // 1. Grounded Cobblestone Work-Pad & Anti-Slip Brick Chock Strip (y = 0..4, zero detached cells)
  fillBox(g, 5, 0, 10, 42, 1, 34, P.cobbleDark, 'ashlar');
  fillBox(g, 6, 1, 11, 41, 1, 33, P.cobbleMid, 'ashlar');
  // Anti-slip mortared brick curb directly behind/in front of ladder feet (z = 31..34, y = 2..4)
  fillBox(g, 12, 2, 31, 36, 4, 34, P.brickRed, 'stone');
  fillBox(g, 13, 2, 32, 35, 3, 33, P.limeMortar, 'plaster');
  fillBox(g, 12, 4, 31, 36, 4, 34, P.cobbleLight, 'ashlar');

  // Left-side neat stack of spare terracotta wall-repair bricks (x = 6..13, z = 12..22, y = 2..10)
  for (let row = 0; row < 4; row++) {
    const by = 2 + row * 2;
    const bx0 = row % 2 === 0 ? 6 : 7;
    const bx1 = row % 2 === 0 ? 12 : 13;
    fillBox(g, bx0, by, 13, bx1, by + 1, 21, row % 2 === 0 ? P.brickRed : P.brickDeep, 'stone');
    // Lime mortar dust on top course
    if (row === 3) {
      fillBox(g, 8, by + 2, 15, 11, by + 2, 19, P.limeMortar, 'plaster');
    }
  }

  // Right-side low timber mortar-mixing trestle & grounded mason's work lantern (x = 33..41, z = 12..21)
  fillBox(g, 33, 2, 12, 34, 5, 21, P.oakDark, 'timber');
  fillBox(g, 40, 2, 12, 41, 5, 21, P.oakDark, 'timber');
  fillBox(g, 32, 6, 11, 42, 7, 22, P.pineWarm, 'timber');
  // Fresh lime mortar dollop on board front
  fillBox(g, 33, 8, 19, 36, 9, 21, P.limeMortar, 'plaster');
  // Grounded forged-iron mason's night work lantern on the rear-right of the trestle (x = 34..40, z = 13..19, y = 8..16)
  fillBox(g, 34, 8, 13, 40, 8, 19, P.ironDark, 'forged_metal');
  for (const [dx, dz] of [[34, 13], [40, 13], [34, 19], [40, 19]]) {
    fillBox(g, dx, 9, dz, dx, 14, dz, P.ironMid, 'iron');
  }
  fillBox(g, 34, 15, 13, 40, 15, 19, P.ironDark, 'forged_metal');
  fillBox(g, 35, 16, 14, 39, 16, 18, P.brassGold, 'brass');
  // Flush-connected 3x4x3 emissive_rune work-lantern flame core
  fillBox(g, 36, 9, 15, 38, 10, 17, P.brassGold, 'brass');
  fillBox(g, 36, 11, 15, 38, 14, 17, P.flameAmber, 'emissive_rune');
  setCell(g, 37, 12, 16, P.flameCore, 'emissive_rune');

  // 2. Slanted Hard-Oak Double-Rail Repair Ladder (y = 2..95)
  const leftX0 = 15;
  const leftX1 = 17;
  const rightX0 = 31;
  const rightX1 = 33;

  for (let y = 2; y <= 95; y++) {
    const zc = ladderZ(y);
    const isFootShoe = y <= 9;
    const isTopPad = y >= 91;
    const railCol = isFootShoe ? P.ironDark : isTopPad ? P.ironMid : y % 7 === 0 ? P.oakDark : P.oakMid;
    const railMat = isFootShoe || isTopPad ? 'forged_metal' : 'timber';
    // Left rail (3x4 cross-section for sturdy slanted continuity)
    fillBox(g, leftX0, y, zc - 2, leftX1, y, zc + 1, railCol, railMat);
    // Right rail
    fillBox(g, rightX0, y, zc - 2, rightX1, y, zc + 1, railCol, railMat);
    // Brass foot-shoe rivets
    if (y === 4 || y === 8) {
      setCell(g, leftX0, y, zc + 1, P.brassGold, 'brass');
      setCell(g, rightX1, y, zc + 1, P.brassGold, 'brass');
    }
  }

  // 3. Eight Mortise-and-Tenon Aged-Pine Rungs with Pegged Oak Tenons
  const rungYs = [12, 23, 34, 45, 56, 67, 78, 89];
  for (let idx = 0; idx < rungYs.length; idx++) {
    const ry = rungYs[idx];
    const zc = ladderZ(ry);
    // Rung bar spanning between and through both rails
    fillBox(g, leftX0 - 1, ry, zc - 1, rightX1 + 1, ry + 2, zc + 1, idx % 2 === 0 ? P.pineWarm : P.pinePale, 'timber');
    // Protruding oak mortise tenon pegs
    setCell(g, leftX0 - 1, ry + 1, zc, P.oakDark, 'endgrain');
    setCell(g, rightX1 + 1, ry + 1, zc, P.oakDark, 'endgrain');
    // Forged-iron reinforcement tie-rods under 1st and 7th rungs
    if (idx === 0 || idx === 6) {
      fillBox(g, leftX0, ry - 1, zc, rightX1, ry - 1, zc, P.ironDark, 'forged_metal');
    }
  }

  // 4. Side-Mounted Iron Trowel Holster & Steel Pointing Trowel on Right Rail (y = 45..55)
  const zTrowel = ladderZ(48);
  fillBox(g, rightX1 + 1, 45, zTrowel - 1, rightX1 + 4, 52, zTrowel + 1, P.ironDark, 'forged_metal');
  fillBox(g, rightX1 + 2, 46, zTrowel, rightX1 + 3, 51, zTrowel, P.ironMid, 'forged_metal');
  // Steel trowel blade & wooden handle tucked into holster
  fillBox(g, rightX1 + 2, 42, zTrowel, rightX1 + 3, 45, zTrowel, P.steelBright, 'iron');
  fillBox(g, rightX1 + 2, 52, zTrowel, rightX1 + 3, 56, zTrowel, P.oakDark, 'timber');
  setCell(g, rightX1 + 2, 53, zTrowel, P.brassGold, 'brass');

  // 5. Left-Rail Forged-Iron S-Hook Bracket at Rung 6 (y = 67) for kinetic mortar_pail_swing
  const zPail = ladderZ(67);
  fillBox(g, leftX0 - 5, 67, zPail - 1, leftX0, 68, zPail + 1, P.ironDark, 'forged_metal');
  fillBox(g, leftX0 - 5, 65, zPail, leftX0 - 4, 67, zPail, P.brassGold, 'brass');

  // 6. Right-Rail Forged-Iron Lantern Arm at Rung 7 (y = 78) for kinetic mason_lantern_swing
  const zLantern = ladderZ(78);
  fillBox(g, rightX1, 78, zLantern - 1, rightX1 + 6, 79, zLantern + 1, P.ironDark, 'forged_metal');
  fillBox(g, rightX1 + 5, 76, zLantern, rightX1 + 6, 78, zLantern, P.brassGold, 'brass');
}

function buildKineticSubNode(name, subGrid, pivotObj, lodLevel, opts = {}) {
  const { alignY = 'top', alignX = 'center', alignZ = 'center' } = opts;
  const subHandle = buildCraftAssetHandle(`${entryId}__${name}`, subGrid, {
    voxelSizeMeters: VS,
    lodLevel,
    autoCenter: false,
    groundOffsetY: 0,
    roughness: 0.6,
    metalness: 0.48,
  });
  const buffers = subHandle.object3D?.buffers ?? [];
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  let minZ = Infinity;
  let maxZ = -Infinity;
  for (const buf of buffers) {
    const pos = buf.positions;
    if (!pos) continue;
    for (let i = 0; i < pos.length; i += 3) {
      if (pos[i] < minX) minX = pos[i];
      if (pos[i] > maxX) maxX = pos[i];
      if (pos[i + 1] < minY) minY = pos[i + 1];
      if (pos[i + 1] > maxY) maxY = pos[i + 1];
      if (pos[i + 2] < minZ) minZ = pos[i + 2];
      if (pos[i + 2] > maxZ) maxZ = pos[i + 2];
    }
  }
  const ox = Number.isFinite(minX) ? (alignX === 'right' ? maxX : alignX === 'left' ? minX : (minX + maxX) * 0.5) : 0;
  const oy = Number.isFinite(minY) ? (alignY === 'top' ? maxY : alignY === 'center' ? (minY + maxY) * 0.5 : minY) : 0;
  const oz = Number.isFinite(minZ) ? (alignZ === 'front' ? maxZ : alignZ === 'back' ? minZ : (minZ + maxZ) * 0.5) : 0;
  for (const buf of buffers) {
    const pos = buf.positions;
    if (!pos) continue;
    for (let i = 0; i < pos.length; i += 3) {
      pos[i] -= ox;
      pos[i + 1] -= oy;
      pos[i + 2] -= oz;
    }
    if (!buf.materialKey) buf.materialKey = 'forged_metal';
    buf.name = buf.materialKey;
  }
  return {
    name,
    isBone: true,
    position: { x: pivotObj.x, y: pivotObj.y, z: pivotObj.z },
    pivot: [pivotObj.x, pivotObj.y, pivotObj.z],
    rotation: [0, 0, 0],
    scale: [1, 1, 1],
    buffers,
    children: [],
  };
}

function buildMortarPailGrid() {
  // Iron-hooped wooden pail filled with white lime mortar + hanging bail wire
  const sg = new VoxelCraftGrid(10, 14, 10, { voxelSizeMeters: VS });
  // Bail handle loop at top (y = 8..13)
  fillBox(sg, 4, 12, 4, 5, 13, 5, P.ironDark, 'forged_metal');
  fillBox(sg, 1, 9, 4, 2, 12, 5, P.ironMid, 'iron');
  fillBox(sg, 7, 9, 4, 8, 12, 5, P.ironMid, 'iron');
  fillBox(sg, 2, 12, 4, 7, 12, 5, P.ironMid, 'iron');
  // Staved wooden pail body (y = 0..8)
  fillBox(sg, 1, 0, 1, 8, 8, 8, P.pineWarm, 'timber');
  // Two forged-iron barrel hoops
  fillBox(sg, 1, 2, 1, 8, 2, 8, P.ironDark, 'forged_metal');
  fillBox(sg, 1, 7, 1, 8, 7, 8, P.ironDark, 'forged_metal');
  // White lime mortar filling top cavity
  fillBox(sg, 2, 7, 2, 7, 8, 7, P.limeMortar, 'plaster');
  fillBox(sg, 3, 9, 3, 6, 9, 6, P.limeShadow, 'plaster');
  return sg;
}

function buildHangingLanternGrid() {
  // Suspended iron-and-brass mason's night work lantern with 3x4x3 emissive_rune core
  const sg = new VoxelCraftGrid(8, 12, 8, { voxelSizeMeters: VS });
  // Top hanging ring & cap (y = 9..11)
  fillBox(sg, 3, 10, 3, 4, 11, 4, P.brassGold, 'brass');
  fillBox(sg, 1, 8, 1, 6, 9, 6, P.ironDark, 'forged_metal');
  // 4 corner cage bars (y = 2..7)
  for (const [dx, dz] of [[1, 1], [6, 1], [1, 6], [6, 6]]) {
    fillBox(sg, dx, 2, dz, dx, 7, dz, P.ironMid, 'iron');
  }
  // Bottom oil saucer (y = 0..2)
  fillBox(sg, 1, 0, 1, 6, 2, 6, P.brassGold, 'brass');
  // Glowing 4x4x4 emissive_rune core visible from all sides at night
  fillBox(sg, 2, 3, 2, 5, 6, 5, P.flameAmber, 'emissive_rune');
  fillBox(sg, 3, 4, 3, 4, 5, 4, P.flameCore, 'emissive_rune');
  return sg;
}

export function build(id = entryId, ctx = {}) {
  const realCtx = typeof id === 'object' && id !== null ? id : ctx;
  const realId = typeof id === 'string' ? id : entryId;
  const lodLevel = realCtx?.lodLevel ?? realCtx?.lod ?? 0;

  const g = grid(W, H, D, VS);
  buildLadderGeometry(g);

  const occ = measureOccupied(g);
  const toX = (vx) => r4((vx - occ.cx) * VS);
  const toY = (vy) => r4((vy - occ.minY) * VS);
  const toZ = (vz) => r4((vz - occ.cz) * VS);

  // 4 storm-glass panes on the grounded mason's work lantern (x = 34..40, z = 13..19, y = 9..14)
  const glassPanes = Object.freeze([
    Object.freeze({
      id: 'work_lantern_glass_front',
      position: Object.freeze([toX(37), toY(12), toZ(19.2)]),
      size: Object.freeze([0.12, 0.14]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xffe9b5,
      opacity: 0.36,
    }),
    Object.freeze({
      id: 'work_lantern_glass_rear',
      position: Object.freeze([toX(37), toY(12), toZ(12.8)]),
      size: Object.freeze([0.12, 0.14]),
      rotation: Object.freeze([0, r4(Math.PI), 0]),
      tint: 0xffe9b5,
      opacity: 0.36,
    }),
    Object.freeze({
      id: 'work_lantern_glass_west',
      position: Object.freeze([toX(33.8), toY(12), toZ(16)]),
      size: Object.freeze([0.12, 0.14]),
      rotation: Object.freeze([0, r4(-Math.PI * 0.5), 0]),
      tint: 0xffe9b5,
      opacity: 0.36,
    }),
    Object.freeze({
      id: 'work_lantern_glass_east',
      position: Object.freeze([toX(40.2), toY(12), toZ(16)]),
      size: Object.freeze([0.12, 0.14]),
      rotation: Object.freeze([0, r4(Math.PI * 0.5), 0]),
      tint: 0xffe9b5,
      opacity: 0.36,
    }),
  ]);

  const zPail = ladderZ(67);
  const zLantern = ladderZ(78);
  const pivotPailObj = { x: toX(10.5), y: toY(65.5), z: toZ(zPail) };
  const pivotLanternObj = { x: toX(38.5), y: toY(76.5), z: toZ(zLantern) };

  const resolvedKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: Object.freeze([pivotPailObj.x, pivotPailObj.y, pivotPailObj.z]) }),
    Object.freeze({ ...kineticParts[1], pivot: Object.freeze([pivotLanternObj.x, pivotLanternObj.y, pivotLanternObj.z]) }),
  ]);

  realCtx?.inspectGrid?.(g, 'root');
  const handle = finish(realId, g, { ...realCtx, lodLevel }, {
    roughness: 0.72,
    metalness: 0.34,
    groundOffsetY: 0,
    spec,
    furnishingMeta,
    atomicSpec,
    glassPanes,
    kineticParts: resolvedKineticParts,
  });

  const pailNode = buildKineticSubNode(PAIL_NODE, buildMortarPailGrid(), pivotPailObj, lodLevel, {
    alignX: 'center',
    alignY: 'top',
    alignZ: 'center',
  });
  const lanternNode = buildKineticSubNode(LANTERN_NODE, buildHangingLanternGrid(), pivotLanternObj, lodLevel, {
    alignX: 'center',
    alignY: 'top',
    alignZ: 'center',
  });

  handle.object3D.children = [
    ...(handle.object3D.children ?? []),
    pailNode,
    lanternNode,
  ];
  const prevGetByName = handle.object3D.getObjectByName?.bind(handle.object3D);
  handle.object3D.getObjectByName = (targetName) => {
    const found = handle.object3D.children.find((c) => c?.name === targetName);
    if (found) return found;
    return prevGetByName ? prevGetByName(targetName) : null;
  };

  return handle;
}

export default Object.freeze({
  entryId,
  spec,
  furnishingMeta,
  kineticParts,
  atomicSpec,
  build,
});
