/**
 * @file src/content/packs/props_civic/city_enrichment_v2/w24_urb_crosswalk_flagstone_4m.js
 * Urban civic crosswalk tile (4.0m x 4.0m) sculpted at VS = 0.020:
 * dark recessed basalt cobblestone roadbed with raised, individually beveled
 * warm travertine/limestone crosswalk flagstones, crisp mortar channels,
 * subtle wheel-wear patina, and corner brass road studs.
 */
import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'mc_urb_crosswalk_flagstone_4m';
const VS = 0.020;

const DIM_X = 200;
const DIM_Y = 14;
const DIM_Z = 200;

const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_BRASS = 'brass';
const MAT_SOIL = 'soil';

const COL_BASALT_BASE = 0x353b42;
const COL_BASALT_DARK = 0x262a30;
const COL_BASALT_WORN = 0x4b525c;
const COL_CURB_TOP = 0x484e56;
const COL_TRAVERTINE_WARM = 0xcfb997;
const COL_TRAVERTINE_LIGHT = 0xdcc9a8;
const COL_TRAVERTINE_AGED = 0xb9a27f;
const COL_MORTAR = 0x463d33;
const COL_BRASS_MAIN = 0xc79a3b;
const COL_BRASS_BRIGHT = 0xe1bb5e;
const COL_BRASS_DARK = 0x8f6c25;

