/**
 * @file src/content/packs/fauna/magical_companions_and_critters/pet_copperanvil_clockwork_brass_hound_pup.js
 * Copperanvil Clockwork Brass Hound Pup (`pet_copperanvil_clockwork_brass_hound_pup`).
 * Biomes: `terracotta_canyon`, `commonwealth_copperanvil` (vs = 0.020m).
 *
 * Charming miniature dwarven brass-and-copper mechanical dog pup
 * (`quadruped`, 10 solid bones + root, 14 drawCalls):
 * - Barrel-chested riveted brass-and-copper fuselage (`brass`) banded with
 *   cast-iron spine hinges, collar frame, and circular breastplate bezel (`iron`).
 * - Glowing amber `emissive_rune` boiler-core chest furnace window.
 * - Bolted dorsal rotating brass wind-up key (`windup_key`) with twin rounded
 *   key bows rising boldly above the back.
 * - Riveted copper flop-ears (`ear_L`, `ear_R`), domed brass head with dark
 *   cast-iron nose & brow goggle rim, glowing warm amber 4x4x2 `eye_cornea`
 *   optical lens eyes, copper bolt stub-tail (`tail`), and articulated iron
 *   piston paws grounded flat at y = 0..1.
 */

import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import {
  buildMagicalCompanionEntry,
  buildMagicalCompanionRig,
  hash3,
} from './magicalCompanionsRigKit.js';

export const ASSET_ID = 'pet_copperanvil_clockwork_brass_hound_pup';
export const BIOME_ID = 'terracotta_canyon';
export const POLITY_ID = 'commonwealth_copperanvil';
export const VOXEL_SIZE_METERS = 0.02;
const VS = VOXEL_SIZE_METERS;

const MATERIAL_KEYS = Object.freeze(['brass', 'iron', 'emissive_rune', 'eye_luminous']);

export const COMPANION_LINK = Object.freeze({
  assetId: ASSET_ID,
  polityId: POLITY_ID,
  factionOrigin: 'commonwealth_copperanvil',
  schoolOrigin: 'dwarven_clockwork_artifice',
  rarityTier: 3,
  climateTags: Object.freeze(['arid', 'canyon', 'forge']),
  subBiomes: Object.freeze(['terracotta_canyon', 'commonwealth_copperanvil']),
  companionPerk: Object.freeze({
    id: 'perk_brass_hound_ore_sniffer',
    name: '铜犬寻矿',
    nameEn: 'Brass Hound Ore Sniffer',
    effect: 'ore_vein_and_trap_detection',
    magnitude: 0.2,
  }),
});

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'clockwork_canid_automaton',
  archetype: 'compact_quadruped',
  intelligenceTier: 'Medium',
  dignityTier: 'LoyalBrassHound',
});

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: false,
  nightGlow: 0.72,
  moodTint: Object.freeze([1.0, 0.72, 0.22]),
});

// Bone-local meter coordinates relative to head pivot [1, 15, 8]
export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.1, 0.02, 0.16]),
      max: Object.freeze([-0.02, 0.1, 0.2]),
    }),
    center: Object.freeze([-0.06, 0.06, 0.18]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: VS,
    pupilShape: 'Round',
    irisHex: '#ffb82e',
    eyelidHex: '#4b5059',
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.02, 0.02, 0.16]),
      max: Object.freeze([0.1, 0.1, 0.2]),
    }),
    center: Object.freeze([0.06, 0.06, 0.18]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: VS,
    pupilShape: 'Round',
    irisHex: '#ffb82e',
    eyelidHex: '#4b5059',
    nocturnal: true,
  }),
]);

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'special',
  'backstep',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  anatomicalPreset: 'canine',
  bendSign: -1,
  attackStyle: 'canid_lunge_bite',
  intelligenceTier: 'Medium',
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  idle: 'guard',
  strideHz: 3.0,
  sway: 0.036,
  lateral: 0.018,
  counter: 0.03,
  tailLag: 0.55,
  crestLag: 0.18,
  breathHz: 1.0,
  breath: 0.012,
  curiosity: 0.4,
  windup: 0.22,
  strike: 0.12,
  recovery: 0.3,
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    id: 'brass_hound_burnished_copper',
    look: Object.freeze({ form: 'burnished_copper', biome: BIOME_ID }),
    summaryZh: '赤铜黄铜发条犬幼：抛光黄铜筒身、铆钉赤铜垂耳、琥珀炉心胸窗与背载发条',
  }),
  Object.freeze({
    id: 'brass_hound_patina_forge',
    look: Object.freeze({ form: 'patina_forge', biome: BIOME_ID }),
    summaryZh: '古铜绿锈发条犬幼：锻黑铁足、青斑赤铜耳盖、暖金锅炉窗与厚铜发条匙',
  }),
]);

