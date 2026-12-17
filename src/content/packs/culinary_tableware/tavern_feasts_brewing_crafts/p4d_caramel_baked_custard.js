/**
 * @file src/content/packs/culinary_tableware/tavern_feasts_brewing_crafts/p4d_caramel_baked_custard.js
 * Session 5 Phase 4 (Wave P4F25 / Seat neon03) standalone Culinary V3.2 module:
 * `c7_tav_caramel_baked_custard` (pack_c7_tavern_feasts_brewing_crafts).
 *
 * Sculpted Caramel Baked Custard (`焦糖烤布丁` / `Caramel Baked Custard`):
 * - Small scalloped ivory dessert plate grounded flush at y = 0 across both
 *   LOD0 and LOD1 (`glazed_ceramic`), holding a fluted terracotta-and-ivory
 *   stoneware ramekin (`glazed_ceramic`).
 * - Creamy vanilla-bean custard (`matte_voxel`) sealed beneath a golden-amber
 *   glassy caramelized sugar crust (`translucent_crystal` + `glazed_ceramic`),
 *   cleanly cracked on one edge to reveal the custard and upturned caramel
 *   shards.
 * - Garnished with a fresh ruby raspberry and emerald mint sprig, paired with
 *   a polished silver demitasse spoon resting on the dessert plate (`metallic_forged`).
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c7_tav_caramel_baked_custard';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c7_tavern_feasts_brewing_crafts';
export const VOXEL_SIZE = 0.006;

const VS = VOXEL_SIZE;
const GRID_W = 46;
const GRID_H = 18;
const GRID_D = 46;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '焦糖烤布丁',
  nameEn: 'Caramel Baked Custard',
  category: 'small_prop',
  subCategory: 'culinary_dessert',
  voxelSizeMeters: VOXEL_SIZE,
  thermal: Object.freeze({ state: 'warm', foodSurfaceY: 0.072 }),
  serving: Object.freeze({ portions: 1, style: 'ramekin_and_plate' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['custard', 'caramel', 'dessert', 'ramekin', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.27, 0.09, 0.27]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.27, 0.09, 0.27]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([]),
});

export const kineticParts = Object.freeze([]);

/**
 * Sculpts the small scalloped ivory dessert plate grounded strictly flush
 * at gy = 0 (`glazed_ceramic`).
 */
function buildScallopedDessertPlate(g, pal, isLod1) {
  const cx = 23;
  const cz = 23;
  for (let z = 3; z <= 43; z += 1) {
    for (let x = 3; x <= 43; x += 1) {
      const dx = x - cx;
      const dz = z - cz;
      const r = Math.hypot(dx, dz);
      const ang = Math.atan2(dz, dx);
      const outerR = 18.6 + 0.75 * Math.sin(ang * 12);
      if (r > outerR) continue;

      // Grounded foot ring at gy = 0
      if (r <= 13.6) {
        g.set(x, 0, z, pal.ivoryFoot(x, 0, z), 'glazed_ceramic');
      }
      // Plate floor at gy = 1
      if (r <= outerR - 1.6) {
        g.set(x, 1, z, pal.ivoryMain(x, 1, z), 'glazed_ceramic');
      }
      // Flared scalloped rim at gy = 2..3
      if (r >= outerR - 3.2) {
        const isLip = r >= outerR - 1.1;
        g.set(x, 2, z, pal.ivoryMain(x, 2, z), 'glazed_ceramic');
        if (r >= outerR - 1.9) {
          g.set(x, 3, z, isLip ? pal.terracottaRim(x, 3, z) : pal.ivoryBright(x, 3, z), 'glazed_ceramic');
        }
        if (!isLod1 && isLip) {
          g.set(x, 4, z, pal.terracottaRim(x, 4, z), 'glazed_ceramic');
        }
      }
    }
  }
}

/**
 * Sculpts the fluted terracotta-and-ivory stoneware ramekin seated on the
 * dessert plate, filled with vanilla-bean custard and a slightly cracked
 * glassy caramelized sugar crust, garnished with raspberry and mint.
 */
