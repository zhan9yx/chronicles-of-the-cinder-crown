/**
 * @file src/content/packs/fauna/stronghold_elite_champions_and_brutes/crt_elite_goblin_clockwork_bombardier.js
 * Goblin Clockwork Bombardier Ace (`crt_elite_goblin_clockwork_bombardier`).
 * Biome: `wildflower_meadow`, Faction: `goblin_sapper_guild` (vs = 0.024m).
 *
 * Stocky cunning T3 stronghold sapper-ace (`biped`, 6 bones, 14 drawCalls):
 * - Emerald-skinned goblin ace (`skin_living`) with wide jagged swept-back ears,
 *   hooked nose, and manic wide grin lined with ivory fangs (`ashlar`).
 * - Oversized brass-rimmed artificer goggles (`brass`) framing blazing symmetric
 *   amber lenses (`emissive_rune`, 4x4x4, >= 2 vox clearance above grin!).
 * - Heavy oiled saddle-leather sapper coat (`fur`) strapped with a diagonal
 *   bandolier of 3 riveted spherical cast-iron fuse-bombs (`iron`), backed by a
 *   massive riveted brass backpack powder-keg with glowing fuse-spark
 *   (`emissive_rune`).
 * - Right arm hefting a chunky cast-iron clockwork mortar-bomb; stout leather-and-
 *   iron sapper boots grounded 3 vox thick at y = 0..2.
 */

import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  ELITE_AVAILABLE_ACTIONS,
  buildEliteCreatureEntry,
  buildEliteCreatureRig,
  hash3,
  makeSymEyeSockets,
} from './eliteRigKit.js';

export const ASSET_ID = 'crt_elite_goblin_clockwork_bombardier';
export const BIOME_ID = 'wildflower_meadow';
export const POLITY_ID = 'goblin_sapper_guild';
export const VOXEL_SIZE_METERS = 0.024;
const VS = VOXEL_SIZE_METERS;

const MATERIAL_KEYS = Object.freeze(['skin_living', 'brass', 'iron', 'fur', 'ashlar', 'emissive_rune', 'eye_luminous']);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'goblin_clockwork_sapper',
  archetype: 'stocky_goblin_biped',
  intelligenceTier: 'Medium',
  dignityTier: 'StrongholdDemolitionAce',
});

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: true,
  nightGlow: 0.94,
  moodTint: Object.freeze([1.0, 0.72, 0.16]),
});

export const EYE_SOCKETS = makeSymEyeSockets({
  bone: 'head',
  eyeY: 36,
  zFront: 13,
  depth: 4,
  width: 4,
  height: 4,
  innerGap: 2,
  headPivotY: 34,
  vs: VS,
  irisHex: '#ffb129',
  eyelidHex: '#61451b',
  nocturnal: true,
});

export const MOTION_PROFILE = Object.freeze({
  archetype: 'biped',
  anatomicalPreset: 'humanoid',
  bendSign: 1,
  attackStyle: 'nimble_stab',
  intelligenceTier: 'Medium',
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  idle: 'guard',
  strideHz: 1.55,
  sway: 0.048,
  lateral: 0.022,
  counter: 0.08,
  breathHz: 0.52,
  breath: 0.012,
  curiosity: 0.24,
  windup: 0.28,
  strike: 0.15,
  recovery: 0.30,
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    id: 'bombardier_brass_emerald',
    look: Object.freeze({ form: 'brass_emerald', biome: BIOME_ID }),
    summaryZh: '黄铜发条哥布林爆破王牌：翠绿大耳皮肤、琥珀发光护目镜、皮革炸弹斜带与黄铜火药背桶',
  }),
  Object.freeze({
    id: 'bombardier_verdigris_soot',
    look: Object.freeze({ form: 'verdigris_soot', biome: BIOME_ID }),
    summaryZh: '铜绿煤灰哥布林工兵：幽青肤色、氧化铜绿背桶、烟熏黑皮风衣与耀金引信火花',
  }),
]);

