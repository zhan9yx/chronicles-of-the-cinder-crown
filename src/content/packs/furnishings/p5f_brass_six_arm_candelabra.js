/**
 * @file src/content/packs/furnishings/p5f_brass_six_arm_candelabra.js
 * Phase 5 Standalone Pure Hard-Voxel Interior Fixture Module:
 * `c1_furn_brass_six_arm_candelabra` - Six-Arm Warm Brass Standing Candelabra (黄铜六臂暖光立式烛台).
 *
 * Pure deterministic hard-surface micro-voxel craft (strictly solid marble, wrought iron, burnished
 * brass, copper, enamel, and sculpted beeswax; zero fluid, cloth, or foliage channels):
 *  - Stepped veined cream-marble & forged-iron tri-claw scrolling floor base grounded cleanly at
 *    Y = 0.0m (`groundOffsetY = 0`, `bufMinY = 0`).
 *  - Lathe-turned multi-tier brass baluster stem accented with copper collars and a central ruby-enamel
 *    knop orb.
 *  - Six symmetric S-scroll radiating brass candle arms plus an elevated central 7th crown sconce,
 *    holding 7 sculpted ivory beeswax taper candles with wax-drip collars and 7 luminous warm-gold
 *    `emissive_glow` flames visible brilliantly from front, back, and side night angles.
 *  - Articulated hanging brass candle snuffer (`brass_candle_snuffer`, `mode: 'oscillate'`,
 *    `axis: [1, 0, 0]`, zero double-offset) suspended from a side stem hook.
 */

import { VoxelCraftGrid } from '../../../core/VoxelCraftKernel.js';
import { paint } from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c1_furn_brass_six_arm_candelabra';

const VS = 0.015;
const NX = 57;
const NY = 126;
const NZ = 57;
const CX = 28;
const CZ = 28;
// Occupied symmetric base spans x: 3..53, z: 3..53 -> exact bbox midpoint = 28.5
const MID = 28.5;

const wx = (gx) => +((gx - MID) * VS).toFixed(4);
const wy = (gy) => +(gy * VS).toFixed(4);
const wz = (gz) => +((gz - MID) * VS).toFixed(4);

// Immediate-evaluated surface paints
const MARBLE_WHITE = paint('ashlar', 0xe2ddd4);
const MARBLE_DARK = paint('ashlar', 0x434852);
const WROUGHT_IRON = paint('metal', 0x2a2e36);
const BRASS_BRIGHT = paint('metal', 0xdcb04a);
const BRASS_AGED = paint('metal', 0x9b742a);
const COPPER_ACCENT = paint('metal', 0xbd6c3e);
const RUBY_KNOP = paint('glaze', 0xa62c38);
const BEESWAX = paint('plaster', 0xf3ead4);
const BEESWAX_DRIP = paint('plaster', 0xe0d0aa);

const EMISSIVE_GLOW_HEX = 0xffd268;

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

const stampCandleWithFlame = (g, cx, baseY, cz, candleH, flameH) => {
  // Fluted brass bobeche drip-pan & copper candle socket
  stampDisc(g, cx, baseY, cz, 3.6, BRASS_AGED, MAT_METAL);
  stampDisc(g, cx, baseY + 1, cz, 4.3, BRASS_BRIGHT, MAT_METAL);
  stampDisc(g, cx, baseY + 2, cz, 2.7, COPPER_ACCENT, MAT_METAL);
  stampDisc(g, cx, baseY + 3, cz, 2.4, BRASS_BRIGHT, MAT_METAL);

  // Melted wax pool inside bobeche
  stampDisc(g, cx, baseY + 2, cz, 3.2, BEESWAX_DRIP, MAT_STONE);

  // Ivory beeswax taper candle body
  for (let dy = 0; dy < candleH; dy += 1) {
    const r = 1.95 - (dy / candleH) * 0.25;
    stampDisc(g, cx, baseY + 3 + dy, cz, r, BEESWAX, MAT_STONE);
  }
  // Sculpted wax drip rivulets along candle sides
  pBox(g, cx + 2, baseY + 3, cz, cx + 2, baseY + 3 + Math.floor(candleH * 0.6), cz, BEESWAX_DRIP, MAT_STONE);
  pBox(g, cx - 2, baseY + 3, cz + 1, cx - 2, baseY + 3 + Math.floor(candleH * 0.45), cz + 1, BEESWAX_DRIP, MAT_STONE);

  // Radiant warm-gold teardrop emissive_glow flame (3x6x3..3x7x3)
  const fy0 = baseY + 3 + candleH;
  for (let dy = 0; dy < flameH; dy += 1) {
    const t = dy / Math.max(1, flameH - 1);
    const fr = t < 0.35 ? 1.55 : Math.max(0.6, 1.55 * (1 - (t - 0.35) / 0.72));
    stampDisc(g, cx, fy0 + dy, cz, fr, EMISSIVE_GLOW_HEX, MAT_GLOW);
  }
};

