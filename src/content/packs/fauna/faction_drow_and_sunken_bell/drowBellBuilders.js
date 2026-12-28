/**
 * @file src/content/packs/fauna/faction_drow_and_sunken_bell/drowBellBuilders.js
 * Shared pure-JS zero-Three.js micro-voxel sculpting primitives, strict canonical
 * material guards, and articulated humanoid contract builders for
 * `pack_faction_drow_and_sunken_bell`.
 *
 * Canonical constraints:
 * - Zero external rendering engine imports.
 * - Strict canonical non-matte semantic materials only (allowlist enforced).
 * - Zero legacy clip-wrapper or duplicate high-tier variant tables.
 * - Zero spaced middle dots or Unicode emoji.
 * - All thin sculptural details (chains, ears, braids, spikes, cage bars, bell
 *   clappers) use 6-connected stamping so zero floating micro-voxels exist.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { ArticulatedCreatureSculptBase } from '../../../../registry/PolymorphicBaseClasses.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import { lerpColorHex, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { MASTER, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { createDefaultHumanoidExpressionSpec } from '../../shared/FacialExpressionContract.js';

export const PACK_ID = 'pack_faction_drow_and_sunken_bell';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'fauna';
export const DEFAULT_VOXEL_SIZE = 0.015;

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

export const CANONICAL_HUMANOID_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'special',
  'prowl',
  'backstep',
  'attack_claw_l',
  'attack_claw_r',
  'attack_charge',
  'hit_flinch',
  'stagger',
  'roar',
  'sleep',
  'death',
]);

const CANONICAL_SEMANTIC_MATERIALS = new Set([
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

export function assertCanonicalMaterial(matKey, fallback = null) {
  const key = matKey ?? fallback;
  if (typeof key !== 'string' || !CANONICAL_SEMANTIC_MATERIALS.has(key)) {
    throw new RangeError(
      `Forbidden or non-canonical semantic material "${String(matKey)}" in ${PACK_ID}`
    );
  }
  return key;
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

export function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

export function resolveColor(colorOrFn, x, y, z) {
  if (colorOrFn == null) return null;
  if (typeof colorOrFn === 'function') return colorOrFn(x, y, z);
  return colorOrFn;
}

/**
 * Wraps `kernel.bone` so every sculpting call uses exact world-lattice coordinates
 * and strictly enforces canonical non-matte semantic materials.
 */
