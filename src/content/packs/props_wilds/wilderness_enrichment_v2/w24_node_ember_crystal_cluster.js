/**
 * @file src/content/packs/props_wilds/wilderness_enrichment_v2/w24_node_ember_crystal_cluster.js
 * Chronicles of the Cinder Crown — Wave-25C2 (Pod SB-7)
 * Ember Crystal Cluster Resource Node.
 *
 * VS = 0.020m. Angular fractured dark basalt/obsidian rock outcrop base (NOT a round puck)
 * sprouting layered multi-material hexagonal ember crystals: bright incandescent
 * `emissive_rune` amber/gold inner cores encased in faceted translucent `glass`
 * crimson/orange crystal shells with sharp hexagonal pyramidal terminations and
 * scattered ember shards grounded solidly on y = 0.
 *
 * Zero `three` imports, zero top-level build(), zero non_canonical_mat, 1-based matId.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';

export const entryId = 'mc_node_ember_crystal_cluster';

const VS = 0.020;

const MATERIAL_KEYS = Object.freeze([
  'stone',
  'glass',
  'emissive_rune',
]);

const PAL = Object.freeze({
  basaltDeep: 0x16161a,
  basaltMid: 0x242329,
  basaltRidge: 0x37343e,
  obsidianSheen: 0x45414f,
  fissureHot: 0xd94814,
  fissureGlow: 0xff9a2e,
  shellDeep: 0x6e0c0a,
  shellCrimson: 0xa8180e,
  shellOrange: 0xd93e12,
  shellRim: 0xff7b1f,
  coreAmber: 0xffa822,
  coreGold: 0xffdd57,
  coreWhiteHot: 0xfff3b0,
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['props_wilds', 'node', 'crystal', 'ember', 'basalt', 'emissive_rune', 'glass']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'ground',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([2.0, 2.15, 2.0]),
      }),
    ]),
  }),
});

function hash3(x, y, z) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function mixHex(a, b, t) {
  const k = t < 0 ? 0 : t > 1 ? 1 : t;
  const ar = (a >> 16) & 255;
  const ag = (a >> 8) & 255;
  const ab = a & 255;
  const br = (b >> 16) & 255;
  const bg = (b >> 8) & 255;
  const bb = b & 255;
  const r = Math.round(ar + (br - ar) * k);
  const g = Math.round(ag + (bg - ag) * k);
  const bl = Math.round(ab + (bb - ab) * k);
  return (r << 16) | (g << 8) | bl;
}

function makeBasis(dirX, dirY, dirZ) {
  const len = Math.hypot(dirX, dirY, dirZ) || 1;
  const uy = dirY / len;
  const ux = dirX / len;
  const uz = dirZ / len;
  // Orthogonal tangent u
  const refX = Math.abs(ux) < 0.8 ? 1 : 0;
  const refZ = Math.abs(ux) < 0.8 ? 0 : 1;
  let tx = refZ * uy - 0 * uz;
  let ty = 0 * ux - refX * uz;
  let tz = refX * uy - refZ * ux;
  const tl = Math.hypot(tx, ty, tz) || 1;
  tx /= tl;
  ty /= tl;
  tz /= tl;
  // Bitangent b = u x t
  const bx = uy * tz - uz * ty;
  const by = uz * tx - ux * tz;
  const bz = ux * ty - uy * tx;
  return {
    u: [ux, uy, uz],
    t: [tx, ty, tz],
    b: [bx, by, bz],
  };
}

/**
 * Stamps an angular, fractured basalt/obsidian rock chunk by intersecting
 * tilted cleavage half-spaces around a jagged polygonal core anchored at y = 0.
 */
