/**
 * @file src/content/packs/fauna/stronghold_elite_champions_and_brutes/crt_elite_cinder_obsidian_juggernaut.js
 * Cinder Cult Obsidian Juggernaut (`crt_elite_cinder_obsidian_juggernaut`).
 * Biome: `cinder_charred_thicket`, Faction: `cinder_crown_cult` (vs = 0.033m).
 *
 * Towering T3 Cinder Abyss dread-knight (`biped`, 6 bones, 14 drawCalls):
 * - Jagged volcanic obsidian lamellar armor (`stone`) split down the chest by
 *   branching molten-orange emissive fissures (`emissive_rune`, strictly zero
 *   static fluid placeholders!).
 * - Horned obsidian crown-helm (`head`) with 5 razor spires, sweeping demon
 *   side-horns, dark iron jaw-grill (`iron`), and blazing symmetric molten-orange
 *   visor slit (`emissive_rune`, 4x2x4, >= 2 vox clearance).
 * - Charred iron chain-tabard (`iron`) draping between flanged obsidian greaves,
 *   scorched ember-hem war-cloak (`fabric`), and massive rune-cleft great-cleaver
 *   in `arm_R`.
 */

import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  ELITE_AVAILABLE_ACTIONS,
  buildEliteCreatureEntry,
  buildEliteCreatureRig,
  hash3,
  makeSymEyeSockets,
} from './eliteRigKit.js';

export const ASSET_ID = 'crt_elite_cinder_obsidian_juggernaut';
export const BIOME_ID = 'cinder_charred_thicket';
export const POLITY_ID = 'cinder_crown_cult';
export const VOXEL_SIZE_METERS = 0.033;
const VS = VOXEL_SIZE_METERS;

const MATERIAL_KEYS = Object.freeze(['stone', 'iron', 'fabric', 'emissive_rune', 'eye_luminous']);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'cinder_obsidian_knight',
  archetype: 'towering_armored_biped',
  intelligenceTier: 'Medium',
  dignityTier: 'StrongholdAbyssJuggernaut',
});

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Slit',
  nocturnalDilate: false,
  nightGlow: 0.96,
  moodTint: Object.freeze([1.0, 0.43, 0.08]),
});

export const EYE_SOCKETS = makeSymEyeSockets({
  bone: 'head',
  eyeY: 58,
  zFront: 11,
  depth: 4,
  width: 4,
  height: 2,
  innerGap: 2,
  headPivotY: 56,
  vs: VS,
  irisHex: '#ff6e14',
  eyelidHex: '#1c1a22',
  pupilShape: 'Slit',
  nocturnal: true,
});

export const MOTION_PROFILE = Object.freeze({
  archetype: 'biped',
  anatomicalPreset: 'humanoid',
  bendSign: 1,
  attackStyle: 'shield_bash',
  intelligenceTier: 'Medium',
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  idle: 'guard',
  strideHz: 0.78,
  sway: 0.03,
  lateral: 0.015,
  counter: 0.05,
  breathHz: 0.30,
  breath: 0.014,
  curiosity: 0.12,
  windup: 0.40,
  strike: 0.18,
  recovery: 0.42,
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    id: 'juggernaut_ember_obsidian',
    look: Object.freeze({ form: 'ember_obsidian', biome: BIOME_ID }),
    summaryZh: '余烬黑曜石重甲巨像：锯齿黑曜石札甲、熔橙裂纹胸甲与角冠面甲、焦铁锁子战裙',
  }),
  Object.freeze({
    id: 'juggernaut_pyre_basalt',
    look: Object.freeze({ form: 'pyre_basalt', biome: BIOME_ID }),
    summaryZh: '灰葬玄武重甲统领：幽蓝玄武岩甲、焦铜铁环战裙与炽金太阳裂隙',
  }),
]);

