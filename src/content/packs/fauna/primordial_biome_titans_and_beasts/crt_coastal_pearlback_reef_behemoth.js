/**
 * @file src/content/packs/fauna/primordial_biome_titans_and_beasts/crt_coastal_pearlback_reef_behemoth.js
 * Coastal Pearlback Reef Behemoth (`crt_coastal_pearlback_reef_behemoth`).
 * Biome: `coastal_saltmarsh_harbor` (vs = 0.034m).
 *
 * Towering tidepool giant hermit-reef crab (`arachnid` / `crustacean_arachnid`,
 * 7 bones including `root`, 12 drawCalls):
 * - Massive pale-nacre spiral conch shell fortress (`glaze`) rising diagonally
 *   above the crab's rear abdomen, encrusted with sculpted coral spires &
 *   calcified barnacle bastions (`ashlar`), trailing emerald kelp fronds
 *   (`foliage`), and inlaid with glowing seafoam pearls (`emissive_rune`).
 * - Broad armored scarlet-teal frontal crab carapace hood (`head`, `scale`)
 *   with thick paired eyestalks bearing symmetric glowing seafoam-aqua eyes
 *   (`emissive_rune`, exact L/R mirror around `HC = -0.5`).
 * - Iconic asymmetric pincers: massive bulbous crusher claw (`claw_R`) armored
 *   with coral-barnacle domes & limestone molar teeth opposite a nimble serrated
 *   feeder pincer (`claw_L`).
 * - Six armored scarlet-teal crab walking legs split across `legs_L` and
 *   `legs_R`, grounded solidly at `y = 0..2`.
 */

import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import {
  buildPrimordialEntry,
  buildPrimordialRig,
} from './primordialsRigKit.js';

export const ASSET_ID = 'crt_coastal_pearlback_reef_behemoth';
export const BIOME_ID = 'coastal_saltmarsh_harbor';
export const POLITY_ID = 'kingdom_greyharbor_south';
export const VOXEL_SIZE_METERS = 0.034;
const VS = VOXEL_SIZE_METERS;

const MATERIAL_KEYS = Object.freeze(['glaze', 'ashlar', 'foliage', 'scale', 'emissive_rune', 'eye_luminous']);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'paguroidea_reef_behemoth',
  archetype: 'giant_hermit_reef_crab_titan',
  attackFlavor: 'pincer_crush',
  intelligenceTier: 'Instinct',
  dignityTier: 'GreyharborTidepoolBehemoth',
});

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: false,
  nightGlow: 0.85,
  moodTint: Object.freeze([0.36, 0.96, 0.88]),
});

export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.272, 0.17, 0.374]),
      max: Object.freeze([-0.204, 0.238, 0.51]),
    }),
    center: Object.freeze([-0.238, 0.204, 0.442]),
    facing: Object.freeze([-0.28, 0.14, 0.95]),
    voxelSize: VS,
    pupilShape: 'Round',
    irisHex: '#52f5dc',
    eyelidHex: '#183d42',
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.204, 0.17, 0.374]),
      max: Object.freeze([0.272, 0.238, 0.51]),
    }),
    center: Object.freeze([0.238, 0.204, 0.442]),
    facing: Object.freeze([0.28, 0.14, 0.95]),
    voxelSize: VS,
    pupilShape: 'Round',
    irisHex: '#52f5dc',
    eyelidHex: '#183d42',
    nocturnal: false,
  }),
]);

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'attack_charge',
  'special',
  'backstep',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'crustacean_arachnid',
  anatomicalPreset: 'arachnid',
  bendSign: 1,
  attackStyle: 'spider_fang_stab',
  intelligenceTier: 'Instinct',
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  idle: 'guard',
  strideHz: 0.92,
  sway: 0.036,
  lateral: 0.03,
  counter: 0.038,
  tailLag: 0.25,
  crestLag: 0.18,
  breathHz: 0.26,
  breath: 0.01,
  curiosity: 0.22,
  windup: 0.48,
  strike: 0.22,
  recovery: 0.46,
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    id: 'pearlback_nacre_coral',
    look: Object.freeze({ form: 'nacre_coral', biome: BIOME_ID }),
    summaryZh: '潮珠螺背珊瑚巨蟹：珍珠母螺旋螺堡、赤珊瑚礁棘、海藻垂蔓与绯青巨螯',
  }),
  Object.freeze({
    id: 'pearlback_tide_obsidian',
    look: Object.freeze({ form: 'tide_obsidian', biome: 'coastal_littoral' }),
    summaryZh: '深潮玄珠礁蟹：青曜珍珠螺塔、紫粉海扇珊簇、深碧海带与绛靛重螯',
  }),
]);

