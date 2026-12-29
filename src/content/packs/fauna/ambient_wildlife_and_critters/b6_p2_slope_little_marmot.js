/**
 * @file src/content/packs/fauna/ambient_wildlife_and_critters/b6_p2_slope_little_marmot.js
 * S5_PHASE2 Wave P2F22 Seat neon04:
 * `c10_amb_slope_little_marmot` (packId: `pack_c10_ambient_wildlife_and_critters`)
 * 草坡小土拨鼠 / Hillside Meadow Marmot.
 *
 * Creature V3.2 upgrades:
 * - Stout, chubby alpine marmot body lofted continuously (`axialProfile` + `sculptor` +
 *   `loftSocketPlug`) from short bushy dark-tipped tail (`tail_0`) through plump tawny-ochre
 *   pelvis and barrel torso, thick neck (`neck_0`), and expressive dark-capped head (`head`).
 * - Small rounded independent ears (`ear_L`, `ear_R`), puffy pale cheeks, and articulated
 *   whistling/nibbling jaw via `oralSculpt` (`oral: mouth.meta`, `mouth.upper`, `mouth.lower`,
 *   `mouth.condyle`) with rodent incisors.
 * - Four sturdy clawed plantigrade digging paws (`leg_{FL,FR,BL,BR}_upper -> lower -> paw_*`)
 *   strictly flush at `y = 0` on both LOD0 and LOD1, paired with `JointConstraints`
 *   (`jointLimits`) and `motionFit` (`preset: 'plantigrade'`, FL/FR/BL/BR contacts + `muzzle`).
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { ArticulatedCreatureSculptBase } from '../../../../registry/PolymorphicBaseClasses.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { MASTER, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { axialProfile,
  sculptor,
  loftSocketPlug, sweepTransportTube } from '../../../../core/creature_motion/AnatomyLoft.js';

// Wave-17C: smooth bilateral AnatomyLoft parallel-transport helper
function __w17cSweep(pointFn, nodes, color, mat) {
  const pts = nodes.map(([x, y, z, r]) => ({
    x, y, z, rx: r, ryTop: r * 1.03, ryBot: r * 0.98, p: 2.26,
  }));
  const shade = mat !== undefined ? () => ({ color, mat }) : (typeof color === 'function' ? color : () => color);
  return sweepTransportTube(pointFn, pts, shade, { capStart: true, capEnd: true });
}

import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import { createDefaultHumanoidExpressionSpec } from '../../shared/FacialExpressionContract.js';

export const ASSET_ID = 'c10_amb_slope_little_marmot';
export const PACK_ID = 'pack_c10_ambient_wildlife_and_critters';
const VOXEL_SIZE_M = 0.009; // 9mm per voxel (~0.30m tall, ~0.58m long stout alpine marmot)

const evenLo = (v) => Math.floor(v / 2) * 2;

function resolveColor(c, x, y, z) {
  let out = c;
  while (typeof out === 'function') out = out(x, y, z);
  return out;
}

/* ============================================================================
 * 1. Alpine Marmot Palette (Tawny-Ochre Fur, Dark Cap, Cream Cheeks, Dark Paws)
 * ========================================================================== */

const PAL = Object.freeze({
  coatOchre: paint('fur', 0x9b7448),
  coatTawny: paint('fur', 0x846039),
  coatRust: paint('fur', 0xae7f4b),
  capDark: paint('fur', 0x3b2c20),
  capEspresso: paint('fur', 0x2a1f17),
  bellyCream: paint('fur', 0xdcc098),
  cheekBuff: paint('fur', 0xe5cca6),
  muzzlePale: paint('fur', 0xefe0c6),
  underCore: paint('fur', 0x735434),
  earInner: paint('fur', 0xb88b72),
  noseDark: 0x1d1511,
  eyeDark: 0x130e0b,
  eyeGlint: 0xf7f2e8,
  incisorIvory: paint('ashlar', 0xf3e8cb),
  throat: 0x522229,
  gum: 0x984f59,
  palate: 0xae616b,
  tongue: 0xc9737f,
  pawDark: paint('fur', 0x33261d),
  pawMid: paint('fur', 0x4b382a),
  clawDark: paint('ashlar', 0x1b1613),
});

/* ============================================================================
 * 2. Motion Profile, Joint Limits, Plantigrade Contact Fit & Action Contracts
 * ========================================================================== */

