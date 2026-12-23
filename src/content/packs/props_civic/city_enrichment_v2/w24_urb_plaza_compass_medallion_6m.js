/**
 * @file src/content/packs/props_civic/city_enrichment_v2/w24_urb_plaza_compass_medallion_6m.js
 * Grand circular plaza compass medallion (6.0m diameter, 240x240 at VS = 0.025).
 * Features a stepped outer dark basalt curb ring, warm travertine field with
 * radial stone seams, vibrant cerulean-blue glazed ceramic inlay rings, and a
 * raised 3D relief brass 8-point compass rose with stepped cardinal arrowheads
 * and a crowned central boss.
 */
import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'mc_urb_plaza_compass_medallion_6m';
const VS = 0.025;

const DIM_X = 240;
const DIM_Y = 16;
const DIM_Z = 240;

const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_GLAZE = 'glaze';
const MAT_BRASS = 'brass';
const MAT_SOIL = 'soil';

const COL_BASALT_DARK = 0x262b33;
const COL_BASALT_BASE = 0x383f49;
const COL_BASALT_LIGHT = 0x4b535f;

const COL_TRAVERTINE_WARM = 0xd7c5a4;
const COL_TRAVERTINE_LIGHT = 0xe3d4b8;
const COL_TRAVERTINE_DEEP = 0xc2ad8a;
const COL_MORTAR = 0x52483c;

const COL_GLAZE_DEEP = 0x1f5378;
const COL_GLAZE_MID = 0x2b6e9e;
const COL_GLAZE_BRIGHT = 0x3d88bd;
const COL_GLAZE_HIGHLIGHT = 0x5ca4d4;

const COL_BRASS_DARK = 0x916e24;
const COL_BRASS_MAIN = 0xc79a3b;
const COL_BRASS_BRIGHT = 0xe3be60;