const P_NACRE = Object.freeze({
  nacreBright: paint('glaze', 0xf0eadf, { variance: 0.03 }),
  nacreMain: paint('glaze', 0xd6cfc2, { variance: 0.04 }),
  nacreRose: paint('glaze', 0xd9a8a0, { variance: 0.04 }),
  nacreSea: paint('glaze', 0x9ec4bd, { variance: 0.04 }),
  nacreDeep: paint('glaze', 0x5c7370, { variance: 0.04 }),
  coralHot: paint('ashlar', 0xc95d4f, { variance: 0.05, mortar: false }),
  coralWarm: paint('ashlar', 0xde8d6a, { variance: 0.05, mortar: false }),
  barnacle: paint('ashlar', 0xc4beb0, { variance: 0.04, mortar: false }),
  shellDark: paint('ashlar', 0x2b383b, { variance: 0.04, mortar: false }),
  kelpBright: paint('fur', 0x3b8c6b, { variance: 0.05 }),
  kelpDeep: paint('fur', 0x1b4d3e, { variance: 0.05 }),
  crabScarlet: paint('ashlar', 0xb8372c, { variance: 0.05, mortar: false }),
  crabCrimson: paint('ashlar', 0x7d211d, { variance: 0.05, mortar: false }),
  crabTeal: paint('ashlar', 0x1f6166, { variance: 0.05, mortar: false }),
  crabAbyss: paint('ashlar', 0x13383d, { variance: 0.04, mortar: false }),
  pearlCore: 0xe3fffa,
  pearlHalo: 0x3be0c4,
  eyeCore: 0xf0fffa,
  eyeIris: 0x52f5dc,
  pupilDark: 0x072622,
});

const P_OBSIDIAN = Object.freeze({
  ...P_NACRE,
  nacreBright: paint('glaze', 0xc9d2de, { variance: 0.03 }),
  nacreMain: paint('glaze', 0x7d8a9c, { variance: 0.04 }),
  nacreRose: paint('glaze', 0x8f6b99, { variance: 0.04 }),
  nacreSea: paint('glaze', 0x456e7a, { variance: 0.04 }),
  nacreDeep: paint('glaze', 0x243440, { variance: 0.04 }),
  coralHot: paint('ashlar', 0xa64473, { variance: 0.05, mortar: false }),
  coralWarm: paint('ashlar', 0xc97da0, { variance: 0.05, mortar: false }),
  crabScarlet: paint('ashlar', 0x8f293c, { variance: 0.05, mortar: false }),
  crabTeal: paint('ashlar', 0x223e6b, { variance: 0.05, mortar: false }),
  crabAbyss: paint('ashlar', 0x14223d, { variance: 0.04, mortar: false }),
  pearlHalo: 0x52d4ff,
  eyeIris: 0x6ce3ff,
});

const BEHEMOTH_LIMITS = Object.freeze({
  torso: jointLimits('torso', true, { rx: [-0.14, 0.14], ry: [-0.18, 0.18], rz: [-0.12, 0.12], bend: 0.24 }),
  head: jointLimits('head', false, { rx: [-0.28, 0.28], ry: [-0.38, 0.38], rz: [-0.16, 0.16], bend: 0.48 }),
});

