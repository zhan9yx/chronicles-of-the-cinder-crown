/**
 * @file src/content/packs/relics_artifacts/music_arts_and_collectibles/p5r_col_bluewhite_floral_meiping.js
 * Session 5 Phase 5 - Wave P5F25 Seat 4 (Cobalt-Vine Porcelain Meiping Vase).
 *
 * Implements the V3.2 Mastercraft collectible relic prop
 * `c11_col_bluewhite_floral_meiping`
 * (`pack_c11_music_arts_and_collectibles`):
 * - Five-footed openworked dark-rosewood display stand grounded strictly flush
 *   at y = 0 across both LOD0 and LOD1 (`matte_organic`), with carved cabriole
 *   apron arches (`g.clear()`) and forged-brass rim & stretcher inlay
 *   (`metallic_forged`).
 * - High-fired fine white-porcelain meiping vase (`glazed_ceramic`) with
 *   classic small rolled mouth, tight short neck, broad full shoulder, and
 *   slender tapered belly; hollow mouth and throat cleanly carved via
 *   `g.clear()`.
 * - Hand-painted Sumali-cobalt blue-and-white motifs in layered deep/wash
 *   tones: upright lotus lappets at the foot, scrolling lotus-vine tendrils and
 *   four blooming lotus medallions across the belly, and scalloped Ruyi
 *   cloud-collar lappets encircling the shoulder.
 * - Gnarled dark-bark winter-plum bough rising obliquely from the vase mouth
 *   with forked twigs, crimson-rose blossoms, golden stamens, and tight buds
 *   (`matte_organic`).
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c11_col_bluewhite_floral_meiping';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c11_music_arts_and_collectibles';
export const VOXEL_SIZE = 0.006;

const VS = VOXEL_SIZE;
const GRID_W = 46;
const GRID_H = 74;
const GRID_D = 46;
const CX = 23;
const CZ = 23;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '青花大梅瓶',
  nameEn: 'Cobalt-Vine Porcelain Meiping Vase',
  category: 'relic',
  subCategory: 'collectible_porcelain_meiping_vase',
  voxelSizeMeters: VOXEL_SIZE,
  clue: Object.freeze({ role: 'sumali_cobalt_porcelain_meiping_heirloom' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['meiping', 'porcelain', 'blue_and_white', 'plum_blossom', 'collectible', 'relic']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.22, 0.43, 0.20]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.22, 0.43, 0.20]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'admire_cobalt_meiping_vase',
      kind: 'inspect',
      offset: Object.freeze([0, 0.22, 0.19]),
    }),
  ]),
});

export const kineticParts = Object.freeze([]);

function inBounds(x, y, z) {
  return x >= 1 && x < GRID_W - 1 && y >= 0 && y < GRID_H - 1 && z >= 1 && z < GRID_D - 1;
}

function setV(g, x, y, z, col, mat) {
  if (!inBounds(x, y, z)) return;
  const hex = typeof col === 'function' ? col(x, y, z) : col;
  if (hex) g.set(x, y, z, hex, mat);
}

/**
 * Computes the classic Ming/Yuan meiping outer radius at vertical voxel `y`
 * (`y = 7..49`): narrow foot -> slender belly -> broad full shoulder ->
 * tight short neck -> small rolled mouth lip.
 */
function meipingRadiusAt(y) {
  if (y <= 10) {
    // Foot ring subtly flaring from 6.9 to 7.4
    return 6.9 + (y - 7) * 0.16;
  }
  if (y <= 36) {
    // Slender lower belly swelling gracefully to full broad shoulder at y = 36
    const t = (y - 10) / 26;
    return 7.4 + 6.2 * Math.sin(t * Math.PI * 0.56);
  }
  if (y <= 43) {
    // Broad shoulder curving briskly inward to the tight neck
    const t = (y - 36) / 7;
    return 13.6 - 9.8 * Math.pow(t, 1.35);
  }
  if (y <= 47) {
    // Short slender neck
    return 3.8 + (y - 43) * 0.08;
  }
  // Small rolled mouth lip (y = 48..49)
  return y === 48 ? 4.5 : 4.2;
}

/**
 * 1. Builds the five-footed openworked rosewood display stand grounded strictly
 * flush at gy = 0..8, with arched openwork carvings (`g.clear()`) and forged
 * brass rim & stretcher inlay (`metallic_forged`).
 */