export function makeSemanticSculptor(boneFn) {
  boneFn('root', null, [0, 0, 0]);
  return (name, parent, pivot, lo, hi, draw, defaultMat = 'fabric') => {
    const safeDefault = assertCanonicalMaterial(defaultMat);
    const dims = lo.map((n, i) => hi[i] - n + 1);
    if (dims.some((n) => n < 2 || n > 256)) {
      throw new RangeError(`Bone "${name}" grid bounds out of range: ${dims.join('x')}`);
    }
    boneFn(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
      const [ox, oy, oz] = lo;

      const inLat = (x, y, z) =>
        x >= lo[0] && x <= hi[0] && y >= lo[1] && y <= hi[1] && z >= lo[2] && z <= hi[2];

      const isSolidLat = (x, y, z) => {
        const ix = Math.round(x) - ox;
        const iy = Math.round(y) - oy;
        const iz = Math.round(z) - oz;
        return g.isSolid(ix, iy, iz) === 1;
      };

      const point = (x, y, z, colorOrFn, matKey = safeDefault) => {
        const ix = Math.round(x);
        const iy = Math.round(y);
        const iz = Math.round(z);
        if (!inLat(ix, iy, iz)) return;
        const col = resolveColor(colorOrFn, ix, iy, iz);
        if (col == null) return;
        g.set(ix - ox, iy - oy, iz - oz, col, assertCanonicalMaterial(matKey, safeDefault));
      };

      const setIfEmpty = (x, y, z, colorOrFn, matKey = safeDefault) => {
        if (isSolidLat(x, y, z)) return;
        point(x, y, z, colorOrFn, matKey);
      };

      const clearPoint = (x, y, z) => {
        const ix = Math.round(x) - ox;
        const iy = Math.round(y) - oy;
        const iz = Math.round(z) - oz;
        if (g.inBounds(ix, iy, iz)) g.clear(ix, iy, iz);
      };

      const clearBox = (x0, y0, z0, x1, y1, z1) => {
        const ix0 = Math.round(Math.min(x0, x1));
        const ix1 = Math.round(Math.max(x0, x1));
        const iy0 = Math.round(Math.min(y0, y1));
        const iy1 = Math.round(Math.max(y0, y1));
        const iz0 = Math.round(Math.min(z0, z1));
        const iz1 = Math.round(Math.max(z0, z1));
        for (let y = iy0; y <= iy1; y += 1) {
          for (let z = iz0; z <= iz1; z += 1) {
            for (let x = ix0; x <= ix1; x += 1) {
              clearPoint(x, y, z);
            }
          }
        }
      };

      const box = (x0, y0, z0, x1, y1, z1, colFn, matKey = safeDefault) => {
        const ix0 = Math.round(Math.min(x0, x1));
        const ix1 = Math.round(Math.max(x0, x1));
        const iy0 = Math.round(Math.min(y0, y1));
        const iy1 = Math.round(Math.max(y0, y1));
        const iz0 = Math.round(Math.min(z0, z1));
        const iz1 = Math.round(Math.max(z0, z1));
        for (let y = iy0; y <= iy1; y += 1) {
          for (let z = iz0; z <= iz1; z += 1) {
            for (let x = ix0; x <= ix1; x += 1) {
              const res = resolveColor(colFn, x, y, z);
              if (res == null) continue;
              if (Array.isArray(res)) {
                point(x, y, z, res[0], res[1] ?? matKey);
              } else {
                point(x, y, z, res, matKey);
              }
            }
          }
        }
      };

      const ellipsoid = (cx, cy, cz, rx, ry, rz, colFn, matKey = safeDefault, opts = {}) => {
        const emptyOnly = opts.emptyOnly === true;
        const shellMin = opts.shellMin ?? 0;
        const irx = Math.ceil(rx);
        const iry = Math.ceil(ry);
        const irz = Math.ceil(rz);
        const exp = opts.power ?? 2;
        for (let dy = -iry; dy <= iry; dy += 1) {
          for (let dz = -irz; dz <= irz; dz += 1) {
            for (let dx = -irx; dx <= irx; dx += 1) {
              const nx = Math.abs(dx / Math.max(0.01, rx));
              const ny = Math.abs(dy / Math.max(0.01, ry));
              const nz = Math.abs(dz / Math.max(0.01, rz));
              const d = exp === 2
                ? Math.sqrt(nx * nx + ny * ny + nz * nz)
                : Math.pow(Math.pow(nx, exp) + Math.pow(ny, exp) + Math.pow(nz, exp), 1 / exp);
              if (d > 1.0 + (opts.margin ?? 0.04) || d < shellMin) continue;
              const px = Math.round(cx + dx);
              const py = Math.round(cy + dy);
              const pz = Math.round(cz + dz);
              if (emptyOnly && isSolidLat(px, py, pz)) continue;
              const res = resolveColor(colFn, px, py, pz);
              if (res == null) continue;
              if (Array.isArray(res)) point(px, py, pz, res[0], res[1] ?? matKey);
              else point(px, py, pz, res, matKey);
            }
          }
        }
      };

      /**
       * Loft vertical stack of superelliptical cross-sections for anatomical limbs,
       * torsos, skirts, cowls, and greaves.
       * Each slice: [y, cx, cz, rx, rz, power?].
       */
      const loftY = (slices, colFn, matKey = safeDefault, opts = {}) => {
        if (!Array.isArray(slices) || slices.length < 2) return;
        const hollowWall = opts.hollowWall ?? 0;
        const openBack = opts.openBack ?? null;
        for (let i = 0; i < slices.length - 1; i += 1) {
          const s0 = slices[i];
          const s1 = slices[i + 1];
          const y0 = Math.round(Math.min(s0[0], s1[0]));
          const y1 = Math.round(Math.max(s0[0], s1[0]));
          const dySpan = Math.max(1, Math.abs(s1[0] - s0[0]));
          for (let y = y0; y <= y1; y += 1) {
            const t = clamp((y - s0[0]) / (s1[0] - s0[0] || 1), 0, 1);
            const cx = s0[1] + (s1[1] - s0[1]) * t;
            const cz = s0[2] + (s1[2] - s0[2]) * t;
            const rx = Math.max(0.5, s0[3] + (s1[3] - s0[3]) * t);
            const rz = Math.max(0.5, s0[4] + (s1[4] - s0[4]) * t);
            const pwr = (s0[5] ?? 2.2) + ((s1[5] ?? 2.2) - (s0[5] ?? 2.2)) * t;
            const pleatAmp = typeof opts.pleat === 'function' ? opts.pleat(y, t) : (opts.pleat ?? 0);
            const pleatFreq = opts.pleatFreq ?? 8;
            const pad = Math.ceil(Math.max(rx, rz) + Math.abs(pleatAmp) + 1);
            for (let dz = -pad; dz <= pad; dz += 1) {
              for (let dx = -pad; dx <= pad; dx += 1) {
                if (openBack && openBack(dx, y, dz)) continue;
                const ang = Math.atan2(dz, dx);
                const flute = pleatAmp ? Math.sin(ang * pleatFreq + (opts.pleatPhase ?? 0)) * pleatAmp : 0;
                const rEffX = Math.max(0.45, rx + flute);
                const rEffZ = Math.max(0.45, rz + flute);
                const nx = Math.abs(dx / rEffX);
                const nz = Math.abs(dz / rEffZ);
                const d = pwr === 2
                  ? Math.hypot(nx, nz)
                  : Math.pow(Math.pow(nx, pwr) + Math.pow(nz, pwr), 1 / pwr);
                if (d > 1.03) continue;
                if (hollowWall > 0 && d < 1 - hollowWall / Math.max(rEffX, rEffZ)) continue;
                const px = Math.round(cx + dx);
                const pz = Math.round(cz + dz);
                const res = resolveColor(colFn, px, y, pz, d, ang, dySpan);
                if (res == null) continue;
                if (Array.isArray(res)) point(px, y, pz, res[0], res[1] ?? matKey);
                else point(px, y, pz, res, matKey);
              }
            }
          }
        }
      };

      const rod = (nodes, colorOrFn, matKey = safeDefault) => {
        const safeM = assertCanonicalMaterial(matKey, safeDefault);
        const colorFn = typeof colorOrFn === 'function'
          ? (lx, ly, lz) => {
            const res = colorOrFn(lx + ox, ly + oy, lz + oz);
            return Array.isArray(res) ? res[0] : res;
          }
          : null;
        g.sculptTaperedSpine(
          nodes.map(([x, y, z, r]) => ({ x: x - ox, y: y - oy, z: z - oz, r })),
          {
            color: typeof colorOrFn === 'number' ? colorOrFn : 0x555566,
            colorFn,
            matKey: safeM,
            stepsPerSeg: 42,
          }
        );
      };

      /**
       * Strictly 6-connected line drawer so chains, braids, spikes, ribs, and ears
       * never detach into floating diagonal voxel fragments.
       */
      const line6 = (p0, p1, colFn, matKey = safeDefault, radius = 0) => {
        let ix = Math.round(p0[0]);
        let iy = Math.round(p0[1]);
        let iz = Math.round(p0[2]);
        const tx = Math.round(p1[0]);
        const ty = Math.round(p1[1]);
        const tz = Math.round(p1[2]);
        const stamp = (px, py, pz) => {
          if (radius <= 0.15) {
            const res = resolveColor(colFn, px, py, pz);
            if (res == null) return;
            if (Array.isArray(res)) point(px, py, pz, res[0], res[1] ?? matKey);
            else point(px, py, pz, res, matKey);
            return;
          }
          const ir = Math.ceil(radius);
          for (let dy = -ir; dy <= ir; dy += 1) {
            for (let dz = -ir; dz <= ir; dz += 1) {
              for (let dx = -ir; dx <= ir; dx += 1) {
                if (dx * dx + dy * dy + dz * dz > radius * radius + 0.35) continue;
                const wx = px + dx;
                const wy = py + dy;
                const wz = pz + dz;
                const res = resolveColor(colFn, wx, wy, wz);
                if (res == null) continue;
                if (Array.isArray(res)) point(wx, wy, wz, res[0], res[1] ?? matKey);
                else point(wx, wy, wz, res, matKey);
              }
            }
          }
        };
        stamp(ix, iy, iz);
        let guard = 256;
        while ((ix !== tx || iy !== ty || iz !== tz) && guard > 0) {
          guard -= 1;
          const dx = tx - ix;
          const dy = ty - iy;
          const dz = tz - iz;
          const ax = Math.abs(dx);
          const ay = Math.abs(dy);
          const az = Math.abs(dz);
          if (ay >= ax && ay >= az) iy += Math.sign(dy);
          else if (ax >= az) ix += Math.sign(dx);
          else iz += Math.sign(dz);
          stamp(ix, iy, iz);
        }
      };

      /**
       * 6-connected catenary chain arc with subtle link-bead thickening every few voxels.
       */
      const chain6 = (p0, p1, sagY, colFn, matKey = 'iron', opts = {}) => {
        const segs = opts.segments ?? 14;
        const linkR = opts.radius ?? 0.65;
        let prev = p0;
        for (let i = 1; i <= segs; i += 1) {
          const t = i / segs;
          const sag = Math.sin(t * Math.PI) * sagY;
          const bulgeZ = opts.bulgeZ ? Math.sin(t * Math.PI) * opts.bulgeZ : 0;
          const cur = [
            p0[0] + (p1[0] - p0[0]) * t,
            p0[1] + (p1[1] - p0[1]) * t - sag,
            p0[2] + (p1[2] - p0[2]) * t + bulgeZ,
          ];
          const rStep = i % 2 === 0 ? linkR + 0.35 : linkR;
          line6(prev, cur, colFn, matKey, rStep);
          prev = cur;
        }
      };

      const api = {
        g,
        lo,
        hi,
        inLat,
        isSolidLat,
        point,
        setIfEmpty,
        clearPoint,
        clearBox,
        box,
        ellipsoid,
        loftY,
        rod,
        line6,
        chain6,
      };
      draw(api);
    });
  };
}

