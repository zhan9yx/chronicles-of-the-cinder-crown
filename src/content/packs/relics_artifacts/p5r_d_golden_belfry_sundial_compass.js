/**
 * @file src/content/packs/relics_artifacts/p5r_d_golden_belfry_sundial_compass.js
 * Session 5 Phase 5 - Wave P5F30 Seat 4 (Sunken Golden Belfry Sundial Compass).
 *
 * Implements the V3.2 Mastercraft relic prop
 * `c2_relic_d_golden_belfry_sundial_compass`
 * (`pack_c2_relics_artifacts_curios`):
 * - Carved stepped octagonal limestone plinth grounded strictly flush at y = 0
 *   across both LOD0 and LOD1 (`matte_voxel`), cradling a tufted deep-crimson
 *   velvet cushion (`matte_voxel`) edged in gilt braid (`metallic_forged`).
 * - Octagonal stepped gilt-brass sundial compass bowl (`metallic_forged`) with
 *   a deeply hollowed dial basin carved via `g.clear()`, engraved hour-groove
 *   chapter ring, and four luminous cardinal leyline rune notches
 *   (`emissive_glow`).
 * - Tall pierced gilt-brass folding belfry gnomon arch (sighting aperture
 *   carved cleanly via `g.clear()`) braced by a graduated latitude quadrant arc.
 * - Faceted central crystal compass jewel (`translucent_crystal`) pivoting a
 *   luminous leyline-attuned golden needle (`emissive_glow`) that points toward
 *   the nearest subterranean leyline haven.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c2_relic_d_golden_belfry_sundial_compass';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c2_relics_artifacts_curios';
export const VOXEL_SIZE = 0.005;

const VS = VOXEL_SIZE;
const GRID_W = 54;
const GRID_H = 44;
const GRID_D = 54;
const CX = 27;
const CZ = 27;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '黄金乡古钟楼日晷罗盘',
  nameEn: 'Sunken Golden Belfry Sundial Compass',
  category: 'relic',
  subCategory: 'leyline_sundial_compass_relic',
  voxelSizeMeters: VOXEL_SIZE,
  clue: Object.freeze({ role: 'sunken_golden_belfry_leyline_wayfinder' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['sundial', 'compass', 'golden_belfry', 'leyline', 'brass', 'relic']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.23, 0.20, 0.23]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.23, 0.20, 0.23]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'attune_leyline_sundial_compass',
      kind: 'inspect',
      offset: Object.freeze([0, 0.12, 0.18]),
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'leyline_compass_needle',
    mode: 'oscillate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([0, 0.085, 0]),
    amplitudeRad: 0.14,
    speedRadPerSec: 1.15,
    description: 'Leyline-attuned golden compass needle gently quivering toward the nearest underground haven',
  }),
]);

function inBounds(x, y, z) {
  return x >= 1 && x < GRID_W - 1 && y >= 0 && y < GRID_H - 1 && z >= 1 && z < GRID_D - 1;
}

function setV(g, x, y, z, col, mat) {
  if (!inBounds(x, y, z)) return;
  const hex = typeof col === 'function' ? col(x & ~1, y & ~1, z & ~1) : col;
  if (hex) g.set(x, y, z, hex, mat);
}

/**
 * 1. Builds the carved stepped octagonal stone plinth grounded strictly flush
 * at gy = 0..8 (`matte_voxel`) and deep-crimson velvet relic cushion
 * (`gy = 8..10`, `matte_voxel` + gilt piping).
 */
