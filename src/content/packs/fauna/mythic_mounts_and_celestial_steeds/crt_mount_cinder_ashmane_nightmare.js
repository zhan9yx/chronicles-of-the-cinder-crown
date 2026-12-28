/**
 * @file src/content/packs/fauna/mythic_mounts_and_celestial_steeds/crt_mount_cinder_ashmane_nightmare.js
 * Cinder Ashmane Nightmare (`crt_mount_cinder_ashmane_nightmare`).
 * Biome: `cinder_charred_thicket` | Polity: `cinder_crown_cult` (`vs = 0.031m`).
 *
 * Imposing obsidian-black volcanic war-steed (7 solid bones, 14 live drawCalls):
 * - Muscular charcoal-obsidian charger (`fur`) clad in dark forged-iron barding plates,
 *   peytral chest shield, spiked crupper band, and stirrups (`iron`), crimson-strapped
 *   war-saddle blanket & seat (`fabric`, `saddleSocket`), and glowing ember seam runes
 *   along barding vents & pommel finials (`emissive_rune`, zero static fluids).
 * - Fierce arched neck with hinged forged-iron crinet plates & brow chanfron (`iron`),
 *   blazing molten-amber swept flame mane & forelock (`emissive_rune`), and glowing
 *   symmetric fiery-gold predator eyes (`eye_cornea`).
 * - Scorched obsidian dock with blazing molten-amber flame plume tail (`fur`, `emissive_rune`),
 *   and heavy iron-shod legs crowned with flaring fiery-amber fetlock ember crests at y = 0..1.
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

export const ASSET_ID = 'crt_mount_cinder_ashmane_nightmare';
export const BIOME_ID = 'cinder_charred_thicket';
export const POLITY_ID = 'cinder_crown_cult';
const VS = 0.031;

const MATERIAL_KEYS = Object.freeze(['fur', 'iron', 'fabric', 'emissive_rune', 'eye_luminous']);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'equid_cinder_nightmare',
  archetype: 'ungulate_quadruped',
  intelligenceTier: 'Medium',
  dignityTier: 'MythicWarMount',
});

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'HorizontalRect',
  nocturnalDilate: false,
  nightGlow: 0.72,
  moodTint: Object.freeze([1.0, 0.56, 0.14]),
});

// head pivot [0, 39, 17]; eye R at x=4..5, y=55..56, z=30..31 -> exact L mirror x=-6..-5
export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-6 * VS, 16 * VS, 13 * VS]),
      max: Object.freeze([-4 * VS, 18 * VS, 15 * VS]),
    }),
    center: Object.freeze([-5 * VS, 17 * VS, 14 * VS]),
    facing: Object.freeze([-0.82, 0.0, 0.57]),
    voxelSize: VS,
    pupilShape: 'HorizontalRect',
    irisHex: '#ffaa1d',
    eyelidHex: '#232026',
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([4 * VS, 16 * VS, 13 * VS]),
      max: Object.freeze([6 * VS, 18 * VS, 15 * VS]),
    }),
    center: Object.freeze([5 * VS, 17 * VS, 14 * VS]),
    facing: Object.freeze([0.82, 0.0, 0.57]),
    voxelSize: VS,
    pupilShape: 'HorizontalRect',
    irisHex: '#ffaa1d',
    eyelidHex: '#232026',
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
  anatomicalPreset: 'ungulate',
  bendSign: -1,
  attackStyle: 'hoof_kick',
  intelligenceTier: 'Medium',
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  idle: 'guard',
  strideHz: 1.56,
  sway: 0.026,
  lateral: 0.015,
  counter: 0.04,
  tailLag: 0.64,
  crestLag: 0.2,
  breathHz: 0.44,
  breath: 0.009,
  curiosity: 0.18,
  windup: 0.36,
  strike: 0.16,
  recovery: 0.42,
});

const NIGHTMARE_LIMITS = Object.freeze({
  torso: jointLimits('torso', true, { rx: [-0.2, 0.2], ry: [-0.22, 0.22], rz: [-0.12, 0.12], bend: 0.28 }),
  head: jointLimits('head', false, { rx: [-0.4, 0.56], ry: [-0.48, 0.48], rz: [-0.22, 0.22], bend: 0.78 }),
  tail: jointLimits('tail', false, { rx: [-0.36, 0.4], ry: [-0.48, 0.48], rz: [-0.26, 0.26], bend: 0.58 }),
});

export const SADDLE_SOCKET = createBoneAlignedSaddleSocket(
  'torso',
  [0, 14 * VS, 1 * VS],
  Number((50 * VS).toFixed(4)),
  'Crimson-strapped forged-iron war-saddle seat framed by horned ember-lit pommel and tall iron cantle.',
);

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    id: 'nightmare_obsidian_amber',
    look: Object.freeze({ form: 'obsidian_amber', biome: BIOME_ID }),
    summaryZh: '黑曜熔鬃噩梦战马：黑曜玄躯、暗铁重铠、绯红革带铁鞍与炽金熔琥珀烈焰鬃尾及蹄冠',
  }),
  Object.freeze({
    id: 'nightmare_ashen_crimson',
    look: Object.freeze({ form: 'ashen_crimson', biome: 'obsidian_altar_camp' }),
    summaryZh: '灰烬猩焰噩梦战马：烟灰岩黑躯体、乌青锻铁甲胄、深酒红战鞍与赤金炭火鬃焰',
  }),
]);

const P_OBSIDIAN = Object.freeze({
  coatDark: paint('fur', 0x1a1820, { variance: 0.04 }),
  coatMid: paint('fur', 0x2b2733, { variance: 0.04 }),
  coatLight: paint('fur', 0x423c4d, { variance: 0.04 }),
  coatSock: paint('fur', 0x1d1a21, { variance: 0.04 }),
  leatherSeat: paint('fur', 0x73181e, { variance: 0.04 }),
  leatherStrap: paint('fur', 0x450d12, { variance: 0.04 }),
  ironDark: paint('metal', 0x2c3038, { variance: 0.04 }),
  ironMid: paint('metal', 0x4b5261, { variance: 0.04 }),
  ironLight: paint('metal', 0x798396, { variance: 0.04 }),
  clothMain: paint('silk', 0x871b20, { variance: 0.04 }),
  clothDeep: paint('silk', 0x4f0c11, { variance: 0.04 }),
  clothBright: paint('silk', 0xb82e28, { variance: 0.04 }),
  clothEmber: 0xe68422,
  emberCore: 0xffe46b,
  emberMid: 0xff8c1a,
  emberDeep: 0xc93b0a,
  fetlockCore: paint('fur', 0xffe066, { variance: 0.03 }),
  fetlockMid: paint('fur', 0xff7b14, { variance: 0.04 }),
  fetlockDeep: paint('fur', 0xb83008, { variance: 0.04 }),
  hoofWall: 0x1f1d22,
  hoofCoronet: 0xff8a1c,
  hoofShoe: 0x6e788a,
  eyeIris: 0xffaa1d,
  eyePupil: 0x1c0802,
  eyeGlint: 0xfff5c2,
});

const P_ASHEN = Object.freeze({
  ...P_OBSIDIAN,
  coatDark: paint('fur', 0x262830, { variance: 0.04 }),
  coatMid: paint('fur', 0x3b3e4a, { variance: 0.04 }),
  coatLight: paint('fur', 0x565a6b, { variance: 0.04 }),
  ironDark: paint('metal', 0x36312e, { variance: 0.04 }),
  ironMid: paint('metal', 0x59514b, { variance: 0.04 }),
  ironLight: paint('metal', 0x8a7e72, { variance: 0.04 }),
  clothMain: paint('silk', 0x5c1421, { variance: 0.04 }),
  clothDeep: paint('silk', 0x360812, { variance: 0.04 }),
  emberCore: 0xffcc4d,
  emberMid: 0xf24e18,
  emberDeep: 0x9e180c,
  fetlockCore: paint('fur', 0xffc847, { variance: 0.03 }),
  fetlockMid: paint('fur', 0xe84a17, { variance: 0.04 }),
  fetlockDeep: paint('fur', 0x8f1a0a, { variance: 0.04 }),
});

function buildNightmareProfile() {
  return anatomicalProfile([
    { z: -24, cy: 36.0, rx: 5.2, ryTop: 6.4, ryBot: 5.4, station: ANATOMY_STATIONS.muscular_croup },
    { z: -15, cy: 36.6, rx: 9.6, ryTop: 10.6, ryBot: 8.6, station: ANATOMY_STATIONS.muscular_croup },
    { z: -5, cy: 35.4, rx: 8.8, ryTop: 10.0, ryBot: 8.2, station: ANATOMY_STATIONS.tucked_flank },
    { z: 6, cy: 35.8, rx: 9.6, ryTop: 10.8, ryBot: 10.0, station: ANATOMY_STATIONS.deep_ribcage },
    { z: 16, cy: 37.2, rx: 10.2, ryTop: 11.8, ryBot: 10.6, station: ANATOMY_STATIONS.withers_crest },
    { z: 23, cy: 37.4, rx: 7.2, ryTop: 8.6, ryBot: 8.2, station: ANATOMY_STATIONS.chest_keel },
  ]);
}

function drawEmberHoof(point, xStart, zCenter, pal) {
  // Grounded 2-vox forged-iron shod hoof at y = 0..1 with glowing amber coronet & flame tufts above
  for (let y = 0; y <= 5; y += 1) {
    for (let dz = -3; dz <= 3; dz += 1) {
      const z = zCenter + dz;
      const maxDz = y <= 1 ? 3 : 2;
      if (Math.abs(dz) > maxDz) continue;
      for (let dx = 0; dx <= 5; dx += 1) {
        const x = xStart + dx;
        const edgeX = dx === 0 || dx === 5;
        if (edgeX && Math.abs(dz) === 3 && y <= 1) continue;
        if (edgeX && dz === -2 && y >= 2) continue;
        if (y === 0) {
          const isRim = edgeX || dz >= 2 || dz === -3;
          point(x, y, z, isRim ? pal.hoofShoe : pal.emberMid, 'fur');
        } else if (y === 1) {
          point(x, y, z, dz >= 2 ? pal.hoofShoe : pal.hoofWall, 'fur');
        } else if (y <= 3) {
          point(x, y, z, dz === -2 ? pal.fetlockDeep : pal.hoofWall, 'fur');
        } else if (y === 4) {
          point(x, y, z, edgeX || dz >= 1 ? pal.emberCore : pal.hoofCoronet, 'fur');
        } else {
          point(x, y, z, dz <= 0 ? pal.fetlockMid : pal.coatSock, 'fur');
        }
      }
    }
  }
  // Swept-back flaring molten-amber fetlock ember crest tufts (6-connected rear crown)
  for (let dy = 0; dy <= 7; dy += 1) {
    const zBack = zCenter - 3 - Math.floor(dy * 0.45);
    const yF = 4 + dy;
    const col = dy <= 1 ? pal.fetlockCore : dy <= 4 ? pal.fetlockMid : pal.fetlockDeep;
    for (let dx = 1; dx <= 4; dx += 1) {
      if (dy >= 5 && (dx === 1 || dx === 4)) continue;
      point(xStart + dx, yF, zBack, col, 'fur');
      point(xStart + dx, yF, zBack + 1, dy <= 2 ? pal.fetlockMid : pal.fetlockDeep, 'fur');
    }
  }
}

export function buildCinderAshmaneNightmareVisual(ctx = {}) {
  const form = ctx.look?.form || 'obsidian_amber';
  const pal = form === 'ashen_crimson' ? P_ASHEN : P_OBSIDIAN;
  const profile = buildNightmareProfile();

  return buildMythicMountRig({
    id: ASSET_ID,
    voxelSizeMeters: VS,
    archetype: 'quadruped',
    ctx,
    motionProfile: MOTION_PROFILE,
    availableActions: AVAILABLE_ACTIONS,
    limits: NIGHTMARE_LIMITS,
    materialKeys: MATERIAL_KEYS,
    saddleSocket: SADDLE_SOCKET,
    eyeSockets: EYE_SOCKETS,
    speciesTaxonomy: SPECIES_TAXONOMY,
    sculpt(part) {
      // 1. Torso: obsidian musculature + crimson leather seat ('fur'), forged dark-iron barding ('iron'),
      //    crimson-strapped saddle blanket ('fabric'), molten-amber ember seams ('emissive_rune') = 4 draws
      part('torso', 'root', [0, 35, 0], [-14, 16, -28], [14, 58, 28], 'fur', ({ loft, symPoint, bridge, ring }) => {
        loft(
          profile,
          -23,
          22,
          (x, y, z, v) => {
            if (v > 0.35) return { color: pal.coatLight(x, y, z), mat: 'fur' };
            if (v < -0.5) return { color: pal.coatDark(x, y, z), mat: 'fur' };
            return { color: pal.coatMid(x, y, z), mat: 'fur' };
          },
          { capStart: true, capEnd: true },
        );

        // Crimson-strapped war-saddle blanket draped underneath iron barding (2 vox thick for LOD1)
        for (let z = -20; z <= 14; z += 1) {
          const sec = profile(z);
          for (let px = 0; px <= 10; px += 1) {
            const u = (px + 0.5) / (sec.rx + 1.1);
            if (u > 1.04) continue;
            const archY = Math.round(sec.cy + (sec.ryTop + 1.1) * Math.sqrt(Math.max(0.06, 1 - u * u * 0.8)));
            const isHem = z <= -19 || z >= 13;
            symPoint(px, archY, z, isHem ? pal.clothEmber : pal.clothMain, 'fabric');
            symPoint(px, archY - 1, z, pal.clothDeep, 'fabric');
          }
          const skirtTop = Math.round(sec.cy + 3);
          const skirtBot = Math.round(sec.cy - sec.ryBot - 1 + (z > 3 && z < 11 ? 3 : 0));
          const xOuter = Math.round(sec.rx + 1);
          for (let y = skirtTop; y >= skirtBot; y -= 1) {
            const isHem = y <= skirtBot + 1 || z <= -19 || z >= 13;
            const isStrap = z === -8 || z === 1 || z === 9;
            const col = isHem ? pal.clothEmber : isStrap ? pal.clothBright : (y % 4 === 0 ? pal.clothDeep : pal.clothMain);
            symPoint(xOuter, y, z, col, 'fabric');
            symPoint(xOuter - 1, y, z, pal.clothDeep, 'fabric');
          }
        }

        // Overlapping forged dark-iron flank barding plates curving snugly over hindquarters & shoulders ('iron')
        for (const [z0, z1, rOut] of [[-21, -9, 10], [8, 19, 10]]) {
          for (let z = z0; z <= z1; z += 1) {
            const isRib = (z - z0) % 4 === 0;
            for (let y = 31; y <= 44; y += 1) {
              if ((y >= 42 || y <= 32) && (z === z0 || z === z1)) continue;
              const isRune = y === 36 && Math.abs(z - (z0 + z1) * 0.5) <= 2.2;
              if (isRune) {
                symPoint(rOut, y, z, pal.emberCore, 'emissive_rune');
                symPoint(rOut - 1, y, z, pal.emberMid, 'emissive_rune');
              } else {
                symPoint(rOut, y, z, isRib ? pal.ironLight : pal.ironMid, 'iron');
                symPoint(rOut - 1, y, z, pal.ironDark, 'iron');
              }
            }
          }
        }

        // Bold dark forged-iron peytral breast-plate shield with blazing molten-amber fissure rune
        for (let y = 31; y <= 46; y += 1) {
          const hw = Math.round(8.2 - Math.abs(y - 39) * 0.42);
          for (let px = 0; px <= hw; px += 1) {
            const zOut = Math.round(25.8 - (px * px) / 14 + (y >= 43 ? -1.4 : 0));
            const isRim = y === 31 || y === 46 || px === hw;
            const isCrack = (px <= 1 && y >= 34 && y <= 43) || (px <= 3 && y === 38);
            if (isCrack) {
              symPoint(px, y, zOut, px === 0 ? pal.emberCore : pal.emberMid, 'emissive_rune');
              symPoint(px, y, zOut - 1, pal.emberDeep, 'emissive_rune');
            } else {
              symPoint(px, y, zOut, isRim ? pal.ironLight : pal.ironMid, 'iron');
              symPoint(px, y, zOut - 1, pal.ironDark, 'iron');
              symPoint(px, y, zOut - 2, pal.ironDark, 'iron');
            }
          }
        }
        // Iron peytral shoulder straps hugging curved chest profile cleanly back to saddle
        for (let z = 13; z <= 23; z += 1) {
          const sec = profile(z);
          const hx = Math.min(10, Math.round(sec.rx + 0.5));
          symPoint(hx, 42, z, z % 3 === 0 ? pal.ironLight : pal.ironMid, 'iron');
          symPoint(hx - 1, 42, z, pal.ironDark, 'iron');
          symPoint(hx, 41, z, pal.ironDark, 'iron');
        }

        // Spiked forged-iron crupper ridge across hindquarters with glowing ember nodes
        for (let px = 0; px <= 9; px += 1) {
          const yArc = Math.round(46.0 - (px * px) / 18);
          symPoint(px, yArc, -20, pal.ironLight, 'iron');
          symPoint(px, yArc, -21, pal.ironMid, 'iron');
          symPoint(px, yArc - 1, -20, pal.ironDark, 'iron');
        }
        symPoint(0, 47, -20, pal.emberCore, 'emissive_rune');
        symPoint(0, 48, -20, pal.emberMid, 'emissive_rune');

        // Crimson-strapped iron war-saddle seat pad ('fur', top y = 49 across z = -5..7 -> matches SADDLE_SOCKET)
        for (let z = -5; z <= 7; z += 1) {
          for (let px = 0; px <= 5; px += 1) {
            const seatY = 49 + Math.round((px * px) / 28);
            symPoint(px, seatY - 1, z, pal.leatherStrap, 'fur');
            symPoint(px, seatY, z, px <= 4 ? pal.leatherSeat : pal.leatherStrap, 'fur');
          }
        }
        // Horned forged-iron pommel (z = 7..8) & menacing high war-cantle (z = -7..-6)
        for (let px = 0; px <= 6; px += 1) {
          const arcH = Math.round(54 - (px * px) / 14);
          for (let y = 48; y <= arcH; y += 1) {
            const isRim = y === arcH || px === 6;
            symPoint(px, y, 8, isRim ? pal.ironLight : pal.ironMid, 'iron');
            symPoint(px, y, 7, pal.ironDark, 'iron');
            symPoint(px, y, -6, isRim ? pal.ironLight : pal.ironMid, 'iron');
            symPoint(px, y, -7, pal.ironDark, 'iron');
          }
        }
        // Ember horn tips crowning pommel and cantle flanks
        symPoint(0, 55, 8, pal.emberCore, 'emissive_rune');
        symPoint(0, 55, 7, pal.emberMid, 'emissive_rune');
        symPoint(3, 54, -6, pal.emberMid, 'emissive_rune');
        symPoint(0, 55, -6, pal.emberCore, 'emissive_rune');

        // Crimson girth belt + stirrup straps + heavy forged-iron stirrups
        for (const gz of [1, 3]) {
          ring(profile(gz), gz, 0.9, 'fabric', () => pal.clothMain);
        }
        for (let y = 47; y >= 31; y -= 1) {
          symPoint(10, y, 2, pal.leatherStrap, 'fur');
          if (y <= 42) symPoint(11, y, 2, pal.clothBright, 'fabric');
        }
        for (let z = 0; z <= 4; z += 1) {
          symPoint(10, 28, z, pal.ironLight, 'iron');
          symPoint(10, 29, z, pal.ironMid, 'iron');
          symPoint(11, 28, z, pal.ironDark, 'iron');
          if (z === 0 || z === 4) {
            for (let y = 29; y <= 32; y += 1) {
              symPoint(10, y, z, pal.ironDark, 'iron');
              symPoint(11, y, z, pal.ironLight, 'iron');
            }
          }
        }
        bridge(-11, 32, 2, -11, 32, 0, 'iron', pal.ironMid, 1);
        bridge(10, 32, 2, 10, 32, 0, 'iron', pal.ironMid, 1);
        bridge(-11, 32, 2, -11, 32, 4, 'iron', pal.ironMid, 1);
        bridge(10, 32, 2, 10, 32, 4, 'iron', pal.ironMid, 1);
      });

      // 2. Fierce obsidian neck + forged-iron crinet & horned chanfron + blazing molten-amber flame mane
      //    + glowing fiery-gold predator eyes = 4 draws
      part('head', 'torso', [0, 39, 17], [-10, 32, 8], [10, 76, 48], 'fur', ({ sweep, symPoint, symEyes, bridge, rod, symRod }) => {
        // Powerful arched nightmare neck
        sweep(
          [
            { x: 0, y: 39, z: 16, rx: 6.6, ry: 7.6 },
            { x: 0, y: 47, z: 19, rx: 5.4, ry: 6.9 },
            { x: 0, y: 55, z: 24, rx: 4.6, ry: 5.9 },
            { x: 0, y: 60, z: 29, rx: 4.4, ry: 5.0 },
          ],
          (x, y, z) => ({
            color: y >= 51 ? pal.coatLight(x, y, z) : pal.coatMid(x, y, z),
            mat: 'fur',
          }),
          { capStart: true, capEnd: true },
        );

        // Articulated forged-iron crinet neck plates guarding sides/back edge of neck
        for (let i = 0; i < 4; i += 1) {
          const cy = 44 + i * 4.5;
          const cz = 17.5 + i * 3.0;
          for (let px = 0; px <= 5; px += 1) {
            for (let dy = -1; dy <= 1; dy += 1) {
              symPoint(px, Math.round(cy + dy), Math.round(cz - 3.2 + px * px * 0.14), dy === 1 ? pal.ironLight : pal.ironMid, 'iron');
              symPoint(px, Math.round(cy + dy), Math.round(cz - 2.2 + px * px * 0.14), pal.ironDark, 'iron');
            }
          }
        }

        // BLAZING MOLTEN-AMBER FLAME MANE roaring continuously backward off the arched neck crest
        for (let i = 0; i <= 22; i += 1) {
          const t = i / 22;
          const yM = Math.round(41 + t * 23);
          const zM = Math.round(13 + t * 14);
          const flare = Math.round(2 + Math.sin(t * Math.PI) * 3.5 + (i % 4 === 0 ? 1.5 : 0));
          symPoint(0, yM, zM + 1, pal.emberCore, 'emissive_rune');
          symPoint(1, yM, zM + 1, pal.emberMid, 'emissive_rune');
          for (let d = 0; d <= flare; d += 1) {
            const col = d <= 1 ? pal.emberCore : d <= 3 ? pal.emberMid : pal.emberDeep;
            symPoint(0, yM, zM - d, col, 'emissive_rune');
            if (d <= flare - 1) symPoint(1, yM, zM - d, d === 0 ? pal.emberMid : pal.emberDeep, 'emissive_rune');
          }
        }
        // Roaring upper flame plume sweeping back behind crown
        rod(
          [
            [-0.5, 62, 26, 1.9],
            [-0.5, 67, 22, 1.65],
            [-0.5, 70, 17, 1.25],
          ],
          (_x, _y, _z, _nx, _ny, _nz, t) => (t < 0.38 ? pal.emberCore : t < 0.72 ? pal.emberMid : pal.emberDeep),
          'emissive_rune',
        );

        // Fierce angular obsidian horse skull & tapered muzzle
        sweep(
          [
            { x: 0, y: 59.0, z: 27.5, rx: 4.5, ry: 4.9 },
            { x: 0, y: 55.0, z: 32.5, rx: 3.7, ry: 4.2 },
            { x: 0, y: 50.0, z: 38.0, rx: 2.9, ry: 3.4 },
            { x: 0, y: 47.0, z: 42.5, rx: 2.4, ry: 2.6 },
          ],
          (x, y, z) => ({
            color: z >= 40 ? pal.coatDark(x, y, z) : pal.coatMid(x, y, z),
            mat: 'fur',
          }),
          { capStart: true, capEnd: true },
        );
        // Glowing ember nostrils hinting at volcanic breath!
        symPoint(1, 47, 44, pal.emberCore, 'emissive_rune');
        symPoint(0, 45, 43, pal.coatDark, 'fur');

        // Swept-back sharp obsidian ears
        for (const s of [-1, 1]) {
          const ex = s < 0 ? -3 : 2;
          bridge(ex, 62, 28, s < 0 ? -6 : 5, 69, 26, 'fur', () => pal.coatDark, 1);
        }

        // Dark forged-iron horned chanfron guarding forehead & nasal bridge
        for (let t = 0; t <= 12; t += 1) {
          const k = t / 12;
          const yc = Math.round(62 - k * 13);
          const zc = Math.round(30 + k * 12);
          const hw = t < 5 ? 3 : 2;
          for (let px = 0; px <= hw; px += 1) {
            const zFace = zc + (px === 0 ? 2 : px === hw ? 0 : 1);
            if (px === 0 && t >= 2 && t <= 7) {
              symPoint(px, yc, zFace, t % 2 === 0 ? pal.emberCore : pal.emberMid, 'emissive_rune');
              symPoint(px, yc, zFace - 1, pal.ironDark, 'iron');
            } else {
              symPoint(px, yc, zFace, px === hw ? pal.ironDark : pal.ironLight, 'iron');
              symPoint(px, yc, zFace - 1, pal.ironMid, 'iron');
            }
          }
        }
        // Twin short swept forged-iron war-horns crowning the chanfron brow
        symRod(
          [
            [2.5, 62, 29, 1.5],
            [5.0, 67, 27, 1.25],
            [5.5, 72, 23, 0.95],
          ],
          (_x, _y, _z, _nx, _ny, _nz, t) => (t > 0.72 ? { color: pal.emberCore, mat: 'emissive_rune' } : { color: pal.ironLight, mat: 'iron' }),
          'iron',
        );
        // Blazing forelock crest sweeping upward from brow
        rod(
          [
            [-0.5, 63, 30, 1.6],
            [-0.5, 69, 29, 1.4],
            [-0.5, 73, 24, 1.05],
          ],
          (_x, _y, _z, _nx, _ny, _nz, t) => (t < 0.4 ? pal.emberCore : t < 0.75 ? pal.emberMid : pal.emberDeep),
          'emissive_rune',
        );

        // Iron bit bridle rings & cheek straps
        for (let y = 48; y <= 53; y += 1) {
          symPoint(3, y, 36, pal.ironLight, 'iron');
        }
        symPoint(3, 48, 40, pal.ironLight, 'iron');
        symPoint(2, 48, 40, pal.ironMid, 'iron');
        symPoint(1, 48, 40, pal.ironMid, 'iron');
        bridge(-4, 48, 39, -4, 51, 36, 'iron', pal.ironMid, 1);
        bridge(3, 48, 39, 3, 51, 36, 'iron', pal.ironMid, 1);

        // Solid obsidian socket backing strictly behind even-aligned fiery-gold predator eyes (R = 4..5, L = -6..-5)
        for (let y = 55; y <= 56; y += 1) {
          symPoint(3, y, 30, pal.coatDark, 'fur');
          symPoint(4, y, 29, pal.coatDark, 'fur');
          symPoint(5, y, 29, pal.coatDark, 'fur');
        }
        symEyes(4, 55, 30, pal.eyeIris, pal.eyeGlint, pal.eyePupil, 'eye_luminous');
      });

      // 3. Scorched obsidian dock + blazing molten-amber flame plume tail ('fur', 'emissive_rune', 2 draws)
      part('tail', 'torso', [0, 39, -23], [-7, 12, -41], [7, 43, -20], 'fur', ({ sweep }) => {
        sweep(
          [
            { x: 0, y: 39, z: -22, rx: 2.7, ry: 2.7 },
            { x: 0, y: 34, z: -29, rx: 3.3, ry: 3.2 },
            { x: 0, y: 24, z: -34, rx: 3.6, ry: 3.3 },
            { x: 0, y: 16, z: -36, rx: 2.5, ry: 2.6 },
            { x: 0, y: 14, z: -33, rx: 1.5, ry: 1.7 },
          ],
          (x, y, z) => {
            if (y >= 34 && z >= -26) return { color: pal.coatDark(x, y, z), mat: 'fur' };
            if (y >= 26) return { color: Math.abs(x + 0.5) <= 1.6 ? pal.emberCore : pal.emberMid, mat: 'emissive_rune' };
            if (y >= 18) return { color: hash3(x, y, z) > 0.4 ? pal.emberMid : pal.emberDeep, mat: 'emissive_rune' };
            return { color: pal.emberDeep, mat: 'emissive_rune' };
          },
          { capStart: true, capEnd: true },
        );
      });

      // 4-7. Heavy mirror-symmetric obsidian legs with forged greaves & blazing ember fetlock crests (4 draws)
      for (const s of [-1, 1]) {
        const side = s < 0 ? 'L' : 'R';
        for (const [front, zBase] of [[true, 16], [false, -18]]) {
          const tag = (front ? 'F' : 'B') + side;
          const xStart = s < 0 ? -12 : 6;
          const xCenter = xStart + 2.5;
          const pivotX = s < 0 ? -9 : 8;
          const xLo = s < 0 ? -14 : 4;
          const xHi = s < 0 ? -4 : 14;
          part(`leg_${tag}`, 'torso', [pivotX, 31, zBase], [xLo, 0, zBase - 10], [xHi, 39, zBase + 8], 'fur', ({ limb, point }) => {
            limb(
              [
                { x: xCenter, y: 35, z: zBase, rxLat: 3.0, rxMed: 3.7, rFront: 4.3, rBack: 4.7 },
                { x: xCenter, y: 22, z: zBase + (front ? 0.5 : -2.0), rxLat: 2.8, rxMed: 2.8, rFront: 3.2, rBack: 3.4 },
                { x: xCenter, y: 12, z: zBase + (front ? 0.0 : -1.5), rxLat: 2.4, rxMed: 2.4, rFront: 2.6, rBack: 2.8 },
                { x: xCenter, y: 4, z: zBase, rxLat: 2.4, rxMed: 2.4, rFront: 2.5, rBack: 2.6 },
              ],
              (x, y, z) => {
                if (y >= 12 && y <= 20) return { color: y % 4 === 0 ? pal.ironLight(x, y, z) : pal.ironMid(x, y, z), mat: 'fur' };
                if (y < 12) return { color: pal.coatSock(x, y, z), mat: 'fur' };
                return { color: pal.coatMid(x, y, z), mat: 'fur' };
              },
              { sideSign: s, capStart: true, capEnd: true },
            );
            // Forged-iron knee-cop guard
            for (let dx = 1; dx <= 4; dx += 1) {
              for (let y = 18; y <= 21; y += 1) {
                point(xStart + dx, y, zBase + (front ? 4 : 2), y === 21 ? pal.emberMid : pal.ironLight, 'fur');
              }
            }
            drawEmberHoof(point, xStart, zBase, pal);
          });
        }
      }
    },
  });
}

export function build(ctx = {}) {
  return buildCinderAshmaneNightmareVisual(ctx);
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.372, y: 0, z: -1.2865 }),
  max: Object.freeze({ x: 0.372, y: 2.294, z: 1.2865 }),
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
      min: Object.freeze({ x: -0.46, y: 0, z: -1.0 }),
      max: Object.freeze({ x: 0.46, y: 1.95, z: 1.38 }),
    }),
  }),
]);

export const SOCKETS = Object.freeze([
  Object.freeze({
    socketId: 'head',
    parentBoneId: 'head',
    position: Object.freeze({ x: 0, y: 0.36, z: 0.78 }),
    rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
  }),
  SADDLE_SOCKET,
]);

export const ASSET_ENTRY = buildMythicMountEntry({
  id: ASSET_ID,
  name: '余烬烈鬃噩梦战马',
  nameEn: 'Cinder Ashmane Nightmare',
  lore: '诞生于余烬焦林深处的黑曜石战马，身披乌钢锻铁马铠与裂隙火纹护胸，炽金烈焰鬃尾与蹄冠在焦土上猎猎燃烧，配绯红革带铁鞍。',
  biomeId: BIOME_ID,
  polityId: POLITY_ID,
  subBiomes: ['cinder_charred_thicket', 'obsidian_altar_camp'],
  tier: 4,
  sizeTier: 'mythic_war_mount',
  voxelSizeMeters: VS,
  bounds: DEFAULT_BOUNDS,
  colliders: COLLIDERS,
  sharedMaterialKeys: ['fur', 'iron', 'fabric', 'emissive_rune', 'eye_luminous'],
  declaredPrimitives: 118,
  declaredVertices: 5900,
  declaredDrawCalls: 3,
  tags: ['fauna', 'mount', 'nightmare', 'volcanic', 'legendary', 'cinder_charred_thicket', 'cinder_crown_cult'],
  combatStats: {
    level: 9,
    maxHp: 196,
    ac: 19,
    speed: 19.0,
    abilities: { STR: 20, DEX: 16, CON: 19, INT: 6, WIS: 14, CHA: 16 },
    actions: ['cinder_trample', 'ember_rear'],
    xpReward: 780,
  },
  saddleSocket: SADDLE_SOCKET,
  sockets: SOCKETS,
  motionProfile: MOTION_PROFILE,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 2, eyeHeightV: 2, lashHex: '#151218', eyelidHex: '#2e2936' },
    mouth: { bone: 'head', lipHex: '#2b242c', backingHex: '#120d10' },
    overlays: { eyeGlow01: 0.72, eyeGlowHex: '#ffaa1d' },
  },
  speciesTaxonomy: SPECIES_TAXONOMY,
  variantMatrix: VARIANT_MATRIX,
  discoveryMetaCfg: {
    rarityTier: 4,
    rewardCategory: 'signature_appearance',
    climateTags: ['volcanic', 'charred', 'ashland'],
    sourceEventTags: ['endgame_mount', 'cinder_abyss_citadel'],
  },
  iconRecipeCfg: { azimuthDeg: 38, elevationDeg: 18, primary: 'iron', secondary: 'fur', fixed: 'emissive_rune' },
  extraMeta: { heightMeters: 2.36, bodyLengthMeters: 2.7 },
  liveRigDrawCalls: 14,
  buildVisual: buildCinderAshmaneNightmareVisual,
});

export default ASSET_ENTRY;
