/**
 * @file src/content/packs/cultures/seasonal_festivals_and_fairs/festivalVoxelMesher.js
 * Pure-ESM V2 sculpted micro-voxel volume builder powered by `VoxelCraftKernel`
 * (`VoxelCraftGrid` + `buildCraftAssetHandle` 26-neighbor 4-corner Baked Vertex AO)
 * for `pack_c8_seasonal_festivals_and_fairs` (`domain: 'cultures'`).
 *
 * Enforces:
 * - Category-calibrated micro-voxel resolution:
 *   - `prop`: 0.034m (<= 0.035m craft ceiling)
 *   - `furnishing`: 0.04m (<= 0.05m craft ceiling)
 *   - `building`: 0.12m (<= 0.125m craft ceiling, submerged anti-float skirt originY = -0.84m)
 * - 6-connected BFS from bottom slice iy === 0 guaranteeing 0 floating voxels.
 * - Single vertex-colored shared material batch (declaredDrawCalls: 1, buffers.length === 1).
 * - 26-neighbor Baked Vertex AO + directional hemisphere & height-grounding shading (zero wall checker noise).
 * - Outward right-handed triangle winding across all 6 faces and deterministic ResourceScope dispose().
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  lerpColorHex,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';

export const FESTIVAL_PROP_VOXEL_M = 0.034;
export const FESTIVAL_FURN_VOXEL_M = 0.04;
export const FESTIVAL_BLD_VOXEL_M = 0.12;

export const SHARED_FESTIVAL_MATERIAL_KEY = 'voxel_cultures_seasonal_festival_shared';

export const FESTIVAL_SHARED_MATERIAL_KEYS = Object.freeze([
  SHARED_FESTIVAL_MATERIAL_KEY,
]);

export const FESTIVAL_PALETTE = Object.freeze({
  // Masonry, cobble, slate & architectural trim
  ashlarLight: 0xe4dac6,
  ashlarWarm: 0xd1c3aa,
  stoneMid: 0x8b8378,
  stoneDeep: 0x5d574f,
  slateBlue: 0x455061,
  slateDark: 0x2d3440,
  terracottaTile: 0xa84b31,
  brickWarm: 0x8f3d28,
  marbleSnow: 0xf4f2ed,

  // Timbers, bamboo, wicker & ropes
  oakDark: 0x3d2719,
  oakWarm: 0x6b452a,
  oakHoney: 0x99683f,
  pinePale: 0xc99f68,
  teakRich: 0x57341f,
  bambooFresh: 0x7da349,
  bambooDry: 0xc7ad6b,
  wickerTan: 0xc29859,
  hempRope: 0xd8be89,

  // Metals, bells & hardware
  ironForged: 0x2a2e35,
  steelGrey: 0x626c7a,
  bronzeAged: 0x7c5a2b,
  brassGold: 0xd4a23a,
  brassBright: 0xf2c957,
  copperRed: 0xb8562e,
  veinsilver: 0xd6e2f0,

  // Festive silks, buntings, canopies & carpets
  silkCrimson: 0xc92631,
  silkScarlet: 0xeb4438,
  silkCoral: 0xf4796b,
  silkPeach: 0xfab0a5,
  silkSaffron: 0xf29f24,
  silkSunYellow: 0xfad246,
  silkEmerald: 0x2c9458,
  silkJade: 0x52bd7a,
  silkAzure: 0x2675c4,
  silkSky: 0x5bb3f0,
  silkViolet: 0x6e44b8,
  silkPlum: 0x9c56c9,
  linenIvory: 0xf3ecdc,
  canvasCream: 0xe3d7be,

  // Blossoms, foliage, harvest crops & pine garlands
  leafDeep: 0x28592b,
  leafMeadow: 0x4a8c3f,
  leafSprout: 0x7ec452,
  pineNeedle: 0x1e472d,
  blossomPink: 0xf78da7,
  blossomRose: 0xe34b73,
  blossomLavender: 0xb589eb,
  blossomWhite: 0xfaf7f5,
  wheatGold: 0xe6b845,
  wheatStraw: 0xcfa03a,
  pumpkinOrange: 0xe86f1c,
  pumpkinDeep: 0xb84c12,
  berryHolly: 0xd6242a,

  // Lanterns, embers, fireworks, ice & liquids
  coalBlack: 0x1c1a18,
  emberRed: 0xc93518,
  flameOrange: 0xf7781e,
  lanternWarm: 0xffbf47,
  lanternCore: 0xfff099,
  lotusPinkGlow: 0xff8ab5,
  iceCrystal: 0xc8f0ff,
  iceAzure: 0x7ad4f7,
  iceDeepBlue: 0x3b8ec9,
  snowPure: 0xf7fbff,
  teaJade: 0x8fb865,
  teaAmber: 0xc7812c,
  juiceRuby: 0xb8213d,
  juiceCitrus: 0xf5b82e,
  aleAmber: 0xd48324,
  aleFoam: 0xf7f2e6,
  porridgeCream: 0xf2e5c6,
  porcelainWhite: 0xf0eee9,
  celadonGlaze: 0x8eb5a3,
});

const PROSPERITY_LUMINANCE_SCALE = Object.freeze({
  ruined: 0.82,
  weathered: 0.92,
  flourishing: 1.0,
  prosperous: 1.05,
});

function clampByte(v) {
  if (v <= 0) return 0;
  if (v >= 255) return 255;
  return v | 0;
}

export function modulateFestivalHex(hexColor, prosperityState = 'flourishing', variantSeed = 0) {
  const base = Number(hexColor) & 0xffffff;
  const lumScale = PROSPERITY_LUMINANCE_SCALE[prosperityState] ?? 1.0;
  const seedInt = Math.abs(Math.trunc(Number(variantSeed) || 0));
  const seedShift = seedInt === 0 ? 1.0 : 0.98 + (((seedInt * 2654435761) >>> 24) / 255) * 0.04;
  const factor = lumScale * seedShift;
  if (Math.abs(factor - 1.0) < 1e-4) {
    return base;
  }
  const r = clampByte(Math.round(((base >> 16) & 0xff) * factor));
  const g = clampByte(Math.round(((base >> 8) & 0xff) * factor));
  const b = clampByte(Math.round((base & 0xff) * factor));
  return (r << 16) | (g << 8) | b;
}

function countDistinctRgbFromFloatColors(colorArray) {
  const seen = new Set();
  for (let i = 0; i + 2 < colorArray.length; i += 3) {
    const r = Math.round(colorArray[i] * 255);
    const g = Math.round(colorArray[i + 1] * 255);
    const b = Math.round(colorArray[i + 2] * 255);
    seen.add((r << 16) | (g << 8) | b);
  }
  return seen.size;
}

function enforceOutwardRightHandedWinding(buf) {
  const pos = buf.positions;
  const nrm = buf.normals;
  const idx = buf.indices;
  for (let t = 0; t + 2 < idx.length; t += 3) {
    const i0 = idx[t] * 3;
    const i1 = idx[t + 1] * 3;
    const i2 = idx[t + 2] * 3;
    const ux = pos[i1] - pos[i0];
    const uy = pos[i1 + 1] - pos[i0 + 1];
    const uz = pos[i1 + 2] - pos[i0 + 2];
    const vx = pos[i2] - pos[i0];
    const vy = pos[i2 + 1] - pos[i0 + 1];
    const vz = pos[i2 + 2] - pos[i0 + 2];
    const cx = uy * vz - uz * vy;
    const cy = uz * vx - ux * vz;
    const cz = ux * vy - uy * vx;
    if (cx * nrm[i0] + cy * nrm[i0 + 1] + cz * nrm[i0 + 2] < 0) {
      const tmp = idx[t + 1];
      idx[t + 1] = idx[t + 2];
      idx[t + 2] = tmp;
    }
  }
}

/**
 * Accumulates V2 micro-voxel architectural & festive sculpting primitives on a scaled
 * integer grid (`subdiv = 2` for 0.034m/0.04m props & furnishings, `subdiv = 1` for 0.12m buildings).
 */
