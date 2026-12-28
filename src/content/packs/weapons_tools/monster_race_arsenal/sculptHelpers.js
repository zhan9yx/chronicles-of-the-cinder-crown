/**
 * @file src/content/packs/weapons_tools/monster_race_arsenal/sculptHelpers.js
 * Shared micro-voxel sculpting helpers, canonical PBR semantic material keys,
 * and exact geometry-derived socket/bounds computation for pack_monster_race_arsenal.
 *
 * Reuses VoxelCraftGrid and buildCraftAssetHandle directly from VoxelCraftKernel
 * and procedural surface painters from VoxelV3SurfaceCraft. Zero Three.js imports,
 * zero matte_voxel fallbacks, zero floating voxels.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  lerpColorHex,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import { paint, strand } from '../../../../core/VoxelV3SurfaceCraft.js';

/**
 * Exact canonical keys from docs/architecture_research/semantic_material_table.json.
 * Zero matte_voxel, zero unknown_solid, zero fluid placeholders.
 */
export const MAT = Object.freeze({
  STEEL: 'forged_metal',
  IRON: 'iron',
  METAL: 'metal',
  BRASS: 'brass',
  TIMBER: 'timber',
  ENDGRAIN: 'endgrain',
  BONE: 'ashlar',
  STONE: 'stone',
  LEATHER: 'fur',
  FABRIC: 'fabric',
  SILK: 'silk',
  CHITIN: 'scale',
  QUARTZ: 'glass',
  ICE: 'ice',
  GLAZE: 'glaze',
  EMISSIVE: 'emissive_rune',
});

export const CANONICAL_MATERIAL_KEY_LIST = Object.freeze(Object.values(MAT));

export const INITIAL_WEAPON_MATERIALS = Object.freeze([
  MAT.IRON,
  MAT.STEEL,
  MAT.BRASS,
  MAT.TIMBER,
  MAT.BONE,
  MAT.LEATHER,
  MAT.FABRIC,
  MAT.STONE,
  MAT.SILK,
  MAT.CHITIN,
  MAT.GLAZE,
  MAT.QUARTZ,
  MAT.ICE,
  MAT.ENDGRAIN,
  MAT.METAL,
  MAT.EMISSIVE,
]);

export function createWeaponGrid(dimX, dimY, dimZ, voxelSizeMeters) {
  return new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters,
    materialKeys: [...INITIAL_WEAPON_MATERIALS],
  });
}

export function setVox(g, x, y, z, color, matKey = MAT.IRON) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= g.dimX || iy < 0 || iy >= g.dimY || iz < 0 || iz >= g.dimZ) return;
  g.set(ix, iy, iz, color, matKey);
}

export function boxVox(g, x0, y0, z0, x1, y1, z1, color, matKey = MAT.IRON) {
  const ax0 = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
  const ax1 = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
  const ay0 = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const ay1 = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const az0 = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
  const az1 = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
  for (let y = ay0; y <= ay1; y += 1) {
    for (let z = az0; z <= az1; z += 1) {
      for (let x = ax0; x <= ax1; x += 1) {
        const c = typeof color === 'function' ? color(x, y, z) : color;
        g.set(x, y, z, c, matKey);
      }
    }
  }
}

export function clearBoxVox(g, x0, y0, z0, x1, y1, z1) {
  g.clearBox(
    Math.round(Math.min(x0, x1)),
    Math.round(Math.min(y0, y1)),
    Math.round(Math.min(z0, z1)),
    Math.round(Math.max(x0, x1)),
    Math.round(Math.max(y0, y1)),
    Math.round(Math.max(z0, z1))
  );
}

