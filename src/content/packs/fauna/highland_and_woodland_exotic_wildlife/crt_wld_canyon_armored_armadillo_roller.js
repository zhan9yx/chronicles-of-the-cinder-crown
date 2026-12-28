/**
 * @file src/content/packs/fauna/highland_and_woodland_exotic_wildlife/crt_wld_canyon_armored_armadillo_roller.js
 * Canyon Armored Armadillo Roller (`crt_wld_canyon_armored_armadillo_roller`).
 * Sub-biome: `terracotta_canyon`, Polity: `commonwealth_copperanvil` (vs = 0.021m).
 *
 * Stout armored canyon giant armadillo (`quadruped`, 7 bones + root, 14 drawCalls):
 * - Low-slung rounded terracotta scapular and pelvic carapace shields (`scale`)
 *   joined across the mid-back by overlapping articulated carapace rib arches
 *   rimmed with gleaming burnished bronze banding (`brass`).
 * - Shielded forehead brow plate (`scale`), slender leathery dusty-tan snout with
 *   dark nostril pad, tall alert rabbit-like ears (`fur`), and crisp nocturnal
 *   dark-amber `eye_cornea` bead eyes surviving LOD1 identically.
 * - Heavily segmented tapered terracotta-and-bronze armored tail (`tail`) and
 *   stout muscular legs ending in oversized curved pale digging claws (`ashlar`)
 *   grounded flat at y = 0..1.
 */

import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import {
  buildExoticWildlifeEntry,
  buildExoticWildlifeRig,
  hash3,
} from './exoticWildlifeRigKit.js';

export const ASSET_ID = 'crt_wld_canyon_armored_armadillo_roller';
export const BIOME_ID = 'terracotta_canyon';
export const POLITY_ID = 'commonwealth_copperanvil';
export const VOXEL_SIZE_METERS = 0.021;
const VS = VOXEL_SIZE_METERS;

const MATERIAL_KEYS = Object.freeze(['scale', 'brass', 'fur', 'ashlar', 'eye_cornea']);

export const WILDLIFE_LINK = Object.freeze({
  assetId: ASSET_ID,
  subBiome: BIOME_ID,
  polity: POLITY_ID,
  belt: 'arid_canyon',
  rarityTier: 2,
  trophicRole: 'insectivore',
  activityCycle: 'nocturnal',
  climateTags: Object.freeze(['arid', 'canyon', 'warm']),
  subBiomes: Object.freeze([BIOME_ID, 'amber_canyon_badlands', 'red_mesa']),
});

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'cingulata_canyon_giant_armadillo',
  archetype: 'armored_burrowing_roller',
  intelligenceTier: 'Instinct',
  dignityTier: 'CanyonShellRoller',
});

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: true,
  nightGlow: 0.12,
  moodTint: Object.freeze([0.82, 0.52, 0.2]),
});

// Bone-local meter coordinates relative to head pivot [1, 11, 15]
export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.126, 0.021, 0.063]),
      max: Object.freeze([-0.084, 0.063, 0.147]),
    }),
    center: Object.freeze([-0.105, 0.042, 0.105]),
    facing: Object.freeze([-1, 0, 0]),
    voxelSize: VS,
    pupilShape: 'Round',
    irisHex: '#9e5d1f',
    eyelidHex: '#59382a',
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.084, 0.021, 0.063]),
      max: Object.freeze([0.126, 0.063, 0.147]),
    }),
    center: Object.freeze([0.105, 0.042, 0.105]),
    facing: Object.freeze([1, 0, 0]),
    voxelSize: VS,
    pupilShape: 'Round',
    irisHex: '#9e5d1f',
    eyelidHex: '#59382a',
    nocturnal: true,
  }),
]);

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'attack_charge',
  'graze',
  'special',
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
  attackStyle: 'horn_butt',
  intelligenceTier: 'Instinct',
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  idle: 'guard',
  strideHz: 2.05,
  sway: 0.028,
  lateral: 0.018,
  counter: 0.02,
  tailLag: 0.48,
  crestLag: 0.14,
  breathHz: 0.5,
  breath: 0.008,
  curiosity: 0.38,
  windup: 0.36,
  strike: 0.18,
  recovery: 0.36,
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    id: 'armadillo_terracotta_bronze',
    look: Object.freeze({ form: 'terracotta_bronze', biome: BIOME_ID }),
    summaryZh: '赤陶铜纹巨铠犰狳：陶红分节重甲镶古铜肋环，长兔耳革吻与厚实掘土利爪',
  }),
  Object.freeze({
    id: 'armadillo_obsidian_patina',
    look: Object.freeze({ form: 'obsidian_patina', biome: 'red_mesa' }),
    summaryZh: '玄岩青铜铠甲犰狳：烟褐玄武甲壳配亮铜包边肋带，浅砂革耳与骨白挖爪',
  }),
]);

