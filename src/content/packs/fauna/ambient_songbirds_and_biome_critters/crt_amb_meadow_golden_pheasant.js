/**
 * @file src/content/packs/fauna/ambient_songbirds_and_biome_critters/crt_amb_meadow_golden_pheasant.js
 * Meadow Golden Pheasant (`crt_amb_meadow_golden_pheasant`).
 * Biome: `wildflower_meadow` (vs = 0.017m).
 *
 * Vibrant BotW-inspired open-world meadow gamebird (`winged_drake` rig /
 * `avian_winged` motion, 9 solid bones + root, 11 drawCalls):
 * - Plump scarlet feathered breast, deep emerald-bronze upper mantle, and
 *   gleaming golden saddle hackles (`feather`).
 * - Iconic swept golden crest plumes, fanned black-barred amber-gold neck ruff
 *   cape, hooked golden-yellow beak (`brass`), and sharp lateral bright-amber
 *   `eye_cornea` eyes surviving symmetrically at LOD0 and LOD1.
 * - Compact arched royal-blue wing coverts with scalloped sapphire primaries,
 *   stout yellow scaly avian legs (`scale`) grounded flat at y = 0..1, and a
 *   long sweeping tapered striped tail-plume (`tail_0`, `tail_1`).
 */

import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import {
  buildAmbientCritterEntry,
  buildAmbientCritterRig,
  hash3,
} from './ambientCrittersRigKit.js';

export const ASSET_ID = 'crt_amb_meadow_golden_pheasant';
export const BIOME_ID = 'wildflower_meadow';
export const POLITY_ID = 'kingdom_morningstar';
export const VOXEL_SIZE_METERS = 0.017;
const VS = VOXEL_SIZE_METERS;

const MATERIAL_KEYS = Object.freeze(['feather', 'brass', 'scale', 'eye_cornea']);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'phasianid_meadow_gamebird',
  archetype: 'terrestrial_fowl',
  intelligenceTier: 'Instinct',
  dignityTier: 'MeadowGoldenPheasant',
});

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: false,
  nightGlow: 0.06,
  moodTint: Object.freeze([0.96, 0.72, 0.16]),
});

// Bone-local meter coordinates relative to head pivot [1, 20, 8]
export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.085, 0.034, 0.034]),
      max: Object.freeze([-0.051, 0.102, 0.102]),
    }),
    center: Object.freeze([-0.068, 0.068, 0.068]),
    facing: Object.freeze([-1, 0, 0]),
    voxelSize: VS,
    pupilShape: 'Round',
    irisHex: '#f7b928',
    eyelidHex: '#59330c',
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.051, 0.034, 0.034]),
      max: Object.freeze([0.085, 0.102, 0.102]),
    }),
    center: Object.freeze([0.068, 0.068, 0.068]),
    facing: Object.freeze([1, 0, 0]),
    voxelSize: VS,
    pupilShape: 'Round',
    irisHex: '#f7b928',
    eyelidHex: '#59330c',
    nocturnal: false,
  }),
]);

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'fly_flap',
  'fly_glide',
  'attack',
  'special',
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
  attackStyle: 'beak_peck_spur',
  intelligenceTier: 'Instinct',
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  idle: 'guard',
  strideHz: 2.9,
  sway: 0.036,
  lateral: 0.02,
  counter: 0.03,
  tailLag: 0.72,
  wingLag: 0.44,
  crestLag: 0.24,
  breathHz: 0.78,
  breath: 0.015,
  curiosity: 0.52,
  windup: 0.24,
  strike: 0.12,
  recovery: 0.28,
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    id: 'pheasant_golden_scarlet',
    look: Object.freeze({ form: 'golden_scarlet', biome: BIOME_ID }),
    summaryZh: '金冠绯胸锦鸡：鎏金羽冠与黑纹披肩，绯红绒胸、宝蓝翼羽与金斑长尾',
  }),
  Object.freeze({
    id: 'pheasant_autumn_copper',
    look: Object.freeze({ form: 'autumn_copper', biome: 'sunlit_glade' }),
    summaryZh: '秋铜青翼锦鸡：赤铜羽冠与栗纹颈领，朱砂胸羽、孔雀青翼与银金条纹长尾',
  }),
]);

