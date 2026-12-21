/**
 * @file src/content/packs/relics_artifacts/music_arts_and_collectibles/p6f_c11_col_marble_dualtone_chess.js
 * Session 5 Overnight Wave P6F03 Standalone Hard-Voxel Prop Module:
 * `c11_col_marble_dualtone_chess` - Dualtone Carved Marble Chess Set (双色大理石雕花国际象棋盘与棋子).
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c11_col_marble_dualtone_chess';

const VS = 0.010;
const NX = 58;
const NY = 34;
const NZ = 58;

// Immediate-evaluated surface paint palettes
const MARBLE_CREAM = paint('ashlar', 0xe8e2d5);
const MARBLE_VEIN = paint('ashlar', 0xc9c0b1);
const MARBLE_ONYX = paint('ashlar', 0x2d323a);
const MARBLE_SLATE = paint('ashlar', 0x454c57);
const BRASS_GOLD = paint('metal', 0xddb44e);
const BRASS_AGED = paint('metal', 0x9b762a);
const COPPER_TRIM = paint('metal', 0xbd6c3e);
const VELVET_BASE = paint('silk', 0x6e242c);
const IVORY_PIECE = paint('plaster', 0xf3ecd8);
const ONYX_PIECE = paint('ashlar', 0x242830);

const MAT_STONE = 'stone';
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

function stampChessPiece(g, cx, baseY, cz, kind, isLight) {
  const body = isLight ? IVORY_PIECE : ONYX_PIECE;
  const accent = isLight ? BRASS_GOLD : COPPER_TRIM;
  // Turned pedestal base
  stampDisc(g, cx, baseY, cz, 2.1, accent, MAT_METAL);
  stampDisc(g, cx, baseY + 1, cz, 1.9, body, MAT_STONE);
  stampDisc(g, cx, baseY + 2, cz, 1.4, body, MAT_STONE);

  if (kind === 'pawn') {
    for (let y = 3; y <= 6; y += 1) {
      stampDisc(g, cx, baseY + y, cz, y === 5 ? 1.5 : 1.1, body, MAT_STONE);
    }
    stampDisc(g, cx, baseY + 7, cz, 1.4, body, MAT_STONE);
    pSet(g, cx, baseY + 8, cz, accent, MAT_METAL);
  } else if (kind === 'rook') {
    for (let y = 3; y <= 8; y += 1) {
      stampDisc(g, cx, baseY + y, cz, 1.4, body, MAT_STONE);
    }
    pBox(g, cx - 1, baseY + 9, cz - 1, cx + 1, baseY + 9, cz + 1, accent, MAT_METAL);
    for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      pSet(g, cx + dx, baseY + 10, cz + dz, body, MAT_STONE);
      pSet(g, cx + dx, baseY + 11, cz + dz, body, MAT_STONE);
    }
  } else if (kind === 'knight') {
    for (let y = 3; y <= 7; y += 1) {
      stampDisc(g, cx, baseY + y, cz, 1.3, body, MAT_STONE);
    }
    const dir = isLight ? 1 : -1;
    pBox(g, cx - 1, baseY + 7, cz - 1, cx + 1, baseY + 10, cz + 1, body, MAT_STONE);
    pBox(g, cx - 1, baseY + 9, cz + dir, cx + 1, baseY + 10, cz + dir * 2, body, MAT_STONE);
    pSet(g, cx, baseY + 11, cz, accent, MAT_METAL);
    pSet(g, cx, baseY + 12, cz - dir, accent, MAT_METAL);
  } else if (kind === 'bishop') {
    for (let y = 3; y <= 9; y += 1) {
      const r = y === 7 ? 1.6 : 1.2;
      stampDisc(g, cx, baseY + y, cz, r, body, MAT_STONE);
    }
    stampDisc(g, cx, baseY + 10, cz, 1.5, body, MAT_STONE);
    stampDisc(g, cx, baseY + 11, cz, 1.1, accent, MAT_METAL);
    pSet(g, cx, baseY + 12, cz, body, MAT_STONE);
    pSet(g, cx, baseY + 13, cz, accent, MAT_METAL);
  } else if (kind === 'queen') {
    for (let y = 3; y <= 11; y += 1) {
      const r = y === 8 ? 1.7 : 1.25;
      stampDisc(g, cx, baseY + y, cz, r, body, MAT_STONE);
    }
    stampDisc(g, cx, baseY + 12, cz, 1.8, accent, MAT_METAL);
    for (const [dx, dz] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
      pSet(g, cx + dx, baseY + 13, cz + dz, accent, MAT_METAL);
      pSet(g, cx + dx, baseY + 14, cz + dz, body, MAT_STONE);
    }
    pSet(g, cx, baseY + 14, cz, accent, MAT_METAL);
    pSet(g, cx, baseY + 15, cz, accent, MAT_METAL);
  } else if (kind === 'king') {
    for (let y = 3; y <= 13; y += 1) {
      const r = y === 9 ? 1.8 : 1.3;
      stampDisc(g, cx, baseY + y, cz, r, body, MAT_STONE);
    }
    stampDisc(g, cx, baseY + 14, cz, 1.9, accent, MAT_METAL);
    stampDisc(g, cx, baseY + 15, cz, 1.3, body, MAT_STONE);
    // Finial cross
    pBox(g, cx, baseY + 16, cz, cx, baseY + 18, cz, accent, MAT_METAL);
    pBox(g, cx - 1, baseY + 17, cz, cx + 1, baseY + 17, cz, accent, MAT_METAL);
  }
}

export const ASSET_META = Object.freeze({
  id: entryId,
  name: '双色大理石雕花国际象棋盘与棋子',
  nameEn: 'Dualtone Carved Marble Chess Set',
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
  lore: '名门书房与议事厅珍藏的双色大理石国际象棋盘。四角雕铸黄铜狮爪足稳托双层象牙白与黑曜灰雕花石座，盘面镶嵌黄铜细边与 8x8 抛光棋格，白象牙镶金与黑石嵌铜两军棋子正呈中局对弈之势。',
  category: 'prop',
  domain: 'relics_artifacts',
  packId: ASSET_META.packId,
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  signals: Object.freeze(['collectible']),
  tags: Object.freeze([
    'chess',
    'marble',
    'board_game',
    'collectible',
    'tabletop_prop',
    'phase6_hard_voxel',
  ]),
});

export const kineticParts = Object.freeze([]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({"id":"interact_chess_board","kind":"control","socket":"c11_col_marble_dualtone_chess_sock_pedestal","at":[0,0.14,0]}),
  ]),
});

function buildChessGrid() {
  const g = new VoxelCraftGrid(NX, NY, NZ, { voxelSizeMeters: VS });

  // 1. Four sculpted brass lion-paw corner feet grounded at y = 0..2
  for (const [fx, fz] of [[4, 4], [53, 4], [4, 53], [53, 53]]) {
    pBox(g, fx - 2, 0, fz - 2, fx + 2, 1, fz + 2, BRASS_AGED, MAT_METAL);
    pBox(g, fx - 1, 1, fz - 1, fx + 1, 2, fz + 1, BRASS_GOLD, MAT_METAL);
  }
  // Crimson velvet underside felt recess (y = 2)
  pBox(g, 5, 2, 5, 52, 2, 52, VELVET_BASE, MAT_STONE);

  // 2. Stepped dualtone marble plinth frame (y = 3..8) with carved side relief
  pBox(g, 2, 3, 2, 55, 4, 55, MARBLE_ONYX, MAT_STONE);
  pBox(g, 3, 5, 3, 54, 6, 54, MARBLE_CREAM, MAT_STONE);
  pBox(g, 2, 7, 2, 55, 8, 55, MARBLE_SLATE, MAT_STONE);

  // Brass inlay rim & carved decorative side relief medallions along all 4 sides
  pBox(g, 4, 8, 4, 53, 8, 53, BRASS_GOLD, MAT_METAL);
  for (let i = 8; i <= 49; i += 6) {
    pBox(g, i, 5, 2, i + 2, 6, 2, BRASS_GOLD, MAT_METAL);
    pBox(g, i, 5, 55, i + 2, 6, 55, BRASS_GOLD, MAT_METAL);
    pBox(g, 2, 5, i, 2, 6, i + 2, BRASS_GOLD, MAT_METAL);
    pBox(g, 55, 5, i, 55, 6, i + 2, BRASS_GOLD, MAT_METAL);
  }
  // Corner carved brass floral rosettes on board corners
  for (const [cx, cz] of [[3, 3], [54, 3], [3, 54], [54, 54]]) {
    pBox(g, cx - 1, 8, cz - 1, cx + 1, 9, cz + 1, COPPER_TRIM, MAT_METAL);
    pSet(g, cx, 9, cz, BRASS_GOLD, MAT_METAL);
  }

  // 3. True 8x8 Dualtone Marble Checkerboard (each square 6x6 voxels, x: 5..52, z: 5..52, y = 8)
  for (let row = 0; row < 8; row += 1) {
    for (let col = 0; col < 8; col += 1) {
      const isLightSq = (row + col) % 2 === 0;
      const x0 = 5 + col * 6;
      const z0 = 5 + row * 6;
      const fn = isLightSq
        ? ((x, y, z) => ((x + z) % 7 === 0 ? MARBLE_VEIN(x, y, z) : MARBLE_CREAM(x, y, z)))
        : ((x, y, z) => ((x * 2 + z) % 9 === 0 ? MARBLE_SLATE(x, y, z) : MARBLE_ONYX(x, y, z)));
      pBox(g, x0, 8, z0, x0 + 5, 8, z0 + 5, fn, MAT_STONE);
    }
  }

  // 4. Sculpted Chess Pieces in mid-game tactical formation (board square center = 5 + col*6 + 2.5)
  const sqX = (col) => 8 + col * 6;
  const sqZ = (row) => 8 + row * 6;
  const layout = [
    // Light army (rows 0..3)
    [0, 0, 'rook', true],
    [3, 0, 'queen', true],
    [6, 0, 'king', true],
    [5, 0, 'rook', true],
    [2, 2, 'knight', true],
    [5, 2, 'knight', true],
    [1, 3, 'bishop', true],
    [4, 3, 'pawn', true],
    [3, 2, 'pawn', true],
    [0, 1, 'pawn', true],
    [6, 1, 'pawn', true],
    // Dark army (rows 4..7)
    [0, 7, 'rook', false],
    [4, 7, 'king', false],
    [3, 6, 'queen', false],
    [7, 7, 'rook', false],
    [2, 5, 'knight', false],
    [5, 5, 'bishop', false],
    [4, 4, 'pawn', false],
    [2, 4, 'pawn', false],
    [6, 6, 'pawn', false],
    [1, 6, 'pawn', false],
  ];
  for (const [col, row, kind, isLight] of layout) {
    stampChessPiece(g, sqX(col), 9, sqZ(row), kind, isLight);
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

  const g = buildChessGrid();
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
