/**
 * @file src/content/packs/fauna/stronghold_elite_champions_and_brutes/crt_elite_orc_ironclad_siegebreaker.js
 * Orc Ironclad Siege-Breaker (`crt_elite_orc_ironclad_siegebreaker`).
 * Biome: `terracotta_canyon`, Faction: `orc_ironclad_warband` (vs = 0.032m).
 *
 * Hulking T3 stronghold siege-captain (`biped`, 6 bones, 14 drawCalls):
 * - Massive barrel-chested olive-skinned orc (`skin_living`) encased in bolted
 *   dark-iron scrap breastplate (`iron`), spiked twin bull-horn pauldrons
 *   (`iron` + `ashlar`), and sweeping pleated crimson war-cape (`fabric`).
 * - Fierce orc skull (`head`) with bolted iron jaw-guard framing twin upward
 *   ivory lower tusks (`ashlar`), spiked iron brow-helm crest, and blazing
 *   symmetric amber battle-eyes (`emissive_rune`, 4x2x4, >= 2 vox clearance).
 * - Asymmetric bruiser arms: `arm_L` armored with a bolted iron buckler-gauntlet,
 *   `arm_R` hoisting a colossal spiked iron battering-ram war-maul.
 * - Heavy flanged iron greaves & sabatons grounded 3 vox thick at y = 0..2.
 */

import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  ELITE_AVAILABLE_ACTIONS,
  buildEliteCreatureEntry,
  buildEliteCreatureRig,
  hash3,
  makeSymEyeSockets,
} from './eliteRigKit.js';

export const ASSET_ID = 'crt_elite_orc_ironclad_siegebreaker';
export const BIOME_ID = 'terracotta_canyon';
export const POLITY_ID = 'orc_ironclad_warband';
export const VOXEL_SIZE_METERS = 0.032;
const VS = VOXEL_SIZE_METERS;

const MATERIAL_KEYS = Object.freeze(['skin_living', 'iron', 'ashlar', 'fabric', 'emissive_rune', 'eye_luminous']);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'orc_siege_warlord',
  archetype: 'hulking_armored_biped',
  intelligenceTier: 'Medium',
  dignityTier: 'StrongholdSiegeCaptain',
});

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: true,
  nightGlow: 0.92,
  moodTint: Object.freeze([1.0, 0.62, 0.14]),
});

export const EYE_SOCKETS = makeSymEyeSockets({
  bone: 'head',
  eyeY: 52,
  zFront: 13,
  depth: 4,
  width: 4,
  height: 2,
  innerGap: 2,
  headPivotY: 52,
  vs: VS,
  irisHex: '#ff9d1c',
  eyelidHex: '#2c3d22',
  nocturnal: true,
});

export const MOTION_PROFILE = Object.freeze({
  archetype: 'biped',
  anatomicalPreset: 'humanoid',
  bendSign: 1,
  attackStyle: 'club_overhead',
  intelligenceTier: 'Medium',
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  idle: 'guard',
  strideHz: 0.88,
  sway: 0.036,
  lateral: 0.018,
  counter: 0.06,
  breathHz: 0.36,
  breath: 0.015,
  curiosity: 0.14,
  windup: 0.54,
  strike: 0.22,
  recovery: 0.56,
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    id: 'ironclad_bloodhorn',
    look: Object.freeze({ form: 'bloodhorn', biome: BIOME_ID }),
    summaryZh: '铁甲血角兽人破城队长：橄榄绿巨躯、铆钉黑废铁胸甲、双牛角尖刺护肩与猩红战披风',
  }),
  Object.freeze({
    id: 'ironclad_ashen_warlord',
    look: Object.freeze({ form: 'ashen_warlord', biome: BIOME_ID }),
    summaryZh: '灰烬铁壁兽人督军：古铜暗绿战躯、赤锈重铁甲、赭红破城披风与炽金怒目',
  }),
]);