export function createFestivalVoxelCollector(nx = 24, ny = 24, nz = 24, options = {}) {
  const voxelSizeMeters =
    Number(options.voxelSizeMeters) > 0 ? Number(options.voxelSizeMeters) : FESTIVAL_FURN_VOXEL_M;
  const originY = Number.isFinite(options.originY) ? Number(options.originY) : 0;
  const isCompactProp = voxelSizeMeters < 0.038;
  const subdiv = Number.isInteger(options.subdiv) && options.subdiv >= 1
    ? options.subdiv
    : (voxelSizeMeters <= 0.05 ? 2 : 1);

  const gnx = nx * subdiv;
  const gny = ny * subdiv;
  const gnz = nz * subdiv;

  const ops = [];
  const dabs = [];
  const partTagSet = new Set();
  let boxPrimitiveCount = 0;

  function sc(v) {
    return Math.round(v * subdiv);
  }

  function addRawBox(
    gx0,
    gy0,
    gz0,
    gx1,
    gy1,
    gz1,
    hexColor,
    partTag = 'frame',
    pattern = null,
    altHex = null,
    countAsPrimitive = true
  ) {
    const ix0 = Math.max(0, Math.min(gnx, Math.round(gx0)));
    const iy0 = Math.max(0, Math.min(gny, Math.round(gy0)));
    const iz0 = Math.max(0, Math.min(gnz, Math.round(gz0)));
    const ix1 = Math.max(ix0, Math.min(gnx, Math.round(gx1)));
    const iy1 = Math.max(iy0, Math.min(gny, Math.round(gy1)));
    const iz1 = Math.max(iz0, Math.min(gnz, Math.round(gz1)));
    if (ix1 <= ix0 || iy1 <= iy0 || iz1 <= iz0) return;

    if (countAsPrimitive) boxPrimitiveCount += 1;
    ops.push({
      kind: 'fill',
      x0: ix0,
      y0: iy0,
      z0: iz0,
      x1: ix1,
      y1: iy1,
      z1: iz1,
      hexColor: Number(hexColor) & 0xffffff,
      altHex: altHex !== null && altHex !== undefined ? (Number(altHex) & 0xffffff) : null,
      pattern: pattern || null,
      partTag: partTag || 'frame',
    });
    if (partTag) partTagSet.add(`${partTag}`);
  }

  function addBox(
    x0,
    y0,
    z0,
    x1,
    y1,
    z1,
    hexColor,
    partTag = 'frame',
    pattern = null,
    altHex = null
  ) {
    const gx0 = sc(x0);
    const gy0 = sc(y0);
    const gz0 = sc(z0);
    const gx1 = sc(x1);
    const gy1 = sc(y1);
    const gz1 = sc(z1);
    if (gx1 <= gx0 || gy1 <= gy0 || gz1 <= gz0) return;

    const tag = String(partTag || 'frame');
    addRawBox(gx0, gy0, gz0, gx1, gy1, gz1, hexColor, tag, pattern, altHex, true);

    if (subdiv >= 2) {
      const spanX = gx1 - gx0;
      const spanY = gy1 - gy0;
      const spanZ = gz1 - gz0;

      if (tag.startsWith('wheel_')) {
        // Chamfer four corners of wooden parade wheels + brass hub cap
        for (const cx of [gx0, gx1 - 1]) {
          for (const cy of [gy0, gy1 - 1]) {
            ops.push({ kind: 'carve', x0: cx, y0: cy, z0: gz0, x1: cx + 1, y1: cy + 1, z1: gz1 });
          }
        }
        if (spanX >= 6 && spanY >= 6) {
          const midX = Math.floor((gx0 + gx1) * 0.5);
          const midY = Math.floor((gy0 + gy1) * 0.5);
          addRawBox(
            midX - 1,
            midY - 1,
            gz0,
            midX + 1,
            midY + 1,
            gz1,
            FESTIVAL_PALETTE.brassGold,
            tag,
            null,
            null,
            false
          );
        }
      } else if (
        !isCompactProp &&
        (tag.includes('awning') || tag.includes('canopy') || tag.includes('roof_eave')) &&
        spanX >= 10 &&
        spanZ >= 8 &&
        spanY >= 3
      ) {
        // Stepped upper crown bevel + broad fabric valance band
        ops.push({ kind: 'carve', x0: gx0, y0: gy1 - 1, z0: gz0, x1: gx0 + 1, y1: gy1, z1: gz1 });
        ops.push({ kind: 'carve', x0: gx1 - 1, y0: gy1 - 1, z0: gz0, x1: gx1, y1: gy1, z1: gz1 });
        const trimCol = altHex !== null && altHex !== undefined ? altHex : shadeColorHex(hexColor, 0.88);
        for (let sx = gx0 + 2; sx + 4 <= gx1 - 2; sx += 8) {
          if (gy0 - 1 >= 1) {
            addRawBox(sx, gy0 - 1, gz1 - 1, sx + 4, gy0, gz1, trimCol, tag, null, null, false);
          }
        }
      } else if (tag.includes('lantern') && spanX >= 3 && spanY >= 4 && spanZ >= 3) {
        addRawBox(gx0, gy1 - 1, gz0, gx1, gy1, gz1, FESTIVAL_PALETTE.oakDark, tag, null, null, false);
        addRawBox(gx0, gy0, gz0, gx1, gy0 + 1, gz1, FESTIVAL_PALETTE.brassGold, tag, null, null, false);
      } else if (
        (tag.includes('cask') || tag.includes('cauldron') || tag.includes('kettle') || tag.includes('jar')) &&
        spanX >= 6 &&
        spanZ >= 6 &&
        spanY >= 6
      ) {
        ops.push({ kind: 'carve', x0: gx0, y0: gy0, z0: gz0, x1: gx0 + 1, y1: gy1, z1: gz0 + 1 });
        ops.push({ kind: 'carve', x0: gx1 - 1, y0: gy0, z0: gz0, x1: gx1, y1: gy1, z1: gz0 + 1 });
        ops.push({ kind: 'carve', x0: gx0, y0: gy0, z0: gz1 - 1, x1: gx0 + 1, y1: gy1, z1: gz1 });
        ops.push({ kind: 'carve', x0: gx1 - 1, y0: gy0, z0: gz1 - 1, x1: gx1, y1: gy1, z1: gz1 });
      }
    }
  }

  function addOctSlab(
    y0,
    y1,
    cx,
    cz,
    rx,
    rz,
    hexColor,
    partTag = 'oct_platform',
    pattern = null,
    altHex = null
  ) {
    const gy0 = sc(y0);
    const gy1 = sc(y1);
    const gcx = sc(cx);
    const gcz = sc(cz);
    const radX = Math.max(2, sc(rx));
    const radZ = Math.max(2, sc(rz));
    if (subdiv === 1 || isCompactProp) {
      const cutX = Math.max(1, Math.round(radX * 0.25));
      const cutZ = Math.max(1, Math.round(radZ * 0.25));
      addRawBox(gcx - (radX - cutX), gy0, gcz - radZ, gcx + (radX - cutX), gy1, gcz + radZ, hexColor, partTag, pattern, altHex, true);
      addRawBox(gcx - radX, gy0, gcz - (radZ - cutZ), gcx + radX, gy1, gcz + (radZ - cutZ), hexColor, partTag, pattern, altHex, true);
      return;
    }

    // Smooth 3-step octagonal chamfered slab for large furnishing stages & firepits
    const c1x = Math.max(1, Math.round(radX * 0.44));
    const c1z = Math.max(1, Math.round(radZ * 0.44));
    const c2x = Math.max(c1x + 1, Math.round(radX * 0.74));
    const c2z = Math.max(c1z + 1, Math.round(radZ * 0.74));
    addRawBox(gcx - c1x, gy0, gcz - radZ, gcx + c1x, gy1, gcz + radZ, hexColor, partTag, pattern, altHex, true);
    addRawBox(gcx - radX, gy0, gcz - c1z, gcx + radX, gy1, gcz + c1z, hexColor, partTag, pattern, altHex, true);
    addRawBox(gcx - c2x, gy0, gcz - c2z, gcx + c2x, gy1, gcz + c2z, hexColor, partTag, pattern, altHex, false);
  }

  function carveBox(x0, y0, z0, x1, y1, z1, partTag = 'walkthrough_passage') {
    const ix0 = Math.max(0, Math.min(gnx, sc(x0)));
    const iy0 = Math.max(0, Math.min(gny, sc(y0)));
    const iz0 = Math.max(0, Math.min(gnz, sc(z0)));
    const ix1 = Math.max(ix0, Math.min(gnx, sc(x1)));
    const iy1 = Math.max(iy0, Math.min(gny, sc(y1)));
    const iz1 = Math.max(iz0, Math.min(gnz, sc(z1)));
    if (ix1 <= ix0 || iy1 <= iy0 || iz1 <= iz0) return;

    ops.push({
      kind: 'carve',
      x0: ix0,
      y0: iy0,
      z0: iz0,
      x1: ix1,
      y1: iy1,
      z1: iz1,
    });
    if (partTag) partTagSet.add(`${partTag}`);
  }

  function dab(ix, iy, iz, hexColor, partTag = 'festive_trim') {
    const x0 = sc(ix);
    const y0 = sc(iy);
    const z0 = sc(iz);
    const span = isCompactProp ? 1 : subdiv;
    for (let dy = 0; dy < span; dy += 1) {
      for (let dz = 0; dz < span; dz += 1) {
        for (let dx = 0; dx < span; dx += 1) {
          const x = x0 + dx;
          const y = y0 + dy;
          const z = z0 + dz;
          if (x < 0 || x >= gnx || y < 0 || y >= gny || z < 0 || z >= gnz) continue;
          dabs.push({
            x,
            y,
            z,
            hexColor: Number(hexColor) & 0xffffff,
          });
        }
      }
    }
    if (partTag) partTagSet.add(`${partTag}`);
  }

  function dabList(points, partTag = 'festive_trim') {
    for (let i = 0; i < points.length; i += 1) {
      const [x, y, z, col] = points[i];
      dab(x, y, z, col, partTag);
    }
  }

  return {
    nx: gnx,
    ny: gny,
    nz: gnz,
    subdiv,
    isCompactProp,
    voxelSizeMeters,
    originY,
    ops,
    dabs,
    partTagSet,
    get primitiveCount() {
      return boxPrimitiveCount;
    },
    addBox,
    addOctSlab,
    carveBox,
    dab,
    dabList,
  };
}

