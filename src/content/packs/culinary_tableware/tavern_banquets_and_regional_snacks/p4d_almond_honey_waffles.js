/**
 * @file src/content/packs/culinary_tableware/tavern_banquets_and_regional_snacks/p4d_almond_honey_waffles.js
 * Session 5 Phase 4 (Wave P4F10 / Seat neon03) standalone Culinary V3.2 module:
 * `c11_snk_almond_honey_waffles` (pack_c11_tavern_banquets_and_regional_snacks).
 *
 * Sculpted Almond Honey Waffles (`杏仁蜂蜜华夫饼` / `Almond Honey Waffles`):
 * - Warm glazed stoneware dessert plate with a strictly flat foot ring grounded
 *   at y = 0 (`glazed_ceramic`), holding two staggered golden-baked waffles
 *   with crisp caramelized grid pockets (`matte_voxel`).
 * - Drizzled with glossy amber translucent honey pooling in the grid pockets
 *   and cascading down the waffle edges (`translucent_crystal`), garnished with
 *   toasted almond slivers, a velvety vanilla cream scoop, and two fresh mint
 *   leaves, accompanied by a miniature glazed honey ramekin and a forged metal
 *   dessert fork (`metallic_forged`).
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, lathe, strand, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c11_snk_almond_honey_waffles';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c11_tavern_banquets_and_regional_snacks';
export const VOXEL_SIZE = 0.006;

const VS = VOXEL_SIZE;
const GRID_W = 54;
const GRID_H = 22;
const GRID_D = 48;
const CX = 24;
const CZ = 24;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '杏仁蜂蜜华夫饼',
  nameEn: 'Almond Honey Waffles',
  category: 'small_prop',
  subCategory: 'culinary_pastry',
  voxelSizeMeters: VOXEL_SIZE,
  thermal: Object.freeze({ state: 'warm', foodSurfaceY: 0.066 }),
  serving: Object.freeze({ portions: 2, style: 'pastry_plate' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['pastry', 'waffle', 'plate', 'snack', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.32, 0.12, 0.28]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.32, 0.12, 0.28]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([]),
});

export const kineticParts = Object.freeze([]);

function hash2D(x, z, seed) {
  let h = ((x * 374761393) ^ (z * 668265263) ^ (seed * 1442695041)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/**
 * Stamps the warm glazed stoneware dessert plate with a strictly flat grounded
 * foot ring at gy = 0 (bounds.min.y === 0 across both LOD0 and LOD1).
 */
function buildGlazedPlate(g, pal, isLod1) {
  // Flat grounded foot ring at gy = 0..1 (solid 2-vox base stability)
  for (let dz = -16; dz <= 16; dz += 1) {
    for (let dx = -16; dx <= 16; dx += 1) {
      const r = Math.hypot(dx, dz);
      if (r >= 10.2 && r <= 14.8) {
        const x = CX + dx;
        const z = CZ + dz;
        g.set(x, 0, z, pal.plateFoot(x, 0, z), 'glazed_ceramic');
      }
    }
  }

  // Smooth lathed plate belly and central floor (gy = 1..2)
  lathe(
    g,
    CX,
    CZ,
    [
      [1, 16.8],
      [2, 19.6],
    ],
    pal.plateGlaze,
    'glazed_ceramic',
  );

  // Flared stoneware rim (gy = 3..4) with warm ochre glazed lip
  for (let dz = -22; dz <= 22; dz += 1) {
    for (let dx = -22; dx <= 22; dx += 1) {
      const r = Math.hypot(dx, dz);
      if (r < 17.0 || r > 21.6) continue;
      const x = CX + dx;
      const z = CZ + dz;
      const isOuter = r >= 20.4;
      g.set(x, 3, z, isOuter ? pal.plateRim(x, 3, z) : pal.plateGlaze(x, 3, z), 'glazed_ceramic');
      if (r >= 19.4) {
        g.set(x, 4, z, isOuter ? pal.plateRim(x, 4, z) : pal.plateWarm(x, 4, z), 'glazed_ceramic');
      }
    }
  }

  // Subtle decorative inner glaze ring in LOD0
  if (!isLod1) {
    for (let dz = -18; dz <= 18; dz += 1) {
      for (let dx = -18; dx <= 18; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r >= 16.8 && r <= 17.6) {
          g.set(CX + dx, 2, CZ + dz, pal.plateRim(CX + dx, 2, CZ + dz), 'glazed_ceramic');
        }
      }
    }
  }
}

/**
 * Sculpts a single golden-baked Belgian waffle with crisp caramel grid pockets
 * and amber translucent honey pooling inside the top pockets.
 */
