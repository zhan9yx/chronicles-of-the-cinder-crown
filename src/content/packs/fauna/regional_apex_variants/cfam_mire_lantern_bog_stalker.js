/**
 * @file src/content/packs/fauna/regional_apex_variants/cfam_mire_lantern_bog_stalker.js
 * Sub-biome apex mini-boss for `mistfen_willow_mire`:
 *   Mistfen Lantern Bog Stalker (~2.45m tall).
 *
 * Sculptural anatomy:
 * - Gaunt, eerie hunched mossy-wood & knotted-bark ribcage torso wrapped in
 *   drowned willow-moss foliage drapes.
 * - Bleached stag-skull visage crowned with soaring branching bone antlers (`plaster`).
 * - Drooping luminous pale-teal decoy willow-lantern hanging from a continuous
 *   2-vox-thick arching brow-tendril (`emissive_rune` core inside a 6-connected
 *   wooden cage).
 * - Long twisted root-arms with splayed 3-clawed talons and gnarled buttress-root
 *   legs grounded on 4x2x4 root pads (`minY === 0` at LOD0 and LOD1).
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

export const ASSET_ID = 'cfam_mire_lantern_bog_stalker';
export const BIOME_ID = 'mistfen_willow_mire';
const ASSET_NAME_ZH = '雾沼灯笼柳魇';
const ASSET_NAME_EN = 'Mistfen Lantern Bog Stalker';
const ASSET_LORE_ZH =
  '潜行于雾沼深处枯柳迷林的幽影猎手，枯朽苔木躯干枯瘦前倾，惨白鹿角高耸如枯枝，额前垂挂一盏泛着冷青微光的诱魂柳灯，专引迷途旅人步入泥潭。';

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
  return (name, parent, pivot, lo, hi, drawFn, defaultMat = 'timber') => {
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

      drawFn({ g, point, box, ellipsoid, sweep });
      g.pruneFloatingVoxels({ policy: 'largest_component' });
    });
  };
}

// Drowned willow wood, swamp moss foliage, bleached bone antlers & pale-teal lure light
const bogBarkDark = paint('timber', 0x2e2a21, { plankW: 4, plankLen: 22, variance: 0.08 });
const bogBarkMid = paint('timber', 0x453d2e, { plankW: 4, plankLen: 22, variance: 0.09 });
const bogBarkPale = paint('timber', 0x5f5540, { plankW: 4, plankLen: 20, variance: 0.07 });
const mossDark = paint('thatch', 0x2d4531, { variance: 0.08 });
const mossLight = paint('thatch', 0x4e7045, { variance: 0.09 });
const boneBleached = paint('plaster', 0xdcd4be, { variance: 0.06 });
const boneShadow = paint('plaster', 0xa89f8b, { variance: 0.06 });

const lanternTealHex = (x, y, z) => {
  const core = Math.sin(y * 0.9 + x * 0.6) + Math.cos(z * 0.7);
  if (core > 0.7) return 0xd2fff6;
  if (core > -0.3) return 0x62f2db;
  return 0x2ab8a8;
};

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'treant_plant',
  archetype: 'gaunt_biped',
  intelligenceTier: 'Cunning',
  dignityTier: 'ApexPredator',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: true,
  nightGlow: 0.95,
  moodTint: Object.freeze([0.38, 0.95, 0.86]),
});
export const eyeProfile = EYE_PROFILE;

export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.1, 0.05, 0.175]),
      max: Object.freeze([-0.025, 0.125, 0.25]),
    }),
    center: Object.freeze([-0.0625, 0.0875, 0.2125]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: VOXEL_SIZE_METERS,
    pupilShape: 'GlowingCore',
    irisHex: '#66f7e0',
    eyelidHex: '#2e2a21',
    nocturnal: true,
    lod0Style: 'option2_flush_rpg',
    lod1Style: 'option1_micro_iris',
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.025, 0.05, 0.175]),
      max: Object.freeze([0.1, 0.125, 0.25]),
    }),
    center: Object.freeze([0.0625, 0.0875, 0.2125]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: VOXEL_SIZE_METERS,
    pupilShape: 'GlowingCore',
    irisHex: '#66f7e0',
    eyelidHex: '#2e2a21',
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
      lashHex: '#22201b',
      eyelidHex: '#3c362c',
    },
    mouth: {
      bone: 'head',
      lipHex: '#2b251c',
      backingHex: '#192926',
    },
    overlays: {
      eyeGlow01: 0.95,
      eyeGlowHex: '#66f7e0',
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
  emergentActions: Object.freeze(['doze', 'flee_panic']),
  idle: 'guard',
  strideHz: 0.88,
  sway: 0.075,
  lateral: 0.03,
  counter: 0.16,
  crestLag: 0.28,
  breathHz: 0.34,
  breath: 0.011,
  curiosity: 0.22,
  windup: 0.44,
  strike: 0.19,
  recovery: 0.48,
});

const UP_AXIS = Object.freeze([0, 1, 0]);
const FWD_AXIS = Object.freeze([0, 0, 1]);

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'humanoid',
  contacts: Object.freeze([
    Object.freeze({ id: 'L', chain: Object.freeze(['leg_L_upper', 'leg_L_lower']), at: Object.freeze([-0.025, -0.5, 0.05]), up: UP_AXIS, forward: FWD_AXIS }),
    Object.freeze({ id: 'R', chain: Object.freeze(['leg_R_upper', 'leg_R_lower']), at: Object.freeze([0.025, -0.5, 0.05]), up: UP_AXIS, forward: FWD_AXIS }),
  ]),
  anchors: Object.freeze([
    Object.freeze({ id: 'muzzle', bone: 'head', at: Object.freeze([0, 0.05, 0.25]), up: UP_AXIS, forward: FWD_AXIS }),
    Object.freeze({ id: 'back', bone: 'torso', at: Object.freeze([0, 0.35, -0.2]), up: UP_AXIS, forward: FWD_AXIS }),
    Object.freeze({ id: 'seat', bone: 'pelvis', at: Object.freeze([0, -0.05, -0.08]), up: UP_AXIS, forward: FWD_AXIS }),
  ]),
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    key: 'apex_willow_lantern',
    look: Object.freeze({ familyId: 'mire_bog_stalker', rank: 'apex', form: 'lantern_antler', regional: BIOME_ID }),
    structuralSummary: 'Gaunt mossy-bark swamp stalker crowned in soaring bleached antlers with a drooping pale-teal willow decoy lantern hanging from its horned brow.',
  }),
]);

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.5875, y: 0, z: -0.575 }),
  max: Object.freeze({ x: 0.5875, y: 2.475, z: 0.575 }),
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
  Object.freeze({ id: 'socket_brow_lantern', bone: 'head', offset: Object.freeze({ x: 0, y: -0.1, z: 0.62 }) }),
  Object.freeze({ id: 'socket_root_claw_l', bone: 'arm_L_lower', offset: Object.freeze({ x: -0.08, y: -0.52, z: 0.08 }) }),
  Object.freeze({ id: 'socket_root_claw_r', bone: 'arm_R_lower', offset: Object.freeze({ x: 0.08, y: -0.52, z: 0.08 }) }),
]);

// Total drawCalls: pelvis(1) + torso(2) + neck(1) + head(4) + 4 arm bones(4) +
// 4 leg bones(4) = 16 <= 18
export function buildMireLanternBogStalkerVisual(ctx = {}) {
  const r = rig(ASSET_ID, VOXEL_SIZE_METERS, 'biped', ctx, {
    lodStep: 2,
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
    limits: {
      torso: { rx: [-0.26, 0.34], ry: [-0.25, 0.25], rz: [-0.16, 0.16], bend: 0.38 },
      neck: { rx: [-0.36, 0.44], ry: [-0.36, 0.36], rz: [-0.22, 0.22], bend: 0.48 },
      head: { rx: [-0.36, 0.42], ry: [-0.45, 0.45], rz: [-0.24, 0.24], bend: 0.5 },
      arm_L_upper: { rx: [-1.15, 0.8], ry: [-0.45, 0.45], rz: [-0.6, 0.4] },
      arm_R_upper: { rx: [-1.15, 0.8], ry: [-0.45, 0.45], rz: [-0.4, 0.6] },
      arm_L_lower: { rx: [-1.1, 0.25], ry: [-0.3, 0.3], rz: [-0.25, 0.25] },
      arm_R_lower: { rx: [-1.1, 0.25], ry: [-0.3, 0.3], rz: [-0.25, 0.25] },
    },
    solve(n, t, clip) {
      if (clip === 'roar' || clip === 'special') {
        if (n.name === 'torso') n.rotation.x += 0.14 * Math.sin(t * 3.5);
        if (n.name === 'head') n.rotation.x -= 0.18 + 0.1 * Math.sin(t * 4);
        if (n.name === 'arm_L_upper' || n.name === 'arm_R_upper') {
          n.rotation.x -= 0.68 + 0.12 * Math.sin(t * 5);
          n.rotation.z += n.side * 0.24;
        }
      } else if (clip === 'attack' || clip === 'attack_claw_l') {
        const swipe = Math.sin(t * 5.2);
        if (n.name === 'arm_L_upper') n.rotation.x -= 0.85 * Math.max(0, swipe);
        if (n.name === 'arm_L_lower') n.rotation.x -= 0.32;
      } else if (clip === 'attack_claw_r') {
        const swipe = Math.sin(t * 5.2);
        if (n.name === 'arm_R_upper') n.rotation.x -= 0.85 * Math.max(0, swipe);
        if (n.name === 'arm_R_lower') n.rotation.x -= 0.32;
      } else if (clip === 'prowl' || clip === 'idle') {
        if (n.name === 'head') {
          n.rotation.z += Math.sin(t * 1.4) * 0.08;
          n.rotation.y += Math.sin(t * 0.9) * 0.1;
        }
      }
    },
  });

  const part = makeWorldSculptor(r.bone);

  // 1. PELVIS ([0, 38, -2]) - Knotted root hip basin & hanging bark loin-strands
  part('pelvis', 'root', [0, 38, -2], [-12, 26, -11], [12, 46, 8], ({ sweep, ellipsoid, box }) => {
    ellipsoid(0, 38, -2, 8.2, 4.8, 5.8, bogBarkDark, 'timber');
    ellipsoid(0, 42, -1, 6.2, 4.2, 4.8, bogBarkMid, 'timber');
    // Twisted root apron drapes hanging cleanly downward (6-connected)
    for (const rx of [-6, -2, 2, 6]) {
      sweep(
        [
          [rx, 38, 2.5, 1.8, 1.8, 1.6],
          [rx + (rx < 0 ? -1 : 1), 32, 3.0, 1.5, 1.5, 1.4],
          [rx, 27, 2.0, 1.2, 1.2, 1.2],
        ],
        bogBarkPale,
        'timber'
      );
      sweep(
        [
          [rx, 38, -6.5, 1.7, 1.7, 1.6],
          [rx, 30, -7.5, 1.3, 1.3, 1.3],
        ],
        bogBarkDark,
        'timber'
      );
    }
    box(-7, 36, -5, 7, 40, 2, bogBarkMid, 'timber');
  }, 'timber');

  // 2. TORSO ([0, 43, -1]) - Gaunt forward-hunched bark ribcage & weeping willow-moss shoulder mantle
  part('torso', 'pelvis', [0, 43, -1], [-18, 41, -14], [18, 74, 15], ({ sweep, ellipsoid, box }) => {
    // Narrow gaunt waist climbing into hunched knotted willow spine
    sweep(
      [
        [0, 42, -1, 5.2, 4.8, 4.5],
        [0, 50, 0, 5.0, 4.8, 4.4],
        [0, 59, 1.5, 7.6, 6.2, 5.8],
        [0, 66, 3.5, 9.2, 6.0, 6.6],
        [0, 70, 5.0, 6.8, 4.4, 5.2],
      ],
      (x, y, z) => (z < -2 ? bogBarkDark(x, y, z) : bogBarkMid(x, y, z)),
      'timber'
    );

    // Skeletal exposed curved wood ribs wrapping front hollow torso
    for (let k = 0; k < 4; k += 1) {
      const ry = 53 + k * 3.8;
      for (const s of [-1, 1]) {
        sweep(
          [
            [s * 2, ry + 1, -2.5, 1.4, 1.3, 1.4],
            [s * 8.2, ry, 1.0, 1.5, 1.3, 1.4],
            [s * 6.5, ry - 0.8, 6.2, 1.3, 1.3, 1.3],
            [s * 1.5, ry - 1.2, 7.4, 1.4, 1.3, 1.4],
          ],
          bogBarkPale,
          'timber'
        );
      }
    }

    // Twisted hunched shoulder-wood shelves & gnarled dorsal spine spurs
    for (const s of [-1, 1]) {
      ellipsoid(s * 10.5, 65, 2.5, 5.2, 4.6, 5.0, bogBarkDark, 'timber');
      sweep(
        [
          [s * 9, 68, 1, 2.2, 2.2, 2.0],
          [s * 14, 72, -1, 1.5, 1.5, 1.5],
        ],
        bogBarkPale,
        'timber'
      );
    }
    for (const [sy, sz] of [[52, -4.5], [58, -5.0], [64, -3.5], [69, -1.5]]) {
      sweep(
        [
          [0, sy, sz + 2.0, 2.0, 1.8, 1.8],
          [0, sy + 2.5, sz - 4.5, 1.3, 1.3, 1.4],
        ],
        bogBarkPale,
        'timber'
      );
    }

    // Hanging weeping willow-moss drapes across shoulders & upper back (`foliage`)
    for (const mx of [-12, -8, -4, 0, 4, 8, 12]) {
      const zOff = Math.abs(mx) >= 8 ? 1.5 : -2.5;
      const topY = Math.abs(mx) >= 10 ? 67 : 70;
      const dropLen = 10 + ((Math.abs(mx * 3) + 2) % 8);
      sweep(
        [
          [mx, topY, zOff, 2.4, 2.0, 2.2],
          [mx + (mx > 0 ? 1 : mx < 0 ? -1 : 0), topY - Math.round(dropLen * 0.5), zOff - 1.5, 2.0, 1.8, 1.8],
          [mx + (mx > 0 ? 1 : mx < 0 ? -1 : 0), topY - dropLen, zOff - 2.0, 1.4, 1.4, 1.4],
        ],
        (x, y) => (y <= topY - dropLen + 4 ? mossLight(x, y, zOff) : mossDark(x, y, zOff)),
        'foliage'
      );
    }
    box(-8, 66, -3, 8, 70, 4, mossDark, 'foliage');
  }, 'timber');

  // 3. NECK ([0, 69, 5]) - Long gaunt leaning forward neck trunk
  part('neck', 'torso', [0, 69, 5], [-6, 66, 1], [6, 78, 13], ({ sweep }) => {
    sweep(
      [
        [0, 68, 4.0, 4.4, 4.0, 4.2],
        [0, 72, 6.5, 3.6, 3.6, 3.8],
        [0, 75, 9.0, 3.4, 3.4, 3.6],
      ],
      bogBarkMid,
      'timber'
    );
  }, 'timber');

  // 4. HEAD ([0, 74, 9]) - Bleached stag-skull visage, soaring branching antlers (y=98 -> 2.45m),
  //    continuous arching brow-tendril & drooping luminous pale-teal willow decoy lantern!
  part('head', 'neck', [0, 74, 9], [-24, 51, -3], [24, 98, 36], ({ sweep, ellipsoid, box }) => {
    // Inner bark cranium & dark sunken skull cavity
    ellipsoid(0, 76.5, 11.5, 5.2, 5.0, 5.8, bogBarkDark, 'timber');

    // Bleached stag-skull mask & elongated snout (`plaster`)
    ellipsoid(0, 77.0, 14.0, 4.8, 4.6, 4.5, boneBleached, 'plaster');
    sweep(
      [
        [0, 75.0, 15.5, 3.6, 3.2, 3.2],
        [0, 73.2, 19.5, 2.4, 2.3, 2.6],
      ],
      (x, y, z) => (y <= 73 ? boneShadow(x, y, z) : boneBleached(x, y, z)),
      'plaster'
    );
    // Hanging gaunt lower jawbone framing shadowed mouth
    sweep(
      [
        [0, 71.5, 13.0, 3.0, 1.8, 2.4],
        [0, 69.8, 17.5, 2.0, 1.5, 2.0],
      ],
      boneShadow,
      'plaster'
    );

    // Sunken pale-teal spectral eyes (2 vox deep in Z inside dark eye sockets!)
    for (const s of [-1, 1]) {
      const ex0 = s < 0 ? -4 : 2;
      const ex1 = s < 0 ? -2 : 4;
      box(ex0, 76, 16, ex1, 78, 18, bogBarkDark, 'timber');
      box(s < 0 ? -3 : 2, 76, 17, s < 0 ? -2 : 3, 77, 18, (x, y) => (y === 77 ? 0xd2fff6 : 0x52ebd2), 'eye_luminous');
    }

    // Soaring branching bleached bone antlers reaching y=98 (2.45m total height!)
    for (const s of [-1, 1]) {
      sweep(
        [
          [s * 3.5, 80, 11.5, 2.0, 2.0, 2.0],
          [s * 9.0, 84, 9.5, 1.8, 1.8, 1.8],
          [s * 15.5, 88, 7.0, 1.6, 1.6, 1.6],
          [s * 20.5, 93, 6.0, 1.4, 1.4, 1.4],
          [s * 22.0, 97, 7.5, 1.25, 1.25, 1.25],
        ],
        (x, y) => (y >= 92 ? boneBleached(x, y, 6) : boneShadow(x, y, 6)),
        'plaster'
      );
      // Forward brow tine
      sweep(
        [
          [s * 9.0, 84, 9.5, 1.5, 1.5, 1.5],
          [s * 11.5, 86, 15.0, 1.3, 1.3, 1.3],
          [s * 10.5, 89.5, 17.5, 1.2, 1.2, 1.2],
        ],
        boneBleached,
        'plaster'
      );
      // Tall inner crown tine peaking at y=98
      sweep(
        [
          [s * 14.5, 88, 7.5, 1.5, 1.5, 1.5],
          [s * 13.0, 94, 5.5, 1.3, 1.3, 1.3],
          [s * 12.0, 98, 4.0, 1.2, 1.2, 1.2],
        ],
        boneBleached,
        'plaster'
      );
      // Swept rear tine
      sweep(
        [
          [s * 17.5, 90, 6.5, 1.4, 1.4, 1.4],
          [s * 19.0, 94, 0.5, 1.25, 1.25, 1.25],
        ],
        boneShadow,
        'plaster'
      );
    }

    // Continuous 2-vox-thick arching willow-tendril brow stalk + hanging decoy lantern cage!
    // Curves forward (+Z) and slightly right (+X) so skull & eyes stay unobstructed from front view!
    sweep(
      [
        [1.0, 80.5, 12.5, 2.0, 2.0, 2.0],
        [3.0, 84.5, 16.5, 1.85, 1.85, 1.85],
        [6.5, 85.5, 22.5, 1.65, 1.65, 1.65],
        [8.5, 81.5, 28.5, 1.5, 1.5, 1.5],
        [9.0, 74.5, 31.0, 1.4, 1.4, 1.4],
        [9.0, 67.0, 31.0, 1.4, 1.4, 1.4],
      ],
      bogBarkMid,
      'timber'
    );
    // Lantern roof cap & floor base directly connected to stalk at [9, 67, 31]
    ellipsoid(9.0, 65.5, 31.0, 4.2, 2.1, 4.2, bogBarkDark, 'timber');
    ellipsoid(9.0, 55.0, 31.0, 3.4, 1.9, 3.4, bogBarkDark, 'timber');
    sweep(
      [
        [9.0, 54.5, 31.0, 1.6, 1.6, 1.6],
        [9.0, 52.0, 31.0, 1.25, 1.25, 1.25],
      ],
      bogBarkPale,
      'timber'
    );
    // 4 continuous vertical carved timber lantern cage bars connecting cap to base
    for (const [bx, bz] of [[-2.8, -2.8], [2.8, -2.8], [-2.8, 2.8], [2.8, 2.8]]) {
      sweep(
        [
          [9.0 + bx, 65.5, 31.0 + bz, 1.2, 1.2, 1.2],
          [9.0 + bx, 55.0, 31.0 + bz, 1.2, 1.2, 1.2],
        ],
        bogBarkPale,
        'timber'
      );
    }
    // Luminous pale-teal decoy flame core inside the cage (`emissive_rune`), touching base & cap
    ellipsoid(9.0, 60.2, 31.0, 2.5, 4.1, 2.5, lanternTealHex, 'emissive_rune');
    box(8, 56, 30, 10, 65, 32, lanternTealHex, 'emissive_rune');
  }, 'timber');

  // 5. LONG KNOTTED ROOT-ARMS & SPLAYED CLAWED TALONS
  for (const side of ['L', 'R']) {
    const s = side === 'L' ? -1 : 1;
    const xMin = Math.min(s * 8, s * 22);
    const xMax = Math.max(s * 8, s * 22);
    part(`arm_${side}_upper`, 'torso', [s * 12, 65, 2], [xMin, 42, -5], [xMax, 71, 10], ({ sweep, ellipsoid }) => {
      ellipsoid(s * 12, 65, 2, 4.2, 4.2, 4.2, bogBarkDark, 'timber');
      sweep(
        [
          [s * 12, 65, 2, 3.5, 3.3, 3.3],
          [s * 15.5, 55, 0.5, 2.7, 2.7, 2.7],
          [s * 17.5, 45, 0.5, 2.8, 2.8, 2.8],
        ],
        (x, y, z) => (y >= 58 ? bogBarkDark(x, y, z) : bogBarkMid(x, y, z)),
        'timber'
      );
    }, 'timber');

    part(`arm_${side}_lower`, `arm_${side}_upper`, [s * 17.5, 45, 0.5], [xMin - 2, 16, -6], [xMax + 3, 49, 16], ({ sweep }) => {
      sweep(
        [
          [s * 17.5, 45, 0.5, 2.8, 2.8, 2.8],
          [s * 18.5, 35, 5.5, 2.6, 2.5, 2.6],
          [s * 18.0, 26, 9.5, 2.4, 2.3, 2.5],
        ],
        bogBarkMid,
        'timber'
      );
      // 3 long splayed gnarled wooden claw-fingers dangling menacingly forward
      for (const [dx, dz, tipY] of [[-2.4, 1.8, 17], [0, 3.6, 16], [2.4, 1.4, 18]]) {
        sweep(
          [
            [s * 18.0 + dx * 0.5, 26, 9.5, 1.4, 1.4, 1.4],
            [s * 18.0 + dx, 21.5, 9.5 + dz, 1.25, 1.25, 1.25],
            [s * 18.0 + dx * 1.1, tipY, 9.5 + dz * 1.2, 1.15, 1.15, 1.15],
          ],
          bogBarkPale,
          'timber'
        );
      }
    }, 'timber');
  }

  // 6. GNARLED BUTTRESS-ROOT LEGS (grounded on 4x2x4 pads at y = 0..1 for LOD0 & LOD1)
  for (const side of ['L', 'R']) {
    const s = side === 'L' ? -1 : 1;
    const lx0 = Math.min(s * 2, s * 16);
    const lx1 = Math.max(s * 2, s * 16);
    part(`leg_${side}_upper`, 'pelvis', [s * 7.5, 37, -2], [lx0, 18, -9], [lx1, 41, 6], ({ sweep }) => {
      sweep(
        [
          [s * 7.5, 38, -2, 3.8, 3.6, 3.6],
          [s * 8.5, 29, 0.5, 3.2, 3.2, 3.2],
          [s * 9.0, 21, 1.0, 3.0, 3.0, 3.0],
        ],
        bogBarkDark,
        'timber'
      );
    }, 'timber');

    part(`leg_${side}_lower`, `leg_${side}_upper`, [s * 9.0, 21, 1.0], [lx0 - 2, 0, -9], [lx1 + 2, 24, 10], ({ sweep, box }) => {
      sweep(
        [
          [s * 9.0, 21, 1.0, 3.0, 3.0, 3.0],
          [s * 9.5, 12, -1.5, 2.7, 2.7, 2.8],
          [s * 9.5, 4, 0.5, 3.0, 2.8, 3.2],
        ],
        bogBarkMid,
        'timber'
      );
      // Flared buttress-root toes grounded solidly at y = 0..1
      box(s * 9.5 - 3, 0, -2, s * 9.5 + 3, 2, 5, bogBarkDark, 'timber');
      sweep(
        [
          [s * 9.5, 4, 1, 2.0, 2.0, 2.0],
          [s * 9.5, 1.5, 6.5, 1.6, 1.5, 1.6],
        ],
        bogBarkPale,
        'timber'
      );
      sweep(
        [
          [s * 9.5, 4, -1, 1.9, 1.9, 1.9],
          [s * 9.5, 1.5, -5.5, 1.5, 1.5, 1.5],
        ],
        bogBarkPale,
        'timber'
      );
      box(s * 9.5 - 2, 0, -6, s * 9.5 + 2, 1, 7, bogBarkDark, 'timber');
    }, 'timber');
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
      level: 8,
      maxHp: 132,
      ac: 15,
      speed: 9.0,
      abilities: { STR: 17, DEX: 15, CON: 15, INT: 10, WIS: 16, CHA: 11 },
      actions: ['willow_lure_hex', 'root_talon_rend', 'mire_snare_grasp'],
      xpReward: 1150,
    },
    buildRigFn() {
      return buildMireLanternBogStalkerVisual();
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
  tags: Object.freeze(['fauna', 'creature', 'apex_boss', 'mini_boss', 'bog_stalker', 'swamp', 'biped', BIOME_ID]),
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
    maxVertices: 8000,
    declaredVertices: 7200,
    maxDrawCalls: 4,
    declaredDrawCalls: 2,
    sharedMaterialKeys: Object.freeze(['timber', 'plaster', 'foliage', 'emissive_rune', 'eye_luminous']),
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
    azimuthDeg: 34,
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
      stature: 2.45,
      shoulderWidth: 0.9,
      bodyLength: 1.15,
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
  buildVisual: buildMireLanternBogStalkerVisual,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
