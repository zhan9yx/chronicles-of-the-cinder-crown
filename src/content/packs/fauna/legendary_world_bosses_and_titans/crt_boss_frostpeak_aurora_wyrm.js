/**
 * @file src/content/packs/fauna/legendary_world_bosses_and_titans/crt_boss_frostpeak_aurora_wyrm.js
 * Frostpeak Aurora Wyrm (`crt_boss_frostpeak_aurora_wyrm`).
 * Biome: `alpine_frost_ridge` (vs = 0.036m).
 *
 * Colossal glacial winged aurora-dragon world boss (`winged_drake`, 7 solid bones + root, 14 drawCalls):
 * - Pale-sapphire and frost-white armored wyrm torso (`scale`) topped with a
 *   thick snow-ridged dorsal spine & chest frost ruff (`snow`), veined with
 *   luminous aurora-cyan energy fissures (`emissive_rune`).
 * - Serpentine frost-scaled neck rising to an angular crystalline-crowned wyrm
 *   head featuring swept serrated glacial horns (`ice`), hanging frostbeard
 *   icicles, and symmetric `4x4x2` glacial-blue `emissive_rune` eyes.
 * - Towering crystalline dragon wings (`wing_L`, `wing_R`) built from faceted
 *   frosted spars and sapphire membranes (`ice`) ribboned with glowing
 *   pale-cyan and emerald aurora runes (`emissive_rune`).
 * - Long sinuous snow-crested tail (`tail`) terminating in a serrated glacial
 *   crystal spear fluke (`ice`), perched on armored sapphire talons (`leg_L`, `leg_R`).
 */

import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  DEFAULT_WORLD_BOSS_WINGED_LIMITS,
  WORLD_BOSS_WINGED_ACTIONS,
  attachWingedBossMotion,
  buildSymmetricEyeSockets,
  buildWorldBossEntry,
  buildWorldBossRig,
  hash3,
} from './worldBossRigKit.js';

export const ASSET_ID = 'crt_boss_frostpeak_aurora_wyrm';
export const BIOME_ID = 'alpine_frost_ridge';
export const POLITY_ID = 'neutral_astral_monastic_order';
export const VOXEL_SIZE_METERS = 0.036;
const VS = VOXEL_SIZE_METERS;

const MATERIAL_KEYS = Object.freeze(['scale', 'ice', 'snow', 'emissive_rune', 'eye_luminous']);
const HEAD_PIVOT = Object.freeze([1, 50, 10]);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'glacial_aurora_wyrm_titan',
  archetype: 'frostpeak_sky_wyrm',
  intelligenceTier: 'High',
  dignityTier: 'FrontierWorldBoss',
});

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Slit',
  nocturnalDilate: true,
  nightGlow: 0.96,
  moodTint: Object.freeze([0.36, 0.90, 1.0]),
});

export const EYE_SOCKETS = buildSymmetricEyeSockets({
  headPivot: HEAD_PIVOT,
  voxelSize: VS,
  xInnerEven: 4,
  yEven: 62,
  zEven: 20,
  width: 4,
  height: 4,
  depth: 2,
  pupilShape: 'Slit',
  irisHex: '#5ce1ff',
  eyelidHex: '#1f3f5c',
  nocturnal: true,
});

export const MOTION_PROFILE = Object.freeze({
  archetype: 'avian_winged',
  anatomicalPreset: 'avian',
  bendSign: -1,
  attackStyle: 'raptor_talon_dive',
  intelligenceTier: 'High',
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  idle: 'guard',
  strideHz: 0.96,
  sway: 0.038,
  lateral: 0.018,
  counter: 0.042,
  tailLag: 0.84,
  wingLag: 0.56,
  crestLag: 0.30,
  breathHz: 0.30,
  breath: 0.020,
  curiosity: 0.26,
  windup: 0.44,
  strike: 0.18,
  recovery: 0.48,
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    id: 'aurora_wyrm_borealis',
    look: Object.freeze({ form: 'borealis', biome: BIOME_ID }),
    summaryZh: '极光寒穹冰龙：冰蓝雪白鳞躯、锯齿晶簇冰角、青翠极光符纹翼膜与凛蓝竖瞳',
  }),
  Object.freeze({
    id: 'aurora_wyrm_twilight_violet',
    look: Object.freeze({ form: 'twilight_violet', biome: 'glacier_alpine_tundra' }),
    summaryZh: '暮岚星霜冰龙：深黛银霜龙甲、幽紫寒冰冠角、青碧紫辉极光双翼与星蓝冰眸',
  }),
]);

