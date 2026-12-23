/**
 * @file src/content/packs/flora/rare_crops_orchards_and_crafts/p5d_har_honeyglazed_roast_ham.js
 * Session 5 Phase 5 (Wave P5F12 / Seat neon03) standalone Culinary V3.2 module:
 * `c9_har_honeyglazed_roast_ham` (pack_c9_rare_crops_orchards_and_crafts).
 *
 * Sculpted Wildflower Honey-Scored Roast Ham
 * (`蜜汁烤火腿` / `Wildflower Honey-Scored Roast Ham`):
 * - Heavy carved oak banquet meat platter with perimeter juice groove and twin
 *   forged-brass carrying handles grounded flush at y = 0 across both LOD0 and
 *   LOD1 (semantic culinary/tableware materials + `metallic_forged`).
 * - Whole bone-in wildflower honey-scored roast ham featuring deep diamond
 *   caramelized score lines, clove studs at intersections, protruding shank
 *   bone with pleated white frill, and two thick fanned rosy-pink carved slices
 *   (`glazed_ceramic` + semantic culinary/tableware materials).
 * - Accompanied on the platter by a glazed stoneware honey-mustard dipping
 *   dish, herb sprigs, a forged-steel slicing carving knife, and a two-pronged
 *   carving fork (`glazed_ceramic` + `metallic_forged` + semantic culinary/tableware materials).
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c9_har_honeyglazed_roast_ham';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c9_rare_crops_orchards_and_crafts';
export const VOXEL_SIZE = 0.006;

const VS = VOXEL_SIZE;
const GRID_W = 66;
const GRID_H = 24;
const GRID_D = 48;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '蜜汁烤火腿',
  nameEn: 'Wildflower Honey-Scored Roast Ham',
  category: 'small_prop',
  subCategory: 'culinary_roast',
  voxelSizeMeters: VOXEL_SIZE,
  thermal: Object.freeze({ state: 'hot', foodSurfaceY: 0.096 }),
  serving: Object.freeze({ portions: 4, style: 'carved_oak_banquet_board' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['roast', 'ham', 'honey_glazed', 'banquet', 'rare_crops', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.37, 0.11, 0.25]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.37, 0.11, 0.25]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'carving_slicing_knife',
    mode: 'actuator',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([0, 0.018, 0.084]),
    minOffsetMeters: 0,
    maxOffsetMeters: 0.042,
    description: 'Forged-steel banquet ham slicing knife resting along the front board edge',
  }),
]);

/**
 * Sculpts the heavy carved oak banquet meat platter with juice trench and
 * twin forged-brass side carrying handles grounded strictly flush at gy = 0..2.
 */
function buildCarvedOakMeatPlatter(g, pal) {
  const minX = 5;
  const maxX = 61;
  const minZ = 5;
  const maxZ = 43;

  for (let z = minZ; z <= maxZ; z += 1) {
    for (let x = minX; x <= maxX; x += 1) {
      const dxEdge = Math.min(x - minX, maxX - x);
      const dzEdge = Math.min(z - minZ, maxZ - z);
      if (dxEdge + dzEdge < 5) continue;

      const isOuterRim = dxEdge <= 1 || dzEdge <= 1 || (dxEdge + dzEdge === 5);
      const isJuiceTrench = !isOuterRim && (dxEdge === 3 || dzEdge === 3) && dxEdge >= 3 && dzEdge >= 3;

      // Grounded flat oak board base (gy = 0)
      g.set(x, 0, z, pal.oakDark(x, 0, z), 'timber_oak');

      // Main oak surface (gy = 1) with carved perimeter juice groove
      if (isJuiceTrench) {
        g.set(x, 1, z, pal.oakGroove(x, 1, z), 'timber_oak');
      } else {
        const grain = ((x + Math.floor(z / 2)) % 5 === 0);
        g.set(x, 1, z, grain ? pal.oakGrain(x, 1, z) : pal.oakMain(x, 1, z), 'timber_oak');
      }

      // Raised beveled outer oak border (gy = 2)
      if (isOuterRim) {
        g.set(x, 2, z, pal.oakRim(x, 2, z), 'timber_oak');
      }
    }
  }

  // Twin forged-brass side carrying handle loops on -X and +X ends (gy = 1..2)
  for (const side of [-1, 1]) {
    const baseX = side === -1 ? minX : maxX;
    for (let z = 20; z <= 28; z += 1) {
      const isMount = z === 20 || z === 28;
      if (isMount) {
        g.set(baseX + side, 1, z, pal.brassMain(baseX + side, 1, z), 'metallic_forged');
        g.set(baseX + side, 2, z, pal.brassBright(baseX + side, 2, z), 'metallic_forged');
      }
      g.set(baseX + side * 2, 1, z, pal.brassMain(baseX + side * 2, 1, z), 'metallic_forged');
      if (z >= 22 && z <= 26) {
        g.set(baseX + side * 2, 2, z, pal.brassBright(baseX + side * 2, 2, z), 'metallic_forged');
      }
    }
  }
}

