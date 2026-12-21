/**
 * @file src/content/packs/flora/seasonal_crops_orchards_fish/p6f_c7_life_float_bait_tackle_box.js
 * Session 5 Overnight Track C (Wave P6F01):
 * `c7_life_float_bait_tackle_box` - Compartmentalized Lacquered Wood Float & Bait Tackle Box (分格浮标钓饵漆木工具箱).
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c7_life_float_bait_tackle_box';

const VS = 0.008;
const NX = 58;
const NY = 38;
const NZ = 40;
const MID_X = NX / 2;
const MID_Z = NZ / 2;

const wx = (gx) => +((gx - MID_X) * VS).toFixed(4);
const wy = (gy) => +(gy * VS).toFixed(4);
const wz = (gz) => +((gz - MID_Z) * VS).toFixed(4);

// Immediate-evaluated surface paints
const LACQUER_REDWOOD = paint('timber', 0x7b2d22);
const LACQUER_DARK = paint('timber', 0x4d1a14);
const CEDAR_DIVIDER = paint('timber', 0xb68652);
const WALNUT_TRIM = paint('timber', 0x3b2417);
const BRASS_BRIGHT = paint('metal', 0xdcb04a);
const BRASS_AGED = paint('metal', 0x9b742a);
const STEEL_HOOK = paint('metal', 0x8d97a4);
const LEAD_SINKER = paint('metal', 0x454b54);
const FLOAT_VERMILION = paint('glaze', 0xdc3828);
const FLOAT_IVORY = paint('plaster', 0xf2ead6);
const LURE_EMERALD = paint('glaze', 0x2d9c66);
const LURE_COBALT = paint('glaze', 0x316eb8);
const BAIT_JAR_CREAM = paint('plaster', 0xe4dcc6);
const BAIT_OCHRE = paint('plaster', 0xd6a036);
const HEMP_SPOOL = paint('silk', 0xd4c7aa);

const MAT_WOOD = 'wood';
const MAT_METAL = 'forged_metal';
const MAT_CERAMIC = 'ceramic';
const MAT_FABRIC = 'fabric';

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
  const ax = Math.max(0, Math.round(Math.min(x0, x1)));
  const bx = Math.min(g.dimX - 1, Math.round(Math.max(x0, x1)));
  const ay = Math.max(0, Math.round(Math.min(y0, y1)));
  const by = Math.min(g.dimY - 1, Math.round(Math.max(y0, y1)));
  const az = Math.max(0, Math.round(Math.min(z0, z1)));
  const bz = Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1)));
  for (let y = ay; y <= by; y += 1) {
    for (let z = az; z <= bz; z += 1) {
      for (let x = ax; x <= bx; x += 1) {
        const col = typeof fn === 'function' ? fn(x, y, z) : fn;
        if (col) g.set(x, y, z, col, mat);
      }
    }
  }
};

const stampDisc = (g, cx, y, cz, r, fn, mat = MAT_WOOD) => {
  const rr = Math.ceil(r);
  for (let dz = -rr; dz <= rr; dz += 1) {
    for (let dx = -rr; dx <= rr; dx += 1) {
      if (Math.hypot(dx, dz) <= r) {
        pSet(g, cx + dx, y, cz + dz, fn, mat);
      }
    }
  }
};

function bufferToMeasureNode(buf, yOffset = 0) {
  const posArr = buf.positions || [];
  const colArr = buf.colors || [];
  const count = buf.vertexCount ?? Math.floor(posArr.length / 3);
  let minY = Infinity;
  for (let i = 1; i < posArr.length; i += 3) {
    const y = posArr[i] + yOffset;
    if (y < minY) minY = y;
  }
  return {
    name: buf.materialKey || buf.name || 'default',
    geometry: {
      attributes: {
        position: { count },
        color: {
          count,
          getX: (i) => colArr[i * 3] ?? 0,
          getY: (i) => colArr[i * 3 + 1] ?? 0,
          getZ: (i) => colArr[i * 3 + 2] ?? 0,
        },
      },
      boundingBox: { min: { y: Number.isFinite(minY) ? minY : 0 } },
      computeBoundingBox() {},
    },
    children: [],
  };
}

export const ASSET_META = Object.freeze({
  id: entryId,
  name: '分格浮标钓饵漆木工具箱',
  nameEn: 'Compartmentalized Float & Bait Tackle Box',
  category: 'prop',
  domain: 'flora',
  packId: 'pack_c7_seasonal_crops_orchards_fish',
  scale: VS,
  voxelSizeMeters: VS,
  groundOffsetY: 0,
});

export const spec = Object.freeze({
  id: entryId,
  name: '分格浮标钓饵漆木工具箱',
  nameEn: 'Compartmentalized Float & Bait Tackle Box',
  lore: '深朱漆红木打造的垂钓手提箱，四角包覆黄铜护角与铜锁扣，内设香柏木分格托盘，整齐摆放红白浮标、翠羽拟饵、绕线木轴、铅坠钢钩与陶制饵料罐。',
  category: 'prop',
  domain: 'flora',
  packId: 'pack_c7_seasonal_crops_orchards_fish',
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  tags: Object.freeze(['fishing', 'tackle_box', 'life_skill', 'prop', 'p6_hard_voxel']),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: 'tackle_box_lid',
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    amplitude: 0.08,
    cycleSeconds: 4.6,
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({"id":"sock_c7_life_float_bait_tackle_box_front","role":"interact","approachLocal":{"position":{"x":0,"y":0,"z":0.95}},"contactLocal":{"position":{"x":0,"y":0,"z":0.55}},"exitLocal":{"position":{"x":0,"y":0,"z":1.05}}}),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({"id":"open_tackle_lid","kind":"control","socket":"sock_c7_life_float_bait_tackle_box_front","node":"tackle_box_lid","at":[0,0.152,-0.112]}),
  ]),
});

function buildTackleBoxGrid() {
  const g = new VoxelCraftGrid(NX, NY, NZ, { voxelSizeMeters: VS });

  // 1. Four brass corner feet resting flush at y = 0..1
  for (const fx of [4, 51]) {
    for (const fz of [6, 33]) {
      pBox(g, fx, 0, fz, fx + 3, 1, fz + 3, BRASS_AGED, MAT_METAL);
    }
  }

  // 2. Main lacquered redwood chest shell (x: 4..54, y: 2..18, z: 6..36)
  pBox(g, 4, 2, 6, 54, 3, 36, LACQUER_DARK, MAT_WOOD);
  // Outer walls (3 voxels thick for strong LOD1 retention)
  pBox(g, 4, 4, 6, 54, 18, 8, LACQUER_REDWOOD, MAT_WOOD);
  pBox(g, 4, 4, 34, 54, 18, 36, LACQUER_REDWOOD, MAT_WOOD);
  pBox(g, 4, 4, 6, 6, 18, 36, LACQUER_REDWOOD, MAT_WOOD);
  pBox(g, 52, 4, 6, 54, 18, 36, LACQUER_REDWOOD, MAT_WOOD);

  // Dark walnut top rim beading & brass corner protector brackets
  pBox(g, 4, 18, 6, 54, 18, 7, WALNUT_TRIM, MAT_WOOD);
  pBox(g, 4, 18, 35, 54, 18, 36, WALNUT_TRIM, MAT_WOOD);
  pBox(g, 4, 18, 6, 5, 18, 36, WALNUT_TRIM, MAT_WOOD);
  pBox(g, 53, 18, 6, 54, 18, 36, WALNUT_TRIM, MAT_WOOD);

  for (const cx of [4, 52]) {
    for (const cz of [6, 34]) {
      pBox(g, cx, 2, cz, cx + 2, 6, cz + 2, BRASS_BRIGHT, MAT_METAL);
      pBox(g, cx, 15, cz, cx + 2, 18, cz + 2, BRASS_BRIGHT, MAT_METAL);
    }
  }
  // Front brass clasp plate & keyhole on z = 36
  pBox(g, 25, 11, 36, 33, 17, 37, BRASS_BRIGHT, MAT_METAL);
  pBox(g, 27, 13, 37, 31, 15, 37, BRASS_AGED, MAT_METAL);
  // Rear twin brass hinges on z = 5..6
  pBox(g, 13, 15, 5, 18, 19, 6, BRASS_AGED, MAT_METAL);
  pBox(g, 40, 15, 5, 45, 19, 6, BRASS_AGED, MAT_METAL);

  // 3. Cedar interior compartment dividers (y: 4..16)
  // Interior tray floor raised at y = 4..8 for crisp visibility from angled views
  pBox(g, 7, 4, 9, 51, 9, 33, CEDAR_DIVIDER, MAT_WOOD);
  // Longitudinal center divider (z = 20..21)
  pBox(g, 7, 10, 20, 51, 16, 21, CEDAR_DIVIDER, MAT_WOOD);
  // Cross dividers creating 6 distinct compartments
  pBox(g, 22, 10, 9, 23, 16, 33, CEDAR_DIVIDER, MAT_WOOD);
  pBox(g, 37, 10, 9, 38, 16, 33, CEDAR_DIVIDER, MAT_WOOD);

  // 4. Compartment contents (all brightly readable from above and front 3/4)
  // (a) Front-left (x: 8..21, z: 22..33): Three red-and-ivory quill bobber floats
  for (const fz of [24, 28, 31]) {
    pBox(g, 9, 10, fz, 19, 11, fz + 1, FLOAT_IVORY, MAT_CERAMIC);
    pBox(g, 14, 10, fz, 19, 12, fz + 1, FLOAT_VERMILION, MAT_CERAMIC);
    pBox(g, 20, 11, fz, 21, 11, fz, BRASS_BRIGHT, MAT_METAL);
  }

  // (b) Front-center (x: 24..36, z: 22..33): Twin wooden line spools wound with hemp cord
  for (const sx of [27, 33]) {
    for (let y = 10; y <= 15; y += 1) {
      const r = (y === 10 || y === 15) ? 2.6 : 2.1;
      const fn = (y === 10 || y === 15) ? WALNUT_TRIM : HEMP_SPOOL;
      const mat = (y === 10 || y === 15) ? MAT_WOOD : MAT_FABRIC;
      stampDisc(g, sx, y, 27, r, fn, mat);
    }
    pSet(g, sx, 16, 27, BRASS_BRIGHT, MAT_METAL);
  }

  // (c) Front-right (x: 39..51, z: 22..33): Glazed cream ceramic bait jar with ochre bait
  for (let y = 10; y <= 17; y += 1) {
    const r = y >= 16 ? 3.2 : 4.2;
    stampDisc(g, 45, y, 27, r, BAIT_JAR_CREAM, MAT_CERAMIC);
  }
  stampDisc(g, 45, 17, 27, 2.5, BAIT_OCHRE, MAT_CERAMIC);
  stampDisc(g, 45, 18, 27, 2.1, BAIT_OCHRE, MAT_CERAMIC);

  // (d) Rear-left (x: 8..21, z: 9..19): Emerald & cobalt feathered lures
  pBox(g, 9, 10, 11, 16, 12, 13, LURE_EMERALD, MAT_CERAMIC);
  pBox(g, 17, 11, 11, 20, 12, 13, BRASS_BRIGHT, MAT_METAL);
  pBox(g, 9, 10, 15, 16, 12, 17, LURE_COBALT, MAT_CERAMIC);
  pBox(g, 17, 11, 15, 20, 12, 17, STEEL_HOOK, MAT_METAL);

  // (e) Rear-center (x: 24..36, z: 9..19): Lead sinkers & forged steel fishhooks
  for (const [lx, lz] of [[26, 12], [30, 12], [34, 12], [28, 16], [32, 16]]) {
    pBox(g, lx, 10, lz, lx + 1, 12, lz + 1, LEAD_SINKER, MAT_METAL);
  }
  pBox(g, 25, 10, 18, 35, 11, 18, STEEL_HOOK, MAT_METAL);

  // (f) Rear-right (x: 39..51, z: 9..19): Golden dough bait pellets & brass spoon lure
  for (const [bx, bz] of [[41, 11], [45, 11], [49, 11], [42, 15], [46, 15], [49, 15]]) {
    pBox(g, bx, 10, bz, bx + 1, 12, bz + 1, BAIT_OCHRE, MAT_CERAMIC);
  }
  pBox(g, 40, 12, 17, 50, 13, 18, BRASS_BRIGHT, MAT_METAL);

  return g;
}

function buildOpenLidChild(lodStep) {
  // Hinged lid standing open behind the chest (local 51 x 20 x 14)
  const g = new VoxelCraftGrid(51, 20, 14, { voxelSizeMeters: VS });
  // Angled open lid panel leaning slightly backward
  for (let y = 0; y <= 17; y += 1) {
    const zBack = Math.max(0, 6 - Math.floor(y * 0.30));
    pBox(g, 0, y, zBack, 50, y, zBack + 2, LACQUER_REDWOOD, MAT_WOOD);
    // Outer rim frame
    pBox(g, 0, y, zBack + 2, 2, y, zBack + 4, WALNUT_TRIM, MAT_WOOD);
    pBox(g, 48, y, zBack + 2, 50, y, zBack + 4, WALNUT_TRIM, MAT_WOOD);
    if (y <= 1 || y >= 16) {
      pBox(g, 0, y, zBack + 2, 50, y, zBack + 4, WALNUT_TRIM, MAT_WOOD);
    }
  }
  // Brass strap bands & curved carrying handle on top edge of open lid
  pBox(g, 9, 0, 2, 12, 17, 5, BRASS_AGED, MAT_METAL);
  pBox(g, 38, 0, 2, 41, 17, 5, BRASS_AGED, MAT_METAL);
  // Carrying handle arching above lid crest
  pBox(g, 19, 17, 2, 21, 19, 4, BRASS_BRIGHT, MAT_METAL);
  pBox(g, 29, 17, 2, 31, 19, 4, BRASS_BRIGHT, MAT_METAL);
  pBox(g, 19, 18, 2, 31, 19, 4, WALNUT_TRIM, MAT_WOOD);

  const meshed = g.meshWithBakedAO({
    lodStep,
    aoStrength: 0.85,
    heightGroundShade: 0.04,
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
    name: 'tackle_box_lid',
    position: { x: wx(29), y: wy(18), z: wz(5) },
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
  const ctx = isObj ? idOrCtx : maybeCtx;
  const lod = Number(ctx?.lodLevel ?? ctx?.lod ?? 0);
  const lodStep = lod >= 1 ? 2 : 1;

  const g = buildTackleBoxGrid();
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

  const lidChild = buildOpenLidChild(lodStep);
  const children = [lidChild];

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

  const root = {
    name: `${id}_measure_root`,
    children: [
      ...rootBuffers.map((b) => bufferToMeasureNode(b, 0)),
      ...lidChild.buffers.map((b) => bufferToMeasureNode(b, lidChild.position.y)),
    ],
  };

  const meshStats = computeMeshStats(object3D);

  return {
    id,
    entryId: id,
    lod,
    groundOffsetY: 0,
    craftTier: 'v3_mastercraft',
    bounds: meshed.bounds,
    stats: { voxelSizeMeters: VS * lodStep, vertexCount: meshStats.vertexCount, drawCalls: meshStats.drawCalls },
    ASSET_META,
    spec,
    atomicSpec,
    kineticParts,
    object3D,
    root,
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
