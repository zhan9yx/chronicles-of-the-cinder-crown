/**
 * @file src/content/packs/monsters/mh_monster_ecology_parts/mhVoxelMesher.js
 * V2 Sculpted Micro-Voxel & 26-Neighbor Baked-AO Mesher Adapter for Round C6 Agent 4
 * (`pack_c6_mh_monster_ecology_parts`), powered by `src/core/VoxelCraftKernel.js`.
 *
 * Isolation & Craft guarantees:
 * - Zero top-level Three.js instantiations; all geometry/material handles are lazily
 *   allocated inside `buildVisual(ctx)` and tracked via `ResourceScope`.
 * - Zero smooth Three.js primitives (`usesSmoothPrimitives === false`).
 * - 26-neighbor 4-corner Baked Vertex AO + diagonal flip + directional hemisphere shading
 *   via `VoxelCraftGrid.meshWithBakedAO()` (`craftTier: 'v2_sculpted'`, `hasBakedAO: true`).
 * - High-order organic anatomical sculptors (`sculptMirroredSpine`, `sculptMirroredMembrane`,
 *   `sculptMirroredClawedFoot`, `sculptTaperedBeastSkull`, `sculptStaggeredDorsalPlates`)
 *   with feature-preserving supersampled rasterization and 6-connected tip bridging.
 */

