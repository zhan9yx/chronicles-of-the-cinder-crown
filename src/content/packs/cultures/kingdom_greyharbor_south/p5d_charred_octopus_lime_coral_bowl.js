/**
 * @file src/content/packs/cultures/kingdom_greyharbor_south/p5d_charred_octopus_lime_coral_bowl.js
 * Session 5 Phase 5 - Wave P5F03 (Celadon Shell-Platter Lime & Chili Char-Grilled Giant Octopus).
 *
 * Implements the V3.2 Mastercraft culinary tableware prop
 * `c3_gh_dish_charred_octopus_lime_coral_bowl`
 * (`pack_c3_culture_greyharbor_south`):
 * - Wide-mouthed Nanyang celadon-and-coral glazed scalloped shell bowl with
 *   fluted radial ribs and sturdy foot ring grounded strictly flush at y = 0
 *   across both LOD0 and LOD1 (`glazed_ceramic`).
 * - Two thick char-grilled giant octopus tentacles coiled organically across
 *   the bowl with tapered spiral tips, raised cream-ivory sucker cups, smoky
 *   grill sear stripes, crushed coral-chili flakes, and coarse sea salt
 *   (`matte_organic`).
 * - Fresh quartered lime wedges with glossy citrus-chili oil sheen
 *   (`translucent_crystal`), aromatic coastal herb leaves, and a forged brass
 *   seafood fork resting beside the bowl (`metallic_forged`).
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c3_gh_dish_charred_octopus_lime_coral_bowl';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c3_culture_greyharbor_south';
export const VOXEL_SIZE = 0.006;

const VS = VOXEL_SIZE;
const GRID_W = 66;
const GRID_H = 32;
const GRID_D = 56;
const CX = 30;
const CZ = 28;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '青釉贝纹盘青柠炭烤大章鱼足',
  nameEn: 'Celadon Shell-Platter Lime & Chili Char-Grilled Giant Octopus',
  category: 'dish_tableware',
  subCategory: 'culinary_greyharbor_seafood',
  voxelSizeMeters: VOXEL_SIZE,
  thermal: Object.freeze({ state: 'warm_grilled', foodSurfaceY: 0.095 }),
  serving: Object.freeze({ portions: 2, style: 'celadon_shell_bowl_seafood' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['octopus', 'seafood', 'celadon_bowl', 'lime', 'brass_fork', 'dish_tableware']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.34, 0.13, 0.28]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.34, 0.13, 0.28]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([]),
});

export const kineticParts = Object.freeze([]);

function inBounds(x, y, z) {
  return x >= 1 && x < GRID_W - 1 && y >= 0 && y < GRID_H - 1 && z >= 1 && z < GRID_D - 1;
}

/**
 * 1. Builds the wide-mouthed harbor celadon-and-coral glazed scalloped shell bowl
 * grounded strictly flush at gy = 0..1 with fluted radial ribs and citrus-oil pool.
 */