const P_EMBER = Object.freeze({
  obsDeep: paint('ashlar', 0x121017, { courseH: 3, blockW: 4, plane: 'xy', variance: 0.04 }),
  obsMid: paint('ashlar', 0x221e2b, { courseH: 3, blockW: 4, plane: 'xy', variance: 0.05 }),
  obsEdge: paint('ashlar', 0x453d54, { courseH: 3, blockW: 4, plane: 'xy', variance: 0.04 }),
  obsRidge: paint('ashlar', 0x5c506b, { courseH: 2, blockW: 4, plane: 'xy', variance: 0.03 }),
  ironDeep: paint('metal', 0x1c191a, { variance: 0.05 }),
  ironMid: paint('metal', 0x383232, { variance: 0.05 }),
  ironEdge: paint('metal', 0x736966, { variance: 0.04 }),
  ironScorch: paint('metal', 0x633b27, { variance: 0.05 }),
  cloakDeep: paint('silk', 0x1f1417, { variance: 0.05 }),
  cloakMid: paint('silk', 0x471d1d, { variance: 0.06 }),
  cloakEdge: paint('silk', 0x993a1f, { variance: 0.05 }),
  glowDeep: 0xb83206,
  glowMid: 0xff6e14,
  glowCore: 0xffdf6b,
});

const P_PYRE = Object.freeze({
  ...P_EMBER,
  obsDeep: paint('ashlar', 0x11151d, { courseH: 3, blockW: 4, plane: 'xy', variance: 0.04 }),
  obsMid: paint('ashlar', 0x212938, { courseH: 3, blockW: 4, plane: 'xy', variance: 0.05 }),
  obsEdge: paint('ashlar', 0x42526b, { courseH: 3, blockW: 4, plane: 'xy', variance: 0.04 }),
  obsRidge: paint('ashlar', 0x627796, { courseH: 2, blockW: 4, plane: 'xy', variance: 0.03 }),
  ironScorch: paint('metal', 0x6e5430, { variance: 0.05 }),
  cloakMid: paint('silk', 0x232542, { variance: 0.06 }),
  cloakEdge: paint('silk', 0x8f6224, { variance: 0.05 }),
  glowDeep: 0xb86206,
  glowMid: 0xffa61c,
  glowCore: 0xfff59c,
});

function isChestFissure(x, y) {
  const dx = Math.abs(x - 0.5);
  // Central vertical glowing rune fissure splitting breastplate
  if (y >= 29 && y <= 48 && dx <= 1.2) return true;
  // Upper Y-branching fissures angling outward toward pauldrons
  if (y >= 39 && y <= 48 && Math.abs(dx - (y - 38) * 0.72) <= 1.15) return true;
  // Lower diagonal rib fissures
  if (y >= 31 && y <= 37 && Math.abs(dx - (38 - y) * 1.1) <= 1.05) return true;
  return false;
}

