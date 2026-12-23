/**
 * @file src/content/packs/culinary_tableware/p4d_ironplate_spicy_salamander_loin.js
 * Session 5 Phase 4 (Wave P4F20 / Seat neon03) standalone Culinary V3.2 module:
 * `c2_dish_ironplate_spicy_salamander_loin` (pack_c2_culinary_tableware_feasts).
 *
 * Sculpted Ironplate Spicy Salamander Loin (`铁板香辣火蜥里脊` / `Ironplate Spicy Salamander Loin`):
 * - Carved oval walnut wood serving tray grounded flush at y = 0 across both
 *   LOD0 and LOD1 (semantic culinary/tableware materials), cradling a sizzling black cast-iron steak
 *   platter with forged ear lugs (`metallic_forged`).
 * - Four thick cross-hatched seared red-amber salamander loin medallions glazed
 *   with glossy crimson chili oil (`glazed_ceramic`), surrounded by charred red
 *   chili pods, blistered garlic cloves, emerald scallion strands, and curling
 *   translucent sizzle steam (`translucent_crystal`).
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c2_dish_ironplate_spicy_salamander_loin';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c2_culinary_tableware_feasts';
export const VOXEL_SIZE = 0.006;

const VS = VOXEL_SIZE;
const GRID_W = 64;
const GRID_H = 22;
const GRID_D = 44;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '铁板香辣火蜥里脊',
  nameEn: 'Ironplate Spicy Salamander Loin',
  category: 'small_prop',
  subCategory: 'culinary_sizzle',
  voxelSizeMeters: VOXEL_SIZE,
  thermal: Object.freeze({ state: 'hot', foodSurfaceY: 0.066 }),
  serving: Object.freeze({ portions: 2, style: 'sizzling_ironplate' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['ironplate', 'salamander', 'spicy', 'feast', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.38, 0.13, 0.26]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.38, 0.13, 0.26]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([]),
});

export const kineticParts = Object.freeze([]);

/**
 * Sculpts the carved oval walnut wood under-tray grounded strictly flush
 * at gy = 0..2 with a beveled raised rim framing the iron platter.
 */
function buildWalnutUnderTray(g, pal) {
  const cx = 32;
  const cz = 22;
  for (let z = 4; z <= 40; z += 1) {
    for (let x = 3; x <= 61; x += 1) {
      const nx = (x - cx) / 28.5;
      const nz = (z - cz) / 17.5;
      const e = Math.hypot(nx, nz);
      if (e > 1.0) continue;

      // Grounded flat walnut base (gy = 0..1)
      g.set(x, 0, z, pal.walnutDeep(x, 0, z), 'timber_walnut');
      g.set(x, 1, z, pal.walnutMain(x, 1, z), 'timber_walnut');

      // Raised beveled outer wood border cradling the iron platter (gy = 2..3)
      if (e >= 0.80) {
        const col = e >= 0.93 ? pal.walnutEdge(x, 2, z) : pal.walnutMain(x, 2, z);
        g.set(x, 2, z, col, 'matte_organic');
        if (e <= 0.95) {
          g.set(x, 3, z, pal.walnutBright(x, 3, z), 'timber_walnut');
        }
      }
    }
  }
}

/**
 * Sculpts the sizzling oval black cast-iron steak platter with side lifting
 * lugs (`metallic_forged`) and glossy crimson chili oil sizzling across the
 * cooking surface (`glazed_ceramic`).
 */