function createEyeSculptor(r) {
  let eyeG = null;
  let eyeLo = null;
  const origBone = r.bone.bind(r);
  const bone = (name, parent, pivot, dims, pivotInGrid, fn) => {
    if (!fn) return origBone(name, parent, pivot, dims, pivotInGrid);
    return origBone(name, parent, pivot, dims, pivotInGrid, (g) => {
      const prevG = eyeG;
      const prevLo = eyeLo;
      if (name === 'head' || name === 'jaw') {
        eyeG = g;
        eyeLo = [pivot[0] - pivotInGrid[0], pivot[1] - pivotInGrid[1], pivot[2] - pivotInGrid[2]];
      }
      fn(g);
      eyeG = prevG;
      eyeLo = prevLo;
    });
  };
  const part = sculptor({ bone });
  const eyeSet = (x, y, z, color, mat) => {
    if (!eyeG || !eyeLo) return;
    const xi = Math.round(x);
    const yi = Math.round(y);
    const zi = Math.round(z);
    const lx = xi - eyeLo[0];
    const ly = yi - eyeLo[1];
    const lz = zi - eyeLo[2];
    if (lx >= 0 && lx < eyeG.dimX && ly >= 0 && ly < eyeG.dimY && lz >= 0 && lz < eyeG.dimZ) {
      const c = typeof color === 'function' ? color(xi, yi, zi) : color;
      if (c != null) eyeG.set(lx, ly, lz, c, mat);
    }
  };
  const eyeBox = (x0, y0, z0, x1, y1, z1, colorOrFn, mat) => {
    const xa = Math.min(x0, x1), xb = Math.max(x0, x1);
    const ya = Math.min(y0, y1), yb = Math.max(y0, y1);
    const za = Math.min(z0, z1), zb = Math.max(z0, z1);
    for (let z = za; z <= zb; z++) {
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const c = typeof colorOrFn === 'function' ? colorOrFn(x, y, z) : colorOrFn;
          if (c != null) eyeSet(x, y, z, c, mat);
        }
      }
    }
  };
  const eyeClear = (x, y, z) => {
    if (!eyeG || !eyeLo) return;
    const lx = Math.round(x) - eyeLo[0];
    const ly = Math.round(y) - eyeLo[1];
    const lz = Math.round(z) - eyeLo[2];
    if (lx >= 0 && lx < eyeG.dimX && ly >= 0 && ly < eyeG.dimY && lz >= 0 && lz < eyeG.dimZ) {
      eyeG.clear(lx, ly, lz);
    }
  };
  return { part, eyeSet, eyeBox, eyeClear };
}

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: 0.3,
  nightGlow: 0.15,
  moodTint: 'natural_amber',
  nearLodMode: 'option_2',
  farLodMode: 'option_1',
  corneaMaterialId: 30,
  eyelidMaterialId: 31,
});
export const eyeProfile = EYE_PROFILE;

export const MARMOT_MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  anatomicalPreset: 'plantigrade',
  idle: 'guard',
  strideHz: 1.72,
  sway: 0.06,
  lateral: 0.018,
  counter: 0.06,
  tailLag: 0.62,
  crestLag: 0.21,
  curiosity: 0.43,
  breathHz: 0.88,
  breath: 0.012,
  windup: 0.22,
  strike: 0.16,
  recovery: 0.3,
  eyeProfile: EYE_PROFILE,
  intelligenceTier: 'Low',
  attackStyle: 'nimble_stab',
  emergentActions: Object.freeze(['paw_lick_groom', 'dust_bathe', 'sun_bask', 'doze', 'sleep', 'flee_panic']),
});

export const MARMOT_AVAILABLE_ACTIONS = Object.freeze([
  'prowl',
  'backstep',
  'graze',
  'roar',
  'attack_bite',
  'attack_pounce',
  'attack_stomp',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

export const MARMOT_JOINT_LIMITS = Object.freeze({
  torso: jointLimits('torso', false, { rx: [-0.24, 0.28], ry: [-0.22, 0.22], rz: [-0.16, 0.16] }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.42, 0.48], ry: [-0.55, 0.55], rz: [-0.24, 0.24] }),
  head: jointLimits('head', false, { rx: [-0.45, 0.45], ry: [-0.62, 0.62], rz: [-0.26, 0.26] }),
  ear_L: jointLimits('ear_L', false, { rx: [-0.25, 0.25], ry: [-0.22, 0.22], rz: [-0.25, 0.25] }),
  ear_R: jointLimits('ear_R', false, { rx: [-0.25, 0.25], ry: [-0.22, 0.22], rz: [-0.25, 0.25] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.42, 0.45], ry: [-0.36, 0.36], rz: [-0.2, 0.2] }),
  leg_FL_lower: Object.freeze({ rx: Object.freeze([-1.25, 0]), ry: Object.freeze([-0.16, 0.16]), rz: Object.freeze([-0.16, 0.16]) }),
  leg_FR_lower: Object.freeze({ rx: Object.freeze([-1.25, 0]), ry: Object.freeze([-0.16, 0.16]), rz: Object.freeze([-0.16, 0.16]) }),
  leg_BL_lower: Object.freeze({ rx: Object.freeze([-1.25, 0]), ry: Object.freeze([-0.16, 0.16]), rz: Object.freeze([-0.16, 0.16]) }),
  leg_BR_lower: Object.freeze({ rx: Object.freeze([-1.25, 0]), ry: Object.freeze([-0.16, 0.16]), rz: Object.freeze([-0.16, 0.16]) }),
});

