/**
 * @file src/content/packs/fauna/delve_wardens_and_sanctum_bosses/crt_dlv_drow_obsidian_arachne_sentinel.js
 * Drow Obsidian Arachne Sentinel (`crt_dlv_drow_obsidian_arachne_sentinel`).
 * Biome: `deepwell_underdark`, Polity: `drow_underdark_clans`, Rarity: 4 (vs = 0.032m).
 *
 * Towering obsidian-and-amethyst cavern spider guardian:
 * - Vaulted armored cephalothorax (`scale`) ribbed with silver-filigree dorsal
 *   carapace arches (`forged_metal`) and amethyst flank rune nodes (`emissive_rune`).
 * - Massive teardrop opisthosoma carrying layered silver-filigree chevron bands,
 *   twin rear spinnerets, and a prominent glowing amethyst dorsal hourglass sigil
 *   (`emissive_rune`, 3 vox thick, even-bin aligned for crisp LOD1 survival).
 * - Low armored prosoma mask with gleaming violet crystal chelicerae (`glass`),
 *   flanking segmented pedipalps, and two symmetric pairs of luminous jewel eyes
 *   (`eye_cornea`, primary 4x4x2 + outer ocelli 2x2x2 around `x = 0.5`).
 * - Eight distinct high-arched banded legs grouped into four 6-connected coxal
 *   limb clusters (`leg_front_L/R`, `leg_rear_L/R`, grounded `y = 0..2`).
 */

import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  BOSS_ARACHNID_ACTIONS,
  DEFAULT_BOSS_ARACHNID_LIMITS,
  buildDelveBossEntry,
  buildDelveBossRig,
  hash3,
  makeSymEyeSockets,
} from './delveBossRigKit.js';

export const ASSET_ID = 'crt_dlv_drow_obsidian_arachne_sentinel';
export const BIOME_ID = 'deepwell_underdark';
export const POLITY_ID = 'drow_underdark_clans';
export const BELT_ID = 'subterranean_deepwell';
export const DELVE_THEME = 'drow_obsidian_sanctum';
export const BOSS_TIER = 'sanctum_warden';
export const VOXEL_SIZE_METERS = 0.032;
const VS = VOXEL_SIZE_METERS;

const MATERIAL_KEYS = Object.freeze(['scale', 'forged_metal', 'glass', 'emissive_rune', 'eye_luminous']);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'arachnid_construct_guardian',
  archetype: 'obsidian_arachne_sentinel',
  intelligenceTier: 'Cunning',
  dignityTier: 'SanctumBoss',
});

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Compound',
  nocturnalDilate: true,
  nightGlow: 0.98,
  moodTint: Object.freeze([0.82, 0.28, 1.0]),
});

export const EYE_SOCKETS = makeSymEyeSockets({
  bone: 'head',
  xInnerEven: 2,
  yEven: 20,
  zEven: 22,
  width: 4,
  height: 4,
  depth: 2,
  headPivotX: 0,
  headPivotY: 18,
  headPivotZ: 14,
  vs: VS,
  irisHex: '#c84cff',
  eyelidHex: '#281d38',
  pupilShape: 'Compound',
  nocturnal: true,
});

export const MOTION_PROFILE = Object.freeze({
  archetype: 'crustacean_arachnid',
  anatomicalPreset: 'arachnid',
  bendSign: 1,
  attackStyle: 'spider_fang_stab',
  intelligenceTier: 'Cunning',
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  idle: 'guard',
  strideHz: 1.05,
  sway: 0.036,
  lateral: 0.032,
  counter: 0.04,
  breathHz: 0.34,
  breath: 0.014,
  curiosity: 0.16,
  windup: 0.36,
  strike: 0.18,
  recovery: 0.38,
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    id: 'arachne_obsidian_amethyst',
    look: Object.freeze({ form: 'obsidian_amethyst', biome: BIOME_ID }),
    summaryZh: '黑曜紫晶蛛卫：幽黑曜石甲壳、银丝背甲浮雕、紫晶螯牙与煌紫沙漏符印',
  }),
  Object.freeze({
    id: 'arachne_crimson_drow_matriarch',
    look: Object.freeze({ form: 'crimson_matriarch', biome: 'deepwell_underdark_spire' }),
    summaryZh: '绯红蛛后守卫：暮梅乌曜甲壳、玫瑰金镂边、红玉螯牙与猩红沙漏核心',
  }),
]);

