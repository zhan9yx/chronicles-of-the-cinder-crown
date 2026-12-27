/**
 * @file src/content/packs/fauna/ambient_songbirds_and_biome_critters/crt_amb_mistfen_jade_lantern_frog.js
 * Mistfen Emerald Lantern-Frog (`crt_amb_mistfen_jade_lantern_frog`).
 * Biome: `mistfen_willow_mire` (vs = 0.016m).
 *
 * Squat glossy emerald-and-gold BotW marsh tree-frog (`quadruped`, 7 solid
 * bones + root, 9 drawCalls):
 * - Glossy wet emerald-jade arched back (`glaze`) laced with a warm golden
 *   dorsal stripe and golden speckles, paired with soft cream-sage belly
 *   (`skin_living`).
 * - Broad smiling frog head with raised golden cranial eye turrets and
 *   prominent bulging symmetric 4x4x2 golden `eye_cornea` eyes with crisp
 *   horizontal slit pupils.
 * - Plump glowing pale-jade throat vocal sac (`vocal_sac`, `emissive_rune`,
 *   even-aligned 2x2+ blocks!) that puffs and pulses while croaking.
 * - Large splayed webbed gripping tree-frog toes with warm amber suction pads
 *   grounded flat at y = 0..1 on both LOD0 and LOD1.
 */

import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import {
  buildAmbientCritterEntry,
  buildAmbientCritterRig,
  hash3,
} from './ambientCrittersRigKit.js';

export const ASSET_ID = 'crt_amb_mistfen_jade_lantern_frog';
export const BIOME_ID = 'mistfen_willow_mire';
export const POLITY_ID = 'neutral_mistfen_apothecary_coven';
export const VOXEL_SIZE_METERS = 0.016;
const VS = VOXEL_SIZE_METERS;

const MATERIAL_KEYS = Object.freeze(['glaze', 'skin_living', 'emissive_rune', 'eye_cornea']);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'hylid_mistfen_lantern_frog',
  archetype: 'crouching_amphibian',
  intelligenceTier: 'Instinct',
  dignityTier: 'MistfenLanternFrog',
});

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Slit',
  nocturnalDilate: true,
  nightGlow: 0.42,
  moodTint: Object.freeze([0.96, 0.84, 0.22]),
});

// Bone-local meter coordinates relative to head pivot [1, 10, 4]
export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.112, 0.096, 0.064]),
      max: Object.freeze([-0.048, 0.16, 0.096]),
    }),
    center: Object.freeze([-0.08, 0.128, 0.08]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: VS,
    pupilShape: 'Slit',
    irisHex: '#f5cb2f',
    eyelidHex: '#186b4a',
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.048, 0.096, 0.064]),
      max: Object.freeze([0.112, 0.16, 0.096]),
    }),
    center: Object.freeze([0.08, 0.128, 0.08]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: VS,
    pupilShape: 'Slit',
    irisHex: '#f5cb2f',
    eyelidHex: '#186b4a',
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
  attackStyle: 'tongue_snap',
  intelligenceTier: 'Instinct',
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  idle: 'guard',
  strideHz: 2.5,
  sway: 0.032,
  lateral: 0.022,
  counter: 0.02,
  tailLag: 0.2,
  crestLag: 0.25,
  breathHz: 1.25,
  breath: 0.03,
  curiosity: 0.36,
  windup: 0.22,
  strike: 0.11,
  recovery: 0.26,
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    id: 'frog_emerald_jade_lantern',
    look: Object.freeze({ form: 'emerald_jade', biome: BIOME_ID }),
    summaryZh: '翡翠提灯蛙：油亮翠绿金斑背、柔嫩乳青肚皮、浅玉微光喉囊与金琥珀横瞳',
  }),
  Object.freeze({
    id: 'frog_willow_moss_amber',
    look: Object.freeze({ form: 'willow_moss', biome: 'whispering_forest' }),
    summaryZh: '柳苔琥珀蛙：青苔深绿脊背、万寿菊金斑点、薄荷金辉喉囊与赤金蛙目',
  }),
]);

