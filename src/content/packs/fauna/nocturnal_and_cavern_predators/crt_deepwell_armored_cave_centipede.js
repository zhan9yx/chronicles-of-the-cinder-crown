/**
 * @file src/content/packs/fauna/nocturnal_and_cavern_predators/crt_deepwell_armored_cave_centipede.js
 * Deepwell Armored Cave Centipede (`crt_deepwell_armored_cave_centipede`).
 * Biome: `deepwell_underdark_cavern` (vs = 0.030m).
 *
 * Low-slung sinuous subterranean amethyst-and-obsidian armored cave crawler
 * (`arachnid`, 7 bones, 13 drawCalls):
 * - Ground-hugging S-curved multi-segment trunk shielded by wide domed overlapping
 *   glossy amethyst-and-obsidian tergite carapace plates (`glaze` + `scale`) lined
 *   with symmetrical glowing pale-violet bioluminescent vent dots (`emissive_rune`).
 * - Broad armored predatory head centered on `HC = -0.5` sporting long swept-back
 *   segmented antennae, curved venomous pincer mandibles (`forged_metal` inner blades
 *   with pale-violet venom gland tips), and bilateral glowing pale-violet ocelli eyes.
 * - Armored rear pygidium sporting twin menacing curved terminal pincer cerci hooks.
 * - Four articulated lateral leg-bank bones (`legs_FL`, `legs_FR`, `legs_BL`, `legs_BR`)
 *   sprouting 12 bold arched gripping chitin legs grounded solidly at `y = 0..2`.
 */

import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import {
  buildPredatorEntry,
  buildPredatorRig,
} from './predatorsRigKit.js';

export const ASSET_ID = 'crt_deepwell_armored_cave_centipede';
export const BIOME_ID = 'deepwell_underdark_cavern';
export const POLITY_ID = 'commonwealth_copperanvil';
export const VOXEL_SIZE_METERS = 0.03;
const VS = VOXEL_SIZE_METERS;

const MATERIAL_KEYS = Object.freeze(['scale', 'glaze', 'forged_metal', 'emissive_rune', 'eye_luminous']);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'chilopoda_cavern_armored',
  archetype: 'subterranean_armored_crawler',
  intelligenceTier: 'Instinct',
  dignityTier: 'DeepwellCarapaceHunter',
});

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: true,
  nightGlow: 0.92,
  moodTint: Object.freeze([0.78, 0.56, 1.0]),
});

export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.27, -0.06, 0.24]),
      max: Object.freeze([-0.18, 0.03, 0.36]),
    }),
    center: Object.freeze([-0.225, -0.015, 0.3]),
    facing: Object.freeze([-0.42, 0.14, 0.9]),
    voxelSize: VS,
    pupilShape: 'Round',
    irisHex: '#cfa0ff',
    eyelidHex: '#1e162b',
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.18, -0.06, 0.24]),
      max: Object.freeze([0.27, 0.03, 0.36]),
    }),
    center: Object.freeze([0.225, -0.015, 0.3]),
    facing: Object.freeze([0.42, 0.14, 0.9]),
    voxelSize: VS,
    pupilShape: 'Round',
    irisHex: '#cfa0ff',
    eyelidHex: '#1e162b',
    nocturnal: true,
  }),
]);

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'attack_charge',
  'special',
  'backstep',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'crustacean_arachnid',
  anatomicalPreset: 'arachnid',
  bendSign: 1,
  attackStyle: 'spider_fang_stab',
  intelligenceTier: 'Instinct',
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  idle: 'guard',
  strideHz: 1.75,
  sway: 0.04,
  lateral: 0.032,
  counter: 0.05,
  tailLag: 0.8,
  crestLag: 0.22,
  breathHz: 0.4,
  breath: 0.008,
  curiosity: 0.24,
  windup: 0.28,
  strike: 0.14,
  recovery: 0.32,
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    id: 'centipede_amethyst_obsidian',
    look: Object.freeze({ form: 'amethyst_obsidian', biome: BIOME_ID }),
    summaryZh: '幽井紫曜甲蜈蚣：黑曜甲节、紫晶覆瓦背盾、淡紫荧光气孔与寒铁弯螯',
  }),
  Object.freeze({
    id: 'centipede_deep_indigo_elder',
    look: Object.freeze({ form: 'deep_indigo_elder', biome: 'underdark_mycelium_cavern' }),
    summaryZh: '靛渊古甲巨蜈蚣：深靛矿漆背板、冷薰衣草气孔点阵与银暗钩颚',
  }),
]);

