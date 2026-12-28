/**
 * @file src/content/packs/fauna/underdark_and_abyss_monsters/cfam_udk_abyssal_hook_horror.js
 * Subterranean predator for `underdark_mycelium_cavern`:
 *   Abyssal Hook Horror (~2.15m tall).
 *
 * Sculptural anatomy:
 * - Hunched subterranean chitin-plated cavern predator in an aggressive
 *   digitigrade raptor crouch (`scale`).
 * - Ribbed pale-slate overlapping arched dorsal carapace shell with dark
 *   indigo-charcoal segment seams and ivory-bone dorsal keel spikes (`plaster`).
 * - Vulture-like hunched armored head projecting into a razor-sharp curved
 *   obsidian beak (`scale`), furrowed brow hood, and burning amber-gold eyes
 *   (`eye_cornea`, 2 voxels deep in Z).
 * - Sweeping curved ivory-bone scythe-hook forearms (`plaster`) arching boldly
 *   outward, forward, and sharply down from dark chitin cuffs.
 * - Spiked chitin counterbalance tail folded into `pelvis` and splayed
 *   3-clawed cavern talons grounded at `minY === 0` at LOD0 and LOD1.
 * - Pure JS (zero `three` imports), zero non-canonical materials, 6-connected
 *   bones, strict `drawCalls <= 18`.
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

export const ASSET_ID = 'cfam_udk_abyssal_hook_horror';
export const BIOME_ID = 'underdark_mycelium_cavern';
const ASSET_NAME_ZH = '深渊钩恐魔';
const ASSET_NAME_EN = 'Abyssal Hook Horror';
const ASSET_LORE_ZH =
  '潜伏幽暗菌窟岩壁间的狰狞甲壳掠食者，苍灰棱脊背甲高高弓起，鹫首般的前颅生出漆黑弯钩曜石喙，双臂末端化作巨型森白骨镰，挥掠间足以撕裂重铠。';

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
  'eye_luminous',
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
  return (name, parent, pivot, lo, hi, drawFn, defaultMat = 'scale') => {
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

// Pale blue-slate ribbed dorsal chitin, dark indigo-charcoal joints, obsidian beak & ivory bone hooks
const shellPale = paint('scale', 0x9aaec0, { variance: 0.06 });
const shellSlate = paint('scale', 0x6f8296, { variance: 0.07 });
const chitinDark = paint('scale', 0x262e3a, { variance: 0.07 });
const obsidianBeak = paint('scale', 0x13161e, { variance: 0.05 });
const obsidianEdge = paint('scale', 0x3a4354, { variance: 0.05 });
const boneIvory = paint('plaster', 0xe5dfd0, { variance: 0.05 });
const boneBase = paint('plaster', 0xb3aa96, { variance: 0.06 });

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'arachnid_insect',
  archetype: 'gaunt_biped',
  intelligenceTier: 'Cunning',
  dignityTier: 'ApexPredator',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Slit',
  nocturnalDilate: true,
  nightGlow: 0.9,
  moodTint: Object.freeze([1.0, 0.82, 0.34]),
});
export const eyeProfile = EYE_PROFILE;

export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.125, -0.025, 0.125]),
      max: Object.freeze([-0.05, 0.05, 0.2]),
    }),
    center: Object.freeze([-0.0875, 0.0125, 0.1625]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: VOXEL_SIZE_METERS,
    pupilShape: 'GlowingCore',
    irisHex: '#ffd152',
    eyelidHex: '#262e3a',
    nocturnal: true,
    lod0Style: 'option2_flush_rpg',
    lod1Style: 'option1_micro_iris',
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.05, -0.025, 0.125]),
      max: Object.freeze([0.125, 0.05, 0.2]),
    }),
    center: Object.freeze([0.0875, 0.0125, 0.1625]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: VOXEL_SIZE_METERS,
    pupilShape: 'GlowingCore',
    irisHex: '#ffd152',
    eyelidHex: '#262e3a',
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
      lashHex: '#12151c',
      eyelidHex: '#2b3340',
    },
    mouth: {
      bone: 'head',
      lipHex: '#171b24',
      backingHex: '#0d0f14',
    },
    overlays: {
      eyeGlow01: 0.9,
      eyeGlowHex: '#ffd152',
    },
  },
});
export const expressionSpec = EXPRESSION_SPEC;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'attack_claw_l',
  'attack_claw_r',
  'special',
  'roar',
  'hit_flinch',
  'stagger',
  'backstep',
  'death',
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'biped',
  anatomicalPreset: 'humanoid',
  bendSign: 1,
  attackStyle: 'feline_pounce_rake',
  intelligenceTier: 'Cunning',
  eyeProfile: EYE_PROFILE,
  emergentActions: Object.freeze(['flee_panic']),
  idle: 'prowl',
  strideHz: 1.05,
  sway: 0.08,
  lateral: 0.036,
  counter: 0.18,
  crestLag: 0.2,
  breathHz: 0.42,
  breath: 0.015,
  curiosity: 0.2,
  windup: 0.36,
  strike: 0.16,
  recovery: 0.44,
});

const UP_AXIS = Object.freeze([0, 1, 0]);
const FWD_AXIS = Object.freeze([0, 0, 1]);

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'humanoid',
  contacts: Object.freeze([
    Object.freeze({ id: 'L', chain: Object.freeze(['leg_L_upper', 'leg_L_lower']), at: Object.freeze([0, -0.45, 0.05]), up: UP_AXIS, forward: FWD_AXIS }),
    Object.freeze({ id: 'R', chain: Object.freeze(['leg_R_upper', 'leg_R_lower']), at: Object.freeze([0, -0.45, 0.05]), up: UP_AXIS, forward: FWD_AXIS }),
  ]),
  anchors: Object.freeze([
    Object.freeze({ id: 'muzzle', bone: 'head', at: Object.freeze([0, -0.02, 0.32]), up: UP_AXIS, forward: FWD_AXIS }),
    Object.freeze({ id: 'back', bone: 'torso', at: Object.freeze([0, 0.44, -0.35]), up: UP_AXIS, forward: FWD_AXIS }),
    Object.freeze({ id: 'seat', bone: 'pelvis', at: Object.freeze([0, -0.04, -0.14]), up: UP_AXIS, forward: FWD_AXIS }),
  ]),
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    key: 'abyssal_hook_horror',
    look: Object.freeze({ familyId: 'hook_horror', rank: 'elite', form: 'slate_chitin', regional: BIOME_ID }),
    structuralSummary: 'Hunched cavern chitin predator with ribbed pale-slate dorsal shell, curved obsidian vulture beak, burning amber eyes, and sweeping ivory bone-hook scythe forearms.',
  }),
]);

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.95, y: 0, z: -0.825 }),
  max: Object.freeze({ x: 0.95, y: 2.15, z: 0.925 }),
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
    tag: 'underdark_predator_hitbox',
    bounds: DEFAULT_BOUNDS,
  }),
]);

const SOCKETS = Object.freeze([
  Object.freeze({ id: 'socket_hook_l', bone: 'arm_L_lower', offset: Object.freeze({ x: -0.15, y: -0.58, z: 0.42 }) }),
  Object.freeze({ id: 'socket_hook_r', bone: 'arm_R_lower', offset: Object.freeze({ x: 0.15, y: -0.58, z: 0.42 }) }),
  Object.freeze({ id: 'socket_beak', bone: 'head', offset: Object.freeze({ x: 0, y: -0.04, z: 0.44 }) }),
]);

// Draw calls: pelvis(1) + torso(2) + neck(1) + head(2) + upper arms(2) + lower arms(4) + legs(4) = 16 <= 18
export function buildAbyssalHookHorrorVisual(ctx = {}) {
  const r = rig(ASSET_ID, VOXEL_SIZE_METERS, 'biped', ctx, {
    lodStep: 2,
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
    limits: {
      torso: { rx: [-0.22, 0.3], ry: [-0.26, 0.26], rz: [-0.14, 0.14], bend: 0.32 },
      neck: { rx: [-0.34, 0.4], ry: [-0.38, 0.38], rz: [-0.22, 0.22], bend: 0.44 },
      head: { rx: [-0.36, 0.42], ry: [-0.46, 0.46], rz: [-0.22, 0.22], bend: 0.48 },
      arm_L_upper: { rx: [-1.15, 0.72], ry: [-0.44, 0.44], rz: [-0.55, 0.38] },
      arm_R_upper: { rx: [-1.15, 0.72], ry: [-0.44, 0.44], rz: [-0.38, 0.55] },
      arm_L_lower: { rx: [-1.05, 0.28], ry: [-0.3, 0.3], rz: [-0.24, 0.24] },
      arm_R_lower: { rx: [-1.05, 0.28], ry: [-0.3, 0.3], rz: [-0.24, 0.24] },
    },
    solve(n, t, clip) {
      if (clip === 'roar' || clip === 'special') {
        const shriek = Math.sin(t * 7.0);
        if (n.name === 'arm_L_upper' || n.name === 'arm_R_upper') {
          n.rotation.x -= 0.52;
          n.rotation.z += n.side * (0.42 + 0.1 * shriek);
        }
        if (n.name === 'head') n.rotation.x -= 0.28;
      } else if (clip === 'attack' || clip === 'attack_claw_l' || clip === 'attack_claw_r') {
        const slash = Math.max(0, Math.sin(t * 5.6));
        if (clip !== 'attack_claw_r' && n.name === 'arm_L_upper') n.rotation.x -= 0.96 * slash;
        if (clip !== 'attack_claw_l' && n.name === 'arm_R_upper') n.rotation.x -= 0.96 * slash;
        if (n.name === 'arm_L_lower' || n.name === 'arm_R_lower') n.rotation.x += 0.18 * slash;
      }
    },
  });

  const part = makeWorldSculptor(r.bone);

  // 1. PELVIS ([0, 34, -8]) - Armored chitin rump + short spiked counterbalance tail
  part('pelvis', 'root', [0, 34, -8], [-15, 23, -33], [15, 44, 6], ({ ellipsoid, sweep }) => {
    ellipsoid(0, 34.5, -8, 11.4, 7.6, 9.2, chitinDark, 'scale');
    ellipsoid(0, 39.5, -8, 12.2, 4.8, 9.8, shellSlate, 'scale');
    // Spiked curving counterbalance tail extending back to z = -33
    sweep(
      [
        [0, 34, -14, 5.4, 4.8, 5.2],
        [0, 31, -22, 3.8, 3.6, 4.2],
        [0, 29, -30, 2.2, 2.2, 2.6],
      ],
      (x, y, z) => (y >= 32 || Math.abs(x) >= 3 ? shellSlate(x, y, z) : chitinDark(x, y, z)),
      'scale'
    );
    // Tail ridge fin plates
    for (const [ty, tz] of [[36, -18], [33, -24], [31, -29]]) {
      sweep([[0, ty, tz, 1.5, 1.4, 1.6], [0, ty + 3.0, tz - 1.5, 1.0, 1.2, 1.2]], shellPale, 'scale');
    }
  }, 'scale');

  // 2. TORSO ([0, 42, -5]) - Heavily hunched raptor torso + RIBBED PALE-SLATE DORSAL SHELL peaking at y=86 (2.15m!)
  part('torso', 'pelvis', [0, 42, -5], [-21, 38, -28], [21, 86, 17], ({ sweep, ellipsoid, box }) => {
    // Lean dark-chitin underbelly core tilted sharply forward
    sweep(
      [
        [0, 41, -7, 10.6, 6.8, 9.2],
        [0, 52, -2, 12.5, 7.8, 10.6],
        [0, 63, 4, 13.8, 8.2, 10.8],
        [0, 70, 8, 10.4, 6.4, 8.4],
      ],
      chitinDark,
      'scale'
    );

    // Ribbed armored chest keel plates
    for (const ry of [47, 53, 59, 65]) {
      const rz = 4 + (ry - 47) * 0.4;
      ellipsoid(0, ry, rz, 9.2, 1.9, 5.2, shellSlate, 'scale');
    }

    // 6 overlapping curved RIBBED PALE-SLATE DORSAL CARAPACE SHELL PLATES peaking at y=86!
    const plates = [
      { y: 74, z: -4, w: 14.2, rx: 14.8, d: 6.4, spineH: 85.5 },
      { y: 69, z: -10, w: 16.0, rx: 16.2, d: 6.8, spineH: 83.0 },
      { y: 63, z: -14, w: 15.6, rx: 15.8, d: 6.6, spineH: 77.0 },
      { y: 56, z: -16, w: 14.2, rx: 14.6, d: 6.0, spineH: 69.0 },
      { y: 49, z: -16, w: 12.4, rx: 13.0, d: 5.4, spineH: 60.0 },
      { y: 43, z: -14, w: 10.8, rx: 11.4, d: 4.8, spineH: 52.0 },
    ];
    for (let i = 0; i < plates.length; i += 1) {
      const p = plates[i];
      // Dark seam groove between overlapping dorsal segments
      ellipsoid(0, p.y - 1.5, p.z - 2.0, p.rx - 0.5, 4.2, p.d + 0.5, chitinDark, 'scale');
      // Pale-slate vaulted ribbed carapace hood plate
      ellipsoid(0, p.y + 1.4, p.z, p.rx, 5.2, p.d, (x, y, z) => {
        const rib = Math.cos(x * 0.85);
        if (y >= p.y + 4.0 && rib > 0.2) return shellPale(x, y, z);
        return i % 2 === 0 ? shellPale(x, y, z) : shellSlate(x, y, z);
      }, 'scale');
      // Sharp swept-back ivory-bone dorsal keel spike (`plaster`)
      sweep(
        [
          [0, p.y + 4.0, p.z - 1.0, 2.2, 2.2, 2.4],
          [0, p.spineH - 2.5, p.z - 4.5, 1.5, 1.6, 1.8],
          [0, p.spineH, p.z - 7.0, 1.0, 1.1, 1.2],
        ],
        (x, y) => (y >= p.spineH - 3 ? boneIvory(x, y, 0) : boneBase(x, y, 0)),
        'plaster'
      );
    }

    // Thick armored chitin shoulder sockets
    for (const s of [-1, 1]) {
      ellipsoid(s * 14.5, 63, 4.5, 6.0, 6.0, 6.4, shellSlate, 'scale');
      box(s * 14, 67, 1, s * 19, 71, 8, shellPale, 'scale');
    }
  }, 'scale');

  // 3. NECK ([0, 68, 10]) - Ribbed arched forward vulture-like predator neck
  part('neck', 'torso', [0, 68, 10], [-9, 60, 4], [9, 76, 19], ({ sweep }) => {
    sweep(
      [
        [0, 68, 9, 6.2, 5.8, 5.6],
        [0, 67.5, 15, 5.2, 5.0, 5.2],
      ],
      (x, y, z) => (y >= 69 ? shellSlate(x, y, z) : chitinDark(x, y, z)),
      'scale'
    );
  }, 'scale');

  // 4. HEAD ([0, 68, 16]) - Vulture-like pale-slate armored skull + sharp curved OBSIDIAN BEAK + amber eyes
  // Even-aligned lo[0]=-14, lo[1]=56, lo[2]=8 so downsample(2) keeps BOTH eyes blazing symmetric at LOD1!
  part('head', 'neck', [0, 68, 16], [-14, 56, 8], [14, 80, 38], ({ ellipsoid, sweep, box }) => {
    // Sleek raptor cranium & overhanging pale-slate armored brow hood
    ellipsoid(0, 69.5, 18.0, 7.6, 6.2, 7.8, (x, y, z) => (y >= 70 ? shellPale(x, y, z) : shellSlate(x, y, z)), 'scale');
    // Swept-back angular cheek/ear carapace crests for unmistakable vulture/horror silhouette
    for (const s of [-1, 1]) {
      sweep(
        [
          [s * 5.8, 71, 16, 2.2, 2.2, 2.4],
          [s * 9.5, 74, 12, 1.8, 1.8, 2.0],
          [s * 11.2, 76, 9, 1.2, 1.3, 1.4],
        ],
        shellPale,
        'scale'
      );
    }
    // Dark armored face frame below pale brow
    ellipsoid(0, 67.0, 21.5, 5.8, 4.4, 4.8, chitinDark, 'scale');

    // Burning narrow amber-gold subterranean eyes: full aligned 2-vox-thick blocks on BOTH sides!
    // Left eye x=-6..-3 (local 8..11 -> LOD1 cells 4,5), Right eye x=3..6 (local 17..20)
    // Use [-6..-3] and [2..5] or widen symmetrically proud in Z (22..25) so neither side gets culled!
    box(-6, 68, 20, -2, 71, 22, chitinDark, 'scale');
    box(2, 68, 20, 6, 71, 22, chitinDark, 'scale');
    box(-6, 68, 22, -3, 71, 25, (x, y) => (y >= 70 && x <= -4 && x >= -5 ? 0xfff8c8 : 0xffc633), 'eye_luminous');
    box(2, 68, 22, 5, 71, 25, (x, y) => (y >= 70 && x >= 3 && x <= 4 ? 0xfff8c8 : 0xffc633), 'eye_luminous');

    // Razor-sharp curved OBSIDIAN VULTURE BEAK projecting forward to z=36 & hooking down!
    sweep(
      [
        [0, 67.2, 22.0, 4.4, 3.6, 4.2],
        [0, 66.5, 28.0, 3.1, 2.8, 3.2],
        [0, 64.2, 33.2, 2.0, 2.2, 2.2],
        [0, 60.0, 35.4, 1.3, 1.7, 1.4],
        [0, 57.5, 34.4, 1.0, 1.2, 1.1],
      ],
      (x, y, z) => (y >= 67 || z >= 32 ? obsidianEdge(x, y, z) : obsidianBeak(x, y, z)),
      'scale'
    );
    // Lower hooked obsidian mandible leaving snarling gape!
    sweep(
      [
        [0, 63.0, 22.0, 3.2, 1.9, 3.2],
        [0, 61.5, 27.5, 2.2, 1.6, 2.4],
        [0, 60.8, 30.8, 1.4, 1.2, 1.4],
      ],
      obsidianBeak,
      'scale'
    );
  }, 'scale');

  // 5. SWEEPING CURVED BONE-HOOK FOREARMS (massive ivory mantis scythe blades!)
  for (const side of ['L', 'R']) {
    const s = side === 'L' ? -1 : 1;
    const ax0 = Math.min(s * 12, s * 38);
    const ax1 = Math.max(s * 12, s * 38);
    part(`arm_${side}_upper`, 'torso', [s * 15, 63, 4], [ax0, 38, -8], [ax1, 70, 14], ({ sweep, ellipsoid }) => {
      ellipsoid(s * 15, 63, 4, 5.2, 5.2, 5.4, shellSlate, 'scale');
      sweep(
        [
          [s * 16, 62, 4, 4.6, 4.6, 4.8],
          [s * 24, 52, -1, 4.2, 4.0, 4.4],
          [s * 29, 42, -2, 4.0, 3.8, 4.2],
        ],
        (x, y, z) => (y >= 54 ? shellSlate(x, y, z) : chitinDark(x, y, z)),
        'scale'
      );
    }, 'scale');

    part(`arm_${side}_lower`, `arm_${side}_upper`, [s * 29, 42, -2], [ax0 - 2, 12, -8], [ax1 + 2, 54, 38], ({ sweep, ellipsoid }) => {
      // Heavy ribbed chitin forearm cuff
      sweep(
        [
          [s * 29, 42, -2, 4.2, 4.2, 4.4],
          [s * 31, 35, 7, 4.4, 4.2, 4.6],
          [s * 30, 30, 15, 4.2, 4.0, 4.4],
        ],
        (x, y, z) => (y >= 36 ? shellSlate(x, y, z) : chitinDark(x, y, z)),
        'scale'
      );
      // Elbow spur ridge
      ellipsoid(s * 31.5, 42, -4.5, 2.6, 3.4, 3.0, shellPale, 'scale');

      // MASSIVE SWEEPING CURVED IVORY BONE-HOOK SCYTHE (`plaster`) curving out to z=36.5 & down to y=14!
      sweep(
        [
          [s * 30, 30, 15, 4.0, 4.5, 4.0],
          [s * 33, 34, 24.5, 3.2, 4.8, 3.5],
          [s * 31, 31.5, 33, 2.5, 4.0, 2.9],
          [s * 25.5, 24, 36.2, 1.9, 2.8, 2.2],
          [s * 19, 15.5, 34.0, 1.4, 1.8, 1.6],
        ],
        (x, y, z) => {
          if (z >= 25 || y <= 25) return boneIvory(x, y, z);
          return boneBase(x, y, z);
        },
        'plaster'
      );
      // Secondary jagged dorsal sickle barb near wrist cuff
      sweep(
        [
          [s * 31, 33, 18, 2.2, 2.6, 2.2],
          [s * 33, 41, 22, 1.5, 1.8, 1.6],
          [s * 32, 46, 25, 1.1, 1.2, 1.2],
        ],
        boneIvory,
        'plaster'
      );
    }, 'scale');
  }

  // 6. DIGITIGRADE CHITIN RAPTOR LEGS (grounded on splayed 3-clawed cavern talons at y = 0..2!)
  for (const side of ['L', 'R']) {
    const s = side === 'L' ? -1 : 1;
    const lx0 = Math.min(s * 3, s * 22);
    const lx1 = Math.max(s * 3, s * 22);
    part(`leg_${side}_upper`, 'pelvis', [s * 10, 33, -8], [lx0, 16, -16], [lx1, 39, 9], ({ sweep }) => {
      sweep(
        [
          [s * 10, 34, -8, 5.8, 5.6, 5.8],
          [s * 12, 26, -1, 5.0, 4.8, 5.2],
          [s * 13, 19, 4, 4.4, 4.4, 4.4],
        ],
        (x, y, z) => (y >= 26 ? shellSlate(x, y, z) : chitinDark(x, y, z)),
        'scale'
      );
    }, 'scale');

    part(`leg_${side}_lower`, `leg_${side}_upper`, [s * 13, 19, 4], [lx0 - 3, 0, -15], [lx1 + 3, 22, 15], ({ sweep, box }) => {
      // Reverse-jointed digitigrade shin sweeping back then forward to foot
      sweep(
        [
          [s * 13, 19, 4, 4.2, 4.2, 4.2],
          [s * 13.5, 11, -5, 3.8, 3.8, 4.0],
          [s * 13.5, 3.5, -1, 4.6, 3.4, 5.2],
        ],
        chitinDark,
        'scale'
      );
      // Solid grounded ankle pad (y = 0..2 for LOD0 & LOD1!)
      box(s * 13.5 - 4, 0, -6, s * 13.5 + 4, 2, 4, chitinDark, 'scale');
      // 3 splayed gripping raptor talon toes + rear dew-claw heel
      box(s * 13.5 - 5, 0, 3, s * 13.5 - 3, 2, 11, shellSlate, 'scale');
      box(s * 13.5 - 1, 0, 4, s * 13.5 + 1, 2, 12, shellPale, 'scale');
      box(s * 13.5 + 3, 0, 3, s * 13.5 + 5, 2, 11, shellSlate, 'scale');
      box(s * 13.5 - 2, 0, -11, s * 13.5 + 2, 2, -5, shellSlate, 'scale');
    }, 'scale');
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
    rigCategory: 'biped',
    voxelSize: VOXEL_SIZE_METERS,
    combatStats: {
      level: 7,
      maxHp: 124,
      ac: 16,
      speed: 10.0,
      abilities: { STR: 18, DEX: 15, CON: 16, INT: 6, WIS: 13, CHA: 6 },
      actions: ['dual_hook_rend', 'obsidian_beak_snap', 'cavern_leap'],
      xpReward: 1050,
    },
    buildRigFn() {
      return buildAbyssalHookHorrorVisual();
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
  subBiomes: Object.freeze([BIOME_ID]),
  tier: 3,
  isApexBoss: true,
  tags: Object.freeze(['fauna', 'creature', 'monster', 'underdark', 'hook_horror', 'chitin', 'biped', BIOME_ID]),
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
    declaredPrimitives: 13,
    maxVertices: 10000,
    declaredVertices: 6800,
    maxDrawCalls: 4,
    declaredDrawCalls: 2,
    sharedMaterialKeys: Object.freeze(['scale', 'plaster', 'eye_luminous']),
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
    azimuthDeg: 36,
    elevationDeg: 18,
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
    rigCategory: 'biped',
    sizeTier: 'large',
    voxelSizeMeters: VOXEL_SIZE_METERS,
    plainNamingVerified: true,
    bodyProfile: Object.freeze({
      raceId: ASSET_ID,
      stature: 2.15,
      shoulderWidth: 1.85,
      bodyLength: 1.75,
      footPlaneY: 0,
    }),
    sockets: SOCKETS,
    colliders: COLLIDERS,
    animateStates: AVAILABLE_ACTIONS,
    motionFit: MOTION_FIT,
    eyeProfile: EYE_PROFILE,
    intelligenceTier: 'Cunning',
    tier: 3,
  }),
  get polymorphicInstance() {
    return createPolymorphicInstance();
  },
  createInstance: createPolymorphicInstance,
  buildVisual: buildAbyssalHookHorrorVisual,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