/**
 * Symmetric 2-voxel-deep Z eyes for sharp LOD0 and symmetric LOD1 survival.
 */
export function sculptHumanoidEyes(ctx, opts) {
  const {
    eyeX = 3,
    eyeY = 104,
    eyeZ = 7,
    irisColor,
    catchColor = 0xffffff,
    lashColor = 0x16141e,
    lidColor = 0x3b384c,
    eyeMat = 'eye_cornea',
    lidMat = null,
    height = 2,
    width = 2,
    glowRing = false,
  } = opts;
  const effLidMat = lidMat ?? eyeMat;
  for (const s of [-1, 1]) {
    const xInner = s * Math.max(1, eyeX - (width - 1));
    const xOuter = s * eyeX;
    const x0 = Math.min(xInner, xOuter);
    const x1 = Math.max(xInner, xOuter);
    // Solid backing behind eyes to eliminate socket gaps
    ctx.box(x0 - (s < 0 ? 1 : 0), eyeY - 1, eyeZ - 2, x1 + (s > 0 ? 1 : 0), eyeY + height, eyeZ - 1, lidColor, effLidMat);
    // Flush upper lash row (never overhanging +1 Z over iris so LOD1 preserves eyes)
    ctx.box(x0, eyeY + height, eyeZ, x1, eyeY + height, eyeZ, lashColor, effLidMat);
    // 2-voxel-deep luminous iris & symmetric catchlight
    for (let z = eyeZ - 1; z <= eyeZ; z += 1) {
      for (let y = eyeY; y < eyeY + height; y += 1) {
        for (let x = x0; x <= x1; x += 1) {
          const isCatch = y === eyeY + height - 1 && x === xInner && z === eyeZ;
          const isOuterEdge = glowRing && x === xOuter && y === eyeY;
          const col = isCatch ? catchColor : isOuterEdge ? shadeColorHex(irisColor, 0.72) : irisColor;
          ctx.point(x, y, z, col, eyeMat);
        }
      }
    }
  }
}

/**
 * Long backward-swept Drow elf ear connected solidly to the temple with optional silver ear cuff.
 */
export function sculptSweptElfEar(ctx, side, ax, ay, az, opts = {}) {
  const skinCol = opts.skinColor;
  const shadeCol = opts.shadeColor ?? shadeColorHex(skinCol, 0.76);
  const matKey = opts.matKey ?? 'silk';
  const cuffCol = opts.cuffColor ?? null;
  const cuffMat = opts.cuffMat ?? matKey;
  const len = opts.length ?? 7;
  const outX = Math.round(len * 0.58);
  const backZ = Math.round(len * 0.78);
  const upY = Math.round(len * 0.62);
  // Base attachment overlapping temple by 1 voxel so zero detachment
  ctx.line6([ax - side * 1, ay, az], [ax + side * 2, ay + 1, az - 2], skinCol, matKey, 0.95);
  ctx.line6([ax + side * 2, ay + 1, az - 2], [ax + side * (outX - 1), ay + upY - 1, az - backZ + 1], skinCol, matKey, 0.65);
  ctx.line6([ax + side * (outX - 1), ay + upY - 1, az - backZ + 1], [ax + side * outX, ay + upY, az - backZ], shadeCol, matKey, 0.1);
  // Lower helix bridge curving smoothly back to jaw/cheek
  ctx.line6([ax - side * 1, ay - 1, az], [ax + side * 2, ay, az - 2], shadeCol, matKey, 0.55);
  if (cuffCol != null) {
    const cx = Math.round(ax + side * 2 + (outX - 3) * 0.45);
    const cy = Math.round(ay + 1 + (upY - 2) * 0.45);
    const cz = Math.round(az - 2 - (backZ - 3) * 0.45);
    ctx.point(cx, cy, cz, cuffCol, cuffMat);
    ctx.point(cx, cy - 1, cz, cuffCol, cuffMat);
    ctx.point(cx, cy, cz - 1, cuffCol, cuffMat);
  }
}