function buildCeladonCoralBowl(g, pal) {
  // Foot ring at gy = 0..1 (strictly grounded at y = 0)
  for (let dx = -15; dx <= 15; dx++) {
    for (let dz = -15; dz <= 15; dz++) {
      const r = Math.hypot(dx, dz);
      if (r <= 13.8) {
        const x = CX + dx;
        const z = CZ + dz;
        if (r >= 10.5 || r <= 12.2) {
          g.set(x, 0, z, r >= 11.2 ? pal.bowlFoot : pal.bowlDeep, 'glazed_ceramic');
        }
        g.set(x, 1, z, pal.bowlDeep, 'glazed_ceramic');
      }
    }
  }

  // Flared scalloped shell-fluted bowl walls (gy = 2..10)
  for (let y = 2; y <= 10; y++) {
    const t = (y - 2) / 8;
    const baseOuterR = 13.5 + t * 8.5;
    const innerR = y <= 3 ? 0 : baseOuterR - 2.1;

    for (let dx = -24; dx <= 24; dx++) {
      for (let dz = -24; dz <= 24; dz++) {
        const r = Math.hypot(dx, dz);
        const angle = Math.atan2(dz, dx);
        // 14 subtle radial shell scallops around the rim
        const scallop = Math.cos(angle * 14) * (0.45 + 0.45 * t);
        const outerR = baseOuterR + scallop;
        if (r > outerR) continue;

        const x = CX + dx;
        const z = CZ + dz;
        if (!inBounds(x, y, z)) continue;

        if (r >= innerR) {
          const isRim = y >= 9;
          const isCoralBand = y === 10 || (y === 9 && r >= outerR - 1.3);
          const isRibRidge = Math.cos(angle * 14) > 0.35;
          let col = pal.celadonMid;
          if (isCoralBand) {
            col = isRibRidge ? pal.coralRimBright : pal.coralRim;
          } else if (isRim) {
            col = pal.celadonLight;
          } else if (y <= 3) {
            col = pal.celadonDeep;
          } else {
            col = isRibRidge ? pal.celadonLight : pal.celadonMid;
          }
          g.set(x, y, z, col, 'glazed_ceramic');
        } else if (y === 4 && r <= innerR - 0.5) {
          // Glistening lime-chili citrus oil & herb broth pooled lightly in the bowl floor
          const hash = ((x * 23 + z * 31) >>> 0) % 7;
          if (hash <= 3) {
            g.set(x, y, z, hash === 0 ? pal.oilGlow : pal.oilPool, 'translucent_crystal');
          } else if (hash === 4) {
            g.set(x, y, z, pal.chiliFlake, 'matte_organic');
          }
        }
      }
    }
  }
}

/**
 * Helper to sculpt a tapered, organically coiled char-grilled octopus tentacle
 * along a parametric 3D spine with grill char bands, raised ivory sucker cups,
 * chili flakes, and flaky sea salt.
 */
function sculptTentacle(g, pal, spineFn, steps, rStart, rEnd) {
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const p = spineFn(t);
    const radius = rStart * (1 - t) + rEnd * t;
    const iRad = Math.ceil(radius + 1);

    // Approximate tangent for sucker placement on the inner/lower side
    const pNext = spineFn(Math.min(1, t + 0.02));
    const tx = pNext.x - p.x;
    const tz = pNext.z - p.z;
    const tLen = Math.hypot(tx, tz) || 1;
    // Perpendicular vector in XZ plane
    const nx = -tz / tLen;
    const nz = tx / tLen;

    for (let dx = -iRad; dx <= iRad; dx++) {
      for (let dy = -iRad; dy <= iRad; dy++) {
        for (let dz = -iRad; dz <= iRad; dz++) {
          const dist = Math.hypot(dx, dy, dz);
          if (dist > radius) continue;

          const x = Math.round(p.x + dx);
          const y = Math.round(p.y + dy);
          const z = Math.round(p.z + dz);
          if (!inBounds(x, y, z)) continue;

          const hash = ((x * 17 + y * 29 + z * 13) >>> 0) % 15;
          const isTop = dy >= radius * 0.45;
          const isCharStripe = Math.sin(t * 26 + dx * 0.4) > 0.62 && dy >= 0;

          if (isTop && hash === 0 && t < 0.85) {
            g.set(x, y, z, pal.seaSalt, 'matte_organic');
          } else if (isTop && hash === 1 && t < 0.85) {
            g.set(x, y, z, pal.chiliFlake, 'matte_organic');
          } else if (isCharStripe) {
            g.set(x, y, z, pal.octoChar, 'matte_organic');
          } else if (dy < -radius * 0.25) {
            g.set(x, y, z, pal.octoUnder, 'matte_organic');
          } else {
            const col = isTop
              ? (hash % 3 === 0 ? pal.octoCrimson : pal.octoSkinLight)
              : pal.octoSkin;
            g.set(x, y, z, col, 'matte_organic');
          }
        }
      }
    }

    // Raised paired ivory-cream sucker cups along the inner-lower curve
    if (i >= 2 && i <= steps - 3 && i % 3 === 0 && radius >= 1.35) {
      for (const side of [-0.55, 0.55]) {
        const sx = Math.round(p.x + nx * (radius * 0.85) + (side * tx / tLen) * 0.6);
        const sy = Math.round(p.y - radius * 0.25 + side * 0.7);
        const sz = Math.round(p.z + nz * (radius * 0.85) + (side * tz / tLen) * 0.6);
        if (inBounds(sx, sy, sz)) {
          g.set(sx, sy, sz, pal.suckerIvory, 'matte_organic');
          if (inBounds(sx, sy + 1, sz) && radius >= 2.1) {
            g.set(sx, sy + 1, sz, pal.suckerRim, 'matte_organic');
          }
        }
      }
    }
  }
}

