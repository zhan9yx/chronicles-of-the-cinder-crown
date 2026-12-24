import { grid, paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'fnd_edge_basement_grate_lightwell';
export const id = entryId;
export const nameZh = '半地下室采光铁栅井口';
export const subGroup = 'wall_drain';
export const voxelSizeMeters = 0.05;

export const spec = Object.freeze({
  id: entryId,
  nameZh,
  nameEn: 'Basement Lightwell Cast-Iron Grate',
  subGroup,
  worldRole: 'foundation_edge',
  zones: Object.freeze(['inner_city', 'commercial', 'residential', 'civic']),
  voxelSizeMeters,
  footprintM: Object.freeze([1.4, 0.8, 1.0]),
  backAlignedZ: 0,
  flushBackFace: true,
  dryShell: true,
});

const W = 28;
const H = 16;
const D = 20;

// Quantized palettes for dressed limestone/ashlar, deep well stone, cast iron, brass bolts, timber frame, glass, moss & silt
const ASHLAR_WALL = [0x68655e, 0x716e66, 0x5f5c55, 0x7a766e];
const COPING_PAL = [0x595d62, 0x62666c, 0x4f5358, 0x6b7076];
const WELL_DARK = [0x2c3035, 0x343940, 0x24282c, 0x3d434a];
const MORTAR_DARK = 0x1b1d20;
const IRON_PAL = [0x262a2f, 0x30353b, 0x3c424a, 0x485059];
const BRASS_PAL = [0xa8863f, 0xc09c4d];
const TIMBER_PAL = [0x4a3625, 0x58412d, 0x3c2b1d];
const GLASS_PAL = [0x2c3c42, 0x35484f, 0x233035];
const MOSS_PAL = [0x39502c, 0x466036, 0x2e4124];
const SILT_PAL = [0x312c26, 0x3b352e, 0x26221d];

function hash3(x, y, z, seed = 29) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function build(idArg = entryId, ctx = {}) {
  const g = grid(W, H, D, voxelSizeMeters);
  const wallPaint = paint('ashlar', 0x6a665f, {
    blockW: 7,
    blockD: 4,
    courseH: 4,
    mortar: true,
    variance: 0.09,
  });

  // 1. Solid grounded footprint & dry recessed well floor (y = 0)
  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const inPit = x >= 6 && x <= 21 && z >= 3 && z <= 14;
      if (inPit) {
        const sh = hash3(x, 0, z, 13);
        if (sh < 0.45) {
          g.set(x, 0, z, SILT_PAL[Math.floor(sh * 6) % SILT_PAL.length], 'soil');
        } else if (sh < 0.65) {
          g.set(x, 0, z, MOSS_PAL[Math.floor(hash3(x, z, 0, 17) * MOSS_PAL.length)], 'foliage');
        } else {
          g.set(x, 0, z, WELL_DARK[Math.floor(sh * 4) % WELL_DARK.length], 'stone');
        }
      } else {
        const joint = (x % 5 === 0) || (z % 5 === 0);
        if (joint) {
          g.set(x, 0, z, MORTAR_DARK, 'stone');
        } else {
          g.set(x, 0, z, COPING_PAL[Math.floor(hash3(x >> 2, 0, z >> 2, 19) * 3)], 'ashlar');
        }
      }
    }
  }

  // Subtle street flagstone apron border outside the lightwell (y = 1)
  for (let z = 3; z < D; z++) {
    for (let x = 0; x < W; x++) {
      if (x >= 3 && x <= 24 && z <= 17) continue; // well & curb footprint
      const row = Math.floor(z / 4);
      const sx = x + ((row & 1) * 2);
      const isJoint = (sx % 5 === 0) || (z % 4 === 0);
      if (isJoint) {
        if (hash3(x, 1, z, 23) < 0.3) {
          g.set(x, 0, z, MOSS_PAL[0], 'foliage');
        }
        continue;
      }
      g.set(x, 1, z, COPING_PAL[Math.floor(hash3(sx >> 2, 1, row, 27) * 3)], 'stone');
    }
  }

  // 2. Back-aligned foundation wall (flush at z = 0, spans z = 0..2)
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      // Recessed basement window aperture: x = 8..19, y = 2..9
      const inWindow = x >= 8 && x <= 19 && y >= 2 && y <= 9;
      for (let z = 0; z <= 2; z++) {
        // Keep exact rear plane z=0 closed and solid
        if (inWindow && z >= 1) {
          if (z === 1) {
            const isFrame = x === 8 || x === 19 || y === 2 || y === 9;
            const isMullion = x === 13 || x === 14 || y === 5 || y === 6;
            if (isFrame) {
              g.set(x, y, z, TIMBER_PAL[(x + y) % TIMBER_PAL.length], 'timber');
            } else if (isMullion) {
              g.set(x, y, z, IRON_PAL[1], 'forged_metal');
            } else {
              g.set(x, y, z, GLASS_PAL[(x + y) % GLASS_PAL.length], 'glass');
            }
          }
          continue;
        }
        if (inWindow && z === 0) {
          g.set(x, y, z, WELL_DARK[0], 'stone');
          continue;
        }
        const course = Math.floor(y / 4);
        const sx = x + ((course & 1) * 3);
        const isMortar = (y % 4 === 0) || (sx % 7 === 0);
        if (y >= 11 && z === 2) {
          // Slight projecting drip course ledge at y=11..12
          g.set(x, y, z, y === 12 ? COPING_PAL[3] : wallPaint(x, y, z), 'ashlar');
        } else if (isMortar && z === 2) {
          g.set(x, y, z, MORTAR_DARK, 'stone');
        } else if (z === 2) {
          g.set(x, y, z, wallPaint(x, y, z), 'ashlar');
        } else {
          g.set(x, y, z, ASHLAR_WALL[Math.floor(hash3(sx >> 2, course, z, 37) * ASHLAR_WALL.length)], 'ashlar');
        }
      }
    }
  }

  // Dressed projecting stone window lintel (y = 10..11, x = 7..20, z = 2..3) & keystone
  for (let x = 7; x <= 20; x++) {
    g.set(x, 10, 3, COPING_PAL[x % 3], 'ashlar');
    g.set(x, 11, 3, COPING_PAL[(x + 1) % 3], 'ashlar');
  }
  g.set(13, 10, 4, COPING_PAL[3], 'ashlar');
  g.set(14, 10, 4, COPING_PAL[3], 'ashlar');
  g.set(13, 11, 4, COPING_PAL[1], 'ashlar');
  g.set(14, 11, 4, COPING_PAL[1], 'ashlar');

  // Upper wall overhang stone string-course cap (y = 13..14, z = 3)
  for (let x = 0; x < W; x++) {
    const joint = x % 7 === 0;
    g.set(x, 13, 3, joint ? MORTAR_DARK : COPING_PAL[2], joint ? 'stone' : 'ashlar');
    g.set(x, 14, 3, joint ? MORTAR_DARK : COPING_PAL[3], joint ? 'stone' : 'ashlar');
  }

  // 3. Stone lightwell retaining walls & chamfered coping rim (x = 3..24, z = 3..17)
  for (let z = 3; z <= 17; z++) {
    for (let x = 3; x <= 24; x++) {
      const inPit = x >= 6 && x <= 21 && z >= 3 && z <= 14;
      if (inPit) continue;

      const isOuter = x === 3 || x === 24 || z === 17;
      const isInnerEdge = (x === 5 || x === 22) && z <= 15 || (z === 15 && x >= 5 && x <= 22);
      // Chamfer the outer front corners slightly
      if ((x === 3 && z === 17) || (x === 24 && z === 17)) continue;

      for (let y = 1; y <= 6; y++) {
        // Chamfered top coping nose
        if (y === 6 && isOuter) continue;
        // Rebate recess for the iron grate along inner edge at y=6
        if (y === 6 && isInnerEdge) continue;

        const joint = (x % 6 === 0 && z >= 15) || (z % 5 === 0 && (x <= 5 || x >= 22));
        if (y <= 1) {
          g.set(x, y, z, WELL_DARK[Math.floor(hash3(x, y, z, 53) * WELL_DARK.length)], 'stone');
        } else if (y >= 5) {
          g.set(x, y, z, joint ? MORTAR_DARK : COPING_PAL[Math.floor(hash3(x >> 2, y, z >> 2, 59) * COPING_PAL.length)], joint ? 'stone' : 'ashlar');
        } else {
          g.set(x, y, z, joint ? MORTAR_DARK : ASHLAR_WALL[Math.floor(hash3(x >> 2, y, z >> 2, 61) * ASHLAR_WALL.length)], joint ? 'stone' : 'ashlar');
        }
      }
    }
  }

  // Dry well drainage ribs along pit floor at y = 1
  for (let x = 8; x <= 19; x += 3) {
    for (let z = 4; z <= 13; z++) {
      if (z % 2 === 0) {
        g.set(x, 1, z, WELL_DARK[1], 'stone');
      }
    }
  }

  // 4. Cast-iron horizontal security grate spanning the pit (y = 5..6)
  // Perimeter angle-iron frame sitting inside stone rebate (x = 5..22, z = 3..15)
  for (let z = 3; z <= 15; z++) {
    for (let x = 5; x <= 22; x++) {
      const isFrame = x === 5 || x === 22 || z === 3 || z === 15;
      const isCrossBar = z === 7 || z === 11;
      const isLongBar = x === 8 || x === 11 || x === 14 || x === 17 || x === 20;
      const isCenterSpine = x === 13 || x === 14;
      if (isFrame) {
        g.set(x, 5, z, IRON_PAL[0], 'iron');
        g.set(x, 6, z, IRON_PAL[(x + z) % 3], 'forged_metal');
      } else if (isCrossBar) {
        g.set(x, 5, z, IRON_PAL[1], 'iron');
      } else if (isLongBar) {
        g.set(x, 6, z, IRON_PAL[isCenterSpine ? 3 : 2], 'forged_metal');
        g.set(x, 5, z, IRON_PAL[0], 'iron');
      }
    }
  }

  // Forged anchor straps & brass studs pinning the grate to the coping rim
  const anchorPts = [
    [4, 6, 4], [23, 6, 4], [4, 6, 14], [23, 6, 14], [13, 6, 16], [14, 6, 16],
  ];
  for (let i = 0; i < anchorPts.length; i++) {
    const [ax, ay, az] = anchorPts[i];
    g.set(ax, ay, az, IRON_PAL[0], 'forged_metal');
    if (i < 4) {
      g.set(ax, ay, az + (az < 10 ? 1 : -1), BRASS_PAL[i % BRASS_PAL.length], 'brass');
    }
  }

  // 5. Low wrought-iron toe guard rail along the front & sides of the lightwell
  const postPositions = [[4, 4], [4, 10], [4, 16], [10, 16], [17, 16], [23, 16], [23, 10], [23, 4]];
  for (const [px, pz] of postPositions) {
    for (let y = 6; y <= 10; y++) {
      g.set(px, y, pz, IRON_PAL[y === 10 ? 3 : 1], 'forged_metal');
    }
    // Small brass finial cap on front corner posts
    if ((px === 4 || px === 23) && pz === 16) {
      g.set(px, 11, pz, BRASS_PAL[1], 'brass');
    }
  }
  // Top rail connecting posts at y = 9
  for (let x = 4; x <= 23; x++) {
    g.set(x, 9, 16, IRON_PAL[2], 'forged_metal');
  }
  for (let z = 4; z <= 16; z++) {
    g.set(4, 9, z, IRON_PAL[2], 'forged_metal');
    g.set(23, 9, z, IRON_PAL[2], 'forged_metal');
  }

  // 6. Moss & damp grime clusters along stone joints and pit corners
  const mossSpots = [
    [2, 1, 5], [2, 1, 9], [2, 1, 14], [25, 1, 6], [25, 1, 11], [25, 1, 15],
    [7, 1, 18], [12, 1, 18], [18, 1, 18], [21, 1, 18],
    [6, 1, 4], [21, 1, 4], [6, 1, 13], [21, 1, 13],
    [4, 2, 16], [23, 2, 16], [7, 2, 2], [20, 2, 2],
  ];
  for (let i = 0; i < mossSpots.length; i++) {
    const [mx, my, mz] = mossSpots[i];
    g.set(mx, my, mz, MOSS_PAL[i % MOSS_PAL.length], 'foliage');
  }

  return finish(idArg, g, ctx, {
    entryId,
    spec,
    backAlignedZ: 0,
    flushBackFace: true,
    dryShell: true,
    fluidContainers: Object.freeze([]),
    fluidSources: Object.freeze([]),
  });
}

export function buildVisual(ctx = {}) {
  return build(entryId, ctx);
}

export default build;