// Stout chubby alpine marmot axial profile [z, centreY, rx, ry] from short stubby bushy tail (-26) to blunt rounded rodent muzzle (+29)
const MARMOT_SECTIONS = axialProfile([
  [-26, 12.2, 2.8, 2.4],
  [-23, 12.8, 4.0, 3.5],
  [-19, 13.4, 4.6, 4.0],
  [-16, 14.0, 7.2, 6.4],
  [-10, 15.2, 10.6, 9.4],
  [-3, 16.0, 11.4, 10.0],
  [4, 17.0, 10.6, 9.4],
  [10, 18.8, 8.8, 8.0],
  [14, 21.4, 7.4, 6.8],
  [18, 23.6, 7.2, 6.4],
  [22, 23.8, 6.8, 5.8],
  [25, 23.0, 5.2, 4.4],
  [28, 22.4, 3.6, 3.2],
  [29, 22.2, 2.6, 2.4],
]);

const FIT_FRAME = Object.freeze({
  up: Object.freeze([0, 1, 0]),
  forward: Object.freeze([0, 0, 1]),
});

export const MARMOT_MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'plantigrade',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'paw_FL']),
      at: Object.freeze([0, -4 * VOXEL_SIZE_M, 0.018]),
      ...FIT_FRAME,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'paw_FR']),
      at: Object.freeze([0, -4 * VOXEL_SIZE_M, 0.018]),
      ...FIT_FRAME,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'paw_BL']),
      at: Object.freeze([0, -4 * VOXEL_SIZE_M, 0.018]),
      ...FIT_FRAME,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'paw_BR']),
      at: Object.freeze([0, -4 * VOXEL_SIZE_M, 0.018]),
      ...FIT_FRAME,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, -0.01, 0.11]),
      ...FIT_FRAME,
    }),
  ]),
});

/* ============================================================================
 * 3. Marmot Coat & Expressive Facial Shaders
 * ========================================================================== */

function shadeMarmotBody(x, y, z, v) {
  const ax = Math.abs(x);
  // Warm cream-buff underbelly
  if (v < -0.25 && ax <= 6) {
    return (Math.abs(x + z) % 5 === 0) ? PAL.cheekBuff : PAL.bellyCream;
  }
  // Darker grizzly dorsal saddle along spine
  if (v >= 0.45 && ax <= 5 && z >= -14 && z <= 10) {
    return (Math.abs(x + z) % 3 === 0) ? PAL.capDark : PAL.coatTawny;
  }
  // Warm tawny-ochre furry flanks with subtle rust mottling
  const hash = Math.abs(x * 3 + y * 5 + z * 7) % 7;
  if (hash === 0) return PAL.coatRust;
  if (hash === 1 || hash === 2) return PAL.coatTawny;
  return PAL.coatOchre;
}

function shadeMarmotHead(x, y, z) {
  const ax = Math.abs(x);
  // Small dark button nose at tip of blunt rodent muzzle
  if (z >= 28 && y >= 22 && y <= 23 && ax <= 1) return PAL.noseDark;
  // Pale buff bridge & whisker pads around blunt muzzle
  if (z >= 25 && y <= 24) return PAL.muzzlePale;
  // Expressive puffy cream-buff cheeks below eyes
  if (ax >= 4 && y >= 19 && y <= 24 && z >= 18 && z <= 25) {
    return PAL.cheekBuff;
  }
  // Darker espresso-brown cap on top of marmot head & forehead
  if (y >= 26 && z >= 14 && z <= 25 && ax <= 5) {
    return (z >= 20 && ax <= 3) ? PAL.capEspresso : PAL.capDark;
  }
  // Warm cream chin & throat
  if (y <= 19) return PAL.bellyCream;
  return (Math.abs(x + z) % 4 === 0) ? PAL.coatTawny : PAL.coatOchre;
}

function fillEllipsoid(point, cx, cy, cz, rx, ry, rz, colorOrFn) {
  const fn = typeof colorOrFn === 'function' ? colorOrFn : () => colorOrFn;
  for (let z = Math.floor(cz - rz); z <= Math.ceil(cz + rz); z++) {
    const dz = (z - cz) / rz;
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      const dy = (y - cy) / ry;
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const dx = (x - cx) / rx;
        if (dx * dx + dy * dy + dz * dz <= 1) {
          const c = fn(x, y, z);
          if (c != null) point(x, y, z, c);
        }
      }
    }
  }
}

/* ============================================================================
 * 4. Metadata, Bounds, Colliders, Budget & Icon Recipe
 * ========================================================================== */

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.14, y: 0.0, z: -0.25 }),
  max: Object.freeze({ x: 0.14, y: 0.29, z: 0.28 }),
});

const COLLIDERS = Object.freeze([
  Object.freeze({
    kind: 'capsule',
    name: 'marmot_body',
    center: Object.freeze({ x: 0, y: 0.14, z: 0.0 }),
    radius: 0.11,
    height: 0.44,
  }),
]);

const BUDGET = Object.freeze({
  maxVertices: 50000,
  maxTriangles: 28000,
  maxDrawCalls: 4,
  lodLevels: 2,
});

const ICON_RECIPE = Object.freeze({
  recipeId: `icon_${ASSET_ID}`,
  category: 'fauna',
  palette: Object.freeze(['#9b7448', '#3b2c20', '#dcc098', '#33261d']),
  silhouette: 'quadruped_alpine_marmot',
});

