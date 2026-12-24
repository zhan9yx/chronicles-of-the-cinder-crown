/**
 * @file src/content/packs/fauna/hero_avatar_exemplars/hero_head_standard.js
 * Session 5 Turn 24 (S5-W6) - Sculpted Hero Standard Head Exemplar.
 *
 * Pure deterministic micro-voxel (0.018m) articulated hero head with semantic
 * material separation ('skin_living', 'eye_cornea', 'eyelid_skin'), independent
 * facial rig bones (eyelid_L/R, brow_L/R, jaw), LOD0/LOD1 support, and 5
 * verifiable facial expression channels (neutral, smile, angry, surprised, sleep).
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { ArticulatedCreatureSculptBase } from '../../../../registry/PolymorphicBaseClasses.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { MASTER, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'hero_head_standard';
export const PACK_ID = 'pack_fauna_hero_avatar_exemplars';
const SOURCE_VOXEL_SIZE = 0.018;
export const VOXEL_SIZE = 0.01;
const VOXEL_SIZE_METERS = VOXEL_SIZE;
const VOXEL_RESCALE = SOURCE_VOXEL_SIZE / VOXEL_SIZE;

export const FACIAL_EXPRESSIONS = Object.freeze([
  'neutral',
  'smile',
  'angry',
  'surprised',
  'sleep',
]);

export const facialExpressions = FACIAL_EXPRESSIONS;

export const eyeProfile = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: false,
  nightGlow: 0.08,
  moodTint: Object.freeze([0.34, 0.56, 0.86]),
});

export const eyeSockets = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.09, 0.144, 0.162]),
      max: Object.freeze([-0.036, 0.18, 0.18]),
    }),
    center: Object.freeze([-0.063, 0.162, 0.171]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.01,
    pupilShape: 'Round',
    irisHex: '#3e6f9e',
    eyelidHex: '#c9926f',
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.054, 0.144, 0.162]),
      max: Object.freeze([0.108, 0.18, 0.18]),
    }),
    center: Object.freeze([0.081, 0.162, 0.171]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.01,
    pupilShape: 'Round',
    irisHex: '#3e6f9e',
    eyelidHex: '#c9926f',
    nocturnal: false,
  }),
]);

export const intelligenceTier = 'High';

export const emergentActions = Object.freeze([
  'doze',
  'sleep',
  'dance',
  'tantrum',
  'flee_panic',
]);

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'alert',
  'sleep',
]);

/* ==========================================================================
 * MICRO-VOXEL SURFACE PALETTES (NEVER PASS SEMANTIC MAT KEYS TO paint())
 * ========================================================================== */

const heroSkinBase = paint('plaster', 0xe2b38f);
const heroSkinWarm = paint('plaster', 0xd69f79);
const heroSkinShadow = paint('plaster', 0xbd8562);
const heroCheekBlush = paint('plaster', 0xd9997b);
const heroEyelidTone = paint('plaster', 0xc9926f);
const heroLipTone = paint('plaster', 0xb86f60);

const heroHairBase = paint('fur', 0x4b3424);
const heroHairHighlight = paint('fur', 0x674933);
const heroHairShadow = paint('fur', 0x332217);
const heroCollarFabric = paint('plaster', 0x3a4a5e);
const heroCollarTrim = paint('metal', 0xb5955a);

const EYE_SCLERA_HEX = 0xf4f1ea;
const EYE_IRIS_HEX = 0x3e6f9e;
const EYE_PUPIL_HEX = 0x1b222c;
const EYE_SPECULAR_HEX = 0xffffff;
const LASH_LINE_HEX = 0x2a1c14;
const EYE_SOCKET_BACKING_HEX = 0x261d1a;

/* ==========================================================================
 * ARTICULATED FACIAL JOINT LIMITS & EXPRESSION POSE TABLE
 * ========================================================================== */