/**
 * 6-connected sculpted hair braid with alternating silver clasps.
 */
export function sculptHairBraid(ctx, pts, colFn, matKey, bandCol = null, bandMat = matKey) {
  for (let i = 0; i < pts.length - 1; i += 1) {
    const p0 = pts[i];
    const p1 = pts[i + 1];
    const isBand = bandCol != null && i % 2 === 1;
    const r = p0[3] ?? 1.0;
    ctx.line6(p0, p1, isBand ? bandCol : colFn, isBand ? bandMat : matKey, r);
  }
}

/**
 * Ornate sculpted silver spider clasp (legs radiating symmetrically around central gem body).
 */
export function sculptSpiderClasp(ctx, cx, cy, cz, metalCol, metalMat, gemCol = null, gemMat = metalMat) {
  ctx.box(cx - 1, cy - 1, cz, cx + 1, cy + 1, cz + 1, metalCol, metalMat);
  if (gemCol != null) {
    ctx.point(cx, cy, cz + 1, gemCol, gemMat);
  }
  ctx.point(cx, cy - 2, cz, metalCol, metalMat);
  for (const s of [-1, 1]) {
    ctx.point(cx + s * 2, cy + 1, cz, metalCol, metalMat);
    ctx.point(cx + s * 3, cy + 2, cz, metalCol, metalMat);
    ctx.point(cx + s * 2, cy, cz, metalCol, metalMat);
    ctx.point(cx + s * 3, cy - 1, cz, metalCol, metalMat);
    ctx.point(cx + s * 2, cy - 2, cz, metalCol, metalMat);
  }
}

/**
 * Dramatic radiating spiked obsidian collar-crown sweeping upward & outward behind the neck.
 */
export function sculptSpikedCrownCollar(ctx, cx, cy, cz, opts = {}) {
  const baseCol = opts.baseColor;
  const edgeCol = opts.edgeColor;
  const baseMat = opts.baseMat ?? 'silk';
  const edgeMat = opts.edgeMat ?? 'forged_metal';
  const numSpikes = opts.spikes ?? 7;
  const baseR = opts.radius ?? 9.5;
  const spikeH = opts.height ?? 16;

  // Solid arched collar backing wrapping shoulders/rear neck
  for (let i = -24; i <= 24; i += 1) {
    const t = i / 24;
    const ang = t * (Math.PI * 0.62);
    const px = Math.round(cx + Math.sin(ang) * baseR);
    const pz = Math.round(cz - Math.cos(ang) * (baseR * 0.72));
    const colH = Math.round(4 + (1 - Math.abs(t)) * 4);
    for (let dy = 0; dy <= colH; dy += 1) {
      const flare = dy * 0.25;
      const fx = Math.round(cx + Math.sin(ang) * (baseR + flare));
      const fz = Math.round(cz - Math.cos(ang) * (baseR * 0.72 + flare * 0.65));
      const isTrim = dy === colH || Math.abs(i) >= 23;
      ctx.point(fx, cy + dy, fz, isTrim ? edgeCol : baseCol, isTrim ? edgeMat : baseMat);
      ctx.point(px, cy + dy, pz, baseCol, baseMat);
    }
  }
  // Radiating razor-sharp crown spikes curving slightly forward at tips for dramatic 360-degree silhouette
  for (let k = 0; k < numSpikes; k += 1) {
    const t = numSpikes > 1 ? (k / (numSpikes - 1)) * 2 - 1 : 0;
    const ang = t * 1.15;
    const h = Math.round(spikeH * (1 - Math.abs(t) * 0.24));
    const bx = Math.round(cx + Math.sin(ang) * baseR);
    const bz = Math.round(cz - Math.cos(ang) * (baseR * 0.72));
    const tx = Math.round(cx + Math.sin(ang) * (baseR + h * 0.56));
    const tz = Math.round(cz - Math.cos(ang) * (baseR * 0.78 + h * 0.14));
    ctx.line6([bx, cy + 3, bz], [tx, cy + h + 3, tz], baseCol, baseMat, 1.0);
    // Crisp silver outer edge rib highlight
    ctx.line6([bx + Math.sign(t || 1), cy + 5, bz], [tx, cy + h + 4, tz], edgeCol, edgeMat, 0.25);
  }
}

/**
 * Heavy flared abbey hand-bell with sound-bow lip, verdigris banding, crown loop, and clapper.
 */