const P_EMERALD = Object.freeze({
  skinDeep: paint('plaster', 0x1d4a26, { variance: 0.05 }),
  skinMid: paint('plaster', 0x367d3d, { variance: 0.06 }),
  skinLit: paint('plaster', 0x5ca84f, { variance: 0.05 }),
  skinTip: paint('plaster', 0x76bf60, { variance: 0.04 }),
  mouthDark: paint('plaster', 0x241717, { variance: 0.03 }),
  brassDeep: paint('metal', 0x5e4217, { variance: 0.05 }),
  brassMid: paint('metal', 0xad7f2e, { variance: 0.05 }),
  brassBright: paint('metal', 0xdfb152, { variance: 0.04 }),
  brassPatina: paint('metal', 0x457564, { variance: 0.05 }),
  ironDeep: paint('metal', 0x202227, { variance: 0.05 }),
  ironMid: paint('metal', 0x434852, { variance: 0.05 }),
  ironEdge: paint('metal', 0x7c838f, { variance: 0.04 }),
  coatDeep: paint('plaster', 0x362012, { variance: 0.05 }),
  coatMid: paint('plaster', 0x5e3820, { variance: 0.06 }),
  coatTrim: paint('plaster', 0x8a5832, { variance: 0.05 }),
  toothMid: paint('ashlar', 0xded6bd, { courseH: 2, blockW: 2, plane: 'xy', variance: 0.03 }),
  toothTip: paint('ashlar', 0xf0ead6, { courseH: 2, blockW: 2, plane: 'xy', variance: 0.02 }),
  amberDeep: 0xc25b0a,
  amberMid: 0xffb129,
  amberCore: 0xfff29c,
});

const P_VERDIGRIS = Object.freeze({
  ...P_EMERALD,
  skinDeep: paint('plaster', 0x1c3d38, { variance: 0.05 }),
  skinMid: paint('plaster', 0x306659, { variance: 0.06 }),
  skinLit: paint('plaster', 0x4c8c78, { variance: 0.05 }),
  brassDeep: paint('metal', 0x2f4a43, { variance: 0.05 }),
  brassMid: paint('metal', 0x4c7c6f, { variance: 0.05 }),
  brassBright: paint('metal', 0x7ab09e, { variance: 0.04 }),
  coatDeep: paint('plaster', 0x241e1c, { variance: 0.05 }),
  coatMid: paint('plaster', 0x40332e, { variance: 0.06 }),
  coatTrim: paint('plaster', 0x695043, { variance: 0.05 }),
  amberMid: 0xffd038,
  amberCore: 0xffffba,
});

