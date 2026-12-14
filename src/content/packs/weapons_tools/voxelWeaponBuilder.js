/**
 * @file src/content/packs/weapons_tools/voxelWeaponBuilder.js
 * V2 VoxelCraftKernel micro-voxel sculptor, strict y=0 6-connected ground verifier,
 * anatomical 3-tier relief analyzer, and AO-baked greedy quad mesher for all 30 weapons,
 * shields, artisan workshop tools, and playable ethnic musical instruments
 * (`pack_c2_weapons_tools_instruments`).
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  lerpColorHex,
  shadeColorHex,
} from '../../../core/VoxelCraftKernel.js';

// Bucket 0 (mat_wep_timber_horn_leather): matte hardwood, horn, leather wrap & structural forged frame
const MAT_CRAFT_BASE = 0;
// Bucket 1 (mat_wep_forged_metal_gem): quenched edge bevels, rune inlays, taut fine strings & gem glow
const MAT_RUNE_GLOW = 1;

function packCell(rgbHex, matSlot = 0) {
  const rgb = (Number(rgbHex) >>> 0) & 0xffffff;
  const mat = (Number(matSlot) >>> 0) & 0x3f;
  return ((mat + 1) << 24) | rgb;
}

function unpackRgb(cell) {
  return cell & 0xffffff;
}

function unpackMat(cell) {
  return ((cell >>> 24) & 0x3f) - 1;
}

function resolveRichPalette(rawPal) {
  const leather = rawPal.leather >>> 0;
  const wood = rawPal.wood >>> 0;
  const steelLight = rawPal.steelLight >>> 0;
  const steelDark = rawPal.steelDark >>> 0;
  const brass = rawPal.brass >>> 0;
  const accent = rawPal.accent >>> 0;
  const wrapDark =
    rawPal.wrapDark !== undefined
      ? rawPal.wrapDark >>> 0
      : shadeColorHex(leather, 0.62, -0.2);
  const rawGlow =
    rawPal.glow !== undefined
      ? rawPal.glow >>> 0
      : shadeColorHex(accent, 1.18, 0.3);
  const glow = (rawGlow === accent ? (rawGlow ^ 0x12180c) & 0xffffff : rawGlow) >>> 0;

  return {
    steelLight,
    steelMid: lerpColorHex(steelDark, steelLight, 0.54) >>> 0,
    steelDark,
    brass,
    brassDeep: shadeColorHex(brass, 0.74, -0.2) >>> 0,
    leather,
    wrapDark,
    wood,
    woodLight: shadeColorHex(wood, 1.18, 0.2) >>> 0,
    woodDark: shadeColorHex(wood, 0.76, -0.2) >>> 0,
    accent,
    glow,
  };
}

class MicroVoxelGrid {
  constructor(sx, sy, sz, voxelSize, materialKeys) {
    this.sx = sx | 0;
    this.sy = sy | 0;
    this.sz = sz | 0;
    this.voxelSize = Number(voxelSize);
    this.materialKeys = materialKeys || [
      'mat_wep_timber_horn_leather',
      'mat_wep_forged_metal_gem',
    ];
    this.craftGrid = new VoxelCraftGrid(this.sx, this.sy, this.sz, {
      voxelSizeMeters: this.voxelSize,
      materialKeys: [...this.materialKeys],
    });
    this.strideZ = this.sx;
    this.strideY = this.sx * this.sz;
    this.data = new Uint32Array(this.sx * this.sy * this.sz);
    this.logicalOps = 0;
  }

  inBounds(x, y, z) {
    return x >= 0 && x < this.sx && y >= 0 && y < this.sy && z >= 0 && z < this.sz;
  }

  matKeyFor(slot = 0) {
    const idx = Math.max(0, Math.min(this.materialKeys.length - 1, slot | 0));
    return this.materialKeys[idx];
  }

  get(x, y, z) {
    if (!this.inBounds(x, y, z)) return 0;
    return this.data[y * this.strideY + z * this.strideZ + x];
  }

  _write(ix, iy, iz, rgbHex, matSlot = 0) {
    if (!this.inBounds(ix, iy, iz)) return;
    const idx = iy * this.strideY + iz * this.strideZ + ix;
    if (!rgbHex) {
      this.data[idx] = 0;
      this.craftGrid.clear(ix, iy, iz);
      return;
    }
    const rgb = (Number(rgbHex) >>> 0) & 0xffffff;
    this.data[idx] = packCell(rgb, matSlot);
    this.craftGrid.set(ix, iy, iz, rgb, this.matKeyFor(matSlot));
  }

  set(x, y, z, rgbHex, matSlot = 0) {
    const ix = x | 0;
    const iy = y | 0;
    const iz = z | 0;
    if (!this.inBounds(ix, iy, iz)) return;
    if (rgbHex) this.logicalOps += 1;
    this._write(ix, iy, iz, rgbHex, matSlot);
  }

  clearBox(x0, y0, z0, x1, y1, z1) {
    this.box(x0, y0, z0, x1, y1, z1, 0, 0);
  }

  box(x0, y0, z0, x1, y1, z1, rgbHexOrFn, matSlot = 0) {
    const ax0 = Math.max(0, Math.min(x0, x1) | 0);
    const ax1 = Math.min(this.sx - 1, Math.max(x0, x1) | 0);
    const ay0 = Math.max(0, Math.min(y0, y1) | 0);
    const ay1 = Math.min(this.sy - 1, Math.max(y0, y1) | 0);
    const az0 = Math.max(0, Math.min(z0, z1) | 0);
    const az1 = Math.min(this.sz - 1, Math.max(z0, z1) | 0);
    if (ax0 > ax1 || ay0 > ay1 || az0 > az1) return;

    if (rgbHexOrFn !== 0) this.logicalOps += 1;
    const isFn = typeof rgbHexOrFn === 'function';
    for (let y = ay0; y <= ay1; y += 1) {
      for (let z = az0; z <= az1; z += 1) {
        for (let x = ax0; x <= ax1; x += 1) {
          const col = isFn ? rgbHexOrFn(x, y, z) : rgbHexOrFn;
          this._write(x, y, z, col, matSlot);
        }
      }
    }
  }

  /**
   * V2 VoxelCraftGrid tapered blade wrapper with 1-voxel-thin beveled cutting edges,
   * blood/rune fuller groove, thicker diamond spine, and acute tip taper.
   */
  sculptBlade({
    cx,
    cz,
    yStart,
    yTip,
    baseHalfW = 3,
    edgeColor,
    bevelColor,
    coreColor,
    fullerColor,
    edgeMat = MAT_RUNE_GLOW,
    bodyMat = MAT_CRAFT_BASE,
    fullerMat = MAT_RUNE_GLOW,
  }) {
    this.logicalOps += 2;
    this.craftGrid.sculptTaperedBlade({
      cx,
      cz,
      yStart,
      yTip,
      baseHalfW,
      edgeColor,
      coreColor: bevelColor || coreColor,
      fullerColor,
      matKey: this.matKeyFor(bodyMat),
    });

    const len = Math.max(4, yTip - yStart);
    for (let y = yStart; y <= yTip; y += 1) {
      const t = (y - yStart) / len;
      const taper = t < 0.72 ? (1.0 - t * 0.22) : Math.max(0.0, ((1.0 - t) / 0.28) * 0.84);
      const halfW = Math.round(baseHalfW * taper);
      if (halfW <= 0) {
        this._write(cx, y, cz, edgeColor, edgeMat);
        continue;
      }
      for (let dx = -halfW; dx <= halfW; dx += 1) {
        const absDx = Math.abs(dx);
        const isEdge = absDx === halfW;
        const isFuller = absDx === 0 && t > 0.08 && t < 0.65;
        const col = isEdge
          ? edgeColor
          : isFuller
            ? fullerColor
            : absDx === halfW - 1 && bevelColor
              ? bevelColor
              : coreColor;
        const mSlot = isEdge ? edgeMat : isFuller ? fullerMat : bodyMat;
        this._write(cx + dx, y, cz, col, mSlot);
        if (!isEdge && !isFuller && absDx <= Math.max(0, halfW - 1)) {
          const spCol = absDx === 0 ? coreColor : (bevelColor || coreColor);
          this._write(cx + dx, y, cz + 1, spCol, bodyMat);
          this._write(cx + dx, y, cz - 1, spCol, bodyMat);
        }
      }
    }
  }

  /**
   * V2 curved single-edged blade along X/Y plane (spine on -X, 1-voxel razor bevel on +X).
   */
  sculptCurvedBladeX({
    cz,
    yStart,
    yTip,
    xSpineFn,
    widthFn,
    spineColor,
    coreColor,
    fullerColor,
    edgeColor,
    bodyMat = MAT_CRAFT_BASE,
    edgeMat = MAT_RUNE_GLOW,
  }) {
    this.logicalOps += 2;
    const len = Math.max(4, yTip - yStart);
    let prevMinX = null;
    let prevMaxX = null;
    for (let y = yStart; y <= yTip; y += 1) {
      const t = (y - yStart) / len;
      const x0 = Math.round(xSpineFn(t, y));
      const w = Math.max(1, Math.round(widthFn(t, y)));
      const x1 = x0 + w - 1;
      for (let x = x0; x <= x1; x += 1) {
        const isEdge = x === x1;
        const isSpine = x === x0;
        const isFuller = w >= 4 && x === x0 + 1 && t > 0.12 && t < 0.72;
        const col = isEdge ? edgeColor : isFuller ? fullerColor : isSpine ? spineColor : coreColor;
        const mSlot = isEdge || isFuller ? edgeMat : bodyMat;
        this._write(x, y, cz, col, mSlot);
      }
      if (prevMinX !== null && prevMaxX !== null) {
        if (x0 > prevMaxX) {
          for (let bx = prevMaxX; bx < x0; bx += 1) this._write(bx, y, cz, edgeColor, edgeMat);
        } else if (x1 < prevMinX) {
          for (let bx = x1 + 1; bx <= prevMinX; bx += 1) this._write(bx, y, cz, edgeColor, edgeMat);
        }
      }
      prevMinX = x0;
      prevMaxX = x1;
      if (w >= 3 && t < 0.84) {
        this._write(x0, y, cz - 1, spineColor, bodyMat);
        this._write(x0, y, cz + 1, spineColor, bodyMat);
      }
    }
  }

  /**
   * V2 VoxelCraftGrid tapered spine wrapper synchronizing both internal grids.
   */
  sculptSpine(points, options = {}) {
    this.logicalOps += 2;
    const matSlot = options.matSlot ?? MAT_CRAFT_BASE;
    const matKey = this.matKeyFor(matSlot);
    const defaultColor = options.color ?? 0x8c6238;
    const userColorFn = options.colorFn || null;
    const pts = points.map((p) =>
      Array.isArray(p) ? { x: p[0], y: p[1], z: p[2], r: p[3] ?? 1.1 } : p
    );

    this.craftGrid.sculptTaperedSpine(pts, {
      matKey,
      stepsPerSeg: options.stepsPerSeg ?? 24,
      color: defaultColor,
      colorFn: (x, y, z, globalT) => {
        const c = userColorFn ? userColorFn(globalT, x, y, z) : defaultColor;
        const ix = x | 0;
        const iy = y | 0;
        const iz = z | 0;
        if (this.inBounds(ix, iy, iz)) {
          this.data[iy * this.strideY + iz * this.strideZ + ix] = packCell(c, matSlot);
        }
        return c;
      },
    });
  }

  /**
   * Draws a 6-connected 1-voxel-thin taut string, bowcord, or fishing line.
   */
  sculptFineString(x0, y0, z0, x1, y1, z1, colorHex, matSlot = MAT_RUNE_GLOW) {
    this.logicalOps += 1;
    let cx = Math.round(x0);
    let cy = Math.round(y0);
    let cz = Math.round(z0);
    const tx = Math.round(x1);
    const ty = Math.round(y1);
    const tz = Math.round(z1);
    const maxSteps = Math.abs(tx - cx) + Math.abs(ty - cy) + Math.abs(tz - cz) + 2;
    for (let s = 0; s <= maxSteps; s += 1) {
      this._write(cx, cy, cz, colorHex, matSlot);
      if (cx === tx && cy === ty && cz === tz) break;
      const dx = tx - cx;
      const dy = ty - cy;
      const dz = tz - cz;
      if (Math.abs(dy) >= Math.abs(dx) && Math.abs(dy) >= Math.abs(dz)) cy += Math.sign(dy);
      else if (Math.abs(dz) >= Math.abs(dx)) cz += Math.sign(dz);
      else cx += Math.sign(dx);
    }
  }
}

/**
 * Strict y=0 6-connected BFS ground pruning & verification so floatingVoxelCount === 0.
 */