export function sculptBellBody(ctx, cx, cy, cz, opts = {}) {
  const height = opts.height ?? 11;
  const topR = opts.topR ?? 2.3;
  const mouthR = opts.mouthR ?? 5.0;
  const bronzeCol = opts.bronzeColor;
  const patinaCol = opts.patinaColor;
  const bellMat = opts.bellMat ?? 'brass';
  const ironCol = opts.ironColor ?? 0x3b3f3d;
  const ironMat = opts.ironMat ?? 'iron';

  // Crown mounting ring rooted solidly at top
  ctx.box(cx - 1, cy + height, cz - 1, cx + 1, cy + height + 2, cz + 1, ironCol, ironMat);
  // Flared bell body
  for (let dy = 0; dy <= height; dy += 1) {
    const t = 1 - dy / Math.max(1, height); // 0 top, 1 flared lip
    const r = topR + (mouthR - topR) * Math.pow(t, 1.55);
    const ir = Math.ceil(r + 0.5);
    const isHollow = dy < height - 2;
    const isRim = dy <= 1;
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d > r + 0.25) continue;
        if (isHollow && d < r - 1.35) continue;
        const streak = Math.sin(Math.atan2(dz, dx) * 5 + dy * 0.4) > 0.22 || dy <= 2 || dy >= height - 1;
        const col = isRim || streak ? patinaCol : bronzeCol;
        ctx.point(cx + dx, cy + dy, cz + dz, col, bellMat);
      }
    }
  }
  // Solid internal bell clapper attached continuously to crown roof
  ctx.line6([cx, cy + height - 1, cz], [cx, cy - 1, cz], ironCol, ironMat, 0.55);
  ctx.ellipsoid(cx, cy - 1, cz, 1.2, 1.2, 1.2, ironCol, ironMat);
}

/**
 * Perforated iron censer-cage pauldron with vertical Gothic bars and glowing incense core.
 */
export function sculptCenserCage(ctx, cx, cy, cz, opts = {}) {
  const r = opts.radius ?? 4.8;
  const h = opts.height ?? 9;
  const ironCol = opts.ironColor;
  const ironMat = opts.ironMat ?? 'iron';
  const glowCol = opts.glowColor;
  const glowMat = opts.glowMat ?? 'emissive_rune';

  // Solid base cup & upper finial cap
  ctx.ellipsoid(cx, cy, cz, r, 1.8, r, ironCol, ironMat);
  ctx.ellipsoid(cx, cy + h, cz, r * 0.85, 1.4, r * 0.85, ironCol, ironMat);
  ctx.line6([cx, cy + h + 1, cz], [cx, cy + h + 3, cz], ironCol, ironMat, 0.6);
  // 6 perforated vertical cage ribs spanning base cup to cap
  for (let k = 0; k < 6; k += 1) {
    const ang = (k / 6) * Math.PI * 2 + 0.25;
    const rx = Math.round(cx + Math.cos(ang) * r);
    const rz = Math.round(cz + Math.sin(ang) * r);
    const tx = Math.round(cx + Math.cos(ang) * (r * 0.82));
    const tz = Math.round(cz + Math.sin(ang) * (r * 0.82));
    ctx.line6([rx, cy + 1, rz], [tx, cy + h, tz], ironCol, ironMat, 0.45);
  }
  // Glowing incense coal seated firmly on base cup inside open cage
  ctx.ellipsoid(cx, cy + 3.2, cz, r * 0.48, 2.3, r * 0.48, glowCol, glowMat);
  ctx.point(cx, cy + 1, cz, glowCol, glowMat);
}

/**
 * Cracked Gothic belfry-cage helmet with vaulted hollow iron ribs around a glowing
 * cold pale-teal soul-flame core rooted solidly to the collar plate.
 */
export function sculptBelfryCageHelm(ctx, cx, baseY, cz, opts = {}) {
  const r = opts.radius ?? 6.8;
  const h = opts.height ?? 16;
  const ironCol = opts.ironColor;
  const ironMat = opts.ironMat ?? 'iron';
  const flameCol = opts.flameColor;
  const flameMat = opts.flameMat ?? 'emissive_rune';
  const coreHotCol = opts.flameHotColor ?? 0xd8fffb;

  // Heavy riveted neck collar base plate & upper crown ring
  ctx.ellipsoid(cx, baseY + 1, cz, r + 0.6, 1.8, r + 0.5, ironCol, ironMat);
  ctx.ellipsoid(cx, baseY + h - 2, cz, r * 0.58, 1.2, r * 0.58, ironCol, ironMat);
  // Broken belfry pinnacle ring & stub cross-bar
  ctx.line6([cx, baseY + h - 1, cz], [cx, baseY + h + 3, cz], ironCol, ironMat, 0.75);
  ctx.line6([cx - 2, baseY + h + 1, cz], [cx + 2, baseY + h + 1, cz], ironCol, ironMat, 0.5);

  // Horizontal mid-cage iron strap matching exact arched rib radius at t=0.44, with front-right crack
  const strapT = 0.44;
  const strapR = r * (1 - 0.42 * Math.pow(strapT, 1.7));
  const strapY = baseY + Math.round(1 + strapT * (h - 3));
  let prevStrap = null;
  for (let s = 0; s <= 32; s += 1) {
    const ang = (s / 32) * Math.PI * 2;
    const isCrack = ang > 0.42 && ang < 1.12;
    if (isCrack) {
      prevStrap = null;
      continue;
    }
    const curStrap = [
      cx + Math.cos(ang) * strapR,
      strapY,
      cz + Math.sin(ang) * strapR,
    ];
    if (prevStrap) ctx.line6(prevStrap, curStrap, ironCol, ironMat, 0.55);
    else ctx.point(curStrap[0], curStrap[1], curStrap[2], ironCol, ironMat);
    prevStrap = curStrap;
  }

  // 8 arched Gothic vertical iron cage ribs (rib 1 deliberately fractured mid-span!)
  for (let k = 0; k < 8; k += 1) {
    const ang = (k / 8) * Math.PI * 2 + 0.38;
    const crackedRib = k === 1;
    const ribSegs = 12;
    let prev = [
      cx + Math.cos(ang) * r,
      baseY + 1,
      cz + Math.sin(ang) * r,
    ];
    for (let i = 1; i <= ribSegs; i += 1) {
      const t = i / ribSegs;
      const rr = r * (1 - 0.42 * Math.pow(t, 1.7));
      const cur = [
        cx + Math.cos(ang) * rr,
        baseY + 1 + t * (h - 3),
        cz + Math.sin(ang) * rr,
      ];
      if (crackedRib && i >= 5 && i <= 8) {
        prev = cur;
        continue;
      }
      ctx.line6(prev, cur, ironCol, ironMat, i <= 2 ? 0.85 : 0.6);
      prev = cur;
    }
  }

  // Glowing pale-teal soul-flame column rooted solidly at baseY + 2 inside hollow cage
  ctx.loftY(
    [
      [baseY + 2, cx, cz, 2.8, 2.8, 2.0],
      [baseY + 6, cx, cz, 3.6, 3.4, 2.0],
      [baseY + 10, cx - 0.4, cz + 0.3, 2.6, 2.5, 2.0],
      [baseY + 13, cx + 0.3, cz, 1.2, 1.2, 2.0],
    ],
    (x, y, z) => (y >= baseY + 5 && y <= baseY + 9 && Math.hypot(x - cx, z - cz) <= 2.1 ? coreHotCol : flameCol),
    flameMat
  );
  // Subtle wisp tongues licking through the cracked rib gap (+X, +Z)
  ctx.line6([cx + 2, baseY + 6, cz + 2], [cx + 5, baseY + 9, cz + 5], coreHotCol, flameMat, 0.55);
  ctx.line6([cx + 1, baseY + 8, cz + 2], [cx + 4, baseY + 11, cz + 4], flameCol, flameMat, 0.4);
}

