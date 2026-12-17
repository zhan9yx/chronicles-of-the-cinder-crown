/**
 * @file src/content/packs/buildings_rural/farmlands_pastures_and_fences/p5p_rammed_earth_low_wall.js
 * Phase 5 Wave P5A31 Craft - c10_frm_rammed_earth_low_wall (夯土矮院墙 / Rammed Earth Low Wall).
 * High-precision hard-surface micro-voxel rural vernacular wall sculpted at 0.03m grain:
 * coursed cut-stone damp-proof footing plinth, multi-layered yellow-ochre and red-clay rammed
 * earth (hangtu) core with through-carved square putlog tie-beam holes (`g.clear()`), recessed
 * timber tie-stubs and forged-iron end washers (`metallic_forged`), weathered spalling recesses
 * exposing staggered sun-dried adobe mudbricks, and a double-pitched small grey-blue clay tile
 * coping roof with alternating pan/ridge ribs and stepped ridge finials, grounded stably at y = 0.
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_frm_rammed_earth_low_wall';
export const id = entryId;

const VS = 0.03; // 3cm per voxel
const DIM_X = 96;
const DIM_Y = 50;
const DIM_Z = 28;

const CZ = 14;

const SIZE_M = Object.freeze([2.82, 1.41, 0.57]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'wall_masonry_inspect',
      kind: 'clue',
      socket: 'inspect_front_wall',
      at: Object.freeze([0, 0.75, 0.28]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

export const furnishingMeta = Object.freeze({
  category: 'rural_architecture',
  style: 'rammed_earth_wall',
  portable: false,
  sizeM: SIZE_M,
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'inspect_front_wall',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.95 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.62 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.05 }) }),
    }),
  ]),
});

const PAL = Object.freeze({
  // Dressed cut-stone damp-proof footing plinth (matte_voxel)
  stoneDeep: 0x3b4047,
  stoneDark: 0x525861,
  stoneMid: 0x6c737d,
  stoneLight: 0x8a929c,
  mortarAsh: 0xa6a198,

  // Layered rammed-earth strata & exposed adobe bricks (matte_voxel)
  earthDeep: 0x6e472b,
  earthRedClay: 0x995233,
  earthOchre: 0xb8763e,
  earthTan: 0xc99359,
  earthLoam: 0xa67c52,
  earthPale: 0xd9b382,
  adobeBrick: 0x87432a,

  // Weathered timber tie-beam stubs & eaves battens (matte_voxel)
  woodDark: 0x472e1d,
  woodMid: 0x6e492f,

  // Double-pitched small grey-blue clay coping tiles (matte_voxel)
  tileShadow: 0x293038,
  tileSlate: 0x3f4954,
  tileMid: 0x566370,
  tileHighlight: 0x768594,

  // Forged-iron tie-rod end washers & ridge clamp pins (metallic_forged)
  ironDark: 0x2b2e33,
  ironHighlight: 0x646b75,
});

const EARTH_LIFTS = [
  PAL.earthOchre,
  PAL.earthTan,
  PAL.earthRedClay,
  PAL.earthLoam,
  PAL.earthPale,
  PAL.earthOchre,
  PAL.earthDeep,
  PAL.earthTan,
  PAL.earthRedClay,
  PAL.earthLoam,
];

function hash3(x, y, z) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = ((h ^ (h >> 13)) * 1274126177) | 0;
  return ((h ^ (h >> 16)) >>> 0) / 4294967295;
}

function setMat(g, x, y, z, color, mat = 'matte_voxel') {
  const xi = Math.round(x);
  const yi = Math.round(y);
  const zi = Math.round(z);
  if (xi < 0 || xi >= DIM_X || yi < 0 || yi >= DIM_Y || zi < 0 || zi >= DIM_Z) return;
  g.set(xi, yi, zi, color, mat);
}

function clearAt(g, x, y, z) {
  const xi = Math.round(x);
  const yi = Math.round(y);
  const zi = Math.round(z);
  if (xi < 0 || xi >= DIM_X || yi < 0 || yi >= DIM_Y || zi < 0 || zi >= DIM_Z) return;
  g.clear(xi, yi, zi);
}

/**
 * Coursed dressed cut-stone damp-proof footing plinth (y = 0..8).
 */
