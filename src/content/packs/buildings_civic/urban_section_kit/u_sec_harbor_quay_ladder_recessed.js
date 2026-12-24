import { grid, paint, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'u_sec_harbor_quay_ladder_recessed';

export const spec = Object.freeze({
  id: entryId,
  nameZh: '码头石壁内嵌铁梯登岸口',
  subGroup: 'harbor',
  footprintM: Object.freeze([1.4, 2.2, 0.9]),
  worldRole: 'harbor_prop',
  zones: Object.freeze(['harbor', 'canal']),
  voxelSizeMeters: 0.05,
  dryShell: true,
});

const VOXEL_SIZE = 0.05;
const DIM_X = 28;
const DIM_Y = 44;
const DIM_Z = 18;

function hash2(x, y, z, seed = 13) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function build(id = entryId, ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);

  // Curated basalt, dressed granite coping, forged iron, and damp algae palettes
  const basaltWall = paint('ashlar', 0x565b61, { plane: 'xy', courseH: 4, blockW: 7, variance: 0.09 });
  const basaltSide = paint('ashlar', 0x52575d, { plane: 'zy', courseH: 4, blockD: 6, variance: 0.08 });
  const basaltWet = paint('ashlar', 0x383e44, { plane: 'xy', courseH: 4, blockW: 7, variance: 0.09 });
  const copingTop = paint('ashlar', 0x82878c, { plane: 'xz', blockW: 7, blockD: 6, variance: 0.08 });
  const copingFace = paint('ashlar', 0x767b80, { plane: 'xy', courseH: 4, blockW: 7, variance: 0.08 });
  const graniteTrim = (x, y, z) => {
    const h = hash2(x, y, z, 23);
    return h < 0.35 ? 0x6e7378 : h < 0.7 ? 0x7b8085 : 0x888d92;
  };
  const ironForged = paint('metal', 0x35393e, { variance: 0.08 });
  const ironWorn = paint('metal', 0x50565c, { variance: 0.07 });
  const rustAccent = (x, y, z) => (hash2(x, y, z, 53) < 0.5 ? 0x6a442d : 0x573725);
  const mossColor = (x, y, z) => {
    const h = hash2(x, y, z, 71);
    return h < 0.35 ? 0x344f2f : h < 0.7 ? 0x425e39 : 0x526e44;
  };

  // 1. Grounded plinth / tidal base step (y = 0..3, z = 0..14)
  for (let y = 0; y <= 3; y += 1) {
    for (let z = 0; z <= 14; z += 1) {
      for (let x = 0; x <= 27; x += 1) {
        if (y === 3 && z === 14) continue; // Beveled top front edge of plinth
        if ((x === 0 || x === 27) && z === 14) continue;
        const col = y <= 1 ? basaltWet(x, y, z) : basaltWall(x, y, z);
        g.set(x, y, z, col, 'stone');
      }
    }
  }

  // 2. Main dressed basalt quay wall (y = 4..36, z = 0..12)
  for (let y = 4; y <= 36; y += 1) {
    for (let z = 0; z <= 12; z += 1) {
      for (let x = 0; x <= 27; x += 1) {
        const isWet = y <= 13;
        let col;
        if (z === 0 || z === 12) {
          col = isWet ? basaltWet(x, y, z) : basaltWall(x, y, z);
        } else if (x === 0 || x === 27) {
          col = isWet ? basaltWet(x, y, z) : basaltSide(x, y, z);
        } else {
          col = isWet ? basaltWet(x, y, z) : basaltWall(x, y, z);
        }
        g.set(x, y, z, col, isWet ? 'stone' : 'ashlar');
      }
    }
  }

  // Subtle decorative horizontal string course molding at y = 24 on outer piers
  for (let x = 0; x <= 27; x += 1) {
    if (x >= 7 && x <= 20) continue;
    g.set(x, 24, 13, graniteTrim(x, 24, 13), 'ashlar');
    g.set(x, 23, 13, 0x4b5056, 'stone');
  }

  // Vertical chamfered quoining/jamb stones flanking the recessed ladder niche
  for (let y = 4; y <= 36; y += 1) {
    const isLong = Math.floor(y / 4) % 2 === 0;
    const leftW = isLong ? 2 : 1;
    for (let dx = 0; dx < leftW; dx += 1) {
      g.set(7 - dx, y, 13, y <= 12 ? basaltWet(7 - dx, y, 13) : graniteTrim(7 - dx, y, 13), 'ashlar');
      g.set(20 + dx, y, 13, y <= 12 ? basaltWet(20 + dx, y, 13) : graniteTrim(20 + dx, y, 13), 'ashlar');
    }
  }

  // 3. Carve deep vertical ladder niche (x = 8..19, y = 4..36, z = 6..12)
  g.clearBox(8, 4, 6, 19, 36, 12);

  // Chamfer niche interior corners at front jambs (y = 4..36)
  for (let y = 4; y <= 36; y += 1) {
    // Dark damp recess mortar backing
    for (let x = 8; x <= 19; x += 1) {
      const col = y <= 14 ? 0x2c3237 : basaltWall(x, y, 5);
      g.set(x, y, 5, col, 'stone');
      // Subtle algae streaks in wet lower niche
      if (y <= 15 && (x === 8 || x === 9 || x === 18 || x === 19) && hash2(x, y, 6, 89) > 0.62) {
        g.set(x, y, 6, mossColor(x, y, 6), 'foliage');
      }
    }
    // Slight recessed bevel trim at top corners of niche
    if (y === 36) {
      g.set(8, y, 6, 0x454a50, 'stone');
      g.set(19, y, 6, 0x454a50, 'stone');
    }
  }

  // Stepped drainage sill inside bottom of niche
  for (let x = 8; x <= 19; x += 1) {
    g.set(x, 3, 12, 0x3b4147, 'stone');
    g.set(x, 3, 13, 0x474e54, 'stone');
    if (hash2(x, 4, 11, 47) > 0.68) {
      g.set(x, 4, 11, mossColor(x, 4, 11), 'foliage');
    }
  }

  // Small weep-hole recesses on rear wall face for finished 360-degree craft
  for (const wx of [5, 13, 22]) {
    g.clearBox(wx, 10, 0, wx + 1, 11, 1);
    g.set(wx, 9, 0, 0x3f454b, 'stone');
    g.set(wx + 1, 9, 0, 0x3f454b, 'stone');
    g.set(wx, 10, 2, 0x292e33, 'stone');
    g.set(wx + 1, 10, 2, 0x292e33, 'stone');
  }

  // 4. Overhanging dressed granite coping stone slab (y = 37..40, z = 0..15)
  for (let y = 37; y <= 40; y += 1) {
    for (let z = 0; z <= 15; z += 1) {
      for (let x = 0; x <= 27; x += 1) {
        // Beveled front & rear overhang edges
        if (y === 40 && (z === 0 || z === 15)) continue;
        if (y === 40 && (x === 0 || x === 27)) continue;
        if (y === 37 && z === 15) continue;
        const col = y === 40 ? copingTop(x, y, z) : copingFace(x, y, z);
        g.set(x, y, z, col, 'ashlar');
      }
    }
  }
  // Cut subtle hand-clearance notch in front coping overhang aligned with ladder niche
  g.clearBox(9, 37, 13, 18, 39, 15);
  g.clearBox(9, 40, 14, 18, 40, 14);
  // Restore clean chamfered stone lip along notch interior
  for (let x = 9; x <= 18; x += 1) {
    g.set(x, 40, 13, 0x70757a, 'ashlar');
  }

  // Moss/weathering crevices beneath coping lip and along tidal line
  for (let x = 1; x <= 26; x += 1) {
    if (x >= 8 && x <= 19) continue;
    if (hash2(x, 36, 13, 101) > 0.72) {
      g.set(x, 36, 13, mossColor(x, 36, 13), 'foliage');
    }
    if (hash2(x, 4, 13, 113) > 0.58) {
      g.set(x, 4, 13, mossColor(x, 4, 13), 'foliage');
    }
  }

  // 5. Recessed forged-iron rung ladder (x = 9..18, z = 9..10)
  // Vertical iron side stiles
  for (let y = 5; y <= 40; y += 1) {
    for (const sx of [9, 18]) {
      const col = y <= 14 ? rustAccent(sx, y, 9) : ironForged(sx, y, 9);
      g.set(sx, y, 9, col, 'forged_metal');
      g.set(sx, y, 10, y <= 14 ? ironForged(sx, y, 10) : ironWorn(sx, y, 10), 'iron');
    }
  }

  // Horizontal forged-iron rungs (7 rungs, spaced 5 voxels = 0.25m apart)
  const rungHeights = [7, 12, 17, 22, 27, 32, 37];
  for (const ry of rungHeights) {
    for (let x = 10; x <= 17; x += 1) {
      const isRusty = ry <= 12 && hash2(x, ry, 10, 131) > 0.6;
      const col = isRusty ? rustAccent(x, ry, 10) : x >= 11 && x <= 16 ? ironWorn(x, ry, 10) : ironForged(x, ry, 10);
      g.set(x, ry, 10, col, 'iron');
    }
    // Iron bolt bosses flanking each rung
    g.set(9, ry, 11, 0x5c636a, 'forged_metal');
    g.set(18, ry, 11, 0x5c636a, 'forged_metal');
  }

  // Wall stand-off brackets anchoring side stiles to the back wall of niche
  for (const by of [9, 19, 29, 36]) {
    for (const sx of [9, 18]) {
      for (let z = 6; z <= 8; z += 1) {
        g.set(sx, by, z, ironForged(sx, by, z), 'forged_metal');
      }
      g.set(sx, by + 1, 6, 0x4c5258, 'iron');
    }
  }

  // 6. Curved forged-iron top grab-handles arching over the coping slab (y = 40..43)
  for (const sx of [9, 18]) {
    strand(g, [
      [sx, 40, 10],
      [sx, 42, 10],
      [sx, 43, 9],
      [sx, 43, 6],
      [sx, 42, 5],
      [sx, 40, 5],
    ], ironWorn, 0, 'forged_metal');
    // Iron anchor flange plate bolted onto coping top
    g.set(sx, 41, 5, ironForged(sx, 41, 5), 'iron');
    g.set(sx - 1, 40, 5, 0x4c5258, 'iron');
    g.set(sx + 1, 40, 5, 0x4c5258, 'iron');
    // Brass indicator rivet on top of grab rail socket
    g.set(sx, 41, 10, 0x9b834e, 'brass');
  }

  // 7. Recessed iron mooring ring on right front pier for harbor authenticity
  const ringCx = 23;
  const ringCy = 29;
  g.box(ringCx - 1, ringCy - 1, 13, ringCx + 1, ringCy + 1, 13, ironForged, 'forged_metal');
  g.set(ringCx, ringCy, 14, 0x9b834e, 'brass');
  strand(g, [
    [ringCx - 1, ringCy - 1, 14],
    [ringCx - 1, ringCy - 3, 14],
    [ringCx, ringCy - 4, 14],
    [ringCx + 1, ringCy - 3, 14],
    [ringCx + 1, ringCy - 1, 14],
  ], ironWorn, 0, 'iron');

  // Grounding safety
  g.pruneFloatingVoxels?.({ minY: 0 });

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