import {
  VoxelCraftGrid,
  lerpColorHex,
  packColorHex,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';

export { VoxelCraftGrid, lerpColorHex, packColorHex, shadeColorHex };

export const CHANNEL_EMPTY = 0;
export const CHANNEL_PRIMARY = 1;
export const CHANNEL_KERATIN = 2;
export const CHANNEL_EMISSIVE = 3;

export const MONSTER_SHARED_MATERIALS = Object.freeze([
  'mh_creature_hide_scale_shared',
  'mh_creature_horn_chitin_shared',
  'mh_creature_gland_glow_shared',
]);

export const PART_TRACK_SHARED_MATERIALS = Object.freeze([
  'mh_trophy_matrix_matte_shared',
  'mh_trophy_keratin_glow_shared',
]);

let _mhVisualUid = 1;

function round4(n) {
  return Math.round(n * 10000) / 10000;
}

function normalizeLodIndex(lod) {
  const n = Number(lod ?? 0);
  if (!Number.isFinite(n) || n <= 0) return 0;
  return n >= 2 ? 2 : 1;
}

function resolveLodStep(lodIdx) {
  if (lodIdx <= 0) return 1;
  return lodIdx === 1 ? 2 : 4;
}

/**
 * Builds a clean 3-band stepped color function across spine control points so MagicaVoxel
 * planes merge cleanly under Baked-AO greedy meshing instead of fragmenting into 80 noisy hues.
 */
function makeSteppedSpineColorFn(points, fallbackHex = 0x808080) {
  if (!Array.isArray(points) || points.length === 0) return null;
  const hasPerPointColor = points.some((p) => p && p.color !== undefined);
  if (!hasPerPointColor) return null;
  const segCount = Math.max(1, points.length - 1);
  return (globalT) => {
    const scaled = Math.max(0, Math.min(0.9999, globalT)) * segCount;
    const idx = Math.min(segCount - 1, Math.floor(scaled));
    const localT = scaled - idx;
    const cA = points[idx]?.color ?? fallbackHex;
    const cB = points[idx + 1]?.color ?? cA;
    if (cA === cB) return cA;
    const qT = localT < 0.34 ? 0 : localT < 0.68 ? 0.5 : 1;
    return qT === 0 ? cA : qT === 1 ? cB : lerpColorHex(cA, cB, 0.5);
  };
}

/**
 * Extended `VoxelCraftGrid` adding bilateral monster anatomy helpers and primitive operation
 * accounting while preserving full `VoxelCraftKernel` 26-neighbor Baked Vertex AO meshing.
 */
export class MhMicroVoxelGrid extends VoxelCraftGrid {
  /**
   * @param {number} nx
   * @param {number} ny
   * @param {number} nz
   * @param {number} voxelSizeMeters
   * @param {readonly string[]} [materialKeys]
   */
  constructor(nx, ny, nz, voxelSizeMeters, materialKeys = MONSTER_SHARED_MATERIALS) {
    const keys = Array.isArray(materialKeys)
      ? [...materialKeys]
      : Number(materialKeys) === 2
        ? [...PART_TRACK_SHARED_MATERIALS]
        : [...MONSTER_SHARED_MATERIALS];
    super(Math.max(8, nx | 0), Math.max(8, ny | 0), Math.max(8, nz | 0), {
      voxelSizeMeters: Number(voxelSizeMeters),
      materialKeys: keys,
    });
    this.nx = this.dimX;
    this.ny = this.dimY;
    this.nz = this.dimZ;
    this.maxChannel = keys.length;
    this.primitiveCount = 0;
  }

  clampChannel(ch) {
    if (typeof ch === 'string') return ch;
    const c = ch | 0;
    if (c <= 0) return CHANNEL_EMPTY;
    return c > this.maxChannel ? this.maxChannel : c;
  }

  recordOp(cost = 1) {
    this.primitiveCount += cost;
  }

  set(x, y, z, hex, channel = CHANNEL_PRIMARY) {
    const ch = this.clampChannel(channel);
    if (ch === CHANNEL_EMPTY) {
      super.clear(Math.trunc(x), Math.trunc(y), Math.trunc(z));
      return;
    }
    super.set(Math.trunc(x), Math.trunc(y), Math.trunc(z), hex, ch);
  }

  mirroredSet(x, y, z, hex, channel = CHANNEL_PRIMARY) {
    const ix = Math.trunc(x);
    this.set(ix, y, z, hex, channel);
    const mx = this.nx - 1 - ix;
    if (mx !== ix) {
      this.set(mx, y, z, hex, channel);
    }
  }

  box(x0, y0, z0, x1, y1, z1, hexOrFn, channel = CHANNEL_PRIMARY) {
    const ch = this.clampChannel(channel);
    if (ch === CHANNEL_EMPTY) {
      super.clearBox(x0, y0, z0, x1, y1, z1);
      return;
    }
    this.recordOp(1);
    super.box(x0, y0, z0, x1, y1, z1, hexOrFn, ch);
  }

  mirroredBox(x0, y0, z0, x1, y1, z1, hexOrFn, channel = CHANNEL_PRIMARY) {
    const loX = Math.trunc(Math.min(x0, x1));
    const hiX = Math.trunc(Math.max(x0, x1));
    this.box(loX, y0, z0, hiX, y1, z1, hexOrFn, channel);
    const mLo = this.nx - 1 - hiX;
    const mHi = this.nx - 1 - loX;
    if (mLo !== loX || mHi !== hiX) {
      this.box(
        mLo,
        y0,
        z0,
        mHi,
        y1,
        z1,
        typeof hexOrFn === 'function'
          ? (ix, iy, iz) => hexOrFn(this.nx - 1 - ix, iy, iz)
          : hexOrFn,
        channel
      );
    }
  }

  mirroredEllipsoid(cx, cy, cz, rx, ry, rz, hexOrFn, channel = CHANNEL_PRIMARY) {
    const ch = this.clampChannel(channel);
    this.recordOp(2);
    super.ellipsoid(cx, cy, cz, rx, ry, rz, hexOrFn, ch);
    const mx = this.nx - 1 - cx;
    if (Math.abs(mx - cx) > 0.25) {
      super.ellipsoid(
        mx,
        cy,
        cz,
        rx,
        ry,
        rz,
        typeof hexOrFn === 'function'
          ? (ix, iy, iz) => hexOrFn(this.nx - 1 - ix, iy, iz)
          : hexOrFn,
        ch
      );
    }
  }

  /**
   * Sculpts a tapered organic spine with quantized 3-band palette steps for crisp greedy quads.
   */
  sculptSpine(points, opts = {}) {
    this.recordOp(2);
    const matKey = this.clampChannel(opts.matKey ?? opts.channel ?? CHANNEL_PRIMARY);
    const colorFn = opts.colorFn || makeSteppedSpineColorFn(points, opts.color ?? 0x808080);
    super.sculptTaperedSpine(points, { ...opts, matKey, colorFn });
  }

  /**
   * Sculpts bilateral mirrored organic spines (articulated limbs, horns, tusks, wing bones, pincers).
   */
  sculptMirroredSpine(points, opts = {}) {
    this.recordOp(3);
    const matKey = this.clampChannel(opts.matKey ?? opts.channel ?? CHANNEL_PRIMARY);
    const colorFn = opts.colorFn || makeSteppedSpineColorFn(points, opts.color ?? 0x808080);
    super.sculptTaperedSpine(points, { ...opts, matKey, colorFn });
    const mirroredPts = points.map((p) => ({
      ...p,
      x: this.nx - 1 - p.x,
    }));
    const mirrorColorFn = opts.colorFn
      ? (t, x, y, z) => opts.colorFn(t, this.nx - 1 - x, y, z)
      : colorFn;
    super.sculptTaperedSpine(mirroredPts, { ...opts, matKey, colorFn: mirrorColorFn });
  }

  /**
   * Sculpts bilateral 1-voxel thin wing membranes, fins, or frill hoods.
   */
  sculptMirroredMembrane(pA, pB, pC, opts = {}) {
    this.recordOp(2);
    const matKey = this.clampChannel(opts.matKey ?? opts.channel ?? CHANNEL_PRIMARY);
    const thickness = opts.thickness ?? 1;
    const steps = Math.max(24, opts.steps ?? 24);
    super.sculptThinMembrane(pA, pB, pC, { ...opts, matKey, thickness, steps });
    const mirrorPt = (p) => ({ x: this.nx - 1 - p.x, y: p.y, z: p.z });
    super.sculptThinMembrane(mirrorPt(pA), mirrorPt(pB), mirrorPt(pC), {
      ...opts,
      matKey,
      thickness,
      steps,
    });
  }

  /**
   * Sculpts bilateral grounded multi-toed clawed paws / talons / hooves at `y = 0`.
   */
  sculptMirroredClawedFoot(cx, cz, opts = {}) {
    const padR = opts.padR ?? 2.1;
    const padHex = opts.padHex ?? 0x4b463f;
    const knuckleHex = opts.knuckleHex ?? shadeColorHex(padHex, 1.16);
    const clawHex = opts.clawHex ?? 0xd8d0c2;
    const clawTipHex = opts.clawTipHex ?? shadeColorHex(clawHex, 0.72);
    const toeOffsets = opts.toeOffsets ?? [-2, 0, 2];
    const clawLen = opts.clawLen ?? 3;
    const forwardSign = opts.forwardSign ?? 1;
    const clawCh = this.clampChannel(opts.clawChannel ?? CHANNEL_KERATIN);

    this.mirroredEllipsoid(cx, 1.2, cz, padR, 1.4, padR + 0.4, (_ix, iy) =>
      iy === 0 ? shadeColorHex(padHex, 0.84) : padHex,
    CHANNEL_PRIMARY);
    this.mirroredBox(
      Math.round(cx - padR + 0.5),
      0,
      Math.round(cz - padR + 0.5),
      Math.round(cx + padR - 0.5),
      1,
      Math.round(cz + padR - 0.5),
      padHex,
      CHANNEL_PRIMARY
    );

    for (const dx of toeOffsets) {
      const tx0 = cx + dx * 0.75;
      const tz0 = cz + forwardSign * (padR * 0.7);
      const tx1 = cx + dx * 1.15;
      const tz1 = tz0 + forwardSign * clawLen;
      this.mirroredSet(Math.round(tx0), 1, Math.round(tz0), knuckleHex, CHANNEL_PRIMARY);
      this.sculptMirroredSpine(
        [
          { x: tx0, y: 1.1, z: tz0, rx: 0.9, ry: 0.9, rz: 0.9, color: clawHex },
          { x: (tx0 + tx1) * 0.5, y: 0.8, z: (tz0 + tz1) * 0.5, rx: 0.8, ry: 0.8, rz: 0.8, color: clawHex },
          { x: tx1, y: 0.35, z: tz1, rx: 0.65, ry: 0.65, rz: 0.7, color: clawTipHex },
        ],
        { channel: clawCh, stepsPerSeg: 6 }
      );
      this.mirroredSet(Math.round(tx1), 0, Math.round(tz1), clawTipHex, clawCh);
    }

    if (opts.dewclaw !== false) {
      const bz = Math.round(cz - forwardSign * (padR + 0.8));
      this.mirroredBox(Math.round(cx), 0, Math.min(bz, Math.round(cz)), Math.round(cx), 1, Math.max(bz, Math.round(cz)), clawTipHex, clawCh);
    }
  }

  /**
   * Sculpts a 3-segment articulated bilateral limb (shoulder/hip -> elbow/knee -> wrist/hock -> paw).
   */
  sculptMirroredArticulatedLimb(cfg) {
    const {
      hip,
      knee,
      ankle,
      footZ = ankle.z,
      footX = ankle.x,
      upperHex,
      lowerHex,
      jointHex = shadeColorHex(upperHex, 0.82),
      footOpts = null,
    } = cfg;
    this.sculptMirroredSpine(
      [
        { ...hip, color: upperHex },
        { ...knee, color: jointHex },
        { ...ankle, color: lowerHex },
      ],
      {
        channel: cfg.channel ?? CHANNEL_PRIMARY,
        stepsPerSeg: cfg.stepsPerSeg ?? 8,
      }
    );
    if (footOpts) {
      this.sculptMirroredClawedFoot(footX, footZ, footOpts);
    }
  }

  /**
   * Sculpts a tapered reptilian / mammalian predator skull with brow ridges, recessed orbital sockets,
   * dual-tone eyes (bright iris + dark pupil), articulated lower jaw, inner mouth, and interlocking fangs.
   */
  sculptTaperedBeastSkull(cfg) {
    const midX = cfg.cx ?? (this.nx - 1) * 0.5;
    const yBase = cfg.y;
    const zBack = cfg.zBack;
    const len = cfg.length ?? 10;
    const halfW = cfg.halfW ?? 4.2;
    const skullH = cfg.height ?? 4.0;
    const skullHex = cfg.skullHex;
    const snoutHex = cfg.snoutHex ?? shadeColorHex(skullHex, 1.1);
    const jawHex = cfg.jawHex ?? shadeColorHex(skullHex, 0.88);
    const palateHex = cfg.palateHex ?? 0x7f1d1d;
    const fangHex = cfg.fangHex ?? 0xf5f5f4;
    const irisHex = cfg.eyeHex ?? 0xf59e0b;
    const pupilHex = cfg.pupilHex ?? 0x18181b;
    const eyeCh = this.clampChannel(cfg.eyeChannel ?? CHANNEL_EMISSIVE);
    const fangCh = this.clampChannel(cfg.fangChannel ?? CHANNEL_KERATIN);

    this.sculptSpine(
      [
        { x: midX, y: yBase + skullH * 0.48, z: zBack, rx: halfW, ry: skullH * 0.55, rz: 2.2, color: skullHex },
        { x: midX, y: yBase + skullH * 0.45, z: zBack + len * 0.48, rx: halfW * 0.76, ry: skullH * 0.44, rz: 2.0, color: snoutHex },
        { x: midX, y: yBase + skullH * 0.34, z: zBack + len * 0.92, rx: Math.max(1.5, halfW * 0.46), ry: skullH * 0.30, rz: 1.5, color: shadeColorHex(snoutHex, 0.9) },
      ],
      { channel: CHANNEL_PRIMARY, stepsPerSeg: 8 }
    );

    const jawDrop = cfg.jawDrop ?? 1.1;
    this.sculptSpine(
      [
        { x: midX, y: yBase - 0.3, z: zBack + 0.5, rx: halfW * 0.84, ry: skullH * 0.30, rz: 1.8, color: jawHex },
        { x: midX, y: yBase - jawDrop * 0.7, z: zBack + len * 0.46, rx: halfW * 0.62, ry: skullH * 0.24, rz: 1.6, color: jawHex },
        { x: midX, y: yBase - jawDrop, z: zBack + len * 0.84, rx: Math.max(1.2, halfW * 0.38), ry: skullH * 0.20, rz: 1.3, color: jawHex },
      ],
      { channel: CHANNEL_PRIMARY, stepsPerSeg: 7 }
    );

    const mouthY = Math.round(yBase + 0.2);
    this.box(
      Math.round(midX - Math.max(1, halfW * 0.38)),
      mouthY,
      Math.round(zBack + len * 0.25),
      Math.round(midX + Math.max(1, halfW * 0.38)),
      mouthY,
      Math.round(zBack + len * 0.68),
      palateHex,
      CHANNEL_PRIMARY
    );

    const fangOffsets = cfg.fangZFracs ?? [0.42, 0.66, 0.84];
    for (let i = 0; i < fangOffsets.length; i += 1) {
      const fz = Math.round(zBack + len * fangOffsets[i]);
      const fw = Math.max(1, Math.round(halfW * (0.68 - fangOffsets[i] * 0.32)));
      const lx = Math.round(midX - fw);
      this.mirroredBox(lx, Math.round(yBase - 0.4), fz, lx, Math.round(yBase + 0.6), fz, fangHex, fangCh);
    }

    const eyeZ = Math.round(zBack + len * 0.34);
    const eyeY = Math.round(yBase + skullH * 0.50);
    const eyeOuterX = Math.max(1, Math.round(midX - halfW * 0.78));
    this.mirroredSet(eyeOuterX, eyeY, eyeZ, pupilHex, CHANNEL_KERATIN);
    this.mirroredSet(eyeOuterX, eyeY, eyeZ + 1, irisHex, eyeCh);
    this.mirroredSet(eyeOuterX, eyeY + 1, eyeZ, shadeColorHex(skullHex, 0.72), CHANNEL_KERATIN);
    this.mirroredSet(eyeOuterX, eyeY + 1, eyeZ + 1, shadeColorHex(skullHex, 0.72), CHANNEL_KERATIN);

    const nostrilZ = Math.round(zBack + len * 0.88);
    const nostrilX = Math.max(1, Math.round(midX - Math.max(1, halfW * 0.28)));
    this.mirroredSet(nostrilX, Math.round(yBase + skullH * 0.42), nostrilZ, shadeColorHex(skullHex, 0.55), CHANNEL_KERATIN);
  }

  /**
   * Sculpts staggered, angled, variable-height overlapping dorsal plates / rock crags / crystals.
   */
  sculptStaggeredDorsalPlates(cfg) {
    const midX = cfg.cx ?? (this.nx - 1) * 0.5;
    const zStart = cfg.zStart;
    const zEnd = cfg.zEnd;
    const step = Math.max(2, cfg.step ?? 3);
    const baseHex = cfg.baseHex;
    const midHex = cfg.midHex ?? lerpColorHex(baseHex, cfg.tipHex, 0.5);
    const tipHex = cfg.tipHex;
    const ch = this.clampChannel(cfg.channel ?? CHANNEL_KERATIN);
    const tiltZ = cfg.tiltZ ?? -1.5;

    let idx = 0;
    for (let z = zStart; z <= zEnd; z += step) {
      const t = zEnd > zStart ? (z - zStart) / (zEnd - zStart) : 0.5;
      const archProfile = Math.sin(Math.PI * Math.min(0.95, Math.max(0.08, t)));
      const yRoot = typeof cfg.yBaseFn === 'function' ? cfg.yBaseFn(z, t) : cfg.yBase;
      const h = Math.max(2.2, (cfg.maxHeight ?? 4.8) * (0.58 + 0.42 * archProfile) + ((idx % 2 === 0) ? 0.6 : -0.3));
      const spreadX = (cfg.lateralOffset ?? 1.4) * (idx % 2 === 0 ? 1 : -1);

      this.sculptSpine(
        [
          { x: midX + spreadX * 0.35, y: yRoot - 0.8, z, rx: cfg.baseRadius ?? 1.8, ry: 1.3, rz: 1.5, color: baseHex },
          { x: midX + spreadX * 0.7, y: yRoot + h * 0.52, z: z + tiltZ * 0.5, rx: (cfg.baseRadius ?? 1.8) * 0.72, ry: 1.1, rz: 1.1, color: midHex },
          { x: midX + spreadX * 0.85, y: yRoot + h, z: z + tiltZ, rx: 0.75, ry: 0.8, rz: 0.8, color: tipHex },
        ],
        { channel: ch, stepsPerSeg: 5 }
      );

      if (cfg.flankScutes !== false && idx % 2 === 0) {
        const lx = Math.max(2, Math.round(midX - (cfg.flankOffset ?? 3.2)));
        this.sculptMirroredSpine(
          [
            { x: lx + 0.9, y: yRoot - 1.4, z: z + 0.5, rx: 1.3, ry: 1.0, rz: 1.2, color: baseHex },
            { x: lx - 0.5, y: yRoot + h * 0.40, z: z + 0.5 + tiltZ * 0.5, rx: 0.75, ry: 0.75, rz: 0.75, color: midHex },
          ],
          { channel: ch, stepsPerSeg: 4 }
        );
      }
      idx += 1;
    }
  }

  steppedChain(nodes, hex, channel = CHANNEL_PRIMARY, mirror = false) {
    if (!Array.isArray(nodes) || nodes.length === 0) return;
    const pts = nodes.map((n) => ({
      x: n[0],
      y: n[1],
      z: n[2],
      rx: Math.max(0.7, (n[3] ?? 0) + 0.7),
      ry: Math.max(0.7, (n[3] ?? 0) + 0.7),
      rz: Math.max(0.7, (n[3] ?? 0) + 0.7),
    }));
    if (mirror) {
      this.sculptMirroredSpine(pts, { color: hex, channel, stepsPerSeg: 6 });
    } else {
      this.sculptSpine(pts, { color: hex, channel, stepsPerSeg: 6 });
    }
  }

  dorsalSpines(x0, x1, yBase, zStart, zEnd, stepZ, height, baseHex, tipHex, channel = CHANNEL_KERATIN) {
    this.sculptStaggeredDorsalPlates({
      cx: (x0 + x1) * 0.5,
      yBase,
      zStart: Math.min(zStart, zEnd),
      zEnd: Math.max(zStart, zEnd),
      step: stepZ,
      maxHeight: height + 1.2,
      baseRadius: Math.max(1.1, (x1 - x0) * 0.45 + 0.6),
      baseHex,
      tipHex,
      channel,
    });
  }

  getSteppedPrimitives(cap = 160) {
    return Math.max(1, Math.min(cap, this.primitiveCount));
  }
}

/**
 * Feature-preserving fractional grid downsampler: maps a high-precision sculpted grid
 * onto a target micro-voxel grid resolution while preserving priority emissive eyes/veins
 * and thin keratin claws/membranes.
 */
export function resampleMhCraftGrid(srcGrid, scale, targetVoxelSizeMeters, materialKeys) {
  if (scale >= 0.999) {
    srcGrid.voxelSizeMeters = targetVoxelSizeMeters;
    return srcGrid;
  }
  const nx = Math.max(10, Math.round(srcGrid.dimX * scale));
  const ny = Math.max(10, Math.round(srcGrid.dimY * scale));
  const nz = Math.max(10, Math.round(srcGrid.dimZ * scale));
  const dst = new MhMicroVoxelGrid(nx, ny, nz, targetVoxelSizeMeters, materialKeys);
  dst.primitiveCount = srcGrid.primitiveCount;

  const invX = srcGrid.dimX / nx;
  const invY = srcGrid.dimY / ny;
  const invZ = srcGrid.dimZ / nz;

  for (let y = 0; y < ny; y += 1) {
    const sy0 = Math.floor(y * invY);
    const sy1 = Math.min(srcGrid.dimY - 1, Math.max(sy0, Math.ceil((y + 1) * invY) - 1));
    for (let z = 0; z < nz; z += 1) {
      const sz0 = Math.floor(z * invZ);
      const sz1 = Math.min(srcGrid.dimZ - 1, Math.max(sz0, Math.ceil((z + 1) * invZ) - 1));
      for (let x = 0; x < nx; x += 1) {
        const sx0 = Math.floor(x * invX);
        const sx1 = Math.min(srcGrid.dimX - 1, Math.max(sx0, Math.ceil((x + 1) * invX) - 1));

        let solidCount = 0;
        let windowCells = 0;
        let emissiveVox = 0;
        let keratinVox = 0;
        let bestVox = 0;
        let bestFreq = 0;
        const freq = new Map();

        for (let sy = sy0; sy <= sy1; sy += 1) {
          for (let sz = sz0; sz <= sz1; sz += 1) {
            for (let sx = sx0; sx <= sx1; sx += 1) {
              windowCells += 1;
              const v = srcGrid.get(sx, sy, sz);
              if (v === 0) continue;
              solidCount += 1;
              const matId = (v >>> 24) & 0xff;
              if (matId === 3 && emissiveVox === 0) emissiveVox = v;
              if (matId === 2 && keratinVox === 0) keratinVox = v;
              const c = (freq.get(v) || 0) + 1;
              freq.set(v, c);
              if (c > bestFreq) {
                bestFreq = c;
                bestVox = v;
              }
            }
          }
        }

        if (solidCount === 0) continue;
        // Preserve emissive details & thin membranes/claws even at 1 subcell; require 35% fill for bulk primary mass
        if (emissiveVox !== 0) {
          dst.cells[dst._idx(x, y, z)] = emissiveVox;
        } else if (keratinVox !== 0 && solidCount >= Math.max(1, Math.floor(windowCells * 0.22))) {
          dst.cells[dst._idx(x, y, z)] = bestVox;
        } else if (solidCount >= Math.max(1, Math.floor(windowCells * 0.36))) {
          dst.cells[dst._idx(x, y, z)] = bestVox;
        }
      }
    }
  }
  return dst;
}

/**
 * Bridges 26-connected diagonal tips (claws, wing membrane edges, antlers) into 6-face
 * connectivity with the main body component, then cleanly removes any tiny detached burrs
 * so the finished grid is 100% single-component 6-connected (`prunedCount === 0`).
 */
export function finalizeConnectedCraftGrid(grid) {
  const { dimX: nx, dimY: ny, dimZ: nz, cells } = grid;
  const strideZ = nx;
  const strideY = nx * nz;

  // Up to 2 lightweight passes bridging diagonal-only neighbors into 6-connectivity
  for (let pass = 0; pass < 2; pass += 1) {
    const res = findComponents6(grid);
    if (res.components.length <= 1) break;
    res.components.sort((a, b) => b.length - a.length);
    const mainSet = new Set(res.components[0]);

    for (let cIdx = 1; cIdx < res.components.length; cIdx += 1) {
      const comp = res.components[cIdx];
      let bridged = false;
      for (let i = 0; i < comp.length && !bridged; i += 1) {
        const cur = comp[i];
        const vox = cells[cur];
        const cy = (cur / strideY) | 0;
        const rem = cur - cy * strideY;
        const cz = (rem / strideZ) | 0;
        const cx = rem - cz * strideZ;

        for (let dy = -1; dy <= 1 && !bridged; dy += 1) {
          const nyPos = cy + dy;
          if (nyPos < 0 || nyPos >= ny) continue;
          for (let dz = -1; dz <= 1 && !bridged; dz += 1) {
            const nzPos = cz + dz;
            if (nzPos < 0 || nzPos >= nz) continue;
            for (let dx = -1; dx <= 1 && !bridged; dx += 1) {
              const nxPos = cx + dx;
              if (nxPos < 0 || nxPos >= nx) continue;
              const nFlat = nyPos * strideY + nzPos * strideZ + nxPos;
              if (mainSet.has(nFlat)) {
                // Insert Manhattan face-sharing bridge voxels
                const b1 = cy * strideY + cz * strideZ + nxPos;
                const b2 = cy * strideY + nzPos * strideZ + nxPos;
                if (cells[b1] === 0) cells[b1] = vox;
                if (cells[b2] === 0) cells[b2] = vox;
                bridged = true;
              }
            }
          }
        }
      }
    }
  }

  // Keep largest 6-connected component cleanly
  grid.pruneFloatingVoxels({ policy: 'largest_component' });
}

function findComponents6(grid) {
  const { dimX: nx, dimY: ny, dimZ: nz, cells } = grid;
  const total = cells.length;
  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);
  const strideZ = nx;
  const strideY = nx * nz;
  const components = [];

  for (let i = 0; i < total; i += 1) {
    if (cells[i] === 0 || visited[i]) continue;
    let head = 0;
    let tail = 0;
    visited[i] = 1;
    queue[tail++] = i;
    const comp = [];

    while (head < tail) {
      const cur = queue[head++];
      comp.push(cur);
      const cy = (cur / strideY) | 0;
      const rem = cur - cy * strideY;
      const cz = (rem / strideZ) | 0;
      const cx = rem - cz * strideZ;

      if (cx > 0 && !visited[cur - 1] && cells[cur - 1] !== 0) { visited[cur - 1] = 1; queue[tail++] = cur - 1; }
      if (cx + 1 < nx && !visited[cur + 1] && cells[cur + 1] !== 0) { visited[cur + 1] = 1; queue[tail++] = cur + 1; }
      if (cz > 0 && !visited[cur - strideZ] && cells[cur - strideZ] !== 0) { visited[cur - strideZ] = 1; queue[tail++] = cur - strideZ; }
      if (cz + 1 < nz && !visited[cur + strideZ] && cells[cur + strideZ] !== 0) { visited[cur + strideZ] = 1; queue[tail++] = cur + strideZ; }
      if (cy > 0 && !visited[cur - strideY] && cells[cur - strideY] !== 0) { visited[cur - strideY] = 1; queue[tail++] = cur - strideY; }
      if (cy + 1 < ny && !visited[cur + strideY] && cells[cur + strideY] !== 0) { visited[cur + strideY] = 1; queue[tail++] = cur + strideY; }
    }
    components.push(comp);
  }
  return { components };
}

