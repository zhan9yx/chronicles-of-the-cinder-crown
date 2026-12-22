/**
 * @file src/content/packs/labyrinth_structures/deepwell_secret_floors_and_bosses/p5r_frostmarrow_quill_scale.js
 * Phase 5 Wave P5A23 Craft - c9_dws_rel_frostmarrow_quill_scale (霜髓棘鳞遗物 / Frostmarrow Quill Scale).
 * High-precision hard-surface micro-voxel deepwell secret-floor boss relic sculpted at 1/80m
 * (0.0125m) grain: three imbricated tiers of shingled frost-blue armored scales resting in a
 * forged-silver clasp cradle with twin hollowed anchor rings (`g.clear()`), sprouting seven
 * sweeping hollow frost-bone quill spines (`g.clear()` hollowed marrow flutes) banded with
 * forged-silver clasp collars (`metallic_forged`), radiating luminous ice-blue frostmarrow glow
 * (`emissive_rune`) from within the marrow channels and terminating in faceted glacial ice-prism
 * tips (`translucent_crystal`), grounded stably at y = 0, groundOffsetY = 0.
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_dws_rel_frostmarrow_quill_scale';
export const id = entryId;

const VS = 1 / 80; // 0.0125m per voxel
const DIM_X = 56;
const DIM_Y = 56;
const DIM_Z = 60;

const CX = 28;
const CZ = 30;

const SIZE_M = Object.freeze([0.5125, 0.575, 0.4876]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['boss_relic', 'deepwell_secret', 'frostmarrow_scale', 'ice_quill', 'portable']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: SIZE_M,
      }),
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: SIZE_M,
      }),
      Object.freeze({
        kind: 'cargo',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: SIZE_M,
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  category: 'boss_relic',
  style: 'deepwell_frostmarrow',
  portable: true,
  sizeM: SIZE_M,
  interactionSockets: Object.freeze([]),
});

const PAL = Object.freeze({
  // Deep frost-slate plinth & scale shadow tones (stone_ashlar)
  slateDeep: 0x162030,
  scaleAbyss: 0x102542,
  scaleNavy: 0x1a3b66,

  // Shingled frost-blue armored scale plates (chitin_shell)
  scaleCobalt: 0x255894,
  scaleCerulean: 0x3b82c4,
  scaleFrost: 0x7ab8eb,
  scaleRimIce: 0xbce3fc,

  // Hollow frost-bone quill spines (bone_antler)
  boneShadow: 0x7d8a96,
  boneDark: 0xa6b3bf,
  boneIvory: 0xd8e0e6,
  boneGleam: 0xf0f6fa,

  // Forged-silver clasp rings & cradle bands (metallic_forged)
  silverDeep: 0x4b5563,
  silverMid: 0x808e9e,
  silverBright: 0xbac7d6,
  silverGleam: 0xe6eff7,

  // Luminous ice-blue frostmarrow core (emissive_rune)
  marrowDeep: 0x0284c7,
  marrowCyan: 0x38bdf8,
  marrowCore: 0xe0f7ff,

  // Glacial ice-prism quill tips (translucent_crystal)
  iceCrystalMid: 0x67e8f9,
  iceCrystalBright: 0xcffafe,
});

function hash3(x, y, z) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = ((h ^ (h >> 13)) * 1274126177) | 0;
  return ((h ^ (h >> 16)) >>> 0) / 4294967295;
}

function setMat(g, x, y, z, color, mat = 'stone_ashlar') {
  const xi = Math.round(x);
  const yi = Math.round(y);
  const zi = Math.round(z);
  if (xi < 0 || xi >= DIM_X || yi < 0 || yi >= DIM_Y || zi < 0 || zi >= DIM_Z) return;
  g.set(xi, yi, zi, color, mat);
}

function clearAt(g, x, y, z) {
  const xi = Math.round(x);
  const yi = Math.round(y);
  const zi = Math.round(z);
  if (xi < 0 || xi >= DIM_X || yi < 0 || yi >= DIM_Y || zi < 0 || zi >= DIM_Z) return;
  g.clear(xi, yi, zi);
}

function evalQuad(p0, p1, p2, t) {
  const u = 1 - t;
  return [
    u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0],
    u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1],
    u * u * p0[2] + 2 * u * t * p1[2] + t * t * p2[2],
  ];
}

function evalQuadTangent(p0, p1, p2, t) {
  const u = 1 - t;
  const dx = 2 * u * (p1[0] - p0[0]) + 2 * t * (p2[0] - p1[0]);
  const dy = 2 * u * (p1[1] - p0[1]) + 2 * t * (p2[1] - p1[1]);
  const dz = 2 * u * (p1[2] - p0[2]) + 2 * t * (p2[2] - p1[2]);
  const len = Math.hypot(dx, dy, dz) || 1;
  return [dx / len, dy / len, dz / len];
}

function cross(a, b) {
  return [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
}

function normalize(v) {
  const len = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / len, v[1] / len, v[2] / len];
}

/**
 * Low chamfered frost-slate base & forged-silver clasp cradle (y = 0..10)
 * with twin hollowed silver carry/anchor rings (g.clear()).
 */