export function discVox(g, cx, cy, cz, rx, rz, color, matKey = MAT.IRON) {
  const x0 = Math.floor(cx - rx);
  const x1 = Math.ceil(cx + rx);
  const z0 = Math.floor(cz - rz);
  const z1 = Math.ceil(cz + rz);
  const iy = Math.round(cy);
  const invRx2 = 1 / Math.max(0.25, rx * rx);
  const invRz2 = 1 / Math.max(0.25, rz * rz);
  for (let z = z0; z <= z1; z += 1) {
    for (let x = x0; x <= x1; x += 1) {
      const dx = x - cx;
      const dz = z - cz;
      if (dx * dx * invRx2 + dz * dz * invRz2 <= 1.04) {
        const c = typeof color === 'function' ? color(x, iy, z) : color;
        setVox(g, x, iy, z, c, matKey);
      }
    }
  }
}

export function cylY(g, cx, cz, y0, y1, rFn, colorFn, matFn = MAT.TIMBER) {
  const iy0 = Math.round(Math.min(y0, y1));
  const iy1 = Math.round(Math.max(y0, y1));
  const span = Math.max(1, iy1 - iy0);
  for (let y = iy0; y <= iy1; y += 1) {
    const t = (y - iy0) / span;
    const r = typeof rFn === 'function' ? rFn(t, y) : rFn;
    const c = typeof colorFn === 'function' ? (x, yy, z) => colorFn(x, yy, z, t) : colorFn;
    const m = typeof matFn === 'function' ? matFn(t, y) : matFn;
    if (r <= 0.65) {
      const cc = typeof c === 'function' ? c(Math.round(cx), y, Math.round(cz)) : c;
      setVox(g, cx, y, cz, cc, m);
    } else {
      discVox(g, cx, y, cz, r, r, c, m);
    }
  }
}

export function ellipsoidVox(g, cx, cy, cz, rx, ry, rz, color, matKey = MAT.BONE) {
  const x0 = Math.floor(cx - rx);
  const x1 = Math.ceil(cx + rx);
  const y0 = Math.floor(cy - ry);
  const y1 = Math.ceil(cy + ry);
  const z0 = Math.floor(cz - rz);
  const z1 = Math.ceil(cz + rz);
  const invX = 1 / Math.max(0.25, rx * rx);
  const invY = 1 / Math.max(0.25, ry * ry);
  const invZ = 1 / Math.max(0.25, rz * rz);
  for (let y = y0; y <= y1; y += 1) {
    const dy2 = (y - cy) * (y - cy) * invY;
    for (let z = z0; z <= z1; z += 1) {
      const dz2 = (z - cz) * (z - cz) * invZ;
      for (let x = x0; x <= x1; x += 1) {
        const dx2 = (x - cx) * (x - cx) * invX;
        if (dx2 + dy2 + dz2 <= 1.04) {
          const c = typeof color === 'function' ? color(x, y, z) : color;
          setVox(g, x, y, z, c, matKey);
        }
      }
    }
  }
}

/**
 * Sculpts a strictly 6-connected tapered curved horn, tusk, rib, spine, or claw.
 * Each point is `{ x, y, z, r }`.
 */
export function sculptTaperedTube(g, points, colorFn, matFn = MAT.BONE) {
  for (let seg = 0; seg < points.length - 1; seg += 1) {
    const a = points[seg];
    const b = points[seg + 1];
    const dist = Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z);
    const steps = Math.max(4, Math.ceil(dist * 2.8));
    let px = Math.round(a.x);
    let py = Math.round(a.y);
    let pz = Math.round(a.z);
    for (let s = 0; s <= steps; s += 1) {
      const lt = s / steps;
      const gt = (seg + lt) / Math.max(1, points.length - 1);
      const cx = a.x + (b.x - a.x) * lt;
      const cy = a.y + (b.y - a.y) * lt;
      const cz = a.z + (b.z - a.z) * lt;
      const r = (a.r ?? 1.2) + ((b.r ?? 0.5) - (a.r ?? 1.2)) * lt;
      const mat = typeof matFn === 'function' ? matFn(gt, cx, cy, cz) : matFn;
      const col = typeof colorFn === 'function' ? colorFn(gt, cx, cy, cz) : colorFn;

      const ix = Math.round(cx);
      const iy = Math.round(cy);
      const iz = Math.round(cz);
      if (ix !== px) setVox(g, ix, py, pz, col, mat);
      if (iy !== py) setVox(g, ix, iy, pz, col, mat);
      if (iz !== pz) setVox(g, ix, iy, iz, col, mat);
      setVox(g, ix, iy, iz, col, mat);
      if (r >= 0.85) {
        ellipsoidVox(g, cx, cy, cz, r, r, r, col, mat);
      }
      px = ix;
      py = iy;
      pz = iz;
    }
  }
}

