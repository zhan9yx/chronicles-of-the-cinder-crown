/**
 * @file src/content/packs/fauna/mythic_mounts_and_celestial_steeds/crt_mount_alpine_glacier_antler_moose.js
 * Alpine Glacier Antler Moose (`crt_mount_alpine_glacier_antler_moose`).
 * Biome: `alpine_frost_ridge` | Polity: `marches_ironthorn` (`vs = 0.032m`).
 *
 * Massive deep-umber highland royal bull moose mount (7 solid bones, 13 live drawCalls):
 * - Broad humped highland shoulders & deep-umber shaggy coat (`fur`) wearing a
 *   fur-trimmed Ironthorn wool saddle-blanket (`fabric` + thick silver-wolf fur trim),
 *   carved timber-framed pack-saddle (`timber`, `saddleSocket`), and a prominent
 *   hanging brass trail bell on the wide leather breast collar (`brass`).
 * - Massive bull neck with swinging bearded throat dewlap, bulbous overhanging
 *   Roman moose snout (`fur`), broad palmate shovel-like frost-tipped ivory antlers
 *   (`ice`) inlaid with glowing cyan frost glyphs (`emissive_rune`), and symmetric
 *   even-aligned bright amber eyes (`eye_cornea`).
 * - Tufted dark-umber scut tail (`fur`) and tall frost-dusted highland legs with
 *   wide snowshoe cloven hooves grounded flat at y = 0..1.
 */

import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import {
  ANATOMY_STATIONS,
  anatomicalProfile,
  buildMythicMountEntry,
  buildMythicMountRig,
  createBoneAlignedSaddleSocket,
} from './mythicMountsRigKit.js';

export const ASSET_ID = 'crt_mount_alpine_glacier_antler_moose';
export const BIOME_ID = 'alpine_frost_ridge';
export const POLITY_ID = 'marches_ironthorn';
const VS = 0.032;

const MATERIAL_KEYS = Object.freeze(['fur', 'fabric', 'timber', 'brass', 'ice', 'emissive_rune', 'eye_cornea', 'eyelid_skin']);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'cervid_alpine_bull_moose',
  archetype: 'ungulate_quadruped',
  intelligenceTier: 'Low',
  dignityTier: 'MythicHighlandMount',
});

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'HorizontalRect',
  nocturnalDilate: false,
  nightGlow: 0.25,
  moodTint: Object.freeze([0.92, 0.64, 0.2]),
});

// head pivot [0, 41, 17]; recessed Option-B cornea R at x=4, L at x=-5, y=56..57, z=28..29
export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-5 * VS, 15 * VS, 11 * VS]),
      max: Object.freeze([-4 * VS, 17 * VS, 13 * VS]),
    }),
    center: Object.freeze([-4.5 * VS, 16 * VS, 12 * VS]),
    facing: Object.freeze([-1, 0, 0]),
    voxelSize: VS,
    pupilShape: 'HorizontalRect',
    irisHex: '#e39a24',
    eyelidHex: '#38281d',
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([4 * VS, 15 * VS, 11 * VS]),
      max: Object.freeze([5 * VS, 17 * VS, 13 * VS]),
    }),
    center: Object.freeze([4.5 * VS, 16 * VS, 12 * VS]),
    facing: Object.freeze([1, 0, 0]),
    voxelSize: VS,
    pupilShape: 'HorizontalRect',
    irisHex: '#e39a24',
    eyelidHex: '#38281d',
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
  attackStyle: 'antler_gore',
  intelligenceTier: 'Low',
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  idle: 'guard',
  strideHz: 1.28,
  sway: 0.028,
  lateral: 0.015,
  counter: 0.032,
  tailLag: 0.55,
  crestLag: 0.2,
  breathHz: 0.34,
  breath: 0.01,
  curiosity: 0.2,
  windup: 0.44,
  strike: 0.22,
  recovery: 0.46,
});

