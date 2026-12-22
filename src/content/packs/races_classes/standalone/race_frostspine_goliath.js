/**
 * @file src/content/packs/races_classes/standalone/race_frostspine_goliath.js
 * Standalone Tier C (0.010m) Rev C3 playable race module:
 * Frostspine Peak Goliath (`c2_rc_race_frostspine_goliath`, ref `c7_face_ridgeborn`).
 *
 * Pure JS, zero `three` imports, zero top-level build calls, zero middot, zero emoji.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import {
  createDefaultHumanoidExpressionSpec,
} from '../../shared/FacialExpressionContract.js';

export const ASSET_ID = 'c2_rc_race_frostspine_goliath';
export const PACK_ID = 'pack_c2_races_classes_builds';
export const REF_FACE_ID = 'c7_face_ridgeborn';

const VOXEL_M = 0.010;

// Slot-aligned material table so packed high-byte IDs match Rev C3 channels:
// ID 30 -> eye_cornea, ID 31 -> eyelid_skin, ID 32 -> skin_living
const MATERIAL_KEYS = Object.freeze([
  'matte_voxel',          // 1
  'cloth_primary',        // 2
  'cloth_trim',           // 3
  'leather_fitted',       // 4
  'boot_leather',         // 5
  'lithic_mark',          // 6
  'hair_matte',           // 7
  'metal_accent',         // 8
  'brow_ridge',           // 9
  'lip_tint',             // 10
  'eye_backing',          // 11
  'mat_slot_12', 'mat_slot_13', 'mat_slot_14', 'mat_slot_15', 'mat_slot_16',
  'mat_slot_17', 'mat_slot_18', 'mat_slot_19', 'mat_slot_20',
  'mat_slot_21', 'mat_slot_22', 'mat_slot_23', 'mat_slot_24',
  'mat_slot_25', 'mat_slot_26', 'mat_slot_27', 'mat_slot_28',
  'mat_slot_29',
  'eye_cornea',           // 30
  'eyelid_skin',          // 31
  'skin_living',          // 32
]);

const PALETTE = Object.freeze({
  skin: 0x94a3b8,
  skinLight: shadeColorHex(0x94a3b8, 1.10, 0.02),
  skinShadow: shadeColorHex(0x94a3b8, 0.78, -0.05),
  lithicDark: 0x475569,
  lithicIce: 0xcbd5e1,
  eyelid: 0x7a889c,
  hair: 0x334155,
  eyeSclera: 0xe4ded3,
  eyePupil: 0x131720,
  eyeGlint: 0xd0efff,
  irisBright: 0x7dd3fc,
  irisShade: 0x38bdf8,
  eyeBacking: 0x161b24,
  lip: 0x6b7788,
  attirePrimary: 0x475569,
  attirePrimaryDark: shadeColorHex(0x475569, 0.78, -0.04),
  attireSecondary: 0xe2e8f0,
  trouser: 0x334155,
  trouserDark: shadeColorHex(0x334155, 0.78, -0.04),
  boot: 0x1e293b,
  belt: 0x293548,
});

// Grid dimensions: 88 x 226 x 60 at 0.010m (~2.15m tall broad-shouldered goliath)
const GRID_X = 88;
const GRID_Y = 226;
const GRID_Z = 60;
const CX = 44;
const CZ = 30;

const FOOT_TOP_Y = 11;
const SHIN_TOP_Y = 58;
const THIGH_TOP_Y = 106;
const PELVIS_TOP_Y = 123;
const SPINE_TOP_Y = 148;
const CHEST_TOP_Y = 180;
const NECK_TOP_Y = 189;
const HEAD_PIVOT_Y = 189; // 1.89m
const HEAD_BOT_Y = 189;
const HEAD_TOP_Y = 215; // 2.15m crown
const EYE_ROW_BOT = 200;
const EYE_Z_CORNEA = CZ + 9; // face plane at CZ + 10 (recessDepthV = 1)
const EYE_L_X0 = CX - 6;
const EYE_R_X0 = CX + 2;

export const ASSET_META = Object.freeze({
  id: ASSET_ID,
  packId: PACK_ID,
  refFaceId: REF_FACE_ID,
  category: 'playable_race',
  name: 'Frostspine Peak Goliath',
  tier: 'C',
  revision: 'Rev C3',
  voxelSizeMeters: VOXEL_M,
  statureMeters: 2.15,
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
    center: Object.freeze([-0.050, 2.010, 0.090]),
    bounds: Object.freeze({
      min: Object.freeze([-0.060, 2.000, 0.090]),
      max: Object.freeze([-0.040, 2.020, 0.090]),
      minX: -0.060,
      maxX: -0.040,
      minY: 2.000,
      maxY: 2.020,
      minZ: 0.090,
      maxZ: 0.090,
    }),
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    facing: Object.freeze([0, 0, 1]),
    recessDepthV: 1,
    widthV: 4,
    heightV: 2,
    center: Object.freeze([0.055, 2.010, 0.090]),
    bounds: Object.freeze({
      min: Object.freeze([0.050, 2.000, 0.090]),
      max: Object.freeze([0.060, 2.020, 0.090]),
      minX: 0.050,
      maxX: 0.060,
      minY: 2.000,
      maxY: 2.020,
      minZ: 0.090,
      maxZ: 0.090,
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
      lashHex: '#2c3748',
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
          reliefZ: 1,
          hex: '#334155',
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
          reliefZ: 1,
          hex: '#334155',
          raiseV: 0,
          tiltDeg: 4,
        },
      ],
    },
    mouth: {
      bone: 'head',
      anchor: voxelToHeadLocal(CX, 194.5, EYE_Z_CORNEA + 1),
      bounds: {
        min: voxelToHeadLocal(CX - 3, 193.5, EYE_Z_CORNEA + 0.2),
        max: voxelToHeadLocal(CX + 3, 195.5, EYE_Z_CORNEA + 1.5),
      },
      defaultPose: 'neutral',
      lipHex: PALETTE.lip,
      lipCornerHex: '#4f5c6e',
      backingHex: '#1f2630',
      teethHex: '#e4e8ec',
      preserveMustache: false,
    },
    overlays: {
      cheekFlush01: 0.0,
      cheekFlushHex: '#7d8fa8',
      cheekBounds: {
        L: {
          min: voxelToHeadLocal(CX - 7, 196, EYE_Z_CORNEA - 0.5),
          max: voxelToHeadLocal(CX - 2, 199, EYE_Z_CORNEA + 1.5),
        },
        R: {
          min: voxelToHeadLocal(CX + 2, 196, EYE_Z_CORNEA - 0.5),
          max: voxelToHeadLocal(CX + 7, 199, EYE_Z_CORNEA + 1.5),
        },
      },
      eyeGlow01: 0.24,
      eyeGlowHex: '#7dd3fc',
    },
  },
});

const _LEGACY_MOTION_FIT = Object.freeze({
  preset: 'humanoid',
  archetype: 'agile_biped',
  statureMeters: 2.15,
  strideMeters: 0.86,
  contacts: Object.freeze({
    L: Object.freeze({ bone: 'foot.L', planeY: 0, offset: Object.freeze([-0.105, 0, 0.02]) }),
    R: Object.freeze({ bone: 'foot.R', planeY: 0, offset: Object.freeze([0.105, 0, 0.02]) }),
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

  for (let ix = 0; ix < 4; ix += 1) {
    for (let iy = 0; iy < 2; iy += 1) {
      grid.set(x0 + ix, y0 + iy, corneaZ - 1, PALETTE.eyeBacking, 'eye_backing');
    }
  }

  const cells = [
    [PALETTE.eyeSclera, PALETTE.irisShade, PALETTE.irisBright, PALETTE.eyeSclera],
    [PALETTE.eyeSclera, PALETTE.eyePupil, PALETTE.eyeGlint, PALETTE.eyeSclera],
  ];
  for (let iy = 0; iy < 2; iy += 1) {
    for (let ix = 0; ix < 4; ix += 1) {
      grid.set(x0 + ix, y0 + iy, corneaZ, cells[iy][ix], 'eye_cornea');
    }
  }

  const isLeft = x0 < CX;
  const wingX = isLeft ? x0 - 1 : x0 + 4;
  for (let ix = 0; ix < 4; ix += 1) {
    grid.set(x0 + ix, y0 + 2, corneaZ + 1, PALETTE.eyelid, 'eyelid_skin');
    grid.set(x0 + ix, y0 - 1, corneaZ + 1, PALETTE.eyelid, 'eyelid_skin');
  }
  grid.set(wingX, y0 + 1, corneaZ + 1, PALETTE.hair, 'eyelid_skin');
  grid.set(wingX, y0 + 2, corneaZ + 1, PALETTE.hair, 'eyelid_skin');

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

  // 1. Massive boots grounded flush at y = 0
  for (const side of [-1, 1]) {
    const fx = CX + side * 10;
    for (let y = 0; y <= FOOT_TOP_Y; y += 1) {
      const frontLen = y <= 3 ? 13 : y <= 7 ? 10 : 7;
      const backLen = y <= 3 ? 7 : 5;
      const rx = y <= 3 ? 5.6 : 4.9;
      for (let z = CZ - backLen; z <= CZ + frontLen; z += 1) {
        const zNorm = (z - (CZ + 2)) / (y <= 3 ? 10.0 : 6.8);
        if (Math.abs(zNorm) > 1.0) continue;
        const w = Math.round(rx * Math.sqrt(Math.max(0.05, 1.0 - zNorm * zNorm)));
        const col = y === 0 ? 0x111827 : y === FOOT_TOP_Y ? PALETTE.attireSecondary : PALETTE.boot;
        grid.box(fx - w, y, z, fx + w, y, z, col, 'boot_leather');
      }
    }
  }

  // 2. Fitted trousers (tall goliath legs)
  for (const side of [-1, 1]) {
    const lx = CX + side * 10;
    for (let y = FOOT_TOP_Y + 1; y <= SHIN_TOP_Y; y += 1) {
      const t = (y - FOOT_TOP_Y) / (SHIN_TOP_Y - FOOT_TOP_Y);
      const rx = 5.0 + t * 1.8;
      const rz = 5.3 + t * 1.7;
      fillEllipseSlice(grid, lx, y, CZ, rx, rz, y % 14 === 0 ? PALETTE.trouserDark : PALETTE.trouser, 'cloth_primary');
    }
    for (let y = SHIN_TOP_Y + 1; y <= THIGH_TOP_Y; y += 1) {
      const t = (y - SHIN_TOP_Y) / (THIGH_TOP_Y - SHIN_TOP_Y);
      const shiftX = lx - side * t * 1.8;
      const rx = 6.8 + t * 2.4;
      const rz = 7.0 + t * 2.4;
      fillEllipseSlice(grid, shiftX, y, CZ, rx, rz, PALETTE.trouser, 'cloth_primary');
    }
  }

  // 3. Broad pelvis & belt
  for (let y = THIGH_TOP_Y - 1; y <= PELVIS_TOP_Y; y += 1) {
    const t = (y - THIGH_TOP_Y) / Math.max(1, PELVIS_TOP_Y - THIGH_TOP_Y);
    const rx = 18.8 + (1 - t) * 1.5;
    const rz = 11.8 + (1 - t) * 0.8;
    const isBelt = y >= PELVIS_TOP_Y - 3;
    fillEllipseSlice(grid, CX, y, CZ, rx, rz, isBelt ? PALETTE.belt : PALETTE.trouserDark, isBelt ? 'leather_fitted' : 'cloth_primary');
  }
  grid.box(CX - 3, PELVIS_TOP_Y - 3, CZ + 11, CX + 3, PELVIS_TOP_Y, CZ + 13, PALETTE.attireSecondary, 'metal_accent');

  // 4. Broad-shouldered fitted under-tunic torso
  for (let y = PELVIS_TOP_Y + 1; y <= SPINE_TOP_Y; y += 1) {
    const t = (y - PELVIS_TOP_Y) / (SPINE_TOP_Y - PELVIS_TOP_Y);
    const rx = 18.5 + t * 3.4;
    const rz = 11.6 + t * 2.2;
    fillEllipseSlice(grid, CX, y, CZ, rx, rz, PALETTE.attirePrimary, 'cloth_primary');
  }
  for (let y = SPINE_TOP_Y + 1; y <= CHEST_TOP_Y; y += 1) {
    const t = (y - SPINE_TOP_Y) / (CHEST_TOP_Y - SPINE_TOP_Y);
    const rx = 21.8 + Math.sin(t * Math.PI * 0.72) * 5.2;
    const rz = 13.8 + Math.sin(t * Math.PI * 0.75) * 1.9;
    const isTrim = y === CHEST_TOP_Y || y === SPINE_TOP_Y + 1;
    fillEllipseSlice(grid, CX, y, CZ, rx, rz, isTrim ? PALETTE.attireSecondary : PALETTE.attirePrimary, isTrim ? 'cloth_trim' : 'cloth_primary');
  }
  // Frost-white vertical collar & tunic seam
  grid.box(CX - 2, PELVIS_TOP_Y + 2, CZ + 14, CX + 2, CHEST_TOP_Y - 1, CZ + 16, PALETTE.attireSecondary, 'cloth_trim');
  // Exposed upper chest collar wedge with subtle lithic stone tattoo lines
  grid.box(CX - 4, CHEST_TOP_Y - 4, CZ + 13, CX + 4, CHEST_TOP_Y, CZ + 15, PALETTE.skin, 'skin_living');
  grid.box(CX - 3, CHEST_TOP_Y - 3, CZ + 15, CX - 2, CHEST_TOP_Y - 1, CZ + 15, PALETTE.lithicDark, 'lithic_mark');
  grid.box(CX + 2, CHEST_TOP_Y - 3, CZ + 15, CX + 3, CHEST_TOP_Y - 1, CZ + 15, PALETTE.lithicDark, 'lithic_mark');

  // 5. Broad arms with lithic-tattooed forearms & sculpted hands
  for (const side of [-1, 1]) {
    for (let y = 142; y <= 177; y += 1) {
      const t = (y - 142) / 35;
      const ax = CX + side * (29.8 - t * 2.8);
      const r = 5.0 + t * 1.2;
      fillEllipseSlice(grid, ax, y, CZ, r, r + 0.5, PALETTE.attirePrimary, 'cloth_primary');
    }
    fillEllipseSlice(grid, CX + side * 29.8, 141, CZ, 5.2, 5.2, PALETTE.attireSecondary, 'cloth_trim');
    for (let y = 109; y <= 140; y += 1) {
      const t = (y - 109) / 31;
      const ax = CX + side * (30.5 - t * 0.7);
      const r = 4.1 + t * 1.0;
      const isLithic = (y >= 118 && y <= 121) || (y >= 130 && y <= 132);
      fillEllipseSlice(grid, ax, y, CZ, r, r + 0.3, isLithic ? PALETTE.lithicDark : PALETTE.skin, isLithic ? 'lithic_mark' : 'skin_living');
    }
    const hx = CX + side * 30;
    grid.box(hx - 3, 97, CZ - 2, hx + 3, 108, CZ + 3, PALETTE.skin, 'skin_living');
    grid.box(hx - 3, 91, CZ - 1, hx + 3, 96, CZ + 2, PALETTE.skinShadow, 'skin_living');
    grid.box(hx - side * 4, 100, CZ + 2, hx - side * 3, 105, CZ + 4, PALETTE.skinLight, 'skin_living');
  }

  // 6. Thick goliath neck
  for (let y = CHEST_TOP_Y + 1; y <= NECK_TOP_Y; y += 1) {
    fillEllipseSlice(grid, CX, y, CZ, 7.6, 6.8, PALETTE.skinShadow, 'skin_living');
  }

  // 7. Rev C3 Non-Skull Dual-Exponent Head (expFront = 3.6 across midface/cheeks, expBack = 2.05)
  const headH = HEAD_TOP_Y - HEAD_BOT_Y;
  for (let y = HEAD_BOT_Y; y <= HEAD_TOP_Y; y += 1) {
    const t = (y - HEAD_BOT_Y) / headH;
    let rx = 9.4;
    let rzFront = 9.8;
    let rzBack = 10.2;

    if (t < 0.16) {
      const u = t / 0.16;
      rx = 6.0 + u * 3.4;
      rzFront = 6.4 + u * 3.4;
      rzBack = 6.4 + u * 3.6;
    } else if (t < 0.60) {
      const u = (t - 0.16) / 0.44;
      rx = 9.4 + Math.sin(u * Math.PI * 0.65) * 1.1;
      rzFront = 9.8 + Math.sin(u * Math.PI * 0.5) * 0.4;
      rzBack = 10.0 + Math.sin(u * Math.PI * 0.5) * 0.8;
    } else {
      const u = (t - 0.60) / 0.40;
      const dome = Math.sqrt(Math.max(0.08, 1.0 - u * u * 0.88));
      rx = 10.5 * dome;
      rzFront = 10.1 * dome;
      rzBack = 11.0 * dome;
    }

    const expFront = (t >= 0.16 && t < 0.60) ? 3.6 : 2.4;
    const expBack = 2.05;

    for (let x = CX - 12; x <= CX + 12; x += 1) {
      const dx = Math.abs(x - CX) / Math.max(1, rx);
      if (dx > 1.05) continue;
      for (let z = CZ - 13; z <= CZ + 12; z += 1) {
        const dzRaw = z - CZ;
        const isFront = dzRaw >= 0;
        const rz = isFront ? rzFront : rzBack;
        const dz = Math.abs(dzRaw) / Math.max(1, rz);
        const exp = isFront ? expFront : expBack;
        if (Math.pow(dx, exp) + Math.pow(dz, exp) <= 1.0) {
          // Lithic stone tattoo bands across crown temples and jaw sides
          const isLithicStripe =
            (t >= 0.72 && t <= 0.84 && Math.abs(x - CX) >= 3 && Math.abs(x - CX) <= 5) ||
            (t >= 0.36 && t <= 0.48 && Math.abs(x - CX) >= 7 && dzRaw >= 2);
          const col = isLithicStripe ? PALETTE.lithicDark : (dzRaw > 4 && t > 0.25 && t < 0.62 ? PALETTE.skinLight : PALETTE.skin);
          grid.set(x, y, z, col, isLithicStripe ? 'lithic_mark' : 'skin_living');
        }
      }
    }
  }

  // Smooth strong nose (NO dark nose holes)
  grid.box(CX - 1, 198, CZ + 10, CX + 1, 202, CZ + 11, PALETTE.skinLight, 'skin_living');
  grid.set(CX, 198, CZ + 12, PALETTE.skin, 'skin_living');

  // Subtle closed neutral mouth
  grid.box(CX - 2, 194, EYE_Z_CORNEA + 1, CX + 2, 194, EYE_Z_CORNEA + 1, PALETTE.lip, 'lip_tint');

  // Crisp 4x2 RPG Voxel Eyes (recessDepthV = 1)
  sculptEye4x2(grid, EYE_L_X0, EYE_ROW_BOT, EYE_Z_CORNEA, open01);
  sculptEye4x2(grid, EYE_R_X0, EYE_ROW_BOT, EYE_Z_CORNEA, open01);

  // Heavy goliath brows (adjacent |dy| <= 1)
  grid.box(EYE_L_X0 - 1, EYE_ROW_BOT + 3, EYE_Z_CORNEA + 1, EYE_L_X0 + 3, EYE_ROW_BOT + 3, EYE_Z_CORNEA + 1, PALETTE.hair, 'brow_ridge');
  grid.box(EYE_R_X0, EYE_ROW_BOT + 3, EYE_Z_CORNEA + 1, EYE_R_X0 + 4, EYE_ROW_BOT + 3, EYE_Z_CORNEA + 1, PALETTE.hair, 'brow_ridge');

  // Center forehead frost-lithic chevron mark
  grid.box(CX - 1, 206, CZ + 9, CX + 1, 208, CZ + 10, PALETTE.lithicDark, 'lithic_mark');
  grid.set(CX, 209, CZ + 9, PALETTE.lithicIce, 'lithic_mark');

  // Sculpted ears
  for (const side of [-1, 1]) {
    grid.box(CX + side * 10, 199, CZ - 1, CX + side * 11, 203, CZ + 1, PALETTE.skinShadow, 'skin_living');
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
  handle.meta = ASSET_META;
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
import {
  GOLIATH_LITHIC_MARK_ID,
  sculptGoliathLithicParts,
} from '../modular_parts/goliath_parts.js';

export const VOXEL_SIZE_METERS = _MOD_VOXEL_SIZE_METERS;

const _MOD_RACE_SPEC = Object.freeze({
  assetId: 'c2_rc_race_frostspine_goliath',
  shortId: 'frostspine_goliath',
  name: 'Frostspine Peak Goliath',
  statureMeters: 2.15,
  hasCrownHeadwear: false,
  extraHeadroomM: 0.34,
  speciesTaxonomy: SPECIES_TAXONOMY,
  sculptSpeciesParts: (brush, lm, o) => sculptGoliathLithicParts(brush, lm, o),
  defaults: Object.freeze({
    buildId: 'stout',
    facePresetId: 'steppe_heroic_01',
    hairstyleId: 'shaved_close_07',
    eyebrowId: 'stern_angled_04',
    beardId: 'none',
    earHornAttachmentId: 'dwarf_sturdy_01',
    tattooScarId: GOLIATH_LITHIC_MARK_ID,
    eyePupilStyle: 'round',
    skinToneHex: 0x94a3b8,
    hairColorHex: 0x334155,
    eyeIrisHex: 0x38bdf8,
    underTunicMainHex: 0x334155,
    underTunicShadeHex: 0x1e293b,
    underTunicTrimHex: 0xe2e8f0,
    trouserMainHex: 0x475569,
    trouserShadeHex: 0x334155,
    bootHex: 0x334155,
  }),
});

const _MOD_CONTRACTS = createModularRaceContracts({
  assetId: ASSET_ID,
  facePresetId: 'steppe_heroic_01',
  statureMeters: 2.15,
  irisHex: '#38bdf8',
  eyelidHex: '#64748b',
  pupilStyle: 'round',
  archetype: 'heavy_biped',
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
    statureMeters: 2.15,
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
