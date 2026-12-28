/**
 * @file src/content/packs/fauna/mythic_mounts_and_celestial_steeds/crt_mount_sunspire_gilded_sandstrider.js
 * Sunspire Gilded Sandstrider (`crt_mount_sunspire_gilded_sandstrider`).
 * Biome: `amber_canyon_badlands` | Polity: `neutral_steppe_nomad_khanate` (`vs = 0.030m`).
 *
 * Swift desert-canyon gilded sand-stag charger (7 solid bones, 14 live drawCalls):
 * - Lithe burnished golden-sand charger coat (`fur`) wearing a vivid turquoise-and-gold
 *   sultanate silk caparison (`silk`) with woven diamond fringe, ornate brass crescent
 *   breastplate, arched sultanate saddle bows & teardrop stirrups (`brass`, `saddleSocket`),
 *   and sculpted turquoise-and-gold plumed fan crests flanking cantle & shoulders (`feather`).
 * - Graceful high-carried neck with crisp desert-oryx facial mask (`fur`), ornate brass
 *   bridle & twin sweeping ribbed scimitar horns (`brass`), flowing plumed sultanate brow
 *   crest (`feather`), and symmetric even-aligned keen golden eyes (`eye_cornea`).
 * - Flowing desert tail dressed in turquoise-and-gold sultanate feather wrap (`fur`,
 *   `feather`), and long swift legs with turquoise-gold leg wraps & bronze hooves at y = 0..1.
 */

import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import {
  ANATOMY_STATIONS,
  anatomicalProfile,
  buildMythicMountEntry,
  buildMythicMountRig,
  createBoneAlignedSaddleSocket,
  hash3,
} from './mythicMountsRigKit.js';

export const ASSET_ID = 'crt_mount_sunspire_gilded_sandstrider';
export const BIOME_ID = 'amber_canyon_badlands';
export const POLITY_ID = 'neutral_steppe_nomad_khanate';
const VS = 0.03;

const MATERIAL_KEYS = Object.freeze(['fur', 'silk', 'brass', 'feather', 'eye_cornea']);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'oryx_sunspire_sandstrider',
  archetype: 'ungulate_quadruped',
  intelligenceTier: 'Medium',
  dignityTier: 'MythicSultanateMount',
});

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'HorizontalRect',
  nocturnalDilate: false,
  nightGlow: 0.24,
  moodTint: Object.freeze([0.96, 0.74, 0.22]),
});

// head pivot [0, 39, 17]; eye R at x=4..5, y=56..57, z=28..29 -> exact L mirror x=-6..-5
export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-6 * VS, 17 * VS, 11 * VS]),
      max: Object.freeze([-4 * VS, 19 * VS, 13 * VS]),
    }),
    center: Object.freeze([-5 * VS, 18 * VS, 12 * VS]),
    facing: Object.freeze([-0.82, 0.0, 0.57]),
    voxelSize: VS,
    pupilShape: 'HorizontalRect',
    irisHex: '#f0b62a',
    eyelidHex: '#332419',
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([4 * VS, 17 * VS, 11 * VS]),
      max: Object.freeze([6 * VS, 19 * VS, 13 * VS]),
    }),
    center: Object.freeze([5 * VS, 18 * VS, 12 * VS]),
    facing: Object.freeze([0.82, 0.0, 0.57]),
    voxelSize: VS,
    pupilShape: 'HorizontalRect',
    irisHex: '#f0b62a',
    eyelidHex: '#332419',
    nocturnal: false,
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
  anatomicalPreset: 'ungulate',
  bendSign: -1,
  attackStyle: 'hoof_kick',
  intelligenceTier: 'Medium',
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  idle: 'guard',
  strideHz: 1.72,
  sway: 0.022,
  lateral: 0.014,
  counter: 0.036,
  tailLag: 0.72,
  crestLag: 0.28,
  breathHz: 0.42,
  breath: 0.008,
  curiosity: 0.26,
  windup: 0.32,
  strike: 0.16,
  recovery: 0.38,
});

