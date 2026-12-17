/**
 * @file src/content/packs/cultures/neutral_astral_monastic_order/p5r_meteor_glass_chronicle_prism.js
 * Session 5 Phase 5 - Wave P5F34 (Epochal Meteor-Glass Chronicle Prophecy Prism).
 *
 * Implements the V3.2 Mastercraft Astral Monastic Order relic
 * `c3_as_relic_meteor_glass_chronicle_prism`
 * (`pack_c3_culture_astral_monastic_order`):
 * - Stepped octagonal observatory dark-stone plinth grounded strictly flush at
 *   y = 0 across both LOD0 and LOD1 (`matte_voxel`), carved with recessed
 *   cardinal sightline notches via `g.clear()`.
 * - Four-claw brass octagram star-frame reliquary cradle (`metallic_forged`)
 *   featuring an eight-pointed star deck, four sweeping articulated brass
 *   claws, a hollowed mid-height octagonal celestial orbit ring (`g.clear()`),
 *   and a pierced zenith star-halo finial.
 * - Multifaceted stepped azure meteor-glass obelisk prism (`translucent_crystal`)
 *   tapering in crystalline terraces from cobalt-cerulean to sky-azure.
 * - Suspended golden star-map pulse, fissured astral orbit arcs, and epochal
 *   sun-gold star nodes sealed inside the translucent crystal heart
 *   (`emissive_glow`).
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c3_as_relic_meteor_glass_chronicle_prism';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c3_culture_astral_monastic_order';
export const VOXEL_SIZE = 0.01;

const VS = VOXEL_SIZE;
const GRID_W = 54;
const GRID_H = 68;
const GRID_D = 54;
const CX = 27;
const CZ = 27;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '纪元星陨琉璃预言方棱晶',
  nameEn: 'Epochal Meteor-Glass Chronicle Prophecy Prism',
  category: 'relic',
  subCategory: 'astral_monastic_chronicle_prism',
  voxelSizeMeters: VOXEL_SIZE,
  culture: Object.freeze({
    order: 'astral_monastic_order',
    origin: 'stargazer_peak_meteorfall',
  }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['prism', 'meteor_glass', 'astral', 'obelisk', 'prophecy', 'relic']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.46, 0.64, 0.46]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.46, 0.64, 0.46]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'read_chronicle_prism',
      kind: 'inspect',
      offset: Object.freeze([0, 0.34, 0.28]),
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'celestial_star_frame_ring',
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    speed: 0.24,
    pivot: Object.freeze([0, 0.32, 0]),
  }),
]);

function inBounds(x, y, z) {
  return x >= 1 && x < GRID_W - 1 && y >= 0 && y < GRID_H - 1 && z >= 1 && z < GRID_D - 1;
}

/**
 * 1. Builds the stepped octagonal observatory dark-stone plinth grounded
 * strictly flush at gy = 0..7 across both LOD0 and LOD1 (`matte_voxel`),
 * with recessed cardinal sightline notches (`g.clear()`) and inlaid brass
 * solstice calibration lines.
 */
function buildObservatoryStonePlinth(g, pal) {
  const tiers = [
    { y0: 0, y1: 2, rad: 21, cut: 30 },
    { y0: 3, y1: 5, rad: 18, cut: 25 },
    { y0: 6, y1: 7, rad: 15, cut: 21 },
  ];

  for (const tier of tiers) {
    for (let y = tier.y0; y <= tier.y1; y++) {
      for (let dx = -tier.rad; dx <= tier.rad; dx++) {
        for (let dz = -tier.rad; dz <= tier.rad; dz++) {
          if (Math.abs(dx) + Math.abs(dz) > tier.cut) continue;
          const x = CX + dx;
          const z = CZ + dz;
          if (!inBounds(x, y, z)) continue;

          // Recessed cardinal sightline notches on Tier 2 outer faces carved via g.clear()
          const inSightNotch =
            y === 4 &&
            ((Math.abs(dx) === tier.rad && Math.abs(dz) <= 2) ||
              (Math.abs(dz) === tier.rad && Math.abs(dx) <= 2));
          if (inSightNotch) {
            g.clear(x, y, z);
            continue;
          }

          // Inlaid brass astronomical meridian ticks on top of Tier 1 and Tier 2
          const isBrassInlay =
            (y === 2 || y === 5) &&
            ((dx === 0 && Math.abs(dz) >= tier.rad - 3) || (dz === 0 && Math.abs(dx) >= tier.rad - 3));
          if (isBrassInlay) {
            g.set(x, y, z, pal.brassMid, 'metallic_forged');
            continue;
          }

          const isEdge =
            Math.abs(dx) === tier.rad ||
            Math.abs(dz) === tier.rad ||
            Math.abs(dx) + Math.abs(dz) === tier.cut;
          const hash = ((x * 19 + y * 13 + z * 29) >>> 0) % 17;
          let col = pal.stoneMid;
          if (y === 0) col = pal.stoneDark;
          else if (isEdge && y === tier.y1) col = pal.stoneLight;
          else col = hash <= 4 ? pal.stoneDark : (hash >= 14 ? pal.stoneLight : pal.stoneMid);
          g.set(x, y, z, col, 'matte_voxel');
        }
      }
    }
  }
}