/**
 * 2. Sculpts two dramatic curled char-grilled giant octopus tentacles coiled inside
 * the celadon shell bowl, rising organically above the rim with curled spiral tips.
 */
function buildGrilledOctopus(g, pal) {
  // Primary thick giant tentacle sweeping from back-left to front-right and curling upward
  sculptTentacle(
    g,
    pal,
    (t) => {
      const angle = -2.35 + t * 4.35;
      const rad = 11.2 * (1 - 0.58 * t);
      const lift = 6.2 + Math.sin(t * Math.PI) * 5.2 + (t > 0.72 ? (t - 0.72) * 14.0 : 0);
      return {
        x: CX - 1.5 + Math.cos(angle) * rad,
        y: lift,
        z: CZ + Math.sin(angle) * rad,
      };
    },
    54,
    3.7,
    1.15,
  );

  // Secondary curled tentacle sweeping across the opposite arc and curling gracefully over the center
  sculptTentacle(
    g,
    pal,
    (t) => {
      const angle = 0.75 + t * 3.85;
      const rad = 10.0 * (1 - 0.55 * t);
      const lift = 5.6 + Math.sin(t * Math.PI * 0.92) * 4.4 + (t > 0.75 ? (t - 0.75) * 12.0 : 0);
      return {
        x: CX + 1.5 + Math.cos(angle) * rad,
        y: lift,
        z: CZ - 1.0 + Math.sin(angle) * rad,
      };
    },
    46,
    3.1,
    1.05,
  );
}

/**
 * 3. Places two fresh quartered lime wedges with deep emerald rind, pale pith,
 * and glistening chartreuse pulp segments, plus coastal herb leaves.
 */
function buildLimeWedgesAndHerbs(g, pal) {
  const wedges = [
    { cx: CX + 10, cy: 7, cz: CZ + 9, rot: 0.45 },
    { cx: CX - 11, cy: 7, cz: CZ - 8, rot: -1.15 },
  ];

  for (const w of wedges) {
    const cosR = Math.cos(w.rot);
    const sinR = Math.sin(w.rot);

    for (let u = -5; u <= 5; u++) {
      for (let v = 0; v <= 4; v++) {
        for (let k = -2; k <= 2; k++) {
          const r = Math.hypot(u, v * 1.15);
          if (r > 5.2) continue;
          // Wedge taper in k (slice thickness)
          if (Math.abs(k) > 2.2 - v * 0.35) continue;

          const x = Math.round(w.cx + u * cosR - k * sinR);
          const y = Math.round(w.cy + v);
          const z = Math.round(w.cz + u * sinR + k * cosR);
          if (!inBounds(x, y, z)) continue;

          if (r >= 4.2) {
            g.set(x, y, z, pal.limeRind, 'matte_organic');
          } else if (r >= 3.4) {
            g.set(x, y, z, pal.limePith, 'matte_organic');
          } else {
            const isSegmentLine = Math.abs(u) <= 0.6 || Math.abs(Math.abs(u) - v * 1.1) < 0.7;
            if (isSegmentLine) {
              g.set(x, y, z, pal.limePith, 'matte_organic');
            } else {
              const mat = (y >= w.cy + 2 && (x + z) % 2 === 0) ? 'translucent_crystal' : 'matte_organic';
              g.set(x, y, z, pal.limePulp, mat);
            }
          }
        }
      }
    }
  }

  // Fresh coastal herb / cilantro leaves tucked around the tentacles and lime wedges
  const leafClusters = [
    [CX + 2, 11, CZ + 6],
    [CX - 6, 12, CZ + 2],
    [CX + 7, 10, CZ - 7],
    [CX - 3, 10, CZ - 10],
    [CX + 12, 8, CZ + 1],
  ];
  for (const [lx, ly, lz] of leafClusters) {
    for (let dx = -2; dx <= 2; dx++) {
      for (let dz = -1; dz <= 1; dz++) {
        if (Math.abs(dx) === 2 && Math.abs(dz) === 1) continue;
        const x = lx + dx;
        const z = lz + dz;
        const y = ly + ((dx === 0 && dz === 0) ? 1 : 0);
        if (!inBounds(x, y, z)) continue;
        const col = (dx + dz) % 2 === 0 ? pal.herbBright : pal.herbDeep;
        g.set(x, y, z, col, 'matte_organic');
      }
    }
  }
}

