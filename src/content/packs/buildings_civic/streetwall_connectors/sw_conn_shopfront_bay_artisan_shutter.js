import { grid, paint, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

const ID = 'sw_conn_shopfront_bay_artisan_shutter';
const NAME = 'Artisan Workshop Hinged Shutter Bay';
const NAME_ZH = '可掀木板工坊临街作业门面';
const SUB_GROUP = 'shopfront';
const VOXEL_SIZE = 0.0625;

// 64 x 66 x 38 voxels = 4.0 m wide x 4.125 m tall x 2.375 m deep
const W = 64;
const H = 66;
const D = 38;

// Material palette: warm workshop brick/ashlar, seasoned oak shutters, forged iron hinges & chains, slate cap
const STONE_LIGHT = 0xa9a192;
const STONE_MID = 0x857d70;
const STONE_DARK = 0x5d574e;
const STONE_DAMP = 0x45413b;
const MORTAR = 0x36322d;

const BRICK_MID = 0x8d4a3a;
const BRICK_DARK = 0x6b3528;
const BRICK_LIGHT = 0xa55c4a;

const PLASTER_WARM = 0xc9be9f;

const TIMBER_DARK = 0x3d2a1a;
const TIMBER_MID = 0x5f4228;
const TIMBER_LIGHT = 0x805a39;
const SHUTTER_WOOD = 0x6b4b2f;
const SHUTTER_TRIM = 0x3a4a3a; // muted artisan sage-iron painted trim on awning edge

const SLATE_MID = 0x495059;
const SLATE_LIGHT = 0x626b76;
const SLATE_DARK = 0x333840;

const IRON_DARK = 0x22262c;
const IRON_EDGE = 0x47525e;

const BRASS_DARK = 0x866528;
const BRASS_MID = 0xb9903e;
const BRASS_LIGHT = 0xdcbf6e;

const GLASS_TINT = 0x99b8c7;
const LANTERN_GLOW = 0xffcb68;

const ashlarFront = paint('ashlar', STONE_MID, { plane: 'xy', blockW: 8, courseH: 4, variance: 0.06, mortar: true });
const ashlarSide = paint('ashlar', STONE_MID, { plane: 'zy', blockD: 8, courseH: 4, variance: 0.06, mortar: true });
const brickXY = paint('ashlar', BRICK_MID, { plane: 'xy', blockW: 5, courseH: 2, variance: 0.07, mortar: true });
const timberDeck = paint('timber', SHUTTER_WOOD, { plane: 'xz', plankW: 3, plankLen: 16, variance: 0.06 });
const timberH = paint('timber', TIMBER_MID, { plane: 'xy', plankW: 3, plankLen: 16, variance: 0.06 });
const plasterXY = paint('plaster', PLASTER_WARM, { plane: 'xy', variance: 0.05 });

function drawStrapHinge(g, x, y, z0, z1) {
  g.box(x, y, z0, x, y, z1, IRON_DARK, 'forged_metal');
  g.set(x, y + 1, z0, IRON_EDGE, 'iron');
  g.set(x, y, z0 + 1, BRASS_MID, 'brass');
}

export function build(opts = {}) {
  const g = grid(W, H, D, VOXEL_SIZE);

  // 1. Grounded weathered stone plinth (y = 0..6, flush back z = 0..14)
  for (let y = 0; y <= 6; y++) {
    const zMax = y <= 2 ? 14 : (y <= 5 ? 13 : 12);
    for (let z = 0; z <= zMax; z++) {
      for (let x = 1; x <= 62; x++) {
        if (y === 6 && (x === 1 || x === 62)) continue;
        const col = y <= 1
          ? ((x + z) % 7 === 0 ? MORTAR : STONE_DAMP)
          : (y === 6 ? STONE_LIGHT : ashlarFront(x, y, z));
        g.set(x, y, z, col, y <= 1 ? 'stone' : 'ashlar');
      }
    }
  }

  // 2. Lower brick-and-timber wainscoting under counter shutter (y = 7..16, x = 2..61, z = 0..11)
  for (let y = 7; y <= 16; y++) {
    for (let z = 0; z <= 11; z++) {
      for (let x = 2; x <= 61; x++) {
        const isPier = x <= 9 || x >= 54;
        const isRear = z === 0;
        if (isPier || isRear) {
          const isOuter = x === 2 || x === 61;
          g.set(x, y, z, isOuter ? ashlarSide(x, y, z) : ashlarFront(x, y, z), 'ashlar');
        } else {
          // Workshop brick dado with vertical timber framing battens
          const isBatten = z === 11 && (x % 7 === 0 || y === 16 || y === 7);
          const col = isBatten ? TIMBER_DARK : (z === 11 ? brickXY(x, y, z) : BRICK_DARK);
          g.set(x, y, z, col, isBatten ? 'timber' : 'brick');
        }
      }
    }
  }

  // 3. Rear wall, side ashlar piers & recessed interior workshop bay (y = 17..42)
  for (let y = 17; y <= 42; y++) {
    for (let z = 0; z <= 2; z++) {
      for (let x = 2; x <= 61; x++) {
        const isRear = z === 0;
        const col = isRear
          ? ashlarFront(x, y, z)
          : (y <= 22 ? TIMBER_DARK : plasterXY(x, y, z));
        g.set(x, y, z, col, isRear ? 'ashlar' : (y <= 22 ? 'timber' : 'plaster'));
      }
    }
  }
  // Side ashlar piers with brick accents (x = 2..9 and x = 54..61)
  for (let y = 17; y <= 42; y++) {
    const course = Math.floor(y / 4);
    const quoinWide = (course & 1) === 0;
    for (let z = 0; z <= 12; z++) {
      for (const xStart of [2, 54]) {
        for (let dx = 0; dx < 8; dx++) {
          const x = xStart + dx;
          const isOuter = x === 2 || x === 61;
          const isQuoin = z === 12 && (quoinWide
            ? (xStart === 2 ? dx <= 3 : dx >= 4)
            : (xStart === 2 ? dx <= 2 : dx >= 5));
          g.set(x, y, z, isQuoin ? STONE_LIGHT : (isOuter ? ashlarSide(x, y, z) : ashlarFront(x, y, z)), 'ashlar');
          if (isQuoin) g.set(x, y, 13, (y % 4 === 0) ? STONE_MID : STONE_LIGHT, 'ashlar');
        }
      }
    }
  }

  // Heavy oak jamb posts & upper lintel beam
  g.box(10, 17, 7, 11, 41, 13, TIMBER_DARK, 'timber');
  g.box(52, 17, 7, 53, 41, 13, TIMBER_DARK, 'timber');
  g.box(8, 40, 8, 55, 42, 14, timberH, 'timber');

  // Recessed interior workbench (z = 3..9, y = 17..19) + tool pegboard & mounted tools
  g.box(11, 17, 3, 52, 18, 9, timberDeck, 'timber');
  // Interior wooden bench legs visible at floor line inside opening
  g.box(12, 17, 3, 14, 17, 8, TIMBER_DARK, 'timber');
  g.box(49, 17, 3, 51, 17, 8, TIMBER_DARK, 'timber');
  // Interior dark wood tool rack mounted solidly on rear wall (z = 3, y = 24..34)
  g.box(16, 25, 3, 47, 32, 3, TIMBER_MID, 'timber');
  g.box(16, 24, 3, 47, 24, 3, TIMBER_DARK, 'timber');
  g.box(16, 33, 3, 47, 33, 3, TIMBER_DARK, 'timber');
  // Hanging iron tools (hammer, saw, tongs, square) flush on pegboard at z = 4
  g.box(20, 26, 4, 20, 31, 4, TIMBER_LIGHT, 'timber');
  g.box(18, 30, 4, 22, 31, 4, IRON_EDGE, 'iron');
  g.box(26, 27, 4, 31, 29, 4, IRON_EDGE, 'iron');
  g.box(25, 27, 4, 25, 30, 4, TIMBER_LIGHT, 'timber');
  g.box(36, 26, 4, 36, 31, 4, IRON_DARK, 'forged_metal');
  g.box(38, 26, 4, 38, 31, 4, IRON_DARK, 'forged_metal');
  g.set(37, 29, 4, BRASS_MID, 'brass');
  g.box(43, 26, 4, 43, 31, 4, BRASS_MID, 'brass');
  g.box(43, 26, 4, 46, 26, 4, BRASS_MID, 'brass');

  // Small interior dry work props on workbench (y = 19, z = 4..8)
  g.box(15, 19, 5, 19, 21, 7, TIMBER_LIGHT, 'timber');
  g.box(23, 19, 4, 25, 20, 6, BRASS_MID, 'brass');
  g.box(42, 19, 5, 48, 21, 8, BRICK_LIGHT, 'terracotta');

  // Interior warm workshop lantern hung from ceiling beam
  g.box(31, 35, 6, 32, 39, 6, IRON_DARK, 'forged_metal');
  g.box(30, 34, 5, 33, 34, 8, IRON_DARK, 'forged_metal');
  g.box(30, 31, 5, 33, 33, 8, LANTERN_GLOW, 'emissive_glass');
  g.box(30, 30, 5, 33, 30, 8, IRON_DARK, 'forged_metal');

  // 4. Transparent upper workshop glass panes (y = 29..39, x = 12..51, z = 10)
  // Divided by crisp oak transom and vertical mullions so workbench & tools show through
  g.box(12, 29, 10, 51, 39, 10, GLASS_TINT, 'glass');
  g.box(12, 28, 10, 51, 29, 11, TIMBER_DARK, 'timber');
  g.box(12, 34, 11, 51, 34, 11, TIMBER_DARK, 'timber');
  for (const mx of [12, 21, 31, 32, 42, 51]) {
    g.box(mx, 29, 11, mx, 39, 11, TIMBER_DARK, 'timber');
  }

  // 5. Hinged drop-down timber counter shutter (y = 17..18, z = 11..23, x = 11..52)
  for (let z = 11; z <= 23; z++) {
    for (let x = 11; x <= 52; x++) {
      const isEdge = z === 23 || x === 11 || x === 52;
      const col = isEdge ? TIMBER_DARK : timberDeck(x, 18, z);
      g.set(x, 17, z, (x % 9 === 0 || z === 17) ? TIMBER_DARK : SHUTTER_WOOD, 'timber');
      g.set(x, 18, z, col, 'timber');
    }
  }
  // Underside reinforcement battens across shutter
  for (const bx of [15, 31, 32, 48]) {
    g.box(bx, 16, 12, bx, 16, 22, TIMBER_DARK, 'timber');
  }
  // Forged-iron strap hinges joining shutter to wall sill
  drawStrapHinge(g, 16, 19, 11, 14);
  drawStrapHinge(g, 47, 19, 11, 14);
  // Diagonal oak brace legs supporting drop-down shutter from lower masonry wall
  for (const lx of [14, 49]) {
    strand(g, [[lx, 7, 11], [lx, 16, 21]], TIMBER_DARK, 0, 'timber');
    strand(g, [[lx + 1, 7, 11], [lx + 1, 16, 21]], TIMBER_MID, 0, 'timber');
    g.box(lx, 7, 11, lx + 1, 8, 12, IRON_DARK, 'forged_metal');
    g.box(lx, 15, 20, lx + 1, 16, 21, IRON_DARK, 'forged_metal');
  }
  // Small artisan props resting solidly on drop-down counter (y = 19)
  g.box(19, 19, 16, 22, 19, 18, TIMBER_LIGHT, 'timber');
  g.box(21, 19, 19, 21, 19, 21, TIMBER_DARK, 'timber'); // mallet handle
  g.box(40, 19, 15, 44, 21, 19, TIMBER_MID, 'timber'); // small tool crate
  g.box(41, 20, 16, 43, 21, 18, IRON_EDGE, 'iron');

  // 6. Prop-up upper wooden awning flap (hinged at y = 41, z = 13 -> front y = 33, z = 30)
  for (let z = 13; z <= 30; z++) {
    const t = (z - 13) / 17;
    const flapY = Math.round(41 - t * 8);
    for (let x = 10; x <= 53; x++) {
      const isTrim = z === 30 || x === 10 || x === 53;
      const plankSeam = (x % 4 === 0);
      const col = isTrim ? SHUTTER_TRIM : (plankSeam ? TIMBER_DARK : SHUTTER_WOOD);
      g.set(x, flapY, z, col, 'timber');
      // Underside thickness layer for watertight connectivity
      g.set(x, flapY - 1, z, (x % 9 === 0) ? TIMBER_DARK : TIMBER_MID, 'timber');
    }
  }
  // Underside cross batten near front edge of awning
  g.box(10, 32, 27, 53, 32, 28, TIMBER_DARK, 'timber');

  // 3 forged-iron strap hinges along top lintel-to-awning seam
  for (const hx of [14, 31, 32, 49]) {
    g.box(hx, 40, 13, hx, 42, 15, IRON_DARK, 'forged_metal');
    g.set(hx, 41, 16, IRON_EDGE, 'iron');
    g.set(hx, 41, 14, BRASS_LIGHT, 'brass');
  }

  // Two diagonal oak prop struts solidly connecting counter corners up to awning underside
  for (const sx of [12, 51]) {
    strand(g, [[sx, 19, 21], [sx, 32, 28]], TIMBER_MID, 0, 'timber');
    strand(g, [[sx, 19, 20], [sx, 32, 27]], TIMBER_DARK, 0, 'timber');
    // Iron pin collar sockets at both strut ends
    g.box(sx, 19, 20, sx, 20, 22, IRON_DARK, 'forged_metal');
    g.box(sx, 31, 27, sx, 33, 29, IRON_DARK, 'forged_metal');
  }

  // Two forged-iron check chains from upper wall eye-bolts down to front awning corners
  for (const cx of [15, 48]) {
    g.box(cx, 44, 12, cx, 45, 13, IRON_DARK, 'forged_metal');
    g.set(cx, 44, 14, BRASS_MID, 'brass');
    strand(g, [[cx, 44, 14], [cx, 39, 20], [cx, 34, 28]], IRON_EDGE, 0, 'forged_metal');
    g.box(cx, 34, 27, cx, 34, 29, IRON_DARK, 'forged_metal');
  }

  // 7. Upper half-timber attic frieze (y = 43..57, z = 0..12)
  for (let y = 43; y <= 57; y++) {
    for (let z = 0; z <= 11; z++) {
      for (let x = 2; x <= 61; x++) {
        const isRear = z === 0;
        const isSide = x === 2 || x === 61;
        const isFront = z === 11;
        const isBeam = y === 43 || y === 57 || x <= 4 || x >= 59 || x === 21 || x === 42;
        const col = isRear
          ? ashlarFront(x, y, z)
          : (isSide ? ashlarSide(x, y, z) : (isFront && isBeam ? TIMBER_DARK : plasterXY(x, y, z)));
        const mat = isRear || isSide ? 'ashlar' : (isFront && isBeam ? 'timber' : 'plaster');
        g.set(x, y, z, col, mat);
      }
    }
  }
  // Proud half-timber framing & diagonal St. Andrew braces
  for (const sx of [2, 3, 21, 22, 41, 42, 60, 61]) {
    g.box(sx, 43, 12, sx, 57, 12, TIMBER_DARK, 'timber');
  }
  g.box(2, 43, 12, 61, 43, 12, TIMBER_DARK, 'timber');
  g.box(2, 57, 12, 61, 57, 12, TIMBER_DARK, 'timber');
  strand(g, [[4, 44, 12], [20, 56, 12]], TIMBER_DARK, 0, 'timber');
  strand(g, [[59, 44, 12], [43, 56, 12]], TIMBER_DARK, 0, 'timber');

  // Compact wrought-iron projecting guild/workshop sign on right pier (x = 57, y = 45..52, z = 12..21)
  g.box(56, 48, 12, 58, 52, 13, IRON_DARK, 'forged_metal');
  g.box(57, 51, 13, 57, 51, 21, IRON_DARK, 'forged_metal');
  strand(g, [[57, 48, 13], [57, 51, 18]], IRON_EDGE, 0, 'forged_metal');
  // Connected hanging rings + oak/brass gear sign plaque
  g.set(57, 50, 16, IRON_EDGE, 'iron');
  g.set(57, 50, 19, IRON_EDGE, 'iron');
  g.box(57, 45, 15, 57, 49, 20, TIMBER_DARK, 'timber');
  g.box(56, 46, 16, 58, 48, 19, BRASS_MID, 'brass');
  g.set(56, 47, 17, BRASS_LIGHT, 'brass');
  g.set(58, 47, 17, BRASS_LIGHT, 'brass');

  // 8. Dark slate pent-roof cornice cap (y = 58..64, z = 0..17)
  for (let y = 58; y <= 63; y++) {
    for (let z = 0; z <= 9; z++) {
      for (let x = 2; x <= 61; x++) {
        g.set(x, y, z, (x === 2 || x === 61) ? ashlarSide(x, y, z) : ashlarFront(x, y, z), 'ashlar');
      }
    }
  }
  for (let z = 9; z <= 17; z++) {
    const t = (z - 9) / 8;
    const ry = Math.round(63 - t * 5);
    g.box(1, ry - 1, z, 62, ry - 1, z, TIMBER_DARK, 'timber');
    for (let x = 1; x <= 62; x++) {
      const col = (z % 2 === 0) ? SLATE_DARK : ((x % 4 === 0) ? SLATE_LIGHT : SLATE_MID);
      g.set(x, ry, z, col, 'slate');
    }
  }
  // Stone coping cap across top rear parapet
  g.box(1, 64, 0, 62, 64, 9, (x) => (x % 9 === 0 ? MORTAR : STONE_LIGHT), 'ashlar');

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
