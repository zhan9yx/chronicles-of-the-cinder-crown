/**
 * @file src/content/packs/races_classes/standalone/race_wood_elf.js
 * Standalone Tier C (0.010m) Rev C3 playable race module for
 * Emerald Bough Wood Elf (`c2_rc_race_wood_elf`, ref `c7_face_elf`).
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

export const ASSET_ID = 'c2_rc_race_wood_elf';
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
  'mat_slot_07', 'mat_slot_08', 'mat_slot_09', 'mat_slot_10',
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
  skin: 0xd6aa84,
  skinShadow: 0xc28f67,
  skinHighlight: 0xe5be9b,
  skinLip: 0xc98b70,
  skinLipCorner: 0xb2755c,
  eyelid: 0xc28f67,
  lash: 0x222c14,
  hair: 0x3f6212,
  hairShadow: 0x2b450b,
  hairHighlight: 0x588220,
  brow: 0x334d11,
  leafClasp: 0xa3b18a,
  sclera: 0xe4ded3,
  pupil: 0x131720,
  iris: 0x16a34a,
  irisDark: 0x0f6b30,
  irisGlint: 0xcfe8ff,
  eyeBacking: 0x121016,
  attirePrimary: 0x2f6323,
  attirePrimaryDark: 0x1f4517,
  attireSecondary: 0xa3b18a,
  trouser: 0x3b4d2b,
  trouserDark: 0x29361e,
  boot: 0x422b1b,
  bootSole: 0x291a10,
  belt: 0x4d3420,
  buckle: 0xa3b18a,
});

// Grid layout (1 voxel = 0.010m). Stature 1.74m, sleek slender elven build.
const GRID_X = 72;
const GRID_Y = 196;
const GRID_Z = 56;
const CX = 36;
const CZ = 28;
const HEAD_ORIGIN_Y = 148;
const HEAD_CENTER_Y = 161;
const HEAD_CENTER_Z = CZ;
const FACE_EYE_Z = HEAD_CENTER_Z + 9;
const EYE_Y0 = 159; // eye occupies y = 159..160 (2v tall)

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
  name: 'Emerald Bough Wood Elf',
  tier: 'C',
  revision: 'Rev C3',
  voxelSizeMeters: _LEGACY_VOXEL_SIZE_METERS,
  statureMeters: 1.74,
  footPlaneY: 0,
  fittedUnderTunic: true,
  hasWeldedGear: false,
  materialChannelRefs: Object.freeze({
    eyeCornea: 30,
    eyelidSkin: 31,
    skinLiving: 32,
  }),
  speciesTaxonomy: SPECIES_TAXONOMY,
  tags: Object.freeze(['race', 'elf', 'wood_elf', 'tier_c', 'rev_c3', 'standalone']),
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
    center: Object.freeze([-0.045, 1.6, 0.095]),
    bounds: Object.freeze({
      min: Object.freeze([-0.065, 1.59, 0.095]),
      max: Object.freeze([-0.025, 1.61, 0.095]),
      minX: -0.065,
      maxX: -0.025,
      minY: 1.59,
      maxY: 1.61,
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
    center: Object.freeze([0.035, 1.6, 0.095]),
    bounds: Object.freeze({
      min: Object.freeze([0.015, 1.59, 0.095]),
      max: Object.freeze([0.055, 1.61, 0.095]),
      minX: 0.015,
      maxX: 0.055,
      minY: 1.59,
      maxY: 1.61,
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
      lashHex: '#222c14',
      eyelidHex: '#c28f67',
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
          hex: '#334d11',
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
          hex: '#334d11',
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
      lipHex: '#c98b70',
      lipCornerHex: '#b2755c',
      backingHex: '#331614',
      teethHex: '#e4ded3',
      preserveMustache: false,
    },
    overlays: {
      cheekFlush01: 0.0,
      cheekFlushHex: '#d97b62',
      cheekBounds: {
        L: { min: [-0.065, 0.08, 0.07], max: [-0.025, 0.105, 0.10] },
        R: { min: [0.025, 0.08, 0.07], max: [0.065, 0.105, 0.10] },
      },
      eyeGlow01: 0.0,
      eyeGlowHex: '#4ade80',
    },
  },
});

const _LEGACY_BONES = Object.freeze({
  root: Object.freeze({ parent: null, pos: Object.freeze([0, 0, 0]) }),
  pelvis: Object.freeze({ parent: 'root', pos: Object.freeze([0, 0.90, 0]) }),
  spine: Object.freeze({ parent: 'pelvis', pos: Object.freeze([0, 0.13, 0]) }),
  chest: Object.freeze({ parent: 'spine', pos: Object.freeze([0, 0.20, 0]) }),
  neck: Object.freeze({ parent: 'chest', pos: Object.freeze([0, 0.18, 0]) }),
  head: Object.freeze({ parent: 'neck', pos: Object.freeze([0, 0.07, 0]) }),
  'shoulder.L': Object.freeze({ parent: 'chest', pos: Object.freeze([-0.13, 0.15, 0]) }),
  'shoulder.R': Object.freeze({ parent: 'chest', pos: Object.freeze([0.13, 0.15, 0]) }),
  'upperArm.L': Object.freeze({ parent: 'shoulder.L', pos: Object.freeze([-0.07, -0.02, 0]) }),
  'upperArm.R': Object.freeze({ parent: 'shoulder.R', pos: Object.freeze([0.07, -0.02, 0]) }),
  'forearm.L': Object.freeze({ parent: 'upperArm.L', pos: Object.freeze([-0.02, -0.28, 0]) }),
  'forearm.R': Object.freeze({ parent: 'upperArm.R', pos: Object.freeze([0.02, -0.28, 0]) }),
  'hand.L': Object.freeze({ parent: 'forearm.L', pos: Object.freeze([-0.01, -0.26, 0.01]) }),
  'hand.R': Object.freeze({ parent: 'forearm.R', pos: Object.freeze([0.01, -0.26, 0.01]) }),
  'thigh.L': Object.freeze({ parent: 'pelvis', pos: Object.freeze([-0.09, -0.04, 0]) }),
  'thigh.R': Object.freeze({ parent: 'pelvis', pos: Object.freeze([0.09, -0.04, 0]) }),
  'shin.L': Object.freeze({ parent: 'thigh.L', pos: Object.freeze([0, -0.42, 0]) }),
  'shin.R': Object.freeze({ parent: 'thigh.R', pos: Object.freeze([0, -0.42, 0]) }),
  'foot.L': Object.freeze({ parent: 'shin.L', pos: Object.freeze([0, -0.36, 0.02]) }),
  'foot.R': Object.freeze({ parent: 'shin.R', pos: Object.freeze([0, -0.36, 0.02]) }),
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
  'cape.root': Object.freeze({ bone: 'chest', pos: Object.freeze([0, 0.17, -0.10]), rot: Object.freeze([0, 0, 0]) }),
  'head.crown': Object.freeze({ bone: 'head', pos: Object.freeze([0, 0.25, 0.0]), rot: Object.freeze([0, 0, 0]) }),
  'head.face': Object.freeze({ bone: 'head', pos: Object.freeze([0, 0.11, 0.11]), rot: Object.freeze([0, 0, 0]) }),
});

const _LEGACY_BODY_MASK = Object.freeze({
  CHEST: Object.freeze({ id: 'CHEST', protected: false, bone: 'chest', bounds: Object.freeze({ min: Object.freeze([-0.17, 1.20, -0.11]), max: Object.freeze([0.17, 1.41, 0.11]) }) }),
  BACK: Object.freeze({ id: 'BACK', protected: false, bone: 'chest', bounds: Object.freeze({ min: Object.freeze([-0.17, 1.10, -0.12]), max: Object.freeze([0.17, 1.41, -0.02]) }) }),
  ABDOMEN: Object.freeze({ id: 'ABDOMEN', protected: false, bone: 'spine', bounds: Object.freeze({ min: Object.freeze([-0.14, 0.99, -0.10]), max: Object.freeze([0.14, 1.20, 0.10]) }) }),
  PELVIS: Object.freeze({ id: 'PELVIS', protected: false, bone: 'pelvis', bounds: Object.freeze({ min: Object.freeze([-0.16, 0.87, -0.10]), max: Object.freeze([0.16, 0.99, 0.10]) }) }),
  UPPER_ARM_L: Object.freeze({ id: 'UPPER_ARM_L', protected: false, bone: 'upperArm.L', bounds: Object.freeze({ min: Object.freeze([-0.25, 1.11, -0.06]), max: Object.freeze([-0.15, 1.39, 0.06]) }) }),
  UPPER_ARM_R: Object.freeze({ id: 'UPPER_ARM_R', protected: false, bone: 'upperArm.R', bounds: Object.freeze({ min: Object.freeze([0.15, 1.11, -0.06]), max: Object.freeze([0.25, 1.39, 0.06]) }) }),
  FOREARM_L: Object.freeze({ id: 'FOREARM_L', protected: false, bone: 'forearm.L', bounds: Object.freeze({ min: Object.freeze([-0.27, 0.86, -0.05]), max: Object.freeze([-0.18, 1.11, 0.05]) }) }),
  FOREARM_R: Object.freeze({ id: 'FOREARM_R', protected: false, bone: 'forearm.R', bounds: Object.freeze({ min: Object.freeze([0.18, 0.86, -0.05]), max: Object.freeze([0.27, 1.11, 0.05]) }) }),
  THIGH_L: Object.freeze({ id: 'THIGH_L', protected: false, bone: 'thigh.L', bounds: Object.freeze({ min: Object.freeze([-0.15, 0.46, -0.08]), max: Object.freeze([-0.02, 0.87, 0.08]) }) }),
  THIGH_R: Object.freeze({ id: 'THIGH_R', protected: false, bone: 'thigh.R', bounds: Object.freeze({ min: Object.freeze([0.02, 0.46, -0.08]), max: Object.freeze([0.15, 0.87, 0.08]) }) }),
  SHIN_L: Object.freeze({ id: 'SHIN_L', protected: false, bone: 'shin.L', bounds: Object.freeze({ min: Object.freeze([-0.14, 0.12, -0.07]), max: Object.freeze([-0.03, 0.46, 0.07]) }) }),
  SHIN_R: Object.freeze({ id: 'SHIN_R', protected: false, bone: 'shin.R', bounds: Object.freeze({ min: Object.freeze([0.03, 0.12, -0.07]), max: Object.freeze([0.14, 0.46, 0.07]) }) }),
  FOOT_L: Object.freeze({ id: 'FOOT_L', protected: false, bone: 'foot.L', bounds: Object.freeze({ min: Object.freeze([-0.14, 0.0, -0.07]), max: Object.freeze([-0.03, 0.12, 0.14]) }) }),
  FOOT_R: Object.freeze({ id: 'FOOT_R', protected: false, bone: 'foot.R', bounds: Object.freeze({ min: Object.freeze([0.03, 0.0, -0.07]), max: Object.freeze([0.14, 0.12, 0.14]) }) }),
  NECK: Object.freeze({ id: 'NECK', protected: true, bone: 'neck', bounds: Object.freeze({ min: Object.freeze([-0.06, 1.40, -0.06]), max: Object.freeze([0.06, 1.49, 0.06]) }) }),
  HAND_L: Object.freeze({ id: 'HAND_L', protected: true, bone: 'hand.L', bounds: Object.freeze({ min: Object.freeze([-0.28, 0.76, -0.05]), max: Object.freeze([-0.19, 0.86, 0.06]) }) }),
  HAND_R: Object.freeze({ id: 'HAND_R', protected: true, bone: 'hand.R', bounds: Object.freeze({ min: Object.freeze([0.19, 0.76, -0.05]), max: Object.freeze([0.28, 0.86, 0.06]) }) }),
  HEAD: Object.freeze({ id: 'HEAD', protected: true, bone: 'head', bounds: Object.freeze({ min: Object.freeze([-0.18, 1.48, -0.13]), max: Object.freeze([0.18, 1.75, 0.13]) }) }),
});

const _LEGACY_MOTION_FIT = Object.freeze({
  preset: 'humanoid',
  archetype: 'agile_biped',
  statureMeters: 1.74,
  strideLengthMeters: 0.78,
  contacts: Object.freeze({
    L: Object.freeze({ bone: 'foot.L', offset: Object.freeze([-0.085, 0, 0.02]) }),
    R: Object.freeze({ bone: 'foot.R', offset: Object.freeze([0.085, 0, 0.02]) }),
  }),
});

function sculptRevC3ElvenHead(grid, open01 = 1.0) {
  const yChin = HEAD_ORIGIN_Y;
  const yCrown = HEAD_ORIGIN_Y + 23; // 171
  const hrx = 9.8; // sleeker elven cranium
  const hry = 11.8;
  const hrz = 10.0;

  for (let y = yChin; y <= yCrown; y += 1) {
    const t = (y - yChin) / (yCrown - yChin);
    const dy = (y - HEAD_CENTER_Y) / hry;
    // Sleeker tapered elven jaw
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
          col = lerpColorHex(PALETTE.skin, PALETTE.skinHighlight, 0.40);
        }
        grid.set(x, y, z, col, 'skin_living');
      }
    }
  }

  // Sleek long pointed elven ears sweeping back and upward (elf_long).
  for (const sgn of [-1, 1]) {
    for (let i = 0; i <= 7; i += 1) {
      const ex = CX + sgn * (9 + i);
      const ey = 158 + Math.floor(i * 0.75);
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
  grid.box(CX - 1, 156, FACE_EYE_Z, CX, 159, FACE_EYE_Z, PALETTE.skinHighlight, 'skin_living');
  grid.box(CX - 1, 156, FACE_EYE_Z + 1, CX, 157, FACE_EYE_Z + 1, PALETTE.skin, 'skin_living');
  grid.set(CX - 1, 155, FACE_EYE_Z, PALETTE.skinShadow, 'skin_living');
  grid.set(CX, 155, FACE_EYE_Z, PALETTE.skinShadow, 'skin_living');

  // Soft neutral mouth plate (flush).
  grid.box(CX - 2, 152, FACE_EYE_Z, CX + 1, 152, FACE_EYE_Z, PALETTE.skinLip, 'skin_living');
  grid.set(CX - 2, 152, FACE_EYE_Z, PALETTE.skinLipCorner, 'skin_living');
  grid.set(CX + 1, 152, FACE_EYE_Z, PALETTE.skinLipCorner, 'skin_living');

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

  // Forest-green swept-back hair leaving ears and brows clearly exposed.
  for (let y = 164; y <= 174; y += 1) {
    const t = (y - 164) / 10;
    const hr = 10.6 - t * 2.0;
    for (let z = HEAD_CENTER_Z - 11; z <= HEAD_CENTER_Z + 8; z += 1) {
      const dz = (z - (HEAD_CENTER_Z - 1)) / 11.2;
      for (let x = CX - 11; x <= CX + 11; x += 1) {
        const dx = (x - CX) / hr;
        if (dx * dx + dz * dz > 1.0) continue;
        if (z > HEAD_CENTER_Z + 4 && y < 168) continue;
        const col = (x + y) % 5 === 0 ? PALETTE.hairHighlight : (y < 166 ? PALETTE.hairShadow : PALETTE.hair);
        grid.set(x, y, z, col, 'voxel_character_hair');
      }
    }
  }
  // Flowing tapered rear elven hair
  grid.box(CX - 8, 146, HEAD_CENTER_Z - 11, CX + 8, 165, HEAD_CENTER_Z - 7, PALETTE.hairShadow, 'voxel_character_hair');
  grid.box(CX - 6, 138, HEAD_CENTER_Z - 11, CX + 6, 146, HEAD_CENTER_Z - 8, PALETTE.hair, 'voxel_character_hair');
  grid.box(CX - 4, 134, HEAD_CENTER_Z - 10, CX + 4, 138, HEAD_CENTER_Z - 9, PALETTE.hairHighlight, 'voxel_character_hair');
  // Delicate sage-leaf hair clasp on left temple (above brow)
  grid.box(CX - 10, 166, HEAD_CENTER_Z + 3, CX - 9, 168, HEAD_CENTER_Z + 5, PALETTE.leafClasp, 'voxel_character_trim_shared');
}

function sculptWoodElfGrid(open01 = 1.0) {
  const grid = new VoxelCraftGrid(GRID_X, GRID_Y, GRID_Z, {
    voxelSizeMeters: _LEGACY_VOXEL_SIZE_METERS,
    materialKeys: [...MATERIAL_KEYS],
  });

  // 1. Grounded Supple Forest Boots (y = 0..14)
  for (const sgn of [-1, 1]) {
    const lx = CX + sgn * 8;
    grid.box(lx - 3, 0, CZ - 5, lx + 3, 2, CZ + 11, PALETTE.bootSole, 'voxel_character_leather');
    grid.box(lx - 3, 3, CZ - 5, lx + 3, 9, CZ + 9, PALETTE.boot, 'voxel_character_leather');
    grid.box(lx - 3, 10, CZ - 4, lx + 3, 16, CZ + 4, PALETTE.boot, 'voxel_character_leather');
    grid.box(lx - 4, 15, CZ - 5, lx + 4, 17, CZ + 5, PALETTE.attireSecondary, 'voxel_character_trim_shared');
  }

  // 2. Slender Fitted Trousers (legs y = 17..87)
  for (const sgn of [-1, 1]) {
    const lx = CX + sgn * 8;
    grid.sculptTaperedSpine(
      [
        { x: lx, y: 17, z: CZ, rx: 3.9, rz: 4.2, color: PALETTE.trouserDark },
        { x: lx, y: 46, z: CZ, rx: 4.8, rz: 5.0, color: PALETTE.trouser },
        { x: lx, y: 86, z: CZ, rx: 5.9, rz: 6.0, color: PALETTE.trouser },
      ],
      { matKey: 'voxel_character_attire_shared', stepsPerSeg: 10 }
    );
  }

  // 3. Pelvis & Fitted Under-Tunic Base (y = 85..99)
  grid.sculptTaperedSpine(
    [
      { x: CX, y: 86, z: CZ, rx: 12.8, rz: 10.2, color: PALETTE.trouserDark },
      { x: CX, y: 94, z: CZ, rx: 12.2, rz: 10.6, color: PALETTE.attirePrimaryDark },
      { x: CX, y: 99, z: CZ, rx: 11.4, rz: 10.4, color: PALETTE.attirePrimary },
    ],
    { matKey: 'voxel_character_attire_shared', stepsPerSeg: 8 }
  );

  // Curved elliptic leaf-clasp belt (hugs waist contour cleanly)
  grid.sculptTaperedSpine(
    [
      { x: CX, y: 95, z: CZ, rx: 12.6, rz: 10.9, color: PALETTE.belt },
      { x: CX, y: 98, z: CZ, rx: 12.2, rz: 10.7, color: PALETTE.belt },
    ],
    { matKey: 'voxel_character_leather', stepsPerSeg: 4 }
  );
  grid.box(CX - 2, 95, CZ + 11, CX + 2, 98, CZ + 11, PALETTE.buckle, 'voxel_character_metal');

  // 4. Slender Fitted Torso Under-Tunic (y = 99..140) with natural ~0.26m chest depth
  grid.sculptTaperedSpine(
    [
      { x: CX, y: 99, z: CZ, rx: 11.4, rz: 10.4, color: PALETTE.attirePrimary },
      { x: CX, y: 118, z: CZ, rx: 13.2, rz: 12.0, color: PALETTE.attirePrimary },
      { x: CX, y: 136, z: CZ, rx: 15.8, rz: 12.6, color: PALETTE.attirePrimary },
      { x: CX, y: 140, z: CZ, rx: 12.2, rz: 9.8, color: PALETTE.attirePrimaryDark },
    ],
    { matKey: 'voxel_character_attire_shared', stepsPerSeg: 12 }
  );
  // Subtle sage-green seam and collar trim
  grid.box(CX - 1, 99, CZ + 12, CX + 1, 138, CZ + 12, PALETTE.attireSecondary, 'voxel_character_trim_shared');
  grid.box(CX - 5, 138, CZ - 6, CX + 5, 140, CZ + 8, PALETTE.attireSecondary, 'voxel_character_trim_shared');

  // 5. Slender Fitted Arms & Sculpted Hands
  for (const sgn of [-1, 1]) {
    const sx = CX + sgn * 17;
    const ex = CX + sgn * 20;
    const hx = CX + sgn * 21;
    grid.sculptTaperedSpine(
      [
        { x: sx, y: 136, z: CZ, rx: 3.9, rz: 3.9, color: PALETTE.attirePrimary },
        { x: ex, y: 110, z: CZ, rx: 3.2, rz: 3.2, color: PALETTE.attirePrimaryDark },
        { x: hx, y: 86, z: CZ + 1, rx: 2.8, rz: 2.8, color: PALETTE.attirePrimary },
      ],
      { matKey: 'voxel_character_attire_shared', stepsPerSeg: 10 }
    );
    grid.box(hx - 2, 85, CZ - 2, hx + 2, 88, CZ + 3, PALETTE.attireSecondary, 'voxel_character_trim_shared');
    grid.box(hx - 2, 79, CZ - 1, hx + 2, 84, CZ + 3, PALETTE.skin, 'skin_living');
    grid.box(hx - 2, 76, CZ, hx + 2, 78, CZ + 3, PALETTE.skinShadow, 'skin_living');
    grid.set(hx - sgn * 3, 81, CZ + 3, PALETTE.skin, 'skin_living');
    grid.set(hx - sgn * 3, 80, CZ + 4, PALETTE.skin, 'skin_living');
  }

  // 6. Slender Neck column
  grid.sculptTaperedSpine(
    [
      { x: CX, y: 139, z: CZ, rx: 4.8, rz: 4.6, color: PALETTE.skinShadow },
      { x: CX, y: 149, z: CZ, rx: 4.2, rz: 4.2, color: PALETTE.skin },
    ],
    { matKey: 'skin_living', stepsPerSeg: 6 }
  );

  // 7. Rev C3 Dual-Exponent Elven Head + 4x2 RPG Eyes
  sculptRevC3ElvenHead(grid, open01);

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
  const grid = sculptWoodElfGrid(open01);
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
  assetId: 'c2_rc_race_wood_elf',
  shortId: 'wood_elf',
  name: 'Emerald Bough Wood Elf',
  statureMeters: 1.72,
  hasCrownHeadwear: false,
  extraHeadroomM: 0.34,
  speciesTaxonomy: SPECIES_TAXONOMY,
  sculptSpeciesParts: null,
  defaults: Object.freeze({
    buildId: 'petite',
    facePresetId: 'steppe_heroic_01',
    hairstyleId: 'high_ponytail_02',
    eyebrowId: 'arched_refined_01',
    beardId: 'none',
    earHornAttachmentId: 'elf_pointed_01',
    tattooScarId: 'none',
    eyePupilStyle: 'round',
    skinToneHex: 0xd9b896,
    hairColorHex: 0x5a3b22,
    eyeIrisHex: 0x22c55e,
    underTunicMainHex: 0x166534,
    underTunicShadeHex: 0x14532d,
    underTunicTrimHex: 0xb45309,
    trouserMainHex: 0x4b5543,
    trouserShadeHex: 0x343d2e,
    bootHex: 0x5c3c24,
  }),
});

const _MOD_CONTRACTS = createModularRaceContracts({
  assetId: ASSET_ID,
  facePresetId: 'steppe_heroic_01',
  statureMeters: 1.72,
  irisHex: '#22c55e',
  eyelidHex: '#a6825f',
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
    statureMeters: 1.72,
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