const P_GOLDEN = Object.freeze({
  crestBright: paint('feather', 0xffd242, { variance: 0.03 }),
  crestGold: paint('feather', 0xebb022, { variance: 0.035 }),
  crestDeep: paint('feather', 0xc28315, { variance: 0.04 }),
  ruffAmber: paint('feather', 0xe89b25, { variance: 0.04 }),
  ruffDark: paint('feather', 0x241914, { variance: 0.03 }),
  cheekCream: paint('feather', 0xf2dfc2, { variance: 0.03 }),
  scarletBright: paint('feather', 0xd92e28, { variance: 0.04 }),
  scarletMid: paint('feather', 0xb32020, { variance: 0.045 }),
  scarletDeep: paint('feather', 0x7a161b, { variance: 0.04 }),
  emeraldBack: paint('feather', 0x1d6e52, { variance: 0.045 }),
  emeraldDeep: paint('feather', 0x144538, { variance: 0.04 }),
  royalBlue: paint('feather', 0x2155a8, { variance: 0.045 }),
  sapphireDeep: paint('feather', 0x14306e, { variance: 0.04 }),
  cobaltEdge: paint('feather', 0x3b86d6, { variance: 0.04 }),
  tailOchre: paint('feather', 0xc9964c, { variance: 0.045 }),
  tailChestnut: paint('feather', 0x7c4a24, { variance: 0.045 }),
  tailStripe: paint('feather', 0x362216, { variance: 0.035 }),
  tailIvory: paint('feather', 0xeed9b0, { variance: 0.03 }),
  beakGold: paint('metal', 0xf0be4a, { variance: 0.03 }),
  beakTip: paint('metal', 0xb88122, { variance: 0.03 }),
  legYellow: paint('plaster', 0xe0aa34, { variance: 0.04 }),
  legShade: paint('plaster', 0xb07c1c, { variance: 0.04 }),
  clawDark: paint('plaster', 0x453118, { variance: 0.03 }),
  eyeIris: 0xf7b928,
  eyePupil: 0x14100d,
  eyeGlint: 0xfffce8,
});

const P_AUTUMN = Object.freeze({
  ...P_GOLDEN,
  crestBright: paint('feather', 0xf5aa42, { variance: 0.03 }),
  crestGold: paint('feather', 0xd67c22, { variance: 0.035 }),
  crestDeep: paint('feather', 0x9c4c14, { variance: 0.04 }),
  ruffAmber: paint('feather', 0xe6d4b5, { variance: 0.04 }),
  scarletBright: paint('feather', 0xc43b24, { variance: 0.04 }),
  scarletMid: paint('feather', 0x9c281c, { variance: 0.045 }),
  emeraldBack: paint('feather', 0x266368, { variance: 0.045 }),
  royalBlue: paint('feather', 0x1f6b8c, { variance: 0.045 }),
  sapphireDeep: paint('feather', 0x123f59, { variance: 0.04 }),
  cobaltEdge: paint('feather', 0x47a6c2, { variance: 0.04 }),
  tailOchre: paint('feather', 0xd8cdb8, { variance: 0.045 }),
  tailChestnut: paint('feather', 0x8a5230, { variance: 0.045 }),
  eyeIris: 0xffa624,
});

const PHEASANT_LIMITS = Object.freeze({
  torso: jointLimits('torso', true, { rx: [-0.22, 0.22], ry: [-0.24, 0.24], rz: [-0.14, 0.14], bend: 0.34 }),
  neck: jointLimits('neck', false, { rx: [-0.45, 0.55], ry: [-0.42, 0.42], rz: [-0.2, 0.2], bend: 0.65 }),
  head: jointLimits('head', false, { rx: [-0.45, 0.52], ry: [-0.72, 0.72], rz: [-0.3, 0.3], bend: 0.85 }),
  wing_L: jointLimits('wing', false, { rx: [-0.5, 0.5], ry: [-0.42, 0.42], rz: [-0.95, 0.55], bend: 1.0 }),
  wing_R: jointLimits('wing', false, { rx: [-0.5, 0.5], ry: [-0.42, 0.42], rz: [-0.55, 0.95], bend: 1.0 }),
  tail_0: jointLimits('tail', false, { rx: [-0.38, 0.42], ry: [-0.45, 0.45], rz: [-0.2, 0.2], bend: 0.6 }),
  tail_1: jointLimits('tail', false, { rx: [-0.38, 0.42], ry: [-0.52, 0.52], rz: [-0.22, 0.22], bend: 0.65 }),
});