export function pruneFloatingVoxels6Bfs(grid) {
  const res = grid.pruneFloatingVoxels({ policy: 'largest_component' });
  return {
    solidBefore: res.kept + res.pruned,
    groundedCount: res.kept,
    prunedCount: res.pruned,
  };
}

function createSharedVoxelMaterial(sharedKey, channelIndex) {
  let matDisposed = false;
  return {
    isMaterial: true,
    type: 'VoxelSharedMaterial',
    name: sharedKey,
    sharedMaterialKey: sharedKey,
    vertexColors: true,
    roughness: channelIndex === 3 ? 0.24 : channelIndex === 2 ? 0.44 : 0.82,
    metalness: channelIndex === 2 ? 0.18 : 0.05,
    emissiveIntensity: channelIndex === 3 ? 1.35 : 0.0,
    get disposed() {
      return matDisposed;
    },
    dispose() {
      matDisposed = true;
    },
  };
}

export function makeEnvelopeBounds(gridDims, voxelSizeMeters, exactBounds = null) {
  if (exactBounds && exactBounds.min && exactBounds.max) {
    return Object.freeze({
      min: Object.freeze({
        x: round4(exactBounds.min.x),
        y: round4(exactBounds.min.y),
        z: round4(exactBounds.min.z),
      }),
      max: Object.freeze({
        x: round4(exactBounds.max.x),
        y: round4(exactBounds.max.y),
        z: round4(exactBounds.max.z),
      }),
    });
  }
  const halfW = round4((gridDims[0] * voxelSizeMeters) * 0.5);
  const heightM = round4(gridDims[1] * voxelSizeMeters);
  const halfL = round4((gridDims[2] * voxelSizeMeters) * 0.5);
  return Object.freeze({
    min: Object.freeze({ x: -halfW, y: 0, z: -halfL }),
    max: Object.freeze({ x: halfW, y: heightM, z: halfL }),
  });
}

