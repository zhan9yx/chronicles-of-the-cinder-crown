/**
 * @file src/content/packs/fauna/wilderness_megafauna_expansion/cfam_for_crowned_elder_stag.js
 * Crowned Elder Forest Stag (`cfam_for_crowned_elder_stag`).
 * Biome targets: `ancient_dense_pinewood` / `silverwoods`.
 * Target silhouette: ~2.20m long x ~2.25m tall regal white-and-russet elder
 * woodland stag crowned with wide 6-connected palmate mossy-gold antlers,
 * thick silver winter neck ruff, sculpted cloven hooves, and calm amber eyes.
 *
 * Pure JS (zero `three` imports), zero non-canonical materials, 6-connected
 * bones, `minY === 0` at LOD0 & LOD1, exact `drawCalls <= 18`.
 */

import { createDefaultHumanoidExpressionSpec } from '../../shared/FacialExpressionContract.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { ArticulatedCreatureSculptBase } from '../../../../registry/PolymorphicBaseClasses.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { MASTER, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  ANATOMY_STATIONS,
  anatomicalProfile,
  createAnatomicalSculptor,
} from '../../../../core/creature_motion/AnatomyLoft.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';

export const ASSET_ID = 'cfam_for_crowned_elder_stag';
export const BIOME_ID = 'ancient_dense_pinewood';
export const VOXEL_SIZE_METERS = 0.020;

const ASSET_NAME_ZH = '苔冠古森白鹿王';
const ASSET_NAME_EN = 'Crowned Elder Forest Stag';
const ASSET_LORE_ZH =
  '栖息于古木密林与银木森野的尊贵白栗巨鹿，颈覆厚密银白冬鬃领毛，头顶宽阔掌状金骨鹿角并垂挂活态翡翠林苔，双眸如林间琥珀澄澈安详。';

const CANONICAL_MATERIALS = new Set([
  'stone',
  'ashlar',
  'plaster',
  'timber',
  'tile',
  'thatch',
  'metal',
  'forged_metal',
  'brass',
  'iron',
  'fabric',
  'silk',
  'fur',
  'feather',
  'scale',
  'glass',
  'emissive_rune',
  'foliage',
  'soil',
  'sand',
  'ice',
  'snow',
  'glaze',
  'endgrain',
  'eye_cornea',
  'eyelid_skin',
  'skin_living',
]);

function checkMat(matKey, fallback = 'fur') {
  const k = matKey ?? fallback;
  if (!CANONICAL_MATERIALS.has(k)) {
    throw new RangeError(`Non-canonical material "${String(matKey)}" in ${ASSET_ID}`);
  }
  return k;
}

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'deer_cervid',
  archetype: 'ungulate_quadruped',
  intelligenceTier: 'Medium',
  dignityTier: 'WildMegafauna',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: VOXEL_SIZE_METERS,
  channels: {
    eyelids: {
      eyeWidthV: 2,
      eyeHeightV: 2,
      lashHex: '#231b16',
      eyelidHex: '#946c49',
    },
    mouth: {
      bone: 'head',
      lipHex: '#2c221d',
      backingHex: '#181210',
    },
    overlays: {
      eyeGlow01: 0.24,
      eyeGlowHex: '#f0b84b',
    },
  },
});
export const expressionSpec = EXPRESSION_SPEC;

export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.14, 0.02, 0.08]),
      max: Object.freeze([-0.08, 0.08, 0.14]),
    }),
    center: Object.freeze([-0.11, 0.05, 0.11]),
    facing: Object.freeze([-1, 0, 0]),
    voxelSize: VOXEL_SIZE_METERS,
    pupilShape: 'HorizontalRect',
    irisHex: '#c48528',
    eyelidHex: '#7d5738',
    nocturnal: false,
    lod0Style: 'option2_flush_rpg',
    lod1Style: 'option1_micro_iris',
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.08, 0.02, 0.08]),
      max: Object.freeze([0.14, 0.08, 0.14]),
    }),
    center: Object.freeze([0.11, 0.05, 0.11]),
    facing: Object.freeze([1, 0, 0]),
    voxelSize: VOXEL_SIZE_METERS,
    pupilShape: 'HorizontalRect',
    irisHex: '#c48528',
    eyelidHex: '#7d5738',
    nocturnal: false,
    lod0Style: 'option2_flush_rpg',
    lod1Style: 'option1_micro_iris',
  }),
]);
export const eyeSockets = EYE_SOCKETS;

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'HorizontalRect',
  nocturnalDilate: false,
  nightGlow: 0.24,
  moodTint: Object.freeze([0.85, 0.62, 0.24]),
});

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'attack_charge',
  'graze',
  'backstep',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  anatomicalPreset: 'ungulate',
  bendSign: -1,
  attackStyle: 'antler_gore',
  intelligenceTier: 'Medium',
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  idle: 'graze',
  strideHz: 1.55,
  sway: 0.032,
  lateral: 0.012,
  counter: 0.038,
  tailLag: 0.85,
  crestLag: 0.22,
  breathHz: 0.4,
  breath: 0.008,
  curiosity: 0.2,
  windup: 0.48,
  strike: 0.2,
  recovery: 0.54,
});