function buildCutStonePlinth(g) {
  for (let y = 0; y <= 8; y++) {
    const isTopLedge = y === 8;
    const course = Math.floor(y / 3); // 3 stone courses
    const isHorizJoint = y === 3 || y === 6;

    for (let x = 2; x <= 93; x++) {
      const isEndPier = x <= 11 || x >= 84;
      const halfZ = isTopLedge ? (isEndPier ? 7 : 6) : (isEndPier ? 8 : 7);

      // Staggered ashlar block vertical joints
      const blockSpan = isEndPier ? 9 : 11;
      const blockOffset = course % 2 === 0 ? 0 : 5;
      const blockIdx = Math.floor((x + blockOffset) / blockSpan);
      const localX = (x + blockOffset) % blockSpan;
      const isVertJoint = localX === 0 && x > 3 && x < 92;

      for (let z = CZ - halfZ; z <= CZ + halfZ; z++) {
        const isOuter = Math.abs(z - CZ) === halfZ || x === 2 || x === 93;
        if (isOuter && (isHorizJoint || isVertJoint) && y > 0 && y < 8) {
          // Slightly recessed mortar joint
          if (Math.abs(z - CZ) === halfZ && isVertJoint) {
            setMat(g, x, y, z, PAL.mortarAsh, 'matte_voxel');
            continue;
          }
        }
        const bHash = hash3(blockIdx, course, z > CZ ? 1 : 0);
        let col;
        if (y === 0) {
          col = PAL.stoneDeep;
        } else if (isHorizJoint || isVertJoint) {
          col = PAL.mortarAsh;
        } else if (isTopLedge) {
          col = bHash > 0.5 ? PAL.stoneLight : PAL.stoneMid;
        } else {
          col = bHash > 0.72
            ? PAL.stoneLight
            : bHash > 0.35
              ? PAL.stoneMid
              : bHash > 0.12
                ? PAL.stoneDark
                : PAL.stoneDeep;
        }
        setMat(g, x, y, z, col, 'matte_voxel');
      }
    }
  }
}

/**
 * Multi-layered rammed-earth (hangtu) main wall body (y = 9..34) with:
 * - Slightly thickened terminal end piers
 * - Compaction lift strata in yellow-ochre, red clay, loam & pale earth
 * - Two rows of through-carved square putlog tie-beam holes (g.clear()) + recessed timber stubs
 * - Two weathered spalling patches revealing staggered sun-dried adobe mudbricks
 */
