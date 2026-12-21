/**
 * @file src/content/packs/quests_factions/p6f_c2_qf_quest_golden_belfry_unmailed_letter.js
 * Phase 6 Standalone Deterministic Hard-Voxel Quest Story Prop Module:
 * `c2_qf_quest_golden_belfry_unmailed_letter` - Golden Belfry Unmailed Wax-Sealed Letter Casket & Quill Stand
 * (金钟楼未寄出的鎏金封蜡信匣与羽毛笔座).
 *
 * Pure hard-voxel craft (mahogany tray, gilded walnut letter box lined with crimson velvet,
 * stacked cream-parchment envelopes with scarlet belfry wax seal, brass inkwell, and sweeping
 * goose-quill pen; zero three imports, zero fluid channels):
 *  - Beveled mahogany writing tray grounded cleanly at Y = 0.0m (`groundOffsetY = 0`).
 *  - Open gilded walnut letter casket holding ribbon-tied unmailed letters stamped in scarlet wax.
 *  - Octagonal brass inkwell stand holding an upright sculpted goose-quill pen.
 *  - Articulated swaying quill feather tip (`belfry_quill_plume`, `mode: 'oscillate'`).
 */

import { VoxelCraftGrid } from '../../../core/VoxelCraftKernel.js';
import { paint } from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c2_qf_quest_golden_belfry_unmailed_letter';

const VS = 0.008;
const NX = 55;
const NY = 44;
const NZ = 43;
const MID_X = 27.5;
const MID_Z = 21.5;

const wx = (gx) => +((gx - MID_X) * VS).toFixed(4);
const wy = (gy) => +(gy * VS).toFixed(4);
const wz = (gz) => +((gz - MID_Z) * VS).toFixed(4);

// Immediate-evaluated surface paints
const MAHOGANY_TRAY = paint('timber', 0x5c2e22);
const WALNUT_BOX = paint('timber', 0x6f4528);
const WALNUT_DARK = paint('timber', 0x452918);
const VELVET_CRIMSON = paint('silk', 0x8f2026);
const GOLD_GILDING = paint('metal', 0xe8be52);
const BRASS_AGED = paint('metal', 0xa67e2d);
const COPPER_CLASP = paint('metal', 0xc26e3c);
const PARCHMENT_CREAM = paint('plaster', 0xf0e5cb);
const PARCHMENT_AGED = paint('plaster', 0xdacaa4);
const WAX_SCARLET = paint('glaze', 0xb82424);
const INK_BLACK = paint('ashlar', 0x26282e);
const FEATHER_IVORY = paint('plaster', 0xf5f1e6);
const FEATHER_GOLD = paint('metal', 0xdcb24c);

const MAT_WOOD = 'wood';
const MAT_METAL = 'forged_metal';
const MAT_CLOTH = 'cloth';
const MAT_STONE = 'stone';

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
  name: '金钟楼未寄出的鎏金封蜡信匣与羽毛笔座',
  nameEn: 'Golden Belfry Unmailed Wax-Sealed Letter Casket and Quill Stand',
  category: 'prop',
  domain: 'quests_factions',
  packId: 'pack_c2_quests_factions',
  scale: VS,
  voxelSizeMeters: VS,
  groundOffsetY: 0,
});

