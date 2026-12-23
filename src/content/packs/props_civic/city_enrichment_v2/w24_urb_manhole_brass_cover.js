/**
 * @file src/content/packs/props_civic/city_enrichment_v2/w24_urb_manhole_brass_cover.js
 * Civic cast-iron and aged-brass manhole cover set in a beveled stone cobble
 * apron (1.36m x 1.36m, VS = 0.010). Features concentric raised rings, radial
 * spokes, traction nubs, embossed civic crown emblem, 16 perimeter hex bolts,
 * and twin recessed pick-holes.
 */
import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'mc_urb_manhole_brass_cover';
const VS = 0.010;

const DIM_X = 136;
const DIM_Y = 18;
const DIM_Z = 136;

const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_IRON = 'iron';
const MAT_BRASS = 'brass';
const MAT_SOIL = 'soil';

const COL_BASALT_DARK = 0x262b32;
const COL_BASALT_BASE = 0x3b414a;
const COL_COBBLE_WARM = 0x625d56;
const COL_COBBLE_COOL = 0x4d535c;
const COL_ASHLAR_KEY = 0x8f8574;
const COL_MORTAR = 0x3e372f;

const COL_IRON_DARK = 0x23272e;
const COL_IRON_BASE = 0x323740;
const COL_IRON_HIGHLIGHT = 0x464d59;

const COL_BRASS_PATINA = 0x6b5324;
const COL_BRASS_DARK = 0x8b6b28;
const COL_BRASS_MAIN = 0xb98d36;
const COL_BRASS_BRIGHT = 0xd9b154;
const COL_BRASS_VERDIGRIS = 0x4d6356;