const P_TERRACOTTA = Object.freeze({
  plateLit: paint('scale', 0xd67c4f, { variance: 0.045 }),
  plateMain: paint('scale', 0xb55933, { variance: 0.045 }),
  plateShade: paint('scale', 0x8a3b20, { variance: 0.045 }),
  seamDark: paint('scale', 0x4f2112, { variance: 0.035 }),
  bellyLeather: paint('scale', 0x997054, { variance: 0.04 }),
  bronzeLit: paint('metal', 0xe0aa4c, { variance: 0.035 }),
  bronzeMain: paint('metal', 0xbd8130, { variance: 0.04 }),
  bronzeDark: paint('metal', 0x7a4e18, { variance: 0.04 }),
  skinTan: paint('fur', 0xc99c7c, { variance: 0.04 }),
  skinShade: paint('fur', 0x996e54, { variance: 0.045 }),
  earInner: paint('fur', 0xdfb1a0, { variance: 0.03 }),
  noseDark: paint('plaster', 0x3b261e, { variance: 0.03 }),
  legBristle: paint('fur', 0x7d5740, { variance: 0.045 }),
  clawIvory: paint('ashlar', 0xd6cbb8, { variance: 0.035 }),
  clawShade: paint('ashlar', 0x8c8170, { variance: 0.04 }),
  clawTip: paint('ashlar', 0x423a32, { variance: 0.03 }),
  eyeIris: 0xa8601c,
  eyeLight: 0xe39c3e,
  eyeDark: 0x572b09,
  eyePupil: 0x120a05,
  eyeGlint: 0xfff8e2,
});

const P_OBSIDIAN = Object.freeze({
  ...P_TERRACOTTA,
  plateLit: paint('scale', 0x736966, { variance: 0.04 }),
  plateMain: paint('scale', 0x524947, { variance: 0.045 }),
  plateShade: paint('scale', 0x36302f, { variance: 0.045 }),
  seamDark: paint('scale', 0x1e1a1a, { variance: 0.035 }),
  bronzeLit: paint('metal', 0x74c2ad, { variance: 0.035 }),
  bronzeMain: paint('metal', 0x499482, { variance: 0.04 }),
  bronzeDark: paint('metal', 0x2b5c51, { variance: 0.04 }),
});

const ARMADILLO_LIMITS = Object.freeze({
  torso: jointLimits('torso', true, { rx: [-0.2, 0.2], ry: [-0.2, 0.2], rz: [-0.14, 0.14], bend: 0.3 }),
  head: jointLimits('head', false, { rx: [-0.36, 0.44], ry: [-0.42, 0.42], rz: [-0.2, 0.2], bend: 0.58 }),
  tail: jointLimits('tail', false, { rx: [-0.36, 0.36], ry: [-0.44, 0.44], rz: [-0.2, 0.2], bend: 0.56 }),
});