function buildRammedEarthWall(g) {
  for (let y = 9; y <= 34; y++) {
    const t = (y - 9) / 25;
    // Slight authentic upward batter (wall tapers slightly narrower toward the top)
    const batter = t > 0.65 ? 1 : 0;

    for (let x = 4; x <= 91; x++) {
      const isEndPier = x <= 10 || x >= 85;
      const halfZ = (isEndPier ? 6 : 5) - batter;

      // Subtle wavy rammed-earth compaction lift banding
      const liftWave = Math.sin(x * 0.12) * 0.65 + Math.cos(x * 0.27) * 0.35;
      const liftIdx = Math.abs(Math.floor((y - 9 + liftWave) * 0.42)) % EARTH_LIFTS.length;
      const liftBoundary = Math.abs(((y - 9 + liftWave) * 0.42) % 1) < 0.14;

      for (let z = CZ - halfZ; z <= CZ + halfZ; z++) {
        const n = hash3(x, y, z);
        let col = liftBoundary ? PAL.earthDeep : EARTH_LIFTS[liftIdx];
        if (!liftBoundary && n > 0.84) col = PAL.earthPale;
        else if (!liftBoundary && n < 0.12) col = PAL.earthDeep;

        setMat(g, x, y, z, col, 'matte_voxel');
      }
    }
  }

  // Two rows of through-carved square putlog tie-beam holes (g.clear())
  const putlogXs = [18, 33, 48, 63, 78];
  const putlogYs = [16, 26];
  for (const py of putlogYs) {
    for (let idx = 0; idx < putlogXs.length; idx++) {
      const px = putlogXs[idx];
      // Pierce 2x2 square putlog hole completely through wall thickness via g.clear()
      for (let dx = 0; dx <= 1; dx++) {
        for (let dy = 0; dy <= 1; dy++) {
          for (let z = CZ - 6; z <= CZ + 6; z++) {
            clearAt(g, px + dx, py + dy, z);
          }
        }
      }
      // Leave weathered cedar tie-beam stubs recessed inside alternating holes
      if ((idx + (py === 26 ? 1 : 0)) % 2 === 0) {
        for (let z = CZ - 4; z <= CZ + 4; z++) {
          const isStubEnd = Math.abs(z - CZ) >= 3;
          setMat(g, px, py, z, isStubEnd ? PAL.woodMid : PAL.woodDark, 'matte_voxel');
          setMat(g, px + 1, py, z, PAL.woodDark, 'matte_voxel');
        }
      }
    }
  }

  // Forged-iron tie-rod reinforcement plates & pins on both end piers (x = 7, x = 88)
  for (const ex of [7, 88]) {
    for (const ey of [16, 26]) {
      for (const side of [-1, 1]) {
        const ez = CZ + side * 6;
        for (let dx = -1; dx <= 1; dx++) {
          for (let dy = -1; dy <= 1; dy++) {
            const isPin = dx === 0 && dy === 0;
            setMat(g, ex + dx, ey + dy, ez, isPin ? PAL.ironHighlight : PAL.ironDark, 'metallic_forged');
          }
        }
      }
    }
  }

  // Two weathered spalling patches revealing staggered inner sun-dried adobe mudbricks
  // Patch 1: Front (+Z) face around x = 23..39, y = 13..24
  // Patch 2: Rear (-Z) face around x = 55..71, y = 17..28
  const patches = [
    { cx: 31, cy: 19, rx: 8.5, ry: 5.5, side: 1 },
    { cx: 63, cy: 23, rx: 8.0, ry: 5.2, side: -1 },
  ];

  for (const pt of patches) {
    for (let x = Math.floor(pt.cx - pt.rx); x <= Math.ceil(pt.cx + pt.rx); x++) {
      for (let y = Math.floor(pt.cy - pt.ry); y <= Math.ceil(pt.cy + pt.ry); y++) {
        const dx = (x - pt.cx) / pt.rx;
        const dy = (y - pt.cy) / pt.ry;
        const warp = Math.sin(x * 0.45 + y * 0.35) * 0.16;
        const d2 = dx * dx + dy * dy + warp;
        if (d2 > 1.0) continue;

        const batter = (y - 9) / 25 > 0.65 ? 1 : 0;
        const outerZ = CZ + pt.side * (5 - batter);
        // Strip away the outermost rammed-earth plaster layer via g.clear()
        clearAt(g, x, y, outerZ);

        // Paint staggered rectangular adobe mudbricks on the exposed recessed layer
        const innerZ = outerZ - pt.side;
        const row = Math.floor(y / 2);
        const isHorizMortar = y % 2 === 0;
        const brickX = (x + (row % 2 === 0 ? 0 : 2)) % 5;
        const isVertMortar = brickX === 0;

        if (isHorizMortar || isVertMortar) {
          setMat(g, x, y, innerZ, PAL.earthDeep, 'matte_voxel');
        } else {
          const bCol = (row + Math.floor(x / 5)) % 3 === 0 ? PAL.earthRedClay : PAL.adobeBrick;
          setMat(g, x, y, innerZ, bCol, 'matte_voxel');
        }
      }
    }
  }
}

/**
 * Double-pitched small grey-blue clay tile coping roof (y = 35..46)
 * with overhanging eaves, alternating concave pan-tiles and raised ridge-tile ribs,
 * timber eaves battens, and a stepped central ridge with upturned end finials.
 */
