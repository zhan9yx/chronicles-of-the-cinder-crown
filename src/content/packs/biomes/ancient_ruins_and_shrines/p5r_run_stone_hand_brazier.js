/**
 * @file src/content/packs/biomes/ancient_ruins_and_shrines/p5r_run_stone_hand_brazier.js
 * Session 5 Phase 5 - Wave P5F16 (Colossal Sculpted Hand Bronze Brazier).
 *
 * Implements the V3.2 Mastercraft relic landmark prop
 * `c10_run_stone_hand_brazier`
 * (`pack_c10_ancient_ruins_and_shrines`):
 * - Fractured mossy earth and broken ruin-flagstone eruption base grounded
 *   strictly flush at y = 0 across both LOD0 and LOD1 (`matte_organic`).
 * - Colossal weathered pale limestone sculpted wrist, cupped palm, and five
 *   articulated curved stone fingers with knuckle joints cradling an ancient
 *   bronze brazier, draped in dark-green climbing ivy vines and leaves.
 * - Heavy cast-bronze lotus-ribbed brazier bowl with verdigris patina, flared
 *   rim, and four scroll lugs (`metallic_forged`), filled with charcoal and
 *   warm glowing amber-orange embers and flame tongues (`emissive_glow`).
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c10_run_stone_hand_brazier';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c10_ancient_ruins_and_shrines';
export const VOXEL_SIZE = 0.02;

const VS = VOXEL_SIZE;
const GRID_W = 68;
const GRID_H = 92;
const GRID_D = 68;
const CX = 34;
const CZ = 34;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '巨手托火盆',
  nameEn: 'Colossal Sculpted Hand Bronze Brazier',
  category: 'relic',
  subCategory: 'shrine_colossal_brazier',
  voxelSizeMeters: VOXEL_SIZE,
  landmark: Object.freeze({ role: 'ancient_brazier_relic', lightSource: 'amber_embers' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['brazier', 'stone_hand', 'bronze', 'embers', 'vines', 'relic']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([1.22, 1.68, 1.22]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([1.22, 1.68, 1.22]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'warm_at_brazier',
      kind: 'interact',
      offset: Object.freeze([0, 1.15, 0.72]),
    }),
  ]),
});

export const kineticParts = Object.freeze([]);

function inBounds(x, y, z) {
  return x >= 1 && x < GRID_W - 1 && y >= 0 && y < GRID_H - 1 && z >= 1 && z < GRID_D - 1;
}

/**
 * Helper to fill a smooth weathered limestone capsule segment between two 3D points.
 */
function sculptStoneSegment(g, pal, p0, p1, r0, r1) {
  const steps = Math.max(8, Math.ceil(Math.hypot(p1.x - p0.x, p1.y - p0.y, p1.z - p0.z) * 1.4));
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const cx = p0.x + (p1.x - p0.x) * t;
    const cy = p0.y + (p1.y - p0.y) * t;
    const cz = p0.z + (p1.z - p0.z) * t;
    const r = r0 + (r1 - r0) * t;
    const ir = Math.ceil(r);

    for (let dx = -ir; dx <= ir; dx++) {
      for (let dy = -ir; dy <= ir; dy++) {
        for (let dz = -ir; dz <= ir; dz++) {
          if (dx * dx + dy * dy + dz * dz > r * r) continue;
          const x = Math.round(cx + dx);
          const y = Math.round(cy + dy);
          const z = Math.round(cz + dz);
          if (!inBounds(x, y, z)) continue;

          const hash = ((x * 23 + y * 17 + z * 31) >>> 0) % 19;
          let col = pal.stoneMid;
          if (dy >= ir - 1 && hash >= 11) col = pal.stoneBright;
          else if (hash <= 3) col = pal.stoneDark;
          else if (hash === 4) col = pal.stoneCrack;
          else if (hash >= 16) col = pal.stoneLight;
          g.set(x, y, z, col, 'matte_organic');
        }
      }
    }
  }
}

/**
 * 1. Builds the fractured earth and upturned ruin-flagstone mound grounded
 * strictly flush at gy = 0..11 where the colossal stone hand erupts from the soil.
 */
