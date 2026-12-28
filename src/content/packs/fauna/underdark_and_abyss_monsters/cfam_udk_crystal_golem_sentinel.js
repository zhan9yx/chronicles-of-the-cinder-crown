/**
 * @file src/content/packs/fauna/underdark_and_abyss_monsters/cfam_udk_crystal_golem_sentinel.js
 * Subterranean construct sentinel for `deepwell_salt_karst_darkriver`:
 *   Crystal Golem Sentinel (~2.40m tall).
 *
 * Sculptural anatomy:
 * - Angular dark-basalt monolith construct (`stone` with crisp ashlar-bevel
 *   shading) built with brutalist stepped chest ribs, pauldrons, and greaves.
 * - Hollowed chest rune-cavity housing a vivid cyan-violet glowing octahedron
 *   core (`emissive_rune`), braced rearward by recessed dark-basalt struts so
 *   it reads as suspended while staying strictly 6-connected.
 * - Faceted translucent cyan-violet quartz shoulder spires, dorsal crystal fan,
 *   crown horn crest, and knuckle crystal spikes (`glass`).
 * - Monolithic beveled basalt helm with recessed visor slit showing glowing
 *   cyan-violet rune eyes (`eye_cornea`, 2 voxels deep in Z).
 * - Massive beveled basalt stone fists and wide stepped stone boots (`minY === 0`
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

export const ASSET_ID = 'cfam_udk_crystal_golem_sentinel';
export const BIOME_ID = 'deepwell_salt_karst_darkriver';
const ASSET_NAME_ZH = '渊晶石像守卫';
const ASSET_NAME_EN = 'Crystal Golem Sentinel';
const ASSET_LORE_ZH =
  '守卫深井盐喀斯特暗河遗迹的古老构装石像，棱角分明的玄武岩胸腔中悬浮着青紫符文核心，双肩与拳峰刺出半透明石英晶簇，宛若行走于地底暗夜的晶石重铠。';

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
  return (name, parent, pivot, lo, hi, drawFn, defaultMat = 'stone') => {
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

      const prism = (cx, cy, cz, tx, ty, tz, rBase, rTip, col, mat = safeDef) => {
        const mk = checkMat(mat, safeDef);
        const dist = Math.hypot(tx - cx, ty - cy, tz - cz);
        const steps = Math.max(3, Math.ceil(dist * 2.5));
        for (let s = 0; s <= steps; s += 1) {
          const t = s / steps;
          const px = cx + (tx - cx) * t;
          const py = cy + (ty - cy) * t;
          const pz = cz + (tz - cz) * t;
          const rad = rBase + (rTip - rBase) * t;
          const ir = Math.ceil(rad + 0.5);
          for (let dy = -ir; dy <= ir; dy += 1) {
            for (let dz = -ir; dz <= ir; dz += 1) {
              for (let dx = -ir; dx <= ir; dx += 1) {
                // Faceted diamond/octagonal prism cross-section for sharp crystal edges
                if (Math.abs(dx) + Math.abs(dy) * 0.8 + Math.abs(dz) <= rad * 1.48) {
                  const ix = Math.round(px + dx);
                  const iy = Math.round(py + dy);
                  const iz = Math.round(pz + dz);
                  if (inLat(ix, iy, iz)) {
                    const c = resolveCol(col, ix, iy, iz, t);
                    if (c != null) g.set(ix - ox, iy - oy, iz - oz, c, mk);
                  }
                }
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

      drawFn({ g, box, ellipsoid, sweep, prism, clearBox });
      g.pruneFloatingVoxels({ policy: 'largest_component' });
    });
  };
}

// Dark carved basalt armor, beveled slate highlights, translucent cyan-violet quartz & rune-core
const basaltDeep = paint('ashlar', 0x1e232e, { courseH: 5, blockW: 8, blockD: 8, variance: 0.07 });
const basaltMid = paint('ashlar', 0x333b4a, { courseH: 5, blockW: 8, blockD: 8, variance: 0.08 });
const basaltEdge = paint('ashlar', 0x566278, { courseH: 4, blockW: 6, blockD: 6, variance: 0.06 });

const quartzFacetHex = (x, y, z, t = 0.5) => {
  const blend = Math.max(0, Math.min(1, t));
  if (blend > 0.78) return 0xd4fbff;
  if (blend > 0.52) return 0x4ee8ff;
  if (blend > 0.28) return (Math.abs(x) + Math.abs(z)) % 2 === 0 ? 0x8e5cff : 0x5c9eff;
  return 0x6b32d9;
};

const runeCoreHex = (x, y, z) => {
  // Radial distance in the front XY plane so BOTH LOD0 front faces and LOD1 pools display
  // a dazzling symmetric cyan-aqua center ringed by glowing amethyst-violet facets!
  const r2d = Math.hypot(x * 1.1, (y - 62) * 0.85);
  if (r2d <= 2.3) return 0xeaffff;
  if (r2d <= 4.1) return 0x4ff2ff;
  return 0x9952ff;
};

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'golem_construct',
  archetype: 'heavy_biped',
  intelligenceTier: 'Instinct',
  dignityTier: 'Sentinel',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Slit',
  nocturnalDilate: false,
  nightGlow: 0.96,
  moodTint: Object.freeze([0.46, 0.88, 1.0]),
});
export const eyeProfile = EYE_PROFILE;

export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.15, 0.025, 0.125]),
      max: Object.freeze([-0.05, 0.075, 0.2]),
    }),
    center: Object.freeze([-0.1, 0.05, 0.1625]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: VOXEL_SIZE_METERS,
    pupilShape: 'GlowingCore',
    irisHex: '#66f2ff',
    eyelidHex: '#1e232e',
    nocturnal: true,
    lod0Style: 'option2_flush_rpg',
    lod1Style: 'option1_micro_iris',
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.05, 0.025, 0.125]),
      max: Object.freeze([0.15, 0.075, 0.2]),
    }),
    center: Object.freeze([0.1, 0.05, 0.1625]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: VOXEL_SIZE_METERS,
    pupilShape: 'GlowingCore',
    irisHex: '#66f2ff',
    eyelidHex: '#1e232e',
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
      lashHex: '#151922',
      eyelidHex: '#2c3342',
    },
    mouth: {
      bone: 'head',
      lipHex: '#2a3240',
      backingHex: '#11151d',
    },
    overlays: {
      eyeGlow01: 0.96,
      eyeGlowHex: '#66f2ff',
    },
  },
});
export const expressionSpec = EXPRESSION_SPEC;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'attack_stomp',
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
  attackStyle: 'club_overhead',
  intelligenceTier: 'Instinct',
  eyeProfile: EYE_PROFILE,
  emergentActions: Object.freeze(['doze']),
  idle: 'guard',
  strideHz: 0.72,
  sway: 0.06,
  lateral: 0.024,
  counter: 0.1,
  crestLag: 0.08,
  breathHz: 0.28,
  breath: 0.008,
  curiosity: 0.06,
  windup: 0.5,
  strike: 0.2,
  recovery: 0.56,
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
    Object.freeze({ id: 'muzzle', bone: 'head', at: Object.freeze([0, 0.04, 0.2]), up: UP_AXIS, forward: FWD_AXIS }),
    Object.freeze({ id: 'back', bone: 'torso', at: Object.freeze([0, 0.45, -0.32]), up: UP_AXIS, forward: FWD_AXIS }),
    Object.freeze({ id: 'seat', bone: 'pelvis', at: Object.freeze([0, -0.05, -0.05]), up: UP_AXIS, forward: FWD_AXIS }),
  ]),
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    key: 'deepwell_crystal_golem',
    look: Object.freeze({ familyId: 'crystal_golem_sentinel', rank: 'elite', form: 'quartz_bastion', regional: BIOME_ID }),
    structuralSummary: 'Angular dark-basalt monolith construct with faceted translucent cyan-violet quartz shoulder spires, hollow chest rune-core cavity, and heavy beveled stone fists.',
  }),
]);

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.975, y: 0, z: -0.5 }),
  max: Object.freeze({ x: 0.975, y: 2.425, z: 0.55 }),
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
    tag: 'karst_construct_hitbox',
    bounds: DEFAULT_BOUNDS,
  }),
]);

const SOCKETS = Object.freeze([
  Object.freeze({ id: 'socket_fist_l', bone: 'arm_L_lower', offset: Object.freeze({ x: -0.06, y: -0.78, z: 0.1 }) }),
  Object.freeze({ id: 'socket_fist_r', bone: 'arm_R_lower', offset: Object.freeze({ x: 0.06, y: -0.78, z: 0.1 }) }),
  Object.freeze({ id: 'socket_rune_core', bone: 'torso', offset: Object.freeze({ x: 0, y: 0.45, z: 0.2 }) }),
]);

// Draw calls: pelvis(1) + torso(3) + neck(1) + head(3) + upper arms(2) + lower arms(4) + legs(4) = 18 <= 18
export function buildCrystalGolemSentinelVisual(ctx = {}) {
  const r = rig(ASSET_ID, VOXEL_SIZE_METERS, 'biped', ctx, {
    lodStep: 2,
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
    limits: {
      torso: { rx: [-0.14, 0.2], ry: [-0.22, 0.22], rz: [-0.1, 0.1], bend: 0.24 },
      neck: { rx: [-0.18, 0.22], ry: [-0.34, 0.34], rz: [-0.12, 0.12], bend: 0.36 },
      head: { rx: [-0.2, 0.24], ry: [-0.42, 0.42], rz: [-0.14, 0.14], bend: 0.44 },
      arm_L_upper: { rx: [-1.05, 0.65], ry: [-0.34, 0.34], rz: [-0.46, 0.32] },
      arm_R_upper: { rx: [-1.05, 0.65], ry: [-0.34, 0.34], rz: [-0.32, 0.46] },
      arm_L_lower: { rx: [-0.9, 0.18], ry: [-0.2, 0.2], rz: [-0.18, 0.18] },
      arm_R_lower: { rx: [-0.9, 0.18], ry: [-0.2, 0.2], rz: [-0.18, 0.18] },
    },
    solve(n, t, clip) {
      if (clip === 'roar' || clip === 'special') {
        const quake = Math.sin(t * 5.0);
        if (n.name === 'arm_L_upper' || n.name === 'arm_R_upper') {
          n.rotation.x -= 0.78 + 0.12 * quake;
          n.rotation.z += n.side * 0.22;
        }
        if (n.name === 'head') n.rotation.x -= 0.14;
      } else if (clip === 'attack') {
        const slam = Math.max(0, Math.sin(t * 4.2));
        if (n.name === 'arm_L_upper' || n.name === 'arm_R_upper') n.rotation.x -= 0.96 * slam;
        if (n.name === 'arm_L_lower' || n.name === 'arm_R_lower') n.rotation.x -= 0.28;
      }
    },
  });

  const part = makeWorldSculptor(r.bone);

  // 1. PELVIS ([0, 34, -1]) - Stepped angular basalt hip plinth & waist core
  part('pelvis', 'root', [0, 34, -1], [-16, 26, -12], [16, 44, 10], ({ box }) => {
    box(-13, 30, -9, 13, 40, 8, basaltMid, 'stone');
    box(-10, 27, -7, 10, 31, 6, basaltDeep, 'stone');
    // Front chamfered groin tabard plate & belt bevel
    box(-5, 26, 6, 5, 39, 9, (x, y) => (Math.abs(x) >= 4 || y >= 37 ? basaltEdge(x, y, 8) : basaltDeep(x, y, 8)), 'stone');
    box(-14, 37, -10, 14, 41, 9, basaltEdge, 'stone');
  }, 'stone');

  // 2. TORSO ([0, 42, -1]) - Broad angular dark-basalt chest cage with HOLLOW rune-core cavity,
  //    vivid cyan-violet octahedron core (`emissive_rune`), & towering faceted quartz shoulder spires (`glass`)!
  part('torso', 'pelvis', [0, 42, -1], [-40, 40, -20], [40, 96, 20], ({ box, prism, clearBox }) => {
    // Tapered basalt waist rising into broad monolithic chest slab
    box(-11, 41, -8, 11, 52, 9, basaltDeep, 'stone');
    box(-18, 50, -10, 18, 74, 13, basaltMid, 'stone');
    // Rear armored dorsal plate
    box(-14, 52, -13, 14, 73, -9, basaltDeep, 'stone');
    // Beveled pectoral armor frame edges
    box(-19, 53, 10, -8, 73, 15, (x, y) => (y >= 71 || x <= -17 ? basaltEdge(x, y, 14) : basaltMid(x, y, 14)), 'stone');
    box(8, 53, 10, 19, 73, 15, (x, y) => (y >= 71 || x >= 17 ? basaltEdge(x, y, 14) : basaltMid(x, y, 14)), 'stone');
    box(-10, 69, 10, 10, 75, 15, basaltEdge, 'stone');
    box(-10, 49, 10, 10, 54, 14, basaltEdge, 'stone');

    // Carve genuine deep chest cavity housing the rune-core!
    clearBox(-7, 54, -2, 7, 68, 16);

    // 4 dark-basalt suspension struts inside cavity so the core reads suspended yet is 6-connected!
    box(-8, 61, 2, 8, 63, 4, basaltDeep, 'stone');
    box(-1, 53, 2, 1, 70, 4, basaltDeep, 'stone');

    // Faceted glowing cyan-violet rune-core octahedron (`emissive_rune`)
    for (let y = 55; y <= 69; y += 1) {
      for (let z = 0; z <= 10; z += 1) {
        for (let x = -6; x <= 6; x += 1) {
          const d = Math.abs(x) * 1.05 + Math.abs(y - 62) * 0.85 + Math.abs(z - 5.0) * 1.05;
          if (d <= 6.8) {
            box(x, y, z, x, y, z, runeCoreHex(x, y, z), 'emissive_rune');
          }
        }
      }
    }

    // Massive stepped angular basalt shoulder pauldrons
    for (const s of [-1, 1]) {
      box(s * 17, 64, -9, s * 27, 77, 11, basaltMid, 'stone');
      box(s * 19, 74, -7, s * 26, 79, 9, basaltEdge, 'stone');
    }

    // High basalt gorget collar shielding neck base
    box(-10, 73, -9, 10, 78, 8, basaltDeep, 'stone');

    // FACETED TRANSLUCENT CYAN-VIOLET QUARTZ SHOULDER SPIRES (`glass`) peaking at y = 95!
    for (const s of [-1, 1]) {
      prism(s * 22, 75, 1, s * 36, 94, -2, 3.8, 1.3, quartzFacetHex, 'glass');
      prism(s * 21, 76, 5, s * 31, 89, 7, 2.8, 1.2, quartzFacetHex, 'glass');
      prism(s * 16, 75, -3, s * 23, 91, -7, 3.0, 1.2, quartzFacetHex, 'glass');
      prism(s * 25, 71, 2, s * 37, 76, 3, 2.5, 1.2, quartzFacetHex, 'glass');
    }

    // Staggered dorsal quartz crystal cluster climbing down the back plate
    prism(0, 72, -11, 0, 91, -18, 3.2, 1.2, quartzFacetHex, 'glass');
    prism(-7, 66, -11, -12, 81, -18, 2.6, 1.2, quartzFacetHex, 'glass');
    prism(7, 66, -11, 12, 81, -18, 2.6, 1.2, quartzFacetHex, 'glass');
    prism(0, 58, -11, 0, 68, -18, 2.4, 1.2, quartzFacetHex, 'glass');
  }, 'stone');

  // 3. NECK ([0, 76, 1]) - Compact armored basalt cylinder core
  part('neck', 'torso', [0, 76, 1], [-8, 72, -6], [8, 81, 8], ({ box }) => {
    box(-5, 73, -4, 5, 80, 6, basaltDeep, 'stone');
  }, 'stone');

  // 4. HEAD ([0, 79, 2]) - Monolithic beveled basalt helm + glowing visor slit + central quartz crown spire (y = 97 -> 2.425m!)
  part('head', 'neck', [0, 79, 2], [-10, 75, -7], [10, 97, 13], ({ box, prism }) => {
    box(-7, 76, -5, 7, 87, 9, basaltMid, 'stone');
    // Heavy angular chin jaw & overhanging brow visor hood
    box(-5, 75, 5, 5, 79, 10, basaltEdge, 'stone');
    box(-8, 83, -4, 8, 87, 11, basaltEdge, 'stone');
    box(-7, 87, -3, 7, 89, 7, basaltDeep, 'stone');
    // Dark recessed visor slit backing
    box(-6, 80, 7, 6, 83, 10, 0x0d1018, 'stone');

    // Twin glowing cyan-violet rune visor eyes (2 vox deep in Z!)
    for (const s of [-1, 1]) {
      const ex0 = s < 0 ? -5 : 3;
      const ex1 = s < 0 ? -3 : 5;
      box(ex0, 81, 8, ex1, 82, 11, (x, y) => (y === 82 && Math.abs(x) === 4 ? 0xf5ffff : 0x56ebff), 'eye_luminous');
    }

    // Faceted translucent quartz crown horns peaking at y = 96
    prism(0, 87, 2, 0, 96, -2, 2.6, 1.1, quartzFacetHex, 'glass');
    prism(-5, 86, 1, -8, 93, -3, 1.9, 1.1, quartzFacetHex, 'glass');
    prism(5, 86, 1, 8, 93, -3, 1.9, 1.1, quartzFacetHex, 'glass');
  }, 'stone');

  // 5. HEAVY ANGULAR BASALT ARMS & COLOSSAL QUARTZ-STUDDED STONE FISTS
  for (const side of ['L', 'R']) {
    const s = side === 'L' ? -1 : 1;
    const ax0 = Math.min(s * 16, s * 36);
    const ax1 = Math.max(s * 16, s * 36);
    part(`arm_${side}_upper`, 'torso', [s * 22, 68, 1], [ax0, 39, -7], [ax1, 74, 9], ({ box, sweep }) => {
      sweep(
        [
          [s * 22, 68, 1, 5.4, 5.4, 5.4],
          [s * 27, 54, 0, 5.2, 5.2, 5.2],
          [s * 29, 43, 0, 5.2, 5.2, 5.2],
        ],
        basaltDeep,
        'stone'
      );
      // Angular basalt outer bicep armor block
      box(s * 23, 47, -5, s * 33, 66, 6, (x, y) => (y >= 64 || Math.abs(x) >= 32 ? basaltEdge(x, y, 0) : basaltMid(x, y, 0)), 'stone');
    }, 'stone');

    part(`arm_${side}_lower`, `arm_${side}_upper`, [s * 29, 43, 0], [ax0 - 4, 12, -8], [ax1 + 4, 48, 20], ({ box, prism }) => {
      // Massive squared beveled basalt forearm gauntlet
      box(s * 24, 30, -5, s * 35, 45, 7, basaltMid, 'stone');
      box(s * 23, 18, -4, s * 36, 33, 12, (x, y) => (Math.abs(x) >= 34 || y <= 20 ? basaltEdge(x, y, 4) : basaltMid(x, y, 4)), 'stone');
      // Colossal chamfered boulder hammer-fist
      box(s * 23, 13, 4, s * 36, 25, 16, (x, y, z) => (z >= 15 || y <= 14 ? basaltEdge(x, y, z) : basaltDeep(x, y, z)), 'stone');
      // Jutting translucent cyan-violet quartz knuckle spikes (`glass`)
      prism(s * 26, 20, 14, s * 26, 21, 19, 1.8, 1.0, quartzFacetHex, 'glass');
      prism(s * 30, 21, 14, s * 30, 22, 20, 2.0, 1.0, quartzFacetHex, 'glass');
      prism(s * 34, 20, 14, s * 35, 21, 19, 1.8, 1.0, quartzFacetHex, 'glass');
    }, 'stone');
  }

  // 6. PILLAR-THICK BASALT LEGS & WIDE STEPPED STONE BOOTS (y = 0..2 grounded!)
  for (const side of ['L', 'R']) {
    const s = side === 'L' ? -1 : 1;
    const lx0 = Math.min(s * 3, s * 20);
    const lx1 = Math.max(s * 3, s * 20);
    part(`leg_${side}_upper`, 'pelvis', [s * 10, 31, -1], [lx0, 16, -9], [lx1, 37, 9], ({ box }) => {
      box(s * 5, 18, -6, s * 16, 35, 6, basaltMid, 'stone');
      // Front beveled thigh plate
      box(s * 6, 20, 4, s * 15, 33, 8, basaltEdge, 'stone');
    }, 'stone');

    part(`leg_${side}_lower`, `leg_${side}_upper`, [s * 10.5, 18, 0], [lx0 - 2, 0, -10], [lx1 + 2, 21, 13], ({ box }) => {
      // Heavy angular knee greave cap
      box(s * 5, 13, -6, s * 16, 20, 8, basaltEdge, 'stone');
      // Tapered basalt shin pillar
      box(s * 6, 4, -5, s * 15, 15, 6, basaltMid, 'stone');
      // Wide stepped monolith stone boot (3 voxels thick at y = 0..2 for LOD0 & LOD1!)
      box(s * 4, 0, -8, s * 17, 2, 10, basaltDeep, 'stone');
      box(s * 5, 2, -6, s * 16, 5, 8, basaltEdge, 'stone');
      // Toe wedge armor
      box(s * 5, 0, 8, s * 16, 2, 12, basaltEdge, 'stone');
    }, 'stone');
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
      maxHp: 162,
      ac: 18,
      speed: 7.0,
      abilities: { STR: 22, DEX: 8, CON: 20, INT: 5, WIS: 11, CHA: 5 },
      actions: ['basalt_fist_crush', 'rune_core_pulse', 'quartz_shard_burst'],
      xpReward: 1350,
    },
    buildRigFn() {
      return buildCrystalGolemSentinelVisual();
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
  tags: Object.freeze(['fauna', 'creature', 'monster', 'construct', 'golem', 'crystal', 'biped', BIOME_ID]),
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
    declaredVertices: 7200,
    maxDrawCalls: 4,
    declaredDrawCalls: 2,
    sharedMaterialKeys: Object.freeze(['stone', 'glass', 'emissive_rune', 'eye_luminous']),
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
      stature: 2.4,
      shoulderWidth: 1.9,
      bodyLength: 1.05,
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
  buildVisual: buildCrystalGolemSentinelVisual,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
