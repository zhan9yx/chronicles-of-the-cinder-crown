/**
 * @file src/content/packs/culinary_tableware/tavern_banquets_and_regional_snacks/p4d_sauerkraut_sausage_skillet.js
 * Session 5 Phase 4 (Wave P4F17 / Seat neon03) standalone Culinary V3.2 module:
 * `c11_snk_sauerkraut_sausage_skillet` (pack_c11_tavern_banquets_and_regional_snacks).
 *
 * Sculpted Sauerkraut & Sausage Skillet (`酸菜烤肠平底铁锅` / `Sauerkraut & Sausage Skillet`):
 * - Slatted oak trivet grounded flush at y = 0 across both LOD0 and LOD1
 *   (semantic culinary/tableware materials), supporting a heavy seasoned cast-iron skillet with dual
 *   pour spouts, helper tab, and long hanging handle (`metallic_forged`).
 * - Heaped bed of pale golden-ivory shredded sauerkraut flecked with caraway
 *   seeds, topped with two curved char-striped bratwurst sausages, glazed
 *   caramelized onion rings, and light rising translucent steam wisps.
 * - Accompanied on the side by a tiny glazed stoneware ramekin holding a
 *   dollop of coarse-grain yellow mustard (`glazed_ceramic` + semantic culinary/tableware materials).
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c11_snk_sauerkraut_sausage_skillet';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c11_tavern_banquets_and_regional_snacks';
export const VOXEL_SIZE = 0.006;

const VS = VOXEL_SIZE;
const GRID_W = 64;
const GRID_H = 22;
const GRID_D = 46;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '酸菜烤肠平底铁锅',
  nameEn: 'Sauerkraut & Sausage Skillet',
  category: 'small_prop',
  subCategory: 'culinary_skillet',
  voxelSizeMeters: VOXEL_SIZE,
  thermal: Object.freeze({ state: 'hot', foodSurfaceY: 0.078 }),
  serving: Object.freeze({ portions: 2, style: 'cast_iron_skillet' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['skillet', 'sausage', 'sauerkraut', 'tavern_meal', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.38, 0.13, 0.27]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.38, 0.13, 0.27]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([]),
});

export const kineticParts = Object.freeze([]);

/**
 * Sculpts the round oak trivet grounded strictly flush at gy = 0..1 under the
 * cast-iron skillet (semantic culinary/tableware materials).
 */
function buildOakTrivet(g, pal, isLod1) {
  const cx = 24;
  const cz = 22;
  for (let z = 5; z <= 39; z += 1) {
    for (let x = 7; x <= 41; x += 1) {
      const r = Math.hypot(x - cx, z - cz);
      if (r > 16.8) continue;
      const isGroove = !isLod1 && r < 14.5 && (z % 4 === 0);
      g.set(x, 0, z, pal.oakDeep(x, 0, z), 'timber_oak');
      if (!isGroove) {
        const col = r >= 15.2 ? pal.oakEdge(x, 1, z) : pal.oakMain(x, 1, z);
        g.set(x, 1, z, col, 'matte_organic');
      }
    }
  }
}

/**
 * Sculpts the heavy seasoned cast-iron skillet with flared walls, dual pour
 * spouts, helper tab on -X, and long handle with hanging eye on +X
 * (`metallic_forged`).
 */