const SANDSTRIDER_LIMITS = Object.freeze({
  torso: jointLimits('torso', true, { rx: [-0.2, 0.2], ry: [-0.22, 0.22], rz: [-0.12, 0.12], bend: 0.28 }),
  head: jointLimits('head', false, { rx: [-0.42, 0.58], ry: [-0.5, 0.5], rz: [-0.24, 0.24], bend: 0.8 }),
  tail: jointLimits('tail', false, { rx: [-0.36, 0.4], ry: [-0.48, 0.48], rz: [-0.26, 0.26], bend: 0.58 }),
});

export const SADDLE_SOCKET = createBoneAlignedSaddleSocket(
  'torso',
  [0, 13 * VS, 1 * VS],
  Number((49 * VS).toFixed(4)),
  'Turquoise sultanate silk cushion saddle framed between gilded brass pommel and plumed cantle arch.',
);

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    id: 'sandstrider_sunspire_turquoise',
    look: Object.freeze({ form: 'sunspire_turquoise', biome: BIOME_ID }),
    summaryZh: '耀日尖塔鎏金沙骑：流金沙色骏躯、松石鎏金苏丹丝绸披衣、羽冠弯角与精铸黄铜鞍具',
  }),
  Object.freeze({
    id: 'sandstrider_mirage_amethyst',
    look: Object.freeze({ form: 'mirage_amethyst', biome: 'desert_oasis' }),
    summaryZh: '海市蜃楼紫金沙骑：月沙浅白躯体、靛紫藏红金纹丝衣、孔雀羽饰与赤铜弯角嚼环',
  }),
]);

const P_TURQUOISE = Object.freeze({
  coatDark: paint('fur', 0x996d3a, { variance: 0.04 }),
  coatMid: paint('fur', 0xd6a662, { variance: 0.04 }),
  coatLight: paint('fur', 0xf0d29c, { variance: 0.03 }),
  coatMask: paint('fur', 0x3b2a1c, { variance: 0.04 }),
  coatBelly: paint('fur', 0xf5ecd6, { variance: 0.03 }),
  saddleSeat: paint('fur', 0x106669, { variance: 0.04 }),
  leatherStrap: paint('fur', 0x4f301a, { variance: 0.04 }),
  silkMain: paint('silk', 0x0e8f91, { variance: 0.04 }),
  silkDeep: paint('silk', 0x085257, { variance: 0.04 }),
  silkBright: paint('silk', 0x1cc4bf, { variance: 0.03 }),
  silkGold: 0xebb83b,
  silkIvory: 0xede6d1,
  brassDark: paint('metal', 0x9c6e1b, { variance: 0.04 }),
  brassMid: paint('metal', 0xdeb035, { variance: 0.04 }),
  brassLight: paint('metal', 0xf7d868, { variance: 0.03 }),
  hornDark: 0x33271e,
  hornMid: 0x5c4632,
  plumeMain: paint('silk', 0x19bdb8, { variance: 0.04 }),
  plumeDeep: paint('silk', 0x0a6b6e, { variance: 0.04 }),
  plumeTip: 0xf7d968,
  plumeIvory: 0xf2ebd9,
  hoofDark: 0x2b2016,
  hoofBronze: 0xbd8d32,
  eyeIris: 0xf0b62a,
  eyePupil: 0x181208,
  eyeGlint: 0xfff9db,
});

const P_MIRAGE = Object.freeze({
  ...P_TURQUOISE,
  coatDark: paint('fur', 0xb3a18b, { variance: 0.04 }),
  coatMid: paint('fur', 0xe0d2bc, { variance: 0.03 }),
  coatLight: paint('fur', 0xf5ede0, { variance: 0.02 }),
  silkMain: paint('silk', 0x4d2a7a, { variance: 0.04 }),
  silkDeep: paint('silk', 0x2c144d, { variance: 0.04 }),
  silkBright: paint('silk', 0x804cb8, { variance: 0.04 }),
  saddleSeat: paint('fur', 0x3b1c5c, { variance: 0.04 }),
  plumeMain: paint('silk', 0x8247b8, { variance: 0.04 }),
  plumeDeep: paint('silk', 0x401c69, { variance: 0.04 }),
  brassMid: paint('metal', 0xd6894a, { variance: 0.04 }),
  brassLight: paint('metal', 0xf5b878, { variance: 0.03 }),
});

