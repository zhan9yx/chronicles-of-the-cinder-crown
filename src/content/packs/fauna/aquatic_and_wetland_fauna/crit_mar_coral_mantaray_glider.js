/**
 * @file src/content/packs/fauna/aquatic_and_wetland_fauna/crit_mar_coral_mantaray_glider.js
 * Coastal reef fauna: Coral Manta Glider (`crit_mar_coral_mantaray_glider`).
 * Biome target: `coastal_saltmarsh_harbor`.
 *
 * Pure-JS zero-three articulated voxel sculpt:
 * - Graceful coastal reef manta ray (`serpentine_aquatic`, 6 bones: `root`, `body`,
 *   `wing_l`, `wing_r`, `tail_0`, `tail_1`) with sweeping diamond pectoral wings,
 *   deep slate-cerulean dappled dorsal back (`scale` + `glaze` wet sheen), warm
 *   coral-peach wing edges, pale cream underside with recessed gill slits, and
 *   curled cephalic horn fins cradling the wide filter-feeding maw.
 * - Ventral resting keel grounded 2 voxels thick at y = 0..1 for LOD0 & LOD1 stability.
 * - Symmetric bilateral reef eyes (`eye_cornea`, 2 voxels deep) aligned for LOD1 parity.
 * - 9 drawCalls (<= 12), zero `matte_voxel` vertices.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { MASTER, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { NaturalFaunaSizeTierArchetypeBase } from '../../../../registry/PolymorphicBaseClasses.js';
import { createDefaultHumanoidExpressionSpec } from '../../shared/FacialExpressionContract.js';

export const ASSET_ID = 'crit_mar_coral_mantaray_glider';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_aquatic_and_wetland_fauna';
export const BIOME_ID = 'coastal_saltmarsh_harbor';
export const VOXEL_SIZE = 0.011;
export const VOXEL_SIZE_M = VOXEL_SIZE;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'swim',
  'special',
  'attack',
  'backstep',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

const PAL = Object.freeze({
  slateDeep: 0x152c38,
  slateDark: 0x1e3f52,
  slateMid: 0x28566d,
  cerulean: 0x35718c,
  ceruleanBright: 0x4b8fa8,
  dappleAqua: 0x76c2cc,
  dappleFoam: 0xaadfe2,
  dappleRim: 0x3d8299,
  coralDeep: 0xb85f52,
  coralMid: 0xd97d6c,
  coralEdge: 0xeba18f,
  bellyIvory: 0xeae5d6,
  bellyCream: 0xd7d0bd,
  bellyShade: 0xb9b8ad,
  bellyTipSlate: 0x7a929e,
  gillSlit: 0x112029,
  mawInterior: 0x182b36,
  barbCoral: 0x8f4e48,
  tailIndigo: 0x172b3b,
  eyeObsidian: 0x0f171f,
  eyeTeal: 0x3fa3b0,
  eyeGlint: 0xf4fcff,
});

const SHADE_MANTA_BACK = paint('ashlar', PAL.slateMid, { variance: 0.06 });
const SHADE_WET_GLAZE = paint('plaster', PAL.dappleAqua, { variance: 0.05 });

function hash3(x, y, z) {
  let n = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(z | 0, 2147483647);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

function makeSemanticPart(kernel, defaultMat) {
  kernel.bone('root', null, [0, 0, 0]);
  return (name, parent, pivot, lo, hi, drawFn) => {
    const dims = lo.map((n, i) => hi[i] - n + 1);
    const anchor = pivot.map((v, i) => v - lo[i]);
    kernel.bone(name, parent, pivot, dims, anchor, (g) => {
      const [ox, oy, oz] = lo;
      const point = (x, y, z, color, mat = defaultMat) => {
        if (color == null) return;
        const ix = Math.round(x) - ox;
        const iy = Math.round(y) - oy;
        const iz = Math.round(z) - oz;
        if (ix < 0 || iy < 0 || iz < 0 || ix >= g.dimX || iy >= g.dimY || iz >= g.dimZ) return;
        const c = typeof color === 'function' ? color(Math.round(x), Math.round(y), Math.round(z)) : color;
        if (c == null) return;
        g.set(ix, iy, iz, c, mat);
      };
      const ellipsoid = (cx, cy, cz, rx, ry, rz, shadeFn, mat = defaultMat) => {
        for (let z = Math.floor(cz - rz); z <= Math.ceil(cz + rz); z++) {
          for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
            for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
              const nx = (x - cx) / Math.max(0.5, rx);
              const ny = (y - cy) / Math.max(0.5, ry);
              const nz = (z - cz) / Math.max(0.5, rz);
              if (nx * nx + ny * ny + nz * nz > 1.0) continue;
              const res = typeof shadeFn === 'function' ? shadeFn(x, y, z, nx, ny, nz) : shadeFn;
              if (res == null) continue;
              if (typeof res === 'object' && 'color' in res) {
                point(x, y, z, res.color, res.mat || mat);
              } else {
                point(x, y, z, res, mat);
              }
            }
          }
        }
      };
      const rod = (nodes, shadeFn, mat = defaultMat) => {
        for (let i = 0; i < nodes.length - 1; i++) {
          const [x0, y0, z0, r0] = nodes[i];
          const [x1, y1, z1, r1] = nodes[i + 1];
          const steps = Math.max(6, Math.ceil(Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 2.5));
          for (let s = 0; s <= steps; s++) {
            const t = s / steps;
            const px = x0 + (x1 - x0) * t;
            const py = y0 + (y1 - y0) * t;
            const pz = z0 + (z1 - z0) * t;
            const r = r0 + (r1 - r0) * t;
            const ir = Math.ceil(r);
            for (let dz = -ir; dz <= ir; dz++) {
              for (let dy = -ir; dy <= ir; dy++) {
                for (let dx = -ir; dx <= ir; dx++) {
                  if (dx * dx + dy * dy + dz * dz <= r * r + 0.16) {
                    const wx = Math.round(px + dx);
                    const wy = Math.round(py + dy);
                    const wz = Math.round(pz + dz);
                    const res = typeof shadeFn === 'function' ? shadeFn(wx, wy, wz, t) : shadeFn;
                    if (res == null) continue;
                    if (typeof res === 'object' && 'color' in res) {
                      point(wx, wy, wz, res.color, res.mat || mat);
                    } else {
                      point(wx, wy, wz, res, mat);
                    }
                  }
                }
              }
            }
          }
        }
      };
      drawFn({ point, ellipsoid, rod, grid: g });
    });
  };
}

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: 0.25,
  nightGlow: 0.08,
  moodTint: 'reef_teal',
  nearLodMode: 'option_2',
  farLodMode: 'option_1',
  corneaMaterialId: 30,
  eyelidMaterialId: 31,
});

export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.099, 0.0, 0.022]),
      max: Object.freeze([-0.077, 0.022, 0.044]),
    }),
    center: Object.freeze([-0.088, 0.011, 0.033]),
    facing: Object.freeze([-1, 0, 0]),
    voxelSize: VOXEL_SIZE,
    pupilShape: 'Round',
    irisHex: '#3fa3b0',
    eyelidHex: '#1e3f52',
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.077, 0.0, 0.022]),
      max: Object.freeze([0.099, 0.022, 0.044]),
    }),
    center: Object.freeze([0.088, 0.011, 0.033]),
    facing: Object.freeze([1, 0, 0]),
    voxelSize: VOXEL_SIZE,
    pupilShape: 'Round',
    irisHex: '#3fa3b0',
    eyelidHex: '#1e3f52',
    nocturnal: false,
  }),
]);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'mobulid_manta',
  archetype: 'serpentine_aquatic',
  intelligenceTier: 'Medium',
  dignityTier: 'SereneGraceful',
});

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: VOXEL_SIZE,
  speciesRigTarget: 'coral_mantaray_glider',
  speciesClade: 'mobulid_manta',
  channels: {
    eyelids: { eyeWidthV: 2, eyeHeightV: 2, lashHex: '#0f171f', eyelidHex: '#1e3f52' },
    mouth: { bone: 'head', lipHex: '#d97d6c', backingHex: '#182b36' },
    overlays: { eyeGlow01: 0.06, eyeGlowHex: '#76c2cc' },
  },
});

export const MOTION_PROFILE = Object.freeze({
  archetype: 'aquatic',
  idle: 'prowl',
  strideHz: 0.85,
  breathHz: 0.45,
  breath: 0.015,
  sway: 0.042,
  tailLag: 0.68,
  crestLag: 0.12,
  intelligenceTier: 'Medium',
  emergentActions: Object.freeze(['glide', 'bank_turn', 'doze', 'flee_panic']),
  anatomicalPreset: 'fish',
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
});

export const MOTION_FIT = null;

// Symmetric organic coral-reef dapples across mantle back (mirrored via |x|)
function dappleIntensity(ax, z) {
  const spots = [
    [4.2, 6.5, 2.3],
    [8.0, 2.0, 2.6],
    [5.0, -3.8, 2.4],
    [13.5, 4.5, 2.7],
    [16.2, -1.5, 2.5],
    [12.0, -7.2, 2.1],
    [22.5, 1.0, 2.4],
    [24.0, -4.5, 2.0],
    [29.5, -1.8, 1.8],
    [3.5, -9.8, 1.9],
    [19.2, 5.2, 1.9],
  ];
  let best = 0;
  for (const [sx, sz, sr] of spots) {
    const d = Math.hypot(ax - sx, z - sz) / sr;
    if (d < 1.0) best = Math.max(best, 1.0 - d);
  }
  return best;
}

function shadeDorsal(x, y, z, ny, uWing = 0) {
  const ax = Math.abs(x);
  const n = hash3(ax, y, z);
  if (ny < -0.25) {
    if (uWing > 0.66) return n > 0.45 ? PAL.bellyTipSlate : PAL.bellyShade;
    if (uWing > 0.42) return n > 0.5 ? PAL.bellyShade : PAL.bellyCream;
    return n > 0.38 ? PAL.bellyIvory : PAL.bellyCream;
  }
  const dap = dappleIntensity(ax, z);
  if (dap > 0.48) {
    return {
      color: dap > 0.72 ? PAL.dappleFoam : SHADE_WET_GLAZE(ax, y, z),
      mat: 'glaze',
    };
  }
  if (dap > 0.18) return PAL.dappleRim;
  // Crisp pale aqua chevron band behind cephalic shoulders
  const shoulderArc = Math.abs((ax * 0.48 + z) - 9.0);
  if (ax >= 4 && ax <= 20 && z >= -2 && shoulderArc < 1.35) {
    return n > 0.5 ? PAL.dappleAqua : PAL.ceruleanBright;
  }
  if (ax <= 1 && ny > 0.55) {
    return n > 0.55 ? PAL.slateDeep : PAL.slateDark;
  }
  if (uWing > 0.72) return n > 0.45 ? PAL.slateDeep : PAL.slateDark;
  if (ny > 0.62 && n > 0.52) return PAL.cerulean;
  return n > 0.62 ? PAL.slateDark : SHADE_MANTA_BACK(ax, y, z);
}

function buildWing(sideSign, point) {
  for (let ax = 7; ax <= 42; ax++) {
    const u = Math.max(0, Math.min(1, (ax - 8) / 34));
    // Sweeping falcon-curved leading arc and sleek tapering trailing crescent
    const zLead = 11.4 - 1.8 * u - 12.6 * Math.pow(u, 1.48);
    const zTrail = -13.8 + 6.2 * u + 4.4 * Math.pow(u, 1.72);
    const chord = Math.max(2.1, zLead - zTrail);
    // Graceful soaring dihedral arch rising outward cleanly above ground
    const yCenter = 4.6 + Math.sin(u * Math.PI * 0.78) * 4.4 + u * 2.2;
    const baseHalfH = Math.max(1.0, 2.55 * (1 - u * 0.60));
    for (let z = Math.floor(zTrail); z <= Math.ceil(zLead); z++) {
      const v = Math.max(0, Math.min(1, (z - zTrail) / chord));
      const thicknessFactor = 0.50 + 0.50 * Math.sin(Math.pow(v, 0.72) * Math.PI);
      const halfH = Math.max(0.95, baseHalfH * thicknessFactor);
      // Guarantee >= 2 voxels vertical thickness at every cell for LOD1 integrity
      const yMin = Math.floor(yCenter - halfH);
      const yMax = Math.max(yMin + 1, Math.ceil(yCenter + halfH));
      // Refined delicate coral-peach accent along outer margins & swept wingtips
      const isLeadingCoral = v > 0.92 && u > 0.34;
      const isTrailingCoral = v < 0.06 && u > 0.45;
      const isTipCoral = u > 0.91;
      for (let y = yMin; y <= yMax; y++) {
        const ny = (y - yCenter) / Math.max(0.5, halfH);
        const wx = sideSign * ax;
        if (isTipCoral && ny >= -0.1) {
          point(wx, y, z, u > 0.95 ? PAL.coralEdge : PAL.coralMid, 'scale');
        } else if (isLeadingCoral && ny >= 0.1) {
          point(wx, y, z, PAL.coralMid, 'scale');
        } else if (isTrailingCoral && ny >= 0.1) {
          point(wx, y, z, PAL.coralDeep, 'scale');
        } else {
          const res = shadeDorsal(wx, y, z, ny, u);
          if (typeof res === 'object' && 'color' in res) {
            point(wx, y, z, res.color, res.mat);
          } else {
            point(wx, y, z, res, 'scale');
          }
        }
      }
    }
  }
}

export function buildVisual(ctx = {}) {
  const kernel = rig(ASSET_ID, VOXEL_SIZE, 'serpentine_aquatic', ctx, {
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    ...(ctx.motionFit ? { motionFit: ctx.motionFit } : {}),
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
    lodStep: 2,
  });
  const part = makeSemanticPart(kernel, 'scale');

  // 1. BODY (broad diamond reef-manta core, curled cephalic horns, gill slits & symmetric eyes)
  part('body', 'root', [0, 6, 0], [-12, 0, -16], [12, 14, 22], ({ ellipsoid, rod, point }) => {
    for (let z = -14; z <= 14; z++) {
      const t = (z + 14) / 28;
      const rx = 5.4 + Math.sin(Math.pow(t, 0.85) * Math.PI) * 5.2;
      const ry = 2.6 + Math.sin(t * Math.PI) * 3.1;
      const cy = 5.2 + Math.sin(t * Math.PI) * 0.9;
      ellipsoid(0, cy, z, rx, ry, 0.95, (x, y, zz, _nx, ny) => {
        if (y <= 1 && Math.abs(x) <= 5) {
          return hash3(Math.abs(x), y, zz) > 0.45 ? PAL.bellyIvory : PAL.bellyCream;
        }
        return shadeDorsal(x, y, zz, ny, 0);
      }, 'scale');
    }

    // Broad ventral resting cushion / keel strictly grounded at y = 0..1 for LOD0 & LOD1 stability
    for (let z = -7; z <= 8; z++) {
      const hw = Math.round(4.6 - Math.abs(z - 0.5) * 0.25);
      for (let x = -hw; x <= hw; x++) {
        point(x, 0, z, hash3(Math.abs(x), 0, z) > 0.5 ? PAL.bellyCream : PAL.bellyShade, 'scale');
        point(x, 1, z, PAL.bellyIvory, 'scale');
      }
    }

    // Subtle sculpted dorsal ridge crest with wet glaze highlights
    for (let z = -11; z <= 10; z++) {
      const crestH = z >= -4 && z <= 6 ? 10 : 9;
      point(0, crestH, z, z % 4 === 0 ? PAL.dappleAqua : PAL.slateDeep, z % 4 === 0 ? 'glaze' : 'scale');
      point(-1, crestH - 1, z, PAL.slateDark, 'scale');
      point(1, crestH - 1, z, PAL.slateDark, 'scale');
    }

    // Wide recessed dark filter-feeding mouth cavern framing the front rim
    for (let x = -4; x <= 4; x++) {
      for (let y = 3; y <= 6; y++) {
        point(x, y, 13, PAL.mawInterior, 'scale');
        point(x, y, 14, y === 6 || y === 3 ? PAL.bellyCream : PAL.mawInterior, 'scale');
      }
    }

    // Recessed ventral gill slit rows (5 pairs on cream belly)
    for (const s of [-1, 1]) {
      for (let gIdx = 0; gIdx < 5; gIdx++) {
        const gz = -2 + gIdx * 2;
        const innerX = s * 2;
        const outerX = s * (5 - Math.floor(gIdx * 0.25));
        const x0 = Math.min(innerX, outerX);
        const x1 = Math.max(innerX, outerX);
        for (let x = x0; x <= x1; x++) {
          point(x, 1, gz, PAL.gillSlit, 'scale');
          point(x, 2, gz, PAL.bellyShade, 'scale');
        }
      }
    }
  });

  // 1b. ARTICULATED CEPHALIC HEAD (filter-feeding maw, curled cephalic horn fins & symmetric lateral eyes)
  part('head', 'body', [0, 6, 12], [-12, 2, 10], [12, 10, 22], ({ point, rod }) => {
    // Solid anterior cranial bridge uniting both cephalic lobes cleanly at LOD0 & LOD1
    for (let z = 10; z <= 14; z++) {
      for (let y = 3; y <= 7; y++) {
        for (let x = -7; x <= 7; x++) {
          const isMaw = z >= 13 && Math.abs(x) <= 4 && y >= 3 && y <= 6;
          const col = isMaw
            ? (z === 14 && (y === 6 || y === 3) ? PAL.bellyCream : PAL.mawInterior)
            : (y <= 3 ? PAL.bellyCream : (y >= 7 ? PAL.slateMid : PAL.slateDark));
          point(x, y, z, col, 'scale');
        }
      }
    }

    // Bilateral curled cephalic horn fins cradling the feeding maw & symmetric reef eyes!
    for (const s of [-1, 1]) {
      rod([
        [s * 7.2, 5.4, 10.5, 2.5],
        [s * 7.6, 5.3, 14.5, 2.2],
        [s * 6.8, 5.2, 18.2, 1.8],
        [s * 5.2, 5.8, 20.4, 1.4],
      ], (x, y, z, t) => {
        const inner = Math.abs(x) < 6.4 - t * 1.4;
        if (inner && z >= 14) return t > 0.65 ? PAL.coralEdge : PAL.bellyIvory;
        if (t > 0.72) return PAL.coralMid;
        return y >= 6 ? PAL.slateMid : PAL.slateDark;
      }, 'scale');

      // Raised lower cephalic rim curling slightly under the horn tip
      point(s * 5, 4, 19, PAL.coralDeep, 'scale');
      point(s * 6, 4, 18, PAL.coralMid, 'scale');

      // Dark slate orbital brow tucked cleanly above inner rim so eyes stay bright & un-occluded
      for (let z = 14; z <= 16; z++) {
        point(s * 7, 8, z, PAL.slateDeep, 'scale');
        point(s * 8, 8, z, PAL.slateDark, 'scale');
      }

      // Symmetric lateral coral-reef manta eyes (2x2 across y=6..7, z=14..15, proud outer face)
      // Placed on s*8..s*10 with bright teal iris at (y=6, z=14) so BOTH sides gleam at LOD1!
      for (let y = 6; y <= 7; y++) {
        for (let z = 14; z <= 15; z++) {
          const isGlint = y === 7 && z === 15;
          const isPupil = y === 7 && z === 14;
          const col = isGlint ? PAL.eyeGlint : isPupil ? PAL.eyeObsidian : 0x62d9e3;
          point(s * 7, y, z, col, 'eye_cornea');
          point(s * 8, y, z, col, 'eye_cornea');
          point(s * 9, y, z, col, 'eye_cornea');
          point(s * 10, y, z, col, 'eye_cornea');
        }
      }
    }
  });

  // 2-3. SWEEPING DIAMOND PECTORAL WINGS
  part('wing_l', 'body', [-8, 6, 2], [-44, 0, -18], [-7, 15, 14], ({ point }) => {
    buildWing(-1, point);
  });
  part('wing_r', 'body', [8, 6, 2], [7, 0, -18], [44, 15, 14], ({ point }) => {
    buildWing(1, point);
  });

  // 4. TAIL_0 (muscular tapering tail base + dorsal fin + pelvic flaps)
  part('tail_0', 'body', [0, 5, -13], [-7, 1, -28], [7, 12, -11], ({ ellipsoid, point }) => {
    for (let z = -26; z <= -12; z++) {
      const t = (z + 26) / 14;
      const rx = 1.65 + t * 2.8;
      const ry = 1.45 + t * 1.9;
      const cy = 4.9 + t * 0.4;
      ellipsoid(0, cy, z, rx, ry, 0.9, (x, y, zz, _nx, ny) => (
        ny < -0.35 ? PAL.bellyCream : (zz < -21 ? PAL.tailIndigo : shadeDorsal(x, y, zz, ny, 0.2))
      ), 'scale');
    }

    // Small crisp triangular dorsal fin anchored atop tail root (2 voxels thick)
    for (let y = 7; y <= 11; y++) {
      const hFrac = (y - 7) / 4;
      const zFront = Math.round(-13 - hFrac * 2.8);
      const zBack = Math.round(-19 + hFrac * 1.2);
      for (let z = zBack; z <= zFront; z++) {
        const col = y === 11 || z === zBack ? PAL.coralMid : (z === zFront ? PAL.slateDark : PAL.slateMid);
        point(0, y, z, col, 'scale');
        point(-1, y, z, PAL.slateDark, 'scale');
      }
    }

    // Bilateral pale-edged pelvic fins flanking the tail root
    for (const s of [-1, 1]) {
      for (let z = -19; z <= -13; z++) {
        const span = Math.round(3 + (z + 19) * 0.4);
        for (let ax = 3; ax <= span; ax++) {
          point(s * ax, 3, z, ax === span ? PAL.coralDeep : PAL.slateMid, 'scale');
          point(s * ax, 2, z, PAL.bellyCream, 'scale');
        }
      }
    }
  });

  // 5. TAIL_1 (long sweeping whip tail kept >= 2x2 thick for LOD1 survival)
  part('tail_1', 'tail_0', [0, 5, -24], [-3, 1, -50], [3, 11, -22], ({ rod, point }) => {
    rod([
      [0, 4.8, -23.5, 1.5],
      [0, 5.2, -31.0, 1.25],
      [0, 6.2, -39.5, 1.15],
      [0, 7.6, -47.5, 1.1],
    ], (_x, y, z, t) => {
      if (t > 0.78) return PAL.tailIndigo;
      return y >= 6 ? PAL.slateDark : PAL.slateDeep;
    }, 'scale');

    // Subtle coral-brown dorsal barb spine nod near whip base
    for (let z = -31; z <= -28; z++) {
      point(0, 7, z, z === -30 ? PAL.coralEdge : PAL.barbCoral, 'scale');
      point(0, 6, z, PAL.barbCoral, 'scale');
    }
  });

  const handle = kernel.complete();
  const baseAnimate = handle.animate.bind(handle);
  handle.animate = (timeSec, action = 'idle', params) => {
    const t = Number.isFinite(timeSec) ? timeSec : 0;
    const act = String(action || 'idle').toLowerCase();
    const res = baseAnimate(t, action, params);
    const isSwim = act === 'walk' || act === 'run' || act === 'swim';
    const freq = act === 'run' ? 4.2 : isSwim ? 2.4 : 1.35;
    const amp = act === 'special' || act === 'attack' ? 0.34 : isSwim ? 0.25 : 0.14;
    const body = handle.joints.body;
    const head = handle.joints.head;
    const wingL = handle.joints.wing_l;
    const wingR = handle.joints.wing_r;
    const tail0 = handle.joints.tail_0;
    const tail1 = handle.joints.tail_1;
    if (body) {
      body.rotation.x = 0.045 * Math.sin(t * freq - 0.5) + (act === 'attack' ? -0.10 : 0);
      body.rotation.z = (isSwim ? 0.055 : 0.025) * Math.sin(t * (freq * 0.6));
      body.rotation.y = (isSwim ? 0.05 : 0.025) * Math.sin(t * (freq * 0.5) + 0.4);
    }
    if (head) {
      if (act === 'preen') {
        head.rotation.y = -0.36 + 0.10 * Math.sin(t * 2.8);
        head.rotation.x = 0.24 + 0.08 * Math.sin(t * 5.6);
        head.rotation.z = -0.12;
      } else {
        head.rotation.x = 0.03 * Math.cos(t * freq) + (act === 'attack' ? -0.12 : 0);
        head.rotation.y = 0.08 * Math.sin(t * (freq * 0.7));
        head.rotation.z = 0;
      }
    }
    const wave = Math.sin(t * freq);
    const twist = 0.11 * Math.cos(t * freq);
    if (wingL) {
      if (act === 'preen') {
        wingL.rotation.z = -0.44 - 0.12 * Math.sin(t * 2.8);
        wingL.rotation.x = 0.12;
      } else {
        wingL.rotation.z = -amp * wave;
        wingL.rotation.x = twist;
      }
    }
    if (wingR) {
      if (act === 'preen') {
        wingR.rotation.z = 0.16 + 0.05 * Math.sin(t * 1.4);
        wingR.rotation.x = 0.04;
      } else {
        wingR.rotation.z = amp * wave;
        wingR.rotation.x = twist;
      }
    }
    if (tail0) {
      tail0.rotation.x = (isSwim ? 0.16 : 0.09) * Math.sin(t * freq - 1.1);
      tail0.rotation.y = (isSwim ? 0.14 : 0.07) * Math.sin(t * (freq * 0.7) - 0.9);
    }
    if (tail1) {
      tail1.rotation.x = (isSwim ? 0.24 : 0.13) * Math.sin(t * freq - 1.9);
      tail1.rotation.y = (isSwim ? 0.22 : 0.11) * Math.sin(t * (freq * 0.7) - 1.6);
    }
    return res;
  };
  handle.availableActions = AVAILABLE_ACTIONS;
  handle.groundOffsetY = 0;
  handle.expressionSpec = EXPRESSION_SPEC;
  handle.speciesTaxonomy = SPECIES_TAXONOMY;
  handle.eyeSockets = EYE_SOCKETS;
  return handle;
}

export function build(ctx = {}) {
  return buildVisual(ctx);
}

export function buildAtomicBuffers(ctx = {}) {
  const handle = buildVisual(ctx);
  const buffers = [];
  const boneNames = [];
  function collect(node, ox = 0, oy = 0, oz = 0) {
    const px = ox + (node.position?.x ?? node.pivotLocal?.x ?? 0);
    const py = oy + (node.position?.y ?? node.pivotLocal?.y ?? 0);
    const pz = oz + (node.position?.z ?? node.pivotLocal?.z ?? 0);
    if (node.name) boneNames.push(node.name);
    for (const buf of node.buffers || []) {
      const positions = new Float32Array(buf.positions.length);
      for (let i = 0; i < buf.positions.length; i += 3) {
        positions[i] = buf.positions[i] + px;
        positions[i + 1] = buf.positions[i + 1] + py;
        positions[i + 2] = buf.positions[i + 2] + pz;
      }
      buffers.push({
        ...buf,
        boneName: node.name,
        positions,
        normals: new Float32Array(buf.normals),
        colors: new Float32Array(buf.colors),
        indices: buf.indices instanceof Uint32Array ? new Uint32Array(buf.indices) : new Uint16Array(buf.indices),
      });
    }
    for (const child of node.children || []) collect(child, px, py, pz);
  }
  collect(handle.object3D);
  return {
    assetId: ASSET_ID,
    buffers,
    bounds: handle.bounds,
    stats: handle.stats,
    joints: handle.joints,
    boneNames,
  };
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.4675, y: 0.0, z: -0.385 }),
  max: Object.freeze({ x: 0.4675, y: 0.143, z: 0.385 }),
});

export function createInstance() {
  return new NaturalFaunaSizeTierArchetypeBase({
    id: ASSET_ID,
    name: '礁翼蝠鲼',
    nameEn: 'Coral Manta Glider',
    lore: '滑翔于海岸盐沼与近礁浅湾的灰蓝蝠鲼，宽阔菱翼缀着浅青云斑与淡珊瑚边纹，腹面雪白洁净，卷曲头鳍优雅敛拢于口前。',
    icon: `icon_${ASSET_ID}`,
    tags: Object.freeze(['fauna', 'small_fauna', 'coastal', 'manta', 'ray', 'coastal_saltmarsh_harbor', 'aquatic']),
    sizeTier: 'small_fauna',
    bodySizeM: 0.72,
    rigCategory: 'serpentine_aquatic',
    voxelSize: VOXEL_SIZE,
    habitatMedium: 'marine_pelagic',
    dietType: 'filter_feeder',
    enforcePlainNaming: true,
    buildRigFn: () => buildVisual(),
  });
}

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  id: ASSET_ID,
  i18nKey: `pack.aquatic_wetland.fauna.${ASSET_ID}.name`,
  i18nLoreKey: `pack.aquatic_wetland.fauna.${ASSET_ID}.lore`,
  name: '礁翼蝠鲼',
  nameEn: 'Coral Manta Glider',
  lore: '滑翔于海岸盐沼与近礁浅湾的灰蓝蝠鲼，宽阔菱翼缀着浅青云斑与淡珊瑚边纹，腹面雪白洁净，卷曲头鳍优雅敛拢于口前。',
  category: 'fauna',
  subCategory: 'coastal_reef_manta',
  domain: 'fauna',
  baseClass: 'NaturalFaunaSizeTierArchetypeBase',
  craftTier: MASTER,
  biomeId: BIOME_ID,
  tags: Object.freeze(['fauna', 'small_fauna', 'coastal', 'manta', 'ray', 'coastal_saltmarsh_harbor', 'aquatic']),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  bounds: DEFAULT_BOUNDS,
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  availableActions: AVAILABLE_ACTIONS,
  speciesTaxonomy: SPECIES_TAXONOMY,
  expressionSpec: EXPRESSION_SPEC,
  eyeSockets: EYE_SOCKETS,
  buildVisual,
  build,
  buildAtomicBuffers,
  createInstance,
});

export default ASSET_ENTRY;
