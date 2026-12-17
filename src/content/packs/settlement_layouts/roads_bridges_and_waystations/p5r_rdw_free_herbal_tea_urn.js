/**
 * @file src/content/packs/settlement_layouts/roads_bridges_and_waystations/p5r_rdw_free_herbal_tea_urn.js
 * Session 5 Phase 5 - Wave P5F17 (Roadside Charity Herbal-Tea Urn).
 *
 * Implements the V3.2 Mastercraft relic waystation prop
 * `c10_rdw_free_herbal_tea_urn`
 * (`pack_c10_roads_bridges_and_waystations`):
 * - Weathered bluestone roadside base plinth and side cup-shelf grounded
 *   strictly flush at y = 0 across both LOD0 and LOD1 (`matte_organic`).
 * - Four nodal bamboo posts anchored with forged-iron foot brackets
 *   (`metallic_forged`) supporting a pitched split-bamboo tile shade roof
 *   and a vermilion-red calligraphy charity-tea placard ("Free Tea").
 * - Large pot-bellied celadon-glazed stoneware herbal-tea urn (`glazed_ceramic`)
 *   with a half-open timber lid, glistening amber cooling tea surface
 *   (`translucent_crystal`), a long bamboo ladle resting across the rim, and
 *   coarse glazed ceramic bowls arranged on the stone side-bench.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c10_rdw_free_herbal_tea_urn';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c10_roads_bridges_and_waystations';
export const VOXEL_SIZE = 0.02;

const VS = VOXEL_SIZE;
const GRID_W = 72;
const GRID_H = 104;
const GRID_D = 62;
const CX = 36;
const CZ = 31;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '路边凉茶缸',
  nameEn: 'Roadside Charity Herbal-Tea Urn',
  category: 'relic',
  subCategory: 'waystation_charity_tea_urn',
  voxelSizeMeters: VOXEL_SIZE,
  landmark: Object.freeze({ role: 'roadside_refreshment_shelter' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['tea_urn', 'waystation', 'bamboo_shelter', 'celadon', 'charity', 'relic']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([1.34, 1.98, 1.14]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([1.34, 1.98, 1.14]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'drink_charity_tea',
      kind: 'interact',
      offset: Object.freeze([0, 0.95, 0.65]),
    }),
  ]),
});

export const kineticParts = Object.freeze([]);

function inBounds(x, y, z) {
  return x >= 1 && x < GRID_W - 1 && y >= 0 && y < GRID_H - 1 && z >= 1 && z < GRID_D - 1;
}

/**
 * 1. Builds the weathered bluestone roadside plinth grounded strictly flush at
 * gy = 0..8, plus a stepped bluestone side-bench on the right (+X) for bowls.
 */
function buildBluestonePlinthAndBench(g, pal) {
  // Main bluestone platform (gy = 0..8): dx in [-29..29], dz in [-21..21]
  for (let y = 0; y <= 8; y++) {
    const inset = y === 8 ? 1 : 0;
    for (let dx = -29 + inset; dx <= 29 - inset; dx++) {
      for (let dz = -21 + inset; dz <= 21 - inset; dz++) {
        if (Math.abs(dx) === 29 - inset && Math.abs(dz) === 21 - inset) continue;
        const x = CX + dx;
        const z = CZ + dz;
        if (!inBounds(x, y, z)) continue;

        const hash = ((x * 23 + y * 17 + z * 31) >>> 0) % 19;
        const isBlockSeam = (dx % 12 === 0 || dz % 10 === 0) && y >= 1;
        const isMoss = y === 8 && hash <= 1 && (Math.abs(dx) >= 22 || Math.abs(dz) >= 16);

        let col = pal.stoneMid;
        if (isMoss) col = pal.mossMid;
        else if (y === 0) col = pal.stoneDark;
        else if (isBlockSeam) col = pal.stoneShadow;
        else if (y === 8) col = hash <= 3 ? pal.stoneMid : pal.stoneLight;
        else if (hash <= 3) col = pal.stoneDark;
        g.set(x, y, z, col, 'matte_organic');
      }
    }
  }

  // Raised low bluestone side-bench on the right (+X: dx = +11..+24, dz = -10..+12, gy = 9..16)
  for (let y = 9; y <= 16; y++) {
    const isSlabTop = y >= 14;
    for (let dx = 11; dx <= 24; dx++) {
      for (let dz = -10; dz <= 12; dz++) {
        // Two stone bench legs underneath the top slab
        if (!isSlabTop && dz > -7 && dz < 9) continue;
        const x = CX + dx;
        const z = CZ + dz;
        if (!inBounds(x, y, z)) continue;
        const hash = ((x * 19 + y * 13 + z * 29) >>> 0) % 13;
        const col = y === 16 ? pal.stoneLight : (hash <= 2 ? pal.stoneDark : pal.stoneMid);
        g.set(x, y, z, col, 'matte_organic');
      }
    }
  }
}