function attachPheasantMotion(handle) {
  handle.animate = (t = 0, rawClip = 'idle', params = {}) => {
    if (handle.isDisposed?.()) return false;
    if (!Number.isFinite(t)) throw new RangeError('Non-finite animation time');
    const clip = String(rawClip || 'idle').toLowerCase();
    const actionT = Number.isFinite(params?.actionElapsed) ? params.actionElapsed : t;
    const isMove = clip === 'walk' || clip === 'run';
    const isFly = clip === 'fly_flap' || clip === 'fly_glide';
    const isPeck = clip === 'attack' || clip === 'special';
    const isSleep = clip === 'sleep';
    const freq = clip === 'run' ? 11.2 : isMove ? 6.4 : 2.1;

    for (const [name, joint] of Object.entries(handle.joints)) {
      const p = joint.position;
      const r = joint.rotation;
      const b = joint.pivotLocal;
      p.x = b.x; p.y = b.y; p.z = b.z;
      r.x = 0; r.y = 0; r.z = 0;
      const side = name.endsWith('_L') ? -1 : 1;

      if (name === 'root') continue;
      if (name === 'torso') {
        p.y = b.y + (isFly ? 0.035 * Math.sin(t * 9.0) : isMove ? 0.012 * Math.abs(Math.sin(t * freq)) : 0);
        r.x = isSleep ? 0.16 : isPeck ? 0.24 * Math.sin(actionT * 8.0) : isMove ? 0.04 * Math.sin(t * freq * 2) : 0.018 * Math.sin(t * 1.9);
      } else if (name === 'neck') {
        if (clip === 'preen') {
          r.x = 0.34 + 0.08 * Math.sin(t * 7.0);
          r.y = -0.44 + 0.08 * Math.sin(t * 2.9);
        } else {
          r.x = isSleep ? 0.34 : isPeck ? 0.42 * Math.sin(actionT * 9.0) : isMove ? 0.14 * Math.sin(t * freq * 2) : 0.04 * Math.sin(t * 2.0);
          r.y = isMove ? 0.04 * Math.sin(t * freq) : 0.1 * Math.sin(t * 1.2);
        }
      } else if (name === 'head') {
        if (clip === 'preen') {
          r.y = -0.46 + 0.10 * Math.sin(t * 2.9);
          r.x = 0.36 + 0.14 * Math.sin(t * 8.2);
          r.z = -0.12;
        } else {
          r.y = isSleep ? 0.36 : isPeck ? 0.18 * Math.sin(actionT * 4.8) : 0.24 * Math.sin(t * 1.65);
          r.x = isSleep ? 0.24 : isPeck ? 0.32 * Math.sin(actionT * 9.0) : 0.05 * Math.cos(t * 2.6);
          r.z = isMove ? 0.04 * Math.sin(t * freq) : 0.06 * Math.sin(t * 1.1);
        }
      } else if (name === 'wing_L' || name === 'wing_R') {
        if (clip === 'preen') {
          const groom = Math.sin(t * 2.9);
          r.z = name === 'wing_L' ? 0.54 + 0.14 * groom : -0.16 - 0.04 * Math.sin(t * 2.0);
        } else {
          const flap = clip === 'fly_flap'
            ? Math.sin(t * 11.5) * 0.62
            : isPeck
              ? Math.sin(actionT * 9.2) * 0.28
              : isMove
                ? Math.sin(t * freq) * 0.1
                : Math.sin(t * 2.2) * 0.03;
          const spread = clip === 'fly_flap' ? -0.45 : clip === 'fly_glide' ? -0.58 : 0.03;
          r.z = -side * (spread + flap);
        }
      } else if (name === 'tail_0') {
        r.x = isSleep ? -0.1 : isMove ? 0.09 * Math.sin(t * freq * 2) : 0.05 * Math.sin(t * 2.1);
        r.y = (isMove ? 0.16 : 0.08) * Math.sin(t * freq * 0.5);
      } else if (name === 'tail_1') {
        r.x = isMove ? 0.12 * Math.sin(t * freq * 2 - 0.7) : 0.07 * Math.sin(t * 2.1 - 0.6);
        r.y = (isMove ? 0.22 : 0.12) * Math.sin(t * freq * 0.5 - 0.8);
      } else if (name === 'leg_L' || name === 'leg_R') {
        const phase = name === 'leg_L' ? 0 : Math.PI;
        if (isFly) r.x = 0.42;
        else if (isMove) r.x = (clip === 'run' ? 0.52 : 0.34) * Math.sin(t * freq + phase);
        else r.x = isSleep ? 0.3 : 0.015 * Math.sin(t * 1.5 + phase);
      }

      if (joint.object3D) {
        joint.object3D.rotation.set(r.x, r.y, r.z);
        joint.object3D.position.set(p.x, p.y, p.z);
      }
    }
    return true;
  };
}