export const spec = Object.freeze({
  id: entryId,
  name: '黄铜六臂暖光立式烛台',
  nameEn: 'Six-Arm Warm Brass Standing Candelabra',
  lore: '宴会厅与圣殿走廊常用的七烛华贵立式黄铜烛台。白大理石与锻铁三爪卷草底座稳承多节车削宝瓶铜柱与红釉饰球，顶冠放射六支 S 形黄铜卷草烛臂及中央主烛托，七支蜂蜡长烛暖焰辉映，侧挂可摆黄铜灭烛罩。',
  category: 'furnishing',
  domain: 'furnishings',
  packId: 'pack_c1_furnishings_interior_fixtures',
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  signals: Object.freeze(['light']),
  tags: Object.freeze([
    'interior_fixture',
    'lighting',
    'candelabra',
    'brass',
    'warm_glow',
    'phase5_hard_voxel',
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: 'brass_candle_snuffer',
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    amplitude: 0.16,
    cycleSeconds: 3.2,
  }),
]);

export const furnishingMeta = Object.freeze({
  footprintMeters: Object.freeze({ width: 0.76, depth: 0.76, height: 1.89 }),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_candelabra_front',
      role: 'light',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.72 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.48, z: 0.24 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.84 }) }),
    }),
    Object.freeze({
      id: 'sock_snuffer_side',
      role: 'control',
      part: 'brass_candle_snuffer',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.62, y: 0, z: 0.35 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.14, y: 0.90, z: 0.0 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0.72, y: 0, z: 0.42 }) }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'light_candelabra_flames',
      kind: 'light',
      socket: 'sock_candelabra_front',
      at: Object.freeze([0, 1.72, 0]),
    }),
    Object.freeze({
      id: 'control_snuffer_bell',
      kind: 'control',
      socket: 'sock_snuffer_side',
      node: 'brass_candle_snuffer',
      at: Object.freeze([wx(37), wy(53), wz(28)]),
    }),
  ]),
});

