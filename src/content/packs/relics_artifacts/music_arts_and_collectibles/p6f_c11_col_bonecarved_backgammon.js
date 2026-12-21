/**
 * @file src/content/packs/relics_artifacts/music_arts_and_collectibles/p6f_c11_col_bonecarved_backgammon.js
 * Session 5 Overnight Wave P6F03 Standalone Hard-Voxel Prop Module:
 * `c11_col_bonecarved_backgammon` - Bone-Carved Brass-Inlaid Folding Backgammon Case (骨雕嵌铜折叠双陆棋盒).
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c11_col_bonecarved_backgammon';

const VS = 0.010;
const NX = 62;
const NY = 26;
const NZ = 46;

// Immediate-evaluated surface paint palettes
const BONE_IVORY = paint('plaster', 0xf0e7d0);
const BONE_AGED = paint('plaster', 0xd6c7a6);
const EBONY_CASE = paint('timber', 0x2d231e);
const MAHOGANY_FELT = paint('silk', 0x76262a);
const WALNUT_POINT = paint('timber', 0x5c3a24);
const AMBER_CHECKER = paint('glaze', 0xb86a28);
const BRASS_INLAY = paint('metal', 0xddb34c);
const BRASS_DARK = paint('metal', 0x997328);
const COPPER_CLASP = paint('metal', 0xbc6b3c);
const LEATHER_CUP = paint('timber', 0x4f301e);

const MAT_STONE = 'stone';
const MAT_TIMBER = 'timber';
const MAT_METAL = 'forged_metal';

const pSet = (g, x, y, z, fn, mat = MAT_STONE) => {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= g.dimX || iy < 0 || iy >= g.dimY || iz < 0 || iz >= g.dimZ) return;
  const col = typeof fn === 'function' ? fn(ix, iy, iz) : fn;
  if (!col) return;
  g.set(ix, iy, iz, col, mat);
};

const pBox = (g, x0, y0, z0, x1, y1, z1, fn, mat = MAT_STONE) => {
  const ax = Math.max(0, Math.min(x0, x1));
  const bx = Math.min(g.dimX - 1, Math.max(x0, x1));
  const ay = Math.max(0, Math.min(y0, y1));
  const by = Math.min(g.dimY - 1, Math.max(y0, y1));
  const az = Math.max(0, Math.min(z0, z1));
  const bz = Math.min(g.dimZ - 1, Math.max(z0, z1));
  for (let y = ay; y <= by; y += 1) {
    for (let z = az; z <= bz; z += 1) {
      for (let x = ax; x <= bx; x += 1) {
        const col = typeof fn === 'function' ? fn(x, y, z) : fn;
        if (col) g.set(x, y, z, col, mat);
      }
    }
  }
};

const stampDisc = (g, cx, y, cz, r, fn, mat = MAT_STONE) => {
  const rr = Math.ceil(r);
  for (let dz = -rr; dz <= rr; dz += 1) {
    for (let dx = -rr; dx <= rr; dx += 1) {
      if (Math.hypot(dx, dz) <= r) {
        pSet(g, cx + dx, y, cz + dz, fn, mat);
      }
    }
  }
};

function stampCheckerStack(g, cx, cz, count, isBone) {
  const mainFn = isBone ? BONE_IVORY : AMBER_CHECKER;
  const rimFn = isBone ? BONE_AGED : EBONY_CASE;
  const mat = isBone ? MAT_STONE : MAT_TIMBER;
  for (let i = 0; i < count; i += 1) {
    const y = 4 + i * 2;
    stampDisc(g, cx, y, cz, 1.85, rimFn, mat);
    stampDisc(g, cx, y + 1, cz, 1.85, mainFn, mat);
    pSet(g, cx, y + 1, cz, BRASS_INLAY, MAT_METAL);
  }
}

function stampBackgammonPoint(g, cx, baseZ, dirZ, isBone) {
  const fn = isBone ? BONE_IVORY : WALNUT_POINT;
  const mat = isBone ? MAT_STONE : MAT_TIMBER;
  const length = 14;
  for (let d = 0; d < length; d += 1) {
    const halfW = Math.max(0, Math.round((1 - d / length) * 1.6));
    const z = baseZ + dirZ * d;
    pBox(g, cx - halfW, 3, z, cx + halfW, 3, z, fn, mat);
  }
  // Brass inlaid triangle apex pip
  pSet(g, cx, 3, baseZ + dirZ * length, BRASS_INLAY, MAT_METAL);
}

export const ASSET_META = Object.freeze({
  id: entryId,
  name: '骨雕嵌铜折叠双陆棋盒',
  nameEn: 'Bone-Carved Brass-Inlaid Folding Backgammon Case',
  category: 'prop',
  domain: 'relics_artifacts',
  packId: 'pack_c11_music_arts_and_collectibles',
  scale: VS,
  voxelSizeMeters: VS,
  groundOffsetY: 0,
});

export const spec = Object.freeze({
  id: entryId,
  name: ASSET_META.name,
  nameEn: ASSET_META.nameEn,
  lore: '商队贵客与沙海旅馆雅间珍藏的展开式骨雕双陆棋盒。盒身以象牙白兽骨精雕回纹外框并镶嵌黄铜折页与扣锁，内衬深绯红毡底，二十四枚骨白与胡桃木尖角嵌铜点交错排布，中梁安放倍骰与双骰，盒角立有铜箍皮制摇骰筒。',
  category: 'prop',
  domain: 'relics_artifacts',
  packId: ASSET_META.packId,
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  signals: Object.freeze(['collectible']),
  tags: Object.freeze([
    'backgammon',
    'bonecarved',
    'brass_inlay',
    'board_game',
    'collectible',
    'phase6_hard_voxel',
  ]),
});

export const kineticParts = Object.freeze([]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({"id":"interact_backgammon_case","kind":"control","socket":"c11_col_bonecarved_backgammon_sock_pedestal","at":[0,0.08,0]}),
  ]),
});

function buildBackgammonGrid() {
  const g = new VoxelCraftGrid(NX, NY, NZ, { voxelSizeMeters: VS });

  // 1. Brass stud feet grounded cleanly at y = 0..1
  for (const [fx, fz] of [[4, 4], [28, 4], [33, 4], [57, 4], [4, 41], [28, 41], [33, 41], [57, 41]]) {
    pBox(g, fx - 1, 0, fz - 1, fx + 1, 1, fz + 1, BRASS_DARK, MAT_METAL);
  }

  // 2. Ebony bottom shell & carved bone outer walls (y = 1..9)
  pBox(g, 2, 1, 2, 59, 2, 43, EBONY_CASE, MAT_TIMBER);
  // Crimson velvet/mahogany playing floor (y = 3)
  pBox(g, 4, 3, 4, 57, 3, 41, MAHOGANY_FELT, MAT_STONE);

  // Carved bone perimeter walls (y = 2..8)
  pBox(g, 2, 2, 2, 59, 8, 4, BONE_IVORY, MAT_STONE);
  pBox(g, 2, 2, 41, 59, 8, 43, BONE_IVORY, MAT_STONE);
  pBox(g, 2, 2, 2, 4, 8, 43, BONE_IVORY, MAT_STONE);
  pBox(g, 57, 2, 2, 59, 8, 43, BONE_IVORY, MAT_STONE);

  // Carved relief banding & brass inlay along outer bone rim
  for (let x = 6; x <= 55; x += 4) {
    pBox(g, x, 5, 2, x + 1, 6, 2, BONE_AGED, MAT_STONE);
    pBox(g, x, 5, 43, x + 1, 6, 43, BONE_AGED, MAT_STONE);
  }
  pBox(g, 3, 8, 3, 58, 8, 3, BRASS_INLAY, MAT_METAL);
  pBox(g, 3, 8, 42, 58, 8, 42, BRASS_INLAY, MAT_METAL);

  // Ornate brass corner brackets & front twin clasps
  for (const [cx, cz] of [[2, 2], [56, 2], [2, 40], [56, 40]]) {
    pBox(g, cx, 2, cz, cx + 3, 8, cz + 3, BRASS_INLAY, MAT_METAL);
  }
  pBox(g, 14, 4, 43, 18, 7, 44, COPPER_CLASP, MAT_METAL);
  pBox(g, 43, 4, 43, 47, 7, 44, COPPER_CLASP, MAT_METAL);

  // 3. Central folding divider bar (x = 29..32, y = 2..8) with dual brass hinges
  pBox(g, 29, 2, 2, 32, 8, 43, EBONY_CASE, MAT_TIMBER);
  pBox(g, 30, 8, 4, 31, 8, 41, BONE_AGED, MAT_STONE);
  for (const hz of [6, 39]) {
    pBox(g, 28, 7, hz - 2, 33, 9, hz + 2, BRASS_INLAY, MAT_METAL);
    pBox(g, 30, 9, hz - 2, 31, 9, hz + 2, COPPER_CLASP, MAT_METAL);
  }

  // 4. 24 Alternating Backgammon Triangular Points (6 per quadrant)
  const leftCols = [7, 11, 15, 19, 23, 27];
  const rightCols = [34, 38, 42, 46, 50, 54];
  for (let i = 0; i < 6; i += 1) {
    stampBackgammonPoint(g, leftCols[i], 5, 1, i % 2 === 0);
    stampBackgammonPoint(g, leftCols[i], 40, -1, i % 2 === 1);
    stampBackgammonPoint(g, rightCols[i], 5, 1, i % 2 === 0);
    stampBackgammonPoint(g, rightCols[i], 40, -1, i % 2 === 1);
  }

  // 5. Stacked Bone & Amber-Ebony Checkers in active backgammon formation
  stampCheckerStack(g, 7, 7, 3, true);
  stampCheckerStack(g, 7, 11, 2, true);
  stampCheckerStack(g, 19, 38, 3, true);
  stampCheckerStack(g, 34, 38, 2, true);
  stampCheckerStack(g, 46, 7, 3, true);
  stampCheckerStack(g, 54, 38, 2, true);

  stampCheckerStack(g, 7, 38, 3, false);
  stampCheckerStack(g, 19, 7, 3, false);
  stampCheckerStack(g, 27, 38, 2, false);
  stampCheckerStack(g, 34, 7, 2, false);
  stampCheckerStack(g, 46, 38, 3, false);
  stampCheckerStack(g, 54, 7, 2, false);

  // 6. Doubling cube on center bar & two carved bone dice on right board half
  pBox(g, 29, 9, 21, 32, 12, 24, BONE_IVORY, MAT_STONE);
  pSet(g, 30, 12, 22, BRASS_INLAY, MAT_METAL);
  pSet(g, 31, 12, 23, BRASS_INLAY, MAT_METAL);

  pBox(g, 39, 4, 21, 41, 6, 23, BONE_IVORY, MAT_STONE);
  pSet(g, 40, 6, 22, EBONY_CASE, MAT_TIMBER);
  pBox(g, 44, 4, 23, 46, 6, 25, BONE_IVORY, MAT_STONE);
  pSet(g, 44, 6, 23, EBONY_CASE, MAT_TIMBER);
  pSet(g, 46, 6, 25, EBONY_CASE, MAT_TIMBER);

  // 7. Twin leather-and-brass dice shaker cups standing at back-left & front-right corners
  for (const [cx, cz] of [[11, 22], [50, 23]]) {
    for (let y = 4; y <= 17; y += 1) {
      const r = y <= 6 ? 2.6 : (y >= 15 ? 3.2 : 2.9);
      const isBand = y === 6 || y === 15;
      const fn = isBand ? BRASS_INLAY : LEATHER_CUP;
      const mat = isBand ? MAT_METAL : MAT_TIMBER;
      stampDisc(g, cx, y, cz, r, fn, mat);
    }
    stampDisc(g, cx, 17, cz, 2.0, MAHOGANY_FELT, MAT_STONE);
  }

  return g;
}


function countMeshEvidence(node) {
  let vertexCount = 0;
  let drawCalls = 0;
  const seen = new Set();
  function walk(n) {
    if (!n || typeof n !== 'object' || seen.has(n)) return;
    seen.add(n);
    if (n.stats && Number.isFinite(n.stats.vertexCount) && Number.isFinite(n.stats.drawCalls)) {
      vertexCount += n.stats.vertexCount;
      drawCalls += n.stats.drawCalls;
    } else if (Array.isArray(n.buffers)) {
      for (const b of n.buffers) {
        if (!b || typeof b !== 'object') continue;
        const vc = typeof b.vertexCount === 'number' && b.vertexCount > 0
          ? b.vertexCount
          : (b.positions?.length ? Math.floor(b.positions.length / 3)
            : (b.position?.length ? Math.floor(b.position.length / 3)
              : (b.geometry?.attributes?.position?.count || 0)));
        if (vc > 0) {
          vertexCount += vc;
          drawCalls += 1;
        }
      }
    }
    const pos = n.geometry?.attributes?.position;
    if (pos) {
      const cnt = typeof pos.count === 'number' && pos.count > 0
        ? pos.count
        : (pos.array?.length ? Math.floor(pos.array.length / (pos.itemSize || 3)) : 0);
      if (cnt > 0) {
        vertexCount += cnt;
        drawCalls += 1;
      }
    }
    if (Array.isArray(n.children)) {
      for (const c of n.children) walk(c);
    }
  }
  walk(node);
  return { vertexCount, drawCalls };
}

export function build(arg1 = {}, arg2 = {}) {
  const isCtx = arg1 && typeof arg1 === 'object';
  const id = isCtx ? entryId : (arg1 || entryId);
  const ctx = isCtx ? arg1 : (arg2 || {});
  const lod = Number(ctx?.lodLevel ?? ctx?.lod ?? 0);
  const lodStep = lod >= 1 ? 2 : 1;

  const g = buildBackgammonGrid();
  ctx?.inspectGrid?.(g, 'root');

  const meshed = g.meshWithBakedAO({
    lodStep,
    aoStrength: 0.88,
    heightGroundShade: 0.04,
    pivotOrigin: 'feet_bottom_center',
  });

  const rootBuffers = meshed.buffers.map((b) => {
    const mk = b.materialKey || b.name || MAT_STONE;
    return { ...b, name: mk, materialKey: mk };
  });

  const object3D = {
    isObject3D: true,
    type: 'Group',
    name: `${id}_p6_root`,
    assetId: id,
    position: { x: 0, y: 0, z: 0 },
    rotation: { x: 0, y: 0, z: 0 },
    buffers: rootBuffers,
    stats: meshed.stats,
    children: [],
  };

  return {
    id,
    entryId: id,
    lod,
    groundOffsetY: 0,
    bounds: meshed.bounds,
    craftTier: 'v3_mastercraft',
    stats: { voxelSizeMeters: VS * lodStep, ...countMeshEvidence(object3D) },
    ASSET_META,
    spec,
    atomicSpec,
    kineticParts,
    object3D,
    dispose() {},
  };
}

export default {
  entryId,
  ASSET_META,
  spec,
  atomicSpec,
  kineticParts,
  build,
};