const P_EMERALD = Object.freeze({
  skinEmerald: paint('glaze', 0x1e8f59, { variance: 0.04 }),
  skinJade: paint('glaze', 0x2fb36c, { variance: 0.04 }),
  skinDeep: paint('glaze', 0x125e3f, { variance: 0.04 }),
  skinGoldSpot: paint('glaze', 0xf0bd32, { variance: 0.03 }),
  skinGoldEdge: paint('glaze', 0xd6961e, { variance: 0.035 }),
  toeAmber: paint('glaze', 0xf2a633, { variance: 0.03 }),
  webLime: paint('glaze', 0x4bc272, { variance: 0.035 }),
  bellyCream: paint('plaster', 0xdde8c8, { variance: 0.025 }),
  bellySage: paint('plaster', 0xbfd4ad, { variance: 0.03 }),
  lipDark: paint('glaze', 0x0e422e, { variance: 0.025 }),
  sacCore: 0xe6fff2,
  sacBright: 0x9ef5ce,
  sacEdge: 0x56d9a8,
  eyeIris: 0xf5cb2f,
  eyePupil: 0x14170c,
  eyeGlint: 0xfffce8,
});

const P_MOSS = Object.freeze({
  ...P_EMERALD,
  skinEmerald: paint('glaze', 0x247858, { variance: 0.04 }),
  skinJade: paint('glaze', 0x3b966a, { variance: 0.04 }),
  skinDeep: paint('glaze', 0x144738, { variance: 0.04 }),
  skinGoldSpot: paint('glaze', 0xf5a928, { variance: 0.03 }),
  toeAmber: paint('glaze', 0xeb8c24, { variance: 0.03 }),
  sacCore: 0xf0ffe0,
  sacBright: 0xbaf59c,
  sacEdge: 0x70cf78,
  eyeIris: 0xffb324,
});

const FROG_LIMITS = Object.freeze({
  torso: jointLimits('torso', true, { rx: [-0.26, 0.26], ry: [-0.22, 0.22], rz: [-0.14, 0.14], bend: 0.34 }),
  head: jointLimits('head', false, { rx: [-0.32, 0.32], ry: [-0.42, 0.42], rz: [-0.2, 0.2], bend: 0.56 }),
  vocal_sac: jointLimits('head', false, { rx: [-0.22, 0.22], ry: [-0.16, 0.16], rz: [-0.16, 0.16], bend: 0.3 }),
});

function attachFrogMotion(handle) {
  handle.animate = (t = 0, rawClip = 'idle', params = {}) => {
    if (handle.isDisposed?.()) return false;
    if (!Number.isFinite(t)) throw new RangeError('Non-finite animation time');
    const clip = String(rawClip || 'idle').toLowerCase();
    const actionT = Number.isFinite(params?.actionElapsed) ? params.actionElapsed : t;
    const isMove = clip === 'walk' || clip === 'run';
    const isCroak = clip === 'special' || clip === 'attack';
    const isSleep = clip === 'sleep';
    const freq = clip === 'run' ? 9.4 : isMove ? 5.6 : 2.1;

    for (const [name, joint] of Object.entries(handle.joints)) {
      const p = joint.position;
      const r = joint.rotation;
      const b = joint.pivotLocal;
      p.x = b.x; p.y = b.y; p.z = b.z;
      r.x = 0; r.y = 0; r.z = 0;

      if (name === 'root') continue;
      if (name === 'torso') {
        p.y = b.y + (isMove ? 0.042 * Math.abs(Math.sin(t * freq * 0.5)) : isCroak ? 0.015 * Math.sin(actionT * 5.0) : 0);
        r.x = isSleep ? 0.1 : isMove ? -0.22 * Math.sin(t * freq) : -0.04 * Math.sin(t * 2.5);
      } else if (name === 'head') {
        r.x = isSleep ? 0.12 : isCroak ? -0.18 * Math.abs(Math.sin(actionT * 4.5)) : -0.03 * Math.sin(t * 2.5);
        r.y = isMove ? 0 : 0.12 * Math.sin(t * 0.9);
      } else if (name === 'vocal_sac') {
        // Gentle luminous pulsing croak throat!
        const puff = isCroak ? Math.abs(Math.sin(actionT * 5.8)) : 0.5 + 0.5 * Math.sin(t * 2.8);
        p.z = b.z + puff * (isCroak ? 0.022 : 0.01);
        p.y = b.y - puff * (isCroak ? 0.014 : 0.006);
      } else if (name === 'leg_FL' || name === 'leg_FR') {
        if (isMove) r.x = 0.36 * Math.sin(t * freq);
        else r.x = isSleep ? 0.18 : 0;
      } else if (name === 'leg_BL' || name === 'leg_BR') {
        if (isMove) r.x = -0.52 * Math.sin(t * freq);
        else r.x = isSleep ? 0.16 : 0;
      }

      if (joint.object3D) {
        joint.object3D.rotation.set(r.x, r.y, r.z);
        joint.object3D.position.set(p.x, p.y, p.z);
      }
    }
    return true;
  };
}

