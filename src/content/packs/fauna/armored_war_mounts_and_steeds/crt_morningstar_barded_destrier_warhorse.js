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

const MATERIAL_KEYS = Object.freeze(['fur', 'fabric', 'iron', 'brass', 'eye_cornea']);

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

// head pivot [0, 38, 17]; eye R at x=4..5, y=54..55, z=30..31 -> exact L mirror x=-6..-5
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
    irisHex: '#c98828',
    eyelidHex: '#33221a',
    nocturnal: false,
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
});

export const SADDLE_SOCKET = createBoneAlignedSaddleSocket(
  'torso',
  [0, 14 * VS, 1 * VS],
  Number((48 * VS).toFixed(4)),
  'Morningstar knight war-saddle seat cradled between brass-rimmed pommel and high steel cantle.',
);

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
    eyeSockets: EYE_SOCKETS,
    speciesTaxonomy: SPECIES_TAXONOMY,
    sculpt(part) {
      // 1. Torso: bay coat + saddle ('fur') + royal-blue sunburst caparison ('fabric')
      //    + forged steel peytral/crupper ('iron') + gilded sunburst medallions & stirrups ('brass') = 4 draws
      part('torso', 'root', [0, 34, 0], [-14, 16, -28], [14, 56, 28], 'fur', ({ loft, point, symPoint, bridge, ring }) => {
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
        // pushed proud ahead of the chest loft so the gleaming royal shield reads boldly from front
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
        // Bridged steel peytral flank straps tying firmly to saddle
        for (let z = 14; z <= 23; z += 1) {
          symPoint(9, 41, z, z % 3 === 0 ? pal.brassMid : pal.steelMid, z % 3 === 0 ? 'brass' : 'iron');
          symPoint(10, 41, z, pal.steelLight, 'iron');
          symPoint(10, 40, z, pal.steelDark, 'iron');
        }

        // Steel crupper band arching across hindquarters
        for (let px = 0; px <= 8; px += 1) {
          const yArc = Math.round(45.5 - (px * px) / 18);
          symPoint(px, yArc, -20, pal.steelLight, 'iron');
          symPoint(px, yArc, -21, pal.steelMid, 'iron');
          symPoint(px, yArc - 1, -20, pal.steelDark, 'iron');
        }
        symPoint(0, 46, -20, pal.brassLight, 'brass');
        symPoint(1, 46, -20, pal.brassMid, 'brass');

        // Flanking gilded sunburst armor medallions pressed solidly into caparison
        for (const mz of [-12, 11]) {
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

        // Sculpted deep knight war-saddle seat ('fur') with high armored pommel & cantle ('iron' + 'brass')
        for (let z = -6; z <= 8; z += 1) {
          for (let px = 0; px <= 6; px += 1) {
            const seatY = 47 + Math.round((px * px) / 28);
            symPoint(px, seatY - 1, z, pal.leatherStrap, 'fur');
            symPoint(px, seatY, z, px <= 4 ? pal.leatherSeat : pal.leatherStrap, 'fur');
          }
        }
        // High front pommel bow (z = 8..9) and tall rear war-cantle (z = -7..-5)
        for (let px = 0; px <= 6; px += 1) {
          const arcH = Math.round(52 - (px * px) / 14);
          for (let y = 47; y <= arcH; y += 1) {
            const isRim = y === arcH || px === 6;
            symPoint(px, y, 8, isRim ? pal.brassMid : pal.steelMid, isRim ? 'brass' : 'iron');
            symPoint(px, y, 7, pal.steelDark, 'iron');
            symPoint(px, y, -6, isRim ? pal.brassMid : pal.steelMid, isRim ? 'brass' : 'iron');
            symPoint(px, y, -7, pal.steelDark, 'iron');
          }
        }
        symPoint(0, 53, 8, pal.brassLight, 'brass');
        symPoint(0, 53, -6, pal.brassLight, 'brass');

        // Girth belt + flush leather stirrup straps & heavy hanging brass stirrup irons
        for (const gz of [1, 3]) {
          ring(profile(gz), gz, 1.0, 'fur', () => pal.leatherStrap);
        }
        for (let y = 45; y >= 31; y -= 1) {
          symPoint(9, y, 2, pal.leatherStrap, 'fur');
          if (y <= 41) symPoint(10, y, 2, pal.leatherStrap, 'fur');
        }
        // Stirrup irons at bottom (y=28..31) connected 6-way to strap
        for (let z = 0; z <= 4; z += 1) {
          symPoint(10, 28, z, pal.brassMid, 'brass');
          symPoint(10, 29, z, pal.brassLight, 'brass');
          symPoint(11, 28, z, pal.brassMid, 'brass');
          if (z === 0 || z === 4) {
            for (let y = 29; y <= 32; y += 1) {
              symPoint(10, y, z, pal.brassDark, 'brass');
              symPoint(11, y, z, pal.brassMid, 'brass');
            }
          }
        }
        bridge(-11, 32, 2, -11, 32, 0, 'brass', pal.brassMid, 1);
        bridge(10, 32, 2, 10, 32, 0, 'brass', pal.brassMid, 1);
        bridge(-11, 32, 2, -11, 32, 4, 'brass', pal.brassMid, 1);
        bridge(10, 32, 2, 10, 32, 4, 'brass', pal.brassMid, 1);
      });

      // 2. Neck + hinged steel crinet + forged steel chanfron + gilded crest + symmetric eyes = 4 draws
      part('head', 'torso', [0, 38, 17], [-10, 32, 10], [10, 72, 46], 'fur', ({ sweep, symPoint, symEyes, bridge, rod, point }) => {
        // Proud arched muscular destrier neck
        sweep(
          [
            { x: 0, y: 38, z: 16, rx: 6.4, ry: 7.4 },
            { x: 0, y: 46, z: 19, rx: 5.2, ry: 6.8 },
            { x: 0, y: 54, z: 24, rx: 4.5, ry: 5.8 },
            { x: 0, y: 59, z: 29, rx: 4.2, ry: 4.8 },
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

        // Symmetric even-aligned luminous amber-hazel destrier eyes (x R = 4..5, L = -6..-5, y=54..55, z=30..31)
        // Solid dark fur eye-socket backing strictly behind (z = 29)
        for (let y = 54; y <= 55; y += 1) {
          symPoint(3, y, 30, pal.coatDark, 'fur');
          symPoint(4, y, 29, pal.coatDark, 'fur');
          symPoint(5, y, 29, pal.coatDark, 'fur');
        }
        symEyes(4, 54, 30, pal.eyeIris, pal.eyeGlint, pal.eyePupil, 'eye_cornea');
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

      // 4-7. Sturdy mirror-symmetric warhorse legs with armored-look greave tint & iron-shod hooves ('fur', 4 draws)
      for (const s of [-1, 1]) {
        const side = s < 0 ? 'L' : 'R';
        for (const [front, zBase] of [[true, 16], [false, -18]]) {
          const tag = (front ? 'F' : 'B') + side;
          // Exact mirror centers across continuous x = 0.0: R = 8.5 (x=6..11), L = -9.5 (x=-12..-7)
          const xStart = s < 0 ? -12 : 6;
          const xCenter = xStart + 2.5;
          const pivotX = s < 0 ? -9 : 8;
          const xLo = s < 0 ? -14 : 4;
          const xHi = s < 0 ? -4 : 14;
          part(`leg_${tag}`, 'torso', [pivotX, 30, zBase], [xLo, 0, zBase - 8], [xHi, 38, zBase + 8], 'fur', ({ limb, point }) => {
            limb(
              [
                { x: xCenter, y: 34, z: zBase, rxLat: 4.0, rxMed: 3.6, rFront: 4.2, rBack: 4.6 },
                { x: xCenter, y: 21, z: zBase + (front ? 0.5 : -2.0), rxLat: 3.0, rxMed: 2.8, rFront: 3.2, rBack: 3.4 },
                { x: xCenter, y: 12, z: zBase + (front ? 0.0 : -1.5), rxLat: 2.4, rxMed: 2.4, rFront: 2.6, rBack: 2.8 },
                { x: xCenter, y: 4, z: zBase, rxLat: 2.4, rxMed: 2.4, rFront: 2.5, rBack: 2.6 },
              ],
              (x, y, z) => {
                // Dark steel-painted greave sheen band over mid-shin, feathered cream fetlock tuft above hoof
                if (y >= 6 && y <= 10 && z < zBase - 1) return { color: pal.maneMain(x, y, z), mat: 'fur' };
                if (y >= 11 && y <= 19) return { color: y % 4 === 0 ? pal.steelLight(x, y, z) : pal.steelMid(x, y, z), mat: 'fur' };
                if (y < 11) return { color: pal.coatSock(x, y, z), mat: 'fur' };
                return { color: pal.coatMid(x, y, z), mat: 'fur' };
              },
              { sideSign: s, capStart: true, capEnd: true },
            );
            // Solid fused knee-cop guard protruding cleanly on front
            for (let dx = 1; dx <= 4; dx += 1) {
              for (let y = 17; y <= 20; y += 1) {
                point(xStart + dx, y, zBase + (front ? 4 : 2), y === 20 ? pal.brassMid : pal.steelLight, 'fur');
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
  liveRigDrawCalls: 13,
  buildVisual: buildMorningstarDestrierVisual,
});

export default ASSET_ENTRY;
