/**
 * @file src/content/packs/culinary_tableware/tavern_feasts_brewing_crafts/p4d_blueberry_cream_cheese_pie.js
 * Session 5 Phase 4 (Wave P4F24 / Seat neon03) standalone Culinary V3.2 module:
 * `c7_tav_blueberry_cream_cheese_pie` (pack_c7_tavern_feasts_brewing_crafts).
 *
 * Sculpted Blueberry Cream Cheese Pie (`蓝莓乳酪派` / `Blueberry Cream Cheese Pie`):
 * - Scalloped ivory linen lace doily grounded flush at y = 0 across both LOD0
 *   and LOD1 (`matte_voxel`), supporting a fluted ivory porcelain pie dish
 *   (`glazed_ceramic`).
 * - Golden-baked graham crust holding velvety white cream-cheese filling topped
 *   with glossy deep-indigo blueberry compote glaze (`glazed_ceramic`) and plump
 *   whole blueberries (`translucent_crystal`), with one clean wedge sliced out.
 * - The cut pie wedge sits lifted slightly on a forged brass pie server
 *   (`metallic_forged`) resting beside the dish, garnished with a fresh emerald
 *   mint leaf sprig.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c7_tav_blueberry_cream_cheese_pie';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c7_tavern_feasts_brewing_crafts';
export const VOXEL_SIZE = 0.006;

const VS = VOXEL_SIZE;
const GRID_W = 62;
const GRID_H = 18;
const GRID_D = 50;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '蓝莓乳酪派',
  nameEn: 'Blueberry Cream Cheese Pie',
  category: 'small_prop',
  subCategory: 'culinary_pie',
  voxelSizeMeters: VOXEL_SIZE,
  thermal: Object.freeze({ state: 'cool', foodSurfaceY: 0.066 }),
  serving: Object.freeze({ portions: 6, style: 'fluted_pie_dish' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['pie', 'blueberry', 'dessert', 'porcelain', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.37, 0.09, 0.30]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.37, 0.09, 0.30]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([]),
});

export const kineticParts = Object.freeze([]);

/**
 * Sculpts the scalloped ivory linen lace doily grounded strictly flush at gy = 0.
 */
function buildLinenDoily(g, pal, isLod1) {
  const cx = 23;
  const cz = 25;
  for (let z = 3; z <= 47; z += 1) {
    for (let x = 1; x <= 45; x += 1) {
      const dx = x - cx;
      const dz = z - cz;
      const r = Math.hypot(dx, dz);
      const ang = Math.atan2(dz, dx);
      const outerR = 20.2 + 0.95 * Math.sin(ang * 16);
      if (r > outerR) continue;
      // Fine lace eyelet cutouts near the scalloped outer border (LOD0 only)
      const isEyelet = !isLod1 && r >= 17.6 && r <= 18.8 && Math.abs(Math.sin(ang * 16)) < 0.28;
      if (isEyelet) continue;
      const col = r >= 18.2 ? pal.linenEdge(x, 0, z) : pal.linenMain(x, 0, z);
      g.set(x, 0, z, col, 'matte_voxel');
    }
  }
}

/**
 * Sculpts the fluted ivory porcelain pie dish seated atop the linen doily
 * at gy = 1..8 (`glazed_ceramic`).
 */
function buildFlutedPieDish(g, pal, isLod1) {
  const cx = 23;
  const cz = 25;
  for (let y = 1; y <= 8; y += 1) {
    const t = (y - 1) / 7;
    const baseROut = 14.8 + t * 3.0;
    const baseRIn = y <= 2 ? 0 : (13.4 + t * 2.4);

    for (let dz = -20; dz <= 20; dz += 1) {
      for (let dx = -20; dx <= 20; dx += 1) {
        const r = Math.hypot(dx, dz);
        const ang = Math.atan2(dz, dx);
        const flute = y >= 3 ? 0.55 * Math.sin(ang * 22) : 0;
        const rOut = baseROut + (y >= 7 ? 0.9 + flute : flute * 0.7);
        if (r > rOut || r < baseRIn) continue;
        const gx = cx + dx;
        const gz = cz + dz;

        let col;
        if (y === 8) {
          col = pal.porcelainRim(gx, y, gz);
        } else if (y === 1) {
          col = pal.porcelainFoot(gx, y, gz);
        } else if (!isLod1 && r >= rOut - 1.0 && Math.sin(ang * 22) > 0.4) {
          col = pal.porcelainBright(gx, y, gz);
        } else {
          col = pal.porcelainMain(gx, y, gz);
        }
        g.set(gx, y, gz, col, 'glazed_ceramic');
      }
    }
  }
}