const P_AMETHYST = Object.freeze({
  chitinDeep: paint('ashlar', 0x161421, { courseH: 3, blockW: 4, plane: 'xy', variance: 0.04 }),
  chitinMid: paint('ashlar', 0x261f3b, { courseH: 3, blockW: 4, plane: 'xy', variance: 0.04 }),
  chitinLit: paint('ashlar', 0x453469, { courseH: 3, blockW: 4, plane: 'xy', variance: 0.04 }),
  chitinRim: paint('plaster', 0x714ea8, { variance: 0.04 }),
  silverDeep: paint('metal', 0x737d91, { variance: 0.03 }),
  silverMid: paint('metal', 0xb6c1d4, { variance: 0.03 }),
  silverLit: paint('metal', 0xe2e9f5, { variance: 0.02 }),
  legBand: paint('metal', 0xc9d2e4, { variance: 0.03 }),
  legGem: paint('plaster', 0x9b5de5, { variance: 0.04 }),
  fangDeep: paint('metal', 0x62249c, { variance: 0.04 }),
  fangMid: paint('metal', 0xa24ef5, { variance: 0.03 }),
  fangTip: paint('metal', 0xdf9cff, { variance: 0.02 }),
  runeDeep: 0x7b1fa2,
  runeMid: 0xc84cff,
  runeCore: 0xf7d6ff,
  eyeIris: 0xd04fff,
  eyeLight: 0xffb3ff,
  eyeDark: 0x6c1496,
  eyePupil: 0x1c0729,
  eyeGlint: 0xfff8ff,
});

const P_CRIMSON = Object.freeze({
  ...P_AMETHYST,
  chitinDeep: paint('ashlar', 0x1d1116, { courseH: 3, blockW: 4, plane: 'xy', variance: 0.04 }),
  chitinMid: paint('ashlar', 0x351a24, { courseH: 3, blockW: 4, plane: 'xy', variance: 0.04 }),
  chitinLit: paint('ashlar', 0x5c2638, { courseH: 3, blockW: 4, plane: 'xy', variance: 0.04 }),
  chitinRim: paint('plaster', 0x963751, { variance: 0.04 }),
  silverDeep: paint('metal', 0x875847, { variance: 0.03 }),
  silverMid: paint('metal', 0xc78f71, { variance: 0.03 }),
  silverLit: paint('metal', 0xf0c9ad, { variance: 0.02 }),
  legBand: paint('metal', 0xe0aa89, { variance: 0.03 }),
  legGem: paint('plaster', 0xd64059, { variance: 0.04 }),
  fangDeep: paint('metal', 0x7a1226, { variance: 0.04 }),
  fangMid: paint('metal', 0xd12c48, { variance: 0.03 }),
  fangTip: paint('metal', 0xff8ea0, { variance: 0.02 }),
  runeDeep: 0x990f2b,
  runeMid: 0xff2e55,
  runeCore: 0xffd6de,
  eyeIris: 0xff3054,
  eyeLight: 0xffb3c1,
  eyeDark: 0x780c20,
  eyePupil: 0x24050b,
});