function buildWaffleDisc(g, cx, cz, yBase, angleRad, radius, pal, isLod1, withHoneyPools) {
  const ca = Math.cos(angleRad);
  const sa = Math.sin(angleRad);
  const span = Math.ceil(radius) + 1;

  for (let dz = -span; dz <= span; dz += 1) {
    for (let dx = -span; dx <= span; dx += 1) {
      const u = dx * ca + dz * sa;
      const v = -dx * sa + dz * ca;
      // Soft rounded-circle Belgian waffle perimeter with gentle scalloped iron rim
      const r = Math.hypot(u, v);
      const theta = Math.atan2(v, u);
      const rimWave = 0.35 * Math.cos(12 * theta);
      if (r > radius + rimWave) continue;

      const x = Math.round(cx + dx);
      const z = Math.round(cz + dz);
      if (x < 1 || x >= GRID_W - 1 || z < 1 || z >= GRID_D - 1) continue;

      // Waffle grid ribs every 4 voxels in local (u, v) space
      const gu = ((Math.round(u) % 4) + 4) % 4;
      const gv = ((Math.round(v) % 4) + 4) % 4;
      const isPocket = r < radius - 1.4 && (gu === 1 || gu === 2) && (gv === 1 || gv === 2);
      const isEdge = r >= radius - 1.3;

      // Solid golden waffle base layers (yBase .. yBase + 1)
      g.set(x, yBase, z, pal.waffleDeep(x, yBase, z), 'matte_voxel');
      g.set(x, yBase + 1, z, isPocket ? pal.waffleCaramel(x, yBase + 1, z) : pal.waffleGolden(x, yBase + 1, z), 'matte_voxel');

      // Raised crisp waffle lattice ridges (yBase + 2 .. yBase + 3) vs recessed pockets
      if (!isPocket) {
        g.set(x, yBase + 2, z, isEdge ? pal.waffleCaramel(x, yBase + 2, z) : pal.waffleGolden(x, yBase + 2, z), 'matte_voxel');
        if (!isEdge) {
          g.set(x, yBase + 3, z, pal.waffleCrisp(x, yBase + 3, z), 'matte_voxel');
        }
      } else if (withHoneyPools) {
        // Glossy translucent amber honey pooling inside the crisp waffle pockets
        const hCol = ((x + z) % 2 === 0) ? pal.honeyBright(x, yBase + 2, z) : pal.honeyAmber(x, yBase + 2, z);
        g.set(x, yBase + 2, z, hCol, 'translucent_crystal');
      }
    }
  }
}

/**
 * Streams glossy translucent amber honey ribbons across the upper waffle and
 * cascading down the waffle stack onto the glazed plate.
 */
function buildHoneyDrizzle(g, pal, isLod1) {
  const drizzlePaths = isLod1
    ? [
        [
          [CX - 3, 11, CZ - 2],
          [CX + 2, 11, CZ + 2],
          [CX + 8, 10, CZ + 6],
          [CX + 11, 7, CZ + 8],
          [CX + 12, 3, CZ + 9],
        ],
        [
          [CX + 4, 11, CZ - 3],
          [CX - 2, 11, CZ + 4],
          [CX - 7, 9, CZ + 8],
          [CX - 9, 5, CZ + 10],
          [CX - 10, 3, CZ + 11],
        ],
      ]
    : [
        [
          [CX - 4, 11, CZ - 3],
          [CX + 1, 11, CZ + 1],
          [CX + 6, 11, CZ + 4],
          [CX + 10, 9, CZ + 7],
          [CX + 12, 6, CZ + 8],
          [CX + 13, 3, CZ + 9],
        ],
        [
          [CX + 5, 11, CZ - 4],
          [CX + 1, 11, CZ + 0],
          [CX - 4, 11, CZ + 5],
          [CX - 8, 9, CZ + 8],
          [CX - 10, 5, CZ + 10],
          [CX - 11, 3, CZ + 11],
        ],
        [
          [CX - 1, 11, CZ - 5],
          [CX - 5, 11, CZ - 1],
          [CX - 9, 8, CZ + 2],
          [CX - 12, 4, CZ + 3],
        ],
        [
          [CX + 3, 11, CZ + 3],
          [CX + 8, 11, CZ - 1],
          [CX + 11, 8, CZ - 4],
          [CX + 13, 3, CZ - 5],
        ],
      ];

  for (const pts of drizzlePaths) {
    for (let i = 0; i < pts.length - 1; i += 1) {
      const [x0, y0, z0] = pts[i];
      const [x1, y1, z1] = pts[i + 1];
      const steps = 8;
      for (let s = 0; s <= steps; s += 1) {
        const t = s / steps;
        const gx = Math.round(x0 + (x1 - x0) * t);
        const gy = Math.round(y0 + (y1 - y0) * t);
        const gz = Math.round(z0 + (z1 - z0) * t);
        g.set(gx, gy, gz, pal.honeyBright(gx, gy, gz), 'translucent_crystal');
        if (!isLod1 && s % 2 === 0) {
          g.set(gx + 1, gy, gz, pal.honeyAmber(gx + 1, gy, gz), 'translucent_crystal');
        }
      }
    }
  }

  // Glossy pooled honey puddle at the foot of the waffle stack on plate floor (gy = 3)
  for (let dz = -14; dz <= 14; dz += 1) {
    for (let dx = -14; dx <= 14; dx += 1) {
      const r = Math.hypot(dx, dz);
      if (r < 10.6 || r > 13.8) continue;
      const ang = Math.atan2(dz, dx);
      if (Math.sin(ang * 3 + 0.6) > 0.45) {
        g.set(CX + dx, 3, CZ + dz, pal.honeyDeep(CX + dx, 3, CZ + dz), 'translucent_crystal');
      }
    }
  }
}