function buildSilverClaspCradle(g) {
  // Grounded octagonal frost-slate base pad (y = 0..2)
  for (let y = 0; y <= 2; y++) {
    const rx = 14 - y;
    const rz = 13 - y;
    for (let x = CX - rx; x <= CX + rx; x++) {
      for (let z = CZ - rz; z <= CZ + rz; z++) {
        const nx = (x - CX) / rx;
        const nz = (z - CZ) / rz;
        if (nx * nx + nz * nz > 1.0) continue;
        const isRim = nx * nx + nz * nz > 0.74;
        const col = y === 0
          ? PAL.slateDeep
          : isRim
            ? PAL.silverMid
            : PAL.scaleAbyss;
        const mat = isRim && y >= 1 ? 'metallic_forged' : 'stone_ashlar';
        setMat(g, x, y, z, col, mat);
      }
    }
  }

  // Sculpted forged-silver clasp ring band gripping the lower scale cluster (y = 3..9)
  for (let y = 3; y <= 9; y++) {
    const t = (y - 3) / 6;
    const rx = 12.2 + t * 2.2;
    const rz = 11.4 + t * 1.8;
    for (let a = 0; a < 72; a++) {
      const ang = (a / 72) * Math.PI * 2;
      const px = CX + Math.cos(ang) * rx;
      const pz = CZ + Math.sin(ang) * rz;
      // Only full band on y = 3..5, sculpted prongs rising on y = 6..9
      const isProng = a % 12 === 0 || a % 12 === 1 || a % 12 === 11;
      if (y > 5 && !isProng) continue;

      const isRib = a % 6 === 0;
      const col = y === 9
        ? PAL.silverGleam
        : isRib
          ? PAL.silverBright
          : y === 3
            ? PAL.silverDeep
            : PAL.silverMid;
      setMat(g, px, y, pz, col, 'metallic_forged');
      // Inner backing voxel for solid structural grip
      const ix = CX + Math.cos(ang) * (rx - 1.1);
      const iz = CZ + Math.sin(ang) * (rz - 1.1);
      setMat(g, ix, y, iz, PAL.silverDeep, 'metallic_forged');
    }
  }

  // Twin forged-silver lateral clasp rings with hollowed apertures (g.clear())
  for (const side of [-1, 1]) {
    const ringX = CX + side * 15;
    const ringY = 6;
    const ringZ = CZ;
    for (let dy = -3; dy <= 3; dy++) {
      for (let dz = -3; dz <= 3; dz++) {
        const d2 = dy * dy + dz * dz;
        if (d2 > 10.5) continue;
        if (d2 <= 3.2) {
          clearAt(g, ringX, ringY + dy, ringZ + dz);
          clearAt(g, ringX + side, ringY + dy, ringZ + dz);
        } else {
          const col = dy > 1 ? PAL.silverGleam : dy < -1 ? PAL.silverDeep : PAL.silverBright;
          setMat(g, ringX, ringY + dy, ringZ + dz, col, 'metallic_forged');
          setMat(g, ringX - side, ringY + dy, ringZ + dz, PAL.silverMid, 'metallic_forged');
        }
      }
    }
    // Bridge lug connecting clasp ring to cradle band
    for (let dx = 1; dx <= 3; dx++) {
      setMat(g, CX + side * (12 + dx), 5, CZ, PAL.silverMid, 'metallic_forged');
      setMat(g, CX + side * (12 + dx), 6, CZ, PAL.silverBright, 'metallic_forged');
    }
  }
}

