/**
 * @file src/content/packs/fauna/undead_and_necropolis_legion/crt_sunken_bell_drowned_revenant.js
 * High-tier Sunken Bell undead knight revenant for `coastal_saltmarsh_harbor`
 * and `sunken_bell_order`:
 *   Sunken Bell Drowned Revenant (~2.05m tall).
 *
 * Sculptural anatomy:
 * - Articulated heavy drowned knight (`biped`) at 0.025m voxel pitch clad in
 *   riveted verdigris-patinated bronze diving-bell plate armor (`brass`) etched
 *   with oxidized sea-teal crust and barnacle highlights.
 * - Cracked domed bronze diving-bell greathelm crowned with a top bell-loop
 *   finial, diagonal fracture seam, riveted neck flange, and blazing pale-jade
 *   visor eyes (`emissive_rune`, 3x2x3 flush forward for symmetric LOD1 survival).
 * - Massive flanged bell-shaped pauldrons draped with trailing wet emerald
 *   sea-kelp fronds (`foliage`) and a sodden tattered deep slate-teal shoulder
 *   mantle (`fabric`) cascading down the dorsal armor.
 * - Right gauntleted hand wielding a cracked bronze sunken-bell toll mace
 *   glowing pale-jade within its hollow chamber (`brass` + `emissive_rune`).
 * - Weighted riveted bronze diving boots (`y = 0..2` at LOD0 and LOD1).
 * - Pure JS (zero `three` imports), canonical non-matte semantic materials only,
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

export const ASSET_ID = 'crt_sunken_bell_drowned_revenant';
export const BIOME_ID = 'coastal_saltmarsh_harbor';
const ASSET_NAME_ZH = '沉钟溺亡重铠怨灵';
const ASSET_NAME_EN = 'Sunken Bell Drowned Revenant';
const ASSET_LORE_ZH =
  '沉钟教团没入盐沼黑潮后的重甲溺亡骑士，浑身覆满铜绿斑驳的古青铜钟铠与湿冷海带，裂纹穹顶头盔的窄缝后亮起惨绿幽光，右手紧握回荡着溺水钟鸣的裂钟权杖。';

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
  return (name, parent, pivot, lo, hi, drawFn, defaultMat = 'brass') => {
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

      drawFn({ g, point, box, clearBox, ellipsoid, sweep });
      g.pruneFloatingVoxels({ policy: 'largest_component' });
    });
  };
}

// Verdigris patinated antique bronze, tarnished dark bronze, chalk barnacle flecks, wet sea-kelp & sodden slate-teal mantle
const bronzeDark = paint('metal', 0x4b4232, { variance: 0.06 });
const bronzeMid = paint('metal', 0x806a41, { variance: 0.07 });
const bronzeTrim = paint('metal', 0xb39458, { variance: 0.05 });
const verdigrisLight = paint('metal', 0x5da89a, { variance: 0.07 });
const verdigrisDeep = paint('metal', 0x2f6b64, { variance: 0.07 });
const barnacleChalk = 0xc9c6b4;

const kelpDark = paint('plaster', 0x1d402f, { variance: 0.07 });
const kelpBright = paint('plaster', 0x356e4c, { variance: 0.07 });

const mantleSlate = paint('silk', 0x1c343d, { variance: 0.07 });
const mantleEdge = paint('silk', 0x315259, { variance: 0.06 });

const ironCorroded = paint('metal', 0x343a3d, { variance: 0.06 });

function verdigrisArmor(x, y, z) {
  const wave = Math.sin(y * 0.28 + Math.atan2(z, x) * 2.5) + Math.cos(x * 0.35 - z * 0.25);
  if (wave > 0.78 && y <= 76) return verdigrisLight(x, y, z);
  if (wave > 0.25) return verdigrisDeep(x, y, z);
  if (wave < -0.95 && y % 5 === 0) return barnacleChalk;
  if (y >= 62 || Math.abs(x) >= 14) return bronzeTrim(x, y, z);
  if (y <= 14) return bronzeDark(x, y, z);
  return bronzeMid(x, y, z);
}

function kelpTone(x, y, z) {
  const wave = Math.sin(y * 0.45 + x * 0.4 + z * 0.3);
  return wave > 0.15 ? kelpBright(x, y, z) : kelpDark(x, y, z);
}

function jadeVisorColor(x, y) {
  const ax = Math.abs(x);
  if (y === 72 && ax === 4) return 0xe8fff5;
  if (y === 72 || ax === 4) return 0x6ef7c8;
  return 0x22b88e;
}

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'undead_drowned_knight',
  archetype: 'armored_biped',
  intelligenceTier: 'Medium',
  dignityTier: 'Sentinel',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'GlowingCore',
  nocturnalDilate: true,
  nightGlow: 0.94,
  moodTint: Object.freeze([0.4, 0.96, 0.78]),
});
export const eyeProfile = EYE_PROFILE;

export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.125, 0.125, 0.175]),
      max: Object.freeze([-0.05, 0.175, 0.25]),
    }),
    center: Object.freeze([-0.0875, 0.15, 0.2125]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: VOXEL_SIZE_METERS,
    pupilShape: 'GlowingCore',
    irisHex: '#6ef7c8',
    eyelidHex: '#4b4232',
    nocturnal: true,
    lod0Style: 'option2_flush_rpg',
    lod1Style: 'option1_micro_iris',
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.05, 0.125, 0.175]),
      max: Object.freeze([0.125, 0.175, 0.25]),
    }),
    center: Object.freeze([0.0875, 0.15, 0.2125]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: VOXEL_SIZE_METERS,
    pupilShape: 'GlowingCore',
    irisHex: '#6ef7c8',
    eyelidHex: '#4b4232',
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
      lashHex: '#1c2422',
      eyelidHex: '#4b4232',
    },
    mouth: {
      bone: 'head',
      lipHex: '#4b4232',
      backingHex: '#161b1c',
    },
    overlays: {
      eyeGlow01: 0.94,
      eyeGlowHex: '#6ef7c8',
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
  emergentActions: Object.freeze(['guard']),
  idle: 'guard',
  strideHz: 0.72,
  sway: 0.065,
  lateral: 0.028,
  counter: 0.12,
  crestLag: 0.2,
  breathHz: 0.3,
  breath: 0.01,
  curiosity: 0.1,
  windup: 0.5,
  strike: 0.22,
  recovery: 0.52,
});

const UP_AXIS = Object.freeze([0, 1, 0]);
const FWD_AXIS = Object.freeze([0, 0, 1]);

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'humanoid',
  contacts: Object.freeze([
    Object.freeze({ id: 'L', chain: Object.freeze(['leg_L_upper', 'leg_L_lower']), at: Object.freeze([0, -0.475, 0.05]), up: UP_AXIS, forward: FWD_AXIS }),
    Object.freeze({ id: 'R', chain: Object.freeze(['leg_R_upper', 'leg_R_lower']), at: Object.freeze([0, -0.475, 0.05]), up: UP_AXIS, forward: FWD_AXIS }),
  ]),
  anchors: Object.freeze([
    Object.freeze({ id: 'muzzle', bone: 'head', at: Object.freeze([0, 0.08, 0.26]), up: UP_AXIS, forward: FWD_AXIS }),
    Object.freeze({ id: 'back', bone: 'torso', at: Object.freeze([0, 0.35, -0.32]), up: UP_AXIS, forward: FWD_AXIS }),
    Object.freeze({ id: 'seat', bone: 'pelvis', at: Object.freeze([0, -0.05, -0.08]), up: UP_AXIS, forward: FWD_AXIS }),
  ]),
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    key: 'sunken_bell_drowned_knight',
    look: Object.freeze({
      familyId: 'sunken_bell_drowned_revenant',
      rank: 'elite',
      form: 'verdigris_diving_helm',
      regional: BIOME_ID,
    }),
    structuralSummary:
      'Verdigris bronze armored knight revenant with cracked domed diving-bell helm, blazing pale-jade visor eyes, wet sea-kelp drapery, sodden tattered shoulder mantle, and glowing sunken-bell toll mace.',
  }),
]);

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.6375, y: 0, z: -0.5125 }),
  max: Object.freeze({ x: 0.6375, y: 2.075, z: 0.5125 }),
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
    tag: 'drowned_revenant_hitbox',
    bounds: DEFAULT_BOUNDS,
  }),
]);

const SOCKETS = Object.freeze([
  Object.freeze({ id: 'socket_toll_mace', bone: 'arm_R_lower', offset: Object.freeze({ x: 0.05, y: -0.1, z: 0.45 }) }),
  Object.freeze({ id: 'socket_helm_bell', bone: 'head', offset: Object.freeze({ x: 0, y: 0.4, z: 0 }) }),
  Object.freeze({ id: 'socket_mantle', bone: 'torso', offset: Object.freeze({ x: 0, y: 0.25, z: -0.35 }) }),
]);

// Draw calls: pelvis(2: brass,fabric) + torso(3: brass,fabric,foliage) + neck(1: iron)
//   + head(2: brass,emissive_rune) + arm_L_upper(2: brass,foliage) + arm_R_upper(1: brass)
//   + arm_L_lower(1: brass) + arm_R_lower(2: brass,emissive_rune)
//   + leg_L_upper(1) + leg_R_upper(1) + leg_L_lower(1) + leg_R_lower(1) = 18 <= 18
export function buildSunkenBellDrownedRevenantVisual(ctx = {}) {
  const r = rig(ASSET_ID, VOXEL_SIZE_METERS, 'biped', ctx, {
    lodStep: 2,
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
    limits: {
      torso: { rx: [-0.18, 0.22], ry: [-0.22, 0.22], rz: [-0.12, 0.12], bend: 0.26 },
      neck: { rx: [-0.24, 0.28], ry: [-0.3, 0.3], rz: [-0.15, 0.15], bend: 0.34 },
      head: { rx: [-0.26, 0.3], ry: [-0.38, 0.38], rz: [-0.18, 0.18], bend: 0.42 },
      arm_L_upper: { rx: [-0.95, 0.6], ry: [-0.35, 0.35], rz: [-0.45, 0.35] },
      arm_R_upper: { rx: [-1.05, 0.65], ry: [-0.35, 0.35], rz: [-0.35, 0.45] },
      arm_L_lower: { rx: [-0.9, 0.15], ry: [-0.22, 0.22], rz: [-0.2, 0.2] },
      arm_R_lower: { rx: [-0.9, 0.15], ry: [-0.22, 0.22], rz: [-0.2, 0.2] },
    },
    solve(n, t, clip) {
      if (clip === 'roar' || clip === 'special') {
        if (n.name === 'arm_R_upper') n.rotation.x -= 0.72;
        if (n.name === 'head') n.rotation.x -= 0.15;
      } else if (clip === 'attack') {
        const swing = Math.max(0, Math.sin(t * 4.5));
        if (n.name === 'arm_R_upper') n.rotation.x -= 0.9 * swing;
        if (n.name === 'arm_R_lower') n.rotation.x -= 0.28;
      }
    },
  });

  const part = makeWorldSculptor(r.bone);

  // 1. PELVIS ([0, 36, 0]) - Verdigris bronze fauld tassets & sodden hanging waist tabard
  part('pelvis', 'root', [0, 36, 0], [-14, 19, -11], [14, 42, 11], ({ ellipsoid, box }) => {
    ellipsoid(0, 36.5, 0, 10.2, 5.2, 7.6, verdigrisArmor, 'brass');
    // Flared riveted tasset skirt plates
    for (const s of [-1, 1]) {
      box(s * 6, 26, -6, s * 11, 36, 6, verdigrisArmor, 'brass');
    }
    // Raised bronze bell-belt buckle
    box(-4, 35, 6, 4, 39, 9, bronzeTrim, 'brass');
    // Sodden tattered front/back waist tabard (`fabric`)
    for (let x = -5; x <= 5; x += 1) {
      const yBot = 20 + Math.abs(x) % 3 + (Math.abs(x) === 2 ? 3 : 0);
      box(x, yBot, 6, x, 35, 8, (cx, cy) => (cy <= yBot + 2 ? mantleEdge(cx, cy, 7) : mantleSlate(cx, cy, 7)), 'fabric');
      box(x, yBot + 2, -8, x, 35, -6, (cx, cy) => (cy <= yBot + 4 ? mantleEdge(cx, cy, -7) : mantleSlate(cx, cy, -7)), 'fabric');
    }
  }, 'brass');

  // 2. TORSO ([0, 42, 0]) - Barrel-chested verdigris bronze diving-bell cuirass, raised bell sigil,
  //    sodden tattered shoulder mantle & wet hanging emerald sea-kelp ribbons
  part('torso', 'pelvis', [0, 42, 0], [-20, 18, -19], [20, 66, 15], ({ sweep, ellipsoid, box }) => {
    sweep(
      [
        [0, 41.0, 0, 9.6, 6.2, 7.4],
        [0, 49.5, 0.5, 12.2, 7.5, 9.0],
        [0, 57.5, 0.5, 13.8, 7.2, 9.6],
        [0, 62.5, 0, 11.2, 4.8, 8.2],
      ],
      verdigrisArmor,
      'brass'
    );
    // Heavy riveted sunken-bell gorget breastplate rim
    ellipsoid(0, 61.5, 1.5, 12.0, 3.2, 9.5, bronzeTrim, 'brass');
    // Raised sunken-bell emblem across chest center
    box(-4, 52, 8.5, 4, 57, 11, bronzeTrim, 'brass');
    box(-6, 50, 8.5, 6, 52, 11, bronzeTrim, 'brass');
    box(-1, 48, 8.5, 1, 50, 11, bronzeDark, 'brass');

    // Sodden tattered shoulder mantle (`fabric`) draped organically across shoulders & flowing down back
    for (let x = -14; x <= 14; x += 1) {
      const shoulderArc = Math.round(62 - Math.abs(x) * 0.16);
      const tatter = (Math.abs(x) % 5 === 0 ? -4 : Math.abs(x) % 3 === 0 ? 3 : 0);
      const yBot = Math.max(19, 23 + Math.round(Math.abs(x) * 0.35) + tatter);
      // Curved shoulder wrap tucking over collar rim
      box(x, 59, -6, x, shoulderArc + 1, 3, (cx, cy, cz) => {
        return Math.abs(cx) >= 12 || cy === shoulderArc + 1 ? mantleEdge(cx, cy, cz) : mantleSlate(cx, cy, cz);
      }, 'fabric');
      // Billowing layered cape cascading with subtle S-ripple & flared ragged swallowtail hem
      for (let y = yBot; y <= shoulderArc; y += 1) {
        const dropFrac = (shoulderArc - y) / 42;
        const flareW = Math.round(13 + dropFrac * 4.5);
        if (Math.abs(x) > flareW) continue;
        const backZ = Math.round(-8.5 - dropFrac * 5.8 - Math.sin(dropFrac * Math.PI) * 1.4 - Math.sin(x * 0.38) * 1.2);
        const col = y <= yBot + 2 || Math.abs(x) >= flareW - 1 ? mantleEdge(x, y, backZ) : mantleSlate(x, y, backZ);
        box(x, y, backZ - 1, x, y, backZ + 2, col, 'fabric');
      }
    }
    // Bridge back of torso solid into mantle so zero gap opens on side/back views
    box(-10, 44, -10, 10, 61, -6, mantleSlate, 'fabric');

    // Wet draped emerald SEA-KELP ribbons (`foliage`) clinging diagonally across chest & rear mantle
    const kelpStrands = [
      [[-10, 61, 8.0], [-7, 53, 10.5], [-4, 46, 10.8], [-5, 38, 10.0]],
      [[9, 60, 7.5], [11, 51, 9.8], [9, 43, 9.2]],
      [[-4, 60, -10.5], [-6, 48, -13.0], [-4, 34, -14.5]],
      [[6, 59, -10.2], [8, 46, -13.5], [7, 30, -15.2]],
    ];
    for (const pts of kelpStrands) {
      sweep(
        pts.map((p, i) => [p[0], p[1], p[2], i === pts.length - 1 ? 1.1 : 1.7, 1.5, 1.3]),
        kelpTone,
        'foliage'
      );
    }
    // Crown kelp clusters around collar seam
    ellipsoid(-8, 62.5, 6.0, 3.6, 2.0, 3.0, kelpTone, 'foliage');
    ellipsoid(9, 61.5, -5.0, 3.2, 2.2, 3.2, kelpTone, 'foliage');
  }, 'brass');

  // 3. NECK ([0, 62, 1]) - Corroded iron riveted diving collar / chainmail neck seal
  part('neck', 'torso', [0, 62, 1], [-9, 59, -7], [9, 67, 9], ({ ellipsoid }) => {
    ellipsoid(0, 63.0, 1.0, 6.8, 3.5, 6.8, ironCorroded, 'iron');
  }, 'iron');

  // 4. HEAD ([0, 66, 2]) - Rounded cracked domed bronze diving-bell greathelm + bell finial loop +
  //    flush recessed curved visor slit with blazing pale-jade 3x2x3 eyes!
  part('head', 'neck', [0, 66, 2], [-10, 63, -8], [10, 83, 12], ({ ellipsoid, box, clearBox, point, sweep }) => {
    // Flanged riveted bronze collar brim
    ellipsoid(0, 65.8, 1.8, 8.6, 2.2, 8.6, bronzeTrim, 'brass');
    // Broad rounded cast-bronze diving-bell greathelm dome (smoother classic bell curvature!)
    ellipsoid(0, 72.5, 1.8, 8.2, 8.0, 8.2, verdigrisArmor, 'brass');
    ellipsoid(0, 76.2, 1.8, 6.2, 4.4, 6.2, bronzeMid, 'brass');
    // Top riveted cast-bronze bell shackle boss crowning helmet at y = 82
    ellipsoid(0, 80.5, 1.8, 2.8, 1.6, 2.8, bronzeTrim, 'brass');
    box(-1, 81, 0.5, 1, 82, 3, bronzeDark, 'brass');
    // Pronounced jagged diagonal fracture crack etched down upper-right dome forehead
    sweep(
      [
        [1.2, 79.2, 6.2, 1.1, 1.1, 1.6],
        [3.6, 76.6, 7.6, 1.1, 1.1, 1.6],
        [5.2, 74.2, 7.8, 1.1, 1.1, 1.5],
        [4.2, 71.8, 8.0, 0.9, 0.9, 1.2],
      ],
      0x141b1a,
      'brass'
    );
    // Curved brow rim flush against bell dome contour (eliminates boxy protruding goggles!)
    sweep(
      [
        [-6.6, 73.6, 6.6, 1.3, 1.2, 1.3],
        [-3.0, 74.4, 8.6, 1.3, 1.2, 1.3],
        [0, 74.6, 9.2, 1.3, 1.2, 1.3],
        [3.0, 74.4, 8.6, 1.3, 1.2, 1.3],
        [6.6, 73.6, 6.6, 1.3, 1.2, 1.3],
      ],
      bronzeDark,
      'brass'
    );
    // Carve flush curved dark visor slot cavity right behind brow
    clearBox(-5.5, 70.5, 7.8, 5.5, 73.2, 11.0);
    // Dark shadow backing strictly behind emissive plane
    box(-6, 70, 6, 6, 74, 7, 0x131a1a, 'brass');
    // Vertical flush bell-helm divider grille bar leaving BOTH jade eyes crisp and unobstructed
    box(0, 69, 8.5, 0, 74, 9.8, bronzeTrim, 'brass');

    // Symmetric blazing PALE-JADE emissive visor eyes (3x2x3 flush forward for LOD1 survival!)
    for (const s of [-1, 1]) {
      const ex0 = s < 0 ? -5 : 3;
      const ex1 = s < 0 ? -3 : 5;
      for (let ey = 71; ey <= 72; ey += 1) {
        for (let ex = ex0; ex <= ex1; ex += 1) {
          for (let ez = 8; ez <= 10; ez += 1) {
            point(ex, ey, ez, jadeVisorColor(ex, ey), 'eye_luminous');
          }
        }
      }
    }
    // Lower flush riveted bronze chin bevel & breathing vents
    for (const bx of [-3, 0, 3]) {
      box(bx, 67, 8.2, bx, 68, 9.6, 0x1b2120, 'brass');
    }
  }, 'brass');

  // 5-6. ARMS UPPER - Massive flared verdigris BELL-SHAPED PAULDRONS (+ kelp ribbons on left!)
  for (const side of ['L', 'R']) {
    const s = side === 'L' ? -1 : 1;
    const x0 = Math.min(s * 9, s * 26);
    const x1 = Math.max(s * 9, s * 26);
    part(`arm_${side}_upper`, 'torso', [s * 15, 59, 1], [x0, 38, -8], [x1, 66, 10], ({ sweep, ellipsoid }) => {
      // Sculpted bell-profile pauldron curving down into flared bell rim
      ellipsoid(s * 16.5, 59.5, 1.0, 6.2, 5.2, 6.2, verdigrisArmor, 'brass');
      ellipsoid(s * 18.8, 56.2, 1.0, 6.8, 2.2, 6.8, bronzeTrim, 'brass');
      // Heavy armored rerebrace upper arm
      sweep(
        [
          [s * 16.0, 58.0, 1.0, 4.4, 4.4, 4.6],
          [s * 18.0, 50.0, 0.5, 4.0, 4.0, 4.2],
          [s * 19.0, 43.0, 0.5, 3.8, 3.8, 4.0],
        ],
        verdigrisArmor,
        'brass'
      );
      if (side === 'L') {
        // Hanging wet sea-kelp ribbons cascading off the left bell-pauldron rim (`foliage`)
        sweep(
          [
            [-19.5, 62.0, 2.5, 2.0, 1.8, 2.0],
            [-22.8, 55.5, 3.2, 1.8, 1.8, 1.8],
            [-23.5, 47.0, 2.8, 1.5, 1.6, 1.6],
            [-22.2, 40.5, 2.0, 1.2, 1.4, 1.3],
          ],
          kelpTone,
          'foliage'
        );
      }
    }, 'brass');
  }

  // 7. ARM L LOWER - Armored bronze vambrace & heavy gauntleted fist
  part('arm_L_lower', 'arm_L_upper', [-19, 43, 0.5], [-26, 20, -6], [-13, 46, 13], ({ sweep, ellipsoid }) => {
    sweep(
      [
        [-19.0, 43.0, 0.5, 3.8, 3.8, 4.0],
        [-20.0, 34.0, 4.5, 3.9, 3.8, 4.0],
        [-19.5, 26.5, 8.2, 4.2, 3.8, 4.4],
      ],
      verdigrisArmor,
      'brass'
    );
    ellipsoid(-19.5, 24.0, 9.2, 4.0, 3.4, 3.6, bronzeDark, 'brass');
  }, 'brass');

  // 8. ARM R LOWER - Gauntleted hand wielding a cracked bronze sunken-bell TOLL MACE glowing pale-jade!
  part('arm_R_lower', 'arm_R_upper', [19, 43, 0.5], [13, 18, -6], [26, 62, 25], ({ sweep, ellipsoid, box }) => {
    sweep(
      [
        [19.0, 43.0, 0.5, 3.8, 3.8, 4.0],
        [19.8, 34.0, 4.8, 3.9, 3.8, 4.0],
        [19.5, 27.5, 9.2, 4.1, 3.6, 4.2],
      ],
      verdigrisArmor,
      'brass'
    );
    // Heavy gauntleted fist gripping mace shaft
    ellipsoid(19.5, 27.5, 10.5, 3.8, 3.2, 3.6, bronzeDark, 'brass');
    // Heavy bronze toll-mace shaft rising forward-upward cleanly clear of torso & thigh
    sweep(
      [
        [19.5, 21.0, 8.5, 1.5, 1.5, 1.5],
        [19.5, 29.0, 11.2, 1.5, 1.5, 1.5],
        [19.5, 42.0, 15.6, 1.6, 1.6, 1.6],
        [19.5, 49.0, 17.8, 2.2, 2.2, 2.2],
      ],
      bronzeDark,
      'brass'
    );
    // Flared sunken-bell mace head housing a glowing pale-jade soul ember core
    ellipsoid(19.5, 52.5, 18.8, 4.8, 3.8, 4.8, verdigrisArmor, 'brass');
    ellipsoid(19.5, 55.5, 19.6, 3.2, 2.6, 3.2, bronzeTrim, 'brass');
    // Glowing pale-jade beacon windows ringing the sunken-bell chamber (strictly 6-connected!)
    box(16.0, 50.0, 16.0, 23.0, 52.5, 22.0, (x, y) => (y >= 52 ? 0xe8fff5 : 0x5ff7c4), 'emissive_rune');
    // Outer protective bronze bell-ribs & heavy lower rim flange
    ellipsoid(19.5, 49.2, 18.0, 5.2, 1.5, 5.2, bronzeTrim, 'brass');
    box(18.5, 49.0, 13.0, 20.5, 55.5, 14.5, bronzeDark, 'brass');
    box(18.5, 49.0, 22.2, 20.5, 55.5, 23.6, bronzeDark, 'brass');
  }, 'brass');

  // 9-12. HEAVY RIVETED DIVING-BELL LEGS & WEIGHTED BRONZE SABATON BOOTS (y = 0..2 grounded!)
  for (const side of ['L', 'R']) {
    const s = side === 'L' ? -1 : 1;
    const x0 = Math.min(s * 2, s * 15);
    const x1 = Math.max(s * 2, s * 15);
    part(`leg_${side}_upper`, 'pelvis', [s * 8, 35, 0], [x0, 16, -8], [x1, 39, 9], ({ sweep, ellipsoid }) => {
      sweep(
        [
          [s * 8.0, 35.5, 0, 5.0, 5.0, 5.2],
          [s * 8.5, 27.0, 1.0, 4.6, 4.6, 4.8],
          [s * 8.5, 19.0, 2.0, 4.4, 4.2, 4.6],
        ],
        verdigrisArmor,
        'brass'
      );
      // Raised riveted poleyn knee-guard bell flange
      ellipsoid(s * 8.5, 19.8, 5.0, 3.8, 3.2, 2.4, bronzeTrim, 'brass');
    }, 'brass');

    part(`leg_${side}_lower`, `leg_${side}_upper`, [s * 8.5, 19, 2], [x0 - 2, 0, -9], [x1 + 2, 22, 13], ({ sweep, ellipsoid, box }) => {
      sweep(
        [
          [s * 8.5, 19.0, 2.0, 4.2, 4.2, 4.4],
          [s * 8.8, 10.5, 0.2, 4.4, 4.4, 4.8],
          [s * 8.8, 4.2, 0.8, 4.8, 3.6, 5.8],
        ],
        verdigrisArmor,
        'brass'
      );
      // Rounded weighted cast-bronze diving-boot sole & riveted dark toe cap (y = 0..2 grounded!)
      box(s * 8.8 - 4.2, 0, -5.5, s * 8.8 + 4.2, 2, 7.5, bronzeDark, 'brass');
      ellipsoid(s * 8.8, 2.2, 6.2, 4.0, 2.8, 4.2, bronzeDark, 'brass');
      box(s * 8.8 - 3.0, 0, 6.0, s * 8.8 + 3.0, 2, 9.8, verdigrisDeep, 'brass');
    }, 'brass');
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
      maxHp: 136,
      ac: 18,
      speed: 7.0,
      abilities: { STR: 18, DEX: 8, CON: 18, INT: 9, WIS: 12, CHA: 10 },
      actions: ['toll_mace_slam', 'drowned_bell_dirge', 'kelp_entangle'],
      xpReward: 1200,
    },
    buildRigFn() {
      return buildSunkenBellDrownedRevenantVisual();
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
  subBiomes: Object.freeze([BIOME_ID, 'sunken_bell_order']),
  tier: 3,
  isApexBoss: false,
  tags: Object.freeze(['fauna', 'creature', 'undead', 'necropolis', 'revenant', 'drowned', 'knight', 'sunken_bell_order', BIOME_ID]),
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
    declaredPrimitives: 12,
    maxVertices: 8000,
    declaredVertices: 7400,
    maxDrawCalls: 4,
    declaredDrawCalls: 4,
    sharedMaterialKeys: Object.freeze(['brass', 'fabric', 'foliage', 'iron', 'emissive_rune', 'eye_luminous']),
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
      stature: 2.075,
      shoulderWidth: 1.275,
      bodyLength: 1.025,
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
  buildVisual: buildSunkenBellDrownedRevenantVisual,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