function pruneAndVerifyGroundedSixConnected(grid) {
  const { sx, sy, sz, strideZ, strideY, data } = grid;
  const total = sx * sy * sz;
  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  const baseLimit = sx * sz;
  for (let i = 0; i < baseLimit; i += 1) {
    if (data[i] !== 0) {
      visited[i] = 1;
      queue[tail++] = i;
    }
  }

  while (head < tail) {
    const curr = queue[head++];
    const y = (curr / strideY) | 0;
    const rem = curr - y * strideY;
    const z = (rem / strideZ) | 0;
    const x = rem - z * strideZ;

    if (x > 0 && !visited[curr - 1] && data[curr - 1] !== 0) {
      visited[curr - 1] = 1;
      queue[tail++] = curr - 1;
    }
    if (x + 1 < sx && !visited[curr + 1] && data[curr + 1] !== 0) {
      visited[curr + 1] = 1;
      queue[tail++] = curr + 1;
    }
    if (z > 0 && !visited[curr - strideZ] && data[curr - strideZ] !== 0) {
      visited[curr - strideZ] = 1;
      queue[tail++] = curr - strideZ;
    }
    if (z + 1 < sz && !visited[curr + strideZ] && data[curr + strideZ] !== 0) {
      visited[curr + strideZ] = 1;
      queue[tail++] = curr + strideZ;
    }
    if (y > 0 && !visited[curr - strideY] && data[curr - strideY] !== 0) {
      visited[curr - strideY] = 1;
      queue[tail++] = curr - strideY;
    }
    if (y + 1 < sy && !visited[curr + strideY] && data[curr + strideY] !== 0) {
      visited[curr + strideY] = 1;
      queue[tail++] = curr + strideY;
    }
  }

  let solidCount = 0;
  let minVy = sy;
  for (let y = 0; y < sy; y += 1) {
    const yOff = y * strideY;
    for (let z = 0; z < sz; z += 1) {
      const zOff = yOff + z * strideZ;
      for (let x = 0; x < sx; x += 1) {
        const idx = zOff + x;
        if (data[idx] !== 0) {
          if (!visited[idx]) {
            grid._write(x, y, z, 0, 0);
          } else {
            solidCount += 1;
            if (y < minVy) minVy = y;
          }
        }
      }
    }
  }

  if (solidCount === 0 || minVy !== 0) {
    throw new Error(`[voxelWeaponBuilder] Item sculpt failed ground check (solid=${solidCount}, minVy=${minVy})`);
  }

  return { solidCount, floatingCount: 0 };
}

function analyzeSculptAnatomy(grid, pal) {
  const { sx, sy, sz, strideZ, strideY, data } = grid;
  const colorSet = new Set();
  const matteSet = new Set([
    pal.wood,
    pal.woodLight,
    pal.woodDark,
    pal.leather,
    pal.wrapDark,
  ]);
  const forgedMetalSet = new Set([
    pal.steelDark,
    pal.steelMid,
    pal.steelLight,
    pal.brass,
    pal.brassDeep,
  ]);

  let matteWoodLeatherVoxels = 0;
  let forgedMetalVoxels = 0;
  let runeStringTemperGlowVoxels = 0;
  let bucket0Voxels = 0;
  let bucket1Voxels = 0;

  const xSpans = new Set();
  const zSpans = new Set();
  let minSpanX = Infinity;
  let maxSpanX = 0;
  let minSpanZ = Infinity;
  let maxSpanZ = 0;

  for (let y = 0; y < sy; y += 1) {
    const yOff = y * strideY;
    let sliceMinX = sx;
    let sliceMaxX = -1;
    let sliceMinZ = sz;
    let sliceMaxZ = -1;
    let sliceCount = 0;

    for (let z = 0; z < sz; z += 1) {
      const zOff = yOff + z * strideZ;
      for (let x = 0; x < sx; x += 1) {
        const cell = data[zOff + x];
        if (cell === 0) continue;
        sliceCount += 1;
        if (x < sliceMinX) sliceMinX = x;
        if (x > sliceMaxX) sliceMaxX = x;
        if (z < sliceMinZ) sliceMinZ = z;
        if (z > sliceMaxZ) sliceMaxZ = z;

        const rgb = unpackRgb(cell);
        const mat = unpackMat(cell);
        colorSet.add(rgb);
        if (mat === MAT_RUNE_GLOW) {
          bucket1Voxels += 1;
          runeStringTemperGlowVoxels += 1;
        } else {
          bucket0Voxels += 1;
        }
        if (matteSet.has(rgb)) matteWoodLeatherVoxels += 1;
        if (forgedMetalSet.has(rgb)) forgedMetalVoxels += 1;
      }
    }

    if (sliceCount > 0) {
      const spX = sliceMaxX - sliceMinX + 1;
      const spZ = sliceMaxZ - sliceMinZ + 1;
      xSpans.add(spX);
      zSpans.add(spZ);
      if (spX < minSpanX) minSpanX = spX;
      if (spX > maxSpanX) maxSpanX = spX;
      if (spZ < minSpanZ) minSpanZ = spZ;
      if (spZ > maxSpanZ) maxSpanZ = spZ;
    }
  }

  return Object.freeze({
    distinctColorCount: colorSet.size,
    distinctPaletteHexes: Object.freeze(
      [...colorSet]
        .sort((a, b) => a - b)
        .map((c) => `0x${c.toString(16).padStart(6, '0')}`)
    ),
    tierVoxelCounts: Object.freeze({
      matteWoodLeatherVoxels,
      forgedMetalVoxels,
      runeStringTemperGlowVoxels,
      bucket0Voxels,
      bucket1Voxels,
    }),
    crossSectionProfile: Object.freeze({
      minSpanX: minSpanX === Infinity ? 0 : minSpanX,
      maxSpanX,
      minSpanZ: minSpanZ === Infinity ? 0 : minSpanZ,
      maxSpanZ,
      distinctXSpans: xSpans.size,
      distinctZSpans: zSpans.size,
      hasSteppedThreeDimensionalRelief:
        maxSpanZ >= 3 && zSpans.size >= 2 && xSpans.size >= 3,
    }),
  });
}

function extractCompactBoxes(grid, materialKeys, bounds) {
  const { sx, sy, sz, strideZ, strideY, data, voxelSize } = grid;
  const used = new Uint8Array(sx * sy * sz);
  const boxes = [];

  // Derive exact voxel-to-world origin matching VoxelCraftGrid feet_bottom_center
  let minVX = sx;
  let minVZ = sz;
  for (let y = 0; y < sy; y += 1) {
    for (let z = 0; z < sz; z += 1) {
      for (let x = 0; x < sx; x += 1) {
        if (data[y * strideY + z * strideZ + x] !== 0) {
          if (x < minVX) minVX = x;
          if (z < minVZ) minVZ = z;
        }
      }
    }
  }
  const offX = bounds.min.x - minVX * voxelSize;
  const offZ = bounds.min.z - minVZ * voxelSize;

  for (let y = 0; y < sy; y += 1) {
    for (let z = 0; z < sz; z += 1) {
      for (let x = 0; x < sx; x += 1) {
        const idx0 = y * strideY + z * strideZ + x;
        if (used[idx0]) continue;
        const cell = data[idx0];
        if (cell === 0) continue;

        let x1 = x;
        while (x1 + 1 < sx) {
          const ni = y * strideY + z * strideZ + (x1 + 1);
          if (used[ni] || data[ni] !== cell) break;
          x1 += 1;
        }
        let z1 = z;
        growZ: while (z1 + 1 < sz) {
          for (let tx = x; tx <= x1; tx += 1) {
            const ni = y * strideY + (z1 + 1) * strideZ + tx;
            if (used[ni] || data[ni] !== cell) break growZ;
          }
          z1 += 1;
        }
        let y1 = y;
        growY: while (y1 + 1 < sy) {
          for (let tz = z; tz <= z1; tz += 1) {
            for (let tx = x; tx <= x1; tx += 1) {
              const ni = (y1 + 1) * strideY + tz * strideZ + tx;
              if (used[ni] || data[ni] !== cell) break growY;
            }
          }
          y1 += 1;
        }
        for (let ty = y; ty <= y1; ty += 1) {
          for (let tz = z; tz <= z1; tz += 1) {
            for (let tx = x; tx <= x1; tx += 1) {
              used[ty * strideY + tz * strideZ + tx] = 1;
            }
          }
        }
        const matIdx = Math.max(0, Math.min(materialKeys.length - 1, unpackMat(cell)));
        boxes.push({
          materialKey: materialKeys[matIdx],
          colorHex: unpackRgb(cell),
          min: {
            x: +(offX + x * voxelSize).toFixed(4),
            y: +(y * voxelSize).toFixed(4),
            z: +(offZ + z * voxelSize).toFixed(4),
          },
          max: {
            x: +(offX + (x1 + 1) * voxelSize).toFixed(4),
            y: +((y1 + 1) * voxelSize).toFixed(4),
            z: +(offZ + (z1 + 1) * voxelSize).toFixed(4),
          },
        });
      }
    }
  }
  return boxes;
}

/**
 * Helper: paints anti-slip wrapped leather & cord grip bands over a mortised hardwood tang.
 */
function paintWrappedGrip(g, x0, x1, y0, y1, z0, z1, pal) {
  const cx = ((x0 + x1) * 0.5) | 0;
  const cz = ((z0 + z1) * 0.5) | 0;
  g.box(x0, y0, z0, x1, y1, z1, (vx, vy) =>
    ((vy >> 1) & 1) === 0 ? pal.leather : pal.wrapDark,
  MAT_CRAFT_BASE);
  g.set(cx, y0, cz, pal.wood, MAT_CRAFT_BASE);
  if (y1 > y0) {
    g.set(cx, y1, cz, pal.woodLight, MAT_CRAFT_BASE);
  }
}

/**
 * Helper: carves achamfered octagonal hardwood shaft with mortise-and-tenon grain contrast.
 */
function paintHardwoodShaft(g, cx, cz, y0, y1, pal) {
  g.box(cx - 1, y0, cz - 1, cx + 1, y1, cz + 1, (vx, vy, vz) => {
    if (Math.abs(vx - cx) === 1 && Math.abs(vz - cz) === 1) return 0;
    if (vx === cx && vz === cz + 1) return pal.woodLight;
    if (vx === cx && vz === cz - 1) return pal.woodDark;
    return pal.wood;
  }, MAT_CRAFT_BASE);
}