const P_BRASS = Object.freeze({
  brassBright: paint('metal', 0xe8bc5a, { variance: 0.035 }),
  brassMid: paint('metal', 0xc49237, { variance: 0.04 }),
  brassDeep: paint('metal', 0x8a5f1f, { variance: 0.04 }),
  copperBright: paint('metal', 0xd67c4b, { variance: 0.04 }),
  copperMid: paint('metal', 0xb35b32, { variance: 0.045 }),
  copperDeep: paint('metal', 0x73361d, { variance: 0.04 }),
  rivetDark: 0x3b3533,
  ironBright: paint('metal', 0x727882, { variance: 0.035 }),
  ironMid: paint('metal', 0x4b5059, { variance: 0.04 }),
  ironDeep: paint('metal', 0x262930, { variance: 0.035 }),
  boilerCore: 0xfff1a6,
  boilerGold: 0xffbf33,
  boilerAmber: 0xf07818,
  boilerDeep: 0xbf3d11,
  eyeIris: 0xffb82e,
  eyePupil: 0x261408,
  eyeGlint: 0xfff9e6,
});

const P_PATINA = Object.freeze({
  ...P_BRASS,
  copperBright: paint('metal', 0x6ea69a, { variance: 0.045 }),
  copperMid: paint('metal', 0x487871, { variance: 0.045 }),
  copperDeep: paint('metal', 0x2b4d4a, { variance: 0.04 }),
  boilerGold: 0xffd147,
  eyeIris: 0xffca42,
});

const HOUND_LIMITS = Object.freeze({
  torso: jointLimits('torso', true, { rx: [-0.2, 0.2], ry: [-0.24, 0.24], rz: [-0.14, 0.14], bend: 0.32 }),
  head: jointLimits('head', false, { rx: [-0.36, 0.36], ry: [-0.62, 0.62], rz: [-0.28, 0.28], bend: 0.74 }),
  ear_L: jointLimits('ear', false, { rx: [-0.28, 0.28], ry: [-0.2, 0.2], rz: [-0.35, 0.35], bend: 0.45 }),
  ear_R: jointLimits('ear', false, { rx: [-0.28, 0.28], ry: [-0.2, 0.2], rz: [-0.35, 0.35], bend: 0.45 }),
  windup_key: jointLimits('tail', false, { rx: [-0.12, 0.12], ry: [-Math.PI, Math.PI], rz: [-0.12, 0.12], bend: null }),
  tail: jointLimits('tail', false, { rx: [-0.4, 0.4], ry: [-0.52, 0.52], rz: [-0.22, 0.22], bend: 0.64 }),
});

function buildFlopEar(sideSign, ellipsoid, point, pal) {
  const cx = 0.5 + sideSign * 6.8;
  // Thick riveted copper flop-ear hinge plate drooping playfully beside cheeks (3+ vox thick!)
  ellipsoid(0.5 + sideSign * 5.6, 20.6, 11.4, 2.0, 2.0, 2.2, pal.brassDeep, 'brass');
  for (let y = 11; y <= 20; y += 1) {
    const t = (20 - y) / 9;
    const widthZ = 2.6 + Math.sin(t * Math.PI * 0.85) * 1.1;
    const earX = cx + sideSign * (t * 0.8);
    ellipsoid(earX, y, 11.4 - t * 0.4, 1.4, 1.0, widthZ, (x, yy, z) => {
      const isRivet = (yy === 19 || yy === 13) && Math.abs(z - 11) <= 1.2 && sideSign * (x - earX) > 0.3;
      if (isRivet) return pal.rivetDark;
      if (yy <= 12 || z >= 13.0) return pal.copperDeep(x, yy, z);
      return sideSign * (x - earX) > 0 ? pal.copperBright(x, yy, z) : pal.copperMid(x, yy, z);
    }, 'brass');
  }
  point(Math.round(cx + sideSign * 1.5), 16, 11, pal.rivetDark, 'brass');
}

