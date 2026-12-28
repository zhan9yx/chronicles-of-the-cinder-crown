/**
 * @file src/content/packs/fauna/stronghold_elite_champions_and_brutes/crt_elite_sunken_bell_plague_executioner.js
 * Sunken Bell Plague Executioner (`crt_elite_sunken_bell_plague_executioner`).
 * Biome: `mistfen_willow_mire`, Faction: `sunken_bell_scourge` (vs = 0.031m).
 *
 * Towering T3 hooded gothic executioner (`biped`, 6 bones, 14 drawCalls):
 * - Tattered slate-indigo penitent robes (`fabric`) flaring below a heavy
 *   draped iron chain girdle with hanging censer-lock (`iron`).
 * - Massive shoulder-mounted cracked verdigris-bronze shoulder-bells (`brass`)
 *   splitting with eerie pale-teal emissive fissures (`emissive_rune`).
 * - Tall peaked executioner hood (`fabric`) framing a tarnished verdigris-bronze
 *   curved plague-beak mask (`brass`) with piercing symmetric pale-teal eye
 *   slits (`emissive_rune`, 4x2x4, >= 2 vox clearance above beak bridge!).
 * - Left hand (`arm_L`) clutching a heavy iron bell-clapper chain weight; right
 *   arm (`arm_R`) hoisting an ominous crescent iron headsman's cleaver capped
 *   with a bronze miniature bell pommel.
 */

import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  ELITE_AVAILABLE_ACTIONS,
  buildEliteCreatureEntry,
  buildEliteCreatureRig,
  hash3,
  makeSymEyeSockets,
} from './eliteRigKit.js';

export const ASSET_ID = 'crt_elite_sunken_bell_plague_executioner';
export const BIOME_ID = 'mistfen_willow_mire';
export const POLITY_ID = 'sunken_bell_scourge';
export const VOXEL_SIZE_METERS = 0.031;
const VS = VOXEL_SIZE_METERS;

const MATERIAL_KEYS = Object.freeze(['fabric', 'brass', 'iron', 'emissive_rune', 'eye_luminous']);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'sunken_bell_executioner',
  archetype: 'towering_robed_biped',
  intelligenceTier: 'Medium',
  dignityTier: 'StrongholdOrderExecutioner',
});

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Slit',
  nocturnalDilate: true,
  nightGlow: 0.95,
  moodTint: Object.freeze([0.34, 0.94, 0.89]),
});

export const EYE_SOCKETS = makeSymEyeSockets({
  bone: 'head',
  eyeY: 52,
  zFront: 11,
  depth: 4,
  width: 4,
  height: 2,
  innerGap: 2,
  headPivotY: 52,
  vs: VS,
  irisHex: '#56f0e3',
  eyelidHex: '#3f786d',
  pupilShape: 'Slit',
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
  strideHz: 0.76,
  sway: 0.032,
  lateral: 0.014,
  counter: 0.05,
  breathHz: 0.28,
  breath: 0.012,
  curiosity: 0.16,
  windup: 0.58,
  strike: 0.22,
  recovery: 0.56,
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    id: 'executioner_verdigris_indigo',
    look: Object.freeze({ form: 'verdigris_indigo', biome: BIOME_ID }),
    summaryZh: '沉钟教团青铜瘟疫处刑者：破败靛灰苦修袍、铜绿鸟喙面具、双肩裂纹铜钟与苍青幽瞳',
  }),
  Object.freeze({
    id: 'executioner_mire_drowned',
    look: Object.freeze({ form: 'mire_drowned', biome: BIOME_ID }),
    summaryZh: '溺沼古铜执刑长老：深沼黑绿法袍、暗铜斑驳肩钟、重锈铁链腰环与海沫碧芒眼裂',
  }),
]);

