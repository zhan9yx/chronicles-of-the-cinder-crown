/**
 * @file src/content/packs/quests_factions/p6f_c2_qf_quest_copperanvil_stolen_blast_blueprint.js
 * Phase 6 Standalone Deterministic Hard-Voxel Quest Story Prop Module:
 * `c2_qf_quest_copperanvil_stolen_blast_blueprint` - Copperanvil Stolen Blast-Furnace Blueprint Tube & Board
 * (铜砧工坊失窃高炉蓝图卷轴筒与展开图板).
 *
 * Pure hard-voxel craft (oak drafting easel board, forged iron clamps, dark-slate parchment schematic
 * with cream & amber blast-furnace diagram lines, riveted copper scroll tube with unscrewed brass cap,
 * and brass drafting weights; zero three imports, zero blue water voxels):
 *  - Stout oak-and-iron drafting stand grounded cleanly at Y = 0.0m (`groundOffsetY = 0`).
 *  - Angled drafting board clamping an unrolled blast-furnace schematic held down by brass weights.
 *  - Riveted forged-copper blueprint canister resting behind the board with brass end rings.
 *  - Articulated brass drafting divider compass (`blueprint_brass_divider`, `mode: 'oscillate'`).
 */

import { VoxelCraftGrid } from '../../../core/VoxelCraftKernel.js';
import { paint } from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c2_qf_quest_copperanvil_stolen_blast_blueprint';

const VS = 0.010;
const NX = 63;
const NY = 38;
const NZ = 47;
const MID_X = 31.5;
const MID_Z = 23.5;

const wx = (gx) => +((gx - MID_X) * VS).toFixed(4);
const wy = (gy) => +(gy * VS).toFixed(4);
const wz = (gz) => +((gz - MID_Z) * VS).toFixed(4);

// Immediate-evaluated surface paints
const OAK_BOARD = paint('timber', 0x7b5233);
const OAK_DARK = paint('timber', 0x4d321e);
const IRON_CLAMP = paint('metal', 0x2f343c);
const COPPER_TUBE = paint('metal', 0xc6703d);
const COPPER_DARK = paint('metal', 0x8e4a25);
const BRASS_BRIGHT = paint('metal', 0xe2b74e);
const BRASS_AGED = paint('metal', 0xa47d2d);
const SLATE_PAPER = paint('ashlar', 0x39414a);
const SLATE_BORDER = paint('ashlar', 0x2b3138);
const LINE_CREAM = paint('plaster', 0xeee5cf);
const LINE_AMBER = paint('glaze', 0xdca03c);
const WAX_RED = paint('glaze', 0xad2828);

const MAT_WOOD = 'wood';
const MAT_METAL = 'forged_metal';
const MAT_STONE = 'stone';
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

export const ASSET_META = Object.freeze({
  id: entryId,
  name: '铜砧工坊失窃高炉蓝图卷轴筒与展开图板',
  nameEn: 'Copperanvil Stolen Blast-Furnace Blueprint Tube and Board',
  category: 'prop',
  domain: 'quests_factions',
  packId: 'pack_c2_quests_factions',
  scale: VS,
  voxelSizeMeters: VS,
  groundOffsetY: 0,
});

