/**
 * @file src/content/packs/culinary_tableware/tavern_feasts_brewing_crafts/p4d_crispy_roast_suckling_pig.js
 * Session 5 Phase 4 (Wave P4F26 / Seat neon03) standalone Culinary V3.2 module:
 * `c7_tav_crispy_roast_suckling_pig` (pack_c7_tavern_feasts_brewing_crafts).
 *
 * Sculpted Crispy Roast Suckling Pig (`酒馆脆皮烤乳猪` / `Crispy Roast Suckling Pig`):
 * - Heavy oval forged-pewter banquet charger platter elevated on low carved
 *   oak feet grounded flush at y = 0 across both LOD0 and LOD1 (`metallic_forged`
 *   + `matte_voxel`).
 * - Lacquered chestnut-amber crispy-skinned roast suckling pig (`glazed_ceramic`
 *   crackling lacquer + `translucent_crystal` honey-roast sheen) with tucked
 *   trotters, curled tail, rosy glazed apple in its mouth, and a fresh emerald
 *   herb wreath collar.
 * - Surrounded by roasted golden baby potatoes and honey-glazed carrots, paired
 *   with a tiny footed pewter gravy boat filled with glossy roast jus grounded
 *   at y = 0 beside the platter.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c7_tav_crispy_roast_suckling_pig';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c7_tavern_feasts_brewing_crafts';
export const VOXEL_SIZE = 0.007;

const VS = VOXEL_SIZE;
const GRID_W = 66;
const GRID_H = 24;
const GRID_D = 46;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '酒馆脆皮烤乳猪',
  nameEn: 'Crispy Roast Suckling Pig',
  category: 'small_prop',
  subCategory: 'culinary_banquet_roast',
  voxelSizeMeters: VOXEL_SIZE,
  thermal: Object.freeze({ state: 'hot', foodSurfaceY: 0.12 }),
  serving: Object.freeze({ portions: 6, style: 'banquet_charger_platter' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['roast', 'banquet', 'pig', 'platter', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.45, 0.14, 0.31]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.45, 0.14, 0.31]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([]),
});

export const kineticParts = Object.freeze([]);

/**
 * Sculpts the low carved oak feet grounded strictly flush at gy = 0..1
 * supporting the oval forged-pewter banquet charger platter (`gy = 2..5`).
 */
function buildPewterChargerAndOakFeet(g, pal, isLod1) {
  const cx = 29;
  const cz = 22;

  // 1. Four low carved oak cradle feet + twin runners grounded at gy = 0..1
  for (const sideZ of [-1, 1]) {
    const fz = cz + sideZ * 9;
    for (let x = cx - 16; x <= cx + 16; x += 1) {
      for (let dz = -1; dz <= 1; dz += 1) {
        const isFootPad = Math.abs(x - cx) >= 10 && Math.abs(x - cx) <= 16;
        if (isFootPad) {
          g.set(x, 0, fz + dz, pal.oakDeep(x, 0, fz + dz), 'matte_voxel');
        }
        g.set(x, 1, fz + dz, pal.oakMain(x, 1, fz + dz), 'matte_voxel');
      }
    }
  }

  // 2. Heavy oval forged-pewter banquet charger platter (gy = 2..5)
  for (let z = 4; z <= 40; z += 1) {
    for (let x = 2; x <= 56; x += 1) {
      const nx = (x - cx) / 25.5;
      const nz = (z - cz) / 16.2;
      const e = Math.hypot(nx, nz);
      if (e > 1.02) continue;

      // Solid pewter platter base (gy = 2)
      if (e <= 0.90) {
        g.set(x, 2, z, pal.pewterDeep(x, 2, z), 'metallic_forged');
      }
      // Flared charger rim (gy = 3..4)
      if (e >= 0.80) {
        g.set(x, 3, z, pal.pewterMid(x, 3, z), 'metallic_forged');
        if (e >= 0.91) {
          const isBead = !isLod1 && ((x + z) % 2 === 0);
          g.set(x, 4, z, isBead ? pal.pewterBright(x, 4, z) : pal.pewterMid(x, 4, z), 'metallic_forged');
        }
      } else {
        // Herb bed & golden roast jus lining the charger well (gy = 3)
        const isLeaf = ((x * 7 + z * 11) % 3 === 0);
        if (isLeaf) {
          g.set(x, 3, z, pal.herbDark(x, 3, z), 'matte_voxel');
        } else {
          g.set(x, 3, z, pal.roastJus(x, 3, z), 'translucent_crystal');
        }
      }
    }
  }

  // Forged pewter banquet handles at -X and +X (gy = 3..4)
  for (const side of [-1, 1]) {
    const hx0 = side < 0 ? 1 : 54;
    const hx1 = side < 0 ? 4 : 57;
    for (let z = cz - 3; z <= cz + 3; z += 1) {
      for (let x = hx0; x <= hx1; x += 1) {
        if ((z === cz - 3 || z === cz + 3) && (x === 1 || x === 57)) continue;
        g.set(x, 3, z, pal.pewterMid(x, 3, z), 'metallic_forged');
        g.set(x, 4, z, pal.pewterBright(x, 4, z), 'metallic_forged');
      }
    }
  }
}