/**
 * 6-connected BFS seeded strictly from bottom slice iy === 0 on a VoxelCraftGrid.
 * Prunes any unsupported floating voxels and returns the count of pruned cells.
 */
export function pruneFloatingFestivalGrid(voxGrid) {
  const { dimX, dimY, dimZ, cells } = voxGrid;
  const strideZ = dimX;
  const strideY = dimX * dimZ;
  const total = cells.length;
  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  for (let iz = 0; iz < dimZ; iz += 1) {
    const zOff = iz * strideZ;
    for (let ix = 0; ix < dimX; ix += 1) {
      const idx = zOff + ix;
      if (cells[idx] !== 0) {
        visited[idx] = 1;
        queue[tail] = idx;
        tail += 1;
      }
    }
  }

  while (head < tail) {
    const curr = queue[head];
    head += 1;
    const iy = (curr / strideY) | 0;
    const rem = curr - iy * strideY;
    const iz = (rem / strideZ) | 0;
    const ix = rem - iz * strideZ;

    if (ix > 0) {
      const n = curr - 1;
      if (!visited[n] && cells[n] !== 0) { visited[n] = 1; queue[tail] = n; tail += 1; }
    }
    if (ix + 1 < dimX) {
      const n = curr + 1;
      if (!visited[n] && cells[n] !== 0) { visited[n] = 1; queue[tail] = n; tail += 1; }
    }
    if (iy > 0) {
      const n = curr - strideY;
      if (!visited[n] && cells[n] !== 0) { visited[n] = 1; queue[tail] = n; tail += 1; }
    }
    if (iy + 1 < dimY) {
      const n = curr + strideY;
      if (!visited[n] && cells[n] !== 0) { visited[n] = 1; queue[tail] = n; tail += 1; }
    }
    if (iz > 0) {
      const n = curr - strideZ;
      if (!visited[n] && cells[n] !== 0) { visited[n] = 1; queue[tail] = n; tail += 1; }
    }
    if (iz + 1 < dimZ) {
      const n = curr + strideZ;
      if (!visited[n] && cells[n] !== 0) { visited[n] = 1; queue[tail] = n; tail += 1; }
    }
  }

  let pruned = 0;
  for (let i = 0; i < total; i += 1) {
    if (cells[i] !== 0 && !visited[i]) {
      cells[i] = 0;
      pruned += 1;
    }
  }
  return pruned;
}

