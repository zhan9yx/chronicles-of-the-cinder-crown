/**
 * @file src/content/packs/fauna/deepwell_and_frontier_exotic_mounts/mnt_mistfen_giant_toad_hopper_mount.js
 * Mistfen Giant Toad Hopper Mount (`mnt_mistfen_giant_toad_hopper_mount`).
 * Sub-biome: `mistfen_willow_mire` | Polity: `rivervale_confederacy` (`vs = 0.029m`).
 *
 * Stout moss-emerald and ochre marshland riding-toad (7 solid bones, 14 live drawCalls):
 * - Broad low-slung bulbous warty dorsal back blending into warm ochre belly (`skin_living`),
 *   topped with a woven willow-timber howdah saddle frame & curved lantern crooks (`timber`),
 *   plush leather seat cushion & knotted girth/bridle straps (`fur`), chunky hanging brass
 *   neck bell & howdah hardware (`brass`), and dangling glowing golden marsh-bulb charm
 *   lamps (`emissive_rune`).
 * - Wide grinning toad skull with puffy ochre vocal throat sac, raised bilateral eye turrets,
 *   knotted leather bridle & brass cheek rings, and large symmetric golden horizontal-pupil
 *   toad eyes (`eye_cornea`).
 * - Compact anatomical urostyle rump crest (`tail`), stocky splayed webbed forelimbs, and
 *   muscular folded hopper hindlimbs with oversized webbed paddling feet grounded at y = 0..1.
 */

import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import {
  ANATOMY_STATIONS,
  anatomicalProfile,
  buildFrontierMountEntry,
  buildFrontierMountRig,
  createBoneAlignedSaddleSocket,
  hash3,
} from './frontierMountsRigKit.js';

export const ASSET_ID = 'mnt_mistfen_giant_toad_hopper_mount';
export const BIOME_ID = 'mistfen_willow_mire';
export const POLITY_ID = 'rivervale_confederacy';
export const BELT_ID = 'mistfen_wetland';
const VS = 0.029;

const MATERIAL_KEYS = Object.freeze(['skin_living', 'timber', 'fur', 'brass', 'emissive_rune', 'eye_cornea']);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'anuran_giant_marsh_toad',
  archetype: 'amphibian_hopper_mount',
  intelligenceTier: 'Instinct',
  dignityTier: 'WetlandCourierMount',
});

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'HorizontalRect',
  nocturnalDilate: true,
  nightGlow: 0.34,
  moodTint: Object.freeze([0.96, 0.78, 0.22]),
});

// head pivot [0, 22, 16]; big eye R at x=10..11, y=32..35, z=24..27 -> exact L mirror x=-12..-11
export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-12 * VS, 10 * VS, 8 * VS]),
      max: Object.freeze([-10 * VS, 14 * VS, 12 * VS]),
    }),
    center: Object.freeze([-11 * VS, 12 * VS, 10 * VS]),
    facing: Object.freeze([-0.88, 0.2, 0.43]),
    voxelSize: VS,
    pupilShape: 'HorizontalRect',
    irisHex: '#ebb82a',
    eyelidHex: '#435e34',
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([10 * VS, 10 * VS, 8 * VS]),
      max: Object.freeze([12 * VS, 14 * VS, 12 * VS]),
    }),
    center: Object.freeze([11 * VS, 12 * VS, 10 * VS]),
    facing: Object.freeze([0.88, 0.2, 0.43]),
    voxelSize: VS,
    pupilShape: 'HorizontalRect',
    irisHex: '#ebb82a',
    eyelidHex: '#435e34',
    nocturnal: true,
  }),
]);

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'attack_charge',
  'graze',
  'backstep',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  anatomicalPreset: 'amphibian',
  bendSign: -1,
  attackStyle: 'tongue_snap',
  intelligenceTier: 'Instinct',
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  idle: 'guard',
  strideHz: 1.38,
  sway: 0.022,
  lateral: 0.016,
  counter: 0.018,
  tailLag: 0.2,
  crestLag: 0.14,
  breathHz: 0.34,
  breath: 0.014,
  curiosity: 0.28,
  windup: 0.22,
  strike: 0.11,
  recovery: 0.26,
});

