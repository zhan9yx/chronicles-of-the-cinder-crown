/**
 * @file src/content/packs/fauna/regional_apex_variants/cfam_sandstone_dune_scorpion_king.js
 * Sub-biome apex mini-boss for `amber_canyon_badlands` / `red_mesa`:
 *   Sandstone Dune Scorpion King (~2.6m long x 1.5m tall).
 *
 * Sculptural anatomy:
 * - Armored ochre-sandstone prosoma & segmented mesosoma carapace trimmed in
 *   glossy obsidian keels (`ashlar` + `scale`).
 * - Towering forward-arching segmented scorpion tail (`tail_0`, `tail_1`,
 *   `tail_stinger`) peaking at 1.5m with a bulbous obsidian telson splitting
 *   into glowing amber venom seams and a curved amber-tipped stinger (`emissive_rune`).
 * - Wide outstretched serrated obsidian crusher pincers reaching 2.6m tip-to-tail.
 * - Six high-arched jointed canyon walking legs grounded on 3x2x3 tarsus pads
 *   (`minY === 0` at LOD0 and LOD1).
 * - Pure JS (zero `three` imports), zero non-canonical materials, 6-connected bones,
 *   strict `drawCalls <= 18`.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { ArticulatedCreatureSculptBase } from '../../../../registry/PolymorphicBaseClasses.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { MASTER, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { createDefaultHumanoidExpressionSpec } from '../../shared/FacialExpressionContract.js';

export const ASSET_ID = 'cfam_sandstone_dune_scorpion_king';
export const BIOME_ID = 'amber_canyon_badlands';
const ASSET_NAME_ZH = '琥珀沙岩蝎王';
const ASSET_NAME_EN = 'Sandstone Dune Scorpion King';
const ASSET_LORE_ZH =
  '盘踞琥珀峡谷与赤岩荒原的荒漠帝蝎，赭黄砂岩重甲与曜石棱脊层层叠覆，高举的节状蝎尾顶着泛着炽亮琥珀毒光的巨型毒针，双螯锯齿锋利如镰。';

const VOXEL_SIZE_METERS = 0.025;

const CANONICAL_MATERIALS = new Set([
  'stone',
  'ashlar',
  'plaster',
  'timber',
  'tile',
  'thatch',
  'metal',
  'forged_metal',
  'brass',
  'iron',
  'fabric',
  'silk',
  'fur',
  'feather',
  'scale',
  'glass',
  'emissive_rune',
  'foliage',
  'soil',
  'sand',
  'ice',
  'snow',
  'glaze',
  'endgrain',
  'eye_cornea',
  'eyelid_skin',
  'skin_living',
]);

function checkMat(matKey, fallback) {
  const k = matKey ?? fallback;
  if (!CANONICAL_MATERIALS.has(k)) {
    throw new RangeError(`Non-canonical material "${String(matKey)}" in ${ASSET_ID}`);
  }
  return k;
}

function makeWorldSculptor(boneFn) {
  boneFn('root', null, [0, 0, 0]);
  return (name, parent, pivot, lo, hi, drawFn, defaultMat = 'ashlar') => {
    const safeDef = checkMat(defaultMat);
    const dims = [hi[0] - lo[0] + 1, hi[1] - lo[1] + 1, hi[2] - lo[2] + 1];
    const anchor = [pivot[0] - lo[0], pivot[1] - lo[1], pivot[2] - lo[2]];
    boneFn(name, parent, pivot, dims, anchor, (g) => {
      const [ox, oy, oz] = lo;
      const inLat = (x, y, z) =>
        x >= lo[0] && x <= hi[0] && y >= lo[1] && y <= hi[1] && z >= lo[2] && z <= hi[2];
      const resolveCol = (col, x, y, z) => (typeof col === 'function' ? col(x, y, z) : col);

      const box = (x0, y0, z0, x1, y1, z1, col, mat = safeDef) => {
        const ax0 = Math.max(lo[0], Math.round(Math.min(x0, x1)));
        const ax1 = Math.min(hi[0], Math.round(Math.max(x0, x1)));
        const ay0 = Math.max(lo[1], Math.round(Math.min(y0, y1)));
        const ay1 = Math.min(hi[1], Math.round(Math.max(y0, y1)));
        const az0 = Math.max(lo[2], Math.round(Math.min(z0, z1)));
        const az1 = Math.min(hi[2], Math.round(Math.max(z0, z1)));
        const mk = checkMat(mat, safeDef);
        for (let y = ay0; y <= ay1; y += 1) {
          for (let z = az0; z <= az1; z += 1) {
            for (let x = ax0; x <= ax1; x += 1) {
              const c = resolveCol(col, x, y, z);
              if (c != null) g.set(x - ox, y - oy, z - oz, c, mk);
            }
          }
        }
      };

      const ellipsoid = (cx, cy, cz, rx, ry, rz, col, mat = safeDef) => {
        const ix0 = Math.max(lo[0], Math.floor(cx - rx - 1));
        const ix1 = Math.min(hi[0], Math.ceil(cx + rx + 1));
        const iy0 = Math.max(lo[1], Math.floor(cy - ry - 1));
        const iy1 = Math.min(hi[1], Math.ceil(cy + ry + 1));
        const iz0 = Math.max(lo[2], Math.floor(cz - rz - 1));
        const iz1 = Math.min(hi[2], Math.ceil(cz + rz + 1));
        const mk = checkMat(mat, safeDef);
        const irx = 1 / Math.max(0.5, rx);
        const iry = 1 / Math.max(0.5, ry);
        const irz = 1 / Math.max(0.5, rz);
        for (let y = iy0; y <= iy1; y += 1) {
          const dy = (y - cy) * iry;
          const dy2 = dy * dy;
          if (dy2 > 1.02) continue;
          for (let z = iz0; z <= iz1; z += 1) {
            const dz = (z - cz) * irz;
            const dyz2 = dy2 + dz * dz;
            if (dyz2 > 1.02) continue;
            for (let x = ix0; x <= ix1; x += 1) {
              const dx = (x - cx) * irx;
              if (dx * dx + dyz2 <= 1.0) {
                const c = resolveCol(col, x, y, z);
                if (c != null) g.set(x - ox, y - oy, z - oz, c, mk);
              }
            }
          }
        }
      };

      const sweep = (nodes, col, mat = safeDef) => {
        const mk = checkMat(mat, safeDef);
        for (let i = 0; i < nodes.length - 1; i += 1) {
          const a = nodes[i];
          const b = nodes[i + 1];
          const dist = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
          const steps = Math.max(2, Math.ceil(dist * 2.5));
          for (let s = 0; s <= steps; s += 1) {
            const t = s / steps;
            const cx = a[0] + (b[0] - a[0]) * t;
            const cy = a[1] + (b[1] - a[1]) * t;
            const cz = a[2] + (b[2] - a[2]) * t;
            const rx = a[3] + (b[3] - a[3]) * t;
            const ry = (a[4] ?? a[3]) + ((b[4] ?? b[3]) - (a[4] ?? a[3])) * t;
            const rz = (a[5] ?? a[3]) + ((b[5] ?? b[3]) - (a[5] ?? a[3])) * t;
            ellipsoid(cx, cy, cz, rx, ry, rz, col, mk);
          }
        }
      };

      const point = (x, y, z, col, mat = safeDef) => {
        const ix = Math.round(x);
        const iy = Math.round(y);
        const iz = Math.round(z);
        if (!inLat(ix, iy, iz)) return;
        const c = resolveCol(col, ix, iy, iz);
        if (c != null) g.set(ix - ox, iy - oy, iz - oz, c, checkMat(mat, safeDef));
      };

      drawFn({ g, point, box, ellipsoid, sweep });
      g.pruneFloatingVoxels({ policy: 'largest_component' });
    });
  };
}

// Ochre-sandstone armor plating, glossy obsidian keels & glowing amber venom
const sandstoneLight = paint('ashlar', 0xd6a65a, { courseH: 4, blockW: 8, blockD: 8, variance: 0.08 });
const sandstoneMid = paint('ashlar', 0xb67f3c, { courseH: 4, blockW: 8, blockD: 8, variance: 0.08 });
const sandstoneDark = paint('ashlar', 0x7d4e24, { courseH: 4, blockW: 8, blockD: 8, variance: 0.07 });
const obsidianGloss = paint('scale', 0x1b1a22, { variance: 0.07 });
const obsidianHighlight = paint('scale', 0x353242, { variance: 0.08 });

const venomAmberHex = (x, y, z) => {
  const wave = Math.sin(y * 0.7 + z * 0.5) + Math.cos(x * 0.8);
  if (wave > 0.65) return 0xffef7a;
  if (wave > -0.25) return 0xffb324;
  return 0xe67210;
};

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'arachnid_insect',
  archetype: 'arachnid_multileg',
  intelligenceTier: 'Instinct',
  dignityTier: 'ApexPredator',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Compound',
  nocturnalDilate: true,
  nightGlow: 0.84,
  moodTint: Object.freeze([1.0, 0.72, 0.16]),
});
export const eyeProfile = EYE_PROFILE;

export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.15, 0.025, 0.075]),
      max: Object.freeze([-0.075, 0.1, 0.15]),
    }),
    center: Object.freeze([-0.1125, 0.0625, 0.1125]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: VOXEL_SIZE_METERS,
    pupilShape: 'GlowingCore',
    irisHex: '#ffbe28',
    eyelidHex: '#1c1a22',
    nocturnal: true,
    lod0Style: 'option2_flush_rpg',
    lod1Style: 'option1_micro_iris',
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.075, 0.025, 0.075]),
      max: Object.freeze([0.15, 0.1, 0.15]),
    }),
    center: Object.freeze([0.1125, 0.0625, 0.1125]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: VOXEL_SIZE_METERS,
    pupilShape: 'GlowingCore',
    irisHex: '#ffbe28',
    eyelidHex: '#1c1a22',
    nocturnal: true,
    lod0Style: 'option2_flush_rpg',
    lod1Style: 'option1_micro_iris',
  }),
]);
export const eyeSockets = EYE_SOCKETS;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.012,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: '#18161f',
      eyelidHex: '#2f2c3a',
    },
    mouth: {
      bone: 'head',
      lipHex: '#1d1b24',
      backingHex: '#4f2814',
    },
    overlays: {
      eyeGlow01: 0.84,
      eyeGlowHex: '#ffbe28',
    },
  },
});
export const expressionSpec = EXPRESSION_SPEC;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'prowl',
  'attack',
  'attack_claw_l',
  'attack_claw_r',
  'attack_charge',
  'special',
  'roar',
  'hit_flinch',
  'stagger',
  'death',
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'crustacean_arachnid',
  anatomicalPreset: 'heavy',
  bendSign: 1,
  attackStyle: 'tail_whip',
  intelligenceTier: 'Instinct',
  eyeProfile: EYE_PROFILE,
  emergentActions: Object.freeze(['doze', 'flee_panic']),
  idle: 'guard',
  strideHz: 1.24,
  sway: 0.048,
  lateral: 0.036,
  counter: 0.06,
  tailLag: 0.42,
  crestLag: 0.22,
  breathHz: 0.46,
  breath: 0.008,
  curiosity: 0.2,
  windup: 0.36,
  strike: 0.16,
  recovery: 0.42,
});

const UP_AXIS = Object.freeze([0, 1, 0]);
const FWD_AXIS = Object.freeze([0, 0, 1]);

export const MOTION_FIT = undefined;

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    key: 'apex_canyon_emperor',
    look: Object.freeze({ familyId: 'dune_scorpion_king', rank: 'apex', form: 'canyon_emperor', regional: BIOME_ID }),
    structuralSummary: 'Armored ochre-sandstone and glossy-obsidian canyon scorpion king with towering arched tail, glowing amber venom stinger, wide serrated pincers, and six jointed legs.',
  }),
]);

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.9875, y: 0, z: -1.3 }),
  max: Object.freeze({ x: 0.9875, y: 1.525, z: 1.3 }),
});

const COLLIDERS = Object.freeze([
  Object.freeze({
    id: `col_${ASSET_ID}`,
    kind: 'aabb',
    layerMask: 4,
    isTrigger: false,
    ownerId: ASSET_ID,
    floorId: 0,
    revision: 1,
    tag: 'apex_boss_hitbox',
    bounds: DEFAULT_BOUNDS,
  }),
]);

const SOCKETS = Object.freeze([
  Object.freeze({ id: 'socket_venom_stinger', bone: 'tail_stinger', offset: Object.freeze({ x: 0, y: 0.08, z: 0.42 }) }),
  Object.freeze({ id: 'socket_pincer_l', bone: 'claw_L_pincer', offset: Object.freeze({ x: -0.1, y: 0, z: 0.48 }) }),
  Object.freeze({ id: 'socket_pincer_r', bone: 'claw_R_pincer', offset: Object.freeze({ x: 0.1, y: 0, z: 0.48 }) }),
]);

// Total drawCalls: torso(2) + head(2) + tail_0(1) + tail_1(1) + tail_stinger(2) +
// claw_L_arm(1) + claw_L_pincer(1) + claw_R_arm(1) + claw_R_pincer(1) + 6 legs(6) = 18 <= 18
export function buildSandstoneDuneScorpionKingVisual(ctx = {}) {
  const r = rig(ASSET_ID, VOXEL_SIZE_METERS, 'arachnid', ctx, {
    lodStep: 2,
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
    limits: {
      torso: { rx: [-0.14, 0.14], ry: [-0.18, 0.18], rz: [-0.12, 0.12], bend: 0.2 },
      head: { rx: [-0.16, 0.18], ry: [-0.22, 0.22], rz: [-0.12, 0.12], bend: 0.25 },
      tail_0: { rx: [-0.36, 0.42], ry: [-0.28, 0.28], rz: [-0.18, 0.18], bend: 0.44 },
      tail_1: { rx: [-0.42, 0.48], ry: [-0.3, 0.3], rz: [-0.2, 0.2], bend: 0.5 },
      tail_stinger: { rx: [-0.45, 0.55], ry: [-0.25, 0.25], rz: [-0.18, 0.18], bend: 0.55 },
      claw_L_arm: { rx: [-0.45, 0.45], ry: [-0.55, 0.55], rz: [-0.35, 0.35] },
      claw_R_arm: { rx: [-0.45, 0.45], ry: [-0.55, 0.55], rz: [-0.35, 0.35] },
      claw_L_pincer: { rx: [-0.45, 0.35], ry: [-0.45, 0.45], rz: [-0.25, 0.25] },
      claw_R_pincer: { rx: [-0.45, 0.35], ry: [-0.45, 0.45], rz: [-0.25, 0.25] },
      leg_L_1: { rx: [-0.38, 0.38], ry: [-0.32, 0.32], rz: [-0.32, 0.32] },
      leg_L_2: { rx: [-0.38, 0.38], ry: [-0.32, 0.32], rz: [-0.32, 0.32] },
      leg_L_3: { rx: [-0.38, 0.38], ry: [-0.32, 0.32], rz: [-0.32, 0.32] },
      leg_R_1: { rx: [-0.38, 0.38], ry: [-0.32, 0.32], rz: [-0.32, 0.32] },
      leg_R_2: { rx: [-0.38, 0.38], ry: [-0.32, 0.32], rz: [-0.32, 0.32] },
      leg_R_3: { rx: [-0.38, 0.38], ry: [-0.32, 0.32], rz: [-0.32, 0.32] },
    },
    solve(n, t, clip) {
      if (clip === 'attack' || clip === 'special') {
        const lash = Math.max(0, Math.sin(t * 5.6));
        if (n.name === 'tail_0') n.rotation.x += 0.22 * lash;
        if (n.name === 'tail_1') n.rotation.x += 0.28 * lash;
        if (n.name === 'tail_stinger') n.rotation.x += 0.42 * lash;
      } else if (clip === 'roar') {
        if (n.name === 'tail_0') n.rotation.x -= 0.14;
        if (n.name === 'tail_stinger') n.rotation.x += 0.2 + 0.08 * Math.sin(t * 6);
        if (n.name === 'claw_L_arm' || n.name === 'claw_R_arm') {
          n.rotation.x -= 0.36;
          n.rotation.y += (n.name === 'claw_L_arm' ? -1 : 1) * 0.24;
        }
      } else if (clip === 'attack_claw_l') {
        if (n.name === 'claw_L_arm') n.rotation.y += 0.34 * Math.max(0, Math.sin(t * 6));
      } else if (clip === 'attack_claw_r') {
        if (n.name === 'claw_R_arm') n.rotation.y -= 0.34 * Math.max(0, Math.sin(t * 6));
      } else if (clip === 'idle' || clip === 'prowl') {
        if (n.name === 'tail_1') n.rotation.x += Math.sin(t * 2.1) * 0.06;
        if (n.name === 'tail_stinger') n.rotation.z += Math.sin(t * 1.8) * 0.08;
      }
      if (n.name.startsWith('leg_') && (clip === 'walk' || clip === 'run' || clip === 'prowl')) {
        const isL = n.name.includes('_L_');
        const idx = Number(n.name.slice(-1));
        const speed = clip === 'run' ? 6.8 : 4.2;
        const phase = t * speed + idx * 1.5 + (isL ? 0 : Math.PI);
        n.rotation.z += (isL ? 1 : -1) * Math.sin(phase) * 0.12;
        n.rotation.y += Math.cos(phase) * 0.1;
      }
    },
  });

  const part = makeWorldSculptor(r.bone);

  // 1. TORSO (Armored ochre-sandstone prosoma + 6 overlapping mesosoma tergite bands trimmed in obsidian)
  part('torso', 'root', [0, 14, 0], [-18, 7, -25], [18, 25, 25], ({ ellipsoid, box, sweep }) => {
    // Low heavy scorpion core carapace
    sweep(
      [
        [0, 13.5, 20, 11.2, 4.6, 5.2],
        [0, 14.5, 8, 14.5, 5.8, 8.5],
        [0, 15.0, -4, 15.0, 6.2, 8.5],
        [0, 15.5, -16, 11.8, 5.8, 7.2],
        [0, 16.5, -22, 8.6, 4.8, 4.8],
      ],
      (x, y, z) => {
        if (y <= 10) return sandstoneDark(x, y, z);
        if (Math.abs(x) <= 2 && y >= 19) return sandstoneLight(x, y, z);
        return sandstoneMid(x, y, z);
      },
      'ashlar'
    );

    // Curved overlapping domed sandstone tergite armor plates & dark obsidian dividing seams
    for (let i = 0; i < 6; i += 1) {
      const z = 14 - i * 6.5;
      const hw = i === 0 ? 12.8 : i === 1 ? 14.8 : i === 2 ? 15.2 : i === 3 ? 14.2 : i === 4 ? 12.0 : 9.4;
      const ty = 19.2 + (i >= 2 && i <= 4 ? 1.1 : 0);
      ellipsoid(0, ty - 0.8, z, hw, 3.0, 3.3, i % 2 === 0 ? sandstoneLight : sandstoneMid, 'ashlar');
      // Curved glossy obsidian keel collar rimming the rear edge of each armor plate
      ellipsoid(0, ty - 1.4, z - 2.3, hw + 0.5, 2.5, 1.5, obsidianGloss, 'scale');
      // Dorsal obsidian spine ridge tooth
      sweep(
        [
          [0, ty + 1.2, z, 1.8, 1.6, 1.8],
          [0, ty + 4.2, z - 1.5, 1.2, 1.3, 1.3],
        ],
        obsidianHighlight,
        'scale'
      );
    }

    // Lateral armored sandstone flank skirts shielding leg coxae
    for (const s of [-1, 1]) {
      ellipsoid(s * 14.5, 15.0, 0, 3.2, 3.4, 15.0, sandstoneDark, 'ashlar');
      for (const pz of [10, 0, -10]) {
        box(s * 15, 14, pz - 1, s * 17, 17, pz + 1, obsidianGloss, 'scale');
      }
    }
  }, 'ashlar');

  // 2. HEAD (Obsidian armored visor, serrated chelicerae jaws & luminous amber eyes)
  part('head', 'torso', [0, 14, 21], [-12, 9, 17], [12, 23, 30], ({ ellipsoid, box, sweep }) => {
    ellipsoid(0, 15, 22, 9.8, 4.8, 5.6, obsidianGloss, 'scale');
    box(-8, 17, 19, 8, 20, 26, obsidianHighlight, 'scale');
    // Hooked serrated chelicerae fangs
    for (const s of [-1, 1]) {
      sweep(
        [
          [s * 3.8, 13.5, 24, 2.2, 2.0, 2.2],
          [s * 3.2, 12.2, 28, 1.6, 1.6, 1.8],
        ],
        obsidianHighlight,
        'scale'
      );
      // Forward glowing median eyes (2 vox deep in Z!)
      const ex0 = s < 0 ? -5 : 3;
      const ex1 = s < 0 ? -3 : 5;
      box(ex0, 16, 25, ex1, 18, 27, (x, y) => (y === 18 ? 0xfff3a8 : 0xffb324), 'eye_cornea');
      // Secondary lateral canyon ocelli
      box(s < 0 ? -8 : 7, 16, 23, s < 0 ? -7 : 8, 17, 25, 0xffaa1c, 'eye_cornea');
    }
  }, 'scale');

  // 3. TOWERING ARCHED SEGMENTED SCORPION TAIL (peaks at y = 60 -> 1.50m!)
  // tail_0: rising rear metasoma curve (sandstone ochre armor)
  part('tail_0', 'torso', [0, 16, -21], [-10, 12, -44], [10, 38, -16], ({ sweep, box }) => {
    sweep(
      [
        [0, 16.5, -20, 7.6, 6.0, 5.8],
        [0, 19.5, -30, 6.2, 5.4, 5.4],
        [0, 26.5, -37, 5.6, 5.2, 5.4],
        [0, 34.5, -38, 5.2, 5.0, 5.2],
      ],
      (x, y, z) => (y % 7 < 2 ? sandstoneDark(x, y, z) : sandstoneLight(x, y, z)),
      'ashlar'
    );
    // Flared dorsal tail armor ridges
    for (const [ry, rz] of [[21, -33], [28, -38], [34, -39]]) {
      box(-6, ry - 1, rz - 4, 6, ry + 2, rz + 2, sandstoneMid, 'ashlar');
    }
  }, 'ashlar');

  // tail_1: high curving overhead arch (glossy obsidian segments)
  part('tail_1', 'tail_0', [0, 34, -37], [-8, 30, -44], [8, 57, -14], ({ sweep, box }) => {
    sweep(
      [
        [0, 34, -38, 5.4, 5.2, 5.4],
        [0, 44, -36, 5.2, 5.0, 5.2],
        [0, 51, -28, 4.9, 4.8, 5.0],
        [0, 53, -18, 4.6, 4.6, 4.8],
      ],
      (x, y, z) => (Math.abs(x) >= 3 ? obsidianHighlight(x, y, z) : obsidianGloss(x, y, z)),
      'scale'
    );
    // Sharp serrated tail crest fins rising overhead to y = 57
    for (const [ry, rz] of [[42, -40], [50, -33], [54, -23]]) {
      box(-2, ry, rz - 2, 2, ry + 3, rz + 2, obsidianHighlight, 'scale');
    }
  }, 'scale');

  // tail_stinger: bulbous venom telson + glowing amber seams + menacing curved stinger (y=60 -> 1.50m!)
  part('tail_stinger', 'tail_1', [0, 53, -18], [-8, 39, -22], [8, 60, 12], ({ ellipsoid, sweep }) => {
    // Swollen armored obsidian venom sac peaking at y=60
    ellipsoid(0, 53, -11, 6.2, 6.6, 7.8, (x, y, z) => {
      if (y >= 56 || Math.abs(x) >= 4.5) return obsidianHighlight(x, y, z);
      return obsidianGloss(x, y, z);
    }, 'scale');
    // Armored crown fin touching y=60
    sweep(
      [
        [0, 56, -15, 2.2, 2.2, 2.4],
        [0, 59, -11, 1.8, 1.6, 2.0],
      ],
      obsidianHighlight,
      'scale'
    );
    // Glowing amber venom seams wrapping the telson bulb (`emissive_rune`)
    sweep(
      [
        [-3.5, 53, -16, 1.3, 1.3, 1.4],
        [-5.2, 53, -10, 1.4, 1.4, 1.4],
        [-2.0, 50, -4, 1.4, 1.3, 1.4],
      ],
      venomAmberHex,
      'emissive_rune'
    );
    sweep(
      [
        [3.5, 53, -16, 1.3, 1.3, 1.4],
        [5.2, 53, -10, 1.4, 1.4, 1.4],
        [2.0, 50, -4, 1.4, 1.3, 1.4],
      ],
      venomAmberHex,
      'emissive_rune'
    );
    // Thick fierce forward-and-down curved scorpion stinger dripping bright amber venom!
    sweep(
      [
        [0, 52.5, -5, 3.2, 3.0, 3.0],
        [0, 51.0, 2, 2.3, 2.2, 2.4],
        [0, 46.5, 7, 1.7, 1.8, 1.8],
        [0, 42.0, 9.5, 1.3, 1.3, 1.3],
      ],
      obsidianGloss,
      'scale'
    );
    // Luminous amber venom blade coating the tip of the needle
    sweep(
      [
        [0, 48.0, 6.2, 1.45, 1.45, 1.45],
        [0, 43.0, 9.5, 1.25, 1.25, 1.25],
        [0, 40.2, 10.5, 1.15, 1.15, 1.15],
      ],
      venomAmberHex,
      'emissive_rune'
    );
  }, 'scale');

  // 4. WIDE SERRATED CRUSHER PINCERS (outstretched to z = +60 -> 2.60m total length!)
  for (const side of ['L', 'R']) {
    const s = side === 'L' ? -1 : 1;
    const armPivot = [s * 12, 15, 18];
    const ax0 = Math.min(s * 8, s * 34);
    const ax1 = Math.max(s * 8, s * 34);
    part(`claw_${side}_arm`, 'torso', armPivot, [ax0, 9, 14], [ax1, 24, 38], ({ sweep, ellipsoid }) => {
      sweep(
        [
          [s * 11, 15, 18, 4.0, 3.6, 4.0],
          [s * 24, 16, 22, 3.8, 3.5, 3.8],
          [s * 29, 17, 34, 4.4, 4.0, 4.4],
        ],
        (x, y, z) => (y >= 17 ? sandstoneLight(x, y, z) : sandstoneMid(x, y, z)),
        'ashlar'
      );
      ellipsoid(s * 25, 18, 22, 3.6, 3.2, 3.6, sandstoneDark, 'ashlar');
    }, 'ashlar');

    const pPivot = [s * 29, 17, 34];
    const px0 = Math.min(s * 12, s * 37);
    const px1 = Math.max(s * 12, s * 37);
    part(`claw_${side}_pincer`, `claw_${side}_arm`, pPivot, [px0, 9, 30], [px1, 28, 60], ({ ellipsoid, sweep, box }) => {
      // Heavy bulbous obsidian palm
      ellipsoid(s * 26, 17.5, 38, 7.6, 6.2, 8.2, (x, y, z) => {
        if (Math.abs(x) >= 31 || y >= 22) return obsidianHighlight(x, y, z);
        return obsidianGloss(x, y, z);
      }, 'scale');
      // Outer fixed scythe blade curving inward to z=60
      sweep(
        [
          [s * 29, 17, 43, 3.6, 3.0, 3.8],
          [s * 29, 17.5, 51, 2.7, 2.3, 3.0],
          [s * 22, 17.5, 58.5, 1.8, 1.8, 2.0],
        ],
        obsidianGloss,
        'scale'
      );
      // Inner movable serrated blade curving out slightly to leave bold V-jaw gap
      sweep(
        [
          [s * 20, 17.5, 42, 3.1, 2.6, 3.4],
          [s * 16.5, 17.5, 50, 2.4, 2.1, 2.8],
          [s * 17.5, 17.5, 57.5, 1.7, 1.7, 1.9],
        ],
        obsidianHighlight,
        'scale'
      );
      // Sharp inner serrated pincer teeth
      for (const tz of [45, 49, 53]) {
        box(s * 26 - 1, 16.5, tz, s * 26 + 1, 18.5, tz + 1, obsidianHighlight, 'scale');
        box(s * 19 - 1, 16.5, tz + 1, s * 19 + 1, 18.5, tz + 2, obsidianHighlight, 'scale');
      }
    }, 'scale');
  }

  // 5. SIX JOINTED CANYON SCORPION LEGS (grounded on 3x2x3 pads at y = 0..1)
  const legs = [
    { idx: 1, zBase: 10, kneeZ: 15, footZ: 18, footX: 35, kneeY: 23 },
    { idx: 2, zBase: 0, kneeZ: -1, footZ: -2, footX: 37, kneeY: 24 },
    { idx: 3, zBase: -10, kneeZ: -16, footZ: -21, footX: 34, kneeY: 22 },
  ];
  for (const side of ['L', 'R']) {
    const s = side === 'L' ? -1 : 1;
    for (const lg of legs) {
      const hip = [s * 13, 14, lg.zBase];
      const lx0 = Math.min(s * 10, s * (lg.footX + 3));
      const lx1 = Math.max(s * 10, s * (lg.footX + 3));
      const lz0 = Math.min(lg.zBase, lg.footZ) - 5;
      const lz1 = Math.max(lg.zBase, lg.footZ) + 5;
      part(`leg_${side}_${lg.idx}`, 'torso', hip, [lx0, 0, lz0], [lx1, lg.kneeY + 5, lz1], ({ sweep, box }) => {
        const knee = [s * (lg.footX - 8), lg.kneeY, lg.kneeZ];
        const mid = [s * (lg.footX - 2), Math.round(lg.kneeY * 0.5), Math.round((lg.kneeZ + lg.footZ) * 0.5)];
        const foot = [s * lg.footX, 2, lg.footZ];
        sweep(
          [
            [s * 12, 14, lg.zBase, 2.8, 2.6, 2.8],
            [s * 20, 19, Math.round((lg.zBase + lg.kneeZ) * 0.5), 2.5, 2.4, 2.5],
            [knee[0], knee[1], knee[2], 2.5, 2.6, 2.5],
            [mid[0], mid[1], mid[2], 2.1, 2.2, 2.1],
            [foot[0], foot[1], foot[2], 1.8, 1.8, 1.8],
          ],
          (x, y, z) => {
            if (Math.abs(y - lg.kneeY) <= 2 || y <= 5) return sandstoneDark(x, y, z);
            return sandstoneMid(x, y, z);
          },
          'ashlar'
        );
        // Solid 2-vox-thick grounded armored tarsus pad at y = 0..1 for LOD0 & LOD1
        box(foot[0] - 2, 0, foot[2] - 2, foot[0] + 2, 2, foot[2] + 2, sandstoneDark, 'ashlar');
      }, 'ashlar');
    }
  }

  const handle = r.complete();
  handle.expressionSpec = EXPRESSION_SPEC;
  handle.speciesTaxonomy = SPECIES_TAXONOMY;
  handle.eyeSockets = EYE_SOCKETS;
  return handle;
}

function createPolymorphicInstance() {
  return new ArticulatedCreatureSculptBase({
    id: ASSET_ID,
    name: ASSET_NAME_ZH,
    nameEn: ASSET_NAME_EN,
    lore: ASSET_LORE_ZH,
    tags: [...ASSET_ENTRY.tags],
    icon: ASSET_ENTRY.iconRecipe.recipeId,
    rigCategory: 'arachnid',
    voxelSize: VOXEL_SIZE_METERS,
    combatStats: {
      level: 8,
      maxHp: 142,
      ac: 17,
      speed: 9.5,
      abilities: { STR: 19, DEX: 14, CON: 17, INT: 3, WIS: 12, CHA: 7 },
      actions: ['amber_venom_impale', 'serrated_pincer_crush', 'dune_burrow_ambush'],
      xpReward: 1250,
    },
    buildRigFn() {
      return buildSandstoneDuneScorpionKingVisual();
    },
    animateRigFn(rigHandle, animState = 'idle', elapsed = 0) {
      return rigHandle?.animate?.(elapsed, animState) ?? null;
    },
  });
}

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  name: ASSET_NAME_ZH,
  nameEn: ASSET_NAME_EN,
  lore: ASSET_LORE_ZH,
  category: 'creature',
  domain: 'fauna',
  baseClass: 'ArticulatedCreatureSculptBase',
  craftTier: MASTER,
  subBiomeId: BIOME_ID,
  subBiomes: Object.freeze([BIOME_ID, 'red_mesa']),
  tier: 3,
  isApexBoss: true,
  tags: Object.freeze(['fauna', 'creature', 'apex_boss', 'mini_boss', 'scorpion', 'desert', 'arachnid', BIOME_ID, 'red_mesa']),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  bounds: DEFAULT_BOUNDS,
  colliders: COLLIDERS,
  budget: Object.freeze({
    category: 'creature',
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: 160,
    declaredPrimitives: 16,
    maxVertices: 8000,
    declaredVertices: 7200,
    maxDrawCalls: 4,
    declaredDrawCalls: 2,
    sharedMaterialKeys: Object.freeze(['ashlar', 'scale', 'emissive_rune', 'eye_cornea']),
    instanced: false,
    voxelSizeMeters: VOXEL_SIZE_METERS,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
  }),
  iconRecipe: Object.freeze({
    recipeId: `icon_${ASSET_ID}`,
    assetId: ASSET_ID,
    track: 'atlas',
    projection: 'orthographic',
    geometryId: `geo_${ASSET_ID}`,
    azimuthDeg: 40,
    elevationDeg: 24,
    bakeResolutionPx: 256,
    outputSizePx: 128,
    cameraFramingRatio: 0.85,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
  }),
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpec: EXPRESSION_SPEC,
  speciesTaxonomy: SPECIES_TAXONOMY,
  variantMatrix: VARIANT_MATRIX,
  creatureMeta: Object.freeze({
    rigCategory: 'arachnid',
    sizeTier: 'large',
    voxelSizeMeters: VOXEL_SIZE_METERS,
    plainNamingVerified: true,
    bodyProfile: Object.freeze({
      raceId: ASSET_ID,
      stature: 1.5,
      width: 1.85,
      bodyLength: 2.6,
      footPlaneY: 0,
    }),
    sockets: SOCKETS,
    colliders: COLLIDERS,
    animateStates: AVAILABLE_ACTIONS,
    motionFit: MOTION_FIT,
    eyeProfile: EYE_PROFILE,
    intelligenceTier: 'Instinct',
    tier: 3,
  }),
  get polymorphicInstance() {
    return createPolymorphicInstance();
  },
  createInstance: createPolymorphicInstance,
  buildVisual: buildSandstoneDuneScorpionKingVisual,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