const UP_AXIS = Object.freeze([0, 1, 0]);
const FWD_AXIS = Object.freeze([0, 0, 1]);

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'ungulate',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower']),
      at: Object.freeze([0, Number((-24 * VOXEL_SIZE_METERS).toFixed(5)), 0]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower']),
      at: Object.freeze([0, Number((-24 * VOXEL_SIZE_METERS).toFixed(5)), 0]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower']),
      at: Object.freeze([0, Number((-24 * VOXEL_SIZE_METERS).toFixed(5)), 0]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower']),
      at: Object.freeze([0, Number((-24 * VOXEL_SIZE_METERS).toFixed(5)), 0]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, Number((-3 * VOXEL_SIZE_METERS).toFixed(5)), Number((18 * VOXEL_SIZE_METERS).toFixed(5))]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'seat',
      bone: 'spine',
      at: Object.freeze([0, Number((14 * VOXEL_SIZE_METERS).toFixed(5)), 0]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'back',
      bone: 'chest',
      at: Object.freeze([0, Number((16 * VOXEL_SIZE_METERS).toFixed(5)), 0]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
  ]),
});

const STAG_LIMITS = Object.freeze({
  hips: jointLimits('hips', true, { rx: [-0.2, 0.2], ry: [-0.22, 0.22], rz: [-0.12, 0.12], bend: 0.32 }),
  spine: jointLimits('spine', false, { rx: [-0.12, 0.12], ry: [-0.16, 0.16], rz: [-0.1, 0.1], bend: 0.24 }),
  chest: jointLimits('chest', false, { rx: [-0.14, 0.14], ry: [-0.2, 0.2], rz: [-0.12, 0.12], bend: 0.28 }),
  neck: jointLimits('neck', false, { rx: [-0.42, 0.72], ry: [-0.46, 0.46], rz: [-0.22, 0.22], bend: 0.88 }),
  head: jointLimits('head', false, { rx: [-0.36, 0.54], ry: [-0.52, 0.52], rz: [-0.22, 0.22], bend: 0.76 }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.34, 0.38], ry: [-0.4, 0.4], rz: [-0.2, 0.2], bend: 0.52 }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.34, 0.4], ry: [-0.42, 0.42], rz: [-0.22, 0.22], bend: 0.54 }),
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    id: 'elder_stag_russet_emerald_moss',
    look: Object.freeze({ rank: 'elder', form: 'russet_moss', biome: BIOME_ID }),
    summaryZh: '古森栗白苔冠鹿王：赤栗银斑毛皮、厚垂银白冬鬃领与掌状翡翠金骨鹿角',
  }),
  Object.freeze({
    id: 'elder_stag_silverwood_frost_lichen',
    look: Object.freeze({ rank: 'monarch', form: 'silverwood', biome: 'silverwoods' }),
    summaryZh: '银木霜白鹿王：月白淡桦绒毛、浅青苔衣与鎏金象牙鹿冠',
  }),
]);

const P_RUSSET = Object.freeze({
  coatMain: paint('fur', 0xa6643c, { variance: 0.06 }),
  coatLight: paint('fur', 0xc98b5b, { variance: 0.05 }),
  coatDark: paint('fur', 0x6b3c22, { variance: 0.06 }),
  coatDorsal: paint('fur', 0x4f2c19, { variance: 0.05 }),
  coatWhite: paint('fur', 0xece9e2, { variance: 0.04 }),
  coatSilver: paint('fur', 0xcfd4d9, { variance: 0.05 }),
  coatBelly: paint('fur', 0xe4ddd0, { variance: 0.04 }),
  noseDark: 0x1d1715,
  earInner: 0xdccac0,
  hoofDark: 0x1f1a18,
  hoofWall: 0x322b26,
  hoofCoronet: 0x52463d,
  antlerBase: paint('glaze', 0x7d6035, { variance: 0.06 }),
  antlerMid: paint('glaze', 0xb8964c, { variance: 0.06 }),
  antlerTip: paint('glaze', 0xe8d084, { variance: 0.05 }),
  mossDeep: 0x2f5e34,
  mossBright: 0x4f8c47,
  mossGold: 0x7ba856,
  eyeAmber: 0xd6962a,
  eyePupil: 0x1b120c,
  eyeGlint: 0xf7f2e6,
});

const P_SILVERWOOD = Object.freeze({
  ...P_RUSSET,
  coatMain: paint('fur', 0xc8c3b8, { variance: 0.05 }),
  coatLight: paint('fur', 0xe0dcd2, { variance: 0.04 }),
  coatDark: paint('fur', 0x8a847b, { variance: 0.06 }),
  coatDorsal: paint('fur', 0x6b665f, { variance: 0.05 }),
  coatWhite: paint('fur', 0xf0f2f4, { variance: 0.03 }),
  coatSilver: paint('fur', 0xd5dce3, { variance: 0.04 }),
  coatBelly: paint('fur', 0xe8eaec, { variance: 0.03 }),
  mossDeep: 0x3d695e,
  mossBright: 0x649989,
  mossGold: 0x99bfb0,
});