const P_BOREALIS = Object.freeze({
  scaleDeep: paint('ashlar', 0x20476e, { variance: 0.045 }),
  scaleSapphire: paint('ashlar', 0x3b76ad, { variance: 0.05 }),
  scalePale: paint('ashlar', 0x89c2e6, { variance: 0.045 }),
  scaleBelly: paint('ashlar', 0xdbf0fa, { variance: 0.03 }),
  clawDark: 0x162b42,
  iceDeep: paint('glaze', 0x1c598c, { variance: 0.04 }),
  iceMid: paint('glaze', 0x4aa1d4, { variance: 0.04 }),
  icePale: paint('glaze', 0x9edbfa, { variance: 0.035 }),
  iceTip: paint('glaze', 0xe6f8ff, { variance: 0.025 }),
  snowMid: paint('plaster', 0xdcebf5, { variance: 0.03 }),
  snowLit: paint('plaster', 0xf2f9fc, { variance: 0.02 }),
  auroraCore: 0xe6fffc,
  auroraCyan: 0x5ce6ff,
  auroraEmerald: 0x38f2ad,
  eyeIris: 0x5ce1ff,
  eyeLight: 0xbaf5ff,
  eyeDark: 0x186bb0,
  eyePupil: 0x0b203b,
  eyeGlint: 0xf7feff,
  socketBack: 0x1b3652,
});

const P_TWILIGHT = Object.freeze({
  ...P_BOREALIS,
  scaleDeep: paint('ashlar', 0x212c5c, { variance: 0.045 }),
  scaleSapphire: paint('ashlar', 0x3f5499, { variance: 0.05 }),
  scalePale: paint('ashlar', 0x8d9ed9, { variance: 0.045 }),
  scaleBelly: paint('ashlar', 0xe1e6f7, { variance: 0.03 }),
  iceDeep: paint('glaze', 0x353c87, { variance: 0.04 }),
  iceMid: paint('glaze', 0x6b70c7, { variance: 0.04 }),
  icePale: paint('glaze', 0xb6b8f2, { variance: 0.035 }),
  auroraCyan: 0x64e3ff,
  auroraEmerald: 0x9d75ff,
  eyeIris: 0x73d4ff,
});