/**
 * Draws a single sculpted teardrop/hexagonal armored frost-blue scale plate
 * tilted outward along a local normal with beveled edges, dorsal keel, and glowing marrow seam.
 */
function buildScalePlate(g, opts) {
  const { cx, cy, cz, yaw, pitch, len, halfW, thick, tier } = opts;
  const cyaw = Math.cos(yaw);
  const syaw = Math.sin(yaw);
  const cp = Math.cos(pitch);
  const sp = Math.sin(pitch);

  // Local axes: fwd (along scale length), right (across width), up (thickness normal)
  const fwd = [syaw * cp, sp, cyaw * cp];
  const right = [cyaw, 0, -syaw];
  const up = normalize(cross(right, fwd));

  const stepsU = Math.ceil(len * 2.2);
  const stepsV = Math.ceil(halfW * 2.4);

  for (let iu = 0; iu <= stepsU; iu++) {
    const u = iu / stepsU; // 0 = root, 1 = pointed tip
    // Teardrop / hexagonal scale width envelope
    const wEnv = u < 0.35
      ? 0.55 + (u / 0.35) * 0.45
      : Math.max(0.08, Math.pow(1 - (u - 0.35) / 0.65, 0.85));
    const curW = halfW * wEnv;

    for (let iv = -stepsV; iv <= stepsV; iv++) {
      const vNorm = iv / Math.max(1, stepsV);
      if (Math.abs(vNorm) > 1.0) continue;
      const v = vNorm * curW;

      // Subtle convex arch across scale width + raised dorsal ridge
      const arch = (1 - vNorm * vNorm) * 1.15;
      const keel = Math.abs(vNorm) < 0.16 && u > 0.12 && u < 0.9 ? 0.85 : 0;
      const localThick = Math.max(1.2, thick * (1 - u * 0.45) + keel);

      for (let it = 0; it <= Math.ceil(localThick); it++) {
        const wOff = it - 0.4 + arch;
        const px = cx + fwd[0] * (u * len) + right[0] * v + up[0] * wOff;
        const py = cy + fwd[1] * (u * len) + right[1] * v + up[1] * wOff;
        const pz = cz + fwd[2] * (u * len) + right[2] * v + up[2] * wOff;

        const isOuterEdge = Math.abs(vNorm) > 0.82 || u > 0.86;
        const isRootSeam = u < 0.14 && it <= 1;
        const isKeelTop = keel > 0 && it >= Math.floor(localThick);
        const n = hash3(Math.round(px), Math.round(py), Math.round(pz));

        let col;
        let mat = 'chitin_shell';

        if (isRootSeam && tier >= 1) {
          col = n > 0.5 ? PAL.marrowCyan : PAL.marrowDeep;
          mat = 'emissive_rune';
        } else if (isKeelTop) {
          col = u > 0.6 ? PAL.scaleRimIce : PAL.scaleFrost;
        } else if (isOuterEdge) {
          col = u > 0.72 ? PAL.scaleRimIce : PAL.scaleFrost;
        } else if (it === 0) {
          col = PAL.scaleAbyss;
        } else {
          if (tier === 0) {
            col = n > 0.6 ? PAL.scaleCobalt : PAL.scaleNavy;
          } else if (tier === 1) {
            col = n > 0.55 ? PAL.scaleCerulean : PAL.scaleCobalt;
          } else {
            col = n > 0.5 ? PAL.scaleFrost : PAL.scaleCerulean;
          }
        }
        setMat(g, px, py, pz, col, mat);
      }
    }
  }
}

/**
 * Builds the solid central frostmarrow core body and three shingled tiers of frost-blue scales.
 */
