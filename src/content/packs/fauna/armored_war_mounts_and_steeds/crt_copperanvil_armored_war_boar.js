/**
 * @file src/content/packs/fauna/armored_war_mounts_and_steeds/crt_copperanvil_armored_war_boar.js
 * Copperanvil Armored War Boar (`crt_copperanvil_armored_war_boar`).
 * Biome: `terracotta_canyon` | Polity: `commonwealth_copperanvil` (`vs = 0.03m`).
 *
 * Stocky heavily plated Dwarven battle-boar mount (7 solid bones, 13 live drawCalls):
 * - Broad bristly iron-umber war-boar barrel with jagged upright ridge mane (`fur`),
 *   heavy riveted bronze shoulder pauldrons & flank plate skirts (`brass`).
 * - Glowing amber forge-lantern saddle-clasps mounted prominently forward of the
 *   studded crimson-rust dwarven war-saddle (`emissive_rune`, `fabric`, `saddleSocket`).
 * - Massive wedge boar skull sporting riveted bronze brow-helm, iron snout guard &
 *   nose-ring (`iron`), soaring curved tusks tipped with riveted brass sheaths (`brass`),
 *   and symmetric even-aligned fiery amber eyes (`eye_cornea`).
 * - Broad muscular cloven hooves grounded flat at y = 0..2 and tufted war-tail.
 */

import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import {
  ANATOMY_STATIONS,
  VOXEL_SIZE_METERS,
  anatomicalProfile,
  buildWarMountEntry,
  buildWarMountRig,
  createBoneAlignedSaddleSocket,
  hash3,
} from './warMountsRigKit.js';

export const ASSET_ID = 'crt_copperanvil_armored_war_boar';
export const BIOME_ID = 'terracotta_canyon';
export const POLITY_ID = 'commonwealth_copperanvil';
const VS = VOXEL_SIZE_METERS;

const MATERIAL_KEYS = Object.freeze(['fur', 'brass', 'fabric', 'emissive_rune', 'iron', 'eye_cornea']);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'suid_battle_boar',
  archetype: 'ungulate_quadruped',
  intelligenceTier: 'Low',
  dignityTier: 'DwarvenWarMount',
});

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'RoundAmber',
  nocturnalDilate: true,
  nightGlow: 0.35,
  moodTint: Object.freeze([1.0, 0.58, 0.16]),
});

// head pivot [0, 22, 16]; eye R at x=6..7, y=28..29, z=26..27 -> exact L mirror x=-8..-7
export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-8 * VS, 6 * VS, 10 * VS]),
      max: Object.freeze([-6 * VS, 8 * VS, 12 * VS]),
    }),
    center: Object.freeze([-7 * VS, 7 * VS, 11 * VS]),
    facing: Object.freeze([-0.75, 0.05, 0.66]),
    voxelSize: VS,
    pupilShape: 'RoundAmber',
    irisHex: '#f08c1f',
    eyelidHex: '#2e1e18',
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([6 * VS, 6 * VS, 10 * VS]),
      max: Object.freeze([8 * VS, 8 * VS, 12 * VS]),
    }),
    center: Object.freeze([7 * VS, 7 * VS, 11 * VS]),
    facing: Object.freeze([0.75, 0.05, 0.66]),
    voxelSize: VS,
    pupilShape: 'RoundAmber',
    irisHex: '#f08c1f',
    eyelidHex: '#2e1e18',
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
  attackStyle: 'tusk_gore',
  intelligenceTier: 'Low',
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  idle: 'graze',
  strideHz: 1.72,
  sway: 0.036,
  lateral: 0.018,
  counter: 0.03,
  tailLag: 0.72,
  crestLag: 0.18,
  breathHz: 0.48,
  breath: 0.01,
  curiosity: 0.16,
  windup: 0.34,
  strike: 0.16,
  recovery: 0.4,
});