function buildCastIronSkillet(g, pal) {
  const cx = 24;
  const cz = 22;

  // 1. Thick skillet floor & flared circular wall (gy = 2..8)
  for (let y = 2; y <= 8; y += 1) {
    const rOut = y <= 3 ? 15.0 : (15.0 + (y - 3) * 0.2);
    const rIn = y <= 3 ? 0 : (13.6 + (y - 3) * 0.15);
    for (let z = 5; z <= 39; z += 1) {
      for (let x = 7; x <= 41; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const r = Math.hypot(dx, dz);
        // Subtle pour spouts flaring out at -Z and +Z along x = cx-2..cx+2
        const isSpout = y >= 6 && Math.abs(dx) <= 2 && Math.abs(dz) >= 15 && Math.abs(dz) <= 17;
        if (!isSpout && (r > rOut || r < rIn)) continue;
        const isRim = y === 8;
        const col = isRim ? pal.ironRim(x, y, z) : (y <= 3 ? pal.ironDeep(x, y, z) : pal.ironBody(x, y, z));
        g.set(x, y, z, col, 'metallic_forged');
      }
    }
  }

  // 2. Helper tab handle on -X (x = 5..8, z = 19..25, gy = 6..7)
  for (let x = 5; x <= 8; x += 1) {
    for (let z = 19; z <= 25; z += 1) {
      if (x === 5 && (z === 19 || z === 25)) continue;
      if (x === 6 && z >= 21 && z <= 23) continue; // Finger slot
      g.set(x, 6, z, pal.ironDeep(x, 6, z), 'metallic_forged');
      g.set(x, 7, z, pal.ironRim(x, 7, z), 'metallic_forged');
    }
  }

  // 3. Long cast-iron handle extending along +X (x = 40..60, z = 20..24, gy = 6..8)
  for (let x = 40; x <= 60; x += 1) {
    const yBase = x >= 47 ? 7 : 6;
    const zHalf = x >= 55 ? 2 : (x <= 42 ? 2 : 1);
    for (let dz = -zHalf; dz <= zHalf; dz += 1) {
      const gz = cz + dz;
      // Rounded tip and tear-drop hanging hole near end
      if (x === 60 && Math.abs(dz) === 2) continue;
      if (x >= 56 && x <= 58 && dz === 0) continue;
      g.set(x, yBase, gz, pal.ironBody(x, yBase, gz), 'metallic_forged');
      g.set(x, yBase + 1, gz, pal.ironRim(x, yBase + 1, gz), 'metallic_forged');
    }
  }
}

/**
 * Heaps a bed of pale golden-ivory shredded sauerkraut flecked with dark
 * caraway seeds and glistening brine inside the skillet (semantic culinary/tableware materials +
 * `translucent_crystal`).
 */
function buildSauerkrautBed(g, pal, isLod1) {
  const cx = 24;
  const cz = 22;
  for (let z = 9; z <= 35; z += 1) {
    for (let x = 11; x <= 37; x += 1) {
      const r = Math.hypot(x - cx, z - cz);
      if (r > 13.4) continue;
      const dome = Math.max(0, 1 - (r / 13.6) * (r / 13.6));
      const shredWave = ((x * 5 + z * 3) % 3 === 0) ? 1 : 0;
      const topY = Math.min(8, Math.round(5.4 + dome * 2.4) + (r < 10 ? shredWave : 0));

      for (let y = 4; y <= topY; y += 1) {
        const isTop = y === topY;
        const isCaraway = !isLod1 && isTop && ((x * 11 + z * 17) % 23 === 0);
        const isBrine = isTop && !isCaraway && ((x * 7 + z * 13) % 9 === 0);
        if (isCaraway) {
          g.set(x, y, z, pal.caraway(x, y, z), 'matte_organic');
        } else if (isBrine) {
          g.set(x, y, z, pal.krautBrine(x, y, z), 'translucent_crystal');
        } else {
          const kCol = ((x + z + y) % 3 === 0) ? pal.krautGold(x, y, z) : pal.krautIvory(x, y, z);
          g.set(x, y, z, kCol, 'matte_organic');
        }
      }
    }
  }
}

/**
 * Sculpts two plump curved char-striped bratwurst sausages and glazed
 * caramelized roasted onion rings resting atop the sauerkraut bed.
 */
