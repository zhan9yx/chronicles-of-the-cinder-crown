/**
 * @file src/content/packs/cultures/clockwork_grand_orrery_foundry/p6f_c4_cw_quest_unsealing_the_sunken_chronograph.js
 * Session 5 Overnight Track C (Wave P6F05):
 * `c4_cw_quest_unsealing_the_sunken_chronograph` - Sunken Chronograph Unsealing Bronze Dial Relic Coffer (沉没星仪解封铜盘圣物匣).
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c4_cw_quest_unsealing_the_sunken_chronograph';

const VS = 0.010;
const NX = 54;
const NY = 44;
const NZ = 54;
const CX = 27;
const CZ = 27;

const wx = (gx) => +((gx - CX) * VS).toFixed(4);
const wy = (gy) => +(gy * VS).toFixed(4);
const wz = (gz) => +((gz - CZ) * VS).toFixed(4);

// Immediate-evaluated surface paints
const BRONZE_AGED = paint('metal', 0x7d5d33);
const BRONZE_BRIGHT = paint('metal', 0xc99c46);
const COPPER_PATINA = paint('metal', 0x4b7d6b);
const COPPER_WARM = paint('metal', 0xb36438);
const IRON_FRAME = paint('metal', 0x2c323b);
const SLATE_STONE = paint('ashlar', 0x3f4752);
const SLATE_DARK = paint('ashlar', 0x292f38);
const VELVET_CRIMSON = paint('silk', 0x6e1f27);
const EMISSIVE_RUNE = 0xffcf5c;
const EMISSIVE_CORE = 0xfff0a6;

const MAT_METAL = 'forged_metal';
const MAT_STONE = 'stone';
const MAT_FABRIC = 'fabric';
const MAT_GLOW = 'emissive_glow';

const pSet = (g, x, y, z, fn, mat = MAT_METAL) => {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= g.dimX || iy < 0 || iy >= g.dimY || iz < 0 || iz >= g.dimZ) return;
  const col = typeof fn === 'function' ? fn(ix, iy, iz) : fn;
  if (!col) return;
  g.set(ix, iy, iz, col, mat);
};

const pBox = (g, x0, y0, z0, x1, y1, z1, fn, mat = MAT_METAL) => {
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
  name: '沉没星仪解封铜盘圣物匣',
  nameEn: 'Sunken Chronograph Unsealing Relic Coffer',
  category: 'prop',
  domain: 'cultures',
  packId: 'pack_c4_clockwork_grand_orrery_foundry',
  scale: VS,
  voxelSizeMeters: VS,
  groundOffsetY: 0,
});

export const spec = Object.freeze({
  id: entryId,
  name: '沉没星仪解封铜盘圣物匣',
  nameEn: 'Sunken Chronograph Unsealing Relic Coffer',
  lore: '打捞自沉没星仪工坊的八角青铜铜绿圣物匣，四角锻铁重足稳座，匣壁嵌有石板符文封印与赤铜齿轮锁舌，顶座托举可旋转的星轨解封铜盘与辉金星标。',
  category: 'prop',
  domain: 'cultures',
  packId: 'pack_c4_clockwork_grand_orrery_foundry',
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  tags: Object.freeze(['clockwork', 'quest_relic', 'chronograph', 'bronze', 'prop', 'p6_hard_voxel']),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: 'chronograph_dial_rotor',
    mode: 'spin',
    axis: Object.freeze([0, 1, 0]),
    amplitude: 0.45,
    cycleSeconds: 8.0,
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({"id":"unseal_chronograph_dial","kind":"control","socket":"c4_cw_quest_unsealing_the_sunken_chronograph_sock_dial","node":"chronograph_dial_rotor","at":[0,0.3,0]}),
  ]),
});

function buildChronographCofferGrid() {
  const g = new VoxelCraftGrid(NX, NY, NZ, { voxelSizeMeters: VS });

  // 1. Four heavy stepped forged-iron & bronze corner feet grounded at y = 0..4
  for (const [fx, fz] of [[6, 6], [42, 6], [6, 42], [42, 42]]) {
    pBox(g, fx, 0, fz, fx + 6, 2, fz + 6, IRON_FRAME, MAT_METAL);
    pBox(g, fx + 1, 3, fz + 1, fx + 5, 4, fz + 5, BRONZE_AGED, MAT_METAL);
  }

  // 2. Octagonal bronze & verdigris-patina relic coffer body (y: 3..25, span x/z: 8..46)
  for (let y = 3; y <= 25; y += 1) {
    for (let z = 8; z <= 46; z += 1) {
      for (let x = 8; x <= 46; x += 1) {
        const dx = Math.abs(x - CX);
        const dz = Math.abs(z - CZ);
        if (dx + dz > 30) continue; // chamfered octagonal corners
        const isEdge = dx >= 18 || dz >= 18 || dx + dz >= 29;
        const isRim = y <= 5 || y >= 23;
        if (isRim) {
          const col = (y === 4 || y === 24) ? BRONZE_BRIGHT : IRON_FRAME;
          pSet(g, x, y, z, col, MAT_METAL);
        } else if (isEdge) {
          // Recessed slate stone rune panel with glowing amber seal line at y = 14
          const isCornerStrut = dx + dz >= 27;
          if (isCornerStrut) {
            pSet(g, x, y, z, (y % 4 === 0) ? COPPER_PATINA : BRONZE_AGED, MAT_METAL);
          } else if (y === 14 && (dx <= 8 || dz <= 8)) {
            pSet(g, x, y, z, EMISSIVE_RUNE, MAT_GLOW);
          } else {
            pSet(g, x, y, z, ((x + y + z) % 5 === 0) ? COPPER_PATINA : SLATE_STONE, MAT_STONE);
          }
        } else if (y <= 7 || y >= 22) {
          pSet(g, x, y, z, y >= 22 ? VELVET_CRIMSON : SLATE_DARK, y >= 22 ? MAT_FABRIC : MAT_STONE);
        }
      }
    }
  }

  // Four cardinal copper seal clasps protruding from sides (y: 11..19)
  for (const [sx, sz, isX] of [[7, CZ, true], [47, CZ, true], [CX, 7, false], [CX, 47, false]]) {
    if (isX) {
      pBox(g, sx - 1, 11, sz - 4, sx + 1, 19, sz + 4, COPPER_WARM, MAT_METAL);
      pBox(g, sx, 13, sz - 2, sx, 17, sz + 2, BRONZE_BRIGHT, MAT_METAL);
    } else {
      pBox(g, sx - 4, 11, sz - 1, sx + 4, 19, sz + 1, COPPER_WARM, MAT_METAL);
      pBox(g, sx - 2, 13, sz, sx + 2, 17, sz, BRONZE_BRIGHT, MAT_METAL);
    }
  }

  // 3. Stepped circular bronze gear-ring bezel & central axle pedestal atop coffer (y: 25..29)
  stampDisc(g, CX, 25, CZ, 16.5, BRONZE_AGED, MAT_METAL);
  stampDisc(g, CX, 26, CZ, 15.5, COPPER_PATINA, MAT_METAL);
  stampDisc(g, CX, 27, CZ, 14.2, BRONZE_BRIGHT, MAT_METAL);
  // Recessed dark slate dial well inside bezel
  stampDisc(g, CX, 27, CZ, 11.5, SLATE_DARK, MAT_STONE);
  // Central brass axle spindle rising into kinetic rotor
  stampDisc(g, CX, 28, CZ, 3.0, BRONZE_BRIGHT, MAT_METAL);
  stampDisc(g, CX, 29, CZ, 2.2, COPPER_WARM, MAT_METAL);

  return g;
}

function buildChronographRotorChild(lodStep) {
  // Local 31 x 14 x 31 rotating celestial bronze astrolabe dial & glowing star-index pips
  const g = new VoxelCraftGrid(31, 14, 31, { voxelSizeMeters: VS });
  const c = 15;

  // Toothed bronze outer astrolabe ring (y = 0..2)
  for (let dz = -14; dz <= 14; dz += 1) {
    for (let dx = -14; dx <= 14; dx += 1) {
      const r = Math.hypot(dx, dz);
      const ang = Math.atan2(dz, dx);
      const tooth = Math.cos(ang * 16) > 0.35 ? 1.1 : 0;
      if (r >= 10.0 && r <= 13.0 + tooth) {
        pBox(g, c + dx, 0, c + dz, c + dx, 2, c + dz, r > 12.2 ? BRONZE_BRIGHT : BRONZE_AGED, MAT_METAL);
      }
      if (r >= 5.0 && r <= 6.5) {
        pBox(g, c + dx, 1, c + dz, c + dx, 2, c + dz, COPPER_WARM, MAT_METAL);
      }
    }
  }
  // Four cardinal spokes & glowing star-index pips
  pBox(g, c - 12, 1, c - 1, c + 12, 2, c + 1, BRONZE_BRIGHT, MAT_METAL);
  pBox(g, c - 1, 1, c - 12, c + 1, 2, c + 12, BRONZE_BRIGHT, MAT_METAL);
  for (const [px, pz] of [[c - 11, c], [c + 11, c], [c, c - 11], [c, c + 11]]) {
    pBox(g, px, 2, pz, px, 4, pz, EMISSIVE_RUNE, MAT_GLOW);
  }
  // Elevated meridian arch spanning across the chronograph dial (y = 2..13)
  for (let i = 0; i <= 32; i += 1) {
    const ang = (i / 32) * Math.PI;
    const ax = c + Math.cos(ang) * 10.5;
    const ay = 2 + Math.sin(ang) * 10.5;
    pBox(g, ax - 1, ay, c, ax + 1, ay + 1, c, i % 4 === 0 ? COPPER_PATINA : BRONZE_BRIGHT, MAT_METAL);
  }
  // Luminous central solar core orb floating at arch center (y = 6..9)
  pBox(g, c - 1, 6, c - 1, c + 1, 8, c + 1, EMISSIVE_CORE, MAT_GLOW);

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
    name: 'chronograph_dial_rotor',
    position: { x: wx(CX), y: wy(28), z: wz(CZ) },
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

  const g = buildChronographCofferGrid();
  ctx?.inspectGrid?.(g, 'root');

  const meshed = g.meshWithBakedAO({
    lodStep,
    aoStrength: 0.88,
    heightGroundShade: 0.05,
    pivotOrigin: 'feet_bottom_center',
  });

  const rootBuffers = meshed.buffers.map((b) => {
    const mk = b.materialKey || b.name || MAT_METAL;
    return { ...b, name: mk, materialKey: mk };
  });

  const rotorChild = buildChronographRotorChild(lodStep);
  const children = [rotorChild];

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
      ...rotorChild.buffers.map((b) => bufferToMeasureNode(b, rotorChild.position.y)),
    ],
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