function stampFracturedBasaltBlock(g, cx, cz, height, rx, rz, yaw, tiltX, tiltZ, seed) {
  const cos = Math.cos(yaw);
  const sin = Math.sin(yaw);
  const maxR = Math.max(rx, rz) + 6;
  const x0 = Math.max(0, Math.floor(cx - maxR));
  const x1 = Math.min(g.dimX - 1, Math.ceil(cx + maxR));
  const z0 = Math.max(0, Math.floor(cz - maxR));
  const z1 = Math.min(g.dimZ - 1, Math.ceil(cz + maxR));

  // 7 irregular cleavage plane normals
  const planes = [];
  for (let i = 0; i < 7; i += 1) {
    const a = (i / 7) * Math.PI * 2 + (hash3(i, seed, 11) - 0.5) * 0.45;
    const dist = 0.72 + hash3(i, seed, 29) * 0.36;
    const slope = 0.18 + hash3(i, seed, 43) * 0.42;
    planes.push({ nx: Math.cos(a), nz: Math.sin(a), dist, slope });
  }

  for (let x = x0; x <= x1; x += 1) {
    for (let z = z0; z <= z1; z += 1) {
      const dx = x - cx;
      const dz = z - cz;
      const lx = (dx * cos - dz * sin) / rx;
      const lz = (dx * sin + dz * cos) / rz;

      // Compute maximum height under the intersecting planar facets
      let hLimit = height + dx * tiltX + dz * tiltZ;
      let maxRatio = 0;
      for (let i = 0; i < planes.length; i += 1) {
        const p = planes[i];
        const d = lx * p.nx + lz * p.nz;
        if (d > 0) {
          const ratio = d / p.dist;
          if (ratio > maxRatio) maxRatio = ratio;
          const planeH = height * (1 - (ratio - 0.45) * (1.2 + p.slope));
          if (planeH < hLimit) hLimit = planeH;
        }
      }
      if (maxRatio > 1.05 || hLimit < 1) continue;

      const topY = Math.min(g.dimY - 1, Math.floor(hLimit));
      const isEdge = maxRatio > 0.84;
      for (let y = 0; y <= topY; y += 1) {
        const hFrac = y / Math.max(1, topY);
        const facetBand = Math.floor(maxRatio * 5 + hFrac * 2);
        const n = hash3(x, y, z + seed * 7);
        let col = PAL.basaltMid;
        if (y === topY && hFrac > 0.55) {
          col = n > 0.55 ? PAL.obsidianSheen : PAL.basaltRidge;
        } else if (isEdge && hFrac > 0.35 && n > 0.48) {
          col = PAL.basaltRidge;
        } else if (y < 4 || facetBand % 2 === 0) {
          col = mixHex(PAL.basaltDeep, PAL.basaltMid, 0.35 + hFrac * 0.45);
        } else {
          col = mixHex(PAL.basaltMid, PAL.basaltRidge, 0.25 + hFrac * 0.5);
        }
        g.set(x, y, z, col, 'stone');
      }
    }
  }
}

/**
 * Stamps a glowing hot magma/ember crack ribbon seated on top of the outcrop base.
 */
function stampEmberFissure(g, x0, z0, x1, z1, width) {
  const steps = Math.max(8, Math.ceil(Math.hypot(x1 - x0, z1 - z0) * 1.8));
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const fx = Math.round(x0 + (x1 - x0) * t + Math.sin(t * Math.PI * 3) * 1.8);
    const fz = Math.round(z0 + (z1 - z0) * t + Math.cos(t * Math.PI * 2) * 1.4);
    for (let dx = -width; dx <= width; dx += 1) {
      for (let dz = -width; dz <= width; dz += 1) {
        const xx = fx + dx;
        const zz = fz + dz;
        if (xx < 0 || xx >= g.dimX || zz < 0 || zz >= g.dimZ) continue;
        // Find top solid stone voxel in this column
        let topY = -1;
        for (let y = 36; y >= 0; y -= 1) {
          if (g.get(xx, y, zz) !== 0) {
            topY = y;
            break;
          }
        }
        if (topY >= 1) {
          const hot = Math.abs(dx) + Math.abs(dz) === 0;
          g.set(xx, topY, zz, hot ? PAL.fissureGlow : PAL.fissureHot, 'emissive_rune');
        }
      }
    }
  }
}

/**
 * Stamps a sharp, faceted hexagonal prism ember crystal with a crisp hexagonal
 * pyramidal termination. Outer layer = translucent crimson/orange `glass` shell;
 * inner core = bright incandescent amber/gold `emissive_rune`.
 */