function attachHoundMotion(handle) {
  handle.animate = (t = 0, rawClip = 'idle', params = {}) => {
    if (handle.isDisposed?.()) return false;
    if (!Number.isFinite(t)) throw new RangeError('Non-finite animation time');
    const clip = String(rawClip || 'idle').toLowerCase();
    const actionT = Number.isFinite(params?.actionElapsed) ? params.actionElapsed : t;
    const isMove = clip === 'walk' || clip === 'run';
    const isExcited = clip === 'special' || clip === 'attack';
    const isSleep = clip === 'sleep';
    const freq = clip === 'run' ? 9.6 : isMove ? 5.6 : 1.9;

    for (const [name, joint] of Object.entries(handle.joints)) {
      const p = joint.position;
      const r = joint.rotation;
      const b = joint.pivotLocal;
      p.x = b.x; p.y = b.y; p.z = b.z;
      r.x = 0; r.y = 0; r.z = 0;

      if (name === 'root') continue;
      if (name === 'torso') {
        p.y = b.y + (isMove ? 0.015 * Math.abs(Math.sin(t * freq)) : 0);
        r.x = isSleep ? 0.1 : isMove ? 0.032 * Math.sin(t * freq * 2) : 0.01 * Math.sin(t * 2.0);
      } else if (name === 'head') {
        r.y = isSleep ? 0.22 : isExcited ? 0.24 * Math.sin(actionT * 3.6) : 0.14 * Math.sin(t * 1.3);
        r.z = isExcited ? 0.18 * Math.sin(actionT * 2.6) : 0.04 * Math.cos(t * 1.4);
        r.x = isSleep ? 0.22 : isExcited ? -0.1 : 0.03 * Math.sin(t * 2.0);
      } else if (name === 'ear_L' || name === 'ear_R') {
        const s = name === 'ear_L' ? -1 : 1;
        const flap = isMove ? 0.24 * Math.abs(Math.sin(t * freq)) : isExcited ? 0.3 * Math.abs(Math.sin(actionT * 6.0)) : 0.05 * Math.sin(t * 2.0);
        r.z = s * flap;
      } else if (name === 'windup_key') {
        // Charming continuously ticking/spinning dorsal wind-up key!
        const rate = isSleep ? 0.25 : isExcited ? 5.2 : clip === 'run' ? 4.4 : isMove ? 2.8 : 1.1;
        r.y = (t * rate) % (Math.PI * 2);
      } else if (name === 'tail') {
        r.y = (isExcited ? 0.42 : isMove ? 0.32 : 0.18) * Math.sin(t * (isMove ? freq * 1.3 : 3.4));
        r.x = isExcited ? 0.15 : 0.05 * Math.cos(t * 2.2);
      } else if (name.startsWith('leg_')) {
        const phase = name === 'leg_FL' || name === 'leg_BR' ? 0 : Math.PI;
        if (isMove) r.x = (clip === 'run' ? 0.36 : 0.26) * Math.sin(t * freq + phase);
        else r.x = isSleep ? 0.2 : 0.018 * Math.sin(t * 1.6 + phase);
      }

      if (joint.object3D) {
        joint.object3D.rotation.set(r.x, r.y, r.z);
        joint.object3D.position.set(p.x, p.y, p.z);
      }
    }
    return true;
  };
}