function buildShingledScaleCluster(g) {
  // Solid internal frost-marrow & deep-scale core binding all tiers to the cradle (y = 3..24)
  for (let y = 3; y <= 24; y++) {
    const t = (y - 3) / 21;
    const rx = 11.2 * (1 - t * 0.42);
    const rz = 10.4 * (1 - t * 0.35);
    const zShift = -t * 3.5;
    for (let x = Math.floor(CX - rx); x <= Math.ceil(CX + rx); x++) {
      for (let z = Math.floor(CZ + zShift - rz); z <= Math.ceil(CZ + zShift + rz); z++) {
        const dx = (x - CX) / rx;
        const dz = (z - (CZ + zShift)) / rz;
        const r2 = dx * dx + dz * dz;
        if (r2 > 1.0) continue;
        const n = hash3(x, y, z);
        if (r2 > 0.78 && y > 8) {
          const col = n > 0.65 ? PAL.marrowCyan : n > 0.25 ? PAL.marrowDeep : PAL.scaleNavy;
          const mat = n > 0.25 ? 'emissive_rune' : 'chitin_shell';
          setMat(g, x, y, z, col, mat);
        } else {
          setMat(g, x, y, z, n > 0.5 ? PAL.scaleNavy : PAL.scaleAbyss, 'chitin_shell');
        }
      }
    }
  }

  // Tier 0: 5 broad lower anchor scales fanning around the front & flanks
  const tier0Angles = [-1.25, -0.62, 0, 0.62, 1.25];
  for (const yaw of tier0Angles) {
    buildScalePlate(g, {
      cx: CX + Math.sin(yaw) * 7.5,
      cy: 6,
      cz: CZ + Math.cos(yaw) * 6.5,
      yaw,
      pitch: 0.42,
      len: 13.5,
      halfW: 5.4,
      thick: 2.2,
      tier: 0,
    });
  }

  // Tier 1: 4 larger overlapping mid-ridge scales tilted steeper
  const tier1Angles = [-0.95, -0.32, 0.32, 0.95];
  for (const yaw of tier1Angles) {
    buildScalePlate(g, {
      cx: CX + Math.sin(yaw) * 5.2,
      cy: 12,
      cz: CZ - 1.2 + Math.cos(yaw) * 4.8,
      yaw,
      pitch: 0.68,
      len: 14.5,
      halfW: 5.2,
      thick: 2.4,
      tier: 1,
    });
  }

  // Tier 2: 3 upper crown scales shielding the quill roots
  const tier2Angles = [-0.55, 0, 0.55];
  for (const yaw of tier2Angles) {
    buildScalePlate(g, {
      cx: CX + Math.sin(yaw) * 3.0,
      cy: 18,
      cz: CZ - 3.0 + Math.cos(yaw) * 2.5,
      yaw,
      pitch: 0.92,
      len: 12.5,
      halfW: 4.5,
      thick: 2.2,
      tier: 2,
    });
  }

  // Rear protective fan scales wrapping the back of the relic
  for (const yaw of [Math.PI - 0.55, Math.PI, Math.PI + 0.55]) {
    buildScalePlate(g, {
      cx: CX + Math.sin(yaw) * 6.0,
      cy: 8,
      cz: CZ + Math.cos(yaw) * 6.0,
      yaw,
      pitch: 0.55,
      len: 12.0,
      halfW: 5.0,
      thick: 2.2,
      tier: 0,
    });
  }
}

/**
 * Sweeps a single slender, curved, hollow bone-quill spine along a quadratic Bezier path:
 * - Pale ivory/frost-bone outer shell
 * - Forged-silver containment clasp collar near the root (metallic_forged)
 * - Hollowed marrow bore along the front-upper flute via g.clear() exposing the glowing
 *   ice-blue frostmarrow core (emissive_rune)
 * - Faceted translucent glacial ice-prism apex tip (translucent_crystal)
 */