function buildRamekinAndCustard(g, pal, isLod1) {
  const rx = 21;
  const rz = 20;

  // 1. Fluted terracotta outer / ivory inner stoneware ramekin (gy = 2..11)
  for (let y = 2; y <= 11; y += 1) {
    const baseROut = y === 2 ? 8.4 : (y === 11 ? 9.8 : 9.4);
    const rIn = y <= 3 ? 0 : 7.6;

    for (let dz = -11; dz <= 11; dz += 1) {
      for (let dx = -11; dx <= 11; dx += 1) {
        const r = Math.hypot(dx, dz);
        const ang = Math.atan2(dz, dx);
        const flute = (y >= 4 && y <= 10) ? 0.45 * Math.sin(ang * 20) : 0;
        const rOut = baseROut + flute;
        if (r > rOut) continue;
        const gx = rx + dx;
        const gz = rz + dz;

        if (r >= rIn) {
          let col;
          if (y === 11 || r <= rIn + 0.85) {
            col = y === 11 ? pal.ivoryBright(gx, y, gz) : pal.ivoryMain(gx, y, gz);
          } else if (y === 2) {
            col = pal.terracottaDeep(gx, y, gz);
          } else {
            const isFluteHighlight = !isLod1 && Math.sin(ang * 20) > 0.4;
            col = isFluteHighlight ? pal.terracottaBright(gx, y, gz) : pal.terracottaMain(gx, y, gz);
          }
          g.set(gx, y, gz, col, 'glazed_ceramic');
        } else if (y >= 4 && y <= 9) {
          // Creamy vanilla-bean custard body (`matte_voxel`)
          const isVanillaSpeck = !isLod1 && y === 9 && ((gx * 11 + gz * 7) % 13 === 0);
          const cCol = isVanillaSpeck ? pal.vanillaSpeck(gx, y, gz) : (y === 9 ? pal.custardBright(gx, y, gz) : pal.custardMain(gx, y, gz));
          g.set(gx, y, gz, cCol, 'matte_voxel');
        }
      }
    }
  }

  // 2. Golden-amber glassy caramelized sugar crust at gy = 10 (with cracked edge reveal)
  for (let dz = -8; dz <= 8; dz += 1) {
    for (let dx = -8; dx <= 8; dx += 1) {
      const r = Math.hypot(dx, dz);
      if (r >= 7.55) continue;
      const gx = rx + dx;
      const gz = rz + dz;

      // Clean spoon-cracked opening on the front-right edge (+X/+Z) revealing creamy custard below
      const inCrackOpening = dx >= 2 && dx <= 5 && dz >= 1 && dz <= 4 && r <= 6.8;
      if (inCrackOpening) continue;

      const isCharEdge = r >= 6.1 || ((dx * 5 + dz * 3) % 11 === 0);
      const isGlassSheen = !isCharEdge && ((dx + dz) % 2 === 0);
      if (isGlassSheen) {
        g.set(gx, 10, gz, pal.caramelAmber(gx, 10, gz), 'translucent_crystal');
      } else if (isCharEdge) {
        g.set(gx, 10, gz, pal.caramelTorched(gx, 10, gz), 'glazed_ceramic');
      } else {
        g.set(gx, 10, gz, pal.caramelGold(gx, 10, gz), 'translucent_crystal');
      }
    }
  }

  // Upturned jagged translucent caramel sugar shards perched beside the cracked edge (gy = 11)
  const shards = [
    [rx + 2, 11, rz + 1], [rx + 3, 11, rz + 1],
    [rx + 2, 11, rz + 4], [rx + 3, 11, rz + 5],
  ];
  for (const [sx, sy, sz] of shards) {
    g.set(sx, sy, sz, pal.caramelGold(sx, sy, sz), 'translucent_crystal');
  }

  // 3. Fresh ruby raspberry & emerald mint sprig garnish on the rear-left crust (gy = 11..13)
  const bx = rx - 2;
  const bz = rz - 2;
  for (let y = 11; y <= 13; y += 1) {
    const rad = y === 13 ? 1.1 : 1.7;
    for (let dz = -2; dz <= 2; dz += 1) {
      for (let dx = -2; dx <= 2; dx += 1) {
        if (Math.hypot(dx, dz) > rad) continue;
        const gx = bx + dx;
        const gz = bz + dz;
        const rCol = (gx + y + gz) % 2 === 0 ? pal.raspberryBright(gx, y, gz) : pal.raspberryDeep(gx, y, gz);
        g.set(gx, y, gz, rCol, 'translucent_crystal');
      }
    }
  }
  const mintLeaves = isLod1
    ? [
        [bx - 2, 11, bz + 1], [bx - 3, 11, bz + 2],
        [bx + 1, 11, bz - 2], [bx + 2, 11, bz - 3],
      ]
    : [
        [bx - 2, 11, bz + 1], [bx - 3, 11, bz + 1], [bx - 3, 11, bz + 2], [bx - 4, 12, bz + 2],
        [bx + 1, 11, bz - 2], [bx + 2, 11, bz - 2], [bx + 2, 11, bz - 3], [bx + 3, 12, bz - 3],
      ];
  for (const [mx, my, mz] of mintLeaves) {
    g.set(mx, my, mz, my === 12 ? pal.mintBright(mx, my, mz) : pal.mintDeep(mx, my, mz), 'matte_voxel');
  }
}