const MOOSE_LIMITS = Object.freeze({
  torso: jointLimits('torso', true, { rx: [-0.18, 0.18], ry: [-0.2, 0.2], rz: [-0.12, 0.12], bend: 0.26 }),
  head: jointLimits('head', false, { rx: [-0.38, 0.54], ry: [-0.46, 0.46], rz: [-0.2, 0.2], bend: 0.74 }),
  tail: jointLimits('tail', false, { rx: [-0.32, 0.36], ry: [-0.42, 0.42], rz: [-0.22, 0.22], bend: 0.52 }),
  leg_FL_upper: jointLimits('leg_FL_upper', false, { rx: [-0.52, 0.52], ry: [-0.08, 0.08], rz: [-0.1, 0.1] }),
  leg_FR_upper: jointLimits('leg_FR_upper', false, { rx: [-0.52, 0.52], ry: [-0.08, 0.08], rz: [-0.1, 0.1] }),
  leg_BL_upper: jointLimits('leg_BL_upper', false, { rx: [-0.52, 0.52], ry: [-0.08, 0.08], rz: [-0.1, 0.1] }),
  leg_BR_upper: jointLimits('leg_BR_upper', false, { rx: [-0.52, 0.52], ry: [-0.08, 0.08], rz: [-0.1, 0.1] }),
  leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [-0.82, 0.0], ry: [-0.04, 0.04], rz: [-0.06, 0.06] }),
  leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [-0.82, 0.0], ry: [-0.04, 0.04], rz: [-0.06, 0.06] }),
  leg_BL_lower: jointLimits('leg_BL_lower', false, { rx: [-0.82, 0.0], ry: [-0.04, 0.04], rz: [-0.06, 0.06] }),
  leg_BR_lower: jointLimits('leg_BR_lower', false, { rx: [-0.82, 0.0], ry: [-0.04, 0.04], rz: [-0.06, 0.06] }),
  mount_saddle_attachment: jointLimits('mount_saddle_attachment', false, { rx: [0, 0], ry: [0, 0], rz: [0, 0] }),
});

export const SADDLE_SOCKET = createBoneAlignedSaddleSocket(
  'torso',
  [0, 11.5 * VS, 0.5 * VS],
  Number((47.5 * VS).toFixed(4)),
  'Fur-trimmed Ironthorn contoured highland pack-saddle nestled flush behind the bull shoulder hump.',
);

export const MOUNT_SADDLE_SOCKET = Object.freeze({
  anchorLocal: Object.freeze([0, Number((45.5 * VS).toFixed(4)), Number((-0.5 * VS).toFixed(4))]),
  backLengthM: Number((16 * VS).toFixed(4)),
  torsoWidthM: Number((21 * VS).toFixed(4)),
  girthHeightM: Number((21 * VS).toFixed(4)),
  mountClass: 'cervid',
  humpType: 'shoulder_hump',
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    id: 'moose_ironthorn_glacier',
    look: Object.freeze({ form: 'ironthorn_glacier', biome: BIOME_ID }),
    summaryZh: '凛峰霜角巨驼鹿：深褐高肩雄鹿、铁荆狼毛滚边鞍毯、雕木行鞍、黄铜驼铃与冰晶符文宽掌巨角',
  }),
  Object.freeze({
    id: 'moose_frostpeak_elder',
    look: Object.freeze({ form: 'frostpeak_elder', biome: 'alpine_snowpeak' }),
    summaryZh: '雪巅霜鬓老驼鹿：霜褐长毛古鹿、绯岩厚毯、白橡木鞍架、亮铜驼铃与苍蓝冰霜巨角',
  }),
]);

const P_IRONTHORN = Object.freeze({
  coatDark: paint('fur', 0x2c1f16, { variance: 0.05 }),
  coatMid: paint('fur', 0x473224, { variance: 0.05 }),
  coatLight: paint('fur', 0x664935, { variance: 0.05 }),
  coatHump: paint('fur', 0x3b291d, { variance: 0.05 }),
  furTrim: paint('fur', 0xd6d2c9, { variance: 0.04 }),
  furTrimShade: paint('fur', 0xa8a39b, { variance: 0.04 }),
  legAsh: paint('fur', 0x998e82, { variance: 0.04 }),
  leatherSeat: paint('fur', 0x59341d, { variance: 0.04 }),
  leatherStrap: paint('fur', 0x382012, { variance: 0.04 }),
  clothMain: paint('silk', 0x2a4659, { variance: 0.04 }),
  clothDeep: paint('silk', 0x192b38, { variance: 0.04 }),
  clothAccent: paint('silk', 0x8f2c26, { variance: 0.04 }),
  clothIvory: 0xd9d5cc,
  timberDark: paint('timber', 0x472e1c, { variance: 0.05 }),
  timberMid: paint('timber', 0x734d30, { variance: 0.05 }),
  timberLight: paint('timber', 0x9c6d46, { variance: 0.04 }),
  brassDark: paint('metal', 0x8c641f, { variance: 0.04 }),
  brassMid: paint('metal', 0xd4a33b, { variance: 0.04 }),
  brassLight: paint('metal', 0xf2cf68, { variance: 0.03 }),
  antlerIvory: 0xdcd6c8,
  antlerCream: 0xf0ece1,
  antlerBase: 0x9e9585,
  iceTip: 0x9ce3f5,
  iceMid: 0x69b8d9,
  frostGlow: 0xaef6ff,
  frostDeep: 0x39b5e6,
  hoofDark: 0x1e1a17,
  hoofRim: 0x4d433a,
  eyeIris: 0xe39a24,
  eyePupil: 0x18100a,
  eyeGlint: 0xfff5d8,
});

