/**
 * @file src/content/packs/monsters/mh_monster_ecology_parts/p6f_c6_mhe_track_obsidian_boar.js
 * Session 5 Overnight Wave P6F11 Standalone Hard-Voxel Ecology Track Module:
 * `c6_mhe_track_obsidian_boar` - Obsidian Boar Tusk-Rooted Boulder and Scorched Scrape Track (黑曜野猪獠牙拱石与焦岩刮痕生态踪迹).
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_mhe_track_obsidian_boar';

const VS = 0.012;
const NX = 60;
const NY = 38;
const NZ = 54;

// Immediate-evaluated surface paint palettes
const ASH_SOIL = paint('ashlar', 0x363234);
const SCORCHED_DIRT = paint('ashlar', 0x52392c);
const RED_SUBSOIL = paint('plaster', 0x7c4832);
const BASALT_DARK = paint('ashlar', 0x2a2b32);
const OBSIDIAN_GLINT = paint('glaze', 0x1c1e28);
const OBSIDIAN_EDGE = paint('ashlar', 0x484d5c);
const SCRAPE_PALE = paint('plaster', 0xc9c2b6);
const SULFUR_CRUST = paint('plaster', 0xd6962c);
const TUSK_IVORY = paint('plaster', 0xe8dec4);
const BRISTLE_BLACK = paint('fur', 0x221b1a);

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

const stampSphere = (g, cx, cy, cz, r, fn, mat = MAT_STONE) => {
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
  name: '黑曜野猪獠牙拱石与焦岩刮痕生态踪迹',
  nameEn: 'Obsidian Boar Tusk-Rooted Boulder and Scorched Scrape Track',
  category: 'prop',
  domain: 'monsters',
  packId: 'pack_c6_mh_monster_ecology_parts',
  scale: VS,
  voxelSizeMeters: VS,
  groundOffsetY: 0,
});

export const spec = Object.freeze({
  id: entryId,
  name: ASSET_META.name,
  nameEn: ASSET_META.nameEn,
  lore: '黑曜野猪磨牙拱地留下的熔岩荒原生态踪迹。焦黑玄武岩与棱面黑曜巨石侧面布满深白獠牙刮痕与硫磺矿脉裂隙，石缝中卡着半截崩断的粗壮獠牙尖，前方火山灰地表被拱出赤土深沟并留有偶蹄印与粗黑猪鬃。',
  category: 'prop',
  domain: 'monsters',
  packId: ASSET_META.packId,
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  signals: Object.freeze(['ecology_track']),
  tags: Object.freeze([
    'monster_track',
    'obsidian_boar',
    'tusk_scrape',
    'volcanic_rock',
    'ecology',
    'phase6_hard_voxel',
  ]),
});

export const kineticParts = Object.freeze([]);

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({"id":"sock_c6_mhe_track_obsidian_boar_front","role":"interact","approachLocal":{"position":{"x":0,"y":0,"z":0.95}},"contactLocal":{"position":{"x":0,"y":0,"z":0.55}},"exitLocal":{"position":{"x":0,"y":0,"z":1.05}}}),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({"id":"track_obsidian_boar_inspect","kind":"control","socket":"sock_c6_mhe_track_obsidian_boar_front","at":[0,0.16,0]}),
  ]),
});

function buildObsidianBoarTrackGrid() {
  const g = new VoxelCraftGrid(NX, NY, NZ, { voxelSizeMeters: VS });

  // 1. Grounded volcanic ash & scorched subsoil patch (y = 0..4)
  stampDisc(g, 30, 0, 27, 26.0, BASALT_DARK, MAT_STONE);
  stampDisc(g, 30, 1, 27, 25.0, ASH_SOIL, MAT_STONE);
  stampDisc(g, 30, 2, 26, 22.0, SCORCHED_DIRT, MAT_STONE);

  // Plowed rooting trench mounds along front-center (z = 30..46)
  for (let z = 30; z <= 44; z += 1) {
    // Raised upturned red-subsoil dirt banks on left & right of rooting furrow
    stampSphere(g, 22, 3, z, 2.6, RED_SUBSOIL, MAT_STONE);
    stampSphere(g, 36, 3, z, 2.4, RED_SUBSOIL, MAT_STONE);
    // Excavated furrow floor in middle
    for (let x = 26; x <= 32; x += 1) {
      pSet(g, x, 2, z, BASALT_DARK, MAT_STONE);
    }
  }

  // 2. Jagged Obsidian & Basalt Boulder Cluster (rear-center, y = 2..33)
  const boulders = [
    { cx: 29, cy: 14, cz: 20, rx: 13, ry: 14, rz: 11 },
    { cx: 18, cy: 9, cz: 22, rx: 8, ry: 9, rz: 8 },
    { cx: 41, cy: 10, cz: 23, rx: 9, ry: 10, rz: 9 },
  ];
  for (const b of boulders) {
    for (let dy = -b.ry; dy <= b.ry; dy += 1) {
      for (let dz = -b.rz; dz <= b.rz; dz += 1) {
        for (let dx = -b.rx; dx <= b.rx; dx += 1) {
          const d = Math.hypot(dx / b.rx, dy / b.ry, dz / b.rz);
          const facet = 0.08 * Math.sin(dx * 0.5 + dy * 0.4) + 0.07 * Math.cos(dz * 0.5 - dy * 0.3);
          if (d + facet > 1.0) continue;
          const y = b.cy + dy;
          if (y < 2) continue;
          const isRim = d > 0.86;
          const isSulfur = Math.abs(dx - dy * 0.6) < 1.1 && d > 0.78 && dy > -2;
          const fn = isSulfur ? SULFUR_CRUST : (isRim ? OBSIDIAN_EDGE : (dy > 2 ? OBSIDIAN_GLINT : BASALT_DARK));
          pSet(g, b.cx + dx, y, b.cz + dz, fn, MAT_STONE);
        }
      }
    }
  }

  // 3. Deep diagonal pale boar-tusk scrape grooves across main boulder front face
  for (let gIdx = 0; gIdx < 3; gIdx += 1) {
    const x0 = 22 + gIdx * 5;
    for (let s = 0; s <= 12; s += 1) {
      const gx = x0 + Math.round(s * 0.45);
      const gy = 8 + s;
      for (let gz = 27; gz <= 33; gz += 1) {
        if (gz <= 29) {
          pSet(g, gx, gy, gz, SCRAPE_PALE, MAT_STONE);
        } else {
          g.clear(gx, gy, gz);
        }
      }
    }
  }

  // 4. Snapped curved ivory boar tusk tip wedged into rock cleft at front-left (x = 18..25, y = 5..12, z = 29..34)
  for (let i = 0; i <= 10; i += 1) {
    const t = i / 10;
    const tx = 19 + t * 5.5;
    const ty = 6 + Math.pow(t, 1.3) * 6.5;
    const tz = 30 + Math.sin(t * Math.PI * 0.6) * 3.0;
    const rad = Math.max(0.8, (1 - t * 0.55) * 1.8);
    stampSphere(g, tx, ty, tz, rad, i < 3 ? OBSIDIAN_EDGE : TUSK_IVORY, MAT_STONE);
  }

  // 5. Coarse black boar bristle tufts & cloven hoof prints in front ash bed
  for (const [bx, bz] of [[38, 34], [43, 31], [16, 36]]) {
    for (let i = 0; i < 4; i += 1) {
      pSet(g, bx + i, 3, bz + (i % 2), BRISTLE_BLACK, MAT_STONE);
      pSet(g, bx + i, 4, bz + (i % 2), BRISTLE_BLACK, MAT_STONE);
    }
  }
  // Twin cloven hoof print pairs at front-right & front-left
  for (const [hx, hz] of [[42, 41], [15, 42]]) {
    stampDisc(g, hx - 1, 2, hz, 1.3, OBSIDIAN_GLINT, MAT_STONE);
    stampDisc(g, hx + 2, 2, hz, 1.3, OBSIDIAN_GLINT, MAT_STONE);
  }
  // Small knocked-loose obsidian rock shards scattered around trench
  stampSphere(g, 33, 3, 40, 2.0, OBSIDIAN_GLINT, MAT_STONE);
  stampSphere(g, 25, 3, 44, 1.7, BASALT_DARK, MAT_STONE);

  return g;
}

export function build(arg1 = {}, arg2 = {}) {
  const isCtx = arg1 && typeof arg1 === 'object';
  const id = isCtx ? entryId : (arg1 || entryId);
  const ctx = isCtx ? arg1 : (arg2 || {});
  const lod = Number(ctx?.lodLevel ?? ctx?.lod ?? 0);
  const lodStep = lod >= 1 ? 2 : 1;

  const g = buildObsidianBoarTrackGrid();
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
    stats: { voxelSizeMeters: VS * lodStep, ...computeMeshStats(object3D) },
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

function computeMeshStats(node) {
  let vertexCount = 0;
  let drawCalls = 0;
  if (!node) return { vertexCount, drawCalls };
  if (node.stats && Number.isFinite(node.stats.vertexCount) && Number.isFinite(node.stats.drawCalls)) {
    vertexCount += node.stats.vertexCount;
    drawCalls += node.stats.drawCalls;
  } else if (Array.isArray(node.buffers)) {
    for (const buf of node.buffers) {
      const pos = buf?.positions || buf?.geometry?.attributes?.position?.array;
      const vc = pos ? Math.floor(pos.length / 3) : 0;
      if (vc > 0) {
        vertexCount += vc;
        drawCalls += 1;
      }
    }
  }
  if (Array.isArray(node.children)) {
    for (const child of node.children) {
      const cs = computeMeshStats(child);
      vertexCount += cs.vertexCount;
      drawCalls += cs.drawCalls;
    }
  }
  return { vertexCount, drawCalls };
}