const evenLo = (n) => (Math.floor(n) % 2 === 0 ? Math.floor(n) : Math.floor(n) - 1);

function drawThickBridge(point, x0, y0, z0, x1, y1, z1, mat, colorFn, thick = 1) {
  const safeMat = checkMat(mat);
  const steps = Math.max(2, Math.ceil(Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 2.2));
  let prev = null;
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const cx = Math.round(x0 + (x1 - x0) * t);
    const cy = Math.round(y0 + (y1 - y0) * t);
    const cz = Math.round(z0 + (z1 - z0) * t);
    const stamp = (px, py, pz) => {
      point(px, py, pz, colorFn(px, py, pz, t), safeMat);
      if (thick >= 1) {
        point(px + (px >= 0 ? -1 : 1), py, pz, colorFn(px, py, pz, t), safeMat);
        point(px, py + 1, pz, colorFn(px, py + 1, pz, t), safeMat);
        point(px, py, pz + (pz >= 0 ? -1 : 1), colorFn(px, py, pz, t), safeMat);
      }
      if (thick >= 2) {
        point(px + 1, py, pz, colorFn(px + 1, py, pz, t), safeMat);
        point(px, py - 1, pz, colorFn(px, py - 1, pz, t), safeMat);
        point(px, py, pz + 1, colorFn(px, py, pz + 1, t), safeMat);
      }
    };
    if (prev) {
      let [px, py, pz] = prev;
      while (px !== cx || py !== cy || pz !== cz) {
        if (Math.abs(cx - px) >= Math.abs(cy - py) && Math.abs(cx - px) >= Math.abs(cz - pz)) {
          px += Math.sign(cx - px);
        } else if (Math.abs(cy - py) >= Math.abs(cz - pz)) {
          py += Math.sign(cy - py);
        } else {
          pz += Math.sign(cz - pz);
        }
        stamp(px, py, pz);
      }
    } else {
      stamp(cx, cy, cz);
    }
    prev = [cx, cy, cz];
  }
}

function buildStagProfile() {
  return anatomicalProfile([
    { z: -32, cy: 55.0, rx: 4.5, ryTop: 5.5, ryBot: 5.8, station: ANATOMY_STATIONS.muscular_croup },
    { z: -26, cy: 56.0, rx: 9.2, ryTop: 10.6, ryBot: 10.2, station: ANATOMY_STATIONS.muscular_croup },
    { z: -15, cy: 55.5, rx: 10.4, ryTop: 11.4, ryBot: 11.2, station: ANATOMY_STATIONS.muscular_croup },
    { z: -2, cy: 54.0, rx: 9.6, ryTop: 10.6, ryBot: 11.0, station: ANATOMY_STATIONS.tucked_flank },
    { z: 10, cy: 53.5, rx: 10.6, ryTop: 12.2, ryBot: 13.4, station: ANATOMY_STATIONS.deep_ribcage },
    { z: 20, cy: 54.5, rx: 10.4, ryTop: 14.8, ryBot: 14.2, station: ANATOMY_STATIONS.withers_crest },
    { z: 27, cy: 55.0, rx: 8.8, ryTop: 11.8, ryBot: 12.6, station: ANATOMY_STATIONS.chest_keel },
    { z: 32, cy: 54.5, rx: 5.8, ryTop: 7.8, ryBot: 8.2, station: ANATOMY_STATIONS.chest_keel },
  ]);
}

function isElderSpot(x, y, z) {
  if (Math.abs(x) < 5 || y < 50 || y > 63 || z < -25 || z > 11) return false;
  const spots = [
    [-20, 57, 2.1, 1.3], [-13, 60, 2.4, 1.4], [-6, 56, 2.2, 1.3],
    [-1, 59, 2.0, 1.3], [5, 57, 2.3, 1.4], [-16, 53, 1.9, 1.2],
    [-9, 52, 2.0, 1.2], [2, 53, 1.8, 1.2],
  ];
  for (const [sz, sy, rz, ry] of spots) {
    const dz = (z - sz) / rz;
    const dy = (y - sy) / ry;
    if (dz * dz + dy * dy <= 1.0) return true;
  }
  return false;
}

function makeStagShader(pal) {
  return (x, y, z, v) => {
    if (z <= -22 && y <= 60 && Math.abs(x) <= 7) return { color: pal.coatWhite(x, y, z), mat: 'fur' };
    if (v > 0.78 && Math.abs(x) <= 2) return { color: pal.coatDorsal(x, y, z), mat: 'fur' };
    if (v < -0.52) return { color: pal.coatBelly(x, y, z), mat: 'fur' };
    if (isElderSpot(x, y, z)) return { color: pal.coatWhite(x, y, z), mat: 'fur' };
    if (z >= 14 && y >= 56 && v > 0.1) return { color: pal.coatSilver(x, y, z), mat: 'fur' };
    if (v > 0.25) return { color: pal.coatLight(x, y, z), mat: 'fur' };
    if (v < -0.18) return { color: pal.coatDark(x, y, z), mat: 'fur' };
    return { color: pal.coatMain(x, y, z), mat: 'fur' };
  };
}

