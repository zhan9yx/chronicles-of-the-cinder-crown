import { grid, paint, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

const ID = 'sw_conn_shopfront_bay_guild_counter';
const NAME = 'Guild Streetwall Shopfront Counter Bay';
const NAME_ZH = '带外售窗台行会临街门面段';
const SUB_GROUP = 'shopfront';
const VOXEL_SIZE = 0.0625;

// 64 x 66 x 34 voxels = 4.0 m wide x 4.125 m tall x 2.125 m deep
const W = 64;
const H = 66;
const D = 34;

// Material palette: warm sandstone/limestone ashlar, dark guild oak, terracotta tiles, forged iron, hammered brass
const STONE_LIGHT = 0xb2a896;
const STONE_MID = 0x8f8574;
const STONE_DARK = 0x676054;
const STONE_DAMP = 0x4b473f;
const MORTAR = 0x3b3730;

const PLASTER_WARM = 0xcfc4ac;
const PLASTER_SHADE = 0xb3a68e;

const TIMBER_DARK = 0x3c2919;
const TIMBER_MID = 0x5c3f26;
const TIMBER_LIGHT = 0x7b5637;
const TIMBER_COUNTER = 0x6e4c2e;
const TIMBER_COUNTER_EDGE = 0x8a633e;

const TILE_MID = 0x8b4432;
const TILE_LIGHT = 0xa8563f;
const TILE_DARK = 0x693124;

const IRON_DARK = 0x23272e;
const IRON_EDGE = 0x46505c;

const BRASS_DARK = 0x856426;
const BRASS_MID = 0xb88f3d;
const BRASS_LIGHT = 0xdcc06c;

const GLASS_TINT = 0x99b8c7;
const LANTERN_GLOW = 0xffcf70;

const CLOTH_CRIMSON = 0x7d292d;
const CLOTH_NAVY = 0x2c425c;
const PARCHMENT = 0xd8cdb2;

const ashlarFront = paint('ashlar', STONE_MID, { plane: 'xy', blockW: 8, courseH: 4, variance: 0.06, mortar: true });
const ashlarSide = paint('ashlar', STONE_MID, { plane: 'zy', blockD: 8, courseH: 4, variance: 0.06, mortar: true });
const timberH = paint('timber', TIMBER_MID, { plane: 'xy', plankW: 3, plankLen: 18, variance: 0.06 });
const timberDeck = paint('timber', TIMBER_COUNTER, { plane: 'xz', plankW: 3, plankLen: 18, variance: 0.05 });
const plasterXY = paint('plaster', PLASTER_WARM, { plane: 'xy', variance: 0.05 });
const tileRoof = paint('tile', TILE_MID, { plane: 'xz', blockW: 4, courseH: 3, variance: 0.08, mortar: true });

function drawBrassGuildCrest(g, cx, cy, zBase) {
  // Oak shield backing plaque solidly mounted on wall face
  g.box(cx - 8, cy - 3, zBase, cx + 8, cy + 3, zBase, TIMBER_DARK, 'timber');
  g.box(cx - 7, cy - 4, zBase, cx + 7, cy + 4, zBase, TIMBER_DARK, 'timber');

  // Forged-iron outer frame rim with corner rivets
  for (let x = cx - 8; x <= cx + 8; x++) {
    g.set(x, cy - 3, zBase + 1, IRON_DARK, 'forged_metal');
    g.set(x, cy + 3, zBase + 1, IRON_DARK, 'forged_metal');
  }
  for (let y = cy - 3; y <= cy + 3; y++) {
    g.set(cx - 8, y, zBase + 1, IRON_DARK, 'forged_metal');
    g.set(cx + 8, y, zBase + 1, IRON_DARK, 'forged_metal');
  }
  for (const [rx, ry] of [[cx - 7, cy - 2], [cx + 7, cy - 2], [cx - 7, cy + 2], [cx + 7, cy + 2]]) {
    g.set(rx, ry, zBase + 1, BRASS_LIGHT, 'brass');
  }

  // Brass crest plate
  g.box(cx - 6, cy - 2, zBase + 1, cx + 6, cy + 2, zBase + 1, BRASS_DARK, 'brass');
  g.box(cx - 5, cy - 3, zBase + 1, cx + 5, cy + 3, zBase + 1, BRASS_DARK, 'brass');

  // Stylized guild crown/compass relief projecting to zBase + 2
  g.box(cx - 4, cy - 2, zBase + 2, cx + 4, cy - 2, zBase + 2, BRASS_MID, 'brass');
  g.set(cx - 3, cy - 1, zBase + 2, BRASS_MID, 'brass');
  g.set(cx - 2, cy, zBase + 2, BRASS_LIGHT, 'brass');
  g.set(cx - 1, cy + 1, zBase + 2, BRASS_MID, 'brass');
  g.set(cx, cy + 2, zBase + 2, BRASS_LIGHT, 'brass');
  g.set(cx + 1, cy + 1, zBase + 2, BRASS_MID, 'brass');
  g.set(cx + 2, cy, zBase + 2, BRASS_LIGHT, 'brass');
  g.set(cx + 3, cy - 1, zBase + 2, BRASS_MID, 'brass');
  g.set(cx, cy - 1, zBase + 2, BRASS_LIGHT, 'brass');
  g.set(cx, cy, zBase + 2, BRASS_LIGHT, 'brass');
}

function drawIronBracket(g, x, yWallBottom, zWall, yTop, zOut) {
  // Wall mounting backplate
  g.box(x, yWallBottom, zWall + 1, x, yTop, zWall + 1, IRON_DARK, 'forged_metal');
  g.set(x, yWallBottom + 1, zWall + 2, IRON_EDGE, 'iron');
  g.set(x, yTop - 1, zWall + 2, IRON_EDGE, 'iron');
  // Top horizontal arm supporting counter
  g.box(x, yTop, zWall + 1, x, yTop, zOut, IRON_DARK, 'forged_metal');
  // Diagonal forged brace strut solidly joining wall and arm
  strand(g, [[x, yWallBottom + 1, zWall + 1], [x, yTop, zOut - 1]], IRON_DARK, 0, 'forged_metal');
  // Small decorative curl node connected inside the angle
  g.set(x, yTop - 1, zWall + 4, IRON_EDGE, 'iron');
  g.set(x, yTop - 2, zWall + 3, IRON_EDGE, 'iron');
}

export function build(opts = {}) {
  const g = grid(W, H, D, VOXEL_SIZE);

  // 1. Grounded stepped stone plinth (y = 0..6, flush back z = 0..15)
  for (let y = 0; y <= 6; y++) {
    const zMax = y <= 2 ? 15 : (y <= 5 ? 14 : 13);
    for (let z = 0; z <= zMax; z++) {
      for (let x = 1; x <= 62; x++) {
        if (y === 6 && (x === 1 || x === 62)) continue;
        const isDamp = y <= 1;
        const isEdge = z === zMax || x === 1 || x === 62;
        const col = isDamp
          ? ((x + z) % 7 === 0 ? MORTAR : STONE_DAMP)
          : (y === 6 ? STONE_LIGHT : (isEdge ? STONE_DARK : ashlarFront(x, y, z)));
        g.set(x, y, z, col, y <= 1 ? 'stone' : 'ashlar');
      }
    }
  }

  // 2. Lower masonry dado wall beneath the guild counter (y = 7..16, x = 2..61, z = 0..12)
  for (let y = 7; y <= 16; y++) {
    for (let z = 0; z <= 12; z++) {
      for (let x = 2; x <= 61; x++) {
        const isFront = z === 12;
        const isSide = x === 2 || x === 61;
        // Recessed stone dado panels on front face under counter
        const inLeftPanel = isFront && x >= 13 && x <= 27 && y >= 9 && y <= 14;
        const inRightPanel = isFront && x >= 36 && x <= 50 && y >= 9 && y <= 14;
        if (inLeftPanel || inRightPanel) continue;
        let col = isSide ? ashlarSide(x, y, z) : ashlarFront(x, y, z);
        if (z === 11 && ((x >= 13 && x <= 27) || (x >= 36 && x <= 50)) && y >= 9 && y <= 14) {
          col = STONE_DARK;
        }
        g.set(x, y, z, col, 'ashlar');
      }
    }
  }
  // Subtle brass studs inside dado panel frames
  for (const px of [15, 25, 38, 48]) {
    g.set(px, 11, 11, BRASS_DARK, 'brass');
    g.set(px, 12, 11, BRASS_MID, 'brass');
  }

  // 3. Structural rear wall, side ashlar piers & recessed interior bay (y = 17..41)
  // Rear wall (z = 0..2, full width)
  for (let y = 17; y <= 41; y++) {
    for (let z = 0; z <= 2; z++) {
      for (let x = 2; x <= 61; x++) {
        const isRear = z === 0;
        const col = isRear
          ? ashlarFront(x, y, z)
          : (y <= 21 ? TIMBER_DARK : plasterXY(x, y, z));
        g.set(x, y, z, col, isRear ? 'ashlar' : (y <= 21 ? 'timber' : 'plaster'));
      }
    }
  }
  // Side ashlar piers with alternating dressed corner quoins (x = 2..9 and x = 54..61)
  for (let y = 17; y <= 41; y++) {
    const course = Math.floor(y / 4);
    const quoinWide = (course & 1) === 0;
    for (let z = 0; z <= 12; z++) {
      for (const xStart of [2, 54]) {
        for (let dx = 0; dx < 8; dx++) {
          const x = xStart + dx;
          const isFront = z === 12;
          const isOuter = x === 2 || x === 61;
          const isQuoin = isFront && (quoinWide
            ? (xStart === 2 ? dx <= 3 : dx >= 4)
            : (xStart === 2 ? dx <= 2 : dx >= 5));
          const col = isQuoin ? STONE_LIGHT : (isOuter ? ashlarSide(x, y, z) : ashlarFront(x, y, z));
          g.set(x, y, z, col, 'ashlar');
          if (isQuoin && z === 12) {
            // Quoin relief 1 voxel proud of pier face
            g.set(x, y, 13, (y % 4 === 0) ? STONE_MID : STONE_LIGHT, 'ashlar');
          }
        }
      }
    }
  }

  // Timber interior jamb posts framing serving hatch opening (x = 10..11, 52..53)
  g.box(10, 17, 7, 11, 40, 13, TIMBER_DARK, 'timber');
  g.box(52, 17, 7, 53, 40, 13, TIMBER_DARK, 'timber');

  // Interior floor/counter ledge & backroom guild shelves (z = 3..9)
  g.box(10, 17, 3, 53, 18, 9, timberDeck, 'timber');
  // Recessed interior ledger shelves mounted on rear wall (z = 3..5)
  for (const sy of [23, 29, 35]) {
    g.box(12, sy, 3, 51, sy, 5, TIMBER_MID, 'timber');
    // Vertical shelf dividers anchoring every shelf down to counter
    for (const dx of [12, 24, 39, 51]) {
      g.box(dx, 19, 3, dx, 36, 4, TIMBER_DARK, 'timber');
    }
  }
  // Dry guild goods on interior shelves: bound ledger books, rolled parchment, brass weights
  g.box(14, 24, 3, 18, 27, 4, CLOTH_CRIMSON, 'fabric');
  g.box(19, 24, 3, 22, 26, 4, CLOTH_NAVY, 'fabric');
  g.box(26, 24, 3, 31, 25, 4, PARCHMENT, 'fabric');
  g.box(41, 24, 3, 44, 27, 4, CLOTH_CRIMSON, 'fabric');
  g.box(45, 24, 3, 49, 26, 4, TIMBER_LIGHT, 'timber');
  g.box(15, 30, 3, 17, 33, 4, BRASS_MID, 'brass');
  g.box(27, 30, 3, 35, 32, 4, PARCHMENT, 'fabric');
  g.box(42, 30, 3, 47, 33, 4, CLOTH_NAVY, 'fabric');

  // Interior timber ceiling beam (y = 39..41, z = 3..13)
  g.box(10, 39, 3, 53, 41, 8, TIMBER_DARK, 'timber');
  // Heavy exterior oak lintel beam over hatch with iron corner strap plates
  g.box(8, 39, 8, 55, 41, 14, timberH, 'timber');
  for (const ix of [9, 10, 53, 54]) {
    g.box(ix, 39, 14, ix, 41, 14, IRON_DARK, 'forged_metal');
  }
  g.set(9, 40, 14, BRASS_LIGHT, 'brass');
  g.set(54, 40, 14, BRASS_LIGHT, 'brass');

  // Hanging brass lantern suspended solidly from interior ceiling (x = 31..32, z = 6..7)
  g.box(31, 35, 6, 32, 38, 6, IRON_DARK, 'forged_metal');
  g.box(30, 34, 5, 33, 34, 8, IRON_DARK, 'forged_metal');
  g.box(30, 31, 5, 33, 33, 8, LANTERN_GLOW, 'emissive_glass');
  g.box(30, 30, 5, 33, 30, 8, BRASS_DARK, 'brass');

  // 4. Protruding stone corbel apron & oak service counter ledge (y = 16..18, z = 9..21)
  g.box(7, 16, 12, 56, 16, 18, STONE_DARK, 'ashlar');
  g.box(6, 17, 9, 57, 18, 21, timberDeck, 'timber');
  // Front chamfer trim & brass counter wear strip
  g.box(6, 17, 21, 57, 17, 21, TIMBER_DARK, 'timber');
  g.box(10, 18, 21, 53, 18, 21, BRASS_MID, 'brass');
  g.box(6, 18, 20, 57, 18, 20, TIMBER_COUNTER_EDGE, 'timber');

  // Four forged-iron scroll wall brackets supporting counter solidly
  for (const bx of [10, 23, 40, 53]) {
    drawIronBracket(g, bx, 10, 12, 16, 18);
  }

  // Small brass service bell & wooden guild ledger tray seated solidly on counter ledge (y = 19)
  g.box(16, 19, 15, 19, 19, 18, BRASS_DARK, 'brass');
  g.box(17, 20, 16, 18, 20, 17, BRASS_LIGHT, 'brass');
  g.box(43, 19, 14, 49, 19, 19, TIMBER_DARK, 'timber');
  g.box(44, 20, 15, 48, 20, 18, PARCHMENT, 'fabric');

  // 5. Partially glazed / open serving hatch with recessed mullions (z = 10..11)
  // Flanking glazed casement bays (x = 12..19 and x = 44..51, y = 19..38)
  for (const [x0, x1] of [[12, 19], [44, 51]]) {
    g.box(x0, 19, 10, x1, 38, 10, GLASS_TINT, 'glass');
    // Solid oak perimeter frame & cross mullions
    g.box(x0, 19, 11, x0, 38, 11, TIMBER_DARK, 'timber');
    g.box(x1, 19, 11, x1, 38, 11, TIMBER_DARK, 'timber');
    g.box(x0, 19, 11, x1, 19, 11, TIMBER_DARK, 'timber');
    g.box(x0, 26, 11, x1, 26, 11, TIMBER_DARK, 'timber');
    g.box(x0, 33, 11, x1, 33, 11, TIMBER_DARK, 'timber');
    const mx = Math.floor((x0 + x1) / 2);
    g.box(mx, 19, 11, mx, 38, 11, TIMBER_DARK, 'timber');
  }
  // Open central serving hatch frame (x = 20..43) with arched glazed transom above y = 33
  g.box(20, 19, 10, 20, 38, 11, TIMBER_DARK, 'timber');
  g.box(43, 19, 10, 43, 38, 11, TIMBER_DARK, 'timber');
  g.box(20, 33, 10, 43, 34, 11, TIMBER_DARK, 'timber');
  // Glazed transom panes (y = 35..38)
  g.box(21, 35, 10, 42, 38, 10, GLASS_TINT, 'glass');
  for (const tx of [26, 31, 32, 37]) {
    g.box(tx, 35, 11, tx, 38, 11, TIMBER_DARK, 'timber');
  }

  // 6. Upper timber-framed frieze & guild brass crest plaque (y = 42..51, z = 0..12)
  for (let y = 42; y <= 51; y++) {
    for (let z = 0; z <= 11; z++) {
      for (let x = 2; x <= 61; x++) {
        const isRear = z === 0;
        const isSide = x === 2 || x === 61;
        const isFront = z === 11;
        const isBeam = y === 42 || y === 51 || x <= 4 || x >= 59 || x === 16 || x === 17 || x === 46 || x === 47;
        let col = isRear
          ? ashlarFront(x, y, z)
          : (isSide ? ashlarSide(x, y, z) : (isFront && isBeam ? TIMBER_DARK : plasterXY(x, y, z)));
        let mat = isRear || isSide ? 'ashlar' : (isFront && isBeam ? 'timber' : 'plaster');
        g.set(x, y, z, col, mat);
      }
    }
  }
  // Diagonal half-timber knee braces in upper frieze flanking crest
  strand(g, [[5, 43, 12], [11, 50, 12]], TIMBER_DARK, 0, 'timber');
  strand(g, [[58, 43, 12], [52, 50, 12]], TIMBER_DARK, 0, 'timber');
  // Proud framing studs on front face
  for (const sx of [2, 3, 16, 17, 46, 47, 60, 61]) {
    g.box(sx, 42, 12, sx, 51, 12, TIMBER_DARK, 'timber');
  }
  g.box(2, 42, 12, 61, 42, 12, TIMBER_DARK, 'timber');
  g.box(2, 51, 12, 61, 51, 12, TIMBER_DARK, 'timber');

  // Centered guild brass crest plaque mounted on upper frieze
  drawBrassGuildCrest(g, 31, 47, 12);

  // 7. Upper parapet backing wall (y = 52..62, z = 0..8) with stone coping cap
  for (let y = 52; y <= 62; y++) {
    for (let z = 0; z <= 8; z++) {
      for (let x = 2; x <= 61; x++) {
        g.set(x, y, z, (x === 2 || x === 61) ? ashlarSide(x, y, z) : ashlarFront(x, y, z), 'ashlar');
      }
    }
  }
  // Coping cap slabs along top (y = 63..64, z = 0..9)
  g.box(1, 63, 0, 62, 63, 9, STONE_MID, 'ashlar');
  g.box(1, 64, 0, 62, 64, 9, (x, y, z) => ((x % 10 === 0) ? MORTAR : STONE_LIGHT), 'ashlar');

  // 8. Tiled pent-eave overhang sloping down from wall (z = 8, y = 60) to front edge (z = 26, y = 50)
  // Solid triangular side closure wedges & timber support rafters
  for (let z = 9; z <= 26; z++) {
    const t = (z - 9) / 17;
    const roofY = Math.round(60 - t * 10);
    // Roof substrate plank deck
    g.box(1, roofY - 1, z, 62, roofY - 1, z, TIMBER_DARK, 'timber');
    // Terracotta barrel tiles with subtle rib ridges along X
    for (let x = 1; x <= 62; x++) {
      const ridge = (x % 4 === 0);
      const stepLap = (z % 3 === 0);
      let col = tileRoof(x, roofY, z);
      if (ridge) col = stepLap ? TILE_DARK : TILE_LIGHT;
      else if (stepLap) col = TILE_DARK;
      g.set(x, roofY, z, col, 'terracotta');
      if (ridge && z < 26) {
        g.set(x, roofY + 1, z, TILE_LIGHT, 'terracotta');
      }
    }
  }
  // Scalloped ridge flashing where pent roof meets upper masonry wall (z = 9, y = 61)
  g.box(1, 61, 9, 62, 61, 10, IRON_DARK, 'forged_metal');
  // Timber fascia board at front eave overhang (z = 26, y = 48..50)
  g.box(1, 48, 25, 62, 50, 26, TIMBER_DARK, 'timber');
  // Exposed rafter tails & diagonal oak knee braces anchoring eave to upper frieze
  for (const rx of [4, 17, 31, 46, 59]) {
    strand(g, [[rx, 57, 9], [rx, 48, 25]], TIMBER_MID, 0, 'timber');
    strand(g, [[rx, 43, 12], [rx, 50, 22]], TIMBER_DARK, 0, 'timber');
    g.box(rx, 43, 12, rx, 51, 13, TIMBER_DARK, 'timber');
  }

  return finish(ID, g, opts, {
    dryShell: true,
    fluidContainers: [],
    fluidSources: [],
  });
}

export const entry = Object.freeze({
  id: ID,
  name: NAME,
  nameZh: NAME_ZH,
  category: 'building',
  subGroup: SUB_GROUP,
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
  fluidContainers: [],
  fluidSources: [],
  build,
});

export default entry;
