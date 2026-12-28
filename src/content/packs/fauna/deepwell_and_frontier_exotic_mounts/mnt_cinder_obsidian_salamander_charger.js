/**
 * @file src/content/packs/fauna/deepwell_and_frontier_exotic_mounts/mnt_cinder_obsidian_salamander_charger.js
 * Cinder Obsidian Salamander Charger (`mnt_cinder_obsidian_salamander_charger`).
 * Sub-biome: `volcanic_ashfall` | Polity: `cinder_abyss` (`vs = 0.030m`).
 *
 * Heavy low-slung armored basalt-and-ember salamander steed (7 solid bones, 14 live drawCalls):
 * - Broad armored obsidian-basalt osteoderm barrel (`scale`), riveted dark-iron saddle
 *   frame with spiked pommel & cantle (`iron`), crimson-charcoal padded seat & girth (`fur`),
 *   and glowing molten-amber dorsal ridge vents along the spine (`emissive_rune`, strictly
 *   solid luminous vents with zero static fluids).
 * - Flattened armored dragon-salamander skull with flared cheek osteoderms (`scale`), heavy
 *   burnished bronze nose-ring bridle & cheek studs (`brass`), glowing throat & nape ridge
 *   vents (`emissive_rune`), and fierce fiery-gold slit reptilian eyes (`eye_cornea`).
 * - Long heavy articulated plated tail with glowing dorsal vent nodes (`scale`, `emissive_rune`),
 *   and wide splayed muscular clawed volcanic limbs grounded flush at y = 0..1.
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

export const ASSET_ID = 'mnt_cinder_obsidian_salamander_charger';
export const BIOME_ID = 'volcanic_ashfall';
export const POLITY_ID = 'cinder_abyss';
export const BELT_ID = 'volcanic_ashfall';
const VS = 0.03;

const MATERIAL_KEYS = Object.freeze(['scale', 'iron', 'fur', 'brass', 'emissive_rune', 'eye_luminous']);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'drake_volcanic_salamander',
  archetype: 'armored_reptilian_charger',
  intelligenceTier: 'Instinct',
  dignityTier: 'AbyssalSiegeMount',
});

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'VerticalSlit',
  nocturnalDilate: true,
  nightGlow: 0.85,
  moodTint: Object.freeze([1.0, 0.44, 0.12]),
});

// head pivot [0, 24, 17]; big eye R at x=8..9, y=26..27, z=30..33 -> exact L mirror x=-10..-9
export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-10 * VS, 2 * VS, 13 * VS]),
      max: Object.freeze([-8 * VS, 4 * VS, 17 * VS]),
    }),
    center: Object.freeze([-9 * VS, 3 * VS, 15 * VS]),
    facing: Object.freeze([-0.85, 0.0, 0.52]),
    voxelSize: VS,
    pupilShape: 'VerticalSlit',
    irisHex: '#ff8a14',
    eyelidHex: '#241f21',
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([8 * VS, 2 * VS, 13 * VS]),
      max: Object.freeze([10 * VS, 4 * VS, 17 * VS]),
    }),
    center: Object.freeze([9 * VS, 3 * VS, 15 * VS]),
    facing: Object.freeze([0.85, 0.0, 0.52]),
    voxelSize: VS,
    pupilShape: 'VerticalSlit',
    irisHex: '#ff8a14',
    eyelidHex: '#241f21',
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
  anatomicalPreset: 'plantigrade',
  bendSign: -1,
  attackStyle: 'tail_whip',
  intelligenceTier: 'Instinct',
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  idle: 'guard',
  strideHz: 1.44,
  sway: 0.032,
  lateral: 0.022,
  counter: 0.03,
  tailLag: 0.72,
  crestLag: 0.16,
  breathHz: 0.36,
  breath: 0.011,
  curiosity: 0.2,
  windup: 0.38,
  strike: 0.2,
  recovery: 0.42,
});

const SALAMANDER_LIMITS = Object.freeze({
  torso: jointLimits('torso', true, { rx: [-0.16, 0.18], ry: [-0.22, 0.22], rz: [-0.1, 0.1], bend: 0.26 }),
  head: jointLimits('head', false, { rx: [-0.3, 0.34], ry: [-0.42, 0.42], rz: [-0.18, 0.18], bend: 0.56 }),
  tail: jointLimits('tail', false, { rx: [-0.24, 0.26], ry: [-0.52, 0.52], rz: [-0.22, 0.22], bend: 0.58 }),
});

export const SADDLE_SOCKET = createBoneAlignedSaddleSocket(
  'torso',
  [0, 14 * VS, 1 * VS],
  Number((36 * VS).toFixed(4)),
  'Crimson-charcoal padded seat bolted inside a riveted dark-iron volcanic saddle frame.',
);

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    id: 'salamander_basalt_ember',
    look: Object.freeze({ form: 'basalt_ember', biome: BIOME_ID }),
    summaryZh: '熔岩玄武火蜥战兽：低伏玄武岩甲躯配暗铁铆钉鞍架，青铜鼻环缰具与炽橙熔焰背脊裂孔',
  }),
  Object.freeze({
    id: 'salamander_cinder_crimson',
    look: Object.freeze({ form: 'cinder_crimson', biome: 'cinder_charred_thicket' }),
    summaryZh: '灰烬猩焰火蜥战兽：赤烟黑曜骨板，乌钢战鞍配古铜鼻环与赤金炭火背脊气孔',
  }),
]);

const P_BASALT = Object.freeze({
  scaleDark: paint('scale', 0x19181c, { variance: 0.04 }),
  scaleMid: paint('scale', 0x2f2b30, { variance: 0.04 }),
  scaleLight: paint('scale', 0x4f464a, { variance: 0.04 }),
  bellyAsh: paint('scale', 0x5c4f49, { variance: 0.04 }),
  plateEdge: 0x6e5e57,
  clawPale: 0x9c8b7f,
  ironDark: paint('metal', 0x292d36, { variance: 0.04 }),
  ironMid: paint('metal', 0x4a515e, { variance: 0.04 }),
  ironLight: paint('metal', 0x7c8596, { variance: 0.03 }),
  rivetBright: 0xaab3c4,
  bronzeDark: paint('metal', 0x70481e, { variance: 0.04 }),
  bronzeMid: paint('metal', 0xb87b35, { variance: 0.04 }),
  bronzeLight: paint('metal', 0xebb159, { variance: 0.03 }),
  seatLeather: paint('fur', 0x6b201c, { variance: 0.04 }),
  strapLeather: paint('fur', 0x3b1514, { variance: 0.04 }),
  ventCore: 0xfff08a,
  ventMid: 0xff8814,
  ventDeep: 0xc93508,
  eyeIris: 0xff8a14,
  eyePupil: 0x1c0702,
  eyeGlint: 0xfff7c7,
});

const P_CRIMSON = Object.freeze({
  ...P_BASALT,
  scaleDark: paint('scale', 0x1f141c, { variance: 0.04 }),
  scaleMid: paint('scale', 0x3d2430, { variance: 0.04 }),
  scaleLight: paint('scale', 0x633945, { variance: 0.04 }),
  bellyAsh: paint('scale', 0x6e5252, { variance: 0.04 }),
  ironDark: paint('metal', 0x262229, { variance: 0.04 }),
  ironMid: paint('metal', 0x473f4a, { variance: 0.04 }),
  ironLight: paint('metal', 0x786d7d, { variance: 0.03 }),
  ventCore: 0xffd966,
  ventMid: 0xf23d18,
  ventDeep: 0x99120c,
});

function buildSalamanderProfile() {
  return anatomicalProfile([
    { z: -24, cy: 20.5, rx: 7.4, ryTop: 7.2, ryBot: 6.2, station: ANATOMY_STATIONS.muscular_croup },
    { z: -15, cy: 21.5, rx: 11.4, ryTop: 9.2, ryBot: 7.8, station: ANATOMY_STATIONS.muscular_croup },
    { z: -4, cy: 21.8, rx: 11.8, ryTop: 9.6, ryBot: 8.2, station: ANATOMY_STATIONS.deep_ribcage },
    { z: 7, cy: 22.4, rx: 12.6, ryTop: 10.4, ryBot: 8.8, station: ANATOMY_STATIONS.deep_ribcage },
    { z: 16, cy: 23.0, rx: 12.2, ryTop: 10.0, ryBot: 8.6, station: ANATOMY_STATIONS.withers_crest },
    { z: 22, cy: 23.2, rx: 9.2, ryTop: 8.0, ryBot: 7.4, station: ANATOMY_STATIONS.chest_keel },
  ]);
}

function drawClawedFoot(point, xCenter, zCenter, pal) {
  // Grounded 2-vox broad 4-clawed armored salamander foot at y = 0..1
  for (let y = 0; y <= 3; y += 1) {
    for (let dz = -3; dz <= 5; dz += 1) {
      const z = zCenter + dz;
      const maxDz = y <= 1 ? 5 : 2;
      if (dz > maxDz || (y > 1 && dz < -2)) continue;
      for (let dx = -4; dx <= 4; dx += 1) {
        const x = Math.round(xCenter + dx);
        if (y <= 1 && dz >= 3 && Math.abs(dx) % 2 === 1 && Math.abs(dx) < 4) continue;
        if (y <= 1 && dz === -3 && Math.abs(dx) >= 4) continue;
        if (y <= 1) {
          point(x, y, z, dz >= 4 ? pal.clawPale : pal.scaleDark, 'scale');
        } else {
          point(x, y, z, Math.abs(dx) === 4 ? pal.scaleLight : pal.scaleMid, 'scale');
        }
      }
    }
  }
}

export function buildCinderObsidianSalamanderChargerVisual(ctx = {}) {
  const form = ctx.look?.form || 'basalt_ember';
  const pal = form === 'cinder_crimson' ? P_CRIMSON : P_BASALT;
  const profile = buildSalamanderProfile();

  return buildFrontierMountRig({
    id: ASSET_ID,
    voxelSizeMeters: VS,
    archetype: 'quadruped',
    ctx,
    motionProfile: MOTION_PROFILE,
    availableActions: AVAILABLE_ACTIONS,
    limits: SALAMANDER_LIMITS,
    materialKeys: MATERIAL_KEYS,
    saddleSocket: SADDLE_SOCKET,
    eyeSockets: EYE_SOCKETS,
    speciesTaxonomy: SPECIES_TAXONOMY,
    sculpt(part) {
      // 1. Torso: heavy low-slung armored basalt osteoderms ('scale'), riveted dark-iron saddle frame
      //    ('iron'), padded crimson-charcoal seat & girth ('fur'), glowing dorsal ridge vents ('emissive_rune') = 4 draws
      part('torso', 'root', [0, 22, 0], [-18, 8, -28], [17, 45, 25], 'scale', ({ loft, symPoint, symBridge, ring }) => {
        loft(
          profile,
          -23,
          22,
          (x, y, z, v) => {
            if (v < -0.45) return { color: pal.bellyAsh(x, y, z), mat: 'scale' };
            const scute = (Math.floor(z / 4) + Math.floor(Math.abs(x) / 3)) % 2 === 0;
            if (v > 0.35) return { color: scute ? pal.plateEdge : pal.scaleLight(x, y, z), mat: 'scale' };
            return { color: hash3(x, y, z) > 0.55 ? pal.scaleMid(x, y, z) : pal.scaleDark(x, y, z), mat: 'scale' };
          },
          { capStart: true, capEnd: true },
        );

        // Layered overlapping obsidian dorsal armor scutes flanking central molten vent trench
        for (let z = -22; z <= 20; z += 1) {
          const sec = profile(z);
          const yTop = Math.round(sec.cy + sec.ryTop);
          const isVent = Math.abs(z) % 4 < 2;
          if (z < -8 || z > 9) {
            if (isVent) {
              symPoint(0, yTop + 1, z, pal.ventCore, 'emissive_rune');
              symPoint(1, yTop + 1, z, pal.ventMid, 'emissive_rune');
              symPoint(0, yTop, z, pal.ventMid, 'emissive_rune');
              symPoint(2, yTop + 1, z, pal.scaleDark, 'scale');
              symPoint(3, yTop, z, pal.scaleLight, 'scale');
            } else {
              symPoint(0, yTop + 1, z, pal.scaleDark, 'scale');
              symPoint(1, yTop + 1, z, pal.plateEdge, 'scale');
              symPoint(2, yTop + 1, z, pal.scaleDark, 'scale');
            }
          }
          // Lateral flank glowing volcanic seam vents tucked beneath dorsal rib osteoderms
          if (Math.abs(z) % 5 === 0 && z >= -18 && z <= 17) {
            const xFlank = Math.round(sec.rx + 0.5);
            for (let dy = 0; dy <= 1; dy += 1) {
              symPoint(xFlank, Math.round(sec.cy + 1 + dy), z, dy === 0 ? pal.ventCore : pal.ventMid, 'emissive_rune');
              symPoint(xFlank, Math.round(sec.cy + 1 + dy), z + 1, pal.ventDeep, 'emissive_rune');
            }
            // Armored dark basalt ridge hood overhanging each lateral vent
            symPoint(xFlank + 1, Math.round(sec.cy + 3), z, pal.plateEdge, 'scale');
            symPoint(xFlank, Math.round(sec.cy + 3), z, pal.scaleDark, 'scale');
          }
        }

        // RIVETED DARK-IRON SADDLE FRAME (`iron`) + crimson-charcoal leather seat (`fur`)
        // Side armor skirts anchoring saddle solidly into torso barrel
        for (let z = -9; z <= 9; z += 1) {
          const sec = profile(z);
          const xSkirt = Math.round(sec.rx + 0.8);
          for (let y = 26; y <= 33; y += 1) {
            const isRim = y === 33 || y === 26 || z === -9 || z === 9;
            const isRivet = (z % 4 === 0 && y === 31);
            symPoint(xSkirt, y, z, isRivet ? pal.rivetBright : isRim ? pal.ironLight : pal.ironMid, 'iron');
            symPoint(xSkirt - 1, y, z, pal.ironDark, 'iron');
          }
        }
        // Leather padded saddle seat (top surface at y = 35..36 -> matches SADDLE_SOCKET)
        for (let z = -7; z <= 7; z += 1) {
          for (let px = 0; px <= 6; px += 1) {
            symPoint(px, 33, z, pal.strapLeather, 'fur');
            symPoint(px, 34, z, pal.strapLeather, 'fur');
            symPoint(px, 35, z, px <= 5 ? pal.seatLeather : pal.strapLeather, 'fur');
          }
        }
        // Spiked dark-iron pommel guard (z = 7..8, up to y = 42) & towering angled cantle (z = -8..-6, up to y = 43)
        for (let px = 0; px <= 7; px += 1) {
          const pomH = px <= 1 ? 42 : px <= 4 ? 40 : 37;
          const canH = px <= 2 ? 43 : px <= 5 ? 41 : 38;
          for (let y = 29; y <= pomH; y += 1) {
            const isRim = y === pomH || px === 7;
            symPoint(px, y, 8, isRim ? pal.rivetBright : pal.ironLight, 'iron');
            symPoint(px, y, 7, isRim ? pal.ironLight : pal.ironDark, 'iron');
          }
          for (let y = 29; y <= canH; y += 1) {
            const isRim = y === canH || px === 7;
            symPoint(px, y, -7, isRim ? pal.rivetBright : pal.ironLight, 'iron');
            symPoint(px, y, -8, isRim ? pal.ironLight : pal.ironDark, 'iron');
          }
        }
        // Twin corner iron cantle spikes (even-aligned y=42..43) & glowing ember rivet strip behind backrest
        symPoint(3, 42, -7, pal.rivetBright, 'iron');
        symPoint(3, 43, -7, pal.rivetBright, 'iron');
        symPoint(3, 42, -8, pal.ironLight, 'iron');
        symPoint(3, 43, -8, pal.ironLight, 'iron');
        for (let px = 0; px <= 2; px += 1) {
          symPoint(px, 39, -9, pal.ventCore, 'emissive_rune');
          symPoint(px, 38, -9, pal.ventMid, 'emissive_rune');
        }

        // Leather girth belt + iron plate stirrups
        for (const gz of [1, 3]) {
          ring(profile(gz), gz, 0.9, 'fur', () => pal.strapLeather);
        }
        for (let y = 33; y >= 21; y -= 1) {
          symPoint(13, y, 2, pal.strapLeather, 'fur');
        }
        for (let z = 0; z <= 4; z += 1) {
          symPoint(13, 19, z, pal.ironLight, 'iron');
          symPoint(14, 19, z, pal.rivetBright, 'iron');
          if (z === 0 || z === 4) {
            for (let y = 20; y <= 23; y += 1) {
              symPoint(13, y, z, pal.ironDark, 'iron');
              symPoint(14, y, z, pal.ironLight, 'iron');
            }
          }
        }
        symBridge(13, 23, 2, 13, 23, 0, 'iron', pal.ironLight, 1);
        symBridge(13, 23, 2, 13, 23, 4, 'iron', pal.ironLight, 1);
      });

      // 2. Broad flattened basalt neck & skull + flared cheek osteoderms ('scale'), hefty bronze
      //    nose-ring bridle & cheek studs ('brass'), glowing throat/nape ridge vents ('emissive_rune'),
      //    and fierce fiery-gold slit eyes ('eye_cornea') = 4 draws
      part('head', 'torso', [0, 24, 17], [-16, 10, 10], [15, 41, 47], 'scale', ({ sweep, symPoint, symRod, symBigEyes, symBridge }) => {
        // Thick armored basalt neck & collar osteoderms
        sweep(
          [
            { x: 0, y: 24.0, z: 16.0, rx: 8.6, ry: 7.4 },
            { x: 0, y: 25.5, z: 22.0, rx: 8.2, ry: 6.8 },
            { x: 0, y: 25.5, z: 28.0, rx: 8.4, ry: 6.2 },
          ],
          (x, y, z, _u, v) => ({
            color: v < -0.45 ? pal.bellyAsh(x, y, z) : v > 0.35 ? pal.scaleLight(x, y, z) : pal.scaleMid(x, y, z),
            mat: 'scale',
          }),
          { capStart: true, capEnd: true },
        );
        // Glowing molten nape vents running along the neck crest
        for (const nz of [18, 23, 27]) {
          for (let dz = 0; dz <= 1; dz += 1) {
            symPoint(0, 32, nz + dz, pal.ventCore, 'emissive_rune');
            symPoint(1, 32, nz + dz, pal.ventMid, 'emissive_rune');
            symPoint(0, 33, nz + dz, pal.ventMid, 'emissive_rune');
          }
        }
        // Subtle glowing throat furnace vent glow
        for (let px = 0; px <= 2; px += 1) {
          symPoint(px, 19, 25, pal.ventMid, 'emissive_rune');
          symPoint(px, 19, 26, pal.ventDeep, 'emissive_rune');
        }

        // Broad menacing flattened volcanic dragon-salamander skull
        sweep(
          [
            { x: 0, y: 25.5, z: 27.5, rx: 8.8, ry: 5.8 },
            { x: 0, y: 24.5, z: 33.5, rx: 7.6, ry: 4.9 },
            { x: 0, y: 23.2, z: 39.0, rx: 5.6, ry: 3.9 },
            { x: 0, y: 22.2, z: 43.0, rx: 4.2, ry: 3.2 },
          ],
          (x, y, z, _u, v) => ({
            color: v < -0.5 ? pal.bellyAsh(x, y, z) : v > 0.3 ? pal.plateEdge : pal.scaleDark(x, y, z),
            mat: 'scale',
          }),
          { capStart: true, capEnd: true },
        );
        // Prominent jagged armored jaw ridge & flared brow plates (above eyes!)
        for (let z = 30; z <= 35; z += 1) {
          symPoint(7, 29, z, pal.plateEdge, 'scale');
          symPoint(8, 29, z, pal.scaleDark, 'scale');
        }
        // Swept-back flared basalt cheek osteoderm horns
        symRod(
          [
            [6.5, 25.5, 28.0, 2.2],
            [10.2, 27.0, 23.0, 1.85],
            [12.8, 29.5, 17.5, 1.4],
          ],
          (x, y, z, _nx, _ny, _nz, t) => (t > 0.65 ? pal.plateEdge : pal.scaleDark(x, y, z)),
          'scale',
        );
        symRod(
          [
            [4.5, 29.5, 28.5, 1.8],
            [7.5, 33.0, 23.0, 1.5],
            [9.8, 36.2, 18.0, 1.1],
          ],
          (x, y, z, _nx, _ny, _nz, t) => (t > 0.6 ? pal.plateEdge : pal.scaleLight(x, y, z)),
          'scale',
        );

        // HEFTY BURNISHED BRONZE NOSE-RING BRIDLE clamped through the snout tip (`brass`)
        symPoint(3, 23, 42, pal.bronzeLight, 'brass');
        symPoint(4, 23, 42, pal.bronzeMid, 'brass');
        for (let px = 0; px <= 3; px += 1) {
          symPoint(px, 24, 44, pal.bronzeLight, 'brass');
          symPoint(px, 23, 45, pal.bronzeMid, 'brass');
        }
        // Thick dangling circular bronze nose-ring loop clearly visible from front, 3/4 & side!
        const ringPts = [
          [2, 23, 44], [3, 21, 45], [3, 19, 45], [2, 17, 45], [0, 16, 45],
        ];
        for (let i = 0; i < ringPts.length - 1; i += 1) {
          const a = ringPts[i];
          const b = ringPts[i + 1];
          symBridge(a[0], a[1], a[2], b[0], b[1], b[2], 'brass', pal.bronzeLight, 1);
          symBridge(a[0], a[1], a[2] - 1, b[0], b[1], b[2] - 1, 'brass', pal.bronzeMid, 1);
        }
        // Close bottom center between mirrored halves cleanly
        symPoint(0, 16, 45, pal.bronzeLight, 'brass');
        symPoint(0, 16, 44, pal.bronzeMid, 'brass');
        // Heavy riveted bronze bridle rein-bars running back along the cheek plates
        symBridge(4, 23, 42, 8, 23, 33, 'brass', pal.bronzeMid, 1);
        symBridge(8, 23, 33, 9, 24, 24, 'brass', pal.bronzeDark, 1);
        symPoint(8, 23, 33, pal.bronzeLight, 'brass');

        // Dark socket backing strictly behind fiery-gold slit eyes (`R = 8..9, y = 26..27, z = 30..33`)
        for (let y = 26; y <= 27; y += 1) {
          for (let z = 30; z <= 33; z += 1) {
            symPoint(7, y, z, pal.scaleDark, 'scale');
          }
        }
        symBigEyes({
          xEvenPos: 8,
          yEven: 26,
          zEven: 30,
          width: 4,
          height: 2,
          depth: 2,
          irisHex: pal.eyeIris,
          glintHex: pal.eyeGlint,
          pupilHex: pal.eyePupil,
          mat: 'eye_luminous',
        });
      });

      // 3. Long heavy articulated plated salamander tail with glowing dorsal vent nodes (2 draws)
      part('tail', 'torso', [0, 21, -22], [-10, 10, -58], [9, 31, -19], 'scale', ({ sweep, symPoint }) => {
        sweep(
          [
            { x: 0, y: 21.0, z: -20.0, rx: 6.8, ry: 6.2 },
            { x: 0, y: 19.5, z: -30.0, rx: 5.4, ry: 5.0 },
            { x: 0, y: 17.5, z: -40.0, rx: 4.0, ry: 3.8 },
            { x: 0, y: 16.0, z: -49.0, rx: 2.8, ry: 2.6 },
            { x: 0, y: 15.5, z: -56.0, rx: 1.6, ry: 1.6 },
          ],
          (x, y, z, _u, v) => {
            if (v < -0.45) return { color: pal.bellyAsh(x, y, z), mat: 'scale' };
            const ringSeg = Math.abs(Math.round(z)) % 5 === 0;
            return {
              color: ringSeg ? pal.plateEdge : pal.scaleDark(x, y, z),
              mat: 'scale',
            };
          },
          { capStart: true, capEnd: true },
        );

        // Articulated armor osteoderm flanges & glowing dorsal vent nodes along tail spine
        for (const [tz, ty, rx] of [[-24, 27, 6], [-30, 25, 5], [-36, 23, 4], [-42, 21, 3], [-48, 19, 2]]) {
          for (let dz = 0; dz <= 1; dz += 1) {
            symPoint(0, ty, tz + dz, pal.ventCore, 'emissive_rune');
            symPoint(0, ty + 1, tz + dz, pal.ventMid, 'emissive_rune');
            symPoint(1, ty, tz + dz, pal.ventDeep, 'emissive_rune');
          }
          // Lateral armor scute spurs framing each tail segment
          symPoint(rx, ty - 4, tz, pal.plateEdge, 'scale');
          symPoint(rx - 1, ty - 4, tz, pal.scaleDark, 'scale');
        }
      });

      // 4-7. Wide splayed heavy clawed basalt volcanic legs grounded flush at y = 0..1 (4 draws)
      for (const s of [-1, 1]) {
        const side = s < 0 ? 'L' : 'R';
        for (const [front, zBase] of [[true, 15], [false, -17]]) {
          const tag = (front ? 'F' : 'B') + side;
          const xCenter = s < 0 ? -13.5 : 12.5;
          const pivotX = s < 0 ? -11 : 10;
          const xLo = s < 0 ? -18 : 6;
          const xHi = s < 0 ? -7 : 17;
          part(`leg_${tag}`, 'torso', [pivotX, 18, zBase], [xLo, 0, zBase - 7], [xHi, 27, zBase + 6], 'scale', ({ limb, point }) => {
            limb(
              [
                { x: xCenter - s * 1.5, y: 22, z: zBase, rxLat: 3.8, rxMed: 4.2, rFront: 4.6, rBack: 4.8 },
                { x: xCenter + s * 0.8, y: 13, z: zBase + (front ? 0.5 : -1.5), rxLat: 3.6, rxMed: 3.4, rFront: 4.0, rBack: 4.0 },
                { x: xCenter, y: 4, z: zBase, rxLat: 3.2, rxMed: 3.2, rFront: 3.4, rBack: 3.4 },
              ],
              (x, y, z) => {
                if (y >= 12 && y <= 16 && x === Math.round(xCenter + s * 3)) return { color: pal.plateEdge, mat: 'scale' };
                return { color: y > 16 ? pal.scaleLight(x, y, z) : pal.scaleDark(x, y, z), mat: 'scale' };
              },
              { sideSign: s, capStart: true, capEnd: true },
            );
            drawClawedFoot(point, xCenter, zBase, pal);
          });
        }
      }
    },
  });
}

export function build(ctx = {}) {
  return buildCinderObsidianSalamanderChargerVisual(ctx);
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.54, y: 0, z: -1.74 }),
  max: Object.freeze({ x: 0.54, y: 1.32, z: 1.41 }),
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
      min: Object.freeze({ x: -0.58, y: 0, z: -1.4 }),
      max: Object.freeze({ x: 0.58, y: 1.35, z: 1.4 }),
    }),
  }),
]);

export const SOCKETS = Object.freeze([
  Object.freeze({
    socketId: 'head',
    parentBoneId: 'head',
    position: Object.freeze({ x: 0, y: 0.25, z: 0.72 }),
    rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
  }),
  SADDLE_SOCKET,
]);

export const ASSET_ENTRY = buildFrontierMountEntry({
  id: ASSET_ID,
  name: '熔岩玄武火蜥战兽',
  nameEn: 'Cinder Obsidian Salamander Charger',
  lore: '栖行于火山灰烬荒原的重甲玄武火蜥坐骑，背甲裂孔透出炽橙余烬辉光，配备暗铁铆钉鞍架与青铜鼻环缰具，长尾覆盖分节骨板。',
  biomeId: BIOME_ID,
  polityId: POLITY_ID,
  belt: BELT_ID,
  subBiomes: ['volcanic_ashfall', 'cinder_charred_thicket', 'obsidian_altar_camp'],
  tier: 4,
  rarityTier: 4,
  sizeTier: 'volcanic_armored_mount',
  voxelSizeMeters: VS,
  bounds: DEFAULT_BOUNDS,
  colliders: COLLIDERS,
  sharedMaterialKeys: ['scale', 'iron', 'fur', 'brass', 'emissive_rune', 'eye_luminous'],
  declaredPrimitives: 118,
  declaredVertices: 5900,
  declaredDrawCalls: 3,
  tags: ['fauna', 'mount', 'salamander', 'volcanic', 'armored', 'volcanic_ashfall', 'cinder_abyss'],
  combatStats: {
    level: 8,
    maxHp: 210,
    ac: 19,
    speed: 14.0,
    abilities: { STR: 21, DEX: 12, CON: 21, INT: 4, WIS: 12, CHA: 9 },
    actions: ['obsidian_ram', 'plated_tail_sweep'],
    xpReward: 740,
  },
  saddleSocket: SADDLE_SOCKET,
  sockets: SOCKETS,
  motionProfile: MOTION_PROFILE,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#1f191b', eyelidHex: '#2f2b30' },
    mouth: { bone: 'head', lipHex: '#3b3233', backingHex: '#1a0c0a' },
    overlays: { eyeGlow01: 0.78, eyeGlowHex: '#ff8a14' },
  },
  speciesTaxonomy: SPECIES_TAXONOMY,
  variantMatrix: VARIANT_MATRIX,
  traversalSpecialty: 'ashfield_heat_traversal',
  discoveryMetaCfg: {
    rewardCategory: 'signature_appearance',
    climateTags: ['volcanic', 'ashfall', 'abyssal'],
    sourceEventTags: ['frontier_mount', 'cinder_obsidian_forge_stables'],
  },
  iconRecipeCfg: { azimuthDeg: 38, elevationDeg: 18, primary: 'scale', secondary: 'iron', fixed: 'emissive_rune' },
  extraMeta: { heightMeters: 1.32, bodyLengthMeters: 3.15 },
  liveRigDrawCalls: 14,
  buildVisual: buildCinderObsidianSalamanderChargerVisual,
});

export default ASSET_ENTRY;
