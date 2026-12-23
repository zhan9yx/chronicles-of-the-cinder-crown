/**
 * @file src/content/packs/props_civic/city_enrichment_v2/w24_urb_curb_corner_ramp_2m.js
 * Civic curved granite corner curb with beveled wheelchair/cart ramp slope,
 * tactile blister strips, recessed mortar joints, cobble gutter apron,
 * and recessed cast-iron corner storm grate.
 * Wave-25C2 rebuild at VS = 0.020 (2.0m x 2.0m).
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'mc_urb_curb_corner_ramp_2m';

const VS = 0.020;
const DIM_X = 100; // 2.00 m
const DIM_Y = 18;  // 0.36 m
const DIM_Z = 100; // 2.00 m

// Integer hex palette ONLY (no string hex)
const C_GRANITE_LIGHT = 0xb8b2a6;
const C_GRANITE_MID = 0x9e988c;
const C_GRANITE_DARK = 0x7b756a;
const C_TACTILE_OCHRE = 0xc5a87a;
const C_ASHLAR_PAVER = 0xa9a296;
const C_ASHLAR_ALT = 0x9c9589;
const C_BASALT_COBBLE = 0x52555a;
const C_BASALT_ALT = 0x45484d;
const C_MORTAR_DARK = 0x323438;
const C_SOIL_BED = 0x3a352f;
const C_IRON_FRAME = 0x3a3f46;
const C_IRON_BAR = 0x4d535c;
const C_IRON_DARK = 0x26292e;

function hash2(x, z, seed = 17) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(z | 0, 668265263) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function smoothstep(edge0, edge1, x) {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function mixHex(a, b, t) {
  const k = clamp(t, 0, 1);
  const ar = (a >>> 16) & 255;
  const ag = (a >>> 8) & 255;
  const ab = a & 255;
  const br = (b >>> 16) & 255;
  const bg = (b >>> 8) & 255;
  const bb = b & 255;
  const r = Math.round(ar + (br - ar) * k);
  const g = Math.round(ag + (bg - ag) * k);
  const bl = Math.round(ab + (bb - ab) * k);
  return ((r << 16) | (g << 8) | bl) >>> 0;
}

function signedCurbDistance(x, z) {
  // Raised sidewalk fills [0..74] x [0..74] with the outer (74,74) corner
  // rounded by radius R=52 centered at (22, 22).
  // Returns distance INSIDE the outer curb edge (positive = sidewalk, negative = gutter).
  const cx = 22;
  const cz = 22;
  const r = 52;
  if (x <= cx) return 74 - z;
  if (z <= cz) return 74 - x;
  return r - Math.hypot(x - cx, z - cz);
}

function arcPosition(x, z) {
  // Monotonic coordinate along the curb edge for segmenting granite curbstones.
  const cx = 22;
  const cz = 22;
  const r = 52;
  if (x <= cx) return x;
  if (z <= cz) return cx + Math.PI * 0.5 * r + (cz - z);
  const ang = Math.atan2(x - cx, z - cz); // 0 at +Z, PI/2 at +X
  return cx + ang * r;
}

function rampAngleDeg(x, z) {
  const dx = x - 22;
  const dz = z - 22;
  if (dx <= 0 && dz <= 0) return 45;
  return (Math.atan2(dx, dz) * 180) / Math.PI;
}

export function build(ctx = {}) {
  const grid = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VS,
    materialKeys: ['stone', 'ashlar', 'iron', 'soil'],
  });

  const paintAshlar = paint('ashlar', C_ASHLAR_PAVER, {
    plane: 'xz',
    blockW: 14,
    blockD: 14,
    mortar: false,
    variance: 0.08,
  });
  const paintAshlarAlt = paint('ashlar', C_ASHLAR_ALT, {
    plane: 'xz',
    blockW: 14,
    blockD: 14,
    mortar: false,
    variance: 0.07,
  });
  const paintGranite = paint('ashlar', C_GRANITE_MID, {
    plane: 'xz',
    variance: 0.07,
  });
  const paintCobble = paint('ashlar', C_BASALT_COBBLE, {
    plane: 'xz',
    variance: 0.09,
  });

  const SIDEWALK_TOP = 11; // 0.24 m
  const GUTTER_TOP = 3;    // 0.08 m
  const CURB_WIDTH = 9;    // 0.18 m wide granite curbstone ring
  const GUTTER_OUTER = -22; // extends out into gutter apron

  // Ramp angular span (45 deg diagonal of curved corner)
  const RAMP_CENTER_DEG = 45;
  const RAMP_HALF_DEG = 16;
  const RAMP_FLARE_DEG = 9;

  // Cast-iron storm grate positioned in the outer gutter apron near the straight-to-curve tangent
  const GRATE_X0 = 64;
  const GRATE_X1 = 83;
  const GRATE_Z0 = 6;
  const GRATE_Z1 = 22;

  for (let z = 0; z < DIM_Z; z += 1) {
    for (let x = 0; x < DIM_X; x += 1) {
      const sd = signedCurbDistance(x, z);
      const isInGrate = x >= GRATE_X0 && x <= GRATE_X1 && z >= GRATE_Z0 && z <= GRATE_Z1;

      // Ground bed everywhere inside tile bounds (solid continuous slab for minY === 0)
      grid.set(x, 0, z, C_SOIL_BED, 'soil');
      grid.set(x, 1, z, C_MORTAR_DARK, 'stone');

      if (isInGrate) {
        // Recessed catch basin frame + slotted cast-iron bars over dark sump
        const isOuterFrame =
          x <= GRATE_X0 + 1 || x >= GRATE_X1 - 1 || z <= GRATE_Z0 + 1 || z >= GRATE_Z1 - 1;
        const isLipRim =
          x === GRATE_X0 || x === GRATE_X1 || z === GRATE_Z0 || z === GRATE_Z1;
        if (isOuterFrame) {
          const h = isLipRim ? 3 : 2;
          for (let y = 1; y <= h; y += 1) {
            const col = (x === GRATE_X0 + 1 || x === GRATE_X1 - 1) && (z === GRATE_Z0 + 1 || z === GRATE_Z1 - 1)
              ? C_IRON_BAR
              : C_IRON_FRAME;
            grid.set(x, y, z, col, 'iron');
          }
          // Corner bolt boss
          if (
            (x === GRATE_X0 + 1 || x === GRATE_X1 - 1) &&
            (z === GRATE_Z0 + 1 || z === GRATE_Z1 - 1)
          ) {
            grid.set(x, 3, z, C_IRON_BAR, 'iron');
          }
        } else {
          // Deep shadow sump at y = 0..1 already laid; bars sit at y = 2
          const localZ = z - (GRATE_Z0 + 2);
          const localX = x - (GRATE_X0 + 2);
          const isCenterSpine = localX >= 7 && localX <= 8;
          const isBar = (localZ % 3) === 0 || isCenterSpine;
          if (isBar) {
            grid.set(x, 2, z, isCenterSpine ? C_IRON_FRAME : C_IRON_BAR, 'iron');
          } else {
            grid.set(x, 0, z, C_IRON_DARK, 'iron');
            grid.clear(x, 1, z);
          }
        }
        continue;
      }

      if (sd < 0) {
        // Lower cobble drainage gutter apron
        const distOut = -sd;
        // Dished gutter profile: lowest right alongside curb/gutter channel, slight crown outward
        const row = Math.floor(z / 6);
        const shiftX = x + (row & 1) * 3;
        const col = Math.floor(shiftX / 6);
        const localX = shiftX % 6;
        const localZ = z % 6;
        const isJoint = localX === 0 || localZ === 0;
        const blockRand = hash2(col, row, 41);

        // Gentle gutter dish
        const baseY = distOut >= 4 && distOut <= 12 ? 2 : 3;
        const cobbleTop = isJoint ? baseY - 1 : baseY;
        const cobbleColor = isJoint
          ? (blockRand > 0.55 ? C_SOIL_BED : C_MORTAR_DARK)
          : mixHex(paintCobble(x, cobbleTop, z), blockRand > 0.5 ? C_BASALT_ALT : C_BASALT_COBBLE, 0.45);
        const mat = isJoint && blockRand > 0.65 ? 'soil' : 'stone';

        // Curb apron transition edge right against the curbstone
        const nearCurb = sd >= -2;
        if (nearCurb && isJoint) {
          grid.set(x, 1, z, C_SOIL_BED, 'soil');
        } else {
          for (let y = 1; y <= Math.max(1, cobbleTop); y += 1) {
            grid.set(x, y, z, cobbleColor, mat);
          }
        }

        // Raised outer edge trim strip slightly beyond gutter apron on far corner
        if (distOut > -GUTTER_OUTER + 4 && !isJoint && yCheck(x, z)) {
          grid.set(x, 3, z, mixHex(C_BASALT_COBBLE, C_BASALT_ALT, blockRand), 'stone');
        }
        continue;
      }

      // Inside sidewalk/curb zone (sd >= 0)
      const ang = rampAngleDeg(x, z);
      const angDiff = Math.abs(ang - RAMP_CENTER_DEG);
      const inCornerQuadrant = x > 20 && z > 20;

      // Compute ramp height lowering factor
      let rampFactor = 0; // 0 = full sidewalk height, 1 = full gutter drop
      if (inCornerQuadrant && angDiff < RAMP_HALF_DEG + RAMP_FLARE_DEG) {
        const radialSpan = 42; // drops over 42 voxels (0.84 m) from sidewalk top down to gutter
        if (sd < radialSpan) {
          const radialT = 1 - sd / radialSpan;
          const lateralT = angDiff <= RAMP_HALF_DEG
            ? 1
            : 1 - smoothstep(RAMP_HALF_DEG, RAMP_HALF_DEG + RAMP_FLARE_DEG, angDiff);
          rampFactor = radialT * lateralT;
        }
      }

      const rawTop = Math.round(SIDEWALK_TOP - rampFactor * (SIDEWALK_TOP - GUTTER_TOP));
      const inCurbRing = sd <= CURB_WIDTH;

      if (inCurbRing) {
        // Individual granite curbstone blocks with recessed mortar joints
        const arc = arcPosition(x, z);
        const BLOCK_LEN = 15;
        const blockIdx = Math.floor(arc / BLOCK_LEN);
        const localArc = arc - blockIdx * BLOCK_LEN;
        const isMortarSeam = localArc < 1.15;
        const isBackSeam = sd >= CURB_WIDTH - 1.15;
        const blockRand = hash2(blockIdx, 3, 97);

        let topY = rawTop;
        // Chamfered bullnose outer top edge on granite curbstones
        if (sd < 1.2 && topY > GUTTER_TOP + 1) {
          topY -= 2;
        } else if (sd < 2.6 && topY > GUTTER_TOP + 1) {
          topY -= 1;
        }

        // Tactile ramp lip stays slightly ribbed near bottom edge
        const isRampLip = inCornerQuadrant && angDiff <= RAMP_HALF_DEG && sd >= 0 && sd <= 2.5;
        if (isRampLip) {
          topY = GUTTER_TOP + (sd > 1.2 ? 1 : 0);
        }

        if (isMortarSeam || isBackSeam) {
          const seamTop = Math.max(GUTTER_TOP, topY - 1);
          for (let y = 1; y <= seamTop; y += 1) {
            grid.set(x, y, z, C_MORTAR_DARK, 'stone');
          }
          if (isMortarSeam && topY > GUTTER_TOP + 1 && blockRand > 0.65) {
            grid.set(x, seamTop, z, C_SOIL_BED, 'soil');
          }
        } else {
          const baseGranite = mixHex(
            blockRand < 0.33 ? C_GRANITE_LIGHT : blockRand < 0.72 ? C_GRANITE_MID : C_GRANITE_DARK,
            paintGranite(x, topY, z),
            0.35
          );
          for (let y = 1; y <= topY; y += 1) {
            const c = y === topY ? baseGranite : mixHex(baseGranite, C_GRANITE_DARK, 0.22);
            grid.set(x, y, z, c, 'stone');
          }
        }
      } else {
        // Inner sidewalk ashlar pavers + tactile blister strip near ramp mouth
        const paverRow = Math.floor(z / 13);
        const shiftX = x + (paverRow & 1) * 6;
        const paverCol = Math.floor(shiftX / 13);
        const px = shiftX % 13;
        const pz = z % 13;
        const isJoint = px === 0 || pz === 0;
        const pRand = hash2(paverCol, paverRow, 131);

        // Tactile warning zone inside the ramp throat (sd 10..20)
        const inTactileZone =
          inCornerQuadrant &&
          angDiff <= RAMP_HALF_DEG - 2 &&
          sd >= 10 &&
          sd <= 21;

        let topY = rawTop;
        if (inTactileZone) {
          const bump = ((x % 3) === 1) && ((z % 3) === 1);
          const col = bump ? C_TACTILE_OCHRE : mixHex(C_TACTILE_OCHRE, C_GRANITE_DARK, 0.28);
          for (let y = 1; y <= topY; y += 1) {
            grid.set(x, y, z, col, 'stone');
          }
          if (bump) {
            grid.set(x, Math.min(DIM_Y - 1, topY + 1), z, C_TACTILE_OCHRE, 'stone');
          }
        } else if (isJoint) {
          const seamY = Math.max(GUTTER_TOP, topY - 1);
          for (let y = 1; y <= seamY; y += 1) {
            grid.set(x, y, z, pRand > 0.72 ? C_SOIL_BED : C_MORTAR_DARK, pRand > 0.72 ? 'soil' : 'stone');
          }
        } else {
          const colFn = pRand > 0.5 ? paintAshlar : paintAshlarAlt;
          const baseCol = colFn(x, topY, z);
          const paverColVal = mixHex(baseCol, pRand < 0.25 ? C_GRANITE_LIGHT : C_ASHLAR_PAVER, 0.22);
          for (let y = 1; y <= topY; y += 1) {
            const c = y === topY ? paverColVal : mixHex(paverColVal, C_GRANITE_DARK, 0.18);
            grid.set(x, y, z, c, 'ashlar');
          }
        }
      }
    }
  }

  // Slight outer curb backing lip along x=0 and z=0 so edges read solidly in 360 views
  for (let z = 0; z < 74; z += 1) {
    if (grid.isSolid(0, 1, z) && !grid.isSolid(0, 2, z)) {
      grid.set(0, 2, z, C_MORTAR_DARK, 'stone');
    }
  }
  for (let x = 0; x < 74; x += 1) {
    if (grid.isSolid(x, 1, 0) && !grid.isSolid(x, 2, 0)) {
      grid.set(x, 2, 0, C_MORTAR_DARK, 'stone');
    }
  }

  grid.pruneFloatingVoxels();

  const handle = buildCraftAssetHandle(entryId, grid, {
    lodLevel: ctx.lodLevel ?? 0,
    aoStrength: 1.0,
    heightGroundShade: 0.08,
    pivotOrigin: 'feet_bottom_center',
  });
  return handle;
}

function yCheck(x, z) {
  return ((x + z) & 1) === 0;
}

export const buildVisual = build;

export const entry = {
  id: entryId,
  name: 'Curved Granite Corner Curb Ramp (2m)',
  category: 'props_civic',
  voxelSizeMeters: VS,
  buildVisual: build,
  build,
  atomicSpec: {
    footprintMeters: [2.0, 2.0],
    heightMeters: 0.26,
    materials: ['stone', 'ashlar', 'iron', 'soil'],
    features: [
      'curved_granite_curbstone_blocks',
      'recessed_dark_basalt_mortar_joints',
      'beveled_wheelchair_cart_ramp_slope',
      'tactile_warning_blister_strip',
      'basalt_cobble_gutter_apron',
      'recessed_cast_iron_corner_storm_grate',
    ],
  },
};

export const entries = [entry];

export default build;
