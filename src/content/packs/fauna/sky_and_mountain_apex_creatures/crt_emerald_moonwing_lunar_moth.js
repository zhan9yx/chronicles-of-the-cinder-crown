/**
 * @file src/content/packs/fauna/sky_and_mountain_apex_creatures/crt_emerald_moonwing_lunar_moth.js
 * Emerald Moonwing Lunar Moth (`crt_emerald_moonwing_lunar_moth`).
 * Biome: `whispering_forest` (vs = 0.028m).
 *
 * Giant mystical woodland silk-moth guardian (`winged_drake`, 9 solid bones + root, 14 drawCalls):
 * - Plump velvety ivory-cream thorax (`torso`, `fur`) with soft sage-jade mantle
 *   ruffs, plus a gracefully tapered indigo-ringed moth abdomen (`tail`) bearing
 *   glowing pale-emerald lunar markings (`emissive_rune`).
 * - Rounded moth head centered on `cx = 0.5` (`pivot[0] = 1`) adorned with lush
 *   plumed fern-like bipectinate antennae, a delicate moon-crescent forehead
 *   glyph (`emissive_rune`), and large symmetric `4x4x2` nocturnal jade-silver
 *   `eye_cornea` eyes.
 * - Broad scalloped pale-jade and deep woodland-indigo silk forewings and
 *   swallowtail hindwings (`wing_L`, `wing_R`, `silk`) pierced front-and-back
 *   by symmetrical glowing crescent moon-eyespot runes (`emissive_rune`) and
 *   trailing graceful luna-moth ribbon tails.
 * - Four tucked indigo-chitin perched tarsus legs (`leg_FL`, `leg_FR`, `leg_BL`,
 *   `leg_BR`, `scale`) grounded cleanly at `y = 0..1`.
 */

import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import {
  buildSkyApexEntry,
  buildSkyApexRig,
  buildSymmetricEyeSockets,
  hash3,
} from './skyApexRigKit.js';

export const ASSET_ID = 'crt_emerald_moonwing_lunar_moth';
export const BIOME_ID = 'whispering_forest';
export const POLITY_ID = 'concord_emerald_bough';
export const VOXEL_SIZE_METERS = 0.028;
const VS = VOXEL_SIZE_METERS;

const MATERIAL_KEYS = Object.freeze(['silk', 'fur', 'scale', 'emissive_rune', 'eye_cornea']);
const HEAD_PIVOT = Object.freeze([1, 35, 9]);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'fey_lunar_silk_moth',
  archetype: 'giant_silk_moth',
  intelligenceTier: 'Medium',
  dignityTier: 'WoodlandMoonGuardian',
});

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: true,
  nightGlow: 0.76,
  moodTint: Object.freeze([0.42, 0.96, 0.78]),
});

export const EYE_SOCKETS = buildSymmetricEyeSockets({
  headPivot: HEAD_PIVOT,
  voxelSize: VS,
  xInnerEven: 4,
  yEven: 36,
  zEven: 16,
  width: 4,
  height: 4,
  depth: 2,
  pupilShape: 'Round',
  irisHex: '#3ce0b0',
  eyelidHex: '#253359',
  nocturnal: true,
});

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'fly_flap',
  'fly_glide',
  'takeoff',
  'land',
  'attack',
  'attack_wing_gust',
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
  attackStyle: 'raptor_talon_dive',
  intelligenceTier: 'Medium',
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  idle: 'guard',
  strideHz: 1.35,
  sway: 0.03,
  lateral: 0.02,
  counter: 0.03,
  tailLag: 0.7,
  wingLag: 0.58,
  crestLag: 0.42,
  breathHz: 0.48,
  breath: 0.018,
  curiosity: 0.38,
  windup: 0.32,
  strike: 0.16,
  recovery: 0.4,
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    id: 'lunar_moth_jade_indigo',
    look: Object.freeze({ form: 'jade_indigo', biome: BIOME_ID }),
    summaryZh: '月翠灵蛾：淡玉靛蓝扇贝丝翼、对称月牙光斑符纹、羽蕨触角与象牙绒胸',
  }),
  Object.freeze({
    id: 'lunar_moth_celadon_plum',
    look: Object.freeze({ form: 'celadon_plum', biome: 'fey_grove' }),
    summaryZh: '霁青绛紫月蛾：青瓷暮紫丝绸宽翼、星银弦月眼斑、珍珠绒躯与幽兰羽须',
  }),
]);