const P_AMETHYST = Object.freeze({
  chitinDark: paint('ashlar', 0x15101d, { variance: 0.05 }),
  chitinMid: paint('ashlar', 0x241c30, { variance: 0.05 }),
  chitinJoint: paint('ashlar', 0x332645, { variance: 0.05 }),
  plateDeep: paint('glaze', 0x27133d, { variance: 0.04 }),
  plateMain: paint('glaze', 0x422166, { variance: 0.05 }),
  plateRim: paint('glaze', 0x7d48b5, { variance: 0.04 }),
  bellyPlate: paint('ashlar', 0x1c1526, { variance: 0.04 }),
  bladeDark: paint('metal', 0x292736, { variance: 0.04 }),
  bladeEdge: paint('metal', 0x9c96bd, { variance: 0.04 }),
  ventCore: 0xf4e8ff,
  ventHalo: 0xc28cff,
  eyeCore: 0xf8f0ff,
  eyeIris: 0xd4a6ff,
  pupilDark: 0x180929,
});

const P_INDIGO = Object.freeze({
  ...P_AMETHYST,
  chitinDark: paint('ashlar', 0x141824, { variance: 0.05 }),
  chitinMid: paint('ashlar', 0x242b40, { variance: 0.05 }),
  plateDeep: paint('glaze', 0x2b3669, { variance: 0.04 }),
  plateMain: paint('glaze', 0x485c9e, { variance: 0.05 }),
  plateRim: paint('glaze', 0x8ca8e6, { variance: 0.04 }),
  bladeEdge: paint('metal', 0xaab5cf, { variance: 0.04 }),
  ventHalo: 0xd0a8f5,
  eyeIris: 0xb0c8ff,
});

const CENTIPEDE_LIMITS = Object.freeze({
  torso: jointLimits('torso', true, { rx: [-0.14, 0.14], ry: [-0.26, 0.26], rz: [-0.12, 0.12], bend: 0.3 }),
  head: jointLimits('head', false, { rx: [-0.28, 0.32], ry: [-0.46, 0.46], rz: [-0.2, 0.2], bend: 0.56 }),
  tail: jointLimits('tail', false, { rx: [-0.24, 0.28], ry: [-0.52, 0.52], rz: [-0.18, 0.18], bend: 0.6 }),
});

// Subtle ground-hugging sinuous S-curve centerline along Z (low crawler posture!)
function spineCenterX(z) {
  return Math.sin((z + 10) * 0.075) * 4.2;
}

function spineCenterY(z) {
  // Anterior gently lifts slightly toward head without cobra rearing
  const lift = z > 10 ? ((z - 10) / 22) * 3.8 : 0;
  return 10.5 + lift;
}

function attachCentipedeMotion(handle) {
  handle.animate = (t = 0, rawClip = 'idle', params = {}) => {
    if (handle.isDisposed?.()) return false;
    if (!Number.isFinite(t)) throw new RangeError('Non-finite animation time');
    const clip = String(rawClip || 'idle').toLowerCase();
    const actionT = Number.isFinite(params?.actionElapsed) ? params.actionElapsed : t;
    const isMove = clip === 'walk' || clip === 'run' || clip === 'attack_charge';
    const spd = clip === 'run' || clip === 'attack_charge' ? 8.8 : 5.4;

    for (const [name, joint] of Object.entries(handle.joints)) {
      const p = joint.position;
      const r = joint.rotation;
      const b = joint.pivotLocal;
      p.x = b.x; p.y = b.y; p.z = b.z;
      r.x = 0; r.y = 0; r.z = 0;
      const side = name.endsWith('_L') ? -1 : 1;

      if (name === 'root') continue;

      if (name === 'torso') {
        if (isMove) {
          r.y = 0.08 * Math.sin(t * spd);
          r.z = 0.03 * Math.cos(t * spd);
        } else if (clip === 'attack') {
          r.x = -0.1 * Math.sin(actionT * 6.5);
        } else if (clip === 'death') {
          const e = Math.min(1, Math.max(0, actionT / 0.8));
          r.z = 0.48 * e;
        } else {
          r.y = 0.03 * Math.sin(t * 1.6);
        }
      } else if (name === 'head') {
        if (clip === 'attack' || clip === 'special') {
          r.x = -0.18 * Math.sin(actionT * 7.2);
          r.y = 0.2 * Math.sin(actionT * 4.5);
        } else {
          r.y = 0.14 * Math.sin(t * 1.8);
          r.x = 0.04 * Math.sin(t * 2.4);
        }
      } else if (name === 'tail') {
        r.y = (isMove ? 0.26 : 0.12) * Math.sin(t * (isMove ? spd : 1.7) - 1.2);
        if (clip === 'special') r.x = -0.22 * Math.sin(actionT * 5.0);
      } else if (name.startsWith('legs_')) {
        const isFront = name.includes('_F');
        const phase = (isFront ? 0 : Math.PI * 0.5) + (side < 0 ? 0 : Math.PI);
        if (isMove) {
          r.y = 0.16 * Math.sin(t * spd + phase);
          r.z = side * 0.08 * Math.max(0, Math.cos(t * spd + phase));
        } else if (clip === 'sleep') {
          r.z = side * -0.06;
        } else {
          r.z = side * 0.02 * Math.sin(t * 2.2 + phase);
        }
      }

      joint.object3D?.rotation?.set?.(r.x, r.y, r.z);
      joint.object3D?.position?.set?.(p.x, p.y, p.z);
    }
    return true;
  };
}

