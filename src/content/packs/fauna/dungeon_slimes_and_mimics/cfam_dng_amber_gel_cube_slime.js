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
  const wave = Math.sin(x * 0.28 + z * 0.24) * 0.5 + Math.cos(y * 0.35 + x * 0.2) * 0.5;
  if (hFrac > 0.78 || wave > 0.75) return 0xffcc4d;
  if (hFrac > 0.42) return 0xf29f1f;
  if (hFrac > 0.16) return 0xd97312;
  return 0xa84c0a;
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

// Draw calls: body_gel(2: glass,emissive_rune) + core_relic(4: plaster,iron,brass,emissive_rune)
//   + pseudopod_l(2: glass,emissive_rune) + pseudopod_r(2: glass,emissive_rune) + crest_ooze(2: glass,emissive_rune) = 12 <= 18
export function buildAmberGelCubeSlimeVisual(ctx = {}) {
  const r = rig(ASSET_ID, VOXEL_SIZE_METERS, 'slime_elemental', ctx, {
    lodStep: 2,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
    limits: {
      body_gel: { rx: [-0.22, 0.22], ry: [-0.24, 0.24], rz: [-0.2, 0.2], bend: 0.28 },
      core_relic: { rx: [-0.3, 0.3], ry: [-0.45, 0.45], rz: [-0.25, 0.25], bend: 0.48 },
      pseudopod_l: { rx: [-0.42, 0.42], ry: [-0.38, 0.38], rz: [-0.45, 0.35], bend: 0.52 },
      pseudopod_r: { rx: [-0.42, 0.42], ry: [-0.38, 0.38], rz: [-0.35, 0.45], bend: 0.52 },
      crest_ooze: { rx: [-0.26, 0.26], ry: [-0.22, 0.22], rz: [-0.24, 0.24], bend: 0.32 },
    },
    solve(n, t, clip) {
      const k = n.name;
      if (k === 'body_gel') {
        const pace = clip === 'run' ? 5.2 : clip === 'walk' ? 3.2 : 1.8;
        if (clip === 'pulse' || clip === 'special') {
          n.position.y = n.pivotLocal.y + VOXEL_SIZE_METERS * (1.8 + 1.4 * Math.sin(t * 4.4));
          n.rotation.z = 0.08 * Math.sin(t * 3.0);
        } else if (clip === 'attack') {
          const lunge = Math.pow((1 - Math.cos(t * 4.6)) * 0.5, 1.8);
          n.position.z = n.pivotLocal.z + VOXEL_SIZE_METERS * 3.6 * lunge;
          n.rotation.x = 0.14 * lunge;
        } else {
          n.position.y = n.pivotLocal.y + VOXEL_SIZE_METERS * (0.9 + 0.8 * Math.sin(t * pace));
          n.rotation.x = 0.035 * Math.sin(t * pace * 0.85);
          n.rotation.z = 0.04 * Math.cos(t * pace * 0.7);
        }
      } else if (k === 'core_relic') {
        // Suspended ancient skull & broadsword gently drift inside the amber jelly!
        n.position.y = n.pivotLocal.y + VOXEL_SIZE_METERS * 1.4 * Math.sin(t * 1.7 + 0.8);
        n.rotation.y = 0.22 * Math.sin(t * 0.9);
        n.rotation.z = 0.08 * Math.cos(t * 1.3);
        n.rotation.x = 0.06 * Math.sin(t * 1.1);
      } else if (k === 'pseudopod_l' || k === 'pseudopod_r') {
        const s = k === 'pseudopod_l' ? -1 : 1;
        const speed = clip === 'attack' ? 5.4 : clip === 'run' ? 4.8 : 2.2;
        n.rotation.y = s * (clip === 'attack' ? 0.32 : 0.14) * Math.sin(t * speed);
        n.rotation.x = (clip === 'attack' ? -0.3 : -0.1) + 0.14 * Math.cos(t * speed + s);
        n.rotation.z = s * (0.1 + 0.09 * Math.sin(t * speed * 0.8));
      } else if (k === 'crest_ooze') {
        n.position.y = n.pivotLocal.y + VOXEL_SIZE_METERS * 0.9 * Math.sin(t * 2.5 - 0.5);
        n.rotation.x = 0.09 * Math.sin(t * 2.2);
        n.rotation.z = 0.09 * Math.cos(t * 2.0);
      }
    },
  });

  const part = makeWorldSculptor(r.bone);

  // 1. BODY GEL ([0, 24, 0]) - Hollow translucent amber gelatinous cube with grounded puddle skirt,
  //    rounded corners, suspended bubble blisters, and luminous golden edge veins (`emissive_rune`).
  part('body_gel', 'root', [0, 24, 0], [-29, 0, -29], [29, 52, 29], ({ box, clearBox, point, ellipsoid }) => {
    // Solid rounded amber block footprint (x/z = -24..24 -> 1.25m core cube, flared to 1.50m at puddle!)
    box(-24, 0, -24, 24, 50, 24, amberGelHex, 'glass');

    // Grounded slumping ooze puddle skirt (y = 0..4, thick enough for rock-solid LOD0 & LOD1 minY === 0!)
    box(-27, 0, -26, 27, 2, 26, amberGelHex, 'glass');
    box(-25, 2, -25, 25, 5, 25, amberGelHex, 'glass');
    // Organic oozing corner lobes around the base
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        ellipsoid(sx * 24, 2.2, sz * 24, 4.8, 2.6, 4.8, amberGelHex, 'glass');
      }
    }

    // Soft bevel on the 4 vertical cube edges + top edges so silhouette reads glossy jelly, not rigid crate
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        clearBox(sx * 24, 5, sz * 24, sx * 24, 50, sz * 24);
      }
    }
    clearBox(-24, 49, -24, 24, 50, -24);
    clearBox(-24, 49, 24, 24, 50, 24);
    clearBox(-24, 49, -24, -24, 50, 24);
    clearBox(24, 49, -24, 24, 50, 24);

    // Carve a wide clean HOLLOW interior cavity so the ancient sword & skull shine unmistakably inside!
    clearBox(-21, 5, -21, 21, 46, 21);

    // Subtle melting amber drip-ribs running down the outer upper corners (`glass`)
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        ellipsoid(sx * 22, 41, sz * 22, 2.2, 5.5, 2.2, amberGelHex, 'glass');
        point(sx * 23, 47, sz * 23, amberRuneHex, 'emissive_rune');
        point(sx * 23, 46, sz * 23, amberRuneHex, 'emissive_rune');
      }
    }
    // Organic golden shimmer accents along the upper refracted edge rim
    for (let i = -20; i <= 20; i += 4) {
      point(i, 48, -23, amberRuneHex, 'emissive_rune');
      point(i, 48, 23, amberRuneHex, 'emissive_rune');
      point(-23, 48, i, amberRuneHex, 'emissive_rune');
      point(23, 48, i, amberRuneHex, 'emissive_rune');
    }

    // Scattered glowing micro-bubbles clinging inside the walls for unmistakable translucent depth
    const bubbles = [
      [-18, 15, 22, 1.8],
      [17, 21, 22, 2.2],
      [-15, 37, 22, 2.0],
      [14, 34, -22, 2.1],
      [-22, 26, -12, 2.0],
      [22, 15, 11, 1.9],
      [-10, 42, -22, 1.7],
      [19, 41, 10, 1.8],
      [0, 11, 22, 1.6],
    ];
    for (const [bx, by, bz, br] of bubbles) {
      ellipsoid(bx, by, bz, br, br, br, 0xffe48a, 'emissive_rune');
    }

    // Subtle puddle glow streaks pooling along the base skirt
    for (let i = -18; i <= 18; i += 6) {
      point(i, 1, 26, 0xffc642, 'emissive_rune');
      point(i, 1, -26, 0xffc642, 'emissive_rune');
    }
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

  // 4. CREST OOZE ([0, 49, 0]) - Smooth plump glossy amber crown domes crowning cube top
  part('crest_ooze', 'body_gel', [0, 49, 0], [-24, 46, -24], [24, 58, 24], ({ ellipsoid, box }) => {
    // Low connecting undulating amber ridge plate seated flush onto cube top
    box(-19, 47, -19, 19, 50, 19, 0xf2a524, 'glass');
    // Plump smooth glossy dome-droplets (solid uniform honey tone prevents stairstep ringing)
    ellipsoid(-9, 52.2, -5, 8.2, 4.8, 7.6, 0xffc03a, 'glass');
    ellipsoid(9, 51.6, 6, 7.6, 4.4, 7.2, 0xf5a928, 'glass');
    ellipsoid(-1, 53.5, 4, 5.8, 4.6, 5.4, 0xffcc4c, 'glass');
    ellipsoid(6, 51.8, -9, 5.4, 3.8, 5.6, 0xf5a928, 'glass');
    // Rising luminous golden crown bubbles
    ellipsoid(-9, 54.8, -5, 2.3, 2.2, 2.3, 0xffe994, 'emissive_rune');
    ellipsoid(9, 53.2, 6, 2.0, 2.0, 2.0, 0xffd24d, 'emissive_rune');
    ellipsoid(-1, 55.2, 4, 1.9, 1.9, 1.9, 0xfff3b5, 'emissive_rune');
  }, 'glass');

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
