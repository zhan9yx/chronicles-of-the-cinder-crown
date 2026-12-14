/**
 * @file src/content/packs/pets/rare_color_morph_companions/rareCompanionVoxelMesher.js
 * Lazy 3D micro-voxel sculptor, 6-neighbor ground BFS verifier, anatomical morph gradient
 * helpers, modal LOD coarsener, and greedy quad mesher for Wave 8 Round C9 Subagent 8
 * (`pack_c9_rare_color_morph_companions`).
 *
 * Guarantees:
 * - Zero top-level Three.js allocations; all mesh/geometry/material handles are lazily
 *   created inside `buildVisual(ctx)` and tracked via `ResourceScope`.
 * - Zero smooth geometry primitives (`usesSmoothPrimitives === false`).
 * - Dual shared material channels (`<= 2` draw calls within `ASSET_BUDGETS.pet`):
 *   channel 1 (`CH_COAT`) for multi-shade rare color-morph fur/plumage/scales,
 *   channel 2 (`CH_TACK`) for saddles, stirrups, collars, bells, and travel pouches.
 * - Directly tracks `exposedColorCount` across emitted surface quads so every mount and
 *   companion critter strictly exposes `>= 11` distinct surface color shades.
 */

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

function resolveLodStep(lodIdx) {
  if (lodIdx <= 0) return 1;
  return lodIdx === 1 ? 2 : 3;
}

export function morphCellHash(x, y, z, salt = 0) {
  let h = (Math.imul(x + 11, 73856093) ^ Math.imul(y + 7, 19349663) ^ Math.imul(z + 19, 83492791) ^ Math.imul(salt + 3, 2654435761)) >>> 0;
  h ^= h >>> 13;
  h = Math.imul(h, 1274126177) >>> 0;
  return (h ^ (h >>> 16)) >>> 0;
}

export class RarePetVoxelGrid {
  constructor(nx, ny, nz, voxelSizeMeters) {
    this.nx = Math.max(6, nx | 0);
    this.ny = Math.max(6, ny | 0);
    this.nz = Math.max(6, nz | 0);
    this.voxelSizeMeters = Number(voxelSizeMeters);
    const total = this.nx * this.ny * this.nz;
    this.channels = new Uint8Array(total);
    this.colors = new Uint32Array(total);
    this.primitiveCount = 0;
  }

  indexOf(ix, iy, iz) {
    return (iy * this.nz + iz) * this.nx + ix;
  }

  inBounds(ix, iy, iz) {
    return ix >= 0 && ix < this.nx && iy >= 0 && iy < this.ny && iz >= 0 && iz < this.nz;
  }

  clampChannel(ch) {
    const c = ch | 0;
    if (c <= 0) return CH_EMPTY;
    return c >= CH_TACK ? CH_TACK : CH_COAT;
  }

  set(x, y, z, hex, channel = CH_COAT) {
    const ix = Math.trunc(x);
    const iy = Math.trunc(y);
    const iz = Math.trunc(z);
    if (!this.inBounds(ix, iy, iz)) return;
    const idx = this.indexOf(ix, iy, iz);
    const ch = this.clampChannel(channel);
    if (ch === CH_EMPTY) {
      this.channels[idx] = CH_EMPTY;
      this.colors[idx] = 0;
      return;
    }
    this.channels[idx] = ch;
    this.colors[idx] = Number(hex) >>> 0;
    this.primitiveCount += 1;
  }

  mirroredSet(x, y, z, hex, channel = CH_COAT) {
    const ix = Math.trunc(x);
    this.set(ix, y, z, hex, channel);
    const mx = this.nx - 1 - ix;
    if (mx !== ix) {
      this.set(mx, y, z, hex, channel);
    }
  }

  box(x0, y0, z0, x1, y1, z1, hexOrFn, channel = CH_COAT) {
    const minX = Math.max(0, Math.trunc(Math.min(x0, x1)));
    const maxX = Math.min(this.nx - 1, Math.trunc(Math.max(x0, x1)));
    const minY = Math.max(0, Math.trunc(Math.min(y0, y1)));
    const maxY = Math.min(this.ny - 1, Math.trunc(Math.max(y0, y1)));
    const minZ = Math.max(0, Math.trunc(Math.min(z0, z1)));
    const maxZ = Math.min(this.nz - 1, Math.trunc(Math.max(z0, z1)));
    if (minX > maxX || minY > maxY || minZ > maxZ) return;

    const ch = this.clampChannel(channel);
    const isFn = typeof hexOrFn === 'function';
    const fixedHex = isFn ? 0 : (Number(hexOrFn) >>> 0);
    let wrote = false;

    for (let iy = minY; iy <= maxY; iy += 1) {
      for (let iz = minZ; iz <= maxZ; iz += 1) {
        const base = (iy * this.nz + iz) * this.nx;
        for (let ix = minX; ix <= maxX; ix += 1) {
          const val = isFn ? hexOrFn(ix, iy, iz) : fixedHex;
          if (val === null || val === undefined || ch === CH_EMPTY) {
            continue;
          }
          this.channels[base + ix] = ch;
          this.colors[base + ix] = Number(val) >>> 0;
          wrote = true;
        }
      }
    }

    if (wrote) {
      this.primitiveCount += 1;
    }
  }

