/**
 * @file src/content/packs/fauna/village_companions_and_working_beasts/pet_copperanvil_tunnel_badger_hound.js
 * Copperanvil Tunnel Badger-Hound (`pet_copperanvil_tunnel_badger_hound`).
 * Biomes: `terracotta_canyon`, `commonwealth_copperanvil` (vs = 0.019m).
 *
 * Stocky sturdy dwarven low-slung badger-hound terrier companion
 * (`quadruped`, 9 solid bones + root, 14 drawCalls):
 * - Low-slung barrel-chested dark brindle shaggy coat (`fur`) with grizzled
 *   silver-brown flanks and sturdy taupe underbelly.
 * - Riveted bronze miner-tag harness (`brass` plates + forged dark `iron`
 *   harness straps) bearing a proud glowing warm amber safety lamp bead
 *   (`emissive_rune`) on the chest bezel (plus a dorsal safety pip).
 * - Bold unmistakable black-and-cream badger facial stripe mask, shaggy cream
 *   terrier beard, glossy charcoal nose (`glaze`), sturdy rounded badger ears
 *   (`ear_L`, `ear_R`), and bright dark-hazel 4x4x2 `eye_cornea` eyes.
 * - Oversized spade-like digging paws grounded flat at y = 0..1 and a chunky
 *   tufted wagging tail (`tail`).
 */

import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import {
  buildVillageCompanionEntry,
  buildVillageCompanionRig,
  hash3,
} from './villageCompanionsRigKit.js';

export const ASSET_ID = 'pet_copperanvil_tunnel_badger_hound';
export const BIOME_ID = 'terracotta_canyon';
export const POLITY_ID = 'commonwealth_copperanvil';
export const VOXEL_SIZE_METERS = 0.019;
const VS = VOXEL_SIZE_METERS;

const MATERIAL_KEYS = Object.freeze(['fur', 'brass', 'iron', 'emissive_rune', 'glaze', 'eye_cornea']);

export const COMPANION_LINK = Object.freeze({
  assetId: ASSET_ID,
  polityId: POLITY_ID,
  factionOrigin: 'commonwealth_copperanvil',
  schoolOrigin: 'dwarven_tunnel_rangers',
  rarityTier: 2,
  climateTags: Object.freeze(['arid', 'canyon', 'cavern', 'homestead']),
  subBiomes: Object.freeze(['terracotta_canyon', 'commonwealth_copperanvil']),
  companionPerk: Object.freeze({
    id: 'perk_badger_hound_safety_lamp',
    name: '矿道明灯',
    nameEn: 'Badger-Hound Safety Lamp',
    effect: 'mine_gas_warning_and_tunnel_glow',
    magnitude: 0.16,
  }),
});

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'meles_dwarven_terrier',
  archetype: 'compact_burrower',
  intelligenceTier: 'Medium',
  dignityTier: 'SturdyMineCompanion',
});

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: true,
  nightGlow: 0.16,
  moodTint: Object.freeze([0.74, 0.56, 0.24]),
});

// Bone-local meter coordinates relative to head pivot [1, 13, 10]
export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.095, 0.057, 0.114]),
      max: Object.freeze([-0.019, 0.133, 0.152]),
    }),
    center: Object.freeze([-0.057, 0.095, 0.133]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: VS,
    pupilShape: 'Round',
    irisHex: '#9e7830',
    eyelidHex: '#1f1d1f',
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.019, 0.057, 0.114]),
      max: Object.freeze([0.095, 0.133, 0.152]),
    }),
    center: Object.freeze([0.057, 0.095, 0.133]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: VS,
    pupilShape: 'Round',
    irisHex: '#9e7830',
    eyelidHex: '#1f1d1f',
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
  attackStyle: 'feline_pounce_rake',
  intelligenceTier: 'Medium',
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  idle: 'guard',
  strideHz: 2.3,
  sway: 0.038,
  lateral: 0.022,
  counter: 0.03,
  tailLag: 0.62,
  crestLag: 0.22,
  breathHz: 0.76,
  breath: 0.018,
  curiosity: 0.42,
  windup: 0.26,
  strike: 0.14,
  recovery: 0.34,
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    id: 'badger_brindle_slate',
    look: Object.freeze({ form: 'brindle_slate', biome: BIOME_ID }),
    summaryZh: '岩灰虎斑矿道獾犬：黑白面罩、粗绒炭棕背毛、铆钉青铜矿牌背带与琥珀安全灯珠',
  }),
  Object.freeze({
    id: 'badger_terracotta_grizzle',
    look: Object.freeze({ form: 'terracotta_grizzle', biome: BIOME_ID }),
    summaryZh: '红土霜毫矿道獾犬：褐白面罩、赤陶棕斑粗毛、古铜绿锈背带与暖金灯珠',
  }),
]);