export function buildGoblinClockworkBombardierVisual(ctx = {}) {
  const form = ctx.look?.form || 'brass_emerald';
  const pal = form === 'verdigris_soot' ? P_VERDIGRIS : P_EMERALD;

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
    animCfg: { heaveMul: 0.45, speed: 3.4, swingMul: 1.15 },
    sculpt(part) {
      // 1. Torso: leather sapper coat + bandolier of 3 iron fuse-bombs + huge riveted brass backpack keg & blazing fuse-spark (4 draws)
      part('torso', 'root', [0, 22, 0], [-16, 10, -22], [18, 56, 14], 'fur', ({ torsoLoft, box, ellipsoid, cylinder, rod }) => {
        // Stocky oiled saddle-leather sapper coat & flared tail hem
        torsoLoft(
          [
            { y: 12, z: 0, rx: 10.6, rz: 8.0 },
            { y: 18, z: 0, rx: 9.8, rz: 7.6 },
            { y: 26, z: 0.4, rx: 11.2, rz: 8.4 },
            { y: 33, z: 0.8, rx: 10.2, rz: 7.8 },
            { y: 37, z: 1.0, rx: 6.2, rz: 5.8 },
          ],
          (x, y, z) => {
            if (y <= 13 || y >= 32) return pal.coatTrim(x, y, z);
            if (z >= 6 && Math.abs(x - 0.5) <= 1.2) return pal.coatDeep(x, y, z);
            return hash3(x, y, z) > 0.65 ? pal.coatDeep(x, y, z) : pal.coatMid(x, y, z);
          },
          'fur',
          2.25,
        );
        // Solid hip bridge connecting stubby legs cleanly
        box(-8, 11, -6, 9, 16, 6, pal.coatDeep, 'fur');

        // Sleek brass-buckled waist belt & leather bandolier strap across chest
        box(-10, 17, -8, 11, 20, 9, pal.coatDeep, 'fur');
        box(-2, 17, 8, 3, 20, 10, (x, y, z) => (
          Math.abs(x - 0.5) <= 0.8 && y === 18 ? pal.brassDeep(x, y, z) : pal.brassBright(x, y, z)
        ), 'brass');
        rod(
          [
            [-9.0, 33.0, 5.5, 2.2, 2.0, 2.0],
            [-3.0, 28.0, 8.8, 2.2, 2.0, 2.0],
            [3.0, 23.0, 8.8, 2.2, 2.0, 2.0],
            [8.5, 19.0, 5.8, 2.0, 2.0, 2.0],
          ],
          pal.coatDeep,
          'fur',
        );

        // 3 prominent riveted spherical cast-iron fuse-bombs strapped clearly proud on chest bandolier
        const bombCoords = [
          [-7.2, 29.8, 9.5],
          [-0.2, 25.4, 11.2],
          [6.8, 21.8, 9.8],
        ];
        for (const [bx, by, bz] of bombCoords) {
          ellipsoid(bx, by, bz, 2.9, 2.9, 2.9, (x, y, z) => {
            if (Math.abs(y - by) <= 0.65 && z >= bz + 1.2) return pal.ironEdge(x, y, z);
            return y >= by + 0.8 ? pal.ironMid(x, y, z) : pal.ironDeep(x, y, z);
          }, 'iron');
          // Brass neck cap & stub fuse plug
          box(bx - 1, by + 2, bz - 1, bx + 1, by + 3, bz + 1, pal.brassBright, 'brass');
        }

        // Brass shoulder harness straps anchoring the heavy backpack powder-keg
        for (const s of [-1, 1]) {
          rod(
            [
              [0.5 + s * 6.5, 34.5, 2.0, 1.8],
              [0.5 + s * 7.2, 34.5, -8.0, 1.8],
            ],
            pal.brassMid,
            'brass',
          );
        }

        // Massive riveted brass backpack powder-keg tank (`y = 18..43, z = -19..-7`, clean staves + iron hoops!)
        cylinder('y', 19, 41, 0.5, -13.0, 7.6, (x, y, z) => {
          const ang = Math.atan2(z + 13.0, x - 0.5);
          if (y === 23 || y === 31 || y === 38) return pal.ironMid(x, y, z);
          if (y === 24 || y === 32 || y === 39) return pal.ironEdge(x, y, z);
          const staveSeam = Math.abs(Math.sin(ang * 6.0)) < 0.14;
          if (staveSeam) return pal.brassDeep(x, y, z);
          if (y >= 34 && y <= 36 && Math.abs(ang - Math.PI * 0.5) < 0.35) return pal.brassPatina(x, y, z);
          return y >= 33 ? pal.brassBright(x, y, z) : pal.brassMid(x, y, z);
        }, 'brass');
        // Solid bridge strapping keg firmly into back of leather coat
        box(-6, 20, -11, 7, 36, -5, pal.ironDeep, 'iron');
        // Domed top & bottom brass keg caps + iron hoop rims
        ellipsoid(0.5, 41.5, -13.0, 7.2, 3.0, 7.2, pal.brassBright, 'brass');
        ellipsoid(0.5, 18.5, -13.0, 7.0, 2.6, 7.0, pal.brassDeep, 'brass');
        // Side brass pressure gauge dial & valve wheel
        box(7, 29, -15, 10, 35, -11, pal.ironMid, 'iron');
        box(10, 30, -14, 11, 34, -12, pal.brassBright, 'brass');
        // Curved exhaust chimney / fuse pipe rising above goblin shoulder
        rod(
          [
            [-4.5, 42.5, -13.0, 2.2],
            [-6.5, 47.0, -12.0, 1.8],
            [-5.5, 50.5, -10.5, 1.6],
          ],
          pal.ironMid,
          'iron',
        );
        // Sculpted radial amber fuse-spark flame burst (zero checkerboard!)
        ellipsoid(-5.5, 52.2, -10.5, 2.4, 2.4, 2.4, (x, y, z) => {
          const d = Math.hypot(x + 5.5, (y - 51.8) * 0.9, z + 10.5);
          if (d <= 1.25) return pal.amberCore;
          if (d <= 2.05) return pal.amberMid;
          return pal.amberDeep;
        }, 'emissive_rune');
        box(-6, 54, -11, -5, 55, -10, pal.amberMid, 'emissive_rune');
      });

      // 2. Head: emerald goblin skull + huge jagged swept-back ears + oversized brass goggles + blazing amber lenses + ivory grin (4 draws)
      part('head', 'torso', [0, 34, 2], [-18, 28, -6], [19, 48, 16], 'skin_living', ({ ellipsoid, box, rod, stampSymmetricGlowEyes }) => {
        // Squat wide emerald goblin cranium centered at x = 0.5
        ellipsoid(0.5, 36.8, 3.8, 8.2, 7.2, 7.2, (x, y, z) => {
          if (y >= 41) return pal.skinLit(x, y, z);
          if (y <= 32) return pal.skinDeep(x, y, z);
          return pal.skinMid(x, y, z);
        }, 'skin_living');

        // Iconic huge jagged swept-back goblin ears aligned to even LOD1 blocks ([-16..+17])!
        for (const s of [-1, 1]) {
          rod(
            [
              [0.5 + s * 7.2, 37.0, 2.5, 2.6, 2.2, 2.2],
              [0.5 + s * 11.8, 38.8, 0.2, 2.0, 1.8, 1.7],
              [0.5 + s * 15.0, 41.0, -2.0, 1.5, 1.4, 1.4],
            ],
            (_x, _y, _z, t) => (t > 0.65 ? pal.skinTip : t < 0.25 ? pal.skinDeep : pal.skinMid),
            'skin_living',
          );
          // Lower ear jagged notch lobe
          rod(
            [
              [0.5 + s * 9.5, 36.0, 1.5, 1.6],
              [0.5 + s * 12.2, 34.0, 0.5, 1.15],
            ],
            pal.skinDeep,
            'skin_living',
          );
        }

        // Brass artificer headband strap wrapping skull behind oversized goggles
        ellipsoid(0.5, 38.2, 3.4, 8.6, 2.4, 7.8, (x, y, z) => (
          y === 38 ? pal.brassBright(x, y, z) : pal.brassMid(x, y, z)
        ), 'brass');

        // Oversized sculpted brass goggle frames flanking symmetric blazing amber lenses!
        box(-6, 34, 8, 7, 41, 12, (x, y, z) => {
          if (y === 34 || y === 41 || x === -6 || x === 7) return pal.brassBright(x, y, z);
          return pal.brassDeep(x, y, z);
        }, 'brass');
        // Central brass nose bridge between goggle rims (x=0..1)
        box(0, 35, 11, 1, 40, 13, pal.brassBright, 'brass');
        // Side brass goggle adjuster dials
        for (const s of [-1, 1]) {
          const dx = s < 0 ? -7 : 8;
          box(dx, 36, 9, dx, 39, 11, pal.brassMid, 'brass');
        }

        // Blazing symmetric amber goggle lenses (`emissive_rune`, 4x4x4, y=36..39, zFront=13 odd!)
        stampSymmetricGlowEyes(36, 13, 4, {
          width: 4,
          height: 4,
          innerGap: 2,
          mat: 'eye_luminous',
          coreHex: pal.amberCore,
          midHex: pal.amberMid,
          deepHex: pal.amberDeep,
        });

        // Pointy emerald goblin snout/nose tucked cleanly below goggles (y = 32..34)
        rod(
          [
            [0.5, 33.8, 10.2, 1.8, 1.4, 1.8],
            [0.5, 32.8, 13.4, 1.1, 1.0, 1.1],
          ],
          pal.skinTip,
          'skin_living',
        );

        // Clean emerald upper lip & cheek frame (y=32..33) + manic wide grinning jaw (y=29..31)
        box(-5, 29, 7, 6, 31, 11, pal.mouthDark, 'skin_living');
        // Lower emerald chin framing grin cleanly
        box(-5, 28, 7, 6, 29, 11, pal.skinDeep, 'skin_living');
        // Jagged ivory grin teeth (`ashlar`)
        for (const tx of [-4, -2, 0, 1, 3, 5]) {
          box(tx, 30, 11, tx, 31, 11, (x, y, z) => (
            y === 31 ? pal.toothTip(x, y, z) : pal.toothMid(x, y, z)
          ), 'ashlar');
        }
        // Subtle brass artificer skullcap vent fin crowning top of head
        box(-2, 43, 1, 3, 45, 5, pal.brassMid, 'brass');
        box(0, 45, 2, 1, 47, 4, pal.brassBright, 'brass');
      });

      // 3. Left arm: cunning emerald forearm + heavy oiled leather sapper gauntlet (2 draws)
      part('arm_L', 'torso', [-11, 31, 0], [-22, 12, -8], [-6, 36, 12], 'skin_living', ({ rod, box }) => {
        rod(
          [
            [-10.5, 31.5, 0.5, 3.6, 3.4, 3.6],
            [-15.0, 25.0, 1.5, 3.2, 3.0, 3.2],
            [-16.2, 19.0, 4.5, 3.1, 3.0, 3.1],
          ],
          (x, y, z) => (y >= 26 ? pal.skinLit(x, y, z) : pal.skinMid(x, y, z)),
          'skin_living',
        );
        // Thick rolled oiled-leather sapper gauntlet (aligned to even LOD1 outer bound -20)
        box(-20, 14, 2, -13, 22, 9, (x, y, z) => (
          y === 22 || y === 14 ? pal.coatTrim(x, y, z) : pal.coatMid(x, y, z)
        ), 'fur');
        box(-18, 15, 9, -14, 18, 10, pal.coatDeep, 'fur');
      });

      // 4. Right arm: emerald arm hoisting chunky cast-iron clockwork fuse-bomb (2 draws)
      part('arm_R', 'torso', [12, 31, 0], [8, 12, -8], [26, 38, 22], 'skin_living', ({ rod, ellipsoid, box }) => {
        rod(
          [
            [11.5, 31.5, 0.5, 3.6, 3.4, 3.6],
            [16.0, 25.5, 2.0, 3.2, 3.0, 3.2],
            [17.0, 22.0, 6.5, 3.1, 3.0, 3.1],
          ],
          (x, y, z) => (y >= 26 ? pal.skinLit(x, y, z) : pal.skinMid(x, y, z)),
          'skin_living',
        );
        // Chunky riveted spherical cast-iron mortar-bomb centered cleanly at x=17.0 (even LOD1 bounds!)
        ellipsoid(17.0, 23.0, 12.5, 4.4, 4.6, 4.6, (x, y, z) => {
          if (Math.abs(y - 23) <= 0.6) return pal.ironEdge(x, y, z);
          if (Math.abs(x - 17) <= 0.6 && z >= 14) return pal.ironEdge(x, y, z);
          return y >= 24 ? pal.ironMid(x, y, z) : pal.ironDeep(x, y, z);
        }, 'iron');
        // Bomb neck collar & thick curled fuse cord (2+ vox thick for LOD1 6-connectivity)
        box(15, 27, 11, 19, 29, 14, pal.ironEdge, 'iron');
        rod([[17, 28.5, 12.5, 1.45], [17.5, 31.5, 13.0, 1.35], [17.0, 33.5, 14.2, 1.25]], pal.ironEdge, 'iron');
        // Iron wrist bracer
        box(13, 19, 3, 20, 25, 9, pal.ironDeep, 'iron');
      });

      // 5-6. Stout oiled-leather sapper boots grounded 3 vox thick at y = 0..2 (1 draw each)
      for (const [legName, s] of [['leg_L', -1], ['leg_R', 1]]) {
        const cx = 0.5 + s * 5.2;
        const xLo = Math.floor(cx - 5);
        const xHi = Math.ceil(cx + 5);
        part(legName, 'torso', [cx, 13, 0], [xLo, 0, -6], [xHi, 16, 10], 'fur', ({ rod, box }) => {
          rod(
            [
              [cx, 14.0, 0.0, 3.6, 3.2, 3.6],
              [cx + s * 0.5, 8.0, 0.8, 3.4, 3.0, 3.4],
              [cx + s * 0.5, 3.0, 0.5, 3.4, 2.8, 3.5],
            ],
            (x, y, z) => (y >= 9 && y <= 10 ? pal.coatTrim(x, y, z) : pal.coatMid(x, y, z)),
            'fur',
          );
          // Heavy turned-down sapper boot cuff & 3-vox grounded sole
          box(cx + s * 0.5 - 3.2, 0, -4, cx + s * 0.5 + 3.2, 2, 7, pal.coatDeep, 'fur');
          box(cx + s * 0.5 - 2.6, 3, -2, cx + s * 0.5 + 2.6, 4, 6, pal.coatTrim, 'fur');
        });
      }
    },
  });
}