function drawAuroraWyrmWing(helpers, s, pal) {
  const { point, rod, crystalShard } = helpers;
  const xOf = (u) => 0.5 + s * u;

  // High-arching crystalline frosted wing arm (`ice`)
  rod(
    [
      [xOf(6.0), 42.0, 4.0, 3.6],
      [xOf(19.0), 55.0, 7.2, 3.2],
      [xOf(35.0), 69.0, 5.5, 2.8],
      [xOf(52.0), 77.5, -1.0, 2.4],
      [xOf(68.0), 80.5, -9.0, 1.9],
    ],
    (x, y, z, t) => (t > 0.72 ? pal.iceTip(x, y, z) : t > 0.36 ? pal.icePale(x, y, z) : pal.iceMid(x, y, z)),
    'ice',
  );
  // Twin serrated crystalline wing-wrist claw spikes
  crystalShard(xOf(34.5), 70.0, 6.0, xOf(37.5), 81.0, 10.5, 2.3, 1.15, (_x, _y, _z, t) => (
    t > 0.65 ? pal.iceTip : pal.iceMid
  ), 'ice');

  // Sweeping dragon-wing membrane finger ribs radiating neatly to the scalloped trailing edge
  const fingers = [
    [52.0, 77.5, -1.0, 88.0, 87.5, -13.5],
    [48.0, 74.5, 1.0, 82.0, 75.5, -18.5],
    [41.0, 70.0, 2.5, 68.0, 66.5, -22.5],
    [33.0, 64.0, 3.0, 49.0, 56.5, -21.5],
    [22.0, 54.0, 4.0, 30.0, 46.0, -17.5],
  ];
  for (const [u0, y0, z0, u1, y1, z1] of fingers) {
    crystalShard(xOf(u0), y0, z0, xOf(u1), y1, z1, 2.1, 1.15, (_x, _y, _z, t) => (
      t > 0.70 ? pal.iceTip : t > 0.32 ? pal.icePale : pal.iceDeep
    ), 'ice');
  }

  // Continuous scalloped crystalline ice wing membrane veined with glowing aurora-cyan/emerald waves
  for (let u = 6; u <= 86; u += 0.5) {
    const ut = (u - 6) / 80;
    const yLead = u <= 68
      ? 42.0 + Math.sin(Math.min(1, ((u - 6) / 62) * 0.94) * Math.PI * 0.54) * 38.5
      : 80.5 + ((u - 68) / 18) * 7.5;
    const zLead = u <= 68
      ? 4.0 + Math.sin(((u - 6) / 62) * Math.PI) * 4.2 - ((u - 6) / 62) * 12.5
      : -8.5 - ((u - 68) / 18) * 6.5;
    const chord = (24.5 * Math.sin(Math.min(1, ut * 1.04 + 0.14) * Math.PI * 0.88))
      * (0.90 + 0.10 * Math.abs(Math.sin(ut * Math.PI * 3.8)));
    const steps = Math.max(4, Math.ceil(chord));
    for (let dz = 0; dz <= steps; dz += 1) {
      const vt = dz / Math.max(1, steps);
      const z = zLead - dz;
      const y = yLead + Math.sin(vt * Math.PI) * 1.4 - vt * (11.5 + ut * 6.5);
      // Sweeping glowing aurora-borealis ribbon waves across wing patagium
      const waveA = Math.sin(ut * 7.5 + vt * 2.2) * 0.12 + 0.42;
      const waveB = Math.cos(ut * 5.8 - vt * 2.4) * 0.10 + 0.72;
      const onRibbonA = Math.abs(vt - waveA) < 0.085 && ut > 0.06 && ut < 0.94;
      const onRibbonB = Math.abs(vt - waveB) < 0.075 && ut > 0.10 && ut < 0.92;
      const isEdge = vt > 0.90;
      const isAurora = onRibbonA || onRibbonB || (isEdge && Math.floor(u) % 2 === 0);
      const auroraCol = onRibbonA
        ? (Math.abs(vt - waveA) < 0.035 ? pal.auroraCore : pal.auroraCyan)
        : onRibbonB
          ? (Math.abs(vt - waveB) < 0.032 ? pal.auroraCore : pal.auroraEmerald)
          : pal.auroraCyan;
      const dyLo = -2;
      for (let dy = dyLo; dy <= 1; dy += 1) {
        if (isAurora) {
          point(xOf(u), y + dy, z, (dy === 0 || dy === -1) ? auroraCol : pal.auroraCyan, 'emissive_rune');
        } else {
          const iceCol = vt < 0.25
            ? pal.icePale(u, y + dy, z)
            : vt < 0.65
              ? pal.iceMid(u, y + dy, z)
              : pal.iceDeep(u, y + dy, z);
          point(xOf(u), y + dy, z, dy <= -1 ? pal.iceDeep(u, y + dy, z) : iceCol, 'ice');
        }
      }
    }
  }
}

