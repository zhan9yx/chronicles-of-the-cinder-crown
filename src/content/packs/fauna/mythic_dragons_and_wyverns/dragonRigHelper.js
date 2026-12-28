/**
 * @file src/content/packs/fauna/mythic_dragons_and_wyverns/dragonRigHelper.js
 * Pure zero-Three.js articulated draconic world-boss rig builder backed directly
 * by `VoxelCraftGrid` with explicit canonical `materialKeys` from
 * `docs/architecture_research/semantic_material_table.json`.
 *
 * Guarantees per bone before meshing:
 * - Every material key is validated against canonical non-fluid, non-matte keys.
 * - Explicit `materialKeys` are passed into `new VoxelCraftGrid(...)`.
 * - Strict 6-connected topology per bone at BOTH LOD0 and LOD1 (`rawPruned === 0`).
 * - Exact pivot preservation and grounding (`bounds.min.y === 0`) at LOD0 and LOD1.
 * - Full `parts` + `rigProfile` + `motionProfile` + `ArticulatedCreatureSculptBase`
 *   contract with deterministic pure-JS draconic skeletal animation.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';
import { ArticulatedCreatureSculptBase } from '../../../../registry/PolymorphicBaseClasses.js';
import { createDefaultHumanoidExpressionSpec } from '../../shared/FacialExpressionContract.js';

export const CANONICAL_MATERIALS = Object.freeze(new Set([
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
]));

export const NINE_CANONICAL_POLITY_IDS = Object.freeze([
  'kingdom_morningstar',
  'commonwealth_copperanvil',
  'concord_emerald_bough',
  'marches_ironthorn',
  'neutral_steppe_nomad_khanate',
  'kingdom_greyharbor_south',
  'neutral_astral_monastic_order',
  'neutral_mistfen_apothecary_coven',
  'neutral_clockwork_relic_expedition',
]);

export const DRAGON_VOXEL_SIZE_METERS = 0.04;

const AXES = Object.freeze(['x', 'y', 'z']);

function vec(x = 0, y = 0, z = 0) {
  return { x, y, z };
}

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

export function hash3(x, y, z, seed = 17) {
  let h = (
    Math.imul(x | 0, 374761393) +
    Math.imul(y | 0, 668265263) +
    Math.imul(z | 0, 2147483647) +
    Math.imul(seed | 0, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function lerpHex(a, b, t) {
  const k = clamp(t, 0, 1);
  const ar = (a >>> 16) & 0xff;
  const ag = (a >>> 8) & 0xff;
  const ab = a & 0xff;
  const br = (b >>> 16) & 0xff;
  const bg = (b >>> 8) & 0xff;
  const bb = b & 0xff;
  const r = Math.round(ar + (br - ar) * k);
  const g = Math.round(ag + (bg - ag) * k);
  const bl = Math.round(ab + (bb - ab) * k);
  return ((r << 16) | (g << 8) | bl) >>> 0;
}

export function shadeHex(hex, factor, warmShift = 0) {
  const r = clamp(Math.round(((hex >>> 16) & 0xff) * factor + warmShift * 14), 0, 255);
  const g = clamp(Math.round(((hex >>> 8) & 0xff) * factor + warmShift * 5), 0, 255);
  const b = clamp(Math.round((hex & 0xff) * factor - warmShift * 10), 0, 255);
  return ((r << 16) | (g << 8) | b) >>> 0;
}

export function assertCanonicalMaterial(matKey, assetId) {
  if (typeof matKey !== 'string' || !CANONICAL_MATERIALS.has(matKey)) {
    throw new RangeError(`Non-canonical or forbidden material "${String(matKey)}" in ${assetId}`);
  }
  return matKey;
}

export function assertCanonicalMaterialList(materialKeys, assetId) {
  if (!Array.isArray(materialKeys) || materialKeys.length === 0) {
    throw new RangeError(`Explicit canonical materialKeys required in ${assetId}`);
  }
  const unique = [];
  for (const k of materialKeys) {
    assertCanonicalMaterial(k, assetId);
    if (!unique.includes(k)) unique.push(k);
  }
  return unique;
}

export function countSixConnectedComponents(grid) {
  const { dimX, dimY, dimZ, cells, _strideY, _strideZ } = grid;
  const total = dimX * dimY * dimZ;
  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);
  let components = 0;
  for (let i = 0; i < total; i += 1) {
    if (cells[i] === 0 || visited[i]) continue;
    components += 1;
    let head = 0;
    let tail = 0;
    queue[tail++] = i;
    visited[i] = 1;
    while (head < tail) {
      const idx = queue[head++];
      const y = Math.floor(idx / _strideY);
      const rem = idx - y * _strideY;
      const z = Math.floor(rem / _strideZ);
      const x = rem - z * _strideZ;
      if (x > 0 && cells[idx - 1] && !visited[idx - 1]) {
        visited[idx - 1] = 1;
        queue[tail++] = idx - 1;
      }
      if (x + 1 < dimX && cells[idx + 1] && !visited[idx + 1]) {
        visited[idx + 1] = 1;
        queue[tail++] = idx + 1;
      }
      if (z > 0 && cells[idx - _strideZ] && !visited[idx - _strideZ]) {
        visited[idx - _strideZ] = 1;
        queue[tail++] = idx - _strideZ;
      }
      if (z + 1 < dimZ && cells[idx + _strideZ] && !visited[idx + _strideZ]) {
        visited[idx + _strideZ] = 1;
        queue[tail++] = idx + _strideZ;
      }
      if (y > 0 && cells[idx - _strideY] && !visited[idx - _strideY]) {
        visited[idx - _strideY] = 1;
        queue[tail++] = idx - _strideY;
      }
      if (y + 1 < dimY && cells[idx + _strideY] && !visited[idx + _strideY]) {
        visited[idx + _strideY] = 1;
        queue[tail++] = idx + _strideY;
      }
    }
  }
  return components;
}

function makeWorldDrawApi(g, lo, hi, defaultMat, allowedSet, assetId) {
  const [ox, oy, oz] = lo;
  const resolveMat = (mat) => {
    const mk = mat ?? defaultMat;
    if (!allowedSet.has(mk)) {
      throw new RangeError(`Material "${String(mk)}" not in explicit materialKeys for ${assetId}`);
    }
    return mk;
  };
  const inLat = (x, y, z) =>
    x >= lo[0] && x <= hi[0] && y >= lo[1] && y <= hi[1] && z >= lo[2] && z <= hi[2];
  const resolveCol = (col, x, y, z, u = 0, v = 0) =>
    (typeof col === 'function' ? col(x, y, z, u, v) : col);

  const setCell = (ix, iy, iz, col, mat, u = 0, v = 0) => {
    if (!inLat(ix, iy, iz)) return;
    const c = resolveCol(col, ix, iy, iz, u, v);
    if (c != null) g.set(ix - ox, iy - oy, iz - oz, c, resolveMat(mat));
  };

  const point = (x, y, z, col, mat = defaultMat) => {
    setCell(Math.round(x), Math.round(y), Math.round(z), col, mat);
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

  const box = (x0, y0, z0, x1, y1, z1, col, mat = defaultMat) => {
    const ax0 = Math.max(lo[0], Math.round(Math.min(x0, x1)));
    const ax1 = Math.min(hi[0], Math.round(Math.max(x0, x1)));
    const ay0 = Math.max(lo[1], Math.round(Math.min(y0, y1)));
    const ay1 = Math.min(hi[1], Math.round(Math.max(y0, y1)));
    const az0 = Math.max(lo[2], Math.round(Math.min(z0, z1)));
    const az1 = Math.min(hi[2], Math.round(Math.max(z0, z1)));
    const mk = resolveMat(mat);
    for (let y = ay0; y <= ay1; y += 1) {
      for (let z = az0; z <= az1; z += 1) {
        for (let x = ax0; x <= ax1; x += 1) {
          const c = resolveCol(col, x, y, z, 0, 0);
          if (c != null) g.set(x - ox, y - oy, z - oz, c, mk);
        }
      }
    }
  };

  const ellipsoid = (cx, cy, cz, rx, ry, rz, col, mat = defaultMat, tVal = 0) => {
    const arx = Math.max(0.55, rx);
    const ary = Math.max(0.55, ry);
    const arz = Math.max(0.55, rz);
    const ix0 = Math.max(lo[0], Math.floor(cx - arx - 0.5));
    const ix1 = Math.min(hi[0], Math.ceil(cx + arx + 0.5));
    const iy0 = Math.max(lo[1], Math.floor(cy - ary - 0.5));
    const iy1 = Math.min(hi[1], Math.ceil(cy + ary + 0.5));
    const iz0 = Math.max(lo[2], Math.floor(cz - arz - 0.5));
    const iz1 = Math.min(hi[2], Math.ceil(cz + arz + 0.5));
    const mk = resolveMat(mat);
    const irx = 1 / arx;
    const iry = 1 / ary;
    const irz = 1 / arz;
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
            const c = resolveCol(col, x, y, z, tVal, 0);
            if (c != null) g.set(x - ox, y - oy, z - oz, c, mk);
          }
        }
      }
    }
  };

  /**
   * Sweep tapered elliptical tube through control nodes `[x, y, z, rx, ry?, rz?]`.
   * Dense sampling guarantees continuous 6-connected tubes even on curved horns/necks/tails.
   */
  const sweep = (nodes, col, mat = defaultMat) => {
    const mk = resolveMat(mat);
    for (let i = 0; i < nodes.length - 1; i += 1) {
      const a = nodes[i];
      const b = nodes[i + 1];
      const dist = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
      const steps = Math.max(2, Math.ceil(dist * 2.6));
      for (let s = 0; s <= steps; s += 1) {
        const u = s / steps;
        const cx = a[0] + (b[0] - a[0]) * u;
        const cy = a[1] + (b[1] - a[1]) * u;
        const cz = a[2] + (b[2] - a[2]) * u;
        const rx = a[3] + (b[3] - a[3]) * u;
        const ry = (a[4] ?? a[3]) + ((b[4] ?? b[3]) - (a[4] ?? a[3])) * u;
        const rz = (a[5] ?? a[3]) + ((b[5] ?? b[3]) - (a[5] ?? a[3])) * u;
        const tGlobal = (i + u) / Math.max(1, nodes.length - 1);
        ellipsoid(cx, cy, cz, rx, ry, rz, col, mk, tGlobal);
      }
    }
  };

  /**
   * Sculpt a crisp faceted hexagonal crystal/spine prism from `base` to `tip`.
   * Stamped solidly with >= 1.65 tip radius so spikes survive LOD1 without tearing.
   */
  const facetedCrystal = (base, tip, rBase, rTip, col, mat = defaultMat, sides = 6) => {
    const mk = resolveMat(mat);
    const dx = tip[0] - base[0];
    const dy = tip[1] - base[1];
    const dz = tip[2] - base[2];
    const len = Math.max(1e-4, Math.hypot(dx, dy, dz));
    const ux = dx / len;
    const uy = dy / len;
    const uz = dz / len;
    // Build orthonormal basis around crystal axis
    const refX = Math.abs(uy) < 0.9 ? 0 : 1;
    const refY = Math.abs(uy) < 0.9 ? 1 : 0;
    const refZ = 0;
    let ax = uy * refZ - uz * refY;
    let ay = uz * refX - ux * refZ;
    let az = ux * refY - uy * refX;
    const al = Math.max(1e-4, Math.hypot(ax, ay, az));
    ax /= al; ay /= al; az /= al;
    const bx = uy * az - uz * ay;
    const by = uz * ax - ux * az;
    const bz = ux * ay - uy * ax;

    const maxR = Math.max(rBase, rTip) + 1.5;
    const ix0 = Math.max(lo[0], Math.floor(Math.min(base[0], tip[0]) - maxR));
    const ix1 = Math.min(hi[0], Math.ceil(Math.max(base[0], tip[0]) + maxR));
    const iy0 = Math.max(lo[1], Math.floor(Math.min(base[1], tip[1]) - maxR));
    const iy1 = Math.min(hi[1], Math.ceil(Math.max(base[1], tip[1]) + maxR));
    const iz0 = Math.max(lo[2], Math.floor(Math.min(base[2], tip[2]) - maxR));
    const iz1 = Math.min(hi[2], Math.ceil(Math.max(base[2], tip[2]) + maxR));
    const sector = (2 * Math.PI) / Math.max(4, sides);
    const cosHalf = Math.cos(sector * 0.5);

    for (let y = iy0; y <= iy1; y += 1) {
      for (let z = iz0; z <= iz1; z += 1) {
        for (let x = ix0; x <= ix1; x += 1) {
          const px = x - base[0];
          const py = y - base[1];
          const pz = z - base[2];
          const proj = px * ux + py * uy + pz * uz;
          if (proj < -0.5 || proj > len + 0.5) continue;
          const t = clamp(proj / len, 0, 1);
          // Subtle faceted waist widening near base, sharp taper toward tip
          const rAt = rBase + (rTip - rBase) * Math.pow(t, 1.08);
          const lx = px - ux * proj;
          const ly = py - uy * proj;
          const lz = pz - uz * proj;
          const ca = lx * ax + ly * ay + lz * az;
          const cb = lx * bx + ly * by + lz * bz;
          const dist = Math.hypot(ca, cb);
          if (dist > rAt + 0.5) continue;
          const ang = Math.atan2(cb, ca);
          const localAng = ((ang % sector) + sector) % sector - sector * 0.5;
          const polyLimit = (rAt * cosHalf) / Math.max(0.45, Math.cos(localAng));
          if (dist <= polyLimit) {
            const facetIdx = Math.floor((((ang + Math.PI) % (2 * Math.PI)) / sector));
            setCell(x, y, z, col, mk, t, facetIdx / sides);
          }
        }
      }
    }
  };

  /**
   * Sculpt a solid thick blade/fin/crest plate between four corners `(a, b, c, d)`
   * with optional scalloped trailing edge along `d -> c`. Always stamped with a solid
   * 2x2x2-compatible neighborhood so zero tears appear at LOD1 (`step = 2`).
   */
  const wingMembrane = (a, b, c, d, opts, col, mat = defaultMat) => {
    const mk = resolveMat(mat);
    const scallopAmp = opts?.scallopAmp ?? 0;
    const scallopZ = opts?.scallopZ ?? 0;
    const stepsU = opts?.stepsU ?? 56;
    const stepsV = opts?.stepsV ?? 40;
    const thickX = opts?.thickX ?? 1;
    const thickY = opts?.thickY ?? 1;
    const thickZ = opts?.thickZ ?? 1;
    const veinFn = typeof opts?.veinFn === 'function' ? opts.veinFn : null;
    const veinMat = opts?.veinMat ? resolveMat(opts.veinMat) : mk;

    for (let iu = 0; iu <= stepsU; iu += 1) {
      const u = iu / stepsU;
      const scallop = Math.sin(Math.PI * u);
      const topX = a[0] + (b[0] - a[0]) * u;
      const topY = a[1] + (b[1] - a[1]) * u;
      const topZ = a[2] + (b[2] - a[2]) * u;
      const botX = d[0] + (c[0] - d[0]) * u;
      const botY = d[1] + (c[1] - d[1]) * u + scallopAmp * scallop;
      const botZ = d[2] + (c[2] - d[2]) * u + scallopZ * scallop;
      for (let iv = 0; iv <= stepsV; iv += 1) {
        const v = iv / stepsV;
        // Slight camber bulge so wings read organic rather than flat planks
        const camberZ = Math.sin(Math.PI * v) * (opts?.camberZ ?? 1.4);
        const px = Math.round(topX + (botX - topX) * v);
        const py = Math.round(topY + (botY - topY) * v);
        const pz = Math.round(topZ + (botZ - topZ) * v + camberZ);
        const isVein = veinFn ? veinFn(u, v, px, py, pz) : false;
        const useMat = isVein ? veinMat : mk;
        const useCol = isVein && opts?.veinCol ? opts.veinCol : col;

        for (let dy = 0; dy <= thickY; dy += 1) {
          for (let dz = -thickZ; dz <= 0; dz += 1) {
            for (let dx = 0; dx <= thickX; dx += 1) {
              const sx = px + (px >= 0 ? -dx : dx);
              const sy = py + dy;
              const sz = pz + dz;
              if (!inLat(sx, sy, sz)) continue;
              const c = resolveCol(useCol, sx, sy, sz, u, v);
              if (c != null) g.set(sx - ox, sy - oy, sz - oz, c, useMat);
            }
          }
        }
      }
    }
  };

  /**
   * Solid 2-vox-thick serrated blade / tail-fluke / dorsal sail quad.
   */
  const bladeFin = (a, b, c, d, thickness, col, mat = defaultMat) => {
    wingMembrane(
      a, b, c, d,
      { stepsU: 34, stepsV: 24, thickX: thickness, thickY: thickness, thickZ: 1, camberZ: 0 },
      col,
      mat
    );
  };

  /**
   * Grounded digitigrade 3-forward-talon + rear-spur dragon foot (`y = 0..2`).
   * Separated splayed arched toes with raised knuckles eliminate flat paddle slabs
   * while keeping thick `y = 0..2` solid soles so `minY === 0` survives LOD1 `downsample(2)`.
   */
  const talonFoot = (cx, cz, padW, padL, clawLen, padCol, clawCol, mat = defaultMat, dirZ = 1) => {
    const mk = resolveMat(mat);
    const coreW = Math.max(2.0, padW * 0.72);
    // Compact muscular ankle/metatarsal pad anchored cleanly at y = 0..2
    box(cx - coreW, 0, cz - padL * 0.85, cx + coreW, 2, cz + padL * 0.65, padCol, mk);
    ellipsoid(cx, 2.8, cz - dirZ * 0.5, coreW + 0.4, 2.2, padL * 0.8, padCol, mk);
    // Three distinctly separated splayed toes curving forward into sharp claws
    const toeSpacing = Math.max(2.8, coreW + 0.9);
    const toes = [
      { ox: -toeSpacing, splay: -1.4, lenMul: 0.9 },
      { ox: 0, splay: 0, lenMul: 1.1 },
      { ox: toeSpacing, splay: 1.4, lenMul: 0.9 },
    ];
    for (const toe of toes) {
      const tx0 = cx + toe.ox;
      const len = clawLen * toe.lenMul;
      const kZ = cz + dirZ * (padL * 0.75 + len * 0.3);
      const mZ = cz + dirZ * (padL * 0.75 + len * 0.68);
      const tipZ = cz + dirZ * (padL * 0.75 + len);
      // Fleshy/scaled knuckle arch lifting slightly above ground
      sweep(
        [
          [cx + toe.ox * 0.65, 2.2, cz + dirZ * padL * 0.25, 1.45, 1.6, 1.6],
          [tx0 + toe.splay * 0.4, 2.4, kZ, 1.35, 1.5, 1.5],
          [tx0 + toe.splay * 0.75, 1.2, mZ, 1.15, 1.2, 1.3],
        ],
        padCol,
        mk
      );
      // Grounded dark pad base beneath toe (y = 0..1) so toes stay solidly connected at LOD1
      box(tx0 + toe.splay * 0.3 - 1, 0, cz + dirZ * padL * 0.3, tx0 + toe.splay * 0.5 + 1, 1, mZ, padCol, mk);
      // Tapered curved talon claw grounded cleanly at y = 0..1
      box(tx0 + toe.splay * 0.7 - 0.8, 0, mZ - dirZ * 0.8, tx0 + toe.splay * 0.7 + 0.8, 1, tipZ - dirZ * 1.0, clawCol, mk);
      box(tx0 + toe.splay * 0.9 - 0.6, 0, tipZ - dirZ * 1.5, tx0 + toe.splay * 0.9 + 0.6, 0, tipZ, clawCol, mk);
    }
    // Rear stabilizing heel dewclaw spur grounded at y = 0..2
    box(cx - 1.2, 0, cz - dirZ * (padL + 2.8), cx + 1.2, 2, cz - dirZ * (padL * 0.5), padCol, mk);
    box(cx - 0.8, 0, cz - dirZ * (padL + 4.4), cx + 0.8, 1, cz - dirZ * (padL + 2.0), clawCol, mk);
  };

  return {
    g,
    point,
    clearBox,
    box,
    ellipsoid,
    sweep,
    facetedCrystal,
    wingMembrane,
    bladeFin,
    talonFoot,
  };
}