export function buildCopperanvilClockworkBrassHoundPupVisual(ctx = {}) {
  const form = ctx.look?.form || 'burnished_copper';
  const pal = form === 'patina_forge' ? P_PATINA : P_BRASS;

  return buildMagicalCompanionRig({
    id: ASSET_ID,
    voxelSizeMeters: VS,
    archetype: 'quadruped',
    ctx,
    motionProfile: MOTION_PROFILE,
    motionFit: null,
    availableActions: AVAILABLE_ACTIONS,
    limits: HOUND_LIMITS,
    materialKeys: MATERIAL_KEYS,
    eyeSockets: EYE_SOCKETS,
    speciesTaxonomy: SPECIES_TAXONOMY,
    postComplete: attachHoundMotion,
    sculpt(part) {
      // 1. Barrel-chested brass-and-copper fuselage, cast-iron bands & glowing amber boiler-core chest window (3 draws)
      part('torso', 'root', [1, 11, 0], [-10, 5, -14], [11, 20, 14], 'brass', ({ ellipsoid, box }) => {
        for (let z = -10; z <= 9; z += 1) {
          const t = (z + 10) / 19;
          const rx = 5.4 + Math.sin(t * Math.PI) * 1.15;
          const ry = 4.9 + Math.sin(t * Math.PI) * 0.9;
          const isBand = z === -8 || z === 0 || z === 7;
          ellipsoid(0.5, 11.6, z, rx, ry, 1.0, (x, y, zz, nx, ny) => {
            const mx = x < 1 ? 1 - x : x;
            if (isBand) return { color: ny > 0.3 ? pal.ironBright(mx, y, zz) : pal.ironMid(mx, y, zz), mat: 'iron' };
            if (ny > 0.65 && Math.abs(nx) < 0.25) return { color: pal.ironMid(mx, y, zz), mat: 'iron' };
            if (ny < -0.25) return pal.copperMid(mx, y, zz);
            const n = hash3(mx, y, zz);
            return n > 0.62 ? pal.brassBright(mx, y, zz) : pal.brassMid(mx, y, zz);
          }, 'brass');
        }
        // Cast-iron pressure bezel framing the front boiler-core furnace window
        ellipsoid(0.5, 11.4, 9.6, 3.6, 3.6, 1.8, pal.ironDeep, 'iron');
        // Glowing amber `emissive_rune` boiler-core chest window (proud & vivid from front & 3/4!)
        ellipsoid(0.5, 11.4, 10.6, 2.5, 2.5, 1.4, (_x, y, z) => {
          const d = Math.hypot(_x - 0.5, y - 11.4);
          if (d < 1.1 || z >= 11.5) return pal.boilerCore;
          if (d < 1.9) return pal.boilerGold;
          return y < 10 ? pal.boilerDeep : pal.boilerAmber;
        }, 'emissive_rune');
        // Dorsal iron mounting boss under the spinning wind-up key
        box(-1, 16, -3, 2, 18, 0, pal.ironMid, 'iron');
        // Front riveted iron collar band around neck seat
        ellipsoid(0.5, 14.4, 8.2, 4.6, 2.8, 2.6, pal.ironMid, 'iron');
      });

      // 2. Domed brass-and-copper pup head, cast-iron brow goggle rim & nose, glowing amber 4x4x2 eyes (3 draws)
      part('head', 'torso', [1, 15, 8], [-10, 10, 4], [11, 28, 24], 'brass', ({ ellipsoid, box, placeSymmetricEyePair }) => {
        // Neck cylinder sleeve seated inside iron collar
        ellipsoid(0.5, 15.6, 8.8, 4.2, 3.4, 3.0, pal.copperMid, 'brass');
        // Chunky rounded dwarven brass hound cranium
        ellipsoid(0.5, 19.6, 12.2, 6.4, 5.2, 5.8, (x, y, z, nx, ny) => {
          const mx = x < 1 ? 1 - x : x;
          if (ny > 0.62 && Math.abs(nx) < 0.28) return { color: pal.ironMid(mx, y, z), mat: 'iron' };
          if (ny > 0.3 && z < 15.2) return pal.copperMid(mx, y, z);
          return hash3(mx, y, z) > 0.5 ? pal.brassBright(mx, y, z) : pal.brassMid(mx, y, z);
        }, 'brass');
        // Beveled cast-iron artificer goggle brow frame cleanly above eyes (`y >= 23`, zero +Z overhang!)
        box(-5, 23, 14, 6, 24, 15, pal.ironMid, 'iron');
        for (const s of [-1, 1]) {
          ellipsoid(0.5 + s * 3.8, 22.8, 15.6, 1.6, 0.9, 1.2, pal.ironBright, 'iron');
        }

        // Cute chunky boxy-rounded brass-and-copper muzzle
        ellipsoid(0.5, 16.8, 17.6, 3.4, 2.4, 3.4, (_x, y, z) => (
          y >= 17.6 ? pal.brassBright(0, y, z) : pal.copperMid(0, y, z)
        ), 'brass');
        // Dark cast-iron button nose & tiny brass jaw rivet
        ellipsoid(0.5, 17.2, 20.6, 1.6, 1.25, 1.25, pal.ironDeep, 'iron');

        // Glowing warm amber `eye_cornea` optical-lens eyes (4x4x2 bilateral cx=0.5 even-bin aligned!)
        placeSymmetricEyePair({
          xInnerEven: 2,
          yEven: 18,
          zEven: 16,
          width: 4,
          height: 4,
          depth: 2,
          irisHex: pal.eyeIris,
          irisLightHex: 0xffe885,
          irisDarkHex: 0xb3640a,
          pupilHex: pal.eyePupil,
          glintHex: pal.eyeGlint,
          socketBackHex: 0x262930,
          socketBackMat: 'iron',
          mat: 'eye_luminous',
        });
      });

      // 3-4. Riveted copper flop-ears drooping symmetrically on both cheeks (2 draws)
      part('ear_L', 'head', [-5, 20, 11], [-12, 10, 6], [-2, 24, 16], 'brass', ({ ellipsoid, point }) => {
        buildFlopEar(-1, ellipsoid, point, pal);
      });
      part('ear_R', 'head', [6, 20, 11], [4, 10, 6], [13, 24, 16], 'brass', ({ ellipsoid, point }) => {
        buildFlopEar(1, ellipsoid, point, pal);
      });

      // 5. Bolted dorsal rotating brass wind-up key with wide twin open-ring bows surviving LOD1! (1 draw)
      part('windup_key', 'torso', [1, 17, -2], [-10, 16, -6], [11, 34, 4], 'brass', ({ rod, box }) => {
        // Thick central brass shaft anchored deeply into iron mounting boss (`y = 16..27`)
        rod(
          [
            [0.5, 16.4, -1.5, 1.8],
            [0.5, 26.2, -1.5, 1.6],
          ],
          (_x, y) => (y <= 19 ? pal.brassDeep(0, y, -1) : pal.brassBright(0, y, -1)),
          'brass',
        );
        // Cross-collar nut locking shaft
        box(-2, 21, -3, 3, 22, 0, pal.brassMid, 'brass');
        // Wide open-ring wind-up key bows with generous clear keyholes at BOTH LOD0 & LOD1!
        for (const s of [-1, 1]) {
          rod(
            [
              [0.5, 22.5, -1.5, 1.35],
              [0.5 + s * 5.6, 22.8, -1.5, 1.3],
              [0.5 + s * 7.8, 26.6, -1.5, 1.35],
              [0.5 + s * 5.2, 31.2, -1.5, 1.35],
              [0.5, 27.6, -1.5, 1.4],
            ],
            (_x, y) => (y >= 28 ? pal.brassBright(0, y, -1) : pal.brassMid(0, y, -1)),
            'brass',
          );
        }
      });

      // 6. Short riveted copper stub-tail capped with a chunky brass bolt nut (1 draw)
      part('tail', 'torso', [1, 12, -10], [-4, 10, -20], [5, 22, -8], 'brass', ({ rod, ellipsoid }) => {
        rod(
          [
            [0.5, 12.0, -9.8, 2.0],
            [0.5, 14.2, -14.0, 1.6],
            [0.5, 17.5, -15.6, 1.5],
          ],
          (_x, _y, _z, t) => (t > 0.55 ? pal.copperBright(0, 16, -15) : pal.copperDeep(0, 13, -12)),
          'brass',
        );
        ellipsoid(0.5, 18.6, -15.8, 1.9, 1.9, 1.9, pal.brassBright, 'brass');
      });

      // 7-10. Articulated cast-iron piston legs with chunky riveted paw boots grounded at y = 0..1 (4 draws)
      for (const s of [-1, 1]) {
        const side = s < 0 ? 'L' : 'R';
        const fcx = 0.5 + s * 4.4;
        const bcx = 0.5 + s * 4.6;
        const xLo = s < 0 ? -10 : 1;
        const xHi = s < 0 ? 0 : 11;

        part(`leg_F${side}`, 'torso', [Math.round(fcx), 9, 5], [xLo, 0, 0], [xHi, 14, 11], 'iron', ({ ellipsoid, rod }) => {
          // Ball-joint iron shoulder housing inset cleanly into torso (prevents flank Z-fighting!)
          ellipsoid(fcx - s * 0.5, 9.8, 5.2, 2.2, 2.6, 2.3, pal.ironBright, 'iron');
          rod(
            [
              [fcx, 9.0, 5.2, 2.05],
              [fcx, 5.0, 5.2, 1.85],
              [fcx, 2.0, 5.6, 2.0],
            ],
            (x, y, z) => (y >= 4.5 && y <= 6 ? pal.ironBright(x, y, z) : pal.ironMid(x, y, z)),
            'iron',
          );
          // Chunky mechanical iron paw boot strictly grounded y = 0..1
          ellipsoid(fcx, 1.0, 6.2, 2.6, 1.4, 2.9, (x, y, z) => (
            y === 0 ? pal.ironDeep(x, y, z) : z >= 7.8 ? pal.ironBright(x, y, z) : pal.ironMid(x, y, z)
          ), 'iron');
        });

        part(`leg_B${side}`, 'torso', [Math.round(bcx), 10, -6], [xLo, 0, -12], [xHi, 15, -1], 'iron', ({ ellipsoid, rod }) => {
          ellipsoid(bcx - s * 0.5, 10.2, -6.2, 2.3, 2.9, 2.5, pal.ironBright, 'iron');
          rod(
            [
              [bcx, 9.4, -6.2, 2.15],
              [bcx, 6.2, -5.0, 1.9],
              [bcx, 3.8, -7.4, 1.8],
              [bcx, 1.8, -6.6, 1.95],
            ],
            (x, y, z) => (y >= 5.0 && y <= 6.5 ? pal.ironBright(x, y, z) : pal.ironMid(x, y, z)),
            'iron',
          );
          ellipsoid(bcx, 1.0, -6.2, 2.6, 1.4, 2.9, (x, y, z) => (
            y === 0 ? pal.ironDeep(x, y, z) : z >= -4.6 ? pal.ironBright(x, y, z) : pal.ironMid(x, y, z)
          ), 'iron');
        });
      }
    },
  });
}

