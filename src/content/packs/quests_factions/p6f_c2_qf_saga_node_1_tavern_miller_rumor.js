/**
 * @file src/content/packs/quests_factions/p6f_c2_qf_saga_node_1_tavern_miller_rumor.js
 * Phase 6 Standalone Deterministic Hard-Voxel Quest Story Prop Module:
 * `c2_qf_saga_node_1_tavern_miller_rumor` - Tavern Miller Rumor Slate Board & Wheat-Crest Copper Tankard
 * (酒馆磨坊主传闻记事木板与麦穗铜杯).
 *
 * Pure hard-voxel craft (scarred oak serving plank, timber-framed charcoal rumor slate with pinned
 * flour-dusted note, banded copper tavern tankard with embossed golden wheat-sheaf emblem, canvas
 * flour-sample pouch, and golden wheat stalks; zero three imports, zero blue water voxels):
 *  - Stout oak tavern serving plank grounded cleanly at Y = 0.0m (`groundOffsetY = 0`).
 *  - Angled A-frame wooden rumor chalk-slate holding a pinned parchment miller's rumor slip.
 *  - Banded burnished-copper tankard with C-handle and wheat crest beside a tied canvas flour pouch.
 *  - Articulated hinged brass tankard thumb-lid (`tankard_hinged_lid`, `mode: 'oscillate'`).
 */

import { VoxelCraftGrid } from '../../../core/VoxelCraftKernel.js';
import { paint } from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c2_qf_saga_node_1_tavern_miller_rumor';

const VS = 0.010;
const NX = 57;
const NY = 46;
const NZ = 39;
const MID_X = 28.5;
const MID_Z = 19.5;

const wx = (gx) => +((gx - MID_X) * VS).toFixed(4);
const wy = (gy) => +(gy * VS).toFixed(4);
const wz = (gz) => +((gz - MID_Z) * VS).toFixed(4);

// Immediate-evaluated surface paints
const OAK_PLANK = paint('timber', 0x7b5232);
const OAK_DARK = paint('timber', 0x4d321e);
const PINE_FRAME = paint('timber', 0x9b7248);
const SLATE_BOARD = paint('ashlar', 0x35393f);
const CHALK_CREAM = paint('plaster', 0xf0ead8);
const PARCHMENT_FLOUR = paint('plaster', 0xe5d8b8);
const COPPER_MUG = paint('metal', 0xc6703d);
const COPPER_DARK = paint('metal', 0x8d4924);
const BRASS_BAND = paint('metal', 0xe2b64e);
const WHEAT_GOLD = paint('timber', 0xdcb352);
const CANVAS_SACK = paint('silk', 0xcbb996);
const CORD_RED = paint('silk', 0xa82a2c);

const MAT_WOOD = 'wood';
const MAT_STONE = 'stone';
const MAT_METAL = 'forged_metal';
const MAT_CLOTH = 'cloth';

const pSet = (g, x, y, z, fn, mat = MAT_WOOD) => {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= g.dimX || iy < 0 || iy >= g.dimY || iz < 0 || iz >= g.dimZ) return;
  const col = typeof fn === 'function' ? fn(ix, iy, iz) : fn;
  if (!col) return;
  g.set(ix, iy, iz, col, mat);
};