/**
 * Sculpts the main pie inside the fluted porcelain dish with a clean 55-degree
 * slice cut out on the +X side, showing the graham crust, velvety cream cheese,
 * glossy deep-indigo blueberry compote, and plump whole blueberries.
 */
function buildBlueberryPie(g, pal, isLod1) {
  const cx = 23;
  const cz = 25;

  for (let dz = -17; dz <= 17; dz += 1) {
    for (let dx = -17; dx <= 17; dx += 1) {
      const r = Math.hypot(dx, dz);
      if (r > 15.8) continue;
      const ang = Math.atan2(dz, dx);
      // Cut out a clean wedge on the +X side (-0.46 .. +0.46 rad)
      if (r > 1.2 && Math.abs(ang) < 0.46) continue;

      const gx = cx + dx;
      const gz = cz + dz;
      const isSideCrust = r >= 13.9;

      // Layer 1: Golden-baked graham cracker crust base & side wall (gy = 3..8)
      g.set(gx, 3, gz, pal.grahamBase(gx, 3, gz), 'matte_voxel');
      if (isSideCrust) {
        for (let y = 4; y <= 8; y += 1) {
          const isCrimpedTop = y === 8;
          g.set(gx, y, gz, isCrimpedTop ? pal.grahamGold(gx, y, gz) : pal.grahamMid(gx, y, gz), 'matte_voxel');
        }
        continue;
      }

      // Layer 2: Velvety white cream-cheese filling (gy = 4..7)
      for (let y = 4; y <= 7; y += 1) {
        const isCutFace = Math.abs(Math.abs(ang) - 0.46) < 0.08;
        const cCol = isCutFace ? pal.creamBright(gx, y, gz) : pal.creamMain(gx, y, gz);
        g.set(gx, y, gz, cCol, 'matte_voxel');
      }

      // Layer 3: Glossy deep-indigo blueberry compote glaze (gy = 8)
      const isCompoteShine = (gx * 5 + gz * 7) % 4 === 0;
      g.set(gx, 8, gz, isCompoteShine ? pal.compoteBright(gx, 8, gz) : pal.compoteDeep(gx, 8, gz), 'glazed_ceramic');

      // Subtle blueberry glaze drip along the cut cream-cheese face
      if (!isLod1 && Math.abs(Math.abs(ang) - 0.46) < 0.06 && (Math.round(r) % 3 === 0)) {
        g.set(gx, 7, gz, pal.compoteDeep(gx, 7, gz), 'glazed_ceramic');
      }
    }
  }

  // Whole plump blueberries scattered across the compote glaze (gy = 9..10)
  const berries = [
    { ox: -4, oz: -5 }, { ox: -9, oz: -2 }, { ox: -7, oz: 5 },
    { ox: -2, oz: 9 }, { ox: 3, oz: -9 }, { ox: -1, oz: -1 },
    { ox: -10, oz: -7 }, { ox: 5, oz: 9 }, { ox: -6, oz: 10 },
    { ox: -11, oz: 3 }, { ox: 1, oz: -6 }, { ox: 6, oz: -7 },
  ];
  for (const b of berries) {
    const bx = cx + b.ox;
    const bz = cz + b.oz;
    for (let dz = -1; dz <= 1; dz += 1) {
      for (let dx = -1; dx <= 1; dx += 1) {
        if (Math.abs(dx) === 1 && Math.abs(dz) === 1) continue;
        const gx = bx + dx;
        const gz = bz + dz;
        const isBloom = dx === 0 && dz === 0;
        g.set(gx, 9, gz, isBloom ? pal.berryBloom(gx, 9, gz) : pal.berryIndigo(gx, 9, gz), 'translucent_crystal');
      }
    }
    if (!isLod1) {
      g.set(bx, 10, bz, pal.berryBloom(bx, 10, bz), 'translucent_crystal');
    }
  }
}