function buildSandstriderProfile() {
  return anatomicalProfile([
    { z: -24, cy: 36.5, rx: 4.8, ryTop: 5.8, ryBot: 5.2, station: ANATOMY_STATIONS.muscular_croup },
    { z: -15, cy: 37.0, rx: 8.4, ryTop: 9.6, ryBot: 7.8, station: ANATOMY_STATIONS.muscular_croup },
    { z: -5, cy: 35.8, rx: 7.6, ryTop: 9.0, ryBot: 7.2, station: ANATOMY_STATIONS.tucked_flank },
    { z: 6, cy: 36.4, rx: 8.4, ryTop: 9.8, ryBot: 9.0, station: ANATOMY_STATIONS.deep_ribcage },
    { z: 16, cy: 38.0, rx: 9.0, ryTop: 10.8, ryBot: 9.6, station: ANATOMY_STATIONS.withers_crest },
    { z: 22, cy: 38.2, rx: 6.2, ryTop: 8.0, ryBot: 7.6, station: ANATOMY_STATIONS.chest_keel },
  ]);
}

function drawDesertStriderHoof(point, xStart, zCenter, pal) {
  // Nimble bronze-capped split desert hooves grounded flat at y = 0..1
  for (let y = 0; y <= 5; y += 1) {
    for (let dz = -2; dz <= 3; dz += 1) {
      if (y >= 2 && Math.abs(dz) > 2) continue;
      for (let dx = 1; dx <= 4; dx += 1) {
        if (y <= 1 && dz === 3 && (dx === 2 || dx === 3)) continue;
        const col = y === 4 ? pal.hoofBronze : y === 5 ? pal.coatMask : pal.hoofDark;
        point(xStart + dx, y, zCenter + dz, col, 'fur');
      }
    }
  }
}