export function buildFrostpeakAuroraWyrmVisual(ctx = {}) {
  const form = ctx.look?.form || 'borealis';
  const pal = form === 'twilight_violet' ? P_TWILIGHT : P_BOREALIS;

  return buildWorldBossRig({
    id: ASSET_ID,
    voxelSizeMeters: VS,
    archetype: 'winged_drake',
    ctx,
    motionProfile: MOTION_PROFILE,
    availableActions: WORLD_BOSS_WINGED_ACTIONS,
    limits: DEFAULT_WORLD_BOSS_WINGED_LIMITS,
    materialKeys: MATERIAL_KEYS,
    eyeSockets: EYE_SOCKETS,
    speciesTaxonomy: SPECIES_TAXONOMY,
    postComplete: (handle) => attachWingedBossMotion(handle, VS, { flapFreq: 4.3, breathFreq: 1.25 }),
    sculpt(part) {
      // 1. Torso: pale-sapphire armored wyrm trunk, thick snow dorsal ridge, aurora chest fissures (3 draws)
      part('torso', 'root', [1, 32, 0], [-18, 14, -26], [19, 58, 22], 'scale', ({ ellipsoid, rod }) => {
        for (let i = 0; i <= 30; i += 1) {
          const t = i / 30;
          const cy = 22.0 + t * 26.0;
          const cz = -15.5 + t * 26.0;
          const rx = 7.2 + Math.sin(t * Math.PI) * 4.8;
          const ry = 6.6 + Math.sin(t * Math.PI) * 4.4;
          const rz = 8.0 + Math.sin(t * Math.PI) * 4.2;
          ellipsoid(0.5, cy, cz, rx, ry, rz, (x, y, z, _nx, ny, nz) => {
            const mx = x < 1 ? 1 - x : x;
            const n = hash3(mx, y, z, 67);
            // Glowing aurora-cyan chest core chevron fissures
            if (nz > 0.68 && t > 0.40 && t < 0.88) {
              const absX = Math.abs(x - 0.5);
              if (absX <= 1.2 || Math.abs(absX - (y - 34) * 0.45) <= 0.9) {
                return { color: absX < 1.0 ? pal.auroraCore : pal.auroraCyan, mat: 'emissive_rune' };
              }
            }
            if (ny < -0.32 || nz > 0.36) {
              return Math.floor(i) % 2 === 0 ? pal.scaleBelly(mx, y, z) : pal.scalePale(mx, y, z);
            }
            if (ny > 0.58) return pal.scaleDeep(mx, y, z);
            return n > 0.50 ? pal.scalePale(mx, y, z) : pal.scaleSapphire(mx, y, z);
          }, 'scale');
        }
        // Thick sculpted alpine drift-snow dorsal spine ridge & chest frost ruff (`snow`)
        for (let k = 0; k < 6; k += 1) {
          const t = 0.14 + k * 0.145;
          const cy = 26.5 + t * 24.5;
          const cz = -13.5 + t * 23.0;
          ellipsoid(0.5, cy + 4.8, cz - 0.5, 4.2 - k * 0.15, 2.8, 3.6, (x, y, z) => (
            y >= cy + 5.2 ? pal.snowLit(x, y, z) : pal.snowMid(x, y, z)
          ), 'snow');
          rod(
            [
              [0.5, cy + 6.2, cz - 1.2, 1.8],
              [0.5, cy + 10.6, cz - 4.8, 1.25],
            ],
            (_x, _y, _z, st) => (st > 0.60 ? pal.snowLit : pal.snowMid),
            'snow',
          );
        }
        // Snow-frosted shoulder mantle caps flanking neck base
        for (const s of [-1, 1]) {
          ellipsoid(0.5 + s * 8.4, 46.2, 4.5, 4.6, 2.8, 5.2, pal.snowLit, 'snow');
        }
        // Armored sapphire thigh cuffs
        for (const s of [-1, 1]) {
          rod(
            [
              [0.5 + s * 6.4, 27.0, 1.5, 4.5],
              [0.5 + s * 6.8, 19.0, 2.0, 3.7],
            ],
            (x, y, z) => (y <= 21 ? pal.scaleDeep(x, y, z) : pal.scaleSapphire(x, y, z)),
            'scale',
          );
        }
      });

      // 2. Head: serpentine neck, noble wyrm skull, serrated crystalline horns, glacial-blue eyes (3 draws)
      part('head', 'torso', HEAD_PIVOT, [-20, 40, -12], [21, 88, 42], 'scale', ({ ellipsoid, rod, crystalShard, placeSymmetricEyePair }) => {
        // Sinuous glacial neck rising steeply with aurora throat glow
        rod(
          [
            [0.5, 45.0, 8.2, 5.8, 5.2, 5.4],
            [0.5, 52.0, 12.2, 4.8, 4.6, 4.8],
            [0.5, 59.5, 14.5, 4.6, 4.6, 4.8],
          ],
          (x, y, z) => (z >= 14.5 ? pal.scaleBelly(x, y, z) : pal.scaleSapphire(x, y, z)),
          'scale',
        );
        // Sculpted angular wyrm cranium
        ellipsoid(0.5, 63.0, 17.5, 8.4, 5.6, 6.4, (x, y, z, _nx, ny) => {
          const mx = x < 1 ? 1 - x : x;
          if (ny > 0.36) return pal.scaleDeep(mx, y, z);
          if (ny < -0.35) return pal.scaleBelly(mx, y, z);
          return pal.scalePale(mx, y, z);
        }, 'scale');
        // Elongated frost-wyrm snout & horned nasal ridge
        rod(
          [
            [0.5, 63.2, 20.5, 4.2, 3.0, 3.4],
            [0.5, 61.6, 27.5, 3.2, 2.5, 3.0],
            [0.5, 60.4, 34.5, 2.2, 1.9, 2.3],
            [0.5, 58.6, 38.2, 1.4, 1.5, 1.5],
          ],
          (x, y, z, t) => (t > 0.72 ? pal.scaleDeep(x, y, z) : y <= 60.8 ? pal.scaleBelly(x, y, z) : pal.scaleSapphire(x, y, z)),
          'scale',
        );
        // Lower frost-scaled jaw
        rod(
          [
            [0.5, 57.6, 20.0, 2.8, 1.5, 2.4],
            [0.5, 57.4, 31.0, 1.75, 1.25, 1.8],
          ],
          pal.scaleBelly,
          'scale',
        );

        // Sweeping gracefully curved serrated crystalline ice crown horns + cheek icicles (`ice`)
        for (const s of [-1, 1]) {
          rod(
            [
              [0.5 + s * 4.8, 66.8, 15.8, 2.7],
              [0.5 + s * 10.6, 73.2, 6.8, 2.25],
              [0.5 + s * 15.8, 78.0, -3.5, 1.8],
              [0.5 + s * 17.6, 84.5, -8.5, 1.3],
            ],
            (x, y, z, t) => (t > 0.70 ? pal.iceTip(x, y, z) : t > 0.36 ? pal.icePale(x, y, z) : pal.iceMid(x, y, z)),
            'ice',
          );
          // Secondary crown tines branching off main curved horns
          crystalShard(0.5 + s * 10.6, 73.2, 6.8, 0.5 + s * 14.5, 82.8, 2.2, 1.7, 1.0, pal.iceTip, 'ice');
          crystalShard(0.5 + s * 7.2, 62.5, 15.0, 0.5 + s * 16.5, 68.5, 2.5, 2.1, 1.05, (_x, _y, _z, t) => (
            t > 0.65 ? pal.iceTip : pal.iceDeep
          ), 'ice');
          // Hanging frostbeard icicles framing chin cleanly below eye line
          crystalShard(0.5 + s * 3.0, 58.2, 22.0, 0.5 + s * 3.8, 50.5, 22.8, 1.4, 0.9, pal.icePale, 'ice');
          // Brow ridge behind front eye plane
          rod(
            [
              [0.5 + s * 3.0, 66.4, 19.2, 1.3],
              [0.5 + s * 6.0, 67.2, 18.6, 1.3],
              [0.5 + s * 8.2, 66.2, 16.8, 1.25],
            ],
            pal.scaleDeep,
            'scale',
          );
        }
        // Central glacial nasal crystal spike & forehead crown crest
        crystalShard(0.5, 63.8, 33.0, 0.5, 69.2, 30.8, 1.5, 0.95, pal.iceTip, 'ice');
        crystalShard(0.5, 67.5, 16.5, 0.5, 79.5, 7.0, 2.0, 1.05, (_x, _y, _z, t) => (
          t > 0.62 ? pal.iceTip : pal.icePale
        ), 'ice');

        // Symmetric glowing glacial-blue `4x4x2` slit eyes (`emissive_rune`)
        placeSymmetricEyePair({
          xInnerEven: 4,
          yEven: 62,
          zEven: 20,
          width: 4,
          height: 4,
          depth: 2,
          irisHex: pal.eyeIris,
          irisLightHex: pal.eyeLight,
          irisDarkHex: pal.eyeDark,
          pupilHex: pal.eyePupil,
          glintHex: pal.eyeGlint,
          socketBackHex: pal.socketBack,
          socketBackMat: 'scale',
          fierceSlit: true,
          mat: 'eye_luminous',
        });
      });

      // 3-4. Towering crystalline wings with glowing aurora-emerald & cyan membrane runes (2 draws each)
      for (const s of [-1, 1]) {
        const side = s < 0 ? 'L' : 'R';
        const xLo = s < 0 ? -96 : 4;
        const xHi = s < 0 ? -3 : 97;
        part(`wing_${side}`, 'torso', [s < 0 ? -7 : 8, 42, 4], [xLo, 24, -36], [xHi, 94, 18], 'ice', (helpers) => {
          drawAuroraWyrmWing(helpers, s, pal);
        });
      }

      // 5. Long sinuous snow-crested ice-wyrm tail ending in crystalline diamond fluke (2 draws: scale, ice)
      part('tail', 'torso', [1, 22, -16], [-24, 8, -68], [25, 38, -10], 'scale', ({ rod, crystalShard }) => {
        rod(
          [
            [0.5, 22.0, -14.5, 4.8],
            [0.5, 18.8, -28.0, 3.7],
            [0.5, 20.5, -42.5, 2.8],
            [0.5, 24.8, -54.0, 2.1],
          ],
          (x, y, z) => (y <= 18.5 ? pal.scaleBelly(x, y, z) : z <= -40 ? pal.scaleDeep(x, y, z) : pal.scaleSapphire(x, y, z)),
          'scale',
        );
        // Jagged dorsal glacial tail ridge spikes
        for (const [tz, ty] of [[-26, 21.5], [-36, 22.2], [-46, 24.5]]) {
          crystalShard(0.5, ty, tz, 0.5, ty + 6.5, tz - 4.0, 1.5, 0.9, (_x, _y, _z, t) => (
            t > 0.65 ? pal.iceTip : pal.icePale
          ), 'ice');
        }
        // Colossal crystalline spade-tail flukes (`ice`)
        crystalShard(0.5, 24.8, -52.5, 0.5, 31.0, -66.5, 2.6, 1.15, (_x, _y, _z, t) => (
          t > 0.68 ? pal.iceTip : pal.iceMid
        ), 'ice');
        for (const s of [-1, 1]) {
          crystalShard(0.5 + s * 1.4, 24.0, -50.0, 0.5 + s * 18.5, 26.8, -63.0, 2.5, 1.15, (_x, _y, _z, t) => (
            t > 0.65 ? pal.iceTip : t > 0.30 ? pal.icePale : pal.iceDeep
          ), 'ice');
        }
      });

      // 6-7. Heavy armored pale-sapphire wyrm talons grounded solidly at y = 0..1 (1 draw each: scale)
      for (const s of [-1, 1]) {
        const side = s < 0 ? 'L' : 'R';
        const cx = 0.5 + s * 6.8;
        const xLo = s < 0 ? -16 : 0;
        const xHi = s < 0 ? 1 : 17;
        part(`leg_${side}`, 'torso', [Math.round(cx), 20, 2], [xLo, 0, -10], [xHi, 24, 16], 'scale', ({ rod, box }) => {
          rod(
            [
              [cx, 21.0, 1.5, 3.2],
              [cx, 13.0, 0.0, 2.7],
              [cx, 6.2, 2.2, 2.6],
              [cx, 2.4, 3.2, 2.8],
            ],
            (x, y, z) => (Math.floor(y) % 3 === 0 ? pal.scaleDeep(x, y, z) : pal.scalePale(x, y, z)),
            'scale',
          );
          box(cx - 3.2, 0, 1.2, cx + 3.2, 1, 9.2, (x, y, z) => (
            y === 0 ? pal.clawDark : pal.scaleSapphire(x, y, z)
          ), 'scale');
          for (const [dx, tz] of [[-4.8, 11.8], [0, 13.2], [4.8, 11.8]]) {
            rod(
              [
                [cx + dx * 0.25, 1.5, 5.2, 1.55, 1.25, 1.55],
                [cx + dx, 0.9, tz, 1.15, 1.0, 1.25],
              ],
              (x, y, z, t) => (t > 0.65 || y === 0 ? pal.clawDark : pal.scaleSapphire(x, y, z)),
              'scale',
            );
          }
          rod(
            [
              [cx, 1.6, 1.5, 1.45, 1.25, 1.45],
              [cx, 1.0, -5.8, 1.15, 1.0, 1.2],
            ],
            (x, y, z, t) => (t > 0.62 || y === 0 ? pal.clawDark : pal.scaleSapphire(x, y, z)),
            'scale',
          );
        });
      }
    },
  });
}