/**
 * Clean architectural & textile banding without 1-voxel wall checker noise.
 */
function resolveFestivalSurfaceColor(pattern, ix, iy, iz, op, baseHex, altHex, subdiv, isCompactProp) {
  if (!pattern || altHex === baseHex) return baseHex;
  const bandShift = isCompactProp ? 3 : (subdiv >= 2 ? 2 : 1);
  if (pattern === 'canopy_stripe_x') {
    return (((ix >> bandShift) & 1) === 0) ? baseHex : altHex;
  }
  if (pattern === 'canopy_stripe_z') {
    return (((iz >> bandShift) & 1) === 0) ? baseHex : altHex;
  }
  if (pattern === 'bunting_checker') {
    if (isCompactProp) {
      // Top-crown sunlit highlight vs main petal/pinwheel body for clean greedy merging
      const spanY = Math.max(1, op.y1 - op.y0);
      return (iy - op.y0 >= Math.floor(spanY * 0.62)) ? altHex : baseHex;
    }
    const bx = (ix >> bandShift);
    const bz = (iz >> bandShift);
    return (((bx * 3 + bz * 5) % 4) === 0) ? altHex : baseHex;
  }
  if (pattern === 'ashlar_course') {
    if (isCompactProp) {
      return (iy === op.y1 - 1) ? altHex : baseHex;
    }
    const courseH = 3 * subdiv;
    return ((iy - op.y0) % courseH === 0) ? altHex : baseHex;
  }
  if (pattern === 'wood_plank') {
    const plankW = (isCompactProp ? 4 : 2) * subdiv;
    return (((iz - op.z0) % plankW) === 0) ? altHex : baseHex;
  }
  if (pattern === 'ember_spark') {
    const spanY = Math.max(1, op.y1 - op.y0);
    return (iy - op.y0 < Math.floor(spanY * 0.45)) ? altHex : baseHex;
  }
  if (pattern === 'ice_facet') {
    // 3 clean vertical crystal strata instead of per-row gradient so large faces greedy-merge
    const spanY = Math.max(1, op.y1 - op.y0);
    const rel = (iy - op.y0) / spanY;
    if (rel < 0.34) return altHex;
    if (rel < 0.68) return lerpColorHex(altHex, baseHex, 0.5);
    return baseHex;
  }
  return baseHex;
}