export function buildMeadowGoldenPheasantVisual(ctx = {}) {
  const form = ctx.look?.form || 'golden_scarlet';
  const pal = form === 'autumn_copper' ? P_AUTUMN : P_GOLDEN;

  return buildAmbientCritterRig({
    id: ASSET_ID,
    voxelSizeMeters: VS,
    archetype: 'winged_drake',
    ctx,
    motionProfile: MOTION_PROFILE,
    motionFit: null,
    availableActions: AVAILABLE_ACTIONS,
    limits: PHEASANT_LIMITS,
    materialKeys: MATERIAL_KEYS,
    eyeSockets: EYE_SOCKETS,
    speciesTaxonomy: SPECIES_TAXONOMY,
    postComplete: attachPheasantMotion,
    sculpt(part) {
      // 1. Plump scarlet-breasted gamebird torso with emerald-bronze mantle & golden saddle hackles (1 draw)
      part('torso', 'root', [1, 11, 0], [-8, 5, -12], [9, 20, 12], 'feather', ({ ellipsoid }) => {
        for (let z = -10; z <= 8; z += 1) {
          const t = (z + 10) / 18;
          const rx = 4.6 + Math.sin(t * Math.PI) * 1.65;
          const ry = 4.3 + Math.sin(t * Math.PI) * 1.25 + (t > 0.55 ? (t - 0.55) * 1.6 : 0);
          const cy = 11.2 + (t > 0.55 ? (t - 0.55) * 2.0 : (0.55 - t) * 0.8);
          ellipsoid(0.5, cy, z, rx, ry, 1.35, (x, y, zz, nx, ny) => {
            const mx = x < 1 ? 1 - x : x;
            const n = hash3(mx, y, zz);
            if (ny > 0.35 && t < 0.34) {
              return n > 0.45 ? pal.crestBright(mx, y, zz) : pal.crestGold(mx, y, zz);
            }
            if (ny > 0.28 && t >= 0.34 && t < 0.78) {
              return n > 0.5 ? pal.emeraldBack(mx, y, zz) : pal.emeraldDeep(mx, y, zz);
            }
            if (ny < -0.35) return pal.scarletDeep(mx, y, zz);
            return n > 0.48 ? pal.scarletBright(mx, y, zz) : pal.scarletMid(mx, y, zz);
          }, 'feather');
        }
        // Full rounded proud scarlet chest keel kept cleanly proud of neck underside
        ellipsoid(0.5, 12.2, 8.2, 4.9, 4.1, 2.7, (x, y, z, _nx, ny) => (
          ny > 0.4 ? pal.scarletBright(x, y, z) : ny < -0.3 ? pal.scarletDeep(x, y, z) : pal.scarletMid(x, y, z)
        ), 'feather');
      });

      // 2. Arched neck with iconic fanned black-barred amber-gold ruff cape overlapping cleanly over torso (1 draw)
      part('neck', 'torso', [1, 15, 7], [-6, 13, 0], [7, 23, 13], 'feather', ({ ellipsoid }) => {
        for (let y = 14; y <= 21; y += 1) {
          const t = (y - 14) / 7;
          const cz = 7.4 + t * 1.6;
          const rx = 3.8 - t * 0.4;
          const rz = 3.5 - t * 0.25;
          ellipsoid(0.5, y, cz, rx, 1.25, rz, (x, yy, z, _nx, _ny, nz) => {
            const mx = x < 1 ? 1 - x : x;
            if (nz > 0.45 && yy < 18) return pal.scarletBright(mx, yy, z);
            if (nz < 0.22) {
              const bar = (Math.floor(yy / 2) % 2 === 0);
              return bar ? pal.ruffDark(mx, yy, z) : pal.ruffAmber(mx, yy, z);
            }
            return pal.crestGold(mx, yy, z);
          }, 'feather');
        }
        // Swept layered golden cape ruff sitting cleanly proud over upper mantle
        ellipsoid(0.5, 18.0, 4.8, 4.9, 3.0, 2.6, (x, y, z) => (
          (Math.floor(y / 2) % 2 === 0 && z <= 4) ? pal.ruffDark(x, y, z) : pal.ruffAmber(x, y, z)
        ), 'feather');
      });

      // 3. Noble gamebird head, swept golden crest plumes, yellow beak & flush lateral amber eyes (3 draws)
      part('head', 'neck', [1, 20, 8], [-6, 18, 0], [7, 31, 20], 'feather', ({ ellipsoid, rod, placeSymmetricLateralEyePair }) => {
        // Slightly fuller rounded head skull framing lateral eyes cleanly (no boxy overhang!)
        ellipsoid(0.5, 23.0, 10.6, 4.9, 4.2, 4.7, (x, y, z, nx, ny) => {
          const mx = x < 1 ? 1 - x : x;
          if (ny > 0.35) return pal.crestBright(mx, y, z);
          if (z < 9.0 && ny > -0.3) return (Math.floor(y / 2) % 2 === 0) ? pal.ruffDark(mx, y, z) : pal.ruffAmber(mx, y, z);
          if (Math.abs(nx) > 0.32 && z >= 9.0 && y <= 23) return pal.cheekCream(mx, y, z);
          return pal.crestGold(mx, y, z);
        }, 'feather');

        // Gleaming swept-back golden crest plumes locked at odd top y = 29
        rod(
          [
            [0.5, 26.0, 11.4, 2.0, 1.5, 2.0],
            [0.5, 28.0, 7.6, 2.0, 1.55, 2.2],
            [0.5, 27.6, 3.2, 1.75, 1.35, 1.9],
            [0.5, 25.6, 1.2, 1.35, 1.2, 1.4],
          ],
          (x, y, z, t) => (t > 0.72 ? pal.crestDeep(x, y, z) : t < 0.4 ? pal.crestBright(x, y, z) : pal.crestGold(x, y, z)),
          'feather',
        );

        // Compact hooked golden-yellow beak (`brass`), odd front tip z = 17
        rod(
          [
            [0.5, 22.0, 14.2, 1.65, 1.45, 1.3],
            [0.5, 21.6, 15.8, 1.25, 1.15, 1.15],
            [0.5, 20.6, 16.5, 0.9, 0.9, 0.9],
          ],
          (x, y, z, t) => (t > 0.65 ? pal.beakTip(x, y, z) : pal.beakGold(x, y, z)),
          'brass',
        );

        // Flush sharp lateral bright-amber `eye_cornea` eyes (even-aligned for symmetric LOD1 survival!)
        placeSymmetricLateralEyePair({
          xInnerEven: 4,
          yEven: 22,
          zEven: 10,
          widthZ: 4,
          heightY: 4,
          depthX: 2,
          irisHex: pal.eyeIris,
          irisLightHex: 0xffe478,
          irisDarkHex: 0xb87612,
          pupilHex: pal.eyePupil,
          glintHex: pal.eyeGlint,
          socketBackHex: 0x3b2410,
          socketBackMat: 'feather',
          mat: 'eye_cornea',
        });
      });

      // 4-5. Compact arched royal-blue wing coverts locked to x in [-8..9] for 0.00% drift (2 draws)
      for (const s of [-1, 1]) {
        const side = s < 0 ? 'L' : 'R';
        const xLo = s < 0 ? -10 : 4;
        const xHi = s < 0 ? -3 : 11;
        part(`wing_${side}`, 'torso', [s < 0 ? -4 : 5, 13, 3], [xLo, 7, -11], [xHi, 18, 8], 'feather', ({ ellipsoid }) => {
          for (let z = -9; z <= 6; z += 1) {
            const t = (z + 9) / 15;
            const cy = 12.6 + (t - 0.35) * 1.4 - (1 - t) * 0.9;
            const ry = 2.6 + Math.sin(t * Math.PI) * 1.5;
            const wx = 0.5 + s * (5.6 + Math.sin(t * Math.PI) * 1.15);
            ellipsoid(wx, cy, z, 2.0, ry, 1.3, (x, y, zz, _nx, ny) => {
              const mx = x < 1 ? 1 - x : x;
              if (t < 0.36 && (Math.floor(y / 2) % 2 === 0)) return pal.sapphireDeep(mx, y, zz);
              if (ny > 0.35 && t > 0.38) return pal.cobaltEdge(mx, y, zz);
              if (ny < -0.35) return pal.sapphireDeep(mx, y, zz);
              return pal.royalBlue(mx, y, zz);
            }, 'feather');
          }
          ellipsoid(0.5 + s * 4.4, 13.0, 2.5, 1.9, 2.6, 3.6, pal.royalBlue, 'feather');
        });
      }

      // 6. Arched barred tail base with cascading golden tail coverts (1 draw)
      part('tail_0', 'torso', [1, 12, -9], [-6, 8, -24], [7, 20, -6], 'feather', ({ rod }) => {
        rod(
          [
            [0.5, 12.6, -8.5, 3.3, 2.5, 2.0],
            [0.5, 14.0, -14.5, 3.0, 2.2, 1.8],
            [0.5, 15.0, -21.0, 2.5, 1.9, 1.6],
          ],
          (x, y, z, t) => {
            const stripe = Math.floor(Math.abs(z) / 2.2) % 2 === 0;
            if (y > 15.0 && t < 0.55) return pal.crestGold(x, y, z);
            return stripe ? pal.tailStripe(x, y, z) : pal.tailOchre(x, y, z);
          },
          'feather',
        );
      });

      // 7. Long sweeping tapered striped tail-plume nested cleanly inside tail_0, locked min z = -36 (1 draw)
      part('tail_1', 'tail_0', [1, 15, -20], [-4, 11, -38], [5, 22, -16], 'feather', ({ rod }) => {
        rod(
          [
            [0.5, 15.0, -18.6, 2.0, 1.55, 1.5],
            [0.5, 16.4, -25.8, 1.85, 1.5, 1.4],
            [0.5, 17.6, -31.2, 1.45, 1.3, 1.25],
            [0.5, 17.4, -35.6, 1.15, 1.15, 1.2],
          ],
          (x, y, z, t) => {
            const bar = Math.floor((Math.abs(z) + 0.5) / 2.6) % 2 === 0;
            if (t > 0.85) return pal.tailIvory(x, y, z);
            if (bar) return pal.tailStripe(x, y, z);
            return t > 0.4 ? pal.tailChestnut(x, y, z) : pal.tailOchre(x, y, z);
          },
          'feather',
        );
      });

      // 8-9. Stout golden-yellow scaly avian legs & gripped toes grounded flat at y = 0..1 (2 draws)
      for (const s of [-1, 1]) {
        const side = s < 0 ? 'L' : 'R';
        const cx = 0.5 + s * 2.8;
        const xLo = s < 0 ? -6 : 0;
        const xHi = s < 0 ? 1 : 7;
        part(`leg_${side}`, 'torso', [Math.round(cx), 9, 0], [xLo, 0, -6], [xHi, 11, 7], 'scale', ({ ellipsoid, rod }) => {
          rod(
            [
              [cx, 9.5, 0.2, 1.95, 2.2, 2.0],
              [cx, 5.2, -0.8, 1.35, 1.45, 1.35],
              [cx, 1.8, 0.6, 1.35, 1.35, 1.45],
            ],
            (x, y, z) => (y % 2 === 0 ? pal.legYellow(x, y, z) : pal.legShade(x, y, z)),
            'scale',
          );
          ellipsoid(cx, 0.9, 1.4, 1.9, 1.15, 2.1, (x, y, z) => (
            y === 0 ? pal.legShade(x, y, z) : pal.legYellow(x, y, z)
          ), 'scale');
          for (const spread of [-1.8, 0, 1.8]) {
            rod(
              [
                [cx, 0.8, 1.6, 1.0, 0.95, 1.0],
                [cx + spread, 0.6, 4.6, 0.9, 0.9, 0.9],
              ],
              (x, y, z) => (z >= 4.2 ? pal.clawDark(x, y, z) : pal.legYellow(x, y, z)),
              'scale',
            );
          }
          rod(
            [
              [cx, 0.8, 0.4, 1.0, 0.95, 1.0],
              [cx, 0.6, -2.8, 0.9, 0.9, 0.9],
            ],
            (x, y, z) => (z <= -2.4 ? pal.clawDark(x, y, z) : pal.legShade(x, y, z)),
            'scale',
          );
        });
      }
    },
  });
}