const P_JADE = Object.freeze({
  silkJadePale: paint('silk', 0xc2f0da, { variance: 0.03 }),
  silkJadeMid: paint('silk', 0x76cca6, { variance: 0.04 }),
  silkJadeDeep: paint('silk', 0x3b8c74, { variance: 0.045 }),
  silkIndigo: paint('silk', 0x2a366b, { variance: 0.045 }),
  silkIndigoDark: paint('silk', 0x192045, { variance: 0.04 }),
  silkVein: paint('silk', 0xe8f5ee, { variance: 0.025 }),
  furIvory: paint('fur', 0xf2f0e6, { variance: 0.03 }),
  furCream: paint('fur', 0xdcdcd0, { variance: 0.035 }),
  furSage: paint('fur', 0x99bfa8, { variance: 0.04 }),
  furIndigo: paint('fur', 0x2f3b6e, { variance: 0.04 }),
  chitinLeg: paint('ashlar', 0x262f54, { variance: 0.04 }),
  chitinPad: paint('ashlar', 0x4b6380, { variance: 0.04 }),
  moonCore: 0xf2fffb,
  moonBright: 0x78ffe0,
  moonAqua: 0x34c7bd,
  eyeIris: 0x3ce0b0,
  eyeLight: 0x9cffde,
  eyeDark: 0x196b63,
  eyePupil: 0x0f162e,
  eyeGlint: 0xf5fffc,
  socketBack: 0x1d254a,
});

const P_CELADON = Object.freeze({
  ...P_JADE,
  silkJadePale: paint('silk', 0xd4eaf7, { variance: 0.03 }),
  silkJadeMid: paint('silk', 0x86b9e0, { variance: 0.04 }),
  silkJadeDeep: paint('silk', 0x4a75ab, { variance: 0.045 }),
  silkIndigo: paint('silk', 0x4b2f6e, { variance: 0.045 }),
  silkIndigoDark: paint('silk', 0x2a1842, { variance: 0.04 }),
  furSage: paint('fur', 0xb3a6cf, { variance: 0.04 }),
  furIndigo: paint('fur', 0x4f3570, { variance: 0.04 }),
  chitinLeg: paint('ashlar', 0x3a2554, { variance: 0.04 }),
  moonBright: 0xc2b8ff,
  moonAqua: 0x7b78e8,
  eyeIris: 0x8aa8ff,
  eyeLight: 0xd9e4ff,
});

const MOTH_LIMITS = Object.freeze({
  torso: jointLimits('torso', true, { rx: [-0.22, 0.22], ry: [-0.26, 0.26], rz: [-0.14, 0.14], bend: 0.34 }),
  head: jointLimits('head', false, { rx: [-0.38, 0.38], ry: [-0.56, 0.56], rz: [-0.24, 0.24], bend: 0.7 }),
  wing_L: jointLimits('wing', false, { rx: [-0.48, 0.48], ry: [-0.4, 0.4], rz: [-0.88, 0.68], bend: 0.94 }),
  wing_R: jointLimits('wing', false, { rx: [-0.48, 0.48], ry: [-0.4, 0.4], rz: [-0.68, 0.88], bend: 0.94 }),
  tail: jointLimits('tail', false, { rx: [-0.36, 0.36], ry: [-0.38, 0.38], rz: [-0.18, 0.18], bend: 0.52 }),
});