function attachArmadilloMotion(handle) {
  const baseAnimate = handle.animate?.bind(handle);
  handle.animate = (t = 0, rawClip = 'idle', params = {}) => {
    if (handle.isDisposed?.()) return false;
    if (!Number.isFinite(t)) throw new RangeError('Non-finite animation time');
    if (baseAnimate) baseAnimate(t, rawClip, params);
    const clip = String(rawClip || 'idle').toLowerCase();
    const actionT = Number.isFinite(params?.actionElapsed) ? params.actionElapsed : t;
    const head = handle.joints.head;
    const tail = handle.joints.tail;
    const torso = handle.joints.torso;
    if (clip === 'sleep' || clip === 'special') {
      // Defensive roller tuck posture
      if (torso) torso.rotation.x = 0.08 * Math.sin(actionT * 2.0);
      if (head) head.rotation.x = 0.38;
      if (tail) tail.rotation.x = -0.3;
    } else if (clip === 'graze') {
      if (torso) torso.rotation.x = 0;
      if (head) head.rotation.x = 0.3 + 0.05 * Math.sin(t * 3.2);
    } else if (clip === 'attack' || clip === 'attack_charge') {
      if (torso) torso.rotation.x = 0.12 * Math.sin(actionT * 6.0);
      if (head) head.rotation.x = 0.22 * Math.sin(actionT * 6.0);
    } else if (clip === 'idle' || clip === 'guard') {
      if (head) head.rotation.y = 0.16 * Math.sin(t * 1.1);
      if (tail) tail.rotation.y = 0.18 * Math.sin(t * 1.8);
    }
    torso?.object3D?.rotation?.set?.(torso.rotation.x, torso.rotation.y, torso.rotation.z);
    head?.object3D?.rotation?.set?.(head.rotation.x, head.rotation.y, head.rotation.z);
    tail?.object3D?.rotation?.set?.(tail.rotation.x, tail.rotation.y, tail.rotation.z);
    return true;
  };
}

function drawDiggingClaws(rod, xBase, zBase, pal, front) {
  // Heavy thick paw base grounded y = 0..2
  const clawSpread = front ? [-2.0, 0, 2.0] : [-1.6, 0, 1.6];
  const clawLen = front ? 4.4 : 3.4;
  for (const dx of clawSpread) {
    rod(
      [
        [xBase + dx * 0.45, 1.5, zBase + 1.4, 1.15, 1.25, 1.25],
        [xBase + dx * 0.8, 1.1, zBase + clawLen * 0.72, 1.0, 1.05, 1.05],
        [xBase + dx, 0.8, zBase + clawLen, 0.85, 0.9, 0.9],
      ],
      (_x, y, z, t) => {
        if (y === 0 || t > 0.78 || z >= zBase + clawLen - 0.4) return pal.clawTip;
        return t > 0.3 ? pal.clawIvory : pal.clawShade;
      },
      'ashlar',
    );
  }
}