function buildHollowBoneQuill(g, p0, p1, p2, baseRadius, steps) {
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const pos = evalQuad(p0, p1, p2, t);
    const tang = evalQuadTangent(p0, p1, p2, t);
    const refUp = Math.abs(tang[1]) > 0.92 ? [1, 0, 0] : [0, 1, 0];
    const side = normalize(cross(tang, refUp));
    const up = normalize(cross(side, tang));

    // Smooth taper from stout root to needle-sharp ice-prism tip
    const r = Math.max(0.55, baseRadius * Math.pow(1 - t, 0.72));
    const isClasp = t >= 0.12 && t <= 0.22;
    const isIceTip = t >= 0.78;
    const isHollowZone = t >= 0.25 && t <= 0.74 && r >= 1.5;

    const rBound = Math.ceil(r + (isClasp ? 0.9 : 0.2));

    for (let a = -rBound; a <= rBound; a++) {
      for (let b = -rBound; b <= rBound; b++) {
        const dist = Math.hypot(a, b);
        const effR = isClasp ? r + 0.75 : r;
        if (dist > effR) continue;

        const px = pos[0] + side[0] * a + up[0] * b;
        const py = pos[1] + side[1] * a + up[1] * b;
        const pz = pos[2] + side[2] * a + up[2] * b;

        if (isIceTip) {
          // Faceted glacial ice-prism tip
          const col = t > 0.9 ? PAL.marrowCore : dist < effR * 0.45 ? PAL.iceCrystalBright : PAL.iceCrystalMid;
          const mat = t > 0.9 ? 'emissive_rune' : 'translucent_crystal';
          setMat(g, px, py, pz, col, mat);
        } else if (isClasp) {
          // Forged-silver clasp collar binding the quill shaft
          const isRim = t < 0.145 || t > 0.195;
          const col = isRim ? PAL.silverGleam : b > 0 ? PAL.silverBright : PAL.silverMid;
          setMat(g, px, py, pz, col, 'metallic_forged');
        } else if (isHollowZone && b > 0.35 && Math.abs(a) < r * 0.58) {
          // Carve open the hollow marrow flute on the upper-front face via g.clear()
          clearAt(g, px, py, pz);
        } else if (isHollowZone && dist < r * 0.45) {
          // Luminous ice-blue frostmarrow core glowing inside the hollow bone quill
          const col = dist < r * 0.22 ? PAL.marrowCore : PAL.marrowCyan;
          setMat(g, px, py, pz, col, 'emissive_rune');
        } else {
          // Hard frost-bone outer quill wall with subtle longitudinal striation
          const col = b > 0.5
            ? PAL.boneGleam
            : b > -0.4
              ? PAL.boneIvory
              : dist > effR * 0.75
                ? PAL.boneDark
                : PAL.boneShadow;
          setMat(g, px, py, pz, col, 'bone_antler');
        }
      }
    }
  }
}

/**
 * Sprouts seven sweeping hollow bone-quill spines from the dorsal scale ridges.
 */
function buildQuillFan(g) {
  // 1. Dominant central grand frostmarrow quill
  buildHollowBoneQuill(
    g,
    [CX, 16, CZ - 1],
    [CX, 35, CZ - 7],
    [CX, 52, CZ - 19],
    3.1,
    54
  );

  // 2 & 3. Tall flanking inner quills
  for (const side of [-1, 1]) {
    buildHollowBoneQuill(
      g,
      [CX + side * 4.5, 15, CZ],
      [CX + side * 11.5, 32, CZ - 6],
      [CX + side * 18.5, 47, CZ - 16],
      2.65,
      48
    );
  }

  // 4 & 5. Mid-sweep wing quills
  for (const side of [-1, 1]) {
    buildHollowBoneQuill(
      g,
      [CX + side * 7.5, 12, CZ + 2],
      [CX + side * 16.5, 25, CZ - 4],
      [CX + side * 23.5, 36, CZ - 13],
      2.3,
      42
    );
  }

  // 6 & 7. Lower flanking spur quills
  for (const side of [-1, 1]) {
    buildHollowBoneQuill(
      g,
      [CX + side * 8.5, 9, CZ + 5],
      [CX + side * 15.5, 16, CZ + 2],
      [CX + side * 21.0, 23, CZ - 5],
      1.95,
      34
    );
  }
}

/**
 * Dual-signature build entry point.
 */
export function build(idOrCtx = {}, maybeCtx) {
  const isStr = typeof idOrCtx === 'string';
  const resolvedId = isStr && idOrCtx.trim() ? idOrCtx : entryId;
  const ctx = (isStr ? maybeCtx : idOrCtx) || {};
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);

  buildSilverClaspCradle(g);
  buildShingledScaleCluster(g);
  buildQuillFan(g);

  g.pruneFloatingVoxels({ policy: 'ground' });
  typeof ctx.inspectGrid === "function" && ctx.inspectGrid(g, 'root');

  return finish(resolvedId, g, ctx, {
    atomicSpec,
    furnishingMeta,
    groundOffsetY: 0,
  });
}

export const buildVisual = build;

export default Object.freeze({
  id,
  entryId,
  name: '霜髓棘鳞遗物',
  nameEn: 'Frostmarrow Quill Scale',
  build,
  buildVisual,
  atomicSpec,
  furnishingMeta,
});