export const ASSET_ENTRY = buildWorldBossEntry({
  id: ASSET_ID,
  name: '极光霜峰冰龙',
  nameEn: 'Frostpeak Aurora Wyrm',
  lore: '翱翔于凛峰冰脊绝顶的苍穹冰龙王。浅蓝宝石鳞躯覆着厚重雪脊，锯齿晶簇冰角高耸如冠，宽广的寒冰膜翼上流淌着青翠交织的极光符纹，凛蓝竖瞳俯瞰万里冻土。',
  biomeId: BIOME_ID,
  polityId: POLITY_ID,
  subBiomes: ['alpine_frost_ridge', 'glacier_alpine_tundra'],
  tier: 5,
  rarityTier: 4,
  rigCategory: 'winged_drake',
  sizeTier: 'colossal_world_boss_dragon',
  voxelSizeMeters: VS,
  bounds: Object.freeze({
    min: Object.freeze({ x: -3.222, y: 0, z: -1.926 }),
    max: Object.freeze({ x: 3.222, y: 3.24, z: 1.926 }),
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
      tag: 'frostpeak_aurora_wyrm_hitbox',
      bounds: Object.freeze({
        min: Object.freeze({ x: -1.48, y: 0, z: -2.25 }),
        max: Object.freeze({ x: 1.48, y: 3.15, z: 1.42 }),
      }),
    }),
  ]),
  sharedMaterialKeys: MATERIAL_KEYS,
  declaredPrimitives: 120,
  declaredVertices: 5950,
  declaredDrawCalls: 3,
  liveRigDrawCalls: 14,
  tags: ['fauna', 'boss', 'world_boss', 'raid', 'dragon', 'wyrm', 'aurora', 'glacial', 'winged', BIOME_ID],
  combatStats: {
    level: 20,
    maxHp: 2520,
    ac: 22,
    speed: 19.5,
    abilities: { STR: 25, DEX: 18, CON: 26, INT: 17, WIS: 19, CHA: 21 },
    actions: ['aurora_prism_beam', 'glacier_wing_tempest', 'permafrost_dive'],
    xpReward: 12400,
  },
  sockets: Object.freeze([
    Object.freeze({ socketId: 'head', parentBoneId: 'head', position: Object.freeze({ x: 0, y: 0.48, z: 0.46 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
    Object.freeze({ socketId: 'wing_l', parentBoneId: 'wing_L', position: Object.freeze({ x: -2.25, y: 0.88, z: -0.25 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
    Object.freeze({ socketId: 'wing_r', parentBoneId: 'wing_R', position: Object.freeze({ x: 2.25, y: 0.88, z: -0.25 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
    Object.freeze({ socketId: 'tail_fluke', parentBoneId: 'tail', position: Object.freeze({ x: 0, y: 0.30, z: -1.70 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
  ]),
  motionProfile: MOTION_PROFILE,
  motionFit: null,
  availableActions: WORLD_BOSS_WINGED_ACTIONS,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 4, lashHex: '#20476e', eyelidHex: '#3b76ad' },
    mouth: { bone: 'head', lipHex: '#89c2e6', backingHex: '#0b203b' },
    overlays: { eyeGlow01: 0.96, eyeGlowHex: '#5ce1ff' },
  },
  speciesTaxonomy: SPECIES_TAXONOMY,
  variantMatrix: VARIANT_MATRIX,
  discoveryMetaCfg: { rewardCategory: 'armor_relic' },
  iconRecipeCfg: { azimuthDeg: 36, elevationDeg: 18, primary: 'scale', secondary: 'ice', fixed: 'emissive_rune', climateTags: ['alpine', 'glacial', 'overworld_raid'] },
  buildVisual: buildFrostpeakAuroraWyrmVisual,
});

export const buildVisual = ASSET_ENTRY.buildVisual;
export const build = ASSET_ENTRY.build;
export const buildAtomicBuffers = ASSET_ENTRY.buildAtomicBuffers;
export default ASSET_ENTRY;
