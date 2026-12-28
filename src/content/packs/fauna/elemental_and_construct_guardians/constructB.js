/**
 * @file src/content/packs/fauna/elemental_and_construct_guardians/constructB.js
 * Two museum-grade articulated elemental & construct guardians (vs = 0.03m):
 *   3. `crt_frostgate_glacial_ice_golem`
 *      Ironthorn alpine glacier monolith golem with faceted blue-white glaze
 *      frost plates, embedded glowing cyan rune core (`emissive_rune`), massive
 *      articulated spiked-ice fists, and snow-draped jagged shoulders.
 *   4. `crt_cinder_obsidian_magma_colossus`
 *      Cinder Abyss volcanic basalt-and-obsidian colossus with glowing recessed
 *      ember-rune fissures (`emissive_rune`, never static fluid materials),
 *      jagged slag pauldrons, obsidian crown-horn crest, and crusher fists.
 */

import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  buildDefaultBipedMotionFit,
  buildGuardianEntry,
  createGuardianRigBuilder,
  hash3,
  lerpHex,
} from './guardianRigHelper.js';

const VS = 0.03;

// ============================================================================
// 3. Frostgate Glacial Ice Golem
//    Biome: alpine_snowpeak | Polity: marches_ironthorn
//    Materials: ['glaze', 'ice', 'snow', 'emissive_rune'] | drawCalls === 12
// ============================================================================

export const ICE_GOLEM_ID = 'crt_frostgate_glacial_ice_golem';
const ICE_GOLEM_BIOME = 'alpine_snowpeak';
const ICE_GOLEM_POLITY = 'marches_ironthorn';

const frostEdge = paint('glaze', 0xe2f3ff, { variance: 0.04 });
const frostMid = paint('glaze', 0x8ad2f2, { variance: 0.06 });
const frostDeep = paint('glaze', 0x3b8bc4, { variance: 0.07 });
const frostAbyss = paint('glaze', 0x26659c, { variance: 0.06 });

const iceCrystalFacet = (x, y, z, t = 0.5) => {
  // Crisp faceted glacier plate shading along limb edges & tips (zero diagonal zebra stripes!)
  const ax = Math.abs(x);
  if (t > 0.72 || ax >= 30 || (ax <= 19 && y <= 28)) return 0xe0f8ff;
  if (y >= 34 || y <= 14 || z >= 11) return 0xa4e6ff;
  if (ax >= 26 || (Math.abs(z) <= 2 && y >= 20)) return 0x62c5f2;
  if (z <= -4) return 0x2c6fa8;
  return 0x459ed6;
};

const snowDrift = paint('plaster', 0xeaf2fa, { variance: 0.04 });
const snowShadow = paint('plaster', 0xb6cbe0, { variance: 0.06 });
const snowShoulderShade = (x, y, z) => {
  if (y >= 54) return snowDrift(x, y, z);
  if (y >= 46) return lerpHex(0xb6cbe0, 0x73b7e0, (54 - y) / 10);
  return frostDeep(x, y, z);
};

const cyanRuneHex = (x, y, z) => {
  const d = Math.hypot(x * 0.95, (y - 48) * 0.85);
  if (d <= 2.3) return 0xf2ffff;
  if (d <= 4.1) return 0x4ef0ff;
  return 0x168fff;
};

const ICE_GOLEM_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -1.065, y: 0, z: -0.6 }),
  max: Object.freeze({ x: 1.065, y: 2.49, z: 0.6 }),
});

const ICE_GOLEM_MOTION_PROFILE = Object.freeze({
  archetype: 'biped',
  anatomicalPreset: 'humanoid',
  bendSign: 1,
  attackStyle: 'club_overhead',
  intelligenceTier: 'Instinct',
  idle: 'guard',
  strideHz: 0.64,
  sway: 0.055,
  lateral: 0.025,
  counter: 0.09,
  crestLag: 0.06,
  breathHz: 0.28,
  breath: 0.008,
  curiosity: 0.05,
  windup: 0.52,
  strike: 0.21,
  recovery: 0.56,
});

const ICE_GOLEM_MOTION_FIT = buildDefaultBipedMotionFit(-0.48, [0, 0.03, 0.24], [0, 0.48, -0.39], [0, -0.06, -0.06]);

const ICE_GOLEM_EYE_PROFILE = Object.freeze({
  pupilShape: 'Slit',
  nocturnalDilate: false,
  nightGlow: 0.96,
  moodTint: Object.freeze([0.36, 0.95, 1.0]),
});

const ICE_GOLEM_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.15, 0.12, 0.18]),
      max: Object.freeze([-0.06, 0.18, 0.30]),
    }),
    center: Object.freeze([-0.105, 0.15, 0.24]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: VS,
    pupilShape: 'GlowingCore',
    irisHex: '#66f6ff',
    eyelidHex: '#26659c',
    nocturnal: true,
    lod0Style: 'option2_flush_rpg',
    lod1Style: 'option1_micro_iris',
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.06, 0.12, 0.18]),
      max: Object.freeze([0.15, 0.18, 0.30]),
    }),
    center: Object.freeze([0.105, 0.15, 0.24]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: VS,
    pupilShape: 'GlowingCore',
    irisHex: '#66f6ff',
    eyelidHex: '#26659c',
    nocturnal: true,
    lod0Style: 'option2_flush_rpg',
    lod1Style: 'option1_micro_iris',
  }),
]);

