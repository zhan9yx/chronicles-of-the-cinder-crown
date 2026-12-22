/**
 * @file src/content/packs/races_classes/standalone/race_cinder_tiefling.js
 * Standalone Tier C (0.010m) Rev C3 playable race module:
 * Cinder Crown Flameblood Tiefling (`c2_rc_race_cinder_tiefling`, ref `c7_face_tiefling`).
 *
 * Pure JS, zero `three` imports, zero top-level build calls, zero middot, zero emoji.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  lerpColorHex,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import {
  createDefaultHumanoidExpressionSpec,
} from '../../shared/FacialExpressionContract.js';

export const ASSET_ID = 'c2_rc_race_cinder_tiefling';
export const PACK_ID = 'pack_c2_races_classes_builds';
export const REF_FACE_ID = 'c7_face_tiefling';

const VOXEL_M = 0.010;

// Slot-aligned material table so packed high-byte IDs match Rev C3 channels:
// ID 30 -> eye_cornea, ID 31 -> eyelid_skin, ID 32 -> skin_living
const MATERIAL_KEYS = Object.freeze([
  'matte_voxel',          // 1
  'cloth_primary',        // 2
  'cloth_trim',           // 3
  'leather_fitted',       // 4
  'boot_leather',         // 5
  'hair_matte',           // 6
  'horn_obsidian',        // 7
  'metal_accent',         // 8
  'tail_skin',            // 9
  'brow_hair',            // 10
  'lip_tint',             // 11
  'eye_backing',          // 12
  'mat_slot_13', 'mat_slot_14', 'mat_slot_15', 'mat_slot_16',
  'mat_slot_17', 'mat_slot_18', 'mat_slot_19', 'mat_slot_20',
  'mat_slot_21', 'mat_slot_22', 'mat_slot_23', 'mat_slot_24',
  'mat_slot_25', 'mat_slot_26', 'mat_slot_27', 'mat_slot_28',
  'mat_slot_29',
  'eye_cornea',           // 30
  'eyelid_skin',          // 31
  'skin_living',          // 32
]);

const PALETTE = Object.freeze({
  skin: 0xb84a4a,
  skinLight: shadeColorHex(0xb84a4a, 1.08, 0.08),
  skinShadow: shadeColorHex(0xb84a4a, 0.80, -0.06),
  eyelid: 0x8f3232,
  hair: 0x1e1b24,
  hairHighlight: 0x352f42,
  hornBase: 0x1a141c,
  hornMid: 0x2c2029,
  hornTip: 0x7c2d12,
  eyeSclera: 0xe4ded3,
  eyePupil: 0x131720,
  eyeGlint: 0x9ec5e6,
  irisBright: 0xffc83d,
  irisShade: 0xc28a18,
  eyeBacking: 0x1b1114,
  lip: 0x8c2f34,
  attirePrimary: 0x4c1d95,
  attirePrimaryDark: shadeColorHex(0x4c1d95, 0.78, -0.06),
  attireSecondary: 0xf59e0b,
  trouser: 0x1f2937,
  trouserDark: shadeColorHex(0x1f2937, 0.80, -0.04),
  boot: 0x18181b,
  belt: 0x3b2618,
});

// Grid dimensions: 76 x 204 x 72 at 0.010m (extra Z back space for curved tail)
const GRID_X = 76;
const GRID_Y = 204;
const GRID_Z = 72;
const CX = 38;
const CZ = 42; // body centered forward so tail fits cleanly in Z back

// Vertical anatomical anchors in voxels (1 voxel = 0.010m, footPlaneY = 0)
const FOOT_TOP_Y = 9;
const SHIN_TOP_Y = 48;
const THIGH_TOP_Y = 90;
const PELVIS_TOP_Y = 104;
const SPINE_TOP_Y = 124;
const CHEST_TOP_Y = 148;
const NECK_TOP_Y = 156;
const HEAD_PIVOT_Y = 156; // 1.56m
const HEAD_BOT_Y = 156;
const HEAD_TOP_Y = 180; // 1.80m crown (~1.79m stature + horns to ~1.99m)
const HEAD_CENTER_Y = (HEAD_BOT_Y + HEAD_TOP_Y) * 0.5;
const EYE_ROW_BOT = 166;
const EYE_Z_CORNEA = CZ + 8; // face cheek/brow sits at CZ + 9 (recessDepthV = 1)
const EYE_L_X0 = CX - 6; // cols -6..-3 (4 wide)
const EYE_R_X0 = CX + 2; // cols +2..+5 (4 wide)

export const ASSET_META = Object.freeze({
  id: ASSET_ID,
  packId: PACK_ID,
  refFaceId: REF_FACE_ID,
  category: 'playable_race',
  name: 'Cinder Crown Flameblood Tiefling',
  tier: 'C',
  revision: 'Rev C3',
  voxelSizeMeters: VOXEL_M,
  statureMeters: 1.79,
  footPlaneY: 0,
  orientation: Object.freeze({ right: '+X', up: '+Y', front: '+Z' }),
  lodSteps: Object.freeze({ lod0: 1, lod1: 2, lod2: 4 }),
});

const _LEGACY_BONES = Object.freeze([
  'root',
  'pelvis',
  'spine',
  'chest',
  'neck',
  'head',
  'shoulder.L',
  'shoulder.R',
  'upperArm.L',
  'upperArm.R',
  'forearm.L',
  'forearm.R',
  'hand.L',
  'hand.R',
  'thigh.L',
  'thigh.R',
  'shin.L',
  'shin.R',
  'foot.L',
  'foot.R',
  'jaw',
  'eyelid.L',
  'eyelid.R',
  'brow.L',
  'brow.R',
]);

const _LEGACY_SOCKETS = Object.freeze([
  'grip.L',
  'grip.R',
  'belt.L',
  'belt.R',
  'back.high',
  'back.low',
  'cape.root',
  'head.crown',
  'head.face',
]);

function voxelToHeadLocal(vx, vy, vz) {
  return [
    +((vx - CX) * VOXEL_M).toFixed(4),
    +((vy - HEAD_PIVOT_Y) * VOXEL_M).toFixed(4),
    +((vz - CZ) * VOXEL_M).toFixed(4),
  ];
}

const _LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    facing: Object.freeze([0, 0, 1]),
    recessDepthV: 1,
    widthV: 4,
    heightV: 2,
    center: Object.freeze([-0.045, 1.67, 0.195]),
    bounds: Object.freeze({
      minX: -0.065,
      maxX: -0.025,
      minY: 1.66,
      maxY: 1.68,
      minZ: 0.19,
      maxZ: 0.20,
    }),
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    facing: Object.freeze([0, 0, 1]),
    recessDepthV: 1,
    widthV: 4,
    heightV: 2,
    center: Object.freeze([0.035, 1.67, 0.195]),
    bounds: Object.freeze({
      minX: 0.015,
      maxX: 0.055,
      minY: 1.66,
      maxY: 1.68,
      minZ: 0.19,
      maxZ: 0.20,
    }),
  }),
]);

const _LEGACY_EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: VOXEL_M,
  channels: {
    eyelids: {
      socketRefs: ['L', 'R'],
      eyeWidthV: 4,
      eyeHeightV: 2,
      recessDepthV: 1,
      open01: 1.0,
      lashHex: '#181014',
      eyelidHex: PALETTE.eyelid,
      lashStyle: 'straight_wing',
    },
    brows: {
      bone: 'head',
      restOffset: { raiseV: 0, tiltDeg: 4 },
      parts: [
        {
          id: 'brow_L',
          side: 'L',
          bone: 'head',
          anchor: voxelToHeadLocal(EYE_L_X0 + 2, EYE_ROW_BOT + 3.5, EYE_Z_CORNEA + 1),
          bounds: {
            min: voxelToHeadLocal(EYE_L_X0 - 1, EYE_ROW_BOT + 3, EYE_Z_CORNEA + 0.5),
            max: voxelToHeadLocal(EYE_L_X0 + 4, EYE_ROW_BOT + 4, EYE_Z_CORNEA + 1.5),
          },
          widthV: 5,
          thicknessV: 1,
          reliefZ: 0,
          hex: '#1e1b24',
          raiseV: 0,
          tiltDeg: 4,
        },
        {
          id: 'brow_R',
          side: 'R',
          bone: 'head',
          anchor: voxelToHeadLocal(EYE_R_X0 + 2, EYE_ROW_BOT + 3.5, EYE_Z_CORNEA + 1),
          bounds: {
            min: voxelToHeadLocal(EYE_R_X0, EYE_ROW_BOT + 3, EYE_Z_CORNEA + 0.5),
            max: voxelToHeadLocal(EYE_R_X0 + 5, EYE_ROW_BOT + 4, EYE_Z_CORNEA + 1.5),
          },
          widthV: 5,
          thicknessV: 1,
          reliefZ: 0,
          hex: '#1e1b24',
          raiseV: 0,
          tiltDeg: 4,
        },
      ],
    },
    mouth: {
      bone: 'head',
      anchor: voxelToHeadLocal(CX, 161.5, EYE_Z_CORNEA + 1),
      bounds: {
        min: voxelToHeadLocal(CX - 3, 160.5, EYE_Z_CORNEA + 0.2),
        max: voxelToHeadLocal(CX + 3, 162.5, EYE_Z_CORNEA + 1.5),
      },
      defaultPose: 'neutral',
      lipHex: PALETTE.lip,
      lipCornerHex: shadeColorHex(PALETTE.lip, 0.80, -0.05),
      backingHex: '#2a1216',
      teethHex: '#e6ded0',
      preserveMustache: false,
    },
    overlays: {
      cheekFlush01: 0.0,
      cheekFlushHex: '#d94848',
      cheekBounds: {
        L: {
          min: voxelToHeadLocal(CX - 7, 163, EYE_Z_CORNEA - 0.5),
          max: voxelToHeadLocal(CX - 2, 165.5, EYE_Z_CORNEA + 1.5),
        },
        R: {
          min: voxelToHeadLocal(CX + 2, 163, EYE_Z_CORNEA - 0.5),
          max: voxelToHeadLocal(CX + 7, 165.5, EYE_Z_CORNEA + 1.5),
        },
      },
      eyeGlow01: 0.28,
      eyeGlowHex: '#ffc83d',
    },
  },
});

const _LEGACY_MOTION_FIT = Object.freeze({
  preset: 'humanoid',
  archetype: 'agile_biped',
  statureMeters: 1.79,
  strideMeters: 0.72,
  contacts: Object.freeze({
    L: Object.freeze({ bone: 'foot.L', planeY: 0, offset: Object.freeze([-0.085, 0, 0.02]) }),
    R: Object.freeze({ bone: 'foot.R', planeY: 0, offset: Object.freeze([0.085, 0, 0.02]) }),
  }),
});

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'humanoid',
  archetype: 'agile_biped',
  intelligenceTier: 'High',
  dignityTier: 'MischievousSocial',
});

const _LEGACY_BODY_MASK = Object.freeze({
  HEAD: Object.freeze({ region: 'HEAD', protected: true, coveredByBase: false }),
  NECK: Object.freeze({ region: 'NECK', protected: true, coveredByBase: false }),
  CHEST: Object.freeze({ region: 'CHEST', protected: false, coveredByBase: true }),
  BACK: Object.freeze({ region: 'BACK', protected: false, coveredByBase: true }),
  ABDOMEN: Object.freeze({ region: 'ABDOMEN', protected: false, coveredByBase: true }),
  PELVIS: Object.freeze({ region: 'PELVIS', protected: false, coveredByBase: true }),
  UPPER_ARM_L: Object.freeze({ region: 'UPPER_ARM_L', protected: false, coveredByBase: true }),
  UPPER_ARM_R: Object.freeze({ region: 'UPPER_ARM_R', protected: false, coveredByBase: true }),
  FOREARM_L: Object.freeze({ region: 'FOREARM_L', protected: false, coveredByBase: false }),
  FOREARM_R: Object.freeze({ region: 'FOREARM_R', protected: false, coveredByBase: false }),
  HAND_L: Object.freeze({ region: 'HAND_L', protected: true, coveredByBase: false }),
  HAND_R: Object.freeze({ region: 'HAND_R', protected: true, coveredByBase: false }),
  THIGH_L: Object.freeze({ region: 'THIGH_L', protected: false, coveredByBase: true }),
  THIGH_R: Object.freeze({ region: 'THIGH_R', protected: false, coveredByBase: true }),
  SHIN_L: Object.freeze({ region: 'SHIN_L', protected: false, coveredByBase: true }),
  SHIN_R: Object.freeze({ region: 'SHIN_R', protected: false, coveredByBase: true }),
  FOOT_L: Object.freeze({ region: 'FOOT_L', protected: false, coveredByBase: true }),
  FOOT_R: Object.freeze({ region: 'FOOT_R', protected: false, coveredByBase: true }),
});

function fillEllipseSlice(grid, cx, y, cz, rx, rz, color, matKey) {
  const x0 = Math.floor(cx - rx);
  const x1 = Math.ceil(cx + rx);
  const z0 = Math.floor(cz - rz);
  const z1 = Math.ceil(cz + rz);
  for (let x = x0; x <= x1; x += 1) {
    const nx = (x - cx) / Math.max(0.5, rx);
    for (let z = z0; z <= z1; z += 1) {
      const nz = (z - cz) / Math.max(0.5, rz);
      if (nx * nx + nz * nz <= 1.0) {
        grid.set(x, y, z, color, matKey);
      }
    }
  }
}

function sculptEye4x2(grid, x0, y0, corneaZ, open01) {
  // Clear 1v-recessed front aperture so face skin never occludes the 4x2 cornea
  grid.clearBox(x0, y0, corneaZ + 1, x0 + 3, y0 + 1, corneaZ + 3);

  // Solid dark backing behind corneaZ (recessDepthV = 1, zero hollow pit)
  for (let ix = 0; ix < 4; ix += 1) {
    for (let iy = 0; iy < 2; iy += 1) {
      grid.set(x0 + ix, y0 + iy, corneaZ - 1, PALETTE.eyeBacking, 'eye_backing');
    }
  }

  // Cornea 4x2 grid (ix=0,3 warm ivory sclera; ix=1 top pupil / bottom shaded iris; ix=2 top glint / bottom bright iris)
  const cells = [
    [PALETTE.eyeSclera, PALETTE.irisShade, PALETTE.irisBright, PALETTE.eyeSclera], // bottom row iy=0
    [PALETTE.eyeSclera, PALETTE.eyePupil, PALETTE.eyeGlint, PALETTE.eyeSclera],   // top row iy=1
  ];
  for (let iy = 0; iy < 2; iy += 1) {
    for (let ix = 0; ix < 4; ix += 1) {
      grid.set(x0 + ix, y0 + iy, corneaZ, cells[iy][ix], 'eye_cornea');
    }
  }

  // Flush eyelid_skin upper/lower lids + outer wing lash
  const isLeft = x0 < CX;
  const wingX = isLeft ? x0 - 1 : x0 + 4;
  for (let ix = 0; ix < 4; ix += 1) {
    grid.set(x0 + ix, y0 + 2, corneaZ + 1, PALETTE.eyelid, 'eyelid_skin');
    grid.set(x0 + ix, y0 - 1, corneaZ + 1, PALETTE.eyelid, 'eyelid_skin');
  }
  grid.set(wingX, y0 + 1, corneaZ + 1, PALETTE.hair, 'eyelid_skin');
  grid.set(wingX, y0 + 2, corneaZ + 1, PALETTE.hair, 'eyelid_skin');

  // Shutter blink overlay (open01: 1.0 open, 0.5 half, 0.0 closed with zero iris bleed)
  const coverRows = open01 < 0.25 ? 2 : open01 < 0.75 ? 1 : 0;
  for (let r = 0; r < coverRows; r += 1) {
    const sy = y0 + 1 - r;
    for (let ix = 0; ix < 4; ix += 1) {
      const col = r === 1 ? PALETTE.hair : PALETTE.eyelid;
      grid.set(x0 + ix, sy, corneaZ, col, 'eyelid_skin');
      grid.set(x0 + ix, sy, corneaZ + 1, col, 'eyelid_skin');
    }
  }
}

function sculptGrid(options = {}) {
  const open01 = typeof options.open01 === 'number' ? Math.max(0, Math.min(1, options.open01)) : 1.0;
  const grid = new VoxelCraftGrid(GRID_X, GRID_Y, GRID_Z, {
    voxelSizeMeters: VOXEL_M,
    materialKeys: [...MATERIAL_KEYS],
  });

  // 1. Boots & feet grounded flush at y = 0 (no welded heavy armor)
  for (const side of [-1, 1]) {
    const fx = CX + side * 8;
    for (let y = 0; y <= FOOT_TOP_Y; y += 1) {
      const frontLen = y <= 3 ? 11 : y <= 6 ? 8 : 6;
      const backLen = y <= 3 ? 6 : 5;
      const rx = y <= 3 ? 4.4 : 3.9;
      for (let z = CZ - backLen; z <= CZ + frontLen; z += 1) {
        const zNorm = (z - (CZ + 2)) / (y <= 3 ? 8.5 : 6.0);
        if (Math.abs(zNorm) > 1.0) continue;
        const w = Math.round(rx * Math.sqrt(Math.max(0.05, 1.0 - zNorm * zNorm)));
        const col = y === 0 ? 0x101014 : y === FOOT_TOP_Y ? PALETTE.attireSecondary : PALETTE.boot;
        grid.box(fx - w, y, z, fx + w, y, z, col, 'boot_leather');
      }
    }
  }

  // 2. Fitted trousers (shins & thighs)
  for (const side of [-1, 1]) {
    const lx = CX + side * 8;
    for (let y = FOOT_TOP_Y + 1; y <= SHIN_TOP_Y; y += 1) {
      const t = (y - FOOT_TOP_Y) / (SHIN_TOP_Y - FOOT_TOP_Y);
      const rx = 3.8 + t * 1.4;
      const rz = 4.2 + t * 1.3;
      const col = y % 12 === 0 ? PALETTE.trouserDark : PALETTE.trouser;
      fillEllipseSlice(grid, lx, y, CZ, rx, rz, col, 'cloth_primary');
    }
    for (let y = SHIN_TOP_Y + 1; y <= THIGH_TOP_Y; y += 1) {
      const t = (y - SHIN_TOP_Y) / (THIGH_TOP_Y - SHIN_TOP_Y);
      const shiftX = lx - side * t * 1.6;
      const rx = 5.2 + t * 2.1;
      const rz = 5.5 + t * 2.2;
      fillEllipseSlice(grid, shiftX, y, CZ, rx, rz, PALETTE.trouser, 'cloth_primary');
    }
  }

  // 3. Pelvis & slender tiefling tail (connected cleanly to pelvis)
  for (let y = THIGH_TOP_Y - 1; y <= PELVIS_TOP_Y; y += 1) {
    const t = (y - THIGH_TOP_Y) / Math.max(1, PELVIS_TOP_Y - THIGH_TOP_Y);
    const rx = 14.5 + (1 - t) * 1.2;
    const rz = 9.0 + (1 - t) * 0.8;
    const col = y >= PELVIS_TOP_Y - 2 ? PALETTE.belt : PALETTE.trouserDark;
    fillEllipseSlice(grid, CX, y, CZ, rx, rz, col, y >= PELVIS_TOP_Y - 2 ? 'leather_fitted' : 'cloth_primary');
  }
  // Belt buckle front accent
  grid.box(CX - 2, PELVIS_TOP_Y - 2, CZ + 8, CX + 2, PELVIS_TOP_Y, CZ + 10, PALETTE.attireSecondary, 'metal_accent');

  // Slender curving tail extending backward from pelvis
  for (let i = 0; i <= 40; i += 1) {
    const s = i / 40;
    const tx = CX + Math.round(Math.sin(s * Math.PI * 1.35) * 7);
    const ty = PELVIS_TOP_Y - 6 - Math.round(Math.sin(s * Math.PI * 0.85) * 16) + Math.round(s * s * 22);
    const tz = CZ - 8 - Math.round(s * 30);
    const r = Math.max(1.0, 2.3 * (1 - s * 0.55));
    const col = s > 0.85 ? PALETTE.skinShadow : PALETTE.skin;
    fillEllipseSlice(grid, tx, ty, tz, r, r, col, 'tail_skin');
    if (ty > 0 && ty < GRID_Y - 1) {
      fillEllipseSlice(grid, tx, ty + 1, tz, Math.max(0.8, r - 0.3), Math.max(0.8, r - 0.3), col, 'tail_skin');
    }
  }
  // Spade tail tip
  const tipX = CX + Math.round(Math.sin(Math.PI * 1.35) * 7);
  const tipY = PELVIS_TOP_Y - 6 - Math.round(Math.sin(Math.PI * 0.85) * 16) + 22;
  const tipZ = CZ - 38;
  grid.box(tipX - 2, tipY - 1, tipZ - 2, tipX + 2, tipY + 2, tipZ, PALETTE.skinShadow, 'tail_skin');
  grid.box(tipX - 1, tipY, tipZ - 4, tipX + 1, tipY + 1, tipZ - 2, PALETTE.hornTip, 'tail_skin');

  // 4. Fitted under-tunic torso (spine + chest, no heavy capes or pauldrons)
  for (let y = PELVIS_TOP_Y + 1; y <= SPINE_TOP_Y; y += 1) {
    const t = (y - PELVIS_TOP_Y) / (SPINE_TOP_Y - PELVIS_TOP_Y);
    const rx = 14.2 + t * 2.2;
    const rz = 8.8 + t * 1.6;
    fillEllipseSlice(grid, CX, y, CZ, rx, rz, PALETTE.attirePrimary, 'cloth_primary');
  }
  for (let y = SPINE_TOP_Y + 1; y <= CHEST_TOP_Y; y += 1) {
    const t = (y - SPINE_TOP_Y) / (CHEST_TOP_Y - SPINE_TOP_Y);
    const rx = 16.4 + Math.sin(t * Math.PI * 0.72) * 3.8;
    const rz = 10.4 + Math.sin(t * Math.PI * 0.75) * 1.5;
    const isTrim = y === CHEST_TOP_Y || y === SPINE_TOP_Y + 1;
    fillEllipseSlice(grid, CX, y, CZ, rx, rz, isTrim ? PALETTE.attireSecondary : PALETTE.attirePrimary, isTrim ? 'cloth_trim' : 'cloth_primary');
  }
  // Center tunic seam accent
  grid.box(CX - 1, PELVIS_TOP_Y + 2, CZ + 10, CX + 1, CHEST_TOP_Y - 1, CZ + 12, PALETTE.attireSecondary, 'cloth_trim');
  grid.box(CX - 2, CHEST_TOP_Y - 2, CZ + 11, CX + 2, CHEST_TOP_Y, CZ + 12, PALETTE.attirePrimaryDark, 'cloth_primary');

  // 5. Fitted arms & sculpted hands
  for (const side of [-1, 1]) {
    // Upper arm (fitted sleeve)
    for (let y = 118; y <= 146; y += 1) {
      const t = (y - 118) / 28;
      const ax = CX + side * (22.5 - t * 2.2);
      const r = 3.8 + t * 0.9;
      fillEllipseSlice(grid, ax, y, CZ, r, r + 0.3, PALETTE.attirePrimary, 'cloth_primary');
    }
    // Wrist trim cuff
    fillEllipseSlice(grid, CX + side * 22.5, 117, CZ, 4.0, 4.0, PALETTE.attireSecondary, 'cloth_trim');
    // Forearm (exposed living skin)
    for (let y = 92; y <= 116; y += 1) {
      const t = (y - 92) / 24;
      const ax = CX + side * (23.2 - t * 0.7);
      const r = 3.0 + t * 0.8;
      fillEllipseSlice(grid, ax, y, CZ, r, r + 0.2, PALETTE.skin, 'skin_living');
    }
    // Sculpted hand & thumb
    const hx = CX + side * 23;
    grid.box(hx - 2, 81, CZ - 2, hx + 2, 91, CZ + 2, PALETTE.skin, 'skin_living');
    grid.box(hx - 2, 76, CZ - 1, hx + 2, 80, CZ + 2, PALETTE.skinShadow, 'skin_living');
    grid.box(hx - side * 3, 84, CZ + 1, hx - side * 2, 88, CZ + 3, PALETTE.skinLight, 'skin_living');
  }

  // 6. Neck column (living skin)
  for (let y = CHEST_TOP_Y + 1; y <= NECK_TOP_Y; y += 1) {
    fillEllipseSlice(grid, CX, y, CZ, 5.4, 5.0, PALETTE.skinShadow, 'skin_living');
  }

  // 7. Rev C3 Non-Skull Dual-Exponent Head (expFront = 3.6 across midface/cheeks, expBack = 2.05)
  const headH = HEAD_TOP_Y - HEAD_BOT_Y;
  for (let y = HEAD_BOT_Y; y <= HEAD_TOP_Y; y += 1) {
    const t = (y - HEAD_BOT_Y) / headH; // 0 = chin, 1 = crown
    let rx = 8.4;
    let rzFront = 9.0;
    let rzBack = 9.6;

    if (t < 0.16) {
      const u = t / 0.16;
      rx = 4.6 + u * 3.8;
      rzFront = 5.4 + u * 3.6;
      rzBack = 5.8 + u * 3.4;
    } else if (t < 0.60) {
      const u = (t - 0.16) / 0.44;
      rx = 8.4 + Math.sin(u * Math.PI * 0.65) * 1.1;
      rzFront = 9.2 + Math.sin(u * Math.PI * 0.5) * 0.4;
      rzBack = 9.4 + Math.sin(u * Math.PI * 0.5) * 0.8;
    } else {
      const u = (t - 0.60) / 0.40;
      const dome = Math.sqrt(Math.max(0.06, 1.0 - u * u * 0.92));
      rx = 9.4 * dome;
      rzFront = 9.4 * dome;
      rzBack = 10.2 * dome;
    }

    const expFront = (t >= 0.16 && t < 0.60) ? 3.6 : 2.4;
    const expBack = 2.05;

    for (let x = CX - 11; x <= CX + 11; x += 1) {
      const dx = Math.abs(x - CX) / Math.max(1, rx);
      if (dx > 1.05) continue;
      for (let z = CZ - 12; z <= CZ + 11; z += 1) {
        const dzRaw = z - CZ;
        const isFront = dzRaw >= 0;
        const rz = isFront ? rzFront : rzBack;
        const dz = Math.abs(dzRaw) / Math.max(1, rz);
        const exp = isFront ? expFront : expBack;
        const dist = Math.pow(dx, exp) + Math.pow(dz, exp);
        if (dist <= 1.0) {
          const isHair = (t >= 0.78) || (dzRaw < -2 && t >= 0.35) || (Math.abs(x - CX) >= rx - 1.2 && t >= 0.62);
          const mat = isHair ? 'hair_matte' : 'skin_living';
          const col = isHair ? ((y + x) % 5 === 0 ? PALETTE.hairHighlight : PALETTE.hair) : (dzRaw > 4 && t > 0.25 && t < 0.62 ? PALETTE.skinLight : PALETTE.skin);
          grid.set(x, y, z, col, mat);
        }
      }
    }
  }

  // Smooth gentle nasal bridge (NO dark nose holes)
  grid.box(CX - 1, 164, CZ + 9, CX + 1, 168, CZ + 10, PALETTE.skinLight, 'skin_living');
  grid.set(CX, 164, CZ + 11, PALETTE.skin, 'skin_living');
  grid.set(CX - 1, 164, CZ + 10, PALETTE.skin, 'skin_living');
  grid.set(CX + 1, 164, CZ + 10, PALETTE.skin, 'skin_living');

  // Subtle closed neutral mouth (flush)
  grid.box(CX - 2, 161, EYE_Z_CORNEA + 1, CX + 2, 161, EYE_Z_CORNEA + 1, PALETTE.lip, 'lip_tint');

  // Crisp 4x2 RPG Voxel Eyes (recessDepthV = 1)
  sculptEye4x2(grid, EYE_L_X0, EYE_ROW_BOT, EYE_Z_CORNEA, open01);
  sculptEye4x2(grid, EYE_R_X0, EYE_ROW_BOT, EYE_Z_CORNEA, open01);

  // Clean brows (adjacent |dy| <= 1)
  grid.box(EYE_L_X0 - 1, EYE_ROW_BOT + 3, EYE_Z_CORNEA + 1, EYE_L_X0 + 3, EYE_ROW_BOT + 3, EYE_Z_CORNEA + 1, PALETTE.hair, 'brow_hair');
  grid.box(EYE_R_X0, EYE_ROW_BOT + 3, EYE_Z_CORNEA + 1, EYE_R_X0 + 4, EYE_ROW_BOT + 3, EYE_Z_CORNEA + 1, PALETTE.hair, 'brow_hair');

  // Pointed tiefling / elf-long ears
  for (const side of [-1, 1]) {
    for (let i = 0; i < 6; i += 1) {
      const ex = CX + side * (9 + i);
      const ey = 166 + Math.floor(i * 0.65);
      const ez = CZ - Math.floor(i * 0.55);
      const h = Math.max(1, 3 - Math.floor(i * 0.45));
      grid.box(ex, ey, ez - 1, ex, ey + h - 1, ez + 1, i > 3 ? PALETTE.skinShadow : PALETTE.skin, 'skin_living');
    }
  }

  // Swept curved obsidian tiefling horns with ember tips
  for (const side of [-1, 1]) {
    for (let i = 0; i <= 26; i += 1) {
      const s = i / 26;
      const hx = CX + side * (4.8 + s * 9.5 + Math.sin(s * Math.PI) * 1.8);
      const hy = 174 + Math.round(s * 14 + Math.sin(s * Math.PI * 0.8) * 6);
      const hz = CZ + 5 - Math.round(s * 22);
      const r = Math.max(0.9, 2.3 * (1 - s * 0.58));
      const col = i % 4 === 0 && s < 0.7 ? PALETTE.hornMid : s > 0.82 ? PALETTE.hornTip : PALETTE.hornBase;
      fillEllipseSlice(grid, hx, hy, hz, r, r, col, 'horn_obsidian');
      fillEllipseSlice(grid, hx, hy + 1, hz, Math.max(0.8, r - 0.3), Math.max(0.8, r - 0.3), col, 'horn_obsidian');
    }
  }

  // Swept hair bangs framing forehead
  for (let x = CX - 8; x <= CX + 8; x += 1) {
    if (Math.abs(x - CX) <= 2) continue;
    const drop = Math.abs(x - CX) >= 6 ? 6 : 3;
    grid.box(x, HEAD_TOP_Y - 1 - drop, CZ + 6, x, HEAD_TOP_Y - 1, CZ + 9, PALETTE.hair, 'hair_matte');
  }

  grid.pruneFloatingVoxels();
  return grid;
}

function _legacy_buildVisual(ctx = {}) {
  const lodLevel = Number.isInteger(ctx.lod) ? ctx.lod : Number.isInteger(ctx.lodLevel) ? ctx.lodLevel : 0;
  const open01 = typeof ctx.open01 === 'number' ? ctx.open01 : typeof ctx.eyeOpen01 === 'number' ? ctx.eyeOpen01 : 1.0;
  const grid = sculptGrid({ open01 });
  ctx?.inspectGrid?.(grid, 'root');
  const handle = buildCraftAssetHandle(ASSET_ID, grid, {
    lodLevel,
    pivotOrigin: 'feet_bottom_center',
  });
  handle.eyeSockets = _LEGACY_EYE_SOCKETS;
  handle.expressionSpec = _LEGACY_EXPRESSION_SPEC;
  handle.motionFit = _LEGACY_MOTION_FIT;
  handle.speciesTaxonomy = SPECIES_TAXONOMY;
  handle.bodyMask = _LEGACY_BODY_MASK;
  handle.bones = _LEGACY_BONES;
  handle.sockets = _LEGACY_SOCKETS;
  return handle;
}

const _LEGACY_ASSET_ENTRY = Object.freeze({
  id: ASSET_ID,
  packId: PACK_ID,
  meta: ASSET_META,
  eyeSockets: _LEGACY_EYE_SOCKETS,
  expressionSpec: _LEGACY_EXPRESSION_SPEC,
  motionFit: _LEGACY_MOTION_FIT,
  speciesTaxonomy: SPECIES_TAXONOMY,
  bodyMask: _LEGACY_BODY_MASK,
  bones: _LEGACY_BONES,
  sockets: _LEGACY_SOCKETS,
  buildVisual,
});

const _LEGACY_ENTRIES = Object.freeze([_LEGACY_ASSET_ENTRY]);

// === Wave-13B Universal 0.010m Modular V2 Upgrade (WP-AC19 Contract) ===
import {
  HUMANOID_MATERIAL_KEYS as _MOD_MATERIAL_KEYS,
  VOXEL_SIZE_METERS as _MOD_VOXEL_SIZE_METERS,
  assembleModularRace,
  createModularRaceContracts,
  createStyleVariants,
} from '../modular_parts/_modular_race_runtime.js';
import { sculptTieflingTailAndAccents } from '../modular_parts/tiefling_parts.js';

export const VOXEL_SIZE_METERS = _MOD_VOXEL_SIZE_METERS;

const _MOD_RACE_SPEC = Object.freeze({
  assetId: 'c2_rc_race_cinder_tiefling',
  shortId: 'cinder_tiefling',
  name: 'Cinder Crown Flameblood Tiefling',
  statureMeters: 1.76,
  hasCrownHeadwear: false,
  extraHeadroomM: 0.36,
  speciesTaxonomy: SPECIES_TAXONOMY,
  sculptSpeciesParts: (brush, lm, o) => sculptTieflingTailAndAccents(brush, lm, { ...o, emberHex: 0xff7b29 }),
  defaults: Object.freeze({
    buildId: 'standard',
    facePresetId: 'steppe_heroic_01',
    hairstyleId: 'high_ponytail_02',
    eyebrowId: 'stern_angled_04',
    beardId: 'none',
    earHornAttachmentId: 'tiefling_swept_horns_01',
    tattooScarId: 'none',
    eyePupilStyle: 'vertical_slit',
    skinToneHex: 0x9b2c2c,
    hairColorHex: 0x1e1620,
    eyeIrisHex: 0xff7b29,
    underTunicMainHex: 0x2d1e24,
    underTunicShadeHex: 0x1c1216,
    underTunicTrimHex: 0xd97706,
    trouserMainHex: 0x231a24,
    trouserShadeHex: 0x151016,
    bootHex: 0x3b1d1e,
  }),
});

const _MOD_CONTRACTS = createModularRaceContracts({
  assetId: ASSET_ID,
  facePresetId: 'steppe_heroic_01',
  statureMeters: 1.76,
  irisHex: '#ff7b29',
  eyelidHex: '#5c1a1a',
  pupilStyle: 'vertical_slit',
  archetype: 'agile_biped',
});

export const EYE_SOCKETS = _MOD_CONTRACTS.eyeSockets;
export const EXPRESSION_SPEC = _MOD_CONTRACTS.expressionSpec;
export const BONES = _MOD_CONTRACTS.bones;
export const SOCKETS = _MOD_CONTRACTS.sockets;
export const EXTENSION_ANCHORS = _MOD_CONTRACTS.extensionAnchors;
export const BODY_MASK = _MOD_CONTRACTS.bodyMask;
export const MOTION_FIT = _MOD_CONTRACTS.motionFit;

export function buildVisual(ctx = {}) {
  return assembleModularRace(_MOD_RACE_SPEC, _legacy_buildVisual, ctx);
}

export const STYLE_VARIANTS = createStyleVariants(_MOD_RACE_SPEC, buildVisual);

export const ASSET_ENTRY = Object.freeze({
  id: ASSET_ID,
  packId: PACK_ID,
  meta: Object.freeze({
    ...ASSET_META,
    voxelSizeMeters: VOXEL_SIZE_METERS,
    statureMeters: 1.76,
    revision: 'Rev C3 Modular V2',
    hasWeldedGear: false,
    modularV2: true,
    speciesTaxonomy: SPECIES_TAXONOMY,
  }),
  eyeSockets: EYE_SOCKETS,
  expressionSpec: EXPRESSION_SPEC,
  motionFit: MOTION_FIT,
  speciesTaxonomy: SPECIES_TAXONOMY,
  bodyMask: BODY_MASK,
  bones: BONES,
  sockets: SOCKETS,
  extensionAnchors: EXTENSION_ANCHORS,
  styleVariants: STYLE_VARIANTS,
  materialKeys: _MOD_MATERIAL_KEYS,
  buildVisual,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
