/**
 * @file src/content/packs/relics_artifacts/p5r_ancient_survey_brass_plumb_reliquary.js
 * Session 5 Phase 5 - Wave P5F32 Seat 4 (Ancient Kingdom Brass Plumb-Bob Reliquary).
 *
 * Implements the V3.2 Mastercraft relic prop
 * `c5_rel_ancient_survey_brass_plumb_reliquary`
 * (`pack_c2_relics_artifacts_curios`):
 * - Stepped grey-stone and walnut architectural niche reliquary grounded
 *   strictly flush at y = 0 across both LOD0 and LOD1 (`matte_voxel`), with
 *   its central chamber cleanly hollowed via `g.clear()` and twin paneled
 *   walnut doors swung open on forged-brass strap hinges (`metallic_forged`).
 * - Recessed grey-stone back tablet engraved with Ancient Kingdom
 *   architectural-canon datum grooves (`emissive_glow`) and twin forged-brass
 *   rear barrel hinges (`metallic_forged`).
 * - Velvet-lined plinth floor centered on an inlaid forged-gold calibration
 *   datum disk (`metallic_forged` + `emissive_glow` crosshair).
 * - Forged-brass top suspension beam hanging a precision octagonal stepped
 *   tapered brass plumb bob (`metallic_forged` + `emissive_glow` equator ring)
 *   whose pointed tip hovers directly over the central datum gold disk.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c5_rel_ancient_survey_brass_plumb_reliquary';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c2_relics_artifacts_curios';
export const VOXEL_SIZE = 0.005;

const VS = VOXEL_SIZE;
const GRID_W = 54;
const GRID_H = 66;
const GRID_D = 42;
const CX = 27;
const CZ = 21;
const PLUMB_Z = CZ + 1;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '古王国定界黄铜铅锤圣匣',
  nameEn: 'Ancient Kingdom Brass Plumb-Bob Reliquary',
  category: 'relic',
  subCategory: 'ancient_architectural_survey_reliquary',
  voxelSizeMeters: VOXEL_SIZE,
  clue: Object.freeze({ role: 'ancient_kingdom_boundary_survey_plumb_relic' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['plumb_bob', 'reliquary', 'survey_tool', 'brass', 'walnut', 'relic']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.24, 0.31, 0.16]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.24, 0.31, 0.16]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'inspect_survey_plumb_datum',
      kind: 'inspect',
      offset: Object.freeze([0, 0.16, 0.18]),
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'octagonal_brass_plumb_bob',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([0, 0.255, 0.005]),
    amplitudeRad: 0.055,
    speedRadPerSec: 1.35,
    description: 'Suspended octagonal tapered brass boundary plumb bob settling gently over the gold datum disk',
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
 * 1. Builds the stepped grey-stone & walnut plinth grounded strictly flush at
 * gy = 0..9 (`matte_voxel`), hollowed on top via `g.clear()` for the velvet
 * datum pad and central inlaid forged-gold calibration disk (`gy = 9..10`).
 */