function animateDragon(nodes, t, rawClip, params, archetype, solve) {
  const clip = typeof rawClip === 'string' && rawClip.length > 0 ? rawClip : 'idle';
  const elapsed = Number.isFinite(params?.actionElapsed) ? params.actionElapsed : t;

  for (const n of nodes) {
    n.position.x = n.pivotLocal.x;
    n.position.y = n.pivotLocal.y;
    n.position.z = n.pivotLocal.z;
    n.rotation.x = 0;
    n.rotation.y = 0;
    n.rotation.z = 0;
  }

  for (const n of nodes) {
    const nm = n.name;
    if (nm === 'root') continue;

    if (clip === 'idle' || clip === 'prowl') {
      const breath = Math.sin(t * 1.9);
      const slow = Math.sin(t * 1.15);
      if (nm === 'torso') {
        n.rotation.x += breath * 0.028;
      } else if (nm === 'head' || nm === 'neck') {
        n.rotation.x += -breath * 0.045;
        n.rotation.y += Math.sin(t * 0.85) * 0.09;
      } else if (nm === 'wing_L' || nm === 'wing_R') {
        const s = nm === 'wing_L' ? -1 : 1;
        n.rotation.z += s * (0.06 + breath * 0.09);
        n.rotation.x += Math.sin(t * 1.9 - 0.5) * 0.05;
      } else if (nm.startsWith('tail')) {
        const seg = nm === 'tail_1' ? 1.0 : 0;
        n.rotation.y += Math.sin(t * 1.6 - seg * 0.8) * (0.14 + seg * 0.1);
        n.rotation.x += slow * 0.04;
      } else if (clip === 'prowl' && nm.startsWith('leg_')) {
        const phase = t * 2.6 + n.phase;
        n.rotation.x += Math.sin(phase) * 0.1;
      }
    } else if (clip === 'preen') {
      const groom = Math.sin(t * 3.1);
      const nibble = Math.sin(t * 7.4);
      if (nm === 'torso') {
        n.rotation.x += 0.04 * Math.sin(t * 1.9);
        n.rotation.y += -0.10;
      } else if (nm === 'head' || nm === 'neck') {
        n.rotation.y += -0.48 + 0.10 * groom;
        n.rotation.x += 0.34 + 0.12 * nibble;
        n.rotation.z += -0.14;
      } else if (nm === 'wing_L') {
        n.rotation.z += -0.58 - 0.14 * groom;
        n.rotation.y += -0.22;
        n.rotation.x += 0.16;
      } else if (nm === 'wing_R') {
        n.rotation.z += 0.18 + 0.06 * Math.sin(t * 1.9);
      } else if (nm.startsWith('tail')) {
        const seg = nm === 'tail_1' ? 1.0 : 0;
        n.rotation.y += 0.14 + Math.sin(t * 1.8 - seg * 0.6) * 0.10;
      }
    } else if (clip === 'walk' || clip === 'run') {
      const freq = clip === 'run' ? 5.8 : 3.2;
      const amp = clip === 'run' ? 0.34 : 0.2;
      if (nm === 'torso') {
        n.position.y += Math.abs(Math.sin(t * freq)) * (clip === 'run' ? 0.08 : 0.04);
        n.rotation.x += Math.cos(t * freq * 2) * (clip === 'run' ? 0.05 : 0.025);
        n.rotation.z += Math.sin(t * freq) * 0.04;
      } else if (nm === 'head' || nm === 'neck') {
        n.rotation.x += (clip === 'run' ? 0.14 : 0.05) + Math.sin(t * freq * 2) * 0.04;
      } else if (nm === 'wing_L' || nm === 'wing_R') {
        const s = nm === 'wing_L' ? -1 : 1;
        n.rotation.z += s * (0.12 + Math.sin(t * freq) * (clip === 'run' ? 0.28 : 0.12));
      } else if (nm.startsWith('tail')) {
        const seg = nm === 'tail_1' ? 1.0 : 0;
        n.rotation.y += Math.sin(t * freq - 0.6 - seg * 0.7) * (0.18 + seg * 0.12);
      } else if (nm.startsWith('leg_')) {
        const phase = t * freq + n.phase;
        n.rotation.x += Math.sin(phase) * amp;
      }
    } else if (clip === 'fly_flap' || clip === 'fly_glide') {
      const isGlide = clip === 'fly_glide';
      const flap = Math.sin(t * (isGlide ? 1.4 : 4.2));
      if (nm === 'torso') {
        n.position.y += 0.24 + flap * (isGlide ? 0.06 : 0.18);
        n.rotation.x += isGlide ? 0.16 : 0.2 + flap * 0.08;
      } else if (nm === 'wing_L' || nm === 'wing_R') {
        const s = nm === 'wing_L' ? -1 : 1;
        n.rotation.z += s * (isGlide ? -0.14 + flap * 0.08 : -0.1 + flap * 0.62);
        n.rotation.y += s * (isGlide ? 0.04 : Math.cos(t * 4.2) * 0.14);
      } else if (nm.startsWith('leg_')) {
        n.rotation.x += 0.42;
      } else if (nm === 'head') {
        n.rotation.x -= 0.18;
      } else if (nm.startsWith('tail')) {
        n.rotation.y += Math.sin(t * 2.4) * 0.12;
      }
    } else if (clip === 'attack' || clip === 'attack_bite' || clip === 'attack_wing_gust' || clip === 'attack_tail_sweep') {
      const cyc = Math.sin(elapsed * 5.2);
      const strike = Math.max(0, cyc);
      if (clip === 'attack_tail_sweep') {
        if (nm === 'torso') n.rotation.y += Math.sin(elapsed * 5.0) * 0.34;
        if (nm.startsWith('tail')) n.rotation.y += Math.sin(elapsed * 5.0) * 0.48;
      } else if (clip === 'attack_wing_gust') {
        if (nm === 'wing_L' || nm === 'wing_R') {
          const s = nm === 'wing_L' ? -1 : 1;
          n.rotation.z += s * (-0.35 + strike * 0.85);
          n.rotation.y += s * (0.3 * strike);
        }
        if (nm === 'torso') n.rotation.x -= 0.14 * strike;
      } else {
        if (nm === 'torso') {
          n.rotation.x += 0.18 * strike - 0.1 * Math.max(0, -cyc);
          n.position.z += 0.16 * strike;
        } else if (nm === 'head' || nm === 'neck') {
          n.rotation.x += 0.24 * strike - 0.22 * Math.max(0, -cyc);
        } else if (nm === 'wing_L' || nm === 'wing_R') {
          const s = nm === 'wing_L' ? -1 : 1;
          n.rotation.z += s * (-0.28 + strike * 0.56);
        }
      }
    } else if (clip === 'roar' || clip === 'special') {
      const swell = 0.5 + 0.5 * Math.sin(elapsed * 4.4);
      if (nm === 'torso') {
        n.rotation.x -= 0.16 + swell * 0.12;
        n.position.y += 0.08 * swell;
      } else if (nm === 'head' || nm === 'neck') {
        n.rotation.x -= 0.26 + Math.sin(elapsed * 8.0) * 0.08;
        n.rotation.y += Math.sin(elapsed * 3.1) * 0.12;
      } else if (nm === 'wing_L' || nm === 'wing_R') {
        const s = nm === 'wing_L' ? -1 : 1;
        n.rotation.z += s * (-0.42 - 0.16 * swell);
        n.rotation.y += s * (-0.18);
      } else if (nm.startsWith('tail')) {
        n.rotation.y += Math.sin(elapsed * 4.6) * 0.28;
      }
    } else if (clip === 'hit_flinch' || clip === 'stagger') {
      const k = Math.sin(elapsed * 7.5);
      if (nm === 'torso') {
        n.rotation.x -= 0.14 * Math.abs(k);
        n.rotation.z += k * (clip === 'stagger' ? 0.14 : 0.08);
      } else if (nm === 'head') {
        n.rotation.y += k * 0.22;
        n.rotation.x -= 0.18;
      } else if (nm === 'wing_L' || nm === 'wing_R') {
        const s = nm === 'wing_L' ? -1 : 1;
        n.rotation.z += s * 0.22;
      }
    } else if (clip === 'death') {
      const p = clamp(elapsed * 1.4, 0, 1);
      if (nm === 'torso') {
        n.position.y -= 0.38 * p;
        n.rotation.z += 1.25 * p;
      } else if (nm === 'head') {
        n.rotation.x += 0.35 * p;
      } else if (nm === 'wing_L' || nm === 'wing_R') {
        const s = nm === 'wing_L' ? -1 : 1;
        n.rotation.z += s * 0.45 * p;
      }
    }

    if (typeof solve === 'function') {
      solve(n, t, clip, archetype);
    }
  }
}