const TOAD_LIMITS = Object.freeze({
  torso: jointLimits('torso', true, { rx: [-0.18, 0.22], ry: [-0.18, 0.18], rz: [-0.1, 0.1], bend: 0.28 }),
  head: jointLimits('head', false, { rx: [-0.28, 0.32], ry: [-0.32, 0.32], rz: [-0.16, 0.16], bend: 0.44 }),
  tail: jointLimits('tail', false, { rx: [-0.16, 0.16], ry: [-0.18, 0.18], rz: [-0.12, 0.12], bend: 0.24 }),
});

export const SADDLE_SOCKET = createBoneAlignedSaddleSocket(
  'torso',
  [0, 14 * VS, -2 * VS],
  Number((34 * VS).toFixed(4)),
  'Woven willow-and-leather howdah seat suspended squarely atop the giant marsh toad back.',
);

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    id: 'toad_mistfen_emerald_ochre',
    look: Object.freeze({ form: 'emerald_ochre', biome: BIOME_ID }),
    summaryZh: '雾沼苔翠巨蟾坐骑：苔绿疣背与赭黄喉腹，柳条编织华盖鞍座，黄铜颈铃与暖金泽灯球',
  }),
  Object.freeze({
    id: 'toad_rivervale_russet_teal',
    look: Object.freeze({ form: 'russet_teal', biome: 'rivervale_floodplain' }),
    summaryZh: '河谷赤褐巨蟾坐骑：青灰暗碧斑背配赭褐疣脊，深橡木沼鞍与琥珀幽金挂灯',
  }),
]);

const P_EMERALD = Object.freeze({
  skinDark: paint('fur', 0x263b21, { variance: 0.05 }),
  skinMid: paint('fur', 0x426635, { variance: 0.05 }),
  skinLight: paint('fur', 0x678f4b, { variance: 0.05 }),
  wartLit: paint('fur', 0x8a7e43, { variance: 0.04 }),
  wartDark: paint('fur', 0x2c361d, { variance: 0.04 }),
  bellyMid: paint('fur', 0xc9b06e, { variance: 0.04 }),
  bellyLit: paint('fur', 0xe0cc8d, { variance: 0.04 }),
  mouthLine: 0x26291a,
  webDark: 0x3b4d2b,
  willowDark: paint('timber', 0x5c4228, { variance: 0.04 }),
  willowMid: paint('timber', 0x8c673f, { variance: 0.04 }),
  willowLight: paint('timber', 0xb8905c, { variance: 0.04 }),
  leatherSeat: paint('fur', 0x6e3f27, { variance: 0.04 }),
  leatherStrap: paint('fur', 0x422618, { variance: 0.04 }),
  brassDark: paint('metal', 0x735320, { variance: 0.04 }),
  brassMid: paint('metal', 0xba8d36, { variance: 0.04 }),
  brassLight: paint('metal', 0xebd06c, { variance: 0.03 }),
  bulbCore: 0xfff8c9,
  bulbMid: 0xffc83b,
  bulbDeep: 0xd9841c,
  eyeIris: 0xebb82a,
  eyePupil: 0x17140c,
  eyeGlint: 0xffffe3,
});

const P_RUSSET = Object.freeze({
  ...P_EMERALD,
  skinDark: paint('fur', 0x283636, { variance: 0.05 }),
  skinMid: paint('fur', 0x3e5c57, { variance: 0.05 }),
  skinLight: paint('fur', 0x6d6146, { variance: 0.05 }),
  wartLit: paint('fur', 0x8f5b3a, { variance: 0.04 }),
  wartDark: paint('fur', 0x3b2c23, { variance: 0.04 }),
  bellyMid: paint('fur', 0xbfb493, { variance: 0.04 }),
  bellyLit: paint('fur', 0xd6cdb0, { variance: 0.04 }),
  willowDark: paint('timber', 0x423023, { variance: 0.04 }),
  willowMid: paint('timber', 0x694d36, { variance: 0.04 }),
  willowLight: paint('timber', 0x94704f, { variance: 0.04 }),
  bulbCore: 0xf7ffd1,
  bulbMid: 0xd9e048,
  bulbDeep: 0x9ca624,
});

