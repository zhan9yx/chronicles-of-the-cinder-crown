/**
 * @file src/content/packs/flora/rare_crops_orchards_and_crafts/p5d_har_honeyapple_roast_goose.js
 * Session 5 Phase 5 (Wave P5F12 / Seat neon02) standalone Culinary V3.2 module:
 * `c9_har_honeyapple_roast_goose` (pack_c9_rare_crops_orchards_and_crafts).
 *
 * Sculpted Rockcandy Apple Glazed Roast Goose (`蜜苹烤鹅腿` / `Rockcandy Apple Glazed Roast Goose`):
 * - Heavy oval farmhouse stoneware roasting platter with speckled cream glaze and
 *   dark-rimmed ear lugs grounded strictly flush at y = 0 (`glazed_ceramic`, semantic culinary/tableware materials).
 * - Two plump slow-roasted goose legs glazed in glossy amber-crimson rockcandy
 *   apple syrup (`glazed_ceramic`), scored to reveal tender roast meat and finished
 *   with pleated snowy-white paper bone-end frills (semantic culinary/tableware materials).
 * - Surrounded by caramelized crimson-skinned roasted apple wedges studded with
 *   cloves, roasted rosemary sprigs (semantic culinary/tableware materials), and a pool of glistening honey
 *   roasting jus (`translucent_crystal`).
 * - Accompanied at y = 0 by a miniature burnished copper glaze boat (`metallic_forged`)
 *   filled with amber apple glaze and a two-prong carving fork.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c9_har_honeyapple_roast_goose';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c9_rare_crops_orchards_and_crafts';
export const VOXEL_SIZE = 0.006;

const VS = VOXEL_SIZE;
const GRID_W = 64;
const GRID_H = 28;
const GRID_D = 48;

const PLATTER_X = 28;
const PLATTER_Z = 22;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '蜜苹烤鹅腿',
  nameEn: 'Rockcandy Apple Glazed Roast Goose',
  category: 'small_prop',
  subCategory: 'culinary_entree',
  voxelSizeMeters: VOXEL_SIZE,
  thermal: Object.freeze({ state: 'hot', foodSurfaceY: 0.084 }),
  serving: Object.freeze({ portions: 2, style: 'stoneware_platter_roast_goose' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['roast_goose', 'honey_apple', 'stoneware_platter', 'copper_sauceboat', 'orchard', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.35, 0.10, 0.24]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.35, 0.10, 0.24]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([]),
});

export const kineticParts = Object.freeze([]);

function hash3(x, y, z) {
  let h = ((x * 374761393) ^ (y * 668265263) ^ (z * 1442695041)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function setSafe(g, x, y, z, col, mat) {
  if (x < 0 || x >= GRID_W || y < 0 || y >= GRID_H || z < 0 || z >= GRID_D) return;
  if (col != null && col !== 0) {
    g.set(x, y, z, col, mat);
  }
}

/**
 * Stamps the heavy oval farmhouse stoneware roasting platter grounded flush at gy = 0,
 * with unglazed clay foot, speckled cream glaze well, dark rim, and glistening jus.
 */
