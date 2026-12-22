/**
 * @file src/content/packs/races_classes/standalone/race_astral_high_elf.js
 * Standalone Tier C (0.010m) Rev C3 playable race module for
 * Astral Observatory High Elf (`c2_rc_race_astral_high_elf`, ref `c7_face_elf`).
 *
 * Self-contained pure-JS micro-voxel sculptor with zero external engine imports,
 * zero top-level build calls, and zero edits to legacy pack files.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  lerpColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import { createDefaultHumanoidExpressionSpec } from '../../shared/FacialExpressionContract.js';

export const ASSET_ID = 'c2_rc_race_astral_high_elf';
export const PACK_ID = 'pack_c2_races_classes_builds';
const _LEGACY_VOXEL_SIZE_METERS = 0.010;

// Reserve slots so eye_cornea = 30, eyelid_skin = 31, skin_living = 32 (1-indexed IDs).
const MATERIAL_KEYS = Object.freeze([
  'voxel_character_attire_shared', // 1
  'voxel_character_trim_shared',   // 2
  'voxel_character_leather',       // 3
  'voxel_character_hair',          // 4
  'voxel_character_metal',         // 5
  'matte_voxel',                   // 6
  'emissive_glass',                // 7 (subtle astral starlight gem on circlet)
  'mat_slot_08', 'mat_slot_09', 'mat_slot_10',
  'mat_slot_11', 'mat_slot_12', 'mat_slot_13', 'mat_slot_14',
  'mat_slot_15', 'mat_slot_16', 'mat_slot_17', 'mat_slot_18',
  'mat_slot_19', 'mat_slot_20', 'mat_slot_21', 'mat_slot_22',
  'mat_slot_23', 'mat_slot_24', 'mat_slot_25', 'mat_slot_26',
  'mat_slot_27', 'mat_slot_28', 'mat_slot_29',
  'eye_cornea',  // 30
  'eyelid_skin', // 31
  'skin_living', // 32
]);

const PALETTE = Object.freeze({
  skin: 0xf1dcc9,
  skinShadow: 0xdcc2af,
  skinHighlight: 0xf8ebde,
  skinLip: 0xd9a292,
  skinLipCorner: 0xc28a7a,
  eyelid: 0xdcc2af,
  lash: 0x3b4459,
  hair: 0xe2e8f0,
  hairShadow: 0xbec8d6,
  hairHighlight: 0xf5f8fc,
  brow: 0x9aa6b8,
  circletSilver: 0xdbeafe,
  astralGem: 0x38bdf8,
  sclera: 0xe4ded3,
  pupil: 0x131720,
  iris: 0x38bdf8,
  irisDark: 0x1e6fa0,
  irisGlint: 0xe0f2fe,
  eyeBacking: 0x121016,
  attirePrimary: 0x312e81,
  attirePrimaryDark: 0x1e1b4b,
  attireSecondary: 0xe2e8f0,
  trouser: 0x1e1b4b,
  trouserDark: 0x141236,
  boot: 0x475569,
  bootSole: 0x2a3342,
  belt: 0x334155,
  buckle: 0xe2e8f0,
});

// Grid layout (1 voxel = 0.010m). Tall graceful 1.80m high elf.
const GRID_X = 72;
const GRID_Y = 200;
const GRID_Z = 56;
const CX = 36;
const CZ = 28;
const HEAD_ORIGIN_Y = 153;
const HEAD_CENTER_Y = 166;
const HEAD_CENTER_Z = CZ;
const FACE_EYE_Z = HEAD_CENTER_Z + 9;
const EYE_Y0 = 164; // eye occupies y = 164..165 (2v tall)

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'humanoid',
  archetype: 'agile_biped',
  intelligenceTier: 'High',
  dignityTier: 'MischievousSocial',
});

export const ASSET_META = Object.freeze({
  id: ASSET_ID,
  packId: PACK_ID,
  refId: 'c7_face_elf',
  name: 'Astral Observatory High Elf',
  tier: 'C',
  revision: 'Rev C3',
  voxelSizeMeters: _LEGACY_VOXEL_SIZE_METERS,
  statureMeters: 1.80,
  footPlaneY: 0,
  fittedUnderTunic: true,
  hasWeldedGear: false,
  materialChannelRefs: Object.freeze({
    eyeCornea: 30,
    eyelidSkin: 31,
    skinLiving: 32,
  }),
  speciesTaxonomy: SPECIES_TAXONOMY,
  tags: Object.freeze(['race', 'elf', 'high_elf', 'astral', 'tier_c', 'rev_c3', 'standalone']),
});

const _LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'eye_L',
    side: 'L',
    bone: 'head',
    facing: Object.freeze([0, 0, 1]),
    recessDepthV: 1,
    eyeWidthV: 4,
    eyeHeightV: 2,
    center: Object.freeze([-0.045, 1.65, 0.095]),
    bounds: Object.freeze({
      min: Object.freeze([-0.065, 1.64, 0.095]),
      max: Object.freeze([-0.025, 1.66, 0.095]),
      minX: -0.065,
      maxX: -0.025,
      minY: 1.64,
      maxY: 1.66,
      minZ: 0.095,
      maxZ: 0.095,
    }),
  }),
  Object.freeze({
    id: 'eye_R',
    side: 'R',
    bone: 'head',
    facing: Object.freeze([0, 0, 1]),
    recessDepthV: 1,
    eyeWidthV: 4,
    eyeHeightV: 2,
    center: Object.freeze([0.035, 1.65, 0.095]),
    bounds: Object.freeze({
      min: Object.freeze([0.015, 1.64, 0.095]),
      max: Object.freeze([0.055, 1.66, 0.095]),
      minX: 0.015,
      maxX: 0.055,
      minY: 1.64,
      maxY: 1.66,
      minZ: 0.095,
      maxZ: 0.095,
    }),
  }),
]);

const _LEGACY_EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: _LEGACY_VOXEL_SIZE_METERS,
  channels: {
    eyelids: {
      socketRefs: ['L', 'R'],
      eyeWidthV: 4,
      eyeHeightV: 2,
      recessDepthV: 1,
      open01: 1.0,
      shutterMode: 'flush_upper_shutter',
      lashHex: '#3b4459',
      eyelidHex: '#dcc2af',
      lashStyle: 'straight_wing',
    },
    brows: {
      bone: 'head',
      restOffset: { raiseV: 0, tiltDeg: 0 },
      parts: [
        {
          id: 'brow_L',
          side: 'L',
          bone: 'head',
          anchor: [-0.04, 0.15, 0.09],
          bounds: { min: [-0.06, 0.145, 0.085], max: [-0.02, 0.16, 0.10] },
          widthV: 4,
          thicknessV: 1,
          reliefZ: 0,
          hex: '#9aa6b8',
          raiseV: 0,
          tiltDeg: 0,
        },
        {
          id: 'brow_R',
          side: 'R',
          bone: 'head',
          anchor: [0.04, 0.15, 0.09],
          bounds: { min: [0.02, 0.145, 0.085], max: [0.06, 0.16, 0.10] },
          widthV: 4,
          thicknessV: 1,
          reliefZ: 0,
          hex: '#9aa6b8',
          raiseV: 0,
          tiltDeg: 0,
        },
      ],
    },
    mouth: {
      bone: 'head',
      anchor: [0.0, 0.06, 0.09],
      bounds: { min: [-0.02, 0.05, 0.08], max: [0.02, 0.07, 0.10] },
      defaultPose: 'neutral',
      lipHex: '#d9a292',
      lipCornerHex: '#c28a7a',
      backingHex: '#381e24',
      teethHex: '#f1f5f9',
      preserveMustache: false,
    },
    overlays: {
      cheekFlush01: 0.0,
      cheekFlushHex: '#e69ea2',
      cheekBounds: {
        L: { min: [-0.065, 0.08, 0.07], max: [-0.025, 0.105, 0.10] },
        R: { min: [0.025, 0.08, 0.07], max: [0.065, 0.105, 0.10] },
      },
      eyeGlow01: 0.18,
      eyeGlowHex: '#38bdf8',
    },
  },
});

const _LEGACY_BONES = Object.freeze({
  root: Object.freeze({ parent: null, pos: Object.freeze([0, 0, 0]) }),
  pelvis: Object.freeze({ parent: 'root', pos: Object.freeze([0, 0.93, 0]) }),
  spine: Object.freeze({ parent: 'pelvis', pos: Object.freeze([0, 0.14, 0]) }),
  chest: Object.freeze({ parent: 'spine', pos: Object.freeze([0, 0.21, 0]) }),
  neck: Object.freeze({ parent: 'chest', pos: Object.freeze([0, 0.18, 0]) }),
  head: Object.freeze({ parent: 'neck', pos: Object.freeze([0, 0.07, 0]) }),
  'shoulder.L': Object.freeze({ parent: 'chest', pos: Object.freeze([-0.13, 0.16, 0]) }),
  'shoulder.R': Object.freeze({ parent: 'chest', pos: Object.freeze([0.13, 0.16, 0]) }),
  'upperArm.L': Object.freeze({ parent: 'shoulder.L', pos: Object.freeze([-0.08, -0.02, 0]) }),
  'upperArm.R': Object.freeze({ parent: 'shoulder.R', pos: Object.freeze([0.08, -0.02, 0]) }),
  'forearm.L': Object.freeze({ parent: 'upperArm.L', pos: Object.freeze([-0.02, -0.29, 0]) }),
  'forearm.R': Object.freeze({ parent: 'upperArm.R', pos: Object.freeze([0.02, -0.29, 0]) }),
  'hand.L': Object.freeze({ parent: 'forearm.L', pos: Object.freeze([-0.01, -0.27, 0.01]) }),
  'hand.R': Object.freeze({ parent: 'forearm.R', pos: Object.freeze([0.01, -0.27, 0.01]) }),
  'thigh.L': Object.freeze({ parent: 'pelvis', pos: Object.freeze([-0.09, -0.04, 0]) }),
  'thigh.R': Object.freeze({ parent: 'pelvis', pos: Object.freeze([0.09, -0.04, 0]) }),
  'shin.L': Object.freeze({ parent: 'thigh.L', pos: Object.freeze([0, -0.44, 0]) }),
  'shin.R': Object.freeze({ parent: 'thigh.R', pos: Object.freeze([0, -0.44, 0]) }),
  'foot.L': Object.freeze({ parent: 'shin.L', pos: Object.freeze([0, -0.37, 0.02]) }),
  'foot.R': Object.freeze({ parent: 'shin.R', pos: Object.freeze([0, -0.37, 0.02]) }),
  jaw: Object.freeze({ parent: 'head', pos: Object.freeze([0, 0.05, 0.05]) }),
  'eyelid.L': Object.freeze({ parent: 'head', pos: Object.freeze([-0.04, 0.13, 0.09]) }),
  'eyelid.R': Object.freeze({ parent: 'head', pos: Object.freeze([0.04, 0.13, 0.09]) }),
  'brow.L': Object.freeze({ parent: 'head', pos: Object.freeze([-0.04, 0.15, 0.09]) }),
  'brow.R': Object.freeze({ parent: 'head', pos: Object.freeze([0.04, 0.15, 0.09]) }),
});

const _LEGACY_SOCKETS = Object.freeze({
  'grip.L': Object.freeze({ bone: 'hand.L', pos: Object.freeze([0, -0.05, 0.03]), rot: Object.freeze([0, 0, 0]) }),
  'grip.R': Object.freeze({ bone: 'hand.R', pos: Object.freeze([0, -0.05, 0.03]), rot: Object.freeze([0, 0, 0]) }),
  'belt.L': Object.freeze({ bone: 'pelvis', pos: Object.freeze([-0.16, 0.04, 0.0]), rot: Object.freeze([0, 0, 0]) }),
  'belt.R': Object.freeze({ bone: 'pelvis', pos: Object.freeze([0.16, 0.04, 0.0]), rot: Object.freeze([0, 0, 0]) }),
  'back.high': Object.freeze({ bone: 'chest', pos: Object.freeze([0, 0.12, -0.11]), rot: Object.freeze([0, 0, 0]) }),
  'back.low': Object.freeze({ bone: 'spine', pos: Object.freeze([0, 0.04, -0.11]), rot: Object.freeze([0, 0, 0]) }),
  'cape.root': Object.freeze({ bone: 'chest', pos: Object.freeze([0, 0.18, -0.10]), rot: Object.freeze([0, 0, 0]) }),
  'head.crown': Object.freeze({ bone: 'head', pos: Object.freeze([0, 0.27, 0.0]), rot: Object.freeze([0, 0, 0]) }),
  'head.face': Object.freeze({ bone: 'head', pos: Object.freeze([0, 0.11, 0.11]), rot: Object.freeze([0, 0, 0]) }),
});

const _LEGACY_BODY_MASK = Object.freeze({
  CHEST: Object.freeze({ id: 'CHEST', protected: false, bone: 'chest', bounds: Object.freeze({ min: Object.freeze([-0.17, 1.24, -0.11]), max: Object.freeze([0.17, 1.46, 0.11]) }) }),
  BACK: Object.freeze({ id: 'BACK', protected: false, bone: 'chest', bounds: Object.freeze({ min: Object.freeze([-0.17, 1.14, -0.12]), max: Object.freeze([0.17, 1.46, -0.02]) }) }),
  ABDOMEN: Object.freeze({ id: 'ABDOMEN', protected: false, bone: 'spine', bounds: Object.freeze({ min: Object.freeze([-0.14, 1.02, -0.10]), max: Object.freeze([0.14, 1.24, 0.10]) }) }),
  PELVIS: Object.freeze({ id: 'PELVIS', protected: false, bone: 'pelvis', bounds: Object.freeze({ min: Object.freeze([-0.16, 0.90, -0.10]), max: Object.freeze([0.16, 1.02, 0.10]) }) }),
  UPPER_ARM_L: Object.freeze({ id: 'UPPER_ARM_L', protected: false, bone: 'upperArm.L', bounds: Object.freeze({ min: Object.freeze([-0.26, 1.15, -0.06]), max: Object.freeze([-0.15, 1.44, 0.06]) }) }),
  UPPER_ARM_R: Object.freeze({ id: 'UPPER_ARM_R', protected: false, bone: 'upperArm.R', bounds: Object.freeze({ min: Object.freeze([0.15, 1.15, -0.06]), max: Object.freeze([0.26, 1.44, 0.06]) }) }),
  FOREARM_L: Object.freeze({ id: 'FOREARM_L', protected: false, bone: 'forearm.L', bounds: Object.freeze({ min: Object.freeze([-0.28, 0.89, -0.05]), max: Object.freeze([-0.18, 1.15, 0.05]) }) }),
  FOREARM_R: Object.freeze({ id: 'FOREARM_R', protected: false, bone: 'forearm.R', bounds: Object.freeze({ min: Object.freeze([0.18, 0.89, -0.05]), max: Object.freeze([0.28, 1.15, 0.05]) }) }),
  THIGH_L: Object.freeze({ id: 'THIGH_L', protected: false, bone: 'thigh.L', bounds: Object.freeze({ min: Object.freeze([-0.15, 0.48, -0.08]), max: Object.freeze([-0.02, 0.90, 0.08]) }) }),
  THIGH_R: Object.freeze({ id: 'THIGH_R', protected: false, bone: 'thigh.R', bounds: Object.freeze({ min: Object.freeze([0.02, 0.48, -0.08]), max: Object.freeze([0.15, 0.90, 0.08]) }) }),
  SHIN_L: Object.freeze({ id: 'SHIN_L', protected: false, bone: 'shin.L', bounds: Object.freeze({ min: Object.freeze([-0.14, 0.12, -0.07]), max: Object.freeze([-0.03, 0.48, 0.07]) }) }),
  SHIN_R: Object.freeze({ id: 'SHIN_R', protected: false, bone: 'shin.R', bounds: Object.freeze({ min: Object.freeze([0.03, 0.12, -0.07]), max: Object.freeze([0.14, 0.48, 0.07]) }) }),
  FOOT_L: Object.freeze({ id: 'FOOT_L', protected: false, bone: 'foot.L', bounds: Object.freeze({ min: Object.freeze([-0.14, 0.0, -0.07]), max: Object.freeze([-0.03, 0.12, 0.14]) }) }),
  FOOT_R: Object.freeze({ id: 'FOOT_R', protected: false, bone: 'foot.R', bounds: Object.freeze({ min: Object.freeze([0.03, 0.0, -0.07]), max: Object.freeze([0.14, 0.12, 0.14]) }) }),
  NECK: Object.freeze({ id: 'NECK', protected: true, bone: 'neck', bounds: Object.freeze({ min: Object.freeze([-0.06, 1.45, -0.06]), max: Object.freeze([0.06, 1.54, 0.06]) }) }),
  HAND_L: Object.freeze({ id: 'HAND_L', protected: true, bone: 'hand.L', bounds: Object.freeze({ min: Object.freeze([-0.29, 0.78, -0.05]), max: Object.freeze([-0.20, 0.89, 0.06]) }) }),
  HAND_R: Object.freeze({ id: 'HAND_R', protected: true, bone: 'hand.R', bounds: Object.freeze({ min: Object.freeze([0.20, 0.78, -0.05]), max: Object.freeze([0.29, 0.89, 0.06]) }) }),
  HEAD: Object.freeze({ id: 'HEAD', protected: true, bone: 'head', bounds: Object.freeze({ min: Object.freeze([-0.18, 1.53, -0.13]), max: Object.freeze([0.18, 1.80, 0.13]) }) }),
});

const _LEGACY_MOTION_FIT = Object.freeze({
  preset: 'humanoid',
  archetype: 'agile_biped',
  statureMeters: 1.80,
  strideLengthMeters: 0.76,
  contacts: Object.freeze({
    L: Object.freeze({ bone: 'foot.L', offset: Object.freeze([-0.085, 0, 0.02]) }),
    R: Object.freeze({ bone: 'foot.R', offset: Object.freeze([0.085, 0, 0.02]) }),
  }),
});

function sculptRevC3HighElfHead(grid, open01 = 1.0) {
  const yChin = HEAD_ORIGIN_Y;
  const yCrown = HEAD_ORIGIN_Y + 23; // 176
  const hrx = 9.8;
  const hry = 11.8;
  const hrz = 10.0;

  for (let y = yChin; y <= yCrown; y += 1) {
    const t = (y - yChin) / (yCrown - yChin);
    const dy = (y - HEAD_CENTER_Y) / hry;
    const jawTaper = t < 0.28 ? (0.68 + (t / 0.28) * 0.32) : 1.0;
    const rowRx = Math.max(3.6, hrx * jawTaper);

    for (let z = HEAD_CENTER_Z - 12; z <= HEAD_CENTER_Z + 12; z += 1) {
      const dz = (z - HEAD_CENTER_Z) / hrz;
      const isFront = dz >= 0;
      const exp = isFront
        ? (t >= 0.16 && t < 0.60 ? 3.6 : 2.35)
        : 2.05;

      for (let x = CX - 12; x <= CX + 12; x += 1) {
        const dx = (x - CX) / rowRx;
        const val = Math.pow(Math.abs(dx), exp)
          + Math.pow(Math.abs(dy), 2.3)
          + Math.pow(Math.abs(dz), exp);
        if (val > 1.0) continue;

        let col = PALETTE.skin;
        if (t < 0.12 && dz < 0.25) col = PALETTE.skinShadow;
        else if (t > 0.72 && dz > 0.15) col = PALETTE.skinHighlight;
        else if (Math.abs(dx) > 0.65 && dz > 0.2 && t > 0.28 && t < 0.50) {
          col = lerpColorHex(PALETTE.skin, PALETTE.skinHighlight, 0.42);
        }
        grid.set(x, y, z, col, 'skin_living');
      }
    }
  }

  // Sleek long pointed elven ears sweeping back and upward (elf_long).
  for (const sgn of [-1, 1]) {
    for (let i = 0; i <= 7; i += 1) {
      const ex = CX + sgn * (9 + i);
      const ey = 163 + Math.floor(i * 0.8);
      const ez = HEAD_CENTER_Z - 1 - Math.floor(i * 0.45);
      grid.set(ex, ey, ez, PALETTE.skin, 'skin_living');
      if (i < 6) {
        grid.set(ex, ey + 1, ez, PALETTE.skinHighlight, 'skin_living');
        grid.set(ex, ey, ez - 1, PALETTE.skinShadow, 'skin_living');
      }
      if (i < 4) {
        grid.set(ex, ey - 1, ez, PALETTE.skinShadow, 'skin_living');
      }
    }
  }

  // Delicate protruding 1v nose bridge and tip (no dark nose holes).
  grid.box(CX - 1, 161, FACE_EYE_Z, CX, 164, FACE_EYE_Z, PALETTE.skinHighlight, 'skin_living');
  grid.box(CX - 1, 161, FACE_EYE_Z + 1, CX, 162, FACE_EYE_Z + 1, PALETTE.skin, 'skin_living');
  grid.set(CX - 1, 160, FACE_EYE_Z, PALETTE.skinShadow, 'skin_living');
  grid.set(CX, 160, FACE_EYE_Z, PALETTE.skinShadow, 'skin_living');

  // Soft neutral mouth plate (flush).
  grid.box(CX - 2, 157, FACE_EYE_Z, CX + 1, 157, FACE_EYE_Z, PALETTE.skinLip, 'skin_living');
  grid.set(CX - 2, 157, FACE_EYE_Z, PALETTE.skinLipCorner, 'skin_living');
  grid.set(CX + 1, 157, FACE_EYE_Z, PALETTE.skinLipCorner, 'skin_living');

  // Rev C3 4x2 Crisp RPG Voxel Eyes (recessDepthV = 1) with flush eyelid shutter.
  const eyeStarts = [CX - 6, CX + 2];
  const corneaZ = FACE_EYE_Z - 1;
  for (let sideIdx = 0; sideIdx < 2; sideIdx += 1) {
    const x0 = eyeStarts[sideIdx];
    const isLeft = sideIdx === 0;
    const outerX = isLeft ? x0 - 1 : x0 + 4;

    // Clear 1v-recessed front aperture flush with orbitFrontZ (FACE_EYE_Z)
    grid.clearBox(x0, EYE_Y0, FACE_EYE_Z, x0 + 3, EYE_Y0 + 1, FACE_EYE_Z + 1);
    grid.box(x0, EYE_Y0, corneaZ - 1, x0 + 3, EYE_Y0 + 1, corneaZ - 1, PALETTE.eyeBacking, 'matte_voxel');

    for (let ix = 0; ix < 4; ix += 1) {
      const gx = x0 + ix;
      let topCol = PALETTE.sclera;
      let botCol = PALETTE.sclera;
      if (ix === 1) {
        topCol = PALETTE.pupil;
        botCol = PALETTE.irisDark;
      } else if (ix === 2) {
        topCol = PALETTE.irisGlint;
        botCol = PALETTE.iris;
      }
      grid.set(gx, EYE_Y0 + 1, corneaZ, topCol, 'eye_cornea');
      grid.set(gx, EYE_Y0, corneaZ, botCol, 'eye_cornea');
    }

    grid.box(x0, EYE_Y0 - 1, FACE_EYE_Z, x0 + 3, EYE_Y0 - 1, FACE_EYE_Z, PALETTE.eyelid, 'eyelid_skin');
    grid.box(x0, EYE_Y0 + 2, FACE_EYE_Z, x0 + 3, EYE_Y0 + 2, FACE_EYE_Z, PALETTE.eyelid, 'eyelid_skin');
    grid.set(outerX, EYE_Y0 + 2, FACE_EYE_Z, PALETTE.lash, 'eyelid_skin');

    if (open01 < 0.75) {
      grid.box(x0, EYE_Y0 + 1, corneaZ, x0 + 3, EYE_Y0 + 1, FACE_EYE_Z, PALETTE.eyelid, 'eyelid_skin');
      grid.set(outerX, EYE_Y0 + 1, FACE_EYE_Z, PALETTE.lash, 'eyelid_skin');
    }
    if (open01 < 0.25) {
      grid.box(x0, EYE_Y0, corneaZ, x0 + 3, EYE_Y0, FACE_EYE_Z, PALETTE.lash, 'eyelid_skin');
      grid.set(outerX, EYE_Y0, FACE_EYE_Z, PALETTE.lash, 'eyelid_skin');
    }

    grid.box(x0, EYE_Y0 + 3, FACE_EYE_Z, x0 + 3, EYE_Y0 + 3, FACE_EYE_Z, PALETTE.brow, 'voxel_character_hair');
  }

  // Flowing silver-white high-elf hair leaving ears and brows clearly exposed.
  for (let y = 169; y <= 179; y += 1) {
    const t = (y - 169) / 10;
    const hr = 10.6 - t * 2.0;
    for (let z = HEAD_CENTER_Z - 11; z <= HEAD_CENTER_Z + 8; z += 1) {
      const dz = (z - (HEAD_CENTER_Z - 1)) / 11.2;
      for (let x = CX - 11; x <= CX + 11; x += 1) {
        const dx = (x - CX) / hr;
        if (dx * dx + dz * dz > 1.0) continue;
        if (z > HEAD_CENTER_Z + 4 && y < 173) continue;
        const col = (x + y) % 5 === 0 ? PALETTE.hairHighlight : (y < 171 ? PALETTE.hairShadow : PALETTE.hair);
        grid.set(x, y, z, col, 'voxel_character_hair');
      }
    }
  }
  // Long straight silver back drape
  grid.box(CX - 8, 146, HEAD_CENTER_Z - 11, CX + 8, 170, HEAD_CENTER_Z - 7, PALETTE.hairShadow, 'voxel_character_hair');
  grid.box(CX - 6, 134, HEAD_CENTER_Z - 11, CX + 6, 146, HEAD_CENTER_Z - 8, PALETTE.hair, 'voxel_character_hair');
  grid.box(CX - 4, 128, HEAD_CENTER_Z - 10, CX + 4, 134, HEAD_CENTER_Z - 9, PALETTE.hairHighlight, 'voxel_character_hair');

  // Delicate skull-hugging curved astral silver circlet with sky-blue starlight gem (zero protruding wings)
  for (let x = CX - 9; x <= CX + 9; x += 1) {
    let zSurf = -1;
    for (let z = HEAD_CENTER_Z + 11; z >= HEAD_CENTER_Z - 2; z -= 1) {
      if (grid.isSolid(x, 172, z)) {
        zSurf = z;
        break;
      }
    }
    if (zSurf >= HEAD_CENTER_Z) {
      grid.set(x, 172, zSurf, PALETTE.circletSilver, 'voxel_character_metal');
      if (Math.abs(x - CX) <= 6) {
        grid.set(x, 172, zSurf + 1, PALETTE.circletSilver, 'voxel_character_metal');
      }
    }
  }
  let centerGemZ = HEAD_CENTER_Z + 8;
  for (let z = HEAD_CENTER_Z + 11; z >= HEAD_CENTER_Z; z -= 1) {
    if (grid.isSolid(CX, 172, z)) { centerGemZ = z; break; }
  }
  grid.box(CX - 1, 172, centerGemZ, CX, 173, centerGemZ, PALETTE.astralGem, 'emissive_glass');
  grid.set(CX - 1, 174, centerGemZ - 1, PALETTE.circletSilver, 'voxel_character_metal');
  grid.set(CX, 174, centerGemZ - 1, PALETTE.circletSilver, 'voxel_character_metal');
}

function sculptAstralHighElfGrid(open01 = 1.0) {
  const grid = new VoxelCraftGrid(GRID_X, GRID_Y, GRID_Z, {
    voxelSizeMeters: _LEGACY_VOXEL_SIZE_METERS,
    materialKeys: [...MATERIAL_KEYS],
  });

  // 1. Grounded Scholarly Boots (y = 0..14)
  for (const sgn of [-1, 1]) {
    const lx = CX + sgn * 8;
    grid.box(lx - 3, 0, CZ - 5, lx + 3, 2, CZ + 11, PALETTE.bootSole, 'voxel_character_leather');
    grid.box(lx - 3, 3, CZ - 5, lx + 3, 9, CZ + 9, PALETTE.boot, 'voxel_character_leather');
    grid.box(lx - 3, 10, CZ - 4, lx + 3, 16, CZ + 4, PALETTE.boot, 'voxel_character_leather');
    grid.box(lx - 4, 15, CZ - 5, lx + 4, 17, CZ + 5, PALETTE.attireSecondary, 'voxel_character_trim_shared');
  }

  // 2. Tall Slender Fitted Trousers (legs y = 17..90)
  for (const sgn of [-1, 1]) {
    const lx = CX + sgn * 8;
    grid.sculptTaperedSpine(
      [
        { x: lx, y: 17, z: CZ, rx: 3.9, rz: 4.2, color: PALETTE.trouserDark },
        { x: lx, y: 48, z: CZ, rx: 4.8, rz: 5.0, color: PALETTE.trouser },
        { x: lx, y: 90, z: CZ, rx: 5.9, rz: 6.0, color: PALETTE.trouser },
      ],
      { matKey: 'voxel_character_attire_shared', stepsPerSeg: 10 }
    );
  }

  // 3. Pelvis & Fitted Under-Tunic Base (y = 88..102)
  grid.sculptTaperedSpine(
    [
      { x: CX, y: 89, z: CZ, rx: 12.8, rz: 10.2, color: PALETTE.trouserDark },
      { x: CX, y: 97, z: CZ, rx: 12.2, rz: 10.6, color: PALETTE.attirePrimaryDark },
      { x: CX, y: 103, z: CZ, rx: 11.4, rz: 10.4, color: PALETTE.attirePrimary },
    ],
    { matKey: 'voxel_character_attire_shared', stepsPerSeg: 8 }
  );

  // Curved elliptic silver-trimmed waist belt (hugs waist contour cleanly)
  grid.sculptTaperedSpine(
    [
      { x: CX, y: 99, z: CZ, rx: 12.6, rz: 10.9, color: PALETTE.belt },
      { x: CX, y: 102, z: CZ, rx: 12.2, rz: 10.7, color: PALETTE.belt },
    ],
    { matKey: 'voxel_character_leather', stepsPerSeg: 4 }
  );
  grid.box(CX - 2, 99, CZ + 11, CX + 2, 102, CZ + 11, PALETTE.buckle, 'voxel_character_metal');

  // 4. Tall Graceful Fitted Torso Under-Tunic (y = 103..145) with natural ~0.26m chest/back curvature
  grid.sculptTaperedSpine(
    [
      { x: CX, y: 103, z: CZ, rx: 11.4, rz: 10.4, color: PALETTE.attirePrimary },
      { x: CX, y: 122, z: CZ, rx: 13.4, rz: 12.0, color: PALETTE.attirePrimary },
      { x: CX, y: 141, z: CZ, rx: 16.0, rz: 12.8, color: PALETTE.attirePrimary },
      { x: CX, y: 145, z: CZ, rx: 12.4, rz: 9.8, color: PALETTE.attirePrimaryDark },
    ],
    { matKey: 'voxel_character_attire_shared', stepsPerSeg: 12 }
  );
  // Subtle silver geometric seam & collar trim
  grid.box(CX - 1, 103, CZ + 12, CX + 1, 143, CZ + 12, PALETTE.attireSecondary, 'voxel_character_trim_shared');
  grid.box(CX - 5, 143, CZ - 6, CX + 5, 145, CZ + 8, PALETTE.attireSecondary, 'voxel_character_trim_shared');
  grid.set(CX, 134, CZ + 13, PALETTE.astralGem, 'emissive_glass');

  // 5. Graceful Fitted Arms & Sculpted Hands
  for (const sgn of [-1, 1]) {
    const sx = CX + sgn * 17;
    const ex = CX + sgn * 20;
    const hx = CX + sgn * 21;
    grid.sculptTaperedSpine(
      [
        { x: sx, y: 141, z: CZ, rx: 3.9, rz: 3.9, color: PALETTE.attirePrimary },
        { x: ex, y: 114, z: CZ, rx: 3.2, rz: 3.2, color: PALETTE.attirePrimaryDark },
        { x: hx, y: 89, z: CZ + 1, rx: 2.8, rz: 2.8, color: PALETTE.attirePrimary },
      ],
      { matKey: 'voxel_character_attire_shared', stepsPerSeg: 10 }
    );
    grid.box(hx - 2, 88, CZ - 2, hx + 2, 91, CZ + 3, PALETTE.attireSecondary, 'voxel_character_trim_shared');
    grid.box(hx - 2, 82, CZ - 1, hx + 2, 87, CZ + 3, PALETTE.skin, 'skin_living');
    grid.box(hx - 2, 78, CZ, hx + 2, 81, CZ + 3, PALETTE.skinShadow, 'skin_living');
    grid.set(hx - sgn * 3, 83, CZ + 3, PALETTE.skin, 'skin_living');
    grid.set(hx - sgn * 3, 82, CZ + 4, PALETTE.skin, 'skin_living');
  }

  // 6. Slender Neck column
  grid.sculptTaperedSpine(
    [
      { x: CX, y: 144, z: CZ, rx: 4.8, rz: 4.6, color: PALETTE.skinShadow },
      { x: CX, y: 154, z: CZ, rx: 4.2, rz: 4.2, color: PALETTE.skin },
    ],
    { matKey: 'skin_living', stepsPerSeg: 6 }
  );

  // 7. Rev C3 Dual-Exponent High-Elf Head + 4x2 RPG Eyes
  sculptRevC3HighElfHead(grid, open01);

  grid.pruneFloatingVoxels({ policy: 'ground' });
  return grid;
}

function _legacy_buildVisual(ctx = {}) {
  const lod = Math.max(0, Math.min(2, Number(ctx.lod ?? ctx.lodLevel ?? 0) | 0));
  const open01 = Number.isFinite(ctx.open01)
    ? ctx.open01
    : Number.isFinite(ctx.eyelidOpen01)
      ? ctx.eyelidOpen01
      : 1.0;
  const grid = sculptAstralHighElfGrid(open01);
  ctx?.inspectGrid?.(grid, 'root');
  return buildCraftAssetHandle(ASSET_ID, grid, {
    lodLevel: lod,
    aoStrength: 0.90,
    heightGroundShade: 0.08,
    pivotOrigin: 'feet_bottom_center',
  });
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


export const VOXEL_SIZE_METERS = _MOD_VOXEL_SIZE_METERS;

const _MOD_RACE_SPEC = Object.freeze({
  assetId: 'c2_rc_race_astral_high_elf',
  shortId: 'astral_high_elf',
  name: 'Astral Observatory High Elf',
  statureMeters: 1.8,
  hasCrownHeadwear: true,
  extraHeadroomM: 0.34,
  speciesTaxonomy: SPECIES_TAXONOMY,
  sculptSpeciesParts: null,
  defaults: Object.freeze({
    buildId: 'standard',
    facePresetId: 'steppe_heroic_01',
    hairstyleId: 'shoulder_waves_04',
    eyebrowId: 'arched_refined_01',
    beardId: 'none',
    earHornAttachmentId: 'elf_pointed_01',
    tattooScarId: 'none',
    eyePupilStyle: 'round',
    skinToneHex: 0xf5e6d8,
    hairColorHex: 0xe5e7eb,
    eyeIrisHex: 0x60a5fa,
    underTunicMainHex: 0x1e40af,
    underTunicShadeHex: 0x1e3a8a,
    underTunicTrimHex: 0xe2e8f0,
    trouserMainHex: 0xe2e8f0,
    trouserShadeHex: 0xcbd5e1,
    bootHex: 0x3b4252,
  }),
});

const _MOD_CONTRACTS = createModularRaceContracts({
  assetId: ASSET_ID,
  facePresetId: 'steppe_heroic_01',
  statureMeters: 1.8,
  irisHex: '#60a5fa',
  eyelidHex: '#d4b89e',
  pupilStyle: 'round',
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
    statureMeters: 1.8,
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