export function buildSunspireGildedSandstriderVisual(ctx = {}) {
  const form = ctx.look?.form || 'sunspire_turquoise';
  const pal = form === 'mirage_amethyst' ? P_MIRAGE : P_TURQUOISE;
  const profile = buildSandstriderProfile();

  return buildMythicMountRig({
    id: ASSET_ID,
    voxelSizeMeters: VS,
    archetype: 'quadruped',
    ctx,
    motionProfile: MOTION_PROFILE,
    availableActions: AVAILABLE_ACTIONS,
    limits: SANDSTRIDER_LIMITS,
    materialKeys: MATERIAL_KEYS,
    saddleSocket: SADDLE_SOCKET,
    eyeSockets: EYE_SOCKETS,
    speciesTaxonomy: SPECIES_TAXONOMY,
    sculpt(part) {
      // 1. Torso: golden-sand charger coat ('fur'), turquoise-gold sultanate silk caparison ('silk'),
      //    ornate brass breast crescent, medallions & saddle bows ('brass'), plumed cantle fan ('feather') = 4 draws
      part('torso', 'root', [0, 35, 0], [-14, 18, -28], [14, 60, 28], 'fur', ({ loft, symPoint, bridge, ring, rod }) => {
        loft(
          profile,
          -23,
          22,
          (x, y, z, v) => {
            if (v > 0.55) return { color: pal.coatDark(x, y, z), mat: 'fur' };
            if (v < -0.45) return { color: pal.coatBelly(x, y, z), mat: 'fur' };
            if (v > 0.25) return { color: pal.coatLight(x, y, z), mat: 'fur' };
            return { color: pal.coatMid(x, y, z), mat: 'fur' };
          },
          { capStart: true, capEnd: true },
        );

        // Turquoise-and-gold sultanate silk caparison cloth with geometric diamond weave & scalloped tassels
        for (let z = -22; z <= 16; z += 1) {
          const sec = profile(z);
          for (let px = 0; px <= 10; px += 1) {
            const u = (px + 0.5) / (sec.rx + 1.2);
            if (u > 1.04) continue;
            const archY = Math.round(sec.cy + (sec.ryTop + 1.2) * Math.sqrt(Math.max(0.06, 1 - u * u * 0.8)));
            const isHem = z <= -20 || z >= 14;
            const isDiamond = Math.abs((Math.abs(z) % 6) - 3) + Math.abs((px % 6) - 3) === 3;
            const col = isHem ? pal.silkGold : (isDiamond ? pal.silkBright : pal.silkMain);
            symPoint(px, archY, z, col, 'silk');
            symPoint(px, archY - 1, z, pal.silkDeep, 'silk');
          }
          const skirtTop = Math.round(sec.cy + 4);
          const skirtBot = Math.round(sec.cy - sec.ryBot + (z > 3 && z < 11 ? 3 : 0));
          const xOuter = Math.round(sec.rx + 1);
          for (let y = skirtTop; y >= skirtBot; y -= 1) {
            const isBottomBand = y <= skirtBot + 1;
            const isTrim = isBottomBand || z <= -20 || z >= 14;
            const isDiamond = (Math.abs(z % 6) === Math.abs((y - skirtBot) % 6));
            const col = isTrim
              ? pal.silkGold
              : isDiamond
                ? pal.silkIvory
                : (y % 5 === 0 ? pal.silkBright : pal.silkMain);
            symPoint(xOuter, y, z, col, 'silk');
            symPoint(xOuter - 1, y, z, pal.silkDeep, 'silk');
          }
          // Hanging golden scalloped silk tassels every 4 voxels along lower edge
          if (z >= -20 && z <= 14 && Math.abs(z) % 4 === 0) {
            symPoint(xOuter, skirtBot - 1, z, pal.silkGold, 'silk');
            symPoint(xOuter, skirtBot - 2, z, pal.brassLight, 'brass');
          }
        }

        // Royal front silk chest apron beneath gilded brass crescent breast-collar
        for (let y = 28; y <= 41; y += 1) {
          const hw = Math.round(4 + (y - 28) * 0.22);
          for (let px = 0; px <= hw; px += 1) {
            const zOut = Math.round(23.2 - (px * px) / 14);
            const isEdge = y <= 29 || px === hw;
            symPoint(px, y, zOut, isEdge ? pal.silkGold : pal.silkMain, 'silk');
            symPoint(px, y, zOut - 1, pal.silkDeep, 'silk');
          }
        }
        // Ornate gilded brass sultanate crescent breastplate medallion
        for (let dy = -3; dy <= 3; dy += 1) {
          for (let px = 0; px <= 3; px += 1) {
            const d = Math.hypot(px, dy);
            if (d <= 3.0) {
              symPoint(px, 39 + dy, 25, d <= 1.4 ? pal.brassLight : pal.brassMid, 'brass');
              symPoint(px, 39 + dy, 24, pal.brassDark, 'brass');
            }
          }
        }
        // Brass harness straps hugging curved chest profile cleanly back to saddle
        for (let z = 11; z <= 23; z += 1) {
          const sec = profile(z);
          const hx = Math.min(10, Math.round(sec.rx + 0.4));
          symPoint(hx, 42, z, z % 3 === 0 ? pal.brassLight : pal.brassMid, 'brass');
          symPoint(hx - 1, 42, z, pal.brassDark, 'brass');
        }

        // Flanking gilded circular sultanate medallions anchored into caparison
        for (const mz of [-11, 10]) {
          for (let dy = -2; dy <= 2; dy += 1) {
            for (let dz = -2; dz <= 2; dz += 1) {
              if (Math.hypot(dy, dz) <= 2.1) {
                symPoint(10, 35 + dy, mz + dz, pal.brassMid, 'brass');
                symPoint(11, 35 + dy, mz + dz, Math.hypot(dy, dz) < 1.1 ? pal.brassLight : pal.brassDark, 'brass');
              }
            }
          }
        }

        // Turquoise sultanate cushion saddle seat ('fur', top y = 48 across z = -5..7 -> matches SADDLE_SOCKET)
        for (let z = -5; z <= 7; z += 1) {
          for (let px = 0; px <= 5; px += 1) {
            const seatY = 48 + Math.round((px * px) / 28);
            symPoint(px, seatY - 1, z, pal.leatherStrap, 'fur');
            symPoint(px, seatY, z, px <= 4 ? pal.saddleSeat : pal.leatherStrap, 'fur');
          }
        }
        // High arched gilded brass sultanate pommel (z = 7..8) & ornate cantle (z = -7..-6)
        for (let px = 0; px <= 6; px += 1) {
          const arcH = Math.round(54 - (px * px) / 14);
          for (let y = 47; y <= arcH; y += 1) {
            const isRim = y === arcH || px === 6;
            symPoint(px, y, 8, isRim ? pal.brassLight : pal.silkMain, isRim ? 'brass' : 'silk');
            symPoint(px, y, 7, isRim ? pal.brassMid : pal.silkDeep, isRim ? 'brass' : 'silk');
            symPoint(px, y, -6, isRim ? pal.brassLight : pal.silkMain, isRim ? 'brass' : 'silk');
            symPoint(px, y, -7, isRim ? pal.brassMid : pal.silkDeep, isRim ? 'brass' : 'silk');
          }
        }
        symPoint(0, 55, 8, pal.brassLight, 'brass');
        symPoint(0, 55, -6, pal.brassLight, 'brass');

        // Sculpted turquoise-and-gold plumed fan flaring rearward from cantle apex (`feather`, clear of seat!)
        rod(
          [
            [-0.5, 54, -7, 1.5],
            [-0.5, 57, -10, 1.8],
            [-0.5, 58, -14, 1.3],
          ],
          (_x, _y, _z, _nx, _ny, _nz, t) => (t > 0.72 ? pal.plumeTip : (t < 0.35 ? pal.plumeDeep : pal.plumeMain)),
          'feather',
        );
        for (const s of [-1, 1]) {
          const fx = s < 0 ? -4 : 3;
          rod(
            [
              [s < 0 ? -2 : 1, 53, -7, 1.3],
              [fx, 56, -11, 1.2],
              [fx + (s < 0 ? -1 : 1), 57, -14, 1.0],
            ],
            (_x, _y, _z, _nx, _ny, _nz, t) => (t > 0.65 ? pal.plumeIvory : pal.plumeMain),
            'feather',
          );
        }

        // Brass crupper band + girth + leather stirrup straps + teardrop brass stirrups
        for (let px = 0; px <= 8; px += 1) {
          const yArc = Math.round(46.0 - (px * px) / 18);
          symPoint(px, yArc, -19, pal.brassLight, 'brass');
          symPoint(px, yArc, -20, pal.brassMid, 'brass');
        }
        for (const gz of [1, 3]) {
          ring(profile(gz), gz, 0.9, 'silk', () => pal.silkDeep);
        }
        for (let y = 46; y >= 31; y -= 1) {
          symPoint(9, y, 2, pal.leatherStrap, 'fur');
        }
        for (let z = 0; z <= 4; z += 1) {
          symPoint(10, 29, z, pal.brassLight, 'brass');
          symPoint(10, 30, z, pal.brassMid, 'brass');
          if (z === 0 || z === 4) {
            symPoint(10, 31, z, pal.brassMid, 'brass');
            symPoint(10, 32, z, pal.brassDark, 'brass');
          }
        }
        bridge(-11, 32, 2, -11, 32, 0, 'brass', pal.brassMid, 1);
        bridge(10, 32, 2, 10, 32, 0, 'brass', pal.brassMid, 1);
        bridge(-11, 32, 2, -11, 32, 4, 'brass', pal.brassMid, 1);
        bridge(10, 32, 2, 10, 32, 4, 'brass', pal.brassMid, 1);
      });

      // 2. Graceful arched desert charger neck + oryx masked head + swept-back ribbed scimitar horns ('brass')
      //    + flowing turquoise-and-gold plumed crest ('feather') + keen golden eyes ('eye_cornea') = 4 draws
      part('head', 'torso', [0, 39, 17], [-16, 32, -8], [16, 84, 46], 'fur', ({ sweep, symPoint, symRod, symEyes, bridge, rod, point }) => {
        // Tall slender arched sand-charger neck
        sweep(
          [
            { x: 0, y: 39, z: 16, rx: 5.6, ry: 6.6 },
            { x: 0, y: 47, z: 19, rx: 4.5, ry: 6.0 },
            { x: 0, y: 55, z: 23.5, rx: 3.9, ry: 5.2 },
            { x: 0, y: 60, z: 27.5, rx: 3.8, ry: 4.5 },
          ],
          (x, y, z) => ({
            color: z >= 22 && y <= 55 ? pal.coatBelly(x, y, z) : (y >= 54 ? pal.coatLight(x, y, z) : pal.coatMid(x, y, z)),
            mat: 'fur',
          }),
          { capStart: true, capEnd: true },
        );

        // Tall flowing turquoise-and-gold plumed sultanate nape mane & soaring brow crest (`feather`)
        for (let i = 0; i <= 18; i += 1) {
          const t = i / 18;
          const yM = Math.round(42 + t * 21);
          const zM = Math.round(13 + t * 13);
          symPoint(0, yM, zM, i % 4 === 0 ? pal.plumeTip : pal.plumeMain, 'feather');
          symPoint(0, yM, zM + 1, pal.plumeDeep, 'feather');
          symPoint(1, yM, zM + 1, i % 5 === 0 ? pal.plumeIvory : pal.plumeMain, 'feather');
          symPoint(0, yM, zM - 1, pal.plumeMain, 'feather');
        }
        // Soaring royal plumed forehead crest rising from the brass diadem
        rod(
          [
            [-0.5, 63, 29, 1.5],
            [-0.5, 70, 28, 1.7],
            [-0.5, 75, 22, 1.5],
            [-0.5, 73, 15, 1.1],
          ],
          (_x, _y, _z, _nx, _ny, _nz, t) => (
            t > 0.78 ? pal.plumeTip : t > 0.48 ? pal.plumeIvory : (t < 0.2 ? pal.plumeDeep : pal.plumeMain)
          ),
          'feather',
        );

        // Sculpted swift desert-oryx head with crisp dark facial stripe mask
        sweep(
          [
            { x: 0, y: 59.5, z: 26.5, rx: 4.1, ry: 4.5 },
            { x: 0, y: 56.0, z: 31.5, rx: 3.3, ry: 3.8 },
            { x: 0, y: 51.5, z: 37.0, rx: 2.5, ry: 3.0 },
            { x: 0, y: 49.0, z: 41.2, rx: 2.1, ry: 2.3 },
          ],
          (x, y, z) => {
            const isMaskBand = (z >= 33 && z <= 37 && Math.abs(x + 0.5) >= 1.5) || (z >= 29 && z <= 33 && Math.abs(x + 0.5) <= 1.2 && y >= 57);
            if (isMaskBand) return { color: pal.coatMask(x, y, z), mat: 'fur' };
            return { color: z >= 38 ? pal.coatBelly(x, y, z) : pal.coatLight(x, y, z), mat: 'fur' };
          },
          { capStart: true, capEnd: true },
        );
        symPoint(1, 49, 43, pal.hoofDark, 'fur');

        // Alert slender desert ears
        for (const s of [-1, 1]) {
          const ex = s < 0 ? -3 : 2;
          bridge(ex, 62, 26, s < 0 ? -7 : 6, 68, 25, 'fur', pal.coatMid, 1);
          point(s < 0 ? -6 : 5, 66, 25, pal.coatBelly, 'fur');
        }

        // Ornate gilded brass sultanate brow diadem, noseband filigree & bit rings
        for (let px = 0; px <= 3; px += 1) {
          symPoint(px, 61, 30, px <= 1 ? pal.brassLight : pal.brassMid, 'brass');
          symPoint(px, 62, 30, px === 0 ? pal.brassLight : pal.brassDark, 'brass');
        }
        symPoint(0, 63, 30, pal.brassLight, 'brass');
        for (let y = 49; y <= 55; y += 1) {
          symPoint(3, y, 35, y % 2 === 0 ? pal.brassLight : pal.brassMid, 'brass');
        }
        for (let px = 0; px <= 2; px += 1) {
          symPoint(px, 52, 39, pal.brassLight, 'brass');
          symPoint(px, 51, 40, pal.brassMid, 'brass');
        }
        symPoint(3, 49, 39, pal.brassLight, 'brass');
        symPoint(2, 49, 39, pal.brassMid, 'brass');
        bridge(-4, 49, 38, -4, 53, 35, 'brass', pal.brassMid, 1);
        bridge(3, 49, 38, 3, 53, 35, 'brass', pal.brassMid, 1);

        // DRAMATIC TWIN SWEPT-BACK RIBBED SCIMITAR HORNS (gold-banded dark horn in `brass`, 2+ vox thick!)
        symRod(
          [
            [2.8, 62, 27, 1.85],
            [5.0, 68, 23, 1.65],
            [7.4, 74, 16, 1.5],
            [9.0, 78, 8, 1.3],
            [9.5, 80, 0, 1.05],
          ],
          (_x, _y, _z, _nx, _ny, _nz, t) => {
            if (t > 0.85) return { color: pal.brassLight, mat: 'brass' };
            const ringWave = Math.sin(t * Math.PI * 16);
            return { color: ringWave > 0.2 ? pal.brassMid : (t < 0.25 ? pal.hornMid : pal.hornDark), mat: 'brass' };
          },
          'brass',
        );

        // Solid dark-mask socket backing strictly behind even-aligned keen golden eyes (R = 4..5, L = -6..-5)
        for (let y = 56; y <= 57; y += 1) {
          symPoint(3, y, 28, pal.coatMask, 'fur');
          symPoint(4, y, 27, pal.coatMask, 'fur');
          symPoint(5, y, 27, pal.coatMask, 'fur');
        }
        symEyes(4, 56, 28, pal.eyeIris, pal.eyeGlint, pal.eyePupil, 'eye_cornea');
      });

      // 3. Flowing desert tail dressed in turquoise-and-gold sultanate feather wrap ('fur', 'feather', 2 draws)
      part('tail', 'torso', [0, 39, -22], [-6, 13, -40], [6, 43, -20], 'fur', ({ sweep }) => {
        sweep(
          [
            { x: 0, y: 39, z: -21, rx: 2.3, ry: 2.3 },
            { x: 0, y: 34, z: -27, rx: 2.9, ry: 2.8 },
            { x: 0, y: 25, z: -32, rx: 3.1, ry: 3.0 },
            { x: 0, y: 17, z: -34, rx: 2.3, ry: 2.4 },
            { x: 0, y: 14, z: -32, rx: 1.5, ry: 1.6 },
          ],
          (x, y, z) => {
            if (y >= 33) return { color: pal.coatDark(x, y, z), mat: 'fur' };
            if (y <= 18) return { color: pal.plumeTip, mat: 'feather' };
            if (y >= 24 && y <= 31) return { color: Math.abs(x + 0.5) <= 1.2 ? pal.plumeTip : pal.plumeMain, mat: 'feather' };
            return { color: hash3(x, y, z) > 0.45 ? pal.plumeIvory : pal.plumeDeep, mat: 'feather' };
          },
          { capStart: true, capEnd: true },
        );
      });

      // 4-7. Long swift mirror-symmetric desert charger legs with turquoise-gold wraps & bronze hooves (4 draws)
      for (const s of [-1, 1]) {
        const side = s < 0 ? 'L' : 'R';
        for (const [front, zBase] of [[true, 16], [false, -18]]) {
          const tag = (front ? 'F' : 'B') + side;
          const xStart = s < 0 ? -12 : 6;
          const xCenter = xStart + 2.5;
          const pivotX = s < 0 ? -9 : 8;
          const xLo = s < 0 ? -14 : 4;
          const xHi = s < 0 ? -4 : 14;
          part(`leg_${tag}`, 'torso', [pivotX, 32, zBase], [xLo, 0, zBase - 8], [xHi, 40, zBase + 8], 'fur', ({ limb, point }) => {
            limb(
              [
                { x: xCenter, y: 36, z: zBase, rxLat: 3.0, rxMed: 3.3, rFront: 3.9, rBack: 4.1 },
                { x: xCenter, y: 22, z: zBase + (front ? 0.5 : -2.2), rxLat: 2.6, rxMed: 2.5, rFront: 2.8, rBack: 3.0 },
                { x: xCenter, y: 12, z: zBase + (front ? 0.0 : -1.5), rxLat: 2.2, rxMed: 2.2, rFront: 2.4, rBack: 2.5 },
                { x: xCenter, y: 4, z: zBase, rxLat: 2.2, rxMed: 2.2, rFront: 2.3, rBack: 2.4 },
              ],
              (x, y, z) => {
                // Sultanate turquoise-and-gold ankle wrap bands
                if (y >= 10 && y <= 16) return { color: y === 10 || y === 16 ? pal.silkGold : pal.silkMain(x, y, z), mat: 'fur' };
                if (y < 10) return { color: pal.coatMask(x, y, z), mat: 'fur' };
                return { color: pal.coatMid(x, y, z), mat: 'fur' };
              },
              { sideSign: s, capStart: true, capEnd: true },
            );
            drawDesertStriderHoof(point, xStart, zBase, pal);
          });
        }
      }
    },
  });
}