/**
 * Sculpts the lacquered chestnut-amber crispy-skinned roast suckling pig with
 * tucked trotters, curled tail, rosy glazed apple in mouth, and emerald herb
 * wreath collar.
 */
function buildRoastSucklingPig(g, pal, isLod1) {
  const cz = 22;

  // 1. Plump roasted barrel torso (x = 14..36, z = 14..30, gy = 4..16)
  for (let y = 4; y <= 16; y += 1) {
    for (let z = 14; z <= 30; z += 1) {
      for (let x = 14; x <= 37; x += 1) {
        const nx = (x - 25.5) / 11.4;
        const nz = (z - cz) / 7.5;
        const ny = (y - 9.2) / 6.6;
        if (nx * nx + nz * nz + ny * ny > 1.0) continue;

        const isTopLacquer = y >= 12 && ((x * 5 + z * 7) % 3 === 0);
        const isCrispScore = !isLod1 && y >= 11 && (((x + z) % 5 === 0) || ((x - z + 40) % 5 === 0));
        if (isTopLacquer) {
          g.set(x, y, z, pal.skinGlaze(x, y, z), 'translucent_crystal');
        } else if (isCrispScore) {
          g.set(x, y, z, pal.skinChar(x, y, z), 'glazed_ceramic');
        } else {
          const col = y >= 11 ? pal.skinAmber(x, y, z) : pal.skinChestnut(x, y, z);
          g.set(x, y, z, col, 'glazed_ceramic');
        }
      }
    }
  }

  // 2. Sculpted head & snout facing +X (x = 36..45, z = 17..27, gy = 5..14)
  for (let y = 5; y <= 14; y += 1) {
    for (let z = 17; z <= 27; z += 1) {
      for (let x = 35; x <= 45; x += 1) {
        const t = Math.max(0, (x - 35) / 10);
        const rz = 5.2 - t * 2.2;
        const ry = 4.6 - t * 1.4;
        const d = Math.hypot((z - cz) / rz, (y - 9.2) / ry);
        if (d > 1.0) continue;
        // Open mouth notch at x >= 42, y = 7..10 to cradle the rosy apple
        if (x >= 42 && y >= 7 && y <= 10 && Math.abs(z - cz) <= 2) continue;

        const isEye = !isLod1 && x === 40 && y === 11 && Math.abs(z - cz) === 3;
        if (isEye) {
          g.set(x, y, z, pal.skinChar(x, y, z), 'matte_voxel');
        } else {
          const col = y >= 11 ? pal.skinAmber(x, y, z) : pal.skinChestnut(x, y, z);
          g.set(x, y, z, col, 'glazed_ceramic');
        }
      }
    }
  }

  // Crisped triangular roasted ears (x = 37..39, z = cz ± 4, gy = 13..17)
  for (const side of [-1, 1]) {
    for (let dy = 0; dy <= 3; dy += 1) {
      const gz = cz + side * (4 - Math.floor(dy * 0.4));
      for (let dx = 0; dx <= (2 - Math.floor(dy * 0.6)); dx += 1) {
        g.set(37 + dx, 13 + dy, gz, dy >= 2 ? pal.skinChar(37 + dx, 13 + dy, gz) : pal.skinAmber(37 + dx, 13 + dy, gz), 'glazed_ceramic');
      }
    }
  }

  // 3. Rosy glazed red apple nestled in the open mouth (x = 43..48, z = 20..24, gy = 7..11)
  const ax = 45.5;
  const ay = 9.0;
  for (let y = 7; y <= 11; y += 1) {
    for (let z = cz - 2; z <= cz + 2; z += 1) {
      for (let x = 43; x <= 48; x += 1) {
        const d = Math.hypot((x - ax) / 2.4, (y - ay) / 2.3, (z - cz) / 2.4);
        if (d > 1.0) continue;
        const col = y >= 10 ? pal.appleBright(x, y, z) : pal.appleCrimson(x, y, z);
        g.set(x, y, z, col, 'translucent_crystal');
      }
    }
  }
  g.set(46, 12, cz, pal.oakDeep(46, 12, cz), 'matte_voxel');
  g.set(47, 12, cz + 1, pal.herbBright(47, 12, cz + 1), 'matte_voxel');

  // 4. Four tucked roasted trotters resting on the platter (gy = 4..8)
  const legs = [
    { x0: 33, x1: 40, zSide: -1 },
    { x0: 33, x1: 40, zSide: 1 },
    { x0: 12, x1: 18, zSide: -1 },
    { x0: 12, x1: 18, zSide: 1 },
  ];
  for (const lg of legs) {
    const lz = cz + lg.zSide * 6;
    for (let x = lg.x0; x <= lg.x1; x += 1) {
      const isHoof = (lg.x0 > 25 ? x >= lg.x1 - 1 : x <= lg.x0 + 1);
      for (let y = 4; y <= 6; y += 1) {
        for (let dz = -1; dz <= 1; dz += 1) {
          if (y === 6 && Math.abs(dz) === 1) continue;
          const gz = lz + dz;
          g.set(
            x,
            y,
            gz,
            isHoof ? pal.skinChar(x, y, gz) : pal.skinChestnut(x, y, gz),
            isHoof ? 'matte_voxel' : 'glazed_ceramic',
          );
        }
      }
    }
  }

  // Curled roasted tail at -X (x = 11..14, gy = 9..12)
  const tailPts = [[14, 10, cz], [13, 11, cz], [12, 11, cz + 1], [12, 10, cz + 1], [13, 9, cz]];
  for (const [tx, ty, tz] of tailPts) {
    g.set(tx, ty, tz, pal.skinAmber(tx, ty, tz), 'glazed_ceramic');
  }

  // 5. Fresh emerald herb wreath collar encircling the neck (x = 34..37)
  for (let i = 0; i < 20; i += 1) {
    const ang = (i / 20) * Math.PI * 2;
    const wy = Math.round(9.4 + Math.sin(ang) * 5.2);
    const wz = Math.round(cz + Math.cos(ang) * 5.6);
    if (wy < 4) continue;
    const wx = 35 + (i % 2);
    g.set(wx, wy, wz, i % 3 === 0 ? pal.herbBright(wx, wy, wz) : pal.herbMain(wx, wy, wz), 'matte_voxel');
    if (!isLod1) {
      g.set(wx + 1, wy, wz, pal.herbDark(wx + 1, wy, wz), 'matte_voxel');
    }
  }
}

