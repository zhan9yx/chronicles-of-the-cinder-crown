/**
 * @file src/content/packs/props_civic/city_enrichment_v2/w24_urb_curb_straight_4m.js
 * Straight dressed granite/travertine civic curb (4.0m span) with chamfered bullnose
 * top edge, recessed mortar joints, lower basalt cobble gutter apron channel,
 * subtle moss in recessed joints, and a recessed iron gutter drainage slot.
 * Wave-25C2 rebuild at VS = 0.020.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'mc_urb_curb_straight_4m';

const VS = 0.020;
const DIM_X = 200; // 4.00 m
const DIM_Y = 18;  // 0.36 m
const DIM_Z = 56;  // 1.12 m

// Integer hex palette ONLY
const C_TRAVERTINE_LIGHT = 0xc5bca9;
const C_GRANITE_MID = 0xa8a092;
const C_GRANITE_WARM = 0xb5aa98;
const C_GRANITE_COOL = 0x959188;
const C_GRANITE_DARK = 0x76726a;
const C_ASHLAR_PAVER = 0xaba395;
const C_ASHLAR_ALT = 0x9d9588;
const C_BASALT_COBBLE = 0x50545a;
const C_BASALT_ALT = 0x42464c;
const C_MORTAR_DARK = 0x333539;
const C_SOIL_BED = 0x3b352d;
const C_MOSS_DEEP = 0x4a633c;
const C_MOSS_LIGHT = 0x5f7b4c;
const C_IRON_FRAME = 0x393e45;
const C_IRON_BAR = 0x515760;
const C_IRON_DARK = 0x24272c;

function hash2(a, b, seed = 29) {
  let h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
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

export function build(ctx = {}) {
  const grid = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VS,
    materialKeys: ['stone', 'ashlar', 'iron', 'soil', 'foliage'],
  });

  const paintAshlar = paint('ashlar', C_ASHLAR_PAVER, {
    plane: 'xz',
    blockW: 16,
    blockD: 12,
    mortar: false,
    variance: 0.07,
  });
  const paintAshlarAlt = paint('ashlar', C_ASHLAR_ALT, {
    plane: 'xz',
    blockW: 16,
    blockD: 12,
    mortar: false,
    variance: 0.07,
  });
  const paintGranite = paint('ashlar', C_GRANITE_MID, {
    plane: 'xz',
    variance: 0.06,
  });
  const paintCobble = paint('ashlar', C_BASALT_COBBLE, {
    plane: 'xz',
    variance: 0.09,
  });

  const CURB_Z0 = 24;
  const CURB_Z1 = 34;
  const SIDEWALK_TOP = 11; // 0.24 m

  // Recessed iron gutter drainage slot centered along the curb/gutter interface
  const SLOT_X0 = 76;
  const SLOT_X1 = 123;
  const SLOT_Z0 = 15;
  const SLOT_Z1 = 23;

  // 8 individual dressed granite/travertine curbstone blocks (25 voxels = 0.50m each)
  const CURB_BLOCK_LEN = 25;

  for (let z = 0; z < DIM_Z; z += 1) {
    for (let x = 0; x < DIM_X; x += 1) {
      // Continuous solid bed at y = 0..1
      grid.set(x, 0, z, C_SOIL_BED, 'soil');
      grid.set(x, 1, z, C_MORTAR_DARK, 'stone');

      // 1) Recessed iron gutter drainage slot
      if (x >= SLOT_X0 && x <= SLOT_X1 && z >= SLOT_Z0 && z <= SLOT_Z1) {
        const isFrame =
          x <= SLOT_X0 + 1 || x >= SLOT_X1 - 1 || z === SLOT_Z0 || z === SLOT_Z1;
        if (isFrame) {
          grid.set(x, 2, z, C_IRON_FRAME, 'iron');
          if (z === SLOT_Z0 || z === SLOT_Z1 || x === SLOT_X0 || x === SLOT_X1) {
            grid.set(x, 2, z, C_IRON_FRAME, 'iron');
          }
          // Bolt bosses near slot ends
          if (
            (x === SLOT_X0 + 1 || x === SLOT_X1 - 1) &&
            (z === SLOT_Z0 + 1 || z === SLOT_Z1 - 1)
          ) {
            grid.set(x, 3, z, C_IRON_BAR, 'iron');
          }
        } else {
          // Transverse slotted iron bars over a recessed dark throat sump
          const localX = x - (SLOT_X0 + 2);
          const isMidRib = z === 19;
          const isBar = (localX % 3) === 0 || isMidRib;
          if (isBar) {
            grid.set(x, 2, z, isMidRib ? C_IRON_FRAME : C_IRON_BAR, 'iron');
          } else {
            grid.set(x, 0, z, C_IRON_DARK, 'iron');
            grid.clear(x, 1, z);
          }
        }
        continue;
      }

      // 2) Lower basalt cobble gutter apron channel (z = 0..23)
      if (z < CURB_Z0) {
        const row = Math.floor(z / 6);
        const shiftX = x + (row & 1) * 3;
        const col = Math.floor(shiftX / 6);
        const localX = shiftX % 6;
        const localZ = z % 6;
        const isJoint = localX === 0 || localZ === 0;
        const cRand = hash2(col, row, 53);

        // Dished channel profile: lowest around z = 14..21
        const channelBase = z >= 12 && z <= 21 ? 2 : 3;
        const topY = isJoint ? channelBase - 1 : channelBase;

        if (isJoint) {
          for (let y = 1; y <= Math.max(1, topY); y += 1) {
            grid.set(x, y, z, cRand > 0.6 ? C_SOIL_BED : C_MORTAR_DARK, cRand > 0.6 ? 'soil' : 'stone');
          }
          // Subtle moss tucked in deep gutter joint right against curb base
          if (z >= 21 && cRand > 0.78) {
            grid.set(x, 2, z, cRand > 0.89 ? C_MOSS_LIGHT : C_MOSS_DEEP, 'foliage');
          }
        } else {
          const baseCol = mixHex(
            paintCobble(x, topY, z),
            cRand > 0.5 ? C_BASALT_ALT : C_BASALT_COBBLE,
            0.4
          );
          for (let y = 1; y <= topY; y += 1) {
            grid.set(x, y, z, baseCol, 'stone');
          }
        }
        continue;
      }

      // 3) Dressed granite / travertine curb blocks (z = 24..34)
      if (z <= CURB_Z1) {
        const blockIdx = Math.floor(x / CURB_BLOCK_LEN);
        const localX = x % CURB_BLOCK_LEN;
        const isJoint = localX === 0 && x > 0;
        const isBackJoint = z === CURB_Z1;
        const bRand = hash2(blockIdx, 7, 83);

        // Chamfered bullnose top edge facing street (z = 24..25)
        let topY = SIDEWALK_TOP;
        if (z === CURB_Z0) {
          topY = SIDEWALK_TOP - 2;
        } else if (z === CURB_Z0 + 1) {
          topY = SIDEWALK_TOP - 1;
        }

        if (isJoint || isBackJoint) {
          const seamY = Math.max(2, topY - 1);
          for (let y = 1; y <= seamY; y += 1) {
            grid.set(x, y, z, C_MORTAR_DARK, 'stone');
          }
          // Subtle moss in recessed vertical joints near lower courses
          if (isJoint && z <= CURB_Z0 + 3 && bRand > 0.45) {
            grid.set(x, 3, z, C_MOSS_DEEP, 'foliage');
            if (bRand > 0.72) {
              grid.set(x, 4, z, C_MOSS_LIGHT, 'foliage');
            }
          }
        } else {
          // Subtle per-block granite/travertine tone variation (zero zebra stripes)
          let tone = C_GRANITE_MID;
          if (bRand < 0.25) tone = C_TRAVERTINE_LIGHT;
          else if (bRand < 0.55) tone = C_GRANITE_WARM;
          else if (bRand < 0.80) tone = C_GRANITE_MID;
          else tone = C_GRANITE_COOL;

          const topCol = mixHex(tone, paintGranite(x, topY, z), 0.30);
          for (let y = 1; y <= topY; y += 1) {
            // Subtle face tooling shadow on lower half of exposed street-facing curb face
            const c = y === topY
              ? topCol
              : y <= 4
                ? mixHex(topCol, C_GRANITE_DARK, 0.30)
                : mixHex(topCol, C_GRANITE_DARK, 0.14);
            grid.set(x, y, z, c, 'stone');
          }
        }
        continue;
      }

      // 4) Sidewalk ashlar paving terrace (z = 35..55)
      const pRow = Math.floor((z - (CURB_Z1 + 1)) / 10);
      const shiftX = x + (pRow & 1) * 10;
      const pCol = Math.floor(shiftX / 20);
      const px = shiftX % 20;
      const pz = (z - (CURB_Z1 + 1)) % 10;
      const isJoint = px === 0 || pz === 0;
      const pRand = hash2(pCol, pRow, 149);

      if (isJoint) {
        for (let y = 1; y <= SIDEWALK_TOP - 1; y += 1) {
          grid.set(x, y, z, pRand > 0.72 ? C_SOIL_BED : C_MORTAR_DARK, pRand > 0.72 ? 'soil' : 'stone');
        }
      } else {
        const colFn = pRand > 0.5 ? paintAshlar : paintAshlarAlt;
        const topCol = mixHex(colFn(x, SIDEWALK_TOP, z), pRand < 0.3 ? C_TRAVERTINE_LIGHT : C_ASHLAR_PAVER, 0.20);
        for (let y = 1; y <= SIDEWALK_TOP; y += 1) {
          const c = y === SIDEWALK_TOP ? topCol : mixHex(topCol, C_GRANITE_DARK, 0.18);
          grid.set(x, y, z, c, 'ashlar');
        }
      }
    }
  }

  // Subtle moss tufts nestled in the recessed curb-to-gutter seam
  const mossSpots = [16, 17, 18, 19, 46, 47, 48, 49, 50, 148, 149, 150, 151, 173, 174, 175, 176];
  for (const mx of mossSpots) {
    const r = hash2(mx, CURB_Z0 - 1, 211);
    grid.set(mx, 3, CURB_Z0 - 1, r > 0.45 ? C_MOSS_DEEP : C_MOSS_LIGHT, 'foliage');
    if (r > 0.55) {
      grid.set(mx, 4, CURB_Z0, C_MOSS_DEEP, 'foliage');
    }
    if (r > 0.72) {
      grid.set(mx, 3, CURB_Z0 - 2, C_MOSS_LIGHT, 'foliage');
    }
  }

  // Mirror along Z so the street-facing curb, cobble gutter, moss, and iron drain slot face +Z (FRONT)
  for (let y = 0; y < DIM_Y; y += 1) {
    for (let z = 0; z < Math.floor(DIM_Z / 2); z += 1) {
      const mz = DIM_Z - 1 - z;
      const aBase = y * grid._strideY + z * grid._strideZ;
      const bBase = y * grid._strideY + mz * grid._strideZ;
      for (let x = 0; x < DIM_X; x += 1) {
        const tmp = grid.cells[aBase + x];
        grid.cells[aBase + x] = grid.cells[bBase + x];
        grid.cells[bBase + x] = tmp;
      }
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

export const buildVisual = build;

export const entry = {
  id: entryId,
  name: 'Dressed Granite Straight Curb with Drainage Slot (4m)',
  category: 'props_civic',
  voxelSizeMeters: VS,
  buildVisual: build,
  build,
  atomicSpec: {
    footprintMeters: [4.0, 1.12],
    heightMeters: 0.24,
    materials: ['stone', 'ashlar', 'iron', 'soil', 'foliage'],
    features: [
      'dressed_granite_travertine_curb_blocks',
      'chamfered_bullnose_top_edge',
      'recessed_mortar_joints',
      'basalt_cobble_gutter_apron_channel',
      'subtle_moss_in_recessed_joints',
      'recessed_iron_gutter_drainage_slot',
    ],
  },
};

export const entries = [entry];

export default build;
