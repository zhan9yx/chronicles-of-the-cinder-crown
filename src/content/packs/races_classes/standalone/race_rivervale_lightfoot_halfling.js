/**
 * @file src/content/packs/races_classes/standalone/race_rivervale_lightfoot_halfling.js
 * Standalone Tier C (0.010m) Rev C3 playable race module for Rivervale Lightfoot Halfling.
 * Ref: c7_face_halfling / c2_rc_race_rivervale_lightfoot_halfling (Wave S4W7-P2-01).
 * Zero `three` imports, zero top-level build calls, pure ESM + baked-AO micro-voxel sculpt.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  lerpColorHex,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import { createDefaultHumanoidExpressionSpec } from '../../shared/FacialExpressionContract.js';

export const ASSET_ID = 'c2_rc_race_rivervale_lightfoot_halfling';
export const PACK_ID = 'pack_c2_races_classes_builds';
const _LEGACY_VOXEL_SIZE_METERS = 0.010;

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
  skinBase: 0xe4b892,
  skinHighlight: 0xf0cba9,
  skinWarm: 0xdca07c,
  skinShadow: 0xcf9d76,
  eyelidHex: 0xcf9d76,
  lashHex: 0x3b2618,
  hairBase: 0x784421,
  hairBright: 0x9c5a2c,
  hairShade: 0x573016,
  scleraHex: 0xe4ded3,
  pupilHex: 0x131720,
  glintHex: 0xb8d4f0,
  irisDark: 0x2c470c,
  irisBright: 0x5b8a1d,
  tunicBase: 0x4d7c0f,
  tunicAccent: 0xeab308,
  tunicTrim: 0x3f6212,
  trouserHex: 0x713f12,
  bootHex: 0x451a03,
  beltHex: 0x5c3214,
  buckleHex: 0xfacc15,
  lipHex: 0xc98a70,
});

const GRID_DIM_X = 56;
const GRID_DIM_Y = 114;
const GRID_DIM_Z = 38;
const CX = 28;
const CZ = 19;

const FOOT_H = 6;
const SHIN_TOP = 26;
const THIGH_TOP = 48;
const PELVIS_TOP = 56;
const CHEST_TOP = 79;
const NECK_TOP = 84;
const HEAD_CENTER_Y = 95;
const HEAD_RX = 10.6;
const HEAD_RY = 11.4;
const HEAD_RZ = 10.4;
const HEAD_MIN_Y = Math.round(HEAD_CENTER_Y - HEAD_RY);
const HEAD_ORIGIN_Y = HEAD_MIN_Y * _LEGACY_VOXEL_SIZE_METERS;

const EYE_Y = 95;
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
  name: 'Rivervale Lightfoot Halfling',
  nameZh: '金穗河谷轻足半身人',
  category: 'creature',
  subCategory: 'playable_race',
  faceRefId: 'c7_face_halfling',
  craftTier: 'C',
  revision: 'Rev C3',
  voxelSizeMeters: _LEGACY_VOXEL_SIZE_METERS,
  sizeTier: 'small',
  statureMeters: 1.05,
  footPlaneY: 0,
  swappableGarmentBase: true,
  tags: Object.freeze(['race', 'halfling', 'lightfoot_halfling', 'small', 'rev_c3', 'tier_c']),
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
    center: Object.freeze([-0.045, 0.96, 0.10]),
    anchor: Object.freeze([-0.045, 0.96, 0.10]),
    bounds: Object.freeze({
      minX: -0.065,
      maxX: -0.025,
      minY: 0.95,
      maxY: 0.97,
      minZ: 0.10,
      maxZ: 0.10,
      min: Object.freeze([-0.065, 0.95, 0.10]),
      max: Object.freeze([-0.025, 0.97, 0.10]),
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
    center: Object.freeze([0.045, 0.96, 0.10]),
    anchor: Object.freeze([0.045, 0.96, 0.10]),
    bounds: Object.freeze({
      minX: 0.025,
      maxX: 0.065,
      minY: 0.95,
      maxY: 0.97,
      minZ: 0.10,
      maxZ: 0.10,
      min: Object.freeze([0.025, 0.95, 0.10]),
      max: Object.freeze([0.065, 0.97, 0.10]),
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
      eyelidHex: '#cf9d76',
    },
    brows: {
      parts: [
        {
          id: 'brow_L',
          side: 'L',
          bone: 'head',
          anchor: [-0.04, 0.15, 0.10],
          bounds: { min: [-0.06, 0.14, 0.09], max: [-0.02, 0.16, 0.11] },
          widthV: 4,
          thicknessV: 1,
          reliefZ: 0,
          hex: '#573016',
        },
        {
          id: 'brow_R',
          side: 'R',
          bone: 'head',
          anchor: [0.05, 0.15, 0.10],
          bounds: { min: [0.03, 0.14, 0.09], max: [0.07, 0.16, 0.11] },
          widthV: 4,
          thicknessV: 1,
          reliefZ: 0,
          hex: '#573016',
        },
      ],
    },
    mouth: {
      preserveMustache: false,
      anchor: [0.0, 0.05, 0.10],
      bounds: { min: [-0.03, 0.04, 0.09], max: [0.04, 0.06, 0.11] },
    },
    overlays: {
      cheekBounds: {
        L: { min: [-0.07, 0.08, 0.08], max: [-0.02, 0.11, 0.11] },
        R: { min: [0.03, 0.08, 0.08], max: [0.08, 0.11, 0.11] },
      },
      eyeGlowHex: '#5b8a1d',
    },
  },
});

const _LEGACY_BONES = Object.freeze([
  Object.freeze({ id: 'root', parent: null, restPos: Object.freeze([0, 0, 0]) }),
  Object.freeze({ id: 'pelvis', parent: 'root', restPos: Object.freeze([0, 0.50, 0]) }),
  Object.freeze({ id: 'spine', parent: 'pelvis', restPos: Object.freeze([0, 0.60, 0]) }),
  Object.freeze({ id: 'chest', parent: 'spine', restPos: Object.freeze([0, 0.72, 0]) }),
  Object.freeze({ id: 'neck', parent: 'chest', restPos: Object.freeze([0, 0.81, 0]) }),
  Object.freeze({ id: 'head', parent: 'neck', restPos: Object.freeze([0, +HEAD_ORIGIN_Y.toFixed(3), 0]) }),
  Object.freeze({ id: 'shoulder.L', parent: 'chest', restPos: Object.freeze([-0.12, 0.77, 0]) }),
  Object.freeze({ id: 'shoulder.R', parent: 'chest', restPos: Object.freeze([0.12, 0.77, 0]) }),
  Object.freeze({ id: 'upperArm.L', parent: 'shoulder.L', restPos: Object.freeze([-0.15, 0.75, 0]) }),
  Object.freeze({ id: 'upperArm.R', parent: 'shoulder.R', restPos: Object.freeze([0.15, 0.75, 0]) }),
  Object.freeze({ id: 'forearm.L', parent: 'upperArm.L', restPos: Object.freeze([-0.16, 0.60, 0]) }),
  Object.freeze({ id: 'forearm.R', parent: 'upperArm.R', restPos: Object.freeze([0.16, 0.60, 0]) }),
  Object.freeze({ id: 'hand.L', parent: 'forearm.L', restPos: Object.freeze([-0.17, 0.45, 0.01]) }),
  Object.freeze({ id: 'hand.R', parent: 'forearm.R', restPos: Object.freeze([0.17, 0.45, 0.01]) }),
  Object.freeze({ id: 'thigh.L', parent: 'pelvis', restPos: Object.freeze([-0.06, 0.48, 0]) }),
  Object.freeze({ id: 'thigh.R', parent: 'pelvis', restPos: Object.freeze([0.06, 0.48, 0]) }),
  Object.freeze({ id: 'shin.L', parent: 'thigh.L', restPos: Object.freeze([-0.06, 0.26, 0]) }),
  Object.freeze({ id: 'shin.R', parent: 'thigh.R', restPos: Object.freeze([0.06, 0.26, 0]) }),
  Object.freeze({ id: 'foot.L', parent: 'shin.L', restPos: Object.freeze([-0.06, 0.03, 0.02]) }),
  Object.freeze({ id: 'foot.R', parent: 'shin.R', restPos: Object.freeze([0.06, 0.03, 0.02]) }),
  Object.freeze({ id: 'jaw', parent: 'head', restPos: Object.freeze([0, 0.04, 0.06]) }),
  Object.freeze({ id: 'eyelid.L', parent: 'head', restPos: Object.freeze([-0.04, +((EYE_Y - HEAD_MIN_Y + 1) * _LEGACY_VOXEL_SIZE_METERS).toFixed(3), 0.10]) }),
  Object.freeze({ id: 'eyelid.R', parent: 'head', restPos: Object.freeze([0.05, +((EYE_Y - HEAD_MIN_Y + 1) * _LEGACY_VOXEL_SIZE_METERS).toFixed(3), 0.10]) }),
  Object.freeze({ id: 'brow.L', parent: 'head', restPos: Object.freeze([-0.04, 0.15, 0.10]) }),
  Object.freeze({ id: 'brow.R', parent: 'head', restPos: Object.freeze([0.05, 0.15, 0.10]) }),
]);

const _LEGACY_SOCKETS = Object.freeze([
  Object.freeze({ socketId: 'grip.L', parentBoneId: 'hand.L', position: Object.freeze({ x: -0.17, y: 0.43, z: 0.03 }) }),
  Object.freeze({ socketId: 'grip.R', parentBoneId: 'hand.R', position: Object.freeze({ x: 0.17, y: 0.43, z: 0.03 }) }),
  Object.freeze({ socketId: 'belt.L', parentBoneId: 'pelvis', position: Object.freeze({ x: -0.11, y: 0.55, z: 0.0 }) }),
  Object.freeze({ socketId: 'belt.R', parentBoneId: 'pelvis', position: Object.freeze({ x: 0.11, y: 0.55, z: 0.0 }) }),
  Object.freeze({ socketId: 'back.high', parentBoneId: 'chest', position: Object.freeze({ x: 0.0, y: 0.72, z: -0.10 }) }),
  Object.freeze({ socketId: 'back.low', parentBoneId: 'spine', position: Object.freeze({ x: 0.0, y: 0.58, z: -0.10 }) }),
  Object.freeze({ socketId: 'cape.root', parentBoneId: 'chest', position: Object.freeze({ x: 0.0, y: 0.78, z: -0.10 }) }),
  Object.freeze({ socketId: 'head.crown', parentBoneId: 'head', position: Object.freeze({ x: 0.0, y: 1.05, z: 0.0 }) }),
  Object.freeze({ socketId: 'head.face', parentBoneId: 'head', position: Object.freeze({ x: 0.0, y: 0.94, z: 0.11 }) }),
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
  strideMeters: 0.44,
  contacts: Object.freeze({
    L: Object.freeze({ boneId: 'foot.L', restY: 0, offset: Object.freeze([-0.06, 0, 0.02]) }),
    R: Object.freeze({ boneId: 'foot.R', restY: 0, offset: Object.freeze([0.06, 0, 0.02]) }),
  }),
});

function findFrontSkinZ(grid, x, y, zStart) {
  for (let z = Math.min(grid.dimZ - 2, zStart); z >= CZ; z -= 1) {
    if (grid.isSolid(x, y, z)) return z;
  }
  return CZ + Math.round(HEAD_RZ) - 1;
}

function sculptHalflingHeadAndHair(grid, open01 = 1.0) {
  const expFront = 3.6;
  const expBack = 2.05;
  const y0 = Math.floor(HEAD_CENTER_Y - HEAD_RY) - 1;
  const y1 = Math.ceil(HEAD_CENTER_Y + HEAD_RY) + 1;

  for (let y = y0; y <= y1; y += 1) {
    const ny = (y - HEAD_CENTER_Y) / HEAD_RY;
    if (Math.abs(ny) > 1.0) continue;
    const t = (ny + 1) * 0.5;
    const midfaceMask = t >= 0.16 && t < 0.60;
    const fExp = midfaceMask ? expFront : 2.3;

    for (let z = CZ - 13; z <= CZ + 13; z += 1) {
      const nz = (z - CZ) / HEAD_RZ;
      const exp = nz >= 0 ? fExp : expBack;
      for (let x = CX - 13; x <= CX + 13; x += 1) {
        const nx = (x - CX) / HEAD_RX;
        const val = Math.pow(Math.abs(nx), exp) + Math.pow(Math.abs(ny), 2.08) + Math.pow(Math.abs(nz), exp);
        if (val <= 1.0) {
          let color = PALETTE.skinBase;
          if (nz > 0.35 && t > 0.25 && t < 0.50 && Math.abs(nx) > 0.26 && Math.abs(nx) < 0.74) {
            color = lerpColorHex(PALETTE.skinBase, 0xdc826e, 0.28);
          } else if (nz > 0.5 && t > 0.62) {
            color = PALETTE.skinHighlight;
          } else if (ny < -0.58) {
            color = PALETTE.skinShadow;
          }
          grid.set(x, y, z, color, 'skin_living');
        }
      }
    }
  }

  for (const side of [-1, 1]) {
    grid.ellipsoid(CX + side * 11, HEAD_CENTER_Y, CZ - 1, 1.4, 2.2, 1.4, PALETTE.skinBase, 'skin_living');
  }

  for (let ny = EYE_Y - 3; ny <= EYE_Y - 1; ny += 1) {
    const zBridge = findFrontSkinZ(grid, CX, ny, CZ + 13);
    grid.set(CX, ny, zBridge + 1, ny === EYE_Y - 3 ? PALETTE.skinWarm : PALETTE.skinHighlight, 'skin_living');
    grid.set(CX + 1, ny, zBridge + 1, ny === EYE_Y - 3 ? PALETTE.skinWarm : PALETTE.skinHighlight, 'skin_living');
  }

  const mouthY = EYE_Y - 6;
  for (let mx = CX - 2; mx <= CX + 3; mx += 1) {
    const lift = mx === CX - 2 || mx === CX + 3 ? 1 : 0;
    const mz = findFrontSkinZ(grid, mx, mouthY + lift, CZ + 13);
    grid.set(mx, mouthY + lift, mz, PALETTE.lipHex, 'skin_living');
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

  for (let y = HEAD_CENTER_Y + 2; y <= HEAD_CENTER_Y + 13; y += 1) {
    const ny = (y - (HEAD_CENTER_Y + 1)) / 12.2;
    for (let z = CZ - 12; z <= CZ + 11; z += 1) {
      const nz = (z - (CZ - 1)) / 11.4;
      for (let x = CX - 12; x <= CX + 12; x += 1) {
        const nx = (x - CX) / 11.6;
        const r2 = nx * nx + ny * ny + nz * nz;
        if (r2 <= 1.0 && r2 >= 0.58) {
          if (z > CZ + 5 && y < HEAD_CENTER_Y + 7) continue;
          const curl = ((x * 3 + y * 5 + z) & 3) === 0;
          grid.set(x, y, z, curl ? PALETTE.hairBright : PALETTE.hairBase, 'hair_fiber');
        }
      }
    }
  }
  for (const side of [-1, 1]) {
    grid.ellipsoid(CX + side * 10, HEAD_CENTER_Y + 2, CZ + 3, 2.0, 3.0, 2.0, PALETTE.hairShade, 'hair_fiber');
  }
}

function sculptHalflingBody(grid) {
  for (const legCenter of [CX - 6, CX + 6]) {
    grid.box(legCenter - 3, 0, CZ - 4, legCenter + 3, 2, CZ + 7, shadeColorHex(PALETTE.bootHex, 0.88), 'leather_boot');
    grid.box(legCenter - 3, 3, CZ - 3, legCenter + 3, FOOT_H, CZ + 5, PALETTE.bootHex, 'leather_boot');

    grid.sculptTaperedSpine(
      [
        { x: legCenter, y: FOOT_H + 1, z: CZ, rx: 3.5, rz: 3.7 },
        { x: legCenter, y: SHIN_TOP, z: CZ, rx: 4.0, rz: 4.2 },
        { x: legCenter, y: THIGH_TOP + 2, z: CZ, rx: 4.7, rz: 4.8 },
      ],
      { color: PALETTE.trouserHex, matKey: 'trouser_weave' }
    );
  }

  for (let y = THIGH_TOP; y <= PELVIS_TOP; y += 1) {
    for (let z = CZ - 8; z <= CZ + 8; z += 1) {
      for (let x = CX - 11; x <= CX + 11; x += 1) {
        const dx = (x - CX) / 9.8;
        const dz = (z - CZ) / 6.2;
        if (dx * dx + dz * dz <= 1.0) {
          grid.set(x, y, z, PALETTE.trouserHex, 'trouser_weave');
        }
      }
    }
  }

  for (let y = PELVIS_TOP - 1; y <= CHEST_TOP; y += 1) {
    const t = (y - (PELVIS_TOP - 1)) / (CHEST_TOP - (PELVIS_TOP - 1));
    const rx = t < 0.85 ? 9.6 + 1.8 * (t / 0.85) : 11.4 - 2.6 * ((t - 0.85) / 0.15);
    const rz = t < 0.85 ? 8.2 + 1.2 * (t / 0.85) : 9.4 - 2.0 * ((t - 0.85) / 0.15);
    for (let z = CZ - 11; z <= CZ + 11; z += 1) {
      for (let x = CX - 13; x <= CX + 13; x += 1) {
        const dx = (x - CX) / rx;
        const dz = (z - CZ) / rz;
        if (dx * dx + dz * dz <= 1.0) {
          const isBelt = y >= PELVIS_TOP && y <= PELVIS_TOP + 2;
          const isTrim = Math.abs(x - CX) <= 1 && z >= CZ + Math.floor(rz) - 1;
          if (isBelt) {
            const isBuckle = Math.abs(x - CX) <= 2 && z >= CZ + Math.floor(rz) - 1;
            grid.set(x, y, z, isBuckle ? PALETTE.buckleHex : PALETTE.beltHex, isBuckle ? 'metal_trim' : 'leather_boot');
          } else if (isTrim) {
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
      { x: CX, y: CHEST_TOP - 1, z: CZ, rx: 3.9, rz: 3.8 },
      { x: CX, y: NECK_TOP + 2, z: CZ, rx: 3.4, rz: 3.4 },
    ],
    { color: PALETTE.skinBase, matKey: 'skin_living' }
  );

  for (const side of [-1, 1]) {
    const sx = CX + side * 11.5;
    const ex = CX + side * 14.5;
    const hx = CX + side * 15.5;
    grid.sculptTaperedSpine(
      [
        { x: sx, y: CHEST_TOP - 3, z: CZ, rx: 3.6, rz: 3.6 },
        { x: ex, y: 60, z: CZ, rx: 3.1, rz: 3.1 },
        { x: hx, y: 46, z: CZ + 1, rx: 2.7, rz: 2.7 },
      ],
      { color: PALETTE.tunicBase, matKey: 'cloth_primary' }
    );
    grid.ellipsoid(hx, 47, CZ + 1, 2.9, 1.4, 2.9, PALETTE.tunicAccent, 'cloth_trim');
    grid.ellipsoid(hx, 43, CZ + 1, 2.6, 3.1, 2.3, PALETTE.skinBase, 'skin_living');
    grid.box(hx - side * 2, 43, CZ + 2, hx - side, 45, CZ + 3, PALETTE.skinHighlight, 'skin_living');
  }
}

function _legacy_buildVisual(ctx = {}) {
  const lod = Math.max(0, Math.min(2, Number(ctx.lod ?? ctx.lodLevel ?? 0)));
  const open01 = ctx.open01 !== undefined ? Number(ctx.open01) : 1.0;

  const grid = new VoxelCraftGrid(GRID_DIM_X, GRID_DIM_Y, GRID_DIM_Z, {
    voxelSizeMeters: _LEGACY_VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  sculptHalflingBody(grid);
  sculptHalflingHeadAndHair(grid, open01);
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
  assetId: 'c2_rc_race_rivervale_lightfoot_halfling',
  shortId: 'rivervale_lightfoot_halfling',
  name: 'Rivervale Lightfoot Halfling',
  statureMeters: 1.05,
  hasCrownHeadwear: false,
  extraHeadroomM: 0.34,
  speciesTaxonomy: SPECIES_TAXONOMY,
  sculptSpeciesParts: null,
  defaults: Object.freeze({
    buildId: 'petite',
    facePresetId: 'steppe_heroic_01',
    hairstyleId: 'twin_braids_06',
    eyebrowId: 'soft_slender_05',
    beardId: 'none',
    earHornAttachmentId: 'human_default',
    tattooScarId: 'none',
    eyePupilStyle: 'round',
    skinToneHex: 0xedd1b0,
    hairColorHex: 0x854d0e,
    eyeIrisHex: 0x16a34a,
    underTunicMainHex: 0x4d7c0f,
    underTunicShadeHex: 0x3f6212,
    underTunicTrimHex: 0xfef08a,
    trouserMainHex: 0x713f12,
    trouserShadeHex: 0x422006,
    bootHex: 0x5c3c24,
  }),
});

const _MOD_CONTRACTS = createModularRaceContracts({
  assetId: ASSET_ID,
  facePresetId: 'steppe_heroic_01',
  statureMeters: 1.05,
  irisHex: '#16a34a',
  eyelidHex: '#c4a47e',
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
    statureMeters: 1.05,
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