function buildCarvedStonePlinthAndVelvet(g, pal) {
  // Stepped octagonal carved temple limestone plinth (gy = 0..8)
  for (let y = 0; y <= 8; y++) {
    let rad = 22.0;
    if (y === 2) rad = 20.6;
    else if (y === 3 || y === 4) rad = 19.6;
    else if (y === 5) rad = 20.2;
    else if (y >= 6) rad = 21.0;

    const rCeil = Math.ceil(rad) + 1;
    for (let dx = -rCeil; dx <= rCeil; dx++) {
      for (let dz = -rCeil; dz <= rCeil; dz++) {
        const oct = Math.max(Math.abs(dx), Math.abs(dz), (Math.abs(dx) + Math.abs(dz)) * 0.715);
        if (oct > rad) continue;
        const x = CX + dx;
        const z = CZ + dz;

        // Recessed top well for the crimson velvet cushion carved via g.clear()
        if (y >= 7 && oct <= 18.2) {
          g.clear(x, y, z);
          continue;
        }

        const ang = Math.atan2(dz, dx);
        const onOuterWall = oct >= rad - 1.15;
        // Carved miniature belfry-arch relief flutes around the plinth waist (gy = 3..5)
        const isCarvedArch = y >= 3 && y <= 5 && onOuterWall && Math.cos(ang * 16.0) > 0.35;

        let col = pal.stoneMid;
        if (y === 0) col = pal.stoneShadow;
        else if (y === 8 || isCarvedArch) col = pal.stoneLight;
        else if (y === 2 || y === 6) col = pal.stoneWarm;
        else if (((x * 7 + y * 5 + z * 11) >>> 0) % 13 === 0) col = pal.stoneShadow;
        setV(g, x, y, z, col, 'stone_ashlar');
      }
    }
  }

  // Deep-crimson velvet cushion nested inside the carved stone plinth (gy = 7..10)
  for (let y = 7; y <= 10; y++) {
    const rVelvet = y === 10 ? 17.6 : 18.4;
    for (let dx = -19; dx <= 19; dx++) {
      for (let dz = -19; dz <= 19; dz++) {
        const oct = Math.max(Math.abs(dx), Math.abs(dz), (Math.abs(dx) + Math.abs(dz)) * 0.715);
        if (oct > rVelvet) continue;
        const x = CX + dx;
        const z = CZ + dz;

        // Gilt-brass braided piping border along the upper edge of the crimson velvet cushion
        if (y === 10 && oct >= rVelvet - 1.1 && ((dx + dz) % 2 === 0)) {
          setV(g, x, y, z, pal.brassMid, 'metallic_forged');
          continue;
        }

        const hash = ((x * 13 + y * 7 + z * 17) >>> 0) % 11;
        let col = pal.velvetMid;
        if (y === 10 && hash <= 3) col = pal.velvetBright;
        else if (hash <= 2 || oct >= rVelvet - 1.6) col = pal.velvetShadow;
        setV(g, x, y, z, col, 'cloth_velvet');
      }
    }
  }
}

/**
 * 2. Builds the octagonal stepped gilt-brass sundial compass bowl
 * (`gy = 10..20`, `metallic_forged`), hollowing the central dial basin via
 * `g.clear()`, engraving the 12 hour-groove notches, and setting four glowing
 * cardinal leyline rune notches (`emissive_glow`) into the rim.
 */