const P_VERDIGRIS = Object.freeze({
  robeDeep: paint('silk', 0x181c2e, { variance: 0.05 }),
  robeMid: paint('silk', 0x2b3454, { variance: 0.06 }),
  robeLit: paint('silk', 0x45527a, { variance: 0.05 }),
  robeMire: paint('silk', 0x273b3a, { variance: 0.05 }),
  brassDeep: paint('metal', 0x423822, { variance: 0.05 }),
  brassMid: paint('metal', 0x756137, { variance: 0.05 }),
  verdMid: paint('metal', 0x3b786c, { variance: 0.06 }),
  verdLit: paint('metal', 0x67a899, { variance: 0.05 }),
  ironDeep: paint('metal', 0x1e2126, { variance: 0.05 }),
  ironMid: paint('metal', 0x3e444f, { variance: 0.05 }),
  ironEdge: paint('metal', 0x85919e, { variance: 0.04 }),
  ironRust: paint('metal', 0x5c4338, { variance: 0.05 }),
  tealDeep: 0x148f88,
  tealMid: 0x56f0e3,
  tealCore: 0xdcfffb,
});

const P_DROWNED = Object.freeze({
  ...P_VERDIGRIS,
  robeDeep: paint('silk', 0x121d1c, { variance: 0.05 }),
  robeMid: paint('silk', 0x203330, { variance: 0.06 }),
  robeLit: paint('silk', 0x37544f, { variance: 0.05 }),
  robeMire: paint('silk', 0x323f2e, { variance: 0.05 }),
  brassMid: paint('metal', 0x6e5430, { variance: 0.05 }),
  verdMid: paint('metal', 0x4f664a, { variance: 0.06 }),
  verdLit: paint('metal', 0x7b946a, { variance: 0.05 }),
  tealDeep: 0x1a8f5e,
  tealMid: 0x6cf5a6,
  tealCore: 0xe3fff0,
});

function stampShoulderBell(cx, topY, cz, side, ellipsoid, box, pal) {
  // Tarnished cracked verdigris-bronze dome shoulder-bell mounted boldly onto upper torso
  for (let dy = 0; dy <= 10; dy += 1) {
    const t = dy / 10;
    const y = topY - dy;
    const r = 3.2 + t * 3.0;
    const isRim = dy >= 9;
    ellipsoid(cx, y, cz, r, 1.0, r, (x, py, z) => {
      // Glowing vertical crack running down the outer/front bell face (`emissive_rune`, 2-vox wide for LOD1!)
      const isFrontCrack = z >= cz + r * 0.45 && Math.abs(x - (cx + side * 0.8)) <= 0.9 && dy >= 2 && dy <= 9;
      if (isFrontCrack) {
        return { color: dy >= 4 && dy <= 7 ? pal.tealCore : pal.tealMid, mat: 'emissive_rune' };
      }
      if (isRim) return pal.verdLit(x, py, z);
      if (dy === 4 || dy === 5) return pal.brassMid(x, py, z);
      return hash3(x, py, z, 29) > 0.55 ? pal.verdMid(x, py, z) : pal.brassDeep(x, py, z);
    }, 'brass');
  }
  // Iron crown lug & hanging clapper bead peeking beneath bell rim
  box(cx - 1.5, topY + 1, cz - 1.5, cx + 1.5, topY + 2, cz + 1.5, pal.ironMid, 'iron');
  box(cx - 1, topY - 12, cz - 1, cx + 1, topY - 10, cz + 1, pal.ironEdge, 'iron');
}