function attachBehemothMotion(handle) {
  handle.animate = (t = 0, rawClip = 'idle', params = {}) => {
    if (handle.isDisposed?.()) return false;
    if (!Number.isFinite(t)) throw new RangeError('Non-finite animation time');
    const clip = String(rawClip || 'idle').toLowerCase();
    const actionT = Number.isFinite(params?.actionElapsed) ? params.actionElapsed : t;
    const isMove = clip === 'walk' || clip === 'run' || clip === 'attack_charge';
    const spd = clip === 'run' || clip === 'attack_charge' ? 5.8 : 3.2;

    for (const [name, joint] of Object.entries(handle.joints)) {
      const p = joint.position;
      const r = joint.rotation;
      const b = joint.pivotLocal;
      p.x = b.x; p.y = b.y; p.z = b.z;
      r.x = 0; r.y = 0; r.z = 0;

      if (name === 'root') continue;

      if (name === 'torso') {
        if (isMove) {
          p.y += VS * 0.55 * Math.abs(Math.sin(t * spd));
          r.z = 0.04 * Math.sin(t * spd);
        } else if (clip === 'attack' || clip === 'special') {
          r.x = -0.1 * Math.sin(actionT * 4.5);
        } else if (clip === 'death') {
          const e = Math.min(1, Math.max(0, actionT / 1.0));
          r.z = -0.45 * e;
          p.y -= VS * 4 * e;
        } else {
          r.x = 0.015 * Math.sin(t * 1.6);
        }
      } else if (name === 'head') {
        r.y = 0.1 * Math.sin(t * 1.3);
        r.x = 0.025 * Math.sin(t * 1.9);
      } else if (name === 'claw_R') {
        if (clip === 'attack' || clip === 'attack_charge') {
          r.x = -0.34 * Math.sin(actionT * 5.2);
          r.y = -0.22 * Math.sin(actionT * 5.2);
        } else if (clip === 'special') {
          r.x = -0.42 * Math.sin(actionT * 3.8);
        } else {
          r.x = -0.06 * Math.sin(t * 1.7);
          r.y = -0.05 * Math.sin(t * 1.4);
        }
      } else if (name === 'claw_L') {
        if (clip === 'attack') r.x = -0.22 * Math.sin(actionT * 5.2 + 0.6);
        else r.x = -0.05 * Math.cos(t * 1.9);
      } else if (name.startsWith('legs_')) {
        const side = name.endsWith('_L') ? -1 : 1;
        const phase = side < 0 ? 0 : Math.PI;
        if (isMove) {
          r.y = 0.14 * Math.sin(t * spd + phase);
          r.z = side * 0.07 * Math.max(0, Math.cos(t * spd + phase));
        } else if (clip === 'sleep') {
          r.z = side * -0.06;
        } else {
          r.z = side * 0.015 * Math.sin(t * 1.8 + phase);
        }
      }

      joint.object3D?.rotation?.set?.(r.x, r.y, r.z);
      joint.object3D?.position?.set?.(p.x, p.y, p.z);
    }
    return true;
  };
}