const FACIAL_JOINT_LIMITS = Object.freeze({
  neck: Object.freeze({
    rx: Object.freeze([-0.32, 0.36]),
    ry: Object.freeze([-0.55, 0.55]),
    rz: Object.freeze([-0.24, 0.24]),
  }),
  head: Object.freeze({
    rx: Object.freeze([-0.38, 0.42]),
    ry: Object.freeze([-0.65, 0.65]),
    rz: Object.freeze([-0.28, 0.28]),
  }),
  eyelid_L: Object.freeze({
    rx: Object.freeze([-0.28, 0.58]),
    ry: Object.freeze([-0.08, 0.08]),
    rz: Object.freeze([-0.16, 0.16]),
  }),
  eyelid_R: Object.freeze({
    rx: Object.freeze([-0.28, 0.58]),
    ry: Object.freeze([-0.08, 0.08]),
    rz: Object.freeze([-0.16, 0.16]),
  }),
  brow_L: Object.freeze({
    rx: Object.freeze([-0.18, 0.22]),
    ry: Object.freeze([-0.10, 0.10]),
    rz: Object.freeze([-0.34, 0.26]),
  }),
  brow_R: Object.freeze({
    rx: Object.freeze([-0.18, 0.22]),
    ry: Object.freeze([-0.10, 0.10]),
    rz: Object.freeze([-0.26, 0.34]),
  }),
  jaw: Object.freeze({
    rx: Object.freeze([-0.04, 0.44]),
    ry: Object.freeze([-0.08, 0.08]),
    rz: Object.freeze([-0.06, 0.06]),
  }),
});

const EXPRESSION_POSES = Object.freeze({
  neutral: Object.freeze({
    eyelidL: Object.freeze({ rx: 0, ry: 0, rz: 0, dy: 0 }),
    eyelidR: Object.freeze({ rx: 0, ry: 0, rz: 0, dy: 0 }),
    browL: Object.freeze({ rx: 0, ry: 0, rz: 0, dy: 0 }),
    browR: Object.freeze({ rx: 0, ry: 0, rz: 0, dy: 0 }),
    jaw: Object.freeze({ rx: 0, ry: 0, rz: 0, dy: 0 }),
    headRx: 0,
  }),
  smile: Object.freeze({
    eyelidL: Object.freeze({ rx: 0.14, ry: 0, rz: 0.05, dy: -0.002 }),
    eyelidR: Object.freeze({ rx: 0.14, ry: 0, rz: -0.05, dy: -0.002 }),
    browL: Object.freeze({ rx: -0.04, ry: 0, rz: 0.06, dy: 0.0045 }),
    browR: Object.freeze({ rx: -0.04, ry: 0, rz: -0.06, dy: 0.0045 }),
    jaw: Object.freeze({ rx: 0.09, ry: 0, rz: 0, dy: -0.001 }),
    headRx: -0.03,
  }),
  angry: Object.freeze({
    eyelidL: Object.freeze({ rx: 0.24, ry: 0, rz: -0.10, dy: -0.0045 }),
    eyelidR: Object.freeze({ rx: 0.24, ry: 0, rz: 0.10, dy: -0.0045 }),
    browL: Object.freeze({ rx: 0.12, ry: 0, rz: -0.26, dy: -0.0075 }),
    browR: Object.freeze({ rx: 0.12, ry: 0, rz: 0.26, dy: -0.0075 }),
    jaw: Object.freeze({ rx: 0.03, ry: 0, rz: 0, dy: 0.001 }),
    headRx: 0.07,
  }),
  surprised: Object.freeze({
    eyelidL: Object.freeze({ rx: -0.22, ry: 0, rz: 0.04, dy: 0.0065 }),
    eyelidR: Object.freeze({ rx: -0.22, ry: 0, rz: -0.04, dy: 0.0065 }),
    browL: Object.freeze({ rx: -0.12, ry: 0, rz: 0.10, dy: 0.0135 }),
    browR: Object.freeze({ rx: -0.12, ry: 0, rz: -0.10, dy: 0.0135 }),
    jaw: Object.freeze({ rx: 0.34, ry: 0, rz: 0, dy: -0.006 }),
    headRx: -0.08,
  }),
  sleep: Object.freeze({
    eyelidL: Object.freeze({ rx: 0.48, ry: 0, rz: 0, dy: -0.0125 }),
    eyelidR: Object.freeze({ rx: 0.48, ry: 0, rz: 0, dy: -0.0125 }),
    browL: Object.freeze({ rx: 0.05, ry: 0, rz: -0.04, dy: -0.003 }),
    browR: Object.freeze({ rx: 0.05, ry: 0, rz: 0.04, dy: -0.003 }),
    jaw: Object.freeze({ rx: 0.06, ry: 0, rz: 0, dy: -0.001 }),
    headRx: 0.14,
  }),
});

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