/**
 * Arranges roasted golden baby potatoes and honey-glazed carrots around the
 * suckling pig inside the pewter charger.
 */
function buildBanquetSides(g, pal, isLod1) {
  // 1. Roasted golden baby potatoes (gy = 4..6)
  const potatoes = [
    { x: 10, z: 22 }, { x: 16, z: 12 }, { x: 25, z: 11 },
    { x: 33, z: 11 }, { x: 43, z: 14 }, { x: 17, z: 32 },
    { x: 26, z: 33 }, { x: 35, z: 33 },
  ];
  for (const p of potatoes) {
    for (let y = 4; y <= 6; y += 1) {
      const r = y === 6 ? 1.5 : 2.1;
      for (let dz = -2; dz <= 2; dz += 1) {
        for (let dx = -2; dx <= 2; dx += 1) {
          if (Math.hypot(dx, dz) > r) continue;
          const gx = p.x + dx;
          const gz = p.z + dz;
          const isCut = y === 6 && Math.hypot(dx, dz) <= 1.0;
          g.set(gx, y, gz, isCut ? pal.potatoCream(gx, y, gz) : pal.potatoGold(gx, y, gz), 'matte_voxel');
        }
      }
    }
  }

  // 2. Honey-glazed roasted carrots (gy = 4..5)
  const carrots = [
    { x0: 19, z0: 12, dx: 1, dz: -0.2, len: 5 },
    { x0: 29, z0: 10, dx: 1, dz: 0.2, len: 5 },
    { x0: 21, z0: 33, dx: 1, dz: 0.1, len: 5 },
    { x0: 39, z0: 31, dx: 0.8, dz: -0.4, len: 5 },
    { x0: 47, z0: 19, dx: 0.3, dz: 1, len: 4 },
  ];
  for (const c of carrots) {
    for (let i = 0; i <= c.len; i += 1) {
      const gx = Math.round(c.x0 + c.dx * i);
      const gz = Math.round(c.z0 + c.dz * i);
      if (i === 0) {
        g.set(gx, 4, gz, pal.herbBright(gx, 4, gz), 'matte_voxel');
      } else {
        const isGlaze = !isLod1 && i % 2 === 0;
        g.set(gx, 4, gz, pal.carrotOrange(gx, 4, gz), 'matte_voxel');
        g.set(gx, 5, gz, isGlaze ? pal.carrotGlaze(gx, 5, gz) : pal.carrotOrange(gx, 5, gz), isGlaze ? 'translucent_crystal' : 'matte_voxel');
      }
    }
  }
}