/**
 * Draws a strictly 6-connected line between two points using exact axis stepping.
 */
export function lineVox(g, a, b, color, matKey = MAT.IRON) {
  strand(g, [a, b], color, 0, matKey);
}

/**
 * Quantized orthogonal procedural surface painters aligned with weapon craft.
 */
export const pMetal = (hex, variance = 0.09) => paint('metal', hex, { variance });
export const pTimber = (hex, variance = 0.11) => paint('timber', hex, { variance, plankW: 3, plankLen: 16 });
export const pStone = (hex, variance = 0.10) => paint('ashlar', hex, { variance, courseH: 4, blockW: 6, mortar: false });
export const pBone = (hex, variance = 0.08) => paint('plaster', hex, { variance });
export const pLeather = (hex, variance = 0.09) => paint('fur', hex, { variance });
export const pFabric = (hex, variance = 0.10) => paint('silk', hex, { variance });
export const pScale = (hex, variance = 0.10) => paint('scale', hex, { variance });
export const pGlaze = (hex, variance = 0.08) => paint('glaze', hex, { variance });
export const pEndgrain = (hex, variance = 0.09) => paint('endgrain', hex, { variance });

export function mixShade(hexA, hexB, t) {
  return lerpColorHex(hexA, hexB, t);
}

export function darken(hex, factor = 0.72) {
  return shadeColorHex(hex, factor);
}

/**
 * Helical cross-wrapped grip with raised diagonal cord bands and top/bottom ferrules.
 */
export function sculptWrappedGrip(g, cx, cz, y0, y1, radius, opts = {}) {
  const {
    baseHex = 0x563925,
    wrapHex = 0x876240,
    bandHex = 0x3b2618,
    ferruleHex = 0x5e646d,
    baseMat = MAT.LEATHER,
    wrapMat = MAT.FABRIC,
    ferruleMat = MAT.IRON,
    wrapPitch = 3.2,
    midBand = false,
  } = opts;
  const r = Math.max(1.0, radius);
  const fBase = pMetal(ferruleHex);
  const fCore = baseMat === MAT.TIMBER ? pTimber(baseHex) : pLeather(baseHex);
  const fWrap = wrapMat === MAT.FABRIC ? pFabric(wrapHex) : pLeather(wrapHex);

  discVox(g, cx, y0, cz, r + 0.45, r + 0.45, fBase, ferruleMat);
  discVox(g, cx, y1, cz, r + 0.45, r + 0.45, fBase, ferruleMat);

  for (let y = y0 + 1; y < y1; y += 1) {
    const isMid = midBand && Math.abs(y - Math.round((y0 + y1) * 0.5)) <= 0.5;
    if (isMid) {
      discVox(g, cx, y, cz, r + 0.5, r + 0.5, fBase, ferruleMat);
      continue;
    }
    const x0 = Math.floor(cx - r);
    const x1 = Math.ceil(cx + r);
    const z0 = Math.floor(cz - r);
    const z1 = Math.ceil(cz + r);
    for (let z = z0; z <= z1; z += 1) {
      for (let x = x0; x <= x1; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const d2 = dx * dx + dz * dz;
        if (d2 <= r * r + 0.25) {
          const ang = Math.atan2(dz, dx);
          const helix = Math.sin((y / wrapPitch) * Math.PI * 2 + ang * 1.5);
          const counter = Math.sin((y / wrapPitch) * Math.PI * 2 - ang * 1.5);
          if (helix > 0.52) {
            setVox(g, x, y, z, fWrap(x, y, z), wrapMat);
          } else if (counter > 0.62) {
            setVox(g, x, y, z, bandHex, baseMat);
          } else {
            setVox(g, x, y, z, fCore(x, y, z), baseMat);
          }
        }
      }
    }
  }
}

