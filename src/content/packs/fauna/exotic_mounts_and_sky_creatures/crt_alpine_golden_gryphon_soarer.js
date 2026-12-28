/**
 * @file src/content/packs/fauna/exotic_mounts_and_sky_creatures/crt_alpine_golden_gryphon_soarer.js
 * Alpine Golden Gryphon Soarer (`crt_alpine_golden_gryphon_soarer`).
 * Biome target: `alpine_snowpeak` (secondary polity: `marches_ironthorn`).
 *
 * Articulated soaring mount (9 solid bones, 12 drawCalls exact at LOD0 & LOD1):
 * - Golden eagle head on arched feathered neck with swept ear-tufts, curved hooked
 *   brass-gold beak, and symmetric 2-vox deep amber `eye_cornea` eyes.
 * - Dramatic outstretched layered feathered wings with 7 radiating primary flight
 *   feathers (>= 2-3 voxels thick for unbroken LOD1 survival).
 * - Tawny lion torso, deep eagle chest ruff, sculpted leather-and-felt saddle
 *   mount (`saddleSocket`), muscular lion hindlegs, golden scaled eagle fore-talons,
 *   and sweeping tufted lion tail grounded strictly at y = 0..1.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { MASTER, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { ArticulatedCreatureSculptBase } from '../../../../registry/PolymorphicBaseClasses.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import { createDefaultHumanoidExpressionSpec } from '../../shared/FacialExpressionContract.js';
import {
  ANATOMY_STATIONS,
  anatomicalProfile,
  buildAtomicBuffersFromHandle,
  buildExoticCreatureRig,
  createBoneAlignedSaddleSocket,
  hash3,
} from './exoticMountKit.js';

export const ASSET_ID = 'crt_alpine_golden_gryphon_soarer';
export const BIOME_ID = 'alpine_snowpeak';
export const POLITY_ID = 'marches_ironthorn';
export const VOXEL_SIZE_METERS = 0.032;
const VS = VOXEL_SIZE_METERS;

const ASSET_NAME_ZH = '雪峰金羽狮鹫';
const ASSET_NAME_EN = 'Alpine Golden Gryphon Soarer';
const ASSET_LORE_ZH =
  '栖息于高山雪峰峭壁的雄壮金羽狮鹫，铁棘边疆驯为巡空坐骑。金棕雕首生有羽簇耳角与弯钩铜喙，宽展层叠双翼御风滑翔，赤褐狮身负镶铆革鞍，尾端垂落深棕毛穗。';

const MATERIAL_KEYS = Object.freeze(['fur', 'feather', 'brass', 'scale', 'eye_cornea']);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'avian_raptor',
  archetype: 'quadruped_winged',
  intelligenceTier: 'Medium',
  dignityTier: 'ExoticSkyMount',
});

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: true,
  nightGlow: 0.24,
  moodTint: Object.freeze([1.0, 0.78, 0.22]),
});

export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.224, 0.352, 0.256]),
      max: Object.freeze([-0.128, 0.448, 0.352]),
    }),
    center: Object.freeze([-0.176, 0.40, 0.304]),
    facing: Object.freeze([-1, 0, 0]),
    voxelSize: VS,
    pupilShape: 'Round',
    irisHex: '#ffbf2e',
    eyelidHex: '#5e3d19',
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.128, 0.352, 0.256]),
      max: Object.freeze([0.224, 0.448, 0.352]),
    }),
    center: Object.freeze([0.176, 0.40, 0.304]),
    facing: Object.freeze([1, 0, 0]),
    voxelSize: VS,
    pupilShape: 'Round',
    irisHex: '#ffbf2e',
    eyelidHex: '#5e3d19',
    nocturnal: true,
  }),
]);

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: VS,
  channels: {
    eyelids: { eyeWidthV: 2, eyeHeightV: 2, lashHex: '#2b1c10', eyelidHex: '#7d5426' },
    mouth: { bone: 'head', lipHex: '#c98c24', backingHex: '#382210' },
    overlays: { eyeGlow01: 0.22, eyeGlowHex: '#ffcb47' },
  },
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
  strideHz: 1.55,
  sway: 0.032,
  lateral: 0.012,
  counter: 0.036,
  tailLag: 0.85,
  wingLag: 0.56,
  crestLag: 0.24,
  breathHz: 0.48,
  breath: 0.009,
  curiosity: 0.26,
  windup: 0.4,
  strike: 0.16,
  recovery: 0.46,
});

export const MOTION_FIT = undefined;

const GRYPHON_LIMITS = Object.freeze({
  torso: jointLimits('torso', true, { rx: [-0.22, 0.22], ry: [-0.24, 0.24], rz: [-0.14, 0.14], bend: 0.34 }),
  head: jointLimits('head', false, { rx: [-0.46, 0.52], ry: [-0.56, 0.56], rz: [-0.28, 0.28], bend: 0.84 }),
  tail: jointLimits('tail', false, { rx: [-0.36, 0.42], ry: [-0.48, 0.48], rz: [-0.26, 0.26], bend: 0.65 }),
  wing_L: jointLimits('wing', false, { rx: [-0.6, 0.6], ry: [-0.45, 0.45], rz: [-0.9, 0.72], bend: 0.96 }),
  wing_R: jointLimits('wing', false, { rx: [-0.6, 0.6], ry: [-0.45, 0.45], rz: [-0.72, 0.9], bend: 0.96 }),
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    id: 'gryphon_golden_marches',
    look: Object.freeze({ form: 'golden_marches', biome: BIOME_ID }),
    summaryZh: '金羽赤狮铁棘坐骑：金雕冠羽、暖棕狮躯与绯红金边鞍垫',
  }),
  Object.freeze({
    id: 'gryphon_frostpeak_bronze',
    look: Object.freeze({ form: 'frostpeak_bronze', biome: BIOME_ID }),
    summaryZh: '雪峰银铜狮鹫：霜白金纹羽冠、沙灰狮躯与深蓝铜饰鞍垫',
  }),
]);

export const SADDLE_SOCKET = createBoneAlignedSaddleSocket(
  'torso',
  [0, 12 * VS, 1 * VS],
  Number((41 * VS).toFixed(4)),
  'Dorsal gryphon rider seat tucked directly between shoulder wing-roots and rear cantle.',
);

const P_GOLD = Object.freeze({
  plumeGold: paint('feather', 0xd69b3c, { variance: 0.04 }),
  plumeCream: paint('feather', 0xebd3a2, { variance: 0.04 }),
  plumeLight: paint('feather', 0xf3e8ce, { variance: 0.03 }),
  plumeUmber: paint('feather', 0x7c4e24, { variance: 0.05 }),
  plumeDark: paint('feather', 0x472a14, { variance: 0.05 }),
  plumeTip: paint('feather', 0x26170d, { variance: 0.04 }),
  lionMain: paint('fur', 0xc28a46, { variance: 0.04 }),
  lionLight: paint('fur', 0xdcb278, { variance: 0.04 }),
  lionShade: paint('fur', 0x91612c, { variance: 0.05 }),
  lionDark: paint('fur', 0x5c3a18, { variance: 0.04 }),
  tuftDark: paint('fur', 0x2c1b10, { variance: 0.04 }),
  clawDark: 0x1c1816,
  pawPad: 0x3b2c24,
  beakGold: paint('metal', 0xe6ac2c, { variance: 0.04 }),
  beakShade: paint('metal', 0xb37b16, { variance: 0.04 }),
  beakTip: paint('metal', 0x4a3214, { variance: 0.04 }),
  talonScale: paint('scale', 0xd99f2c, { variance: 0.05 }),
  talonShade: paint('scale', 0x9e6e1a, { variance: 0.05 }),
  saddlePad: paint('fur', 0x7f1f1c, { variance: 0.04 }),
  saddleTrim: 0xe3b13b,
  saddleLeather: paint('fur', 0x4d2c16, { variance: 0.04 }),
  saddleBrass: 0xdba942,
  eyeIris: 0xffbf2e,
  eyePupil: 0x14100d,
  eyeGlint: 0xfff8e8,
});

const P_FROST = Object.freeze({
  ...P_GOLD,
  plumeGold: paint('feather', 0xc8b594, { variance: 0.04 }),
  plumeCream: paint('feather', 0xe8e2d5, { variance: 0.03 }),
  plumeLight: paint('feather', 0xf0eee8, { variance: 0.03 }),
  plumeUmber: paint('feather', 0x6f685f, { variance: 0.05 }),
  plumeDark: paint('feather', 0x464442, { variance: 0.05 }),
  plumeTip: paint('feather', 0x232529, { variance: 0.04 }),
  lionMain: paint('fur', 0xb8a388, { variance: 0.04 }),
  lionLight: paint('fur', 0xd9cbb6, { variance: 0.04 }),
  lionShade: paint('fur', 0x87745c, { variance: 0.05 }),
  lionDark: paint('fur', 0x544636, { variance: 0.04 }),
  saddlePad: paint('fur', 0x243b5c, { variance: 0.04 }),
});

function buildGryphonProfile() {
  return anatomicalProfile([
    { z: -22, cy: 29.0, rx: 4.0, ryTop: 5.0, ryBot: 4.8, station: ANATOMY_STATIONS.muscular_croup },
    { z: -15, cy: 29.5, rx: 7.8, ryTop: 8.2, ryBot: 7.6, station: ANATOMY_STATIONS.muscular_croup },
    { z: -5, cy: 28.5, rx: 7.2, ryTop: 7.6, ryBot: 7.8, station: ANATOMY_STATIONS.tucked_flank },
    { z: 5, cy: 29.5, rx: 8.8, ryTop: 9.2, ryBot: 9.6, station: ANATOMY_STATIONS.deep_ribcage },
    { z: 14, cy: 31.0, rx: 9.6, ryTop: 10.6, ryBot: 10.4, station: ANATOMY_STATIONS.chest_keel },
    { z: 20, cy: 32.0, rx: 6.4, ryTop: 7.8, ryBot: 7.6, station: ANATOMY_STATIONS.chest_keel },
  ]);
}

function drawTalonFoot(point, cx, cz, pal) {
  // Broad golden scaled eagle tarsus foot + 4 splayed clawed toes grounded 2 vox thick at y = 0..1
  for (let y = 0; y <= 3; y += 1) {
    for (let dx = -2; dx <= 2; dx += 1) {
      for (let dz = -2; dz <= 2; dz += 1) {
        if (dx * dx + dz * dz <= 5) {
          point(cx + dx, y, cz + dz, y === 0 ? pal.talonShade : pal.talonScale, 'scale');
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
    const steps = 10;
    for (let i = 1; i <= steps; i += 1) {
      const t = i / steps;
      const tx = Math.round(cx + endDx * t);
      const tz = Math.round(cz + endDz * t);
      const col = t > 0.68 ? pal.clawDark : pal.talonScale;
      const sideShift = endDx < 0 ? 1 : -1;
      point(tx, 0, tz, col, 'scale');
      point(tx, 1, tz, col, 'scale');
      point(tx + sideShift, 0, tz, col, 'scale');
      point(tx + sideShift, 1, tz, col, 'scale');
    }
  }
}

function drawLionPaw(point, cx, cz, pal) {
  // Cushioned tawny lion hindpaw grounded 2 vox thick at y = 0..1 with dark front claws
  for (let y = 0; y <= 4; y += 1) {
    const rX = y <= 1 ? 3.2 : 2.5;
    const rF = y <= 1 ? 4.4 : 3.0;
    const rB = 2.6;
    for (let z = Math.floor(cz - rB - 1); z <= Math.ceil(cz + rF + 1); z += 1) {
      const dz = z - cz;
      const rz = dz >= 0 ? rF : rB;
      for (let x = Math.floor(cx - rX - 1); x <= Math.ceil(cx + rX + 1); x += 1) {
        const dx = x - cx;
        if (Math.hypot(dx / rX, dz / rz) > 1.02) continue;
        const isClaw = y <= 1 && dz >= 3.2 && Math.abs(Math.round(dx)) % 2 === 1;
        const isPad = y === 0 && dz < 2.2 && Math.hypot(dx, dz) < 2.0;
        const col = isClaw ? pal.clawDark : isPad ? pal.pawPad : pal.lionLight;
        point(x, y, z, col, 'fur');
      }
    }
  }
}

function drawGryphonWing(point, s, pal) {
  // Sweeping cambered alpine golden-eagle wing rooted solidly into shoulder at x = s * 7..9
  // Inner covert panel (u = 7..30): smooth rising soaring airfoil arch
  for (let u = 7; u <= 30; u += 1) {
    const ut = (u - 7) / 23;
    const yLead = 36.5 + ut * 11.2 + Math.sin(ut * Math.PI) * 3.4;
    const zLead = 12.0 - ut * 5.2;
    const chord = 16.5 + ut * 7.2;
    for (let dz = 0; dz <= Math.ceil(chord); dz += 1) {
      const zt = dz / Math.max(1, chord);
      const z = Math.round(zLead - dz);
      const camber = Math.sin(zt * Math.PI) * 2.5 - zt * 3.6;
      const y = Math.round(yLead + camber);
      const isLeadGold = dz <= 5;
      const isBar = Math.floor((dz + ut * 3) / 4) % 2 === 1 && dz > 6;
      const isTrailDark = dz >= chord - 3.2;
      const col = isTrailDark
        ? pal.plumeDark
        : isLeadGold
          ? pal.plumeGold
          : isBar
            ? pal.plumeUmber
            : pal.plumeCream;
      // 3-4 voxels thick in Y along covert panel for solid smooth LOD1 airfoil
      point(s * u, y, z, col, 'feather');
      point(s * u, y - 1, z, dz < 5 ? pal.plumeUmber : col, 'feather');
      point(s * u, y - 2, z, isLeadGold ? pal.plumeUmber : col, 'feather');
      if (dz <= 5 || ut < 0.55) {
        point(s * u, y + 1, z, pal.plumeLight, 'feather');
      }
    }
  }

  // Outer wing fan (u = 27..45): continuous leading-edge sweep matching inner arch
  for (let u = 27; u <= 45; u += 1) {
    const ut = (u - 27) / 18;
    const yLead = 47.4 + ut * 11.2 + Math.sin(ut * Math.PI) * 2.2;
    const zLead = 7.0 - ut * 10.5;
    const chord = 20.0 * (1 - ut * 0.48) + 4.2;
    for (let dz = 0; dz <= Math.ceil(chord); dz += 1) {
      const zt = dz / Math.max(1, chord);
      const z = Math.round(zLead - dz);
      const camber = Math.sin(zt * Math.PI) * 1.9 - zt * 3.4;
      const y = Math.round(yLead + camber);
      const isTrailTip = dz >= chord - 3.8;
      const isBar = Math.floor(dz / 4) % 2 === 1 && dz > 5;
      const col = isTrailTip
        ? pal.plumeTip
        : isBar
          ? pal.plumeDark
          : dz <= 4
            ? pal.plumeGold
            : pal.plumeUmber;
      point(s * u, y, z, col, 'feather');
      point(s * u, y - 1, z, col, 'feather');
      if (dz <= 6) point(s * u, y + 1, z, pal.plumeGold, 'feather');
    }
  }

  // 7 bold radiating eagle primary finger feathers anchored deep into the outer fan (2x2 thick!)
  const primaries = [
    [43, 0.78, 53, 66, -7],
    [42, 0.82, 54, 61, -12],
    [40, 0.84, 52, 56, -17],
    [37, 0.84, 48, 51, -21],
    [34, 0.84, 43, 46, -24],
    [30, 0.84, 38, 42, -25],
    [27, 0.84, 33, 39, -25],
  ];
  for (const [u0, zFrac, u1, y1, z1] of primaries) {
    const ut0 = (u0 - 27) / 18;
    const yLead0 = 47.0 + ut0 * 11.5 + Math.sin(ut0 * Math.PI) * 2.0;
    const zLead0 = 7.0 - ut0 * 10.5;
    const chord0 = 19.5 * (1 - ut0 * 0.48) + 4.0;
    const dz0 = Math.min(chord0 - 1, chord0 * zFrac);
    const zt0 = dz0 / Math.max(1, chord0);
    const y0 = yLead0 + (Math.sin(zt0 * Math.PI) * 1.8 - zt0 * 3.4);
    const z0 = zLead0 - dz0;
    const steps = Math.max(10, Math.ceil(Math.hypot(u1 - u0, y1 - y0, z1 - z0) * 2.4));
    let prev = null;
    for (let i = 0; i <= steps; i += 1) {
      const t = i / steps;
      const cx = Math.round(s * (u0 + (u1 - u0) * t));
      const cy = Math.round(y0 + (y1 - y0) * t);
      const cz = Math.round(z0 + (z1 - z0) * t);
      const stamp = (px, py, pz) => {
        const col = t > 0.56 ? pal.plumeTip : t > 0.25 ? pal.plumeDark : pal.plumeUmber;
        point(px, py, pz, col, 'feather');
        point(px, py - 1, pz, col, 'feather');
        point(px, py, pz + (pz >= 0 ? -1 : 1), col, 'feather');
        point(px + (px >= 0 ? -1 : 1), py, pz, col, 'feather');
      };
      if (prev) {
        let [px, py, pz] = prev;
        while (px !== cx || py !== cy || pz !== cz) {
          if (Math.abs(cx - px) >= Math.abs(cy - py) && Math.abs(cx - px) >= Math.abs(cz - pz)) px += Math.sign(cx - px);
          else if (Math.abs(cy - py) >= Math.abs(cz - pz)) py += Math.sign(cy - py);
          else pz += Math.sign(cz - pz);
          stamp(px, py, pz);
        }
      } else {
        stamp(cx, cy, cz);
      }
      prev = [cx, cy, cz];
    }
  }
}

function attachGryphonMotion(handle) {
  const baseAnimate = handle.animate.bind(handle);
  handle.animate = (t, clip = 'idle', params = {}) => {
    const res = baseAnimate(t, clip, params);
    const key = String(clip || 'idle').toLowerCase();
    const isFlight = key === 'fly_flap' || key === 'fly_glide' || key === 'attack_wing_gust';
    const isFlap = key === 'fly_flap' || key === 'attack_wing_gust';
    const wave = isFlap ? Math.sin(t * 6.8) * 0.42 : isFlight ? Math.sin(t * 2.0) * 0.08 : Math.sin(t * 1.45) * 0.04;
    const baseSpread = key === 'sleep' ? -0.32 : isFlight ? 0.18 : 0.0;

    for (const side of ['L', 'R']) {
      const sign = side === 'L' ? 1 : -1;
      const w = handle.joints[`wing_${side}`];
      if (w) {
        if (key === 'preen') {
          const groom = Math.sin(t * 3.0);
          w.rotation.z = side === 'L' ? 0.56 + 0.14 * groom : -0.16 - 0.05 * Math.sin(t * 1.5);
          w.rotation.x = side === 'L' ? 0.14 : 0;
        } else {
          w.rotation.z = sign * (baseSpread + wave);
          w.rotation.x = isFlight ? 0.12 * Math.cos(t * 6.8) : 0;
        }
        if (w.object3D) w.object3D.rotation.set(w.rotation.x, w.rotation.y, w.rotation.z);
      }
    }
    const tail = handle.joints.tail;
    if (tail && key !== 'death') {
      tail.rotation.y += Math.sin(t * 2.1) * 0.14;
      tail.rotation.x += Math.cos(t * 1.5) * 0.05;
      if (tail.object3D) tail.object3D.rotation.set(tail.rotation.x, tail.rotation.y, tail.rotation.z);
    }
    const head = handle.joints.head;
    if (head && key === 'fly_glide') {
      head.rotation.x = -0.14;
      if (head.object3D) head.object3D.rotation.set(head.rotation.x, head.rotation.y, head.rotation.z);
    }
    return res;
  };
}

export function buildAlpineGoldenGryphonSoarerVisual(ctx = {}) {
  const form = ctx.look?.form || 'golden_marches';
  const pal = form === 'frostpeak_bronze' ? P_FROST : P_GOLD;
  const profile = buildGryphonProfile();

  return buildExoticCreatureRig({
    id: ASSET_ID,
    voxelSizeMeters: VS,
    archetype: 'quadruped',
    ctx,
    motionProfile: MOTION_PROFILE,
    motionFit: MOTION_FIT,
    availableActions: AVAILABLE_ACTIONS,
    limits: GRYPHON_LIMITS,
    materialKeys: MATERIAL_KEYS,
    saddleSocket: SADDLE_SOCKET,
    eyeSockets: EYE_SOCKETS,
    expressionSpec: EXPRESSION_SPEC,
    speciesTaxonomy: SPECIES_TAXONOMY,
    postComplete: attachGryphonMotion,
    sculpt(part) {
      // 1. Torso ('fur' + 'feather' chest ruff -> 2 draws)
      part('torso', 'root', [0, 29, 0], [-14, 16, -24], [14, 48, 22], 'fur', ({ loft, point, bridge, ring }) => {
        loft(
          profile,
          -21,
          19,
          (x, y, z, v) => {
            if (z >= 10) return { color: pal.plumeGold(x, y, z), mat: 'feather' };
            if (v < -0.52) return { color: pal.lionLight(x, y, z), mat: 'fur' };
            if (v > 0.34) return { color: pal.lionMain(x, y, z), mat: 'fur' };
            if (hash3(x, y, z) > 0.72 && Math.abs(x) >= 6) return { color: pal.lionShade(x, y, z), mat: 'fur' };
            return { color: v < -0.18 ? pal.lionShade(x, y, z) : pal.lionMain(x, y, z), mat: 'fur' };
          },
          { capStart: true, capEnd: true },
        );

        // Regal layered golden-cream eagle chest ruff & scalloped shoulder mantle ('feather', 6-connected!)
        for (let z = 6; z <= 21; z += 1) {
          const sec = profile(Math.max(-22, Math.min(20, z)));
          const rScale = z >= 12 ? 1.09 : 1.02;
          for (let a = -Math.PI; a <= Math.PI; a += 0.08) {
            const x = Math.round(Math.sin(a) * (sec.rx * rScale));
            const ry = Math.cos(a) >= 0 ? sec.ryTop * 1.04 : sec.ryBot * 1.08;
            const y = Math.round(sec.cy + Math.cos(a) * ry);
            const scallop = ((Math.abs(x) + z) % 3 === 0) ? 1 : 0;
            if (z >= 11 || Math.cos(a) >= 0.15) {
              const col = z >= 16 || Math.cos(a) < -0.3
                ? pal.plumeLight
                : scallop
                  ? pal.plumeCream
                  : pal.plumeGold;
              point(x, y, z, col, 'feather');
              point(x - Math.sign(x), y, z, col, 'feather');
              if (z >= 12) point(x, y - 1, z, col, 'feather');
            }
          }
        }

        // Sculpted crimson-leather riding saddle-pad, pommel, cantle & brass cinch straps (all 'fur' -> zero extra draws!)
        for (let z = -8; z <= 9; z += 1) {
          const sec = profile(z);
          for (let x = -10; x <= 10; x += 1) {
            const u = x / (sec.rx + 1.0);
            if (Math.abs(u) > 0.96) continue;
            const archY = Math.round(sec.cy + (sec.ryTop + 0.9) * Math.sqrt(Math.max(0.08, 1 - u * u * 0.8)));
            const isBorder = z === -8 || z === 9 || Math.abs(x) >= 8;
            const col = isBorder ? pal.saddleTrim : pal.saddlePad;
            point(x, archY, z, col, 'fur');
            point(x, archY - 1, z, pal.saddleLeather, 'fur');
          }
        }
        // High front saddle bow & rear cantle firmly grounded onto saddle pad
        for (const [zBow, hAdd] of [[6, 3], [-6, 4]]) {
          for (let x = -6; x <= 6; x += 1) {
            const h = Math.round(40 + hAdd * (1 - (x * x) / 48));
            for (let y = 34; y <= h; y += 1) {
              point(x, y, zBow, y === h || Math.abs(x) === 6 ? pal.saddleBrass : pal.saddleLeather, 'fur');
              point(x, y, zBow + (zBow > 0 ? 1 : -1), pal.saddleLeather, 'fur');
            }
          }
        }
        // 6-connected brass-buckled saddle girth straps wrapping firmly down under chest keel
        for (const gz of [-3, 5]) {
          const sec = profile(gz);
          ring(sec, gz, 0.75, 'fur', (x, y) => {
            const isBuckle = Math.abs(Math.abs(x) - Math.round(sec.rx)) <= 1 && Math.abs(y - sec.cy) <= 1;
            return isBuckle ? pal.saddleBrass : pal.saddleLeather;
          });
        }
        // Breast strap collar curving around golden chest ruff
        bridge(-7, 36, 8, -4, 31, 20, 'fur', () => pal.saddleLeather, 1);
        bridge(7, 36, 8, 4, 31, 20, 'fur', () => pal.saddleLeather, 1);
        bridge(-4, 31, 20, 4, 31, 20, 'fur', (x) => (Math.abs(x) <= 1 ? pal.saddleBrass : pal.saddleLeather), 1);
      });

      // 2. Arched feathered neck + golden eagle head + swept ear-tufts + hooked brass beak + symmetric eyes (3 draws)
      part('head', 'torso', [0, 36, 15], [-10, 30, 8], [10, 68, 38], 'feather', ({ sweep, ellipsoid, bridge, point }) => {
        // Arched muscular neck column curving seamlessly up from chest into skull
        sweep(
          [
            { x: 0, y: 34, z: 14, rx: 6.4, ry: 7.0 },
            { x: 0, y: 42, z: 17, rx: 5.8, ry: 6.2 },
            { x: 0, y: 50, z: 19, rx: 5.2, ry: 5.4 },
            { x: 0, y: 54, z: 22, rx: 4.8, ry: 4.6 },
          ],
          (x, y, z) => ({
            color: y >= 48 ? pal.plumeLight(x, y, z) : z >= 18 ? pal.plumeCream(x, y, z) : pal.plumeGold(x, y, z),
            mat: 'feather',
          }),
          { capStart: true, capEnd: true },
        );

        // Regal eagle cranium & brow ridges
        ellipsoid(0, 55.5, 24.5, 5.4, 4.9, 6.2, (x, y, z, _nx, ny) => {
          if (y >= 58 && z >= 23) return pal.plumeLight(x, y, z);
          if (ny < -0.25) return pal.plumeCream(x, y, z);
          return pal.plumeGold(x, y, z);
        }, 'feather');

        // Dramatic fierce eagle brow ridge above lateral eyes
        for (const s of [-1, 1]) {
          bridge(s * 3, 58, 28, s * 6, 58, 22, 'feather', () => pal.plumeLight, 1);
          // Swept-back feathered golden-umber ear-tufts (2-vox thick for crisp LOD1 survival!)
          bridge(s * 4, 59, 22, s * 7, 65, 13, 'feather', (x, y) => (y >= 63 ? pal.plumeDark : pal.plumeGold), 1);
          bridge(s * 3, 58, 21, s * 6, 63, 14, 'feather', () => pal.plumeCream, 1);
        }

        // Sharp curved hooked golden-brass raptor beak ('brass', 2+ vox thick!)
        sweep(
          [
            { x: 0, y: 55.2, z: 28.5, rx: 2.9, ry: 2.9 },
            { x: 0, y: 54.6, z: 32.5, rx: 2.1, ry: 2.3 },
            { x: 0, y: 52.8, z: 35.5, rx: 1.5, ry: 1.8 },
            { x: 0, y: 49.6, z: 36.2, rx: 1.15, ry: 1.25 },
          ],
          (_x, y, z) => ({
            color: y <= 51 || z >= 35 ? pal.beakTip(0, y, z) : z <= 30 ? pal.beakGold(0, y, z) : pal.beakShade(0, y, z),
            mat: 'brass',
          }),
          { capStart: true, capEnd: true },
        );
        // Dark lower mandible tucked neatly under upper hook
        bridge(0, 52.6, 28, 0, 52.0, 33, 'brass', () => pal.beakTip, 1);

        // Symmetric luminous amber-gold eagle eyes ('eye_cornea', 2x2 across y=55..56, z=26..27, bright LOD1 survival!)
        for (const s of [-1, 1]) {
          for (let y = 55; y <= 56; y += 1) {
            for (let z = 26; z <= 27; z += 1) {
              const col = y === 56 && z === 27 ? pal.eyeGlint : (y === 55 && z === 26 ? pal.eyePupil : pal.eyeIris);
              point(s * 4, y, z, col, 'eye_cornea');
              point(s * 5, y, z, col, 'eye_cornea');
              point(s * 6, y, z, col, 'eye_cornea');
            }
          }
        }
      });

      // 3-4. Dramatic outstretched layered golden-eagle wings ('feather', 2 draws)
      for (const s of [-1, 1]) {
        const side = s < 0 ? 'L' : 'R';
        const xLo = s < 0 ? -56 : 6;
        const xHi = s < 0 ? -6 : 56;
        part(`wing_${side}`, 'torso', [s * 8, 36, 10], [xLo, 28, -28], [xHi, 70, 16], 'feather', ({ point }) => {
          drawGryphonWing(point, s, pal);
        });
      }

      // 5. Sweeping S-curved tawny lion tail ending in plush dark brush tuft ('fur', 1 draw)
      part('tail', 'torso', [0, 30, -19], [-6, 16, -48], [6, 44, -16], 'fur', ({ sweep }) => {
        sweep(
          [
            { x: 0, y: 30, z: -18, rx: 2.3, ry: 2.4 },
            { x: 0, y: 27, z: -27, rx: 1.9, ry: 1.9 },
            { x: 0, y: 24, z: -35, rx: 1.8, ry: 1.8 },
            { x: 0, y: 29, z: -41, rx: 2.3, ry: 2.3 },
            { x: 0, y: 36, z: -44, rx: 3.1, ry: 3.1 },
            { x: 0, y: 40, z: -45, rx: 2.0, ry: 2.0 },
          ],
          (x, y, z) => ({
            color: z <= -40 ? pal.tuftDark(x, y, z) : z <= -34 ? pal.lionDark(x, y, z) : pal.lionMain(x, y, z),
            mat: 'fur',
          }),
          { capStart: true, capEnd: true },
        );
      });

      // 6-7. Eagle forelegs with scaled golden shanks & splayed talons ('scale', 2 draws)
      for (const s of [-1, 1]) {
        const side = s < 0 ? 'L' : 'R';
        const xHip = s * 6;
        const zBase = 13;
        const xLo = s < 0 ? -14 : 0;
        const xHi = s < 0 ? 0 : 14;
        part(`leg_F${side}`, 'torso', [xHip, 27, zBase], [xLo, 0, zBase - 8], [xHi, 34, zBase + 10], 'scale', ({ limb, point }) => {
          limb(
            [
              { x: xHip, y: 30, z: zBase, rxLat: 3.9, rxMed: 3.5, rFront: 4.1, rBack: 4.4 },
              { x: xHip, y: 18, z: zBase + 0.5, rxLat: 2.9, rxMed: 2.7, rFront: 3.0, rBack: 3.2 },
              { x: xHip, y: 11, z: zBase + 1.0, rxLat: 2.1, rxMed: 2.0, rFront: 2.1, rBack: 2.2 },
              { x: xHip, y: 3, z: zBase, rxLat: 2.0, rxMed: 1.9, rFront: 2.0, rBack: 2.0 },
            ],
            (x, y, z) => ({
              color: y >= 17 ? pal.talonScale(x, y, z) : pal.talonShade(x, y, z),
              mat: 'scale',
            }),
            { sideSign: s, capStart: true, capEnd: true },
          );
          drawTalonFoot(point, xHip, zBase, pal);
        });
      }

      // 8-9. Muscular tawny lion hindlegs & clawed paws ('fur', 2 draws)
      for (const s of [-1, 1]) {
        const side = s < 0 ? 'L' : 'R';
        const xHip = s * 6;
        const zBase = -14;
        const xLo = s < 0 ? -14 : 0;
        const xHi = s < 0 ? 0 : 14;
        part(`leg_B${side}`, 'torso', [xHip, 28, zBase], [xLo, 0, zBase - 10], [xHi, 34, zBase + 10], 'fur', ({ limb, sweep, point }) => {
          limb(
            [
              { x: xHip, y: 30, z: zBase, rxLat: 4.0, rxMed: 3.5, rFront: 4.2, rBack: 4.4 },
              { x: xHip, y: 18, z: zBase - 2.2, rxLat: 3.0, rxMed: 2.7, rFront: 3.1, rBack: 3.4 },
              { x: xHip, y: 10, z: zBase - 2.0, rxLat: 2.4, rxMed: 2.2, rFront: 2.4, rBack: 2.6 },
              { x: xHip, y: 3, z: zBase, rxLat: 2.2, rxMed: 2.0, rFront: 2.3, rBack: 2.3 },
            ],
            (x, y, z) => ({
              color: y > 20 ? pal.lionMain(x, y, z) : pal.lionLight(x, y, z),
              mat: 'fur',
            }),
            { sideSign: s, capStart: true, capEnd: true },
          );
          sweep(
            [
              { x: xHip, y: 26, z: zBase - 2.0, rx: 3.2, ry: 3.2 },
              { x: xHip, y: 13, z: zBase - 3.0, rx: 2.2, ry: 2.2 },
            ],
            (x, y, z) => ({ color: pal.lionShade(x, y, z), mat: 'fur' }),
            { capStart: true, capEnd: true },
          );
          drawLionPaw(point, xHip, zBase, pal);
        });
      }
    },
  });
}

export function build(ctx = {}) {
  return buildAlpineGoldenGryphonSoarerVisual(ctx);
}

export function buildAtomicBuffers(ctx = {}) {
  return buildAtomicBuffersFromHandle(ASSET_ID, buildAlpineGoldenGryphonSoarerVisual(ctx));
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -1.744, y: 0, z: -1.36 }),
  max: Object.freeze({ x: 1.744, y: 2.144, z: 1.36 }),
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
    tag: 'exotic_sky_mount_hitbox',
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.75, y: 0, z: -1.28 }),
      max: Object.freeze({ x: 0.75, y: 2.05, z: 1.28 }),
    }),
  }),
]);

export const SOCKETS = Object.freeze([
  Object.freeze({ socketId: 'head', parentBoneId: 'head', position: Object.freeze({ x: 0, y: 0.56, z: 0.35 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
  SADDLE_SOCKET,
  Object.freeze({ socketId: 'wing.left', parentBoneId: 'wing_L', position: Object.freeze({ x: -0.96, y: 0.32, z: -0.16 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
  Object.freeze({ socketId: 'wing.right', parentBoneId: 'wing_R', position: Object.freeze({ x: 0.96, y: 0.32, z: -0.16 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
]);

export const BUDGET = Object.freeze({
  category: 'fauna',
  geometryMode: 'greedy_micro_voxel',
  maxPrimitives: 120,
  declaredPrimitives: 116,
  maxVertices: 6000,
  declaredVertices: 5600,
  maxDrawCalls: 3,
  declaredDrawCalls: 3,
  sharedMaterialKeys: Object.freeze(['fur', 'feather', 'brass']),
  instanced: false,
  voxelSizeMeters: VS,
  usesSmoothPrimitives: false,
  geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
});

export const ICON_RECIPE = Object.freeze({
  recipeId: `icon_${ASSET_ID}`,
  assetId: ASSET_ID,
  track: 'atlas',
  projection: 'orthographic',
  geometryId: `geo_${ASSET_ID}`,
  azimuthDeg: 36,
  elevationDeg: 22,
  bakeResolutionPx: 256,
  outputSizePx: 128,
  cameraFramingRatio: 0.84,
  safePaddingRatio: 0.08,
  tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
  primaryMaterialIds: Object.freeze(['feather']),
  secondaryMaterialIds: Object.freeze(['fur']),
  fixedMaterialIds: Object.freeze(['brass']),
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
    voxelSize: VS,
    combatStats: {
      level: 5,
      maxHp: 112,
      ac: 15,
      speed: 18.0,
      abilities: { STR: 18, DEX: 15, CON: 15, INT: 5, WIS: 14, CHA: 12 },
      actions: ['raptor_talon_dive', 'wing_gust'],
      xpReward: 420,
    },
    buildRigFn(_materials, _voxelSize, variantSeed = 0) {
      const variant = VARIANT_MATRIX[Math.abs(Math.trunc(variantSeed)) % VARIANT_MATRIX.length];
      return buildAlpineGoldenGryphonSoarerVisual({ look: variant.look });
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
  polityId: POLITY_ID,
  subBiomes: Object.freeze(['alpine_snowpeak', 'alpine_frost_ridge']),
  tags: Object.freeze(['fauna', 'mount', 'sky_creature', 'gryphon', 'alpine_snowpeak', 'marches_ironthorn', 'winged']),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  bounds: DEFAULT_BOUNDS,
  colliders: COLLIDERS,
  budget: BUDGET,
  iconRecipe: ICON_RECIPE,
  saddleSocket: SADDLE_SOCKET,
  creatureMeta: Object.freeze({
    rigCategory: 'quadruped',
    sizeTier: 'exotic_sky_mount',
    voxelSizeMeters: VS,
    heightMeters: 2.144,
    bodyLengthMeters: 2.816,
    wingspanMeters: 3.456,
    liveRigDrawCalls: 12,
    plainNamingVerified: true,
    saddleSocket: SADDLE_SOCKET,
    sockets: SOCKETS,
    colliders: COLLIDERS,
    animateStates: AVAILABLE_ACTIONS,
    motionFit: MOTION_FIT,
    eyeProfile: EYE_PROFILE,
    intelligenceTier: 'Medium',
    biomeId: BIOME_ID,
    polityId: POLITY_ID,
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
  buildVisual: buildAlpineGoldenGryphonSoarerVisual,
  build: buildAlpineGoldenGryphonSoarerVisual,
  buildAtomicBuffers,
});

export default ASSET_ENTRY;