/**
 * Scatters crisp toasted almond slivers across the honey-glazed top waffle.
 */
function buildToastedAlmonds(g, pal, isLod1) {
  const almonds = isLod1
    ? [
        [CX - 6, 11, CZ - 4, 0.4],
        [CX + 6, 11, CZ - 3, 1.3],
        [CX - 5, 11, CZ + 6, 2.2],
        [CX + 5, 11, CZ + 6, -0.7],
        [CX + 1, 11, CZ - 7, 0.9],
        [CX + 8, 11, CZ + 2, 1.8],
      ]
    : [
        [CX - 6, 11, CZ - 4, 0.4],
        [CX + 6, 11, CZ - 3, 1.3],
        [CX - 5, 11, CZ + 6, 2.2],
        [CX + 5, 11, CZ + 6, -0.7],
        [CX + 1, 11, CZ - 7, 0.9],
        [CX + 8, 11, CZ + 2, 1.8],
        [CX - 8, 11, CZ + 1, -0.3],
        [CX - 1, 11, CZ + 8, 0.6],
        [CX + 4, 11, CZ - 6, 2.5],
        [CX - 4, 11, CZ - 7, 1.1],
        [CX + 7, 11, CZ + 5, 0.2],
        [CX - 7, 11, CZ + 4, -1.1],
      ];

  for (const [ax, ay, az, ang] of almonds) {
    const ca = Math.cos(ang);
    const sa = Math.sin(ang);
    for (let u = -1; u <= 2; u += 1) {
      for (let v = -1; v <= 1; v += 1) {
        if (Math.abs(u) === 2 && Math.abs(v) === 1) continue;
        const gx = Math.round(ax + u * ca - v * sa);
        const gz = Math.round(az + u * sa + v * ca);
        const isEdge = Math.abs(v) === 1 || u === 2 || u === -1;
        g.set(gx, ay, gz, isEdge ? pal.almondToast(gx, ay, gz) : pal.almondCore(gx, ay, gz), 'matte_voxel');
      }
    }
  }
}

/**
 * Sculpts a velvety whipped cream scoop atop the stacked waffles with two
 * bright fresh mint leaves tucked beside it.
 */