function buildEarthenRuptureBase(g, pal) {
  for (let dx = -28; dx <= 28; dx++) {
    for (let dz = -28; dz <= 28; dz++) {
      const angle = Math.atan2(dz, dx);
      const maxR = 24.5 + Math.sin(angle * 5) * 2.2 + Math.cos(angle * 7 + 0.8) * 1.4;
      const r = Math.hypot(dx, dz);
      if (r > maxR) continue;

      const x = CX + dx;
      const z = CZ + dz;
      const u = r / maxR;
      const moundH = Math.round(1.0 + Math.pow(1 - u, 1.35) * 9.5 + Math.sin(angle * 6) * (1 - u) * 1.4);

      for (let y = 0; y <= moundH; y++) {
        if (!inBounds(x, y, z)) continue;
        const hash = ((x * 19 + y * 29 + z * 13) >>> 0) % 17;
        const isTop = y === moundH;
        // Scattered fractured dark paving stone chunks pushed upward around the wrist
        const isRubbleSlab = r > 12.5 && r < 22.0 && Math.sin(angle * 5 + 0.3) > 0.35 && y >= moundH - 2;

        let col = pal.soilMid;
        if (y === 0) col = pal.soilDark;
        else if (isRubbleSlab) col = hash % 3 === 0 ? pal.stoneDark : pal.stoneMid;
        else if (isTop && hash <= 7) col = hash <= 2 ? pal.vineBright : pal.mossMid;
        else if (hash <= 4) col = pal.soilDark;
        else if (hash >= 14) col = pal.soilWarm;
        g.set(x, y, z, col, 'matte_organic');
      }
    }
  }
}

/**
 * 2. Sculpts the colossal pale limestone wrist, cupped palm, and five articulated
 * curved stone fingers cradling the bronze brazier (`gy = 6..75`).
 */
function buildColossalStoneHand(g, pal) {
  // Sturdy sculpted limestone forearm/wrist emerging from the earth (gy = 6..24)
  for (let y = 6; y <= 24; y++) {
    const t = (y - 6) / 18;
    const rx = 12.5 - t * 1.5;
    const rz = 11.2 - t * 1.0;
    for (let dx = -14; dx <= 14; dx++) {
      for (let dz = -13; dz <= 13; dz++) {
        const d = Math.hypot(dx / rx, dz / rz);
        if (d > 1.0) continue;
        const x = CX + dx;
        const z = CZ + dz;
        if (!inBounds(x, y, z)) continue;
        const hash = ((x * 31 + y * 13 + z * 19) >>> 0) % 17;
        // Carved antique stone wrist cuff / fluting grooves near y = 14..18
        const isCuffBand = (y === 14 || y === 18) && d >= 0.88;
        let col = pal.stoneMid;
        if (isCuffBand) col = pal.stoneCrack;
        else if (hash <= 3) col = pal.stoneDark;
        else if (hash >= 14) col = pal.stoneBright;
        g.set(x, y, z, col, 'matte_organic');
      }
    }
  }

  // Broad cupped stone palm base (gy = 24..39) expanding outward to hold the brazier
  for (let y = 24; y <= 39; y++) {
    const t = (y - 24) / 15;
    const outerR = 11.4 + Math.sin(t * Math.PI * 0.65) * 9.8;
    const innerR = y <= 32 ? 0 : Math.max(0, outerR - 6.8);

    for (let dx = -22; dx <= 22; dx++) {
      for (let dz = -22; dz <= 22; dz++) {
        const r = Math.hypot(dx, dz);
        if (r > outerR) continue;
        const x = CX + dx;
        const z = CZ + dz;
        if (!inBounds(x, y, z)) continue;

        if (r >= innerR) {
          const hash = ((x * 17 + y * 23 + z * 29) >>> 0) % 17;
          let col = pal.stoneMid;
          if (y >= 36 && r < outerR - 1.5) col = pal.stoneDark;
          else if (hash <= 3) col = pal.stoneDark;
          else if (hash >= 13) col = pal.stoneBright;
          else if (hash === 4) col = pal.stoneLight;
          g.set(x, y, z, col, 'matte_organic');
        }
      }
    }
  }

  // Five articulated curved colossal stone fingers arranged radially around the brazier
  // Angles arranged like a natural cupped right/left colossal palm (thumb + 4 fingers)
  const fingers = [
    // Thumb (shorter, thicker, slightly offset)
    { angle: -2.45, baseR: 16.5, midR: 22.8, tipR: 18.8, y0: 32, y1: 48, y2: 61, rBase: 4.5, rMid: 4.0, rTip: 3.1 },
    // Index finger
    { angle: -1.15, baseR: 17.5, midR: 24.0, tipR: 19.6, y0: 35, y1: 55, y2: 72, rBase: 4.2, rMid: 3.6, rTip: 2.7 },
    // Middle finger (tallest)
    { angle: 0.05, baseR: 17.8, midR: 24.4, tipR: 19.8, y0: 35, y1: 57, y2: 75, rBase: 4.3, rMid: 3.7, rTip: 2.8 },
    // Ring finger
    { angle: 1.25, baseR: 17.5, midR: 24.0, tipR: 19.5, y0: 35, y1: 54, y2: 71, rBase: 4.1, rMid: 3.5, rTip: 2.6 },
    // Pinky finger (more slender)
    { angle: 2.38, baseR: 16.8, midR: 22.6, tipR: 18.6, y0: 34, y1: 50, y2: 64, rBase: 3.6, rMid: 3.1, rTip: 2.3 },
  ];

  for (const f of fingers) {
    const cosA = Math.cos(f.angle);
    const sinA = Math.sin(f.angle);
    const p0 = { x: CX + cosA * f.baseR, y: f.y0, z: CZ + sinA * f.baseR };
    const p1 = { x: CX + cosA * f.midR, y: f.y1, z: CZ + sinA * f.midR };
    const p2 = { x: CX + cosA * f.tipR, y: f.y2, z: CZ + sinA * f.tipR };

    // Lower proximal phalanx (palm knuckle -> mid knuckle)
    sculptStoneSegment(g, pal, p0, p1, f.rBase, f.rMid);
    // Upper distal phalanx curling inward to cradle the bronze brazier rim
    sculptStoneSegment(g, pal, p1, p2, f.rMid, f.rTip);
  }
}

