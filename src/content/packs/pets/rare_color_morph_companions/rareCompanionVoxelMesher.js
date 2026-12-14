/**
 * @file src/content/packs/pets/rare_color_morph_companions/rareCompanionVoxelMesher.js
 * V2 Sculpted Micro-Voxel Mesher & Organic Anatomy Helpers for `pack_c9_rare_color_morph_companions`,
 * powered by `src/core/VoxelCraftKernel.js` (`VoxelCraftGrid` + `buildCraftAssetHandle`,
 * 26-neighbor 4-corner Baked Vertex AO, directional hemisphere shading, and organic primitives).
 *
 * Guarantees:
 * - Zero top-level Three.js allocations; all handles lazily constructed inside `buildVisual(ctx)`.
 * - Zero smooth geometry primitives (`usesSmoothPrimitives === false`).
 * - Dual shared material channels (`<= 2` draw calls within `ASSET_BUDGETS.pet`):
 *   channel 1 (`CH_COAT`) for multi-shade rare color-morph fur/plumage/scales,
 *   channel 2 (`CH_TACK`) for saddles, stirrups, barding, collars, bells, and travel pouches.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  lerpColorHex,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';

export { lerpColorHex, shadeColorHex };

export const CH_EMPTY = 0;
export const CH_COAT = 1;
export const CH_TACK = 2;

export const RARE_PET_SHARED_MATERIALS = Object.freeze([
  'c9_pet_rare_coat_morph_shared',
  'c9_pet_saddle_collar_tack_shared',
]);

let _rarePetVisualUid = 1;

function round4(n) {
  const r = Math.round(n * 10000) / 10000;
  return r === 0 ? 0 : r;
}

function normalizeLodIndex(lod) {
  const n = Number(lod ?? 0);
  if (!Number.isFinite(n) || n <= 0) return 0;
  return n >= 2 ? 2 : 1;
}

export function morphCellHash(x, y, z, salt = 0) {
  let h = (
    Math.imul(x + 11, 73856093) ^
    Math.imul(y + 7, 19349663) ^
    Math.imul(z + 19, 83492791) ^
    Math.imul(salt + 3, 2654435761)
  ) >>> 0;
  h ^= h >>> 13;
  h = Math.imul(h, 1274126177) >>> 0;
  return (h ^ (h >>> 16)) >>> 0;
}

/**
 * High-resolution anatomical sculpting wrapper around `VoxelCraftGrid`, adding bilateral X-mirror
 * helpers for articulated limbs, antlers, horns, ears, wing pinions, and riding tack.
 */
export class RarePetVoxelGrid {
  constructor(nx, ny, nz, voxelSizeMeters, sculptScale = 1.0) {
    this.nx = Math.max(8, nx | 0);
    this.ny = Math.max(8, ny | 0);
    this.nz = Math.max(8, nz | 0);
    this.sculptScale = Number(sculptScale) > 0 ? Number(sculptScale) : 1.0;
    this.voxelSizeMeters = Number(voxelSizeMeters);
    const rnx = Math.max(8, Math.round(this.nx * this.sculptScale));
    const rny = Math.max(8, Math.round(this.ny * this.sculptScale));
    const rnz = Math.max(8, Math.round(this.nz * this.sculptScale));
    this.craftGrid = new VoxelCraftGrid(rnx, rny, rnz, {
      voxelSizeMeters: this.voxelSizeMeters,
      materialKeys: [...RARE_PET_SHARED_MATERIALS],
    });
    this.primitiveCount = 0;
  }

  _sx(x) {
    return (x / Math.max(1, this.nx - 1)) * (this.craftGrid.dimX - 1);
  }

  _sy(y) {
    return y * this.sculptScale;
  }

  _sz(z) {
    return (z / Math.max(1, this.nz - 1)) * (this.craftGrid.dimZ - 1);
  }

  _sr(r) {
    return Math.max(0.80, r * this.sculptScale);
  }

  get midX() {
    return (this.nx - 1) * 0.5;
  }

  _matKey(channel = CH_COAT) {
    return channel >= CH_TACK ? RARE_PET_SHARED_MATERIALS[1] : RARE_PET_SHARED_MATERIALS[0];
  }

  inBounds(ix, iy, iz) {
    return ix >= 0 && ix < this.nx && iy >= 0 && iy < this.ny && iz >= 0 && iz < this.nz;
  }

  set(x, y, z, hex, channel = CH_COAT) {
    const rx = Math.round(this._sx(x));
    const ry = Math.round(this._sy(y));
    const rz = Math.round(this._sz(z));
    if (channel <= CH_EMPTY || hex === null || hex === undefined) {
      this.craftGrid.clear(rx, ry, rz);
      return;
    }
    this.craftGrid.set(rx, ry, rz, hex, this._matKey(channel));
    this.primitiveCount += 1;
  }

  clear(x, y, z) {
    this.craftGrid.clear(Math.round(this._sx(x)), Math.round(this._sy(y)), Math.round(this._sz(z)));
  }

  mirroredSet(x, y, z, hex, channel = CH_COAT) {
    this.set(x, y, z, hex, channel);
    const mx = this.nx - 1 - x;
    if (Math.abs(mx - x) > 0.1) {
      this.set(mx, y, z, hex, channel);
    }
  }