export const spec = Object.freeze({
  id: entryId,
  name: '金钟楼未寄出的鎏金封蜡信匣与羽毛笔座',
  nameEn: 'Golden Belfry Unmailed Wax-Sealed Letter Casket and Quill Stand',
  lore: '金钟楼阁楼书案上遗留的红木信匣套装。鎏金胡桃木匣内衬绯红丝绒，叠放着数封以金带束紧、盖有钟楼绯红火漆印却终未寄出的羊皮密信，一旁八角黄铜墨水座中斜插着鎏金鹅毛笔。',
  category: 'prop',
  domain: 'quests_factions',
  packId: 'pack_c2_quests_factions',
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  signals: Object.freeze(['quest', 'letter']),
  tags: Object.freeze([
    'prop',
    'quest_item',
    'letter_casket',
    'wax_seal',
    'quill_stand',
    'phase6_hard_voxel',
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: 'belfry_quill_plume',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    amplitude: 0.14,
    cycleSeconds: 3.1,
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({"id":"sock_c2_qf_quest_golden_belfry_unmailed_letter_front","role":"interact","approachLocal":{"position":{"x":0,"y":0,"z":0.95}},"contactLocal":{"position":{"x":0,"y":0,"z":0.55}},"exitLocal":{"position":{"x":0,"y":0,"z":1.05}}}),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({"id":"read_unmailed_letter","kind":"clue","socket":"sock_c2_qf_quest_golden_belfry_unmailed_letter_front","at":[-0.06,0.144,0.004]}),
    Object.freeze({"id":"sway_quill_plume","kind":"control","socket":"sock_c2_qf_quest_golden_belfry_unmailed_letter_front","node":"belfry_quill_plume","at":[0.132,0.128,-0.004]}),
  ]),
});

function buildLetterCasketGrid() {
  const g = new VoxelCraftGrid(NX, NY, NZ, { voxelSizeMeters: VS });

  // 1. Beveled Mahogany Writing Tray grounded cleanly at y = 0..5
  pBox(g, 3, 0, 4, 51, 1, 38, WALNUT_DARK, MAT_WOOD);
  pBox(g, 2, 2, 3, 52, 4, 39, MAHOGANY_TRAY, MAT_WOOD);
  // Gilded brass tray lip corners (y = 5)
  pBox(g, 2, 5, 3, 52, 5, 39, (x, y, z) => {
    if (x > 4 && x < 50 && z > 5 && z < 37) return null;
    if ((x <= 6 || x >= 48) && (z <= 7 || z >= 35)) return GOLD_GILDING(x, y, z);
    return WALNUT_DARK(x, y, z);
  }, MAT_WOOD);

  // 2. Open Gilded Walnut Letter Casket (x: 6..34, z: 8..35, y: 5..15)
  pBox(g, 6, 5, 8, 34, 14, 35, (x, y, z) => {
    const onWall = x <= 7 || x >= 33 || z <= 9 || z >= 34;
    if (!onWall && y >= 7) return null;
    if (y === 14 && onWall) return GOLD_GILDING(x, y, z);
    if ((x <= 8 || x >= 32) && (z <= 10 || z >= 33)) return GOLD_GILDING(x, y, z);
    return WALNUT_BOX(x, y, z);
  }, MAT_WOOD);
  // Crimson velvet lining floor inside casket (y = 7..8)
  pBox(g, 8, 7, 10, 32, 8, 33, VELVET_CRIMSON, MAT_CLOTH);
  // Front ornate brass keyhole escutcheon
  pBox(g, 18, 9, 35, 22, 13, 36, GOLD_GILDING, MAT_METAL);
  pBox(g, 20, 10, 36, 20, 12, 36, INK_BLACK, MAT_METAL);

  // Hinged casket lid propped open at rear (z: 6..9, y: 14..32)
  pBox(g, 6, 14, 7, 34, 31, 9, (x, y, z) => {
    if (z === 9 && x >= 8 && x <= 32 && y >= 16 && y <= 29) return VELVET_CRIMSON(x, y, z);
    if (x <= 8 || x >= 32 || y <= 15 || y >= 30) return GOLD_GILDING(x, y, z);
    return WALNUT_BOX(x, y, z);
  }, MAT_WOOD);
  // Brass rear hinge barrels
  pBox(g, 10, 13, 7, 14, 15, 8, BRASS_AGED, MAT_METAL);
  pBox(g, 26, 13, 7, 30, 15, 8, BRASS_AGED, MAT_METAL);

  // 3. Stacked Unmailed Parchment Envelopes & Prominent Scarlet Belfry Wax Seal (y: 9..17)
  // Bottom two envelopes slightly offset
  pBox(g, 10, 9, 13, 30, 11, 31, PARCHMENT_AGED, MAT_CLOTH);
  pBox(g, 11, 12, 12, 31, 14, 30, (x, y, z) => {
    // Diagonal envelope flap creases on top letter
    if (y === 14 && Math.abs(Math.abs(x - 21) - (z - 12) * 0.8) <= 0.7) return PARCHMENT_AGED(x, y, z);
    return PARCHMENT_CREAM(x, y, z);
  }, MAT_CLOTH);
  // Golden silk ribbon cross-tying the bundle
  pBox(g, 20, 9, 12, 22, 15, 30, GOLD_GILDING, MAT_CLOTH);
  pBox(g, 11, 12, 20, 31, 15, 22, GOLD_GILDING, MAT_CLOTH);
  // Embossed scarlet wax seal stamp at envelope center (x = 21, z = 21, y = 15..17)
  stampDisc(g, 21, 15, 21, 3.3, WAX_SCARLET, MAT_STONE);
  stampDisc(g, 21, 16, 21, 2.7, WAX_SCARLET, MAT_STONE);
  stampDisc(g, 21, 17, 21, 1.5, GOLD_GILDING, MAT_METAL);

  // 4. Octagonal Burnished Brass Inkwell & Quill Socket on Right Side (center x = 44, z = 21, y: 5..16)
  for (let y = 5; y <= 14; y += 1) {
    const r = y <= 7 ? 6.2 : (y <= 11 ? 4.8 : (y === 12 ? 3.2 : 4.2));
    const fn = y === 12 ? COPPER_CLASP : (y % 2 === 0 ? GOLD_GILDING : BRASS_AGED);
    stampDisc(g, 44, y, 21, r, fn, MAT_METAL);
  }
  // Dark ink pool inside top rim of inkwell
  stampDisc(g, 44, 15, 21, 2.8, INK_BLACK, MAT_STONE);
  // Small wax-melting spoon resting in front of inkwell (x: 38..49, z: 32..34, y: 5..7)
  pBox(g, 38, 5, 33, 47, 6, 33, BRASS_AGED, MAT_METAL);
  stampDisc(g, 48, 6, 33, 2.2, COPPER_CLASP, MAT_METAL);
  pSet(g, 48, 6, 33, WAX_SCARLET, MAT_STONE);

  return g;
}