export const ICE_GOLEM_VARIANTS = Object.freeze([
  Object.freeze({
    key: 'frostgate_glacial_golem',
    look: Object.freeze({ familyId: 'glacial_ice_golem', rank: 'elite', form: 'glacier_monolith', regional: ICE_GOLEM_BIOME }),
    structuralSummary: 'Ironthorn alpine glacier monolith golem with faceted blue-white glaze frost plates, embedded glowing cyan rune core, snow-draped jagged shoulders, and spiked-ice crusher fists.',
  }),
]);

export function buildGlacialIceGolemVisual(ctx = {}) {
  const r = createGuardianRigBuilder(ICE_GOLEM_ID, VS, ['glaze', 'ice', 'snow', 'emissive_rune', 'eye_luminous'], ctx, {
    lodStep: 2,
    motionProfile: ICE_GOLEM_MOTION_PROFILE,
    motionFit: ICE_GOLEM_MOTION_FIT,
    solve(n, t, clip) {
      if (clip === 'roar' || clip === 'special') {
        const shiver = Math.sin(t * 9.0);
        if (n.name === 'arm_L_lower' || n.name === 'arm_R_lower') n.rotation.z += n.side * 0.08 * shiver;
      }
    },
  });

  // 1. TORSO - Angular faceted blue-white glaze monolith + jagged shoulder spires + cyan rune core (`glaze` + `emissive_rune` = 2)
  r.part('torso', 'root', [0, 32, 0], [-34, 20, -18], [34, 80, 16], ({ box, clearBox, prism }) => {
    // Tapered glacial waist & diamond hip girdle (avoids separate pelvis bone)
    box(-10, 24, -7, 10, 35, 7, frostDeep, 'glaze');
    box(-12, 30, -8, 12, 34, 8, frostMid, 'glaze');
    box(-5, 20, 5, 5, 31, 8, (x, y, z) => (y <= 22 || Math.abs(x) >= 4 ? frostEdge(x, y, z) : frostAbyss(x, y, z)), 'glaze');

    // Broad V-tapered faceted glacier chest slab
    for (let y = 34; y <= 62; y += 1) {
      const t = (y - 34) / 28;
      const hx = Math.round(10 + 9.5 * Math.pow(t, 0.72));
      const hz = Math.round(7.5 + 4.5 * Math.sin(t * Math.PI * 0.85));
      for (let z = -hz; z <= hz; z += 1) {
        for (let x = -hx; x <= hx; x += 1) {
          // Chamfer corners sharply for chiseled crystal-glacier monolith facets
          if (Math.abs(x) + Math.abs(z) * 1.15 > hx + hz - 3) continue;
          const ridge = Math.abs(x) >= hx - 2 || y >= 60 || z >= hz - 1;
          const col = ridge && (y > 46 || Math.abs(x) > 13)
            ? frostEdge(x, y, z)
            : z < -hz + 3
              ? frostAbyss(x, y, z)
              : frostMid(x, y, z);
          box(x, y, z, x, y, z, col, 'glaze');
        }
      }
    }

    // Thick high angular ice gorget collar
    box(-10, 60, -8, 10, 65, 6, frostDeep, 'glaze');
    clearBox(-6, 61, -2, 6, 66, 10);

    // Carved diamond CHEST RUNE cavity (even-aligned for bold LOD1 survival!)
    clearBox(-7, 40, 3, 6, 55, 16);
    box(-7, 39, 2, 6, 56, 4, frostAbyss, 'glaze');
    // Glowing cyan rune core diamond (2+ vox deep in Z!)
    for (let y = 41; y <= 54; y += 1) {
      for (let x = -6; x <= 5; x += 1) {
        const d = Math.abs(x + 0.5) * 0.95 + Math.abs(y - 47.5) * 0.78;
        if (d <= 6.2) {
          box(x, y, 5, x, y, 10, cyanRuneHex(x, y, 8), 'emissive_rune');
        }
      }
    }
    // Crisp beveled white-frost diamond frame cheeks around rune core
    box(-9, 41, 8, -7, 54, 12, frostEdge, 'glaze');
    box(6, 41, 8, 8, 54, 12, frostEdge, 'glaze');
    box(-7, 54, 8, 6, 57, 12, frostEdge, 'glaze');
    box(-7, 38, 8, 6, 41, 12, frostDeep, 'glaze');

    // Towering asymmetrical JAGGED GLACIAL SHOULDER SPIRES peaking at y = 78!
    for (const s of [-1, 1]) {
      const tipBoost = s < 0 ? 1 : -2;
      prism(s * 16, 56, -1, s * 28, 76 + tipBoost, -3, 4.2, 1.3, (x, y, z, t) => (t > 0.65 ? frostEdge(x, y, z) : frostMid(x, y, z)), 'glaze');
      prism(s * 18, 54, 4, s * 32, 65, 5, 3.2, 1.2, (x, y, z, t) => (t > 0.6 ? frostEdge(x, y, z) : frostDeep(x, y, z)), 'glaze');
      prism(s * 12, 57, -5, s * 20, 72 - tipBoost, -10, 3.4, 1.2, frostEdge, 'glaze');
      // Bridge shoulder mass solidly
      box(s * 14, 52, -7, s * 22, 60, 6, frostDeep, 'glaze');
    }

    // Staggered dorsal glacier spine fin shards climbing down the back
    prism(0, 58, -8, 0, 74, -16, 3.5, 1.2, frostEdge, 'glaze');
    prism(-6, 50, -8, -10, 62, -16, 2.8, 1.2, frostMid, 'glaze');
    prism(6, 50, -8, 10, 62, -16, 2.8, 1.2, frostMid, 'glaze');
    prism(0, 42, -7, 0, 50, -15, 2.8, 1.2, frostDeep, 'glaze');
  }, 'glaze');

  // 2. HEAD - Chiseled frost-monolith helm + glowing cyan rune visor + ice-crown horns (`glaze` + `emissive_rune` = 2)
  r.part('head', 'torso', [0, 62, 1], [-12, 58, -10], [12, 82, 12], ({ box, prism }) => {
    box(-5, 58, -4, 5, 65, 5, frostAbyss, 'glaze');
    // Angular chiseled glacier block head
    box(-7, 63, -5, 7, 73, 8, (x, y, z) => (Math.abs(x) >= 6 || y >= 72 ? frostEdge(x, y, z) : frostMid(x, y, z)), 'glaze');
    // Sharp angular jaw wedge & overhanging frost brow
    box(-5, 61, 4, 5, 65, 9, frostEdge, 'glaze');
    box(-8, 70, -4, 8, 73, 10, frostEdge, 'glaze');
    // Recessed dark glacier eye-channel
    box(-6, 65, 6, 6, 69, 8, frostAbyss, 'glaze');
    // Twin vivid cyan rune eyes (2-vox tall x 2-vox deep, even-aligned!)
    box(-5, 66, 7, -2, 67, 10, (x, y) => (y === 67 && x === -4 ? 0xffffff : 0x4ff2ff), 'eye_luminous');
    box(2, 66, 7, 5, 67, 10, (x, y) => (y === 67 && x === 3 ? 0xffffff : 0x4ff2ff), 'eye_luminous');

    // Sweeping jagged glacier crown-crest rising cleanly to y = 82 (~2.46m tall!)
    prism(0, 72, 1, 0, 81, -4, 2.8, 1.1, frostEdge, 'glaze');
    prism(-5, 72, 0, -9, 78, -5, 2.1, 1.1, frostMid, 'glaze');
    prism(5, 72, 0, 9, 78, -5, 2.1, 1.1, frostMid, 'glaze');
  }, 'glaze');

  // 3. SNOW-DRAPED JAGGED UPPER ARMS (`snow`) + COLOSSAL SPIKED-ICE FISTS (`ice`)
  for (const side of ['L', 'R']) {
    const s = side === 'L' ? -1 : 1;
    const ax0 = Math.min(s * 14, s * 34);
    const ax1 = Math.max(s * 14, s * 34);

    // Upper arm: Thick alpine snow-cap draped over jagged glacier upper arm (`snow` = 1 draw call)
    r.part(`arm_${side}_upper`, 'torso', [s * 20, 54, 0], [ax0, 34, -8], [ax1, 64, 10], ({ box, ellipsoid, prism }) => {
      // Packed snow-mantle shoulder drift sloping across shoulder peak
      ellipsoid(s * 22, 56, 0, 7.6, 5.2, 7.8, snowShoulderShade, 'snow');
      prism(s * 24, 57, -1, s * 32, 63, -2, 3.0, 1.3, snowDrift, 'snow');
      // Heavy sloped bicep block fading to cool glacier-snow shadow
      box(s * 18, 36, -5, s * 28, 55, 6, snowShoulderShade, 'snow');
      box(s * 21, 35, -3, s * 27, 42, 4, snowShadow, 'snow');
    }, 'snow');

    // Lower arm: Massive translucent-styled faceted SPIKED-ICE crusher fist (`ice` = 1 draw call)
    r.part(`arm_${side}_lower`, `arm_${side}_upper`, [s * 24, 38, 0], [ax0 - 2, 12, -8], [ax1 + 2, 42, 22], ({ box, prism }) => {
      // Flared faceted glacier forearm gauntlet
      box(s * 19, 24, -6, s * 30, 40, 7, iceCrystalFacet, 'ice');
      // Jagged backward elbow icicle spur
      prism(s * 26, 36, -4, s * 29, 41, -8, 2.2, 1.0, iceCrystalFacet, 'ice');
      // Colossal boulder-sized spiked ice fist
      box(s * 18, 13, -3, s * 31, 27, 13, (x, y, z) => iceCrystalFacet(x, y, z, (z + 3) / 16), 'ice');
      // 3 razor-sharp jutting crystal knuckle spikes reaching forward to z = 21!
      prism(s * 20, 20, 11, s * 20, 21, 19, 2.0, 1.0, iceCrystalFacet, 'ice');
      prism(s * 25, 21, 11, s * 25, 22, 21, 2.3, 1.0, iceCrystalFacet, 'ice');
      prism(s * 29, 20, 11, s * 30, 21, 18, 1.9, 1.0, iceCrystalFacet, 'ice');
      // Forearm hanging ice shard spike
      prism(s * 30, 28, 3, s * 34, 23, 3, 2.0, 1.0, iceCrystalFacet, 'ice');
    }, 'ice');
  }

  // 4. FACETED GLACIAL LEGS (`ice` upper, `glaze` lower + wide flat boots y = 0..2 grounded!)
  for (const side of ['L', 'R']) {
    const s = side === 'L' ? -1 : 1;
    const lx0 = Math.min(s * 2, s * 18);
    const lx1 = Math.max(s * 2, s * 18);

    r.part(`leg_${side}_upper`, 'torso', [s * 8, 25, 0], [lx0, 12, -8], [lx1, 28, 8], ({ box }) => {
      box(s * 4, 14, -5, s * 13, 27, 5, iceCrystalFacet, 'ice');
      box(s * 5, 16, 3, s * 12, 25, 7, (x, y, z) => iceCrystalFacet(x, y, z, 0.8), 'ice');
    }, 'ice');

    r.part(`leg_${side}_lower`, `leg_${side}_upper`, [s * 8.5, 15, 0], [lx0 - 2, 0, -10], [lx1 + 2, 20, 14], ({ box, prism }) => {
      // Sharp diamond knee-cap shard
      prism(s * 8.5, 15, 4, s * 8.5, 19, 8, 2.6, 1.1, frostEdge, 'glaze');
      // Faceted glacier monolith shin pillar
      box(s * 4, 3, -5, s * 13, 16, 6, (x, y, z) => (Math.abs(x) === 13 || z === 6 ? frostEdge(x, y, z) : frostMid(x, y, z)), 'glaze');
      // Wide stepped glacier ice boot (3 vox thick y = 0..2 grounded!)
      box(s * 3, 0, -8, s * 14, 2, 9, frostAbyss, 'glaze');
      box(s * 4, 2, -6, s * 13, 5, 8, frostMid, 'glaze');
      // Beveled frost toe wedge
      box(s * 4, 0, 8, s * 13, 2, 12, frostEdge, 'glaze');
    }, 'glaze');
  }

  return r.complete();
}