/**
 * Standard safe joint limits tuned for 12-bone articulated humanoid rigs
 * (`pelvis`, `spine`, `chest`, `head`, `arm_*_upper/lower`, `leg_*_upper/lower`).
 */
export function createHumanoidMotionLimits(overrides = {}) {
  return Object.freeze({
    pelvis: jointLimits('pelvis', true),
    spine: jointLimits('spine', false, { rx: [-0.22, 0.24], ry: [-0.26, 0.26], rz: [-0.14, 0.14], bend: 0.34 }),
    chest: jointLimits('torso', false, { rx: [-0.22, 0.26], ry: [-0.30, 0.30], rz: [-0.16, 0.16], bend: 0.38 }),
    head: jointLimits('head', false, { rx: [-0.38, 0.40], ry: [-0.52, 0.52], rz: [-0.22, 0.22], bend: 0.65 }),
    arm_L_upper: jointLimits('shoulder', false, { rx: [-1.25, 0.90], ry: [-0.45, 0.45], rz: [-0.70, 0.32] }),
    arm_R_upper: jointLimits('shoulder', false, { rx: [-1.25, 0.90], ry: [-0.45, 0.45], rz: [-0.32, 0.70] }),
    arm_L_lower: jointLimits('elbow', false, { rx: [-1.28, 0.16], ry: [-0.22, 0.22], rz: [-0.16, 0.16] }),
    arm_R_lower: jointLimits('elbow', false, { rx: [-1.28, 0.16], ry: [-0.22, 0.22], rz: [-0.16, 0.16] }),
    leg_L_upper: jointLimits('hip', false, { rx: [-0.85, 0.80], ry: [-0.20, 0.20], rz: [-0.22, 0.16] }),
    leg_R_upper: jointLimits('hip', false, { rx: [-0.85, 0.80], ry: [-0.20, 0.20], rz: [-0.16, 0.22] }),
    leg_L_lower: jointLimits('knee', false, { rx: [0, 1.05], ry: [-0.08, 0.08], rz: [-0.08, 0.08] }),
    leg_R_lower: jointLimits('knee', false, { rx: [0, 1.05], ry: [-0.08, 0.08], rz: [-0.08, 0.08] }),
    ...overrides,
  });
}

const UP_VEC = Object.freeze([0, 1, 0]);
const FWD_VEC = Object.freeze([0, 0, 1]);

export function createHumanoidMotionFit({
  vs = DEFAULT_VOXEL_SIZE,
  kneeY = 28,
  footFwdZ = 2.0,
  snoutZ = 8.0,
  chestAnchorY = 14.0,
  handDropY = 17.0,
  handFwdZ = 3.5,
}) {
  return Object.freeze({
    version: 1,
    preset: 'humanoid',
    contacts: Object.freeze([
      Object.freeze({
        id: 'L',
        chain: Object.freeze(['leg_L_upper', 'leg_L_lower']),
        at: Object.freeze([0, -kneeY * vs, footFwdZ * vs]),
        up: UP_VEC,
        forward: FWD_VEC,
      }),
      Object.freeze({
        id: 'R',
        chain: Object.freeze(['leg_R_upper', 'leg_R_lower']),
        at: Object.freeze([0, -kneeY * vs, footFwdZ * vs]),
        up: UP_VEC,
        forward: FWD_VEC,
      }),
    ]),
    anchors: Object.freeze([
      Object.freeze({
        id: 'snout',
        bone: 'head',
        at: Object.freeze([0, 2.0 * vs, snoutZ * vs]),
        up: UP_VEC,
        forward: FWD_VEC,
      }),
      Object.freeze({
        id: 'back',
        bone: 'chest',
        at: Object.freeze([0, chestAnchorY * vs, -7.0 * vs]),
        up: UP_VEC,
        forward: FWD_VEC,
      }),
      Object.freeze({
        id: 'seat',
        bone: 'pelvis',
        at: Object.freeze([0, 0, -5.0 * vs]),
        up: UP_VEC,
        forward: FWD_VEC,
      }),
      Object.freeze({
        id: 'hand_l',
        bone: 'arm_L_lower',
        at: Object.freeze([0, -handDropY * vs, handFwdZ * vs]),
        up: UP_VEC,
        forward: FWD_VEC,
      }),
      Object.freeze({
        id: 'hand_r',
        bone: 'arm_R_lower',
        at: Object.freeze([0, -handDropY * vs, handFwdZ * vs]),
        up: UP_VEC,
        forward: FWD_VEC,
      }),
    ]),
  });
}