function drawLunarMothWing(helpers, s, pal) {
  const { point, rod } = helpers;
  const xOf = (u) => 0.5 + s * u;

  // 1. Broad sweeping scalloped forewing (`u = 5..56`, arched high with velvet-indigo rim & moon-eyespot)
  const fEyeU = 34.0;
  const fEyeY = 44.0;
  for (let u = 5; u <= 56; u += 1) {
    const ut = (u - 5) / 51;
    // Swept butterfly-moth costal arch peaking dramatically near outer-upper corner
    const yTop = 32.0 + Math.sin(Math.pow(ut, 0.72) * Math.PI * 0.72) * 32.0;
    const scallop = ut > 0.25 ? Math.sin(ut * Math.PI * 5.0) * 1.8 : 0;
    const yBot = 25.0 - Math.sin(ut * Math.PI) * 3.5 + ut * 12.0 + scallop;
    const yMin = Math.floor(yBot);
    const yMax = Math.ceil(yTop);
    for (let y = yMin; y <= yMax; y += 1) {
      const vt = (y - yBot) / Math.max(1, yMax - yMin);
      const zPlane = -1.5 + Math.sin(ut * Math.PI * 0.85) * 4.5 - ut * 8.5 + (1 - vt) * 1.6;
      const distTop = yMax - y;
      const distBot = y - yMin;
      const distEdge = Math.min(distTop, distBot, Math.max(0, 56 - u));
      const dEye = Math.hypot(u - fEyeU, y - fEyeY);
      const dCut = Math.hypot(u - (fEyeU + 2.4), y - (fEyeY + 1.5));
      const isCrescent = dEye <= 5.4 && dCut >= 3.2;
      const isInnerCore = dEye <= 4.0 && dCut >= 3.9;
      const isEyeRing = dEye <= 7.8 && !isCrescent;
      const isVein = Math.abs(Math.sin((y - 28 - ut * 12) * 0.48)) > 0.94;

      let col;
      let mat = 'silk';
      if (isCrescent) {
        col = isInnerCore ? pal.moonCore : pal.moonBright;
        mat = 'emissive_rune';
      } else if (isEyeRing) {
        col = dEye < 6.4 ? pal.silkIndigoDark(u, y, zPlane) : pal.silkIndigo(u, y, zPlane);
      } else if (distEdge <= 3.2 || ut > 0.88) {
        col = distEdge <= 1.4 ? pal.silkIndigoDark(u, y, zPlane) : pal.silkIndigo(u, y, zPlane);
      } else if (isVein && distEdge > 4.0) {
        col = pal.silkVein(u, y, zPlane);
      } else if (ut > 0.65 || vt < 0.28) {
        col = pal.silkJadeDeep(u, y, zPlane);
      } else if (ut > 0.25) {
        col = pal.silkJadeMid(u, y, zPlane);
      } else {
        col = pal.silkJadePale(u, y, zPlane);
      }

      // 2-3 vox thick solid silk wing visible vividly front & back (plus LOD1 survival!)
      for (let dz = -1; dz <= 1; dz += 1) {
        point(xOf(u), y, zPlane + dz, col, mat);
      }
    }
  }

  // 2. Broad scalloped lower hindwing attached solidly along forewing base (`u = 5..36`)
  const hEyeU = 22.0;
  const hEyeY = 20.0;
  for (let u = 5; u <= 36; u += 1) {
    const ut = (u - 5) / 31;
    const yTop = 28.5 + ut * 4.0;
    const scallop = Math.sin(ut * Math.PI * 4.0) * 1.4;
    const yBot = 13.5 - Math.sin(ut * Math.PI) * 3.5 + scallop;
    for (let y = Math.floor(yBot); y <= Math.ceil(yTop); y += 1) {
      const zPlane = -2.2 - ut * 3.5 + (28 - y) * 0.12;
      const distEdge = Math.min(y - Math.floor(yBot), 36 - u);
      const dEye = Math.hypot(u - hEyeU, y - hEyeY);
      let col;
      let mat = 'silk';
      if (dEye <= 3.0) {
        col = dEye <= 1.5 ? pal.moonCore : pal.moonAqua;
        mat = 'emissive_rune';
      } else if (dEye <= 4.6) {
        col = pal.silkIndigoDark(u, y, zPlane);
      } else if (distEdge <= 2.4) {
        col = pal.silkIndigo(u, y, zPlane);
      } else if (ut > 0.55) {
        col = pal.silkJadeMid(u, y, zPlane);
      } else {
        col = pal.silkJadePale(u, y, zPlane);
      }
      for (let dz = -1; dz <= 1; dz += 1) {
        point(xOf(u), y, zPlane + dz, col, mat);
      }
    }
  }

  // 3. Signature graceful curved swallowtail luna-moth ribbon flowing downward/back
  rod(
    [
      [xOf(16.0), 15.0, -3.0, 2.5, 2.0, 1.8],
      [xOf(19.5), 9.5, -9.5, 2.0, 1.7, 1.6],
      [xOf(22.5), 6.2, -17.5, 1.7, 1.5, 1.45],
      [xOf(24.5), 7.8, -24.5, 1.55, 1.4, 1.4],
    ],
    (x, y, z, t) => {
      if (t > 0.74) return { color: t > 0.88 ? pal.moonCore : pal.moonBright, mat: 'emissive_rune' };
      if (t > 0.45) return pal.silkIndigo(x, y, z);
      return pal.silkJadeMid(x, y, z);
    },
    'silk',
  );

  // Subtle glowing lunar dew dots trimming outer forewing scalloped margin (attached inside rim)
  for (const [du, dy] of [[48, 56], [51, 48], [49, 39]]) {
    const dut = (du - 5) / 51;
    const dz = -1.5 + Math.sin(dut * Math.PI * 0.85) * 4.5 - dut * 8.5 + 0.8;
    rod(
      [
        [xOf(du), dy, dz + 0.6, 1.45],
        [xOf(du + 0.4), dy, dz - 0.6, 1.4],
      ],
      pal.moonBright,
      'emissive_rune',
    );
  }
}