export function buildCanyonArmoredArmadilloRollerVisual(ctx = {}) {
  const form = ctx.look?.form || 'terracotta_bronze';
  const pal = form === 'obsidian_patina' ? P_OBSIDIAN : P_TERRACOTTA;

  return buildExoticWildlifeRig({
    id: ASSET_ID,
    voxelSizeMeters: VS,
    archetype: 'quadruped',
    ctx,
    motionProfile: MOTION_PROFILE,
    motionFit: null,
    availableActions: AVAILABLE_ACTIONS,
    limits: ARMADILLO_LIMITS,
    materialKeys: MATERIAL_KEYS,
    eyeSockets: EYE_SOCKETS,
    speciesTaxonomy: SPECIES_TAXONOMY,
    postComplete: attachArmadilloMotion,
    sculpt(part) {
      // 1. Stout domed terracotta carapace with overlapping articulated BRONZE banded ribs (2 draws: scale, brass)
      part('torso', 'root', [1, 13, 0], [-14, 4, -22], [15, 28, 20], 'scale', ({ ellipsoid }) => {
        for (let z = -18; z <= 16; z += 1) {
          const zn = (z + 1) / 17.5;
          const arch = Math.sqrt(Math.max(0.18, 1.0 - zn * zn * 0.86));
          const halfX = 11.4 * arch;
          const topH = 12.2 * arch;
          const cy = 11.0;
          // 6 articulated mid-body bronze carapace bands spanning z = -7..5
          const isMidZone = z >= -8 && z <= 6;
          const bandPhase = ((z + 8) % 3 + 3) % 3;
          const isRaisedBronzeRib = isMidZone && bandPhase === 1;
          const isBandSeam = isMidZone && bandPhase === 0;
          const isShieldEdge = z === -9 || z === 7 || z === 15 || z === -17;

          ellipsoid(0.5, cy, z, halfX + (isRaisedBronzeRib ? 0.5 : 0), topH + (isRaisedBronzeRib ? 0.5 : 0), 1.25, (x, y, zz, nx, ny) => {
            const mx = Math.abs(x - 0.5);
            // Flatten underbelly cleanly at y >= 6.5 so legs stand visibly beneath the armored skirt
            if (y < 6.4) return null;
            if (y <= 8.2 && ny < -0.25) {
              // Solid armored bronze rim along bottom scalloped carapace skirt
              if (mx >= halfX * 0.8) {
                return { color: pal.bronzeMain(mx, y, zz), mat: 'brass' };
              }
              return { color: pal.bellyLeather(mx, y, zz), mat: 'scale' };
            }
            if (isRaisedBronzeRib && y >= 8.2) {
              return { color: ny > 0.48 ? pal.bronzeLit(mx, y, zz) : pal.bronzeMain(mx, y, zz), mat: 'brass' };
            }
            if (isShieldEdge && y >= 9.0 && (Math.abs(nx) > 0.68 || ny > 0.58)) {
              return { color: pal.bronzeDark(mx, y, zz), mat: 'brass' };
            }
            if (isBandSeam) {
              return { color: pal.seamDark(mx, y, zz), mat: 'scale' };
            }
            // Structured coursed osteoderm rows across scapular & pelvic shields (zero confetti noise)
            const row = Math.floor(zz / 2);
            const tile = (Math.floor(y / 2) + (row & 1)) % 2 === 0;
            if (ny > 0.62) return { color: tile ? pal.plateLit(mx, y, zz) : pal.plateMain(mx, y, zz), mat: 'scale' };
            if (ny < 0.08) return { color: pal.plateShade(mx, y, zz), mat: 'scale' };
            return { color: tile ? pal.plateMain(mx, y, zz) : pal.plateLit(mx, y, zz), mat: 'scale' };
          }, 'scale');
        }
      });

      // 2. Armored brow cap, slender leathery snout, tall rabbit ears & dark-amber bead eyes (3 draws: scale, fur, eye_cornea)
      part('head', 'torso', [1, 11, 15], [-10, 4, 10], [11, 28, 34], 'fur', ({ ellipsoid, rod, placeSymmetricLateralEyePair }) => {
        // Thick muscular neck base tucked under scapular shield
        ellipsoid(0.5, 11.4, 16.4, 5.4, 4.4, 4.0, (x, y, z) => (
          y >= 12.2 ? { color: pal.plateMain(x, y, z), mat: 'scale' } : { color: pal.skinShade(x, y, z), mat: 'fur' }
        ), 'fur');

        // Rounded head dome with armored cheek/forehead width meeting eye plane at x=4..5
        ellipsoid(0.5, 12.2, 20.4, 4.8, 4.0, 4.4, (x, y, z, _nx, ny) => {
          const mx = Math.abs(x - 0.5);
          if (ny >= 0.35 && y >= 13.0) {
            return { color: hash3(mx, y, z) > 0.5 ? pal.plateLit(mx, y, z) : pal.plateMain(mx, y, z), mat: 'scale' };
          }
          return { color: pal.skinTan(mx, y, z), mat: 'fur' };
        }, 'fur');

        // Tapered cephalic terracotta brow shield sweeping forward along snout bridge
        rod(
          [
            [0.5, 14.8, 18.0, 3.8, 2.0, 2.6],
            [0.5, 13.6, 22.8, 2.8, 1.5, 2.2],
            [0.5, 11.6, 26.8, 1.8, 1.15, 1.6],
          ],
          (x, y, z, t) => (t > 0.72 || Math.abs(x - 0.5) < 1.2 ? pal.plateLit(x, y, z) : pal.plateMain(x, y, z)),
          'scale',
        );

        // Long cute leathery armadillo snout & clean symmetric dark nose pad
        rod(
          [
            [0.5, 11.0, 22.8, 3.0, 2.5, 2.8],
            [0.5, 10.2, 27.2, 2.1, 1.9, 2.2],
            [0.5, 9.6, 30.8, 1.55, 1.45, 1.6],
          ],
          (x, y, z, t) => (t > 0.8 || z >= 31.2 ? pal.noseDark(x, y, z) : pal.skinTan(x, y, z)),
          'fur',
        );

        // Tall teardrop-rounded alert rabbit ears leaning slightly outward & back (`fur`, 2+ vox thick)
        for (const s of [-1, 1]) {
          rod(
            [
              [0.5 + s * 3.0, 14.8, 18.4, 1.55, 1.45, 1.3],
              [0.5 + s * 4.8, 18.8, 17.6, 1.85, 1.95, 1.25],
              [0.5 + s * 5.8, 22.2, 16.9, 1.5, 1.65, 1.1],
              [0.5 + s * 6.0, 23.6, 16.6, 1.05, 1.1, 0.95],
            ],
            (_x, _y, z, t) => (
              z >= 17.6 && t > 0.16 && t < 0.74 ? pal.earInner : pal.skinTan
            ),
            'fur',
          );
        }

        // Bright nocturnal dark-amber `eye_cornea` lateral bead eyes (`cx=0.5`, even-aligned!)
        placeSymmetricLateralEyePair({
          xInnerEven: 4,
          yEven: 12,
          zEven: 18,
          width: 4,
          height: 2,
          depth: 2,
          irisHex: pal.eyeIris,
          irisLightHex: pal.eyeLight,
          irisDarkHex: pal.eyeDark,
          pupilHex: pal.eyePupil,
          glintHex: pal.eyeGlint,
          socketBackHex: 0x422a1e,
          socketBackMat: 'fur',
          mat: 'eye_cornea',
        });
      });

      // 3. Tapered segmented armored tail with alternating terracotta & dark crevice rings (1 draw: scale)
      part('tail', 'torso', [1, 9, -17], [-6, 2, -38], [7, 15, -12], 'scale', ({ rod }) => {
        rod(
          [
            [0.5, 9.8, -16.2, 3.8, 3.4, 3.4],
            [0.5, 8.2, -21.8, 3.0, 2.7, 2.8],
            [0.5, 6.4, -27.4, 2.2, 2.0, 2.2],
            [0.5, 5.0, -32.2, 1.45, 1.4, 1.6],
            [0.5, 4.4, -35.0, 1.05, 1.0, 1.2],
          ],
          (x, y, z) => {
            const ring = Math.floor(Math.abs(z)) % 3;
            if (ring === 0) return pal.seamDark(x, y, z);
            if (ring === 1) return pal.plateLit(x, y, z);
            return pal.plateMain(x, y, z);
          },
          'scale',
        );
      });

      // 4-7. Short stout bristled legs & heavy pale curved digging claws grounded flat at y = 0..1 (2 draws each)
      for (const s of [-1, 1]) {
        const side = s < 0 ? 'L' : 'R';
        for (const [front, zBase] of [[true, 9], [false, -11]]) {
          const tag = (front ? 'F' : 'B') + side;
          const xHip = 0.5 + s * 6.5; // +7.0 (R) and -6.0 (L)
          const pX = Math.round(xHip);
          part(`leg_${tag}`, 'torso', [pX, 8, zBase], [pX - 5, 0, zBase - 5], [pX + 5, 14, zBase + 8], 'fur', ({ rod, ellipsoid }) => {
            // Muscular armored forearm/thigh tucked tightly beneath carapace skirt
            ellipsoid(xHip, 7.6, zBase, 3.0, 3.6, 3.2, pal.legBristle, 'fur');
            rod(
              [
                [xHip, 7.4, zBase, 2.5, 2.4, 2.5],
                [xHip, 2.4, zBase + 0.8, 2.3, 2.2, 2.4],
              ],
              (x, y, z) => (y <= 3.0 ? pal.skinShade(x, y, z) : pal.legBristle(x, y, z)),
              'fur',
            );
            // Solid broad grounded paw pad
            ellipsoid(xHip, 1.3, zBase + 1.2, 2.8, 1.4, 2.4, pal.skinShade, 'fur');
            // Oversized curved pale canyon digging claws (`ashlar`)
            drawDiggingClaws(rod, xHip, zBase, pal, front);
          });
        }
      }
    },
  });
}