export function buildDeepwellArmoredCaveCentipedeVisual(ctx = {}) {
  const form = ctx.look?.form || 'amethyst_obsidian';
  const pal = form === 'deep_indigo_elder' ? P_INDIGO : P_AMETHYST;
  const HC = -0.5;
  const headCX = spineCenterX(24);
  const headCY = spineCenterY(24);

  return buildPredatorRig({
    id: ASSET_ID,
    voxelSizeMeters: VS,
    archetype: 'arachnid',
    ctx,
    motionProfile: MOTION_PROFILE,
    motionFit: null,
    availableActions: AVAILABLE_ACTIONS,
    limits: CENTIPEDE_LIMITS,
    materialKeys: MATERIAL_KEYS,
    eyeSockets: EYE_SOCKETS,
    speciesTaxonomy: SPECIES_TAXONOMY,
    postComplete: attachCentipedeMotion,
    sculpt(part) {
      // 1. Sinuous low-slung 7-segment armored carapace trunk + symmetrical pale-violet vent dots (3 draws: scale, glaze, emissive_rune)
      part('torso', 'root', [0, 11, 0], [-18, 4, -38], [18, 24, 24], 'scale', ({ ellipsoid, box, point }) => {
        // Inner continuous chitin core connecting all segments firmly
        for (let z = -34; z <= 20; z += 1) {
          const cx = spineCenterX(z);
          const cy = spineCenterY(z);
          const taper = z < -24 ? 0.72 + ((z + 34) / 10) * 0.28 : z > 12 ? 0.85 + ((20 - z) / 8) * 0.15 : 1.0;
          ellipsoid(cx, cy, z, 7.6 * taper, 4.6 * taper, 1.8, (x, y, zz) => (
            y < cy - 1.6 ? pal.bellyPlate(x, y, zz) : pal.chitinDark(x, y, zz)
          ), 'scale');
        }

        // 7 distinct overlapping domed glossy amethyst carapace tergite plates with flared armored lips!
        const segZ = [-30, -22, -14, -6, 2, 10, 17];
        for (let i = 0; i < segZ.length; i += 1) {
          const zc = segZ[i];
          const cx = spineCenterX(zc);
          const cy = spineCenterY(zc);
          const widthScale = i === 0 ? 0.82 : i === segZ.length - 1 ? 0.92 : 1.0 + Math.sin((i / segZ.length) * Math.PI) * 0.14;
          const halfW = 10.6 * widthScale;

          for (let dz = -4; dz <= 4; dz += 1) {
            const z = zc + dz;
            const zNorm = dz / 4.2;
            const overlapLift = ((4 - dz) / 8) * 1.45; // raised overlapping rear plate lip
            for (let dx = -Math.ceil(halfW + 1); dx <= Math.ceil(halfW + 1); dx += 1) {
              const xNorm = dx / halfW;
              if (xNorm * xNorm > 1.05) continue;
              const archY = Math.sqrt(Math.max(0, 1 - xNorm * xNorm * 0.82)) * 5.4;
              const yTop = cy + 0.8 + archY + overlapLift * (1 - zNorm * zNorm * 0.18);
              const px = cx + dx;
              const isKeel = Math.abs(dx) <= 0.8;
              const isEdge = Math.abs(xNorm) > 0.88 || dz === -4;
              const col = isEdge ? pal.plateRim(px, yTop, z) : isKeel ? pal.chitinJoint(px, yTop, z) : dz >= 3 ? pal.plateDeep(px, yTop, z) : pal.plateMain(px, yTop, z);
              for (let y = Math.floor(cy + 0.5); y <= Math.ceil(yTop); y += 1) {
                if (y >= Math.floor(yTop) - 1) point(px, y, z, col, 'glaze');
                else point(px, y, z, pal.chitinMid, 'scale');
              }
            }
          }

          // Symmetrical glowing pale-violet bioluminescent spiracle vent dots nested beneath BOTH plate edges!
          const ventY = Math.round(cy - 1.0);
          const ventX = Math.round(halfW - 1.2);
          for (const s of [-1, 1]) {
            const vx = Math.round(cx + s * ventX);
            // Make sure vent sits flush on solid chitin flank and forms a clean 2x2x2-readable cluster!
            box(vx - (s > 0 ? 1 : 0), ventY, zc - 1, vx + (s > 0 ? 0 : 1), ventY + 1, zc + 1, (x, y, z) => (
              z === zc && y === ventY ? pal.ventCore : pal.ventHalo
            ), 'emissive_rune');
          }
        }
      });

      // 2. Broad armored predatory head centered symmetrically on HC = -0.5 with curved venomous pincers, antennae & pale-violet ocelli (4 draws)
      part('head', 'torso', [0, Math.round(headCY), 19], [-18, 6, 14], [18, 28, 44], 'scale', ({ ellipsoid, rod, point, placeSymmetricEyePair }) => {
        const hx = HC;
        const hy = Math.floor(headCY / 2) * 2;

        // Recessed curved neck bridge connecting sinuous segment 6 seamlessly into symmetric head shield
        rod(
          [
            [spineCenterX(18), spineCenterY(18), 18.0, 5.8, 3.6, 3.0],
            [hx, hy + 0.5, 22.0, 6.8, 3.8, 3.5],
          ],
          pal.chitinJoint,
          'scale',
        );

        // Broad dark chitin head underside + domed glossy amethyst cranial shield (strictly behind z = 28 eye front!)
        ellipsoid(hx, hy + 0.4, 24.0, 9.2, 4.4, 5.8, (x, y, z) => (
          y > hy + 1.8 ? pal.plateMain(x, y, z) : pal.chitinDark(x, y, z)
        ), 'scale');
        ellipsoid(hx, hy + 2.8, 23.2, 9.8, 3.0, 5.6, (x, y, z) => (
          Math.abs(x - hx) < 1.6 || Math.hypot((x - hx) / 9.8, (z - 23.2) / 5.6) > 0.84
            ? pal.plateRim(x, y, z)
            : pal.plateMain(x, y, z)
        ), 'glaze');
        // Wide dark front mandibles shelf behind eye sockets (z <= 27 so z = 28..31 eyes stay completely clear!)
        ellipsoid(hx, hy + 0.2, 25.4, 8.8, 3.6, 3.2, pal.chitinDark, 'scale');

        // Massive curved venomous pincer mandibles (forcipules) with dark forged_metal blades & pale-violet venom tips!
        for (const s of [-1, 1]) {
          rod(
            [
              [hx + s * 6.8, hy - 0.6, 27.6, 2.3],
              [hx + s * 9.8, hy - 1.2, 33.0, 2.1],
              [hx + s * 7.6, hy - 1.2, 38.2, 1.75],
              [hx + s * 3.4, hy - 1.0, 41.0, 1.25],
            ],
            (_x, _y, _z, t) => (t > 0.55 ? pal.bladeEdge : pal.bladeDark),
            'forged_metal',
          );
          // Inner razor serrated tooth spur on each pincer jaw
          rod(
            [
              [hx + s * 8.2, hy - 1.2, 34.8, 1.15],
              [hx + s * 5.6, hy - 1.2, 35.6, 0.9],
            ],
            pal.bladeEdge,
            'forged_metal',
          );
          // Glowing pale-violet venom gland bead at pincer tip (`emissive_rune`)
          point(Math.round(hx + s * 3.0), Math.round(hy - 1.0), 41, pal.ventCore, 'emissive_rune');
          point(Math.round(hx + s * 3.0), Math.round(hy - 2.0), 41, pal.ventHalo, 'emissive_rune');
          point(Math.round(hx + s * 4.0), Math.round(hy - 1.0), 41, pal.ventHalo, 'emissive_rune');

          // Sweeping segmented long curved antennae arching back above armored flanks
          rod(
            [
              [hx + s * 4.5, hy + 2.4, 28.4, 1.55],
              [hx + s * 9.2, hy + 5.8, 34.4, 1.35],
              [hx + s * 13.6, hy + 8.6, 31.8, 1.2],
              [hx + s * 14.8, hy + 10.6, 24.5, 1.1],
            ],
            (_x, _y, _z, t) => {
              const band = Math.floor(t * 9) % 2 === 0;
              return band ? pal.plateRim : pal.chitinDark;
            },
            'scale',
          );
        }

        // Bilateral even-aligned glowing pale-violet compound ocelli eyes (`emissive_rune`, exact L/R mirror on x = -8..-7 and x = 6..7!)
        placeSymmetricEyePair({
          xEven: 6,
          yEven: hy,
          zEven: 28,
          width: 2,
          height: 2,
          depth: 4,
          face: 'z',
          mirrorAroundHalf: true,
          irisHex: pal.eyeIris,
          pupilHex: pal.pupilDark,
          glintHex: pal.eyeCore,
          mat: 'eye_luminous',
        });
      });

      // 3. Armored rear pygidium + twin huge curved terminal pincer cerci hooks (2 draws: scale, forged_metal)
      const tailCX = spineCenterX(-35);
      const tailCY = spineCenterY(-35);
      part('tail', 'torso', [Math.round(tailCX), Math.round(tailCY), -32], [-18, 4, -52], [18, 22, -28], 'scale', ({ ellipsoid, rod }) => {
        ellipsoid(tailCX, tailCY, -35.0, 6.8, 3.8, 4.4, pal.chitinDark, 'scale');
        for (const s of [-1, 1]) {
          rod(
            [
              [tailCX + s * 3.8, tailCY + 0.2, -37.0, 2.2],
              [tailCX + s * 8.4, tailCY + 2.2, -43.5, 1.85],
              [tailCX + s * 7.6, tailCY + 4.4, -49.0, 1.4],
              [tailCX + s * 4.2, tailCY + 5.6, -50.8, 1.0],
            ],
            (_x, _y, _z, t) => (t > 0.55 ? pal.bladeEdge : pal.bladeDark),
            'forged_metal',
          );
        }
      });

      // 4-7. Four articulated lateral leg-bank bones sprouting 12 bold arched gripping chitin legs grounded y = 0..2 (1 draw each: scale)
      const banks = [
        { name: 'legs_FL', side: -1, zList: [15, 7, -1], zLo: -6, zHi: 22 },
        { name: 'legs_FR', side: 1, zList: [15, 7, -1], zLo: -6, zHi: 22 },
        { name: 'legs_BL', side: -1, zList: [-10, -18, -26], zLo: -32, zHi: -4 },
        { name: 'legs_BR', side: 1, zList: [-10, -18, -26], zLo: -32, zHi: -4 },
      ];
      for (const bank of banks) {
        const s = bank.side;
        const xLo = s < 0 ? -24 : 2;
        const xHi = s < 0 ? -2 : 24;
        const midZ = bank.zList[1];
        const pivotX = Math.round(spineCenterX(midZ) + s * 7);
        part(bank.name, 'torso', [pivotX, 10, midZ], [xLo, 0, bank.zLo], [xHi, 18, bank.zHi], 'scale', ({ rod, box }) => {
          // Longitudinal buried sternite bridge uniting the 3 legs of this bank into 1 single 6-connected component
          rod(
            bank.zList.map((z) => [spineCenterX(z) + s * 6.8, spineCenterY(z) - 1.2, z, 1.9]),
            pal.chitinDark,
            'scale',
          );
          for (const z of bank.zList) {
            const bx = spineCenterX(z);
            const by = spineCenterY(z);
            const zDir = z > 0 ? 1.8 : -1.8;
            rod(
              [
                [bx + s * 7.2, by - 1.0, z, 2.0],
                [bx + s * 14.5, by + 3.2, z + zDir * 0.6, 1.65],
                [bx + s * 19.6, by - 2.6, z + zDir * 1.4, 1.35],
                [bx + s * 20.4, 1.6, z + zDir * 1.8, 1.25],
              ],
              (_x, y, _z, t) => (y <= 3 ? pal.chitinDark : t > 0.32 && t < 0.58 ? pal.plateMain : pal.chitinMid),
              'scale',
            );
            // Solid 2-vox-tall dark obsidian-chitin gripping tarsus pad at y = 0..1 ensuring LOD1 minY === 0
            box(
              Math.round(bx + s * 19.2),
              0,
              Math.round(z + zDir * 1.8 - 1),
              Math.round(bx + s * 21.6),
              1,
              Math.round(z + zDir * 1.8 + 1),
              (x) => (Math.abs(x - (bx + s * 21.2)) < 0.8 ? pal.chitinJoint : pal.chitinDark),
              'scale',
            );
          }
        });
      }
    },
  });
}