function buildOctagonalBrassSundialBowl(g, pal) {
  for (let y = 10; y <= 20; y++) {
    let rad = 16.5;
    if (y === 10) rad = 15.0;
    else if (y <= 12) rad = 16.2;
    else if (y <= 16) rad = 17.2;
    else if (y <= 18) rad = 17.8;
    else rad = 16.8; // Beveled top chapter-ring rim

    const rCeil = Math.ceil(rad) + 1;
    for (let dx = -rCeil; dx <= rCeil; dx++) {
      for (let dz = -rCeil; dz <= rCeil; dz++) {
        const oct = Math.max(Math.abs(dx), Math.abs(dz), (Math.abs(dx) + Math.abs(dz)) * 0.715);
        if (oct > rad) continue;

        const x = CX + dx;
        const z = CZ + dz;
        const d = Math.hypot(dx, dz);
        const ang = Math.atan2(dz, dx);

        // Deeply hollowed circular compass dial basin (gy = 15..20) via g.clear()
        if (y >= 15 && d <= 11.6) {
          g.clear(x, y, z);
          continue;
        }

        // Engraved 8-point compass rose star across the recessed dial basin floor (gy = 14)
        if (y === 14 && d <= 11.6) {
          const roseWave = Math.cos(ang * 8.0);
          const isRoseRay = d <= 10.8 && roseWave > 0.45 && d >= 2.5;
          const isInnerRing = Math.abs(d - 6.5) < 0.65 || Math.abs(d - 10.6) < 0.65;
          let col = pal.bronzeDark;
          if (isRoseRay) col = roseWave > 0.78 ? pal.goldBright : pal.brassMid;
          else if (isInnerRing) col = pal.brassMid;
          setV(g, x, y, z, col, 'metallic_forged');
          continue;
        }

        // Top sloped chapter-ring hour-inscription rim (gy = 19..20)
        if (y >= 19 && d > 11.6) {
          const isCardinal =
            (Math.abs(dx) <= 1 && Math.abs(dz) >= 12.2 && Math.abs(dz) <= 15.8) ||
            (Math.abs(dz) <= 1 && Math.abs(dx) >= 12.2 && Math.abs(dx) <= 15.8);
          const isHourGroove = Math.abs(Math.sin(ang * 12.0)) > 0.92 && d >= 12.4 && d <= 15.4;

          if (isCardinal) {
            setV(g, x, y, z, y === 20 ? pal.leylineBrightGold : pal.leylineAmber, 'emissive_glow');
          } else if (isHourGroove) {
            setV(g, x, y, z, pal.bronzeDark, 'metallic_forged');
          } else {
            const col = y === 20 && oct >= rad - 1.2 ? pal.goldBright : pal.brassMid;
            setV(g, x, y, z, col, 'metallic_forged');
          }
          continue;
        }

        // Stepped octagonal outer brass walls with corner rivets & meridian groove
        const isCornerBoss = Math.abs(Math.abs(dx) - Math.abs(dz)) <= 1 && oct >= rad - 1.3;
        const isMidBand = y === 13 || y === 17;
        let col = pal.brassMid;
        if (isCornerBoss || isMidBand) col = pal.goldBright;
        else if (y === 10 || y === 15) col = pal.bronzeDark;
        setV(g, x, y, z, col, 'metallic_forged');
      }
    }
  }

  // Twin side meridian leveling knobs projecting East/West at gy = 14..16
  for (const side of [-1, 1]) {
    for (let d = 17; d <= 20; d++) {
      const x = CX + side * d;
      for (let oz = -1; oz <= 1; oz++) {
        for (let oy = -1; oy <= 1; oy++) {
          if (d < 19 && (Math.abs(oz) + Math.abs(oy) > 1)) continue;
          const col = d === 20 ? pal.goldBright : pal.brassMid;
          setV(g, x, 15 + oy, CZ + oz, col, 'metallic_forged');
        }
      }
    }
  }
}

/**
 * 3. Builds the central faceted compass jewel (`translucent_crystal`) and the
 * leyline-attuned glowing golden compass needle (`emissive_glow` + `metallic_forged`)
 * pivoting cleanly inside the recessed dial basin (`gy = 15..20`).
 */