function drawLegPairCluster({ box, rod }, pal, s, isFront) {
  const mx = (x) => (s < 0 ? x : 1 - x);
  const legShade = (x, y, z, _nx, _ny, _nz, t) => {
    if (t > 0.28 && t < 0.38) return pal.legBand(x, y, z);
    if (t > 0.62 && t < 0.70) return pal.legBand(x, y, z);
    if (t > 0.86) return pal.legGem(x, y, z);
    if (y >= 30 && t > 0.22 && t < 0.44) return pal.silverMid(x, y, z);
    return hash3(x, y, z, isFront ? 17 : 29) > 0.65 ? pal.chitinLit(x, y, z) : (y <= 10 ? pal.chitinDeep(x, y, z) : pal.chitinMid(x, y, z));
  };

  if (isFront) {
    // Solid coxal armor socket uniting Legs 1 & 2 inside cephalothorax flank
    box(mx(-12), 13, 2, mx(-7), 19, 13, (x, y, z) => (
      y >= 18 ? pal.silverMid(x, y, z) : pal.chitinMid(x, y, z)
    ), 'scale');

    // Leg 1: Anterior spear-hunter leg arching sharply forward-outward to Z=41
    rod(
      [
        [mx(-10), 17, 11, 3.1],
        [mx(-17), 27, 17, 2.8],
        [mx(-24), 35, 23, 2.7],
        [mx(-29), 21, 33, 2.2],
        [mx(-32), 7, 38, 1.9],
        [mx(-32), 2, 39, 1.9],
      ],
      legShade,
      'scale',
    );
    // Silver dorsal knee spine crest
    box(mx(-25), 35, 22, mx(-23), 39, 24, pal.silverLit, 'scale');
    // Grounded armored tarsal foot (minY = 0, maxZ = 41 odd!)
    box(mx(-34), 0, 37, mx(-30), 2, 41, (x, y, z) => (
      y === 2 ? pal.legGem(x, y, z) : (y === 0 ? pal.chitinDeep(x, y, z) : pal.silverMid(x, y, z))
    ), 'scale');

    // Leg 2: Wide forward-lateral braced leg reaching X=-44 (R=45!)
    rod(
      [
        [mx(-10), 17, 4, 3.2],
        [mx(-19), 29, 7, 2.9],
        [mx(-28), 36, 10, 2.8],
        [mx(-36), 21, 13, 2.3],
        [mx(-41), 7, 15, 1.9],
        [mx(-42), 2, 16, 1.9],
      ],
      legShade,
      'scale',
    );
    box(mx(-29), 36, 9, mx(-27), 39, 11, pal.silverLit, 'scale');
    box(mx(-44), 0, 14, mx(-40), 2, 18, (x, y, z) => (
      y === 2 ? pal.legGem(x, y, z) : (y === 0 ? pal.chitinDeep(x, y, z) : pal.silverMid(x, y, z))
    ), 'scale');
  } else {
    // Solid rear coxal armor socket uniting Legs 3 & 4
    box(mx(-12), 13, -11, mx(-7), 19, -1, (x, y, z) => (
      y >= 18 ? pal.silverMid(x, y, z) : pal.chitinMid(x, y, z)
    ), 'scale');

    // Leg 3: Lateral-rear anchor leg reaching X=-44 (R=45!)
    rod(
      [
        [mx(-10), 17, -3, 3.2],
        [mx(-19), 29, -6, 2.9],
        [mx(-28), 36, -9, 2.8],
        [mx(-36), 21, -12, 2.3],
        [mx(-41), 7, -14, 1.9],
        [mx(-42), 2, -14, 1.9],
      ],
      legShade,
      'scale',
    );
    box(mx(-29), 36, -10, mx(-27), 39, -8, pal.silverLit, 'scale');
    box(mx(-44), 0, -16, mx(-40), 2, -12, (x, y, z) => (
      y === 2 ? pal.legGem(x, y, z) : (y === 0 ? pal.chitinDeep(x, y, z) : pal.silverMid(x, y, z))
    ), 'scale');

    // Leg 4: Sweeping rear sentinel leg reaching Z=-40
    rod(
      [
        [mx(-10), 17, -9, 3.1],
        [mx(-17), 28, -16, 2.8],
        [mx(-24), 36, -23, 2.7],
        [mx(-28), 21, -32, 2.2],
        [mx(-30), 7, -37, 1.9],
        [mx(-30), 2, -38, 1.9],
      ],
      legShade,
      'scale',
    );
    box(mx(-25), 36, -24, mx(-23), 39, -22, pal.silverLit, 'scale');
    box(mx(-32), 0, -40, mx(-28), 2, -36, (x, y, z) => (
      y === 2 ? pal.legGem(x, y, z) : (y === 0 ? pal.chitinDeep(x, y, z) : pal.silverMid(x, y, z))
    ), 'scale');
  }
}