/**
 * Sculpts the forged brass pie server lifting the cut pie wedge slightly
 * beside the dish, topped with whole blueberries and a fresh mint leaf sprig.
 */
function buildServedWedgeAndBrassServer(g, pal, isLod1) {
  const apexX = 33;
  const apexZ = 25;

  // 1. Forged brass pie server: triangular lifted blade (x = 33..46) + handle resting to table (x = 47..59)
  for (let dx = 0; dx <= 13; dx += 1) {
    const t = dx / 13;
    const zHalf = Math.round(0.6 + t * 5.2);
    const bladeY = dx <= 5 ? 3 : 4;
    const gx = apexX + dx;
    for (let dz = -zHalf; dz <= zHalf; dz += 1) {
      const gz = apexZ + dz;
      const isEdge = Math.abs(dz) === zHalf || dx === 0;
      g.set(gx, bladeY, gz, isEdge ? pal.brassBright(gx, bladeY, gz) : pal.brassMid(gx, bladeY, gz), 'metallic_forged');
    }
  }
  // Curved brass server neck & handle sloping down cleanly to rest at gy = 0..1
  for (let x = 47; x <= 59; x += 1) {
    const t = (x - 47) / 12;
    const hy = Math.max(0, Math.round(4 - t * 4));
    g.set(x, hy, apexZ, pal.brassMid(x, hy, apexZ), 'metallic_forged');
    g.set(x, hy + 1, apexZ, pal.brassBright(x, hy + 1, apexZ), 'metallic_forged');
    if (x >= 53) {
      g.set(x, hy, apexZ - 1, pal.brassDeep(x, hy, apexZ - 1), 'metallic_forged');
      g.set(x, hy, apexZ + 1, pal.brassDeep(x, hy, apexZ + 1), 'metallic_forged');
    }
  }

  // 2. Lifted cut pie wedge resting squarely on the brass server blade (gy = 5..10)
  for (let dx = 1; dx <= 12; dx += 1) {
    const t = dx / 12;
    const zHalf = Math.round(0.4 + t * 4.6);
    const gx = apexX + dx;
    const isBackCrust = dx >= 11;
    for (let dz = -zHalf; dz <= zHalf; dz += 1) {
      const gz = apexZ + dz;
      // Graham crust base (gy = 5) & back crust wall (gy = 5..9)
      g.set(gx, 5, gz, pal.grahamBase(gx, 5, gz), 'matte_voxel');
      if (isBackCrust) {
        for (let y = 6; y <= 9; y += 1) {
          g.set(gx, y, gz, y === 9 ? pal.grahamGold(gx, y, gz) : pal.grahamMid(gx, y, gz), 'matte_voxel');
        }
        continue;
      }
      // Velvety white cream-cheese filling (gy = 6..8)
      for (let y = 6; y <= 8; y += 1) {
        g.set(gx, y, gz, pal.creamBright(gx, y, gz), 'matte_voxel');
      }
      // Glossy deep-indigo blueberry compote glaze top (gy = 9)
      g.set(gx, 9, gz, pal.compoteBright(gx, 9, gz), 'glazed_ceramic');
    }
  }

  // Whole blueberries & emerald mint leaf garnish atop the lifted wedge (gy = 10..11)
  const wedgeBerries = [
    { x: apexX + 6, z: apexZ - 1 },
    { x: apexX + 9, z: apexZ + 2 },
    { x: apexX + 8, z: apexZ - 2 },
  ];
  for (const wb of wedgeBerries) {
    g.set(wb.x, 10, wb.z, pal.berryIndigo(wb.x, 10, wb.z), 'translucent_crystal');
    g.set(wb.x + 1, 10, wb.z, pal.berryBloom(wb.x + 1, 10, wb.z), 'translucent_crystal');
  }

  // Fresh emerald mint leaf sprig crowning the lifted slice (gy = 10..11)
  const mintPts = isLod1
    ? [
        [apexX + 5, 10, apexZ + 1], [apexX + 6, 11, apexZ + 1], [apexX + 7, 11, apexZ],
      ]
    : [
        [apexX + 4, 10, apexZ + 1], [apexX + 5, 10, apexZ + 1], [apexX + 6, 11, apexZ + 1],
        [apexX + 6, 11, apexZ + 2], [apexX + 7, 11, apexZ + 1], [apexX + 7, 11, apexZ],
        [apexX + 8, 11, apexZ],
      ];
  for (const [mx, my, mz] of mintPts) {
    const col = my === 11 ? pal.mintBright(mx, my, mz) : pal.mintDeep(mx, my, mz);
    g.set(mx, my, mz, col, 'matte_voxel');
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
    linenMain: paint('silk', 0xede6d5),
    linenEdge: paint('silk', 0xf7f2e6),

    porcelainFoot: paint('glaze', 0xd6cfc2),
    porcelainMain: paint('glaze', 0xf2ede1),
    porcelainBright: paint('glaze', 0xfcf9f0),
    porcelainRim: paint('glaze', 0xe8decb),

    grahamBase: paint('plaster', 0xa66a2e),
    grahamMid: paint('plaster', 0xc2813a),
    grahamGold: paint('plaster', 0xd99b4e),

    creamMain: paint('plaster', 0xf5efdf),
    creamBright: paint('plaster', 0xfcf9f0),

    compoteDeep: paint('glaze', 0x261d5c),
    compoteBright: paint('glaze', 0x42338a),
    berryIndigo: paint('glaze', 0x1e2559),
    berryBloom: paint('glaze', 0x4b5c9e),

    brassDeep: paint('metal', 0x997024),
    brassMid: paint('metal', 0xc79836),
    brassBright: paint('metal', 0xf0d473),

    mintDeep: paint('plaster', 0x2e7d3b),
    mintBright: paint('plaster', 0x4eb358),
  };

  // 1. Scalloped ivory linen doily grounded flush at gy = 0
  buildLinenDoily(g, pal, isLod1);

  // 2. Fluted ivory porcelain pie dish
  buildFlutedPieDish(g, pal, isLod1);

  // 3. Graham crust, cream cheese, blueberry compote & whole blueberries
  buildBlueberryPie(g, pal, isLod1);

  // 4. Cut pie wedge lifted slightly on a forged brass pie server with mint leaf
  buildServedWedgeAndBrassServer(g, pal, isLod1);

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
  min: Object.freeze({ x: -0.186, y: 0, z: -0.15 }),
  max: Object.freeze({ x: 0.186, y: 0.084, z: 0.15 }),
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
  name: '蓝莓乳酪派',
  nameEn: 'Blueberry Cream Cheese Pie',
  lore: '蕾丝亚麻垫上摆着波浪花边象牙白瓷派盘，金黄全麦饼底承托绵密乳白乳酪馅与亮泽深靛蓝莓果酱，点缀饱满整颗蓝莓，一角派块已切出轻托在点缀薄荷叶的黄铜派铲上。',
  category: 'small_prop',
  domain: 'culinary_tableware',
  craftTier: MASTER,
  tags: Object.freeze(['culinary', 'tableware', 'pie', 'blueberry', 'dessert', 'tavern_feast']),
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
    sharedMaterialKeys: Object.freeze(['glazed_ceramic', 'matte_voxel', 'translucent_crystal', 'metallic_forged']),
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