const BOAR_LIMITS = Object.freeze({
  torso: jointLimits('torso', true, { rx: [-0.18, 0.18], ry: [-0.22, 0.22], rz: [-0.12, 0.12], bend: 0.26 }),
  head: jointLimits('head', false, { rx: [-0.36, 0.48], ry: [-0.42, 0.42], rz: [-0.2, 0.2], bend: 0.64 }),
  tail: jointLimits('tail', false, { rx: [-0.4, 0.42], ry: [-0.52, 0.52], rz: [-0.28, 0.28], bend: 0.64 }),
});

export const SADDLE_SOCKET = createBoneAlignedSaddleSocket(
  'torso',
  [0, 14.5 * VS, -1 * VS],
  Number((36.5 * VS).toFixed(4)),
  'Low-slung riveted Dwarven battle-boar saddle framed by twin amber forge-lantern clasps.',
);

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    id: 'copperanvil_bronze_tusker',
    look: Object.freeze({ form: 'bronze_tusker', biome: BIOME_ID }),
    summaryZh: '铜砧青铜战猪：褐铁硬鬃巨猪、铆钉青铜肩甲、铜鞘巨牙与琥珀炉火鞍灯',
  }),
  Object.freeze({
    id: 'copperanvil_slagiron_veteran',
    look: Object.freeze({ form: 'slagiron_veteran', biome: 'amber_canyon_badlands' }),
    summaryZh: '铜砧黑铁重猪：炭灰粗毛、赤铜暗金甲胄、深青鞍毯与炽橙炉心扣环',
  }),
]);

const P_BRONZE = Object.freeze({
  coatDark: paint('fur', 0x2b1e19, { variance: 0.05 }),
  coatMid: paint('fur', 0x473227, { variance: 0.05 }),
  coatLight: paint('fur', 0x694c3b, { variance: 0.04 }),
  bristleTip: paint('fur', 0x8a6d56, { variance: 0.04 }),
  snoutDark: paint('fur', 0x5c4239, { variance: 0.04 }),
  bronzeDark: paint('metal', 0x6e4219, { variance: 0.04 }),
  bronzeMid: paint('metal', 0xb06e2a, { variance: 0.04 }),
  bronzeLight: paint('metal', 0xde9a45, { variance: 0.04 }),
  rivetGold: 0xf2c968,
  ironDark: paint('metal', 0x2d3238, { variance: 0.04 }),
  ironMid: paint('metal', 0x4e5661, { variance: 0.04 }),
  ironLight: paint('metal', 0x7a838f, { variance: 0.04 }),
  saddleMain: paint('silk', 0x7d251b, { variance: 0.04 }),
  saddleDeep: paint('silk', 0x4d150f, { variance: 0.04 }),
  saddleTrim: 0xd99e32,
  leatherDark: paint('fur', 0x291a12, { variance: 0.04 }),
  emberCore: 0xffe885,
  emberMid: 0xffa621,
  emberDeep: 0xcc5910,
  hoofDark: 0x1e1917,
  hoofRim: 0x574c45,
  eyeIris: 0xf08c1f,
  eyePupil: 0x140d0a,
  eyeGlint: 0xfff3c4,
});

const P_IRON = Object.freeze({
  ...P_BRONZE,
  coatDark: paint('fur', 0x1f1e21, { variance: 0.05 }),
  coatMid: paint('fur', 0x363338, { variance: 0.05 }),
  coatLight: paint('fur', 0x545059, { variance: 0.04 }),
  bristleTip: paint('fur', 0x78727a, { variance: 0.04 }),
  bronzeDark: paint('metal', 0x5e3422, { variance: 0.04 }),
  bronzeMid: paint('metal', 0x995534, { variance: 0.04 }),
  bronzeLight: paint('metal', 0xc97b4c, { variance: 0.04 }),
  saddleMain: paint('silk', 0x214552, { variance: 0.04 }),
  saddleDeep: paint('silk', 0x142b33, { variance: 0.04 }),
});

