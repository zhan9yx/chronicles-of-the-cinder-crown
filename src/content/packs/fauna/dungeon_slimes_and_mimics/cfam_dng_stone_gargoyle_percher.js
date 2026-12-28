/**
 * @file src/content/packs/fauna/dungeon_slimes_and_mimics/cfam_dng_stone_gargoyle_percher.js
 * Classic fantasy gothic dungeon sentinel for `cinder_charred_thicket`:
 *   Stone Gargoyle Percher (~1.65m wide x 1.85m tall).
 *
 * Sculptural anatomy:
 * - Hunched weathered gothic limestone gargoyle (`pelvis`, `torso`, `head`) with
 *   deep ashlar stone chisel coursing, ribcage musculature, dark slate dorsal
 *   ridge crest, and olive lichen-moss mantle tufts (`foliage`).
 * - Horned demon-brow visage framed by sweeping ridged ram-like stone horns,
 *   snarling carved fangs, and blazing crimson ember eyes (`emissive_rune`,
 *   2 voxels deep in Z, even-aligned for symmetric LOD1 survival).
 * - Dramatic swept gothic bat-stone wings (`wing_l`, `wing_r`) built from arched
 *   limestone finger-struts with thumb-claws and scalloped weathered slate
 *   stone membranes rising sharply to y = 74 (~1.85m tall, ~1.65m wingspan).
 * - Hunched muscular forelimbs ending in curled dark-slate talons (`arm_l`,
 *   `arm_r`), curling spade-tipped gothic stone tail (`tail`), and digitigrade
 *   stone haunches planted on 3-vox-thick splayed 3-claw feet (`leg_l`, `leg_r`,
 *   `minY === 0` at LOD0 and LOD1).
 * - Pure JS (zero `three` imports), canonical non-matte materials only,
 *   6-connected bones, strict `drawCalls <= 18`.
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

export const ASSET_ID = 'cfam_dng_stone_gargoyle_percher';
export const BIOME_ID = 'cinder_charred_thicket';
const ASSET_NAME_ZH = '石翼石像鬼';
const ASSET_NAME_EN = 'Stone Gargoyle Percher';
const ASSET_LORE_ZH =
  '蹲伏于焦枯废墟与哥特断墙尖顶的石灰岩石像鬼守卫，宽阔蝙蝠石翼高高扬起，生角恶面下燃烧着殷红余烬双目，石爪弯曲如钩，长尾末端收成锋利矛刃。';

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
  'eye_luminous',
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

      const point = (x, y, z, col, mat = safeDef) => {
        const ix = Math.round(x);
        const iy = Math.round(y);
        const iz = Math.round(z);
        if (!inLat(ix, iy, iz)) return;
        const c = resolveCol(col, ix, iy, iz);
        if (c != null) g.set(ix - ox, iy - oy, iz - oz, c, checkMat(mat, safeDef));
      };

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
              if (c != null) g.set(x - ox, y - oy, izClamp(z, lo[2], hi[2]) - oz, c, mk);
            }
          }
        }
      };

      const izClamp = (v, a, b) => (v < a ? a : v > b ? b : v);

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

      const membraneQuad = (a, b, c, d, scallopAmp, col, mat = safeDef) => {
        const mk = checkMat(mat, safeDef);
        const stepsU = 40;
        const stepsV = 32;
        for (let iu = 0; iu <= stepsU; iu += 1) {
          const u = iu / stepsU;
          // Scalloped gothic bat-wing trailing edge between c and d
          const scallop = scallopAmp * Math.sin(Math.PI * u);
          for (let iv = 0; iv <= stepsV; iv += 1) {
            const v = iv / stepsV;
            const topX = a[0] + (b[0] - a[0]) * u;
            const topY = a[1] + (b[1] - a[1]) * u;
            const topZ = a[2] + (b[2] - a[2]) * u;
            const botX = d[0] + (c[0] - d[0]) * u;
            const botY = d[1] + (c[1] - d[1]) * u + scallop;
            const botZ = d[2] + (c[2] - d[2]) * u;
            const px = Math.round(topX + (botX - topX) * v);
            const py = Math.round(topY + (botY - topY) * v);
            const pz = Math.round(topZ + (botZ - topZ) * v);
            // Solid 2x2 XY-plane overlap & 2-voxel Z thickness eliminates all membrane pinholes!
            for (const dx of [0, px >= 0 ? -1 : 1]) {
              for (const dz of [0, -1]) {
                if (inLat(px + dx, py, pz + dz)) {
                  const colVal = resolveCol(col, px + dx, py, pz + dz, u, v);
                  if (colVal != null) g.set(px + dx - ox, py - oy, pz + dz - oz, colVal, mk);
                }
              }
            }
          }
        }
      };

      drawFn({ g, point, box, ellipsoid, sweep, membraneQuad });
      g.pruneFloatingVoxels({ policy: 'largest_component' });
    });
  };
}

// Weathered gothic limestone, dark slate talons & wing membranes, moss tufts & crimson ember eyes
const limeLight = paint('ashlar', 0xa6a298, { courseH: 4, blockW: 6, blockD: 6, variance: 0.07 });
const limeMid = paint('ashlar', 0x7a7770, { courseH: 4, blockW: 6, blockD: 6, variance: 0.08 });
const limeDark = paint('ashlar', 0x4f4e4b, { courseH: 4, blockW: 6, blockD: 6, variance: 0.07 });
const hornSlate = paint('ashlar', 0x33343a, { courseH: 3, blockW: 5, blockD: 5, variance: 0.06 });
const slateWing = paint('ashlar', 0x4b4e54, { courseH: 4, blockW: 6, blockD: 6, variance: 0.08 });
const slateEdge = paint('ashlar', 0x313338, { courseH: 3, blockW: 5, blockD: 5, variance: 0.06 });
const clawDark = paint('ashlar', 0x26282e, { courseH: 3, blockW: 4, blockD: 4, variance: 0.05 });
const mossDark = paint('plaster', 0x32452a, { variance: 0.09 });
const mossLight = paint('plaster', 0x526b3f, { variance: 0.08 });

function stoneBodyColor(x, y, z) {
  const seam = Math.sin(y * 0.45 + Math.atan2(z, x) * 2.0);
  if (y <= 10 || seam < -0.58) return limeDark(x, y, z);
  if (y >= 46 || seam > 0.42 || z >= 7) return limeLight(x, y, z);
  return limeMid(x, y, z);
}

function emberEyeColor(x, y) {
  const ax = Math.abs(x);
  // Wide symmetric crimson-amber ember eyes spanning |x| = 4..6 so BOTH eyes win LOD1 2x2 pools!
  if (y === 53 && ax === 5) return 0xfff0a8;
  if (y === 53 && ax >= 4) return 0xff5a1f;
  if (y === 52 && ax === 4) return 0xff3b1f;
  return 0xd91818;
}

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'golem_construct',
  archetype: 'winged_biped',
  intelligenceTier: 'Low',
  dignityTier: 'Sentinel',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Slit',
  nocturnalDilate: true,
  nightGlow: 0.98,
  moodTint: Object.freeze([1.0, 0.22, 0.1]),
});
export const eyeProfile = EYE_PROFILE;

export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.15, 0.075, 0.175]),
      max: Object.freeze([-0.05, 0.15, 0.275]),
    }),
    center: Object.freeze([-0.1, 0.1125, 0.225]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: VOXEL_SIZE_METERS,
    pupilShape: 'GlowingCore',
    irisHex: '#ff3b1f',
    eyelidHex: '#4f4e4b',
    nocturnal: true,
    lod0Style: 'option2_flush_rpg',
    lod1Style: 'option1_micro_iris',
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.05, 0.075, 0.175]),
      max: Object.freeze([0.15, 0.15, 0.275]),
    }),
    center: Object.freeze([0.1, 0.1125, 0.225]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: VOXEL_SIZE_METERS,
    pupilShape: 'GlowingCore',
    irisHex: '#ff3b1f',
    eyelidHex: '#4f4e4b',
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
      lashHex: '#26282e',
      eyelidHex: '#595854',
    },
    mouth: {
      bone: 'head',
      lipHex: '#4f4e4b',
      backingHex: '#1e1d1c',
    },
    overlays: {
      eyeGlow01: 0.96,
      eyeGlowHex: '#ff3b1f',
    },
  },
});
export const expressionSpec = EXPRESSION_SPEC;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'takeoff',
  'fly_flap',
  'fly_glide',
  'land',
  'attack',
  'special',
  'roar',
  'hit_flinch',
  'stagger',
  'death',
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'avian_winged',
  anatomicalPreset: 'digitigrade_biped',
  bendSign: -1,
  attackStyle: 'raptor_talon_dive',
  intelligenceTier: 'Low',
  eyeProfile: EYE_PROFILE,
  emergentActions: Object.freeze(['perch', 'doze']),
  idle: 'perch',
  strideHz: 0.95,
  sway: 0.055,
  lateral: 0.025,
  counter: 0.09,
  tailLag: 0.24,
  breathHz: 0.34,
  breath: 0.01,
  curiosity: 0.16,
  windup: 0.42,
  strike: 0.18,
  recovery: 0.46,
});

export const MOTION_FIT = undefined;

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    key: 'cinder_stone_gargoyle',
    look: Object.freeze({
      familyId: 'stone_gargoyle_percher',
      rank: 'elite',
      form: 'gothic_limestone_sentinel',
      regional: BIOME_ID,
    }),
    structuralSummary:
      'Hunched weathered gothic limestone gargoyle with olive lichen moss, demon-horned brow, blazing crimson ember eyes, swept scalloped bat-stone wings, curled stone talons, and spade-tipped tail.',
  }),
]);

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.8375, y: 0, z: -0.55 }),
  max: Object.freeze({ x: 0.8375, y: 1.875, z: 0.55 }),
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
    tag: 'stone_gargoyle_hitbox',
    bounds: DEFAULT_BOUNDS,
  }),
]);

const SOCKETS = Object.freeze([
  Object.freeze({ id: 'socket_claw_l', bone: 'arm_l', offset: Object.freeze({ x: -0.05, y: -0.5, z: 0.16 }) }),
  Object.freeze({ id: 'socket_claw_r', bone: 'arm_r', offset: Object.freeze({ x: 0.05, y: -0.5, z: 0.16 }) }),
  Object.freeze({ id: 'socket_tail_spade', bone: 'tail', offset: Object.freeze({ x: 0, y: 0.18, z: -0.55 }) }),
]);

// Draw calls: pelvis(1: ashlar) + torso(3: ashlar,stone,foliage) + head(2: ashlar,emissive_rune)
//   + wing_l(2: ashlar,stone) + wing_r(2: ashlar,stone) + tail(1: ashlar)
//   + arm_l(1: ashlar) + arm_r(1: ashlar) + leg_l(2: ashlar,stone) + leg_r(2: ashlar,stone) = 17 <= 18
export function buildStoneGargoylePercherVisual(ctx = {}) {
  const r = rig(ASSET_ID, VOXEL_SIZE_METERS, 'winged_drake', ctx, {
    lodStep: 2,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
    limits: {
      pelvis: { rx: [-0.22, 0.28], ry: [-0.24, 0.24], rz: [-0.14, 0.14], bend: 0.3 },
      torso: { rx: [-0.24, 0.34], ry: [-0.28, 0.28], rz: [-0.16, 0.16], bend: 0.36 },
      head: { rx: [-0.34, 0.36], ry: [-0.48, 0.48], rz: [-0.18, 0.18], bend: 0.5 },
      wing_l: { rx: [-0.32, 0.28], ry: [-0.35, 0.35], rz: [-0.62, 0.25], bend: 0.65 },
      wing_r: { rx: [-0.32, 0.28], ry: [-0.35, 0.35], rz: [-0.25, 0.62], bend: 0.65 },
      tail: { rx: [-0.3, 0.3], ry: [-0.45, 0.45], rz: [-0.2, 0.2], bend: 0.48 },
      arm_l: { rx: [-0.85, 0.45], ry: [-0.28, 0.28], rz: [-0.35, 0.25] },
      arm_r: { rx: [-0.85, 0.45], ry: [-0.28, 0.28], rz: [-0.25, 0.35] },
      leg_l: { rx: [-0.45, 0.45], ry: [-0.18, 0.18], rz: [-0.18, 0.18] },
      leg_r: { rx: [-0.45, 0.45], ry: [-0.18, 0.18], rz: [-0.18, 0.18] },
    },
    solve(n, t, clip) {
      const k = n.name;
      if (k === 'wing_l' || k === 'wing_r') {
        const s = k === 'wing_l' ? -1 : 1;
        if (clip === 'fly_flap' || clip === 'takeoff') {
          n.rotation.z = s * (0.48 * Math.sin(t * 5.2) - 0.08);
          n.rotation.y = s * 0.16 * Math.cos(t * 5.2);
        } else if (clip === 'fly_glide') {
          n.rotation.z = s * (0.14 + 0.05 * Math.sin(t * 2.0));
        } else if (clip === 'roar' || clip === 'special') {
          n.rotation.z = s * (-0.36 - 0.12 * Math.sin(t * 4.5));
          n.rotation.y = s * 0.24;
        } else {
          n.rotation.z = s * (0.045 * Math.sin(t * 1.9));
        }
      } else if (k === 'arm_l' || k === 'arm_r') {
        const s = k === 'arm_l' ? -1 : 1;
        if (clip === 'attack') {
          n.rotation.x = -0.68 * Math.max(0, Math.sin(t * 4.6));
          n.rotation.z = s * 0.16;
        } else if (clip === 'roar' || clip === 'special') {
          n.rotation.x = -0.42;
          n.rotation.z = s * 0.24;
        } else if (clip === 'walk' || clip === 'run') {
          n.rotation.x = (clip === 'run' ? 0.35 : 0.2) * Math.sin(t * 4.2 + (s < 0 ? Math.PI : 0));
        } else {
          n.rotation.x = -0.08 + 0.03 * Math.sin(t * 2.1);
        }
      } else if (k === 'leg_l' || k === 'leg_r') {
        const phase = k === 'leg_l' ? Math.PI : 0;
        if (clip === 'walk' || clip === 'run') {
          n.rotation.x = (clip === 'run' ? 0.34 : 0.2) * Math.sin(t * 4.2 + phase);
        } else {
          n.rotation.x = 0;
        }
      } else if (k === 'head') {
        if (clip === 'roar' || clip === 'special') {
          n.rotation.x = -0.22 + 0.06 * Math.sin(t * 7.0);
        } else if (clip === 'attack') {
          n.rotation.x = 0.22;
        } else {
          n.rotation.y = 0.12 * Math.sin(t * 1.2);
          n.rotation.x = 0.04 * Math.sin(t * 2.1);
        }
      } else if (k === 'tail') {
        n.rotation.y = 0.22 * Math.sin(t * 2.4);
        n.rotation.x = 0.08 * Math.cos(t * 1.9);
      } else if (k === 'torso') {
        if (clip === 'roar' || clip === 'special') {
          n.rotation.x = -0.14;
        } else {
          n.rotation.x = 0.04 * Math.sin(t * 2.1);
        }
      }
    },
  });

  const part = makeWorldSculptor(r.bone);

  // 1. PELVIS ([0, 22, -2]) - Compact crouched gothic stone hips & groin loin-guard
  part('pelvis', 'root', [0, 22, -2], [-12, 16, -10], [12, 29, 8], ({ ellipsoid, box }) => {
    ellipsoid(0, 22, -2, 8.5, 5.2, 7.0, stoneBodyColor, 'ashlar');
    box(-4, 17, 2, 4, 24, 6, limeDark, 'ashlar');
    box(-9, 23, -8, 9, 27, 5, limeDark, 'ashlar');
  }, 'ashlar');

  // 2. TORSO ([0, 28, 0]) - Hunched muscular stone chest curving forward, dorsal spine fins, moss mantle
  part('torso', 'pelvis', [0, 28, 0], [-16, 23, -15], [16, 54, 12], ({ sweep, ellipsoid, box }) => {
    // Hunched arched vertebral torso curve
    sweep(
      [
        [0, 26, -3, 7.4, 5.2, 6.2],
        [0, 34, -1, 9.5, 6.5, 7.4],
        [0, 43, 2, 11.4, 7.6, 8.4],
        [0, 49, 4, 8.6, 5.5, 6.8],
      ],
      stoneBodyColor,
      'ashlar'
    );
    // Broad sculpted stone pectorals & carved gothic rib ridges
    for (const s of [-1, 1]) {
      ellipsoid(s * 6.0, 43, 6.5, 5.4, 4.8, 4.4, limeLight, 'ashlar');
      ellipsoid(s * 11.5, 45, 2.5, 4.8, 4.6, 5.0, limeMid, 'ashlar');
      box(s * 5, 33, 4.5, s * 8, 35, 6.5, limeDark, 'ashlar');
      box(s * 4, 29, 4.0, s * 7, 31, 6.0, limeDark, 'ashlar');
    }
    // Weathered dark-slate dorsal spine crest spikes along arched back (`stone`)
    for (const [sy, sz, h] of [
      [31, -8, 4],
      [37, -7, 5],
      [43, -5, 6],
      [48, -3, 5],
    ]) {
      box(-1.5, sy - 1, sz - h, 1.5, sy + 2, sz + 2, slateEdge, 'stone');
    }
    // Heavy stone collar wingsocket mounts anchoring wing_l / wing_r solidly into dorsal shoulders
    for (const s of [-1, 1]) {
      box(s * 5, 41, -10, s * 10, 50, -3, slateWing, 'stone');
    }
    // Gothic olive lichen-moss mantle tufts clinging across left/right collar & upper back (`foliage`)
    ellipsoid(-8.5, 49.5, -1, 4.2, 2.0, 4.0, (x, y, z) => (y >= 50 ? mossLight(x, y, z) : mossDark(x, y, z)), 'foliage');
    ellipsoid(7.5, 48.5, -3.5, 3.6, 1.8, 3.6, mossDark, 'foliage');
    ellipsoid(0, 50.5, -2.5, 3.0, 1.6, 3.0, mossLight, 'foliage');
  }, 'ashlar');

  // 3. HEAD ([0, 49, 6]) - Fierce horned demon-brow gothic gargoyle head & symmetric crimson ember eyes!
  part('head', 'torso', [0, 49, 6], [-14, 44, -6], [14, 66, 18], ({ ellipsoid, box, sweep, point }) => {
    // Rounded sculpted gothic cranium (eliminates boxy flat top!)
    ellipsoid(0, 53.5, 7.8, 6.6, 6.0, 6.8, stoneBodyColor, 'ashlar');
    // Fierce V-angled scowling demon brow ridge curving above both sockets
    for (const s of [-1, 1]) {
      sweep(
        [
          [s * 1.2, 54.5, 13.8, 1.4, 1.4, 1.5],
          [s * 4.5, 55.6, 13.2, 1.8, 1.6, 1.8],
          [s * 7.0, 56.5, 11.2, 1.6, 1.5, 1.8],
        ],
        limeLight,
        'ashlar'
      );
      // Carved angular cheekbones framing snarling snout
      ellipsoid(s * 5.2, 50.2, 12.2, 2.0, 1.8, 2.4, limeMid, 'ashlar');
    }
    // Snarling projecting stone demon snout & mandible
    box(-4.2, 46.8, 10, 4.2, 51.6, 16.5, limeMid, 'ashlar');
    box(-3.6, 45.2, 11, 3.6, 47.4, 16.0, limeDark, 'ashlar');
    // Recessed dark mouth crevice + carved fangs
    box(-3.6, 47.6, 13.5, 3.6, 49.2, 16.5, clawDark, 'ashlar');
    for (const s of [-1, 1]) {
      point(s * 3, 48, 16, limeLight, 'ashlar');
      point(s * 1, 48, 16, limeLight, 'ashlar');
    }
    // Deep dark recessed eye sockets strictly behind the front emissive plane
    box(-6, 51, 10, -3, 54, 12, clawDark, 'ashlar');
    box(3, 51, 10, 6, 54, 12, clawDark, 'ashlar');
    // Twin blazing crimson EMBER EYES (`emissive_rune`, 3x2x3 flush forward so BOTH eyes win LOD1 2x2 pools!)
    for (const s of [-1, 1]) {
      const ex0 = s < 0 ? -6 : 4;
      const ex1 = s < 0 ? -4 : 6;
      for (let ey = 52; ey <= 53; ey += 1) {
        for (let ex = ex0; ex <= ex1; ex += 1) {
          for (let ez = 13; ez <= 15; ez += 1) {
            point(ex, ey, ez, emberEyeColor(ex, ey), 'eye_luminous');
          }
        }
      }
    }
    // Sharp swept bat-stone gothic ears & towering ribbed demon horns curling up-and-back
    for (const s of [-1, 1]) {
      sweep(
        [
          [s * 4.5, 56.5, 6.5, 2.0, 2.0, 2.0],
          [s * 8.5, 60.5, 2.5, 1.7, 1.7, 1.7],
          [s * 11.0, 64.5, -2.5, 1.3, 1.3, 1.3],
          [s * 12.0, 65.5, -5.0, 0.9, 0.9, 0.9],
        ],
        hornSlate,
        'ashlar'
      );
      // Pointed gothic stone ears flanking jaw (thickened root for 6-connected LOD1 survival)
      sweep(
        [
          [s * 5.0, 52.5, 5.2, 1.9, 2.0, 1.8],
          [s * 7.6, 53.5, 3.4, 1.6, 1.6, 1.5],
          [s * 9.5, 54.5, 1.8, 1.3, 1.4, 1.2],
        ],
        limeDark,
        'ashlar'
      );
    }
    // Central serrated demon brow fin crest
    sweep(
      [
        [0, 58, 8, 1.5, 1.8, 2.2],
        [0, 61.5, 3.5, 1.2, 1.6, 2.0],
        [0, 62.5, -1, 0.9, 1.2, 1.4],
      ],
      hornSlate,
      'ashlar'
    );
  }, 'ashlar');

  // 4. WING L & WING R - Swept gothic bat-stone wings soaring to y = 74 (~1.85m) and x = ±33 (~1.65m)!
  for (const [wname, s] of [
    ['wing_l', -1],
    ['wing_r', 1],
  ]) {
    const x0 = Math.min(s * 5, s * 33);
    const x1 = Math.max(s * 5, s * 33);
    part(wname, 'torso', [s * 7, 46, -6], [x0, 26, -24], [x1, 74, 2], ({ sweep, membraneQuad, box }) => {
      // Heavy arched primary limestone wing-arm rising steeply to wrist apex (y = 70)
      sweep(
        [
          [s * 7, 46, -6, 2.8, 2.8, 2.8],
          [s * 14, 56, -9, 2.5, 2.4, 2.4],
          [s * 20, 69, -11, 2.3, 2.3, 2.2],
        ],
        limeLight,
        'ashlar'
      );
      // Curved gothic thumb-hook claw crowning the wing apex at y = 74! (LOD1 6-connected)
      sweep(
        [
          [s * 20, 69, -11, 1.9, 1.9, 1.9],
          [s * 21, 72.5, -8.2, 1.5, 1.5, 1.5],
          [s * 20, 74, -5.5, 1.25, 1.25, 1.25],
        ],
        clawDark,
        'ashlar'
      );
      // Outer bat-wing finger spar sweeping wide to x = ±33 (~1.65m wingspan!)
      sweep(
        [
          [s * 20, 69, -11, 1.9, 1.9, 1.9],
          [s * 28, 63, -14, 1.6, 1.6, 1.6],
          [s * 33, 50, -16, 1.3, 1.3, 1.3],
        ],
        limeMid,
        'ashlar'
      );
      // Secondary downward stone finger spars dividing scalloped membrane panels
      sweep(
        [
          [s * 20, 69, -11, 1.5, 1.5, 1.5],
          [s * 25, 51, -15, 1.2, 1.2, 1.2],
          [s * 27, 36, -17, 1.0, 1.0, 1.0],
        ],
        limeDark,
        'ashlar'
      );
      sweep(
        [
          [s * 20, 69, -11, 1.4, 1.4, 1.4],
          [s * 17, 49, -14, 1.2, 1.2, 1.2],
          [s * 16, 33, -15, 1.0, 1.0, 1.0],
        ],
        limeDark,
        'ashlar'
      );

      // Scalloped gothic dark-slate bat-stone membrane panels (`stone`, 2 vox thick!)
      const membraneShade = (_x, _y, _z, u, v) => (v > 0.72 || u < 0.08 ? slateEdge : slateWing);
      // Inner panel (shoulder-torso to inner spar)
      membraneQuad(
        [s * 7, 46, -7],
        [s * 20, 68, -11],
        [s * 16, 33, -15],
        [s * 7, 31, -8],
        6.5,
        membraneShade,
        'stone'
      );
      // Center panel (inner spar to mid spar)
      membraneQuad(
        [s * 17, 57, -12],
        [s * 20, 68, -11],
        [s * 27, 36, -17],
        [s * 16, 33, -15],
        5.5,
        membraneShade,
        'stone'
      );
      // Outer tip panel (mid spar to outer wingtip x = ±33)
      membraneQuad(
        [s * 20, 68, -11],
        [s * 33, 50, -16],
        [s * 27, 36, -17],
        [s * 23, 44, -15],
        4.5,
        membraneShade,
        'stone'
      );
      // Extra thick root buttress into torso shoulder socket
      box(s * 6, 41, -10, s * 9, 48, -6, limeDark, 'ashlar');
    }, 'ashlar');
  }

  // 5. TAIL ([0, 21, -7]) - Segmented stone whip tail sweeping back and curling to spade blade
  part('tail', 'pelvis', [0, 21, -7], [-7, 9, -28], [7, 31, -4], ({ sweep, box }) => {
    sweep(
      [
        [0, 21, -6, 3.0, 2.8, 3.0],
        [0, 15, -13, 2.5, 2.3, 2.5],
        [0, 13, -20, 2.0, 1.9, 2.0],
        [0, 19, -24, 1.6, 1.6, 1.6],
        [0, 26, -24, 1.3, 1.3, 1.3],
      ],
      stoneBodyColor,
      'ashlar'
    );
    // Gothic diamond spade blade tip crowning tail apex
    box(-3, 25, -26, 3, 27, -22, limeDark, 'ashlar');
    box(-2, 27, -25, 2, 29, -23, limeLight, 'ashlar');
    box(-1, 29, -24, 1, 30, -24, clawDark, 'ashlar');
  }, 'ashlar');

  // 6. ARM L & ARM R - Hunched muscular stone arms & curled dark-slate talons
  for (const [aname, s] of [
    ['arm_l', -1],
    ['arm_r', 1],
  ]) {
    const x0 = Math.min(s * 10, s * 22);
    const x1 = Math.max(s * 10, s * 22);
    part(aname, 'torso', [s * 12, 44, 3], [x0, 18, -5], [x1, 49, 17], ({ sweep, ellipsoid }) => {
      sweep(
        [
          [s * 12.0, 44, 3, 4.2, 4.2, 4.2],
          [s * 16.5, 34, 2, 3.7, 3.7, 3.7],
          [s * 16.0, 25, 8, 3.6, 3.5, 3.8],
          [s * 15.0, 21, 13, 3.2, 2.8, 3.4],
        ],
        stoneBodyColor,
        'ashlar'
      );
      // Heavy stone wrist cuff + splayed curved gothic talons
      ellipsoid(s * 15.0, 22, 13, 3.4, 2.8, 3.2, limeLight, 'ashlar');
      for (const tx of [-2.4, 0, 2.4]) {
        sweep(
          [
            [s * 15.0 + tx, 21.5, 14, 1.0, 1.0, 1.0],
            [s * 15.0 + tx * 1.15, 19.0, 16.5, 0.8, 0.8, 0.8],
          ],
          clawDark,
          'ashlar'
        );
      }
    }, 'ashlar');
  }

  // 7. LEG L & LEG R - Digitigrade crouched stone haunches & 3-vox-thick splayed claw feet (y = 0..2!)
  for (const [lname, s] of [
    ['leg_l', -1],
    ['leg_r', 1],
  ]) {
    const x0 = Math.min(s * 3, s * 19);
    const x1 = Math.max(s * 3, s * 19);
    part(lname, 'pelvis', [s * 8, 22, -2], [x0, 0, -13], [x1, 27, 13], ({ sweep, box }) => {
      // Hunched digitigrade muscular stone thigh -> reverse hock -> angled shin
      sweep(
        [
          [s * 8.5, 22, -2, 4.8, 4.8, 5.2],
          [s * 11.0, 15, 3.5, 4.0, 4.0, 4.2],
          [s * 11.0, 9.5, -5.5, 3.4, 3.4, 3.6],
          [s * 10.5, 3.0, -0.5, 3.4, 3.2, 3.8],
        ],
        stoneBodyColor,
        'ashlar'
      );
      // Solid grounded stone foot pad (y = 0..2 so LOD1 step=2 preserves minY === 0!)
      box(s * 10.5 - 3.5, 0, -6, s * 10.5 + 3.5, 2, 6, slateEdge, 'stone');
      // 3 splayed curled dark-slate stone talons gripping the perch
      box(s * 10.5 - 4.0, 0, 5, s * 10.5 - 2.0, 2, 11, clawDark, 'stone');
      box(s * 10.5 - 1.0, 0, 6, s * 10.5 + 1.0, 2, 12, clawDark, 'stone');
      box(s * 10.5 + 2.0, 0, 5, s * 10.5 + 4.0, 2, 11, clawDark, 'stone');
      // Rear dewclaw spur stabilizing the heel
      box(s * 10.5 - 1.5, 0, -10, s * 10.5 + 1.5, 2, -6, clawDark, 'stone');
    }, 'ashlar');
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
    rigCategory: 'winged_drake',
    voxelSize: VOXEL_SIZE_METERS,
    combatStats: {
      level: 6,
      maxHp: 96,
      ac: 16,
      speed: 8.5,
      abilities: { STR: 16, DEX: 12, CON: 17, INT: 6, WIS: 12, CHA: 7 },
      actions: ['stone_claw_rend', 'diving_wing_slam', 'ember_gaze'],
      xpReward: 740,
    },
    buildRigFn() {
      return buildStoneGargoylePercherVisual();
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
  tier: 2,
  isApexBoss: false,
  tags: Object.freeze(['fauna', 'creature', 'monster', 'dungeon', 'gargoyle', 'stone', 'winged', BIOME_ID]),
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
    declaredPrimitives: 10,
    maxVertices: 10000,
    declaredVertices: 7800,
    maxDrawCalls: 4,
    declaredDrawCalls: 3,
    sharedMaterialKeys: Object.freeze(['ashlar', 'stone', 'foliage', 'emissive_rune', 'eye_luminous']),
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
    azimuthDeg: 32,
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
    rigCategory: 'winged_drake',
    sizeTier: 'large',
    voxelSizeMeters: VOXEL_SIZE_METERS,
    plainNamingVerified: true,
    bodyProfile: Object.freeze({
      raceId: ASSET_ID,
      stature: 1.85,
      shoulderWidth: 1.65,
      bodyLength: 1.2,
      footPlaneY: 0,
    }),
    sockets: SOCKETS,
    colliders: COLLIDERS,
    animateStates: AVAILABLE_ACTIONS,
    motionFit: MOTION_FIT,
    eyeProfile: EYE_PROFILE,
    intelligenceTier: 'Low',
    tier: 2,
  }),
  get polymorphicInstance() {
    return createPolymorphicInstance();
  },
  createInstance: createPolymorphicInstance,
  buildVisual: buildStoneGargoylePercherVisual,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
