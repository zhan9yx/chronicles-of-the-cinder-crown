import { grid, paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'u_sec_drain_culvert_arch_headwall';

const VOXEL_SIZE = 0.05;
const DIM_X = 44;
const DIM_Y = 27;
const DIM_Z = 24;

export const spec = Object.freeze({
  id: entryId,
  nameZh: '石拱排水暗涵出水口挡墙',
  subGroup: 'drainage',
  worldRole: 'street_prop',
  voxelSizeMeters: VOXEL_SIZE,
  footprintM: Object.freeze([2.2, 1.35, 1.2]),
  zones: Object.freeze(['harbor', 'artisan', 'canal']),
  dryShell: true,
});

const STONE_LIGHT = 0xafa798;
const STONE_WARM = 0xa09582;
const STONE_MID = 0x898276;
const STONE_COOL = 0x706e69;
const STONE_DARK = 0x56544f;
const STONE_MORTAR = 0x45433e;
const STONE_DAMP = 0x3b3d39;
const STONE_BORE = 0x222321;

const SILT_DARK = 0x29251e;
const SILT_MID = 0x3c352b;
const SILT_LIGHT = 0x4f4639;

const IRON_DARK = 0x2b2e33;
const IRON_MID = 0x3c4147;
const IRON_RUST = 0x5a3d2b;

const MOSS_DEEP = 0x324725;
const MOSS_MID = 0x466031;
const MOSS_LIGHT = 0x5c7740;

const ARCH_CX = 21.5;
const ARCH_SPRING_Y = 8;
const ARCH_INNER_R = 7.6;
const ARCH_OUTER_R = 10.6;

function hash2(a, b, seed = 17) {
  let h = (Math.imul(a, 374761393) + Math.imul(b, 668265263) + Math.imul(seed, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function insideArchOpening(x, y) {
  if (y < 2) return false;
  if (y <= ARCH_SPRING_Y) {
    return Math.abs(x - ARCH_CX) <= ARCH_INNER_R;
  }
  const dx = x - ARCH_CX;
  const dy = y - ARCH_SPRING_Y;
  return dx * dx + dy * dy <= ARCH_INNER_R * ARCH_INNER_R;
}

function voussoirColor(x, y) {
  const dx = x - ARCH_CX;
  const dy = Math.max(0, y - ARCH_SPRING_Y);
  const angle = Math.atan2(dy, dx);
  const seg = Math.floor((angle / Math.PI) * 11);
  if (seg === 5) return STONE_LIGHT; // Keystone base
  const h = hash2(seg, 3, 61);
  return (seg & 1) === 0
    ? (h < 0.5 ? STONE_WARM : STONE_LIGHT)
    : (h < 0.5 ? STONE_MID : STONE_COOL);
}

export function build(id = entryId, ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);
  const wallPaint = paint('ashlar', STONE_MID, { plane: 'xy', blockW: 8, courseH: 4, mortar: true });
  const sidePaint = paint('ashlar', STONE_COOL, { plane: 'zy', blockD: 8, courseH: 4, mortar: true });

  // 1. Solid grounded foundation base & dry outflow apron (y = 0..1, minY === 0)
  for (let z = 0; z < DIM_Z; z += 1) {
    for (let x = 0; x < DIM_X; x += 1) {
      const inTrough = x >= 13 && x <= 30 && z >= 2;
      if (inTrough) {
        const h = hash2(x, z, 23);
        g.set(x, 0, z, h < 0.5 ? SILT_DARK : STONE_BORE, h < 0.5 ? 'soil' : 'stone');
        // Dry damp silt bed along apron at y = 1 (slightly higher near edges)
        const distCenter = Math.abs(x - ARCH_CX);
        if (distCenter > 5.8 || z === 2 || z === 3) {
          g.set(x, 1, z, h < 0.45 ? SILT_MID : STONE_DAMP, h < 0.55 ? 'soil' : 'stone');
        } else if (h < 0.28) {
          g.set(x, 1, z, h < 0.14 ? SILT_MID : SILT_LIGHT, 'soil');
        }
      } else {
        const h = hash2(x, z, 29);
        g.set(x, 0, z, h < 0.5 ? STONE_COOL : STONE_DAMP, 'stone');
        if (x >= 2 && x <= 41) {
          g.set(x, 1, z, h < 0.35 ? STONE_DAMP : STONE_COOL, 'stone');
        }
      }
    }
  }

  // 2. Main stone headwall (x = 4..39, z = 0..11, y = 1..23)
  for (let y = 1; y <= 23; y += 1) {
    for (let x = 4; x <= 39; x += 1) {
      for (let z = 0; z <= 11; z += 1) {
        // Rear retaining wall closure so bore does not leak light out the back
        if (z <= 1) {
          const backCol = y < 6 ? STONE_DAMP : wallPaint(x, y, z);
          g.set(x, y, z, backCol, z === 0 ? 'ashlar' : 'stone');
          continue;
        }
        // Carve dry arched culvert bore through z = 2..11
        if (insideArchOpening(x, y)) {
          if (y === 2) {
            const h = hash2(x, z, 43);
            if (h < 0.35) g.set(x, y, z, SILT_DARK, 'soil');
          }
          continue;
        }
        // Damp darkened lower courses & subtle rain streak darkening below coping
        let col = (z === 11) ? wallPaint(x, y, z) : sidePaint(x, y, z);
        if (y <= 4) {
          col = (x + y) % 5 === 0 ? STONE_DAMP : STONE_DARK;
        } else if (y >= 19 && y <= 22) {
          const streak = hash2(Math.floor(x / 3), 1, 89);
          if (streak < 0.25) col = STONE_DARK;
        }
        // Darkened barrel-vault lining inside the arch bore walls
        if (z >= 2 && z <= 10) {
          const dx = x - ARCH_CX;
          const dy = Math.max(0, y - ARCH_SPRING_Y);
          if (Math.hypot(dx, dy) < ARCH_INNER_R + 1.2 || (y <= ARCH_SPRING_Y && Math.abs(dx) < ARCH_INNER_R + 1.2)) {
            col = z < 6 ? STONE_BORE : STONE_DAMP;
          }
        }
        g.set(x, y, z, col, y <= 4 ? 'stone' : 'ashlar');
      }
    }
  }

  // Battered lower plinth buttress at front of headwall (z = 12, y = 1..5)
  for (let y = 1; y <= 5; y += 1) {
    for (let x = 4; x <= 39; x += 1) {
      if (insideArchOpening(x, y)) continue;
      if (x >= 12 && x <= 31 && y <= 5) continue;
      const isMortar = y === 4 || (x % 6 === 0);
      g.set(x, y, 12, isMortar ? STONE_MORTAR : STONE_DARK, 'stone');
    }
  }

  // 3. Projecting Voussoir Stone Arch Ring & Keystone (z = 12..13)
  for (let y = 2; y <= ARCH_SPRING_Y + Math.ceil(ARCH_OUTER_R) + 1; y += 1) {
    for (let x = 9; x <= 34; x += 1) {
      const dx = x - ARCH_CX;
      if (y <= ARCH_SPRING_Y) {
        if (Math.abs(dx) > ARCH_INNER_R && Math.abs(dx) <= ARCH_OUTER_R - 0.6) {
          const isMortar = y % 3 === 0;
          g.set(x, y, 12, isMortar ? STONE_MORTAR : (y % 6 < 3 ? STONE_WARM : STONE_MID), 'ashlar');
        }
      } else {
        const dy = y - ARCH_SPRING_Y;
        const r = Math.hypot(dx, dy);
        if (r > ARCH_INNER_R && r <= ARCH_OUTER_R) {
          const angle = Math.atan2(dy, dx);
          const seg = Math.floor((angle / Math.PI) * 11);
          const frac = (angle / Math.PI) * 11 - seg;
          const isJoint = frac < 0.08 && seg > 0;
          const col = isJoint ? STONE_MORTAR : voussoirColor(x, y);
          g.set(x, y, 12, col, 'ashlar');
          // Project every alternating voussoir slightly for Teardown depth relief
          if ((seg & 1) === 0 || seg === 5) {
            g.set(x, y, 13, isJoint ? STONE_MORTAR : col, 'ashlar');
          }
        }
      }
    }
  }

  // Pronounced keystone at arch crown
  for (let y = 16; y <= 20; y += 1) {
    for (let x = 20; x <= 23; x += 1) {
      const isEdge = y === 20 && (x === 20 || x === 23);
      if (isEdge) continue;
      g.set(x, y, 13, y === 19 ? STONE_LIGHT : STONE_WARM, 'ashlar');
      if (y >= 17 && y <= 19 && (x === 21 || x === 22)) {
        g.set(x, y, 14, STONE_LIGHT, 'ashlar');
      }
    }
  }

  // 4. Stepped Wing Walls flanking the dry outflow apron (z = 11..22)
  for (const side of [-1, 1]) {
    for (let z = 11; z <= 22; z += 1) {
      const t = (z - 11) / 11;
      const topY = Math.round(17 - t * 11);
      const innerX = side < 0 ? 12 : 31;
      const outerX = side < 0 ? 4 : 39;
      const x0 = Math.min(innerX, outerX);
      const x1 = Math.max(innerX, outerX);

      for (let y = 1; y <= topY; y += 1) {
        for (let x = x0; x <= x1; x += 1) {
          const isOuter = x === outerX;
          const isInner = x === innerX;
          const isCap = y === topY;
          if (!isCap && !isOuter && !isInner && z > 12 && y < topY - 1) {
            // Solid core
            g.set(x, y, z, STONE_MID, 'stone');
            continue;
          }
          let col = sidePaint(x, y, z);
          if (y <= 3) col = STONE_DAMP;
          if (isCap) col = (z % 3 === 0) ? STONE_MORTAR : STONE_LIGHT;
          g.set(x, y, z, col, isCap ? 'ashlar' : 'stone');
        }
      }

      // Wing-wall corner end cap pillar at front (z = 22..23)
      const capX0 = side < 0 ? 9 : 31;
      const capX1 = side < 0 ? 12 : 34;
      for (let y = 1; y <= 7; y += 1) {
        for (let x = capX0; x <= capX1; x += 1) {
          g.set(x, y, 22, y === 7 ? STONE_LIGHT : STONE_MID, 'ashlar');
          if (y <= 6 && x >= capX0 && x <= capX1) {
            g.set(x, y, 23, y <= 2 ? STONE_DAMP : STONE_COOL, 'stone');
          }
        }
      }
      // Coping lip on wing wall
      for (let x = Math.min(innerX, outerX); x <= Math.max(innerX, outerX); x += 1) {
        const capCol = (z % 4 === 0) ? STONE_MORTAR : STONE_WARM;
        g.set(x, topY + 1, z, capCol, 'ashlar');
      }
    }
  }

  // 5. Recessed Forged-Iron Bar Debris Grille inside the dry arched bore (z = 10)
  const barXs = [15, 18, 21, 22, 25, 28];
  for (const bx of barXs) {
    for (let y = 2; y <= 16; y += 1) {
      if (!insideArchOpening(bx, y)) continue;
      const h = hash2(bx, y, 101);
      g.set(bx, y, 10, h < 0.25 ? IRON_RUST : (h < 0.7 ? IRON_DARK : IRON_MID), 'iron');
    }
  }
  // Two horizontal iron cross-straps with rivet studs
  for (const hy of [5, 10]) {
    for (let x = 14; x <= 29; x += 1) {
      if (!insideArchOpening(x, hy)) continue;
      const isRivet = barXs.includes(x);
      g.set(x, hy, 10, isRivet ? IRON_MID : IRON_DARK, 'iron');
      if (isRivet) {
        g.set(x, hy, 11, IRON_RUST, 'forged_metal');
      }
    }
  }

  // 6. Upper Cornice & Beveled Coping Parapet (y = 24..26)
  for (let x = 3; x <= 40; x += 1) {
    const isJoint = x % 6 === 0;
    for (let z = 1; z <= 12; z += 1) {
      // Corbel course at y = 24
      if (z === 12 && x % 2 === 0 && x >= 4 && x <= 39) {
        g.set(x, 24, z, STONE_DARK, 'stone');
      }
      if (z <= 11 && x >= 4 && x <= 39) {
        g.set(x, 24, z, isJoint ? STONE_MORTAR : STONE_MID, 'ashlar');
      }
      // Projecting coping slab at y = 25
      g.set(x, 25, z, isJoint ? STONE_MORTAR : STONE_LIGHT, 'ashlar');
      // Chamfered top cap at y = 26
      if (z >= 2 && z <= 11 && x >= 4 && x <= 39) {
        g.set(x, 26, z, isJoint ? STONE_MORTAR : STONE_WARM, 'ashlar');
      }
    }
  }

  // 7. Dry debris pebbles & weathered moss tufts on upper coping and wing ledges
  const mossSpots = [
    [6, 26, 11], [7, 26, 11], [6, 26, 10],
    [13, 26, 10], [14, 26, 11], [15, 25, 12],
    [33, 26, 11], [34, 26, 11], [35, 26, 10],
    [10, 14, 15], [10, 14, 16], [11, 13, 16],
    [32, 13, 16], [33, 12, 17],
    [14, 2, 17], [15, 2, 18], [29, 2, 16],
  ];
  for (const [mx, my, mz] of mossSpots) {
    const h = hash2(mx, mz, my + 7);
    g.set(mx, my, mz, h < 0.35 ? MOSS_DEEP : (h < 0.75 ? MOSS_MID : MOSS_LIGHT), 'foliage');
  }

  // Scattered dry silt cobbles along outflow channel edges
  g.set(16, 1, 15, SILT_LIGHT, 'stone');
  g.set(27, 1, 19, SILT_LIGHT, 'stone');
  g.set(20, 1, 21, STONE_DAMP, 'stone');
  g.set(24, 1, 18, SILT_MID, 'soil');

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