function buildCastIronPlatter(g, pal, isLod1) {
  const cx = 32;
  const cz = 22;

  for (let z = 7; z <= 37; z += 1) {
    for (let x = 8; x <= 56; x += 1) {
      const nx = (x - cx) / 22.8;
      const nz = (z - cz) / 13.6;
      const e = Math.hypot(nx, nz);
      if (e > 1.02) continue;

      // Thick cast-iron base seated inside the walnut tray (gy = 2..3)
      g.set(x, 2, z, pal.ironDeep(x, 2, z), 'metallic_forged');
      g.set(x, 3, z, pal.ironBody(x, 3, z), 'metallic_forged');

      // Raised flared cast-iron platter rim (gy = 4..5)
      if (e >= 0.87) {
        g.set(x, 4, z, pal.ironBody(x, 4, z), 'metallic_forged');
        if (e >= 0.93) {
          g.set(x, 5, z, pal.ironRim(x, 5, z), 'metallic_forged');
        }
      } else {
        // Sizzling crimson chili oil shimmering inside the platter well (gy = 4)
        const isOil = ((x * 5 + z * 7) % 5 !== 0);
        if (isOil) {
          g.set(x, 4, z, pal.chiliOil(x, 4, z), 'glazed_ceramic');
        } else if (!isLod1 && (x % 3 === 0)) {
          g.set(x, 4, z, pal.ironRim(x, 4, z), 'metallic_forged');
        }
      }
    }
  }

  // Dual cast-iron lifting ear lugs at -X and +X (gy = 4..5)
  for (const side of [-1, 1]) {
    const lx0 = side < 0 ? 6 : 55;
    const lx1 = side < 0 ? 9 : 58;
    for (let z = 19; z <= 25; z += 1) {
      for (let x = lx0; x <= lx1; x += 1) {
        if ((z === 19 || z === 25) && (x === 6 || x === 58)) continue;
        g.set(x, 4, z, pal.ironBody(x, 4, z), 'metallic_forged');
        g.set(x, 5, z, pal.ironRim(x, 5, z), 'metallic_forged');
      }
    }
  }
}

/**
 * Sculpts four thick cross-hatched seared red-amber salamander loin medallions
 * glazed with glossy crimson chili oil (semantic culinary/tableware materials + `glazed_ceramic`).
 */
function buildSalamanderMedallions(g, pal, isLod1) {
  const medallions = [
    { cx: 20, cz: 21, yBase: 4, h: 5 },
    { cx: 28, cz: 23, yBase: 4, h: 6 },
    { cx: 36, cz: 21, yBase: 4, h: 6 },
    { cx: 44, cz: 23, yBase: 4, h: 5 },
  ];

  for (const m of medallions) {
    const rx = 5.4;
    const rz = 4.6;
    for (let dy = 0; dy <= m.h; dy += 1) {
      const topTaper = dy >= m.h - 1 ? 0.88 : 1.0;
      const y = m.yBase + dy;
      for (let dz = -5; dz <= 5; dz += 1) {
        for (let dx = -6; dx <= 6; dx += 1) {
          const e = Math.hypot(dx / (rx * topTaper), dz / (rz * topTaper));
          if (e > 1.0) continue;
          const gx = m.cx + dx;
          const gz = m.cz + dz;

          if (dy === m.h) {
            // Cross-hatch seared grill marks & glossy crimson chili oil glaze on top
            const diagA = ((dx + dz + 12) % 3 === 0);
            const diagB = ((dx - dz + 12) % 3 === 0);
            const isCrossHatch = (diagA || diagB) && e < 0.92;
            const isChiliGlaze = !isCrossHatch && ((gx * 3 + gz * 5) % 2 === 0);

            if (isCrossHatch) {
              g.set(gx, y, gz, pal.meatChar(gx, y, gz), 'matte_organic');
            } else if (isChiliGlaze) {
              g.set(gx, y, gz, pal.chiliGlaze(gx, y, gz), 'glazed_ceramic');
            } else {
              g.set(gx, y, gz, pal.loinAmber(gx, y, gz), 'matte_organic');
            }
          } else if (dy === m.h - 1 && e >= 0.78) {
            // Seared crust edge
            g.set(gx, y, gz, pal.loinSear(gx, y, gz), 'matte_organic');
          } else {
            // Juicy fiery red-amber seared salamander meat flank
            const isEmberEdge = !isLod1 && dy >= 2 && e >= 0.82 && ((gx + gz) % 3 === 0);
            const col = isEmberEdge ? pal.loinCoral(gx, y, gz) : pal.loinSear(gx, y, gz);
            g.set(gx, y, gz, col, 'matte_organic');
          }
        }
      }
    }
  }
}