export const ICE_GOLEM_ENTRY = buildGuardianEntry({
  id: ICE_GOLEM_ID,
  name: '霜关冰川石魔',
  nameEn: 'Frostgate Glacial Ice Golem',
  lore: '铁棘边疆雪峰裂谷中苏醒的冰川巨像，棱面蓝白釉霜铠甲覆盖厚雪肩甲，胸腔深处嵌入炽亮青蓝冰霜符文核，双拳刺出锋利冰晶尖锥。',
  biomeId: ICE_GOLEM_BIOME,
  polityId: ICE_GOLEM_POLITY,
  subBiomes: [ICE_GOLEM_BIOME, 'alpine_frost_ridge', 'frozen_pass'],
  tier: 3,
  voxelSizeMeters: VS,
  bounds: ICE_GOLEM_BOUNDS,
  sharedMaterialKeys: ['glaze', 'ice', 'snow', 'emissive_rune', 'eye_luminous'],
  tags: ['fauna', 'creature', 'elemental', 'golem', 'ice', 'glacial', 'biped', ICE_GOLEM_BIOME, ICE_GOLEM_POLITY],
  combatStats: {
    level: 9,
    maxHp: 185,
    ac: 18,
    speed: 6.5,
    abilities: { STR: 23, DEX: 7, CON: 21, INT: 5, WIS: 11, CHA: 5 },
    actions: ['glacial_fist_crush', 'rune_frost_nova', 'icicle_slam'],
    xpReward: 1600,
  },
  bodyProfile: {
    raceId: ICE_GOLEM_ID,
    stature: 2.49,
    shoulderWidth: 2.13,
    bodyLength: 1.2,
    footPlaneY: 0,
  },
  sockets: [
    { id: 'socket_ice_fist_l', bone: 'arm_L_lower', offset: Object.freeze({ x: -0.04, y: -0.63, z: 0.24 }) },
    { id: 'socket_ice_fist_r', bone: 'arm_R_lower', offset: Object.freeze({ x: 0.04, y: -0.63, z: 0.24 }) },
    { id: 'socket_frost_core', bone: 'torso', offset: Object.freeze({ x: 0, y: 0.48, z: 0.3 }) },
  ],
  motionProfile: ICE_GOLEM_MOTION_PROFILE,
  motionFit: ICE_GOLEM_MOTION_FIT,
  eyeProfile: ICE_GOLEM_EYE_PROFILE,
  eyeSockets: ICE_GOLEM_EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#123859', eyelidHex: '#1e5382' },
    mouth: { bone: 'head', lipHex: '#3b8bc4', backingHex: '#123859' },
    overlays: { eyeGlow01: 0.96, eyeGlowHex: '#66f6ff' },
  },
  speciesTaxonomy: Object.freeze({
    clade: 'golem_construct',
    archetype: 'heavy_biped',
    intelligenceTier: 'Instinct',
    dignityTier: 'Sentinel',
  }),
  variantMatrix: ICE_GOLEM_VARIANTS,
  buildVisual: buildGlacialIceGolemVisual,
});

