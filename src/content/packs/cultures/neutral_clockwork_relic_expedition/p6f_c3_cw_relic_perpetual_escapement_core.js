/**
 * @file src/content/packs/cultures/neutral_clockwork_relic_expedition/p6f_c3_cw_relic_perpetual_escapement_core.js
 * Session 5 Phase 6 Standalone Hard-Voxel Prop Module:
 * `c3_cw_relic_perpetual_escapement_core` - Perpetual Escapement Mainspring Core Relic Instrument (永动擒纵发条核心圣物仪).
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c3_cw_relic_perpetual_escapement_core';

const VS = 0.012;
const NX = 53;
const NY = 66;
const NZ = 53;
const CX = 26;
const CZ = 26;
const MID = NX / 2;

const wx = (gx) => +((gx - MID) * VS).toFixed(4);
const wy = (gy) => +(gy * VS).toFixed(4);
const wz = (gz) => +((gz - MID) * VS).toFixed(4);

// Immediate-evaluated surface paints
const BASALT_DARK = paint('ashlar', 0x2f333b);
const SLATE_MID = paint('ashlar', 0x4c525e);
const IRON_FRAME = paint('metal', 0x353b45);
const BLUED_STEEL = paint('metal', 0x385073);
const BRASS_BRIGHT = paint('metal', 0xdfb44c);
const BRASS_AGED = paint('metal', 0x9c7628);
const COPPER_COIL = paint('metal', 0xc26c3b);
const COPPER_DARK = paint('metal', 0x824424);
const RUBY_JEWEL = paint('glaze', 0xb82438);
const EMERALD_DIAL = paint('glaze', 0x2d7a5e);
const IVORY_SCALE = paint('plaster', 0xebe4d1);

const EMISSIVE_CHRONO_HEX = 0xffcc52;
const EMISSIVE_CORE_HEX = 0xffe89c;

const MAT_STONE = 'stone';
const MAT_METAL = 'forged_metal';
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

const stampRing = (g, cx, y, cz, rOut, rIn, fn, mat = MAT_METAL) => {
  const rr = Math.ceil(rOut);
  for (let dz = -rr; dz <= rr; dz += 1) {
    for (let dx = -rr; dx <= rr; dx += 1) {
      const d = Math.hypot(dx, dz);
      if (d <= rOut && d >= rIn) {
        pSet(g, cx + dx, y, cz + dz, fn, mat);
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
  name: '永动擒纵发条核心圣物仪',
  nameEn: 'Perpetual Escapement Mainspring Core Relic Instrument',
  category: 'prop',
  domain: 'cultures',
  packId: 'pack_c3_neutral_clockwork_relic_expedition',
  scale: VS,
  voxelSizeMeters: VS,
  groundOffsetY: 0,
});

export const spec = Object.freeze({
  id: entryId,
  name: '永动擒纵发条核心圣物仪',
  nameEn: 'Perpetual Escapement Mainspring Core Relic Instrument',
  lore: '发条远征队回收的古代精密永动擒纵圣物仪。玄武岩八角基座配四柱锻铁铜拱骨架，内置烤蓝钢主发条鼓、红宝石轴承、发光琥珀时序棱核以及持续运转的黄铜摆轮与擒纵叉。',
  category: 'prop',
  domain: 'cultures',
  packId: 'pack_c3_neutral_clockwork_relic_expedition',
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  signals: Object.freeze(['relic', 'clockwork', 'light']),
  tags: Object.freeze([
    'prop',
    'relic',
    'clockwork',
    'escapement',
    'brass',
    'perpetual_core',
    'phase6_hard_voxel',
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: 'escapement_balance_wheel',
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    speed: 1.8,
  }),
  Object.freeze({
    node: 'anchor_pendulum_fork',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    amplitude: 0.20,
    cycleSeconds: 1.4,
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({"id":"sock_c3_cw_relic_perpetual_escapement_core_front","role":"interact","approachLocal":{"position":{"x":0,"y":0,"z":0.95}},"contactLocal":{"position":{"x":0,"y":0,"z":0.55}},"exitLocal":{"position":{"x":0,"y":0,"z":1.05}}}),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({"id":"light_chrono_core","kind":"light","socket":"sock_c3_cw_relic_perpetual_escapement_core_front","at":[-0.006,0.408,-0.006]}),
    Object.freeze({"id":"control_escapement_wheel","kind":"control","socket":"sock_c3_cw_relic_perpetual_escapement_core_front","node":"escapement_balance_wheel","at":[-0.006,0.3,-0.006]}),
  ]),
});

function buildEscapementCoreGrid() {
  const g = new VoxelCraftGrid(NX, NY, NZ, { voxelSizeMeters: VS });

  // 1. Octagonal Basalt Pedestal & 4 Bolted Brass Leveling Feet (y = 0..6)
  for (let i = 0; i < 4; i += 1) {
    const ang = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const fx = Math.round(CX + Math.cos(ang) * 21);
    const fz = Math.round(CZ + Math.sin(ang) * 21);
    stampDisc(g, fx, 0, fz, 3.2, BRASS_AGED, MAT_METAL);
    stampDisc(g, fx, 1, fz, 2.8, BRASS_BRIGHT, MAT_METAL);
    stampDisc(g, fx, 2, fz, 2.4, IRON_FRAME, MAT_METAL);
  }
  stampDisc(g, CX, 0, CZ, 19.5, BASALT_DARK, MAT_STONE);
  stampDisc(g, CX, 1, CZ, 19.0, BASALT_DARK, MAT_STONE);
  stampDisc(g, CX, 2, CZ, 18.2, SLATE_MID, MAT_STONE);
  stampDisc(g, CX, 3, CZ, 17.5, SLATE_MID, MAT_STONE);
  stampRing(g, CX, 4, CZ, 17.8, 15.5, COPPER_COIL, MAT_METAL);
  stampDisc(g, CX, 4, CZ, 15.4, BASALT_DARK, MAT_STONE);
  stampDisc(g, CX, 5, CZ, 15.8, IRON_FRAME, MAT_METAL);
  // Engraved ivory degree dial ring on pedestal deck (y = 6)
  stampRing(g, CX, 6, CZ, 15.2, 12.2, (x, y, z) => {
    const ang = Math.atan2(z - CZ, x - CX);
    const tick = Math.abs(Math.sin(ang * 12));
    return tick > 0.92 ? BRASS_BRIGHT(x, y, z) : IVORY_SCALE(x, y, z);
  }, MAT_STONE);
  stampDisc(g, CX, 6, CZ, 12.0, IRON_FRAME, MAT_METAL);

  // 2. Coiled Blued-Steel Mainspring Barrel & Copper Power Conduit (y = 7..19)
  for (let y = 7; y <= 18; y += 1) {
    const r = y === 7 || y === 18 ? 10.6 : 9.4;
    const fn = y === 7 || y === 18
      ? BRASS_BRIGHT
      : ((y % 3 === 0) ? COPPER_COIL : BLUED_STEEL);
    stampDisc(g, CX, y, CZ, r, fn, MAT_METAL);
  }
  // Ruby jewel bearing collar atop mainspring barrel (y = 19..21)
  stampDisc(g, CX, 19, CZ, 6.2, BRASS_AGED, MAT_METAL);
  stampRing(g, CX, 20, CZ, 5.2, 2.8, RUBY_JEWEL, MAT_STONE);
  stampDisc(g, CX, 20, CZ, 2.7, BRASS_BRIGHT, MAT_METAL);

  // 3. Central Vertical Brass & Blued-Steel Arbor Shaft (y = 21..56)
  for (let y = 21; y <= 55; y += 1) {
    const r = (y >= 29 && y <= 39) ? 1.4 : 2.0;
    stampDisc(g, CX, y, CZ, r, y % 4 === 0 ? BRASS_BRIGHT : BLUED_STEEL, MAT_METAL);
  }

  // 4. Radiant Amber-Gold Emissive Chrono-Core Prism (y = 30..38)
  for (let dy = -4; dy <= 4; dy += 1) {
    const r = 4.6 - Math.abs(dy) * 0.85;
    const col = Math.abs(dy) <= 1 ? EMISSIVE_CORE_HEX : EMISSIVE_CHRONO_HEX;
    stampDisc(g, CX, 34 + dy, CZ, r, col, MAT_GLOW);
  }
  // Equatorial brass gimbal retaining ring around the glowing core (y = 33..35)
  stampRing(g, CX, 34, CZ, 7.8, 6.2, BRASS_BRIGHT, MAT_METAL);
  for (let i = 0; i < 4; i += 1) {
    const ang = (i / 4) * Math.PI * 2;
    const rx = Math.round(CX + Math.cos(ang) * 7.2);
    const rz = Math.round(CZ + Math.sin(ang) * 7.2);
    stampSphere(g, rx, 34, rz, 1.4, RUBY_JEWEL, MAT_STONE);
  }

  // 5. Four Arched Cathedral Buttress Pillars (y = 6..56)
  for (let i = 0; i < 4; i += 1) {
    const ang = (i / 4) * Math.PI * 2 + Math.PI / 4;
    for (let s = 0; s <= 48; s += 1) {
      const t = s / 48;
      const y = 6 + t * 50;
      const r = 16.5 - Math.sin(t * Math.PI * 0.5) * 3.0 - (t > 0.72 ? (t - 0.72) * 34 : 0);
      const px = CX + Math.cos(ang) * Math.max(4.5, r);
      const pz = CZ + Math.sin(ang) * Math.max(4.5, r);
      const fn = s % 6 === 0 ? BRASS_BRIGHT : (s % 3 === 0 ? COPPER_DARK : IRON_FRAME);
      stampSphere(g, px, y, pz, t < 0.15 || t > 0.85 ? 2.1 : 1.65, fn, MAT_METAL);
    }
    // Side emerald pressure-gauge dial inset on each pillar base
    const gx = Math.round(CX + Math.cos(ang) * 14.5);
    const gz = Math.round(CZ + Math.sin(ang) * 14.5);
    stampSphere(g, gx, 14, gz, 2.0, EMERALD_DIAL, MAT_STONE);
  }

  // 6. Upper Escapement Crown Ring, Domed Cap & Spire Finial (y = 53..65)
  stampRing(g, CX, 53, CZ, 12.2, 8.6, BRASS_AGED, MAT_METAL);
  stampRing(g, CX, 54, CZ, 12.6, 8.4, BRASS_BRIGHT, MAT_METAL);
  stampRing(g, CX, 55, CZ, 11.2, 7.6, IRON_FRAME, MAT_METAL);
  for (let y = 56; y <= 60; y += 1) {
    const t = (y - 56) / 4;
    const r = 8.4 * (1 - t * 0.65);
    stampDisc(g, CX, y, CZ, r, y === 58 ? COPPER_COIL : BRASS_BRIGHT, MAT_METAL);
  }
  stampSphere(g, CX, 62, CZ, 2.2, RUBY_JEWEL, MAT_STONE);
  pBox(g, CX, 63, CZ, CX, 65, CZ, BRASS_BRIGHT, MAT_METAL);

  return g;
}

function buildBalanceWheelChild(lodStep) {
  // Spoked toothed brass balance wheel (25 x 4 x 25), placed at { x: wx(CX), y: wy(24), z: wz(CZ) }
  const g = new VoxelCraftGrid(25, 4, 25, { voxelSizeMeters: VS });
  const c = 12;
  // Outer toothed gear rim
  stampRing(g, c, 1, c, 10.6, 8.6, BRASS_BRIGHT, MAT_METAL);
  stampRing(g, c, 2, c, 10.6, 8.6, BRASS_AGED, MAT_METAL);
  for (let i = 0; i < 16; i += 1) {
    const ang = (i / 16) * Math.PI * 2;
    const tx = Math.round(c + Math.cos(ang) * 11.4);
    const tz = Math.round(c + Math.sin(ang) * 11.4);
    pBox(g, tx, 1, tz, tx, 2, tz, BRASS_BRIGHT, MAT_METAL);
  }
  // Four spoked arms + central ruby-jeweled hub
  pBox(g, c - 9, 1, c, c + 9, 2, c, COPPER_COIL, MAT_METAL);
  pBox(g, c, 1, c - 9, c, 2, c + 9, COPPER_COIL, MAT_METAL);
  stampDisc(g, c, 0, c, 3.0, BRASS_AGED, MAT_METAL);
  stampDisc(g, c, 1, c, 3.2, BRASS_BRIGHT, MAT_METAL);
  stampDisc(g, c, 2, c, 3.2, BRASS_BRIGHT, MAT_METAL);
  stampDisc(g, c, 3, c, 2.0, RUBY_JEWEL, MAT_STONE);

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
    name: 'escapement_balance_wheel',
    position: { x: wx(CX), y: wy(24), z: wz(CZ) },
    pivot: [0, 0, 0],
    rotation: { x: 0, y: 0, z: 0 },
    buffers,
    stats: meshed.stats,
    children: [],
  };
}

function buildAnchorForkChild(lodStep) {
  // Oscillating escapement anchor fork (15 x 11 x 5), placed at { x: wx(CX), y: wy(42), z: wz(CZ) }
  const g = new VoxelCraftGrid(15, 11, 5, { voxelSizeMeters: VS });
  const cx = 7;
  const cz = 2;
  // Upper crown pivot collar
  stampDisc(g, cx, 9, cz, 2.0, BRASS_BRIGHT, MAT_METAL);
  stampDisc(g, cx, 10, cz, 1.5, RUBY_JEWEL, MAT_STONE);
  // Twin curved escapement pallets extending down & outward
  for (let dy = 0; dy <= 8; dy += 1) {
    const spread = Math.round((8 - dy) * 0.65);
    pBox(g, cx - spread, dy, cz, cx - spread + 1, dy, cz, dy <= 1 ? RUBY_JEWEL : BRASS_BRIGHT, dy <= 1 ? MAT_STONE : MAT_METAL);
    pBox(g, cx + spread - 1, dy, cz, cx + spread, dy, cz, dy <= 1 ? RUBY_JEWEL : BRASS_BRIGHT, dy <= 1 ? MAT_STONE : MAT_METAL);
  }
  pBox(g, cx - 2, 5, cz, cx + 2, 6, cz, COPPER_COIL, MAT_METAL);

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
    name: 'anchor_pendulum_fork',
    position: { x: wx(CX), y: wy(42), z: wz(CZ) },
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
  const isObj = idOrCtx && typeof idOrCtx === 'object';
  const id = isObj ? entryId : (idOrCtx || entryId);
  const ctx = isObj ? idOrCtx : (maybeCtx || {});
  const lodLevel = Number(ctx?.lodLevel ?? ctx?.lod ?? 0);
  const lodStep = lodLevel >= 1 ? 2 : 1;

  const g = buildEscapementCoreGrid();
  ctx?.inspectGrid?.(g, 'root');

  const meshed = g.meshWithBakedAO({
    lodStep,
    aoStrength: 0.90,
    heightGroundShade: 0.05,
    pivotOrigin: 'feet_bottom_center',
  });

  const rootBuffers = meshed.buffers.map((b) => {
    const mk = b.materialKey || b.name || MAT_METAL;
    return { ...b, name: mk, materialKey: mk };
  });

  const children = [
    buildBalanceWheelChild(lodStep),
    buildAnchorForkChild(lodStep),
  ];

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