function buildToadProfile() {
  return anatomicalProfile([
    { z: -24, cy: 18.0, rx: 7.5, ryTop: 7.0, ryBot: 6.0, station: ANATOMY_STATIONS.muscular_croup },
    { z: -16, cy: 19.5, rx: 13.5, ryTop: 9.8, ryBot: 8.5, station: ANATOMY_STATIONS.muscular_croup },
    { z: -5, cy: 20.5, rx: 15.2, ryTop: 11.4, ryBot: 9.8, station: ANATOMY_STATIONS.deep_ribcage },
    { z: 6, cy: 21.5, rx: 14.6, ryTop: 11.2, ryBot: 10.0, station: ANATOMY_STATIONS.deep_ribcage },
    { z: 16, cy: 22.0, rx: 12.6, ryTop: 10.0, ryBot: 9.2, station: ANATOMY_STATIONS.withers_crest },
    { z: 22, cy: 22.2, rx: 9.6, ryTop: 8.2, ryBot: 8.0, station: ANATOMY_STATIONS.chest_keel },
  ]);
}

function drawWebbedFoot(point, xCenter, zCenter, front, pal) {
  // Grounded 2-vox wide splayed webbed amphibian foot at y = 0..1, exact mirror around x = -0.5
  const isLeft = xCenter < -0.5;
  const xBase = isLeft ? -1 - Math.round(-1 - xCenter) : Math.round(xCenter);
  const halfW = front ? 4 : 5;
  const zBack = front ? -3 : -4;
  const zFwd = front ? 5 : 9;
  for (let y = 0; y <= 1; y += 1) {
    for (let dz = zBack; dz <= zFwd; dz += 1) {
      const z = zCenter + dz;
      const t = (dz - zBack) / Math.max(1, zFwd - zBack);
      const curW = Math.round(2.5 + t * (halfW - 1.5));
      for (let dx = -curW; dx <= curW; dx += 1) {
        const x = xBase + dx;
        // Subtle toe notches strictly along very front rim so digits stay 6-connected
        if (dz === zFwd && Math.abs(dx) % 2 === 1 && Math.abs(dx) < curW) continue;
        const isToe = Math.abs(dx) === curW || Math.abs(dx) === 0 || (curW >= 4 && Math.abs(dx) === 2);
        point(x, y, z, y === 1 ? (isToe ? pal.skinMid : pal.webDark) : pal.webDark, 'skin_living');
      }
    }
  }
}