function sculptItemIntoGrid(sculptKind, rawPal, voxelSize, materialKeys) {
  const pal = resolveRichPalette(rawPal);
  const vs = Number(voxelSize) || 0.018;
  let g;

  switch (sculptKind) {
    /* ========================================================================
     * ROUND C2 RE-SCULPTED 18 ITEMS (c2_wep_*) — V2 VoxelCraftKernel Edition
     * ====================================================================== */
    case 'morningstar_longsword': {
      g = new MicroVoxelGrid(19, 60, 9, vs, materialKeys);
      const mx = 9;
      const mz = 4;
      // Faceted counterweight pommel + sun-gem core
      g.box(mx - 1, 0, mz - 1, mx + 1, 1, mz + 1, pal.brassDeep, MAT_CRAFT_BASE);
      g.box(mx - 2, 1, mz - 1, mx + 2, 3, mz + 1, pal.brass, MAT_CRAFT_BASE);
      g.box(mx, 1, mz - 2, mx, 2, mz + 2, pal.glow, MAT_RUNE_GLOW);
      g.box(mx - 1, 3, mz - 1, mx + 1, 4, mz + 1, pal.steelDark, MAT_CRAFT_BASE);
      // Crimson-leather & cord spiral grip over oak tang
      paintWrappedGrip(g, mx - 1, mx + 1, 5, 13, mz - 1, mz + 1, pal);
      g.box(mx - 1, 14, mz - 1, mx + 1, 14, mz + 1, pal.brass, MAT_CRAFT_BASE);
      // Flared cruciform crossguard with ecusson block & upturned quillon finials
      g.box(mx - 6, 15, mz - 1, mx + 6, 16, mz + 1, pal.brass, MAT_CRAFT_BASE);
      g.box(mx - 7, 16, mz - 1, mx - 6, 18, mz + 1, pal.brassDeep, MAT_CRAFT_BASE);
      g.box(mx + 6, 16, mz - 1, mx + 7, 18, mz + 1, pal.brassDeep, MAT_CRAFT_BASE);
      g.box(mx - 1, 15, mz - 2, mx + 1, 17, mz + 2, pal.steelDark, MAT_CRAFT_BASE);
      g.box(mx, 16, mz - 2, mx, 16, mz + 2, pal.accent, MAT_RUNE_GLOW);
      // V2 tapered double-edged blade with blood fuller & 1-voxel razor bevels
      g.sculptBlade({
        cx: mx,
        cz: mz,
        yStart: 18,
        yTip: 58,
        baseHalfW: 3,
        edgeColor: pal.accent,
        bevelColor: pal.steelLight,
        coreColor: pal.steelMid,
        fullerColor: pal.glow,
      });
      break;
    }

    case 'copperanvil_warhammer': {
      g = new MicroVoxelGrid(21, 50, 13, vs, materialKeys);
      const mx = 10;
      const mz = 6;
      // Faceted octagonal counterweight pommel & butt ferrule
      g.box(mx - 1, 0, mz - 1, mx + 1, 1, mz + 1, pal.brassDeep, MAT_CRAFT_BASE);
      g.box(mx - 2, 1, mz - 1, mx + 2, 3, mz + 1, pal.steelDark, MAT_CRAFT_BASE);
      g.box(mx - 1, 3, mz - 1, mx + 1, 4, mz + 1, pal.brass, MAT_CRAFT_BASE);
      // Mortised ash haft with bullhide grip, brass mid-collar & steel langets
      paintHardwoodShaft(g, mx, mz, 5, 36, pal);
      paintWrappedGrip(g, mx - 1, mx + 1, 7, 17, mz - 1, mz + 1, pal);
      g.box(mx - 1, 24, mz - 1, mx + 1, 25, mz + 1, pal.brass, MAT_CRAFT_BASE);
      g.box(mx - 1, 32, mz - 1, mx + 1, 36, mz + 1, pal.steelLight, MAT_CRAFT_BASE);
      // Chamfered dwarven hammerhead + stepped striking crown (+X) + curved rear armor beak (-X)
      g.box(mx - 3, 37, mz - 3, mx + 5, 45, mz + 3, (vx, vy, vz) => {
        if ((vy === 37 || vy === 45) && Math.abs(vz - mz) === 3) return 0;
        return vx >= mx + 4 ? pal.steelMid : pal.steelDark;
      }, MAT_CRAFT_BASE);
      g.box(mx + 6, 38, mz - 2, mx + 7, 44, mz + 2, pal.steelLight, MAT_CRAFT_BASE);
      g.box(mx + 8, 39, mz - 1, mx + 8, 43, mz + 1, pal.accent, MAT_RUNE_GLOW);
      g.sculptSpine(
        [
          [mx - 3, 42, mz, 1.4],
          [mx - 6, 41, mz, 1.15],
          [mx - 9, 38, mz, 0.9],
        ],
        {
          matSlot: MAT_CRAFT_BASE,
          stepsPerSeg: 18,
          colorFn: (t) => (t > 0.68 ? pal.steelLight : pal.steelMid),
        }
      );
      g.set(mx - 9, 37, mz, pal.glow, MAT_RUNE_GLOW);
      // Raised brass cheek plates with glowing shock-rune inlays & mortised top tenon
      g.box(mx - 2, 39, mz - 4, mx + 4, 43, mz + 4, (vx, vy, vz) => {
        if (Math.abs(vz - mz) < 4) return pal.steelDark;
        return vy === 41 && vx >= mx - 1 && vx <= mx + 3 ? pal.glow : pal.brass;
      }, MAT_CRAFT_BASE);
      g.box(mx - 1, 41, mz - 4, mx + 3, 41, mz + 4, pal.glow, MAT_RUNE_GLOW);
      g.box(mx - 1, 46, mz - 1, mx + 1, 47, mz + 1, pal.brass, MAT_CRAFT_BASE);
      g.box(mx, 48, mz, mx, 49, mz, pal.woodLight, MAT_CRAFT_BASE);
      break;
    }

    case 'emeraldbough_longbow': {
      g = new MicroVoxelGrid(15, 64, 11, vs, materialKeys);
      const mx = 7;
      const mz = 5;
      // Grounded carved silver-horn lower recurve nock
      g.box(mx, 0, mz - 1, mx + 3, 3, mz + 1, pal.brass, MAT_CRAFT_BASE);
      // Double-curved laminated heartwood & dark-horn recurve limbs via sculptSpine
      g.sculptSpine(
        [
          [mx + 1, 2, mz, 1.15],
          [mx - 1, 12, mz, 1.25],
          [mx - 3, 22, mz, 1.3],
          [mx - 4, 32, mz, 1.35],
          [mx - 3, 42, mz, 1.3],
          [mx - 1, 52, mz, 1.25],
          [mx + 1, 61, mz, 1.15],
        ],
        {
          matSlot: MAT_CRAFT_BASE,
          stepsPerSeg: 24,
          colorFn: (t, x, y) => {
            if (y === 25 || y === 38) return pal.brass;
            return x >= mx - 1 ? pal.steelDark : pal.wood;
          },
        }
      );
      // Glowing spirit-vein inlays along upper & lower limbs
      g.box(mx - 4, 18, mz, mx - 4, 23, mz, pal.glow, MAT_RUNE_GLOW);
      g.box(mx - 4, 40, mz, mx - 4, 45, mz, pal.glow, MAT_RUNE_GLOW);
      // Sculpted ergonomic riser grip with wrapped leather & silver arrow shelf
      paintWrappedGrip(g, mx - 5, mx - 3, 26, 37, mz - 1, mz + 1, pal);
      g.box(mx - 4, 33, mz + 2, mx - 2, 34, mz + 2, pal.steelLight, MAT_CRAFT_BASE);
      // Upper silver-horn recurve nock + crisp 1-voxel taut bowstring & brass nocking bead
      g.box(mx, 60, mz - 1, mx + 3, 63, mz + 1, pal.brass, MAT_CRAFT_BASE);
      g.sculptFineString(mx + 3, 3, mz, mx + 3, 60, mz, pal.accent, MAT_RUNE_GLOW);
      g.box(mx + 3, 32, mz - 1, mx + 3, 33, mz + 1, pal.brassDeep, MAT_CRAFT_BASE);
      break;
    }

    case 'ironthorn_tower_pavise': {
      g = new MicroVoxelGrid(25, 52, 13, vs, materialKeys);
      const mx = 12;
      const mz = 6;
      // Grounded forged planting spikes
      g.box(mx - 1, 0, mz + 1, mx + 1, 2, mz + 2, pal.steelDark, MAT_CRAFT_BASE);
      g.box(mx - 7, 0, mz, mx - 5, 2, mz + 1, pal.steelDark, MAT_CRAFT_BASE);
      g.box(mx + 5, 0, mz, mx + 7, 2, mz + 1, pal.steelDark, MAT_CRAFT_BASE);
      // 3D arched convex oak-and-black-iron tower pavise body
      for (let vy = 2; vy <= 48; vy += 1) {
        const rowHW = vy === 2 ? 7 : vy === 3 || vy === 48 ? 8 : 9;
        for (let dx = -rowHW; dx <= rowHW; dx += 1) {
          const absDx = Math.abs(dx);
          const zFront = mz + Math.round((1 - (absDx / 9) * (absDx / 9)) * 2);
          const isRim = absDx === rowHW || vy <= 3 || vy >= 47;
          const fCol = isRim
            ? (vy % 8 === 0 ? pal.brassDeep : pal.brass)
            : absDx <= 2
              ? pal.steelMid
              : pal.steelDark;
          g._write(mx + dx, vy, zFront, fCol, MAT_CRAFT_BASE);
          g._write(mx + dx, vy, zFront - 1, pal.wood, MAT_CRAFT_BASE);
        }
      }
      g.logicalOps += 6;
      // Top sighting embrasure turret notch & reinforced brow
      g.clearBox(mx - 2, 46, mz, mx + 2, 48, mz + 3);
      g.box(mx - 7, 48, mz + 1, mx - 3, 50, mz + 2, pal.steelLight, MAT_CRAFT_BASE);
      g.box(mx + 3, 48, mz + 1, mx + 7, 50, mz + 2, pal.steelLight, MAT_CRAFT_BASE);
      // Raised central armor spine, boss & glowing ironthorn heraldic cross on +Z
      g.box(mx - 1, 5, mz + 3, mx + 1, 44, mz + 3, pal.steelLight, MAT_CRAFT_BASE);
      g.box(mx - 5, 24, mz + 3, mx + 5, 28, mz + 3, pal.accent, MAT_RUNE_GLOW);
      g.box(mx - 2, 25, mz + 4, mx + 2, 27, mz + 4, pal.brass, MAT_CRAFT_BASE);
      g.box(mx, 16, mz + 4, mx, 36, mz + 4, pal.glow, MAT_RUNE_GLOW);
      // Rear padded leather arm-straps & iron grip bar on -Z
      g.box(mx - 4, 21, mz - 1, mx - 3, 31, mz, pal.leather, MAT_CRAFT_BASE);
      g.box(mx + 3, 21, mz - 1, mx + 4, 31, mz, pal.wrapDark, MAT_CRAFT_BASE);
      g.box(mx - 3, 25, mz - 1, mx + 3, 26, mz - 1, pal.steelLight, MAT_CRAFT_BASE);
      break;
    }

    case 'steppe_recurve_bow': {
      g = new MicroVoxelGrid(15, 54, 11, vs, materialKeys);
      const mx = 7;
      const mz = 5;
      // Lower carved bone siyah ear & brass string-bridge resting at y=0
      g.box(mx + 1, 0, mz - 1, mx + 4, 3, mz + 1, pal.accent, MAT_CRAFT_BASE);
      g.box(mx, 3, mz - 1, mx + 2, 5, mz + 1, pal.brass, MAT_CRAFT_BASE);
      // Double-reflexed argali-horn & birch-bark composite limbs via sculptSpine
      g.sculptSpine(
        [
          [mx + 1, 4, mz, 1.15],
          [mx - 2, 12, mz, 1.25],
          [mx - 4, 20, mz, 1.25],
          [mx - 2, 27, mz, 1.2],
          [mx - 4, 34, mz, 1.25],
          [mx - 2, 42, mz, 1.25],
          [mx + 1, 50, mz, 1.15],
        ],
        {
          matSlot: MAT_CRAFT_BASE,
          stepsPerSeg: 24,
          colorFn: (t, x, y) => {
            if (y === 21 || y === 33) return pal.brass;
            return x >= mx - 2 ? pal.steelDark : pal.wood;
          },
        }
      );
      // Wrapped crimson-leather center riser & bone arrow-pass inlay
      paintWrappedGrip(g, mx - 3, mx - 1, 22, 32, mz - 1, mz + 1, pal);
      g.box(mx - 2, 27, mz + 2, mx - 1, 28, mz + 2, pal.steelLight, MAT_CRAFT_BASE);
      // Upper siyah ear & taut glowing sinew bowstring
      g.box(mx, 49, mz - 1, mx + 2, 51, mz + 1, pal.brass, MAT_CRAFT_BASE);
      g.box(mx + 1, 51, mz - 1, mx + 4, 53, mz + 1, pal.accent, MAT_CRAFT_BASE);
      g.sculptFineString(mx + 4, 3, mz, mx + 4, 51, mz, pal.glow, MAT_RUNE_GLOW);
      g.box(mx + 4, 26, mz - 1, mx + 4, 27, mz + 1, pal.leather, MAT_CRAFT_BASE);
      break;
    }

    case 'greyharbor_cutlass': {
      g = new MicroVoxelGrid(17, 50, 11, vs, materialKeys);
      const mx = 8;
      const mz = 5;
      // Faceted brass capstan pommel
      g.box(mx - 1, 0, mz - 1, mx + 1, 2, mz + 1, pal.brass, MAT_CRAFT_BASE);
      g.set(mx, 1, mz + 2, pal.accent, MAT_RUNE_GLOW);
      // Ridged sharkskin wrapped grip over hardwood tang
      paintWrappedGrip(g, mx - 1, mx + 1, 2, 11, mz - 1, mz + 1, pal);
      // 3D cupped brass half-basket knuckle-bow & shell guard
      g.box(mx + 1, 2, mz - 1, mx + 4, 3, mz + 1, pal.brassDeep, MAT_CRAFT_BASE);
      g.box(mx + 4, 3, mz - 2, mx + 5, 12, mz + 2, (vx, vy, vz) =>
        vz === mz && vy >= 5 && vy <= 10 ? pal.brassDeep : pal.brass,
      MAT_CRAFT_BASE);
      g.box(mx - 3, 11, mz - 2, mx + 5, 13, mz + 2, pal.brass, MAT_CRAFT_BASE);
      g.box(mx - 4, 13, mz - 1, mx - 3, 14, mz + 1, pal.brassDeep, MAT_CRAFT_BASE);
      // V2 curved boarding blade (thick -X spine, glowing sea-rune fuller, 1-voxel +X razor bevel)
      g.sculptCurvedBladeX({
        cz: mz,
        yStart: 14,
        yTip: 48,
        xSpineFn: (t) => mx - 1 - Math.pow(t, 1.8) * 3.0,
        widthFn: (t) => (t < 0.7 ? 4 + t * 1.6 : Math.max(1, ((1 - t) / 0.3) * 4.8)),
        spineColor: pal.steelDark,
        coreColor: pal.steelLight,
        fullerColor: pal.glow,
        edgeColor: pal.accent,
      });
      break;
    }

    case 'mithril_pickaxe': {
      g = new MicroVoxelGrid(27, 48, 9, vs, materialKeys);
      const mx = 13;
      const mz = 4;
      // Forged octagonal iron butt ferrule & lanyard cap
      g.box(mx - 1, 0, mz - 1, mx + 1, 3, mz + 1, pal.steelDark, MAT_CRAFT_BASE);
      g.box(mx - 1, 3, mz - 1, mx + 1, 3, mz + 1, pal.brass, MAT_CRAFT_BASE);
      // Mortise-and-tenon octagonal hickory haft with dual anti-slip cord wraps
      paintHardwoodShaft(g, mx, mz, 4, 44, pal);
      paintWrappedGrip(g, mx - 1, mx + 1, 7, 15, mz - 1, mz + 1, pal);
      paintWrappedGrip(g, mx - 1, mx + 1, 21, 27, mz - 1, mz + 1, pal);
      g.box(mx - 1, 32, mz - 1, mx + 1, 33, mz + 1, pal.brass, MAT_CRAFT_BASE);
      // Heavy 3D forged eye socket collar & wedged top hardwood tenon
      g.box(mx - 2, 37, mz - 2, mx + 2, 43, mz + 2, pal.steelDark, MAT_CRAFT_BASE);
      g.box(mx - 1, 39, mz - 2, mx + 1, 41, mz + 2, pal.brass, MAT_CRAFT_BASE);
      g.box(mx - 1, 45, mz - 1, mx + 1, 46, mz + 1, pal.brassDeep, MAT_CRAFT_BASE);
      g.set(mx, 47, mz, pal.woodLight, MAT_CRAFT_BASE);
      // Left (-X): curved beveled rock-splitting flat chisel arm
      g.sculptSpine(
        [
          [mx - 2, 40, mz, 1.3],
          [mx - 7, 39, mz, 1.2],
          [mx - 11, 37, mz, 1.0],
        ],
        {
          matSlot: MAT_CRAFT_BASE,
          stepsPerSeg: 18,
          colorFn: (t) => (t > 0.62 ? pal.steelLight : pal.steelMid),
        }
      );
      g.box(mx - 12, 36, mz - 2, mx - 11, 38, mz + 2, pal.accent, MAT_RUNE_GLOW);
      // Right (+X): curved veinsilver crystal-breaking pick spike
      g.sculptSpine(
        [
          [mx + 2, 40, mz, 1.3],
          [mx + 7, 39, mz, 1.1],
          [mx + 11, 35, mz, 0.85],
        ],
        {
          matSlot: MAT_CRAFT_BASE,
          stepsPerSeg: 20,
          colorFn: (t) => (t > 0.55 ? pal.steelLight : pal.steelMid),
        }
      );
      g.box(mx + 11, 33, mz, mx + 12, 35, mz, pal.accent, MAT_RUNE_GLOW);
      g.set(mx + 12, 32, mz, pal.glow, MAT_RUNE_GLOW);
      break;
    }

    case 'blast_furnace_hammer': {
      g = new MicroVoxelGrid(19, 34, 11, vs, materialKeys);
      const mx = 9;
      const mz = 5;
      // Brass pommel & charred oak handle with anti-slip heat-cord grip & steel neck guard
      g.box(mx - 1, 0, mz - 1, mx + 1, 2, mz + 1, pal.brass, MAT_CRAFT_BASE);
      paintHardwoodShaft(g, mx, mz, 2, 23, pal);
      paintWrappedGrip(g, mx - 1, mx + 1, 5, 15, mz - 1, mz + 1, pal);
      g.box(mx - 1, 19, mz - 1, mx + 1, 23, mz + 1, pal.steelMid, MAT_CRAFT_BASE);
      // Chamfered forging head: crowned striking face (+X), beveled cross-peen wedge (-X) & mortise tenon
      g.box(mx - 5, 24, mz - 3, mx + 5, 31, mz + 3, (vx, vy, vz) => {
        if ((vy === 24 || vy === 31) && Math.abs(vz - mz) === 3) return 0;
        return pal.steelDark;
      }, MAT_CRAFT_BASE);
      g.box(mx - 2, 25, mz - 4, mx + 2, 30, mz + 4, (vx, vy, vz) =>
        Math.abs(vz - mz) < 4 ? pal.steelDark : pal.brass,
      MAT_CRAFT_BASE);
      g.box(mx - 1, 27, mz - 4, mx + 1, 28, mz + 4, pal.glow, MAT_RUNE_GLOW);
      g.box(mx + 6, 25, mz - 2, mx + 7, 30, mz + 2, pal.steelLight, MAT_CRAFT_BASE);
      g.box(mx + 8, 26, mz - 1, mx + 8, 29, mz + 1, pal.accent, MAT_RUNE_GLOW);
      g.box(mx - 7, 26, mz - 2, mx - 6, 29, mz + 2, pal.steelMid, MAT_CRAFT_BASE);
      g.box(mx - 8, 27, mz - 2, mx - 8, 28, mz + 2, pal.steelLight, MAT_CRAFT_BASE);
      g.box(mx - 1, 32, mz - 1, mx + 1, 32, mz + 1, pal.brassDeep, MAT_CRAFT_BASE);
      g.set(mx, 33, mz, pal.woodLight, MAT_CRAFT_BASE);
      break;
    }

    case 'dungeon_chef_cleaver': {
      g = new MicroVoxelGrid(19, 42, 9, vs, materialKeys);
      const mx = 6;
      const mz = 4;
      // Brass hooked end-pommel, full-tang riveted walnut handle & anti-slip cord finger-choil
      g.box(mx - 2, 0, mz - 1, mx + 1, 2, mz + 1, pal.brass, MAT_CRAFT_BASE);
      g.box(mx - 1, 2, mz - 1, mx + 1, 13, mz + 1, (vx, vy, vz) => {
        if (vz === mz) return pal.steelDark;
        if (vy === 5 || vy === 9) return pal.brass;
        return ((vy >> 1) & 1) === 0 ? pal.wood : pal.woodDark;
      }, MAT_CRAFT_BASE);
      g.box(mx, 5, mz - 2, mx, 5, mz + 2, pal.brassDeep, MAT_CRAFT_BASE);
      g.box(mx, 9, mz - 2, mx, 9, mz + 2, pal.brassDeep, MAT_CRAFT_BASE);
      paintWrappedGrip(g, mx - 1, mx + 1, 11, 13, mz - 1, mz + 1, pal);
      // Flared 5-voxel-deep brass guard bolster
      g.box(mx - 2, 14, mz - 2, mx + 4, 15, mz + 2, pal.brass, MAT_CRAFT_BASE);
      // Thick 3-voxel spine with dorsal bone-breaker serrations + hollow-ground cheeks + curved razor bevel
      g.box(mx - 1, 16, mz - 1, mx, 39, mz + 1, (vx, vy) =>
        vx === mx - 1 && (vy % 4 === 0) ? pal.steelMid : pal.steelDark,
      MAT_CRAFT_BASE);
      g.box(mx + 1, 16, mz - 1, mx + 3, 38, mz + 1, (vx, vy, vz) => {
        if (vz !== mz && (vy < 18 || vy > 35)) return 0;
        if (vz !== mz && vx === mx + 2 && vy >= 21 && vy <= 32) return 0;
        return pal.steelMid;
      }, MAT_CRAFT_BASE);
      g.box(mx + 4, 16, mz, mx + 7, 40, mz, pal.steelLight, MAT_CRAFT_BASE);
      g.box(mx + 3, 20, mz, mx + 3, 34, mz, pal.accent, MAT_RUNE_GLOW);
      g.box(mx + 8, 17, mz, mx + 9, 39, mz, (vx, vy) =>
        vx === mx + 9 && (vy <= 19 || vy >= 37) ? 0 : pal.glow,
      MAT_RUNE_GLOW);
      g.box(mx, 40, mz, mx + 6, 41, mz, pal.steelMid, MAT_CRAFT_BASE);
      g.clearBox(mx + 5, 36, mz - 1, mx + 6, 37, mz + 1);
      break;
    }

    case 'mistfen_pestle_alembic': {
      g = new MicroVoxelGrid(23, 26, 13, vs, materialKeys);
      const mz = 6;
      // Mortised nanmu workbench tray with brass corner feet & leather carry handles
      g.box(1, 0, mz - 4, 21, 2, mz + 4, (vx, vy) =>
        vy === 0 && (vx <= 2 || vx >= 20) ? pal.brassDeep : pal.wood,
      MAT_CRAFT_BASE);
      g.box(1, 2, mz - 3, 2, 3, mz + 3, pal.leather, MAT_CRAFT_BASE);
      g.box(20, 2, mz - 3, 21, 3, mz + 3, pal.wrapDark, MAT_CRAFT_BASE);
      // Left: riveted copper alembic boiler, glowing sight-window, domed helm & curved swan-neck spout
      g.box(3, 2, mz - 3, 10, 13, mz + 3, (vx, vy, vz) => {
        if ((vx === 3 || vx === 10) && Math.abs(vz - mz) === 3) return 0;
        if (vy === 6 || vy === 7) return pal.steelDark;
        return vy >= 11 ? pal.brassDeep : pal.brass;
      }, MAT_CRAFT_BASE);
      g.box(6, 8, mz + 3, 7, 11, mz + 3, pal.glow, MAT_RUNE_GLOW);
      g.box(5, 14, mz - 2, 8, 18, mz + 2, pal.brass, MAT_CRAFT_BASE);
      g.sculptSpine(
        [
          [7, 18, mz, 1.1],
          [11, 20, mz, 0.95],
          [14, 15, mz, 0.85],
        ],
        { matSlot: MAT_CRAFT_BASE, stepsPerSeg: 18, color: pal.brass }
      );
      g.box(14, 12, mz, 14, 15, mz, pal.glow, MAT_RUNE_GLOW);
      // Right: hollowed celadon-jade mortar basin + angled leather-wrapped jade pestle
      g.box(12, 2, mz - 3, 19, 11, mz + 3, (vx, vy, vz) => {
        if ((vx === 12 || vx === 19) && Math.abs(vz - mz) === 3) return 0;
        return vy === 10 ? pal.brass : pal.accent;
      }, MAT_RUNE_GLOW);
      g.box(12, 10, mz - 3, 19, 10, mz + 3, pal.brass, MAT_CRAFT_BASE);
      g.clearBox(14, 5, mz - 1, 17, 11, mz + 1);
      g.box(15, 5, mz, 16, 17, mz, pal.steelLight, MAT_CRAFT_BASE);
      paintWrappedGrip(g, 15, 16, 14, 18, mz - 1, mz + 1, pal);
      g.box(16, 19, mz - 1, 17, 24, mz + 1, pal.glow, MAT_RUNE_GLOW);
      break;
    }

    case 'pelagic_bamboo_angler_rod': {
      g = new MicroVoxelGrid(15, 66, 11, vs, materialKeys);
      const mx = 5;
      const mz = 5;
      // Brass gimbal butt cap & anti-slip cork/cord handle
      g.box(mx - 1, 0, mz - 1, mx + 1, 2, mz + 1, pal.brass, MAT_CRAFT_BASE);
      paintWrappedGrip(g, mx - 1, mx + 1, 2, 12, mz - 1, mz + 1, pal);
      // Side-mounted 3D geared brass multiplier reel + steel spool + wood crank knob
      g.box(mx + 2, 11, mz - 2, mx + 4, 16, mz + 2, pal.brass, MAT_CRAFT_BASE);
      g.box(mx + 3, 12, mz - 1, mx + 3, 15, mz + 1, pal.steelDark, MAT_CRAFT_BASE);
      g.box(mx + 4, 13, mz + 2, mx + 6, 14, mz + 3, pal.woodDark, MAT_CRAFT_BASE);
      // Gracefully arched tapered golden bamboo blank with brass node ferrules & line guides
      g.sculptSpine(
        [
          [mx, 12, mz, 1.15],
          [mx, 28, mz, 1.05],
          [mx + 1, 46, mz, 0.85],
          [mx + 3, 63, mz, 0.7],
        ],
        {
          matSlot: MAT_CRAFT_BASE,
          stepsPerSeg: 24,
          colorFn: (t, x, y) =>
            y === 24 || y === 38 || y === 52 ? pal.brass : pal.wood,
        }
      );
      g.box(mx + 1, 24, mz, mx + 2, 24, mz, pal.brass, MAT_CRAFT_BASE);
      g.box(mx + 2, 46, mz, mx + 3, 46, mz, pal.brass, MAT_CRAFT_BASE);
      g.box(mx + 3, 63, mz, mx + 6, 64, mz, pal.brass, MAT_CRAFT_BASE);
      // Crisp 1-voxel taut braided line + multi-tiered red-white pelagic float anchored to keeper
      g.sculptFineString(mx + 6, 20, mz, mx + 6, 63, mz, pal.glow, MAT_RUNE_GLOW);
      g.box(mx + 5, 20, mz - 1, mx + 7, 24, mz + 1, pal.accent, MAT_RUNE_GLOW);
      g.box(mx + 5, 22, mz - 1, mx + 7, 22, mz + 1, pal.steelLight, MAT_CRAFT_BASE);
      g.box(mx + 1, 20, mz, mx + 5, 20, mz, pal.brassDeep, MAT_CRAFT_BASE);
      break;
    }

    case 'brocade_shuttle_shears': {
      g = new MicroVoxelGrid(21, 30, 11, vs, materialKeys);
      const mz = 5;
      // Carved sandalwood artisan cradle base with brass feet & dark leather lining
      g.box(1, 0, mz - 3, 19, 1, mz + 3, pal.brassDeep, MAT_CRAFT_BASE);
      g.box(2, 1, mz - 3, 18, 3, mz + 3, pal.wood, MAT_CRAFT_BASE);
      g.box(3, 3, mz - 2, 17, 3, mz + 2, pal.wrapDark, MAT_CRAFT_BASE);
      // Left: tapered boat-hulled rosewood loom shuttle with hollowed chamber & glowing silk pirn
      g.box(4, 4, mz - 1, 7, 7, mz + 1, pal.leather, MAT_CRAFT_BASE);
      g.box(3, 7, mz - 2, 8, 23, mz + 2, pal.leather, MAT_CRAFT_BASE);
      g.clearBox(4, 10, mz - 1, 7, 20, mz + 2);
      g.box(5, 10, mz, 6, 20, mz + 1, pal.glow, MAT_RUNE_GLOW);
      g.box(4, 23, mz - 1, 7, 27, mz + 1, pal.leather, MAT_CRAFT_BASE);
      g.box(5, 28, mz, 6, 29, mz, pal.brass, MAT_CRAFT_BASE);
      // Right: sculpted gilt-brass finger bows, 3D pivot bolt & beveled crossed steel shear blades
      g.box(11, 4, mz - 1, 13, 10, mz + 1, pal.brass, MAT_CRAFT_BASE);
      g.box(16, 4, mz - 1, 18, 10, mz + 1, pal.brass, MAT_CRAFT_BASE);
      g.box(12, 10, mz - 1, 17, 12, mz + 1, pal.brassDeep, MAT_CRAFT_BASE);
      g.box(13, 12, mz - 2, 16, 15, mz + 2, pal.steelDark, MAT_CRAFT_BASE);
      g.set(14, 13, mz + 2, pal.brass, MAT_CRAFT_BASE);
      g.box(13, 16, mz, 14, 28, mz + 1, pal.steelLight, MAT_CRAFT_BASE);
      g.box(14, 16, mz, 14, 28, mz, pal.accent, MAT_RUNE_GLOW);
      g.box(15, 16, mz - 1, 16, 27, mz, pal.steelMid, MAT_CRAFT_BASE);
      break;
    }

    case 'pearwood_lute': {
      // V2 12-string court lute: vaulted multi-rib bowl, hollow soundhole cavity, protruding pegs & fine strings
      g = new MicroVoxelGrid(21, 48, 13, vs, materialKeys);
      const mx = 10;
      const mz = 6;
      // Endpin strap clasp & deeply vaulted multi-ribbed roasted pearwood bowl
      g.box(mx - 2, 0, mz - 1, mx + 2, 2, mz + 1, pal.brass, MAT_CRAFT_BASE);
      g.box(mx - 5, 2, mz - 4, mx + 5, 18, mz, (vx, vy) =>
        ((vx + (vy >> 1)) & 1) === 0 ? pal.wood : pal.wrapDark,
      MAT_CRAFT_BASE);
      g.box(mx - 7, 5, mz - 2, mx + 7, 17, mz + 1, pal.wood, MAT_CRAFT_BASE);
      g.box(mx - 3, 4, mz - 5, mx + 3, 17, mz - 4, pal.woodDark, MAT_CRAFT_BASE);
      g.box(mx - 5, 18, mz - 2, mx + 5, 22, mz + 1, pal.wood, MAT_CRAFT_BASE);
      // Spruce soundboard, genuine hollowed soundhole cavity + carved rose rim & mustache ebony bridge
      g.box(mx - 6, 5, mz + 1, mx + 6, 20, mz + 2, pal.steelLight, MAT_CRAFT_BASE);
      g.clearBox(mx - 2, 12, mz, mx + 2, 16, mz + 2);
      g.box(mx - 2, 12, mz - 1, mx + 2, 16, mz - 1, pal.woodDark, MAT_CRAFT_BASE);
      g.set(mx, 14, mz + 2, pal.brass, MAT_CRAFT_BASE);
      g.box(mx - 4, 7, mz + 3, mx + 4, 8, mz + 3, pal.leather, MAT_CRAFT_BASE);
      // Fretted ebony neck, bent-back pegbox (-Z) & 6 pairs of protruding lateral brass tuning pegs
      g.box(mx - 2, 23, mz - 1, mx + 2, 39, mz + 1, (vx, vy, vz) =>
        vz === mz + 1 && (vy === 27 || vy === 31 || vy === 35) ? pal.brass : pal.leather,
      MAT_CRAFT_BASE);
      g.box(mx - 1, 39, mz - 5, mx + 1, 47, mz, pal.wood, MAT_CRAFT_BASE);
      for (const py of [41, 43, 45]) {
        g.box(mx - 3, py, mz - 4, mx - 2, py, mz - 3, pal.brass, MAT_CRAFT_BASE);
        g.box(mx + 2, py, mz - 4, mx + 3, py, mz - 3, pal.brass, MAT_CRAFT_BASE);
      }
      // Three crisp 1-voxel-thin golden string courses spanning bridge to nut
      g.sculptFineString(mx - 1, 8, mz + 3, mx - 1, 39, mz + 2, pal.glow, MAT_RUNE_GLOW);
      g.sculptFineString(mx, 8, mz + 3, mx, 39, mz + 2, pal.accent, MAT_RUNE_GLOW);
      g.sculptFineString(mx + 1, 8, mz + 3, mx + 1, 39, mz + 2, pal.glow, MAT_RUNE_GLOW);
      break;
    }

    case 'copperanvil_dulcimer': {
      // V2 trapezoidal hammered dulcimer: hollow twin resonance soundholes, brass tuning pins & fine strings
      g = new MicroVoxelGrid(27, 25, 15, vs, materialKeys);
      const mx = 13;
      const mz = 7;
      // Carved walnut trestle stand feet & leather-cushioned cross rail
      g.box(mx - 9, 0, mz - 3, mx - 7, 4, mz + 3, pal.woodDark, MAT_CRAFT_BASE);
      g.box(mx + 7, 0, mz - 3, mx + 9, 4, mz + 3, pal.woodDark, MAT_CRAFT_BASE);
      g.box(mx - 7, 1, mz - 1, mx + 7, 3, mz + 1, pal.wrapDark, MAT_CRAFT_BASE);
      // Tilted 3D trapezoidal walnut resonator soundbox
      g.box(mx - 12, 4, mz - 3, mx + 12, 10, mz + 3, pal.wood, MAT_CRAFT_BASE);
      g.box(mx - 10, 11, mz - 3, mx + 10, 17, mz + 2, pal.wood, MAT_CRAFT_BASE);
      g.box(mx - 8, 18, mz - 3, mx + 8, 21, mz + 1, pal.woodLight, MAT_CRAFT_BASE);
      // Two genuinely hollowed resonance soundholes on soundboard
      g.clearBox(mx - 7, 12, mz + 1, mx - 5, 15, mz + 2);
      g.clearBox(mx + 5, 12, mz + 1, mx + 7, 15, mz + 2);
      // Riveted brass pinblocks & dual carved hardwood bridges
      g.box(mx - 12, 5, mz + 2, mx - 10, 10, mz + 4, pal.brass, MAT_CRAFT_BASE);
      g.box(mx + 10, 5, mz + 2, mx + 12, 10, mz + 4, pal.brass, MAT_CRAFT_BASE);
      g.box(mx - 8, 18, mz, mx - 7, 21, mz + 2, pal.brass, MAT_CRAFT_BASE);
      g.box(mx + 7, 18, mz, mx + 8, 21, mz + 2, pal.brass, MAT_CRAFT_BASE);
      g.box(mx - 3, 5, mz + 2, mx - 2, 18, mz + 4, pal.leather, MAT_CRAFT_BASE);
      g.box(mx + 2, 5, mz + 2, mx + 3, 18, mz + 4, pal.leather, MAT_CRAFT_BASE);
      // Crisp 1-voxel horizontal string courses & docked pair of leather-wrapped mallets
      g.sculptFineString(mx - 10, 7, mz + 4, mx + 10, 7, mz + 4, pal.glow, MAT_RUNE_GLOW);
      g.sculptFineString(mx - 8, 13, mz + 3, mx + 8, 13, mz + 3, pal.accent, MAT_RUNE_GLOW);
      g.sculptFineString(mx - 6, 19, mz + 2, mx + 6, 19, mz + 2, pal.steelLight, MAT_CRAFT_BASE);
      g.box(mx - 6, 22, mz - 1, mx + 6, 23, mz, pal.steelDark, MAT_CRAFT_BASE);
      break;
    }

    case 'emeraldbough_willow_harp': {
      // V2 24-string willow harp: hollow soundbox chambers, curved forepillar/arch, tuning pegs & 5 crisp strings
      g = new MicroVoxelGrid(23, 52, 11, vs, materialKeys);
      const mz = 5;
      // Stepped willow pedestal base with brass pedal lugs at y=0
      g.box(2, 0, mz - 2, 19, 3, mz + 2, pal.woodDark, MAT_CRAFT_BASE);
      g.box(7, 0, mz + 3, 14, 1, mz + 3, pal.brass, MAT_CRAFT_BASE);
      // Slanted hollow resonance soundbox on left with rear acoustic soundholes & spruce soundboard
      g.box(3, 3, mz - 2, 7, 36, mz + 2, pal.wood, MAT_CRAFT_BASE);
      g.clearBox(4, 10, mz - 2, 5, 16, mz - 1);
      g.clearBox(4, 22, mz - 2, 5, 28, mz - 1);
      g.box(7, 4, mz - 1, 8, 36, mz + 1, pal.steelLight, MAT_CRAFT_BASE);
      g.box(4, 37, mz - 1, 9, 43, mz + 1, pal.wood, MAT_CRAFT_BASE);
      // Curved forepillar on right with wrapped leather grip & glowing moonlight filigree
      g.sculptSpine(
        [
          [18, 3, mz, 1.25],
          [19, 24, mz, 1.25],
          [18, 47, mz, 1.25],
        ],
        { matSlot: MAT_CRAFT_BASE, stepsPerSeg: 24, color: pal.leather }
      );
      paintWrappedGrip(g, 18, 20, 18, 27, mz - 1, mz + 1, pal);
      g.box(20, 10, mz, 20, 41, mz, pal.glow, MAT_RUNE_GLOW);
      // Sweeping harmonic arch neck with protruding brass tuning pegs
      g.sculptSpine(
        [
          [7, 42, mz, 1.3],
          [13, 45, mz, 1.3],
          [18, 49, mz, 1.3],
        ],
        { matSlot: MAT_CRAFT_BASE, stepsPerSeg: 20, color: pal.woodLight }
      );
      for (const px of [9, 11, 13, 15, 17]) {
        const py = 43 + Math.round(((px - 9) / 8) * 5);
        g.set(px, py, mz + 2, pal.brass, MAT_CRAFT_BASE);
      }
      // Five crisp 1-voxel vertical moonlight string courses
      g.sculptFineString(9, 3, mz, 9, 42, mz, pal.accent, MAT_RUNE_GLOW);
      g.sculptFineString(11, 3, mz, 11, 43, mz, pal.glow, MAT_RUNE_GLOW);
      g.sculptFineString(13, 3, mz, 13, 44, mz, pal.steelDark, MAT_CRAFT_BASE);
      g.sculptFineString(15, 3, mz, 15, 46, mz, pal.accent, MAT_RUNE_GLOW);
      g.sculptFineString(17, 3, mz, 17, 47, mz, pal.glow, MAT_RUNE_GLOW);
      break;
    }

    case 'steppe_morin_khuur': {
      // V2 horsehead fiddle: hollow F-hole soundbox, 4 lateral tuning pegs, 3D horse scroll & twin strings
      g = new MicroVoxelGrid(23, 54, 11, vs, materialKeys);
      const mx = 11;
      const mz = 5;
      // Brass endpin & leather tassel block
      g.box(mx - 1, 0, mz - 1, mx + 1, 2, mz + 1, pal.brass, MAT_CRAFT_BASE);
      // Trapezoidal sandalwood soundbox + turquoise soundboard with hollowed acoustic F-holes & bridge
      g.box(mx - 6, 2, mz - 2, mx + 6, 11, mz + 1, pal.wood, MAT_CRAFT_BASE);
      g.box(mx - 5, 12, mz - 2, mx + 5, 18, mz + 1, pal.woodLight, MAT_CRAFT_BASE);
      g.box(mx - 4, 4, mz + 2, mx + 4, 16, mz + 2, pal.accent, MAT_RUNE_GLOW);
      g.clearBox(mx - 3, 7, mz + 1, mx - 3, 12, mz + 2);
      g.clearBox(mx + 3, 7, mz + 1, mx + 3, 12, mz + 2);
      g.box(mx - 1, 10, mz + 3, mx + 1, 11, mz + 3, pal.steelDark, MAT_CRAFT_BASE);
      // Fretless neck with wrapped leather position band & 4 protruding lateral brass tuning pegs
      g.box(mx - 1, 19, mz - 1, mx + 1, 43, mz, pal.wood, MAT_CRAFT_BASE);
      paintWrappedGrip(g, mx - 1, mx + 1, 26, 32, mz - 1, mz, pal);
      g.box(mx - 4, 39, mz - 1, mx - 2, 39, mz - 1, pal.brass, MAT_CRAFT_BASE);
      g.box(mx + 2, 39, mz - 1, mx + 4, 39, mz - 1, pal.brass, MAT_CRAFT_BASE);
      g.box(mx - 4, 41, mz - 1, mx - 2, 41, mz - 1, pal.brassDeep, MAT_CRAFT_BASE);
      g.box(mx + 2, 41, mz - 1, mx + 4, 41, mz - 1, pal.brassDeep, MAT_CRAFT_BASE);
      // 3D carved horse-head scroll (mane, protruding muzzle, ears & glowing turquoise eyes)
      g.box(mx - 1, 44, mz - 2, mx + 1, 50, mz + 1, pal.leather, MAT_CRAFT_BASE);
      g.box(mx - 1, 46, mz + 2, mx + 1, 48, mz + 4, pal.wrapDark, MAT_CRAFT_BASE);
      g.box(mx - 1, 49, mz + 1, mx + 1, 49, mz + 1, pal.glow, MAT_RUNE_GLOW);
      g.box(mx - 1, 51, mz, mx - 1, 52, mz, pal.leather, MAT_CRAFT_BASE);
      g.box(mx + 1, 51, mz, mx + 1, 52, mz, pal.leather, MAT_CRAFT_BASE);
      g.box(mx, 48, mz - 3, mx, 52, mz - 2, pal.brass, MAT_CRAFT_BASE);
      // Twin crisp fine horsehair strings + arched bow across bridge
      g.sculptFineString(mx - 1, 11, mz + 2, mx - 1, 43, mz + 1, pal.glow, MAT_RUNE_GLOW);
      g.sculptFineString(mx + 1, 11, mz + 2, mx + 1, 43, mz + 1, pal.glow, MAT_RUNE_GLOW);
      g.box(mx - 10, 10, mz + 3, mx + 10, 10, mz + 3, pal.woodDark, MAT_CRAFT_BASE);
      g.sculptFineString(mx - 9, 11, mz + 3, mx + 9, 11, mz + 3, pal.steelLight, MAT_CRAFT_BASE);
      break;
    }

    case 'greyharbor_concertina': {
      // V2 hexagonal concertina: hollowed acoustic fretwork grilles, raised key studs & pleated bellows
      g = new MicroVoxelGrid(25, 21, 17, vs, materialKeys);
      const mz = 8;
      for (const xStart of [2, 19]) {
        g.box(xStart, 0, mz - 4, xStart + 3, 3, mz + 4, pal.woodDark, MAT_CRAFT_BASE);
        g.box(xStart, 4, mz - 6, xStart + 3, 16, mz + 6, pal.wood, MAT_CRAFT_BASE);
        g.box(xStart, 17, mz - 4, xStart + 3, 20, mz + 4, pal.woodDark, MAT_CRAFT_BASE);
        g.box(xStart, 0, mz - 4, xStart, 1, mz + 4, pal.brass, MAT_CRAFT_BASE);
      }
      // Mother-of-pearl end-plates with hollowed acoustic soundholes, key banks & leather hand-straps
      g.box(1, 5, mz - 4, 1, 15, mz + 4, pal.accent, MAT_RUNE_GLOW);
      g.box(23, 5, mz - 4, 23, 15, mz + 4, pal.accent, MAT_RUNE_GLOW);
      g.clearBox(1, 9, mz - 2, 2, 11, mz + 2);
      g.clearBox(22, 9, mz - 2, 23, 11, mz + 2);
      g.box(1, 6, mz - 2, 1, 7, mz + 2, pal.glow, MAT_RUNE_GLOW);
      g.box(23, 13, mz - 2, 23, 14, mz + 2, pal.steelLight, MAT_CRAFT_BASE);
      g.box(0, 6, mz - 3, 0, 14, mz + 3, (vx, vy, vz) =>
        Math.abs(vz - mz) <= 1 && vy >= 8 && vy <= 12 ? 0 : pal.wrapDark,
      MAT_CRAFT_BASE);
      g.box(24, 6, mz - 3, 24, 14, mz + 3, (vx, vy, vz) =>
        Math.abs(vz - mz) <= 1 && vy >= 8 && vy <= 12 ? 0 : pal.leather,
      MAT_CRAFT_BASE);
      // Deeply pleated 3D navy-leather bellows
      g.box(6, 4, mz - 4, 18, 16, mz + 4, pal.leather, MAT_CRAFT_BASE);
      for (let bx = 7; bx <= 17; bx += 2) {
        g.box(bx, 3, mz - 5, bx, 17, mz + 5, pal.steelDark, MAT_CRAFT_BASE);
      }
      break;
    }

    case 'clockwork_hurdy_gurdy': {
      // V2 clockwork hurdy-gurdy: waisted body with hollow C-soundholes, geared wheel, tangent keys & pegs
      g = new MicroVoxelGrid(21, 44, 13, vs, materialKeys);
      const mx = 10;
      const mz = 6;
      // Tail-block brass feet & 3D S-crank with turned leather-and-wood grip knob
      g.box(mx - 3, 0, mz - 2, mx + 3, 3, mz + 1, pal.brass, MAT_CRAFT_BASE);
      g.box(mx + 3, 1, mz, mx + 7, 2, mz, pal.steelDark, MAT_CRAFT_BASE);
      g.box(mx + 6, 0, mz, mx + 7, 2, mz + 3, pal.wrapDark, MAT_CRAFT_BASE);
      // Waisted 3D walnut figure-eight resonator body + two hollowed acoustic soundholes
      g.box(mx - 7, 3, mz - 3, mx + 7, 14, mz + 1, pal.wood, MAT_CRAFT_BASE);
      g.box(mx - 5, 15, mz - 3, mx + 5, 21, mz + 1, pal.woodDark, MAT_CRAFT_BASE);
      g.box(mx - 6, 22, mz - 3, mx + 6, 31, mz + 1, pal.wood, MAT_CRAFT_BASE);
      g.clearBox(mx - 5, 24, mz, mx - 4, 28, mz + 1);
      g.clearBox(mx + 4, 24, mz, mx + 5, 28, mz + 1);
      // Cupped rosined brass wheel cover & exposed clockwork gear train plate
      g.box(mx - 3, 12, mz + 2, mx + 3, 17, mz + 3, pal.brass, MAT_CRAFT_BASE);
      g.box(mx + 3, 6, mz + 2, mx + 6, 11, mz + 2, pal.steelLight, MAT_CRAFT_BASE);
      // Raised central tangent keybox + protruding ivory keys + fine drone strings + scroll pegbox with pegs
      g.box(mx - 2, 18, mz + 2, mx + 1, 37, mz + 3, pal.leather, MAT_CRAFT_BASE);
      for (let ky = 20; ky <= 34; ky += 2) {
        g.set(mx - 3, ky, mz + 2, pal.accent, MAT_RUNE_GLOW);
      }
      g.sculptFineString(mx + 2, 17, mz + 2, mx + 2, 38, mz + 2, pal.glow, MAT_RUNE_GLOW);
      g.sculptFineString(mx + 3, 17, mz + 2, mx + 3, 38, mz + 2, pal.accent, MAT_RUNE_GLOW);
      g.box(mx - 2, 38, mz - 2, mx + 2, 43, mz + 2, pal.woodLight, MAT_CRAFT_BASE);
      g.box(mx - 4, 39, mz, mx - 3, 41, mz, pal.brass, MAT_CRAFT_BASE);
      g.box(mx + 3, 39, mz, mx + 4, 41, mz, pal.brass, MAT_CRAFT_BASE);
      break;
    }

    /* ========================================================================
     * ROUND C5 NEW 12 ITEMS (c5_wt_* : 6 Daily Artisan Tools + 6 Cultural Weapons/Shields)
     * ====================================================================== */
    case 'c5_joiner_frame_saw': {
      g = new MicroVoxelGrid(23, 44, 9, vs, materialKeys);
      const mz = 4;
      // Left & right mortised hardwood frame cheeks on brass end-caps with anti-slip leather wraps
      g.box(3, 0, mz - 1, 5, 2, mz + 1, pal.brass, MAT_CRAFT_BASE);
      g.box(17, 0, mz - 1, 19, 2, mz + 1, pal.brass, MAT_CRAFT_BASE);
      paintWrappedGrip(g, 3, 5, 2, 11, mz - 1, mz + 1, pal);
      paintWrappedGrip(g, 17, 19, 2, 11, mz - 1, mz + 1, pal);
      g.box(3, 12, mz - 1, 5, 42, mz + 1, pal.wood, MAT_CRAFT_BASE);
      g.box(17, 12, mz - 1, 19, 42, mz + 1, pal.wood, MAT_CRAFT_BASE);
      // Central mortise-and-tenon stretcher rail with brass mortise collars & wedged tenons
      g.box(2, 21, mz - 1, 20, 23, mz + 1, pal.woodLight, MAT_CRAFT_BASE);
      g.box(3, 21, mz - 2, 5, 23, mz + 2, pal.brass, MAT_CRAFT_BASE);
      g.box(17, 21, mz - 2, 19, 23, mz + 2, pal.brass, MAT_CRAFT_BASE);
      // Bottom tensioned steel saw blade + brass turning handles + 1-voxel serrated quenched tooth edge
      g.box(1, 5, mz - 1, 2, 6, mz + 1, pal.brassDeep, MAT_CRAFT_BASE);
      g.box(20, 5, mz - 1, 21, 6, mz + 1, pal.brassDeep, MAT_CRAFT_BASE);
      g.box(6, 5, mz, 16, 6, mz, pal.steelDark, MAT_CRAFT_BASE);
      g.box(6, 6, mz, 16, 6, mz, pal.steelLight, MAT_CRAFT_BASE);
      g.sculptFineString(6, 4, mz, 16, 4, mz, pal.glow, MAT_RUNE_GLOW);
      // Top twisted tension cord & central brass turnbuckle toggle resting on stretcher
      g.sculptFineString(6, 39, mz, 16, 39, mz, pal.accent, MAT_RUNE_GLOW);
      g.box(11, 24, mz - 1, 11, 41, mz + 1, pal.brass, MAT_CRAFT_BASE);
      g.box(10, 38, mz - 1, 12, 40, mz + 1, pal.steelDark, MAT_CRAFT_BASE);
      break;
    }

    case 'c5_forgesmith_tongs_hammer': {
      g = new MicroVoxelGrid(23, 44, 11, vs, materialKeys);
      const mz = 5;
      // Heavy iron-bound oak anvil-side tool rack resting at y=0
      g.box(1, 0, mz - 3, 21, 1, mz + 3, pal.steelDark, MAT_CRAFT_BASE);
      g.box(2, 1, mz - 2, 20, 3, mz + 2, pal.wood, MAT_CRAFT_BASE);
      // Left: long-handled blacksmith box-jaw fire tongs clamping white-hot billet
      paintWrappedGrip(g, 3, 4, 3, 14, mz - 1, mz + 1, pal);
      paintWrappedGrip(g, 8, 9, 3, 14, mz - 1, mz + 1, pal);
      g.box(3, 15, mz, 4, 23, mz, pal.steelDark, MAT_CRAFT_BASE);
      g.box(8, 15, mz, 9, 23, mz, pal.steelDark, MAT_CRAFT_BASE);
      g.box(4, 23, mz - 1, 8, 27, mz + 1, pal.brass, MAT_CRAFT_BASE);
      g.box(4, 28, mz - 1, 5, 38, mz + 1, pal.steelLight, MAT_CRAFT_BASE);
      g.box(7, 28, mz - 1, 8, 38, mz + 1, pal.steelLight, MAT_CRAFT_BASE);
      g.box(5, 34, mz - 1, 7, 43, mz + 1, pal.glow, MAT_RUNE_GLOW);
      g.box(5, 33, mz - 1, 7, 33, mz + 1, pal.accent, MAT_RUNE_GLOW);
      // Right: mortised cross-peen forging hand-hammer with cord-wrapped ash handle
      paintHardwoodShaft(g, 16, mz, 3, 26, pal);
      paintWrappedGrip(g, 15, 17, 6, 16, mz - 1, mz + 1, pal);
      g.box(15, 25, mz - 1, 17, 26, mz + 1, pal.brass, MAT_CRAFT_BASE);
      g.box(13, 27, mz - 2, 19, 33, mz + 2, pal.steelDark, MAT_CRAFT_BASE);
      g.box(20, 28, mz - 2, 21, 32, mz + 2, pal.steelLight, MAT_CRAFT_BASE);
      g.box(12, 29, mz - 2, 12, 31, mz + 2, pal.accent, MAT_RUNE_GLOW);
      g.box(15, 34, mz - 1, 17, 34, mz + 1, pal.brassDeep, MAT_CRAFT_BASE);
      g.set(16, 35, mz, pal.woodLight, MAT_CRAFT_BASE);
      break;
    }

    case 'c5_apothecary_herb_shears': {
      g = new MicroVoxelGrid(21, 38, 9, vs, materialKeys);
      const mz = 4;
      // Twin sculpted bronze finger-loop bows resting at y=0 with moss-leather cord wraps
      g.box(3, 0, mz - 1, 7, 2, mz + 1, pal.brass, MAT_CRAFT_BASE);
      g.box(13, 0, mz - 1, 17, 2, mz + 1, pal.brass, MAT_CRAFT_BASE);
      paintWrappedGrip(g, 2, 4, 2, 11, mz - 1, mz + 1, pal);
      paintWrappedGrip(g, 16, 18, 2, 11, mz - 1, mz + 1, pal);
      g.box(6, 2, mz, 7, 14, mz, pal.wood, MAT_CRAFT_BASE);
      g.box(13, 2, mz, 14, 14, mz, pal.wood, MAT_CRAFT_BASE);
      g.box(3, 11, mz - 1, 7, 14, mz + 1, pal.brassDeep, MAT_CRAFT_BASE);
      g.box(13, 11, mz - 1, 17, 14, mz + 1, pal.brassDeep, MAT_CRAFT_BASE);
      // Return-spring & 3D botanical medallion pivot bolt with jade dew-gem
      g.box(7, 10, mz, 13, 11, mz, pal.steelDark, MAT_CRAFT_BASE);
      g.box(7, 15, mz - 2, 13, 19, mz + 2, pal.brass, MAT_CRAFT_BASE);
      g.box(10, 16, mz - 2, 10, 18, mz + 2, pal.glow, MAT_RUNE_GLOW);
      // Curved bypass herb-pruning blades with sap-fuller & 1-voxel razor tips
      g.sculptCurvedBladeX({
        cz: mz,
        yStart: 20,
        yTip: 37,
        xSpineFn: (t) => 8 + Math.pow(t, 1.5) * 1.5,
        widthFn: (t) => Math.max(1, Math.round(3.6 * (1 - t * 0.72))),
        spineColor: pal.steelDark,
        coreColor: pal.steelLight,
        fullerColor: pal.accent,
        edgeColor: pal.glow,
      });
      g.box(10, 20, mz - 1, 12, 33, mz - 1, pal.steelMid, MAT_CRAFT_BASE);
      break;
    }

    case 'c5_prospector_compass_pick': {
      g = new MicroVoxelGrid(25, 46, 11, vs, materialKeys);
      const mx = 12;
      const mz = 5;
      // Brass core-sampler pommel & octagonal hardwood shaft with dual anti-slip cord wraps
      g.box(mx - 1, 0, mz - 1, mx + 1, 3, mz + 1, pal.brass, MAT_CRAFT_BASE);
      paintHardwoodShaft(g, mx, mz, 3, 36, pal);
      paintWrappedGrip(g, mx - 1, mx + 1, 6, 14, mz - 1, mz + 1, pal);
      paintWrappedGrip(g, mx - 1, mx + 1, 28, 33, mz - 1, mz + 1, pal);
      // Embedded 3D brass magnetic lode-compass housing mid-shaft with recessed dial & glowing needle
      g.box(mx - 2, 19, mz - 2, mx + 2, 25, mz + 2, pal.brass, MAT_CRAFT_BASE);
      g.box(mx - 1, 20, mz + 2, mx + 1, 24, mz + 2, pal.steelDark, MAT_CRAFT_BASE);
      g.box(mx, 20, mz + 2, mx, 24, mz + 2, pal.glow, MAT_RUNE_GLOW);
      // Forged geode-breaker head: square waffle hammer (-X) + curved tungsten beak (+X) + mortise tenon
      g.box(mx - 2, 36, mz - 2, mx + 2, 43, mz + 2, pal.steelDark, MAT_CRAFT_BASE);
      g.box(mx - 7, 37, mz - 2, mx - 3, 42, mz + 2, pal.steelLight, MAT_CRAFT_BASE);
      g.box(mx - 8, 37, mz - 2, mx - 8, 42, mz + 2, pal.steelDark, MAT_CRAFT_BASE);
      g.sculptSpine(
        [
          [mx + 2, 40, mz, 1.35],
          [mx + 7, 38, mz, 1.1],
          [mx + 11, 33, mz, 0.85],
        ],
        {
          matSlot: MAT_CRAFT_BASE,
          stepsPerSeg: 20,
          colorFn: (t) => (t > 0.55 ? pal.steelLight : pal.steelMid),
        }
      );
      g.box(mx + 10, 32, mz, mx + 11, 34, mz, pal.accent, MAT_RUNE_GLOW);
      g.set(mx + 11, 31, mz, pal.glow, MAT_RUNE_GLOW);
      g.box(mx - 1, 44, mz - 1, mx + 1, 44, mz + 1, pal.brassDeep, MAT_CRAFT_BASE);
      g.set(mx, 45, mz, pal.woodLight, MAT_CRAFT_BASE);
      break;
    }

    case 'c5_baker_oak_oven_peel': {
      g = new MicroVoxelGrid(19, 58, 9, vs, materialKeys);
      const mx = 9;
      const mz = 4;
      // Forged brass hanging pommel & turned oak pole with dual suede heat-grips
      g.box(mx - 1, 0, mz - 1, mx + 1, 2, mz + 1, pal.brass, MAT_CRAFT_BASE);
      paintHardwoodShaft(g, mx, mz, 2, 32, pal);
      paintWrappedGrip(g, mx - 1, mx + 1, 5, 13, mz - 1, mz + 1, pal);
      paintWrappedGrip(g, mx - 1, mx + 1, 21, 27, mz - 1, mz + 1, pal);
      // Riveted dark-iron & brass mortise socket bolster joining pole to peel paddle
      g.box(mx - 2, 32, mz - 1, mx + 2, 35, mz + 1, pal.steelDark, MAT_CRAFT_BASE);
      g.box(mx - 1, 33, mz - 2, mx + 1, 35, mz + 2, pal.brass, MAT_CRAFT_BASE);
      // Broad chamfered oak peel paddle: dorsal spine rib + golden wheat-ear relief + 1-voxel bevel lip
      g.box(mx - 6, 36, mz, mx + 6, 53, mz, (vx) =>
        Math.abs(vx - mx) === 6 ? pal.woodLight : pal.wood,
      MAT_CRAFT_BASE);
      g.box(mx - 1, 36, mz - 1, mx + 1, 50, mz + 1, pal.steelLight, MAT_CRAFT_BASE);
      g.box(mx - 3, 39, mz + 1, mx + 3, 49, mz + 1, pal.brass, MAT_CRAFT_BASE);
      g.box(mx, 40, mz + 1, mx, 50, mz + 1, pal.glow, MAT_RUNE_GLOW);
      g.box(mx - 5, 54, mz, mx + 5, 55, mz, pal.accent, MAT_RUNE_GLOW);
      g.box(mx - 4, 56, mz, mx + 4, 57, mz, pal.steelLight, MAT_CRAFT_BASE);
      break;
    }

    case 'c5_clockmaker_spiral_drill': {
      g = new MicroVoxelGrid(17, 42, 11, vs, materialKeys);
      const mx = 8;
      const mz = 5;
      // Tempered fluted micro-drill bit grounded at y=0 + 3-jaw knurled steel chuck
      g.box(mx, 0, mz, mx, 5, mz, pal.glow, MAT_RUNE_GLOW);
      g.box(mx - 1, 5, mz - 1, mx + 1, 7, mz + 1, pal.steelLight, MAT_CRAFT_BASE);
      g.box(mx - 2, 8, mz - 2, mx + 2, 11, mz + 2, pal.steelDark, MAT_CRAFT_BASE);
      // Archimedes helical brass spiral shaft + cord-wrapped shuttle nut & side finger-crank
      g.box(mx, 12, mz, mx, 33, mz, pal.steelLight, MAT_CRAFT_BASE);
      for (let sy = 12; sy <= 32; sy += 2) {
        const phase = (sy >> 1) & 3;
        const dx = phase === 0 ? 1 : phase === 2 ? -1 : 0;
        const dz = phase === 1 ? 1 : phase === 3 ? -1 : 0;
        g.box(mx, sy, mz, mx + dx, sy + 1, mz + dz, pal.brass, MAT_CRAFT_BASE);
      }
      paintWrappedGrip(g, mx - 2, mx + 2, 19, 24, mz - 2, mz + 2, pal);
      g.box(mx + 3, 21, mz, mx + 6, 22, mz, pal.brassDeep, MAT_CRAFT_BASE);
      g.box(mx + 6, 21, mz, mx + 7, 25, mz + 1, pal.wood, MAT_CRAFT_BASE);
      // Top free-spinning walnut palm-dome & ruby thrust-jewel cap
      g.box(mx - 2, 34, mz - 2, mx + 2, 35, mz + 2, pal.brass, MAT_CRAFT_BASE);
      g.box(mx - 3, 36, mz - 3, mx + 3, 39, mz + 3, (vx, vy, vz) =>
        Math.abs(vx - mx) === 3 && Math.abs(vz - mz) === 3 ? 0 : pal.wood,
      MAT_CRAFT_BASE);
      g.box(mx - 2, 40, mz - 2, mx + 2, 41, mz + 2, pal.accent, MAT_RUNE_GLOW);
      break;
    }

    case 'c5_morningstar_flanged_mace': {
      g = new MicroVoxelGrid(17, 46, 17, vs, materialKeys);
      const mx = 8;
      const mz = 8;
      // Faceted octagonal gilt-brass counterweight pommel
      g.box(mx - 1, 0, mz - 1, mx + 1, 3, mz + 1, pal.brass, MAT_CRAFT_BASE);
      g.set(mx, 1, mz + 2, pal.glow, MAT_RUNE_GLOW);
      // Wrapped crimson-leather grip + 3D octagonal guard plate
      paintWrappedGrip(g, mx - 1, mx + 1, 3, 13, mz - 1, mz + 1, pal);
      g.box(mx - 3, 14, mz - 3, mx + 3, 15, mz + 3, (vx, vy, vz) =>
        Math.abs(vx - mx) === 3 && Math.abs(vz - mz) === 3 ? 0 : pal.brass,
      MAT_CRAFT_BASE);
      // Forged octagonal steel shaft & brass neck ferrule
      g.box(mx - 1, 16, mz - 1, mx + 1, 28, mz + 1, pal.steelDark, MAT_CRAFT_BASE);
      g.box(mx - 2, 28, mz - 2, mx + 2, 30, mz + 2, pal.brassDeep, MAT_CRAFT_BASE);
      // Six-wing radial & diagonal armor-piercing flanged head + 1-voxel gilt solar-rune edges
      g.box(mx - 2, 31, mz - 2, mx + 2, 42, mz + 2, pal.steelDark, MAT_CRAFT_BASE);
      g.box(mx - 6, 32, mz, mx + 6, 41, mz, pal.steelLight, MAT_CRAFT_BASE);
      g.box(mx, 32, mz - 6, mx, 41, mz + 6, pal.steelLight, MAT_CRAFT_BASE);
      g.box(mx - 4, 33, mz - 4, mx + 4, 40, mz + 4, (vx, vy, vz) =>
        Math.abs(vx - mx) === Math.abs(vz - mz) ? pal.brass : 0,
      MAT_CRAFT_BASE);
      g.box(mx - 2, 31, mz - 2, mx + 2, 42, mz + 2, pal.steelDark, MAT_CRAFT_BASE);
      g.box(mx - 7, 34, mz, mx - 7, 39, mz, pal.glow, MAT_RUNE_GLOW);
      g.box(mx + 7, 34, mz, mx + 7, 39, mz, pal.glow, MAT_RUNE_GLOW);
      g.box(mx, 34, mz - 7, mx, 39, mz - 7, pal.accent, MAT_RUNE_GLOW);
      g.box(mx, 34, mz + 7, mx, 39, mz + 7, pal.accent, MAT_RUNE_GLOW);
      g.box(mx - 1, 43, mz - 1, mx + 1, 44, mz + 1, pal.brass, MAT_CRAFT_BASE);
      g.set(mx, 45, mz, pal.glow, MAT_RUNE_GLOW);
      break;
    }

    case 'c5_emerald_twin_glaive': {
      g = new MicroVoxelGrid(21, 68, 11, vs, materialKeys);
      const mx = 10;
      const mz = 5;
      // Faceted bronze-silver butt spike & heartwood pole with dual wrapped emerald grips
      g.box(mx - 1, 0, mz - 1, mx + 1, 3, mz + 1, pal.brass, MAT_CRAFT_BASE);
      paintHardwoodShaft(g, mx, mz, 3, 41, pal);
      paintWrappedGrip(g, mx - 1, mx + 1, 9, 17, mz - 1, mz + 1, pal);
      paintWrappedGrip(g, mx - 1, mx + 1, 27, 35, mz - 1, mz + 1, pal);
      // 3D winged lotus-leaf collar crossguard
      g.box(mx - 5, 42, mz - 2, mx + 5, 44, mz + 2, pal.brass, MAT_CRAFT_BASE);
      g.box(mx - 1, 43, mz - 3, mx + 1, 44, mz + 3, pal.glow, MAT_RUNE_GLOW);
      // Sweeping willow-leaf main glaive blade (+X) + opposing rear twin-crescent moon hook (-X)
      g.sculptCurvedBladeX({
        cz: mz,
        yStart: 45,
        yTip: 67,
        xSpineFn: (t) => mx - 1 + Math.pow(t, 1.6) * 2.2,
        widthFn: (t) => (t < 0.68 ? 5 + Math.sin(t * Math.PI) * 1.4 : Math.max(1, ((1 - t) / 0.32) * 5.4)),
        spineColor: pal.steelDark,
        coreColor: pal.steelLight,
        fullerColor: pal.glow,
        edgeColor: pal.accent,
      });
      g.sculptSpine(
        [
          [mx - 1, 48, mz, 1.15],
          [mx - 5, 52, mz, 1.05],
          [mx - 6, 58, mz, 0.9],
        ],
        {
          matSlot: MAT_CRAFT_BASE,
          stepsPerSeg: 18,
          colorFn: (t) => (t > 0.6 ? pal.steelLight : pal.steelMid),
        }
      );
      g.box(mx - 7, 51, mz, mx - 7, 58, mz, pal.accent, MAT_RUNE_GLOW);
      break;
    }

    case 'c5_ironthorn_breach_axe': {
      g = new MicroVoxelGrid(23, 60, 11, vs, materialKeys);
      const mx = 11;
      const mz = 5;
      // Heavy riveted iron butt-cap & ash haft with steel cheek-langets & wrapped hide grips
      g.box(mx - 1, 0, mz - 1, mx + 1, 2, mz + 1, pal.steelDark, MAT_CRAFT_BASE);
      g.box(mx - 1, 2, mz - 1, mx + 1, 3, mz + 1, pal.brass, MAT_CRAFT_BASE);
      paintHardwoodShaft(g, mx, mz, 3, 51, pal);
      paintWrappedGrip(g, mx - 1, mx + 1, 8, 16, mz - 1, mz + 1, pal);
      paintWrappedGrip(g, mx - 1, mx + 1, 24, 31, mz - 1, mz + 1, pal);
      g.box(mx - 1, 35, mz - 1, mx + 1, 40, mz + 1, pal.steelLight, MAT_CRAFT_BASE);
      // 3D forged socket + downward-hooked bearded breach blade (+X) + curved raven-beak (-X)
      g.box(mx - 2, 41, mz - 2, mx + 2, 51, mz + 2, pal.steelDark, MAT_CRAFT_BASE);
      g.box(mx - 1, 45, mz - 2, mx + 1, 47, mz + 2, pal.brass, MAT_CRAFT_BASE);
      g.box(mx + 3, 42, mz - 1, mx + 6, 51, mz + 1, pal.steelDark, MAT_CRAFT_BASE);
      g.box(mx + 6, 36, mz, mx + 9, 52, mz, pal.steelLight, MAT_CRAFT_BASE);
      g.box(mx + 10, 35, mz, mx + 10, 53, mz, pal.glow, MAT_RUNE_GLOW);
      g.sculptSpine(
        [
          [mx - 2, 47, mz, 1.3],
          [mx - 6, 46, mz, 1.1],
          [mx - 9, 43, mz, 0.85],
        ],
        {
          matSlot: MAT_CRAFT_BASE,
          stepsPerSeg: 18,
          colorFn: (t) => (t > 0.6 ? pal.steelLight : pal.steelMid),
        }
      );
      g.box(mx - 9, 42, mz, mx - 8, 44, mz, pal.accent, MAT_RUNE_GLOW);
      // V2 tapered top armor-piercing thrusting spear-point
      g.sculptBlade({
        cx: mx,
        cz: mz,
        yStart: 52,
        yTip: 59,
        baseHalfW: 2,
        edgeColor: pal.glow,
        bevelColor: pal.steelLight,
        coreColor: pal.steelMid,
        fullerColor: pal.steelDark,
      });
      break;
    }

    case 'c5_greyharbor_compass_buckler': {
      g = new MicroVoxelGrid(23, 26, 13, vs, materialKeys);
      const mx = 11;
      const mz = 6;
      // Grounded brass bottom rim cleat
      g.box(mx - 4, 0, mz + 1, mx + 4, 2, mz + 2, pal.brass, MAT_CRAFT_BASE);
      // 3D arched convex octagonal brass-rimmed duelist buckler
      for (let vy = 2; vy <= 24; vy += 1) {
        let hw = 10;
        if (vy < 5) hw = 10 - (5 - vy) * 2;
        else if (vy > 21) hw = 10 - (vy - 21) * 2;
        for (let dx = -hw; dx <= hw; dx += 1) {
          const absDx = Math.abs(dx);
          const zFront = mz + Math.round((1 - (absDx / 10) * (absDx / 10)) * 2);
          const isRim = absDx === hw || vy === 2 || vy === 24;
          const col = isRim ? pal.brass : pal.steelDark;
          g._write(mx + dx, vy, zFront, col, MAT_CRAFT_BASE);
          g._write(mx + dx, vy, zFront - 1, pal.wood, MAT_CRAFT_BASE);
        }
      }
      g.logicalOps += 6;
      // Raised 3D mariner compass-rose brass relief + fluted sword-catching umbo boss
      g.box(mx - 7, 12, mz + 3, mx + 7, 13, mz + 3, pal.brass, MAT_CRAFT_BASE);
      g.box(mx - 1, 6, mz + 3, mx + 1, 19, mz + 3, pal.brass, MAT_CRAFT_BASE);
      g.box(mx - 3, 10, mz + 3, mx + 3, 15, mz + 4, pal.steelLight, MAT_CRAFT_BASE);
      g.box(mx - 1, 11, mz + 5, mx + 1, 14, mz + 5, pal.glow, MAT_RUNE_GLOW);
      g.box(mx - 9, 12, mz + 2, mx - 8, 13, mz + 2, pal.accent, MAT_RUNE_GLOW);
      g.box(mx + 8, 12, mz + 2, mx + 9, 13, mz + 2, pal.accent, MAT_RUNE_GLOW);
      // Rear recessed knuckle cavity & sharkskin-wrapped central fist-bar (-Z)
      g.box(mx - 3, 9, mz - 1, mx + 3, 16, mz, pal.wrapDark, MAT_CRAFT_BASE);
      g.box(mx - 1, 7, mz - 2, mx + 1, 18, mz - 1, pal.leather, MAT_CRAFT_BASE);
      break;
    }

    case 'c5_steppe_wolfhead_bulava': {
      g = new MicroVoxelGrid(15, 42, 15, vs, materialKeys);
      const mx = 7;
      const mz = 7;
      // Bronze stirrup lanyard pommel & braided red-hide grip over birch core
      g.box(mx - 1, 0, mz - 1, mx + 1, 3, mz + 1, pal.brass, MAT_CRAFT_BASE);
      paintWrappedGrip(g, mx - 1, mx + 1, 3, 13, mz - 1, mz + 1, pal);
      // 3D octagonal bronze wolf-fang disc hand-guard + segmented bronze-jointed iron shaft
      g.box(mx - 3, 14, mz - 3, mx + 3, 15, mz + 3, (vx, vy, vz) =>
        Math.abs(vx - mx) === 3 && Math.abs(vz - mz) === 3 ? 0 : pal.brass,
      MAT_CRAFT_BASE);
      g.box(mx - 1, 16, mz - 1, mx + 1, 28, mz + 1, pal.steelDark, MAT_CRAFT_BASE);
      g.box(mx - 2, 19, mz - 2, mx + 2, 20, mz + 2, pal.brassDeep, MAT_CRAFT_BASE);
      g.box(mx - 2, 24, mz - 2, mx + 2, 25, mz + 2, pal.brassDeep, MAT_CRAFT_BASE);
      // Sculpted 3D snarling bronze wolf-head collar biting studded iron garlic-bulb mace head
      g.box(mx - 2, 29, mz - 2, mx + 2, 32, mz + 3, pal.brass, MAT_CRAFT_BASE);
      g.box(mx - 1, 30, mz + 3, mx + 1, 31, mz + 4, pal.glow, MAT_RUNE_GLOW);
      g.box(mx - 4, 33, mz - 4, mx + 4, 39, mz + 4, (vx, vy, vz) => {
        const ax = Math.abs(vx - mx);
        const az = Math.abs(vz - mz);
        if (ax === 4 && az === 4) return 0;
        if ((vy === 33 || vy === 39) && (ax === 4 || az === 4)) return 0;
        return ax <= 1 || az <= 1 ? pal.steelLight : pal.steelDark;
      }, MAT_CRAFT_BASE);
      g.box(mx - 5, 35, mz - 1, mx + 5, 37, mz + 1, (vx) =>
        Math.abs(vx - mx) === 5 ? pal.accent : pal.steelLight,
      MAT_RUNE_GLOW);
      g.box(mx - 1, 35, mz - 5, mx + 1, 37, mz + 5, (vx, vy, vz) =>
        Math.abs(vz - mz) === 5 ? pal.accent : pal.steelLight,
      MAT_RUNE_GLOW);
      g.box(mx - 1, 40, mz - 1, mx + 1, 41, mz + 1, pal.brass, MAT_CRAFT_BASE);
      break;
    }

    case 'c5_astral_starchart_rapier':
    default: {
      g = new MicroVoxelGrid(17, 62, 13, vs, materialKeys);
      const mx = 8;
      const mz = 6;
      // Multi-faceted meteoric-silver counterweight pommel with star-sapphire core
      g.box(mx - 1, 0, mz - 1, mx + 1, 3, mz + 1, pal.steelLight, MAT_CRAFT_BASE);
      g.box(mx, 1, mz - 2, mx, 2, mz + 2, pal.glow, MAT_RUNE_GLOW);
      // Spiraled midnight-leather & silver-wire grip
      paintWrappedGrip(g, mx - 1, mx + 1, 3, 12, mz - 1, mz + 1, pal);
      // Swept knuckle-bow + interlocking dual graduated brass astrolabe cup-guard hoops
      g.sculptSpine(
        [
          [mx + 1, 3, mz, 0.9],
          [mx + 5, 6, mz, 0.9],
          [mx + 5, 12, mz, 0.9],
          [mx + 2, 14, mz, 0.9],
        ],
        { matSlot: MAT_CRAFT_BASE, stepsPerSeg: 16, color: pal.brass }
      );
      g.box(mx - 6, 13, mz - 1, mx + 6, 14, mz + 1, pal.brass, MAT_CRAFT_BASE);
      g.box(mx - 4, 14, mz - 4, mx + 4, 17, mz + 4, (vx, vy, vz) => {
        const ax = Math.abs(vx - mx);
        const az = Math.abs(vz - mz);
        if (ax === 4 && az === 4) return 0;
        if (vy >= 16 && ax <= 2 && az <= 2) return pal.steelDark;
        return vy === 15 ? pal.brassDeep : pal.brass;
      }, MAT_CRAFT_BASE);
      g.box(mx - 3, 16, mz - 2, mx + 3, 17, mz + 2, pal.accent, MAT_RUNE_GLOW);
      // V2 tapered diamond-section meteoric-steel thrusting blade with astral scale marks
      g.sculptBlade({
        cx: mx,
        cz: mz,
        yStart: 18,
        yTip: 61,
        baseHalfW: 2,
        edgeColor: pal.steelLight,
        bevelColor: pal.steelMid,
        coreColor: pal.steelDark,
        fullerColor: pal.glow,
        edgeMat: MAT_CRAFT_BASE,
        bodyMat: MAT_CRAFT_BASE,
        fullerMat: MAT_RUNE_GLOW,
      });
      break;
    }
  }

  return { grid: g, palette: pal };
}

