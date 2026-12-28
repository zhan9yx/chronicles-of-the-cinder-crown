/**
 * @file src/content/packs/fauna/legendary_world_bosses_and_titans/crt_boss_sunspire_solarprism_sphinx.js
 * Sunspire Solar-Prism Sphinx Colossus (`crt_boss_sunspire_solarprism_sphinx`).
 * Biome: `amber_canyon_badlands` (vs = 0.035m).
 *
 * Regal colossal winged desert sphinx guardian (`winged_drake`, 7 solid bones + root, 14 drawCalls):
 * - Monumental seated Great-Sphinx lion torso (`ashlar` sandstone) with muscular
 *   crouched rear haunches & folded paws resting solidly at `y = 0..2`, draped in
 *   a gilded bronze royal usekh pectoral collar (`brass`) framing a faceted amber
 *   solar-prism chest core (`emissive_rune`).
 * - Noble sculpted sandstone sphinx visage & pharaonic beard framed by a broad
 *   striped royal lapis-lazuli (`glaze`) and burnished gold (`brass`) nemes
 *   headdress, crowned by a uraeus cobra & glowing solar-disk crest, with piercing
 *   symmetric `4x4x2` golden-amber `emissive_rune` eyes.
 * - Outstretched sweeping bronze-feathered sphinx wings (`wing_L`, `wing_R`) pairing
 *   gleaming `brass` leading spars with layered antique-bronze, sun-gold, cream,
 *   and lapis-tipped eagle plumes (`feather`).
 * - Sinuous S-curved sandstone lion tail (`tail`) and colossal outstretched
 *   sandstone lion forelegs (`leg_L`, `leg_R`) grounded firmly at `y = 0..2`.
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

export const ASSET_ID = 'crt_boss_sunspire_solarprism_sphinx';
export const BIOME_ID = 'amber_canyon_badlands';
export const POLITY_ID = 'neutral_steppe_nomad_khanate';
export const VOXEL_SIZE_METERS = 0.035;
const VS = VOXEL_SIZE_METERS;

const MATERIAL_KEYS = Object.freeze(['ashlar', 'brass', 'glaze', 'feather', 'emissive_rune', 'eye_luminous']);
const HEAD_PIVOT = Object.freeze([1, 46, 12]);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'solar_prism_sphinx_colossus',
  archetype: 'pharaonic_winged_guardian',
  intelligenceTier: 'High',
  dignityTier: 'FrontierWorldBoss',
});

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Slit',
  nocturnalDilate: false,
  nightGlow: 0.94,
  moodTint: Object.freeze([1.0, 0.78, 0.16]),
});

export const EYE_SOCKETS = buildSymmetricEyeSockets({
  headPivot: HEAD_PIVOT,
  voxelSize: VS,
  xInnerEven: 4,
  yEven: 54,
  zEven: 22,
  width: 4,
  height: 4,
  depth: 2,
  pupilShape: 'Slit',
  irisHex: '#ffbe26',
  eyelidHex: '#1b2b5e',
  nocturnal: false,
});

export const MOTION_PROFILE = Object.freeze({
  archetype: 'avian_winged',
  anatomicalPreset: 'avian',
  bendSign: -1,
  attackStyle: 'feline_pounce_rake',
  intelligenceTier: 'High',
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  idle: 'guard',
  strideHz: 0.92,
  sway: 0.032,
  lateral: 0.016,
  counter: 0.038,
  tailLag: 0.80,
  wingLag: 0.50,
  crestLag: 0.24,
  breathHz: 0.28,
  breath: 0.016,
  curiosity: 0.22,
  windup: 0.36,
  strike: 0.18,
  recovery: 0.40,
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    id: 'sphinx_lapis_sunspire',
    look: Object.freeze({ form: 'lapis_sunspire', biome: BIOME_ID }),
    summaryZh: '日尖棱光狮身像：暖金砂岩狮躯、青金鎏金法老头巾、青铜金羽巨翼与炽珀棱镜胸核',
  }),
  Object.freeze({
    id: 'sphinx_obsidian_eclipse',
    look: Object.freeze({ form: 'obsidian_eclipse', biome: 'red_mesa' }),
    summaryZh: '蚀日赤砂狮身像：绯砂白垩石躯、黑曜碧琉王冠巾、赤铜象牙双翼与曜金赤珀瞳',
  }),
]);

const P_LAPIS = Object.freeze({
  sandDark: paint('ashlar', 0x8a653c, { courseH: 4, blockW: 6, plane: 'xy', variance: 0.04 }),
  sandMid: paint('ashlar', 0xc29863, { courseH: 4, blockW: 6, plane: 'xy', variance: 0.045 }),
  sandLit: paint('ashlar', 0xe3c391, { courseH: 4, blockW: 6, plane: 'xy', variance: 0.035 }),
  sandTuft: paint('ashlar', 0x99702c, { variance: 0.04 }),
  brassDark: paint('metal', 0x7a5018, { variance: 0.035 }),
  brassMid: paint('metal', 0xc78f28, { variance: 0.035 }),
  brassLit: paint('metal', 0xf0c756, { variance: 0.025 }),
  lapisDark: paint('glaze', 0x102254, { variance: 0.03 }),
  lapisMid: paint('glaze', 0x1e449c, { variance: 0.035 }),
  lapisLit: paint('glaze', 0x3870c7, { variance: 0.03 }),
  featherBronze: paint('feather', 0x6b451c, { variance: 0.045 }),
  featherGold: paint('feather', 0xbd8328, { variance: 0.045 }),
  featherCream: paint('feather', 0xebd29b, { variance: 0.035 }),
  featherTip: paint('feather', 0x1e3c80, { variance: 0.04 }),
  solarCore: 0xfff8d4,
  solarGold: 0xffc838,
  solarAmber: 0xf5841b,
  eyeIris: 0xffbe26,
  eyeLight: 0xffea85,
  eyeDark: 0xb05b0e,
  eyePupil: 0x170e07,
  eyeGlint: 0xfffef5,
  socketBack: 0x261d14,
});

const P_ECLIPSE = Object.freeze({
  ...P_LAPIS,
  sandDark: paint('ashlar', 0x8a5f58, { courseH: 4, blockW: 6, plane: 'xy', variance: 0.04 }),
  sandMid: paint('ashlar', 0xc4958c, { courseH: 4, blockW: 6, plane: 'xy', variance: 0.045 }),
  sandLit: paint('ashlar', 0xe8c7bd, { courseH: 4, blockW: 6, plane: 'xy', variance: 0.035 }),
  brassDark: paint('metal', 0x6e3622, { variance: 0.035 }),
  brassMid: paint('metal', 0xb86640, { variance: 0.035 }),
  brassLit: paint('metal', 0xe8a57d, { variance: 0.025 }),
  lapisDark: paint('glaze', 0x12262e, { variance: 0.03 }),
  lapisMid: paint('glaze', 0x1c4e5c, { variance: 0.035 }),
  lapisLit: paint('glaze', 0x35828c, { variance: 0.03 }),
  featherTip: paint('feather', 0x1a3f4a, { variance: 0.04 }),
  solarGold: 0xffa838,
  solarAmber: 0xe64d1f,
  eyeIris: 0xff9f26,
});

function drawSphinxBronzeWing(helpers, s, pal) {
  const { point, rod, featherBlade } = helpers;
  const xOf = (u) => 0.5 + s * u;

  // Gleaming gilded-bronze wing leading spar & hammered shoulder arch (`brass`)
  rod(
    [
      [xOf(7.0), 40.0, 2.0, 3.6],
      [xOf(19.0), 53.0, 5.2, 3.2],
      [xOf(34.0), 66.0, 4.2, 2.7],
      [xOf(50.0), 73.5, -1.5, 2.2],
      [xOf(65.0), 76.0, -8.8, 1.8],
    ],
    (x, y, z, t) => (t > 0.72 ? pal.brassLit(x, y, z) : t > 0.30 ? pal.brassMid(x, y, z) : pal.brassDark(x, y, z)),
    'brass',
  );
  // Sculpted royal wing-bend brass medallion ridge
  rod(
    [
      [xOf(33.5), 67.0, 4.8, 2.2],
      [xOf(35.0), 72.5, 7.6, 1.5],
    ],
    pal.brassLit,
    'brass',
  );

  // Broad sweeping layered bronze-gold & cream eagle covert deck (3 vox thick)
  for (let u = 7; u <= 60; u += 1) {
    const ut = (u - 7) / 53;
    const yLead = 40.0 + Math.sin(Math.min(1, ut * 0.94) * Math.PI * 0.54) * 35.5;
    const zLead = 2.0 + Math.sin(ut * Math.PI) * 3.8 - ut * 11.5;
    const chord = 23.0 * (1 - ut * 0.38) + Math.sin(ut * Math.PI) * 6.0;
    const steps = Math.ceil(chord);
    for (let dz = 0; dz <= steps; dz += 1) {
      const vt = dz / Math.max(1, steps);
      const z = zLead - dz;
      const y = yLead + Math.sin(vt * Math.PI) * 1.8 - vt * (13.0 + ut * 4.5);
      const row = Math.floor(vt * 4.5);
      const featherBar = Math.sin(u * 0.7 + row * 1.5);
      let col;
      if (vt < 0.24) {
        col = featherBar > 0.1 ? pal.featherGold(u, y, z) : pal.featherBronze(u, y, z);
      } else if (vt < 0.58) {
        col = featherBar > 0.15 ? pal.featherCream(u, y, z) : pal.featherGold(u, y, z);
      } else if (vt < 0.85) {
        col = featherBar > 0.05 ? pal.featherBronze(u, y, z) : pal.featherGold(u, y, z);
      } else {
        col = pal.featherTip(u, y, z);
      }
      const dyLo = u <= 12 ? -2 : -1;
      for (let dy = dyLo; dy <= 1; dy += 1) {
        point(xOf(u), y + dy, z, dy <= -1 ? pal.featherBronze(u, y + dy, z) : col, 'feather');
      }
    }
  }

  // 7 sweeping gilded-bronze & lapis-tipped eagle primary wing blades (`feather`)
  const primaries = [
    [50.0, 75.0, -2.5, 69.0, 81.5, -9.5, 84.5, 86.0, -16.0, 4.4, 2.2],
    [46.0, 71.0, -4.5, 65.0, 74.5, -13.2, 80.5, 76.2, -21.0, 4.6, 2.25],
    [41.0, 66.0, -6.5, 59.0, 66.8, -16.5, 73.0, 66.0, -25.2, 4.6, 2.3],
    [35.0, 60.5, -7.8, 51.5, 59.0, -19.2, 63.0, 56.5, -28.0, 4.6, 2.3],
    [28.5, 54.8, -8.2, 42.5, 50.2, -20.8, 52.0, 46.0, -29.5, 4.5, 2.25],
    [21.0, 48.5, -8.2, 32.5, 42.5, -21.2, 39.5, 37.2, -29.2, 4.4, 2.2],
    [13.5, 42.8, -7.6, 21.5, 36.2, -20.0, 27.0, 30.8, -27.0, 4.3, 2.15],
  ];
  for (let i = 0; i < primaries.length; i += 1) {
    const [u0, y0, z0, um, ym, zm, u1, y1, z1, wMid, wTip] = primaries[i];
    featherBlade({
      p0: [xOf(u0), y0, z0],
      pMid: [xOf(um), ym, zm],
      p1: [xOf(u1), y1, z1],
      chordVec: [0.22 * s, 0.32, -1],
      widthRoot: 3.5,
      widthMid: wMid,
      widthTip: wTip,
      thick: 1.55,
      mat: 'feather',
      shadeFn: (x, y, z, t, wt) => {
        if (t > 0.72) return pal.featherTip(x, y, z);
        if (t > 0.38 || Math.abs(wt) > 0.55) return pal.featherGold(x, y, z);
        return i % 2 === 0 ? pal.featherCream(x, y, z) : pal.featherBronze(x, y, z);
      },
    });
  }
}

export function buildSunspireSolarprismSphinxVisual(ctx = {}) {
  const form = ctx.look?.form || 'lapis_sunspire';
  const pal = form === 'obsidian_eclipse' ? P_ECLIPSE : P_LAPIS;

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
    postComplete: (handle) => attachWingedBossMotion(handle, VS, { flapFreq: 4.1, breathFreq: 1.15, groundedHaunches: true }),
    sculpt(part) {
      // 1. Torso: monumental seated lion body, rear haunches at y=0..2, gilded usekh collar, solar-prism core (3 draws)
      part('torso', 'root', [1, 24, 0], [-20, 0, -34], [21, 52, 26], 'ashlar', ({ ellipsoid, rod, box }) => {
        // Long heroic sculpted sandstone lion torso sweeping forward & rising to proud broad chest
        for (let i = 0; i <= 32; i += 1) {
          const t = i / 32;
          const cy = 14.0 + Math.pow(t, 1.35) * 20.5;
          const cz = -20.0 + t * 32.0;
          const rx = 10.6 - Math.sin(t * Math.PI) * 1.4 + (t > 0.65 ? (t - 0.65) * 6.0 : 0);
          const ry = 8.4 + Math.sin(t * Math.PI) * 1.8 + (t > 0.6 ? (t - 0.6) * 5.2 : 0);
          const rz = 8.8;
          ellipsoid(0.5, cy, cz, rx, ry, rz, (x, y, z, _nx, ny) => {
            const mx = x < 1 ? 1 - x : x;
            const n = hash3(mx, y, z, 89);
            if (ny > 0.45) return pal.sandLit(mx, y, z);
            if (ny < -0.35) return pal.sandDark(mx, y, z);
            return n > 0.55 ? pal.sandLit(mx, y, z) : pal.sandMid(mx, y, z);
          }, 'ashlar');
        }
        // Muscular crouched rear lion haunches & sleek folded hind paws resting flush at y = 0..2
        for (const s of [-1, 1]) {
          ellipsoid(0.5 + s * 9.8, 12.8, -18.5, 6.4, 10.2, 10.5, (x, y, z, _nx, ny) => (
            ny > 0.35 ? pal.sandLit(x, y, z) : y <= 4 ? pal.sandDark(x, y, z) : pal.sandMid(x, y, z)
          ), 'ashlar');
          // Sculpted folded rear lion leg sweeping smoothly forward along the flank (zero flat brick!)
          rod(
            [
              [0.5 + s * 10.2, 5.2, -22.5, 5.0, 4.6, 5.6],
              [0.5 + s * 10.8, 2.8, -13.5, 4.2, 2.9, 5.0],
              [0.5 + s * 10.5, 2.0, -5.5, 3.8, 2.2, 4.4],
            ],
            (x, y, z) => (y >= 3.2 ? pal.sandLit(x, y, z) : y <= 1 ? pal.sandDark(x, y, z) : pal.sandMid(x, y, z)),
            'ashlar',
          );
          // Flat grounded rear lion paw pad (2 vox thick at y = 0..1)
          box(s < 0 ? -13 : 8, 0, -25, s < 0 ? -7 : 14, 1, -2, pal.sandDark, 'ashlar');
        }
        // Sculpted tucked lion belly arch curving organically off the ground above rear paws
        ellipsoid(0.5, 11.2, -7.5, 9.2, 6.6, 14.5, (x, y, z, _nx, ny) => (
          ny < -0.35 ? pal.sandDark(x, y, z) : pal.sandMid(x, y, z)
        ), 'ashlar');

        // Gilded bronze royal usekh pectoral collar & shoulder armor (`brass`)
        ellipsoid(0.5, 36.5, 11.5, 13.8, 8.8, 8.4, (x, y, z) => {
          if (Math.floor(y) % 3 === 0) return pal.brassDark(x, y, z);
          return y >= 39 ? pal.brassLit(x, y, z) : pal.brassMid(x, y, z);
        }, 'brass');
        // Royal dorsal gold spine strap running back between wings
        rod(
          [
            [0.5, 43.0, 6.0, 3.0],
            [0.5, 31.0, -8.0, 2.5],
            [0.5, 22.0, -22.0, 2.2],
          ],
          pal.brassMid,
          'brass',
        );
        // Sculpted golden bezel framing the solar-prism chest core
        box(-6, 29, 17, 7, 41, 21, (x, y, z) => (
          Math.abs(x - 0.5) >= 5.2 || y <= 30 || y >= 40 ? pal.brassLit(x, y, z) : pal.brassDark(x, y, z)
        ), 'brass');

        // Radiant faceted amber solar-prism chest core (`emissive_rune`)
        ellipsoid(0.5, 35.0, 21.0, 4.4, 5.2, 2.8, (x, y, z) => {
          const d = Math.hypot((x - 0.5) * 0.9, (y - 35.0) * 0.78);
          return d < 2.2 ? pal.solarCore : d < 3.6 ? pal.solarGold : pal.solarAmber;
        }, 'emissive_rune');
        // Side sun-ray slits projecting across chest collar
        for (const s of [-1, 1]) {
          box(s < 0 ? -10 : 7, 34, 18, s < 0 ? -6 : 11, 36, 19, pal.solarGold, 'emissive_rune');
        }
      });

      // 2. Head: noble sandstone visage, royal lapis & gold nemes headdress, uraeus sun-disk, amber eyes (4 draws)
      part('head', 'torso', HEAD_PIVOT, [-18, 36, -4], [19, 82, 34], 'ashlar', ({ ellipsoid, rod, box, placeSymmetricEyePair }) => {
        // Thick muscular upright sandstone sphinx neck
        rod(
          [
            [0.5, 40.0, 10.5, 8.2, 7.6, 7.8],
            [0.5, 49.0, 12.8, 7.2, 7.0, 7.2],
          ],
          pal.sandMid,
          'ashlar',
        );
        // Regal sculpted sandstone sphinx face & broad jawline
        ellipsoid(0.5, 55.5, 16.5, 8.8, 8.2, 7.6, (x, y, z, _nx, ny) => {
          const mx = x < 1 ? 1 - x : x;
          if (ny > 0.30) return pal.sandLit(mx, y, z);
          if (ny < -0.35) return pal.sandDark(mx, y, z);
          return pal.sandMid(mx, y, z);
        }, 'ashlar');
        // Strong pharaonic squared snout bridge & nose
        box(-2, 51, 22, 3, 56, 26, pal.sandLit, 'ashlar');
        box(-5, 47, 21, 6, 51, 25, pal.sandMid, 'ashlar');
        // Royal sculpted chin beard descending cleanly in alternating lapis & gold bands
        for (let by = 40; by <= 47; by += 1) {
          const isBand = Math.floor(by / 2) % 2 === 0;
          box(-2, by, 21, 3, by, 24, isBand ? pal.brassMid : pal.lapisMid, isBand ? 'brass' : 'glaze');
        }

        // Broad iconic pharaonic nemes headdress alternating royal lapis-lazuli (`glaze`) & gold (`brass`) stripes!
        for (let y = 40; y <= 67; y += 1) {
          const ty = (y - 40) / 27;
          const halfW = ty < 0.45 ? 11.2 + ty * 12.0 : 16.6 - (ty - 0.45) * 9.5;
          const zFront = ty < 0.50 ? 15.5 : 14.5 + (ty - 0.50) * 6.5;
          const zBack = 5.5 + (ty > 0.6 ? (ty - 0.6) * 5.0 : 0);
          const isGold = Math.floor(y / 2) % 2 === 0;
          const colFn = isGold
            ? (y >= 62 ? pal.brassLit : pal.brassMid)
            : (y >= 62 ? pal.lapisLit : y <= 46 ? pal.lapisDark : pal.lapisMid);
          const matKey = isGold ? 'brass' : 'glaze';
          box(Math.round(0.5 - halfW), y, Math.round(zBack), Math.round(0.5 + halfW), y, Math.round(zFront), colFn, matKey);
        }
        // Sculpted nemes front lappets framing cheeks cleanly outside eyes
        for (const s of [-1, 1]) {
          for (let y = 39; y <= 57; y += 1) {
            const isGold = Math.floor(y / 2) % 2 === 0;
            box(
              s < 0 ? -12 : 9,
              y,
              15,
              s < 0 ? -9 : 12,
              y,
              21,
              isGold ? pal.brassMid : pal.lapisMid,
              isGold ? 'brass' : 'glaze',
            );
          }
          // Heavy golden brow-diadem stripe cleanly above eyes (y = 60..62)
          box(s < 0 ? -9 : 1, 60, 21, s < 0 ? 0 : 10, 62, 23, pal.brassLit, 'brass');
        }
        // Royal golden uraeus cobra crest rising atop brow & cradling glowing solar-disk low on crown
        rod(
          [
            [0.5, 62.0, 22.0, 2.1],
            [0.5, 67.2, 22.2, 1.9],
            [0.5, 70.5, 19.8, 1.65],
          ],
          pal.brassLit,
          'brass',
        );
        ellipsoid(0.5, 70.0, 16.5, 4.6, 4.4, 2.2, pal.brassLit, 'brass');
        // Sweeping golden crescent bezel cradling solar-disk flush against nemes crown
        const ringNodes = [];
        for (let a = 0; a <= 16; a += 1) {
          const ang = (a / 16) * Math.PI * 2;
          ringNodes.push([0.5 + Math.cos(ang) * 4.8, 70.0 + Math.sin(ang) * 4.6, 16.5, 1.3]);
        }
        rod(ringNodes, pal.brassLit, 'brass');
        // Symmetric flanking solar corona rays (strictly off center bin 9 for exact L/R LOD1 parity)
        for (const s of [-1, 1]) {
          const rx0 = s > 0 ? 2 : -3;
          const rx1 = s > 0 ? 3 : -2;
          box(rx0, 69, 15, rx1, 72, 18, pal.solarCore, 'emissive_rune');
        }

        // Piercing golden-amber `4x4x2` symmetric slit eyes (`emissive_rune`)
        placeSymmetricEyePair({
          xInnerEven: 4,
          yEven: 54,
          zEven: 22,
          width: 4,
          height: 4,
          depth: 2,
          irisHex: pal.eyeIris,
          irisLightHex: pal.eyeLight,
          irisDarkHex: pal.eyeDark,
          pupilHex: pal.eyePupil,
          glintHex: pal.eyeGlint,
          socketBackHex: pal.socketBack,
          socketBackMat: 'ashlar',
          fierceSlit: true,
          mat: 'eye_luminous',
        });
      });

      // 3-4. Outstretched gilded-bronze & lapis-tipped sphinx wings (2 draws each: feather, brass)
      for (const s of [-1, 1]) {
        const side = s < 0 ? 'L' : 'R';
        const xLo = s < 0 ? -90 : 4;
        const xHi = s < 0 ? -3 : 91;
        part(`wing_${side}`, 'torso', [s < 0 ? -8 : 9, 40, 2], [xLo, 24, -36], [xHi, 90, 16], 'feather', (helpers) => {
          drawSphinxBronzeWing(helpers, s, pal);
        });
      }

      // 5. Graceful S-curved sandstone lion tail with sculpted golden-tinted lotus tuft (1 draw: ashlar)
      part('tail', 'torso', [1, 14, -26], [-14, 6, -62], [15, 38, -22], 'ashlar', ({ rod, ellipsoid }) => {
        rod(
          [
            [0.5, 14.0, -25.0, 3.6],
            [0.5, 11.5, -36.0, 2.8],
            [0.5, 16.5, -47.5, 2.3],
            [0.5, 26.5, -54.5, 1.9],
            [0.5, 33.5, -50.5, 1.8],
          ],
          (x, y, z, t) => (t > 0.72 ? pal.sandTuft(x, y, z) : y <= 14 ? pal.sandDark(x, y, z) : pal.sandMid(x, y, z)),
          'ashlar',
        );
        ellipsoid(0.5, 33.8, -50.2, 3.4, 3.8, 3.6, pal.sandTuft, 'ashlar');
      });

      // 6-7. Colossal outstretched sandstone lion forelegs grounded firmly at y = 0..2 (1 draw each: ashlar)
      for (const s of [-1, 1]) {
        const side = s < 0 ? 'L' : 'R';
        const cx = 0.5 + s * 9.5;
        const xLo = s < 0 ? -18 : 1;
        const xHi = s < 0 ? 0 : 19;
        part(`leg_${side}`, 'torso', [Math.round(cx), 18, 14], [xLo, 0, 8], [xHi, 24, 42], 'ashlar', ({ rod, box }) => {
          // Muscular upper shoulder sweeping down to regal horizontal Great-Sphinx forearm
          rod(
            [
              [cx, 19.5, 12.0, 4.8, 5.2, 5.0],
              [cx, 10.5, 15.5, 4.4, 4.8, 4.6],
              [cx, 4.5, 24.5, 4.2, 4.0, 4.8],
              [cx, 3.2, 34.0, 4.6, 3.4, 4.6],
            ],
            (x, y, z) => (
              z >= 27 && z <= 31
                ? pal.sandTuft(x, y, z)
                : y <= 2.5
                  ? pal.sandDark(x, y, z)
                  : pal.sandMid(x, y, z)
            ),
            'ashlar',
          );
          // Broad royal sandstone lion paw & 4 carved claw-toes grounded flush at y = 0..2
          box(Math.round(cx - 5.2), 0, 14, Math.round(cx + 5.2), 2, 36, (x, y, z) => (
            y >= 2 ? pal.sandLit(x, y, z) : pal.sandDark(x, y, z)
          ), 'ashlar');
          for (const dx of [-3.6, -1.2, 1.2, 3.6]) {
            box(Math.round(cx + dx - 0.8), 0, 36, Math.round(cx + dx + 0.8), 2, 39, (x, y, z) => (
              y === 2 ? pal.sandLit(x, y, z) : pal.sandDark(x, y, z)
            ), 'ashlar');
          }
        });
      }
    },
  });
}

export const ASSET_ENTRY = buildWorldBossEntry({
  id: ASSET_ID,
  name: '日尖棱光狮身像',
  nameEn: 'Sunspire Solar-Prism Sphinx Colossus',
  lore: '镇守琥珀峡谷古神庙广场的巨型砂岩有翼狮身守卫。青金琉璃与鎏金条纹法老头巾高耸如冠，鎏金青铜双翼舒展蔽日，胸前琥珀日棱核心在荒漠烈阳下散发出穿透沙暴的金色神芒。',
  biomeId: BIOME_ID,
  polityId: POLITY_ID,
  subBiomes: ['amber_canyon_badlands', 'red_mesa'],
  tier: 5,
  rarityTier: 4,
  rigCategory: 'winged_drake',
  sizeTier: 'colossal_world_boss_sphinx',
  voxelSizeMeters: VS,
  bounds: Object.freeze({
    min: Object.freeze({ x: -3.01, y: 0, z: -1.68 }),
    max: Object.freeze({ x: 3.01, y: 3.08, z: 1.68 }),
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
      tag: 'sunspire_solarprism_sphinx_hitbox',
      bounds: Object.freeze({
        min: Object.freeze({ x: -1.42, y: 0, z: -1.95 }),
        max: Object.freeze({ x: 1.42, y: 2.95, z: 1.38 }),
      }),
    }),
  ]),
  sharedMaterialKeys: MATERIAL_KEYS,
  declaredPrimitives: 120,
  declaredVertices: 5950,
  declaredDrawCalls: 3,
  liveRigDrawCalls: 14,
  tags: ['fauna', 'boss', 'world_boss', 'raid', 'sphinx', 'colossus', 'solar', 'winged', BIOME_ID],
  combatStats: {
    level: 20,
    maxHp: 2640,
    ac: 22,
    speed: 17.5,
    abilities: { STR: 26, DEX: 16, CON: 26, INT: 20, WIS: 21, CHA: 24 },
    actions: ['solar_prism_lance', 'gilded_wing_gale', 'pharaoh_pounce_rake'],
    xpReward: 12600,
  },
  sockets: Object.freeze([
    Object.freeze({ socketId: 'head', parentBoneId: 'head', position: Object.freeze({ x: 0, y: 0.44, z: 0.42 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
    Object.freeze({ socketId: 'solar_prism', parentBoneId: 'torso', position: Object.freeze({ x: 0, y: 0.38, z: 0.72 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
    Object.freeze({ socketId: 'wing_l', parentBoneId: 'wing_L', position: Object.freeze({ x: -2.05, y: 0.80, z: -0.22 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
    Object.freeze({ socketId: 'wing_r', parentBoneId: 'wing_R', position: Object.freeze({ x: 2.05, y: 0.80, z: -0.22 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
  ]),
  motionProfile: MOTION_PROFILE,
  motionFit: null,
  availableActions: WORLD_BOSS_WINGED_ACTIONS,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 4, lashHex: '#102254', eyelidHex: '#1e449c' },
    mouth: { bone: 'head', lipHex: '#c29863', backingHex: '#170e07' },
    overlays: { eyeGlow01: 0.94, eyeGlowHex: '#ffbe26' },
  },
  speciesTaxonomy: SPECIES_TAXONOMY,
  variantMatrix: VARIANT_MATRIX,
  discoveryMetaCfg: { rewardCategory: 'armor_relic' },
  iconRecipeCfg: { azimuthDeg: 34, elevationDeg: 16, primary: 'ashlar', secondary: 'brass', fixed: 'glaze', climateTags: ['desert', 'canyon', 'overworld_raid'] },
  buildVisual: buildSunspireSolarprismSphinxVisual,
});

export const buildVisual = ASSET_ENTRY.buildVisual;
export const build = ASSET_ENTRY.build;
export const buildAtomicBuffers = ASSET_ENTRY.buildAtomicBuffers;
export default ASSET_ENTRY;