export function build(ctx = {}) {
  return buildSunspireGildedSandstriderVisual(ctx);
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.36, y: 0, z: -1.2 }),
  max: Object.freeze({ x: 0.36, y: 2.43, z: 1.2 }),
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
    tag: 'mythic_mount_hitbox',
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.44, y: 0, z: -0.96 }),
      max: Object.freeze({ x: 0.44, y: 1.9, z: 1.28 }),
    }),
  }),
]);

export const SOCKETS = Object.freeze([
  Object.freeze({
    socketId: 'head',
    parentBoneId: 'head',
    position: Object.freeze({ x: 0, y: 0.36, z: 0.7 }),
    rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
  }),
  SADDLE_SOCKET,
]);

export const ASSET_ENTRY = buildMythicMountEntry({
  id: ASSET_ID,
  name: '耀日尖塔鎏金沙骑',
  nameEn: 'Sunspire Gilded Sandstrider',
  lore: '驰骋于琥珀峡谷与耀日沙海的苏丹御前传奇沙骑，通体流金沙色毛皮与羚面纹饰，披挂松石鎏金苏丹丝绸披衣与孔雀羽饰，双弯环纹金角冠以翠羽头冠。',
  biomeId: BIOME_ID,
  polityId: POLITY_ID,
  subBiomes: ['amber_canyon_badlands', 'desert_oasis', 'sunspire_dune_sea'],
  tier: 4,
  sizeTier: 'mythic_desert_mount',
  voxelSizeMeters: VS,
  bounds: DEFAULT_BOUNDS,
  colliders: COLLIDERS,
  sharedMaterialKeys: ['fur', 'silk', 'brass', 'feather'],
  declaredPrimitives: 118,
  declaredVertices: 5900,
  declaredDrawCalls: 3,
  tags: ['fauna', 'mount', 'sandstrider', 'sunspire', 'legendary', 'amber_canyon_badlands', 'neutral_steppe_nomad_khanate'],
  combatStats: {
    level: 8,
    maxHp: 158,
    ac: 18,
    speed: 21.0,
    abilities: { STR: 16, DEX: 21, CON: 16, INT: 6, WIS: 15, CHA: 17 },
    actions: ['dune_sprint', 'scimitar_gore'],
    xpReward: 730,
  },
  saddleSocket: SADDLE_SOCKET,
  sockets: SOCKETS,
  motionProfile: MOTION_PROFILE,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 2, eyeHeightV: 2, lashHex: '#211710', eyelidHex: '#4f3a26' },
    mouth: { bone: 'head', lipHex: '#332419', backingHex: '#17100b' },
    overlays: { eyeGlow01: 0.24, eyeGlowHex: '#f5be36' },
  },
  speciesTaxonomy: SPECIES_TAXONOMY,
  variantMatrix: VARIANT_MATRIX,
  discoveryMetaCfg: {
    rarityTier: 4,
    rewardCategory: 'signature_appearance',
    climateTags: ['arid', 'desert', 'badlands'],
    sourceEventTags: ['endgame_mount', 'sunspire_royal_stables'],
  },
  iconRecipeCfg: { azimuthDeg: 38, elevationDeg: 18, primary: 'silk', secondary: 'brass', fixed: 'feather' },
  extraMeta: { heightMeters: 2.43, bodyLengthMeters: 2.49 },
  liveRigDrawCalls: 14,
  buildVisual: buildSunspireGildedSandstriderVisual,
});

export default ASSET_ENTRY;