/**
 * Adds charred red chili pods, blistered garlic cloves, emerald scallion
 * strands, and curling translucent sizzle steam above the platter.
 */
function buildSpicyGarnishesAndSteam(g, pal, isLod1) {
  // 1. Charred red chili pods scattered around the sizzling loin
  const chilies = [
    { x0: 14, z0: 16, dx: 1, dz: -0.4, len: 6 },
    { x0: 29, z0: 14, dx: 1, dz: 0.3, len: 6 },
    { x0: 44, z0: 15, dx: 0.8, dz: 0.6, len: 5 },
    { x0: 18, z0: 29, dx: 1, dz: 0.3, len: 6 },
    { x0: 36, z0: 30, dx: 1, dz: -0.3, len: 6 },
  ];
  for (const ch of chilies) {
    for (let i = 0; i <= ch.len; i += 1) {
      const px = Math.round(ch.x0 + ch.dx * i);
      const pz = Math.round(ch.z0 + ch.dz * i);
      const py = i === 0 || i === ch.len ? 5 : 6;
      if (i === 0) {
        g.set(px, 5, pz, pal.chiliStem(px, 5, pz), 'matte_organic');
      } else {
        const isChar = i === ch.len || (!isLod1 && i === 3);
        g.set(
          px,
          py,
          pz,
          isChar ? pal.meatChar(px, py, pz) : pal.chiliPod(px, py, pz),
          isChar ? 'matte_organic' : 'glazed_ceramic',
        );
        g.set(px, 5, pz, pal.chiliPod(px, 5, pz), 'glazed_ceramic');
      }
    }
  }

  // 2. Blistered roasted garlic cloves tucked along the platter edge
  const garlics = [
    { x: 14, z: 25 },
    { x: 24, z: 14 },
    { x: 39, z: 14 },
    { x: 50, z: 20 },
    { x: 47, z: 28 },
    { x: 29, z: 30 },
  ];
  for (const gc of garlics) {
    for (let dz = -1; dz <= 1; dz += 1) {
      for (let dx = -1; dx <= 1; dx += 1) {
        if (Math.abs(dx) === 1 && Math.abs(dz) === 1) continue;
        const gx = gc.x + dx;
        const gz = gc.z + dz;
        g.set(gx, 5, gz, pal.garlicClove(gx, 5, gz), 'matte_organic');
      }
    }
    const isBlister = !isLod1;
    g.set(gc.x, 6, gc.z, isBlister ? pal.garlicBlister(gc.x, 6, gc.z) : pal.garlicClove(gc.x, 6, gc.z), 'matte_organic');
  }

  // 3. Emerald scallion strands draped across the seared medallions
  const scallions = [
    { x0: 18, y0: 10, z0: 20, dx: 1, dz: 0.4, len: 5 },
    { x0: 26, y0: 11, z0: 24, dx: 1, dz: -0.5, len: 6 },
    { x0: 34, y0: 11, z0: 20, dx: 1, dz: 0.4, len: 6 },
    { x0: 42, y0: 10, z0: 24, dx: 0.8, dz: -0.5, len: 5 },
  ];
  for (const sc of scallions) {
    for (let i = 0; i <= sc.len; i += 1) {
      const px = Math.round(sc.x0 + sc.dx * i);
      const pz = Math.round(sc.z0 + sc.dz * i);
      const col = i % 2 === 0 ? pal.scallionBright(px, sc.y0, pz) : pal.scallionDeep(px, sc.y0, pz);
      g.set(px, sc.y0, pz, col, 'matte_organic');
    }
  }

  // 3b. Glowing fiery salamander-ember chili-oil sparks sizzling along the hot iron plate (emissive_rune)
  const emberSpots = [
    [17, 5, 22], [21, 5, 16], [26, 5, 28], [31, 5, 15], [35, 5, 29],
    [40, 5, 16], [44, 5, 27], [48, 5, 22], [24, 9, 22], [32, 10, 22], [39, 9, 22],
  ];
  for (const [ex, ey, ez] of emberSpots) {
    g.set(ex, ey, ez, (ex + ez) % 2 === 0 ? 0xff5a18 : 0xff8a24, 'emissive_rune');
  }

  // 4. Curling translucent sizzle steam rising from the hot iron plate (gy = 12..19)
  const wisps = isLod1
    ? [
        [22, 13, 21], [23, 15, 21], [22, 17, 22],
        [37, 13, 22], [38, 15, 22], [37, 17, 21],
      ]
    : [
        [21, 12, 21], [22, 13, 21], [22, 14, 22], [23, 15, 22], [22, 16, 21], [23, 17, 21], [22, 18, 22],
        [30, 13, 23], [31, 14, 23], [30, 15, 22], [31, 16, 22], [30, 17, 23], [31, 18, 23], [30, 19, 22],
        [38, 12, 21], [39, 13, 21], [38, 14, 22], [39, 15, 22], [38, 16, 21], [39, 17, 21],
        [45, 12, 23], [46, 13, 23], [45, 14, 22], [46, 15, 22],
      ];
  for (const [wx, wy, wz] of wisps) {
    g.set(wx, wy, wz, pal.steamWisp(wx, wy, wz), 'glazed_ceramic');
  }
}

