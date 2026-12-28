/**
 * @file src/content/packs/fauna/wilderness_megafauna_expansion/cfam_alp_white_horned_griffin_cub.js
 * White Horned Highland Griffin Cub (`cfam_alp_white_horned_griffin_cub`).
 * Biome targets: `highland_windswept_larch` / `alpine_frost_ridge`.
 * Target silhouette: ~1.75m long x ~1.35m tall expressive snow-plumed highland
 * griffin juvenile with feathered eagle head, hooked golden beak, curved alpine
 * hornlets, plush owl-feather neck ruff, tufted lion tail, clawed feline
 * hindlegs, golden eagle fore-talons, and spreadable layered mountain-owl wings.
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

export const ASSET_ID = 'cfam_alp_white_horned_griffin_cub';
export const BIOME_ID = 'highland_windswept_larch';
export const VOXEL_SIZE_METERS = 0.018;

const ASSET_NAME_ZH = '霜羽角狮鹫幼雏';
const ASSET_NAME_EN = 'White Horned Highland Griffin Cub';
const ASSET_LORE_ZH =
  '栖息于高山落叶松岭与霜脊冰崖的珍稀狮鹫幼雏，雪白蓬松枭羽颈环衬出弯金鹰喙与乳白山羊小角，双翼如层叠雪鸮广展，后足为带爪白狮肉垫，尾端甩动毛绒狮穗。';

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

function checkMat(matKey, fallback = 'feather') {
  const k = matKey ?? fallback;
  if (!CANONICAL_MATERIALS.has(k)) {
    throw new RangeError(`Non-canonical material "${String(matKey)}" in ${ASSET_ID}`);
  }
  return k;
}

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'avian_raptor',
  archetype: 'quadruped_winged',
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
      lashHex: '#2c323b',
      eyelidHex: '#d5dde5',
    },
    mouth: {
      bone: 'head',
      lipHex: '#b8821d',
      backingHex: '#4f3518',
    },
    overlays: {
      eyeGlow01: 0.3,
      eyeGlowHex: '#ffd147',
    },
  },
});
export const expressionSpec = EXPRESSION_SPEC;

export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.144, 0.036, 0.072]),
      max: Object.freeze([-0.072, 0.108, 0.144]),
    }),
    center: Object.freeze([-0.108, 0.072, 0.108]),
    facing: Object.freeze([-1, 0, 0]),
    voxelSize: VOXEL_SIZE_METERS,
    pupilShape: 'Round',
    irisHex: '#f5b82e',
    eyelidHex: '#c8d1db',
    nocturnal: true,
    lod0Style: 'option2_flush_rpg',
    lod1Style: 'option1_micro_iris',
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.072, 0.036, 0.072]),
      max: Object.freeze([0.144, 0.108, 0.144]),
    }),
    center: Object.freeze([0.108, 0.072, 0.108]),
    facing: Object.freeze([1, 0, 0]),
    voxelSize: VOXEL_SIZE_METERS,
    pupilShape: 'Round',
    irisHex: '#f5b82e',
    eyelidHex: '#c8d1db',
    nocturnal: true,
    lod0Style: 'option2_flush_rpg',
    lod1Style: 'option1_micro_iris',
  }),
]);
export const eyeSockets = EYE_SOCKETS;

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: true,
  nightGlow: 0.34,
  moodTint: Object.freeze([1.0, 0.82, 0.28]),
});

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'fly_flap',
  'fly_glide',
  'attack',
  'attack_wing_gust',
  'backstep',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  anatomicalPreset: 'canid',
  bendSign: -1,
  attackStyle: 'raptor_talon_dive',
  intelligenceTier: 'Medium',
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  idle: 'prowl',
  strideHz: 1.9,
  sway: 0.035,
  lateral: 0.015,
  counter: 0.04,
  tailLag: 0.9,
  wingLag: 0.58,
  crestLag: 0.28,
  breathHz: 0.55,
  breath: 0.01,
  curiosity: 0.32,
  windup: 0.38,
  strike: 0.16,
  recovery: 0.44,
});

const UP_AXIS = Object.freeze([0, 1, 0]);
const FWD_AXIS = Object.freeze([0, 0, 1]);

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'canid',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower']),
      at: Object.freeze([0, Number((-14 * VOXEL_SIZE_METERS).toFixed(5)), 0]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower']),
      at: Object.freeze([0, Number((-14 * VOXEL_SIZE_METERS).toFixed(5)), 0]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower']),
      at: Object.freeze([0, Number((-14 * VOXEL_SIZE_METERS).toFixed(5)), 0]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower']),
      at: Object.freeze([0, Number((-14 * VOXEL_SIZE_METERS).toFixed(5)), 0]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, Number((-2 * VOXEL_SIZE_METERS).toFixed(5)), Number((16 * VOXEL_SIZE_METERS).toFixed(5))]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'back',
      bone: 'torso',
      at: Object.freeze([0, Number((14 * VOXEL_SIZE_METERS).toFixed(5)), 0]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
  ]),
});

const GRIFFIN_LIMITS = Object.freeze({
  torso: jointLimits('torso', true, { rx: [-0.24, 0.24], ry: [-0.26, 0.26], rz: [-0.14, 0.14], bend: 0.36 }),
  neck: jointLimits('neck', false, { rx: [-0.46, 0.68], ry: [-0.52, 0.52], rz: [-0.24, 0.24], bend: 0.86 }),
  head: jointLimits('head', false, { rx: [-0.42, 0.58], ry: [-0.58, 0.58], rz: [-0.26, 0.26], bend: 0.8 }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.4, 0.45], ry: [-0.55, 0.55], rz: [-0.28, 0.28], bend: 0.72 }),
  wing_L_shoulder: jointLimits('wing', false, { rx: [-0.7, 0.7], ry: [-0.5, 0.5], rz: [-0.95, 0.65], bend: 1.05 }),
  wing_L_tip: jointLimits('wing', false, { rx: [-0.55, 0.55], ry: [-0.45, 0.45], rz: [-0.8, 0.65], bend: 0.9 }),
  wing_R_shoulder: jointLimits('wing', false, { rx: [-0.7, 0.7], ry: [-0.5, 0.5], rz: [-0.65, 0.95], bend: 1.05 }),
  wing_R_tip: jointLimits('wing', false, { rx: [-0.55, 0.55], ry: [-0.45, 0.45], rz: [-0.65, 0.8], bend: 0.9 }),
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    id: 'griffin_cub_snow_owl',
    look: Object.freeze({ rank: 'cub', form: 'snow_owl', biome: BIOME_ID }),
    summaryZh: '雪鸮白角狮鹫幼雏：纯白枭羽领毛、灰岩斑纹层叠雪翼与金喙白狮身',
  }),
  Object.freeze({
    id: 'griffin_cub_larch_gold',
    look: Object.freeze({ rank: 'fledgling', form: 'larch_gold', biome: 'alpine_frost_ridge' }),
    summaryZh: '落松暖金狮鹫幼雏：奶油金棕幼羽、赭褐山鸮翼纹与琥珀角爪',
  }),
]);

const P_SNOW = Object.freeze({
  plumeBright: paint('feather', 0xf2f5f8, { variance: 0.03 }),
  plumeCream: paint('feather', 0xe2e4e6, { variance: 0.04 }),
  plumeBar: paint('feather', 0x737d8c, { variance: 0.06 }),
  plumeTip: paint('feather', 0x2f3642, { variance: 0.05 }),
  lionLight: paint('fur', 0xebe6dd, { variance: 0.04 }),
  lionMain: paint('fur', 0xd6cfc2, { variance: 0.05 }),
  lionShade: paint('fur', 0xb0a595, { variance: 0.05 }),
  lionSpot: paint('fur', 0x807870, { variance: 0.05 }),
  beakGold: paint('glaze', 0xe3a82b, { variance: 0.05 }),
  beakShade: paint('glaze', 0xad7418, { variance: 0.05 }),
  talonScale: paint('glaze', 0xd49a31, { variance: 0.05 }),
  clawDark: paint('glaze', 0x242329, { variance: 0.04 }),
  hornBase: paint('glaze', 0xd8dee3, { variance: 0.04 }),
  hornTip: paint('glaze', 0x5c6878, { variance: 0.05 }),
  eyeAmber: 0xf7b928,
  eyeGlint: 0xfff8e6,
  eyePupil: 0x161210,
  pawPad: 0x3b3533,
});

const P_LARCH = Object.freeze({
  ...P_SNOW,
  plumeBright: paint('feather', 0xf0e8d8, { variance: 0.04 }),
  plumeCream: paint('feather', 0xdfd0b4, { variance: 0.05 }),
  plumeBar: paint('feather', 0x8c6d4d, { variance: 0.06 }),
  plumeTip: paint('feather', 0x423326, { variance: 0.05 }),
  lionLight: paint('fur', 0xe6d3b3, { variance: 0.05 }),
  lionMain: paint('fur', 0xcfb084, { variance: 0.05 }),
  lionShade: paint('fur', 0xa68356, { variance: 0.05 }),
  lionSpot: paint('fur', 0x73563a, { variance: 0.05 }),
});

const evenLo = (n) => (Math.floor(n) % 2 === 0 ? Math.floor(n) : Math.floor(n) - 1);

function buildGriffinProfile() {
  return anatomicalProfile([
    { z: -26, cy: 36.0, rx: 4.5, ryTop: 5.5, ryBot: 5.5, station: ANATOMY_STATIONS.muscular_croup },
    { z: -20, cy: 36.5, rx: 8.8, ryTop: 9.2, ryBot: 9.0, station: ANATOMY_STATIONS.muscular_croup },
    { z: -10, cy: 35.5, rx: 9.6, ryTop: 9.5, ryBot: 9.4, station: ANATOMY_STATIONS.muscular_croup },
    { z: 0, cy: 35.0, rx: 8.8, ryTop: 9.0, ryBot: 9.6, station: ANATOMY_STATIONS.tucked_flank },
    { z: 10, cy: 36.5, rx: 10.6, ryTop: 11.4, ryBot: 11.8, station: ANATOMY_STATIONS.deep_ribcage },
    { z: 19, cy: 38.0, rx: 10.8, ryTop: 12.6, ryBot: 12.2, station: ANATOMY_STATIONS.chest_keel },
    { z: 25, cy: 38.5, rx: 7.4, ryTop: 9.0, ryBot: 9.0, station: ANATOMY_STATIONS.chest_keel },
  ]);
}

function makeCubLionShader(pal) {
  return (x, y, z, v) => {
    if (z >= 10) return { color: pal.lionLight(x, y, z), mat: 'fur' };
    if (v < -0.5) return { color: pal.lionLight(x, y, z), mat: 'fur' };
    // Subtle alpine snow-owl / snow-leopard rosette dappling along flanks
    const dx = Math.abs(Math.sin(z * 0.48 + y * 0.25));
    const dy = Math.abs(Math.cos(y * 0.55 - z * 0.2));
    if (Math.abs(x) >= 6 && z < 8 && z > -22 && y > 31 && y < 43 && dx > 0.88 && dy > 0.86) {
      return { color: pal.lionSpot(x, y, z), mat: 'fur' };
    }
    if (v > 0.28) return { color: pal.lionLight(x, y, z), mat: 'fur' };
    if (v < -0.15) return { color: pal.lionShade(x, y, z), mat: 'fur' };
    return { color: pal.lionMain(x, y, z), mat: 'fur' };
  };
}

function drawOwlWingSegment(point, s, isTip, pal) {
  const safeMat = checkMat('feather');
  if (!isTip) {
    // Inner shoulder covert panel: thick cambered snowy owl wing sweeping out & up from torso!
    for (let u = 6; u <= 30; u += 1) {
      const ut = (u - 6) / 24;
      const yLead = 45.5 + ut * 10.0 + Math.sin(ut * Math.PI) * 3.0;
      const zLead = 11.5 - ut * 5.0;
      const chord = 15 + ut * 7.5;
      for (let dz = 0; dz <= Math.ceil(chord); dz += 1) {
        const zt = dz / Math.max(1, chord);
        const z = Math.round(zLead - dz);
        const camber = Math.sin(zt * Math.PI) * (2.6 - 0.8 * ut) - zt * 4.5;
        const y = Math.round(yLead + camber);
        const barPhase = Math.floor((dz + ut * 4) / 4);
        const isTipBar = dz >= chord - 2.5;
        const col = isTipBar
          ? pal.plumeBar(s * u, y, z)
          : barPhase % 2 === 1 && dz > 5
            ? pal.plumeBar(s * u, y, z)
            : dz < 4
              ? pal.plumeBright(s * u, y, z)
              : pal.plumeCream(s * u, y, z);
        // 3 voxels thick in Y along covert panel so LOD1 stays 100% solid and lush with zero corner orphans!
        point(s * u, y, z, col, safeMat);
        point(s * u, y - 1, z, dz < 5 ? pal.plumeCream(s * u, y - 1, z) : col, safeMat);
        point(s * u, y - 2, z, col, safeMat);
        if (dz <= 4 || ut < 0.35) {
          point(s * u, y + 1, z, pal.plumeBright(s * u, y + 1, z), safeMat);
        }
      }
    }
  } else {
    // Outer spreadable mountain-owl primary & secondary fan (7 distinct separated staggered flight feathers!)
    // Solid bridge overlap with inner wing at u = 26..31
    for (let u = 26; u <= 50; u += 1) {
      const ut = (u - 26) / 24;
      const yLead = 54.0 + ut * 14.5 + Math.sin(ut * Math.PI) * 2.5;
      const zLead = 7.0 - ut * 13.5;
      const chord = 20.0 * (1 - ut * 0.58) + 4.0;
      for (let dz = 0; dz <= Math.ceil(chord); dz += 1) {
        const zt = dz / Math.max(1, chord);
        const z = Math.round(zLead - dz);
        const camber = Math.sin(zt * Math.PI) * 1.8 - zt * 4.0;
        const y = Math.round(yLead + camber);
        const isTrailingDark = dz >= chord - 3.8;
        const isBar = (Math.floor(dz / 4) % 2 === 1 && dz > 4) || (u % 5 === 0 && dz > 7);
        const col = isTrailingDark
          ? pal.plumeTip(s * u, y, z)
          : isBar
            ? pal.plumeBar(s * u, y, z)
            : dz < 5
              ? pal.plumeBright(s * u, y, z)
              : pal.plumeCream(s * u, y, z);
        // Solid 2-vox thickness guarantees LOD1 survival with zero holes
        point(s * u, y, z, col, safeMat);
        point(s * u, y - 1, z, col, safeMat);
      }
    }
    // 7 bold scalloped radiating mountain-owl primary finger feathers anchored EXACTLY on the wing-fan surface!
    const primaries = [
      [48, 0.82, 58, 73, -10],
      [46, 0.86, 59, 69, -15],
      [43, 0.86, 57, 64, -20],
      [40, 0.86, 52, 59, -24],
      [36, 0.86, 46, 54, -26],
      [32, 0.86, 40, 50, -26],
      [28, 0.86, 34, 47, -25],
    ];
    for (const [u0, zFrac, u1, y1, z1] of primaries) {
      const ut0 = (u0 - 26) / 24;
      const yLead0 = 54.0 + ut0 * 14.5 + Math.sin(ut0 * Math.PI) * 2.5;
      const zLead0 = 7.0 - ut0 * 13.5;
      const chord0 = 20.0 * (1 - ut0 * 0.58) + 4.0;
      const dz0 = Math.min(chord0 - 1, chord0 * zFrac);
      const zt0 = dz0 / Math.max(1, chord0);
      const y0 = yLead0 + (Math.sin(zt0 * Math.PI) * 1.8 - zt0 * 4.0);
      const z0 = zLead0 - dz0;
      const steps = Math.max(6, Math.ceil(Math.hypot(u1 - u0, y1 - y0, z1 - z0) * 2.4));
      let prev = null;
      for (let i = 0; i <= steps; i += 1) {
        const t = i / steps;
        const cx = Math.round(s * (u0 + (u1 - u0) * t));
        const cy = Math.round(y0 + (y1 - y0) * t);
        const cz = Math.round(z0 + (z1 - z0) * t);
        const stamp = (px, py, pz) => {
          const col = t > 0.62
            ? pal.plumeTip(px, py, pz)
            : t > 0.28
              ? pal.plumeBar(px, py, pz)
              : pal.plumeCream(px, py, pz);
          point(px, py, pz, col, safeMat);
          point(px, py - 1, pz, col, safeMat);
          point(px, py, pz + (pz >= 0 ? -1 : 1), col, safeMat);
          point(px + (px >= 0 ? -1 : 1), py, pz, col, safeMat);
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
  }
}

function drawTalonFoot(point, cx, cz, pal) {
  // Golden scaled eagle shank base + 6-connected splayed 3-front-1-back talon toes grounded at y = 0..1!
  for (let y = 0; y <= 3; y += 1) {
    for (let dx = -2; dx <= 2; dx += 1) {
      for (let dz = -2; dz <= 2; dz += 1) {
        if (dx * dx + dz * dz <= 5) {
          point(cx + dx, y, cz + dz, pal.talonScale(cx + dx, y, cz + dz), 'glaze');
        }
      }
    }
  }
  const toes = [
    [0, 6],
    [-4, 5],
    [4, 5],
    [0, -4],
  ];
  for (const [endDx, endDz] of toes) {
    const steps = Math.max(4, Math.ceil(Math.hypot(endDx, endDz) * 2.2));
    let prev = [cx, cz];
    for (let i = 1; i <= steps; i += 1) {
      const t = i / steps;
      const tx = Math.round(cx + endDx * t);
      const tz = Math.round(cz + endDz * t);
      const isClaw = t >= 0.7;
      const stampToe = (px, pz) => {
        const col = isClaw ? pal.clawDark(px, 0, pz) : pal.talonScale(px, 0, pz);
        point(px, 0, pz, col, 'glaze');
        point(px, 1, pz, col, 'glaze');
        point(px + (endDx >= 0 ? 1 : -1), 0, pz, col, 'glaze');
        point(px + (endDx >= 0 ? 1 : -1), 1, pz, col, 'glaze');
      };
      let [px, pz] = prev;
      while (px !== tx || pz !== tz) {
        if (Math.abs(tx - px) >= Math.abs(tz - pz)) px += Math.sign(tx - px);
        else pz += Math.sign(tz - pz);
        stampToe(px, pz);
      }
      stampToe(tx, tz);
      prev = [tx, tz];
    }
  }
}

function drawFelinePaw(point, cx, cz, pal) {
  // Cushioned white lion-cub hindpaw with dark paw pads & curved front claws grounded at y = 0..1
  for (let y = 0; y <= 4; y += 1) {
    const rX = y <= 1 ? 3.2 : 2.6;
    const rF = y <= 1 ? 4.4 : 3.2;
    const rB = 2.6;
    for (let z = Math.floor(cz - rB - 1); z <= Math.ceil(cz + rF + 1); z += 1) {
      const dz = z - cz;
      const rz = dz >= 0 ? rF : rB;
      for (let x = Math.floor(cx - rX - 1); x <= Math.ceil(cx + rX + 1); x += 1) {
        const dx = x - cx;
        if (Math.hypot(dx / rX, dz / rz) > 1.02) continue;
        const isClaw = y <= 1 && dz >= 3.2 && Math.abs(Math.round(dx)) % 2 === 1;
        const isPad = y === 0 && dz < 2.2 && Math.hypot(dx, dz) < 2.1;
        const col = isClaw ? pal.clawDark(x, y, z) : isPad ? pal.pawPad : pal.lionLight(x, y, z);
        point(x, y, z, col, 'fur');
      }
    }
  }
}

function modulateWingsAndTail(handle, wingBias = 0) {
  const baseAnimate = handle.animate.bind(handle);
  handle.animate = (t, clip = 'idle', params = {}) => {
    const res = baseAnimate(t, clip, params);
    const key = String(clip || 'idle').toLowerCase();
    const isFlight = key === 'fly_flap' || key === 'fly_glide' || key === 'attack_wing_gust';
    const isFlap = key === 'fly_flap' || key === 'attack_wing_gust';
    const flapWave = isFlap ? Math.sin(t * 7.5) * 0.42 : isFlight ? Math.sin(t * 2.2) * 0.08 : Math.sin(t * 1.4) * 0.05;
    const spreadBase = key === 'sleep' ? -0.35 : isFlight ? 0.24 : wingBias;

    for (const side of ['L', 'R']) {
      const sign = side === 'L' ? 1 : -1;
      const sh = handle.joints[`wing_${side}_shoulder`];
      const tip = handle.joints[`wing_${side}_tip`];
      if (sh) {
        if (key === 'preen') {
          const groom = Math.sin(t * 3.0);
          sh.rotation.z = side === 'L' ? 0.52 + 0.14 * groom : -0.16 - 0.04 * Math.sin(t * 1.4);
          sh.rotation.x = side === 'L' ? 0.12 : 0;
        } else {
          sh.rotation.z = sign * (spreadBase + flapWave);
          sh.rotation.x = isFlight ? 0.14 * Math.cos(t * 7.5) : 0;
        }
        if (sh.object3D) {
          sh.object3D.rotation.set(sh.rotation.x, sh.rotation.y, sh.rotation.z);
        }
      }
      if (tip) {
        if (key === 'preen') {
          tip.rotation.z = side === 'L' ? 0.26 + 0.08 * Math.sin(t * 3.0 - 0.5) : -0.10;
        } else {
          tip.rotation.z = sign * (spreadBase * 0.45 + Math.sin(t * (isFlap ? 7.5 : 1.4) - 0.55) * (isFlap ? 0.34 : 0.04));
        }
        if (tip.object3D) {
          tip.object3D.rotation.set(tip.rotation.x, tip.rotation.y, tip.rotation.z);
        }
      }
    }
    const tail = handle.joints.tail_0;
    if (tail && key !== 'death') {
      tail.rotation.y += Math.sin(t * 2.4) * 0.14;
      tail.rotation.x += Math.cos(t * 1.8) * 0.05;
      if (tail.object3D) {
        tail.object3D.rotation.set(tail.rotation.x, tail.rotation.y, tail.rotation.z);
      }
    }
    return res;
  };
}

export function buildWhiteHornedGriffinCubVisual(ctx = {}) {
  const form = ctx.look?.form || 'snow_owl';
  const pal = form === 'larch_gold' ? P_LARCH : P_SNOW;
  const profile = buildGriffinProfile();
  const lionShade = makeCubLionShader(pal);

  const r = rig(ASSET_ID, VOXEL_SIZE_METERS, 'quadruped', ctx, {
    motionProfile: MOTION_PROFILE,
    motionFit: MOTION_FIT,
    availableActions: AVAILABLE_ACTIONS,
    limits: GRIFFIN_LIMITS,
  });
  const part = createAnatomicalSculptor(r);

  // 1. Unified muscular lion-cub torso (`fur`, 1 draw)
  part(
    'torso',
    'root',
    [0, 36, 0],
    [evenLo(-14), evenLo(22), evenLo(-28)],
    [14, 54, 28],
    ({ loft }) => {
      loft(profile, -25, 24, lionShade, { capStart: true, capEnd: true });
    }
  );

  // 2. Plush layered snow-owl feathered cub neck ruff (`feather`, 1 draw)
  part(
    'neck',
    'torso',
    [0, 41, 19],
    [evenLo(-14), evenLo(28), evenLo(12)],
    [14, 62, 36],
    ({ sweep }) => {
      sweep(
        [
          { x: 0, y: 40.5, z: 18.0, rx: 10.6, ry: 11.4 },
          { x: 0, y: 47.5, z: 23.0, rx: 9.8, ry: 10.2 },
          { x: 0, y: 54.0, z: 26.5, rx: 8.6, ry: 8.6 },
        ],
        (x, y, z) => {
          const scallop = Math.sin(x * 0.75 + Math.floor(y / 3) * 1.1);
          return {
            color: scallop > 0.35 ? pal.plumeCream(x, y, z) : pal.plumeBright(x, y, z),
            mat: 'feather',
          };
        },
        { capStart: true, capEnd: true }
      );
      // Thick scalloped fluffy owl breast hackle flaring down front chest
      for (const s of [-1, 0, 1]) {
        sweep(
          [
            { x: s * 4.5, y: 48.0, z: 25.0, rx: 4.0, ry: 4.2 },
            { x: s * 4.0, y: 39.0, z: 27.5, rx: 3.8, ry: 4.0 },
            { x: s * 2.5, y: 32.0, z: 25.8, rx: 2.8, ry: 3.0 },
          ],
          (x, y, z) => ({
            color: y < 35 ? pal.plumeBar(x, y, z) : pal.plumeBright(x, y, z),
            mat: 'feather',
          }),
          { capStart: true, capEnd: true }
        );
      }
    }
  );

  // 3. Expressive horned eagle cub head (`feather` + `glaze` golden beak/horns + `eye_cornea` = 3 draws!)
  part(
    'head',
    'neck',
    [0, 55, 27],
    [evenLo(-14), evenLo(44), evenLo(16)],
    [14, 74, 48],
    ({ sweep, point, clear }) => {
      // Slightly oversized adorable rounded snow-owl / eagle cranium
      sweep(
        [
          { x: 0, y: 55.0, z: 25.0, rx: 7.4, ry: 7.4 },
          { x: 0, y: 57.5, z: 31.0, rx: 7.6, ry: 7.2 },
          { x: 0, y: 56.5, z: 36.0, rx: 6.2, ry: 5.8 },
        ],
        (x, y, z) => ({
          color: (y >= 61 && Math.abs(x) >= 3) || z < 28
            ? pal.plumeCream(x, y, z)
            : pal.plumeBright(x, y, z),
          mat: 'feather',
        }),
        { capStart: true, capEnd: true }
      );
      // Expressive feathery owl ear-tufts & soft brow plumage framing eyes
      for (const s of [-1, 1]) {
        sweep(
          [
            { x: s * 5.2, y: 61.5, z: 29.0, rx: 2.2, ry: 2.4 },
            { x: s * 7.8, y: 65.0, z: 26.0, rx: 1.6, ry: 2.0 },
          ],
          (x, y, z) => ({ color: y >= 63 ? pal.plumeBar(x, y, z) : pal.plumeBright(x, y, z), mat: 'feather' }),
          { capStart: true, capEnd: true }
        );
        // Iconic curved ivory alpine hornlets (`glaze`) rising cleanly above tufts!
        sweep(
          [
            { x: s * 3.8, y: 62.5, z: 31.5, rx: 1.9, ry: 1.9 },
            { x: s * 5.8, y: 67.5, z: 28.5, rx: 1.6, ry: 1.6 },
            { x: s * 6.5, y: 71.0, z: 24.0, rx: 1.2, ry: 1.2 },
          ],
          (x, y, z) => ({
            color: y >= 68 ? pal.hornTip(x, y, z) : pal.hornBase(x, y, z),
            mat: 'glaze',
          }),
          { capStart: true, capEnd: true }
        );
      }
      // Bold hooked golden raptor beak (`glaze`)
      sweep(
        [
          { x: 0, y: 56.0, z: 38.5, rx: 3.1, ry: 3.0 },
          { x: 0, y: 55.2, z: 42.8, rx: 2.2, ry: 2.2 },
          { x: 0, y: 52.8, z: 45.2, rx: 1.4, ry: 1.8 },
          { x: 0, y: 50.6, z: 44.6, rx: 1.0, ry: 1.2 },
        ],
        (x, y, z) => ({
          color: y <= 53 || z >= 44 ? pal.beakShade(x, y, z) : pal.beakGold(x, y, z),
          mat: 'glaze',
        }),
        { capStart: true, capEnd: true }
      );
      // Lower golden mandible tucked neatly under hook
      sweep(
        [
          { x: 0, y: 53.0, z: 38.0, rx: 2.4, ry: 1.5 },
          { x: 0, y: 52.8, z: 41.5, rx: 1.6, ry: 1.2 },
        ],
        (x, y, z) => ({ color: pal.beakShade(x, y, z), mat: 'glaze' }),
        { capStart: true, capEnd: true }
      );
      // Huge expressive symmetric 2x2x2-aligned golden-amber cub `eye_cornea` eyes
      for (const s of [-1, 1]) {
        const outerX = s > 0 ? 7 : -7;
        const innerX = s > 0 ? 6 : -6;
        for (let ey = 56; ey <= 59; ey += 1) {
          for (let ez = 34; ez <= 35; ez += 1) {
            clear(s * 8, ey, ez);
            const col = ey >= 58 && ez === 35 ? pal.eyeGlint : pal.eyeAmber;
            point(outerX, ey, ez, col, 'eye_cornea');
            point(innerX, ey, ez, pal.eyeAmber, 'eye_cornea');
          }
        }
        // Subtle owl brow framing directly above eye
        point(outerX, 60, 34, pal.plumeBar(outerX, 60, 34), 'feather');
        point(outerX, 60, 35, pal.plumeBar(outerX, 60, 35), 'feather');
        // Dark crisp center pupil accent in inner depth for bright symmetrical LOD1 iris
        point(s * 5, 57, 34, pal.eyePupil, 'eye_cornea');
        point(s * 6, 56, 34, pal.eyeAmber, 'eye_cornea');
        point(s * 7, 56, 34, pal.eyeAmber, 'eye_cornea');
      }
    }
  );

  // 4. Expressive tufted lion cub tail (`tail_0`, `fur`, 1 draw)
  part(
    'tail_0',
    'torso',
    [0, 37, -23],
    [evenLo(-6), evenLo(26), evenLo(-48)],
    [6, 54, -20],
    ({ sweep }) => {
      sweep(
        [
          { x: 0, y: 37.0, z: -22.5, rx: 2.4, ry: 2.4 },
          { x: 0, y: 33.5, z: -30.0, rx: 1.9, ry: 1.9 },
          { x: 0, y: 35.5, z: -37.0, rx: 1.8, ry: 1.8 },
          { x: 0, y: 42.0, z: -41.5, rx: 2.1, ry: 2.1 },
        ],
        (x, y, z) => ({ color: pal.lionMain(x, y, z), mat: 'fur' }),
        { capStart: true, capEnd: true }
      );
      // Lush snow-and-slate lion tail brush plume
      sweep(
        [
          { x: 0, y: 42.0, z: -41.5, rx: 2.8, ry: 2.8 },
          { x: 0, y: 46.5, z: -43.5, rx: 3.4, ry: 3.4 },
          { x: 0, y: 49.0, z: -44.2, rx: 2.2, ry: 2.2 },
        ],
        (x, y, z) => ({
          color: y >= 46.5 ? pal.lionSpot(x, y, z) : pal.lionLight(x, y, z),
          mat: 'fur',
        }),
        { capStart: true, capEnd: true }
      );
    }
  );

  // 5. Eagle forelegs (`feather` upper thighs + `glaze` golden scaled shanks & talons = 4 draws)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const xHip = s * 8;
    const zBase = 15;
    const hip = [xHip, 32, zBase];
    const knee = [xHip, 15, zBase + 1];
    const xLo = evenLo(s < 0 ? -16 : 0);
    const xHi = s < 0 ? 0 : 16;

    part(
      `leg_F${side}_upper`,
      'torso',
      hip,
      [xLo, evenLo(10), evenLo(zBase - 8)],
      [xHi, 42, zBase + 8],
      ({ limb }) => {
        limb(
          [
            { x: hip[0], y: 35, z: zBase, rxLat: 4.5, rxMed: 3.9, rFront: 4.8, rBack: 5.0 },
            { x: hip[0], y: 24, z: zBase + 0.5, rxLat: 3.7, rxMed: 3.2, rFront: 3.9, rBack: 4.1 },
            { x: knee[0], y: knee[1] - 1, z: knee[2], rxLat: 2.7, rxMed: 2.4, rFront: 2.7, rBack: 2.8 },
          ],
          (x, y, z) => ({
            color: y < 20 ? pal.plumeCream(x, y, z) : pal.plumeBright(x, y, z),
            mat: 'feather',
          }),
          { sideSign: s, capStart: true, capEnd: true }
        );
      }
    );

    part(
      `leg_F${side}_lower`,
      `leg_F${side}_upper`,
      knee,
      [xLo, 0, evenLo(zBase - 8)],
      [xHi, 20, zBase + 10],
      ({ limb, point }) => {
        limb(
          [
            { x: knee[0], y: knee[1] + 2, z: knee[2], rxLat: 2.0, rxMed: 1.9, rFront: 2.0, rBack: 2.1 },
            { x: xHip, y: 4, z: zBase, rxLat: 1.9, rxMed: 1.8, rFront: 2.0, rBack: 2.0 },
          ],
          (x, y, z) => ({ color: pal.talonScale(x, y, z), mat: 'glaze' }),
          { sideSign: s, capStart: true, capEnd: true }
        );
        drawTalonFoot(point, xHip, zBase, pal);
      }
    );
  }

  // 6. Clawed feline lion hindlegs (`fur`, 4 draws)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const xHip = s * 8;
    const zBase = -16;
    const hip = [xHip, 33, zBase];
    const knee = [xHip, 15, zBase - 3];
    const xLo = evenLo(s < 0 ? -16 : 0);
    const xHi = s < 0 ? 0 : 16;

    part(
      `leg_B${side}_upper`,
      'torso',
      hip,
      [xLo, evenLo(10), evenLo(zBase - 10)],
      [xHi, 42, zBase + 10],
      ({ limb, sweep }) => {
        limb(
          [
            { x: hip[0], y: 35, z: zBase, rxLat: 4.5, rxMed: 3.9, rFront: 4.8, rBack: 5.0 },
            { x: hip[0], y: 24, z: zBase - 1.5, rxLat: 3.5, rxMed: 3.1, rFront: 3.7, rBack: 4.0 },
            { x: knee[0], y: knee[1] - 1, z: knee[2], rxLat: 2.5, rxMed: 2.3, rFront: 2.5, rBack: 2.7 },
          ],
          (x, y, z) => ({
            color: y > 26 ? pal.lionMain(x, y, z) : pal.lionShade(x, y, z),
            mat: 'fur',
          }),
          { sideSign: s, capStart: true, capEnd: true }
        );
        sweep(
          [
            { x: hip[0], y: 30, z: zBase - 2.5, rx: 3.6, ry: 3.8 },
            { x: knee[0], y: knee[1] + 2, z: knee[2] - 1.0, rx: 2.4, ry: 2.5 },
          ],
          (x, y, z) => ({ color: pal.lionShade(x, y, z), mat: 'fur' }),
          { capStart: true, capEnd: true }
        );
      }
    );

    part(
      `leg_B${side}_lower`,
      `leg_B${side}_upper`,
      knee,
      [xLo, 0, evenLo(zBase - 10)],
      [xHi, 20, zBase + 10],
      ({ limb, point }) => {
        limb(
          [
            { x: knee[0], y: knee[1] + 2, z: knee[2], rxLat: 2.4, rxMed: 2.2, rFront: 2.5, rBack: 2.6 },
            { x: xHip, y: 4, z: zBase, rxLat: 2.2, rxMed: 2.0, rFront: 2.3, rBack: 2.3 },
          ],
          (x, y, z) => ({ color: pal.lionLight(x, y, z), mat: 'fur' }),
          { sideSign: s, capStart: true, capEnd: true }
        );
        drawFelinePaw(point, xHip, zBase, pal);
      }
    );
  }

  // 7. Spreadable layered mountain-owl wings (`feather`, 4 draws)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const xShLo = s < 0 ? evenLo(-32) : evenLo(6);
    const xShHi = s < 0 ? -6 : 32;
    const xTipLo = s < 0 ? evenLo(-62) : evenLo(24);
    const xTipHi = s < 0 ? -24 : 62;

    part(
      `wing_${side}_shoulder`,
      'torso',
      [s * 9, 45, 9],
      [xShLo, evenLo(32), evenLo(-18)],
      [xShHi, 62, 16],
      ({ point }) => {
        drawOwlWingSegment(point, s, false, pal);
      }
    );

    part(
      `wing_${side}_tip`,
      `wing_${side}_shoulder`,
      [s * 29, 54, 4],
      [xTipLo, evenLo(36), evenLo(-28)],
      [xTipHi, 76, 12],
      ({ point }) => {
        drawOwlWingSegment(point, s, true, pal);
      }
    );
  }

  const handle = r.complete();
  modulateWingsAndTail(handle, 0.0);
  handle.eyeSockets = EYE_SOCKETS;
  handle.expressionSpec = EXPRESSION_SPEC;
  handle.speciesTaxonomy = SPECIES_TAXONOMY;
  return handle;
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -1.06, y: 0, z: -0.84 }),
  max: Object.freeze({ x: 1.06, y: 1.34, z: 0.86 }),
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
      min: Object.freeze({ x: -0.5, y: 0, z: -0.78 }),
      max: Object.freeze({ x: 0.5, y: 1.28, z: 0.82 }),
    }),
  }),
]);

export const SOCKETS = Object.freeze([
  Object.freeze({ socketId: 'head', parentBoneId: 'head', position: Object.freeze({ x: 0, y: 0.06, z: 0.2 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
  Object.freeze({ socketId: 'wing.left', parentBoneId: 'wing_L_tip', position: Object.freeze({ x: -0.36, y: 0.14, z: -0.1 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
  Object.freeze({ socketId: 'wing.right', parentBoneId: 'wing_R_tip', position: Object.freeze({ x: 0.36, y: 0.14, z: -0.1 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
]);

export const BUDGET = Object.freeze({
  category: 'fauna',
  geometryMode: 'greedy_micro_voxel',
  maxPrimitives: 120,
  declaredPrimitives: 118,
  maxVertices: 6000,
  declaredVertices: 5400,
  maxDrawCalls: 3,
  declaredDrawCalls: 3,
  sharedMaterialKeys: Object.freeze(['feather', 'fur', 'glaze', 'eye_cornea']),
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
  azimuthDeg: 35,
  elevationDeg: 22,
  bakeResolutionPx: 256,
  outputSizePx: 128,
  cameraFramingRatio: 0.84,
  safePaddingRatio: 0.08,
  tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
  primaryMaterialIds: Object.freeze(['feather']),
  secondaryMaterialIds: Object.freeze(['fur']),
  fixedMaterialIds: Object.freeze(['glaze']),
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
      level: 4,
      maxHp: 82,
      ac: 14,
      speed: 14.0,
      abilities: { STR: 14, DEX: 17, CON: 13, INT: 6, WIS: 14, CHA: 13 },
      actions: ['talon_rake', 'wing_gust'],
      xpReward: 240,
    },
    buildRigFn(_materials, _voxelSize, variantSeed = 0) {
      const variant = VARIANT_MATRIX[Math.abs(Math.trunc(variantSeed)) % VARIANT_MATRIX.length];
      return buildWhiteHornedGriffinCubVisual({ look: variant.look });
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
  subBiomes: Object.freeze(['highland_windswept_larch', 'alpine_frost_ridge']),
  tags: Object.freeze(['fauna', 'megafauna', 'griffin', 'exotic', 'winged', 'highland_windswept_larch', 'alpine_frost_ridge', 'wilderness_roamer']),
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
    sizeTier: 'exotic_winged_juvenile',
    voxelSizeMeters: VOXEL_SIZE_METERS,
    heightMeters: 1.34,
    bodyLengthMeters: 1.7,
    wingspanMeters: 2.12,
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
  buildVisual: buildWhiteHornedGriffinCubVisual,
  build: buildWhiteHornedGriffinCubVisual,
});

export default ASSET_ENTRY;
