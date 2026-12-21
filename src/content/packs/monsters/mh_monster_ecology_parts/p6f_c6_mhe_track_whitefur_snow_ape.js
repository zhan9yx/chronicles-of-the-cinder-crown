/**
 * @file src/content/packs/monsters/mh_monster_ecology_parts/p6f_c6_mhe_track_whitefur_snow_ape.js
 * Session 5 Phase 6 Standalone Hard-Voxel Monster Ecology Track Module:
 * `c6_mhe_track_whitefur_snow_ape` - Whitefur Snow-Ape Frost-Crag Palm Track & Ice-Tuft (白毛雪猿霜岩巨掌印与冰棱毛簇生态踪迹).
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_mhe_track_whitefur_snow_ape';

const VS = 0.015;
const NX = 56;
const NY = 34;
const NZ = 52;
const MID_X = NX / 2;
const MID_Z = NZ / 2;

const wx = (gx) => +((gx - MID_X) * VS).toFixed(4);
const wy = (gy) => +(gy * VS).toFixed(4);
const wz = (gz) => +((gz - MID_Z) * VS).toFixed(4);

// Immediate-evaluated surface paints (frost quartz & alpine slate, zero static blue fake water)
const GRANITE_DARK = paint('ashlar', 0x454a50);
const GRANITE_MID = paint('ashlar', 0x676d74);
const SNOW_CRUST = paint('plaster', 0xf0f2f4);
const SNOW_PACKED = paint('plaster', 0xd8dee3);
const SNOW_SHADOW = paint('plaster', 0xbac3cb);
const FROST_QUARTZ = paint('glaze', 0xe2ebee);
const FROST_CRYSTAL = paint('glaze', 0xc9d7dc);
const FUR_WHITE = paint('fur', 0xf4f3ef);
const FUR_SILVER = paint('fur', 0xcfd3d6);
const FUR_BASE = paint('fur', 0x9aa0a6);
const CALLUS_HORN = paint('ashlar', 0x3b3533);
const LICHEN_ALPINE = paint('ashlar', 0x7e8a70);

const MAT_STONE = 'stone';
const MAT_WOOD = 'wood';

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

export const ASSET_META = Object.freeze({
  id: entryId,
  name: '白毛雪猿霜岩巨掌印与冰棱毛簇生态踪迹',
  nameEn: 'Whitefur Snow-Ape Frost-Crag Palm Track and Ice-Tuft',
  category: 'prop',
  domain: 'monsters',
  packId: 'pack_c6_mh_monster_ecology_parts',
  scale: VS,
  voxelSizeMeters: VS,
  groundOffsetY: 0,
});

export const spec = Object.freeze({
  id: entryId,
  name: '白毛雪猿霜岩巨掌印与冰棱毛簇生态踪迹',
  nameEn: 'Whitefur Snow-Ape Frost-Crag Palm Track and Ice-Tuft',
  lore: '高寒雪岭岩台残留的白毛雪猿生态踪迹。硬雪层中深陷五指巨掌与指节压痕，一侧风蚀花岗岩棱角凝结霜白冰棱，并挂扯下一簇粗厚银白雪猿长毛与黑角质碎屑。',
  category: 'prop',
  domain: 'monsters',
  packId: 'pack_c6_mh_monster_ecology_parts',
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  signals: Object.freeze(['track', 'ecology']),
  tags: Object.freeze([
    'prop',
    'monster_track',
    'ecology',
    'snow_ape',
    'frost',
    'phase6_hard_voxel',
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: 'snow_ape_fur_tuft',
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    amplitude: 0.14,
    cycleSeconds: 2.6,
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({"id":"sock_c6_mhe_track_whitefur_snow_ape_front","role":"interact","approachLocal":{"position":{"x":0,"y":0,"z":0.95}},"contactLocal":{"position":{"x":0,"y":0,"z":0.55}},"exitLocal":{"position":{"x":0,"y":0,"z":1.05}}}),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({"id":"inspect_palm_imprint","kind":"clue","socket":"sock_c6_mhe_track_whitefur_snow_ape_front","at":[-0.06,0.09,0.03]}),
    Object.freeze({"id":"inspect_snagged_fur","kind":"clue","socket":"sock_c6_mhe_track_whitefur_snow_ape_front","node":"snow_ape_fur_tuft","at":[0.195,0.285,-0.135]}),
  ]),
});

function buildSnowApeTrackGrid() {
  const g = new VoxelCraftGrid(NX, NY, NZ, { voxelSizeMeters: VS });

  // 1. Irregular Alpine Granite Bedrock Slab grounded flush at y = 0..3
  for (let z = 4; z <= 47; z += 1) {
    for (let x = 4; x <= 51; x += 1) {
      const dx = (x - 28) / 24;
      const dz = (z - 26) / 22;
      const d = Math.hypot(dx, dz) + Math.sin(x * 0.25) * 0.08 + Math.cos(z * 0.28) * 0.07;
      if (d <= 1.02) {
        const h = d < 0.85 ? 3 : 1;
        for (let y = 0; y <= h; y += 1) {
          const fn = y === 0
            ? GRANITE_DARK
            : (((x + z) % 9 === 0 && y === h) ? LICHEN_ALPINE : GRANITE_MID);
          pSet(g, x, y, z, fn, MAT_STONE);
        }
      }
    }
  }

  // 2. Wind-Packed Snow Crust with Deeply Pressed 5-Toed Giant Ape Palm Print (y = 4..8)
  const palmCx = 23;
  const palmCz = 29;
  const toes = [
    [13, 35, 3.0],
    [17, 40, 3.2],
    [23, 42, 3.4],
    [29, 40, 3.2],
    [34, 34, 3.1],
  ];
  for (let z = 7; z <= 45; z += 1) {
    for (let x = 7; x <= 48; x += 1) {
      const dx = (x - 27) / 21;
      const dz = (z - 26) / 19;
      if (Math.hypot(dx, dz) > 0.96) continue;

      const dPalm = Math.hypot((x - palmCx) * 0.92, (z - palmCz) * 1.08);
      let inPrint = dPalm <= 8.2;
      let onRim = dPalm > 8.2 && dPalm <= 10.6;
      for (const [tx, tz, tr] of toes) {
        const dt = Math.hypot(x - tx, z - tz);
        if (dt <= tr) inPrint = true;
        else if (dt <= tr + 1.8) onRim = true;
      }

      if (inPrint) {
        // Compressed ice-grey snow sole print exposing dark frost-crushed granite underneath
        pSet(g, x, 3, z, GRANITE_DARK, MAT_STONE);
        pSet(g, x, 4, z, SNOW_SHADOW, MAT_STONE);
      } else {
        const topY = onRim ? 8 : 6;
        for (let y = 4; y <= topY; y += 1) {
          const fn = y === topY ? SNOW_CRUST : SNOW_PACKED;
          pSet(g, x, y, z, fn, MAT_STONE);
        }
      }
    }
  }

  // Sheared dark horn knuckle-callus shards & claw gouge marks near front toes
  pBox(g, 19, 4, 41, 21, 5, 42, CALLUS_HORN, MAT_STONE);
  pBox(g, 28, 4, 39, 30, 5, 40, CALLUS_HORN, MAT_STONE);

  // 3. Jagged Frost-Rimmed Alpine Crag Outcrop (x = 34..47, z = 10..25, y = 4..24)
  for (let y = 4; y <= 22; y += 1) {
    const t = (y - 4) / 18;
    const r = 7.4 * (1 - t * 0.68);
    const ox = 41 - t * 1.5;
    const oz = 17 + Math.sin(t * 2.5) * 1.2;
    stampDisc(g, Math.round(ox), y, Math.round(oz), r, (x, yy, z) => {
      if (yy >= 16 && z >= oz) return SNOW_CRUST(x, yy, z);
      return ((x + yy) % 4 === 0) ? GRANITE_DARK(x, yy, z) : GRANITE_MID(x, yy, z);
    }, MAT_STONE);
  }

  // Jagged Frost-Quartz Icicle Spears jutting from crag ridge (y = 14..30)
  for (const [ix, iy0, iz, ih] of [[37, 15, 14, 13], [43, 13, 19, 11], [39, 17, 20, 10]]) {
    for (let dy = 0; dy < ih; dy += 1) {
      const r = Math.max(0.8, 2.2 * (1 - dy / ih));
      stampDisc(g, ix, iy0 + dy, iz, r, dy % 2 === 0 ? FROST_QUARTZ : FROST_CRYSTAL, MAT_STONE);
    }
  }

  // Secondary snagged tuft of coarse snow-ape fur on lower rock shoulder
  pBox(g, 34, 10, 21, 38, 13, 24, (x, y, z) => ((y % 2 === 0) ? FUR_WHITE(x, y, z) : FUR_SILVER(x, y, z)), MAT_WOOD);

  return g;
}

function buildFurTuftChild(lodStep) {
  // Snagged coarse silver-white fur tuft fluttering from upper crag snag (11 x 11 x 9)
  const g = new VoxelCraftGrid(11, 11, 9, { voxelSizeMeters: VS });
  pBox(g, 3, 6, 3, 7, 9, 5, FUR_BASE, MAT_WOOD);
  pBox(g, 2, 3, 2, 8, 8, 6, (x, y, z) => (((x + y) % 3 === 0) ? FUR_SILVER(x, y, z) : FUR_WHITE(x, y, z)), MAT_WOOD);
  // Wispy jagged fur locks trailing downward
  pBox(g, 2, 0, 3, 3, 4, 5, FUR_WHITE, MAT_WOOD);
  pBox(g, 5, 1, 2, 6, 5, 4, FUR_SILVER, MAT_WOOD);
  pBox(g, 7, 0, 4, 8, 4, 6, FUR_WHITE, MAT_WOOD);
  // Tiny frost crystal bead frozen onto fur tip
  pBox(g, 5, 1, 5, 6, 2, 6, FROST_QUARTZ, MAT_STONE);

  const meshed = g.meshWithBakedAO({
    lodStep,
    aoStrength: 0.85,
    heightGroundShade: 0.03,
    pivotOrigin: 'feet_bottom_center',
  });
  const buffers = meshed.buffers.map((b) => {
    const mk = b.materialKey || b.name || MAT_WOOD;
    return { ...b, name: mk, materialKey: mk };
  });

  return {
    isObject3D: true,
    isBone: true,
    type: 'Group',
    name: 'snow_ape_fur_tuft',
    position: { x: wx(41), y: wy(17), z: wz(18) },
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

  const g = buildSnowApeTrackGrid();
  ctx?.inspectGrid?.(g, 'root');

  const meshed = g.meshWithBakedAO({
    lodStep,
    aoStrength: 0.90,
    heightGroundShade: 0.05,
    pivotOrigin: 'feet_bottom_center',
  });

  const rootBuffers = meshed.buffers.map((b) => {
    const mk = b.materialKey || b.name || MAT_STONE;
    return { ...b, name: mk, materialKey: mk };
  });

  const children = [buildFurTuftChild(lodStep)];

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
      for (const buf of bufs) {
        if (buf?.positions?.length) vertexCount += Math.floor(buf.positions.length / 3);
      }
    }
  }

  return {
    id,
    entryId: id,
    craftTier: 'v3_mastercraft',
    lod: lodLevel,
    lodLevel,
    groundOffsetY: 0,
    bounds: meshed.bounds,
    stats: {
      voxelSizeMeters: VS * lodStep,
      vertexCount,
      drawCalls,
    },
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