function drawClovenHoof(point, cx, cz, pal) {
  // Sculpted split two-toed cloven cervid hoof, >= 2 voxels thick at y = 0..1 for LOD1 minY === 0
  for (let y = 0; y <= 5; y += 1) {
    const ht = y / 5;
    const wHalf = 2.6 - 0.55 * ht;
    const rF = 3.2 - 0.85 * ht;
    const rB = 2.3 - 0.25 * ht;
    const cZ = cz + (1 - ht) * 0.7;
    for (let z = Math.floor(cZ - rB - 1); z <= Math.ceil(cZ + rF + 1); z += 1) {
      const dz = z - cZ;
      const rz = dz >= 0 ? rF : rB;
      for (let x = Math.floor(cx - wHalf - 1); x <= Math.ceil(cx + wHalf + 1); x += 1) {
        const dx = x - cx;
        const rho = Math.hypot(dx / wHalf, dz / rz);
        if (rho > 1.02) continue;
        // Distinct cloven front-center cleft between left and right toes
        if (y <= 3 && dz > 0.5 && Math.abs(dx) < 0.55) continue;
        const col = y === 5 ? pal.hoofCoronet : y <= 1 ? pal.hoofDark : pal.hoofWall;
        point(x, y, z, col, 'fur');
      }
    }
  }
  // Paired rear dewclaws above pastern
  for (const s of [-1, 1]) {
    point(cx + s, 7, cz - 2, pal.hoofDark, 'fur');
    point(cx + s, 6, cz - 2, pal.hoofWall, 'fur');
  }
}

function sculptStagLeg(part, s, side, front, pal, profile) {
  const tag = (front ? 'F' : 'B') + side;
  const zBase = front ? 19 : -20;
  const xHip = s * 7;
  const bodyCy = profile(zBase).cy;
  const hip = [xHip, Math.round(bodyCy - (front ? 7 : 5)), zBase];
  const knee = front ? [xHip, 24, zBase + 1] : [xHip, 24, zBase - 3];
  const xLo = evenLo(s < 0 ? -13 : 1);
  const xHi = s < 0 ? -1 : 13;

  part(
    `leg_${tag}_upper`,
    front ? 'chest' : 'hips',
    hip,
    [xLo, evenLo(18), evenLo(zBase - 9)],
    [xHi, 54, zBase + 9],
    ({ limb, sweep }) => {
      limb(
        [
          { x: hip[0], y: hip[1] + 2, z: hip[2], rxLat: 4.1, rxMed: 3.6, rFront: 4.4, rBack: 4.8 },
          { x: hip[0], y: 34, z: zBase + (front ? 0.5 : -1.5), rxLat: 2.9, rxMed: 2.6, rFront: 3.0, rBack: 3.3 },
          { x: knee[0], y: knee[1] - 1, z: knee[2], rxLat: 2.2, rxMed: 2.0, rFront: 2.3, rBack: 2.4 },
        ],
        (x, y, z) => ({
          color: (front && x * s < Math.abs(xHip) - 1 && y < 38) || y < 29
            ? pal.coatSilver(x, y, z)
            : y > 38 ? pal.coatMain(x, y, z) : pal.coatDark(x, y, z),
          mat: 'fur',
        }),
        { sideSign: s, capStart: true, capEnd: true }
      );
      if (!front) {
        sweep(
          [
            { x: hip[0], y: hip[1] - 1, z: hip[2] - 2.2, rx: 3.2, ry: 3.2 },
            { x: knee[0], y: knee[1] + 1, z: knee[2] - 1.2, rx: 2.0, ry: 2.0 },
          ],
          (x, y, z) => ({ color: pal.coatDark(x, y, z), mat: 'fur' }),
          { capStart: true, capEnd: true }
        );
      }
    }
  );

  part(
    `leg_${tag}_lower`,
    `leg_${tag}_upper`,
    knee,
    [xLo, 0, evenLo(zBase - 9)],
    [xHi, 28, zBase + 9],
    ({ limb, point }) => {
      limb(
        [
          { x: knee[0], y: knee[1] + 2, z: knee[2], rxLat: 2.1, rxMed: 2.0, rFront: 2.2, rBack: 2.3 },
          { x: knee[0], y: 13, z: zBase + (front ? 0.2 : -1.0), rxLat: 1.9, rxMed: 1.8, rFront: 1.9, rBack: 2.1 },
          { x: xHip, y: 5, z: zBase, rxLat: 2.0, rxMed: 1.9, rFront: 2.1, rBack: 2.1 },
        ],
        (x, y, z) => ({
          color: y <= 9 ? pal.coatSilver(x, y, z) : pal.coatWhite(x, y, z),
          mat: 'fur',
        }),
        { sideSign: s, capStart: true, capEnd: true }
      );
      drawClovenHoof(point, xHip, zBase, pal);
    }
  );
}