function stampHexEmberCrystal(g, opts) {
  const {
    ox, oy, oz,
    dirX, dirY, dirZ,
    bodyLen, tipLen, radius,
    twist = 0,
    coreScale = 0.56,
    hollowTip = false,
  } = opts;

  const { u, t, b } = makeBasis(dirX, dirY, dirZ);
  const cosT = Math.cos(twist);
  const sinT = Math.sin(twist);
  const totalLen = bodyLen + tipLen;

  // Hexagonal flat-to-flat normal directions
  const hexNormals = [];
  for (let i = 0; i < 6; i += 1) {
    const a = (i * Math.PI) / 3;
    hexNormals.push([Math.cos(a), Math.sin(a)]);
  }

  // Tight bounding box in grid coordinates
  const pad = Math.ceil(radius + 3);
  const ex = ox + u[0] * totalLen;
  const ey = oy + u[1] * totalLen;
  const ez = oz + u[2] * totalLen;

  const x0 = Math.max(0, Math.floor(Math.min(ox, ex) - pad));
  const x1 = Math.min(g.dimX - 1, Math.ceil(Math.max(ox, ex) + pad));
  const y0 = Math.max(0, Math.floor(Math.min(oy, ey) - pad));
  const y1 = Math.min(g.dimY - 1, Math.ceil(Math.max(oy, ey) + pad));
  const z0 = Math.max(0, Math.floor(Math.min(oz, ez) - pad));
  const z1 = Math.min(g.dimZ - 1, Math.ceil(Math.max(oz, ez) + pad));

  const coreRBase = radius * coreScale;

  for (let x = x0; x <= x1; x += 1) {
    for (let y = y0; y <= y1; y += 1) {
      for (let z = z0; z <= z1; z += 1) {
        const vx = x - ox;
        const vy = y - oy;
        const vz = z - oz;

        const along = vx * u[0] + vy * u[1] + vz * u[2];
        if (along < -2.0 || along > totalLen) continue;

        const pRawT = vx * t[0] + vy * t[1] + vz * t[2];
        const pRawB = vx * b[0] + vy * b[1] + vz * b[2];
        const pt = pRawT * cosT - pRawB * sinT;
        const pb = pRawT * sinT + pRawB * cosT;

        // Hexagonal distance (max dot against 6 flat facet normals)
        let hexDist = 0;
        let secondDist = 0;
        for (let i = 0; i < 6; i += 1) {
          const d = Math.abs(pt * hexNormals[i][0] + pb * hexNormals[i][1]);
          if (d > hexDist) {
            secondDist = hexDist;
            hexDist = d;
          } else if (d > secondDist) {
            secondDist = d;
          }
        }

        // Cross-section radius: slight flare near base, sharp hexagonal pyramid at tip
        let outerR = radius;
        if (along > bodyLen) {
          const tipT = (along - bodyLen) / Math.max(1, tipLen);
          outerR = radius * (1 - tipT);
        } else if (along < 0) {
          outerR = radius * (1 - Math.abs(along) * 0.08);
        }
        if (hexDist > outerR) continue;

        // Determine if inside incandescent inner core or translucent glass shell
        let coreR = coreRBase;
        if (along > bodyLen * 0.90) {
          const tipCoreT = (along - bodyLen * 0.90) / Math.max(1, tipLen * 0.85);
          coreR = coreRBase * Math.max(0, 1 - tipCoreT);
        }
        const isCore = !hollowTip && coreR > 0.45 && hexDist <= coreR && along >= -1.0 && along <= totalLen - tipLen * 0.25;

        if (isCore) {
          const coreFrac = along / Math.max(1, totalLen);
          const hotCenter = hexDist < coreR * 0.52;
          const col = hotCenter
            ? mixHex(PAL.coreGold, PAL.coreWhiteHot, Math.min(1, coreFrac * 1.15))
            : mixHex(PAL.coreAmber, PAL.coreGold, Math.min(1, coreFrac * 1.1));
          g.set(x, y, z, col, 'emissive_rune');
        } else {
          // Faceted translucent glass shell with crisp bright ridges along the 6 hex edges
          const isEdgeRidge = Math.abs(hexDist - secondDist) < outerR * 0.16 && hexDist > outerR * 0.72;
          const hFrac = Math.max(0, Math.min(1, along / Math.max(1, totalLen)));
          const isTip = along > bodyLen;
          let col;
          if (isEdgeRidge || (isTip && hexDist > outerR * 0.65)) {
            col = mixHex(PAL.shellOrange, PAL.shellRim, 0.45 + hFrac * 0.55);
          } else if (hFrac < 0.35) {
            col = mixHex(PAL.shellDeep, PAL.shellCrimson, hFrac / 0.35);
          } else if (hFrac < 0.78) {
            col = mixHex(PAL.shellCrimson, PAL.shellOrange, (hFrac - 0.35) / 0.43);
          } else {
            col = mixHex(PAL.shellOrange, PAL.shellRim, (hFrac - 0.78) / 0.22);
          }
          g.set(x, y, z, col, 'glass');
        }
      }
    }
  }
}

