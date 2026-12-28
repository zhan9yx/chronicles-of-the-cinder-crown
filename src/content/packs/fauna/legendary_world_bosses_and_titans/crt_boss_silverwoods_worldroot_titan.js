/**
 * @file src/content/packs/fauna/legendary_world_bosses_and_titans/crt_boss_silverwoods_worldroot_titan.js
 * Silverwoods Worldroot Titan (`crt_boss_silverwoods_worldroot_titan`).
 * Biome: `whispering_forest` (vs = 0.036m).
 *
 * Towering ancient gnarled heartwood treant colossus (`biped`, 6 solid bones + root, 14 drawCalls):
 * - Massive twisted silver-brown ancient heartwood trunk (`timber`) holding a
 *   carved standing-stone monolith chest ward (`stone`) inscribed with glowing
 *   emerald leyline veins (`emissive_rune`), crowned with sprawling blossom-laden
 *   living shoulder canopies (`foliage`).
 * - Ancient bark visage (`head`, `timber`) with sweeping multi-tine antler
 *   boughs topped by a flowering canopy (`foliage`), overhanging mossy brows kept
 *   cleanly above twin blazing forest-gold `4x4x2` `emissive_rune` eyes.
 * - Left gnarled bough-arm (`arm_L`) draped in moss and blossoms; right titanic
 *   root war-club arm (`arm_R`) clutching a glowing emerald leyline core stone.
 * - Sprawling ancient mossy root-pillar feet (`leg_L`, `leg_R`) grounded solidly
 *   on 4 wide buttress root-toes at `y = 0..2`.
 */

import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  DEFAULT_WORLD_BOSS_BIPED_LIMITS,
  WORLD_BOSS_BIPED_ACTIONS,
  attachBipedBossMotion,
  buildSymmetricEyeSockets,
  buildWorldBossEntry,
  buildWorldBossRig,
  hash3,
} from './worldBossRigKit.js';

export const ASSET_ID = 'crt_boss_silverwoods_worldroot_titan';
export const BIOME_ID = 'whispering_forest';
export const POLITY_ID = 'concord_emerald_bough';
export const VOXEL_SIZE_METERS = 0.036;
const VS = VOXEL_SIZE_METERS;

const MATERIAL_KEYS = Object.freeze(['timber', 'stone', 'foliage', 'emissive_rune', 'eye_luminous']);
const HEAD_PIVOT = Object.freeze([1, 66, 2]);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'elder_worldroot_treant_titan',
  archetype: 'ancient_grove_colossus',
  intelligenceTier: 'High',
  dignityTier: 'FrontierWorldBoss',
});

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: false,
  nightGlow: 0.94,
  moodTint: Object.freeze([1.0, 0.80, 0.24]),
});

export const EYE_SOCKETS = buildSymmetricEyeSockets({
  headPivot: HEAD_PIVOT,
  voxelSize: VS,
  xInnerEven: 4,
  yEven: 70,
  zEven: 10,
  width: 4,
  height: 4,
  depth: 2,
  pupilShape: 'Round',
  irisHex: '#ffd13d',
  eyelidHex: '#332820',
  nocturnal: true,
});

export const MOTION_PROFILE = Object.freeze({
  archetype: 'biped',
  anatomicalPreset: 'humanoid',
  bendSign: 1,
  attackStyle: 'club_overhead',
  intelligenceTier: 'High',
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  idle: 'guard',
  strideHz: 0.56,
  sway: 0.034,
  lateral: 0.014,
  counter: 0.044,
  breathHz: 0.22,
  breath: 0.014,
  curiosity: 0.16,
  windup: 0.52,
  strike: 0.22,
  recovery: 0.56,
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    id: 'worldroot_spring_blossom',
    look: Object.freeze({ form: 'spring_blossom', biome: BIOME_ID }),
    summaryZh: '银林古根树神：银褐盘根神木、立石胸碑与翠脉灵纹、繁花肩冠与林金双瞳',
  }),
  Object.freeze({
    id: 'worldroot_autumn_gilded',
    look: Object.freeze({ form: 'autumn_gilded', biome: 'fey_grove' }),
    summaryZh: '金秋古木巨灵：深胡桃苍木、青苔古碑、流金丹枫华盖与翠光琥珀眸',
  }),
]);