/**
 * Evaluates a single voxel inside the carved ham cross-section (glazed honey
 * rind, creamy fat cap, marbled rosy-pink cured meat, and central bone).
 */
function sampleHamCutFace(x, y, z, dy, dz, rNorm, pal) {
  if (rNorm >= 0.89) {
    return { col: pal.hamGlazeAmber(x, y, z), mat: 'glazed_ceramic' };
  }
  if (rNorm >= 0.78) {
    return { col: pal.hamFatCream(x, y, z), mat: 'matte_organic' };
  }
  const boneDist = Math.hypot((dz + 0.6) / 1.7, (dy + 0.8) / 1.6);
  if (boneDist <= 1.0) {
    return { col: boneDist < 0.5 ? pal.boneMarrow(x, y, z) : pal.boneIvory(x, y, z), mat: 'bone_ivory' };
  }
  const marble = ((x * 7 + y * 11 + z * 5) % 8) === 0;
  const col = marble
    ? pal.hamPinkLight(x, y, z)
    : (rNorm < 0.42 ? pal.hamRoseDeep(x, y, z) : pal.hamPinkMain(x, y, z));
  return { col, mat: 'matte_organic' };
}

/**
 * Sculpts the whole bone-in diamond-scored honey-glazed roast ham with clove
 * studs, protruding shank bone with paper frill, and two thick fanned pink slices.
 */