/**
 * Stamps a small scattered angular shard firmly grounded on y = 0.
 */
function stampGroundedShard(g, x, z, dirX, dirY, dirZ, len, r, isHot) {
  stampHexEmberCrystal(g, {
    ox: x,
    oy: 0.6,
    oz: z,
    dirX,
    dirY,
    dirZ,
    bodyLen: len * 0.55,
    tipLen: len * 0.45,
    radius: r,
    twist: (x * 0.3 + z * 0.2),
    coreScale: isHot ? 0.68 : 0.42,
    hollowTip: !isHot,
  });
}

export function build(ctx = {}) {
  const dimX = 104;
  const dimY = 112;
  const dimZ = 104;
  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });

  const cx = 52;
  const cz = 52;

  // 1. Angular fractured dark basalt / obsidian rock outcrop base (NOT a round puck!)
  stampFracturedBasaltBlock(g, cx, cz, 28, 23, 19, 0.28, 0.14, -0.08, 1);
  stampFracturedBasaltBlock(g, cx - 15, cz + 8, 24, 15, 13, 1.05, -0.20, 0.10, 2);
  stampFracturedBasaltBlock(g, cx + 16, cz + 7, 26, 16, 12, -0.62, 0.22, 0.12, 3);
  stampFracturedBasaltBlock(g, cx + 6, cz - 15, 27, 17, 13, 0.85, -0.14, -0.18, 4);
  stampFracturedBasaltBlock(g, cx - 13, cz - 13, 20, 14, 12, -1.15, -0.16, -0.10, 5);
  stampFracturedBasaltBlock(g, cx + 24, cz - 5, 15, 12, 9, 0.42, 0.24, -0.06, 6);
  stampFracturedBasaltBlock(g, cx - 24, cz + 2, 16, 11, 9, -0.35, -0.22, 0.08, 7);
  stampFracturedBasaltBlock(g, cx - 3, cz + 21, 13, 12, 8, 0.18, 0.08, 0.22, 8);

  // Subtle glowing magma fissures threading between the fractured basalt plates
  stampEmberFissure(g, cx - 11, cz - 7, cx + 13, cz + 11, 1);
  stampEmberFissure(g, cx - 17, cz + 11, cx + 7, cz - 13, 1);

  // 2. Hero & secondary multi-material hexagonal ember crystal spires
  const spires = [
    // Tall central hero crystal spire (slight noble lean)
    { ox: cx - 1, oy: 13, oz: cz - 1, dirX: 0.12, dirY: 1.0, dirZ: 0.08, bodyLen: 58, tipLen: 29, radius: 9.2, twist: 0.18, coreScale: 0.48 },
    // Secondary twin flanking spires
    { ox: cx + 13, oy: 11, oz: cz + 4, dirX: 0.38, dirY: 0.93, dirZ: 0.14, bodyLen: 43, tipLen: 23, radius: 7.2, twist: 0.52, coreScale: 0.47 },
    { ox: cx - 14, oy: 10, oz: cz + 5, dirX: -0.40, dirY: 0.91, dirZ: 0.22, bodyLen: 40, tipLen: 20, radius: 6.8, twist: 0.95, coreScale: 0.47 },
    // Rear crown spires for strong 360-degree silhouette
    { ox: cx + 5, oy: 11, oz: cz - 13, dirX: 0.16, dirY: 0.92, dirZ: -0.38, bodyLen: 41, tipLen: 21, radius: 6.9, twist: 1.32, coreScale: 0.46 },
    { ox: cx - 10, oy: 9, oz: cz - 12, dirX: -0.32, dirY: 0.89, dirZ: -0.34, bodyLen: 31, tipLen: 17, radius: 5.7, twist: 0.42, coreScale: 0.46 },
    // Front lower aggressive fan spires
    { ox: cx - 1, oy: 8, oz: cz + 14, dirX: -0.05, dirY: 0.85, dirZ: 0.54, bodyLen: 27, tipLen: 15, radius: 5.5, twist: 0.78, coreScale: 0.48 },
    { ox: cx + 19, oy: 7, oz: cz - 4, dirX: 0.60, dirY: 0.79, dirZ: -0.18, bodyLen: 24, tipLen: 13, radius: 5.0, twist: 0.25, coreScale: 0.46 },
    { ox: cx - 20, oy: 7, oz: cz - 2, dirX: -0.58, dirY: 0.81, dirZ: -0.10, bodyLen: 23, tipLen: 12, radius: 4.9, twist: 1.12, coreScale: 0.46 },
    // Tight inner cluster teeth sprouting around hero base
    { ox: cx + 9, oy: 12, oz: cz + 12, dirX: 0.28, dirY: 0.86, dirZ: 0.44, bodyLen: 21, tipLen: 11, radius: 4.4, twist: 0.64, coreScale: 0.50 },
    { ox: cx - 10, oy: 11, oz: cz + 13, dirX: -0.34, dirY: 0.82, dirZ: 0.46, bodyLen: 18, tipLen: 10, radius: 4.1, twist: 0.08, coreScale: 0.50 },
    { ox: cx + 14, oy: 10, oz: cz - 11, dirX: 0.48, dirY: 0.76, dirZ: -0.44, bodyLen: 19, tipLen: 10, radius: 4.2, twist: 0.90, coreScale: 0.48 },
  ];

  for (const s of spires) {
    stampHexEmberCrystal(g, s);
  }

  // 3. Scattered grounded ember shards & basalt rock chips around the outcrop perimeter
  const shards = [
    [cx + 28, cz + 12, 0.55, 0.82, 0.20, 12, 3.0, true],
    [cx + 25, cz + 19, 0.65, 0.72, 0.35, 9, 2.5, false],
    [cx - 28, cz + 10, -0.58, 0.78, 0.22, 13, 3.2, true],
    [cx - 25, cz - 15, -0.52, 0.76, -0.38, 10, 2.8, false],
    [cx + 26, cz - 16, 0.56, 0.75, -0.36, 11, 2.8, true],
    [cx + 6, cz + 28, 0.14, 0.80, 0.58, 12, 3.0, true],
    [cx - 9, cz + 26, -0.25, 0.78, 0.58, 9, 2.4, false],
    [cx + 12, cz - 26, 0.30, 0.76, -0.58, 10, 2.6, true],
    [cx - 14, cz - 25, -0.34, 0.78, -0.52, 11, 2.8, true],
    [cx + 33, cz - 3, 0.70, 0.68, -0.10, 8, 2.2, true],
    [cx - 32, cz - 2, -0.68, 0.70, 0.08, 8, 2.3, true],
  ];
  for (const [sx, sz, dx, dy, dz, len, r, isHot] of shards) {
    stampGroundedShard(g, sx, sz, dx, dy, dz, len, r, isHot);
  }

  return buildCraftAssetHandle(entryId, g, {
    lodLevel: ctx.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
}

export const buildVisual = build;

export const entry = Object.freeze({
  id: entryId,
  name: 'Ember Crystal Cluster Node',
  category: 'props_wilds',
  voxelSizeMeters: VS,
  buildVisual: build,
  build,
  atomicSpec,
});

export const entries = Object.freeze([entry]);

export default build;