function buildOpenworkedRosewoodStand(g, pal) {
  const rStand = 10.6;

  // Lower stretcher ring (gy = 0..2), openworked cabriole legs (gy = 2..5), upper cradle seat (gy = 5..8)
  for (let y = 0; y <= 8; y++) {
    for (let dx = -12; dx <= 12; dx++) {
      for (let dz = -12; dz <= 12; dz++) {
        const d = Math.hypot(dx, dz);
        if (d > rStand) continue;
        const x = CX + dx;
        const z = CZ + dz;
        const ang = Math.atan2(dz, dx);

        // Five evenly spaced cabriole legs around the circumference
        const legWave = Math.cos(ang * 5.0);
        const isLegSector = legWave > 0.32;

        if (y <= 1) {
          // Grounded lower circular ring with five feet
          if (d >= 7.2 && d <= rStand - (y === 0 ? 0.2 : 0.4)) {
            const isBrassTrim = y === 1 && d >= rStand - 1.3;
            if (isBrassTrim) {
              setV(g, x, y, z, pal.brassMid, 'metallic_forged');
            } else {
              setV(g, x, y, z, y === 0 ? pal.rosewoodDark : pal.rosewoodMid, 'matte_organic');
            }
          }
        } else if (y <= 4) {
          // Openworked cabriole legs & carved cloud-scroll apron arches
          if (d >= 7.6 && d <= rStand - 0.3 && isLegSector) {
            const isBrassAccent = y === 3 && legWave > 0.82 && d >= rStand - 1.4;
            if (isBrassAccent) {
              setV(g, x, y, z, pal.brassBright, 'metallic_forged');
            } else {
              setV(g, x, y, z, legWave > 0.7 ? pal.rosewoodHighlight : pal.rosewoodMid, 'matte_organic');
            }
          } else {
            // Clear openworked arches between the five legs via g.clear()
            g.clear(x, y, z);
          }
        } else {
          // Upper molded circular seat ring cradling the meiping foot (gy = 5..8)
          const outerR = y === 7 ? rStand + 0.3 : rStand - 0.2;
          if (d > outerR) continue;
          // Recessed inner well at y = 7..8 for the porcelain foot
          if (y >= 7 && d < 7.1) {
            g.clear(x, y, z);
            continue;
          }
          const isTopBrassRim = (y === 7 || y === 8) && d >= outerR - 1.25;
          if (isTopBrassRim) {
            setV(g, x, y, z, y === 8 ? pal.brassBright : pal.brassMid, 'metallic_forged');
          } else {
            const col = y === 5 ? pal.rosewoodDark : (y === 8 ? pal.rosewoodHighlight : pal.rosewoodMid);
            setV(g, x, y, z, col, 'matte_organic');
          }
        }
      }
    }
  }
}

/**
 * 2. Sculpts the high-fired fine white-porcelain meiping vase (`gy = 7..49`,
 * `glazed_ceramic`) painted in layered Sumali-cobalt blue-and-white motifs,
 * with a cleanly carved hollow mouth & throat cavity (`g.clear()`).
 */