export function buildSunkenBellPlagueExecutionerVisual(ctx = {}) {
  const form = ctx.look?.form || 'verdigris_indigo';
  const pal = form === 'mire_drowned' ? P_DROWNED : P_VERDIGRIS;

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
    animCfg: { heaveMul: 0.28, speed: 2.1, swingMul: 0.88 },
    sculpt(part) {
      // 1. Torso: tattered slate-indigo penitent robes + cracked glowing bronze shoulder-bells + heavy iron chain girdle (4 draws)
      part('torso', 'root', [0, 34, 0], [-26, 8, -16], [28, 62, 16], 'fabric', ({ torsoLoft, box, ellipsoid, capeSheet, chainDrape }) => {
        // Tall gaunt robed upper body tapering cleanly from broad shoulders down to draped waist
        torsoLoft(
          [
            { y: 12, z: 0, rx: 11.4, rz: 8.6 },
            { y: 20, z: 0, rx: 10.6, rz: 8.2 },
            { y: 31, z: 0.4, rx: 11.2, rz: 8.8 },
            { y: 42, z: 0.8, rx: 13.8, rz: 9.8 },
            { y: 49, z: 1.0, rx: 12.6, rz: 9.0 },
            { y: 53, z: 1.2, rx: 7.4, rz: 6.8 },
          ],
          (x, y, z) => {
            // Tattered vertical fold pleats & mire-damp lower hem staining
            const pleat = Math.sin((x - 0.5) * 0.82);
            if (y <= 16) return pleat > 0.2 ? pal.robeMire(x, y, z) : pal.robeDeep(x, y, z);
            if (z >= 6 && Math.abs(x - 0.5) <= 2.2) return pal.robeLit(x, y, z);
            return pleat > 0.35 ? pal.robeLit(x, y, z) : (pleat < -0.35 ? pal.robeDeep(x, y, z) : pal.robeMid(x, y, z));
          },
          'fabric',
          2.2,
        );
        // Solid lower waist bridge connecting both legs cleanly
        box(-9, 17, -6, 10, 22, 6, pal.robeDeep, 'fabric');

        // Bronze Penitential chest censer clasp & liturgical vertical stole trim
        box(-3, 35, 9, 4, 44, 11, (x, y, z) => (
          Math.abs(x - 0.5) <= 0.8 && y >= 38 && y <= 41 ? pal.verdLit(x, y, z) : pal.brassMid(x, y, z)
        ), 'brass');
        // Liturgical stole border stripes
        for (const sx of [-4, 5]) {
          box(sx, 26, 8, sx, 46, 10, pal.brassDeep, 'brass');
        }

        // Heavy tattered slate-indigo penitent cloak cascading down back (bridged solidly at shoulder collar)
        box(-12, 45, -10, 13, 50, -5, pal.robeDeep, 'fabric');
        capeSheet(
          50,
          9,
          -8,
          12.0,
          14.8,
          (t) => 0.8 + Math.sin(t * 2.0) * 1.1 + t * 2.2,
          3,
          (x, y, z, t) => {
            if (t > 0.82 && Math.abs(Math.sin(x * 0.9)) < 0.35) return pal.robeDeep(x, y, z);
            if (t > 0.78) return pal.robeMire(x, y, z);
            if (Math.sin((x - 0.5) * 0.72) > 0.3) return pal.robeLit(x, y, z);
            return t > 0.5 ? pal.robeDeep(x, y, z) : pal.robeMid(x, y, z);
          },
          'fabric',
          0.5,
        );
        // Tarnished bronze Sunken Bell liturgical sigil stitched onto upper back cloak
        box(-3, 33, -13, 4, 41, -11, (x, y, z) => (
          y >= 38 && Math.abs(x - 0.5) >= 2.2 ? pal.robeDeep(x, y, z) : (y <= 34 ? pal.verdLit(x, y, z) : pal.verdMid(x, y, z))
        ), 'brass');

        // Twin shoulder-mounted cracked verdigris-bronze shoulder-bells glowing pale-teal!
        stampShoulderBell(-14.5, 53, 0.5, -1, ellipsoid, box, pal);
        stampShoulderBell(15.5, 53, 0.5, 1, ellipsoid, box, pal);
        // Shoulder iron yoke bars tucked cleanly inside torso collar beneath bell crowns
        box(-14, 46, -2, -8, 49, 3, pal.ironMid, 'iron');
        box(9, 46, -2, 15, 49, 3, pal.ironMid, 'iron');

        // Heavy iron chain girdle coiled around waist (`y = 22..26`) + hanging censer-lock & dangling chains
        box(-11, 22, -9, 12, 26, 10, (x, y, z) => (
          Math.floor((x + 12) / 3) % 2 === 0 ? pal.ironMid(x, y, z) : pal.ironDeep(x, y, z)
        ), 'iron');
        box(-3, 21, 10, 4, 27, 12, pal.ironEdge, 'iron');
        // Draped heavy iron chain swags looping over front & back hips
        chainDrape(
          [
            [-10.5, 24, 7.5],
            [-6.5, 19, 10.5],
            [-2.0, 17, 10.8],
            [0.5, 21, 10.8],
          ],
          1.45,
          pal.ironMid,
          pal.ironEdge,
          'iron',
        );
        chainDrape(
          [
            [11.5, 24, 7.5],
            [7.5, 18.5, 10.5],
            [3.0, 17, 10.8],
            [0.5, 21, 10.8],
          ],
          1.45,
          pal.ironMid,
          pal.ironRust,
          'iron',
        );
        // Heavy hanging iron executioner padlock weight suspended down front-left thigh
        box(-7, 11, 8, -3, 18, 11, (x, y, z) => (
          y === 14 ? pal.ironEdge(x, y, z) : pal.ironDeep(x, y, z)
        ), 'iron');
      });

      // 2. Head: tall peaked slate-indigo hood + tarnished verdigris-bronze plague-beak mask + glowing pale-teal eye slits (3 draws)
      part('head', 'torso', [0, 52, 2], [-10, 42, -8], [12, 72, 22], 'fabric', ({ ellipsoid, box, rod, stampSymmetricGlowEyes }) => {
        // Tall ominous peaked slate-indigo executioner hood curving back & upward (`y = 48..70`)
        ellipsoid(0.5, 55.5, 2.0, 8.2, 7.8, 8.2, (x, y, z) => {
          if (y >= 59) return pal.robeLit(x, y, z);
          if (z <= -4) return pal.robeDeep(x, y, z);
          return pal.robeMid(x, y, z);
        }, 'fabric');
        // Sweeping gothic hood peak spire curling backward
        rod(
          [
            [0.5, 60.0, 1.5, 5.2, 4.4, 5.4],
            [0.5, 64.5, -1.5, 3.6, 3.2, 3.8],
            [0.5, 68.5, -4.8, 2.0, 1.8, 2.2],
            [0.5, 70.0, -7.0, 1.0],
          ],
          (_x, _y, _z, t) => (t > 0.65 ? pal.robeDeep : pal.robeLit),
          'fabric',
        );
        // Hood upper brow rim strictly at y >= 56 (2 clear mask forehead rows above eyes!)
        box(-6, 56, 4, 7, 59, 10, pal.robeMid, 'fabric');

        // Tarnished verdigris-bronze plague-beak mask face plate (`y = 46..55`, centered x = 0.5)
        box(-5, 46, 5, 6, 55, 10, (x, y, z) => {
          if (y === 55 || x === -5 || x === 6) return pal.verdLit(x, y, z);
          return hash3(x, y, z, 37) > 0.5 ? pal.verdMid(x, y, z) : pal.brassMid(x, y, z);
        }, 'brass');
        // Clear bronze forehead band (y=54..55) & beak bridge separator (y=50..51)
        box(-5, 50, 10, 6, 51, 11, pal.verdLit, 'brass');
        box(0, 50, 10, 1, 55, 12, pal.brassMid, 'brass');

        // Iconic long downward-curving verdigris-bronze plague beak strictly below eyes (y=49 -> y=43, z=11..19!)
        rod(
          [
            [0.5, 49.0, 10.2, 3.2, 2.6, 2.8],
            [0.5, 47.4, 14.2, 2.3, 2.0, 2.2],
            [0.5, 45.2, 17.5, 1.5, 1.4, 1.6],
            [0.5, 43.2, 19.6, 0.9, 0.9, 1.0],
          ],
          (x, y, z, t) => (t > 0.7 ? pal.brassDeep(x, y, z) : (y >= 47 ? pal.verdLit(x, y, z) : pal.verdMid(x, y, z))),
          'brass',
        );

        // Glowing symmetric pale-teal eye slits (`emissive_rune`, 4x2x4, y=52..53, zFront=11 odd!)
        stampSymmetricGlowEyes(52, 11, 4, {
          width: 4,
          height: 2,
          innerGap: 2,
          mat: 'eye_luminous',
          coreHex: pal.tealCore,
          midHex: pal.tealMid,
          deepHex: pal.tealDeep,
        });
      });

      // 3. Left arm: tattered slate-indigo penitent sleeve + iron-manacled hand holding heavy censer chain weight (2 draws)
      part('arm_L', 'torso', [-14, 45, 0], [-26, 8, -10], [-8, 50, 14], 'fabric', ({ rod, box, ellipsoid }) => {
        rod(
          [
            [-13.5, 44.5, 0.5, 4.4, 4.2, 4.4],
            [-18.8, 35.5, 1.5, 4.0, 3.8, 4.0],
            [-20.5, 26.5, 4.5, 4.2, 4.0, 4.4],
            [-20.0, 21.0, 7.5, 3.4, 3.2, 3.4],
          ],
          (x, y, z) => (y >= 38 ? pal.robeLit(x, y, z) : (y <= 25 ? pal.robeMire(x, y, z) : pal.robeMid(x, y, z))),
          'fabric',
        );
        // Draped ragged sleeve cuff
        box(-24, 18, 2, -17, 26, 8, pal.robeDeep, 'fabric');
        // Heavy iron manacle cuff & clenched hand gripping dangling iron chain clapper ball
        box(-23, 18, 5, -17, 22, 10, pal.ironMid, 'iron');
        rod([[-20.0, 18.0, 8.0, 1.2], [-20.0, 12.0, 8.5, 1.2]], pal.ironEdge, 'iron');
        ellipsoid(-20.0, 11.0, 8.5, 2.8, 2.8, 2.8, (x, y, z) => (
          y >= 12 ? pal.ironEdge(x, y, z) : pal.ironDeep(x, y, z)
        ), 'iron');
      });

      // 4. Right arm: wielding towering crescent iron headsman's cleaver with bronze bell pommel (3 draws)
      part('arm_R', 'torso', [15, 45, 0], [8, 6, -12], [30, 50, 40], 'fabric', ({ rod, box, ellipsoid }) => {
        rod(
          [
            [14.5, 44.5, 0.5, 4.4, 4.2, 4.4],
            [19.8, 35.5, 2.0, 4.0, 3.8, 4.0],
            [21.0, 26.5, 5.5, 4.2, 4.0, 4.4],
            [21.0, 22.0, 10.5, 3.4, 3.2, 3.4],
          ],
          (x, y, z) => (y >= 38 ? pal.robeLit(x, y, z) : (y <= 25 ? pal.robeMire(x, y, z) : pal.robeMid(x, y, z))),
          'fabric',
        );
        box(18, 19, 7, 24, 25, 14, pal.ironMid, 'iron');

        // Long iron headsman's cleaver haft (`z = -4..32`)
        rod(
          [
            [21.0, 22.0, -3.0, 1.6],
            [21.0, 22.0, 31.0, 1.8],
          ],
          (x, y, z) => (Math.floor(z / 5) % 2 === 0 ? pal.ironMid(x, y, z) : pal.ironRust(x, y, z)),
          'iron',
        );
        // Miniature verdigris-bronze bell pommel crowning butt end of haft
        ellipsoid(21.0, 22.0, -5.5, 3.0, 3.0, 2.8, (x, y, z) => (
          z <= -7 ? pal.verdLit(x, y, z) : pal.brassMid(x, y, z)
        ), 'brass');
        // Bronze socket collar locking axe head onto haft
        box(19, 19, 21, 23, 25, 25, pal.verdMid, 'brass');
        // Broad ominous crescent iron executioner's cleaver blade (aligned to even LOD1 Z boundary!)
        box(20, 12, 23, 22, 32, 34, (x, y, z) => (
          z >= 32 || y <= 13 || y >= 31 ? pal.ironEdge(x, y, z) : (Math.abs(y - 22) <= 2 ? pal.ironRust(x, y, z) : pal.ironDeep(x, y, z))
        ), 'iron');
        // Flared taller curved razor front lip extending to even z=37 (LOD0/LOD1 span match -> <=2% drift!)
        box(20, 8, 31, 22, 36, 37, (x, y, z) => (
          z >= 35 ? pal.ironEdge(x, y, z) : pal.ironMid(x, y, z)
        ), 'iron');
        box(20, 14, 37, 22, 30, 37, pal.ironEdge, 'iron');
      });

      // 5-6. Heavy iron-shod grave boots grounded 3 vox thick at y = 0..2 (1 draw each)
      for (const [legName, s] of [['leg_L', -1], ['leg_R', 1]]) {
        const cx = 0.5 + s * 6.5;
        const xLo = Math.floor(cx - 5);
        const xHi = Math.ceil(cx + 5);
        part(legName, 'torso', [cx, 20, 0], [xLo, 0, -7], [xHi, 23, 10], 'iron', ({ rod, box }) => {
          rod(
            [
              [cx, 21.0, 0.0, 4.4, 4.0, 4.4],
              [cx + s * 0.5, 11.5, 1.0, 4.0, 3.8, 4.0],
              [cx + s * 0.5, 3.0, 0.5, 3.8, 2.8, 4.0],
            ],
            (x, y, z) => (y >= 10 && y <= 13 ? pal.ironEdge(x, y, z) : pal.ironDeep(x, y, z)),
            'iron',
          );
          box(cx + s * 0.5 - 3.8, 0, -4, cx + s * 0.5 + 3.8, 2, 8, (x, y, z) => (
            z >= 6 ? pal.ironEdge(x, y, z) : pal.ironMid(x, y, z)
          ), 'iron');
        });
      }
    },
  });
}

