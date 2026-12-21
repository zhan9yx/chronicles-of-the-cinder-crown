/**
 * @file src/content/packs/relics_artifacts/music_arts_and_collectibles/p6f_c11_col_tavern_wood_siege_game.js
 * Session 5 Overnight Wave P6F03 Standalone Hard-Voxel Prop Module:
 * `c11_col_tavern_wood_siege_game` - Tavern Walnut Siege Board and Carved Keep Pieces (酒馆胡桃木攻城棋盘与木雕堡垒棋子).
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c11_col_tavern_wood_siege_game';

const VS = 0.010;
const NX = 60;
const NY = 36;
const NZ = 56;

// Immediate-evaluated surface paint palettes
const WALNUT_FRAME = paint('timber', 0x4a2f1d);
const WALNUT_GRID = paint('timber', 0x623f27);
const OAK_LIGHT = paint('timber', 0xa67c4e);
const OAK_CARVED = paint('timber', 0xc89e68);
const CHARRED_ASH = paint('timber', 0x2c221d);
const CRIMSON_STAIN = paint('timber', 0x842924);
const WROUGHT_IRON = paint('metal', 0x353a42);
const BRASS_RIVET = paint('metal', 0xd6ab48);
const IVORY_DICE = paint('plaster', 0xeee5ce);
const PARCHMENT_BANNER = paint('plaster', 0xdccaa4);

const MAT_TIMBER = 'timber';
const MAT_METAL = 'forged_metal';
const MAT_STONE = 'stone';

const pSet = (g, x, y, z, fn, mat = MAT_TIMBER) => {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= g.dimX || iy < 0 || iy >= g.dimY || iz < 0 || iz >= g.dimZ) return;
  const col = typeof fn === 'function' ? fn(ix, iy, iz) : fn;
  if (!col) return;
  g.set(ix, iy, iz, col, mat);
};

const pBox = (g, x0, y0, z0, x1, y1, z1, fn, mat = MAT_TIMBER) => {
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

const stampDisc = (g, cx, y, cz, r, fn, mat = MAT_TIMBER) => {
  const rr = Math.ceil(r);
  for (let dz = -rr; dz <= rr; dz += 1) {
    for (let dx = -rr; dx <= rr; dx += 1) {
      if (Math.hypot(dx, dz) <= r) {
        pSet(g, cx + dx, y, cz + dz, fn, mat);
      }
    }
  }
};

function stampDefender(g, cx, baseY, cz) {
  stampDisc(g, cx, baseY, cz, 1.9, WALNUT_FRAME, MAT_TIMBER);
  stampDisc(g, cx, baseY + 1, cz, 1.6, OAK_CARVED, MAT_TIMBER);
  for (let y = 2; y <= 6; y += 1) {
    stampDisc(g, cx, baseY + y, cz, 1.2, OAK_CARVED, MAT_TIMBER);
  }
  // Tiny carved wooden shield & helm crest
  pBox(g, cx - 1, baseY + 3, cz + 1, cx + 1, baseY + 5, cz + 2, BRASS_RIVET, MAT_METAL);
  stampDisc(g, cx, baseY + 7, cz, 1.4, OAK_LIGHT, MAT_TIMBER);
  pSet(g, cx, baseY + 8, cz, BRASS_RIVET, MAT_METAL);
}

function stampAttacker(g, cx, baseY, cz) {
  stampDisc(g, cx, baseY, cz, 1.9, WROUGHT_IRON, MAT_METAL);
  stampDisc(g, cx, baseY + 1, cz, 1.6, CHARRED_ASH, MAT_TIMBER);
  for (let y = 2; y <= 6; y += 1) {
    stampDisc(g, cx, baseY + y, cz, 1.25, CHARRED_ASH, MAT_TIMBER);
  }
  pBox(g, cx - 1, baseY + 7, cz, cx + 1, baseY + 8, cz, CRIMSON_STAIN, MAT_TIMBER);
  pSet(g, cx, baseY + 9, cz, WROUGHT_IRON, MAT_METAL);
}

function stampSiegeTower(g, cx, baseY, cz) {
  // Wheeled dark-wood siege tower piece
  pBox(g, cx - 2, baseY, cz - 2, cx + 2, baseY + 1, cz + 2, WROUGHT_IRON, MAT_METAL);
  pBox(g, cx - 2, baseY + 1, cz - 2, cx + 2, baseY + 8, cz + 2, CHARRED_ASH, MAT_TIMBER);
  pBox(g, cx - 1, baseY + 9, cz - 1, cx + 1, baseY + 11, cz + 1, WALNUT_FRAME, MAT_TIMBER);
  // Sloped front siege ramp & iron banding
  pBox(g, cx - 2, baseY + 4, cz - 2, cx + 2, baseY + 4, cz + 2, WROUGHT_IRON, MAT_METAL);
  pBox(g, cx - 1, baseY + 6, cz + 2, cx + 1, baseY + 8, cz + 3, OAK_LIGHT, MAT_TIMBER);
}

function stampCentralKeep(g, cx, baseY, cz) {
  // Stepped carved oak citadel keep (7x19x7)
  pBox(g, cx - 3, baseY, cz - 3, cx + 3, baseY + 1, cz + 3, WALNUT_FRAME, MAT_TIMBER);
  pBox(g, cx - 3, baseY + 2, cz - 3, cx + 3, baseY + 10, cz + 3, OAK_CARVED, MAT_TIMBER);
  // Arched wooden gatehouse recess facing +Z
  pBox(g, cx - 1, baseY + 2, cz + 3, cx + 1, baseY + 6, cz + 3, CHARRED_ASH, MAT_TIMBER);
  // Four corner crenellated turrets
  for (const [dx, dz] of [[-3, -3], [3, -3], [-3, 3], [3, 3]]) {
    pBox(g, cx + dx - 1, baseY + 10, cz + dz - 1, cx + dx + 1, baseY + 13, cz + dz + 1, OAK_LIGHT, MAT_TIMBER);
    pSet(g, cx + dx, baseY + 14, cz + dz, BRASS_RIVET, MAT_METAL);
  }
  // Inner keep tower & crimson-gold banner finial
  pBox(g, cx - 2, baseY + 11, cz - 2, cx + 2, baseY + 15, cz + 2, OAK_CARVED, MAT_TIMBER);
  pBox(g, cx - 1, baseY + 16, cz - 1, cx + 1, baseY + 16, cz + 1, CRIMSON_STAIN, MAT_TIMBER);
  pBox(g, cx, baseY + 17, cz, cx, baseY + 21, cz, BRASS_RIVET, MAT_METAL);
  pBox(g, cx + 1, baseY + 19, cz, cx + 3, baseY + 21, cz, CRIMSON_STAIN, MAT_TIMBER);
  pSet(g, cx + 2, baseY + 20, cz, PARCHMENT_BANNER, MAT_STONE);
}

export const ASSET_META = Object.freeze({
  id: entryId,
  name: '酒馆胡桃木攻城棋盘与木雕堡垒棋子',
  nameEn: 'Tavern Walnut Siege Board and Carved Keep Pieces',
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
  lore: '边疆酒馆炉火旁最受欢迎的胡桃木攻城战略棋。厚重木框包角钉满锻铁与黄铜铆钉，棋面拼嵌橡木与赤漆王座格，中央矗立带四隅箭楼与旗帜的木雕核心堡垒，橡木守卫环城据守，焦木攻城塔与突袭兵团正自四面包抄。',
  category: 'prop',
  domain: 'relics_artifacts',
  packId: ASSET_META.packId,
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  signals: Object.freeze(['collectible']),
  tags: Object.freeze([
    'tavern_game',
    'siege_board',
    'walnut',
    'woodcarving',
    'collectible',
    'phase6_hard_voxel',
  ]),
});

export const kineticParts = Object.freeze([]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({"id":"interact_siege_board","kind":"control","socket":"c11_col_tavern_wood_siege_game_sock_pedestal","at":[0,0.14,0]}),
  ]),
});

function buildSiegeGameGrid() {
  const g = new VoxelCraftGrid(NX, NY, NZ, { voxelSizeMeters: VS });

  // 1. Grounded walnut tavern board base & side token gutter (y = 0..7)
  pBox(g, 2, 0, 2, 57, 1, 53, WALNUT_FRAME, MAT_TIMBER);
  pBox(g, 1, 1, 1, 58, 6, 54, WALNUT_FRAME, MAT_TIMBER);

  // Forged iron corner bracket straps & brass rivets on all 4 corners
  for (const [cx, cz] of [[1, 1], [53, 1], [1, 49], [53, 49]]) {
    pBox(g, cx, 1, cz, cx + 5, 7, cz + 5, WROUGHT_IRON, MAT_METAL);
    pSet(g, cx + 2, 7, cz + 2, BRASS_RIVET, MAT_METAL);
  }
  // Raised outer bevel lip around playing field (left area x: 3..47, z: 3..51)
  pBox(g, 2, 7, 2, 48, 8, 4, WALNUT_FRAME, MAT_TIMBER);
  pBox(g, 2, 7, 50, 48, 8, 52, WALNUT_FRAME, MAT_TIMBER);
  pBox(g, 2, 7, 2, 4, 8, 52, WALNUT_FRAME, MAT_TIMBER);
  pBox(g, 46, 7, 2, 48, 8, 52, WALNUT_FRAME, MAT_TIMBER);

  // 2. 9x9 Siege Playing Grid (each cell 4x4 + 1px dark groove -> 45x45, x: 5..45, z: 5..49)
  for (let row = 0; row < 9; row += 1) {
    for (let col = 0; col < 9; col += 1) {
      const x0 = 5 + col * 4 + Math.floor(col / 2);
      const z0 = 5 + row * 5;
      const isCorner = (row === 0 || row === 8) && (col === 0 || col === 8);
      const isCenter = row === 4 && col === 4;
      const isCross = (row === 4 && Math.abs(col - 4) <= 1) || (col === 4 && Math.abs(row - 4) <= 1);
      const fn = isCenter || isCorner
        ? CRIMSON_STAIN
        : isCross
          ? OAK_CARVED
          : ((row + col) % 2 === 0 ? OAK_LIGHT : WALNUT_GRID);
      pBox(g, x0, 7, z0, x0 + 3, 7, z0 + 3, fn, MAT_TIMBER);
      if (isCorner) {
        pSet(g, x0 + 1, 7, z0 + 1, BRASS_RIVET, MAT_METAL);
      }
    }
  }

  // 3. Central Citadel Keep + Defender Ring + Attacker Siege Ring
  const keepX = 25;
  const keepZ = 27;
  stampCentralKeep(g, keepX, 8, keepZ);

  // Defenders guarding citadel approaches
  for (const [dx, dz] of [[keepX - 8, keepZ], [keepX + 8, keepZ], [keepX, keepZ - 9], [keepX, keepZ + 9], [keepX - 6, keepZ - 6], [keepX + 6, keepZ + 6]]) {
    stampDefender(g, dx, 8, dz);
  }

  // Attacking siege towers & charred raiders on outer perimeter
  stampSiegeTower(g, 10, 8, 27);
  stampSiegeTower(g, 40, 8, 27);
  for (const [ax, az] of [[15, 10], [25, 9], [35, 10], [15, 44], [25, 45], [35, 44], [10, 18], [40, 36]]) {
    stampAttacker(g, ax, 8, az);
  }

  // 4. Right side tavern tray: carved wood dice shaker cup, two ivory dice & captured tokens (x: 49..56)
  pBox(g, 49, 6, 6, 56, 6, 48, WALNUT_GRID, MAT_TIMBER);
  // Leather-and-wood dice shaker mug at rear right (x = 53, z = 14)
  for (let y = 7; y <= 17; y += 1) {
    const r = y === 7 || y === 17 ? 3.2 : 2.9;
    const fn = y === 9 || y === 15 ? BRASS_RIVET : WALNUT_FRAME;
    const mat = y === 9 || y === 15 ? MAT_METAL : MAT_TIMBER;
    stampDisc(g, 53, y, 14, r, fn, mat);
  }
  stampDisc(g, 53, 17, 14, 1.9, CHARRED_ASH, MAT_TIMBER);

  // Two carved ivory dice resting in front tray (y = 7..9)
  pBox(g, 51, 7, 25, 53, 9, 27, IVORY_DICE, MAT_STONE);
  pSet(g, 52, 9, 26, CHARRED_ASH, MAT_TIMBER);
  pBox(g, 52, 7, 31, 54, 9, 33, IVORY_DICE, MAT_STONE);
  pSet(g, 52, 9, 31, CHARRED_ASH, MAT_TIMBER);
  pSet(g, 54, 9, 33, CHARRED_ASH, MAT_TIMBER);

  // Stack of captured wooden tokens at front-right
  for (let i = 0; i < 4; i += 1) {
    stampDisc(g, 53, 7 + i, 41, 2.0, i % 2 === 0 ? OAK_CARVED : CHARRED_ASH, MAT_TIMBER);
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

  const g = buildSiegeGameGrid();
  ctx?.inspectGrid?.(g, 'root');

  const meshed = g.meshWithBakedAO({
    lodStep,
    aoStrength: 0.88,
    heightGroundShade: 0.04,
    pivotOrigin: 'feet_bottom_center',
  });

  const rootBuffers = meshed.buffers.map((b) => {
    const mk = b.materialKey || b.name || MAT_TIMBER;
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