/**
 * 2. Builds the four-claw brass octagram star-frame reliquary cradle
 * (`metallic_forged`): eight-pointed star deck at gy = 8..10, four sweeping
 * stepped brass claws rising to embrace the prism, a hollowed mid-height
 * octagonal celestial star-ring (`g.clear()`), and a pierced zenith star halo.
 */
function buildBrassOctagramCradle(g, pal) {
  // A. Eight-pointed Brass Octagram Star Deck atop the stone plinth (gy = 8..10)
  // Union of axis-aligned square (|dx|,|dz| <= 12) and 45-deg rotated diamond (|dx|+|dz| <= 17)
  for (let y = 8; y <= 10; y++) {
    const scale = y === 10 ? 0.86 : 1.0;
    const sqLim = Math.round(12 * scale);
    const diaLim = Math.round(17 * scale);

    for (let dx = -17; dx <= 17; dx++) {
      for (let dz = -17; dz <= 17; dz++) {
        const inSquare = Math.abs(dx) <= sqLim && Math.abs(dz) <= sqLim;
        const inDiamond = Math.abs(dx) + Math.abs(dz) <= diaLim;
        if (!inSquare && !inDiamond) continue;

        const x = CX + dx;
        const z = CZ + dz;
        if (!inBounds(x, y, z)) continue;

        // Glowing golden starlight pips at the 8 outer octagram points on y = 9
        const isStarTip =
          y === 9 &&
          ((Math.abs(dx) === 12 && Math.abs(dz) === 12) ||
            (Math.abs(dx) === 17 && dz === 0) ||
            (dx === 0 && Math.abs(dz) === 17));
        if (isStarTip) {
          g.set(x, y, z, pal.starGold, 'emissive_glow');
          continue;
        }

        const isBevel =
          (inSquare && (Math.abs(dx) === sqLim || Math.abs(dz) === sqLim)) ||
          (inDiamond && Math.abs(dx) + Math.abs(dz) === diaLim);
        const col = isBevel && y >= 9
          ? pal.brassBright
          : (y === 8 ? pal.brassDark : pal.brassMid);
        g.set(x, y, z, col, 'metallic_forged');
      }
    }
  }

  // B. Four Sweeping Brass Reliquary Claws rising at the 4 diagonal corners (gy = 10..46)
  const diagDirs = [
    [-1, -1], [1, -1], [-1, 1], [1, 1],
  ];
  for (const [sx, sz] of diagDirs) {
    for (let y = 10; y <= 46; y++) {
      const t = (y - 10) / 36.0;
      // Sweeps gently outward to r = 13.5 around mid-ring, then curves inward to clasp the upper prism
      const offset = Math.round(10.5 + Math.sin(t * Math.PI * 0.88) * 3.2 - Math.pow(t, 2.3) * 4.8);
      const cx = CX + sx * offset;
      const cz = CZ + sz * offset;
      const rad = t > 0.88 ? 0 : 1;

      for (let ox = -rad; ox <= rad; ox++) {
        for (let oz = -rad; oz <= rad; oz++) {
          if (Math.abs(ox) + Math.abs(oz) > rad + 1) continue;
          const x = cx + ox;
          const z = cz + oz;
          if (!inBounds(x, y, z)) continue;
          const isNode = y === 22 || y === 32 || y === 42;
          const col = isNode || t > 0.85
            ? pal.brassBright
            : (ox === 0 && oz === 0 ? pal.brassMid : pal.brassDark);
          g.set(x, y, z, col, 'metallic_forged');
        }
      }
    }
  }

  // C. Suspended Horizontal Octagonal Brass Celestial Star-Frame Ring (gy = 30..33)
  const rOut = 18;
  const cutOut = 25;
  const rIn = 14;
  const cutIn = 20;
  for (let y = 30; y <= 33; y++) {
    for (let dx = -rOut; dx <= rOut; dx++) {
      for (let dz = -rOut; dz <= rOut; dz++) {
        const mAbs = Math.max(Math.abs(dx), Math.abs(dz));
        const sAbs = Math.abs(dx) + Math.abs(dz);
        if (mAbs > rOut || sAbs > cutOut) continue;

        const x = CX + dx;
        const z = CZ + dz;
        if (!inBounds(x, y, z)) continue;

        if (mAbs <= rIn && sAbs <= cutIn) {
          g.clear(x, y, z);
          continue;
        }

        // Openwork degree slots carved cleanly into the middle ring band via g.clear()
        const isMidY = y === 31 || y === 32;
        const isTickSlot = isMidY && ((Math.abs(dx) + Math.abs(dz)) % 5 === 0) && mAbs > rIn + 1 && mAbs < rOut;
        if (isTickSlot) {
          g.clear(x, y, z);
          continue;
        }

        // Four glowing cardinal star-compass markers on the brass ring rim
        const isCardinalStar =
          y === 32 &&
          ((dx === 0 && Math.abs(dz) === rOut) || (dz === 0 && Math.abs(dx) === rOut));
        if (isCardinalStar) {
          g.set(x, y, z, pal.starCore, 'emissive_glow');
        } else {
          const isRim = mAbs === rOut || sAbs === cutOut;
          const col = (y === 33 || isRim) ? pal.brassBright : (y === 30 ? pal.brassDark : pal.brassMid);
          g.set(x, y, z, col, 'metallic_forged');
        }
      }
    }
  }

  // D. Pierced Zenith Brass Astrolabe Halo Finial hovering cleanly above the prism apex (gy = 58..64)
  for (let y = 58; y <= 64; y++) {
    for (let dx = -5; dx <= 5; dx++) {
      const r = Math.hypot(dx, y - 61);
      if (r > 4.2) continue;
      const x = CX + dx;
      for (let dz = -1; dz <= 1; dz++) {
        const z = CZ + dz;
        if (!inBounds(x, y, z)) continue;
        if (r < 2.2) {
          if (dx === 0 && y === 61 && dz === 0) {
            g.set(x, y, z, pal.starCore, 'emissive_glow');
          } else {
            g.clear(x, y, z);
          }
          continue;
        }
        g.set(x, y, z, y >= 62 ? pal.brassBright : pal.brassMid, 'metallic_forged');
      }
    }
  }
}