function makeSocket(socketId, parentBoneId, x, y, z) {
  return Object.freeze({
    socketId,
    parentBoneId,
    position: Object.freeze({ x, y, z }),
    rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
  });
}

/**
 * Shared rig runner & ASSET_ENTRY factory ensuring every faction humanoid matches
 * `pack_fauna_creature_families_hostiles` / `fam_bandit_base.js` contracts exactly.
 */
export function buildFactionRig(id, vs, ctx, rigSpec, sculptFn) {
  const lodLevel = Number(ctx.lodLevel ?? ctx.lod ?? 0) >= 1 ? 1 : 0;
  const effVs = Number.isFinite(ctx.voxelSizeMeters)
    ? ctx.voxelSizeMeters
    : (Number.isFinite(ctx.voxelSize) ? ctx.voxelSize : vs);
  const rigCtx = { ...ctx, lodLevel };

  const kernel = rig(id, effVs, 'biped', rigCtx, {
    limits: rigSpec.limits,
    motionProfile: rigSpec.motionProfile,
    motionFit: ctx.motionFit ?? rigSpec.motionFit,
    availableActions: CANONICAL_HUMANOID_ACTIONS,
    lodStep: 2,
    solve(n, t, clip) {
      if (clip === 'attack' || clip === 'attack_claw_r') {
        if (n.name === 'arm_R_upper' || n.name === 'arm_R_lower') {
          n.rotation.x -= 0.78 * Math.abs(Math.sin(t * 6.0));
        }
      } else if (clip === 'attack_claw_l' || clip === 'special') {
        if (n.name === 'arm_L_upper') n.rotation.x -= 0.72;
        if (n.name === 'arm_R_upper' && clip === 'special') n.rotation.x -= 0.56;
      } else if (clip === 'run' || clip === 'attack_charge') {
        if (n.name === 'chest') n.rotation.x += 0.14;
        if (n.name === 'spine') n.rotation.x += 0.08;
      }
    },
  });

  const part = makeSemanticSculptor(kernel.bone);
  sculptFn(part, { vs: effVs, lodLevel });

  const handle = kernel.complete();
  handle.groundOffsetY = 0;
  handle.lodLevel = lodLevel;
  handle.lodStep = lodLevel >= 1 ? 2 : 1;
  handle.availableActions = CANONICAL_HUMANOID_ACTIONS;
  handle.expressionSpec = rigSpec.expressionSpec;
  handle.speciesTaxonomy = rigSpec.speciesTaxonomy;
  handle.eyeSockets = rigSpec.eyeSockets;
  handle.voxelSizeMeters = effVs;
  return handle;
}