function buildSteppedPlinthAndDatumDisk(g, pal) {
  // Stepped grey-stone & walnut architectural base (gy = 0..8)
  for (let y = 0; y <= 8; y++) {
    const step = y <= 1 ? 0 : (y <= 4 ? 1 : 2);
    const hw = 18 - step;
    const hd = 12 - Math.min(2, step);

    for (let dx = -hw; dx <= hw; dx++) {
      for (let dz = -hd; dz <= hd; dz++) {
        // Chamfered plinth corners
        if (Math.abs(dx) === hw && Math.abs(dz) === hd) continue;
        const x = CX + dx;
        const z = CZ + dz;

        // Carve recessed velvet bed well via g.clear() at gy = 7..8
        if (y >= 7 && Math.abs(dx) <= 13 && Math.abs(dz) <= 8) {
          g.clear(x, y, z);
          continue;
        }

        const isCornerBrass =
          y >= 2 && y <= 6 && Math.abs(dx) >= hw - 1 && Math.abs(dz) >= hd - 1 && y % 2 === 0;
        const isStoneCourse = y <= 4 || y === 8;

        if (isCornerBrass) {
          setV(g, x, y, z, pal.brassMid, 'metallic_forged');
        } else if (isStoneCourse) {
          let col = pal.stoneMid;
          if (y === 0) col = pal.stoneDark;
          else if (y === 8 || y === 4) col = pal.stoneLight;
          else if (((x * 7 + y * 5 + z * 11) >>> 0) % 11 === 0) col = pal.stoneDark;
          setV(g, x, y, z, col, 'stone_ashlar');
        } else {
          // Dark walnut waist molding band (gy = 5..7)
          const col = y === 7 ? pal.walnutRim : pal.walnutMid;
          setV(g, x, y, z, col, 'timber_walnut');
        }
      }
    }
  }

  // Deep-burgundy velvet base pad nestled inside the plinth recess (gy = 7..9)
  for (let y = 7; y <= 9; y++) {
    for (let dx = -13; dx <= 13; dx++) {
      for (let dz = -8; dz <= 8; dz++) {
        const x = CX + dx;
        const z = CZ + dz;
        const dDisk = Math.hypot(x - CX, z - PLUMB_Z);

        // Central inlaid forged-gold calibration datum disk directly below the plumb tip (gy = 9..10)
        if (y === 9 && dDisk <= 6.2) {
          const isCenterCross = Math.abs(x - CX) <= 0 || Math.abs(z - PLUMB_Z) <= 0;
          const isBullseye = dDisk <= 1.25;
          const isRing = Math.abs(dDisk - 3.6) < 0.65 || Math.abs(dDisk - 5.6) < 0.65;

          if (isBullseye) {
            setV(g, x, 9, z, pal.datumGoldGlow, 'emissive_glow');
            setV(g, x, 10, z, pal.datumGoldGlow, 'emissive_glow');
          } else if (isRing) {
            setV(g, x, 9, z, pal.goldBright, 'metallic_forged');
            setV(g, x, 10, z, pal.goldBright, 'metallic_forged');
          } else if (isCenterCross && dDisk <= 5.2) {
            setV(g, x, 9, z, pal.datumAmberGlow, 'emissive_glow');
            setV(g, x, 10, z, pal.brassMid, 'metallic_forged');
          } else {
            setV(g, x, 9, z, pal.brassMid, 'metallic_forged');
            setV(g, x, 10, z, pal.bronzeDark, 'metallic_forged');
          }
          continue;
        }

        const hash = ((x * 13 + y * 7 + z * 19) >>> 0) % 11;
        let col = pal.velvetMid;
        if (y === 9 && hash <= 3) col = pal.velvetLight;
        else if (hash <= 2 || Math.abs(dx) >= 12 || Math.abs(dz) >= 7) col = pal.velvetShadow;
        setV(g, x, y, z, col, 'cloth_velvet');
      }
    }
  }
}

/**
 * 2. Builds the open walnut & grey-stone stepped niche reliquary shrine
 * (`gy = 8..61`), hollowing the interior niche cleanly via `g.clear()`,
 * engraving the Ancient Kingdom architectural-canon tablet on the back wall,
 * mounting dual rear brass hinges, and swinging twin paneled doors wide open
 * on forged-brass strap hinges.
 */