function buildStonewarePlatter(g, pal) {
  for (let y = 0; y <= 5; y += 1) {
    const rx = y === 0 ? 20.0 : (y === 1 ? 22.0 : (y === 2 ? 23.2 : (y === 3 ? 24.0 : 24.6)));
    const rz = y === 0 ? 13.5 : (y === 1 ? 15.2 : (y === 2 ? 16.2 : (y === 3 ? 17.0 : 17.6)));
    const spanX = Math.ceil(rx) + 2;
    const spanZ = Math.ceil(rz) + 1;

    for (let dz = -spanZ; dz <= spanZ; dz += 1) {
      for (let dx = -spanX; dx <= spanX; dx += 1) {
        const d = Math.hypot(dx / rx, dz / rz);
        const isLug = y >= 4 && Math.abs(dz) <= 4 && Math.abs(dx) >= rx - 1.2 && Math.abs(dx) <= rx + 1.8;
        if (d > 1.0 && !isLug) continue;

        const x = PLATTER_X + dx;
        const z = PLATTER_Z + dz;

        if (y === 0) {
          setSafe(g, x, y, z, pal.clayFoot(x, y, z), 'ceramic_stoneware');
        } else if (y <= 2) {
          const isSpeck = hash3(x, y, z) > 0.84;
          const col = isSpeck ? pal.platterSpeck(x, y, z) : pal.platterCream(x, y, z);
          setSafe(g, x, y, z, col, 'glazed_ceramic');
        } else if (y === 3) {
          if (d >= 0.86) {
            setSafe(g, x, y, z, pal.platterCream(x, y, z), 'glazed_ceramic');
          } else {
            // Shallow glistening pool of amber honey-apple roasting jus in platter well
            setSafe(g, x, y, z, pal.jusAmber(x, y, z), 'translucent_crystal');
          }
        } else {
          // Raised stoneware rim wall & twin side ear lugs (gy = 4..5)
          if (d >= 0.88 || isLug) {
            const col = y === 5 ? pal.platterRimDark(x, y, z) : pal.platterRimWarm(x, y, z);
            setSafe(g, x, y, z, col, 'glazed_ceramic');
          }
        }
      }
    }
  }
}

/**
 * Sculpts a single plump rockcandy-apple glazed roast goose leg with crispy
 * mahogany-amber skin, scored tender meat, exposed bone shank & paper frill cuff.
 */
function buildRoastGooseLeg(g, pal, ox, oz, flipZ) {
  // 1. Plump drumstick & thigh body sweeping along X from ox-10 to ox+8 (gy = 4..15)
  for (let s = -10; s <= 11; s += 1) {
    const t = (s + 10) / 21; // 0 = plump thigh back (-X), 1 = slender bone tip (+X)
    const x = ox + s;
    const zCenter = oz + Math.sin(t * Math.PI) * 1.4 * flipZ;
    const yCenter = 8.4 + Math.sin(t * Math.PI * 0.85) * 1.6 - (t > 0.72 ? (t - 0.72) * 3.5 : 0);

    let rY;
    let rZ;
    if (t < 0.62) {
      // Plump meaty thigh & drumstick belly
      const bulge = Math.sin((t / 0.62) * Math.PI * 0.88);
      rY = 2.4 + bulge * 3.1;
      rZ = 2.6 + bulge * 3.5;
    } else if (t < 0.76) {
      // Tapered ankle tendon
      const u = (t - 0.62) / 0.14;
      rY = 3.2 - u * 1.9;
      rZ = 3.4 - u * 2.0;
    } else {
      // Exposed bone shank & knuckle tip
      const isKnuckle = t > 0.92;
      rY = isKnuckle ? 1.55 : 1.05;
      rZ = isKnuckle ? 1.75 : 1.15;
    }

    const spanY = Math.ceil(rY) + 1;
    const spanZ = Math.ceil(rZ) + 1;
    for (let dy = -spanY; dy <= spanY; dy += 1) {
      for (let dz = -spanZ; dz <= spanZ; dz += 1) {
        const d = Math.hypot(dy / rY, dz / rZ);
        if (d > 1.02) continue;
        const y = Math.round(yCenter + dy);
        const z = Math.round(zCenter + dz);
        if (y < 4) continue;

        if (t >= 0.78 && t <= 0.90) {
          // Pleated snowy-white paper frill cuff (papillote) wrapping bone shank
          const rFrill = 1.9 + ((t - 0.78) / 0.12) * 0.9;
          const ang = Math.atan2(dy, dz);
          const pleat = Math.abs(Math.sin(ang * 6)) * 0.5;
          if (Math.hypot(dy, dz) <= rFrill + pleat) {
            setSafe(g, x, y, z, pleat > 0.25 ? pal.paperWhite(x, y, z) : pal.paperShade(x, y, z), 'parchment_aged');
          }
          continue;
        }

        if (t > 0.90) {
          // Exposed ivory roast bone knuckle
          setSafe(g, x, y, z, pal.boneIvory(x, y, z), 'bone_ivory');
          continue;
        }

        // Scored diamond cuts on upper skin revealing tender roast goose meat
        const isScoreCut = dy >= Math.floor(rY * 0.65) && t > 0.18 && t < 0.52 && (Math.abs((s + dz) % 5) === 0);
        if (isScoreCut) {
          setSafe(g, x, y, z, pal.gooseMeat(x, y, z), 'matte_organic');
        } else {
          // Glossy rockcandy-apple amber-crimson roast skin
          const h = hash3(x, y, z);
          let col;
          if (dy >= rY * 0.55 && h > 0.52) {
            col = pal.skinGlazeHighlight(x, y, z);
          } else if (h > 0.82 || dy < -rY * 0.3) {
            col = pal.skinCharDeep(x, y, z);
          } else {
            col = pal.skinAmberRed(x, y, z);
          }
          setSafe(g, x, y, z, col, 'glazed_ceramic');
        }
      }
    }
  }

  // Extra frilled paper cuff outer flare ring (gy = 6..11)
  const frillX = ox + 8;
  for (let dy = -2; dy <= 2; dy += 1) {
    for (let dz = -2; dz <= 2; dz += 1) {
      const r = Math.hypot(dy, dz);
      if (r < 1.2 || r > 2.5) continue;
      const y = Math.round(7.6 + dy);
      const z = Math.round(oz + dz);
      if (y < 4) continue;
      setSafe(g, frillX, y, z, pal.paperWhite(frillX, y, z), 'cloth_linen');
    }
  }
}