export function createFactionAssetEntry(cfg) {
  const {
    id,
    name,
    nameEn,
    lore,
    tags,
    speciesId,
    tier,
    faction,
    vs = DEFAULT_VOXEL_SIZE,
    bounds,
    combatStats,
    sharedMaterialKeys,
    eyeProfile,
    irisHex,
    eyelidHex,
    eyeGlow01 = 0.35,
    nocturnal = true,
    eyeLocalCenterY = 0.135,
    eyeLocalCenterZ = 0.09,
    eyeLocalX = 0.045,
    motionProfile,
    motionFit,
    limits,
    sockets,
    sculptFn,
  } = cfg;

  const speciesTaxonomy = Object.freeze({
    clade: 'humanoid',
    archetype: 'agile_biped',
    intelligenceTier: 'High',
    dignityTier: 'WildPredator',
  });

  const eyeHexStr = `#${(irisHex >>> 0).toString(16).padStart(6, '0')}`;
  const lidHexStr = `#${(eyelidHex >>> 0).toString(16).padStart(6, '0')}`;

  const expressionSpec = createDefaultHumanoidExpressionSpec({
    voxelSizeMeters: vs,
    channels: {
      eyelids: {
        eyeWidthV: 2,
        eyeHeightV: 2,
        lashHex: '#181522',
        eyelidHex: lidHexStr,
      },
      mouth: {
        bone: 'jaw',
        lipHex: lidHexStr,
        backingHex: '#191522',
      },
      overlays: {
        eyeGlow01,
        eyeGlowHex: eyeHexStr,
      },
    },
  });

  const halfW = vs;
  const eyeSockets = Object.freeze([
    Object.freeze({
      side: 'L',
      bone: 'head',
      bounds: Object.freeze({
        min: Object.freeze([-eyeLocalX - halfW, eyeLocalCenterY - halfW, eyeLocalCenterZ - halfW]),
        max: Object.freeze([-eyeLocalX + halfW, eyeLocalCenterY + halfW, eyeLocalCenterZ + halfW]),
      }),
      center: Object.freeze([-eyeLocalX, eyeLocalCenterY, eyeLocalCenterZ]),
      facing: Object.freeze([0, 0, 1]),
      voxelSize: vs,
      pupilShape: eyeProfile.pupilShape ?? 'Round',
      irisHex: eyeHexStr,
      eyelidHex,
      nocturnal,
      lod0Style: 'option2_flush_rpg',
      lod1Style: 'option1_micro_iris',
      nightEyeStyle: Object.freeze({
        mode: 'luminous_iris_ring',
        ringHex: eyeHexStr,
        catchlightHex: '#eef8ff',
        maxPupilFillRatio: 0.6,
      }),
    }),
    Object.freeze({
      side: 'R',
      bone: 'head',
      bounds: Object.freeze({
        min: Object.freeze([eyeLocalX - halfW, eyeLocalCenterY - halfW, eyeLocalCenterZ - halfW]),
        max: Object.freeze([eyeLocalX + halfW, eyeLocalCenterY + halfW, eyeLocalCenterZ + halfW]),
      }),
      center: Object.freeze([eyeLocalX, eyeLocalCenterY, eyeLocalCenterZ]),
      facing: Object.freeze([0, 0, 1]),
      voxelSize: vs,
      pupilShape: eyeProfile.pupilShape ?? 'Round',
      irisHex: eyeHexStr,
      eyelidHex,
      nocturnal,
      lod0Style: 'option2_flush_rpg',
      lod1Style: 'option1_micro_iris',
      nightEyeStyle: Object.freeze({
        mode: 'luminous_iris_ring',
        ringHex: eyeHexStr,
        catchlightHex: '#eef8ff',
        maxPupilFillRatio: 0.6,
      }),
    }),
  ]);

  const rigSpec = {
    limits,
    motionProfile,
    motionFit,
    expressionSpec,
    speciesTaxonomy,
    eyeSockets,
  };

  const defaultLook = Object.freeze({
    familyId: speciesId,
    rank: tier === 3 ? 'boss' : tier === 2 ? 'veteran' : 'common',
    specialty: null,
    form: 'standard',
    regional: faction,
  });

  const creatureFamily = Object.freeze({
    version: 1,
    id: speciesId,
    tier: tier === 3 ? 'elite' : tier === 2 ? 'veteran' : 'base',
    ranks: Object.freeze([defaultLook.rank]),
    forms: Object.freeze(['standard']),
    looks: Object.freeze([defaultLook]),
  });

  const variantMatrix = Object.freeze({
    contractVersion: CONTRACT_VERSION,
    familyId: speciesId,
    speciesId,
    assetId: id,
    voxelSizeMeters: vs,
    defaultLook,
    ranks: Object.freeze([defaultLook.rank]),
    forms: Object.freeze(['standard']),
    regionalCoats: Object.freeze([faction]),
    coveredCount: 1,
    looks: Object.freeze([
      Object.freeze({
        key: `${defaultLook.rank}_standard_${faction}`,
        look: defaultLook,
        structuralSummary: lore,
      }),
    ]),
  });

  const colliders = Object.freeze([
    Object.freeze({
      id: `col_${id}`,
      kind: 'aabb',
      layerMask: 4,
      isTrigger: false,
      ownerId: id,
      floorId: 0,
      revision: 1,
      tag: 'monster_hitbox',
      bounds,
    }),
  ]);

  const socketList = Object.freeze(
    sockets.map(([sid, parent, sx, sy, sz]) => makeSocket(sid, parent, sx, sy, sz))
  );

  function build(idOrCtx = id, ctx = {}) {
    const isObj = idOrCtx && typeof idOrCtx === 'object';
    const resolvedId = isObj ? id : (idOrCtx || id);
    const resolvedCtx = isObj ? idOrCtx : (ctx || {});
    const handle = buildFactionRig(resolvedId, vs, resolvedCtx, rigSpec, sculptFn);
    if (resolvedCtx.scope && typeof resolvedCtx.scope.onDispose === 'function' && !resolvedCtx.scope.disposed) {
      const rawDispose = handle.dispose.bind(handle);
      const cancel = resolvedCtx.scope.onDispose(rawDispose);
      handle.dispose = () => {
        cancel?.();
        rawDispose();
      };
    }
    return handle;
  }

  const buildVisual = (ctx = {}) => build(id, ctx);
  const createInstance = (ctx = {}) => buildVisual(ctx);

  const polymorphicInstance = new ArticulatedCreatureSculptBase({
    id,
    name,
    nameEn,
    lore,
    tags: [...tags],
    icon: `icon_${id}`,
    rigCategory: 'biped',
    voxelSize: vs,
    combatStats,
    buildRigFn(_materials, voxelSize = vs) {
      return build(id, { voxelSizeMeters: voxelSize });
    },
    animateRigFn(rigHandle, animState = 'idle', elapsed = 0) {
      if (rigHandle && typeof rigHandle.animate === 'function') {
        return rigHandle.animate(elapsed, animState);
      }
      return null;
    },
  });

  return Object.freeze({
    contractVersion: CONTRACT_VERSION,
    id,
    itemId: id,
    entryId: id,
    packId: PACK_ID,
    name,
    nameEn,
    lore,
    category: 'creature',
    domain: 'fauna',
    baseClass: 'ArticulatedCreatureSculptBase',
    craftTier: MASTER,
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
      maxPrimitives: 180,
      declaredPrimitives: 12,
      maxVertices: 80000,
      declaredVertices: 48000,
      maxDrawCalls: 16,
      declaredDrawCalls: 16,
      sharedMaterialKeys: Object.freeze([...sharedMaterialKeys]),
      instanced: false,
      voxelSizeMeters: vs,
      usesSmoothPrimitives: false,
      geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
    }),
    iconRecipe: Object.freeze({
      recipeId: `icon_${id}`,
      assetId: id,
      track: 'atlas',
      projection: 'orthographic',
      geometryId: `geo_${id}`,
      azimuthDeg: 32,
      elevationDeg: 20,
      bakeResolutionPx: 256,
      outputSizePx: 128,
      cameraFramingRatio: 0.86,
      safePaddingRatio: 0.08,
      tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
    }),
    creatureFamily,
    variantMatrix,
    motionProfile,
    motionFit,
    availableActions: CANONICAL_HUMANOID_ACTIONS,
    eyeProfile,
    intelligenceTier: 'High',
    emergentPrimitives: Object.freeze(['doze', 'sleep', 'flee_panic']),
    creatureMeta: Object.freeze({
      rigCategory: 'biped',
      sizeTier: 'medium',
      voxelSizeMeters: vs,
      plainNamingVerified: true,
      speciesId,
      factionId: faction,
      tier,
      sockets: socketList,
      colliders,
      animateStates: CANONICAL_HUMANOID_ACTIONS,
      eyeProfile,
      intelligenceTier: 'High',
      emergentPrimitives: Object.freeze(['doze', 'sleep', 'flee_panic']),
    }),
    combatStats,
    polymorphicInstance,
    expressionSpec,
    speciesTaxonomy,
    eyeSockets,
    build,
    buildVisual,
    createInstance,
  });
}

export { paint, lerpColorHex, shadeColorHex };