  box(x0, y0, z0, x1, y1, z1, hexOrFn, channel = CH_COAT) {
    const rx0 = Math.round(this._sx(Math.min(x0, x1)));
    const rx1 = Math.round(this._sx(Math.max(x0, x1)));
    const ry0 = Math.round(this._sy(Math.min(y0, y1)));
    const ry1 = Math.round(this._sy(Math.max(y0, y1)));
    const rz0 = Math.round(this._sz(Math.min(z0, z1)));
    const rz1 = Math.round(this._sz(Math.max(z0, z1)));
    if (channel <= CH_EMPTY) {
      this.craftGrid.clearBox(rx0, ry0, rz0, rx1, ry1, rz1);
      return;
    }
    const matKey = this._matKey(channel);
    if (typeof hexOrFn === 'function') {
      const invS = 1 / this.sculptScale;
      const ax = Math.max(0, Math.min(this.craftGrid.dimX - 1, rx0));
      const bx = Math.max(0, Math.min(this.craftGrid.dimX - 1, rx1));
      const ay = Math.max(0, Math.min(this.craftGrid.dimY - 1, ry0));
      const by = Math.max(0, Math.min(this.craftGrid.dimY - 1, ry1));
      const az = Math.max(0, Math.min(this.craftGrid.dimZ - 1, rz0));
      const bz = Math.max(0, Math.min(this.craftGrid.dimZ - 1, rz1));
      for (let iy = ay; iy <= by; iy += 1) {
        for (let iz = az; iz <= bz; iz += 1) {
          for (let ix = ax; ix <= bx; ix += 1) {
            const col = hexOrFn(Math.round(ix * invS), Math.round(iy * invS), Math.round(iz * invS));
            if (col !== null && col !== undefined) {
              this.craftGrid.set(ix, iy, iz, col, matKey);
            }
          }
        }
      }
    } else {
      this.craftGrid.box(rx0, ry0, rz0, rx1, ry1, rz1, hexOrFn, matKey);
    }
    this.primitiveCount += 1;
  }