function buildCreamScoopAndMint(g, pal, isLod1) {
  const scx = CX + 1;
  const scz = CZ + 0.5;
  // Plump vanilla cream scoop (gy = 11..15)
  g.ellipsoid(scx, 12.6, scz, 4.0, 2.6, 4.0, pal.creamBase);
  g.ellipsoid(scx, 14.0, scz, 2.8, 1.6, 2.8, pal.creamBright);
  // Subtle cream swirl ridges
  if (!isLod1) {
    for (let deg = 0; deg < 360; deg += 30) {
      const rad = (deg * Math.PI) / 180;
      const sx = Math.round(scx + Math.cos(rad) * 3.1);
      const sz = Math.round(scz + Math.sin(rad) * 3.1);
      g.set(sx, 13, sz, deg % 60 === 0 ? pal.creamBright(sx, 13, sz) : pal.creamShadow(sx, 13, sz), 'matte_voxel');
    }
    // Delicate amber honey droplet crowning the cream scoop
    g.set(Math.round(scx), 16, Math.round(scz), pal.honeyBright(scx, 16, scz), 'translucent_crystal');
  }

  // Two fresh bright-green mint leaves tucked into the cream scoop side
  const leaves = [
    { angle: -0.55, len: 5.2, width: 1.9, baseY: 13.8, archH: 2.0 },
    { angle: -1.65, len: 4.8, width: 1.8, baseY: 14.0, archH: 2.1 },
  ];
  for (const leaf of leaves) {
    const ca = Math.cos(leaf.angle);
    const sa = Math.sin(leaf.angle);
    const nx = -sa;
    const nz = ca;
    const steps = isLod1 ? 5 : 9;
    for (let s = 1; s <= steps; s += 1) {
      const t = s / steps;
      const dist = 1.6 + t * leaf.len;
      const yMid = leaf.baseY + Math.sin(t * Math.PI) * leaf.archH;
      const halfW = leaf.width * Math.sin(Math.pow(t, 0.75) * Math.PI);
      const wSpan = Math.ceil(halfW);
      for (let w = -wSpan; w <= wSpan; w += 1) {
        if (Math.abs(w) > halfW + 0.15) continue;
        const gx = Math.round(scx + ca * dist + nx * w);
        const gz = Math.round(scz + sa * dist + nz * w);
        const gy = Math.round(yMid + Math.abs(w) * 0.25);
        if (gy >= GRID_H) continue;
        const col = w === 0 ? pal.mintDark(gx, gy, gz) : (t > 0.5 ? pal.mintBright(gx, gy, gz) : pal.mintMid(gx, gy, gz));
        g.set(gx, gy, gz, col, 'matte_voxel');
      }
    }
  }
}

/**
 * Sculpts a miniature glazed ceramic honey ramekin on the front-left side and
 * a forged metal dessert fork resting neatly alongside the right edge of the plate.
 */
function buildSideRamekinAndFork(g, pal, isLod1) {
  // 1. Miniature glazed honey ramekin grounded flush at gy = 0 (left-front corner of setting)
  const rx = 7;
  const rz = 9;
  for (let y = 0; y <= 7; y += 1) {
    const rOut = y === 0 ? 3.8 : (y <= 5 ? 4.4 : 4.7);
    const rIn = y <= 1 ? 0 : 3.2;
    for (let dz = -5; dz <= 5; dz += 1) {
      for (let dx = -5; dx <= 5; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d > rOut) continue;
        const gx = rx + dx;
        const gz = rz + dz;
        if (d >= rIn) {
          const col = y === 7 ? pal.plateRim(gx, y, gz) : pal.plateGlaze(gx, y, gz);
          g.set(gx, y, gz, col, 'glazed_ceramic');
        } else if (y >= 2 && y <= 6) {
          // Liquid translucent amber honey filling the ramekin
          const hCol = y === 6 ? pal.honeyBright(gx, y, gz) : pal.honeyAmber(gx, y, gz);
          g.set(gx, y, gz, hCol, 'translucent_crystal');
        }
      }
    }
  }

  // 2. Forged silver-gold dessert fork resting flat on the table right of the plate (`metallic_forged`, gy = 0..1)
  const fx = 49;
  // Tapered handle (z = 11..28)
  for (let z = 11; z <= 28; z += 1) {
    const halfW = z >= 23 ? 1 : 0;
    for (let dx = -halfW; dx <= halfW; dx += 1) {
      const gx = fx + dx;
      g.set(gx, 0, z, pal.forkDark(gx, 0, z), 'metallic_forged');
      g.set(gx, 1, z, pal.forkSilver(gx, 1, z), 'metallic_forged');
    }
  }
  // Fork neck & shoulder (z = 29..31)
  for (let z = 29; z <= 31; z += 1) {
    for (let dx = -1; dx <= 1; dx += 1) {
      g.set(fx + dx, 0, z, pal.forkDark(fx + dx, 0, z), 'metallic_forged');
      g.set(fx + dx, 1, z, pal.forkSilver(fx + dx, 1, z), 'metallic_forged');
    }
  }
  // 3 slender dessert fork tines (z = 32..37)
  const tineOffsets = isLod1 ? [-1, 1] : [-2, 0, 2];
  for (const dx of tineOffsets) {
    for (let z = 32; z <= 37; z += 1) {
      const gx = Math.min(GRID_W - 2, fx + dx);
      g.set(gx, 1, z, pal.forkSilver(gx, 1, z), 'metallic_forged');
    }
  }
}