const P_BLOOD = Object.freeze({
  skinDeep: paint('plaster', 0x2c3d22, { variance: 0.05 }),
  skinMid: paint('plaster', 0x496134, { variance: 0.06 }),
  skinLit: paint('plaster', 0x688249, { variance: 0.05 }),
  skinScar: paint('plaster', 0x7b8f59, { variance: 0.04 }),
  ironDeep: paint('metal', 0x1e2024, { variance: 0.05 }),
  ironMid: paint('metal', 0x3b4048, { variance: 0.05 }),
  ironEdge: paint('metal', 0x7d8591, { variance: 0.04 }),
  ironRust: paint('metal', 0x7c4024, { variance: 0.06 }),
  hornBase: paint('ashlar', 0x8f826f, { courseH: 2, blockW: 4, plane: 'xy', variance: 0.04 }),
  hornMid: paint('ashlar', 0xc9be9f, { courseH: 2, blockW: 4, plane: 'xy', variance: 0.04 }),
  hornTip: paint('ashlar', 0xebe3cc, { courseH: 2, blockW: 4, plane: 'xy', variance: 0.03 }),
  capeDeep: paint('silk', 0x4a1014, { variance: 0.06 }),
  capeMid: paint('silk', 0x8c1d22, { variance: 0.06 }),
  capeLit: paint('silk', 0xbd3a31, { variance: 0.05 }),
  capeTrim: paint('silk', 0xb88430, { variance: 0.04 }),
  amberDeep: 0xb8560a,
  amberMid: 0xff9d1c,
  amberCore: 0xffe882,
});

const P_ASHEN = Object.freeze({
  ...P_BLOOD,
  skinDeep: paint('plaster', 0x333520, { variance: 0.05 }),
  skinMid: paint('plaster', 0x565934, { variance: 0.06 }),
  skinLit: paint('plaster', 0x757746, { variance: 0.05 }),
  ironMid: paint('metal', 0x4a433e, { variance: 0.05 }),
  ironRust: paint('metal', 0x994822, { variance: 0.06 }),
  capeDeep: paint('silk', 0x3b151a, { variance: 0.06 }),
  capeMid: paint('silk', 0x7a2a24, { variance: 0.06 }),
  capeLit: paint('silk', 0xad582b, { variance: 0.05 }),
  amberMid: 0xffb830,
  amberCore: 0xfff5a8,
});

function isRivetSpot(x, y) {
  return (Math.abs(x - 0.5) >= 2 && (Math.round(Math.abs(x - 0.5)) % 4 === 1) && (y % 4 === 1));
}