export const spec = Object.freeze({
  id: entryId,
  name: '铜砧工坊失窃高炉蓝图卷轴筒与展开图板',
  nameEn: 'Copperanvil Stolen Blast-Furnace Blueprint Tube and Board',
  lore: '自铜砧深炉工坊密库失窃的新型高炉结构图档。斜置橡木绘图板以锻铁夹角绷紧炭灰晒图纸，清晰绘有鼓风炉膛剖面与琥珀色注记，后侧横置一只铆钉紫铜图纸筒，板角搁着可转动的黄铜分规。',
  category: 'prop',
  domain: 'quests_factions',
  packId: 'pack_c2_quests_factions',
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  signals: Object.freeze(['quest', 'blueprint']),
  tags: Object.freeze([
    'prop',
    'quest_item',
    'blueprint',
    'copper_tube',
    'drafting_board',
    'phase6_hard_voxel',
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: 'blueprint_brass_divider',
    mode: 'oscillate',
    axis: Object.freeze([0, 1, 0]),
    amplitude: 0.20,
    cycleSeconds: 3.3,
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({"id":"sock_c2_qf_quest_copperanvil_stolen_blast_blueprint_front","role":"interact","approachLocal":{"position":{"x":0,"y":0,"z":0.95}},"contactLocal":{"position":{"x":0,"y":0,"z":0.55}},"exitLocal":{"position":{"x":0,"y":0,"z":1.05}}}),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({"id":"inspect_blast_blueprint","kind":"clue","socket":"sock_c2_qf_quest_copperanvil_stolen_blast_blueprint_front","at":[-0.005,0.18,0.045]}),
    Object.freeze({"id":"move_brass_divider","kind":"control","socket":"sock_c2_qf_quest_copperanvil_stolen_blast_blueprint_front","node":"blueprint_brass_divider","at":[0.165,0.2,-0.035]}),
  ]),
});

