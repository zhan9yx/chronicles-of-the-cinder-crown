/**
 * @file src/content/packs/relics_artifacts/music_arts_and_collectibles/p5r_col_brass_celestial_armillary.js
 * Session 5 Phase 5 - Wave P5F26 (Brass Celestial Armillary).
 *
 * Implements the V3.2 Mastercraft collectible relic
 * `c11_col_brass_celestial_armillary`
 * (`pack_c11_music_arts_and_collectibles`):
 * - Carved octagonal ebony pedestal base grounded strictly flush at y = 0
 *   across both LOD0 and LOD1 (`matte_voxel`), trimmed with inlaid brass
 *   fillets, a cardinal compass deck, and a turned brass yoke stanchion.
 * - Three nested orthogonal interlocking square-beveled engraved brass
 *   armillary frames (meridian, colure, and equatorial-ecliptic bands) with
 *   cleanly hollowed interiors via `g.clear()`, degree tick graduations, a
 *   polar axis spindle, and a sliding equatorial vernier cursor with sighting
 *   aperture (`metallic_forged`).
 * - Central royal-ultramarine lapis lazuli celestial orb (`glazed_ceramic`)
 *   speckled with gold pyrite and luminous constellation star inlays plus
 *   seasonal equinox vernier indices (`emissive_glow`).
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c11_col_brass_celestial_armillary';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c11_music_arts_and_collectibles';
export const VOXEL_SIZE = 0.008;

const VS = VOXEL_SIZE;
const GRID_W = 54;
const GRID_H = 62;
const GRID_D = 54;
const CX = 27;
const CY = 34;
const CZ = 27;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '黄铜天球仪',
  nameEn: 'Brass Celestial Armillary',
  category: 'relic',
  subCategory: 'collectible_celestial_armillary',
  voxelSizeMeters: VOXEL_SIZE,
  collectible: Object.freeze({
    discipline: 'astronomy',
    coreStone: 'lapis_lazuli',
    mechanism: 'equatorial_vernier_cursor',
  }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['armillary', 'brass', 'astronomy', 'lapis', 'collectible', 'relic']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.36, 0.46, 0.36]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.36, 0.46, 0.36]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'adjust_equatorial_vernier',
      kind: 'inspect',
      offset: Object.freeze([0, 0.27, 0.24]),
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'armillary_inner_meridian',
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    speed: 0.22,
    pivot: Object.freeze([0, CY * VS, 0]),
  }),
  Object.freeze({
    id: 'equatorial_vernier_cursor',
    mode: 'oscillate',
    axis: Object.freeze([0, 1, 0]),
    amplitude: 0.42,
    speed: 0.35,
    pivot: Object.freeze([0, CY * VS, 0]),
  }),
]);

function inBounds(x, y, z) {
  return x >= 1 && x < GRID_W - 1 && y >= 0 && y < GRID_H - 1 && z >= 1 && z < GRID_D - 1;
}

/**
 * 1. Builds the carved octagonal ebony pedestal base grounded strictly flush
 * at gy = 0..5 across both LOD0 and LOD1 (`matte_voxel`), topped with a brass
 * compass-rose deck and turned brass pedestal stem rising to the outer frame.
 */