export function buildOrcIroncladSiegebreakerVisual(ctx = {}) {
  const form = ctx.look?.form || 'bloodhorn';
  const pal = form === 'ashen_warlord' ? P_ASHEN : P_BLOOD;

  return buildEliteCreatureRig({
    id: ASSET_ID,
    voxelSizeMeters: VS,
    archetype: 'biped',
    ctx,
    motionProfile: MOTION_PROFILE,
    availableActions: ELITE_AVAILABLE_ACTIONS,
    materialKeys: MATERIAL_KEYS,
    eyeSockets: EYE_SOCKETS,
    speciesTaxonomy: SPECIES_TAXONOMY,
    animCfg: { heaveMul: 0.34, speed: 2.35, swingMul: 0.95 },
    sculpt(part) {
      // 1. Torso: olive orc core + bolted dark-iron scrap breastplate + spiked bull-horn pauldrons + crimson war-cape (4 draws)
      part('torso', 'root', [0, 32, 0], [-28, 12, -18], [30, 64, 16], 'iron', ({ torsoLoft, box, ellipsoid, rod, capeSheet }) => {
        // Muscular olive torso & thick neck base visible along flanks and collar
        torsoLoft(
          [
            { y: 19, z: 0, rx: 10.5, rz: 8.2 },
            { y: 28, z: 0, rx: 11.8, rz: 9.2 },
            { y: 39, z: 0.5, rx: 14.5, rz: 10.8 },
            { y: 48, z: 1.0, rx: 15.6, rz: 10.2 },
            { y: 52, z: 1.5, rx: 8.2, rz: 7.4 },
          ],
          (x, y, z) => (y >= 46 ? pal.skinLit(x, y, z) : hash3(x, y, z) > 0.65 ? pal.skinDeep(x, y, z) : pal.skinMid(x, y, z)),
          'skin_living',
          2.3,
        );
        // Solid waist/hip core connecting legs solidly into torso
        box(-11, 17, -7, 12, 22, 7, pal.ironDeep, 'iron');

        // Bolted dark-iron scrap breastplate & layered waist faulds
        torsoLoft(
          [
            { y: 21, z: 0.2, rx: 12.2, rz: 9.6 },
            { y: 27, z: 0.6, rx: 12.8, rz: 10.2 },
            { y: 35, z: 1.0, rx: 15.0, rz: 11.5 },
            { y: 44, z: 1.2, rx: 16.0, rz: 11.4 },
            { y: 49, z: 1.2, rx: 14.2, rz: 10.2 },
          ],
          (x, y, z) => {
            // Expose olive muscular flank seams at outer mid-waist
            if (y >= 24 && y <= 31 && Math.abs(x - 0.5) >= 11.2 && Math.abs(z) <= 3) return null;
            // Raised central iron ridge & scrap patch plates
            const absX = Math.abs(x - 0.5);
            if (z >= 8 && absX <= 1.2) return pal.ironEdge(x, y, z);
            if (z >= 6 && isRivetSpot(x, y)) return pal.ironEdge(x, y, z);
            if (y === 34 || y === 42 || y === 26) return pal.ironDeep(x, y, z);
            if (hash3(Math.floor(x / 5), Math.floor(y / 5), Math.floor(z / 5), 9) > 0.72) {
              return pal.ironRust(x, y, z);
            }
            return y >= 40 ? pal.ironMid(x, y, z) : pal.ironDeep(x, y, z);
          },
          'iron',
          2.6,
        );

        // Front riveted chest cross-plate with raised forged chevron-skull war crest
        box(-9, 32, 10, 10, 44, 12, (x, y, z) => {
          if (x === -9 || x === 10 || y === 32 || y === 44) return pal.ironEdge(x, y, z);
          const absX = Math.abs(x - 0.5);
          if (y >= 36 && y <= 41 && absX <= (42 - y) * 0.65) return pal.ironRust(x, y, z);
          if (y >= 34 && y <= 36 && absX <= 2.2) return pal.ironEdge(x, y, z);
          return isRivetSpot(x, y) ? pal.ironEdge(x, y, z) : pal.ironMid(x, y, z);
        }, 'iron');
        // Heavy iron belt + buckle
        box(-12, 22, -9, 13, 25, 11, (x, y, z) => (
          Math.floor((x + 12) / 3) % 2 === 0 ? pal.ironMid(x, y, z) : pal.ironDeep(x, y, z)
        ), 'iron');
        box(-3, 21, 10, 4, 27, 13, (x, y, z) => (
          Math.abs(x - 0.5) <= 1.2 && y >= 23 && y <= 25 ? pal.ironRust(x, y, z) : pal.ironEdge(x, y, z)
        ), 'iron');

        // Armored front & rear crimson war-tabard beneath belt
        box(-6, 13, 8, 7, 22, 10, (x, y, z) => {
          if (y <= 15 || Math.abs(x - 0.5) >= 5.5) return pal.capeTrim(x, y, z);
          return Math.abs(x - 0.5) <= 1.2 && y >= 16 && y <= 20 ? pal.capeLit(x, y, z) : pal.capeMid(x, y, z);
        }, 'fabric');
        // Sweeping crimson war-cape draped from upper iron pauldrons down past knees
        capeSheet(
          50,
          12,
          -10,
          13.0,
          15.5,
          (t) => 1.5 + Math.sin(t * 2.2) * 1.4 + t * 2.6,
          3,
          (x, y, z, t) => {
            const absX = Math.abs(x - 0.5);
            // Tattered war-hem cut pattern
            if (t > 0.88 && absX > 12 && (Math.round(x) & 3) === 0) return pal.capeDeep(x, y, z);
            if (y <= 14 || absX >= 13.5 - (1 - t) * 2) return pal.capeTrim(x, y, z);
            if (Math.sin((x - 0.5) * 0.68) > 0.35) return pal.capeLit(x, y, z);
            return t > 0.6 ? pal.capeDeep(x, y, z) : pal.capeMid(x, y, z);
          },
          'fabric',
          0.5,
        );
        // Crimson collar mantle tying cape cleanly into upper breastplate
        box(-13, 46, -10, 14, 50, -5, pal.capeMid, 'fabric');

        // Twin massive spiked iron pauldrons crowned with curving pale bull-horns (`ashlar`)
        for (const s of [-1, 1]) {
          const px = 0.5 + s * 15.5;
          ellipsoid(px, 47.0, 0.5, 6.2, 5.2, 7.6, (x, y, z) => {
            if (y >= 49.5 || Math.abs(z - 0.5) >= 6.0) return pal.ironEdge(x, y, z);
            if (isRivetSpot(x, y)) return pal.ironRust(x, y, z);
            return pal.ironMid(x, y, z);
          }, 'iron');
          // Layered lower pauldron rim lames
          box(
            s < 0 ? px - 6 : px - 3,
            40,
            -6,
            s < 0 ? px + 3 : px + 6,
            44,
            7,
            (x, y, z) => (y === 40 || y === 44 ? pal.ironEdge(x, y, z) : pal.ironDeep(x, y, z)),
            'iron',
          );
          // Shoulder iron collar spikes flanking head
          rod(
            [
              [px - s * 1.5, 50.5, -2.5, 1.8],
              [px - s * 2.5, 57.5, -4.5, 0.9],
            ],
            (_x, _y, _z, t) => (t > 0.6 ? pal.ironEdge : pal.ironMid),
            'iron',
          );
          rod(
            [
              [px + s * 2.2, 47.5, -4.5, 1.6],
              [px + s * 6.0, 51.0, -7.5, 0.85],
            ],
            (_x, _y, _z, t) => (t > 0.6 ? pal.ironEdge : pal.ironRust),
            'iron',
          );
          // Giant curved pale-bone bull-horns bursting outward & upward from each pauldron
          rod(
            [
              [px + s * 2.0, 48.0, 1.5, 2.8, 2.6, 2.8],
              [px + s * 7.5, 50.0, 3.5, 2.3, 2.2, 2.3],
              [px + s * 10.5, 55.5, 5.5, 1.65],
              [px + s * 9.0, 61.5, 6.8, 0.95],
            ],
            (x, y, z, t) => (t > 0.72 ? pal.hornTip(x, y, z) : t < 0.3 ? pal.hornBase(x, y, z) : pal.hornMid(x, y, z)),
            'ashlar',
          );
        }

        // Dorsal iron siege-standard rack bar
        box(-6, 48, -11, 7, 54, -8, pal.ironDeep, 'iron');
        for (const sx of [-4, 5]) {
          rod([[sx, 53, -9.5, 1.4], [sx, 60, -10.5, 0.75]], pal.ironEdge, 'iron');
        }
      });

      // 2. Head: fierce olive orc skull + bolted iron jaw-guard + twin lower tusks + spiked iron helm + blazing amber eyes (4 draws)
      part('head', 'torso', [0, 52, 4], [-10, 44, -4], [12, 66, 17], 'skin_living', ({ ellipsoid, box, rod, stampSymmetricGlowEyes }) => {
        // Broad olive-skinned orc cranium centered at x = 0.5
        ellipsoid(0.5, 54.0, 5.0, 7.6, 7.2, 7.2, (x, y, z) => {
          if (y >= 58) return pal.skinLit(x, y, z);
          if (y <= 49) return pal.skinDeep(x, y, z);
          return pal.skinMid(x, y, z);
        }, 'skin_living');
        // Pointed orc ears sweeping horizontally out from temples
        for (const s of [-1, 1]) {
          rod(
            [
              [0.5 + s * 6.8, 53.5, 4.0, 1.9, 1.6, 1.8],
              [0.5 + s * 9.8, 55.2, 2.5, 1.0, 0.9, 1.0],
            ],
            pal.skinScar,
            'skin_living',
          );
        }
        // Clean mid-face olive skin rows (y=50..55) framing eyes at y=52..53 (>= 2 vox clearance!)
        box(-5, 50, 9, 6, 55, 12, (x, y, z) => (
          y >= 54 ? pal.skinDeep(x, y, z) : pal.skinMid(x, y, z)
        ), 'skin_living');
        // Broad nose ridge strictly between eye columns (x = 0..1)
        box(0, 50, 12, 1, 53, 14, pal.skinScar, 'skin_living');

        // Heavy bolted dark-iron jaw-guard strictly BELOW y = 50 (y = 45..49 -> 2 full clean skin rows below eyes!)
        box(-6, 45, 7, 7, 49, 14, (x, y, z) => {
          if (y === 49 && Math.abs(x - 0.5) <= 2.5) return pal.ironEdge(x, y, z);
          if (y === 47 && (x === -5 || x === 6 || x === 0 || x === 1)) return pal.ironEdge(x, y, z);
          return pal.ironMid(x, y, z);
        }, 'iron');
        // Jaw-guard side cheek straps
        for (const s of [-1, 1]) {
          const sx = s < 0 ? -7 : 8;
          box(sx, 48, 3, sx, 54, 9, pal.ironDeep, 'iron');
        }

        // Twin brutal upward ivory lower tusks flanking the iron jaw-guard (outside eye columns!)
        for (const s of [-1, 1]) {
          const tx = s < 0 ? -5.8 : 6.8;
          rod(
            [
              [tx, 47.0, 12.8, 1.4],
              [tx + s * 0.4, 50.8, 14.5, 0.95],
            ],
            (x, y, z, t) => (t > 0.55 ? pal.hornTip(x, y, z) : pal.hornMid(x, y, z)),
            'ashlar',
          );
        }

        // Heavy bolted dark-iron brow-helm crown (y = 56..63 -> 2 full clear brow rows above eyes!)
        ellipsoid(0.5, 58.8, 4.4, 8.2, 4.6, 8.2, (x, y, z) => {
          if (y <= 56 && z >= 8) return pal.ironEdge(x, y, z);
          if (Math.abs(x - 0.5) <= 1.2 && y >= 57) return pal.ironRust(x, y, z);
          return hash3(x, y, z, 11) > 0.72 ? pal.ironEdge(x, y, z) : pal.ironMid(x, y, z);
        }, 'iron');
        // Carve clean face front so helm rim never overhangs eyes at y = 52..55
        box(-6, 56, 8, 7, 57, 13, (x, y, z) => (
          y === 56 && Math.abs(x - 0.5) >= 4.5 ? pal.ironEdge(x, y, z) : pal.ironDeep(x, y, z)
        ), 'iron');
        // Fierce dorsal iron Mohawk crest spike + temple horns on helm
        rod([[0.5, 62.0, 4.0, 1.9], [0.5, 65.5, 1.0, 1.0]], pal.ironEdge, 'iron');
        rod([[0.5, 60.5, -1.0, 1.8], [0.5, 63.0, -3.5, 0.9]], pal.ironRust, 'iron');

        // Blazing symmetric amber battle-eyes (4x2x4, center x=0.5, y=52..53, zFront=13 odd!)
        stampSymmetricGlowEyes(52, 13, 4, {
          width: 4,
          height: 2,
          innerGap: 2,
          mat: 'eye_luminous',
          coreHex: pal.amberCore,
          midHex: pal.amberMid,
          deepHex: pal.amberDeep,
        });
      });

      // 3. Left arm: muscular olive bicep + bolted iron forearm shield-plate & spiked knuckle gauntlet (2 draws)
      part('arm_L', 'torso', [-16, 44, 0], [-30, 12, -10], [-10, 50, 16], 'skin_living', ({ rod, box }) => {
        rod(
          [
            [-14.5, 44.5, 0.5, 5.0, 4.8, 5.0],
            [-20.5, 36.0, 1.5, 4.6, 4.4, 4.6],
            [-22.5, 27.0, 4.5, 4.4, 4.2, 4.4],
            [-22.0, 19.0, 7.5, 4.2, 4.0, 4.2],
          ],
          (x, y, z) => (y >= 38 ? pal.skinLit(x, y, z) : pal.skinMid(x, y, z)),
          'skin_living',
        );
        // Heavy riveted iron vambrace & outer siege buckler plate
        box(-27, 21, 1, -18, 33, 10, (x, y, z) => (
          x === -27 || y === 21 || y === 33 ? pal.ironEdge(x, y, z) : pal.ironMid(x, y, z)
        ), 'iron');
        box(-29, 20, -2, -26, 35, 11, (x, y, z) => (
          Math.abs(y - 27.5) <= 2 && Math.abs(z - 4.5) <= 2 ? pal.ironRust(x, y, z) : (y % 4 === 0 ? pal.ironEdge(x, y, z) : pal.ironDeep(x, y, z))
        ), 'iron');
        // Spiked iron gauntlet fist
        box(-25, 14, 4, -18, 21, 12, pal.ironDeep, 'iron');
        box(-25, 16, 12, -18, 19, 14, pal.ironEdge, 'iron');
      });

      // 4. Right arm: wielding colossal spiked iron battering-ram siege war-maul (2 draws)
      part('arm_R', 'torso', [17, 44, 0], [10, 6, -12], [34, 50, 36], 'skin_living', ({ rod, box }) => {
        rod(
          [
            [15.5, 44.5, 0.5, 5.0, 4.8, 5.0],
            [21.5, 36.0, 2.0, 4.6, 4.4, 4.6],
            [23.0, 27.5, 6.0, 4.4, 4.2, 4.4],
            [23.0, 22.0, 11.0, 4.2, 4.0, 4.2],
          ],
          (x, y, z) => (y >= 38 ? pal.skinLit(x, y, z) : pal.skinMid(x, y, z)),
          'skin_living',
        );
        // Heavy riveted iron vambrace & gauntlet
        box(19, 23, 3, 27, 32, 11, pal.ironMid, 'iron');
        box(19, 18, 7, 27, 25, 15, pal.ironDeep, 'iron');

        // Colossal iron-bound siege-breaker war-maul / battering-ram shaft & head
        rod(
          [
            [23.0, 22.0, 0.0, 2.0],
            [23.0, 22.0, 28.0, 2.2],
          ],
          (x, y, z) => (Math.floor(z / 4) % 2 === 0 ? pal.ironMid(x, y, z) : pal.ironRust(x, y, z)),
          'iron',
        );
        // Butt counterweight pommel
        box(20, 19, -3, 26, 25, 1, pal.ironEdge, 'iron');
        // Huge chamfered spiked battering-ram war-maul head (`z = 21..32, y = 11..33`)
        box(17, 13, 22, 29, 31, 31, (x, y, z) => {
          if (y <= 14 || y >= 30 || z <= 23 || z >= 30) return pal.ironEdge(x, y, z);
          if (Math.abs(y - 22) <= 1.5) return pal.ironRust(x, y, z);
          return (x === 17 || x === 29) ? pal.ironDeep(x, y, z) : pal.ironMid(x, y, z);
        }, 'iron');
        // Raised forged iron corner collar bands & recessed inner hammer cheeks
        for (const hy of [12, 32]) {
          box(18, hy, 23, 28, hy, 30, pal.ironEdge, 'iron');
        }
        // Forward wedge ramming nose with 4 iron breaching studs + upper/lower siege spikes
        box(19, 16, 31, 27, 28, 33, pal.ironMid, 'iron');
        for (const [sx, sy] of [[20, 18], [26, 18], [20, 26], [26, 26]]) {
          box(sx, sy, 33, sx, sy, 34, pal.ironEdge, 'iron');
        }
        box(21, 20, 33, 25, 24, 34, pal.ironRust, 'iron');
        rod([[23, 32, 26.5, 2.2], [23, 39, 26.5, 0.9]], pal.ironEdge, 'iron');
        rod([[23, 12, 26.5, 2.2], [23, 7, 26.5, 0.9]], pal.ironEdge, 'iron');
      });

      // 5-6. Heavy flanged iron greaves & sabatons grounded 3 vox thick at y = 0..2 (1 draw each)
      for (const [legName, s] of [['leg_L', -1], ['leg_R', 1]]) {
        const cx = 0.5 + s * 7.5;
        const xLo = Math.floor(cx - 6);
        const xHi = Math.ceil(cx + 6);
        part(legName, 'torso', [cx, 20, 0], [xLo, 0, -8], [xHi, 24, 12], 'iron', ({ rod, box }) => {
          rod(
            [
              [cx, 21.5, 0.0, 5.2, 4.8, 5.2],
              [cx + s * 0.8, 12.0, 1.2, 4.8, 4.4, 4.8],
              [cx + s * 0.8, 3.0, 0.5, 4.5, 3.0, 4.6],
            ],
            (x, y, z) => (y >= 11 && y <= 14 ? pal.ironEdge(x, y, z) : y <= 4 ? pal.ironDeep(x, y, z) : pal.ironMid(x, y, z)),
            'iron',
          );
          // Flanged riveted knee cop
          box(cx + s * 0.8 - 3.5, 10, 4, cx + s * 0.8 + 3.5, 15, 7, (x, y, z) => (
            y === 15 || y === 10 ? pal.ironEdge(x, y, z) : pal.ironRust(x, y, z)
          ), 'iron');
          // Heavy iron-armored sabaton foot grounded 3 vox thick at y = 0..2
          box(cx + s * 0.8 - 4.5, 0, -5, cx + s * 0.8 + 4.5, 2, 10, (x, y, z) => (
            z >= 8 ? pal.ironEdge(x, y, z) : pal.ironDeep(x, y, z)
          ), 'iron');
          box(cx + s * 0.8 - 3.5, 3, -3, cx + s * 0.8 + 3.5, 4, 8, pal.ironMid, 'iron');
        });
      }
    },
  });
}