function buildBlueprintBoardGrid() {
  const g = new VoxelCraftGrid(NX, NY, NZ, { voxelSizeMeters: VS });

  // 1. Sturdy Oak & Iron Drafting Stand Base grounded cleanly at y = 0..7
  pBox(g, 5, 0, 4, 11, 5, 42, OAK_DARK, MAT_WOOD);
  pBox(g, 51, 0, 4, 57, 5, 42, OAK_DARK, MAT_WOOD);
  pBox(g, 10, 0, 8, 52, 4, 13, OAK_DARK, MAT_WOOD);
  pBox(g, 10, 0, 35, 52, 4, 40, OAK_DARK, MAT_WOOD);
  // Iron foot corner brackets
  for (const [ix0, ix1] of [[5, 8], [54, 57]]) {
    for (const [iz0, iz1] of [[4, 7], [39, 42]]) {
      pBox(g, ix0, 0, iz0, ix1, 3, iz1, IRON_CLAMP, MAT_METAL);
    }
  }
  // Rear vertical easel risers supporting tilted drafting board (z: 14..18, y: 5..21)
  pBox(g, 10, 5, 14, 14, 21, 18, OAK_DARK, MAT_WOOD);
  pBox(g, 48, 5, 14, 52, 21, 18, OAK_DARK, MAT_WOOD);

  // 2. Riveted Horizontal Copper Blueprint Scroll Tube resting on rear cradle (z: 5..13, x: 7..55, y: 5..15)
  for (let x = 7; x <= 55; x += 1) {
    const isBand = x === 11 || x === 24 || x === 38 || x === 51;
    const isCap = x <= 9 || x >= 53;
    const rad = isBand || isCap ? 4.4 : 3.9;
    for (let dy = -5; dy <= 5; dy += 1) {
      for (let dz = -5; dz <= 5; dz += 1) {
        const d = Math.hypot(dy, dz);
        if (d > rad) continue;
        if (!isCap && d < rad - 1.8) continue;
        const fn = isCap ? BRASS_BRIGHT : (isBand ? BRASS_AGED : (dy > 1 ? COPPER_TUBE : COPPER_DARK));
        pSet(g, x, 10 + dy, 9 + dz, fn, MAT_METAL);
      }
    }
  }

  // 3. Sloped Oak Drafting Board (x: 6..56, z: 15..43, tilting from y = 22 at back down to y = 9 at front)
  for (let z = 15; z <= 43; z += 1) {
    const t = (z - 15) / 28;
    const by = Math.round(21 - t * 12);
    pBox(g, 6, by - 2, z, 56, by, z, (x, y, zz) => {
      if (x <= 8 || x >= 54 || zz <= 16 || zz >= 42) return OAK_DARK(x, y, zz);
      return OAK_BOARD(x, y, zz);
    }, MAT_WOOD);

    // Unrolled dark-slate blast-furnace schematic sheet (x: 10..52, z: 17..40)
    if (z >= 17 && z <= 40) {
      for (let x = 10; x <= 52; x += 1) {
        const onFrame = x === 11 || x === 51 || z === 18 || z === 39;
        // Blast-furnace conical stack silhouette drawn in cream lines (x: 20..36, z: 21..36)
        const dx = Math.abs(x - 28);
        const halfStack = z < 26 ? 3 : (z < 33 ? 3 + Math.floor((z - 26) * 0.7) : 7);
        const onFurnaceWall = z >= 21 && z <= 36 && (dx === halfStack || (z === 36 && dx <= halfStack));
        const inCrucible = z >= 31 && z <= 35 && dx <= 4;
        // Side callout dimension lines & gear diagram on right (x: 40..48)
        const onCallout = x >= 40 && x <= 48 && (z === 22 || z === 26 || z === 30 || z === 34);
        const onFlue = z === 24 && x >= 14 && x <= 25;

        let fn = SLATE_PAPER;
        let mat = MAT_CLOTH;
        if (onFrame) fn = LINE_CREAM;
        else if (inCrucible) fn = LINE_AMBER;
        else if (onFurnaceWall || onFlue) fn = LINE_CREAM;
        else if (onCallout && x % 2 === 0) fn = LINE_AMBER;
        else if (x === 10 || x === 52 || z === 17 || z === 40) fn = SLATE_BORDER;

        pSet(g, x, by + 1, z, fn, mat);
      }
    }
  }

  // Front pencil-ledge rail along lower edge of board (z = 42..43, y = 9..11)
  pBox(g, 6, 9, 42, 56, 11, 43, OAK_DARK, MAT_WOOD);

  // Forged iron corner clamps & heavy brass cylindrical drafting weights pinning blueprint corners
  stampDisc(g, 12, 22, 19, 2.3, BRASS_BRIGHT, MAT_METAL);
  stampDisc(g, 12, 23, 19, 1.9, BRASS_AGED, MAT_METAL);
  stampDisc(g, 12, 11, 38, 2.3, BRASS_BRIGHT, MAT_METAL);
  stampDisc(g, 12, 12, 38, 1.9, BRASS_AGED, MAT_METAL);
  // Guild red wax-seal inspection stamp on lower-right blueprint corner
  stampDisc(g, 48, 11, 37, 2.2, WAX_RED, MAT_STONE);
  // Iron clamps at top corners
  pBox(g, 6, 20, 15, 9, 23, 18, IRON_CLAMP, MAT_METAL);
  pBox(g, 53, 20, 15, 56, 23, 18, IRON_CLAMP, MAT_METAL);

  return g;
}

function buildDividerChild(lodStep) {
  // Local grid 9 x 5 x 13 articulated brass drafting divider compass resting on upper-right board
  const g = new VoxelCraftGrid(9, 5, 13, { voxelSizeMeters: VS });
  // Pivot hinge knob at top (4, 2, 2)
  pBox(g, 3, 1, 1, 5, 3, 3, BRASS_BRIGHT, MAT_METAL);
  pSet(g, 4, 4, 2, COPPER_TUBE, MAT_METAL);
  // Two splayed tapered brass compass legs
  for (let s = 0; s <= 9; s += 1) {
    const t = s / 9;
    const lz = 3 + s;
    const lx1 = Math.round(4 - t * 3);
    const lx2 = Math.round(4 + t * 3);
    const fn = s >= 8 ? IRON_CLAMP : BRASS_AGED;
    pBox(g, lx1, 1, lz, lx1, 2, lz, fn, MAT_METAL);
    pBox(g, lx2, 1, lz, lx2, 2, lz, fn, MAT_METAL);
  }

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
    name: 'blueprint_brass_divider',
    position: { x: wx(46), y: wy(19), z: wz(22) },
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

  const g = buildBlueprintBoardGrid();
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

  const children = [buildDividerChild(lodStep)];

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