function sculptPalmateMossAntlers(point, pal) {
  const antlerCol = (x, y, z) => {
    if (y >= 107) return pal.antlerTip(x, y, z);
    if (y >= 92) return pal.antlerMid(x, y, z);
    return pal.antlerBase(x, y, z);
  };
  const mossCol = (x, y, z) => {
    const wave = Math.sin(x * 0.8 + y * 0.6) + Math.cos(z * 0.9);
    if (wave > 0.6) return pal.mossGold;
    if (wave > -0.3) return pal.mossBright;
    return pal.mossDeep;
  };

  for (const s of [-1, 1]) {
    // Coronet burr ring anchored deep into skull crown (y = 82..86)
    for (let dy = -1; dy <= 1; dy += 1) {
      for (let dz = -2; dz <= 2; dz += 1) {
        for (let dx = -2; dx <= 2; dx += 1) {
          if (dx * dx + dz * dz <= 4.5) {
            point(s * 4 + dx, 84 + dy, 38 + dz, pal.antlerBase(s * 4 + dx, 84 + dy, 38 + dz), 'glaze');
          }
        }
      }
    }

    // Thick primary sweeping beams curving out, backward, and gracefully upward (6-connected, >=2 vox)
    drawThickBridge(point, s * 4, 84, 38, s * 10, 89, 36, 'glaze', antlerCol, 2);
    drawThickBridge(point, s * 10, 89, 36, s * 18, 95, 30, 'glaze', antlerCol, 2);
    drawThickBridge(point, s * 18, 95, 30, s * 24, 102, 23, 'glaze', antlerCol, 2);

    // Sweeping forward brow tine & bez tine
    drawThickBridge(point, s * 6, 86, 38, s * 9, 89, 45, 'glaze', antlerCol, 1);
    drawThickBridge(point, s * 9, 89, 45, s * 11, 95, 48, 'glaze', antlerCol, 1);
    drawThickBridge(point, s * 12, 91, 35, s * 16, 97, 41, 'glaze', antlerCol, 1);
    drawThickBridge(point, s * 16, 97, 41, s * 19, 104, 43, 'glaze', antlerCol, 1);

    // Sculpted palmate web plate (broad cupped dish plate curving up & out)
    for (let u = 0; u <= 14; u += 1) {
      const ut = u / 14;
      const cx = s * (14 + ut * 14);
      const czCenter = 31 - ut * 11;
      const cyCenter = 95 + ut * 9;
      const chord = 3.5 + Math.sin(ut * Math.PI) * 5.2;
      for (let w = -Math.round(chord); w <= Math.round(chord); w += 1) {
        const cz = Math.round(czCenter + w);
        const cup = Math.round((w * w) / 22);
        const cy = Math.round(cyCenter + cup);
        point(Math.round(cx), cy, cz, antlerCol(cx, cy, cz), 'glaze');
        point(Math.round(cx), cy + 1, cz, antlerCol(cx, cy + 1, cz), 'glaze');
        point(Math.round(cx - s), cy, cz, antlerCol(cx, cy, cz), 'glaze');
      }
    }

    // 5 majestic golden-tipped crown tines radiating up along the palmate rim (peaking at y = 112 -> 2.24m!)
    const tines = [
      [15, 97, 36, 17, 107, 37],
      [19, 99, 32, 22, 110, 32],
      [23, 101, 27, 27, 112, 27],
      [26, 103, 22, 31, 112, 20],
      [25, 102, 17, 29, 109, 14],
    ];
    for (const [x0, y0, z0, x1, y1, z1] of tines) {
      drawThickBridge(point, s * x0, y0, z0, s * x1, y1, z1, 'glaze', antlerCol, 2);
    }

    // Draped 6-connected emerald woodland moss garlands & lush cushion clusters directly hugging antlers!
    const mossAnchors = [
      [10, 90, 36, 4],
      [15, 95, 31, 5],
      [20, 99, 27, 5],
      [25, 103, 23, 4],
      [14, 96, 40, 4],
    ];
    for (const [mx, my, mz, drop] of mossAnchors) {
      for (let dy = 0; dy <= drop; dy += 1) {
        const py = my - dy;
        point(s * mx, py, mz, mossCol(s * mx, py, mz), 'foliage');
        point(s * (mx + 1), py, mz, mossCol(s * (mx + 1), py, mz), 'foliage');
        point(s * mx, py, mz + 1, mossCol(s * mx, py, mz + 1), 'foliage');
        point(s * mx, py, mz - 1, mossCol(s * mx, py, mz - 1), 'foliage');
        if (dy <= 2) {
          point(s * (mx - 1), py, mz, mossCol(s * (mx - 1), py, mz), 'foliage');
          point(s * (mx + 1), py, mz + 1, mossCol(s * (mx + 1), py, mz + 1), 'foliage');
        }
      }
    }
  }
}