/**
 * Sculpts caramelized roasted apple wedges studded with cloves and roasted
 * rosemary sprigs nestled around the goose legs in the platter.
 */
function buildRoastedApplesAndHerbs(g, pal) {
  const wedges = [
    { cx: 14, cz: 15, rot: 0 },
    { cx: 15, cz: 30, rot: 1 },
    { cx: 34, cz: 11, rot: -1 },
    { cx: 38, cz: 31, rot: 0 },
  ];
  for (const w of wedges) {
    for (let dx = -3; dx <= 3; dx += 1) {
      for (let dy = 0; dy <= 3; dy += 1) {
        const arc = Math.hypot(dx / 3.5, dy / 3.2);
        if (arc > 1.05) continue;
        for (let dz = -1; dz <= 1; dz += 1) {
          const x = w.cx + dx;
          const y = 4 + dy;
          const z = w.cz + dz + Math.round(dx * 0.25 * w.rot);
          if (arc > 0.80) {
            // Rosy crimson roasted apple skin
            setSafe(g, x, y, z, pal.appleSkin(x, y, z), 'matte_organic');
          } else if (dy === 3 && Math.abs(dx) <= 1) {
            // Caramelized honey glaze gleam on wedge crest
            setSafe(g, x, y, z, pal.jusHighlight(x, y, z), 'translucent_crystal');
          } else {
            // Golden baked apple flesh
            setSafe(g, x, y, z, pal.appleFlesh(x, y, z), 'matte_organic');
          }
        }
      }
    }
    // Whole aromatic clove bud pressed into apple wedge
    setSafe(g, w.cx, 7, w.cz, pal.cloveDark(w.cx, 7, w.cz), 'matte_organic');
  }

  // Two roasted rosemary sprigs tucked along the platter interior (gy = 4..6)
  for (let s = 0; s <= 10; s += 1) {
    const rx = 20 + s;
    const rz = 32 - Math.round(s * 0.3);
    setSafe(g, rx, 4, rz, pal.rosemaryStem(rx, 4, rz), 'foliage_herb');
    if (s % 2 === 0) {
      setSafe(g, rx, 5, rz - 1, pal.rosemaryLeaf(rx, 5, rz - 1), 'foliage_herb');
      setSafe(g, rx, 5, rz + 1, pal.rosemaryLeaf(rx, 5, rz + 1), 'foliage_herb');
    }
  }
}

