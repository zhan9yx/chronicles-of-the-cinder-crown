/**
 * @file src/content/packs/cultures/neutral_clockwork_relic_expedition/p5d_expedition_tin_braised_beef_pie.js
 * Session 5 Phase 5 (Wave P5F01 / Seat neon03) standalone Culinary V3.2 module:
 * `c3_cw_dish_expedition_tin_braised_beef_pie` (pack_c3_culture_clockwork_relic_expedition).
 *
 * Sculpted Expedition Insulated Copper-Tin Braised Beef Pie
 * (`考工保温铜盒浓汁炖牛肉馅饼` / `Expedition Insulated Copper-Tin Braised Beef Pie`):
 * - Double-walled riveted red-copper and tinned-steel expedition mess box
 *   grounded flush at y = 0 across both LOD0 and LOD1 (`metallic_forged`),
 *   fitted with brass corner straps, toggle clasp latches, and a propped-open
 *   hinged insulated lid leaning behind the rear wall.
 * - Golden woven lattice-crust braised beef pie nestled inside (semantic culinary/tableware materials +
 *   `glazed_ceramic`), with one corner cleanly cut open to expose glossy
 *   black-pepper beef gravy (`translucent_crystal`), braised beef chunks,
 *   orange carrot cubes, golden potatoes, and herb flecks.
 * - Paired beside the mess tin with a hinged folding steel field fork
 *   (`metallic_forged`) and a cork-stoppered brass-collared spice vial
 *   (`translucent_crystal` + semantic culinary/tableware materials), both grounded flush at y = 0.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c3_cw_dish_expedition_tin_braised_beef_pie';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c3_culture_clockwork_relic_expedition';
export const VOXEL_SIZE = 0.006;

const VS = VOXEL_SIZE;
const GRID_W = 64;
const GRID_H = 26;
const GRID_D = 48;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '考工保温铜盒浓汁炖牛肉馅饼',
  nameEn: 'Expedition Insulated Copper-Tin Braised Beef Pie',
  category: 'small_prop',
  subCategory: 'culinary_expedition_ration',
  voxelSizeMeters: VOXEL_SIZE,
  thermal: Object.freeze({ state: 'hot', foodSurfaceY: 0.072 }),
  serving: Object.freeze({ portions: 2, style: 'insulated_mess_tin' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['expedition', 'mess_tin', 'beef_pie', 'clockwork', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.36, 0.14, 0.27]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.36, 0.14, 0.27]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([]),
});

export const kineticParts = Object.freeze([]);

/**
 * Sculpts the double-walled riveted copper-and-tin expedition mess box
 * grounded strictly flush at gy = 0..10, plus its hinged lid propped open
 * behind the rear wall (`metallic_forged`).
 */