/**
 * 2. Builds the four nodal bamboo shelter posts with forged-iron base brackets,
 * cross-beams, pitched split-bamboo tile roof (gy = 74..98), and the hanging
 * vermilion charity-tea calligraphy placard.
 */
function buildBambooShadeShelter(g, pal) {
  const postCoords = [
    [CX - 25, CZ - 17],
    [CX + 25, CZ - 17],
    [CX - 25, CZ + 17],
    [CX + 25, CZ + 17],
  ];

  // Four sturdy nodal bamboo corner posts (gy = 8..78) with forged iron foot brackets
  for (const [px, pz] of postCoords) {
    for (let y = 8; y <= 78; y++) {
      const isBracket = y <= 13;
      const isNode = !isBracket && (y % 11 === 0);
      const rad = isBracket ? 2.4 : (isNode ? 2.2 : 1.9);

      for (let dx = -2; dx <= 2; dx++) {
        for (let dz = -2; dz <= 2; dz++) {
          if (Math.hypot(dx, dz) > rad) continue;
          const x = px + dx;
          const z = pz + dz;
          if (!inBounds(x, y, z)) continue;

          if (isBracket) {
            g.set(x, y, z, y === 13 ? pal.ironHighlight : pal.ironBody, 'metallic_forged');
          } else if (isNode) {
            g.set(x, y, z, pal.bambooDark, 'matte_organic');
          } else {
            g.set(x, y, z, (dx + dz) % 2 === 0 ? pal.bambooLight : pal.bambooMid, 'matte_organic');
          }
        }
      }
    }
  }

  // Horizontal bamboo eaves purlins & tie beams (gy = 73..76) + iron joint collars
  for (let x = CX - 26; x <= CX + 26; x++) {
    for (const pz of [CZ - 17, CZ + 17]) {
      for (let dy = 0; dy <= 2; dy++) {
        for (let dz = -1; dz <= 1; dz++) {
          const isIronBand = Math.abs(x - (CX - 25)) <= 2 || Math.abs(x - (CX + 25)) <= 2;
          g.set(x, 73 + dy, pz + dz, isIronBand ? pal.ironBody : (dy === 2 ? pal.bambooLight : pal.bambooMid), isIronBand ? 'metallic_forged' : 'matte_organic');
        }
      }
    }
  }
  for (let z = CZ - 18; z <= CZ + 18; z++) {
    for (const px of [CX - 25, CX + 25]) {
      for (let dy = 0; dy <= 2; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          g.set(px + dx, 75 + dy, z, dy === 2 ? pal.bambooLight : pal.bambooDark, 'matte_organic');
        }
      }
    }
  }

  // Back slatted bamboo windbreak rail (z = CZ - 17, gy = 30..34)
  for (let x = CX - 24; x <= CX + 24; x++) {
    for (let y = 30; y <= 33; y++) {
      g.set(x, y, CZ - 17, y === 33 ? pal.bambooLight : pal.bambooMid, 'matte_organic');
    }
  }

  // Pitched split-bamboo tile shade roof (gable along X, ridge at z = CZ, gy = 76..98)
  for (let dx = -33; dx <= 33; dx++) {
    const x = CX + dx;
    for (let dz = -27; dz <= 27; dz++) {
      const z = CZ + dz;
      const distFromRidge = Math.abs(dz);
      // Graceful slight concave eave curve
      const roofY = Math.round(95.5 - distFromRidge * 0.72 + (distFromRidge * distFromRidge) * 0.005);
      // Half-round bamboo roof tile corrugation along X every 3 voxels
      const tileChannel = Math.abs((dx + 60) % 3) === 0;
      const tileLift = tileChannel ? 1 : 0;

      for (let dy = 0; dy <= 2; dy++) {
        const y = roofY + dy + (dy === 2 ? tileLift : 0);
        if (!inBounds(x, y, z)) continue;

        const isRidgeCap = distFromRidge <= 2 && dy >= 1;
        let col = pal.tileMid;
        if (isRidgeCap) {
          col = (x % 4 === 0) ? pal.ironHighlight : pal.bambooDark;
          g.set(x, y, z, col, x % 4 === 0 ? 'metallic_forged' : 'matte_organic');
          continue;
        } else if (dy === 0) {
          col = pal.bambooDark;
        } else if (tileChannel) {
          col = (dz % 5 === 0) ? pal.tileDark : pal.tileLight;
        } else {
          col = pal.tileMid;
        }
        g.set(x, y, z, col, 'matte_organic');
      }
    }
  }

  // Vermilion-red charity-tea calligraphy placard hanging on the front-left post (gy = 50..69)
  const signX0 = CX - 26;
  const signZ = CZ + 18;
  for (let dx = -2; dx <= 5; dx++) {
    for (let y = 50; y <= 69; y++) {
      const x = signX0 + dx;
      if (!inBounds(x, y, signZ)) continue;

      const isFrame = dx === -2 || dx === 5 || y === 50 || y === 69;
      if (isFrame) {
        g.set(x, y, signZ, pal.bambooDark, 'matte_organic');
        g.set(x, y, signZ + 1, pal.bambooMid, 'matte_organic');
      } else {
        // Backing board + vermilion red paper front with black ink calligraphy strokes ("施茶")
        g.set(x, y, signZ, pal.bambooMid, 'matte_organic');
        const isInkStroke =
          ((y === 64 || y === 61) && dx >= 0 && dx <= 3) ||
          (dx === 1 && y >= 59 && y <= 66) ||
          ((y === 56 || y === 53) && dx >= 0 && dx <= 3) ||
          (dx === 2 && y >= 52 && y <= 57);
        const col = isInkStroke ? pal.inkBlack : ((dx + y) % 5 === 0 ? pal.paperRedDark : pal.paperRedBright);
        g.set(x, y, signZ + 1, col, 'matte_organic');
      }
    }
  }
}