function buildCobaltMeipingVase(g, pal) {
  for (let y = 7; y <= 49; y++) {
    const rOut = meipingRadiusAt(y);
    const rScan = Math.ceil(rOut) + 1;

    for (let dx = -rScan; dx <= rScan; dx++) {
      for (let dz = -rScan; dz <= rScan; dz++) {
        const d = Math.hypot(dx, dz);
        if (d > rOut) continue;

        const x = CX + dx;
        const z = CZ + dz;

        // Cleanly carve hollow interior mouth and upper throat (gy = 41..49) via g.clear()
        if (y >= 41 && d <= 2.3) {
          g.clear(x, y, z);
          continue;
        }

        // Solid interior core below y = 41 prevents any LOD1 shell gaps
        if (d < rOut - 1.6 && y < 41) {
          setV(g, x, y, z, pal.porcelainShadow, 'glazed_ceramic');
          continue;
        }

        const ang = Math.atan2(dz, dx);

        // Determine Sumali-cobalt hand-painted decoration by vertical register
        let col = pal.porcelainWhite;
        const subtleJade = ((x * 7 + y * 5 + z * 11) >>> 0) % 13 === 0;
        if (subtleJade) col = pal.porcelainJade;

        // A. Foot double border & upright lotus-petal lappets (gy = 8..14)
        if (y === 8 || y === 14) {
          col = pal.cobaltDeep;
        } else if (y >= 9 && y <= 13) {
          const petalWave = Math.cos(ang * 8.0);
          const petalArch = (y - 9) / 4.0;
          if (Math.abs(petalWave - (petalArch * 1.4 - 0.5)) < 0.24) {
            col = pal.cobaltRich;
          } else if (petalWave > 0.55 && y <= 11) {
            col = pal.cobaltWash;
          }
        }
        // B. Main belly register: scrolling cobalt lotus vines & 4 blooming lotus medallions (gy = 16..35)
        else if (y >= 16 && y <= 35) {
          // Four blooming stylized lotus flowers at ang = 0, pi/2, pi, -pi/2 around y = 26
          const sectorAng = ((ang + Math.PI * 2.25) % (Math.PI * 0.5)) - Math.PI * 0.25;
          const distFlower = Math.hypot(sectorAng * 10.5, (y - 26) * 0.95);
          const petalMod = Math.cos(Math.atan2(y - 26, sectorAng * 10.5) * 6.0);

          // Sinuous scrolling vine stems weaving between the four lotuses
          const vineY1 = 25.5 + 5.8 * Math.sin(ang * 2.0 + 0.35);
          const vineY2 = 25.5 - 4.8 * Math.cos(ang * 4.0 - 0.2);
          const onVine1 = Math.abs(y - vineY1) < 0.85;
          const onVine2 = Math.abs(y - vineY2) < 0.72 && distFlower > 3.6;
          // Delicate curling cobalt leaf scrolls branching from the main vine
          const leafCurl =
            Math.abs(y - (vineY1 + 2.4 * Math.sin(ang * 8.0))) < 0.65 &&
            Math.sin(ang * 8.0) > 0.35;

          if (distFlower <= 1.35) {
            col = pal.cobaltDeep; // Deep iron-spotted lotus heart
          } else if (distFlower <= 3.7 + petalMod * 0.85) {
            col = distFlower >= 3.1 + petalMod * 0.65 ? pal.cobaltDeep : (petalMod > 0 ? pal.cobaltRich : pal.cobaltWash);
          } else if (onVine1) {
            col = pal.cobaltDeep;
          } else if (onVine2 || leafCurl) {
            col = pal.cobaltRich;
          }
        }
        // C. Shoulder register: double ring + scalloped Ruyi cloud-collar lappets (gy = 36..43)
        else if (y === 36 || y === 43) {
          col = pal.cobaltDeep;
        } else if (y >= 37 && y <= 42) {
          const ruyiWave = Math.cos(ang * 6.0);
          const lappetDepth = 37.2 + (1.0 - Math.abs(ruyiWave)) * 3.8;
          if (Math.abs(y - lappetDepth) < 0.85) {
            col = pal.cobaltDeep;
          } else if (y > lappetDepth && y <= 41) {
            col = Math.abs(ruyiWave) < 0.35 ? pal.cobaltWash : pal.cobaltRich;
          }
        }
        // D. Neck & mouth lip fine cobalt ring (gy = 44..49)
        else if (y === 45 || y === 49) {
          col = y === 49 ? pal.cobaltRich : pal.cobaltWash;
        }

        // Glazed interior mouth rim shadow
        if (y >= 41 && d <= 3.1 && d > 2.3) {
          col = pal.porcelainShadow;
        }

        setV(g, x, y, z, col, 'glazed_ceramic');
      }
    }
  }
}

/**
 * Helper: paints a small 3D solid micro-voxel winter-plum blossom (5-petal
 * crimson-rose cluster with golden stamen heart) at `(bx, by, bz)`.
 */
