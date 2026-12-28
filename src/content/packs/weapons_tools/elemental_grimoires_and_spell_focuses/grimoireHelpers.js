/**
 * @file src/content/packs/weapons_tools/elemental_grimoires_and_spell_focuses/grimoireHelpers.js
 * Shared micro-voxel sculpting primitives, canonical PBR semantic material keys,
 * open-codex shell helpers, and LOD1-safe 2-vox emissive sigil stampers for
 * pack_elemental_grimoires_and_spell_focuses.
 *
 * Strictly zero Three.js imports, zero matte_voxel fallbacks, zero static fluids,
 * and even-aligned 2-vox thickness invariants for 0.00% LOD0->LOD1 bounds drift.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import {
  MAT,
  boxVox,
  darken,
  discVox,
  mixShade,
  pEndgrain,
  pFabric,
  pGlaze,
  pLeather,
  pMetal,
  pScale,
  pStone,
  pTimber,
  setVox,
} from '../monster_race_arsenal/sculptHelpers.js';

export const MAT_FOLIAGE = 'foliage';

export {
  MAT,
  boxVox,
  darken,
  discVox,
  mixShade,
  pEndgrain,
  pFabric,
  pGlaze,
  pLeather,
  pMetal,
  pScale,
  pStone,
  pTimber,
  setVox,
};

/**
 * Allocates a scoped VoxelCraftGrid containing strictly canonical semantic material keys
 * (keeping active material count <= 8 so drawCalls stay strictly <= 8).
 */
export function createScopedGrid(dimX, dimY, dimZ, vs, materialKeys) {
  return new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: vs,
    materialKeys: [...materialKeys],
  });
}

/**
 * Stamps a strictly 6-connected 2x2x2-thick line between integer coordinates `a` and `b`
 * so filigree ribs, clasps, vines, and capacitor struts survive LOD1 2x2x2 pooling.
 */
export function line2Vox(g, a, b, colorFn, matKey) {
  const x0 = Math.round(a[0]);
  const y0 = Math.round(a[1]);
  const z0 = Math.round(a[2]);
  const x1 = Math.round(b[0]);
  const y1 = Math.round(b[1]);
  const z1 = Math.round(b[2]);
  const dist = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0));
  const steps = Math.max(1, dist * 2);
  let px = x0;
  let py = y0;
  let pz = z0;

  const stamp = (x, y, z) => {
    const c = typeof colorFn === 'function' ? colorFn(x, y, z) : colorFn;
    boxVox(g, x, y, z, x + 1, y + 1, z + 1, c, matKey);
  };

  stamp(px, py, pz);
  for (let i = 1; i <= steps; i += 1) {
    const t = i / steps;
    const nx = Math.round(x0 + (x1 - x0) * t);
    const ny = Math.round(y0 + (y1 - y0) * t);
    const nz = Math.round(z0 + (z1 - z0) * t);
    if (nx !== px) {
      px = nx;
      stamp(px, py, pz);
    }
    if (ny !== py) {
      py = ny;
      stamp(px, py, pz);
    }
    if (nz !== pz) {
      pz = nz;
      stamp(px, py, pz);
    }
  }
}

/**
 * Stamps a bold 2-vox wide, 2-vox deep XY-plane line onto an open book page surface,
 * respecting curved page depth `zFrontFn(x)` so emissive sigils sit cleanly flush AND
 * write into both `zf` and `zf - 1` so VoxelCraftKernel.downsample(2) retains emissive_rune
 * (dy=0, dz=0 tie-breaker priority!).
 */
export function stampPageLine(g, x0, y0, x1, y1, zFrontFn, colorFn, matKey = MAT.EMISSIVE, thick = 1, depth = 2) {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const steps = Math.max(2, Math.ceil(Math.hypot(dx, dy) * 2.5));
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const fx = Math.round(x0 + dx * t);
    const fy = Math.round(y0 + dy * t);
    for (let oy = 0; oy < thick; oy += 1) {
      for (let ox = 0; ox < thick; ox += 1) {
        const px = fx + ox;
        const py = fy + oy;
        if (px < 0 || px >= g.dimX || py < 0 || py >= g.dimY) continue;
        const zf = zFrontFn(px);
        const col = typeof colorFn === 'function' ? colorFn(px, py, t) : colorFn;
        for (let dz = 0; dz < depth; dz += 1) {
          setVox(g, px, py, zf - dz, col, matKey);
        }
      }
    }
  }
}

/**
 * Stamps a single 2x2-in-XY, 2-vox-deep-in-Z glowing rune dot onto a curved page face.
 */
export function stampPageNode(g, x, y, zFrontFn, color, matKey = MAT.EMISSIVE, size = 2, depth = 2) {
  const x0 = Math.round(x);
  const y0 = Math.round(y);
  for (let oy = 0; oy < size; oy += 1) {
    for (let ox = 0; ox < size; ox += 1) {
      const px = x0 + ox;
      const py = y0 + oy;
      if (px < 0 || px >= g.dimX || py < 0 || py >= g.dimY) continue;
      const zf = zFrontFn(px);
      for (let dz = 0; dz < depth; dz += 1) {
        setVox(g, px, py, zf - dz, color, matKey);
      }
    }
  }
}

/**
 * Stamps a curved XY-plane ring on an open page or front face with 2-vox Z-depth
 * so engraved brass meridians and rune circles stay unbroken at LOD1.
 */
