/**
 * @file src/content/packs/races_classes/standalone/race_astral_bladekin.js
 * Standalone Tier C (0.010m) Rev C3 playable race module:
 * Astral Silver-Blade Kin (`c2_rc_race_astral_bladekin`, ref `c7_face_clifferry_folk`).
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

export const ASSET_ID = 'c2_rc_race_astral_bladekin';
export const PACK_ID = 'pack_c2_races_classes_builds';
export const REF_FACE_ID = 'c7_face_clifferry_folk';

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
  'astral_mark',          // 7
  'metal_accent',         // 8
  'brow_hair',            // 9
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
  skin: 0xb5b867,
  skinLight: shadeColorHex(0xb5b867, 1.09, 0.04),
  skinShadow: shadeColorHex(0xb5b867, 0.78, -0.06),
  eyelid: 0x7e9980,
  hair: 0x3f2e21,
  hairHighlight: 0x5c4330,
  astralCyan: 0x38bdf8,
  astralGlow: 0x7dd3fc,
  eyeSclera: 0xe4ded3,
  eyePupil: 0x131720,
  eyeGlint: 0xbfe6ff,
  irisBright: 0xfacc15,
  irisShade: 0xb4860a,
  eyeBacking: 0x181a14,
  lip: 0x867a48,
  attirePrimary: 0x475569,
  attirePrimaryDark: shadeColorHex(0x475569, 0.78, -0.04),
  attireSecondary: 0x38bdf8,
  trouser: 0x1e293b,
  trouserDark: shadeColorHex(0x1e293b, 0.80, -0.04),
  boot: 0x334155,
  belt: 0x262f3d,
});

// Grid dimensions: 74 x 206 x 56 at 0.010m (~1.85m stature + angular crest)
const GRID_X = 74;
const GRID_Y = 206;
const GRID_Z = 56;
const CX = 37;
const CZ = 28;

const FOOT_TOP_Y = 9;
const SHIN_TOP_Y = 51;
const THIGH_TOP_Y = 95;
const PELVIS_TOP_Y = 109;
const SPINE_TOP_Y = 130;
const CHEST_TOP_Y = 154;
const NECK_TOP_Y = 162;
const HEAD_PIVOT_Y = 162; // 1.62m
const HEAD_BOT_Y = 162;
const HEAD_TOP_Y = 186; // 1.86m crown (~1.85m stature)
const EYE_ROW_BOT = 172;
const EYE_Z_CORNEA = CZ + 8; // face plane sits at CZ + 9 (recessDepthV = 1)
const EYE_L_X0 = CX - 6;
const EYE_R_X0 = CX + 2;

export const ASSET_META = Object.freeze({
  id: ASSET_ID,
  packId: PACK_ID,
  refFaceId: REF_FACE_ID,
  category: 'playable_race',
  name: 'Astral Silver-Blade Kin',
  tier: 'C',
  revision: 'Rev C3',
  voxelSizeMeters: VOXEL_M,
  statureMeters: 1.85,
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
    center: Object.freeze([-0.045, 1.73, 0.08]),
    bounds: Object.freeze({
      minX: -0.065,
      maxX: -0.025,
      minY: 1.72,
      maxY: 1.74,
      minZ: 0.075,
      maxZ: 0.085,
    }),
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    facing: Object.freeze([0, 0, 1]),
    recessDepthV: 1,
    widthV: 4,
    heightV: 2,
    center: Object.freeze([0.035, 1.73, 0.08]),
    bounds: Object.freeze({
      minX: 0.015,
      maxX: 0.055,
      minY: 1.72,
      maxY: 1.74,
      minZ: 0.075,
      maxZ: 0.085,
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
      lashHex: '#2f2218',
      eyelidHex: PALETTE.eyelid,
      lashStyle: 'straight_wing',
    },
    brows: {
      bone: 'head',
      restOffset: { raiseV: 0, tiltDeg: 3 },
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
          hex: '#3f2e21',
          raiseV: 0,
          tiltDeg: 3,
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
          hex: '#3f2e21',
          raiseV: 0,
          tiltDeg: 3,
        },
      ],
    },
    mouth: {
      bone: 'head',
      anchor: voxelToHeadLocal(CX, 167.5, EYE_Z_CORNEA + 1),
      bounds: {
        min: voxelToHeadLocal(CX - 3, 166.5, EYE_Z_CORNEA + 0.2),
        max: voxelToHeadLocal(CX + 3, 168.5, EYE_Z_CORNEA + 1.5),
      },
      defaultPose: 'neutral',
      lipHex: PALETTE.lip,
      lipCornerHex: '#6b6036',
      backingHex: '#252618',
      teethHex: '#e6e4d8',
      preserveMustache: false,
    },
    overlays: {
      cheekFlush01: 0.0,
      cheekFlushHex: '#9ea85a',
      cheekBounds: {
        L: {
          min: voxelToHeadLocal(CX - 7, 169, EYE_Z_CORNEA - 0.5),
          max: voxelToHeadLocal(CX - 2, 171.5, EYE_Z_CORNEA + 1.5),
        },
        R: {
          min: voxelToHeadLocal(CX + 2, 169, EYE_Z_CORNEA - 0.5),
          max: voxelToHeadLocal(CX + 7, 171.5, EYE_Z_CORNEA + 1.5),
        },
      },
      eyeGlow01: 0.36,
      eyeGlowHex: '#facc15',
    },
  },
});

const _LEGACY_MOTION_FIT = Object.freeze({
  preset: 'humanoid',
  archetype: 'agile_biped',
  statureMeters: 1.85,
  strideMeters: 0.74,
  contacts: Object.freeze({
    L: Object.freeze({ bone: 'foot.L', planeY: 0, offset: Object.freeze([-0.08, 0, 0.02]) }),
    R: Object.freeze({ bone: 'foot.R', planeY: 0, offset: Object.freeze([0.08, 0, 0.02]) }),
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

  // 1. Sleek fitted boots grounded flush at y = 0
  for (const side of [-1, 1]) {
    const fx = CX + side * 7;
    for (let y = 0; y <= FOOT_TOP_Y; y += 1) {
      const frontLen = y <= 3 ? 11 : y <= 6 ? 8 : 6;
      const backLen = y <= 3 ? 6 : 4;
      const rx = y <= 3 ? 4.1 : 3.6;
      for (let z = CZ - backLen; z <= CZ + frontLen; z += 1) {
        const zNorm = (z - (CZ + 2)) / (y <= 3 ? 8.5 : 6.0);
        if (Math.abs(zNorm) > 1.0) continue;
        const w = Math.round(rx * Math.sqrt(Math.max(0.05, 1.0 - zNorm * zNorm)));
        const col = y === 0 ? 0x17202e : y === FOOT_TOP_Y ? PALETTE.astralCyan : PALETTE.boot;
        grid.box(fx - w, y, z, fx + w, y, z, col, 'boot_leather');
      }
    }
  }

  // 2. Slender fitted trousers
  for (const side of [-1, 1]) {
    const lx = CX + side * 7;
    for (let y = FOOT_TOP_Y + 1; y <= SHIN_TOP_Y; y += 1) {
      const t = (y - FOOT_TOP_Y) / (SHIN_TOP_Y - FOOT_TOP_Y);
      const rx = 3.5 + t * 1.2;
      const rz = 3.9 + t * 1.2;
      fillEllipseSlice(grid, lx, y, CZ, rx, rz, y % 12 === 0 ? PALETTE.trouserDark : PALETTE.trouser, 'cloth_primary');
    }
    for (let y = SHIN_TOP_Y + 1; y <= THIGH_TOP_Y; y += 1) {
      const t = (y - SHIN_TOP_Y) / (THIGH_TOP_Y - SHIN_TOP_Y);
      const shiftX = lx - side * t * 1.4;
      const rx = 4.7 + t * 1.9;
      const rz = 5.0 + t * 1.9;
      fillEllipseSlice(grid, shiftX, y, CZ, rx, rz, PALETTE.trouser, 'cloth_primary');
    }
  }

  // 3. Pelvis & belt with cyan astral clasp
  for (let y = THIGH_TOP_Y - 1; y <= PELVIS_TOP_Y; y += 1) {
    const t = (y - THIGH_TOP_Y) / Math.max(1, PELVIS_TOP_Y - THIGH_TOP_Y);
    const rx = 13.2 + (1 - t) * 1.1;
    const rz = 10.6 + (1 - t) * 0.7;
    const isBelt = y >= PELVIS_TOP_Y - 2;
    fillEllipseSlice(grid, CX, y, CZ, rx, rz, isBelt ? PALETTE.belt : PALETTE.trouserDark, isBelt ? 'leather_fitted' : 'cloth_primary');
  }
  grid.box(CX - 2, PELVIS_TOP_Y - 2, CZ + 10, CX + 2, PELVIS_TOP_Y, CZ + 11, PALETTE.astralCyan, 'astral_mark');

  // 4. Sleek athletic fitted under-tunic (~0.26m chest depth)
  for (let y = PELVIS_TOP_Y + 1; y <= SPINE_TOP_Y; y += 1) {
    const t = (y - PELVIS_TOP_Y) / (SPINE_TOP_Y - PELVIS_TOP_Y);
    const rx = 12.8 + t * 2.2;
    const rz = 10.4 + t * 1.6;
    fillEllipseSlice(grid, CX, y, CZ, rx, rz, PALETTE.attirePrimary, 'cloth_primary');
  }
  for (let y = SPINE_TOP_Y + 1; y <= CHEST_TOP_Y; y += 1) {
    const t = (y - SPINE_TOP_Y) / (CHEST_TOP_Y - SPINE_TOP_Y);
    const rx = 15.0 + Math.sin(t * Math.PI * 0.72) * 3.6;
    const rz = 12.0 + Math.sin(t * Math.PI * 0.75) * 1.4;
    const isTrim = y === CHEST_TOP_Y || y === SPINE_TOP_Y + 1;
    fillEllipseSlice(grid, CX, y, CZ, rx, rz, isTrim ? PALETTE.astralCyan : PALETTE.attirePrimary, isTrim ? 'astral_mark' : 'cloth_primary');
  }
  grid.box(CX - 1, PELVIS_TOP_Y + 2, CZ + 12, CX + 1, CHEST_TOP_Y - 1, CZ + 13, PALETTE.astralCyan, 'astral_mark');

  // 5. Sleek arms with astral forearm markings & sculpted hands
  for (const side of [-1, 1]) {
    for (let y = 122; y <= 151; y += 1) {
      const t = (y - 122) / 29;
      const ax = CX + side * (21.2 - t * 2.0);
      const r = 3.4 + t * 0.8;
      fillEllipseSlice(grid, ax, y, CZ, r, r + 0.3, PALETTE.attirePrimary, 'cloth_primary');
    }
    fillEllipseSlice(grid, CX + side * 21.2, 121, CZ, 3.6, 3.6, PALETTE.astralCyan, 'astral_mark');
    for (let y = 96; y <= 120; y += 1) {
      const t = (y - 96) / 24;
      const ax = CX + side * (21.8 - t * 0.6);
      const r = 2.7 + t * 0.7;
      const isAstral = (y === 104 || y === 112);
      fillEllipseSlice(grid, ax, y, CZ, r, r + 0.2, isAstral ? PALETTE.astralGlow : PALETTE.skin, isAstral ? 'astral_mark' : 'skin_living');
    }
    const hx = CX + side * 22;
    grid.box(hx - 2, 85, CZ - 2, hx + 2, 95, CZ + 2, PALETTE.skin, 'skin_living');
    grid.box(hx - 2, 80, CZ - 1, hx + 2, 84, CZ + 2, PALETTE.skinShadow, 'skin_living');
    grid.box(hx - side * 3, 88, CZ + 1, hx - side * 2, 92, CZ + 3, PALETTE.skinLight, 'skin_living');
  }

  // 6. Slender neck column
  for (let y = CHEST_TOP_Y + 1; y <= NECK_TOP_Y; y += 1) {
    const isMark = y === NECK_TOP_Y - 2;
    fillEllipseSlice(grid, CX, y, CZ, 4.9, 4.7, PALETTE.skinShadow, 'skin_living');
    if (isMark) {
      grid.set(CX, y, CZ + 5, PALETTE.astralCyan, 'astral_mark');
    }
  }

  // 7. Rev C3 Non-Skull Dual-Exponent Head (expFront = 3.6 across midface/cheeks, expBack = 2.05)
  const headH = HEAD_TOP_Y - HEAD_BOT_Y;
  for (let y = HEAD_BOT_Y; y <= HEAD_TOP_Y; y += 1) {
    const t = (y - HEAD_BOT_Y) / headH;
    let rx = 8.2;
    let rzFront = 8.8;
    let rzBack = 9.4;

    if (t < 0.16) {
      const u = t / 0.16;
      rx = 4.2 + u * 4.0;
      rzFront = 5.2 + u * 3.6;
      rzBack = 5.6 + u * 3.4;
    } else if (t < 0.60) {
      const u = (t - 0.16) / 0.44;
      rx = 8.2 + Math.sin(u * Math.PI * 0.65) * 1.1;
      rzFront = 9.0 + Math.sin(u * Math.PI * 0.5) * 0.4;
      rzBack = 9.2 + Math.sin(u * Math.PI * 0.5) * 0.8;
    } else {
      const u = (t - 0.60) / 0.40;
      const dome = Math.sqrt(Math.max(0.06, 1.0 - u * u * 0.92));
      rx = 9.2 * dome;
      rzFront = 9.2 * dome;
      rzBack = 10.0 * dome;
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
        if (Math.pow(dx, exp) + Math.pow(dz, exp) <= 1.0) {
          const isHair = (t >= 0.80) || (dzRaw < -2 && t >= 0.36) || (Math.abs(x - CX) >= rx - 1.1 && t >= 0.66);
          const col = isHair ? ((y + x) % 5 === 0 ? PALETTE.hairHighlight : PALETTE.hair) : (dzRaw > 4 && t > 0.25 && t < 0.62 ? PALETTE.skinLight : PALETTE.skin);
          grid.set(x, y, z, col, isHair ? 'hair_matte' : 'skin_living');
        }
      }
    }
  }

  // Smooth slender nose (NO dark nose holes)
  grid.box(CX - 1, 170, CZ + 9, CX + 1, 174, CZ + 10, PALETTE.skinLight, 'skin_living');
  grid.set(CX, 170, CZ + 11, PALETTE.skin, 'skin_living');

  // Subtle closed neutral mouth
  grid.box(CX - 2, 167, EYE_Z_CORNEA + 1, CX + 2, 167, EYE_Z_CORNEA + 1, PALETTE.lip, 'lip_tint');

  // Crisp 4x2 RPG Voxel Eyes (recessDepthV = 1)
  sculptEye4x2(grid, EYE_L_X0, EYE_ROW_BOT, EYE_Z_CORNEA, open01);
  sculptEye4x2(grid, EYE_R_X0, EYE_ROW_BOT, EYE_Z_CORNEA, open01);

  // Clean brows (adjacent |dy| <= 1)
  grid.box(EYE_L_X0 - 1, EYE_ROW_BOT + 3, EYE_Z_CORNEA + 1, EYE_L_X0 + 3, EYE_ROW_BOT + 3, EYE_Z_CORNEA + 1, PALETTE.hair, 'brow_hair');
  grid.box(EYE_R_X0, EYE_ROW_BOT + 3, EYE_Z_CORNEA + 1, EYE_R_X0 + 4, EYE_ROW_BOT + 3, EYE_Z_CORNEA + 1, PALETTE.hair, 'brow_hair');

  // Pointed astral bladekin ears
  for (const side of [-1, 1]) {
    for (let i = 0; i < 6; i += 1) {
      const ex = CX + side * (9 + i);
      const ey = 172 + Math.floor(i * 0.65);
      const ez = CZ - Math.floor(i * 0.55);
      const h = Math.max(1, 3 - Math.floor(i * 0.45));
      grid.box(ex, ey, ez - 1, ex, ey + h - 1, ez + 1, i > 3 ? PALETTE.skinShadow : PALETTE.skin, 'skin_living');
    }
  }

  // Sleek angular astral crest / psionic brow sigil + temple markings
  grid.box(CX - 1, 178, CZ + 8, CX + 1, 180, CZ + 9, PALETTE.astralCyan, 'astral_mark');
  grid.set(CX, 181, CZ + 8, PALETTE.astralGlow, 'astral_mark');
  for (const side of [-1, 1]) {
    grid.box(CX + side * 6, 175, CZ + 6, CX + side * 7, 176, CZ + 7, PALETTE.astralCyan, 'astral_mark');
  }
  // Swept angular crest rising from crown
  for (let i = 0; i < 8; i += 1) {
    const cy = 185 + i;
    const cz = CZ + 2 - Math.round(i * 1.15);
    const halfW = Math.max(0, 2 - Math.floor(i * 0.25));
    const col = i >= 5 ? PALETTE.astralGlow : i >= 2 ? PALETTE.astralCyan : PALETTE.hair;
    grid.box(CX - halfW, cy, cz - 1, CX + halfW, cy, cz + 1, col, i >= 2 ? 'astral_mark' : 'hair_matte');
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
import { sculptAstralBladekinParts } from '../modular_parts/astral_bladekin_parts.js';

export const VOXEL_SIZE_METERS = _MOD_VOXEL_SIZE_METERS;

const _MOD_RACE_SPEC = Object.freeze({
  assetId: 'c2_rc_race_astral_bladekin',
  shortId: 'astral_bladekin',
  name: 'Astral Silver-Blade Kin',
  statureMeters: 1.78,
  hasCrownHeadwear: false,
  extraHeadroomM: 0.34,
  speciesTaxonomy: SPECIES_TAXONOMY,
  sculptSpeciesParts: (brush, lm, o) => sculptAstralBladekinParts(brush, lm, o),
  defaults: Object.freeze({
    buildId: 'standard',
    facePresetId: 'steppe_heroic_01',
    hairstyleId: 'topknot_bun_05',
    eyebrowId: 'arched_refined_01',
    beardId: 'none',
    earHornAttachmentId: 'elf_pointed_01',
    tattooScarId: 'none',
    eyePupilStyle: 'glowing_core',
    skinToneHex: 0xdbeafe,
    hairColorHex: 0xe2e8f0,
    eyeIrisHex: 0x38bdf8,
    underTunicMainHex: 0x1e3a5f,
    underTunicShadeHex: 0x0f2540,
    underTunicTrimHex: 0xe2e8f0,
    trouserMainHex: 0x1e293b,
    trouserShadeHex: 0x0f172a,
    bootHex: 0x2d3748,
  }),
});

const _MOD_CONTRACTS = createModularRaceContracts({
  assetId: ASSET_ID,
  facePresetId: 'steppe_heroic_01',
  statureMeters: 1.78,
  irisHex: '#38bdf8',
  eyelidHex: '#93c5fd',
  pupilStyle: 'glowing_core',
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
    statureMeters: 1.78,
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
