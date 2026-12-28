/**
 * @file src/content/packs/fauna/dungeon_slimes_and_mimics/cfam_dng_floating_eye_observer.js
 * Menacing Underdark ocular horror for `underdark_mycelium_cavern`:
 *   Floating Eye Observer (~1.45m wide x 1.65m tall).
 *
 * Sculptural anatomy:
 * - Dark twisting astral-shadow obsidian tether pedestal (`root_stalk`) planted
 *   solidly at y = 0..2 (`minY === 0` at LOD0 and LOD1) with glowing violet-gold
 *   astral fissure veins (`emissive_rune`), rising into the underside of the orb.
 * - Massive armored royal-plum & indigo ocular sphere (`body_orb`, `scale`) with
 *   sculpted brow ridges, spiky lateral chitin horns, and heavy upper/lower lids
 *   framing a huge glossy sclera (`glaze`) and blazing central violet-gold pupil
 *   eye (`emissive_rune`, multi-voxel depth for crisp LOD0 & LOD1 survival).
 * - Gaping snarling fang-maw along the lower front sphere (`jaw_maw`, `glaze`)
 *   lined with glistening curved ivory lower fangs interlocking with upper fangs.
 * - Six sinuous swaying eye-tipped tendrils (`stalk_fl`, `stalk_fr`, `stalk_ml`,
 *   `stalk_mr`, `stalk_bl`, `stalk_br`) arranged in three fanned spatial tiers
 *   around the crown and flanks, each tipped with an eerie jewel-glowing eye orb.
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

export const ASSET_ID = 'cfam_dng_floating_eye_observer';
export const BIOME_ID = 'underdark_mycelium_cavern';
const ASSET_NAME_ZH = '幽渊浮眼观测魔';
const ASSET_NAME_EN = 'Floating Eye Observer';
const ASSET_LORE_ZH =
  '盘踞于幽暗菌窟深渊裂隙间的异界眼魔，由扭曲星影触基托浮于半空，紫绀鳞甲球体正中嵌着耀目紫金巨瞳，利齿裂颌森然张合，六根幽光眼触随念摇曳窥视四方。';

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
  return (name, parent, pivot, lo, hi, drawFn, defaultMat = 'scale') => {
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

// Royal-plum armored orb hide, crimson-violet underside veins, dark astral obsidian pedestal,
// glossy sclera/ivory fangs & blazing violet-gold ocular core!
const orbDeep = paint('scale', 0x2a1433, { variance: 0.07 });
const orbMid = paint('scale', 0x4b2256, { variance: 0.08 });
const orbLight = paint('scale', 0x76397e, { variance: 0.08 });
const orbVein = paint('scale', 0x8f294d, { variance: 0.06 });
const shadowDark = paint('ashlar', 0x161224, { courseH: 4, blockW: 6, blockD: 6, variance: 0.06 });
const shadowMid = paint('ashlar', 0x2b2042, { courseH: 4, blockW: 6, blockD: 6, variance: 0.07 });
const scleraWhite = paint('glaze', 0xf0e9df, { variance: 0.03 });
const scleraVein = paint('glaze', 0xd69aaa, { variance: 0.05 });
const fangIvory = paint('glaze', 0xede5d0, { variance: 0.04 });
const gumGloss = paint('glaze', 0x5c1329, { variance: 0.06 });

function orbHideColor(x, y, z) {
  const wave = Math.sin(y * 0.42 + Math.atan2(z, x) * 3.0);
  if (y <= 25) return wave > 0.3 ? orbVein(x, y, z) : orbDeep(x, y, z);
  if (y >= 42 || wave > 0.52) return orbLight(x, y, z);
  if (wave < -0.5) return orbDeep(x, y, z);
  return orbMid(x, y, z);
}

function mainEyeIrisHex(x, y) {
  // Huge menacing glowing circular violet-gold cosmic eye centered at (0, 36.5) on +Z face
  const dx = x;
  const dy = (y - 36.5) * 1.1;
  const r = Math.hypot(dx, dy);
  if (Math.abs(dx) <= 1.1 && Math.abs(dy) <= 2.3) return 0x160521; // Compact menacing vertical pupil
  if (Math.abs(dx - 2) <= 0.8 && y === 38) return 0xfffce6; // Bright golden catchlight
  if (r <= 3.3) return 0xffdf4a; // Blazing molten gold inner ring
  if (r <= 4.5) return 0xeb94ff; // Electric violet-orchid transition
  return 0x7c2eff; // Deep luminous astral violet outer iris
}

function smallEyeTipHex(coreHex, rimHex) {
  return (x, y, z, cx, cy, cz) => {
    const d = Math.hypot(x - cx, y - cy);
    if (z >= cz + 1.2 && Math.abs(x - cx) <= 0.8 && Math.abs(y - cy) <= 0.8) return 0x19091f;
    if (y >= cy + 0.8 && x >= cx + 0.5) return 0xfff8d9;
    return d <= 2.0 ? coreHex : rimHex;
  };
}

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'aberration_ocular',
  archetype: 'floating_horror',
  intelligenceTier: 'High',
  dignityTier: 'ApexPredator',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Slit',
  nocturnalDilate: true,
  nightGlow: 1.0,
  moodTint: Object.freeze([0.82, 0.45, 1.0]),
});
export const eyeProfile = EYE_PROFILE;

export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'body_orb',
    bounds: Object.freeze({
      min: Object.freeze([-0.15, -0.05, 0.25]),
      max: Object.freeze([0, 0.15, 0.4]),
    }),
    center: Object.freeze([-0.075, 0.05, 0.325]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: VOXEL_SIZE_METERS,
    pupilShape: 'Slit',
    irisHex: '#d482ff',
    eyelidHex: '#4b2256',
    nocturnal: true,
    lod0Style: 'option2_flush_rpg',
    lod1Style: 'option1_micro_iris',
  }),
  Object.freeze({
    side: 'R',
    bone: 'body_orb',
    bounds: Object.freeze({
      min: Object.freeze([0, -0.05, 0.25]),
      max: Object.freeze([0.15, 0.15, 0.4]),
    }),
    center: Object.freeze([0.075, 0.05, 0.325]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: VOXEL_SIZE_METERS,
    pupilShape: 'Slit',
    irisHex: '#ffcf48',
    eyelidHex: '#4b2256',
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
      lashHex: '#1f0d26',
      eyelidHex: '#4b2256',
    },
    mouth: {
      bone: 'jaw',
      lipHex: '#5c1329',
      backingHex: '#140414',
    },
    overlays: {
      eyeGlow01: 1.0,
      eyeGlowHex: '#d482ff',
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
  archetype: 'floating_ethereal',
  anatomicalPreset: 'gel',
  bendSign: 1,
  attackStyle: 'slime_body_slam',
  intelligenceTier: 'High',
  eyeProfile: EYE_PROFILE,
  emergentActions: Object.freeze(['doze']),
  idle: 'perch',
  strideHz: 0.9,
  sway: 0.065,
  lateral: 0.035,
  counter: 0.05,
  breathHz: 0.48,
  breath: 0.02,
  curiosity: 0.35,
  windup: 0.38,
  strike: 0.2,
  recovery: 0.44,
});

export const MOTION_FIT = undefined;

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    key: 'underdark_floating_eye_observer',
    look: Object.freeze({
      familyId: 'floating_eye_observer',
      rank: 'boss',
      form: 'astral_ocular_horror',
      regional: BIOME_ID,
    }),
    structuralSummary:
      'Menacing Underdark ocular horror tethered above a twisting astral-shadow pedestal, with a huge violet-gold central glowing eye, jagged fang-maw, and six jewel-eyed swaying tendrils.',
  }),
]);

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.7125, y: 0, z: -0.525 }),
  max: Object.freeze({ x: 0.7125, y: 1.625, z: 0.525 }),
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
    tag: 'ocular_horror_hitbox',
    bounds: DEFAULT_BOUNDS,
  }),
]);

const SOCKETS = Object.freeze([
  Object.freeze({ id: 'socket_central_eye', bone: 'body_orb', offset: Object.freeze({ x: 0, y: 0.05, z: 0.36 }) }),
  Object.freeze({ id: 'socket_maw', bone: 'jaw_maw', offset: Object.freeze({ x: 0, y: -0.05, z: 0.26 }) }),
  Object.freeze({ id: 'socket_crown_ray', bone: 'stalk_bl', offset: Object.freeze({ x: -0.25, y: 0.45, z: -0.05 }) }),
]);

// Draw calls: root_stalk(2: stone,emissive_rune) + body_orb(3: scale,glaze,emissive_rune)
//   + jaw_maw(1: glaze) + 6 eyestalks(6 x 2: scale,emissive_rune) = 18 <= 18
export function buildFloatingEyeObserverVisual(ctx = {}) {
  const r = rig(ASSET_ID, VOXEL_SIZE_METERS, 'slime_elemental', ctx, {
    lodStep: 2,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
    limits: {
      root_stalk: { rx: [-0.04, 0.04], ry: [-0.14, 0.14], rz: [-0.04, 0.04], bend: 0.16 },
      body_orb: { rx: [-0.28, 0.28], ry: [-0.42, 0.42], rz: [-0.18, 0.18], bend: 0.45 },
      jaw_maw: { rx: [-0.12, 0.52], ry: [-0.08, 0.08], rz: [-0.08, 0.08], bend: 0.54 },
      stalk_fl: { rx: [-0.4, 0.4], ry: [-0.4, 0.4], rz: [-0.4, 0.4], bend: 0.52 },
      stalk_fr: { rx: [-0.4, 0.4], ry: [-0.4, 0.4], rz: [-0.4, 0.4], bend: 0.52 },
      stalk_ml: { rx: [-0.4, 0.4], ry: [-0.4, 0.4], rz: [-0.4, 0.4], bend: 0.52 },
      stalk_mr: { rx: [-0.4, 0.4], ry: [-0.4, 0.4], rz: [-0.4, 0.4], bend: 0.52 },
      stalk_bl: { rx: [-0.4, 0.4], ry: [-0.4, 0.4], rz: [-0.4, 0.4], bend: 0.52 },
      stalk_br: { rx: [-0.4, 0.4], ry: [-0.4, 0.4], rz: [-0.4, 0.4], bend: 0.52 },
    },
    solve(n, t, clip) {
      const k = n.name;
      if (k === 'root_stalk') {
        // Keep the twisting astral tether pedestal rock-solid grounded at y = 0!
        n.position.x = n.pivotLocal.x;
        n.position.y = n.pivotLocal.y;
        n.position.z = n.pivotLocal.z;
        n.rotation.x = 0;
        n.rotation.z = 0;
        n.rotation.y = 0.04 * Math.sin(t * 1.1);
      } else if (k === 'body_orb') {
        const hover = clip === 'attack' ? 1.8 : 1.0;
        n.position.y = n.pivotLocal.y + VOXEL_SIZE_METERS * (1.2 * Math.sin(t * 2.1) + (clip === 'special' ? 1.5 : 0));
        n.rotation.y = (clip === 'special' ? 0.3 : 0.14) * Math.sin(t * 1.3 * hover);
        n.rotation.x = clip === 'attack' ? 0.16 * Math.sin(t * 4.5) : 0.05 * Math.cos(t * 1.7);
        n.rotation.z = 0.06 * Math.sin(t * 1.5);
      } else if (k === 'jaw_maw') {
        if (clip === 'attack' || clip === 'roar' || clip === 'special') {
          n.rotation.x = 0.28 + 0.18 * Math.sin(t * 5.8);
        } else {
          n.rotation.x = 0.08 + 0.07 * Math.sin(t * 2.4);
        }
      } else if (k.startsWith('stalk_')) {
        const idxMap = { stalk_fl: 0, stalk_fr: 1, stalk_ml: 2, stalk_mr: 3, stalk_bl: 4, stalk_br: 5 };
        const idx = idxMap[k] ?? 0;
        const speed = clip === 'attack' || clip === 'special' ? 4.4 : 2.1;
        n.rotation.x = (clip === 'attack' ? 0.22 : 0.16) * Math.sin(t * speed + idx * 1.05);
        n.rotation.y = 0.18 * Math.cos(t * speed * 0.85 + idx * 1.3);
        n.rotation.z = (idx % 2 === 0 ? -1 : 1) * 0.14 * Math.sin(t * speed * 1.15 + idx * 0.8);
      }
    },
  });

  const part = makeWorldSculptor(r.bone);

  // 1. ROOT STALK ([0, 10, 0]) - Dark twisting astral-shadow tether pedestal grounded solid at y = 0..2!
  part('root_stalk', 'root', [0, 10, 0], [-14, 0, -14], [14, 24, 14], ({ ellipsoid, sweep, box }) => {
    // Broad swirling obsidian-shadow tether foot disc (y = 0..2 solid for LOD0 & LOD1 minY === 0!)
    ellipsoid(0, 1.5, 0, 12.2, 2.2, 12.2, shadowDark, 'stone');
    box(-8, 0, -8, 8, 2, 8, shadowDark, 'stone');
    // Helical rising shadow tendrils twisting upward into the underside of body_orb!
    for (let strandIdx = 0; strandIdx < 3; strandIdx += 1) {
      const baseAngle = (strandIdx * Math.PI * 2) / 3;
      const pts = [];
      for (let i = 0; i <= 5; i += 1) {
        const t = i / 5;
        const a = baseAngle + t * 2.5;
        const rad = (1 - t) * 7.8 + 1.4;
        pts.push([Math.cos(a) * rad, 1.5 + t * 20.5, Math.sin(a) * rad, 2.8 - t * 0.8, 2.6 - t * 0.6, 2.8 - t * 0.8]);
      }
      sweep(pts, (x, y, z) => ((Math.floor(y) + strandIdx) % 3 === 0 ? shadowMid(x, y, z) : shadowDark(x, y, z)), 'stone');
    }
    // Glowing violet-gold astral rune vortex coil running brightly up the twisted shadow spine
    const glowPts = [];
    for (let i = 0; i <= 7; i += 1) {
      const t = i / 7;
      const a = t * 4.2;
      glowPts.push([Math.cos(a) * (4.4 * (1 - t * 0.45)), 2.2 + t * 19, Math.sin(a) * (4.4 * (1 - t * 0.45)), 1.35, 1.35, 1.35]);
    }
    sweep(glowPts, (_x, y) => (y >= 16 ? 0xffdd66 : y >= 9 ? 0xc874ff : 0x8a3dff), 'emissive_rune');
    // Core tether neck rising straight into the belly of body_orb
    sweep(
      [
        [0, 2, 0, 4.2, 3.0, 4.2],
        [0, 14, 0, 3.4, 3.4, 3.4],
        [0, 23, 0, 4.0, 3.0, 4.0],
      ],
      shadowMid,
      'stone'
    );
  }, 'stone');

  // 2. BODY ORB ([0, 34, 0]) - Huge royal-plum ocular sphere, menacing violet-gold central eye & upper fangs!
  part('body_orb', 'root_stalk', [0, 34, 0], [-18, 19, -17], [18, 50, 18], ({ ellipsoid, box, cone, clearBox, point }) => {
    // Primary armored plum-violet ocular sphere (slightly tall-wide imposing silhouette)
    ellipsoid(0, 34.5, 0, 14.5, 13.8, 13.5, orbHideColor, 'scale');

    // Heavy curved chitinous brow armor ridge hugging spherical curvature
    ellipsoid(0, 42.6, 5.2, 8.8, 3.2, 6.2, orbDeep, 'scale');
    for (const s of [-1, 1]) {
      // Swept brow carapace horns curling back across temples
      cone(s * 8, 43, 5, s * 15, 47, -2, 2.8, 0.9, orbLight, 'scale');
      cone(s * 11, 34, -4, s * 17, 36, -10, 2.6, 0.9, orbDeep, 'scale');
    }

    // Carve gaping front eye socket housing the massive glossy sclera & glowing violet-gold iris!
    clearBox(-7, 30, 8, 7, 42, 16);
    // Glossy ivory sclera dome recessed slightly behind curved eyelids (`glaze`)
    ellipsoid(0, 36.2, 10.2, 7.2, 6.2, 4.6, (x, y, z) => {
      const dist = Math.hypot(x, y - 36.2);
      if (dist >= 6.0 && (Math.abs(x + y) % 3 === 0)) return scleraVein(x, y, z);
      return scleraWhite(x, y, z);
    }, 'glaze');
    // Massive glowing violet-gold central iris & compact vertical pupil (`emissive_rune`, 3 vox deep!)
    for (let y = 31; y <= 41; y += 1) {
      for (let x = -5; x <= 5; x += 1) {
        const d = Math.hypot(x, (y - 36.5) * 1.1);
        if (d <= 5.5) {
          for (let z = 13; z <= 15; z += 1) {
            point(x, y, z, mainEyeIrisHex(x, y), 'eye_luminous');
          }
        }
      }
    }

    // Sculpted curved upper & lower scaly eyelids hugging the spherical orb cleanly
    ellipsoid(0, 41.8, 10.8, 7.6, 1.8, 3.2, orbDeep, 'scale');
    ellipsoid(0, 30.8, 11.2, 7.0, 1.4, 2.8, orbMid, 'scale');

    // Carve recessed dark toothy maw opening on lower front hemisphere
    clearBox(-8, 22, 8, 8, 28, 16);
    box(-8, 23, 7, 8, 28, 9, gumGloss, 'glaze');
    // Wicked hanging upper ivory fangs (`glaze`) along the upper mouth arc!
    const upperFangs = [
      [-6.5, 28.5, 11.5, -6.5, 23.5, 12.8, 1.3],
      [-3.5, 28.5, 12.5, -3.5, 24.5, 13.5, 1.1],
      [0, 28.5, 13.0, 0, 25.0, 13.8, 1.0],
      [3.5, 28.5, 12.5, 3.5, 24.5, 13.5, 1.1],
      [6.5, 28.5, 11.5, 6.5, 23.5, 12.8, 1.3],
    ];
    for (const [bx, by, bz, tx, ty, tz, rb] of upperFangs) {
      cone(bx, by, bz, tx, ty, tz, rb, 0.4, fangIvory, 'glaze');
    }
  }, 'scale');

  // 3. JAW MAW ([0, 23, 6]) - Glossy dark plum snarling lower jaw bristling with hooked lower fangs (`glaze`)
  part('jaw_maw', 'body_orb', [0, 23, 6], [-10, 19, 4], [10, 28, 16], ({ box, cone, ellipsoid }) => {
    ellipsoid(0, 22.0, 9.2, 8.6, 2.6, 4.8, gumGloss, 'glaze');
    box(-7, 21.5, 6.5, 7, 23.5, 11.5, gumGloss, 'glaze');
    const lowerFangs = [
      [-5.5, 23, 12, -5.5, 27.5, 13.0, 1.2],
      [-2.5, 23, 12.8, -2.5, 26.8, 13.6, 1.0],
      [2.5, 23, 12.8, 2.5, 26.8, 13.6, 1.0],
      [5.5, 23, 12, 5.5, 27.5, 13.0, 1.2],
    ];
    for (const [bx, by, bz, tx, ty, tz, rb] of lowerFangs) {
      cone(bx, by, bz, tx, ty, tz, rb, 0.4, fangIvory, 'glaze');
    }
  }, 'glaze');

  // 4. SIX SWAYING EYE-TIPPED TENDRILS in 3 dramatic spatial tiers!
  //    Each ends in a cupped armored plum socket holding a vivid jewel-glowing eye orb!
  const stalks = [
    // Front pair: wide-set menacing twin viper eyes clearing the central orb brow cleanly
    {
      name: 'stalk_fl',
      pts: [
        [-9, 43, 6, 2.4, 2.4, 2.4],
        [-17, 50, 11, 2.0, 2.0, 2.0],
        [-19, 51, 18, 1.8, 1.8, 1.8],
        [-18, 49, 22, 2.3, 2.3, 2.3],
      ],
      coreHex: 0x3dffb4, // Acid emerald eye
      rimHex: 0x0ea66f,
    },
    {
      name: 'stalk_fr',
      pts: [
        [9, 43, 6, 2.4, 2.4, 2.4],
        [17, 50, 11, 2.0, 2.0, 2.0],
        [19, 51, 18, 1.8, 1.8, 1.8],
        [18, 49, 22, 2.3, 2.3, 2.3],
      ],
      coreHex: 0x4ae4ff, // Frost cyan eye
      rimHex: 0x1680d1,
    },
    // Middle pair: flaring wide laterally to hit full ~1.45m silhouette width!
    {
      name: 'stalk_ml',
      pts: [
        [-12, 36, 0, 2.5, 2.5, 2.5],
        [-22, 41, 1, 2.0, 2.0, 2.0],
        [-26, 44, 5, 1.9, 1.9, 1.9],
        [-25, 42, 10, 2.3, 2.3, 2.3],
      ],
      coreHex: 0xffb830, // Burning amber eye
      rimHex: 0xd9580e,
    },
    {
      name: 'stalk_mr',
      pts: [
        [12, 36, 0, 2.5, 2.5, 2.5],
        [22, 41, 1, 2.0, 2.0, 2.0],
        [26, 44, 5, 1.9, 1.9, 1.9],
        [25, 42, 10, 2.3, 2.3, 2.3],
      ],
      coreHex: 0xff4c5e, // Crimson ray eye
      rimHex: 0xa81330,
    },
    // Back crown pair: soaring tall above the skull to ~1.65m height!
    {
      name: 'stalk_bl',
      pts: [
        [-6, 45, -5, 2.6, 2.6, 2.6],
        [-13, 56, -9, 2.1, 2.1, 2.1],
        [-16, 62, -2, 1.9, 1.9, 1.9],
        [-14, 62, 5, 2.5, 2.5, 2.5],
      ],
      coreHex: 0xffe459, // Solar gold eye
      rimHex: 0xd99016,
    },
    {
      name: 'stalk_br',
      pts: [
        [6, 45, -5, 2.6, 2.6, 2.6],
        [13, 56, -9, 2.1, 2.1, 2.1],
        [16, 62, -2, 1.9, 1.9, 1.9],
        [14, 62, 5, 2.5, 2.5, 2.5],
      ],
      coreHex: 0xf06eff, // Astral magenta eye
      rimHex: 0x8e21d9,
    },
  ];

  for (const st of stalks) {
    const p0 = st.pts[0];
    const pTip = st.pts[st.pts.length - 1];
    let loX = Infinity, loY = Infinity, loZ = Infinity;
    let hiX = -Infinity, hiY = -Infinity, hiZ = -Infinity;
    for (const [px, py, pz, pr] of st.pts) {
      loX = Math.min(loX, Math.floor(px - pr - 3));
      loY = Math.min(loY, Math.floor(py - pr - 3));
      loZ = Math.min(loZ, Math.floor(pz - pr - 3));
      hiX = Math.max(hiX, Math.ceil(px + pr + 3));
      hiY = Math.max(hiY, Math.ceil(py + pr + 3));
      hiZ = Math.max(hiZ, Math.ceil(pz + pr + 3));
    }
    part(
      st.name,
      'body_orb',
      [Math.round(p0[0]), Math.round(p0[1]), Math.round(p0[2])],
      [loX, loY, loZ],
      [hiX, hiY, hiZ],
      ({ sweep, ellipsoid }) => {
        // Segmented plum-violet ribbed eyestalk tendril
        sweep(
          st.pts,
          (x, y, z) => (Math.floor(x + y + z) % 4 === 0 ? orbDeep(x, y, z) : orbLight(x, y, z)),
          'scale'
        );
        // Bulbous protective armored eye-cup around tip
        ellipsoid(pTip[0], pTip[1], pTip[2] - 0.6, 3.0, 3.0, 2.8, orbMid, 'scale');
        // Vivid glowing alien eye-orb facing forward (+Z) out of the armored cup!
        const tipFn = smallEyeTipHex(st.coreHex, st.rimHex);
        ellipsoid(
          pTip[0],
          pTip[1],
          pTip[2] + 1.1,
          2.6,
          2.6,
          2.2,
          (x, y, z) => tipFn(x, y, z, pTip[0], pTip[1], pTip[2] + 1.1),
          'eye_luminous'
        );
      },
      'scale'
    );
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
    rigCategory: 'slime_elemental',
    voxelSize: VOXEL_SIZE_METERS,
    combatStats: {
      level: 9,
      maxHp: 148,
      ac: 16,
      speed: 6.5,
      abilities: { STR: 10, DEX: 14, CON: 18, INT: 17, WIS: 16, CHA: 15 },
      actions: ['central_antimagic_gaze', 'eyestalk_ray_volley', 'fang_maw_bite'],
      xpReward: 1650,
    },
    buildRigFn() {
      return buildFloatingEyeObserverVisual();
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
  tags: Object.freeze(['fauna', 'creature', 'monster', 'dungeon', 'underdark', 'ocular', 'observer', BIOME_ID]),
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
    declaredPrimitives: 9,
    maxVertices: 10000,
    declaredVertices: 7800,
    maxDrawCalls: 4,
    declaredDrawCalls: 4,
    sharedMaterialKeys: Object.freeze(['stone', 'scale', 'glaze', 'emissive_rune', 'eye_luminous']),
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
    azimuthDeg: 28,
    elevationDeg: 14,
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
      stature: 1.675,
      shoulderWidth: 1.45,
      bodyLength: 1.2,
      footPlaneY: 0,
    }),
    sockets: SOCKETS,
    colliders: COLLIDERS,
    animateStates: AVAILABLE_ACTIONS,
    motionFit: MOTION_FIT,
    eyeProfile: EYE_PROFILE,
    intelligenceTier: 'High',
    tier: 3,
  }),
  get polymorphicInstance() {
    return createPolymorphicInstance();
  },
  createInstance: createPolymorphicInstance,
  buildVisual: buildFloatingEyeObserverVisual,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