function buildCandelabraGrid() {
  const g = new VoxelCraftGrid(NX, NY, NZ, { voxelSizeMeters: VS });

  // 1. Stepped Veined Marble Floor Plinth (y: 0..5, radius 20 -> symmetric within 3..53)
  stampDisc(g, CX, 0, CZ, 20.5, MARBLE_DARK, MAT_STONE);
  stampDisc(g, CX, 1, CZ, 20.0, MARBLE_DARK, MAT_STONE);
  stampDisc(g, CX, 2, CZ, 18.8, MARBLE_WHITE, MAT_STONE);
  stampDisc(g, CX, 3, CZ, 18.2, MARBLE_WHITE, MAT_STONE);
  stampDisc(g, CX, 4, CZ, 16.5, MARBLE_WHITE, MAT_STONE);
  stampDisc(g, CX, 5, CZ, 15.0, MARBLE_DARK, MAT_STONE);

  // 2. Three Forged-Iron & Brass Scrolling Lion-Claw Feet (at 0, 120, 240 deg, grounded at y = 0)
  // Plus symmetric outer iron pad anchors so occupied bbox spans 3..53 cleanly in both X and Z
  for (let i = 0; i < 6; i += 1) {
    const ang = (i / 6) * Math.PI * 2;
    const isMainClaw = i % 2 === 0;
    const maxR = isMainClaw ? 24.0 : 21.5;
    for (let s = 0; s <= 28; s += 1) {
      const t = s / 28;
      const r = 5.0 + t * (maxR - 5.0);
      // Graceful S-scroll arch descending from stem bell (y=17) down to foot pad (y=1)
      const y = 17.0 * (1 - t) + 1.5 * Math.sin(t * Math.PI * 1.35) + 1.0 * t;
      const sx = CX + Math.cos(ang) * r;
      const sz = CZ + Math.sin(ang) * r;
      stampSphere(g, sx, Math.max(1, y), sz, isMainClaw ? 1.8 : 1.3, isMainClaw ? WROUGHT_IRON : BRASS_AGED, MAT_METAL);
    }
    // Grounded brass paw-ball foot resting solidly at y = 0..2
    const fx = CX + Math.cos(ang) * maxR;
    const fz = CZ + Math.sin(ang) * maxR;
    stampSphere(g, fx, 1.5, fz, isMainClaw ? 2.1 : 1.6, BRASS_BRIGHT, MAT_METAL);
    stampDisc(g, Math.round(fx), 0, Math.round(fz), isMainClaw ? 2.0 : 1.5, WROUGHT_IRON, MAT_METAL);
  }
  // Explicit symmetric bounding anchors at cardinal extremes (x=3,53 and z=3,53) tied into plinth/feet
  for (const [ax, az] of [[3, CZ], [53, CZ], [CX, 3], [CX, 53]]) {
    pBox(g, ax - 1, 0, az - 1, ax + 1, 1, az + 1, WROUGHT_IRON, MAT_METAL);
  }
  // Connect cardinal anchors cleanly into marble plinth
  pBox(g, 3, 0, CZ - 1, 10, 2, CZ + 1, WROUGHT_IRON, MAT_METAL);
  pBox(g, 46, 0, CZ - 1, 53, 2, CZ + 1, WROUGHT_IRON, MAT_METAL);
  pBox(g, CX - 1, 0, 3, CX + 1, 2, 10, WROUGHT_IRON, MAT_METAL);
  pBox(g, CX - 1, 0, 46, CX + 1, 2, 53, WROUGHT_IRON, MAT_METAL);

  // 3. Turned Multi-Tier Brass Baluster Stem (y: 6..94)
  for (let y = 6; y <= 94; y += 1) {
    let r = 3.0;
    let fn = BRASS_BRIGHT;
    if (y <= 18) {
      // Lower acanthus bell tapering from r=12 -> r=3.5
      const t = (y - 6) / 12;
      r = 12.0 * (1 - t) + 3.5 * t + Math.sin(t * Math.PI) * 1.4;
      fn = y % 3 === 0 ? BRASS_AGED : BRASS_BRIGHT;
    } else if (y >= 19 && y <= 24) {
      r = 4.6 - Math.abs(y - 21.5) * 0.5;
      fn = COPPER_ACCENT;
    } else if (y >= 25 && y <= 46) {
      // Lower slender baluster urn
      const t = (y - 25) / 21;
      r = 2.6 + Math.sin(t * Math.PI) * 2.4;
      fn = y % 4 === 0 ? BRASS_AGED : BRASS_BRIGHT;
    } else if (y >= 47 && y <= 51) {
      r = 4.8 - Math.abs(y - 49) * 0.6;
      fn = COPPER_ACCENT;
    } else if (y >= 52 && y <= 60) {
      // Central Ruby-Enamel Jeweled Knop Orb
      const dy = y - 56;
      r = Math.sqrt(Math.max(4, 24 - dy * dy * 1.2));
      fn = Math.abs(dy) <= 2 ? RUBY_KNOP : BRASS_BRIGHT;
    } else if (y >= 61 && y <= 65) {
      r = 4.5 - Math.abs(y - 63) * 0.6;
      fn = COPPER_ACCENT;
    } else if (y >= 66 && y <= 84) {
      // Upper fluted brass shaft rising to arm crown hub
      const t = (y - 66) / 18;
      r = 2.6 + Math.sin(t * Math.PI) * 1.8;
      fn = BRASS_BRIGHT;
    } else {
      // Upper crown finial chalice (y: 85..94)
      const t = (y - 85) / 9;
      r = 5.4 * (1 - Math.abs(t - 0.35)) + 1.8;
      fn = y === 88 || y === 92 ? COPPER_ACCENT : BRASS_BRIGHT;
    }
    stampDisc(g, CX, y, CZ, r, fn, fn === RUBY_KNOP ? MAT_STONE : MAT_METAL);
  }

  // Side brass hook bracket at y = 66..68 extending +X to x = 37 for kinetic `brass_candle_snuffer`
  pBox(g, CX + 2, 66, CZ, 38, 67, CZ, BRASS_AGED, MAT_METAL);
  pBox(g, 37, 65, CZ, 38, 66, CZ, BRASS_BRIGHT, MAT_METAL);

  // 4. Six Symmetric S-Scroll Radiating Brass Candle Arms (every 60 degrees, y: 77..95, r: 4..21)
  for (let i = 0; i < 6; i += 1) {
    const ang = (i / 6) * Math.PI * 2 + Math.PI / 6;
    const steps = 36;
    for (let s = 0; s <= steps; s += 1) {
      const t = s / steps;
      const r = 3.5 + t * 17.5;
      // S-curve: dips gently down from hub (y=84) to y=77.5, then sweeps gracefully up to y=95
      const y = 84.0 - Math.sin(t * Math.PI) * 7.5 + t * t * 11.0;
      const ax = CX + Math.cos(ang) * r;
      const az = CZ + Math.sin(ang) * r;
      stampSphere(g, ax, y, az, 1.35, s % 5 === 0 ? BRASS_AGED : BRASS_BRIGHT, MAT_METAL);
    }
    // Small decorative lower scroll volute curl under each arm
    const vx = CX + Math.cos(ang) * 11.0;
    const vz = CZ + Math.sin(ang) * 11.0;
    stampSphere(g, vx, 75.5, vz, 1.6, COPPER_ACCENT, MAT_METAL);

    // Outer candle bobeche, beeswax taper (height 14), and radiant emissive_glow flame (height 6)
    const endX = Math.round(CX + Math.cos(ang) * 21.0);
    const endZ = Math.round(CZ + Math.sin(ang) * 21.0);
    stampCandleWithFlame(g, endX, 95, endZ, 14, 6);
  }

  // 5. Elevated Central 7th Main Candle & Tall Crown Flame (y: 95..125)
  stampCandleWithFlame(g, CX, 95, CZ, 20, 7);

  return g;
}