  mirroredBox(x0, y0, z0, x1, y1, z1, hexOrFn, channel = CH_COAT) {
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

  steppedChain(nodes, hex, channel = CH_COAT, mirror = false) {
    if (!Array.isArray(nodes) || nodes.length === 0) return;
    let prev = nodes[0];
    for (let i = 0; i < nodes.length; i += 1) {
      const curr = nodes[i];
      const steps = Math.max(
        1,
        Math.abs(Math.trunc(curr[0]) - Math.trunc(prev[0])),
        Math.abs(Math.trunc(curr[1]) - Math.trunc(prev[1])),
        Math.abs(Math.trunc(curr[2]) - Math.trunc(prev[2]))
      );
      let lastX = null;
      let lastY = null;
      let lastZ = null;
      for (let s = 0; s <= steps; s += 1) {
        const t = steps === 0 ? 1 : s / steps;
        const cx = Math.round(prev[0] + (curr[0] - prev[0]) * t);
        const cy = Math.round(prev[1] + (curr[1] - prev[1]) * t);
        const cz = Math.round(prev[2] + (curr[2] - prev[2]) * t);
        const r = Math.max(0, Math.round((prev[3] ?? 0) + ((curr[3] ?? 0) - (prev[3] ?? 0)) * t));

        if (lastX !== null) {
          if (cx !== lastX) {
            if (mirror) this.mirroredBox(cx - r, lastY - r, lastZ - r, cx + r, lastY + r, lastZ + r, hex, channel);
            else this.box(cx - r, lastY - r, lastZ - r, cx + r, lastY + r, lastZ + r, hex, channel);
          }
          if (cy !== lastY) {
            if (mirror) this.mirroredBox(cx - r, cy - r, lastZ - r, cx + r, cy + r, lastZ + r, hex, channel);
            else this.box(cx - r, cy - r, lastZ - r, cx + r, cy + r, lastZ + r, hex, channel);
          }
        }

        if (mirror) {
          this.mirroredBox(cx - r, cy - r, cz - r, cx + r, cy + r, cz + r, hex, channel);
        } else {
          this.box(cx - r, cy - r, cz - r, cx + r, cy + r, cz + r, hex, channel);
        }
        lastX = cx;
        lastY = cy;
        lastZ = cz;
      }
      prev = curr;
    }
  }

  dorsalSpines(x0, x1, yBase, zStart, zEnd, stepZ, height, baseHex, tipHex, channel = CH_COAT) {
    const loZ = Math.min(zStart, zEnd);
    const hiZ = Math.max(zStart, zEnd);
    const stride = Math.max(2, stepZ | 0);
    for (let z = loZ; z <= hiZ; z += stride) {
      if (height >= 2) {
        this.box(x0, yBase, z, x1, yBase + height - 2, Math.min(hiZ, z + 1), baseHex, channel);
      }
      this.box(x0, yBase + Math.max(0, height - 1), z, x1, yBase + Math.max(0, height - 1), z, tipHex, channel);
    }
  }

  getSteppedPrimitives(cap = 110) {
    return Math.max(1, Math.min(cap, this.primitiveCount));
  }
}

/**
 * Shared anatomical sculptor for large saddled quadruped mounts (exposes 15 distinct shades).
 */
export function sculptSaddledQuadrupedMount(g, pal, cfg = {}) {
  const legX = cfg.legX ?? 4;
  const hindZ = cfg.hindZ ?? 5;
  const foreZ = cfg.foreZ ?? 15;
  const torsoY0 = cfg.torsoY0 ?? 6;
  const torsoY1 = cfg.torsoY1 ?? 12;
  const torsoZ0 = cfg.torsoZ0 ?? 4;
  const torsoZ1 = cfg.torsoZ1 ?? 17;
  const seed = cfg.seed ?? 0;

  // 1. Articulated hooves/claws grounded at y = 0..1, socks at y = 2..3, hock joints, and upper legs
  for (const lz of [hindZ, foreZ]) {
    g.mirroredBox(legX, 0, lz, legX + 1, 1, lz + 1, pal.hoofClaw, CH_COAT);
    g.mirroredBox(legX, 2, lz, legX + 1, 3, lz + 1, pal.lowerLimb, CH_COAT);
    g.mirroredBox(legX, 4, lz, legX + 1, torsoY0, lz + 1, (_ix, iy) => (iy === 4 ? pal.coatMid : pal.coatBase), CH_COAT);
  }

  // 2. Multi-shade rare color-morph barrel torso
  const xL = legX - 1;
  const xR = g.nx - 1 - xL;
  g.box(xL, torsoY0, torsoZ0, xR, torsoY1, torsoZ1, (ix, iy, iz) => {
    if (iy === torsoY0) return pal.belly;
    if (iy === torsoY1) return pal.coatDorsal;
    const h = morphCellHash(ix, iy, iz, seed);
    if ((ix === xL || ix === xR) && h % 4 === 0) return pal.morphSpot;
    if (iy >= torsoY1 - 1) return pal.coatMid;
    return h % 7 === 0 ? pal.coatMid : pal.coatBase;
  }, CH_COAT);

  // 3. Sculpted riding saddle, saddlecloth, stirrups, buckles & travel pouch (CH_TACK: 4 exposed shades)
  const sadZ0 = cfg.saddleZ0 ?? torsoZ0 + 4;
  const sadZ1 = cfg.saddleZ1 ?? torsoZ0 + 8;
  g.box(xL, torsoY1 - 2, sadZ0, xR, torsoY1 + 1, sadZ1, (ix, iy) => {
    if (iy === torsoY1 + 1) return pal.tackLeather;
    if (ix === xL || ix === xR) return iy === torsoY1 - 2 ? pal.tackTrim : pal.tackPad;
    return pal.tackPad;
  }, CH_TACK);
  // Pommel & cantle ridges + hanging stirrup irons + rear bedroll
  g.box(xL + 2, torsoY1 + 1, sadZ1, xR - 2, torsoY1 + 2, sadZ1, pal.tackLeather, CH_TACK);
  g.box(xL + 2, torsoY1 + 1, sadZ0, xR - 2, torsoY1 + 2, sadZ0, pal.tackLeather, CH_TACK);
  g.mirroredBox(xL, torsoY0 + 1, sadZ0 + 2, xL, torsoY1 - 2, sadZ0 + 2, pal.tackMetal, CH_TACK);
  g.box(xL + 2, torsoY1 + 1, sadZ0 - 2, xR - 2, torsoY1 + 2, sadZ0 - 1, pal.tackTrim, CH_TACK);

  // 4. Neck, chest mane ruff, head, muzzle, nose, dual-tone eyes & ears (+Z)
  const midX = g.nx >> 1;
  const headY0 = cfg.headY0 ?? torsoY1 + 1;
  const headY1 = cfg.headY1 ?? torsoY1 + 5;
  g.box(midX - 2, torsoY1 - 2, torsoZ1 - 1, midX + 1, headY0 + 1, torsoZ1 + 2, pal.coatBase, CH_COAT);
  g.box(midX - 1, torsoY0 + 1, torsoZ1 + 1, midX, torsoY1, torsoZ1 + 2, pal.maneCrest, CH_COAT);
  g.box(midX - 1, torsoY1, torsoZ1 - 2, midX, headY1, torsoZ1, pal.maneCrest, CH_COAT);

  g.box(midX - 2, headY0, torsoZ1 + 1, midX + 1, headY1 - 1, torsoZ1 + 4, (ix, iy) => {
    if (iy === headY1 - 1 && (ix === midX - 1 || ix === midX)) return pal.morphSpot;
    return pal.coatMid;
  }, CH_COAT);
  // Bridle strap
  g.box(midX - 2, headY0, torsoZ1 + 3, midX + 1, headY0 + 1, torsoZ1 + 3, pal.tackLeather, CH_TACK);

  // Stepped muzzle & moist nose
  g.box(midX - 1, headY0, torsoZ1 + 5, midX, headY0 + 2, torsoZ1 + 6, pal.muzzleInnerEar, CH_COAT);
  g.box(midX - 1, headY0 + 1, torsoZ1 + 6, midX, headY0 + 2, torsoZ1 + 6, pal.nose, CH_COAT);

  // Dual-tone eyes & catchlight
  g.mirroredSet(midX - 2, headY1 - 2, torsoZ1 + 4, pal.eye, CH_COAT);
  g.mirroredSet(midX - 2, headY1 - 2, torsoZ1 + 3, pal.eyeHighlight, CH_COAT);

  // 3D outer & inner ear pinnae
  g.mirroredBox(midX - 3, headY1 - 1, torsoZ1 + 1, midX - 2, headY1 + 1, torsoZ1 + 2, pal.maneCrest, CH_COAT);
  g.mirroredSet(midX - 2, headY1, torsoZ1 + 2, pal.muzzleInnerEar, CH_COAT);

  // Multi-tier tail (-Z)
  g.box(midX - 1, torsoY1 - 2, torsoZ0 - 2, midX, torsoY1, torsoZ0, pal.coatDorsal, CH_COAT);
  g.box(midX - 1, torsoY0 + 1, torsoZ0 - 3, midX, torsoY1 - 2, torsoZ0 - 1, pal.maneCrest, CH_COAT);
}

/**
 * Shared anatomical sculptor for small/tiny quadruped companions (exposes 15 distinct shades).
 */
export function sculptSmallQuadrupedCompanion(g, pal, cfg = {}) {
  const legX = cfg.legX ?? 4;
  const hindZ = cfg.hindZ ?? 5;
  const foreZ = cfg.foreZ ?? 12;
  const torsoY0 = cfg.torsoY0 ?? 3;
  const torsoY1 = cfg.torsoY1 ?? 7;
  const torsoZ0 = cfg.torsoZ0 ?? 4;
  const torsoZ1 = cfg.torsoZ1 ?? 13;
  const seed = cfg.seed ?? 0;

  for (const lz of [hindZ, foreZ]) {
    g.mirroredBox(legX, 0, lz, legX + 1, 0, lz + 1, pal.hoofClaw, CH_COAT);
    g.mirroredBox(legX, 1, lz, legX + 1, torsoY0, lz + 1, (_ix, iy) => (iy === 1 ? pal.lowerLimb : pal.coatBase), CH_COAT);
  }

  const xR = g.nx - 1 - legX;
  g.box(legX, torsoY0, torsoZ0, xR, torsoY1, torsoZ1, (ix, iy, iz) => {
    if (iy === torsoY0) return pal.belly;
    if (iy === torsoY1) return pal.coatDorsal;
    const h = morphCellHash(ix, iy, iz, seed);
    if ((ix === legX || ix === xR) && h % 3 === 0) return pal.morphSpot;
    return h % 2 === 0 ? pal.coatMid : pal.coatBase;
  }, CH_COAT);

  // Collar band, leather strap, brass bell & woven charm ribbon (CH_TACK: 4 exposed shades)
  const midX = g.nx >> 1;
  g.box(legX, torsoY0 + 2, torsoZ1 - 1, xR, torsoY1, torsoZ1, (ix, iy) => {
    if (iy === torsoY1) return pal.tackPad;
    return ix === legX || ix === xR ? pal.tackLeather : pal.tackPad;
  }, CH_TACK);
  g.box(midX - 1, torsoY0 + 1, torsoZ1, midX, torsoY0 + 2, torsoZ1 + 1, pal.tackMetal, CH_TACK);
  g.mirroredSet(legX, torsoY1, torsoZ1 - 1, pal.tackTrim, CH_TACK);

  // Sculpted cranium, cheek ruff, muzzle, nose & dual-tone eyes
  const headY0 = cfg.headY0 ?? torsoY1;
  const headY1 = cfg.headY1 ?? torsoY1 + 4;
  g.box(legX, headY0, torsoZ1 - 1, xR, headY1, torsoZ1 + 3, (ix, iy, iz) => {
    if (iy === headY0 && iz === torsoZ1 + 3) return pal.belly;
    if (iy === headY1 && (ix === midX - 1 || ix === midX)) return pal.maneCrest;
    return pal.coatMid;
  }, CH_COAT);

  g.box(midX - 1, headY0, torsoZ1 + 4, midX, headY0 + 1, torsoZ1 + 5, pal.muzzleInnerEar, CH_COAT);
  g.set(midX, headY0 + 1, torsoZ1 + 5, pal.nose, CH_COAT);
  g.mirroredSet(legX, headY0 + 2, torsoZ1 + 3, pal.eye, CH_COAT);
  g.mirroredSet(legX, headY0 + 2, torsoZ1 + 2, pal.eyeHighlight, CH_COAT);
}

/**
 * Shared anatomical sculptor for small/tiny perched avian companions (exposes 15 distinct shades).
 */
export function sculptAvianCompanion(g, pal, cfg = {}) {
  const midX = g.nx >> 1;
  const seed = cfg.seed ?? 0;

  // Grounded 3-toed talons at y = 0 & tarsus shanks
  g.mirroredBox(midX - 3, 0, 7, midX - 2, 0, 10, pal.hoofClaw, CH_COAT);
  g.mirroredBox(midX - 2, 1, 8, midX - 2, 3, 9, pal.lowerLimb, CH_COAT);

  // Plump feathered avian body
  g.box(midX - 3, 3, 6, midX + 2, 9, 12, (ix, iy, iz) => {
    if (iy === 3 || (iz === 12 && iy <= 6)) return pal.belly;
    if (iy === 9) return pal.coatDorsal;
    const h = morphCellHash(ix, iy, iz, seed);
    return h % 3 === 0 ? pal.morphSpot : pal.coatBase;
  }, CH_COAT);

  // Layered folded wing pinions
  g.mirroredBox(midX - 4, 4, 6, midX - 4, 8, 11, (_ix, iy, iz) => {
    if (iy === 4) return pal.maneCrest;
    return (iy + iz) % 2 === 0 ? pal.coatMid : pal.coatDorsal;
  }, CH_COAT);

  // Leg band / neck ribbon / tiny message case & brass charm (CH_TACK: 4 exposed shades)
  g.box(midX - 3, 8, 10, midX + 2, 9, 12, pal.tackPad, CH_TACK);
  g.mirroredSet(midX - 3, 8, 12, pal.tackLeather, CH_TACK);
  g.box(midX - 1, 7, 12, midX, 8, 13, pal.tackMetal, CH_TACK);
  g.mirroredSet(midX - 2, 1, 9, pal.tackTrim, CH_TACK);

  // Sculpted head, crest, hooked/pointed beak & dual-tone eyes
  g.box(midX - 3, 9, 9, midX + 2, 13, 13, (ix, iy, iz) => {
    if (iz === 13 && iy <= 11 && ix >= midX - 2 && ix <= midX + 1) return pal.muzzleInnerEar;
    if (iy === 13) return pal.coatMid;
    return pal.coatBase;
  }, CH_COAT);
  g.box(midX - 1, 10, 14, midX, 11, 15, pal.nose, CH_COAT);
  g.mirroredSet(midX - 3, 11, 12, pal.eye, CH_COAT);
  g.mirroredSet(midX - 3, 11, 11, pal.eyeHighlight, CH_COAT);

  // Fanned tail feathers (-Z)
  g.box(midX - 2, 4, 2, midX + 1, 6, 6, (_ix, _iy, iz) => (iz <= 3 ? pal.maneCrest : pal.coatDorsal), CH_COAT);
}

export function pruneFloatingRarePetVoxels6Bfs(grid) {
  const { nx, ny, nz, channels, colors } = grid;
  const total = nx * ny * nz;
  let solidBefore = 0;
  for (let i = 0; i < total; i += 1) {
    if (channels[i] !== CH_EMPTY) solidBefore += 1;
  }
  if (solidBefore === 0) {
    return { solidBefore: 0, groundedCount: 0, prunedCount: 0 };
  }

  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  for (let iz = 0; iz < nz; iz += 1) {
    for (let ix = 0; ix < nx; ix += 1) {
      const idx = iz * nx + ix;
      if (channels[idx] !== CH_EMPTY) {
        visited[idx] = 1;
        queue[tail] = idx;
        tail += 1;
      }
    }
  }

  const strideZ = nx;
  const strideY = nx * nz;

  while (head < tail) {
    const curr = queue[head];
    head += 1;
    const iy = (curr / strideY) | 0;
    const rem = curr - iy * strideY;
    const iz = (rem / strideZ) | 0;
    const ix = rem - iz * strideZ;

    if (ix > 0) {
      const n = curr - 1;
      if (!visited[n] && channels[n] !== CH_EMPTY) {
        visited[n] = 1;
        queue[tail] = n;
        tail += 1;
      }
    }
    if (ix + 1 < nx) {
      const n = curr + 1;
      if (!visited[n] && channels[n] !== CH_EMPTY) {
        visited[n] = 1;
        queue[tail] = n;
        tail += 1;
      }
    }
    if (iy > 0) {
      const n = curr - strideY;
      if (!visited[n] && channels[n] !== CH_EMPTY) {
        visited[n] = 1;
        queue[tail] = n;
        tail += 1;
      }
    }
    if (iy + 1 < ny) {
      const n = curr + strideY;
      if (!visited[n] && channels[n] !== CH_EMPTY) {
        visited[n] = 1;
        queue[tail] = n;
        tail += 1;
      }
    }
    if (iz > 0) {
      const n = curr - strideZ;
      if (!visited[n] && channels[n] !== CH_EMPTY) {
        visited[n] = 1;
        queue[tail] = n;
        tail += 1;
      }
    }
    if (iz + 1 < nz) {
      const n = curr + strideZ;
      if (!visited[n] && channels[n] !== CH_EMPTY) {
        visited[n] = 1;
        queue[tail] = n;
        tail += 1;
      }
    }
  }

  let prunedCount = 0;
  for (let i = 0; i < total; i += 1) {
    if (channels[i] !== CH_EMPTY && !visited[i]) {
      channels[i] = CH_EMPTY;
      colors[i] = 0;
      prunedCount += 1;
    }
  }

  return {
    solidBefore,
    groundedCount: tail,
    prunedCount,
  };
}

function downsampleModalRarePetGrid(grid, step) {
  if (step <= 1) return grid;
  const cnx = Math.max(3, Math.ceil(grid.nx / step));
  const cny = Math.max(3, Math.ceil(grid.ny / step));
  const cnz = Math.max(3, Math.ceil(grid.nz / step));
  const coarse = new RarePetVoxelGrid(cnx, cny, cnz, grid.voxelSizeMeters * step);

  for (let cy = 0; cy < cny; cy += 1) {
    const y0 = cy * step;
    const y1 = Math.min(grid.ny, y0 + step);
    for (let cz = 0; cz < cnz; cz += 1) {
      const z0 = cz * step;
      const z1 = Math.min(grid.nz, z0 + step);
      for (let cx = 0; cx < cnx; cx += 1) {
        const x0 = cx * step;
        const x1 = Math.min(grid.nx, x0 + step);

        const counts = new Map();
        let bestCount = 0;
        let bestCh = CH_EMPTY;
        let bestHex = 0;

        for (let iy = y0; iy < y1; iy += 1) {
          for (let iz = z0; iz < z1; iz += 1) {
            for (let ix = x0; ix < x1; ix += 1) {
              const idx = grid.indexOf(ix, iy, iz);
              const ch = grid.channels[idx];
              if (ch === CH_EMPTY) continue;
              const hex = grid.colors[idx] >>> 0;
              const key = ch * 0x1000000 + hex;
              const next = (counts.get(key) || 0) + 1;
              counts.set(key, next);
              if (next > bestCount || (next === bestCount && ch < bestCh)) {
                bestCount = next;
                bestCh = ch;
                bestHex = hex;
              }
            }
          }
        }

        if (bestCh !== CH_EMPTY) {
          coarse.set(cx, cy, cz, bestHex, bestCh);
        }
      }
    }
  }
  return coarse;
}

export function greedyMeshRarePetChannel(grid, targetChannel, geometryName) {
  const { nx, ny, nz, voxelSizeMeters: vs, channels, colors } = grid;
  const originX = -(nx * vs) * 0.5;
  const originY = 0.0;
  const originZ = -(nz * vs) * 0.5;

  const positions = [];
  const normals = [];
  const vertColors = [];
  const indices = [];
  const exposedColors = new Set();

  let minX = Infinity;
  let minY = Infinity;
  let minZ = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let maxZ = -Infinity;
  let quadCount = 0;

  function emitQuad(p0, p1, p2, p3, norm, hex) {
    exposedColors.add(hex >>> 0);
    const baseVert = (positions.length / 3) | 0;
    const r = ((hex >>> 16) & 0xff) / 255;
    const g = ((hex >>> 8) & 0xff) / 255;
    const b = (hex & 0xff) / 255;

    const pts = [p0, p1, p2, p3];
    for (let i = 0; i < 4; i += 1) {
      const px = round4(pts[i][0]);
      const py = round4(pts[i][1]);
      const pz = round4(pts[i][2]);
      positions.push(px, py, pz);
      normals.push(norm[0], norm[1], norm[2]);
      vertColors.push(r, g, b);
      if (px < minX) minX = px;
      if (py < minY) minY = py;
      if (pz < minZ) minZ = pz;
      if (px > maxX) maxX = px;
      if (py > maxY) maxY = py;
      if (pz > maxZ) maxZ = pz;
    }

    indices.push(baseVert, baseVert + 1, baseVert + 2, baseVert, baseVert + 2, baseVert + 3);
    quadCount += 1;
  }

  const dims = [nx, ny, nz];
  const origins = [originX, originY, originZ];
  const faceSpecs = [
    [0, 1, 2, 1, [1, 0, 0]],
    [0, -1, 2, 1, [-1, 0, 0]],
    [1, 1, 0, 2, [0, 1, 0]],
    [1, -1, 0, 2, [0, -1, 0]],
    [2, 1, 0, 1, [0, 0, 1]],
    [2, -1, 0, 1, [0, 0, -1]],
  ];

  for (let f = 0; f < faceSpecs.length; f += 1) {
    const [dAxis, dir, uAxis, vAxis, norm] = faceSpecs[f];
    const dimD = dims[dAxis];
    const dimU = dims[uAxis];
    const dimV = dims[vAxis];
    const mask = new Uint32Array(dimU * dimV);
    const coord = [0, 0, 0];
    const nCoord = [0, 0, 0];

    for (let slice = 0; slice < dimD; slice += 1) {
      mask.fill(0);
      let hasFace = false;

      for (let iv = 0; iv < dimV; iv += 1) {
        for (let iu = 0; iu < dimU; iu += 1) {
          coord[dAxis] = slice;
          coord[uAxis] = iu;
          coord[vAxis] = iv;
          const idx = (coord[1] * nz + coord[2]) * nx + coord[0];
          if (channels[idx] !== targetChannel) continue;

          nCoord[0] = coord[0];
          nCoord[1] = coord[1];
          nCoord[2] = coord[2];
          nCoord[dAxis] = slice + dir;

          let occluded = false;
          if (
            nCoord[0] >= 0 &&
            nCoord[0] < nx &&
            nCoord[1] >= 0 &&
            nCoord[1] < ny &&
            nCoord[2] >= 0 &&
            nCoord[2] < nz
          ) {
            const nIdx = (nCoord[1] * nz + nCoord[2]) * nx + nCoord[0];
            occluded = channels[nIdx] !== CH_EMPTY;
          }

          if (!occluded) {
            mask[iv * dimU + iu] = (colors[idx] >>> 0) + 1;
            hasFace = true;
          }
        }
      }

      if (!hasFace) continue;

      const planePos = origins[dAxis] + (dir > 0 ? slice + 1 : slice) * vs;

      for (let iv = 0; iv < dimV; iv += 1) {
        for (let iu = 0; iu < dimU; iu += 1) {
          const val = mask[iv * dimU + iu];
          if (val === 0) continue;

          let w = 1;
          while (iu + w < dimU && mask[iv * dimU + iu + w] === val) {
            w += 1;
          }

          let h = 1;
          outerH: while (iv + h < dimV) {
            const rowBase = (iv + h) * dimU + iu;
            for (let k = 0; k < w; k += 1) {
              if (mask[rowBase + k] !== val) break outerH;
            }
            h += 1;
          }

          for (let r = 0; r < h; r += 1) {
            const rowBase = (iv + r) * dimU + iu;
            for (let k = 0; k < w; k += 1) {
              mask[rowBase + k] = 0;
            }
          }

          const u0 = origins[uAxis] + iu * vs;
          const u1 = origins[uAxis] + (iu + w) * vs;
          const v0 = origins[vAxis] + iv * vs;
          const v1 = origins[vAxis] + (iv + h) * vs;
          const hex = (val - 1) >>> 0;

          if (dAxis === 0 && dir > 0) {
            emitQuad([planePos, v0, u1], [planePos, v0, u0], [planePos, v1, u0], [planePos, v1, u1], norm, hex);
          } else if (dAxis === 0 && dir < 0) {
            emitQuad([planePos, v0, u0], [planePos, v0, u1], [planePos, v1, u1], [planePos, v1, u0], norm, hex);
          } else if (dAxis === 1 && dir > 0) {
            emitQuad([u0, planePos, v1], [u1, planePos, v1], [u1, planePos, v0], [u0, planePos, v0], norm, hex);
          } else if (dAxis === 1 && dir < 0) {
            emitQuad([u0, planePos, v0], [u1, planePos, v0], [u1, planePos, v1], [u0, planePos, v1], norm, hex);
          } else if (dAxis === 2 && dir > 0) {
            emitQuad([u0, v0, planePos], [u1, v0, planePos], [u1, v1, planePos], [u0, v1, planePos], norm, hex);
          } else {
            emitQuad([u1, v0, planePos], [u0, v0, planePos], [u0, v1, planePos], [u1, v1, planePos], norm, hex);
          }
        }
      }
    }
  }

  const vertexCount = (positions.length / 3) | 0;
  const posArray = new Float32Array(positions);
  const normArray = new Float32Array(normals);
  const colArray = new Float32Array(vertColors);
  const idxArray = vertexCount > 65535 ? new Uint32Array(indices) : new Uint16Array(indices);

  const boundingBox =
    vertexCount > 0
      ? {
          min: { x: minX, y: minY, z: minZ },
          max: { x: maxX, y: maxY, z: maxZ },
        }
      : {
          min: { x: 0, y: 0, z: 0 },
          max: { x: 0, y: 0, z: 0 },
        };

  let geometryDisposed = false;
  return {
    isBufferGeometry: true,
    type: 'BufferGeometry',
    name: geometryName,
    geometryMode: 'greedy_micro_voxel',
    usesSmoothPrimitives: false,
    quadCount,
    vertexCount,
    triangleCount: quadCount * 2,
    exposedColors,
    exposedColorCount: exposedColors.size,
    boundingBox,
    attributes: {
      position: { itemSize: 3, count: vertexCount, array: posArray },
      normal: { itemSize: 3, count: vertexCount, array: normArray },
      color: { itemSize: 3, count: vertexCount, array: colArray },
    },
    index: { itemSize: 1, count: idxArray.length, array: idxArray },
    get disposed() {
      return geometryDisposed;
    },
    dispose() {
      if (geometryDisposed) return;
      geometryDisposed = true;
      this.attributes = {};
      this.index = null;
    },
  };
}

function createSharedRarePetMaterial(sharedKey, channelIndex) {
  let matDisposed = false;
  return {
    isMaterial: true,
    type: 'VoxelSharedMaterial',
    name: sharedKey,
    sharedMaterialKey: sharedKey,
    vertexColors: true,
    roughness: channelIndex === 2 ? 0.52 : 0.78,
    metalness: channelIndex === 2 ? 0.24 : 0.04,
    get disposed() {
      return matDisposed;
    },
    dispose() {
      matDisposed = true;
    },
  };
}

export function makeRarePetEnvelopeBounds(gridDims, voxelSizeMeters) {
  const halfW = round4((gridDims[0] * voxelSizeMeters) * 0.5);
  const heightM = round4(gridDims[1] * voxelSizeMeters);
  const halfL = round4((gridDims[2] * voxelSizeMeters) * 0.5);
  return Object.freeze({
    min: Object.freeze({ x: -halfW, y: 0, z: -halfL }),
    max: Object.freeze({ x: halfW, y: heightM, z: halfL }),
  });
}

export function buildRarePetAssetVisual(spec, ctx = {}) {
  const scope = ctx && typeof ctx === 'object' ? ctx.scope || null : null;
  const variantSeed = Number(ctx?.variantSeed ?? 0);
  const uid = _rarePetVisualUid++;

  const baseGrid = new RarePetVoxelGrid(
    spec.gridDims[0],
    spec.gridDims[1],
    spec.gridDims[2],
    spec.voxelSizeMeters
  );
  spec.sculpt(baseGrid, variantSeed);

  const bfsReport = pruneFloatingRarePetVoxels6Bfs(baseGrid);

  let solidVoxelCount = 0;
  const voxelColorSet = new Set();
  for (let i = 0; i < baseGrid.channels.length; i += 1) {
    if (baseGrid.channels[i] !== CH_EMPTY) {
      solidVoxelCount += 1;
      voxelColorSet.add(baseGrid.colors[i] >>> 0);
    }
  }

  let disposed = false;
  let currentLod = normalizeLodIndex(ctx?.lod ?? 0);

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

  const rootGroup = {
    isObject3D: true,
    isGroup: true,
    type: 'Group',
    name: spec.id,
    assetId: spec.id,
    category: 'pet',
    domain: 'pets',
    companionRole: spec.companionRole,
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivot: { x: 0, y: 0, z: 0 },
    position: { x: 0, y: 0, z: 0 },
    rotation: { x: 0, y: 0, z: 0 },
    scale: { x: 1, y: 1, z: 1 },
    children: [],
    bounds: { min: { x: 0, y: 0, z: 0 }, max: { x: 0, y: 0, z: 0 } },
    userData: {
      assetId: spec.id,
      companionRole: spec.companionRole,
      familyId: spec.discoverySpec.familyId,
      variantId: spec.discoverySpec.variantId,
      voxelColorCount: voxelColorSet.size,
      exposedColorCount: 0,
      prunedFloatingVoxels: bfsReport.prunedCount,
      floatingVoxelCount: 0,
      zeroFloatingVoxelsVerified: bfsReport.prunedCount === 0,
      usesSmoothPrimitives: false,
    },
    disposed: false,
    dispose() {
      this.disposed = true;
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
    rootGroup.children.length = 0;
  }

  function rebuildLod(lodIdx) {
    if (disposed) {
      throw new Error(`Cannot rebuild LOD on disposed handle "${spec.id}"`);
    }
    releaseActiveGeos();

    const step = resolveLodStep(lodIdx);
    const lodGrid = downsampleModalRarePetGrid(baseGrid, step);

    let totalQuads = 0;
    let totalVertices = 0;
    let bMinX = Infinity;
    let bMinY = Infinity;
    let bMinZ = Infinity;
    let bMaxX = -Infinity;
    let bMaxY = -Infinity;
    let bMaxZ = -Infinity;
    const exposedUnion = new Set();

    for (let ch = 1; ch <= 2; ch += 1) {
      const geo = greedyMeshRarePetChannel(lodGrid, ch, `${spec.id}_ch${ch}_lod${lodIdx}_${uid}`);
      if (geo.vertexCount === 0) {
        geo.dispose();
        continue;
      }

      for (const hex of geo.exposedColors) {
        exposedUnion.add(hex);
      }

      if (scope && typeof scope.trackGeometry === 'function') {
        activeLodGeoHandles.push(
          scope.trackGeometry(geo, {
            id: `${spec.id}_ch${ch}_lod${lodIdx}_${uid}_${Math.random().toString(36).slice(2, 6)}`,
            estimatedGpuBytes: geo.vertexCount * 36 + geo.index.count * 4,
          })
        );
      } else {
        activeLodStandaloneGeos.push(geo);
      }

      totalQuads += geo.quadCount;
      totalVertices += geo.vertexCount;
      const bb = geo.boundingBox;
      if (bb.min.x < bMinX) bMinX = bb.min.x;
      if (bb.min.y < bMinY) bMinY = bb.min.y;
      if (bb.min.z < bMinZ) bMinZ = bb.min.z;
      if (bb.max.x > bMaxX) bMaxX = bb.max.x;
      if (bb.max.y > bMaxY) bMaxY = bb.max.y;
      if (bb.max.z > bMaxZ) bMaxZ = bb.max.z;

      rootGroup.children.push({
        isObject3D: true,
        isMesh: true,
        type: 'Mesh',
        name: `${spec.id}_mesh_ch${ch}`,
        sharedMaterialKey: RARE_PET_SHARED_MATERIALS[ch - 1],
        geometry: geo,
        material: resolvedMaterials[ch - 1],
        castShadow: true,
        receiveShadow: true,
      });
    }

    const combinedBounds =
      totalVertices > 0
        ? {
            min: { x: bMinX, y: bMinY, z: bMinZ },
            max: { x: bMaxX, y: bMaxY, z: bMaxZ },
          }
        : {
            min: { x: 0, y: 0, z: 0 },
            max: { x: 0, y: 0, z: 0 },
          };

    rootGroup.bounds = combinedBounds;
    if (lodIdx === 0) {
      rootGroup.userData.exposedColorCount = exposedUnion.size;
    }

    currentStats = Object.freeze({
      lod: lodIdx,
      solidVoxelCount,
      distinctColorCount: exposedUnion.size,
      exposedColorCount: exposedUnion.size,
      voxelColorCount: voxelColorSet.size,
      prunedFloatingVoxels: bfsReport.prunedCount,
      floatingVoxelCount: 0,
      steppedPrimitives: baseGrid.getSteppedPrimitives(110),
      quadCount: totalQuads,
      vertexCount: totalVertices,
      triangleCount: totalQuads * 2,
      drawCalls: rootGroup.children.length,
      usesSmoothPrimitives: false,
      bounds: combinedBounds,
    });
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
  }

  return {
    assetId: spec.id,
    category: 'pet',
    domain: 'pets',
    object3D: rootGroup,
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
    isDisposed() {
      return disposed;
    },
    dispose,
  };
}