const P_SPRING = Object.freeze({
  barkDark: paint('timber', 0x382d25, { variance: 0.05 }),
  barkMid: paint('timber', 0x5c4a3c, { variance: 0.055 }),
  barkSilver: paint('timber', 0x857566, { variance: 0.045 }),
  barkMoss: paint('timber', 0x456338, { variance: 0.05 }),
  stoneDark: paint('ashlar', 0x4a5250, { courseH: 3, blockW: 4, plane: 'xy', variance: 0.05 }),
  stoneMid: paint('ashlar', 0x6f7a76, { courseH: 3, blockW: 4, plane: 'xy', variance: 0.05 }),
  stoneLit: paint('ashlar', 0x9aa69f, { courseH: 3, blockW: 4, plane: 'xy', variance: 0.04 }),
  leafDeep: paint('plaster', 0x1e522d, { variance: 0.055 }),
  leafMid: paint('plaster', 0x348243, { variance: 0.055 }),
  leafLit: paint('plaster', 0x64b35d, { variance: 0.045 }),
  blossomWhite: paint('plaster', 0xf2e9f0, { variance: 0.03 }),
  blossomPink: paint('plaster', 0xe8a0be, { variance: 0.04 }),
  leyCore: 0xd9ffe8,
  leyBright: 0x42ff94,
  leyDeep: 0x129958,
  eyeIris: 0xffd13d,
  eyeLight: 0xfff099,
  eyeDark: 0xb87312,
  eyePupil: 0x261a08,
  eyeGlint: 0xfffef5,
  socketBack: 0x292018,
});

const P_AUTUMN = Object.freeze({
  ...P_SPRING,
  barkDark: paint('timber', 0x2e221b, { variance: 0.05 }),
  barkMid: paint('timber', 0x4d3729, { variance: 0.055 }),
  barkSilver: paint('timber', 0x735640, { variance: 0.045 }),
  leafDeep: paint('plaster', 0x6b2814, { variance: 0.055 }),
  leafMid: paint('plaster', 0xb8521c, { variance: 0.055 }),
  leafLit: paint('plaster', 0xe69e2e, { variance: 0.045 }),
  blossomWhite: paint('plaster', 0xf7dca3, { variance: 0.03 }),
  blossomPink: paint('plaster', 0xd96b38, { variance: 0.04 }),
  leyBright: 0x3df5cf,
  leyDeep: 0x0f8a85,
  eyeIris: 0xffb32e,
});

function isLeylineChestSigil(x, y) {
  const dx = Math.abs(x - 0.5);
  // Carved elder tree-of-life rune inside the standing-stone chest ward
  if (dx <= 1.0 && y >= 33 && y <= 57) return true;
  if (y >= 41 && y <= 51 && Math.abs(dx - (y - 39) * 0.72) <= 1.05 && dx <= 7.8) return true;
  if (y >= 34 && y <= 40 && Math.abs(dx - (41 - y) * 0.65) <= 1.0 && dx <= 5.5) return true;
  const ring = Math.hypot(dx, (y - 46) * 0.85);
  if (ring >= 6.8 && ring <= 8.1) return true;
  return false;
}

function drawBlossomCluster(ellipsoid, cx, cy, cz, rx, ry, rz, pal, seed) {
  ellipsoid(cx, cy, cz, rx, ry, rz, (x, y, z, _nx, ny) => {
    const n = hash3(x, y, z, seed);
    if (ny > 0.25 && n > 0.76) return pal.blossomWhite(x, y, z);
    if (ny > 0.15 && n > 0.62) return pal.blossomPink(x, y, z);
    if (ny > 0.35) return pal.leafLit(x, y, z);
    return ny < -0.25 ? pal.leafDeep(x, y, z) : pal.leafMid(x, y, z);
  }, 'foliage');
}