function buildHoneyScoredRoastHam(g, pal) {
  const cy = 8.4;
  const cz = 22;

  // 1. Whole pear-shaped bone-in roast ham (x = 14..38, cut face at x = 38)
  for (let x = 14; x <= 38; x += 1) {
    const t = (x - 14) / 24; // 0 at narrow shank end -> 1 at broad cut face
    const rY = 3.2 + Math.pow(t, 0.52) * 4.4;
    const rZ = 3.8 + Math.pow(t, 0.52) * 5.6;
    const isCutFace = x === 38;

    for (let y = 2; y <= 17; y += 1) {
      for (let z = 11; z <= 33; z += 1) {
        const dy = y - cy;
        const dz = z - cz;
        const rNorm = Math.hypot(dz / rZ, dy / rY);
        if (rNorm > 1.0) continue;
        // Rest underside flush on oak platter at gy = 2
        if (y === 2 && rNorm > 0.88) continue;

        if (isCutFace) {
          const s = sampleHamCutFace(x, y, z, dy, dz, rNorm, pal);
          g.set(x, y, z, s.col, s.mat);
        } else if (rNorm >= 0.84) {
          // Smooth cylindrical caramelized wildflower honey glaze scoring (`glazed_ceramic`)
          const theta = Math.atan2(dz, dy);
          const u = x * 0.62;
          const v = theta * 6.8;
          const fA = Math.abs((((u + v) % 4.6) + 4.6) % 4.6 - 2.3);
          const fB = Math.abs((((u - v) % 4.6) + 4.6) % 4.6 - 2.3);
          const onLineA = fA < 0.28;
          const onLineB = fB < 0.28;
          const nearLine = fA < 0.56 || fB < 0.56;
          const isCloveStud = onLineA && onLineB && dy > -1.0 && x >= 18 && x <= 36;
          if (isCloveStud) {
            g.set(x, y, z, pal.cloveDark(x, y, z), 'matte_organic');
          } else if (onLineA || onLineB) {
            g.set(x, y, z, pal.hamScoreDark(x, y, z), 'glazed_ceramic');
          } else if (nearLine) {
            g.set(x, y, z, pal.hamScoreMid(x, y, z), 'glazed_ceramic');
          } else {
            const col = dy > 2.4 ? pal.hamGlazeHighlight(x, y, z) : pal.hamGlazeAmber(x, y, z);
            g.set(x, y, z, col, 'glazed_ceramic');
          }
        } else {
          // Solid cured pink ham interior
          g.set(x, y, z, pal.hamPinkMain(x, y, z), 'matte_organic');
        }
      }
    }
  }

  // 2. Protruding roasted shank bone & white pleated paper frill on the left end (x = 8..15)
  for (let x = 9; x <= 14; x += 1) {
    const isFrill = x >= 11 && x <= 13;
    const isKnuckle = x === 9;
    const rad = isFrill ? 2.4 : (isKnuckle ? 1.9 : 1.3);
    for (let dy = -2; dy <= 2; dy += 1) {
      for (let dz = -2; dz <= 2; dz += 1) {
        if (Math.hypot(dy, dz) > rad) continue;
        const gy = 8 + dy;
        const gz = cz + dz;
        if (isFrill) {
          const pleat = ((dy + dz) & 1) === 0;
          g.set(x, gy, gz, pleat ? pal.frillWhite(x, gy, gz) : pal.frillShadow(x, gy, gz), 'cloth_linen');
        } else {
          g.set(x, gy, gz, pal.boneIvory(x, gy, gz), 'bone_ivory');
        }
      }
    }
  }

  // 3. Two freshly carved thick rosy-pink ham slices fanned beside the cut end (x = 40..42, x = 44..46)
  const slices = [
    { xStart: 40, xEnd: 41, zCenter: 22, leanZ: 0 },
    { xStart: 43, xEnd: 44, zCenter: 23, leanZ: 1 },
  ];
  for (const sl of slices) {
    for (let x = sl.xStart; x <= sl.xEnd; x += 1) {
      for (let y = 2; y <= 14; y += 1) {
        for (let dz = -8; dz <= 8; dz += 1) {
          const z = sl.zCenter + dz + (y >= 9 ? sl.leanZ : 0);
          const dy = y - 7.4;
          const rNorm = Math.hypot(dz / 8.0, dy / 6.2);
          if (rNorm > 1.0) continue;
          const s = sampleHamCutFace(x, y, z, dy, dz, rNorm, pal);
          g.set(x, y, z, s.col, s.mat);
        }
      }
    }
  }
}

/**
 * Sculpts the small honey-mustard sauce dish, fresh herb garnish, forged-steel
 * banquet carving knife, and two-pronged carving fork on the oak platter.
 */