/**
 * 3. Builds the large pot-bellied celadon-glazed stoneware herbal-tea urn
 * (`ux = CX - 8, uz = CZ, gy = 9..47`) with red charity paper slip on its belly,
 * half-open wooden lid, glistening amber herbal cooling tea (`translucent_crystal`),
 * long bamboo water ladle, and coarse ceramic bowls on the stone side-bench.
 */
function buildCeladonTeaUrnAndBowls(g, pal) {
  const ux = CX - 8;
  const uz = CZ;

  // Pot-bellied celadon-glazed stoneware tea urn (gy = 9..47)
  for (let y = 9; y <= 47; y++) {
    let outerR;
    if (y <= 13) {
      outerR = 10.5 + (y - 9) * 1.1;
    } else if (y <= 35) {
      // Generous rounded urn belly peaking at y = 26
      const u = (y - 26) / 12.5;
      outerR = 16.4 - u * u * 2.8;
    } else if (y <= 43) {
      // Rounded shoulder curving inward to wide mouth
      const t = (y - 35) / 8;
      outerR = 14.8 - t * 3.0;
    } else {
      // Thick rolled glazed ceramic urn mouth rim (gy = 44..47)
      outerR = 12.6 + (y >= 46 ? 0.8 : 0);
    }

    const innerR = y <= 13 ? 0 : Math.max(0, outerR - 2.3);

    for (let dx = -18; dx <= 18; dx++) {
      for (let dz = -18; dz <= 18; dz++) {
        const r = Math.hypot(dx, dz);
        if (r > outerR) continue;
        const x = ux + dx;
        const z = uz + dz;
        if (!inBounds(x, y, z)) continue;

        if (r >= innerR) {
          // Small diamond red paper charity slip pasted on front belly (+Z, gy = 22..34)
          const onRedSlip =
            dz > 0 && Math.abs(dx) + Math.abs(y - 28) <= 5 && r >= outerR - 1.1;
          if (onRedSlip) {
            const isGoldChar = (dx === 0 && Math.abs(y - 28) <= 2) || (y === 28 && Math.abs(dx) <= 2);
            g.set(x, y, z, isGoldChar ? pal.inkBlack : pal.paperRedBright, 'matte_organic');
            continue;
          }

          const angle = Math.atan2(dz, dx);
          const isWaveBand = (y === 37 || y === 38) && Math.sin(angle * 10) > 0.2;
          let col = pal.urnMid;
          if (y >= 45) col = pal.urnRim;
          else if (isWaveBand) col = pal.urnLight;
          else if (y <= 15) col = pal.urnDeep;
          else if ((x * 7 + y * 5 + z * 11) % 13 === 0) col = pal.urnLight;
          g.set(x, y, z, col, 'glazed_ceramic');
        } else if (y >= 38 && y <= 41) {
          // Deep herbal cooling tea inside the urn (solid glaze base + translucent amber top)
          const mat = y === 41 ? 'translucent_crystal' : 'glazed_ceramic';
          const col = y === 41 ? pal.teaAmberLight : pal.teaAmberDeep;
          g.set(x, y, z, col, mat);
        }
      }
    }
  }

  // Half-open timber plank lid covering the back half (-Z) of the urn mouth (gy = 48..49)
  for (let dx = -13; dx <= 13; dx++) {
    for (let dz = -13; dz <= 1; dz++) {
      if (Math.hypot(dx, dz) > 13.0) continue;
      const x = ux + dx;
      const z = uz + dz;
      if (!inBounds(x, 48, z)) continue;
      const isBatten = Math.abs(dx) === 6 && dz >= -10 && dz <= -1;
      g.set(x, 48, z, (dx % 4 === 0) ? pal.woodDark : pal.woodMid, 'matte_organic');
      if (isBatten) {
        g.set(x, 49, z, pal.woodLight, 'matte_organic');
        g.set(x, 50, z, pal.woodLight, 'matte_organic');
      }
    }
  }

  // Carved bamboo water ladle resting diagonally across the open front half of the urn (gy = 42..58)
  // Ladle cup resting near (ux + 2, 42..46, uz + 5)
  for (let y = 42; y <= 46; y++) {
    const outerR = 3.2;
    const innerR = y <= 43 ? 0 : 2.1;
    for (let dx = -4; dx <= 4; dx++) {
      for (let dz = -4; dz <= 4; dz++) {
        const r = Math.hypot(dx, dz);
        if (r > outerR || r < innerR) continue;
        const x = ux + 2 + dx;
        const z = uz + 5 + dz;
        if (inBounds(x, y, z)) g.set(x, y, z, y === 46 ? pal.bambooLight : pal.bambooMid, 'matte_organic');
      }
    }
  }
  // Long bamboo ladle handle slanting up and out toward +X/+Z over the rim
  for (let i = 0; i <= 18; i++) {
    const t = i / 18;
    const x = Math.round(ux + 4 + t * 12.0);
    const y = Math.round(45 + t * 11.5);
    const z = Math.round(uz + 6 + t * 8.0);
    if (!inBounds(x, y, z)) continue;
    const isRing = i === 18;
    g.set(x, y, z, isRing ? pal.ironHighlight : (i % 4 === 0 ? pal.bambooDark : pal.bambooLight), isRing ? 'metallic_forged' : 'matte_organic');
    if (inBounds(x, y + 1, z)) {
      g.set(x, y + 1, z, isRing ? pal.ironHighlight : pal.bambooMid, isRing ? 'metallic_forged' : 'matte_organic');
    }
  }

  // Three coarse glazed ceramic drinking bowls on the right-side bluestone bench (gy = 17..23)
  const bowls = [
    { bx: CX + 17, bz: CZ + 5, y0: 17, hasTea: true },
    { bx: CX + 17, bz: CZ - 5, y0: 17, hasTea: false },
    { bx: CX + 17, bz: CZ - 5, y0: 21, hasTea: false }, // Stacked second bowl
  ];
  for (const b of bowls) {
    for (let dy = 0; dy <= 5; dy++) {
      const y = b.y0 + dy;
      const outerR = dy === 0 ? 2.6 : 2.8 + dy * 0.42;
      const innerR = dy <= 1 ? 0 : outerR - 1.1;
      for (let dx = -5; dx <= 5; dx++) {
        for (let dz = -5; dz <= 5; dz++) {
          const r = Math.hypot(dx, dz);
          if (r > outerR) continue;
          const x = b.bx + dx;
          const z = b.bz + dz;
          if (!inBounds(x, y, z)) continue;
          if (r >= innerR) {
            const col = dy === 5 ? pal.bowlRim : (dy <= 1 ? pal.bowlFoot : pal.bowlCream);
            g.set(x, y, z, col, 'glazed_ceramic');
          } else if (b.hasTea && dy >= 2 && dy <= 4) {
            g.set(x, y, z, dy === 4 ? pal.teaAmberLight : pal.teaAmberDeep, dy === 4 ? 'translucent_crystal' : 'glazed_ceramic');
          }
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
  const lodLevel = (ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1 ? 1 : 0;
  const isLod1 = lodLevel >= 1;

  const g = grid(GRID_W, GRID_H, GRID_D, VS, { lodStep: isLod1 ? 2 : 1 });
  const _rawSet = g.set.bind(g);
  g.set = (x, y, z, col, mat) => _rawSet(x, y, z, typeof col === 'function' ? col(x, y, z) : col, mat);

  const pal = {
    // Weathered bluestone plinth & side bench
    stoneShadow: paint('ashlar', 0x3b434d),
    stoneDark: paint('ashlar', 0x525d69),
    stoneMid: paint('ashlar', 0x6c7885),
    stoneLight: paint('ashlar', 0x8995a1),
    mossMid: paint('silk', 0x456b38),
    // Bamboo shelter posts, split-bamboo roof tiles & ladle
    bambooDark: paint('timber', 0x624d26),
    bambooMid: paint('timber', 0x8f7438),
    bambooLight: paint('timber', 0xb6994e),
    tileDark: paint('timber', 0x544428),
    tileMid: paint('timber', 0x766138),
    tileLight: paint('timber', 0x98814c),
    // Half-open timber urn lid
    woodDark: paint('timber', 0x4d311c),
    woodMid: paint('timber', 0x724b2c),
    woodLight: paint('timber', 0x92653e),
    // Vermilion red charity-tea placard & ink calligraphy
    paperRedDark: paint('silk', 0xa61e1c),
    paperRedBright: paint('silk', 0xd62e26),
    inkBlack: paint('ashlar', 0x1e1c1e),
    // Forged iron brackets & collars (metallic_forged)
    ironBody: paint('metal', 0x2a2e35),
    ironHighlight: paint('metal', 0x4c535e),
    // Celadon-glazed stoneware tea urn & rustic ceramic bowls (glazed_ceramic)
    urnDeep: paint('glaze', 0x355c52),
    urnMid: paint('glaze', 0x4c7e70),
    urnLight: paint('glaze', 0x72a898),
    urnRim: paint('glaze', 0x9ac6b8),
    bowlFoot: paint('glaze', 0x8e8678),
    bowlCream: paint('glaze', 0xd8d2c2),
    bowlRim: paint('glaze', 0xb8a484),
    // Cooling herbal tea (glazed_ceramic & translucent_crystal)
    teaAmberDeep: paint('glaze', 0x6e3612),
    teaAmberLight: paint('glaze', 0xb66824),
  };

  // 1. Weathered bluestone plinth & side-bench grounded strictly flush at gy = 0..8
  buildBluestonePlinthAndBench(g, pal);

  // 2. Nodal bamboo shade shelter, split-bamboo tile roof & red charity-tea placard
  buildBambooShadeShelter(g, pal);

  // 3. Celadon-glazed stoneware herbal-tea urn, timber lid, bamboo ladle & bowls
  buildCeladonTeaUrnAndBowls(g, pal);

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
  min: Object.freeze({ x: -0.680, y: 0, z: -0.580 }),
  max: Object.freeze({ x: 0.680, y: 1.980, z: 0.580 }),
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
    tag: 'prop_relic',
    bounds: DEFAULT_BOUNDS,
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  itemId: ASSET_ID,
  entryId: ASSET_ID,
  packId: PACK_ID,
  name: '路边凉茶缸',
  nameEn: 'Roadside Charity Herbal-Tea Urn',
  lore: '乡绅在暑热官道边搭建的小竹瓦遮阴架，青石座上安放腹大口圆青釉凉茶陶缸，贴红纸施茶帖并配竹水瓢粗瓷碗。',
  category: 'relic',
  domain: 'settlement_layouts',
  craftTier: MASTER,
  tags: Object.freeze(['relic', 'tea_urn', 'waystation', 'bamboo_shelter', 'celadon', 'roadside']),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  bounds: DEFAULT_BOUNDS,
  colliders: COLLIDERS,
  budget: Object.freeze({
    category: 'medium_prop',
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: 64,
    declaredPrimitives: 4,
    maxVertices: 45000,
    declaredVertices: 28000,
    maxDrawCalls: 4,
    declaredDrawCalls: 4,
    sharedMaterialKeys: Object.freeze(['matte_organic', 'glazed_ceramic', 'metallic_forged', 'translucent_crystal']),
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