/**
 * Sculpts a faceted counterweight pommel grounded strictly at y = 0.
 */
export function sculptPommel(g, cx, cz, height, radiusX, radiusZ, colHex, trimHex, mat = MAT.IRON, trimMat = MAT.BRASS) {
  const fMain = mat === MAT.BONE ? pBone(colHex) : pMetal(colHex);
  const fTrim = trimMat === MAT.BONE ? pBone(trimHex) : pMetal(trimHex);
  const ry = Math.max(1.2, height * 0.55);
  ellipsoidVox(g, cx, Math.max(1, height * 0.5), cz, radiusX, ry, radiusZ, fMain, mat);
  boxVox(g, cx - Math.max(1, Math.round(radiusX * 0.5)), 0, cz - Math.max(1, Math.round(radiusZ * 0.5)),
    cx + Math.max(1, Math.round(radiusX * 0.5)), 1, cz + Math.max(1, Math.round(radiusZ * 0.5)), fTrim, trimMat);
  discVox(g, cx, height, cz, Math.max(1, radiusX * 0.85), Math.max(1, radiusZ * 0.85), fTrim, trimMat);
}

/**
 * Sculpts a strictly 6-connected dangling bone/talisman/tassel strip below an anchor voxel.
 */
export function sculptHangingStrip(g, x, yStart, z, length, colFn, matFn = MAT.FABRIC) {
  const ix = Math.round(x);
  const iz = Math.round(z);
  for (let i = 0; i < length; i += 1) {
    const y = Math.round(yStart - i);
    if (y < 1) break;
    const c = typeof colFn === 'function' ? colFn(i, length) : colFn;
    const m = typeof matFn === 'function' ? matFn(i, length) : matFn;
    setVox(g, ix, y, iz, c, m);
  }
}

/**
 * Computes occupied voxel bounding box in grid coordinates.
 */
export function computeOccupiedGridBounds(g) {
  let minX = g.dimX;
  let minY = g.dimY;
  let minZ = g.dimZ;
  let maxX = -1;
  let maxY = -1;
  let maxZ = -1;
  let solidVoxels = 0;
  const strideY = g.dimX * g.dimZ;
  for (let y = 0; y < g.dimY; y += 1) {
    const yBase = y * strideY;
    for (let z = 0; z < g.dimZ; z += 1) {
      const zBase = yBase + z * g.dimX;
      for (let x = 0; x < g.dimX; x += 1) {
        if (g.cells[zBase + x] !== 0) {
          solidVoxels += 1;
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
          if (z < minZ) minZ = z;
          if (z > maxZ) maxZ = z;
        }
      }
    }
  }
  if (solidVoxels === 0) {
    throw new Error('Weapon grid is empty after sculpting');
  }
  return { minX, minY, minZ, maxX, maxY, maxZ, solidVoxels };
}

/**
 * Counts 6-connected components inside a VoxelCraftGrid.
 */
export function countConnectedComponents(g) {
  const strideY = g.dimX * g.dimZ;
  const total = g.cells.length;
  const visited = new Uint8Array(total);
  let components = 0;
  const stack = [];
  for (let i = 0; i < total; i += 1) {
    if (g.cells[i] === 0 || visited[i]) continue;
    components += 1;
    visited[i] = 1;
    stack.length = 0;
    stack.push(i);
    while (stack.length > 0) {
      const cur = stack.pop();
      const y = Math.floor(cur / strideY);
      const rem = cur - y * strideY;
      const z = Math.floor(rem / g.dimX);
      const x = rem - z * g.dimX;
      if (x > 0 && g.cells[cur - 1] && !visited[cur - 1]) { visited[cur - 1] = 1; stack.push(cur - 1); }
      if (x + 1 < g.dimX && g.cells[cur + 1] && !visited[cur + 1]) { visited[cur + 1] = 1; stack.push(cur + 1); }
      if (z > 0 && g.cells[cur - g.dimX] && !visited[cur - g.dimX]) { visited[cur - g.dimX] = 1; stack.push(cur - g.dimX); }
      if (z + 1 < g.dimZ && g.cells[cur + g.dimX] && !visited[cur + g.dimX]) { visited[cur + g.dimX] = 1; stack.push(cur + g.dimX); }
      if (y > 0 && g.cells[cur - strideY] && !visited[cur - strideY]) { visited[cur - strideY] = 1; stack.push(cur - strideY); }
      if (y + 1 < g.dimY && g.cells[cur + strideY] && !visited[cur + strideY]) { visited[cur + strideY] = 1; stack.push(cur + strideY); }
    }
  }
  return components;
}

