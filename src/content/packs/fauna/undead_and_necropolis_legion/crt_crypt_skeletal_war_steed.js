/**
 * @file src/content/packs/fauna/undead_and_necropolis_legion/crt_crypt_skeletal_war_steed.js
 * High-tier undead skeletal mount for `mistfen_willow_mire` and `sunken_bell_order`:
 *   Crypt Skeletal War Steed (~1.90m tall x ~2.60m long).
 *
 * Sculptural anatomy:
 * - Articulated equine skeleton (`quadruped`) at 0.028m voxel pitch with sculpted
 *   bleached-ivory ribcage arches (7 distinct rib pairs over a dark marrow cavity),
 *   dorsal neural vertebrae ridge, scapulae, keel sternum, and iliac pelvis.
 * - Draped tattered indigo-and-silver cloth barding (`fabric`) across croup,
 *   flanks, and breastplate caparison with jagged frayed silver-hemmed edges
 *   leaving the sculpted ribcage prominently visible.
 * - True elongated equine horse skull with cheekbones, recessed nasal hollow,
 *   clenched tooth rows, pointed ear-crests, and blazing pale-teal eye sockets
 *   (`emissive_rune`, 3x2x3 flush forward for symmetric LOD1 survival).
 * - Four two-segment equine legs with pronounced front knees / rear hocks and
 *   grounded forged iron-shod hooves (`iron`, y = 0..2 at LOD0 and LOD1).
 * - Pure JS (zero `three` imports), canonical non-matte semantic materials only,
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

export const ASSET_ID = 'crt_crypt_skeletal_war_steed';
export const BIOME_ID = 'mistfen_willow_mire';
const ASSET_NAME_ZH = '墓穴骸骨战马';
const ASSET_NAME_EN = 'Crypt Skeletal War Steed';
const ASSET_LORE_ZH =
  '从雾沼沉钟古墓中复生的披甲骸骨战驹，惨白肋骨与脊柱清晰外露，残破的靛青镶银战马披巾在阴风中猎猎作响，空洞眼眶燃起幽冷淡青魂火，铁掌踏过石板无声而沉重。';

const VOXEL_SIZE_METERS = 0.028;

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
  return (name, parent, pivot, lo, hi, drawFn, defaultMat = 'plaster') => {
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
              if (c != null) g.set(x - ox, y - oy, z - oz, c, mk);
            }
          }
        }
      };

      const clearBox = (x0, y0, z0, x1, y1, z1) => {
        const ax0 = Math.max(lo[0], Math.round(Math.min(x0, x1)));
        const ax1 = Math.min(hi[0], Math.round(Math.max(x0, x1)));
        const ay0 = Math.max(lo[1], Math.round(Math.min(y0, y1)));
        const ay1 = Math.min(hi[1], Math.round(Math.max(y0, y1)));
        const az0 = Math.max(lo[2], Math.round(Math.min(z0, z1)));
        const az1 = Math.min(hi[2], Math.round(Math.max(z0, z1)));
        for (let y = ay0; y <= ay1; y += 1) {
          for (let z = az0; z <= az1; z += 1) {
            for (let x = ax0; x <= ax1; x += 1) {
              g.clear(x - ox, y - oy, z - oz);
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

      drawFn({ g, point, box, clearBox, ellipsoid, sweep });
      g.pruneFloatingVoxels({ policy: 'largest_component' });
    });
  };
}

// Bleached crypt ivory bone, aged ochre joints, dark marrow cavity, indigo-and-silver cloth barding & forged hoof iron
const boneIvory = paint('plaster', 0xe8e0cb, { variance: 0.05 });
const boneAged = paint('plaster', 0xc4b79b, { variance: 0.06 });
const boneJoint = paint('plaster', 0x9b8e78, { variance: 0.06 });
const marrowDark = paint('plaster', 0x2a2724, { variance: 0.04 });
const crestDark = paint('plaster', 0x45414b, { variance: 0.05 });

const bardingIndigo = paint('silk', 0x2a3366, { variance: 0.07 });
const bardingDeep = paint('silk', 0x1b2042, { variance: 0.06 });
const bardingSilver = paint('silk', 0xbec9dc, { variance: 0.05 });

const ironDark = paint('metal', 0x3b414c, { variance: 0.06 });
const ironHighlight = paint('metal', 0x6f7a8c, { variance: 0.05 });

function boneTone(x, y, z) {
  const wave = Math.sin(z * 0.32 + y * 0.25) + Math.cos(x * 0.45);
  if (wave > 0.65 || y >= 42) return boneIvory(x, y, z);
  if (wave < -0.7) return boneJoint(x, y, z);
  return boneAged(x, y, z);
}

function tealEyeColor(x, y) {
  const ax = Math.abs(x);
  if (y === 55 && ax === 4) return 0xe8ffff;
  if (y === 55 || ax === 4) return 0x6ff5ed;
  return 0x22b8b8;
}

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'undead_skeletal_equine',
  archetype: 'quadruped_mount',
  intelligenceTier: 'Instinct',
  dignityTier: 'WarSteed',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'GlowingCore',
  nocturnalDilate: true,
  nightGlow: 0.96,
  moodTint: Object.freeze([0.36, 0.96, 0.92]),
});
export const eyeProfile = EYE_PROFILE;

export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.168, 0.028, 0.112]),
      max: Object.freeze([-0.084, 0.084, 0.196]),
    }),
    center: Object.freeze([-0.126, 0.056, 0.154]),
    facing: Object.freeze([-0.38, 0, 0.92]),
    voxelSize: VOXEL_SIZE_METERS,
    pupilShape: 'GlowingCore',
    irisHex: '#6ff5ed',
    eyelidHex: '#9b8e78',
    nocturnal: true,
    lod0Style: 'option2_flush_rpg',
    lod1Style: 'option1_micro_iris',
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.084, 0.028, 0.112]),
      max: Object.freeze([0.168, 0.084, 0.196]),
    }),
    center: Object.freeze([0.126, 0.056, 0.154]),
    facing: Object.freeze([0.38, 0, 0.92]),
    voxelSize: VOXEL_SIZE_METERS,
    pupilShape: 'GlowingCore',
    irisHex: '#6ff5ed',
    eyelidHex: '#9b8e78',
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
      lashHex: '#2a2724',
      eyelidHex: '#9b8e78',
    },
    mouth: {
      bone: 'head',
      lipHex: '#d9d0bd',
      backingHex: '#211f1d',
    },
    overlays: {
      eyeGlow01: 0.95,
      eyeGlowHex: '#6ff5ed',
    },
  },
});
export const expressionSpec = EXPRESSION_SPEC;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'roar',
  'hit_flinch',
  'stagger',
  'backstep',
  'death',
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  anatomicalPreset: 'ungulate',
  bendSign: 1,
  attackStyle: 'hoof_kick',
  intelligenceTier: 'Instinct',
  eyeProfile: EYE_PROFILE,
  emergentActions: Object.freeze(['guard']),
  idle: 'guard',
  strideHz: 1.05,
  sway: 0.06,
  lateral: 0.025,
  counter: 0.11,
  crestLag: 0.18,
  breathHz: 0.35,
  breath: 0.01,
  curiosity: 0.14,
  windup: 0.4,
  strike: 0.2,
  recovery: 0.44,
});

const UP_AXIS = Object.freeze([0, 1, 0]);
const FWD_AXIS = Object.freeze([0, 0, 1]);

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'ungulate',
  contacts: Object.freeze([
    Object.freeze({ id: 'FL', chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower']), at: Object.freeze([0, -0.476, 0.028]), up: UP_AXIS, forward: FWD_AXIS }),
    Object.freeze({ id: 'FR', chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower']), at: Object.freeze([0, -0.476, 0.028]), up: UP_AXIS, forward: FWD_AXIS }),
    Object.freeze({ id: 'BL', chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower']), at: Object.freeze([0, -0.476, -0.028]), up: UP_AXIS, forward: FWD_AXIS }),
    Object.freeze({ id: 'BR', chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower']), at: Object.freeze([0, -0.476, -0.028]), up: UP_AXIS, forward: FWD_AXIS }),
  ]),
  anchors: Object.freeze([
    Object.freeze({ id: 'muzzle', bone: 'head', at: Object.freeze([0, -0.14, 0.48]), up: UP_AXIS, forward: FWD_AXIS }),
    Object.freeze({ id: 'back', bone: 'torso', at: Object.freeze([0, 0.28, -0.05]), up: UP_AXIS, forward: FWD_AXIS }),
    Object.freeze({ id: 'seat', bone: 'torso', at: Object.freeze([0, 0.25, -0.18]), up: UP_AXIS, forward: FWD_AXIS }),
  ]),
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    key: 'sunken_bell_war_steed',
    look: Object.freeze({
      familyId: 'crypt_skeletal_war_steed',
      rank: 'elite',
      form: 'indigo_barded_destrier',
      regional: BIOME_ID,
    }),
    structuralSummary:
      'Articulated skeletal warhorse with 7 distinct ivory rib pairs, dorsal vertebrae spine, tattered indigo-and-silver barding, blazing pale-teal eye sockets, and iron-shod hooves.',
  }),
]);

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.329, y: 0, z: -1.106 }),
  max: Object.freeze({ x: 0.329, y: 1.82, z: 1.106 }),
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
    tag: 'skeletal_war_steed_hitbox',
    bounds: DEFAULT_BOUNDS,
  }),
]);

const SOCKETS = Object.freeze([
  Object.freeze({ id: 'socket_saddle', bone: 'torso', offset: Object.freeze({ x: 0, y: 0.28, z: -0.1 }) }),
  Object.freeze({ id: 'socket_bridle', bone: 'head', offset: Object.freeze({ x: 0, y: -0.1, z: 0.44 }) }),
  Object.freeze({ id: 'socket_tail', bone: 'tail_0', offset: Object.freeze({ x: 0, y: -0.22, z: -0.28 }) }),
]);

// Draw calls: torso(2: plaster,fabric) + neck(1: plaster) + head(2: plaster,emissive_rune) + tail_0(1: plaster)
//   + 4 leg_upper(4: plaster) + 4 leg_lower(8: plaster,iron) = 18 <= 18
export function buildCryptSkeletalWarSteedVisual(ctx = {}) {
  const r = rig(ASSET_ID, VOXEL_SIZE_METERS, 'quadruped', ctx, {
    lodStep: 2,
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
    limits: {
      torso: { rx: [-0.14, 0.14], ry: [-0.18, 0.18], rz: [-0.1, 0.1], bend: 0.22 },
      neck: { rx: [-0.36, 0.48], ry: [-0.35, 0.35], rz: [-0.18, 0.18], bend: 0.52 },
      head: { rx: [-0.34, 0.42], ry: [-0.42, 0.42], rz: [-0.18, 0.18], bend: 0.48 },
      tail_0: { rx: [-0.3, 0.3], ry: [-0.45, 0.45], rz: [-0.22, 0.22], bend: 0.48 },
    },
    solve(n, t, clip) {
      if (clip === 'roar') {
        if (n.name === 'neck') n.rotation.x -= 0.24;
        if (n.name === 'head') n.rotation.x -= 0.2;
        if (n.name === 'tail_0') n.rotation.y += 0.2 * Math.sin(t * 4.2);
      } else if (clip === 'attack') {
        const rear = Math.max(0, Math.sin(t * 5.0));
        if (n.name === 'neck') n.rotation.x += 0.22 * rear;
        if (n.name === 'head') n.rotation.x -= 0.14 * rear;
      } else if (n.name === 'tail_0') {
        n.rotation.y += 0.14 * Math.sin(t * 2.1);
      }
    },
  });

  const part = makeWorldSculptor(r.bone);

  // 1. TORSO ([0, 36, 0]) - Sculpted skeletal spine, dorsal vertebrae ridge, 7 curved rib pairs,
  //    sternum keel, scapulae, iliac pelvis & tattered indigo-and-silver cloth barding
  part('torso', 'root', [0, 36, 0], [-14, 21, -24], [14, 48, 22], ({ sweep, ellipsoid, box }) => {
    // Articulated central spinal column sweeping withers -> back -> croup
    sweep(
      [
        [0, 39.5, 18, 2.8, 2.8, 3.0],
        [0, 40.5, 10, 2.6, 2.6, 2.8],
        [0, 38.8, 0, 2.5, 2.4, 2.6],
        [0, 39.6, -11, 2.6, 2.5, 2.8],
        [0, 37.8, -20, 2.5, 2.4, 2.6],
      ],
      boneIvory,
      'plaster'
    );

    // Prominent dorsal neural vertebrae spikes crowning the spine
    for (let z = -19; z <= 17; z += 3) {
      const spH = z >= 6 && z <= 15 ? 46 : z >= -2 && z < 6 ? 43 : 44;
      box(-1, 40, z, 1, spH, z + 1, z % 2 === 0 ? boneIvory : boneAged, 'plaster');
    }

    // Dark recessed interior thoracic marrow core so every pale ivory rib arch pops crisply
    ellipsoid(0, 33.2, 5.5, 5.2, 6.2, 10.5, marrowDark, 'plaster');

    // 7 distinct curved ivory rib pairs arcing down into the sternal keel plate
    for (let i = 0; i < 7; i += 1) {
      const rz = 13.5 - i * 3.8;
      const ribW = 8.4 + Math.sin((i / 6) * Math.PI) * 1.6;
      const botY = 26.2 + (i >= 5 ? (i - 4) * 1.8 : 0);
      for (const s of [-1, 1]) {
        sweep(
          [
            [s * 1.8, 39.5, rz, 1.25, 1.25, 1.2],
            [s * ribW, 35.0, rz + 0.5, 1.15, 1.15, 1.1],
            [s * (ribW * 0.72), botY + 3.0, rz + 1.2, 1.1, 1.05, 1.05],
            [s * 1.8, botY, rz + 1.6, 1.15, 1.05, 1.1],
          ],
          boneTone,
          'plaster'
        );
      }
    }

    // Ventral breastbone sternum keel plate joining ribcage cleanly
    sweep(
      [
        [0, 29.0, 17, 3.0, 2.8, 2.8],
        [0, 26.0, 11, 2.6, 2.2, 2.6],
        [0, 26.0, 1, 2.2, 2.0, 2.4],
        [0, 27.6, -8, 1.8, 1.8, 2.0],
      ],
      boneAged,
      'plaster'
    );

    // Broad sculpted equine scapulae (shoulder blades) & pelvic iliac wing crests
    for (const s of [-1, 1]) {
      ellipsoid(s * 7.8, 36.2, 13.5, 3.0, 6.2, 4.6, boneIvory, 'plaster');
      ellipsoid(s * 8.2, 31.2, 13.2, 3.1, 3.2, 3.2, boneJoint, 'plaster');
      ellipsoid(s * 7.8, 36.8, -15.5, 3.4, 5.2, 5.4, boneIvory, 'plaster');
      ellipsoid(s * 8.2, 32.0, -15.2, 3.0, 3.2, 3.4, boneJoint, 'plaster');
    }
    // Sacral pelvic bridge sealing croup spine to hips
    box(-8, 35, -19, 8, 40, -12, boneAged, 'plaster');

    // TATTERED INDIGO-AND-SILVER CLOTH BARDING (`fabric`)
    // Curved rear rump caparison draped smoothly over the rounded croup & flanks (exposing front ribs!)
    for (let z = -22; z <= 0; z += 1) {
      const zFrac = (z + 22) / 22;
      // Smooth longitudinal arch rising toward saddle center and sloping down over tail dock
      const spineArch = 41.2 + Math.sin(zFrac * Math.PI) * 2.4 - (z <= -18 ? (-18 - z) * 0.45 : 0);
      const hemBase = 29 + Math.round(Math.sin(z * 0.55) * 2.2 + Math.cos(z * 0.9) * 1.8);
      for (const s of [-1, 1]) {
        const flankW = 8.4 + Math.sin(zFrac * Math.PI) * 1.8 - (z <= -18 ? (-18 - z) * 0.35 : 0);
        const halfW = Math.round(flankW);
        const tatterDrop = (z === -17 || z === -10 || z === -4) ? -3 : (z === -13 || z === -7 ? 2 : 0);
        const yBot = Math.max(23, hemBase + (s < 0 ? tatterDrop : -Math.round(tatterDrop * 0.6)));
        // Wrap smoothly around rounded top croup cross-section (eliminates flat box corners!)
        for (let xAbs = 0; xAbs <= halfW; xAbs += 1) {
          const xNorm = xAbs / Math.max(1, flankW);
          const x = s * xAbs;
          // Elliptical draped curve dipping steeply down the rounded haunch side
          const yTop = Math.round(spineArch - xNorm * xNorm * 3.8);
          const isTopBorder = z === 0 || z === -22 || (z === -11 && xAbs >= 3 && xAbs <= 6);
          const colTop = isTopBorder
            ? bardingSilver(x, yTop, z)
            : xAbs <= 2 && z > -18 && z < -3
              ? bardingDeep(x, yTop, z)
              : bardingIndigo(x, yTop, z);
          box(x, yTop - 1, z, x, yTop, z, colTop, 'fabric');
          if (xAbs >= halfW - 1) {
            for (let y = yBot; y <= yTop - 1; y += 1) {
              const isSilverTrim = y <= yBot + 1 || z === 0 || z === -22 || (z === -11 && y >= 35 && y <= 38);
              const col = isSilverTrim
                ? bardingSilver(x, y, z)
                : y <= yBot + 4
                  ? bardingDeep(x, y, z)
                  : bardingIndigo(x, y, z);
              box(x, y, z, x - s, y, z, col, 'fabric');
            }
          }
        }
      }
    }
    // Raised curved silver-piped leather-look cantle & pommel saddle ridges on top of barding
    box(-5, 43, -4, 5, 44, -2, bardingSilver, 'fabric');
    box(-4, 42, -16, 4, 43, -14, bardingSilver, 'fabric');

    // Front indigo-and-silver breastplate caparison draping cleanly over chest sternum
    for (let x = -7; x <= 7; x += 1) {
      const drop = Math.abs(x) <= 2 ? 22 : Math.abs(x) <= 5 ? 25 : 28;
      const tatter = (Math.abs(x) === 4 ? 2 : Math.abs(x) === 1 ? -1 : 0);
      const y0 = Math.max(22, drop + tatter);
      for (let y = y0; y <= 38; y += 1) {
        const zFront = Math.round(18.5 + Math.cos((x / 8) * Math.PI * 0.5) * 2.5 - (y < 28 ? 1.5 : 0));
        const isTrim = y <= y0 + 1 || Math.abs(x) === 7 || (Math.abs(x) <= 1 && y >= 28 && y <= 35);
        const col = isTrim ? bardingSilver(x, y, zFront) : bardingIndigo(x, y, zFront);
        box(x, y, zFront - 2, x, y, zFront, col, 'fabric');
      }
    }
    // Tapered diagonal chest harness straps hugging tightly across scapulae down to saddle arch
    for (const s of [-1, 1]) {
      sweep(
        [
          [s * 7.0, 36.5, 17.5, 1.35, 1.4, 1.4],
          [s * 9.0, 39.2, 11.5, 1.3, 1.3, 1.4],
          [s * 8.6, 39.8, 5.0, 1.3, 1.3, 1.4],
          [s * 8.0, 39.5, -0.5, 1.5, 1.5, 1.6],
        ],
        (x, y, z) => (Math.floor(z) % 5 === 0 ? bardingSilver(x, y, z) : bardingIndigo(x, y, z)),
        'fabric'
      );
    }
  }, 'plaster');

  // 2. NECK ([0, 39, 17]) - Arched equine cervical vertebrae column + serrated dorsal crest
  part('neck', 'torso', [0, 39, 17], [-8, 34, 12], [8, 59, 32], ({ sweep, box }) => {
    sweep(
      [
        [0, 38.5, 16.5, 4.4, 4.8, 4.4],
        [0, 44.5, 19.5, 3.8, 4.2, 4.0],
        [0, 50.5, 23.0, 3.5, 3.8, 3.6],
        [0, 54.5, 27.0, 3.2, 3.4, 3.4],
      ],
      boneTone,
      'plaster'
    );
    // Lateral cervical transverse bone flanges along both sides of neck vertebrae
    for (let i = 0; i < 4; i += 1) {
      const ny = 40 + i * 4;
      const nz = 17.5 + i * 2.5;
      box(-5.2, ny, nz - 1, 5.2, ny + 1.5, nz + 1, boneIvory, 'plaster');
    }
    // Dark weathered jagged dorsal mane-crest ridge along back of neck
    for (let i = 0; i < 6; i += 1) {
      const ny = 40 + i * 3;
      const nz = 13.8 + i * 2.0;
      const spineLen = 2 + (i % 2) * 2;
      box(-1.2, ny, nz - spineLen, 1.2, ny + 2.4, nz + 1.5, crestDark, 'plaster');
    }
  }, 'plaster');

  // 3. HEAD ([0, 53, 27]) - True tapered equine skull, hollow nasal cavity, tooth rows,
  //    pointed bone ears & blazing pale-teal symmetric 3x2x3 emissive eye sockets!
  part('head', 'neck', [0, 53, 27], [-8, 41, 21], [8, 67, 46], ({ ellipsoid, sweep, box, clearBox, point }) => {
    // High domed equine cranium
    ellipsoid(0, 55.2, 28.8, 5.4, 5.0, 5.6, boneIvory, 'plaster');
    // Prominent cheekbones / zygomatic arches giving sharp skeletal depth
    for (const s of [-1, 1]) {
      ellipsoid(s * 5.0, 51.8, 30.8, 1.8, 2.2, 3.4, boneAged, 'plaster');
      // Sculpted sharp supraorbital brow arch
      sweep(
        [
          [s * 2.0, 57.5, 31.8, 1.4, 1.4, 1.6],
          [s * 5.0, 57.0, 31.6, 1.5, 1.4, 1.8],
        ],
        boneIvory,
        'plaster'
      );
    }
    // Long sloping equine nasal bridge tapering cleanly down-forward to snout at z = 44
    sweep(
      [
        [0, 53.6, 31.5, 4.4, 3.8, 4.0],
        [0, 50.0, 36.8, 3.6, 3.1, 3.8],
        [0, 46.8, 41.8, 2.8, 2.5, 3.0],
      ],
      boneIvory,
      'plaster'
    );
    // Lower equine mandible jaw angled slightly open for fierce undead snarl
    sweep(
      [
        [0, 49.0, 29.5, 3.8, 2.4, 3.6],
        [0, 45.4, 35.5, 3.0, 2.0, 3.4],
        [0, 43.2, 41.0, 2.4, 1.6, 2.4],
      ],
      boneAged,
      'plaster'
    );
    // Dark recessed oral gap + ivory clenched equine tooth rows
    box(-2.4, 44.6, 34, 2.4, 46.4, 42.5, marrowDark, 'plaster');
    for (let tz = 35; tz <= 41; tz += 2) {
      point(-2, 45, tz, boneIvory, 'plaster');
      point(2, 45, tz, boneIvory, 'plaster');
    }
    // Hollow dark nasal cavity near snout tip
    clearBox(-1, 47, 43, 1, 48, 45);
    box(-1, 47, 41, 1, 48, 42, marrowDark, 'plaster');

    // Sleek alert swept-back skeletal warhorse ear-crests & noble brow crest ridge
    for (const s of [-1, 1]) {
      sweep(
        [
          [s * 3.0, 58.6, 26.8, 1.5, 1.6, 1.6],
          [s * 3.8, 61.8, 25.8, 1.2, 1.3, 1.3],
          [s * 4.2, 63.6, 25.4, 0.9, 1.0, 1.0],
        ],
        boneAged,
        'plaster'
      );
    }
    // Noble dark-shaded dorsal brow crest / poll plume ridge between ears
    sweep(
      [
        [0, 59.5, 29.0, 1.2, 1.4, 1.8],
        [0, 62.0, 26.0, 1.2, 1.5, 1.8],
        [0, 60.5, 23.0, 1.2, 1.5, 1.6],
      ],
      crestDark,
      'plaster'
    );

    // Dark recessed eye socket backing strictly behind the front emissive plane
    box(-6, 53, 28, -2, 56, 30, marrowDark, 'plaster');
    box(2, 53, 28, 6, 56, 30, marrowDark, 'plaster');
    // Blazing PALE-TEAL emissive eye sockets (3x2x3 flush forward so BOTH survive LOD1 symmetrically!)
    for (const s of [-1, 1]) {
      const ex0 = s < 0 ? -5 : 3;
      const ex1 = s < 0 ? -3 : 5;
      for (let ey = 54; ey <= 55; ey += 1) {
        for (let ex = ex0; ex <= ex1; ex += 1) {
          for (let ez = 31; ez <= 33; ez += 1) {
            point(ex, ey, ez, tealEyeColor(ex, ey), 'eye_luminous');
          }
        }
      }
    }
  }, 'plaster');

  // 4. TAIL_0 ([0, 38, -19]) - Arched caudal vertebrae bone dock curving gracefully downward
  part('tail_0', 'torso', [0, 38, -19], [-4, 17, -36], [4, 41, -16], ({ sweep }) => {
    sweep(
      [
        [0, 38.0, -18.0, 2.0, 2.0, 2.2],
        [0, 35.5, -24.5, 1.7, 1.7, 1.8],
        [0, 30.0, -29.5, 1.5, 1.5, 1.6],
        [0, 23.0, -32.2, 1.3, 1.4, 1.4],
        [0, 18.2, -33.5, 1.1, 1.3, 1.2],
      ],
      (x, y, z) => (y <= 25 ? crestDark(x, y, z) : boneTone(x, y, z)),
      'plaster'
    );
  }, 'plaster');

  // 5-12. FOUR EQUINE TWO-SEGMENT SKELETAL LEGS with iron-shod hooves grounded at y = 0..2!
  const legs = [
    { id: 'FL', s: -1, hipY: 31, hipZ: 13, kneeY: 17, kneeZ: 15, hoofZ: 14 },
    { id: 'FR', s: 1, hipY: 31, hipZ: 13, kneeY: 17, kneeZ: 15, hoofZ: 14 },
    { id: 'BL', s: -1, hipY: 32, hipZ: -15, kneeY: 17, kneeZ: -19, hoofZ: -17 },
    { id: 'BR', s: 1, hipY: 32, hipZ: -15, kneeY: 17, kneeZ: -19, hoofZ: -17 },
  ];

  for (const lg of legs) {
    const xBase = lg.s * 8.5;
    const ux0 = Math.min(xBase - 4, xBase + 4);
    const ux1 = Math.max(xBase - 4, xBase + 4);
    const uz0 = Math.min(lg.hipZ, lg.kneeZ) - 5;
    const uz1 = Math.max(lg.hipZ, lg.kneeZ) + 5;
    part(`leg_${lg.id}_upper`, 'torso', [xBase, lg.hipY, lg.hipZ], [ux0, lg.kneeY - 2, uz0], [ux1, lg.hipY + 5, uz1], ({ sweep, ellipsoid }) => {
      // Sculpted joint head at shoulder/hip + slender tapered humerus/femur + pronounced knee/hock condyle
      ellipsoid(xBase, lg.hipY, lg.hipZ, 2.8, 3.0, 2.8, boneJoint, 'plaster');
      sweep(
        [
          [xBase, lg.hipY, lg.hipZ, 2.4, 2.4, 2.4],
          [xBase, (lg.hipY + lg.kneeY) * 0.5, (lg.hipZ + lg.kneeZ) * 0.5, 1.8, 1.8, 2.0],
          [xBase, lg.kneeY, lg.kneeZ, 2.1, 2.1, 2.2],
        ],
        boneIvory,
        'plaster'
      );
      ellipsoid(xBase, lg.kneeY, lg.kneeZ, 2.4, 2.3, 2.5, boneJoint, 'plaster');
    }, 'plaster');

    const lz0 = Math.min(lg.kneeZ, lg.hoofZ) - 6;
    const lz1 = Math.max(lg.kneeZ, lg.hoofZ) + 6;
    part(`leg_${lg.id}_lower`, `leg_${lg.id}_upper`, [xBase, lg.kneeY, lg.kneeZ], [ux0, 0, lz0], [ux1, lg.kneeY + 3, lz1], ({ sweep, ellipsoid, box }) => {
      // Slender cannon bone -> raised fetlock knuckle -> sloped pastern -> coronet
      sweep(
        [
          [xBase, lg.kneeY, lg.kneeZ, 2.0, 2.0, 2.0],
          [xBase, 10.5, lg.hoofZ - 0.5, 1.5, 1.5, 1.6],
          [xBase, 6.2, lg.hoofZ - 0.5, 2.0, 1.9, 2.1],
          [xBase, 3.6, lg.hoofZ + 0.5, 1.8, 1.7, 2.0],
        ],
        boneTone,
        'plaster'
      );
      ellipsoid(xBase, 6.2, lg.hoofZ - 0.6, 2.2, 2.0, 2.3, boneJoint, 'plaster');
      // Thick 3-vox-tall forged IRON-SHOD HOOF (y = 0..2 so LOD1 step=2 guarantees minY === 0!)
      box(xBase - 2, 0, lg.hoofZ - 2, xBase + 2, 2, lg.hoofZ + 3, (x, y) => {
        return y === 0 ? ironHighlight(x, y, lg.hoofZ) : ironDark(x, y, lg.hoofZ);
      }, 'iron');
      box(xBase - 2, 3, lg.hoofZ - 1, xBase + 2, 3, lg.hoofZ + 2, ironDark, 'iron');
    }, 'plaster');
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
    rigCategory: 'quadruped',
    voxelSize: VOXEL_SIZE_METERS,
    combatStats: {
      level: 7,
      maxHp: 112,
      ac: 14,
      speed: 14.0,
      abilities: { STR: 18, DEX: 12, CON: 16, INT: 3, WIS: 10, CHA: 5 },
      actions: ['iron_hoof_trample', 'spectral_charge', 'grave_whinny'],
      xpReward: 950,
    },
    buildRigFn() {
      return buildCryptSkeletalWarSteedVisual();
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
  subBiomes: Object.freeze([BIOME_ID, 'sunken_bell_order']),
  tier: 3,
  isApexBoss: false,
  tags: Object.freeze(['fauna', 'creature', 'undead', 'necropolis', 'skeletal', 'warhorse', 'mount', 'quadruped', BIOME_ID, 'sunken_bell_order']),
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
    declaredPrimitives: 12,
    maxVertices: 8000,
    declaredVertices: 7200,
    maxDrawCalls: 4,
    declaredDrawCalls: 4,
    sharedMaterialKeys: Object.freeze(['plaster', 'fabric', 'iron', 'emissive_rune', 'eye_luminous']),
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
    rigCategory: 'quadruped',
    sizeTier: 'large',
    voxelSizeMeters: VOXEL_SIZE_METERS,
    plainNamingVerified: true,
    bodyProfile: Object.freeze({
      raceId: ASSET_ID,
      stature: 1.82,
      shoulderWidth: 0.658,
      bodyLength: 2.212,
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
  buildVisual: buildCryptSkeletalWarSteedVisual,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
