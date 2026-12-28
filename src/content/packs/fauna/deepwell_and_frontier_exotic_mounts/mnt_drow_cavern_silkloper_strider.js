/**
 * @file src/content/packs/fauna/deepwell_and_frontier_exotic_mounts/mnt_drow_cavern_silkloper_strider.js
 * Drow Cavern Silkloper Strider (`mnt_drow_cavern_silkloper_strider`).
 * Sub-biome: `deepwell_underdark` | Polity: `drow_underdark_clans` (`vs = 0.030m`).
 *
 * Sleek subterranean riding-drake/strider (7 solid bones, 14 live drawCalls):
 * - Obsidian-and-amethyst scaled torso with articulated belly plates (`scale`),
 *   draped silver-violet embroidered silk saddle-cloth and high-back cantle (`silk`),
 *   dark-plum leather saddle seat, girth, and rein harness (`fur`), plus silver-pewter
 *   pommel/cantle trim, pectoral collar, and stirrups (`brass`).
 * - Slender arched drake neck with swept-back obsidian crest horns, cheek spines
 *   (`scale`), ornate silver bridle & lantern bezel (`brass`), glowing violet
 *   guide-lantern brow-gem + neck crest runes (`emissive_rune`), and symmetric
 *   luminous amethyst eyes (`eye_cornea`).
 * - Long sleek subterranean tail with diamond spade fin and glowing violet
 *   bioluminescent dorsal vents (`scale`, `emissive_rune`), plus lithe armored
 *   three-toed strider legs grounded flat at y = 0..1.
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

export const ASSET_ID = 'mnt_drow_cavern_silkloper_strider';
export const BIOME_ID = 'deepwell_underdark';
export const POLITY_ID = 'drow_underdark_clans';
export const BELT_ID = 'subterranean_underdark';
const VS = 0.03;

const MATERIAL_KEYS = Object.freeze(['scale', 'silk', 'fur', 'brass', 'emissive_rune', 'eye_cornea']);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'drake_underdark_silkloper',
  archetype: 'reptilian_riding_strider',
  intelligenceTier: 'Medium',
  dignityTier: 'UnderdarkEliteMount',
});

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'VerticalSlit',
  nocturnalDilate: true,
  nightGlow: 0.78,
  moodTint: Object.freeze([0.74, 0.36, 1.0]),
});

// head pivot [0, 36, 17]; eye R at x=4..5, y=54..55, z=32..33 -> exact L mirror x=-6..-5
export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-6 * VS, 18 * VS, 15 * VS]),
      max: Object.freeze([-4 * VS, 20 * VS, 17 * VS]),
    }),
    center: Object.freeze([-5 * VS, 19 * VS, 16 * VS]),
    facing: Object.freeze([-0.82, 0.0, 0.57]),
    voxelSize: VS,
    pupilShape: 'VerticalSlit',
    irisHex: '#c06eff',
    eyelidHex: '#1f1829',
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([4 * VS, 18 * VS, 15 * VS]),
      max: Object.freeze([6 * VS, 20 * VS, 17 * VS]),
    }),
    center: Object.freeze([5 * VS, 19 * VS, 16 * VS]),
    facing: Object.freeze([0.82, 0.0, 0.57]),
    voxelSize: VS,
    pupilShape: 'VerticalSlit',
    irisHex: '#c06eff',
    eyelidHex: '#1f1829',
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
  anatomicalPreset: 'canid',
  bendSign: -1,
  attackStyle: 'canid_lunge_bite',
  intelligenceTier: 'Medium',
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  idle: 'guard',
  strideHz: 1.72,
  sway: 0.024,
  lateral: 0.014,
  counter: 0.042,
  tailLag: 0.78,
  crestLag: 0.24,
  breathHz: 0.42,
  breath: 0.008,
  curiosity: 0.34,
  windup: 0.3,
  strike: 0.16,
  recovery: 0.36,
});

const SILKLOPER_LIMITS = Object.freeze({
  torso: jointLimits('torso', true, { rx: [-0.2, 0.2], ry: [-0.22, 0.22], rz: [-0.12, 0.12], bend: 0.28 }),
  head: jointLimits('head', false, { rx: [-0.42, 0.56], ry: [-0.52, 0.52], rz: [-0.24, 0.24], bend: 0.8 }),
  tail: jointLimits('tail', false, { rx: [-0.36, 0.4], ry: [-0.52, 0.52], rz: [-0.26, 0.26], bend: 0.6 }),
});

export const SADDLE_SOCKET = createBoneAlignedSaddleSocket(
  'torso',
  [0, 14 * VS, 1 * VS],
  Number((48 * VS).toFixed(4)),
  'Dark-plum leather seat draped over silver-violet silk saddle-cloth with tall swept cantle.',
);

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    id: 'silkloper_obsidian_amethyst',
    look: Object.freeze({ form: 'obsidian_amethyst', biome: BIOME_ID }),
    summaryZh: '幽邃紫晶丝行龙：黑曜玄鳞泛紫晶脊光，银紫织锦高背鞍衣，皮革缰绳与幽紫额灯晶石',
  }),
  Object.freeze({
    id: 'silkloper_slate_cerulean',
    look: Object.freeze({ form: 'slate_cerulean', biome: 'underdark_fungal_grotto' }),
    summaryZh: '岩青星辉丝行龙：深岩青蓝鳞甲，银冰浅靛丝绒鞍披，玄革鞍具与苍蓝引路晶灯',
  }),
]);

const P_AMETHYST = Object.freeze({
  scaleDark: paint('scale', 0x1a1524, { variance: 0.04 }),
  scaleMid: paint('scale', 0x2d243f, { variance: 0.04 }),
  scaleLight: paint('scale', 0x523c73, { variance: 0.04 }),
  bellyPlate: paint('scale', 0x453b59, { variance: 0.03 }),
  hornTip: 0x765a9e,
  hornBase: 0x241b33,
  clawDark: 0x14101c,
  clawTip: 0x8d82a3,
  silkMain: paint('silk', 0x54387d, { variance: 0.04 }),
  silkDeep: paint('silk', 0x2e1c4a, { variance: 0.04 }),
  silkLight: paint('silk', 0x8462b0, { variance: 0.04 }),
  silkTrim: 0xd0d4e3,
  leatherSeat: paint('fur', 0x3a2033, { variance: 0.04 }),
  leatherStrap: paint('fur', 0x261724, { variance: 0.04 }),
  silverDark: paint('metal', 0x6f758a, { variance: 0.03 }),
  silverMid: paint('metal', 0xa6aec4, { variance: 0.03 }),
  silverLight: paint('metal', 0xdde2f0, { variance: 0.02 }),
  glowCore: 0xf4dcff,
  glowMid: 0xb75eff,
  glowDeep: 0x6c24bd,
  eyeIris: 0xc06eff,
  eyePupil: 0x190829,
  eyeGlint: 0xf7ebff,
});

const P_CERULEAN = Object.freeze({
  ...P_AMETHYST,
  scaleDark: paint('scale', 0x15202b, { variance: 0.04 }),
  scaleMid: paint('scale', 0x23384d, { variance: 0.04 }),
  scaleLight: paint('scale', 0x3d6385, { variance: 0.04 }),
  bellyPlate: paint('scale', 0x3e566b, { variance: 0.03 }),
  hornTip: 0x5c89ab,
  silkMain: paint('silk', 0x2c4b75, { variance: 0.04 }),
  silkDeep: paint('silk', 0x182b47, { variance: 0.04 }),
  silkLight: paint('silk', 0x4f7eb0, { variance: 0.04 }),
  silkTrim: 0xd4e2ed,
  leatherSeat: paint('fur', 0x203142, { variance: 0.04 }),
  leatherStrap: paint('fur', 0x16222e, { variance: 0.04 }),
  glowCore: 0xe6fbff,
  glowMid: 0x52c7f7,
  glowDeep: 0x1f6fa8,
  eyeIris: 0x5ed2ff,
  eyePupil: 0x091a2e,
  eyeGlint: 0xf0fcff,
});

function buildSilkloperProfile() {
  return anatomicalProfile([
    { z: -24, cy: 33.5, rx: 4.8, ryTop: 5.8, ryBot: 5.0, station: ANATOMY_STATIONS.muscular_croup },
    { z: -15, cy: 34.4, rx: 7.8, ryTop: 8.8, ryBot: 7.0, station: ANATOMY_STATIONS.muscular_croup },
    { z: -5, cy: 33.6, rx: 7.2, ryTop: 8.4, ryBot: 6.4, station: ANATOMY_STATIONS.tucked_flank },
    { z: 6, cy: 34.2, rx: 8.0, ryTop: 9.2, ryBot: 8.0, station: ANATOMY_STATIONS.deep_ribcage },
    { z: 16, cy: 35.6, rx: 8.6, ryTop: 10.0, ryBot: 8.8, station: ANATOMY_STATIONS.withers_crest },
    { z: 22, cy: 36.0, rx: 5.8, ryTop: 7.0, ryBot: 6.8, station: ANATOMY_STATIONS.chest_keel },
  ]);
}

function drawStriderFoot(point, xStart, zCenter, pal) {
  // Grounded 2-vox armored 3-toed subterranean drake foot at y = 0..1 with silver anklet ridge
  for (let y = 0; y <= 6; y += 1) {
    for (let dz = -3; dz <= 4; dz += 1) {
      const z = zCenter + dz;
      const maxDz = y <= 1 ? 4 : 2;
      if (Math.abs(dz) > maxDz || (y > 1 && dz < -2)) continue;
      for (let dx = 0; dx <= 5; dx += 1) {
        const x = xStart + dx;
        const edgeX = dx === 0 || dx === 5;
        if (y <= 1 && dz >= 3 && (dx === 1 || dx === 4)) continue; // split 3 splayed front toes
        if (y <= 1 && dz === -3 && edgeX) continue;
        if (y <= 1) {
          point(x, y, z, dz >= 3 || (dz === -3 && !edgeX) ? pal.clawTip : pal.clawDark, 'scale');
        } else if (y === 4) {
          point(x, y, z, pal.silverMid, 'scale');
        } else if (y === 5) {
          point(x, y, z, pal.scaleLight, 'scale');
        } else {
          point(x, y, z, pal.scaleDark, 'scale');
        }
      }
    }
  }
}

export function buildDrowCavernSilkloperStriderVisual(ctx = {}) {
  const form = ctx.look?.form || 'obsidian_amethyst';
  const pal = form === 'slate_cerulean' ? P_CERULEAN : P_AMETHYST;
  const profile = buildSilkloperProfile();

  return buildFrontierMountRig({
    id: ASSET_ID,
    voxelSizeMeters: VS,
    archetype: 'quadruped',
    ctx,
    motionProfile: MOTION_PROFILE,
    availableActions: AVAILABLE_ACTIONS,
    limits: SILKLOPER_LIMITS,
    materialKeys: MATERIAL_KEYS,
    saddleSocket: SADDLE_SOCKET,
    eyeSockets: EYE_SOCKETS,
    speciesTaxonomy: SPECIES_TAXONOMY,
    sculpt(part) {
      // 1. Torso: obsidian-amethyst scaled body ('scale'), silver-violet silk saddle-cloth &
      //    tall cantle body ('silk'), leather seat/girth/reins ('fur'), silver hardware & stirrups ('brass') = 4 draws
      part('torso', 'root', [0, 34, 0], [-14, 16, -28], [13, 55, 27], 'scale', ({ loft, symPoint, symBridge, ring }) => {
        loft(
          profile,
          -23,
          22,
          (x, y, z, v) => {
            if (v < -0.52) return { color: z % 3 === 0 ? pal.scaleDark(x, y, z) : pal.bellyPlate(x, y, z), mat: 'scale' };
            if (v > 0.36) return { color: pal.scaleLight(x, y, z), mat: 'scale' };
            return { color: pal.scaleMid(x, y, z), mat: 'scale' };
          },
          { capStart: true, capEnd: true },
        );

        // Raised amethyst-obsidian dorsal scute spine ridge flanking the croup and chest
        for (let z = -22; z <= 21; z += 2) {
          const sec = profile(z);
          const yTop = Math.round(sec.cy + sec.ryTop);
          symPoint(0, yTop, z, z % 4 === 0 ? pal.hornTip : pal.scaleLight, 'scale');
          symPoint(0, yTop + 1, z, pal.scaleLight, 'scale');
        }

        // Silver-violet embroidered silk saddle-cloth draped symmetrically down both flanks (2 vox thick)
        for (let z = -20; z <= 14; z += 1) {
          const sec = profile(z);
          for (let px = 0; px <= 9; px += 1) {
            const u = (px + 0.5) / (sec.rx + 1.2);
            if (u > 1.04) continue;
            const archY = Math.round(sec.cy + (sec.ryTop + 1.1) * Math.sqrt(Math.max(0.06, 1 - u * u * 0.82)));
            const isBorder = z <= -19 || z >= 13;
            const isDiamond = ((Math.abs(z) + px) % 6 === 0) && !isBorder;
            const col = isBorder ? pal.silkTrim : isDiamond ? pal.silkLight : pal.silkMain;
            symPoint(px, archY, z, col, 'silk');
            symPoint(px, archY - 1, z, pal.silkDeep, 'silk');
          }
          const skirtTop = Math.round(sec.cy + 4);
          const skirtBot = Math.round(sec.cy - sec.ryBot + (z > 2 && z < 10 ? 2 : 0));
          const xOuter = Math.round(sec.rx + 1);
          for (let y = skirtTop; y >= skirtBot; y -= 1) {
            const isTrim = y <= skirtBot + 1 || z <= -19 || z >= 13;
            const wave = Math.abs(Math.sin(z * 0.42 + y * 0.4)) > 0.84;
            const col = isTrim ? pal.silkTrim : wave ? pal.silkLight : pal.silkMain;
            symPoint(xOuter, y, z, col, 'silk');
            symPoint(xOuter - 1, y, z, pal.silkDeep, 'silk');
          }
        }

        // Sculpted dark-plum leather saddle seat ('fur'), top surface at y = 46..47 -> matches SADDLE_SOCKET
        for (let z = -5; z <= 7; z += 1) {
          for (let px = 0; px <= 5; px += 1) {
            const seatY = 46 + Math.round((px * px) / 26);
            symPoint(px, seatY - 1, z, pal.leatherStrap, 'fur');
            symPoint(px, seatY, z, px <= 4 ? pal.leatherSeat : pal.leatherStrap, 'fur');
          }
        }

        // High swept silver-violet silk cantle (z = -7..-6) rising to y = 55 with burnished silver rim
        for (let px = 0; px <= 6; px += 1) {
          const cantleH = Math.round(54 - (px * px) / 9);
          for (let y = 45; y <= cantleH; y += 1) {
            const isRim = y === cantleH || px === 6;
            const mat = isRim ? 'brass' : 'silk';
            symPoint(px, y, -6, isRim ? pal.silverLight : pal.silkLight, mat);
            symPoint(px, y, -7, isRim ? pal.silverMid : pal.silkDeep, mat);
          }
        }
        // Sculpted silver-pewter pommel horn (z = 7..8) cradling the leather rein harness
        for (let px = 0; px <= 5; px += 1) {
          const pomH = Math.round(50 - (px * px) / 10);
          for (let y = 45; y <= pomH; y += 1) {
            const isRim = y === pomH || px === 5;
            const mat = isRim ? 'brass' : 'silk';
            symPoint(px, y, 8, isRim ? pal.silverLight : pal.silkMain, mat);
            symPoint(px, y, 7, isRim ? pal.silverMid : pal.silkDeep, mat);
          }
        }
        // Silver finial prongs atop cantle & pommel
        symPoint(0, 55, -6, pal.silverLight, 'brass');
        symPoint(0, 55, -7, pal.silverMid, 'brass');
        symPoint(0, 51, 8, pal.silverLight, 'brass');
        symPoint(0, 51, 7, pal.silverMid, 'brass');

        // Pectoral silver crescent armor collar across the chest keel
        for (let dy = -3; dy <= 3; dy += 1) {
          for (let px = 0; px <= 4; px += 1) {
            const d = Math.hypot(px, dy);
            if (d <= 3.6 && d >= 1.0) {
              symPoint(px, 36 + dy, 24, d > 2.6 ? pal.silverLight : pal.silverMid, 'brass');
              symPoint(px, 36 + dy, 23, pal.silverDark, 'brass');
            }
          }
        }
        symPoint(0, 36, 24, pal.silverLight, 'brass');
        symPoint(0, 36, 23, pal.silverMid, 'brass');

        // Leather girth belt + swept leather rein harness running forward to neck base + stirrups
        for (const gz of [1, 3]) {
          ring(profile(gz), gz, 1.0, 'fur', () => pal.leatherStrap);
        }
        symBridge(5, 49, 8, 8, 43, 18, 'fur', pal.leatherStrap, 1);
        symBridge(8, 43, 18, 5, 39, 23, 'fur', pal.leatherStrap, 1);
        // Silver harness buckles & shoulder strap trim
        for (let z = 11; z <= 21; z += 1) {
          const sec = profile(z);
          const hx = Math.min(10, Math.round(sec.rx + 0.6));
          symPoint(hx, 39, z, z % 3 === 0 ? pal.silverLight : pal.silverMid, 'brass');
          symPoint(hx - 1, 39, z, pal.silverDark, 'brass');
        }
        // Leather stirrup straps + silver D-ring stirrups
        for (let y = 45; y >= 30; y -= 1) {
          symPoint(9, y, 2, pal.leatherStrap, 'fur');
          if (y <= 39) symPoint(10, y, 2, pal.silverMid, 'brass');
        }
        for (let z = 0; z <= 4; z += 1) {
          symPoint(10, 27, z, pal.silverLight, 'brass');
          symPoint(10, 28, z, pal.silverLight, 'brass');
          symPoint(11, 27, z, pal.silverDark, 'brass');
          if (z === 0 || z === 4) {
            for (let y = 28; y <= 31; y += 1) {
              symPoint(10, y, z, pal.silverDark, 'brass');
              symPoint(11, y, z, pal.silverLight, 'brass');
            }
          }
        }
        symBridge(10, 31, 2, 10, 31, 0, 'brass', pal.silverLight, 1);
        symBridge(10, 31, 2, 10, 31, 4, 'brass', pal.silverLight, 1);
      });

      // 2. Arched drake neck + sleek skull + swept crest horns ('scale'), silver bridle & brow
      //    lantern bezel ('brass'), glowing violet guide-lantern brow-gem & dorsal runes ('emissive_rune'),
      //    and symmetric amethyst eyes ('eye_cornea') = 4 draws
      part('head', 'torso', [0, 36, 17], [-12, 30, 8], [11, 79, 49], 'scale', ({ sweep, symPoint, symRod, symEyes, symBridge, ellipsoid }) => {
        // Lithe muscular arched subterranean riding-drake neck
        sweep(
          [
            { x: 0, y: 36, z: 16, rx: 5.4, ry: 6.2 },
            { x: 0, y: 44, z: 20, rx: 4.5, ry: 5.4 },
            { x: 0, y: 52, z: 25, rx: 3.9, ry: 4.8 },
            { x: 0, y: 57, z: 30, rx: 3.8, ry: 4.4 },
          ],
          (x, y, z, u, v) => {
            if (v < -0.45) return { color: pal.bellyPlate(x, y, z), mat: 'scale' };
            if (v > 0.35) return { color: pal.scaleLight(x, y, z), mat: 'scale' };
            return { color: pal.scaleMid(x, y, z), mat: 'scale' };
          },
          { capStart: true, capEnd: true },
        );

        // Glowing violet bioluminescent dorsal neck crest nodes (thick 2-vox blocks for rich LOD1 survival)
        for (let i = 0; i <= 5; i += 1) {
          const yC = 42 + i * 4;
          const zC = 16 + i * 2;
          for (let dy = 0; dy <= 1; dy += 1) {
            for (let dz = 0; dz <= 1; dz += 1) {
              symPoint(0, yC + dy, zC + dz, i % 2 === 0 ? pal.glowCore : pal.glowMid, 'emissive_rune');
              symPoint(1, yC + dy, zC + dz, pal.glowDeep, 'emissive_rune');
              symPoint(0, yC + dy, zC - 1, pal.scaleDark, 'scale');
            }
          }
        }

        // Sleek angular wedge-shaped drake skull & tapered snout
        sweep(
          [
            { x: 0, y: 56.5, z: 29.0, rx: 4.4, ry: 4.4 },
            { x: 0, y: 53.6, z: 34.0, rx: 3.8, ry: 3.7 },
            { x: 0, y: 50.0, z: 39.5, rx: 2.9, ry: 2.9 },
            { x: 0, y: 47.6, z: 44.5, rx: 2.3, ry: 2.2 },
          ],
          (x, y, z, _u, v) => ({
            color: v > 0.35 ? pal.scaleLight(x, y, z) : v < -0.5 ? pal.bellyPlate(x, y, z) : pal.scaleMid(x, y, z),
            mat: 'scale',
          }),
          { capStart: true, capEnd: true },
        );
        // Defined snout nostrils & lower jaw crest
        symPoint(1, 48, 46, pal.scaleDark, 'scale');
        symPoint(0, 45, 43, pal.scaleDark, 'scale');

        // Swept-back obsidian-and-amethyst drake crest horns (6-connected mirrored rods!)
        symRod(
          [
            [2.4, 59.5, 29.5, 2.0],
            [4.5, 65.0, 25.0, 1.75],
            [7.0, 70.5, 19.0, 1.45],
            [9.0, 75.5, 12.5, 1.15],
          ],
          (x, y, z, _nx, _ny, _nz, t) => ({
            color: t > 0.65 ? pal.hornTip : t < 0.25 ? pal.hornBase : pal.scaleLight(x, y, z),
            mat: 'scale',
          }),
          'scale',
        );
        // Secondary flared cheek spines framing the jawline (thick enough for LOD1 6-connectivity)
        symRod(
          [
            [3.0, 53.0, 29.0, 1.8],
            [6.0, 54.0, 24.5, 1.65],
            [7.8, 55.2, 20.5, 1.5],
          ],
          () => pal.hornTip,
          'scale',
        );

        // Silver-pewter brow lantern circlet & side bridle harness rings
        for (let px = 0; px <= 3; px += 1) {
          symPoint(px, 59, 32, pal.silverLight, 'brass');
          symPoint(px, 58, 32, pal.silverMid, 'brass');
          symPoint(px, 58, 31, pal.silverDark, 'brass');
        }
        // Ornate silver prong cradle anchoring the forehead guide-lantern brow-gem
        for (let y = 57; y <= 63; y += 1) {
          symPoint(2, y, 34, pal.silverLight, 'brass');
          symPoint(2, y, 35, pal.silverMid, 'brass');
        }
        symPoint(0, 57, 35, pal.silverLight, 'brass');
        symPoint(1, 57, 35, pal.silverLight, 'brass');
        symPoint(0, 58, 33, pal.silverMid, 'brass');
        // Silver bridle cheek straps & bit rings
        for (let y = 49; y <= 55; y += 1) {
          symPoint(3, y, 38, y % 2 === 0 ? pal.silverLight : pal.silverMid, 'brass');
        }
        for (let px = 0; px <= 3; px += 1) {
          symPoint(px, 51, 42, pal.silverLight, 'brass');
          symPoint(px, 50, 42, pal.silverMid, 'brass');
        }
        symBridge(3, 49, 41, 3, 53, 37, 'brass', pal.silverMid, 1);

        // Prominent GLOWING VIOLET GUIDE-LANTERN BROW-GEM (`emissive_rune`, thick faceted crystal orb!)
        ellipsoid(
          -0.5,
          61.5,
          35.5,
          2.2,
          2.6,
          2.4,
          (x, y, z) => {
            const d = Math.hypot(x + 0.5, y - 61.5, z - 35.5);
            if (d < 1.35 || (y >= 62 && z >= 36)) return pal.glowCore;
            return d < 2.2 ? pal.glowMid : pal.glowDeep;
          },
          'emissive_rune',
        );
        // Connect brow-gem solidly onto forehead ridge & silver circlet
        symBridge(0, 59, 34, 0, 59, 31, 'brass', pal.silverMid, 1);
        // Tiny glowing amethyst tip beacon crowning the lantern
        symPoint(0, 64, 35, pal.glowCore, 'emissive_rune');
        symPoint(0, 64, 36, pal.glowMid, 'emissive_rune');

        // Dark scale eye socket backing strictly behind even-aligned eyes (R=4..5, L=-6..-5)
        for (let y = 54; y <= 55; y += 1) {
          symPoint(3, y, 32, pal.scaleDark, 'scale');
          symPoint(3, y, 33, pal.scaleDark, 'scale');
          symPoint(4, y, 31, pal.scaleDark, 'scale');
          symPoint(5, y, 31, pal.scaleDark, 'scale');
        }
        symEyes(4, 54, 32, pal.eyeIris, pal.eyeGlint, pal.eyePupil, 'eye_cornea');
      });

      // 3. Long sleek articulated subterranean tail with diamond spade fin & bioluminescent runes (2 draws)
      part('tail', 'torso', [0, 36, -22], [-8, 12, -58], [7, 41, -19], 'scale', ({ sweep, symPoint }) => {
        sweep(
          [
            { x: 0, y: 35, z: -20, rx: 3.4, ry: 3.4 },
            { x: 0, y: 31, z: -29, rx: 2.8, ry: 2.8 },
            { x: 0, y: 25, z: -38, rx: 2.4, ry: 2.3 },
            { x: 0, y: 22, z: -47, rx: 2.0, ry: 1.9 },
            { x: 0, y: 24, z: -55, rx: 1.4, ry: 1.5 },
          ],
          (x, y, z, _u, v) => {
            if (v < -0.45) return { color: pal.bellyPlate(x, y, z), mat: 'scale' };
            return {
              color: hash3(x, y, z) > 0.45 ? pal.scaleLight(x, y, z) : pal.scaleMid(x, y, z),
              mat: 'scale',
            };
          },
          { capStart: true, capEnd: true },
        );

        // Diamond-shaped horizontal spade tail-fin (thick 2 vox Y for LOD1 survival)
        for (let z = -57; z <= -46; z += 1) {
          const span = Math.round(5.4 - Math.abs(z + 51.5) * 0.85);
          if (span < 1) continue;
          const fy = z < -52 ? 24 : 23;
          for (let px = 0; px <= span; px += 1) {
            const isVein = px === span - 1 || z === -52 || z === -51;
            const mat = isVein && px >= 1 ? 'emissive_rune' : 'scale';
            const col = mat === 'emissive_rune'
              ? (px <= 2 ? pal.glowCore : pal.glowMid)
              : (px === span ? pal.hornTip : pal.scaleMid);
            symPoint(px, fy, z, col, mat);
            symPoint(px, fy - 1, z, mat === 'emissive_rune' ? pal.glowDeep : pal.scaleDark, mat);
          }
        }

        // Bioluminescent dorsal ridge spine nodes spaced down the tail
        for (const [tz, ty] of [[-25, 35], [-31, 32], [-37, 27], [-43, 25]]) {
          for (let dz = 0; dz <= 1; dz += 1) {
            symPoint(0, ty, tz + dz, pal.glowCore, 'emissive_rune');
            symPoint(0, ty + 1, tz + dz, pal.glowMid, 'emissive_rune');
            symPoint(1, ty, tz + dz, pal.glowDeep, 'emissive_rune');
          }
        }
      });

      // 4-7. Lithe mirror-symmetric armored drake-strider legs grounded flat at y = 0..1 (4 draws)
      for (const s of [-1, 1]) {
        const side = s < 0 ? 'L' : 'R';
        for (const [front, zBase] of [[true, 16], [false, -18]]) {
          const tag = (front ? 'F' : 'B') + side;
          const xStart = s < 0 ? -12 : 6;
          const xCenter = xStart + 2.5;
          const pivotX = s < 0 ? -9 : 8;
          const xLo = s < 0 ? -14 : 4;
          const xHi = s < 0 ? -5 : 13;
          part(`leg_${tag}`, 'torso', [pivotX, 28, zBase], [xLo, 0, zBase - 8], [xHi, 37, zBase + 7], 'scale', ({ limb, point }) => {
            limb(
              [
                { x: xCenter, y: 33, z: zBase, rxLat: 3.1, rxMed: 3.4, rFront: 4.1, rBack: 4.4 },
                { x: xCenter, y: 20, z: zBase + (front ? 0.6 : -2.2), rxLat: 2.6, rxMed: 2.5, rFront: 2.8, rBack: 3.1 },
                { x: xCenter, y: 11, z: zBase + (front ? 0.0 : -1.4), rxLat: 2.2, rxMed: 2.2, rFront: 2.4, rBack: 2.5 },
                { x: xCenter, y: 4, z: zBase, rxLat: 2.2, rxMed: 2.2, rFront: 2.4, rBack: 2.4 },
              ],
              (x, y, z) => {
                if (y >= 17 && y <= 21 && z > zBase + 1 && front) return { color: pal.silverLight(x, y, z), mat: 'scale' };
                if (y >= 17 && y <= 21 && z < zBase - 2 && !front) return { color: pal.hornTip, mat: 'scale' };
                if (y < 11) return { color: pal.scaleDark(x, y, z), mat: 'scale' };
                if (y > 26) return { color: pal.scaleLight(x, y, z), mat: 'scale' };
                return { color: pal.scaleMid(x, y, z), mat: 'scale' };
              },
              { sideSign: s, capStart: true, capEnd: true },
            );
            drawStriderFoot(point, xStart, zBase, pal);
          });
        }
      }
    },
  });
}

export function build(ctx = {}) {
  return buildDrowCavernSilkloperStriderVisual(ctx);
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.36, y: 0, z: -1.74 }),
  max: Object.freeze({ x: 0.36, y: 2.34, z: 1.44 }),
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
      min: Object.freeze({ x: -0.45, y: 0, z: -1.35 }),
      max: Object.freeze({ x: 0.45, y: 1.85, z: 1.3 }),
    }),
  }),
]);

export const SOCKETS = Object.freeze([
  Object.freeze({
    socketId: 'head',
    parentBoneId: 'head',
    position: Object.freeze({ x: 0, y: 0.72, z: 0.54 }),
    rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
  }),
  SADDLE_SOCKET,
]);

export const ASSET_ENTRY = buildFrontierMountEntry({
  id: ASSET_ID,
  name: '幽邃紫晶丝行龙',
  nameEn: 'Drow Cavern Silkloper Strider',
  lore: '卓尔氏族在幽邃地窟驯养的迅捷骑乘地行龙，覆以黑曜紫晶细鳞，配以银紫织锦高背鞍衣与皮革缰具，额间悬嵌散发幽紫微光的引路晶灯。',
  biomeId: BIOME_ID,
  polityId: POLITY_ID,
  belt: BELT_ID,
  subBiomes: ['deepwell_underdark', 'underdark_fungal_grotto', 'underdark_chasm_road'],
  tier: 4,
  rarityTier: 4,
  sizeTier: 'underdark_exotic_mount',
  voxelSizeMeters: VS,
  bounds: DEFAULT_BOUNDS,
  colliders: COLLIDERS,
  sharedMaterialKeys: ['scale', 'silk', 'fur', 'brass', 'emissive_rune'],
  declaredPrimitives: 118,
  declaredVertices: 5900,
  declaredDrawCalls: 3,
  tags: ['fauna', 'mount', 'silkloper', 'underdark', 'drow', 'deepwell_underdark', 'drow_underdark_clans'],
  combatStats: {
    level: 7,
    maxHp: 152,
    ac: 17,
    speed: 20.5,
    abilities: { STR: 16, DEX: 20, CON: 15, INT: 6, WIS: 14, CHA: 11 },
    actions: ['chasm_pounce', 'tail_lash'],
    xpReward: 640,
  },
  saddleSocket: SADDLE_SOCKET,
  sockets: SOCKETS,
  motionProfile: MOTION_PROFILE,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 2, eyeHeightV: 2, lashHex: '#35254d', eyelidHex: '#231b30' },
    mouth: { bone: 'head', lipHex: '#3b324a', backingHex: '#15101f' },
    overlays: { eyeGlow01: 0.72, eyeGlowHex: '#b75eff' },
  },
  speciesTaxonomy: SPECIES_TAXONOMY,
  variantMatrix: VARIANT_MATRIX,
  traversalSpecialty: 'chasm_silk_striding',
  discoveryMetaCfg: {
    rewardCategory: 'signature_appearance',
    climateTags: ['subterranean', 'underdark', 'bioluminescent'],
    sourceEventTags: ['frontier_mount', 'drow_underdark_stables'],
  },
  iconRecipeCfg: { azimuthDeg: 38, elevationDeg: 18, primary: 'scale', secondary: 'silk', fixed: 'emissive_rune' },
  extraMeta: { heightMeters: 2.34, bodyLengthMeters: 3.18 },
  liveRigDrawCalls: 14,
  buildVisual: buildDrowCavernSilkloperStriderVisual,
});

export default ASSET_ENTRY;
