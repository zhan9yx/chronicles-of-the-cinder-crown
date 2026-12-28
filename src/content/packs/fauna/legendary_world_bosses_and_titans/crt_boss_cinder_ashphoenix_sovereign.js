/**
 * @file src/content/packs/fauna/legendary_world_bosses_and_titans/crt_boss_cinder_ashphoenix_sovereign.js
 * Cinder Ash-Phoenix Sovereign (`crt_boss_cinder_ashphoenix_sovereign`).
 * Biome: `cinder_charred_thicket` (vs = 0.036m).
 *
 * Colossal volcanic phoenix-dragon world boss (`winged_drake`, 7 solid bones + root, 14 drawCalls):
 * - Armored volcanic charcoal-and-crimson torso (`scale`) draped in a blazing
 *   ash-crimson shoulder mantle ruff (`feather`) and split over a glowing
 *   furnace-heart ribcage (`emissive_rune`, zero static fluids).
 * - Sinuous scaled neck rising to a crested dragon-phoenix head framed by
 *   swept obsidian-glass crown horns (`glaze`), hooked obsidian beak, blazing
 *   crown crest tip, and symmetric `4x4x2` molten-gold `emissive_rune` eyes.
 * - Sweeping high-arch volcanic wings (`wing_L`, `wing_R`) layering dark ash
 *   and crimson coverts (`feather`) into 7 fiery golden-amber primary flame
 *   plumes (`emissive_rune`).
 * - Long streaming phoenix-dragon tail (`tail`) ending in triple forked fiery
 *   spade plumes, perched on heavy obsidian-armored talons (`leg_L`, `leg_R`).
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

export const ASSET_ID = 'crt_boss_cinder_ashphoenix_sovereign';
export const BIOME_ID = 'cinder_charred_thicket';
export const POLITY_ID = 'marches_ironthorn';
export const VOXEL_SIZE_METERS = 0.036;
const VS = VOXEL_SIZE_METERS;

const MATERIAL_KEYS = Object.freeze(['scale', 'feather', 'glaze', 'emissive_rune', 'eye_luminous']);
const HEAD_PIVOT = Object.freeze([1, 50, 10]);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'pyroclastic_phoenix_dragon_titan',
  archetype: 'cinder_sovereign_wyrm',
  intelligenceTier: 'High',
  dignityTier: 'FrontierWorldBoss',
});

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Slit',
  nocturnalDilate: true,
  nightGlow: 0.96,
  moodTint: Object.freeze([1.0, 0.72, 0.14]),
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
  irisHex: '#ffbf2e',
  eyelidHex: '#2b1214',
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
  strideHz: 1.02,
  sway: 0.036,
  lateral: 0.020,
  counter: 0.044,
  tailLag: 0.80,
  wingLag: 0.52,
  crestLag: 0.34,
  breathHz: 0.32,
  breath: 0.022,
  curiosity: 0.24,
  windup: 0.42,
  strike: 0.18,
  recovery: 0.46,
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    id: 'ashphoenix_cinder_sovereign',
    look: Object.freeze({ form: 'cinder_sovereign', biome: BIOME_ID }),
    summaryZh: '烬灰凰龙皇：黑曜炭鳞熔炉胸核、赤绯炎翎巨翼、黑曜王冠双角与炽金裂瞳',
  }),
  Object.freeze({
    id: 'ashphoenix_whitefire_seraph',
    look: Object.freeze({ form: 'whitefire_seraph', biome: 'volcanic_cinder_badlands' }),
    summaryZh: '白烬苍炎凰皇：玄铁银灰龙甲、苍白金辉烈焰长翎、琉璃玄角与曜白金眸',
  }),
]);

const P_CINDER = Object.freeze({
  scaleObs: paint('ashlar', 0x1e191c, { variance: 0.045 }),
  scaleChar: paint('ashlar', 0x332729, { variance: 0.05 }),
  scaleCrimson: paint('ashlar', 0x6b201d, { variance: 0.05 }),
  scaleBelly: paint('ashlar', 0x4f3028, { variance: 0.045 }),
  clawDark: 0x181316,
  featherSoot: paint('feather', 0x24191b, { variance: 0.04 }),
  featherAsh: paint('feather', 0x4a2422, { variance: 0.045 }),
  featherCrimson: paint('feather', 0x9c241b, { variance: 0.05 }),
  featherScarlet: paint('feather', 0xd6451e, { variance: 0.045 }),
  featherGold: paint('feather', 0xf0a629, { variance: 0.04 }),
  hornBase: paint('glaze', 0x1b151c, { variance: 0.025 }),
  hornEdge: paint('glaze', 0x4a353c, { variance: 0.03 }),
  hornTip: paint('glaze', 0x82442e, { variance: 0.03 }),
  emberCore: 0xfff6c7,
  emberGold: 0xffc633,
  emberOrange: 0xff6e1a,
  emberDeep: 0xc92a14,
  eyeIris: 0xffbf2e,
  eyeLight: 0xffe87d,
  eyeDark: 0xc9520e,
  eyePupil: 0x1f0c09,
  eyeGlint: 0xfffef2,
  socketBack: 0x261214,
});

const P_WHITEFIRE = Object.freeze({
  ...P_CINDER,
  scaleObs: paint('ashlar', 0x222630, { variance: 0.045 }),
  scaleChar: paint('ashlar', 0x3b4252, { variance: 0.05 }),
  scaleCrimson: paint('ashlar', 0x6f5b66, { variance: 0.05 }),
  featherSoot: paint('feather', 0x2a2d36, { variance: 0.04 }),
  featherAsh: paint('feather', 0x52525e, { variance: 0.045 }),
  featherCrimson: paint('feather', 0x9e7d82, { variance: 0.05 }),
  featherScarlet: paint('feather', 0xdcb48a, { variance: 0.045 }),
  featherGold: paint('feather', 0xf5e2b8, { variance: 0.04 }),
  hornBase: paint('glaze', 0x1c222e, { variance: 0.025 }),
  hornEdge: paint('glaze', 0x536278, { variance: 0.03 }),
  hornTip: paint('glaze', 0xa6bfd6, { variance: 0.03 }),
  emberCore: 0xffffff,
  emberGold: 0x9cf2ff,
  emberOrange: 0x45b8f5,
  emberDeep: 0x2d6fd6,
  eyeIris: 0xffdf6b,
  eyeLight: 0xfff7c2,
  eyeDark: 0x9c6e18,
});

function drawPhoenixDragonWing(helpers, s, pal) {
  const { point, rod, featherBlade } = helpers;
  const xOf = (u) => 0.5 + s * u;

  // Massive high-arching volcanic phoenix-dragon wing arm (`feather`)
  rod(
    [
      [xOf(6.0), 42.0, 4.0, 3.8],
      [xOf(18.0), 54.0, 7.0, 3.4],
      [xOf(33.0), 67.0, 5.5, 3.0],
      [xOf(48.0), 75.5, -1.5, 2.5],
      [xOf(62.0), 79.0, -9.5, 2.0],
    ],
    (x, y, z, t) => (t > 0.72 ? pal.featherGold(x, y, z) : t > 0.35 ? pal.featherCrimson(x, y, z) : pal.featherAsh(x, y, z)),
    'feather',
  );
  // Swept charcoal dragon wing-thumb talon spike protruding at wrist bend
  rod(
    [
      [xOf(32.5), 68.0, 6.2, 2.0],
      [xOf(35.0), 74.5, 9.8, 1.5],
      [xOf(36.2), 78.8, 12.2, 1.2],
    ],
    (x, y, z, t) => (t > 0.65 ? pal.featherGold(x, y, z) : pal.featherSoot(x, y, z)),
    'feather',
  );

  // Broad sweeping multi-layered ash-and-crimson wing covert deck (3 vox thick)
  for (let u = 6; u <= 58; u += 1) {
    const ut = (u - 6) / 52;
    const yLead = 42.0 + Math.sin(Math.min(1, ut * 0.94) * Math.PI * 0.54) * 36.5;
    const zLead = 4.0 + Math.sin(ut * Math.PI) * 4.2 - ut * 12.5;
    const chord = 23.5 * (1 - ut * 0.38) + Math.sin(ut * Math.PI) * 6.5;
    const steps = Math.ceil(chord);
    for (let dz = 0; dz <= steps; dz += 1) {
      const vt = dz / Math.max(1, steps);
      const z = zLead - dz;
      const y = yLead + Math.sin(vt * Math.PI) * 2.0 - vt * (13.5 + ut * 5.0);
      const scallop = Math.sin(u * 0.65 + Math.floor(vt * 4.0) * 1.4);
      let col;
      let mat = 'feather';
      if (vt > 0.84 && ut > 0.25 && scallop > 0.1) {
        col = vt > 0.92 ? pal.emberGold : pal.emberOrange;
        mat = 'emissive_rune';
      } else if (vt < 0.22) {
        col = scallop > 0.15 ? pal.featherScarlet(u, y, z) : pal.featherCrimson(u, y, z);
      } else if (vt < 0.58) {
        col = scallop > 0.08 ? pal.featherCrimson(u, y, z) : pal.featherAsh(u, y, z);
      } else {
        col = pal.featherSoot(u, y, z);
      }
      for (let dy = -1; dy <= 1; dy += 1) {
        if (mat === 'emissive_rune') {
          point(xOf(u), y + dy, z, dy === 0 ? col : pal.emberDeep, 'emissive_rune');
        } else {
          point(xOf(u), y + dy, z, dy === -1 ? pal.featherSoot(u, y + dy, z) : col, 'feather');
        }
      }
    }
  }

  // 7 sweeping fiery phoenix primary flame-plume blades (`feather` -> `emissive_rune`)
  const primaries = [
    [50.0, 77.5, -2.5, 69.5, 84.5, -10.0, 86.0, 89.5, -16.5, 4.3, 2.2],
    [46.0, 73.5, -4.5, 66.0, 76.8, -13.5, 82.0, 78.5, -21.5, 4.5, 2.25],
    [41.0, 68.5, -6.5, 60.0, 69.2, -17.0, 74.5, 68.5, -26.0, 4.5, 2.3],
    [35.0, 63.0, -8.0, 52.0, 61.0, -19.8, 64.5, 58.2, -29.0, 4.5, 2.3],
    [28.5, 57.0, -8.5, 42.5, 52.2, -21.5, 53.0, 47.8, -30.5, 4.4, 2.25],
    [21.0, 50.5, -8.5, 32.5, 44.2, -21.8, 40.5, 38.8, -30.0, 4.3, 2.2],
    [13.5, 44.5, -7.8, 21.5, 37.5, -20.5, 27.5, 31.8, -27.5, 4.2, 2.1],
  ];
  for (let i = 0; i < primaries.length; i += 1) {
    const [u0, y0, z0, um, ym, zm, u1, y1, z1, wMid, wTip] = primaries[i];
    featherBlade({
      p0: [xOf(u0), y0, z0],
      pMid: [xOf(um), ym, zm],
      p1: [xOf(u1), y1, z1],
      chordVec: [0.22 * s, 0.35, -1],
      widthRoot: 3.4,
      widthMid: wMid,
      widthTip: wTip,
      thick: 1.55,
      mat: 'feather',
      shadeFn: (x, y, z, t, wt) => {
        if (t > 0.56) {
          return {
            color: t > 0.84 ? pal.emberCore : t > 0.70 ? pal.emberGold : pal.emberOrange,
            mat: 'emissive_rune',
          };
        }
        if (t > 0.42 && Math.abs(wt) > 0.48) {
          return { color: pal.emberDeep, mat: 'emissive_rune' };
        }
        if (Math.abs(wt) > 0.55) return pal.featherScarlet(x, y, z);
        return i % 2 === 0 ? pal.featherCrimson(x, y, z) : pal.featherAsh(x, y, z);
      },
    });
  }
}

export function buildCinderAshphoenixSovereignVisual(ctx = {}) {
  const form = ctx.look?.form || 'cinder_sovereign';
  const pal = form === 'whitefire_seraph' ? P_WHITEFIRE : P_CINDER;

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
    postComplete: (handle) => attachWingedBossMotion(handle, VS, { flapFreq: 4.5, breathFreq: 1.35 }),
    sculpt(part) {
      // 1. Torso: volcanic charcoal/crimson armored body, blazing furnace heart, shoulder feather ruff (3 draws)
      part('torso', 'root', [1, 32, 0], [-20, 14, -26], [21, 58, 22], 'scale', ({ ellipsoid, rod, box }) => {
        for (let i = 0; i <= 30; i += 1) {
          const t = i / 30;
          const cy = 22.0 + t * 26.0;
          const cz = -15.5 + t * 26.0;
          const rx = 7.4 + Math.sin(t * Math.PI) * 5.0;
          const ry = 6.8 + Math.sin(t * Math.PI) * 4.4;
          const rz = 8.2 + Math.sin(t * Math.PI) * 4.4;
          ellipsoid(0.5, cy, cz, rx, ry, rz, (x, y, z, _nx, ny, nz) => {
            const mx = x < 1 ? 1 - x : x;
            const n = hash3(mx, y, z, 41);
            // Blazing furnace heart tucked inside the front ribcage
            if (nz > 0.56 && t > 0.42 && t < 0.88 && Math.abs(x - 0.5) <= 4.8) {
              const ribBar = Math.floor(y) % 4 === 0 && Math.abs(x - 0.5) > 2.2;
              if (!ribBar) {
                const dist = Math.hypot(x - 0.5, (y - 39.5) * 0.8);
                return {
                  color: dist < 2.6 ? pal.emberCore : dist < 4.5 ? pal.emberGold : pal.emberOrange,
                  mat: 'emissive_rune',
                };
              }
            }
            // Volcanic dorsal ridge fissures glowing between armor plates
            if (ny > 0.82 && Math.abs(x - 0.5) <= 1.2 && Math.floor(i) % 5 === 0) {
              return { color: pal.emberOrange, mat: 'emissive_rune' };
            }
            if (ny < -0.35 || nz > 0.35) {
              return Math.floor(i) % 2 === 0 ? pal.scaleBelly(mx, y, z) : pal.scaleChar(mx, y, z);
            }
            if (ny > 0.50) return pal.scaleObs(mx, y, z);
            return n > 0.55 ? pal.scaleCrimson(mx, y, z) : pal.scaleChar(mx, y, z);
          }, 'scale');
        }
        // Armored obsidian furnace-rib cage bars straddling chest heart
        for (const ry of [35, 39, 43]) {
          for (const s of [-1, 1]) {
            rod(
              [
                [0.5 + s * 6.5, ry, 10.5, 1.4],
                [0.5 + s * 2.8, ry - 0.8, 15.8, 1.25],
              ],
              pal.scaleObs,
              'scale',
            );
          }
        }
        // Sweeping royal crimson-and-ember phoenix shoulder mantle ruff (`feather`)
        for (let k = -4; k <= 4; k += 1) {
          const ang = k * 0.34;
          const sx = 0.5 + Math.sin(ang) * 11.2;
          const sz = 2.0 + Math.cos(ang) * 8.5;
          const ex = 0.5 + Math.sin(ang) * 16.5;
          const ez = -2.5 + Math.cos(ang) * 6.5;
          rod(
            [
              [sx, 48.0, sz, 2.3],
              [ex, 43.0 - Math.abs(k) * 0.9, ez, 1.55],
            ],
            (x, y, z, t) => (t > 0.65 ? pal.featherScarlet(x, y, z) : t > 0.30 ? pal.featherCrimson(x, y, z) : pal.featherAsh(x, y, z)),
            'feather',
          );
        }
        // Towering obsidian dorsal spine ridges along back
        for (let k = 0; k < 5; k += 1) {
          const t = 0.16 + k * 0.15;
          const cy = 26.0 + t * 24.0;
          const cz = -13.0 + t * 23.0;
          rod(
            [
              [0.5, cy + 3.0, cz, 1.9],
              [0.5, cy + 9.2, cz - 4.0, 1.35],
            ],
            (_x, _y, _z, st) => (st > 0.72 ? { color: pal.emberGold, mat: 'emissive_rune' } : pal.scaleObs),
            'scale',
          );
        }
        // Heavy armored hip thigh cuffs overlapping articulated legs
        for (const s of [-1, 1]) {
          rod(
            [
              [0.5 + s * 6.4, 27.0, 1.5, 4.6],
              [0.5 + s * 6.8, 19.0, 2.0, 3.8],
            ],
            (x, y, z) => (y <= 21 ? pal.scaleObs(x, y, z) : pal.scaleCrimson(x, y, z)),
            'scale',
          );
        }
        // Rounded glowing molten furnace core nestled flush inside ribcage
        ellipsoid(0.5, 39.5, 13.0, 3.2, 4.2, 2.2, (x, y) => (
          Math.hypot(x - 0.5, (y - 39.5) * 0.8) < 2.1 ? pal.emberCore : pal.emberGold
        ), 'emissive_rune');
      });

      // 2. Head: sinuous neck, volcanic dragon-phoenix skull, obsidian crown horns, molten-gold eyes (3 draws)
      part('head', 'torso', HEAD_PIVOT, [-18, 42, -10], [19, 86, 40], 'scale', ({ ellipsoid, rod, crystalShard, placeSymmetricEyePair }) => {
        // Sinuous armored neck rising from chest furnace into noble crested head
        rod(
          [
            [0.5, 45.0, 8.2, 6.0, 5.4, 5.6],
            [0.5, 52.0, 12.2, 5.0, 4.8, 5.0],
            [0.5, 59.5, 14.5, 4.8, 4.8, 5.0],
          ],
          (x, y, z) => (z >= 14.5 ? pal.scaleBelly(x, y, z) : pal.scaleChar(x, y, z)),
          'scale',
        );
        // Sculpted flared volcanic dragon-phoenix skull
        ellipsoid(0.5, 63.0, 17.5, 8.4, 5.8, 6.6, (x, y, z, _nx, ny) => {
          const mx = x < 1 ? 1 - x : x;
          if (ny > 0.35) return pal.scaleObs(mx, y, z);
          if (ny < -0.35) return pal.scaleBelly(mx, y, z);
          return pal.scaleCrimson(mx, y, z);
        }, 'scale');
        // Hooked fierce phoenix-dragon upper beak & snout bridge
        rod(
          [
            [0.5, 63.2, 20.5, 4.2, 3.2, 3.4],
            [0.5, 61.4, 26.8, 3.3, 2.6, 3.0],
            [0.5, 59.8, 32.8, 2.1, 2.0, 2.2],
            [0.5, 56.8, 35.8, 1.45, 1.7, 1.4],
          ],
          (x, y, z, t) => (t > 0.72 ? pal.scaleObs(x, y, z) : y <= 60.5 ? pal.scaleBelly(x, y, z) : pal.scaleChar(x, y, z)),
          'scale',
        );
        // Lower razor jaw
        rod(
          [
            [0.5, 57.6, 20.0, 2.8, 1.5, 2.4],
            [0.5, 57.2, 29.0, 1.85, 1.3, 1.8],
          ],
          pal.scaleObs,
          'scale',
        );

        // Sweeping S-curved obsidian-glass sovereign dragon horns + temple flares (`glaze`)
        for (const s of [-1, 1]) {
          rod(
            [
              [0.5 + s * 5.0, 66.8, 16.0, 2.6],
              [0.5 + s * 9.8, 72.2, 8.2, 2.2],
              [0.5 + s * 14.5, 76.5, -2.5, 1.8],
              [0.5 + s * 16.2, 82.0, -7.8, 1.35],
            ],
            (x, y, z, t) => (t > 0.72 ? pal.hornTip(x, y, z) : t > 0.36 ? pal.hornEdge(x, y, z) : pal.hornBase(x, y, z)),
            'glaze',
          );
          rod(
            [
              [0.5 + s * 7.2, 62.5, 15.0, 2.0],
              [0.5 + s * 12.2, 65.8, 6.5, 1.55],
              [0.5 + s * 15.6, 68.2, -1.5, 1.15],
            ],
            (x, y, z, t) => (t > 0.65 ? pal.hornTip(x, y, z) : pal.hornBase(x, y, z)),
            'glaze',
          );
          // Fierce volcanic brow ridge cleanly behind front eye plane z = 20..21
          rod(
            [
              [0.5 + s * 3.0, 66.4, 19.2, 1.3],
              [0.5 + s * 6.0, 67.2, 18.6, 1.3],
              [0.5 + s * 8.2, 66.2, 16.8, 1.25],
            ],
            pal.scaleObs,
            'scale',
          );
        }
        // Sweeping sovereign dorsal obsidian crest arching cleanly backward
        rod(
          [
            [0.5, 67.5, 17.5, 2.2],
            [0.5, 73.2, 10.5, 1.85],
            [0.5, 77.2, 1.5, 1.4],
            [0.5, 79.8, -5.5, 1.15],
          ],
          (x, y, z, t) => (t > 0.65 ? pal.hornTip(x, y, z) : t > 0.32 ? pal.hornEdge(x, y, z) : pal.hornBase(x, y, z)),
          'glaze',
        );

        // Luminous molten-gold `4x4x2` symmetric slit eyes (`emissive_rune`)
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

      // 3-4. Towering volcanic ember-feathered phoenix-dragon wings (2 draws each: feather, emissive_rune)
      for (const s of [-1, 1]) {
        const side = s < 0 ? 'L' : 'R';
        const xLo = s < 0 ? -92 : 4;
        const xHi = s < 0 ? -3 : 93;
        part(`wing_${side}`, 'torso', [s < 0 ? -7 : 8, 42, 4], [xLo, 24, -36], [xHi, 94, 18], 'feather', (helpers) => {
          drawPhoenixDragonWing(helpers, s, pal);
        });
      }

      // 5. Long streaming ash-crimson tail with triple forked fiery spade-plumes (2 draws: feather, emissive_rune)
      part('tail', 'torso', [1, 22, -16], [-28, 6, -66], [29, 36, -10], 'feather', ({ rod, featherBlade }) => {
        rod(
          [
            [0.5, 22.0, -14.5, 4.8],
            [0.5, 18.8, -28.0, 3.6],
            [0.5, 20.5, -41.5, 2.7],
            [0.5, 24.0, -52.0, 2.0],
          ],
          (x, y, z, t) => (t > 0.65 ? pal.featherScarlet(x, y, z) : t > 0.30 ? pal.featherCrimson(x, y, z) : pal.featherAsh(x, y, z)),
          'feather',
        );
        // Central grand phoenix streamer plume
        featherBlade({
          p0: [0.5, 23.0, -48.5],
          pMid: [0.5, 27.5, -56.5],
          p1: [0.5, 32.8, -63.5],
          chordVec: [1, 0.15, 0],
          widthRoot: 3.2,
          widthMid: 5.4,
          widthTip: 2.3,
          thick: 1.55,
          mat: 'feather',
          shadeFn: (x, y, z, t) => (
            t > 0.42
              ? { color: t > 0.78 ? pal.emberCore : t > 0.60 ? pal.emberGold : pal.emberOrange, mat: 'emissive_rune' }
              : pal.featherCrimson(x, y, z)
          ),
        });
        // Twin swept side flame-tail streamers
        for (const s of [-1, 1]) {
          featherBlade({
            p0: [0.5 + s * 2.0, 21.5, -42.5],
            pMid: [0.5 + s * 14.0, 20.5, -53.0],
            p1: [0.5 + s * 25.0, 18.0, -62.5],
            chordVec: [0, 0.4, -1],
            widthRoot: 2.8,
            widthMid: 4.2,
            widthTip: 1.9,
            thick: 1.45,
            mat: 'feather',
            shadeFn: (x, y, z, t) => (
              t > 0.50
                ? { color: t > 0.82 ? pal.emberCore : pal.emberGold, mat: 'emissive_rune' }
                : pal.featherScarlet(x, y, z)
            ),
          });
        }
      });

      // 6-7. Heavy obsidian-armored dragon talons grounded solidly at y = 0..1 (1 draw each: scale)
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
            (x, y, z) => (Math.floor(y) % 3 === 0 ? pal.scaleObs(x, y, z) : pal.scaleChar(x, y, z)),
            'scale',
          );
          box(cx - 3.2, 0, 1.2, cx + 3.2, 1, 9.2, (x, y, z) => (
            y === 0 ? pal.clawDark : pal.scaleCrimson(x, y, z)
          ), 'scale');
          for (const [dx, tz] of [[-4.8, 11.8], [0, 13.2], [4.8, 11.8]]) {
            rod(
              [
                [cx + dx * 0.25, 1.5, 5.2, 1.55, 1.25, 1.55],
                [cx + dx, 0.9, tz, 1.15, 1.0, 1.25],
              ],
              (x, y, z, t) => (t > 0.65 || y === 0 ? pal.clawDark : pal.scaleChar(x, y, z)),
              'scale',
            );
          }
          rod(
            [
              [cx, 1.6, 1.5, 1.45, 1.25, 1.45],
              [cx, 1.0, -5.8, 1.15, 1.0, 1.2],
            ],
            (x, y, z, t) => (t > 0.62 || y === 0 ? pal.clawDark : pal.scaleChar(x, y, z)),
            'scale',
          );
        });
      }
    },
  });
}

export const ASSET_ENTRY = buildWorldBossEntry({
  id: ASSET_ID,
  name: '烬灰凰龙皇',
  nameEn: 'Cinder Ash-Phoenix Sovereign',
  lore: '盘踞于灰烬焦林火山祭坛上空的世界首领凰龙。黑曜炭鳞与赤绯羽披包裹着炽燃的胸腔熔炉，七道烬金烈焰主翼划破浓烟，黑曜王冠双角之下燃起洞穿暗夜的熔金竖瞳。',
  biomeId: BIOME_ID,
  polityId: POLITY_ID,
  subBiomes: ['cinder_charred_thicket', 'volcanic_cinder_badlands'],
  tier: 5,
  rarityTier: 4,
  rigCategory: 'winged_drake',
  sizeTier: 'colossal_world_boss_dragon',
  voxelSizeMeters: VS,
  bounds: Object.freeze({
    min: Object.freeze({ x: -3.168, y: 0, z: -1.854 }),
    max: Object.freeze({ x: 3.168, y: 3.312, z: 1.854 }),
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
      tag: 'cinder_ashphoenix_sovereign_hitbox',
      bounds: Object.freeze({
        min: Object.freeze({ x: -1.45, y: 0, z: -2.15 }),
        max: Object.freeze({ x: 1.45, y: 3.15, z: 1.35 }),
      }),
    }),
  ]),
  sharedMaterialKeys: MATERIAL_KEYS,
  declaredPrimitives: 120,
  declaredVertices: 5950,
  declaredDrawCalls: 3,
  liveRigDrawCalls: 14,
  tags: ['fauna', 'boss', 'world_boss', 'raid', 'dragon', 'phoenix', 'winged', BIOME_ID],
  combatStats: {
    level: 20,
    maxHp: 2450,
    ac: 21,
    speed: 20.0,
    abilities: { STR: 26, DEX: 18, CON: 25, INT: 16, WIS: 17, CHA: 22 },
    actions: ['furnace_nova_breath', 'ember_plume_storm', 'sovereign_talon_crash'],
    xpReward: 12000,
  },
  sockets: Object.freeze([
    Object.freeze({ socketId: 'head', parentBoneId: 'head', position: Object.freeze({ x: 0, y: 0.48, z: 0.46 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
    Object.freeze({ socketId: 'chest_furnace', parentBoneId: 'torso', position: Object.freeze({ x: 0, y: 0.28, z: 0.56 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
    Object.freeze({ socketId: 'wing_l', parentBoneId: 'wing_L', position: Object.freeze({ x: -2.15, y: 0.85, z: -0.25 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
    Object.freeze({ socketId: 'wing_r', parentBoneId: 'wing_R', position: Object.freeze({ x: 2.15, y: 0.85, z: -0.25 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
    Object.freeze({ socketId: 'tail_tip', parentBoneId: 'tail', position: Object.freeze({ x: 0, y: 0.28, z: -1.65 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
  ]),
  motionProfile: MOTION_PROFILE,
  motionFit: null,
  availableActions: WORLD_BOSS_WINGED_ACTIONS,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 4, lashHex: '#1e191c', eyelidHex: '#6b201d' },
    mouth: { bone: 'head', lipHex: '#4f3028', backingHex: '#1f0c09' },
    overlays: { eyeGlow01: 0.96, eyeGlowHex: '#ffbf2e' },
  },
  speciesTaxonomy: SPECIES_TAXONOMY,
  variantMatrix: VARIANT_MATRIX,
  discoveryMetaCfg: { rewardCategory: 'armor_relic' },
  iconRecipeCfg: { azimuthDeg: 36, elevationDeg: 18, primary: 'scale', secondary: 'feather', fixed: 'emissive_rune', climateTags: ['volcanic', 'cinder', 'overworld_raid'] },
  buildVisual: buildCinderAshphoenixSovereignVisual,
});

export const buildVisual = ASSET_ENTRY.buildVisual;
export const build = ASSET_ENTRY.build;
export const buildAtomicBuffers = ASSET_ENTRY.buildAtomicBuffers;
export default ASSET_ENTRY;