export function buildSilverwoodsWorldrootTitanVisual(ctx = {}) {
  const form = ctx.look?.form || 'spring_blossom';
  const pal = form === 'autumn_gilded' ? P_AUTUMN : P_SPRING;
  const HC = 0.5;

  return buildWorldBossRig({
    id: ASSET_ID,
    voxelSizeMeters: VS,
    archetype: 'biped',
    ctx,
    motionProfile: MOTION_PROFILE,
    availableActions: WORLD_BOSS_BIPED_ACTIONS,
    limits: DEFAULT_WORLD_BOSS_BIPED_LIMITS,
    materialKeys: MATERIAL_KEYS,
    eyeSockets: EYE_SOCKETS,
    speciesTaxonomy: SPECIES_TAXONOMY,
    postComplete: (handle) => attachBipedBossMotion(handle, VS, { heaveMul: 0.22, speed: 1.38, swingMul: 0.94 }),
    sculpt(part) {
      // 1. Torso: gnarled heartwood trunk, carved standing-stone chest ward, emerald leyline veins, blossom canopy (4 draws)
      part('torso', 'root', [1, 40, 0], [-38, 18, -26], [39, 86, 24], 'timber', ({ torsoLoft, ellipsoid, rod, box }) => {
        torsoLoft(
          [
            { y: 22, cx: HC, cz: 0, rx: 13.0, rzF: 9.8, rzB: 10.2, p: 2.3 },
            { y: 34, cx: HC, cz: 0, rx: 12.6, rzF: 10.0, rzB: 10.2, p: 2.35 },
            { y: 48, cx: HC, cz: 0.6, rx: 18.2, rzF: 12.6, rzB: 12.2, p: 2.5 },
            { y: 60, cx: HC, cz: 1.0, rx: 20.6, rzF: 13.4, rzB: 13.2, p: 2.6 },
            { y: 67, cx: HC, cz: 1.2, rx: 12.4, rzF: 9.8, rzB: 10.2, p: 2.4 },
          ],
          (x, y, z, nx, nz) => {
            // Spiral organic bark grooves using polar wave
            const ang = Math.atan2(z, x - HC);
            const ridge = Math.sin(ang * 10.0 + y * 0.22);
            if (nz < -0.78 && Math.abs(x - HC) <= 5.5 && Math.abs(ridge) > 0.88 && y >= 28 && y <= 58) {
              return { color: pal.leyBright, mat: 'emissive_rune' };
            }
            if (ridge > 0.45) return { color: pal.barkSilver(x, y, z), mat: 'timber' };
            if (ridge < -0.45) return { color: pal.barkDark(x, y, z), mat: 'timber' };
            return { color: Math.abs(nx) > 0.72 && y >= 50 ? pal.barkMoss(x, y, z) : pal.barkMid(x, y, z), mat: 'timber' };
          },
          'timber',
        );

        // Carved arched standing-stone monolith chest ward bound directly into chest
        box(-9, 31, 10, 10, 55, 15, (x, y, z) => {
          if (z >= 14 && isLeylineChestSigil(x, y)) {
            return { color: Math.abs(x - HC) < 1.2 ? pal.leyCore : pal.leyBright, mat: 'emissive_rune' };
          }
          if (y >= 53 || Math.abs(x - HC) >= 8.5) return pal.stoneLit(x, y, z);
          if (y <= 34) return pal.stoneDark(x, y, z);
          return pal.stoneMid(x, y, z);
        }, 'stone');
        // Stepped sacred elder-arch crown atop standing stone
        box(-7, 56, 10, 8, 58, 15, (x, y, z) => (
          z >= 14 && isLeylineChestSigil(x, y)
            ? { color: pal.leyBright, mat: 'emissive_rune' }
            : pal.stoneLit(x, y, z)
        ), 'stone');
        box(-4, 59, 10, 5, 60, 15, pal.stoneLit, 'stone');
        // Gnarled root straps grasping over the corners of the standing-stone chest ward
        for (const s of [-1, 1]) {
          rod(
            [
              [HC + s * 14.0, 59.0, 10.5, 2.8],
              [HC + s * 10.2, 50.0, 14.8, 2.0],
              [HC + s * 9.8, 35.0, 14.5, 1.9],
              [HC + s * 12.2, 26.0, 10.2, 2.4],
            ],
            pal.barkDark,
            'timber',
          );
          // Flared gnarled hip bark skirt plates
          rod(
            [
              [HC + s * 10.5, 27.0, 6.0, 3.8],
              [HC + s * 12.5, 20.0, 8.2, 2.6],
            ],
            pal.barkMid,
            'timber',
          );
        }
        // Central glowing emerald heartwood leyline crystal peeking at ward center
        ellipsoid(HC, 46.0, 15.2, 2.6, 3.8, 1.8, pal.leyCore, 'emissive_rune');

        // Towering sweeping elder shoulder-canopy boughs + cascading layered blossom arches
        for (const s of [-1, 1]) {
          rod(
            [
              [HC + s * 16.0, 58.0, 0.0, 4.0],
              [HC + s * 25.0, 67.5, -2.5, 3.0],
              [HC + s * 32.0, 72.5, -5.0, 2.1],
            ],
            pal.barkDark,
            'timber',
          );
          drawBlossomCluster(ellipsoid, HC + s * 20.5, 65.5, 0.0, 12.5, 5.2, 12.2, pal, 19 + (s > 0 ? 7 : 0));
          drawBlossomCluster(ellipsoid, HC + s * 27.5, 69.5, -3.5, 10.5, 4.8, 10.5, pal, 31 + (s > 0 ? 11 : 0));
          drawBlossomCluster(ellipsoid, HC + s * 32.5, 65.5, -5.5, 5.8, 6.2, 6.8, pal, 37 + (s > 0 ? 13 : 0));
        }
        // Continuous lush forest mantle bridging shoulders behind neck
        drawBlossomCluster(ellipsoid, HC, 66.5, -8.5, 19.5, 5.8, 9.8, pal, 43);
        rod(
          [
            [HC, 56.0, -10.5, 4.2],
            [HC, 66.0, -14.5, 3.2],
            [HC, 74.5, -15.5, 2.2],
          ],
          pal.barkSilver,
          'timber',
        );
        drawBlossomCluster(ellipsoid, HC, 73.5, -11.5, 15.0, 5.4, 8.2, pal, 57);
      });

      // 2. Head: gnarled bark visage, sweeping elder antler boughs, blossom crown, forest-gold eyes (3 draws)
      part('head', 'torso', HEAD_PIVOT, [-24, 58, -14], [25, 104, 18], 'timber', ({ box, ellipsoid, rod, placeSymmetricEyePair }) => {
        // Thick gnarled trunk-neck & carved bark visage
        box(-6, 61, -5, 7, 68, 7, pal.barkDark, 'timber');
        ellipsoid(HC, 72.5, 2.8, 9.2, 8.8, 8.2, (x, y, z) => {
          const ridge = Math.sin(x * 0.8 + y * 0.35);
          return ridge > 0.35 ? pal.barkSilver(x, y, z) : ridge < -0.35 ? pal.barkDark(x, y, z) : pal.barkMid(x, y, z);
        }, 'timber');
        // Clear recessed bark face frame keeping twin eyes completely open at z = 10..11
        box(-8, 66, 8, 9, 77, 10, (x, y, z) => (
          y >= 75 ? pal.barkSilver(x, y, z) : pal.barkDark(x, y, z)
        ), 'timber');
        // Bark cheekbone guards outside eye columns
        box(-9, 68, 10, -8, 75, 12, pal.barkMid, 'timber');
        box(9, 68, 10, 10, 75, 12, pal.barkMid, 'timber');
        // Gnarled wooden beard-roots descending cleanly below eye line
        for (const [dx, bLen] of [[-4.5, 6.0], [0, 8.0], [4.5, 6.0]]) {
          rod(
            [
              [HC + dx, 67.2, 10.5, 1.8],
              [HC + dx * 0.85, 67.2 - bLen, 11.2, 1.15],
            ],
            pal.barkSilver,
            'timber',
          );
        }
        // Overhanging stern bark brow ridge cleanly above y = 74 eye top (angles fiercely toward center)
        rod(
          [
            [-8.0, 76.6, 10.6, 1.5],
            [-3.5, 75.8, 11.4, 1.45],
            [HC, 75.0, 11.6, 1.45],
            [4.5, 75.8, 11.4, 1.45],
            [9.0, 76.6, 10.6, 1.5],
          ],
          pal.barkSilver,
          'timber',
        );

        // Sweeping multi-tine ancient elder antler boughs crowning skull
        for (const s of [-1, 1]) {
          rod(
            [
              [HC + s * 5.2, 78.5, 2.5, 2.6],
              [HC + s * 11.5, 86.5, 0.5, 2.1],
              [HC + s * 17.5, 93.5, -2.0, 1.6],
            ],
            pal.barkSilver,
            'timber',
          );
          rod(
            [
              [HC + s * 10.5, 85.5, 1.0, 1.8],
              [HC + s * 15.0, 90.5, 5.5, 1.4],
            ],
            pal.barkMid,
            'timber',
          );
        }
        rod(
          [
            [HC, 79.5, 1.5, 2.4],
            [HC, 90.5, -1.5, 1.75],
            [HC, 96.5, -3.5, 1.4],
          ],
          pal.barkSilver,
          'timber',
        );
        // Sweeping unified Elder World-Tree crown canopy cascading over antlers (zero isolated balls!)
        drawBlossomCluster(ellipsoid, HC, 93.5, -1.5, 18.5, 5.2, 10.2, pal, 71);
        drawBlossomCluster(ellipsoid, HC, 97.5, -2.5, 11.5, 4.4, 7.6, pal, 79);
        for (const s of [-1, 1]) {
          drawBlossomCluster(ellipsoid, HC + s * 15.5, 91.5, -0.5, 8.8, 4.8, 8.4, pal, 83 + (s > 0 ? 5 : 0));
          drawBlossomCluster(ellipsoid, HC + s * 19.5, 87.5, -2.5, 4.5, 5.2, 5.2, pal, 91 + (s > 0 ? 3 : 0));
        }

        // Twin blazing forest-gold `4x4x2` symmetric eyes (`emissive_rune`)
        placeSymmetricEyePair({
          xInnerEven: 4,
          yEven: 70,
          zEven: 10,
          width: 4,
          height: 4,
          depth: 2,
          irisHex: pal.eyeIris,
          irisLightHex: pal.eyeLight,
          irisDarkHex: pal.eyeDark,
          pupilHex: pal.eyePupil,
          glintHex: pal.eyeGlint,
          socketBackHex: pal.socketBack,
          socketBackMat: 'timber',
          fierceSlit: false,
          mat: 'eye_luminous',
        });
      });

      // 3. Left arm: colossal twisted ironwood bough-arm with blossom-crowned moss cuffs (2 draws: timber, foliage)
      part('arm_L', 'torso', [-21, 56, 0], [-44, 14, -14], [-12, 74, 18], 'timber', ({ rod, ellipsoid }) => {
        rod(
          [
            [-19.5, 56.0, 0.0, 5.6, 5.6, 5.6],
            [-27.5, 43.0, 1.5, 5.0, 5.0, 5.0],
            [-30.5, 29.5, 4.5, 6.0, 5.6, 5.8],
            [-29.0, 20.5, 6.5, 5.4, 5.0, 5.4],
          ],
          (x, y, z) => (
            Math.sin(y * 0.4 + z * 0.35) > 0.35 ? pal.barkSilver(x, y, z) : pal.barkMid(x, y, z)
          ),
          'timber',
        );
        // Three gnarled claw-root fingers curling down
        for (const [dx, dz] of [[-3.5, 8.5], [0.0, 9.8], [3.5, 8.5]]) {
          rod(
            [
              [-29.0 + dx, 20.0, 6.5, 2.0],
              [-29.5 + dx * 1.15, 16.0, dz, 1.35],
            ],
            pal.barkDark,
            'timber',
          );
        }
        // Shoulder & forearm living moss-and-blossom canopy tufts (`foliage`)
        drawBlossomCluster(ellipsoid, -24.5, 61.5, 0.5, 8.5, 5.5, 7.6, pal, 101);
        drawBlossomCluster(ellipsoid, -33.5, 40.5, 1.5, 6.8, 5.2, 6.4, pal, 109);
      });

      // 4. Right arm: titanic knotted root war-club clutching a glowing emerald leyline boulder (3 draws)
      part('arm_R', 'torso', [22, 56, 0], [12, 10, -14], [44, 74, 24], 'timber', ({ rod, ellipsoid }) => {
        rod(
          [
            [20.5, 56.0, 0.0, 5.6, 5.6, 5.6],
            [28.5, 43.0, 2.0, 5.2, 5.2, 5.2],
            [31.5, 29.5, 6.0, 6.4, 5.8, 6.2],
            [30.0, 20.0, 9.0, 6.0, 5.6, 6.0],
          ],
          (x, y, z) => (
            Math.sin(y * 0.4 - z * 0.35) > 0.35 ? pal.barkSilver(x, y, z) : pal.barkMid(x, y, z)
          ),
          'timber',
        );
        // Thick gnarled war-club root cage gripping a radiant emerald leyline core
        ellipsoid(30.5, 19.0, 12.8, 5.2, 5.6, 5.6, (x, y, z) => (
          Math.abs(Math.sin(y * 0.55 + x * 0.4)) > 0.60
            ? { color: pal.leyBright, mat: 'emissive_rune' }
            : pal.barkDark(x, y, z)
        ), 'timber');
        ellipsoid(31.0, 19.5, 16.5, 3.0, 3.2, 2.4, pal.leyCore, 'emissive_rune');
        // Spiraling emerald leyline vein running up forearm
        rod(
          [
            [31.5, 24.5, 12.5, 1.3],
            [33.5, 34.0, 9.0, 1.2],
            [32.0, 44.0, 6.5, 1.2],
          ],
          pal.leyBright,
          'emissive_rune',
        );
        // Shoulder & forearm blossom canopy tufts
        drawBlossomCluster(ellipsoid, 25.5, 61.5, 0.5, 8.5, 5.5, 7.6, pal, 117);
        drawBlossomCluster(ellipsoid, 34.5, 40.5, 2.0, 6.8, 5.2, 6.4, pal, 123);
      });

      // 5-6. Sprawling ancient mossy root-pillar feet grounded solidly at y = 0..2 (1 draw each: timber)
      for (const s of [-1, 1]) {
        const side = s < 0 ? 'L' : 'R';
        const px = HC + s * 11.5;
        const xLo = s < 0 ? -24 : 0;
        const xHi = s < 0 ? 1 : 25;
        part(`leg_${side}`, 'torso', [Math.round(px), 26, 0], [xLo, 0, -20], [xHi, 32, 23], 'timber', ({ rod, box }) => {
          rod(
            [
              [px, 28.0, 0.0, 6.2, 5.2, 5.8],
              [px + s * 0.8, 15.0, 0.4, 5.8, 5.0, 5.8],
              [px + s * 1.4, 5.8, 0.8, 6.8, 4.6, 6.6],
            ],
            (x, y, z) => (
              y >= 17 && y <= 21
                ? pal.barkMoss(x, y, z)
                : Math.sin(x * 0.7 + y * 0.25) > 0.35
                  ? pal.barkSilver(x, y, z)
                  : pal.barkMid(x, y, z)
            ),
            'timber',
          );
          // Broad root-pillar sole grounded solidly 2 vox thick at y = 0..2
          box(Math.round(px - 6.0), 0, -7, Math.round(px + 6.0), 2, 7, (x, y, z) => (
            y >= 2 ? pal.barkMoss(x, y, z) : pal.barkDark(x, y, z)
          ), 'timber');
          // 4 sprawling buttress root-toes fanning wide on forest floor (exact even/odd aligned Z bounds)
          for (const [dx, tz] of [[-7.2, 12.0], [-2.5, 18.0], [3.5, 18.0], [7.2, 11.5]]) {
            rod(
              [
                [px + dx * 0.25, 3.6, 3.2, 2.5, 2.2, 2.4],
                [px + dx, 1.0, tz, 2.0, 1.25, 2.0],
              ],
              (x, y, z) => (y >= 2 ? pal.barkMoss(x, y, z) : pal.barkDark(x, y, z)),
              'timber',
            );
          }
          // Broad grounded front toe pads hitting exact z = 21 (odd max for 0% LOD1 drift)
          box(Math.round(px - 4), 0, 14, Math.round(px + 5), 1, 21, pal.barkDark, 'timber');
          // Rear stabilizing buttress root hitting exact z = -20 (even min for 0% LOD1 drift)
          rod(
            [
              [px, 3.6, -2.5, 2.8, 2.2, 2.5],
              [px, 1.0, -17.5, 2.0, 1.25, 2.0],
            ],
            pal.barkDark,
            'timber',
          );
          box(Math.round(px - 2), 0, -20, Math.round(px + 2), 1, -12, pal.barkDark, 'timber');
        });
      }
    },
  });
}