const CREATURE_META = Object.freeze({
  ecologicalGroup: 'forest_and_meadow',
  polityId: 'neutral_steppe_nomad_khanate',
  sizeTier: 'small_fauna',
  bodySizeM: 0.45,
  rigCategory: 'small_mammal',
  habitatMedium: 'terrestrial',
  dietType: 'herbivore',
  familyId: 'fam_c10_steppe_marmot',
  biomeTags: Object.freeze(['steppe_grassland', 'alpine_meadow']),
  climateTags: Object.freeze(['cool', 'sunny']),
});

/* ============================================================================
 * 5. Primary Voxel V3.2 Builder (`buildVisual` & `build`)
 * ========================================================================== */

export function buildVisual(ctx = {}) {
  const jawHinge = [0, 21, 22];

  const rigHandle = rig(ASSET_ID, VOXEL_SIZE_M, 'quadruped', ctx, {
    oral: { back: 22, tip: 28, palate: PAL.palate, tongue: PAL.tongue, throat: PAL.throat, gum: PAL.gum },
    lodStep: 2,
    limits: MARMOT_JOINT_LIMITS,
    motionFit: ctx.motionFit ?? MARMOT_MOTION_FIT,
    motionProfile: ctx.motionProfile ?? MARMOT_MOTION_PROFILE,
    availableActions: ctx.availableActions ?? MARMOT_AVAILABLE_ACTIONS,
    solve(n, t, clip) {
      const isWhistle = clip === 'special' || clip === 'roar';
      const isNibble = clip === 'graze';

      // Sentinel alpine whistle alert on special / roar
      if (isWhistle && n.name === 'neck_0') {
        n.rotation.x = -0.26 + 0.06 * Math.sin(t * 5.5);
      }
      if (isWhistle && n.name === 'head') {
        n.rotation.x = -0.18 + 0.08 * Math.sin(t * 5.5);
      }
      if (isWhistle && n.name === 'jaw') {
        n.rotation.x = 0.34 * Math.max(0, Math.sin(t * 7.0));
      }
      // Cute rapid grass-nibbling jaw & lowered head on graze
      if (isNibble && n.name === 'jaw') {
        n.rotation.x = 0.16 * (0.5 + 0.5 * Math.sin(t * 14.0));
      }
      // Expressive small rounded marmot ear twitches
      if (n.name === 'ear_L' || n.name === 'ear_R') {
        const s = n.name === 'ear_L' ? -1 : 1;
        n.rotation.z = s * (isWhistle ? 0.16 : 0.05 * Math.sin(t * 3.2 + s));
      }
      // Short bushy tail flick
      if (n.name === 'tail_0') {
        n.rotation.x = isWhistle ? 0.24 + 0.12 * Math.sin(t * 8.0) : 0.06 * Math.sin(t * 2.6);
      }
    },
  });
  {
    const _origBone = rigHandle.bone.bind(rigHandle);
    const _marmotPal = [
      0x9b7448, 'fur', 0x846039, 'fur', 0xae7f4b, 'fur', 0x3b2c20, 'fur', 0x2a1f17, 'fur',
      0xdcc098, 'fur', 0xe5cca6, 'fur', 0xefe0c6, 'fur', 0x735434, 'fur', 0x33261d, 'fur', 0x4b382a, 'fur',
      0xb88b72, 'skin_living', 0x1d1511, 'skin_living', 0x522229, 'skin_living',
      0x984f59, 'skin_living', 0xae616b, 'skin_living', 0xc9737f, 'skin_living',
      0xf3e8cb, 'plaster', 0x1b1613, 'plaster',
    ];
    const _w13Primary = () => 'fur';
    const _w13Classify = (bn, rgb, x, y, z, dims, p) => {
      const m = _i6w13SemPick(rgb, _marmotPal, p);
      if (bn.startsWith('paw_') && m === 'skin_living') return 'fur';
      return m;
    };
    rigHandle.bone = (boneName, parentName, pivot, dims, origin, drawFn) => {
      if (!dims || typeof drawFn !== 'function') {
        return _origBone(boneName, parentName, pivot, dims, origin, drawFn);
      }
      return _origBone(boneName, parentName, pivot, dims, origin, (g) => {
        const _p = _w13Primary(boneName);
        g.materialKeys = [_p];
        if (g._matIndexByKey && typeof g._matIndexByKey.set === 'function') {
          g._matIndexByKey.set(_p, 1);
        }
        drawFn(g);
        const [dx, dy, dz] = dims;
        const cells = g.cells;
        if (cells && typeof g._resolveMatId === 'function') {
          for (let z = 0; z < dz; z++) {
            for (let y = 0; y < dy; y++) {
              for (let x = 0; x < dx; x++) {
                const idx = x + z * dx + y * dx * dz;
                const val = cells[idx];
                if (!val || (val >>> 24) !== 1) continue;
                const rgb = val & 0xFFFFFF;
                const mk = _w13Classify(boneName, rgb, x, y, z, dims, _p);
                if (mk && mk !== _p) {
                  const mid = g._resolveMatId(mk);
                  cells[idx] = ((mid & 0xFF) << 24) | rgb;
                }
              }
            }
          }
        }
      });
    };
  }

  const { part: rawPart, eyeBox, eyeClear } = createEyeSculptor(rigHandle);
  const part = (name, parent, pivot, lo, hi, drawFn) =>
    rawPart(name, parent, pivot, lo, hi, ({ point, rod, loft }) => {
      const [ox, oy, oz] = lo;
      const safePoint = (x, y, z, color) => {
        const hex = resolveColor(color, x, y, z);
        if (hex != null) point(x, y, z, hex);
      };
      const safeRod = (nodes, color) =>
        __w17cSweep(point, 
          nodes,
          typeof color === 'function'
            ? (lx, ly, lz) => resolveColor(color, lx + ox, ly + oy, lz + oz)
            : color
        );
      const safeLoft = (profile, start, end, shade, opts = {}) =>
        loft(profile, start, end, (x, y, z, v, u, depth) => {
          const out = typeof shade === 'function' ? shade(x, y, z, v, u, depth) : shade;
          return resolveColor(out, x, y, z);
        }, opts);
      drawFn({ point: safePoint, rod: safeRod, loft: safeLoft });
    });

  // --------------------------------------------------------------------------
  // 1. AXIAL BODY CHAIN: tail_0 <- pelvis -> torso -> neck_0
  // --------------------------------------------------------------------------
  const axialSpecs = [
    { name: 'pelvis', parent: 'root', pivot: -10, from: -16, to: -3, plugDir: 0 },
    { name: 'tail_0', parent: 'pelvis', pivot: -16, from: -26, to: -16, plugDir: 1, isTail: true },
    { name: 'torso', parent: 'pelvis', pivot: -3, from: -3, to: 10, plugDir: -1 },
    { name: 'neck_0', parent: 'torso', pivot: 10, from: 10, to: 16, plugDir: -1 },
  ];

  for (const { name, parent, pivot, from, to, plugDir, isTail } of axialSpecs) {
    const plug = plugDir !== 0 ? loftSocketPlug(MARMOT_SECTIONS, pivot, plugDir, 0.34, 2) : null;
    const zLo = evenLo(Math.min(from, plug ? plug.from : from) - 4);
    const zHi = Math.max(to, plug ? plug.to : to) + 6;
    const [py] = MARMOT_SECTIONS(pivot);

    part(
      name,
      parent,
      [0, Math.round(py), pivot],
      [evenLo(-13), evenLo(4), zLo],
      [13, 30, zHi],
      ({ point, loft }) => {
        plug?.draw(loft, PAL.underCore);
        if (parent !== 'root') {
          const [cy, w, h] = MARMOT_SECTIONS(pivot);
          const hubR = Math.max(2.0, Math.min(w, h) - 0.8);
          const dir = isTail ? 1 : -1;
          const pZ = Math.max(-26, Math.min(29, pivot + dir * 3));
          const [pCy] = MARMOT_SECTIONS(pZ);
          __w17cSweep(point, 
            [
              [0, cy, pivot, hubR],
              [0, pCy, pZ, hubR * 0.9],
            ],
            PAL.underCore
          );
        }

        loft(MARMOT_SECTIONS, from, to, (x, y, z, v) => {
          if (isTail) {
            // Short stubby bushy dark-tipped marmot tail
            if (z <= -22) return PAL.capEspresso;
            if (z <= -19) return PAL.capDark;
            return v < -0.15 ? PAL.coatTawny : PAL.coatOchre;
          }
          return shadeMarmotBody(x, y, z, v);
        }, { capStart: true, capEnd: true });
      }
    );
  }

  // --------------------------------------------------------------------------
  // 2. HEAD: Dark cap, puffy cheeks, blunt dark nose & upper rodent incisors (no pink collar!)
  // --------------------------------------------------------------------------
  const headPlug = loftSocketPlug(MARMOT_SECTIONS, 16, -1, 0.34, 2);
  part(
    'head',
    'neck_0',
    [0, 23, 16],
    [evenLo(-10), evenLo(16), evenLo(Math.min(10, headPlug.from))],
    [10, 32, 31],
    ({ point, loft }) => {
      headPlug.draw(loft, PAL.coatTawny);

      loft(MARMOT_SECTIONS, 16, 29, (x, y, z) => {
        if (z >= 24 && y < 21 && Math.abs(x) <= 2) return null;
        return shadeMarmotHead(x, y, z);
      });

      // Expressive plump puffy marmot cheek puffs on both sides
      for (const s of [-1, 1]) {
        fillEllipsoid(point, s * 5.8, 22.4, 21.8, 2.7, 2.5, 3.0, PAL.cheekBuff);
      }

      // Internal throat bulkhead & vaulted palate roof strictly inside plush marmot muzzle (zero exterior bleed)
      for (let z = 21; z <= 22; z++) {
        for (let x = -2; x <= 2; x++) {
          for (let y = 19; y <= 23; y++) {
            point(x, y, z, z === 22 ? PAL.throat : PAL.underCore);
          }
        }
      }
      for (let z = 24; z <= 25; z++) {
        for (let x = -2; x <= 2; x++) {
          const ax = Math.abs(x);
          const roofY = 22 + (ax === 0 ? 3 : ax === 1 ? 1 : 0);
          for (let y = 16; y < roofY; y++) eyeClear(x, y, z);
          point(x, roofY, z, PAL.palate);
        }
      }
      // Clear central oral ray (0, 21) at z=26..28 while preserving nose (y=22..23) & twin incisors (x=+-1)
      for (let z = 26; z <= 28; z++) {
        eyeClear(0, 21, z);
      }

      // Twin cute ivory upper rodent incisors tucked cleanly under blunt upper lip
      point(-1, 21, 28, PAL.incisorIvory);
      point(1, 21, 28, PAL.incisorIvory);

      // Stylized RPG alpine marmot eyes (`eye_cornea`: LOD0 Option 2 / LOD1 Option 1) with orbital lids (`eyelid_skin`)
      for (const s of [-1, 1]) {
        eyeBox(s * 5, 27, 21, s * 6, 28, 24, PAL.coatTawny, 'eyelid_skin');
        eyeBox(s * 5, 24, 21, s * 6, 24, 24, PAL.cheekBuff, 'eyelid_skin');
        eyeBox(s * 5, 25, 22, s * 6, 26, 23, (x, y, z) => {
          const isOuter = Math.abs(x) === 6;
          if (!isOuter) return 0xe4ded3;
          if ((ctx?.lod ?? 0) >= 1) return y === 26 && z === 22 ? PAL.eyeGlint : PAL.eyeDark;
          if (y === 26 && z === 23) return PAL.eyeGlint;
          if (y === 26 && z === 22) return 0x131720;
          if (y === 25 && z === 22) return 0x4b331f;
          return 0xe4ded3;
        }, 'eye_cornea');
      }
    }
  );

  // --------------------------------------------------------------------------
  // 3. JAW: Compact hinged furry lower chin/jaw (zero wide pink dog-smile slit or fangs)
  // --------------------------------------------------------------------------
  part(
    'jaw',
    'head',
    jawHinge,
    [evenLo(-4), evenLo(16), evenLo(21)],
    [4, 22, 29],
    ({ point }) => {
      for (let z = 21; z <= 28; z++) {
        const t = (z - 21) / 7;
        const halfW = t < 0.55 ? 2 : 1;
        const yBot = z <= 25 ? 18 : 20;
        for (let x = -halfW; x <= halfW; x++) {
          for (let y = yBot; y <= 20; y++) {
            const col = z >= 26 ? PAL.muzzlePale : PAL.bellyCream;
            point(x, y, z, col);
          }
        }
      }
      // Contoured internal tongue trough strictly inside cream-fur chin shell (z=24..25, x=-2..2)
      for (let z = 24; z <= 25; z++) {
        for (let x = -2; x <= 2; x++) {
          const ax = Math.abs(x);
          const floorY = 21 - (ax === 0 ? 3 : ax === 1 ? 1 : 0);
          for (let y = floorY + 1; y <= 22; y++) eyeClear(x, y, z);
          point(x, floorY, z, PAL.tongue);
          for (let y = 17; y < floorY; y++) point(x, y, z, PAL.bellyCream);
        }
      }
      // Solid cream-fur lower chin seal at z=26 (zero pink exterior bleed)
      for (let x = -2; x <= 2; x++) {
        point(x, 18, 26, PAL.bellyCream);
        point(x, 19, 26, PAL.bellyCream);
        point(x, 20, 26, PAL.muzzlePale);
      }
      // Solid cream-fur front chin lip at z=27..28
      for (let z = 27; z <= 28; z++) {
        for (let x = -1; x <= 1; x++) {
          point(x, 20, z, PAL.muzzlePale);
        }
      }
    }
  );

  // --------------------------------------------------------------------------
  // 4. SMALL LOW-SET ROUNDED MARMOT EARS (`ear_L`, `ear_R`)
  // --------------------------------------------------------------------------
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const ex = s * 6;
    part(
      `ear_${side}`,
      'head',
      [ex, 26, 18],
      [evenLo(ex - 3), evenLo(24), evenLo(16)],
      [ex + 3, 29, 21],
      ({ point }) => {
        fillEllipsoid(point, ex + s * 0.4, 26.8, 18.6, 1.5, 1.4, 1.1, (x, y, z) =>
          z >= 19 && Math.abs(x - (ex + s * 0.4)) <= 0.8 ? PAL.earInner : PAL.capDark
        );
      }
    );
  }

  // --------------------------------------------------------------------------
  // 5. FOUR STURDY PLANTIGRADE DIGGING LEGS & CLAWED PAWS (Flush at y = 0)
  // --------------------------------------------------------------------------
  const LEG_SPECS = [
    { key: 'FL', parent: 'torso', side: -1, hx: -7, hy: 13, hz: 7, kx: -7, ky: 7, kz: 8, px: -7, py: 4, pz: 9 },
    { key: 'FR', parent: 'torso', side: 1, hx: 7, hy: 13, hz: 7, kx: 7, ky: 7, kz: 8, px: 7, py: 4, pz: 9 },
    { key: 'BL', parent: 'pelvis', side: -1, hx: -8, hy: 12, hz: -11, kx: -8, ky: 7, kz: -12, px: -8, py: 4, pz: -10 },
    { key: 'BR', parent: 'pelvis', side: 1, hx: 8, hy: 12, hz: -11, kx: 8, ky: 7, kz: -12, px: 8, py: 4, pz: -10 },
  ];

  for (const lg of LEG_SPECS) {
    const isFront = lg.key.startsWith('F');

    part(
      `leg_${lg.key}_upper`,
      lg.parent,
      [lg.hx, lg.hy, lg.hz],
      [evenLo(lg.hx - 5), evenLo(lg.ky - 2), evenLo(Math.min(lg.hz, lg.kz) - 5)],
      [lg.hx + 5, lg.hy + 5, Math.max(lg.hz, lg.kz) + 5],
      ({ point }) => {
        __w17cSweep(point, 
          [
            [lg.hx, lg.hy + 1.0, lg.hz, isFront ? 3.2 : 3.6],
            [lg.kx, lg.ky, lg.kz, isFront ? 2.4 : 2.6],
          ],
          (x, y) => (y >= 9 ? PAL.coatOchre : PAL.coatTawny)
        );
      }
    );

    part(
      `leg_${lg.key}_lower`,
      `leg_${lg.key}_upper`,
      [lg.kx, lg.ky, lg.kz],
      [evenLo(lg.kx - 4), evenLo(2), evenLo(Math.min(lg.kz, lg.pz) - 4)],
      [lg.kx + 4, lg.ky + 3, Math.max(lg.kz, lg.pz) + 4],
      ({ point }) => {
        __w17cSweep(point, 
          [
            [lg.kx, lg.ky, lg.kz, 2.3],
            [lg.px, lg.py, lg.pz, 2.0],
          ],
          (x, y) => (y >= 5 ? PAL.coatTawny : PAL.pawMid)
        );
      }
    );

    // Broad plantigrade burrowing paw with 4 sturdy digging claws strictly flush at y = 0..1
    part(
      `paw_${lg.key}`,
      `leg_${lg.key}_lower`,
      [lg.px, lg.py, lg.pz],
      [evenLo(lg.px - 4), 0, evenLo(lg.pz - 4)],
      [lg.px + 4, 6, lg.pz + 7],
      ({ point, rod }) => {
        __w17cSweep(point, 
          [
            [lg.px, lg.py, lg.pz, 2.0],
            [lg.px, 1.5, lg.pz + 1.0, 2.1],
          ],
          PAL.pawDark
        );
        // Flat plantigrade sole pad grounded at y = 0..2
        const backPad = isFront ? -1 : -2;
        const fwdPad = isFront ? 3 : 4;
        for (let dz = backPad; dz <= fwdPad; dz++) {
          for (let dx = -2; dx <= 2; dx++) {
            point(lg.px + dx, 0, lg.pz + dz, PAL.pawDark);
            point(lg.px + dx, 1, lg.pz + dz, PAL.pawMid);
            if (Math.abs(dx) <= 1 && dz <= fwdPad - 1) {
              point(lg.px + dx, 2, lg.pz + dz, PAL.pawDark);
            }
          }
        }
        // Four sturdy dark digging claws projecting forward at y = 0
        for (const dx of [-2, -1, 1, 2]) {
          point(lg.px + dx, 0, lg.pz + fwdPad + 1, PAL.clawDark);
          point(lg.px + dx, 1, lg.pz + fwdPad + 1, PAL.clawDark);
        }
      }
    );
  }

  const handle = rigHandle.complete();
  handle.expressionSpec = EXPRESSION_SPEC;
  handle.speciesTaxonomy = SPECIES_TAXONOMY;
  if (handle.object3D?.userData) {
    handle.object3D.userData.expressionSpec = EXPRESSION_SPEC;
    handle.object3D.userData.speciesTaxonomy = SPECIES_TAXONOMY;
  }
  if (ctx.scope?.onDispose) {
    const dispose = handle.dispose.bind(handle);
    const cancel = ctx.scope.onDispose(dispose);
    handle.dispose = () => {
      cancel?.();
      dispose();
    };
  }
  return handle;
}

