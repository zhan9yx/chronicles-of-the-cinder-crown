/**
 * @file src/content/packs/flora/rare_crops_orchards_and_crafts/p6f_c9_har_thermostat_wine_cask.js
 * Phase 6 Standalone Deterministic Hard-Voxel Prop Module:
 * `c9_har_thermostat_wine_cask` - Copper-Hooped Thermostat Oak Wine Cask (铜箍恒温橡木酿酒桶).
 *
 * Pure hard-voxel craft (coopered oak staves, dark timber cradle, burnished copper thermal hoops,
 * brass manifold pipe, red-enamel spigot handle, and ivory thermostat dial; zero three imports):
 *  - Heavy mortised dark-oak cradle chocks grounded solidly at Y = 0.0m (`groundOffsetY = 0`).
 *  - Horizontal bilge-curved coopered oak wine cask with recessed barrel heads and stave seams.
 *  - Six gleaming copper & brass thermal-regulating hoops joined by a dorsal copper heat-exchange
 *    manifold, brass pressure-relief finial, and front brass tap spigot.
 *  - Articulated brass temperature-gauge needle (`thermostat_dial_needle`, `mode: 'oscillate'`).
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_har_thermostat_wine_cask';

const VS = 0.014;
const NX = 69;
const NY = 78;
const NZ = 79;
const CX = 34;
const CY = 42;
const CZ = 38;
const MID_X = 34.5;
const MID_Z = 39.5;

const wx = (gx) => +((gx - MID_X) * VS).toFixed(4);
const wy = (gy) => +(gy * VS).toFixed(4);
const wz = (gz) => +((gz - MID_Z) * VS).toFixed(4);

// Immediate-evaluated surface paints
const OAK_STAVE = paint('timber', 0x8f5b34);
const OAK_LIGHT = paint('timber', 0xa97246);
const OAK_SEAM = paint('timber', 0x5d391f);
const CRADLE_DARK = paint('timber', 0x452b19);
const COPPER_HOOP = paint('metal', 0xc8723e);
const COPPER_DARK = paint('metal', 0x914c26);
const BRASS_BRIGHT = paint('metal', 0xe0b54c);
const BRASS_AGED = paint('metal', 0x9f792c);
const IRON_BOLT = paint('metal', 0x333840);
const ENAMEL_RED = paint('glaze', 0xb22a2e);
const DIAL_IVORY = paint('plaster', 0xf0e8d4);
const AMBER_GLOW_HEX = 0xffae42;

const MAT_WOOD = 'wood';
const MAT_METAL = 'forged_metal';
const MAT_STONE = 'stone';
const MAT_GLOW = 'emissive_glow';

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
  name: '铜箍恒温橡木酿酒桶',
  nameEn: 'Copper-Hooped Thermostat Oak Wine Cask',
  category: 'prop',
  domain: 'flora',
  packId: 'pack_c9_rare_crops_orchards_and_crafts',
  scale: VS,
  voxelSizeMeters: VS,
  groundOffsetY: 0,
});

export const spec = Object.freeze({
  id: entryId,
  name: '铜箍恒温橡木酿酒桶',
  nameEn: 'Copper-Hooped Thermostat Oak Wine Cask',
  lore: '酒庄珍酿工坊特制的恒温发酵橡木桶。厚实榫卯暗橡木架托稳圆鼓桶身，六道导热紫铜箍经桶顶黄铜恒温总管串联，前端装有红釉手轮黄铜龙头与可摆动恒温表盘指针。',
  category: 'prop',
  domain: 'flora',
  packId: 'pack_c9_rare_crops_orchards_and_crafts',
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  signals: Object.freeze(['craft', 'ferment']),
  tags: Object.freeze([
    'prop',
    'winery',
    'cask',
    'copper_hoop',
    'thermostat',
    'phase6_hard_voxel',
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: 'thermostat_dial_needle',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    amplitude: 0.35,
    cycleSeconds: 4.0,
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({"id":"sock_c9_har_thermostat_wine_cask_front","role":"interact","approachLocal":{"position":{"x":0,"y":0,"z":0.95}},"contactLocal":{"position":{"x":0,"y":0,"z":0.55}},"exitLocal":{"position":{"x":0,"y":0,"z":1.05}}}),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({"id":"tap_wine_spigot","kind":"control","socket":"sock_c9_har_thermostat_wine_cask_front","at":[-0.007,0.406,0.497]}),
    Object.freeze({"id":"gauge_thermostat_dial","kind":"control","socket":"sock_c9_har_thermostat_wine_cask_front","node":"thermostat_dial_needle","at":[-0.007,0.7,0.427]}),
  ]),
});

function buildWineCaskGrid() {
  const g = new VoxelCraftGrid(NX, NY, NZ, { voxelSizeMeters: VS });

  // 1. Sturdy Mortised Dark-Oak Cradle Frame grounded cleanly at y = 0..22
  // Longitudinal side skids (x: 11..17 and 51..57, z: 12..66)
  pBox(g, 11, 0, 12, 17, 6, 66, CRADLE_DARK, MAT_WOOD);
  pBox(g, 51, 0, 12, 57, 6, 66, CRADLE_DARK, MAT_WOOD);
  // Transverse lower stretcher beams with iron corner bolts
  pBox(g, 11, 0, 16, 57, 5, 22, CRADLE_DARK, MAT_WOOD);
  pBox(g, 11, 0, 54, 57, 5, 60, CRADLE_DARK, MAT_WOOD);
  for (const bx of [13, 55]) {
    for (const bz of [19, 57]) {
      pBox(g, bx, 2, bz, bx, 4, bz, IRON_BOLT, MAT_METAL);
    }
  }
  // Curved cradle saddle chocks supporting the barrel belly at z = 17..23 and z = 53..59
  for (const [z0, z1] of [[17, 23], [53, 59]]) {
    for (let x = 11; x <= 57; x += 1) {
      const dx = Math.abs(x - CX);
      const topY = Math.min(28, Math.round(14 + (dx * dx) * 0.025));
      pBox(g, x, 6, z0, x, topY, z1, (xx, yy, zz) =>
        (yy === topY ? OAK_SEAM(xx, yy, zz) : CRADLE_DARK(xx, yy, zz)),
        MAT_WOOD,
      );
    }
  }

  // 2. Horizontal Bilge-Curved Coopered Oak Wine Cask (z: 8..68, center y = 42)
  const hoopZs = [12, 22, 32, 44, 54, 64];
  for (let z = 8; z <= 68; z += 1) {
    const u = (z - CZ) / 30;
    const outerR = 23.6 - u * u * 4.2;
    const isEndRim = z <= 10 || z >= 66;
    const isHoop = hoopZs.some((hz) => Math.abs(z - hz) <= 1);
    const isHeadFace = z === 11 || z === 65;

    for (let y = 17; y <= 67; y += 1) {
      for (let x = 9; x <= 59; x += 1) {
        const dx = x - CX;
        const dy = y - CY;
        const d = Math.hypot(dx, dy);

        if (isHeadFace) {
          // Recessed coopered oak barrel head planks with vertical seams
          if (d <= outerR - 1.2) {
            const isPlankSeam = Math.abs(dx) % 5 === 0;
            pSet(g, x, y, z, isPlankSeam ? OAK_SEAM : OAK_LIGHT, MAT_WOOD);
          }
          continue;
        }

        if (isEndRim) {
          // Projecting chime rim around recessed barrel heads
          if (d <= outerR && d >= outerR - 2.3) {
            pSet(g, x, y, z, OAK_SEAM, MAT_WOOD);
          }
          continue;
        }

        // Hollow interior cavity saves vertex budget while keeping a thick 2.6-voxel solid wall
        if (d > outerR + (isHoop ? 0.9 : 0) || d < outerR - 2.6) continue;

        if (isHoop && d >= outerR - 0.5) {
          const isRivet = Math.abs(dy) <= 1 && Math.abs(dx) > outerR - 2;
          pSet(g, x, y, z, isRivet ? BRASS_BRIGHT : (Math.abs(z - CZ) < 10 ? COPPER_HOOP : COPPER_DARK), MAT_METAL);
        } else {
          // Radial stave grooves around barrel circumference
          const ang = Math.atan2(dy, dx);
          const staveIdx = Math.floor(((ang + Math.PI) / (Math.PI * 2)) * 20);
          const isSeam = Math.abs((((ang + Math.PI) / (Math.PI * 2)) * 20) - staveIdx - 0.5) > 0.41;
          const fn = isSeam ? OAK_SEAM : (staveIdx % 2 === 0 ? OAK_STAVE : OAK_LIGHT);
          pSet(g, x, y, z, fn, MAT_WOOD);
        }
      }
    }
  }

  // 3. Dorsal Copper Thermal-Regulator Manifold Pipe & Brass Relief Dome (y: 65..76)
  pBox(g, CX - 2, 66, 12, CX + 2, 69, 64, COPPER_HOOP, MAT_METAL);
  for (const hz of hoopZs) {
    pBox(g, CX - 3, 64, hz - 1, CX + 3, 70, hz + 1, BRASS_AGED, MAT_METAL);
  }
  // Central brass thermal regulator dome & amber sight-glass glow
  stampSphere(g, CX, 72, CZ, 4.2, BRASS_BRIGHT, MAT_METAL);
  pBox(g, CX - 1, 71, CZ - 4, CX + 1, 73, CZ + 4, AMBER_GLOW_HEX, MAT_GLOW);
  pBox(g, CX - 1, 75, CZ - 1, CX + 1, 77, CZ + 1, COPPER_DARK, MAT_METAL);

  // 4. Front Brass Tap Spigot with Red-Enamel Valve Handle (z: 66..76, y: 27..35)
  pBox(g, CX - 2, 29, 65, CX + 2, 33, 69, BRASS_AGED, MAT_METAL);
  pBox(g, CX - 1, 30, 69, CX + 1, 32, 75, BRASS_BRIGHT, MAT_METAL);
  pBox(g, CX - 1, 26, 73, CX + 1, 30, 75, BRASS_BRIGHT, MAT_METAL);
  // Red-enamel cross valve handle atop spigot
  pBox(g, CX - 3, 33, 71, CX + 3, 35, 72, ENAMEL_RED, MAT_STONE);
  pBox(g, CX, 32, 71, CX, 35, 72, BRASS_BRIGHT, MAT_METAL);

  // 5. Front Upper Brass Thermostat Dial Housing (z: 66..69, center y = 50)
  for (let dy = -5; dy <= 5; dy += 1) {
    for (let dx = -5; dx <= 5; dx += 1) {
      const d = Math.hypot(dx, dy);
      if (d <= 5.2 && d >= 3.8) {
        pBox(g, CX + dx, 50 + dy, 66, CX + dx, 50 + dy, 69, BRASS_BRIGHT, MAT_METAL);
      } else if (d < 3.8) {
        pBox(g, CX + dx, 50 + dy, 66, CX + dx, 50 + dy, 68, DIAL_IVORY, MAT_STONE);
      }
    }
  }
  // Dial tick accents
  pSet(g, CX, 53, 68, ENAMEL_RED, MAT_STONE);
  pSet(g, CX - 3, 50, 68, IRON_BOLT, MAT_METAL);
  pSet(g, CX + 3, 50, 68, IRON_BOLT, MAT_METAL);

  return g;
}

function buildDialNeedleChild(lodStep) {
  // Local grid 5 x 7 x 3 rotating needle pinned at dial center
  const g = new VoxelCraftGrid(5, 7, 3, { voxelSizeMeters: VS });
  pBox(g, 2, 2, 1, 2, 6, 1, ENAMEL_RED, MAT_STONE);
  pBox(g, 1, 2, 1, 3, 3, 2, BRASS_BRIGHT, MAT_METAL);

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
    name: 'thermostat_dial_needle',
    position: { x: wx(CX), y: wy(48), z: wz(70) },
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

  const g = buildWineCaskGrid();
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

  const children = [buildDialNeedleChild(lodStep)];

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