/**
 * Rasterizes all structural boxes, walkthrough carvings, and festive dabs onto a
 * `VoxelCraftGrid`, verifies 6-connected ground/skirt anchoring, and runs `buildCraftAssetHandle`
 * for 26-neighbor 4-corner Baked Vertex AO greedy meshing.
 */
export function buildSingleBatchGreedyFestivalGeometry(collector, options = {}) {
  const { nx, ny, nz, subdiv = 1, isCompactProp = false, ops, dabs, partTagSet } = collector;
  const voxelSize =
    Number(options.voxelSizeMeters) > 0
      ? Number(options.voxelSizeMeters)
      : collector.voxelSizeMeters;
  const originY = Number.isFinite(options.originY) ? Number(options.originY) : collector.originY;
  const prosperityState = options.prosperityState || 'flourishing';
  const variantSeed = Number(options.variantSeed ?? 0);
  const lodLevel = Number(options.lodLevel ?? 0);
  const assetId = options.assetId || 'c8_fest_asset';

  const voxGrid = new VoxelCraftGrid(nx, ny, nz, {
    voxelSizeMeters: voxelSize,
    materialKeys: [SHARED_FESTIVAL_MATERIAL_KEY],
  });

  for (let i = 0; i < ops.length; i += 1) {
    const op = ops[i];
    if (op.kind === 'carve') {
      if (op.x1 > op.x0 && op.y1 > op.y0 && op.z1 > op.z0) {
        voxGrid.clearBox(op.x0, op.y0, op.z0, op.x1 - 1, op.y1 - 1, op.z1 - 1);
      }
      continue;
    }

    const modBase = modulateFestivalHex(op.hexColor, prosperityState, variantSeed);
    const modAlt =
      op.altHex !== null
        ? modulateFestivalHex(op.altHex, prosperityState, variantSeed)
        : modBase;

    for (let iy = op.y0; iy < op.y1; iy += 1) {
      for (let iz = op.z0; iz < op.z1; iz += 1) {
        for (let ix = op.x0; ix < op.x1; ix += 1) {
          const col = resolveFestivalSurfaceColor(
            op.pattern,
            ix,
            iy,
            iz,
            op,
            modBase,
            modAlt,
            subdiv,
            isCompactProp
          );
          voxGrid.set(ix, iy, iz, col, SHARED_FESTIVAL_MATERIAL_KEY);
        }
      }
    }
  }

  for (let d = 0; d < dabs.length; d += 1) {
    const pt = dabs[d];
    if (!voxGrid.inBounds(pt.x, pt.y, pt.z)) continue;
    const connected =
      voxGrid.isSolid(pt.x, pt.y, pt.z) ||
      voxGrid.isSolid(pt.x - 1, pt.y, pt.z) ||
      voxGrid.isSolid(pt.x + 1, pt.y, pt.z) ||
      voxGrid.isSolid(pt.x, pt.y - 1, pt.z) ||
      voxGrid.isSolid(pt.x, pt.y + 1, pt.z) ||
      voxGrid.isSolid(pt.x, pt.y, pt.z - 1) ||
      voxGrid.isSolid(pt.x, pt.y, pt.z + 1);
    if (connected) {
      const modHex = modulateFestivalHex(pt.hexColor, prosperityState, variantSeed);
      voxGrid.set(pt.x, pt.y, pt.z, modHex, SHARED_FESTIVAL_MATERIAL_KEY);
    }
  }

  const floatingVoxelsPruned = pruneFloatingFestivalGrid(voxGrid);

  const craftHandle = buildCraftAssetHandle(assetId, voxGrid, {
    lodLevel,
    aoStrength: 0.94,
    heightGroundShade: 0.11,
    pivotOrigin: 'feet_bottom_center',
  });

  const singleBuffer = craftHandle.object3D.buffers[0] || {
    materialKey: SHARED_FESTIVAL_MATERIAL_KEY,
    positions: new Float32Array(0),
    normals: new Float32Array(0),
    colors: new Float32Array(0),
    indices: new Uint16Array(0),
    vertexCount: 0,
    quadCount: 0,
    triangleCount: 0,
  };

  if (Math.abs(originY) > 1e-6 && singleBuffer.positions.length > 0) {
    const pos = singleBuffer.positions;
    for (let i = 1; i < pos.length; i += 3) {
      pos[i] = Math.round((pos[i] + originY) * 10000) / 10000;
    }
  }
  for (let i = 0; i < singleBuffer.positions.length; i += 1) {
    singleBuffer.positions[i] = Math.round(singleBuffer.positions[i] * 10000) / 10000;
  }

  enforceOutwardRightHandedWinding(singleBuffer);

  const distinctColors = countDistinctRgbFromFloatColors(singleBuffer.colors);
  singleBuffer.distinctColors = distinctColors;

  const computedBounds = {
    min: {
      x: Math.round(craftHandle.bounds.min.x * 10000) / 10000,
      y: Math.round((craftHandle.bounds.min.y + originY) * 10000) / 10000,
      z: Math.round(craftHandle.bounds.min.z * 10000) / 10000,
    },
    max: {
      x: Math.round(craftHandle.bounds.max.x * 10000) / 10000,
      y: Math.round((craftHandle.bounds.max.y + originY) * 10000) / 10000,
      z: Math.round(craftHandle.bounds.max.z * 10000) / 10000,
    },
  };

  const vertexCount = singleBuffer.vertexCount;
  const quadCount = singleBuffer.quadCount;
  const posArray = singleBuffer.positions;
  const normArray = singleBuffer.normals;
  const colArray = singleBuffer.colors;
  const idxArray = singleBuffer.indices;

  const geometry = {
    isBufferGeometry: true,
    type: 'GreedyMicroVoxelBufferGeometry',
    attributes: {
      position: { itemSize: 3, count: vertexCount, array: posArray },
      normal: { itemSize: 3, count: vertexCount, array: normArray },
      color: { itemSize: 3, count: vertexCount, array: colArray },
    },
    index: { itemSize: 1, count: idxArray.length, array: idxArray },
    vertexCount,
    quadCount,
    triangleCount: singleBuffer.triangleCount,
    distinctColors,
    disposed: false,
    dispose() {
      if (this.disposed) return;
      this.disposed = true;
      const emptyF32 = new Float32Array(0);
      const emptyU16 = new Uint16Array(0);
      this.attributes.position.array = emptyF32;
      this.attributes.normal.array = emptyF32;
      this.attributes.color.array = emptyF32;
      this.index.array = emptyU16;
      singleBuffer.positions = emptyF32;
      singleBuffer.normals = emptyF32;
      singleBuffer.colors = emptyF32;
      singleBuffer.indices = emptyU16;
    },
  };

  return {
    craftTier: craftHandle.craftTier,
    kernelStats: craftHandle.stats,
    primitiveCount: collector.primitiveCount,
    filledVoxelCount: craftHandle.stats.solidVoxels,
    floatingVoxelsPruned,
    zeroFloatingVoxelsVerified: floatingVoxelsPruned === 0,
    totalVertices: vertexCount,
    totalQuads: quadCount,
    totalTriangles: singleBuffer.triangleCount,
    distinctColors,
    drawCalls: vertexCount > 0 ? 1 : 0,
    voxelSizeMeters: craftHandle.stats.voxelSizeMeters,
    originY,
    computedBounds,
    partTags: Array.from(partTagSet),
    geometry,
    buffers: [singleBuffer],
  };
}