// ============================================================================
// 4. Cinder Obsidian Magma Colossus
//    Biome: volcanic_cinder_badlands | Polity: cinder_abyss_cult
//    Materials: ['stone', 'ashlar', 'emissive_rune'] | drawCalls === 12
//    (ZERO static fluid material keys; glowing fissures strictly on emissive_rune)
// ============================================================================

export const COLOSSUS_ID = 'crt_cinder_obsidian_magma_colossus';
const COLOSSUS_BIOME = 'volcanic_cinder_badlands';
const COLOSSUS_POLITY = 'cinder_abyss_cult';

const basaltDeep = paint('ashlar', 0x1c1b20, { courseH: 5, blockW: 8, blockD: 8, variance: 0.07 });
const basaltMid = paint('ashlar', 0x2f2d36, { courseH: 5, blockW: 8, blockD: 8, variance: 0.08 });
const basaltAsh = paint('ashlar', 0x4b4652, { courseH: 4, blockW: 6, blockD: 6, variance: 0.07 });

const obsidianCore = paint('ashlar', 0x130f1c, { courseH: 4, blockW: 6, blockD: 6, variance: 0.06 });
const obsidianFacet = paint('ashlar', 0x251d36, { courseH: 4, blockW: 6, blockD: 6, variance: 0.07 });
const obsidianRim = paint('ashlar', 0x4e426b, { courseH: 4, blockW: 6, blockD: 6, variance: 0.06 });
const emberCrustEdge = 0x7a2614;

