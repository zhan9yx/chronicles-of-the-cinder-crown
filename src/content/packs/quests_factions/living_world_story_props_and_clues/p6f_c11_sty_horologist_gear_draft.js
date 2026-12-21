/**
 * @file src/content/packs/quests_factions/living_world_story_props_and_clues/p6f_c11_sty_horologist_gear_draft.js
 * Session 5 Phase 6 Standalone Hard-Voxel Story Clue Prop Module:
 * `c11_sty_horologist_gear_draft` - Horologist Brass-Gear Drafting Board & Caliper (钟表匠黄铜齿轮手稿图板与卡尺).
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c11_sty_horologist_gear_draft';

const VS = 0.010;
const NX = 54;
const NY = 40;
const NZ = 44;
const MID_X = NX / 2;
const MID_Z = NZ / 2;

const wx = (gx) => +((gx - MID_X) * VS).toFixed(4);
const wy = (gy) => +(gy * VS).toFixed(4);
const wz = (gz) => +((gz - MID_Z) * VS).toFixed(4);

// Immediate-evaluated surface paints
const MAHOGANY_DARK = paint('timber', 0x45221b);
const MAHOGANY_MID = paint('timber', 0x6b3629);
const OAK_RULER = paint('timber', 0xb38a56);
const PARCHMENT_BASE = paint('plaster', 0xf0e4c8);
const PARCHMENT_AGED = paint('plaster', 0xdccaa4);
const INK_SEPIA = paint('ashlar', 0x3b2a20);
const INK_CRIMSON = paint('glaze', 0x992c2c);
const BRASS_BRIGHT = paint('metal', 0xdeb44e);
const BRASS_AGED = paint('metal', 0x967228);
const COPPER_GEAR = paint('metal', 0xc26e3d);
const STEEL_CALIPER = paint('metal', 0x7b8490);
const LENS_AMBER = paint('glaze', 0xc49a4a);

const MAT_WOOD = 'wood';
const MAT_STONE = 'stone';
const MAT_METAL = 'forged_metal';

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

const stampDiscXY = (g, cx, cy, z, r, fn, mat = MAT_METAL) => {
  const rr = Math.ceil(r);
  for (let dy = -rr; dy <= rr; dy += 1) {
    for (let dx = -rr; dx <= rr; dx += 1) {
      if (Math.hypot(dx, dy) <= r) {
        pSet(g, cx + dx, cy + dy, z, fn, mat);
      }
    }
  }
};

export const ASSET_META = Object.freeze({
  id: entryId,
  name: '钟表匠黄铜齿轮手稿图板与卡尺',
  nameEn: 'Horologist Brass-Gear Drafting Board and Caliper',
  category: 'prop',
  domain: 'quests_factions',
  packId: 'pack_c11_living_world_story_props_and_clues',
  scale: VS,
  voxelSizeMeters: VS,
  groundOffsetY: 0,
});

export const spec = Object.freeze({
  id: entryId,
  name: '钟表匠黄铜齿轮手稿图板与卡尺',
  nameEn: 'Horologist Brass-Gear Drafting Board and Caliper',
  lore: '钟表匠工坊遗留的斜置红木制图板，四枚黄铜图钉固定着绘有啮合齿系与红墨批注的羊皮纸手稿，前托槽陈放精钢游标卡尺与黄铜放大目镜，右上铜轴挂有实样齿轮。',
  category: 'prop',
  domain: 'quests_factions',
  packId: 'pack_c11_living_world_story_props_and_clues',
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  signals: Object.freeze(['clue', 'story', 'clockwork']),
  tags: Object.freeze([
    'prop',
    'story_clue',
    'horologist',
    'drafting_board',
    'caliper',
    'gear',
    'phase6_hard_voxel',
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: 'draft_reference_gear',
    mode: 'rotate',
    axis: Object.freeze([0, 0, 1]),
    speed: 0.9,
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({"id":"sock_c11_sty_horologist_gear_draft_front","role":"interact","approachLocal":{"position":{"x":0,"y":0,"z":0.95}},"contactLocal":{"position":{"x":0,"y":0,"z":0.55}},"exitLocal":{"position":{"x":0,"y":0,"z":1.05}}}),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({"id":"inspect_gear_manuscript","kind":"clue","socket":"sock_c11_sty_horologist_gear_draft_front","at":[-0.03,0.2,0.04]}),
    Object.freeze({"id":"control_reference_gear","kind":"control","socket":"sock_c11_sty_horologist_gear_draft_front","node":"draft_reference_gear","at":[0.14,0.26,-0.02]}),
  ]),
});

function buildDraftingBoardGrid() {
  const g = new VoxelCraftGrid(NX, NY, NZ, { voxelSizeMeters: VS });

  // 1. Grounded Mahogany Base Frame & Front Tool Tray (y = 0..4)
  pBox(g, 3, 0, 6, 50, 2, 39, MAHOGANY_DARK, MAT_WOOD);
  pBox(g, 5, 3, 8, 48, 3, 37, MAHOGANY_MID, MAT_WOOD);
  // Brass corner feet pads
  for (const [fx, fz] of [[3, 6], [49, 6], [3, 38], [49, 38]]) {
    pBox(g, fx, 0, fz, fx + 1, 2, fz + 1, BRASS_AGED, MAT_METAL);
  }

  // 2. Rear Brass & Mahogany Easel Prop Struts (y = 3..29, z = 8..16)
  for (const sx of [10, 43]) {
    pBox(g, sx - 1, 3, 8, sx + 1, 28, 10, MAHOGANY_DARK, MAT_WOOD);
    // Diagonal brass ratchet strut
    for (let s = 0; s <= 18; s += 1) {
      const y = 4 + s;
      const z = 10 + Math.round(s * 0.45);
      pBox(g, sx, y, z, sx, y + 1, z + 1, BRASS_AGED, MAT_METAL);
    }
  }
  pBox(g, 10, 16, 9, 43, 18, 10, MAHOGANY_MID, MAT_WOOD);

  // 3. Slanted Mahogany Drafting Board (rising from z = 30 at y = 4 back to z = 12 at y = 36)
  for (let dy = 0; dy <= 32; dy += 1) {
    const y = 4 + dy;
    const zFace = Math.round(30 - dy * 0.56);
    pBox(g, 4, y, zFace - 2, 49, y, zFace, (x, yy, z) => {
      const border = x <= 6 || x >= 47 || dy <= 2 || dy >= 30;
      return border ? MAHOGANY_DARK(x, yy, z) : MAHOGANY_MID(x, yy, z);
    }, MAT_WOOD);

    // Pinned parchment manuscript sheet on board face (x = 8..45, dy = 4..28)
    if (dy >= 4 && dy <= 28) {
      for (let x = 8; x <= 45; x += 1) {
        const zSheet = zFace + 1;
        // Draw two meshed circular gear diagrams + crimson annotation lines in ink
        const d1 = Math.hypot(x - 19, dy - 16);
        const d2 = Math.hypot(x - 31, dy - 13);
        let colFn = (x + dy) % 7 === 0 ? PARCHMENT_AGED : PARCHMENT_BASE;
        if (Math.abs(d1 - 6.5) < 0.7 || Math.abs(d1 - 2.5) < 0.7 || Math.abs(d2 - 4.5) < 0.7) {
          colFn = INK_SEPIA;
        } else if ((dy === 24 && x >= 11 && x <= 32) || (dy === 21 && x >= 11 && x <= 26)) {
          colFn = INK_CRIMSON;
        } else if (x === 19 && Math.abs(dy - 16) <= 6) {
          colFn = INK_SEPIA;
        } else if (dy === 16 && Math.abs(x - 19) <= 6) {
          colFn = INK_SEPIA;
        }
        pSet(g, x, y, zSheet, colFn, MAT_STONE);
      }
    }
  }

  // Four brass corner tacks pinning the parchment
  for (const [tx, dy] of [[9, 5], [44, 5], [9, 27], [44, 27]]) {
    const ty = 4 + dy;
    const tz = Math.round(30 - dy * 0.56) + 2;
    pBox(g, tx, ty, tz, tx + 1, ty + 1, tz, BRASS_BRIGHT, MAT_METAL);
  }

  // Mounting brass spindle peg for kinetic `draft_reference_gear` at (x = 41, y = 26, z = 19..21)
  pBox(g, 40, 25, 18, 42, 27, 21, BRASS_AGED, MAT_METAL);

  // 4. Front Tool Ledge with Steel Vernier Caliper, Oak T-Square & Brass Loupe (y = 3..8, z = 31..39)
  pBox(g, 4, 3, 30, 49, 5, 32, MAHOGANY_DARK, MAT_WOOD);
  // Steel & brass vernier caliper resting across front deck (x = 8..32, z = 34..37)
  pBox(g, 8, 3, 35, 32, 4, 36, STEEL_CALIPER, MAT_METAL);
  pBox(g, 8, 3, 32, 10, 4, 38, STEEL_CALIPER, MAT_METAL);
  pBox(g, 19, 3, 33, 22, 5, 38, BRASS_BRIGHT, MAT_METAL);
  pBox(g, 20, 5, 35, 21, 6, 36, COPPER_GEAR, MAT_METAL);

  // Brass jeweler's magnifying loupe at right front corner (x = 40..45, z = 33..37)
  pBox(g, 40, 3, 33, 45, 6, 37, BRASS_BRIGHT, MAT_METAL);
  pBox(g, 41, 4, 34, 44, 7, 36, LENS_AMBER, MAT_STONE);

  // Graduated oak drafting ruler along lower lip
  pBox(g, 10, 5, 31, 36, 6, 32, (x, y, z) => ((x % 3 === 0) ? INK_SEPIA(x, y, z) : OAK_RULER(x, y, z)), MAT_WOOD);

  return g;
}

function buildReferenceGearChild(lodStep) {
  // Rotating 12-tooth brass/copper reference gear (13 x 13 x 3) mounted on board peg
  const g = new VoxelCraftGrid(13, 13, 3, { voxelSizeMeters: VS });
  const c = 6;
  stampDiscXY(g, c, c, 1, 4.6, BRASS_BRIGHT, MAT_METAL);
  stampDiscXY(g, c, c, 2, 4.2, COPPER_GEAR, MAT_METAL);
  // Cut hollow spokes feel via dark iron recesses & bright center hub
  stampDiscXY(g, c, c, 2, 1.8, BRASS_AGED, MAT_METAL);
  pSet(g, c, c, 2, BRASS_BRIGHT, MAT_METAL);
  for (let i = 0; i < 12; i += 1) {
    const ang = (i / 12) * Math.PI * 2;
    const tx = Math.round(c + Math.cos(ang) * 5.4);
    const ty = Math.round(c + Math.sin(ang) * 5.4);
    pBox(g, tx, ty, 1, tx, ty, 2, BRASS_BRIGHT, MAT_METAL);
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
    name: 'draft_reference_gear',
    position: { x: wx(41), y: wy(20), z: wz(21) },
    pivot: [0, 0, 0],
    rotation: { x: 0, y: 0, z: 0 },
    buffers,
    stats: meshed.stats,
    children: [],
  };
}

export function build(idOrCtx = {}, maybeCtx = {}) {
  const isObj = idOrCtx && typeof idOrCtx === 'object';
  const id = isObj ? entryId : (idOrCtx || entryId);
  const ctx = isObj ? idOrCtx : (maybeCtx || {});
  const lodLevel = Number(ctx?.lodLevel ?? ctx?.lod ?? 0);
  const lodStep = lodLevel >= 1 ? 2 : 1;

  const g = buildDraftingBoardGrid();
  ctx?.inspectGrid?.(g, 'root');

  const meshed = g.meshWithBakedAO({
    lodStep,
    aoStrength: 0.90,
    heightGroundShade: 0.05,
    pivotOrigin: 'feet_bottom_center',
  });

  const rootBuffers = meshed.buffers.map((b) => {
    const mk = b.materialKey || b.name || MAT_WOOD;
    return { ...b, name: mk, materialKey: mk };
  });

  const children = [buildReferenceGearChild(lodStep)];

  const object3D = {
    craftTier: 'v3_mastercraft',
    userData: { craftTier: 'v3_mastercraft' },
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
    lod: lodLevel,
    lodLevel,
    groundOffsetY: 0,
    bounds: meshed.bounds,
    craftTier: 'v3_mastercraft',
    stats: (() => {
      let vc = 0;
      let dc = 0;
      const walk = (n) => {
        if (!n) return;
        if (n.stats && Number.isFinite(n.stats.vertexCount) && Number.isFinite(n.stats.drawCalls)) {
          vc += n.stats.vertexCount;
          dc += n.stats.drawCalls;
        } else {
          for (const buf of n.buffers || []) {
            const p = buf?.positions || buf?.geometry?.attributes?.position?.array;
            vc += p ? Math.floor(p.length / 3) : 0;
            dc += 1;
          }
        }
        for (const c of n.children || []) walk(c);
      };
      walk(object3D);
      return { voxelSizeMeters: VS * lodStep, vertexCount: vc, drawCalls: dc };
    })(),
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
