import { grid, paint, finish, dressedBlockColor } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'sw_conn_blind_infill_wall_niche';
const VOXEL_SIZE = 0.0625;

const STONE_PLINTH_PALETTE = [0x676561, 0x5c5a57, 0x73706a, 0x53514e, 0x6d6963];
const ASHLAR_PALETTE = [0xa89f91, 0x9d9486, 0xb2a99a, 0x92897c, 0xa29889, 0x998f82];
const QUOIN_PALETTE = [0x8b8276, 0x80776c, 0x968d80, 0x787065];
const TRIM_PALETTE = [0xc2b9a9, 0xb7ae9e, 0xcbc2b2, 0xaca394];
const SLATE_COPING = [0x474e56, 0x3d444b, 0x515962, 0x383e45];
const NICHE_BACK = [0x6a7682, 0x5e6975, 0x74808c];
const MOSS_PALETTE = [0x4b6339, 0x597343, 0x3d522f, 0x637d4a];

const ashlarFront = paint('ashlar', 0xa2998b, { plane: 'xy', courseH: 6, blockW: 12, variance: 0.07 });
const ashlarSide = paint('ashlar', 0x9c9385, { plane: 'zy', courseH: 6, blockD: 8, variance: 0.07 });
const ironPaint = paint('metal', 0x2d3238, { variance: 0.05 });