function hash2(a, b, seed = 29) {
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

function pointArmHeight(angDiff, r, armLen, halfWidthBase) {
  // Returns height offset (0 if outside) and sign (-1/1) for two-tone faceted compass shading.
  if (r > armLen) return { hit: false, side: 0, spine: false };
  const perp = Math.abs(Math.sin(angDiff)) * r;
  const along = Math.cos(angDiff) * r;
  if (along <= 0) return { hit: false, side: 0, spine: false };

  const t = along / armLen;
  const w = halfWidthBase * (1.0 - t * 0.88);
  if (perp > w) return { hit: false, side: 0, spine: false };

  const side = Math.sin(angDiff) >= 0 ? 1 : -1;
  const spine = perp <= Math.max(0.8, w * 0.24);
  return { hit: true, side, spine, ratio: perp / Math.max(0.01, w), t };
}

export function build(ctx = {}) {
  const grid = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VS,
    materialKeys: [MAT_STONE, MAT_ASHLAR, MAT_GLAZE, MAT_BRASS, MAT_SOIL],
  });

  const cx = (DIM_X - 1) * 0.5;
  const cz = (DIM_Z - 1) * 0.5;
  const outerR = 118.0;

  const paintTrav = paint('ashlar', COL_TRAVERTINE_WARM, { plane: 'xz', blockW: 18, blockD: 18, variance: 0.03, mortar: false });
  const paintMortar = paint('plaster', COL_MORTAR, { plane: 'xz', variance: 0.03 });

  for (let z = 0; z < DIM_Z; z++) {
    for (let x = 0; x < DIM_X; x++) {
      const dx = x - cx;
      const dz = z - cz;
      const r = Math.hypot(dx, dz);
      if (r > outerR) continue;

      const ang = Math.atan2(dz, dx); // -PI..PI
      const normAng = (ang + Math.PI) / (2 * Math.PI); // 0..1

      // Solid foundation slab (y = 0..4) across the full circular footprint
      for (let y = 0; y <= 4; y++) {
        grid.set(x, y, z, ((x + z) & 7) === 0 ? COL_BASALT_DARK : COL_BASALT_BASE, MAT_STONE);
      }

      // Layer 1: Outer dark basalt curb ring (r = 104.0 .. 118.0)
      if (r >= 104.0) {
        const curbCount = 32;
        const segF = normAng * curbCount;
        const segIdx = Math.floor(segF);
        const fracA = segF - segIdx;
        const isJoint = fracA < 0.055 || fracA > 0.945;
        const ch = hash2(segIdx, 1, 41);
        const cBase = tint(COL_BASALT_BASE, 0.90 + ch * 0.20);
        const cLight = tint(COL_BASALT_LIGHT, 0.92 + ch * 0.16);

        for (let y = 5; y <= 6; y++) {
          grid.set(x, y, z, isJoint ? COL_BASALT_DARK : cBase, MAT_STONE);
        }
        if (!isJoint) {
          grid.set(x, 7, z, cBase, MAT_STONE);
          if (r >= 105.4 && r <= 116.4) {
            grid.set(x, 8, z, cLight, MAT_STONE);
          }
          if (r >= 106.8 && r <= 114.6) {
            grid.set(x, 9, z, tint(cLight, 1.04), MAT_STONE);
          }
        } else {
          grid.set(x, 7, z, paintMortar(x, 7, z), MAT_SOIL);
        }
        continue;
      }

      // Thin brass outer divider fillet (r = 102.5 .. 104.0)
      if (r >= 102.5) {
        grid.set(x, 5, z, COL_BRASS_DARK, MAT_BRASS);
        grid.set(x, 6, z, COL_BRASS_MAIN, MAT_BRASS);
        grid.set(x, 7, z, COL_BRASS_MAIN, MAT_BRASS);
        if (r >= 102.8 && r <= 103.6) {
          grid.set(x, 8, z, COL_BRASS_BRIGHT, MAT_BRASS);
        }
        continue;
      }

      // Outer cerulean glazed ceramic inlay ring (r = 90.0 .. 102.5)
      if (r >= 90.0) {
        const tileCount = 48;
        const segF = normAng * tileCount;
        const segIdx = Math.floor(segF);
        const fracA = segF - segIdx;
        const isJoint = fracA < 0.06 || fracA > 0.94;
        const isEdgeTrim = r < 91.8 || r > 100.7;
        const gh = hash2(segIdx, 2, 77);
        let gCol = isEdgeTrim ? COL_GLAZE_DEEP : ((segIdx & 1) === 0 ? COL_GLAZE_MID : COL_GLAZE_BRIGHT);
        gCol = tint(gCol, 0.94 + gh * 0.14);

        grid.set(x, 5, z, COL_GLAZE_DEEP, MAT_GLAZE);
        if (isJoint) {
          grid.set(x, 6, z, COL_MORTAR, MAT_SOIL);
        } else {
          grid.set(x, 6, z, gCol, MAT_GLAZE);
          grid.set(x, 7, z, isEdgeTrim ? COL_GLAZE_DEEP : tint(gCol, 1.06), MAT_GLAZE);
        }
        continue;
      }

      // Thin brass ring separating outer glaze from travertine field (r = 88.2 .. 90.0)
      if (r >= 88.2) {
        grid.set(x, 5, z, COL_BRASS_DARK, MAT_BRASS);
        grid.set(x, 6, z, COL_BRASS_MAIN, MAT_BRASS);
        grid.set(x, 7, z, COL_BRASS_MAIN, MAT_BRASS);
        if (r >= 88.6 && r <= 89.5) {
          grid.set(x, 8, z, COL_BRASS_BRIGHT, MAT_BRASS);
        }
        continue;
      }

      // Inner cerulean glazed ceramic inlay ring (r = 52.0 .. 60.5)
      if (r >= 52.0 && r <= 60.5) {
        const tileCount = 32;
        const segF = normAng * tileCount;
        const segIdx = Math.floor(segF);
        const fracA = segF - segIdx;
        const isJoint = fracA < 0.06 || fracA > 0.94;
        const isBrassBorder = r < 53.4 || r > 59.1;
        if (isBrassBorder) {
          grid.set(x, 5, z, COL_BRASS_DARK, MAT_BRASS);
          grid.set(x, 6, z, COL_BRASS_MAIN, MAT_BRASS);
          grid.set(x, 7, z, COL_BRASS_MAIN, MAT_BRASS);
          if (r >= 52.3 && r <= 53.0 || r >= 59.4 && r <= 60.1) {
            grid.set(x, 8, z, COL_BRASS_BRIGHT, MAT_BRASS);
          }
        } else {
          const gCol = (segIdx & 1) === 0 ? COL_GLAZE_MID : COL_GLAZE_BRIGHT;
          grid.set(x, 5, z, COL_GLAZE_DEEP, MAT_GLAZE);
          if (isJoint) {
            grid.set(x, 6, z, COL_MORTAR, MAT_SOIL);
          } else {
            grid.set(x, 6, z, gCol, MAT_GLAZE);
            grid.set(x, 7, z, tint(gCol, 1.07), MAT_GLAZE);
          }
        }
        continue;
      }

      // Deep inner cobalt medallion disc (r = 15.0 .. 28.0)
      if (r <= 28.0) {
        if (r >= 26.2) {
          grid.set(x, 5, z, COL_BRASS_DARK, MAT_BRASS);
          grid.set(x, 6, z, COL_BRASS_MAIN, MAT_BRASS);
          grid.set(x, 7, z, COL_BRASS_MAIN, MAT_BRASS);
          grid.set(x, 8, z, COL_BRASS_BRIGHT, MAT_BRASS);
        } else {
          const segF = normAng * 16;
          const segIdx = Math.floor(segF);
          const fracA = segF - segIdx;
          const isJoint = r > 14 && (fracA < 0.05 || fracA > 0.95);
          const gCol = (segIdx & 1) === 0 ? COL_GLAZE_DEEP : COL_GLAZE_MID;
          grid.set(x, 5, z, COL_GLAZE_DEEP, MAT_GLAZE);
          if (isJoint) {
            grid.set(x, 6, z, COL_MORTAR, MAT_SOIL);
          } else {
            grid.set(x, 6, z, gCol, MAT_GLAZE);
            grid.set(x, 7, z, tint(gCol, 1.08), MAT_GLAZE);
          }
        }
        continue;
      }

      // Warm travertine main field (r = 28.0 .. 88.2) with radial and concentric cut seams
      const sectorCount = 16;
      const sF = normAng * sectorCount;
      const sIdx = Math.floor(sF);
      const fracS = sF - sIdx;
      const bandIdx = r < 52.0 ? 0 : r < 73.0 ? 1 : 2;
      const isRadialSeam = fracS < 0.032 || fracS > 0.968;
      const isConcSeam = Math.abs(r - 40.0) < 0.55 || Math.abs(r - 73.0) < 0.55;
      const sh = hash2(sIdx, bandIdx, 151);

      let tBase = sh < 0.3 ? COL_TRAVERTINE_DEEP : sh < 0.72 ? COL_TRAVERTINE_WARM : COL_TRAVERTINE_LIGHT;
      const pTrav = paintTrav(x, 7, z);
      const tCol = tint(pTrav, 0.94 + sh * 0.10, 0.94 + sh * 0.09, 0.92 + sh * 0.08);
      if (isRadialSeam || isConcSeam) {
        grid.set(x, 5, z, COL_MORTAR, MAT_SOIL);
        grid.set(x, 6, z, tint(COL_MORTAR, 1.08), MAT_SOIL);
      } else {
        grid.set(x, 5, z, tint(tBase, 0.85), MAT_ASHLAR);
        grid.set(x, 6, z, tint(tBase, 0.95), MAT_ASHLAR);
        grid.set(x, 7, z, tCol, MAT_ASHLAR);
      }
    }
  }

  // Layer 2: Raised 3D relief brass 8-point compass rose + stepped cardinal arrowheads + central boss
  const cardinalAngles = [0, Math.PI * 0.5, Math.PI, -Math.PI * 0.5]; // E, S(or N), W, N
  const ordinalAngles = [Math.PI * 0.25, Math.PI * 0.75, -Math.PI * 0.75, -Math.PI * 0.25];

  function angleDiff(a, b) {
    let d = a - b;
    while (d > Math.PI) d -= 2 * Math.PI;
    while (d < -Math.PI) d += 2 * Math.PI;
    return d;
  }

  for (let z = 0; z < DIM_Z; z++) {
    for (let x = 0; x < DIM_X; x++) {
      const dx = x - cx;
      const dz = z - cz;
      const r = Math.hypot(dx, dz);
      if (r > 102.0) continue;

      const ang = Math.atan2(dz, dx);

      // 8 small intermediate brass ticks on outer glaze ring (r = 93.5 .. 99.5)
      if (r >= 93.5 && r <= 99.5) {
        for (let k = 0; k < 8; k++) {
          const tickAng = (k + 0.5) * (Math.PI * 0.25);
          const d = Math.abs(angleDiff(ang, tickAng));
          if (d * r <= 1.6) {
            grid.set(x, 8, z, COL_BRASS_MAIN, MAT_BRASS);
            if (d * r <= 0.8 && r >= 94.5 && r <= 98.5) {
              grid.set(x, 9, z, COL_BRASS_BRIGHT, MAT_BRASS);
            }
          }
        }
      }

      // Ordinal (intercardinal) brass rose arms (r <= 74)
      let ordHit = null;
      for (const oa of ordinalAngles) {
        const res = pointArmHeight(angleDiff(ang, oa), r, 74.0, 11.5);
        if (res.hit) {
          ordHit = res;
          break;
        }
      }
      if (ordHit && r >= 12.0) {
        const facetCol = ordHit.side > 0 ? COL_BRASS_MAIN : COL_BRASS_DARK;
        grid.set(x, 8, z, facetCol, MAT_BRASS);
        if (ordHit.ratio < 0.72) {
          grid.set(x, 9, z, ordHit.side > 0 ? COL_BRASS_BRIGHT : COL_BRASS_MAIN, MAT_BRASS);
        }
        if (ordHit.spine) {
          grid.set(x, 10, z, COL_BRASS_BRIGHT, MAT_BRASS);
        }
      }

      // Cardinal brass rose arms (r <= 99.0) with stepped arrowheads
      let cardHit = null;
      let isNorth = false;
      for (let ci = 0; ci < 4; ci++) {
        const ca = cardinalAngles[ci];
        const res = pointArmHeight(angleDiff(ang, ca), r, 98.5, 16.5);
        if (res.hit) {
          cardHit = res;
          isNorth = ci === 3;
          break;
        }
      }
      if (cardHit && r >= 10.0) {
        const facetCol = cardHit.side > 0 ? COL_BRASS_MAIN : COL_BRASS_DARK;
        grid.set(x, 8, z, facetCol, MAT_BRASS);
        grid.set(x, 9, z, cardHit.side > 0 ? COL_BRASS_BRIGHT : COL_BRASS_MAIN, MAT_BRASS);
        if (cardHit.ratio < 0.62) {
          grid.set(x, 10, z, cardHit.side > 0 ? COL_BRASS_BRIGHT : COL_BRASS_MAIN, MAT_BRASS);
        }
        if (cardHit.spine) {
          grid.set(x, 11, z, COL_BRASS_BRIGHT, MAT_BRASS);
        }
      }

      // Stepped cardinal arrowheads (flaring barbs between r = 74 .. 99)
      for (let ci = 0; ci < 4; ci++) {
        const ca = cardinalAngles[ci];
        const da = angleDiff(ang, ca);
        const along = Math.cos(da) * r;
        const perp = Math.abs(Math.sin(da)) * r;
        if (along >= 74.0 && along <= 100.0) {
          const tipT = (100.0 - along) / 26.0; // 0 at tip, 1 at base
          const barbWidth = tipT * 12.5;
          if (perp <= barbWidth && along >= 76.0) {
            const side = Math.sin(da) >= 0 ? 1 : -1;
            grid.set(x, 8, z, side > 0 ? COL_BRASS_MAIN : COL_BRASS_DARK, MAT_BRASS);
            grid.set(x, 9, z, side > 0 ? COL_BRASS_MAIN : COL_BRASS_DARK, MAT_BRASS);
            if (perp <= barbWidth * 0.72) {
              grid.set(x, 10, z, side > 0 ? COL_BRASS_BRIGHT : COL_BRASS_MAIN, MAT_BRASS);
            }
            if (perp <= Math.max(1.2, barbWidth * 0.34)) {
              grid.set(x, 11, z, COL_BRASS_BRIGHT, MAT_BRASS);
            }
            // Small cerulean cabochon jewel inset on the North arrowhead
            if (ci === 3 && Math.hypot(along - 84.5, perp) <= 2.4) {
              grid.set(x, 11, z, COL_GLAZE_HIGHLIGHT, MAT_GLAZE);
              grid.set(x, 12, z, COL_GLAZE_BRIGHT, MAT_GLAZE);
            }
          }
        }
      }

      // Stepped central boss (r <= 15.5)
      if (r <= 15.5) {
        grid.set(x, 8, z, COL_BRASS_DARK, MAT_BRASS);
        grid.set(x, 9, z, COL_BRASS_MAIN, MAT_BRASS);
        if (r <= 13.0) {
          grid.set(x, 10, z, COL_BRASS_MAIN, MAT_BRASS);
        }
        if (r <= 10.5) {
          grid.set(x, 11, z, COL_BRASS_BRIGHT, MAT_BRASS);
        }
        if (r <= 7.2) {
          grid.set(x, 12, z, COL_BRASS_BRIGHT, MAT_BRASS);
        }
        if (r <= 4.0) {
          grid.set(x, 13, z, 0xebd07d, MAT_BRASS);
        }
        if (r <= 1.8) {
          grid.set(x, 14, z, COL_GLAZE_HIGHLIGHT, MAT_GLAZE);
        }
      }
    }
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
  name: 'Plaza Compass Medallion (6m)',
  category: 'props_civic',
  voxelSizeMeters: VS,
  buildVisual: build,
  build,
  atomicSpec: {
    widthMeters: 6.0,
    depthMeters: 6.0,
    heightMeters: 0.38,
    materials: [MAT_STONE, MAT_ASHLAR, MAT_GLAZE, MAT_BRASS, MAT_SOIL],
    featureSummary: 'Grand circular 6m plaza compass medallion with stepped basalt curb, warm travertine field, cerulean glazed ceramic inlay rings, and raised 3D relief brass 8-point compass rose with arrowheads and central boss.',
  },
};

export const entries = [entry];
export default build;