function attachMothMotion(handle) {
  handle.animate = (t = 0, rawClip = 'idle', params = {}) => {
    if (handle.isDisposed?.()) return false;
    if (!Number.isFinite(t)) throw new RangeError('Non-finite animation time');
    const clip = String(rawClip || 'idle').toLowerCase();
    const actionT = Number.isFinite(params?.actionElapsed) ? params.actionElapsed : t;
    const isFlight = clip === 'fly_flap' || clip === 'fly_glide' || clip === 'takeoff' || clip === 'attack_wing_gust';
    const isFlap = clip === 'fly_flap' || clip === 'takeoff' || clip === 'attack_wing_gust';
    const isMove = clip === 'walk';
    const isSleep = clip === 'sleep';
    const breath = Math.sin(t * 1.9);

    for (const [name, joint] of Object.entries(handle.joints)) {
      const p = joint.position;
      const r = joint.rotation;
      const b = joint.pivotLocal;
      p.x = b.x; p.y = b.y; p.z = b.z;
      r.x = 0; r.y = 0; r.z = 0;
      const side = name.endsWith('_L') ? -1 : 1;

      if (name === 'root') continue;
      if (name === 'torso') {
        if (isFlap) {
          p.y = b.y + VS * 2.2 * Math.sin(t * 4.8 - 0.4);
          r.x = -0.12;
        } else if (clip === 'fly_glide') {
          p.y = b.y + VS * 1.1 * Math.sin(t * 1.6);
          r.x = 0.06;
        } else if (isMove) {
          p.y = b.y + VS * 0.5 * Math.abs(Math.sin(t * 4.2));
        } else if (isSleep) {
          p.y = b.y - VS * 2.5;
          r.x = 0.14;
        } else if (clip === 'death') {
          const e = Math.min(1, Math.max(0, actionT / 0.9));
          r.x = -0.58 * e;
          p.y = b.y - VS * 8 * e;
        } else {
          r.x = 0.02 * breath;
        }
      } else if (name === 'head') {
        if (clip === 'preen') {
          r.y = -0.46 + 0.10 * Math.sin(t * 3.1);
          r.x = 0.34 + 0.12 * Math.sin(t * 7.0);
          r.z = -0.12;
        } else if (clip === 'special' || clip === 'attack') {
          r.x = -0.18 * Math.sin(actionT * 4.5);
          r.y = 0.16 * Math.sin(actionT * 2.8);
        } else if (isSleep) {
          r.x = 0.25;
        } else {
          r.y = 0.14 * Math.sin(t * 1.1);
          r.z = 0.05 * Math.cos(t * 0.9);
        }
      } else if (name === 'wing_L' || name === 'wing_R') {
        if (clip === 'preen') {
          const groom = Math.sin(t * 3.1);
          if (name === 'wing_L') {
            r.z = 0.54 + 0.14 * groom;
            r.x = 0.12;
          } else {
            r.z = -0.22 - 0.06 * breath;
          }
        } else {
          const wave = isFlap
            ? Math.sin(t * 4.8) * 0.56
            : clip === 'fly_glide'
              ? Math.sin(t * 1.8) * 0.09
              : clip === 'special'
                ? Math.sin(actionT * 4.2) * 0.28
                : Math.sin(t * 1.7) * 0.08;
          const spread = isSleep ? -0.45 : isFlight ? 0.12 : 0.05;
          r.z = -side * (spread + wave);
        }
      } else if (name === 'tail') {
        r.x = isFlap ? 0.12 * Math.sin(t * 4.8 - 0.6) : 0.05 * breath;
        r.y = 0.08 * Math.sin(t * 1.3);
      } else if (name.startsWith('leg_')) {
        if (isFlight) r.x = 0.42;
        else if (isMove) {
          const phase = name === 'leg_FL' || name === 'leg_BR' ? 0 : Math.PI;
          r.x = 0.2 * Math.sin(t * 4.2 + phase);
        }
      }

      if (joint.object3D) {
        joint.object3D.rotation.set(r.x, r.y, r.z);
        joint.object3D.position.set(p.x, p.y, p.z);
      }
    }
    return true;
  };
}