export function buildDrowObsidianArachneSentinelVisual(ctx = {}) {
  const form = ctx.look?.form || 'obsidian_amethyst';
  const pal = form === 'crimson_matriarch' ? P_CRIMSON : P_AMETHYST;

  return buildDelveBossRig({
    id: ASSET_ID,
    voxelSizeMeters: VS,
    archetype: 'crustacean_arachnid',
    ctx,
    motionProfile: MOTION_PROFILE,
    availableActions: BOSS_ARACHNID_ACTIONS,
    limits: DEFAULT_BOSS_ARACHNID_LIMITS,
    materialKeys: MATERIAL_KEYS,
    eyeSockets: EYE_SOCKETS,
    speciesTaxonomy: SPECIES_TAXONOMY,
    animCfg: { heaveMul: 0.34, speed: 2.35 },
    sculpt(part) {
      // 1. Torso: armored obsidian cephalothorax, silver-filigree crest & flank amethyst runes (3 draws)
      part('torso', 'root', [0, 18, 4], [-16, 10, -14], [17, 37, 19], 'scale', ({ zLoft, box, crystalSpire }) => {
        zLoft(
          [
            { z: -12, y: 19.5, rx: 6.8, ry: 5.5 },
            { z: -4, y: 20.5, rx: 11.4, ry: 7.8 },
            { z: 4, y: 21.0, rx: 12.6, ry: 8.6 },
            { z: 12, y: 20.0, rx: 10.6, ry: 7.4 },
            { z: 18, y: 19.0, rx: 7.8, ry: 5.8 },
          ],
          (x, y, z, nx, ny) => {
            const dx = Math.abs(x - 0.5);
            // Silver-filigree central dorsal ridge & arched lateral rib trim
            if (ny > 0.72 && dx <= 1.2) {
              return { color: pal.silverLit(x, y, z), mat: 'forged_metal' };
            }
            if (ny > 0.45 && (z === -2 || z === 5 || z === 11)) {
              return { color: pal.silverMid(x, y, z), mat: 'forged_metal' };
            }
            if (ny > 0.15 && Math.abs(Math.abs(nx) - 0.78) < 0.18 && z >= -6 && z <= 12) {
              return { color: pal.silverMid(x, y, z), mat: 'forged_metal' };
            }
            if (ny < -0.55) return pal.chitinDeep(x, y, z);
            return hash3(x, y, z, 41) > 0.70 ? pal.chitinLit(x, y, z) : pal.chitinMid(x, y, z);
          },
          'scale',
          2.25,
        );

        // Armored silver-rimmed dorsal collar & swept carapace crest spikes
        box(-4, 28, -4, 5, 31, 10, (x, y, z) => (
          y >= 30 || Math.abs(x - 0.5) >= 3.2 ? pal.silverLit(x, y, z) : pal.silverMid(x, y, z)
        ), 'forged_metal');
        for (const s of [-1, 1]) {
          crystalSpire(0.5 + s * 6, 26, -2, 0.5 + s * 10, 34, -8, 2.2, 1.0, pal.silverLit, 'forged_metal');
          // Even-aligned glowing amethyst carapace rune stones (survive LOD1!)
          box(s < 0 ? -12 : 10, 22, 0, s < 0 ? -9 : 13, 25, 3, (_x, py, pz) => (
            py >= 23 && pz >= 1 && pz <= 2 ? pal.runeCore : pal.runeMid
          ), 'emissive_rune');
          box(s < 0 ? -10 : 8, 22, 8, s < 0 ? -7 : 11, 25, 11, (_x, py, pz) => (
            py >= 23 && pz >= 9 && pz <= 10 ? pal.runeCore : pal.runeMid
          ), 'emissive_rune');
        }
        // Central glowing sternum/dorsal sigil node (`emissive_rune`, 4x3x4 even-bin solid)
        box(-2, 28, 0, 3, 31, 5, (_x, py, pz) => (
          py >= 30 && pz >= 1 && pz <= 4 ? pal.runeCore : pal.runeMid
        ), 'emissive_rune');
      });

      // 2. Abdomen: giant obsidian-amethyst opisthosoma, silver filigree ribs, twin spinnerets & glowing hourglass sigil (3 draws)
      part('abdomen', 'torso', [0, 20, -10], [-20, 12, -44], [21, 49, -6], 'scale', ({ zLoft, box, crystalSpire }) => {
        zLoft(
          [
            { z: -8, y: 20.5, rx: 5.8, ry: 5.2 },
            { z: -14, y: 26.0, rx: 12.2, ry: 10.6 },
            { z: -22, y: 31.0, rx: 16.4, ry: 13.6 },
            { z: -30, y: 31.5, rx: 15.8, ry: 13.2 },
            { z: -37, y: 28.0, rx: 10.2, ry: 9.0 },
            { z: -41, y: 24.5, rx: 4.6, ry: 4.4 },
          ],
          (x, y, z, nx, ny) => {
            const dx = Math.abs(x - 0.5);
            // Ornate silver filigree chevron armor bands wrapping the opisthosoma
            const ribWave = Math.abs(((z + dx * 0.55) % 8 + 8) % 8 - 4);
            if (ribWave <= 0.7 && ny > -0.35 && z <= -12 && z >= -36) {
              return { color: ny > 0.55 ? pal.silverLit(x, y, z) : pal.silverMid(x, y, z), mat: 'forged_metal' };
            }
            if (Math.abs(nx) > 0.84 && ny > -0.15 && ny < 0.28 && z <= -13 && z >= -35) {
              return { color: pal.silverDeep(x, y, z), mat: 'forged_metal' };
            }
            if (ny > 0.65) return pal.chitinRim(x, y, z);
            if (ny > 0.1) return hash3(x, y, z, 63) > 0.58 ? pal.chitinLit(x, y, z) : pal.chitinMid(x, y, z);
            return pal.chitinDeep(x, y, z);
          },
          'scale',
          2.15,
        );

        // Even-aligned top ridge cap at Y=46..47 (maxY = 47 odd -> 0.00% Y drift!)
        box(-4, 44, -28, 5, 47, -23, (x, y, z) => (
          y >= 46 && Math.abs(x - 0.5) <= 2.5 ? pal.silverLit(x, y, z) : pal.silverMid(x, y, z)
        ), 'forged_metal');

        // Iconic Glowing Amethyst Dorsal Hourglass Sigil (`emissive_rune`, 2-3 vox deep, even-bin friendly!)
        // Spans Z = -34..-17 across the upper crown (y = 40..47) with bright rim & core!
        for (let z = -34; z <= -17; z += 1) {
          const dCenter = Math.abs(z + 25.5);
          // Pinched waist (halfW = 1.5 at center) flaring sharply to wide hourglass triangles (halfW = 6.5)
          const halfW = dCenter < 1.8 ? 1.8 : 1.8 + (dCenter - 1.8) * 0.72;
          const cap = dCenter > 7.4 ? Math.max(0, halfW - (dCenter - 7.4) * 3.4) : halfW;
          if (cap < 1.4) continue;
          // Follow exact upper dome profile of opisthosoma
          const domeY = Math.round(44.5 - Math.pow((z + 26) / 11.5, 2) * 3.4);
          const x0 = Math.round(0.5 - cap);
          const x1 = Math.round(0.5 + cap);
          for (let x = x0; x <= x1; x += 1) {
            const inner = Math.abs(x - 0.5) <= cap * 0.45 && dCenter >= 2.2 && dCenter <= 6.2;
            const yTop = z >= -28 && z <= -23 ? 47 : domeY + 1;
            box(x, domeY - 2, z, x, yTop, z, (_px, py) => (
              inner && py >= yTop - 1 ? pal.runeCore : (py >= yTop ? pal.runeMid : pal.runeDeep)
            ), 'emissive_rune');
          }
        }

        // Flanking raised silver dorsal carapace spurs framing the hourglass
        for (const s of [-1, 1]) {
          crystalSpire(0.5 + s * 11, 37, -18, 0.5 + s * 15, 45, -24, 2.2, 1.0, pal.silverLit, 'forged_metal');
          // Twin armored rear spinnerets (`Z = -42`, minZ = -42 even!)
          box(s < 0 ? -4 : 3, 21, -42, s < 0 ? -2 : 5, 25, -38, (x, y, z) => (
            z <= -41 ? { color: pal.silverLit(x, y, z), mat: 'forged_metal' } : pal.chitinDeep(x, y, z)
          ), 'scale');
        }
      });

      // 3. Head: armored prosoma faceplate, violet crystal chelicerae (`glass`), pedipalps & symmetric jewel eyes (3 draws)
      part('head', 'torso', [0, 18, 14], [-12, 6, 12], [13, 31, 31], 'scale', ({ box, rod, placeSymmetricCorneaEyes }) => {
        box(-8, 16, 13, 9, 27, 22, (x, y, z) => (
          y >= 26 || (Math.abs(x - 0.5) <= 1.2 && z >= 21) ? pal.chitinRim(x, y, z) : pal.chitinMid(x, y, z)
        ), 'scale');
        // Angled prosoma brow crown strictly flush (`z <= 22`) so eyes shine unobstructed!
        box(-7, 26, 14, 8, 29, 21, pal.chitinLit, 'scale');
        box(-3, 28, 15, 4, 31, 21, pal.chitinRim, 'scale');

        // Sculpted flanking segmented pedipalps sweeping forward & inward
        for (const s of [-1, 1]) {
          const mx = (x) => (s < 0 ? x : 1 - x);
          rod(
            [
              [mx(-7.5), 17, 20, 2.2],
              [mx(-10.0), 18, 25, 2.0],
              [mx(-8.0), 13, 29, 1.8],
            ],
            (_x, _y, _z, _nx, _ny, _nz, t) => (t > 0.72 ? pal.legBand : pal.chitinLit),
            'scale',
          );
          // Gleaming violet crystal chelicerae fangs (`glass`, Z up to 31 odd, Y down to 8 even!)
          rod(
            [
              [mx(-4.0), 16, 22, 2.5],
              [mx(-4.8), 12, 27, 2.2],
              [mx(-3.0), 9, 30, 1.7],
              [mx(-2.2), 8, 30, 1.3],
            ],
            (_x, _y, _z, _nx, _ny, _nz, t) => (
              t > 0.7 ? pal.fangTip : (t > 0.35 ? pal.fangMid : pal.fangDeep)
            ),
            'glass',
          );
          box(mx(-4), 14, 21, mx(-1), 18, 24, pal.fangMid, 'glass');
        }

        // Primary symmetric glowing amethyst jewel eyes (4x4x2 even-bin aligned around x=0.5!)
        placeSymmetricCorneaEyes({
          xInnerEven: 2,
          yEven: 20,
          zEven: 22,
          width: 4,
          height: 4,
          depth: 2,
          irisHex: pal.eyeIris,
          irisLightHex: pal.eyeLight,
          irisDarkHex: pal.eyeDark,
          pupilHex: pal.eyePupil,
          glintHex: pal.eyeGlint,
          mat: 'eye_luminous',
        });
        // Secondary flanking outer jewel ocelli (2x2x2 even-bin aligned!)
        placeSymmetricCorneaEyes({
          xInnerEven: 6,
          yEven: 22,
          zEven: 20,
          width: 2,
          height: 2,
          depth: 2,
          irisHex: pal.eyeIris,
          irisLightHex: pal.eyeLight,
          irisDarkHex: pal.eyeDark,
          pupilHex: pal.eyePupil,
          glintHex: pal.eyeGlint,
          mat: 'eye_luminous',
        });
      });

      // 4-7. Four 6-connected coxal leg clusters (forming 8 dramatic arched armored spider legs!)
      part('leg_front_L', 'torso', [-10, 16, 8], [-46, 0, 0], [-6, 41, 43], 'scale', (h) => drawLegPairCluster(h, pal, -1, true));
      part('leg_front_R', 'torso', [11, 16, 8], [6, 0, 0], [47, 41, 43], 'scale', (h) => drawLegPairCluster(h, pal, 1, true));
      part('leg_rear_L', 'torso', [-10, 16, -2], [-46, 0, -42], [-6, 41, 0], 'scale', (h) => drawLegPairCluster(h, pal, -1, false));
      part('leg_rear_R', 'torso', [11, 16, -2], [6, 0, -42], [47, 41, 0], 'scale', (h) => drawLegPairCluster(h, pal, 1, false));
    },
  });
}

