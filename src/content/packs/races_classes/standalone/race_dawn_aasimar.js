/**
 * @file src/content/packs/races_classes/standalone/race_dawn_aasimar.js
 * Standalone Tier C (0.010m) Rev C3 playable race module: Dawn Crest Celestial Aasimar.
 * Reference profile: c7_face_lampborn.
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
export const ASSET_ID = 'c2_rc_race_dawn_aasimar';

const VOXEL_SIZE = 0.010;
const DIM_X = 72;
const DIM_Y = 204;
const DIM_Z = 46;
const CX = Math.floor(DIM_X / 2); // 36
const CZ = Math.floor(DIM_Z / 2); // 23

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
  'emissive_halo',     // 12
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
  skin: 0xf3e5d8,
  skinWarm: 0xe8d5c4,
  skinShadow: 0xd8c1ad,
  eyelid: 0xdec8b4,
  hair: 0xfef08a,
  hairHi: 0xfef9c3,
  hairLo: 0xd6bc5e,
  brow: 0xbda352,
  eyeSclera: 0xe4ded3,
  eyePupil: 0x131720,
  eyeIrisDark: 0xd97706,
  eyeIrisBright: 0xffd454,
  eyeGlint: 0xfff8dc,
  eyeBacking: 0x22201b,
  lash: 0x3b2f1d,
  lip: 0xc28578,
  haloGold: 0xffd454,
  haloWhite: 0xfff6d1,
  tunic: 0xf8fafc,
  tunicShade: 0xe2e8f0,
  trim: 0xd97706,
  trouser: 0xcbd5e1,
  trouserShade: 0xb0bece,
  boot: 0x92400e,
  belt: 0x78350f,
  gold: 0xfbbf24,
});

// Anatomical heights in voxel units (1v = 0.010m)
const H = Object.freeze({
  footTop: 7,
  shinTop: 48,
  thighTop: 91,
  pelvisTop: 107,
  spineTop: 126,
  chestTop: 151,
  neckTop: 157,
  headBottom: 157,
  headCenterY: 170,
  headTop: 183,
  headRx: 9.8,
  headRy: 13.0,
  headRz: 10.8,
  eyeRowY: 168, // 2v tall: y = 168..169
  noseY: 165,
  mouthY: 162,
});

const HEAD_ORIGIN_Y = H.headBottom * VOXEL_SIZE;

// Canonical 20+5 AvatarRig dot-camelCase bones
export const BONES = Object.freeze([
  Object.freeze({ id: 'root', parent: null, position: Object.freeze([0, 0, 0]) }),
  Object.freeze({ id: 'pelvis', parent: 'root', position: Object.freeze([0, 0.98, 0]) }),
  Object.freeze({ id: 'spine', parent: 'pelvis', position: Object.freeze([0, 0.17, 0]) }),
  Object.freeze({ id: 'chest', parent: 'spine', position: Object.freeze([0, 0.23, 0]) }),
  Object.freeze({ id: 'neck', parent: 'chest', position: Object.freeze([0, 0.16, 0]) }),
  Object.freeze({ id: 'head', parent: 'neck', position: Object.freeze([0, 0.04, 0]) }),
  Object.freeze({ id: 'shoulder.L', parent: 'chest', position: Object.freeze([-0.16, 0.09, 0]) }),
  Object.freeze({ id: 'shoulder.R', parent: 'chest', position: Object.freeze([0.16, 0.09, 0]) }),
  Object.freeze({ id: 'upperArm.L', parent: 'shoulder.L', position: Object.freeze([-0.07, -0.02, 0]) }),
  Object.freeze({ id: 'upperArm.R', parent: 'shoulder.R', position: Object.freeze([0.07, -0.02, 0]) }),
  Object.freeze({ id: 'forearm.L', parent: 'upperArm.L', position: Object.freeze([-0.02, -0.30, 0]) }),
  Object.freeze({ id: 'forearm.R', parent: 'upperArm.R', position: Object.freeze([0.02, -0.30, 0]) }),
  Object.freeze({ id: 'hand.L', parent: 'forearm.L', position: Object.freeze([-0.01, -0.28, 0]) }),
  Object.freeze({ id: 'hand.R', parent: 'forearm.R', position: Object.freeze([0.01, -0.28, 0]) }),
  Object.freeze({ id: 'thigh.L', parent: 'pelvis', position: Object.freeze([-0.09, -0.07, 0]) }),
  Object.freeze({ id: 'thigh.R', parent: 'pelvis', position: Object.freeze([0.09, -0.07, 0]) }),
  Object.freeze({ id: 'shin.L', parent: 'thigh.L', position: Object.freeze([0, -0.43, 0]) }),
  Object.freeze({ id: 'shin.R', parent: 'thigh.R', position: Object.freeze([0, -0.43, 0]) }),
  Object.freeze({ id: 'foot.L', parent: 'shin.L', position: Object.freeze([0, -0.48, 0.03]) }),
  Object.freeze({ id: 'foot.R', parent: 'shin.R', position: Object.freeze([0, -0.48, 0.03]) }),
  // Facial 5 bones
  Object.freeze({ id: 'jaw', parent: 'head', position: Object.freeze([0, 0.04, 0.03]) }),
  Object.freeze({ id: 'eyelid.L', parent: 'head', position: Object.freeze([-0.04, 0.12, 0.10]) }),
  Object.freeze({ id: 'eyelid.R', parent: 'head', position: Object.freeze([0.04, 0.12, 0.10]) }),
  Object.freeze({ id: 'brow.L', parent: 'head', position: Object.freeze([-0.04, 0.14, 0.10]) }),
  Object.freeze({ id: 'brow.R', parent: 'head', position: Object.freeze([0.04, 0.14, 0.10]) }),
]);

export const SOCKETS = Object.freeze([
  Object.freeze({ id: 'grip.L', parentBoneId: 'hand.L', position: Object.freeze([0, -0.04, 0.02]), rotation: Object.freeze([0, 0, 0]) }),
  Object.freeze({ id: 'grip.R', parentBoneId: 'hand.R', position: Object.freeze([0, -0.04, 0.02]), rotation: Object.freeze([0, 0, 0]) }),
  Object.freeze({ id: 'belt.L', parentBoneId: 'pelvis', position: Object.freeze([-0.16, 0.07, 0]), rotation: Object.freeze([0, 0, 0]) }),
  Object.freeze({ id: 'belt.R', parentBoneId: 'pelvis', position: Object.freeze([0.16, 0.07, 0]), rotation: Object.freeze([0, 0, 0]) }),
  Object.freeze({ id: 'back.high', parentBoneId: 'chest', position: Object.freeze([0, 0.06, -0.12]), rotation: Object.freeze([0, 0, 0]) }),
  Object.freeze({ id: 'back.low', parentBoneId: 'spine', position: Object.freeze([0, 0.02, -0.11]), rotation: Object.freeze([0, 0, 0]) }),
  Object.freeze({ id: 'cape.root', parentBoneId: 'chest', position: Object.freeze([0, 0.11, -0.12]), rotation: Object.freeze([0, 0, 0]) }),
  Object.freeze({ id: 'head.crown', parentBoneId: 'head', position: Object.freeze([0, 0.27, 0]), rotation: Object.freeze([0, 0, 0]) }),
  Object.freeze({ id: 'head.face', parentBoneId: 'head', position: Object.freeze([0, 0.12, 0.11]), rotation: Object.freeze([0, 0, 0]) }),
]);

export const BODY_MASK = Object.freeze([
  Object.freeze({ regionId: 'HEAD', boneId: 'head', protected: true, clearanceMeters: 0.012 }),
  Object.freeze({ regionId: 'NECK', boneId: 'neck', protected: true, clearanceMeters: 0.010 }),
  Object.freeze({ regionId: 'CHEST', boneId: 'chest', protected: false, clearanceMeters: 0.019 }),
  Object.freeze({ regionId: 'BACK', boneId: 'chest', protected: false, clearanceMeters: 0.019 }),
  Object.freeze({ regionId: 'ABDOMEN', boneId: 'spine', protected: false, clearanceMeters: 0.017 }),
  Object.freeze({ regionId: 'PELVIS', boneId: 'pelvis', protected: false, clearanceMeters: 0.018 }),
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

export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'eye_socket_L',
    side: 'L',
    boneId: 'head',
    center: Object.freeze([-0.040, 1.690, 0.100]),
    facing: Object.freeze([0, 0, 1]),
    bounds: Object.freeze({
      min: Object.freeze([-0.060, 1.680, 0.095]),
      max: Object.freeze([-0.020, 1.700, 0.105]),
      minX: -0.060,
      maxX: -0.020,
      minY: 1.680,
      maxY: 1.700,
      minZ: 0.095,
      maxZ: 0.105,
    }),
    irisHex: '#ffd454',
    pupilShape: 'GlowingCore',
    recessDepthV: 1,
    widthV: 4,
    heightV: 2,
  }),
  Object.freeze({
    id: 'eye_socket_R',
    side: 'R',
    boneId: 'head',
    center: Object.freeze([0.040, 1.690, 0.100]),
    facing: Object.freeze([0, 0, 1]),
    bounds: Object.freeze({
      min: Object.freeze([0.020, 1.680, 0.095]),
      max: Object.freeze([0.060, 1.700, 0.105]),
      minX: 0.020,
      maxX: 0.060,
      minY: 1.680,
      maxY: 1.700,
      minZ: 0.095,
      maxZ: 0.105,
    }),
    irisHex: '#ffd454',
    pupilShape: 'GlowingCore',
    recessDepthV: 1,
    widthV: 4,
    heightV: 2,
  }),
]);

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: VOXEL_SIZE,
  channels: {
    eyelids: {
      socketRefs: ['L', 'R'],
      eyeWidthV: 4,
      eyeHeightV: 2,
      recessDepthV: 1,
      lidColorHex: '#dec8b4',
      lashColorHex: '#3b2f1d',
    },
    brows: {
      parts: [
        {
          id: 'brow_L',
          side: 'L',
          bone: 'head',
          anchor: [-0.04, 0.145, 0.105],
          bounds: { min: [-0.06, 0.14, 0.095], max: [-0.02, 0.16, 0.115] },
          widthV: 4,
          thicknessV: 1,
          reliefZ: 0,
          hex: '#bda352',
        },
        {
          id: 'brow_R',
          side: 'R',
          bone: 'head',
          anchor: [0.04, 0.145, 0.105],
          bounds: { min: [0.02, 0.14, 0.095], max: [0.06, 0.16, 0.115] },
          widthV: 4,
          thicknessV: 1,
          reliefZ: 0,
          hex: '#bda352',
        },
      ],
    },
    mouth: {
      bone: 'head',
      bounds: { min: [-0.02, 0.04, 0.095], max: [0.02, 0.06, 0.115] },
      lipColorHex: '#c28578',
      cavityColorHex: '#5e342d',
    },
    overlays: {
      cheekBounds: {
        L: { min: [-0.07, 0.075, 0.085], max: [-0.03, 0.105, 0.115] },
        R: { min: [0.03, 0.075, 0.085], max: [0.07, 0.105, 0.115] },
      },
    },
  },
});

export const MOTION_FIT = Object.freeze({
  preset: 'humanoid',
  archetype: 'agile_biped',
  statureMeters: 1.84,
  strideLengthMeters: 0.74,
  contacts: Object.freeze({
    L: Object.freeze({ boneId: 'foot.L', localOffset: Object.freeze([0, -0.07, 0.04]), radiusMeters: 0.058 }),
    R: Object.freeze({ boneId: 'foot.R', localOffset: Object.freeze([0, -0.07, 0.04]), radiusMeters: 0.058 }),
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
  name: 'Dawn Crest Celestial Aasimar',
  nameZh: '破晓圣徽神裔阿斯莫',
  referenceFaceId: 'c7_face_lampborn',
  tier: 'C',
  revision: 'Rev C3',
  voxelSizeMeters: VOXEL_SIZE,
  sizeTier: 'medium',
  statureMeters: 1.84,
  footPlaneY: 0,
  tags: Object.freeze(['race', 'aasimar', 'celestial', 'medium', 'standalone', 'rev_c3']),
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

    const widthScale = t < 0.28 ? 0.74 + (t / 0.28) * 0.26 : t > 0.80 ? 1.0 - ((t - 0.80) / 0.20) * 0.16 : 1.0;
    const rx = headRx * widthScale;
    const rz = headRz * (t < 0.24 ? 0.84 + (t / 0.24) * 0.16 : 1.0);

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
            ? lerpColorHex(PALETTE.skin, 0xf2c6b4, 0.20)
            : y < H.headBottom + 3
              ? PALETTE.skinShadow
              : PALETTE.skin;
          grid.set(x, y, z, col, 32); // skin_living (ID 32)
        }
      }
    }
  }

  let corneaZ = CZ + 9;
  for (let z = DIM_Z - 1; z >= CZ; z -= 1) {
    if (grid.isSolid(CX - 3, H.eyeRowY, z)) {
      corneaZ = z;
      break;
    }
  }

  // Serene refined nose protruding 1v with warm skin underside (NO dark holes)
  const noseZ = corneaZ + 1;
  grid.box(CX - 1, H.noseY, noseZ, CX, H.noseY + 2, noseZ, PALETTE.skin, 32);
  grid.set(CX - 1, H.noseY - 1, corneaZ, PALETTE.skinWarm, 32);
  grid.set(CX, H.noseY - 1, corneaZ, PALETTE.skinWarm, 32);

  // Calm rose-warm lip line
  grid.box(CX - 2, H.mouthY, corneaZ, CX + 1, H.mouthY, corneaZ, PALETTE.lip, 9);

  // Rev C3 4x2 crisp luminous golden RPG eyes (recessDepthV = 1) with 1v dark backing + flush shutter eyelid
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

  // Serene champagne-gold eyebrows
  grid.box(leftEyeX0, H.eyeRowY + 3, corneaZ, leftEyeX0 + 3, H.eyeRowY + 3, corneaZ, PALETTE.brow, 8);
  grid.box(rightEyeX0, H.eyeRowY + 3, corneaZ, rightEyeX0 + 3, H.eyeRowY + 3, corneaZ, PALETTE.brow, 8);

  // Round human ears
  for (const side of [-1, 1]) {
    const ex = side > 0 ? CX + 10 : CX - 11;
    grid.box(ex, H.eyeRowY - 2, CZ - 1, ex, H.eyeRowY + 1, CZ + 1, PALETTE.skinWarm, 32);
  }

  // Sunlit champagne-gold hair flowing smoothly
  for (let y = H.headBottom + 3; y <= yHi + 2; y += 1) {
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
          const isBackOrTop = dz < 0.08 || ny > 0.36;
          const isSideLock = Math.abs(dx) > 0.70 && dz >= 0.08 && ny > -0.25 && ny < 0.50;
          if (isBackOrTop || isSideLock) {
            const shade = ny > 0.52 ? PALETTE.hairHi : dz < -0.5 ? PALETTE.hairLo : PALETTE.hair;
            grid.set(x, y, z, shade, 7);
          }
        }
      }
    }
  }

  // Stepped radiant celestial golden halo / crown crest floating cleanly above head
  const haloY = yHi + 7;
  for (let angleIdx = 0; angleIdx < 28; angleIdx += 1) {
    const a = (angleIdx / 28) * Math.PI * 2;
    const hx = Math.round(CX + Math.cos(a) * 11.5);
    const hz = Math.round(CZ + Math.sin(a) * 11.5);
    grid.set(hx, haloY, hz, angleIdx % 4 === 0 ? PALETTE.haloWhite : PALETTE.haloGold, 12);
  }
  // Stepped dawn-crest front rays
  grid.box(CX - 2, haloY + 1, CZ + 11, CX + 1, haloY + 2, CZ + 11, PALETTE.haloWhite, 12);
  grid.box(CX - 1, haloY + 3, CZ + 11, CX, haloY + 3, CZ + 11, PALETTE.haloGold, 12);
  // Subtle halo connector rays
  grid.set(CX - 6, haloY + 1, CZ + 10, PALETTE.haloGold, 12);
  grid.set(CX + 5, haloY + 1, CZ + 10, PALETTE.haloGold, 12);
}

function sculptBody(grid) {
  for (const side of [-1, 1]) {
    const lx = side > 0 ? CX + 9 : CX - 10;
    // Fitted warm chestnut boots grounded flush at y = 0
    grid.box(lx - 4, 0, CZ - 4, lx + 4, 3, CZ + 8, PALETTE.boot, 4);
    grid.box(lx - 4, 4, CZ - 3, lx + 4, 7, CZ + 6, PALETTE.boot, 4);
    grid.box(lx - 4, 8, CZ - 4, lx + 4, 15, CZ + 4, PALETTE.boot, 4);
    grid.set(lx + side * 2, 12, CZ + 4, PALETTE.gold, 6);
    // Fitted silver-slate trousers
    setEllipticTube(
      grid, 16, H.shinTop, lx, CZ, 4.3, 4.6, 5.1, 5.3,
      (x, y) => (y % 12 === 0 ? PALETTE.trouserShade : PALETTE.trouser),
      3,
    );
    setEllipticTube(
      grid, H.shinTop + 1, H.thighTop, lx, CZ, 5.1, 5.3, 6.5, 6.6,
      (x, y) => (y < H.shinTop + 6 ? PALETTE.trouserShade : PALETTE.trouser),
      3,
    );
  }

  // Pelvis + warm gold-buckled belt
  setEllipticTube(grid, H.thighTop - 3, H.pelvisTop, CX, CZ, 15.0, 9.6, 14.2, 9.2, () => PALETTE.trouser, 3);
  setEllipticTube(grid, H.pelvisTop - 2, H.pelvisTop + 2, CX, CZ, 14.4, 9.4, 14.4, 9.4, () => PALETTE.belt, 5);
  grid.box(CX - 2, H.pelvisTop - 1, CZ + 9, CX + 2, H.pelvisTop + 2, CZ + 10, PALETTE.gold, 6);

  // Fitted dawn-ivory & gold under-tunic (NO heavy welded cape/pauldrons)
  setEllipticTube(
    grid, H.pelvisTop + 3, H.spineTop, CX, CZ, 14.2, 9.2, 15.2, 9.8,
    (x) => (Math.abs(x - CX) <= 1 ? PALETTE.trim : PALETTE.tunic),
    1,
  );
  setEllipticTube(
    grid, H.spineTop + 1, H.chestTop, CX, CZ, 15.3, 9.8, 19.0, 10.8,
    (x, y) => (y >= H.chestTop - 2 ? PALETTE.tunicShade : Math.abs(x - CX) <= 1 ? PALETTE.trim : PALETTE.tunic),
    1,
  );

  // Collar trim + neck (skin_living ID 32)
  setEllipticTube(grid, H.chestTop - 2, H.chestTop + 1, CX, CZ, 6.4, 6.0, 5.8, 5.4, () => PALETTE.trim, 2);
  setEllipticTube(grid, H.chestTop + 1, H.neckTop + 2, CX, CZ, 4.9, 4.7, 4.6, 4.4, () => PALETTE.skinShadow, 32);

  // Arms: fitted sleeves + sculpted hands
  for (const side of [-1, 1]) {
    const sx = side > 0 ? CX + 20 : CX - 21;
    const ux = side > 0 ? CX + 23 : CX - 24;
    setEllipticTube(grid, 140, 150, sx, CZ, 4.5, 4.8, 4.1, 4.4, () => PALETTE.tunic, 1);
    setEllipticTube(grid, 114, 140, ux, CZ, 4.0, 4.2, 4.3, 4.5, () => PALETTE.tunic, 1);
    setEllipticTube(
      grid, 92, 113, ux, CZ + 1, 3.5, 3.7, 3.9, 4.1,
      (x, y) => (y <= 95 ? PALETTE.trim : PALETTE.tunicShade),
      1,
    );
    grid.box(ux - 2, 83, CZ - 1, ux + 2, 91, CZ + 3, PALETTE.skin, 32);
    grid.box(ux - 2, 80, CZ, ux + 1, 82, CZ + 2, PALETTE.skinWarm, 32);
    grid.set(ux - side * 2, 86, CZ + 4, PALETTE.skin, 32);
    grid.set(ux - side * 2, 87, CZ + 3, PALETTE.skin, 32);
  }
}

export function buildVisual(ctx = {}) {
  const lodLevel = ctx.lod ?? ctx.lodLevel ?? 0;
  const open01 = ctx.open01 ?? ctx.expression?.eyelids?.open01 ?? 1.0;

  const grid = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VOXEL_SIZE,
    materialKeys: [...MATERIAL_KEYS],
  });

  sculptBody(grid);
  sculptRevC3Head(grid, open01);

  const handle = buildCraftAssetHandle(ASSET_ID, grid, {
    lodLevel,
    pivotOrigin: 'feet_bottom_center',
    aoStrength: 0.88,
    heightGroundShade: 0.08,
  });

  handle.meta = ASSET_META;
  handle.bones = BONES;
  handle.sockets = SOCKETS;
  handle.bodyMask = BODY_MASK;
  handle.eyeSockets = EYE_SOCKETS;
  handle.expressionSpec = EXPRESSION_SPEC;
  handle.motionFit = MOTION_FIT;
  handle.speciesTaxonomy = SPECIES_TAXONOMY;
  handle.headOriginY = HEAD_ORIGIN_Y;
  return handle;
}

export const ASSET_ENTRY = Object.freeze({
  id: ASSET_ID,
  packId: PACK_ID,
  meta: ASSET_META,
  eyeSockets: EYE_SOCKETS,
  expressionSpec: EXPRESSION_SPEC,
  motionFit: MOTION_FIT,
  speciesTaxonomy: SPECIES_TAXONOMY,
  bodyMask: BODY_MASK,
  bones: BONES,
  sockets: SOCKETS,
  buildVisual,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
