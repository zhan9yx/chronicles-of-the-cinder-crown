/**
 * @file src/content/packs/fauna/underdark_and_abyss_monsters/cfam_karst_salt_basilisk_drake.js
 * Subterranean reptilian monster for `deepwell_salt_karst_darkriver`:
 *   Salt Karst Basilisk Drake (~2.30m long x ~1.15m tall).
 *
 * Sculptural anatomy:
 * - Heavy low-slung pale-limestone & emerald-veined armored basilisk lizard
 *   (`scale`) hugging the karst cavern floor in a muscular splayed quadruped stance.
 * - Serrated emerald crystalline dorsal ridge (`glaze`) peaking at ~1.15m (y = 46),
 *   marching from horned drake crown down spine onto the thick armored tail.
 * - Broad horned triangular skull with flared salt-crust cheek frills, open
 *   fanged maw, and menacing glowing golden petrifying eyes (`eye_cornea`,
 *   2 voxels deep in Z).
 * - Two-segment thick muscular armored tail (`tail_0`, `tail_1`) reaching z = -46.
 * - Four splayed clawed drake legs grounded on 3-toed cavern pads (`minY === 0`
 *   at LOD0 and LOD1).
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

export const ASSET_ID = 'cfam_karst_salt_basilisk_drake';
export const BIOME_ID = 'deepwell_salt_karst_darkriver';
const ASSET_NAME_ZH = '盐喀斯特石化蜥龙';
const ASSET_NAME_EN = 'Salt Karst Basilisk Drake';
const ASSET_LORE_ZH =
  '蛰伏于深井盐喀斯特暗河溶洞的沉重巨蜥，苍白石灰岩甲皮间纵横翠绿矿脉，背脊竖起锯齿状翡翠晶刺，金黄竖瞳闪烁着令血肉化为岩盐的石化寒光。';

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

// Pale travertine limestone scales veined with deep emerald mineral seams + glossy emerald crystal ridge
const limestoneLight = paint('scale', 0xdcd7c8, { variance: 0.06 });
const limestoneMid = paint('scale', 0xbab3a0, { variance: 0.07 });
const limestoneBelly = paint('scale', 0x8f8978, { variance: 0.06 });
const emeraldVeinDark = paint('scale', 0x166e52, { variance: 0.06 });
const emeraldVeinBright = paint('scale', 0x26b882, { variance: 0.06 });
const fangIvory = 0xf0ebd8;

const emeraldCrystalBase = paint('glaze', 0x128761, { variance: 0.06 });
const emeraldCrystalMid = paint('glaze', 0x28d694, { variance: 0.07 });
const emeraldCrystalTip = paint('glaze', 0xa6ffdb, { variance: 0.05 });

function basiliskHide(x, y, z) {
  if (y <= 11) return limestoneBelly(x, y, z);
  // Smooth flowing emerald mineral vein rivers across pale travertine limestone armor
  const v1 = Math.abs(Math.sin(z * 0.17 + y * 0.23 + Math.sin(x * 0.22) * 0.8));
  const v2 = Math.abs(Math.cos(z * 0.14 - Math.abs(x) * 0.2 + y * 0.1));
  if (y >= 15 && (v1 < 0.17 || (v2 < 0.12 && Math.abs(x) >= 6))) {
    return v1 < 0.09 ? emeraldVeinBright(x, y, z) : emeraldVeinDark(x, y, z);
  }
  if (y >= 22 || Math.abs(x) >= 12) return limestoneLight(x, y, z);
  return limestoneMid(x, y, z);
}

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'reptile_drake',
  archetype: 'quadruped_heavy',
  intelligenceTier: 'Instinct',
  dignityTier: 'ApexPredator',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Slit',
  nocturnalDilate: true,
  nightGlow: 0.92,
  moodTint: Object.freeze([1.0, 0.85, 0.2]),
});
export const eyeProfile = EYE_PROFILE;

export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.2, 0.025, 0.075]),
      max: Object.freeze([-0.1, 0.1, 0.175]),
    }),
    center: Object.freeze([-0.15, 0.0625, 0.125]),
    facing: Object.freeze([-0.4, 0, 0.92]),
    voxelSize: VOXEL_SIZE_METERS,
    pupilShape: 'GlowingCore',
    irisHex: '#ffd229',
    eyelidHex: '#9a9484',
    nocturnal: true,
    lod0Style: 'option2_flush_rpg',
    lod1Style: 'option1_micro_iris',
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.1, 0.025, 0.075]),
      max: Object.freeze([0.2, 0.1, 0.175]),
    }),
    center: Object.freeze([0.15, 0.0625, 0.125]),
    facing: Object.freeze([0.4, 0, 0.92]),
    voxelSize: VOXEL_SIZE_METERS,
    pupilShape: 'GlowingCore',
    irisHex: '#ffd229',
    eyelidHex: '#9a9484',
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
      lashHex: '#4f4a3f',
      eyelidHex: '#999281',
    },
    mouth: {
      bone: 'head',
      lipHex: '#8d8777',
      backingHex: '#1b1d1c',
    },
    overlays: {
      eyeGlow01: 0.92,
      eyeGlowHex: '#ffd229',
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
  'special',
  'roar',
  'hit_flinch',
  'stagger',
  'backstep',
  'death',
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  anatomicalPreset: 'quadruped',
  bendSign: 1,
  attackStyle: 'canid_lunge_bite',
  intelligenceTier: 'Instinct',
  eyeProfile: EYE_PROFILE,
  emergentActions: Object.freeze(['doze']),
  idle: 'prowl',
  strideHz: 0.96,
  sway: 0.085,
  lateral: 0.042,
  counter: 0.12,
  crestLag: 0.24,
  breathHz: 0.36,
  breath: 0.014,
  curiosity: 0.12,
  windup: 0.38,
  strike: 0.18,
  recovery: 0.44,
});

const UP_AXIS = Object.freeze([0, 1, 0]);
const FWD_AXIS = Object.freeze([0, 0, 1]);

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'heavy',
  contacts: Object.freeze([
    Object.freeze({ id: 'FL', chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower']), at: Object.freeze([0, -0.25, 0.05]), up: UP_AXIS, forward: FWD_AXIS }),
    Object.freeze({ id: 'FR', chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower']), at: Object.freeze([0, -0.25, 0.05]), up: UP_AXIS, forward: FWD_AXIS }),
    Object.freeze({ id: 'BL', chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower']), at: Object.freeze([0, -0.25, 0.05]), up: UP_AXIS, forward: FWD_AXIS }),
    Object.freeze({ id: 'BR', chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower']), at: Object.freeze([0, -0.25, 0.05]), up: UP_AXIS, forward: FWD_AXIS }),
  ]),
  anchors: Object.freeze([
    Object.freeze({ id: 'muzzle', bone: 'head', at: Object.freeze([0, 0.0, 0.4]), up: UP_AXIS, forward: FWD_AXIS }),
    Object.freeze({ id: 'back', bone: 'torso', at: Object.freeze([0, 0.36, 0.0]), up: UP_AXIS, forward: FWD_AXIS }),
    Object.freeze({ id: 'seat', bone: 'torso', at: Object.freeze([0, 0.32, -0.22]), up: UP_AXIS, forward: FWD_AXIS }),
  ]),
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    key: 'karst_salt_basilisk',
    look: Object.freeze({ familyId: 'salt_basilisk_drake', rank: 'elite', form: 'emerald_karst', regional: BIOME_ID }),
    structuralSummary: 'Low-slung pale-limestone and emerald-veined cavern basilisk lizard with serrated emerald crystal dorsal ridge, thick armored tail, and glowing golden petrifying eyes.',
  }),
]);

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.675, y: 0, z: -1.175 }),
  max: Object.freeze({ x: 0.675, y: 1.15, z: 1.175 }),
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
    tag: 'karst_basilisk_hitbox',
    bounds: DEFAULT_BOUNDS,
  }),
]);

const SOCKETS = Object.freeze([
  Object.freeze({ id: 'socket_maw', bone: 'head', offset: Object.freeze({ x: 0, y: -0.02, z: 0.44 }) }),
  Object.freeze({ id: 'socket_tail_tip', bone: 'tail_1', offset: Object.freeze({ x: 0, y: 0.0, z: -0.52 }) }),
  Object.freeze({ id: 'socket_dorsal_crest', bone: 'torso', offset: Object.freeze({ x: 0, y: 0.56, z: 0.0 }) }),
]);

// Draw calls: torso(2) + neck(2) + head(3) + tail_0(2) + tail_1(1) + 8 leg bones(8) = 18 <= 18
export function buildKarstSaltBasiliskDrakeVisual(ctx = {}) {
  const r = rig(ASSET_ID, VOXEL_SIZE_METERS, 'quadruped', ctx, {
    lodStep: 2,
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
    limits: {
      torso: { rx: [-0.14, 0.14], ry: [-0.22, 0.22], rz: [-0.12, 0.12], bend: 0.24 },
      neck: { rx: [-0.28, 0.3], ry: [-0.36, 0.36], rz: [-0.18, 0.18], bend: 0.4 },
      head: { rx: [-0.32, 0.36], ry: [-0.42, 0.42], rz: [-0.2, 0.2], bend: 0.45 },
      tail_0: { rx: [-0.18, 0.18], ry: [-0.38, 0.38], rz: [-0.15, 0.15], bend: 0.4 },
      tail_1: { rx: [-0.2, 0.2], ry: [-0.48, 0.48], rz: [-0.18, 0.18], bend: 0.5 },
    },
    solve(n, t, clip) {
      if (clip === 'roar' || clip === 'special') {
        if (n.name === 'neck') n.rotation.x -= 0.18;
        if (n.name === 'head') n.rotation.x -= 0.24;
        if (n.name === 'tail_0') n.rotation.y += Math.sin(t * 4.5) * 0.24;
        if (n.name === 'tail_1') n.rotation.y += Math.sin(t * 4.5 - 0.6) * 0.32;
      } else if (clip === 'attack') {
        const lunge = Math.max(0, Math.sin(t * 6.0));
        if (n.name === 'neck') n.rotation.x += 0.2 * lunge;
        if (n.name === 'head') n.rotation.x -= 0.18 * lunge;
      } else if (clip === 'idle' || clip === 'prowl') {
        if (n.name === 'tail_0') n.rotation.y += Math.sin(t * 1.9) * 0.14;
        if (n.name === 'tail_1') n.rotation.y += Math.sin(t * 1.9 - 0.7) * 0.2;
      }
    },
  });

  const part = makeWorldSculptor(r.bone);

  // 1. TORSO ([0, 18, 0]) - Heavy low-slung pale-limestone & emerald-veined armored body +
  //    serrated emerald crystalline dorsal ridge peaking at y = 46 (1.15m!)
  part('torso', 'root', [0, 18, 0], [-18, 8, -24], [18, 46, 24], ({ sweep, ellipsoid, box }) => {
    sweep(
      [
        [0, 18.0, 19, 10.6, 8.6, 7.6],
        [0, 19.2, 6, 14.2, 10.2, 10.2],
        [0, 18.8, -6, 13.6, 9.8, 9.8],
        [0, 17.5, -18, 10.8, 8.0, 7.8],
      ],
      basiliskHide,
      'scale'
    );

    // Armored lateral limestone osteoderm flank plates
    for (const s of [-1, 1]) {
      for (const pz of [12, 3, -6, -15]) {
        ellipsoid(s * 12.2, 20.5, pz, 2.8, 3.6, 3.6, (x, y, z) => {
          return Math.abs(x) >= 13.5 ? limestoneLight(x, y, z) : emeraldVeinDark(x, y, z);
        }, 'scale');
      }
    }

    // Serrated emerald crystalline dorsal ridge marching down spine (peaking at y = 46 -> 1.15m!)
    const crestSpikes = [
      { z: 15, baseY: 26, tipY: 38, tipZ: 12, r: 2.8 },
      { z: 8, baseY: 28, tipY: 44, tipZ: 4, r: 3.4 },
      { z: 0, baseY: 28, tipY: 46, tipZ: -4, r: 3.5 },
      { z: -8, baseY: 27, tipY: 43, tipZ: -12, r: 3.2 },
      { z: -16, baseY: 24, tipY: 36, tipZ: -20, r: 2.7 },
    ];
    for (const sp of crestSpikes) {
      sweep(
        [
          [0, sp.baseY, sp.z, sp.r, sp.r, sp.r],
          [0, Math.round((sp.baseY + sp.tipY) * 0.52), Math.round((sp.z + sp.tipZ) * 0.5), sp.r * 0.68, sp.r * 0.72, sp.r * 0.72],
          [0, sp.tipY, sp.tipZ, 1.35, 1.6, 1.5],
        ],
        (x, y) => {
          if (y >= sp.tipY - 3.5) return emeraldCrystalTip(x, y, sp.z);
          if (y >= sp.baseY + 4) return emeraldCrystalMid(x, y, sp.z);
          return emeraldCrystalBase(x, y, sp.z);
        },
        'glaze'
      );
    }

    // Secondary twin flanking crystal ridges along shoulder blades
    for (const s of [-1, 1]) {
      for (const rz of [9, -2, -11]) {
        sweep(
          [
            [s * 5.8, 25, rz, 1.8, 1.8, 2.0],
            [s * 7.8, 33, rz - 2.5, 1.2, 1.3, 1.3],
          ],
          (x, y) => (y >= 30 ? emeraldCrystalTip(x, y, rz) : emeraldCrystalMid(x, y, rz)),
          'glaze'
        );
      }
    }
    box(-8, 10, -14, 8, 12, 14, limestoneBelly, 'scale');
  }, 'scale');

  // 2. NECK ([0, 21, 18]) - Thick muscular scaled basilisk neck + nape crystal crest
  part('neck', 'torso', [0, 21, 18], [-11, 12, 15], [11, 37, 30], ({ sweep }) => {
    sweep(
      [
        [0, 19.5, 17, 9.2, 7.6, 6.2],
        [0, 21.5, 25, 8.2, 6.8, 6.4],
      ],
      basiliskHide,
      'scale'
    );
    sweep(
      [
        [0, 26, 22, 2.6, 2.4, 2.6],
        [0, 35, 19, 1.3, 1.5, 1.4],
      ],
      (x, y) => (y >= 32 ? emeraldCrystalTip(x, y, 20) : emeraldCrystalMid(x, y, 20)),
      'glaze'
    );
  }, 'scale');

  // 3. HEAD ([0, 22, 26]) - Broad horned triangular limestone drake skull + emerald crown horns +
  //    open fanged maw + menacing GLOWING GOLDEN PETRIFYING EYES (2 vox deep!)
  part('head', 'neck', [0, 22, 26], [-15, 12, 18], [15, 36, 47], ({ sweep, ellipsoid, box }) => {
    // Broad flat reptilian cranium & heavy tapering snout reaching z = 47 (~2.30m total!)
    ellipsoid(0, 23.0, 28.0, 9.8, 6.0, 7.6, basiliskHide, 'scale');
    sweep(
      [
        [0, 23.0, 30, 8.4, 4.8, 6.4],
        [0, 21.8, 39, 5.8, 3.6, 5.8],
        [0, 20.8, 45, 3.6, 2.6, 2.6],
      ],
      (x, y, z) => (y >= 24 ? limestoneLight(x, y, z) : basiliskHide(x, y, z)),
      'scale'
    );
    // Heavy lower jaw angled slightly open showing snarling cavity & pale stone fangs
    sweep(
      [
        [0, 17.6, 28, 7.4, 2.6, 5.6],
        [0, 16.5, 37, 5.0, 2.1, 5.2],
        [0, 16.2, 43.5, 3.0, 1.8, 2.2],
      ],
      limestoneBelly,
      'scale'
    );
    box(-4, 18, 33, 4, 20, 42, 0x1b1d1c, 'scale');
    // Pale stone fangs along upper jaw
    for (const s of [-1, 1]) {
      box(s * 3.5, 18, 38, s * 3.5, 20, 39, fangIvory, 'scale');
      box(s * 4.5, 18, 34, s * 4.5, 20, 35, fangIvory, 'scale');
    }

    // Twin swept-back pale-limestone brow horns & flared salt-crust cheek frills
    for (const s of [-1, 1]) {
      sweep(
        [
          [s * 7.2, 26.5, 27, 2.6, 2.4, 2.6],
          [s * 11.4, 29.8, 22, 2.0, 2.0, 2.2],
          [s * 13.6, 32.0, 19, 1.3, 1.4, 1.5],
        ],
        limestoneLight,
        'scale'
      );
      sweep(
        [
          [s * 8.2, 21.5, 25, 2.4, 2.2, 2.4],
          [s * 12.6, 20.5, 21, 1.8, 1.8, 2.0],
        ],
        limestoneMid,
        'scale'
      );
      // Fierce overhanging limestone brow ridge slightly trimmed back so golden eyes blaze at LOD1
      box(s < 0 ? -9 : 5, 26, 28, s < 0 ? -5 : 9, 28, 33, limestoneLight, 'scale');
    }

    // Emerald crystalline crown horn fins crowning the skull (`glaze`)
    for (const s of [-1, 1]) {
      sweep(
        [
          [s * 3.8, 27.5, 26, 2.1, 2.0, 2.2],
          [s * 5.2, 34.5, 22, 1.35, 1.5, 1.45],
        ],
        (x, y) => (y >= 31 ? emeraldCrystalTip(x, y, 24) : emeraldCrystalMid(x, y, 24)),
        'glaze'
      );
    }

    // GLOWING GOLDEN PETRIFYING EYES (proud 2+ vox thick in X/Y/Z so they NEVER vanish at LOD1!)
    for (const s of [-1, 1]) {
      const ex0 = s < 0 ? -9 : 6;
      const ex1 = s < 0 ? -6 : 9;
      box(s < 0 ? -8 : 5, 22, 29, s < 0 ? -5 : 8, 25, 32, 0x26241f, 'scale');
      box(ex0, 22, 31, ex1, 25, 35, (x, y, z) => (y >= 24 && z >= 33 ? 0xfff8b0 : 0xffc61a), 'eye_luminous');
    }
  }, 'scale');

  // 4. THICK ARMORED MUSCULAR TAIL (`tail_0` + `tail_1` reaching z = -47 -> ~2.35m total length!)
  part('tail_0', 'torso', [0, 17, -20], [-11, 9, -35], [11, 35, -16], ({ sweep }) => {
    sweep(
      [
        [0, 17.5, -18, 9.2, 7.2, 6.2],
        [0, 15.8, -26, 7.2, 6.0, 5.6],
        [0, 14.5, -33, 5.6, 4.8, 5.0],
      ],
      basiliskHide,
      'scale'
    );
    // Serrated emerald crystal tail ridge fins
    for (const [tz, baseY, tipY] of [[-23, 21, 33], [-30, 19, 29]]) {
      sweep(
        [
          [0, baseY, tz, 2.2, 2.2, 2.4],
          [0, tipY, tz - 3, 1.2, 1.4, 1.4],
        ],
        (x, y) => (y >= tipY - 3 ? emeraldCrystalTip(x, y, tz) : emeraldCrystalMid(x, y, tz)),
        'glaze'
      );
    }
  }, 'scale');

  part('tail_1', 'tail_0', [0, 14, -33], [-7, 7, -47], [7, 22, -30], ({ sweep, ellipsoid }) => {
    sweep(
      [
        [0, 14.2, -32, 5.4, 4.6, 4.6],
        [0, 12.6, -40, 4.2, 3.6, 4.0],
        [0, 12.0, -45, 2.8, 2.8, 2.8],
      ],
      basiliskHide,
      'scale'
    );
    // Armored calcified limestone tail tip ridge
    ellipsoid(0, 13.5, -43.5, 4.2, 3.0, 3.8, (x, y, z) => (Math.abs(x) >= 3 ? emeraldVeinBright(x, y, z) : limestoneLight(x, y, z)), 'scale');
  }, 'scale');

  // 5. FOUR HEAVY SPLAYED CLAWED DRAKE LEGS (grounded on wide 3-toed pads at y = 0..2!)
  const legDefs = [
    { id: 'FL', s: -1, zBase: 12, kneeZ: 15, footZ: 17, footX: -22 },
    { id: 'FR', s: 1, zBase: 12, kneeZ: 15, footZ: 17, footX: 22 },
    { id: 'BL', s: -1, zBase: -11, kneeZ: -13, footZ: -15, footX: -22 },
    { id: 'BR', s: 1, zBase: -11, kneeZ: -13, footZ: -15, footX: 22 },
  ];
  for (const lg of legDefs) {
    const s = lg.s;
    const ux0 = Math.min(s * 8, lg.footX - s * 4);
    const ux1 = Math.max(s * 8, lg.footX - s * 4);
    part(`leg_${lg.id}_upper`, 'torso', [s * 11, 16, lg.zBase], [ux0, 9, lg.zBase - 7], [ux1, 23, lg.zBase + 7], ({ sweep }) => {
      sweep(
        [
          [s * 10.5, 16.5, lg.zBase, 5.2, 4.8, 5.2],
          [s * 17.5, 14.5, Math.round((lg.zBase + lg.kneeZ) * 0.5), 4.6, 4.4, 4.6],
          [s * 20.5, 11.5, lg.kneeZ, 4.0, 4.0, 4.2],
        ],
        basiliskHide,
        'scale'
      );
    }, 'scale');

    const lx0 = Math.min(lg.footX - 6, lg.footX + 6);
    const lx1 = Math.max(lg.footX - 6, lg.footX + 6);
    part(`leg_${lg.id}_lower`, `leg_${lg.id}_upper`, [s * 20.5, 11.5, lg.kneeZ], [lx0, 0, lg.footZ - 8], [lx1, 15, lg.footZ + 9], ({ sweep, box }) => {
      sweep(
        [
          [s * 20.5, 11.5, lg.kneeZ, 3.8, 3.8, 4.0],
          [lg.footX, 6.0, lg.footZ, 4.0, 3.6, 4.2],
          [lg.footX, 2.5, lg.footZ, 4.4, 3.0, 4.6],
        ],
        (x, y, z) => (y <= 5 ? limestoneBelly(x, y, z) : basiliskHide(x, y, z)),
        'scale'
      );
      // Heavy splayed 3-clawed cavern lizard foot (y = 0..2 grounded for LOD0 & LOD1!)
      box(lg.footX - 4, 0, lg.footZ - 5, lg.footX + 4, 2, lg.footZ + 4, limestoneBelly, 'scale');
      box(lg.footX - 5, 0, lg.footZ + 3, lg.footX - 3, 2, lg.footZ + 8, limestoneLight, 'scale');
      box(lg.footX - 1, 0, lg.footZ + 4, lg.footX + 1, 2, lg.footZ + 9, limestoneLight, 'scale');
      box(lg.footX + 3, 0, lg.footZ + 3, lg.footX + 5, 2, lg.footZ + 8, limestoneLight, 'scale');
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
    rigCategory: 'quadruped',
    voxelSize: VOXEL_SIZE_METERS,
    combatStats: {
      level: 8,
      maxHp: 148,
      ac: 17,
      speed: 8.5,
      abilities: { STR: 20, DEX: 11, CON: 18, INT: 3, WIS: 12, CHA: 8 },
      actions: ['petrifying_gaze', 'limestone_jaw_crush', 'crystal_tail_sweep'],
      xpReward: 1250,
    },
    buildRigFn() {
      return buildKarstSaltBasiliskDrakeVisual();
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
  tags: Object.freeze(['fauna', 'creature', 'monster', 'basilisk', 'drake', 'karst', 'quadruped', BIOME_ID]),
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
    declaredPrimitives: 14,
    maxVertices: 10000,
    declaredVertices: 7400,
    maxDrawCalls: 4,
    declaredDrawCalls: 2,
    sharedMaterialKeys: Object.freeze(['scale', 'glaze', 'eye_luminous']),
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
    elevationDeg: 22,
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
      stature: 1.15,
      shoulderWidth: 1.35,
      bodyLength: 2.3,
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
  buildVisual: buildKarstSaltBasiliskDrakeVisual,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