function buildSauceDishKnifeAndFork(g, pal) {
  // 1. Small cream-and-amber glazed honey-mustard sauce dish (sx = 53, sz = 14, gy = 2..5)
  const sx = 53;
  const sz = 14;
  for (let dz = -5; dz <= 5; dz += 1) {
    for (let dx = -5; dx <= 5; dx += 1) {
      const r = Math.hypot(dx, dz);
      if (r > 5.2) continue;
      const gx = sx + dx;
      const gz = sz + dz;
      if (r <= 4.1) {
        g.set(gx, 2, gz, pal.dishBase(gx, 2, gz), 'glazed_ceramic');
      }
      g.set(gx, 3, gz, r >= 4.2 ? pal.dishRim(gx, 3, gz) : pal.dishBase(gx, 3, gz), 'glazed_ceramic');
      if (r >= 4.1) {
        g.set(gx, 4, gz, pal.dishRim(gx, 4, gz), 'glazed_ceramic');
      } else if (r <= 3.7) {
        // Glossy golden honey-mustard sauce (`glazed_ceramic`) with subtle toasted mustard-seed flecks
        const seed = ((gx * 5 + gz * 9) % 11) === 0;
        g.set(gx, 4, gz, seed ? pal.mustardSeed(gx, 4, gz) : pal.mustardGlaze(gx, 4, gz), seed ? 'glazed_amber' : 'glazed_ceramic');
      }
    }
  }

  // 2. Forged-steel slicing carving knife resting along the front rim (x = 14..49, z = 36..38, gy = 2..3)
  const kz = 36;
  // Dark walnut riveted handle & brass bolster (x = 14..26)
  for (let x = 14; x <= 26; x += 1) {
    const isMetal = x === 14 || x === 26 || x === 18 || x === 22;
    const mat = isMetal ? 'metallic_forged' : 'matte_organic';
    const col = isMetal ? pal.brassBright(x, 2, kz) : pal.handleWalnut(x, 2, kz);
    g.set(x, 2, kz, col, mat);
    g.set(x, 2, kz + 1, isMetal ? pal.brassMain(x, 2, kz + 1) : pal.handleWalnut(x, 2, kz + 1), mat);
    g.set(x, 3, kz, col, mat);
  }
  // Long sleek forged-steel slicing blade (x = 27..49)
  for (let x = 27; x <= 49; x += 1) {
    g.set(x, 2, kz, pal.steelBright(x, 2, kz), 'metallic_forged');
    if (x <= 46) {
      g.set(x, 2, kz + 1, pal.steelMain(x, 2, kz + 1), 'metallic_forged');
    }
    if (x <= 42) {
      g.set(x, 3, kz, pal.steelBright(x, 3, kz), 'metallic_forged');
    }
  }

  // 3. Two-pronged forged-steel carving fork resting beside the slices (x = 51..54, z = 22..35, gy = 2..3)
  // Walnut handle & brass bolster (z = 29..35)
  for (let z = 29; z <= 35; z += 1) {
    const isBolster = z === 29 || z === 35;
    g.set(52, 2, z, isBolster ? pal.brassBright(52, 2, z) : pal.handleWalnut(52, 2, z), isBolster ? 'metallic_forged' : 'timber_walnut');
    g.set(53, 2, z, isBolster ? pal.brassMain(53, 2, z) : pal.handleWalnut(53, 2, z), isBolster ? 'metallic_forged' : 'timber_walnut');
    g.set(52, 3, z, isBolster ? pal.brassBright(52, 3, z) : pal.handleWalnut(52, 3, z), isBolster ? 'metallic_forged' : 'timber_walnut');
  }
  // Steel neck & twin long carving tines (z = 22..28)
  for (let z = 27; z <= 28; z += 1) {
    g.set(52, 2, z, pal.steelMain(52, 2, z), 'metallic_forged');
    g.set(53, 2, z, pal.steelBright(53, 2, z), 'metallic_forged');
  }
  g.set(51, 2, 26, pal.steelMain(51, 2, 26), 'metallic_forged');
  g.set(52, 2, 26, pal.steelMain(52, 2, 26), 'metallic_forged');
  g.set(53, 2, 26, pal.steelMain(53, 2, 26), 'metallic_forged');
  g.set(54, 2, 26, pal.steelMain(54, 2, 26), 'metallic_forged');
  for (let z = 22; z <= 25; z += 1) {
    g.set(51, 2, z, pal.steelBright(51, 2, z), 'metallic_forged');
    g.set(54, 2, z, pal.steelBright(54, 2, z), 'metallic_forged');
  }

  // 4. Fresh rosemary & parsley herb sprigs nestled around the roast ham (gy = 2..3)
  const herbs = [
    [13, 2, 13], [14, 3, 13], [15, 2, 12],
    [14, 2, 30], [15, 3, 31], [16, 2, 30],
    [40, 2, 12], [41, 3, 13], [42, 2, 12],
    [46, 2, 30], [47, 3, 29],
  ];
  for (let i = 0; i < herbs.length; i += 1) {
    const [hx, hy, hz] = herbs[i];
    const col = i % 2 === 0 ? pal.herbBright(hx, hy, hz) : pal.herbDeep(hx, hy, hz);
    g.set(hx, hy, hz, col, 'matte_organic');
    g.set(hx + 1, hy, hz, pal.herbBright(hx + 1, hy, hz), 'foliage_herb');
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
    oakDark: paint('timber', 0x5c3c20),
    oakGroove: paint('timber', 0x6e4927),
    oakMain: paint('timber', 0x94683b),
    oakGrain: paint('timber', 0x7d552f),
    oakRim: paint('timber', 0xad7f4e),

    hamScoreDark: paint('glaze', 0x8a3b18),
    hamScoreMid: paint('glaze', 0xa64e1e),
    hamGlazeAmber: paint('glaze', 0xc46424),
    hamGlazeHighlight: paint('glaze', 0xdf8536),
    hamFatCream: paint('plaster', 0xf7ebd2),
    hamPinkMain: paint('plaster', 0xd97373),
    hamPinkLight: paint('plaster', 0xeb9b98),
    hamRoseDeep: paint('plaster', 0xbd5357),

    cloveDark: paint('timber', 0x452616),
    boneIvory: paint('plaster', 0xf0e6d2),
    boneMarrow: paint('plaster', 0xc2937c),
    frillWhite: paint('silk', 0xfaf8f2),
    frillShadow: paint('silk', 0xe0dcd1),

    dishBase: paint('glaze', 0xede6d5),
    dishRim: paint('glaze', 0xb88644),
    mustardGlaze: paint('glaze', 0xe0a11b),
    mustardSeed: paint('glaze', 0x9e6a18),

    handleWalnut: paint('timber', 0x3b2416),
    brassMain: paint('metal', 0xc49535),
    brassBright: paint('metal', 0xebbf59),
    steelMain: paint('metal', 0xb8c2cc),
    steelBright: paint('metal', 0xe2eaf2),

    herbDeep: paint('plaster', 0x286631),
    herbBright: paint('plaster', 0x49994e),
  };

  // 1. Heavy carved oak banquet meat platter with brass handles grounded at gy = 0
  buildCarvedOakMeatPlatter(g, pal);

  // 2. Whole bone-in diamond-scored honey-glazed roast ham & two thick fanned slices
  buildHoneyScoredRoastHam(g, pal);

  // 3. Honey-mustard dipping dish, forged carving knife, two-pronged fork & herb sprigs
  buildSauceDishKnifeAndFork(g, pal);

  const handle = finish(id, g, { ...ctx, lodLevel, lod: lodLevel }, {
    spec,
    atomicSpec,
    groundOffsetY: 0,
    kineticParts,
  });
  handle.spec = spec;
  handle.atomicSpec = atomicSpec;
  handle.furnishingMeta = furnishingMeta;
  handle.groundOffsetY = 0;
  handle.lodLevel = lodLevel;
  handle.kineticParts = kineticParts;
  return handle;
}

