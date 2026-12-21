/**
 * @file src/content/packs/monsters/mh_ecosystem_mid_tier_beasts/p6f_c11_mhb_trk_splitwood_boar_mudtracks.js
 * Session 5 Phase 6 Standalone Hard-Voxel Monster Ecology Track Module:
 * `c11_mhb_trk_splitwood_boar_mudtracks` - Splitwood Boar Muddy Hoof-Tracks & Splintered Log (裂木野猪泥泞蹄印与断木碎屑生态踪迹).
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c11_mhb_trk_splitwood_boar_mudtracks';

const VS = 0.015;
const NX = 58;
const NY = 34;
const NZ = 48;
const MID_X = NX / 2;
const MID_Z = NZ / 2;

const wx = (gx) => +((gx - MID_X) * VS).toFixed(4);
const wy = (gy) => +(gy * VS).toFixed(4);
const wz = (gz) => +((gz - MID_Z) * VS).toFixed(4);

// Immediate-evaluated surface paints
const MUD_DARK = paint('ashlar', 0x3b2c20);
const MUD_CLAY = paint('ashlar', 0x5c4430);
const LOAM_DRY = paint('ashlar', 0x785c42);
const MOSS_FOREST = paint('ashlar', 0x4b6b3a);
const BARK_OAK = paint('timber', 0x4a3525);
const BARK_DARK = paint('timber', 0x302218);
const SAPWOOD_FRESH = paint('timber', 0xd6b47e);
const HEARTWOOD = paint('timber', 0xa87c4b);
const BRISTLE_DARK = paint('fur', 0x2a221e);
const BRISTLE_RUSSET = paint('fur', 0x593a28);
const TUSK_CHIP = paint('plaster', 0xebe2cc);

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

export const ASSET_META = Object.freeze({
  id: entryId,
  name: '裂木野猪泥泞蹄印与断木碎屑生态踪迹',
  nameEn: 'Splitwood Boar Muddy Hoof-Tracks and Splintered Log',
  category: 'prop',
  domain: 'monsters',
  packId: 'pack_c11_mh_ecosystem_mid_tier_beasts',
  scale: VS,
  voxelSizeMeters: VS,
  groundOffsetY: 0,
});

export const spec = Object.freeze({
  id: entryId,
  name: '裂木野猪泥泞蹄印与断木碎屑生态踪迹',
  nameEn: 'Splitwood Boar Muddy Hoof-Tracks and Splintered Log',
  lore: '林间泥地留下的裂木野猪冲撞踪迹。湿泥上踩出两枚清晰偶蹄与悬蹄深印，旁侧一截橡木倒木被獠牙生生劈裂，露出浅色新鲜木芯与满地木屑，尖刺木茬挂着刚毛簇。',
  category: 'prop',
  domain: 'monsters',
  packId: 'pack_c11_mh_ecosystem_mid_tier_beasts',
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  signals: Object.freeze(['track', 'ecology']),
  tags: Object.freeze([
    'prop',
    'monster_track',
    'ecology',
    'splitwood_boar',
    'mudtracks',
    'splintered_log',
    'phase6_hard_voxel',
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: 'boar_bristle_snag',
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    amplitude: 0.12,
    cycleSeconds: 2.9,
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({"id":"sock_c11_mhb_trk_splitwood_boar_mudtracks_front","role":"interact","approachLocal":{"position":{"x":0,"y":0,"z":0.95}},"contactLocal":{"position":{"x":0,"y":0,"z":0.55}},"exitLocal":{"position":{"x":0,"y":0,"z":1.05}}}),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({"id":"inspect_mud_hoofprints","kind":"clue","socket":"sock_c11_mhb_trk_splitwood_boar_mudtracks_front","at":[-0.135,0.075,0.12]}),
    Object.freeze({"id":"inspect_split_trunk","kind":"clue","socket":"sock_c11_mhb_trk_splitwood_boar_mudtracks_front","node":"boar_bristle_snag","at":[0.12,0.285,-0.105]}),
  ]),
});

function buildBoarMudtracksGrid() {
  const g = new VoxelCraftGrid(NX, NY, NZ, { voxelSizeMeters: VS });

  // 1. Forest Loam & Churned Mud Mound grounded flush at y = 0..6
  const hoofCenters = [
    [16, 33],
    [29, 27],
  ];
  for (let z = 4; z <= 43; z += 1) {
    for (let x = 4; x <= 53; x += 1) {
      const dx = (x - 29) / 25;
      const dz = (z - 24) / 20;
      const d = Math.hypot(dx, dz) + Math.sin(x * 0.3) * 0.06;
      if (d > 1.0) continue;

      let inHoof = false;
      let onMudRim = false;
      for (const [hx, hz] of hoofCenters) {
        // Two cloven hoof lobes + twin rear dewclaws
        const leftLobe = Math.hypot((x - (hx - 2.3)) * 1.25, (z - (hz + 1.5)) * 0.72) <= 2.6;
        const rightLobe = Math.hypot((x - (hx + 2.3)) * 1.25, (z - (hz + 1.5)) * 0.72) <= 2.6;
        const dewL = Math.hypot(x - (hx - 3.2), z - (hz - 3.5)) <= 1.3;
        const dewR = Math.hypot(x - (hx + 3.2), z - (hz - 3.5)) <= 1.3;
        if (leftLobe || rightLobe || dewL || dewR) inHoof = true;
        else if (Math.hypot(x - hx, z - hz) <= 6.8) onMudRim = true;
      }

      const topY = inHoof ? 2 : (onMudRim ? 5 : 4);
      for (let y = 0; y <= topY; y += 1) {
        let fn = MUD_CLAY;
        if (y === 0 || inHoof) fn = MUD_DARK;
        else if (d > 0.78 && y === topY && ((x + z) % 3 !== 0)) fn = MOSS_FOREST;
        else if (onMudRim && y === topY) fn = MUD_CLAY;
        else fn = ((x + z) % 5 === 0) ? LOAM_DRY : MUD_CLAY;
        pSet(g, x, y, z, fn, MAT_STONE);
      }
    }
  }

  // 2. Shattered, Tusk-Gouged Split-Oak Trunk Section (x = 24..50, z = 10..23, y = 4..18)
  for (let x = 24; x <= 50; x += 1) {
    const t = (x - 24) / 26;
    const cy = 11 + t * 2.5;
    const cz = 16;
    const rad = 6.2 - (x < 30 ? (30 - x) * 0.45 : 0);
    for (let dy = -7; dy <= 7; dy += 1) {
      for (let dz = -7; dz <= 7; dz += 1) {
        const dist = Math.hypot(dy, dz);
        if (dist > rad) continue;
        // Dramatic V-shaped tusk split gouge tearing away the front-upper wedge near x = 24..39
        if (x <= 39 && dy > 0 && dz > -1 && (dy + dz) > (x - 25) * 0.38) continue;
        const y = Math.round(cy + dy);
        const z = Math.round(cz + dz);
        const isOuter = dist >= rad - 1.3;
        const isSplitFace = x <= 40 && dy >= -1 && dz >= -2;
        const fn = isOuter
          ? (((x + y) % 4 === 0) ? BARK_DARK : BARK_OAK)
          : (isSplitFace ? SAPWOOD_FRESH : HEARTWOOD);
        pSet(g, x, y, z, fn, MAT_WOOD);
      }
    }
  }

  // Jagged fresh-split sapwood splinter spires rising from the gouged trunk (y = 14..24)
  pBox(g, 35, 14, 15, 38, 22, 17, SAPWOOD_FRESH, MAT_WOOD);
  pBox(g, 36, 22, 16, 37, 25, 16, HEARTWOOD, MAT_WOOD);
  pBox(g, 29, 12, 14, 31, 19, 16, SAPWOOD_FRESH, MAT_WOOD);

  // Scattered fresh pale sapwood splinters, bark chips & a snapped ivory tusk-tip chip in mud
  for (const [sx, sz, len] of [[12, 22, 5], [22, 37, 6], [36, 34, 5], [44, 29, 4], [18, 15, 5]]) {
    pBox(g, sx, 4, sz, sx + len, 5, sz + 1, SAPWOOD_FRESH, MAT_WOOD);
    pBox(g, sx + 1, 5, sz + 1, sx + len - 1, 5, sz + 1, HEARTWOOD, MAT_WOOD);
  }
  pBox(g, 32, 5, 22, 34, 6, 23, TUSK_CHIP, MAT_STONE);

  return g;
}

function buildBristleSnagChild(lodStep) {
  // Snagged clump of stiff dark-russet boar bristles quivering on top of the split oak spire (9 x 9 x 7)
  const g = new VoxelCraftGrid(9, 9, 7, { voxelSizeMeters: VS });
  pBox(g, 3, 2, 2, 5, 6, 4, BRISTLE_DARK, MAT_WOOD);
  pBox(g, 2, 4, 2, 6, 7, 4, (x, y, z) => (((x + y) % 2 === 0) ? BRISTLE_DARK(x, y, z) : BRISTLE_RUSSET(x, y, z)), MAT_WOOD);
  // Stiff projecting bristle tufts
  pBox(g, 1, 6, 3, 3, 8, 3, BRISTLE_DARK, MAT_WOOD);
  pBox(g, 5, 5, 3, 8, 8, 4, BRISTLE_RUSSET, MAT_WOOD);
  pBox(g, 3, 0, 3, 4, 2, 3, SAPWOOD_FRESH, MAT_WOOD);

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
    name: 'boar_bristle_snag',
    position: { x: wx(37), y: wy(23), z: wz(16) },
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

  const g = buildBoarMudtracksGrid();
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

  const children = [buildBristleSnagChild(lodStep)];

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
    lod: lodLevel,
    lodLevel,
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