/**
 * Sculpts a polished silver demitasse spoon resting cleanly along the
 * front-right edge of the scalloped dessert plate (`metallic_forged`).
 */
function buildSilverDemitasseSpoon(g, pal) {
  const sz = 33;
  // Slender silver handle with rounded finial (x = 13..28, gy = 2)
  for (let x = 13; x <= 28; x += 1) {
    const col = x <= 16 ? pal.silverBright(x, 2, sz) : pal.silverMid(x, 2, sz);
    g.set(x, 2, sz, col, 'metallic_forged');
    if (x <= 16) {
      g.set(x, 2, sz + 1, pal.silverMid(x, 2, sz + 1), 'metallic_forged');
    }
  }
  // Concave oval silver demitasse spoon bowl (x = 29..35, z = sz-2 .. sz+2, gy = 2..3)
  for (let dz = -2; dz <= 2; dz += 1) {
    for (let dx = -3; dx <= 3; dx += 1) {
      const e = Math.hypot(dx / 3.1, dz / 2.1);
      if (e > 1.0) continue;
      const gx = 32 + dx;
      const gz = sz + dz;
      g.set(gx, 2, gz, pal.silverDeep(gx, 2, gz), 'metallic_forged');
      if (e >= 0.65) {
        g.set(gx, 3, gz, pal.silverBright(gx, 3, gz), 'metallic_forged');
      }
    }
  }
}

export function build(id = ASSET_ID, ctx = {}) {
  if (id && typeof id === 'object') {
    ctx = id;
    id = ASSET_ID;
  }
  const lodLevel = Number(ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1 ? 1 : 0;
  const isLod1 = lodLevel >= 1;
  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  const pal = {
    ivoryFoot: paint('glaze', 0xd6cfc2),
    ivoryMain: paint('glaze', 0xf3eee3),
    ivoryBright: paint('glaze', 0xfcfaf2),

    terracottaDeep: paint('glaze', 0x8f4324),
    terracottaMain: paint('glaze', 0xb85c34),
    terracottaBright: paint('glaze', 0xd47448),
    terracottaRim: paint('glaze', 0xa6502b),

    custardMain: paint('plaster', 0xf5e6b3),
    custardBright: paint('plaster', 0xfcf2cc),
    vanillaSpeck: paint('plaster', 0x452b18),

    caramelGold: paint('glaze', 0xe09524),
    caramelAmber: paint('glaze', 0xb86214),
    caramelTorched: paint('glaze', 0x6b2c0a),

    raspberryDeep: paint('glaze', 0xa81638),
    raspberryBright: paint('glaze', 0xd92652),
    mintDeep: paint('plaster', 0x2e7d3b),
    mintBright: paint('plaster', 0x52b55b),

    silverDeep: paint('metal', 0x9aa4b0),
    silverMid: paint('metal', 0xc2ccd6),
    silverBright: paint('metal', 0xe8eff5),
  };

  // 1. Small scalloped ivory dessert plate grounded flush at gy = 0
  buildScallopedDessertPlate(g, pal, isLod1);

  // 2. Fluted terracotta-and-ivory ramekin, vanilla custard, cracked caramel & berry garnish
  buildRamekinAndCustard(g, pal, isLod1);

  // 3. Silver demitasse spoon resting on the dessert plate
  buildSilverDemitasseSpoon(g, pal);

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
  min: Object.freeze({ x: -0.138, y: 0, z: -0.138 }),
  max: Object.freeze({ x: 0.138, y: 0.084, z: 0.138 }),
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
  name: '焦糖烤布丁',
  nameEn: 'Caramel Baked Custard',
  lore: '花边象牙白点心碟上坐着竖棱赤陶拼象牙釉烤盅，金褐琉璃般的焦糖脆壳在一角轻敲微裂，露出绵滑香草籽蛋奶布丁，点缀鲜覆盆子与薄荷叶，旁配银质甜品小勺。',
  category: 'small_prop',
  domain: 'culinary_tableware',
  craftTier: MASTER,
  tags: Object.freeze(['culinary', 'tableware', 'custard', 'caramel', 'dessert', 'tavern_feast']),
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
    declaredVertices: 22000,
    maxDrawCalls: 4,
    declaredDrawCalls: 4,
    sharedMaterialKeys: Object.freeze(['glazed_ceramic', 'translucent_crystal', 'matte_voxel', 'metallic_forged']),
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
