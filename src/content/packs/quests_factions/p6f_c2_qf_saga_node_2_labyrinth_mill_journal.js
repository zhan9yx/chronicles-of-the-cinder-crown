/**
 * @file src/content/packs/quests_factions/p6f_c2_qf_saga_node_2_labyrinth_mill_journal.js
 * Session 5 Overnight Wave P6F11 Standalone Hard-Voxel Quest Prop Module:
 * `c2_qf_saga_node_2_labyrinth_mill_journal` - Labyrinth Windmill Journal and Stone Gear Specimen (迷宫风车磨坊手记皮册与石齿轮标本).
 */

import { VoxelCraftGrid } from '../../../core/VoxelCraftKernel.js';
import { paint } from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c2_qf_saga_node_2_labyrinth_mill_journal';

const VS = 0.010;
const NX = 58;
const NY = 24;
const NZ = 44;

// Immediate-evaluated surface paint palettes
const OAK_PLANK = paint('timber', 0x5d3f28);
const OAK_DARK = paint('timber', 0x3f291a);
const LEATHER_COVER = paint('timber', 0x6b2824);
const LEATHER_SPINE = paint('timber', 0x4b1a18);
const PAGE_IVORY = paint('plaster', 0xefe5cc);
const PAGE_SHADOW = paint('plaster', 0xd6c7a5);
const INK_SEPIA = paint('ashlar', 0x322620);
const RIBBON_CRIMSON = paint('silk', 0xa6262c);
const STONE_GEAR = paint('ashlar', 0x868b92);
const STONE_DARK = paint('ashlar', 0x575c64);
const BRASS_CLASP = paint('metal', 0xdcb24a);
const BRONZE_HUB = paint('metal', 0xa87634);

const MAT_TIMBER = 'timber';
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

export const ASSET_META = Object.freeze({
  id: entryId,
  name: '迷宫风车磨坊手记皮册与石齿轮标本',
  nameEn: 'Labyrinth Windmill Journal and Stone Gear Specimen',
  category: 'prop',
  domain: 'quests_factions',
  packId: 'pack_c2_quests_factions',
  scale: VS,
  voxelSizeMeters: VS,
  groundOffsetY: 0,
});

export const spec = Object.freeze({
  id: entryId,
  name: ASSET_META.name,
  nameEn: ASSET_META.nameEn,
  lore: '旧磨坊机师留下的厚重赭红皮面手记与石质传动齿轮标本。摊开的纸页绘满迷宫风车啮合图谱与密注，红丝书签垂落木板边缘；右侧黄铜托架上竖立一枚八齿花岗岩石齿轮标本，中心嵌青铜轴套。',
  category: 'prop',
  domain: 'quests_factions',
  packId: ASSET_META.packId,
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  signals: Object.freeze(['quest']),
  tags: Object.freeze([
    'saga_node',
    'journal',
    'stone_gear',
    'labyrinth_mill',
    'quest_prop',
    'phase6_hard_voxel',
  ]),
});

export const kineticParts = Object.freeze([]);

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({"id":"sock_c2_qf_saga_node_2_labyrinth_mill_journal_front","role":"interact","approachLocal":{"position":{"x":0,"y":0,"z":0.95}},"contactLocal":{"position":{"x":0,"y":0,"z":0.55}},"exitLocal":{"position":{"x":0,"y":0,"z":1.05}}}),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({"id":"quest_mill_journal_read","kind":"control","socket":"sock_c2_qf_saga_node_2_labyrinth_mill_journal_front","at":[0,0.1,0]}),
  ]),
});