export function buildCinderObsidianJuggernautVisual(ctx = {}) {
  const form = ctx.look?.form || 'ember_obsidian';
  const pal = form === 'pyre_basalt' ? P_PYRE : P_EMBER;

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
    animCfg: { heaveMul: 0.30, speed: 2.15, swingMul: 0.90 },
    sculpt(part) {
      // 1. Torso: jagged volcanic obsidian lamellar cuirass + glowing molten-orange fissures + charred iron chain-tabard + scorched cloak (4 draws)
      part('torso', 'root', [0, 34, 0], [-24, 12, -18], [26, 66, 16], 'stone', ({ torsoLoft, box, ellipsoid, rod, capeSheet, chainDrape }) => {
        // Towering faceted volcanic obsidian breastplate & back carapace
        torsoLoft(
          [
            { y: 21, z: 0, rx: 11.2, rz: 8.6 },
            { y: 29, z: 0.4, rx: 12.2, rz: 9.8 },
            { y: 39, z: 0.8, rx: 15.2, rz: 11.2 },
            { y: 49, z: 1.0, rx: 16.5, rz: 11.0 },
            { y: 54, z: 1.2, rx: 9.2, rz: 8.2 },
          ],
          (x, y, z) => {
            // Molten-orange glowing fissure channels embedded deeply on front torso (`emissive_rune`, 2+ vox thick!)
            if (z >= 7 && isChestFissure(x, y)) {
              const hot = Math.abs(x - 0.5) <= 0.6 && y >= 34 && y <= 44;
              return { color: hot ? pal.glowCore : (z >= 9 ? pal.glowMid : pal.glowDeep), mat: 'emissive_rune' };
            }
            // Jagged obsidian lamellar plate course steps
            const tier = Math.floor(y / 5);
            if (y % 5 === 0) return pal.obsEdge(x, y, z);
            if (tier % 2 === 0 && hash3(x, y, z, 23) > 0.72) return pal.obsRidge(x, y, z);
            return y >= 45 ? pal.obsMid(x, y, z) : pal.obsDeep(x, y, z);
          },
          'stone',
          2.65,
        );
        // Solid hip bridge connecting heavy obsidian legs cleanly
        box(-11, 18, -7, 12, 23, 7, pal.obsDeep, 'stone');

        // Back spine blazing vertical ember vent fissure so rear views shine dramatically too
        box(-1, 30, -12, 2, 48, -9, (x, y, z) => (
          y >= 34 && y <= 44 && z <= -11 ? pal.glowCore : pal.glowMid
        ), 'emissive_rune');
        // Tall jagged volcanic obsidian collar & dorsal fin spires framing crown-helm
        for (const [fx, fy, fz, h] of [[-10, 50, -5, 11], [-5, 51, -8, 13], [6, 51, -8, 13], [11, 50, -5, 11]]) {
          rod(
            [
              [fx, fy, fz, 2.5, 2.2, 2.2],
              [fx + (fx < 0.5 ? -1.8 : 1.8), fy + h * 0.6, fz - 1.5, 1.6],
              [fx + (fx < 0.5 ? -3.0 : 3.0), fy + h, fz - 2.8, 0.85],
            ],
            (_x, _y, _z, t) => (t > 0.65 ? pal.obsRidge : pal.obsMid),
            'stone',
          );
        }

        // Massive jagged obsidian shoulder lamellar pauldrons flanking torso
        for (const s of [-1, 1]) {
          const px = 0.5 + s * 16.0;
          ellipsoid(px, 48.0, 0.5, 6.2, 5.2, 7.6, (x, y, z) => (
            y >= 50 || Math.abs(x - px) >= 4.2 ? pal.obsEdge(x, y, z) : pal.obsDeep(x, y, z)
          ), 'stone');
          rod(
            [
              [px + s * 2.5, 49.0, 0.5, 2.2],
              [px + s * 6.5, 56.0, 0.5, 1.3],
              [px + s * 8.2, 62.0, -0.5, 0.75],
            ],
            (_x, _y, _z, t) => (t > 0.6 ? pal.obsRidge : pal.obsMid),
            'stone',
          );
        }

        // Charred iron belt & hanging layered iron chain-tabard front + back (`iron`)
        box(-12, 23, -9, 13, 26, 11, pal.ironMid, 'iron');
        box(-4, 22, 10, 5, 28, 13, pal.ironEdge, 'iron');
        for (const cx of [-4, 0.5, 5]) {
          chainDrape(
            [
              [cx, 23, 9.5],
              [cx, 17, 10.2],
              [cx, 12, 10.0],
            ],
            1.45,
            pal.ironMid,
            pal.ironEdge,
            'iron',
          );
        }
        // Solid central charred-iron chain-tabard backing plate
        box(-6, 13, 8, 7, 23, 10, (x, y, z) => (
          (y === 13 || x === -6 || x === 7) ? pal.ironScorch(x, y, z) : (Math.floor(y / 2) % 2 === 0 ? pal.ironMid(x, y, z) : pal.ironDeep(x, y, z))
        ), 'iron');
        box(-6, 14, -10, 7, 23, -8, pal.ironDeep, 'iron');

        // Scorched charcoal-crimson tattered battle-cloak flowing down the rear
        capeSheet(
          49,
          12,
          -12,
          12.0,
          14.5,
          (t) => 1.2 + t * 2.8,
          2,
          (x, y, z, t) => (
            t > 0.85 || Math.abs(x - 0.5) >= 12.2 ? pal.cloakEdge(x, y, z) : (Math.sin(x * 0.7) > 0.2 ? pal.cloakMid(x, y, z) : pal.cloakDeep(x, y, z))
          ),
          'fabric',
          0.5,
        );
      });

      // 2. Head: horned obsidian crown-helm + dark iron jaw-grill + blazing molten-orange visor slit (3 draws)
      part('head', 'torso', [0, 56, 2], [-16, 50, -6], [17, 74, 15], 'stone', ({ ellipsoid, box, rod, stampSymmetricGlowEyes }) => {
        // Faceted angular obsidian helm skull centered at x = 0.5
        ellipsoid(0.5, 59.0, 3.8, 7.6, 7.8, 7.4, (x, y, z) => {
          if (y >= 63.5) return pal.obsRidge(x, y, z);
          if (y % 4 === 0) return pal.obsEdge(x, y, z);
          return pal.obsDeep(x, y, z);
        }, 'stone');
        // Dark obsidian lower visor bevel framing eyes cleanly (`y = 54..57`)
        box(-6, 54, 7, 7, 57, 11, pal.obsMid, 'stone');
        // Charred iron ribbed vertical jaw-grill (`y = 51..55`)
        box(-5, 51, 9, 6, 55, 12, (x, y, z) => (
          Math.abs(x - 0.5) % 2 === 0 ? pal.ironEdge(x, y, z) : pal.ironDeep(x, y, z)
        ), 'iron');
        // Central vertical iron nasal divider between blazing visor halves (x = 0..1)
        box(0, 56, 10, 1, 61, 12, pal.ironEdge, 'iron');
        // Dark obsidian brow band (`y = 60..62` -> clear 2-vox band above visor!)
        box(-7, 60, 6, 8, 62, 11, (x, y, z) => (
          y === 62 ? pal.obsRidge(x, y, z) : pal.obsDeep(x, y, z)
        ), 'stone');

        // 5 jagged towering volcanic obsidian crown spires rising from helm crest (`y = 62..72`)
        const spires = [
          [0.5, 64, 9.0, 0.5, 72.0, 9.8, 1.5],
          [-4.2, 64, 7.2, -5.8, 69.5, 8.0, 1.3],
          [5.2, 64, 7.2, 6.8, 69.5, 8.0, 1.3],
          [-6.2, 63, 2.5, -8.5, 68.5, 1.2, 1.3],
          [7.2, 63, 2.5, 9.5, 68.5, 1.2, 1.3],
        ];
        for (const [x0, y0, z0, x1, y1, z1, r0] of spires) {
          rod([[x0, y0, z0, r0], [x1, y1, z1, 0.75]], (_x, _y, _z, t) => (t > 0.6 ? pal.obsRidge : pal.obsMid), 'stone');
        }
        // Sweeping curved obsidian demon horns bursting outward from helm temples
        for (const s of [-1, 1]) {
          rod(
            [
              [0.5 + s * 6.8, 60.5, 3.0, 2.3],
              [0.5 + s * 11.8, 62.5, 4.5, 1.8],
              [0.5 + s * 13.8, 67.5, 6.5, 1.25],
              [0.5 + s * 11.8, 71.2, 7.8, 0.78],
            ],
            (_x, _y, _z, t) => (t > 0.68 ? pal.obsRidge : pal.obsDeep),
            'stone',
          );
        }

        // Blazing symmetric molten-orange helmet visor fissure (`emissive_rune`, 4x2x4, y=58..59, zFront=11 odd!)
        stampSymmetricGlowEyes(58, 11, 4, {
          width: 4,
          height: 2,
          innerGap: 2,
          mat: 'eye_luminous',
          coreHex: pal.glowCore,
          midHex: pal.glowMid,
          deepHex: pal.glowDeep,
        });
      });

      // 3. Left arm: jagged obsidian lamellar arm + heavy iron-edged tower-buckler gauntlet (2 draws)
      part('arm_L', 'torso', [-17, 46, 0], [-30, 14, -10], [-10, 52, 16], 'stone', ({ rod, box }) => {
        rod(
          [
            [-15.5, 46.5, 0.5, 5.0, 4.8, 5.0],
            [-21.5, 37.5, 1.5, 4.6, 4.4, 4.6],
            [-23.0, 28.0, 4.5, 4.4, 4.2, 4.4],
            [-22.5, 20.5, 7.5, 4.2, 4.0, 4.2],
          ],
          (x, y, z) => (y % 5 === 0 ? pal.obsEdge(x, y, z) : pal.obsDeep(x, y, z)),
          'stone',
        );
        // Heavy jagged obsidian-and-iron spiked forearm shield guard
        box(-28, 20, -1, -24, 37, 11, (x, y, z) => (
          y === 20 || y === 37 || z === -1 || z === 11 ? pal.obsRidge(x, y, z) : pal.obsMid(x, y, z)
        ), 'stone');
        box(-29, 24, 2, -28, 33, 8, pal.ironEdge, 'iron');
        box(-26, 15, 4, -19, 21, 12, pal.ironDeep, 'iron');
      });

      // 4. Right arm: wielding massive rune-cleft volcanic obsidian & iron Cinder Great-Cleaver (3 draws)
      part('arm_R', 'torso', [18, 46, 0], [10, 6, -12], [32, 52, 42], 'stone', ({ rod, box }) => {
        rod(
          [
            [16.5, 46.5, 0.5, 5.0, 4.8, 5.0],
            [22.5, 37.5, 2.0, 4.6, 4.4, 4.6],
            [23.5, 28.0, 6.0, 4.4, 4.2, 4.4],
            [23.5, 23.0, 11.0, 4.2, 4.0, 4.2],
          ],
          (x, y, z) => (y % 5 === 0 ? pal.obsEdge(x, y, z) : pal.obsDeep(x, y, z)),
          'stone',
        );
        box(20, 19, 7, 27, 26, 15, pal.ironDeep, 'iron');

        // Charred iron haft & horned crossguard
        rod([[23.5, 23.0, -2.0, 1.8], [23.5, 23.0, 16.0, 1.9]], pal.ironMid, 'iron');
        box(20, 15, 14, 27, 31, 17, pal.ironEdge, 'iron');

        // Towering jagged volcanic obsidian cleaver blade (`z = 16..39, y = 15..34`)
        box(21, 17, 17, 26, 32, 36, (x, y, z) => {
          // Razor bevel cutting bottom edge & notched top dorsal spine
          if (y <= 18) return { color: pal.ironEdge(x, y, z), mat: 'iron' };
          if (z >= 35 && y <= 27) return { color: pal.ironEdge(x, y, z), mat: 'iron' };
          return (y >= 30 || z === 17) ? pal.obsRidge(x, y, z) : pal.obsDeep(x, y, z);
        }, 'stone');
        // Sweeping angular hooked cleaver tip & notched obsidian dorsal ridge spikes
        box(22, 18, 36, 25, 31, 39, pal.obsEdge, 'stone');
        box(22, 32, 22, 25, 34, 26, pal.obsRidge, 'stone');
        box(22, 32, 31, 25, 34, 35, pal.obsRidge, 'stone');
        // Blazing molten-orange rune channel splitting the great-cleaver flat (`emissive_rune`, 2-vox tall!)
        box(20, 24, 20, 27, 26, 34, (x, y, z) => (
          y === 25 && z >= 22 && z <= 32 ? pal.glowCore : pal.glowMid
        ), 'emissive_rune');
      });

      // 5-6. Flanged obsidian lamellar greaves & sabatons grounded 3 vox thick at y = 0..2 (1 draw each)
      for (const [legName, s] of [['leg_L', -1], ['leg_R', 1]]) {
        const cx = 0.5 + s * 7.8;
        const xLo = Math.floor(cx - 6);
        const xHi = Math.ceil(cx + 6);
        part(legName, 'torso', [cx, 21, 0], [xLo, 0, -8], [xHi, 25, 12], 'stone', ({ rod, box }) => {
          rod(
            [
              [cx, 22.5, 0.0, 5.4, 4.8, 5.2],
              [cx + s * 0.8, 12.5, 1.2, 4.8, 4.4, 4.8],
              [cx + s * 0.8, 3.0, 0.5, 4.6, 3.0, 4.8],
            ],
            (x, y, z) => (y % 5 === 0 ? pal.obsEdge(x, y, z) : pal.obsDeep(x, y, z)),
            'stone',
          );
          // Pointed volcanic obsidian knee-fin guard
          box(cx + s * 0.8 - 3.5, 10, 4, cx + s * 0.8 + 3.5, 16, 7, pal.obsRidge, 'stone');
          // Heavy chamfered obsidian sabaton grounded 3 vox thick at y = 0..2
          box(cx + s * 0.8 - 4.5, 0, -5, cx + s * 0.8 + 4.5, 2, 10, (x, y, z) => (
            z >= 8 ? pal.obsRidge(x, y, z) : pal.obsDeep(x, y, z)
          ), 'stone');
          box(cx + s * 0.8 - 3.5, 3, -3, cx + s * 0.8 + 3.5, 4, 8, pal.obsMid, 'stone');
        });
      }
    },
  });
}