function buildBratwurstsAndOnions(g, pal, isLod1) {
  const sausages = [
    { xStart: 13, xEnd: 35, zMid: 18.2, curve: -2.6, yMid: 9.0 },
    { xStart: 14, xEnd: 36, zMid: 26.2, curve: 2.4, yMid: 9.2 },
  ];

  for (const s of sausages) {
    const steps = 28;
    for (let i = 0; i <= steps; i += 1) {
      const t = i / steps;
      const sx = s.xStart + t * (s.xEnd - s.xStart);
      const sz = s.zMid + Math.sin(t * Math.PI) * s.curve;
      const sy = s.yMid + Math.sin(t * Math.PI) * 0.9;
      // Smoothly tapered rounded sausage tips
      const endTaper = Math.min(1, Math.min(t, 1 - t) * 5.2);
      const rad = 1.2 + endTaper * 1.35;
      const rInt = Math.ceil(rad);

      for (let dy = -rInt; dy <= rInt; dy += 1) {
        for (let dz = -rInt; dz <= rInt; dz += 1) {
          for (let dx = -rInt; dx <= rInt; dx += 1) {
            if (Math.hypot(dx, dy, dz) > rad) continue;
            const gx = Math.round(sx + dx);
            const gz = Math.round(sz + dz);
            const gy = Math.round(sy + dy);
            if (gy < 6) continue;

            // Diagonal grill char stripes across the top half
            const isCharStripe = dy >= 0 && Math.abs(((gx + gz) % 5) - 2) === 0 && t > 0.12 && t < 0.88;
            const isGlaze = !isCharStripe && dy >= 1 && ((gx * 3 + gz * 5) % 4 === 0);

            if (isCharStripe) {
              g.set(gx, gy, gz, pal.sausageChar(gx, gy, gz), 'matte_organic');
            } else if (isGlaze) {
              g.set(gx, gy, gz, pal.sausageGlaze(gx, gy, gz), 'translucent_crystal');
            } else {
              const col = dy >= 0 ? pal.sausageSear(gx, gy, gz) : pal.sausageSkin(gx, gy, gz);
              g.set(gx, gy, gz, col, 'matte_organic');
            }
          }
        }
      }
    }
  }

  // Glazed roasted onion rings tucked around and across the bratwursts
  const onionRings = [
    { cx: 23, cz: 22, y: 10, rOut: 3.1, rIn: 1.7 },
    { cx: 18, cz: 22, y: 9, rOut: 2.7, rIn: 1.4 },
    { cx: 30, cz: 22, y: 9, rOut: 2.8, rIn: 1.5 },
    { cx: 24, cz: 14, y: 8, rOut: 2.5, rIn: 1.3 },
  ];
  for (const ring of onionRings) {
    for (let dz = -3; dz <= 3; dz += 1) {
      for (let dx = -3; dx <= 3; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d < ring.rIn || d > ring.rOut) continue;
        const gx = ring.cx + dx;
        const gz = ring.cz + dz;
        const isGlaze = (dx + dz) % 2 === 0;
        g.set(
          gx,
          ring.y,
          gz,
          isGlaze ? pal.onionGlaze(gx, ring.y, gz) : pal.onionRing(gx, ring.y, gz),
          isGlaze ? 'translucent_crystal' : 'matte_organic',
        );
      }
    }
  }

  // Light curling steam wisps rising gently above the hot sausages
  const wisps = isLod1
    ? [
        [20, 14, 18], [21, 16, 18], [20, 18, 19],
        [29, 14, 26], [30, 16, 26],
      ]
    : [
        [19, 14, 18], [20, 15, 18], [20, 16, 19], [21, 17, 19], [20, 18, 20], [21, 19, 20],
        [28, 14, 26], [29, 15, 26], [29, 16, 25], [30, 17, 25], [29, 18, 24],
        [24, 15, 22], [25, 16, 22], [24, 17, 23],
      ];
  for (const [wx, wy, wz] of wisps) {
    g.set(wx, wy, wz, pal.steamWisp(wx, wy, wz), 'translucent_crystal');
  }
}

/**
 * Sculpts the tiny stoneware ramekin grounded flush at gy = 0 beside the
 * skillet, filled with a peaked dollop of coarse-grain yellow mustard
 * (`glazed_ceramic` + semantic culinary/tableware materials).
 */