function buildQuillPlumeChild(lodStep) {
  // Local grid 11 x 27 x 9 sweeping ivory-and-gold goose quill rising from inkwell
  const g = new VoxelCraftGrid(11, 27, 9, { voxelSizeMeters: VS });
  for (let s = 0; s <= 25; s += 1) {
    const t = s / 25;
    const qx = Math.round(4 + t * 5);
    const qy = s;
    const qz = Math.round(4 - t * 2);
    // Gold nib & shaft spine
    pSet(g, qx, qy, qz, s < 4 ? FEATHER_GOLD : FEATHER_IVORY, s < 4 ? MAT_METAL : MAT_CLOTH);
    // Broad sculpted feather vane barbs (s = 7..25)
    if (s >= 7) {
      const vaneW = Math.round(Math.sin(((s - 7) / 18) * Math.PI) * 3.2);
      for (let dv = -vaneW; dv <= vaneW; dv += 1) {
        const fn = Math.abs(dv) === vaneW && s > 18 ? FEATHER_GOLD : FEATHER_IVORY;
        pSet(g, qx + dv, qy, qz, fn, MAT_CLOTH);
      }
    }
  }

  const meshed = g.meshWithBakedAO({
    lodStep,
    aoStrength: 0.85,
    heightGroundShade: 0.03,
    pivotOrigin: 'feet_bottom_center',
  });
  const buffers = meshed.buffers.map((b) => {
    const mk = b.materialKey || b.name || MAT_CLOTH;
    return { ...b, name: mk, materialKey: mk };
  });

  return {
    isObject3D: true,
    isBone: true,
    type: 'Group',
    name: 'belfry_quill_plume',
    position: { x: wx(44), y: wy(15), z: wz(21) },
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

  const g = buildLetterCasketGrid();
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

  const children = [buildQuillPlumeChild(lodStep)];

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
