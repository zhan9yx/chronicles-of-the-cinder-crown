/**
 * @file src/content/packs/fauna/volcanic_and_underdark_critters/crit_udk_sporelight_beetle.js
 * Underdark ambient critter: Sporelight Beetle (`crit_udk_sporelight_beetle`).
 * Biome target: `underdark_mycelium_cavern`.
 *
 * Pure-JS zero-three articulated voxel sculpt:
 * - Iridescent deep-indigo & emerald carapace (`scale`) with longitudinal elytra ridges.
 * - Pronotum hosting a tiny glowing cyan bioluminescent shelf-fungus cluster (`emissive_rune`).
 * - Articulated `head` bearing a sweeping bifurcated rhinoceros horn, curved mandibles,
 *   antennae, and glossy cyan-amber compound eyes (`eye_cornea`, 2 vox deep).
 * - 6 jointed legs (`leg_fl`, `leg_fr`, `leg_ml`, `leg_mr`, `leg_bl`, `leg_br`) grounded at y = 0..1.
 * - 11 bones (10 solid + `root`), 12 drawCalls (<= 12), zero `matte_voxel` vertices.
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

export const ASSET_ID = 'crit_udk_sporelight_beetle';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_volcanic_and_underdark_critters';
export const BIOME_ID = 'underdark_mycelium_cavern';
export const VOXEL_SIZE = 0.0055;
export const VOXEL_SIZE_M = VOXEL_SIZE;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'special',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

const PAL = Object.freeze({
  indigoDeep: 0x151734,
  indigoDark: 0x1d2552,
  indigoMid: 0x263973,
  emeraldDeep: 0x164e5c,
  emeraldMid: 0x1f7d6e,
  emeraldBright: 0x34ad86,
  emeraldSheen: 0x62d9a8,
  chitinUnder: 0x161926,
  legJoint: 0x262e45,
  legTip: 0x3c4d66,
  hornDark: 0x181c38,
  hornEdge: 0x2a8f7a,
  fungusStem: 0x1b6475,
  fungusRim: 0x26c7d9,
  fungusCap: 0x6af5ff,
  fungusCore: 0xd1ffff,
  eyeDark: 0x0f1924,
  eyeCyan: 0x42e2d8,
  eyeGlint: 0xeaffff,
});

function hash3(x, y, z) {
  let n = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(z | 0, 2147483647);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

function shadeIridescent(x, y, z, ny, nx) {
  const sheen = ny * 0.72 + Math.abs(nx) * 0.25 + Math.sin(z * 0.35 + x * 0.28) * 0.22;
  if (sheen > 0.78) return PAL.emeraldSheen;
  if (sheen > 0.56) return PAL.emeraldBright;
  if (sheen > 0.35) return PAL.emeraldMid;
  if (sheen > 0.14) return PAL.emeraldDeep;
  if (ny < -0.4) return PAL.chitinUnder;
  return hash3(x, y, z) > 0.55 ? PAL.indigoMid : PAL.indigoDark;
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
  pupilShape: 'Compound',
  nocturnalDilate: 0.85,
  nightGlow: 0.65,
  moodTint: 'biolum_cyan',
  nearLodMode: 'option_2',
  farLodMode: 'option_1',
  corneaMaterialId: 30,
  eyelidMaterialId: 31,
});

export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({ min: Object.freeze([-0.0275, 0.0385, 0.0605]), max: Object.freeze([-0.0165, 0.0495, 0.0715]) }),
    center: Object.freeze([-0.022, 0.044, 0.066]),
    facing: Object.freeze([-1, 0, 0]),
    voxelSize: VOXEL_SIZE,
    pupilShape: 'Compound',
    irisHex: '#42e2d8',
    eyelidHex: '#151734',
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({ min: Object.freeze([0.0165, 0.0385, 0.0605]), max: Object.freeze([0.0275, 0.0495, 0.0715]) }),
    center: Object.freeze([0.022, 0.044, 0.066]),
    facing: Object.freeze([1, 0, 0]),
    voxelSize: VOXEL_SIZE,
    pupilShape: 'Compound',
    irisHex: '#42e2d8',
    eyelidHex: '#151734',
    nocturnal: true,
  }),
]);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'arachnid_insect',
  archetype: 'arachnid_multileg',
  intelligenceTier: 'Instinct',
  dignityTier: 'SkittishPrey',
});

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: VOXEL_SIZE,
  speciesRigTarget: 'sporelight_beetle',
  speciesClade: 'arachnid_insect',
  channels: {
    eyelids: { eyeWidthV: 2, eyeHeightV: 2, lashHex: '#151734', eyelidHex: '#1d2552' },
    mouth: { bone: 'head', lipHex: '#263973', backingHex: '#151734' },
    overlays: { eyeGlow01: 0.65, eyeGlowHex: '#42e2d8' },
  },
});

export const MOTION_PROFILE = Object.freeze({
  archetype: 'crustacean_arachnid',
  idle: 'perch',
  strideHz: 2.5,
  breathHz: 0.85,
  breath: 0.012,
  sway: 0.03,
  intelligenceTier: 'Instinct',
  emergentActions: Object.freeze(['doze', 'sleep', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
});

export const MOTION_FIT = null;

function buildShelfFungus(cx, cy, cz, rx, rz, dirX, point) {
  // Tiny teal-cyan stalk rooted directly inside pronotum dorsal carapace
  for (let y = cy - 2; y <= cy; y++) {
    point(cx, y, cz, PAL.fungusStem, 'emissive_rune');
    point(cx + dirX, y, cz, PAL.fungusStem, 'emissive_rune');
  }
  // Curved scalloped glowing cyan shelf-cap fanning outward with crisp dark-teal rim
  for (let dz = -Math.ceil(rz); dz <= Math.ceil(rz); dz++) {
    for (let dx = -1; dx <= Math.ceil(rx); dx++) {
      const fx = dx / Math.max(0.5, rx);
      const fz = dz / Math.max(0.5, rz);
      const r2 = fx * fx * 0.85 + fz * fz;
      if (r2 > 1.08) continue;
      const wx = cx + dirX * dx;
      const wz = cz + dz;
      const isEdge = r2 > 0.68;
      const capCol = isEdge ? PAL.fungusStem : r2 > 0.42 ? PAL.fungusRim : r2 < 0.16 ? PAL.fungusCore : PAL.fungusCap;
      point(wx, cy + (r2 < 0.35 ? 1 : 0), wz, capCol, 'emissive_rune');
      // Subtle recessed glowing gill underside on inner half
      if (r2 < 0.62) point(wx, cy - 1, wz, PAL.fungusStem, 'emissive_rune');
    }
  }
}

function buildElytron(side, point) {
  const s = side === 'l' ? -1 : 1;
  // Vaulted curved beetle wing case with longitudinal striae grooves (z = -17..2)
  for (let z = -17; z <= 2; z++) {
    const t = (z + 17) / 19;
    const width = Math.max(1.8, Math.sin(Math.pow(t, 0.72) * Math.PI * 0.94) * 7.8 + 0.8);
    const domeTop = 10.6 + Math.sin(t * Math.PI * 0.88) * 4.6;
    for (let ax = 0; ax <= Math.ceil(width); ax++) {
      const u = ax / Math.max(1, width);
      const h = Math.sqrt(Math.max(0, 1 - u * u * 0.92));
      const yTop = Math.round(7.4 + (domeTop - 7.4) * h);
      const x = s * ax;
      const isSuture = ax === 0;
      const isStria = ax % 3 === 0 && u > 0.2 && u < 0.86;
      const colTop = isSuture
        ? PAL.indigoDeep
        : isStria
          ? PAL.indigoDark
          : shadeIridescent(x, yTop, z, h, u);
      point(x, yTop, z, colTop, 'scale');
      point(x, yTop - 1, z, u > 0.85 ? PAL.indigoDeep : PAL.indigoDark, 'scale');
      // Folded lateral margin skirt wrapping cleanly over abdomen sides
      if (u > 0.86) {
        const yBot = Math.round(6.6 + (1 - t) * 1.2);
        for (let y = yBot; y <= yTop; y++) {
          point(x, y, z, y === yBot ? PAL.chitinUnder : PAL.indigoDark, 'scale');
        }
      }
    }
  }
}

function buildBeetleLeg(s, zRoot, zFoot, reachX, point, rod) {
  const coxaX = s * 5.0;
  const kneeX = s * (reachX - 2.6);
  const kneeY = 8.4;
  const kneeZ = (zRoot + zFoot) * 0.5;
  const footX = s * reachX;

  rod([
    [coxaX, 5.4, zRoot, 1.25],
    [kneeX, kneeY, kneeZ, 1.05],
    [footX, 1.4, zFoot, 0.85],
  ], (x, y) => (y >= 7 ? PAL.emeraldDeep : y <= 2 ? PAL.legTip : PAL.legJoint), 'scale');

  // Subtle tibial defense spur projecting midway down the tibia
  const spurX = Math.round((kneeX + footX) * 0.5 + s * 1.2);
  const spurY = Math.round((kneeY + 1.4) * 0.5);
  const spurZ = Math.round((kneeZ + zFoot) * 0.5);
  point(spurX, spurY, spurZ, PAL.legTip, 'scale');

  // 2-vox thick grounded beetle tarsal foot at y = 0..1 so LOD1 keeps minY === 0.0000
  const fx = Math.round(footX);
  const fz = Math.round(zFoot);
  point(fx, 0, fz, PAL.legTip, 'scale');
  point(fx, 1, fz, PAL.legJoint, 'scale');
  point(fx + s, 0, fz, PAL.chitinUnder, 'scale');
  point(fx + s, 1, fz, PAL.legTip, 'scale');
  point(fx + s, 0, fz + (zFoot >= 0 ? 1 : -1), PAL.legTip, 'scale');
}

export function buildVisual(ctx = {}) {
  const kernel = rig(ASSET_ID, VOXEL_SIZE, 'arachnid', ctx, {
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    ...(ctx.motionFit ? { motionFit: ctx.motionFit } : {}),
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
    lodStep: 2,
  });
  const part = makeSemanticPart(kernel, 'scale');

  // 1. THORAX (iridescent pronotum + abdomen base + glowing cyan shelf-fungus cluster)
  part('thorax', 'root', [0, 8, 0], [-9, 3, -15], [9, 25, 11], ({ ellipsoid, point }) => {
    // Broad domed pronotum shield
    ellipsoid(0, 9.2, 5.4, 6.8, 4.6, 5.2, (x, y, z, nx, ny) => {
      if (Math.abs(x) >= 6 && ny < 0.0) return PAL.indigoDeep;
      return shadeIridescent(x, y, z, ny, nx);
    }, 'scale');

    // Armored ventral abdomen sternites beneath the elytra
    ellipsoid(0, 6.4, -5.2, 6.2, 2.8, 9.4, (x, y, z, nx, ny) => (
      ny < -0.2 ? PAL.chitinUnder : shadeIridescent(x, y, z, ny * 0.6, nx)
    ), 'scale');

    // Subtle pronotum collar bevel bridging into head
    ellipsoid(0, 8.6, 9.6, 4.6, 3.0, 1.8, (x, y, z, nx, ny) => shadeIridescent(x, y, z, ny, nx), 'scale');

    // Signature staggered cyan bioluminescent shelf-fungus brackets fanning off pronotum crown
    buildShelfFungus(-2, 14, 5, 5.2, 3.8, -1, point);
    buildShelfFungus(2, 16, 4, 4.2, 3.0, 1, point);
    buildShelfFungus(-1, 18, 7, 3.0, 2.4, -1, point);
  });

  // 2-3. ELYTRA_L & ELYTRA_R (paired vaulted iridescent wing cases with longitudinal striae)
  part('elytra_l', 'thorax', [-1, 13, 2], [-9, 5, -18], [1, 16, 4], ({ point }) => {
    buildElytron('l', point);
  });
  part('elytra_r', 'thorax', [1, 13, 2], [-1, 5, -18], [9, 16, 4], ({ point }) => {
    buildElytron('r', point);
  });

  // 4. HEAD (curved bifurcated rhinoceros horn, mandibles, antennae & cyan compound eyes)
  part('head', 'thorax', [0, 8, 9], [-8, 3, 7], [8, 25, 25], ({ ellipsoid, rod, point }) => {
    ellipsoid(0, 7.6, 11.4, 4.2, 3.0, 3.6, (x, y, z, nx, ny) => shadeIridescent(x, y, z, ny, nx), 'scale');

    // Dramatic sweeping curved rhinoceros horn with twin apical fork tines
    rod([
      [0, 9.2, 12.6, 2.1],
      [0, 10.6, 16.0, 1.7],
      [0, 13.8, 19.6, 1.4],
      [0, 18.2, 21.6, 1.15],
      [0, 21.0, 20.6, 0.95],
    ], (x, y, z, t) => (z >= 19 || t > 0.65 ? PAL.hornEdge : PAL.hornDark), 'scale');
    for (const s of [-1, 1]) {
      rod([
        [0, 20.8, 20.6, 0.9],
        [s * 2.8, 23.0, 22.0, 0.65],
      ], PAL.emeraldBright, 'scale');

      // Curved short mandibles
      rod([
        [s * 2.2, 6.2, 13.8, 0.85],
        [s * 3.0, 5.8, 16.4, 0.65],
        [s * 1.4, 6.0, 17.8, 0.5],
      ], PAL.hornDark, 'scale');

      // Segmented lamellate clubbed antennae
      rod([
        [s * 3.4, 7.8, 13.2, 0.55],
        [s * 5.8, 8.6, 15.6, 0.5],
        [s * 6.8, 9.2, 17.4, 0.75],
      ], PAL.emeraldMid, 'scale');

      // Bright lateral compound eyes (2 voxels deep for LOD1 survival)
      for (let y = 7; y <= 8; y++) {
        for (let z = 11; z <= 12; z++) {
          const isGlint = y === 8 && z === 12;
          const col = isGlint ? PAL.eyeGlint : y === 7 && z === 11 ? PAL.eyeDark : PAL.eyeCyan;
          point(s * 3, y, z, col, 'eye_cornea');
          point(s * 4, y, z, isGlint ? PAL.eyeGlint : PAL.eyeCyan, 'eye_cornea');
        }
      }
    }
  });

  // 5-10. Six jointed beetle legs strictly grounded at y = 0..1
  part('leg_fl', 'thorax', [-5, 6, 6], [-16, 0, 2], [-3, 10, 15], ({ point, rod }) => {
    buildBeetleLeg(-1, 6, 11.5, 13.0, point, rod);
  });
  part('leg_fr', 'thorax', [5, 6, 6], [3, 0, 2], [16, 10, 15], ({ point, rod }) => {
    buildBeetleLeg(1, 6, 11.5, 13.0, point, rod);
  });
  part('leg_ml', 'thorax', [-5, 6, 0], [-18, 0, -5], [-3, 10, 5], ({ point, rod }) => {
    buildBeetleLeg(-1, 0, 0.2, 14.8, point, rod);
  });
  part('leg_mr', 'thorax', [5, 6, 0], [3, 0, -5], [18, 10, 5], ({ point, rod }) => {
    buildBeetleLeg(1, 0, 0.2, 14.8, point, rod);
  });
  part('leg_bl', 'thorax', [-5, 6, -6], [-17, 0, -17], [-3, 10, -2], ({ point, rod }) => {
    buildBeetleLeg(-1, -6, -13.0, 14.0, point, rod);
  });
  part('leg_br', 'thorax', [5, 6, -6], [3, 0, -17], [17, 10, -2], ({ point, rod }) => {
    buildBeetleLeg(1, -6, -13.0, 14.0, point, rod);
  });

  const handle = kernel.complete();
  const baseAnimate = handle.animate.bind(handle);
  handle.animate = (timeSec, action = 'idle', params) => {
    const t = Number.isFinite(timeSec) ? timeSec : 0;
    const act = String(action || 'idle').toLowerCase();
    const res = baseAnimate(t, action, params);
    const isMove = act === 'walk' || act === 'run' || act === 'scuttle';
    const isFlare = act === 'attack' || act === 'special';
    const freq = act === 'run' ? 11.0 : isMove ? 6.4 : 1.5;

    const head = handle.joints.head;
    if (head) {
      head.rotation.x = isFlare ? -0.32 + 0.14 * Math.sin(t * 7.5) : 0.05 * Math.sin(t * 1.9);
      head.rotation.y = isMove ? 0.05 * Math.sin(t * freq) : 0.04 * Math.cos(t * 1.3);
    }
    const eL = handle.joints.elytra_l;
    const eR = handle.joints.elytra_r;
    const flareAmt = isFlare ? 0.34 + 0.08 * Math.sin(t * 9.0) : 0.02 + 0.015 * Math.sin(t * 1.8);
    if (eL) {
      eL.rotation.z = -flareAmt;
      eL.rotation.y = isFlare ? -0.18 : 0;
    }
    if (eR) {
      eR.rotation.z = flareAmt;
      eR.rotation.y = isFlare ? 0.18 : 0;
    }
    // Alternating insect tripod gait
    const tripodA = ['leg_fl', 'leg_mr', 'leg_bl'];
    const tripodB = ['leg_fr', 'leg_ml', 'leg_br'];
    if (isMove) {
      for (const k of tripodA) {
        const j = handle.joints[k];
        if (j) j.rotation.y = 0.24 * Math.sin(t * freq);
      }
      for (const k of tripodB) {
        const j = handle.joints[k];
        if (j) j.rotation.y = -0.24 * Math.sin(t * freq);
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
  min: Object.freeze({ x: -0.095, y: 0.0, z: -0.10 }),
  max: Object.freeze({ x: 0.095, y: 0.135, z: 0.13 }),
});

export function createInstance() {
  return new NaturalFaunaSizeTierArchetypeBase({
    id: ASSET_ID,
    name: '孢光角虫',
    nameEn: 'Sporelight Beetle',
    lore: '游走于地底菌林的虹彩角甲虫，靛青翠绿鞘翅间共生着一簇泛着青蓝微光的微型菌伞。',
    icon: `icon_${ASSET_ID}`,
    tags: Object.freeze(['fauna', 'tiny_critter', 'underdark', 'beetle', 'underdark_mycelium_cavern', 'ambient_critter']),
    sizeTier: 'tiny_critter',
    bodySizeM: 0.23,
    rigCategory: 'arachnid',
    voxelSize: VOXEL_SIZE,
    habitatMedium: 'terrestrial',
    dietType: 'herbivore',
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
  name: '孢光角虫',
  nameEn: 'Sporelight Beetle',
  lore: '游走于地底菌林的虹彩角甲虫，靛青翠绿鞘翅间共生着一簇泛着青蓝微光的微型菌伞。',
  category: 'fauna',
  subCategory: 'ambient_underdark_insect',
  domain: 'fauna',
  baseClass: 'NaturalFaunaSizeTierArchetypeBase',
  craftTier: MASTER,
  biomeId: BIOME_ID,
  tags: Object.freeze(['fauna', 'tiny_critter', 'underdark', 'beetle', 'underdark_mycelium_cavern', 'ambient_critter']),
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