export function buildMistfenJadeLanternFrogVisual(ctx = {}) {
  const form = ctx.look?.form || 'emerald_jade';
  const pal = form === 'willow_moss' ? P_MOSS : P_EMERALD;

  return buildAmbientCritterRig({
    id: ASSET_ID,
    voxelSizeMeters: VS,
    archetype: 'quadruped',
    ctx,
    motionProfile: MOTION_PROFILE,
    motionFit: null,
    availableActions: AVAILABLE_ACTIONS,
    limits: FROG_LIMITS,
    materialKeys: MATERIAL_KEYS,
    eyeSockets: EYE_SOCKETS,
    speciesTaxonomy: SPECIES_TAXONOMY,
    postComplete: attachFrogMotion,
    sculpt(part) {
      // 1. Squat glossy emerald-and-gold arched frog back + cream-sage belly (2 draws: glaze + skin_living)
      part('torso', 'root', [1, 8, -2], [-10, 3, -14], [11, 16, 10], 'glaze', ({ ellipsoid }) => {
        for (let z = -11; z <= 6; z += 1) {
          const t = (z + 11) / 17;
          const rx = 6.2 + Math.sin(t * Math.PI) * 2.15;
          const ry = 4.6 + Math.sin(t * Math.PI) * 1.1;
          const cy = 7.4 + t * 2.3;
          ellipsoid(0.5, cy, z, rx, ry, 1.35, (x, y, zz, nx, ny) => {
            const mx = x < 1 ? 1 - x : x;
            const n = hash3(mx, y, zz, 53);
            if (ny < -0.34) {
              return { color: ny < -0.6 ? pal.bellySage(mx, y, zz) : pal.bellyCream(mx, y, zz), mat: 'skin_living' };
            }
            // Golden dorsal ridge stripe and clustered smooth golden oval spots
            if (ny > 0.65 && Math.abs(nx) < 0.2) return pal.skinGoldSpot(mx, y, zz);
            const sx = Math.abs(nx) - 0.45;
            const isSpot = ny > 0.22 && (
              Math.hypot(sx, (zz + 6) * 0.16) < 0.19
              || Math.hypot(sx, (zz + 1) * 0.16) < 0.19
              || Math.hypot(sx, (zz - 4) * 0.18) < 0.17
            );
            if (isSpot) return pal.skinGoldSpot(mx, y, zz);
            if (ny > 0.08 && Math.abs(nx) > 0.72 && n > 0.55) return pal.skinGoldEdge(mx, y, zz);
            return ny > 0.42 ? pal.skinJade(mx, y, zz) : ny < 0 ? pal.skinDeep(mx, y, zz) : pal.skinEmerald(mx, y, zz);
          }, 'glaze');
        }
      });

      // 2. Broad smiling frog head, raised eye turrets & prominent front-mounted golden eyes (2 draws)
      part('head', 'torso', [1, 10, 4], [-12, 6, 0], [13, 22, 16], 'glaze', ({ ellipsoid, placeSymmetricEyePair }) => {
        ellipsoid(0.5, 11.4, 7.6, 8.2, 4.2, 5.6, (x, y, z, nx, ny) => {
          const mx = x < 1 ? 1 - x : x;
          const n = hash3(mx, y, z, 67);
          if (y === 10 && z >= 10 && Math.abs(nx) < 0.78) return pal.lipDark(mx, y, z);
          if (y === 11 && z >= 10.5 && Math.abs(nx) < 0.85) return pal.skinGoldEdge(mx, y, z);
          if (ny > 0.55 && Math.abs(nx) < 0.24 && n > 0.45) return pal.skinGoldSpot(mx, y, z);
          if (ny < -0.35) return pal.skinDeep(mx, y, z);
          return ny > 0.3 ? pal.skinJade(mx, y, z) : pal.skinEmerald(mx, y, z);
        }, 'glaze');

        // Raised twin cranial eye turrets sitting cleanly behind z = 10 eye plane!
        for (const s of [-1, 1]) {
          ellipsoid(0.5 + s * 5.0, 16.0, 7.0, 3.0, 3.3, 2.7, (x, y, z, _nx, ny) => (
            ny > 0.45 ? pal.skinJade(x, y, z) : pal.skinEmerald(x, y, z)
          ), 'glaze');
        }

        // Prominent bulging front-mounted golden `eye_cornea` eyes with horizontal slit pupils (4x4x2 even-aligned!)
        placeSymmetricEyePair({
          xInnerEven: 4,
          yEven: 16,
          zEven: 10,
          width: 4,
          height: 4,
          depth: 2,
          horizontalPupil: true,
          irisHex: pal.eyeIris,
          irisLightHex: 0xffe878,
          irisDarkHex: 0xc29313,
          pupilHex: pal.eyePupil,
          glintHex: pal.eyeGlint,
          socketBackHex: 0x125e3f,
          socketBackMat: 'glaze',
          mat: 'eye_cornea',
        });
      });

      // 3. Plump smooth glowing pale-jade throat vocal sac cleanly tucked beneath jaw (1 draw, zero chin Z-fighting!)
      part('vocal_sac', 'head', [1, 8, 8], [-6, 2, 4], [7, 12, 16], 'emissive_rune', ({ ellipsoid }) => {
        ellipsoid(0.5, 6.2, 9.6, 4.4, 2.5, 3.0, (_x, y, z) => {
          if (y <= 5.8 && z >= 9.6) return pal.sacCore;
          if (z >= 9.0 && y >= 4.8) return pal.sacBright;
          return pal.sacEdge;
        }, 'emissive_rune');
        // Overlap collar strictly inside throat core behind lip plane
        ellipsoid(0.5, 8.6, 6.6, 4.0, 2.0, 2.2, pal.sacEdge, 'emissive_rune');
      });

      // 4-5. Bowed emerald forelegs with large splayed webbed gripping toes & amber pads grounded at y = 0..1 (2 draws)
      for (const s of [-1, 1]) {
        const side = s < 0 ? 'L' : 'R';
        const sx = 0.5 + s * 6.4;
        const xLo = s < 0 ? -14 : 2;
        const xHi = s < 0 ? -1 : 15;
        part(`leg_F${side}`, 'torso', [Math.round(sx), 7, 2], [xLo, 0, -2], [xHi, 10, 12], 'glaze', ({ ellipsoid, rod }) => {
          rod(
            [
              [sx, 7.4, 2.6, 2.2, 2.2, 2.2],
              [sx + s * 2.2, 4.8, 4.0, 1.9, 1.9, 1.9],
              [sx + s * 1.4, 1.6, 6.2, 1.85, 1.35, 2.0],
            ],
            (x, y, z) => (y > 5 ? pal.skinJade(x, y, z) : pal.skinEmerald(x, y, z)),
            'glaze',
          );
          // Broad palm + 3 splayed webbed gripping tree-frog toes with bulbous amber pads!
          ellipsoid(sx + s * 1.4, 0.9, 6.8, 2.4, 1.15, 2.2, pal.webLime, 'glaze');
          for (const [dx, dz] of [[-2.0, 3.0], [0.0, 3.8], [2.2, 2.6]]) {
            const tx = sx + s * (1.4 + dx);
            rod(
              [
                [sx + s * 1.4, 0.8, 6.8, 1.0, 0.95, 1.0],
                [tx, 0.7, 6.8 + dz, 1.05, 0.95, 1.05],
              ],
              (x, y, z) => (z >= 6.8 + dz - 0.8 ? pal.toeAmber(x, y, z) : pal.webLime(x, y, z)),
              'glaze',
            );
          }
        });
      }

      // 6-7. Muscular folded crouching hind legs + oversized webbed fan toes grounded flat at y = 0..1 (2 draws)
      for (const s of [-1, 1]) {
        const side = s < 0 ? 'L' : 'R';
        const hx = 0.5 + s * 5.8;
        const xLo = s < 0 ? -16 : 2;
        const xHi = s < 0 ? -1 : 17;
        part(`leg_B${side}`, 'torso', [Math.round(hx), 7, -8], [xLo, 0, -16], [xHi, 12, 4], 'glaze', ({ ellipsoid, rod }) => {
          // Muscular wide-folded emerald jumping thigh
          rod(
            [
              [hx, 7.6, -7.8, 2.9, 3.0, 2.9],
              [hx + s * 3.8, 6.0, -4.6, 2.75, 2.8, 2.7],
              [hx + s * 4.4, 3.2, -12.2, 2.2, 2.2, 2.4],
              [hx + s * 5.0, 1.5, -5.8, 2.0, 1.35, 2.2],
            ],
            (x, y, z) => (
              y >= 6 ? pal.skinJade(x, y, z) : y >= 3 ? pal.skinEmerald(x, y, z) : pal.skinDeep(x, y, z)
            ),
            'glaze',
          );
          // Oversized splayed webbed fan foot with glowing amber sticky pads (2 vox thick at y = 0..1!)
          ellipsoid(hx + s * 5.2, 0.9, -4.4, 3.0, 1.15, 2.8, pal.webLime, 'glaze');
          for (const [dx, dz] of [[-1.6, 3.8], [0.8, 4.4], [3.2, 3.2]]) {
            const tx = hx + s * (5.2 + dx);
            rod(
              [
                [hx + s * 5.2, 0.8, -4.4, 1.05, 0.95, 1.05],
                [tx, 0.7, -4.4 + dz, 1.1, 0.95, 1.1],
              ],
              (x, y, z) => (z >= -4.4 + dz - 0.9 ? pal.toeAmber(x, y, z) : pal.webLime(x, y, z)),
              'glaze',
            );
          }
        });
      }
    },
  });
}