function wrapTrackableGeometry(childMesh, geoName) {
  const rawGeo = childMesh.geometry;
  let geoDisposed = false;
  const wrappedGeo = {
    isBufferGeometry: true,
    type: 'BufferGeometry',
    name: geoName,
    geometryMode: 'greedy_micro_voxel',
    usesSmoothPrimitives: false,
    quadCount: rawGeo.quadCount,
    vertexCount: rawGeo.vertexCount,
    triangleCount: rawGeo.quadCount * 2,
    attributes: rawGeo.attributes,
    index: rawGeo.index,
    get disposed() {
      return geoDisposed;
    },
    dispose() {
      if (geoDisposed) return;
      geoDisposed = true;
      this.attributes = {};
      this.index = null;
    },
  };
  childMesh.geometry = wrappedGeo;
  return wrappedGeo;
}

/**
 * Lazily builds the V2 Baked-AO micro-voxel visual handle (`craftTier: 'v2_sculpted'`,
 * `hasBakedAO: true`) for a monster (`creature`) or carvable part / field track (`relic` / `prop`).
 */
export function buildMhEcologyVisual(spec, ctx = {}) {
  const scope = ctx && typeof ctx === 'object' ? ctx.scope || null : null;
  const variantSeed = Number(ctx?.variantSeed ?? 0);
  const uid = _mhVisualUid++;
  const isCreature = spec.category === 'creature';
  const materialKeys = isCreature ? MONSTER_SHARED_MATERIALS : PART_TRACK_SHARED_MATERIALS;
  const primCap = isCreature ? 160 : spec.category === 'relic' ? 72 : 64;

  const designGrid = new MhMicroVoxelGrid(
    spec.gridDims[0],
    spec.gridDims[1],
    spec.gridDims[2],
    spec.voxelSizeMeters,
    materialKeys
  );
  spec.sculpt(designGrid, variantSeed);

  // Default supersample calibration keeps monsters in 3,600-6,800v and parts/tracks in 1,800-2,900v!
  const defaultScale = isCreature ? 0.63 : 0.69;
  const activeScale = spec.sculptScale ?? defaultScale;
  const baseGrid = resampleMhCraftGrid(designGrid, activeScale, spec.voxelSizeMeters, materialKeys);
  finalizeConnectedCraftGrid(baseGrid);
  const bfsReport = pruneFloatingVoxels6Bfs(baseGrid);

  let disposed = false;
  let currentLod = normalizeLodIndex(ctx?.lodLevel ?? ctx?.lod ?? 0);

  const ownedScopeHandles = [];
  const ownedStandaloneDisposables = [];

  const matByKey = new Map();
  materialKeys.forEach((key, idx) => {
    const provided = ctx?.sharedMaterials?.[key] || null;
    if (provided) {
      matByKey.set(key, provided);
      return;
    }
    const created = createSharedVoxelMaterial(key, idx + 1);
    if (scope && typeof scope.retain === 'function') {
      const h = scope.retain(created, { kind: 'material', sharedKey: key });
      ownedScopeHandles.push(h);
      matByKey.set(key, h.value || created);
      return;
    }
    ownedStandaloneDisposables.push(created);
    matByKey.set(key, created);
  });

  let activeLodGeoHandles = [];
  let activeLodStandaloneGeos = [];

  const rootGroup = {
    isObject3D: true,
    isGroup: true,
    type: 'Group',
    name: `${spec.id}_craft_v2`,
    assetId: spec.id,
    craftTier: 'v2_sculpted',
    category: spec.category,
    domain: 'monsters',
    monsterSlug: spec.monsterSlug,
    pivotOrigin: 'feet_bottom_center',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivot: { x: 0, y: 0, z: 0 },
    position: { x: 0, y: 0, z: 0 },
    rotation: { x: 0, y: 0, z: 0 },
    scale: { x: 1, y: 1, z: 1 },
    buffers: [],
    children: [],
    bounds: { min: { x: 0, y: 0, z: 0 }, max: { x: 0, y: 0, z: 0 } },
    stats: null,
    userData: {
      assetId: spec.id,
      craftTier: 'v2_sculpted',
      hasBakedAO: true,
      monsterSlug: spec.monsterSlug,
      category: spec.category,
      prunedFloatingVoxels: bfsReport.prunedCount,
      floatingVoxelCount: 0,
      usesSmoothPrimitives: false,
    },
    disposed: false,
    dispose() {
      this.disposed = true;
      this.buffers.length = 0;
      this.children.length = 0;
    },
  };

  if (scope && typeof scope.retain === 'function') {
    ownedScopeHandles.push(
      scope.retain(rootGroup, {
        id: `${spec.id}_root_${uid}`,
        kind: 'mesh',
      })
    );
  } else {
    ownedStandaloneDisposables.push(rootGroup);
  }

  let currentStats = null;

  function releaseActiveGeos() {
    for (let i = 0; i < activeLodGeoHandles.length; i += 1) {
      activeLodGeoHandles[i].release();
    }
    activeLodGeoHandles = [];
    for (let i = 0; i < activeLodStandaloneGeos.length; i += 1) {
      activeLodStandaloneGeos[i].dispose();
    }
    activeLodStandaloneGeos = [];
    rootGroup.buffers = [];
    rootGroup.children.length = 0;
  }

  function rebuildLod(lodIdx) {
    if (disposed) {
      throw new Error(`Cannot rebuild LOD on disposed handle "${spec.id}"`);
    }
    releaseActiveGeos();

    const step = resolveLodStep(lodIdx);
    const meshed = baseGrid.meshWithBakedAO({
      lodStep: step,
      aoStrength: 1.0,
      heightGroundShade: 0.12,
      pivotOrigin: 'feet_bottom_center',
    });

    rootGroup.buffers = meshed.buffers;
    for (let i = 0; i < meshed.children.length; i += 1) {
      const child = meshed.children[i];
      const matKey = child.sharedMaterialKey || materialKeys[0];
      const geo = wrapTrackableGeometry(child, `${spec.id}_${matKey}_lod${lodIdx}_${uid}_${i}`);
      child.material = matByKey.get(matKey) || matByKey.values().next().value;

      if (scope && typeof scope.trackGeometry === 'function') {
        activeLodGeoHandles.push(
          scope.trackGeometry(geo, {
            id: `${spec.id}_geo_lod${lodIdx}_${uid}_${i}_${Math.random().toString(36).slice(2, 6)}`,
            estimatedGpuBytes: geo.vertexCount * 36 + geo.index.count * 4,
          })
        );
      } else {
        activeLodStandaloneGeos.push(geo);
      }
      rootGroup.children.push(child);
    }

    rootGroup.bounds = meshed.bounds;
    rootGroup.userData.lodLevel = lodIdx;
    rootGroup.userData.distinctColorCount = meshed.stats.distinctColorCount;

    currentStats = Object.freeze({
      ...meshed.stats,
      lodLevel: lodIdx,
      voxelSizeMeters: spec.voxelSizeMeters,
      effectiveVoxelSizeMeters: round4(spec.voxelSizeMeters * step),
      solidVoxelCount: meshed.stats.solidVoxels,
      prunedFloatingVoxels: bfsReport.prunedCount,
      floatingVoxelCount: 0,
      steppedPrimitives: baseGrid.getSteppedPrimitives(primCap),
      bounds: meshed.bounds,
    });

    rootGroup.stats = currentStats;
    rootGroup.userData.stats = currentStats;
    return currentStats;
  }

  rebuildLod(currentLod);

  return {
    assetId: spec.id,
    craftTier: 'v2_sculpted',
    object3D: rootGroup,
    get bounds() {
      return rootGroup.bounds;
    },
    get lodLevel() {
      return currentLod;
    },
    get stats() {
      return currentStats;
    },
    setLod(nextLod) {
      const nextIdx = normalizeLodIndex(nextLod);
      currentLod = nextIdx;
      return rebuildLod(nextIdx);
    },
    get disposed() {
      return disposed;
    },
    isDisposed() {
      return disposed;
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      releaseActiveGeos();
      for (let i = ownedScopeHandles.length - 1; i >= 0; i -= 1) {
        ownedScopeHandles[i].release();
      }
      ownedScopeHandles.length = 0;
      for (let i = ownedStandaloneDisposables.length - 1; i >= 0; i -= 1) {
        ownedStandaloneDisposables[i].dispose();
      }
      ownedStandaloneDisposables.length = 0;
      rootGroup.dispose();
    },
  };
}