function buildClayTileCopingRoof(g) {
  // Timber eaves purlin & lime-plaster cornice bedding (y = 35..36)
  for (let x = 2; x <= 93; x++) {
    for (let z = CZ - 7; z <= CZ + 7; z++) {
      const az = Math.abs(z - CZ);
      if (az <= 5) {
        setMat(g, x, 35, z, PAL.mortarAsh, 'matte_voxel');
        setMat(g, x, 36, z, az <= 3 ? PAL.earthLoam : PAL.mortarAsh, 'matte_voxel');
      } else if (az === 6) {
        setMat(g, x, 35, z, PAL.woodDark, 'matte_voxel');
        setMat(g, x, 36, z, PAL.woodMid, 'matte_voxel');
      }
    }
  }

  // Double-pitched small grey-blue clay tiles (x = 1..94, z = CZ - 9 .. CZ + 9)
  // Alternating tile troughs and raised convex cover-tile ribs every 3 voxels along X
  for (let x = 1; x <= 94; x++) {
    const isCoverRib = x % 3 === 1;
    const isEndGable = x <= 2 || x >= 93;

    for (let dz = -9; dz <= 9; dz++) {
      const az = Math.abs(dz);
      // Slope rises from y = 36 at eaves (az = 9) up to y = 42 at ridge (az = 0)
      const slopeY = Math.round(42.2 - az * 0.68);
      const z = CZ + dz;

      // Solid roof sheathing / bedding underside
      if (az <= 7) {
        setMat(g, x, slopeY - 1, z, PAL.tileShadow, 'matte_voxel');
      }

      // Pan-tile base course
      const panCol = az === 9
        ? PAL.tileShadow
        : (x + az) % 4 === 0
          ? PAL.tileSlate
          : PAL.tileMid;
      setMat(g, x, slopeY, z, panCol, 'matte_voxel');

      // Raised semi-cylindrical cover-tile ribs (筒瓦) & drip eaves end-caps (瓦当)
      if (isCoverRib || isEndGable) {
        const ribCol = isEndGable
          ? PAL.tileHighlight
          : az === 9
            ? PAL.tileHighlight
            : az % 2 === 0
              ? PAL.tileHighlight
              : PAL.tileMid;
        setMat(g, x, slopeY + 1, z, ribCol, 'matte_voxel');
      }
    }
  }

  // Stepped mortar-and-tile main ridge (正脊) along the roof apex (y = 43..45)
  for (let x = 1; x <= 94; x++) {
    const isEndTip = x <= 3 || x >= 92;
    const tipLift = x === 1 || x === 94 ? 2 : x === 2 || x === 93 ? 1 : 0;

    setMat(g, x, 43, CZ - 1, PAL.mortarAsh, 'matte_voxel');
    setMat(g, x, 43, CZ, PAL.tileSlate, 'matte_voxel');
    setMat(g, x, 43, CZ + 1, PAL.mortarAsh, 'matte_voxel');

    setMat(g, x, 44 + tipLift, CZ, isEndTip ? PAL.tileHighlight : PAL.tileMid, 'matte_voxel');
    if (tipLift > 0) {
      setMat(g, x, 44, CZ, PAL.tileSlate, 'matte_voxel');
      if (tipLift === 2) {
        setMat(g, x, 45, CZ, PAL.tileMid, 'matte_voxel');
      }
    }

    // Small forged-iron ridge-tile pinning clips at regular intervals
    if (x === 16 || x === 48 || x === 80) {
      setMat(g, x, 45, CZ, PAL.ironHighlight, 'metallic_forged');
    }
  }
}

/**
 * Dual-signature build entry point.
 */
export function build(idOrCtx = {}, maybeCtx) {
  const isStr = typeof idOrCtx === 'string';
  const resolvedId = isStr && idOrCtx.trim() ? idOrCtx : entryId;
  const ctx = (isStr ? maybeCtx : idOrCtx) || {};
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);

  buildCutStonePlinth(g);
  buildRammedEarthWall(g);
  buildClayTileCopingRoof(g);

  g.pruneFloatingVoxels({ policy: 'ground' });
  typeof ctx.inspectGrid === "function" && ctx.inspectGrid(g, 'root');

  return finish(resolvedId, g, ctx, {
    atomicSpec,
    furnishingMeta,
    groundOffsetY: 0,
  });
}

export const buildVisual = build;

export default Object.freeze({
  id,
  entryId,
  name: '夯土矮院墙',
  nameEn: 'Rammed Earth Low Wall',
  build,
  buildVisual,
  atomicSpec,
  furnishingMeta,
});
