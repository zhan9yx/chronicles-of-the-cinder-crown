import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'mc_civ_dry_wall_spout_basin';

const VS = 0.020;

const MATS = [
  'ashlar',
  'stone',
  'brass',
  'iron',
];

const PAL = {
  ashlarLight: 0xd4cab8,
  ashlarMid: 0xbdb3a1,
  ashlarDark: 0x998e7d,
  stoneRim: 0xdcd3c4,
  stoneShadow: 0x7b7265,
  dryFloor: 0xa3957f,
  brassBright: 0xdfb45b,
  brassMid: 0xb88937,
  brassDark: 0x7c5922,
  brassBore: 0x352712,
  ironDark: 0x31353b,
  ironMid: 0x4b5059,
};

const ashlarXY = paint('ashlar', PAL.ashlarMid, { plane: 'xy', courseH: 6, blockW: 14, variance: 0.03 });
const ashlarZY = paint('ashlar', PAL.ashlarMid, { plane: 'zy', courseH: 6, blockD: 12, variance: 0.03 });
const rimStone = paint('ashlar', PAL.stoneRim, { courseH: 4, blockW: 10, mortar: false, variance: 0.02 });
const dryFloorPaint = paint('ashlar', PAL.dryFloor, { plane: 'xz', blockW: 8, blockD: 8, variance: 0.03 });

// Cavity spans x=18..57 (40 voxels), z=18..37 (20 voxels), y=17..33 (17 voxels)
export const fluidContainers = [
  {
    id: 'wall_trough_basin',
    kind: 'open_stone_trough',
    closedShell: true,
    initialVolumeLiters: 0,
    initialMass: 0,
    capacityLiters: +((40 * VS) * (20 * VS) * (16 * VS) * 1000).toFixed(1),
    interiorMinMeters: {
      x: +(18 * VS).toFixed(4),
      y: +(17 * VS).toFixed(4),
      z: +(18 * VS).toFixed(4),
    },
    interiorMaxMeters: {
      x: +(58 * VS).toFixed(4),
      y: +(33 * VS).toFixed(4),
      z: +(38 * VS).toFixed(4),
    },
    material: 'stone',
    dry: true,
  },
];