function hash2(a, b, seed = 37) {
  let h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function setWallBlock(g, x, y, z, color, mat = 'ashlar') {
  g.set(x, y, z, color, mat);
}

export function build(opts = {}) {
  const W = 64;
  const H = 128;
  const D = 24;
  const g = grid(W, H, D, VOXEL_SIZE);

  const zBack = 2;
  const zWallFront = 13;
  const cx = 32;

  // 1. Solid grounded mossy stone base plinth (y = 0..16)
  for (let y = 0; y <= 16; y++) {
    const zMin = y <= 8 ? 1 : 2;
    const zMax = y <= 7 ? 17 : y <= 12 ? 16 : y <= 14 ? 15 : 14;
    for (let z = zMin; z <= zMax; z++) {
      for (let x = 0; x < W; x++) {
        const isMortar = y % 4 === 0 || ((x + ((y >> 2) & 1) * 5) % 10 === 0);
        const h = hash2(x, y * 7 + z, 13);
        let col = dressedBlockColor(x, y, z, {
          palette: STONE_PLINTH_PALETTE,
          plane: z === zMax || z === zMin ? 'xy' : 'zy',
          courseH: 4,
          blockW: 10,
          blockD: 8,
          mortar: isMortar,
          mortarHex: 0x454340,
        });
        let mat = 'stone';
        // Chamfered water-table cap ledge
        if (y === 15 || y === 16) {
          col = TRIM_PALETTE[(x + z) % TRIM_PALETTE.length];
          mat = 'ashlar';
        }
        // Subtle moss accumulation near base and plinth ledge
        const onMossBand = (y <= 3 && (z === zMax || z === zMin)) || (y === 13 && z === zMax && h > 0.68) || (y === 15 && z === 15 && h > 0.72);
        if (onMossBand && h > 0.56) {
          col = MOSS_PALETTE[Math.floor(h * MOSS_PALETTE.length)];
          mat = 'foliage';
        }
        setWallBlock(g, x, y, z, col, mat);
      }
    }
  }

  // 2. Seamless ashlar masonry infill body (y = 17..110)
  for (let y = 17; y <= 110; y++) {
    const course = Math.floor(y / 6);
    const isQuoinLong = (course & 1) === 0;
    const quoinSpan = isQuoinLong ? 7 : 4;
    for (let z = zBack; z <= zWallFront; z++) {
      for (let x = 0; x < W; x++) {
        const isFront = z === zWallFront;
        const isBack = z === zBack;
        const isEdge = x === 0 || x === W - 1;
        // Skip interior only deep inside core to stay solid and greedy-friendly while connected
        const inLeftQuoin = x < quoinSpan;
        const inRightQuoin = x >= W - quoinSpan;

        let col;
        if (inLeftQuoin || inRightQuoin) {
          col = dressedBlockColor(x, y, z, {
            palette: QUOIN_PALETTE,
            plane: isEdge ? 'zy' : 'xy',
            courseH: 6,
            blockW: 8,
            blockD: 6,
            mortarHex: 0x625a50,
          });
        } else if (isFront || isBack) {
          col = ashlarFront(x, y, z);
        } else if (isEdge) {
          col = ashlarSide(x, y, z);
        } else {
          col = ASHLAR_PALETTE[0];
        }
        setWallBlock(g, x, y, z, col, 'ashlar');
      }
    }
  }

  // Slight proud relief on side quoins (1 voxel proud on +Z for clean shadow lines)
  for (let y = 17; y <= 110; y++) {
    const course = Math.floor(y / 6);
    const isQuoinLong = (course & 1) === 0;
    const quoinSpan = isQuoinLong ? 7 : 4;
    const isCourseJoint = y % 6 === 0;
    for (let x = 0; x < quoinSpan; x++) {
      const col = isCourseJoint ? 0x625a50 : QUOIN_PALETTE[(course + (x > 3 ? 1 : 0)) % QUOIN_PALETTE.length];
      g.set(x, y, zWallFront + 1, col, 'ashlar');
    }
    for (let x = W - quoinSpan; x < W; x++) {
      const col = isCourseJoint ? 0x625a50 : QUOIN_PALETTE[(course + (x < W - 4 ? 2 : 0)) % QUOIN_PALETTE.length];
      g.set(x, y, zWallFront + 1, col, 'ashlar');
    }
  }

  // 3. Rear recessed pilaster relief so back view is dressed cleanly
  for (const px of [12, 51]) {
    for (let y = 17; y <= 110; y++) {
      for (let dx = -1; dx <= 1; dx++) {
        g.set(px + dx, y, zBack - 1, QUOIN_PALETTE[(y >> 3) & 3], 'ashlar');
      }
    }
  }

  // 4. Horizontal mid-wall stringcourse molding (y = 84..88)
  for (let x = 0; x < W; x++) {
    g.set(x, 84, zWallFront + 1, TRIM_PALETTE[1], 'ashlar');
    g.set(x, 85, zWallFront + 1, TRIM_PALETTE[2], 'ashlar');
    g.set(x, 85, zWallFront + 2, TRIM_PALETTE[0], 'ashlar');
    g.set(x, 86, zWallFront + 1, TRIM_PALETTE[3], 'ashlar');
    g.set(x, 86, zWallFront + 2, TRIM_PALETTE[2], 'ashlar');
    g.set(x, 87, zWallFront + 1, TRIM_PALETTE[1], 'ashlar');
    // Subtle stringcourse on rear face
    g.set(x, 85, zBack - 1, TRIM_PALETTE[1], 'ashlar');
    g.set(x, 86, zBack - 1, TRIM_PALETTE[2], 'ashlar');
  }

  // 5. Deeply recessed arched saint/lantern shrine niche (centered at x=32, y=36..78)
  const nicheHalfW = 10;
  const nicheBaseY = 36;
  const nicheSpringY = 62;
  const nicheZBack = 6;

  // Carve niche recess
  for (let y = nicheBaseY; y <= nicheSpringY + nicheHalfW; y++) {
    for (let x = cx - nicheHalfW; x <= cx + nicheHalfW; x++) {
      const dx = x - cx;
      const dy = y - nicheSpringY;
      const insideArch = y <= nicheSpringY || (dx * dx + dy * dy <= nicheHalfW * nicheHalfW);
      if (insideArch) {
        for (let z = nicheZBack + 1; z <= zWallFront + 1; z++) {
          g.clearBox(x, y, z, x, y, z);
        }
        // Dressed recessed fresco back wall with subtle scalloped shell fluting in arch
        let backCol;
        if (y > nicheSpringY) {
          const angle = Math.atan2(dy, dx);
          const flute = Math.floor((angle / Math.PI) * 9) & 1;
          backCol = flute ? TRIM_PALETTE[2] : 0x9b9282;
        } else {
          backCol = NICHE_BACK[(Math.floor((y - nicheBaseY) / 4) + (Math.abs(dx) > 6 ? 1 : 0)) % NICHE_BACK.length];
        }
        g.set(x, y, nicheZBack, backCol, 'ashlar');
        // Chamfered inner lining on left/right jambs
        if (y <= nicheSpringY && Math.abs(dx) === nicheHalfW) {
          for (let z = nicheZBack; z <= zWallFront; z++) {
            g.set(x, y, z, TRIM_PALETTE[1], 'ashlar');
          }
        }
      }
    }
  }

  // Carved stone shell arch hood & radial voussoirs around niche
  for (let angleDeg = 0; angleDeg <= 180; angleDeg += 2) {
    const rad = (angleDeg * Math.PI) / 180;
    for (let r = nicheHalfW; r <= nicheHalfW + 4; r++) {
      const ax = Math.round(cx + Math.cos(rad) * r);
      const ay = Math.round(nicheSpringY + Math.sin(rad) * r);
      const isKeystone = Math.abs(angleDeg - 90) <= 10 && r >= nicheHalfW + 1 && r <= nicheHalfW + 5;
      const bandIdx = Math.floor(angleDeg / 20) & 1;
      const col = isKeystone ? TRIM_PALETTE[2] : bandIdx ? TRIM_PALETTE[0] : TRIM_PALETTE[3];
      g.set(ax, ay, zWallFront + 1, col, 'ashlar');
      if (r >= nicheHalfW + 1 && r <= nicheHalfW + 3) {
        g.set(ax, ay, zWallFront + 2, isKeystone ? TRIM_PALETTE[2] : col, 'ashlar');
      }
      if (isKeystone) {
        g.set(ax, ay, zWallFront + 3, TRIM_PALETTE[2], 'ashlar');
      }
    }
  }

  // Flanking engaged colonnettes along niche jambs
  for (const s of [-1, 1]) {
    const colX = cx + s * (nicheHalfW + 2);
    for (let y = nicheBaseY; y <= nicheSpringY; y++) {
      const isCapOrBase = y <= nicheBaseY + 2 || y >= nicheSpringY - 2;
      const col = isCapOrBase ? TRIM_PALETTE[2] : TRIM_PALETTE[0];
      g.box(colX - 1, y, zWallFront + 1, colX + 1, y, zWallFront + (isCapOrBase ? 3 : 2), col, 'ashlar');
    }
  }

  // Carved stepped stone sill & corbel bracket supporting niche
  for (let x = cx - nicheHalfW - 4; x <= cx + nicheHalfW + 4; x++) {
    g.box(x, nicheBaseY - 2, zWallFront + 1, x, nicheBaseY - 1, zWallFront + 4, TRIM_PALETTE[2], 'ashlar');
    g.box(x, nicheBaseY - 3, zWallFront + 1, x, nicheBaseY - 3, zWallFront + 3, TRIM_PALETTE[1], 'ashlar');
    if (Math.abs(x - cx) <= nicheHalfW + 2) {
      g.box(x, nicheBaseY - 5, zWallFront + 1, x, nicheBaseY - 4, zWallFront + 2, TRIM_PALETTE[3], 'ashlar');
    }
    if (Math.abs(x - cx) <= nicheHalfW) {
      g.box(x, nicheBaseY - 6, zWallFront + 1, x, nicheBaseY - 6, zWallFront + 1, QUOIN_PALETTE[0], 'ashlar');
    }
  }
  // Niche interior floor sill slab
  g.box(cx - nicheHalfW, nicheBaseY - 1, nicheZBack + 1, cx + nicheHalfW, nicheBaseY - 1, zWallFront + 1, TRIM_PALETTE[0], 'ashlar');

  // 6. Iron candle-cage lantern inside shrine niche (enclosed emissive_rune in glass, zero open flames)
  const lz = 10;
  // Grounded stone shrine plinth under lantern
  g.box(cx - 4, nicheBaseY, lz - 3, cx + 4, nicheBaseY + 2, lz + 3, TRIM_PALETTE[1], 'ashlar');
  g.box(cx - 3, nicheBaseY + 3, lz - 2, cx + 3, nicheBaseY + 3, lz + 2, TRIM_PALETTE[2], 'ashlar');
  // Forged iron pedestal & base tray
  g.box(cx - 2, nicheBaseY + 4, lz - 2, cx + 2, nicheBaseY + 4, lz + 2, ironPaint(cx, nicheBaseY + 4, lz), 'iron');
  g.box(cx - 3, nicheBaseY + 5, lz - 3, cx + 3, nicheBaseY + 5, lz + 3, 0x2d3238, 'forged_metal');
  // Enclosed glass cylinder/box panes (y = 42..51)
  for (let y = nicheBaseY + 6; y <= nicheBaseY + 15; y++) {
    for (let dx = -2; dx <= 2; dx++) {
      for (let dz = -2; dz <= 2; dz++) {
        const onCorner = Math.abs(dx) === 2 && Math.abs(dz) === 2;
        const onShell = Math.abs(dx) === 2 || Math.abs(dz) === 2;
        if (onCorner) {
          g.set(cx + dx, y, lz + dz, 0x282d33, 'iron');
        } else if (onShell) {
          g.set(cx + dx, y, lz + dz, 0x9ec4cf, 'glass');
        }
      }
    }
  }
  // Enclosed glowing rune wick core (zero open flames)
  g.box(cx - 1, nicheBaseY + 6, lz - 1, cx + 1, nicheBaseY + 7, lz + 1, 0x9f7f42, 'brass');
  g.box(cx, nicheBaseY + 8, lz, cx, nicheBaseY + 12, lz, 0xffd278, 'emissive_rune');
  g.set(cx, nicheBaseY + 13, lz, 0xffe6a6, 'emissive_rune');
  // Iron cage dome cap & brass hanger finial connected directly to rear iron bracket
  g.box(cx - 3, nicheBaseY + 16, lz - 3, cx + 3, nicheBaseY + 16, lz + 3, 0x2d3238, 'iron');
  g.box(cx - 2, nicheBaseY + 17, lz - 2, cx + 2, nicheBaseY + 17, lz + 2, 0x353b42, 'iron');
  g.box(cx - 1, nicheBaseY + 18, lz - 1, cx + 1, nicheBaseY + 18, lz + 1, 0x3b4149, 'iron');
  g.set(cx, nicheBaseY + 19, lz, 0xb89242, 'brass');
  // Rear wrought-iron stabilizer arm connecting lantern cap solidly to niche back wall
  g.box(cx, nicheBaseY + 16, nicheZBack + 1, cx, nicheBaseY + 16, lz - 3, 0x282d33, 'iron');
  g.box(cx - 1, nicheBaseY + 15, nicheZBack + 1, cx + 1, nicheBaseY + 17, nicheZBack + 1, 0x2d3238, 'iron');

  // 7. Iron wall-tie S-anchors flanking the niche (flush-mounted, 100% solid)
  for (const ax of [12, 51]) {
    const sy = 56;
    const az = zWallFront + 1;
    // S-anchor curved spine
    const sPts = [
      [ax - 2, sy + 6], [ax - 1, sy + 7], [ax, sy + 7], [ax + 1, sy + 6],
      [ax + 1, sy + 4], [ax, sy + 2], [ax, sy], [ax, sy - 2],
      [ax - 1, sy - 4], [ax - 1, sy - 6], [ax, sy - 7], [ax + 1, sy - 7], [ax + 2, sy - 6],
    ];
    for (const [px, py] of sPts) {
      g.set(px, py, az, ironPaint(px, py, az), 'iron');
      g.set(px, py, az + 1, 0x262a30, 'forged_metal');
    }
    // Central bolt head & washer plate
    g.box(ax - 1, sy - 1, az, ax + 1, sy + 1, az + 1, 0x3b4148, 'iron');
    g.set(ax, sy, az + 2, 0x23272c, 'forged_metal');
  }

  // Secondary smaller wall-tie anchors above stringcourse
  for (const ax of [18, 45]) {
    const sy = 98;
    const az = zWallFront + 1;
    g.box(ax - 1, sy - 4, az, ax + 1, sy + 4, az, 0x2a2f36, 'iron');
    g.box(ax, sy - 1, az + 1, ax, sy + 1, az + 1, 0x3c424a, 'forged_metal');
  }

  // 8. Weathered cornice coping (y = 111..126)
  for (let x = 0; x < W; x++) {
    // Bed molding
    g.box(x, 111, zBack - 1, x, 112, zWallFront + 2, TRIM_PALETTE[1], 'ashlar');
    // Dentil course
    const isDentil = x % 4 < 2;
    g.box(x, 113, zBack - 1, x, 115, zWallFront + (isDentil ? 3 : 2), isDentil ? TRIM_PALETTE[2] : QUOIN_PALETTE[1], 'ashlar');
    // Main projecting fascia cornice
    g.box(x, 116, zBack - 2, x, 118, zWallFront + 5, TRIM_PALETTE[0], 'ashlar');
    g.box(x, 119, zBack - 2, x, 120, zWallFront + 6, TRIM_PALETTE[2], 'ashlar');
    // Sloped weathered slate coping cap
    g.box(x, 121, zBack - 1, x, 122, zWallFront + 5, SLATE_COPING[x % SLATE_COPING.length], 'tile');
    g.box(x, 123, zBack + 1, x, 123, zWallFront + 3, SLATE_COPING[(x + 1) % SLATE_COPING.length], 'tile');
    g.box(x, 124, zBack + 3, x, 124, zWallFront + 1, SLATE_COPING[(x + 2) % SLATE_COPING.length], 'tile');
    // Subtle moss flecks on weathered cornice top
    const mh = hash2(x, 122, 97);
    if (mh > 0.86) {
      g.set(x, 123, zWallFront + 4, MOSS_PALETTE[Math.floor(mh * MOSS_PALETTE.length)], 'foliage');
    }
  }

  // Moss tufts tucked around lower cornice & sill corners
  const mossSpots = [
    [cx - nicheHalfW - 4, nicheBaseY - 1, zWallFront + 3],
    [cx + nicheHalfW + 4, nicheBaseY - 1, zWallFront + 3],
    [cx - nicheHalfW - 3, nicheBaseY - 1, zWallFront + 4],
    [2, 16, 15], [3, 16, 15], [58, 16, 15], [60, 16, 15],
    [8, 1, 17], [9, 2, 17], [22, 1, 17], [41, 1, 17], [55, 2, 17],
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
  name: 'Blind Infill Streetwall with Shrine Niche',
  nameZh: '街墙无缝填缝石壁带壁龛',
  category: 'building',
  subGroup: 'alley_connector',
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
  build,
});

export default entry;