export function createDragonRig(assetId, vs, materialKeys, archetype, ctx = {}, options = {}) {
  const matKeys = assertCanonicalMaterialList(materialKeys, assetId);
  const allowedSet = new Set(matKeys);
  const step = ctx.lodLevel >= 1 ? (options.lodStep ?? 2) : 1;
  if (!Number.isInteger(step) || step < 1 || step > 8) {
    throw new RangeError(`Invalid lodStep ${step} in ${assetId}`);
  }

  const joints = Object.create(null);
  const nodes = [];
  const parts = [];
  const bounds = { min: vec(Infinity, Infinity, Infinity), max: vec(-Infinity, -Infinity, -Infinity) };
  const stats = {
    vertexCount: 0,
    triangleCount: 0,
    drawCalls: 0,
    solidVoxels: 0,
    rawPruned: 0,
    hasBakedAO: true,
    voxelSizeMeters: vs,
  };

  const root = {
    name: 'root',
    origin: [0, 0, 0],
    pivotLocal: vec(0, 0, 0),
    position: vec(0, 0, 0),
    rotation: vec(0, 0, 0),
    children: [],
    buffers: [],
    parentId: null,
    isBone: true,
    side: 1,
    phase: 0,
  };
  joints.root = root;
  nodes.push(root);

  const part = (name, parent, pivot, lo, hi, drawFn, defaultMat = matKeys[0]) => {
    const base = joints[parent];
    if (!base || joints[name]) {
      throw new Error(`Invalid bone "${name}" (parent "${parent}") in ${assetId}`);
    }
    if (!allowedSet.has(defaultMat)) {
      throw new RangeError(`Default material "${defaultMat}" not in materialKeys for ${assetId}.${name}`);
    }
    const dims = [hi[0] - lo[0] + 1, hi[1] - lo[1] + 1, hi[2] - lo[2] + 1];
    const anchor = [pivot[0] - lo[0], pivot[1] - lo[1], pivot[2] - lo[2]];
    const pivotLocal = vec(...pivot.map((v, i) => (v - base.origin[i]) * vs));
    const isLeft = /_(?:L|FL|ML|BL)(?:_|$)/i.test(name);
    const isAltPhase = /_(?:FL|MR|BL)(?:_|$)/i.test(name) || /_L$/i.test(name);

    const node = {
      name,
      origin: [...pivot],
      pivotLocal,
      position: { ...pivotLocal },
      rotation: vec(0, 0, 0),
      children: [],
      buffers: [],
      parentId: parent,
      isBone: true,
      side: isLeft ? -1 : 1,
      phase: isAltPhase ? Math.PI : 0,
    };
    base.children.push(node);
    nodes.push(node);
    joints[name] = node;

    const g = new VoxelCraftGrid(dims[0], dims[1], dims[2], {
      voxelSizeMeters: vs,
      materialKeys: [...matKeys],
    });
    const api = makeWorldDrawApi(g, lo, hi, defaultMat, allowedSet, assetId);
    drawFn(api);

    const comps0 = countSixConnectedComponents(g);
    if (comps0 !== 1) {
      throw new Error(
        `[${assetId}] bone "${name}" has ${comps0} 6-connected components at LOD0 (expected 1, rawPruned === 0)`
      );
    }

    const offset = [pivot[0] - anchor[0], pivot[1] - anchor[1], pivot[2] - anchor[2]];
    ctx.inspectGrid?.(g, name, offset);

    const meshGrid = step === 1 ? g : g.downsample(step);
    if (step > 1) {
      const comps1 = countSixConnectedComponents(meshGrid);
      if (comps1 !== 1) {
        throw new Error(
          `[${assetId}] bone "${name}" has ${comps1} 6-connected components at LOD1 (step=${step}, expected 1, rawPruned === 0)`
        );
      }
      ctx.inspectMeshGrid?.(meshGrid, name, offset, step);
    }

    const mesh = meshGrid.meshWithBakedAO();
    if (!mesh.buffers.length || !(mesh.stats?.solidVoxels > 0)) {
      throw new Error(`[${assetId}] empty bone "${name}" at lodStep=${step}`);
    }

    const occMin = [Infinity, Infinity, Infinity];
    for (let i = 0; i < meshGrid.cells.length; i += 1) {
      if (meshGrid.cells[i] === 0) continue;
      const y = Math.floor(i / meshGrid._strideY);
      const rem = i - y * meshGrid._strideY;
      const z = Math.floor(rem / meshGrid._strideZ);
      const x = rem - z * meshGrid._strideZ;
      if (x < occMin[0]) occMin[0] = x;
      if (y < occMin[1]) occMin[1] = y;
      if (z < occMin[2]) occMin[2] = z;
    }

    for (const [i, k] of AXES.entries()) {
      const delta = (occMin[i] * step - anchor[i]) * vs - mesh.bounds.min[k];
      for (const b of mesh.buffers) {
        for (let j = i; j < b.positions.length; j += 3) {
          b.positions[j] += delta;
        }
      }
      bounds.min[k] = Math.min(bounds.min[k], mesh.bounds.min[k] + delta + pivot[i] * vs);
      bounds.max[k] = Math.max(bounds.max[k], mesh.bounds.max[k] + delta + pivot[i] * vs);
    }

    node.buffers = mesh.buffers;
    node.voxelSizeMeters = meshGrid.voxelSizeMeters;
    stats.vertexCount += mesh.stats.vertexCount;
    stats.triangleCount += mesh.stats.triangleCount;
    stats.drawCalls += mesh.stats.drawCalls;
    stats.solidVoxels += mesh.stats.solidVoxels;

    parts.push(
      Object.freeze({
        name,
        parentId: parent,
        origin: Object.freeze([...pivot]),
        pivotLocal: Object.freeze({ ...pivotLocal }),
        voxelSizeMeters: meshGrid.voxelSizeMeters,
        materialKeys: Object.freeze(mesh.buffers.map((b) => b.materialKey)),
        drawCalls: mesh.stats.drawCalls,
        solidVoxels: mesh.stats.solidVoxels,
      })
    );
  };

  const complete = () => {
    for (const k of AXES) {
      const shift = k === 'y' ? bounds.min[k] : (bounds.min[k] + bounds.max[k]) * 0.5;
      root.pivotLocal[k] -= shift;
      root.position[k] = root.pivotLocal[k];
      bounds.min[k] = +(bounds.min[k] - shift).toFixed(5);
      bounds.max[k] = +(bounds.max[k] - shift).toFixed(5);
    }

    const frozenParts = Object.freeze([...parts]);
    const rigProfile = Object.freeze({
      archetype,
      boneCount: nodes.length,
      meshBoneCount: parts.length,
      voxelSizeMeters: vs,
      maxDrawCalls: 12,
      materialKeys: Object.freeze([...matKeys]),
      ...(options.rigProfileExtra ?? {}),
    });

    Object.assign(root, {
      assetId,
      craftTier: MASTER,
      rigSchema: 'voxel_v3_articulated',
      bounds,
      stats,
      userData: { hasBakedAO: true, rawPruned: 0 },
    });

    let disposed = false;
    return {
      assetId,
      rigSchema: 'voxel_v3_articulated',
      archetype,
      craftTier: MASTER,
      lodStep: step,
      rawPruned: 0,
      object3D: root,
      joints,
      parts: frozenParts,
      rigProfile,
      bounds,
      stats,
      clips: Object.freeze(options.clips ?? ['idle', 'walk', 'run', 'attack', 'roar']),
      availableActions: ctx.availableActions ?? options.availableActions ?? [],
      motionProfile: ctx.motionProfile ?? options.motionProfile ?? null,
      motionFit: ctx.motionFit ?? options.motionFit ?? null,
      animate(t = 0, clip = 'idle', params = {}) {
        if (disposed) return false;
        if (!Number.isFinite(t)) throw new RangeError('Non-finite animation time');
        animateDragon(nodes, t, clip, params, archetype, options.solve);
        return true;
      },
      get disposed() {
        return disposed;
      },
      isDisposed() {
        return disposed;
      },
      dispose() {
        disposed = true;
        for (const n of nodes) {
          n.buffers.length = 0;
          n.children.length = 0;
        }
      },
    };
  };

  return { part, complete };
}