function buildMillJournalGrid() {
  const g = new VoxelCraftGrid(NX, NY, NZ, { voxelSizeMeters: VS });

  // 1. Grounded weathered oak millwright board (y = 0..2)
  pBox(g, 2, 0, 2, 55, 1, 41, OAK_DARK, MAT_TIMBER);
  pBox(g, 1, 1, 1, 56, 2, 42, OAK_PLANK, MAT_TIMBER);

  // 2. Left half: Thick Open Leather-Bound Millwright Journal (x = 4..34, z = 6..36, y = 3..8)
  // Leather cover boards & raised central spine
  pBox(g, 4, 3, 6, 34, 4, 36, LEATHER_COVER, MAT_TIMBER);
  pBox(g, 18, 3, 5, 20, 5, 37, LEATHER_SPINE, MAT_TIMBER);
  // Brass book corner protectors on cover
  for (const [cx, cz] of [[4, 6], [32, 6], [4, 34], [32, 34]]) {
    pBox(g, cx, 3, cz, cx + 2, 5, cz + 2, BRASS_CLASP, MAT_METAL);
  }
  // Stacked left & right parchment page blocks curving gently into spine gutter
  for (let x = 6; x <= 32; x += 1) {
    const distFromSpine = Math.abs(x - 19);
    const pageTop = distFromSpine <= 1 ? 5 : (distFromSpine <= 4 ? 6 : 7);
    pBox(g, x, 5, 8, x, pageTop - 1, 34, PAGE_SHADOW, MAT_STONE);
    pBox(g, x, pageTop, 8, x, pageTop, 34, PAGE_IVORY, MAT_STONE);
  }

  // Sepia ink text lines on left page (x = 8..16)
  for (let z = 11; z <= 31; z += 3) {
    for (let x = 8; x <= 16; x += 1) {
      if ((x + z) % 5 === 0) continue;
      pSet(g, x, 7, z, INK_SEPIA, MAT_STONE);
    }
  }
  // Labyrinth gear diagram inked on right page (x = 22..30, z = 13..29)
  for (let z = 14; z <= 28; z += 1) {
    for (let x = 22; x <= 30; x += 1) {
      const d = Math.hypot(x - 26, z - 21);
      if ((d >= 3.2 && d <= 4.2) || (d >= 0.8 && d <= 1.6)) {
        pSet(g, x, 7, z, INK_SEPIA, MAT_STONE);
      }
    }
  }
  // Crimson silk bookmark ribbon draping down spine & off front edge (z = 21..41)
  pBox(g, 19, 6, 18, 19, 6, 36, RIBBON_CRIMSON, MAT_STONE);
  pBox(g, 19, 3, 37, 20, 4, 41, RIBBON_CRIMSON, MAT_STONE);

  // 3. Right half: Carved 8-Tooth Granite Stone Gear Specimen on Brass Stand (cx = 46, cz = 20)
  // Brass specimen display cradle (y = 3..7)
  pBox(g, 40, 3, 16, 52, 4, 24, BRASS_CLASP, MAT_METAL);
  pBox(g, 42, 5, 18, 50, 7, 22, BRONZE_HUB, MAT_METAL);

  // Upright circular stone cogwheel in XY plane (cx = 46, cy = 14, z = 18..22)
  const gx = 46;
  const gy = 14;
  for (let dy = -8; dy <= 8; dy += 1) {
    for (let dx = -8; dx <= 8; dx += 1) {
      const r = Math.hypot(dx, dy);
      const ang = Math.atan2(dy, dx);
      const toothWave = Math.cos(ang * 8);
      const outerR = toothWave > 0.2 ? 8.2 : 6.4;
      if (r <= outerR && r >= 2.2) {
        const fn = r > 6.3 ? STONE_DARK : STONE_GEAR;
        pBox(g, gx + dx, gy + dy, 18, gx + dx, gy + dy, 22, fn, MAT_STONE);
      } else if (r < 2.2 && r >= 1.1) {
        // Bronze central axle bushing ring
        pBox(g, gx + dx, gy + dy, 17, gx + dx, gy + dy, 23, BRONZE_HUB, MAT_METAL);
      }
    }
  }
  // Brass locking pin through center hub
  pBox(g, gx, gy, 16, gx, gy, 24, BRASS_CLASP, MAT_METAL);

  // 4. Foreground brass divider caliper & charcoal drawing stick (z = 31..38)
  pBox(g, 38, 3, 33, 52, 4, 34, BRASS_CLASP, MAT_METAL);
  pBox(g, 38, 3, 34, 48, 4, 36, BRONZE_HUB, MAT_METAL);
  pBox(g, 39, 3, 38, 49, 4, 39, INK_SEPIA, MAT_STONE);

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

  const g = buildMillJournalGrid();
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
