/**
 * @file src/content/packs/fauna/volcanic_and_underdark_critters/crit_karst_blind_cave_newt.js
 * Underdark karst darkriver ambient critter: Blind Cave Newt (`crit_karst_blind_cave_newt`).
 * Biome target: `deepwell_salt_karst_darkriver`.
 *
 * Pure-JS zero-three articulated voxel sculpt:
 * - Pale pearlescent subterranean karst salamander (`skin_living`) with soft costal rib grooves
 *   and vestigial blind eye dimples.
 * - Signature delicate feathered crimson-rose external gill plumes (`feather`) fanning behind
 *   the spatulate head.
 * - Translucent pearly-aqua dorsal & paddle caudal fin ridge (`glass`) spanning `body`, `tail_0`,
 *   and `tail_1`.
 * - 4 slender delicate legs (`leg_fl`, `leg_fr`, `leg_bl`, `leg_br`) with splayed toes grounded
 *   strictly at y = 0..1.
 * - 9 bones (8 solid + `root`), 12 drawCalls (<= 12), zero `matte_voxel` vertices.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';
import { NaturalFaunaSizeTierArchetypeBase } from '../../../../registry/PolymorphicBaseClasses.js';
import { createDefaultHumanoidExpressionSpec } from '../../shared/FacialExpressionContract.js';

export const ASSET_ID = 'crit_karst_blind_cave_newt';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_volcanic_and_underdark_critters';
export const BIOME_ID = 'deepwell_salt_karst_darkriver';
export const VOXEL_SIZE = 0.0055;
export const VOXEL_SIZE_M = VOXEL_SIZE;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'swim',
  'special',
  'attack',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

const PAL = Object.freeze({
  pearlBright: 0xf2e8e4,
  pearlMid: 0xe6d3d0,
  pearlRose: 0xd9bfc2,
  pearlLavender: 0xcab6c8,
  bellyBlush: 0xedc6c4,
  bellyWarm: 0xe3aeb2,
  ribCrease: 0xc4a4ac,
  blindDimple: 0xb28792,
  mouthSeam: 0xaa808a,
  gillStem: 0xa12238,
  gillCrimson: 0xd43754,
  gillRose: 0xf0718a,
  gillTip: 0xf9abb8,
  finCore: 0xcfe8f2,
  finEdge: 0xe6f6fa,
  toeTip: 0xe0b2b8,
});

function hash3(x, y, z) {
  let n = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(z | 0, 2147483647);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

function shadePearlSkin(x, y, z, ny) {
  const n = hash3(x + 3, y + 7, z + 13);
  if (ny < -0.42) return n > 0.5 ? PAL.bellyBlush : PAL.bellyWarm;
  const rib = Math.sin(z * 1.15);
  if (Math.abs(ny) < 0.35 && rib > 0.72) return PAL.ribCrease;
  if (ny > 0.65) return n > 0.55 ? PAL.pearlBright : PAL.pearlLavender;
  return n > 0.52 ? PAL.pearlMid : PAL.pearlRose;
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
              const col = typeof shadeFn === 'function' ? shadeFn(x, y, z, nx, ny, nz) : shadeFn;
              if (col != null) point(x, y, z, col, mat);
            }
          }
        }
      };
      const rod = (nodes, shadeFn, mat = defaultMat) => {
        for (let i = 0; i < nodes.length - 1; i++) {
          const [x0, y0, z0, r0] = nodes[i];
          const [x1, y1, z1, r1] = nodes[i + 1];
          const steps = Math.max(4, Math.ceil(Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 2.5));
          for (let s = 0; s <= steps; s++) {
            const t = s / steps;
            const px = x0 + (x1 - x0) * t;
            const py = y0 + (y1 - y0) * t;
            const pz = z0 + (z1 - z0) * t;
            const r = r0 + (r1 - r0) * t;
            if (r <= 0.65) {
              const col = typeof shadeFn === 'function' ? shadeFn(Math.round(px), Math.round(py), Math.round(pz), t) : shadeFn;
              point(px, py, pz, col, mat);
            } else {
              const ir = Math.ceil(r);
              for (let dz = -ir; dz <= ir; dz++) {
                for (let dy = -ir; dy <= ir; dy++) {
                  for (let dx = -ir; dx <= ir; dx++) {
                    if (dx * dx + dy * dy + dz * dz <= r * r + 0.15) {
                      const wx = Math.round(px + dx);
                      const wy = Math.round(py + dy);
                      const wz = Math.round(pz + dz);
                      const col = typeof shadeFn === 'function' ? shadeFn(wx, wy, wz, t) : shadeFn;
                      point(wx, wy, wz, col, mat);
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
  nocturnalDilate: 0.0,
  nightGlow: 0.0,
  moodTint: 'blind_vestigial',
  nearLodMode: 'option_1',
  farLodMode: 'option_1',
  corneaMaterialId: 31,
  eyelidMaterialId: 31,
});

export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({ min: Object.freeze([-0.022, 0.0385, 0.099]), max: Object.freeze([-0.0165, 0.044, 0.1045]) }),
    center: Object.freeze([-0.01925, 0.04125, 0.10175]),
    facing: Object.freeze([-1, 0, 0]),
    voxelSize: VOXEL_SIZE,
    pupilShape: 'Round',
    irisHex: '#b28792',
    eyelidHex: '#e6d3d0',
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({ min: Object.freeze([0.0165, 0.0385, 0.099]), max: Object.freeze([0.022, 0.044, 0.1045]) }),
    center: Object.freeze([0.01925, 0.04125, 0.10175]),
    facing: Object.freeze([1, 0, 0]),
    voxelSize: VOXEL_SIZE,
    pupilShape: 'Round',
    irisHex: '#b28792',
    eyelidHex: '#e6d3d0',
    nocturnal: true,
  }),
]);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'lizardfolk_reptile',
  archetype: 'aquatic_swimmer',
  intelligenceTier: 'Instinct',
  dignityTier: 'SkittishPrey',
});

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: VOXEL_SIZE,
  speciesRigTarget: 'blind_cave_newt',
  speciesClade: 'lizardfolk_reptile',
  channels: {
    eyelids: { eyeWidthV: 1, eyeHeightV: 1, lashHex: '#b28792', eyelidHex: '#e6d3d0' },
    mouth: { bone: 'head', lipHex: '#aa808a', backingHex: '#8d5d6a' },
    overlays: { eyeGlow01: 0.0, eyeGlowHex: '#e6d3d0' },
  },
});

export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  idle: 'perch',
  strideHz: 2.1,
  breathHz: 0.75,
  breath: 0.015,
  sway: 0.06,
  tailLag: 0.72,
  crestLag: 0.3,
  intelligenceTier: 'Instinct',
  emergentActions: Object.freeze(['doze', 'sleep', 'flee_panic']),
  anatomicalPreset: 'canid',
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
});

export const MOTION_FIT = null;

function buildGillPlumes(point, rod) {
  // Three delicate feathered crimson-rose external gill stalks fanning off each side behind the head
  const tiers = [
    [11.2, 6.8, 12.6, 10.6, 7.6], // Upper grand plume
    [11.6, 5.8, 10.4, 10.0, 6.2], // Mid lush plume
    [12.0, 4.8, 7.6, 8.6, 5.0],   // Lower graceful plume
  ];
  for (const s of [-1, 1]) {
    for (const [zBase, yBase, yTip, xTip, zTip] of tiers) {
      rod([
        [s * 3.8, yBase, zBase, 0.78],
        [s * (xTip * 0.62), (yBase + yTip) * 0.5, (zBase + zTip) * 0.5, 0.68],
        [s * xTip, yTip, zTip, 0.56],
      ], (_x, _y, _z, t) => (t > 0.72 ? PAL.gillRose : t > 0.35 ? PAL.gillCrimson : PAL.gillStem), 'feather');

      // 6-connected feathered crimson-rose barbs growing smoothly off each gill rachis
      for (let i = 1; i <= 5; i++) {
        const t = i / 6;
        const bx = Math.round(s * (3.8 + (xTip - 3.8) * t));
        const by = Math.round(yBase + (yTip - yBase) * t);
        const bz = Math.round(zBase + (zTip - zBase) * t);
        point(bx, by + 1, bz, PAL.gillRose, 'feather');
        point(bx, by + 2, bz, PAL.gillTip, 'feather');
        point(bx, by - 1, bz, PAL.gillRose, 'feather');
        point(bx, by - 1, bz - 1, PAL.gillTip, 'feather');
      }
    }
  }
}

function buildSlenderNewtLeg(sideX, zBase, isFront, point, rod) {
  const s = sideX < 0 ? -1 : 1;
  const kneeX = s * 6.4;
  const kneeZ = isFront ? zBase + 1.4 : zBase - 1.4;
  const footX = s * 8.2;
  const footZ = isFront ? zBase + 3.2 : zBase - 1.6;

  rod([
    [s * 2.8, 4.4, zBase, 1.25],
    [kneeX, 3.6, kneeZ, 1.0],
    [footX, 1.2, footZ, 0.8],
  ], (x, y) => (y <= 2 ? PAL.toeTip : PAL.pearlMid), 'skin_living');

  // Delicate pale splayed amphibian digits grounded strictly at y = 0..1 (2 voxels thick)
  const fx = Math.round(footX);
  const fz = Math.round(footZ);
  point(fx, 0, fz, PAL.bellyWarm, 'skin_living');
  point(fx, 1, fz, PAL.pearlMid, 'skin_living');
  point(fx + s, 0, fz, PAL.toeTip, 'skin_living');
  point(fx + s, 1, fz, PAL.pearlBright, 'skin_living');

  const dirZ = isFront ? 1 : 0.7;
  for (const [tx, tz] of [
    [s * 2.2, dirZ * 1.8],
    [s * 1.4, dirZ * 2.8],
    [-s * 0.4, dirZ * 2.4],
  ]) {
    const px = Math.round(fx + tx);
    const pz = Math.round(fz + tz);
    point(px, 0, pz, PAL.toeTip, 'skin_living');
    point(px, 1, pz, PAL.pearlBright, 'skin_living');
    point(Math.round(fx + tx * 0.5), 0, Math.round(fz + tz * 0.5), PAL.bellyBlush, 'skin_living');
  }
}

export function buildVisual(ctx = {}) {
  const kernel = rig(ASSET_ID, VOXEL_SIZE, 'quadruped', ctx, {
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    ...(ctx.motionFit ? { motionFit: ctx.motionFit } : {}),
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
    lodStep: 2,
  });
  const part = makeSemanticPart(kernel, 'skin_living');

  // 1. BODY (elongated pale pearlescent salamander trunk + translucent dorsal fin ridge)
  part('body', 'root', [0, 5, 0], [-5, 2, -14], [5, 13, 12], ({ ellipsoid, point }) => {
    for (let z = -12; z <= 11; z++) {
      const t = (z + 12) / 23;
      const rx = 2.8 + Math.sin(t * Math.PI) * 1.3;
      const ry = 2.4 + Math.sin(t * Math.PI) * 0.9;
      const cy = 5.0 + Math.sin(t * Math.PI) * 0.5;
      ellipsoid(0, cy, z, rx, ry, 0.9, (x, y, zz, _nx, ny) => shadePearlSkin(x, y, zz, ny), 'skin_living');

      // Wavy translucent pearly-aqua dorsal fin ridge rising cleanly along spine
      if (z <= 9) {
        const finH = z >= 5 ? 1 : 2 + (Math.abs(z) % 4 === 0 ? 1 : 0);
        const topY = Math.round(cy + ry);
        for (let dy = 0; dy < finH; dy++) {
          point(0, topY + dy, z, dy === finH - 1 ? PAL.finEdge : PAL.finCore, 'glass');
        }
      }
    }
  });

  // 2. HEAD (flattened spatulate blind karst salamander head + feathered crimson-rose gills)
  part('head', 'body', [0, 6, 10], [-12, 2, 5], [12, 16, 26], ({ ellipsoid, point, rod }) => {
    for (let z = 10; z <= 24; z++) {
      const t = (z - 10) / 14;
      const rx = t < 0.35 ? 3.2 + t * 4.2 : 4.6 - Math.pow((t - 0.35) / 0.65, 1.4) * 2.4;
      const ry = t < 0.45 ? 2.7 - t * 0.4 : Math.max(1.25, 2.5 - (t - 0.45) * 2.2);
      const cy = 5.4 + (1 - t) * 0.5;
      ellipsoid(0, cy, z, rx, ry, 0.9, (x, y, zz, _nx, ny) => {
        if (ny < -0.5) return PAL.bellyBlush;
        if (z === 22 && Math.abs(x) === 1 && y >= 5) return PAL.mouthSeam;
        return hash3(x, y, zz) > 0.58 ? PAL.pearlBright : PAL.pearlMid;
      }, 'skin_living');
    }

    // Subtle soft mouth seam & tiny vestigial blind eye dimples under delicate brow lips
    for (const s of [-1, 1]) {
      for (let z = 16; z <= 23; z++) {
        const mx = z < 20 ? s * 3 : s * 2;
        point(mx, 4, z, PAL.mouthSeam, 'skin_living');
      }
      point(s * 3, 6, 19, PAL.blindDimple, 'skin_living');
      point(s * 3, 6, 18, PAL.pearlRose, 'skin_living');
      point(s * 3, 7, 19, PAL.pearlBright, 'skin_living');
      point(s * 3, 7, 18, PAL.pearlBright, 'skin_living');
    }

    // Signature delicate feathered crimson-rose external gill plumes behind the head
    buildGillPlumes(point, rod);
  });

  // 3. TAIL_0 (compressed proximal tail + translucent dorsal & ventral fins)
  part('tail_0', 'body', [0, 5, -12], [-4, 1, -26], [4, 13, -10], ({ ellipsoid, point }) => {
    for (let z = -24; z <= -11; z++) {
      const t = (z + 24) / 13;
      const rx = 1.6 + t * 1.3;
      const ry = 2.0 + t * 0.7;
      const cy = 5.0;
      ellipsoid(0, cy, z, rx, ry, 0.9, (x, y, zz, _nx, ny) => shadePearlSkin(x, y, zz, ny), 'skin_living');

      // Translucent dorsal & ventral fin ridge
      const dH = 2 + (t < 0.5 ? 1 : 0);
      for (let dy = 0; dy < dH; dy++) {
        point(0, Math.round(cy + ry) + dy, z, dy === dH - 1 ? PAL.finEdge : PAL.finCore, 'glass');
      }
      const vH = t < 0.6 ? 2 : 1;
      for (let dy = 1; dy <= vH; dy++) {
        point(0, Math.max(1, Math.round(cy - ry) - dy), z, dy === vH ? PAL.finEdge : PAL.finCore, 'glass');
      }
    }
  });

  // 4. TAIL_1 (tapered distal tail & wide translucent paddle caudal fin)
  part('tail_1', 'tail_0', [0, 5, -24], [-3, 1, -41], [3, 13, -22], ({ ellipsoid, point }) => {
    for (let z = -39; z <= -23; z++) {
      const t = (z + 39) / 16;
      const rx = Math.max(0.75, 0.6 + t * 1.2);
      const ry = Math.max(0.9, 0.8 + t * 1.4);
      const cy = 5.0;
      ellipsoid(0, cy, z, rx, ry, 0.9, (x, y, zz, _nx, ny) => (
        ny > 0.5 ? PAL.pearlBright : PAL.pearlMid
      ), 'skin_living');

      // Broad translucent paddle caudal fin tapering smoothly to rounded spear-leaf tip
      const bladeH = Math.round(Math.sin(Math.pow(t, 0.65) * Math.PI) * 3.8 + 0.6);
      for (let dy = 1; dy <= bladeH; dy++) {
        const yUp = Math.min(11, Math.round(cy + ry) + dy - 1);
        const yDn = Math.max(1, Math.round(cy - ry) - dy + 1);
        const col = dy === bladeH ? PAL.finEdge : PAL.finCore;
        point(0, yUp, z, col, 'glass');
        point(0, yDn, z, col, 'glass');
      }
    }
    point(0, 5, -40, PAL.finEdge, 'glass');
  });

  // 5-8. Four slender pale legs grounded strictly at y = 0..1
  part('leg_fl', 'body', [-3, 4, 7], [-12, 0, 4], [-1, 7, 15], ({ point, rod }) => {
    buildSlenderNewtLeg(-1, 7, true, point, rod);
  });
  part('leg_fr', 'body', [3, 4, 7], [1, 0, 4], [12, 7, 15], ({ point, rod }) => {
    buildSlenderNewtLeg(1, 7, true, point, rod);
  });
  part('leg_bl', 'body', [-3, 4, -7], [-12, 0, -13], [-1, 7, -3], ({ point, rod }) => {
    buildSlenderNewtLeg(-1, -7, false, point, rod);
  });
  part('leg_br', 'body', [3, 4, -7], [1, 0, -13], [12, 7, -3], ({ point, rod }) => {
    buildSlenderNewtLeg(1, -7, false, point, rod);
  });

  const handle = kernel.complete();
  const baseAnimate = handle.animate.bind(handle);
  handle.animate = (timeSec, action = 'idle', params) => {
    const t = Number.isFinite(timeSec) ? timeSec : 0;
    const act = String(action || 'idle').toLowerCase();
    const res = baseAnimate(t, action, params);
    const isSwim = act === 'swim' || act === 'special' || act === 'run';
    const isWalk = act === 'walk';
    const freq = isSwim ? 4.8 : isWalk ? 3.8 : 1.4;
    const amp = isSwim ? 0.34 : isWalk ? 0.16 : 0.10;

    const body = handle.joints.body;
    if (body) {
      body.position.y = body.pivotLocal.y + (isWalk ? 0.004 * Math.abs(Math.sin(t * freq)) : 0);
      body.rotation.y = (isSwim ? 0.14 : isWalk ? 0.06 : 0.02) * Math.sin(t * freq);
    }
    const head = handle.joints.head;
    if (head) {
      head.rotation.y = -amp * 0.55 * Math.sin(t * freq + 0.4);
      head.rotation.z = 0.03 * Math.sin(t * 2.2); // Gentle gill-plume breathing sway
    }
    const tail0 = handle.joints.tail_0;
    const tail1 = handle.joints.tail_1;
    if (tail0) tail0.rotation.y = amp * Math.sin(t * freq - 0.9);
    if (tail1) tail1.rotation.y = amp * 1.45 * Math.sin(t * freq - 1.8);
    if (isWalk || isSwim) {
      const legs = [
        ['leg_fl', 0],
        ['leg_br', 0.25],
        ['leg_fr', Math.PI],
        ['leg_bl', Math.PI + 0.25],
      ];
      for (const [k, ph] of legs) {
        const j = handle.joints[k];
        if (j) j.rotation.y = (isSwim ? -0.35 : 0.2) * Math.sin(t * freq + ph);
      }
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
  min: Object.freeze({ x: -0.062, y: 0.0, z: -0.22 }),
  max: Object.freeze({ x: 0.062, y: 0.085, z: 0.14 }),
});

export function createInstance() {
  return new NaturalFaunaSizeTierArchetypeBase({
    id: ASSET_ID,
    name: '岩洞粉鳃螈',
    nameEn: 'Blind Cave Newt',
    lore: '游弋于盐岩暗河中的珠白盲螈，头侧舒展三对羽状绯红肉鳃，半透明背鳍随水波轻盈摆动。',
    icon: `icon_${ASSET_ID}`,
    tags: Object.freeze(['fauna', 'tiny_critter', 'underdark', 'amphibian', 'newt', 'deepwell_salt_karst_darkriver', 'ambient_critter']),
    sizeTier: 'tiny_critter',
    bodySizeM: 0.35,
    rigCategory: 'quadruped',
    voxelSize: VOXEL_SIZE,
    habitatMedium: 'amphibious',
    dietType: 'insectivore',
    enforcePlainNaming: true,
    buildRigFn: () => buildVisual(),
  });
}

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  id: ASSET_ID,
  i18nKey: `pack.volc_udk.fauna.${ASSET_ID}.name`,
  i18nLoreKey: `pack.volc_udk.fauna.${ASSET_ID}.lore`,
  name: '岩洞粉鳃螈',
  nameEn: 'Blind Cave Newt',
  lore: '游弋于盐岩暗河中的珠白盲螈，头侧舒展三对羽状绯红肉鳃，半透明背鳍随水波轻盈摆动。',
  category: 'fauna',
  subCategory: 'ambient_underdark_amphibian',
  domain: 'fauna',
  baseClass: 'NaturalFaunaSizeTierArchetypeBase',
  craftTier: MASTER,
  biomeId: BIOME_ID,
  tags: Object.freeze(['fauna', 'tiny_critter', 'underdark', 'amphibian', 'newt', 'deepwell_salt_karst_darkriver', 'ambient_critter']),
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