const pBox = (g, x0, y0, z0, x1, y1, z1, fn, mat = MAT_WOOD) => {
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

const stampDisc = (g, cx, y, cz, r, fn, mat = MAT_METAL) => {
  const rr = Math.ceil(r);
  for (let dz = -rr; dz <= rr; dz += 1) {
    for (let dx = -rr; dx <= rr; dx += 1) {
      if (Math.hypot(dx, dz) <= r) {
        pSet(g, cx + dx, y, cz + dz, fn, mat);
      }
    }
  }
};

const stampRing = (g, cx, y, cz, rOuter, rInner, fn, mat = MAT_METAL) => {
  const rr = Math.ceil(rOuter);
  for (let dz = -rr; dz <= rr; dz += 1) {
    for (let dx = -rr; dx <= rr; dx += 1) {
      const d = Math.hypot(dx, dz);
      if (d <= rOuter && d >= rInner) {
        pSet(g, cx + dx, y, cz + dz, fn, mat);
      }
    }
  }
};

const stampSphere = (g, cx, cy, cz, r, fn, mat = MAT_CLOTH) => {
  const rr = Math.ceil(r);
  for (let dy = -rr; dy <= rr; dy += 1) {
    for (let dz = -rr; dz <= rr; dz += 1) {
      for (let dx = -rr; dx <= rr; dx += 1) {
        if (Math.hypot(dx, dy, dz) <= r) {
          pSet(g, cx + dx, cy + dy, cz + dz, fn, mat);
        }
      }
    }
  }
};

export const ASSET_META = Object.freeze({
  id: entryId,
  name: '酒馆磨坊主传闻记事木板与麦穗铜杯',
  nameEn: 'Tavern Miller Rumor Slate Board and Wheat-Crest Copper Tankard',
  category: 'prop',
  domain: 'quests_factions',
  packId: 'pack_c2_quests_factions',
  scale: VS,
  voxelSizeMeters: VS,
  groundOffsetY: 0,
});

export const spec = Object.freeze({
  id: entryId,
  name: '酒馆磨坊主传闻记事木板与麦穗铜杯',
  nameEn: 'Tavern Miller Rumor Slate Board and Wheat-Crest Copper Tankard',
  lore: '酒馆长桌一角留下的传闻线索组合。斑驳橡木托盘左侧斜立一块木框黑石记事板，写满粉笔账目并钉着沾有面粉的磨坊主传闻便条；右侧摆着一只刻有金色麦穗纹的紫铜箍酒杯、翻盖铜顶与红绳扎口麦粉袋。',
  category: 'prop',
  domain: 'quests_factions',
  packId: 'pack_c2_quests_factions',
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  signals: Object.freeze(['quest', 'rumor']),
  tags: Object.freeze([
    'prop',
    'quest_item',
    'tavern',
    'rumor_board',
    'copper_tankard',
    'phase6_hard_voxel',
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: 'tankard_hinged_lid',
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    amplitude: 0.22,
    cycleSeconds: 3.0,
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({"id":"sock_c2_qf_saga_node_1_tavern_miller_rumor_front","role":"interact","approachLocal":{"position":{"x":0,"y":0,"z":0.95}},"contactLocal":{"position":{"x":0,"y":0,"z":0.55}},"exitLocal":{"position":{"x":0,"y":0,"z":1.05}}}),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({"id":"read_miller_rumor","kind":"clue","socket":"sock_c2_qf_saga_node_1_tavern_miller_rumor_front","at":[-0.085,0.25,0.045]}),
    Object.freeze({"id":"lift_tankard_lid","kind":"control","socket":"sock_c2_qf_saga_node_1_tavern_miller_rumor_front","node":"tankard_hinged_lid","at":[0.155,0.27,-0.025]}),
  ]),
});

function buildMillerRumorGrid() {
  const g = new VoxelCraftGrid(NX, NY, NZ, { voxelSizeMeters: VS });

  // 1. Stout Scarred Oak Tavern Serving Plank grounded cleanly at y = 0..4
  pBox(g, 3, 0, 5, 53, 1, 33, OAK_DARK, MAT_WOOD);
  pBox(g, 2, 2, 4, 54, 4, 34, (x, y, z) =>
    (z % 7 === 0 ? OAK_DARK(x, y, z) : OAK_PLANK(x, y, z)),
    MAT_WOOD,
  );
  // Brass side carrying cleats on plank ends
  pBox(g, 2, 3, 15, 3, 5, 23, BRASS_BAND, MAT_METAL);
  pBox(g, 53, 3, 15, 54, 5, 23, BRASS_BAND, MAT_METAL);

  // 2. Angled Timber-Framed Tavern Chalk/Memo Slate Board on Left (x: 6..34, y: 5..42)
  // Rear wooden easel prop leg
  for (let y = 5; y <= 34; y += 1) {
    const t = (y - 5) / 29;
    const pz = Math.round(9 + t * 8);
    pBox(g, 18, y, pz, 22, y, pz + 1, OAK_DARK, MAT_WOOD);
  }
  // Slightly reclined framed memo slate panel (z shifts from 25 at bottom to 17 at top)
  for (let y = 5; y <= 41; y += 1) {
    const t = (y - 5) / 36;
    const bz = Math.round(25 - t * 8);
    for (let x = 6; x <= 34; x += 1) {
      const onFrame = x <= 8 || x >= 32 || y <= 7 || y >= 39;
      if (onFrame) {
        const isCorner = (x <= 8 || x >= 32) && (y <= 8 || y >= 38);
        pBox(g, x, y, bz - 1, x, y, bz + 1, isCorner ? BRASS_BAND : PINE_FRAME, isCorner ? MAT_METAL : MAT_WOOD);
      } else {
        // Dark slate board with chalk lines on upper half
        const isChalk = (y === 35 || y === 31 || y === 27) && x >= 11 && x <= 29 && (x % 3 !== 0);
        pBox(g, x, y, bz, x, y, bz, isChalk ? CHALK_CREAM : SLATE_BOARD, MAT_STONE);
      }
    }
    // Pinned flour-dusted miller's rumor parchment note on lower-right of slate (x: 18..30, y: 11..24)
    if (y >= 11 && y <= 24) {
      for (let x = 18; x <= 30; x += 1) {
        const isLine = (y === 20 || y === 17 || y === 14) && x >= 20 && x <= 28 && (x % 2 === 0);
        pSet(g, x, y, bz + 1, isLine ? OAK_DARK : PARCHMENT_FLOUR, MAT_CLOTH);
      }
    }
  }
  // Red tack pin holding miller note at (24, 23)
  pSet(g, 24, 23, 22, CORD_RED, MAT_METAL);
  // Small chalk stick resting on front chalk ledge
  pBox(g, 10, 5, 27, 16, 6, 28, CHALK_CREAM, MAT_STONE);

  // 3. Banded Burnished-Copper & Brass Tavern Tankard on Right (center x = 44, z = 17, y: 5..26)
  for (let y = 5; y <= 26; y += 1) {
    const t = (y - 5) / 21;
    const rOuter = 6.6 - t * 1.1;
    const isBand = y === 6 || y === 13 || y === 20 || y === 26;
    if (y <= 7) {
      stampDisc(g, 44, y, 17, rOuter, isBand ? BRASS_BAND : COPPER_DARK, MAT_METAL);
    } else {
      stampRing(g, 44, y, 17, rOuter, rOuter - 1.8, isBand ? BRASS_BAND : COPPER_MUG, MAT_METAL);
    }
  }
  // Embossed golden wheat-sheaf emblem on front (+Z) belly of tankard (y: 11..21)
  pBox(g, 44, 11, 23, 44, 21, 23, WHEAT_GOLD, MAT_METAL);
  for (const wy0 of [14, 17, 20]) {
    pSet(g, 43, wy0, 23, WHEAT_GOLD, MAT_METAL);
    pSet(g, 45, wy0, 23, WHEAT_GOLD, MAT_METAL);
  }
  // Sturdy riveted copper C-handle on +X side of tankard (x: 49..53, y: 9..23)
  pBox(g, 49, 22, 16, 53, 24, 18, COPPER_DARK, MAT_METAL);
  pBox(g, 52, 10, 16, 53, 22, 18, COPPER_MUG, MAT_METAL);
  pBox(g, 49, 9, 16, 53, 11, 18, COPPER_DARK, MAT_METAL);

  // 4. Tied Canvas Flour-Sample Pouch & Golden Wheat Stalks in front of tankard (center x = 42, z = 29, y: 5..14)
  stampSphere(g, 42, 8.5, 29, 4.0, CANVAS_SACK, MAT_CLOTH);
  stampDisc(g, 42, 12, 29, 2.2, CORD_RED, MAT_CLOTH);
  stampDisc(g, 42, 13, 29, 2.6, CANVAS_SACK, MAT_CLOTH);
  // Two crisp golden wheat stalks resting diagonally on front plank
  for (let s = 0; s <= 14; s += 1) {
    const wx0 = 34 + s;
    const wz0 = Math.round(32 - s * 0.2);
    pSet(g, wx0, 5, wz0, WHEAT_GOLD, MAT_WOOD);
    if (s >= 9) {
      pSet(g, wx0, 6, wz0, WHEAT_GOLD, MAT_WOOD);
      pSet(g, wx0, 5, wz0 + 1, WHEAT_GOLD, MAT_WOOD);
    }
  }

  return g;
}

function buildTankardLidChild(lodStep) {
  // Local grid 13 x 5 x 13 domed brass-and-copper hinged tankard lid with thumb-lever
  const g = new VoxelCraftGrid(13, 5, 13, { voxelSizeMeters: VS });
  stampDisc(g, 6, 0, 6, 5.4, BRASS_BAND, MAT_METAL);
  stampDisc(g, 6, 1, 6, 4.8, COPPER_MUG, MAT_METAL);
  stampDisc(g, 6, 2, 6, 3.6, COPPER_DARK, MAT_METAL);
  stampDisc(g, 6, 3, 6, 1.8, BRASS_BAND, MAT_METAL);
  // Thumb-lever nub at rear edge
  pBox(g, 5, 0, 0, 7, 3, 2, BRASS_BAND, MAT_METAL);

  const meshed = g.meshWithBakedAO({
    lodStep,
    aoStrength: 0.85,
    heightGroundShade: 0.03,
    pivotOrigin: 'feet_bottom_center',
  });
  const buffers = meshed.buffers.map((b) => {
    const mk = b.materialKey || b.name || MAT_METAL;
    return { ...b, name: mk, materialKey: mk };
  });

  return {
    isObject3D: true,
    isBone: true,
    type: 'Group',
    name: 'tankard_hinged_lid',
    position: { x: wx(44), y: wy(26), z: wz(17) },
    pivot: [0, 0, 0],
    rotation: { x: 0, y: 0, z: 0 },
    buffers,
    stats: meshed.stats,
    children: [],
  };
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

export function build(idOrCtx = {}, maybeCtx = {}) {
  const isId = typeof idOrCtx === 'string';
  const id = isId ? idOrCtx : entryId;
  const ctx = isId ? (maybeCtx || {}) : (idOrCtx || {});
  const lod = Number(ctx?.lodLevel ?? ctx?.lod ?? 0);
  const lodStep = lod >= 1 ? 2 : 1;

  const g = buildMillerRumorGrid();
  ctx?.inspectGrid?.(g, 'root');

  const meshed = g.meshWithBakedAO({
    lodStep,
    aoStrength: 0.88,
    heightGroundShade: 0.05,
    pivotOrigin: 'feet_bottom_center',
  });

  const rootBuffers = meshed.buffers.map((b) => {
    const mk = b.materialKey || b.name || MAT_WOOD;
    return { ...b, name: mk, materialKey: mk };
  });

  const children = [buildTankardLidChild(lodStep)];

  const object3D = {
    isObject3D: true,
    type: 'Group',
    name: `${id}_p6_root`,
    assetId: id,
    position: { x: 0, y: 0, z: 0 },
    rotation: { x: 0, y: 0, z: 0 },
    buffers: rootBuffers,
    stats: meshed.stats,
    children,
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