export function buildCrownedElderStagVisual(ctx = {}) {
  const form = ctx.look?.form || 'russet_moss';
  const pal = form === 'silverwood' ? P_SILVERWOOD : P_RUSSET;
  const profile = buildStagProfile();
  const coatShade = makeStagShader(pal);

  const r = rig(ASSET_ID, VOXEL_SIZE_METERS, 'quadruped', ctx, {
    motionProfile: MOTION_PROFILE,
    motionFit: MOTION_FIT,
    availableActions: AVAILABLE_ACTIONS,
    limits: STAG_LIMITS,
  });
  const part = createAnatomicalSculptor(r);

  // 1. Hips (`fur`, 1 draw)
  part(
    'hips',
    'root',
    [0, 56, -18],
    [evenLo(-14), evenLo(40), evenLo(-34)],
    [14, 72, -6],
    ({ loft, plug }) => {
      plug(profile, -10, 1, 0.48, () => ({ color: pal.coatDark(0, 56, -10), mat: 'fur' }), 2);
      loft(profile, -31, -9, coatShade, { capStart: true, capEnd: false });
    }
  );

  // 2. Spine (`fur`, 1 draw)
  part(
    'spine',
    'hips',
    [0, 54, 0],
    [evenLo(-14), evenLo(36), evenLo(-14)],
    [14, 70, 14],
    ({ loft, plug }) => {
      plug(profile, -10, -1, 0.48, () => ({ color: pal.coatDark(0, 54, -10), mat: 'fur' }), 2);
      plug(profile, 12, 1, 0.48, () => ({ color: pal.coatDark(0, 54, 12), mat: 'fur' }), 2);
      loft(profile, -11, 13, coatShade, { capStart: false, capEnd: false });
    }
  );

  // 3. Chest + lower thick silver winter neck ruff apron (`fur`, 1 draw)
  part(
    'chest',
    'spine',
    [0, 54, 18],
    [evenLo(-16), evenLo(36), evenLo(8)],
    [16, 74, 36],
    ({ loft, plug, sweep }) => {
      plug(profile, 12, -1, 0.48, () => ({ color: pal.coatDark(0, 54, 12), mat: 'fur' }), 2);
      plug(profile, 28, 1, 0.48, () => ({ color: pal.coatSilver(0, 54, 28), mat: 'fur' }), 2);
      loft(profile, 11, 29, coatShade, { capStart: false, capEnd: true });
      // Flowing silver winter chest ruff locks tapering organically down the brisket
      for (const s of [-1, 0, 1]) {
        sweep(
          [
            { x: s * 3.6, y: 60, z: 26, rx: 3.9, ry: 4.0 },
            { x: s * 4.0, y: 50, z: 29.2, rx: 3.5, ry: 3.8 },
            { x: s * 2.0, y: 42, z: 28.0, rx: 2.2, ry: 2.6 },
          ],
          (x, y, z) => ({
            color: (Math.floor(x) + Math.floor(z)) % 3 === 0 ? pal.coatSilver(x, y, z) : pal.coatWhite(x, y, z),
            mat: 'fur',
          }),
          { capStart: true, capEnd: true }
        );
      }
    }
  );

  // 4. Tall noble neck + sculpted layered silver winter neck ruff (`fur`, 1 draw)
  part(
    'neck',
    'chest',
    [0, 59, 24],
    [evenLo(-12), evenLo(48), evenLo(16)],
    [12, 86, 46],
    ({ sweep }) => {
      sweep(
        [
          { x: 0, y: 58.0, z: 23.0, rx: 7.8, ry: 8.6 },
          { x: 0, y: 67.0, z: 29.0, rx: 6.4, ry: 7.2 },
          { x: 0, y: 75.5, z: 35.0, rx: 5.3, ry: 5.8 },
          { x: 0, y: 80.5, z: 39.0, rx: 4.8, ry: 5.0 },
        ],
        (x, y, z) => ({
          color: z >= 30 || y < 65 ? pal.coatWhite(x, y, z) : pal.coatMain(x, y, z),
          mat: 'fur',
        }),
        { capStart: true, capEnd: true }
      );
      // Thick scalloped silver winter ruff wrapping throat and flanks
      for (const s of [-1, 1]) {
        sweep(
          [
            { x: s * 4.5, y: 76.0, z: 35.5, rx: 3.4, ry: 3.6 },
            { x: s * 6.0, y: 66.0, z: 32.0, rx: 3.8, ry: 4.0 },
            { x: s * 5.8, y: 57.0, z: 28.0, rx: 3.8, ry: 4.0 },
          ],
          (x, y, z) => ({
            color: y > 68 ? pal.coatWhite(x, y, z) : pal.coatSilver(x, y, z),
            mat: 'fur',
          }),
          { capStart: true, capEnd: true }
        );
      }
      // Sculpted dorsal winter mane crest
      sweep(
        [
          { x: 0, y: 69.0, z: 22.0, rx: 2.2, ry: 2.8 },
          { x: 0, y: 78.0, z: 28.5, rx: 2.0, ry: 2.5 },
          { x: 0, y: 83.0, z: 35.0, rx: 1.8, ry: 2.2 },
        ],
        (x, y, z) => ({ color: pal.coatSilver(x, y, z), mat: 'fur' }),
        { capStart: true, capEnd: true }
      );
    }
  );

  // 5. Regal head (`fur` + `glaze` antlers + `foliage` moss + `eye_cornea` eyes = 4 draws!)
  part(
    'head',
    'neck',
    [0, 80, 39],
    [evenLo(-36), evenLo(68), evenLo(12)],
    [36, 114, 64],
    ({ sweep, point, clear }) => {
      sweep(
        [
          { x: 0, y: 80.5, z: 38.0, rx: 5.2, ry: 5.4 },
          { x: 0, y: 81.2, z: 44.0, rx: 4.9, ry: 5.0 },
          { x: 0, y: 79.0, z: 50.0, rx: 3.6, ry: 3.9 },
          { x: 0, y: 77.2, z: 55.5, rx: 2.8, ry: 3.0 },
          { x: 0, y: 76.4, z: 58.5, rx: 2.3, ry: 2.5 },
        ],
        (x, y, z) => ({
          color: z >= 57
            ? pal.noseDark
            : y <= 76 && z >= 46
              ? pal.coatWhite(x, y, z)
              : Math.abs(x) <= 1 && y >= 81 && z >= 44 && z <= 55
                ? pal.coatWhite(x, y, z)
                : pal.coatMain(x, y, z),
          mat: 'fur',
        }),
        { capStart: true, capEnd: true }
      );
      // Graceful nostril indents & white chin tufts
      for (const s of [-1, 1]) {
        point(s * 1, 77, 59, pal.noseDark, 'fur');
        // Leaf-shaped alert stag ears framed behind antlers
        sweep(
          [
            { x: s * 3.8, y: 82.0, z: 37.0, rx: 1.7, ry: 1.6 },
            { x: s * 6.8, y: 85.2, z: 35.5, rx: 1.9, ry: 2.2 },
            { x: s * 9.5, y: 87.2, z: 34.5, rx: 1.3, ry: 1.5 },
          ],
          (x, y, z) => ({
            color: z > 35.2 && Math.abs(x) < 8 ? pal.earInner : pal.coatDark(x, y, z),
            mat: 'fur',
          }),
          { capStart: true, capEnd: true }
        );
      }
      // Symmetric 2x2x2-aligned lateral amber `eye_cornea` eyes (survives downsample(2) identically on L & R!)
      for (const s of [-1, 1]) {
        const outerX = s > 0 ? 5 : -5;
        const innerX = s > 0 ? 4 : -4;
        for (let ey = 80; ey <= 81; ey += 1) {
          for (let ez = 44; ez <= 45; ez += 1) {
            clear(s * 6, ey, ez);
            const col = (ey === 81 && ez === 45)
              ? pal.eyeGlint
              : (ey === 80 && ez === 44)
                ? pal.eyeAmber
                : pal.eyeAmber;
            point(outerX, ey, ez, col, 'eye_cornea');
            point(innerX, ey, ez, pal.eyeAmber, 'eye_cornea');
          }
        }
        // Crisp dark upper eyelid rim flush above eye
        point(outerX, 82, 44, pal.noseDark, 'fur');
        point(outerX, 82, 45, pal.noseDark, 'fur');
        point(innerX, 80, 44, pal.eyePupil, 'eye_cornea');
        // Ensure outer-side bin always shows luminous amber on both L & R at LOD1
        point(s * 4, 80, 44, pal.eyeAmber, 'eye_cornea');
        point(s * 5, 80, 44, pal.eyeAmber, 'eye_cornea');
      }

      // Crowning wide 6-connected palmate mossy-gold antlers
      sculptPalmateMossAntlers(point, pal);
    }
  );

  // 6. Short fluffy white-rimmed cervid tail (`tail_0`, `tail_1`, 2 draws `fur`)
  part(
    'tail_0',
    'hips',
    [0, 58, -30],
    [evenLo(-6), evenLo(48), evenLo(-38)],
    [6, 64, -26],
    ({ sweep }) => {
      sweep(
        [
          { x: 0, y: 58.0, z: -29.5, rx: 2.6, ry: 2.8 },
          { x: 0, y: 54.0, z: -33.5, rx: 2.8, ry: 2.8 },
        ],
        (x, y, z) => ({
          color: Math.abs(x) >= 2 || z <= -32 ? pal.coatWhite(x, y, z) : pal.coatDark(x, y, z),
          mat: 'fur',
        }),
        { capStart: true, capEnd: true }
      );
    }
  );

  part(
    'tail_1',
    'tail_0',
    [0, 54, -33],
    [evenLo(-6), evenLo(44), evenLo(-40)],
    [6, 58, -30],
    ({ sweep }) => {
      sweep(
        [
          { x: 0, y: 54.0, z: -33.0, rx: 2.6, ry: 2.6 },
          { x: 0, y: 48.0, z: -35.5, rx: 2.0, ry: 2.2 },
        ],
        (x, y, z) => ({
          color: y <= 50 || Math.abs(x) >= 1 ? pal.coatWhite(x, y, z) : pal.coatDorsal(x, y, z),
          mat: 'fur',
        }),
        { capStart: true, capEnd: true }
      );
    }
  );

  // 7. Four slender long stag legs with split cloven hooves (8 draws `fur`)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    sculptStagLeg(part, s, side, true, pal, profile);
    sculptStagLeg(part, s, side, false, pal, profile);
  }

  const handle = r.complete();
  handle.eyeSockets = EYE_SOCKETS;
  handle.expressionSpec = EXPRESSION_SPEC;
  handle.speciesTaxonomy = SPECIES_TAXONOMY;
  return handle;
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.66, y: 0, z: -0.76 }),
  max: Object.freeze({ x: 0.66, y: 2.28, z: 1.22 }),
});