const emberSeamHex = (x, y, z) => {
  const heat = Math.sin(x * 0.55 + y * 0.45) * 0.4 + Math.cos(z * 0.45) * 0.3;
  const centerDist = Math.hypot(x * 0.85, (y - 48) * 0.72);
  if (centerDist <= 2.6 || heat > 0.55) return 0xfff3b5;
  if (centerDist <= 4.8 || heat > -0.1) return 0xff8f1a;
  return 0xd9350b;
};

const COLOSSUS_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -1.095, y: 0, z: -0.54 }),
  max: Object.freeze({ x: 1.095, y: 2.55, z: 0.54 }),
});

const COLOSSUS_MOTION_PROFILE = Object.freeze({
  archetype: 'biped',
  anatomicalPreset: 'humanoid',
  bendSign: 1,
  attackStyle: 'club_overhead',
  intelligenceTier: 'Instinct',
  idle: 'guard',
  strideHz: 0.6,
  sway: 0.06,
  lateral: 0.028,
  counter: 0.1,
  crestLag: 0.06,
  breathHz: 0.32,
  breath: 0.01,
  curiosity: 0.05,
  windup: 0.56,
  strike: 0.22,
  recovery: 0.6,
});

const COLOSSUS_MOTION_FIT = buildDefaultBipedMotionFit(-0.48, [0, 0.03, 0.24], [0, 0.51, -0.42], [0, -0.06, -0.06]);

const COLOSSUS_EYE_PROFILE = Object.freeze({
  pupilShape: 'Slit',
  nocturnalDilate: false,
  nightGlow: 1.0,
  moodTint: Object.freeze([1.0, 0.52, 0.12]),
});

const COLOSSUS_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.15, 0.12, 0.18]),
      max: Object.freeze([-0.06, 0.18, 0.30]),
    }),
    center: Object.freeze([-0.105, 0.15, 0.24]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: VS,
    pupilShape: 'GlowingCore',
    irisHex: '#ff991a',
    eyelidHex: '#130f1c',
    nocturnal: true,
    lod0Style: 'option2_flush_rpg',
    lod1Style: 'option1_micro_iris',
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.06, 0.12, 0.18]),
      max: Object.freeze([0.15, 0.18, 0.30]),
    }),
    center: Object.freeze([0.105, 0.15, 0.24]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: VS,
    pupilShape: 'GlowingCore',
    irisHex: '#ff991a',
    eyelidHex: '#130f1c',
    nocturnal: true,
    lod0Style: 'option2_flush_rpg',
    lod1Style: 'option1_micro_iris',
  }),
]);

export const COLOSSUS_VARIANTS = Object.freeze([
  Object.freeze({
    key: 'cinder_obsidian_colossus',
    look: Object.freeze({ familyId: 'obsidian_cinder_colossus', rank: 'apex', form: 'caldera_juggernaut', regional: COLOSSUS_BIOME }),
    structuralSummary: 'Volcanic basalt-and-obsidian colossus with glowing recessed ember-rune caldera seams, jagged slag pauldrons, swept obsidian crown-horn crest, and massive crusher fists.',
  }),
]);

