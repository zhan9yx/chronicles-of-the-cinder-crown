/**
 * @file src/content/packs/races_classes/standalone/race_underdark_drow.js
 * Standalone Tier C (0.010m) Rev C3 playable race module for Underdark Obsidian Drow.
 * Ref: c7_face_drow / c2_rc_race_underdark_drow (Wave S4W7-P2-01).
 * Zero `three` imports, zero top-level build calls, pure ESM + baked-AO micro-voxel sculpt.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  lerpColorHex,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import { createDefaultHumanoidExpressionSpec } from '../../shared/FacialExpressionContract.js';

export const ASSET_ID = 'c2_rc_race_underdark_drow';
export const PACK_ID = 'pack_c2_races_classes_builds';
const _LEGACY_VOXEL_SIZE_METERS = 0.010;

// 32-slot channel map so eye_cornea = ID 30, eyelid_skin = ID 31, skin_living = ID 32.
const MATERIAL_KEYS = Object.freeze([
  'matte_voxel',
  'cloth_primary',
  'cloth_secondary',
  'cloth_trim',
  'leather_boot',
  'metal_trim',
  'hair_fiber',
  'trouser_weave',
  'beard_fiber',
  'reserved_10',
  'reserved_11',
  'reserved_12',
  'reserved_13',
  'reserved_14',
  'reserved_15',
  'reserved_16',
  'reserved_17',
  'reserved_18',
  'reserved_19',
  'reserved_20',
  'reserved_21',
  'reserved_22',
  'reserved_23',
  'reserved_24',
  'reserved_25',
  'reserved_26',
  'reserved_27',
  'reserved_28',
  'reserved_29',
  'eye_cornea',
  'eyelid_skin',
  'skin_living',
]);

const PALETTE = Object.freeze({
  skinBase: 0x524c63,
  skinHighlight: 0x67607b,
  skinWarm: 0x62556f,
  skinShadow: 0x423c54,
  eyelidHex: 0x423c54,
  lashHex: 0x1b1724,
  hairBase: 0xf1f5f9,
  hairBright: 0xf8fafc,
  hairShade: 0xcbd5e1,
  scleraHex: 0xe4ded3,
  pupilHex: 0x131720,
  glintHex: 0xb8d4f0,
  irisDark: 0xb91c46,
  irisBright: 0xf43f5e,
  tunicBase: 0x1e1b2e,
  tunicAccent: 0xa855f7,
  tunicTrim: 0x6b21a8,
  trouserHex: 0x111827,
  bootHex: 0x27272a,
  beltHex: 0x2f2538,
  buckleHex: 0xc084fc,
  lipHex: 0x4d3f5a,
});

// Grid dimensions (0.010m/voxel): stature ~1.72m (172 voxels tall)
const GRID_DIM_X = 68;
const GRID_DIM_Y = 182;
const GRID_DIM_Z = 40;
const CX = 34;
const CZ = 20;

const FOOT_H = 7;
const SHIN_TOP = 46;
const THIGH_TOP = 88;
const PELVIS_TOP = 98;
const CHEST_TOP = 138;
const NECK_TOP = 146;
const HEAD_CENTER_Y = 158;
const HEAD_RX = 10.2;
const HEAD_RY = 12.6;
const HEAD_RZ = 10.5;
const HEAD_MIN_Y = Math.round(HEAD_CENTER_Y - HEAD_RY);

const HEAD_ORIGIN_Y = HEAD_MIN_Y * _LEGACY_VOXEL_SIZE_METERS;
const EYE_Y = 158;
const EYE_L_X0 = CX - 6;
const EYE_R_X0 = CX + 3;
const EYE_CORNEA_Z_APPROX = CZ + 9;

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'humanoid',
  archetype: 'agile_biped',
  intelligenceTier: 'High',
  dignityTier: 'MischievousSocial',
});

export const ASSET_META = Object.freeze({
  id: ASSET_ID,
  packId: PACK_ID,
  name: 'Underdark Obsidian Drow',
  nameZh: '深渊幽暗卓尔精灵',
  category: 'creature',
  subCategory: 'playable_race',
  faceRefId: 'c7_face_drow',
  craftTier: 'C',
  revision: 'Rev C3',
  voxelSizeMeters: _LEGACY_VOXEL_SIZE_METERS,
  sizeTier: 'medium',
  statureMeters: 1.72,
  footPlaneY: 0,
  swappableGarmentBase: true,
  tags: Object.freeze(['race', 'elf', 'drow', 'underdark', 'rev_c3', 'tier_c']),
});

const _LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'eye_L',
    side: 'L',
    bone: 'head',
    facing: Object.freeze([0, 0, 1]),
    recessDepthV: 1,
    widthV: 4,
    heightV: 2,
    center: Object.freeze([-0.045, 1.59, 0.10]),
    anchor: Object.freeze([-0.045, 1.59, 0.10]),
    bounds: Object.freeze({
      minX: -0.065,
      maxX: -0.025,
      minY: 1.58,
      maxY: 1.60,
      minZ: 0.10,
      maxZ: 0.10,
      min: Object.freeze([-0.065, 1.58, 0.10]),
      max: Object.freeze([-0.025, 1.60, 0.10]),
    }),
  }),
  Object.freeze({
    id: 'eye_R',
    side: 'R',
    bone: 'head',
    facing: Object.freeze([0, 0, 1]),
    recessDepthV: 1,
    widthV: 4,
    heightV: 2,
    center: Object.freeze([0.045, 1.59, 0.10]),
    anchor: Object.freeze([0.045, 1.59, 0.10]),
    bounds: Object.freeze({
      minX: 0.025,
      maxX: 0.065,
      minY: 1.58,
      maxY: 1.60,
      minZ: 0.10,
      maxZ: 0.10,
      min: Object.freeze([0.025, 1.58, 0.10]),
      max: Object.freeze([0.065, 1.60, 0.10]),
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
      eyelidHex: '#423c54',
    },
    brows: {
      parts: [
        {
          id: 'brow_L',
          side: 'L',
          bone: 'head',
          anchor: [-0.04, 0.16, 0.10],
          bounds: { min: [-0.06, 0.15, 0.09], max: [-0.02, 0.17, 0.11] },
          widthV: 4,
          thicknessV: 1,
          reliefZ: 0,
          hex: '#e2e8f0',
        },
        {
          id: 'brow_R',
          side: 'R',
          bone: 'head',
          anchor: [0.05, 0.16, 0.10],
          bounds: { min: [0.03, 0.15, 0.09], max: [0.07, 0.17, 0.11] },
          widthV: 4,
          thicknessV: 1,
          reliefZ: 0,
          hex: '#e2e8f0',
        },
      ],
    },
    mouth: {
      preserveMustache: false,
      anchor: [0.0, 0.06, 0.10],
      bounds: { min: [-0.03, 0.05, 0.09], max: [0.04, 0.07, 0.11] },
    },
    overlays: {
      cheekBounds: {
        L: { min: [-0.07, 0.09, 0.08], max: [-0.02, 0.12, 0.11] },
        R: { min: [0.03, 0.09, 0.08], max: [0.08, 0.12, 0.11] },
      },
      eyeGlowHex: '#f43f5e',
    },
  },
});

const _LEGACY_BONES = Object.freeze([
  Object.freeze({ id: 'root', parent: null, restPos: Object.freeze([0, 0, 0]) }),
  Object.freeze({ id: 'pelvis', parent: 'root', restPos: Object.freeze([0, 0.90, 0]) }),
  Object.freeze({ id: 'spine', parent: 'pelvis', restPos: Object.freeze([0, 1.06, 0]) }),
  Object.freeze({ id: 'chest', parent: 'spine', restPos: Object.freeze([0, 1.24, 0]) }),
  Object.freeze({ id: 'neck', parent: 'chest', restPos: Object.freeze([0, 1.40, 0]) }),
  Object.freeze({ id: 'head', parent: 'neck', restPos: Object.freeze([0, +HEAD_ORIGIN_Y.toFixed(3), 0]) }),
  Object.freeze({ id: 'shoulder.L', parent: 'chest', restPos: Object.freeze([-0.14, 1.34, 0]) }),
  Object.freeze({ id: 'shoulder.R', parent: 'chest', restPos: Object.freeze([0.14, 1.34, 0]) }),
  Object.freeze({ id: 'upperArm.L', parent: 'shoulder.L', restPos: Object.freeze([-0.18, 1.32, 0]) }),
  Object.freeze({ id: 'upperArm.R', parent: 'shoulder.R', restPos: Object.freeze([0.18, 1.32, 0]) }),
  Object.freeze({ id: 'forearm.L', parent: 'upperArm.L', restPos: Object.freeze([-0.20, 1.06, 0]) }),
  Object.freeze({ id: 'forearm.R', parent: 'upperArm.R', restPos: Object.freeze([0.20, 1.06, 0]) }),
  Object.freeze({ id: 'hand.L', parent: 'forearm.L', restPos: Object.freeze([-0.21, 0.80, 0.01]) }),
  Object.freeze({ id: 'hand.R', parent: 'forearm.R', restPos: Object.freeze([0.21, 0.80, 0.01]) }),
  Object.freeze({ id: 'thigh.L', parent: 'pelvis', restPos: Object.freeze([-0.08, 0.86, 0]) }),
  Object.freeze({ id: 'thigh.R', parent: 'pelvis', restPos: Object.freeze([0.08, 0.86, 0]) }),
  Object.freeze({ id: 'shin.L', parent: 'thigh.L', restPos: Object.freeze([-0.08, 0.46, 0]) }),
  Object.freeze({ id: 'shin.R', parent: 'thigh.R', restPos: Object.freeze([0.08, 0.46, 0]) }),
  Object.freeze({ id: 'foot.L', parent: 'shin.L', restPos: Object.freeze([-0.08, 0.04, 0.03]) }),
  Object.freeze({ id: 'foot.R', parent: 'shin.R', restPos: Object.freeze([0.08, 0.04, 0.03]) }),
  Object.freeze({ id: 'jaw', parent: 'head', restPos: Object.freeze([0, 0.05, 0.06]) }),
  Object.freeze({ id: 'eyelid.L', parent: 'head', restPos: Object.freeze([-0.04, +((EYE_Y - HEAD_MIN_Y + 1) * _LEGACY_VOXEL_SIZE_METERS).toFixed(3), 0.10]) }),
  Object.freeze({ id: 'eyelid.R', parent: 'head', restPos: Object.freeze([0.05, +((EYE_Y - HEAD_MIN_Y + 1) * _LEGACY_VOXEL_SIZE_METERS).toFixed(3), 0.10]) }),
  Object.freeze({ id: 'brow.L', parent: 'head', restPos: Object.freeze([-0.04, 0.16, 0.10]) }),
  Object.freeze({ id: 'brow.R', parent: 'head', restPos: Object.freeze([0.05, 0.16, 0.10]) }),
]);

const _LEGACY_SOCKETS = Object.freeze([
  Object.freeze({ socketId: 'grip.L', parentBoneId: 'hand.L', position: Object.freeze({ x: -0.21, y: 0.78, z: 0.03 }) }),
  Object.freeze({ socketId: 'grip.R', parentBoneId: 'hand.R', position: Object.freeze({ x: 0.21, y: 0.78, z: 0.03 }) }),
  Object.freeze({ socketId: 'belt.L', parentBoneId: 'pelvis', position: Object.freeze({ x: -0.14, y: 0.96, z: 0.0 }) }),
  Object.freeze({ socketId: 'belt.R', parentBoneId: 'pelvis', position: Object.freeze({ x: 0.14, y: 0.96, z: 0.0 }) }),
  Object.freeze({ socketId: 'back.high', parentBoneId: 'chest', position: Object.freeze({ x: 0.0, y: 1.24, z: -0.12 }) }),
  Object.freeze({ socketId: 'back.low', parentBoneId: 'spine', position: Object.freeze({ x: 0.0, y: 1.02, z: -0.11 }) }),
  Object.freeze({ socketId: 'cape.root', parentBoneId: 'chest', position: Object.freeze({ x: 0.0, y: 1.35, z: -0.11 }) }),
  Object.freeze({ socketId: 'head.crown', parentBoneId: 'head', position: Object.freeze({ x: 0.0, y: 1.72, z: 0.0 }) }),
  Object.freeze({ socketId: 'head.face', parentBoneId: 'head', position: Object.freeze({ x: 0.0, y: 1.56, z: 0.11 }) }),
]);

const _LEGACY_BODY_MASK = Object.freeze([
  Object.freeze({ regionId: 'HEAD', boneId: 'head', protected: true, clearanceMeters: 0.010 }),
  Object.freeze({ regionId: 'NECK', boneId: 'neck', protected: true, clearanceMeters: 0.008 }),
  Object.freeze({ regionId: 'CHEST', boneId: 'chest', protected: false, clearanceMeters: 0.012 }),
  Object.freeze({ regionId: 'BACK', boneId: 'chest', protected: false, clearanceMeters: 0.012 }),
  Object.freeze({ regionId: 'ABDOMEN', boneId: 'spine', protected: false, clearanceMeters: 0.010 }),
  Object.freeze({ regionId: 'PELVIS', boneId: 'pelvis', protected: false, clearanceMeters: 0.012 }),
  Object.freeze({ regionId: 'UPPER_ARM_L', boneId: 'upperArm.L', protected: false, clearanceMeters: 0.010 }),
  Object.freeze({ regionId: 'UPPER_ARM_R', boneId: 'upperArm.R', protected: false, clearanceMeters: 0.010 }),
  Object.freeze({ regionId: 'FOREARM_L', boneId: 'forearm.L', protected: false, clearanceMeters: 0.008 }),
  Object.freeze({ regionId: 'FOREARM_R', boneId: 'forearm.R', protected: false, clearanceMeters: 0.008 }),
  Object.freeze({ regionId: 'HAND_L', boneId: 'hand.L', protected: true, clearanceMeters: 0.006 }),
  Object.freeze({ regionId: 'HAND_R', boneId: 'hand.R', protected: true, clearanceMeters: 0.006 }),
  Object.freeze({ regionId: 'THIGH_L', boneId: 'thigh.L', protected: false, clearanceMeters: 0.012 }),
  Object.freeze({ regionId: 'THIGH_R', boneId: 'thigh.R', protected: false, clearanceMeters: 0.012 }),
  Object.freeze({ regionId: 'SHIN_L', boneId: 'shin.L', protected: false, clearanceMeters: 0.010 }),
  Object.freeze({ regionId: 'SHIN_R', boneId: 'shin.R', protected: false, clearanceMeters: 0.010 }),
  Object.freeze({ regionId: 'FOOT_L', boneId: 'foot.L', protected: false, clearanceMeters: 0.010 }),
  Object.freeze({ regionId: 'FOOT_R', boneId: 'foot.R', protected: false, clearanceMeters: 0.010 }),
]);

const _LEGACY_MOTION_FIT = Object.freeze({
  preset: 'humanoid',
  archetype: 'agile_biped',
  rigType: 'AvatarRig',
  footPlaneY: 0,
  strideMeters: 0.72,
  contacts: Object.freeze({
    L: Object.freeze({ boneId: 'foot.L', restY: 0, offset: Object.freeze([-0.08, 0, 0.02]) }),
    R: Object.freeze({ boneId: 'foot.R', restY: 0, offset: Object.freeze([0.08, 0, 0.02]) }),
  }),
});

function findFrontSkinZ(grid, x, y, zStart) {
  for (let z = Math.min(grid.dimZ - 2, zStart); z >= CZ; z -= 1) {
    if (grid.isSolid(x, y, z)) return z;
  }
  return CZ + Math.round(HEAD_RZ) - 1;
}

function sculptDrowHeadAndHair(grid, open01 = 1.0) {
  const expFront = 3.6;
  const expBack = 2.05;
  const y0 = Math.floor(HEAD_CENTER_Y - HEAD_RY) - 1;
  const y1 = Math.ceil(HEAD_CENTER_Y + HEAD_RY) + 1;

  for (let y = y0; y <= y1; y += 1) {
    const ny = (y - HEAD_CENTER_Y) / HEAD_RY;
    if (Math.abs(ny) > 1.0) continue;
    const t = (ny + 1) * 0.5;
    const taperX = t < 0.25 ? 0.80 + 0.20 * (t / 0.25) : t > 0.78 ? 1.0 - 0.10 * ((t - 0.78) / 0.22) : 1.0;
    const midfaceMask = t >= 0.16 && t < 0.60;
    const fExp = midfaceMask ? expFront : 2.35;

    for (let z = CZ - 13; z <= CZ + 13; z += 1) {
      const nz = (z - CZ) / HEAD_RZ;
      const exp = nz >= 0 ? fExp : expBack;
      for (let x = CX - 12; x <= CX + 12; x += 1) {
        const nx = (x - CX) / (HEAD_RX * taperX);
        const val = Math.pow(Math.abs(nx), exp) + Math.pow(Math.abs(ny), 2.15) + Math.pow(Math.abs(nz), exp);
        if (val <= 1.0) {
          let color = PALETTE.skinBase;
          if (nz > 0.35 && t > 0.28 && t < 0.52 && Math.abs(nx) > 0.28 && Math.abs(nx) < 0.72) {
            color = lerpColorHex(PALETTE.skinBase, PALETTE.skinWarm, 0.28);
          } else if (nz > 0.5 && t > 0.60) {
            color = PALETTE.skinHighlight;
          } else if (ny < -0.55) {
            color = PALETTE.skinShadow;
          }
          grid.set(x, y, z, color, 'skin_living');
        }
      }
    }
  }

  for (const side of [-1, 1]) {
    for (let i = 0; i <= 7; i += 1) {
      const ex = CX + side * (Math.round(HEAD_RX) + Math.floor(i * 0.75));
      const ey = HEAD_CENTER_Y - 1 + Math.floor(i * 0.45);
      const ez = CZ - 1 - Math.floor(i * 0.45);
      const spanY = i < 4 ? 2 : i < 6 ? 1 : 0;
      for (let dy = 0; dy <= spanY; dy += 1) {
        const tone = i > 4 ? PALETTE.skinHighlight : PALETTE.skinBase;
        grid.set(ex, ey + dy, ez, tone, 'skin_living');
        if (i < 5) grid.set(ex, ey + dy, ez - 1, PALETTE.skinShadow, 'skin_living');
      }
    }
  }

  for (let ny = EYE_Y - 4; ny <= EYE_Y - 1; ny += 1) {
    const zBridge = findFrontSkinZ(grid, CX, ny, CZ + 13);
    grid.set(CX, ny, zBridge + 1, ny === EYE_Y - 4 ? PALETTE.skinWarm : PALETTE.skinHighlight, 'skin_living');
    grid.set(CX + 1, ny, zBridge + 1, ny === EYE_Y - 4 ? PALETTE.skinWarm : PALETTE.skinHighlight, 'skin_living');
  }

  const mouthY = EYE_Y - 7;
  for (let mx = CX - 2; mx <= CX + 3; mx += 1) {
    const mz = findFrontSkinZ(grid, mx, mouthY, CZ + 13);
    grid.set(mx, mouthY, mz, PALETTE.lipHex, 'skin_living');
  }

  const closedRows = open01 < 0.25 ? 2 : open01 < 0.75 ? 1 : 0;
  for (const [side, x0] of [['L', EYE_L_X0], ['R', EYE_R_X0]]) {
    const zCenter = findFrontSkinZ(grid, x0 + 1, EYE_Y, CZ + 13);
    const corneaZ = zCenter - 1;

    for (let dy = -1; dy <= 2; dy += 1) {
      for (let dx = -1; dx <= 4; dx += 1) {
        grid.set(x0 + dx, EYE_Y + dy, corneaZ - 1, 0x10131a, 'matte_voxel');
      }
    }
    for (let iy = 0; iy < 2; iy += 1) {
      for (let ix = 0; ix < 4; ix += 1) {
        grid.clear(x0 + ix, EYE_Y + iy, zCenter);
      }
    }
    for (let iy = 0; iy < 2; iy += 1) {
      for (let ix = 0; ix < 4; ix += 1) {
        let hex = PALETTE.scleraHex;
        if (ix === 1) hex = iy === 1 ? PALETTE.pupilHex : PALETTE.irisDark;
        if (ix === 2) hex = iy === 1 ? PALETTE.glintHex : PALETTE.irisBright;
        grid.set(x0 + ix, EYE_Y + iy, corneaZ, hex, 'eye_cornea');
      }
    }
    for (let ix = 0; ix < 4; ix += 1) {
      grid.set(x0 + ix, EYE_Y + 2, zCenter, PALETTE.eyelidHex, 'eyelid_skin');
      grid.set(x0 + ix, EYE_Y - 1, zCenter, PALETTE.eyelidHex, 'eyelid_skin');
    }
    const wingX = side === 'L' ? x0 - 1 : x0 + 4;
    grid.set(wingX, EYE_Y + 1, zCenter, PALETTE.lashHex, 'eyelid_skin');

    if (closedRows >= 1) {
      for (let ix = 0; ix < 4; ix += 1) {
        grid.set(x0 + ix, EYE_Y + 1, zCenter, PALETTE.eyelidHex, 'eyelid_skin');
      }
    }
    if (closedRows >= 2) {
      for (let ix = 0; ix < 4; ix += 1) {
        grid.set(x0 + ix, EYE_Y, zCenter, PALETTE.lashHex, 'eyelid_skin');
      }
    }
    for (let ix = 0; ix < 4; ix += 1) {
      const bz = findFrontSkinZ(grid, x0 + ix, EYE_Y + 3, CZ + 13);
      grid.set(x0 + ix, EYE_Y + 3, bz, PALETTE.hairShade, 'hair_fiber');
    }
  }

  for (let y = HEAD_CENTER_Y + 2; y <= HEAD_CENTER_Y + 14; y += 1) {
    const ny = (y - (HEAD_CENTER_Y + 1)) / 13.0;
    for (let z = CZ - 12; z <= CZ + 10; z += 1) {
      const nz = (z - (CZ - 1)) / 11.4;
      for (let x = CX - 12; x <= CX + 12; x += 1) {
        const nx = (x - CX) / 11.0;
        const r2 = nx * nx + ny * ny + nz * nz;
        if (r2 <= 1.0 && r2 >= 0.62) {
          if (z > CZ + 5 && y < HEAD_CENTER_Y + 7) continue;
          const tone = (x + y) % 3 === 0 ? PALETTE.hairBright : PALETTE.hairBase;
          grid.set(x, y, z, tone, 'hair_fiber');
        }
      }
    }
  }
  for (let y = HEAD_CENTER_Y - 12; y <= HEAD_CENTER_Y + 6; y += 1) {
    for (const side of [-1, 1]) {
      const lx = CX + side * 9;
      const lz = CZ + (y > HEAD_CENTER_Y ? 4 : -4);
      grid.set(lx, y, lz, y % 2 === 0 ? PALETTE.hairBase : PALETTE.hairShade, 'hair_fiber');
      grid.set(lx + side, y, lz - 1, PALETTE.hairShade, 'hair_fiber');
    }
  }
  for (let y = CHEST_TOP + 2; y <= HEAD_CENTER_Y + 2; y += 1) {
    const width = y > HEAD_CENTER_Y - 5 ? 7 : 5;
    for (let x = CX - width; x <= CX + width; x += 1) {
      const backZ = CZ - 10 - (y < HEAD_CENTER_Y - 6 ? 1 : 0);
      grid.set(x, y, backZ, (x + y) % 4 === 0 ? PALETTE.hairBright : PALETTE.hairBase, 'hair_fiber');
      grid.set(x, y, backZ + 1, PALETTE.hairShade, 'hair_fiber');
    }
  }
}

function sculptDrowBody(grid) {
  for (const legCenter of [CX - 8, CX + 8]) {
    grid.box(legCenter - 4, 0, CZ - 5, legCenter + 4, 2, CZ + 8, shadeColorHex(PALETTE.bootHex, 0.88), 'leather_boot');
    grid.box(legCenter - 4, 3, CZ - 4, legCenter + 4, FOOT_H, CZ + 6, PALETTE.bootHex, 'leather_boot');

    grid.sculptTaperedSpine(
      [
        { x: legCenter, y: FOOT_H + 1, z: CZ, rx: 3.8, rz: 4.0 },
        { x: legCenter, y: SHIN_TOP, z: CZ, rx: 4.5, rz: 4.8 },
        { x: legCenter, y: THIGH_TOP + 2, z: CZ, rx: 5.5, rz: 5.8 },
      ],
      { color: PALETTE.trouserHex, matKey: 'trouser_weave' }
    );
  }

  for (let y = THIGH_TOP; y <= PELVIS_TOP; y += 1) {
    const rx = 11.4;
    const rz = 9.8;
    for (let z = CZ - 11; z <= CZ + 11; z += 1) {
      for (let x = CX - 13; x <= CX + 13; x += 1) {
        const dx = (x - CX) / rx;
        const dz = (z - CZ) / rz;
        if (dx * dx + dz * dz <= 1.0) {
          grid.set(x, y, z, PALETTE.trouserHex, 'trouser_weave');
        }
      }
    }
  }

  for (let y = PELVIS_TOP - 2; y <= CHEST_TOP; y += 1) {
    const t = (y - (PELVIS_TOP - 2)) / (CHEST_TOP - (PELVIS_TOP - 2));
    const rx = t < 0.35 ? 10.8 - 0.6 * (t / 0.35) : t < 0.88 ? 10.2 + 4.4 * ((t - 0.35) / 0.53) : 14.6 - 4.0 * ((t - 0.88) / 0.12);
    const rz = t < 0.35 ? 9.8 : t < 0.88 ? 9.8 + 2.4 * ((t - 0.35) / 0.53) : 12.2 - 3.2 * ((t - 0.88) / 0.12);
    for (let z = CZ - 14; z <= CZ + 14; z += 1) {
      for (let x = CX - 16; x <= CX + 16; x += 1) {
        const dx = (x - CX) / rx;
        const dz = (z - CZ) / rz;
        if (dx * dx + dz * dz <= 1.0) {
          const isBelt = y >= PELVIS_TOP && y <= PELVIS_TOP + 3;
          const isCollar = y >= CHEST_TOP - 2 && Math.abs(x - CX) <= 5 && z >= CZ + 5;
          const isCenterTrim = Math.abs(x - CX) <= 1 && z >= CZ + Math.floor(rz) - 1;
          if (isBelt) {
            const isBuckle = Math.abs(x - CX) <= 2 && z >= CZ + Math.floor(rz) - 1;
            grid.set(x, y, z, isBuckle ? PALETTE.buckleHex : PALETTE.beltHex, isBuckle ? 'metal_trim' : 'leather_boot');
          } else if (isCollar || isCenterTrim) {
            grid.set(x, y, z, PALETTE.tunicAccent, 'cloth_trim');
          } else {
            grid.set(x, y, z, PALETTE.tunicBase, 'cloth_primary');
          }
        }
      }
    }
  }

  grid.sculptTaperedSpine(
    [
      { x: CX, y: CHEST_TOP - 1, z: CZ, rx: 4.4, rz: 4.3 },
      { x: CX, y: NECK_TOP + 2, z: CZ, rx: 3.8, rz: 3.8 },
    ],
    { color: PALETTE.skinBase, matKey: 'skin_living' }
  );

  for (const side of [-1, 1]) {
    const sx = CX + side * 15;
    const ex = CX + side * 18;
    const hx = CX + side * 19;
    grid.sculptTaperedSpine(
      [
        { x: sx, y: CHEST_TOP - 3, z: CZ, rx: 4.2, rz: 4.2 },
        { x: ex, y: 109, z: CZ, rx: 3.5, rz: 3.5 },
        { x: hx, y: 84, z: CZ + 1, rx: 3.0, rz: 3.0 },
      ],
      { color: PALETTE.tunicBase, matKey: 'cloth_primary' }
    );
    grid.ellipsoid(hx, 85, CZ + 1, 3.2, 1.5, 3.2, PALETTE.tunicTrim, 'cloth_trim');
    grid.ellipsoid(hx, 79, CZ + 1, 2.8, 4.0, 2.4, PALETTE.skinBase, 'skin_living');
    grid.box(hx - side * 2, 79, CZ + 2, hx - side, 82, CZ + 3, PALETTE.skinHighlight, 'skin_living');
  }
}

function _legacy_buildVisual(ctx = {}) {
  const lod = Math.max(0, Math.min(2, Number(ctx.lod ?? ctx.lodLevel ?? 0)));
  const open01 = ctx.open01 !== undefined ? Number(ctx.open01) : 1.0;

  const grid = new VoxelCraftGrid(GRID_DIM_X, GRID_DIM_Y, GRID_DIM_Z, {
    voxelSizeMeters: _LEGACY_VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  sculptDrowBody(grid);
  sculptDrowHeadAndHair(grid, open01);
  grid.pruneFloatingVoxels();

  ctx?.inspectGrid?.(grid, 'root');
  const handle = buildCraftAssetHandle(ASSET_ID, grid, {
    lodLevel: lod,
    aoStrength: 0.92,
    heightGroundShade: 0.08,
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


export const VOXEL_SIZE_METERS = _MOD_VOXEL_SIZE_METERS;

const _MOD_RACE_SPEC = Object.freeze({
  assetId: 'c2_rc_race_underdark_drow',
  shortId: 'underdark_drow',
  name: 'Underdark Obsidian Drow',
  statureMeters: 1.68,
  hasCrownHeadwear: false,
  extraHeadroomM: 0.34,
  speciesTaxonomy: SPECIES_TAXONOMY,
  sculptSpeciesParts: null,
  defaults: Object.freeze({
    buildId: 'petite',
    facePresetId: 'steppe_heroic_01',
    hairstyleId: 'shoulder_waves_04',
    eyebrowId: 'stern_angled_04',
    beardId: 'none',
    earHornAttachmentId: 'elf_pointed_01',
    tattooScarId: 'none',
    eyePupilStyle: 'round',
    skinToneHex: 0x4a435a,
    hairColorHex: 0xf1f5f9,
    eyeIrisHex: 0xc084fc,
    underTunicMainHex: 0x1f192b,
    underTunicShadeHex: 0x120e1a,
    underTunicTrimHex: 0x94a3b8,
    trouserMainHex: 0x1a1524,
    trouserShadeHex: 0x0f0c16,
    bootHex: 0x2d2438,
  }),
});

const _MOD_CONTRACTS = createModularRaceContracts({
  assetId: ASSET_ID,
  facePresetId: 'steppe_heroic_01',
  statureMeters: 1.68,
  irisHex: '#c084fc',
  eyelidHex: '#2e283b',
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
    statureMeters: 1.68,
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