function normalizeExpression(expr) {
  if (typeof expr === 'string' && Object.prototype.hasOwnProperty.call(EXPRESSION_POSES, expr)) {
    return expr;
  }
  return 'neutral';
}

/* ==========================================================================
 * WORLD-LATTICE BONE SCULPTING HELPER (SUPPORTS SEMANTIC matKey)
 * ========================================================================== */

function upsampleVoxelGrid(src, dst) {
  const sx = src.dimX;
  const sy = src.dimY;
  const sz = src.dimZ;
  const dx = dst.dimX;
  const dy = dst.dimY;
  const dz = dst.dimZ;
  const invX = sx / dx;
  const invY = sy / dy;
  const invZ = sz / dz;
  const srcStrideY = src._strideY;
  const dstStrideY = dst._strideY;
  const srcMat = src.materials || src.mats;
  const dstMat = dst.materials || dst.mats;
  for (let y = 0; y < dy; y += 1) {
    const sy0 = Math.min(sy - 1, Math.floor((y + 0.5) * invY));
    for (let z = 0; z < dz; z += 1) {
      const sz0 = Math.min(sz - 1, Math.floor((z + 0.5) * invZ));
      const sBase = sy0 * srcStrideY + sz0 * sx;
      const dBase = y * dstStrideY + z * dx;
      for (let x = 0; x < dx; x += 1) {
        const sx0 = Math.min(sx - 1, Math.floor((x + 0.5) * invX));
        const col = src.cells[sBase + sx0];
        if (!col) continue;
        dst.cells[dBase + x] = col;
        if (srcMat && dstMat) dstMat[dBase + x] = srcMat[sBase + sx0];
      }
    }
  }
}