function sculptBrassRosetteAndLionSpout(g, cx, cy, zWall) {
  // 1. Carved circular brass wall rosette (12 radiating petals)
  const rosetteR = 9.0;
  for (let y = Math.floor(cy - rosetteR - 1); y <= Math.ceil(cy + rosetteR + 1); y++) {
    for (let x = Math.floor(cx - rosetteR - 1); x <= Math.ceil(cx + rosetteR + 1); x++) {
      const dx = x - cx;
      const dy = y - cy;
      const r = Math.hypot(dx, dy);
      const ang = Math.atan2(dy, dx);
      const petal = Math.cos(ang * 12) * 0.9;
      if (r <= rosetteR + petal) {
        const thick = r > rosetteR - 1.8 ? 1 : (r > 5.0 ? 2 : 3);
        const col = r > rosetteR - 1.3
          ? PAL.brassDark
          : (Math.cos(ang * 12) > 0.15 ? PAL.brassBright : PAL.brassMid);
        for (let dz = 0; dz < thick; dz++) {
          g.set(x, y, zWall + dz, dz === thick - 1 ? col : PAL.brassDark, 'brass');
        }
      }
    }
  }

  // 2. Lion head relief emerging from the rosette center
  const maneR = 6.2;
  for (let dy = -7; dy <= 7; dy++) {
    for (let dx = -7; dx <= 7; dx++) {
      const r = Math.hypot(dx, dy);
      const ang = Math.atan2(dy, dx);
      const tuft = Math.cos(ang * 10) * 0.7;
      if (r <= maneR + tuft && r >= 1.5) {
        const zOut = r > 4.0 ? 3 : 4;
        const col = Math.cos(ang * 10) > 0 ? PAL.brassBright : PAL.brassMid;
        for (let dz = 2; dz <= zOut; dz++) {
          g.set(Math.round(cx + dx), Math.round(cy + dy), zWall + dz, dz === zOut ? col : PAL.brassDark, 'brass');
        }
      }
    }
  }

  // Rounded lion face / brow / cheeks / chin
  for (let dy = -4; dy <= 4; dy++) {
    for (let dx = -4; dx <= 4; dx++) {
      const d = Math.hypot(dx / 3.9, dy / 4.2);
      if (d <= 1.0) {
        const zMax = Math.round(4 + (1 - d * d) * 3.0);
        for (let dz = 2; dz <= zMax; dz++) {
          g.set(Math.round(cx + dx), Math.round(cy + dy), zWall + dz, dz >= zMax - 1 ? PAL.brassBright : PAL.brassMid, 'brass');
        }
      }
    }
  }

  // Prominent brow ridge
  for (let dx = -3; dx <= 3; dx++) {
    g.set(Math.round(cx + dx), cy + 2, zWall + 6, PAL.brassBright, 'brass');
    g.set(Math.round(cx + dx), cy + 1, zWall + 7, PAL.brassMid, 'brass');
  }

  // Recessed eyes
  for (const s of [-1, 1]) {
    g.set(Math.round(cx + s * 2), cy + 1, zWall + 6, PAL.brassBore, 'brass');
    g.set(Math.round(cx + s * 2), cy + 1, zWall + 7, PAL.brassDark, 'brass');
  }

  // Nose bridge & snout tip
  g.set(Math.round(cx), cy + 2, zWall + 7, PAL.brassBright, 'brass');
  g.set(Math.round(cx), cy + 1, zWall + 8, PAL.brassBright, 'brass');
  g.set(Math.round(cx), cy, zWall + 8, PAL.brassBright, 'brass');
  g.set(Math.round(cx - 1), cy, zWall + 7, PAL.brassMid, 'brass');
  g.set(Math.round(cx + 1), cy, zWall + 7, PAL.brassMid, 'brass');
  g.set(Math.round(cx), cy - 1, zWall + 8, PAL.brassDark, 'brass');

  // Whisker pads & lower jaw
  for (const s of [-1, 1]) {
    g.set(Math.round(cx + s * 2), cy - 1, zWall + 6, PAL.brassBright, 'brass');
    g.set(Math.round(cx + s * 2), cy - 2, zWall + 6, PAL.brassMid, 'brass');
  }
  for (let dx = -2; dx <= 2; dx++) {
    g.set(Math.round(cx + dx), cy - 3, zWall + 5, PAL.brassMid, 'brass');
    g.set(Math.round(cx + dx), cy - 3, zWall + 6, PAL.brassDark, 'brass');
  }

  // 3. Protruding tapered brass spout tube with flared collar & hollow dark bore
  for (let dz = 6; dz <= 13; dz++) {
    const t = (dz - 6) / 7;
    const drop = -2 - t * 2.2;
    const rad = t > 0.78 ? 1.8 : (t < 0.2 ? 1.9 : 1.45);
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (Math.hypot(dx, dy) <= rad) {
          const col = t > 0.78 || dy > 0 ? PAL.brassBright : PAL.brassMid;
          g.set(Math.round(cx + dx), Math.round(cy + drop + dy), zWall + dz, col, 'brass');
        }
      }
    }
  }
  // Hollow bore inside spout mouth
  g.clear(Math.round(cx), Math.round(cy - 4), zWall + 13);
  g.set(Math.round(cx), Math.round(cy - 4), zWall + 12, PAL.brassBore, 'brass');
}