function buildEbonyPedestalBase(g, pal) {
  // Lower octagonal ebony plinth (gy = 0..2) and stepped upper tier (gy = 3..5)
  for (let y = 0; y <= 5; y++) {
    const rad = y <= 1 ? 16 : (y === 2 ? 15 : (y <= 4 ? 13 : 11));
    const octCut = Math.round(rad * 1.42);
    for (let dx = -rad; dx <= rad; dx++) {
      for (let dz = -rad; dz <= rad; dz++) {
        if (Math.abs(dx) + Math.abs(dz) > octCut) continue;
        const x = CX + dx;
        const z = CZ + dz;
        if (!inBounds(x, y, z)) continue;

        const isBrassTrim =
          (y === 3 && (Math.abs(dx) === rad || Math.abs(dz) === rad || Math.abs(dx) + Math.abs(dz) === octCut)) ||
          (y === 5 && Math.hypot(dx, dz) <= 8.4 && Math.hypot(dx, dz) >= 6.8);

        if (isBrassTrim) {
          g.set(x, y, z, pal.brassMid, 'forged_metal');
          continue;
        }

        // Cardinal compass-rose brass pointers inlaid on the top ebony deck
        const isCompassLine = y === 5 && ((dx === 0 && Math.abs(dz) <= 7) || (dz === 0 && Math.abs(dx) <= 7));
        if (isCompassLine) {
          g.set(x, y, z, pal.brassBright, 'forged_metal');
          continue;
        }

        const hash = ((x * 19 + y * 13 + z * 29) >>> 0) % 17;
        let col = pal.ebonyMid;
        if (y === 0) col = pal.ebonyDark;
        else if (hash <= 4) col = pal.ebonyDark;
        else if (hash >= 14) col = pal.ebonySheen;
        g.set(x, y, z, col, 'timber');
      }
    }
  }

  // Four forged brass claw corner mounts hugging the octagonal ebony plinth corners
  const corners = [
    [-12, -12], [12, -12], [-12, 12], [12, 12],
  ];
  for (const [cdx, cdz] of corners) {
    for (let ox = -1; ox <= 1; ox++) {
      for (let oz = -1; oz <= 1; oz++) {
        for (let y = 0; y <= 2; y++) {
          const x = CX + cdx + ox;
          const z = CZ + cdz + oz;
          if (!inBounds(x, y, z)) continue;
          g.set(x, y, z, y === 2 ? pal.brassBright : pal.brassDark, 'forged_metal');
        }
      }
    }
  }

  // Turned brass pedestal column & flared yoke collar rising from gy = 6..15
  for (let y = 6; y <= 15; y++) {
    let r = 3.2;
    if (y === 6 || y === 15) r = 4.6;
    else if (y === 10 || y === 11) r = 4.0;
    else if (y === 8 || y === 13) r = 2.4;
    const lim = Math.ceil(r);
    for (let dx = -lim; dx <= lim; dx++) {
      for (let dz = -lim; dz <= lim; dz++) {
        if (Math.hypot(dx, dz) > r) continue;
        const x = CX + dx;
        const z = CZ + dz;
        if (!inBounds(x, y, z)) continue;
        const isRing = y === 6 || y === 10 || y === 11 || y === 15;
        const col = isRing
          ? pal.brassBright
          : (Math.hypot(dx, dz) > r - 1.1 ? pal.brassMid : pal.brassDark);
        g.set(x, y, z, col, 'forged_metal');
      }
    }
  }
}

/**
 * Helper to sculpt an orthogonal chamfered-square graduated brass armillary
 * frame with cleanly hollowed interior (`g.clear()`) and degree tick marks.
 */
function sculptChamferedFrame(g, pal, opts) {
  const { plane, rOut, rIn, cutOut, cutIn, halfThick } = opts;

  for (let a = -rOut; a <= rOut; a++) {
    for (let b = -rOut; b <= rOut; b++) {
      const mAbs = Math.max(Math.abs(a), Math.abs(b));
      const sAbs = Math.abs(a) + Math.abs(b);
      if (mAbs > rOut || sAbs > cutOut) continue;

      const isInsideVoid = mAbs <= rIn && sAbs <= cutIn;
      for (let t = -halfThick; t <= halfThick; t++) {
        let x = CX;
        let y = CY;
        let z = CZ;
        if (plane === 'XY') {
          x = CX + a;
          y = CY + b;
          z = CZ + t;
        } else if (plane === 'YZ') {
          x = CX + t;
          y = CY + a;
          z = CZ + b;
        } else {
          x = CX + a;
          y = CY + t;
          z = CZ + b;
        }
        if (!inBounds(x, y, z)) continue;

        if (isInsideVoid) {
          g.clear(x, y, z);
          continue;
        }

        // Crisp engraved degree graduation ticks every 3 voxels along frame faces
        const isOuterBevel = mAbs === rOut || sAbs === cutOut;
        const isInnerBevel = mAbs === rIn + 1 || sAbs === cutIn + 1;
        const isGradTick = Math.abs(t) === halfThick && ((Math.abs(a) + Math.abs(b)) % 3 === 0);

        let col = pal.brassMid;
        if (isGradTick) col = pal.brassDark;
        else if (isOuterBevel || isInnerBevel) col = pal.brassBright;
        else if (((a * 7 + b * 11) & 7) === 0) col = pal.brassPatina;

        g.set(x, y, z, col, 'forged_metal');
      }
    }
  }
}

/**
 * 2. Builds the three nested orthogonal interlocking engraved brass armillary
 * frames (outer XY meridian, middle YZ colure, inner XZ equatorial band),
 * zenith finial spire, diagonal polar spindle, and sliding equatorial vernier
 * cursor with glowing star graduation index.
 */