const P_BRINDLE = Object.freeze({
  maskBlack: paint('fur', 0x1a181a, { variance: 0.022 }),
  coatDark: paint('fur', 0x2e2a29, { variance: 0.024 }),
  coatBrindle: paint('fur', 0x544a42, { variance: 0.026 }),
  coatGrizzle: paint('fur', 0x877b6e, { variance: 0.024 }),
  bellyTaupe: paint('fur', 0x3b342e, { variance: 0.024 }),
  stripeCream: paint('fur', 0xf2ebd9, { variance: 0.018 }),
  stripeWarm: paint('fur', 0xdcd2bc, { variance: 0.02 }),
  bronzeBright: paint('metal', 0xd4964c, { variance: 0.022 }),
  bronzeMid: paint('metal', 0xa66f32, { variance: 0.024 }),
  bronzeDeep: paint('metal', 0x6b451c, { variance: 0.024 }),
  ironMid: paint('metal', 0x454a52, { variance: 0.022 }),
  ironDark: paint('metal', 0x282b30, { variance: 0.02 }),
  beadCore: 0xfff0a8,
  beadBright: 0xffba33,
  beadAmber: 0xed7e1a,
  noseCharcoal: paint('glaze', 0x1a1717, { variance: 0.018 }),
  noseGloss: paint('glaze', 0x453d3d, { variance: 0.018 }),
  clawSlate: 0x525559,
  pawPad: 0x1f1a18,
  eyeIris: 0x9e7830,
  eyeLight: 0xdcb452,
  eyeDark: 0x4a3412,
  eyePupil: 0x120c07,
  eyeGlint: 0xfffce8,
});

const P_TERRACOTTA = Object.freeze({
  ...P_BRINDLE,
  maskBlack: paint('fur', 0x302019, { variance: 0.022 }),
  coatDark: paint('fur', 0x4d3023, { variance: 0.024 }),
  coatBrindle: paint('fur', 0x824c32, { variance: 0.026 }),
  coatGrizzle: paint('fur', 0xb57d5a, { variance: 0.024 }),
  bronzeBright: paint('metal', 0x76b09f, { variance: 0.024 }),
  bronzeMid: paint('metal', 0x4c7d70, { variance: 0.026 }),
  bronzeDeep: paint('metal', 0x2d4f47, { variance: 0.024 }),
  eyeIris: 0xad7f2e,
});

const BADGER_LIMITS = Object.freeze({
  torso: jointLimits('torso', true, { rx: [-0.18, 0.18], ry: [-0.24, 0.24], rz: [-0.14, 0.14], bend: 0.3 }),
  head: jointLimits('head', false, { rx: [-0.34, 0.34], ry: [-0.6, 0.6], rz: [-0.26, 0.26], bend: 0.72 }),
  ear_L: jointLimits('ear', false, { rx: [-0.22, 0.22], ry: [-0.2, 0.2], rz: [-0.24, 0.22], bend: 0.36 }),
  ear_R: jointLimits('ear', false, { rx: [-0.22, 0.22], ry: [-0.2, 0.2], rz: [-0.22, 0.24], bend: 0.36 }),
  tail: jointLimits('tail', false, { rx: [-0.38, 0.38], ry: [-0.52, 0.52], rz: [-0.22, 0.22], bend: 0.64 }),
});