export function buildObsidianMagmaColossusVisual(ctx = {}) {
  const r = createGuardianRigBuilder(COLOSSUS_ID, VS, ['stone', 'ashlar', 'emissive_rune', 'eye_luminous'], ctx, {
    lodStep: 2,
    motionProfile: COLOSSUS_MOTION_PROFILE,
    motionFit: COLOSSUS_MOTION_FIT,
    solve(n, t, clip) {
      if (clip === 'roar' || clip === 'special') {
        const rumble = Math.sin(t * 6.5);
        if (n.name === 'torso') n.position.y += VS * 0.3 * Math.abs(rumble);
        if (n.name === 'head') n.rotation.x -= 0.18;
      }
    },
  });

  // 1. TORSO - Fractured volcanic basalt hulk + glowing recessed EMBER-RUNE seams + JAGGED SLAG PAULDRONS (`stone` + `emissive_rune` = 2)
  r.part('torso', 'root', [0, 32, 0], [-36, 20, -18], [36, 78, 16], ({ box, clearBox, prism, superellipsoid }) => {
    // Stepped basalt hip girdle & loin slab (replaces pelvis bone)
    box(-11, 24, -8, 11, 35, 8, basaltDeep, 'stone');
    box(-13, 30, -9, 13, 34, 9, basaltAsh, 'stone');
    box(-5, 20, 6, 5, 31, 9, (x, y, z) => (y <= 22 || Math.abs(x) >= 4 ? basaltAsh(x, y, z) : basaltDeep(x, y, z)), 'stone');

    // Gargantuan broad volcanic basalt chest bulk
    superellipsoid(0, 48, 0, 19.2, 16.5, 13.0, 2.6, (x, y, z) => {
      if (y >= 59) return basaltAsh(x, y, z);
      if (hash3(Math.floor(x / 3), Math.floor(y / 3), Math.floor(z / 3), 29) > 0.78) return basaltAsh(x, y, z);
      return z < -6 || y < 38 ? basaltDeep(x, y, z) : basaltMid(x, y, z);
    }, 'stone');

    // Fractured glowing caldera furnace core & radiating RECESSED EMBER-RUNE SEAMS (`emissive_rune`, 2-vox wide even-aligned!)
    clearBox(-7, 41, 4, 6, 54, 15);
    // Blazing core
    box(-6, 42, 6, 5, 53, 12, emberSeamHex, 'emissive_rune');
    // Outer diagonal/orthogonal radiating glowing rune fissures across front chest!
    box(-14, 46, 8, -6, 47, 13, emberSeamHex, 'emissive_rune');
    box(5, 46, 8, 13, 47, 13, emberSeamHex, 'emissive_rune');
    box(-2, 34, 8, 1, 42, 13, emberSeamHex, 'emissive_rune');
    box(-10, 52, 7, -6, 55, 13, emberSeamHex, 'emissive_rune');
    box(5, 52, 7, 9, 55, 13, emberSeamHex, 'emissive_rune');

    // Dorsal glowing volcanic spine crack
    box(-2, 38, -13, 1, 58, -8, emberSeamHex, 'emissive_rune');

    // Sculpted basalt pectoral plates framing the recessed glowing caldera
    box(-16, 48, 9, -8, 59, 14, basaltMid, 'stone');
    box(7, 48, 9, 15, 59, 14, basaltMid, 'stone');
    box(-14, 38, 9, -6, 45, 13, basaltDeep, 'stone');
    box(5, 38, 9, 13, 45, 13, basaltDeep, 'stone');
    box(-12, 57, 6, 11, 63, 13, basaltAsh, 'stone');

    // High volcanic collar ridge behind neck
    box(-10, 59, -9, 10, 67, -4, basaltDeep, 'stone');

    // Towering JAGGED SLAG PAULDRONS thrusting up & out!
    for (const s of [-1, 1]) {
      box(s * 14, 52, -8, s * 28, 62, 8, (x, y, z) => (y >= 60 ? basaltAsh(x, y, z) : basaltDeep(x, y, z)), 'stone');
      prism(s * 20, 60, 0, s * 33, 74, -2, 4.4, 1.4, (x, y, z, t) => (t > 0.65 ? basaltAsh(x, y, z) : basaltMid(x, y, z)), 'stone');
      prism(s * 22, 58, 4, s * 35, 66, 6, 3.2, 1.2, basaltAsh, 'stone');
      prism(s * 16, 60, -5, s * 24, 71, -11, 3.2, 1.2, basaltDeep, 'stone');
    }

    // Jagged back slag fins
    prism(0, 56, -10, 0, 72, -17, 3.8, 1.3, basaltAsh, 'stone');
    prism(-8, 52, -10, -14, 65, -17, 3.0, 1.2, basaltMid, 'stone');
    prism(8, 52, -10, 14, 65, -17, 3.0, 1.2, basaltMid, 'stone');
  }, 'stone');

  // 2. HEAD - Chiseled obsidian visage + swept OBSIDIAN CROWN-HORN CREST + glowing ember eyes & jaw (`ashlar` + `emissive_rune` = 2)
  r.part('head', 'torso', [0, 62, 1], [-18, 58, -12], [18, 84, 14], ({ box, prism, sweep }) => {
    box(-5, 58, -4, 5, 65, 5, obsidianCore, 'ashlar');
    // Razor-faceted obsidian skull
    box(-7, 63, -5, 7, 73, 8, (x, y, z) => (Math.abs(x) >= 6 || y >= 72 ? obsidianRim(x, y, z) : obsidianFacet(x, y, z)), 'ashlar');
    // Heavy volcanic brow crest & recessed dark mask cavity
    box(-8, 70, -3, 8, 73, 10, obsidianRim, 'ashlar');
    box(-6, 63, 6, 6, 69, 9, obsidianCore, 'ashlar');
    // Angular jaw slab with raised glowing ember furnace grin peeking clearly above gorget
    box(-5, 61, 5, 5, 64, 10, obsidianFacet, 'ashlar');
    box(-4, 62, 9, 3, 63, 11, emberSeamHex, 'emissive_rune');
    // Twin blazing ember-orange eyes (2-vox tall x 2-vox deep, even-aligned!)
    box(-5, 66, 7, -2, 67, 10, (x, y) => (y === 67 && x === -4 ? 0xfff8c8 : 0xff8c1a), 'eye_luminous');
    box(2, 66, 7, 5, 67, 10, (x, y) => (y === 67 && x === 3 ? 0xfff8c8 : 0xff8c1a), 'eye_luminous');

    // Dramatic SWEPT OBSIDIAN CROWN-HORN CREST rising to y = 84 (~2.52m tall!)
    for (const s of [-1, 1]) {
      sweep(
        [
          [s * 5, 71, 2, 2.5, 2.5, 2.5],
          [s * 11, 76, -1, 2.1, 2.1, 2.1],
          [s * 15, 81, -5, 1.5, 1.5, 1.5],
          [s * 13, 83, -8, 1.2, 1.2, 1.2],
        ],
        (x, y, z, t) => (t > 0.65 ? obsidianRim(x, y, z) : obsidianFacet(x, y, z)),
        'ashlar'
      );
    }
    // Central obsidian crown peak spike
    prism(0, 72, 2, 0, 82, -3, 2.5, 1.1, obsidianRim, 'ashlar');
  }, 'ashlar');

  // 3. FRACTURED BASALT UPPER ARMS (`stone`) + COLOSSAL OBSIDIAN CRUSHER FISTS (`ashlar`)
  for (const side of ['L', 'R']) {
    const s = side === 'L' ? -1 : 1;
    const ax0 = Math.min(s * 14, s * 36);
    const ax1 = Math.max(s * 14, s * 36);

    r.part(`arm_${side}_upper`, 'torso', [s * 21, 54, 0], [ax0, 34, -8], [ax1, 62, 10], ({ box, ellipsoid, prism }) => {
      ellipsoid(s * 22, 54, 0, 6.2, 6.0, 6.2, basaltMid, 'stone');
      box(s * 19, 36, -6, s * 29, 54, 6, (x, y, z) => (Math.abs(x) === 29 || y >= 52 ? basaltAsh(x, y, z) : basaltDeep(x, y, z)), 'stone');
      // Jagged basalt bicep ridge spur
      prism(s * 26, 48, 0, s * 33, 52, -2, 2.6, 1.2, basaltAsh, 'stone');
    }, 'stone');

    r.part(`arm_${side}_lower`, `arm_${side}_upper`, [s * 25, 38, 0], [ax0 - 2, 10, -10], [ax1 + 2, 42, 20], ({ box, prism }) => {
      // Heavy flared angular obsidian vambrace gauntlet
      box(s * 19, 25, -6, s * 32, 40, 8, (x, y, z) => {
        if (Math.abs(x) === 32 || y === 40) return obsidianRim(x, y, z);
        if (y % 5 === 0 && z >= 6) return emberCrustEdge;
        return obsidianFacet(x, y, z);
      }, 'ashlar');
      // Obsidian elbow fin crest
      prism(s * 27, 36, -5, s * 31, 41, -9, 2.6, 1.2, obsidianRim, 'ashlar');
      // Colossal heavy obsidian crusher boulder-fist with beveled facets & ember crack lines!
      box(s * 18, 11, -3, s * 33, 27, 15, (x, y, z) => {
        const outerX = Math.abs(x) === 33 || Math.abs(x) === 18;
        if (z >= 14 || y === 11 || (outerX && (y === 27 || y <= 13 || z <= -2 || z >= 13))) return obsidianRim(x, y, z);
        if ((z === 13 || outerX) && (y === 18 || y === 19) && z >= 2) return emberCrustEdge;
        if (outerX && Math.abs(z - 6) <= 1 && y >= 15 && y <= 23) return obsidianRim(x, y, z);
        return obsidianCore(x, y, z);
      }, 'ashlar');
      // Outer raised slag gauntlet boss stud plates breaking up side profile
      box(s * 33, 15, 2, s * 34, 23, 10, (x, y, z) => (y === 19 ? emberCrustEdge : obsidianRim(x, y, z)), 'ashlar');
      // Heavy squared obsidian knuckle-ram studs
      for (const kx of [20, 25, 30]) {
        box(s * kx - 1, 14, 15, s * kx + 1, 21, 17, obsidianRim, 'ashlar');
      }
      // Brutish thumb guard block
      box(s * 17, 13, 5, s * 20, 20, 12, obsidianFacet, 'ashlar');
    }, 'ashlar');
  }

  // 4. COLUMNAR BASALT THIGHS (`stone`) + HEAVY OBSIDIAN GREAVES & CRUSHER BOOTS (`ashlar`, y = 0..2 grounded!)
  for (const side of ['L', 'R']) {
    const s = side === 'L' ? -1 : 1;
    const lx0 = Math.min(s * 2, s * 18);
    const lx1 = Math.max(s * 2, s * 18);

    r.part(`leg_${side}_upper`, 'torso', [s * 8, 25, 0], [lx0, 12, -8], [lx1, 28, 8], ({ box }) => {
      box(s * 4, 14, -5, s * 13, 27, 6, basaltMid, 'stone');
      box(s * 5, 16, 4, s * 12, 25, 7, basaltAsh, 'stone');
    }, 'stone');

    r.part(`leg_${side}_lower`, `leg_${side}_upper`, [s * 8.5, 15, 0], [lx0 - 2, 0, -10], [lx1 + 2, 20, 14], ({ box, prism }) => {
      // Sharp obsidian knee-ram spur
      prism(s * 8.5, 15, 4, s * 8.5, 19, 8, 2.8, 1.1, obsidianRim, 'ashlar');
      // Heavy flared obsidian shin greave
      box(s * 4, 3, -5, s * 13, 16, 6, (x, y, z) => (Math.abs(x) === 13 || z === 6 ? obsidianRim(x, y, z) : obsidianFacet(x, y, z)), 'ashlar');
      // Massive crusher foot base (3 vox thick y = 0..2 grounded!)
      box(s * 3, 0, -8, s * 14, 2, 9, obsidianCore, 'ashlar');
      box(s * 4, 2, -6, s * 13, 5, 8, obsidianFacet, 'ashlar');
      box(s * 4, 0, 8, s * 13, 2, 12, (x, y, z) => (z === 12 ? obsidianRim(x, y, z) : emberCrustEdge), 'ashlar');
    }, 'ashlar');
  }

  return r.complete();
}