export function stampPageRing(g, cx, cy, rIn, rOut, zFrontFn, colorFn, matKey, zOffset = 0, depth = 2) {
  const x0 = Math.max(0, Math.floor(cx - rOut - 1));
  const x1 = Math.min(g.dimX - 1, Math.ceil(cx + rOut + 1));
  const y0 = Math.max(0, Math.floor(cy - rOut - 1));
  const y1 = Math.min(g.dimY - 1, Math.ceil(cy + rOut + 1));
  for (let y = y0; y <= y1; y += 1) {
    for (let x = x0; x <= x1; x += 1) {
      const d = Math.hypot(x - cx, y - cy);
      if (d >= rIn && d <= rOut) {
        const ang = Math.atan2(y - cy, x - cx);
        const zf = zFrontFn(x) + zOffset;
        const col = typeof colorFn === 'function' ? colorFn(x, y, d, ang) : colorFn;
        for (let dz = 0; dz < depth; dz += 1) {
          setVox(g, x, y, zf - dz, col, matKey);
        }
      }
    }
  }
}

/**
 * Stamps a filled XY-plane disc onto a curved page face with customizable depth and offset.
 */
export function stampPageDisc(g, cx, cy, r, zFrontFn, colorFn, matKey, zOffset = 0, depth = 2) {
  const x0 = Math.max(0, Math.floor(cx - r - 1));
  const x1 = Math.min(g.dimX - 1, Math.ceil(cx + r + 1));
  const y0 = Math.max(0, Math.floor(cy - r - 1));
  const y1 = Math.min(g.dimY - 1, Math.ceil(cy + r + 1));
  for (let y = y0; y <= y1; y += 1) {
    for (let x = x0; x <= x1; x += 1) {
      const d = Math.hypot(x - cx, y - cy);
      if (d <= r) {
        const zf = zFrontFn(x) + zOffset;
        const col = typeof colorFn === 'function' ? colorFn(x, y, d) : colorFn;
        for (let dz = 0; dz < depth; dz += 1) {
          setVox(g, x, y, zf - dz, col, matKey);
        }
      }
    }
  }
}

/**
 * Computes curved open-codex Z profile (`zCover` back board, `zPageFront` open face)
 * across an even-width grid centered at `cx = (dimX - 1) * 0.5`.
 */
export function makeOpenBookProfile({ cx, maxHalfW, pageHalfW, baseCoverZ = 2, wingLift = 3.8, pageBaseThick = 4.4, pageArch = 4.8, maxZ = 13 }) {
  const zCoverFloat = (x) => {
    const adx = Math.abs(x - cx);
    const wingT = Math.min(1, adx / Math.max(1, maxHalfW));
    return baseCoverZ + wingT * wingLift;
  };
  const zCoverFn = (x) => Math.round(zCoverFloat(x));
  const zPageFrontFn = (x) => {
    const adx = Math.abs(x - cx);
    const zcf = zCoverFloat(x);
    const pageT = Math.min(1, adx / Math.max(1, pageHalfW));
    const arch = adx <= 1.0 ? 0 : Math.sin(Math.pow(pageT, 0.72) * Math.PI) * pageArch;
    return Math.min(maxZ, Math.round(zcf + pageBaseThick + arch));
  };
  return { zCoverFn, zPageFrontFn };
}

/**
 * Organic bark grain painter running vertically along the spine and covers.
 */
export function livingBarkPainter(baseHex, fissureHex, highlightHex) {
  const f = pTimber(baseHex, 0.10);
  return (x, y, z) => {
    const ridge = Math.sin(x * 0.95 + Math.sin(y * 0.24) * 1.45 + z * 0.35);
    if (ridge < -0.68) return fissureHex;
    if (ridge > 0.74) return mixShade(f(x, y, z), highlightHex, 0.38);
    return f(x, y, z);
  };
}

/**
 * Scorched parchment painter warming & charring smoothly toward outer page borders.
 */
export function scorchedParchmentPainter(coreHex, warmHex, charHex, cx, halfW, yMid, halfH) {
  const f = pFabric(coreHex, 0.06);
  return (x, y, z) => {
    const ex = Math.abs(x - cx) / Math.max(1, halfW);
    const ey = Math.abs(y - yMid) / Math.max(1, halfH);
    const edge = Math.max(ex, ey);
    if (edge > 0.90) return mixShade(warmHex, charHex, Math.min(1, (edge - 0.90) / 0.12));
    if (edge > 0.76) return mixShade(f(x, y, z), warmHex, (edge - 0.76) / 0.16);
    if (Math.abs(x - cx) < 3.4) return mixShade(f(x, y, z), warmHex, 0.42);
    return f(x, y, z);
  };
}

/**
 * Hammered copper painter combining warm rose-bronze sheen with subtle horizontal tool marks.
 */
export function copperPlatePainter(baseHex, brightHex, darkHex) {
  const f = pMetal(baseHex, 0.08);
  return (x, y, z) => {
    const beat = Math.sin(x * 0.85 + Math.cos(y * 0.75) * 1.3);
    if (beat > 0.72) return mixShade(f(x, y, z), brightHex, 0.32);
    if (beat < -0.74) return mixShade(f(x, y, z), darkHex, 0.32);
    return f(x, y, z);
  };
}

/**
 * Velvet star-chart / midnight-stained page painter with subtle woven warp shade.
 */
export function midnightVellumPainter(baseHex, midHex, edgeHex, cx, halfW, yMid, halfH) {
  const f = pFabric(baseHex, 0.07);
  return (x, y, z) => {
    const d = Math.max(Math.abs(x - cx) / Math.max(1, halfW), Math.abs(y - yMid) / Math.max(1, halfH));
    if (d > 0.84) return mixShade(midHex, edgeHex, (d - 0.84) / 0.18);
    const weave = ((Math.floor(x / 2) + Math.floor(y / 2)) & 1) === 0 ? 0.0 : 0.16;
    return mixShade(f(x, y, z), midHex, weave);
  };
}