export const ASSET_ENTRY = buildPredatorEntry({
  id: ASSET_ID,
  name: '幽井紫曜甲蜈蚣',
  nameEn: 'Deepwell Armored Cave Centipede',
  lore: '潜行于深井暗窟岩缝的低伏重甲猎手。黑曜与紫晶交叠的宽厚背盾逐节覆瓦，两侧暗隙嵌着一排幽紫荧光气孔珠，镰刀般的寒铁毒螯与双尾弯钩在岩地间疾掠无声。',
  biomeId: BIOME_ID,
  polityId: POLITY_ID,
  subBiomes: ['deepwell_underdark_cavern', 'underdark_mycelium_cavern'],
  tier: 4,
  rigCategory: 'arachnid',
  sizeTier: 'large_armored_crawler',
  voxelSizeMeters: VS,
  bounds: Object.freeze({
    min: Object.freeze({ x: -0.735, y: 0, z: -1.41 }),
    max: Object.freeze({ x: 0.735, y: 0.72, z: 1.41 }),
  }),
  colliders: Object.freeze([
    Object.freeze({
      id: `col_${ASSET_ID}`,
      kind: 'aabb',
      layerMask: 4,
      isTrigger: false,
      ownerId: ASSET_ID,
      floorId: 0,
      revision: 1,
      tag: 'deepwell_centipede_hitbox',
      bounds: Object.freeze({
        min: Object.freeze({ x: -0.735, y: 0, z: -1.41 }),
        max: Object.freeze({ x: 0.735, y: 0.72, z: 1.41 }),
      }),
    }),
  ]),
  sharedMaterialKeys: MATERIAL_KEYS,
  declaredPrimitives: 116,
  declaredVertices: 5800,
  declaredDrawCalls: 3,
  liveRigDrawCalls: 13,
  tags: ['fauna', 'monster', 'nocturnal', 'cavern', 'centipede', 'arachnid', 'bioluminescent', BIOME_ID],
  combatStats: {
    level: 7,
    maxHp: 164,
    ac: 17,
    speed: 14.5,
    abilities: { STR: 17, DEX: 15, CON: 18, INT: 3, WIS: 12, CHA: 4 },
    actions: ['venom_pincer_clamp', 'carapace_rush', 'paralytic_spray'],
    xpReward: 1210,
  },
  sockets: Object.freeze([
    Object.freeze({ socketId: 'head', parentBoneId: 'head', position: Object.freeze({ x: 0, y: 0.08, z: 0.45 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
    Object.freeze({ socketId: 'tail', parentBoneId: 'tail', position: Object.freeze({ x: 0, y: 0.14, z: -0.45 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
  ]),
  motionProfile: MOTION_PROFILE,
  motionFit: null,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#181321', eyelidHex: '#452266' },
    mouth: { bone: 'head', lipHex: '#2f2d3b', backingHex: '#181321' },
    overlays: { eyeGlow01: 0.92, eyeGlowHex: '#cfa0ff' },
  },
  speciesTaxonomy: SPECIES_TAXONOMY,
  variantMatrix: VARIANT_MATRIX,
  iconRecipeCfg: { azimuthDeg: 38, elevationDeg: 28, primary: 'glaze', secondary: 'scale', fixed: 'forged_metal' },
  buildVisual: buildDeepwellArmoredCaveCentipedeVisual,
});

export const buildVisual = ASSET_ENTRY.buildVisual;
export const build = ASSET_ENTRY.build;
export const buildAtomicBuffers = ASSET_ENTRY.buildAtomicBuffers;
export default ASSET_ENTRY;