export function buildMistfenGiantToadHopperMountVisual(ctx = {}) {
  const form = ctx.look?.form || 'emerald_ochre';
  const pal = form === 'russet_teal' ? P_RUSSET : P_EMERALD;
  const profile = buildToadProfile();

  return buildFrontierMountRig({
    id: ASSET_ID,
    voxelSizeMeters: VS,
    archetype: 'quadruped',
    ctx,
    motionProfile: MOTION_PROFILE,
    availableActions: AVAILABLE_ACTIONS,
    limits: TOAD_LIMITS,
    materialKeys: MATERIAL_KEYS,
    saddleSocket: SADDLE_SOCKET,
    eyeSockets: EYE_SOCKETS,
    speciesTaxonomy: SPECIES_TAXONOMY,
    sculpt(part) {
      // 1. Torso: bulbous warty hide ('skin_living'), woven willow howdah & arched lantern crooks ('timber'),
      //    leather cushion & knotted straps ('fur'), brass neck bell & rivets ('brass'),
      //    glowing golden marsh-bulb charm lamps ('emissive_rune') = 5 draws
      part('torso', 'root', [0, 20, 0], [-22, 6, -28], [21, 55, 25], 'skin_living', ({ loft, symPoint, symBridge, box, ellipsoid, ring }) => {
        loft(
          profile,
          -24,
          21,
          (x, y, z, v) => {
            if (v < -0.35) {
              return { color: v < -0.68 ? pal.bellyLit(x, y, z) : pal.bellyMid(x, y, z), mat: 'skin_living' };
            }
            const spot = hash3(Math.floor(x / 3), Math.floor(y / 2), Math.floor(z / 3), 29);
            if (spot > 0.78) return { color: pal.skinDark(x, y, z), mat: 'skin_living' };
            if (v > 0.42) return { color: pal.skinLight(x, y, z), mat: 'skin_living' };
            return { color: pal.skinMid(x, y, z), mat: 'skin_living' };
          },
          { capStart: true, capEnd: true },
        );

        // Organic mossy raised warts clustered symmetrically down the broad toad back & flanks
        const warts = [
          [7, 30, -10], [11, 27, -14], [12, 26, -2], [9, 31, 4], [11, 28, 12], [6, 30, 15], [7, 25, -18],
        ];
        for (const [wx, wy, wz] of warts) {
          symPoint(wx, wy, wz, pal.wartLit, 'skin_living');
          symPoint(wx + 1, wy, wz, pal.wartDark, 'skin_living');
          symPoint(wx, wy + 1, wz, pal.wartLit, 'skin_living');
          symPoint(wx, wy, wz + 1, pal.wartDark, 'skin_living');
        }

        // Knotted leather belly girth harness & chest collar strap holding howdah + neck bell
        for (const gz of [-9, 4]) {
          ring(profile(gz), gz, 0.9, 'fur', () => pal.leatherStrap);
        }
        // Thick chest strap wrapping forward beneath the throat to anchor the hanging brass bell
        for (let px = 0; px <= 9; px += 1) {
          const zStrap = Math.round(21.5 - px * 0.45);
          symPoint(px, 16, zStrap, pal.leatherStrap, 'fur');
          symPoint(px, 17, zStrap, pal.leatherSeat, 'fur');
          symPoint(px, 16, zStrap - 1, pal.leatherStrap, 'fur');
        }
        symBridge(9, 17, 17, 11, 25, 10, 'fur', pal.leatherStrap, 1);

        // CHUNKY BURNISHED BRASS NECK BELL hanging solidly from front throat strap (`z = 20..24`)
        symBridge(0, 17, 21, 0, 14, 21, 'brass', pal.brassDark, 1);
        for (let y = 9; y <= 14; y += 1) {
          const r = y >= 13 ? 1 : y >= 11 ? 2 : 3;
          for (let px = 0; px <= r; px += 1) {
            for (let z = 21 - r + 1; z <= 21 + r - 1; z += 1) {
              if (px === r && (z === 21 - r + 1 || z === 21 + r - 1) && r >= 3) continue;
              const isRim = y === 9 || y === 10;
              symPoint(px, y, z, isRim ? pal.brassLight : pal.brassMid, 'brass');
            }
          }
        }
        // Bell clapper anchored directly to bell base
        symPoint(0, 8, 21, pal.brassDark, 'brass');
        symPoint(0, 8, 20, pal.brassDark, 'brass');

        // WOVEN WILLOW-AND-LEATHER HOWDAH SADDLE FRAME sitting solidly across `z = -12..7`
        // Base timber platform deck nested into dorsal curvature
        box(-10, 29, -12, 9, 32, 7, (x, y, z) => {
          const weave = (x + z) % 3 === 0;
          return weave ? pal.willowLight(x, y, z) : pal.willowMid(x, y, z);
        }, 'timber');
        // Plush leather seat cushion (`fur`), top at y = 33..34 -> matches SADDLE_SOCKET
        for (let z = -9; z <= 5; z += 1) {
          for (let px = 0; px <= 6; px += 1) {
            symPoint(px, 33, z, px <= 5 ? pal.leatherSeat : pal.leatherStrap, 'fur');
            symPoint(px, 34, z, px <= 4 ? pal.leatherSeat : pal.leatherStrap, 'fur');
          }
        }
        // Woven willow side rails (front-to-back) + rear raised backrest slats
        for (const z of [-12, 7]) {
          const topY = z === -12 ? 43 : 37;
          for (let px = 0; px <= 10; px += 1) {
            if (z === 7 && px <= 4 && px >= 0) {
              // Low dipped front pommel arch so rider sees forward
              symPoint(px, 35, z, pal.willowLight, 'timber');
              symPoint(px, 36, z, pal.willowMid, 'timber');
              continue;
            }
            for (let y = 32; y <= topY; y += 1) {
              if (z === -12 && y >= 37 && y <= 40 && px % 3 === 1 && px < 8) continue; // lattice holes!
              symPoint(px, y, z, y === topY ? pal.willowLight : pal.willowMid, 'timber');
            }
          }
        }
        // Side rail slats + 4 stout upright willow corner posts
        for (let z = -12; z <= 7; z += 1) {
          symPoint(10, 33, z, pal.willowDark, 'timber');
          symPoint(10, 36, z, pal.willowLight, 'timber');
          symPoint(9, 36, z, pal.willowMid, 'timber');
        }
        for (const [pz, topY] of [[-12, 46], [7, 43]]) {
          for (let y = 31; y <= topY; y += 1) {
            symPoint(10, y, pz, pal.willowDark, 'timber');
            symPoint(9, y, pz, pal.willowMid, 'timber');
            symPoint(10, y, pz + (pz < 0 ? 1 : -1), pal.willowLight, 'timber');
          }
          // Brass post finial caps
          symPoint(10, topY + 1, pz, pal.brassLight, 'brass');
          symPoint(9, topY + 1, pz, pal.brassMid, 'brass');
        }
        // Arched twin willow lantern-crooks sweeping out & up from the front howdah corner posts
        symBridge(10, 43, 6, 15, 50, 7, 'timber', pal.willowMid, 1);
        symBridge(15, 50, 7, 17, 49, 7, 'timber', pal.willowLight, 1);
        // Brass hook cap + short stem holding dangling marsh-bulb charm lamps (6-connected!)
        symBridge(17, 49, 7, 17, 46, 7, 'brass', pal.brassLight, 1);
        symPoint(16, 46, 7, pal.brassMid, 'brass');

        // GLOWING GOLDEN MARSH-BULB CHARM LAMPS hanging from front lantern crooks (`emissive_rune`)
        for (const s of [-1, 1]) {
          const cx = s < 0 ? -17.5 : 16.5;
          ellipsoid(
            cx,
            43.0,
            7.0,
            2.1,
            2.8,
            2.1,
            (x, y, z) => {
              const d = Math.hypot(x - cx, y - 43.0, z - 7.0);
              if (d < 1.3 || (y >= 42 && y <= 44 && Math.abs(x - cx) < 1.8)) return pal.bulbCore;
              return d < 2.1 ? pal.bulbMid : pal.bulbDeep;
            },
            'emissive_rune',
          );
        }
        // Rear marsh-bulb charm lanterns perched atop rear backrest corner posts
        for (const s of [-1, 1]) {
          const cx = s < 0 ? -10.5 : 9.5;
          ellipsoid(
            cx,
            49.5,
            -11.5,
            1.7,
            2.1,
            1.7,
            (x, y) => (y >= 49 ? pal.bulbCore : pal.bulbMid),
            'emissive_rune',
          );
          symBridge(10, 47, -12, 10, 49, -12, 'brass', pal.brassLight, 1);
        }
      });

      // 2. Broad grinning toad head with puffy vocal throat sac, raised eye turrets ('skin_living'),
      //    knotted leather jaw bridle ('fur'), brass cheek rings ('brass'), big golden horizontal-pupil
      //    eyes ('eye_cornea') = 4 draws
      part('head', 'torso', [0, 22, 16], [-18, 8, 8], [17, 41, 41], 'skin_living', ({ sweep, symPoint, symBigEyes, symBridge, ellipsoid }) => {
        // Broad flat squat toad skull integrated seamlessly into shoulders
        sweep(
          [
            { x: 0, y: 22.0, z: 14.0, rx: 12.2, ry: 9.2 },
            { x: 0, y: 22.5, z: 22.0, rx: 13.0, ry: 8.6 },
            { x: 0, y: 21.5, z: 30.0, rx: 11.4, ry: 7.2 },
            { x: 0, y: 20.5, z: 36.5, rx: 8.0, ry: 5.4 },
          ],
          (x, y, z, _u, v) => {
            if (v < -0.2) return { color: v < -0.6 ? pal.bellyLit(x, y, z) : pal.bellyMid(x, y, z), mat: 'skin_living' };
            const wart = hash3(Math.floor(x / 2), Math.floor(y / 2), Math.floor(z / 2), 61);
            if (wart > 0.82) return { color: pal.wartLit(x, y, z), mat: 'skin_living' };
            return { color: v > 0.35 ? pal.skinLight(x, y, z) : pal.skinMid(x, y, z), mat: 'skin_living' };
          },
          { capStart: true, capEnd: true },
        );

        // Wide puffy ochre vocal throat sac beneath the chin
        ellipsoid(-0.5, 16.0, 25.0, 9.2, 5.2, 8.2, (x, y) => (y < 14 ? pal.bellyLit(x, y, 25) : pal.bellyMid(x, y, 25)), 'skin_living');

        // Wide characteristic grinning mouth line groove across front snout
        for (let px = 0; px <= 9; px += 1) {
          const zMouth = Math.round(40.0 - (px * px) / 8.5);
          symPoint(px, 21, zMouth, pal.mouthLine, 'skin_living');
          symPoint(px, 21, zMouth - 1, pal.mouthLine, 'skin_living');
        }
        // Subtle toad nostrils high on rounded snout tip
        symPoint(2, 26, 37, pal.skinDark, 'skin_living');

        // PROMINENT RAISED BILATERAL EYE TURRETS crowning the broad skull
        for (const s of [-1, 1]) {
          const ex = s < 0 ? -9.0 : 8.0;
          ellipsoid(ex, 32.0, 25.5, 3.8, 5.0, 4.4, (x, y) => (y >= 35 ? pal.skinLight(x, y, 25) : pal.skinMid(x, y, 25)), 'skin_living');
          // Bridge eye turret firmly down into skull mass
          ellipsoid(ex, 28.0, 25.0, 4.2, 3.6, 4.6, pal.skinMid, 'skin_living');
        }
        // Heavy mossy brow ridges above eyes (strictly ABOVE y=35 so iris stays unobstructed!)
        for (let dz = 24; dz <= 28; dz += 1) {
          symPoint(10, 36, dz, pal.skinDark, 'skin_living');
          symPoint(9, 37, dz, pal.wartLit, 'skin_living');
        }

        // Knotted leather bridle straps looping around jaw corners back toward howdah + brass cheek rings
        for (let px = 0; px <= 10; px += 1) {
          const zBr = Math.round(35.0 - (px * px) / 14);
          symPoint(px, 24, zBr, pal.leatherStrap, 'fur');
          symPoint(px, 23, zBr, pal.leatherSeat, 'fur');
        }
        symBridge(10, 24, 28, 12, 26, 17, 'fur', pal.leatherStrap, 1);
        // Chunky burnished brass bridle cheek rings
        for (let dy = -1; dy <= 1; dy += 1) {
          for (let dz = -1; dz <= 1; dz += 1) {
            if (dy === 0 && dz === 0) continue;
            symPoint(12, 24 + dy, 28 + dz, pal.brassLight, 'brass');
            symPoint(11, 24 + dy, 28 + dz, pal.brassMid, 'brass');
          }
        }

        // Big vivid golden horizontal-pupil toad eyes (`R = 10..11, y = 32..35, z = 24..27`, `L = -12..-11`)
        symBigEyes({
          xEvenPos: 10,
          yEven: 32,
          zEven: 24,
          width: 4,
          height: 4,
          depth: 2,
          irisHex: pal.eyeIris,
          glintHex: pal.eyeGlint,
          pupilHex: pal.eyePupil,
          mat: 'eye_cornea',
        });
      });

      // 3. Compact anatomical urostyle rump crest cap (no lizard tail!) (1 draw)
      part('tail', 'torso', [0, 18, -21], [-8, 12, -30], [7, 25, -17], 'skin_living', ({ ellipsoid }) => {
        ellipsoid(-0.5, 19.0, -23.5, 6.2, 4.4, 5.2, (x, y, z) => {
          if (y < 16) return pal.bellyMid(x, y, z);
          return y > 21 ? pal.skinLight(x, y, z) : pal.skinMid(x, y, z);
        }, 'skin_living');
      });

      // 4-5. Stocky splayed webbed toad forelimbs grounded flat at y = 0..1 (2 draws)
      for (const s of [-1, 1]) {
        const side = s < 0 ? 'L' : 'R';
        const xCenter = s < 0 ? -13.5 : 12.5;
        const pivotX = s < 0 ? -11 : 10;
        const xLo = s < 0 ? -20 : 6;
        const xHi = s < 0 ? -7 : 19;
        part(`leg_F${side}`, 'torso', [pivotX, 18, 14], [xLo, 0, 8], [xHi, 25, 21], 'skin_living', ({ limb, point }) => {
          limb(
            [
              { x: xCenter - s * 1.5, y: 20, z: 14, rxLat: 3.4, rxMed: 3.8, rFront: 4.0, rBack: 4.2 },
              { x: xCenter + s * 1.0, y: 12, z: 15, rxLat: 3.2, rxMed: 3.0, rFront: 3.4, rBack: 3.4 },
              { x: xCenter, y: 4, z: 14, rxLat: 2.8, rxMed: 2.8, rFront: 3.0, rBack: 2.8 },
            ],
            (x, y, z) => (y < 10 ? pal.bellyMid(x, y, z) : pal.skinMid(x, y, z)),
            { sideSign: s, capStart: true, capEnd: true },
          );
          drawWebbedFoot(point, xCenter, 14, true, pal);
        });
      }

      // 6-7. Muscular folded hopper hindlimbs with oversized webbed paddling feet at y = 0..1 (2 draws)
      for (const s of [-1, 1]) {
        const side = s < 0 ? 'L' : 'R';
        const xHip = s < 0 ? -12.5 : 11.5;
        const xKnee = s < 0 ? -17.5 : 16.5;
        const xFoot = s < 0 ? -15.5 : 14.5;
        const pivotX = s < 0 ? -11 : 10;
        const xLo = s < 0 ? -24 : 6;
        const xHi = s < 0 ? -7 : 23;
        part(`leg_B${side}`, 'torso', [pivotX, 18, -14], [xLo, 0, -24], [xHi, 29, -3], 'skin_living', ({ limb, ellipsoid, point }) => {
          // Muscular folded upper hopper thigh bulging outward
          ellipsoid(xHip + s * 2.5, 19.0, -14.0, 5.2, 6.8, 6.6, (x, y, z) => (y > 22 ? pal.skinLight(x, y, z) : pal.skinMid(x, y, z)), 'skin_living');
          limb(
            [
              { x: xKnee, y: 17, z: -12, rxLat: 3.8, rxMed: 4.0, rFront: 4.6, rBack: 4.8 },
              { x: xKnee, y: 9, z: -18, rxLat: 3.2, rxMed: 3.2, rFront: 3.8, rBack: 4.0 },
              { x: xFoot, y: 3, z: -14, rxLat: 3.0, rxMed: 3.0, rFront: 3.2, rBack: 3.2 },
            ],
            (x, y, z) => (y < 8 ? pal.bellyMid(x, y, z) : pal.skinDark(x, y, z)),
            { sideSign: s, capStart: true, capEnd: true },
          );
          drawWebbedFoot(point, xFoot, -14, false, pal);
        });
      }
    },
  });
}