function buildOrthogonalBrassFrames(g, pal) {
  // Layer 1: Outer XY Meridian Square-Beveled Brass Frame (R = 19)
  sculptChamferedFrame(g, pal, {
    plane: 'XY',
    rOut: 19,
    rIn: 16,
    cutOut: 31,
    cutIn: 26,
    halfThick: 1,
  });

  // Layer 2: Middle YZ Orthogonal Colure Brass Frame (R = 16, interlocking at poles)
  sculptChamferedFrame(g, pal, {
    plane: 'YZ',
    rOut: 16,
    rIn: 13,
    cutOut: 26,
    cutIn: 21,
    halfThick: 1,
  });

  // Layer 3: Inner XZ Equatorial & Seasonal Graduation Frame (R = 14)
  sculptChamferedFrame(g, pal, {
    plane: 'XZ',
    rOut: 14,
    rIn: 11,
    cutOut: 23,
    cutIn: 18,
    halfThick: 1,
  });

  // Stepped brass interlocking bearing collars at the 4 cardinal frame junctions
  const collars = [
    [CX, CY + 17, CZ],
    [CX, CY - 17, CZ],
    [CX + 15, CY, CZ],
    [CX - 15, CY, CZ],
    [CX, CY, CZ + 14],
    [CX, CY, CZ - 14],
  ];
  for (const [bx, by, bz] of collars) {
    for (let ox = -1; ox <= 1; ox++) {
      for (let oy = -1; oy <= 1; oy++) {
        for (let oz = -1; oz <= 1; oz++) {
          if (Math.abs(ox) + Math.abs(oy) + Math.abs(oz) > 2) continue;
          const x = bx + ox;
          const y = by + oy;
          const z = bz + oz;
          if (!inBounds(x, y, z)) continue;
          g.set(x, y, z, oy >= 0 ? pal.brassBright : pal.brassDark, 'forged_metal');
        }
      }
    }
  }

  // Four glowing seasonal equinox/solstice star markers inlaid on the equatorial frame
  const seasonPts = [
    [CX + 13, CY + 1, CZ],
    [CX - 13, CY + 1, CZ],
    [CX, CY + 1, CZ + 13],
    [CX, CY + 1, CZ - 13],
  ];
  for (const [sx, sy, sz] of seasonPts) {
    if (inBounds(sx, sy, sz)) {
      g.set(sx, sy, sz, pal.starGold, 'emissive_rune');
    }
  }

  // Sliding Equatorial Vernier Cursor clamped on the front-right bevel of Layer 3
  const vx = CX + 10;
  const vz = CZ + 10;
  for (let ox = -3; ox <= 3; ox++) {
    for (let oy = -2; oy <= 3; oy++) {
      for (let oz = -3; oz <= 3; oz++) {
        if (Math.abs(ox) + Math.abs(oz) > 4) continue;
        const x = vx + ox;
        const y = CY + oy;
        const z = vz + oz;
        if (!inBounds(x, y, z)) continue;

        // Pierced sighting window inside the vernier cursor carved via g.clear()
        if (Math.abs(ox) <= 1 && oy >= 0 && oy <= 1 && Math.abs(oz) <= 1) {
          g.clear(x, y, z);
          continue;
        }
        const isIndexTip = ox === -2 && oz === -2 && oy === 2;
        if (isIndexTip) {
          g.set(x, y, z, pal.starCore, 'emissive_rune');
        } else {
          const col = oy >= 2 ? pal.brassBright : (oy <= -1 ? pal.brassDark : pal.brassMid);
          g.set(x, y, z, col, 'forged_metal');
        }
      }
    }
  }

  // Knurled brass vernier thumb-knob protruding outward at (vx + 3, CY, vz + 3)
  for (let step = 2; step <= 4; step++) {
    const x = vx + step;
    const z = vz + step;
    for (let oy = -1; oy <= 1; oy++) {
      if (!inBounds(x, CY + oy, z)) continue;
      g.set(x, CY + oy, z, step === 4 ? pal.brassBright : pal.brassDark, 'forged_metal');
    }
  }

  // Oblique polar axis brass spindle piercing through the center (23.5 deg tilt)
  for (let s = -15; s <= 15; s++) {
    const x = CX + Math.round(s * 0.42);
    const y = CY + s;
    const z = CZ + Math.round(s * 0.22);
    if (!inBounds(x, y, z)) continue;
    g.set(x, y, z, (s & 1) === 0 ? pal.brassBright : pal.brassMid, 'forged_metal');
  }

  // Ornate brass zenith finial spire crowning the outer meridian frame (y = CY + 20..25)
  for (let y = CY + 20; y <= CY + 25; y++) {
    const r = y === CY + 20 ? 2 : (y <= CY + 22 ? 1 : 0);
    for (let dx = -r; dx <= r; dx++) {
      for (let dz = -r; dz <= r; dz++) {
        if (Math.abs(dx) + Math.abs(dz) > r) continue;
        const x = CX + dx;
        const z = CZ + dz;
        if (!inBounds(x, y, z)) continue;
        if (y === CY + 25) {
          g.set(x, y, z, pal.starCore, 'emissive_rune');
        } else {
          g.set(x, y, z, y >= CY + 23 ? pal.brassBright : pal.brassMid, 'forged_metal');
        }
      }
    }
  }
}