export function buildEmeraldMoonwingLunarMothVisual(ctx = {}) {
  const form = ctx.look?.form || 'jade_indigo';
  const pal = form === 'celadon_plum' ? P_CELADON : P_JADE;

  return buildSkyApexRig({
    id: ASSET_ID,
    voxelSizeMeters: VS,
    archetype: 'winged_drake',
    ctx,
    motionProfile: MOTION_PROFILE,
    motionFit: null,
    availableActions: AVAILABLE_ACTIONS,
    limits: MOTH_LIMITS,
    materialKeys: MATERIAL_KEYS,
    eyeSockets: EYE_SOCKETS,
    speciesTaxonomy: SPECIES_TAXONOMY,
    postComplete: attachMothMotion,
    sculpt(part) {
      // 1. Plump velvety ivory thorax & soft sage mantle ruff (1 draw: fur)
      part('torso', 'root', [1, 22, 0], [-14, 10, -16], [15, 38, 16], 'fur', ({ ellipsoid, rod }) => {
        for (let i = 0; i <= 20; i += 1) {
          const t = i / 20;
          const cy = 17.0 + t * 16.0;
          const cz = -7.0 + t * 16.0;
          const rx = 6.8 + Math.sin(t * Math.PI) * 3.4;
          const ry = 6.2 + Math.sin(t * Math.PI) * 2.6;
          const rz = 6.6 + Math.sin(t * Math.PI) * 2.8;
          ellipsoid(0.5, cy, cz, rx, ry, rz, (x, y, z, nx, ny) => {
            const mx = x < 1 ? 1 - x : x;
            const n = hash3(mx, y, z);
            if (ny > 0.42) return n > 0.45 ? pal.furSage(mx, y, z) : pal.furIvory(mx, y, z);
            if (ny < -0.35) return pal.furCream(mx, y, z);
            return n > 0.5 ? pal.furIvory(mx, y, z) : pal.furCream(mx, y, z);
          }, 'fur');
        }
        // Fluffy silken ivory dorsal collar tuft behind head
        ellipsoid(0.5, 31.8, 7.2, 9.2, 4.6, 5.8, (x, y, z, nx, ny) => (
          Math.sin(Math.atan2(ny, nx) * 8.0) > 0.15 ? pal.furIvory(x, y, z) : pal.furSage(x, y, z)
        ), 'fur');
        // Plush upper leg tufts overlapping leg hip pivots cleanly
        for (const s of [-1, 1]) {
          for (const [fy, fz] of [[15.5, 7.0], [13.5, -5.0]]) {
            rod(
              [
                [0.5 + s * 6.0, fy + 2.5, fz, 2.8],
                [0.5 + s * 7.2, fy - 2.0, fz, 2.2],
              ],
              pal.furCream,
              'fur',
            );
          }
        }
      });

      // 2. Velvety moth head, fern-like plumed antennae, forehead moon glyph & nocturnal compound eyes (3 draws)
      part('head', 'torso', [1, 35, 9], [-24, 30, 0], [25, 58, 22], 'fur', ({ ellipsoid, rod, placeSymmetricEyePair }) => {
        ellipsoid(0.5, 36.8, 12.2, 7.2, 5.6, 5.8, (x, y, z, nx, ny) => {
          const mx = x < 1 ? 1 - x : x;
          if (ny > 0.45 && z < 14.5) return pal.furSage(mx, y, z);
          if (ny < -0.35) return pal.furCream(mx, y, z);
          return pal.furIvory(mx, y, z);
        }, 'fur');

        // Delicate luminous lunar forehead crest mark (`emissive_rune`)
        rod(
          [
            [0.5, 40.5, 16.0, 1.5],
            [0.5, 42.6, 15.6, 1.3],
          ],
          pal.moonBright,
          'emissive_rune',
        );

        // Signature lush plumed fern-like bipectinate antennae (thick 6-connected plumes surviving LOD1!)
        for (const s of [-1, 1]) {
          const stalk = [
            [0.5 + s * 3.8, 40.8, 12.5, 1.5],
            [0.5 + s * 9.5, 46.8, 13.8, 1.4],
            [0.5 + s * 16.0, 51.5, 12.0, 1.25],
            [0.5 + s * 21.0, 53.5, 8.8, 1.15],
          ];
          rod(
            stalk,
            (x, y, z, t) => (t > 0.8 ? { color: pal.moonBright, mat: 'emissive_rune' } : t > 0.35 ? pal.furSage(x, y, z) : pal.furIvory(x, y, z)),
            'fur',
          );
          // Feathered fern pinnae radiating symmetrically off each antenna stalk
          const branches = [
            [8.0, 45.2, 13.4, 6.2, 49.0, 14.0, 11.4, 44.0, 12.8],
            [11.8, 48.5, 13.2, 10.2, 52.8, 13.6, 15.6, 47.0, 11.8],
            [15.6, 51.2, 12.0, 14.6, 55.2, 11.6, 19.2, 49.2, 10.0],
          ];
          for (const [bx, by, bz, upU, upY, upZ, dnU, dnY, dnZ] of branches) {
            rod(
              [[0.5 + s * bx, by, bz, 1.15], [0.5 + s * upU, upY, upZ, 1.15]],
              pal.furSage,
              'fur',
            );
            rod(
              [[0.5 + s * bx, by, bz, 1.15], [0.5 + s * dnU, dnY, dnZ, 1.15]],
              pal.furSage,
              'fur',
            );
          }
        }

        // Large expressive symmetric `4x4x2` nocturnal jade-silver `eye_cornea` compound eyes
        placeSymmetricEyePair({
          xInnerEven: 4,
          yEven: 36,
          zEven: 16,
          width: 4,
          height: 4,
          depth: 2,
          irisHex: pal.eyeIris,
          irisLightHex: pal.eyeLight,
          irisDarkHex: pal.eyeDark,
          pupilHex: pal.eyePupil,
          glintHex: pal.eyeGlint,
          socketBackHex: pal.socketBack,
          socketBackMat: 'fur',
          mat: 'eye_cornea',
        });
      });

      // 3-4. Broad scalloped pale-jade & indigo silk wings with glowing moon-eyespot runes (2 draws each)
      for (const s of [-1, 1]) {
        const side = s < 0 ? 'L' : 'R';
        const xLo = s < 0 ? -60 : 4;
        const xHi = s < 0 ? -3 : 61;
        part(`wing_${side}`, 'torso', [s < 0 ? -6 : 7, 29, -1], [xLo, 2, -28], [xHi, 68, 8], 'silk', (helpers) => {
          drawLunarMothWing(helpers, s, pal);
        });
      }

      // 5. Plump velvety ringed moth abdomen with glowing lunar dots (2 draws: fur, emissive_rune)
      part('tail', 'torso', [1, 16, -7], [-10, 6, -34], [11, 24, -4], 'fur', ({ ellipsoid, rod }) => {
        for (let i = 0; i <= 18; i += 1) {
          const t = i / 18;
          const cz = -7.0 - t * 22.0;
          const cy = 15.8 - Math.sin(t * Math.PI * 0.7) * 3.0;
          const r = 6.2 * (1 - t * 0.56);
          const isBand = i === 4 || i === 9 || i === 14;
          ellipsoid(0.5, cy, cz, r, r * 0.9, 1.5, (x, y, z, _nx, ny) => {
            if (isBand) return pal.furIndigo(x, y, z);
            if (ny > 0.35) return pal.furSage(x, y, z);
            return pal.furIvory(x, y, z);
          }, 'fur');
        }
        // Subtle luminous lunar spiracle dots along abdomen flanks
        for (const [cz, r] of [[-12.0, 5.2], [-18.0, 4.4]]) {
          for (const s of [-1, 1]) {
            rod(
              [
                [0.5 + s * r, 14.0, cz, 1.25],
                [0.5 + s * (r - 0.5), 14.0, cz, 1.25],
              ],
              pal.moonBright,
              'emissive_rune',
            );
          }
        }
      });

      // 6-9. Four tucked slender indigo-chitin perched moth legs grounded cleanly at y = 0..1 (1 draw each: scale)
      for (const s of [-1, 1]) {
        const side = s < 0 ? 'L' : 'R';
        for (const [front, zBase, yTop] of [[true, 7, 15], [false, -5, 13]]) {
          const tag = (front ? 'F' : 'B') + side;
          const cx = 0.5 + s * 6.8;
          const xLo = s < 0 ? -14 : 2;
          const xHi = s < 0 ? -1 : 15;
          part(`leg_${tag}`, 'torso', [Math.round(cx), yTop, zBase], [xLo, 0, zBase - 6], [xHi, yTop + 3, zBase + 8], 'scale', ({ rod, box }) => {
            rod(
              [
                [cx, yTop, zBase, 1.75],
                [cx + s * 2.4, yTop * 0.52, zBase + (front ? 2.2 : -1.4), 1.45],
                [cx + s * 1.4, 1.6, zBase + (front ? 2.8 : -0.6), 1.4],
              ],
              (x, y, z) => (y <= 2 ? pal.chitinPad(x, y, z) : pal.chitinLeg(x, y, z)),
              'scale',
            );
            // Grounded 2-vox thick perched tarsus foot pad at y = 0..1
            box(cx + s * 1.4 - 1.6, 0, zBase + (front ? 1.2 : -2.2), cx + s * 1.4 + 1.6, 1, zBase + (front ? 5.2 : 1.8), pal.chitinPad, 'scale');
          });
        }
      }
    },
  });
}