/**
 * 3. Builds the ancient patinated cast-bronze lotus-ribbed brazier bowl cradled
 * inside the colossal stone hand (`gy = 38..66`), filled with smoldering charcoal
 * and warm glowing amber embers and flame tongues (`emissive_glow`).
 */
function buildAncientBronzeBrazier(g, pal) {
  // Cast-bronze bowl (gy = 38..64)
  for (let y = 38; y <= 64; y++) {
    const t = (y - 38) / 26;
    let outerR;
    if (y <= 42) {
      outerR = 9.5 + (y - 38) * 1.4;
    } else if (y <= 59) {
      outerR = 15.0 + Math.sin(((y - 42) / 17) * Math.PI * 0.55) * 4.4;
    } else if (y <= 62) {
      // Flared bronze lip collar
      outerR = 19.4 + (y - 59) * 0.9;
    } else {
      outerR = 22.2;
    }

    const innerR = y <= 46 ? 0 : Math.max(0, outerR - 2.3);

    for (let dx = -24; dx <= 24; dx++) {
      for (let dz = -24; dz <= 24; dz++) {
        const r = Math.hypot(dx, dz);
        const angle = Math.atan2(dz, dx);
        // 12 bold cast-bronze lotus flutes on the lower bowl
        const flute = (y >= 43 && y <= 58) ? Math.cos(angle * 12) * 0.55 : 0;
        if (r > outerR + flute) continue;

        const x = CX + dx;
        const z = CZ + dz;
        if (!inBounds(x, y, z)) continue;

        if (r >= innerR) {
          const hash = ((x * 29 + y * 17 + z * 13) >>> 0) % 19;
          const isVerdigris = (y >= 46 && y <= 60 && hash <= 3) || (y === 61 && Math.cos(angle * 12) < -0.5);
          let col = pal.bronzeMid;
          if (isVerdigris) col = hash === 0 ? pal.verdigrisBright : pal.verdigrisDark;
          else if (y >= 62) col = (x + z) % 2 === 0 ? pal.bronzeBright : pal.bronzeMid;
          else if (y <= 44) col = pal.bronzeDark;
          else if (flute > 0.28) col = pal.bronzeBright;
          g.set(x, y, z, col, 'metallic_forged');
        } else if (y >= 47 && y <= 57) {
          // Deep charcoal bed base
          g.set(x, y, z, pal.charcoalDark, 'matte_organic');
        }
      }
    }
  }

  // Smoldering ember mound & glowing amber fire tongues rising from the brazier (gy = 57..74)
  for (let dx = -16; dx <= 16; dx++) {
    for (let dz = -16; dz <= 16; dz++) {
      const r = Math.hypot(dx, dz);
      if (r > 15.8) continue;
      const x = CX + dx;
      const z = CZ + dz;

      // Mounded charcoal and amber-glowing ember bed (gy = 58..64)
      const dome = Math.round(58 + 5.8 * Math.cos((r / 16.2) * (Math.PI * 0.5)));
      for (let y = 58; y <= dome; y++) {
        if (!inBounds(x, y, z)) continue;
        const hash = ((x * 23 + y * 31 + z * 19) >>> 0) % 13;
        const isCharChunk = r > 7.5 && hash <= 4;
        if (isCharChunk) {
          g.set(x, y, z, hash <= 1 ? pal.charcoalAsh : pal.charcoalDark, 'matte_organic');
        } else {
          const isCore = r < 7.5 || (y === dome && hash >= 9);
          const col = isCore ? pal.emberBright : (hash % 2 === 0 ? pal.emberAmber : pal.emberDeep);
          g.set(x, y, z, col, 'emissive_glow');
        }
      }
    }
  }

  // Three gentle sculptural amber flame-tongues licking upward from the glowing ember center (gy = 63..74)
  const flames = [
    { cx: CX, cz: CZ, r: 4.5, h: 11 },
    { cx: CX - 5, cz: CZ + 3, r: 2.8, h: 7 },
    { cx: CX + 4, cz: CZ - 4, r: 2.6, h: 6 },
  ];
  for (const fl of flames) {
    for (let dy = 0; dy <= fl.h; dy++) {
      const t = dy / fl.h;
      const rad = fl.r * (1 - t * 0.85);
      const swayX = Math.sin(t * Math.PI * 1.4) * 1.2;
      const swayZ = Math.cos(t * Math.PI * 1.1) * 0.8;
      for (let dx = -5; dx <= 5; dx++) {
        for (let dz = -5; dz <= 5; dz++) {
          if (Math.hypot(dx - swayX, dz - swayZ) > rad) continue;
          const x = Math.round(fl.cx + dx);
          const y = 63 + dy;
          const z = Math.round(fl.cz + dz);
          if (!inBounds(x, y, z)) continue;
          const col = dy <= 3 ? pal.emberCoreGold : (dy <= 7 ? pal.emberBright : pal.emberAmber);
          g.set(x, y, z, col, 'emissive_glow');
        }
      }
    }
  }
}