export function build(id = ASSET_ID, ctx = {}) {
  const lodLevel = Number(ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1 ? 1 : 0;
  const isLod1 = lodLevel >= 1;
  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  const pal = {
    walnutDeep: paint('timber', 0x382012),
    walnutMain: paint('timber', 0x54311c),
    walnutEdge: paint('timber', 0x452716),
    walnutBright: paint('timber', 0x6b4026),

    ironDeep: paint('metal', 0x1e2126),
    ironBody: paint('metal', 0x2c3038),
    ironRim: paint('metal', 0x434954),

    chiliOil: paint('glaze', 0xa82113),
    chiliGlaze: paint('glaze', 0xd4321c),
    chiliPod: paint('glaze', 0xe02619),
    chiliStem: paint('timber', 0x3b6626),

    loinAmber: paint('plaster', 0xb8461c),
    loinSear: paint('plaster', 0x8f2e14),
    loinCoral: paint('plaster', 0xd9612b),
    meatChar: paint('plaster', 0x33160c),

    garlicClove: paint('plaster', 0xf0deb0),
    garlicBlister: paint('plaster', 0x7d4c24),

    scallionDeep: paint('plaster', 0x2f7d32),
    scallionBright: paint('plaster', 0x54ad47),

    steamWisp: paint('glaze', 0xedf5f7),
  };

  // 1. Carved oval walnut wood under-tray grounded flush at gy = 0
  buildWalnutUnderTray(g, pal);

  // 2. Sizzling oval black cast-iron steak platter with crimson chili oil
  buildCastIronPlatter(g, pal, isLod1);

  // 3. Thick cross-hatched seared red-amber salamander loin medallions
  buildSalamanderMedallions(g, pal, isLod1);

  // 4. Charred red chili pods, blistered garlic, emerald scallions & sizzle steam
  buildSpicyGarnishesAndSteam(g, pal, isLod1);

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
  min: Object.freeze({ x: -0.192, y: 0, z: -0.132 }),
  max: Object.freeze({ x: 0.192, y: 0.12, z: 0.132 }),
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
  name: '铁板香辣火蜥里脊',
  nameEn: 'Ironplate Spicy Salamander Loin',
  lore: '雕花胡桃木隔热托盘中嵌着滋滋作响的椭圆黑铸铁牛排板，四块带交叉炭烤网纹的赤琥珀火蜥里脊厚排浇满亮红辣油，配炭焦红椒、烤蒜瓣、翠绿葱丝与袅袅热雾。',
  category: 'small_prop',
  domain: 'culinary_tableware',
  craftTier: MASTER,
  tags: Object.freeze(['culinary', 'tableware', 'ironplate', 'salamander', 'spicy', 'feast']),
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
    sharedMaterialKeys: Object.freeze(['timber_walnut', 'matte_organic', 'metallic_forged', 'glazed_ceramic', 'emissive_rune']),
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