export const ASSET_ENTRY = buildSkyApexEntry({
  id: ASSET_ID,
  name: '月翠灵蛾',
  nameEn: 'Emerald Moonwing Lunar Moth',
  lore: '栖息于密林幽光中的巨型守护灵蛾。绒白如缎的胸躯舒展淡玉与暮靛交织的扇贝丝翼，前翼与后翼缀满前后透亮的弦月光斑符纹，双尾如月丝飘曳，羽蕨状触角轻拂夜雾。',
  biomeId: BIOME_ID,
  polityId: POLITY_ID,
  subBiomes: ['whispering_forest', 'fey_grove'],
  tier: 4,
  rarityTier: 4,
  rigCategory: 'winged_drake',
  sizeTier: 'large_fey_moth_guardian',
  voxelSizeMeters: VS,
  bounds: Object.freeze({
    min: Object.freeze({ x: -1.582, y: 0, z: -0.672 }),
    max: Object.freeze({ x: 1.582, y: 1.82, z: 0.672 }),
  }),
  colliders: Object.freeze([
    Object.freeze({
      id: `col_${ASSET_ID}`,
      kind: 'aabb',
      layerMask: 4,
      isTrigger: false,
      ownerId: ASSET_ID,
      floorId: 0,
      revision: 1,
      tag: 'emerald_lunar_moth_hitbox',
      bounds: Object.freeze({
        min: Object.freeze({ x: -0.85, y: 0, z: -0.88 }),
        max: Object.freeze({ x: 0.85, y: 1.65, z: 0.56 }),
      }),
    }),
  ]),
  sharedMaterialKeys: MATERIAL_KEYS,
  declaredPrimitives: 118,
  declaredVertices: 5900,
  declaredDrawCalls: 3,
  liveRigDrawCalls: 14,
  tags: ['fauna', 'sky', 'apex', 'moth', 'lunar', 'forest', 'fey', 'winged', BIOME_ID],
  combatStats: {
    level: 9,
    maxHp: 190,
    ac: 16,
    speed: 17.5,
    abilities: { STR: 12, DEX: 20, CON: 15, INT: 14, WIS: 19, CHA: 18 },
    actions: ['moonscale_dust_gust', 'lunar_crescent_pulse', 'silken_wing_ward'],
    xpReward: 1680,
  },
  sockets: Object.freeze([
    Object.freeze({ socketId: 'head', parentBoneId: 'head', position: Object.freeze({ x: 0, y: 0.24, z: 0.2 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
    Object.freeze({ socketId: 'wing_l', parentBoneId: 'wing_L', position: Object.freeze({ x: -1.0, y: 0.34, z: -0.06 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
    Object.freeze({ socketId: 'wing_r', parentBoneId: 'wing_R', position: Object.freeze({ x: 1.0, y: 0.34, z: -0.06 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
  ]),
  motionProfile: MOTION_PROFILE,
  motionFit: null,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 4, lashHex: '#192045', eyelidHex: '#2a366b' },
    mouth: { bone: 'head', lipHex: '#99bfa8', backingHex: '#1d254a' },
    overlays: { eyeGlow01: 0.76, eyeGlowHex: '#78ffe0' },
  },
  speciesTaxonomy: SPECIES_TAXONOMY,
  variantMatrix: VARIANT_MATRIX,
  iconRecipeCfg: { azimuthDeg: 32, elevationDeg: 22, primary: 'silk', secondary: 'fur', fixed: 'emissive_rune', climateTags: ['temperate', 'forest', 'fey', 'aerial'] },
  buildVisual: buildEmeraldMoonwingLunarMothVisual,
});

export const buildVisual = ASSET_ENTRY.buildVisual;
export const build = ASSET_ENTRY.build;
export const buildAtomicBuffers = ASSET_ENTRY.buildAtomicBuffers;
export default ASSET_ENTRY;