export function build(id = ASSET_ID, ctx = {}) {
  const lodLevel = Number(ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1 ? 1 : 0;
  const isLod1 = lodLevel >= 1;
  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  const pal = {
    plateGlaze: paint('glaze', 0xf5efe2),
    plateWarm: paint('glaze', 0xe8dec9),
    plateFoot: paint('glaze', 0xd9cdb5),
    plateRim: paint('glaze', 0xc49552),

    waffleGolden: paint('plaster', 0xd99b43),
    waffleCrisp: paint('plaster', 0xe8b55d),
    waffleCaramel: paint('plaster', 0xa66221),
    waffleDeep: paint('plaster', 0x874c18),

    honeyAmber: paint('glaze', 0xe69516),
    honeyBright: paint('glaze', 0xffbf33),
    honeyDeep: paint('glaze', 0xb86a0b),

    almondCore: paint('plaster', 0xf0e3c8),
    almondToast: paint('plaster', 0xb88446),

    creamBase: paint('silk', 0xf5e9d2),
    creamBright: paint('silk', 0xfffaf0),
    creamShadow: paint('silk', 0xe0cda9),

    mintDark: paint('silk', 0x1e6632),
    mintMid: paint('silk', 0x33964c),
    mintBright: paint('silk', 0x62c76e),

    forkSilver: paint('metal', 0xd4dce6),
    forkDark: paint('metal', 0x9aa6b5),
  };

  // 1. Warm glazed stoneware dessert plate grounded flush at gy = 0
  buildGlazedPlate(g, pal, isLod1);

  // 2. Two staggered golden-baked waffles with crisp caramelized grid pockets & honey pools
  buildWaffleDisc(g, CX - 1.0, CZ - 0.5, 3, 0.08, 11.4, pal, isLod1, false);
  buildWaffleDisc(g, CX + 1.2, CZ + 0.8, 7, 0.36, 11.0, pal, isLod1, true);

  // 3. Glossy translucent amber honey drizzle & cascades
  buildHoneyDrizzle(g, pal, isLod1);

  // 4. Scattered toasted almond slivers
  buildToastedAlmonds(g, pal, isLod1);

  // 5. Whipped vanilla cream scoop & two fresh mint leaves
  buildCreamScoopAndMint(g, pal, isLod1);

  // 6. Miniature glazed honey ramekin & forged metal dessert fork
  buildSideRamekinAndFork(g, pal, isLod1);

  const handle = finish(id, g, { ...ctx, lodLevel }, {
    spec,
    atomicSpec,
    groundOffsetY: 0,
    kineticParts: [],
  });
  handle.spec = spec;
  handle.atomicSpec = atomicSpec;
  handle.furnishingMeta = furnishingMeta;
  handle.groundOffsetY = 0;
  handle.lodLevel = lodLevel;
  handle.kineticParts = [];
  return handle;
}

export function buildVisual(ctx = {}) {
  return build(ASSET_ID, ctx);
}

export function createInstance(ctx = {}) {
  return buildVisual(ctx);
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.162, y: 0, z: -0.144 }),
  max: Object.freeze({ x: 0.162, y: 0.114, z: 0.144 }),
});

const COLLIDERS = Object.freeze([
  Object.freeze({
    id: `col_${ASSET_ID}`,
    kind: 'aabb',
    layerMask: 2,
    isTrigger: false,
    ownerId: ASSET_ID,
    floorId: 0,
    revision: 1,
    tag: 'prop_tableware',
    bounds: DEFAULT_BOUNDS,
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  itemId: ASSET_ID,
  entryId: ASSET_ID,
  packId: PACK_ID,
  name: '杏仁蜂蜜华夫饼',
  nameEn: 'Almond Honey Waffles',
  lore: '精致釉面陶盘盛装两片焦糖格纹金黄华夫饼，表面浇淋琥珀色半透明蜂蜜光泽层，缀以烤杏仁片、香草奶油球与两片鲜嫩薄荷叶，盘侧配有迷你蜂蜜盅与锻钢甜点叉。',
  category: 'small_prop',
  domain: 'culinary_tableware',
  craftTier: MASTER,
  tags: Object.freeze(['culinary', 'tableware', 'snack', 'pastry', 'waffle', 'tavern_banquet']),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  bounds: DEFAULT_BOUNDS,
  colliders: COLLIDERS,
  budget: Object.freeze({
    category: 'small_prop',
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: 64,
    declaredPrimitives: 4,
    maxVertices: 40000,
    declaredVertices: 24000,
    maxDrawCalls: 4,
    declaredDrawCalls: 4,
    sharedMaterialKeys: Object.freeze(['matte_voxel', 'glazed_ceramic', 'translucent_crystal', 'metallic_forged']),
    instanced: true,
    voxelSizeMeters: VOXEL_SIZE,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads']),
  }),
  spec,
  atomicSpec,
  furnishingMeta,
  kineticParts,
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