export function build(ctx = {}) {
  const dimX = 76;
  const dimY = 98;
  const dimZ = 54;
  const cx = 37.5;

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VS,
    materialKeys: MATS,
  });

  // 1. Chamfered ashlar backplate (z=4..13, x=8..67, y=0..72)
  for (let y = 0; y <= 72; y++) {
    for (let z = 4; z <= 13; z++) {
      for (let x = 8; x <= 67; x++) {
        // Slight vertical chamfer on back edges (x=8, x=67 at z=4)
        if ((x === 8 || x === 67) && z === 4) continue;
        // Base plinth steps out 1 voxel at y=0..9
        let col = ashlarXY(x, y, z);
        let mat = 'ashlar';
        if (y <= 9) {
          col = y <= 2 ? PAL.ashlarDark : rimStone(x, y, z);
          mat = y <= 2 ? 'stone' : 'ashlar';
        }
        g.set(x, y, z, col, mat);
      }
    }
  }

  // Stepped base plinth molding along bottom of backplate
  for (let y = 0; y <= 8; y++) {
    const zMax = y <= 2 ? 16 : (y <= 6 ? 15 : 14);
    for (let z = 4; z <= zMax; z++) {
      for (let x = 6; x <= 69; x++) {
        if ((x === 6 || x === 69) && (z === 4 || z === zMax)) continue;
        g.set(x, y, z, y <= 2 ? PAL.ashlarDark : PAL.stoneRim, 'stone');
      }
    }
  }

  // 2. Flanking classical pilasters (x=10..17 and x=58..65, y=9..70)
  const pilasterRanges = [[10, 17], [58, 65]];
  for (const [x0, x1] of pilasterRanges) {
    const pxMid = (x0 + x1) * 0.5;
    for (let y = 9; y <= 70; y++) {
      let zMax = 16;
      if (y <= 13 || y >= 65) zMax = 17; // plinth & capital projection
      for (let z = 13; z <= zMax; z++) {
        for (let x = x0; x <= x1; x++) {
          let col = rimStone(x, y, z);
          // 2 subtle vertical flutes on pilaster shaft
          if (y >= 15 && y <= 63 && z === zMax && Math.abs(Math.abs(x - pxMid) - 1.5) < 0.6) {
            col = PAL.stoneShadow;
          }
          g.set(x, y, z, col, 'stone');
        }
      }
    }
  }

  // 3. Recessed arched niche in backplate (y=36..66, x=22..53) + molded archivolt
  const nicheCy = 52;
  const nicheR = 14.5;
  for (let y = 36; y <= 69; y++) {
    for (let x = 19; x <= 56; x++) {
      const dx = x - cx;
      const dy = y - nicheCy;
      const inArch = dy >= 0 ? Math.hypot(dx, dy) <= nicheR : Math.abs(dx) <= nicheR;
      if (inArch) {
        // Carve recessed back niche 3 voxels deep
        for (let z = 11; z <= 13; z++) {
          g.clear(x, y, z);
        }
        g.set(x, y, 10, PAL.stoneShadow, 'ashlar');
      } else {
        // Projecting molded archivolt frame around the arch
        const dist = dy >= 0 ? Math.hypot(dx, dy) : Math.abs(dx);
        if (dist > nicheR && dist <= nicheR + 3.2 && y >= 36) {
          const isKeystone = dy > nicheR - 1.0 && Math.abs(dx) <= 2.6;
          g.set(x, y, 14, isKeystone ? PAL.stoneRim : rimStone(x, y, 14), 'stone');
          if (dist <= nicheR + 2.0 || isKeystone) {
            g.set(x, y, 15, PAL.stoneRim, 'stone');
          }
        }
      }
    }
  }

  // 4. Entablature, dentil course, and triangular pediment (y=70..95)
  // Dentil teeth under cornice
  for (let x = 8; x <= 67; x++) {
    if ((x % 4) < 2) {
      g.set(x, 70, 15, PAL.stoneRim, 'stone');
      g.set(x, 70, 16, PAL.stoneRim, 'stone');
    }
    for (let z = 4; z <= 17; z++) {
      g.set(x, 71, z, PAL.stoneRim, 'stone');
      g.set(x, 72, z, PAL.ashlarMid, 'ashlar');
    }
  }
  // Projecting horizontal cornice
  for (let y = 73; y <= 75; y++) {
    const xPad = y === 75 ? 4 : 5;
    const zMax = y === 75 ? 18 : 19;
    for (let z = 4; z <= zMax; z++) {
      for (let x = xPad; x <= dimX - 1 - xPad; x++) {
        g.set(x, y, z, PAL.stoneRim, 'stone');
      }
    }
  }

  // Triangular pediment gable with recessed tympanum
  for (let y = 76; y <= 92; y++) {
    const t = (y - 76) / 16;
    const halfSpan = Math.round(32 * (1 - t));
    const xMin = Math.floor(cx - halfSpan);
    const xMax = Math.ceil(cx + halfSpan);
    for (let x = xMin; x <= xMax; x++) {
      const distEdge = Math.min(x - xMin, xMax - x);
      const isRakingCornice = distEdge <= 2 || y >= 90;
      for (let z = 4; z <= (isRakingCornice ? 17 : 14); z++) {
        if (isRakingCornice) {
          g.set(x, y, z, PAL.stoneRim, 'stone');
        } else {
          g.set(x, y, z, ashlarXY(x, y, z), 'ashlar');
        }
      }
    }
  }

  // Small carved stone/brass medallion in tympanum
  for (let y = 78; y <= 84; y++) {
    for (let x = 34; x <= 41; x++) {
      const d = Math.hypot(x - cx, y - 81);
      if (d <= 3.0) {
        g.set(x, y, 15, d <= 1.4 ? PAL.brassBright : PAL.brassMid, 'brass');
      }
    }
  }
  // Peak finial knob
  g.box(36, 93, 9, 39, 95, 13, PAL.brassMid, 'brass');
  g.box(37, 96, 10, 38, 96, 12, PAL.brassBright, 'brass');

  // 5. Sculpted brass wall rosette + lion spout head inside niche
  sculptBrassRosetteAndLionSpout(g, cx, 52, 11);

  // 6. Grounded stepped pedestal base supporting trough basin (y=0..11)
  for (let y = 0; y <= 11; y++) {
    const xMin = y <= 2 ? 13 : (y <= 9 ? 16 : 14);
    const xMax = y <= 2 ? 62 : (y <= 9 ? 59 : 61);
    const zMax = y <= 2 ? 42 : (y <= 9 ? 39 : 41);
    for (let z = 14; z <= zMax; z++) {
      for (let x = xMin; x <= xMax; x++) {
        // Chamfer front corners
        const corner = (x - xMin < 3 || xMax - x < 3) && zMax - z < 3;
        if (corner && y >= 3) continue;
        const col = y <= 2 ? PAL.ashlarDark : (y >= 10 ? PAL.stoneRim : ashlarXY(x, y, z));
        g.set(x, y, z, col, y <= 2 || y >= 10 ? 'stone' : 'ashlar');
      }
    }
  }

  // 7. Hollowed projecting stone trough basin (x=12..63, z=14..43, y=12..33)
  // Solid floor y=12..16
  for (let y = 12; y <= 16; y++) {
    for (let z = 14; z <= 43; z++) {
      for (let x = 12; x <= 63; x++) {
        const corner = (x < 15 || x > 60) && z > 40;
        if (corner) continue;
        const isInteriorFloor = y === 16 && x >= 18 && x <= 57 && z >= 18 && z <= 37;
        const col = isInteriorFloor ? dryFloorPaint(x, y, z) : (z === 43 ? ashlarXY(x, y, z) : ashlarZY(x, y, z));
        g.set(x, y, z, col, isInteriorFloor ? 'stone' : 'ashlar');
      }
    }
  }

  // Trough perimeter walls (y=17..29) - properly HOLLOWED DRY interior (x=18..57, z=18..37)
  for (let y = 17; y <= 29; y++) {
    for (let z = 14; z <= 43; z++) {
      for (let x = 12; x <= 63; x++) {
        const inCavity = x >= 18 && x <= 57 && z >= 18 && z <= 37;
        if (inCavity) continue;
        const corner = (x < 15 || x > 60) && z > 40;
        if (corner) continue;

        // Carved recessed panels on front face (z=43) and side faces (x=12, x=63)
        if (y >= 20 && y <= 26) {
          if (z === 43 && x >= 20 && x <= 55 && Math.abs(x - cx) > 2.2) continue;
          if ((x === 12 || x === 63) && z >= 21 && z <= 35) continue;
        }
        const col = (x === 12 || x === 63) ? ashlarZY(x, y, z) : ashlarXY(x, y, z);
        g.set(x, y, z, col, 'ashlar');
      }
    }
  }

  // Carved recessed backplate decorative moldings & corner quoins
  for (let y = 10; y <= 68; y += 6) {
    const qLen = ((y / 6) & 1) === 0 ? 4 : 2;
    for (let dy = 0; dy <= 3; dy++) {
      g.box(7, y + dy, 5, 7 + qLen, y + dy, 13, PAL.stoneRim, 'stone');
      g.box(68 - qLen, y + dy, 5, 68, y + dy, 13, PAL.stoneRim, 'stone');
    }
  }

  // Carved molded coping rim (y=29..33) overhanging inner & outer edges
  for (let y = 29; y <= 33; y++) {
    const outPad = y >= 31 ? 2 : 1;
    const inPad = y >= 32 ? 1 : 0;
    for (let z = 14; z <= 43 + outPad; z++) {
      for (let x = 12 - outPad; x <= 63 + outPad; x++) {
        const inCavity = x >= 18 - inPad && x <= 57 + inPad && z >= 18 && z <= 37 + inPad;
        if (inCavity) continue;
        const corner = (x < 14 || x > 61) && z > 41 + outPad - 1;
        if (corner) continue;
        g.set(x, y, z, rimStone(x, y, z), 'stone');
      }
    }
  }

  // Extra molded corbel ribs along lower trough skirt for crisp baked AO
  for (let x = 18; x <= 57; x += 6) {
    g.box(x, 12, 41, x + 2, 16, 43, PAL.stoneRim, 'stone');
    g.box(x, 14, 42, x + 2, 16, 44, PAL.stoneRim, 'stone');
  }

  // 8. Dark iron drain grate flush on dry interior trough floor (y=16)
  for (let z = 23; z <= 32; z++) {
    for (let x = 33; x <= 42; x++) {
      const dx = x - cx;
      const dz = z - 27.5;
      const d = Math.hypot(dx, dz);
      if (d <= 4.5) {
        const isFrame = d >= 3.3;
        const isBar = Math.abs(dx) < 0.7 || Math.abs(dz) < 0.7;
        if (isFrame || isBar) {
          g.set(x, 16, z, isFrame ? PAL.ironDark : PAL.ironMid, 'iron');
        } else {
          // Recessed dark drain channel
          g.clear(x, 16, z);
          g.set(x, 15, z, PAL.brassBore, 'iron');
        }
      }
    }
  }

  g.pruneFloatingVoxels();

  const handle = buildCraftAssetHandle(entryId, g, {
    lodLevel: ctx.lodLevel ?? 0,
    aoStrength: 1.0,
    heightGroundShade: 0.10,
    pivotOrigin: 'feet_bottom_center',
  });
  handle.fluidContainers = fluidContainers;
  return handle;
}

export const buildVisual = build;

export const entry = {
  id: entryId,
  name: 'Dry Wall Spout Basin',
  category: 'props_civic',
  voxelSizeMeters: VS,
  buildVisual: build,
  build,
  fluidContainers,
  atomicSpec: {
    assetClass: 'civic_dry_wall_fountain',
    footprintMeters: [1.32, 1.94, 0.84],
    materialKeys: MATS,
    dryBasins: 1,
    lionHeadReliefs: 1,
    wallRosette: true,
    pediment: 'triangular_classical',
    drainGrate: 'forged_iron',
    waterVoxels: 0,
  },
};

export const entries = [entry];
export default build;