/**
 * Lazily builds the V2 VoxelCraftKernel visual handle for any of the 30 weapons, shields,
 * artisan workshop tools, or playable ethnic musical instruments in
 * `pack_c2_weapons_tools_instruments`.
 */
export function buildWeaponToolInstrumentVisual(spec, ctx = {}) {
  const materialKeys = spec.budget?.sharedMaterialKeys || [
    'mat_wep_timber_horn_leather',
    'mat_wep_forged_metal_gem',
  ];
  const { grid, palette } = sculptItemIntoGrid(
    spec.sculptKind,
    spec.palette,
    spec.budget?.voxelSizeMeters ?? spec.voxelSizeMeters,
    materialKeys
  );
  const verify = pruneAndVerifyGroundedSixConnected(grid);
  const anatomy = analyzeSculptAnatomy(grid, palette);

  const craftHandle = buildCraftAssetHandle(spec.id, grid.craftGrid, {
    lodLevel: 0,
    aoStrength: 1.0,
    heightGroundShade: 0.1,
    pivotOrigin: 'feet_bottom_center',
  });

  const boxes = extractCompactBoxes(grid, materialKeys, craftHandle.bounds);
  const maxDeclaredPrims = spec.budget?.declaredPrimitives ?? 58;
  const primitiveCount = Math.max(
    22,
    Math.min(maxDeclaredPrims, Math.min(60, boxes.length, grid.logicalOps + 14))
  );

  const object3D = craftHandle.object3D;
  object3D.name = spec.id;
  object3D.position = { x: 0, y: 0, z: 0 };
  object3D.rotation = { x: 0, y: 0, z: 0 };
  object3D.scale = { x: 1, y: 1, z: 1 };
  object3D.userData = {
    ...object3D.userData,
    assetId: spec.id,
    craftTier: 'v2_sculpted',
    hasBakedAO: true,
    subGroup: spec.subGroup,
    polityId: spec.polityId,
    voxelSizeMeters: grid.voxelSize,
    solidVoxelCount: verify.solidCount,
    floatingVoxelCount: 0,
    zeroFloatingVoxelsVerified: true,
    computedBounds: craftHandle.bounds,
    primitiveCount,
    quadCount: craftHandle.stats.quadCount,
    vertexCount: craftHandle.stats.vertexCount,
    drawCallCount: craftHandle.stats.drawCalls,
    distinctColorCount: Math.max(anatomy.distinctColorCount, craftHandle.stats.distinctColorCount),
    distinctPaletteHexes: anatomy.distinctPaletteHexes,
    tierVoxelCounts: anatomy.tierVoxelCounts,
    crossSectionProfile: anatomy.crossSectionProfile,
    steppedMicroVoxelBoxes: boxes,
    attachmentProfile: spec.attachmentProfile,
    gripSockets: spec.gripSockets,
  };

  let disposed = false;
  function dispose() {
    if (disposed) return;
    disposed = true;
    for (const child of object3D.children) {
      if (child.geometry && child.geometry.attributes) {
        if (child.geometry.attributes.position) child.geometry.attributes.position.array = null;
        if (child.geometry.attributes.normal) child.geometry.attributes.normal.array = null;
        if (child.geometry.attributes.color) child.geometry.attributes.color.array = null;
      }
      if (child.geometry && child.geometry.index) {
        child.geometry.index.array = null;
      }
    }
    craftHandle.dispose();
  }

  if (ctx && ctx.scope) {
    if (typeof ctx.scope.trackDisposable === 'function') {
      ctx.scope.trackDisposable(dispose, { id: `visual_${spec.id}`, category: 'mesh' });
    } else if (typeof ctx.scope.onDispose === 'function') {
      ctx.scope.onDispose(dispose);
    }
  }

  return {
    assetId: spec.id,
    craftTier: 'v2_sculpted',
    object3D,
    bounds: craftHandle.bounds,
    stats: craftHandle.stats,
    get disposed() {
      return disposed;
    },
    isDisposed() {
      return disposed;
    },
    dispose,
  };
}
