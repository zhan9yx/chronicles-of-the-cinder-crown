/**
 * @file src/content/packs/biomes/rare_encounter_clue_sites/p6f_c9_clu_wind_self_playing_harp.js
 * Phase 6 Standalone Deterministic Hard-Voxel Prop Module:
 * `c9_clu_wind_self_playing_harp` - Wind Self-Playing Harp Stele Frame (迎风自鸣风弦竖琴碑架).
 *
 * Pure hard-voxel craft (limestone, weathered slate, moss accent, walnut soundbox, aged bronze,
 * golden brass strings, copper tuning pegs, and faint cyan rune inlays; zero three imports):
 *  - Stepped limestone-and-slate stele plinth grounded cleanly at Y = 0.0m (`groundOffsetY = 0`).
 *  - Twin carved rune-fluted stone stelae pillars framing an open Aeolian acoustic aperture.
 *  - Walnut-and-bronze lower resonance soundbox, 9 taut golden-brass vertical wind strings, and
 *    curved bronze wind-catcher crown arch with copper tuning pegs.
 *  - Articulated hanging bronze wind-chime striker pendulum (`wind_harp_pendulum`, `mode: 'oscillate'`).
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_clu_wind_self_playing_harp';

const VS = 0.015;
const NX = 65;
const NY = 124;
const NZ = 35;
const CX = 32;
const CZ = 17;
const MID_X = 32.5;
const MID_Z = 17.5;

const wx = (gx) => +((gx - MID_X) * VS).toFixed(4);
const wy = (gy) => +(gy * VS).toFixed(4);
const wz = (gz) => +((gz - MID_Z) * VS).toFixed(4);

// Immediate-evaluated surface paints
const LIMESTONE_PALE = paint('ashlar', 0xd8d3c4);
const LIMESTONE_SHADE = paint('ashlar', 0xb3ad9c);
const SLATE_DARK = paint('ashlar', 0x454b54);
const MOSS_LICHEN = paint('ashlar', 0x5d7a4c);
const WALNUT_BOX = paint('timber', 0x623d26);
const CEDAR_TRIM = paint('timber', 0x8a5836);
const BRONZE_AGED = paint('metal', 0x766444);
const BRONZE_VERDIGRIS = paint('metal', 0x4e7c6d);
const BRASS_STRING = paint('metal', 0xe5be58);
const COPPER_PEG = paint('metal', 0xc26e3d);
const RUNE_GLOW_HEX = 0x7ae8ff;

const MAT_STONE = 'stone';
const MAT_WOOD = 'wood';
const MAT_METAL = 'forged_metal';
const MAT_GLOW = 'emissive_glow';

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

const stampSphere = (g, cx, cy, cz, r, fn, mat = MAT_METAL) => {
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
  name: '迎风自鸣风弦竖琴碑架',
  nameEn: 'Wind Self-Playing Harp Stele Frame',
  category: 'prop',
  domain: 'biomes',
  packId: 'pack_c9_rare_encounter_clue_sites',
  scale: VS,
  voxelSizeMeters: VS,
  groundOffsetY: 0,
});

export const spec = Object.freeze({
  id: entryId,
  name: '迎风自鸣风弦竖琴碑架',
  nameEn: 'Wind Self-Playing Harp Stele Frame',
  lore: '立于山脊垭口与古道风口的奇遇指引石碑架。双柱浅灰岩碑刻满微光风纹符槽，下承胡桃木共鸣音箱，中张九根金色铜弦与紫铜调音轸，顶冠青铜导风翼拱每逢山风穿隙便自鸣清音。',
  category: 'prop',
  domain: 'biomes',
  packId: 'pack_c9_rare_encounter_clue_sites',
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  signals: Object.freeze(['clue', 'wind_chime']),
  tags: Object.freeze([
    'prop',
    'clue_site',
    'aeolian_harp',
    'stele',
    'bronze',
    'phase6_hard_voxel',
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: 'wind_harp_pendulum',
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    amplitude: 0.24,
    cycleSeconds: 2.9,
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({"id":"clue_wind_harp_resonance","kind":"clue","socket":"c9_clu_wind_self_playing_harp_sock_score","at":[-0.0075,0.9,0.1125]}),
    Object.freeze({"id":"kinetic_wind_pendulum","kind":"control","socket":"c9_clu_wind_self_playing_harp_sock_score","node":"wind_harp_pendulum","at":[-0.0075,1.32,0.0525]}),
  ]),
});

function buildWindHarpGrid() {
  const g = new VoxelCraftGrid(NX, NY, NZ, { voxelSizeMeters: VS });

  // 1. Stepped Weathered Limestone & Slate Plinth (y: 0..10)
  pBox(g, 4, 0, 4, 60, 2, 30, SLATE_DARK, MAT_STONE);
  pBox(g, 6, 3, 6, 58, 6, 28, LIMESTONE_SHADE, MAT_STONE);
  pBox(g, 8, 7, 8, 56, 10, 26, LIMESTONE_PALE, MAT_STONE);

  // Corner bronze anchor brackets & subtle lichen patches
  for (const [bx, bz] of [[6, 6], [58, 6], [6, 28], [58, 28]]) {
    pBox(g, bx - 1, 2, bz - 1, bx + 1, 6, bz + 1, BRONZE_AGED, MAT_METAL);
  }
  pBox(g, 7, 6, 7, 13, 7, 10, MOSS_LICHEN, MAT_STONE);
  pBox(g, 50, 6, 24, 56, 7, 27, MOSS_LICHEN, MAT_STONE);

  // 2. Walnut & Cedar Lower Acoustic Soundbox (y: 11..23, x: 16..48, z: 10..24)
  pBox(g, 16, 11, 10, 48, 22, 24, WALNUT_BOX, MAT_WOOD);
  pBox(g, 17, 22, 11, 47, 23, 23, CEDAR_TRIM, MAT_WOOD);
  // Bronze sound-hole rosette grilles on front (+Z) and back (-Z) faces
  for (const sz of [10, 24]) {
    for (let dy = -3; dy <= 3; dy += 1) {
      for (let dx = -4; dx <= 4; dx += 1) {
        const d = Math.hypot(dx * 0.85, dy);
        if (d <= 3.3 && d >= 1.9) {
          pSet(g, CX + dx, 16 + dy, sz, BRONZE_AGED, MAT_METAL);
        } else if (d < 1.9) {
          pSet(g, CX + dx, 16 + dy, sz, SLATE_DARK, MAT_STONE);
        }
      }
    }
  }
  // Copper string bridge rail on top of soundbox
  pBox(g, 18, 24, CZ - 1, 46, 25, CZ + 1, COPPER_PEG, MAT_METAL);

  // 3. Twin Carved Limestone Stelae Pillars (x: 9..16 and 48..55, y: 11..104)
  for (const side of [-1, 1]) {
    const x0 = side < 0 ? 9 : 48;
    const x1 = side < 0 ? 16 : 55;
    const xMid = Math.round((x0 + x1) * 0.5);
    // Main carved stone pillar shaft
    pBox(g, x0, 11, 11, x1, 104, 23, (x, y, z) => {
      if (y % 18 === 0) return LIMESTONE_SHADE(x, y, z);
      if (y < 22 && (x === x0 || x === x1) && (z === 11 || z === 23)) return MOSS_LICHEN(x, y, z);
      return LIMESTONE_PALE(x, y, z);
    }, MAT_STONE);

    // Stepped stone capital & bronze collar at y = 96..104
    pBox(g, x0 - 1, 98, 10, x1 + 1, 101, 24, SLATE_DARK, MAT_STONE);
    pBox(g, x0 - 1, 102, 10, x1 + 1, 104, 24, BRONZE_AGED, MAT_METAL);

    // Glowing vertical wind-rune inlays on front and back pillar faces
    for (let ry = 28; ry <= 88; ry += 12) {
      pBox(g, xMid, ry, 23, xMid, ry + 5, 23, RUNE_GLOW_HEX, MAT_GLOW);
      pBox(g, xMid, ry, 11, xMid, ry + 5, 11, RUNE_GLOW_HEX, MAT_GLOW);
      pBox(g, xMid - 1, ry + 2, 23, xMid + 1, ry + 2, 23, BRONZE_VERDIGRIS, MAT_METAL);
      pBox(g, xMid - 1, ry + 2, 11, xMid + 1, ry + 2, 11, BRONZE_VERDIGRIS, MAT_METAL);
    }
  }

  // 4. Curved Bronze & Walnut Harp Neck Arch & Wind-Catcher Crown (y: 94..122)
  for (let x = 10; x <= 54; x += 1) {
    const u = (x - CX) / 22;
    // Graceful S-sloped Aeolian harp neck curve (higher on left, sweeping down then flaring up at center)
    const archY = Math.round(107 - u * u * 7 + Math.sin(u * Math.PI) * 2.5);
    pBox(g, x, archY - 3, 13, x, archY + 1, 21, (xx, yy, zz) => {
      if (yy === archY + 1 || yy === archY - 3) return BRONZE_AGED(xx, yy, zz);
      return WALNUT_BOX(xx, yy, zz);
    }, MAT_METAL);
    // Verdigris bronze wind-deflector crest fin atop arch
    const crestH = Math.max(0, Math.round((1 - u * u) * 9));
    if (crestH > 0) {
      pBox(g, x, archY + 2, 16, x, archY + 2 + crestH, 18, (xx, yy, zz) =>
        (yy === archY + 2 + crestH ? BRASS_STRING(xx, yy, zz) : BRONZE_VERDIGRIS(xx, yy, zz)),
        MAT_METAL,
      );
    }
  }

  // Central sculpted bronze wind-vane finial at crown (y: 115..123)
  pBox(g, CX - 1, 114, CZ - 1, CX + 1, 121, CZ + 1, BRONZE_AGED, MAT_METAL);
  stampSphere(g, CX, 121.5, CZ, 2.1, BRASS_STRING, MAT_METAL);

  // 5. Nine Taut Golden-Brass Vertical Wind Strings & Copper Tuning Pegs (x = 20..44 step 3)
  for (let i = 0; i < 9; i += 1) {
    const sx = 20 + i * 3;
    const u = (sx - CX) / 22;
    const topY = Math.round(104 - u * u * 7 + Math.sin(u * Math.PI) * 2.5);
    // Vertical brass string (1-voxel crisp wire with copper peg top & bottom)
    pBox(g, sx, 26, CZ, sx, topY - 1, CZ, BRASS_STRING, MAT_METAL);
    pBox(g, sx, topY, CZ - 2, sx, topY + 1, CZ + 2, COPPER_PEG, MAT_METAL);
    pBox(g, sx, 25, CZ - 1, sx, 26, CZ + 1, COPPER_PEG, MAT_METAL);
  }

  // Small forward bronze bracket at crown (z = CZ + 4, y = 102) for kinetic striker pendulum
  pBox(g, CX - 1, 102, CZ + 1, CX + 1, 103, CZ + 5, BRONZE_AGED, MAT_METAL);

  return g;
}

function buildPendulumChild(lodStep) {
  // Local grid 7 x 16 x 7 hanging wind-sail striker pendulum
  const g = new VoxelCraftGrid(7, 16, 7, { voxelSizeMeters: VS });
  // Vertical brass rod
  pBox(g, 3, 4, 3, 3, 15, 3, BRONZE_AGED, MAT_METAL);
  // Diamond bronze wind-sail vane & glowing rune core at bottom (y: 0..6)
  pBox(g, 2, 1, 2, 4, 5, 4, BRONZE_VERDIGRIS, MAT_METAL);
  pBox(g, 3, 0, 3, 3, 6, 3, BRASS_STRING, MAT_METAL);
  pSet(g, 3, 3, 4, RUNE_GLOW_HEX, MAT_GLOW);
  pSet(g, 3, 3, 2, RUNE_GLOW_HEX, MAT_GLOW);

  const meshed = g.meshWithBakedAO({
    lodStep,
    aoStrength: 0.85,
    heightGroundShade: 0.04,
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
    name: 'wind_harp_pendulum',
    position: { x: wx(CX), y: wy(87), z: wz(CZ + 4) },
    pivot: [0, 0, 0],
    rotation: { x: 0, y: 0, z: 0 },
    buffers,
    stats: meshed.stats,
    children: [],
  };
}

export function build(idOrCtx = {}, maybeCtx = {}) {
  const isId = typeof idOrCtx === 'string';
  const id = isId ? idOrCtx : entryId;
  const ctx = isId ? (maybeCtx || {}) : (idOrCtx || {});
  const lod = Number(ctx?.lodLevel ?? ctx?.lod ?? 0);
  const lodStep = lod >= 1 ? 2 : 1;

  const g = buildWindHarpGrid();
  ctx?.inspectGrid?.(g, 'root');

  const meshed = g.meshWithBakedAO({
    lodStep,
    aoStrength: 0.88,
    heightGroundShade: 0.05,
    pivotOrigin: 'feet_bottom_center',
  });

  const rootBuffers = meshed.buffers.map((b) => {
    const mk = b.materialKey || b.name || MAT_STONE;
    return { ...b, name: mk, materialKey: mk };
  });

  const children = [buildPendulumChild(lodStep)];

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

  const allNodes = [object3D, ...children];
  let vertexCount = 0;
  let drawCalls = 0;
  for (const node of allNodes) {
    if (node?.stats && Number.isFinite(node.stats.vertexCount) && Number.isFinite(node.stats.drawCalls)) {
      vertexCount += node.stats.vertexCount;
      drawCalls += node.stats.drawCalls;
    } else {
      const bufs = node?.buffers ?? [];
      drawCalls += bufs.length;
      for (const b of bufs) vertexCount += ((b?.positions?.length || 0) / 3) | 0;
    }
  }
  object3D.craftTier = 'v3_mastercraft';
  object3D.userData = { ...(object3D.userData || {}), craftTier: 'v3_mastercraft' };

  return {
    id,
    entryId: id,
    craftTier: 'v3_mastercraft',
    lod,
    groundOffsetY: 0,
    bounds: meshed.bounds,
    stats: { voxelSizeMeters: VS * lodStep, vertexCount, drawCalls },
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