function hash2(a, b, seed = 17) {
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

export function build(ctx = {}) {
  const grid = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VS,
    materialKeys: [MAT_STONE, MAT_ASHLAR, MAT_IRON, MAT_BRASS, MAT_SOIL],
  });

  const cx = (DIM_X - 1) * 0.5;
  const cz = (DIM_Z - 1) * 0.5;

  const paintStone = paint('ashlar', COL_BASALT_BASE, { plane: 'xz', blockW: 9, blockD: 9, variance: 0.04, mortar: false });
  const paintMortar = paint('plaster', COL_MORTAR, { plane: 'xz', variance: 0.04 });

  // Solid base slab y = 0..4 and beveled cobblestone apron outside r = 47
  for (let z = 0; z < DIM_Z; z++) {
    for (let x = 0; x < DIM_X; x++) {
      const dx = x - cx;
      const dz = z - cz;
      const r = Math.hypot(dx, dz);
      const ang = Math.atan2(dz, dx); // -PI..PI

      // Structural dark stone foundation (minY === 0)
      for (let y = 0; y <= 4; y++) {
        grid.set(x, y, z, ((x + z) & 7) === 0 ? COL_BASALT_DARK : COL_BASALT_BASE, MAT_STONE);
      }

      const mortarCol = paintMortar(x, 5, z);
      grid.set(x, 5, z, mortarCol, MAT_SOIL);

      if (r >= 47.0) {
        // Fan cobble apron around the collar circle, blending to outer square border
        const ringBand = Math.floor((r - 47.0) / 8.5);
        const segCount = Math.max(18, Math.round((47.0 + ringBand * 8.5) * 2 * Math.PI / 10.5));
        const normAng = (ang + Math.PI) / (2 * Math.PI);
        const angPhase = ringBand & 1 ? 0.5 : 0.0;
        const segF = normAng * segCount + angPhase;
        const segIdx = Math.floor(segF);
        const fracA = segF - segIdx;
        const fracR = ((r - 47.0) % 8.5) / 8.5;

        const isGap = fracR < 0.14 || fracA < 0.12 || fracA > 0.88;
        const isBevel = fracR < 0.25 || fracR > 0.86 || fracA < 0.23 || fracA > 0.77;

        const ch = hash2(segIdx, ringBand, 101);
        const isCornerKey = Math.abs(dx) > 52 && Math.abs(dz) > 52 && (x % 14 > 1 && z % 14 > 1);

        if (!isGap) {
          let baseCol = ch < 0.45 ? COL_COBBLE_COOL : ch < 0.82 ? COL_COBBLE_WARM : paintStone(x, 7, z);
          let mat = MAT_STONE;
          if (isCornerKey && ringBand >= 2) {
            baseCol = COL_ASHLAR_KEY;
            mat = MAT_ASHLAR;
          }
          const c = tint(baseCol, 0.90 + ch * 0.22);
          grid.set(x, 6, z, tint(c, 0.84), mat);
          grid.set(x, 7, z, c, mat);
          if (!isBevel && r > 48.2) {
            grid.set(x, 8, z, tint(c, 1.07), mat);
          }
        } else {
          grid.set(x, 6, z, tint(mortarCol, 0.9), MAT_SOIL);
        }
        continue;
      }

      // Cast-iron circular road collar ring (r = 39.0 .. 47.0)
      if (r >= 39.0) {
        const isAnchorLug = r >= 44.0 && r <= 47.0 && ((Math.floor(((ang + Math.PI) / (2 * Math.PI)) * 24) & 1) === 0);
        const isSeatGroove = r < 41.0;

        for (let y = 5; y <= 7; y++) {
          grid.set(x, y, z, COL_IRON_DARK, MAT_IRON);
        }
        if (isSeatGroove) {
          grid.set(x, 8, z, COL_IRON_DARK, MAT_IRON);
        } else if (r <= 45.2) {
          grid.set(x, 8, z, COL_IRON_BASE, MAT_IRON);
          grid.set(x, 9, z, r > 44.2 || r < 41.8 ? COL_IRON_DARK : COL_IRON_HIGHLIGHT, MAT_IRON);
          if (r >= 41.8 && r <= 44.2) {
            grid.set(x, 10, z, COL_IRON_HIGHLIGHT, MAT_IRON);
          }
        } else {
          // Outer sloped bevel of iron collar
          grid.set(x, 8, z, isAnchorLug ? COL_IRON_HIGHLIGHT : COL_IRON_BASE, MAT_IRON);
          if (isAnchorLug) {
            grid.set(x, 9, z, COL_IRON_BASE, MAT_IRON);
          }
        }
        continue;
      }

      // Sculpted aged-brass manhole cover (r < 39.0)
      const patinaHash = hash2(Math.floor(x / 3), Math.floor(z / 3), 211);
      const isVerdigrisSpot = r > 31.5 && r < 35.0 && patinaHash > 0.86;
      const baseBrass = isVerdigrisSpot ? COL_BRASS_VERDIGRIS : tint(COL_BRASS_PATINA, 0.96 + patinaHash * 0.14);

      for (let y = 5; y <= 8; y++) {
        grid.set(x, y, z, COL_IRON_DARK, MAT_IRON);
      }
      grid.set(x, 9, z, baseBrass, MAT_BRASS);

      // Outer rim ring (r = 35.0 .. 38.6)
      if (r >= 35.0 && r <= 38.6) {
        const rimCol = r > 37.8 || r < 35.6 ? COL_BRASS_DARK : COL_BRASS_MAIN;
        grid.set(x, 10, z, rimCol, MAT_BRASS);
        if (r >= 35.6 && r <= 37.9) {
          grid.set(x, 11, z, COL_BRASS_MAIN, MAT_BRASS);
        }
      }

      // Concentric raised relief rings
      const inRingA = r >= 27.6 && r <= 29.8;
      const inRingB = r >= 18.6 && r <= 20.8;
      const inInnerRing = r >= 10.2 && r <= 12.2;
      if (inRingA || inRingB || inInnerRing) {
        grid.set(x, 10, z, COL_BRASS_MAIN, MAT_BRASS);
        if ((r >= 28.2 && r <= 29.2) || (r >= 19.2 && r <= 20.2) || (r >= 10.7 && r <= 11.7)) {
          grid.set(x, 11, z, COL_BRASS_BRIGHT, MAT_BRASS);
        }
      }

      // Radial spokes: 8 primary spokes from r=11.5 to 35.5, 8 secondary ribs in outer band
      const spokeAngle8 = Math.abs(Math.sin(ang * 4.0)) * r;
      const spokeAngle16 = Math.abs(Math.sin(ang * 8.0)) * r;
      const isPrimarySpoke = r >= 11.5 && r <= 35.5 && spokeAngle8 <= 1.25;
      const isSecondarySpoke = r >= 20.5 && r <= 35.5 && spokeAngle16 <= 0.95;

      if (isPrimarySpoke) {
        grid.set(x, 10, z, COL_BRASS_MAIN, MAT_BRASS);
        if (spokeAngle8 <= 0.65) {
          grid.set(x, 11, z, COL_BRASS_BRIGHT, MAT_BRASS);
        }
      } else if (isSecondarySpoke) {
        grid.set(x, 10, z, COL_BRASS_MAIN, MAT_BRASS);
      }

      // Tactile traction nubs between spokes (spaced cleanly to prevent zebra banding)
      if (!isPrimarySpoke && !isSecondarySpoke && !inRingA && !inRingB && !inInnerRing && r > 12.8 && r < 34.4) {
        const isOuterBand = r > 30.8 && r < 34.2;
        const isMidBand = r > 21.8 && r < 26.6;
        const isInnerBand = r > 13.4 && r < 17.6;
        if (isOuterBand || isMidBand || isInnerBand) {
          const nubCount = isOuterBand ? 32 : isMidBand ? 24 : 16;
          const u = ((ang + Math.PI) / (2 * Math.PI)) * nubCount;
          const fu = u - Math.floor(u);
          const radialCenter = isOuterBand ? 32.5 : isMidBand ? 24.2 : 15.5;
          if (Math.abs(fu - 0.5) < 0.22 && Math.abs(r - radialCenter) < 1.1) {
            grid.set(x, 10, z, COL_BRASS_MAIN, MAT_BRASS);
            if (Math.abs(fu - 0.5) < 0.12 && Math.abs(r - radialCenter) < 0.6) {
              grid.set(x, 11, z, COL_BRASS_BRIGHT, MAT_BRASS);
            }
          }
        }
      }

      // Embossed civic crown/sunburst emblem center (r <= 10.2)
      if (r <= 10.2) {
        grid.set(x, 10, z, COL_BRASS_DARK, MAT_BRASS);
        if (r <= 8.8) {
          grid.set(x, 11, z, COL_BRASS_MAIN, MAT_BRASS);
        }
        // Raised 4-point compass/crown relief
        const adx = Math.abs(dx);
        const adz = Math.abs(dz);
        const diamond = adx + adz;
        const starCross = Math.min(adx, adz) * 1.6 + Math.max(adx, adz) * 0.48;
        if (starCross <= 3.1 && r <= 7.8) {
          grid.set(x, 12, z, COL_BRASS_BRIGHT, MAT_BRASS);
        }
        if (diamond <= 3.2) {
          grid.set(x, 13, z, COL_BRASS_BRIGHT, MAT_BRASS);
        }
        if (r <= 1.4) {
          grid.set(x, 14, z, 0xebd07d, MAT_BRASS);
        }
      }
    }
  }

  // 16 perimeter hex bolts/rivets around r = 36.8
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const bx = Math.round(cx + Math.cos(a) * 36.8);
    const bz = Math.round(cz + Math.sin(a) * 36.8);
    for (let dz = -1; dz <= 1; dz++) {
      for (let dx = -1; dx <= 1; dx++) {
        if (Math.abs(dx) + Math.abs(dz) <= 1) {
          grid.set(bx + dx, 12, bz + dz, dx === 0 && dz === 0 ? COL_BRASS_BRIGHT : COL_BRASS_MAIN, MAT_BRASS);
        }
      }
    }
    grid.set(bx, 13, bz, COL_BRASS_BRIGHT, MAT_BRASS);
  }

  // Twin recessed pick-holes framed by raised brass lip bosses at z = cz +- 24.0
  for (const dir of [-1, 1]) {
    const px = Math.round(cx);
    const pz = Math.round(cz + dir * 24.0);
    // Raised protective boss frame
    for (let dz = -3; dz <= 3; dz++) {
      for (let dx = -4; dx <= 4; dx++) {
        const isHole = Math.abs(dx) <= 2 && Math.abs(dz) <= 1;
        if (isHole) {
          // Carve deep dark iron recessed slot
          for (let y = 7; y <= 13; y++) {
            grid.clear(px + dx, y, pz + dz);
          }
          grid.set(px + dx, 6, pz + dz, COL_IRON_DARK, MAT_IRON);
        } else if (Math.abs(dx) <= 3 && Math.abs(dz) <= 2) {
          grid.set(px + dx, 10, pz + dz, COL_BRASS_MAIN, MAT_BRASS);
          grid.set(px + dx, 11, pz + dz, COL_BRASS_BRIGHT, MAT_BRASS);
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
  name: 'Aged Brass Manhole Cover',
  category: 'props_civic',
  voxelSizeMeters: VS,
  buildVisual: build,
  build,
  atomicSpec: {
    widthMeters: 1.36,
    depthMeters: 1.36,
    heightMeters: 0.16,
    materials: [MAT_STONE, MAT_ASHLAR, MAT_IRON, MAT_BRASS, MAT_SOIL],
    featureSummary: 'Cast-iron road collar in fanned beveled cobble surround housing an aged-brass cover with concentric relief rings, radial spokes, traction nubs, civic crown emblem, 16 hex bolts, and twin recessed pick-holes.',
  },
};

export const entries = [entry];
export default build;