function makeBoneSculptor(boneFn) {
  boneFn('root', null, [0, 0, 0]);
  return function part(name, parent, pivot, lo, hi, drawFn) {
    const dims = [hi[0] - lo[0] + 1, hi[1] - lo[1] + 1, hi[2] - lo[2] + 1];
    const scaledPivot = pivot.map((v) => Math.round(v * VOXEL_RESCALE));
    const scaledDims = dims.map((v) => Math.max(1, Math.round(v * VOXEL_RESCALE)));
    const scaledAnchor = [
      Math.round((pivot[0] - lo[0]) * VOXEL_RESCALE),
      Math.round((pivot[1] - lo[1]) * VOXEL_RESCALE),
      Math.round((pivot[2] - lo[2]) * VOXEL_RESCALE),
    ];
    boneFn(name, parent, scaledPivot, scaledDims, scaledAnchor, (dst) => {
      const g = new dst.constructor(dims[0], dims[1], dims[2], {
        voxelSizeMeters: SOURCE_VOXEL_SIZE,
        materialKeys: dst.materialKeys,
      });
      const [ox, oy, oz] = lo;
      const set = (x, y, z, col, matKey = 1) => {
        const lx = Math.round(x) - ox;
        const ly = Math.round(y) - oy;
        const lz = Math.round(z) - oz;
        if (lx >= 0 && lx < dims[0] && ly >= 0 && ly < dims[1] && lz >= 0 && lz < dims[2]) {
          const c = typeof col === 'function' ? col(Math.round(x), Math.round(y), Math.round(z)) : col;
          if (c != null) g.set(lx, ly, lz, c, matKey);
        }
      };
      const box = (x0, y0, z0, x1, y1, z1, col, matKey = 1) => {
        const ax0 = Math.min(Math.round(x0), Math.round(x1));
        const ax1 = Math.max(Math.round(x0), Math.round(x1));
        const ay0 = Math.min(Math.round(y0), Math.round(y1));
        const ay1 = Math.max(Math.round(y0), Math.round(y1));
        const az0 = Math.min(Math.round(z0), Math.round(z1));
        const az1 = Math.max(Math.round(z0), Math.round(z1));
        for (let y = ay0; y <= ay1; y += 1) {
          for (let z = az0; z <= az1; z += 1) {
            for (let x = ax0; x <= ax1; x += 1) {
              set(x, y, z, col, matKey);
            }
          }
        }
      };
      const clear = (x0, y0, z0, x1, y1, z1) => {
        const ax0 = Math.min(Math.round(x0), Math.round(x1)) - ox;
        const ax1 = Math.max(Math.round(x0), Math.round(x1)) - ox;
        const ay0 = Math.min(Math.round(y0), Math.round(y1)) - oy;
        const ay1 = Math.max(Math.round(y0), Math.round(y1)) - oy;
        const az0 = Math.min(Math.round(z0), Math.round(z1)) - oz;
        const az1 = Math.max(Math.round(z0), Math.round(z1)) - oz;
        g.clearBox(ax0, ay0, az0, ax1, ay1, az1);
      };
      const ellipsoid = (cx, cy, cz, rx, ry, rz, col, matKey = 1) => {
        const ix = Math.ceil(rx);
        const iy = Math.ceil(ry);
        const iz = Math.ceil(rz);
        for (let dy = -iy; dy <= iy; dy += 1) {
          for (let dz = -iz; dz <= iz; dz += 1) {
            for (let dx = -ix; dx <= ix; dx += 1) {
              const d = (dx / rx) ** 2 + (dy / ry) ** 2 + (dz / rz) ** 2;
              if (d <= 1) {
                set(cx + dx, cy + dy, cz + dz, col, matKey);
              }
            }
          }
        }
      };

      drawFn({ g, set, box, clear, ellipsoid });
      g.pruneFloatingVoxels({ policy: 'largest_component' });
      upsampleVoxelGrid(g, dst);
    });
  };
}

/* ==========================================================================
 * HERO STANDARD HEAD RIG BUILDER
 * ========================================================================== */