export const ASSET_ENTRY = buildAmbientCritterEntry({
  id: ASSET_ID,
  name: '雾沼翠灯蛙',
  nameEn: 'Mistfen Emerald Lantern-Frog',
  lore: '栖息于雾沼柳汀的油亮翡翠树蛙。碧绿背脊缀着细密金斑，硕大蹼趾紧扣湿石，薄荷玉色喉囊在夜雾中如提灯般一呼一吸。',
  biomeId: BIOME_ID,
  polityId: POLITY_ID,
  subBiomes: ['mistfen_willow_mire', 'whispering_forest'],
  climateTags: ['wetland', 'humid', 'temperate'],
  tier: 1,
  rarityTier: 2,
  rigCategory: 'quadruped',
  sizeTier: 'small_ambient',
  voxelSizeMeters: VS,
  bounds: Object.freeze({
    min: Object.freeze({ x: -0.24, y: 0, z: -0.224 }),
    max: Object.freeze({ x: 0.24, y: 0.32, z: 0.224 }),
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
      tag: 'mistfen_jade_lantern_frog_hitbox',
      bounds: Object.freeze({
        min: Object.freeze({ x: -0.26, y: 0, z: -0.24 }),
        max: Object.freeze({ x: 0.26, y: 0.34, z: 0.24 }),
      }),
    }),
  ]),
  sharedMaterialKeys: MATERIAL_KEYS,
  declaredPrimitives: 96,
  declaredVertices: 4600,
  declaredDrawCalls: 3,
  liveRigDrawCalls: 9,
  tags: ['fauna', 'ambient', 'critter', 'frog', 'amphibian', 'glowing', 'wetland', BIOME_ID],
  combatStats: {
    level: 1,
    maxHp: 12,
    ac: 11,
    speed: 10.5,
    abilities: { STR: 3, DEX: 14, CON: 9, INT: 2, WIS: 12, CHA: 13 },
    actions: ['lantern_croak', 'tongue_flick'],
    xpReward: 12,
  },
  sockets: Object.freeze([
    Object.freeze({ socketId: 'head', parentBoneId: 'head', position: Object.freeze({ x: 0, y: 0.08, z: 0.08 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
    Object.freeze({ socketId: 'lantern_sac', parentBoneId: 'vocal_sac', position: Object.freeze({ x: 0, y: -0.02, z: 0.06 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
  ]),
  motionProfile: MOTION_PROFILE,
  motionFit: null,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 4, lashHex: '#0e422e', eyelidHex: '#2fb36c' },
    mouth: { bone: 'head', lipHex: '#d6961e', backingHex: '#0e422e' },
    overlays: { eyeGlow01: 0.42, eyeGlowHex: '#9ef5ce' },
  },
  speciesTaxonomy: SPECIES_TAXONOMY,
  variantMatrix: VARIANT_MATRIX,
  iconRecipeCfg: { azimuthDeg: 32, elevationDeg: 22, primary: 'glaze', secondary: 'emissive_rune', fixed: 'eye_cornea' },
  buildVisual: buildMistfenJadeLanternFrogVisual,
});

export const buildVisual = ASSET_ENTRY.buildVisual;
export const build = ASSET_ENTRY.build;
export const buildAtomicBuffers = ASSET_ENTRY.buildAtomicBuffers;
export default ASSET_ENTRY;