const P_ELDER = Object.freeze({
  ...P_IRONTHORN,
  coatDark: paint('fur', 0x3b302a, { variance: 0.05 }),
  coatMid: paint('fur', 0x5c4b40, { variance: 0.05 }),
  coatLight: paint('fur', 0x8f7d70, { variance: 0.05 }),
  coatHump: paint('fur', 0x756458, { variance: 0.05 }),
  clothMain: paint('silk', 0x5c1f24, { variance: 0.04 }),
  clothDeep: paint('silk', 0x361115, { variance: 0.04 }),
  clothAccent: paint('silk', 0x2d485c, { variance: 0.04 }),
  timberMid: paint('timber', 0x8f7356, { variance: 0.04 }),
  timberLight: paint('timber', 0xb89c78, { variance: 0.04 }),
  iceTip: 0xb6d6fa,
  frostGlow: 0xd8edff,
  frostDeep: 0x4c93eb,
});

function buildMooseProfile() {
  // Authentic massive bull moose profile: pronounced towering shoulder hump vs sloping croup
  return anatomicalProfile([
    { z: -23, cy: 35.0, rx: 5.4, ryTop: 6.2, ryBot: 5.6, station: ANATOMY_STATIONS.muscular_croup },
    { z: -14, cy: 35.5, rx: 9.8, ryTop: 9.4, ryBot: 8.6, station: ANATOMY_STATIONS.muscular_croup },
    { z: -4, cy: 35.2, rx: 9.4, ryTop: 9.6, ryBot: 8.8, station: ANATOMY_STATIONS.tucked_flank },
    { z: 7, cy: 36.8, rx: 10.2, ryTop: 11.4, ryBot: 9.8, station: ANATOMY_STATIONS.deep_ribcage },
    { z: 16, cy: 39.2, rx: 11.0, ryTop: 13.0, ryBot: 10.8, station: ANATOMY_STATIONS.withers_crest },
    { z: 23, cy: 38.8, rx: 7.4, ryTop: 9.2, ryBot: 8.6, station: ANATOMY_STATIONS.chest_keel },
  ]);
}

function drawSnowshoeMooseHoof(point, xStart, zCenter, pal) {
  // Broad flared highland cloven moose hoof grounded flat at y = 0..1
  for (let y = 0; y <= 4; y += 1) {
    for (let dz = -3; dz <= 3; dz += 1) {
      if (y >= 2 && Math.abs(dz) > 2) continue;
      for (let dx = 0; dx <= 5; dx += 1) {
        if (y <= 1 && dz === 3 && (dx === 2 || dx === 3)) continue;
        if (y <= 1 && (dx === 0 || dx === 5) && Math.abs(dz) === 3) continue;
        const col = y === 4 ? pal.hoofRim : pal.hoofDark;
        point(xStart + dx, y, zCenter + dz, col, 'fur');
      }
    }
  }
}