export const ASSET_ENTRY = buildEliteCreatureEntry({
  id: ASSET_ID,
  name: '沉钟教团瘟疫处刑者',
  nameEn: 'Sunken Bell Plague Executioner',
  lore: '雾沼沉钟教团的高阶苦修处刑官。破败靛灰长袍覆于铁链腰环之上，双肩矗立裂开苍青幽光的铜绿古钟，尖顶兜帽下露出一副斑驳青铜鸟喙面具与幽青眼裂，手曳重型铁球与斩首巨斧。',
  biomeId: BIOME_ID,
  polityId: POLITY_ID,
  subBiomes: ['mistfen_willow_mire', 'skeleton_sunken_crypt_camp'],
  tier: 3,
  rigCategory: 'biped',
  sizeTier: 'large_stronghold_executioner',
  voxelSizeMeters: VS,
  bounds: Object.freeze({
    min: Object.freeze({ x: -0.775, y: 0, z: -0.7905 }),
    max: Object.freeze({ x: 0.775, y: 2.201, z: 0.7905 }),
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
      tag: 'sunken_bell_plague_executioner_hitbox',
      bounds: Object.freeze({
        min: Object.freeze({ x: -0.76, y: 0, z: -0.50 }),
        max: Object.freeze({ x: 0.88, y: 2.22, z: 1.12 }),
      }),
    }),
  ]),
  sharedMaterialKeys: MATERIAL_KEYS,
  declaredPrimitives: 118,
  declaredVertices: 5900,
  declaredDrawCalls: 3,
  liveRigDrawCalls: 14,
  tags: ['fauna', 'monster', 'elite', 'boss', 'stronghold', 'sunken_bell', 'executioner', BIOME_ID, POLITY_ID],
  combatStats: {
    level: 8,
    maxHp: 245,
    ac: 16,
    speed: 8.5,
    abilities: { STR: 20, DEX: 12, CON: 19, INT: 14, WIS: 16, CHA: 13 },
    actions: ['bell_toll_guillotine', 'plague_censer_swing', 'drowned_knell_aura'],
    xpReward: 1790,
  },
  sockets: Object.freeze([
    Object.freeze({ socketId: 'head', parentBoneId: 'head', position: Object.freeze({ x: 0, y: 0.14, z: 0.30 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
    Object.freeze({ socketId: 'weapon_R', parentBoneId: 'arm_R', position: Object.freeze({ x: 0.22, y: -0.68, z: 0.78 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
  ]),
  motionProfile: MOTION_PROFILE,
  availableActions: ELITE_AVAILABLE_ACTIONS,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#423822', eyelidHex: '#3b786c' },
    mouth: { bone: 'head', lipHex: '#3b786c', backingHex: '#181c2e' },
    overlays: { eyeGlow01: 0.95, eyeGlowHex: '#56f0e3' },
  },
  speciesTaxonomy: SPECIES_TAXONOMY,
  variantMatrix: VARIANT_MATRIX,
  iconRecipeCfg: { azimuthDeg: 32, elevationDeg: 18, primary: 'fabric', secondary: 'brass', fixed: 'iron' },
  buildVisual: buildSunkenBellPlagueExecutionerVisual,
});

export const buildVisual = ASSET_ENTRY.buildVisual;
export const build = ASSET_ENTRY.build;
export const buildAtomicBuffers = ASSET_ENTRY.buildAtomicBuffers;
export default ASSET_ENTRY;
