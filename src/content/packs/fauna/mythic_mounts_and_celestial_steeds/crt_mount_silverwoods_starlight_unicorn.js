/**
 * @file src/content/packs/fauna/mythic_mounts_and_celestial_steeds/crt_mount_silverwoods_starlight_unicorn.js
 * Silverwoods Starlight Unicorn (`crt_mount_silverwoods_starlight_unicorn`).
 * Biome: `whispering_forest` | Polity: `concord_emerald_bough` (`vs = 0.030m`).
 *
 * Legendary celestial unicorn charger (7 solid bones, 14 live drawCalls):
 * - Graceful pearl-ivory equine musculature (`fur`) with emerald-velvet embroidered
 *   starlight caparison cloth (`fabric`), sculpted silver-platinum & pale-gold
 *   pommel/cantle rims, breastplate medallion, and stirrups (`brass`), plus luminous
 *   starlight flank star emblems (`emissive_rune`).
 * - Proud arched neck with flowing braided silver-cyan mane & forelock (`fur`),
 *   spiraling golden-and-starlight forehead horn (`emissive_rune` + `brass` tiara),
 *   royal bridle (`brass`), and symmetric even-aligned luminous sapphire eyes (`eye_cornea`).
 * - Sweeping silver-cyan braided tail woven with luminous starlight ribbons (`fur`,
 *   `emissive_rune`), and slender feathered legs with gleaming pearl-silver shod hooves at y = 0..1.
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

export const ASSET_ID = 'crt_mount_silverwoods_starlight_unicorn';
export const BIOME_ID = 'whispering_forest';
export const POLITY_ID = 'concord_emerald_bough';
const VS = 0.03;

const MATERIAL_KEYS = Object.freeze(['fur', 'fabric', 'brass', 'emissive_rune', 'eye_luminous']);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'equid_celestial_unicorn',
  archetype: 'ungulate_quadruped',
  intelligenceTier: 'Medium',
  dignityTier: 'MythicCelestialMount',
});

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'HorizontalRect',
  nocturnalDilate: false,
  nightGlow: 0.45,
  moodTint: Object.freeze([0.28, 0.62, 1.0]),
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
    irisHex: '#3b8cff',
    eyelidHex: '#d9d6cf',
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
    irisHex: '#3b8cff',
    eyelidHex: '#d9d6cf',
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
  strideHz: 1.62,
  sway: 0.022,
  lateral: 0.012,
  counter: 0.036,
  tailLag: 0.72,
  crestLag: 0.22,
  breathHz: 0.38,
  breath: 0.008,
  curiosity: 0.26,
  windup: 0.34,
  strike: 0.16,
  recovery: 0.4,
});

const UNICORN_LIMITS = Object.freeze({
  torso: jointLimits('torso', true, { rx: [-0.2, 0.2], ry: [-0.22, 0.22], rz: [-0.12, 0.12], bend: 0.28 }),
  head: jointLimits('head', false, { rx: [-0.42, 0.58], ry: [-0.48, 0.48], rz: [-0.22, 0.22], bend: 0.78 }),
  tail: jointLimits('tail', false, { rx: [-0.36, 0.4], ry: [-0.48, 0.48], rz: [-0.26, 0.26], bend: 0.58 }),
});

export const SADDLE_SOCKET = createBoneAlignedSaddleSocket(
  'torso',
  [0, 14 * VS, 1 * VS],
  Number((49 * VS).toFixed(4)),
  'Emerald-velvet starlight saddle seat cradled between silver-gold pommel and high crescent cantle.',
);

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    id: 'unicorn_starlight_emerald',
    look: Object.freeze({ form: 'starlight_emerald', biome: BIOME_ID }),
    summaryZh: '银林星辉独角兽：珠光象牙骏躯、银青编结长鬃、翡翠天鹅绒星纹鞍披与金辉螺旋圣角',
  }),
  Object.freeze({
    id: 'unicorn_moonveil_astral',
    look: Object.freeze({ form: 'moonveil_astral', biome: 'ancient_silverwood_glade' }),
    summaryZh: '月纱星穹独角兽：霜银珍珠毛色、淡紫蔚蓝流光鬃尾、深靛星幕鞍衣与蛋白石金角',
  }),
]);

const P_EMERALD = Object.freeze({
  coatDark: paint('fur', 0xbdb9b0, { variance: 0.03 }),
  coatMid: paint('fur', 0xe6e2d8, { variance: 0.03 }),
  coatLight: paint('fur', 0xf5f3ed, { variance: 0.02 }),
  coatSock: paint('fur', 0xc9d4db, { variance: 0.03 }),
  maneMain: paint('fur', 0xaed4e6, { variance: 0.04 }),
  maneLight: paint('fur', 0xdbf0f7, { variance: 0.03 }),
  maneDeep: paint('fur', 0x6f9db8, { variance: 0.04 }),
  saddleSeat: paint('fur', 0x1e4d38, { variance: 0.04 }),
  leatherStrap: paint('fur', 0x695a46, { variance: 0.04 }),
  clothMain: paint('silk', 0x165c42, { variance: 0.04 }),
  clothDeep: paint('silk', 0x0c3828, { variance: 0.04 }),
  clothBright: paint('silk', 0x26825e, { variance: 0.04 }),
  clothSilver: 0xdbe3eb,
  silverDark: paint('metal', 0x8d99a8, { variance: 0.03 }),
  silverMid: paint('metal', 0xc8d2de, { variance: 0.03 }),
  silverLight: paint('metal', 0xedf2f7, { variance: 0.02 }),
  goldMid: paint('metal', 0xe0bd53, { variance: 0.03 }),
  goldLight: paint('metal', 0xf7de82, { variance: 0.02 }),
  hornGold: 0xf0c954,
  hornGoldBright: 0xffe896,
  starCyan: 0x8ae8ff,
  starWhite: 0xeefbff,
  starDeep: 0x4fb8e8,
  hoofWall: 0xc2cbd4,
  hoofCoronet: 0xe8d089,
  hoofShoe: 0xedf2f7,
  eyeIris: 0x3b8cff,
  eyePupil: 0x0b1838,
  eyeGlint: 0xeef7ff,
});

const P_MOONVEIL = Object.freeze({
  ...P_EMERALD,
  coatDark: paint('fur', 0xa8b0bd, { variance: 0.03 }),
  coatMid: paint('fur', 0xd6dce6, { variance: 0.03 }),
  coatLight: paint('fur', 0xedf1f7, { variance: 0.02 }),
  maneMain: paint('fur', 0x9aa8e8, { variance: 0.04 }),
  maneLight: paint('fur', 0xd5ddfa, { variance: 0.03 }),
  maneDeep: paint('fur', 0x6270b8, { variance: 0.04 }),
  saddleSeat: paint('fur', 0x262e63, { variance: 0.04 }),
  clothMain: paint('silk', 0x1d2b66, { variance: 0.04 }),
  clothDeep: paint('silk', 0x101842, { variance: 0.04 }),
  clothBright: paint('silk', 0x314594, { variance: 0.04 }),
  starCyan: 0xb6a6ff,
  starWhite: 0xf7f2ff,
  starDeep: 0x7668d6,
});

function buildUnicornProfile() {
  return anatomicalProfile([
    { z: -24, cy: 35.5, rx: 4.8, ryTop: 6.0, ryBot: 5.2, station: ANATOMY_STATIONS.muscular_croup },
    { z: -15, cy: 36.0, rx: 8.6, ryTop: 9.8, ryBot: 8.0, station: ANATOMY_STATIONS.muscular_croup },
    { z: -5, cy: 34.8, rx: 7.8, ryTop: 9.2, ryBot: 7.4, station: ANATOMY_STATIONS.tucked_flank },
    { z: 6, cy: 35.2, rx: 8.6, ryTop: 10.0, ryBot: 9.2, station: ANATOMY_STATIONS.deep_ribcage },
    { z: 16, cy: 36.6, rx: 9.2, ryTop: 11.0, ryBot: 9.8, station: ANATOMY_STATIONS.withers_crest },
    { z: 22, cy: 36.8, rx: 6.4, ryTop: 8.0, ryBot: 7.8, station: ANATOMY_STATIONS.chest_keel },
  ]);
}

function drawCelestialHoof(point, xStart, zCenter, pal) {
  // Grounded 2-vox silver-shod pearl hooves at y = 0..1 with graceful fetlock feathering above
  for (let y = 0; y <= 6; y += 1) {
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
          point(x, y, z, isRim ? pal.hoofShoe : pal.hoofWall, 'fur');
        } else if (y === 1) {
          point(x, y, z, dz >= 2 ? pal.hoofShoe : pal.hoofWall, 'fur');
        } else if (y <= 3) {
          point(x, y, z, pal.hoofWall, 'fur');
        } else if (y === 4) {
          point(x, y, z, pal.hoofCoronet, 'fur');
        } else {
          point(x, y, z, dz < 0 ? pal.maneLight : pal.coatSock, 'fur');
        }
      }
    }
  }
}

export function buildSilverwoodsStarlightUnicornVisual(ctx = {}) {
  const form = ctx.look?.form || 'starlight_emerald';
  const pal = form === 'moonveil_astral' ? P_MOONVEIL : P_EMERALD;
  const profile = buildUnicornProfile();

  return buildMythicMountRig({
    id: ASSET_ID,
    voxelSizeMeters: VS,
    archetype: 'quadruped',
    ctx,
    motionProfile: MOTION_PROFILE,
    availableActions: AVAILABLE_ACTIONS,
    limits: UNICORN_LIMITS,
    materialKeys: MATERIAL_KEYS,
    saddleSocket: SADDLE_SOCKET,
    eyeSockets: EYE_SOCKETS,
    speciesTaxonomy: SPECIES_TAXONOMY,
    sculpt(part) {
      // 1. Torso: pearl-ivory coat + emerald saddle seat ('fur'), emerald velvet embroidered
      //    caparison ('fabric'), silver-platinum/gold trim & stirrups ('brass'), starlight emblems ('emissive_rune') = 4 draws
      part('torso', 'root', [0, 34, 0], [-14, 16, -28], [14, 56, 28], 'fur', ({ loft, symPoint, bridge, ring }) => {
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

        // Emerald-velvet celestial caparison draped over croup & barrel (2 vox thick for LOD1)
        for (let z = -22; z <= 16; z += 1) {
          const sec = profile(z);
          for (let px = 0; px <= 10; px += 1) {
            const u = (px + 0.5) / (sec.rx + 1.2);
            if (u > 1.04) continue;
            const archY = Math.round(sec.cy + (sec.ryTop + 1.2) * Math.sqrt(Math.max(0.06, 1 - u * u * 0.8)));
            const isHem = z <= -21 || z >= 15;
            const col = isHem ? pal.clothSilver : ((z + px) % 6 === 0 ? pal.clothBright : pal.clothMain);
            symPoint(px, archY, z, col, 'fabric');
            symPoint(px, archY - 1, z, pal.clothDeep, 'fabric');
          }
          const skirtTop = Math.round(sec.cy + 4);
          const skirtBot = Math.round(sec.cy - sec.ryBot - 1 + (z > 3 && z < 11 ? 3 : 0));
          const xOuter = Math.round(sec.rx + 1);
          for (let y = skirtTop; y >= skirtBot; y -= 1) {
            const isEdge = y <= skirtBot + 1 || z <= -21 || z >= 15;
            const isSilverVine = Math.abs(Math.sin(z * 0.45 + y * 0.38)) > 0.86;
            const col = isEdge ? pal.clothSilver : (isSilverVine ? pal.clothBright : pal.clothMain);
            symPoint(xOuter, y, z, col, 'fabric');
            symPoint(xOuter - 1, y, z, pal.clothDeep, 'fabric');
          }
        }

        // Luminous embroidered 4-point starlight motifs flanking caparison hindquarters & shoulders
        for (const [cz, cy] of [[-12, 34], [10, 35]]) {
          for (let dy = -3; dy <= 3; dy += 1) {
            for (let dz = -3; dz <= 3; dz += 1) {
              const isAxis = (dy === 0 && Math.abs(dz) <= 3) || (dz === 0 && Math.abs(dy) <= 3);
              const isCore = Math.abs(dy) <= 1 && Math.abs(dz) <= 1;
              if (isCore || isAxis) {
                const col = isCore ? pal.starWhite : pal.starCyan;
                symPoint(10, cy + dy, cz + dz, col, 'emissive_rune');
                symPoint(11, cy + dy, cz + dz, isCore ? pal.starCyan : pal.starDeep, 'emissive_rune');
              }
            }
          }
        }

        // Front silver-trimmed velvet breast apron & sculpted starlight breast-collar medallion
        for (let y = 27; y <= 40; y += 1) {
          const hw = Math.round(4 + (y - 27) * 0.22);
          for (let px = 0; px <= hw; px += 1) {
            const zOut = Math.round(23.5 - (px * px) / 14);
            const isBorder = y <= 28 || px === hw;
            symPoint(px, y, zOut, isBorder ? pal.clothSilver : pal.clothMain, 'fabric');
            symPoint(px, y, zOut - 1, pal.clothDeep, 'fabric');
          }
        }
        // Silver-platinum pectoral collar shield with glowing starlight core
        for (let dy = -3; dy <= 3; dy += 1) {
          for (let px = 0; px <= 3; px += 1) {
            const d = Math.hypot(px, dy);
            if (d <= 3.1) {
              symPoint(px, 38 + dy, 25, d <= 1.5 ? pal.starWhite : pal.silverLight, d <= 1.5 ? 'emissive_rune' : 'brass');
              symPoint(px, 38 + dy, 24, d <= 1.5 ? pal.starCyan : pal.silverMid, d <= 1.5 ? 'emissive_rune' : 'brass');
            }
          }
        }
        // Silver pectoral harness straps hugging tapered shoulder contour cleanly back to saddle
        for (let z = 11; z <= 23; z += 1) {
          const sec = profile(z);
          const hx = Math.min(10, Math.round(sec.rx + 0.4));
          symPoint(hx, 41, z, z % 3 === 0 ? pal.goldLight : pal.silverLight, 'brass');
          symPoint(hx - 1, 41, z, pal.silverMid, 'brass');
          symPoint(hx, 40, z, pal.silverDark, 'brass');
        }

        // Sculpted emerald-velvet saddle seat pad ('fur' for plush saddle leather feel)
        // Top surface sits cleanly at y = 48 across z = -5..7, px = 0..5 -> matches SADDLE_SOCKET
        for (let z = -5; z <= 7; z += 1) {
          for (let px = 0; px <= 5; px += 1) {
            const seatY = 48 + Math.round((px * px) / 28);
            symPoint(px, seatY - 1, z, pal.leatherStrap, 'fur');
            symPoint(px, seatY, z, px <= 4 ? pal.saddleSeat : pal.leatherStrap, 'fur');
          }
        }
        // High ornate silver-and-gold celestial pommel (z = 7..8) & crescent cantle (z = -7..-6)
        for (let px = 0; px <= 6; px += 1) {
          const arcH = Math.round(53 - (px * px) / 14);
          for (let y = 47; y <= arcH; y += 1) {
            const isRim = y === arcH || px === 6;
            const mat = isRim ? 'brass' : 'fabric';
            symPoint(px, y, 8, isRim ? pal.goldLight : pal.clothBright, mat);
            symPoint(px, y, 7, isRim ? pal.silverLight : pal.clothDeep, mat);
            symPoint(px, y, -6, isRim ? pal.goldLight : pal.clothBright, mat);
            symPoint(px, y, -7, isRim ? pal.silverLight : pal.clothDeep, mat);
          }
        }
        // Starlight jewel finials atop pommel and cantle
        symPoint(0, 54, 8, pal.starWhite, 'emissive_rune');
        symPoint(0, 54, 7, pal.starCyan, 'emissive_rune');
        symPoint(0, 54, -6, pal.starWhite, 'emissive_rune');
        symPoint(0, 54, -7, pal.starCyan, 'emissive_rune');

        // Silver-platinum crupper band arching across hindquarters
        for (let px = 0; px <= 8; px += 1) {
          const yArc = Math.round(45.5 - (px * px) / 18);
          symPoint(px, yArc, -19, pal.silverLight, 'brass');
          symPoint(px, yArc, -20, pal.silverMid, 'brass');
          symPoint(px, yArc - 1, -19, pal.silverDark, 'brass');
        }
        symPoint(0, 46, -19, pal.goldLight, 'brass');

        // Girth belt + flush leather stirrup straps + ornate silver stirrups
        for (const gz of [1, 3]) {
          ring(profile(gz), gz, 0.9, 'fabric', () => pal.clothDeep);
        }
        for (let y = 46; y >= 31; y -= 1) {
          symPoint(9, y, 2, pal.leatherStrap, 'fur');
          if (y <= 41) symPoint(10, y, 2, pal.silverMid, 'brass');
        }
        for (let z = 0; z <= 4; z += 1) {
          symPoint(10, 28, z, pal.silverLight, 'brass');
          symPoint(10, 29, z, pal.goldLight, 'brass');
          symPoint(11, 28, z, pal.silverMid, 'brass');
          if (z === 0 || z === 4) {
            for (let y = 29; y <= 32; y += 1) {
              symPoint(10, y, z, pal.silverDark, 'brass');
              symPoint(11, y, z, pal.silverLight, 'brass');
            }
          }
        }
        bridge(-11, 32, 2, -11, 32, 0, 'brass', pal.silverLight, 1);
        bridge(10, 32, 2, 10, 32, 0, 'brass', pal.silverLight, 1);
        bridge(-11, 32, 2, -11, 32, 4, 'brass', pal.silverLight, 1);
        bridge(10, 32, 2, 10, 32, 4, 'brass', pal.silverLight, 1);
      });

      // 2. Arched neck + noble skull + silver-cyan braided mane + spiraling golden-starlight horn
      //    + silver bridle + symmetric sapphire eyes = 4 draws
      part('head', 'torso', [0, 38, 17], [-10, 32, 8], [10, 82, 48], 'fur', ({ sweep, symPoint, symEyes, bridge, rod, point }) => {
        // Graceful long arched celestial neck
        sweep(
          [
            { x: 0, y: 38, z: 16, rx: 5.8, ry: 6.8 },
            { x: 0, y: 46, z: 19, rx: 4.8, ry: 6.2 },
            { x: 0, y: 54, z: 24, rx: 4.1, ry: 5.4 },
            { x: 0, y: 59, z: 28.5, rx: 3.9, ry: 4.6 },
          ],
          (x, y, z) => ({
            color: y >= 51 ? pal.coatLight(x, y, z) : pal.coatMid(x, y, z),
            mat: 'fur',
          }),
          { capStart: true, capEnd: true },
        );

        // Flowing braided silver-cyan mane crest sweeping lushly down the arched nape (thick 3-4 vox for LOD1)
        for (let i = 0; i <= 20; i += 1) {
          const t = i / 20;
          const yM = Math.round(40 + t * 22);
          const zM = Math.round(13 + t * 14);
          const wave = Math.sin(t * Math.PI * 5);
          symPoint(0, yM, zM, i % 5 === 0 ? pal.goldLight : pal.maneLight, i % 5 === 0 ? 'brass' : 'fur');
          symPoint(0, yM, zM + 1, pal.maneMain, 'fur');
          symPoint(1, yM, zM + 1, wave > 0 ? pal.maneLight : pal.maneMain, 'fur');
          symPoint(1, yM, zM, pal.maneMain, 'fur');
          symPoint(0, yM, zM - 1, i % 3 === 0 ? pal.maneLight : pal.maneDeep, 'fur');
          symPoint(1, yM, zM - 1, pal.maneDeep, 'fur');
          symPoint(0, yM, zM - 2, i % 4 === 0 ? pal.maneLight : pal.maneMain, 'fur');
          if (i % 6 === 2) {
            symPoint(1, yM, zM - 2, pal.starCyan, 'emissive_rune');
          }
        }

        // Refined sculpted Arabian-inspired unicorn head & tapered muzzle
        sweep(
          [
            { x: 0, y: 58.0, z: 27.5, rx: 4.2, ry: 4.6 },
            { x: 0, y: 54.0, z: 32.5, rx: 3.4, ry: 3.9 },
            { x: 0, y: 49.2, z: 38.0, rx: 2.6, ry: 3.1 },
            { x: 0, y: 46.5, z: 42.2, rx: 2.2, ry: 2.4 },
          ],
          (x, y, z) => ({
            color: z >= 39 ? pal.coatLight(x, y, z) : pal.coatMid(x, y, z),
            mat: 'fur',
          }),
          { capStart: true, capEnd: true },
        );
        // Sculpted delicate nostrils & chin contour
        symPoint(1, 46, 44, pal.coatDark, 'fur');
        symPoint(0, 44, 42, pal.coatDark, 'fur');

        // Alert swept-forward pearl unicorn ears with silver-cyan inner fluff
        for (const s of [-1, 1]) {
          const ex = s < 0 ? -3 : 2;
          bridge(ex, 61, 28, s < 0 ? -5 : 4, 68, 29, 'fur', () => pal.coatMid, 1);
          point(s < 0 ? -4 : 3, 64, 28, pal.maneLight, 'fur');
          point(s < 0 ? -4 : 3, 65, 28, pal.maneMain, 'fur');
        }

        // Royal silver-gold brow tiara & horn socket mount cradling forehead base
        for (let px = 0; px <= 3; px += 1) {
          symPoint(px, 60, 31, px <= 1 ? pal.goldLight : pal.silverLight, 'brass');
          symPoint(px, 61, 31, px === 0 ? pal.goldLight : pal.silverMid, 'brass');
          symPoint(px, 60, 30, pal.silverDark, 'brass');
        }
        symPoint(0, 62, 32, pal.goldLight, 'brass');
        symPoint(1, 62, 32, pal.goldMid, 'brass');
        symPoint(0, 61, 32, pal.goldLight, 'brass');
        // Swept forelock curl draping cleanly behind the horn base
        bridge(-1, 62, 29, -2, 59, 32, 'fur', pal.maneLight, 1);
        bridge(0, 62, 29, 1, 59, 32, 'fur', pal.maneLight, 1);

        // ICONIC SPIRALING GOLDEN-AND-STARLIGHT UNICORN HORN (`emissive_rune`, 2+ vox thick!)
        // Helical polar phase wraps golden spiral flutes around luminous starlight core
        rod(
          [
            [-0.5, 61.0, 30.5, 2.2],
            [-0.5, 65.5, 33.8, 1.9],
            [-0.5, 70.0, 36.8, 1.65],
            [-0.5, 74.0, 39.2, 1.45],
            [-0.5, 77.5, 41.2, 1.25],
          ],
          (x, y, z, _nx, _ny, _nz, t) => {
            const ang = Math.atan2(y - (61.5 + t * 16.5), x - -0.5);
            const helix = Math.sin(t * Math.PI * 10 + ang * 2);
            if (t > 0.84) return { color: pal.starWhite, mat: 'emissive_rune' };
            if (helix > 0.15) return { color: t > 0.5 ? pal.hornGoldBright : pal.hornGold, mat: 'emissive_rune' };
            return { color: helix < -0.35 ? pal.starWhite : pal.starCyan, mat: 'emissive_rune' };
          },
          'emissive_rune',
        );

        // Delicate silver royal bridle noseband, cheek straps & bit rings
        for (let y = 47; y <= 53; y += 1) {
          symPoint(3, y, 36, y % 2 === 0 ? pal.silverLight : pal.silverMid, 'brass');
        }
        for (let px = 0; px <= 2; px += 1) {
          symPoint(px, 50, 40, px === 0 ? pal.goldLight : pal.silverLight, 'brass');
          symPoint(px, 49, 41, pal.silverMid, 'brass');
        }
        symPoint(3, 47, 40, pal.goldLight, 'brass');
        symPoint(2, 47, 40, pal.silverLight, 'brass');
        symPoint(1, 47, 40, pal.silverMid, 'brass');
        bridge(-4, 47, 39, -4, 51, 36, 'brass', pal.silverMid, 1);
        bridge(3, 47, 39, 3, 51, 36, 'brass', pal.silverMid, 1);

        // Solid dark-pearl socket backing strictly behind even-aligned sapphire eyes (R = 4..5, L = -6..-5)
        for (let y = 54; y <= 55; y += 1) {
          symPoint(3, y, 30, pal.coatDark, 'fur');
          symPoint(4, y, 29, pal.coatDark, 'fur');
          symPoint(5, y, 29, pal.coatDark, 'fur');
        }
        symEyes(4, 54, 30, pal.eyeIris, pal.eyeGlint, pal.eyePupil, 'eye_luminous');
      });

      // 3. Sweeping silver-cyan celestial braided tail woven with glowing starlight ribbon ('fur', 'emissive_rune', 2 draws)
      part('tail', 'torso', [0, 38, -22], [-6, 12, -40], [6, 42, -20], 'fur', ({ sweep, point }) => {
        sweep(
          [
            { x: 0, y: 38, z: -21, rx: 2.5, ry: 2.5 },
            { x: 0, y: 34, z: -27.5, rx: 3.1, ry: 3.0 },
            { x: 0, y: 25, z: -32.5, rx: 3.2, ry: 3.0 },
            { x: 0, y: 17, z: -34.0, rx: 2.4, ry: 2.4 },
            { x: 0, y: 14, z: -32.5, rx: 1.5, ry: 1.6 },
          ],
          (x, y, z) => {
            const isRibbon = (y % 4 === 0 && Math.abs(x + 0.5) <= 1.2 && z <= -27) || (y <= 18 && Math.abs(x + 0.5) <= 1.4);
            if (isRibbon) {
              return { color: y <= 17 ? pal.starWhite : pal.starCyan, mat: 'emissive_rune' };
            }
            return {
              color: hash3(x, y, z) > 0.45 ? pal.maneLight(x, y, z) : pal.maneMain(x, y, z),
              mat: 'fur',
            };
          },
          { capStart: true, capEnd: true },
        );
        // Starlight tail clasp bead anchored solidly at root dock
        point(-1, 36, -24, pal.hornGoldBright, 'emissive_rune');
        point(0, 36, -24, pal.hornGoldBright, 'emissive_rune');
      });

      // 4-7. Slender mirror-symmetric celestial legs with silver-cyan fetlock feathering & pearl shod hooves (4 draws)
      for (const s of [-1, 1]) {
        const side = s < 0 ? 'L' : 'R';
        for (const [front, zBase] of [[true, 16], [false, -18]]) {
          const tag = (front ? 'F' : 'B') + side;
          const xStart = s < 0 ? -12 : 6;
          const xCenter = xStart + 2.5;
          const pivotX = s < 0 ? -9 : 8;
          const xLo = s < 0 ? -14 : 4;
          const xHi = s < 0 ? -4 : 14;
          part(`leg_${tag}`, 'torso', [pivotX, 30, zBase], [xLo, 0, zBase - 8], [xHi, 38, zBase + 8], 'fur', ({ limb, point }) => {
            limb(
              [
                { x: xCenter, y: 34, z: zBase, rxLat: 3.0, rxMed: 3.4, rFront: 4.0, rBack: 4.3 },
                { x: xCenter, y: 21, z: zBase + (front ? 0.5 : -2.0), rxLat: 2.7, rxMed: 2.6, rFront: 2.9, rBack: 3.1 },
                { x: xCenter, y: 12, z: zBase + (front ? 0.0 : -1.5), rxLat: 2.2, rxMed: 2.2, rFront: 2.4, rBack: 2.6 },
                { x: xCenter, y: 4, z: zBase, rxLat: 2.3, rxMed: 2.3, rFront: 2.4, rBack: 2.5 },
              ],
              (x, y, z) => {
                if (y >= 6 && y <= 11 && z < zBase - 1) return { color: pal.maneLight(x, y, z), mat: 'fur' };
                if (y >= 12 && y <= 15) return { color: y === 15 || y === 12 ? pal.hoofCoronet : pal.clothMain(x, y, z), mat: 'fur' };
                if (y < 12) return { color: pal.coatSock(x, y, z), mat: 'fur' };
                return { color: pal.coatMid(x, y, z), mat: 'fur' };
              },
              { sideSign: s, capStart: true, capEnd: true },
            );
            drawCelestialHoof(point, xStart, zBase, pal);
          });
        }
      }
    },
  });
}

export function build(ctx = {}) {
  return buildSilverwoodsStarlightUnicornVisual(ctx);
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.36, y: 0, z: -1.215 }),
  max: Object.freeze({ x: 0.36, y: 2.37, z: 1.215 }),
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
      min: Object.freeze({ x: -0.45, y: 0, z: -0.96 }),
      max: Object.freeze({ x: 0.45, y: 1.9, z: 1.35 }),
    }),
  }),
]);

export const SOCKETS = Object.freeze([
  Object.freeze({
    socketId: 'head',
    parentBoneId: 'head',
    position: Object.freeze({ x: 0, y: 0.48, z: 0.72 }),
    rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
  }),
  SADDLE_SOCKET,
]);

export const ASSET_ENTRY = buildMythicMountEntry({
  id: ASSET_ID,
  name: '银林星辉独角兽',
  nameEn: 'Silverwoods Starlight Unicorn',
  lore: '隐现于银林古道与月泉林间的传奇天界独角兽，通体珠光象牙毛色，额生鎏金星辉螺旋圣角，披挂翡翠天鹅绒星纹鞍衣，蓝宝石双眸映照林间星辰。',
  biomeId: BIOME_ID,
  polityId: POLITY_ID,
  subBiomes: ['whispering_forest', 'ancient_silverwood_glade'],
  tier: 4,
  sizeTier: 'mythic_celestial_mount',
  voxelSizeMeters: VS,
  bounds: DEFAULT_BOUNDS,
  colliders: COLLIDERS,
  sharedMaterialKeys: ['fur', 'fabric', 'brass', 'emissive_rune', 'eye_luminous'],
  declaredPrimitives: 118,
  declaredVertices: 5900,
  declaredDrawCalls: 3,
  tags: ['fauna', 'mount', 'unicorn', 'celestial', 'legendary', 'whispering_forest', 'concord_emerald_bough'],
  combatStats: {
    level: 8,
    maxHp: 168,
    ac: 18,
    speed: 19.5,
    abilities: { STR: 18, DEX: 18, CON: 17, INT: 8, WIS: 16, CHA: 18 },
    actions: ['starlight_charge', 'horn_lance'],
    xpReward: 720,
  },
  saddleSocket: SADDLE_SOCKET,
  sockets: SOCKETS,
  motionProfile: MOTION_PROFILE,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 2, eyeHeightV: 2, lashHex: '#4f5d6b', eyelidHex: '#d9d6cf' },
    mouth: { bone: 'head', lipHex: '#8d8b84', backingHex: '#2b2a28' },
    overlays: { eyeGlow01: 0.45, eyeGlowHex: '#63a8ff' },
  },
  speciesTaxonomy: SPECIES_TAXONOMY,
  variantMatrix: VARIANT_MATRIX,
  discoveryMetaCfg: {
    rarityTier: 4,
    rewardCategory: 'signature_appearance',
    climateTags: ['temperate', 'arcane', 'celestial'],
    sourceEventTags: ['endgame_mount', 'silverwoods_starlight_shrine'],
  },
  iconRecipeCfg: { azimuthDeg: 38, elevationDeg: 18, primary: 'fur', secondary: 'fabric', fixed: 'emissive_rune' },
  extraMeta: { heightMeters: 2.4, bodyLengthMeters: 2.58 },
  liveRigDrawCalls: 14,
  buildVisual: buildSilverwoodsStarlightUnicornVisual,
});

export default ASSET_ENTRY;
