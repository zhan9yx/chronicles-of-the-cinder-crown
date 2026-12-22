/**
 * @file src/content/packs/races_classes/standalone/race_ironthorn_half_orc.js
 * Standalone Tier C (0.010m) Rev C3 playable race module: Ironthorn March Half-Orc.
 * Reference profile: c7_face_half_orc.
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
export const ASSET_ID = 'c2_rc_race_ironthorn_half_orc';

const VOXEL_SIZE = 0.010;
const DIM_X = 78;
const DIM_Y = 208;
const DIM_Z = 48;
const CX = Math.floor(DIM_X / 2); // 39
const CZ = Math.floor(DIM_Z / 2); // 24

// 32-slot material registry enforcing canonical Rev C3 facial channel IDs:
// index 29 -> ID 30 ('eye_cornea'), index 30 -> ID 31 ('eyelid_skin'), index 31 -> ID 32 ('skin_living')
const MATERIAL_KEYS = Object.freeze([
  'cloth_matte',       // 1
  'cloth_trim',        // 2
  'trouser_matte',     // 3
  'boot_leather',      // 4
  'belt_leather',      // 5
  'metal_iron',        // 6
  'hair_matte',        // 7
  'brow_hair',         // 8
  'lip_matte',         // 9
  'dark_socket',       // 10
  'lash_dark',         // 11
  'ivory_tusk',        // 12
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
  skin: 0x7c9070,
  skinWarm: 0x708463,
  skinShadow: 0x5c7051,
  eyelid: 0x5c7352,
  hair: 0x1c1917,
  hairHi: 0x332d29,
  hairLo: 0x12100f,
  brow: 0x171412,
  eyeSclera: 0xe4ded3,
  eyePupil: 0x131720,
  eyeIrisDark: 0xb45309,
  eyeIrisBright: 0xf59e0b,
  eyeGlint: 0xfde68a,
  eyeBacking: 0x171b23,
  lash: 0x161412,
  lip: 0x56634d, // neutral olive-shaded lip rim, zero red gum bleed
  tusk: 0xf0ead6,
  tuskBase: 0xd8cfB6,
  tunic: 0x374151,
  tunicShade: 0x28303d,
  trim: 0x991b1b,
  trouser: 0x1f2937,
  trouserShade: 0x161d27,
  boot: 0x18181b,
  belt: 0x2a2320,
  iron: 0x6b7280,
});

// Anatomical heights in voxel units (1v = 0.010m)
const H = Object.freeze({
  footTop: 8,
  shinTop: 50,
  thighTop: 95,
  pelvisTop: 112,
  spineTop: 133,
  chestTop: 161,
  neckTop: 168,
  headBottom: 168,
  headCenterY: 182,
  headTop: 197,
  headRx: 11.4,
  headRy: 14.5,
  headRz: 12.0,
  eyeRowY: 180, // 2v tall: y = 180..181
  noseY: 176,
  mouthY: 173,
});

const HEAD_ORIGIN_Y = H.headBottom * VOXEL_SIZE;

// Canonical 20+5 AvatarRig dot-camelCase bones
const _LEGACY_BONES = Object.freeze([
  Object.freeze({ id: 'root', parent: null, position: Object.freeze([0, 0, 0]) }),
  Object.freeze({ id: 'pelvis', parent: 'root', position: Object.freeze([0, 1.03, 0]) }),
  Object.freeze({ id: 'spine', parent: 'pelvis', position: Object.freeze([0, 0.18, 0]) }),
  Object.freeze({ id: 'chest', parent: 'spine', position: Object.freeze([0, 0.25, 0]) }),
  Object.freeze({ id: 'neck', parent: 'chest', position: Object.freeze([0, 0.18, 0]) }),
  Object.freeze({ id: 'head', parent: 'neck', position: Object.freeze([0, 0.04, 0]) }),
  Object.freeze({ id: 'shoulder.L', parent: 'chest', position: Object.freeze([-0.19, 0.10, 0]) }),
  Object.freeze({ id: 'shoulder.R', parent: 'chest', position: Object.freeze([0.19, 0.10, 0]) }),
  Object.freeze({ id: 'upperArm.L', parent: 'shoulder.L', position: Object.freeze([-0.08, -0.02, 0]) }),
  Object.freeze({ id: 'upperArm.R', parent: 'shoulder.R', position: Object.freeze([0.08, -0.02, 0]) }),
  Object.freeze({ id: 'forearm.L', parent: 'upperArm.L', position: Object.freeze([-0.02, -0.32, 0]) }),
  Object.freeze({ id: 'forearm.R', parent: 'upperArm.R', position: Object.freeze([0.02, -0.32, 0]) }),
  Object.freeze({ id: 'hand.L', parent: 'forearm.L', position: Object.freeze([-0.01, -0.30, 0]) }),
  Object.freeze({ id: 'hand.R', parent: 'forearm.R', position: Object.freeze([0.01, -0.30, 0]) }),
  Object.freeze({ id: 'thigh.L', parent: 'pelvis', position: Object.freeze([-0.105, -0.07, 0]) }),
  Object.freeze({ id: 'thigh.R', parent: 'pelvis', position: Object.freeze([0.105, -0.07, 0]) }),
  Object.freeze({ id: 'shin.L', parent: 'thigh.L', position: Object.freeze([0, -0.45, 0]) }),
  Object.freeze({ id: 'shin.R', parent: 'thigh.R', position: Object.freeze([0, -0.45, 0]) }),
  Object.freeze({ id: 'foot.L', parent: 'shin.L', position: Object.freeze([0, -0.50, 0.04]) }),
  Object.freeze({ id: 'foot.R', parent: 'shin.R', position: Object.freeze([0, -0.50, 0.04]) }),
  // Facial 5 bones
  Object.freeze({ id: 'jaw', parent: 'head', position: Object.freeze([0, 0.05, 0.04]) }),
  Object.freeze({ id: 'eyelid.L', parent: 'head', position: Object.freeze([-0.04, 0.13, 0.12]) }),
  Object.freeze({ id: 'eyelid.R', parent: 'head', position: Object.freeze([0.04, 0.13, 0.12]) }),
  Object.freeze({ id: 'brow.L', parent: 'head', position: Object.freeze([-0.04, 0.15, 0.12]) }),
  Object.freeze({ id: 'brow.R', parent: 'head', position: Object.freeze([0.04, 0.15, 0.12]) }),
]);

const _LEGACY_SOCKETS = Object.freeze([
  Object.freeze({ id: 'grip.L', parentBoneId: 'hand.L', position: Object.freeze([0, -0.05, 0.03]), rotation: Object.freeze([0, 0, 0]) }),
  Object.freeze({ id: 'grip.R', parentBoneId: 'hand.R', position: Object.freeze([0, -0.05, 0.03]), rotation: Object.freeze([0, 0, 0]) }),
  Object.freeze({ id: 'belt.L', parentBoneId: 'pelvis', position: Object.freeze([-0.19, 0.08, 0]), rotation: Object.freeze([0, 0, 0]) }),
  Object.freeze({ id: 'belt.R', parentBoneId: 'pelvis', position: Object.freeze([0.19, 0.08, 0]), rotation: Object.freeze([0, 0, 0]) }),
  Object.freeze({ id: 'back.high', parentBoneId: 'chest', position: Object.freeze([0, 0.08, -0.14]), rotation: Object.freeze([0, 0, 0]) }),
  Object.freeze({ id: 'back.low', parentBoneId: 'spine', position: Object.freeze([0, 0.02, -0.13]), rotation: Object.freeze([0, 0, 0]) }),
  Object.freeze({ id: 'cape.root', parentBoneId: 'chest', position: Object.freeze([0, 0.13, -0.14]), rotation: Object.freeze([0, 0, 0]) }),
  Object.freeze({ id: 'head.crown', parentBoneId: 'head', position: Object.freeze([0, 0.29, 0]), rotation: Object.freeze([0, 0, 0]) }),
  Object.freeze({ id: 'head.face', parentBoneId: 'head', position: Object.freeze([0, 0.13, 0.12]), rotation: Object.freeze([0, 0, 0]) }),
]);

const _LEGACY_BODY_MASK = Object.freeze([
  Object.freeze({ regionId: 'HEAD', boneId: 'head', protected: true, clearanceMeters: 0.014 }),
  Object.freeze({ regionId: 'NECK', boneId: 'neck', protected: true, clearanceMeters: 0.012 }),
  Object.freeze({ regionId: 'CHEST', boneId: 'chest', protected: false, clearanceMeters: 0.022 }),
  Object.freeze({ regionId: 'BACK', boneId: 'chest', protected: false, clearanceMeters: 0.022 }),
  Object.freeze({ regionId: 'ABDOMEN', boneId: 'spine', protected: false, clearanceMeters: 0.020 }),
  Object.freeze({ regionId: 'PELVIS', boneId: 'pelvis', protected: false, clearanceMeters: 0.020 }),
  Object.freeze({ regionId: 'UPPER_ARM_L', boneId: 'upperArm.L', protected: false, clearanceMeters: 0.016 }),
  Object.freeze({ regionId: 'UPPER_ARM_R', boneId: 'upperArm.R', protected: false, clearanceMeters: 0.016 }),
  Object.freeze({ regionId: 'FOREARM_L', boneId: 'forearm.L', protected: false, clearanceMeters: 0.015 }),
  Object.freeze({ regionId: 'FOREARM_R', boneId: 'forearm.R', protected: false, clearanceMeters: 0.015 }),
  Object.freeze({ regionId: 'HAND_L', boneId: 'hand.L', protected: true, clearanceMeters: 0.010 }),
  Object.freeze({ regionId: 'HAND_R', boneId: 'hand.R', protected: true, clearanceMeters: 0.010 }),
  Object.freeze({ regionId: 'THIGH_L', boneId: 'thigh.L', protected: false, clearanceMeters: 0.018 }),
  Object.freeze({ regionId: 'THIGH_R', boneId: 'thigh.R', protected: false, clearanceMeters: 0.018 }),
  Object.freeze({ regionId: 'SHIN_L', boneId: 'shin.L', protected: false, clearanceMeters: 0.017 }),
  Object.freeze({ regionId: 'SHIN_R', boneId: 'shin.R', protected: false, clearanceMeters: 0.017 }),
  Object.freeze({ regionId: 'FOOT_L', boneId: 'foot.L', protected: false, clearanceMeters: 0.015 }),
  Object.freeze({ regionId: 'FOOT_R', boneId: 'foot.R', protected: false, clearanceMeters: 0.015 }),
]);

const _LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'eye_socket_L',
    side: 'L',
    boneId: 'head',
    facing: Object.freeze([0, 0, 1]),
    center: Object.freeze([-0.040, 1.810, 0.115]),
    bounds: Object.freeze({
      minX: -0.060,
      maxX: -0.020,
      minY: 1.800,
      maxY: 1.820,
      minZ: 0.110,
      maxZ: 0.120,
    }),
    irisHex: '#d97706',
    pupilShape: 'Round',
    recessDepthV: 1,
    widthV: 4,
    heightV: 2,
  }),
  Object.freeze({
    id: 'eye_socket_R',
    side: 'R',
    boneId: 'head',
    facing: Object.freeze([0, 0, 1]),
    center: Object.freeze([0.040, 1.810, 0.115]),
    bounds: Object.freeze({
      minX: 0.020,
      maxX: 0.060,
      minY: 1.800,
      maxY: 1.820,
      minZ: 0.110,
      maxZ: 0.120,
    }),
    irisHex: '#d97706',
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
      lidColorHex: '#5c7352',
      lashColorHex: '#161412',
    },
    brows: {
      parts: [
        {
          id: 'brow_L',
          side: 'L',
          bone: 'head',
          anchor: [-0.04, 0.155, 0.12],
          bounds: { min: [-0.06, 0.15, 0.11], max: [-0.02, 0.17, 0.13] },
          widthV: 4,
          thicknessV: 1,
          reliefZ: 0,
          hex: '#171412',
        },
        {
          id: 'brow_R',
          side: 'R',
          bone: 'head',
          anchor: [0.04, 0.155, 0.12],
          bounds: { min: [0.02, 0.15, 0.11], max: [0.06, 0.17, 0.13] },
          widthV: 4,
          thicknessV: 1,
          reliefZ: 0,
          hex: '#171412',
        },
      ],
    },
    mouth: {
      bone: 'head',
      bounds: { min: [-0.03, 0.045, 0.11], max: [0.03, 0.065, 0.13] },
      lipColorHex: '#56634d',
      cavityColorHex: '#2f362a',
    },
    overlays: {
      cheekBounds: {
        L: { min: [-0.08, 0.08, 0.10], max: [-0.04, 0.11, 0.13] },
        R: { min: [0.04, 0.08, 0.10], max: [0.08, 0.11, 0.13] },
      },
    },
  },
});

const _LEGACY_MOTION_FIT = Object.freeze({
  preset: 'humanoid',
  archetype: 'agile_biped',
  statureMeters: 1.98,
  strideLengthMeters: 0.80,
  contacts: Object.freeze({
    L: Object.freeze({ boneId: 'foot.L', localOffset: Object.freeze([0, -0.08, 0.04]), radiusMeters: 0.065 }),
    R: Object.freeze({ boneId: 'foot.R', localOffset: Object.freeze([0, -0.08, 0.04]), radiusMeters: 0.065 }),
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
  name: 'Ironthorn March Half-Orc',
  nameZh: '铁荆边塞半兽人裔',
  referenceFaceId: 'c7_face_half_orc',
  tier: 'C',
  revision: 'Rev C3',
  voxelSizeMeters: VOXEL_SIZE,
  sizeTier: 'medium',
  statureMeters: 1.98,
  footPlaneY: 0,
  tags: Object.freeze(['race', 'half_orc', 'ironthorn', 'medium', 'standalone', 'rev_c3']),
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

    // Strong square half-orc jaw (wider lower third than human/elf)
    const widthScale = t < 0.28 ? 0.90 + (t / 0.28) * 0.10 : t > 0.80 ? 1.0 - ((t - 0.80) / 0.20) * 0.14 : 1.0;
    const rx = headRx * widthScale;
    const rz = headRz * (t < 0.24 ? 0.92 + (t / 0.24) * 0.08 : 1.0);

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
          const col = y < H.headBottom + 4
            ? PALETTE.skinShadow
            : lerpColorHex(PALETTE.skin, PALETTE.skinWarm, Math.max(0, dz) * 0.18);
          grid.set(x, y, z, col, 32); // skin_living (ID 32)
        }
      }
    }
  }

  let corneaZ = CZ + 10;
  for (let z = DIM_Z - 1; z >= CZ; z -= 1) {
    if (grid.isSolid(CX - 3, H.eyeRowY, z)) {
      corneaZ = z;
      break;
    }
  }

  // Broad warm nose protruding 1v with warm olive skin underside (NO dark holes)
  const noseZ = corneaZ + 1;
  grid.box(CX - 2, H.noseY, noseZ, CX + 1, H.noseY + 1, noseZ, PALETTE.skin, 32);
  grid.box(CX - 1, H.noseY + 2, noseZ, CX, H.noseY + 2, noseZ, PALETTE.skinWarm, 32);
  grid.box(CX - 2, H.noseY - 1, corneaZ, CX + 1, H.noseY - 1, corneaZ, PALETTE.skinWarm, 32);

  // Neutral olive-shaded lip line (ZERO exterior red/pink gum bleed!)
  grid.box(CX - 3, H.mouthY, corneaZ, CX + 2, H.mouthY, corneaZ, PALETTE.lip, 9);

  // Restrained ivory lower tusks rising cleanly from outer lip corners (ZERO exterior gum bleed!)
  grid.set(CX - 3, H.mouthY, corneaZ + 1, PALETTE.tuskBase, 12);
  grid.set(CX - 3, H.mouthY + 1, corneaZ + 1, PALETTE.tusk, 12);
  grid.set(CX + 2, H.mouthY, corneaZ + 1, PALETTE.tuskBase, 12);
  grid.set(CX + 2, H.mouthY + 1, corneaZ + 1, PALETTE.tusk, 12);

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

  // Strong dark half-orc brow ridge + eyebrows
  grid.box(leftEyeX0 - 1, H.eyeRowY + 3, corneaZ, leftEyeX0 + 4, H.eyeRowY + 3, corneaZ, PALETTE.brow, 8);
  grid.box(rightEyeX0 - 1, H.eyeRowY + 3, corneaZ, rightEyeX0 + 4, H.eyeRowY + 3, corneaZ, PALETTE.brow, 8);

  // Slightly pointed sturdy ears
  for (const side of [-1, 1]) {
    const baseX = side > 0 ? CX + 11 : CX - 12;
    for (let s = 0; s < 3; s += 1) {
      const ex = baseX + side * s;
      const ey = H.eyeRowY - 1 + s;
      const ez = CZ - 1;
      grid.set(ex, ey, ez, s < 2 ? PALETTE.skin : PALETTE.skinWarm, 32);
      grid.set(ex, ey + 1, ez, PALETTE.skin, 32);
    }
  }

  // Dark swept crest hair
  for (let y = H.headBottom + 7; y <= yHi + 2; y += 1) {
    const ny = (y - headCenterY) / (headRy + 1.0);
    if (ny > 1.0) continue;
    const rx = headRx + 1.0;
    const rz = headRz + 1.1;
    for (let z = Math.floor(CZ - rz - 1); z <= Math.ceil(CZ + rz + 1); z += 1) {
      const dz = (z - CZ) / rz;
      for (let x = Math.floor(CX - rx - 1); x <= Math.ceil(CX + rx + 1); x += 1) {
        const dx = (x - CX) / rx;
        const r2 = dx * dx + dz * dz + ny * ny;
        if (r2 <= 1.02 && r2 >= 0.72) {
          const isBackOrTop = dz < 0.04 || ny > 0.42;
          if (isBackOrTop) {
            const shade = ny > 0.56 ? PALETTE.hairHi : dz < -0.5 ? PALETTE.hairLo : PALETTE.hair;
            grid.set(x, y, z, shade, 7);
          }
        }
      }
    }
  }
}

function sculptBody(grid) {
  for (const side of [-1, 1]) {
    const lx = side > 0 ? CX + 10 : CX - 11;
    // Heavy fitted boots grounded flush at y = 0
    grid.box(lx - 5, 0, CZ - 5, lx + 5, 3, CZ + 9, PALETTE.boot, 4);
    grid.box(lx - 5, 4, CZ - 4, lx + 5, 8, CZ + 7, PALETTE.boot, 4);
    grid.box(lx - 5, 9, CZ - 5, lx + 5, 17, CZ + 5, PALETTE.boot, 4);
    grid.set(lx + side * 2, 13, CZ + 5, PALETTE.iron, 6);
    // Broad fitted trousers (shin + thigh)
    setEllipticTube(
      grid, 18, H.shinTop, lx, CZ, 5.2, 5.6, 6.2, 6.4,
      (x, y) => (y % 12 === 0 ? PALETTE.trouserShade : PALETTE.trouser),
      3,
    );
    setEllipticTube(
      grid, H.shinTop + 1, H.thighTop, lx, CZ, 6.2, 6.4, 7.6, 7.8,
      (x, y) => (y < H.shinTop + 6 ? PALETTE.trouserShade : PALETTE.trouser),
      3,
    );
  }

  // Broad pelvis + iron-buckled belt
  setEllipticTube(grid, H.thighTop - 3, H.pelvisTop, CX, CZ, 17.5, 11.5, 16.6, 11.2, () => PALETTE.trouser, 3);
  setEllipticTube(grid, H.pelvisTop - 2, H.pelvisTop + 3, CX, CZ, 17.0, 11.4, 17.0, 11.4, () => PALETTE.belt, 5);
  grid.box(CX - 3, H.pelvisTop - 1, CZ + 10, CX + 2, H.pelvisTop + 3, CZ + 11, PALETTE.iron, 6);

  // Fitted iron-slate & oxblood under-tunic torso (sloped shoulders, rounded deltoids, NO heavy welded pauldrons/cape)
  setEllipticTube(
    grid, H.pelvisTop + 4, H.spineTop, CX, CZ, 16.8, 11.8, 18.4, 12.8,
    (x) => (Math.abs(x - CX) <= 1 ? PALETTE.trim : PALETTE.tunic),
    1,
  );
  setEllipticTube(
    grid, H.spineTop + 1, H.chestTop - 5, CX, CZ, 18.5, 12.8, 22.8, 14.0,
    (x) => (Math.abs(x - CX) <= 1 ? PALETTE.trim : PALETTE.tunic),
    1,
  );
  setEllipticTube(
    grid, H.chestTop - 4, H.chestTop, CX, CZ, 22.0, 13.6, 13.6, 9.6,
    (x, y) => (y >= H.chestTop - 3 ? PALETTE.tunicShade : Math.abs(x - CX) <= 1 ? PALETTE.trim : PALETTE.tunic),
    1,
  );

  // Collar trim + muscular neck (skin_living ID 32)
  setEllipticTube(grid, H.chestTop - 2, H.chestTop + 1, CX, CZ, 7.2, 6.8, 6.6, 6.2, () => PALETTE.trim, 2);
  setEllipticTube(grid, H.chestTop + 1, H.neckTop + 3, CX, CZ, 6.0, 5.8, 5.8, 5.6, () => PALETTE.skinShadow, 32);

  // Powerful arms: rounded deltoid caps bridging seamlessly into chest + fitted sleeves + sculpted hands
  for (const side of [-1, 1]) {
    const sx = side > 0 ? CX + 22 : CX - 23;
    const ux = side > 0 ? CX + 26 : CX - 27;
    for (let y = 146; y <= 161; y += 1) {
      const ny = (y - 153.5) / 7.5;
      const capScale = Math.sqrt(Math.max(0.14, 1.0 - ny * ny));
      const bx = sx + side * (1.5 - ny * 2.4);
      const rx = 6.2 * capScale;
      const rz = 6.6 * capScale;
      for (let z = Math.floor(CZ - rz - 1); z <= Math.ceil(CZ + rz + 1); z += 1) {
        for (let x = Math.floor(bx - rx - 1); x <= Math.ceil(bx + rx + 1); x += 1) {
          const dx = (x - bx) / Math.max(0.5, rx);
          const dz = (z - CZ) / Math.max(0.5, rz);
          if (dx * dx + dz * dz <= 1.0) {
            grid.set(x, y, z, y >= 158 ? PALETTE.tunicShade : PALETTE.tunic, 1);
          }
        }
      }
    }
    setEllipticTube(grid, 120, 149, ux, CZ, 4.9, 5.3, 5.4, 5.8, () => PALETTE.tunic, 1);
    setEllipticTube(
      grid, 96, 119, ux, CZ + 1, 4.4, 4.6, 4.8, 5.0,
      (x, y) => (y <= 100 ? PALETTE.trim : PALETTE.tunicShade),
      1,
    );
    grid.box(ux - 3, 86, CZ - 1, ux + 3, 95, CZ + 4, PALETTE.skin, 32);
    grid.box(ux - 3, 83, CZ, ux + 2, 85, CZ + 3, PALETTE.skinWarm, 32);
    grid.set(ux - side * 3, 90, CZ + 5, PALETTE.skin, 32);
    grid.set(ux - side * 3, 91, CZ + 4, PALETTE.skin, 32);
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
    aoStrength: 0.94,
    heightGroundShade: 0.09,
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

function sculptHalfOrcShoulders(brush, lm, info) {
  const { grid, isBaseBody, tunicHex } = info || {};
  if (!grid) return;
  const cx = Math.floor(grid.dimX / 2);
  const cz = Math.floor(grid.dimZ / 2);
  const vs = grid.voxelSizeMeters || 0.01;
  const matSet = new Set(grid.materialKeys || []);
  const clothMat = isBaseBody ? 'skin_living' : (matSet.has('woven_cloth') ? 'woven_cloth' : 'cloth_matte');
  const baseCol = isBaseBody ? (info.skinToneHex ?? 0x6b8e5a) : (tunicHex ?? 0x3f3f46);
  const shadeCol = lerpColorHex(baseCol, 0x000000, 0.16);
  const hiCol = lerpColorHex(baseCol, 0xffffff, 0.08);

  // Sculpt powerful muscular half-orc trapezius-to-deltoid sweep
  // (removes protruding boxy outer shoulder knobs & blends inner trap dip)
  const clavY = Math.round((lm?.clavicleY ?? 1.617) / vs);
  const shX = Math.round((lm?.arm?.shoulder?.[0] ?? 0.276) / vs);
  const zCenter = Math.round((lm?.arm?.shoulder?.[2] ?? -0.013) / vs);
  const scanTop = clavY + 4;
  const scanBot = clavY - 22;

  for (const sgn of [-1, 1]) {
    for (let dx = 11; dx <= shX + 7; dx += 1) {
      const ix = cx + sgn * dx;
      if (ix < 0 || ix >= grid.dimX) continue;
      for (let dz = -11; dz <= 11; dz += 1) {
        const iz = cz + dz;
        if (iz < 0 || iz >= grid.dimZ) continue;
        let topY = -1;
        for (let y = scanTop; y >= scanBot; y -= 1) {
          if (grid.isSolid(ix, y, iz)) { topY = y; break; }
        }
        if (topY < scanBot + 1 || topY > clavY + 1) continue;

        const zOff = dz - zCenter;
        const zDrop = 0.042 * zOff * zOff;
        // Muscular monotonic curve: strong traps (11:159) -> sloped shoulder (23:153.5) -> rounded deltoid (27:150.5 -> 32:144)
        let targetY;
        if (dx <= 23) {
          targetY = (clavY - 3.0) - 0.44 * (dx - 11);
        } else {
          const d = dx - 23;
          targetY = (clavY - 8.28) - 0.56 * d - 0.072 * d * d;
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
        } else if (topY < maxY && dx >= 14 && dx <= 25 && Math.abs(zOff) <= 5 && topY >= clavY - 11) {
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
  assetId: 'c2_rc_race_ironthorn_half_orc',
  shortId: 'ironthorn_half_orc',
  name: 'Ironthorn March Half-Orc',
  statureMeters: 1.98,
  hasCrownHeadwear: false,
  extraHeadroomM: 0.34,
  speciesTaxonomy: SPECIES_TAXONOMY,
  sculptSpeciesParts: sculptHalfOrcShoulders,
  defaults: Object.freeze({
    buildId: 'stout',
    facePresetId: 'steppe_heroic_01',
    hairstyleId: 'topknot_bun_05',
    eyebrowId: 'thick_veteran_03',
    beardId: 'stubble_shadow_04',
    earHornAttachmentId: 'orc_tusk_ear_01',
    tattooScarId: 'none',
    eyePupilStyle: 'round',
    skinToneHex: 0x6b8e5a,
    hairColorHex: 0x1c1917,
    eyeIrisHex: 0xf97316,
    underTunicMainHex: 0x3f3f46,
    underTunicShadeHex: 0x27272a,
    underTunicTrimHex: 0xb91c1c,
    trouserMainHex: 0x27272a,
    trouserShadeHex: 0x18181b,
    bootHex: 0x3f2e21,
  }),
});

const _MOD_CONTRACTS = createModularRaceContracts({
  assetId: ASSET_ID,
  facePresetId: 'steppe_heroic_01',
  statureMeters: 1.98,
  irisHex: '#f97316',
  eyelidHex: '#49633d',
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
    statureMeters: 1.98,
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