function buildBoarProfile() {
  return anatomicalProfile([
    { z: -22, cy: 20.5, rx: 5.5, ryTop: 6.2, ryBot: 5.5, station: ANATOMY_STATIONS.muscular_croup },
    { z: -14, cy: 21.5, rx: 9.8, ryTop: 10.2, ryBot: 8.8, station: ANATOMY_STATIONS.muscular_croup },
    { z: -4, cy: 21.5, rx: 10.6, ryTop: 11.2, ryBot: 10.0, station: ANATOMY_STATIONS.deep_ribcage },
    { z: 7, cy: 22.8, rx: 12.2, ryTop: 12.6, ryBot: 11.0, station: ANATOMY_STATIONS.deep_ribcage },
    { z: 15, cy: 24.0, rx: 12.6, ryTop: 13.4, ryBot: 11.6, station: ANATOMY_STATIONS.withers_crest },
    { z: 21, cy: 23.0, rx: 8.4, ryTop: 9.6, ryBot: 8.4, station: ANATOMY_STATIONS.chest_keel },
  ]);
}

function drawBoarHoof(point, xStart, zCenter, pal) {
  // Broad heavy cloven boar hoof grounded 2+ vox thick (y = 0..1)
  for (let y = 0; y <= 4; y += 1) {
    for (let dz = -3; dz <= 3; dz += 1) {
      if (Math.abs(dz) > (y <= 1 ? 3 : 2)) continue;
      for (let dx = 0; dx <= 5; dx += 1) {
        const edgeX = dx === 0 || dx === 5;
        if (edgeX && Math.abs(dz) === 3 && y <= 1) continue;
        // Crisp front split toe notch on center edge only at y=0..1 while keeping 2+ vox thickness
        if (y <= 1 && dz === 3 && (dx === 2 || dx === 3)) continue;
        const col = y === 4 ? pal.hoofRim : (y === 0 && edgeX ? pal.ironLight : pal.hoofDark);
        point(xStart + dx, y, zCenter + dz, col, 'fur');
      }
    }
  }
}

