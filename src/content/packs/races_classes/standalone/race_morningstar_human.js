/**
 * @file src/content/packs/races_classes/standalone/race_morningstar_human.js
 * Standalone Tier C (0.010m) Rev C3 playable race module for
 * Morningstar Crown Human (`c2_rc_race_morningstar_human`, ref `c7_face_human`).
 *
 * Self-contained pure-JS micro-voxel sculptor with zero external engine imports,
 * zero top-level build calls, and zero edits to legacy pack files.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  lerpColorHex,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import { createDefaultHumanoidExpressionSpec } from '../../shared/FacialExpressionContract.js';

export const ASSET_ID = 'c2_rc_race_morningstar_human';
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
  skin: 0xdfb18b,
  skinShadow: 0xc99670,
  skinHighlight: 0xebc5a3,
  skinLip: 0xd09278,
  skinLipCorner: 0xbb7d65,
  eyelid: 0xd19874,
  lash: 0x261d18,
  hair: 0x4a3322,
  hairShadow: 0x352316,
  hairHighlight: 0x61442f,
  brow: 0x3c2719,
  sclera: 0xe4ded3,
  pupil: 0x131720,
  iris: 0x28559a,
  irisDark: 0x1a3868,
  irisGlint: 0xcfe8ff,
  eyeBacking: 0x121016,
  attirePrimary: 0x1e3a8a,
  attirePrimaryDark: 0x142862,
  attireSecondary: 0xd9a441,
  trouser: 0x334155,
  trouserDark: 0x232d3b,
  boot: 0x3b2618,
  bootSole: 0x24170f,
  belt: 0x472d1c,
  buckle: 0xd9a441,
});

// Grid layout (1 voxel = 0.010m). Head bottom sits at y=151 -> local head origin y=1.51m.
const GRID_X = 72;
const GRID_Y = 196;
const GRID_Z = 56;
const CX = 36;
const CZ = 28;
const HEAD_ORIGIN_Y = 151;
const HEAD_CENTER_Y = 164;
const HEAD_CENTER_Z = CZ;
const FACE_EYE_Z = HEAD_CENTER_Z + 9; // corneaZ in grid coords -> local z = +0.09m
const EYE_Y0 = 162; // eye occupies y = 162..163 (2v tall), local y = 0.11..0.13m

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'humanoid',
  archetype: 'agile_biped',
  intelligenceTier: 'High',
  dignityTier: 'MischievousSocial',
});

export const ASSET_META = Object.freeze({
  id: ASSET_ID,
  packId: PACK_ID,
  refId: 'c7_face_human',
  name: 'Morningstar Crown Human',
  tier: 'C',
  revision: 'Rev C3',
  voxelSizeMeters: _LEGACY_VOXEL_SIZE_METERS,
  statureMeters: 1.78,
  footPlaneY: 0,
  fittedUnderTunic: true,
  hasWeldedGear: false,
  materialChannelRefs: Object.freeze({
    eyeCornea: 30,
    eyelidSkin: 31,
    skinLiving: 32,
  }),
  speciesTaxonomy: SPECIES_TAXONOMY,
  tags: Object.freeze(['race', 'human', 'morningstar', 'tier_c', 'rev_c3', 'standalone']),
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
    center: Object.freeze([-0.045, 1.63, 0.1]),
    bounds: Object.freeze({
      min: Object.freeze([-0.065, 1.62, 0.1]),
      max: Object.freeze([-0.025, 1.64, 0.1]),
      minX: -0.065,
      maxX: -0.025,
      minY: 1.62,
      maxY: 1.64,
      minZ: 0.1,
      maxZ: 0.1,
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
    center: Object.freeze([0.035, 1.63, 0.1]),
    bounds: Object.freeze({
      min: Object.freeze([0.015, 1.62, 0.1]),
      max: Object.freeze([0.055, 1.64, 0.1]),
      minX: 0.015,
      maxX: 0.055,
      minY: 1.62,
      maxY: 1.64,
      minZ: 0.1,
      maxZ: 0.1,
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
      lashHex: '#261d18',
      eyelidHex: '#d19874',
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
          hex: '#3c2719',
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
          hex: '#3c2719',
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
      lipHex: '#d09278',
      lipCornerHex: '#bb7d65',
      backingHex: '#331614',
      teethHex: '#e4ded3',
      preserveMustache: false,
    },
    overlays: {
      cheekFlush01: 0.0,
      cheekFlushHex: '#de7868',
      cheekBounds: {
        L: { min: [-0.07, 0.08, 0.07], max: [-0.03, 0.105, 0.10] },
        R: { min: [0.03, 0.08, 0.07], max: [0.07, 0.105, 0.10] },
      },
      eyeGlow01: 0.0,
      eyeGlowHex: '#7cb5ff',
    },
  },
});

const _LEGACY_BONES = Object.freeze({
  root: Object.freeze({ parent: null, pos: Object.freeze([0, 0, 0]) }),
  pelvis: Object.freeze({ parent: 'root', pos: Object.freeze([0, 0.88, 0]) }),
  spine: Object.freeze({ parent: 'pelvis', pos: Object.freeze([0, 0.14, 0]) }),
  chest: Object.freeze({ parent: 'spine', pos: Object.freeze([0, 0.22, 0]) }),
  neck: Object.freeze({ parent: 'chest', pos: Object.freeze([0, 0.19, 0]) }),
  head: Object.freeze({ parent: 'neck', pos: Object.freeze([0, 0.08, 0]) }),
  'shoulder.L': Object.freeze({ parent: 'chest', pos: Object.freeze([-0.14, 0.16, 0]) }),
  'shoulder.R': Object.freeze({ parent: 'chest', pos: Object.freeze([0.14, 0.16, 0]) }),
  'upperArm.L': Object.freeze({ parent: 'shoulder.L', pos: Object.freeze([-0.08, -0.02, 0]) }),
  'upperArm.R': Object.freeze({ parent: 'shoulder.R', pos: Object.freeze([0.08, -0.02, 0]) }),
  'forearm.L': Object.freeze({ parent: 'upperArm.L', pos: Object.freeze([-0.02, -0.28, 0]) }),
  'forearm.R': Object.freeze({ parent: 'upperArm.R', pos: Object.freeze([0.02, -0.28, 0]) }),
  'hand.L': Object.freeze({ parent: 'forearm.L', pos: Object.freeze([-0.01, -0.26, 0.01]) }),
  'hand.R': Object.freeze({ parent: 'forearm.R', pos: Object.freeze([0.01, -0.26, 0.01]) }),
  'thigh.L': Object.freeze({ parent: 'pelvis', pos: Object.freeze([-0.10, -0.04, 0]) }),
  'thigh.R': Object.freeze({ parent: 'pelvis', pos: Object.freeze([0.10, -0.04, 0]) }),
  'shin.L': Object.freeze({ parent: 'thigh.L', pos: Object.freeze([0, -0.40, 0]) }),
  'shin.R': Object.freeze({ parent: 'thigh.R', pos: Object.freeze([0, -0.40, 0]) }),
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
  'belt.L': Object.freeze({ bone: 'pelvis', pos: Object.freeze([-0.18, 0.04, 0.0]), rot: Object.freeze([0, 0, 0]) }),
  'belt.R': Object.freeze({ bone: 'pelvis', pos: Object.freeze([0.18, 0.04, 0.0]), rot: Object.freeze([0, 0, 0]) }),
  'back.high': Object.freeze({ bone: 'chest', pos: Object.freeze([0, 0.12, -0.13]), rot: Object.freeze([0, 0, 0]) }),
  'back.low': Object.freeze({ bone: 'spine', pos: Object.freeze([0, 0.04, -0.12]), rot: Object.freeze([0, 0, 0]) }),
  'cape.root': Object.freeze({ bone: 'chest', pos: Object.freeze([0, 0.18, -0.11]), rot: Object.freeze([0, 0, 0]) }),
  'head.crown': Object.freeze({ bone: 'head', pos: Object.freeze([0, 0.26, 0.0]), rot: Object.freeze([0, 0, 0]) }),
  'head.face': Object.freeze({ bone: 'head', pos: Object.freeze([0, 0.11, 0.11]), rot: Object.freeze([0, 0, 0]) }),
});

const _LEGACY_BODY_MASK = Object.freeze({
  CHEST: Object.freeze({ id: 'CHEST', protected: false, bone: 'chest', bounds: Object.freeze({ min: Object.freeze([-0.19, 1.22, -0.12]), max: Object.freeze([0.19, 1.44, 0.12]) }) }),
  BACK: Object.freeze({ id: 'BACK', protected: false, bone: 'chest', bounds: Object.freeze({ min: Object.freeze([-0.19, 1.12, -0.13]), max: Object.freeze([0.19, 1.44, -0.02]) }) }),
  ABDOMEN: Object.freeze({ id: 'ABDOMEN', protected: false, bone: 'spine', bounds: Object.freeze({ min: Object.freeze([-0.16, 0.99, -0.11]), max: Object.freeze([0.16, 1.22, 0.11]) }) }),
  PELVIS: Object.freeze({ id: 'PELVIS', protected: false, bone: 'pelvis', bounds: Object.freeze({ min: Object.freeze([-0.18, 0.85, -0.11]), max: Object.freeze([0.18, 0.99, 0.11]) }) }),
  UPPER_ARM_L: Object.freeze({ id: 'UPPER_ARM_L', protected: false, bone: 'upperArm.L', bounds: Object.freeze({ min: Object.freeze([-0.28, 1.13, -0.07]), max: Object.freeze([-0.17, 1.42, 0.07]) }) }),
  UPPER_ARM_R: Object.freeze({ id: 'UPPER_ARM_R', protected: false, bone: 'upperArm.R', bounds: Object.freeze({ min: Object.freeze([0.17, 1.13, -0.07]), max: Object.freeze([0.28, 1.42, 0.07]) }) }),
  FOREARM_L: Object.freeze({ id: 'FOREARM_L', protected: false, bone: 'forearm.L', bounds: Object.freeze({ min: Object.freeze([-0.30, 0.88, -0.06]), max: Object.freeze([-0.20, 1.13, 0.06]) }) }),
  FOREARM_R: Object.freeze({ id: 'FOREARM_R', protected: false, bone: 'forearm.R', bounds: Object.freeze({ min: Object.freeze([0.20, 0.88, -0.06]), max: Object.freeze([0.30, 1.13, 0.06]) }) }),
  THIGH_L: Object.freeze({ id: 'THIGH_L', protected: false, bone: 'thigh.L', bounds: Object.freeze({ min: Object.freeze([-0.17, 0.45, -0.09]), max: Object.freeze([-0.02, 0.85, 0.09]) }) }),
  THIGH_R: Object.freeze({ id: 'THIGH_R', protected: false, bone: 'thigh.R', bounds: Object.freeze({ min: Object.freeze([0.02, 0.45, -0.09]), max: Object.freeze([0.17, 0.85, 0.09]) }) }),
  SHIN_L: Object.freeze({ id: 'SHIN_L', protected: false, bone: 'shin.L', bounds: Object.freeze({ min: Object.freeze([-0.16, 0.12, -0.08]), max: Object.freeze([-0.03, 0.45, 0.08]) }) }),
  SHIN_R: Object.freeze({ id: 'SHIN_R', protected: false, bone: 'shin.R', bounds: Object.freeze({ min: Object.freeze([0.03, 0.12, -0.08]), max: Object.freeze([0.16, 0.45, 0.08]) }) }),
  FOOT_L: Object.freeze({ id: 'FOOT_L', protected: false, bone: 'foot.L', bounds: Object.freeze({ min: Object.freeze([-0.16, 0.0, -0.08]), max: Object.freeze([-0.03, 0.12, 0.14]) }) }),
  FOOT_R: Object.freeze({ id: 'FOOT_R', protected: false, bone: 'foot.R', bounds: Object.freeze({ min: Object.freeze([0.03, 0.0, -0.08]), max: Object.freeze([0.16, 0.12, 0.14]) }) }),
  NECK: Object.freeze({ id: 'NECK', protected: true, bone: 'neck', bounds: Object.freeze({ min: Object.freeze([-0.07, 1.43, -0.06]), max: Object.freeze([0.07, 1.52, 0.06]) }) }),
  HAND_L: Object.freeze({ id: 'HAND_L', protected: true, bone: 'hand.L', bounds: Object.freeze({ min: Object.freeze([-0.31, 0.78, -0.05]), max: Object.freeze([-0.21, 0.88, 0.06]) }) }),
  HAND_R: Object.freeze({ id: 'HAND_R', protected: true, bone: 'hand.R', bounds: Object.freeze({ min: Object.freeze([0.21, 0.78, -0.05]), max: Object.freeze([0.31, 0.88, 0.06]) }) }),
  HEAD: Object.freeze({ id: 'HEAD', protected: true, bone: 'head', bounds: Object.freeze({ min: Object.freeze([-0.14, 1.51, -0.13]), max: Object.freeze([0.14, 1.78, 0.13]) }) }),
});

const _LEGACY_MOTION_FIT = Object.freeze({
  preset: 'humanoid',
  archetype: 'agile_biped',
  statureMeters: 1.78,
  strideLengthMeters: 0.72,
  contacts: Object.freeze({
    L: Object.freeze({ bone: 'foot.L', offset: Object.freeze([-0.095, 0, 0.02]) }),
    R: Object.freeze({ bone: 'foot.R', offset: Object.freeze([0.095, 0, 0.02]) }),
  }),
});

function sculptRevC3Head(grid, open01 = 1.0) {
  const yChin = HEAD_ORIGIN_Y;
  const yCrown = HEAD_ORIGIN_Y + 24; // 175
  const hrx = 10.5;
  const hry = 12.2;
  const hrz = 10.2;

  for (let y = yChin; y <= yCrown; y += 1) {
    const t = (y - yChin) / (yCrown - yChin);
    const dy = (y - HEAD_CENTER_Y) / hry;
    const jawTaper = t < 0.24 ? (0.76 + (t / 0.24) * 0.24) : 1.0;
    const rowRx = Math.max(4.0, hrx * jawTaper);

    for (let z = HEAD_CENTER_Z - 12; z <= HEAD_CENTER_Z + 12; z += 1) {
      const dz = (z - HEAD_CENTER_Z) / hrz;
      const isFront = dz >= 0;
      const exp = isFront
        ? (t >= 0.16 && t < 0.60 ? 3.6 : 2.35)
        : 2.05;

      for (let x = CX - 13; x <= CX + 13; x += 1) {
        const dx = (x - CX) / rowRx;
        const val = Math.pow(Math.abs(dx), exp)
          + Math.pow(Math.abs(dy), 2.3)
          + Math.pow(Math.abs(dz), exp);
        if (val > 1.0) continue;

        let col = PALETTE.skin;
        if (t < 0.12 && dz < 0.25) col = PALETTE.skinShadow;
        else if (t > 0.72 && dz > 0.15) col = PALETTE.skinHighlight;
        else if (Math.abs(dx) > 0.68 && dz > 0.2 && t > 0.28 && t < 0.50) {
          col = lerpColorHex(PALETTE.skin, PALETTE.skinHighlight, 0.35);
        }
        grid.set(x, y, z, col, 'skin_living');
      }
    }
  }

  // Smooth human ears flanking temples.
  for (const sgn of [-1, 1]) {
    const ex = CX + sgn * 10;
    grid.box(ex, 161, HEAD_CENTER_Z - 2, ex + sgn, 165, HEAD_CENTER_Z + 1, PALETTE.skin, 'skin_living');
    grid.set(ex + sgn, 162, HEAD_CENTER_Z - 1, PALETTE.skinShadow, 'skin_living');
    grid.set(ex + sgn, 163, HEAD_CENTER_Z - 1, PALETTE.skinShadow, 'skin_living');
  }

  // Warm protruding 1v nose bridge and tip (no dark nose holes).
  grid.box(CX - 1, 159, FACE_EYE_Z, CX, 162, FACE_EYE_Z, PALETTE.skinHighlight, 'skin_living');
  grid.box(CX - 1, 159, FACE_EYE_Z + 1, CX, 160, FACE_EYE_Z + 1, PALETTE.skin, 'skin_living');
  grid.set(CX - 1, 158, FACE_EYE_Z, PALETTE.skinShadow, 'skin_living');
  grid.set(CX, 158, FACE_EYE_Z, PALETTE.skinShadow, 'skin_living');

  // Soft neutral mouth plate (flush with face).
  grid.box(CX - 2, 155, FACE_EYE_Z, CX + 1, 155, FACE_EYE_Z, PALETTE.skinLip, 'skin_living');
  grid.set(CX - 2, 155, FACE_EYE_Z, PALETTE.skinLipCorner, 'skin_living');
  grid.set(CX + 1, 155, FACE_EYE_Z, PALETTE.skinLipCorner, 'skin_living');

  // Rev C3 4x2 Crisp RPG Voxel Eyes (recessDepthV = 1) with flush eyelid shutter.
  const eyeStarts = [CX - 6, CX + 2]; // L: -6..-3, R: +2..+5
  for (let sideIdx = 0; sideIdx < 2; sideIdx += 1) {
    const x0 = eyeStarts[sideIdx];
    const isLeft = sideIdx === 0;
    const outerX = isLeft ? x0 - 1 : x0 + 4;

    // Clear any protruding front skin in front of the 4x2 eye aperture (recessDepthV = 1)
    grid.clearBox(x0, EYE_Y0, FACE_EYE_Z + 1, x0 + 3, EYE_Y0 + 1, FACE_EYE_Z + 2);

    // Solid dark backing behind corneaZ
    grid.box(x0, EYE_Y0, FACE_EYE_Z - 1, x0 + 3, EYE_Y0 + 1, FACE_EYE_Z - 1, PALETTE.eyeBacking, 'matte_voxel');

    // Fill 4x2 eye_cornea grid at FACE_EYE_Z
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
      grid.set(gx, EYE_Y0 + 1, FACE_EYE_Z, topCol, 'eye_cornea');
      grid.set(gx, EYE_Y0, FACE_EYE_Z, botCol, 'eye_cornea');
    }

    // Flush eyelid_skin upper/lower lids + outer wing lash
    grid.box(x0, EYE_Y0 - 1, FACE_EYE_Z, x0 + 3, EYE_Y0 - 1, FACE_EYE_Z, PALETTE.eyelid, 'eyelid_skin');
    grid.box(x0, EYE_Y0 + 2, FACE_EYE_Z, x0 + 3, EYE_Y0 + 2, FACE_EYE_Z, PALETTE.eyelid, 'eyelid_skin');
    grid.set(outerX, EYE_Y0 + 2, FACE_EYE_Z, PALETTE.lash, 'eyelid_skin');

    if (open01 < 0.75) {
      // Half shutter covers top eye row flush at corneaZ
      grid.box(x0, EYE_Y0 + 1, FACE_EYE_Z, x0 + 3, EYE_Y0 + 1, FACE_EYE_Z, PALETTE.eyelid, 'eyelid_skin');
      grid.set(outerX, EYE_Y0 + 1, FACE_EYE_Z, PALETTE.lash, 'eyelid_skin');
    }
    if (open01 < 0.25) {
      // Closed shutter covers both eye rows completely (zero iris bleed)
      grid.box(x0, EYE_Y0, FACE_EYE_Z, x0 + 3, EYE_Y0, FACE_EYE_Z, PALETTE.lash, 'eyelid_skin');
      grid.set(outerX, EYE_Y0, FACE_EYE_Z, PALETTE.lash, 'eyelid_skin');
    }

    // Clean brow bar 1v above upper lid
    grid.box(x0, EYE_Y0 + 3, FACE_EYE_Z, x0 + 3, EYE_Y0 + 3, FACE_EYE_Z, PALETTE.brow, 'voxel_character_hair');
  }

  // Swept noble Morningstar chestnut hair leaving clear brow & eye clearance.
  for (let y = 167; y <= 178; y += 1) {
    const t = (y - 167) / 11;
    const hr = 11.2 - t * 2.2;
    for (let z = HEAD_CENTER_Z - 12; z <= HEAD_CENTER_Z + 9; z += 1) {
      const dz = (z - (HEAD_CENTER_Z - 1)) / 11.5;
      for (let x = CX - 12; x <= CX + 12; x += 1) {
        const dx = (x - CX) / hr;
        if (dx * dx + dz * dz > 1.0) continue;
        // Keep forehead above brows open
        if (z > HEAD_CENTER_Z + 5 && y < 171) continue;
        const col = (x + y) % 5 === 0 ? PALETTE.hairHighlight : (y < 169 ? PALETTE.hairShadow : PALETTE.hair);
        grid.set(x, y, z, col, 'voxel_character_hair');
      }
    }
  }
  // Back hair drape down to nape
  grid.box(CX - 9, 155, HEAD_CENTER_Z - 11, CX + 9, 168, HEAD_CENTER_Z - 7, PALETTE.hairShadow, 'voxel_character_hair');
  grid.box(CX - 7, 153, HEAD_CENTER_Z - 11, CX + 7, 155, HEAD_CENTER_Z - 8, PALETTE.hair, 'voxel_character_hair');
  // Subtle skull-hugging curved gold crown-trim headband resting high above brows (zero protruding wings)
  for (let x = CX - 9; x <= CX + 9; x += 1) {
    let zSurf = -1;
    for (let z = HEAD_CENTER_Z + 11; z >= HEAD_CENTER_Z - 2; z -= 1) {
      if (grid.isSolid(x, 171, z)) { zSurf = z; break; }
    }
    if (zSurf >= HEAD_CENTER_Z) {
      grid.set(x, 171, zSurf, PALETTE.attireSecondary, 'voxel_character_trim_shared');
      if (Math.abs(x - CX) <= 6) {
        grid.set(x, 171, zSurf + 1, PALETTE.attireSecondary, 'voxel_character_trim_shared');
      }
    }
  }
}

function sculptMorningstarGrid(open01 = 1.0) {
  const grid = new VoxelCraftGrid(GRID_X, GRID_Y, GRID_Z, {
    voxelSizeMeters: _LEGACY_VOXEL_SIZE_METERS,
    materialKeys: [...MATERIAL_KEYS],
  });

  // 1. Grounded Boots (y = 0..14), flush at footPlaneY === 0
  for (const sgn of [-1, 1]) {
    const lx = CX + sgn * 9;
    grid.box(lx - 4, 0, CZ - 6, lx + 4, 2, CZ + 11, PALETTE.bootSole, 'voxel_character_leather');
    grid.box(lx - 4, 3, CZ - 6, lx + 4, 9, CZ + 9, PALETTE.boot, 'voxel_character_leather');
    grid.box(lx - 4, 10, CZ - 5, lx + 4, 16, CZ + 4, PALETTE.boot, 'voxel_character_leather');
    grid.box(lx - 5, 15, CZ - 6, lx + 5, 17, CZ + 5, shadeColorHex(PALETTE.boot, 1.16), 'voxel_character_leather');
  }

  // 2. Fitted Trousers (legs y = 17..85)
  for (const sgn of [-1, 1]) {
    const lx = CX + sgn * 9;
    grid.sculptTaperedSpine(
      [
        { x: lx, y: 17, z: CZ, rx: 4.5, rz: 4.8, color: PALETTE.trouserDark },
        { x: lx, y: 45, z: CZ, rx: 5.5, rz: 5.8, color: PALETTE.trouser },
        { x: lx, y: 84, z: CZ, rx: 6.8, rz: 6.8, color: PALETTE.trouser },
      ],
      { matKey: 'voxel_character_attire_shared', stepsPerSeg: 10 }
    );
  }

  // 3. Pelvis & Fitted Under-Tunic Skirt Base (y = 82..98)
  grid.sculptTaperedSpine(
    [
      { x: CX, y: 84, z: CZ, rx: 14.5, rz: 10.8, color: PALETTE.trouserDark },
      { x: CX, y: 94, z: CZ, rx: 14.0, rz: 11.2, color: PALETTE.attirePrimaryDark },
      { x: CX, y: 100, z: CZ, rx: 13.0, rz: 11.0, color: PALETTE.attirePrimary },
    ],
    { matKey: 'voxel_character_attire_shared', stepsPerSeg: 8 }
  );

  // Curved elliptic narrow waist belt + brass buckle (hugs waist contour cleanly)
  grid.sculptTaperedSpine(
    [
      { x: CX, y: 96, z: CZ, rx: 14.3, rz: 11.4, color: PALETTE.belt },
      { x: CX, y: 99, z: CZ, rx: 13.8, rz: 11.2, color: PALETTE.belt },
    ],
    { matKey: 'voxel_character_leather', stepsPerSeg: 4 }
  );
  grid.box(CX - 2, 96, CZ + 11, CX + 2, 99, CZ + 12, PALETTE.buckle, 'voxel_character_metal');

  // 4. Fitted Torso Under-Tunic (y = 100..143) with natural ~0.26m anatomical chest depth
  grid.sculptTaperedSpine(
    [
      { x: CX, y: 100, z: CZ, rx: 13.0, rz: 11.0, color: PALETTE.attirePrimary },
      { x: CX, y: 120, z: CZ, rx: 14.8, rz: 12.4, color: PALETTE.attirePrimary },
      { x: CX, y: 139, z: CZ, rx: 17.8, rz: 13.0, color: PALETTE.attirePrimary },
      { x: CX, y: 143, z: CZ, rx: 14.0, rz: 10.2, color: PALETTE.attirePrimaryDark },
    ],
    { matKey: 'voxel_character_attire_shared', stepsPerSeg: 12 }
  );

  // Subtle gold collar & center seam trim (NO welded armor/pauldrons/capes)
  grid.box(CX - 1, 100, CZ + 12, CX + 1, 141, CZ + 12, PALETTE.attireSecondary, 'voxel_character_trim_shared');
  grid.box(CX - 6, 141, CZ - 6, CX + 6, 143, CZ + 8, PALETTE.attireSecondary, 'voxel_character_trim_shared');

  // 5. Fitted Arms & Sculpted Hands
  for (const sgn of [-1, 1]) {
    const sx = CX + sgn * 19;
    const ex = CX + sgn * 22;
    const hx = CX + sgn * 23;
    grid.sculptTaperedSpine(
      [
        { x: sx, y: 139, z: CZ, rx: 4.6, rz: 4.6, color: PALETTE.attirePrimary },
        { x: ex, y: 113, z: CZ, rx: 3.8, rz: 3.8, color: PALETTE.attirePrimaryDark },
        { x: hx, y: 89, z: CZ + 1, rx: 3.2, rz: 3.2, color: PALETTE.attirePrimary },
      ],
      { matKey: 'voxel_character_attire_shared', stepsPerSeg: 10 }
    );
    grid.box(hx - 3, 88, CZ - 2, hx + 3, 90, CZ + 4, PALETTE.attireSecondary, 'voxel_character_trim_shared');
    grid.box(hx - 2, 82, CZ - 1, hx + 2, 87, CZ + 3, PALETTE.skin, 'skin_living');
    grid.box(hx - 2, 78, CZ, hx + 2, 81, CZ + 3, PALETTE.skinShadow, 'skin_living');
    grid.set(hx - sgn * 3, 83, CZ + 3, PALETTE.skin, 'skin_living');
    grid.set(hx - sgn * 3, 82, CZ + 4, PALETTE.skin, 'skin_living');
  }

  // 6. Neck column linking torso to head
  grid.sculptTaperedSpine(
    [
      { x: CX, y: 142, z: CZ, rx: 5.5, rz: 5.2, color: PALETTE.skinShadow },
      { x: CX, y: 152, z: CZ, rx: 4.8, rz: 4.8, color: PALETTE.skin },
    ],
    { matKey: 'skin_living', stepsPerSeg: 6 }
  );

  // 7. Rev C3 Dual-Exponent Head + 4x2 RPG Eyes
  sculptRevC3Head(grid, open01);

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
  const grid = sculptMorningstarGrid(open01);
  ctx?.inspectGrid?.(grid, 'root');
  return buildCraftAssetHandle(ASSET_ID, grid, {
    lodLevel: lod,
    aoStrength: 0.92,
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
  assetId: 'c2_rc_race_morningstar_human',
  shortId: 'morningstar_human',
  name: 'Morningstar Crown Human',
  statureMeters: 1.76,
  hasCrownHeadwear: true,
  extraHeadroomM: 0.34,
  speciesTaxonomy: SPECIES_TAXONOMY,
  sculptSpeciesParts: null,
  defaults: Object.freeze({
    buildId: 'standard',
    facePresetId: 'steppe_heroic_01',
    hairstyleId: 'short_crop_01',
    eyebrowId: 'straight_02',
    beardId: 'none',
    earHornAttachmentId: 'human_default',
    tattooScarId: 'none',
    eyePupilStyle: 'round',
    skinToneHex: 0xe3be9b,
    hairColorHex: 0x4a3222,
    eyeIrisHex: 0x3b82f6,
    underTunicMainHex: 0x1e3a8a,
    underTunicShadeHex: 0x172554,
    underTunicTrimHex: 0xfbbf24,
    trouserMainHex: 0x475569,
    trouserShadeHex: 0x334155,
    bootHex: 0x5c3c24,
  }),
});

const _MOD_CONTRACTS = createModularRaceContracts({
  assetId: ASSET_ID,
  facePresetId: 'steppe_heroic_01',
  statureMeters: 1.76,
  irisHex: '#3b82f6',
  eyelidHex: '#b88b67',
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