export function build(ctx = {}) {
  return buildVisual(ctx);
}

export function createInstance() {
  return new ArticulatedCreatureSculptBase({
    id: ASSET_ID,
    name: '草坡小土拨鼠',
    nameEn: 'Hillside Meadow Marmot',
    lore: '在向阳高山草坡挖掘连通地洞的群居啮齿兽，晴日午后常有哨兵直立洞口眺望，遇鹰影即鸣哨示警。',
    icon: ICON_RECIPE.recipeId,
    tags: [
      'fauna',
      'c10_ambient_wildlife',
      'forest_meadow',
      'marmot',
      'rodent',
      'alpine',
    ],
    rigCategory: 'quadruped',
    voxelSize: VOXEL_SIZE_M,
    buildRigFn(opts = {}) {
      return build({
        lodLevel: 0,
        motionProfile: MARMOT_MOTION_PROFILE,
        availableActions: MARMOT_AVAILABLE_ACTIONS,
        motionFit: MARMOT_MOTION_FIT,
        ...opts,
      });
    },
    animateRigFn(handle, animState = 'idle', elapsed = 0) {
      if (handle && typeof handle.animate === 'function') {
        handle.animate(elapsed, animState);
      }
    },
  });
}

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'rodent_lagomorph',
  archetype: 'digitigrade_predator',
  intelligenceTier: 'Instinct',
  dignityTier: 'SkittishPrey',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.009,
  speciesRigTarget: 'rodent_marmot',
  speciesClade: 'rodent_lagomorph',
  eyeLodModes: Object.freeze({
    nearLod0: 'option_2',
    farLod1: 'option_1',
  }),
  channels: {
    eyelids: {
      socketRefs: ['L', 'R'],
      eyeWidthV: 2,
      eyeHeightV: 2,
      recessDepthV: 1,
      open01: 1.0,
      lashHex: '#221d1a',
      eyelidHex: '#8e7254',
      lashStyle: 'straight_wing',
    },
    brows: {
      bone: 'head',
      restOffset: { raiseV: 0, tiltDeg: 0 },
      parts: [
        { id: 'brow_L', side: 'L', bone: 'head', widthV: 3, thicknessV: 1, reliefZ: 0, hex: '#8e7254' },
        { id: 'brow_R', side: 'R', bone: 'head', widthV: 3, thicknessV: 1, reliefZ: 0, hex: '#8e7254' },
      ],
    },
    mouth: {
      bone: 'jaw',
      defaultPose: 'neutral',
      lipHex: '#5c3c34',
      backingHex: '#241414',
      preserveMustache: false,
    },
    overlays: {
      cheekFlush01: 0.0,
      cheekBounds: null,
      eyeGlow01: 0.15,
      eyeGlowHex: '#221a14',
    },
  },
});
export const expressionSpec = EXPRESSION_SPEC;