export const ASSET_ENTRY = buildMagicalCompanionEntry({
  id: ASSET_ID,
  name: '铜砧发条铜犬幼',
  nameEn: 'Copperanvil Clockwork Brass Hound Pup',
  lore: '铜砧联邦工匠锻造的袖珍发条猎犬幼体。黄铜与赤铜甲壳铆钉分明，胸前嵌着暖琥珀锅炉炉心，背载缓缓旋转的黄铜发条匙，一对赤铜垂耳随步履轻晃。',
  biomeId: BIOME_ID,
  polityId: POLITY_ID,
  subBiomes: ['terracotta_canyon', 'commonwealth_copperanvil'],
  tier: 2,
  rarityTier: 3,
  rigCategory: 'quadruped',
  sizeTier: 'small_familiar',
  voxelSizeMeters: VS,
  bounds: Object.freeze({
    min: Object.freeze({ x: -0.18, y: 0, z: -0.39 }),
    max: Object.freeze({ x: 0.18, y: 0.66, z: 0.39 }),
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
      tag: 'clockwork_brass_hound_hitbox',
      bounds: Object.freeze({
        min: Object.freeze({ x: -0.2, y: 0, z: -0.32 }),
        max: Object.freeze({ x: 0.2, y: 0.62, z: 0.4 }),
      }),
    }),
  ]),
  sharedMaterialKeys: MATERIAL_KEYS,
  declaredPrimitives: 114,
  declaredVertices: 5500,
  declaredDrawCalls: 3,
  liveRigDrawCalls: 14,
  tags: ['pet', 'companion', 'familiar', 'clockwork', 'brass', 'hound', BIOME_ID, 'commonwealth_copperanvil'],
  combatStats: {
    level: 2,
    maxHp: 68,
    ac: 16,
    speed: 12.5,
    abilities: { STR: 12, DEX: 13, CON: 15, INT: 8, WIS: 14, CHA: 13 },
    actions: ['spring_bop', 'boiler_bark', 'key_wind_surge'],
    xpReward: 125,
  },
  sockets: Object.freeze([
    Object.freeze({ socketId: 'head', parentBoneId: 'head', position: Object.freeze({ x: 0, y: 0.16, z: 0.14 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
    Object.freeze({ socketId: 'windup_key', parentBoneId: 'windup_key', position: Object.freeze({ x: 0, y: 0.22, z: 0 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
  ]),
  motionProfile: MOTION_PROFILE,
  motionFit: null,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 4, lashHex: '#262930', eyelidHex: '#4b5059' },
    mouth: { bone: 'head', lipHex: '#73361d', backingHex: '#261408' },
    overlays: { eyeGlow01: 0.72, eyeGlowHex: '#ffbf33' },
  },
  speciesTaxonomy: SPECIES_TAXONOMY,
  variantMatrix: VARIANT_MATRIX,
  companionLink: COMPANION_LINK,
  iconRecipeCfg: { azimuthDeg: 36, elevationDeg: 22, primary: 'brass', secondary: 'iron', fixed: 'emissive_rune' },
  buildVisual: buildCopperanvilClockworkBrassHoundPupVisual,
});

export const buildVisual = ASSET_ENTRY.buildVisual;
export const build = ASSET_ENTRY.build;
export const buildAtomicBuffers = ASSET_ENTRY.buildAtomicBuffers;
export default ASSET_ENTRY;
