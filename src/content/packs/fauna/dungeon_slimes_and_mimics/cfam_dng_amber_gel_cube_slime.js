/**
 * @file src/content/packs/fauna/dungeon_slimes_and_mimics/cfam_dng_amber_gel_cube_slime.js
 * Classic fantasy gelatinous dungeon cube for `mistfen_willow_mire`:
 *   Amber Gel Cube Slime (~1.5m x 1.5m x 1.45m).
 *
 * Sculptural anatomy:
 * - Translucent honey-amber gelatinous cube (`body_gel`) crafted with a carved
 *   hollow interior cavity and beveled wet edges (`glass` shell + glowing
 *   `emissive_rune` suspended viscosity veins and edge highlights), flaring into
 *   a thick grounded ooze skirt (`minY === 0` at LOD0 and LOD1).
 * - Suspended ancient knight relics (`core_relic`) visible right through the
 *   translucent jelly: a bleached ivory skull (`plaster`) pierced diagonally by
 *   an ancient forged iron broadsword (`iron`) with antique brass crossguard,
 *   pommel, and tangled coin-rib debris (`brass`), plus eerie amber eye-socket
 *   glints (`emissive_rune`), all strictly 6-connected in one cohesive relic node.
 * - Twin surging lateral/front oozing pseudopods (`pseudopod_l`, `pseudopod_r`)
 *   and undulating crown jelly drip-ridges (`crest_ooze`) breaking up the cube
 *   silhouette organically across all viewing angles.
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

export const ASSET_ID = 'cfam_dng_amber_gel_cube_slime';
export const BIOME_ID = 'mistfen_willow_mire';
const ASSET_NAME_ZH = '琥珀凝胶魔方';
const ASSET_NAME_EN = 'Amber Gel Cube Slime';
const ASSET_LORE_ZH =
  '漫游于雾沼沉没地宫与潮湿石廊中的巨型琥珀色透明凝胶立方体，半透明胶壁流淌着金色微光，腹腔内赫然封存着昔日冒险者遗留的古铁长剑、黄铜剑格与白骨颅首。';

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
  return (name, parent, pivot, lo, hi, drawFn, defaultMat = 'glass') => {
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

      drawFn({ g, point, box, ellipsoid, sweep, clearBox });
      g.pruneFloatingVoxels({ policy: 'largest_component' });
    });
  };
}

// Translucent honey-amber gel gradient, glowing golden edge veins, ancient steel blade & ivory skull
const boneIvory = paint('plaster', 0xf2ecda, { variance: 0.05 });
const boneShade = paint('plaster', 0xccc2a6, { variance: 0.05 });
const boneSocket = 0x241d15;
const steelDark = paint('metal', 0x627387, { variance: 0.05 });
const steelEdge = paint('metal', 0xc8d6e8, { variance: 0.04 });
const brassRelic = paint('metal', 0xe0aa2b, { variance: 0.05 });
const brassBright = paint('metal', 0xf7db72, { variance: 0.04 });

function amberGelHex(x, y, z) {
  const hFrac = Math.max(0, Math.min(1, y / 52));
  const wave = Math.sin(x * 0.22 + z * 0.22) * 0.5 + Math.cos(y * 0.28 - x * 0.16) * 0.5;
  // Juicy glossy translucent honey-amber jelly palette (sunlit golden meniscus -> rich honey mid -> warm amber base)
  if (hFrac > 0.80 || (hFrac > 0.58 && wave > 0.65)) return 0xffd95c;
  if (hFrac > 0.48) return 0xffb830;
  if (hFrac > 0.18) return 0xf08c18;
  return 0xc95e0c;
}

function amberRuneHex(x, y, z) {
  const wave = Math.sin(y * 0.4 + Math.atan2(z, x) * 2.0);
  if (wave > 0.5) return 0xfff0a3;
  if (wave > -0.25) return 0xffbe38;
  return 0xf08c16;
}

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'amorphous_slime_elemental',
  archetype: 'amorphous_slime',
  intelligenceTier: 'Instinct',
  dignityTier: 'WildPredator',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: false,
  nightGlow: 0.9,
  moodTint: Object.freeze([1.0, 0.78, 0.24]),
});
export const eyeProfile = EYE_PROFILE;

export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'core_relic',
    bounds: Object.freeze({
      min: Object.freeze([-0.1, 0.025, 0.075]),
      max: Object.freeze([-0.025, 0.1, 0.15]),
    }),
    center: Object.freeze([-0.0625, 0.0625, 0.1125]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: VOXEL_SIZE_METERS,
    pupilShape: 'GlowingCore',
    irisHex: '#ffe073',
    eyelidHex: '#b8a982',
    nocturnal: true,
    lod0Style: 'option2_flush_rpg',
    lod1Style: 'option1_micro_iris',
  }),
  Object.freeze({
    side: 'R',
    bone: 'core_relic',
    bounds: Object.freeze({
      min: Object.freeze([0.025, 0.025, 0.075]),
      max: Object.freeze([0.1, 0.1, 0.15]),
    }),
    center: Object.freeze([0.0625, 0.0625, 0.1125]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: VOXEL_SIZE_METERS,
    pupilShape: 'GlowingCore',
    irisHex: '#ffe073',
    eyelidHex: '#b8a982',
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
      lashHex: '#332412',
      eyelidHex: '#b8a982',
    },
    mouth: {
      bone: 'jaw',
      lipHex: '#e6dec5',
      backingHex: '#241d15',
    },
    overlays: {
      eyeGlow01: 0.85,
      eyeGlowHex: '#ffcf48',
    },
  },
});
export const expressionSpec = EXPRESSION_SPEC;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'attack_charge',
  'special',
  'hit_flinch',
  'stagger',
  'death',
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'floating_ethereal',
  anatomicalPreset: 'gel',
  bendSign: 1,
  attackStyle: 'slime_body_slam',
  intelligenceTier: 'Instinct',
  eyeProfile: EYE_PROFILE,
  emergentActions: Object.freeze(['doze']),
  idle: 'perch',
  strideHz: 0.9,
  sway: 0.08,
  lateral: 0.04,
  counter: 0.04,
  breathHz: 0.55,
  breath: 0.025,
  curiosity: 0.08,
  windup: 0.42,
  strike: 0.22,
  recovery: 0.46,
});

export const MOTION_FIT = undefined;

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    key: 'mistfen_amber_gel_cube',
    look: Object.freeze({
      familyId: 'amber_gel_cube_slime',
      rank: 'elite',
      form: 'relic_amber_cube',
      regional: BIOME_ID,
    }),
    structuralSummary:
      'Translucent honey-amber gelatinous cube with glowing golden edge veins, billowing ooze crest and pseudopods, framing a suspended bleached skull impaled by an ancient iron broadsword.',
  }),
]);

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.7875, y: 0, z: -0.7125 }),
  max: Object.freeze({ x: 0.7875, y: 1.475, z: 0.7125 }),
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
    tag: 'gelatinous_cube_hitbox',
    bounds: DEFAULT_BOUNDS,
  }),
]);

const SOCKETS = Object.freeze([
  Object.freeze({ id: 'socket_core_relic', bone: 'core_relic', offset: Object.freeze({ x: 0, y: 0, z: 0 }) }),
  Object.freeze({ id: 'socket_engulf_front', bone: 'body_gel', offset: Object.freeze({ x: 0, y: 0.55, z: 0.65 }) }),
  Object.freeze({ id: 'socket_crest_ooze', bone: 'crest_ooze', offset: Object.freeze({ x: 0, y: 0.22, z: 0 }) }),
]);

// Draw calls: base_skirt(2: glass,emissive_rune) + body_gel(2: glass,emissive_rune) + core_relic(4: plaster,iron,brass,eye_luminous)
//   + pseudopod_l(2: glass,emissive_rune) + pseudopod_r(2: glass,emissive_rune) + crest_ooze(2: glass,emissive_rune) = 14 <= 18
export function buildAmberGelCubeSlimeVisual(ctx = {}) {
  const VS = VOXEL_SIZE_METERS;
  const r = rig(ASSET_ID, VS, 'slime_elemental', ctx, {
    lodStep: 2,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
    limits: {
      base_skirt: { rx: [-0.12, 0.12], ry: [-0.20, 0.20], rz: [-0.12, 0.12], bend: 0.18 },
      body_gel: { rx: [-0.28, 0.28], ry: [-0.28, 0.28], rz: [-0.26, 0.26], bend: 0.36 },
      core_relic: { rx: [-0.36, 0.36], ry: [-0.55, 0.55], rz: [-0.32, 0.32], bend: 0.56 },
      pseudopod_l: { rx: [-0.52, 0.52], ry: [-0.46, 0.46], rz: [-0.52, 0.42], bend: 0.60 },
      pseudopod_r: { rx: [-0.52, 0.52], ry: [-0.46, 0.46], rz: [-0.42, 0.52], bend: 0.60 },
      crest_ooze: { rx: [-0.34, 0.34], ry: [-0.28, 0.28], rz: [-0.32, 0.32], bend: 0.40 },
    },
    solve(n, t, clip) {
      const k = n.name;
      const isRun = clip === 'run';
      const isWalk = clip === 'walk';
      const isMove = isWalk || isRun;
      const isAttack = clip === 'attack' || clip === 'attack_charge';
      const isPulse = clip === 'pulse' || clip === 'special';
      const pace = isRun ? 5.8 : isWalk ? 3.8 : 2.3;

      if (k === 'base_skirt') {
        if (clip === 'death') {
          n.rotation.z = 0.06;
        } else if (isMove) {
          n.rotation.y = 0.08 * Math.sin(t * pace);
        } else {
          n.rotation.y = 0.03 * Math.sin(t * 1.4);
        }
      } else if (k === 'body_gel') {
        if (clip === 'death') {
          n.position.y = n.pivotLocal.y - VS * 3.0;
          n.rotation.z = 0.16;
        } else if (isPulse) {
          const hop = Math.max(0, Math.sin(t * 4.8));
          n.position.y = n.pivotLocal.y + VS * (4.2 * hop);
          n.rotation.z = 0.14 * Math.sin(t * 3.2);
          n.rotation.x = 0.10 * Math.cos(t * 3.2);
        } else if (isAttack) {
          // Deep elastic crouch windup -> explosive forward jelly slam!
          const cyc = ((t * 1.05) % 1 + 1) % 1;
          const crouch = cyc < 0.35 ? Math.sin((cyc / 0.35) * Math.PI) : 0;
          const lunge = cyc >= 0.35 && cyc < 0.75 ? Math.sin(((cyc - 0.35) / 0.40) * Math.PI) : 0;
          n.position.z = n.pivotLocal.z + VS * (5.2 * lunge - 1.6 * crouch);
          n.position.y = n.pivotLocal.y + VS * (3.2 * lunge - 1.2 * crouch);
          n.rotation.x = 0.22 * lunge - 0.10 * crouch;
          n.rotation.z = 0.08 * Math.sin(t * 7.0) * lunge;
        } else if (isMove) {
          // Lively Q-elastic slime bounce-hop cycle!
          const ph = ((t * pace) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
          const hop = Math.pow(Math.max(0, Math.sin(ph)), 1.35);
          const ring = Math.sin(ph * 3.0) * Math.exp(-Math.max(0, ph - Math.PI) * 1.2);
          n.position.y = n.pivotLocal.y + VS * ((isRun ? 4.8 : 2.8) * hop);
          n.rotation.x = (isRun ? 0.14 : 0.09) * Math.cos(ph) + 0.04 * ring;
          n.rotation.z = (isRun ? 0.12 : 0.08) * Math.sin(ph * 0.5) + 0.05 * ring;
        } else {
          // Plump Q-elastic idle jiggle & jelly shear sway
          n.position.y = n.pivotLocal.y + VS * 0.65 * Math.sin(t * 2.4);
          n.rotation.x = 0.065 * Math.sin(t * 2.4);
          n.rotation.z = 0.075 * Math.cos(t * 2.0);
        }
      } else if (k === 'core_relic') {
        // Suspended ancient skull & broadsword slosh with viscous phase lag inside the translucent cube!
        const lagSpeed = isMove ? pace : isAttack ? 5.0 : 2.1;
        n.position.y = n.pivotLocal.y + VS * (isMove ? 2.6 : 1.7) * Math.sin(t * lagSpeed - 0.95);
        n.position.z = n.pivotLocal.z + VS * (isAttack ? 1.8 : 0.7) * Math.cos(t * lagSpeed - 0.85);
        n.rotation.y = 0.30 * Math.sin(t * 1.15);
        n.rotation.z = 0.14 * Math.cos(t * lagSpeed - 0.8);
        n.rotation.x = 0.12 * Math.sin(t * lagSpeed - 0.9);
      } else if (k === 'pseudopod_l' || k === 'pseudopod_r') {
        const s = k === 'pseudopod_l' ? -1 : 1;
        const speed = isAttack ? 6.0 : isRun ? 5.8 : isWalk ? 3.8 : 2.5;
        n.rotation.y = s * (isAttack ? 0.42 : isMove ? 0.28 : 0.18) * Math.sin(t * speed - 0.35);
        n.rotation.x = (isAttack ? -0.36 : -0.14) + 0.22 * Math.cos(t * speed + s * 0.8);
        n.rotation.z = s * (0.14 + 0.16 * Math.sin(t * speed - 0.5));
      } else if (k === 'crest_ooze') {
        // Secondary follow-through crown jelly jiggle lagging behind body_gel!
        const speed = isMove ? pace : isPulse ? 4.8 : 2.6;
        n.position.y = n.pivotLocal.y + VS * (isMove ? 1.8 : 1.1) * Math.sin(t * speed - 0.75);
        n.rotation.x = (isMove ? 0.22 : 0.14) * Math.sin(t * speed - 0.75);
        n.rotation.z = (isMove ? 0.22 : 0.14) * Math.cos(t * speed - 0.75);
      }
    },
  });

  const part = makeWorldSculptor(r.bone);

  // 1. BASE SKIRT ([0, 0, 0]) - Grounded plump translucent ooze cushion & organic corner droplets (y = 0..7)
  part('base_skirt', 'root', [0, 0, 0], [-30, 0, -29], [30, 8, 29], ({ point, ellipsoid }) => {
    // Organic undulating translucent amber puddle cushion strictly grounded at y = 0..2 (LOD0 & LOD1 minY === 0!)
    for (let z = -27; z <= 27; z += 1) {
      for (let x = -27; x <= 27; x += 1) {
        const ax = Math.abs(x);
        const az = Math.abs(z);
        const ang = Math.atan2(z, x);
        const wave = 1.4 * Math.sin(ang * 4.0 + 0.6) + 0.8 * Math.cos(ang * 6.0);
        const pNorm = Math.pow(Math.pow(ax / (26.2 + wave), 3.6) + Math.pow(az / (25.4 + wave), 3.6), 1 / 3.6);
        if (pNorm <= 1.0) {
          const maxY = pNorm > 0.88 ? 2 : pNorm > 0.75 ? 4 : 6;
          for (let y = 0; y <= maxY; y += 1) {
            point(x, y, z, amberGelHex(x, y, z), 'glass');
          }
        }
      }
    }
    // Soft glossy rounded corner jelly beads merged seamlessly into the undulating base cushion
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        ellipsoid(sx * 21.5, 2.5, sz * 20.8, 4.6, 2.8, 4.4, amberGelHex, 'glass');
        ellipsoid(sx * 20.0, 2.6, sz * 19.5, 1.4, 1.3, 1.4, 0xffdf7a, 'emissive_rune');
      }
    }
  }, 'glass');

  // 2. BODY GEL ([0, 6, 0]) - Plump pillowy Q-elastic translucent amber jelly cube (convex bulging walls,
  //    rounded meniscus shoulders, hollow clear interior & floating luminous glossy air-bubbles!)
  part('body_gel', 'base_skirt', [0, 6, 0], [-28, 4, -28], [28, 51, 28], ({ point, ellipsoid }) => {
    for (let y = 5; y <= 49; y += 1) {
      const hT = (y - 5) / 44; // 0 at base -> 1 at crown
      // Juicy pillowy Q-elastic profile: gentle belly bulge (+1.8 vox around hT=0.35), softly tapered meniscus crown
      const bulge = 1.8 * Math.sin(Math.pow(hT, 0.75) * Math.PI);
      const topRound = hT > 0.84 ? 5.2 * Math.pow((hT - 0.84) / 0.16, 1.75) : 0;
      const halfW = 23.6 + bulge - topRound;
      const halfD = 23.0 + bulge - topRound;
      const pExp = 3.2 + 0.6 * (1 - Math.abs(hT - 0.45) * 2); // Smooth rounded jelly corners!
      const innerW = Math.max(0, halfW - 3.2);
      const innerD = Math.max(0, halfD - 3.2);
      const isSolidFloorOrRoof = y <= 7 || y >= 47;

      const xLim = Math.ceil(halfW + 1);
      const zLim = Math.ceil(halfD + 1);
      for (let z = -zLim; z <= zLim; z += 1) {
        const az = Math.abs(z);
        for (let x = -xLim; x <= xLim; x += 1) {
          const ax = Math.abs(x);
          const outer = Math.pow(ax / Math.max(1, halfW), pExp) + Math.pow(az / Math.max(1, halfD), pExp);
          if (outer > 1.0) continue;
          if (!isSolidFloorOrRoof && innerW > 4 && innerD > 4) {
            const inner = Math.pow(ax / innerW, pExp) + Math.pow(az / innerD, pExp);
            if (inner < 1.0) continue; // Wide clean hollow cavity so suspended skull & sword shine inside!
          }
          point(x, y, z, amberGelHex(x, y, z), 'glass');
        }
      }
    }

    // Glossy wet specular meniscus sheen & organic suspended golden bubbles nestled cleanly inside the jelly wall!
    const bubbles = [
      [-17, 16, 21.5, 2.0],
      [16, 23, 21.8, 2.2],
      [-14, 37, 21.0, 2.0],
      [14, 35, -20.8, 2.0],
      [-21.5, 27, -11, 1.9],
      [21.5, 16, 11, 1.9],
      [-9, 42, -20.0, 1.7],
      [18, 40, 9, 1.8],
      [1, 12, 22.0, 1.7],
      [-6, 30, 21.8, 1.4],
      [9, 41, 19.5, 1.6],
      [-21.0, 14, 7, 1.6],
    ];
    for (const [bx, by, bz, br] of bubbles) {
      ellipsoid(bx, by, bz, br, br, br, (x, y) => (y > by + 0.5 ? 0xfff7c7 : 0xffe073), 'emissive_rune');
    }
    // Smooth curved sunlit specular meniscus highlight arc across upper front-left rim
    ellipsoid(-12, 45.0, 18.5, 4.2, 1.3, 1.5, 0xfff3b0, 'emissive_rune');
    ellipsoid(13, 44.0, -18.0, 3.6, 1.2, 1.4, 0xffe484, 'emissive_rune');
  }, 'glass');

  // 2. CORE RELIC ([0, 26, 0]) - Suspended bleached-ivory skull impaled diagonally by an ancient
  //    forged iron broadsword with ornate brass crossguard, pommel & gold coins! (100% 6-connected!)
  part('core_relic', 'body_gel', [0, 26, 0], [-19, 9, -14], [19, 45, 14], ({ ellipsoid, box, sweep, clearBox }) => {
    // Sculpt ancient bleached adventurer skull facing slightly forward-left
    ellipsoid(-1, 27, 0, 8.2, 8.6, 8.2, (x, y, z) => {
      return y >= 29 || z >= 4 ? boneIvory(x, y, z) : boneShade(x, y, z);
    }, 'plaster');
    // Sculpted cheekbones & recessed lower jaw / maxilla teeth row
    box(-6, 17, 1, 4, 24, 7, boneIvory, 'plaster');
    box(-5, 16, 4, 3, 19, 7, (x) => (Math.abs(x) % 2 === 0 ? boneIvory : boneSocket), 'plaster');
    // Deep recessed eye sockets & nasal triangular hollow facing +Z (super legible through amber jelly!)
    clearBox(-5, 25, 5, -2, 29, 9);
    clearBox(1, 25, 5, 4, 29, 9);
    clearBox(-1, 22, 6, 0, 24, 9);
    // Socket dark backing + eerie faint amber trapped soul-ember glints (2 vox deep!)
    box(-5, 25, 4, -2, 29, 6, boneSocket, 'plaster');
    box(1, 25, 4, 4, 29, 6, boneSocket, 'plaster');
    box(-4, 26, 5, -3, 28, 6, 0xffe885, 'eye_luminous');
    box(2, 26, 5, 3, 28, 6, 0xffe885, 'eye_luminous');

    // Ancient broadsword blade piercing diagonally right through the skull & floating relic cluster!
    // Hilt high-left -> blade plunging down-right out the jaw and chest area (bold steel silhouette!)
    sweep(
      [
        [-15, 40, 1.5, 1.7, 1.3, 1.8],
        [-7, 32, 1.0, 2.3, 1.3, 2.2],
        [1, 24, 0.5, 2.5, 1.3, 2.4],
        [10, 15, -0.5, 2.2, 1.2, 2.1],
        [17, 10, -1.0, 0.9, 0.9, 0.9],
      ],
      (x, y) => {
        const d = x + y;
        return Math.abs(d - 25) <= 1.2 ? steelEdge(x, y, 0) : steelDark(x, y, 0);
      },
      'iron'
    );
    // Ornate antique brass crossguard perpendicular to the sword shaft
    sweep(
      [
        [-15, 29, 1.5, 1.5, 1.5, 1.6],
        [-8, 36, 1.0, 2.0, 2.0, 2.0],
        [-1, 42, 0.5, 1.5, 1.5, 1.6],
      ],
      brassRelic,
      'brass'
    );
    // Brass pommel finial at upper-left hilt end
    ellipsoid(-16.5, 41.5, 1.5, 2.3, 2.3, 2.3, brassBright, 'brass');
    // Small curved ancient rib & gold coin cluster fused beneath the skull jaw
    sweep(
      [
        [-3, 17, 2, 1.5, 1.2, 1.5],
        [-6, 13, 4, 1.3, 1.2, 1.3],
        [-1, 11, 5, 1.4, 1.1, 1.4],
        [4, 13, 3, 1.3, 1.2, 1.3],
      ],
      boneShade,
      'plaster'
    );
    ellipsoid(5, 16, 4, 2.2, 1.5, 1.9, brassBright, 'brass');
    ellipsoid(-7, 19, 3, 1.8, 1.4, 1.7, brassRelic, 'brass');
  }, 'plaster');

  // 3. PSEUDOPOD L & R - Reaching bulbous translucent amber jelly arms thrusting out flanks
  for (const [pname, s, fz] of [
    ['pseudopod_l', -1, 10],
    ['pseudopod_r', 1, 4],
  ]) {
    const x0 = Math.min(s * 19, s * 31);
    const x1 = Math.max(s * 19, s * 31);
    part(pname, 'body_gel', [s * 22, 18, fz], [x0, 5, fz - 10], [x1, 32, fz + 20], ({ sweep, ellipsoid, point }) => {
      sweep(
        [
          [s * 20, 19, fz, 5.8, 5.6, 5.8],
          [s * 26.5, 20, fz + 6, 4.6, 4.4, 4.8],
          [s * 28, 17, fz + 14, 3.6, 3.5, 4.0],
        ],
        amberGelHex,
        'glass'
      );
      ellipsoid(s * 27, 12, fz + 9, 2.5, 3.2, 2.5, amberGelHex, 'glass');
      // Glowing inner amber pulse strand running along the reaching pseudopod
      for (let i = 0; i <= 12; i += 2) {
        const t = i / 12;
        point(s * (21 + 7 * t), 19 - 2 * t, fz + 13 * t, 0xffe47c, 'emissive_rune');
      }
    }, 'glass');
  }

  // 4. CREST OOZE ([0, 48, 0]) - Soft rounded pillowy glossy amber crown domes crowning cube top (zero flat square lid!)
  part('crest_ooze', 'body_gel', [0, 48, 0], [-22, 46, -22], [22, 58, 22], ({ ellipsoid }) => {
    // Softly rounded pillow cushion seated organically onto the curved top meniscus of body_gel
    ellipsoid(0, 49.0, 0, 17.5, 3.2, 17.0, 0xffbe36, 'glass');
    // Plump smooth glossy dome-droplets
    ellipsoid(-8, 52.0, -4, 7.8, 4.6, 7.2, 0xffca42, 'glass');
    ellipsoid(8, 51.4, 5, 7.2, 4.2, 6.8, 0xffb830, 'glass');
    ellipsoid(-1, 53.2, 4, 5.6, 4.5, 5.2, 0xffd656, 'glass');
    ellipsoid(5, 51.5, -8, 5.2, 3.6, 5.4, 0xffb830, 'glass');
    // Rising luminous golden crown bubbles
    ellipsoid(-8, 54.4, -4, 2.1, 2.0, 2.1, 0xffe994, 'emissive_rune');
    ellipsoid(8, 53.0, 5, 1.9, 1.9, 1.9, 0xffd24d, 'emissive_rune');
    ellipsoid(-1, 54.8, 4, 1.8, 1.8, 1.8, 0xfff3b5, 'emissive_rune');
  }, 'glass');

  const handle = r.complete();
  // Volume-preserving Q-elastic jelly squash-and-stretch (`sx = sz = 1/sqrt(sy)`) with phase-lagged ripple!
  const baseAnimate = handle.animate.bind(handle);
  handle.animate = (t = 0, clip = 'idle', params = {}) => {
    const ok = baseAnimate(t, clip, params);
    const key = String(clip || 'idle').toLowerCase();
    const isRun = key === 'run';
    const isWalk = key === 'walk';
    const isMove = isWalk || isRun;
    const isAttack = key === 'attack' || key === 'attack_charge';
    const isPulse = key === 'pulse' || key === 'special';
    const pace = isRun ? 5.8 : isWalk ? 3.8 : 2.3;

    let bodySy = 1.0;
    let skirtSy = 1.0;
    let crestSy = 1.0;
    if (key === 'death') {
      bodySy = 0.42;
      skirtSy = 0.65;
      crestSy = 0.50;
    } else if (isAttack) {
      const cyc = ((t * 1.05) % 1 + 1) % 1;
      const crouch = cyc < 0.35 ? Math.sin((cyc / 0.35) * Math.PI) : 0;
      const lunge = cyc >= 0.35 && cyc < 0.75 ? Math.sin(((cyc - 0.35) / 0.40) * Math.PI) : 0;
      const rebound = cyc >= 0.75 ? Math.sin(((cyc - 0.75) / 0.25) * Math.PI * 2.0) * 0.14 : 0;
      bodySy = 1.0 - 0.28 * crouch + 0.22 * lunge + rebound;
      skirtSy = 1.0 - 0.18 * crouch + 0.08 * lunge;
      crestSy = 1.0 - 0.18 * crouch + 0.28 * lunge - rebound * 0.9;
    } else if (isMove) {
      const ph = ((t * pace) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
      const stretch = Math.sin(ph);
      const ring = Math.sin(ph * 3.0) * Math.exp(-Math.max(0, ph - Math.PI) * 1.1);
      bodySy = 1.0 + (isRun ? 0.24 : 0.18) * stretch + 0.06 * ring;
      skirtSy = 1.0 - (isRun ? 0.14 : 0.10) * Math.max(0, -stretch);
      crestSy = 1.0 + (isRun ? 0.26 : 0.20) * Math.sin(ph - 0.65) - 0.07 * ring;
    } else if (isPulse) {
      bodySy = 1.0 + 0.24 * Math.sin(t * 4.8);
      skirtSy = 1.0 - 0.12 * Math.sin(t * 4.8);
      crestSy = 1.0 + 0.28 * Math.sin(t * 4.8 - 0.6);
    } else {
      bodySy = 1.0 + 0.095 * Math.sin(t * 2.4);
      skirtSy = 1.0 - 0.05 * Math.sin(t * 2.4);
      crestSy = 1.0 + 0.13 * Math.sin(t * 2.4 - 0.65);
    }

    const applyElastic = (jointName, sy) => {
      const j = handle.joints?.[jointName];
      if (!j) return;
      const clampedSy = Math.max(0.38, Math.min(1.36, sy));
      const sxz = 1 / Math.sqrt(clampedSy);
      j.scale = { x: sxz, y: clampedSy, z: sxz };
      j.object3D?.scale?.set?.(sxz, clampedSy, sxz);
    };
    applyElastic('base_skirt', skirtSy);
    applyElastic('body_gel', bodySy);
    applyElastic('crest_ooze', crestSy);
    return ok;
  };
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
    rigCategory: 'slime_elemental',
    voxelSize: VOXEL_SIZE_METERS,
    combatStats: {
      level: 5,
      maxHp: 84,
      ac: 9,
      speed: 4.5,
      abilities: { STR: 14, DEX: 5, CON: 20, INT: 1, WIS: 6, CHA: 1 },
      actions: ['acidic_engulf', 'pseudopod_slam', 'amber_pulse'],
      xpReward: 540,
    },
    buildRigFn() {
      return buildAmberGelCubeSlimeVisual();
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
  tags: Object.freeze(['fauna', 'creature', 'monster', 'dungeon', 'slime', 'ooze', 'cube', 'amber', BIOME_ID]),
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
    declaredPrimitives: 5,
    maxVertices: 10000,
    declaredVertices: 7600,
    maxDrawCalls: 4,
    declaredDrawCalls: 3,
    sharedMaterialKeys: Object.freeze(['glass', 'emissive_rune', 'plaster', 'iron', 'brass', 'eye_luminous']),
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
    elevationDeg: 20,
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
    rigCategory: 'slime_elemental',
    sizeTier: 'large',
    voxelSizeMeters: VOXEL_SIZE_METERS,
    plainNamingVerified: true,
    bodyProfile: Object.freeze({
      raceId: ASSET_ID,
      stature: 1.45,
      shoulderWidth: 1.55,
      bodyLength: 1.45,
      footPlaneY: 0,
    }),
    sockets: SOCKETS,
    colliders: COLLIDERS,
    animateStates: AVAILABLE_ACTIONS,
    motionFit: MOTION_FIT,
    eyeProfile: EYE_PROFILE,
    intelligenceTier: 'Instinct',
    tier: 2,
  }),
  get polymorphicInstance() {
    return createPolymorphicInstance();
  },
  createInstance: createPolymorphicInstance,
  buildVisual: buildAmberGelCubeSlimeVisual,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