function buildBadgerEar(sideSign, ellipsoid, pal) {
  const cx = 0.5 + sideSign * 6.0;
  // Compact sturdy rounded-triangle badger ears rimmed with pale cream hair!
  ellipsoid(cx, 20.8, 12.2, 2.0, 2.4, 2.0, (x, y, z) => {
    if (y >= 22.0) return pal.stripeCream(x, y, z);
    if (z >= 13.0) return pal.coatGrizzle(x, y, z);
    return pal.maskBlack(x, y, z);
  }, 'fur');
  ellipsoid(cx - sideSign * 1.1, 19.8, 12.2, 1.4, 1.8, 1.7, pal.maskBlack, 'fur');
}

function attachBadgerMotion(handle) {
  handle.animate = (t = 0, rawClip = 'idle', params = {}) => {
    if (handle.isDisposed?.()) return false;
    if (!Number.isFinite(t)) throw new RangeError('Non-finite animation time');
    const clip = String(rawClip || 'idle').toLowerCase();
    const actionT = Number.isFinite(params?.actionElapsed) ? params.actionElapsed : t;
    const isMove = clip === 'walk' || clip === 'run';
    const isExcited = clip === 'special' || clip === 'attack';
    const isSleep = clip === 'sleep';
    const freq = clip === 'run' ? 9.2 : isMove ? 5.2 : 1.7;

    for (const [name, joint] of Object.entries(handle.joints)) {
      const p = joint.position;
      const r = joint.rotation;
      const b = joint.pivotLocal;
      p.x = b.x; p.y = b.y; p.z = b.z;
      r.x = 0; r.y = 0; r.z = 0;

      if (name === 'root') continue;
      if (name === 'torso') {
        p.y = b.y + (isMove ? 0.012 * Math.abs(Math.sin(t * freq)) : 0);
        r.x = isSleep ? 0.1 : isMove ? 0.028 * Math.sin(t * freq * 2) : 0.014 * Math.sin(t * 1.6);
        r.z = isMove ? 0.04 * Math.sin(t * freq) : 0;
      } else if (name === 'head') {
        r.y = isSleep ? 0.24 : isExcited ? 0.22 * Math.sin(actionT * 3.8) : 0.14 * Math.sin(t * 1.2);
        r.x = isSleep ? 0.2 : isExcited ? -0.1 : 0.03 * Math.sin(t * 1.8);
        r.z = isExcited ? 0.14 * Math.sin(actionT * 2.5) : 0.035 * Math.cos(t * 1.1);
      } else if (name === 'ear_L' || name === 'ear_R') {
        const s = name === 'ear_L' ? -1 : 1;
        r.z = s * (isExcited ? 0.16 * Math.sin(actionT * 6.0) : 0.04 * Math.sin(t * 2.0));
      } else if (name === 'tail') {
        r.y = (isExcited ? 0.44 : isMove ? 0.3 : 0.2) * Math.sin(t * (isMove ? freq * 1.2 : 3.0));
        r.x = isExcited ? 0.15 : 0.05 * Math.cos(t * 2.0);
      } else if (name.startsWith('leg_')) {
        const phase = name === 'leg_FL' || name === 'leg_BR' ? 0 : Math.PI;
        if (isMove) r.x = (clip === 'run' ? 0.34 : 0.24) * Math.sin(t * freq + phase);
        else r.x = isSleep ? 0.22 : 0.018 * Math.sin(t * 1.6 + phase);
      }

      if (joint.object3D) {
        joint.object3D.rotation.set(r.x, r.y, r.z);
        joint.object3D.position.set(p.x, p.y, p.z);
      }
    }
    return true;
  };
}

