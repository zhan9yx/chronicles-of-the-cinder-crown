/**
 * @file src/content/packs/races_classes/standalone/race_copperanvil_shield_dwarf.js
 * Standalone Tier C (0.010m) Rev C3 playable race module for Copperanvil Shield Dwarf.
 * Ref: c7_face_dwarf / c2_rc_race_copperanvil_shield_dwarf (Wave S4W7-P2-01).
 * Zero `three` imports, zero top-level build calls, pure ESM + baked-AO micro-voxel sculpt.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  lerpColorHex,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import { createDefaultHumanoidExpressionSpec } from '../../shared/FacialExpressionContract.js';

export const ASSET_ID = 'c2_rc_race_copperanvil_shield_dwarf';
export const PACK_ID = 'pack_c2_races_classes_builds';
const _LEGACY_VOXEL_SIZE_METERS = 0.010;

const MATERIAL_KEYS = Object.freeze([
  'dark_socket',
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
  skinBase: 0xd4a07a,
  skinHighlight: 0xe0b592,
  skinWarm: 0xc98c68,
  skinShadow: 0xbd835c,
  eyelidHex: 0xbd835c,
  lashHex: 0x451a03,
  hairBase: 0x9a3412,
  hairBright: 0xc2410c,
  hairShade: 0x7c2d12,
  beardClasp: 0xd97706,
  scleraHex: 0xe4ded3,
  pupilHex: 0x131720,
  glintHex: 0xb8d4f0,
  irisDark: 0x2b3a4a,
  irisBright: 0x5c7591,
  tunicBase: 0x475569,
  tunicAccent: 0xd97706,
  tunicTrim: 0x64748b,
  trouserHex: 0x334155,
  bootHex: 0x27272a,
  beltHex: 0x3b2618,
  buckleHex: 0xd97706,
});

const GRID_DIM_X = 76;
const GRID_DIM_Y = 148;
const GRID_DIM_Z = 48;
const CX = 38;
const CZ = 22;

const FOOT_H = 8;
const SHIN_TOP = 34;
const THIGH_TOP = 64;
const PELVIS_TOP = 76;
const CHEST_TOP = 108;
const NECK_TOP = 114;
const HEAD_CENTER_Y = 126;
const HEAD_RX = 12.2;
const HEAD_RY = 12.6;
const HEAD_RZ = 11.6;
const HEAD_MIN_Y = Math.round(HEAD_CENTER_Y - HEAD_RY);
const HEAD_ORIGIN_Y = HEAD_MIN_Y * _LEGACY_VOXEL_SIZE_METERS;

const EYE_Y = 127;
const EYE_L_X0 = CX - 6;
const EYE_R_X0 = CX + 3;
const EYE_CORNEA_Z_APPROX = CZ + 10;

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'humanoid',
  archetype: 'agile_biped',
  intelligenceTier: 'High',
  dignityTier: 'MischievousSocial',
});

export const ASSET_META = Object.freeze({
  id: ASSET_ID,
  packId: PACK_ID,
  name: 'Copperanvil Mountain Shield Dwarf',
  nameZh: '铜砧山岳盾矮人',
  category: 'creature',
  subCategory: 'playable_race',
  faceRefId: 'c7_face_dwarf',
  craftTier: 'C',
  revision: 'Rev C3',
  voxelSizeMeters: _LEGACY_VOXEL_SIZE_METERS,
  sizeTier: 'medium',
  statureMeters: 1.40,
  footPlaneY: 0,
  swappableGarmentBase: true,
  tags: Object.freeze(['race', 'dwarf', 'shield_dwarf', 'copperanvil', 'rev_c3', 'tier_c']),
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
    center: Object.freeze([-0.045, 1.28, 0.105]),
    anchor: Object.freeze([-0.045, 1.28, 0.105]),
    bounds: Object.freeze({
      minX: -0.065,
      maxX: -0.025,
      minY: 1.27,
      maxY: 1.29,
      minZ: 0.105,
      maxZ: 0.105,
      min: Object.freeze([-0.065, 1.27, 0.105]),
      max: Object.freeze([-0.025, 1.29, 0.105]),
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
    center: Object.freeze([0.045, 1.28, 0.105]),
    anchor: Object.freeze([0.045, 1.28, 0.105]),
    bounds: Object.freeze({
      minX: 0.025,
      maxX: 0.065,
      minY: 1.27,
      maxY: 1.29,
      minZ: 0.105,
      maxZ: 0.105,
      min: Object.freeze([0.025, 1.27, 0.105]),
      max: Object.freeze([0.065, 1.29, 0.105]),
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
      eyelidHex: '#bd835c',
    },
    brows: {
      parts: [
        {
          id: 'brow_L',
          side: 'L',
          bone: 'head',
          anchor: [-0.04, 0.17, 0.11],
          bounds: { min: [-0.06, 0.16, 0.10], max: [-0.02, 0.18, 0.12] },
          widthV: 4,
          thicknessV: 1,
          reliefZ: 0,
          hex: '#7c2d12',
        },
        {
          id: 'brow_R',
          side: 'R',
          bone: 'head',
          anchor: [0.05, 0.17, 0.11],
          bounds: { min: [0.03, 0.16, 0.10], max: [0.07, 0.18, 0.12] },
          widthV: 4,
          thicknessV: 1,
          reliefZ: 0,
          hex: '#7c2d12',
        },
      ],
    },
    mouth: {
      preserveMustache: true,
      anchor: [0.0, 0.07, 0.11],
      bounds: { min: [-0.03, 0.06, 0.10], max: [0.04, 0.08, 0.12] },
    },
    overlays: {
      cheekBounds: {
        L: { min: [-0.08, 0.10, 0.09], max: [-0.02, 0.13, 0.12] },
        R: { min: [0.03, 0.10, 0.09], max: [0.09, 0.13, 0.12] },
      },
      eyeGlowHex: '#5c7591',
    },
  },
});

const _LEGACY_BONES = Object.freeze([
  Object.freeze({ id: 'root', parent: null, restPos: Object.freeze([0, 0, 0]) }),
  Object.freeze({ id: 'pelvis', parent: 'root', restPos: Object.freeze([0, 0.68, 0]) }),
  Object.freeze({ id: 'spine', parent: 'pelvis', restPos: Object.freeze([0, 0.80, 0]) }),
  Object.freeze({ id: 'chest', parent: 'spine', restPos: Object.freeze([0, 0.96, 0]) }),
  Object.freeze({ id: 'neck', parent: 'chest', restPos: Object.freeze([0, 1.10, 0]) }),
  Object.freeze({ id: 'head', parent: 'neck', restPos: Object.freeze([0, +HEAD_ORIGIN_Y.toFixed(3), 0]) }),
  Object.freeze({ id: 'shoulder.L', parent: 'chest', restPos: Object.freeze([-0.18, 1.04, 0]) }),
  Object.freeze({ id: 'shoulder.R', parent: 'chest', restPos: Object.freeze([0.18, 1.04, 0]) }),
  Object.freeze({ id: 'upperArm.L', parent: 'shoulder.L', restPos: Object.freeze([-0.22, 1.02, 0]) }),
  Object.freeze({ id: 'upperArm.R', parent: 'shoulder.R', restPos: Object.freeze([0.22, 1.02, 0]) }),
  Object.freeze({ id: 'forearm.L', parent: 'upperArm.L', restPos: Object.freeze([-0.24, 0.82, 0]) }),
  Object.freeze({ id: 'forearm.R', parent: 'upperArm.R', restPos: Object.freeze([0.24, 0.82, 0]) }),
  Object.freeze({ id: 'hand.L', parent: 'forearm.L', restPos: Object.freeze([-0.25, 0.62, 0.01]) }),
  Object.freeze({ id: 'hand.R', parent: 'forearm.R', restPos: Object.freeze([0.25, 0.62, 0.01]) }),
  Object.freeze({ id: 'thigh.L', parent: 'pelvis', restPos: Object.freeze([-0.10, 0.64, 0]) }),
  Object.freeze({ id: 'thigh.R', parent: 'pelvis', restPos: Object.freeze([0.10, 0.64, 0]) }),
  Object.freeze({ id: 'shin.L', parent: 'thigh.L', restPos: Object.freeze([-0.10, 0.34, 0]) }),
  Object.freeze({ id: 'shin.R', parent: 'thigh.R', restPos: Object.freeze([0.10, 0.34, 0]) }),
  Object.freeze({ id: 'foot.L', parent: 'shin.L', restPos: Object.freeze([-0.10, 0.04, 0.03]) }),
  Object.freeze({ id: 'foot.R', parent: 'shin.R', restPos: Object.freeze([0.10, 0.04, 0.03]) }),
  Object.freeze({ id: 'jaw', parent: 'head', restPos: Object.freeze([0, 0.05, 0.07]) }),
  Object.freeze({ id: 'eyelid.L', parent: 'head', restPos: Object.freeze([-0.04, +((EYE_Y - HEAD_MIN_Y + 1) * _LEGACY_VOXEL_SIZE_METERS).toFixed(3), 0.11]) }),
  Object.freeze({ id: 'eyelid.R', parent: 'head', restPos: Object.freeze([0.05, +((EYE_Y - HEAD_MIN_Y + 1) * _LEGACY_VOXEL_SIZE_METERS).toFixed(3), 0.11]) }),
  Object.freeze({ id: 'brow.L', parent: 'head', restPos: Object.freeze([-0.04, 0.17, 0.11]) }),
  Object.freeze({ id: 'brow.R', parent: 'head', restPos: Object.freeze([0.05, 0.17, 0.11]) }),
]);

const _LEGACY_SOCKETS = Object.freeze([
  Object.freeze({ socketId: 'grip.L', parentBoneId: 'hand.L', position: Object.freeze({ x: -0.25, y: 0.60, z: 0.03 }) }),
  Object.freeze({ socketId: 'grip.R', parentBoneId: 'hand.R', position: Object.freeze({ x: 0.25, y: 0.60, z: 0.03 }) }),
  Object.freeze({ socketId: 'belt.L', parentBoneId: 'pelvis', position: Object.freeze({ x: -0.18, y: 0.74, z: 0.0 }) }),
  Object.freeze({ socketId: 'belt.R', parentBoneId: 'pelvis', position: Object.freeze({ x: 0.18, y: 0.74, z: 0.0 }) }),
  Object.freeze({ socketId: 'back.high', parentBoneId: 'chest', position: Object.freeze({ x: 0.0, y: 0.98, z: -0.14 }) }),
  Object.freeze({ socketId: 'back.low', parentBoneId: 'spine', position: Object.freeze({ x: 0.0, y: 0.78, z: -0.13 }) }),
  Object.freeze({ socketId: 'cape.root', parentBoneId: 'chest', position: Object.freeze({ x: 0.0, y: 1.05, z: -0.13 }) }),
  Object.freeze({ socketId: 'head.crown', parentBoneId: 'head', position: Object.freeze({ x: 0.0, y: 1.40, z: 0.0 }) }),
  Object.freeze({ socketId: 'head.face', parentBoneId: 'head', position: Object.freeze({ x: 0.0, y: 1.25, z: 0.12 }) }),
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
  strideMeters: 0.56,
  contacts: Object.freeze({
    L: Object.freeze({ boneId: 'foot.L', restY: 0, offset: Object.freeze([-0.10, 0, 0.02]) }),
    R: Object.freeze({ boneId: 'foot.R', restY: 0, offset: Object.freeze([0.10, 0, 0.02]) }),
  }),
});

function findFrontSkinZ(grid, x, y, zStart) {
  for (let z = Math.min(grid.dimZ - 2, zStart); z >= CZ; z -= 1) {
    if (grid.isSolid(x, y, z)) return z;
  }
  return CZ + Math.round(HEAD_RZ) - 1;
}

function sculptDwarfHeadAndBeard(grid, open01 = 1.0) {
  const expFront = 3.5;
  const expBack = 2.05;
  const y0 = Math.floor(HEAD_CENTER_Y - HEAD_RY) - 1;
  const y1 = Math.ceil(HEAD_CENTER_Y + HEAD_RY) + 1;

  for (let y = y0; y <= y1; y += 1) {
    const ny = (y - HEAD_CENTER_Y) / HEAD_RY;
    if (Math.abs(ny) > 1.0) continue;
    const t = (ny + 1) * 0.5;
    const midfaceMask = t >= 0.16 && t < 0.60;
    const fExp = midfaceMask ? expFront : 2.35;

    for (let z = CZ - 14; z <= CZ + 14; z += 1) {
      const nz = (z - CZ) / HEAD_RZ;
      const exp = nz >= 0 ? fExp : expBack;
      for (let x = CX - 14; x <= CX + 14; x += 1) {
        const nx = (x - CX) / HEAD_RX;
        const val = Math.pow(Math.abs(nx), exp) + Math.pow(Math.abs(ny), 2.1) + Math.pow(Math.abs(nz), exp);
        if (val <= 1.0) {
          let color = PALETTE.skinBase;
          if (nz > 0.35 && t > 0.28 && t < 0.54 && Math.abs(nx) > 0.25 && Math.abs(nx) < 0.78) {
            color = lerpColorHex(PALETTE.skinBase, PALETTE.skinWarm, 0.30);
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
    grid.ellipsoid(CX + side * 12, HEAD_CENTER_Y, CZ - 1, 1.5, 2.5, 1.6, PALETTE.skinBase, 'skin_living');
  }

  for (let ny = EYE_Y - 4; ny <= EYE_Y - 1; ny += 1) {
    const zBridge = findFrontSkinZ(grid, CX, ny, CZ + 15);
    const prot = ny <= EYE_Y - 2 ? 2 : 1;
    const widthLo = ny <= EYE_Y - 3 ? -1 : 0;
    const widthHi = ny <= EYE_Y - 3 ? 2 : 1;
    for (let dx = widthLo; dx <= widthHi; dx += 1) {
      for (let dz = 1; dz <= prot; dz += 1) {
        const tone = ny === EYE_Y - 4 ? PALETTE.skinWarm : PALETTE.skinHighlight;
        grid.set(CX + dx, ny, zBridge + dz, tone, 'skin_living');
      }
    }
  }

  const closedRows = open01 < 0.25 ? 2 : open01 < 0.75 ? 1 : 0;
  for (const [side, x0] of [['L', EYE_L_X0], ['R', EYE_R_X0]]) {
    const zCenter = findFrontSkinZ(grid, x0 + 1, EYE_Y, CZ + 15);
    const corneaZ = zCenter - 1;

    for (let dy = -1; dy <= 2; dy += 1) {
      for (let dx = -1; dx <= 4; dx += 1) {
        grid.set(x0 + dx, EYE_Y + dy, corneaZ - 1, 0x10131a, 'dark_socket');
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
    for (let ix = -1; ix <= 4; ix += 1) {
      const bz = findFrontSkinZ(grid, x0 + ix, EYE_Y + 3, CZ + 15);
      grid.set(x0 + ix, EYE_Y + 3, bz, PALETTE.hairShade, 'hair_fiber');
    }
  }

  const mushY = EYE_Y - 5;
  for (let mx = CX - 6; mx <= CX + 7; mx += 1) {
    const mz = findFrontSkinZ(grid, mx, mushY, CZ + 15);
    const droopy = Math.abs(mx - (CX + 0.5)) > 4 ? -1 : 0;
    grid.set(mx, mushY + droopy, mz + 1, PALETTE.hairBright, 'beard_fiber');
    grid.set(mx, mushY - 1 + droopy, mz + 1, PALETTE.hairBase, 'beard_fiber');
  }

  for (let y = CHEST_TOP - 16; y <= EYE_Y - 6; y += 1) {
    if (y >= EYE_Y - 12) {
      const hw = Math.round(9.5 - (EYE_Y - 6 - y) * 0.35);
      for (let x = CX - hw; x <= CX + hw; x += 1) {
        const bz = CZ + 10 + (y > EYE_Y - 9 ? 1 : 0);
        const tone = (x + y) % 3 === 0 ? PALETTE.hairBright : PALETTE.hairBase;
        grid.set(x, y, bz, tone, 'beard_fiber');
        grid.set(x, y, bz - 1, PALETTE.hairShade, 'beard_fiber');
        grid.set(x, y, bz - 2, PALETTE.hairShade, 'beard_fiber');
      }
    } else {
      for (const side of [-1, 1]) {
        const bx = CX + side * 4;
        const isClasp = y === CHEST_TOP - 8 || y === CHEST_TOP - 14;
        for (let dx = -2; dx <= 2; dx += 1) {
          for (let dz = 0; dz <= 2; dz += 1) {
            grid.set(
              bx + dx,
              y,
              CZ + 10 + dz,
              isClasp ? PALETTE.beardClasp : (dx + y) % 2 === 0 ? PALETTE.hairBase : PALETTE.hairShade,
              isClasp ? 'metal_trim' : 'beard_fiber'
            );
          }
        }
      }
    }
  }

  for (let y = HEAD_CENTER_Y + 3; y <= HEAD_CENTER_Y + 14; y += 1) {
    const ny = (y - (HEAD_CENTER_Y + 1)) / 13.0;
    for (let z = CZ - 13; z <= CZ + 11; z += 1) {
      const nz = (z - (CZ - 1)) / 12.2;
      for (let x = CX - 13; x <= CX + 13; x += 1) {
        const nx = (x - CX) / 13.0;
        const r2 = nx * nx + ny * ny + nz * nz;
        if (r2 <= 1.0 && r2 >= 0.62) {
          if (z > CZ + 6 && y < HEAD_CENTER_Y + 8) continue;
          const tone = (x + y) % 3 === 0 ? PALETTE.hairBright : PALETTE.hairBase;
          grid.set(x, y, z, tone, 'hair_fiber');
        }
      }
    }
  }
}

function sculptDwarfBody(grid) {
  for (const legCenter of [CX - 10, CX + 10]) {
    grid.box(legCenter - 5, 0, CZ - 6, legCenter + 5, 3, CZ + 9, shadeColorHex(PALETTE.bootHex, 0.88), 'leather_boot');
    grid.box(legCenter - 5, 4, CZ - 5, legCenter + 5, FOOT_H, CZ + 7, PALETTE.bootHex, 'leather_boot');

    grid.sculptTaperedSpine(
      [
        { x: legCenter, y: FOOT_H + 1, z: CZ, rx: 5.0, rz: 5.2 },
        { x: legCenter, y: SHIN_TOP, z: CZ, rx: 5.8, rz: 6.0 },
        { x: legCenter, y: THIGH_TOP + 2, z: CZ, rx: 6.8, rz: 6.8 },
      ],
      { color: PALETTE.trouserHex, matKey: 'trouser_weave' }
    );
  }

  for (let y = THIGH_TOP; y <= PELVIS_TOP; y += 1) {
    for (let z = CZ - 11; z <= CZ + 11; z += 1) {
      for (let x = CX - 18; x <= CX + 18; x += 1) {
        const dx = (x - CX) / 16.5;
        const dz = (z - CZ) / 9.8;
        if (dx * dx + dz * dz <= 1.0) {
          grid.set(x, y, z, PALETTE.trouserHex, 'trouser_weave');
        }
      }
    }
  }

  for (let y = PELVIS_TOP - 2; y <= CHEST_TOP; y += 1) {
    const t = (y - (PELVIS_TOP - 2)) / (CHEST_TOP - (PELVIS_TOP - 2));
    const rx = 16.2 + 3.2 * t;
    const rz = 9.8 + 1.4 * t;
    for (let z = CZ - 13; z <= CZ + 13; z += 1) {
      for (let x = CX - 21; x <= CX + 21; x += 1) {
        const dx = (x - CX) / rx;
        const dz = (z - CZ) / rz;
        if (dx * dx + dz * dz <= 1.0) {
          const isBelt = y >= PELVIS_TOP && y <= PELVIS_TOP + 4;
          const isTrim = y >= CHEST_TOP - 2 && Math.abs(x - CX) <= 7;
          if (isBelt) {
            const isBuckle = Math.abs(x - CX) <= 3 && z >= CZ + Math.floor(rz) - 2;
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
      { x: CX, y: CHEST_TOP - 1, z: CZ, rx: 6.5, rz: 6.2 },
      { x: CX, y: NECK_TOP + 2, z: CZ, rx: 5.8, rz: 5.6 },
    ],
    { color: PALETTE.skinBase, matKey: 'skin_living' }
  );

  for (const side of [-1, 1]) {
    const sx = CX + side * 19;
    const ex = CX + side * 23;
    const hx = CX + side * 24;
    grid.sculptTaperedSpine(
      [
        { x: sx, y: CHEST_TOP - 4, z: CZ, rx: 5.4, rz: 5.4 },
        { x: ex, y: 84, z: CZ, rx: 4.8, rz: 4.8 },
        { x: hx, y: 66, z: CZ + 1, rx: 4.2, rz: 4.2 },
      ],
      { color: PALETTE.tunicBase, matKey: 'cloth_primary' }
    );
    grid.ellipsoid(hx, 67, CZ + 1, 4.4, 1.8, 4.4, PALETTE.tunicAccent, 'cloth_trim');
    grid.ellipsoid(hx, 61, CZ + 1, 3.8, 4.2, 3.2, PALETTE.skinBase, 'skin_living');
    grid.box(hx - side * 3, 61, CZ + 2, hx - side * 2, 64, CZ + 4, PALETTE.skinHighlight, 'skin_living');
  }
}

function _legacy_buildVisual(ctx = {}) {
  const lod = Math.max(0, Math.min(2, Number(ctx.lod ?? ctx.lodLevel ?? 0)));
  const open01 = ctx.open01 !== undefined ? Number(ctx.open01) : 1.0;

  const grid = new VoxelCraftGrid(GRID_DIM_X, GRID_DIM_Y, GRID_DIM_Z, {
    voxelSizeMeters: _LEGACY_VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  sculptDwarfBody(grid);
  sculptDwarfHeadAndBeard(grid, open01);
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

function sculptDwarfShoulders(brush, lm, info) {
  const { grid, isBaseBody, tunicHex } = info || {};
  if (!grid) return;
  const cx = Math.floor(grid.dimX / 2);
  const cz = Math.floor(grid.dimZ / 2);
  const vs = grid.voxelSizeMeters || 0.01;
  const matSet = new Set(grid.materialKeys || []);
  const clothMat = isBaseBody ? 'skin_living' : (matSet.has('woven_cloth') ? 'woven_cloth' : 'cloth_primary');
  const baseCol = isBaseBody ? (info.skinToneHex ?? 0xd9b08c) : (tunicHex ?? 0x475569);
  const shadeCol = shadeColorHex(baseCol, 0.85);
  const hiCol = lerpColorHex(baseCol, 0xffffff, 0.08);

  // Sculpt broad, strong, natural mountain-dwarf trapezius-to-deltoid slopes
  // (removes bulbous protruding outer shoulder knobs & fills inner clavicle dip)
  const clavY = Math.round((lm?.clavicleY ?? 1.08) / vs);
  const shX = Math.round((lm?.arm?.shoulder?.[0] ?? 0.255) / vs);
  const zCenter = Math.round((lm?.arm?.shoulder?.[2] ?? -0.013) / vs);
  const scanTop = clavY + 4;
  const scanBot = clavY - 18;

  for (const sgn of [-1, 1]) {
    for (let dx = 12; dx <= shX + 7; dx += 1) {
      const ix = cx + sgn * dx;
      if (ix < 0 || ix >= grid.dimX) continue;
      for (let dz = -10; dz <= 10; dz += 1) {
        const iz = cz + dz;
        if (iz < 0 || iz >= grid.dimZ) continue;
        let topY = -1;
        for (let y = scanTop; y >= scanBot; y -= 1) {
          if (grid.isSolid(ix, y, iz)) { topY = y; break; }
        }
        if (topY < scanBot + 1 || topY > clavY + 1) continue;

        const zOff = dz - zCenter;
        const zDrop = 0.045 * zOff * zOff;
        // Continuous monotonic curve: trap (12:106.5) -> clavicle (21:104.2) -> rounded deltoid (26:102 -> 30:97)
        let targetY;
        if (dx <= 21) {
          targetY = (clavY - 1.5) - 0.26 * (dx - 12);
        } else {
          const d = dx - 21;
          targetY = (clavY - 3.84) - 0.34 * d - 0.068 * d * d;
        }
        const maxY = Math.round(targetY - zDrop);

        if (topY > maxY) {
          for (let y = maxY + 1; y <= topY; y += 1) {
            const packed = grid.get(ix, y, iz);
            const mid = packed >>> 24;
            const mkey = grid.materialKeys?.[mid - 1];
            if (y >= clavY && (mkey === 'skin_living' || mkey === 'hair_strand') && !isBaseBody) continue;
            grid.clear(ix, y, iz);
          }
        } else if (topY < maxY && dx >= 13 && dx <= 24 && Math.abs(zOff) <= 5 && topY >= clavY - 8) {
          // Smoothly blend the clavicle-to-deltoid saddle with surrounding tunic shading
          const sample = grid.get(ix, topY, iz) & 0xffffff;
          const fillCol = sample ? lerpColorHex(sample, baseCol, 0.22) : ((dx + dz) % 3 === 0 ? hiCol : baseCol);
          for (let y = topY + 1; y <= maxY; y += 1) {
            if (!grid.isSolid(ix, y, iz)) {
              grid.set(ix, y, iz, y === maxY ? shadeCol : fillCol, clothMat);
            }
          }
        }
      }
    }
  }
}

const _MOD_RACE_SPEC = Object.freeze({
  assetId: 'c2_rc_race_copperanvil_shield_dwarf',
  shortId: 'copperanvil_shield_dwarf',
  name: 'Copperanvil Mountain Shield Dwarf',
  statureMeters: 1.38,
  hasCrownHeadwear: false,
  extraHeadroomM: 0.34,
  speciesTaxonomy: SPECIES_TAXONOMY,
  sculptSpeciesParts: sculptDwarfShoulders,
  defaults: Object.freeze({
    buildId: 'stout',
    facePresetId: 'steppe_heroic_01',
    hairstyleId: 'topknot_bun_05',
    eyebrowId: 'thick_veteran_03',
    beardId: 'dwarf_braided_beard_01',
    earHornAttachmentId: 'dwarf_sturdy_01',
    tattooScarId: 'none',
    eyePupilStyle: 'round',
    skinToneHex: 0xd9b08c,
    hairColorHex: 0x7c2d12,
    eyeIrisHex: 0xd97706,
    underTunicMainHex: 0x475569,
    underTunicShadeHex: 0x334155,
    underTunicTrimHex: 0xb45309,
    trouserMainHex: 0x3b2f2f,
    trouserShadeHex: 0x261e1e,
    bootHex: 0x4a3222,
  }),
});

const _MOD_CONTRACTS = createModularRaceContracts({
  assetId: ASSET_ID,
  facePresetId: 'steppe_heroic_01',
  statureMeters: 1.38,
  irisHex: '#d97706',
  eyelidHex: '#b08460',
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
    statureMeters: 1.38,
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