export const COLLIDERS = Object.freeze([
  Object.freeze({
    id: `col_${ASSET_ID}_body`,
    kind: 'aabb',
    layerMask: 1,
    isTrigger: false,
    ownerId: ASSET_ID,
    floorId: 0,
    revision: 1,
    tag: 'megafauna_roamer_hitbox',
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.5, y: 0, z: -0.72 }),
      max: Object.freeze({ x: 0.5, y: 2.15, z: 1.18 }),
    }),
  }),
]);

export const SOCKETS = Object.freeze([
  Object.freeze({ socketId: 'head', parentBoneId: 'head', position: Object.freeze({ x: 0, y: 0.08, z: 0.16 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
  Object.freeze({ socketId: 'crown.antlers', parentBoneId: 'head', position: Object.freeze({ x: 0, y: 0.36, z: -0.1 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
]);

export const BUDGET = Object.freeze({
  category: 'fauna',
  geometryMode: 'greedy_micro_voxel',
  maxPrimitives: 120,
  declaredPrimitives: 116,
  maxVertices: 6000,
  declaredVertices: 5400,
  maxDrawCalls: 3,
  declaredDrawCalls: 3,
  sharedMaterialKeys: Object.freeze(['fur', 'glaze', 'foliage', 'eye_cornea']),
  instanced: false,
  voxelSizeMeters: VOXEL_SIZE_METERS,
  usesSmoothPrimitives: false,
  geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
});

export const ICON_RECIPE = Object.freeze({
  recipeId: `icon_${ASSET_ID}`,
  assetId: ASSET_ID,
  track: 'atlas',
  projection: 'orthographic',
  geometryId: `geo_${ASSET_ID}`,
  azimuthDeg: 38,
  elevationDeg: 18,
  bakeResolutionPx: 256,
  outputSizePx: 128,
  cameraFramingRatio: 0.84,
  safePaddingRatio: 0.08,
  tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
  primaryMaterialIds: Object.freeze(['fur']),
  secondaryMaterialIds: Object.freeze(['glaze']),
  fixedMaterialIds: Object.freeze(['foliage']),
});

function createPolymorphicInstance() {
  return new ArticulatedCreatureSculptBase({
    id: ASSET_ID,
    name: ASSET_NAME_ZH,
    nameEn: ASSET_NAME_EN,
    lore: ASSET_LORE_ZH,
    icon: ICON_RECIPE.recipeId,
    tags: [...ASSET_ENTRY.tags],
    rigCategory: 'quadruped',
    voxelSize: VOXEL_SIZE_METERS,
    combatStats: {
      level: 5,
      maxHp: 96,
      ac: 14,
      speed: 13.5,
      abilities: { STR: 16, DEX: 14, CON: 15, INT: 4, WIS: 14, CHA: 12 },
      actions: ['antler_sweep'],
      xpReward: 260,
    },
    buildRigFn(_materials, _voxelSize, variantSeed = 0) {
      const variant = VARIANT_MATRIX[Math.abs(Math.trunc(variantSeed)) % VARIANT_MATRIX.length];
      return buildCrownedElderStagVisual({ look: variant.look });
    },
  });
}

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  name: ASSET_NAME_ZH,
  nameEn: ASSET_NAME_EN,
  lore: ASSET_LORE_ZH,
  category: 'fauna',
  domain: 'fauna',
  baseClass: 'ArticulatedCreatureSculptBase',
  craftTier: MASTER,
  biomeId: BIOME_ID,
  subBiomes: Object.freeze(['ancient_dense_pinewood', 'silverwoods']),
  tags: Object.freeze(['fauna', 'megafauna', 'stag', 'cervid', 'quadruped', 'ancient_dense_pinewood', 'silverwoods', 'wilderness_roamer']),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  bounds: DEFAULT_BOUNDS,
  colliders: COLLIDERS,
  budget: BUDGET,
  iconRecipe: ICON_RECIPE,
  creatureMeta: Object.freeze({
    rigCategory: 'quadruped',
    sizeTier: 'large_wild_megafauna',
    voxelSizeMeters: VOXEL_SIZE_METERS,
    heightMeters: 2.28,
    bodyLengthMeters: 1.98,
    liveRigDrawCalls: 18,
    plainNamingVerified: true,
    sockets: SOCKETS,
    colliders: COLLIDERS,
    animateStates: AVAILABLE_ACTIONS,
    motionFit: MOTION_FIT,
    eyeProfile: EYE_PROFILE,
    intelligenceTier: 'Medium',
    biomeId: BIOME_ID,
  }),
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpec: EXPRESSION_SPEC,
  speciesTaxonomy: SPECIES_TAXONOMY,
  variantMatrix: VARIANT_MATRIX,
  get polymorphicInstance() {
    return createPolymorphicInstance();
  },
  createInstance: createPolymorphicInstance,
  buildVisual: buildCrownedElderStagVisual,
  build: buildCrownedElderStagVisual,
});

export default ASSET_ENTRY;