export function buildCopperanvilTunnelBadgerHoundVisual(ctx = {}) {
  const form = ctx.look?.form || 'brindle_slate';
  const pal = form === 'terracotta_grizzle' ? P_TERRACOTTA : P_BRINDLE;

  return buildVillageCompanionRig({
    id: ASSET_ID,
    voxelSizeMeters: VS,
    archetype: 'quadruped',
    ctx,
    motionProfile: MOTION_PROFILE,
    motionFit: null,
    availableActions: AVAILABLE_ACTIONS,
    limits: BADGER_LIMITS,
    materialKeys: MATERIAL_KEYS,
    eyeSockets: EYE_SOCKETS,
    speciesTaxonomy: SPECIES_TAXONOMY,
    postComplete: attachBadgerMotion,
    sculpt(part) {
      // 1. Low-slung stocky dark brindle trunk, riveted bronze miner-tag harness, iron straps & glowing amber safety bead (4 draws)
      part('torso', 'root', [1, 10, 0], [-10, 4, -15], [11, 20, 15], 'fur', ({ ellipsoid, box }) => {
        for (let z = -12; z <= 11; z += 1) {
          const t = (z + 12) / 23;
          const rx = 6.2 + Math.sin(t * Math.PI) * 1.45;
          const ry = 5.0 + Math.sin(t * Math.PI) * 0.95;
          const cy = 10.0 + (t > 0.72 ? (t - 0.72) * 1.4 : 0);
          ellipsoid(0.5, cy, z, rx, ry, 1.05, (x, y, zz, _nx, ny) => {
            const mx = x < 1 ? 1 - x : x;
            // Dark shaggy belly typical of badgers
            if (ny < -0.3) return ny < -0.5 ? pal.maskBlack(mx, y, zz) : pal.bellyTaupe(mx, y, zz);
            // Smooth flowing silver-grizzle dorsal saddle over brindle flanks
            if (ny > 0.56) return pal.coatGrizzle(mx, y, zz);
            if (ny > 0.18) return pal.coatBrindle(mx, y, zz);
            return pal.coatDark(mx, y, zz);
          }, 'fur');
        }

        // Forged iron miner-harness girth strap & chest cross-straps
        ellipsoid(0.5, 10.3, 4.0, 7.6, 5.8, 1.6, (x, y, z) => (
          Math.abs(z - 4) === 0 ? pal.ironMid(x, y, z) : pal.ironDark(x, y, z)
        ), 'iron');
        box(-5, 10, 5, 6, 12, 12, (x, y, z) => (
          y >= 11 ? pal.ironMid(x, y, z) : pal.ironDark(x, y, z)
        ), 'iron');

        // Riveted bronze side miner-tag plates sitting proud on left & right harness flanks
        for (const s of [-1, 1]) {
          const sx = s < 0 ? -7 : 7;
          box(sx, 8, 2, sx + s, 13, 6, (x, y, z) => {
            const isRivet = (y === 8 || y === 13) && (z === 2 || z === 6);
            if (isRivet) return { color: pal.ironDark(x, y, z), mat: 'iron' };
            return y >= 11 ? pal.bronzeBright(x, y, z) : pal.bronzeMid(x, y, z);
          }, 'brass');
        }
        // Dorsal bronze harness D-ring saddle buckle
        box(-2, 15, 2, 3, 17, 6, (x, y, z) => (
          y === 17 ? pal.bronzeBright(x, y, z) : pal.bronzeDeep(x, y, z)
        ), 'brass');
        // Small warm amber dorsal safety reflector gem tucked into harness plate (2x2x2 survives LOD1!)
        box(0, 16, 3, 1, 17, 4, pal.beadBright, 'emissive_rune');

        // Proud front bronze lantern bezel framing the glowing amber miner safety bead
        ellipsoid(0.5, 9.6, 11.6, 3.3, 3.2, 1.8, pal.bronzeMid, 'brass');
        // Glowing amber `emissive_rune` safety bead lamp (shifted proudly clear of chin beard!)
        ellipsoid(0.5, 9.6, 13.4, 2.0, 2.0, 1.6, (x, y, z) => {
          const d = Math.hypot(x - 0.5, y - 9.6);
          if (d < 0.9 || z >= 14.3) return pal.beadCore;
          if (d < 1.55) return pal.beadBright;
          return pal.beadAmber;
        }, 'emissive_rune');
      });

      // 2. Bold black-and-cream badger stripe mask head, shaggy beard, glossy nose & bright dark-hazel eyes (3 draws)
      part('head', 'torso', [1, 13, 10], [-10, 8, 4], [11, 23, 24], 'fur', ({ ellipsoid, clearBox, placeSymmetricEyePair }) => {
        // Thick sturdy dwarven terrier neck bridging into harness chest
        ellipsoid(0.5, 13.6, 10.2, 5.2, 4.0, 3.6, (x, y, z, _nx, _ny) => (
          Math.abs(x - 0.5) <= 2.2 && y >= 14.5 ? pal.stripeCream(x, y, z) : pal.coatDark(x, y, z)
        ), 'fur');

        // Broad sturdy badger-hound cranium with even-bin symmetric BLACK-and-WHITE mask stripes!
        ellipsoid(0.5, 17.4, 13.6, 6.8, 5.2, 5.2, (x, y, z, _nx, ny) => {
          const mx = x < 1 ? 1 - x : x;
          const ax = Math.abs(x - 0.5);
          // Bold white central blaze aligned strictly to even center bin (x=0,1) for perfect LOD1 symmetry!
          if (ax <= 1.0 && (z >= 12.5 || ny > 0.35)) {
            return pal.stripeCream(mx, y, z);
          }
          // Bold jet-black badger eye mask stripes wrapping both eyes (flush, zero overhang!)
          if (ax > 1.0 && ax <= 5.4 && z >= 12.6 && ny > -0.28 && ny < 0.72) {
            return pal.maskBlack(mx, y, z);
          }
          // White lower cheeks framing shaggy beard
          if (ny < -0.22 || (ax > 5.2 && ny < 0.32 && z >= 12.4)) {
            return pal.stripeCream(mx, y, z);
          }
          return ny > 0.35 ? pal.coatGrizzle(mx, y, z) : pal.coatDark(mx, y, z);
        }, 'fur');

        // Shaggy grizzled terrier cheek tufts & lower chin beard
        for (const s of [-1, 1]) {
          ellipsoid(0.5 + s * 5.6, 14.8, 13.8, 2.2, 2.2, 2.4, pal.stripeWarm, 'fur');
        }
        ellipsoid(0.5, 13.2, 17.0, 2.8, 1.6, 2.2, (x, y, z) => (
          y >= 13.4 ? pal.stripeCream(x, y, z) : pal.stripeWarm(x, y, z)
        ), 'fur');

        // Sturdy blunt terrier-badger muzzle with bold cream stripe top
        for (let z = 16; z <= 21; z += 1) {
          const t = (z - 16) / 5;
          const rx = 3.5 - t * 0.85;
          const ry = 2.4 - t * 0.4;
          const cy = 15.0 - t * 0.3;
          ellipsoid(0.5, cy, z, rx, ry, 0.95, (x, y, zz, _nx, ny) => {
            if (Math.abs(x - 0.5) <= 1.8 && ny >= 0.0) return pal.stripeCream(x, y, zz);
            if (ny < -0.18) return pal.stripeWarm(x, y, zz);
            return pal.maskBlack(x, y, zz);
          }, 'fur');
        }

        // Chunky glossy charcoal digging nose (2+ vox thick centered on cx=0.5)
        ellipsoid(0.5, 15.1, 21.8, 1.65, 1.25, 1.25, (_x, y) => (
          y >= 15.6 ? pal.noseGloss(0, y, 22) : pal.noseCharcoal(0, y, 22)
        ), 'glaze');

        // Clear flush front air pocket strictly in front of eye sockets so mask fur never occludes cornea at LOD0/LOD1
        clearBox(-4, 16, 18, -1, 19, 20);
        clearBox(2, 16, 18, 5, 19, 20);

        // Bright dark-hazel 4x4x2 eyes EVEN-BIN ALIGNED (yEven=16, zEven=16) flush inside black mask!
        placeSymmetricEyePair({
          xInnerEven: 2,
          yEven: 16,
          zEven: 16,
          width: 4,
          height: 4,
          depth: 2,
          irisHex: pal.eyeIris,
          irisLightHex: pal.eyeLight,
          irisDarkHex: pal.eyeDark,
          pupilHex: pal.eyePupil,
          glintHex: pal.eyeGlint,
          pupilShape: 'round',
          socketBackHex: 0x1a181a,
          socketBackMat: 'fur',
          mat: 'eye_cornea',
        });
      });

      // 3-4. Short sturdy cream-rimmed badger ears (2 draws)
      part('ear_L', 'head', [-5, 20, 12], [-10, 17, 8], [-2, 26, 16], 'fur', ({ ellipsoid }) => {
        buildBadgerEar(-1, ellipsoid, pal);
      });
      part('ear_R', 'head', [6, 20, 12], [4, 17, 8], [11, 26, 16], 'fur', ({ ellipsoid }) => {
        buildBadgerEar(1, ellipsoid, pal);
      });

      // 5. Chunky tufted wagging badger-hound tail (1 draw)
      part('tail', 'torso', [1, 10, -11], [-4, 7, -22], [5, 19, -8], 'fur', ({ rod, ellipsoid }) => {
        rod(
          [
            [0.5, 10.4, -10.8, 2.4],
            [0.5, 11.4, -15.6, 2.6, 2.4, 2.4],
            [0.5, 14.2, -18.8, 2.3, 2.3, 2.2],
          ],
          (x, y, z, t) => {
            const mx = x < 1 ? 1 - x : x;
            if (t > 0.68) return pal.stripeCream(mx, y, z);
            if (y > 12.2) return pal.coatGrizzle(mx, y, z);
            return pal.coatDark(mx, y, z);
          },
          'fur',
        );
        ellipsoid(0.5, 14.8, -19.2, 2.1, 2.1, 2.0, pal.stripeCream, 'fur');
      });

      // 6-9. Short muscular low-slung legs with oversized spade digging paws grounded at y = 0..1 (4 draws)
      for (const s of [-1, 1]) {
        const side = s < 0 ? 'L' : 'R';
        const fcx = 0.5 + s * 4.8;
        const bcx = 0.5 + s * 4.9;
        const xLo = s < 0 ? -10 : 1;
        const xHi = s < 0 ? 0 : 11;

        part(`leg_F${side}`, 'torso', [Math.round(fcx), 8, 6], [xLo, 0, 1], [xHi, 12, 13], 'fur', ({ ellipsoid, rod }) => {
          ellipsoid(fcx, 8.2, 6.2, 2.7, 3.0, 2.8, pal.coatDark, 'fur');
          rod(
            [
              [fcx, 7.6, 6.2, 2.4],
              [fcx, 4.2, 6.4, 2.2],
              [fcx, 1.8, 7.0, 2.3],
            ],
            (x, y, z) => (y <= 3.0 ? pal.maskBlack(x, y, z) : pal.coatBrindle(x, y, z)),
            'fur',
          );
          // Broad sturdy spade digging paw with pale slate digging claws protruding forward!
          ellipsoid(fcx, 1.1, 7.8, 2.9, 1.45, 3.3, (x, y, z) => {
            if (y === 0) return pal.pawPad;
            if (z >= 9.6 && Math.round(x) % 2 === 0) return pal.clawSlate;
            return pal.maskBlack(x, y, z);
          }, 'fur');
        });

        part(`leg_B${side}`, 'torso', [Math.round(bcx), 9, -8], [xLo, 0, -14], [xHi, 13, -2], 'fur', ({ ellipsoid, rod }) => {
          ellipsoid(bcx, 9.0, -8.2, 2.8, 3.3, 3.2, pal.coatDark, 'fur');
          rod(
            [
              [bcx, 8.2, -7.8, 2.45],
              [bcx, 5.2, -6.4, 2.2],
              [bcx, 3.0, -8.8, 2.15],
              [bcx, 1.7, -8.0, 2.25],
            ],
            (x, y, z) => (y <= 3.0 ? pal.maskBlack(x, y, z) : pal.coatBrindle(x, y, z)),
            'fur',
          );
          ellipsoid(bcx, 1.1, -7.4, 2.8, 1.45, 3.2, (x, y, z) => {
            if (y === 0) return pal.pawPad;
            if (z >= -5.6 && Math.round(x) % 2 === 0) return pal.clawSlate;
            return pal.maskBlack(x, y, z);
          }, 'fur');
        });
      }
    },
  });
}