function buildExpeditionMessTinAndLid(g, pal) {
  const x0 = 10;
  const x1 = 44;
  const z0 = 16;
  const z1 = 38;

  // 1. Insulated double-walled copper-tin mess box (gy = 0..10)
  for (let y = 0; y <= 10; y += 1) {
    for (let z = z0; z <= z1; z += 1) {
      for (let x = x0; x <= x1; x += 1) {
        // Chamfered expedition tin corners
        const cornerDist = Math.min(x - x0, x1 - x) + Math.min(z - z0, z1 - z);
        if (cornerDist < 2) continue;

        const isOuterWall = x <= x0 + 1 || x >= x1 - 1 || z <= z0 + 1 || z >= z1 - 1;
        const isInnerLiner = !isOuterWall && (x === x0 + 2 || x === x1 - 2 || z === z0 + 2 || z === z1 - 2);

        if (y <= 1) {
          // Grounded heavy copper-tin base at gy = 0..1
          const col = y === 0 ? pal.copperDeep(x, y, z) : pal.tinLining(x, y, z);
          g.set(x, y, z, col, 'metallic_forged');
          continue;
        }

        if (isOuterWall) {
          const isCornerStrap = (x <= x0 + 3 || x >= x1 - 3) && (z <= z0 + 3 || z >= z1 - 3);
          const isMidBand = y === 5 || y === 6;
          const isRivet = (y === 3 || y === 8) && ((x - x0) % 6 === 3 || (z - z0) % 6 === 3);
          let col;
          if (y === 10) {
            col = pal.brassBright(x, y, z);
          } else if (isRivet) {
            col = pal.brassBright(x, y, z);
          } else if (isCornerStrap || isMidBand) {
            col = pal.brassMid(x, y, z);
          } else {
            col = ((x + y + z) % 5 === 0) ? pal.copperBright(x, y, z) : pal.copperMain(x, y, z);
          }
          g.set(x, y, z, col, 'metallic_forged');
        } else if (isInnerLiner) {
          // Gleaming inner tinned-steel insulation wall
          g.set(x, y, z, pal.tinLining(x, y, z), 'metallic_forged');
        }
      }
    }
  }

  // 2. Side toggle clasp latches on -X and +X (gy = 5..9)
  for (const side of [-1, 1]) {
    const lx = side < 0 ? x0 - 1 : x1 + 1;
    for (let y = 5; y <= 9; y += 1) {
      for (let z = 25; z <= 29; z += 1) {
        if (y === 6 && z === 27) continue;
        const col = y === 9 || y === 5 ? pal.brassBright(lx, y, z) : pal.steelMid(lx, y, z);
        g.set(lx, y, z, col, 'metallic_forged');
      }
    }
  }

  // 3. Rear brass hinge barrels along z = z0 - 1 (gy = 9..10)
  for (const hx of [16, 17, 18, 36, 37, 38]) {
    g.set(hx, 9, z0 - 1, pal.brassMid(hx, 9, z0 - 1), 'metallic_forged');
    g.set(hx, 10, z0 - 1, pal.brassBright(hx, 10, z0 - 1), 'metallic_forged');
  }

  // 4. Propped-open insulated copper-tin lid leaning backward behind the box (z = 6..15, gy = 9..21)
  for (let step = 0; step <= 11; step += 1) {
    const ly = 10 + step;
    const lz = Math.round(15 - step * 0.65);
    for (let x = x0; x <= x1; x += 1) {
      if ((step === 0 || step === 11) && (x === x0 || x === x1)) continue;
      const isEdge = step <= 1 || step >= 10 || x <= x0 + 1 || x >= x1 - 1;
      const isSealMedallion = !isEdge && step >= 4 && step <= 7 && x >= 24 && x <= 30;
      // Front face (facing +Z, gleaming tin-lined interior)
      g.set(
        x,
        ly,
        lz,
        isEdge ? pal.brassMid(x, ly, lz) : pal.tinBright(x, ly, lz),
        'metallic_forged',
      );
      // Outer copper shell back face (lz - 1)
      g.set(
        x,
        ly,
        lz - 1,
        isSealMedallion ? pal.brassBright(x, ly, lz - 1) : (isEdge ? pal.brassMid(x, ly, lz - 1) : pal.copperMain(x, ly, lz - 1)),
        'metallic_forged',
      );
    }
  }
}

/**
 * Sculpts the golden woven lattice-crust braised beef pie nestled inside the
 * mess tin, with one front-right corner cut open to reveal thick black-pepper
 * beef gravy, tender beef chunks, orange carrot cubes, and golden potatoes.
 */