/**
 * 3. Builds the tall multifaceted stepped azure meteor-glass obelisk prism
 * (`translucent_crystal`, gy = 11..57) cradling a suspended golden star-map
 * pulse and fissured astral orbit arcs inside its crystal heart (`emissive_glow`).
 */
function buildMeteorGlassPrism(g, pal) {
  for (let y = 11; y <= 57; y++) {
    const t = (y - 11) / 46.0; // 0..1

    // Four crisp stepped crystalline obelisk terraces tapering into a beveled pyramid apex
    let rad = 9.5;
    if (y >= 50) {
      // Sharp multifaceted pyramidal capstone (gy = 50..57)
      const tipT = (y - 50) / 7.5;
      rad = Math.max(0.8, 6.2 * (1.0 - tipT));
    } else if (y >= 40) {
      rad = 6.5;
    } else if (y >= 29) {
      rad = 7.6;
    } else if (y >= 19) {
      rad = 8.6;
    } else {
      rad = 9.5;
    }

    const cut = Math.round(rad * 1.44);
    const lim = Math.ceil(rad);

    for (let dx = -lim; dx <= lim; dx++) {
      for (let dz = -lim; dz <= lim; dz++) {
        const mAbs = Math.max(Math.abs(dx), Math.abs(dz));
        const sAbs = Math.abs(dx) + Math.abs(dz);
        if (mAbs > rad || sAbs > cut) continue;

        const x = CX + dx;
        const z = CZ + dz;
        if (!inBounds(x, y, z)) continue;

        // Suspended Golden Star-Map Pulse & Fissured Astral Orbit inside the prism core
        const r3d = Math.hypot(dx, (y - 34) * 0.85, dz);
        const isEpochCore = r3d <= 2.3;
        // Two tilted intersecting astral orbit rings sealed within the crystal heart
        const orbit1 = Math.abs((y - 34) - (dx * 0.75 + dz * 0.45)) < 0.75 && Math.abs(Math.hypot(dx, dz) - 4.8) < 0.85;
        const orbit2 = Math.abs((y - 34) + (dx * 0.55 - dz * 0.75)) < 0.75 && Math.abs(Math.hypot(dx, dz) - 4.4) < 0.85;
        // Vertical golden starlight chronicle spine pulsing from gy = 17..49
        const isPulseAxis = Math.abs(dx) <= 0 && Math.abs(dz) <= 0 && y >= 17 && y <= 49 && (y % 2 === 0);
        // Scattered suspended golden constellation star nodes inside the obelisk
        const starHash = ((dx * 37 + y * 53 + dz * 71) >>> 0) % 97;
        const isStarNode = mAbs <= rad - 2.2 && y >= 16 && y <= 48 && starHash === 0;

        if (isEpochCore) {
          g.set(x, y, z, r3d <= 1.2 ? pal.starCore : pal.starGold, 'emissive_glow');
        } else if (orbit1 || orbit2 || isPulseAxis || isStarNode) {
          g.set(x, y, z, (orbit1 || isStarNode) ? pal.starGold : pal.starEmber, 'emissive_glow');
        } else {
          // Multifaceted azure meteor-glass crystal exterior
          const isBevelEdge = mAbs >= rad - 0.9 || sAbs >= cut - 1;
          const isTerraceStep = y === 19 || y === 29 || y === 40 || y === 50;
          let col = pal.glassAzure;
          if (isTerraceStep || (isBevelEdge && (dx + dz > 0))) col = pal.glassCyanBright;
          else if (t < 0.25 || (isBevelEdge && dx + dz < -4)) col = pal.glassCobaltDeep;
          else if (t > 0.72) col = pal.glassSkyMid;
          g.set(x, y, z, col, 'translucent_crystal');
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
  const rawSet = g.set.bind(g);
  g.set = (x, y, z, color, mat) =>
    rawSet(x, y, z, typeof color === 'function' ? color(x, y, z) : color, mat);

  const pal = {
    // Stepped observatory dark-stone plinth (matte_voxel)
    stoneDark: paint('ashlar', 0x1c202a),
    stoneMid: paint('ashlar', 0x303746),
    stoneLight: paint('ashlar', 0x4b5568),
    // Four-claw brass octagram star-frame cradle & celestial ring (metallic_forged)
    brassDark: paint('metal', 0x74531a),
    brassMid: paint('metal', 0xbd8f32),
    brassBright: paint('metal', 0xf0cf6e),
    // Multifaceted stepped azure meteor-glass obelisk prism (translucent_crystal)
    glassCobaltDeep: paint('glaze', 0x164a8c),
    glassAzure: paint('glaze', 0x267ec4),
    glassSkyMid: paint('glaze', 0x52b6e6),
    glassCyanBright: paint('glaze', 0xb6ecff),
    // Suspended golden star-map pulse & epochal fission orbits (emissive_glow)
    starEmber: paint('glaze', 0xff8a24),
    starGold: paint('glaze', 0xffcf48),
    starCore: paint('glaze', 0xfff8d2),
  };

  // 1. Stepped octagonal observatory dark-stone plinth grounded flush at gy = 0..7
  buildObservatoryStonePlinth(g, pal);

  // 2. Four-claw brass octagram star-frame cradle, mid celestial ring & zenith halo
  buildBrassOctagramCradle(g, pal);

  // 3. Multifaceted stepped azure meteor-glass prism with suspended golden star-map
  buildMeteorGlassPrism(g, pal);

  const handle = finish(id, g, { ...ctx, lodLevel }, {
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
  min: Object.freeze({ x: -0.22, y: 0, z: -0.22 }),
  max: Object.freeze({ x: 0.22, y: 0.65, z: 0.22 }),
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
  name: '纪元星陨琉璃预言方棱晶',
  nameEn: 'Epochal Meteor-Glass Chronicle Prophecy Prism',
  lore: '大陨星坠落观星峰顶时凝结的多面阶梯天青琉璃方碑，由四爪黄铜八角星框圣物座托举，晶心封存着先古星轨裂变与烬冠纪元更迭的金色星图脉冲。',
  category: 'relic',
  domain: 'cultures',
  craftTier: MASTER,
  tags: Object.freeze(['relic', 'prism', 'meteor_glass', 'astral', 'obelisk', 'prophecy']),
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
    sharedMaterialKeys: Object.freeze([
      'matte_voxel',
      'metallic_forged',
      'translucent_crystal',
      'emissive_glow',
    ]),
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