export const ASSET_ENTRY = buildEliteCreatureEntry({
  id: ASSET_ID,
  name: '黄铜发条哥布林爆破王牌',
  nameEn: 'Goblin Clockwork Bombardier Ace',
  lore: '狡黠的哥布林爆破工兵王牌。翠绿大耳间架着夸张的黄铜发光护目镜，皮质斜带挂满铆钉铁球炸弹，背后背负高压黄铜火药背桶与噼啪作响的琥珀引信火花，咧着尖牙狂笑投掷重型发条迫击雷。',
  biomeId: BIOME_ID,
  polityId: POLITY_ID,
  subBiomes: ['wildflower_meadow', 'whispering_forest', 'goblin_watchtower_camp'],
  tier: 3,
  rigCategory: 'biped',
  sizeTier: 'medium_stronghold_specialist',
  voxelSizeMeters: VS,
  bounds: Object.freeze({
    min: Object.freeze({ x: -0.504, y: 0, z: -0.456 }),
    max: Object.freeze({ x: 0.504, y: 1.344, z: 0.456 }),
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
      tag: 'goblin_clockwork_bombardier_hitbox',
      bounds: Object.freeze({
        min: Object.freeze({ x: -0.48, y: 0, z: -0.50 }),
        max: Object.freeze({ x: 0.60, y: 1.34, z: 0.52 }),
      }),
    }),
  ]),
  sharedMaterialKeys: MATERIAL_KEYS,
  declaredPrimitives: 116,
  declaredVertices: 5800,
  declaredDrawCalls: 3,
  liveRigDrawCalls: 14,
  tags: ['fauna', 'monster', 'elite', 'boss', 'stronghold', 'goblin', 'bombardier', BIOME_ID, POLITY_ID],
  combatStats: {
    level: 6,
    maxHp: 175,
    ac: 15,
    speed: 10.5,
    abilities: { STR: 12, DEX: 19, CON: 15, INT: 15, WIS: 11, CHA: 12 },
    actions: ['clockwork_mortar_lob', 'bandolier_scatter_blast', 'smoke_keg_retreat'],
    xpReward: 1380,
  },
  sockets: Object.freeze([
    Object.freeze({ socketId: 'head', parentBoneId: 'head', position: Object.freeze({ x: 0, y: 0.14, z: 0.24 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
    Object.freeze({ socketId: 'weapon_R', parentBoneId: 'arm_R', position: Object.freeze({ x: 0.18, y: -0.22, z: 0.34 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
  ]),
  motionProfile: MOTION_PROFILE,
  availableActions: ELITE_AVAILABLE_ACTIONS,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 4, lashHex: '#5e4217', eyelidHex: '#ad7f2e' },
    mouth: { bone: 'head', lipHex: '#367d3d', backingHex: '#241717' },
    overlays: { eyeGlow01: 0.94, eyeGlowHex: '#ffb129' },
  },
  speciesTaxonomy: SPECIES_TAXONOMY,
  variantMatrix: VARIANT_MATRIX,
  iconRecipeCfg: { azimuthDeg: 34, elevationDeg: 18, primary: 'brass', secondary: 'fur', fixed: 'skin_living' },
  buildVisual: buildGoblinClockworkBombardierVisual,
});

export const buildVisual = ASSET_ENTRY.buildVisual;
export const build = ASSET_ENTRY.build;
export const buildAtomicBuffers = ASSET_ENTRY.buildAtomicBuffers;
export default ASSET_ENTRY;