export const COLOSSUS_ENTRY = buildGuardianEntry({
  id: COLOSSUS_ID,
  name: '烬渊黑曜熔核巨像',
  nameEn: 'Cinder Abyss Obsidian Magma Colossus',
  lore: '盘踞火山烬土裂隙的黑曜石与玄武岩魔像，躯干龟裂的深槽中透出炽白熔火符纹，双肩耸立焦黑矿渣尖铠，头顶黑曜冠角，双拳如陨铁碎岩重锤。',
  biomeId: COLOSSUS_BIOME,
  polityId: COLOSSUS_POLITY,
  subBiomes: [COLOSSUS_BIOME, 'cinder_charred_thicket', 'caldera_rim'],
  tier: 4,
  voxelSizeMeters: VS,
  bounds: COLOSSUS_BOUNDS,
  sharedMaterialKeys: ['stone', 'ashlar', 'emissive_rune', 'eye_luminous'],
  tags: ['fauna', 'creature', 'elemental', 'colossus', 'obsidian', 'volcanic', 'biped', COLOSSUS_BIOME, COLOSSUS_POLITY],
  combatStats: {
    level: 10,
    maxHp: 210,
    ac: 19,
    speed: 6.0,
    abilities: { STR: 24, DEX: 7, CON: 22, INT: 6, WIS: 11, CHA: 6 },
    actions: ['obsidian_crusher_slam', 'caldera_seam_burst', 'slag_tremor'],
    xpReward: 1950,
  },
  bodyProfile: {
    raceId: COLOSSUS_ID,
    stature: 2.55,
    shoulderWidth: 2.19,
    bodyLength: 1.08,
    footPlaneY: 0,
  },
  sockets: [
    { id: 'socket_crusher_l', bone: 'arm_L_lower', offset: Object.freeze({ x: -0.04, y: -0.66, z: 0.18 }) },
    { id: 'socket_crusher_r', bone: 'arm_R_lower', offset: Object.freeze({ x: 0.04, y: -0.66, z: 0.18 }) },
    { id: 'socket_caldera_core', bone: 'torso', offset: Object.freeze({ x: 0, y: 0.48, z: 0.36 }) },
    { id: 'socket_horn_crown', bone: 'head', offset: Object.freeze({ x: 0, y: 0.66, z: -0.06 }) },
  ],
  motionProfile: COLOSSUS_MOTION_PROFILE,
  motionFit: COLOSSUS_MOTION_FIT,
  eyeProfile: COLOSSUS_EYE_PROFILE,
  eyeSockets: COLOSSUS_EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#0b0812', eyelidHex: '#251d36' },
    mouth: { bone: 'head', lipHex: '#7a2614', backingHex: '#0b0812' },
    overlays: { eyeGlow01: 1.0, eyeGlowHex: '#ff991a' },
  },
  speciesTaxonomy: Object.freeze({
    clade: 'golem_construct',
    archetype: 'heavy_biped',
    intelligenceTier: 'Instinct',
    dignityTier: 'ApexPredator',
  }),
  variantMatrix: COLOSSUS_VARIANTS,
  buildVisual: buildObsidianMagmaColossusVisual,
});

export const ENTRIES = Object.freeze([ICE_GOLEM_ENTRY, COLOSSUS_ENTRY]);
