/**
 * @file src/content/packs/fauna/exotic_mounts_and_sky_creatures/crt_underdark_bioluminescent_manta_glider.js
 * Underdark Bioluminescent Manta Glider (`crt_underdark_bioluminescent_manta_glider`).
 * Biome target: `underdark_mycelium_cavern` (secondary polity: `underdark_drow_enclave`).
 *
 * Articulated subterranean gliding ray (5 solid bones + root, 11 drawCalls exact at LOD0 & LOD1):
 * - Sweeping indigo-velvet arched pectoral wings lined with glowing cyan-violet
 *   `emissive_rune` bioluminescent vein patterns and constellation spots.
 * - Twin gracefully curled cephalic fins cradling the wide filter-feeding maw.
 * - Ventral resting keel grounded 2 vox thick at y = 0..1 with 5 recessed gill slit pairs.
 * - Symmetric 2-vox deep luminous cyan-amethyst `eye_cornea` eyes.
 * - Slender trailing whip tail kept >= 2x2 thick with glowing node rings for LOD1 survival.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { MASTER, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { ArticulatedCreatureSculptBase } from '../../../../registry/PolymorphicBaseClasses.js';
import { createDefaultHumanoidExpressionSpec } from '../../shared/FacialExpressionContract.js';
import {
  buildAtomicBuffersFromHandle,
  buildExoticCreatureRig,
  hash3,
} from './exoticMountKit.js';

export const ASSET_ID = 'crt_underdark_bioluminescent_manta_glider';
export const BIOME_ID = 'underdark_mycelium_cavern';
export const POLITY_ID = 'underdark_drow_enclave';
export const VOXEL_SIZE_METERS = 0.035;
const VS = VOXEL_SIZE_METERS;

const ASSET_NAME_ZH = '幽暗荧脉蝠鲼滑翔兽';
const ASSET_NAME_EN = 'Underdark Bioluminescent Manta Glider';
const ASSET_LORE_ZH =
  '游弋于幽暗菌林洞穹的靛绒巨型滑翔蝠鲼，宽阔弧翼布满青紫生物荧光脉斑，口前双卷头鳍如夜兰舒展，细长鞭尾缀着荧亮珠环，静默掠过地底暗河与菌冠之间。';

const MATERIAL_KEYS = Object.freeze(['scale', 'emissive_rune', 'eye_luminous']);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'mobulid_manta',
  archetype: 'serpentine_aquatic',
  intelligenceTier: 'Medium',
  dignityTier: 'ExoticCavernGlider',
});

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: true,
  nightGlow: 0.72,
  moodTint: Object.freeze([0.28, 0.88, 1.0]),
});

export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.385, 0.0, 0.07]),
      max: Object.freeze([-0.245, 0.07, 0.175]),
    }),
    center: Object.freeze([-0.315, 0.035, 0.1225]),
    facing: Object.freeze([-1, 0, 0]),
    voxelSize: VS,
    pupilShape: 'Round',
    irisHex: '#47ebff',
    eyelidHex: '#1f1b45',
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.245, 0.0, 0.07]),
      max: Object.freeze([0.385, 0.07, 0.175]),
    }),
    center: Object.freeze([0.315, 0.035, 0.1225]),
    facing: Object.freeze([1, 0, 0]),
    voxelSize: VS,
    pupilShape: 'Round',
    irisHex: '#47ebff',
    eyelidHex: '#1f1b45',
    nocturnal: true,
  }),
]);

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: VS,
  channels: {
    eyelids: { eyeWidthV: 2, eyeHeightV: 2, lashHex: '#0f0e21', eyelidHex: '#252152' },
    mouth: { bone: 'head', lipHex: '#8d72d9', backingHex: '#121024' },
    overlays: { eyeGlow01: 0.72, eyeGlowHex: '#47ebff' },
  },
});

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'swim',
  'fly_glide',
  'special',
  'attack',
  'backstep',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'aquatic',
  anatomicalPreset: 'fish',
  idle: 'prowl',
  strideHz: 0.82,
  breathHz: 0.44,
  breath: 0.015,
  sway: 0.044,
  tailLag: 0.72,
  crestLag: 0.14,
  intelligenceTier: 'Medium',
  emergentActions: Object.freeze(['glide', 'bank_turn', 'doze', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
});

export const MOTION_FIT = undefined;

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    id: 'manta_mycelium_cyan_violet',
    look: Object.freeze({ form: 'cyan_violet', biome: BIOME_ID }),
    summaryZh: '靛绒青紫菌林蝠鲼：深靛丝绒翼面、荧光青紫脉斑与双卷长头鳍',
  }),
  Object.freeze({
    id: 'manta_drow_amethyst_orchid',
    look: Object.freeze({ form: 'amethyst_orchid', biome: BIOME_ID }),
    summaryZh: '曜紫兰华暗渊蝠鲼：黑曜紫绒翼面、兰粉淡青荧纹与微光珠环鞭尾',
  }),
]);

const P_CYAN_VIOLET = Object.freeze({
  velvetDeep: paint('scale', 0x15122e, { variance: 0.04 }),
  velvetDark: paint('scale', 0x211b4a, { variance: 0.04 }),
  velvetMid: paint('scale', 0x312666, { variance: 0.05 }),
  velvetLight: paint('scale', 0x453585, { variance: 0.05 }),
  bellyMist: paint('scale', 0x736c99, { variance: 0.04 }),
  bellyPale: paint('scale', 0x9b94bd, { variance: 0.04 }),
  bellyEdge: paint('scale', 0x474170, { variance: 0.04 }),
  gillSlit: 0x0d0b1d,
  mawDark: 0x120f26,
  glowCyan: 0x3de8ff,
  glowIce: 0x8ef5ff,
  glowViolet: 0xa466ff,
  glowOrchid: 0xd98cff,
  eyeIris: 0x47ebff,
  eyePupil: 0x110e24,
  eyeGlint: 0xf4fcff,
});

const P_ORCHID = Object.freeze({
  ...P_CYAN_VIOLET,
  velvetDeep: paint('scale', 0x1a1026, { variance: 0.04 }),
  velvetDark: paint('scale', 0x2b1840, { variance: 0.04 }),
  velvetMid: paint('scale', 0x402159, { variance: 0.05 }),
  velvetLight: paint('scale', 0x5c307a, { variance: 0.05 }),
  glowCyan: 0xe378ff,
  glowIce: 0xffc2ff,
  glowViolet: 0x59e6d8,
  glowOrchid: 0x9ef7ea,
  eyeIris: 0xe38aff,
});

function bioSpotIntensity(ax, z) {
  const spots = [
    [4.5, 7.0, 2.4],
    [9.5, 3.0, 2.6],
    [5.5, -4.0, 2.3],
    [15.0, 4.0, 2.7],
    [19.0, -2.0, 2.6],
    [14.0, -7.8, 2.2],
    [25.5, 1.0, 2.6],
    [28.5, -5.0, 2.3],
    [35.0, -1.5, 2.2],
    [41.5, -3.5, 1.9],
    [22.0, 5.8, 2.0],
    [3.5, -10.5, 1.9],
  ];
  let best = 0;
  for (const [sx, sz, sr] of spots) {
    const d = Math.hypot(ax - sx, z - sz) / sr;
    if (d < 1.0) best = Math.max(best, 1.0 - d);
  }
  return best;
}

function shadeMantaDorsal(x, y, z, ny, uWing, pal) {
  const ax = Math.abs(x);
  if (ny < -0.25) {
    if (uWing > 0.68) return { color: pal.bellyEdge(ax, y, z), mat: 'scale' };
    if (uWing > 0.42) return { color: pal.bellyMist(ax, y, z), mat: 'scale' };
    return { color: hash3(ax, y, z) > 0.4 ? pal.bellyPale(ax, y, z) : pal.bellyMist(ax, y, z), mat: 'scale' };
  }
  const spot = bioSpotIntensity(ax, z);
  if (spot > 0.44) {
    const useCyan = ((Math.round(ax * 0.2) + Math.round(z * 0.2)) & 1) === 0;
    return {
      color: spot > 0.72 ? pal.glowIce : (useCyan ? pal.glowCyan : pal.glowViolet),
      mat: 'emissive_rune',
    };
  }
  // Flowing undulating bioluminescent vein curve sweeping across mantle into outer wing
  const veinDist = Math.abs(z - (5.5 - ax * 0.3 + Math.sin(ax * 0.22) * 3.0));
  if (ax >= 4 && ax <= 44 && veinDist < 1.15 && ny >= 0.05) {
    return { color: ax > 24 ? pal.glowViolet : pal.glowCyan, mat: 'emissive_rune' };
  }
  const vein2Dist = Math.abs(z - (-5.0 + Math.cos(ax * 0.18) * 2.4 - ax * 0.06));
  if (ax >= 6 && ax <= 36 && vein2Dist < 0.95 && ny >= 0.1) {
    return { color: pal.glowOrchid, mat: 'emissive_rune' };
  }
  if (ax <= 1 && ny > 0.5) return { color: pal.velvetDeep(ax, y, z), mat: 'scale' };
  if (uWing > 0.72) return { color: pal.velvetDark(ax, y, z), mat: 'scale' };
  if (ny > 0.6 && hash3(ax, y, z) > 0.5) return { color: pal.velvetLight(ax, y, z), mat: 'scale' };
  return { color: hash3(ax, y, z) > 0.55 ? pal.velvetDark(ax, y, z) : pal.velvetMid(ax, y, z), mat: 'scale' };
}

function drawMantaWing(sideSign, point, pal) {
  for (let ax = 8; ax <= 52; ax += 1) {
    const u = Math.max(0, Math.min(1, (ax - 8) / 44));
    // Dramatic falcon-arched leading edge & graceful tapering trailing crescent
    const zLead = 12.2 - 2.0 * u - 14.5 * Math.pow(u, 1.48);
    const zTrail = -15.5 + 7.2 * u + 5.2 * Math.pow(u, 1.7);
    const chord = Math.max(2.4, zLead - zTrail);
    const yCenter = 5.0 + Math.sin(u * Math.PI * 0.8) * 6.5 + u * 3.4;
    const baseHalfH = Math.max(1.1, 2.8 * (1 - u * 0.58));
    for (let z = Math.floor(zTrail); z <= Math.ceil(zLead); z += 1) {
      const v = Math.max(0, Math.min(1, (z - zTrail) / chord));
      const thicknessFactor = 0.52 + 0.48 * Math.sin(Math.pow(v, 0.72) * Math.PI);
      const halfH = Math.max(1.0, baseHalfH * thicknessFactor);
      // Guarantee >= 2 voxels vertical thickness at every point for LOD1 wing integrity
      const yMin = Math.floor(yCenter - halfH);
      const yMax = Math.max(yMin + 1, Math.ceil(yCenter + halfH));
      const isLeadGlow = v > 0.9 && u > 0.25;
      const isTrailGlow = v < 0.08 && u > 0.35;
      const isTipGlow = u > 0.91;
      for (let y = yMin; y <= yMax; y += 1) {
        const ny = (y - yCenter) / Math.max(0.5, halfH);
        const wx = sideSign * ax;
        if (isTipGlow && ny >= -0.2) {
          point(wx, y, z, u > 0.95 ? pal.glowIce : pal.glowCyan, 'emissive_rune');
        } else if (isLeadGlow && ny >= 0.05) {
          point(wx, y, z, pal.glowCyan, 'emissive_rune');
        } else if (isTrailGlow && ny >= 0.05) {
          point(wx, y, z, pal.glowViolet, 'emissive_rune');
        } else {
          const shaded = shadeMantaDorsal(wx, y, z, ny, u, pal);
          point(wx, y, z, shaded.color, shaded.mat);
        }
      }
    }
  }
}

function attachMantaMotion(handle) {
  const baseAnimate = handle.animate.bind(handle);
  handle.animate = (timeSec, action = 'idle', params = {}) => {
    const t = Number.isFinite(timeSec) ? timeSec : 0;
    const act = String(action || 'idle').toLowerCase();
    const res = baseAnimate(t, action, params);
    const isGlide = act === 'walk' || act === 'run' || act === 'swim' || act === 'fly_glide';
    const freq = act === 'run' ? 3.8 : isGlide ? 2.1 : 1.25;
    const amp = act === 'special' || act === 'attack' ? 0.36 : isGlide ? 0.26 : 0.14;
    const body = handle.joints.body;
    const head = handle.joints.head;
    const wingL = handle.joints.wing_l;
    const wingR = handle.joints.wing_r;
    const tail0 = handle.joints.tail_0;
    const tail1 = handle.joints.tail_1;
    if (body) {
      body.rotation.x = 0.045 * Math.sin(t * freq - 0.5) + (act === 'attack' ? -0.1 : 0);
      body.rotation.z = (isGlide ? 0.06 : 0.025) * Math.sin(t * freq * 0.55);
      body.rotation.y = (isGlide ? 0.05 : 0.02) * Math.sin(t * freq * 0.45 + 0.3);
      if (body.object3D) body.object3D.rotation.set(body.rotation.x, body.rotation.y, body.rotation.z);
    }
    if (head) {
      if (act === 'preen') {
        head.rotation.y = -0.36 + 0.10 * Math.sin(t * 2.8);
        head.rotation.x = 0.24 + 0.08 * Math.sin(t * 5.6);
        head.rotation.z = -0.12;
      } else {
        head.rotation.x = 0.03 * Math.cos(t * freq) + (act === 'attack' ? -0.12 : 0);
        head.rotation.y = 0.08 * Math.sin(t * freq * 0.65);
        head.rotation.z = 0;
      }
      if (head.object3D) head.object3D.rotation.set(head.rotation.x, head.rotation.y, head.rotation.z);
    }
    const wave = Math.sin(t * freq);
    const twist = 0.1 * Math.cos(t * freq);
    if (wingL) {
      if (act === 'preen') {
        wingL.rotation.z = -0.46 - 0.12 * Math.sin(t * 2.8);
        wingL.rotation.x = 0.12;
      } else {
        wingL.rotation.z = -amp * wave;
        wingL.rotation.x = twist;
      }
      if (wingL.object3D) wingL.object3D.rotation.set(wingL.rotation.x, wingL.rotation.y, wingL.rotation.z);
    }
    if (wingR) {
      if (act === 'preen') {
        wingR.rotation.z = 0.16 + 0.05 * Math.sin(t * 1.4);
        wingR.rotation.x = 0.04;
      } else {
        wingR.rotation.z = amp * wave;
        wingR.rotation.x = twist;
      }
      if (wingR.object3D) wingR.object3D.rotation.set(wingR.rotation.x, wingR.rotation.y, wingR.rotation.z);
    }
    if (tail0) {
      tail0.rotation.x = (isGlide ? 0.16 : 0.09) * Math.sin(t * freq - 1.1);
      tail0.rotation.y = (isGlide ? 0.14 : 0.07) * Math.sin(t * freq * 0.7 - 0.9);
      if (tail0.object3D) tail0.object3D.rotation.set(tail0.rotation.x, tail0.rotation.y, tail0.rotation.z);
    }
    if (tail1) {
      tail1.rotation.x = (isGlide ? 0.24 : 0.13) * Math.sin(t * freq - 1.9);
      tail1.rotation.y = (isGlide ? 0.22 : 0.11) * Math.sin(t * freq * 0.7 - 1.6);
      if (tail1.object3D) tail1.object3D.rotation.set(tail1.rotation.x, tail1.rotation.y, tail1.rotation.z);
    }
    return res;
  };
}

export function buildUnderdarkBioluminescentMantaGliderVisual(ctx = {}) {
  const form = ctx.look?.form || 'cyan_violet';
  const pal = form === 'amethyst_orchid' ? P_ORCHID : P_CYAN_VIOLET;

  return buildExoticCreatureRig({
    id: ASSET_ID,
    voxelSizeMeters: VS,
    archetype: 'serpentine_aquatic',
    ctx,
    motionProfile: MOTION_PROFILE,
    motionFit: MOTION_FIT,
    availableActions: AVAILABLE_ACTIONS,
    materialKeys: MATERIAL_KEYS,
    eyeSockets: EYE_SOCKETS,
    expressionSpec: EXPRESSION_SPEC,
    speciesTaxonomy: SPECIES_TAXONOMY,
    postComplete: attachMantaMotion,
    sculpt(part) {
      // 1. Body: velvet-indigo diamond disc + curled cephalic horn fins + glowing ridge + gill slits + eyes (3 draws)
      part('body', 'root', [0, 6, 0], [-14, 0, -18], [14, 16, 26], 'scale', ({ ellipsoid, rod, point }) => {
        for (let z = -15; z <= 15; z += 1) {
          const t = (z + 15) / 30;
          const rx = 5.8 + Math.sin(Math.pow(t, 0.85) * Math.PI) * 5.8;
          const ry = 2.8 + Math.sin(t * Math.PI) * 3.4;
          const cy = 5.6 + Math.sin(t * Math.PI) * 1.0;
          ellipsoid(0, cy, z, rx, ry, 0.95, (x, y, zz, _nx, ny) => {
            if (y <= 1 && Math.abs(x) <= 6) {
              return { color: hash3(Math.abs(x), y, zz) > 0.45 ? pal.bellyPale(x, y, zz) : pal.bellyMist(x, y, zz), mat: 'scale' };
            }
            return shadeMantaDorsal(x, y, zz, ny, 0, pal);
          }, 'scale');
        }

        // Broad ventral resting cushion / keel grounded 2 vox thick at y = 0..1 for LOD0 & LOD1 stability
        for (let z = -8; z <= 9; z += 1) {
          const hw = Math.round(5.0 - Math.abs(z - 0.5) * 0.25);
          for (let x = -hw; x <= hw; x += 1) {
            point(x, 0, z, hash3(Math.abs(x), 0, z) > 0.5 ? pal.bellyMist : pal.bellyEdge, 'scale');
            point(x, 1, z, pal.bellyPale, 'scale');
          }
        }

        // Dorsal median crest studded with glowing cyan-violet bioluminescent chevron nodes
        for (let z = -12; z <= 11; z += 1) {
          const crestH = z >= -5 && z <= 6 ? 11 : 10;
          const isNode = Math.abs(z) % 3 === 0;
          point(0, crestH, z, isNode ? (z % 6 === 0 ? pal.glowIce : pal.glowCyan) : pal.velvetDeep, isNode ? 'emissive_rune' : 'scale');
          point(-1, crestH - 1, z, isNode ? pal.glowViolet : pal.velvetDark, isNode ? 'emissive_rune' : 'scale');
          point(1, crestH - 1, z, isNode ? pal.glowViolet : pal.velvetDark, isNode ? 'emissive_rune' : 'scale');
        }

        // Recessed wide filter-feeding mouth cavern framing front rim
        for (let x = -5; x <= 5; x += 1) {
          for (let y = 3; y <= 6; y += 1) {
            point(x, y, 14, pal.mawDark, 'scale');
            point(x, y, 15, y === 6 || y === 3 ? pal.bellyMist : pal.mawDark, 'scale');
          }
        }

        // 5 pairs of recessed ventral gill slits
        for (const s of [-1, 1]) {
          for (let gIdx = 0; gIdx < 5; gIdx += 1) {
            const gz = -2 + gIdx * 2;
            const innerX = s * 2;
            const outerX = s * (6 - Math.floor(gIdx * 0.25));
            const x0 = Math.min(innerX, outerX);
            const x1 = Math.max(innerX, outerX);
            for (let x = x0; x <= x1; x += 1) {
              point(x, 1, gz, pal.gillSlit, 'scale');
              point(x, 2, gz, pal.bellyEdge, 'scale');
            }
          }
        }
      });

      // 1b. Articulated cephalic head: maw collar, curled cephalic horn fins & luminous lateral eyes (2 draws: scale, eye_cornea)
      part('head', 'body', [0, 6, 12], [-14, 2, 10], [14, 12, 26], 'scale', ({ rod, point }) => {
        // Solid anterior cranial bridge uniting both cephalic lobes cleanly at LOD0 & LOD1
        for (let z = 10; z <= 15; z += 1) {
          for (let y = 3; y <= 7; y += 1) {
            for (let x = -8; x <= 8; x += 1) {
              const isMaw = z >= 14 && Math.abs(x) <= 5 && y >= 3 && y <= 6;
              const col = isMaw
                ? (z === 15 && (y === 6 || y === 3) ? pal.bellyMist : pal.mawDark)
                : (y <= 3 ? pal.bellyMist : (y >= 7 ? pal.velvetMid(x, y, z) : pal.velvetDark(x, y, z)));
              point(x, y, z, col, 'scale');
            }
          }
        }

        // Twin gracefully curled cephalic fins cradling the maw (>= 2 vox thick!)
        for (const s of [-1, 1]) {
          rod([
            [s * 7.8, 5.8, 11.0, 2.7],
            [s * 8.4, 5.7, 15.5, 2.3],
            [s * 7.5, 5.5, 20.0, 1.9],
            [s * 5.6, 6.2, 23.2, 1.5],
          ], (x, y, z, t) => {
            const inner = Math.abs(x) < 7.0 - t * 1.5;
            if (t > 0.78) return { color: y >= 6 ? pal.glowCyan : pal.velvetDeep(x, y, z), mat: 'scale' };
            if (inner && y >= 6 && z >= 18) return { color: pal.glowViolet, mat: 'scale' };
            return { color: y >= 6 ? pal.velvetMid(x, y, 0) : pal.velvetDark(x, y, 0), mat: 'scale' };
          }, 'scale');
          // Subtle luminous pigment rim bead curled beneath cephalic tip
          point(s * 5, 5, 22, pal.glowCyan, 'scale');
          point(s * 6, 5, 21, pal.glowViolet, 'scale');

          // Dark velvet orbital collar cleanly isolating eyes at LOD0 & LOD1
          for (let z = 14; z <= 17; z += 1) {
            point(s * 7, 9, z, pal.velvetDeep, 'scale');
            point(s * 8, 9, z, pal.velvetDeep, 'scale');
            point(s * 9, 9, z, pal.velvetDark, 'scale');
          }
          for (let y = 6; y <= 8; y += 1) {
            point(s * 8, y, 14, pal.velvetDeep, 'scale');
            point(s * 9, y, 14, pal.velvetDeep, 'scale');
          }

          // Symmetric luminous lateral eyes ('eye_cornea', 2x2 across y=6..7, z=15..16, bright LOD1 glint!)
          for (let y = 6; y <= 7; y += 1) {
            for (let z = 15; z <= 16; z += 1) {
              const col = y === 7 && z === 16 ? pal.eyeGlint : (y === 6 && z === 15 ? pal.eyePupil : pal.eyeIris);
              point(s * 8, y, z, col, 'eye_luminous');
              point(s * 9, y, z, col, 'eye_luminous');
              point(s * 10, y, z, col, 'eye_luminous');
              point(s * 11, y, z, col, 'eye_luminous');
            }
          }
        }
      });

      // 2-3. Sweeping indigo-velvet gliding wings lined with glowing cyan-violet veins (2 draws each)
      part('wing_l', 'body', [-9, 6, 2], [-54, 0, -18], [-8, 20, 16], 'scale', ({ point }) => {
        drawMantaWing(-1, point, pal);
      });
      part('wing_r', 'body', [9, 6, 2], [8, 0, -18], [54, 20, 16], 'scale', ({ point }) => {
        drawMantaWing(1, point, pal);
      });

      // 4. Muscular tapering tail base + dorsal fin + pelvic flaps + glowing lateral lines (2 draws)
      part('tail_0', 'body', [0, 5, -14], [-8, 1, -30], [8, 13, -12], 'scale', ({ ellipsoid, point }) => {
        for (let z = -28; z <= -13; z += 1) {
          const t = (z + 28) / 15;
          const rx = 1.9 + t * 3.0;
          const ry = 1.6 + t * 2.1;
          const cy = 5.3 + t * 0.4;
          ellipsoid(0, cy, z, rx, ry, 0.9, (x, y, zz, _nx, ny) => {
            if (Math.abs(x) >= rx - 0.8 && Math.abs(y - cy) < 0.9) {
              return { color: zz % 4 === 0 ? pal.glowCyan : pal.glowViolet, mat: 'emissive_rune' };
            }
            return ny < -0.35 ? pal.bellyMist(x, y, zz) : shadeMantaDorsal(x, y, zz, ny, 0.25, pal);
          }, 'scale');
        }
        // Triangular glowing-edged dorsal fin (2 vox thick)
        for (let y = 7; y <= 12; y += 1) {
          const hFrac = (y - 7) / 5;
          const zFront = Math.round(-14 - hFrac * 3.0);
          const zBack = Math.round(-21 + hFrac * 1.4);
          for (let z = zBack; z <= zFront; z += 1) {
            const isEdge = y === 12 || z === zBack;
            point(0, y, z, isEdge ? pal.glowCyan : pal.velvetMid, isEdge ? 'emissive_rune' : 'scale');
            point(-1, y, z, isEdge ? pal.glowViolet : pal.velvetDark, isEdge ? 'emissive_rune' : 'scale');
          }
        }
        // Bilateral pelvic fins flanking tail base
        for (const s of [-1, 1]) {
          for (let z = -21; z <= -14; z += 1) {
            const span = Math.round(3 + (z + 21) * 0.4);
            for (let ax = 3; ax <= span; ax += 1) {
              point(s * ax, 3, z, ax === span ? pal.glowViolet : pal.velvetMid, ax === span ? 'emissive_rune' : 'scale');
              point(s * ax, 2, z, pal.bellyMist, 'scale');
            }
          }
        }
      });

      // 5. Slender trailing whip tail kept >= 2x2 thick with glowing cyan-violet bead rings (2 draws)
      part('tail_1', 'tail_0', [0, 5, -26], [-4, 1, -56], [4, 14, -24], 'scale', ({ rod }) => {
        rod([
          [0, 5.2, -25.0, 1.7],
          [0, 5.8, -34.0, 1.45],
          [0, 7.2, -43.5, 1.3],
          [0, 9.5, -52.5, 1.2],
        ], (_x, y, z, t) => {
          if (t > 0.88) return { color: pal.glowIce, mat: 'emissive_rune' };
          const ring = Math.abs(Math.round(z)) % 6 === 0;
          if (ring) return { color: z % 12 === 0 ? pal.glowCyan : pal.glowOrchid, mat: 'emissive_rune' };
          return { color: y >= 7 ? pal.velvetDark(0, y, z) : pal.velvetDeep(0, y, z), mat: 'scale' };
        }, 'scale');
      });
    },
  });
}

export function build(ctx = {}) {
  return buildUnderdarkBioluminescentMantaGliderVisual(ctx);
}

export function buildAtomicBuffers(ctx = {}) {
  return buildAtomicBuffersFromHandle(ASSET_ID, buildUnderdarkBioluminescentMantaGliderVisual(ctx));
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -1.8375, y: 0, z: -1.365 }),
  max: Object.freeze({ x: 1.8375, y: 0.595, z: 1.365 }),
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
    tag: 'exotic_cavern_glider_hitbox',
    bounds: Object.freeze({
      min: Object.freeze({ x: -1.75, y: 0, z: -1.25 }),
      max: Object.freeze({ x: 1.75, y: 0.65, z: 1.25 }),
    }),
  }),
]);

export const SOCKETS = Object.freeze([
  Object.freeze({ socketId: 'head', parentBoneId: 'body', position: Object.freeze({ x: 0, y: 0.21, z: 0.72 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
  Object.freeze({ socketId: 'wing.left', parentBoneId: 'wing_l', position: Object.freeze({ x: -1.1, y: 0.28, z: -0.08 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
  Object.freeze({ socketId: 'wing.right', parentBoneId: 'wing_r', position: Object.freeze({ x: 1.1, y: 0.28, z: -0.08 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
]);

export const BUDGET = Object.freeze({
  category: 'fauna',
  geometryMode: 'greedy_micro_voxel',
  maxPrimitives: 120,
  declaredPrimitives: 108,
  maxVertices: 6000,
  declaredVertices: 5200,
  maxDrawCalls: 3,
  declaredDrawCalls: 3,
  sharedMaterialKeys: Object.freeze(['scale', 'emissive_rune', 'eye_luminous']),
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
  azimuthDeg: 35,
  elevationDeg: 28,
  bakeResolutionPx: 256,
  outputSizePx: 128,
  cameraFramingRatio: 0.84,
  safePaddingRatio: 0.08,
  tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
  primaryMaterialIds: Object.freeze(['scale']),
  secondaryMaterialIds: Object.freeze(['emissive_rune']),
  fixedMaterialIds: Object.freeze(['eye_luminous']),
});

function createPolymorphicInstance() {
  return new ArticulatedCreatureSculptBase({
    id: ASSET_ID,
    name: ASSET_NAME_ZH,
    nameEn: ASSET_NAME_EN,
    lore: ASSET_LORE_ZH,
    icon: ICON_RECIPE.recipeId,
    tags: [...ASSET_ENTRY.tags],
    rigCategory: 'serpentine_aquatic',
    voxelSize: VS,
    combatStats: {
      level: 4,
      maxHp: 78,
      ac: 14,
      speed: 16.5,
      abilities: { STR: 12, DEX: 17, CON: 13, INT: 5, WIS: 14, CHA: 13 },
      actions: ['wing_sweep'],
      xpReward: 260,
    },
    buildRigFn(_materials, _voxelSize, variantSeed = 0) {
      const variant = VARIANT_MATRIX[Math.abs(Math.trunc(variantSeed)) % VARIANT_MATRIX.length];
      return buildUnderdarkBioluminescentMantaGliderVisual({ look: variant.look });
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
  subBiomes: Object.freeze(['underdark_mycelium_cavern', 'deepwell_salt_karst_darkriver']),
  tags: Object.freeze(['fauna', 'cavern_glider', 'manta', 'bioluminescent', 'underdark_mycelium_cavern', 'underdark_drow_enclave']),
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
    rigCategory: 'serpentine_aquatic',
    sizeTier: 'exotic_cavern_glider',
    voxelSizeMeters: VS,
    heightMeters: 0.665,
    bodyLengthMeters: 2.73,
    wingspanMeters: 3.71,
    liveRigDrawCalls: 12,
    plainNamingVerified: true,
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
  buildVisual: buildUnderdarkBioluminescentMantaGliderVisual,
  build: buildUnderdarkBioluminescentMantaGliderVisual,
  buildAtomicBuffers,
});

export default ASSET_ENTRY;