function buildOpenNicheShrineAndDoors(g, pal) {
  const xHalf = 15;
  const zBack = CZ - 10;
  const zFront = CZ + 7;

  // Main walnut & grey-stone side piers, back wall, and stepped pediment crown (gy = 8..54)
  for (let y = 8; y <= 54; y++) {
    for (let dx = -xHalf; dx <= xHalf; dx++) {
      for (let z = zBack; z <= zFront; z++) {
        const x = CX + dx;
        const adx = Math.abs(dx);
        const isBackWall = z <= zBack + 3;
        const isSideWall = adx >= xHalf - 2 && z <= zFront - 1;
        const isTopCornice = y >= 52;

        if (!isBackWall && !isSideWall && !isTopCornice) {
          // Keep interior niche completely open via g.clear()
          if (y >= 11 && y <= 51) g.clear(x, y, z);
          continue;
        }

        // Recessed Ancient Kingdom architectural-canon grey-stone tablet on inner back face (z = zBack + 3)
        if (isBackWall && z === zBack + 3 && adx <= 10 && y >= 14 && y <= 47) {
          const isTabletBorder = adx === 10 || y === 14 || y === 47;
          // Crisp geometric canon datum lines & architectural proportion grid grooves
          const isCanonVert = (dx === 0 || Math.abs(dx) === 6) && y >= 18 && y <= 43;
          const isCanonHoriz = (y === 22 || y === 31 || y === 40) && adx <= 8;
          const isCanonDiamond = Math.abs(adx + Math.abs(y - 31) - 7) < 0.7;

          if (isCanonDiamond || (isCanonVert && isCanonHoriz)) {
            setV(g, x, y, z, pal.datumAmberGlow, 'emissive_glow');
          } else if (isCanonVert || isCanonHoriz) {
            setV(g, x, y, z, pal.stoneDark, 'stone_ashlar');
          } else if (isTabletBorder) {
            setV(g, x, y, z, pal.brassMid, 'metallic_forged');
          } else {
            const col = ((x * 5 + y * 7) >>> 0) % 9 === 0 ? pal.stoneLight : pal.stoneMid;
            setV(g, x, y, z, col, 'stone_ashlar');
          }
          continue;
        }

        // Stepped grey-stone outer pilasters flanking the walnut shrine sides
        const isStonePilaster = adx === xHalf && (z <= zBack + 2 || z >= zFront - 3);
        const isBrassTrim =
          (y === 52 || y === 54) && (adx === xHalf || z === zFront || z === zBack);

        if (isBrassTrim) {
          setV(g, x, y, z, y === 54 ? pal.goldBright : pal.brassMid, 'metallic_forged');
        } else if (isStonePilaster || y === 53) {
          setV(g, x, y, z, y % 4 === 0 ? pal.stoneLight : pal.stoneMid, 'stone_ashlar');
        } else {
          let col = pal.walnutMid;
          if (z === zBack || adx === xHalf - 2) col = pal.walnutDark;
          else if (y === 54) col = pal.walnutRim;
          else if (((x * 3 + y * 5 + z * 7) >>> 0) % 11 === 0) col = pal.walnutDark;
          setV(g, x, y, z, col, 'timber_walnut');
        }
      }
    }
  }

  // Stepped grey-stone & walnut pediment crown atop the reliquary (gy = 55..62)
  for (let step = 0; step < 7; step++) {
    const y = 55 + step;
    const hw = 15 - step * 2;
    const z0 = zBack + Math.floor(step * 0.6);
    const z1 = zFront - Math.floor(step * 0.6);
    if (hw < 2 || z0 > z1) break;
    for (let dx = -hw; dx <= hw; dx++) {
      for (let z = z0; z <= z1; z++) {
        const isKeystone = Math.abs(dx) <= 2 && z >= z1 - 1;
        const isStoneStep = step % 2 === 0;
        if (isKeystone && step >= 4) {
          setV(g, CX + dx, y, z, pal.goldBright, 'metallic_forged');
        } else if (isStoneStep) {
          setV(g, CX + dx, y, z, Math.abs(dx) >= hw - 1 ? pal.stoneLight : pal.stoneMid, 'stone_ashlar');
        } else {
          setV(g, CX + dx, y, z, pal.walnutMid, 'timber_walnut');
        }
      }
    }
  }

  // Dual forged-brass rear barrel hinges & reinforcement straps on the back panel (z = zBack - 1)
  for (const hy of [18, 42]) {
    for (let dx = -12; dx <= 12; dx++) {
      for (let dy = -2; dy <= 2; dy++) {
        if (Math.abs(dx) < 8 && Math.abs(dy) === 2) continue;
        const isBarrel = Math.abs(dx) >= 10;
        const col = isBarrel ? pal.goldBright : (dy === 0 ? pal.brassMid : pal.bronzeDark);
        setV(g, CX + dx, hy + dy, zBack - 1, col, 'metallic_forged');
      }
    }
  }

  // Twin open paneled walnut reliquary doors swung outward at ~125 deg on left & right jambs (gy = 11..50)
  for (const side of [-1, 1]) {
    const hingeX = CX + side * (xHalf - 1);
    const hingeZ = zFront - 1;
    // Swung outward & slightly forward (dx outward ~ 9, dz forward ~ 5)
    for (let u = 0; u <= 9; u++) {
      const doorX = Math.round(hingeX + side * (u * 0.86));
      const doorZ = Math.round(hingeZ + u * 0.52);

      for (let y = 11; y <= 50; y++) {
        const isStile = u <= 1 || u >= 8 || y <= 13 || y >= 48 || (y >= 29 && y <= 31);
        const isStrapHinge = (y >= 17 && y <= 19 || y >= 41 && y <= 43) && u <= 5;
        const isCornerClasp = (y <= 14 || y >= 47) && u >= 7;

        for (let t = 0; t <= 1; t++) {
          const vx = doorX;
          const vz = doorZ + t;
          if (isStrapHinge || isCornerClasp) {
            const col = u === 0 || y === 18 || y === 42 ? pal.goldBright : pal.brassMid;
            setV(g, vx, y, vz, col, 'metallic_forged');
          } else {
            const col = isStile ? pal.walnutRim : (t === 0 ? pal.walnutDark : pal.walnutMid);
            setV(g, vx, y, vz, col, 'timber_walnut');
          }
        }
      }
    }
  }
}

