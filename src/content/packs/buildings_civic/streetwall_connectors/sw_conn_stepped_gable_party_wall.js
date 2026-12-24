import { grid, paint, finish, dressedBlockColor } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'sw_conn_stepped_gable_party_wall';
const VOXEL_SIZE = 0.0625;

const PLINTH_PALETTE = [0x676561, 0x5c5a57, 0x73706a, 0x52504d];
const BRICK_PALETTE = [0x7e3d2f, 0x6f3428, 0x8d4838, 0x622f24, 0x77392c];
const BRICK_DARK = [0x5a2b21, 0x4f261d, 0x663126];
const ASHLAR_TRIM = [0xc2b9a9, 0xb6ad9d, 0xccc3b3, 0xa89f90];
const QUOIN_PALETTE = [0x9e9586, 0x92897b, 0xa89f90, 0x888073];
const TERRACOTTA_POT = [0x9f563a, 0x8f4b32, 0xad6042];
const WOOD_LOUVER = [0x4c3626, 0x3f2d20, 0x573f2d];
const MOSS_PALETTE = [0x4b6339, 0x5a7344, 0x3e5230];

const ironPaint = paint('metal', 0x2a2f36, { variance: 0.05 });

function hash2(a, b, seed = 83) {
  let h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function brickColor(x, y, z) {
  return dressedBlockColor(x, y, z, {
    palette: BRICK_PALETTE,
    plane: 'xy',
    courseH: 3,
    blockW: 6,
    staggerRatio: 0.5,
    mortar: true,
    mortarHex: 0x8f8274,
  });
}

export function build(opts = {}) {
  const W = 72;
  const H = 148;
  const D = 32;
  const g = grid(W, H, D, VOXEL_SIZE);

  const cx = 36;
  const zBack = 9;
  const zFront = 22;

  // 1. Chamfered stone base plinth (y = 0..20)
  for (let y = 0; y <= 20; y++) {
    const xMin = y <= 14 ? 2 : 3;
    const xMax = y <= 14 ? 69 : 68;
    const zMin = y <= 10 ? 5 : y <= 16 ? 6 : 7;
    const zMax = y <= 10 ? 26 : y <= 16 ? 25 : 24;
    for (let z = zMin; z <= zMax; z++) {
      for (let x = xMin; x <= xMax; x++) {
        const h = hash2(x, y * 5 + z, 19);
        let col;
        let mat = 'stone';
        if (y >= 18) {
          col = ASHLAR_TRIM[(x + z) % ASHLAR_TRIM.length];
          mat = 'ashlar';
        } else {
          col = dressedBlockColor(x, y, z, {
            palette: PLINTH_PALETTE,
            courseH: 5,
            blockW: 10,
            blockD: 8,
            mortarHex: 0x42403d,
          });
        }
        if (y <= 3 && (z === zMax || z === zMin) && h > 0.66) {
          col = MOSS_PALETTE[Math.floor(h * MOSS_PALETTE.length)];
          mat = 'foliage';
        }
        g.set(x, y, z, col, mat);
      }
    }
  }

  // 2. Main brick-and-ashlar firewall core (y = 21..88, x = 4..67, z = 9..22)
  for (let y = 21; y <= 88; y++) {
    const course = Math.floor(y / 6);
    const quoinSpan = (course & 1) === 0 ? 7 : 4;
    const isBand = y === 48 || y === 49 || y === 50 || y === 78 || y === 79 || y === 80;
    for (let z = zBack; z <= zFront; z++) {
      for (let x = 4; x <= 67; x++) {
        const onOuter = x === 4 || x === 67 || z === zBack || z === zFront;
        if (isBand) {
          const zExt = (z === zFront || z === zBack) ? 1 : 0;
          g.set(x, y, z, ASHLAR_TRIM[(x + y) % ASHLAR_TRIM.length], 'ashlar');
          if (zExt && y === 49) {
            g.set(x, y, zFront + 1, ASHLAR_TRIM[2], 'ashlar');
            g.set(x, y, zBack - 1, ASHLAR_TRIM[2], 'ashlar');
          }
          if (zExt && y === 79) {
            g.set(x, y, zFront + 1, ASHLAR_TRIM[2], 'ashlar');
            g.set(x, y, zBack - 1, ASHLAR_TRIM[2], 'ashlar');
          }
          continue;
        }
        const inLeftQuoin = x < 4 + quoinSpan;
        const inRightQuoin = x > 67 - quoinSpan;
        if (inLeftQuoin || inRightQuoin) {
          const qCol = dressedBlockColor(x, y, z, {
            palette: QUOIN_PALETTE,
            plane: (x === 4 || x === 67) ? 'zy' : 'xy',
            courseH: 6,
            blockW: 8,
            blockD: 8,
            mortarHex: 0x625a50,
          });
          g.set(x, y, z, qCol, 'ashlar');
        } else if (onOuter) {
          // Subtle recessed blind brick pilasters at x = 18..53
          const inRecessBay = (x >= 16 && x <= 28) || (x >= 43 && x <= 55);
          const col = (inRecessBay && y >= 26 && y <= 44) ? BRICK_DARK[(Math.floor(y / 3) + x) % BRICK_DARK.length] : brickColor(x, y, z);
          g.set(x, y, z, col, 'brick');
        } else {
          g.set(x, y, z, BRICK_PALETTE[0], 'brick');
        }
      }
    }
    // Proud projecting limestone quoins on front and rear corners
    const qCol = y % 6 === 0 ? 0x625a50 : QUOIN_PALETTE[course % QUOIN_PALETTE.length];
    if (!isBand) {
      for (let x = 4; x < 4 + quoinSpan; x++) {
        g.set(x, y, zFront + 1, qCol, 'ashlar');
        g.set(x, y, zBack - 1, qCol, 'ashlar');
      }
      for (let x = 67 - quoinSpan + 1; x <= 67; x++) {
        g.set(x, y, zFront + 1, qCol, 'ashlar');
        g.set(x, y, zBack - 1, qCol, 'ashlar');
      }
    }
  }

  // Side party-wall projecting stone joist corbel teeth (completely solid & attached)
  for (const cy of [46, 76]) {
    for (let z = zBack + 2; z <= zFront - 2; z += 4) {
      g.box(2, cy, z, 3, cy + 1, z + 1, QUOIN_PALETTE[1], 'ashlar');
      g.box(68, cy, z, 69, cy + 1, z + 1, QUOIN_PALETTE[1], 'ashlar');
    }
  }

  // 3. Carve subtle blind brick panels on front face for deep relief (y = 26..44 & y = 55..73)
  for (const [bx0, bx1] of [[16, 28], [43, 55]]) {
    for (const [by0, by1] of [[26, 44], [55, 73]]) {
      g.clearBox(bx0, by0, zFront, bx1, by1, zFront);
      // Stone sill on blind panel
      g.box(bx0 - 1, by0 - 1, zFront, bx1 + 1, by0 - 1, zFront + 1, ASHLAR_TRIM[1], 'ashlar');
      // Subtle stepped brick arch header over blind panel
      g.box(bx0 - 1, by1 + 1, zFront, bx1 + 1, by1 + 1, zFront + 1, ASHLAR_TRIM[0], 'ashlar');
    }
  }

  // 4. Wrought-iron wall tie-bars on both front and back faces
  for (const ty of [44, 66, 85]) {
    for (const tx of [22, 49]) {
      for (const tz of [zFront + 1, zBack - 1]) {
        // Horizontal bar + vertical cross anchor
        g.box(tx - 3, ty, tz, tx + 3, ty, tz, ironPaint(tx, ty, tz), 'iron');
        g.box(tx, ty - 4, tz, tx, ty + 4, tz, 0x262b31, 'forged_metal');
        // Central boss bolt
        const boltZ = tz > zFront ? tz + 1 : tz - 1;
        g.set(tx, ty, boltZ, 0x3b4149, 'iron');
      }
    }
  }

  // 5. Dutch/Flemish Stepped Gable (5 crisp symmetrical tiers, y = 89..128)
  const steps = [
    { y0: 89, y1: 96, x0: 4, x1: 67 },
    { y0: 97, y1: 104, x0: 10, x1: 61 },
    { y0: 105, y1: 112, x0: 16, x1: 55 },
    { y0: 113, y1: 120, x0: 22, x1: 49 },
    { y0: 121, y1: 128, x0: 27, x1: 44 },
  ];

  for (let i = 0; i < steps.length; i++) {
    const s = steps[i];
    for (let y = s.y0; y <= s.y1; y++) {
      for (let z = zBack; z <= zFront; z++) {
        for (let x = s.x0; x <= s.x1; x++) {
          const isEdge = x === s.x0 || x === s.x1;
          const col = isEdge ? QUOIN_PALETTE[(y >> 2) % QUOIN_PALETTE.length] : brickColor(x, y, z);
          g.set(x, y, z, col, isEdge ? 'ashlar' : 'brick');
        }
      }
    }

    // Overhanging limestone coping cap on EVERY step tread (left & right shoulders)
    const capY = s.y1 + 1;
    if (i < steps.length - 1) {
      const next = steps[i + 1];
      // Left step shoulder cap
      g.box(s.x0 - 1, capY - 1, zBack - 1, next.x0, capY, zFront + 1, ASHLAR_TRIM[2], 'ashlar');
      g.box(s.x0, capY + 1, zBack, next.x0 - 1, capY + 1, zFront, ASHLAR_TRIM[0], 'ashlar');
      // Right step shoulder cap
      g.box(next.x1, capY - 1, zBack - 1, s.x1 + 1, capY, zFront + 1, ASHLAR_TRIM[2], 'ashlar');
      g.box(next.x1 + 1, capY + 1, zBack, s.x1, capY + 1, zFront, ASHLAR_TRIM[0], 'ashlar');
    } else {
      // Top apex gable coping ledge surrounding chimney stub
      g.box(s.x0 - 1, capY - 1, zBack - 1, s.x1 + 1, capY, zFront + 1, ASHLAR_TRIM[2], 'ashlar');
      g.box(s.x0, capY + 1, zBack, s.x1, capY + 1, zFront, ASHLAR_TRIM[0], 'ashlar');
    }
  }

  // 6. Central attic loft shutter / ventilation louver niche (x = 31..40, y = 96..113)
  g.clearBox(32, 97, zFront - 1, 40, 111, zFront + 1);
  g.clearBox(32, 97, zBack - 1, 40, 111, zBack + 1);
  // Slatted timber louver vents on both front & rear attic sides
  for (let y = 97; y <= 111; y++) {
    const isSlat = y % 2 === 0;
    const col = isSlat ? WOOD_LOUVER[0] : WOOD_LOUVER[1];
    for (let x = 32; x <= 40; x++) {
      g.set(x, y, zFront - (isSlat ? 1 : 2), col, 'timber');
      g.set(x, y, zBack + (isSlat ? 1 : 2), col, 'timber');
    }
  }
  // Stone surround, sill & arched lintel around attic vent
  g.box(31, 96, zFront, 41, 96, zFront + 2, ASHLAR_TRIM[2], 'ashlar');
  g.box(31, 112, zFront, 41, 113, zFront + 1, ASHLAR_TRIM[0], 'ashlar');
  g.box(31, 96, zBack - 2, 41, 96, zBack, ASHLAR_TRIM[2], 'ashlar');
  g.box(31, 112, zBack - 1, 41, 113, zBack, ASHLAR_TRIM[0], 'ashlar');
  // Small iron hinge straps flanking louver
  g.box(31, 100, zFront + 1, 33, 100, zFront + 1, 0x262b31, 'iron');
  g.box(31, 108, zFront + 1, 33, 108, zFront + 1, 0x262b31, 'iron');

  // 7. Chimney flue stack stub rising from gable apex (x = 30..42, z = 11..20, y = 128..146)
  for (let y = 128; y <= 137; y++) {
    for (let z = 11; z <= 20; z++) {
      for (let x = 30; x <= 42; x++) {
        const isEdge = x === 30 || x === 42 || z === 11 || z === 20;
        if (!isEdge && y >= 134) continue; // Hollow flue top
        g.set(x, y, z, brickColor(x, y, z), 'brick');
      }
    }
  }
  // Corbeled brick-and-limestone chimney crown ring (y = 138..141)
  for (let y = 138; y <= 141; y++) {
    const pad = y === 138 ? 0 : y === 139 ? 1 : y === 140 ? 2 : 1;
    const isStone = y === 140 || y === 141;
    for (let z = 11 - pad; z <= 20 + pad; z++) {
      for (let x = 30 - pad; x <= 42 + pad; x++) {
        const col = isStone ? ASHLAR_TRIM[(x + z) % ASHLAR_TRIM.length] : brickColor(x, y, z);
        g.set(x, y, z, col, isStone ? 'ashlar' : 'brick');
      }
    }
  }

  // Dual tapered terracotta chimney pots (y = 142..146, hollow dark flue centers)
  for (const potX of [33, 39]) {
    for (let y = 142; y <= 146; y++) {
      const r = y === 142 ? 2 : y === 146 ? 2 : 1;
      for (let dz = -r; dz <= r; dz++) {
        for (let dx = -r; dx <= r; dx++) {
          if (Math.abs(dx) === r && Math.abs(dz) === r) continue;
          if (dx === 0 && dz === 0 && y >= 143) continue; // Dark hollow flue
          g.set(potX + dx, y, 15 + dz, TERRACOTTA_POT[(y + dx + dz + 20) % TERRACOTTA_POT.length], 'tile');
        }
      }
    }
  }

  // Subtle moss tufts along plinth base & lower gable steps
  const mossSpots = [
    [5, 2, 26], [19, 1, 26], [48, 2, 26], [62, 1, 26],
    [4, 98, 22], [67, 98, 22], [11, 106, 22], [60, 106, 22],
    [22, 122, 22], [49, 122, 22],
  ];
  for (let i = 0; i < mossSpots.length; i++) {
    const [mx, my, mz] = mossSpots[i];
    g.set(mx, my, mz, MOSS_PALETTE[i % MOSS_PALETTE.length], 'foliage');
  }

  return finish(ASSET_ID, g, opts, {
    dryShell: true,
    fluidContainers: Object.freeze([]),
    fluidSources: Object.freeze([]),
  });
}

export const entry = Object.freeze({
  id: ASSET_ID,
  name: 'Stepped Gable Firewall Party Wall',
  nameZh: '阶梯山墙相邻建筑防火隔墙',
  category: 'building',
  subGroup: 'corner_join',
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
  build,
});

export default entry;