/**
 * 4. Wraps lush dark-green climbing ivy vines and leaf clusters twisting up the
 * stone wrist and weaving organically between the colossal stone fingers.
 */
function buildClimbingIvyVines(g, pal) {
  // Three spiraling ivy tendrils climbing from the earthen base (gy = 4) up through the finger gaps (gy = 56)
  for (let v = 0; v < 3; v++) {
    const startAngle = (v / 3) * Math.PI * 2 + 0.5;
    const steps = 68;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const y = 4 + t * 52;
      const angle = startAngle + t * 4.4;
      // Follow the stone hand silhouette radius at height y
      let rad;
      if (y <= 24) rad = 12.6;
      else if (y <= 39) rad = 12.6 + ((y - 24) / 15) * 9.2;
      else rad = 22.0 + Math.sin(((y - 39) / 17) * Math.PI) * 2.2;

      const vx = Math.round(CX + Math.cos(angle) * rad);
      const vy = Math.round(y);
      const vz = Math.round(CZ + Math.sin(angle) * rad);
      if (!inBounds(vx, vy, vz)) continue;

      g.set(vx, vy, vz, pal.vineStem, 'matte_organic');
      if (inBounds(vx, vy + 1, vz)) g.set(vx, vy + 1, vz, pal.vineDark, 'matte_organic');

      // Lush ivy leaf clusters sprouting every 3 steps along the vine
      if (i % 3 === 0) {
        const leafDirX = Math.cos(angle);
        const leafDirZ = Math.sin(angle);
        for (let dx = -1; dx <= 1; dx++) {
          for (let dy = -1; dy <= 1; dy++) {
            for (let dz = -1; dz <= 1; dz++) {
              if (Math.abs(dx) + Math.abs(dy) + Math.abs(dz) > 2) continue;
              const lx = Math.round(vx + leafDirX * 1.1 + dx);
              const ly = vy + dy;
              const lz = Math.round(vz + leafDirZ * 1.1 + dz);
              if (!inBounds(lx, ly, lz)) continue;
              const col = (dx + dy + dz) % 2 === 0 ? pal.vineBright : pal.vineDark;
              g.set(lx, ly, lz, col, 'matte_organic');
            }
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
    // Fractured earthen rupture base
    soilDark: paint('timber', 0x36261a),
    soilMid: paint('timber', 0x4d3826),
    soilWarm: paint('timber', 0x644a32),
    // Pale weathered limestone colossal hand
    stoneCrack: paint('ashlar', 0x6e706c),
    stoneDark: paint('ashlar', 0x999b94),
    stoneMid: paint('ashlar', 0xbabcb4),
    stoneLight: paint('ashlar', 0xcfd1c8),
    stoneBright: paint('ashlar', 0xe2e4dc),
    // Climbing dark-green ivy vines & moss
    vineStem: paint('timber', 0x3c4d28),
    vineDark: paint('silk', 0x244c26),
    mossMid: paint('silk', 0x386932),
    vineBright: paint('silk', 0x4f8a3e),
    // Ancient patinated cast bronze brazier (metallic_forged)
    bronzeDark: paint('metal', 0x4a3822),
    bronzeMid: paint('metal', 0x7a5c34),
    bronzeBright: paint('metal', 0xa8824a),
    verdigrisDark: paint('metal', 0x3b6358),
    verdigrisBright: paint('metal', 0x578c7c),
    // Charcoal & glowing amber hearth embers (emissive_glow)
    charcoalDark: paint('ashlar', 0x201e20),
    charcoalAsh: paint('ashlar', 0x444042),
    emberDeep: paint('glaze', 0xd63c12),
    emberAmber: paint('glaze', 0xff781c),
    emberBright: paint('glaze', 0xffb236),
    emberCoreGold: paint('glaze', 0xffe47c),
  };

  // 1. Fractured mossy earth & ruin flagstone base grounded strictly at gy = 0
  buildEarthenRuptureBase(g, pal);

  // 2. Colossal pale limestone wrist, cupped palm & five articulated curved fingers
  buildColossalStoneHand(g, pal);

  // 3. Ancient patinated bronze brazier with glowing amber embers & flame tongues
  buildAncientBronzeBrazier(g, pal);

  // 4. Lush dark-green climbing ivy vines weaving up the wrist and between fingers
  buildClimbingIvyVines(g, pal);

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
  min: Object.freeze({ x: -0.600, y: 0, z: -0.600 }),
  max: Object.freeze({ x: 0.600, y: 1.620, z: 0.600 }),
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
  name: '巨手托火盆',
  nameEn: 'Colossal Sculpted Hand Bronze Brazier',
  lore: '破土而出的苍白巨型石雕手掌稳托青铜古火盆，盆内余烬微泛琥珀暖光，指缝缠满深绿藤叶。',
  category: 'relic',
  domain: 'biomes',
  craftTier: MASTER,
  tags: Object.freeze(['relic', 'brazier', 'stone_hand', 'bronze', 'embers', 'ruins']),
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
    declaredPrimitives: 3,
    maxVertices: 45000,
    declaredVertices: 28000,
    maxDrawCalls: 4,
    declaredDrawCalls: 3,
    sharedMaterialKeys: Object.freeze(['matte_organic', 'metallic_forged', 'emissive_glow']),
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
