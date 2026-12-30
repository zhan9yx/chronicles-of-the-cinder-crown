/**
 * @file src/content/packs/wardrobe/signature_relics_and_garments/p6f_c9_sig_relic_tidal_silver_watch.js
 * Session 5 Overnight Track C (Wave P6F05):
 * `c9_sig_relic_tidal_silver_watch` - Tidal Mithril Twin-Dial Pocket Watch Display Stand (潮汐秘银双表盘怀表展示座).
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_sig_relic_tidal_silver_watch';

const VS = 0.008;
const NX = 52;
const NY = 48;
const NZ = 36;
const MID_X = NX / 2;
const MID_Z = NZ / 2;

const wx = (gx) => +((gx - MID_X) * VS).toFixed(4);
const wy = (gy) => +(gy * VS).toFixed(4);
const wz = (gz) => +((gz - MID_Z) * VS).toFixed(4);

// Immediate-evaluated surface paints
const WALNUT_BASE = paint('timber', 0x3e2518);
const WALNUT_TRIM = paint('timber', 0x5c3926);
const VELVET_PLUM = paint('silk', 0x521d32);
const VELVET_DEEP = paint('silk', 0x381222);
const MITHRIL_BRIGHT = paint('metal', 0xd6dee8);
const MITHRIL_MID = paint('metal', 0x9aa6b5);
const MITHRIL_DARK = paint('metal', 0x596473);
const GOLD_ACCENT = paint('metal', 0xe2b84f);
const COPPER_GEAR = paint('metal', 0xbd6e3c);
const ENAMEL_IVORY = paint('plaster', 0xf3ecdc);
const ENAMEL_SLATE = paint('ashlar', 0x394452);
const OBSIDIAN_PLINTH = paint('ashlar', 0x262930);
const EMISSIVE_MOON = 0xffe07d;

const MAT_WOOD = 'wood';
const MAT_METAL = 'forged_metal';
const MAT_STONE = 'stone';
const MAT_FABRIC = 'fabric';
const MAT_CERAMIC = 'ceramic';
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
  name: '潮汐秘银双表盘怀表展示座',
  nameEn: 'Tidal Veinsilver Twin-Dial Pocket Watch Stand',
  category: 'prop',
  domain: 'wardrobe',
  packId: 'pack_c9_signature_relics_and_garments',
  scale: VS,
  voxelSizeMeters: VS,
  groundOffsetY: 0,
});

export const spec = Object.freeze({
  id: entryId,
  name: '潮汐秘银双表盘怀表展示座',
  nameEn: 'Tidal Veinsilver Twin-Dial Pocket Watch Stand',
  lore: '航海家珍藏的秘银双表盘潮汐怀表，陈列于黑曜石与胡桃木紫绒展座上：左盘为象牙珐琅时计，右盘为朔望潮汐月相盘，鎏金指针与新月微光交映，侧挂可摆秘银表链坠。',
  category: 'prop',
  domain: 'wardrobe',
  packId: 'pack_c9_signature_relics_and_garments',
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  tags: Object.freeze(['relic', 'pocket_watch', 'mithril', 'tidal', 'prop', 'p6_hard_voxel']),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: 'tidal_watch_fob',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    amplitude: 0.14,
    cycleSeconds: 3.6,
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({"id":"inspect_tidal_watch","kind":"control","socket":"c9_sig_relic_tidal_silver_watch_sock_exhibit_pedestal","node":"tidal_watch_fob","at":[0.128,0.16,0]}),
  ]),
});

function buildWatchStandGrid() {
  const g = new VoxelCraftGrid(NX, NY, NZ, { voxelSizeMeters: VS });

  // 1. Stepped obsidian & walnut display plinth grounded flush at y = 0..7
  pBox(g, 4, 0, 6, 47, 2, 30, OBSIDIAN_PLINTH, MAT_STONE);
  pBox(g, 6, 3, 8, 45, 5, 28, WALNUT_BASE, MAT_WOOD);
  pBox(g, 8, 6, 10, 43, 7, 26, WALNUT_TRIM, MAT_WOOD);
  // Deep plum velvet cushion pad recessed on plinth top (y = 7..8)
  pBox(g, 10, 7, 12, 41, 8, 24, VELVET_PLUM, MAT_FABRIC);
  pBox(g, 12, 8, 14, 39, 8, 22, VELVET_DEEP, MAT_FABRIC);
  // Four mithril corner claw feet at y = 0..3
  for (const fx of [4, 45]) {
    for (const fz of [6, 28]) {
      pBox(g, fx, 0, fz, fx + 2, 3, fz + 2, MITHRIL_BRIGHT, MAT_METAL);
    }
  }
  // Gold front nameplate plaque on z = 30
  pBox(g, 20, 3, 28, 31, 5, 29, GOLD_ACCENT, MAT_METAL);

  // 2. Arched mithril cradle stand rising from rear plinth to support twin-dial watch
  pBox(g, 24, 8, 12, 27, 20, 15, MITHRIL_DARK, MAT_METAL);
  pBox(g, 22, 8, 11, 29, 11, 16, MITHRIL_MID, MAT_METAL);
  // Side hook arm on +X for hanging kinetic fob chain
  pBox(g, 27, 28, 16, 42, 29, 18, MITHRIL_MID, MAT_METAL);
  pBox(g, 41, 26, 16, 42, 29, 18, GOLD_ACCENT, MAT_METAL);

  // 3. Twin-dial open mithril pocket watch (left clock dial cx=17, right tide dial cx=34, cy=24, z=16..22)
  const dials = [
    { cx: 17, isTide: false },
    { cx: 34, isTide: true },
  ];
  for (const { cx, isTide } of dials) {
    const cy = 24;
    for (let dy = -10; dy <= 10; dy += 1) {
      for (let dx = -10; dx <= 10; dx += 1) {
        const r = Math.hypot(dx, dy);
        if (r > 10.2) continue;
        // Back engraved mithril case (z = 16..18)
        if (r <= 10.2) {
          const backCol = r > 8.6 ? MITHRIL_BRIGHT : MITHRIL_MID;
          pBox(g, cx + dx, cy + dy, 16, cx + dx, cy + dy, 18, backCol, MAT_METAL);
        }
        // Raised outer silver & gold bezel ring (z = 19..21)
        if (r >= 8.2) {
          const bezelCol = r >= 9.3 ? GOLD_ACCENT : MITHRIL_BRIGHT;
          pBox(g, cx + dx, cy + dy, 19, cx + dx, cy + dy, 21, bezelCol, MAT_METAL);
        } else {
          // Recessed dial face (z = 19..20)
          if (!isTide) {
            // Left dial: ivory enamel timepiece with cardinal gold ticks
            const isTick = r >= 6.4 && (Math.abs(dx) <= 0.6 || Math.abs(dy) <= 0.6);
            pSet(g, cx + dx, cy + dy, 19, isTick ? GOLD_ACCENT : ENAMEL_IVORY, isTick ? MAT_METAL : MAT_CERAMIC);
          } else {
            // Right dial: deep slate lunar-tide dial with glowing crescent moon phase
            const isMoon = Math.hypot(dx - 2, dy - 2) <= 2.6 && Math.hypot(dx - 3.6, dy - 2.6) >= 1.8;
            const isCopperArc = r >= 5.8 && r <= 7.2 && dy < 0;
            if (isMoon) {
              pSet(g, cx + dx, cy + dy, 20, EMISSIVE_MOON, MAT_GLOW);
            } else if (isCopperArc) {
              pSet(g, cx + dx, cy + dy, 19, COPPER_GEAR, MAT_METAL);
            } else {
              pSet(g, cx + dx, cy + dy, 19, ENAMEL_SLATE, MAT_STONE);
            }
          }
        }
      }
    }
    // Center hands & gold pivot pin (z = 20..21)
    pSet(g, cx, cy, 21, GOLD_ACCENT, MAT_METAL);
    if (!isTide) {
      for (let k = 1; k <= 6; k += 1) pSet(g, cx, cy + k, 20, MITHRIL_DARK, MAT_METAL);
      for (let k = 1; k <= 5; k += 1) pSet(g, cx + k, cy - Math.round(k * 0.5), 20, GOLD_ACCENT, MAT_METAL);
    } else {
      for (let k = 1; k <= 6; k += 1) pSet(g, cx - Math.round(k * 0.7), cy - Math.round(k * 0.7), 20, GOLD_ACCENT, MAT_METAL);
    }
  }

  // Central gold bridge hinge uniting the two watch cases (x = 24..27, y = 21..27, z = 16..20)
  pBox(g, 24, 21, 16, 27, 27, 20, GOLD_ACCENT, MAT_METAL);
  pBox(g, 25, 22, 17, 26, 26, 21, COPPER_GEAR, MAT_METAL);

  // Top ornate winding crown stem & bow ring above the bridge (y = 28..42)
  pBox(g, 24, 28, 17, 27, 34, 20, MITHRIL_BRIGHT, MAT_METAL);
  stampSphere(g, 25.5, 35.5, 18.5, 2.5, GOLD_ACCENT, MAT_METAL);
  for (let a = 0; a < 20; a += 1) {
    const ang = (a / 20) * Math.PI * 2;
    const rx = 25.5 + Math.cos(ang) * 4.2;
    const ry = 39.5 + Math.sin(ang) * 3.8;
    pSet(g, rx, ry, 18, MITHRIL_BRIGHT, MAT_METAL);
    pSet(g, rx, ry, 19, MITHRIL_MID, MAT_METAL);
  }

  return g;
}

function buildFobChild(lodStep) {
  // Local 7 x 14 x 5 hanging silver fob chain & glowing crescent charm
  const g = new VoxelCraftGrid(7, 14, 5, { voxelSizeMeters: VS });
  // Vertical linked silver chain (y = 5..13)
  for (let y = 5; y <= 13; y += 1) {
    pSet(g, 3, y, 2, y % 2 === 0 ? MITHRIL_BRIGHT : MITHRIL_MID, MAT_METAL);
    if (y % 2 === 0) pSet(g, 2, y, 2, MITHRIL_DARK, MAT_METAL);
    else pSet(g, 4, y, 2, MITHRIL_DARK, MAT_METAL);
  }
  // Crescent moon & gold bezel medallion at bottom (y = 0..5)
  for (let dy = 0; dy <= 5; dy += 1) {
    for (let dx = 1; dx <= 5; dx += 1) {
      const r = Math.hypot(dx - 3, dy - 2.5);
      if (r <= 2.4) {
        const isCrescent = Math.hypot(dx - 2.3, dy - 2.5) <= 1.5;
        pSet(g, dx, dy, 2, isCrescent ? EMISSIVE_MOON : GOLD_ACCENT, isCrescent ? MAT_GLOW : MAT_METAL);
      }
    }
  }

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
    name: 'tidal_watch_fob',
    position: { x: wx(42), y: wy(13), z: wz(17) },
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

  const g = buildWatchStandGrid();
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

  const fobChild = buildFobChild(lodStep);
  const children = [fobChild];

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
      ...fobChild.buffers.map((b) => bufferToMeasureNode(b, fobChild.position.y)),
    ],
  };

  const allNodes = [object3D, ...(object3D?.children ?? [])];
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
    lod,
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