export const ASSET_ENTRY = buildEliteCreatureEntry({
  id: ASSET_ID,
  name: '余烬教团黑曜石重装巨像',
  nameEn: 'Cinder Cult Obsidian Juggernaut',
  lore: '余烬王冠教团的巨型黑曜石重甲处刑骑士。锯齿状火山黑曜石札甲与五尖角冠面甲间撕裂出熔橙色符文裂隙，焦黑铁链战裙垂落膝前，巨型燃烬劈山重刃散发毁灭威压。',
  biomeId: BIOME_ID,
  polityId: POLITY_ID,
  subBiomes: ['cinder_charred_thicket', 'obsidian_altar_camp'],
  tier: 3,
  rigCategory: 'biped',
  sizeTier: 'huge_stronghold_juggernaut',
  voxelSizeMeters: VS,
  bounds: Object.freeze({
    min: Object.freeze({ x: -0.9405, y: 0, z: -0.9405 }),
    max: Object.freeze({ x: 0.9405, y: 2.409, z: 0.9405 }),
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
      tag: 'cinder_obsidian_juggernaut_hitbox',
      bounds: Object.freeze({
        min: Object.freeze({ x: -0.92, y: 0, z: -0.54 }),
        max: Object.freeze({ x: 0.98, y: 2.4, z: 1.28 }),
      }),
    }),
  ]),
  sharedMaterialKeys: MATERIAL_KEYS,
  declaredPrimitives: 118,
  declaredVertices: 5900,
  declaredDrawCalls: 3,
  liveRigDrawCalls: 14,
  tags: ['fauna', 'monster', 'elite', 'boss', 'stronghold', 'cinder_cult', 'obsidian', 'knight', BIOME_ID, POLITY_ID],
  combatStats: {
    level: 9,
    maxHp: 310,
    ac: 18,
    speed: 8.5,
    abilities: { STR: 23, DEX: 10, CON: 22, INT: 12, WIS: 13, CHA: 15 },
    actions: ['obsidian_cleaver_arc', 'ember_fissure_bash', 'cinder_bulwark_guard'],
    xpReward: 2200,
  },
  sockets: Object.freeze([
    Object.freeze({ socketId: 'head', parentBoneId: 'head', position: Object.freeze({ x: 0, y: 0.16, z: 0.24 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
    Object.freeze({ socketId: 'weapon_R', parentBoneId: 'arm_R', position: Object.freeze({ x: 0.24, y: -0.72, z: 0.85 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
  ]),
  motionProfile: MOTION_PROFILE,
  availableActions: ELITE_AVAILABLE_ACTIONS,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#121017', eyelidHex: '#221e2b' },
    mouth: { bone: 'head', lipHex: '#383232', backingHex: '#1c191a' },
    overlays: { eyeGlow01: 0.96, eyeGlowHex: '#ff6e14' },
  },
  speciesTaxonomy: SPECIES_TAXONOMY,
  variantMatrix: VARIANT_MATRIX,
  iconRecipeCfg: { azimuthDeg: 32, elevationDeg: 18, primary: 'stone', secondary: 'iron', fixed: 'emissive_rune' },
  buildVisual: buildCinderObsidianJuggernautVisual,
});

export const buildVisual = ASSET_ENTRY.buildVisual;
export const build = ASSET_ENTRY.build;
export const buildAtomicBuffers = ASSET_ENTRY.buildAtomicBuffers;
export default ASSET_ENTRY;
