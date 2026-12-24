import { grid, paint, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'sw_conn_shopfront_bay_striped_awning';
export const entryId = id;
export const name = 'Striped Awning Timber-Mullion Shopfront Bay';
export const nameZh = '条纹帆布棚木格橱窗门面段';
export const subGroup = 'shopfront';
export const voxelSizeMeters = 0.0625;

const DIM_X = 64; // 4.00 m
const DIM_Y = 60; // 3.75 m
const DIM_Z = 32; // 2.00 m

function hash3(x, y, z, seed = 41) {
  let h = (
    Math.imul(x | 0, 374761393) +
    Math.imul(y | 0, 668265263) +
    Math.imul(z | 0, 2147483647) +
    Math.imul(seed | 0, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

const stoneBase = paint('ashlar', 0x6f7378, { plane: 'xy', courseH: 4, blockW: 8, variance: 0.08 });
const flagstone = paint('ashlar', 0x7c7a74, { plane: 'xz', blockW: 8, blockD: 6, variance: 0.08 });
const timberDark = paint('timber', 0x4b3526, { plane: 'xy', plankW: 4, plankLen: 16, variance: 0.08 });
const timberWarm = paint('timber', 0x6b4b33, { plane: 'xy', plankW: 4, plankLen: 14, variance: 0.07 });
const timberDoor = paint('timber', 0x5c3a24, { plane: 'xy', plankW: 3, plankLen: 12, variance: 0.07 });
const plasterWall = paint('plaster', 0xc9beaa, { plane: 'xy', variance: 0.06 });
const plasterInterior = paint('plaster', 0xd5c9b0, { plane: 'xy', variance: 0.05 });
const slateRoof = paint('tile', 0x3b424c, { plane: 'xz', courseH: 3, blockW: 6, variance: 0.08 });
const ironPaint = paint('metal', 0x2b3036, { variance: 0.07 });
const brassPaint = paint('metal', 0xc49c46, { variance: 0.06 });

function awningStripe(x, y, z) {
  // Classic alternating 4-voxel wide cream linen & oxblood burgundy canvas stripes
  const stripe = Math.floor((x - 3) / 4) & 1;
  const weave = ((x + z) & 1) === 0 ? 0 : 1;
  if (stripe === 0) return weave ? 0x822b2c : 0x6f2224;
  return weave ? 0xe7ddc7 : 0xd9cdb2;
}

export function build(opts = {}) {
  const ctx = opts && typeof opts === 'object' ? opts : {};
  const g = grid(DIM_X, DIM_Y, DIM_Z, voxelSizeMeters);

  // 1. Solid grounded sidewalk flagstone apron at y = 0 (min.y === 0)
  for (let z = 0; z < DIM_Z; z++) {
    for (let x = 0; x < DIM_X; x++) {
      const seam = (x % 8 === 0) || (z % 6 === 0);
      if (seam) {
        g.set(x, 0, z, 0x454440, 'soil');
      } else {
        g.set(x, 0, z, flagstone(x, 0, z), 'stone');
      }
    }
  }

  // 2. Interior shop shell: solid back wall (z = 0..2), side return walls (x = 0..2, x = 61..63), floor
  for (let y = 1; y <= 58; y++) {
    for (let x = 0; x < DIM_X; x++) {
      for (let z = 0; z <= 2; z++) {
        g.set(x, y, z, y <= 34 ? plasterInterior(x, y, z) : plasterWall(x, y, z), 'plaster');
      }
    }
    for (let z = 3; z <= 14; z++) {
      for (let x = 0; x <= 2; x++) {
        g.set(x, y, z, y <= 9 ? stoneBase(x, y, z) : timberDark(x, y, z), y <= 9 ? 'ashlar' : 'timber');
      }
      for (let x = 61; x < DIM_X; x++) {
        g.set(x, y, z, y <= 9 ? stoneBase(x, y, z) : timberDark(x, y, z), y <= 9 ? 'ashlar' : 'timber');
      }
    }
  }

  // Interior hardwood floor under display window recess (z = 3..11, y = 1)
  for (let z = 3; z <= 11; z++) {
    for (let x = 3; x <= 60; x++) {
      g.set(x, 1, z, timberWarm(x, 1, z), 'timber');
    }
  }

  // 3. Outer framing pilasters with stone plinth bases (x = 0..4 and x = 59..63)
  for (let y = 1; y <= 41; y++) {
    for (let z = 11; z <= 15; z++) {
      for (let x = 0; x <= 4; x++) {
        if (z === 15 && (x === 0 || x === 4)) continue;
        g.set(x, y, z, y <= 10 ? stoneBase(x, y, z) : timberDark(x, y, z), y <= 10 ? 'ashlar' : 'timber');
      }
      for (let x = 59; x < DIM_X; x++) {
        if (z === 15 && (x === 59 || x === 63)) continue;
        g.set(x, y, z, y <= 10 ? stoneBase(x, y, z) : timberDark(x, y, z), y <= 10 ? 'ashlar' : 'timber');
      }
    }
  }
  // Center dividing pier between display window and recessed shop door (x = 37..40)
  for (let y = 1; y <= 34; y++) {
    for (let z = 11; z <= 15; z++) {
      for (let x = 37; x <= 40; x++) {
        if (z === 15 && (x === 37 || x === 40)) continue;
        g.set(x, y, z, y <= 10 ? stoneBase(x, y, z) : timberDark(x, y, z), y <= 10 ? 'ashlar' : 'timber');
      }
    }
  }
  // Subtle brass nameplate mounted on center dividing pier
  g.box(38, 22, 15, 39, 25, 15, brassPaint(38, 23, 15), 'brass');

  // 4. Left display window stall-riser wainscot (x = 5..36, y = 1..9, z = 10..14)
  for (let y = 1; y <= 9; y++) {
    for (let x = 5; x <= 36; x++) {
      for (let z = 10; z <= 14; z++) {
        // Recessed decorative wainscot panels on front face (z = 14)
        const inPanel1 = x >= 8 && x <= 18 && y >= 3 && y <= 7;
        const inPanel2 = x >= 23 && x <= 33 && y >= 3 && y <= 7;
        if (z === 14 && (inPanel1 || inPanel2)) continue;
        const col = y <= 2 ? stoneBase(x, y, z) : timberDark(x, y, z);
        g.set(x, y, z, col, y <= 2 ? 'ashlar' : 'timber');
      }
    }
  }
  // Projecting molded display sill ledge (x = 5..36, y = 10, z = 10..16)
  for (let x = 5; x <= 36; x++) {
    for (let z = 10; z <= 16; z++) {
      g.set(x, 10, z, timberWarm(x, 10, z), 'timber');
    }
    g.set(x, 9, 15, timberDark(x, 9, 15), 'timber');
  }

  // 5. Deeply recessed display window alcove with wood mullions & transparent glass (x = 5..36, y = 11..33)
  // Window frame surround
  for (let x = 5; x <= 36; x++) {
    for (let z = 11; z <= 14; z++) {
      g.set(x, 33, z, timberDark(x, 33, z), 'timber');
      g.set(x, 34, z, timberDark(x, 34, z), 'timber');
    }
  }
  for (let y = 11; y <= 33; y++) {
    for (let z = 11; z <= 14; z++) {
      g.set(5, y, z, timberDark(5, y, z), 'timber');
      g.set(36, y, z, timberDark(36, y, z), 'timber');
    }
  }
  // Wood mullions dividing 3 columns x 2 rows
  for (let y = 11; y <= 32; y++) {
    g.box(15, y, 12, 16, y, 13, timberDark(15, y, 12), 'timber');
    g.box(26, y, 12, 27, y, 13, timberDark(26, y, 12), 'timber');
  }
  for (let x = 6; x <= 35; x++) {
    g.box(x, 22, 12, x, 22, 13, timberDark(x, 22, 12), 'timber');
  }
  // Transparent glass panes recessed at z = 12 (NEVER opaque flat slab!)
  for (let y = 11; y <= 32; y++) {
    for (let x = 6; x <= 35; x++) {
      if (x === 15 || x === 16 || x === 26 || x === 27 || y === 22) continue;
      g.set(x, y, 12, 0x9ec4d0, 'glass');
    }
  }

  // 6. Visible interior display shelves & curated shop goods inside alcove (z = 3..10, x = 5..35)
  // Interior lower display counter shelf (y = 11, z = 3..10)
  for (let z = 3; z <= 10; z++) {
    for (let x = 5; x <= 35; x++) {
      g.set(x, 11, z, timberWarm(x, 11, z), 'timber');
    }
  }
  // Interior mid display shelf (y = 18, z = 3..8) + side timber brackets
  for (let z = 3; z <= 8; z++) {
    for (let x = 5; x <= 35; x++) {
      g.set(x, 18, z, timberWarm(x, 18, z), 'timber');
    }
  }
  // Shelf end supports so 100% grounded/connected
  g.box(6, 12, 3, 6, 17, 7, timberDark(6, 14, 5), 'timber');
  g.box(20, 12, 3, 20, 17, 7, timberDark(20, 14, 5), 'timber');
  g.box(34, 12, 3, 34, 17, 7, timberDark(34, 14, 5), 'timber');
  // Upper shelf (y = 26, z = 3..7)
  for (let z = 3; z <= 7; z++) {
    for (let x = 6; x <= 34; x++) {
      g.set(x, 26, z, timberWarm(x, 26, z), 'timber');
    }
  }
  g.box(10, 19, 3, 10, 25, 6, timberDark(10, 22, 4), 'timber');
  g.box(30, 19, 3, 30, 25, 6, timberDark(30, 22, 4), 'timber');

  // Shop display goods: ceramic jars, folded fabric bolts, crates, brass scale/lantern
  // Lower shelf goods (sitting on y = 11 -> y = 12+)
  g.box(8, 12, 5, 13, 14, 9, 0x8b6239, 'timber'); // wooden crate
  g.box(9, 15, 6, 12, 16, 8, 0xc7a35c, 'fabric'); // linen cloth bundle
  g.box(16, 12, 5, 19, 14, 8, 0x2e6485, 'glaze'); // cobalt ceramic jar
  g.box(17, 15, 6, 18, 16, 7, 0x244f6a, 'glaze');
  g.box(23, 12, 5, 27, 13, 9, 0x7e2a2c, 'fabric'); // burgundy cloth bolt
  g.box(24, 14, 6, 26, 15, 8, 0xe4d9be, 'fabric'); // cream cloth bolt
  g.box(30, 12, 5, 32, 15, 7, brassPaint(31, 13, 6), 'brass'); // brass vase/lamp

  // Mid shelf goods (sitting on y = 18 -> y = 19+)
  g.box(8, 19, 4, 10, 22, 6, 0x2d7158, 'glaze'); // emerald apothecary jar
  g.box(13, 19, 4, 16, 21, 7, 0xc96934, 'glaze'); // terracotta jug
  g.box(22, 19, 4, 24, 23, 6, 0xd8a845, 'brass'); // brass candlestick
  g.box(27, 19, 4, 32, 21, 7, 0x3b5873, 'fabric'); // indigo fabric roll

  // Upper shelf goods (sitting on y = 26 -> y = 27+)
  g.box(12, 27, 4, 15, 29, 6, 0xa83b36, 'glaze');
  g.box(19, 27, 4, 21, 30, 6, 0x2f6a74, 'glaze');
  g.box(25, 27, 4, 28, 29, 6, 0x8e6b42, 'timber');

  // 7. Recessed right shop entrance door + glass transom (x = 41..58, y = 1..33)
  // Raised stone doorstep (y = 1, z = 11..16)
  for (let x = 41; x <= 58; x++) {
    for (let z = 11; z <= 16; z++) {
      g.set(x, 1, z, stoneBase(x, 1, z), 'ashlar');
    }
  }
  // Door jambs & transom head bar
  for (let y = 2; y <= 34; y++) {
    for (let z = 11; z <= 14; z++) {
      g.set(41, y, z, timberDark(41, y, z), 'timber');
      g.set(58, y, z, timberDark(58, y, z), 'timber');
    }
  }
  for (let x = 41; x <= 58; x++) {
    for (let z = 11; z <= 14; z++) {
      g.set(x, 28, z, timberDark(x, 28, z), 'timber');
      g.set(x, 33, z, timberDark(x, 33, z), 'timber');
      g.set(x, 34, z, timberDark(x, 34, z), 'timber');
    }
  }
  // Solid recessed oak door leaf (x = 42..57, y = 2..27, z = 10..11)
  for (let y = 2; y <= 27; y++) {
    for (let x = 42; x <= 57; x++) {
      if (y <= 14) {
        // Lower solid paneled door
        const inKick = y <= 3;
        const inPanelL = x >= 44 && x <= 48 && y >= 6 && y <= 12;
        const inPanelR = x >= 51 && x <= 55 && y >= 6 && y <= 12;
        g.set(x, y, 10, timberDoor(x, y, 10), 'timber');
        if (!inPanelL && !inPanelR) {
          g.set(x, y, 11, inKick ? brassPaint(x, y, 11) : timberDoor(x, y, 11), inKick ? 'brass' : 'timber');
        }
      } else {
        // Upper half-glazed door frame with muntins
        const isRail = x <= 43 || x >= 56 || x === 49 || x === 50 || y === 15 || y === 21 || y === 27;
        if (isRail) {
          g.set(x, y, 10, timberDoor(x, y, 10), 'timber');
          g.set(x, y, 11, timberDoor(x, y, 11), 'timber');
        } else {
          g.set(x, y, 10, 0x9ac1cc, 'glass');
        }
      }
    }
  }
  // Brass door handle & lock escutcheon on door leaf
  g.set(44, 14, 12, brassPaint(44, 14, 12), 'brass');
  g.set(44, 13, 12, brassPaint(44, 13, 12), 'brass');
  g.set(44, 14, 11, brassPaint(44, 14, 11), 'brass');

  // Door transom window (x = 42..57, y = 29..32)
  for (let y = 29; y <= 32; y++) {
    for (let x = 42; x <= 57; x++) {
      if (x === 49 || x === 50) {
        g.set(x, y, 12, timberDark(x, y, 12), 'timber');
      } else {
        g.set(x, y, 12, 0x9ec4d0, 'glass');
      }
    }
  }

  // 8. Timber signboard fascia band (y = 35..41, z = 12..16)
  for (let y = 35; y <= 41; y++) {
    for (let x = 1; x <= 62; x++) {
      const isTrim = y === 35 || y === 41;
      for (let z = 12; z <= (isTrim ? 16 : 15); z++) {
        if (isTrim) {
          g.set(x, y, z, timberDark(x, y, z), 'timber');
        } else {
          g.set(x, y, z, y === 38 ? 0x263f47 : 0x2e4a52, 'timber');
        }
      }
    }
  }
  // Subtle brass corner rivets & central plaque bars on signboard
  for (const bx of [5, 58]) {
    g.set(bx, 37, 15, brassPaint(bx, 37, 15), 'brass');
    g.set(bx, 39, 15, brassPaint(bx, 39, 15), 'brass');
  }
  g.box(22, 37, 16, 41, 39, 16, brassPaint(31, 38, 16), 'brass');

  // 9. Striped fabric awning (x = 3..60) attached to fascia at y = 36, z = 15 -> slopes down to z = 29, y = 28
  // Horizontal timber awning ledger rail anchored straight into signboard fascia (z = 15..16, y = 35..36)
  g.box(2, 35, 15, 61, 36, 16, timberDark(32, 36, 16), 'timber');

  for (let x = 3; x <= 60; x++) {
    // Sloped canvas sheet from (y=36, z=15) to (y=28, z=29) with slight sag
    const steps = 14;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const z = Math.round(15 + t * 14);
      const sag = Math.sin(t * Math.PI) * 1.1;
      const y = Math.round(36 - t * 8 - sag);
      const col = awningStripe(x, y, z);
      g.set(x, y, z, col, 'fabric');
      // 2-voxel connected thickness at steep steps so zero diagonal gaps
      if (i > 0 && y + 1 <= 36) {
        g.set(x, y + 1, z, col, 'fabric');
      }
    }
    // Front wooden roller bar & scalloped fabric valance flap at z = 29
    const wave = (x % 4 === 1 || x % 4 === 2) ? 0 : 1;
    for (let y = 25 + wave; y <= 28; y++) {
      g.set(x, y, 29, awningStripe(x, y, 29), 'fabric');
    }
    g.set(x, 27, 28, timberDark(x, 27, 28), 'timber'); // front roller bar
  }
  // End-side fabric triangular gussets on awning edges (x = 3 and x = 60)
  for (let z = 16; z <= 28; z++) {
    const t = (z - 15) / 14;
    const topY = Math.round(36 - t * 8 - Math.sin(t * Math.PI) * 1.1);
    for (let y = 28; y <= topY; y++) {
      g.set(3, y, z, awningStripe(3, y, z), 'fabric');
      g.set(60, y, z, awningStripe(60, y, z), 'fabric');
    }
  }

  // 10. Four forged-iron diagonal support brackets connecting pilasters/mullions solidly to awning roller bar
  const bracketXs = [4, 21, 39, 59];
  for (const bx of bracketXs) {
    // Vertical wall mounting plate on timber frame (z = 15, y = 20..29)
    g.box(bx, 20, 14, bx, 29, 15, ironPaint(bx, 24, 15), 'forged_metal');
    // Horizontal iron tie arm back to wall at y = 27 (z = 15..28)
    strand(g, [[bx, 27, 15], [bx, 27, 28]], ironPaint(bx, 27, 21), 0, 'forged_metal');
    // Diagonal brace strut from wall plate (y=21, z=15) up to front roller bar (y=27, z=28)
    strand(g, [[bx, 21, 15], [bx, 27, 28]], ironPaint(bx, 24, 21), 0, 'forged_metal');
    // Brass finial cap at end of roller bar
    if (bx === 4 || bx === 59) {
      g.set(bx === 4 ? 2 : 61, 27, 28, brassPaint(bx, 27, 28), 'brass');
    }
  }

  // 11. Upper story lime-plaster transition wall (y = 42..55, z = 3..14) + timber framing
  for (let y = 42; y <= 55; y++) {
    for (let x = 0; x < DIM_X; x++) {
      const isPost = x <= 3 || x >= 60 || x === 21 || x === 22 || x === 41 || x === 42;
      const isRail = y === 42 || y === 53;
      const col = (isPost || isRail) ? timberDark(x, y, 14) : plasterWall(x, y, 14);
      const mat = (isPost || isRail) ? 'timber' : 'plaster';
      for (let z = 3; z <= 14; z++) {
        g.set(x, y, z, col, mat);
      }
      // Slight proud framing on front face
      if (isPost || isRail) {
        g.set(x, y, 15, timberDark(x, y, 15), 'timber');
      }
    }
  }

  // 12. Projecting stepped streetwall cornice & slate drip ledge (y = 54..59, z = 0..19)
  for (let x = 0; x < DIM_X; x++) {
    g.box(x, 54, 15, x, 55, 16, timberDark(x, 55, 16), 'timber');
    g.box(x, 56, 0, x, 56, 17, timberDark(x, 56, 17), 'timber');
    g.box(x, 57, 0, x, 57, 18, timberWarm(x, 57, 18), 'timber');
    g.box(x, 58, 0, x, 58, 19, slateRoof(x, 58, 18), 'tile');
    if (x % 4 !== 0) {
      g.box(x, 59, 0, x, 59, 14, slateRoof(x, 59, 10), 'tile');
    }
  }
  // Carved timber corbel brackets under cornice every 8 voxels
  for (let x = 3; x < DIM_X - 2; x += 8) {
    g.box(x, 52, 15, x + 1, 55, 16, timberDark(x, 54, 16), 'timber');
    g.set(x, 54, 17, timberDark(x, 54, 17), 'timber');
    g.set(x + 1, 54, 17, timberDark(x + 1, 54, 17), 'timber');
  }

  // Subtle grime weathering along lower stone base
  for (let x = 0; x < DIM_X; x++) {
    for (let y = 1; y <= 3; y++) {
      const h = hash3(x, y, 14, 191);
      if (h > 0.72 && g.isSolid(x, y, 14)) {
        g.set(x, y, 14, 0x4c4d49, 'stone');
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
