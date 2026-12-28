/**
 * @file src/content/packs/fauna/armored_war_mounts_and_steeds/crt_morningstar_barded_destrier_warhorse.js
 * Morningstar Barded Destrier Warhorse (`crt_morningstar_barded_destrier_warhorse`).
 * Biome: `wildflower_meadow` | Polity: `kingdom_morningstar` (`vs = 0.03m`).
 *
 * Regal armored knight's destrier warhorse (7 solid bones, 13 live drawCalls):
 * - Muscular bay-chestnut warhorse draped in royal-blue & gilded-sunburst heraldic
 *   caparison cloth (`fabric`), sculpted deep-cantle leather war-saddle (`fur`,
 *   `saddleSocket`), forged steel peytral breast-armor & crupper plates (`iron`),
 *   and gilded sunburst medallions & stirrup bosses (`brass`).
 * - Proud arched neck armored in articulated steel crinet plates (`iron`),
 *   forged chanfron head-armor with golden sunburst crest ridge (`brass`),
 *   flowing ivory-gold battle mane, and symmetric even-aligned amber eyes (`eye_cornea`).
 * - Braided battle tail (`fur`) and sturdy feathered legs with multi-zone iron-shod
 *   hooves grounded flat at y = 0..2.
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

export const ASSET_ID = 'crt_morningstar_barded_destrier_warhorse';
export const BIOME_ID = 'wildflower_meadow';
export const POLITY_ID = 'kingdom_morningstar';
const VS = VOXEL_SIZE_METERS;

const MATERIAL_KEYS = Object.freeze(['fur', 'fabric', 'iron', 'brass', 'eye_cornea', 'eyelid_skin']);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'equid_destrier',
  archetype: 'ungulate_quadruped',
  intelligenceTier: 'Low',
  dignityTier: 'RoyalWarMount',
});

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'HorizontalRect',
  nocturnalDilate: false,
  nightGlow: 0.12,
  moodTint: Object.freeze([0.85, 0.62, 0.25]),
});

// head pivot [0, 38, 17]; recessed Option-B cornea R at x=4, L at x=-5, y=54..55, z=30..31
export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-5 * VS, 16 * VS, 13 * VS]),
      max: Object.freeze([-4 * VS, 18 * VS, 15 * VS]),
    }),
    center: Object.freeze([-4.5 * VS, 17 * VS, 14 * VS]),
    facing: Object.freeze([-1, 0, 0]),
    voxelSize: VS,
    pupilShape: 'HorizontalRect',
    irisHex: '#c98828',
    eyelidHex: '#33221a',
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([4 * VS, 16 * VS, 13 * VS]),
      max: Object.freeze([5 * VS, 18 * VS, 15 * VS]),
    }),
    center: Object.freeze([4.5 * VS, 17 * VS, 14 * VS]),
    facing: Object.freeze([1, 0, 0]),
    voxelSize: VS,
    pupilShape: 'HorizontalRect',
    irisHex: '#c98828',
    eyelidHex: '#33221a',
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
  intelligenceTier: 'Low',
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  idle: 'graze',
  strideHz: 1.55,
  sway: 0.025,
  lateral: 0.014,
  counter: 0.036,
  tailLag: 0.68,
  crestLag: 0.2,
  breathHz: 0.42,
  breath: 0.008,
  curiosity: 0.2,
  windup: 0.38,
  strike: 0.16,
  recovery: 0.42,
});

const DESTRIER_LIMITS = Object.freeze({
  torso: jointLimits('torso', true, { rx: [-0.2, 0.2], ry: [-0.22, 0.22], rz: [-0.12, 0.12], bend: 0.28 }),
  head: jointLimits('head', false, { rx: [-0.4, 0.58], ry: [-0.48, 0.48], rz: [-0.22, 0.22], bend: 0.78 }),
  tail: jointLimits('tail', false, { rx: [-0.36, 0.4], ry: [-0.48, 0.48], rz: [-0.26, 0.26], bend: 0.58 }),
  leg_FL_upper: jointLimits('leg_FL_upper', false, { rx: [-0.58, 0.58], ry: [-0.08, 0.08], rz: [-0.1, 0.1] }),
  leg_FR_upper: jointLimits('leg_FR_upper', false, { rx: [-0.58, 0.58], ry: [-0.08, 0.08], rz: [-0.1, 0.1] }),
  leg_BL_upper: jointLimits('leg_BL_upper', false, { rx: [-0.58, 0.58], ry: [-0.08, 0.08], rz: [-0.1, 0.1] }),
  leg_BR_upper: jointLimits('leg_BR_upper', false, { rx: [-0.58, 0.58], ry: [-0.08, 0.08], rz: [-0.1, 0.1] }),
  leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [-0.85, 0.0], ry: [-0.04, 0.04], rz: [-0.06, 0.06] }),
  leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [-0.85, 0.0], ry: [-0.04, 0.04], rz: [-0.06, 0.06] }),
  leg_BL_lower: jointLimits('leg_BL_lower', false, { rx: [-0.85, 0.0], ry: [-0.04, 0.04], rz: [-0.06, 0.06] }),
  leg_BR_lower: jointLimits('leg_BR_lower', false, { rx: [-0.85, 0.0], ry: [-0.04, 0.04], rz: [-0.06, 0.06] }),
  mount_saddle_attachment: jointLimits('mount_saddle_attachment', false, { rx: [0, 0], ry: [0, 0], rz: [0, 0] }),
});

export const SADDLE_SOCKET = createBoneAlignedSaddleSocket(
  'torso',
  [0, 12.5 * VS, 0.5 * VS],
  Number((46.5 * VS).toFixed(4)),
  'Morningstar knight war-saddle seat cradled between brass-rimmed pommel and sculpted steel cantle.',
);

export const MOUNT_SADDLE_SOCKET = Object.freeze({
  anchorLocal: Object.freeze([0, Number((45.5 * VS).toFixed(4)), Number((0.5 * VS).toFixed(4))]),
  backLengthM: Number((18 * VS).toFixed(4)),
  torsoWidthM: Number((20 * VS).toFixed(4)),
  girthHeightM: Number((21 * VS).toFixed(4)),
  mountClass: 'equine',
  humpType: 'none',
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    id: 'morningstar_royal_azure',
    look: Object.freeze({ form: 'royal_azure', biome: BIOME_ID }),
    summaryZh: '晨星皇家蔚蓝重甲战马：栗棕雄骏马躯、蔚蓝金日披衣、精钢护面马铠与高桥战鞍',
  }),
  Object.freeze({
    id: 'morningstar_ivory_sunburst',
    look: Object.freeze({ form: 'ivory_sunburst', biome: 'morningstar_capital_plains' }),
    summaryZh: '晨星白银耀日战马：霜白骏马、深靛金纹马衣、亮银钢铠与鎏金旭日徽记',
  }),
]);

const P_AZURE = Object.freeze({
  coatDark: paint('fur', 0x452819, { variance: 0.05 }),
  coatMid: paint('fur', 0x6b3f26, { variance: 0.05 }),
  coatLight: paint('fur', 0x8c5534, { variance: 0.04 }),
  coatSock: paint('fur', 0x261a14, { variance: 0.04 }),
  maneMain: paint('fur', 0xe6d7b8, { variance: 0.04 }),
  maneShade: paint('fur', 0xba9f74, { variance: 0.05 }),
  leatherSeat: paint('fur', 0x4a2917, { variance: 0.04 }),
  leatherStrap: paint('fur', 0x2e190e, { variance: 0.04 }),
  clothMain: paint('silk', 0x1e438a, { variance: 0.04 }),
  clothDeep: paint('silk', 0x122a5c, { variance: 0.04 }),
  clothHighlight: paint('silk', 0x2d5fb3, { variance: 0.04 }),
  clothTrim: 0xdfb13b,
  clothSun: 0xf2c84b,
  clothIvory: 0xe6e0cf,
  steelDark: paint('metal', 0x4a525e, { variance: 0.04 }),
  steelMid: paint('metal', 0x7b8594, { variance: 0.04 }),
  steelLight: paint('metal', 0xadb7c4, { variance: 0.04 }),
  brassDark: paint('metal', 0x996d1e, { variance: 0.04 }),
  brassMid: paint('metal', 0xd6a233, { variance: 0.04 }),
  brassLight: paint('metal', 0xf2cb5c, { variance: 0.04 }),
  hoofWall: 0x2c2521,
  hoofCoronet: 0x5c4738,
  hoofShoe: 0x8a929e,
  eyeIris: 0xc98828,
  eyePupil: 0x120d0a,
  eyeGlint: 0xfff4d6,
});

const P_IVORY = Object.freeze({
  ...P_AZURE,
  coatDark: paint('fur', 0x9e9b95, { variance: 0.04 }),
  coatMid: paint('fur', 0xc9c6bf, { variance: 0.04 }),
  coatLight: paint('fur', 0xe6e3dc, { variance: 0.04 }),
  coatSock: paint('fur', 0x6b6862, { variance: 0.04 }),
  maneMain: paint('fur', 0xf0ede6, { variance: 0.03 }),
  maneShade: paint('fur', 0xc2beb6, { variance: 0.04 }),
  clothMain: paint('silk', 0x193166, { variance: 0.04 }),
  clothDeep: paint('silk', 0x0f1f42, { variance: 0.04 }),
  clothHighlight: paint('silk', 0x2a4f94, { variance: 0.04 }),
});

function buildDestrierProfile() {
  return anatomicalProfile([
    { z: -24, cy: 35.0, rx: 5.0, ryTop: 6.2, ryBot: 5.4, station: ANATOMY_STATIONS.muscular_croup },
    { z: -16, cy: 35.5, rx: 9.2, ryTop: 10.2, ryBot: 8.4, station: ANATOMY_STATIONS.muscular_croup },
    { z: -5, cy: 34.5, rx: 8.4, ryTop: 9.6, ryBot: 8.0, station: ANATOMY_STATIONS.tucked_flank },
    { z: 6, cy: 34.8, rx: 9.2, ryTop: 10.4, ryBot: 9.8, station: ANATOMY_STATIONS.deep_ribcage },
    { z: 16, cy: 36.2, rx: 9.8, ryTop: 11.4, ryBot: 10.4, station: ANATOMY_STATIONS.withers_crest },
    { z: 23, cy: 36.5, rx: 6.8, ryTop: 8.2, ryBot: 8.0, station: ANATOMY_STATIONS.chest_keel },
  ]);
}

function drawFeatheredIronShodHoof(point, xStart, zCenter, pal) {
  // 5-zone ungulate hoof aligned to exact 6-vox even width (xStart..xStart+5) and y=0..2 grounded sole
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
          const isShoeRim = edgeX || dz >= 2 || dz === -3;
          point(x, y, z, isShoeRim ? pal.hoofShoe : pal.hoofWall, 'fur');
        } else if (y === 1) {
          point(x, y, z, dz >= 2 ? pal.hoofShoe : pal.hoofWall, 'fur');
        } else if (y <= 3) {
          point(x, y, z, pal.hoofWall, 'fur');
        } else if (y === 4) {
          point(x, y, z, pal.hoofCoronet, 'fur');
        } else {
          point(x, y, z, pal.maneShade, 'fur');
        }
      }
    }
  }
}

export function buildMorningstarDestrierVisual(ctx = {}) {
  const form = ctx.look?.form || 'royal_azure';
  const pal = form === 'ivory_sunburst' ? P_IVORY : P_AZURE;
  const profile = buildDestrierProfile();

  return buildWarMountRig({
    id: ASSET_ID,
    voxelSizeMeters: VS,
    archetype: 'quadruped',
    ctx,
    motionProfile: MOTION_PROFILE,
    availableActions: AVAILABLE_ACTIONS,
    limits: DESTRIER_LIMITS,
    materialKeys: MATERIAL_KEYS,
    saddleSocket: SADDLE_SOCKET,
    mountSaddleSocket: MOUNT_SADDLE_SOCKET,
    eyeSockets: EYE_SOCKETS,
    speciesTaxonomy: SPECIES_TAXONOMY,
    sculpt(part) {
      // 1. Torso: 100% solid muscular bare warhorse body + withers-neck blend ('fur')
      part('torso', 'root', [0, 34, 0], [-14, 16, -28], [14, 56, 28], 'fur', ({ loft, symPoint }) => {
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

        // Smooth muscular withers-to-neck collar blend so neck transitions seamlessly into bare or armored chest
        for (let z = 14; z <= 22; z += 1) {
          const t = (z - 14) / 8;
          const topY = Math.round(45 + t * 3.2);
          const hw = Math.round(7.5 - t * 1.4);
          for (let px = 0; px <= hw; px += 1) {
            const yArc = Math.round(topY - (px * px) / 14);
            for (let y = 41; y <= yArc; y += 1) {
              symPoint(px, y, z, y === yArc ? pal.coatLight : pal.coatMid, 'fur');
            }
          }
        }
      });

      // 1b. Decoupled swappable saddle, caparison & barding attachment (omitted cleanly when ctx.saddleMode === 'bare')
      if (ctx?.saddleMode !== 'bare') {
        part('mount_saddle_attachment', 'torso', [0, 34, 0], [-14, 16, -28], [14, 56, 28], 'fabric', ({ symPoint, bridge, ring }) => {
          // Regal royal-blue heraldic caparison cloth draping deeply over barrel & hindquarters
          for (let z = -23; z <= 18; z += 1) {
            const sec = profile(z);
            for (let px = 0; px <= 11; px += 1) {
              const xMid = px + 0.5;
              const u = xMid / (sec.rx + 1.2);
              if (u > 1.04) continue;
              const archY = Math.round(sec.cy + (sec.ryTop + 1.2) * Math.sqrt(Math.max(0.06, 1 - u * u * 0.8)));
              const isRearHem = z === -23 || z === -22;
              const isFrontEdge = z === 17 || z === 18;
              const isGoldBand = isRearHem || isFrontEdge;
              // Bold central sunburst emblem motif woven on flanks
              const col = isGoldBand ? pal.clothTrim : ((z + px) % 7 === 0 ? pal.clothHighlight : pal.clothMain);
              symPoint(px, archY, z, col, 'fabric');
              symPoint(px, archY - 1, z, pal.clothDeep, 'fabric');
            }

            // Hanging side caparison skirt falling gracefully past belly line (2 vox thick for LOD1!)
            const skirtTop = Math.round(sec.cy + 4);
            const skirtBot = Math.round(sec.cy - sec.ryBot - 2 + (z > 4 && z < 12 ? 3 : 0));
            const xOuter = Math.round(sec.rx + 1);
            const dzRear = z - (-12);
            const dzFront = z - 11;
            for (let y = skirtTop; y >= skirtBot; y -= 1) {
              const dyR = y - (sec.cy - 2);
              const distR = Math.hypot(dzRear, dyR);
              const distF = Math.hypot(dzFront, dyR);
              const isHem = y <= skirtBot + 1 || z <= -22 || z >= 17;
              const isRayR = Math.abs(Math.sin(Math.atan2(dyR, dzRear) * 8)) > 0.72 && distR >= 2.2 && distR <= 6.2;
              const isRayF = Math.abs(Math.sin(Math.atan2(dyR, dzFront) * 8)) > 0.72 && distF >= 1.6 && distF <= 4.4;
              const isSunDisk = distR < 2.3 || distF < 1.8;
              const col = isHem
                ? pal.clothTrim
                : isSunDisk
                  ? pal.clothSun
                  : (isRayR || isRayF)
                    ? pal.clothTrim
                    : (y <= skirtBot + 3 && Math.abs(z) % 4 === 0)
                      ? pal.clothIvory
                      : (z % 6 === 0 ? pal.clothDeep : pal.clothMain);
              symPoint(xOuter, y, z, col, 'fabric');
              symPoint(xOuter - 1, y, z, pal.clothDeep, 'fabric');
            }
          }

          // Front royal-blue pleated chest apron beneath steel peytral
          for (let y = 26; y <= 38; y += 1) {
            const hw = Math.round(4 + (y - 26) * 0.25);
            for (let px = 0; px <= hw; px += 1) {
              const zOut = Math.round(23.5 - (px * px) / 14);
              const isBorder = y <= 27 || px === hw;
              const isSunCenter = px <= 1 && y >= 31 && y <= 33;
              const col = isSunCenter ? pal.clothSun : isBorder ? pal.clothTrim : (px % 2 === 0 ? pal.clothMain : pal.clothDeep);
              symPoint(px, y, zOut, col, 'fabric');
              symPoint(px, y, zOut - 1, pal.clothDeep, 'fabric');
            }
          }

          // Sculpted forged steel peytral breast-plate armor ('iron') with brass sunburst boss ('brass')
          for (let y = 33; y <= 45; y += 1) {
            const hw = Math.round(7.8 - Math.abs(y - 39) * 0.42);
            for (let px = 0; px <= hw; px += 1) {
              const zOut = Math.round(25.6 - (px * px) / 15 + (y >= 42 ? -1.4 : 0));
              const isRim = y === 33 || y === 45 || px === hw;
              if (isRim) {
                symPoint(px, y, zOut, pal.brassMid, 'brass');
                symPoint(px, y, zOut - 1, pal.steelDark, 'iron');
                symPoint(px, y, zOut - 2, pal.steelDark, 'iron');
              } else {
                symPoint(px, y, zOut, (px + y) % 5 === 0 ? pal.steelLight : pal.steelMid, 'iron');
                symPoint(px, y, zOut - 1, pal.steelDark, 'iron');
                symPoint(px, y, zOut - 2, pal.steelDark, 'iron');
              }
            }
          }
          // Central gilded sunburst medallion boss proud on chest peytral
          for (let y = 36; y <= 42; y += 1) {
            for (let px = 0; px <= 3; px += 1) {
              const d = Math.hypot(px, y - 39);
              if (d <= 2.9) {
                symPoint(px, y, 26, d <= 1.4 ? pal.brassLight : pal.brassMid, 'brass');
                if (d <= 1.6) symPoint(px, y, 27, pal.brassLight, 'brass');
              }
            }
          }
          // Bridged steel peytral flank straps hugging chest taper flush to caparison & saddle (2-vox thick for LOD1!)
          for (let z = 14; z <= 22; z += 1) {
            const sec = profile(z);
            const xStrap = Math.max(7, Math.round(sec.rx + 0.6));
            symPoint(xStrap, 41, z, z % 3 === 0 ? pal.brassMid : pal.steelMid, z % 3 === 0 ? 'brass' : 'iron');
            symPoint(xStrap, 40, z, pal.steelDark, 'iron');
            symPoint(xStrap - 1, 41, z, pal.steelDark, 'iron');
            symPoint(xStrap - 1, 40, z, pal.steelDark, 'iron');
          }
          bridge(6, 40, 23, 8, 40, 20, 'iron', pal.steelDark, 1);
          bridge(-7, 40, 23, -9, 40, 20, 'iron', pal.steelDark, 1);

          // Steel crupper band arching across hindquarters
          for (let px = 0; px <= 8; px += 1) {
            const yArc = Math.round(45.5 - (px * px) / 18);
            symPoint(px, yArc, -20, pal.steelLight, 'iron');
            symPoint(px, yArc, -21, pal.steelMid, 'iron');
            symPoint(px, yArc - 1, -20, pal.steelDark, 'iron');
          }
          symPoint(0, 46, -20, pal.brassLight, 'brass');
          symPoint(1, 46, -20, pal.brassMid, 'brass');

          // Flanking steel flanchard side-armor plates with gilded sunburst medallions
          for (let z = -5; z <= 6; z += 1) {
            for (let y = 34; y <= 41; y += 1) {
              if ((Math.abs(z) === 5 || z === 6) && (y === 34 || y === 41)) continue;
              const isRim = y === 34 || y === 41 || z === -5 || z === 6;
              symPoint(10, y, z, isRim ? pal.brassMid : pal.steelMid, isRim ? 'brass' : 'iron');
              symPoint(9, y, z, pal.steelDark, 'iron');
            }
          }
          for (const mz of [-13, 12]) {
            for (let dy = -2; dy <= 2; dy += 1) {
              for (let dz = -2; dz <= 2; dz += 1) {
                const d = Math.hypot(dy, dz);
                if (d <= 2.2) {
                  symPoint(10, 33 + dy, mz + dz, d < 1.2 ? pal.brassLight : pal.brassMid, 'brass');
                  symPoint(11, 33 + dy, mz + dz, d < 1.2 ? pal.brassLight : pal.brassMid, 'brass');
                }
              }
            }
          }

          // Contoured ergonomic knight war-saddle nestled flush onto the arched back
          for (let z = -6; z <= 6; z += 1) {
            const sec = profile(z);
            const dish = Math.round(Math.pow(Math.abs(z - 0.5) / 6.0, 2) * 1.8);
            for (let px = 0; px <= 7; px += 1) {
              const u = (px + 0.5) / (sec.rx + 1.2);
              const baseArch = Math.round(sec.cy + (sec.ryTop + 0.8) * Math.sqrt(Math.max(0.12, 1 - u * u * 0.78)));
              const seatY = Math.max(baseArch, 45 + dish - Math.round((px * px) / 18));
              symPoint(px, seatY - 1, z, pal.leatherStrap, 'fur');
              symPoint(px, seatY, z, px <= 4 ? pal.leatherSeat : pal.leatherStrap, 'fur');
            }
          }
          // Sculpted angled steel-and-brass front pommel (z = 5..8) & wrap-around U-cantle (z = -8..-5)
          for (let px = 0; px <= 6; px += 1) {
            const zPom = 7 - Math.round(px * 0.32);
            const hPom = Math.round(50.5 - (px * px) / 12);
            for (let y = 45; y <= hPom; y += 1) {
              const isRim = y === hPom || px === 6;
              symPoint(px, y, zPom, isRim ? pal.brassLight : pal.steelMid, isRim ? 'brass' : 'iron');
              symPoint(px, y, zPom - 1, isRim ? pal.brassMid : pal.steelDark, isRim ? 'brass' : 'iron');
            }
            const zCant = -7 + Math.round(px * 0.35);
            const hCant = Math.round(51.2 - (px * px) / 13);
            for (let y = 45; y <= hCant; y += 1) {
              const isRim = y === hCant || px === 6;
              symPoint(px, y, zCant, isRim ? pal.brassLight : pal.steelMid, isRim ? 'brass' : 'iron');
              symPoint(px, y, zCant + 1, y >= hCant - 1 ? pal.brassMid : pal.leatherSeat, y >= hCant - 1 ? 'brass' : 'fur');
            }
          }
          symPoint(0, 51, 7, pal.brassLight, 'brass');
          symPoint(0, 52, -7, pal.brassLight, 'brass');

          // Wide buckled leather girth belt + angled breastplate/crupper straps + neat stirrups (2-vox ring depth for LOD1)
          for (const gz of [1, 2]) {
            ring(profile(gz), gz, 0.85, 'fur', () => pal.leatherStrap);
            ring(profile(gz), gz, 0.05, 'fur', () => pal.leatherStrap);
          }
          bridge(6, 46, 7, 9, 41, 15, 'fur', pal.leatherStrap, 1);
          bridge(-7, 46, 7, -10, 41, 15, 'fur', pal.leatherStrap, 1);
          bridge(5, 46, -6, 6, 44, -19, 'fur', pal.leatherStrap, 1);
          bridge(-6, 46, -6, -7, 44, -19, 'fur', pal.leatherStrap, 1);
          for (let y = 43; y >= 31; y -= 1) {
            symPoint(10, y, 1, y % 4 === 0 ? pal.brassMid : pal.leatherStrap, y % 4 === 0 ? 'brass' : 'fur');
          }
          for (let z = 0; z <= 3; z += 1) {
            symPoint(10, 29, z, pal.brassMid, 'brass');
            symPoint(10, 30, z, pal.brassLight, 'brass');
            if (z === 0 || z === 3) {
              for (let y = 30; y <= 32; y += 1) {
                symPoint(10, y, z, pal.brassDark, 'brass');
              }
            }
          }
          bridge(-11, 32, 1, -11, 32, 0, 'brass', pal.brassMid, 0);
          bridge(10, 32, 1, 10, 32, 0, 'brass', pal.brassMid, 0);
          bridge(-11, 32, 1, -11, 32, 3, 'brass', pal.brassMid, 0);
          bridge(10, 32, 1, 10, 32, 3, 'brass', pal.brassMid, 0);
        });
      }

      // 2. Neck + hinged steel crinet + forged steel chanfron + gilded crest + recessed Option-B eyes
      part('head', 'torso', [0, 38, 17], [-10, 32, 10], [10, 74, 46], 'fur', ({ sweep, symPoint, recessedSymEyes, bridge, rod, point }) => {
        // Proud arched muscular destrier neck rooted deep inside armored chest/withers
        sweep(
          [
            { x: 0, y: 37, z: 15, rx: 7.0, ry: 8.0 },
            { x: 0, y: 45, z: 18.5, rx: 5.8, ry: 7.2 },
            { x: 0, y: 54, z: 23.5, rx: 4.8, ry: 6.0 },
            { x: 0, y: 59, z: 29, rx: 4.4, ry: 5.0 },
          ],
          (x, y, z) => ({
            color: y >= 50 ? pal.coatLight(x, y, z) : pal.coatMid(x, y, z),
            mat: 'fur',
          }),
          { capStart: true, capEnd: true },
        );

        // Articulated hinged forged steel crinet armor plates wrapping upper neck arch
        for (let i = 0; i < 4; i += 1) {
          const cy = 44 + i * 4.5;
          const cz = 17.5 + i * 3.0;
          for (let px = 0; px <= 5; px += 1) {
            for (let dy = -1; dy <= 1; dy += 1) {
              const xIn = px;
              const yP = Math.round(cy + dy);
              const zP = Math.round(cz - 3.2 + (px * px) * 0.14);
              const isEdge = dy === 1;
              symPoint(xIn, yP, zP, isEdge ? pal.steelLight : pal.steelMid, 'iron');
              symPoint(xIn, yP, zP + 1, pal.steelDark, 'iron');
            }
          }
          symPoint(0, Math.round(cy), Math.round(cz - 4), pal.brassMid, 'brass');
        }

        // Flowing ivory-gold braided battle mane crest descending nape
        for (let i = 0; i <= 18; i += 1) {
          const t = i / 18;
          const yM = Math.round(41 + t * 21);
          const zM = Math.round(13 + t * 14);
          symPoint(0, yM, zM, i % 4 === 0 ? pal.brassMid : pal.maneMain, i % 4 === 0 ? 'brass' : 'fur');
          symPoint(1, yM, zM + 1, pal.maneShade, 'fur');
          symPoint(0, yM, zM + 1, pal.maneMain, 'fur');
          symPoint(0, yM, zM + 2, pal.maneShade, 'fur');
        }

        // Sculpted noble horse skull & long tapered muzzle
        sweep(
          [
            { x: 0, y: 58.0, z: 27.5, rx: 4.4, ry: 4.8 },
            { x: 0, y: 54.0, z: 32.5, rx: 3.6, ry: 4.2 },
            { x: 0, y: 49.0, z: 38.0, rx: 2.8, ry: 3.4 },
            { x: 0, y: 46.2, z: 42.0, rx: 2.4, ry: 2.6 },
          ],
          (x, y, z) => ({
            color: z >= 39 ? pal.coatSock(x, y, z) : pal.coatMid(x, y, z),
            mat: 'fur',
          }),
          { capStart: true, capEnd: true },
        );
        // Defined dark nostrils and chin groove
        symPoint(1, 46, 44, pal.hoofWall, 'fur');
        symPoint(0, 44, 42, pal.coatDark, 'fur');

        // Alert swept-forward destrier ears (2-vox thick)
        for (const s of [-1, 1]) {
          const ex = s < 0 ? -3 : 2;
          bridge(ex, 61, 28, s < 0 ? -5 : 4, 67, 29, 'fur', () => pal.coatDark, 1);
          point(s < 0 ? -4 : 3, 64, 28, pal.maneMain, 'fur');
          point(s < 0 ? -4 : 3, 65, 28, pal.maneMain, 'fur');
        }

        // Forged steel chanfron head-armor plate guarding forehead, bridge of nose & cheeks
        for (let t = 0; t <= 12; t += 1) {
          const k = t / 12;
          const yc = Math.round(61 - k * 13);
          const zc = Math.round(30 + k * 11.5);
          const hw = t < 5 ? 3 : 2;
          for (let px = 0; px <= hw; px += 1) {
            const isCenter = px === 0;
            const isOuter = px === hw;
            const zFace = zc + (isCenter ? 2 : isOuter ? 0 : 1);
            if (isCenter && t <= 9) {
              symPoint(px, yc, zFace, t % 3 === 0 ? pal.brassLight : pal.brassMid, 'brass');
              symPoint(px, yc, zFace - 1, pal.steelMid, 'iron');
            } else {
              symPoint(px, yc, zFace, isOuter ? pal.steelDark : pal.steelLight, 'iron');
              symPoint(px, yc, zFace - 1, pal.steelMid, 'iron');
            }
          }
        }
        // Iconic gilded brow sunburst medallion & royal forehead plume crest
        for (let dy = -1; dy <= 1; dy += 1) {
          for (let px = 0; px <= 1; px += 1) {
            symPoint(px, 59 + dy, 33, dy === 0 ? pal.brassLight : pal.brassMid, 'brass');
          }
        }
        rod(
          [
            [-0.5, 62, 29, 1.5],
            [-0.5, 68, 28, 1.4],
            [-0.5, 70, 23, 1.1],
          ],
          (_x, _y, _z, t) => (t < 0.35 ? { color: pal.brassLight, mat: 'brass' } : { color: pal.maneMain, mat: 'fur' }),
          'fur',
        );

        // Cheek armor guards & steel bit bridle rings fused solidly to muzzle
        for (let y = 47; y <= 52; y += 1) {
          symPoint(3, y, 36, y % 2 === 0 ? pal.steelLight : pal.steelMid, 'iron');
          symPoint(2, y, 36, pal.steelDark, 'iron');
        }
        symPoint(3, 47, 40, pal.brassLight, 'brass');
        symPoint(2, 47, 40, pal.brassMid, 'brass');
        symPoint(1, 47, 40, pal.brassMid, 'brass');
        symPoint(3, 47, 39, pal.brassMid, 'brass');
        symPoint(2, 47, 39, pal.brassDark, 'brass');
        // Chin strap linking bit ring upward to cheek armor
        bridge(-4, 47, 39, -4, 50, 36, 'iron', pal.steelMid, 1);
        bridge(3, 47, 39, 3, 50, 36, 'iron', pal.steelMid, 1);

        // Recessed brow-guarded Option-B amber destrier eyes (R = x 4, L = x -5, y=54..55, z=30..31)
        // Framed beneath forged steel chanfron brow visor so overhang == 0 vox and blink is crisp
        recessedSymEyes({
          xCorneaPos: 4,
          yEven: 54,
          zEven: 30,
          irisHex: pal.eyeIris,
          glintHex: pal.eyeGlint,
          pupilHex: pal.eyePupil,
          eyelidHex: 0x33221a,
          browHex: pal.steelLight,
          browMat: 'iron',
        });
      });

      // 3. Flowing braided ivory-gold battle tail ('fur', 1 draw)
      part('tail', 'torso', [0, 38, -23], [-6, 14, -38], [6, 42, -20], 'fur', ({ sweep }) => {
        sweep(
          [
            { x: 0, y: 38, z: -22, rx: 2.6, ry: 2.6 },
            { x: 0, y: 33, z: -28, rx: 3.1, ry: 3.0 },
            { x: 0, y: 24, z: -32, rx: 3.2, ry: 3.1 },
            { x: 0, y: 17, z: -33, rx: 2.2, ry: 2.2 },
          ],
          (x, y, z) => ({
            color: y >= 34 && Math.abs(x) <= 2 ? pal.clothTrim : (hash3(x, y, z) > 0.45 ? pal.maneMain(x, y, z) : pal.maneShade(x, y, z)),
            mat: 'fur',
          }),
          { capStart: true, capEnd: true },
        );
      });

      // 4-11. True 2-segment articulated warhorse legs (`upper -> lower`) socketed deep INSIDE torso!
      for (const s of [-1, 1]) {
        const side = s < 0 ? 'L' : 'R';
        for (const [front, zBase] of [[true, 15], [false, -17]]) {
          const tag = (front ? 'F' : 'B') + side;
          // Tucked flush inside torso/caparison: R xCenter=6.5 (x=4..9), L xCenter=-7.5 (x=-10..-5)
          const xStart = s < 0 ? -10 : 4;
          const xCenter = xStart + 2.5;
          const pivotX = s < 0 ? -7 : 6;
          const kneeY = front ? 17 : 18;
          const kneeZ = zBase + (front ? 0.5 : -1.5);
          const xLo = s < 0 ? -12 : 2;
          const xHi = s < 0 ? -2 : 12;

          part(`leg_${tag}_upper`, 'torso', [pivotX, 33, zBase], [xLo, kneeY - 3, zBase - 8], [xHi, 37, zBase + 8], 'fur', ({ limb, ellipsoid }) => {
            // Rounded shoulder/hip ball embedded inside torso around pivot so ±35° stride never detaches
            ellipsoid(xCenter, 33, zBase, 3.1, 3.2, 3.6, (x, y, z) => pal.coatMid(x, y, z), 'fur');
            limb(
              [
                { x: xCenter, y: 34, z: zBase, rxLat: 3.1, rxMed: 3.0, rFront: 3.6, rBack: 3.8 },
                { x: xCenter, y: 26, z: zBase + (front ? 0.3 : -0.8), rxLat: 2.9, rxMed: 2.8, rFront: 3.3, rBack: 3.5 },
                { x: xCenter, y: kneeY, z: kneeZ, rxLat: 2.5, rxMed: 2.5, rFront: 2.7, rBack: 2.9 },
              ],
              (x, y, z) => ({
                color: y <= kneeY + 2 ? pal.steelMid(x, y, z) : pal.coatMid(x, y, z),
                mat: 'fur',
              }),
              { sideSign: s, capStart: true, capEnd: true },
            );
          });

          part(`leg_${tag}_lower`, `leg_${tag}_upper`, [pivotX, kneeY, Math.round(kneeZ)], [xLo, 0, zBase - 8], [xHi, kneeY + 4, zBase + 8], 'fur', ({ limb, point }) => {
            limb(
              [
                { x: xCenter, y: kneeY + 2, z: kneeZ, rxLat: 2.5, rxMed: 2.5, rFront: 2.7, rBack: 2.8 },
                { x: xCenter, y: 12, z: zBase + (front ? 0.0 : -1.2), rxLat: 2.2, rxMed: 2.2, rFront: 2.4, rBack: 2.6 },
                { x: xCenter, y: 4, z: zBase, rxLat: 2.3, rxMed: 2.3, rFront: 2.4, rBack: 2.5 },
              ],
              (x, y, z) => {
                if (y >= 6 && y <= 10 && z < zBase - 1) return { color: pal.maneMain(x, y, z), mat: 'fur' };
                if (y >= 11 && y <= kneeY + 1) return { color: y % 4 === 0 ? pal.steelLight(x, y, z) : pal.steelMid(x, y, z), mat: 'fur' };
                if (y < 11) return { color: pal.coatSock(x, y, z), mat: 'fur' };
                return { color: pal.coatMid(x, y, z), mat: 'fur' };
              },
              { sideSign: s, capStart: true, capEnd: true },
            );
            for (let dx = 1; dx <= 4; dx += 1) {
              for (let y = kneeY - 1; y <= kneeY + 1; y += 1) {
                point(xStart + dx, y, Math.round(kneeZ) + (front ? 3 : 2), y === kneeY + 1 ? pal.brassMid : pal.steelLight, 'fur');
              }
            }
            drawFeatheredIronShodHoof(point, xStart, zBase, pal);
          });
        }
      }
    },
  });
}

export function build(ctx = {}) {
  return buildMorningstarDestrierVisual(ctx);
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.39, y: 0, z: -1.2 }),
  max: Object.freeze({ x: 0.39, y: 2.13, z: 1.2 }),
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
      min: Object.freeze({ x: -0.45, y: 0, z: -0.96 }),
      max: Object.freeze({ x: 0.45, y: 1.8, z: 1.26 }),
    }),
  }),
]);

export const SOCKETS = Object.freeze([
  Object.freeze({
    socketId: 'head',
    parentBoneId: 'head',
    position: Object.freeze({ x: 0, y: 0.24, z: 0.72 }),
    rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
  }),
  SADDLE_SOCKET,
]);

export const ASSET_ENTRY = buildWarMountEntry({
  id: ASSET_ID,
  name: '晨星披甲战马',
  nameEn: 'Morningstar Barded Destrier Warhorse',
  lore: '晨星王国皇家重骑兵专属战马，披挂蔚蓝鎏金旭日纹华美马衣，锻钢护面马铠饰以黄金日轮羽冠，配高桥精钢马鞍与铁掌骏蹄。',
  biomeId: BIOME_ID,
  polityId: POLITY_ID,
  subBiomes: ['wildflower_meadow', 'morningstar_capital_plains'],
  tier: 3,
  sizeTier: 'armored_war_mount',
  voxelSizeMeters: VS,
  bounds: DEFAULT_BOUNDS,
  colliders: COLLIDERS,
  sharedMaterialKeys: ['fur', 'fabric', 'iron', 'brass'],
  declaredPrimitives: 116,
  declaredVertices: 5800,
  declaredDrawCalls: 3,
  tags: ['fauna', 'mount', 'warhorse', 'destrier', 'wildflower_meadow', 'kingdom_morningstar', 'armored'],
  combatStats: {
    level: 4,
    maxHp: 112,
    ac: 16,
    speed: 15.0,
    abilities: { STR: 18, DEX: 14, CON: 16, INT: 3, WIS: 12, CHA: 12 },
    actions: ['trample_charge'],
    xpReward: 320,
  },
  saddleSocket: SADDLE_SOCKET,
  mountSaddleSocket: MOUNT_SADDLE_SOCKET,
  sockets: SOCKETS,
  motionProfile: MOTION_PROFILE,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 2, eyeHeightV: 2, lashHex: '#221814', eyelidHex: '#593b29' },
    mouth: { bone: 'head', lipHex: '#33221a', backingHex: '#1a110d' },
    overlays: { eyeGlow01: 0.14, eyeGlowHex: '#e6a638' },
  },
  speciesTaxonomy: SPECIES_TAXONOMY,
  variantMatrix: VARIANT_MATRIX,
  iconRecipeCfg: { azimuthDeg: 38, elevationDeg: 18, primary: 'fabric', secondary: 'iron', fixed: 'brass' },
  extraMeta: { heightMeters: 2.19, bodyLengthMeters: 2.43 },
  liveRigDrawCalls: 17,
  buildVisual: buildMorningstarDestrierVisual,
});

export default ASSET_ENTRY;