export function buildCopperanvilWarBoarVisual(ctx = {}) {
  const form = ctx.look?.form || 'bronze_tusker';
  const pal = form === 'slagiron_veteran' ? P_IRON : P_BRONZE;
  const profile = buildBoarProfile();

  return buildWarMountRig({
    id: ASSET_ID,
    voxelSizeMeters: VS,
    archetype: 'quadruped',
    ctx,
    motionProfile: MOTION_PROFILE,
    availableActions: AVAILABLE_ACTIONS,
    limits: BOAR_LIMITS,
    materialKeys: MATERIAL_KEYS,
    saddleSocket: SADDLE_SOCKET,
    eyeSockets: EYE_SOCKETS,
    speciesTaxonomy: SPECIES_TAXONOMY,
    sculpt(part) {
      // 1. Torso: bristly barrel ('fur') + heavy riveted bronze pauldrons & skirts ('brass')
      //    + studded dwarven saddle ('fabric') + glowing amber forge-lantern clasps ('emissive_rune') = 4 draws
      part('torso', 'root', [0, 22, 0], [-18, 10, -26], [18, 46, 26], 'fur', ({ loft, symPoint, bridge, ring }) => {
        loft(
          profile,
          -21,
          20,
          (x, y, z, v) => {
            const coarse = hash3(x, y, z) > 0.55;
            if (v > 0.35) return { color: coarse ? pal.bristleTip(x, y, z) : pal.coatLight(x, y, z), mat: 'fur' };
            if (v < -0.5) return { color: pal.coatDark(x, y, z), mat: 'fur' };
            return { color: pal.coatMid(x, y, z), mat: 'fur' };
          },
          { capStart: true, capEnd: true },
        );

        // Tall bristly mohawk dorsal crest behind shoulder armor
        for (let z = -19; z <= -11; z += 1) {
          const sec = profile(z);
          const h = 3 + (Math.abs(z) % 3);
          for (let dy = 0; dy <= h; dy += 1) {
            symPoint(0, Math.round(sec.cy + sec.ryTop + dy), z, dy >= h - 1 ? pal.bristleTip : pal.coatDark, 'fur');
            symPoint(1, Math.round(sec.cy + sec.ryTop + Math.max(0, dy - 1)), z, pal.coatMid, 'fur');
          }
        }

        // Heavy riveted bronze shoulder pauldrons draping dramatically over front quarters ('brass')
        for (let z = 6; z <= 20; z += 1) {
          const sec = profile(z);
          const isRim = z === 6 || z === 20;
          const isSeam = z === 13;
          for (let px = 0; px <= 13; px += 1) {
            const u = px / (sec.rx + 1.8);
            if (u > 1.05) continue;
            const archY = Math.round(sec.cy + (sec.ryTop + 1.6) * Math.sqrt(Math.max(0.08, 1 - u * u * 0.78)));
            const isRivet = (z === 7 || z === 19 || z === 13) && px % 3 === 1;
            const col = isRivet ? pal.rivetGold : (isRim || isSeam ? pal.bronzeDark : (px % 2 === 0 ? pal.bronzeLight : pal.bronzeMid));
            symPoint(px, archY, z, col, 'brass');
            symPoint(px, archY - 1, z, pal.bronzeDark, 'brass');
          }
          // Wide flared bronze shoulder plate wings curving down flanks
          const xWing = Math.round(sec.rx + 1.6);
          const yBot = Math.round(sec.cy - 6 + (z === 20 ? 3 : 0));
          for (let y = Math.round(sec.cy + 8); y >= yBot; y -= 1) {
            const isRivet = (z === 8 || z === 18) && (y % 3 === 0);
            const isBand = y === yBot || y === yBot + 1 || isRim || isSeam;
            const col = isRivet ? pal.rivetGold : (isBand ? pal.bronzeDark : (y % 4 === 0 ? pal.bronzeLight : pal.bronzeMid));
            symPoint(xWing, y, z, col, 'brass');
            symPoint(xWing - 1, y, z, pal.bronzeDark, 'brass');
            if (z >= 9 && z <= 17 && y >= sec.cy - 1 && y <= sec.cy + 4) {
              symPoint(xWing + 1, y, z, y === sec.cy + 4 || y === sec.cy - 1 ? pal.rivetGold : pal.bronzeLight, 'brass');
            }
          }
        }
        // Heavy curved bronze breast-plate shield guarding front chest
        for (let y = 17; y <= 31; y += 1) {
          const hw = Math.round(7.5 - Math.abs(y - 24) * 0.35);
          for (let px = 0; px <= hw; px += 1) {
            const zOut = Math.round(22.2 - (px * px) / 14);
            const isRivet = px === hw - 1 && y % 4 === 0;
            const isCenterRidge = px <= 1;
            const col = isRivet ? pal.rivetGold : (isCenterRidge ? pal.bronzeLight : (y === 17 || y === 31 ? pal.bronzeDark : pal.bronzeMid));
            symPoint(px, y, zOut, col, 'brass');
            symPoint(px, y, zOut - 1, pal.bronzeDark, 'brass');
          }
        }

        // Riveted bronze side flank skirts & rear haunch plates
        for (let z = -19; z <= 5; z += 1) {
          const sec = profile(z);
          const xSkirt = Math.round(sec.rx + 1.0);
          const yTop = Math.round(sec.cy + 2);
          const yBot = Math.round(sec.cy - 6);
          for (let y = yTop; y >= yBot; y -= 1) {
            const isLap = (z + 20) % 5 === 0 || y === yBot;
            const isRivet = y === yBot + 1 && Math.abs(z) % 4 === 0;
            symPoint(xSkirt, y, z, isRivet ? pal.rivetGold : (isLap ? pal.bronzeDark : pal.bronzeMid), 'brass');
            symPoint(xSkirt - 1, y, z, pal.bronzeDark, 'brass');
          }
        }

        // Studded dwarven crimson-rust war-saddle & thick wool pad ('fabric')
        for (let z = -11; z <= 7; z += 1) {
          const sec = profile(z);
          for (let px = 0; px <= 9; px += 1) {
            const u = px / (sec.rx + 1.0);
            if (u > 1.0) continue;
            const archY = Math.round(sec.cy + (sec.ryTop + 1.0) * Math.sqrt(Math.max(0.1, 1 - u * u * 0.78)));
            const isTrim = z <= -10 || z >= 6 || px >= 8;
            symPoint(px, archY, z, isTrim ? pal.saddleTrim : (z % 4 === 0 ? pal.saddleDeep : pal.saddleMain), 'fabric');
            symPoint(px, archY - 1, z, pal.saddleDeep, 'fabric');
          }
        }
        // Heavy arched dwarven rear cantle & low horned front pommel
        for (let px = 0; px <= 7; px += 1) {
          const cantleH = Math.round(41 - (px >= 5 ? (px - 4) * 1.1 : 0));
          for (let y = 34; y <= cantleH; y += 1) {
            const isRim = y === cantleH || px === 7;
            symPoint(px, y, -9, isRim ? pal.rivetGold : pal.bronzeMid, 'brass');
            symPoint(px, y, -10, pal.bronzeDark, 'brass');
          }
        }
        for (let px = 0; px <= 6; px += 1) {
          const pommelH = Math.round(40 - (px >= 5 ? 1 : 0));
          for (let y = 34; y <= pommelH; y += 1) {
            symPoint(px, y, 6, y === pommelH ? pal.rivetGold : pal.bronzeMid, 'brass');
            symPoint(px, y, 5, pal.bronzeDark, 'brass');
          }
        }
        // Heavy girth belts
        for (const gz of [-5, 3]) {
          ring(profile(gz), gz, 0.9, 'fabric', () => pal.saddleDeep);
        }

        // Glowing amber forge-lantern saddle-clasps mounted on twin forward brass housings (2x2x2+ for LOD1!)
        for (const side of [-1, 1]) {
          const lx = side < 0 ? -9 : 7;
          // Brass lantern cage framing glowing amber crystal core
          bridge(side < 0 ? -6 : 5, 36, 6, lx, 36, 8, 'brass', pal.bronzeDark, 1);
          for (let y = 32; y <= 37; y += 1) {
            for (let z = 7; z <= 10; z += 1) {
              for (let dx = 0; dx <= 2; dx += 1) {
                const isCore = y >= 33 && y <= 35 && z >= 8 && z <= 9 && dx >= 1;
                const isCap = y === 32 || y === 37;
                if (isCore) {
                  const col = y === 34 ? pal.emberCore : pal.emberMid;
                  symPoint(7 + dx, y, z, col, 'emissive_rune');
                } else if (isCap) {
                  symPoint(7 + dx, y, z, pal.bronzeLight, 'brass');
                }
              }
            }
          }
          // Twin rear-hip glowing forge rivet lantern studs tying lantern visual theme
          for (let y = 26; y <= 27; y += 1) {
            for (let z = -11; z <= -10; z += 1) {
              symPoint(10, y, z, y === 27 ? pal.emberCore : pal.emberMid, 'emissive_rune');
              symPoint(11, y, z, pal.emberDeep, 'emissive_rune');
            }
          }
        }
        // Central proud amber forge-clasp crest atop front pommel
        for (let y = 38; y <= 41; y += 1) {
          for (let z = 7; z <= 8; z += 1) {
            symPoint(0, y, z, y >= 40 ? pal.emberCore : pal.emberMid, 'emissive_rune');
            symPoint(1, y, z, pal.emberDeep, 'emissive_rune');
          }
        }
      });

      // 2. Massive wedge boar skull + bronze brow-helm + brass tusk-sheaths + iron snout guard + eyes = 4 draws
      part('head', 'torso', [0, 22, 16], [-18, 12, 10], [18, 42, 46], 'fur', ({ sweep, symPoint, symRod, symEyes, bridge, point }) => {
        // Thick muscular bull-neck
        sweep(
          [
            { x: 0, y: 24, z: 14, rx: 8.6, ry: 9.0 },
            { x: 0, y: 26, z: 20, rx: 8.2, ry: 8.2 },
            { x: 0, y: 27, z: 26, rx: 7.4, ry: 7.2 },
          ],
          (x, y, z) => ({ color: y >= 31 ? pal.bristleTip(x, y, z) : pal.coatMid(x, y, z), mat: 'fur' }),
          { capStart: true, capEnd: true },
        );
        // Spiky nape crest joining torso mane
        for (let z = 14; z <= 27; z += 1) {
          const h = 3 + ((z + 2) % 3);
          for (let dy = 0; dy <= h; dy += 1) {
            symPoint(0, 32 + dy, z, dy >= h - 1 ? pal.bristleTip : pal.coatDark, 'fur');
            symPoint(1, 32 + Math.max(0, dy - 1), z, pal.coatMid, 'fur');
          }
        }
        // Wedge boar snout & flat rooting disc
        sweep(
          [
            { x: 0, y: 25.5, z: 26.0, rx: 6.4, ry: 6.0 },
            { x: 0, y: 22.8, z: 32.0, rx: 4.8, ry: 4.6 },
            { x: 0, y: 21.0, z: 37.5, rx: 3.8, ry: 3.6 },
          ],
          (x, y, z) => ({ color: z >= 35 ? pal.snoutDark(x, y, z) : pal.coatDark(x, y, z), mat: 'fur' }),
          { capStart: true, capEnd: true },
        );
        // Flat broad pig-snout disc & dark nostrils
        for (let y = 18; y <= 23; y += 1) {
          for (let px = 0; px <= 3; px += 1) {
            symPoint(px, y, 39, pal.snoutDark, 'fur');
          }
        }
        symPoint(1, 21, 40, pal.hoofDark, 'fur');
        symPoint(1, 20, 40, pal.hoofDark, 'fur');

        // Heavy forged iron snout band & hollow circular war nose-ring ('iron')
        for (let px = 0; px <= 4; px += 1) {
          symPoint(px, 24, 34, pal.ironLight, 'iron');
          symPoint(px, 25, 34, pal.ironMid, 'iron');
          symPoint(px, 24, 35, pal.ironDark, 'iron');
        }
        bridge(-4, 24, 34, -4, 18, 34, 'iron', pal.ironMid, 1);
        bridge(3, 24, 34, 3, 18, 34, 'iron', pal.ironMid, 1);
        // Sculpted 2x2-aligned hollow iron nose ring hanging proud at z=38..40 (single component at LOD0 & LOD1!)
        for (let z = 38; z <= 40; z += 1) {
          // Top bar pinned into snout
          for (let x = -2; x <= 1; x += 1) {
            point(x, 18, z, pal.ironMid, 'iron');
            if (z >= 39) point(x, 19, z, pal.ironDark, 'iron');
          }
          if (z < 39) continue;
          // Thick 2x2 side cheeks & bottom arch leaving crisp open center hole (-2..1, 16..17)
          for (let y = 14; y <= 18; y += 1) {
            point(-4, y, z, pal.ironDark, 'iron');
            point(-3, y, z, pal.ironMid, 'iron');
            point(2, y, z, pal.ironMid, 'iron');
            point(3, y, z, pal.ironDark, 'iron');
          }
          for (let x = -2; x <= 1; x += 1) {
            point(x, 14, z, pal.ironLight, 'iron');
            point(x, 15, z, pal.ironMid, 'iron');
          }
        }

        // Riveted bronze brow-helm armor shielding skull & nasal ridge ('brass')
        for (let z = 23; z <= 35; z += 1) {
          const hw = z <= 29 ? 6 : 3;
          const yTop = z <= 29 ? 33 : Math.round(33 - (z - 29) * 1.1);
          for (let px = 0; px <= hw; px += 1) {
            const isRim = px === hw || z === 23 || z === 35;
            const col = isRim ? pal.bronzeDark : (px <= 1 ? pal.rivetGold : pal.bronzeMid);
            symPoint(px, yTop, z, col, 'brass');
            symPoint(px, yTop - 1, z, pal.bronzeDark, 'brass');
          }
        }
        // Alert bristled boar ears tucked aft of helm
        for (const s of [-1, 1]) {
          const ex = s < 0 ? -7 : 6;
          bridge(ex, 31, 24, s < 0 ? -10 : 9, 36, 21, 'fur', pal.coatDark, 1);
          point(s < 0 ? -9 : 8, 35, 22, pal.bristleTip, 'fur');
        }

        // Soaring curved battle-tusks encased in riveted brass tusk-sheaths (2+ vox thick for LOD1!)
        symRod(
          [
            [3.5, 20, 33, 2.0],
            [8.5, 19, 36, 2.1],
            [12.5, 22, 39, 1.9],
            [14.5, 28, 40, 1.6],
            [13.5, 34, 39, 1.25],
          ],
          (_x, _y, _z, t) => {
            if (t < 0.28) return { color: pal.bristleTip, mat: 'fur' };
            if (t >= 0.28 && t < 0.42) return { color: pal.ironLight, mat: 'iron' };
            if (t > 0.72) return { color: pal.rivetGold, mat: 'brass' };
            return { color: pal.bronzeMid, mat: 'brass' };
          },
          'brass',
        );

        // Symmetric even-aligned glowing amber boar eyes (x R = 6..7, L = -8..-7, y=28..29, z=26..27)
        for (let y = 28; y <= 29; y += 1) {
          symPoint(5, y, 26, pal.coatDark, 'fur');
          symPoint(6, y, 25, pal.coatDark, 'fur');
          symPoint(7, y, 25, pal.coatDark, 'fur');
        }
        symEyes(6, 28, 26, pal.eyeIris, pal.eyeGlint, pal.eyePupil, 'eye_cornea');
      });

      // 3. Stocky tufted war-boar tail ('fur', 1 draw)
      part('tail', 'torso', [0, 23, -21], [-6, 12, -34], [6, 30, -18], 'fur', ({ sweep }) => {
        sweep(
          [
            { x: 0, y: 23, z: -20, rx: 2.0, ry: 2.0 },
            { x: 0, y: 21, z: -26, rx: 2.0, ry: 2.0 },
            { x: 0, y: 16, z: -29, rx: 2.4, ry: 2.4 },
          ],
          (x, y, z) => ({ color: y <= 18 ? pal.bristleTip(x, y, z) : pal.coatDark(x, y, z), mat: 'fur' }),
          { capStart: true, capEnd: true },
        );
      });

      // 4-7. Stocky thick-set armored boar legs + cloven hooves at y = 0..1 ('fur', 4 draws)
      for (const s of [-1, 1]) {
        const side = s < 0 ? 'L' : 'R';
        for (const [front, zBase] of [[true, 12], [false, -14]]) {
          const tag = (front ? 'F' : 'B') + side;
          const xStart = s < 0 ? -12 : 6;
          const xCenter = xStart + 2.5;
          const pivotX = s < 0 ? -9 : 8;
          const xLo = s < 0 ? -14 : 4;
          const xHi = s < 0 ? -4 : 14;
          part(`leg_${tag}`, 'torso', [pivotX, 18, zBase], [xLo, 0, zBase - 8], [xHi, 26, zBase + 8], 'fur', ({ limb, point }) => {
            limb(
              [
                { x: xCenter, y: 22, z: zBase, rxLat: 4.5, rxMed: 3.9, rFront: 4.6, rBack: 4.8 },
                { x: xCenter, y: 12, z: zBase + (front ? 0.5 : -1.5), rxLat: 3.4, rxMed: 3.0, rFront: 3.5, rBack: 3.7 },
                { x: xCenter, y: 5, z: zBase, rxLat: 2.6, rxMed: 2.5, rFront: 2.7, rBack: 2.7 },
              ],
              (x, y, z) => {
                if (y >= 8 && y <= 14) return { color: y % 3 === 0 ? pal.rivetGold : pal.bronzeMid, mat: 'fur' };
                return { color: y < 8 ? pal.coatDark(x, y, z) : pal.coatMid(x, y, z), mat: 'fur' };
              },
              { sideSign: s, capStart: true, capEnd: true },
            );
            // Riveted bronze shin-greave ridge fused solidly on front face
            const gz = zBase + (front ? 3 : 2);
            for (let dx = 1; dx <= 4; dx += 1) {
              for (let y = 9; y <= 14; y += 1) {
                point(xStart + dx, y, gz, y === 14 ? pal.rivetGold : pal.bronzeLight, 'fur');
                point(xStart + dx, y, gz - 1, pal.bronzeMid, 'fur');
              }
            }
            drawBoarHoof(point, xStart, zBase, pal);
          });
        }
      }
    },
  });
}

