/**
 * @file src/content/packs/fauna/underdark_and_abyss_monsters/cfam_udk_myconid_spore_colossus.js
 * Subterranean monster for `underdark_mycelium_cavern`:
 *   Myconid Spore Colossus (~2.35m tall).
 *
 * Sculptural anatomy:
 * - Towering hunched fungal brute guardian wrapped in gnarled dark mycelium
 *   trunk fibers (`timber`) with pale ivory spore cords weaving along the chest.
 * - Broad pleated umbrella toadstool cap dome (`glaze` deep plum-indigo top with
 *   creamy lavender spots) tilted slightly upward in front to showcase vivid
 *   radial bioluminescent cyan-mint underside gills (`emissive_rune`).
 * - Terraced glowing cyan shoulder shelf-fungi fanning across hunched shoulders
 *   and dorsal back, pairing `glaze` caps with `emissive_rune` lamella undersides.
 * - Shadowed stalk face nestled under the dome with twin glowing cyan-white eyes
 *   (`eye_cornea`, 2 voxels deep in Z).
 * - Thick gnarled mycelium club arms and buttress-root legs planted on wide
 *   3-toed root pads (`minY === 0` at LOD0 and LOD1).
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

export const ASSET_ID = 'cfam_udk_myconid_spore_colossus';
export const BIOME_ID = 'underdark_mycelium_cavern';
const ASSET_NAME_ZH = '幽蕈孢子巨像';
const ASSET_NAME_EN = 'Myconid Spore Colossus';
const ASSET_LORE_ZH =
  '盘踞幽暗菌丝巨窟的古老真菌巨怪，宽阔的紫靛褶伞下密布泛着冷青荧光的放射状菌褶，盘结粗壮的菌丝树臂与双肩层叠灵芝散发出令人眩晕的孢子微光。';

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

// Dusky sepia-violet gnarled mycelium trunk, pale fibrous cords, plum-indigo cap & cyan glowing gills
const barkDark = paint('timber', 0x352c3b, { plankW: 4, plankLen: 22, variance: 0.08 });
const barkMid = paint('timber', 0x524658, { plankW: 4, plankLen: 20, variance: 0.08 });
const myceliumCord = paint('timber', 0xc9bfd0, { plankW: 3, plankLen: 18, variance: 0.06 });
const sporeStainTip = paint('timber', 0x6ec9cf, { plankW: 3, plankLen: 16, variance: 0.07 });

const capDeepPlum = paint('glaze', 0x432a5c, { variance: 0.08 });
const capMidViolet = paint('glaze', 0x664182, { variance: 0.08 });
const capRimLilac = paint('glaze', 0x9b7ab3, { variance: 0.07 });
const shelfCapPale = paint('glaze', 0xb6a8cc, { variance: 0.07 });
const capSpotCyan = 0xbefcf5;

const gillGlowHex = (x, y, z) => {
  const pulse = Math.sin(x * 0.45 + z * 0.45) * 0.5 + Math.cos(y * 0.8) * 0.5;
  if (pulse > 0.35) return 0xbafff8;
  if (pulse > -0.35) return 0x3cf0e0;
  return 0x16a8a8;
};

function trunkShade(x, y, z) {
  const ang = Math.atan2(z, x);
  const cord = Math.sin(ang * 5.0 + y * 0.14) + Math.cos(ang * 3.0 - y * 0.1);
  if (cord > 1.25 && y >= 18) return myceliumCord(x, y, z);
  if (y <= 10) return barkDark(x, y, z);
  if (cord < -0.55) return barkDark(x, y, z);
  return barkMid(x, y, z);
}

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'treant_plant',
  archetype: 'heavy_biped',
  intelligenceTier: 'Medium',
  dignityTier: 'ApexPredator',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: true,
  nightGlow: 0.94,
  moodTint: Object.freeze([0.32, 0.98, 0.92]),
});
export const eyeProfile = EYE_PROFILE;

export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.15, -0.075, 0.2]),
      max: Object.freeze([-0.075, 0.0, 0.275]),
    }),
    center: Object.freeze([-0.1125, -0.0375, 0.2375]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: VOXEL_SIZE_METERS,
    pupilShape: 'GlowingCore',
    irisHex: '#63fff0',
    eyelidHex: '#352c3b',
    nocturnal: true,
    lod0Style: 'option2_flush_rpg',
    lod1Style: 'option1_micro_iris',
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.075, -0.075, 0.2]),
      max: Object.freeze([0.15, 0.0, 0.275]),
    }),
    center: Object.freeze([0.1125, -0.0375, 0.2375]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: VOXEL_SIZE_METERS,
    pupilShape: 'GlowingCore',
    irisHex: '#63fff0',
    eyelidHex: '#352c3b',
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
      lashHex: '#251d2b',
      eyelidHex: '#3d3047',
    },
    mouth: {
      bone: 'head',
      lipHex: '#2a2233',
      backingHex: '#15101c',
    },
    overlays: {
      eyeGlow01: 0.94,
      eyeGlowHex: '#63fff0',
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
  intelligenceTier: 'Medium',
  eyeProfile: EYE_PROFILE,
  emergentActions: Object.freeze(['doze', 'flee_panic']),
  idle: 'guard',
  strideHz: 0.78,
  sway: 0.088,
  lateral: 0.032,
  counter: 0.14,
  crestLag: 0.22,
  breathHz: 0.34,
  breath: 0.014,
  curiosity: 0.12,
  windup: 0.48,
  strike: 0.22,
  recovery: 0.52,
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
    Object.freeze({ id: 'muzzle', bone: 'head', at: Object.freeze([0, -0.04, 0.26]), up: UP_AXIS, forward: FWD_AXIS }),
    Object.freeze({ id: 'back', bone: 'torso', at: Object.freeze([0, 0.42, -0.34]), up: UP_AXIS, forward: FWD_AXIS }),
    Object.freeze({ id: 'seat', bone: 'pelvis', at: Object.freeze([0, -0.05, -0.08]), up: UP_AXIS, forward: FWD_AXIS }),
  ]),
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    key: 'underdark_spore_colossus',
    look: Object.freeze({ familyId: 'myconid_spore_colossus', rank: 'elite', form: 'biolum_cap', regional: BIOME_ID }),
    structuralSummary: 'Towering hunched fungal brute with broad pleated plum-indigo mushroom cap, radial glowing cyan gills, terraced shoulder shelf-fungi, and gnarled mycelium trunk arms.',
  }),
]);

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.8875, y: 0, z: -0.7125 }),
  max: Object.freeze({ x: 0.8875, y: 2.375, z: 0.7125 }),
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
    tag: 'underdark_monster_hitbox',
    bounds: DEFAULT_BOUNDS,
  }),
]);

const SOCKETS = Object.freeze([
  Object.freeze({ id: 'socket_club_l', bone: 'arm_L_lower', offset: Object.freeze({ x: -0.1, y: -0.72, z: 0.14 }) }),
  Object.freeze({ id: 'socket_club_r', bone: 'arm_R_lower', offset: Object.freeze({ x: 0.1, y: -0.72, z: 0.14 }) }),
  Object.freeze({ id: 'socket_spore_cap', bone: 'head', offset: Object.freeze({ x: 0, y: 0.48, z: 0.0 }) }),
]);

// Draw calls: pelvis(1) + torso(3) + neck(1) + head(4) + 4 arm bones(4) + 4 leg bones(4) = 17 <= 18
export function buildMyconidSporeColossusVisual(ctx = {}) {
  const r = rig(ASSET_ID, VOXEL_SIZE_METERS, 'biped', ctx, {
    lodStep: 2,
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
    limits: {
      torso: { rx: [-0.2, 0.26], ry: [-0.24, 0.24], rz: [-0.14, 0.14], bend: 0.3 },
      neck: { rx: [-0.26, 0.32], ry: [-0.32, 0.32], rz: [-0.18, 0.18], bend: 0.38 },
      head: { rx: [-0.28, 0.34], ry: [-0.4, 0.4], rz: [-0.2, 0.2], bend: 0.44 },
      arm_L_upper: { rx: [-1.1, 0.72], ry: [-0.38, 0.38], rz: [-0.52, 0.38] },
      arm_R_upper: { rx: [-1.1, 0.72], ry: [-0.38, 0.38], rz: [-0.38, 0.52] },
      arm_L_lower: { rx: [-1.0, 0.2], ry: [-0.25, 0.25], rz: [-0.22, 0.22] },
      arm_R_lower: { rx: [-1.0, 0.2], ry: [-0.25, 0.25], rz: [-0.22, 0.22] },
    },
    solve(n, t, clip) {
      if (clip === 'roar' || clip === 'special') {
        const pulse = Math.sin(t * 5.2);
        if (n.name === 'torso') n.rotation.x -= 0.12 + 0.06 * pulse;
        if (n.name === 'arm_L_upper' || n.name === 'arm_R_upper') {
          n.rotation.x -= 0.65;
          n.rotation.z += n.side * (0.28 + 0.12 * pulse);
        }
        if (n.name === 'head') n.rotation.x += 0.18 * pulse;
      } else if (clip === 'attack') {
        const slam = Math.max(0, Math.sin(t * 4.4));
        if (n.name === 'arm_L_upper' || n.name === 'arm_R_upper') n.rotation.x -= 0.92 * slam;
        if (n.name === 'arm_L_lower' || n.name === 'arm_R_lower') n.rotation.x -= 0.32;
      } else if (clip === 'attack_stomp') {
        if (n.name === 'leg_L_upper') n.rotation.x -= 0.38 * Math.max(0, Math.sin(t * 4.6));
        if (n.name === 'leg_L_lower') n.rotation.x += 0.3 * Math.max(0, Math.sin(t * 4.6));
      }
    },
  });

  const part = makeWorldSculptor(r.bone);

  // 1. PELVIS ([0, 32, -4]) - Thick gnarled fibrous mycelium base trunk
  part('pelvis', 'root', [0, 32, -4], [-18, 22, -16], [18, 43, 10], ({ ellipsoid, sweep }) => {
    ellipsoid(0, 33, -4, 13.5, 8.2, 10.2, trunkShade, 'timber');
    ellipsoid(0, 39, -3, 12.2, 6.2, 9.6, barkMid, 'timber');
    for (const s of [-1, 1]) {
      sweep(
        [
          [s * 10.5, 34, -4, 4.4, 4.2, 4.8],
          [s * 13.5, 27, -5, 3.2, 3.0, 3.4],
        ],
        myceliumCord,
        'timber'
      );
    }
  }, 'timber');

  // 2. TORSO ([0, 41, -2]) - Bulbous gnarled fungal ribcage + glowing cyan spore vents +
  //    terraced bioluminescent shoulder shelf-fungi fanning across shoulders & back
  part('torso', 'pelvis', [0, 41, -2], [-37, 36, -24], [37, 81, 22], ({ ellipsoid, sweep, box }) => {
    sweep(
      [
        [0, 40, -3.5, 12.5, 7.6, 10.0],
        [0, 52, -1.0, 15.6, 9.2, 11.8],
        [0, 64, 1.5, 18.0, 9.5, 12.8],
        [0, 72, 2.0, 14.5, 7.2, 10.6],
      ],
      trunkShade,
      'timber'
    );

    // Raised twisted pale mycelium cords wrapping pectoral chest & upper back
    for (const s of [-1, 1]) {
      sweep(
        [
          [s * 6.0, 42, 7.0, 2.3, 2.2, 2.4],
          [s * 10.5, 54, 10.0, 2.5, 2.4, 2.5],
          [s * 15.5, 65, 7.5, 2.7, 2.6, 2.6],
          [s * 19.0, 71, 2.0, 3.0, 2.8, 3.0],
        ],
        myceliumCord,
        'timber'
      );
      // Hunched shoulder bark mounds
      ellipsoid(s * 18.0, 67.5, 2.5, 7.8, 7.2, 8.2, barkMid, 'timber');
    }

    // Glowing cyan chest spore-heart vents nestled inside bark hollow (`emissive_rune`)
    // Sized cleanly across even-aligned cells so LOD1 keeps a continuous glowing spore-heart!
    box(-6, 51, 8, 5, 64, 12, gillGlowHex, 'emissive_rune');
    // Dark bark side rib arches framing the glowing spore cavity without bisecting it at LOD1
    box(-8, 50, 10, -5, 65, 13, barkDark, 'timber');
    box(5, 50, 10, 8, 65, 13, barkDark, 'timber');
    box(-7, 62, 10, 7, 65, 13, barkMid, 'timber');
    box(-7, 49, 10, 7, 52, 13, barkMid, 'timber');

    // Extra hunched dorsal bark hump for imposing side silhouette
    ellipsoid(0, 62, -7.5, 14.2, 10.2, 8.8, trunkShade, 'timber');

    // Terraced bioluminescent cyan shoulder shelf-fungi (cap `glaze`, glowing underside `emissive_rune`)
    const stampShelf = (cx, cy, cz, rx, rz, dirX, dirZ) => {
      // Thick woody base rooting shelf cleanly into torso (6-connected!)
      ellipsoid(cx - dirX * 2.5, cy, cz - dirZ * 2.0, rx * 0.65, 2.1, rz * 0.65, barkDark, 'timber');
      // Glowing cyan gill underside
      ellipsoid(cx, cy - 1.1, cz, rx * 0.92, 1.35, rz * 0.92, gillGlowHex, 'emissive_rune');
      // Pale lilac-slate glossy shelf cap top
      ellipsoid(cx, cy + 1.0, cz, rx, 1.55, rz, (x, y, z) => {
        const edge = Math.hypot((x - cx) / rx, (z - cz) / rz);
        return edge > 0.78 ? capRimLilac(x, y, z) : shelfCapPale(x, y, z);
      }, 'glaze');
    };

    for (const s of [-1, 1]) {
      // Broad outer top shoulder bracket fan
      stampShelf(s * 26.5, 72.5, 1.5, 9.2, 7.6, s, 0);
      // Mid staggered stepped bracket shelf
      stampShelf(s * 24.5, 65.5, -2.5, 7.8, 6.6, s, -0.3);
      // Lower rear-flank shelf bracket
      stampShelf(s * 21.0, 58.0, -7.5, 6.8, 5.8, s, -0.6);
    }
    // Dorsal arched shelf-fungi cascading down the hunched fungal spine
    stampShelf(0, 66.0, -13.5, 11.2, 6.8, 0, -1);
    stampShelf(-4.5, 57.5, -14.0, 8.2, 5.6, -0.3, -1);
    stampShelf(5.0, 50.0, -13.0, 7.4, 5.2, 0.3, -1);
  }, 'timber');

  // 3. NECK ([0, 72, 4]) - Thick fluted fungal gill-stalk
  part('neck', 'torso', [0, 72, 4], [-10, 66, -3], [10, 79, 13], ({ ellipsoid }) => {
    ellipsoid(0, 72.5, 5.5, 7.2, 5.8, 6.4, (x, y, z) => {
      return Math.abs(x) % 3 < 1 ? myceliumCord(x, y, z) : barkMid(x, y, z);
    }, 'timber');
  }, 'timber');

  // 4. HEAD ([0, 75, 7]) - Shadowed stalk face + glowing cyan eyes + BROAD PLEATED UMBRELLA CAP DOME
  //    with radial bioluminescent cyan underside gills! Slightly tilted up in front to showcase gills & eyes.
  part('head', 'neck', [0, 75, 7], [-31, 63, -24], [31, 95, 34], ({ ellipsoid, box, point }) => {
    // Shadowed central stalk face & furrowed fibrous brow under the overhanging cap
    ellipsoid(0, 73.0, 10.5, 7.8, 7.4, 6.8, barkMid, 'timber');
    ellipsoid(0, 74.2, 13.5, 5.8, 5.2, 4.4, barkDark, 'timber');
    // Recessed dark fungal gill-maw slot
    box(-4, 68, 15, 4, 70, 18, 0x16111e, 'timber');
    // Pale mycelium cheek beard ridges framing face
    box(-6, 67, 13, -5, 72, 16, myceliumCord, 'timber');
    box(5, 67, 13, 6, 72, 16, myceliumCord, 'timber');

    // Luminous cyan-white spore eyes (2 vox deep in Z!)
    for (const s of [-1, 1]) {
      const ex0 = s < 0 ? -5 : 3;
      const ex1 = s < 0 ? -3 : 5;
      box(s < 0 ? -6 : 2, 72, 14, s < 0 ? -2 : 6, 75, 16, barkDark, 'timber');
      box(ex0, 73, 15, ex1, 74, 18, (x, y) => (y === 74 && Math.abs(x) === 4 ? 0xf2ffff : 0x56fff0), 'eye_luminous');
    }

    // BROAD PLEATED UMBRELLA TOADSTOOL CAP DOME (peaking at y=94 -> 2.35m!)
    const capCX = 0;
    const capCZ = 5.0;
    const capRX = 28.0;
    const capRZ = 26.5;

    for (let z = -23; z <= 33; z += 1) {
      for (let x = -30; x <= 30; x += 1) {
        const dx = (x - capCX) / capRX;
        const dz = (z - capCZ) / capRZ;
        const ang = Math.atan2(dz, dx);
        // Scalloped fluted umbrella margin
        const scallop = 1.0 + 0.065 * Math.cos(ang * 12.0);
        const rNorm = Math.hypot(dx, dz) / scallop;
        if (rNorm > 1.0) continue;

        // Slight upward front tilt (higher rim at +Z exposes glowing gills & eyes!)
        const frontTilt = (z - capCZ) * 0.14;
        const archH = Math.sqrt(Math.max(0, 1.0 - rNorm * rNorm)) * 12.5;
        const pleat = Math.cos(ang * 16.0) * (rNorm * 1.15);
        const baseY = Math.round(77.2 + frontTilt + Math.sin(rNorm * Math.PI) * 1.2);
        const topY = Math.round(Math.min(94, 79.0 + frontTilt + archH + pleat));

        // Ensure cap dome always seals cleanly down to baseY and joins stalk firmly
        const innerJoin = rNorm < 0.34 ? 75 : baseY;

        for (let y = innerJoin; y <= topY; y += 1) {
          if (y <= baseY + 2 && rNorm >= 0.24) {
            // Radial pleated glowing cyan-teal gills underneath!
            const gillWave = Math.cos(ang * 18.0);
            if (gillWave > -0.15 || y >= baseY + 1 || rNorm > 0.88) {
              const gCol = rNorm > 0.84 ? 0x8dfff6 : gillGlowHex(x, y, z);
              point(x, y, z, gCol, 'emissive_rune');
            }
          } else {
            // Glossy plum-indigo mushroom cap dome with creamy lavender spots & rim ribs
            let col;
            if (y === topY) {
              const spot = Math.sin(x * 0.42 + 1.1) * Math.cos(z * 0.38 - 0.5);
              const spot2 = Math.sin((x - z) * 0.28) * Math.cos((x + z) * 0.31);
              if (spot > 0.72 || (rNorm > 0.45 && rNorm < 0.78 && spot2 > 0.78)) {
                col = capSpotCyan;
              } else if (rNorm > 0.82) {
                col = capRimLilac(x, y, z);
              } else if (rNorm < 0.38 || Math.cos(ang * 16.0) > 0.55) {
                col = capMidViolet(x, y, z);
              } else {
                col = capDeepPlum(x, y, z);
              }
            } else {
              col = rNorm > 0.84 ? capRimLilac(x, y, z) : capDeepPlum(x, y, z);
            }
            point(x, y, z, col, 'glaze');
          }
        }
      }
    }

    // Crown umbo nipple boss at peak y=94 for classic toadstool silhouette
    ellipsoid(0, 91.5, 5.0, 8.5, 2.8, 8.0, capMidViolet, 'glaze');
    ellipsoid(0, 93.2, 5.0, 4.2, 1.4, 4.0, capRimLilac, 'glaze');
  }, 'timber');

  // 5. THICK GNARLED MYCELIUM TRUNK ARMS (with pale spore-stained bark club fists!)
  for (const side of ['L', 'R']) {
    const s = side === 'L' ? -1 : 1;
    const ax0 = Math.min(s * 14, s * 36);
    const ax1 = Math.max(s * 14, s * 36);
    part(`arm_${side}_upper`, 'torso', [s * 19, 68, 2], [ax0, 38, -9], [ax1, 76, 13], ({ sweep, ellipsoid }) => {
      ellipsoid(s * 19.5, 68, 2, 6.4, 6.2, 6.8, barkMid, 'timber');
      sweep(
        [
          [s * 20, 66, 2, 6.0, 5.8, 6.2],
          [s * 25.5, 52, 0, 5.8, 5.6, 5.8],
          [s * 27.5, 41, 0, 5.6, 5.4, 5.6],
        ],
        trunkShade,
        'timber'
      );
      // Twisted mycelium bark rib wrapping upper arm
      sweep(
        [
          [s * 22, 64, 6, 2.0, 2.0, 2.0],
          [s * 28, 52, 3, 2.1, 2.1, 2.1],
          [s * 29, 43, 1, 2.0, 2.0, 2.0],
        ],
        myceliumCord,
        'timber'
      );
    }, 'timber');

    part(`arm_${side}_lower`, `arm_${side}_upper`, [s * 27.5, 41, 0], [ax0 - 4, 10, -8], [ax1 + 4, 46, 20], ({ sweep, ellipsoid, box }) => {
      sweep(
        [
          [s * 27.5, 41, 0, 5.6, 5.6, 5.8],
          [s * 28.5, 29, 6.0, 6.4, 6.0, 6.4],
          [s * 28.0, 18, 12.0, 7.2, 6.6, 7.2],
        ],
        (x, y, z) => (y <= 24 ? barkDark(x, y, z) : trunkShade(x, y, z)),
        'timber'
      );
      // Giant spore-stained club fist knuckles
      ellipsoid(s * 28.0, 14.5, 13.5, 6.8, 5.0, 6.4, barkDark, 'timber');
      box(s * 28 - 5, 11, 15, s * 28 + 5, 17, 19, (x, y, z) => {
        return y >= 15 || Math.abs(x - s * 28) <= 2 ? sporeStainTip(x, y, z) : myceliumCord(x, y, z);
      }, 'timber');
    }, 'timber');
  }

  // 6. PILLAR-THICK FUNGAL ROOT LEGS (solid 3-vox-thick buttress root feet at y = 0..2!)
  for (const side of ['L', 'R']) {
    const s = side === 'L' ? -1 : 1;
    const lx0 = Math.min(s * 3, s * 22);
    const lx1 = Math.max(s * 3, s * 22);
    part(`leg_${side}_upper`, 'pelvis', [s * 11, 31, -4], [lx0, 14, -14], [lx1, 38, 10], ({ sweep }) => {
      sweep(
        [
          [s * 11.0, 33, -4, 6.8, 6.2, 6.8],
          [s * 12.5, 24, 0.5, 6.0, 5.8, 6.0],
          [s * 13.0, 16, 3.0, 5.8, 5.6, 5.8],
        ],
        trunkShade,
        'timber'
      );
    }, 'timber');

    part(`leg_${side}_lower`, `leg_${side}_upper`, [s * 13.0, 16, 3.0], [lx0 - 3, 0, -14], [lx1 + 3, 19, 14], ({ sweep, box }) => {
      sweep(
        [
          [s * 13.0, 16, 3.0, 5.6, 5.6, 5.8],
          [s * 13.0, 9, -2.0, 6.2, 5.8, 6.4],
          [s * 13.0, 3, -1.0, 7.0, 4.4, 7.6],
        ],
        trunkShade,
        'timber'
      );
      // Flared mycelial root-buttress foot pad (y = 0..2 for rock-solid LOD0 & LOD1 grounding)
      box(s * 13 - 5, 0, -8, s * 13 + 5, 2, 7, barkDark, 'timber');
      // 3 splayed root toes reaching forward
      box(s * 13 - 5, 0, 6, s * 13 - 3, 2, 11, barkMid, 'timber');
      box(s * 13 - 1, 0, 7, s * 13 + 1, 2, 12, myceliumCord, 'timber');
      box(s * 13 + 3, 0, 6, s * 13 + 5, 2, 11, barkMid, 'timber');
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
      level: 7,
      maxHp: 138,
      ac: 15,
      speed: 7.5,
      abilities: { STR: 19, DEX: 9, CON: 18, INT: 8, WIS: 13, CHA: 7 },
      actions: ['mycelium_club_slam', 'spore_cloud_burst', 'gill_tremor'],
      xpReward: 1100,
    },
    buildRigFn() {
      return buildMyconidSporeColossusVisual();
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
  tags: Object.freeze(['fauna', 'creature', 'monster', 'underdark', 'myconid', 'fungal', 'biped', BIOME_ID]),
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
    declaredVertices: 7800,
    maxDrawCalls: 4,
    declaredDrawCalls: 2,
    sharedMaterialKeys: Object.freeze(['timber', 'glaze', 'emissive_rune', 'eye_luminous']),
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
      stature: 2.35,
      shoulderWidth: 1.9,
      bodyLength: 1.35,
      footPlaneY: 0,
    }),
    sockets: SOCKETS,
    colliders: COLLIDERS,
    animateStates: AVAILABLE_ACTIONS,
    motionFit: MOTION_FIT,
    eyeProfile: EYE_PROFILE,
    intelligenceTier: 'Medium',
    tier: 3,
  }),
  get polymorphicInstance() {
    return createPolymorphicInstance();
  },
  createInstance: createPolymorphicInstance,
  buildVisual: buildMyconidSporeColossusVisual,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