/**
 * Sculpts the miniature burnished copper glaze boat (grounded at gy = 0 beside
 * the platter) and the two-prong forged carving fork along the front edge.
 */
function buildCopperSauceBoatAndFork(g, pal) {
  // 1. Miniature burnished copper rockcandy-apple glaze boat (center = (55, z = 34), gy = 0..11)
  const bx = 54;
  const bz = 34;
  for (let y = 0; y <= 10; y += 1) {
    let rx;
    let rz;
    if (y <= 1) {
      rx = 3.8;
      rz = 3.2;
    } else if (y === 2) {
      rx = 2.8;
      rz = 2.4;
    } else {
      const t = (y - 3) / 7;
      rx = 3.6 + t * 2.6;
      rz = 3.0 + t * 1.6;
    }
    const spanX = Math.ceil(rx) + 1;
    const spanZ = Math.ceil(rz) + 1;
    for (let dz = -spanZ; dz <= spanZ; dz += 1) {
      for (let dx = -spanX; dx <= spanX; dx += 1) {
        const d = Math.hypot(dx / rx, dz / rz);
        if (d > 1.0) continue;
        const x = bx + dx;
        const z = bz + dz;
        const isWall = y <= 3 || d >= 0.72;
        if (isWall) {
          const col = y === 10 || y === 0
            ? pal.brassBright(x, y, z)
            : (y <= 2 ? pal.copperDark(x, y, z) : pal.copperWarm(x, y, z));
          setSafe(g, x, y, z, col, 'metallic_forged');
        } else if (y <= 8) {
          // Glistening amber rockcandy-apple glaze inside copper boat
          setSafe(g, x, y, z, y === 8 ? pal.jusHighlight(x, y, z) : pal.jusAmber(x, y, z), 'translucent_crystal');
        }
      }
    }
  }
  // Pouring lip spout on -X and curved brass handle loop on +X (gy = 6..11)
  setSafe(g, bx - 7, 9, bz, pal.copperBright(bx - 7, 9, bz), 'metallic_forged');
  setSafe(g, bx - 7, 10, bz, pal.brassBright(bx - 7, 10, bz), 'metallic_forged');
  for (let y = 5; y <= 11; y += 1) {
    const ext = (y === 5 || y === 11) ? 6 : 8;
    setSafe(g, bx + ext, y, bz, pal.brassBright(bx + ext, y, bz), 'metallic_forged');
    if (y === 5 || y === 11) {
      setSafe(g, bx + 7, y, bz, pal.brassBright(bx + 7, y, bz), 'metallic_forged');
    }
  }

  // 2. Two-prong forged carving fork resting cleanly along the front table (gy = 0..1)
  // Wooden handle (x = 14..23, z = 42..43)
  for (let x = 14; x <= 23; x += 1) {
    for (let z = 42; z <= 43; z += 1) {
      const isRivet = (x === 16 || x === 21) && z === 42;
      setSafe(g, x, 0, z, pal.forkWoodDark(x, 0, z), 'timber_oak');
      if (isRivet) {
        setSafe(g, x, 1, z, pal.brassBright(x, 1, z), 'metallic_forged');
      } else {
        setSafe(g, x, 1, z, pal.forkWood(x, 1, z), 'timber_oak');
      }
    }
  }
  // Forged steel shank & twin carving prongs (x = 24..39, z = 41..44)
  for (let x = 24; x <= 39; x += 1) {
    if (x <= 32) {
      setSafe(g, x, 0, 42, pal.steelDark(x, 0, 42), 'metallic_forged');
      setSafe(g, x, 1, 42, pal.steelBright(x, 1, 42), 'metallic_forged');
    } else {
      setSafe(g, x, 0, 41, pal.steelBright(x, 0, 41), 'metallic_forged');
      setSafe(g, x, 0, 43, pal.steelBright(x, 0, 43), 'metallic_forged');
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
    clayFoot: paint('plaster', 0x9e7d60),
    platterCream: paint('glaze', 0xe8dcc5),
    platterSpeck: paint('glaze', 0x8f7359),
    platterRimWarm: paint('glaze', 0x734429),
    platterRimDark: paint('glaze', 0x452514),

    skinAmberRed: paint('glaze', 0xa83b14),
    skinGlazeHighlight: paint('glaze', 0xe07524),
    skinCharDeep: paint('glaze', 0x5c1c08),
    gooseMeat: paint('plaster', 0xb56d55),

    paperWhite: paint('plaster', 0xfaf6eb),
    paperShade: paint('plaster', 0xded6c3),
    boneIvory: paint('plaster', 0xe8dec3),

    appleSkin: paint('plaster', 0xb82821),
    appleFlesh: paint('plaster', 0xe8b54f),
    cloveDark: paint('timber', 0x331c10),
    rosemaryStem: paint('timber', 0x4f3b22),
    rosemaryLeaf: paint('plaster', 0x3b6e35),

    jusAmber: paint('glaze', 0xc96814),
    jusHighlight: paint('glaze', 0xffae2b),

    copperWarm: paint('metal', 0xb8592b),
    copperBright: paint('metal', 0xd97d48),
    copperDark: paint('metal', 0x733316),
    brassBright: paint('metal', 0xe0b248),
    steelBright: paint('metal', 0xd4dbe3),
    steelDark: paint('metal', 0x8a95a3),
    forkWood: paint('timber', 0x59341e),
    forkWoodDark: paint('timber', 0x361e10),
  };

  // 1. Heavy oval farmhouse stoneware roasting platter grounded flush at gy = 0
  buildStonewarePlatter(g, pal);

  // 2. Two plump rockcandy-apple glazed roast goose legs with paper bone cuffs
  buildRoastGooseLeg(g, pal, 27, 17, -1);
  buildRoastGooseLeg(g, pal, 29, 27, 1);

  // 3. Caramelized roasted apple wedges, cloves & roasted rosemary sprigs
  buildRoastedApplesAndHerbs(g, pal);

  // 4. Miniature burnished copper glaze boat & two-prong carving fork at gy = 0
  buildCopperSauceBoatAndFork(g, pal);

  const handle = finish(id, g, { ...ctx, lod: lodLevel, lodLevel }, {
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
  min: Object.freeze({ x: -0.183, y: 0, z: -0.12 }),
  max: Object.freeze({ x: 0.183, y: 0.09, z: 0.12 }),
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
  name: '蜜苹烤鹅腿',
  nameEn: 'Rockcandy Apple Glazed Roast Goose',
  lore: '厚陶椭圆深盘内盛两只琥珀红亮、冰糖苹果蜜汁慢烤的肥嫩鹅腿，骨端套白纸褶袖，旁配焦糖烤苹果角、丁香与烤迷迭香，另佐红铜小酱壶与双齿烤肉叉。',
  category: 'small_prop',
  domain: 'culinary_tableware',
  craftTier: MASTER,
  tags: Object.freeze(['culinary', 'tableware', 'roast_goose', 'honey_apple', 'stoneware_platter', 'orchard']),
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
    sharedMaterialKeys: Object.freeze(['ceramic_stoneware', 'glazed_ceramic', 'translucent_crystal', 'parchment_aged', 'bone_ivory', 'matte_organic', 'cloth_linen', 'foliage_herb', 'metallic_forged', 'timber_oak']),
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