export const ASSET_ENTRY = buildWorldBossEntry({
  id: ASSET_ID,
  name: '银林古根树神',
  nameEn: 'Silverwoods Worldroot Titan',
  lore: '苏醒于低语银林古圣域的参天树神泰坦。盘根错节的银褐神木躯干紧抱翠脉灵纹立石，双肩与鹿角枝冠繁花盛绽，粗壮根足稳踏大地，双目燃起古老的林金辉光。',
  biomeId: BIOME_ID,
  polityId: POLITY_ID,
  subBiomes: ['whispering_forest', 'fey_grove'],
  tier: 5,
  rarityTier: 4,
  rigCategory: 'biped',
  sizeTier: 'colossal_world_boss_treant',
  voxelSizeMeters: VS,
  bounds: Object.freeze({
    min: Object.freeze({ x: -1.476, y: 0, z: -0.756 }),
    max: Object.freeze({ x: 1.476, y: 3.672, z: 0.756 }),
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
      tag: 'silverwoods_worldroot_titan_hitbox',
      bounds: Object.freeze({
        min: Object.freeze({ x: -1.55, y: 0, z: -0.90 }),
        max: Object.freeze({ x: 1.55, y: 3.65, z: 0.88 }),
      }),
    }),
  ]),
  sharedMaterialKeys: MATERIAL_KEYS,
  declaredPrimitives: 120,
  declaredVertices: 5950,
  declaredDrawCalls: 3,
  liveRigDrawCalls: 14,
  tags: ['fauna', 'boss', 'world_boss', 'raid', 'treant', 'elder_root', 'forest', 'biped', BIOME_ID],
  combatStats: {
    level: 20,
    maxHp: 2800,
    ac: 20,
    speed: 9.0,
    abilities: { STR: 28, DEX: 8, CON: 28, INT: 16, WIS: 22, CHA: 18 },
    actions: ['worldroot_tremor_slam', 'leyline_thorn_surge', 'elder_canopy_ward'],
    xpReward: 12800,
  },
  sockets: Object.freeze([
    Object.freeze({ socketId: 'head', parentBoneId: 'head', position: Object.freeze({ x: 0, y: 0.56, z: 0.22 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
    Object.freeze({ socketId: 'chest_ward', parentBoneId: 'torso', position: Object.freeze({ x: 0, y: 0.22, z: 0.56 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
    Object.freeze({ socketId: 'club_R', parentBoneId: 'arm_R', position: Object.freeze({ x: 0.34, y: -1.32, z: 0.56 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
  ]),
  motionProfile: MOTION_PROFILE,
  motionFit: null,
  availableActions: WORLD_BOSS_BIPED_ACTIONS,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 4, lashHex: '#382d25', eyelidHex: '#5c4a3c' },
    mouth: { bone: 'head', lipHex: '#857566', backingHex: '#292018' },
    overlays: { eyeGlow01: 0.94, eyeGlowHex: '#ffd13d' },
  },
  speciesTaxonomy: SPECIES_TAXONOMY,
  variantMatrix: VARIANT_MATRIX,
  discoveryMetaCfg: { rewardCategory: 'armor_relic' },
  iconRecipeCfg: { azimuthDeg: 32, elevationDeg: 16, primary: 'timber', secondary: 'foliage', fixed: 'emissive_rune', climateTags: ['forest', 'ancient_grove', 'overworld_raid'] },
  buildVisual: buildSilverwoodsWorldrootTitanVisual,
});

export const buildVisual = ASSET_ENTRY.buildVisual;
export const build = ASSET_ENTRY.build;
export const buildAtomicBuffers = ASSET_ENTRY.buildAtomicBuffers;
export default ASSET_ENTRY;
