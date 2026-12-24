import { grid, paint, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'sw_conn_arcade_harbor_basalt_vault';
export const entryId = id;
export const name = 'Harbor Basalt Vaulted Arcade Span';
export const nameZh = '港区玄武岩重拱遮雨廊跨';
export const subGroup = 'arcade';
export const voxelSizeMeters = 0.0625;

const DIM_X = 64; // 4.00 m
const DIM_Y = 72; // 4.50 m
const DIM_Z = 32; // 2.00 m

function hash3(x, y, z, seed = 31) {
  let h = (
    Math.imul(x | 0, 374761393) +
    Math.imul(y | 0, 668265263) +
    Math.imul(z | 0, 2147483647) +
    Math.imul(seed | 0, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

const basaltWallXY = paint('ashlar', 0x383e45, { plane: 'xy', courseH: 5, blockW: 10, variance: 0.09 });
const basaltWallZY = paint('ashlar', 0x343a40, { plane: 'zy', courseH: 5, blockD: 8, variance: 0.09 });
const basaltDark = paint('ashlar', 0x2a2f35, { plane: 'xy', courseH: 4, blockW: 8, variance: 0.08 });
const basaltLight = paint('ashlar', 0x4b535c, { plane: 'xy', courseH: 4, blockW: 8, variance: 0.08 });
const basaltDeck = paint('ashlar', 0x3e444b, { plane: 'xz', blockW: 8, blockD: 6, variance: 0.08 });
const ironPaint = paint('metal', 0x2b2f35, { variance: 0.07 });
const ironRust = paint('metal', 0x564133, { variance: 0.09 });
const brassPaint = paint('metal', 0xb68f42, { variance: 0.06 });

function saltCrust(x, y, z) {
  const h = hash3(x, y, z, 71);
  if (h < 0.34) return 0xbec2ba;
  if (h < 0.72) return 0xd2d5cc;
  return 0xe0e2d8;
}

function seaMoss(x, y, z) {
  const h = hash3(x, y, z, 97);
  if (h < 0.38) return 0x2a4030;
  if (h < 0.74) return 0x38533a;
  return 0x456343;
}

function cobbleColor(x, y, z) {
  const h = hash3(x, y, z, 113);
  if (h < 0.3) return 0x30353b;
  if (h < 0.68) return 0x3d434a;
  return 0x4a5058;
}

export function build(opts = {}) {
  const ctx = opts && typeof opts === 'object' ? opts : {};
  const g = grid(DIM_X, DIM_Y, DIM_Z, voxelSizeMeters);

  // Arch geometry: guaranteed hollow walkable clearance
  // Clear span x = 13..50 -> 38 voxels = 2.375 m (>= 2.2 m)
  // Walking floor top surface y = 0 (solid 1-voxel slab), inner crown y = 46 -> 45 voxels clear height = 2.8125 m (>= 2.6 m)
  const cx = 31.5;
  const cy = 27.0;
  const rInner = 19.0; // inner crown y = 46
  const rVoussoirOut = 24.0;
  const pierL = 12; // left pier occupies x = 0..12
  const pierR = 51; // right pier occupies x = 51..63

  // 1. Solid grounded basalt flagstone paving across full footprint at y = 0 (min.y === 0)
  for (let z = 0; z < DIM_Z; z++) {
    for (let x = 0; x < DIM_X; x++) {
      const seam = (x % 8 === 0) || (z % 6 === 0);
      if (seam) {
        g.set(x, 0, z, 0x25292e, 'soil');
      } else {
        g.set(x, 0, z, cobbleColor(x, 0, z), 'stone');
      }
    }
  }

  // Subtle raised curb apron edges under piers (y = 1, x = 0..13 and x = 50..63)
  for (let z = 0; z < DIM_Z; z++) {
    for (let x = 0; x <= 13; x++) {
      g.set(x, 1, z, basaltDark(x, 1, z), 'ashlar');
    }
    for (let x = 50; x < DIM_X; x++) {
      g.set(x, 1, z, basaltDark(x, 1, z), 'ashlar');
    }
  }

  // 2. Massive harbor basalt piers (x = 0..12 and x = 51..63, y = 1..66, z = 0..31)
  for (let y = 1; y <= 66; y++) {
    for (let z = 0; z < DIM_Z; z++) {
      for (let x = 0; x <= pierL; x++) {
        const isFrontRear = z === 0 || z === DIM_Z - 1;
        const isInner = x === pierL;
        const baseColor = y <= 8
          ? basaltDark(x, y, z)
          : (isFrontRear ? basaltWallXY(x, y, z) : (isInner ? basaltWallZY(x, y, z) : basaltWallXY(x, y, z)));
        g.set(x, y, z, baseColor, y <= 8 ? 'stone' : 'ashlar');
      }
      for (let x = pierR; x < DIM_X; x++) {
        const isFrontRear = z === 0 || z === DIM_Z - 1;
        const isInner = x === pierR;
        const baseColor = y <= 8
          ? basaltDark(x, y, z)
          : (isFrontRear ? basaltWallXY(x, y, z) : (isInner ? basaltWallZY(x, y, z) : basaltWallXY(x, y, z)));
        g.set(x, y, z, baseColor, y <= 8 ? 'stone' : 'ashlar');
      }
    }
  }

  // 3. Stepped battered pier plinths (y = 1..7) & corner bevel guards
  for (let y = 1; y <= 6; y++) {
    for (let z = 0; z < DIM_Z; z++) {
      // Slightly projecting inward plinth toe (1 voxel only at y = 1..4 so clear span stays 38 voxels at y >= 5)
      if (y <= 4) {
        g.set(pierL + 1, y, z, basaltDark(pierL + 1, y, z), 'stone');
        g.set(pierR - 1, y, z, basaltDark(pierR - 1, y, z), 'stone');
      }
      // Subtle weathered chamfer cut on outer pier plinth corners
      if (y === 6) {
        g.set(pierL, y, z, basaltLight(pierL, y, z), 'ashlar');
        g.set(pierR, y, z, basaltLight(pierR, y, z), 'ashlar');
      }
    }
  }
  // Angled wagon wheel-guard blocks on front inner corners (z = 27..31, y = 1..7)
  for (let y = 1; y <= 7; y++) {
    for (let z = 27; z < DIM_Z; z++) {
      if (y === 7 && z === 27) continue;
      g.set(13, y, z, basaltDark(13, y, z), 'stone');
      g.set(50, y, z, basaltDark(50, y, z), 'stone');
    }
  }
  // Iron angle-strap bumpers protecting inner front corners
  g.box(13, 2, 31, 13, 6, 31, ironPaint(13, 4, 31), 'forged_metal');
  g.box(50, 2, 31, 50, 6, 31, ironPaint(50, 4, 31), 'forged_metal');
  g.set(12, 6, 31, ironRust(12, 6, 31), 'iron');
  g.set(51, 6, 31, ironRust(51, 6, 31), 'iron');

  // 4. Impost cornice bands at vault springing (y = 24..26)
  for (let z = 0; z < DIM_Z; z++) {
    for (let y = 24; y <= 26; y++) {
      const overhang = y === 26 ? 1 : 0;
      g.set(pierL + 1, y, z, basaltLight(pierL + 1, y, z), 'ashlar');
      g.set(pierR - 1, y, z, basaltLight(pierR - 1, y, z), 'ashlar');
      if (overhang && (z === 0 || z === DIM_Z - 1)) {
        for (let x = 0; x <= pierL; x++) {
          g.set(x, y, z, basaltLight(x, y, z), 'ashlar');
        }
        for (let x = pierR; x < DIM_X; x++) {
          g.set(x, y, z, basaltLight(x, y, z), 'ashlar');
        }
      }
    }
  }

  // 5. Heavy semi-circular barrel vault & spandrel wall above arch (x = 12..51, y = 27..66)
  for (let y = 27; y <= 66; y++) {
    for (let x = 12; x <= 51; x++) {
      const dx = x - cx;
      const dy = y - cy;
      const dist = Math.hypot(dx, dy);

      // Keep interior aperture strictly hollow!
      if (dist < rInner) continue;

      const angle = Math.atan2(dy, dx); // 0 .. PI
      const isVoussoirRing = dist >= rInner && dist <= rVoussoirOut && y >= 27;
      // Alternating heavy wedge voussoir blocks (~13 wedges across 180 deg)
      const wedgeIdx = Math.floor((angle / Math.PI) * 13);
      const isWedgeJoint = Math.abs(((angle / Math.PI) * 13) - Math.round((angle / Math.PI) * 13)) < 0.045;
      const isKeystone = isVoussoirRing && wedgeIdx === 6 && dist <= rVoussoirOut + 1.4;

      for (let z = 0; z < DIM_Z; z++) {
        const isFrontRear = z <= 2 || z >= DIM_Z - 3;
        const isCenterRib = z >= 14 && z <= 17;
        const isVaultFace = z === 0 || z === DIM_Z - 1;

        if (isVoussoirRing) {
          let col;
          let mat = 'ashlar';
          if (isKeystone) {
            col = basaltLight(x, y, z);
          } else if (isWedgeJoint && (isFrontRear || dist < rInner + 1.8)) {
            col = 0x1e2226;
            mat = 'stone';
          } else {
            col = (wedgeIdx & 1) === 0 ? basaltDark(x, y, z) : basaltWallXY(x, y, z);
          }
          g.set(x, y, z, col, mat);

          // Stepped proud voussoirs on front/rear arches (projecting 1 voxel out at alternate blocks? Keep inside grid z=0..31 by recessing spandrel wall slightly!)
          if (isVaultFace && !isWedgeJoint && (wedgeIdx & 1) === 1 && dist <= rVoussoirOut - 0.5) {
            g.set(x, y, z, basaltLight(x, y, z), 'ashlar');
          }
        } else if (y <= 53) {
          // Recessed spandrel masonry wall (recessed by 1 voxel at front/rear so voussoirs read strongly)
          if (z === 0 || z === DIM_Z - 1) {
            // Leave outer face open on spandrel triangle so voussoir ring stands proud!
            continue;
          }
          g.set(x, y, z, basaltWallXY(x, y, z), 'ashlar');
        } else {
          // Solid upper entablature & parapet wall (y = 54..66)
          // Recessed blind-arch relief panels on front/rear faces above spandrels
          const inLeftPanel = x >= 15 && x <= 26 && y >= 56 && y <= 61;
          const inRightPanel = x >= 37 && x <= 48 && y >= 56 && y <= 61;
          if ((z === 0 || z === DIM_Z - 1) && (inLeftPanel || inRightPanel)) {
            continue;
          }
          g.set(x, y, z, y >= 62 ? basaltLight(x, y, z) : basaltWallXY(x, y, z), 'ashlar');
        }

        // Slightly projecting internal vault ribs along soffit
        if ((isFrontRear || isCenterRib) && dist >= rInner - 0.8 && dist < rInner + 0.5) {
          // Keep crown center strictly >= y = 45 so walkable height remains 44 voxels = 2.75 m
          if (y >= 45 || Math.abs(dx) > 4) {
            g.set(x, y, z, basaltDark(x, y, z), 'ashlar');
          }
        }
      }
    }
  }

  // Proud keystone boss extending cleanly to z = 0 and z = 31 at apex (x = 29..34, y = 46..53)
  for (let y = 46; y <= 53; y++) {
    const halfW = y >= 50 ? 3 : 2;
    for (let x = Math.round(cx - halfW + 0.5); x <= Math.round(cx + halfW - 0.5); x++) {
      g.set(x, y, 0, basaltLight(x, y, 0), 'ashlar');
      g.set(x, y, 1, basaltLight(x, y, 1), 'ashlar');
      g.set(x, y, DIM_Z - 2, basaltLight(x, y, DIM_Z - 2), 'ashlar');
      g.set(x, y, DIM_Z - 1, basaltLight(x, y, DIM_Z - 1), 'ashlar');
    }
  }
  // Forged iron keystone clamp staple on front & rear
  for (let x = 29; x <= 34; x++) {
    g.set(x, 49, DIM_Z - 1, ironPaint(x, 49, DIM_Z - 1), 'forged_metal');
    g.set(x, 49, 0, ironPaint(x, 49, 0), 'forged_metal');
  }
  g.set(29, 48, DIM_Z - 1, ironRust(29, 48, DIM_Z - 1), 'iron');
  g.set(34, 48, DIM_Z - 1, ironRust(34, 48, DIM_Z - 1), 'iron');

  // 6. Upper parapet cornice ledge (y = 65..67) & sloped weathering coping stones (y = 68..70)
  for (let x = 0; x < DIM_X; x++) {
    for (let z = 0; z < DIM_Z; z++) {
      // Top deck at y = 67
      g.set(x, 67, z, basaltDeck(x, 67, z), 'ashlar');
      // Slightly overhanging lip at front and rear cornice (y = 65..66 already solid, add carved modillion corbels below y = 64)
    }
  }
  // Modillion dentil brackets under front & rear cornice (y = 63..64)
  for (let x = 2; x < DIM_X - 2; x += 6) {
    g.box(x, 63, DIM_Z - 2, x + 2, 64, DIM_Z - 1, basaltDark(x, 64, DIM_Z - 1), 'ashlar');
    g.box(x, 63, 0, x + 2, 64, 1, basaltDark(x, 64, 0), 'ashlar');
  }
  // Low parapet coping wall along front & rear edges (y = 68..70)
  for (let x = 0; x < DIM_X; x++) {
    const isJoint = x % 8 === 0;
    const capCol = isJoint ? 0x262a2f : basaltLight(x, 69, 0);
    for (let z = 0; z <= 3; z++) {
      g.set(x, 68, z, basaltDark(x, 68, z), 'ashlar');
      if (z <= 2) g.set(x, 69, z, capCol, 'ashlar');
      if (z === 1) g.set(x, 70, z, capCol, 'ashlar');
    }
    for (let z = DIM_Z - 4; z < DIM_Z; z++) {
      g.set(x, 68, z, basaltDark(x, 68, z), 'ashlar');
      if (z >= DIM_Z - 3) g.set(x, 69, z, capCol, 'ashlar');
      if (z === DIM_Z - 2) g.set(x, 70, z, capCol, 'ashlar');
    }
  }

  // 7. Forged-iron tension tie-rods through spandrel masonry with front/rear anchor S-plates
  const anchorPositions = [
    [6, 36],
    [57, 36],
    [6, 56],
    [57, 56],
  ];
  for (const [ax, ay] of anchorPositions) {
    // Iron tie-rod running continuously through the solid pier from z = 0 to z = 31
    strand(g, [[ax, ay, 0], [ax, ay, DIM_Z - 1]], ironPaint(ax, ay, 16), 0, 'forged_metal');
    // S-bar forged anchor plates on front & rear masonry faces
    for (const az of [0, DIM_Z - 1]) {
      g.box(ax, ay - 3, az, ax, ay + 3, az, ironPaint(ax, ay, az), 'forged_metal');
      g.set(ax - 1, ay + 3, az, ironRust(ax - 1, ay + 3, az), 'iron');
      g.set(ax + 1, ay - 3, az, ironRust(ax + 1, ay - 3, az), 'iron');
      g.set(ax, ay, az, brassPaint(ax, ay, az), 'brass'); // bolt head cap
    }
  }

  // Secondary iron mooring ring bolted to front face of left pier (fully supported)
  const rx = 6;
  const ry = 15;
  g.box(rx - 1, ry, DIM_Z - 1, rx + 1, ry + 2, DIM_Z - 1, ironPaint(rx, ry, DIM_Z - 1), 'forged_metal');
  g.set(rx, ry + 1, DIM_Z - 1, ironRust(rx, ry + 1, DIM_Z - 1), 'iron');
  g.set(rx - 1, ry - 1, DIM_Z - 1, ironPaint(rx - 1, ry - 1, DIM_Z - 1), 'iron');
  g.set(rx + 1, ry - 1, DIM_Z - 1, ironPaint(rx + 1, ry - 1, DIM_Z - 1), 'iron');
  g.set(rx, ry - 2, DIM_Z - 1, ironPaint(rx, ry - 2, DIM_Z - 1), 'iron');

  // 8. Salt-crust efflorescence patina & sparse sea-moss along harbor tidal damp band
  for (let y = 2; y <= 14; y++) {
    const tideLine = 8 + Math.round(Math.sin(y * 0.4) * 1.2);
    for (let z = 0; z < DIM_Z; z++) {
      for (const x of [0, pierL, pierR, DIM_X - 1]) {
        const h = hash3(x, y, z, 137);
        const nearBand = Math.abs(y - tideLine) <= 2;
        if ((nearBand && h > 0.68) || (y <= 11 && z % 8 === 0 && h > 0.56)) {
          g.set(x, y, z, saltCrust(x, y, z), 'plaster');
        } else if (y <= 5 && h > 0.78) {
          g.set(x, y, z, seaMoss(x, y, z), 'foliage');
        }
      }
    }
    for (let x = 0; x < DIM_X; x++) {
      if (x > pierL && x < pierR) continue;
      for (const z of [0, DIM_Z - 1]) {
        const h = hash3(x, y, z, 151);
        const isMortar = (y % 5 === 0) || (x % 10 === 0);
        if ((y >= 5 && y <= 10 && h > 0.66) || (isMortar && y <= 13 && h > 0.52)) {
          g.set(x, y, z, saltCrust(x, y, z), 'plaster');
        } else if (y <= 4 && h > 0.8) {
          g.set(x, y, z, seaMoss(x, y, z), 'foliage');
        }
      }
    }
  }

  g.pruneFloatingVoxels?.({ minY: 0 });

  return finish(id, g, ctx, {
    entryId,
    name,
    nameZh,
    subGroup,
    category: 'building',
    voxelSizeMeters,
    dryShell: true,
    fluidContainers: Object.freeze([]),
    fluidSources: Object.freeze([]),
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
  build,
});

export default entry;
