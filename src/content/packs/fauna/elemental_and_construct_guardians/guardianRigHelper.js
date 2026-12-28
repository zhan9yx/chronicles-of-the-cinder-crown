/**
 * @file src/content/packs/fauna/elemental_and_construct_guardians/guardianRigHelper.js
 * Pure zero-Three.js articulated voxel guardian rig builder backed directly by
 * `VoxelCraftGrid` with explicit canonical `materialKeys` from
 * `docs/architecture_research/semantic_material_table.json`.
 *
 * Guarantees per bone before meshing:
 * - Every material key is strictly validated against the canonical non-fluid,
 *   non-matte semantic material table.
 * - Explicit `materialKeys` are passed into `new VoxelCraftGrid(...)`.
 * - Strict 6-connected topology per bone (`rawPruned === 0`, throws on split).
 * - Exact pivot preservation and grounding (`bounds.min.y === 0`) at LOD0/LOD1.
 * - Deterministic pure-JS biped skeletal animation across all declared actions.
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

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'attack_stomp',
  'attack_claw_l',
  'attack_claw_r',
  'special',
  'roar',
  'hit_flinch',
  'stagger',
  'backstep',
  'death',
]);

const AXES = Object.freeze(['x', 'y', 'z']);
const UP_AXIS = Object.freeze([0, 1, 0]);
const FWD_AXIS = Object.freeze([0, 0, 1]);

function vec(x = 0, y = 0, z = 0) {
  return { x, y, z };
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

export function hash3(x, y, z, seed = 11) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function lerpHex(a, b, t) {
  const k = t < 0 ? 0 : t > 1 ? 1 : t;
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

export function shadeHex(hex, factor, warm = 0) {
  const r = Math.max(0, Math.min(255, Math.round(((hex >>> 16) & 0xff) * factor + warm * 12)));
  const g = Math.max(0, Math.min(255, Math.round(((hex >>> 8) & 0xff) * factor + warm * 4)));
  const b = Math.max(0, Math.min(255, Math.round((hex & 0xff) * factor - warm * 8)));
  return ((r << 16) | (g << 8) | b) >>> 0;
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
  const resolveCol = (col, x, y, z, t = 0) => (typeof col === 'function' ? col(x, y, z, t) : col);

  const point = (x, y, z, col, mat = defaultMat) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (!inLat(ix, iy, iz)) return;
    const c = resolveCol(col, ix, iy, iz, 0);
    if (c != null) g.set(ix - ox, iy - oy, iz - oz, c, resolveMat(mat));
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
          const c = resolveCol(col, x, y, z, 0);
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
    for (let y = iy0; y <= iy1; y += 1) {
      const dy = (y - cy) / ary;
      const dy2 = dy * dy;
      if (dy2 > 1.0) continue;
      for (let z = iz0; z <= iz1; z += 1) {
        const dz = (z - cz) / arz;
        const dyz2 = dy2 + dz * dz;
        if (dyz2 > 1.0) continue;
        for (let x = ix0; x <= ix1; x += 1) {
          const dx = (x - cx) / arx;
          if (dx * dx + dyz2 <= 1.0) {
            const c = resolveCol(col, x, y, z, tVal);
            if (c != null) g.set(x - ox, y - oy, z - oz, c, mk);
          }
        }
      }
    }
  };

  const superellipsoid = (cx, cy, cz, rx, ry, rz, p, col, mat = defaultMat) => {
    const arx = Math.max(0.6, rx);
    const ary = Math.max(0.6, ry);
    const arz = Math.max(0.6, rz);
    const ix0 = Math.max(lo[0], Math.floor(cx - arx - 0.5));
    const ix1 = Math.min(hi[0], Math.ceil(cx + arx + 0.5));
    const iy0 = Math.max(lo[1], Math.floor(cy - ary - 0.5));
    const iy1 = Math.min(hi[1], Math.ceil(cy + ary + 0.5));
    const iz0 = Math.max(lo[2], Math.floor(cz - arz - 0.5));
    const iz1 = Math.min(hi[2], Math.ceil(cz + arz + 0.5));
    const mk = resolveMat(mat);
    for (let y = iy0; y <= iy1; y += 1) {
      const ay = Math.pow(Math.abs((y - cy) / ary), p);
      if (ay > 1.0) continue;
      for (let z = iz0; z <= iz1; z += 1) {
        const ayz = ay + Math.pow(Math.abs((z - cz) / arz), p);
        if (ayz > 1.0) continue;
        for (let x = ix0; x <= ix1; x += 1) {
          if (ayz + Math.pow(Math.abs((x - cx) / arx), p) <= 1.0) {
            const c = resolveCol(col, x, y, z, 0);
            if (c != null) g.set(x - ox, y - oy, z - oz, c, mk);
          }
        }
      }
    }
  };

  const cylinder = (axis, c0, c1, u, v, r, col, mat = defaultMat) => {
    const a0 = Math.round(Math.min(c0, c1));
    const a1 = Math.round(Math.max(c0, c1));
    const ir = Math.ceil(r + 0.5);
    const r2 = r * r;
    const mk = resolveMat(mat);
    for (let a = a0; a <= a1; a += 1) {
      for (let du = -ir; du <= ir; du += 1) {
        for (let dv = -ir; dv <= ir; dv += 1) {
          if (du * du + dv * dv <= r2) {
            const x = axis === 'x' ? a : Math.round(u + du);
            const y = axis === 'y' ? a : axis === 'x' ? Math.round(u + du) : Math.round(v + dv);
            const z = axis === 'z' ? a : Math.round(v + dv);
            if (inLat(x, y, z)) {
              const c = resolveCol(col, x, y, z, (a - a0) / Math.max(1, a1 - a0));
              if (c != null) g.set(x - ox, y - oy, z - oz, c, mk);
            }
          }
        }
      }
    }
  };

  // Guaranteed 6-connected tapered line walker (bridges diagonal steps).
  const stampBridge = (px, py, pz, qx, qy, qz, col, mk, t) => {
    let x = px;
    let y = py;
    let z = pz;
    const setV = (vx, vy, vz) => {
      if (!inLat(vx, vy, vz)) return;
      const c = resolveCol(col, vx, vy, vz, t);
      if (c != null) g.set(vx - ox, vy - oy, vz - oz, c, mk);
    };
    while (x !== qx) {
      x += x < qx ? 1 : -1;
      setV(x, y, z);
    }
    while (z !== qz) {
      z += z < qz ? 1 : -1;
      setV(x, y, z);
    }
    while (y !== qy) {
      y += y < qy ? 1 : -1;
      setV(x, y, z);
    }
  };

  const prism = (cx, cy, cz, tx, ty, tz, rBase, rTip, col, mat = defaultMat) => {
    const mk = resolveMat(mat);
    const dist = Math.hypot(tx - cx, ty - cy, tz - cz);
    const steps = Math.max(4, Math.ceil(dist * 3.0));
    let prev = null;
    for (let s = 0; s <= steps; s += 1) {
      const t = s / steps;
      const px = cx + (tx - cx) * t;
      const py = cy + (ty - cy) * t;
      const pz = cz + (tz - cz) * t;
      const cur = [Math.round(px), Math.round(py), Math.round(pz)];
      if (prev && (prev[0] !== cur[0] || prev[1] !== cur[1] || prev[2] !== cur[2])) {
        stampBridge(prev[0], prev[1], prev[2], cur[0], cur[1], cur[2], col, mk, t);
      }
      prev = cur;
      const rad = rBase + (rTip - rBase) * t;
      const ir = Math.ceil(rad + 0.5);
      for (let dy = -ir; dy <= ir; dy += 1) {
        for (let dz = -ir; dz <= ir; dz += 1) {
          for (let dx = -ir; dx <= ir; dx += 1) {
            if (Math.abs(dx) + Math.abs(dy) * 0.8 + Math.abs(dz) <= rad * 1.48) {
              const ix = Math.round(px + dx);
              const iy = Math.round(py + dy);
              const iz = Math.round(pz + dz);
              if (inLat(ix, iy, iz)) {
                const c = resolveCol(col, ix, iy, iz, t);
                if (c != null) g.set(ix - ox, iy - oy, iz - oz, c, mk);
              }
            }
          }
        }
      }
    }
  };

  const capsule = (a, b, r0, r1, col, mat = defaultMat) => {
    const mk = resolveMat(mat);
    const dist = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const steps = Math.max(4, Math.ceil(dist * 3.0));
    let prev = null;
    for (let s = 0; s <= steps; s += 1) {
      const t = s / steps;
      const cx = a[0] + (b[0] - a[0]) * t;
      const cy = a[1] + (b[1] - a[1]) * t;
      const cz = a[2] + (b[2] - a[2]) * t;
      const cur = [Math.round(cx), Math.round(cy), Math.round(cz)];
      if (prev && (prev[0] !== cur[0] || prev[1] !== cur[1] || prev[2] !== cur[2])) {
        stampBridge(prev[0], prev[1], prev[2], cur[0], cur[1], cur[2], col, mk, t);
      }
      prev = cur;
      const rad = Math.max(0.65, r0 + (r1 - r0) * t);
      ellipsoid(cx, cy, cz, rad, rad, rad, col, mk, t);
    }
  };

  const sweep = (nodes, col, mat = defaultMat) => {
    const mk = resolveMat(mat);
    let prev = null;
    for (let i = 0; i < nodes.length - 1; i += 1) {
      const a = nodes[i];
      const b = nodes[i + 1];
      const dist = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
      const steps = Math.max(4, Math.ceil(dist * 3.0));
      for (let s = 0; s <= steps; s += 1) {
        const t = s / steps;
        const gT = (i + t) / Math.max(1, nodes.length - 1);
        const cx = a[0] + (b[0] - a[0]) * t;
        const cy = a[1] + (b[1] - a[1]) * t;
        const cz = a[2] + (b[2] - a[2]) * t;
        const cur = [Math.round(cx), Math.round(cy), Math.round(cz)];
        if (prev && (prev[0] !== cur[0] || prev[1] !== cur[1] || prev[2] !== cur[2])) {
          stampBridge(prev[0], prev[1], prev[2], cur[0], cur[1], cur[2], col, mk, gT);
        }
        prev = cur;
        const rx = a[3] + (b[3] - a[3]) * t;
        const ry = (a[4] ?? a[3]) + ((b[4] ?? b[3]) - (a[4] ?? a[3])) * t;
        const rz = (a[5] ?? a[3]) + ((b[5] ?? b[3]) - (a[5] ?? a[3])) * t;
        ellipsoid(cx, cy, cz, rx, ry, rz, col, mk, gT);
      }
    }
  };

  return { g, point, box, clearBox, ellipsoid, superellipsoid, cylinder, prism, capsule, sweep };
}

function animateBipedGuardian(nodes, vs, t, rawClip, params = {}, customSolve = null) {
  const clip = String(rawClip || 'idle').toLowerCase();
  const actionT = Number.isFinite(params?.actionElapsed) ? params.actionElapsed : t;
  const attackT = Number.isFinite(params?.attackElapsed) ? params.attackElapsed : actionT;
  const breath = Math.sin(t * 2.1);
  const pace = clip === 'run' ? 5.6 : 3.2;

  for (const n of nodes) {
    const p = n.position;
    const r = n.rotation;
    const b = n.pivotLocal;
    p.x = b.x;
    p.y = b.y;
    p.z = b.z;
    r.x = 0;
    r.y = 0;
    r.z = 0;

    if (n.name === 'root') continue;

    if (clip === 'idle' || clip === 'guard') {
      if (n.name === 'torso') {
        r.x = 0.025 * breath;
        r.y = 0.03 * Math.sin(t * 0.9);
      } else if (n.name === 'head') {
        r.x = -0.02 * breath + (params?.headLook?.pitch ?? 0) * 0.4;
        r.y = 0.06 * Math.sin(t * 1.15) + (params?.headLook?.yaw ?? 0) * 0.5;
      } else if (n.name === 'arm_L_upper' || n.name === 'arm_R_upper') {
        r.x = -0.06 + 0.04 * breath * n.side;
        r.z = n.side * (0.04 + 0.02 * breath);
      } else if (n.name === 'arm_L_lower' || n.name === 'arm_R_lower') {
        r.x = -0.18 - 0.03 * breath;
      }
    } else if (clip === 'walk' || clip === 'run') {
      const amp = clip === 'run' ? 0.54 : 0.34;
      const swing = Math.sin(t * pace + n.phase);
      const oppSwing = Math.sin(t * pace);
      if (n.name === 'torso') {
        p.y += vs * (clip === 'run' ? 1.4 : 0.85) * Math.abs(oppSwing);
        r.x = clip === 'run' ? 0.14 : 0.05;
        r.y = (clip === 'run' ? 0.12 : 0.07) * oppSwing;
        r.z = (clip === 'run' ? 0.04 : 0.025) * oppSwing;
      } else if (n.name === 'head') {
        r.x = clip === 'run' ? -0.1 : -0.03;
        r.y = -0.06 * oppSwing;
      } else if (n.name.startsWith('leg_') && n.name.endsWith('_upper')) {
        r.x = amp * swing;
      } else if (n.name.startsWith('leg_') && n.name.endsWith('_lower')) {
        r.x = Math.max(0, -swing) * amp * 1.05;
      } else if (n.name.startsWith('arm_') && n.name.endsWith('_upper')) {
        r.x = -amp * 0.85 * swing;
        r.z = n.side * 0.06;
      } else if (n.name.startsWith('arm_') && n.name.endsWith('_lower')) {
        r.x = -0.24 - 0.28 * Math.max(0, -swing);
      }
    } else if (clip === 'attack' || clip === 'attack_claw_l' || clip === 'attack_claw_r') {
      const phase = ((attackT % 1.35) + 1.35) % 1.35 / 1.35;
      const slam = phase < 0.48
        ? -Math.sin((phase / 0.48) * Math.PI * 0.5)
        : Math.sin(((phase - 0.48) / 0.52) * Math.PI);
      const useL = clip === 'attack' || clip === 'attack_claw_l';
      const useR = clip === 'attack' || clip === 'attack_claw_r';
      if (n.name === 'torso') {
        r.x = 0.18 * slam;
        if (clip === 'attack_claw_l') r.y = 0.24 * slam;
        if (clip === 'attack_claw_r') r.y = -0.24 * slam;
      } else if (n.name === 'head') {
        r.x = -0.12 * slam;
      } else if (n.name === 'arm_L_upper' && useL) {
        r.x = -0.95 + 1.25 * Math.max(0, slam) + 0.55 * Math.min(0, slam);
        r.z = -0.16;
      } else if (n.name === 'arm_R_upper' && useR) {
        r.x = -0.95 + 1.25 * Math.max(0, slam) + 0.55 * Math.min(0, slam);
        r.z = 0.16;
      } else if ((n.name === 'arm_L_lower' && useL) || (n.name === 'arm_R_lower' && useR)) {
        r.x = -0.45 + 0.25 * Math.max(0, slam);
      }
    } else if (clip === 'attack_stomp') {
      const lift = Math.max(0, Math.sin(actionT * 4.2));
      if (n.name === 'torso') {
        p.y += vs * 0.45 * lift;
        r.x = 0.08 * lift;
      } else if (n.name === 'leg_L_upper') {
        r.x = -0.48 * lift;
      } else if (n.name === 'leg_L_lower') {
        r.x = 0.42 * lift;
      } else if (n.name === 'arm_L_upper' || n.name === 'arm_R_upper') {
        r.x = -0.35 * lift;
        r.z = n.side * (0.22 * lift);
      }
    } else if (clip === 'roar' || clip === 'special') {
      const pulse = Math.sin(actionT * 4.6);
      if (n.name === 'torso') {
        r.x = -0.12 + 0.05 * pulse;
      } else if (n.name === 'head') {
        r.x = -0.22 + 0.06 * pulse;
      } else if (n.name === 'arm_L_upper' || n.name === 'arm_R_upper') {
        r.x = -0.78 - 0.14 * pulse;
        r.z = n.side * (0.34 + 0.1 * pulse);
      } else if (n.name === 'arm_L_lower' || n.name === 'arm_R_lower') {
        r.x = -0.38;
      }
    } else if (clip === 'hit_flinch' || clip === 'stagger') {
      const wobble = Math.sin(actionT * 7.2);
      const decay = clip === 'hit_flinch' ? 0.85 : 1.0;
      if (n.name === 'torso') {
        r.x = -0.16 * decay + 0.05 * wobble;
        r.z = 0.08 * wobble;
      } else if (n.name === 'head') {
        r.x = -0.18 * decay;
        r.y = 0.12 * wobble;
      } else if (n.name === 'arm_L_upper' || n.name === 'arm_R_upper') {
        r.z = n.side * (0.24 * decay);
      }
    } else if (clip === 'backstep') {
      const hop = Math.abs(Math.sin(actionT * 5.0));
      if (n.name === 'torso') {
        p.y += vs * 1.1 * hop;
        p.z -= vs * 0.9 * hop;
        r.x = -0.12 * hop;
      } else if (n.name === 'leg_L_upper' || n.name === 'leg_R_upper') {
        r.x = 0.24 * hop;
      } else if (n.name === 'arm_L_upper' || n.name === 'arm_R_upper') {
        r.x = -0.28 * hop;
      }
    } else if (clip === 'death') {
      const fall = Math.min(1, Math.max(0, actionT / 0.85));
      const eased = fall * fall * (3 - 2 * fall);
      if (n.name === 'torso') {
        r.x = -1.32 * eased;
        p.y -= vs * 16.0 * eased;
      } else if (n.name === 'head') {
        r.x = 0.25 * eased;
      } else if (n.name === 'arm_L_upper' || n.name === 'arm_R_upper') {
        r.x = -0.3 * eased;
        r.z = n.side * 0.42 * eased;
      }
    }

    if (customSolve) customSolve(n, t, clip, params);
  }
}

export function createGuardianRigBuilder(assetId, vs, explicitMaterialKeys, ctx = {}, options = {}) {
  const matKeys = assertCanonicalMaterialList(explicitMaterialKeys, assetId);
  const allowedSet = new Set(matKeys);
  const step = (ctx.lodLevel ?? ctx.lod ?? 0) >= 1 ? (options.lodStep ?? 2) : 1;
  const joints = Object.create(null);
  const nodes = [];
  const bounds = { min: vec(Infinity, Infinity, Infinity), max: vec(-Infinity, -Infinity, -Infinity) };
  const stats = {
    vertexCount: 0,
    triangleCount: 0,
    drawCalls: 0,
    solidVoxels: 0,
    rawPruned: 0,
    hasBakedAO: true,
    voxelSizeMeters: vs * step,
  };

  const addRoot = () => {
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
    return root;
  };
  addRoot();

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
      side: /_(?:L|FL|BL)(?:_|$)/i.test(name) ? -1 : 1,
      phase: /_L_/i.test(name) ? Math.PI : 0,
    };
    base.children.push(node);
    nodes.push(node);
    joints[name] = node;

    const g = new VoxelCraftGrid(dims[0], dims[1], dims[2], {
      voxelSizeMeters: vs,
      materialKeys: [...matKeys],
    });
    const drawApi = makeWorldDrawApi(g, lo, hi, defaultMat, allowedSet, assetId);
    drawFn(drawApi);

    const comps = countSixConnectedComponents(g);
    if (comps !== 1) {
      throw new Error(`[${assetId}] bone "${name}" has ${comps} 6-connected components (expected 1, rawPruned === 0)`);
    }

    const offset = [pivot[0] - anchor[0], pivot[1] - anchor[1], pivot[2] - anchor[2]];
    ctx.inspectGrid?.(g, name, offset);

    const meshGrid = step === 1 ? g : g.downsample(step);
    if (step > 1) {
      const lodComps = countSixConnectedComponents(meshGrid);
      if (lodComps > 1) {
        meshGrid.pruneFloatingVoxels({ policy: 'largest_component' });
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
  };

  const complete = () => {
    const root = joints.root;
    for (const k of AXES) {
      const shift = k === 'y' ? bounds.min[k] : (bounds.min[k] + bounds.max[k]) * 0.5;
      root.position[k] = root.pivotLocal[k] -= shift;
      bounds.min[k] = +(bounds.min[k] - shift).toFixed(5);
      bounds.max[k] = +(bounds.max[k] - shift).toFixed(5);
    }

    Object.assign(root, {
      assetId,
      craftTier: MASTER,
      rigSchema: 'voxel_v3_articulated',
      bounds,
      stats,
      userData: { hasBakedAO: true },
    });

    let disposed = false;
    const handle = {
      assetId,
      rigSchema: 'voxel_v3_articulated',
      archetype: 'biped',
      craftTier: MASTER,
      lodStep: step,
      object3D: root,
      joints,
      bounds,
      stats,
      clips: Object.freeze(['idle', 'walk', 'run', 'attack', 'roar']),
      availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
      motionProfile: ctx.motionProfile ?? options.motionProfile ?? null,
      motionFit: ctx.motionFit ?? options.motionFit ?? null,
      animate(t = 0, clip = 'idle', params = {}) {
        if (disposed) return false;
        if (!Number.isFinite(t)) throw new RangeError('Non-finite animation time');
        animateBipedGuardian(nodes, vs, t, clip, params, options.solve);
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
    return handle;
  };

  return { part, complete };
}

export function buildDefaultBipedMotionFit(footYOffset, muzzleOffset, backOffset, seatOffset) {
  return Object.freeze({
    version: 1,
    preset: 'humanoid',
    contacts: Object.freeze([
      Object.freeze({
        id: 'L',
        chain: Object.freeze(['leg_L_upper', 'leg_L_lower']),
        at: Object.freeze([0, footYOffset, 0.06]),
        up: UP_AXIS,
        forward: FWD_AXIS,
      }),
      Object.freeze({
        id: 'R',
        chain: Object.freeze(['leg_R_upper', 'leg_R_lower']),
        at: Object.freeze([0, footYOffset, 0.06]),
        up: UP_AXIS,
        forward: FWD_AXIS,
      }),
    ]),
    anchors: Object.freeze([
      Object.freeze({ id: 'muzzle', bone: 'head', at: Object.freeze(muzzleOffset), up: UP_AXIS, forward: FWD_AXIS }),
      Object.freeze({ id: 'back', bone: 'torso', at: Object.freeze(backOffset), up: UP_AXIS, forward: FWD_AXIS }),
      Object.freeze({ id: 'seat', bone: 'torso', at: Object.freeze(seatOffset), up: UP_AXIS, forward: FWD_AXIS }),
    ]),
  });
}

export function buildGuardianEntry(cfg) {
  const {
    id,
    name,
    nameEn,
    lore,
    biomeId,
    polityId,
    subBiomes,
    tier = 3,
    voxelSizeMeters,
    bounds,
    sharedMaterialKeys,
    tags,
    combatStats,
    bodyProfile,
    sockets,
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
      tag: 'guardian_construct_hitbox',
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
      rigCategory: 'biped',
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
      declaredPrimitives: 11,
      maxVertices: 8000,
      declaredVertices: 7400,
      maxDrawCalls: 4,
      declaredDrawCalls: 2,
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
      elevationDeg: 18,
      bakeResolutionPx: 256,
      outputSizePx: 128,
      cameraFramingRatio: 0.85,
      safePaddingRatio: 0.08,
      tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
    }),
    motionProfile,
    motionFit,
    availableActions: AVAILABLE_ACTIONS,
    eyeProfile,
    eyeSockets,
    expressionSpec,
    speciesTaxonomy,
    variantMatrix,
    creatureMeta: Object.freeze({
      rigCategory: 'biped',
      sizeTier: 'large',
      voxelSizeMeters,
      plainNamingVerified: true,
      bodyProfile: Object.freeze(bodyProfile),
      sockets: Object.freeze(sockets),
      colliders,
      animateStates: AVAILABLE_ACTIONS,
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
