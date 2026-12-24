/**
 * @file sw_conn_harbor_seawall_buttress_segment.js
 * Harbor Seawall Buttress Segment (6.0m x 4.0m x 2.5m at 0.0625m voxel scale).
 * Strictly dry-shell streetwall connector: battered basalt/granite seawall,
 * stepped buttresses, tidal salt-crust and dark moss band, iron mooring rings,
 * weathered coping parapet, and dry rear flagstone quay walkway.
 */

import { grid, paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'sw_conn_harbor_seawall_buttress_segment';
export const name = 'Harbor Seawall Buttress Segment';
export const nameZh = '港区防波堤扶壁石砌连段';
export const subGroup = 'harbor_wall';
export const voxelSizeMeters = 0.0625;

const GW = 96;
const GH = 64;
const GD = 44;

const hash2 = (a, b, seed = 17) => {
  let h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};

const hash3 = (a, b, c, seed = 29) => {
  let h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(c | 0, 2147483647) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};

const GRANITE_LIGHT = [0x82878c, 0x777d82, 0x8d9297, 0x6f757a];
const GRANITE_MID = [0x61676d, 0x585e64, 0x6b7177, 0x4f555b];
const BASALT_DARK = [0x363c42, 0x2f353b, 0x3e444a, 0x2a2f34];
const MORTAR_DARK = 0x2b3035;
const SALT_CRUST = [0xaeb5b4, 0x9fa7a6, 0xbbc1bf, 0x919998];
const MOSS_DARK = [0x3c5234, 0x455d3a, 0x33472c, 0x4f6840];
const IRON_PAL = [0x393e44, 0x454b52, 0x2e3338, 0x534a43];
const TIMBER_FENDER = [0x5c4632, 0x4f3b2a, 0x695039, 0x443324];

const wallAshlarXY = paint('ashlar', 0x686e74, { plane: 'xy', courseH: 6, blockW: 12, mortar: true, variance: 0.08 });
const walkwayXZ = paint('ashlar', 0x7a7f84, { plane: 'xz', blockW: 10, blockD: 10, mortar: true, variance: 0.07 });
const copingXZ = paint('ashlar', 0x888d92, { plane: 'xz', blockW: 12, blockD: 8, mortar: true, variance: 0.06 });

function seawallFrontZ(y) {
  if (y < 8) return 32;
  if (y < 16) return 31;
  if (y < 24) return 30;
  if (y < 32) return 29;
  if (y < 40) return 28;
  if (y < 52) return 27;
  return 27;
}

function masonryColor(x, y, z, maxZ) {
  const course = Math.floor(y / 6);
  const sx = x + (course & 1) * 6;
  const blockX = Math.floor(sx / 12);
  const isHorizJoint = (y % 6) === 0;
  const isVertJoint = (sx % 12) === 0;
  const blockRand = hash2(blockX, course, 101);
  const jitter = hash3(x, y, z, 211);

  if (y <= 7) {
    if (isHorizJoint || isVertJoint) return { color: 0x212529, mat: 'stone' };
    const idx = Math.floor(blockRand * BASALT_DARK.length) % BASALT_DARK.length;
    return { color: BASALT_DARK[idx], mat: 'stone' };
  }

  // Irregular tidal dark moss and algae band
  const mossTop = 12 + Math.floor(Math.sin(x * 0.21) * 2.5 + hash2(Math.floor(x / 3), 5, 33) * 3);
  if (y <= mossTop && z >= maxZ - 1) {
    if (isHorizJoint || isVertJoint || jitter < 0.62) {
      const mIdx = Math.floor(hash3(x, y, z, 71) * MOSS_DARK.length) % MOSS_DARK.length;
      return { color: MOSS_DARK[mIdx], mat: 'foliage' };
    }
    return { color: BASALT_DARK[Math.floor(blockRand * BASALT_DARK.length) % BASALT_DARK.length], mat: 'stone' };
  }

  // Irregular chalky salt-crust band above tide line
  const saltBottom = mossTop;
  const saltTop = 18 + Math.floor(Math.cos(x * 0.17) * 2 + hash2(Math.floor(x / 4), 9, 44) * 3);
  if (y >= saltBottom && y <= saltTop && z >= maxZ - 1) {
    if ((isHorizJoint || isVertJoint || jitter < 0.52) && y <= saltTop) {
      const sIdx = Math.floor(hash3(x, y, z, 89) * SALT_CRUST.length) % SALT_CRUST.length;
      return { color: SALT_CRUST[sIdx], mat: 'stone' };
    }
  }

  if (isHorizJoint || isVertJoint) {
    return { color: MORTAR_DARK, mat: 'stone' };
  }

  if (y < 24) {
    return { color: GRANITE_MID[Math.floor(blockRand * GRANITE_MID.length) % GRANITE_MID.length], mat: 'ashlar' };
  }
  return { color: wallAshlarXY(x, y, z), mat: 'ashlar' };
}

function buildMooringRing(g, cx, cy, zWall) {
  // Backplate bolted flush into the seaward wall face
  for (let dy = -3; dy <= 3; dy++) {
    for (let dx = -3; dx <= 3; dx++) {
      if (Math.abs(dx) === 3 && Math.abs(dy) === 3) continue;
      const shade = (Math.abs(dx) === 2 && Math.abs(dy) === 2) ? IRON_PAL[3] : IRON_PAL[0];
      g.set(cx + dx, cy + dy, zWall, shade, 'iron');
      g.set(cx + dx, cy + dy, zWall + 1, shade, 'iron');
    }
  }
  // Anchor staple projecting out along +Z
  for (let dz = 1; dz <= 3; dz++) {
    g.set(cx, cy + 1, zWall + dz, IRON_PAL[1], 'iron');
    g.set(cx, cy + 2, zWall + dz, IRON_PAL[2], 'iron');
  }
  // Thick hanging iron torus mooring ring (connected at top to staple)
  const ringZ = zWall + 3;
  const ringCy = cy - 2;
  const pts = [
    [0, 3], [1, 3], [-1, 3],
    [2, 2], [-2, 2],
    [3, 1], [-3, 1],
    [3, 0], [-3, 0],
    [3, -1], [-3, -1],
    [2, -2], [-2, -2],
    [1, -3], [0, -3], [-1, -3],
  ];
  for (let i = 0; i < pts.length; i++) {
    const [dx, dy] = pts[i];
    const col = dy < 0 ? IRON_PAL[2] : IRON_PAL[i % 2 === 0 ? 1 : 0];
    g.set(cx + dx, ringCy + dy, ringZ, col, 'iron');
    if (Math.abs(dx) <= 2 && dy >= -2 && dy <= 2) {
      g.set(cx + dx, ringCy + dy, ringZ - 1, IRON_PAL[0], 'iron');
    }
  }
  // Solidify top ring join to staple
  g.set(cx, ringCy + 3, zWall + 2, IRON_PAL[1], 'iron');
  g.set(cx, ringCy + 2, zWall + 2, IRON_PAL[0], 'iron');
}

export function build(opts = {}) {
  const ctx = opts && typeof opts === 'object' ? opts : {};
  const g = grid(GW, GH, GD, voxelSizeMeters);

  // 1. Main battered harbor seawall mass + dry rear flagstone quay walkway (z=0..seawallFrontZ)
  for (let y = 0; y <= 38; y++) {
    const fz = seawallFrontZ(y);
    for (let x = 0; x < GW; x++) {
      for (let z = 0; z <= fz; z++) {
        // Keep interior solid for connectivity, detail exposed surfaces
        const isSurface = (z >= fz - 1 || z === 0 || y === 38 || x === 0 || x === GW - 1);
        if (isSurface) {
          if (y === 38 && z <= 20) {
            const c = walkwayXZ(x, y, z);
            g.set(x, y, z, c, 'ashlar');
          } else {
            const { color, mat } = masonryColor(x, y, z, fz);
            g.set(x, y, z, color, mat);
          }
        } else {
          g.set(x, y, z, BASALT_DARK[0], 'stone');
        }
      }
    }
  }

  // 2. Stepped stone parapet wall on seaward side (y = 39..53, z = 19..27)
  for (let y = 39; y <= 53; y++) {
    for (let x = 0; x < GW; x++) {
      // Leave two small drainage scupper notches near bottom of parapet
      const inScupper = (y >= 39 && y <= 41) && ((x >= 30 && x <= 32) || (x >= 63 && x <= 65));
      if (inScupper) continue;
      for (let z = 19; z <= 27; z++) {
        const isSurface = (z === 19 || z === 27 || x === 0 || x === GW - 1 || y === 53);
        if (isSurface) {
          const { color, mat } = masonryColor(x, y, z, 27);
          g.set(x, y, z, color, mat);
        } else {
          g.set(x, y, z, GRANITE_MID[1], 'stone');
        }
      }
    }
  }

  // 3. Weathered overhanging granite coping parapet cap (y = 54..57, z = 18..28)
  for (let y = 54; y <= 57; y++) {
    const zMin = y === 54 ? 18 : 19;
    const zMax = y === 54 ? 28 : 27;
    for (let x = 0; x < GW; x++) {
      for (let z = zMin; z <= zMax; z++) {
        const isJoint = (x % 12 === 0);
        if (isJoint && y === 57) {
          g.set(x, y, z, MORTAR_DARK, 'stone');
        } else {
          const c = copingXZ(x, y, z);
          const mossSpot = y === 57 && hash2(x, z, 307) > 0.94;
          g.set(x, y, z, mossSpot ? MOSS_DARK[1] : c, mossSpot ? 'foliage' : 'ashlar');
        }
      }
    }
  }

  // 4. End pier bollards at both streetwall connection edges (x=0..6, x=89..95)
  for (const [bx0, bx1] of [[0, 6], [89, 95]]) {
    for (let y = 58; y <= 61; y++) {
      const inset = y === 61 ? 1 : 0;
      for (let x = bx0 + inset; x <= bx1 - inset; x++) {
        for (let z = 19 + inset; z <= 27 - inset; z++) {
          const c = GRANITE_LIGHT[(x + y + z) % GRANITE_LIGHT.length];
          g.set(x, y, z, c, 'ashlar');
        }
      }
    }
  }

  // 5. Rear walkway curb lip along -Z edge (y = 39, z = 0..2)
  for (let x = 0; x < GW; x++) {
    for (let z = 0; z <= 2; z++) {
      g.set(x, 39, z, (x % 10 === 0) ? MORTAR_DARK : GRANITE_LIGHT[(x + z) % GRANITE_LIGHT.length], 'ashlar');
    }
  }

  // 6. Three heavy stepped stone buttresses projecting seaward (+Z)
  const buttressRanges = [[9, 20], [42, 53], [75, 86]];
  for (const [x0, x1] of buttressRanges) {
    for (let y = 0; y <= 49; y++) {
      let zOut;
      if (y <= 14) zOut = 41;
      else if (y <= 26) zOut = 38;
      else if (y <= 38) zOut = 35;
      else if (y <= 47) zOut = 32;
      else zOut = 30;

      const isCapStep = (y === 14 || y === 26 || y === 38 || y === 49);
      for (let x = x0; x <= x1; x++) {
        for (let z = 26; z <= zOut; z++) {
          // Slight chamfer on exposed buttress corners above base
          if (y > 8 && (x === x0 || x === x1) && z === zOut) continue;
          if (isCapStep && z >= zOut - 2) {
            const c = GRANITE_LIGHT[(x + z) % GRANITE_LIGHT.length];
            const mossy = hash2(x, z + y, 509) > 0.87;
            g.set(x, y, z, mossy ? MOSS_DARK[2] : c, mossy ? 'foliage' : 'ashlar');
          } else {
            const { color, mat } = masonryColor(x, y, z, zOut);
            g.set(x, y, z, color, mat);
          }
        }
      }
      // Step-ledge overhang lip for each buttress tier
      if (isCapStep && y < 49) {
        for (let x = x0 - 1; x <= x1 + 1; x++) {
          if (x < 0 || x >= GW) continue;
          for (let z = zOut - 2; z <= zOut + 1 && z < GD; z++) {
            g.set(x, y, z, GRANITE_LIGHT[(x + y) % GRANITE_LIGHT.length], 'ashlar');
          }
        }
      }
    }
  }

  // 7. Vertical timber fender piles strapped between buttresses with iron bands
  const fenderXs = [26, 36, 59, 69];
  for (const fx of fenderXs) {
    for (let y = 1; y <= 46; y++) {
      const wallZ = seawallFrontZ(y);
      for (let dx = -1; dx <= 1; dx++) {
        for (let dz = 0; dz <= 2; dz++) {
          const z = wallZ + dz;
          if (z >= GD) continue;
          const isBand = (y === 12 || y === 25 || y === 40);
          if (isBand) {
            g.set(fx + dx, y, z, IRON_PAL[dx === 0 ? 1 : 0], 'iron');
          } else {
            const col = TIMBER_FENDER[(y + Math.abs(dx) + dz) % TIMBER_FENDER.length];
            g.set(fx + dx, y, z, y < 10 ? 0x2c241b : col, 'timber');
          }
        }
      }
      // Anchor band back into stone wall
      if (y === 12 || y === 25 || y === 40) {
        for (let dx = -2; dx <= 2; dx++) {
          g.set(fx + dx, y, wallZ, IRON_PAL[2], 'iron');
        }
      }
    }
  }

  // 8. Two forged iron mooring rings embedded solidly in the masonry bays
  buildMooringRing(g, 31, 30, seawallFrontZ(30) + 1);
  buildMooringRing(g, 64, 30, seawallFrontZ(30) + 1);

  // 9. Extra mossy crevice tufts along buttress-wall junctions
  for (const [x0, x1] of buttressRanges) {
    for (const bx of [x0 - 1, x1 + 1]) {
      for (let y = 6; y <= 20; y++) {
        if (hash2(bx, y, 777) > 0.65) {
          const z = seawallFrontZ(y) + 1;
          g.set(bx, y, z, MOSS_DARK[y % MOSS_DARK.length], 'foliage');
        }
      }
    }
  }

  return finish(id, g, ctx, {
    entryId: id,
    subGroup,
    dryShell: true,
    fluidContainers: [],
    fluidSources: [],
  });
}

export const entry = Object.freeze({
  id,
  name,
  nameZh,
  category: 'building',
  subGroup,
  voxelSizeMeters,
  dryShell: true,
  fluidContainers: Object.freeze([]),
  fluidSources: Object.freeze([]),
  build,
});

export default entry;