export const ASSET_ENTRY = buildExoticWildlifeEntry({
  id: ASSET_ID,
  name: '赤陶铜环重甲犰狳',
  nameEn: 'Canyon Armored Armadillo Roller',
  lore: '栖息于铜砧联邦赤陶峡谷地带的夜间穴居巨铠犰狳。厚重陶红背甲由多道古铜肋环分节连接，遇敌时可低首卷尾收拢成甲球，长兔耳敏锐听声，粗壮前爪擅长挖掘沙岩蚁穴。',
  biomeId: BIOME_ID,
  polityId: POLITY_ID,
  subBiomes: [BIOME_ID, 'amber_canyon_badlands', 'red_mesa'],
  tier: 2,
  rarityTier: 2,
  rigCategory: 'quadruped',
  sizeTier: 'stout_armored_burrower',
  voxelSizeMeters: VS,
  bounds: Object.freeze({
    min: Object.freeze({ x: -0.252, y: 0, z: -0.714 }),
    max: Object.freeze({ x: 0.252, y: 0.525, z: 0.714 }),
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
      tag: 'canyon_armored_armadillo_roller_hitbox',
      bounds: Object.freeze({
        min: Object.freeze({ x: -0.252, y: 0, z: -0.714 }),
        max: Object.freeze({ x: 0.252, y: 0.525, z: 0.714 }),
      }),
    }),
  ]),
  sharedMaterialKeys: MATERIAL_KEYS,
  declaredPrimitives: 112,
  declaredVertices: 5400,
  declaredDrawCalls: 3,
  liveRigDrawCalls: 14,
  tags: ['fauna', 'wildlife', 'armadillo', 'armored', 'burrower', 'insectivore', 'nocturnal', BIOME_ID, POLITY_ID],
  combatStats: {
    level: 3,
    maxHp: 52,
    ac: 16,
    speed: 11.5,
    abilities: { STR: 14, DEX: 10, CON: 16, INT: 2, WIS: 12, CHA: 8 },
    actions: ['horn_butt', 'shell_curl'],
    xpReward: 150,
  },
  sockets: Object.freeze([
    Object.freeze({ socketId: 'head', parentBoneId: 'head', position: Object.freeze({ x: 0, y: 0.1, z: 0.2 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
    Object.freeze({ socketId: 'back', parentBoneId: 'torso', position: Object.freeze({ x: 0, y: 0.24, z: -0.02 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
  ]),
  motionProfile: MOTION_PROFILE,
  motionFit: null,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#422a1e', eyelidHex: '#8a3b20' },
    mouth: { bone: 'head', lipHex: '#3b261e', backingHex: '#1e1410' },
    overlays: { eyeGlow01: 0.12, eyeGlowHex: '#a8601c' },
  },
  speciesTaxonomy: SPECIES_TAXONOMY,
  variantMatrix: VARIANT_MATRIX,
  wildlifeLink: WILDLIFE_LINK,
  iconRecipeCfg: { azimuthDeg: 36, elevationDeg: 22, primary: 'scale', secondary: 'brass', fixed: 'ashlar' },
  buildVisual: buildCanyonArmoredArmadilloRollerVisual,
});

export const buildVisual = ASSET_ENTRY.buildVisual;
export const build = ASSET_ENTRY.build;
export const buildAtomicBuffers = ASSET_ENTRY.buildAtomicBuffers;
export default ASSET_ENTRY;