/**
 * 3. Builds the forged-brass top suspension crossbeam (`gy = 49..51`), braided
 * vertical plumb cord (`gy = 35..49`), and the suspended octagonal stepped
 * tapered brass boundary plumb bob (`gy = 13..35`) whose pointed tip aligns
 * dead-center over the central datum gold disk.
 */
function buildSuspensionBeamAndOctagonalPlumb(g, pal) {
  // Heavy forged-brass calibration crossbeam spanning the upper niche (gy = 49..51)
  for (let dx = -13; dx <= 13; dx++) {
    for (let y = 49; y <= 51; y++) {
      for (let dz = -1; dz <= 1; dz++) {
        const isCenterBoss = Math.abs(dx) <= 2;
        if (!isCenterBoss && (y === 49 || Math.abs(dz) === 1)) continue;
        const col = isCenterBoss || y === 51 ? pal.goldBright : pal.brassMid;
        setV(g, CX + dx, y, PLUMB_Z + dz, col, 'metallic_forged');
      }
    }
  }

  // Fine vertical metallic plumb cord descending from crossbeam boss to plumb-bob cap (gy = 35..48)
  for (let y = 35; y <= 48; y++) {
    setV(g, CX, y, PLUMB_Z, y % 2 === 0 ? pal.goldBright : pal.bronzeDark, 'metallic_forged');
  }

  // Suspended octagonal stepped tapered brass plumb bob (gy = 13..35, hovering 3 voxels above datum disk!)
  for (let y = 13; y <= 35; y++) {
    let octR;
    if (y >= 34) {
      // Top threaded brass suspension neck & collar
      octR = y === 35 ? 1.5 : 2.6;
    } else if (y >= 31) {
      // Stepped octagonal upper cap shoulder
      octR = 3.6 + (33 - y) * 0.9;
    } else if (y >= 26) {
      // Broad octagonal stepped body (max width r = 5.6 at y = 28..30)
      octR = y === 28 || y === 29 ? 5.6 : 5.1;
    } else {
      // Precision octagonal tapered cone narrowing smoothly from r = 5.0 (y = 25) to point (y = 13)
      const t = (y - 13) / 12;
      octR = Math.max(0.55, 5.0 * Math.pow(t, 0.95));
    }

    const rCeil = Math.ceil(octR) + 1;
    for (let dx = -rCeil; dx <= rCeil; dx++) {
      for (let dz = -rCeil; dz <= rCeil; dz++) {
        const oct = Math.max(Math.abs(dx), Math.abs(dz), (Math.abs(dx) + Math.abs(dz)) * 0.715);
        if (oct > octR) continue;
        const x = CX + dx;
        const z = PLUMB_Z + dz;
        const onOuterFacet = oct >= octR - 1.0;

        // Subtle glowing golden datum-line equator groove around y = 28
        if (y === 28 && onOuterFacet && ((dx + dz) % 2 === 0)) {
          setV(g, x, y, z, pal.datumGoldGlow, 'emissive_glow');
          continue;
        }

        // Precision machined octagonal brass facets with bright gold bevels & dark recessed steps
        let col = pal.brassMid;
        if (y <= 15 || y === 31 || (onOuterFacet && dx + dz > 1)) col = pal.goldBright;
        else if (y === 26 || y === 33 || (onOuterFacet && dx + dz < -2)) col = pal.bronzeDark;
        setV(g, x, y, z, col, 'metallic_forged');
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

  const pal = {
    // Dressed grey-stone stepped architectural base & inscribed canon tablet (`matte_voxel`)
    stoneDark: paint('ashlar', 0x4f545c),
    stoneMid: paint('ashlar', 0x767c84),
    stoneLight: paint('ashlar', 0xa2a8b0),
    // Seasoned walnut niche shrine & open hinged doors (`matte_voxel`)
    walnutDark: paint('timber', 0x2c1a12),
    walnutMid: paint('timber', 0x4b2e1e),
    walnutRim: paint('timber', 0x6a432c),
    // Deep-burgundy velvet base pad (`matte_voxel`)
    velvetShadow: paint('silk', 0x3b0c16),
    velvetMid: paint('silk', 0x6c1828),
    velvetLight: paint('silk', 0x94263a),
    // Forged-brass hinges, suspension beam, octagonal plumb bob & gold datum disk (`metallic_forged`)
    bronzeDark: paint('metal', 0x6a4c1e),
    brassMid: paint('metal', 0xbc8e36),
    goldBright: paint('metal', 0xf2cf64),
    // Subtle ancient architectural datum rune grooves (`emissive_glow`)
    datumAmberGlow: paint('glaze', 0xffa828),
    datumGoldGlow: paint('glaze', 0xffe878),
  };

  // 1. Stepped grey-stone & walnut plinth, velvet pad & central datum gold disk
  buildSteppedPlinthAndDatumDisk(g, pal);

  // 2. Open walnut & grey-stone stepped niche shrine, canon tablet & swung-open hinged doors
  buildOpenNicheShrineAndDoors(g, pal);

  // 3. Forged-brass suspension crossbeam, plumb cord & octagonal tapered brass plumb bob
  buildSuspensionBeamAndOctagonalPlumb(g, pal);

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
  min: Object.freeze({ x: -0.115, y: 0, z: -0.075 }),
  max: Object.freeze({ x: 0.115, y: 0.315, z: 0.075 }),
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
  name: '古王国定界黄铜铅锤圣匣',
  nameEn: 'Ancient Kingdom Brass Plumb-Bob Reliquary',
  lore: '开启式胡桃木与灰石阶梯龛匣，匣背镌刻古王国营造法式铭文凹槽并配双黄铜合页，横梁悬垂一枚八角阶梯尖锥黄铜定界铅锤，铅锤尖端正对天鹅绒底座中央的基准金盘。',
  category: 'relic',
  domain: 'relics_artifacts',
  craftTier: MASTER,
  tags: Object.freeze(['relic', 'plumb_bob', 'reliquary', 'survey_tool', 'brass', 'walnut']),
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
    maxVertices: 60000,
    declaredVertices: 32000,
    maxDrawCalls: 4,
    declaredDrawCalls: 3,
    sharedMaterialKeys: Object.freeze(['metallic_forged', 'timber_walnut', 'stone_ashlar', 'emissive_glow', 'cloth_velvet']),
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