function buildMustardRamekin(g, pal, isLod1) {
  const rx = 48;
  const rz = 12;

  for (let y = 0; y <= 6; y += 1) {
    const rOut = y === 0 ? 4.4 : (y <= 4 ? 5.2 : 5.4);
    const rIn = y <= 1 ? 0 : 3.8;
    for (let dz = -6; dz <= 6; dz += 1) {
      for (let dx = -6; dx <= 6; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d > rOut) continue;
        const gx = rx + dx;
        const gz = rz + dz;
        if (d >= rIn) {
          const col = y === 6 ? pal.ramekinRim(gx, y, gz) : pal.ramekinGlaze(gx, y, gz);
          g.set(gx, y, gz, col, 'glazed_ceramic');
        } else if (y >= 2 && y <= 5) {
          // Coarse-grain yellow mustard fill
          const isSeed = !isLod1 && y === 5 && ((gx * 7 + gz * 11) % 5 === 0);
          g.set(gx, y, gz, isSeed ? pal.mustardSeed(gx, y, gz) : pal.mustardMain(gx, y, gz), 'glazed_amber');
        }
      }
    }
  }

  // Peaked mustard swirl dollop rising cleanly at gy = 6..7
  for (let dz = -2; dz <= 2; dz += 1) {
    for (let dx = -2; dx <= 2; dx += 1) {
      const d = Math.hypot(dx, dz);
      if (d <= 2.2) {
        const gx = rx + dx;
        const gz = rz + dz;
        const isSeed = !isLod1 && (dx + dz) % 3 === 0;
        g.set(gx, 6, gz, isSeed ? pal.mustardSeed(gx, 6, gz) : pal.mustardBright(gx, 6, gz), 'glazed_amber');
      }
      if (d <= 1.1) {
        g.set(rx + dx, 7, rz + dz, pal.mustardBright(rx + dx, 7, rz + dz), 'glazed_amber');
      }
    }
  }
}

export function build(id = ASSET_ID, ctx = {}) {
  const lodLevel = Number(ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1 ? 1 : 0;
  const isLod1 = lodLevel >= 1;
  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  const pal = {
    oakMain: paint('timber', 0x7d5330),
    oakEdge: paint('timber', 0x613e22),
    oakDeep: paint('timber', 0x4a2e18),

    ironDeep: paint('metal', 0x26292e),
    ironBody: paint('metal', 0x353940),
    ironRim: paint('metal', 0x4c525c),

    krautIvory: paint('plaster', 0xe8d9a7),
    krautGold: paint('plaster', 0xd6bd78),
    krautBrine: paint('glaze', 0xf2e3b0),
    caraway: paint('plaster', 0x422a17),

    sausageSkin: paint('plaster', 0xb86d35),
    sausageSear: paint('plaster', 0xa15120),
    sausageChar: paint('plaster', 0x471e0c),
    sausageGlaze: paint('glaze', 0xd47d2a),

    onionRing: paint('plaster', 0xd99c4a),
    onionGlaze: paint('glaze', 0xb86a1f),

    ramekinGlaze: paint('glaze', 0x8c4d32),
    ramekinRim: paint('glaze', 0xc9b498),
    mustardMain: paint('plaster', 0xd9a81e),
    mustardBright: paint('plaster', 0xf0c22e),
    mustardSeed: paint('plaster', 0x4f3014),

    steamWisp: paint('glaze', 0xeef5f7),
  };

  // 1. Slatted oak trivet grounded flush at gy = 0
  buildOakTrivet(g, pal, isLod1);

  // 2. Heavy cast-iron skillet with dual spouts & long handle
  buildCastIronSkillet(g, pal);

  // 3. Heaped pale golden-ivory shredded sauerkraut with caraway seeds
  buildSauerkrautBed(g, pal, isLod1);

  // 4. Curved char-striped bratwursts, caramelized onion rings & steam wisps
  buildBratwurstsAndOnions(g, pal, isLod1);

  // 5. Tiny stoneware ramekin with coarse-grain yellow mustard on the side
  buildMustardRamekin(g, pal, isLod1);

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
  min: Object.freeze({ x: -0.192, y: 0, z: -0.138 }),
  max: Object.freeze({ x: 0.192, y: 0.12, z: 0.138 }),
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
  name: '酸菜烤肠平底铁锅',
  nameEn: 'Sauerkraut & Sausage Skillet',
  lore: '厚重长柄铸铁平底锅坐于橡木隔热垫上，锅内铺满点缀葛缕籽的金白酸菜丝，顶层卧放两根带焦烤炭纹的弯曲德式烤肠、焦糖洋葱圈与袅袅热气，旁配粗粒黄芥末陶盅。',
  category: 'small_prop',
  domain: 'culinary_tableware',
  craftTier: MASTER,
  tags: Object.freeze(['culinary', 'tableware', 'skillet', 'sausage', 'sauerkraut', 'tavern_banquet']),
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
    sharedMaterialKeys: Object.freeze(['timber_oak', 'matte_organic', 'metallic_forged', 'translucent_crystal', 'glazed_ceramic', 'glazed_amber']),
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
