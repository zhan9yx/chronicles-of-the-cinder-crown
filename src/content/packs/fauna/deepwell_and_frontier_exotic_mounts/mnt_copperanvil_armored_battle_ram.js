/**
 * @file src/content/packs/fauna/deepwell_and_frontier_exotic_mounts/mnt_copperanvil_armored_battle_ram.js
 * Copperanvil Armored Battle Ram (`mnt_copperanvil_armored_battle_ram`).
 * Sub-biome: `terracotta_canyon` | Polity: `commonwealth_copperanvil` (`vs = 0.028m`).
 *
 * Broad-chested dwarven mountain battle-ram (7 solid bones, 14 live drawCalls):
 * - Deep shaggy wool barrel & twin bulging leather saddlebags (`fur`), hammered
 *   bronze chest barding peytral, shoulder rims, pommel/cantle & buckles (`brass`),
 *   crimson quilted dwarven saddle-cloth (`fabric`), and glowing amber rune studs
 *   on the cantle & barding bosses (`emissive_rune`).
 * - Muscular thick-necked ram head with colossal curling spiral bronze-banded
 *   keratin horns (`ashlar`, `brass`), riveted bronze brow chanfron holding a
 *   glowing amber cavern headlamp boss (`emissive_rune`), and symmetric horizontal
 *   amber-gold eyes (`eye_cornea`).
 * - Stubby tufted mountain ram tail (`fur`) and stocky shaggy legs ending in wide
 *   sure-footed cloven hooves grounded flat at y = 0..1.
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

export const ASSET_ID = 'mnt_copperanvil_armored_battle_ram';
export const BIOME_ID = 'terracotta_canyon';
export const POLITY_ID = 'commonwealth_copperanvil';
export const BELT_ID = 'arid_canyon';
const VS = 0.028;

const MATERIAL_KEYS = Object.freeze(['fur', 'brass', 'fabric', 'ashlar', 'emissive_rune', 'eye_cornea']);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'caprine_dwarven_battle_ram',
  archetype: 'ungulate_quadruped',
  intelligenceTier: 'Instinct',
  dignityTier: 'DwarvenVanguardMount',
});

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'HorizontalRect',
  nocturnalDilate: false,
  nightGlow: 0.42,
  moodTint: Object.freeze([1.0, 0.72, 0.24]),
});

// head pivot [0, 32, 16]; eye R at x=6..7, y=38..39, z=30..31 -> exact L mirror x=-8..-7
export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-8 * VS, 6 * VS, 14 * VS]),
      max: Object.freeze([-6 * VS, 8 * VS, 16 * VS]),
    }),
    center: Object.freeze([-7 * VS, 7 * VS, 15 * VS]),
    facing: Object.freeze([-0.82, 0.0, 0.57]),
    voxelSize: VS,
    pupilShape: 'HorizontalRect',
    irisHex: '#f5a623',
    eyelidHex: '#4f4640',
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([6 * VS, 6 * VS, 14 * VS]),
      max: Object.freeze([8 * VS, 8 * VS, 16 * VS]),
    }),
    center: Object.freeze([7 * VS, 7 * VS, 15 * VS]),
    facing: Object.freeze([0.82, 0.0, 0.57]),
    voxelSize: VS,
    pupilShape: 'HorizontalRect',
    irisHex: '#f5a623',
    eyelidHex: '#4f4640',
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
  attackStyle: 'horn_butt',
  intelligenceTier: 'Instinct',
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  idle: 'guard',
  strideHz: 1.54,
  sway: 0.024,
  lateral: 0.015,
  counter: 0.032,
  tailLag: 0.35,
  crestLag: 0.16,
  breathHz: 0.42,
  breath: 0.01,
  curiosity: 0.24,
  windup: 0.46,
  strike: 0.2,
  recovery: 0.48,
});

const RAM_LIMITS = Object.freeze({
  torso: jointLimits('torso', true, { rx: [-0.18, 0.18], ry: [-0.2, 0.2], rz: [-0.1, 0.1], bend: 0.26 }),
  head: jointLimits('head', false, { rx: [-0.38, 0.56], ry: [-0.42, 0.42], rz: [-0.2, 0.2], bend: 0.72 }),
  tail: jointLimits('tail', false, { rx: [-0.32, 0.34], ry: [-0.36, 0.36], rz: [-0.22, 0.22], bend: 0.48 }),
});

export const SADDLE_SOCKET = createBoneAlignedSaddleSocket(
  'torso',
  [0, 14 * VS, 1 * VS],
  Number((44 * VS).toFixed(4)),
  'Crimson quilted dwarven mountain saddle between stepped brass pommel and sturdy cantle.',
);

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    id: 'battle_ram_copperanvil_crimson',
    look: Object.freeze({ form: 'copperanvil_crimson', biome: BIOME_ID }),
    summaryZh: '铜砧赤鞍战羊：深炭灰厚绒披霜白肩鬃，锤锻青铜胸甲，绯红菱格战鞍与琥珀矿灯头盔',
  }),
  Object.freeze({
    id: 'battle_ram_ironridge_ochre',
    look: Object.freeze({ form: 'ironridge_ochre', biome: 'amber_canyon_badlands' }),
    summaryZh: '铁脊靛鞍战羊：赤陶砂白卷毛配肉桂肩绒，做旧黄铜护胸，群青靛蓝鞍垫与暖金额灯',
  }),
]);

const P_CRIMSON = Object.freeze({
  woolDark: paint('fur', 0x3b3532, { variance: 0.05 }),
  woolMid: paint('fur', 0x5c534c, { variance: 0.05 }),
  woolLight: paint('fur', 0xc9beae, { variance: 0.05 }),
  ruffCream: paint('fur', 0xe0d5c3, { variance: 0.04 }),
  leatherDark: paint('fur', 0x3d261a, { variance: 0.04 }),
  leatherMid: paint('fur', 0x6b432c, { variance: 0.04 }),
  leatherLight: paint('fur', 0x8c5b3e, { variance: 0.04 }),
  hoofDark: 0x262220,
  hoofEdge: 0x524942,
  bronzeDark: paint('metal', 0x6b431c, { variance: 0.04 }),
  bronzeMid: paint('metal', 0xb37432, { variance: 0.04 }),
  bronzeLight: paint('metal', 0xe6ac57, { variance: 0.03 }),
  brassTrim: 0xf2c86b,
  clothMain: paint('silk', 0x8f2222, { variance: 0.04 }),
  clothDeep: paint('silk', 0x591214, { variance: 0.04 }),
  clothBright: paint('silk', 0xba3830, { variance: 0.04 }),
  clothGold: 0xe6b850,
  hornDark: paint('ashlar', 0x594a3a, { variance: 0.04 }),
  hornMid: paint('ashlar', 0x998265, { variance: 0.04 }),
  hornLight: paint('ashlar', 0xcab495, { variance: 0.03 }),
  lampCore: 0xfff3b8,
  lampMid: 0xffb32b,
  lampDeep: 0xcc6a10,
  eyeIris: 0xf5a623,
  eyePupil: 0x1a1006,
  eyeGlint: 0xfff8d6,
});

const P_OCHRE = Object.freeze({
  ...P_CRIMSON,
  woolDark: paint('fur', 0x704c34, { variance: 0.05 }),
  woolMid: paint('fur', 0x9e7454, { variance: 0.05 }),
  woolLight: paint('fur', 0xd6bfa2, { variance: 0.04 }),
  ruffCream: paint('fur', 0xebdcc7, { variance: 0.04 }),
  bronzeDark: paint('metal', 0x525e42, { variance: 0.04 }),
  bronzeMid: paint('metal', 0x9b8f3c, { variance: 0.04 }),
  bronzeLight: paint('metal', 0xd9c25b, { variance: 0.03 }),
  clothMain: paint('silk', 0x1f4b6e, { variance: 0.04 }),
  clothDeep: paint('silk', 0x122c45, { variance: 0.04 }),
  clothBright: paint('silk', 0x356e99, { variance: 0.04 }),
  lampCore: 0xfff7c7,
  lampMid: 0xffc83b,
  lampDeep: 0xd47d14,
});

function buildRamProfile() {
  return anatomicalProfile([
    { z: -22, cy: 29.5, rx: 6.4, ryTop: 7.4, ryBot: 6.6, station: ANATOMY_STATIONS.muscular_croup },
    { z: -13, cy: 30.8, rx: 10.6, ryTop: 10.8, ryBot: 9.2, station: ANATOMY_STATIONS.muscular_croup },
    { z: -3, cy: 30.0, rx: 10.2, ryTop: 10.4, ryBot: 9.0, station: ANATOMY_STATIONS.deep_ribcage },
    { z: 7, cy: 30.8, rx: 11.4, ryTop: 11.6, ryBot: 10.6, station: ANATOMY_STATIONS.deep_ribcage },
    { z: 16, cy: 32.0, rx: 11.8, ryTop: 12.2, ryBot: 11.2, station: ANATOMY_STATIONS.withers_crest },
    { z: 21, cy: 32.0, rx: 8.6, ryTop: 9.4, ryBot: 9.2, station: ANATOMY_STATIONS.chest_keel },
  ]);
}

function drawClovenHoof(point, xStart, zCenter, pal) {
  // Grounded 2-vox broad mountain cloven hooves at y = 0..1 with shaggy fetlocks above
  for (let y = 0; y <= 6; y += 1) {
    for (let dz = -3; dz <= 3; dz += 1) {
      const z = zCenter + dz;
      const maxDz = y <= 1 ? 3 : 2;
      if (Math.abs(dz) > maxDz) continue;
      for (let dx = 0; dx <= 5; dx += 1) {
        const x = xStart + dx;
        const edgeX = dx === 0 || dx === 5;
        if (y <= 1 && dz >= 2 && (dx === 2 || dx === 3)) continue; // distinct cloven cleft
        if (y <= 1 && edgeX && Math.abs(dz) === 3) continue;
        if (y <= 1) {
          point(x, y, z, edgeX || dz >= 2 ? pal.hoofEdge : pal.hoofDark, 'fur');
        } else if (y <= 3) {
          point(x, y, z, pal.hoofDark, 'fur');
        } else {
          point(x, y, z, y === 6 ? pal.woolLight : pal.woolDark, 'fur');
        }
      }
    }
  }
}

export function buildCopperanvilArmoredBattleRamVisual(ctx = {}) {
  const form = ctx.look?.form || 'copperanvil_crimson';
  const pal = form === 'ironridge_ochre' ? P_OCHRE : P_CRIMSON;
  const profile = buildRamProfile();

  return buildFrontierMountRig({
    id: ASSET_ID,
    voxelSizeMeters: VS,
    archetype: 'quadruped',
    ctx,
    motionProfile: MOTION_PROFILE,
    availableActions: AVAILABLE_ACTIONS,
    limits: RAM_LIMITS,
    materialKeys: MATERIAL_KEYS,
    saddleSocket: SADDLE_SOCKET,
    eyeSockets: EYE_SOCKETS,
    speciesTaxonomy: SPECIES_TAXONOMY,
    sculpt(part) {
      // 1. Torso: broad woolly barrel + twin leather saddlebags ('fur'), hammered bronze chest
      //    barding + pommel/cantle + stirrups ('brass'), crimson quilted saddle-cloth ('fabric'),
      //    glowing amber rune studs ('emissive_rune') = 4 draws
      part('torso', 'root', [0, 30, 0], [-18, 12, -26], [17, 51, 25], 'fur', ({ loft, symPoint, symBridge, box, ring }) => {
        loft(
          profile,
          -22,
          21,
          (x, y, z, v) => {
            const clump = hash3(Math.floor(x / 2), Math.floor(y / 2), Math.floor(z / 2), 41);
            if (z >= 10 && v > -0.15) return { color: clump > 0.35 ? pal.ruffCream(x, y, z) : pal.woolLight(x, y, z), mat: 'fur' };
            if (v > 0.4) return { color: pal.woolLight(x, y, z), mat: 'fur' };
            if (v < -0.45) return { color: pal.woolDark(x, y, z), mat: 'fur' };
            return { color: clump > 0.65 ? pal.woolLight(x, y, z) : pal.woolMid(x, y, z), mat: 'fur' };
          },
          { capStart: true, capEnd: true },
        );

        // Crimson quilted dwarven saddle-cloth draped thick across barrel (2 vox thick for LOD1)
        for (let z = -15; z <= 12; z += 1) {
          const sec = profile(z);
          for (let px = 0; px <= 11; px += 1) {
            const u = (px + 0.5) / (sec.rx + 1.2);
            if (u > 1.04) continue;
            const archY = Math.round(sec.cy + (sec.ryTop + 1.1) * Math.sqrt(Math.max(0.06, 1 - u * u * 0.85)));
            const isHem = z <= -14 || z >= 11;
            const isQuilt = ((Math.abs(z) + px) % 4 === 0) && !isHem;
            symPoint(px, archY, z, isHem ? pal.clothGold : isQuilt ? pal.clothBright : pal.clothMain, 'fabric');
            symPoint(px, archY - 1, z, pal.clothDeep, 'fabric');
          }
          const skirtTop = Math.round(sec.cy + 4);
          const skirtBot = Math.round(sec.cy - sec.ryBot + 1);
          const xOuter = Math.round(sec.rx + 1);
          for (let y = skirtTop; y >= skirtBot; y -= 1) {
            const isHem = y <= skirtBot + 1 || z <= -14 || z >= 11;
            const isQuilt = ((Math.abs(z) + y) % 5 === 0) && !isHem;
            symPoint(xOuter, y, z, isHem ? pal.clothGold : isQuilt ? pal.clothBright : pal.clothMain, 'fabric');
            symPoint(xOuter - 1, y, z, pal.clothDeep, 'fabric');
          }
        }

        // Sculpted leather saddle seat ('fur'), top surface at y = 43 across z = -4..7 -> matches SADDLE_SOCKET
        for (let z = -4; z <= 7; z += 1) {
          for (let px = 0; px <= 6; px += 1) {
            const seatY = 43 + Math.round((px * px) / 28);
            symPoint(px, seatY - 1, z, pal.leatherDark, 'fur');
            symPoint(px, seatY, z, px <= 5 ? pal.leatherMid : pal.leatherDark, 'fur');
          }
        }
        // Heavy dwarven stepped brass pommel (z = 7..8) & sturdy brass cantle (z = -7..-5)
        for (let px = 0; px <= 7; px += 1) {
          const pTop = px <= 2 ? 49 : px <= 5 ? 47 : 44;
          for (let y = 42; y <= pTop; y += 1) {
            const isEdge = y === pTop || px === 7;
            symPoint(px, y, 8, isEdge ? pal.brassTrim : pal.bronzeLight, 'brass');
            symPoint(px, y, 7, isEdge ? pal.bronzeLight : pal.bronzeMid, 'brass');
            symPoint(px, y, -6, isEdge ? pal.brassTrim : pal.bronzeLight, 'brass');
            symPoint(px, y, -7, isEdge ? pal.bronzeLight : pal.bronzeMid, 'brass');
          }
        }
        // Glowing amber dwarven rune inlays crowning the rear cantle & front pommel (even-aligned 4x4x2 blocks)
        for (let px = 0; px <= 1; px += 1) {
          for (let y = 44; y <= 47; y += 1) {
            const isCore = px === 0 && (y === 45 || y === 46);
            symPoint(px, y, -7, isCore ? pal.lampCore : pal.lampMid, 'emissive_rune');
            symPoint(px, y, -8, y >= 46 ? pal.lampMid : pal.lampDeep, 'emissive_rune');
            symPoint(px, y, 8, isCore ? pal.lampCore : pal.lampMid, 'emissive_rune');
            symPoint(px, y, 9, y >= 46 ? pal.lampMid : pal.lampDeep, 'emissive_rune');
          }
        }

        // HAMMERED BRONZE CHEST BARDING (peytral armor plates wrapping deep front brisket)
        for (let y = 21; y <= 39; y += 1) {
          const hw = Math.round(5.5 + (y - 21) * 0.28);
          for (let px = 0; px <= hw; px += 1) {
            const zOut = Math.round(23.5 - (px * px) / 14);
            const isRivet = (px % 3 === 0 && y % 4 === 0);
            const isEdge = y <= 22 || y >= 38 || px === hw;
            const col = isEdge ? pal.bronzeLight : isRivet ? pal.brassTrim : pal.bronzeMid;
            symPoint(px, y, zOut, col, 'brass');
            symPoint(px, y, zOut - 1, pal.bronzeDark, 'brass');
          }
        }
        // Glowing amber Copperanvil forge rune emblem on bronze chest barding (even-aligned cross/anvil)
        for (let y = 28; y <= 33; y += 1) {
          for (let px = 0; px <= 1; px += 1) {
            const isCore = px === 0 && (y === 30 || y === 31);
            const isTop = y >= 32;
            symPoint(px, y, 24, isCore ? pal.lampCore : isTop ? pal.lampMid : pal.lampDeep, 'emissive_rune');
            symPoint(px, y, 25, isCore ? pal.lampCore : (y === 29 || y === 32) ? pal.lampMid : pal.lampDeep, 'emissive_rune');
          }
        }
        for (let y = 30; y <= 31; y += 1) {
          for (let px = 2; px <= 3; px += 1) {
            symPoint(px, y, 22, pal.lampMid, 'emissive_rune');
            symPoint(px, y, 23, px === 2 ? pal.lampCore : pal.lampDeep, 'emissive_rune');
          }
        }
        // Bronze pectoral armor bands hugging flanks solidly back to the saddle
        for (let z = 11; z <= 22; z += 1) {
          const sec = profile(z);
          const hx = Math.min(13, Math.round(sec.rx + 1.0));
          for (let y = 33; y <= 36; y += 1) {
            const col = y === 36 || y === 33 ? pal.bronzeLight : (z % 3 === 0 ? pal.brassTrim : pal.bronzeMid);
            symPoint(hx, y, z, col, 'brass');
            symPoint(hx - 1, y, z, pal.bronzeDark, 'brass');
          }
        }
        // Even-aligned amber rune bosses inset on both bronze pectoral bands (visible from side & 3/4)
        for (const bz of [14, 18]) {
          for (let dz = 0; dz <= 1; dz += 1) {
            for (let y = 34; y <= 35; y += 1) {
              symPoint(12, y, bz + dz, y === 35 && dz === 0 ? pal.lampCore : pal.lampMid, 'emissive_rune');
              symPoint(13, y, bz + dz, y === 35 && dz === 0 ? pal.lampMid : pal.lampDeep, 'emissive_rune');
            }
          }
        }

        // TWIN BULGING DWARVEN LEATHER SADDLEBAGS strapped solidly on rear flanks (`z = -17..-9`)
        for (const s of [-1, 1]) {
          const bx0 = s < 0 ? -16 : 11;
          const bx1 = s < 0 ? -11 : 15;
          box(bx0, 27, -17, bx1, 38, -9, (x, y, z) => {
            if (y >= 35) return pal.leatherLight(x, y, z);
            if (z === -17 || z === -9 || y <= 28) return pal.leatherDark(x, y, z);
            return pal.leatherMid(x, y, z);
          }, 'fur');
          // Overlap anchor solidly into barrel flanks
          const innerX = s < 0 ? -10 : 9;
          box(innerX, 29, -16, innerX + (s < 0 ? 2 : 1), 37, -10, pal.leatherDark, 'fur');
          // Brass bag flap trim, twin vertical straps & buckles
          const outerX = s < 0 ? -16 : 15;
          for (const sz of [-15, -11]) {
            for (let y = 27; y <= 38; y += 1) {
              symPoint(Math.abs(outerX) === 16 ? 15 : 15, y, sz, pal.bronzeDark, 'brass');
            }
            symPoint(15, 32, sz, pal.brassTrim, 'brass');
            symPoint(15, 31, sz, pal.bronzeLight, 'brass');
          }
          // Glowing amber marker stud centered on each saddlebag flap (even-aligned 2x2x2 block)
          for (let y = 32; y <= 33; y += 1) {
            for (let z = -14; z <= -13; z += 1) {
              symPoint(14, y, z, y === 33 && z === -13 ? pal.lampCore : pal.lampMid, 'emissive_rune');
              symPoint(15, y, z, y === 33 && z === -13 ? pal.lampMid : pal.lampDeep, 'emissive_rune');
            }
          }
        }
        // Leather strap bridging rear saddlebags cleanly over the croup
        for (let z = -15; z <= -11; z += 4) {
          for (let px = 0; px <= 12; px += 1) {
            const sec = profile(z);
            const yTop = Math.round(sec.cy + (sec.ryTop + 1.2) * Math.sqrt(Math.max(0.06, 1 - Math.pow((px + 0.5) / (sec.rx + 1.4), 2) * 0.8)));
            symPoint(px, yTop, z, pal.leatherDark, 'fur');
          }
        }

        // Leather girth belt + bronze dwarven stirrups
        for (const gz of [1, 3]) {
          ring(profile(gz), gz, 1.0, 'fur', () => pal.leatherDark);
        }
        for (let y = 42; y >= 26; y -= 1) {
          symPoint(12, y, 2, pal.leatherDark, 'fur');
          if (y <= 36) symPoint(13, y, 2, pal.bronzeMid, 'brass');
        }
        for (let z = 0; z <= 4; z += 1) {
          symPoint(13, 24, z, pal.bronzeLight, 'brass');
          symPoint(13, 25, z, pal.brassTrim, 'brass');
          symPoint(14, 24, z, pal.bronzeDark, 'brass');
          if (z === 0 || z === 4) {
            for (let y = 25; y <= 28; y += 1) {
              symPoint(13, y, z, pal.bronzeDark, 'brass');
              symPoint(14, y, z, pal.bronzeLight, 'brass');
            }
          }
        }
        symBridge(13, 28, 2, 13, 28, 0, 'brass', pal.bronzeLight, 1);
        symBridge(13, 28, 2, 13, 28, 4, 'brass', pal.bronzeLight, 1);
      });

      // 2. Broad ram neck + blunt battering skull + leather bridle ('fur'), colossal curling
      //    spiral keratin horns ('ashlar'), riveted bronze brow chanfron + horn bands ('brass'),
      //    glowing amber cavern headlamp boss ('emissive_rune'), symmetric amber eyes ('eye_cornea') = 5 draws
      part('head', 'torso', [0, 32, 16], [-18, 22, 4], [17, 59, 43], 'fur', ({ sweep, symPoint, symRod, symEyes, symBridge, ellipsoid }) => {
        // Thick muscular ram neck with shaggy cream wool ruff
        sweep(
          [
            { x: 0, y: 32, z: 14, rx: 7.4, ry: 8.2 },
            { x: 0, y: 37, z: 19, rx: 6.8, ry: 7.6 },
            { x: 0, y: 40, z: 25, rx: 6.2, ry: 6.8 },
          ],
          (x, y, z, _u, v) => ({
            color: v > 0.25 ? pal.ruffCream(x, y, z) : v < -0.45 ? pal.woolDark(x, y, z) : pal.woolMid(x, y, z),
            mat: 'fur',
          }),
          { capStart: true, capEnd: true },
        );

        // Broad heavy battering ram skull & blunt Roman muzzle
        sweep(
          [
            { x: 0, y: 40.5, z: 25.0, rx: 6.4, ry: 6.4 },
            { x: 0, y: 38.0, z: 30.5, rx: 5.8, ry: 5.6 },
            { x: 0, y: 34.5, z: 35.5, rx: 4.5, ry: 4.3 },
            { x: 0, y: 32.2, z: 39.2, rx: 3.6, ry: 3.4 },
          ],
          (x, y, z) => ({
            color: z >= 35 ? pal.woolDark(x, y, z) : pal.woolMid(x, y, z),
            mat: 'fur',
          }),
          { capStart: true, capEnd: true },
        );
        // Distinct blunt muzzle nose pad & lower chin tuft
        symPoint(1, 32, 41, pal.hoofDark, 'fur');
        symPoint(0, 31, 41, pal.hoofDark, 'fur');
        symPoint(0, 29, 39, pal.woolDark, 'fur');

        // Alert stubby ram ears tucked just below the curling horn bases
        symBridge(6, 40, 26, 9, 39, 23, 'fur', pal.woolLight, 1);

        // COLOSSAL CURLING SPIRAL BATTLE-RAM HORNS (`ashlar` with periodic `brass` reinforcement bands!)
        symRod(
          [
            [2.6, 44.5, 27.5, 3.0],
            [6.6, 49.8, 25.0, 2.85],
            [11.2, 51.8, 20.0, 2.7],
            [14.8, 46.5, 16.5, 2.55],
            [15.2, 38.5, 18.2, 2.25],
            [13.8, 32.2, 24.0, 1.95],
            [12.2, 31.8, 30.5, 1.7],
            [11.0, 34.5, 34.0, 1.35],
          ],
          (x, y, z, _nx, _ny, _nz, t) => {
            const isBand = (t > 0.24 && t < 0.30) || (t > 0.56 && t < 0.62) || t > 0.88;
            if (isBand) return { color: pal.bronzeLight(x, y, z), mat: 'brass' };
            const rib = Math.sin(t * Math.PI * 18);
            if (rib > 0.4) return { color: pal.hornLight(x, y, z), mat: 'ashlar' };
            return { color: rib < -0.45 ? pal.hornDark(x, y, z) : pal.hornMid(x, y, z), mat: 'ashlar' };
          },
          'ashlar',
        );

        // Riveted hammered bronze dwarven BROW CHANFRON plate guarding the forehead
        for (let y = 37; y <= 46; y += 1) {
          const hw = y >= 43 ? 4 : 5;
          for (let px = 0; px <= hw; px += 1) {
            const zPlate = Math.round(35.0 - (px * px) / 10 + (42 - y) * 0.25);
            const isRim = y === 46 || y === 37 || px === hw;
            symPoint(px, y, zPlate, isRim ? pal.brassTrim : pal.bronzeMid, 'brass');
            symPoint(px, y, zPlate - 1, pal.bronzeDark, 'brass');
          }
        }
        // Heavy brass bezel cleanly framing the even-aligned 4x4 cavern headlamp lens
        for (let y = 38; y <= 45; y += 1) {
          for (let px = 0; px <= 3; px += 1) {
            const inLens = px <= 1 && y >= 40 && y <= 43;
            const inOuterCorner = px === 3 && (y === 38 || y === 45);
            if (inLens || inOuterCorner) continue;
            const isTrim = px === 3 || y === 38 || y === 45;
            symPoint(px, y, 36, isTrim ? pal.bronzeLight : pal.brassTrim, 'brass');
            if (px <= 2 && y >= 39 && y <= 44) {
              symPoint(px, y, 37, pal.bronzeLight, 'brass');
            }
          }
        }

        // GLOWING AMBER CAVERN HEADLAMP BOSS (`emissive_rune`, even-aligned 4x4x4 faceted lens + proud core)
        for (let z = 36; z <= 39; z += 1) {
          for (let y = 40; y <= 43; y += 1) {
            for (let px = 0; px <= 1; px += 1) {
              const dist = Math.hypot(px + 0.5, y - 41.5);
              let col = pal.lampDeep;
              if (z >= 38) {
                col = dist < 1.1 ? pal.lampCore : dist < 1.9 ? pal.lampMid : pal.lampDeep;
              } else {
                col = dist < 1.1 ? pal.lampMid : pal.lampDeep;
              }
              symPoint(px, y, z, col, 'emissive_rune');
            }
          }
        }
        // Stepped proud bullseye core highlight at z=40 (stays behind muzzle z=41 -> zero bounds drift)
        for (let y = 41; y <= 42; y += 1) {
          symPoint(0, y, 40, pal.lampCore, 'emissive_rune');
        }
        // Even-aligned temple rune studs framing the upper brow chanfron sides (above eyes)
        for (let y = 40; y <= 41; y += 1) {
          for (let z = 32; z <= 33; z += 1) {
            symPoint(4, y, z, pal.lampMid, 'emissive_rune');
            symPoint(5, y, z, y === 41 && z === 33 ? pal.lampCore : pal.lampDeep, 'emissive_rune');
          }
        }
        // Solid anchor bridge into chanfron plate (behind lens back plane z=36)
        symBridge(0, 42, 35, 0, 42, 33, 'brass', pal.bronzeMid, 1);

        // Leather bridle straps, noseband & cheek rings
        for (let px = 0; px <= 4; px += 1) {
          symPoint(px, 34, 38, pal.leatherDark, 'fur');
          symPoint(px, 33, 38, pal.leatherMid, 'fur');
        }
        symBridge(4, 33, 37, 5, 36, 32, 'fur', pal.leatherDark, 1);
        symPoint(5, 33, 37, pal.bronzeLight, 'brass');
        symPoint(5, 32, 37, pal.brassTrim, 'brass');

        // Dark backing strictly behind symmetric even-aligned amber ram eyes (R=6..7, L=-8..-7)
        for (let y = 38; y <= 39; y += 1) {
          symPoint(5, y, 30, pal.woolDark, 'fur');
          symPoint(5, y, 31, pal.woolDark, 'fur');
          symPoint(6, y, 29, pal.woolDark, 'fur');
          symPoint(7, y, 29, pal.woolDark, 'fur');
        }
        symEyes(6, 38, 30, pal.eyeIris, pal.eyeGlint, pal.eyePupil, 'eye_cornea');
      });

      // 3. Thick stubby tufted mountain ram tail (1 draw)
      part('tail', 'torso', [0, 32, -21], [-6, 18, -32], [5, 37, -19], 'fur', ({ sweep }) => {
        sweep(
          [
            { x: 0, y: 31, z: -20, rx: 3.0, ry: 3.0 },
            { x: 0, y: 26, z: -25, rx: 3.2, ry: 3.2 },
            { x: 0, y: 21, z: -28, rx: 2.3, ry: 2.4 },
          ],
          (x, y, z) => (y <= 24 ? pal.woolDark(x, y, z) : pal.woolLight(x, y, z)),
          { capStart: true, capEnd: true },
        );
      });

      // 4-7. Stocky shaggy mountain battle-ram legs ending in sure-footed cloven hooves at y = 0..1 (4 draws)
      for (const s of [-1, 1]) {
        const side = s < 0 ? 'L' : 'R';
        for (const [front, zBase] of [[true, 14], [false, -16]]) {
          const tag = (front ? 'F' : 'B') + side;
          const xStart = s < 0 ? -12 : 6;
          const xCenter = xStart + 2.5;
          const pivotX = s < 0 ? -9 : 8;
          const xLo = s < 0 ? -14 : 4;
          const xHi = s < 0 ? -5 : 13;
          part(`leg_${tag}`, 'torso', [pivotX, 24, zBase], [xLo, 0, zBase - 6], [xHi, 33, zBase + 7], 'fur', ({ limb, point }) => {
            limb(
              [
                { x: xCenter, y: 29, z: zBase, rxLat: 3.8, rxMed: 4.0, rFront: 4.8, rBack: 4.8 },
                { x: xCenter, y: 18, z: zBase + (front ? 0.5 : -1.5), rxLat: 3.2, rxMed: 3.0, rFront: 3.6, rBack: 3.8 },
                { x: xCenter, y: 10, z: zBase + (front ? 0.2 : -0.8), rxLat: 2.6, rxMed: 2.6, rFront: 2.8, rBack: 3.0 },
                { x: xCenter, y: 4, z: zBase, rxLat: 2.5, rxMed: 2.5, rFront: 2.6, rBack: 2.7 },
              ],
              (x, y, z) => {
                if (y >= 17 && y <= 20 && z > zBase + 1) return { color: pal.woolLight(x, y, z), mat: 'fur' };
                if (y < 10) return { color: pal.woolDark(x, y, z), mat: 'fur' };
                return { color: pal.woolMid(x, y, z), mat: 'fur' };
              },
              { sideSign: s, capStart: true, capEnd: true },
            );
            drawClovenHoof(point, xStart, zBase, pal);
          });
        }
      }
    },
  });
}

export function build(ctx = {}) {
  return buildCopperanvilArmoredBattleRamVisual(ctx);
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.504, y: 0, z: -0.896 }),
  max: Object.freeze({ x: 0.504, y: 1.568, z: 1.176 }),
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
      min: Object.freeze({ x: -0.56, y: 0, z: -0.95 }),
      max: Object.freeze({ x: 0.56, y: 1.6, z: 1.25 }),
    }),
  }),
]);

export const SOCKETS = Object.freeze([
  Object.freeze({
    socketId: 'head',
    parentBoneId: 'head',
    position: Object.freeze({ x: 0, y: 0.3, z: 0.62 }),
    rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
  }),
  SADDLE_SOCKET,
]);

export const ASSET_ENTRY = buildFrontierMountEntry({
  id: ASSET_ID,
  name: '铜砧赤鞍战羊',
  nameEn: 'Copperanvil Armored Battle Ram',
  lore: '铜砧联邦矮人重装山地骑羊，身披锤锻青铜胸甲与绯红菱格战鞍，两侧挂载双革鞍囊，巨型盘卷角饰铜箍，额甲正中镶嵌琥珀矿灯。',
  biomeId: BIOME_ID,
  polityId: POLITY_ID,
  belt: BELT_ID,
  subBiomes: ['terracotta_canyon', 'amber_canyon_badlands', 'red_mesa'],
  tier: 4,
  rarityTier: 4,
  sizeTier: 'dwarven_heavy_mount',
  voxelSizeMeters: VS,
  bounds: DEFAULT_BOUNDS,
  colliders: COLLIDERS,
  sharedMaterialKeys: ['fur', 'brass', 'fabric', 'ashlar', 'emissive_rune'],
  declaredPrimitives: 118,
  declaredVertices: 5900,
  declaredDrawCalls: 3,
  tags: ['fauna', 'mount', 'ram', 'dwarven', 'armored', 'terracotta_canyon', 'commonwealth_copperanvil'],
  combatStats: {
    level: 7,
    maxHp: 186,
    ac: 19,
    speed: 15.0,
    abilities: { STR: 20, DEX: 12, CON: 19, INT: 4, WIS: 13, CHA: 9 },
    actions: ['iron_horn_charge', 'cliff_brace'],
    xpReward: 650,
  },
  saddleSocket: SADDLE_SOCKET,
  sockets: SOCKETS,
  motionProfile: MOTION_PROFILE,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 2, eyeHeightV: 2, lashHex: '#403833', eyelidHex: '#594f47' },
    mouth: { bone: 'head', lipHex: '#332d29', backingHex: '#1a1614' },
    overlays: { eyeGlow01: 0.35, eyeGlowHex: '#ffb32b' },
  },
  speciesTaxonomy: SPECIES_TAXONOMY,
  variantMatrix: VARIANT_MATRIX,
  traversalSpecialty: 'cliff_charge_battering',
  discoveryMetaCfg: {
    rewardCategory: 'signature_appearance',
    climateTags: ['arid', 'canyon', 'mountain'],
    sourceEventTags: ['frontier_mount', 'copperanvil_mount_yard'],
  },
  iconRecipeCfg: { azimuthDeg: 38, elevationDeg: 18, primary: 'fur', secondary: 'brass', fixed: 'fabric' },
  extraMeta: { heightMeters: 1.57, bodyLengthMeters: 2.07 },
  liveRigDrawCalls: 14,
  buildVisual: buildCopperanvilArmoredBattleRamVisual,
});

export default ASSET_ENTRY;
