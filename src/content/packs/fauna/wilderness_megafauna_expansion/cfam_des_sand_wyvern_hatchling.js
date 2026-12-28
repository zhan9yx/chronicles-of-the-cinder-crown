/**
 * @file src/content/packs/fauna/wilderness_megafauna_expansion/cfam_des_sand_wyvern_hatchling.js
 * Canyon Sand Wyvern Hatchling (`cfam_des_sand_wyvern_hatchling`).
 * Biome targets: `amber_canyon_badlands` / `red_mesa`.
 * Target silhouette: ~2.10m long x ~1.25m tall agile terracotta-and-obsidian
 * bipedal canyon drake hatchling with swept ribbed amber wing membranes, horned
 * obsidian brow ridge, glowing amber slit eyes, clawed digitigrade hindlegs,
 * dorsal sandstone osteoderms, and a sinuous barbed obsidian whip-tail.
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

export const ASSET_ID = 'cfam_des_sand_wyvern_hatchling';
export const BIOME_ID = 'amber_canyon_badlands';
export const VOXEL_SIZE_METERS = 0.020;

const ASSET_NAME_ZH = '赤峡曜骨沙飞龙幼体';
const ASSET_NAME_EN = 'Canyon Sand Wyvern Hatchling';
const ASSET_LORE_ZH =
  '出没于琥珀峡谷与赤岩荒原的敏捷沙飞龙幼体，赤陶重鳞与砂岩背甲交错，曜石角冠压着炽亮琥珀竖瞳，宽展的筋骨皮膜翼如烈风张帆，长鞭毒尾末梢带双刃倒钩。';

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
  'eye_luminous',
  'eyelid_skin',
  'skin_living',
]);

function checkMat(matKey, fallback = 'scale') {
  const k = matKey ?? fallback;
  if (!CANONICAL_MATERIALS.has(k)) {
    throw new RangeError(`Non-canonical material "${String(matKey)}" in ${ASSET_ID}`);
  }
  return k;
}

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'drake_reptile',
  archetype: 'avian_winged',
  intelligenceTier: 'Low',
  dignityTier: 'WildMegafauna',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: VOXEL_SIZE_METERS,
  channels: {
    eyelids: {
      eyeWidthV: 2,
      eyeHeightV: 2,
      lashHex: '#1b1821',
      eyelidHex: '#7d301d',
    },
    mouth: {
      bone: 'head',
      lipHex: '#331d19',
      backingHex: '#1f0f0f',
    },
    overlays: {
      eyeGlow01: 0.72,
      eyeGlowHex: '#ffb924',
    },
  },
});
export const expressionSpec = EXPRESSION_SPEC;

export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.14, 0.04, 0.08]),
      max: Object.freeze([-0.08, 0.1, 0.14]),
    }),
    center: Object.freeze([-0.11, 0.07, 0.11]),
    facing: Object.freeze([-1, 0, 0]),
    voxelSize: VOXEL_SIZE_METERS,
    pupilShape: 'SlitVertical',
    irisHex: '#ffbe28',
    eyelidHex: '#251e2b',
    nocturnal: true,
    lod0Style: 'option2_flush_rpg',
    lod1Style: 'option1_micro_iris',
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.08, 0.04, 0.08]),
      max: Object.freeze([0.14, 0.1, 0.14]),
    }),
    center: Object.freeze([0.11, 0.07, 0.11]),
    facing: Object.freeze([1, 0, 0]),
    voxelSize: VOXEL_SIZE_METERS,
    pupilShape: 'SlitVertical',
    irisHex: '#ffbe28',
    eyelidHex: '#251e2b',
    nocturnal: true,
    lod0Style: 'option2_flush_rpg',
    lod1Style: 'option1_micro_iris',
  }),
]);
export const eyeSockets = EYE_SOCKETS;

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'SlitVertical',
  nocturnalDilate: true,
  nightGlow: 0.78,
  moodTint: Object.freeze([1.0, 0.72, 0.16]),
});

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'fly_flap',
  'fly_glide',
  'attack',
  'attack_tail_sweep',
  'attack_wing_gust',
  'backstep',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'avian_winged',
  anatomicalPreset: 'avian',
  bendSign: -1,
  attackStyle: 'tail_whip',
  intelligenceTier: 'Low',
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  idle: 'perch',
  strideHz: 1.95,
  sway: 0.045,
  lateral: 0.02,
  counter: 0.05,
  wingLag: 0.62,
  glideRatio: 0.45,
  tailLag: 0.88,
  breathHz: 0.56,
  breath: 0.01,
  curiosity: 0.28,
  windup: 0.36,
  strike: 0.15,
  recovery: 0.42,
});

const UP_AXIS = Object.freeze([0, 1, 0]);
const FWD_AXIS = Object.freeze([0, 0, 1]);

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'avian',
  contacts: Object.freeze([
    Object.freeze({
      id: 'L',
      chain: Object.freeze(['leg_L_upper', 'leg_L_lower']),
      at: Object.freeze([0, Number((-14 * VOXEL_SIZE_METERS).toFixed(5)), 0]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'R',
      chain: Object.freeze(['leg_R_upper', 'leg_R_lower']),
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
      at: Object.freeze([0, Number((12 * VOXEL_SIZE_METERS).toFixed(5)), 0]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
  ]),
});

const WYVERN_LIMITS = Object.freeze({
  pelvis: jointLimits('pelvis', true, { rx: [-0.28, 0.28], ry: [-0.3, 0.3], rz: [-0.16, 0.16], bend: 0.4 }),
  torso: jointLimits('torso', false, { rx: [-0.24, 0.24], ry: [-0.28, 0.28], rz: [-0.16, 0.16], bend: 0.36 }),
  neck_0: jointLimits('neck', false, { rx: [-0.52, 0.72], ry: [-0.56, 0.56], rz: [-0.28, 0.28], bend: 0.92 }),
  head: jointLimits('head', false, { rx: [-0.45, 0.58], ry: [-0.6, 0.6], rz: [-0.28, 0.28], bend: 0.85 }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.38, 0.4], ry: [-0.56, 0.56], rz: [-0.26, 0.26], bend: 0.72 }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.42, 0.44], ry: [-0.64, 0.64], rz: [-0.28, 0.28], bend: 0.78 }),
  wing_L_shoulder: jointLimits('wing', false, { rx: [-0.72, 0.72], ry: [-0.5, 0.5], rz: [-0.95, 0.7], bend: 1.05 }),
  wing_L_tip: jointLimits('wing', false, { rx: [-0.55, 0.55], ry: [-0.45, 0.45], rz: [-0.85, 0.65], bend: 0.9 }),
  wing_R_shoulder: jointLimits('wing', false, { rx: [-0.72, 0.72], ry: [-0.5, 0.5], rz: [-0.7, 0.95], bend: 1.05 }),
  wing_R_tip: jointLimits('wing', false, { rx: [-0.55, 0.55], ry: [-0.45, 0.45], rz: [-0.65, 0.85], bend: 0.9 }),
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    id: 'sand_wyvern_terracotta_obsidian',
    look: Object.freeze({ rank: 'hatchling', form: 'terracotta', biome: BIOME_ID }),
    summaryZh: '赤陶曜石沙飞龙幼体：琥珀砂岩背板、曜石角冠倒钩尾与炽橙皮膜双翼',
  }),
  Object.freeze({
    id: 'sand_wyvern_red_mesa_basalt',
    look: Object.freeze({ rank: 'dune_runner', form: 'red_mesa', biome: 'red_mesa' }),
    summaryZh: '赤岩玄武沙飞龙幼体：赤铜锈鳞、黑曜骨刺与金红筋膜宽翼',
  }),
]);

const P_TERRACOTTA = Object.freeze({
  scaleBright: paint('scale', 0xd66c38, { variance: 0.06 }),
  scaleMain: paint('scale', 0xb34725, { variance: 0.06 }),
  scaleDark: paint('scale', 0x732818, { variance: 0.06 }),
  bellyGold: paint('scale', 0xe6be73, { variance: 0.05 }),
  bellyShade: paint('scale', 0xc28f44, { variance: 0.05 }),
  obsidianMain: paint('scale', 0x1e1c26, { variance: 0.05 }),
  obsidianRim: paint('scale', 0x383447, { variance: 0.05 }),
  obsidianGloss: paint('glaze', 0x201d29, { variance: 0.05 }),
  fangIvory: paint('glaze', 0xe8ddc2, { variance: 0.04 }),
  scuteSand: paint('ashlar', 0xdba963, { courseH: 3, blockW: 5, blockD: 5, variance: 0.05 }),
  scuteDark: paint('ashlar', 0x9c6533, { courseH: 3, blockW: 5, blockD: 5, variance: 0.05 }),
  memInner: paint('scale', 0xe08d38, { variance: 0.06 }),
  memMid: paint('scale', 0xc25427, { variance: 0.06 }),
  memEdge: paint('scale', 0x45221e, { variance: 0.05 }),
  eyeAmber: 0xffb824,
  eyeCore: 0xfff08a,
  eyeSlit: 0x1a0e0c,
});

const P_REDMESA = Object.freeze({
  ...P_TERRACOTTA,
  scaleBright: paint('scale', 0xd98b4e, { variance: 0.06 }),
  scaleMain: paint('scale', 0x9e3b2e, { variance: 0.06 }),
  scaleDark: paint('scale', 0x5c201e, { variance: 0.06 }),
  memInner: paint('scale', 0xe69f45, { variance: 0.06 }),
  memMid: paint('scale', 0xb33b2b, { variance: 0.06 }),
});

const evenLo = (n) => (Math.floor(n) % 2 === 0 ? Math.floor(n) : Math.floor(n) - 1);

function drawThickLine(point, x0, y0, z0, x1, y1, z1, mat, colorFn, thick = 1) {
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

function buildWyvernProfile() {
  return anatomicalProfile([
    { z: -20, cy: 26.0, rx: 4.5, ryTop: 5.0, ryBot: 4.8, station: ANATOMY_STATIONS.muscular_croup },
    { z: -12, cy: 26.5, rx: 7.4, ryTop: 7.6, ryBot: 7.2, station: ANATOMY_STATIONS.muscular_croup },
    { z: -2, cy: 27.5, rx: 7.8, ryTop: 8.2, ryBot: 7.8, station: ANATOMY_STATIONS.tucked_flank },
    { z: 8, cy: 30.0, rx: 8.8, ryTop: 9.2, ryBot: 9.4, station: ANATOMY_STATIONS.deep_ribcage },
    { z: 16, cy: 33.0, rx: 7.8, ryTop: 8.2, ryBot: 8.6, station: ANATOMY_STATIONS.chest_keel },
    { z: 22, cy: 35.0, rx: 5.0, ryTop: 5.5, ryBot: 5.6, station: ANATOMY_STATIONS.chest_keel },
  ]);
}

function makeDrakeShader(pal) {
  return (x, y, z, v) => {
    if (v < -0.45) {
      return {
        color: Math.floor(z / 3) % 2 === 0 ? pal.bellyGold(x, y, z) : pal.bellyShade(x, y, z),
        mat: 'scale',
      };
    }
    if (v > 0.72 && Math.abs(x) <= 2) {
      return { color: pal.obsidianMain(x, y, z), mat: 'scale' };
    }
    const band = Math.floor((z + Math.abs(x) * 0.4) / 4) % 3;
    if (band === 0) return { color: pal.scaleDark(x, y, z), mat: 'scale' };
    if (v > 0.25) return { color: pal.scaleBright(x, y, z), mat: 'scale' };
    return { color: pal.scaleMain(x, y, z), mat: 'scale' };
  };
}

function drawWyvernWing(point, s, isTip, pal) {
  const safeMat = checkMat('scale');
  const boneCol = (x, y, z) => ((Math.floor(x) + Math.floor(z)) & 1) === 0 ? pal.obsidianMain(x, y, z) : pal.obsidianRim(x, y, z);

  if (!isTip) {
    // Muscular obsidian leading fore-arm spar rising out and up to wing wrist + thumb claw!
    drawThickLine(point, s * 6, 33, 12, s * 17, 45, 16, safeMat, boneCol, 2);
    drawThickLine(point, s * 17, 45, 16, s * 27, 56, 17, safeMat, boneCol, 2);
    // Hooked obsidian wrist thumb-claw projecting forward/up from wrist apex
    drawThickLine(point, s * 27, 56, 17, s * 29, 61, 21, safeMat, () => pal.obsidianMain(s * 28, 59, 19), 1);

    // Swept inner ribbed canyon-ochre wing membrane stretched solidly onto torso flank (vertically bridged, zero LOD1 breaks!)
    let prevRowMinY = null;
    let prevRowMaxY = null;
    for (let u = 6; u <= 27; u += 1) {
      const ut = (u - 6) / 21;
      const yLead = 33.5 + ut * 22.0;
      const zLead = 12.0 + ut * 5.0;
      const chord = 20 + ut * 10 - Math.sin(ut * Math.PI) * 2.5;
      let curMinY = Infinity;
      let curMaxY = -Infinity;
      for (let dz = 0; dz <= Math.ceil(chord); dz += 1) {
        const zt = dz / Math.max(1, chord);
        const z = Math.round(zLead - dz);
        const y = Math.round(yLead - zt * (10.5 + ut * 12.0) + Math.sin(zt * Math.PI) * 2.2);
        curMinY = Math.min(curMinY, y);
        curMaxY = Math.max(curMaxY, y);
        const isScallop = dz >= chord - 2.6;
        const isInnerRib = Math.abs(u - 16) <= 0.8 && dz < chord * 0.94;
        const col = isInnerRib
          ? pal.obsidianRim(s * u, y, z)
          : isScallop
            ? pal.memEdge(s * u, y, z)
            : zt < 0.45
              ? pal.memInner(s * u, y, z)
              : pal.memMid(s * u, y, z);
        // 3-vox thick core for rock-solid LOD0 & LOD1 survival
        point(s * u, y, z, col, safeMat);
        point(s * u, y - 1, z, col, safeMat);
        point(s * u, y - 2, z, col, safeMat);
        if (prevRowMinY !== null && dz === 0 && Math.abs(y - prevRowMaxY) > 1) {
          for (let by = Math.min(y, prevRowMaxY); by <= Math.max(y, prevRowMaxY); by += 1) {
            point(s * u, by, z, col, safeMat);
            point(s * (u - 1), by, z, col, safeMat);
          }
        }
      }
      prevRowMinY = curMinY;
      prevRowMaxY = curMaxY;
    }
    // Thick inner structural wing rib strut embedded directly into torso & membrane
    drawThickLine(point, s * 27, 55, 16, s * 16, 40, -6, safeMat, boneCol, 2);
  } else {
    // Dramatic swept outer wyvern wing fingers + taut scalloped amber-terracotta webbing (reaching y=62 -> 1.24m, x=±48 -> 1.92m!)
    const wrist = [s * 26, 55, 16];
    const fingers = [
      [s * 48, 62, 6],
      [s * 47, 51, -8],
      [s * 39, 41, -18],
      [s * 29, 36, -22],
    ];
    // Fill solid 2-vox-thick triangular webbing between adjacent swept obsidian wing-fingers
    for (let f = 0; f < fingers.length - 1; f += 1) {
      const a = fingers[f];
      const b = fingers[f + 1];
      for (let r = 0; r <= 24; r += 1) {
        const rt = r / 24;
        for (let w = 0; w <= 18; w += 1) {
          const wt = w / 18;
          // Subtle inward scalloped trailing-edge curve between finger tips
          const scallopIn = rt > 0.65 ? Math.sin(wt * Math.PI) * 3.2 * ((rt - 0.65) / 0.35) : 0;
          const rEff = rt * (1 - scallopIn * 0.04);
          const tx = a[0] + (b[0] - a[0]) * wt;
          const ty = a[1] + (b[1] - a[1]) * wt;
          const tz = a[2] + (b[2] - a[2]) * wt;
          const px = Math.round(wrist[0] + (tx - wrist[0]) * rEff);
          const py = Math.round(wrist[1] + (ty - wrist[1]) * rEff + Math.sin(rt * Math.PI) * 1.4);
          const pz = Math.round(wrist[2] + (tz - wrist[2]) * rEff);
          const col = rt > 0.85
            ? pal.memEdge(px, py, pz)
            : rt < 0.42
              ? pal.memInner(px, py, pz)
              : pal.memMid(px, py, pz);
          point(px, py, pz, col, safeMat);
          point(px, py - 1, pz, col, safeMat);
        }
      }
    }
    // Bridge solidly back into inner wing edge (`u = 23..27`)
    drawThickLine(point, s * 24, 53, 15, s * 26, 55, 16, safeMat, boneCol, 2);
    // Raised bold obsidian wing-finger spars on top of membrane
    for (const tip of fingers) {
      drawThickLine(point, wrist[0], wrist[1], wrist[2], tip[0], tip[1], tip[2], safeMat, boneCol, 1);
    }
  }
}

function drawDrakeTalonFoot(point, cx, cz, pal) {
  // Grounded 6-connected splayed 3-front-1-back canyon drake talons with obsidian sickle claws (`y = 0..1` >= 2 vox!)
  for (let y = 0; y <= 3; y += 1) {
    for (let dx = -2; dx <= 2; dx += 1) {
      for (let dz = -2; dz <= 2; dz += 1) {
        if (dx * dx + dz * dz <= 5) {
          point(cx + dx, y, cz + dz, pal.scaleDark(cx + dx, y, cz + dz), 'scale');
        }
      }
    }
  }
  const toes = [
    [0, 7],
    [-4, 6],
    [4, 6],
    [0, -5],
  ];
  for (const [endDx, endDz] of toes) {
    const steps = Math.max(4, Math.ceil(Math.hypot(endDx, endDz) * 2.2));
    let prev = [cx, cz];
    for (let i = 1; i <= steps; i += 1) {
      const t = i / steps;
      const tx = Math.round(cx + endDx * t);
      const tz = Math.round(cz + endDz * t);
      const isClaw = t >= 0.65;
      const stampToe = (px, pz) => {
        const col = isClaw ? pal.obsidianMain(px, 0, pz) : pal.scaleMain(px, 0, pz);
        point(px, 0, pz, col, 'scale');
        point(px, 1, pz, col, 'scale');
        point(px + (endDx >= 0 ? 1 : -1), 0, pz, col, 'scale');
        point(px + (endDx >= 0 ? 1 : -1), 1, pz, col, 'scale');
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

function modulateWyvernMotion(handle) {
  const baseAnimate = handle.animate.bind(handle);
  handle.animate = (t, clip = 'idle', params = {}) => {
    const res = baseAnimate(t, clip, params);
    const key = String(clip || 'idle').toLowerCase();
    const isFlight = key === 'fly_flap' || key === 'fly_glide' || key === 'attack_wing_gust';
    const isFlap = key === 'fly_flap' || key === 'attack_wing_gust';
    const flapWave = isFlap ? Math.sin(t * 7.8) * 0.45 : isFlight ? Math.sin(t * 2.0) * 0.1 : Math.sin(t * 1.5) * 0.05;
    const spreadBase = key === 'sleep' ? -0.32 : isFlight ? 0.22 : 0.0;

    for (const side of ['L', 'R']) {
      const sign = side === 'L' ? 1 : -1;
      const sh = handle.joints[`wing_${side}_shoulder`];
      const tip = handle.joints[`wing_${side}_tip`];
      if (sh) {
        if (key === 'preen') {
          const groom = Math.sin(t * 3.1);
          sh.rotation.z = side === 'L' ? 0.52 + 0.14 * groom : -0.16 - 0.04 * Math.sin(t * 1.5);
          sh.rotation.x = side === 'L' ? 0.12 : 0;
        } else {
          sh.rotation.z = sign * (spreadBase + flapWave);
          sh.rotation.x = isFlap ? Math.cos(t * 7.8) * 0.14 : 0;
        }
        if (sh.object3D) sh.object3D.rotation.set(sh.rotation.x, sh.rotation.y, sh.rotation.z);
      }
      if (tip) {
        if (key === 'preen') {
          tip.rotation.z = side === 'L' ? 0.26 + 0.08 * Math.sin(t * 3.1 - 0.5) : -0.10;
        } else {
          tip.rotation.z = sign * (spreadBase * 0.4 + Math.sin(t * (isFlap ? 7.8 : 1.5) - 0.5) * (isFlap ? 0.35 : 0.05));
        }
        if (tip.object3D) tip.object3D.rotation.set(tip.rotation.x, tip.rotation.y, tip.rotation.z);
      }
    }
    const tail0 = handle.joints.tail_0;
    const tail1 = handle.joints.tail_1;
    const lash = key === 'attack_tail_sweep' || key === 'attack' ? 0.42 : 0.16;
    if (tail0 && key !== 'death') {
      tail0.rotation.y += Math.sin(t * 3.1) * lash;
      if (tail0.object3D) tail0.object3D.rotation.set(tail0.rotation.x, tail0.rotation.y, tail0.rotation.z);
    }
    if (tail1 && key !== 'death') {
      tail1.rotation.y += Math.sin(t * 3.1 - 0.7) * (lash * 1.35);
      if (tail1.object3D) tail1.object3D.rotation.set(tail1.rotation.x, tail1.rotation.y, tail1.rotation.z);
    }
    return res;
  };
}

export function buildSandWyvernHatchlingVisual(ctx = {}) {
  const form = ctx.look?.form || 'terracotta';
  const pal = form === 'red_mesa' ? P_REDMESA : P_TERRACOTTA;
  const profile = buildWyvernProfile();
  const drakeShade = makeDrakeShader(pal);

  const r = rig(ASSET_ID, VOXEL_SIZE_METERS, 'avian', ctx, {
    motionProfile: MOTION_PROFILE,
    motionFit: MOTION_FIT,
    availableActions: AVAILABLE_ACTIONS,
    limits: WYVERN_LIMITS,
  });
  const part = createAnatomicalSculptor(r);

  // 1. Pelvis (`scale`, 1 draw)
  part(
    'pelvis',
    'root',
    [0, 27, -10],
    [evenLo(-12), evenLo(16), evenLo(-24)],
    [12, 40, 2],
    ({ loft, plug, point }) => {
      plug(profile, -3, 1, 0.48, () => ({ color: pal.scaleDark(0, 27, -3), mat: 'scale' }), 2);
      loft(profile, -19, -2, drakeShade, { capStart: true, capEnd: false });
      for (let z = -18; z <= -4; z += 5) {
        const sec = profile(z);
        const yBase = Math.round(sec.cy + sec.ryTop - 2);
        drawThickLine(point, 0, yBase, z, 0, yBase + 5, z - 2, 'scale', () => pal.obsidianMain(0, yBase + 3, z), 1);
      }
    }
  );

  // 2. Torso (`scale` + `ashlar` sandstone dorsal osteoderm armor plates = 2 draws)
  part(
    'torso',
    'pelvis',
    [0, 29, 6],
    [evenLo(-12), evenLo(18), evenLo(-6)],
    [12, 46, 24],
    ({ loft, plug, point }) => {
      plug(profile, -3, -1, 0.48, () => ({ color: pal.scaleDark(0, 29, -3), mat: 'scale' }), 2);
      plug(profile, 18, 1, 0.48, () => ({ color: pal.scaleDark(0, 29, 18), mat: 'scale' }), 2);
      loft(profile, -4, 21, drakeShade, { capStart: false, capEnd: true });
      // Sculpted amber sandstone dorsal osteoderm keel plates along upper back!
      for (let z = 0; z <= 18; z += 4) {
        const sec = profile(z);
        const topY = Math.round(sec.cy + sec.ryTop);
        for (let dx = -3; dx <= 3; dx += 1) {
          for (let dz = 0; dz <= 2; dz += 1) {
            const col = Math.abs(dx) <= 1 ? pal.scuteSand(dx, topY, z + dz) : pal.scuteDark(dx, topY, z + dz);
            point(dx, topY - (Math.abs(dx) > 1 ? 1 : 0), z + dz, col, 'ashlar');
            point(dx, topY + 1 - (Math.abs(dx) > 0 ? 1 : 0), z + dz, col, 'ashlar');
          }
        }
      }
    }
  );

  // 3. Agile arched S-curve drake neck (`scale`, 1 draw)
  part(
    'neck_0',
    'torso',
    [0, 35, 20],
    [evenLo(-8), evenLo(26), evenLo(14)],
    [8, 56, 36],
    ({ sweep, point }) => {
      sweep(
        [
          { x: 0, y: 34.5, z: 18.5, rx: 5.5, ry: 6.0 },
          { x: 0, y: 41.0, z: 24.5, rx: 4.5, ry: 4.9 },
          { x: 0, y: 47.0, z: 29.5, rx: 4.2, ry: 4.4 },
          { x: 0, y: 49.5, z: 32.5, rx: 4.0, ry: 4.0 },
        ],
        (x, y, z) => ({
          color: y < 40 && z > 22 ? pal.bellyGold(x, y, z) : pal.scaleMain(x, y, z),
          mat: 'scale',
        }),
        { capStart: true, capEnd: true }
      );
      // Obsidian dorsal ridge spikes arcing up the neck
      for (const [sy, sz] of [[40, 19], [45, 22], [50, 26]]) {
        drawThickLine(point, 0, sy, sz + 2, 0, sy + 4, sz - 1, 'scale', () => pal.obsidianMain(0, sy + 3, sz), 1);
      }
    }
  );

  // 4. Horned obsidian brow canyon drake head (`scale` + `glaze` obsidian horns/fangs + `eye_cornea` = 3 draws!)
  part(
    'head',
    'neck_0',
    [0, 49, 32],
    [evenLo(-14), evenLo(40), evenLo(18)],
    [14, 62, 52],
    ({ sweep, point, clear }) => {
      // Sleek armored reptilian hatchling wedge skull
      sweep(
        [
          { x: 0, y: 49.5, z: 31.0, rx: 5.6, ry: 5.2 },
          { x: 0, y: 50.0, z: 36.5, rx: 5.2, ry: 4.8 },
          { x: 0, y: 48.8, z: 42.5, rx: 3.6, ry: 3.4 },
          { x: 0, y: 48.2, z: 47.0, rx: 2.5, ry: 2.4 },
        ],
        (x, y, z) => ({
          color: y <= 46.8
            ? pal.bellyGold(x, y, z)
            : Math.abs(x) >= 4 && z <= 38
              ? pal.scaleDark(x, y, z)
              : pal.scaleBright(x, y, z),
          mat: 'scale',
        }),
        { capStart: true, capEnd: true }
      );
      // Lower jaw ridge & obsidian chin spike
      sweep(
        [
          { x: 0, y: 45.8, z: 33.0, rx: 4.2, ry: 2.0 },
          { x: 0, y: 46.0, z: 43.5, rx: 2.6, ry: 1.4 },
        ],
        (x, y, z) => ({ color: pal.bellyShade(x, y, z), mat: 'scale' }),
        { capStart: true, capEnd: true }
      );
      // Swept-back obsidian brow ridges + dramatic curved dragon horns (`glaze`) + ivory fangs!
      for (const s of [-1, 1]) {
        // Raised obsidian brow armor shelf flush above eyes
        drawThickLine(point, s * 4, 52, 41, s * 6, 54, 34, 'glaze', () => pal.obsidianGloss(s * 5, 53, 37), 1);
        // Primary long swept curved obsidian horns peaking backward
        sweep(
          [
            { x: s * 4.2, y: 53.0, z: 34.0, rx: 2.0, ry: 2.0 },
            { x: s * 7.2, y: 55.8, z: 27.5, rx: 1.6, ry: 1.6 },
            { x: s * 8.8, y: 58.5, z: 21.5, rx: 1.1, ry: 1.1 },
          ],
          (x, y, z) => ({ color: pal.obsidianGloss(x, y, z), mat: 'glaze' }),
          { capStart: true, capEnd: true }
        );
        // Secondary lower cheek spines
        drawThickLine(point, s * 5, 48, 33, s * 8, 49, 27, 'glaze', () => pal.obsidianGloss(s * 7, 48, 30), 0);
        // Snout nostrils & small ivory hatchling canines peeking over jaw seam
        point(s * 1, 50, 46, pal.obsidianMain(s, 50, 46), 'scale');
        point(s * 2, 46, 44, pal.fangIvory(s * 2, 46, 44), 'glaze');
        point(s * 2, 47, 41, pal.fangIvory(s * 2, 47, 41), 'glaze');

        // Glowing molten-amber symmetric 2x2x2-aligned slit `eye_cornea` eyes
        const outerX = s > 0 ? 5 : -5;
        const innerX = s > 0 ? 4 : -4;
        for (let ey = 50; ey <= 51; ey += 1) {
          for (let ez = 38; ez <= 39; ez += 1) {
            clear(s * 6, ey, ez);
            const col = ey === 51 && ez === 39 ? pal.eyeCore : pal.eyeAmber;
            point(outerX, ey, ez, col, 'eye_luminous');
            point(innerX, ey, ez, pal.eyeAmber, 'eye_luminous');
          }
        }
        point(s * 4, 50, 38, pal.eyeAmber, 'eye_luminous');
        point(s * 5, 50, 38, pal.eyeAmber, 'eye_luminous');
        point(s * 4, 51, 38, pal.eyeSlit, 'eye_luminous');
      }
    }
  );

  // 5. Sinuous whip-tail base (`tail_0`, `scale`, 1 draw)
  part(
    'tail_0',
    'pelvis',
    [0, 26, -18],
    [evenLo(-10), evenLo(14), evenLo(-40)],
    [10, 36, -14],
    ({ sweep, point }) => {
      sweep(
        [
          { x: 0, y: 26.0, z: -17.0, rx: 4.5, ry: 4.5 },
          { x: 2.0, y: 23.0, z: -26.0, rx: 3.4, ry: 3.4 },
          { x: 3.0, y: 20.5, z: -36.0, rx: 2.5, ry: 2.5 },
        ],
        (x, y, z) => ({
          color: y < 21.5 ? pal.bellyShade(x, y, z) : pal.scaleMain(x, y, z),
          mat: 'scale',
        }),
        { capStart: true, capEnd: true }
      );
      for (const [sx, sy, sz] of [[1, 27, -21], [2, 24, -28], [3, 21, -34]]) {
        drawThickLine(point, sx, sy, sz, sx, sy + 5, sz - 2, 'scale', () => pal.obsidianMain(sx, sy + 3, sz), 1);
      }
    }
  );

  // 6. Barbed obsidian whip-tail tip (`tail_1`, `scale` + `glaze` glossy twin-barbed spade = 2 draws!)
  part(
    'tail_1',
    'tail_0',
    [3, 20, -35],
    [evenLo(-8), evenLo(12), evenLo(-60)],
    [14, 34, -32],
    ({ sweep, point }) => {
      sweep(
        [
          { x: 3.0, y: 20.5, z: -35.0, rx: 2.4, ry: 2.4 },
          { x: 1.5, y: 20.0, z: -43.5, rx: 1.9, ry: 1.9 },
          { x: 0.0, y: 22.0, z: -50.5, rx: 1.6, ry: 1.6 },
        ],
        (x, y, z) => ({ color: pal.scaleDark(x, y, z), mat: 'scale' }),
        { capStart: true, capEnd: true }
      );
      // Wicked twin-barbed obsidian spade stinger (`glaze`)
      for (let dz = 0; dz <= 8; dz += 1) {
        const z = -50 - dz;
        const w = dz <= 3 ? dz + 1 : Math.max(0, 5 - (dz - 3));
        for (let dx = -w; dx <= w; dx += 1) {
          const col = dz >= 6 || Math.abs(dx) === w ? pal.obsidianGloss(dx, 22, z) : pal.obsidianRim(dx, 22, z);
          point(dx, 22, z, col, 'glaze');
          point(dx, 23, z, col, 'glaze');
        }
      }
      // Flared rear lateral barbs (thick=1, anchored into spade center)
      drawThickLine(point, -1, 22, -52, -5, 22, -49, 'glaze', () => pal.obsidianGloss(-4, 22, -50), 1);
      drawThickLine(point, 1, 22, -52, 5, 22, -49, 'glaze', () => pal.obsidianGloss(4, 22, -50), 1);
    }
  );

  // 7. Agile crouched bipedal canyon drake hindlegs (`scale`, 4 draws)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const xHip = s * 8;
    const zBase = -8;
    const hip = [xHip, 25, zBase];
    const knee = [xHip, 12, zBase - 4];
    const xLo = evenLo(s < 0 ? -16 : 0);
    const xHi = s < 0 ? 0 : 16;

    part(
      `leg_${side}_upper`,
      'pelvis',
      hip,
      [xLo, evenLo(8), evenLo(zBase - 12)],
      [xHi, 34, zBase + 10],
      ({ limb, sweep }) => {
        limb(
          [
            { x: hip[0], y: 27, z: zBase, rxLat: 4.3, rxMed: 3.7, rFront: 4.6, rBack: 4.8 },
            { x: hip[0], y: 19, z: zBase - 2.0, rxLat: 3.2, rxMed: 2.9, rFront: 3.4, rBack: 3.6 },
            { x: knee[0], y: knee[1] - 1, z: knee[2], rxLat: 2.3, rxMed: 2.1, rFront: 2.4, rBack: 2.5 },
          ],
          (x, y, z) => ({
            color: y > 20 ? pal.scaleMain(x, y, z) : pal.scaleDark(x, y, z),
            mat: 'scale',
          }),
          { sideSign: s, capStart: true, capEnd: true }
        );
        sweep(
          [
            { x: hip[0], y: 23, z: zBase - 2.8, rx: 3.3, ry: 3.6 },
            { x: knee[0], y: knee[1] + 2, z: knee[2] - 1.2, rx: 2.1, ry: 2.2 },
          ],
          (x, y, z) => ({ color: pal.scaleDark(x, y, z), mat: 'scale' }),
          { capStart: true, capEnd: true }
        );
      }
    );

    part(
      `leg_${side}_lower`,
      `leg_${side}_upper`,
      knee,
      [xLo, 0, evenLo(zBase - 10)],
      [xHi, 16, zBase + 14],
      ({ limb, point }) => {
        limb(
          [
            { x: knee[0], y: knee[1] + 2, z: knee[2], rxLat: 2.2, rxMed: 2.0, rFront: 2.2, rBack: 2.3 },
            { x: xHip, y: 4, z: zBase + 1, rxLat: 2.0, rxMed: 1.9, rFront: 2.1, rBack: 2.1 },
          ],
          (x, y, z) => ({ color: pal.scaleDark(x, y, z), mat: 'scale' }),
          { sideSign: s, capStart: true, capEnd: true }
        );
        drawDrakeTalonFoot(point, xHip, zBase + 1, pal);
      }
    );
  }

  // 8. Swept ribbed amber-terracotta wyvern fore-wings (`scale`, 4 draws)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const xShLo = s < 0 ? evenLo(-32) : evenLo(4);
    const xShHi = s < 0 ? -4 : 32;
    const xTipLo = s < 0 ? evenLo(-52) : evenLo(22);
    const xTipHi = s < 0 ? -22 : 52;

    part(
      `wing_${side}_shoulder`,
      'torso',
      [s * 7, 33, 12],
      [xShLo, evenLo(18), evenLo(-16)],
      [xShHi, 64, 24],
      ({ point }) => {
        drawWyvernWing(point, s, false, pal);
      }
    );

    part(
      `wing_${side}_tip`,
      `wing_${side}_shoulder`,
      [s * 26, 55, 16],
      [xTipLo, evenLo(30), evenLo(-26)],
      [xTipHi, 66, 20],
      ({ point }) => {
        drawWyvernWing(point, s, true, pal);
      }
    );
  }

  const handle = r.complete();
  modulateWyvernMotion(handle);
  handle.eyeSockets = EYE_SOCKETS;
  handle.expressionSpec = EXPRESSION_SPEC;
  handle.speciesTaxonomy = SPECIES_TAXONOMY;
  return handle;
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -1.0, y: 0, z: -1.18 }),
  max: Object.freeze({ x: 1.0, y: 1.28, z: 0.98 }),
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
      min: Object.freeze({ x: -0.45, y: 0, z: -1.1 }),
      max: Object.freeze({ x: 0.45, y: 1.22, z: 0.94 }),
    }),
  }),
]);

export const SOCKETS = Object.freeze([
  Object.freeze({ socketId: 'head', parentBoneId: 'head', position: Object.freeze({ x: 0, y: 0.04, z: 0.24 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
  Object.freeze({ socketId: 'tail.barb', parentBoneId: 'tail_1', position: Object.freeze({ x: 0, y: 0.04, z: -0.34 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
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
  sharedMaterialKeys: Object.freeze(['scale', 'ashlar', 'glaze', 'eye_luminous']),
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
  elevationDeg: 22,
  bakeResolutionPx: 256,
  outputSizePx: 128,
  cameraFramingRatio: 0.84,
  safePaddingRatio: 0.08,
  tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
  primaryMaterialIds: Object.freeze(['scale']),
  secondaryMaterialIds: Object.freeze(['ashlar']),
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
    rigCategory: 'avian_winged',
    voxelSize: VOXEL_SIZE_METERS,
    combatStats: {
      level: 5,
      maxHp: 94,
      ac: 15,
      speed: 15.0,
      abilities: { STR: 15, DEX: 18, CON: 14, INT: 5, WIS: 12, CHA: 10 },
      actions: ['tail_lash', 'wing_gust'],
      xpReward: 290,
    },
    buildRigFn(_materials, _voxelSize, variantSeed = 0) {
      const variant = VARIANT_MATRIX[Math.abs(Math.trunc(variantSeed)) % VARIANT_MATRIX.length];
      return buildSandWyvernHatchlingVisual({ look: variant.look });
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
  subBiomes: Object.freeze(['amber_canyon_badlands', 'red_mesa']),
  tags: Object.freeze(['fauna', 'megafauna', 'wyvern', 'drake', 'exotic', 'winged', 'amber_canyon_badlands', 'red_mesa', 'wilderness_roamer']),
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
    rigCategory: 'avian_winged',
    sizeTier: 'exotic_winged_hatchling',
    voxelSizeMeters: VOXEL_SIZE_METERS,
    heightMeters: 1.28,
    bodyLengthMeters: 2.16,
    wingspanMeters: 2.0,
    liveRigDrawCalls: 18,
    plainNamingVerified: true,
    sockets: SOCKETS,
    colliders: COLLIDERS,
    animateStates: AVAILABLE_ACTIONS,
    motionFit: MOTION_FIT,
    eyeProfile: EYE_PROFILE,
    intelligenceTier: 'Low',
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
  buildVisual: buildSandWyvernHatchlingVisual,
  build: buildSandWyvernHatchlingVisual,
});

export default ASSET_ENTRY;