/**
 * 3. Builds the central royal-ultramarine lapis lazuli main star orb
 * (`glazed_ceramic`) suspended at (CX, CY, CZ), banded by an equatorial brass
 * ring, flecked with gold pyrite, and inlaid with luminous constellation stars
 * (`emissive_glow`).
 */
function buildLapisCelestialCore(g, pal) {
  const rCore = 5.3;
  const lim = Math.ceil(rCore);

  for (let dx = -lim; dx <= lim; dx++) {
    for (let dy = -lim; dy <= lim; dy++) {
      for (let dz = -lim; dz <= lim; dz++) {
        const d = Math.hypot(dx, dy, dz);
        if (d > rCore) continue;
        const x = CX + dx;
        const y = CY + dy;
        const z = CZ + dz;
        if (!inBounds(x, y, z)) continue;

        const isSurface = d >= rCore - 1.15;
        // Engraved brass equatorial clasp band around the lapis core
        if (dy === 0 && isSurface) {
          g.set(x, y, z, ((dx + dz) & 1) === 0 ? pal.brassBright : pal.brassMid, 'forged_metal');
          continue;
        }

        const hash = ((x * 29 + y * 17 + z * 37) >>> 0) % 23;
        // Pinpoint luminous constellation stars inlaid into the lapis lazuli sphere
        const isStarInlay =
          isSurface &&
          Math.abs(dy) >= 2 &&
          ((Math.abs(dx) === 3 && Math.abs(dz) === 2) || (Math.abs(dx) === 2 && Math.abs(dz) === 3));

        if (isStarInlay) {
          g.set(x, y, z, dy > 0 ? pal.starCore : pal.starGold, 'emissive_rune');
        } else if (isSurface && hash === 0) {
          // Natural golden pyrite fleck inside lapis lazuli
          g.set(x, y, z, pal.brassBright, 'forged_metal');
        } else {
          let col = pal.lapisRoyal;
          if (hash <= 5 || dy < -2) col = pal.lapisDeep;
          else if (hash >= 18 || dy > 3) col = pal.lapisAzure;
          g.set(x, y, z, col, 'glaze');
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
  g.materialKeys = ['brass'];
  g._matIndexByKey = new Map([['brass', 1]]);
  const _rawSet = g.set.bind(g);
  g.set = (x, y, z, color, mat) => _rawSet(x, y, z, typeof color === 'function' ? color(x, y, z) : color, mat);

  const pal = {
    // Carved dark ebony octagonal pedestal base (matte_voxel)
    ebonyDark: paint('timber', 0x181516),
    ebonyMid: paint('timber', 0x2a2324),
    ebonySheen: paint('timber', 0x423738),
    // Engraved orthogonal brass armillary frames, spindle & vernier (metallic_forged)
    brassDark: paint('metal', 0x6f501a),
    brassMid: paint('metal', 0xb88b30),
    brassBright: paint('metal', 0xebca6e),
    brassPatina: paint('metal', 0x73764b),
    // Royal-ultramarine lapis lazuli central celestial orb (glazed_ceramic)
    lapisDeep: paint('glaze', 0x12225e),
    lapisRoyal: paint('glaze', 0x1d3fa0),
    lapisAzure: paint('glaze', 0x3a6ce0),
    // Luminous star-gold & pale-white celestial graduations (emissive_glow)
    starGold: paint('glaze', 0xffd36a),
    starCore: paint('glaze', 0xe8f6ff),
  };

  // 1. Carved octagonal ebony pedestal base & turned brass yoke column
  buildEbonyPedestalBase(g, pal);

  // 2. Three nested orthogonal interlocking brass frames, spindle & vernier cursor
  buildOrthogonalBrassFrames(g, pal);

  // 3. Central lapis lazuli main star orb with constellation star inlays
  buildLapisCelestialCore(g, pal);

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
  min: Object.freeze({ x: -0.18, y: 0, z: -0.18 }),
  max: Object.freeze({ x: 0.18, y: 0.48, z: 0.18 }),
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
  name: '黄铜天球仪',
  nameEn: 'Brass Celestial Armillary',
  lore: '乌木底座上架设三层正交咬合的刻度黄铜经纬方折框，中心镶嵌青金石主星，拨动赤道游标即可推演四季星宿方位。',
  category: 'relic',
  domain: 'relics_artifacts',
  craftTier: MASTER,
  tags: Object.freeze(['relic', 'armillary', 'brass', 'astronomy', 'lapis', 'collectible']),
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
      'timber',
      'forged_metal',
      'glaze',
      'emissive_rune',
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