export const EYE_SOCKETS = Object.freeze([
  {
    "side": "L",
    "bone": "head",
    "bounds": {
      "min": [
        -0.054,
        0.018,
        0.054
      ],
      "max": [
        -0.036,
        0.036,
        0.072
      ]
    },
    "center": [
      -0.045,
      0.027,
      0.063
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.009,
    "pupilShape": "Round",
    "irisHex": "#221a14",
    "eyelidHex": "#8e7254",
    "nocturnal": false
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.045,
        0.018,
        0.054
      ],
      "max": [
        0.063,
        0.036,
        0.072
      ]
    },
    "center": [
      0.054,
      0.027,
      0.063
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.009,
    "pupilShape": "Round",
    "irisHex": "#221a14",
    "eyelidHex": "#8e7254",
    "nocturnal": false
  }
]);
export const eyeSockets = EYE_SOCKETS;

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  packId: PACK_ID,
  name: '草坡小土拨鼠',
  nameEn: 'Hillside Meadow Marmot',
  lore: '在向阳高山草坡挖掘连通地洞的群居啮齿兽，晴日午后常有哨兵直立洞口眺望，遇鹰影即鸣哨示警。',
  category: 'fauna',
  domain: 'fauna',
  baseClass: 'ArticulatedCreatureSculptBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'fauna',
    'c10_ambient_wildlife',
    'forest_meadow',
    'marmot',
    'rodent',
    'alpine',
  ]),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  bounds: DEFAULT_BOUNDS,
  colliders: COLLIDERS,
  budget: BUDGET,
  iconRecipe: ICON_RECIPE,
  creatureMeta: Object.freeze({
    ...CREATURE_META,
    speciesTaxonomy: SPECIES_TAXONOMY,
    expressionSpec: EXPRESSION_SPEC,
  }),
  speciesTaxonomy: SPECIES_TAXONOMY,
  expressionSpec: EXPRESSION_SPEC,
  motionProfile: MARMOT_MOTION_PROFILE,
  motionFit: MARMOT_MOTION_FIT,
  availableActions: MARMOT_AVAILABLE_ACTIONS,
  createInstance,
  buildVisual,
  eyeSockets: EYE_SOCKETS,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);

export default ASSET_ENTRY;

function _i6w13SemPick(rgb, pal, fallback) {
  const r = (rgb >>> 16) & 255, g = (rgb >>> 8) & 255, b = rgb & 255;
  let best = fallback, bestD = 1e12;
  for (let i = 0; i < pal.length; i += 2) {
    const h = pal[i];
    const dr = r - ((h >>> 16) & 255);
    const dg = g - ((h >>> 8) & 255);
    const db = b - (h & 255);
    const d = dr * dr + dg * dg + db * db;
    if (d < bestD) { bestD = d; best = pal[i + 1]; }
  }
  return best;
}