export function build(ctx = {}) {
  return buildCopperanvilWarBoarVisual(ctx);
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.51, y: 0, z: -1.095 }),
  max: Object.freeze({ x: 0.51, y: 1.26, z: 1.095 }),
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
    tag: 'war_mount_hitbox',
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.48, y: 0, z: -0.84 }),
      max: Object.freeze({ x: 0.48, y: 1.26, z: 1.2 }),
    }),
  }),
]);

export const SOCKETS = Object.freeze([
  Object.freeze({
    socketId: 'head',
    parentBoneId: 'head',
    position: Object.freeze({ x: 0, y: 0.12, z: 0.68 }),
    rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
  }),
  SADDLE_SOCKET,
]);

export const ASSET_ENTRY = buildWarMountEntry({
  id: ASSET_ID,
  name: '铜砧重甲战猪',
  nameEn: 'Copperanvil Armored War Boar',
  lore: '铜砧矮人联邦冲阵重骑兵驯养的巨型战猪，身披铆钉青铜肩甲与护腹裙板，獠牙套以铜铸锐鞘，战鞍前扣镶嵌温暖长明的琥珀炉灯。',
  biomeId: BIOME_ID,
  polityId: POLITY_ID,
  subBiomes: ['terracotta_canyon', 'amber_canyon_badlands'],
  tier: 3,
  sizeTier: 'armored_war_mount',
  voxelSizeMeters: VS,
  bounds: DEFAULT_BOUNDS,
  colliders: COLLIDERS,
  sharedMaterialKeys: ['fur', 'brass', 'fabric', 'emissive_rune', 'iron'],
  declaredPrimitives: 114,
  declaredVertices: 5750,
  declaredDrawCalls: 3,
  tags: ['fauna', 'mount', 'war_boar', 'terracotta_canyon', 'commonwealth_copperanvil', 'armored'],
  combatStats: {
    level: 4,
    maxHp: 124,
    ac: 16,
    speed: 12.0,
    abilities: { STR: 19, DEX: 11, CON: 18, INT: 3, WIS: 11, CHA: 8 },
    actions: ['tusk_charge'],
    xpReward: 340,
  },
  saddleSocket: SADDLE_SOCKET,
  sockets: SOCKETS,
  motionProfile: MOTION_PROFILE,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 2, eyeHeightV: 2, lashHex: '#1f1512', eyelidHex: '#4f382e' },
    mouth: { bone: 'head', lipHex: '#3b2922', backingHex: '#1a110e' },
    overlays: { eyeGlow01: 0.35, eyeGlowHex: '#ff9d2b' },
  },
  speciesTaxonomy: SPECIES_TAXONOMY,
  variantMatrix: VARIANT_MATRIX,
  iconRecipeCfg: { azimuthDeg: 38, elevationDeg: 18, primary: 'brass', secondary: 'fur', fixed: 'emissive_rune' },
  extraMeta: { heightMeters: 1.32, bodyLengthMeters: 2.25 },
  liveRigDrawCalls: 13,
  buildVisual: buildCopperanvilWarBoarVisual,
});

export default ASSET_ENTRY;
