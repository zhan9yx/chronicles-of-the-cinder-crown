/**
 * @file src/content/packs/races_classes/standalone/race_ancient_dragonborn.js
 * Standalone Tier C (0.010m) Rev C3 playable race module:
 * Ancient Bronze and Frost-Silver Dragonborn (`c2_rc_race_ancient_dragonborn`, ref `c7_face_dragonborn`).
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

export const ASSET_ID = 'c2_rc_race_ancient_dragonborn';
export const PACK_ID = 'pack_c2_races_classes_builds';
export const REF_FACE_ID = 'c7_face_dragonborn';

const VOXEL_M = 0.010;

// Slot-aligned material table so packed high-byte IDs match Rev C3 channels:
// ID 30 -> eye_cornea, ID 31 -> eyelid_skin, ID 32 -> skin_living
const MATERIAL_KEYS = Object.freeze([
  'matte_voxel',          // 1
  'cloth_primary',        // 2
  'cloth_trim',           // 3
  'leather_fitted',       // 4
  'boot_leather',         // 5
  'scale_ridge',          // 6
  'crest_spine',          // 7
  'metal_accent',         // 8
  'scale_accent',         // 9
  'brow_ridge',           // 10
  'jaw_seam',             // 11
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
  skin: 0xb07d48,
  skinLight: shadeColorHex(0xb07d48, 1.12, 0.08),
  skinShadow: shadeColorHex(0xb07d48, 0.78, -0.06),
  scaleDark: 0x85582c,
  scaleSilver: 0x9aa8b8,
  eyelid: 0x996432,
  eyeSclera: 0xe4ded3,
  eyePupil: 0x131720,
  eyeGlint: 0xb8e6ff,
  irisBright: 0x38bdf8,
  irisShade: 0x0284c7,
  eyeBacking: 0x161214,
  mouthSeam: 0x61401e,
  attirePrimary: 0x1e3a5f,
  attirePrimaryDark: shadeColorHex(0x1e3a5f, 0.78, -0.05),
  attireSecondary: 0xd9a441,
  trouser: 0x334155,
  trouserDark: shadeColorHex(0x334155, 0.80, -0.04),
  boot: 0x451a03,
  belt: 0x2c1b10,
});

// Grid dimensions: 84 x 216 x 64 at 0.010m (~1.96m stature + crest)
const GRID_X = 84;
const GRID_Y = 216;
const GRID_Z = 64;
const CX = 42;
const CZ = 32;

const FOOT_TOP_Y = 10;
const SHIN_TOP_Y = 52;
const THIGH_TOP_Y = 95;
const PELVIS_TOP_Y = 112;
const SPINE_TOP_Y = 134;
const CHEST_TOP_Y = 162;
const NECK_TOP_Y = 171;
const HEAD_PIVOT_Y = 171; // 1.71m
const HEAD_BOT_Y = 171;
const HEAD_TOP_Y = 197; // 1.97m crown
const EYE_ROW_BOT = 182;
const EYE_Z_CORNEA = CZ + 9; // face plane sits at CZ + 10 (recessDepthV = 1)
const EYE_L_X0 = CX - 6;
const EYE_R_X0 = CX + 2;

export const ASSET_META = Object.freeze({
  id: ASSET_ID,
  packId: PACK_ID,
  refFaceId: REF_FACE_ID,
  category: 'playable_race',
  name: 'Ancient Bronze and Frost-Silver Dragonborn',
  tier: 'C',
  revision: 'Rev C3',
  voxelSizeMeters: VOXEL_M,
  statureMeters: 1.96,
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
    center: Object.freeze([-0.045, 1.83, 0.105]),
    bounds: Object.freeze({
      minX: -0.065,
      maxX: -0.025,
      minY: 1.82,
      maxY: 1.84,
      minZ: 0.10,
      maxZ: 0.11,
    }),
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    facing: Object.freeze([0, 0, 1]),
    recessDepthV: 1,
    widthV: 4,
    heightV: 2,
    center: Object.freeze([0.035, 1.83, 0.105]),
    bounds: Object.freeze({
      minX: 0.015,
      maxX: 0.055,
      minY: 1.82,
      maxY: 1.84,
      minZ: 0.10,
      maxZ: 0.11,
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
      lashHex: '#4f3318',
      eyelidHex: PALETTE.eyelid,
      lashStyle: 'straight_wing',
    },
    brows: {
      bone: 'head',
      restOffset: { raiseV: 0, tiltDeg: 6 },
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
          hex: '#85582c',
          raiseV: 0,
          tiltDeg: 6,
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
          hex: '#85582c',
          raiseV: 0,
          tiltDeg: 6,
        },
      ],
    },
    mouth: {
      bone: 'head',
      anchor: voxelToHeadLocal(CX, 176.5, EYE_Z_CORNEA + 2),
      bounds: {
        min: voxelToHeadLocal(CX - 4, 175.5, EYE_Z_CORNEA + 1),
        max: voxelToHeadLocal(CX + 4, 177.5, EYE_Z_CORNEA + 3),
      },
      defaultPose: 'neutral',
      lipHex: PALETTE.mouthSeam,
      lipCornerHex: '#4f3318',
      backingHex: '#261a10',
      teethHex: '#e6dfd0',
      preserveMustache: false,
    },
    overlays: {
      cheekFlush01: 0.0,
      cheekFlushHex: '#c98842',
      cheekBounds: {
        L: {
          min: voxelToHeadLocal(CX - 7, 178, EYE_Z_CORNEA - 0.5),
          max: voxelToHeadLocal(CX - 3, 181, EYE_Z_CORNEA + 1.5),
        },
        R: {
          min: voxelToHeadLocal(CX + 3, 178, EYE_Z_CORNEA - 0.5),
          max: voxelToHeadLocal(CX + 7, 181, EYE_Z_CORNEA + 1.5),
        },
      },
      eyeGlow01: 0.32,
      eyeGlowHex: '#38bdf8',
    },
  },
});

const _LEGACY_MOTION_FIT = Object.freeze({
  preset: 'humanoid',
  archetype: 'agile_biped',
  statureMeters: 1.96,
  strideMeters: 0.78,
  contacts: Object.freeze({
    L: Object.freeze({ bone: 'foot.L', planeY: 0, offset: Object.freeze([-0.095, 0, 0.02]) }),
    R: Object.freeze({ bone: 'foot.R', planeY: 0, offset: Object.freeze([0.095, 0, 0.02]) }),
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
  grid.set(wingX, y0 + 1, corneaZ + 1, PALETTE.scaleDark, 'eyelid_skin');
  grid.set(wingX, y0 + 2, corneaZ + 1, PALETTE.scaleDark, 'eyelid_skin');

  const coverRows = open01 < 0.25 ? 2 : open01 < 0.75 ? 1 : 0;
  for (let r = 0; r < coverRows; r += 1) {
    const sy = y0 + 1 - r;
    for (let ix = 0; ix < 4; ix += 1) {
      const col = r === 1 ? PALETTE.scaleDark : PALETTE.eyelid;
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

  // 1. Sturdy draconic boots grounded flush at y = 0
  for (const side of [-1, 1]) {
    const fx = CX + side * 9;
    for (let y = 0; y <= FOOT_TOP_Y; y += 1) {
      const frontLen = y <= 3 ? 12 : y <= 6 ? 9 : 7;
      const backLen = y <= 3 ? 7 : 5;
      const rx = y <= 3 ? 5.2 : 4.6;
      for (let z = CZ - backLen; z <= CZ + frontLen; z += 1) {
        const zNorm = (z - (CZ + 2)) / (y <= 3 ? 9.5 : 6.5);
        if (Math.abs(zNorm) > 1.0) continue;
        const w = Math.round(rx * Math.sqrt(Math.max(0.05, 1.0 - zNorm * zNorm)));
        const col = y === 0 ? 0x1b120a : y === FOOT_TOP_Y ? PALETTE.attireSecondary : PALETTE.boot;
        grid.box(fx - w, y, z, fx + w, y, z, col, 'boot_leather');
      }
    }
  }

  // 2. Fitted trousers (broad muscular legs)
  for (const side of [-1, 1]) {
    const lx = CX + side * 9;
    for (let y = FOOT_TOP_Y + 1; y <= SHIN_TOP_Y; y += 1) {
      const t = (y - FOOT_TOP_Y) / (SHIN_TOP_Y - FOOT_TOP_Y);
      const rx = 4.6 + t * 1.6;
      const rz = 5.0 + t * 1.5;
      fillEllipseSlice(grid, lx, y, CZ, rx, rz, y % 12 === 0 ? PALETTE.trouserDark : PALETTE.trouser, 'cloth_primary');
    }
    for (let y = SHIN_TOP_Y + 1; y <= THIGH_TOP_Y; y += 1) {
      const t = (y - SHIN_TOP_Y) / (THIGH_TOP_Y - SHIN_TOP_Y);
      const shiftX = lx - side * t * 1.4;
      const rx = 6.2 + t * 2.4;
      const rz = 6.5 + t * 2.4;
      fillEllipseSlice(grid, shiftX, y, CZ, rx, rz, PALETTE.trouser, 'cloth_primary');
    }
  }

  // 3. Pelvis & belt
  for (let y = THIGH_TOP_Y - 1; y <= PELVIS_TOP_Y; y += 1) {
    const t = (y - THIGH_TOP_Y) / Math.max(1, PELVIS_TOP_Y - THIGH_TOP_Y);
    const rx = 17.5 + (1 - t) * 1.4;
    const rz = 11.2 + (1 - t) * 0.8;
    const isBelt = y >= PELVIS_TOP_Y - 3;
    fillEllipseSlice(grid, CX, y, CZ, rx, rz, isBelt ? PALETTE.belt : PALETTE.trouserDark, isBelt ? 'leather_fitted' : 'cloth_primary');
  }
  grid.box(CX - 3, PELVIS_TOP_Y - 3, CZ + 10, CX + 3, PELVIS_TOP_Y, CZ + 12, PALETTE.attireSecondary, 'metal_accent');

  // 4. Broad fitted under-tunic torso (no welded capes or pauldrons)
  for (let y = PELVIS_TOP_Y + 1; y <= SPINE_TOP_Y; y += 1) {
    const t = (y - PELVIS_TOP_Y) / (SPINE_TOP_Y - PELVIS_TOP_Y);
    const rx = 17.0 + t * 3.0;
    const rz = 11.0 + t * 2.0;
    fillEllipseSlice(grid, CX, y, CZ, rx, rz, PALETTE.attirePrimary, 'cloth_primary');
  }
  for (let y = SPINE_TOP_Y + 1; y <= CHEST_TOP_Y; y += 1) {
    const t = (y - SPINE_TOP_Y) / (CHEST_TOP_Y - SPINE_TOP_Y);
    const rx = 20.0 + Math.sin(t * Math.PI * 0.72) * 4.8;
    const rz = 13.0 + Math.sin(t * Math.PI * 0.75) * 1.8;
    const isTrim = y === CHEST_TOP_Y || y === SPINE_TOP_Y + 1;
    fillEllipseSlice(grid, CX, y, CZ, rx, rz, isTrim ? PALETTE.attireSecondary : PALETTE.attirePrimary, isTrim ? 'cloth_trim' : 'cloth_primary');
  }
  grid.box(CX - 2, PELVIS_TOP_Y + 2, CZ + 13, CX + 2, CHEST_TOP_Y - 1, CZ + 15, PALETTE.attireSecondary, 'cloth_trim');
  // Subtle frost-silver scale seam detail on chest collar
  grid.box(CX - 5, CHEST_TOP_Y - 3, CZ + 13, CX + 5, CHEST_TOP_Y, CZ + 14, PALETTE.scaleSilver, 'scale_accent');

  // 5. Powerful arms & scaled hands
  for (const side of [-1, 1]) {
    for (let y = 128; y <= 159; y += 1) {
      const t = (y - 128) / 31;
      const ax = CX + side * (27.5 - t * 2.6);
      const r = 4.6 + t * 1.1;
      fillEllipseSlice(grid, ax, y, CZ, r, r + 0.4, PALETTE.attirePrimary, 'cloth_primary');
    }
    fillEllipseSlice(grid, CX + side * 27.5, 127, CZ, 4.8, 4.8, PALETTE.attireSecondary, 'cloth_trim');
    for (let y = 100; y <= 126; y += 1) {
      const t = (y - 100) / 26;
      const ax = CX + side * (28.2 - t * 0.7);
      const r = 3.8 + t * 0.9;
      const col = (y % 5 === 0) ? PALETTE.scaleDark : PALETTE.skin;
      fillEllipseSlice(grid, ax, y, CZ, r, r + 0.3, col, 'skin_living');
    }
    const hx = CX + side * 28;
    grid.box(hx - 3, 88, CZ - 2, hx + 3, 99, CZ + 3, PALETTE.skin, 'skin_living');
    grid.box(hx - 3, 83, CZ - 1, hx + 3, 87, CZ + 2, PALETTE.scaleDark, 'skin_living');
    grid.box(hx - side * 4, 91, CZ + 2, hx - side * 3, 96, CZ + 4, PALETTE.skinLight, 'skin_living');
  }

  // 6. Thick draconic neck with bronze/silver ridges
  for (let y = CHEST_TOP_Y + 1; y <= NECK_TOP_Y; y += 1) {
    const col = y % 3 === 0 ? PALETTE.scaleDark : PALETTE.skin;
    fillEllipseSlice(grid, CX, y, CZ, 7.2, 6.6, col, 'skin_living');
  }

  // 7. Rev C3 Non-Skull Dual-Exponent Head (expFront = 3.6 across midface/cheeks, expBack = 2.05)
  const headH = HEAD_TOP_Y - HEAD_BOT_Y;
  for (let y = HEAD_BOT_Y; y <= HEAD_TOP_Y; y += 1) {
    const t = (y - HEAD_BOT_Y) / headH;
    let rx = 9.4;
    let rzFront = 10.2;
    let rzBack = 10.6;

    if (t < 0.16) {
      const u = t / 0.16;
      rx = 6.2 + u * 3.2;
      rzFront = 7.4 + u * 2.8;
      rzBack = 6.8 + u * 3.4;
    } else if (t < 0.60) {
      const u = (t - 0.16) / 0.44;
      rx = 9.4 + Math.sin(u * Math.PI * 0.65) * 1.2;
      rzFront = 10.2 + Math.sin(u * Math.PI * 0.5) * 0.4;
      rzBack = 10.4 + Math.sin(u * Math.PI * 0.5) * 0.8;
    } else {
      const u = (t - 0.60) / 0.40;
      const dome = Math.sqrt(Math.max(0.08, 1.0 - u * u * 0.88));
      rx = 10.6 * dome;
      rzFront = 10.4 * dome;
      rzBack = 11.4 * dome;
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
          const isScaledHighlight = (Math.abs(x - CX) + y) % 7 === 0 && t > 0.65;
          const isJawScale = t < 0.28 && Math.abs(x - CX) >= rx - 2.2;
          const col = isScaledHighlight ? PALETTE.scaleSilver : isJawScale ? PALETTE.scaleDark : (dzRaw > 4 && t > 0.28 && t < 0.62 ? PALETTE.skinLight : PALETTE.skin);
          grid.set(x, y, z, col, isJawScale ? 'scale_ridge' : 'skin_living');
        }
      }
    }
  }

  // Scaled jawline & short closed draconic muzzle (closed mouth, ZERO gum bleed, NO dark nose holes)
  grid.box(CX - 5, 173, CZ + 9, CX + 5, 179, CZ + 12, PALETTE.skin, 'skin_living');
  grid.box(CX - 4, 174, CZ + 12, CX + 4, 178, CZ + 13, PALETTE.skinLight, 'skin_living');
  grid.box(CX - 2, 179, CZ + 10, CX + 2, 183, CZ + 11, PALETTE.skinLight, 'skin_living');
  // Closed mouth line (subtle darker bronze seam, zero red/gum bleed)
  grid.box(CX - 4, 176, CZ + 13, CX + 4, 176, CZ + 13, PALETTE.mouthSeam, 'jaw_seam');

  // Crisp 4x2 RPG Voxel Eyes (recessDepthV = 1)
  sculptEye4x2(grid, EYE_L_X0, EYE_ROW_BOT, EYE_Z_CORNEA, open01);
  sculptEye4x2(grid, EYE_R_X0, EYE_ROW_BOT, EYE_Z_CORNEA, open01);

  // Sculpted draconic brow ridges (adjacent |dy| <= 1)
  grid.box(EYE_L_X0 - 1, EYE_ROW_BOT + 3, EYE_Z_CORNEA + 1, EYE_L_X0 + 3, EYE_ROW_BOT + 3, EYE_Z_CORNEA + 1, PALETTE.scaleDark, 'brow_ridge');
  grid.box(EYE_R_X0, EYE_ROW_BOT + 3, EYE_Z_CORNEA + 1, EYE_R_X0 + 4, EYE_ROW_BOT + 3, EYE_Z_CORNEA + 1, PALETTE.scaleDark, 'brow_ridge');

  // Draconic dorsal crown crest spines sweeping backward
  for (let i = 0; i < 6; i += 1) {
    const sz = CZ + 5 - i * 3;
    const sy = 194 - Math.floor(i * 0.6);
    const spineH = 6 - Math.floor(i * 0.35);
    grid.box(CX - 1, sy, sz - 1, CX + 1, sy + spineH, sz + 1, i % 2 === 0 ? PALETTE.scaleSilver : PALETTE.scaleDark, 'crest_spine');
  }
  // Swept lateral dragon crest horns
  for (const side of [-1, 1]) {
    for (let i = 0; i <= 16; i += 1) {
      const s = i / 16;
      const hx = CX + side * (7.5 + s * 6.5);
      const hy = 188 + Math.round(s * 7);
      const hz = CZ + 1 - Math.round(s * 17);
      const r = Math.max(1.0, 2.2 * (1 - s * 0.55));
      const col = i % 3 === 0 ? PALETTE.scaleSilver : PALETTE.scaleDark;
      fillEllipseSlice(grid, hx, hy, hz, r, r, col, 'crest_spine');
      fillEllipseSlice(grid, hx, hy + 1, hz, Math.max(0.8, r - 0.3), Math.max(0.8, r - 0.3), col, 'crest_spine');
    }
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
import { sculptDragonbornParts } from '../modular_parts/dragonborn_parts.js';

export const VOXEL_SIZE_METERS = _MOD_VOXEL_SIZE_METERS;

const _MOD_RACE_SPEC = Object.freeze({
  assetId: 'c2_rc_race_ancient_dragonborn',
  shortId: 'ancient_dragonborn',
  name: 'Ancient Bronze and Frost-Silver Dragonborn',
  statureMeters: 2.02,
  hasCrownHeadwear: false,
  extraHeadroomM: 0.38,
  speciesTaxonomy: SPECIES_TAXONOMY,
  sculptSpeciesParts: (brush, lm, o) => sculptDragonbornParts(brush, lm, o),
  defaults: Object.freeze({
    buildId: 'stout',
    facePresetId: 'steppe_heroic_01',
    hairstyleId: 'shaved_close_07',
    eyebrowId: 'stern_angled_04',
    beardId: 'none',
    earHornAttachmentId: 'draconic_crest_horns_01',
    tattooScarId: 'none',
    eyePupilStyle: 'vertical_slit',
    skinToneHex: 0x9b7236,
    hairColorHex: 0x4f381a,
    eyeIrisHex: 0x38bdf8,
    underTunicMainHex: 0x334155,
    underTunicShadeHex: 0x1e293b,
    underTunicTrimHex: 0xcbd5e1,
    trouserMainHex: 0x1e293b,
    trouserShadeHex: 0x0f172a,
    bootHex: 0x473623,
  }),
});

const _MOD_CONTRACTS = createModularRaceContracts({
  assetId: ASSET_ID,
  facePresetId: 'steppe_heroic_01',
  statureMeters: 2.02,
  irisHex: '#38bdf8',
  eyelidHex: '#5c4220',
  pupilStyle: 'vertical_slit',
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
    statureMeters: 2.02,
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