function buildCrystalJewelAndLeylineNeedle(g, pal) {
  // Central chased-gold bezel & faceted crystal compass jewel (gy = 15..19)
  for (let y = 15; y <= 19; y++) {
    const r = y === 15 ? 3.2 : (y <= 17 ? 2.6 : (y === 18 ? 2.0 : 1.1));
    const rCeil = Math.ceil(r);
    for (let dx = -rCeil; dx <= rCeil; dx++) {
      for (let dz = -rCeil; dz <= rCeil; dz++) {
        const d = Math.hypot(dx, dz);
        if (d > r) continue;
        if (y === 15 && d > 2.2) {
          setV(g, CX + dx, y, CZ + dz, pal.goldBright, 'metallic_forged');
        } else if (y === 16 && d <= 1.0) {
          setV(g, CX + dx, y, CZ + dz, pal.leylineBrightGold, 'emissive_glow');
        } else {
          const col = y >= 18 ? pal.crystalBright : (dx + dz > 0 ? pal.crystalMid : pal.crystalDeep);
          setV(g, CX + dx, y, CZ + dz, col, 'translucent_crystal');
        }
      }
    }
  }

  // Leyline-attuned golden compass needle angled slightly (~28 deg toward hidden haven, gy = 16..17)
  const needleAng = 0.48;
  const ca = Math.cos(needleAng);
  const sa = Math.sin(needleAng);
  for (let s = -9; s <= 10; s++) {
    if (Math.abs(s) <= 2) continue; // Clears central crystal pivot
    const halfW = s > 0 ? Math.max(0.5, 1.8 * (1 - s / 11.5)) : Math.max(0.5, 1.4 * (1 + s / 10.5));
    for (let w = -2; w <= 2; w++) {
      if (Math.abs(w) > halfW) continue;
      const vx = Math.round(CX + s * ca - w * sa);
      const vz = Math.round(CZ + s * sa + w * ca);
      if (s > 0) {
        // Luminous golden pointer tip attuned to the nearest subterranean leyline haven
        const col = s >= 7 ? pal.leylineBrightGold : pal.leylineAmber;
        setV(g, vx, 16, vz, col, 'emissive_glow');
        if (Math.abs(w) < 0.9 && s <= 8) {
          setV(g, vx, 17, vz, pal.leylineBrightGold, 'emissive_glow');
        }
      } else {
        // Dark forged-bronze counterpoise tail
        setV(g, vx, 16, vz, s <= -7 ? pal.brassMid : pal.bronzeDark, 'metallic_forged');
      }
    }
  }
}

/**
 * 4. Builds the tall folding pierced gilt-brass belfry gnomon arch rising
 * along the North-South meridian (`gy = 19..39`, `metallic_forged`) with a
 * clean triangular sighting aperture carved via `g.clear()` and a curved
 * latitude-degree quadrant brace.
 */