export const ASSET_ENTRY = buildDelveBossEntry({
  id: ASSET_ID,
  name: '黑曜紫晶幽蛛圣卫',
  nameEn: 'Drow Obsidian Arachne Sentinel',
  lore: '盘踞于深井幽暗地域黑曜神殿的巨型甲壳蛛卫。拱形背甲镶嵌银丝浮雕与紫晶符文，硕大腹背燃烧着永恒的紫晶沙漏圣印，双枚晶莹紫晶螯牙与对称宝石复眼在黑暗中散发致命寒光。',
  biomeId: BIOME_ID,
  polityId: POLITY_ID,
  belt: BELT_ID,
  subBiomes: ['deepwell_underdark', 'deepwell_underdark_spire', 'underdark_mycelium_cavern'],
  delveTheme: DELVE_THEME,
  bossTier: BOSS_TIER,
  rigCategory: 'crustacean_arachnid',
  sizeTier: 'sanctum_boss_arachnid',
  voxelSizeMeters: VS,
  bounds: Object.freeze({
    min: Object.freeze({ x: -1.44, y: 0, z: -1.344 }),
    max: Object.freeze({ x: 1.44, y: 1.536, z: 1.344 }),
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
      tag: 'drow_obsidian_arachne_sentinel_hitbox',
      bounds: Object.freeze({
        min: Object.freeze({ x: -1.44, y: 0, z: -1.34 }),
        max: Object.freeze({ x: 1.44, y: 1.54, z: 1.34 }),
      }),
    }),
  ]),
  sharedMaterialKeys: MATERIAL_KEYS,
  declaredPrimitives: 118,
  declaredVertices: 5900,
  declaredDrawCalls: 3,
  liveRigDrawCalls: 13,
  tags: ['fauna', 'boss', 'delve', 'sanctum', 'arachnid', 'spider', 'obsidian', 'amethyst', BIOME_ID, POLITY_ID],
  discoveryMetaCfg: {
    rarityTier: 4,
    rewardCategory: 'armor_relic',
    climateTags: ['subterranean', 'cavern'],
    sourceEventTags: ['delve_sanctum_boss_encounter', 'underdark_obsidian_vault'],
  },
  combatStats: {
    level: 14,
    maxHp: 1120,
    ac: 18,
    speed: 9.5,
    abilities: { STR: 20, DEX: 18, CON: 19, INT: 12, WIS: 14, CHA: 10 },
    actions: ['crystal_fang_impale', 'amethyst_hourglass_nova', 'obsidian_web_slam'],
    xpReward: 5400,
  },
  sockets: Object.freeze([
    Object.freeze({ socketId: 'head', parentBoneId: 'head', position: Object.freeze({ x: 0, y: 0.16, z: 0.34 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
    Object.freeze({ socketId: 'back', parentBoneId: 'abdomen', position: Object.freeze({ x: 0, y: 0.72, z: -0.52 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
  ]),
  motionProfile: MOTION_PROFILE,
  availableActions: BOSS_ARACHNID_ACTIONS,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 4, lashHex: '#161421', eyelidHex: '#453469' },
    mouth: { bone: 'head', lipHex: '#a24ef5', backingHex: '#161421' },
    overlays: { eyeGlow01: 0.98, eyeGlowHex: '#c84cff' },
  },
  speciesTaxonomy: SPECIES_TAXONOMY,
  variantMatrix: VARIANT_MATRIX,
  iconRecipeCfg: { azimuthDeg: 38, elevationDeg: 28, primary: 'scale', secondary: 'forged_metal', fixed: 'emissive_rune' },
  buildVisual: buildDrowObsidianArachneSentinelVisual,
});

export const buildVisual = ASSET_ENTRY.buildVisual;
export const build = ASSET_ENTRY.build;
export const buildAtomicBuffers = ASSET_ENTRY.buildAtomicBuffers;
export default ASSET_ENTRY;