/**
 * Sculpts a tiny footed pewter gravy boat grounded strictly flush at gy = 0
 * beside the front-right corner of the banquet charger, filled with glossy jus.
 */
function buildTinyGravyBoat(g, pal) {
  const bx = 59;
  const bz = 36;

  // Grounded oval pewter foot (gy = 0..1)
  for (let dz = -4; dz <= 4; dz += 1) {
    for (let dx = -3; dx <= 3; dx += 1) {
      if (Math.hypot(dx / 2.8, dz / 3.8) > 1.0) continue;
      g.set(bx + dx, 0, bz + dz, pal.pewterDeep(bx + dx, 0, bz + dz), 'metallic_forged');
      if (Math.hypot(dx / 2.0, dz / 2.8) <= 1.0) {
        g.set(bx + dx, 1, bz + dz, pal.pewterMid(bx + dx, 1, bz + dz), 'metallic_forged');
      }
    }
  }

  // Boat belly, pouring lip (-Z), and glossy roast gravy interior (gy = 2..6)
  for (let y = 2; y <= 6; y += 1) {
    const rx = y === 2 ? 3.2 : (3.6 + (y - 2) * 0.25);
    const rz = y === 2 ? 4.6 : (5.2 + (y - 2) * 0.35);
    for (let dz = -7; dz <= 7; dz += 1) {
      for (let dx = -5; dx <= 5; dx += 1) {
        const e = Math.hypot(dx / rx, dz / rz);
        if (e > 1.0) continue;
        const gx = bx + dx;
        const gz = bz + dz;
        if (y === 2 || e >= 0.70) {
          const col = y === 6 ? pal.pewterBright(gx, y, gz) : pal.pewterMid(gx, y, gz);
          g.set(gx, y, gz, col, 'metallic_forged');
        } else if (y >= 3 && y <= 5) {
          g.set(gx, y, gz, y === 5 ? pal.roastJusBright(gx, y, gz) : pal.roastJus(gx, y, gz), 'translucent_crystal');
        }
      }
    }
  }

  // Pointed pouring spout on -Z and curved loop handle on +Z
  g.set(bx, 6, bz - 7, pal.pewterBright(bx, 6, bz - 7), 'metallic_forged');
  g.set(bx, 5, bz - 7, pal.pewterMid(bx, 5, bz - 7), 'metallic_forged');
  for (let y = 3; y <= 6; y += 1) {
    g.set(bx, y, bz + 7, pal.pewterMid(bx, y, bz + 7), 'metallic_forged');
    if (y === 4 || y === 5) {
      g.set(bx, y, bz + 8, pal.pewterBright(bx, y, bz + 8), 'metallic_forged');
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
    oakDeep: paint('timber', 0x472c18),
    oakMain: paint('timber', 0x6b4324),

    pewterDeep: paint('metal', 0x5c636e),
    pewterMid: paint('metal', 0x8a939e),
    pewterBright: paint('metal', 0xbcc5cf),

    skinChestnut: paint('glaze', 0x8f3c14),
    skinAmber: paint('glaze', 0xb8561c),
    skinGlaze: paint('glaze', 0xd97626),
    skinChar: paint('plaster', 0x4f1e0a),

    appleCrimson: paint('glaze', 0xc91e26),
    appleBright: paint('glaze', 0xf03842),

    herbDark: paint('plaster', 0x2b5926),
    herbMain: paint('plaster', 0x3f8034),
    herbBright: paint('plaster', 0x62ad4c),

    potatoGold: paint('plaster', 0xc98d3c),
    potatoCream: paint('plaster', 0xf2df9b),
    carrotOrange: paint('plaster', 0xe66a19),
    carrotGlaze: paint('glaze', 0xf78f28),

    roastJus: paint('glaze', 0x6b2c0f),
    roastJusBright: paint('glaze', 0x994218),
  };

  // 1. Low oak feet & heavy oval forged-pewter banquet charger platter (gy = 0..5)
  buildPewterChargerAndOakFeet(g, pal, isLod1);

  // 2. Lacquered chestnut-amber crispy roast suckling pig, apple & herb wreath
  buildRoastSucklingPig(g, pal, isLod1);

  // 3. Roasted golden baby potatoes & honey-glazed carrots
  buildBanquetSides(g, pal, isLod1);

  // 4. Tiny footed pewter gravy boat grounded at gy = 0 beside the platter
  buildTinyGravyBoat(g, pal);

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
  min: Object.freeze({ x: -0.231, y: 0, z: -0.161 }),
  max: Object.freeze({ x: 0.231, y: 0.14, z: 0.161 }),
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
  name: '酒馆脆皮烤乳猪',
  nameEn: 'Crispy Roast Suckling Pig',
  lore: '低矮橡木脚架托起厚重椭圆锻锡宴会大盘，通体栗琥珀琉璃脆皮的烤乳猪口衔红润蜜苹果、颈绕翠绿香草花环，四周铺满烤金黄小土豆与蜜汁胡萝卜，旁配精致锻锡肉汁船。',
  category: 'small_prop',
  domain: 'culinary_tableware',
  craftTier: MASTER,
  tags: Object.freeze(['culinary', 'tableware', 'roast', 'banquet', 'suckling_pig', 'tavern_feast']),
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
    declaredVertices: 26000,
    maxDrawCalls: 4,
    declaredDrawCalls: 4,
    sharedMaterialKeys: Object.freeze(['metallic_forged', 'glazed_ceramic', 'translucent_crystal', 'matte_voxel']),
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