/**
 * 4. Builds a slender forged brass seafood fork resting beside the bowl on the
 * right side (`dx = +25..+28`), grounded cleanly at y = 0..2.
 */
function buildBrassSeafoodFork(g, pal) {
  const fx = CX + 27;
  const zStart = CZ - 14;
  const zEnd = CZ + 15;

  // Small ceramic chopstick/fork rest bar under the neck (grounded at gy = 0..1)
  for (let dx = -2; dx <= 2; dx++) {
    for (let dz = -1; dz <= 1; dz++) {
      g.set(fx + dx, 0, CZ - 2 + dz, pal.coralRim, 'glazed_ceramic');
      if (Math.abs(dx) <= 1 && dz === 0) {
        g.set(fx + dx, 1, CZ - 2, pal.coralRimBright, 'glazed_ceramic');
      }
    }
  }

  // Handle & stem from zStart (+handle end) to CZ + 6 (shoulder)
  for (let z = zStart; z <= zEnd; z++) {
    const isFinial = z <= zStart + 3;
    const isHandle = z <= CZ - 3;
    const isNeck = z > CZ - 3 && z <= CZ + 6;
    const isTines = z > CZ + 6;

    // Gentle ergonomic elevation over the ceramic rest
    const y = z >= CZ - 4 && z <= CZ + 2 ? 2 : (z > CZ + 2 ? 2 : 1);

    if (isFinial) {
      for (let dx = -1; dx <= 1; dx++) {
        g.set(fx + dx, 0, z, pal.brassDark, 'metallic_forged');
        g.set(fx + dx, 1, z, dx === 0 ? pal.brassBright : pal.brassMid, 'metallic_forged');
      }
    } else if (isHandle) {
      g.set(fx, y - 1, z, pal.brassDark, 'metallic_forged');
      g.set(fx, y, z, z % 3 === 0 ? pal.brassBright : pal.brassMid, 'metallic_forged');
      if (z <= zStart + 8) {
        g.set(fx - 1, y, z, pal.brassMid, 'metallic_forged');
        g.set(fx + 1, y, z, pal.brassMid, 'metallic_forged');
      }
    } else if (isNeck) {
      g.set(fx, y, z, z % 2 === 0 ? pal.brassBright : pal.brassMid, 'metallic_forged');
      // Nautical collar ring right before the fork head
      if (z === CZ + 5) {
        g.set(fx - 1, y, z, pal.brassBright, 'metallic_forged');
        g.set(fx + 1, y, z, pal.brassBright, 'metallic_forged');
      }
      // Fork shoulder at z === CZ + 6
      if (z === CZ + 6) {
        for (let dx = -2; dx <= 2; dx++) {
          g.set(fx + dx, y, z, pal.brassMid, 'metallic_forged');
        }
      }
    } else if (isTines) {
      // Three slender tapered brass seafood fork tines
      const tineY = z >= zEnd - 2 ? 3 : 2;
      g.set(fx - 2, tineY, z, pal.brassBright, 'metallic_forged');
      g.set(fx, tineY, z, pal.brassBright, 'metallic_forged');
      g.set(fx + 2, tineY, z, pal.brassBright, 'metallic_forged');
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
  const rawSet = g.set.bind(g);
  g.set = (x, y, z, color, ...rest) => rawSet(x, y, z, typeof color === 'function' ? color(x, y, z) : color, ...rest);

  const pal = {
    // Celadon-and-coral glazed shell bowl
    bowlFoot: paint('glaze', 0x5c6e68),
    bowlDeep: paint('glaze', 0x4c7c76),
    celadonDeep: paint('glaze', 0x5d948d),
    celadonMid: paint('glaze', 0x7cb5ac),
    celadonLight: paint('glaze', 0xa2d0c7),
    coralRim: paint('glaze', 0xc95f48),
    coralRimBright: paint('glaze', 0xe27b62),
    // Citrus-chili oil sheen (translucent_crystal)
    oilPool: paint('glaze', 0xd69632),
    oilGlow: paint('glaze', 0xebb954),
    // Char-grilled giant octopus tentacles
    octoSkin: paint('timber', 0x8f2d28),
    octoSkinLight: paint('timber', 0xb64236),
    octoCrimson: paint('timber', 0xc85542),
    octoUnder: paint('plaster', 0xd69a82),
    octoChar: paint('timber', 0x2a1412),
    suckerIvory: paint('ashlar', 0xeadac4),
    suckerRim: paint('ashlar', 0xd4bba0),
    chiliFlake: paint('silk', 0xd93824),
    seaSalt: paint('ashlar', 0xf2eee4),
    // Quartered lime wedges & fresh coastal herbs
    limeRind: paint('silk', 0x2c6b2e),
    limePith: paint('plaster', 0xe6ecc8),
    limePulp: paint('glaze', 0x9cd442),
    herbBright: paint('silk', 0x4f9a3c),
    herbDeep: paint('silk', 0x336e29),
    // Forged brass seafood fork
    brassDark: paint('metal', 0x8a6424),
    brassMid: paint('metal', 0xc2933b),
    brassBright: paint('metal', 0xe2b758),
  };

  // 1. Wide-mouthed celadon-and-coral glazed scalloped shell bowl grounded at gy = 0
  buildCeladonCoralBowl(g, pal);

  // 2. Two coiled char-grilled giant octopus tentacles with suckers & grill char
  buildGrilledOctopus(g, pal);

  // 3. Fresh quartered lime wedges & coastal herb leaves
  buildLimeWedgesAndHerbs(g, pal);

  // 4. Forged brass seafood fork resting beside the bowl
  buildBrassSeafoodFork(g, pal);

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
  min: Object.freeze({ x: -0.155, y: 0, z: -0.145 }),
  max: Object.freeze({ x: 0.190, y: 0.130, z: 0.145 }),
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
  name: '青釉贝纹盘青柠炭烤大章鱼足',
  nameEn: 'Celadon Shell-Platter Lime & Chili Char-Grilled Giant Octopus',
  lore: '灰港夜市头牌海鲜大菜，选用近海礁洞巨章鱼触腕经粗盐揉搓去涎后猛火炭烤至外皮焦红微卷，盛入南洋青釉贝纹深盘，挤上鲜摘青柠汁并撒珊瑚椒碎，弹嫩鲜香。',
  category: 'dish_tableware',
  domain: 'cultures',
  craftTier: MASTER,
  tags: Object.freeze(['culinary', 'tableware', 'octopus', 'seafood', 'celadon_bowl', 'greyharbor']),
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
    sharedMaterialKeys: Object.freeze(['glazed_ceramic', 'matte_organic', 'translucent_crystal', 'metallic_forged']),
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