export function buildHeroHeadStandardRig(id = ASSET_ID, ctx = {}) {
  const r = rig(id, VOXEL_SIZE_METERS, 'biped', ctx, {
    lodStep: 2,
    limits: FACIAL_JOINT_LIMITS,
  });

  const part = makeBoneSculptor(r.bone);

  // 1. Neck and grounded tunic collar base (minY = 0)
  part('neck', 'root', [0, 0, 0], [-7, 0, -6], [7, 8, 6], ({ box, ellipsoid }) => {
    // Grounded collar stand at y = 0..1
    ellipsoid(0, 1, 0, 6.4, 1.5, 5.2, heroCollarFabric);
    box(-6, 0, -4, 6, 1, 4, heroCollarFabric);
    box(-4, 1, 4, 4, 2, 5, heroCollarTrim);

    // Smooth anatomical neck column & sternocleidomastoid taper
    ellipsoid(0, 4, 0, 4.4, 4.2, 4.2, heroSkinBase, 'skin_living');
    ellipsoid(0, 7, 0, 4.0, 2.2, 4.0, heroSkinWarm, 'skin_living');
    // Subtle neck side/throat shading
    for (const s of [-1, 1]) {
      box(s * 3, 2, 1, s * 4, 6, 3, heroSkinShadow, 'skin_living');
    }
    box(-1, 2, 3, 1, 6, 4, heroSkinShadow, 'skin_living');
  });

  // 2. Sculpted Hero Head (Cranium, recessed eye sockets, eyes, nose, upper lip, ears, layered short hair)
  part('head', 'neck', [0, 7, 0], [-13, 6, -12], [13, 27, 13], ({ set, box, clear, ellipsoid }) => {
    // Upper neck-to-head transition core
    ellipsoid(0, 8, 0, 4.2, 2.5, 4.2, heroSkinShadow, 'skin_living');

    // Main sculpted cranium & facial mass
    ellipsoid(0, 17, -1, 9.2, 9.0, 9.5, heroSkinBase, 'skin_living');
    // Forehead & brow plane
    ellipsoid(0, 19, 3, 8.2, 5.5, 6.8, heroSkinBase, 'skin_living');
    // Sculpted cheekbones & maxilla (leaves space below y = 11 for articulated jaw)
    ellipsoid(0, 13, 3, 7.8, 3.8, 6.4, heroSkinBase, 'skin_living');
    for (const s of [-1, 1]) {
      ellipsoid(s * 5.2, 13.5, 6.2, 2.8, 2.0, 2.6, heroCheekBlush, 'skin_living');
    }

    // Clear lower chin/jaw pocket so independent articulated jaw bone sits cleanly
    clear(-6, 6, 2, 6, 10, 12);

    // Supraorbital brow ridge foundation with 1-voxel overhang above recessed eye sockets
    box(-7, 18, 7, 7, 19, 10, heroSkinWarm, 'skin_living');

    // Option B recessed bilateral eye sockets: clear old voxels, solid dark socket backing,
    // layered micro-voxel eye_cornea inside socket bounds, and hard-edge eyelid_skin rim
    for (const s of [-1, 1]) {
      // Clear front orbital recess (never hollowing through skull)
      clear(s * 2, 14, 8, s * 6, 17, 12);
      // Solid dark socket backing wall directly behind eyeball
      box(s * 2, 14, 7, s * 6, 17, 7, EYE_SOCKET_BACKING_HEX, 'skin_living');
      box(s * 2, 14, 8, s * 6, 17, 8, EYE_SOCKET_BACKING_HEX, 'skin_living');
      // Lower eyelid & lateral orbital rim (semantic 'eyelid_skin')
      box(s * 3, 14, 8, s * 5, 14, 9, heroEyelidTone, 'eyelid_skin');
      // Layered micro-voxel eye strictly inside socket bounds (sclera + iris + pupil + highlight)
      box(s * 3, 15, 8, s * 5, 16, 9, EYE_SCLERA_HEX, 'eye_cornea');
      box(s * 4, 15, 8, s * 4, 16, 9, EYE_IRIS_HEX, 'eye_cornea');
      set(s * 4, 15, 9, EYE_PUPIL_HEX, 'eye_cornea');
      set(s * 3, 16, 9, EYE_SPECULAR_HEX, 'eye_cornea');
    }

    // Sculpted nose bridge, tip & nostrils
    box(-1, 15, 9, 1, 17, 10, heroSkinWarm, 'skin_living');
    box(-1, 13, 9, 1, 15, 11, heroSkinBase, 'skin_living');
    set(0, 14, 11, heroSkinWarm, 'skin_living');
    for (const s of [-1, 1]) {
      set(s * 2, 13, 9, heroSkinWarm, 'skin_living');
      set(s * 1, 12, 10, heroSkinShadow, 'skin_living');
    }

    // Philtrum & sculpted upper lip
    set(0, 12, 9, heroSkinShadow, 'skin_living');
    box(-3, 11, 8, 3, 11, 9, heroLipTone, 'skin_living');
    box(-2, 11, 10, 2, 11, 10, heroLipTone, 'skin_living');

    // Sculpted 3D ears with helix rim and inner concha depth
    for (const s of [-1, 1]) {
      box(s * 9, 13, -2, s * 10, 17, 1, heroSkinWarm, 'skin_living');
      box(s * 10, 14, -2, s * 11, 16, 0, heroSkinBase, 'skin_living');
      box(s * 10, 14, 0, s * 10, 16, 0, heroSkinShadow, 'skin_living');
      set(s * 10, 12, -1, heroSkinWarm, 'skin_living');
    }

    // Layered short hero hair silhouette (merged into skin_living draw on head to avoid extra opaque_voxel draw)
    ellipsoid(0, 20.5, -2.0, 10.2, 6.8, 10.0, heroHairBase, 'skin_living');
    ellipsoid(0, 22.0, -1.0, 9.4, 5.2, 9.0, heroHairHighlight, 'skin_living');
    // Back nape layers
    ellipsoid(0, 14.5, -6.5, 8.6, 6.0, 5.2, heroHairShadow, 'skin_living');
    box(-7, 10, -10, 7, 16, -7, heroHairBase, 'skin_living');
    box(-6, 9, -9, 6, 11, -7, heroHairShadow, 'skin_living');
    // Swept side locks & temple sideburns
    for (const s of [-1, 1]) {
      box(s * 8, 15, -5, s * 10, 21, 5, heroHairBase, 'skin_living');
      box(s * 8, 14, 2, s * 9, 18, 4, heroHairShadow, 'skin_living');
    }
    // Layered textured bangs across forehead (stays above y = 20 so brows stay unobstructed)
    box(-8, 21, 4, 8, 24, 9, heroHairBase, 'skin_living');
    box(-6, 20, 7, -2, 22, 10, heroHairHighlight, 'skin_living');
    box(-1, 20, 8, 3, 23, 10, heroHairBase, 'skin_living');
    box(4, 20, 7, 7, 22, 9, heroHairShadow, 'skin_living');
    // Crown volume tuft
    box(-3, 25, -4, 4, 26, 4, heroHairHighlight, 'skin_living');
  });

  // 3. Independent articulated upper eyelids (eyelid_L, eyelid_R)
  for (const [side, s] of [['L', -1], ['R', 1]]) {
    const loX = s < 0 ? -6 : 2;
    const hiX = s < 0 ? -2 : 6;
    part(`eyelid_${side}`, 'head', [s * 4, 17, 9], [loX, 15, 8], [hiX, 18, 11], ({ box }) => {
      // Hard-edge voxel sliding upper eyelid shutter (2-vox thick for clean LOD0/LOD1)
      box(s * 3, 17, 9, s * 5, 17, 10, heroEyelidTone, 'eyelid_skin');
      box(s * 3, 17, 10, s * 5, 17, 10, LASH_LINE_HEX, 'eyelid_skin');
    });
  }

  // 4. Independent articulated eyebrows (brow_L, brow_R)
  for (const [side, s] of [['L', -1], ['R', 1]]) {
    const loX = s < 0 ? -7 : 1;
    const hiX = s < 0 ? -1 : 7;
    part(`brow_${side}`, 'head', [s * 4, 18, 10], [loX, 17, 9], [hiX, 20, 12], ({ box }) => {
      // Sculpted arched brow ridge (2-vox thick for crisp LOD0 & LOD1)
      box(s * 2, 18, 9, s * 5, 19, 11, heroHairShadow);
      box(s * 5, 18, 9, s * 6, 19, 10, heroHairBase);
    });
  }

  // 5. Independent articulated lower jaw, chin & lower lip (jaw)
  part('jaw', 'head', [0, 11, 2], [-7, 7, 1], [7, 12, 11], ({ box, ellipsoid }) => {
    // Soft tapered mandibular arch & rounded chin
    ellipsoid(0, 9.5, 4.5, 5.8, 2.4, 4.8, heroSkinBase, 'skin_living');
    box(-4, 8, 4, 4, 10, 9, heroSkinBase, 'skin_living');
    box(-3, 8, 7, 3, 9, 10, heroSkinWarm, 'skin_living');
    // Subtle chin underside shadow
    box(-3, 7, 4, 3, 8, 8, heroSkinShadow, 'skin_living');
    // Lower lip
    box(-3, 10, 8, 3, 10, 10, heroLipTone, 'skin_living');
  });

  const handle = r.complete();

  let currentExpression = 'neutral';
  const baseAnimate = typeof handle.animate === 'function' ? handle.animate.bind(handle) : null;

  function applyJointOffset(jointName, target, extraRx = 0, extraDy = 0) {
    const j = handle.joints?.[jointName];
    if (!j) return;
    const lim = FACIAL_JOINT_LIMITS[jointName];
    const rx = target.rx + extraRx;
    const ry = target.ry;
    const rz = target.rz;
    j.rotation.x = lim ? clamp(rx, lim.rx[0], lim.rx[1]) : rx;
    j.rotation.y = lim ? clamp(ry, lim.ry[0], lim.ry[1]) : ry;
    j.rotation.z = lim ? clamp(rz, lim.rz[0], lim.rz[1]) : rz;
    j.position.x = j.pivotLocal.x;
    j.position.y = j.pivotLocal.y + target.dy + extraDy;
    j.position.z = j.pivotLocal.z;
  }

  function applyExpressionPose(exprName, t = 0, withLifeMotion = false) {
    const resolved = normalizeExpression(exprName);
    const pose = EXPRESSION_POSES[resolved];
    const breath = withLifeMotion ? Math.sin(t * 2.1) * 0.012 : 0;
    const blinkCycle = withLifeMotion && resolved !== 'sleep' ? Math.sin(t * 1.45) : -1;
    const blinkAdd = blinkCycle > 0.96 ? 0.34 : 0;
    const blinkDy = blinkCycle > 0.96 ? -0.008 : 0;

    applyJointOffset('eyelid_L', pose.eyelidL, blinkAdd, blinkDy);
    applyJointOffset('eyelid_R', pose.eyelidR, blinkAdd, blinkDy);
    applyJointOffset('brow_L', pose.browL, 0, breath * 0.06);
    applyJointOffset('brow_R', pose.browR, 0, breath * 0.06);
    applyJointOffset('jaw', pose.jaw, breath * 0.4, 0);

    const headJoint = handle.joints?.head;
    if (headJoint) {
      const hLim = FACIAL_JOINT_LIMITS.head;
      headJoint.rotation.x = clamp(pose.headRx + breath, hLim.rx[0], hLim.rx[1]);
    }
    return resolved;
  }

  handle.facialExpressions = FACIAL_EXPRESSIONS;
  handle.getExpression = () => currentExpression;
  handle.setExpression = (expr = 'neutral') => {
    currentExpression = applyExpressionPose(expr, 0, false);
    return Object.freeze({
      expression: currentExpression,
      eyelid_L: { rx: handle.joints.eyelid_L.rotation.x, ry: handle.joints.eyelid_L.rotation.y, rz: handle.joints.eyelid_L.rotation.z, y: handle.joints.eyelid_L.position.y },
      eyelid_R: { rx: handle.joints.eyelid_R.rotation.x, ry: handle.joints.eyelid_R.rotation.y, rz: handle.joints.eyelid_R.rotation.z, y: handle.joints.eyelid_R.position.y },
      brow_L: { rx: handle.joints.brow_L.rotation.x, ry: handle.joints.brow_L.rotation.y, rz: handle.joints.brow_L.rotation.z, y: handle.joints.brow_L.position.y },
      brow_R: { rx: handle.joints.brow_R.rotation.x, ry: handle.joints.brow_R.rotation.y, rz: handle.joints.brow_R.rotation.z, y: handle.joints.brow_R.position.y },
      jaw: { rx: handle.joints.jaw.rotation.x, ry: handle.joints.jaw.rotation.y, rz: handle.joints.jaw.rotation.z, y: handle.joints.jaw.position.y },
    });
  };

  handle.animate = (t = 0, state = currentExpression, params = {}) => {
    if (baseAnimate) {
      baseAnimate(t, state === 'sleep' ? 'sleep' : 'idle', params);
    }
    const targetExpr = Object.prototype.hasOwnProperty.call(EXPRESSION_POSES, state)
      ? state
      : (params && typeof params.expression === 'string' ? params.expression : currentExpression);
    currentExpression = applyExpressionPose(targetExpr, t, true);
    return handle;
  };

  // Initialize bind pose cleanly to neutral
  applyExpressionPose('neutral', 0, false);

  handle.object3D.userData.voxelStats = handle.stats;
  handle.object3D.userData.facialExpressions = FACIAL_EXPRESSIONS;
  return handle;
}