function buildFoldingBelfryGnomon(g, pal) {
  // Triangular pierced sundial gnomon fin in the YZ plane (x = CX - 1..CX + 1, z = CZ - 11..CZ + 10)
  for (let y = 19; y <= 38; y++) {
    const ny = (y - 19) / 19; // 0 at dial rim -> 1 at gnomon apex
    const zBack = Math.round(-11 + ny * 3.0);
    const zFront = Math.round(10 - ny * 18.0);

    for (let dz = zBack; dz <= zFront; dz++) {
      const z = CZ + dz;
      const isHypotenuse = dz >= zFront - 1;
      const isRearSpine = dz <= zBack + 1;
      const isBaseBar = y <= 20;

      // Carve clean triangular openwork sighting window inside the gnomon fin via g.clear()
      const inSightingWindow = y >= 22 && y <= 31 && dz > zBack + 2 && dz < zFront - 2;
      if (inSightingWindow) {
        for (let ox = -1; ox <= 1; ox++) {
          g.clear(CX + ox, y, z);
        }
        continue;
      }

      // Thicker 3-voxel spine along the sloped shadow-casting edge, 1-voxel inner filigree web
      const xHalf = isHypotenuse || isRearSpine || isBaseBar ? 1 : 0;
      for (let ox = -xHalf; ox <= xHalf; ox++) {
        let col = pal.brassMid;
        if (isHypotenuse || y >= 36) col = pal.goldBright;
        else if (ox === 0 && isRearSpine) col = pal.bronzeDark;
        setV(g, CX + ox, y, z, col, 'metallic_forged');
      }
    }
  }

  // Miniature sunken-belfry spire finial crowning the gnomon apex (gy = 37..40)
  const apexZ = CZ - 8;
  for (let y = 37; y <= 40; y++) {
    const r = y <= 38 ? 1 : 0;
    for (let dx = -r; dx <= r; dx++) {
      for (let dz = -r; dz <= r; dz++) {
        if (Math.abs(dx) + Math.abs(dz) > r) continue;
        setV(g, CX + dx, y, apexZ + dz, y >= 39 ? pal.leylineBrightGold : pal.goldBright, y >= 39 ? 'emissive_glow' : 'metallic_forged');
      }
    }
  }

  // Curved brass latitude-degree quadrant arc bracing the gnomon from the East/West rim (gy = 20..28)
  for (let step = 0; step <= 24; step++) {
    const a = (step / 24) * Math.PI; // 0 (West) -> pi/2 (Top) -> pi (East)
    const x = Math.round(CX + Math.cos(a) * 13.0);
    const y = Math.round(20 + Math.sin(a) * 9.5);
    const z = CZ - 5;
    const isTick = step % 4 === 0;
    setV(g, x, y, z, isTick ? pal.goldBright : pal.brassMid, 'metallic_forged');
    setV(g, x, y, z + 1, isTick ? pal.goldBright : pal.bronzeDark, 'metallic_forged');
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

  const pal = {
    // Carved stepped limestone plinth (`matte_voxel`)
    stoneShadow: paint('ashlar', 0x6c6558),
    stoneMid: paint('ashlar', 0x9b9280),
    stoneWarm: paint('ashlar', 0xb6aa92),
    stoneLight: paint('ashlar', 0xd6ccb6),
    // Deep-crimson velvet cushion (`matte_voxel`)
    velvetShadow: paint('silk', 0x420a12),
    velvetMid: paint('silk', 0x7c1522),
    velvetBright: paint('silk', 0xa62030),
    // Octagonal gilt-brass sundial bowl, chapter ring & folding gnomon (`metallic_forged`)
    bronzeDark: paint('metal', 0x5c431c),
    brassMid: paint('metal', 0xb88934),
    goldBright: paint('metal', 0xf0ca62),
    // Central faceted compass jewel (`translucent_crystal`)
    crystalDeep: paint('glaze', 0x2a6c9e),
    crystalMid: paint('glaze', 0x5cb4e6),
    crystalBright: paint('glaze', 0xbef0ff),
    // Leyline-attuned golden needle & cardinal rune notches (`emissive_glow`)
    leylineAmber: paint('glaze', 0xffaa24),
    leylineBrightGold: paint('glaze', 0xfff08a),
  };

  // 1. Carved stepped octagonal stone plinth & deep-crimson velvet cushion
  buildCarvedStonePlinthAndVelvet(g, pal);

  // 2. Octagonal stepped gilt-brass sundial compass bowl & hour-inscription rim
  buildOctagonalBrassSundialBowl(g, pal);

  // 3. Central faceted crystal jewel & leyline-attuned golden compass needle
  buildCrystalJewelAndLeylineNeedle(g, pal);

  // 4. Folding pierced gilt-brass belfry gnomon arch & latitude quadrant brace
  buildFoldingBelfryGnomon(g, pal);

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
  min: Object.freeze({ x: -0.115, y: 0, z: -0.115 }),
  max: Object.freeze({ x: 0.115, y: 0.205, z: 0.115 }),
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
  name: '黄金乡古钟楼日晷罗盘',
  nameEn: 'Sunken Golden Belfry Sundial Compass',
  lore: '安放在雕花阶梯石座与深红天鹅绒垫上的沉没黄金乡八角阶梯黄铜日晷罗盘，盘缘镌刻司辰铭文凹槽，即使身处地下岩层，晷针亦恒定指向最近的地脉避风港。',
  category: 'relic',
  domain: 'relics_artifacts',
  craftTier: MASTER,
  tags: Object.freeze(['relic', 'sundial', 'compass', 'golden_belfry', 'leyline', 'brass']),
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
    maxVertices: 60000,
    declaredVertices: 32000,
    maxDrawCalls: 4,
    declaredDrawCalls: 4,
    sharedMaterialKeys: Object.freeze(['metallic_forged', 'emissive_glow', 'translucent_crystal', 'cloth_velvet', 'stone_ashlar']),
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
