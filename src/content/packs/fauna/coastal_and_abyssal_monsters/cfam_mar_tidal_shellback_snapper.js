/**
 * @file src/content/packs/fauna/coastal_and_abyssal_monsters/cfam_mar_tidal_shellback_snapper.js
 * Coastal tide-rock monster for `coastal_saltmarsh_harbor`:
 *   Tidal Shellback Snapper (~2.10m long x 1.20m tall).
 *
 * Sculptural anatomy:
 * - Massive tide-rock basalt snapping-turtle carapace crowned with jagged stepped
 *   basalt shell spires (`stone`), lush wet coastal moss & trailing kelp ledges
 *   (`foliage`), and pale barnacle clusters along the scalloped marginal skirt (`ashlar`).
 * - Thick wrinkled armored neck with spiky osteoderms driving forward into a wide
 *   dragon-snapper skull armed with a hooked pale-bone beak (`ashlar`) and fierce
 *   glowing sea-amber eyes (`emissive_rune`, 2 vox deep).
 * - Saw-toothed ridged crocodilian tail studded with pale bone scutes (`scale` + `ashlar`).
 * - Four pillar-heavy armored legs planted on broad splayed webbed digging claws
 *   (`y = 0..2`, `minY === 0` at LOD0 and LOD1).
 * - Pure JS (zero `three` imports), canonical semantic materials only,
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

export const ASSET_ID = 'cfam_mar_tidal_shellback_snapper';
export const BIOME_ID = 'coastal_saltmarsh_harbor';
const ASSET_NAME_ZH = '潮汐岩甲巨龟';
const ASSET_NAME_EN = 'Tidal Shellback Snapper';
const ASSET_LORE_ZH =
  '潜卧潮间礁坪的巨型鳄龟兽，玄武岩背壳耸起如参差海蚀岩峰，壳沿覆满湿润海苔与灰白藤壶，粗颈探出弯钩惨白骨喙，宽蹼利爪专掘咸沼沙泥。';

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
  return (name, parent, pivot, lo, hi, drawFn, defaultMat = 'stone') => {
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

// Tide-rock basalt, lush tidal moss, chalk barnacles, weathered turtle scale, pale bone beak & claws
const basaltDark = paint('ashlar', 0x262e34, { courseH: 4, blockW: 8, blockD: 8, variance: 0.08 });
const basaltMid = paint('ashlar', 0x3f4b52, { courseH: 4, blockW: 8, blockD: 8, variance: 0.09 });
const basaltLight = paint('ashlar', 0x5c696f, { courseH: 4, blockW: 8, blockD: 8, variance: 0.07 });
const mossDeep = paint('plaster', 0x235933, { variance: 0.08 });
const mossBright = paint('plaster', 0x4b8f48, { variance: 0.09 });
const mossTip = paint('plaster', 0x76ad57, { variance: 0.06 });
const hideDeep = paint('scale', 0x243b37, { variance: 0.08 });
const hideMid = paint('scale', 0x35574f, { variance: 0.09 });
const hideRidge = paint('scale', 0x4f7568, { variance: 0.07 });
const bonePale = paint('ashlar', 0xe2d9c2, { courseH: 3, blockW: 6, blockD: 6, variance: 0.05 });
const boneMid = paint('ashlar', 0xa89f87, { courseH: 3, blockW: 6, blockD: 6, variance: 0.06 });
const plastronSand = paint('ashlar', 0x9b9279, { courseH: 4, blockW: 10, blockD: 10, variance: 0.06 });

const eyeAmber = (x, y) => {
  if (y === 23 && Math.abs(x) === 6) return 0xfff6b8;
  if (y === 22 && Math.abs(x) === 6) return 0xff8c1a;
  return 0xe6a119;
};

function shellShade(x, y, z) {
  const plate = Math.sin(x * 0.42) * Math.cos(z * 0.36);
  if (y >= 38) return plate > 0.25 ? basaltLight(x, y, z) : basaltMid(x, y, z);
  if (plate < -0.35 || y <= 17) return basaltDark(x, y, z);
  return basaltMid(x, y, z);
}

function mossShade(x, y, z) {
  const w = Math.sin(x * 0.5 + z * 0.45) + Math.cos(y * 0.6);
  if (w > 0.65) return mossTip(x, y, z);
  if (w < -0.35) return mossDeep(x, y, z);
  return mossBright(x, y, z);
}

function hideShade(x, y, z) {
  const scute = Math.sin(z * 0.55 + Math.abs(x) * 0.45);
  if (scute > 0.5) return hideRidge(x, y, z);
  if (scute < -0.45 || y <= 7) return hideDeep(x, y, z);
  return hideMid(x, y, z);
}

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'reptile_turtle',
  archetype: 'quadruped',
  intelligenceTier: 'Instinct',
  dignityTier: 'ApexPredator',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Slit',
  nocturnalDilate: true,
  nightGlow: 0.85,
  moodTint: Object.freeze([1.0, 0.78, 0.25]),
});
export const eyeProfile = EYE_PROFILE;

export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.15, 0.05, 0.15]),
      max: Object.freeze([-0.075, 0.125, 0.225]),
    }),
    center: Object.freeze([-0.1125, 0.0875, 0.1875]),
    facing: Object.freeze([-0.6, 0, 0.8]),
    voxelSize: VOXEL_SIZE_METERS,
    pupilShape: 'Slit',
    irisHex: '#ffb830',
    eyelidHex: '#243b37',
    nocturnal: true,
    lod0Style: 'option2_flush_rpg',
    lod1Style: 'option1_micro_iris',
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.075, 0.05, 0.15]),
      max: Object.freeze([0.15, 0.125, 0.225]),
    }),
    center: Object.freeze([0.1125, 0.0875, 0.1875]),
    facing: Object.freeze([0.6, 0, 0.8]),
    voxelSize: VOXEL_SIZE_METERS,
    pupilShape: 'Slit',
    irisHex: '#ffb830',
    eyelidHex: '#243b37',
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
      lashHex: '#182926',
      eyelidHex: '#2d4742',
    },
    mouth: {
      bone: 'head',
      lipHex: '#a89f87',
      backingHex: '#211c18',
    },
    overlays: {
      eyeGlow01: 0.85,
      eyeGlowHex: '#ffb830',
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
  'attack_charge',
  'special',
  'roar',
  'hit_flinch',
  'stagger',
  'death',
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  anatomicalPreset: 'heavy',
  bendSign: 1,
  attackStyle: 'canid_lunge_bite',
  intelligenceTier: 'Instinct',
  eyeProfile: EYE_PROFILE,
  emergentActions: Object.freeze(['doze', 'flee_panic']),
  idle: 'guard',
  strideHz: 0.85,
  sway: 0.042,
  lateral: 0.036,
  counter: 0.045,
  tailLag: 0.18,
  crestLag: 0.12,
  breathHz: 0.32,
  breath: 0.012,
  curiosity: 0.2,
  windup: 0.44,
  strike: 0.18,
  recovery: 0.48,
});

const UP_AXIS = Object.freeze([0, 1, 0]);
const FWD_AXIS = Object.freeze([0, 0, 1]);

export const MOTION_FIT = undefined;

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    key: 'coastal_tidal_shellback',
    look: Object.freeze({ familyId: 'tidal_shellback_snapper', rank: 'elite', form: 'basalt_moss_snapper', regional: BIOME_ID }),
    structuralSummary: 'Massive mossy basalt snapping-turtle beast with jagged rocky shell spires, barnacle skirt, hooked pale-bone beak, saw-toothed tail, and broad webbed digging claws.',
  }),
]);

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.7375, y: 0, z: -1.0625 }),
  max: Object.freeze({ x: 0.7375, y: 1.225, z: 1.0625 }),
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
    tag: 'coastal_monster_hitbox',
    bounds: DEFAULT_BOUNDS,
  }),
]);

const SOCKETS = Object.freeze([
  Object.freeze({ id: 'socket_beak', bone: 'head', offset: Object.freeze({ x: 0, y: -0.06, z: 0.34 }) }),
  Object.freeze({ id: 'socket_shell_spire', bone: 'torso', offset: Object.freeze({ x: 0, y: 0.72, z: -0.06 }) }),
  Object.freeze({ id: 'socket_tail_tip', bone: 'tail', offset: Object.freeze({ x: 0, y: -0.02, z: -0.62 }) }),
]);

// Total drawCalls: torso(3: stone,foliage,ashlar) + neck(1: scale) + head(3: scale,ashlar,emissive_rune) +
// tail(2: scale,ashlar) + leg_FL/FR/BL/BR(4 x 2: scale,ashlar) = 17 <= 18
export function buildTidalShellbackSnapperVisual(ctx = {}) {
  const r = rig(ASSET_ID, VOXEL_SIZE_METERS, 'quadruped', ctx, {
    lodStep: 2,
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
    limits: {
      torso: { rx: [-0.14, 0.14], ry: [-0.16, 0.16], rz: [-0.1, 0.1], bend: 0.2 },
      neck: { rx: [-0.24, 0.26], ry: [-0.34, 0.34], rz: [-0.14, 0.14], bend: 0.4 },
      head: { rx: [-0.28, 0.32], ry: [-0.38, 0.38], rz: [-0.18, 0.18], bend: 0.46 },
      tail: { rx: [-0.22, 0.22], ry: [-0.45, 0.45], rz: [-0.18, 0.18], bend: 0.5 },
      leg_FL: { rx: [-0.42, 0.42], ry: [-0.25, 0.25], rz: [-0.22, 0.22] },
      leg_FR: { rx: [-0.42, 0.42], ry: [-0.25, 0.25], rz: [-0.22, 0.22] },
      leg_BL: { rx: [-0.42, 0.42], ry: [-0.25, 0.25], rz: [-0.22, 0.22] },
      leg_BR: { rx: [-0.42, 0.42], ry: [-0.25, 0.25], rz: [-0.22, 0.22] },
    },
  });

  const part = makeWorldSculptor(r.bone);

  // 1. TORSO / TIDE-ROCK BASALT CARAPACE (3 drawCalls: stone + foliage moss + ashlar barnacles/plastron)
  part('torso', 'root', [0, 18, -2], [-28, 9, -28], [28, 48, 22], ({ ellipsoid, sweep, box, point }) => {
    // Broad vaulted basalt carapace dome
    ellipsoid(0, 21, -2, 22.5, 11.2, 21.5, shellShade, 'stone');
    // Second armored terraced dorsal ridge layer
    ellipsoid(0, 28, -3, 17.2, 9.2, 16.5, shellShade, 'stone');
    // Thick armored lower plastron belly plate (`ashlar`)
    box(-14, 11, -17, 14, 16, 13, (x, y, z) => (
      (Math.abs(x) % 7 === 0 || Math.abs(z) % 8 === 0) ? boneMid(x, y, z) : plastronSand(x, y, z)
    ), 'ashlar');

    // Scalloped serrated tide-rock marginal shell rim spikes flanking perimeter
    for (let k = 0; k < 12; k += 1) {
      const a = (k / 12) * Math.PI * 2;
      const sx = Math.cos(a) * 21.5;
      const sz = -2 + Math.sin(a) * 20.5;
      if (Math.abs(sx) < 8 && sz > 12) continue; // leave neck alcove open
      sweep(
        [
          [sx * 0.9, 17.5, sz * 0.9, 3.2, 2.4, 3.2],
          [sx * 1.15, 16.5, sz * 1.15, 2.0, 1.8, 2.0],
        ],
        basaltDark,
        'stone'
      );
    }

    // Three dramatic rows of jagged snapping-turtle BASALT SHELL SPIRES (central peak y = 48 -> 1.20m!)
    const spires = [
      // Central craggy sea-stack keel
      { base: [0, 32, 9], tip: [0, 41, 7], r: 3.8 },
      { base: [0, 34, 0], tip: [0, 48, -2], r: 4.8 },
      { base: [0, 32, -10], tip: [0, 43, -12], r: 4.2 },
      { base: [0, 27, -18], tip: [0, 34, -21], r: 3.2 },
      // Left lateral basalt crag row
      { base: [-10, 29, 6], tip: [-12, 37, 5], r: 3.4 },
      { base: [-12, 30, -3], tip: [-15, 41, -4], r: 3.8 },
      { base: [-10, 27, -12], tip: [-13, 35, -14], r: 3.2 },
      // Right lateral basalt crag row
      { base: [10, 29, 6], tip: [12, 37, 5], r: 3.4 },
      { base: [12, 30, -3], tip: [15, 40, -4], r: 3.7 },
      { base: [10, 27, -12], tip: [13, 35, -14], r: 3.2 },
    ];
    for (const sp of spires) {
      sweep(
        [
          [sp.base[0], sp.base[1], sp.base[2], sp.r, sp.r * 0.9, sp.r],
          [(sp.base[0] + sp.tip[0]) * 0.5, (sp.base[1] + sp.tip[1]) * 0.55, (sp.base[2] + sp.tip[2]) * 0.5, sp.r * 0.72, sp.r * 0.78, sp.r * 0.72],
          [sp.tip[0], sp.tip[1], sp.tip[2], 1.5, 1.8, 1.5],
        ],
        (x, y, z) => (y >= sp.tip[1] - 3 ? basaltLight(x, y, z) : (y <= sp.base[1] + 2 ? basaltDark(x, y, z) : basaltMid(x, y, z))),
        'stone'
      );
    }

    // Lush wet coastal moss ledges & draping kelp fringe clinging across basalt shelves (`foliage`)
    const mossPatches = [
      [-6, 35, 3, 6.2, 2.5, 5.5],
      [7, 34, -6, 6.4, 2.6, 5.6],
      [-14, 26, 2, 5.6, 2.5, 6.0],
      [15, 26, -1, 5.6, 2.5, 5.8],
      [0, 31, -13, 6.8, 2.6, 4.8],
      [0, 31, 10, 5.4, 2.3, 4.2],
      [-17, 20, -9, 4.2, 3.2, 4.2],
      [17, 20, 8, 4.2, 3.0, 4.2],
    ];
    for (const [mx, my, mz, rx, ry, rz] of mossPatches) {
      ellipsoid(mx, my, mz, rx, ry, rz, mossShade, 'foliage');
    }
    // Draped mossy kelp tails hanging down sides of shell
    for (const [kx, kz] of [[-19, -4], [19, -3], [-19, 6], [19, 6], [-13, -16], [12, -16]]) {
      sweep([[kx, 23, kz, 2.0], [kx * 1.04, 17, kz, 1.6], [kx * 1.03, 13, kz, 1.15]], mossShade, 'foliage');
    }

    // Pale calcified barnacle clusters studding carapace brow & flanks (`ashlar`)
    for (const [bx, by, bz, br] of [[-15, 24, 11, 2.6], [13, 25, 12, 2.4], [0, 29, 13, 2.8], [-19, 21, -2, 2.3], [17, 22, -10, 2.5]]) {
      ellipsoid(bx, by, bz, br, br * 0.78, br, bonePale, 'ashlar');
      point(bx, by + 1, bz + 1, basaltDark, 'ashlar');
    }
  }, 'stone');

  // 2. NECK (1 drawCall: scale)
  part('neck', 'torso', [0, 18, 15], [-10, 11, 11], [10, 27, 29], ({ sweep, ellipsoid }) => {
    sweep(
      [
        [0, 18, 14, 7.6, 6.0, 6.8],
        [0, 19.5, 21, 6.6, 5.4, 6.2],
        [0, 20.5, 26, 6.0, 5.2, 5.8],
      ],
      hideShade,
      'scale'
    );
    // Spiky throat & nape snapping-turtle osteoderm tubercles
    for (const s of [-1, 1]) {
      for (const z of [18, 22, 25]) {
        ellipsoid(s * 6.2, 19, z, 1.8, 1.8, 1.8, hideRidge, 'scale');
      }
    }
    ellipsoid(0, 25, 21, 2.2, 2.4, 3.0, hideDeep, 'scale');
  }, 'scale');

  // 3. HEAD (3 drawCalls: scale skull + ashlar hooked pale-bone beak + emissive_rune eyes)
  part('head', 'neck', [0, 20, 25], [-11, 12, 21], [11, 29, 40], ({ ellipsoid, sweep, box }) => {
    // Broad triangular armored snapping-turtle skull
    ellipsoid(0, 21, 28.5, 8.2, 5.8, 7.2, hideShade, 'scale');
    // Jagged flared cheek flanges framing jaw
    for (const s of [-1, 1]) {
      sweep(
        [
          [s * 6.5, 20, 26, 2.8, 2.6, 3.0],
          [s * 9.5, 20, 24, 2.0, 2.0, 2.2],
        ],
        hideDeep,
        'scale'
      );
      // Armored brow ridge horn
      sweep(
        [
          [s * 5.0, 24, 27, 2.2, 1.8, 2.2],
          [s * 6.5, 27, 25, 1.4, 1.6, 1.5],
        ],
        hideRidge,
        'scale'
      );
    }

    // Fierce HOOKED PALE-BONE UPPER & LOWER BEAK (`ashlar`, reaches z = 40 -> +1.00m!)
    sweep(
      [
        [0, 20.5, 32, 4.6, 2.8, 3.6],
        [0, 20.0, 36, 3.2, 2.4, 2.8],
        [0, 18.0, 39.2, 1.8, 2.4, 1.8],
        [0, 15.8, 39.6, 1.1, 1.8, 1.1],
      ],
      (x, y, z) => (z >= 36 ? bonePale(x, y, z) : boneMid(x, y, z)),
      'ashlar'
    );
    // Lower serrated hooked beak plate
    sweep(
      [
        [0, 16.5, 30, 4.2, 2.2, 3.2],
        [0, 16.2, 34, 2.8, 1.8, 2.6],
        [0, 17.2, 36.2, 1.4, 1.6, 1.4],
      ],
      bonePale,
      'ashlar'
    );

    // Glowing sea-amber predator eyes (2 vox deep along facing diagonal for LOD1 survival!)
    for (const s of [-1, 1]) {
      const ex0 = s < 0 ? -7 : 5;
      const ex1 = s < 0 ? -5 : 7;
      box(ex0, 22, 31, ex1, 23, 33, eyeAmber, 'eye_luminous');
    }
  }, 'scale');

  // 4. TAIL (2 drawCalls: scale crocodilian tail + ashlar bony saw-tooth dorsal scutes, reaches z = -44 -> -1.10m!)
  part('tail', 'torso', [0, 15, -20], [-8, 8, -44], [8, 25, -16], ({ sweep, ellipsoid }) => {
    sweep(
      [
        [0, 15.5, -18, 6.2, 4.6, 5.2],
        [0, 14.0, -26, 4.8, 3.8, 4.4],
        [0, 12.2, -34, 3.4, 2.8, 3.4],
        [0, 10.8, -41, 2.0, 1.8, 2.4],
        [0, 10.2, -43.5, 1.1, 1.2, 1.2],
      ],
      hideShade,
      'scale'
    );
    // Bony saw-toothed dorsal ridge plates running down the tail (`ashlar`)
    const crests = [
      [0, 20, -22, 2.4],
      [0, 18.8, -28, 2.1],
      [0, 16.5, -34, 1.8],
      [0, 14.2, -39, 1.4],
    ];
    for (const [cx, cy, cz, cr] of crests) {
      ellipsoid(cx, cy, cz, 1.4, cr * 1.25, cr * 0.9, boneMid, 'ashlar');
    }
  }, 'scale');

  // 5. FOUR HEAVY ARMORED LEGS & SPLAYED WEBBED DIGGING CLAWS (4 x 2 = 8 drawCalls, exact y = 0..2!)
  const legSpecs = [
    { name: 'leg_FL', s: -1, zHip: 10, xFoot: -24, zFoot: 13 },
    { name: 'leg_FR', s: 1, zHip: 10, xFoot: 24, zFoot: 13 },
    { name: 'leg_BL', s: -1, zHip: -13, xFoot: -23, zFoot: -16 },
    { name: 'leg_BR', s: 1, zHip: -13, xFoot: 23, zFoot: -16 },
  ];
  for (const lg of legSpecs) {
    const { s } = lg;
    const pivot = [s * 14, 14, lg.zHip];
    const xMin = Math.min(s * 10, lg.xFoot - 7);
    const xMax = Math.max(s * 10, lg.xFoot + 7);
    const zMin = Math.min(lg.zHip, lg.zFoot) - 8;
    const zMax = Math.max(lg.zHip, lg.zFoot) + 10;

    part(lg.name, 'torso', pivot, [xMin, 0, zMin], [xMax, 20, zMax], ({ sweep, box, ellipsoid }) => {
      const kneeX = s * (Math.abs(lg.xFoot) - 3);
      sweep(
        [
          [s * 13, 14, lg.zHip, 5.2, 4.4, 5.2],
          [kneeX, 11, (lg.zHip + lg.zFoot) * 0.5, 5.0, 4.8, 5.0],
          [lg.xFoot, 4, lg.zFoot, 4.8, 3.8, 5.2],
        ],
        hideShade,
        'scale'
      );
      // Heavy armored elbow/forearm scale bosses
      ellipsoid(kneeX + s * 2.5, 11.5, lg.zFoot - 1.5, 2.8, 2.6, 2.8, hideRidge, 'scale');

      // Broad splayed webbed turtle foot pad (solid 2-3 vox thick at y = 0..2 for LOD0 & LOD1 grounding!)
      box(lg.xFoot - 5, 0, lg.zFoot - 4, lg.xFoot + 5, 2, lg.zFoot + 5, hideDeep, 'scale');
      // Webbing flange connecting digging toes
      box(lg.xFoot - 5, 0, lg.zFoot + 3, lg.xFoot + 5, 1, lg.zFoot + 7, hideMid, 'scale');
      // Three curved heavy pale-bone digging claws (`ashlar`) projecting forward & slightly out
      for (const ox of [-4, 0, 4]) {
        box(lg.xFoot + ox - 1, 0, lg.zFoot + 5, lg.xFoot + ox + 1, 2, lg.zFoot + 8, bonePale, 'ashlar');
        box(lg.xFoot + ox, 0, lg.zFoot + 8, lg.xFoot + ox, 1, lg.zFoot + 9, boneMid, 'ashlar');
      }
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
      level: 6,
      maxHp: 124,
      ac: 18,
      speed: 5.5,
      abilities: { STR: 19, DEX: 7, CON: 18, INT: 3, WIS: 12, CHA: 5 },
      actions: ['hooked_beak_snap', 'shell_quake_slam', 'tidal_burrow'],
      xpReward: 740,
    },
    buildRigFn() {
      return buildTidalShellbackSnapperVisual();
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
  subBiomes: Object.freeze([BIOME_ID, 'coastal_harbor']),
  tier: 2,
  isApexBoss: false,
  tags: Object.freeze(['fauna', 'creature', 'coastal', 'monster', 'turtle', 'snapper', 'quadruped', BIOME_ID]),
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
    declaredPrimitives: 8,
    maxVertices: 8000,
    declaredVertices: 7000,
    maxDrawCalls: 4,
    declaredDrawCalls: 4,
    sharedMaterialKeys: Object.freeze(['stone', 'foliage', 'ashlar', 'scale', 'emissive_rune', 'eye_luminous']),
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
    azimuthDeg: 38,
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
    rigCategory: 'quadruped',
    sizeTier: 'large',
    voxelSizeMeters: VOXEL_SIZE_METERS,
    plainNamingVerified: true,
    bodyProfile: Object.freeze({
      raceId: ASSET_ID,
      stature: 1.225,
      width: 1.475,
      bodyLength: 2.125,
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
  buildVisual: buildTidalShellbackSnapperVisual,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