function buildLatticeBeefPie(g, pal) {
  const xMin = 13;
  const xMax = 41;
  const zMin = 19;
  const zMax = 35;

  // 1. Golden pastry base, crimped perimeter crust, and braised stew interior (gy = 2..11)
  for (let z = zMin; z <= zMax; z += 1) {
    for (let x = xMin; x <= xMax; x += 1) {
      const isCornerCut = x >= 31 && z >= 27;
      const isRim = x <= xMin + 1 || x >= xMax - 1 || z <= zMin + 1 || z >= zMax - 1;

      // Bottom pastry crust at gy = 2
      g.set(x, 2, z, pal.crustBase(x, 2, z), 'baked_pastry');

      if (isRim && !isCornerCut) {
        // Thick crimped golden-brown outer pie crust wall (gy = 3..11)
        for (let y = 3; y <= 11; y += 1) {
          const isCrimp = y === 11 && ((x + z) % 2 === 0);
          const col = y >= 10
            ? (isCrimp ? pal.crustEggWash(x, y, z) : pal.crustGold(x, y, z))
            : pal.crustMid(x, y, z);
          g.set(x, y, z, col, y === 11 && isCrimp ? 'glazed_ceramic' : 'matte_organic');
        }
        continue;
      }

      // Savory braised beef & root-veg stew filling (gy = 3..9)
      const fillTopY = isCornerCut ? 7 : 9;
      for (let y = 3; y <= fillTopY; y += 1) {
        if (y === fillTopY) {
          const hash = Math.abs(x * 13 + z * 7 + y * 5) % 11;
          if (hash === 0 || hash === 4) {
            g.set(x, y, z, pal.beefBraised(x, y, z), 'matte_organic');
          } else if (hash === 1) {
            g.set(x, y, z, pal.carrotOrange(x, y, z), 'matte_organic');
          } else if (hash === 2) {
            g.set(x, y, z, pal.potatoGold(x, y, z), 'matte_organic');
          } else if (hash === 3) {
            g.set(x, y, z, pal.pepperHerb(x, y, z), 'foliage_herb');
          } else {
            g.set(x, y, z, pal.gravyMahogany(x, y, z), 'translucent_crystal');
          }
        } else {
          g.set(x, y, z, pal.gravyDeep(x, y, z), 'glazed_amber');
        }
      }

      // Woven golden lattice pastry crust strips spanning the uncut pie top (gy = 10..11)
      if (!isCornerCut) {
        const stripA = ((x + z) % 5 <= 1);
        const stripB = (((x - z + 60) % 5) <= 1);
        if (stripA || stripB) {
          // Over-under weave relief height (gy = 10..11)
          const isOver = stripA && (!stripB || ((Math.floor((x + z) / 5) + Math.floor((x - z + 60) / 5)) % 2 === 0));
          g.set(x, 10, z, pal.crustGold(x, 10, z), 'baked_pastry');
          if (isOver) {
            const isGlaze = ((x * 3 + z * 5) % 3 === 0);
            g.set(
              x,
              11,
              z,
              isGlaze ? pal.crustEggWash(x, 11, z) : pal.crustGold(x, 11, z),
              isGlaze ? 'glazed_ceramic' : 'matte_organic',
            );
          }
        } else {
          // Glimpse of glossy dark mahogany gravy bubbling between lattice diamonds
          g.set(x, 10, z, pal.gravyMahogany(x, 10, z), 'translucent_crystal');
        }
      }
    }
  }

  // 2. Sculpted braised beef chunks, carrot coins & golden potato cubes visible in the cut corner (gy = 7..9)
  const beefCubes = [
    { x: 33, z: 29 },
    { x: 37, z: 31 },
    { x: 34, z: 33 },
  ];
  for (const b of beefCubes) {
    for (let dy = 0; dy <= 1; dy += 1) {
      for (let dz = 0; dz <= 1; dz += 1) {
        for (let dx = 0; dx <= 1; dx += 1) {
          const gx = b.x + dx;
          const gz = b.z + dz;
          const gy = 8 + dy;
          const isGlaze = dy === 1 && dx === 0 && dz === 0;
          g.set(
            gx,
            gy,
            gz,
            isGlaze ? pal.gravyBright(gx, gy, gz) : pal.beefBraised(gx, gy, gz),
            isGlaze ? 'glazed_ceramic' : 'matte_organic',
          );
        }
      }
    }
  }

  const vegBits = [
    { x: 36, z: 28, carrot: true },
    { x: 39, z: 33, carrot: true },
    { x: 32, z: 32, carrot: false },
    { x: 38, z: 29, carrot: false },
  ];
  for (const v of vegBits) {
    for (let dz = 0; dz <= 1; dz += 1) {
      for (let dx = 0; dx <= 1; dx += 1) {
        const col = v.carrot ? pal.carrotOrange(v.x + dx, 8, v.z + dz) : pal.potatoGold(v.x + dx, 8, v.z + dz);
        g.set(v.x + dx, 8, v.z + dz, col, 'matte_organic');
      }
    }
  }
}