export function buildVisual(ctx = {}) {
  return build(ASSET_ID, ctx);
}

export function createInstance(ctx = {}) {
  return buildVisual(ctx);
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.186, y: 0, z: -0.12 }),
  max: Object.freeze({ x: 0.186, y: 0.108, z: 0.12 }),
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
  name: '蜜汁烤火腿',
  nameEn: 'Wildflower Honey-Scored Roast Ham',
  lore: '铜环雕花橡木大肉盘上盛放整只带骨蜜汁烤火腿，焦糖脆壳划出清晰菱格花刀并嵌丁香钉，前端切下两片油润粉红厚切片，旁配蜂蜜芥末酱碟、切肉刀与双齿切肉叉。',
  category: 'small_prop',
  domain: 'culinary_tableware',
  craftTier: MASTER,
  tags: Object.freeze(['culinary', 'tableware', 'roast', 'ham', 'honey_glazed', 'banquet', 'rare_crops']),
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
    declaredPrimitives: 3,
    maxVertices: 40000,
    declaredVertices: 24000,
    maxDrawCalls: 4,
    declaredDrawCalls: 3,
    sharedMaterialKeys: Object.freeze(['timber_oak', 'metallic_forged', 'matte_organic', 'glazed_ceramic', 'cloth_linen', 'bone_ivory', 'timber_walnut', 'foliage_herb', 'glazed_amber']),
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