function addPlumBlossom(g, bx, by, bz, pal, radius = 2.1, isBud = false) {
  const rCeil = Math.ceil(radius) + 1;
  for (let dx = -rCeil; dx <= rCeil; dx++) {
    for (let dy = -rCeil; dy <= rCeil; dy++) {
      for (let dz = -rCeil; dz <= rCeil; dz++) {
        const d = Math.hypot(dx, dy, dz);
        if (isBud) {
          if (d <= 1.25) {
            setV(g, bx + dx, by + dy, bz + dz, dy > 0 ? pal.plumCrimson : pal.plumDarkBud, 'matte_organic');
          }
          continue;
        }
        // Flattened 5-petal blossom silhouette
        const ang = Math.atan2(dy, dx);
        const petalR = radius * (0.78 + 0.28 * Math.cos(ang * 5.0));
        const dPlane = Math.hypot(dx, dy);
        if (dPlane > petalR || Math.abs(dz) > 1.25) continue;
        if (d > radius + 0.35) continue;

        let col = pal.plumCrimson;
        if (d <= 0.85) {
          col = pal.plumStamenGold;
        } else if (dPlane >= petalR - 0.7) {
          col = dy > 0 ? pal.plumPetalLight : pal.plumRose;
        } else if (((dx * 5 + dy * 7 + dz * 3) >>> 0) % 4 === 0) {
          col = pal.plumRose;
        }
        setV(g, bx + dx, by + dy, bz + dz, col, 'matte_organic');
      }
    }
  }
}

/**
 * Helper: sculpts a gnarled solid micro-voxel plum branch segment between
 * 3D control points with organic bark texture.
 */
function buildBranchPolyline(g, pts, rStart, rEnd, pal) {
  const segCount = pts.length - 1;
  for (let s = 0; s < segCount; s++) {
    const [x0, y0, z0] = pts[s];
    const [x1, y1, z1] = pts[s + 1];
    const steps = Math.max(12, Math.ceil(Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 2.5));
    for (let i = 0; i <= steps; i++) {
      const f = i / steps;
      const tGlobal = (s + f) / segCount;
      const px = x0 + (x1 - x0) * f;
      const py = y0 + (y1 - y0) * f;
      const pz = z0 + (z1 - z0) * f;
      const rad = rStart + (rEnd - rStart) * tGlobal;
      const rCeil = Math.ceil(rad);

      for (let dx = -rCeil; dx <= rCeil; dx++) {
        for (let dy = -rCeil; dy <= rCeil; dy++) {
          for (let dz = -rCeil; dz <= rCeil; dz++) {
            if (Math.hypot(dx, dy, dz) > rad) continue;
            const vx = Math.round(px + dx);
            const vy = Math.round(py + dy);
            const vz = Math.round(pz + dz);
            const hash = ((vx * 11 + vy * 17 + vz * 7) >>> 0) % 11;
            let col = pal.plumBarkMid;
            if (hash <= 2) col = pal.plumBarkDark;
            else if (hash === 3 && tGlobal < 0.55) col = pal.plumBarkMoss;
            setV(g, vx, vy, vz, col, 'matte_organic');
          }
        }
      }
    }
  }
}

/**
 * 3. Sculpts a gnarled, calligraphic winter-plum bough rising obliquely from
 * the cleared mouth of the meiping vase (`gy = 42..70`), adorned with crimson
 * blossoms and buds (`matte_organic`).
 */
function buildWinterPlumBranch(g, pal) {
  // Main sweeping gnarled bough emerging from inside the vase neck and arching gracefully right-upward
  const mainBough = [
    [CX - 0.5, 42, CZ],
    [CX + 0.5, 49, CZ + 0.5],
    [CX + 4.0, 54, CZ + 1.5],
    [CX + 9.0, 57, CZ - 0.5],
    [CX + 12.5, 63, CZ - 2.0],
    [CX + 16.0, 68, CZ - 1.0],
  ];
  buildBranchPolyline(g, mainBough, 1.45, 0.72, pal);

  // Secondary upper-left balancing twig branching out at gy = 53
  const leftTwig = [
    [CX + 3.0, 53, CZ + 1.0],
    [CX - 3.5, 57, CZ - 1.5],
    [CX - 8.5, 62, CZ - 2.5],
    [CX - 11.5, 67, CZ - 1.0],
  ];
  buildBranchPolyline(g, leftTwig, 1.05, 0.65, pal);

  // Tertiary delicate forward-right shoot branching from gy = 57
  const frontShoot = [
    [CX + 8.5, 57, CZ - 0.5],
    [CX + 11.0, 55, CZ + 4.5],
    [CX + 14.0, 58, CZ + 7.5],
  ];
  buildBranchPolyline(g, frontShoot, 0.9, 0.62, pal);

  // Winter-plum crimson blossoms & tight buds distributed organically along the twigs
  addPlumBlossom(g, CX + 6, 56, CZ + 2, pal, 2.2, false);
  addPlumBlossom(g, CX + 11, 61, CZ - 1, pal, 2.3, false);
  addPlumBlossom(g, CX + 15, 67, CZ - 1, pal, 2.0, false);
  addPlumBlossom(g, CX - 4, 58, CZ - 2, pal, 2.2, false);
  addPlumBlossom(g, CX - 10, 65, CZ - 2, pal, 2.1, false);
  addPlumBlossom(g, CX + 13, 57, CZ + 6, pal, 2.1, false);
  // Tight unopened crimson plum buds
  addPlumBlossom(g, CX + 17, 69, CZ - 1, pal, 1.2, true);
  addPlumBlossom(g, CX - 12, 68, CZ - 1, pal, 1.2, true);
  addPlumBlossom(g, CX + 10, 54, CZ + 4, pal, 1.2, true);
}

