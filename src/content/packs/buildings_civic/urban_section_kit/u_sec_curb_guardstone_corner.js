import { grid, paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'u_sec_curb_guardstone_corner';
export const VOXEL_SIZE = 0.05;

const W = 16; // 0.80m
const H = 15; // 0.75m
const D = 16; // 0.80m

export const spec = Object.freeze({
  id: entryId,
  nameZh: '防撞斜切青石转角护角石',
  subGroup: 'curb_step',
  worldRole: 'street_prop',
  zones: Object.freeze(['commercial', 'artisan', 'residential']),
  footprintM: Object.freeze([0.8, 0.75, 0.8]),
  voxelSizeMeters: VOXEL_SIZE,
  gridDims: Object.freeze([W, H, D]),
  dryShell: true,
});

function hash2(x, z, seed = 29) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(z | 0, 668265263) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

const bluestone = paint('ashlar', 0x626b75, { blockW: 6, blockD: 6, courseH: 3, variance: 0.06 });
const bluestoneDark = paint('ashlar', 0x4b525a, { blockW: 5, blockD: 5, courseH: 3, variance: 0.05 });
const bluestoneScrape = paint('plaster', 0x8f969c, { variance: 0.05 });
const ironStrap = paint('metal', 0x333940, { variance: 0.06 });
const ironHighlight = paint('metal', 0x4f565f, { variance: 0.05 });
const brassRivet = paint('metal', 0x997946, { variance: 0.04 });
const soilGrit = paint('plaster', 0x52483c, { variance: 0.06 });
const sandDust = paint('plaster', 0x7b7160, { variance: 0.05 });
const mossColor = paint('plaster', 0x3f5236, { variance: 0.07 });

export function build(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VOXEL_SIZE);

  // Grounded corner curb base slab (y = 0..1) with rounded/chamfered outer street corner at (-X, -Z)
  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      // Strong corner bevel facing the street (-X, -Z)
      if (x + z < 3) continue;
      // Subtle bevel on opposite outer corners
      if ((x === W - 1 && z === 0) || (x === 0 && z === D - 1)) continue;

      const isGrit = x + z <= 5 && hash2(x, z, 13) > 0.65;
      g.set(x, 0, z, isGrit ? soilGrit(x, 0, z) : bluestoneDark(x, 0, z), isGrit ? 'soil' : 'ashlar');

      if (x + z >= 4) {
        const isEdge = x === 0 || z === 0 || x + z === 4;
        const c = isEdge ? bluestoneDark(x, 1, z) : bluestone(x, 1, z);
        g.set(x, 1, z, c, isEdge ? 'stone' : 'ashlar');
      }
    }
  }

  // Raised sidewalk corner apron wrapping the back (+X, +Z) sides (y = 2)
  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      if (x >= 10 || z >= 10) {
        if ((x === W - 1 && z === 0) || (x === 0 && z === D - 1)) continue;
        const isSeam = x === 10 || z === 10;
        g.set(x, 2, z, isSeam ? soilGrit(x, 2, z) : bluestone(x, 2, z), isSeam ? 'soil' : 'ashlar');
      }
    }
  }

  // Scattered street grit, sand dust, and moss in corner crevices (y = 1..2)
  for (let z = 1; z < D - 1; z++) {
    for (let x = 1; x < W - 1; x++) {
      const h = hash2(x, z, 43);
      if ((x === 9 || z === 9) && h > 0.78) {
        g.set(x, 2, z, mossColor(x, 2, z), 'foliage');
      } else if (x + z <= 7 && h < 0.18 && g.get(x, 1, z) !== 0) {
        g.set(x, 1, z, sandDust(x, 1, z), 'sand');
      }
    }
  }

  // Tapered wheel-deflecting bluestone guardstone monolith
  // Centered slightly toward the exposed corner so wheels strike the sloped -X/-Z face
  const cx = 7.5;
  const cz = 7.5;

  // Heavy chamfered plinth foot (y = 2..4)
  for (let y = 2; y <= 4; y++) {
    const half = y === 2 ? 4.8 : 4.3;
    const cornerCut = y === 2 ? 7.4 : 6.6;
    for (let z = 2; z <= 13; z++) {
      for (let x = 2; x <= 13; x++) {
        const dx = Math.abs(x - cx);
        const dz = Math.abs(z - cz);
        if (dx > half || dz > half || dx + dz > cornerCut) continue;

        // Extra wheel-deflecting bevel on the -X, -Z face
        const isWheelFace = x <= 6 && z <= 6;
        const isScrape = isWheelFace && y >= 3 && (x + z <= 10) && hash2(x, z, y * 7) > 0.45;
        const col = isScrape
          ? bluestoneScrape(x, y, z)
          : (y === 2 ? bluestoneDark(x, y, z) : bluestone(x, y, z));
        g.set(x, y, z, col, isScrape ? 'stone' : 'ashlar');
      }
    }
  }

  // Sloped/tapered main guardstone body (y = 5..11)
  for (let y = 5; y <= 11; y++) {
    const t = (y - 5) / 6; // 0..1
    const half = 4.2 - t * 1.4; // tapers from 4.2 down to 2.8
    const cornerCut = 6.2 - t * 1.9;
    // Slight backward lean away from wheel impact corner (-X, -Z -> +X, +Z)
    const lean = t * 1.1;
    const ox = cx + lean;
    const oz = cz + lean;

    for (let z = 2; z <= 14; z++) {
      for (let x = 2; x <= 14; x++) {
        const dx = Math.abs(x - ox);
        const dz = Math.abs(z - oz);
        if (dx > half || dz > half || dx + dz > cornerCut) continue;

        const isExposedEdge = dx > half - 1.0 || dz > half - 1.0 || dx + dz > cornerCut - 1.1;
        const isWheelScrape = x < ox && z < oz && isExposedEdge && y <= 8 && hash2(x, z, y * 11) > 0.52;
        const col = isWheelScrape
          ? bluestoneScrape(x, y, z)
          : (isExposedEdge ? bluestoneDark(x, y, z) : bluestone(x, y, z));
        g.set(x, y, z, col, isWheelScrape ? 'stone' : 'ashlar');
      }
    }
  }

  // Forged iron protective collar strap tightly wrapping waist at y = 8..9
  for (const y of [8, 9]) {
    const t = (y - 5) / 6;
    const half = 4.2 - t * 1.4 + 0.5;
    const cornerCut = 6.2 - t * 1.9 + 0.65;
    const lean = t * 1.1;
    const ox = cx + lean;
    const oz = cz + lean;

    for (let z = 2; z <= 14; z++) {
      for (let x = 2; x <= 14; x++) {
        const dx = Math.abs(x - ox);
        const dz = Math.abs(z - oz);
        if (dx > half || dz > half || dx + dz > cornerCut) continue;
        // Wrap only the outer shell perimeter
        const inside = dx <= half - 0.9 && dz <= half - 0.9 && dx + dz <= cornerCut - 1.1;
        if (inside) continue;

        const col = y === 9 ? ironHighlight(x, y, z) : ironStrap(x, y, z);
        g.set(x, y, z, col, y === 9 ? 'forged_metal' : 'iron');
      }
    }
  }

  // Four corner forged rivets seated around the iron collar at y = 8
  const rivetCoords = [
    [5, 8, 8],
    [8, 8, 5],
    [12, 8, 8],
    [8, 8, 12],
  ];
  for (const [rx, ry, rz] of rivetCoords) {
    g.set(rx, ry, rz, brassRivet(rx, ry, rz), 'brass');
  }

  // Chamfered domed crown cap (y = 12..14)
  const capSpecs = [
    { y: 12, half: 2.5, cut: 3.7, lean: 1.15 },
    { y: 13, half: 1.8, cut: 2.7, lean: 1.2 },
    { y: 14, half: 1.0, cut: 1.6, lean: 1.25 },
  ];
  for (const s of capSpecs) {
    const ox = cx + s.lean;
    const oz = cz + s.lean;
    for (let z = 4; z <= 13; z++) {
      for (let x = 4; x <= 13; x++) {
        const dx = Math.abs(x - ox);
        const dz = Math.abs(z - oz);
        if (dx > s.half || dz > s.half || dx + dz > s.cut) continue;
        const col = s.y === 14 ? bluestoneScrape(x, s.y, z) : bluestone(x, s.y, z);
        g.set(x, s.y, z, col, 'stone');
      }
    }
  }

  // Small iron tie-back anchor lug connecting guardstone rear to raised apron
  g.set(11, 3, 11, ironStrap(11, 3, 11), 'iron');
  g.set(12, 3, 11, ironHighlight(12, 3, 11), 'forged_metal');
  g.set(11, 3, 12, ironHighlight(11, 3, 12), 'forged_metal');

  return finish(id, g, ctx, {
    entryId,
    spec,
    fluidContainers: Object.freeze([]),
    fluidSources: Object.freeze([]),
  });
}

export function buildVisual(ctx = {}) {
  return build(entryId, ctx);
}

export default build;