/**
 * Sculpts the hinged folding forged-steel expedition fork along the front
 * edge (`gy = 0..1`) and the cork-stoppered brass-collared seasoning vial
 * beside the right side of the mess tin (`gy = 0..11`).
 */
function buildFoldingForkAndSpiceVial(g, pal) {
  // 1. Hinged folding steel field fork grounded strictly flush at gy = 0 (z = 42..44, x = 13..42)
  const fz = 43;
  // Skeletal wire-frame folding handle (x = 13..26)
  for (let x = 13; x <= 26; x += 1) {
    const isEnd = x <= 14 || x >= 25;
    g.set(x, 0, fz - 1, pal.steelMid(x, 0, fz - 1), 'metallic_forged');
    g.set(x, 0, fz + 1, pal.steelMid(x, 0, fz + 1), 'metallic_forged');
    if (isEnd) {
      g.set(x, 0, fz, pal.steelMid(x, 0, fz), 'metallic_forged');
    }
  }
  // Brass folding pivot hinge joint (x = 27..29)
  for (let x = 27; x <= 29; x += 1) {
    g.set(x, 0, fz, pal.brassMid(x, 0, fz), 'metallic_forged');
    g.set(x, 1, fz, pal.brassBright(x, 1, fz), 'metallic_forged');
  }
  // Steel fork neck & flared shoulder (x = 30..35)
  for (let x = 30; x <= 35; x += 1) {
    g.set(x, 0, fz, pal.steelBright(x, 0, fz), 'metallic_forged');
    if (x >= 34) {
      g.set(x, 0, fz - 1, pal.steelMid(x, 0, fz - 1), 'metallic_forged');
      g.set(x, 0, fz + 1, pal.steelMid(x, 0, fz + 1), 'metallic_forged');
    }
  }
  // Three forged steel tines (x = 36..42)
  for (let x = 36; x <= 42; x += 1) {
    const y = x >= 41 ? 1 : 0;
    g.set(x, y, fz - 1, pal.steelBright(x, y, fz - 1), 'metallic_forged');
    g.set(x, y, fz, pal.steelBright(x, y, fz), 'metallic_forged');
    g.set(x, y, fz + 1, pal.steelBright(x, y, fz + 1), 'metallic_forged');
  }

  // 2. Cork-stoppered brass-collared seasoning vial grounded flush at gy = 0 (vx = 53, vz = 28)
  const vx = 53;
  const vz = 28;
  for (let y = 0; y <= 11; y += 1) {
    let rOut = 4.2;
    let rIn = 2.9;
    if (y === 0) {
      rOut = 3.8;
      rIn = 0;
    } else if (y === 1) {
      rOut = 4.2;
      rIn = 0;
    } else if (y === 7) {
      rOut = 3.4;
      rIn = 2.2;
    } else if (y === 8) {
      rOut = 2.6;
      rIn = 1.6;
    } else if (y >= 9) {
      rOut = y === 11 ? 2.1 : 2.3;
      rIn = 0;
    }

    for (let dz = -5; dz <= 5; dz += 1) {
      for (let dx = -5; dx <= 5; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rOut) continue;
        const gx = vx + dx;
        const gz = vz + dz;

        if (y >= 9) {
          // Tapered cork stopper
          g.set(gx, y, gz, y === 11 ? pal.corkBright(gx, y, gz) : pal.corkMain(gx, y, gz), 'timber_oak');
        } else if (y === 8 && r >= rIn) {
          // Brass neck reinforcement collar
          g.set(gx, y, gz, pal.brassBright(gx, y, gz), 'metallic_forged');
        } else if (r >= rIn) {
          // Thick amber glass vial wall
          g.set(gx, y, gz, pal.vialGlass(gx, y, gz), 'translucent_crystal');
        } else if (y >= 2 && y <= 6) {
          // Spiced peppercorn & herb oil contents inside the vial
          const isPepper = (gx * 7 + y * 5 + gz * 11) % 4 === 0;
          g.set(
            gx,
            y,
            gz,
            isPepper ? pal.pepperBlack(gx, y, gz) : pal.spiceOil(gx, y, gz),
            isPepper ? 'matte_organic' : 'translucent_crystal',
          );
        }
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
  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  const pal = {
    copperDeep: paint('metal', 0x87381c),
    copperMain: paint('metal', 0xc25b2d),
    copperBright: paint('metal', 0xe6844e),

    brassMid: paint('metal', 0xc49533),
    brassBright: paint('metal', 0xf0d473),

    tinLining: paint('metal', 0xbac4cf),
    tinBright: paint('metal', 0xdce4ec),
    steelMid: paint('metal', 0x848f9c),
    steelBright: paint('metal', 0xcfd9e3),

    crustBase: paint('plaster', 0x995a22),
    crustMid: paint('plaster', 0xb8702c),
    crustGold: paint('plaster', 0xd9933c),
    crustEggWash: paint('glaze', 0xe8a440),

    gravyDeep: paint('plaster', 0x3b180b),
    gravyMahogany: paint('glaze', 0x5c220e),
    gravyBright: paint('glaze', 0x823418),
    beefBraised: paint('plaster', 0x4f2010),
    carrotOrange: paint('plaster', 0xe86c1a),
    potatoGold: paint('plaster', 0xe8c974),
    pepperHerb: paint('plaster', 0x3f7d32),

    vialGlass: paint('glaze', 0xc9e3dc),
    spiceOil: paint('glaze', 0xba6e18),
    pepperBlack: paint('plaster', 0x26211e),
    corkMain: paint('timber', 0xb0804c),
    corkBright: paint('timber', 0xc99a63),
  };

  // 1. Riveted double-walled copper-tin mess box & propped-open insulated lid
  buildExpeditionMessTinAndLid(g, pal);

  // 2. Golden woven lattice-crust braised beef pie with cut corner reveal
  buildLatticeBeefPie(g, pal);

  // 3. Hinged folding steel field fork & cork-stoppered spice vial
  buildFoldingForkAndSpiceVial(g, pal);

  const handle = finish(id, g, { ...ctx, lodLevel, lod: lodLevel }, {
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
  min: Object.freeze({ x: -0.18, y: 0, z: -0.132 }),
  max: Object.freeze({ x: 0.18, y: 0.132, z: 0.132 }),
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
  name: '考工保温铜盒浓汁炖牛肉馅饼',
  nameEn: 'Expedition Insulated Copper-Tin Braised Beef Pie',
  lore: '专为深层古遗迹测绘队设计的双层铆接红铜保温饭盒，扣锁掀开后是金黄网格酥皮包裹的黑椒根蔬浓汁炖牛肉馅饼，一角切开露出浓稠肉汁与炖牛肉块，旁配折叠铁叉与软木塞调味小瓶。',
  category: 'small_prop',
  domain: 'culinary_tableware',
  craftTier: MASTER,
  tags: Object.freeze(['culinary', 'tableware', 'expedition', 'mess_tin', 'beef_pie', 'clockwork']),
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
    sharedMaterialKeys: Object.freeze(['metallic_forged', 'baked_pastry', 'matte_organic', 'foliage_herb', 'translucent_crystal', 'glazed_amber', 'timber_oak', 'glazed_ceramic']),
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