export function buildAlpineGlacierAntlerMooseVisual(ctx = {}) {
  const form = ctx.look?.form || 'ironthorn_glacier';
  const pal = form === 'frostpeak_elder' ? P_ELDER : P_IRONTHORN;
  const profile = buildMooseProfile();

  return buildMythicMountRig({
    id: ASSET_ID,
    voxelSizeMeters: VS,
    archetype: 'quadruped',
    ctx,
    motionProfile: MOTION_PROFILE,
    availableActions: AVAILABLE_ACTIONS,
    limits: MOOSE_LIMITS,
    materialKeys: MATERIAL_KEYS,
    saddleSocket: SADDLE_SOCKET,
    mountSaddleSocket: MOUNT_SADDLE_SOCKET,
    eyeSockets: EYE_SOCKETS,
    speciesTaxonomy: SPECIES_TAXONOMY,
    sculpt(part) {
      // 1. Torso: 100% solid bare wild bull moose body + shaggy dorsal shoulder hump ('fur')
      part('torso', 'root', [0, 36, 0], [-16, 18, -28], [16, 62, 28], 'fur', ({ loft, symPoint }) => {
        loft(
          profile,
          -22,
          22,
          (x, y, z, v) => {
            if (z >= 10 && y >= 42) return { color: pal.coatHump(x, y, z), mat: 'fur' };
            if (v > 0.35) return { color: pal.coatLight(x, y, z), mat: 'fur' };
            if (v < -0.5) return { color: pal.coatDark(x, y, z), mat: 'fur' };
            return { color: pal.coatMid(x, y, z), mat: 'fur' };
          },
          { capStart: true, capEnd: true },
        );

        // Shaggy moose dorsal shoulder mane hump tuft rising solidly over withers
        for (let z = 11; z <= 20; z += 1) {
          const humpTop = 53 - Math.abs(z - 15) * 0.45;
          for (let px = 0; px <= 3; px += 1) {
            for (let y = 49; y <= Math.round(humpTop - px * 0.6); y += 1) {
              symPoint(px, y, z, y >= humpTop - 1 ? pal.coatLight : pal.coatHump, 'fur');
            }
          }
        }
      });

      // 1b. Decoupled swappable highland pack-saddle, Ironthorn blanket & trail bell (omitted when ctx.saddleMode === 'bare')
      if (ctx?.saddleMode !== 'bare') {
        part('mount_saddle_attachment', 'torso', [0, 36, 0], [-16, 18, -28], [16, 62, 28], 'fabric', ({ symPoint, bridge, ring, point }) => {
          // Ironthorn woven wool saddle-blanket draping over flanks with thick silver-wolf fur trim
          for (let z = -18; z <= 12; z += 1) {
            const sec = profile(z);
            for (let px = 0; px <= 11; px += 1) {
              const u = (px + 0.5) / (sec.rx + 1.2);
              if (u > 1.04) continue;
              const archY = Math.round(sec.cy + (sec.ryTop + 1.1) * Math.sqrt(Math.max(0.06, 1 - u * u * 0.8)));
              const isFurEdge = z <= -16 || z >= 10;
              if (isFurEdge) {
                symPoint(px, archY, z, (px + z) % 2 === 0 ? pal.furTrim : pal.furTrimShade, 'fur');
                symPoint(px, archY - 1, z, pal.furTrimShade, 'fur');
              } else {
                const isStripe = z === -11 || z === 5 || z === -3;
                symPoint(px, archY, z, isStripe ? pal.clothAccent : pal.clothMain, 'fabric');
                symPoint(px, archY - 1, z, pal.clothDeep, 'fabric');
              }
            }
            const skirtTop = Math.round(sec.cy + 4);
            const skirtBot = Math.round(sec.cy - sec.ryBot + 1);
            const xOuter = Math.round(sec.rx + 1);
            for (let y = skirtTop; y >= skirtBot; y -= 1) {
              const isBottomFur = y <= skirtBot + 2;
              const isBorderFur = z <= -16 || z >= 10;
              if (isBottomFur || isBorderFur) {
                symPoint(xOuter, y, z, (y + z) % 2 === 0 ? pal.furTrim : pal.furTrimShade, 'fur');
                symPoint(xOuter - 1, y, z, pal.furTrimShade, 'fur');
              } else {
                const isChevron = Math.abs(Math.abs(z + 3) - (y - skirtBot - 3)) <= 1 && y >= skirtBot + 4;
                const col = isChevron ? pal.clothIvory : (z === -11 || z === 5 ? pal.clothAccent : pal.clothMain);
                symPoint(xOuter, y, z, col, 'fabric');
                symPoint(xOuter - 1, y, z, pal.clothDeep, 'fabric');
              }
            }
          }

          // Contoured fur-lined leather saddle seat nestled flush onto the moose's back contour
          for (let z = -6; z <= 6; z += 1) {
            const sec = profile(z);
            const dish = Math.round(Math.pow(Math.abs(z) / 6.0, 2) * 1.6);
            for (let px = 0; px <= 7; px += 1) {
              const u = (px + 0.5) / (sec.rx + 1.1);
              const archY = Math.round(sec.cy + (sec.ryTop + 0.7) * Math.sqrt(Math.max(0.14, 1 - u * u * 0.78)));
              const seatY = Math.max(archY, 46 + dish - Math.round((px * px) / 18));
              symPoint(px, seatY - 1, z, pal.leatherStrap, 'fur');
              symPoint(px, seatY, z, px <= 4 ? pal.leatherSeat : (px === 7 ? pal.furTrim : pal.leatherStrap), 'fur');
            }
          }

          // Low sculpted curved timber-and-brass saddle pommel (z=5..7) & wrap-around cantle (z=-7..-5)
          for (let px = 0; px <= 7; px += 1) {
            const zPom = 7 - Math.round(px * 0.3);
            const hPom = Math.round(51.0 - (px * px) / 14);
            for (let y = 46; y <= hPom; y += 1) {
              const isCap = y === hPom || px === 7;
              symPoint(px, y, zPom, isCap ? pal.brassLight : pal.timberLight, isCap ? 'brass' : 'timber');
              symPoint(px, y, zPom - 1, isCap ? pal.brassMid : pal.timberMid, isCap ? 'brass' : 'timber');
            }
            const zCant = -7 + Math.round(px * 0.3);
            const hCant = Math.round(50.5 - (px * px) / 14);
            for (let y = 46; y <= hCant; y += 1) {
              const isCap = y === hCant || px === 7;
              symPoint(px, y, zCant, isCap ? pal.brassLight : pal.timberLight, isCap ? 'brass' : 'timber');
              symPoint(px, y, zCant + 1, isCap ? pal.brassMid : pal.leatherSeat, isCap ? 'brass' : 'fur');
            }
          }
          // Compact carved timber side bars + lashed rear bedroll sitting flush behind cantle
          for (let z = -7; z <= 7; z += 1) {
            symPoint(9, 44, z, z % 4 === 0 ? pal.brassMid : pal.timberMid, z % 4 === 0 ? 'brass' : 'timber');
            symPoint(9, 43, z, pal.timberDark, 'timber');
          }
          for (let z = -13; z <= -8; z += 1) {
            for (let px = 0; px <= 6; px += 1) {
              const rollTop = Math.round(48.8 - (px * px) / 22);
              for (let y = 45; y <= rollTop; y += 1) {
                const isStrap = z === -10 || z === -11;
                symPoint(px, y, z, isStrap ? pal.leatherStrap : (y === rollTop ? pal.furTrim : pal.timberMid), isStrap || y === rollTop ? 'fur' : 'timber');
              }
            }
          }

          // Wide leather chest collar + prominent hanging brass TRAIL BELL suspended front-center
          for (let px = 0; px <= 9; px += 1) {
            const zCol = Math.round(24.5 - (px * px) / 14);
            for (let y = 35; y <= 37; y += 1) {
              symPoint(px, y, zCol, y === 36 ? pal.brassMid : pal.leatherStrap, y === 36 ? 'brass' : 'fur');
              symPoint(px, y, zCol - 1, pal.leatherStrap, 'fur');
            }
          }
          // Bridge collar strap solidly backward into front timber saddle bow
          bridge(9, 36, 19, 9, 44, 8, 'fur', pal.leatherStrap, 1);
          bridge(-10, 36, 19, -10, 44, 8, 'fur', pal.leatherStrap, 1);
          // Sculpted flared brass trail bell hanging beneath chest collar (6-connected solid chain)
          for (let y = 35; y >= 32; y -= 1) {
            symPoint(0, y, 25, pal.brassMid, 'brass');
          }
          for (let dx = -1; dx <= 2; dx += 1) {
            for (let dz = 0; dz <= 2; dz += 1) {
              point(dx - 1, 31, 24 + dz, pal.brassLight, 'brass');
              point(dx - 1, 30, 24 + dz, pal.brassMid, 'brass');
            }
          }
          symPoint(1, 29, 25, pal.brassLight, 'brass');
          symPoint(0, 29, 25, pal.brassDark, 'brass');
          symPoint(1, 29, 26, pal.brassMid, 'brass');
          symPoint(0, 28, 25, pal.brassDark, 'brass');

          // Girth belt + flush leather stirrup straps + brass highland stirrups
          for (const gz of [0, 1]) {
            ring(profile(gz), gz, 0.9, 'fur', () => pal.leatherStrap);
          }
          for (let y = 44; y >= 31; y -= 1) {
            symPoint(10, y, 1, pal.leatherStrap, 'fur');
            symPoint(10, y, 0, pal.leatherStrap, 'fur');
          }
          for (let z = -1; z <= 3; z += 1) {
            symPoint(10, 29, z, pal.brassLight, 'brass');
            symPoint(10, 30, z, pal.brassMid, 'brass');
            if (z === -1 || z === 3) {
              symPoint(10, 31, z, pal.brassMid, 'brass');
              symPoint(10, 32, z, pal.brassDark, 'brass');
            }
          }
          bridge(-11, 32, 1, -11, 32, -1, 'brass', pal.brassMid, 1);
          bridge(10, 32, 1, 10, 32, -1, 'brass', pal.brassMid, 1);
          bridge(-11, 32, 1, -11, 32, 3, 'brass', pal.brassMid, 1);
          bridge(10, 32, 1, 10, 32, 3, 'brass', pal.brassMid, 1);
        });
      }

      // 2. Massive moose neck + throat dewlap bell + bulbous Roman snout + BROAD PALMATE frost-ivory
      //    antlers (`ice`) inlaid with glowing cyan frost glyphs (`emissive_rune`) + bright amber eyes = 4 draws
      part('head', 'torso', [0, 41, 17], [-32, 28, -4], [32, 86, 48], 'fur', ({ sweep, symPoint, symRod, recessedSymEyes, bridge, point }) => {
        // Thick muscular low-carried highland bull moose neck
        sweep(
          [
            { x: 0, y: 41, z: 16, rx: 7.4, ry: 8.2 },
            { x: 0, y: 47, z: 20, rx: 6.2, ry: 7.4 },
            { x: 0, y: 53, z: 24, rx: 5.2, ry: 6.2 },
            { x: 0, y: 58, z: 27, rx: 4.8, ry: 5.4 },
          ],
          (x, y, z) => ({
            color: y >= 54 ? pal.coatLight(x, y, z) : (y <= 46 ? pal.coatDark(x, y, z) : pal.coatMid(x, y, z)),
            mat: 'fur',
          }),
          { capStart: true, capEnd: true },
        );

        // Iconic bearded moose throat dewlap ("bell") hanging prominently beneath jaw/throat
        sweep(
          [
            { x: 0, y: 53, z: 27.5, rx: 2.2, ry: 2.4 },
            { x: 0, y: 46, z: 29.0, rx: 1.9, ry: 2.2 },
            { x: 0, y: 39, z: 28.0, rx: 1.4, ry: 1.8 },
          ],
          (x, y, z) => ({ color: pal.coatDark(x, y, z), mat: 'fur' }),
          { capStart: true, capEnd: true },
        );

        // Distinctive broad bulbous overhanging moose skull & downturned snout
        sweep(
          [
            { x: 0, y: 58.0, z: 26.5, rx: 4.8, ry: 5.0 },
            { x: 0, y: 55.5, z: 32.0, rx: 4.1, ry: 4.4 },
            { x: 0, y: 52.5, z: 37.5, rx: 3.8, ry: 4.2 },
            { x: 0, y: 49.0, z: 42.5, rx: 3.5, ry: 3.8 },
          ],
          (x, y, z) => ({
            color: z >= 40 ? pal.coatDark(x, y, z) : (y >= 56 ? pal.coatLight(x, y, z) : pal.coatMid(x, y, z)),
            mat: 'fur',
          }),
          { capStart: true, capEnd: true },
        );
        // Wide dark nostrils on bulbous nose
        symPoint(2, 49, 45, pal.hoofDark, 'fur');
        symPoint(0, 46, 44, pal.coatDark, 'fur');

        // Broad cupped swept-back moose ears
        for (const s of [-1, 1]) {
          const ex = s < 0 ? -4 : 3;
          bridge(ex, 61, 25, s < 0 ? -9 : 8, 67, 22, 'fur', pal.coatMid, 1);
          point(s < 0 ? -8 : 7, 65, 23, pal.furTrim, 'fur');
        }

        // Luminous frost gem inlaid neatly on bull moose forehead
        symPoint(0, 61, 29, pal.frostGlow, 'emissive_rune');
        symPoint(0, 60, 30, pal.frostDeep, 'emissive_rune');
        symPoint(1, 61, 29, pal.iceMid, 'ice');

        // Heavy stout pedicle beams anchoring BROAD PALMATE antlers firmly to skull
        symRod(
          [
            [3.0, 62, 26, 2.3],
            [8.5, 64, 24, 2.1],
            [13.5, 67, 20, 2.1],
          ],
          (_x, _y, _z, _nx, _ny, _nz, t) => ({
            color: t < 0.35 ? pal.antlerBase : pal.antlerIvory,
            mat: 'ice',
          }),
          'ice',
        );

        // BROAD SHOVEL-LIKE PALMATE ANTLER BOWLS (2+ vox thick so LOD1 preserves wide palmate mass!)
        for (let px = 11; px <= 26; px += 1) {
          const u = (px - 11) / 15;
          const zBack = Math.round(7 + u * 2.5 - Math.sin(u * Math.PI) * 3.5);
          const zFront = Math.round(25 - Math.pow(u, 1.4) * 5.0);
          const yDish = Math.round(65 + u * 8.5 + Math.pow(u, 2.0) * 1.5);
          for (let z = zBack; z <= zFront; z += 1) {
            const v = (z - zBack) / Math.max(1, zFront - zBack);
            // Elliptical scalloped rounding along outer palm margins
            const edgeDist = Math.hypot((u - 0.45) * 1.05, (v - 0.5) * 1.15);
            if (edgeDist > 0.78) continue;
            const isFrostTip = edgeDist > 0.6;
            const isGlyph =
              (px === 16 && z >= 12 && z <= 19)
              || (px === 19 && z >= 14 && z <= 18)
              || (px === 22 && z >= 12 && z <= 17)
              || (z === 15 && px >= 15 && px <= 23);
            if (isGlyph && !isFrostTip) {
              symPoint(px, yDish, z, pal.frostGlow, 'emissive_rune');
              symPoint(px, yDish + 1, z, pal.frostDeep, 'emissive_rune');
              symPoint(px, yDish - 1, z, pal.antlerIvory, 'ice');
            } else {
              const col = isFrostTip ? pal.iceTip : (u > 0.65 ? pal.antlerCream : pal.antlerIvory);
              symPoint(px, yDish, z, col, 'ice');
              symPoint(px, yDish - 1, z, isFrostTip ? pal.iceMid : pal.antlerBase, 'ice');
            }
          }
        }

        // Bold radiating frost-tipped outer palmate tines (6 dramatic points per antler, aligned to even 30v span!)
        const palmTines = [
          [[13, 66, 24, 1.65], [14, 71, 29, 1.4], [14, 75, 31, 1.15]],
          [[17, 68, 24, 1.65], [18, 74, 28, 1.4], [18, 79, 29, 1.15]],
          [[22, 71, 21, 1.65], [24, 77, 23, 1.35], [25, 82, 24, 1.1]],
          [[25, 73, 16, 1.65], [27, 79, 16, 1.35], [28, 83, 15, 1.1]],
          [[24, 73, 11, 1.6], [26, 78, 8, 1.35], [27, 81, 6, 1.1]],
          [[19, 70, 8, 1.6], [21, 75, 4, 1.35], [21, 78, 2, 1.1]],
        ];
        for (const tineNodes of palmTines) {
          symRod(
            tineNodes,
            (_x, _y, _z, _nx, _ny, _nz, t) => (
              t > 0.72
                ? { color: pal.frostGlow, mat: 'emissive_rune' }
                : { color: t > 0.35 ? pal.iceTip : pal.antlerCream, mat: 'ice' }
            ),
            'ice',
          );
        }

        // Recessed brow-guarded Option-B bright amber moose eyes (R = x 4, L = x -5, y=56..57, z=28..29)
        recessedSymEyes({
          xCorneaPos: 4,
          yEven: 56,
          zEven: 28,
          irisHex: pal.eyeIris,
          glintHex: pal.eyeGlint,
          pupilHex: pal.eyePupil,
          eyelidHex: 0x38281d,
          browHex: pal.coatDark,
          browMat: 'fur',
        });
      });

      // 3. Short tufted deep-umber moose scut tail ('fur', 1 draw)
      part('tail', 'torso', [0, 36, -22], [-6, 25, -32], [6, 42, -18], 'fur', ({ sweep }) => {
        sweep(
          [
            { x: 0, y: 36, z: -21, rx: 2.5, ry: 2.5 },
            { x: 0, y: 32, z: -26, rx: 2.8, ry: 2.6 },
            { x: 0, y: 28, z: -27, rx: 2.0, ry: 2.0 },
          ],
          (x, y, z) => ({ color: pal.coatDark(x, y, z), mat: 'fur' }),
          { capStart: true, capEnd: true },
        );
      });

      // 4-11. True 2-segment sturdy highland moose legs (`upper -> lower`) socketed deep INSIDE torso!
      for (const s of [-1, 1]) {
        const side = s < 0 ? 'L' : 'R';
        for (const [front, zBase] of [[true, 15], [false, -16]]) {
          const tag = (front ? 'F' : 'B') + side;
          // Tucked cleanly inside broad bull moose torso: R xCenter=7.5 (x=5..10), L xCenter=-8.5 (x=-11..-6)
          const xStart = s < 0 ? -11 : 5;
          const xCenter = xStart + 2.5;
          const pivotX = s < 0 ? -8 : 7;
          const pivotY = front ? 35 : 34;
          const kneeY = front ? 18 : 19;
          const kneeZ = zBase + (front ? 0.4 : -1.8);
          const xLo = s < 0 ? -14 : 2;
          const xHi = s < 0 ? -2 : 14;

          part(`leg_${tag}_upper`, 'torso', [pivotX, pivotY, zBase], [xLo, kneeY - 3, zBase - 8], [xHi, pivotY + 5, zBase + 8], 'fur', ({ limb, ellipsoid }) => {
            ellipsoid(xCenter, pivotY, zBase, 3.2, 3.3, 3.7, (x, y, z) => pal.coatMid(x, y, z), 'fur');
            limb(
              [
                { x: xCenter, y: pivotY + 1, z: zBase, rxLat: 3.3, rxMed: 3.1, rFront: 3.8, rBack: 4.0 },
                { x: xCenter, y: 26, z: zBase + (front ? 0.3 : -0.9), rxLat: 2.9, rxMed: 2.8, rFront: 3.2, rBack: 3.4 },
                { x: xCenter, y: kneeY, z: kneeZ, rxLat: 2.5, rxMed: 2.5, rFront: 2.7, rBack: 2.9 },
              ],
              (x, y, z) => ({ color: pal.coatMid(x, y, z), mat: 'fur' }),
              { sideSign: s, capStart: true, capEnd: true },
            );
          });

          part(`leg_${tag}_lower`, `leg_${tag}_upper`, [pivotX, kneeY, Math.round(kneeZ)], [xLo, 0, zBase - 8], [xHi, kneeY + 4, zBase + 8], 'fur', ({ limb, point }) => {
            limb(
              [
                { x: xCenter, y: kneeY + 2, z: kneeZ, rxLat: 2.5, rxMed: 2.5, rFront: 2.7, rBack: 2.8 },
                { x: xCenter, y: 12, z: zBase + (front ? 0.0 : -1.3), rxLat: 2.3, rxMed: 2.3, rFront: 2.5, rBack: 2.7 },
                { x: xCenter, y: 3, z: zBase, rxLat: 2.4, rxMed: 2.3, rFront: 2.5, rBack: 2.6 },
              ],
              (x, y, z) => {
                if (y <= 15 && y >= 5) return { color: y >= 13 ? pal.furTrim(x, y, z) : pal.legAsh(x, y, z), mat: 'fur' };
                return { color: y < 5 ? pal.coatDark(x, y, z) : pal.coatMid(x, y, z), mat: 'fur' };
              },
              { sideSign: s, capStart: true, capEnd: true },
            );
            drawSnowshoeMooseHoof(point, xStart, zBase, pal);
          });
        }
      }
    },
  });
}