export const ASSET_ENTRY = buildEliteCreatureEntry({
  id: ASSET_ID,
  name: '铁甲兽人破城队长',
  nameEn: 'Orc Ironclad Siege-Breaker',
  lore: '统领黑铁攻城团的巨型橄榄肤色兽人督军。身披铆钉废铁重胸甲与双牛角尖刺护肩，铁铸护颌框住一对獠牙，猩红披风后曳，手抡尖刺攻城铁锤，双目燃着琥珀怒火。',
  biomeId: BIOME_ID,
  polityId: POLITY_ID,
  subBiomes: ['terracotta_canyon', 'highland_steppe', 'orc_rib_palisade_warcamp'],
  tier: 3,
  rigCategory: 'biped',
  sizeTier: 'large_stronghold_brute',
  voxelSizeMeters: VS,
  bounds: Object.freeze({
    min: Object.freeze({ x: -0.944, y: 0, z: -0.816 }),
    max: Object.freeze({ x: 0.944, y: 2.144, z: 0.816 }),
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
      tag: 'orc_ironclad_siegebreaker_hitbox',
      bounds: Object.freeze({
        min: Object.freeze({ x: -0.88, y: 0, z: -0.52 }),
        max: Object.freeze({ x: 0.96, y: 2.1, z: 1.08 }),
      }),
    }),
  ]),
  sharedMaterialKeys: MATERIAL_KEYS,
  declaredPrimitives: 118,
  declaredVertices: 5900,
  declaredDrawCalls: 3,
  liveRigDrawCalls: 14,
  tags: ['fauna', 'monster', 'elite', 'boss', 'stronghold', 'orc', 'brute', BIOME_ID, POLITY_ID],
  combatStats: {
    level: 8,
    maxHp: 265,
    ac: 17,
    speed: 9.0,
    abilities: { STR: 22, DEX: 11, CON: 20, INT: 9, WIS: 11, CHA: 14 },
    actions: ['siege_ram_slam', 'iron_shield_bash', 'warband_roar'],
    xpReward: 1850,
  },
  sockets: Object.freeze([
    Object.freeze({ socketId: 'head', parentBoneId: 'head', position: Object.freeze({ x: 0, y: 0.16, z: 0.28 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
    Object.freeze({ socketId: 'weapon_R', parentBoneId: 'arm_R', position: Object.freeze({ x: 0.24, y: -0.68, z: 0.68 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
  ]),
  motionProfile: MOTION_PROFILE,
  availableActions: ELITE_AVAILABLE_ACTIONS,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#2c3d22', eyelidHex: '#496134' },
    mouth: { bone: 'head', lipHex: '#3b4048', backingHex: '#1e2024' },
    overlays: { eyeGlow01: 0.92, eyeGlowHex: '#ff9d1c' },
  },
  speciesTaxonomy: SPECIES_TAXONOMY,
  variantMatrix: VARIANT_MATRIX,
  iconRecipeCfg: { azimuthDeg: 32, elevationDeg: 18, primary: 'iron', secondary: 'fabric', fixed: 'skin_living' },
  buildVisual: buildOrcIroncladSiegebreakerVisual,
});

export const buildVisual = ASSET_ENTRY.buildVisual;
export const build = ASSET_ENTRY.build;
export const buildAtomicBuffers = ASSET_ENTRY.buildAtomicBuffers;
export default ASSET_ENTRY;