/**
 * Lazily constructs a V2 `v2_sculpted` single-draw-call BuiltAssetHandle with
 * 26-neighbor Baked Vertex AO and deterministic ResourceScope lifecycle cleanup.
 */
export function buildFestivalVisualHandle(entryId, recipeFn, ctx = {}) {
  const safeCtx = ctx && typeof ctx === 'object' ? ctx : {};
  const collector = recipeFn(safeCtx);
  const meshData = buildSingleBatchGreedyFestivalGeometry(collector, {
    assetId: entryId,
    voxelSizeMeters: collector.voxelSizeMeters,
    originY: collector.originY,
    prosperityState: safeCtx.prosperityState || 'flourishing',
    variantSeed: safeCtx.variantSeed ?? 0,
    lodLevel: safeCtx.lodLevel ?? 0,
  });

  const sharedMats =
    safeCtx.sharedMaterials && typeof safeCtx.sharedMaterials === 'object'
      ? safeCtx.sharedMaterials
      : {};
  const sharedMat = sharedMats[SHARED_FESTIVAL_MATERIAL_KEY] || {
    key: SHARED_FESTIVAL_MATERIAL_KEY,
    vertexColors: true,
    roughness: 0.54,
    metalness: 0.12,
  };

  const batchedMesh = {
    isObject3D: true,
    isMesh: true,
    type: 'GreedyMicroVoxelMesh',
    name: `${entryId}_mesh_0_${SHARED_FESTIVAL_MATERIAL_KEY}`,
    materialKey: SHARED_FESTIVAL_MATERIAL_KEY,
    material: sharedMat,
    geometry: meshData.geometry,
    castShadow: true,
    receiveShadow: true,
    disposed: false,
    dispose() {
      if (this.disposed) return;
      this.disposed = true;
      this.geometry.dispose();
    },
  };

  const buffers = meshData.buffers;
  const stats = Object.freeze({
    ...meshData.kernelStats,
    hasBakedAO: true,
    primitiveCount: meshData.primitiveCount,
    filledVoxelCount: meshData.filledVoxelCount,
    floatingVoxelsPruned: meshData.floatingVoxelsPruned,
    zeroFloatingVoxelsVerified: meshData.zeroFloatingVoxelsVerified,
    vertexCount: meshData.totalVertices,
    quadCount: meshData.totalQuads,
    triangleCount: meshData.totalTriangles,
    distinctColors: meshData.distinctColors,
    drawCalls: meshData.drawCalls,
    voxelSizeMeters: meshData.voxelSizeMeters,
    originY: meshData.originY,
    usesSmoothPrimitives: false,
  });

  const rootObject3D = {
    isObject3D: true,
    type: 'GreedyMicroVoxelFestivalGroup',
    name: entryId,
    assetId: entryId,
    craftTier: 'v2_sculpted',
    pivotOrigin: 'feet_bottom_center',
    position: { x: 0, y: 0, z: 0 },
    rotation: { x: 0, y: 0, z: 0 },
    scale: { x: 1, y: 1, z: 1 },
    bounds: meshData.computedBounds,
    partTags: meshData.partTags,
    buffers,
    stats,
    userData: {
      assetId: entryId,
      craftTier: 'v2_sculpted',
      hasBakedAO: true,
      stats,
    },
    children: [batchedMesh],
    disposed: false,
    dispose() {
      if (this.disposed) return;
      this.disposed = true;
      batchedMesh.dispose();
      buffers.length = 0;
    },
  };

  const scope = safeCtx.scope;
  let retainedHandle = null;
  if (scope && typeof scope.retain === 'function' && !scope.disposed) {
    const estimatedBytes =
      meshData.geometry.attributes.position.array.byteLength +
      meshData.geometry.attributes.normal.array.byteLength +
      meshData.geometry.attributes.color.array.byteLength +
      meshData.geometry.index.array.byteLength;
    retainedHandle = scope.retain(meshData.geometry, {
      id: `${entryId}:geom:0`,
      kind: 'geometry',
      estimatedGpuBytes: estimatedBytes,
      disposeFn: (geom) => geom.dispose(),
    });
  }

  let handleDisposed = false;
  const handle = {
    assetId: entryId,
    craftTier: 'v2_sculpted',
    stats,
    bounds: meshData.computedBounds,
    buffers,
    object3D: rootObject3D,
    get disposed() {
      return handleDisposed || rootObject3D.disposed;
    },
    dispose() {
      if (handleDisposed) return;
      handleDisposed = true;
      if (
        retainedHandle &&
        !retainedHandle.disposed &&
        typeof retainedHandle.release === 'function'
      ) {
        retainedHandle.release();
      }
      rootObject3D.dispose();
    },
  };

  if (scope && typeof scope.onDispose === 'function' && !scope.disposed) {
    scope.onDispose(() => {
      handleDisposed = true;
      rootObject3D.dispose();
    });
  }

  return handle;
}