export const ASSET_ENTRY = buildAmbientCritterEntry({
  id: ASSET_ID,
  name: '牧野金冠锦鸡',
  nameEn: 'Meadow Golden Pheasant',
  lore: '漫步于野花牧场的鲜艳羽禽。金色流苏羽冠映衬黑纹颈领，绯红饱满的胸羽配宝蓝翼盾与修长条纹尾羽，受惊时会扇翼疾奔并轻声啼鸣。',
  biomeId: BIOME_ID,
  polityId: POLITY_ID,
  subBiomes: ['wildflower_meadow', 'sunlit_glade'],
  climateTags: ['temperate', 'meadow'],
  tier: 1,
  rarityTier: 2,
  rigCategory: 'winged_drake',
  sizeTier: 'small_ambient',
  voxelSizeMeters: VS,
  bounds: Object.freeze({
    min: Object.freeze({ x: -0.153, y: 0, z: -0.459 }),
    max: Object.freeze({ x: 0.153, y: 0.51, z: 0.459 }),
  }),
  colliders: Object.freeze([
    Object.freeze({
      id: `col_${ASSET_ID}`,
      kind: 'aabb',
      layerMask: 1,
      isTrigger: false,
      ownerId: ASSET_ID,
      floorId: 0,
      revision: 1,
      tag: 'meadow_golden_pheasant_hitbox',
      bounds: Object.freeze({
        min: Object.freeze({ x: -0.18, y: 0, z: -0.52 }),
        max: Object.freeze({ x: 0.18, y: 0.52, z: 0.34 }),
      }),
    }),
  ]),
  sharedMaterialKeys: MATERIAL_KEYS,
  declaredPrimitives: 108,
  declaredVertices: 5200,
  declaredDrawCalls: 3,
  liveRigDrawCalls: 11,
  tags: ['fauna', 'ambient', 'critter', 'bird', 'pheasant', 'meadow', BIOME_ID],
  combatStats: {
    level: 1,
    maxHp: 18,
    ac: 12,
    speed: 13.5,
    abilities: { STR: 4, DEX: 15, CON: 8, INT: 3, WIS: 12, CHA: 14 },
    actions: ['beak_peck', 'flutter_dash'],
    xpReward: 15,
  },
  sockets: Object.freeze([
    Object.freeze({ socketId: 'head', parentBoneId: 'head', position: Object.freeze({ x: 0, y: 0.08, z: 0.06 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
    Object.freeze({ socketId: 'tail_tip', parentBoneId: 'tail_1', position: Object.freeze({ x: 0, y: 0.02, z: -0.26 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
  ]),
  motionProfile: MOTION_PROFILE,
  motionFit: null,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 4, lashHex: '#3b2410', eyelidHex: '#ebb022' },
    mouth: { bone: 'head', lipHex: '#f0be4a', backingHex: '#453118' },
    overlays: { eyeGlow01: 0.06, eyeGlowHex: '#f7b928' },
  },
  speciesTaxonomy: SPECIES_TAXONOMY,
  variantMatrix: VARIANT_MATRIX,
  iconRecipeCfg: { azimuthDeg: 42, elevationDeg: 18, primary: 'feather', secondary: 'scale', fixed: 'brass' },
  buildVisual: buildMeadowGoldenPheasantVisual,
});

export const buildVisual = ASSET_ENTRY.buildVisual;
export const build = ASSET_ENTRY.build;
export const buildAtomicBuffers = ASSET_ENTRY.buildAtomicBuffers;
export default ASSET_ENTRY;