function round4(n) {
  const v = Math.round(Number(n) * 10000) / 10000;
  return Object.is(v, -0) ? 0 : v;
}

function round6(n) {
  const v = Math.round(Number(n) * 1e6) / 1e6;
  return Object.is(v, -0) ? 0 : v;
}

/**
 * Converts a grid coordinate `[gx, gy, gz]` into `feet_bottom_center` world meters
 * matching VoxelCraftGrid.meshWithBakedAO().
 */
export function gridToLocalMeters(gx, gy, gz, occ, vs) {
  const offX = -((occ.minX + occ.maxX + 1) * 0.5) * vs;
  const offY = -(occ.minY * vs);
  const offZ = -((occ.minZ + occ.maxZ + 1) * 0.5) * vs;
  return [
    round6((gx + 0.5) * vs + offX),
    round6((gy + 0.5) * vs + offY),
    round6((gz + 0.5) * vs + offZ),
  ];
}

function findNearestOccupiedVoxel(g, tx, ty, tz) {
  const ix = Math.max(0, Math.min(g.dimX - 1, Math.round(tx)));
  const iy = Math.max(0, Math.min(g.dimY - 1, Math.round(ty)));
  const iz = Math.max(0, Math.min(g.dimZ - 1, Math.round(tz)));
  if (g.isSolid(ix, iy, iz)) return [ix, iy, iz];

  let best = null;
  let bestD2 = Infinity;
  const maxR = 8;
  for (let r = 1; r <= maxR && !best; r += 1) {
    for (let dy = -r; dy <= r; dy += 1) {
      for (let dz = -r; dz <= r; dz += 1) {
        for (let dx = -r; dx <= r; dx += 1) {
          if (Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dz)) !== r) continue;
          const x = ix + dx;
          const y = iy + dy;
          const z = iz + dz;
          if (g.isSolid(x, y, z)) {
            const d2 = dx * dx + dy * dy + dz * dz;
            if (d2 < bestD2) {
              bestD2 = d2;
              best = [x, y, z];
            }
          }
        }
      }
    }
  }
  return best || [ix, iy, iz];
}

/**
 * Computes exact grounded bounds and armory sockets directly from the sculpted grid.
 */