/* ==========================================================================
 * FROZEN ASSET ENTRY DESCRIPTOR & EXPORTS
 * ========================================================================== */

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.216, y: 0, z: -0.216 }),
  max: Object.freeze({ x: 0.216, y: 0.486, z: 0.216 }),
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
    tag: 'hero_head_exemplar',
    bounds: DEFAULT_BOUNDS,
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  packId: PACK_ID,
  name: '英雄标准精雕头模',
  nameEn: 'Hero Standard Sculpted Head',
  lore: '用于主角与核心人形角色头身比例与表情系统校准的高精度微体素标准头模，具备独立眼睑、眉弓与下颌关节及语义活眼材质分离。',
  category: 'creature',
  domain: 'fauna',
  baseClass: 'ArticulatedCreatureSculptBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'fauna',
    'hero',
    'avatar',
    'head_exemplar',
    'facial_rig',
    'micro_voxel',
  ]),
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
    maxPrimitives: 64,
    declaredPrimitives: 8,
    maxVertices: 8000,
    declaredVertices: 4800,
    maxDrawCalls: 6,
    declaredDrawCalls: 4,
    sharedMaterialKeys: Object.freeze(['opaque_voxel', 'skin_living', 'eye_cornea', 'eyelid_skin']),
    instanced: false,
    voxelSizeMeters: VOXEL_SIZE_METERS,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
  }),
  availableActions: AVAILABLE_ACTIONS,
  facialExpressions: FACIAL_EXPRESSIONS,
  eyeProfile,
  eyeSockets,
  intelligenceTier,
  emergentActions,
  creatureMeta: Object.freeze({
    rigCategory: 'biped',
    sizeTier: 'small',
    voxelSizeMeters: VOXEL_SIZE_METERS,
    plainNamingVerified: true,
    facialExpressions: FACIAL_EXPRESSIONS,
    eyeProfile,
    eyeSockets,
    intelligenceTier,
    emergentActions,
    colliders: COLLIDERS,
    animateStates: FACIAL_EXPRESSIONS,
  }),
  createInstance() {
    return new ArticulatedCreatureSculptBase({
      id: ASSET_ENTRY.id,
      name: ASSET_ENTRY.name,
      nameEn: ASSET_ENTRY.nameEn,
      lore: ASSET_ENTRY.lore,
      tags: [...ASSET_ENTRY.tags],
      rigCategory: 'biped',
      voxelSize: VOXEL_SIZE_METERS,
      buildRigFn() {
        return buildHeroHeadStandardRig(ASSET_ENTRY.id, {});
      },
      animateRigFn(rigHandle, animState = 'neutral', elapsed = 0) {
        if (rigHandle && typeof rigHandle.animate === 'function') {
          return rigHandle.animate(elapsed, animState);
        }
        return null;
      },
    });
  },
  buildVisual(ctx = {}) {
    const handle = buildHeroHeadStandardRig(ASSET_ENTRY.id, ctx);
    if (ctx.scope && typeof ctx.scope.onDispose === 'function' && !ctx.scope.disposed) {
      const rawDispose = handle.dispose.bind(handle);
      const cancel = ctx.scope.onDispose(rawDispose);
      handle.dispose = () => {
        cancel?.();
        rawDispose();
      };
    }
    return handle;
  },
  build(ctx = {}) {
    return ASSET_ENTRY.buildVisual(ctx);
  },
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