export const ASSET_ENTRY = buildVillageCompanionEntry({
  id: ASSET_ID,
  name: '铜砧矿道獾犬',
  nameEn: 'Copperanvil Tunnel Badger-Hound',
  lore: '铜砧联邦矮人矿工世代驯养的矮胖掘地獾犬。粗硬灰黑虎斑背毛配着鲜明黑白面罩与宽厚铲爪，身披铆钉青铜矿牌背带，胸前那颗温暖琥珀安全灯珠总能照亮幽暗矿道。',
  biomeId: BIOME_ID,
  polityId: POLITY_ID,
  subBiomes: ['terracotta_canyon', 'commonwealth_copperanvil'],
  tier: 2,
  rarityTier: 2,
  rigCategory: 'quadruped',
  sizeTier: 'small_companion',
  voxelSizeMeters: VS,
  bounds: Object.freeze({
    min: Object.freeze({ x: -0.1615, y: 0, z: -0.418 }),
    max: Object.freeze({ x: 0.1615, y: 0.456, z: 0.418 }),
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
      tag: 'tunnel_badger_hound_hitbox',
      bounds: Object.freeze({
        min: Object.freeze({ x: -0.18, y: 0, z: -0.42 }),
        max: Object.freeze({ x: 0.18, y: 0.46, z: 0.44 }),
      }),
    }),
  ]),
  sharedMaterialKeys: MATERIAL_KEYS,
  declaredPrimitives: 112,
  declaredVertices: 5400,
  declaredDrawCalls: 3,
  liveRigDrawCalls: 14,
  tags: ['pet', 'companion', 'village', 'homestead', 'miner', 'badger', 'hound', 'terrier', 'quadruped', BIOME_ID, 'commonwealth_copperanvil'],
  combatStats: {
    level: 2,
    maxHp: 64,
    ac: 14,
    speed: 12.0,
    abilities: { STR: 12, DEX: 12, CON: 15, INT: 7, WIS: 14, CHA: 13 },
    actions: ['spade_paw_scrape', 'tunnel_bark', 'lamp_alert'],
    xpReward: 85,
  },
  sockets: Object.freeze([
    Object.freeze({ socketId: 'head', parentBoneId: 'head', position: Object.freeze({ x: 0, y: 0.12, z: 0.16 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
    Object.freeze({ socketId: 'safety_lamp', parentBoneId: 'torso', position: Object.freeze({ x: 0, y: 0.0, z: 0.24 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
  ]),
  motionProfile: MOTION_PROFILE,
  motionFit: null,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 4, lashHex: '#1a181a', eyelidHex: '#544a42' },
    mouth: { bone: 'head', lipHex: '#3b342e', backingHex: '#120c07' },
    overlays: { eyeGlow01: 0.16, eyeGlowHex: '#ffba33' },
  },
  speciesTaxonomy: SPECIES_TAXONOMY,
  variantMatrix: VARIANT_MATRIX,
  companionLink: COMPANION_LINK,
  iconRecipeCfg: { azimuthDeg: 36, elevationDeg: 20, primary: 'fur', secondary: 'brass', fixed: 'emissive_rune' },
  buildVisual: buildCopperanvilTunnelBadgerHoundVisual,
});

export const buildVisual = ASSET_ENTRY.buildVisual;
export const build = ASSET_ENTRY.build;
export const buildAtomicBuffers = ASSET_ENTRY.buildAtomicBuffers;
export default ASSET_ENTRY;
