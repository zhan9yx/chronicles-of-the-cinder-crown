/**
 * @file src/content/packs/races_classes/standalone/race_diplomat_half_elf.js
 * Standalone Tier C (0.010m) Rev C3 playable race module: Free Concord Diplomat Half-Elf.
 * Reference profile: c7_face_half_elf.
 * Pure data + VoxelCraftGrid sculpt; zero `three` imports, zero top-level grid allocation.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  lerpColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import {
  createDefaultHumanoidExpressionSpec,
} from '../../shared/FacialExpressionContract.js';

export const PACK_ID = 'pack_c2_races_classes_builds';
export const ASSET_ID = 'c2_rc_race_diplomat_half_elf';

const VOXEL_SIZE = 0.010;
const DIM_X = 68;
const DIM_Y = 186;
const DIM_Z = 44;
const CX = Math.floor(DIM_X / 2); // 34
const CZ = Math.floor(DIM_Z / 2); // 22

// 32-slot material registry enforcing canonical Rev C3 facial channel IDs:
// index 29 -> ID 30 ('eye_cornea'), index 30 -> ID 31 ('eyelid_skin'), index 31 -> ID 32 ('skin_living')
const MATERIAL_KEYS = Object.freeze([
  'cloth_matte',       // 1
  'cloth_trim',        // 2
  'trouser_matte',     // 3
  'boot_leather',      // 4
  'belt_leather',      // 5
  'metal_gold',        // 6
  'hair_matte',        // 7
  'brow_hair',         // 8
  'lip_matte',         // 9
  'dark_socket',       // 10
  'lash_dark',         // 11
  'matte_12',          // 12
  'matte_13',          // 13
  'matte_14',          // 14
  'matte_15',          // 15
  'matte_16',          // 16
  'matte_17',          // 17
  'matte_18',          // 18
  'matte_19',          // 19
  'matte_20',          // 20
  'matte_21',          // 21
  'matte_22',          // 22
  'matte_23',          // 23
  'matte_24',          // 24
  'matte_25',          // 25
  'matte_26',          // 26
  'matte_27',          // 27
  'matte_28',          // 28
  'matte_29',          // 29
  'eye_cornea',        // 30
  'eyelid_skin',       // 31
  'skin_living',       // 32
]);

const PALETTE = Object.freeze({
  skin: 0xe3b896,
  skinWarm: 0xd9a882,
  skinShadow: 0xc89a78,
  eyelid: 0xcca07c,
  hair: 0x6b4423,
  hairHi: 0x865932,
  hairLo: 0x4d3017,
  brow: 0x4f3119,
  eyeSclera: 0xe4ded3,
  eyePupil: 0x131720,
  eyeIrisDark: 0x0f766e,
  eyeIrisBright: 0x2dd4bf,
  eyeGlint: 0xa7f3d0,
  eyeBacking: 0x191d26,
  lash: 0x221711,
  lip: 0xb07062,
  tunic: 0x0e7490,
  tunicShade: 0x0a566b,
  trim: 0xfacc15,
  trouser: 0x1e293b,
  trouserShade: 0x151e2c,
  boot: 0x422006,
  belt: 0x3b2313,
  gold: 0xd4ad42,
});

// Anatomical heights in voxel units (1v = 0.010m)
const H = Object.freeze({
  footTop: 7,
  shinTop: 46,
  thighTop: 88,
  pelvisTop: 103,
  spineTop: 121,
  chestTop: 145,
  neckTop: 151,
  headBottom: 151,
  headCenterY: 163,
  headTop: 176,
  headRx: 9.6,
  headRy: 12.6,
  headRz: 10.6,
  eyeRowY: 161, // 2v tall: y = 161..162
  noseY: 158,
  mouthY: 155,
});

const HEAD_ORIGIN_Y = H.headBottom * VOXEL_SIZE;

// Canonical 20+5 AvatarRig dot-camelCase bones
const _LEGACY_BONES = Object.freeze([
  Object.freeze({ id: 'root', parent: null, position: Object.freeze([0, 0, 0]) }),
  Object.freeze({ id: 'pelvis', parent: 'root', position: Object.freeze([0, 0.94, 0]) }),
  Object.freeze({ id: 'spine', parent: 'pelvis', position: Object.freeze([0, 0.16, 0]) }),
  Object.freeze({ id: 'chest', parent: 'spine', position: Object.freeze([0, 0.22, 0]) }),
  Object.freeze({ id: 'neck', parent: 'chest', position: Object.freeze([0, 0.15, 0]) }),
  Object.freeze({ id: 'head', parent: 'neck', position: Object.freeze([0, 0.04, 0]) }),
  Object.freeze({ id: 'shoulder.L', parent: 'chest', position: Object.freeze([-0.14, 0.09, 0]) }),
  Object.freeze({ id: 'shoulder.R', parent: 'chest', position: Object.freeze([0.14, 0.09, 0]) }),
  Object.freeze({ id: 'upperArm.L', parent: 'shoulder.L', position: Object.freeze([-0.07, -0.02, 0]) }),
  Object.freeze({ id: 'upperArm.R', parent: 'shoulder.R', position: Object.freeze([0.07, -0.02, 0]) }),
  Object.freeze({ id: 'forearm.L', parent: 'upperArm.L', position: Object.freeze([-0.02, -0.29, 0]) }),
  Object.freeze({ id: 'forearm.R', parent: 'upperArm.R', position: Object.freeze([0.02, -0.29, 0]) }),
  Object.freeze({ id: 'hand.L', parent: 'forearm.L', position: Object.freeze([-0.01, -0.27, 0]) }),
  Object.freeze({ id: 'hand.R', parent: 'forearm.R', position: Object.freeze([0.01, -0.27, 0]) }),
  Object.freeze({ id: 'thigh.L', parent: 'pelvis', position: Object.freeze([-0.085, -0.06, 0]) }),
  Object.freeze({ id: 'thigh.R', parent: 'pelvis', position: Object.freeze([0.085, -0.06, 0]) }),
  Object.freeze({ id: 'shin.L', parent: 'thigh.L', position: Object.freeze([0, -0.42, 0]) }),
  Object.freeze({ id: 'shin.R', parent: 'thigh.R', position: Object.freeze([0, -0.42, 0]) }),
  Object.freeze({ id: 'foot.L', parent: 'shin.L', position: Object.freeze([0, -0.46, 0.03]) }),
  Object.freeze({ id: 'foot.R', parent: 'shin.R', position: Object.freeze([0, -0.46, 0.03]) }),
  // Facial 5 bones
  Object.freeze({ id: 'jaw', parent: 'head', position: Object.freeze([0, 0.04, 0.03]) }),
  Object.freeze({ id: 'eyelid.L', parent: 'head', position: Object.freeze([-0.04, 0.11, 0.10]) }),
  Object.freeze({ id: 'eyelid.R', parent: 'head', position: Object.freeze([0.04, 0.11, 0.10]) }),
  Object.freeze({ id: 'brow.L', parent: 'head', position: Object.freeze([-0.04, 0.13, 0.10]) }),
  Object.freeze({ id: 'brow.R', parent: 'head', position: Object.freeze([0.04, 0.13, 0.10]) }),
]);

const _LEGACY_SOCKETS = Object.freeze([
  Object.freeze({ id: 'grip.L', parentBoneId: 'hand.L', position: Object.freeze([0, -0.04, 0.02]), rotation: Object.freeze([0, 0, 0]) }),
  Object.freeze({ id: 'grip.R', parentBoneId: 'hand.R', position: Object.freeze([0, -0.04, 0.02]), rotation: Object.freeze([0, 0, 0]) }),
  Object.freeze({ id: 'belt.L', parentBoneId: 'pelvis', position: Object.freeze([-0.15, 0.07, 0]), rotation: Object.freeze([0, 0, 0]) }),
  Object.freeze({ id: 'belt.R', parentBoneId: 'pelvis', position: Object.freeze([0.15, 0.07, 0]), rotation: Object.freeze([0, 0, 0]) }),
  Object.freeze({ id: 'back.high', parentBoneId: 'chest', position: Object.freeze([0, 0.06, -0.11]), rotation: Object.freeze([0, 0, 0]) }),
  Object.freeze({ id: 'back.low', parentBoneId: 'spine', position: Object.freeze([0, 0.02, -0.10]), rotation: Object.freeze([0, 0, 0]) }),
  Object.freeze({ id: 'cape.root', parentBoneId: 'chest', position: Object.freeze([0, 0.11, -0.11]), rotation: Object.freeze([0, 0, 0]) }),
  Object.freeze({ id: 'head.crown', parentBoneId: 'head', position: Object.freeze([0, 0.25, 0]), rotation: Object.freeze([0, 0, 0]) }),
  Object.freeze({ id: 'head.face', parentBoneId: 'head', position: Object.freeze([0, 0.11, 0.11]), rotation: Object.freeze([0, 0, 0]) }),
]);

const _LEGACY_BODY_MASK = Object.freeze([
  Object.freeze({ regionId: 'HEAD', boneId: 'head', protected: true, clearanceMeters: 0.012 }),
  Object.freeze({ regionId: 'NECK', boneId: 'neck', protected: true, clearanceMeters: 0.010 }),
  Object.freeze({ regionId: 'CHEST', boneId: 'chest', protected: false, clearanceMeters: 0.018 }),
  Object.freeze({ regionId: 'BACK', boneId: 'chest', protected: false, clearanceMeters: 0.018 }),
  Object.freeze({ regionId: 'ABDOMEN', boneId: 'spine', protected: false, clearanceMeters: 0.016 }),
  Object.freeze({ regionId: 'PELVIS', boneId: 'pelvis', protected: false, clearanceMeters: 0.017 }),
  Object.freeze({ regionId: 'UPPER_ARM_L', boneId: 'upperArm.L', protected: false, clearanceMeters: 0.014 }),
  Object.freeze({ regionId: 'UPPER_ARM_R', boneId: 'upperArm.R', protected: false, clearanceMeters: 0.014 }),
  Object.freeze({ regionId: 'FOREARM_L', boneId: 'forearm.L', protected: false, clearanceMeters: 0.013 }),
  Object.freeze({ regionId: 'FOREARM_R', boneId: 'forearm.R', protected: false, clearanceMeters: 0.013 }),
  Object.freeze({ regionId: 'HAND_L', boneId: 'hand.L', protected: true, clearanceMeters: 0.008 }),
  Object.freeze({ regionId: 'HAND_R', boneId: 'hand.R', protected: true, clearanceMeters: 0.008 }),
  Object.freeze({ regionId: 'THIGH_L', boneId: 'thigh.L', protected: false, clearanceMeters: 0.016 }),
  Object.freeze({ regionId: 'THIGH_R', boneId: 'thigh.R', protected: false, clearanceMeters: 0.016 }),
  Object.freeze({ regionId: 'SHIN_L', boneId: 'shin.L', protected: false, clearanceMeters: 0.015 }),
  Object.freeze({ regionId: 'SHIN_R', boneId: 'shin.R', protected: false, clearanceMeters: 0.015 }),
  Object.freeze({ regionId: 'FOOT_L', boneId: 'foot.L', protected: false, clearanceMeters: 0.014 }),
  Object.freeze({ regionId: 'FOOT_R', boneId: 'foot.R', protected: false, clearanceMeters: 0.014 }),
]);

const _LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'eye_socket_L',
    side: 'L',
    boneId: 'head',
    center: Object.freeze([-0.040, 1.620, 0.100]),
    facing: Object.freeze([0, 0, 1]),
    bounds: Object.freeze({
      min: Object.freeze([-0.060, 1.610, 0.095]),
      max: Object.freeze([-0.020, 1.630, 0.105]),
      minX: -0.060,
      maxX: -0.020,
      minY: 1.610,
      maxY: 1.630,
      minZ: 0.095,
      maxZ: 0.105,
    }),
    irisHex: '#0d9488',
    pupilShape: 'Round',
    recessDepthV: 1,
    widthV: 4,
    heightV: 2,
  }),
  Object.freeze({
    id: 'eye_socket_R',
    side: 'R',
    boneId: 'head',
    center: Object.freeze([0.040, 1.620, 0.100]),
    facing: Object.freeze([0, 0, 1]),
    bounds: Object.freeze({
      min: Object.freeze([0.020, 1.610, 0.095]),
      max: Object.freeze([0.060, 1.630, 0.105]),
      minX: 0.020,
      maxX: 0.060,
      minY: 1.610,
      maxY: 1.630,
      minZ: 0.095,
      maxZ: 0.105,
    }),
    irisHex: '#0d9488',
    pupilShape: 'Round',
    recessDepthV: 1,
    widthV: 4,
    heightV: 2,
  }),
]);

const _LEGACY_EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: VOXEL_SIZE,
  channels: {
    eyelids: {
      socketRefs: ['L', 'R'],
      eyeWidthV: 4,
      eyeHeightV: 2,
      recessDepthV: 1,
      lidColorHex: '#cca07c',
      lashColorHex: '#221711',
    },
    brows: {
      parts: [
        {
          id: 'brow_L',
          side: 'L',
          bone: 'head',
          anchor: [-0.04, 0.135, 0.10],
          bounds: { min: [-0.06, 0.13, 0.09], max: [-0.02, 0.15, 0.11] },
          widthV: 4,
          thicknessV: 1,
          reliefZ: 0,
          hex: '#4f3119',
        },
        {
          id: 'brow_R',
          side: 'R',
          bone: 'head',
          anchor: [0.04, 0.135, 0.10],
          bounds: { min: [0.02, 0.13, 0.09], max: [0.06, 0.15, 0.11] },
          widthV: 4,
          thicknessV: 1,
          reliefZ: 0,
          hex: '#4f3119',
        },
      ],
    },
    mouth: {
      bone: 'head',
      bounds: { min: [-0.02, 0.035, 0.09], max: [0.02, 0.055, 0.11] },
      lipColorHex: '#b07062',
      cavityColorHex: '#522a24',
    },
    overlays: {
      cheekBounds: {
        L: { min: [-0.07, 0.065, 0.08], max: [-0.03, 0.095, 0.11] },
        R: { min: [0.03, 0.065, 0.08], max: [0.07, 0.095, 0.11] },
      },
    },
  },
});

const _LEGACY_MOTION_FIT = Object.freeze({
  preset: 'humanoid',
  archetype: 'agile_biped',
  statureMeters: 1.77,
  strideLengthMeters: 0.72,
  contacts: Object.freeze({
    L: Object.freeze({ boneId: 'foot.L', localOffset: Object.freeze([0, -0.07, 0.04]), radiusMeters: 0.055 }),
    R: Object.freeze({ boneId: 'foot.R', localOffset: Object.freeze([0, -0.07, 0.04]), radiusMeters: 0.055 }),
  }),
});

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'humanoid',
  archetype: 'agile_biped',
  intelligenceTier: 'High',
  dignityTier: 'MischievousSocial',
});

export const ASSET_META = Object.freeze({
  id: ASSET_ID,
  packId: PACK_ID,
  name: 'Free Concord Diplomat Half-Elf',
  nameZh: '自由同盟半精灵裔',
  referenceFaceId: 'c7_face_half_elf',
  tier: 'C',
  revision: 'Rev C3',
  voxelSizeMeters: VOXEL_SIZE,
  sizeTier: 'medium',
  statureMeters: 1.77,
  footPlaneY: 0,
  tags: Object.freeze(['race', 'half_elf', 'diplomat', 'medium', 'standalone', 'rev_c3']),
});

function setEllipticTube(grid, y0, y1, cxBase, czBase, rx0, rz0, rx1, rz1, colorFn, matKey) {
  const span = Math.max(1, y1 - y0);
  for (let y = y0; y <= y1; y += 1) {
    const t = (y - y0) / span;
    const rx = rx0 + (rx1 - rx0) * t;
    const rz = rz0 + (rz1 - rz0) * t;
    const xLo = Math.floor(cxBase - rx - 1);
    const xHi = Math.ceil(cxBase + rx + 1);
    const zLo = Math.floor(czBase - rz - 1);
    const zHi = Math.ceil(czBase + rz + 1);
    for (let z = zLo; z <= zHi; z += 1) {
      for (let x = xLo; x <= xHi; x += 1) {
        const dx = (x - cxBase) / Math.max(0.5, rx);
        const dz = (z - czBase) / Math.max(0.5, rz);
        if (dx * dx + dz * dz <= 1.0) {
          grid.set(x, y, z, colorFn(x, y, z, t, dx, dz), matKey);
        }
      }
    }
  }
}

function sculptRevC3Head(grid, open01) {
  const { headCenterY, headRx, headRy, headRz } = H;
  const yLo = Math.floor(headCenterY - headRy);
  const yHi = Math.ceil(headCenterY + headRy);

  // Dual-exponent superellipsoid head (expFront=3.6 across midface/cheeks, expBack=2.05)
  for (let y = yLo; y <= yHi; y += 1) {
    const ny = (y - headCenterY) / headRy;
    const t = (y - yLo) / Math.max(1, yHi - yLo);
    if (Math.abs(ny) > 1.0) continue;

    // Graceful half-elf oval chin taper
    const widthScale = t < 0.28 ? 0.72 + (t / 0.28) * 0.28 : t > 0.80 ? 1.0 - ((t - 0.80) / 0.20) * 0.16 : 1.0;
    const rx = headRx * widthScale;
    const rz = headRz * (t < 0.24 ? 0.82 + (t / 0.24) * 0.18 : 1.0);

    const xLo = Math.floor(CX - rx - 1);
    const xHi = Math.ceil(CX + rx + 1);
    const zLo = Math.floor(CZ - rz - 1);
    const zHi = Math.ceil(CZ + rz + 1);

    const isMidface = t >= 0.16 && t < 0.60;
    const expFront = isMidface ? 3.6 : 2.15;
    const expBack = 2.05;

    for (let z = zLo; z <= zHi; z += 1) {
      const dz = (z - CZ) / rz;
      const exp = dz >= 0 ? expFront : expBack;
      for (let x = xLo; x <= xHi; x += 1) {
        const dx = (x - CX) / rx;
        const val =
          Math.pow(Math.abs(dx), exp) +
          Math.pow(Math.abs(dz), exp) +
          Math.pow(Math.abs(ny), 2.35);
        if (val <= 1.0) {
          const isCheek = dz > 0.5 && t > 0.28 && t < 0.48 && Math.abs(dx) > 0.36 && Math.abs(dx) < 0.78;
          const col = isCheek
            ? lerpColorHex(PALETTE.skin, 0xe8a08c, 0.16)
            : y < H.headBottom + 3
              ? PALETTE.skinShadow
              : PALETTE.skin;
          grid.set(x, y, z, col, 32); // skin_living (ID 32)
        }
      }
    }
  }

  let corneaZ = CZ + 8;
  for (let z = DIM_Z - 1; z >= CZ; z -= 1) {
    if (grid.isSolid(CX - 3, H.eyeRowY, z)) {
      corneaZ = z;
      break;
    }
  }

  // Refined straight nose protruding 1v with warm skin underside (NO dark holes)
  const noseZ = corneaZ + 1;
  grid.box(CX - 1, H.noseY, noseZ, CX, H.noseY + 2, noseZ, PALETTE.skin, 32);
  grid.set(CX - 1, H.noseY - 1, corneaZ, PALETTE.skinWarm, 32);
  grid.set(CX, H.noseY - 1, corneaZ, PALETTE.skinWarm, 32);

  // Warm diplomatic neutral mouth line
  grid.box(CX - 2, H.mouthY, corneaZ, CX + 1, H.mouthY, corneaZ, PALETTE.lip, 9);

  // Rev C3 4x2 crisp RPG eyes (recessDepthV = 1) with 1v dark backing + flush shutter eyelid
  const eyeCorneaZ = corneaZ - 1;
  const leftEyeX0 = CX - 6;
  const rightEyeX0 = CX + 2;
  const drawEye = (x0, isRight) => {
    grid.clearBox(x0, H.eyeRowY, corneaZ, x0 + 3, H.eyeRowY + 1, corneaZ + 1);
    for (let iy = 0; iy < 2; iy += 1) {
      const y = H.eyeRowY + iy;
      for (let ix = 0; ix < 4; ix += 1) {
        const x = x0 + ix;
        grid.set(x, y, eyeCorneaZ - 1, PALETTE.eyeBacking, 10);

        if (open01 < 0.25) {
          const lidCol = iy === 0 ? PALETTE.lash : PALETTE.eyelid;
          grid.set(x, y, eyeCorneaZ, lidCol, 31);
          grid.set(x, y, corneaZ, lidCol, 31);
        } else if (open01 < 0.75 && iy === 1) {
          grid.set(x, y, eyeCorneaZ, PALETTE.eyelid, 31);
          grid.set(x, y, corneaZ, PALETTE.eyelid, 31);
        } else {
          let col = PALETTE.eyeSclera;
          if (ix === 1) col = iy === 1 ? PALETTE.eyePupil : PALETTE.eyeIrisDark;
          else if (ix === 2) col = iy === 1 ? PALETTE.eyeGlint : PALETTE.eyeIrisBright;
          grid.set(x, y, eyeCorneaZ, col, 30); // eye_cornea (ID 30)
        }
      }
    }
    grid.box(x0, H.eyeRowY + 2, corneaZ, x0 + 3, H.eyeRowY + 2, corneaZ, PALETTE.eyelid, 31);
    const wingX = isRight ? x0 + 4 : x0 - 1;
    grid.set(wingX, H.eyeRowY + 1, corneaZ, PALETTE.lash, 31);
    grid.box(x0, H.eyeRowY - 1, corneaZ, x0 + 3, H.eyeRowY - 1, corneaZ, PALETTE.eyelid, 31);
  };
  drawEye(leftEyeX0, false);
  drawEye(rightEyeX0, true);

  // Subtle refined eyebrows
  grid.box(leftEyeX0, H.eyeRowY + 3, corneaZ, leftEyeX0 + 3, H.eyeRowY + 3, corneaZ, PALETTE.brow, 8);
  grid.box(rightEyeX0, H.eyeRowY + 3, corneaZ, rightEyeX0 + 3, H.eyeRowY + 3, corneaZ, PALETTE.brow, 8);

  // Subtle tapered half-elven ears (shorter and gentler than full wood/high elf)
  for (const side of [-1, 1]) {
    const baseX = side > 0 ? CX + 9 : CX - 10;
    for (let s = 0; s < 4; s += 1) {
      const ex = baseX + side * s;
      const ey = H.eyeRowY - 1 + Math.floor(s * 0.75);
      const ez = CZ - 1 - Math.floor(s * 0.5);
      grid.set(ex, ey, ez, s < 2 ? PALETTE.skin : PALETTE.skinWarm, 32);
      if (s < 3) grid.set(ex, ey + 1, ez, PALETTE.skin, 32);
    }
  }

  // Swept chestnut diplomat hair + soft temple locks
  for (let y = H.headBottom + 4; y <= yHi + 2; y += 1) {
    const ny = (y - headCenterY) / (headRy + 1.0);
    if (ny > 1.0) continue;
    const rx = headRx + 1.0;
    const rz = headRz + 1.1;
    for (let z = Math.floor(CZ - rz - 1); z <= Math.ceil(CZ + rz + 1); z += 1) {
      const dz = (z - CZ) / rz;
      for (let x = Math.floor(CX - rx - 1); x <= Math.ceil(CX + rx + 1); x += 1) {
        const dx = (x - CX) / rx;
        const r2 = dx * dx + dz * dz + ny * ny;
        if (r2 <= 1.02 && r2 >= 0.70) {
          const isBackOrTop = dz < 0.10 || ny > 0.38;
          const isSideSweep = Math.abs(dx) > 0.68 && dz >= 0.10 && ny > -0.15 && ny < 0.55;
          if (isBackOrTop || isSideSweep) {
            const shade = ny > 0.52 ? PALETTE.hairHi : dz < -0.5 ? PALETTE.hairLo : PALETTE.hair;
            grid.set(x, y, z, shade, 7);
          }
        }
      }
    }
  }
}

function sculptBody(grid) {
  for (const side of [-1, 1]) {
    const lx = side > 0 ? CX + 8 : CX - 9;
    // Fitted boots grounded flush at y = 0
    grid.box(lx - 4, 0, CZ - 4, lx + 4, 3, CZ + 8, PALETTE.boot, 4);
    grid.box(lx - 4, 4, CZ - 3, lx + 4, 7, CZ + 6, PALETTE.boot, 4);
    grid.box(lx - 4, 8, CZ - 4, lx + 4, 15, CZ + 4, PALETTE.boot, 4);
    grid.set(lx + side * 2, 11, CZ + 4, PALETTE.gold, 6);
    // Fitted trousers (shin + thigh)
    setEllipticTube(
      grid, 16, H.shinTop, lx, CZ, 4.1, 4.4, 4.8, 5.1,
      (x, y) => (y % 12 === 0 ? PALETTE.trouserShade : PALETTE.trouser),
      3,
    );
    setEllipticTube(
      grid, H.shinTop + 1, H.thighTop, lx, CZ, 4.8, 5.1, 6.2, 6.3,
      (x, y) => (y < H.shinTop + 6 ? PALETTE.trouserShade : PALETTE.trouser),
      3,
    );
  }

  // Pelvis + waist belt
  setEllipticTube(grid, H.thighTop - 3, H.pelvisTop, CX, CZ, 14.2, 9.2, 13.4, 8.8, () => PALETTE.trouser, 3);
  setEllipticTube(grid, H.pelvisTop - 2, H.pelvisTop + 2, CX, CZ, 13.6, 9.0, 13.6, 9.0, () => PALETTE.belt, 5);
  grid.box(CX - 2, H.pelvisTop - 1, CZ + 8, CX + 2, H.pelvisTop + 2, CZ + 9, PALETTE.gold, 6);

  // Fitted ocean-teal diplomatic under-tunic (~0.26m chest depth, sloped shoulders, rounded deltoid caps)
  setEllipticTube(
    grid, H.pelvisTop + 3, H.spineTop, CX, CZ, 13.4, 10.8, 14.4, 11.6,
    (x, y) => (Math.abs(x - CX) <= 1 ? PALETTE.trim : PALETTE.tunic),
    1,
  );
  setEllipticTube(
    grid, H.spineTop + 1, H.chestTop - 5, CX, CZ, 14.5, 11.6, 17.6, 12.8,
    (x, y) => (Math.abs(x - CX) <= 1 ? PALETTE.trim : PALETTE.tunic),
    1,
  );
  setEllipticTube(
    grid, H.chestTop - 4, H.chestTop, CX, CZ, 17.2, 12.4, 10.8, 8.2,
    (x, y) => (y >= H.chestTop - 2 ? PALETTE.tunicShade : Math.abs(x - CX) <= 1 ? PALETTE.trim : PALETTE.tunic),
    1,
  );

  // Collar trim + neck (skin_living ID 32)
  setEllipticTube(grid, H.chestTop - 2, H.chestTop + 1, CX, CZ, 6.0, 5.8, 5.4, 5.2, () => PALETTE.trim, 2);
  setEllipticTube(grid, H.chestTop + 1, H.neckTop + 2, CX, CZ, 4.6, 4.5, 4.4, 4.2, () => PALETTE.skinShadow, 32);

  // Arms: rounded deltoid caps bridging seamlessly into chest + fitted sleeves + sculpted hands
  for (const side of [-1, 1]) {
    const sx = side > 0 ? CX + 17 : CX - 18;
    const ux = side > 0 ? CX + 20 : CX - 21;
    for (let y = 133; y <= 145; y += 1) {
      const ny = (y - 139.0) / 6.0;
      const capScale = Math.sqrt(Math.max(0.14, 1.0 - ny * ny));
      const bx = sx + side * (1.2 - ny * 2.0);
      const rx = 5.0 * capScale;
      const rz = 5.4 * capScale;
      for (let z = Math.floor(CZ - rz - 1); z <= Math.ceil(CZ + rz + 1); z += 1) {
        for (let x = Math.floor(bx - rx - 1); x <= Math.ceil(bx + rx + 1); x += 1) {
          const dx = (x - bx) / Math.max(0.5, rx);
          const dz = (z - CZ) / Math.max(0.5, rz);
          if (dx * dx + dz * dz <= 1.0) {
            grid.set(x, y, z, y >= 143 ? PALETTE.tunicShade : PALETTE.tunic, 1);
          }
        }
      }
    }
    setEllipticTube(grid, 110, 136, ux, CZ, 3.7, 4.1, 4.2, 4.5, () => PALETTE.tunic, 1);
    setEllipticTube(
      grid, 88, 109, ux, CZ + 1, 3.2, 3.4, 3.6, 3.8,
      (x, y) => (y <= 91 ? PALETTE.trim : PALETTE.tunicShade),
      1,
    );
    grid.box(ux - 2, 80, CZ - 1, ux + 2, 87, CZ + 3, PALETTE.skin, 32);
    grid.box(ux - 2, 77, CZ, ux + 1, 79, CZ + 2, PALETTE.skinWarm, 32);
    grid.set(ux - side * 2, 83, CZ + 4, PALETTE.skin, 32);
    grid.set(ux - side * 2, 84, CZ + 3, PALETTE.skin, 32);
  }
}

function _legacy_buildVisual(ctx = {}) {
  const lodLevel = ctx.lod ?? ctx.lodLevel ?? 0;
  const open01 = ctx.open01 ?? ctx.expression?.eyelids?.open01 ?? 1.0;

  const grid = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VOXEL_SIZE,
    materialKeys: [...MATERIAL_KEYS],
  });

  sculptBody(grid);
  sculptRevC3Head(grid, open01);

  ctx?.inspectGrid?.(grid, 'root');
  const handle = buildCraftAssetHandle(ASSET_ID, grid, {
    lodLevel,
    pivotOrigin: 'feet_bottom_center',
    aoStrength: 0.90,
    heightGroundShade: 0.08,
  });

  handle.meta = ASSET_META;
  handle.bones = _LEGACY_BONES;
  handle.sockets = _LEGACY_SOCKETS;
  handle.bodyMask = _LEGACY_BODY_MASK;
  handle.eyeSockets = _LEGACY_EYE_SOCKETS;
  handle.expressionSpec = _LEGACY_EXPRESSION_SPEC;
  handle.motionFit = _LEGACY_MOTION_FIT;
  handle.speciesTaxonomy = SPECIES_TAXONOMY;
  handle.headOriginY = HEAD_ORIGIN_Y;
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
  assetId: 'c2_rc_race_diplomat_half_elf',
  shortId: 'diplomat_half_elf',
  name: 'Free Concord Diplomat Half-Elf',
  statureMeters: 1.75,
  hasCrownHeadwear: false,
  extraHeadroomM: 0.34,
  speciesTaxonomy: SPECIES_TAXONOMY,
  sculptSpeciesParts: null,
  defaults: Object.freeze({
    buildId: 'standard',
    facePresetId: 'steppe_heroic_01',
    hairstyleId: 'short_crop_01',
    eyebrowId: 'straight_02',
    beardId: 'none',
    earHornAttachmentId: 'elf_pointed_01',
    tattooScarId: 'none',
    eyePupilStyle: 'round',
    skinToneHex: 0xebd0b3,
    hairColorHex: 0x6b4423,
    eyeIrisHex: 0x0ea5e9,
    underTunicMainHex: 0x0f766e,
    underTunicShadeHex: 0x115e59,
    underTunicTrimHex: 0xfbbf24,
    trouserMainHex: 0x334155,
    trouserShadeHex: 0x1e293b,
    bootHex: 0x4a3222,
  }),
});

const _MOD_CONTRACTS = createModularRaceContracts({
  assetId: ASSET_ID,
  facePresetId: 'steppe_heroic_01',
  statureMeters: 1.75,
  irisHex: '#0ea5e9',
  eyelidHex: '#c4a282',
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
    statureMeters: 1.75,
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