export function build(ctx = {}) {
  return buildMistfenGiantToadHopperMountVisual(ctx);
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.638, y: 0, z: -0.812 }),
  max: Object.freeze({ x: 0.638, y: 1.508, z: 1.189 }),
});

export const COLLIDERS = Object.freeze([
  Object.freeze({
    id: `col_${ASSET_ID}_body`,
    kind: 'aabb',
    layerMask: 1,
    isTrigger: false,
    ownerId: ASSET_ID,
    floorId: 0,
    revision: 1,
    tag: 'frontier_mount_hitbox',
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.68, y: 0, z: -0.85 }),
      max: Object.freeze({ x: 0.68, y: 1.55, z: 1.25 }),
    }),
  }),
]);

export const SOCKETS = Object.freeze([
  Object.freeze({
    socketId: 'head',
    parentBoneId: 'head',
    position: Object.freeze({ x: 0, y: 0.25, z: 0.56 }),
    rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
  }),
  SADDLE_SOCKET,
]);

export const ASSET_ENTRY = buildFrontierMountEntry({
  id: ASSET_ID,
  name: '雾沼苔翠巨蟾坐骑',
  nameEn: 'Mistfen Giant Toad Hopper Mount',
  lore: '河谷联盟在雾沼柳泽驯育的巨型湿地跃蟾坐骑，背负柳条编织华盖鞍架与结绳缰具，颈系黄铜大铃，鞍钩悬垂散发暖金微光的泽灯球。',
  biomeId: BIOME_ID,
  polityId: POLITY_ID,
  belt: BELT_ID,
  subBiomes: ['mistfen_willow_mire', 'rivervale_floodplain', 'mire_reed_marsh'],
  tier: 3,
  rarityTier: 3,
  sizeTier: 'wetland_exotic_mount',
  voxelSizeMeters: VS,
  bounds: DEFAULT_BOUNDS,
  colliders: COLLIDERS,
  sharedMaterialKeys: ['skin_living', 'timber', 'fur', 'brass', 'emissive_rune'],
  declaredPrimitives: 116,
  declaredVertices: 5800,
  declaredDrawCalls: 3,
  tags: ['fauna', 'mount', 'toad', 'amphibian', 'wetland', 'mistfen_willow_mire', 'rivervale_confederacy'],
  combatStats: {
    level: 5,
    maxHp: 138,
    ac: 15,
    speed: 14.5,
    abilities: { STR: 16, DEX: 14, CON: 17, INT: 3, WIS: 12, CHA: 8 },
    actions: ['mire_leap_slam', 'sticky_tongue_snatch'],
    xpReward: 420,
  },
  saddleSocket: SADDLE_SOCKET,
  sockets: SOCKETS,
  motionProfile: MOTION_PROFILE,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 4, lashHex: '#2f4524', eyelidHex: '#435e34' },
    mouth: { bone: 'head', lipHex: '#3c4d30', backingHex: '#1c2416' },
    overlays: { eyeGlow01: 0.3, eyeGlowHex: '#ebb82a' },
  },
  speciesTaxonomy: SPECIES_TAXONOMY,
  variantMatrix: VARIANT_MATRIX,
  traversalSpecialty: 'mire_leap_amphibious',
  discoveryMetaCfg: {
    rewardCategory: 'signature_appearance',
    climateTags: ['wetland', 'mire', 'temperate'],
    sourceEventTags: ['frontier_mount', 'rivervale_marsh_wharf'],
  },
  iconRecipeCfg: { azimuthDeg: 38, elevationDeg: 18, primary: 'skin_living', secondary: 'timber', fixed: 'emissive_rune' },
  extraMeta: { heightMeters: 1.51, bodyLengthMeters: 2.0 },
  liveRigDrawCalls: 14,
  buildVisual: buildMistfenGiantToadHopperMountVisual,
});

export default ASSET_ENTRY;