export function build(id = ASSET_ID, ctx = {}) {
  if (id && typeof id === 'object') {
    ctx = id;
    id = ASSET_ID;
  }
  const lodLevel = (ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1 ? 1 : 0;
  const isLod1 = lodLevel >= 1;

  const g = grid(GRID_W, GRID_H, GRID_D, VS, { lodStep: isLod1 ? 2 : 1 });

  const pal = {
    // Openworked dark-rosewood display stand (`matte_organic`)
    rosewoodDark: paint('timber', 0x2a1210),
    rosewoodMid: paint('timber', 0x4b1f1a),
    rosewoodHighlight: paint('timber', 0x6b2f26),
    // Forged-brass stand rim & stretcher inlay (`metallic_forged`)
    brassMid: paint('metal', 0xb68b38),
    brassBright: paint('metal', 0xdfba62),
    // High-fired fine white porcelain & layered Sumali-cobalt motifs (`glazed_ceramic`)
    porcelainWhite: paint('glaze', 0xf2f4f0),
    porcelainJade: paint('glaze', 0xe2eae6),
    porcelainShadow: paint('glaze', 0xc8d2d0),
    cobaltWash: paint('glaze', 0x5c84bc),
    cobaltRich: paint('glaze', 0x274d94),
    cobaltDeep: paint('glaze', 0x162d64),
    // Gnarled winter-plum branch & crimson blossoms (`matte_organic`)
    plumBarkDark: paint('timber', 0x261d19),
    plumBarkMid: paint('timber', 0x3f3028),
    plumBarkMoss: paint('timber', 0x575842),
    plumDarkBud: paint('silk', 0x7c1424),
    plumCrimson: paint('silk', 0xb81f36),
    plumRose: paint('silk', 0xdc4a60),
    plumPetalLight: paint('silk', 0xf2909e),
    plumStamenGold: paint('silk', 0xf2c952),
  };

  // 1. Five-footed openworked rosewood stand with brass rim inlay
  buildOpenworkedRosewoodStand(g, pal);

  // 2. High-fired white-porcelain meiping vase with Sumali-cobalt lotus & Ruyi cloud motifs
  buildCobaltMeipingVase(g, pal);

  // 3. Gnarled winter-plum bough with crimson blossoms emerging from the cleared vase mouth
  buildWinterPlumBranch(g, pal);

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
  min: Object.freeze({ x: -0.105, y: 0, z: -0.095 }),
  max: Object.freeze({ x: 0.105, y: 0.425, z: 0.095 }),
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
  name: '青花大梅瓶',
  nameEn: 'Cobalt-Vine Porcelain Meiping Vase',
  lore: '小口丰肩修腹的高温细白瓷梅瓶，通体以浓淡苏青料手绘缠枝莲纹与如意云肩，釉面莹润如玉，插一枝寒梅最显雅致。',
  category: 'relic',
  domain: 'relics_artifacts',
  craftTier: MASTER,
  tags: Object.freeze(['relic', 'meiping', 'porcelain', 'blue_and_white', 'plum_blossom', 'collectible']),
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
    sharedMaterialKeys: Object.freeze(['matte_organic', 'metallic_forged', 'glazed_ceramic']),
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
