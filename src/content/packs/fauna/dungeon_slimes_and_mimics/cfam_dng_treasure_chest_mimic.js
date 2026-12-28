/**
 * @file src/content/packs/fauna/dungeon_slimes_and_mimics/cfam_dng_treasure_chest_mimic.js
 * Classic fantasy dungeon ambush monster for `deepwell_salt_karst_darkriver`:
 *   Treasure Chest Mimic (~1.25m wide x 1.15m tall).
 *
 * Sculptural anatomy:
 * - Iron-banded aged oak dungeon chest sprung jaws-wide (`base_chest`, `lid_jaw`)
 *   with vaulted arched barrel lid, riveted dark iron straps, heavy side carry
 *   rings, and a burnished brass lock-escutcheon with keyhole clasp.
 * - Hollow fleshy crimson maw (`skin_living`) bristling with alternating carved
 *   ivory fangs and canines (`glaze`) along both upper and lower rims.
 * - Thick coiled two-segment crimson tongue (`tongue_0`, `tongue_1`) lashing
 *   forward over the brass lockplate and curling upward into a forked whip tip.
 * - Twin feral glowing amber eyes (`eye_cornea`, 2 voxels deep in Z, even-aligned
 *   for symmetric LOD1 survival) tucked under the vaulted inner lid brow.
 * - Four stubby fleshy mimic pseudopod feet (`leg_FL_lower`, `leg_FR_lower`,
 *   `leg_BL_lower`, `leg_BR_lower`) splayed from the chest corners with 3-vox-thick
 *   grounded claw pads (`minY === 0` at LOD0 and LOD1).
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

export const ASSET_ID = 'cfam_dng_treasure_chest_mimic';
export const BIOME_ID = 'deepwell_salt_karst_darkriver';
const ASSET_NAME_ZH = '宝箱拟态怪';
const ASSET_NAME_EN = 'Treasure Chest Mimic';
const ASSET_LORE_ZH =
  '潜伏于地底遗迹与宝库暗角中的经典陷阱魔物，伪装作铁箍橡木宝箱，猎物靠近时弹开拱盖露出猩红肉腔与森白獠牙，卷舌骤袭，四角亦能钻出粗短肉足急掠追噬。';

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

      const cone = (bx, by, bz, tx, ty, tz, rBase, rTip, col, mat = safeDef) => {
        const mk = checkMat(mat, safeDef);
        const dist = Math.hypot(tx - bx, ty - by, tz - bz);
        const steps = Math.max(3, Math.ceil(dist * 3.0));
        for (let s = 0; s <= steps; s += 1) {
          const t = s / steps;
          const cx = bx + (tx - bx) * t;
          const cy = by + (ty - by) * t;
          const cz = bz + (tz - bz) * t;
          const rad = rBase + (rTip - rBase) * t;
          ellipsoid(cx, cy, cz, rad, rad, rad, (x, y, z) => resolveCol(col, x, y, z, t), mk);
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

      drawFn({ g, point, box, ellipsoid, sweep, cone, clearBox });
      g.pruneFloatingVoxels({ policy: 'largest_component' });
    });
  };
}

// Aged dungeon oak planks, dark forged iron straps, burnished brass fittings,
// carved ivory fangs, glistening crimson gums/tongue & fleshy plum-mahogany feet
const oakDeep = paint('timber', 0x3b2312, { plane: 'xy', variance: 0.08 });
const oakMid = paint('timber', 0x67401e, { plane: 'xy', variance: 0.09 });
const oakLight = paint('timber', 0x8d5a2e, { plane: 'xy', variance: 0.07 });
const ironDark = paint('metal', 0x1d232b, { variance: 0.06 });
const ironMid = paint('metal', 0x384250, { variance: 0.07 });
const ironEdge = paint('metal', 0x5c697a, { variance: 0.06 });
const brassDeep = paint('metal', 0x8d6319, { variance: 0.06 });
const brassMid = paint('metal', 0xc99429, { variance: 0.07 });
const brassBright = paint('metal', 0xf0ca5a, { variance: 0.05 });
const fangBase = paint('glaze', 0xbab092, { variance: 0.05 });
const fangIvory = paint('glaze', 0xefe9d5, { variance: 0.04 });
const fangTip = 0xfffdf2;
const gumDark = paint('plaster', 0x450b16, { variance: 0.06 });
const gumMid = paint('plaster', 0x761626, { variance: 0.07 });
const tongueDeep = paint('plaster', 0x8a182d, { variance: 0.07 });
const tongueMid = paint('plaster', 0xc72b45, { variance: 0.08 });
const tongueBright = paint('plaster', 0xe85a70, { variance: 0.06 });
const footDark = paint('plaster', 0x3b1521, { variance: 0.07 });
const footMid = paint('plaster', 0x622436, { variance: 0.08 });
const footClaw = paint('plaster', 0x9b5a55, { variance: 0.06 });

function oakPlankColor(x, y, z) {
  const plankRow = Math.floor(y / 4);
  if (Math.abs(y) % 4 === 0) return oakDeep(x, y, z);
  return (plankRow & 1) === 0 ? oakMid(x, y, z) : oakLight(x, y, z);
}

function fangColor(_x, _y, _z, t = 0.5) {
  if (t > 0.72) return fangTip;
  if (t > 0.3) return fangIvory;
  return fangBase;
}

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'aberration_mimic',
  archetype: 'ambush_quadruped',
  intelligenceTier: 'Low',
  dignityTier: 'AmbushPredator',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Slit',
  nocturnalDilate: true,
  nightGlow: 0.94,
  moodTint: Object.freeze([1.0, 0.72, 0.16]),
});
export const eyeProfile = EYE_PROFILE;

export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'lid_jaw',
    bounds: Object.freeze({
      min: Object.freeze([-0.3, 0.25, 0.1]),
      max: Object.freeze([-0.175, 0.35, 0.2]),
    }),
    center: Object.freeze([-0.2375, 0.3, 0.15]),
    facing: Object.freeze([0, -0.45, 0.89]),
    voxelSize: VOXEL_SIZE_METERS,
    pupilShape: 'Slit',
    irisHex: '#ffad1f',
    eyelidHex: '#450b16',
    nocturnal: true,
    lod0Style: 'option2_flush_rpg',
    lod1Style: 'option1_micro_iris',
  }),
  Object.freeze({
    side: 'R',
    bone: 'lid_jaw',
    bounds: Object.freeze({
      min: Object.freeze([0.175, 0.25, 0.1]),
      max: Object.freeze([0.3, 0.35, 0.2]),
    }),
    center: Object.freeze([0.2375, 0.3, 0.15]),
    facing: Object.freeze([0, -0.45, 0.89]),
    voxelSize: VOXEL_SIZE_METERS,
    pupilShape: 'Slit',
    irisHex: '#ffad1f',
    eyelidHex: '#450b16',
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
      lashHex: '#240810',
      eyelidHex: '#4d0e1a',
    },
    mouth: {
      bone: 'jaw',
      lipHex: '#761626',
      backingHex: '#2d060f',
    },
    overlays: {
      eyeGlow01: 0.92,
      eyeGlowHex: '#ffad1f',
    },
  },
});
export const expressionSpec = EXPRESSION_SPEC;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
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
  intelligenceTier: 'Low',
  eyeProfile: EYE_PROFILE,
  emergentActions: Object.freeze(['doze']),
  idle: 'guard',
  strideHz: 1.35,
  sway: 0.06,
  lateral: 0.04,
  counter: 0.06,
  tailLag: 0.18,
  breathHz: 0.45,
  breath: 0.016,
  curiosity: 0.18,
  windup: 0.34,
  strike: 0.16,
  recovery: 0.42,
});

export const MOTION_FIT = undefined;

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    key: 'deepwell_treasure_chest_mimic',
    look: Object.freeze({
      familyId: 'treasure_chest_mimic',
      rank: 'elite',
      form: 'iron_oak_ambusher',
      regional: BIOME_ID,
    }),
    structuralSummary:
      'Iron-banded aged oak dungeon chest sprung jaws-wide on four stubby fleshy pseudopod feet, displaying carved ivory fangs, coiled crimson tongue, brass lock-escutcheon, and glowing feral amber eyes inside the hinged lid.',
  }),
]);

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.625, y: 0, z: -0.525 }),
  max: Object.freeze({ x: 0.625, y: 1.15, z: 0.525 }),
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
    tag: 'dungeon_mimic_hitbox',
    bounds: DEFAULT_BOUNDS,
  }),
]);

const SOCKETS = Object.freeze([
  Object.freeze({ id: 'socket_maw_bite', bone: 'base_chest', offset: Object.freeze({ x: 0, y: 0.25, z: 0.35 }) }),
  Object.freeze({ id: 'socket_tongue_tip', bone: 'tongue_1', offset: Object.freeze({ x: 0, y: 0.08, z: 0.22 }) }),
  Object.freeze({ id: 'socket_lid_crest', bone: 'lid_jaw', offset: Object.freeze({ x: 0, y: 0.5, z: 0.12 }) }),
]);

// Draw calls: base_chest(5: timber,iron,brass,glaze,skin_living) + lid_jaw(6: timber,iron,brass,glaze,skin_living,eye_cornea)
//   + tongue_0(1: skin_living) + tongue_1(1: skin_living) + 4 pseudopod feet(4 x 1: skin_living) = 17 <= 18
export function buildTreasureChestMimicVisual(ctx = {}) {
  const r = rig(ASSET_ID, VOXEL_SIZE_METERS, 'quadruped', ctx, {
    lodStep: 2,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
    limits: {
      base_chest: { rx: [-0.22, 0.24], ry: [-0.28, 0.28], rz: [-0.18, 0.18], bend: 0.3 },
      lid_jaw: { rx: [-0.72, 0.42], ry: [-0.08, 0.08], rz: [-0.06, 0.06], bend: 0.74 },
      tongue_0: { rx: [-0.35, 0.45], ry: [-0.55, 0.55], rz: [-0.28, 0.28], bend: 0.6 },
      tongue_1: { rx: [-0.45, 0.55], ry: [-0.65, 0.65], rz: [-0.35, 0.35], bend: 0.72 },
      leg_FL_lower: { rx: [-0.55, 0.55], ry: [-0.25, 0.25], rz: [-0.25, 0.25] },
      leg_FR_lower: { rx: [-0.55, 0.55], ry: [-0.25, 0.25], rz: [-0.25, 0.25] },
      leg_BL_lower: { rx: [-0.55, 0.55], ry: [-0.25, 0.25], rz: [-0.25, 0.25] },
      leg_BR_lower: { rx: [-0.55, 0.55], ry: [-0.25, 0.25], rz: [-0.25, 0.25] },
    },
    solve(n, t, clip) {
      const k = n.name;
      if (k === 'base_chest') {
        const pace = clip === 'run' ? 8.0 : clip === 'walk' ? 4.8 : 2.2;
        if (clip === 'attack') {
          const lunge = Math.pow((1 - Math.cos(t * 5.6)) * 0.5, 2.0);
          n.position.y = n.pivotLocal.y + VOXEL_SIZE_METERS * 2.2 * lunge;
          n.position.z = n.pivotLocal.z + VOXEL_SIZE_METERS * 3.0 * lunge;
          n.rotation.x = -0.14 * lunge;
        } else if (clip === 'roar' || clip === 'special') {
          n.rotation.x = -0.18 + 0.08 * Math.sin(t * 5.2);
          n.rotation.z = 0.06 * Math.sin(t * 3.8);
        } else if (clip === 'walk' || clip === 'run') {
          n.position.y = n.pivotLocal.y + VOXEL_SIZE_METERS * Math.abs(Math.sin(t * pace)) * (clip === 'run' ? 2.0 : 1.1);
          n.rotation.z = (clip === 'run' ? 0.11 : 0.065) * Math.sin(t * pace);
          n.rotation.x = 0.04 * Math.cos(t * pace * 2.0);
        } else if (clip === 'death') {
          n.rotation.x = 0.18;
          n.rotation.z = 0.12;
        } else {
          n.rotation.x = 0.028 * Math.sin(t * 2.1);
          n.rotation.y = 0.03 * Math.sin(t * 1.1);
        }
      } else if (k === 'lid_jaw') {
        if (clip === 'attack') {
          const chomp = Math.sin(t * 6.5);
          n.rotation.x = 0.28 * chomp - 0.12;
        } else if (clip === 'roar' || clip === 'special') {
          n.rotation.x = -0.42 - 0.18 * Math.sin(t * 5.8);
        } else if (clip === 'hit_flinch' || clip === 'stagger') {
          n.rotation.x = -0.24 * Math.sin(t * 7.2);
        } else if (clip === 'death') {
          n.rotation.x = 0.36;
        } else {
          n.rotation.x = -0.09 + 0.085 * Math.sin(t * 2.4);
        }
      } else if (k === 'tongue_0') {
        const speed = clip === 'attack' ? 7.0 : clip === 'roar' || clip === 'special' ? 5.6 : 2.6;
        n.rotation.y = (clip === 'attack' ? 0.38 : 0.24) * Math.sin(t * speed);
        n.rotation.x = (clip === 'attack' ? 0.22 : 0.1) * Math.cos(t * speed * 1.2);
      } else if (k === 'tongue_1') {
        const speed = clip === 'attack' ? 7.5 : clip === 'roar' || clip === 'special' ? 6.0 : 2.8;
        n.rotation.y = (clip === 'attack' ? 0.52 : 0.32) * Math.sin(t * speed - 0.7);
        n.rotation.x = 0.26 * Math.sin(t * speed * 1.4 - 0.5);
        n.rotation.z = 0.2 * Math.cos(t * speed * 0.9);
      } else if (k.startsWith('leg_')) {
        const speed = clip === 'run' ? 8.0 : clip === 'walk' ? 4.8 : 0;
        if (speed > 0) {
          n.rotation.x = (clip === 'run' ? 0.48 : 0.32) * Math.sin(t * speed + n.phase);
          n.rotation.z = n.side * 0.09 * Math.cos(t * speed + n.phase);
        } else if (clip === 'attack') {
          n.rotation.x = k.includes('_F') ? -0.26 : 0.18;
        } else {
          n.rotation.x = 0.03 * Math.sin(t * 2.2 + n.phase);
        }
      }
    },
  });

  const part = makeWorldSculptor(r.bone);

  // 1. BASE CHEST ([0, 12, 0]) - Iron-banded oak chest hull, brass lockplate, side rings,
  //    hollow fleshy crimson gum cavity & upward-jutting carved ivory lower fangs!
  part('base_chest', 'root', [0, 12, 0], [-25, 4, -18], [25, 29, 18], ({ box, cone, clearBox, ellipsoid }) => {
    // Solid oak chest body (y = 5..21, x = -20..20, z = -15..14)
    box(-20, 5, -15, 20, 21, 14, oakPlankColor, 'timber');
    // Slight dark chamfer along underside apron
    box(-19, 4, -14, 19, 5, 13, oakDeep, 'timber');

    // Forged dark-iron bottom rim, vertical reinforcing straps & corner braces
    box(-21, 5, -16, 21, 8, 15, (x, y, z) => (y === 8 ? ironEdge(x, y, z) : ironDark(x, y, z)), 'iron');
    box(-21, 18, -16, 21, 21, 15, (x, y, z) => (y === 21 ? ironEdge(x, y, z) : ironMid(x, y, z)), 'iron');
    for (const bx0 of [-20, -10, 7, 17]) {
      box(bx0, 5, -16, bx0 + 3, 21, 15, (x, y, z) => {
        if (Math.abs(x) >= 19 && Math.abs(z) >= 14) return ironEdge(x, y, z);
        return x === bx0 || x === bx0 + 3 ? ironDark(x, y, z) : ironMid(x, y, z);
      }, 'iron');
    }

    // Hollow out the interior cavity so chest opens deep & dark crimson
    clearBox(-16, 10, -11, 16, 21, 11);
    // Re-floor interior with wet fleshy crimson gum floor & ribbed fleshy lip rims
    box(-16, 9, -11, 16, 11, 11, gumDark, 'skin_living');
    box(-16, 12, -11, 16, 18, -9, gumDark, 'skin_living');
    box(-16, 12, -11, -13, 18, 10, gumMid, 'skin_living');
    box(13, 12, -11, 16, 18, 10, gumMid, 'skin_living');
    // Plump outer crimson lower gum ridge sitting on the iron rim
    box(-17, 19, 10, 17, 22, 13, (x, y, z) => (y === 22 ? tongueMid(x, y, z) : gumMid(x, y, z)), 'skin_living');
    box(-17, 19, -11, -14, 22, 11, gumMid, 'skin_living');
    box(14, 19, -11, 17, 22, 11, gumMid, 'skin_living');
    // Rear fleshy throat bridge into lid hinge
    box(-16, 18, -13, 16, 23, -10, gumDark, 'skin_living');

    // Forged heavy iron rear hinges connecting directly to lid_jaw
    for (const hx of [-11, 8]) {
      box(hx, 20, -17, hx + 3, 24, -13, ironEdge, 'iron');
      box(hx + 1, 22, -16, hx + 2, 23, -14, brassBright, 'brass');
    }

    // Gleaming antique brass rivets on iron bands
    for (const rx of [-18, -8, 9, 18]) {
      for (const ry of [7, 13, 19]) {
        box(rx, ry, 15, rx, ry, 15, brassBright, 'brass');
        box(rx, ry, -16, rx, ry, -16, brassMid, 'brass');
      }
    }

    // Heavy antique brass front lock-escutcheon, keyhole recess & broken latch tongue
    box(-5, 11, 14, 5, 20, 16, (x, y, z) => {
      if (Math.abs(x) <= 1 && y >= 13 && y <= 17) return brassDeep(x, y, z);
      if (Math.abs(x) === 5 || y === 20 || y === 11) return brassBright(x, y, z);
      return brassMid(x, y, z);
    }, 'brass');
    // Dark keyhole slot inside escutcheon
    box(-1, 15, 16, 1, 17, 16, ironDark, 'iron');
    box(0, 13, 16, 0, 15, 16, ironDark, 'iron');

    // Heavy forged iron side carry handles / rings giving crisp side silhouette
    for (const s of [-1, 1]) {
      box(s * 21, 13, -3, s * 22, 16, 3, ironDark, 'iron');
      box(s * 22, 10, -4, s * 24, 15, -3, ironEdge, 'iron');
      box(s * 22, 10, 3, s * 24, 15, 4, ironEdge, 'iron');
      box(s * 23, 9, -3, s * 24, 10, 3, ironMid, 'iron');
      // Small brass mounting boss
      box(s * 21, 14, -1, s * 22, 15, 1, brassMid, 'brass');
    }

    // Row of wicked carved ivory LOWER FANGS (`glaze`) bristling along front & side gums!
    const frontTeeth = [
      [-14, 21, 12, -13.5, 28, 13.5, 1.8], // Huge left canine
      [-10, 21, 12, -10, 26, 13, 1.3],
      [-6, 21, 12, -6, 27, 13.5, 1.5],
      [-2, 21, 12, -2, 25, 12.8, 1.2],
      [2, 21, 12, 2, 25, 12.8, 1.2],
      [6, 21, 12, 6, 27, 13.5, 1.5],
      [10, 21, 12, 10, 26, 13, 1.3],
      [14, 21, 12, 13.5, 28, 13.5, 1.8], // Huge right canine
    ];
    for (const [bx, by, bz, tx, ty, tz, rb] of frontTeeth) {
      cone(bx, by, bz, tx, ty, tz, rb, 0.45, fangColor, 'glaze');
    }
    // Side rim lower fangs catching 3/4 and profile silhouettes
    for (const s of [-1, 1]) {
      cone(s * 15, 21, 7, s * 15, 26, 7.5, 1.3, 0.45, fangColor, 'glaze');
      cone(s * 15, 21, 2, s * 15, 25, 2.5, 1.2, 0.45, fangColor, 'glaze');
      cone(s * 15, 21, -3, s * 15, 26, -3, 1.3, 0.45, fangColor, 'glaze');
    }

    // Fleshy drool-bulges along base corners rooting down into pseudopod hips
    for (const s of [-1, 1]) {
      for (const fz of [-10, 9]) {
        ellipsoid(s * 18, 8, fz, 4.0, 3.6, 4.2, footDark, 'skin_living');
      }
    }
  }, 'timber');

  // 2. LID JAW ([0, 21, -13]) - Vaulted barrel-arch lid sprung open ~45 deg, lined inside
  //    with crimson palate, twin glowing feral amber eyes (2 vox deep!), and hanging upper fangs!
  part('lid_jaw', 'base_chest', [0, 21, -13], [-24, 18, -23], [24, 46, 14], ({ box, cone, point }) => {
    const hingeY = 21;
    const hingeZ = -13;
    const alpha = 0.78; // ~45 deg sprung open facing front-downward cleanly
    const cosA = Math.cos(alpha);
    const sinA = Math.sin(alpha);
    const toWorld = (u, v) => [
      hingeY + u * sinA + v * cosA,
      hingeZ + u * cosA - v * sinA,
    ];

    // Sculpt solid vaulted barrel lid across local lid length u in [0..26]
    for (let u = 0; u <= 26; u += 0.5) {
      const ut = u / 26;
      const archH = 2.8 + 8.6 * Math.sin(Math.PI * ut); // Vaulted curved barrel top!
      // Outer oak shell + iron end-bands + brass trim
      for (let v = archH - 2.6; v <= archH; v += 0.6) {
        const [wy, wz] = toWorld(u, v);
        for (let x = -20; x <= 20; x += 1) {
          const isSideBand = Math.abs(x) >= 17;
          const isMidBand = Math.abs(x) >= 7 && Math.abs(x) <= 10;
          const isEdgeTrim = u <= 2.2 || u >= 24.0;
          if (isSideBand || isMidBand || isEdgeTrim) {
            const c = isEdgeTrim || Math.abs(x) === 20 ? ironEdge(x, wy, wz) : ironMid(x, wy, wz);
            point(x, wy, wz, c, 'iron');
          } else {
            const slat = Math.floor(u / 4.2) % 2 === 0 ? oakMid(x, wy, wz) : oakLight(x, wy, wz);
            point(x, wy, wz, slat, 'timber');
          }
        }
      }

      // Vaulted arched side end-caps closing the barrel cheeks cleanly!
      for (let v = 0; v <= archH - 0.5; v += 0.7) {
        const [wy, wz] = toWorld(u, v);
        for (const s of [-1, 1]) {
          const isBorder = v <= 1.2 || u <= 1.5 || u >= 24.5 || v >= archH - 2.0;
          point(s * 20, wy, wz, isBorder ? ironDark(s * 20, wy, wz) : ironMid(s * 20, wy, wz), 'iron');
          point(s * 19, wy, wz, isBorder ? ironMid(s * 19, wy, wz) : oakDeep(s * 19, wy, wz), 'timber');
          point(s * 18, wy, wz, oakMid(s * 18, wy, wz), 'timber');
        }
      }

      // Deep crimson fleshy inner palate lining filling underside thickness v in [0..archH-2.4]
      if (u >= 2 && u <= 25) {
        const innerV = Math.max(0.5, archH - 3.6);
        for (let v = innerV; v <= archH - 2.2; v += 0.7) {
          const [wy, wz] = toWorld(u, v);
          for (let x = -17; x <= 17; x += 1) {
            const c = v <= innerV + 1.0 && (Math.abs(x) % 5 === 0) ? gumMid(x, wy, wz) : gumDark(x, wy, wz);
            point(x, wy, wz, c, 'skin_living');
          }
        }
      }
    }

    // Thick crimson fleshy front inner rim lip along u = 24..26.5
    for (let x = -17; x <= 17; x += 1) {
      const [ly, lz] = toWorld(25.5, 1.4);
      box(x, ly - 1, lz - 1, x, ly + 1, lz + 1, gumMid, 'skin_living');
    }

    // Brass decorative top bands rivets + front hanging clasp tongue on the lid lip
    for (const bx of [-18, -9, 9, 18]) {
      for (const ru of [4, 13, 22]) {
        const archR = 2.8 + 8.6 * Math.sin(Math.PI * (ru / 26));
        const [ry, rz] = toWorld(ru, archR + 0.6);
        point(bx, ry, rz, brassBright, 'brass');
      }
    }
    // Front brass clasp lip overhanging the snout above the teeth
    const [cy, cz] = toWorld(26.2, 3.6);
    box(-4, cy - 1, cz, 4, cy + 2, cz + 2, brassMid, 'brass');
    box(-2, cy - 3, cz + 1, 2, cy, cz + 2, brassBright, 'brass');

    // TWIN GLOWING FERAL AMBER EYES (`eye_cornea`, 2+ voxels deep in Z, even-aligned symmetric!)
    // Tucked inside the shadowed vaulted upper lid facing straight out (+Z) with unobstructed sightline
    for (const s of [-1, 1]) {
      const ex0 = s < 0 ? -11 : 7;
      const ex1 = s < 0 ? -7 : 11;
      // Heavy fleshy brow hood framing each glowing eye above & behind
      box(ex0 - 1, 35, 0, ex1 + 1, 36, 4, gumDark, 'skin_living');
      box(ex0 - 1, 30, -3, ex1 + 1, 35, 1, gumDark, 'skin_living');
      // 3+ voxels deep luminous amber-gold iris & crisp vertical obsidian pupil slit
      for (let ey = 31; ey <= 34; ey += 1) {
        for (let ex = ex0; ex <= ex1; ex += 1) {
          for (let ez = 1; ez <= 4; ez += 1) {
            const isPupil = ex === s * 9 && ey >= 32 && ey <= 33;
            const c = isPupil ? 0x1b0b02 : ey === 34 && ex === s * 8 ? 0xfff6b8 : ey >= 33 ? 0xffc633 : 0xe66f0c;
            point(ex, ey, ez, c, 'eye_luminous');
          }
        }
      }
    }

    // Wicked hanging carved ivory UPPER FANGS (`glaze`) positioned to frame (never block!) the glowing eyes!
    const [fyBase, fzBase] = toWorld(25.2, 0.8);
    const upperTeeth = [
      [-15, fyBase, fzBase, -15, fyBase - 9, fzBase + 1.5, 1.9], // Long left upper canine
      [-12, fyBase, fzBase, -12, fyBase - 5, fzBase + 1.2, 1.3],
      [-5, fyBase, fzBase, -5, fyBase - 8, fzBase + 1.5, 1.6],
      [-2, fyBase, fzBase, -2, fyBase - 5, fzBase + 1.0, 1.2],
      [2, fyBase, fzBase, 2, fyBase - 5, fzBase + 1.0, 1.2],
      [5, fyBase, fzBase, 5, fyBase - 8, fzBase + 1.5, 1.6],
      [12, fyBase, fzBase, 12, fyBase - 5, fzBase + 1.2, 1.3],
      [15, fyBase, fzBase, 15, fyBase - 9, fzBase + 1.5, 1.9], // Long right upper canine
    ];
    for (const [bx, by, bz, tx, ty, tz, rb] of upperTeeth) {
      cone(bx, by, bz, tx, ty, tz, rb, 0.45, fangColor, 'glaze');
    }
    // Upper side-rim fangs descending along the arched cheek edges
    for (const s of [-1, 1]) {
      for (const su of [18, 12, 7]) {
        const [sy, sz] = toWorld(su, 1.4);
        cone(s * 16, sy, sz, s * 16, sy - 6, sz + 0.5, 1.3, 0.45, fangColor, 'glaze');
      }
    }
  }, 'timber');

  // 3. TONGUE_0 ([0, 12, -2]) - Thick muscular crimson tongue erupting over the lower fangs
  part('tongue_0', 'base_chest', [0, 12, -2], [-9, 10, -7], [9, 25, 18], ({ sweep }) => {
    sweep(
      [
        [0, 12.5, -5, 6.2, 3.0, 4.5],
        [0, 16.0, 2, 5.8, 2.8, 4.2],
        [0.5, 20.5, 9, 5.2, 2.6, 3.8],
        [1.2, 17.5, 16, 4.5, 2.2, 3.4],
      ],
      (x, y, z) => {
        if (Math.abs(x - 0.5) <= 1.2 && y >= 17) return tongueDeep(x, y, z);
        if (y >= 19.5) return tongueBright(x, y, z);
        return tongueMid(x, y, z);
      },
      'skin_living'
    );
  }, 'skin_living');

  // 4. TONGUE_1 ([1, 17, 16]) - Curled whip-like glistening crimson tongue sweeping aside past keyhole
  part('tongue_1', 'tongue_0', [1, 17, 16], [-4, 7, 13], [16, 24, 24], ({ sweep }) => {
    sweep(
      [
        [1.2, 17.5, 15.5, 4.1, 2.2, 3.0],
        [4.8, 12.2, 19.2, 3.4, 2.0, 2.8],
        [9.6, 12.8, 21.0, 2.6, 1.8, 2.4],
        [12.2, 17.8, 19.8, 2.0, 1.6, 2.0],
        [10.2, 22.0, 18.2, 1.4, 1.3, 1.5],
      ],
      (x, y, z) => {
        if (z >= 19.5 && y >= 13.5) return tongueBright(x, y, z);
        if (y <= 12.5) return tongueDeep(x, y, z);
        return tongueMid(x, y, z);
      },
      'skin_living'
    );
  }, 'skin_living');

  // 5. FOUR SYMMETRIC STUBBY PSEUDOPOD FEET (robustly bridged to chest base + 3-vox grounded pads!)
  const feet = [
    ['leg_FL_lower', -16, 10, -1, 1],
    ['leg_FR_lower', 16, 10, 1, 1],
    ['leg_BL_lower', -16, -10, -1, -1],
    ['leg_BR_lower', 16, -10, 1, -1],
  ];
  for (const [fname, px, pz, sx, sz] of feet) {
    const cx = px + sx * 2;
    const cz = pz + sz * 1;
    part(fname, 'base_chest', [px, 7, pz], [cx - 8, 0, cz - 8], [cx + 8, 11, cz + 8], ({ sweep, box }) => {
      // Chunky fleshy mimic ankle bulging directly out of base_chest corner
      sweep(
        [
          [px, 9.5, pz, 4.0, 3.2, 4.0],
          [px + sx * 1.8, 5.5, pz + sz * 1.0, 4.2, 3.0, 4.2],
          [px + sx * 2.5, 2.2, pz + sz * 1.5, 4.4, 2.4, 4.4],
        ],
        (x, y, z) => (y <= 3 ? footDark(x, y, z) : footMid(x, y, z)),
        'skin_living'
      );
      // Solid grounded fleshy palm pad centered at (px + sx*2.5, pz + sz*1.5), y = 0..2
      const fx = Math.round(px + sx * 2.5);
      const fz = Math.round(pz + sz * 1.5);
      box(fx - 4, 0, fz - 4, fx + 4, 2, fz + 4, footDark, 'skin_living');
      // 3 symmetric splayed fleshy-clawed toes gripping the dungeon floor firmly
      box(fx + sx * 3, 0, fz - 2, fx + sx * 5, 2, fz, footClaw, 'skin_living');
      box(fx + sx * 2, 0, fz + sz * 2, fx + sx * 4, 2, fz + sz * 4, footClaw, 'skin_living');
      box(fx - 1, 0, fz + sz * 3, fx + 1, 2, fz + sz * 5, footClaw, 'skin_living');
    }, 'skin_living');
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
      level: 5,
      maxHp: 78,
      ac: 14,
      speed: 5.5,
      abilities: { STR: 17, DEX: 12, CON: 15, INT: 5, WIS: 13, CHA: 8 },
      actions: ['adhesive_bite', 'pseudopod_slam', 'tongue_lash'],
      xpReward: 580,
    },
    buildRigFn() {
      return buildTreasureChestMimicVisual();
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
  tags: Object.freeze(['fauna', 'creature', 'monster', 'dungeon', 'mimic', 'chest', 'ambush', BIOME_ID]),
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
    maxVertices: 10000,
    declaredVertices: 7200,
    maxDrawCalls: 4,
    declaredDrawCalls: 3,
    sharedMaterialKeys: Object.freeze(['timber', 'iron', 'brass', 'glaze', 'skin_living', 'eye_luminous']),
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
    rigCategory: 'quadruped',
    sizeTier: 'medium',
    voxelSizeMeters: VOXEL_SIZE_METERS,
    plainNamingVerified: true,
    bodyProfile: Object.freeze({
      raceId: ASSET_ID,
      stature: 1.15,
      shoulderWidth: 1.25,
      bodyLength: 1.15,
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
  buildVisual: buildTreasureChestMimicVisual,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
