/**
 * @file src/content/packs/races_classes/standalone/race_sporelight_myconid_kin.js
 * Standalone Tier C (0.010m) Rev C3 playable race module for Sporelight Under-River Myconid Kin.
 * Ref: c7_face_woodland_giant / c2_rc_race_sporelight_myconid_kin (Wave S4W7-P2-02).
 * Zero `three` imports, zero top-level build calls, pure ESM + baked-AO micro-voxel sculpt.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  lerpColorHex,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import { createDefaultHumanoidExpressionSpec } from '../../shared/FacialExpressionContract.js';

export const ASSET_ID = 'c2_rc_race_sporelight_myconid_kin';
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
  skinBase: 0xcbd5e1,
  skinHighlight: 0xe2e8f0,
  skinWarm: 0xd9d2c5,
  skinShadow: 0x94a3b8,
  noseWarm: 0xd8c8b8,
  eyelidHex: 0xd1c7b2,
  lashHex: 0x1e293b,
  lipHex: 0xa89f9a,
  // Bioluminescent myconid gill-cap crown
  capBase: 0x0f766e,
  capDark: 0x115e59,
  capRim: 0x14b8a6,
  capSpotCyan: 0x5eead4,
  capSpotAmber: 0xfbbf24,
  gillPale: 0xd1c7b2,
  gillShade: 0x94a3b8,
  gillGlow: 0x2dd4bf,
  browHex: 0x33655a,
  // Crisp 4x2 RPG eye
  scleraHex: 0xe4ded3,
  pupilHex: 0x131720,
  irisCyan: 0x34f5c5,
  irisAmber: 0xf59e0b,
  glintHex: 0xe6fffb,
  // Fitted swappable under-tunic & trousers
  tunicBase: 0x365314,
  tunicShade: 0x283e0f,
  tunicAccent: 0x2dd4bf,
  tunicTrim: 0x14b8a6,
  trouserHex: 0x3f3f46,
  trouserShade: 0x2f2f35,
  bootHex: 0x27272a,
  beltHex: 0x3b2f24,
  buckleHex: 0x5eead4,
});

// Grid dimensions (0.010m/voxel): extra X/Z headroom for the broad myconid gill-cap crown.
const GRID_DIM_X = 68;
const GRID_DIM_Y = 186;
const GRID_DIM_Z = 48;
const CX = 34;
const CZ = 24;

const FOOT_H = 7;
const SHIN_TOP = 45;
const THIGH_TOP = 84;
const PELVIS_TOP = 94;
const CHEST_TOP = 132;
const NECK_TOP = 140;
const HEAD_CENTER_Y = 152;
const HEAD_RX = 10.6;
const HEAD_RY = 12.2;
const HEAD_RZ = 10.8;
const HEAD_MIN_Y = Math.round(HEAD_CENTER_Y - HEAD_RY);

const HEAD_ORIGIN_Y = HEAD_MIN_Y * _LEGACY_VOXEL_SIZE_METERS;
const EYE_Y = 151;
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
  name: 'Sporelight Under-River Myconid Kin',
  nameZh: '暗河微光蕈人共生裔',
  category: 'creature',
  subCategory: 'playable_race',
  faceRefId: 'c7_face_woodland_giant',
  craftTier: 'C',
  revision: 'Rev C3',
  voxelSizeMeters: _LEGACY_VOXEL_SIZE_METERS,
  sizeTier: 'medium',
  statureMeters: 1.75,
  footPlaneY: 0,
  swappableGarmentBase: true,
  tags: Object.freeze(['race', 'myconid_kin', 'sporelight', 'under_river', 'rev_c3', 'tier_c']),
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
    center: Object.freeze([-0.045, 1.52, 0.105]),
    anchor: Object.freeze([-0.045, 1.52, 0.105]),
    bounds: Object.freeze({
      minX: -0.065,
      maxX: -0.025,
      minY: 1.51,
      maxY: 1.53,
      minZ: 0.10,
      maxZ: 0.11,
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
    center: Object.freeze([0.045, 1.52, 0.105]),
    anchor: Object.freeze([0.045, 1.52, 0.105]),
    bounds: Object.freeze({
      minX: 0.025,
      maxX: 0.065,
      minY: 1.51,
      maxY: 1.53,
      minZ: 0.10,
      maxZ: 0.11,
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
      eyelidHex: '#d1c7b2',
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
          hex: '#33655a',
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
          hex: '#33655a',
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
      eyeGlowHex: '#34f5c5',
    },
  },
});

const _LEGACY_BONES = Object.freeze([
  Object.freeze({ id: 'root', parent: null, restPos: Object.freeze([0, 0, 0]) }),
  Object.freeze({ id: 'pelvis', parent: 'root', restPos: Object.freeze([0, 0.86, 0]) }),
  Object.freeze({ id: 'spine', parent: 'pelvis', restPos: Object.freeze([0, 1.02, 0]) }),
  Object.freeze({ id: 'chest', parent: 'spine', restPos: Object.freeze([0, 1.20, 0]) }),
  Object.freeze({ id: 'neck', parent: 'chest', restPos: Object.freeze([0, 1.34, 0]) }),
  Object.freeze({ id: 'head', parent: 'neck', restPos: Object.freeze([0, +HEAD_ORIGIN_Y.toFixed(3), 0]) }),
  Object.freeze({ id: 'shoulder.L', parent: 'chest', restPos: Object.freeze([-0.14, 1.29, 0]) }),
  Object.freeze({ id: 'shoulder.R', parent: 'chest', restPos: Object.freeze([0.14, 1.29, 0]) }),
  Object.freeze({ id: 'upperArm.L', parent: 'shoulder.L', restPos: Object.freeze([-0.18, 1.26, 0]) }),
  Object.freeze({ id: 'upperArm.R', parent: 'shoulder.R', restPos: Object.freeze([0.18, 1.26, 0]) }),
  Object.freeze({ id: 'forearm.L', parent: 'upperArm.L', restPos: Object.freeze([-0.20, 1.02, 0]) }),
  Object.freeze({ id: 'forearm.R', parent: 'upperArm.R', restPos: Object.freeze([0.20, 1.02, 0]) }),
  Object.freeze({ id: 'hand.L', parent: 'forearm.L', restPos: Object.freeze([-0.21, 0.77, 0.01]) }),
  Object.freeze({ id: 'hand.R', parent: 'forearm.R', restPos: Object.freeze([0.21, 0.77, 0.01]) }),
  Object.freeze({ id: 'thigh.L', parent: 'pelvis', restPos: Object.freeze([-0.08, 0.82, 0]) }),
  Object.freeze({ id: 'thigh.R', parent: 'pelvis', restPos: Object.freeze([0.08, 0.82, 0]) }),
  Object.freeze({ id: 'shin.L', parent: 'thigh.L', restPos: Object.freeze([-0.08, 0.44, 0]) }),
  Object.freeze({ id: 'shin.R', parent: 'thigh.R', restPos: Object.freeze([0.08, 0.44, 0]) }),
  Object.freeze({ id: 'foot.L', parent: 'shin.L', restPos: Object.freeze([-0.08, 0.04, 0.03]) }),
  Object.freeze({ id: 'foot.R', parent: 'shin.R', restPos: Object.freeze([0.08, 0.04, 0.03]) }),
  Object.freeze({ id: 'jaw', parent: 'head', restPos: Object.freeze([0, 0.04, 0.06]) }),
  Object.freeze({
    id: 'eyelid.L',
    parent: 'head',
    restPos: Object.freeze([-0.04, +((EYE_Y - HEAD_MIN_Y + 1) * _LEGACY_VOXEL_SIZE_METERS).toFixed(3), 0.10]),
  }),
  Object.freeze({
    id: 'eyelid.R',
    parent: 'head',
    restPos: Object.freeze([0.05, +((EYE_Y - HEAD_MIN_Y + 1) * _LEGACY_VOXEL_SIZE_METERS).toFixed(3), 0.10]),
  }),
  Object.freeze({ id: 'brow.L', parent: 'head', restPos: Object.freeze([-0.04, 0.15, 0.10]) }),
  Object.freeze({ id: 'brow.R', parent: 'head', restPos: Object.freeze([0.05, 0.15, 0.10]) }),
]);

const _LEGACY_SOCKETS = Object.freeze([
  Object.freeze({ socketId: 'grip.L', parentBoneId: 'hand.L', position: Object.freeze({ x: -0.21, y: 0.75, z: 0.03 }) }),
  Object.freeze({ socketId: 'grip.R', parentBoneId: 'hand.R', position: Object.freeze({ x: 0.21, y: 0.75, z: 0.03 }) }),
  Object.freeze({ socketId: 'belt.L', parentBoneId: 'pelvis', position: Object.freeze({ x: -0.14, y: 0.92, z: 0.0 }) }),
  Object.freeze({ socketId: 'belt.R', parentBoneId: 'pelvis', position: Object.freeze({ x: 0.14, y: 0.92, z: 0.0 }) }),
  Object.freeze({ socketId: 'back.high', parentBoneId: 'chest', position: Object.freeze({ x: 0.0, y: 1.20, z: -0.12 }) }),
  Object.freeze({ socketId: 'back.low', parentBoneId: 'spine', position: Object.freeze({ x: 0.0, y: 0.98, z: -0.11 }) }),
  Object.freeze({ socketId: 'cape.root', parentBoneId: 'chest', position: Object.freeze({ x: 0.0, y: 1.30, z: -0.11 }) }),
  Object.freeze({ socketId: 'head.crown', parentBoneId: 'head', position: Object.freeze({ x: 0.0, y: 1.75, z: 0.0 }) }),
  Object.freeze({ socketId: 'head.face', parentBoneId: 'head', position: Object.freeze({ x: 0.0, y: 1.50, z: 0.11 }) }),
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
  strideMeters: 0.70,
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

function sculptMyconidHeadAndCap(grid, open01 = 1.0) {
  // Rev C3 non-skull dual-exponent head: full cheeks, smooth living skin, zero hollows.
  const expFront = 3.6;
  const expBack = 2.05;
  const y0 = Math.floor(HEAD_CENTER_Y - HEAD_RY) - 1;
  const y1 = Math.ceil(HEAD_CENTER_Y + HEAD_RY) + 1;

  for (let y = y0; y <= y1; y += 1) {
    const ny = (y - HEAD_CENTER_Y) / HEAD_RY;
    if (Math.abs(ny) > 1.0) continue;
    const t = (ny + 1) * 0.5;
    const taperX = t < 0.25 ? 0.82 + 0.18 * (t / 0.25) : t > 0.76 ? 1.0 - 0.08 * ((t - 0.76) / 0.24) : 1.0;
    const midfaceMask = t >= 0.16 && t < 0.62;
    const fExp = midfaceMask ? expFront : 2.35;

    for (let z = CZ - 13; z <= CZ + 13; z += 1) {
      const nz = (z - CZ) / HEAD_RZ;
      const exp = nz >= 0 ? fExp : expBack;
      for (let x = CX - 13; x <= CX + 13; x += 1) {
        const nx = (x - CX) / (HEAD_RX * taperX);
        const val = Math.pow(Math.abs(nx), exp) + Math.pow(Math.abs(ny), 2.15) + Math.pow(Math.abs(nz), exp);
        if (val <= 1.0) {
          let color = PALETTE.skinBase;
          if (nz > 0.35 && t > 0.26 && t < 0.54 && Math.abs(nx) > 0.26 && Math.abs(nx) < 0.72) {
            color = lerpColorHex(PALETTE.skinBase, PALETTE.skinWarm, 0.35);
          } else if (nz > 0.5 && t > 0.58) {
            color = PALETTE.skinHighlight;
          } else if (ny < -0.58) {
            color = PALETTE.skinShadow;
          }
          grid.set(x, y, z, color, 'skin_living');
        }
      }
    }
  }

  // Soft fungal ear-frills flanking the temples (gentle woodland-giant silhouette)
  for (const side of [-1, 1]) {
    for (let i = 0; i <= 4; i += 1) {
      const ex = CX + side * (Math.round(HEAD_RX) + Math.floor(i * 0.55));
      const ey = HEAD_CENTER_Y - 2 + Math.floor(i * 0.35);
      const ez = CZ - 1 - Math.floor(i * 0.35);
      const spanY = i < 3 ? 2 : 1;
      for (let dy = 0; dy <= spanY; dy += 1) {
        const tone = i > 2 ? PALETTE.skinWarm : PALETTE.skinBase;
        grid.set(ex, ey + dy, ez, tone, 'skin_living');
        if (i < 3) grid.set(ex, ey + dy, ez - 1, PALETTE.skinShadow, 'skin_living');
      }
    }
  }

  // Warm sculpted nose bridge + rounded tip (no dark nostril holes)
  for (let ny = EYE_Y - 4; ny <= EYE_Y - 1; ny += 1) {
    const zBridge = findFrontSkinZ(grid, CX, ny, CZ + 14);
    const isTip = ny === EYE_Y - 4;
    const tone = isTip ? PALETTE.noseWarm : PALETTE.skinHighlight;
    grid.set(CX, ny, zBridge + 1, tone, 'skin_living');
    grid.set(CX + 1, ny, zBridge + 1, tone, 'skin_living');
    if (isTip) {
      grid.set(CX - 1, ny, zBridge, PALETTE.skinWarm, 'skin_living');
      grid.set(CX + 2, ny, zBridge, PALETTE.skinWarm, 'skin_living');
    }
  }

  // Subtle serene mouth
  const mouthY = EYE_Y - 7;
  for (let mx = CX - 2; mx <= CX + 3; mx += 1) {
    const mz = findFrontSkinZ(grid, mx, mouthY, CZ + 14);
    grid.set(mx, mouthY, mz, PALETTE.lipHex, 'skin_living');
  }

  // Rev C3 4x2 crisp RPG voxel eye (recessDepthV = 1) with shutter blink
  const closedRows = open01 < 0.25 ? 2 : open01 < 0.75 ? 1 : 0;
  for (const [side, x0] of [['L', EYE_L_X0], ['R', EYE_R_X0]]) {
    const zCenter = findFrontSkinZ(grid, x0 + 1, EYE_Y, CZ + 14);
    const corneaZ = zCenter - 1;

    // Solid dark backing behind corneaZ so zero light leaks through socket
    for (let dy = -1; dy <= 2; dy += 1) {
      for (let dx = -1; dx <= 4; dx += 1) {
        grid.set(x0 + dx, EYE_Y + dy, corneaZ - 1, 0x10131a, 'matte_voxel');
      }
    }
    // Clear 1-voxel front recess window
    for (let iy = 0; iy < 2; iy += 1) {
      for (let ix = 0; ix < 4; ix += 1) {
        grid.clear(x0 + ix, EYE_Y + iy, zCenter);
      }
    }
    // Paint 4x2 eye cornea grid (sclera, top pupil, luminous spore-cyan/amber iris + glint)
    for (let iy = 0; iy < 2; iy += 1) {
      for (let ix = 0; ix < 4; ix += 1) {
        let hex = PALETTE.scleraHex;
        if (ix === 1) hex = iy === 1 ? PALETTE.pupilHex : PALETTE.irisCyan;
        if (ix === 2) hex = iy === 1 ? PALETTE.glintHex : PALETTE.irisAmber;
        grid.set(x0 + ix, EYE_Y + iy, corneaZ, hex, 'eye_cornea');
      }
    }
    // Flush upper/lower eyelid frame
    for (let ix = 0; ix < 4; ix += 1) {
      grid.set(x0 + ix, EYE_Y + 2, zCenter, PALETTE.eyelidHex, 'eyelid_skin');
      grid.set(x0 + ix, EYE_Y - 1, zCenter, PALETTE.eyelidHex, 'eyelid_skin');
    }
    const wingX = side === 'L' ? x0 - 1 : x0 + 4;
    grid.set(wingX, EYE_Y + 1, zCenter, PALETTE.lashHex, 'eyelid_skin');

    // Shutter blink closure (open01: 1.0 open, 0.5 half, 0.0 fully closed with zero iris bleed)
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
    // Clean sculpted brows with cap clearance above
    for (let ix = 0; ix < 4; ix += 1) {
      const bz = findFrontSkinZ(grid, x0 + ix, EYE_Y + 3, CZ + 14);
      grid.set(x0 + ix, EYE_Y + 3, bz, PALETTE.browHex, 'hair_fiber');
    }
  }

  // Sculpted bioluminescent myconid gill-cap crown resting cleanly ABOVE brow clearance
  // Brow is at EYE_Y + 3 = 154; cap front brim stays at y >= 159 (5 voxels above brow).
  const capCenterY = 160;
  const capRx = 19.5;
  const capRz = 16.5;
  const capHeight = 16.0;

  for (let y = capCenterY - 3; y <= capCenterY + Math.ceil(capHeight); y += 1) {
    for (let z = CZ - 19; z <= CZ + 17; z += 1) {
      for (let x = CX - 21; x <= CX + 21; x += 1) {
        const dx = (x - CX) / capRx;
        const dz = (z - (CZ - 1)) / capRz;
        const radial = Math.sqrt(dx * dx + dz * dz);
        if (radial > 1.04) continue;

        // Slight front arch to guarantee wide brow clearance while draping gently down at back/sides
        const angle = Math.atan2(dx, dz);
        const frontLift = dz > 0 ? dz * 3.0 : dz * 1.4;
        const scallop = 0.7 * Math.sin(angle * 7.0) * Math.max(0, radial - 0.65);
        const rimY = capCenterY + frontLift + scallop;
        const domeTopY = capCenterY + capHeight * Math.pow(Math.max(0, 1.0 - radial * radial * 0.92), 0.62);

        if (y < Math.floor(rimY) || y > Math.ceil(domeTopY)) continue;

        // Solid outer shell + thick enough crown to cast rich underside shadow
        const isTopSurface = y >= Math.floor(domeTopY) - 2;
        const isUnderGill = y <= Math.floor(rimY) + 1 && radial > 0.56;
        const isRimEdge = radial >= 0.88 && y <= Math.floor(rimY) + 2;

        if (!isTopSurface && !isUnderGill && !isRimEdge && y > capCenterY + 2 && radial < 0.75) {
          continue;
        }

        if (isUnderGill && !isRimEdge) {
          // Radial gill lamellae with bioluminescent spore channels between pale ribs
          const gillPhase = Math.round(((angle + Math.PI) / (2 * Math.PI)) * 28);
          let gillColor = PALETTE.gillPale;
          if (gillPhase % 3 === 0) gillColor = PALETTE.gillGlow;
          else if (gillPhase % 3 === 1) gillColor = PALETTE.gillShade;
          grid.set(x, y, z, gillColor, 'cloth_secondary');
        } else {
          // Outer cap dome: deep teal with rim highlight and glowing cyan/amber spore spots
          const hash = ((x * 73856093) ^ (y * 19349663) ^ (z * 83492791)) >>> 0;
          let tone = PALETTE.capBase;
          if (isRimEdge) {
            tone = hash % 3 === 0 ? PALETTE.capSpotCyan : PALETTE.capRim;
          } else if (y > capCenterY + 8 && hash % 19 === 0) {
            tone = PALETTE.capSpotCyan;
          } else if (y > capCenterY + 5 && hash % 41 === 0) {
            tone = PALETTE.capSpotAmber;
          } else if (hash % 5 === 0) {
            tone = PALETTE.capDark;
          }
          grid.set(x, y, z, tone, 'hair_fiber');
        }
      }
    }
  }

  // Secondary inner mycelium collar joining crown cleanly to upper skull
  for (let y = HEAD_CENTER_Y + 7; y <= capCenterY + 3; y += 1) {
    for (let z = CZ - 11; z <= CZ + 7; z += 1) {
      for (let x = CX - 11; x <= CX + 11; x += 1) {
        const dx = (x - CX) / 9.8;
        const dz = (z - (CZ - 1)) / 9.6;
        if (dx * dx + dz * dz <= 1.0 && !grid.isSolid(x, y, z)) {
          grid.set(x, y, z, PALETTE.capDark, 'hair_fiber');
        }
      }
    }
  }

  // Tiny glowing crown spore-nodes perched on the upper cap for unmistakable silhouette
  const sporeNodes = [
    [CX - 6, capCenterY + 14, CZ + 2, PALETTE.capSpotCyan],
    [CX + 5, capCenterY + 14, CZ + 1, PALETTE.capSpotAmber],
    [CX, capCenterY + 16, CZ - 2, PALETTE.capSpotCyan],
    [CX - 11, capCenterY + 11, CZ - 4, PALETTE.capSpotCyan],
    [CX + 10, capCenterY + 11, CZ - 3, PALETTE.capSpotCyan],
  ];
  for (const [sx, sy, sz, scolor] of sporeNodes) {
    if (sy < GRID_DIM_Y - 1) {
      grid.set(sx, sy, sz, scolor, 'hair_fiber');
      grid.set(sx, sy + 1, sz, scolor, 'hair_fiber');
    }
  }
}

function sculptMyconidBody(grid) {
  // Grounded peat boots (flush at y = 0) + fitted trousers
  for (const legCenter of [CX - 8, CX + 8]) {
    grid.box(legCenter - 4, 0, CZ - 5, legCenter + 4, 2, CZ + 8, shadeColorHex(PALETTE.bootHex, 0.88), 'leather_boot');
    grid.box(legCenter - 3, 3, CZ - 4, legCenter + 3, FOOT_H, CZ + 6, PALETTE.bootHex, 'leather_boot');
    // Subtle boot cuff trim
    grid.box(legCenter - 4, FOOT_H - 1, CZ - 5, legCenter + 4, FOOT_H, CZ + 6, shadeColorHex(PALETTE.bootHex, 1.15), 'leather_boot');

    grid.sculptTaperedSpine(
      [
        { x: legCenter, y: FOOT_H + 1, z: CZ, r: 3.6 },
        { x: legCenter, y: SHIN_TOP, z: CZ, r: 4.2 },
        { x: legCenter, y: THIGH_TOP, z: CZ, r: 5.2 },
      ],
      { color: PALETTE.trouserHex, matKey: 'trouser_weave', stepsPerSeg: 24 }
    );
  }

  // Pelvis / upper trousers
  for (let y = THIGH_TOP; y <= PELVIS_TOP; y += 1) {
    const rx = 11.4;
    const rz = 9.8;
    for (let z = CZ - 11; z <= CZ + 11; z += 1) {
      for (let x = CX - 13; x <= CX + 13; x += 1) {
        const dx = (x - CX) / rx;
        const dz = (z - CZ) / rz;
        if (dx * dx + dz * dz <= 1.0) {
          grid.set(x, y, z, y === THIGH_TOP ? PALETTE.trouserShade : PALETTE.trouserHex, 'trouser_weave');
        }
      }
    }
  }

  // Fitted swappable moss-olive under-tunic (NO heavy capes, pauldrons, or sheaths; natural ~0.25m chest depth)
  for (let y = PELVIS_TOP - 2; y <= CHEST_TOP; y += 1) {
    const t = (y - (PELVIS_TOP - 2)) / (CHEST_TOP - (PELVIS_TOP - 2));
    const rx = t < 0.35
      ? 10.8 - 0.8 * (t / 0.35)
      : t < 0.88
        ? 10.0 + 4.8 * ((t - 0.35) / 0.53)
        : 14.8 - 3.6 * ((t - 0.88) / 0.12);
    const rz = t < 0.35
      ? 9.8
      : t < 0.88
        ? 9.8 + 2.4 * ((t - 0.35) / 0.53)
        : 12.2 - 2.6 * ((t - 0.88) / 0.12);
    for (let z = CZ - 14; z <= CZ + 14; z += 1) {
      for (let x = CX - 17; x <= CX + 17; x += 1) {
        const dx = (x - CX) / rx;
        const dz = (z - CZ) / rz;
        if (dx * dx + dz * dz <= 1.0) {
          const isBelt = y >= PELVIS_TOP && y <= PELVIS_TOP + 3;
          const isCollar = y >= CHEST_TOP - 2 && Math.abs(x - CX) <= 5 && z >= CZ + 5;
          const isCenterTrim = Math.abs(x - CX) <= 1 && z >= CZ + Math.floor(rz) - 1;
          const isHem = y <= PELVIS_TOP - 1;
          if (isBelt) {
            const isBuckle = Math.abs(x - CX) <= 2 && z >= CZ + Math.floor(rz) - 1;
            grid.set(x, y, z, isBuckle ? PALETTE.buckleHex : PALETTE.beltHex, isBuckle ? 'metal_trim' : 'leather_boot');
          } else if (isCollar || isCenterTrim) {
            grid.set(x, y, z, PALETTE.tunicAccent, 'cloth_trim');
          } else if (isHem) {
            grid.set(x, y, z, PALETTE.tunicShade, 'cloth_primary');
          } else {
            grid.set(x, y, z, PALETTE.tunicBase, 'cloth_primary');
          }
        }
      }
    }
  }

  // Smooth living-skin neck column
  grid.sculptTaperedSpine(
    [
      { x: CX, y: CHEST_TOP - 1, z: CZ, r: 4.5 },
      { x: CX, y: NECK_TOP + 2, z: CZ, r: 3.9 },
    ],
    { color: PALETTE.skinBase, matKey: 'skin_living', stepsPerSeg: 14 }
  );

  // Fitted sleeves, teal cuffs, and sculpted hands
  for (const side of [-1, 1]) {
    const sx = CX + side * 15;
    const ex = CX + side * 19;
    const hx = CX + side * 20;
    // Shoulder cap bridging smoothly into chest
    grid.ellipsoid(CX + side * 13, CHEST_TOP - 5, CZ, 4.4, 4.2, 4.2, PALETTE.tunicBase, 'cloth_primary');
    grid.sculptTaperedSpine(
      [
        { x: sx, y: CHEST_TOP - 4, z: CZ, r: 4.1 },
        { x: ex, y: 105, z: CZ, r: 3.4 },
        { x: hx, y: 81, z: CZ + 1, r: 2.7 },
      ],
      { color: PALETTE.tunicBase, matKey: 'cloth_primary', stepsPerSeg: 24 }
    );
    grid.ellipsoid(hx, 82, CZ + 1, 2.9, 1.6, 2.9, PALETTE.tunicTrim, 'cloth_trim');
    grid.ellipsoid(hx, 76, CZ + 1, 2.5, 3.9, 2.1, PALETTE.skinBase, 'skin_living');
    grid.box(hx - side * 2, 76, CZ + 2, hx - side, 79, CZ + 3, PALETTE.skinHighlight, 'skin_living');
  }
}

function _legacy_buildVisual(ctx = {}) {
  const lod = Math.max(0, Math.min(2, Number(ctx.lod ?? ctx.lodLevel ?? 0)));
  const open01 = ctx.open01 !== undefined ? Number(ctx.open01) : 1.0;

  const grid = new VoxelCraftGrid(GRID_DIM_X, GRID_DIM_Y, GRID_DIM_Z, {
    voxelSizeMeters: _LEGACY_VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  sculptMyconidBody(grid);
  sculptMyconidHeadAndCap(grid, open01);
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
import { sculptMyconidGillCapParts } from '../modular_parts/myconid_kin_parts.js';

export const VOXEL_SIZE_METERS = _MOD_VOXEL_SIZE_METERS;

const _MOD_RACE_SPEC = Object.freeze({
  assetId: 'c2_rc_race_sporelight_myconid_kin',
  shortId: 'sporelight_myconid_kin',
  name: 'Sporelight Under-River Myconid Kin',
  statureMeters: 1.7,
  hasCrownHeadwear: false,
  extraHeadroomM: 0.4,
  speciesTaxonomy: SPECIES_TAXONOMY,
  sculptSpeciesParts: (brush, lm, o) => sculptMyconidGillCapParts(brush, lm, o),
  defaults: Object.freeze({
    buildId: 'standard',
    facePresetId: 'steppe_heroic_01',
    hairstyleId: 'shaved_close_07',
    eyebrowId: 'soft_slender_05',
    beardId: 'none',
    earHornAttachmentId: 'human_default',
    tattooScarId: 'none',
    eyePupilStyle: 'glowing_core',
    skinToneHex: 0xc4b5fd,
    hairColorHex: 0x4c1d95,
    eyeIrisHex: 0x2dd4bf,
    underTunicMainHex: 0x312e81,
    underTunicShadeHex: 0x1e1b4b,
    underTunicTrimHex: 0x2dd4bf,
    trouserMainHex: 0x3b2f5c,
    trouserShadeHex: 0x241d3a,
    bootHex: 0x4c3549,
  }),
});

const _MOD_CONTRACTS = createModularRaceContracts({
  assetId: ASSET_ID,
  facePresetId: 'steppe_heroic_01',
  statureMeters: 1.7,
  irisHex: '#2dd4bf',
  eyelidHex: '#6d28d9',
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
    statureMeters: 1.7,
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