export function build(ctx = {}) {
  return buildAlpineGlacierAntlerMooseVisual(ctx);
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.96, y: 0, z: -1.2 }),
  max: Object.freeze({ x: 0.96, y: 2.72, z: 1.2 }),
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
      min: Object.freeze({ x: -0.52, y: 0, z: -0.96 }),
      max: Object.freeze({ x: 0.52, y: 2.0, z: 1.35 }),
    }),
  }),
]);

export const SOCKETS = Object.freeze([
  Object.freeze({
    socketId: 'head',
    parentBoneId: 'head',
    position: Object.freeze({ x: 0, y: 0.35, z: 0.72 }),
    rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
  }),
  SADDLE_SOCKET,
]);

export const ASSET_ENTRY = buildMythicMountEntry({
  id: ASSET_ID,
  name: '凛峰霜角巨驼鹿',
  nameEn: 'Alpine Glacier Antler Moose',
  lore: '栖息于凛峰雪脊与铁荆边境的巨型皇家驼鹿，身披狼毛滚边铁荆羊毛毯与雕木行鞍，胸前垂挂黄铜驼铃，宽掌象牙巨角覆以发光冰霜符文。',
  biomeId: BIOME_ID,
  polityId: POLITY_ID,
  subBiomes: ['alpine_frost_ridge', 'alpine_snowpeak', 'ironthorn_marches'],
  tier: 4,
  sizeTier: 'mythic_highland_mount',
  voxelSizeMeters: VS,
  bounds: DEFAULT_BOUNDS,
  colliders: COLLIDERS,
  sharedMaterialKeys: ['fur', 'fabric', 'timber', 'brass', 'ice', 'emissive_rune'],
  declaredPrimitives: 118,
  declaredVertices: 5900,
  declaredDrawCalls: 3,
  tags: ['fauna', 'mount', 'moose', 'glacier', 'legendary', 'alpine_frost_ridge', 'marches_ironthorn'],
  combatStats: {
    level: 8,
    maxHp: 210,
    ac: 18,
    speed: 16.5,
    abilities: { STR: 21, DEX: 13, CON: 20, INT: 4, WIS: 14, CHA: 13 },
    actions: ['glacier_gore', 'snowshoe_stomp'],
    xpReward: 740,
  },
  saddleSocket: SADDLE_SOCKET,
  mountSaddleSocket: MOUNT_SADDLE_SOCKET,
  sockets: SOCKETS,
  motionProfile: MOTION_PROFILE,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 2, eyeHeightV: 2, lashHex: '#211812', eyelidHex: '#473224' },
    mouth: { bone: 'head', lipHex: '#2e2118', backingHex: '#17100c' },
    overlays: { eyeGlow01: 0.25, eyeGlowHex: '#f0ad38' },
  },
  speciesTaxonomy: SPECIES_TAXONOMY,
  variantMatrix: VARIANT_MATRIX,
  discoveryMetaCfg: {
    rarityTier: 4,
    rewardCategory: 'signature_appearance',
    climateTags: ['alpine', 'glacial', 'tundra'],
    sourceEventTags: ['endgame_mount', 'alpine_glacier_sanctum'],
  },
  iconRecipeCfg: { azimuthDeg: 38, elevationDeg: 16, primary: 'fur', secondary: 'ice', fixed: 'timber' },
  extraMeta: { heightMeters: 2.72, bodyLengthMeters: 2.53 },
  liveRigDrawCalls: 17,
  buildVisual: buildAlpineGlacierAntlerMooseVisual,
});

export default ASSET_ENTRY;
