/**
 * @file src/content/packs/races_classes/standalone/race_clockwork_rock_gnome.js
 * Standalone Tier C (0.010m) Rev C3 playable race module: Clockwork Expedition Rock Gnome.
 * Reference profile: c7_face_gnome.
 * Pure data + VoxelCraftGrid sculpt; zero `three` imports, zero top-level grid allocation.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  lerpColorHex,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import {
  createDefaultHumanoidExpressionSpec,
} from '../../shared/FacialExpressionContract.js';

export const PACK_ID = 'pack_c2_races_classes_builds';
export const ASSET_ID = 'c2_rc_race_clockwork_rock_gnome';

const VOXEL_SIZE = 0.010;
const DIM_X = 60;
const DIM_Y = 116;
const DIM_Z = 40;
const CX = Math.floor(DIM_X / 2); // 30
const CZ = Math.floor(DIM_Z / 2); // 20

// 32-slot material registry enforcing canonical Rev C3 facial channel IDs:
// index 29 -> ID 30 ('eye_cornea'), index 30 -> ID 31 ('eyelid_skin'), index 31 -> ID 32 ('skin_living')
const MATERIAL_KEYS = Object.freeze([
  'cloth_matte',       // 1
  'cloth_trim',        // 2
  'trouser_matte',     // 3
  'boot_leather',      // 4
  'belt_leather',      // 5
  'metal_brass',       // 6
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
  skin: 0xdfb28f,
  skinWarm: 0xd8a37c,
  skinShadow: 0xc28f6a,
  eyelid: 0xc99670,
  hair: 0xd97706,
  hairHi: 0xea9322,
  hairLo: 0xa45208,
  brow: 0x9e5510,
  eyeSclera: 0xe4ded3,
  eyePupil: 0x131720,
  eyeIrisDark: 0x0369a1,
  eyeIrisBright: 0x38bdf8,
  eyeGlint: 0xbce6fc,
  eyeBacking: 0x1a1e28,
  lash: 0x261a12,
  lip: 0xb06e5c,
  tunic: 0x0f766e,
  tunicShade: 0x0b5953,
  trim: 0xf59e0b,
  trouser: 0x334155,
  trouserShade: 0x263140,
  boot: 0x3b2618,
  belt: 0x4b2f1c,
  brass: 0xd99226,
});

// Anatomical heights in voxel units (1v = 0.010m)
const H = Object.freeze({
  footTop: 5,
  shinTop: 26,
  thighTop: 46,
  pelvisTop: 56,
  spineTop: 65,
  chestTop: 77,
  neckTop: 81,
  headBottom: 81,
  headCenterY: 93,
  headTop: 105,
  headRx: 10.2,
  headRy: 12.2,
  headRz: 10.5,
  eyeRowY: 91, // 2v tall: y = 91 (bottom), y = 92 (top)
  noseY: 89,
  mouthY: 86,
});

const HEAD_ORIGIN_Y = H.headBottom * VOXEL_SIZE;

// Canonical 20+5 AvatarRig dot-camelCase bones
const _LEGACY_BONES = Object.freeze([
  Object.freeze({ id: 'root', parent: null, position: Object.freeze([0, 0, 0]) }),
  Object.freeze({ id: 'pelvis', parent: 'root', position: Object.freeze([0, 0.50, 0]) }),
  Object.freeze({ id: 'spine', parent: 'pelvis', position: Object.freeze([0, 0.10, 0]) }),
  Object.freeze({ id: 'chest', parent: 'spine', position: Object.freeze([0, 0.11, 0]) }),
  Object.freeze({ id: 'neck', parent: 'chest', position: Object.freeze([0, 0.08, 0]) }),
  Object.freeze({ id: 'head', parent: 'neck', position: Object.freeze([0, 0.02, 0]) }),
  Object.freeze({ id: 'shoulder.L', parent: 'chest', position: Object.freeze([-0.10, 0.04, 0]) }),
  Object.freeze({ id: 'shoulder.R', parent: 'chest', position: Object.freeze([0.10, 0.04, 0]) }),
  Object.freeze({ id: 'upperArm.L', parent: 'shoulder.L', position: Object.freeze([-0.06, -0.02, 0]) }),
  Object.freeze({ id: 'upperArm.R', parent: 'shoulder.R', position: Object.freeze([0.06, -0.02, 0]) }),
  Object.freeze({ id: 'forearm.L', parent: 'upperArm.L', position: Object.freeze([-0.02, -0.17, 0]) }),
  Object.freeze({ id: 'forearm.R', parent: 'upperArm.R', position: Object.freeze([0.02, -0.17, 0]) }),
  Object.freeze({ id: 'hand.L', parent: 'forearm.L', position: Object.freeze([-0.01, -0.16, 0]) }),
  Object.freeze({ id: 'hand.R', parent: 'forearm.R', position: Object.freeze([0.01, -0.16, 0]) }),
  Object.freeze({ id: 'thigh.L', parent: 'pelvis', position: Object.freeze([-0.065, -0.04, 0]) }),
  Object.freeze({ id: 'thigh.R', parent: 'pelvis', position: Object.freeze([0.065, -0.04, 0]) }),
  Object.freeze({ id: 'shin.L', parent: 'thigh.L', position: Object.freeze([0, -0.20, 0]) }),
  Object.freeze({ id: 'shin.R', parent: 'thigh.R', position: Object.freeze([0, -0.20, 0]) }),
  Object.freeze({ id: 'foot.L', parent: 'shin.L', position: Object.freeze([0, -0.21, 0.02]) }),
  Object.freeze({ id: 'foot.R', parent: 'shin.R', position: Object.freeze([0, -0.21, 0.02]) }),
  // Facial 5 bones
  Object.freeze({ id: 'jaw', parent: 'head', position: Object.freeze([0, 0.04, 0.03]) }),
  Object.freeze({ id: 'eyelid.L', parent: 'head', position: Object.freeze([-0.04, 0.11, 0.10]) }),
  Object.freeze({ id: 'eyelid.R', parent: 'head', position: Object.freeze([0.04, 0.11, 0.10]) }),
  Object.freeze({ id: 'brow.L', parent: 'head', position: Object.freeze([-0.04, 0.13, 0.10]) }),
  Object.freeze({ id: 'brow.R', parent: 'head', position: Object.freeze([0.04, 0.13, 0.10]) }),
]);

const _LEGACY_SOCKETS = Object.freeze([
  Object.freeze({ id: 'grip.L', parentBoneId: 'hand.L', position: Object.freeze([0, -0.03, 0.02]), rotation: Object.freeze([0, 0, 0]) }),
  Object.freeze({ id: 'grip.R', parentBoneId: 'hand.R', position: Object.freeze([0, -0.03, 0.02]), rotation: Object.freeze([0, 0, 0]) }),
  Object.freeze({ id: 'belt.L', parentBoneId: 'pelvis', position: Object.freeze([-0.11, 0.04, 0]), rotation: Object.freeze([0, 0, 0]) }),
  Object.freeze({ id: 'belt.R', parentBoneId: 'pelvis', position: Object.freeze([0.11, 0.04, 0]), rotation: Object.freeze([0, 0, 0]) }),
  Object.freeze({ id: 'back.high', parentBoneId: 'chest', position: Object.freeze([0, 0.03, -0.10]), rotation: Object.freeze([0, 0, 0]) }),
  Object.freeze({ id: 'back.low', parentBoneId: 'spine', position: Object.freeze([0, 0.0, -0.09]), rotation: Object.freeze([0, 0, 0]) }),
  Object.freeze({ id: 'cape.root', parentBoneId: 'chest', position: Object.freeze([0, 0.06, -0.09]), rotation: Object.freeze([0, 0, 0]) }),
  Object.freeze({ id: 'head.crown', parentBoneId: 'head', position: Object.freeze([0, 0.24, 0]), rotation: Object.freeze([0, 0, 0]) }),
  Object.freeze({ id: 'head.face', parentBoneId: 'head', position: Object.freeze([0, 0.11, 0.11]), rotation: Object.freeze([0, 0, 0]) }),
]);

const _LEGACY_BODY_MASK = Object.freeze([
  Object.freeze({ regionId: 'HEAD', boneId: 'head', protected: true, clearanceMeters: 0.012 }),
  Object.freeze({ regionId: 'NECK', boneId: 'neck', protected: true, clearanceMeters: 0.010 }),
  Object.freeze({ regionId: 'CHEST', boneId: 'chest', protected: false, clearanceMeters: 0.016 }),
  Object.freeze({ regionId: 'BACK', boneId: 'chest', protected: false, clearanceMeters: 0.016 }),
  Object.freeze({ regionId: 'ABDOMEN', boneId: 'spine', protected: false, clearanceMeters: 0.014 }),
  Object.freeze({ regionId: 'PELVIS', boneId: 'pelvis', protected: false, clearanceMeters: 0.015 }),
  Object.freeze({ regionId: 'UPPER_ARM_L', boneId: 'upperArm.L', protected: false, clearanceMeters: 0.012 }),
  Object.freeze({ regionId: 'UPPER_ARM_R', boneId: 'upperArm.R', protected: false, clearanceMeters: 0.012 }),
  Object.freeze({ regionId: 'FOREARM_L', boneId: 'forearm.L', protected: false, clearanceMeters: 0.012 }),
  Object.freeze({ regionId: 'FOREARM_R', boneId: 'forearm.R', protected: false, clearanceMeters: 0.012 }),
  Object.freeze({ regionId: 'HAND_L', boneId: 'hand.L', protected: true, clearanceMeters: 0.008 }),
  Object.freeze({ regionId: 'HAND_R', boneId: 'hand.R', protected: true, clearanceMeters: 0.008 }),
  Object.freeze({ regionId: 'THIGH_L', boneId: 'thigh.L', protected: false, clearanceMeters: 0.014 }),
  Object.freeze({ regionId: 'THIGH_R', boneId: 'thigh.R', protected: false, clearanceMeters: 0.014 }),
  Object.freeze({ regionId: 'SHIN_L', boneId: 'shin.L', protected: false, clearanceMeters: 0.014 }),
  Object.freeze({ regionId: 'SHIN_R', boneId: 'shin.R', protected: false, clearanceMeters: 0.014 }),
  Object.freeze({ regionId: 'FOOT_L', boneId: 'foot.L', protected: false, clearanceMeters: 0.012 }),
  Object.freeze({ regionId: 'FOOT_R', boneId: 'foot.R', protected: false, clearanceMeters: 0.012 }),
]);

const _LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'eye_socket_L',
    side: 'L',
    boneId: 'head',
    center: Object.freeze([-0.040, 0.920, 0.100]),
    facing: Object.freeze([0, 0, 1]),
    bounds: Object.freeze({
      min: Object.freeze([-0.060, 0.910, 0.095]),
      max: Object.freeze([-0.020, 0.930, 0.105]),
      minX: -0.060,
      maxX: -0.020,
      minY: 0.910,
      maxY: 0.930,
      minZ: 0.095,
      maxZ: 0.105,
    }),
    irisHex: '#0284c7',
    pupilShape: 'Round',
    recessDepthV: 1,
    widthV: 4,
    heightV: 2,
  }),
  Object.freeze({
    id: 'eye_socket_R',
    side: 'R',
    boneId: 'head',
    center: Object.freeze([0.040, 0.920, 0.100]),
    facing: Object.freeze([0, 0, 1]),
    bounds: Object.freeze({
      min: Object.freeze([0.020, 0.910, 0.095]),
      max: Object.freeze([0.060, 0.930, 0.105]),
      minX: 0.020,
      maxX: 0.060,
      minY: 0.910,
      maxY: 0.930,
      minZ: 0.095,
      maxZ: 0.105,
    }),
    irisHex: '#0284c7',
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
      lidColorHex: '#c99670',
      lashColorHex: '#261a12',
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
          hex: '#9e5510',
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
          hex: '#9e5510',
        },
      ],
    },
    mouth: {
      bone: 'head',
      bounds: { min: [-0.02, 0.045, 0.09], max: [0.02, 0.065, 0.11] },
      lipColorHex: '#b06e5c',
      cavityColorHex: '#4f2822',
    },
    overlays: {
      cheekBounds: {
        L: { min: [-0.07, 0.07, 0.08], max: [-0.03, 0.10, 0.11] },
        R: { min: [0.03, 0.07, 0.08], max: [0.07, 0.10, 0.11] },
      },
    },
  },
});

const _LEGACY_MOTION_FIT = Object.freeze({
  preset: 'humanoid',
  archetype: 'agile_biped',
  statureMeters: 1.06,
  strideLengthMeters: 0.44,
  contacts: Object.freeze({
    L: Object.freeze({ boneId: 'foot.L', localOffset: Object.freeze([0, -0.05, 0.03]), radiusMeters: 0.045 }),
    R: Object.freeze({ boneId: 'foot.R', localOffset: Object.freeze([0, -0.05, 0.03]), radiusMeters: 0.045 }),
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
  name: 'Clockwork Expedition Rock Gnome',
  nameZh: '考工发条岩侏儒',
  referenceFaceId: 'c7_face_gnome',
  tier: 'C',
  revision: 'Rev C3',
  voxelSizeMeters: VOXEL_SIZE,
  sizeTier: 'small',
  statureMeters: 1.06,
  footPlaneY: 0,
  tags: Object.freeze(['race', 'gnome', 'rock_gnome', 'small', 'standalone', 'rev_c3']),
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

    // Gentle chin taper at bottom, fuller dome at cranium
    const widthScale = t < 0.25 ? 0.80 + (t / 0.25) * 0.20 : t > 0.78 ? 1.0 - ((t - 0.78) / 0.22) * 0.16 : 1.0;
    const rx = headRx * widthScale;
    const rz = headRz * (t < 0.22 ? 0.84 + (t / 0.22) * 0.16 : 1.0);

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
          const isCheek = dz > 0.5 && t > 0.28 && t < 0.48 && Math.abs(dx) > 0.35 && Math.abs(dx) < 0.78;
          const col = isCheek
            ? lerpColorHex(PALETTE.skin, 0xe89c86, 0.20)
            : y < H.headBottom + 3
              ? PALETTE.skinShadow
              : PALETTE.skin;
          grid.set(x, y, z, col, 32); // skin_living (ID 32)
        }
      }
    }
  }

  // Find front face surface Z at eye row center
  let corneaZ = CZ + 8;
  for (let z = DIM_Z - 1; z >= CZ; z -= 1) {
    if (grid.isSolid(CX - 3, H.eyeRowY, z)) {
      corneaZ = z;
      break;
    }
  }

  // Prominent warm rock-gnome nose protruding 1v with warm skin underside (NO dark holes)
  const noseZ = corneaZ + 1;
  grid.box(CX - 1, H.noseY, noseZ, CX, H.noseY + 1, noseZ, PALETTE.skin, 32);
  grid.box(CX - 1, H.noseY + 2, corneaZ, CX, H.noseY + 2, corneaZ, PALETTE.skinWarm, 32);
  grid.set(CX - 1, H.noseY - 1, corneaZ, PALETTE.skinWarm, 32);
  grid.set(CX, H.noseY - 1, corneaZ, PALETTE.skinWarm, 32);

  // Subtle neutral lip line (warm terracotta, no harsh cavity)
  grid.box(CX - 2, H.mouthY, corneaZ, CX + 1, H.mouthY, corneaZ, PALETTE.lip, 9);

  // Sculpt trimmed tinkerer goatee
  grid.box(CX - 1, H.headBottom + 1, corneaZ - 1, CX, H.mouthY - 2, corneaZ, PALETTE.hairLo, 7);
  grid.set(CX - 2, H.mouthY - 2, corneaZ, PALETTE.hair, 7);
  grid.set(CX + 1, H.mouthY - 2, corneaZ, PALETTE.hair, 7);

  // Rev C3 4x2 crisp RPG eyes (recessDepthV = 1) with 1v dark backing + flush shutter eyelid
  const eyeCorneaZ = corneaZ - 1;
  const leftEyeX0 = CX - 6;  // x = 24..27 (4v)
  const rightEyeX0 = CX + 2; // x = 32..35 (4v)
  const drawEye = (x0, isRight) => {
    grid.clearBox(x0, H.eyeRowY, corneaZ, x0 + 3, H.eyeRowY + 1, corneaZ + 1);
    for (let iy = 0; iy < 2; iy += 1) {
      const y = H.eyeRowY + iy;
      for (let ix = 0; ix < 4; ix += 1) {
        const x = x0 + ix;
        // Solid dark backing behind eyeCorneaZ
        grid.set(x, y, eyeCorneaZ - 1, PALETTE.eyeBacking, 10);

        if (open01 < 0.25) {
          // Fully closed shutter: zero iris bleed
          const lidCol = iy === 0 ? PALETTE.lash : PALETTE.eyelid;
          grid.set(x, y, eyeCorneaZ, lidCol, 31);
          grid.set(x, y, corneaZ, lidCol, 31);
        } else if (open01 < 0.75 && iy === 1) {
          // Half-blink upper shutter
          grid.set(x, y, eyeCorneaZ, PALETTE.eyelid, 31);
          grid.set(x, y, corneaZ, PALETTE.eyelid, 31);
        } else {
          // Crisp 4x2 RPG eye grid
          let col = PALETTE.eyeSclera;
          if (ix === 1) col = iy === 1 ? PALETTE.eyePupil : PALETTE.eyeIrisDark;
          else if (ix === 2) col = iy === 1 ? PALETTE.eyeGlint : PALETTE.eyeIrisBright;
          grid.set(x, y, eyeCorneaZ, col, 30); // eye_cornea (ID 30)
        }
      }
    }
    // Upper lash & outer wing lash
    grid.box(x0, H.eyeRowY + 2, corneaZ, x0 + 3, H.eyeRowY + 2, corneaZ, PALETTE.eyelid, 31);
    const wingX = isRight ? x0 + 4 : x0 - 1;
    grid.set(wingX, H.eyeRowY + 1, corneaZ, PALETTE.lash, 31);
    // Warm lower eyelid rim
    grid.box(x0, H.eyeRowY - 1, corneaZ, x0 + 3, H.eyeRowY - 1, corneaZ, PALETTE.eyelid, 31);
  };
  drawEye(leftEyeX0, false);
  drawEye(rightEyeX0, true);

  // Expressive auburn eyebrows (connected 1v high)
  grid.box(leftEyeX0, H.eyeRowY + 3, corneaZ, leftEyeX0 + 3, H.eyeRowY + 3, corneaZ, PALETTE.brow, 8);
  grid.box(rightEyeX0, H.eyeRowY + 3, corneaZ, rightEyeX0 + 3, H.eyeRowY + 3, corneaZ, PALETTE.brow, 8);

  // Expressive broad pointed gnomish ears
  for (const side of [-1, 1]) {
    const baseX = side > 0 ? CX + 10 : CX - 11;
    for (let s = 0; s < 5; s += 1) {
      const ex = baseX + side * s;
      const ey = H.eyeRowY - 1 + Math.floor(s * 0.65);
      const ez = CZ - 1 - Math.floor(s * 0.4);
      grid.set(ex, ey, ez, s < 3 ? PALETTE.skin : PALETTE.skinWarm, 32);
      if (s < 4) grid.set(ex, ey + 1, ez, PALETTE.skin, 32);
      if (s < 2) grid.set(ex, ey - 1, ez, PALETTE.skinShadow, 32);
    }
  }

  // Auburn rock-gnome hair cap + lively fringe + back nape
  for (let y = H.headBottom + 5; y <= yHi + 2; y += 1) {
    const ny = (y - headCenterY) / (headRy + 1.0);
    if (ny > 1.0) continue;
    const rx = headRx + 1.1;
    const rz = headRz + 1.1;
    for (let z = Math.floor(CZ - rz - 1); z <= Math.ceil(CZ + rz + 1); z += 1) {
      const dz = (z - CZ) / rz;
      for (let x = Math.floor(CX - rx - 1); x <= Math.ceil(CX + rx + 1); x += 1) {
        const dx = (x - CX) / rx;
        const r2 = dx * dx + dz * dz + ny * ny;
        if (r2 <= 1.02 && r2 >= 0.72) {
          const isBackOrTop = dz < 0.08 || ny > 0.36;
          const isFringe = dz >= 0.45 && ny > 0.14 && ny < 0.46 && ((x + y) % 2 === 0 || ny > 0.25);
          if (isBackOrTop || isFringe) {
            const shade = ny > 0.5 ? PALETTE.hairHi : dz < -0.5 ? PALETTE.hairLo : PALETTE.hair;
            grid.set(x, y, z, shade, 7);
          }
        }
      }
    }
  }
  // Short playful crown tufts
  grid.box(CX - 3, yHi + 1, CZ - 1, CX + 2, yHi + 2, CZ + 2, PALETTE.hairHi, 7);
  grid.box(CX - 1, yHi + 3, CZ, CX + 1, yHi + 3, CZ + 1, PALETTE.hair, 7);
}

function sculptBody(grid) {
  // Fitted boots + feet grounded flush at y = 0
  for (const side of [-1, 1]) {
    const lx = side > 0 ? CX + 6 : CX - 7;
    // Foot base at y = 0..4
    grid.box(lx - 3, 0, CZ - 3, lx + 3, 2, CZ + 6, PALETTE.boot, 4);
    grid.box(lx - 3, 3, CZ - 2, lx + 3, 5, CZ + 4, PALETTE.boot, 4);
    // Subtle brass boot buckle
    grid.set(lx + side, 4, CZ + 4, PALETTE.brass, 6);
    // Fitted trouser shin + thigh (y = 6..46)
    setEllipticTube(
      grid, 6, H.shinTop, lx, CZ, 3.3, 3.5, 3.8, 4.0,
      (x, y) => (y % 7 === 0 ? PALETTE.trouserShade : PALETTE.trouser),
      3,
    );
    setEllipticTube(
      grid, H.shinTop + 1, H.thighTop, lx, CZ, 3.8, 4.0, 4.6, 4.8,
      (x, y) => (y < H.shinTop + 4 ? PALETTE.trouserShade : PALETTE.trouser),
      3,
    );
  }

  // Pelvis + fitted trousers top
  setEllipticTube(grid, H.thighTop - 2, H.pelvisTop, CX, CZ, 11.2, 7.6, 10.6, 7.4, () => PALETTE.trouser, 3);

  // Fitted belt with brass buckle (clean, no bulky sheaths)
  setEllipticTube(grid, H.pelvisTop - 1, H.pelvisTop + 2, CX, CZ, 11.0, 7.8, 11.0, 7.8, () => PALETTE.belt, 5);
  grid.box(CX - 2, H.pelvisTop - 1, CZ + 7, CX + 1, H.pelvisTop + 2, CZ + 8, PALETTE.brass, 6);

  // Fitted teal under-tunic torso with natural chest curvature & sloped shoulders
  setEllipticTube(
    grid, H.pelvisTop + 3, H.spineTop, CX, CZ, 10.8, 8.6, 11.5, 9.2,
    (x, y) => (Math.abs(x - CX) <= 1 ? PALETTE.trim : PALETTE.tunic),
    1,
  );
  setEllipticTube(
    grid, H.spineTop + 1, H.chestTop - 3, CX, CZ, 11.6, 9.2, 13.5, 9.8,
    (x, y) => (Math.abs(x - CX) <= 1 ? PALETTE.trim : PALETTE.tunic),
    1,
  );
  setEllipticTube(
    grid, H.chestTop - 2, H.chestTop, CX, CZ, 13.0, 9.4, 8.6, 6.8,
    (x, y) => (y >= H.chestTop - 1 ? PALETTE.tunicShade : Math.abs(x - CX) <= 1 ? PALETTE.trim : PALETTE.tunic),
    1,
  );

  // Collar trim + neck (skin_living ID 32)
  setEllipticTube(grid, H.chestTop - 1, H.chestTop + 1, CX, CZ, 5.2, 5.0, 4.8, 4.6, () => PALETTE.trim, 2);
  setEllipticTube(grid, H.chestTop + 1, H.neckTop + 2, CX, CZ, 4.2, 4.0, 4.0, 3.8, () => PALETTE.skinShadow, 32);

  // Arms: rounded shoulder caps + fitted sleeves + sculpted hands (protected region, clear thumb silhouette)
  for (const side of [-1, 1]) {
    const sx = side > 0 ? CX + 13 : CX - 14;
    const ux = side > 0 ? CX + 16 : CX - 17;
    for (let y = 69; y <= 78; y += 1) {
      const ny = (y - 73.5) / 4.5;
      const capScale = Math.sqrt(Math.max(0.15, 1.0 - ny * ny));
      const bx = sx + side * (1.2 - ny * 1.6);
      const rx = 4.2 * capScale;
      const rz = 4.4 * capScale;
      for (let z = Math.floor(CZ - rz - 1); z <= Math.ceil(CZ + rz + 1); z += 1) {
        for (let x = Math.floor(bx - rx - 1); x <= Math.ceil(bx + rx + 1); x += 1) {
          const dx = (x - bx) / Math.max(0.5, rx);
          const dz = (z - CZ) / Math.max(0.5, rz);
          if (dx * dx + dz * dz <= 1.0) {
            grid.set(x, y, z, y >= 76 ? PALETTE.tunicShade : PALETTE.tunic, 1);
          }
        }
      }
    }
    // Upper arm
    setEllipticTube(grid, 58, 71, ux, CZ, 3.0, 3.3, 3.4, 3.6, () => PALETTE.tunic, 1);
    // Forearm with brass cuff
    setEllipticTube(
      grid, 45, 57, ux, CZ + 1, 2.7, 2.9, 3.0, 3.1,
      (x, y) => (y <= 47 ? PALETTE.trim : PALETTE.tunicShade),
      1,
    );
    // Sculpted hand + thumb
    grid.box(ux - 2, 39, CZ - 1, ux + 2, 44, CZ + 2, PALETTE.skin, 32);
    grid.box(ux - 2, 37, CZ, ux + 1, 38, CZ + 2, PALETTE.skinWarm, 32);
    grid.set(ux - side * 2, 41, CZ + 3, PALETTE.skin, 32);
    grid.set(ux - side * 2, 42, CZ + 2, PALETTE.skin, 32);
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
    aoStrength: 0.92,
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

function sculptGnomeShouldersAndDiadem(brush, lm, info) {
  const { grid, isBaseBody, showHat, tunicHex, trimHex, eyeIrisHex } = info || {};
  if (!grid) return;
  const cx = Math.floor(grid.dimX / 2);
  const cz = Math.floor(grid.dimZ / 2);
  const vs = grid.voxelSizeMeters || 0.01;
  const matSet = new Set(grid.materialKeys || []);
  const clothMat = isBaseBody ? 'skin_living' : (matSet.has('woven_cloth') ? 'woven_cloth' : 'cloth_matte');
  const baseCol = isBaseBody ? (info.skinToneHex ?? 0xe6c7a8) : (tunicHex ?? 0x334155);
  const shadeCol = shadeColorHex(baseCol, 0.84);
  const hiCol = lerpColorHex(baseCol, 0xffffff, 0.09);

  // Smooth petite trapezius-to-deltoid slope (eliminates flat shoulder shelf & boxy corner step)
  const clavY = Math.round((lm?.clavicleY ?? 0.80) / vs);
  const shX = Math.round((lm?.arm?.shoulder?.[0] ?? 0.13) / vs);
  const zCenter = Math.round((lm?.arm?.shoulder?.[2] ?? -0.008) / vs);
  const scanTop = clavY + 4;
  const scanBot = clavY - 12;

  for (const sgn of [-1, 1]) {
    for (let dx = Math.max(9, shX - 4); dx <= shX + 7; dx += 1) {
      const ix = cx + sgn * dx;
      if (ix < 0 || ix >= grid.dimX) continue;
      for (let dz = -9; dz <= 8; dz += 1) {
        const iz = cz + dz;
        if (iz < 0 || iz >= grid.dimZ) continue;
        // Find existing upper-shoulder column (avoid carving neck/head)
        let topY = -1;
        for (let y = scanTop; y >= scanBot; y -= 1) {
          if (grid.isSolid(ix, y, iz)) { topY = y; break; }
        }
        if (topY < scanBot + 1 || topY > clavY + 1) continue;

        // Desired monotonic anatomical shoulder curve sloping gracefully from trap to deltoid
        const zOff = dz - zCenter;
        const zDrop = 0.055 * zOff * zOff;
        let targetY;
        if (dx <= shX - 2) {
          targetY = clavY - 0.5 - 0.25 * (dx - (shX - 4));
        } else if (dx <= shX + 1) {
          const d = dx - (shX - 2);
          targetY = clavY - 1.0 - 0.58 * d - 0.14 * d * d;
        } else {
          const d = dx - (shX + 1);
          targetY = clavY - 4.0 - 1.35 * d - 0.24 * d * d;
        }
        const maxY = Math.round(targetY - zDrop);

        // Trim boxy outer upper-shoulder voxels above the smooth deltoid curve
        if (topY > maxY) {
          for (let y = maxY + 1; y <= topY; y += 1) {
            // Preserve neck/head columns if any skin voxel reaches higher above clavicle
            const packed = grid.get(ix, y, iz);
            const mid = packed >>> 24;
            const mkey = grid.materialKeys?.[mid - 1];
            if (y >= clavY && (mkey === 'skin_living' || mkey === 'hair_strand') && !isBaseBody) continue;
            if (grid.isSolid(ix, y - 1, iz) || y >= maxY + 1) {
              grid.clear(ix, y, iz);
            }
          }
        } else if (topY < maxY && dx >= shX - 3 && dx <= shX && Math.abs(zOff) <= 4 && topY >= clavY - 6) {
          // Gently round inner trapezius hollow to avoid stepped neck-to-shoulder shelf
          const sample = grid.get(ix, topY, iz) & 0xffffff;
          const fillCol = sample ? lerpColorHex(sample, baseCol, 0.25) : ((dx + dz) % 3 === 0 ? hiCol : baseCol);
          for (let y = topY + 1; y <= maxY; y += 1) {
            if (!grid.isSolid(ix, y, iz)) {
              grid.set(ix, y, iz, y === maxY ? shadeCol : fillCol, clothMat);
            }
          }
        }
      }
    }
  }

  // Sculpt unmistakable brass/clockwork brow diadem seated flush on forehead/temples
  if (!isBaseBody && showHat) {
    const brassCol = trimHex ?? 0xd99226;
    const brassLit = lerpColorHex(brassCol, 0xfef08a, 0.34);
    const bronzeDark = shadeColorHex(brassCol, 0.56);
    const gemCore = eyeIrisHex ?? 0x38bdf8;
    const gemGlint = lerpColorHex(gemCore, 0xe0f2fe, 0.62);
    const brassMat = matSet.has('brass_metal') ? 'brass_metal' : 'metal_brass';
    const gemMat = matSet.has('glaze_gem') ? 'glaze_gem' : 'eye_cornea';

    const headH = Math.max(0.18, (lm?.headCrownY ?? 1.064) - (lm?.chinY ?? 0.856));
    const browY = Math.round(((lm?.chinY ?? 0.856) + headH * 0.74) / vs);

    // Find front forehead/hair surface Z per X column across the brow line
    const findFrontZ = (dx, y) => {
      const ix = cx + dx;
      for (let z = grid.dimZ - 2; z >= cz; z -= 1) {
        if (grid.isSolid(ix, y, z)) return z;
      }
      return cz + 10;
    };

    // Beveled brass brow arch with raised center peak hugging the forehead curve
    for (let dx = -10; dx <= 10; dx += 1) {
      const ax = Math.abs(dx);
      const surfZ = findFrontZ(dx, browY);
      const proudZ = surfZ + (ax <= 5 ? 1 : 0);
      const col = ax % 4 === 0 ? bronzeDark : (ax <= 2 ? brassLit : brassCol);
      grid.set(cx + dx, browY, proudZ, col, brassMat);
      grid.set(cx + dx, browY + 1, proudZ, ax <= 4 ? brassLit : brassCol, brassMat);
      // Anchor flush to inner surface so zero gaps / floating voxels
      for (let z = surfZ; z < proudZ; z += 1) {
        grid.set(cx + dx, browY, z, brassCol, brassMat);
        grid.set(cx + dx, browY + 1, z, brassCol, brassMat);
      }
      // Subtle filigree crown wing step flanking the center crest
      if (ax >= 3 && ax <= 6) {
        const wingZ = findFrontZ(dx, browY + 2);
        const targetZ = Math.max(wingZ, proudZ - (ax >= 5 ? 1 : 0));
        grid.set(cx + dx, browY + 2, targetZ, ax === 3 || ax === 5 ? brassLit : bronzeDark, brassMat);
        for (let z = wingZ; z < targetZ; z += 1) {
          grid.set(cx + dx, browY + 2, z, brassCol, brassMat);
        }
      }
    }

    // Center raised clockwork crest + luminous cyan aether-lens setting
    const midZ = findFrontZ(0, browY + 1) + 1;
    for (let dy = 0; dy <= 3; dy += 1) {
      const halfW = dy === 0 ? 3 : dy === 1 ? 3 : dy === 2 ? 2 : 1;
      for (let dx = -halfW; dx <= halfW; dx += 1) {
        const isGem = Math.abs(dx) <= 1 && (dy === 1 || dy === 2);
        const isGlint = dx === 0 && dy === 2;
        const c = isGlint ? gemGlint : isGem ? gemCore : (dy === 3 || Math.abs(dx) === halfW ? brassLit : bronzeDark);
        const m = isGem ? gemMat : brassMat;
        grid.set(cx + dx, browY + dy, midZ, c, m);
        if (!grid.isSolid(cx + dx, browY + dy, midZ - 1)) {
          grid.set(cx + dx, browY + dy, midZ - 1, brassCol, brassMat);
        }
      }
    }
    // Single-voxel finial tip on the crest peak
    grid.set(cx, browY + 4, midZ - 1, brassLit, brassMat);

    // Temple clockwork gear medallions (left & right sides, firmly anchored to head/band)
    for (const sgn of [-1, 1]) {
      let sideX = cx + sgn * 10;
      for (let x = sgn > 0 ? grid.dimX - 2 : 1; sgn > 0 ? x >= cx : x <= cx; x -= sgn) {
        if (grid.isSolid(x, browY + 1, cz + 1)) { sideX = x; break; }
      }
      const gearX = sideX + sgn;
      const gearZ = cz + 2;
      const gearY = browY + 1;
      // Solid mounting stud into head
      grid.set(sideX, gearY, gearZ, bronzeDark, brassMat);
      grid.set(gearX, gearY, gearZ, bronzeDark, brassMat);
      // 4 cardinal cog teeth + 4 diagonal rim voxels
      for (const [dy, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        grid.set(gearX, gearY + dy, gearZ + dz, brassLit, brassMat);
        if (!grid.isSolid(sideX, gearY + dy, gearZ + dz)) {
          grid.set(sideX, gearY + dy, gearZ + dz, brassCol, brassMat);
        }
      }
      for (const [dy, dz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
        grid.set(gearX, gearY + dy, gearZ + dz, brassCol, brassMat);
      }
    }
  }
}

const _MOD_RACE_SPEC = Object.freeze({
  assetId: 'c2_rc_race_clockwork_rock_gnome',
  shortId: 'clockwork_rock_gnome',
  name: 'Clockwork Expedition Rock Gnome',
  statureMeters: 1.06,
  hasCrownHeadwear: true,
  extraHeadroomM: 0.34,
  speciesTaxonomy: SPECIES_TAXONOMY,
  sculptSpeciesParts: sculptGnomeShouldersAndDiadem,
  defaults: Object.freeze({
    buildId: 'petite',
    facePresetId: 'steppe_heroic_01',
    hairstyleId: 'short_crop_01',
    eyebrowId: 'straight_02',
    beardId: 'steppe_mustache_goatee_02',
    earHornAttachmentId: 'elf_pointed_01',
    tattooScarId: 'none',
    eyePupilStyle: 'round',
    skinToneHex: 0xe6c7a8,
    hairColorHex: 0x9a3412,
    eyeIrisHex: 0x0ea5e9,
    underTunicMainHex: 0x334155,
    underTunicShadeHex: 0x1e293b,
    underTunicTrimHex: 0xf59e0b,
    trouserMainHex: 0x44403c,
    trouserShadeHex: 0x292524,
    bootHex: 0x5c3c24,
  }),
});

const _MOD_CONTRACTS = createModularRaceContracts({
  assetId: ASSET_ID,
  facePresetId: 'steppe_heroic_01',
  statureMeters: 1.06,
  irisHex: '#0ea5e9',
  eyelidHex: '#be9d7c',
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
    statureMeters: 1.06,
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
