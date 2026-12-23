/**
 * @file src/content/packs/buildings_civic/megacity_epic_new/w24_imperial_library_observatory.js
 * Wave-25D Rebuild: Imperial Library & Observatory (`mc_imperial_library_observatory`).
 * Grammar: OPT7_TRAVERTINE_LATTICE_HANGING_GARDEN
 *
 * Key architectural features:
 * - Stepped warm travertine podium with broad ceremonial front stair and rear landing.
 * - Deep colonnaded front portico (14-16 voxel deep coffered arches) with classical pediment.
 * - Full 4-sided relief: recessed arched library windows (glass + selective warm emissive_rune),
 *   rusticated pilasters, carved travertine lattice balconies & jali screens.
 * - Tiered hanging garden terraces on ALL 4 sides overflowing with sculpted foliage bushes,
 *   ornamental trees, blossom accents, and cascading vine curtains.
 * - Circular open-ribbed astronomical observatory drum with 12 colonnade piers & gilded band.
 * - Hero 3D spherical ringed brass armillary sphere (meridian + colure + horizon + 3 tilted
 *   intersecting great-circle rings + glazed celestial globe core on polar axis).
 * - Flanking east rotunda with ribbed copper/brass dome, open observation shutter slit,
 *   and articulated brass refractor telescope barrel emerging from the slit.
 *
 * Pure zero-Three.js authoring module. Strictly DRY.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'mc_imperial_library_observatory';
export const entryId = id;
export const name = 'Imperial Library & Observatory';
export const category = 'buildings_civic';

const VS = 0.0625;
const GRID_W = 240;
const GRID_H = 236;
const GRID_D = 200;

const MATERIAL_KEYS = Object.freeze([
  'stone',         // 1
  'ashlar',        // 2
  'glaze',         // 3
  'tile',          // 4
  'brass',         // 5
  'timber',        // 6
  'foliage',       // 7
  'glass',         // 8
  'iron',          // 9
  'emissive_rune', // 10
]);

// OPT7 Travertine Lattice + Hanging Garden Palette (integer hex only)
const PLINTH_COLORS = [0xb5865a, 0xc29366, 0xa3764d, 0xcc9f72];
const WALL_COLORS = [0xd9ba8e, 0xe3c69b, 0xccac7e, 0xebd1aa, 0xc4a174];
const TRIM_COLOR = 0xf0e2c8;
const TRIM_SHADOW = 0xd2c0a1;
const MORTAR_PLINTH = 0x7c593b;
const MORTAR_WALL = 0x997952;
const BRASS_BRIGHT = 0xe0b548;
const BRASS_DARK = 0xb8862b;
const BRONZE_DARK = 0x6b4f2d;
const COPPER_VERDIGRIS = 0x3f7b6e;
const GLAZE_ROYAL = 0x284e82;
const TERRACOTTA = 0xc45448;
const GLASS_COLOR = 0x325e68;
const GLOW_COLOR = 0xffdf85;
const TIMBER_DARK = 0x563924;
const TIMBER_MID = 0x704b30;
const FOLIAGE_COLORS = [0x2f5932, 0x42733f, 0x5a8c4e, 0x376638];
const BLOSSOM_COLORS = [0xb8446c, 0xd97352];
const BACK_STONE = 0x8c7054;
const IRON_DARK = 0x2a2f35;

// Orthogonal painters (no diagonal/barcode striping)
const pPlinthXY = paint('ashlar', PLINTH_COLORS[0], { plane: 'xy', blockW: 28, courseH: 10, mortar: false, variance: 0.02 });
const pPlinthZY = paint('ashlar', PLINTH_COLORS[1], { plane: 'zy', blockW: 28, courseH: 10, mortar: false, variance: 0.02 });
const pDeckXZ = paint('ashlar', WALL_COLORS[1], { plane: 'xz', blockW: 32, blockD: 32, mortar: false, variance: 0.015 });
const pWallXY = paint('ashlar', WALL_COLORS[0], { plane: 'xy', blockW: 28, courseH: 12, mortar: false, variance: 0.015 });
const pWallZY = paint('ashlar', WALL_COLORS[2], { plane: 'zy', blockW: 28, courseH: 12, mortar: false, variance: 0.015 });
const pUpperXY = paint('ashlar', WALL_COLORS[3], { plane: 'xy', blockW: 28, courseH: 12, mortar: false, variance: 0.015 });
const pUpperZY = paint('ashlar', WALL_COLORS[4], { plane: 'zy', blockW: 28, courseH: 12, mortar: false, variance: 0.015 });

function hash3(x, y, z) {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647);
  n = (n ^ (n >>> 13)) >>> 0;
  n = Math.imul(n, 1274126177) >>> 0;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

function paintBox(g, x0, y0, z0, x1, y1, z1, fn, mat = 'ashlar') {
  const ix0 = Math.max(0, Math.floor(Math.min(x0, x1)));
  const ix1 = Math.min(GRID_W - 1, Math.floor(Math.max(x0, x1)));
  const iy0 = Math.max(0, Math.floor(Math.min(y0, y1)));
  const iy1 = Math.min(GRID_H - 1, Math.floor(Math.max(y0, y1)));
  const iz0 = Math.max(0, Math.floor(Math.min(z0, z1)));
  const iz1 = Math.min(GRID_D - 1, Math.floor(Math.max(z0, z1)));
  for (let y = iy0; y <= iy1; y++) {
    for (let z = iz0; z <= iz1; z++) {
      for (let x = ix0; x <= ix1; x++) {
        const c = typeof fn === 'function' ? fn(x, y, z) : fn;
        g.set(x, y, z, c, mat);
      }
    }
  }
}

function drawWallShell(g, x0, y0, z0, x1, y1, z1, thick, pXY, pZY, mat = 'ashlar') {
  const fXY = typeof pXY === 'function' ? pXY : () => pXY;
  const fZY = typeof pZY === 'function' ? pZY : () => pZY;
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      for (let t = 0; t < thick; t++) {
        g.set(x, y, z0 + t, fXY(x, y, z0 + t), mat);
        g.set(x, y, z1 - t, fXY(x, y, z1 - t), mat);
      }
    }
    for (let z = z0 + thick; z <= z1 - thick; z++) {
      for (let t = 0; t < thick; t++) {
        g.set(x0 + t, y, z, fZY(x0 + t, y, z), mat);
        g.set(x1 - t, y, z, fZY(x1 - t, y, z), mat);
      }
    }
  }
}

function fillDeck(g, x0, y, z0, x1, z1, h = 2) {
  g.box(x0, y, z0, x1, y + h - 1, z1, WALL_COLORS[1], 'ashlar');
}

function drawFlutedColumn(g, cx, cz, y0, y1, radius = 3) {
  // Molded Attic base
  g.box(cx - radius - 1, y0, cz - radius - 1, cx + radius + 1, y0 + 2, cz + radius + 1, TRIM_SHADOW, 'stone');
  g.box(cx - radius, y0 + 3, cz - radius, cx + radius, y0 + 4, cz + radius, TRIM_COLOR, 'stone');
  // Shaft (clean cylindrical stone column)
  for (let y = y0 + 5; y <= y1 - 5; y++) {
    for (let dx = -radius; dx <= radius; dx++) {
      for (let dz = -radius; dz <= radius; dz++) {
        if (dx * dx + dz * dz <= radius * radius + 0.5) {
          g.set(cx + dx, y, cz + dz, TRIM_COLOR, 'stone');
        }
      }
    }
  }
  // Carved stepped capital + gilded neck ring
  g.box(cx - radius, y1 - 4, cz - radius, cx + radius, y1 - 4, cz + radius, BRASS_DARK, 'brass');
  g.box(cx - radius - 1, y1 - 3, cz - radius - 1, cx + radius + 1, y1 - 1, cz + radius + 1, TRIM_COLOR, 'stone');
  g.box(cx - radius - 2, y1, cz - radius - 2, cx + radius + 2, y1 + 1, cz + radius + 2, TRIM_SHADOW, 'stone');
}

function carveArchOpening(g, cx, y0, springY, halfW, axis, fixedStart, fixedEnd) {
  for (let u = -halfW; u <= halfW; u++) {
    const dyMax = Math.floor(Math.sqrt(Math.max(0, halfW * halfW - u * u)));
    const topY = springY + dyMax;
    for (let y = y0; y <= topY; y++) {
      for (let d = fixedStart; d <= fixedEnd; d++) {
        if (axis === 'z') g.clear(cx + u, y, d);
        else g.clear(d, y, cx + u);
      }
    }
  }
}

function drawArchivolt(g, cx, y0, springY, halfW, axis, d0, d1, outerCol = TRIM_COLOR, keyCol = BRASS_BRIGHT) {
  // Jamb pilasters
  for (let y = y0; y <= springY; y++) {
    for (let d = d0; d <= d1; d++) {
      if (axis === 'z') {
        g.set(cx - halfW - 1, y, d, outerCol, 'stone');
        g.set(cx + halfW + 1, y, d, outerCol, 'stone');
      } else {
        g.set(d, y, cx - halfW - 1, outerCol, 'stone');
        g.set(d, y, cx + halfW + 1, outerCol, 'stone');
      }
    }
  }
  // Curved arch ring
  for (let u = -halfW - 2; u <= halfW + 2; u++) {
    for (let dy = 0; dy <= halfW + 2; dy++) {
      const dist = Math.sqrt(u * u + dy * dy);
      if (dist >= halfW - 0.1 && dist <= halfW + 1.8) {
        const isKey = Math.abs(u) <= 1 && dy >= halfW - 1;
        const col = isKey ? keyCol : outerCol;
        const mat = isKey ? 'brass' : 'stone';
        for (let d = d0; d <= d1; d++) {
          if (axis === 'z') g.set(cx + u, springY + dy, d, col, mat);
          else g.set(d, springY + dy, cx + u, col, mat);
        }
      }
    }
  }
}

function drawRecessedLibraryWindow(g, cx, y0, springY, halfW, axis, wallOuter, depth, dirSign, withGlow = false) {
  // dirSign: +1 means exterior is +axis, interior is -axis; -1 vice versa
  const inStart = dirSign > 0 ? wallOuter - depth : wallOuter;
  const inEnd = dirSign > 0 ? wallOuter : wallOuter + depth;
  // Carve deep reveal
  carveArchOpening(g, cx, y0, springY, halfW, axis, inStart, inEnd);
  // Sill projecting outward
  const sillOut = wallOuter + dirSign * 2;
  const s0 = Math.min(wallOuter, sillOut);
  const s1 = Math.max(wallOuter, sillOut);
  for (let u = -halfW - 1; u <= halfW + 1; u++) {
    for (let d = s0; d <= s1; d++) {
      if (axis === 'z') {
        g.set(cx + u, y0 - 1, d, TRIM_COLOR, 'stone');
        g.set(cx + u, y0 - 2, d, TRIM_SHADOW, 'stone');
      } else {
        g.set(d, y0 - 1, cx + u, TRIM_COLOR, 'stone');
        g.set(d, y0 - 2, cx + u, TRIM_SHADOW, 'stone');
      }
    }
  }
  // Archivolt frame on outer lip
  const frameD0 = dirSign > 0 ? wallOuter - 1 : wallOuter;
  const frameD1 = dirSign > 0 ? wallOuter : wallOuter + 1;
  drawArchivolt(g, cx, y0, springY, halfW, axis, frameD0, frameD1, TRIM_COLOR, BRASS_BRIGHT);

  // Recessed glass plane + stone/timber mullions at depth - 2
  const glassD = wallOuter - dirSign * (depth - 2);
  const midY = Math.floor((y0 + springY) * 0.52);
  for (let u = -halfW; u <= halfW; u++) {
    const dyMax = Math.floor(Math.sqrt(Math.max(0, halfW * halfW - u * u)));
    const topY = springY + dyMax;
    for (let y = y0; y <= topY; y++) {
      const isCenterMullion = u === 0;
      const isTransom = y === midY || y === springY;
      const isGlowPane = withGlow && !isCenterMullion && !isTransom && y >= y0 + 2 && y <= midY - 2 && Math.abs(u) <= halfW - 2;
      let col = GLASS_COLOR;
      let mat = 'glass';
      if (isCenterMullion || isTransom) {
        col = TIMBER_DARK;
        mat = 'timber';
      } else if (isGlowPane) {
        col = GLOW_COLOR;
        mat = 'emissive_rune';
      }
      if (axis === 'z') g.set(cx + u, y, glassD, col, mat);
      else g.set(glassD, y, cx + u, col, mat);
    }
  }
}

function drawLatticeBalustrade(g, x0, z0, x1, z1, yBase, height = 7) {
  const dx = Math.sign(x1 - x0);
  const dz = Math.sign(z1 - z0);
  const steps = Math.max(Math.abs(x1 - x0), Math.abs(z1 - z0));
  for (let i = 0; i <= steps; i++) {
    const x = x0 + dx * i;
    const z = z0 + dz * i;
    g.set(x, yBase, z, TRIM_SHADOW, 'stone');
    g.set(x, yBase + height, z, TRIM_COLOR, 'stone');
    const isPost = (i % 16 === 0) || i === steps;
    const isBaluster = (i % 8 === 0);
    if (isPost) {
      for (let h = 1; h < height; h++) {
        g.set(x, yBase + h, z, TRIM_COLOR, 'stone');
      }
      g.set(x, yBase + height + 1, z, BRASS_BRIGHT, 'brass');
    } else if (isBaluster) {
      for (let h = 1; h < height; h++) {
        g.set(x, yBase + h, z, TRIM_COLOR, 'stone');
      }
    } else {
      g.set(x, yBase + Math.floor(height / 2), z, TRIM_COLOR, 'stone');
    }
  }
}

function drawShrubCluster(g, cx, cy, cz, rx, ry, rz, blossoms = true) {
  const ix0 = Math.floor(cx - rx - 1);
  const ix1 = Math.ceil(cx + rx + 1);
  const iy0 = Math.floor(cy);
  const iy1 = Math.ceil(cy + ry + 1);
  const iz0 = Math.floor(cz - rz - 1);
  const iz1 = Math.ceil(cz + rz + 1);
  for (let y = iy0; y <= iy1; y++) {
    for (let z = iz0; z <= iz1; z++) {
      for (let x = ix0; x <= ix1; x++) {
        const nx = (x - cx) / rx;
        const ny = (y - cy - ry * 0.4) / ry;
        const nz = (z - cz) / rz;
        const d = nx * nx + ny * ny + nz * nz;
        const n = hash3(x >> 2, y >> 2, z >> 2);
        if (d <= 0.88 + (n - 0.5) * 0.22) {
          if (blossoms && n > 0.90 && y >= cy + ry * 0.4) {
            g.set(x, y, z, BLOSSOM_COLORS[0], 'foliage');
          } else {
            g.set(x, y, z, FOLIAGE_COLORS[1], 'foliage');
          }
        }
      }
    }
  }
}

function drawGardenTree(g, cx, baseY, cz, trunkH, crownR) {
  // Woody trunk connected to deck
  for (let y = baseY; y <= baseY + trunkH; y++) {
    g.set(cx, y, cz, TIMBER_DARK, 'timber');
    if (y <= baseY + Math.floor(trunkH * 0.5)) {
      g.set(cx + 1, y, cz, TIMBER_MID, 'timber');
      g.set(cx, y, cz + 1, TIMBER_DARK, 'timber');
    }
  }
  // Multi-tier airy canopy
  drawShrubCluster(g, cx, baseY + trunkH - 3, cz, crownR, crownR * 0.72, crownR, true);
  drawShrubCluster(g, cx + 2, baseY + trunkH + 2, cz - 1, crownR * 0.68, crownR * 0.52, crownR * 0.68, false);
}

function drawCascadingVine(g, x, topY, z, length, dirX, dirZ) {
  let vx = x;
  let vz = z;
  for (let i = 0; i < length; i++) {
    const y = topY - i;
    if (y < 16) break;
    const n = hash3(vx, y >> 1, vz);
    const col = (n > 0.90 && i > 3) ? BLOSSOM_COLORS[0] : (i % 6 < 3 ? FOLIAGE_COLORS[1] : FOLIAGE_COLORS[0]);
    g.set(vx, y, vz, col, 'foliage');
    if (n > 0.45) {
      g.set(vx + (dirZ !== 0 ? 1 : 0), y, vz + (dirX !== 0 ? 1 : 0), col, 'foliage');
    }
    if (i > 0 && i % 6 === 0) {
      if (dirZ !== 0) vx += (n > 0.5 ? 1 : -1);
      else vz += (n > 0.5 ? 1 : -1);
    }
  }
}

function drawPlanterWithFoliage(g, x0, z0, x1, z1, yBase, vineDirX, vineDirZ, vineLen = 16) {
  // Terracotta / travertine planter box
  for (let z = z0; z <= z1; z++) {
    for (let x = x0; x <= x1; x++) {
      const isEdge = x === x0 || x === x1 || z === z0 || z === z1;
      for (let h = 0; h < 5; h++) {
        if (isEdge) {
          g.set(x, yBase + h, z, h === 4 ? TRIM_COLOR : (h === 0 ? TERRACOTTA : WALL_COLORS[1]), 'stone');
        } else if (h < 4) {
          g.set(x, yBase + h, z, TIMBER_DARK, 'timber');
        }
      }
    }
  }
  const cx = Math.floor((x0 + x1) / 2);
  const cz = Math.floor((z0 + z1) / 2);
  const rx = Math.max(3, (x1 - x0) * 0.48);
  const rz = Math.max(3, (z1 - z0) * 0.48);
  drawShrubCluster(g, cx, yBase + 4, cz, rx, 7, rz, true);
  // Cascading vines over the outer edge
  const count = Math.max(2, Math.floor((Math.abs(x1 - x0) + Math.abs(z1 - z0)) / 12));
  for (let i = 0; i < count; i++) {
    const t = (i + 0.5) / count;
    let vx = cx;
    let vz = cz;
    if (vineDirZ !== 0) {
      vx = Math.round(x0 + 2 + t * Math.max(1, x1 - x0 - 4));
      vz = vineDirZ > 0 ? z1 + 1 : z0 - 1;
      // Bridge over lip so vine connects cleanly to planter
      g.set(vx, yBase + 4, vineDirZ > 0 ? z1 : z0, FOLIAGE_COLORS[1], 'foliage');
      g.set(vx, yBase + 4, vz, FOLIAGE_COLORS[1], 'foliage');
    } else {
      vz = Math.round(z0 + 2 + t * Math.max(1, z1 - z0 - 4));
      vx = vineDirX > 0 ? x1 + 1 : x0 - 1;
      g.set(vineDirX > 0 ? x1 : x0, yBase + 4, vz, FOLIAGE_COLORS[1], 'foliage');
      g.set(vx, yBase + 4, vz, FOLIAGE_COLORS[1], 'foliage');
    }
    const vl = Math.max(6, Math.round(vineLen * (0.65 + 0.55 * hash3(vx, yBase, vz))));
    drawCascadingVine(g, vx, yBase + 4, vz, vl, vineDirX, vineDirZ);
  }
}

function drawGreatCircleRing(g, cx, cy, cz, radius, tubeR, rxDeg, ryDeg, rzDeg, colMain, colAccent, mat = 'brass') {
  const rx = (rxDeg * Math.PI) / 180;
  const ry = (ryDeg * Math.PI) / 180;
  const rz = (rzDeg * Math.PI) / 180;
  const crx = Math.cos(rx), srx = Math.sin(rx);
  const cry = Math.cos(ry), sry = Math.sin(ry);
  const crz = Math.cos(rz), srz = Math.sin(rz);

  const steps = Math.max(120, Math.round(radius * 9));
  for (let i = 0; i < steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    let x = Math.cos(a) * radius;
    let y = Math.sin(a) * radius;
    let z = 0;
    // Rotate X
    let y1 = y * crx - z * srx;
    let z1 = y * srx + z * crx;
    y = y1; z = z1;
    // Rotate Y
    let x1 = x * cry + z * sry;
    z1 = -x * sry + z * cry;
    x = x1; z = z1;
    // Rotate Z
    x1 = x * crz - y * srz;
    y1 = x * srz + y * crz;
    x = x1; y = y1;

    const px = Math.round(cx + x);
    const py = Math.round(cy + y);
    const pz = Math.round(cz + z);
    const col = colMain;
    for (let ox = -tubeR; ox <= tubeR; ox++) {
      for (let oy = -tubeR; oy <= tubeR; oy++) {
        for (let oz = -tubeR; oz <= tubeR; oz++) {
          if (ox * ox + oy * oy + oz * oz <= tubeR * tubeR + 0.35) {
            g.set(px + ox, py + oy, pz + oz, col, mat);
          }
        }
      }
    }
  }
}

function drawArmillarySphere(g, cx, cy, cz, radius) {
  // Stepped stone & dark-bronze cradle pedestal anchored straight down to observatory floor (y = 128)
  for (let y = 128; y <= cy - radius + 2; y++) {
    const t = (y - 128) / Math.max(1, cy - radius + 2 - 128);
    const r = t < 0.25 ? 11 : t < 0.55 ? 7 : t < 0.85 ? 5 : 4;
    const col = t < 0.5 ? TRIM_COLOR : BRONZE_DARK;
    const mat = t < 0.5 ? 'stone' : 'brass';
    for (let dx = -r; dx <= r; dx++) {
      for (let dz = -r; dz <= r; dz++) {
        if (dx * dx + dz * dz <= r * r + 0.5) {
          g.set(cx + dx, y, cz + dz, col, mat);
        }
      }
    }
  }
  // Curved cradle arms hugging bottom of outer meridian ring
  for (let ang = -55; ang <= 55; ang += 3) {
    const a = (ang * Math.PI) / 180;
    const px = Math.round(cx + Math.sin(a) * (radius + 2));
    const py = Math.round(cy - Math.cos(a) * (radius + 1));
    g.set(px, py, cz, BRONZE_DARK, 'brass');
    g.set(px, py - 1, cz, BRONZE_DARK, 'brass');
    g.set(px, py, cz + 1, BRONZE_DARK, 'brass');
    g.set(px, py, cz - 1, BRONZE_DARK, 'brass');
  }

  // 1. Outer vertical meridian ring (XY plane)
  drawGreatCircleRing(g, cx, cy, cz, radius, 1, 0, 0, 0, BRASS_BRIGHT, BRASS_DARK, 'brass');
  // 2. Perpendicular vertical colure ring (ZY plane)
  drawGreatCircleRing(g, cx, cy, cz, radius - 1, 1, 0, 90, 0, BRASS_DARK, BRASS_BRIGHT, 'brass');
  // 3. Broad horizontal horizon ring (XZ plane)
  drawGreatCircleRing(g, cx, cy, cz, radius + 1, 1, 90, 0, 0, BRASS_BRIGHT, BRONZE_DARK, 'brass');
  // 4. Tilted Ecliptic great-circle band (23.5 deg obliquity)
  drawGreatCircleRing(g, cx, cy, cz, radius - 4, 1, 66.5, 18, 0, BRASS_BRIGHT, GLOW_COLOR, 'brass');
  // 5. Tilted Equatorial / Solstitial great-circle ring
  drawGreatCircleRing(g, cx, cy, cz, radius - 7, 1, 45, 52, 22, BRONZE_DARK, BRASS_BRIGHT, 'brass');

  // Tilted central brass polar axis rod anchored to meridian ring
  for (let s = -radius - 3; s <= radius + 5; s++) {
    const px = Math.round(cx + s * Math.sin(0.41));
    const py = Math.round(cy + s * Math.cos(0.41));
    g.set(px, py, cz, BRASS_BRIGHT, 'brass');
  }
  // Small top finial on polar axis
  const fx = Math.round(cx + (radius + 6) * Math.sin(0.41));
  const fy = Math.round(cy + (radius + 6) * Math.cos(0.41));
  g.ellipsoid(fx, fy, cz, 2, 2, 2, BRASS_BRIGHT, 'brass');

  // Central celestial globe core (royal glazed slate studded with brass longitude ribs)
  const globeR = 6;
  for (let dy = -globeR; dy <= globeR; dy++) {
    for (let dz = -globeR; dz <= globeR; dz++) {
      for (let dx = -globeR; dx <= globeR; dx++) {
        const d = Math.sqrt(dx * dx + dy * dy + dz * dz);
        if (d <= globeR + 0.25) {
          const isEquator = Math.abs(dy) <= 0.6;
          const isPrime = Math.abs(dx) <= 0.6 || Math.abs(dz) <= 0.6;
          const isGlow = isEquator && d >= globeR - 1.1 && (Math.abs(dx) + Math.abs(dz)) % 3 === 0;
          if (isGlow) g.set(cx + dx, cy + dy, cz + dz, GLOW_COLOR, 'emissive_rune');
          else if (isEquator || isPrime) g.set(cx + dx, cy + dy, cz + dz, BRASS_BRIGHT, 'brass');
          else g.set(cx + dx, cy + dy, cz + dz, GLAZE_ROYAL, 'glaze');
        }
      }
    }
  }
}

function drawTelescopeRotunda(g, cx, cz, baseY) {
  const rOut = 17;
  const rIn = 13;
  const drumTop = baseY + 58;
  // Cylindrical travertine turret rising solidly from east wing deck
  for (let y = baseY; y <= drumTop; y++) {
    const isCornice = y >= drumTop - 3;
    const isBand = y === baseY + 18 || y === baseY + 34;
    const outerR = isCornice ? rOut + 2 : isBand ? rOut + 1 : rOut;
    for (let dx = -outerR; dx <= outerR; dx++) {
      for (let dz = -outerR; dz <= outerR; dz++) {
        const d = Math.sqrt(dx * dx + dz * dz);
        if (d <= outerR && d >= rIn) {
          const col = isCornice ? TRIM_COLOR : isBand ? BRASS_DARK : WALL_COLORS[3];
          const mat = isBand ? 'brass' : 'ashlar';
          g.set(cx + dx, y, cz + dz, col, mat);
        }
      }
    }
  }
  // Arched slit windows around turret
  for (let a = 0; a < 4; a++) {
    const ang = (a * Math.PI) / 2;
    const wx = Math.round(cx + Math.cos(ang) * rOut);
    const wz = Math.round(cz + Math.sin(ang) * rOut);
    g.box(wx - 2, baseY + 22, wz - 2, wx + 2, baseY + 31, wz + 2, GLASS_COLOR, 'glass');
  }
  // Turret floor
  for (let dx = -rIn; dx <= rIn; dx++) {
    for (let dz = -rIn; dz <= rIn; dz++) {
      if (dx * dx + dz * dz <= rIn * rIn) {
        g.set(cx + dx, drumTop - 2, cz + dz, TIMBER_DARK, 'timber');
        g.set(cx + dx, drumTop - 1, cz + dz, TIMBER_MID, 'timber');
      }
    }
  }

  // Hemispherical ribbed copper/brass dome with open observation shutter slit facing +X/+Z
  const domeR = rOut + 1;
  const domeCy = drumTop;
  for (let dy = 0; dy <= domeR; dy++) {
    const sliceR = Math.sqrt(Math.max(0, domeR * domeR - dy * dy));
    for (let dx = -domeR; dx <= domeR; dx++) {
      for (let dz = -domeR; dz <= domeR; dz++) {
        const d = Math.sqrt(dx * dx + dz * dz);
        if (d <= sliceR && d >= sliceR - 2.2) {
          // Open shutter slit facing east-front
          const inSlit = dx > 2 && Math.abs(dz) <= 4 && dy >= 2 && dy <= domeR - 2;
          if (inSlit) continue;
          const ang = Math.atan2(dz, dx);
          const isRib = Math.abs(Math.sin(ang * 4)) < 0.14;
          const col = isRib ? BRASS_BRIGHT : COPPER_VERDIGRIS;
          const mat = isRib ? 'brass' : 'tile';
          g.set(cx + dx, domeCy + dy, cz + dz, col, mat);
        }
      }
    }
  }
  // Brass dome finial knob
  g.ellipsoid(cx, domeCy + domeR + 2, cz, 2, 3, 2, BRASS_BRIGHT, 'brass');

  // Articulated brass refractor telescope tube emerging from the dome slit at 32 deg elevation
  const elev = (32 * Math.PI) / 180;
  const dirX = Math.cos(elev);
  const dirY = Math.sin(elev);
  // Telescope mount pillar anchored to floor
  g.box(cx - 2, drumTop - 1, cz - 2, cx + 2, domeCy + 8, cz + 2, BRONZE_DARK, 'brass');
  for (let s = -4; s <= 32; s++) {
    const tx = Math.round(cx + s * dirX);
    const ty = Math.round(domeCy + 6 + s * dirY);
    const rad = s > 27 ? 3.2 : s > 18 ? 2.6 : 2.1;
    const ri = Math.ceil(rad);
    for (let ox = -ri; ox <= ri; ox++) {
      for (let oy = -ri; oy <= ri; oy++) {
        for (let oz = -ri; oz <= ri; oz++) {
          if (ox * ox + oy * oy + oz * oz <= rad * rad) {
            const isCollar = s === 28 || s === 18 || s === 8;
            const col = s === 32 ? GLASS_COLOR : isCollar ? BRASS_DARK : BRASS_BRIGHT;
            const mat = s === 32 ? 'glass' : 'brass';
            g.set(tx + ox, ty + oy, cz + oz, col, mat);
          }
        }
      }
    }
  }
}

export function build(ctx = {}) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });

  // =========================================================================
  // 1. STEPPED GRAND TRAVERTINE PODIUM & CEREMONIAL STAIRS (y = 0..16)
  // =========================================================================
  paintBox(g, 10, 0, 10, 229, 5, 189, (x, y, z) => (y === 0 ? MORTAR_PLINTH : pPlinthXY(x, y, z)), 'ashlar');
  paintBox(g, 14, 6, 14, 225, 11, 185, (x, y, z) => (z === 14 || z === 185 ? pPlinthXY(x, y, z) : pPlinthZY(x, y, z)), 'ashlar');
  paintBox(g, 18, 12, 18, 221, 15, 181, (x, y, z) => pDeckXZ(x, y, z), 'ashlar');
  // Molded cornice lip
  paintBox(g, 17, 15, 17, 222, 16, 182, TRIM_COLOR, 'stone');

  // Broad ceremonial front staircase (z = 176..196)
  for (let step = 0; step < 8; step++) {
    const sy0 = step * 2;
    const sz1 = 197 - step * 2;
    paintBox(g, 74, sy0, 176, 165, sy0 + 1, sz1, (x, y, z) => (y === sy0 + 1 ? TRIM_COLOR : pPlinthXY(x, y, z)), 'stone');
  }
  // Stair cheek walls + bronze lantern braziers (dry flame glow)
  for (const sx of [68, 166]) {
    paintBox(g, sx, 0, 176, sx + 5, 18, 197, pPlinthZY, 'ashlar');
    paintBox(g, sx - 1, 18, 175, sx + 6, 19, 198, TRIM_COLOR, 'stone');
    g.box(sx + 1, 20, 191, sx + 4, 24, 194, BRONZE_DARK, 'brass');
    g.box(sx + 2, 24, 192, sx + 3, 27, 193, GLOW_COLOR, 'emissive_rune');
    g.box(sx + 1, 28, 191, sx + 4, 28, 194, BRASS_BRIGHT, 'brass');
  }

  // Rear landing staircase (smaller)
  for (let step = 0; step < 6; step++) {
    const sy0 = step * 2 + 2;
    const sz0 = 4 + step * 2;
    paintBox(g, 92, sy0, sz0, 147, sy0 + 1, 18, TRIM_COLOR, 'stone');
  }

  // =========================================================================
  // 2. GROUND TIER — GRAND LIBRARY BODY (y = 16..76, x = 24..215, z = 24..168)
  // =========================================================================
  drawWallShell(g, 24, 16, 24, 215, 75, 168, 14, pWallXY, pWallZY, 'ashlar');
  fillDeck(g, 24, 74, 24, 215, 168, 3);
  // Solid interior shadow backing (zero wasted hidden interior cavity faces)
  g.box(38, 16, 38, 201, 73, 154, BACK_STONE, 'stone');

  // Entablature & projecting cornice around all 4 sides (y = 70..78)
  drawWallShell(g, 22, 70, 22, 217, 72, 170, 2, TRIM_SHADOW, TRIM_SHADOW, 'stone');
  drawWallShell(g, 20, 73, 20, 219, 76, 172, 3, TRIM_COLOR, TRIM_COLOR, 'stone');
  // Subtle dentil frieze band
  for (let x = 24; x <= 215; x += 6) {
    g.box(x, 69, 21, x + 2, 70, 22, TRIM_COLOR, 'stone');
    g.box(x, 69, 170, x + 2, 70, 171, TRIM_COLOR, 'stone');
  }
  for (let z = 24; z <= 168; z += 6) {
    g.box(21, 69, z, 22, 70, z + 2, TRIM_COLOR, 'stone');
    g.box(217, 69, z, 218, 70, z + 2, TRIM_COLOR, 'stone');
  }

  // Deep recessed arched library windows on FRONT flanks (z = 168, exterior +Z)
  for (const wx of [44, 64, 175, 195]) {
    drawRecessedLibraryWindow(g, wx, 26, 52, 7, 'z', 168, 12, 1, wx === 64 || wx === 175);
  }
  // Deep recessed arched library windows on BACK (z = 24, exterior -Z)
  for (const wx of [44, 68, 94, 120, 146, 172, 195]) {
    drawRecessedLibraryWindow(g, wx, 26, 52, 8, 'z', 24, 12, -1, wx === 94 || wx === 120 || wx === 146);
  }
  // Deep recessed arched library windows on LEFT & RIGHT SIDES (x = 24 & x = 215)
  for (const wz of [48, 72, 96, 120, 144]) {
    drawRecessedLibraryWindow(g, wz, 26, 52, 8, 'x', 24, 12, -1, wz === 72 || wz === 120);
    drawRecessedLibraryWindow(g, wz, 26, 52, 8, 'x', 215, 12, 1, wz === 72 || wz === 120);
  }

  // Rusticated projecting pilasters between window bays on all 4 sides
  for (const px of [24, 54, 74, 165, 185, 213]) {
    paintBox(g, px, 16, 168, px + 3, 72, 171, TRIM_COLOR, 'stone');
    paintBox(g, px, 16, 21, px + 3, 72, 24, TRIM_COLOR, 'stone');
  }
  for (const pz of [36, 60, 84, 108, 132, 156]) {
    paintBox(g, 21, 16, pz, 24, 72, pz + 3, TRIM_COLOR, 'stone');
    paintBox(g, 215, 16, pz, 218, 72, pz + 3, TRIM_COLOR, 'stone');
  }

  // =========================================================================
  // 3. GRAND DEEP COLONNADED FRONT PORTICO & PEDIMENT (z = 152..180)
  // =========================================================================
  // Portico stylobate & deep recessed entrance void (16 voxels deep!)
  paintBox(g, 72, 16, 168, 167, 19, 182, TRIM_SHADOW, 'stone');
  paintBox(g, 72, 16, 168, 167, 17, 182, pDeckXZ, 'ashlar');
  // Carve deep vaulted porch opening behind columns
  carveArchOpening(g, 120, 20, 50, 18, 'z', 150, 168);
  drawArchivolt(g, 120, 20, 50, 18, 'z', 165, 168, TRIM_COLOR, BRASS_BRIGHT);
  // Monumental bronze/oak double library doors recessed deep inside
  paintBox(g, 106, 20, 151, 133, 52, 154, TIMBER_DARK, 'timber');
  paintBox(g, 108, 22, 154, 118, 48, 155, TIMBER_MID, 'timber');
  paintBox(g, 121, 22, 154, 131, 48, 155, TIMBER_MID, 'timber');
  g.box(119, 20, 153, 120, 52, 156, BRASS_DARK, 'brass');
  g.box(116, 32, 156, 117, 36, 157, BRASS_BRIGHT, 'brass');
  g.box(122, 32, 156, 123, 36, 157, BRASS_BRIGHT, 'brass');
  // Glowing transom rose over doors
  g.ellipsoid(120, 58, 155, 7, 5, 2, GLOW_COLOR, 'emissive_rune');
  drawArchivolt(g, 120, 52, 56, 8, 'z', 153, 156, BRASS_BRIGHT, BRASS_DARK);

  // 6 Monumental fluted portico columns
  for (const cx of [78, 94, 110, 130, 146, 162]) {
    drawFlutedColumn(g, cx, 178, 18, 68, 3);
  }
  // Portico entablature & coffered ceiling slab connecting columns back to library
  paintBox(g, 72, 68, 166, 167, 74, 183, TRIM_COLOR, 'stone');
  paintBox(g, 72, 74, 166, 167, 76, 185, TRIM_SHADOW, 'stone');
  // Coffered underside beams
  for (let cx = 86; cx <= 154; cx += 16) {
    g.box(cx - 1, 67, 168, cx + 1, 68, 180, TRIM_SHADOW, 'stone');
  }

  // Classical Triangular Pediment with sculpted gilded sunburst tympanum (y = 76..98)
  for (let row = 0; row <= 22; row++) {
    const halfW = Math.round(49 - row * 2.2);
    if (halfW < 1) break;
    const py = 76 + row;
    paintBox(g, 120 - halfW, py, 167, 120 + halfW, py, 181, row >= 20 ? TRIM_COLOR : WALL_COLORS[1], 'stone');
    // Recessed tympanum face
    if (row >= 2 && row <= 17 && halfW > 5) {
      paintBox(g, 120 - halfW + 4, py, 180, 120 + halfW - 4, py, 181, GLAZE_ROYAL, 'glaze');
    }
    // Sloping cornice edge
    paintBox(g, 120 - halfW - 2, py, 166, 120 - halfW + 1, py, 184, TRIM_COLOR, 'stone');
    paintBox(g, 120 + halfW - 1, py, 166, 120 + halfW + 2, py, 184, TRIM_COLOR, 'stone');
  }
  // Sculpted brass sunburst relief in tympanum
  g.ellipsoid(120, 84, 181, 4, 4, 2, BRASS_BRIGHT, 'brass');
  for (let a = 0; a < 8; a++) {
    const ang = (a * Math.PI) / 4;
    for (let r = 5; r <= 9; r++) {
      g.set(Math.round(120 + Math.cos(ang) * r), Math.round(84 + Math.sin(ang) * r * 0.7), 181, BRASS_BRIGHT, 'brass');
    }
  }
  // Pediment apex acroterion finial
  g.box(118, 98, 173, 122, 102, 177, BRASS_DARK, 'brass');
  g.ellipsoid(120, 104, 175, 3, 4, 3, BRASS_BRIGHT, 'brass');

  // =========================================================================
  // 4. TIER-1 HANGING GARDEN PLANTERS ON ALL 4 SIDES (y = 16..24)
  // =========================================================================
  drawPlanterWithFoliage(g, 28, 170, 62, 179, 16, 0, 1, 10);
  drawPlanterWithFoliage(g, 177, 170, 211, 179, 16, 0, 1, 10);
  drawPlanterWithFoliage(g, 30, 15, 72, 23, 16, 0, -1, 10);
  drawPlanterWithFoliage(g, 167, 15, 209, 23, 16, 0, -1, 10);

  // =========================================================================
  // 5. SECOND TIER — ARCHIVE GALLERY & WRAP-AROUND HANGING GARDENS (y = 76..124)
  // =========================================================================
  // Carved travertine lattice balustrades all around Tier-2 terrace edge
  drawLatticeBalustrade(g, 23, 169, 69, 169, 77, 8);
  drawLatticeBalustrade(g, 170, 169, 216, 169, 77, 8);
  drawLatticeBalustrade(g, 23, 23, 216, 23, 77, 8);
  drawLatticeBalustrade(g, 23, 23, 23, 169, 77, 8);
  drawLatticeBalustrade(g, 216, 23, 216, 169, 77, 8);

  // ACTUAL LUSH TIERED HANGING GARDEN TERRACES overflowing ALL 4 SIDES!
  drawPlanterWithFoliage(g, 26, 156, 56, 167, 77, 0, 1, 24);
  drawPlanterWithFoliage(g, 183, 156, 213, 167, 77, 0, 1, 24);
  drawPlanterWithFoliage(g, 28, 25, 72, 35, 77, 0, -1, 26);
  drawPlanterWithFoliage(g, 167, 25, 211, 35, 77, 0, -1, 26);
  drawPlanterWithFoliage(g, 92, 25, 148, 35, 77, 0, -1, 22);
  drawPlanterWithFoliage(g, 26, 46, 37, 94, 77, -1, 0, 26);
  drawPlanterWithFoliage(g, 26, 106, 37, 148, 77, -1, 0, 22);
  drawPlanterWithFoliage(g, 202, 46, 213, 94, 77, 1, 0, 24);
  drawPlanterWithFoliage(g, 202, 106, 213, 148, 77, 1, 0, 24);
  // Ornamental courtyard trees on all 4 corners of Tier-2 terrace
  drawGardenTree(g, 33, 77, 158, 12, 9);
  drawGardenTree(g, 206, 77, 158, 12, 9);
  drawGardenTree(g, 33, 77, 34, 13, 10);
  drawGardenTree(g, 206, 77, 34, 13, 10);

  // Set-back Archive Gallery Body (y = 76..124, x = 44..195, z = 40..152)
  drawWallShell(g, 44, 76, 40, 195, 124, 152, 11, pUpperXY, pUpperZY, 'ashlar');
  fillDeck(g, 44, 122, 40, 195, 152, 3);
  paintBox(g, 55, 76, 51, 184, 121, 141, BACK_STONE, 'stone');

  // Tier-2 cornice & lattice parapet
  drawWallShell(g, 41, 120, 37, 198, 124, 155, 3, TRIM_COLOR, TRIM_COLOR, 'stone');
  drawLatticeBalustrade(g, 43, 153, 196, 153, 125, 7);
  drawLatticeBalustrade(g, 43, 39, 196, 39, 125, 7);
  drawLatticeBalustrade(g, 43, 39, 43, 153, 125, 7);
  drawLatticeBalustrade(g, 196, 39, 196, 153, 125, 7);

  // Tall recessed arched clerestory windows on ALL 4 sides of Tier-2
  for (const wx of [66, 92, 120, 148, 174]) {
    drawRecessedLibraryWindow(g, wx, 84, 104, 7, 'z', 152, 9, 1, wx === 92 || wx === 148);
    drawRecessedLibraryWindow(g, wx, 84, 104, 7, 'z', 40, 9, -1, wx === 120);
  }
  for (const wz of [64, 96, 128]) {
    drawRecessedLibraryWindow(g, wz, 84, 104, 7, 'x', 44, 9, -1, wz === 96);
    drawRecessedLibraryWindow(g, wz, 84, 104, 7, 'x', 195, 9, 1, wz === 96);
  }

  // Tier-2 upper hanging garden planters overflowing onto Tier-2 cornice
  drawPlanterWithFoliage(g, 52, 144, 82, 152, 125, 0, 1, 18);
  drawPlanterWithFoliage(g, 156, 144, 186, 152, 125, 0, 1, 18);
  drawPlanterWithFoliage(g, 52, 40, 82, 48, 125, 0, -1, 18);
  drawPlanterWithFoliage(g, 156, 40, 186, 48, 125, 0, -1, 18);
  drawPlanterWithFoliage(g, 44, 72, 52, 120, 125, -1, 0, 16);

  // Corner octagonal miniature cupolas on West corners (NW & SW)
  for (const [tcx, tcz] of [[46, 42], [46, 150]]) {
    for (let y = 124; y <= 144; y++) {
      const r = y >= 141 ? 8 : 7;
      for (let dx = -r; dx <= r; dx++) {
        for (let dz = -r; dz <= r; dz++) {
          if (dx * dx + dz * dz <= r * r) {
            g.set(tcx + dx, y, tcz + dz, y >= 141 ? TRIM_COLOR : WALL_COLORS[2], 'stone');
          }
        }
      }
    }
    for (let h = 0; h <= 14; h++) {
      const r = Math.max(0, Math.round(9 * (1 - h / 14)));
      for (let dx = -r; dx <= r; dx++) {
        for (let dz = -r; dz <= r; dz++) {
          if (dx * dx + dz * dz <= r * r + 0.5) {
            g.set(tcx + dx, 145 + h, tcz + dz, h % 4 === 0 ? BRASS_DARK : COPPER_VERDIGRIS, 'tile');
          }
        }
      }
    }
    g.box(tcx, 159, tcz, tcx, 164, tcz, BRASS_BRIGHT, 'brass');
  }

  // =========================================================================
  // 6. THIRD TIER — CIRCULAR OPEN-RIBBED OBSERVATORY DRUM (cx=120, cz=96)
  // =========================================================================
  const obsX = 120;
  const obsZ = 96;
  const drumR = 36;
  // Stepped circular stylobate base (y = 124..132)
  for (let y = 124; y <= 131; y++) {
    const r = y <= 127 ? drumR + 4 : drumR + 2;
    for (let dx = -r; dx <= r; dx++) {
      for (let dz = -r; dz <= r; dz++) {
        if (dx * dx + dz * dz <= r * r) {
          g.set(obsX + dx, y, obsZ + dz, y === 131 ? TRIM_COLOR : pDeckXZ(obsX + dx, y, obsZ + dz), 'stone');
        }
      }
    }
  }
  // Open-ribbed colonnade drum: 8 tall piers with wide open arched bays between them!
  const pierCount = 8;
  for (let i = 0; i < pierCount; i++) {
    const ang = (i / pierCount) * Math.PI * 2;
    const px = Math.round(obsX + Math.cos(ang) * (drumR - 2));
    const pz = Math.round(obsZ + Math.sin(ang) * (drumR - 2));
    drawFlutedColumn(g, px, pz, 132, 162, 2);
  }
  // Circular entablature ring with gilded zodiac degree band (y = 160..168)
  for (let y = 160; y <= 168; y++) {
    const isBand = y >= 163 && y <= 164;
    const rOut = y >= 166 ? drumR + 3 : drumR + 1;
    const rIn = drumR - 6;
    for (let dx = -rOut; dx <= rOut; dx++) {
      for (let dz = -rOut; dz <= rOut; dz++) {
        const d = Math.sqrt(dx * dx + dz * dz);
        if (d <= rOut && d >= rIn) {
          const isTick = isBand && (Math.round(Math.atan2(dz, dx) * 18 / Math.PI) % 2 === 0);
          const col = isBand ? (isTick ? GLOW_COLOR : BRASS_BRIGHT) : (y >= 166 ? TRIM_COLOR : TRIM_SHADOW);
          const mat = isBand ? (isTick ? 'emissive_rune' : 'brass') : 'stone';
          g.set(obsX + dx, y, obsZ + dz, col, mat);
        }
      }
    }
  }

  // Open-ribbed dome struts arching up from the drum toward the armillary sphere
  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2;
    for (let s = 0; s <= 18; s++) {
      const t = s / 18;
      const rr = (drumR - 2) * (1 - t * 0.42);
      const ry = Math.round(168 + Math.sin(t * Math.PI * 0.5) * 14);
      const rx = Math.round(obsX + Math.cos(ang) * rr);
      const rz = Math.round(obsZ + Math.sin(ang) * rr);
      if (t < 0.72) {
        g.box(rx, ry - 1, rz, rx + 1, ry, rz + 1, BRONZE_DARK, 'brass');
      }
    }
  }

  // =========================================================================
  // 7. HERO CROWN 1 — GENUINE 3D SPHERICAL RINGED BRASS ARMILLARY SPHERE
  // =========================================================================
  drawArmillarySphere(g, obsX, 196, obsZ, 24);

  // =========================================================================
  // 8. HERO CROWN 2 — EAST BRASS REFRACTOR TELESCOPE ROTUNDA
  // =========================================================================
  drawTelescopeRotunda(g, 192, 96, 76);

  // Prune any accidental 1-voxel strays so ZERO floating parts exist
  g.pruneFloatingVoxels();

  const handle = buildCraftAssetHandle(id, g, {
    lodLevel: 0,
    pivotOrigin: 'feet_bottom_center',
  });

  const stats = handle.stats;
  const computedBounds = handle.bounds;

  return {
    id,
    entryId,
    name,
    category,
    voxelSizeMeters: VS,
    object3D: handle.object3D,
    bounds: computedBounds,
    stats,
    plinth: entry.plinth,
    slopeBearing: entry.slopeBearing,
    fluidContainers: [],
    glassPanes: [],
    clothParts: [],
    atomicSpec: entry.atomicSpec,
    megacitySpec: entry.megacitySpec,
    get disposed() { return handle.disposed; },
    dispose() { handle.dispose(); },
  };
}

export const buildVisual = build;

export const entry = Object.freeze({
  id,
  entryId,
  name,
  category,
  voxelSizeMeters: VS,
  bounds: Object.freeze({
    min: Object.freeze({ x: -6.875, y: 0, z: -6.0938 }),
    max: Object.freeze({ x: 6.875, y: 13.875, z: 6.0938 }),
  }),
  plinth: Object.freeze({
    widthMeters: 13.75,
    depthMeters: 11.25,
    heightMeters: 1.0,
    material: 'ashlar',
  }),
  slopeBearing: Object.freeze({
    maxGrade: 0.12,
    anchorDepthMeters: 0.5,
    requiresLevelPad: true,
  }),
  fluidContainers: Object.freeze([]),
  atomicSpec: Object.freeze({
    schema: 'dod.atomic_asset/v1',
    id,
    category,
    craftTier: 'v2_sculpted',
    voxelSizeMeters: VS,
    grammarId: 'OPT7_TRAVERTINE_LATTICE_HANGING_GARDEN',
    dryAsset: true,
    initialVolumeLiters: 0,
    initialMass: 0,
  }),
  megacitySpec: Object.freeze({
    schema: 'dod.megacity_landmark/v1',
    landmarkId: id,
    tier: 'epic',
    grammarId: 'OPT7_TRAVERTINE_LATTICE_HANGING_GARDEN',
    fourSidedRelief: true,
    hasArmillarySphere: true,
    hasTelescopeDome: true,
    hasHangingGardens: true,
  }),
  buildVisual,
  build,
});

export const entries = [entry];

export default build;
