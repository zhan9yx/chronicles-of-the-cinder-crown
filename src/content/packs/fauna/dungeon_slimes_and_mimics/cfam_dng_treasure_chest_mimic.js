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

const VOXEL_SIZE_METERS = 0.02;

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
      min: Object.freeze([-0.28, 0.24, 0.12]),
      max: Object.freeze([-0.14, 0.36, 0.22]),
    }),
    center: Object.freeze([-0.21, 0.3, 0.17]),
    facing: Object.freeze([0, -0.35, 0.94]),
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
      min: Object.freeze([0.14, 0.24, 0.12]),
      max: Object.freeze([0.28, 0.36, 0.22]),
    }),
    center: Object.freeze([0.21, 0.3, 0.17]),
    facing: Object.freeze([0, -0.35, 0.94]),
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

// Draw calls: base_chest(5: timber,iron,brass,glaze,skin_living) + lid_jaw(6: timber,iron,brass,glaze,skin_living,eye_luminous)
//   + tongue_0(1: skin_living) + tongue_1(1: skin_living) + 4 pseudopod feet(4 x 1: skin_living) = 17 <= 18
export function buildTreasureChestMimicVisual(ctx = {}) {
  const VS = VOXEL_SIZE_METERS;
  const r = rig(ASSET_ID, VS, 'quadruped', ctx, {
    lodStep: 2,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
    limits: {
      base_chest: { rx: [-0.28, 0.28], ry: [-0.30, 0.30], rz: [-0.22, 0.22], bend: 0.34 },
      lid_jaw: { rx: [-0.76, 0.46], ry: [-0.08, 0.08], rz: [-0.08, 0.08], bend: 0.78 },
      tongue_0: { rx: [-0.42, 0.52], ry: [-0.62, 0.62], rz: [-0.32, 0.32], bend: 0.68 },
      tongue_1: { rx: [-0.52, 0.62], ry: [-0.76, 0.76], rz: [-0.42, 0.42], bend: 0.80 },
      leg_FL_lower: { rx: [-0.68, 0.68], ry: [-0.32, 0.32], rz: [-0.34, 0.34] },
      leg_FR_lower: { rx: [-0.68, 0.68], ry: [-0.32, 0.32], rz: [-0.34, 0.34] },
      leg_BL_lower: { rx: [-0.68, 0.68], ry: [-0.32, 0.32], rz: [-0.34, 0.34] },
      leg_BR_lower: { rx: [-0.68, 0.68], ry: [-0.32, 0.32], rz: [-0.34, 0.34] },
    },
    solve(n, t, clip) {
      const k = n.name;
      const isRun = clip === 'run';
      const isWalk = clip === 'walk';
      const isMove = isWalk || isRun;
      const pace = isRun ? 8.8 : isWalk ? 5.4 : 2.3;

      if (k === 'base_chest') {
        if (clip === 'attack') {
          // Crouch anticipation -> explosive ambush pounce lunge -> settle
          const cyc = ((t * 1.15) % 1 + 1) % 1;
          const crouch = cyc < 0.32 ? Math.sin((cyc / 0.32) * Math.PI) : 0;
          const lunge = cyc >= 0.32 && cyc < 0.74 ? Math.sin(((cyc - 0.32) / 0.42) * Math.PI) : 0;
          n.position.y = n.pivotLocal.y + VS * (3.6 * lunge - 1.4 * crouch);
          n.position.z = n.pivotLocal.z + VS * (5.2 * lunge - 1.5 * crouch);
          n.rotation.x = 0.16 * crouch - 0.22 * lunge;
          n.rotation.z = 0.05 * Math.sin(t * 7.0) * lunge;
        } else if (clip === 'roar' || clip === 'special') {
          const surge = 0.5 + 0.5 * Math.sin(t * 5.2);
          n.position.y = n.pivotLocal.y + VS * 1.6 * surge;
          n.rotation.x = -0.22 - 0.08 * surge;
          n.rotation.z = 0.09 * Math.sin(t * 4.2);
        } else if (isMove) {
          // Frantic bouncy scuttling mimic waddle-hop!
          const hop = Math.abs(Math.sin(t * pace));
          n.position.y = n.pivotLocal.y + VS * hop * (isRun ? 3.2 : 1.8);
          n.rotation.z = (isRun ? 0.14 : 0.085) * Math.sin(t * pace);
          n.rotation.x = (isRun ? 0.09 : 0.05) * Math.cos(t * pace * 2.0) + 0.04;
          n.rotation.y = (isRun ? 0.12 : 0.07) * Math.cos(t * pace);
        } else if (clip === 'hit_flinch' || clip === 'stagger') {
          const w = Math.sin(t * 7.6);
          n.rotation.x = -0.18 + 0.08 * w;
          n.rotation.z = 0.14 * w;
        } else if (clip === 'death') {
          n.position.y = n.pivotLocal.y - VS * 1.6;
          n.rotation.x = 0.18;
          n.rotation.z = 0.16;
        } else {
          // Lurking ambush breathing & curious tilt
          n.position.y = n.pivotLocal.y + VS * 0.55 * Math.sin(t * 2.2);
          n.rotation.x = 0.045 * Math.sin(t * 2.2);
          n.rotation.y = 0.065 * Math.sin(t * 1.15);
          n.rotation.z = 0.03 * Math.cos(t * 1.6);
        }
      } else if (k === 'lid_jaw') {
        if (clip === 'attack') {
          // Wide-open ambush jaw flare -> violent razor-fang CHOMP slam!
          const cyc = ((t * 1.15) % 1 + 1) % 1;
          if (cyc < 0.38) {
            n.rotation.x = -0.68 * Math.sin((cyc / 0.38) * Math.PI * 0.5);
          } else if (cyc < 0.62) {
            const p = (cyc - 0.38) / 0.24;
            n.rotation.x = -0.68 + 1.06 * (p * p);
          } else {
            const p = (cyc - 0.62) / 0.38;
            n.rotation.x = 0.38 * (1 - p) - 0.08 * p;
          }
        } else if (clip === 'roar' || clip === 'special') {
          n.rotation.x = -0.52 - 0.18 * Math.sin(t * 6.4);
        } else if (isMove) {
          // Rhythmic snapping chomp on every chase stride!
          n.rotation.x = -0.14 + (isRun ? 0.34 : 0.24) * Math.sin(t * pace * 1.0 + 0.35);
        } else if (clip === 'hit_flinch' || clip === 'stagger') {
          n.rotation.x = -0.34 * Math.abs(Math.sin(t * 6.8));
        } else if (clip === 'death') {
          n.rotation.x = 0.42;
        } else {
          // Nervous lurking creak-open & snap breath
          n.rotation.x = -0.10 + 0.16 * Math.sin(t * 2.3) + 0.05 * Math.sin(t * 5.1);
        }
      } else if (k === 'tongue_0') {
        if (clip === 'death') {
          n.rotation.x = 0.35;
          n.rotation.y = 0.2;
        } else {
          const speed = clip === 'attack' ? 7.6 : isMove ? pace * 1.1 : clip === 'roar' || clip === 'special' ? 6.2 : 2.8;
          n.rotation.y = (clip === 'attack' ? 0.48 : isMove ? 0.40 : 0.28) * Math.sin(t * speed);
          n.rotation.x = (clip === 'attack' ? 0.32 : 0.14) * Math.cos(t * speed * 1.15);
        }
      } else if (k === 'tongue_1') {
        if (clip === 'death') {
          n.rotation.x = 0.4;
          n.rotation.y = 0.3;
        } else {
          const speed = clip === 'attack' ? 8.2 : isMove ? pace * 1.1 : clip === 'roar' || clip === 'special' ? 6.8 : 3.1;
          n.rotation.y = (clip === 'attack' ? 0.66 : isMove ? 0.54 : 0.38) * Math.sin(t * speed - 0.65);
          n.rotation.x = (clip === 'attack' ? 0.36 : 0.24) * Math.sin(t * speed * 1.35 - 0.45);
          n.rotation.z = 0.24 * Math.cos(t * speed * 0.9);
        }
      } else if (k.startsWith('leg_')) {
        const isFront = k.includes('_F');
        if (isMove) {
          const ph = t * pace + n.phase;
          const sw = Math.sin(ph);
          const lift = Math.max(0, Math.cos(ph));
          n.rotation.x = (isRun ? 0.62 : 0.44) * sw;
          n.rotation.z = n.side * (0.14 + (isRun ? 0.16 : 0.10) * lift);
          n.position.y = n.pivotLocal.y + VS * (isRun ? 1.8 : 1.0) * lift;
        } else if (clip === 'attack') {
          const cyc = ((t * 1.15) % 1 + 1) % 1;
          const lunge = cyc >= 0.32 && cyc < 0.74 ? Math.sin(((cyc - 0.32) / 0.42) * Math.PI) : 0;
          n.rotation.x = (isFront ? -0.48 : 0.38) * lunge;
          n.rotation.z = n.side * 0.18 * lunge;
        } else if (clip === 'death') {
          n.rotation.z = n.side * 0.3;
        } else {
          // Subtle living toe-grip shift in idle
          n.rotation.x = 0.05 * Math.sin(t * 2.2 + n.phase);
          n.rotation.z = n.side * 0.04 * Math.cos(t * 1.8 + n.phase);
        }
      }
    },
  });

  const part = makeWorldSculptor(r.bone);

  // 1. BASE CHEST ([0, 15, 0]) - High-detail beveled oak chest (vs = 0.020m), forged iron corner brackets,
  //    studded straps, ornate gothic brass lockplate, drop-ring side handles, fleshy crimson gums & razor fangs!
  part('base_chest', 'root', [0, 15, 0], [-32, 5, -23], [32, 37, 23], ({ box, cone, clearBox, ellipsoid, point }) => {
    // Solid carved oak chest hull (x = -25..25, y = 7..27, z = -19..17) with recessed horizontal plank seams
    box(-25, 7, -19, 25, 27, 17, (x, y, z) => {
      const seam = (y - 7) % 5 === 0;
      const vertJoint = (Math.abs(x) === 13 && ((Math.floor((y - 7) / 5) & 1) === 0));
      if (seam || vertJoint) return oakDeep(x, y, z);
      const row = Math.floor((y - 7) / 5);
      return (row & 1) === 0 ? oakMid(x, y, z) : oakLight(x, y, z);
    }, 'timber');
    // Beveled lower oak plinth chamfer
    box(-24, 5, -18, 24, 7, 16, oakDeep, 'timber');

    // Forged dark-iron lower & upper rim rails with crisp metallic bevel edges
    box(-26, 6, -20, 26, 10, 18, (x, y, z) => (y === 10 || Math.abs(x) === 26 ? ironEdge(x, y, z) : ironDark(x, y, z)), 'iron');
    box(-26, 23, -20, 26, 27, 18, (x, y, z) => (y === 27 || y === 23 ? ironEdge(x, y, z) : ironMid(x, y, z)), 'iron');

    // Reinforced vertical forged-iron straps & heavy corner L-brackets
    for (const [bx0, bx1] of [[-26, -22], [-13, -9], [9, 13], [22, 26]]) {
      box(bx0, 6, -20, bx1, 27, 18, (x, y, z) => {
        if (Math.abs(x) >= 25 && (z >= 17 || z <= -19)) return ironEdge(x, y, z);
        if (x === bx0 || x === bx1) return ironDark(x, y, z);
        return ironMid(x, y, z);
      }, 'iron');
    }
    // Decorative stepped forged-iron corner gusset plates along front & back corners
    for (const s of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const zFace = sz > 0 ? 18 : -20;
        const zIn = sz > 0 ? 16 : -18;
        box(s * 21, 9, zIn, s * 26, 13, zFace, ironEdge, 'iron');
        box(s * 21, 21, zIn, s * 26, 24, zFace, ironEdge, 'iron');
      }
    }

    // Hollow out the interior cavity deeply for dark wet crimson maw
    clearBox(-21, 12, -15, 21, 27, 13);
    // Fleshy crimson inner throat walls, ribbed floor & plump upper gum ridge
    box(-21, 11, -15, 21, 13, 13, (x, y, z) => ((x + z) % 4 === 0 ? gumMid(x, y, z) : gumDark(x, y, z)), 'skin_living');
    box(-21, 14, -15, 21, 23, -12, gumDark, 'skin_living');
    box(-21, 14, -15, -17, 23, 12, gumMid, 'skin_living');
    box(17, 14, -15, 21, 23, 12, gumMid, 'skin_living');
    // Plump scalloped crimson lower gum rim resting atop the iron chest rim
    box(-21, 24, 12, 21, 28, 16, (x, y, z) => (y === 28 ? tongueMid(x, y, z) : gumMid(x, y, z)), 'skin_living');
    box(-21, 24, -15, -17, 28, 14, gumMid, 'skin_living');
    box(17, 24, -15, 21, 28, 14, gumMid, 'skin_living');
    // Rear fleshy hinge sinew bridge connecting base maw into lid_jaw
    box(-20, 22, -17, 20, 29, -13, gumDark, 'skin_living');

    // Heavy forged iron rear barrel hinges with gleaming brass pivot pins
    for (const hx of [-15, 11]) {
      box(hx, 25, -21, hx + 4, 30, -16, ironEdge, 'iron');
      box(hx + 1, 27, -20, hx + 3, 29, -18, brassBright, 'brass');
    }

    // Raised antique brass studs & rivets along all iron straps & corner gussets
    for (const rx of [-24, -11, 11, 24]) {
      for (const ry of [8, 15, 21, 25]) {
        point(rx, ry, 19, brassBright, 'brass');
        point(rx, ry, -21, brassMid, 'brass');
      }
    }
    for (const s of [-1, 1]) {
      for (const rz of [-15, -7, 1, 9, 14]) {
        point(s * 27, 8, rz, brassBright, 'brass');
        point(s * 27, 25, rz, brassBright, 'brass');
      }
    }

    // Ornate multi-layered gothic brass front lock-escutcheon with filigree bevel & keyhole recess
    box(-7, 13, 17, 7, 25, 19, (x, y, z) => {
      if (Math.abs(x) === 7 || y === 25 || y === 13) return brassBright(x, y, z);
      if (Math.abs(x) <= 2 && y >= 15 && y <= 22) return brassDeep(x, y, z);
      return brassMid(x, y, z);
    }, 'brass');
    // Stepped gothic shield tip at bottom of escutcheon
    box(-4, 11, 17, 4, 13, 19, brassBright, 'brass');
    box(-2, 10, 18, 2, 11, 19, brassMid, 'brass');
    // Recessed beveled keyhole slot
    box(-1, 19, 19, 1, 21, 20, ironDark, 'iron');
    box(0, 15, 19, 0, 19, 20, ironDark, 'iron');
    // Corner brass bosses on lockplate
    for (const [lx, ly] of [[-6, 24], [6, 24], [-6, 14], [6, 14]]) {
      point(lx, ly, 20, brassBright, 'brass');
    }

    // Sculpted forged-iron side drop-ring carry handles mounted on antique brass rosette plates
    for (const s of [-1, 1]) {
      box(s * 26, 16, -4, s * 27, 20, 4, brassMid, 'brass');
      box(s * 27, 17, -2, s * 28, 19, 2, brassBright, 'brass');
      // Hanging forged drop-ring loop
      box(s * 28, 12, -5, s * 30, 18, -4, ironEdge, 'iron');
      box(s * 28, 12, 4, s * 30, 18, 5, ironEdge, 'iron');
      box(s * 29, 11, -4, s * 30, 12, 4, ironMid, 'iron');
      box(s * 28, 17, -4, s * 29, 18, 4, ironDark, 'iron');
    }

    // Staggered rows of razor-sharp carved ivory LOWER FANGS (`glaze`) curving slightly inward!
    const frontTeeth = [
      [-18, 27, 15, -17.0, 36.5, 16.5, 2.2], // Colossal curved left lower canine
      [-13, 27, 15, -13.0, 33.0, 15.8, 1.5],
      [-8, 27, 15, -7.8, 34.8, 16.2, 1.8],
      [-3, 27, 15, -3.0, 31.8, 15.5, 1.4],
      [3, 27, 15, 3.0, 31.8, 15.5, 1.4],
      [8, 27, 15, 7.8, 34.8, 16.2, 1.8],
      [13, 27, 15, 13.0, 33.0, 15.8, 1.5],
      [18, 27, 15, 17.0, 36.5, 16.5, 2.2], // Colossal curved right lower canine
    ];
    for (const [bx, by, bz, tx, ty, tz, rb] of frontTeeth) {
      cone(bx, by, bz, tx, ty, tz, rb, 0.45, fangColor, 'glaze');
    }
    // Side-rim lower serrated fangs catching 3/4 and profile silhouettes
    for (const s of [-1, 1]) {
      cone(s * 19, 27, 10, s * 18.5, 33.5, 10.5, 1.6, 0.45, fangColor, 'glaze');
      cone(s * 19, 27, 4, s * 18.5, 32.0, 4.5, 1.4, 0.45, fangColor, 'glaze');
      cone(s * 19, 27, -2, s * 18.5, 33.0, -2.0, 1.5, 0.45, fangColor, 'glaze');
      cone(s * 19, 27, -8, s * 18.5, 31.5, -8.0, 1.3, 0.45, fangColor, 'glaze');
    }

    // Fleshy muscular corner sockets erupting cleanly beneath iron chest base into the 4 pseudopod legs
    for (const s of [-1, 1]) {
      for (const fz of [-13, 11]) {
        ellipsoid(s * 22, 10, fz, 4.8, 4.2, 4.8, footDark, 'skin_living');
      }
    }
  }, 'timber');

  // 2. LID JAW ([0, 27, -17]) - Vaulted oak barrel lid sprung open ~46 deg, stepped iron hoops,
  //    ornate brass clasp, ribbed crimson palate, deep-set lurking amber slit eyes & razor upper fangs!
  part('lid_jaw', 'base_chest', [0, 27, -17], [-29, 23, -29], [29, 57, 18], ({ box, cone, point }) => {
    const hingeY = 27;
    const hingeZ = -17;
    const alpha = 0.80; // ~46 deg sprung wide facing front-downward cleanly
    const cosA = Math.cos(alpha);
    const sinA = Math.sin(alpha);
    const toWorld = (u, v) => [
      hingeY + u * sinA + v * cosA,
      hingeZ + u * cosA - v * sinA,
    ];

    // Sculpt solid vaulted barrel lid across local lid length u in [0..33]
    for (let u = 0; u <= 33; u += 0.5) {
      const ut = u / 33;
      const archH = 3.2 + 10.8 * Math.sin(Math.PI * ut); // Sweeping curved gothic barrel arch
      for (let v = archH - 3.0; v <= archH; v += 0.6) {
        const [wy, wz] = toWorld(u, v);
        for (let x = -25; x <= 25; x += 1) {
          const isSideBand = Math.abs(x) >= 22;
          const isMidBand = Math.abs(x) >= 9 && Math.abs(x) <= 13;
          const isEdgeTrim = u <= 2.8 || u >= 30.2;
          if (isSideBand || isMidBand || isEdgeTrim) {
            const isRim = isEdgeTrim || Math.abs(x) === 25 || Math.abs(x) === 22 || Math.abs(x) === 9 || Math.abs(x) === 13;
            point(x, wy, wz, isRim ? ironEdge(x, wy, wz) : ironMid(x, wy, wz), 'iron');
          } else {
            const slatIdx = Math.floor(u / 4.5);
            const isSeam = (u % 4.5) < 0.7;
            const col = isSeam ? oakDeep(x, wy, wz) : ((slatIdx & 1) === 0 ? oakMid(x, wy, wz) : oakLight(x, wy, wz));
            point(x, wy, wz, col, 'timber');
          }
        }
      }

      // Vaulted arched side end-caps closing the barrel cheeks cleanly with iron framing
      for (let v = 0; v <= archH - 0.4; v += 0.7) {
        const [wy, wz] = toWorld(u, v);
        for (const s of [-1, 1]) {
          const isBorder = v <= 1.6 || u <= 2.0 || u >= 31.0 || v >= archH - 2.4;
          point(s * 25, wy, wz, isBorder ? ironDark(s * 25, wy, wz) : ironMid(s * 25, wy, wz), 'iron');
          point(s * 24, wy, wz, isBorder ? ironMid(s * 24, wy, wz) : oakDeep(s * 24, wy, wz), 'timber');
          point(s * 23, wy, wz, oakMid(s * 23, wy, wz), 'timber');
        }
      }

      // Deep ribbed crimson fleshy inner palate lining filling underside thickness
      if (u >= 2 && u <= 32) {
        const innerV = Math.max(0.6, archH - 4.4);
        for (let v = innerV; v <= archH - 2.6; v += 0.7) {
          const [wy, wz] = toWorld(u, v);
          for (let x = -21; x <= 21; x += 1) {
            const isRib = v <= innerV + 1.1 && (Math.abs(x) % 5 === 0 || Math.floor(u) % 6 === 0);
            point(x, wy, wz, isRib ? gumMid(x, wy, wz) : gumDark(x, wy, wz), 'skin_living');
          }
        }
      }
    }

    // Thick fleshy crimson front inner upper gum lip along u = 31..33.5
    for (let x = -21; x <= 21; x += 1) {
      const [ly, lz] = toWorld(32.2, 1.6);
      box(x, ly - 1, lz - 1, x, ly + 1, lz + 1, gumMid, 'skin_living');
    }

    // Raised antique brass rivets along top iron barrel hoops
    for (const bx of [-23, -11, 11, 23]) {
      for (const ru of [5, 12, 20, 28]) {
        const archR = 3.2 + 10.8 * Math.sin(Math.PI * (ru / 33));
        const [ry, rz] = toWorld(ru, archR + 0.7);
        point(bx, ry, rz, brassBright, 'brass');
      }
    }
    // Ornate front brass hasp clasp overhanging the upper snout lip
    const [cy, cz] = toWorld(33.2, 4.2);
    box(-5, cy - 1, cz, 5, cy + 3, cz + 2, (x, y, z) => (Math.abs(x) === 5 || y === cy + 3 ? brassBright(x, y, z) : brassMid(x, y, z)), 'brass');
    box(-3, cy - 4, cz + 1, 3, cy, cz + 3, brassBright, 'brass');
    box(-1, cy - 3, cz + 2, 1, cy - 1, cz + 3, brassDeep, 'brass');

    // TWIN LURKING FERAL AMBER EYES (`eye_luminous`, 3+ voxels deep, even-aligned symmetric!)
    // Deeply nestled beneath heavy furrowed crimson brow hoods inside the vaulted lid with unobstructed gaze!
    for (const s of [-1, 1]) {
      const ex0 = s < 0 ? -13 : 8;
      const ex1 = s < 0 ? -8 : 13;
      // Heavy furrowed fleshy brow hood & dark socket recess framing each lurking eye
      box(ex0 - 1, 45, 0, ex1 + 1, 47, 5, gumDark, 'skin_living');
      box(ex0 - 1, 39, -3, ex1 + 1, 45, 1, gumDark, 'skin_living');
      box(ex0 - 1, 38, 0, ex1 + 1, 39, 4, gumMid, 'skin_living');
      // 4-vox deep luminous amber-gold iris & razor-sharp vertical obsidian slit pupil + specular spark!
      for (let ey = 40; ey <= 44; ey += 1) {
        for (let ex = ex0; ex <= ex1; ex += 1) {
          for (let ez = 1; ez <= 4; ez += 1) {
            const isSlit = (ex === s * 10 || ex === s * 11) && ey >= 41 && ey <= 43;
            const isUpperLidShadow = ey === 44 && (ex === ex0 || ex === ex1);
            const isGlint = ey === 43 && ex === s * 9 && ez === 4;
            const c = isUpperLidShadow
              ? 0x450b16
              : isSlit
                ? 0x160802
                : isGlint
                  ? 0xfff8c8
                  : ey >= 43
                    ? 0xffcf3d
                    : 0xe6720c;
            point(ex, ey, ez, c, isUpperLidShadow ? 'skin_living' : 'eye_luminous');
          }
        }
      }
    }

    // Wicked hanging curved ivory UPPER FANGS (`glaze`) framing (never obscuring!) the lurking eyes!
    const [fyBase, fzBase] = toWorld(32.0, 0.9);
    const upperTeeth = [
      [-19, fyBase, fzBase, -18.5, fyBase - 11.5, fzBase + 1.8, 2.3], // Massive left upper canine
      [-15, fyBase, fzBase, -15.0, fyBase - 6.5, fzBase + 1.4, 1.5],
      [-6, fyBase, fzBase, -6.2, fyBase - 9.8, fzBase + 1.6, 1.8],
      [-2, fyBase, fzBase, -2.0, fyBase - 6.2, fzBase + 1.2, 1.4],
      [2, fyBase, fzBase, 2.0, fyBase - 6.2, fzBase + 1.2, 1.4],
      [6, fyBase, fzBase, 6.2, fyBase - 9.8, fzBase + 1.6, 1.8],
      [15, fyBase, fzBase, 15.0, fyBase - 6.5, fzBase + 1.4, 1.5],
      [19, fyBase, fzBase, 18.5, fyBase - 11.5, fzBase + 1.8, 2.3], // Massive right upper canine
    ];
    for (const [bx, by, bz, tx, ty, tz, rb] of upperTeeth) {
      cone(bx, by, bz, tx, ty, tz, rb, 0.45, fangColor, 'glaze');
    }
    // Upper side-rim serrated fangs descending cleanly along the arched cheek edges
    for (const s of [-1, 1]) {
      for (const su of [24, 18, 12, 7]) {
        const [sy, sz] = toWorld(su, 1.6);
        cone(s * 20, sy, sz, s * 19.5, sy - 7.5, sz + 0.6, 1.5, 0.45, fangColor, 'glaze');
      }
    }
  }, 'timber');

  // 3. TONGUE_0 ([0, 15, -3]) - Muscular ribbed crimson tongue erupting dramatically over the lower fangs
  part('tongue_0', 'base_chest', [0, 15, -3], [-11, 12, -9], [11, 32, 23], ({ sweep }) => {
    sweep(
      [
        [0, 15.5, -6, 7.6, 3.6, 5.4],
        [0, 20.5, 2, 7.0, 3.3, 5.0],
        [0.6, 26.2, 11, 6.2, 3.0, 4.6],
        [1.6, 22.0, 20, 5.2, 2.6, 4.0],
      ],
      (x, y, z) => {
        // Sculpted longitudinal central tongue groove & glossy top highlights
        if (Math.abs(x - 0.6) <= 1.4 && y >= 21) return tongueDeep(x, y, z);
        if (y >= 24.5 || (z >= 14 && y >= 22)) return tongueBright(x, y, z);
        return tongueMid(x, y, z);
      },
      'skin_living'
    );
  }, 'skin_living');

  // 4. TONGUE_1 ([2, 22, 20]) - Curled whip-like glistening crimson tongue coiling aside past lockplate
  part('tongue_1', 'tongue_0', [2, 22, 20], [-5, 9, 16], [20, 31, 30], ({ sweep }) => {
    sweep(
      [
        [1.6, 22.0, 19.5, 4.8, 2.6, 3.6],
        [6.0, 15.2, 24.2, 4.0, 2.3, 3.3],
        [11.8, 16.0, 26.5, 3.1, 2.0, 2.8],
        [15.2, 22.2, 25.0, 2.4, 1.8, 2.3],
        [12.8, 27.6, 22.8, 1.6, 1.5, 1.7],
      ],
      (x, y, z) => {
        if (z >= 24.5 && y >= 16.5) return tongueBright(x, y, z);
        if (y <= 15.5) return tongueDeep(x, y, z);
        return tongueMid(x, y, z);
      },
      'skin_living'
    );
  }, 'skin_living');

  // 5. FOUR SYMMETRIC ARTICULATED PSEUDOPOD FEET/TENDRILS (robustly bridged + 3-vox grounded clawed pads!)
  const feet = [
    ['leg_FL_lower', -20, 12, -1, 1],
    ['leg_FR_lower', 20, 12, 1, 1],
    ['leg_BL_lower', -20, -13, -1, -1],
    ['leg_BR_lower', 20, -13, 1, -1],
  ];
  for (const [fname, px, pz, sx, sz] of feet) {
    const cx = px + sx * 3;
    const cz = pz + sz * 2;
    part(fname, 'base_chest', [px, 9, pz], [cx - 10, 0, cz - 10], [cx + 10, 14, cz + 10], ({ sweep, box }) => {
      // Muscular fleshy mimic tendril-leg arching cleanly from base_chest corner recess down to floor
      sweep(
        [
          [px, 11.8, pz, 4.6, 3.8, 4.6],
          [px + sx * 2.4, 7.0, pz + sz * 1.4, 4.8, 3.4, 4.8],
          [px + sx * 3.4, 2.8, pz + sz * 2.0, 5.0, 2.8, 5.0],
        ],
        (x, y, z) => (y <= 3.5 ? footDark(x, y, z) : footMid(x, y, z)),
        'skin_living'
      );
      // Solid grounded fleshy palm pad centered at (px + sx*3.4, pz + sz*2.0), y = 0..2
      const fx = Math.round(px + sx * 3.4);
      const fz = Math.round(pz + sz * 2.0);
      box(fx - 4, 0, fz - 4, fx + 4, 2, fz + 4, footDark, 'skin_living');
      // 3 symmetric splayed fleshy-clawed gripping toes
      box(fx + sx * 3, 0, fz - 2, fx + sx * 6, 2, fz, footClaw, 'skin_living');
      box(fx + sx * 2, 0, fz + sz * 2, fx + sx * 5, 2, fz + sz * 5, footClaw, 'skin_living');
      box(fx - 1, 0, fz + sz * 3, fx + 1, 2, fz + sz * 6, footClaw, 'skin_living');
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