export function buildCoastalPearlbackReefBehemothVisual(ctx = {}) {
  const form = ctx.look?.form || 'nacre_coral';
  const pal = form === 'tide_obsidian' ? P_OBSIDIAN : P_NACRE;
  const HC = -0.5;

  return buildPrimordialRig({
    id: ASSET_ID,
    voxelSizeMeters: VS,
    archetype: 'arachnid',
    ctx,
    motionProfile: MOTION_PROFILE,
    motionFit: null,
    availableActions: AVAILABLE_ACTIONS,
    limits: BEHEMOTH_LIMITS,
    materialKeys: MATERIAL_KEYS,
    eyeSockets: EYE_SOCKETS,
    speciesTaxonomy: SPECIES_TAXONOMY,
    postComplete: attachBehemothMotion,
    sculpt(part) {
      // 1. Towering pale-nacre spiral conch shell fortress encrusted with coral spires, kelp fronds & glowing seafoam pearls (4 draws)
      part('torso', 'root', [0, 18, 0], [-24, 6, -38], [24, 68, 22], 'glaze', ({ ellipsoid, rod, box }) => {
        // Dark calcified hermit-body anchor cradle tucked inside shell aperture
        ellipsoid(0, 14.5, 4.0, 14.5, 7.6, 12.2, pal.shellDark, 'ashlar');

        // Iconic ascending pale-nacre spiral conch shell fortress curving upward & backward into a dramatic spire!
        const whorls = 7;
        for (let i = 0; i <= 54; i += 1) {
          const t = i / 54;
          const angle = t * Math.PI * 2 * 1.35;
          const spiralR = (1 - t) * 4.6;
          const cx = Math.sin(angle) * spiralR;
          const cy = 22.0 + t * 34.5;
          const cz = 2.0 - t * 29.0 + Math.cos(angle) * spiralR * 0.45;
          const rx = Math.max(2.6, (1 - t * 0.84) * 18.8);
          const ry = Math.max(2.4, (1 - t * 0.82) * 14.8);
          const rz = Math.max(2.4, (1 - t * 0.82) * 15.0);
          const isRib = (i % 7) <= 1;
          ellipsoid(cx, cy, cz, rx, ry, rz, (x, y, z) => {
            const stripe = Math.sin((y * 0.32 - z * 0.25 + angle) * 1.2);
            if (isRib || stripe > 0.7) return pal.nacreBright(x, y, z);
            if (stripe < -0.55) return pal.nacreSea(x, y, z);
            if ((Math.floor(t * whorls) % 2) === 1 && y > cy) return pal.nacreRose(x, y, z);
            if (y < cy - ry * 0.45) return pal.nacreDeep(x, y, z);
            return pal.nacreMain(x, y, z);
          }, 'glaze');

          // Raised calcified nacre whorl flange ring wrapping around spire ridges
          if (i > 4 && i < 48 && i % 10 === 0) {
            for (let k = 0; k < 12; k += 1) {
              const theta = (k / 12) * Math.PI * 2;
              const px = cx + Math.cos(theta) * (rx + 0.8);
              const py = cy + Math.sin(theta) * (ry + 0.4);
              const pz = cz - 0.8;
              ellipsoid(px, py, pz, 1.8, 1.5, 1.8, pal.barnacle, 'ashlar');
            }
          }
        }
        // Sharp fluted conch turret apex spire tip
        rod(
          [
            [-1.5, 55.5, -26.0, 3.2],
            [-2.2, 60.5, -30.5, 2.2],
            [-2.6, 64.2, -33.2, 1.2],
          ],
          (_x, _y, _z, t) => (t > 0.5 ? pal.nacreBright : pal.nacreRose),
          'glaze',
        );

        // Sculpted branching staghorn coral spires rooted cleanly inside conch fortress flanks & crest (`ashlar`)
        const coralClusters = [
          [[7.5, 31.0, -3.5], [15.5, 42.0, -6.5], [18.0, 50.0, -5.0]],
          [[8.5, 29.0, -8.5], [17.0, 38.0, -13.5], [19.5, 44.5, -15.5]],
          [[-8.5, 32.0, -4.5], [-16.5, 43.0, -8.0], [-18.5, 50.5, -6.0]],
          [[-6.0, 41.0, -12.0], [-13.0, 51.0, -17.0], [-15.0, 57.0, -18.5]],
          [[2.5, 44.0, -12.5], [6.5, 54.0, -16.5], [7.5, 60.0, -15.0]],
        ];
        for (const pts of coralClusters) {
          rod(
            [
              [...pts[0], 3.0],
              [...pts[1], 2.05],
              [...pts[2], 1.5],
            ],
            (_x, _y, _z, t) => (t > 0.65 ? pal.coralWarm : pal.coralHot),
            'ashlar',
          );
          // Secondary coral branch fork
          rod(
            [
              [...pts[1], 1.7],
              [pts[1][0] + (pts[1][0] > 0 ? 2.5 : -2.5), pts[1][1] + 5.2, pts[1][2] + 3.2, 1.3],
            ],
            pal.coralWarm,
            'ashlar',
          );
        }

        // Front-rim protective limestone barnacle bastions crowning the conch brow arch
        for (const s of [-1, 1]) {
          ellipsoid(s * 9.5, 30.0, 8.5, 4.4, 3.6, 4.0, pal.barnacle, 'ashlar');
          ellipsoid(s * 12.5, 24.0, 6.2, 3.8, 3.2, 3.6, pal.coralHot, 'ashlar');
        }

        // Lush emerald kelp fronds draping proudly down the outer conch flanks (`foliage`)
        for (const [kx, ky, kz, dir] of [[-12.5, 29, 8.5, -1], [12.5, 28, 7.5, 1], [-8.5, 41, -3.5, -1], [8.5, 40, -4.5, 1], [-4.5, 36, -15.5, -1], [5.5, 38, -14.5, 1]]) {
          rod(
            [
              [kx * 0.75, ky + 1.0, kz * 0.78, 3.0],
              [kx + dir * 3.8, ky - 1.5, kz + 2.2, 2.3],
              [kx + dir * 5.8, ky - 7.0, kz + 1.6, 1.9],
              [kx + dir * 5.0, ky - 12.8, kz + 0.4, 1.45],
            ],
            (_x, _y, _z, t) => (t > 0.42 ? pal.kelpBright : pal.kelpDeep),
            'foliage',
          );
        }

        // Glowing luminous seafoam pearls firmly socketed along conch brow & spire whorls (`emissive_rune`)
        const pearls = [
          [0, 34.0, 10.6, 2.6],
          [-7.5, 31.8, 8.8, 2.3],
          [7.5, 31.8, 8.8, 2.3],
          [-10.2, 39.5, -1.5, 2.3],
          [10.2, 39.5, -1.5, 2.3],
          [0, 44.5, -5.0, 2.5],
          [-4.8, 49.8, -14.2, 2.2],
          [4.8, 49.8, -14.2, 2.2],
        ];
        for (const [px, py, pz, r] of pearls) {
          ellipsoid(px, py, pz, r, r, r + 0.8, (_x, _y, z) => (z >= pz ? pal.pearlCore : pal.pearlHalo), 'emissive_rune');
        }
        // Central crown pearl finial socketed cleanly into the shell brow rim
        box(-2, 33, 9, 1, 36, 13, pal.pearlCore, 'emissive_rune');
      });

      // 2. Armored scarlet-teal frontal crab carapace hood + thick eyestalks & symmetric seafoam eyes (2 draws: scale, emissive_rune)
      part('head', 'torso', [0, 17, 13], [-16, 8, 10], [16, 30, 30], 'scale', ({ ellipsoid, rod, placeSymmetricEyePair }) => {
        // Broad armored scarlet-teal frontal shield tucked under conch aperture rim
        ellipsoid(HC, 16.5, 18.0, 11.8, 6.4, 6.6, (x, y, z) => (
          y > 20.5 ? pal.crabScarlet(x, y, z) : y < 13.5 ? pal.crabAbyss(x, y, z) : pal.crabTeal(x, y, z)
        ), 'scale');
        // Serrated rostrum brow spikes & heavy armored mouthparts (2+ vox thick for LOD1 6-connectivity)
        for (const dx of [-5, -2, 1, 4]) {
          rod(
            [
              [dx, 19.6, 21.8, 1.85],
              [dx, 20.8, 25.4, 1.55],
            ],
            pal.crabScarlet,
            'scale',
          );
        }
        ellipsoid(HC, 13.2, 22.8, 6.8, 2.8, 3.4, pal.crabCrimson, 'scale');

        // Thick upright armored eyestalks carrying the symmetric glowing seafoam eyes!
        for (const s of [-1, 1]) {
          const ex = s > 0 ? 7 : -8;
          rod(
            [
              [HC + s * 5.2, 19.8, 21.2, 2.2],
              [ex, 22.6, 23.4, 2.0],
              [ex, 23.2, 25.0, 1.9],
            ],
            pal.crabCrimson,
            'scale',
          );
          // Bold swept crab antennae flanking rostrum
          rod(
            [
              [HC + s * 4.2, 16.8, 22.4, 1.75],
              [HC + s * 8.2, 17.8, 26.8, 1.6],
              [HC + s * 11.2, 18.2, 28.4, 1.5],
            ],
            pal.crabScarlet,
            'scale',
          );
        }

        // Bilateral even-aligned glowing seafoam compound eyes (`emissive_rune`, exact L/R mirror on x = -8..-7 and x = 6..7!)
        placeSymmetricEyePair({
          xEven: 6,
          yEven: 22,
          zEven: 24,
          width: 2,
          height: 2,
          depth: 4,
          face: 'z',
          mirrorAroundHalf: true,
          irisHex: pal.eyeIris,
          pupilHex: pal.pupilDark,
          glintHex: pal.eyeCore,
          mat: 'eye_luminous',
        });
      });

      // 3. Nimble serrated left pincer claw (2 draws: scale, ashlar)
      part('claw_L', 'torso', [-13, 15, 13], [-32, 6, 8], [-8, 30, 42], 'scale', ({ rod, ellipsoid }) => {
        // Armored scarlet-teal arm arching forward from carapace socket
        rod(
          [
            [-13.0, 15.0, 13.5, 3.2],
            [-21.2, 16.0, 18.5, 3.0],
            [-22.5, 16.8, 26.8, 3.5],
          ],
          (_x, y, _z, t) => (y > 16 ? pal.crabScarlet : t < 0.4 ? pal.crabTeal : pal.crabCrimson),
          'scale',
        );
        // Sleek sculpted claw palm
        ellipsoid(-21.2, 16.5, 30.2, 4.6, 4.0, 5.8, (x, y, z) => (
          y > 17.5 ? pal.crabScarlet(x, y, z) : pal.crabTeal(x, y, z)
        ), 'scale');
        // Upper movable serrated finger + lower fixed finger
        rod(
          [
            [-20.4, 19.2, 33.4, 1.9],
            [-18.2, 19.4, 38.6, 1.4],
            [-16.4, 18.0, 40.4, 1.05],
          ],
          (_x, _y, _z, t) => (t > 0.65 ? pal.barnacle : pal.crabScarlet),
          'scale',
        );
        rod(
          [
            [-21.6, 14.0, 33.4, 2.0],
            [-19.2, 14.4, 38.8, 1.45],
            [-17.2, 15.6, 40.2, 1.05],
          ],
          (_x, _y, _z, t) => (t > 0.65 ? pal.barnacle : pal.crabCrimson),
          'scale',
        );
        // Pale calcified limestone teeth lining inner pincer edge (`ashlar`)
        for (const dz of [35.2, 37.2]) {
          ellipsoid(-19.0, 17.6, dz, 0.9, 1.1, 0.9, pal.barnacle, 'ashlar');
          ellipsoid(-19.4, 15.8, dz, 0.9, 1.1, 0.9, pal.barnacle, 'ashlar');
        }
      });

      // 4. MASSIVE asymmetric crusher right pincer claw armored with coral-barnacle domes & limestone molar teeth (2 draws: scale, ashlar)
      part('claw_R', 'torso', [13, 15, 13], [8, 6, 8], [40, 36, 48], 'scale', ({ rod, ellipsoid }) => {
        // Heavy armored crusher shoulder-arm sweeping wide right & forward
        rod(
          [
            [13.0, 15.0, 13.5, 4.0],
            [23.5, 16.5, 18.5, 4.4],
            [25.5, 17.5, 27.5, 5.2],
          ],
          (_x, y, _z, t) => (y > 17.5 ? pal.crabScarlet : t < 0.35 ? pal.crabTeal : pal.crabCrimson),
          'scale',
        );
        // Colossal bulbous scarlet-teal crusher claw palm!
        ellipsoid(23.5, 18.2, 31.8, 8.2, 7.2, 9.2, (x, y, z) => (
          y > 21.5 ? pal.crabScarlet(x, y, z) : y < 14.5 ? pal.crabAbyss(x, y, z) : pal.crabTeal(x, y, z)
        ), 'scale');
        // Coral-barnacle armor plates encrusted proudly on the giant crusher palm (`ashlar`)
        ellipsoid(27.5, 22.8, 30.2, 3.0, 2.2, 3.2, pal.barnacle, 'ashlar');
        ellipsoid(25.2, 23.6, 35.0, 2.6, 2.0, 2.4, pal.coralHot, 'ashlar');
        ellipsoid(29.8, 18.2, 33.8, 2.0, 2.2, 2.4, pal.coralWarm, 'ashlar');

        // Thick curved upper crusher dactylus & massive lower fixed jaw!
        rod(
          [
            [21.6, 22.4, 36.8, 3.4],
            [17.6, 23.0, 42.6, 2.7],
            [14.2, 20.6, 45.6, 1.9],
          ],
          (_x, _y, _z, t) => (t > 0.72 ? pal.barnacle : pal.crabScarlet),
          'scale',
        );
        rod(
          [
            [22.4, 13.8, 36.8, 3.5],
            [18.4, 14.2, 42.8, 2.8],
            [14.8, 16.4, 45.4, 1.9],
          ],
          (_x, _y, _z, t) => (t > 0.72 ? pal.barnacle : pal.crabCrimson),
          'scale',
        );
        // Heavy blunt ivory-limestone crusher molar teeth (`ashlar`)
        for (const [tx, ty, tz] of [[19.5, 19.8, 39.8], [17.4, 20.4, 42.2], [19.8, 16.6, 39.6], [17.8, 16.6, 42.4]]) {
          ellipsoid(tx, ty, tz, 1.35, 1.45, 1.35, pal.barnacle, 'ashlar');
        }
      });

      // 5-6. Six bold swept armored scarlet-teal crab walking legs (3 per side) grounded solidly y = 0..2 (1 draw each: scale)
      for (const s of [-1, 1]) {
        const side = s < 0 ? 'L' : 'R';
        const xLo = s < 0 ? -36 : 8;
        const xHi = s < 0 ? -8 : 36;
        part(`legs_${side}`, 'torso', [s * 14, 13, 2], [xLo, 0, -24], [xHi, 26, 20], 'scale', ({ rod, box }) => {
          const zList = [10, 0, -10];
          // Buried lateral coxa sternite bridge uniting all 3 legs into 1 single 6-connected component
          rod(
            zList.map((z) => [s * 14.0, 13.0, z, 2.4]),
            pal.crabAbyss,
            'scale',
          );
          for (const z of zList) {
            const zSweep = z > 5 ? 4.5 : z < -5 ? -7.5 : -1.5;
            const reach = z === 0 ? 32.5 : 30.0;
            const footZ = Math.round(z + zSweep);
            rod(
              [
                [s * 14.0, 13.2, z, 3.0],
                [s * 22.8, 20.2, z + zSweep * 0.35, 2.7],
                [s * (reach - 1.5), 11.4, z + zSweep * 0.75, 2.2],
                [s * reach, 2.0, footZ, 1.9],
              ],
              (_x, y, _z, t) => (y <= 3 ? pal.crabAbyss : t > 0.3 && t < 0.65 ? pal.crabScarlet : pal.crabTeal),
              'scale',
            );
            // Solid 2-vox-tall dark abyss-teal crab dactylus pad at y = 0..1 ensuring LOD1 minY === 0!
            box(
              Math.round(s * (reach - 2.0)),
              0,
              footZ - 2,
              Math.round(s * (reach + 2.5)),
              1,
              footZ + 2,
              pal.crabAbyss,
              'scale',
            );
          }
        });
      }
    },
  });
}