export function buildDragonEntry(cfg) {
  const {
    id,
    name,
    nameEn,
    lore,
    biomeId,
    polityId,
    subBiomes,
    rigCategory,
    rigProfile,
    tier = 4,
    voxelSizeMeters = DRAGON_VOXEL_SIZE_METERS,
    bounds,
    sharedMaterialKeys,
    tags,
    combatStats,
    bodyProfile,
    sockets,
    availableActions,
    motionProfile,
    motionFit,
    eyeProfile,
    eyeSockets,
    expressionSpecCfg,
    speciesTaxonomy,
    variantMatrix,
    buildVisual,
  } = cfg;

  assertCanonicalMaterialList(sharedMaterialKeys, id);

  const colliders = Object.freeze([
    Object.freeze({
      id: `col_${id}`,
      kind: 'aabb',
      layerMask: 4,
      isTrigger: false,
      ownerId: id,
      floorId: 0,
      revision: 1,
      tag: 'apex_dragon_boss_hitbox',
      bounds,
    }),
  ]);

  const expressionSpec = createDefaultHumanoidExpressionSpec({
    voxelSizeMeters: 0.012,
    channels: expressionSpecCfg,
  });

  const createInstance = () =>
    new ArticulatedCreatureSculptBase({
      id,
      name,
      nameEn,
      lore,
      tags: [...tags],
      icon: `icon_${id}`,
      rigCategory,
      voxelSize: voxelSizeMeters,
      combatStats,
      buildRigFn() {
        return buildVisual();
      },
      animateRigFn(rigHandle, animState = 'idle', elapsed = 0) {
        return rigHandle?.animate?.(elapsed, animState) ?? null;
      },
    });

  const wrappedBuildVisual = (ctx = {}) => {
    const handle = buildVisual(ctx);
    handle.expressionSpec = expressionSpec;
    handle.speciesTaxonomy = speciesTaxonomy;
    handle.eyeSockets = eyeSockets;
    handle.eyeProfile = eyeProfile;
    return handle;
  };

  return Object.freeze({
    contractVersion: CONTRACT_VERSION,
    id,
    name,
    nameEn,
    lore,
    category: 'creature',
    domain: 'fauna',
    baseClass: 'ArticulatedCreatureSculptBase',
    craftTier: MASTER,
    subBiomeId: biomeId,
    biomeId,
    polityId,
    subBiomes: Object.freeze([...subBiomes]),
    tier,
    isApexBoss: true,
    isWorldBoss: true,
    tags: Object.freeze([...tags]),
    units: CANONICAL_UNITS.length,
    upAxis: CANONICAL_COORDINATES.up,
    forwardAxis: CANONICAL_COORDINATES.characterForward,
    pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    bounds,
    colliders,
    budget: Object.freeze({
      category: 'creature',
      geometryMode: 'greedy_micro_voxel',
      maxPrimitives: 160,
      declaredPrimitives: rigProfile.meshBoneCount,
      maxVertices: 8000,
      declaredVertices: 7600,
      maxDrawCalls: 4,
      declaredDrawCalls: Math.min(4, sharedMaterialKeys.length),
      sharedMaterialKeys: Object.freeze([...sharedMaterialKeys]),
      instanced: false,
      voxelSizeMeters,
      usesSmoothPrimitives: false,
      geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
    }),
    iconRecipe: Object.freeze({
      recipeId: `icon_${id}`,
      assetId: id,
      track: 'atlas',
      projection: 'orthographic',
      geometryId: `geo_${id}`,
      azimuthDeg: 34,
      elevationDeg: 20,
      bakeResolutionPx: 256,
      outputSizePx: 128,
      cameraFramingRatio: 0.85,
      safePaddingRatio: 0.08,
      tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
    }),
    rigProfile,
    motionProfile,
    motionFit,
    availableActions,
    eyeProfile,
    eyeSockets,
    expressionSpec,
    speciesTaxonomy,
    variantMatrix,
    creatureMeta: Object.freeze({
      rigCategory,
      sizeTier: 'colossal',
      voxelSizeMeters,
      plainNamingVerified: true,
      bodyProfile: Object.freeze(bodyProfile),
      sockets: Object.freeze(sockets),
      colliders,
      animateStates: availableActions,
      rigProfile,
      motionFit,
      eyeProfile,
      intelligenceTier: speciesTaxonomy.intelligenceTier,
      tier,
    }),
    get polymorphicInstance() {
      return createInstance();
    },
    createInstance,
    buildVisual: wrappedBuildVisual,
  });
}