  mirroredBox(x0, y0, z0, x1, y1, z1, hexOrFn, channel = CH_COAT) {
    const loX = Math.round(Math.min(x0, x1));
    const hiX = Math.round(Math.max(x0, x1));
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

  ellipsoid(cx, cy, cz, rx, ry, rz, hexOrFn, channel = CH_COAT) {
    const invS = 1 / this.sculptScale;
    const wrappedFn = typeof hexOrFn === 'function'
      ? (ix, iy, iz, dx, dy, dz) => hexOrFn(Math.round(ix * invS), Math.round(iy * invS), Math.round(iz * invS), dx, dy, dz)
      : hexOrFn;
    this.craftGrid.ellipsoid(
      this._sx(cx),
      this._sy(cy),
      this._sz(cz),
      this._sr(rx),
      this._sr(ry),
      this._sr(rz),
      wrappedFn,
      this._matKey(channel)
    );
    this.primitiveCount += 1;
  }

  mirroredEllipsoid(cx, cy, cz, rx, ry, rz, hexOrFn, channel = CH_COAT) {
    this.ellipsoid(cx, cy, cz, rx, ry, rz, hexOrFn, channel);
    const mcx = this.nx - 1 - cx;
    if (Math.abs(mcx - cx) > 0.25) {
      this.ellipsoid(
        mcx,
        cy,
        cz,
        rx,
        ry,
        rz,
        typeof hexOrFn === 'function'
          ? (ix, iy, iz, dx, dy, dz) => hexOrFn(this.nx - 1 - ix, iy, iz, -dx, dy, dz)
          : hexOrFn,
        channel
      );
    }
  }

  sculptTaperedSpine(points, options = {}) {
    const channel = options.channel ?? CH_COAT;
    const invS = 1 / this.sculptScale;
    const rawColorFn = typeof options.colorFn === 'function' ? options.colorFn : null;
    const scaledPts = points.map((pt) => ({
      x: this._sx(pt.x),
      y: this._sy(pt.y),
      z: this._sz(pt.z),
      rx: this._sr(pt.rx ?? pt.r ?? 1.5),
      ry: this._sr(pt.ry ?? pt.rx ?? pt.r ?? 1.5),
      rz: this._sr(pt.rz ?? pt.rx ?? pt.r ?? 1.5),
    }));
    const defaultCol = options.color ?? points[0]?.color ?? 0x9aa4b0;
    const bandedColorFn = rawColorFn
      ? (x, y, z, globalT, dx, dy, dz) => rawColorFn(x * invS, y * invS, z * invS, globalT, dx, dy, dz)
      : (_x, _y, _z, globalT) => {
          const segFloat = globalT * Math.max(1, points.length - 1);
          const segIdx = Math.min(points.length - 2, Math.max(0, Math.floor(segFloat)));
          const localT = segFloat - segIdx;
          const cA = points[segIdx]?.color ?? defaultCol;
          const cB = points[segIdx + 1]?.color ?? cA;
          if (cA === cB) return cA;
          if (localT < 0.34) return cA;
          if (localT > 0.67) return cB;
          return lerpColorHex(cA, cB, 0.5);
        };
    this.craftGrid.sculptTaperedSpine(scaledPts, {
      ...options,
      color: defaultCol,
      colorFn: bandedColorFn,
      matKey: this._matKey(channel),
      stepsPerSeg: options.stepsPerSeg ?? 16,
    });
    this.primitiveCount += Math.max(1, points.length - 1);
  }

  mirroredSpine(points, options = {}) {
    this.sculptTaperedSpine(points, options);
    const mirroredPts = points.map((pt) => ({
      ...pt,
      x: this.nx - 1 - pt.x,
    }));
    this.sculptTaperedSpine(mirroredPts, options);
  }

  sculptThinMembrane(pA, pB, pC, options = {}) {
    const channel = options.channel ?? CH_COAT;
    const sp = (p) => ({ x: this._sx(p.x), y: this._sy(p.y), z: this._sz(p.z) });
    this.craftGrid.sculptThinMembrane(sp(pA), sp(pB), sp(pC), {
      ...options,
      thickness: Math.max(1, Math.round((options.thickness ?? 1) * this.sculptScale)),
      matKey: this._matKey(channel),
      steps: options.steps ?? 30,
    });
    this.primitiveCount += 1;
  }

  mirroredMembrane(pA, pB, pC, options = {}) {
    this.sculptThinMembrane(pA, pB, pC, options);
    const mirrorPt = (p) => ({ x: this.nx - 1 - p.x, y: p.y, z: p.z });
    this.sculptThinMembrane(mirrorPt(pA), mirrorPt(pB), mirrorPt(pC), options);
  }

  steppedChain(nodes, hex, channel = CH_COAT, mirror = false) {
    if (!Array.isArray(nodes) || nodes.length < 2) return;
    const pts = nodes.map((n) => ({
      x: n[0],
      y: n[1],
      z: n[2],
      r: Math.max(0.75, (n[3] ?? 0) + 0.75),
      color: hex,
    }));
    if (mirror) {
      this.mirroredSpine(pts, { channel, stepsPerSeg: 18 });
    } else {
      this.sculptTaperedSpine(pts, { channel, stepsPerSeg: 18 });
    }
  }

  dorsalSpines(x0, x1, yBase, zStart, zEnd, stepZ, height, baseHex, tipHex, channel = CH_COAT) {
    const cx = (x0 + x1) * 0.5;
    const loZ = Math.min(zStart, zEnd);
    const hiZ = Math.max(zStart, zEnd);
    const stride = Math.max(2, stepZ | 0);
    for (let z = loZ; z <= hiZ; z += stride) {
      this.sculptTaperedSpine(
        [
          { x: cx, y: yBase - 1, z, rx: Math.max(0.8, (x1 - x0) * 0.5 + 0.5), ry: 1.0, rz: 1.1, color: baseHex },
          { x: cx, y: yBase + height, z: z - 0.6, rx: 0.55, ry: 0.65, rz: 0.65, color: tipHex },
        ],
        { channel, stepsPerSeg: 10 }
      );
    }
  }

  getSteppedPrimitives(cap = 110) {
    return Math.max(1, Math.min(cap, this.primitiveCount));
  }
}

/**
 * Shared high-craft anatomical sculptor for large saddled quadruped mounts (0.040-0.050m voxels).
 * Sculpts curved barrel & S-neck via `sculptTaperedSpine`, bent knee/hock articulated limbs,
 * sculpted muzzle, dual-tone eyes with catchlights, contoured riding saddle with pommel/cantle,
 * hanging stirrup irons, chest breastplate strap & brass bell.
 */
export function sculptSaddledQuadrupedMount(g, pal, cfg = {}) {
  const cx = g.midX;
  const legSpread = cfg.legSpread ?? 5.5;
  const hindZ = cfg.hindZ ?? Math.round(g.nz * 0.23);
  const foreZ = cfg.foreZ ?? Math.round(g.nz * 0.66);
  const hipY = cfg.hipY ?? Math.round(g.ny * 0.42);
  const shoulderY = cfg.shoulderY ?? Math.round(g.ny * 0.45);
  const bellyY = cfg.bellyY ?? Math.round(g.ny * 0.34);
  const neckTopY = cfg.neckTopY ?? Math.round(g.ny * 0.72);
  const headZ = cfg.headZ ?? Math.round(g.nz * 0.80);
  const torsoRx = cfg.torsoRx ?? 6.4;
  const torsoRy = cfg.torsoRy ?? 5.8;

  const legX = cx - legSpread;

  // 1. Articulated 4-segment hind legs (backward hock bend -> fetlock -> grounded cloven/shod hoof)
  g.mirroredSpine(
    [
      { x: legX - 0.3, y: hipY + 1, z: hindZ + 1.2, rx: 2.5, ry: 2.8, rz: 2.8, color: pal.coatMid },
      { x: legX, y: Math.round(hipY * 0.56), z: hindZ - 1.6, rx: 1.75, ry: 1.9, rz: 1.85, color: pal.coatBase },
      { x: legX + 0.2, y: 3.5, z: hindZ - 0.3, rx: 1.35, ry: 1.5, rz: 1.4, color: pal.lowerLimb },
      { x: legX + 0.2, y: 1.0, z: hindZ + 0.5, rx: 1.6, ry: 1.2, rz: 1.8, color: pal.hoofClaw },
    ],
    { channel: CH_COAT, stepsPerSeg: 16 }
  );
  // Flat grounded hind hoof sole at y = 0..1
  g.mirroredBox(
    Math.round(legX - 1),
    0,
    Math.round(hindZ - 1),
    Math.round(legX + 1),
    1,
    Math.round(hindZ + 2),
    pal.hoofClaw,
    CH_COAT
  );

  // 2. Articulated 4-segment forelegs (forward knee bend -> cannon -> fetlock -> grounded hoof)
  g.mirroredSpine(
    [
      { x: legX - 0.2, y: shoulderY + 1, z: foreZ - 0.8, rx: 2.4, ry: 2.7, rz: 2.5, color: pal.coatBase },
      { x: legX, y: Math.round(shoulderY * 0.55), z: foreZ + 1.1, rx: 1.65, ry: 1.8, rz: 1.7, color: pal.coatMid },
      { x: legX + 0.2, y: 3.5, z: foreZ + 0.2, rx: 1.35, ry: 1.5, rz: 1.35, color: pal.lowerLimb },
      { x: legX + 0.2, y: 1.0, z: foreZ + 0.6, rx: 1.6, ry: 1.2, rz: 1.8, color: pal.hoofClaw },
    ],
    { channel: CH_COAT, stepsPerSeg: 16 }
  );
  g.mirroredBox(
    Math.round(legX - 1),
    0,
    Math.round(foreZ - 1),
    Math.round(legX + 1),
    1,
    Math.round(foreZ + 2),
    pal.hoofClaw,
    CH_COAT
  );

  // 3. Organic S-curved muscular torso (croup -> barrel -> deep brisket -> withers)
  g.sculptTaperedSpine(
    [
      { x: cx, y: hipY + 1.5, z: hindZ - 2.5, rx: torsoRx * 0.78, ry: torsoRy * 0.78, rz: 3.8, color: pal.coatMid },
      { x: cx, y: hipY + 1.0, z: (hindZ + foreZ) * 0.36, rx: torsoRx, ry: torsoRy, rz: 5.0, color: pal.coatBase },
      { x: cx, y: bellyY + torsoRy * 0.82, z: (hindZ + foreZ) * 0.54, rx: torsoRx * 1.04, ry: torsoRy * 1.02, rz: 5.2, color: pal.coatBase },
      { x: cx, y: shoulderY + 1.8, z: foreZ + 1.2, rx: torsoRx * 0.92, ry: torsoRy * 0.96, rz: 4.4, color: pal.coatMid },
    ],
    {
      channel: CH_COAT,
      stepsPerSeg: 20,
      colorFn: (_x, _y, z, _t, dx, dy) => {
        if (dy < -0.52) return pal.belly;
        if (dy > 0.58) return pal.coatDorsal;
        const stripe = Math.sin(z * 0.42 + dy * 2.2);
        if (Math.abs(dx) > 0.68 && stripe > 0.45) return pal.morphSpot;
        if (dy > 0.22) return pal.coatMid;
        return pal.coatBase;
      },
    }
  );

  // 4. Arched neck -> skull cranium -> tapered muzzle & lower jaw
  const muzzleZ = Math.min(g.nz - 3, headZ + 7);
  g.sculptTaperedSpine(
    [
      { x: cx, y: shoulderY + 2.2, z: foreZ + 0.8, rx: 3.8, ry: 4.4, rz: 4.0, color: pal.coatBase },
      { x: cx, y: (shoulderY + neckTopY) * 0.55, z: (foreZ + headZ) * 0.52, rx: 3.1, ry: 3.6, rz: 3.4, color: pal.coatMid },
      { x: cx, y: neckTopY, z: headZ - 0.8, rx: 3.3, ry: 3.4, rz: 3.6, color: pal.coatMid },
      { x: cx, y: neckTopY - 1.6, z: headZ + 3.4, rx: 2.35, ry: 2.45, rz: 2.8, color: pal.coatBase },
      { x: cx, y: neckTopY - 2.6, z: muzzleZ, rx: 1.7, ry: 1.65, rz: 2.0, color: pal.muzzleInnerEar },
    ],
    { channel: CH_COAT, stepsPerSeg: 16 }
  );

  // Moist nostrils & chin groove
  g.mirroredSet(Math.round(cx - 1), Math.round(neckTopY - 2.2), Math.round(muzzleZ + 1), pal.nose, CH_COAT);
  g.box(Math.round(cx - 1), Math.round(neckTopY - 3.6), Math.round(headZ + 2), Math.round(cx + 1), Math.round(neckTopY - 3.0), Math.round(muzzleZ - 1), pal.belly, CH_COAT);

  // Dual-tone eyes with upper brow ridge & bright catchlight
  const eyeX = Math.round(cx - 3.0);
  const eyeY = Math.round(neckTopY - 0.3);
  const eyeZ = Math.round(headZ + 1.6);
  g.mirroredBox(eyeX, eyeY, eyeZ - 1, eyeX, eyeY + 1, eyeZ + 1, pal.eye, CH_COAT);
  g.mirroredSet(eyeX, eyeY + 1, eyeZ + 1, pal.eyeHighlight, CH_COAT);
  g.mirroredBox(eyeX, eyeY + 2, eyeZ - 1, eyeX + 1, eyeY + 2, eyeZ + 1, pal.coatDorsal, CH_COAT);

  // 3D outer & inner ear pinnae
  if (cfg.defaultEars !== false) {
    g.mirroredSpine(
      [
        { x: cx - 2.3, y: neckTopY + 2.0, z: headZ - 1.2, rx: 1.2, ry: 1.3, rz: 1.1, color: pal.coatMid },
        { x: cx - 3.4, y: neckTopY + 5.2, z: headZ - 0.6, rx: 0.75, ry: 1.1, rz: 0.75, color: pal.maneCrest },
      ],
      { channel: CH_COAT, stepsPerSeg: 10 }
    );
    g.mirroredSet(Math.round(cx - 2.8), Math.round(neckTopY + 3.6), Math.round(headZ - 0.1), pal.muzzleInnerEar, CH_COAT);
  }

  // Sculpted dorsal crest mane locks along arched neck
  if (cfg.defaultMane !== false) {
    g.sculptTaperedSpine(
      [
        { x: cx, y: neckTopY + 2.4, z: headZ - 1.6, rx: 1.1, ry: 1.8, rz: 1.6, color: pal.maneCrest },
        { x: cx, y: (shoulderY + neckTopY) * 0.58 + 3.0, z: (foreZ + headZ) * 0.46, rx: 1.25, ry: 2.2, rz: 2.0, color: pal.maneCrest },
        { x: cx, y: shoulderY + torsoRy * 0.95, z: foreZ - 1.2, rx: 1.1, ry: 1.7, rz: 1.8, color: pal.coatDorsal },
      ],
      { channel: CH_COAT, stepsPerSeg: 14 }
    );
  }

  // Flowing S-curved tail (-Z)
  if (cfg.defaultTail !== false) {
    g.sculptTaperedSpine(
      [
        { x: cx, y: hipY + 2.6, z: hindZ - 3.0, rx: 1.35, ry: 1.4, rz: 1.6, color: pal.coatDorsal },
        { x: cx, y: hipY - 0.8, z: Math.max(2, hindZ - 6.2), rx: 1.8, ry: 2.1, rz: 1.9, color: pal.maneCrest },
        { x: cx, y: Math.max(3, hipY - 5.2), z: Math.max(1, hindZ - 7.5), rx: 1.2, ry: 1.6, rz: 1.4, color: pal.maneCrest },
      ],
      { channel: CH_COAT, stepsPerSeg: 14 }
    );
  }

  // 5. High-craft Riding Saddle, Saddlecloth, Pommel/Cantle, Hanging Stirrups, Bridle & Brass Chest Bell (CH_TACK)
  const sadMidZ = (hindZ + foreZ) * 0.50;
  const sadZ0 = Math.round(sadMidZ - 4.5);
  const sadZ1 = Math.round(sadMidZ + 4.5);
  const sadTopY = Math.round(shoulderY + torsoRy * 0.78);
  const padDropY = Math.round(bellyY + 2.2);
  const padHalfX = Math.round(torsoRx + 0.8);

  // Layered quilted saddlecloth drape over flanks
  for (let iz = sadZ0 - 1; iz <= sadZ1 + 1; iz += 1) {
    for (let iy = padDropY; iy <= sadTopY; iy += 1) {
      const arch = Math.round(Math.sqrt(Math.max(0, 1 - Math.pow((iy - bellyY) / (torsoRy + 1.6), 2))) * padHalfX);
      const lx = Math.max(1, Math.round(cx - arch));
      const rx = Math.min(g.nx - 2, Math.round(cx + arch));
      const isBorder = iy === padDropY || iz === sadZ0 - 1 || iz === sadZ1 + 1;
      const col = isBorder ? pal.tackTrim : pal.tackPad;
      g.set(lx, iy, iz, col, CH_TACK);
      g.set(rx, iy, iz, col, CH_TACK);
      if (iy >= sadTopY - 2) {
        g.box(lx, iy, iz, rx, iy, iz, isBorder ? pal.tackTrim : pal.tackPad, CH_TACK);
      }
    }
  }

  // Contoured leather saddle seat + raised cantle (-Z) + pommel horn (+Z) + rolled rear bedroll
  g.box(Math.round(cx - 3.6), sadTopY, sadZ0 + 1, Math.round(cx + 3.6), sadTopY + 1, sadZ1 - 1, pal.tackLeather, CH_TACK);
  g.box(Math.round(cx - 3.2), sadTopY + 1, sadZ0, Math.round(cx + 3.2), sadTopY + 3, sadZ0 + 1, pal.tackLeather, CH_TACK);
  g.box(Math.round(cx - 2.2), sadTopY + 1, sadZ1 - 1, Math.round(cx + 2.2), sadTopY + 3, sadZ1, pal.tackLeather, CH_TACK);
  g.ellipsoid(cx, sadTopY + 1.8, sadZ0 - 1.8, 3.6, 1.5, 1.5, pal.tackTrim, CH_TACK);

  // Leather stirrup straps & metal stirrup irons (anchored solidly into saddle seat)
  const stirrupX = Math.max(1, Math.round(cx - padHalfX));
  const stirrupZ = Math.round(sadMidZ + 0.5);
  g.mirroredBox(stirrupX, sadTopY - 1, stirrupZ, stirrupX + 3, sadTopY, stirrupZ, pal.tackLeather, CH_TACK);
  g.mirroredBox(stirrupX, padDropY - 2, stirrupZ, stirrupX, sadTopY, stirrupZ, pal.tackLeather, CH_TACK);
  g.mirroredBox(stirrupX, padDropY - 4, stirrupZ - 1, stirrupX, padDropY - 2, stirrupZ + 1, pal.tackMetal, CH_TACK);

  // Chest breastcollar strap + hanging brass bell + head bridle & reins
  g.sculptTaperedSpine(
    [
      { x: cx - torsoRx * 0.82, y: shoulderY + 1.8, z: sadZ1, r: 0.9, color: pal.tackLeather },
      { x: cx, y: shoulderY + 0.6, z: foreZ + 3.2, r: 1.05, color: pal.tackLeather },
      { x: cx + torsoRx * 0.82, y: shoulderY + 1.8, z: sadZ1, r: 0.9, color: pal.tackLeather },
    ],
    { channel: CH_TACK, stepsPerSeg: 14 }
  );
  g.ellipsoid(cx, shoulderY - 0.6, foreZ + 3.3, 1.35, 1.45, 1.35, pal.tackMetal, CH_TACK);

  // Noseband & rein straps
  g.box(Math.round(cx - 2.4), Math.round(neckTopY - 2.2), Math.round(headZ + 2.6), Math.round(cx + 2.4), Math.round(neckTopY - 1.2), Math.round(headZ + 3.2), pal.tackLeather, CH_TACK);
  g.mirroredSet(Math.round(cx - 2.6), Math.round(neckTopY - 1.8), Math.round(headZ + 2.9), pal.tackMetal, CH_TACK);
}

/**
 * Shared high-craft anatomical sculptor for small/tiny quadruped companions (0.018-0.026m voxels).
 */
export function sculptSmallQuadrupedCompanion(g, pal, cfg = {}) {
  const cx = g.midX;
  const legSpread = cfg.legSpread ?? 3.8;
  const hindZ = cfg.hindZ ?? Math.round(g.nz * 0.25);
  const foreZ = cfg.foreZ ?? Math.round(g.nz * 0.63);
  const hipY = cfg.hipY ?? Math.round(g.ny * 0.34);
  const shoulderY = cfg.shoulderY ?? Math.round(g.ny * 0.36);
  const headY = cfg.headY ?? Math.round(g.ny * 0.56);
  const headZ = cfg.headZ ?? Math.round(g.nz * 0.74);
  const torsoRx = cfg.torsoRx ?? 4.6;
  const torsoRy = cfg.torsoRy ?? 4.0;
  const legX = cx - legSpread;

  // Articulated hind & fore legs with grounded paws
  g.mirroredSpine(
    [
      { x: legX + 0.2, y: hipY + 0.8, z: hindZ + 0.6, rx: 1.8, ry: 2.0, rz: 2.0, color: pal.coatMid },
      { x: legX, y: Math.max(2.2, hipY * 0.5), z: hindZ - 0.8, rx: 1.25, ry: 1.4, rz: 1.35, color: pal.lowerLimb },
      { x: legX + 0.1, y: 0.8, z: hindZ + 0.4, rx: 1.45, ry: 1.0, rz: 1.7, color: pal.hoofClaw },
    ],
    { channel: CH_COAT, stepsPerSeg: 14 }
  );
  g.mirroredBox(Math.round(legX - 1), 0, Math.round(hindZ - 1), Math.round(legX + 1), 1, Math.round(hindZ + 2), pal.hoofClaw, CH_COAT);

  g.mirroredSpine(
    [
      { x: legX + 0.2, y: shoulderY + 0.8, z: foreZ - 0.4, rx: 1.7, ry: 1.9, rz: 1.8, color: pal.coatBase },
      { x: legX, y: Math.max(2.2, shoulderY * 0.5), z: foreZ + 0.6, rx: 1.2, ry: 1.35, rz: 1.3, color: pal.lowerLimb },
      { x: legX + 0.1, y: 0.8, z: foreZ + 0.8, rx: 1.4, ry: 1.0, rz: 1.65, color: pal.hoofClaw },
    ],
    { channel: CH_COAT, stepsPerSeg: 14 }
  );
  g.mirroredBox(Math.round(legX - 1), 0, Math.round(foreZ - 1), Math.round(legX + 1), 1, Math.round(foreZ + 2), pal.hoofClaw, CH_COAT);

  // Streamlined organic torso
  g.sculptTaperedSpine(
    [
      { x: cx, y: hipY + 1.0, z: hindZ - 1.5, rx: torsoRx * 0.82, ry: torsoRy * 0.84, rz: 3.0, color: pal.coatMid },
      { x: cx, y: (hipY + shoulderY) * 0.5 + 0.8, z: (hindZ + foreZ) * 0.48, rx: torsoRx, ry: torsoRy, rz: 4.2, color: pal.coatBase },
      { x: cx, y: shoulderY + 1.3, z: foreZ + 1.2, rx: torsoRx * 0.90, ry: torsoRy * 0.94, rz: 3.4, color: pal.coatMid },
    ],
    {
      channel: CH_COAT,
      stepsPerSeg: 18,
      colorFn: (_x, _y, z, _t, dx, dy) => {
        if (dy < -0.45) return pal.belly;
        if (dy > 0.54) return pal.coatDorsal;
        if (Math.abs(dx) > 0.64 && Math.sin(z * 0.55 + dy * 2.0) > 0.35) return pal.morphSpot;
        return dy > 0.15 ? pal.coatMid : pal.coatBase;
      },
    }
  );

  // Expressive head, cheek ruffs, tapered snout, button nose & dual-tone eyes
  const snoutZ = Math.min(g.nz - 2, headZ + 5);
  g.sculptTaperedSpine(
    [
      { x: cx, y: shoulderY + 2.0, z: foreZ + 1.0, rx: 3.1, ry: 3.3, rz: 3.0, color: pal.maneCrest },
      { x: cx, y: headY, z: headZ, rx: 3.9, ry: 3.7, rz: 3.8, color: pal.coatMid },
      { x: cx, y: headY - 1.2, z: snoutZ - 0.6, rx: 2.0, ry: 1.8, rz: 2.2, color: pal.muzzleInnerEar },
    ],
    {
      channel: CH_COAT,
      stepsPerSeg: 14,
      colorFn: (_x, _y, _z, t, _dx, dy) => {
        if (t > 0.68) return dy < -0.2 ? pal.belly : pal.muzzleInnerEar;
        if (dy < -0.48) return pal.belly;
        if (dy > 0.58) return pal.coatDorsal;
        return pal.coatMid;
      },
    }
  );
  g.box(Math.round(cx - 0.6), Math.round(headY - 0.8), Math.round(snoutZ), Math.round(cx + 0.6), Math.round(headY), Math.round(snoutZ + 1), pal.nose, CH_COAT);

  const eyeX = Math.round(cx - 3.3);
  const eyeY = Math.round(headY + 0.5);
  const eyeZ = Math.round(headZ + 1.8);
  g.mirroredBox(eyeX, eyeY, eyeZ - 1, eyeX, eyeY + 1, eyeZ, pal.eye, CH_COAT);
  g.mirroredSet(eyeX, eyeY + 1, eyeZ, pal.eyeHighlight, CH_COAT);

  // Woven collar strap, brass bell & charm ribbon (CH_TACK)
  const colZ = Math.round((foreZ + headZ) * 0.52);
  const colY = Math.round((shoulderY + headY) * 0.52);
  g.ellipsoid(cx, colY, colZ, 3.6, 3.5, 1.5, (ix) => (Math.abs(ix - cx) > 2.7 ? pal.tackLeather : pal.tackPad), CH_TACK);
  g.ellipsoid(cx, colY - 2.6, colZ + 1.1, 1.3, 1.4, 1.3, pal.tackMetal, CH_TACK);
  g.mirroredBox(Math.round(cx - 3.8), colY, colZ - 1, Math.round(cx - 3.4), colY + 2, colZ, pal.tackTrim, CH_TACK);
}

/**
 * Shared high-craft anatomical sculptor for perched avian companions (0.018-0.024m voxels).
 * Uses `sculptTaperedSpine` for plump avian breast/crown and `mirroredMembrane` for 1-voxel-thin
 * layered folded wing pinions & fanned tail feathers.
 */
export function sculptAvianCompanion(g, pal, cfg = {}) {
  const cx = g.midX;
  const cz = Math.round(g.nz * 0.48);
  const bodyY = cfg.bodyY ?? Math.round(g.ny * 0.40);
  const headY = cfg.headY ?? Math.round(g.ny * 0.69);

  // Grounded 3-toed talons at y = 0..1 & slender tarsus shanks + ankle leg-ring charm
  const legX = cx - 2.6;
  g.mirroredBox(Math.round(legX - 1), 0, cz - 2, Math.round(legX + 1), 0, cz + 3, pal.hoofClaw, CH_COAT);
  g.mirroredSet(Math.round(legX - 1), 0, cz + 3, pal.hoofClaw, CH_COAT);
  g.mirroredSet(Math.round(legX + 1), 0, cz + 3, pal.hoofClaw, CH_COAT);
  g.mirroredSpine(
    [
      { x: legX, y: 1.0, z: cz, r: 0.95, color: pal.lowerLimb },
      { x: legX + 0.3, y: bodyY - 2.0, z: cz - 0.5, r: 1.45, color: pal.coatBase },
    ],
    { channel: CH_COAT, stepsPerSeg: 12 }
  );
  // Veinsilver/brass message-tube anklet (CH_TACK)
  g.box(Math.round(legX - 1), 2, cz - 1, Math.round(legX + 1), 3, cz + 1, pal.tackMetal, CH_TACK);

  // Plump feathered avian torso -> breast -> rounded head
  g.sculptTaperedSpine(
    [
      { x: cx, y: bodyY - 1.6, z: cz - 3.6, rx: 3.6, ry: 3.4, rz: 3.4, color: pal.coatDorsal },
      { x: cx, y: bodyY + 0.8, z: cz, rx: 5.0, ry: 5.2, rz: 5.0, color: pal.coatBase },
      { x: cx, y: headY - 1.5, z: cz + 1.5, rx: 4.1, ry: 3.8, rz: 4.0, color: pal.coatMid },
      { x: cx, y: headY + 1.2, z: cz + 1.8, rx: 3.8, ry: 3.6, rz: 3.8, color: pal.coatBase },
    ],
    {
      channel: CH_COAT,
      stepsPerSeg: 18,
      colorFn: (_x, y, z, t, dx, dy) => {
        if (t > 0.62 && z > cz + 3.4 && Math.abs(dx) < 0.72) return pal.muzzleInnerEar;
        if (z > cz + 1.5 && y < headY - 2.0 && Math.abs(dx) < 0.65) return pal.belly;
        if (dy > 0.55) return pal.coatDorsal;
        if (Math.abs(dx) > 0.68 && ((Math.round(y + z) & 1) === 0)) return pal.morphSpot;
        return pal.coatBase;
      },
    }
  );

  // 1-voxel-thin layered wing pinions on both flanks (`mirroredMembrane`)
  g.mirroredMembrane(
    { x: cx - 5.2, y: bodyY + 3.8, z: cz + 2.4 },
    { x: cx - 5.8, y: bodyY + 0.6, z: cz - 4.2 },
    { x: cx - 4.4, y: bodyY - 2.8, z: cz - 6.2 },
    {
      channel: CH_COAT,
      thickness: 2,
      steps: 28,
      color: pal.coatMid,
      edgeColor: pal.maneCrest,
    }
  );

  // Fanned layered tail plumes (-Z)
  g.sculptThinMembrane(
    { x: cx, y: bodyY - 0.8, z: cz - 3.5 },
    { x: cx - 3.6, y: bodyY - 2.4, z: Math.max(1, cz - 9.5) },
    { x: cx + 3.6, y: bodyY - 2.4, z: Math.max(1, cz - 9.5) },
    {
      channel: CH_COAT,
      thickness: 2,
      steps: 26,
      color: pal.coatDorsal,
      edgeColor: pal.maneCrest,
    }
  );

  // Sculpted beak & large dual-tone avian eyes
  const beakZ = Math.min(g.nz - 2, cz + 6);
  g.sculptTaperedSpine(
    [
      { x: cx, y: headY + 0.2, z: cz + 4.4, rx: 1.35, ry: 1.25, rz: 1.3, color: pal.nose },
      { x: cx, y: headY - 0.5, z: beakZ + 0.8, rx: 0.6, ry: 0.65, rz: 0.9, color: pal.nose },
    ],
    { channel: CH_COAT, stepsPerSeg: 10 }
  );
  const eyeX = Math.round(cx - 3.4);
  g.mirroredBox(eyeX, Math.round(headY + 0.4), cz + 3, eyeX, Math.round(headY + 1.6), cz + 4, pal.eye, CH_COAT);
  g.mirroredSet(eyeX, Math.round(headY + 1.6), cz + 4, pal.eyeHighlight, CH_COAT);

  // Woven neck ribbon, leather clasp & brass bell charm (CH_TACK)
  const ribY = Math.round((bodyY + headY) * 0.52);
  g.ellipsoid(cx, ribY, cz + 1.6, 4.3, 1.2, 4.1, pal.tackPad, CH_TACK);
  g.mirroredSet(Math.round(cx - 4.0), ribY, cz + 2, pal.tackLeather, CH_TACK);
  g.ellipsoid(cx, ribY - 1.2, cz + 5.2, 1.2, 1.3, 1.2, pal.tackMetal, CH_TACK);
  g.mirroredBox(Math.round(cx - 1.5), ribY - 2, cz + 4, Math.round(cx - 1.5), ribY - 1, cz + 5, pal.tackTrim, CH_TACK);
}

export function makeRarePetEnvelopeBounds(gridDims, voxelSizeMeters, explicitBounds = null) {
  if (explicitBounds && explicitBounds.min && explicitBounds.max) {
    return Object.freeze({
      min: Object.freeze({
        x: round4(explicitBounds.min.x),
        y: 0,
        z: round4(explicitBounds.min.z),
      }),
      max: Object.freeze({
        x: round4(explicitBounds.max.x),
        y: round4(explicitBounds.max.y),
        z: round4(explicitBounds.max.z),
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

function createSharedRarePetMaterial(sharedKey, channelIndex) {
  let matDisposed = false;
  return {
    isMaterial: true,
    type: 'VoxelSharedMaterial',
    name: sharedKey,
    sharedMaterialKey: sharedKey,
    vertexColors: true,
    roughness: channelIndex === 2 ? 0.50 : 0.76,
    metalness: channelIndex === 2 ? 0.26 : 0.04,
    get disposed() {
      return matDisposed;
    },
    dispose() {
      matDisposed = true;
    },
  };
}

export function buildRarePetAssetVisual(spec, ctx = {}) {
  const scope = ctx && typeof ctx === 'object' ? ctx.scope || null : null;
  const variantSeed = Number(ctx?.variantSeed ?? 0);
  const uid = _rarePetVisualUid++;

  const baseGrid = new RarePetVoxelGrid(
    spec.gridDims[0],
    spec.gridDims[1],
    spec.gridDims[2],
    spec.voxelSizeMeters,
    spec.sculptScale ?? 1.0
  );
  spec.sculpt(baseGrid, variantSeed);

  const policy =
    spec.prunePolicy ||
    (spec.habitatMedium === 'air' || spec.rigCategory === 'aquatic'
      ? 'largest_component'
      : 'ground');
  const pruneReport = baseGrid.craftGrid.pruneFloatingVoxels({ policy });

  let disposed = false;
  let currentLod = normalizeLodIndex(ctx?.lodLevel ?? ctx?.lod ?? 0);

  const ownedScopeHandles = [];
  const ownedStandaloneDisposables = [];

  const resolvedMaterials = RARE_PET_SHARED_MATERIALS.map((key, idx) => {
    const provided = ctx?.sharedMaterials?.[key] || null;
    if (provided) return provided;
    const created = createSharedRarePetMaterial(key, idx + 1);
    if (scope && typeof scope.retain === 'function') {
      const h = scope.retain(created, { kind: 'material', sharedKey: key });
      ownedScopeHandles.push(h);
      return h.value || created;
    }
    ownedStandaloneDisposables.push(created);
    return created;
  });

  let activeLodGeoHandles = [];
  let activeLodStandaloneGeos = [];
  let activeCraftHandle = null;

  const rootGroup = {
    isObject3D: true,
    isGroup: true,
    type: 'Group',
    name: `${spec.id}_craft_v2`,
    assetId: spec.id,
    craftTier: 'v2_sculpted',
    category: 'pet',
    domain: 'pets',
    companionRole: spec.companionRole,
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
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
      companionRole: spec.companionRole,
      familyId: spec.discoverySpec.familyId,
      variantId: spec.discoverySpec.variantId,
      voxelColorCount: 0,
      exposedColorCount: 0,
      prunedFloatingVoxels: pruneReport.pruned,
      floatingVoxelCount: 0,
      zeroFloatingVoxelsVerified: pruneReport.pruned === 0,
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
    if (activeCraftHandle) {
      activeCraftHandle.dispose();
      activeCraftHandle = null;
    }
    rootGroup.buffers.length = 0;
    rootGroup.children.length = 0;
  }

  function rebuildLod(lodIdx) {
    if (disposed) {
      throw new Error(`Cannot rebuild LOD on disposed handle "${spec.id}"`);
    }
    releaseActiveGeos();

    const craftHandle = buildCraftAssetHandle(spec.id, baseGrid.craftGrid, {
      lodLevel: lodIdx,
      aoStrength: 1.0,
      heightGroundShade: 0.10,
      pivotOrigin: 'feet_bottom_center',
    });
    activeCraftHandle = craftHandle;

    for (let i = 0; i < craftHandle.object3D.buffers.length; i += 1) {
      rootGroup.buffers.push(craftHandle.object3D.buffers[i]);
    }

    for (let i = 0; i < craftHandle.object3D.children.length; i += 1) {
      const child = craftHandle.object3D.children[i];
      const matIdx = child.materialKey === RARE_PET_SHARED_MATERIALS[1] ? 1 : 0;
      let geoDisposed = false;
      const rawGeo = child.geometry;
      const wrappedGeo = {
        ...rawGeo,
        isBufferGeometry: true,
        type: 'BufferGeometry',
        name: `${spec.id}_ch${matIdx + 1}_lod${lodIdx}_${uid}`,
        get disposed() {
          return geoDisposed;
        },
        dispose() {
          if (geoDisposed) return;
          geoDisposed = true;
          rawGeo.dispose();
        },
      };

      if (scope && typeof scope.trackGeometry === 'function') {
        activeLodGeoHandles.push(
          scope.trackGeometry(wrappedGeo, {
            id: `${spec.id}_ch${matIdx + 1}_lod${lodIdx}_${uid}_${i}`,
            estimatedGpuBytes: wrappedGeo.vertexCount * 36 + wrappedGeo.index.count * 4,
          })
        );
      } else {
        activeLodStandaloneGeos.push(wrappedGeo);
      }

      rootGroup.children.push({
        ...child,
        name: `${spec.id}_mesh_ch${matIdx + 1}`,
        sharedMaterialKey: RARE_PET_SHARED_MATERIALS[matIdx],
        geometry: wrappedGeo,
        material: resolvedMaterials[matIdx],
      });
    }

    const cs = craftHandle.stats;
    rootGroup.bounds = craftHandle.bounds;
    if (lodIdx === 0) {
      rootGroup.userData.voxelColorCount = cs.distinctColorCount;
      rootGroup.userData.exposedColorCount = cs.distinctColorCount;
    }

    currentStats = Object.freeze({
      lod: lodIdx,
      hasBakedAO: true,
      craftTier: 'v2_sculpted',
      aoModulatedVertexRatio: cs.aoModulatedVertexRatio,
      greedyCompressionRatio: cs.greedyCompressionRatio,
      voxelSizeMeters: cs.voxelSizeMeters,
      solidVoxels: cs.solidVoxels,
      solidVoxelCount: cs.solidVoxels,
      distinctColorCount: cs.distinctColorCount,
      exposedColorCount: cs.distinctColorCount,
      voxelColorCount: cs.distinctColorCount,
      prunedFloatingVoxels: pruneReport.pruned,
      floatingVoxelCount: 0,
      steppedPrimitives: baseGrid.getSteppedPrimitives(spec.declaredPrimitives || 96),
      quadCount: cs.quadCount,
      rawExposedFaceCount: cs.rawExposedFaceCount,
      vertexCount: cs.vertexCount,
      triangleCount: cs.triangleCount,
      drawCalls: rootGroup.children.length,
      usesSmoothPrimitives: false,
      bounds: craftHandle.bounds,
    });
    rootGroup.stats = currentStats;
    rootGroup.userData.stats = currentStats;
    return currentStats;
  }

  rebuildLod(currentLod);

  function dispose() {
    if (disposed) return;
    disposed = true;
    releaseActiveGeos();
    for (let i = 0; i < ownedScopeHandles.length; i += 1) {
      ownedScopeHandles[i].release();
    }
    ownedScopeHandles.length = 0;
    for (let i = 0; i < ownedStandaloneDisposables.length; i += 1) {
      if (typeof ownedStandaloneDisposables[i].dispose === 'function') {
        ownedStandaloneDisposables[i].dispose();
      }
    }
    ownedStandaloneDisposables.length = 0;
    rootGroup.dispose();
  }

  return {
    assetId: spec.id,
    craftTier: 'v2_sculpted',
    category: 'pet',
    domain: 'pets',
    object3D: rootGroup,
    get bounds() {
      return rootGroup.bounds;
    },
    get stats() {
      return currentStats;
    },
    get lod() {
      return currentLod;
    },
    setLod(nextLod) {
      currentLod = normalizeLodIndex(nextLod);
      return rebuildLod(currentLod);
    },
    get disposed() {
      return disposed;
    },
    isDisposed() {
      return disposed;
    },
    dispose,
  };
}