export const ASSET_ENTRY = buildPrimordialEntry({
  id: ASSET_ID,
  name: '潮珠螺背珊瑚巨蟹',
  nameEn: 'Coastal Pearlback Reef Behemoth',
  lore: '盘踞于灰港潮池与礁滩深处的巨型寄居巨蟹。苍白珍珠母旋螺巨堡上丛生赤红珊瑚与碧色海带，幽润海沫灵珠沿螺纹闪耀，不等大的猩青粉碎巨螯能轻易夹碎礁岩。',
  biomeId: BIOME_ID,
  polityId: POLITY_ID,
  subBiomes: ['coastal_saltmarsh_harbor', 'coastal_littoral'],
  tier: 4,
  rigCategory: 'arachnid',
  sizeTier: 'colossal_reef_crab',
  voxelSizeMeters: VS,
  bounds: Object.freeze({
    min: Object.freeze({ x: -1.207, y: 0, z: -1.394 }),
    max: Object.freeze({ x: 1.207, y: 2.244, z: 1.394 }),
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
      tag: 'pearlback_reef_behemoth_hitbox',
      bounds: Object.freeze({
        min: Object.freeze({ x: -1.207, y: 0, z: -1.394 }),
        max: Object.freeze({ x: 1.207, y: 2.244, z: 1.394 }),
      }),
    }),
  ]),
  sharedMaterialKeys: MATERIAL_KEYS,
  declaredPrimitives: 118,
  declaredVertices: 5900,
  declaredDrawCalls: 3,
  liveRigDrawCalls: 12,
  tags: ['fauna', 'monster', 'mini_boss', 'primordial', 'coastal', 'crab', 'coral', 'arachnid', BIOME_ID],
  discoveryMeta: Object.freeze({
    schemaVersion: 1,
    rarityTier: 4,
    provenanceEligible: true,
    familyId: 'fam_primordial_reef_behemoth',
    variantId: 'pearlback_nacre_coral',
    biomeTags: Object.freeze(['coastal_saltmarsh_harbor', 'coastal_littoral']),
    climateTags: Object.freeze(['maritime', 'tidal_reef']),
    cultureTags: Object.freeze(['kingdom_greyharbor_south']),
    sourceEventTags: Object.freeze(['overworld_apex_encounter']),
  }),
  combatStats: {
    level: 14,
    maxHp: 710,
    ac: 20,
    speed: 10.5,
    abilities: { STR: 25, DEX: 9, CON: 24, INT: 3, WIS: 13, CHA: 7 },
    actions: ['pincer_crush', 'pearl_tide_slam', 'shell_fortress_guard'],
    xpReward: 4400,
  },
  sockets: Object.freeze([
    Object.freeze({ socketId: 'head', parentBoneId: 'head', position: Object.freeze({ x: 0, y: 0.24, z: 0.44 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
    Object.freeze({ socketId: 'shell_peak', parentBoneId: 'torso', position: Object.freeze({ x: -0.06, y: 1.48, z: -0.92 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
  ]),
  motionProfile: MOTION_PROFILE,
  motionFit: null,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#13383d', eyelidHex: '#b8372c' },
    mouth: { bone: 'head', lipHex: '#7d211d', backingHex: '#13383d' },
    overlays: { eyeGlow01: 0.85, eyeGlowHex: '#52f5dc' },
  },
  speciesTaxonomy: SPECIES_TAXONOMY,
  variantMatrix: VARIANT_MATRIX,
  iconRecipeCfg: { azimuthDeg: 34, elevationDeg: 22, primary: 'glaze', secondary: 'scale', fixed: 'ashlar' },
  buildVisual: buildCoastalPearlbackReefBehemothVisual,
});

export const buildVisual = ASSET_ENTRY.buildVisual;
export const build = ASSET_ENTRY.build;
export const buildAtomicBuffers = ASSET_ENTRY.buildAtomicBuffers;
export default ASSET_ENTRY;