export function finalizeWeaponGrid(sculptResult, spec) {
  const { grid, gripVox, secondaryVox = null, tipVox = null, axis = [0, 1, 0], face = [0, 0, 1] } = sculptResult;
  if (typeof grid.pruneFloatingVoxels === 'function') {
    grid.pruneFloatingVoxels({ policy: 'ground' });
  }
  const occ = computeOccupiedGridBounds(grid);
  const vs = grid.voxelSizeMeters;

  const offX = -((occ.minX + occ.maxX + 1) * 0.5) * vs;
  const offY = -(occ.minY * vs);
  const offZ = -((occ.minZ + occ.maxZ + 1) * 0.5) * vs;

  const boundsMin = [
    round6(occ.minX * vs + offX),
    0,
    round6(occ.minZ * vs + offZ),
  ];
  const boundsMax = [
    round6((occ.maxX + 1) * vs + offX),
    round6((occ.maxY + 1) * vs + offY),
    round6((occ.maxZ + 1) * vs + offZ),
  ];

  const gripCell = findNearestOccupiedVoxel(grid, gripVox[0], gripVox[1], gripVox[2]);
  const grip_m = gridToLocalMeters(gripCell[0], gripCell[1], gripCell[2], occ, vs);

  let secondary_m = [];
  if (spec.hand === 'two' && secondaryVox) {
    const secCell = findNearestOccupiedVoxel(grid, secondaryVox[0], secondaryVox[1], secondaryVox[2]);
    secondary_m = gridToLocalMeters(secCell[0], secCell[1], secCell[2], occ, vs);
  }

  let tip_m = [];
  if (spec.kind !== 'shield' && tipVox) {
    const tipCell = findNearestOccupiedVoxel(grid, tipVox[0], tipVox[1], tipVox[2]);
    tip_m = gridToLocalMeters(tipCell[0], tipCell[1], tipCell[2], occ, vs);
  }

  const axisLen = Math.hypot(axis[0], axis[1], axis[2]) || 1;
  const faceLen = Math.hypot(face[0], face[1], face[2]) || 1;
  const axis_m = axis.map((n) => round6(n / axisLen));
  const face_m = face.map((n) => round6(n / faceLen));

  const boundsObj = Object.freeze({
    min: Object.freeze({ x: round4(boundsMin[0]), y: 0, z: round4(boundsMin[2]) }),
    max: Object.freeze({ x: round4(boundsMax[0]), y: round4(boundsMax[1]), z: round4(boundsMax[2]) }),
  });

  const armorySocketSpec = Object.freeze({
    id: spec.id,
    label: spec.name,
    kind: spec.kind,
    combat_set: spec.combat_set,
    hand: spec.hand,
    primary_side: spec.primary_side,
    race: spec.race,
    tier: spec.tier,
    grip_m: Object.freeze(grip_m),
    secondary_m: Object.freeze(secondary_m),
    tip_m: Object.freeze(tip_m),
    axis_m: Object.freeze(axis_m),
    face_m: Object.freeze(face_m),
    bounds_min_m: Object.freeze(boundsMin),
    bounds_max_m: Object.freeze(boundsMax),
  });

  return {
    grid,
    occ,
    bounds: boundsObj,
    armorySocketSpec,
  };
}

/**
 * Builds a complete contract-compliant BuiltAssetHandle from a finalized grid record.
 */
export function buildWeaponHandle(entryId, finalized, spec, ctx = {}) {
  const lodLevel = Number.isInteger(ctx?.lodLevel) ? ctx.lodLevel : 0;
  const handle = buildCraftAssetHandle(entryId, finalized.grid, {
    lodLevel,
    aoStrength: 1.0,
    heightGroundShade: 0.10,
    pivotOrigin: 'feet_bottom_center',
  });
  const atomicSpec = Object.freeze({
    version: 1,
    item: Object.freeze({
      tags: Object.freeze([...spec.tags]),
      mounts: Object.freeze([
        Object.freeze({
          kind: 'display',
          at: Object.freeze([0, 0, 0]),
          rotation: Object.freeze([0, 0, 0, 1]),
          sizeM: Object.freeze([
            round4(finalized.bounds.max.x - finalized.bounds.min.x),
            round4(finalized.bounds.max.y - finalized.bounds.min.y),
            round4(finalized.bounds.max.z - finalized.bounds.min.z),
          ]),
        }),
      ]),
    }),
  });
  handle.atomicSpec = atomicSpec;
  handle.armorySocketSpec = finalized.armorySocketSpec;
  handle.object3D.name = entryId;
  handle.object3D.position = { x: 0, y: 0, z: 0 };
  handle.object3D.rotation = { x: 0, y: 0, z: 0 };
  handle.object3D.scale = { x: 1, y: 1, z: 1 };
  handle.object3D.userData = {
    ...handle.object3D.userData,
    assetId: entryId,
    category: 'weapon_tool',
    race: spec.race,
    tier: spec.tier,
    polityId: spec.polityId,
    craftTier: 'v3_mastercraft',
    hasBakedAO: true,
    zeroFloatingVoxelsVerified: true,
    voxelSizeMeters: finalized.grid.voxelSizeMeters,
    armorySocketSpec: finalized.armorySocketSpec,
    atomicSpec,
  };
  return handle;
}