function hash2(a, b, seed = 13) {
  let h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function clampByte(v) {
  return v < 0 ? 0 : v > 255 ? 255 : v | 0;
}

function tint(hex, mulR, mulG = mulR, mulB = mulR) {
  const r = clampByte(Math.round(((hex >>> 16) & 255) * mulR));
  const g = clampByte(Math.round(((hex >>> 8) & 255) * mulG));
  const b = clampByte(Math.round((hex & 255) * mulB));
  return ((r << 16) | (g << 8) | b) >>> 0;
}

function mixHex(a, b, t) {
  const k = t < 0 ? 0 : t > 1 ? 1 : t;
  const r = clampByte(Math.round(((a >>> 16) & 255) * (1 - k) + ((b >>> 16) & 255) * k));
  const g = clampByte(Math.round(((a >>> 8) & 255) * (1 - k) + ((b >>> 8) & 255) * k));
  const bl = clampByte(Math.round((a & 255) * (1 - k) + (b & 255) * k));
  return ((r << 16) | (g << 8) | bl) >>> 0;
}

function placeBrassStud(grid, cx, cz) {
  const padR = 4;
  const studR = 2.6;
  for (let dz = -padR; dz <= padR; dz++) {
    for (let dx = -padR; dx <= padR; dx++) {
      const dist = Math.hypot(dx, dz);
      const x = cx + dx;
      const z = cz + dz;
      if (!grid.inBounds(x, 6, z)) continue;

      if (dist <= padR + 0.25) {
        const col = dist <= 3.1 ? COL_BASALT_DARK : COL_CURB_TOP;
        for (let y = 4; y <= 7; y++) grid.set(x, y, z, col, MAT_STONE);
      }

      if (dist <= studR + 0.25) {
        for (let y = 7; y <= 8; y++) {
          grid.set(x, y, z, dist > 2.0 ? COL_BRASS_DARK : COL_BRASS_MAIN, MAT_BRASS);
        }
        if (dist <= 1.85) {
          grid.set(x, 9, z, dist <= 0.9 ? COL_BRASS_BRIGHT : COL_BRASS_MAIN, MAT_BRASS);
        }
        if (dist <= 0.85) {
          grid.set(x, 10, z, COL_BRASS_BRIGHT, MAT_BRASS);
        }
      }
    }
  }
}

export function build(ctx = {}) {
  const grid = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VS,
    materialKeys: [MAT_STONE, MAT_ASHLAR, MAT_BRASS, MAT_SOIL],
  });

  const paintBasalt = paint('ashlar', COL_BASALT_BASE, { plane: 'xz', blockW: 10, blockD: 8, variance: 0.04, mortar: false });
  const paintTravertine = paint('ashlar', COL_TRAVERTINE_WARM, { plane: 'xz', blockW: 20, blockD: 26, variance: 0.035, mortar: false });
  const paintMortar = paint('plaster', COL_MORTAR, { plane: 'xz', variance: 0.04 });

  // Solid structural foundation (y = 0..3) so minY === 0 and zero floating parts.
  for (let z = 0; z < DIM_Z; z++) {
    for (let x = 0; x < DIM_X; x++) {
      const wearA = Math.exp(-((z - 70) * (z - 70)) / (2 * 10 * 10));
      const wearB = Math.exp(-((z - 130) * (z - 130)) / (2 * 10 * 10));
      const wear = Math.max(wearA, wearB);

      const subCol = ((x + z) & 7) === 0 ? COL_BASALT_DARK : COL_BASALT_BASE;
      for (let y = 0; y <= 3; y++) {
        grid.set(x, y, z, subCol, MAT_STONE);
      }

      // Recessed mortar/soil bedding (y = 4..5)
      const mCol = paintMortar(x, 4, z);
      grid.set(x, 4, z, mCol, MAT_SOIL);
      grid.set(x, 5, z, tint(mCol, 0.92), MAT_SOIL);

      // Border drainage gutter and raised basalt curb bands along Z=0..15 and Z=184..199
      if (z < 16 || z >= DIM_Z - 16) {
        const isOuterCurb = z < 8 || z >= DIM_Z - 8;
        const isGutter = (z >= 8 && z < 13) || (z >= DIM_Z - 13 && z < DIM_Z - 8);
        const curbBlock = Math.floor(x / 20);
        const curbJoint = (x % 20) === 0;
        const cbH = hash2(curbBlock, z < 16 ? 1 : 2, 31);
        const cbBase = tint(isOuterCurb ? COL_CURB_TOP : COL_BASALT_BASE, 0.92 + cbH * 0.16);

        if (isOuterCurb) {
          grid.set(x, 5, z, COL_BASALT_DARK, MAT_STONE);
          grid.set(x, 6, z, curbJoint ? COL_BASALT_DARK : cbBase, MAT_STONE);
          const edgeZ = z === 0 || z === 7 || z === DIM_Z - 1 || z === DIM_Z - 8;
          if (!curbJoint) {
            grid.set(x, 7, z, edgeZ ? tint(cbBase, 0.9) : cbBase, MAT_STONE);
            if (!edgeZ) {
              grid.set(x, 8, z, tint(cbBase, 1.06), MAT_ASHLAR);
            }
          }
        } else if (isGutter) {
          const gCol = (x % 16) === 0 ? COL_BASALT_DARK : tint(COL_BASALT_DARK, 0.95 + cbH * 0.14);
          grid.set(x, 5, z, gCol, MAT_STONE);
        } else {
          // Thin transition apron between gutter and cobble roadbed
          grid.set(x, 5, z, COL_BASALT_DARK, MAT_STONE);
          if ((x % 12) !== 0) grid.set(x, 6, z, tint(COL_BASALT_BASE, 0.96 + cbH * 0.12), MAT_STONE);
        }
        continue;
      }

      // Running-bond basalt cobblestone roadbed (y = 5..6, beveled individual cobbles)
      const rowH = 8;
      const colW = 10;
      const row = Math.floor(z / rowH);
      const lx = x + (row & 1) * 5;
      const col = Math.floor(lx / colW);
      const rx = lx % colW;
      const rz = z % rowH;
      const isMortarGap = rx === 0 || rz === 0;
      if (!isMortarGap) {
        const ch = hash2(col, row, 71);
        const warmShift = (ch - 0.5) * 0.08;
        let stoneCol = tint(paintBasalt(x, 5, z), 0.90 + ch * 0.22 + warmShift, 0.92 + ch * 0.20, 0.94 + ch * 0.18 - warmShift);
        if (wear > 0.25) {
          stoneCol = mixHex(stoneCol, COL_BASALT_WORN, wear * 0.42);
        }
        grid.set(x, 5, z, tint(stoneCol, 0.85), MAT_STONE);
        const isBevelEdge = rx === 1 || rx === colW - 1 || rz === 1 || rz === rowH - 1;
        if (!isBevelEdge) {
          grid.set(x, 6, z, stoneCol, MAT_STONE);
        }
      }
    }
  }

  // Raised, individually beveled warm travertine/limestone crosswalk flagstones (5 bold stripes)
  const stripeWidth = 22;
  const stripeGap = 16;
  const stripeCount = 5;
  const totalSpan = stripeCount * stripeWidth + (stripeCount - 1) * stripeGap;
  const startX = Math.floor((DIM_X - totalSpan) / 2); // 13
  const flagStartZ = 24;
  const flagEndZ = 175;
  const slabLen = 28;
  const slabJoint = 2;

  for (let s = 0; s < stripeCount; s++) {
    const sx0 = startX + s * (stripeWidth + stripeGap);
    const sx1 = sx0 + stripeWidth - 1;

    for (let z0 = flagStartZ; z0 <= flagEndZ; z0 += slabLen + slabJoint) {
      const z1 = Math.min(flagEndZ, z0 + slabLen - 1);
      if (z1 - z0 < 10) continue;

      const slabIdx = Math.floor((z0 - flagStartZ) / (slabLen + slabJoint));
      const sh = hash2(s, slabIdx, 193);
      const basePool = sh < 0.33 ? COL_TRAVERTINE_AGED : sh < 0.68 ? COL_TRAVERTINE_WARM : COL_TRAVERTINE_LIGHT;

      for (let z = z0; z <= z1; z++) {
        const wearA = Math.exp(-((z - 70) * (z - 70)) / (2 * 10 * 10));
        const wearB = Math.exp(-((z - 130) * (z - 130)) / (2 * 10 * 10));
        const wear = Math.max(wearA, wearB);

        const dzEdge = Math.min(z - z0, z1 - z);
        for (let x = sx0; x <= sx1; x++) {
          const dxEdge = Math.min(x - sx0, sx1 - x);
          const dEdge = Math.min(dxEdge, dzEdge);

          let flagCol = mixHex(basePool, paintTravertine(x, 7, z), 0.35);
          flagCol = tint(flagCol, 0.96 + sh * 0.08, 0.96 + sh * 0.07, 0.94 + sh * 0.06);
          if (wear > 0.2) {
            flagCol = mixHex(flagCol, 0x9b907f, wear * 0.45);
          }

          // Vertical riser grounded solidly into mortar bed
          grid.set(x, 5, z, tint(flagCol, 0.72), MAT_ASHLAR);
          grid.set(x, 6, z, tint(flagCol, 0.84), MAT_ASHLAR);

          if (dEdge >= 1) {
            grid.set(x, 7, z, tint(flagCol, 0.95), MAT_ASHLAR);
          } else {
            // Chamfered perimeter rim
            grid.set(x, 7, z, tint(flagCol, 0.86), MAT_ASHLAR);
          }

          // Raised flat plateau inside the 2-voxel bevel
          if (dEdge >= 2) {
            const topCol = wear > 0.48 && ((x + z) % 9 === 0) ? mixHex(flagCol, 0x8d8272, 0.35) : tint(flagCol, 1.05);
            grid.set(x, 8, z, topCol, MAT_ASHLAR);
          }
        }
      }
    }
  }

  // Subtle brass road studs at the 4 corners and flanking the crosswalk edges
  const studPositionsX = [startX - 5, startX + totalSpan + 4];
  const studPositionsZ = [flagStartZ - 3, 100, flagEndZ + 3];
  for (const sx of studPositionsX) {
    for (const sz of studPositionsZ) {
      placeBrassStud(grid, sx, sz);
    }
  }
  // Intermediate threshold studs along outer edge of stripes
  for (let s = 0; s < stripeCount - 1; s++) {
    const midX = startX + s * (stripeWidth + stripeGap) + stripeWidth + Math.floor(stripeGap / 2);
    placeBrassStud(grid, midX, flagStartZ - 3);
    placeBrassStud(grid, midX, flagEndZ + 3);
  }

  return buildCraftAssetHandle(entryId, grid, {
    lodLevel: ctx?.lodLevel ?? 0,
    aoStrength: 1.0,
    heightGroundShade: 0.08,
    pivotOrigin: 'feet_bottom_center',
  });
}

export const buildVisual = build;

export const entry = {
  id: entryId,
  name: 'Civic Crosswalk Flagstone (4m)',
  category: 'props_civic',
  voxelSizeMeters: VS,
  buildVisual: build,
  build,
  atomicSpec: {
    widthMeters: 4.0,
    depthMeters: 4.0,
    heightMeters: 0.22,
    materials: [MAT_STONE, MAT_ASHLAR, MAT_BRASS, MAT_SOIL],
    featureSummary: 'Recessed basalt cobblestone roadbed with raised beveled travertine crosswalk stripes, drainage curbs, wheel wear, and brass road studs.',
  },
};

export const entries = [entry];
export default build;