function buildSnufferChild(lodStep) {
  // Local grid 7 x 14 x 7 (VS = 0.015m -> 0.105m x 0.21m x 0.105m), localMinY = 0
  // Placed at { x: wx(37), y: wy(53), z: wz(28) } -> world Y spans 0.795m .. 1.005m (meets hook at y=66 -> 0.99m)
  const g = new VoxelCraftGrid(7, 14, 7, { voxelSizeMeters: VS });
  // Conical brass snuffer bell (y: 0..5)
  stampDisc(g, 3, 0, 3, 2.8, BRASS_BRIGHT, MAT_METAL);
  stampDisc(g, 3, 1, 3, 2.4, BRASS_BRIGHT, MAT_METAL);
  stampDisc(g, 3, 2, 3, 2.0, BRASS_AGED, MAT_METAL);
  stampDisc(g, 3, 3, 3, 1.6, BRASS_BRIGHT, MAT_METAL);
  stampDisc(g, 3, 4, 3, 1.2, COPPER_ACCENT, MAT_METAL);
  // Vertical brass stem & top suspension ring (y: 5..13)
  pBox(g, 3, 5, 3, 3, 12, 3, BRASS_AGED, MAT_METAL);
  pBox(g, 2, 12, 3, 4, 13, 3, BRASS_BRIGHT, MAT_METAL);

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
    name: 'brass_candle_snuffer',
    position: { x: wx(37), y: wy(53), z: wz(28) },
    pivot: [0, 0, 0],
    rotation: { x: 0, y: 0, z: 0 },
    buffers,
    stats: meshed.stats,
    children: [],
  };
}

export function build(id = entryId, ctx = {}) {
  const lod = Number(ctx?.lodLevel ?? ctx?.lod ?? 0);
  const lodStep = lod >= 1 ? 2 : 1;

  const g = buildCandelabraGrid();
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

  const children = [buildSnufferChild(lodStep)];

  const object3D = {
    isObject3D: true,
    type: 'Group',
    name: `${id}_p5_root`,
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
    spec,
    furnishingMeta,
    atomicSpec,
    kineticParts,
    object3D,
    dispose() {},
  };
}

export default {
  entryId,
  spec,
  furnishingMeta,
  atomicSpec,
  kineticParts,
  build,
};
