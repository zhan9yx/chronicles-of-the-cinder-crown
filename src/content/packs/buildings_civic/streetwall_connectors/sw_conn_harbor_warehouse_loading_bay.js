import { grid, paint, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'sw_conn_harbor_warehouse_loading_bay';
const SUB_GROUP = 'harbor_wall';
const VOXEL_SIZE = 0.0625;

// 76 x 96 x 56 voxels -> 4.75m x 6.00m x 3.50m
const W = 76;
const H = 96;
const D = 56;

const MATS = ['stone', 'ashlar', 'timber', 'iron', 'brass', 'glass', 'emissive_rune', 'tile', 'fabric', 'foliage'];

// Harbor weathered basalt, limestone masonry, heavy oak timber, iron & hemp rope palette
const BASALT_DARK = 0x2a2f36;
const BASALT_MID = 0x3b414a;
const BASALT_LIGHT = 0x4c535d;
const SALT_STAIN = 0x7b8486;
const WALL_MID = 0x787369;
const WALL_LIGHT = 0x8b8579;
const WALL_DARK = 0x5c5850;
const VOUSSOIR_A = 0x999284;
const VOUSSOIR_B = 0x6f6a60;
const COBBLE_A = 0x545960;
const COBBLE_B = 0x676b6f;
const OAK_DARK = 0x3d2a1d;
const OAK_MID = 0x543a27;
const OAK_LIGHT = 0x6b4c33;
const CRATE_WOOD = 0x8c6742;
const CRATE_DARK = 0x5c4026;
const IRON_DARK = 0x20242a;
const IRON_MID = 0x38404a;
const BRASS_MID = 0xb58d46;
const BRASS_DARK = 0x7a5c28;
const ROPE_HEMP = 0xb89c68;
const ROPE_DARK = 0x8a7247;
const SLATE_DARK = 0x2f3842;
const SLATE_MID = 0x404b57;
const GLASS_AMBER = 0xdcb46b;
const GLOW_WARM = 0xffcf6e;
const MOSS_DARK = 0x2f4d28;
const MOSS_MID = 0x446638;

const basaltPaint = paint('ashlar', BASALT_MID, { blockW: 12, courseH: 5, blockD: 12, variance: 0.065, mortar: true });
const wallXY = paint('ashlar', WALL_MID, { plane: 'xy', blockW: 12, courseH: 6, variance: 0.06, mortar: true });
const wallZY = paint('ashlar', WALL_MID, { plane: 'zy', blockW: 12, courseH: 6, variance: 0.06, mortar: true });
const cobblePaint = paint('ashlar', COBBLE_A, { plane: 'xz', blockW: 5, blockD: 5, variance: 0.07, mortar: true });
const oakBeamPaint = paint('timber', OAK_MID, { plankW: 4, plankLen: 22, variance: 0.06, mortar: true });
const cratePaint = paint('timber', CRATE_WOOD, { plankW: 3, plankLen: 12, variance: 0.055, mortar: true });
const slatePaint = paint('tile', SLATE_MID, { courseH: 4, blockW: 6, variance: 0.06, mortar: true });

function setCleanGrid() {
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATS];
  g._matIndexByKey = new Map(g.materialKeys.map((k, i) => [k, i + 1]));
  return g;
}

function inCargoArch(x, y) {
  // Wide walkable opening: x = 16..59 (44 voxels = 2.75m >= 2.2m)
  // Rectangular section up to y = 29, semicircular arch crown at y = 50 -> clear height 48 voxels = 3.00m >= 2.6m
  if (x < 16 || x > 59) return false;
  if (y < 2) return false;
  if (y <= 29) return true;
  const dx = x - 37.5;
  const dy = y - 29;
  return (dx * dx) / (21.5 * 21.5) + (dy * dy) / (21 * 21) <= 1.0;
}

function drawCrate(g, x0, y0, z0, x1, y1, z1) {
  for (let y = y0; y <= y1; y++) {
    for (let z = z0; z <= z1; z++) {
      for (let x = x0; x <= x1; x++) {
        const edgeX = x === x0 || x === x1;
        const edgeY = y === y0 || y === y1;
        const edgeZ = z === z0 || z === z1;
        const frameCount = (edgeX ? 1 : 0) + (edgeY ? 1 : 0) + (edgeZ ? 1 : 0);
        if (frameCount >= 2) {
          g.set(x, y, z, frameCount === 3 ? IRON_DARK : CRATE_DARK, frameCount === 3 ? 'iron' : 'timber');
        } else {
          // Subtle diagonal plank brace on exterior faces
          const diag = (edgeZ && Math.abs((x - x0) - (y - y0)) <= 1)
            || (edgeX && Math.abs((z - z0) - (y - y0)) <= 1);
          g.set(x, y, z, diag ? CRATE_DARK : cratePaint(x, y, z), 'timber');
        }
      }
    }
  }
}

function drawSwungDoor(g, x0, x1, zFace) {
  // Open iron-strapped oak warehouse door folded flat against front jamb wall
  for (let y = 2; y <= 34; y++) {
    for (let x = x0; x <= x1; x++) {
      const isStrap = y === 7 || y === 19 || y === 30;
      const isEdge = x === x0 || x === x1 || y === 2 || y === 34;
      const col = isStrap ? IRON_DARK : (isEdge ? OAK_DARK : oakBeamPaint(x, y, zFace));
      g.set(x, y, zFace, col, isStrap ? 'iron' : 'timber');
      if (isStrap && (x === x0 + 1 || x === x1 - 1)) {
        g.set(x, y, zFace + 1, IRON_MID, 'iron');
      }
    }
  }
}

function drawHarborLantern(g, px, py, zWall) {
  // Iron wall bracket bolted into pier face
  strand(g, [[px, py + 4, zWall], [px, py + 4, zWall + 5]], IRON_DARK, 0, 'iron');
  strand(g, [[px, py, zWall], [px, py + 3, zWall + 4]], IRON_DARK, 0, 'iron');
  // Hanging hook down to lantern hood
  strand(g, [[px, py + 4, zWall + 5], [px, py + 2, zWall + 5]], IRON_MID, 0, 'iron');
  g.box(px - 1, py + 1, zWall + 4, px + 1, py + 1, zWall + 6, IRON_DARK, 'iron');
  for (let y = py - 2; y <= py; y++) {
    for (let dz = -1; dz <= 1; dz++) {
      for (let dx = -1; dx <= 1; dx++) {
        if (dx === 0 && dz === 0) {
          g.set(px, y, zWall + 5, GLOW_WARM, 'emissive_rune');
        } else if (Math.abs(dx) === 1 && Math.abs(dz) === 1) {
          g.set(px + dx, y, zWall + 5 + dz, IRON_DARK, 'iron');
        } else {
          g.set(px + dx, y, zWall + 5 + dz, GLASS_AMBER, 'glass');
        }
      }
    }
  }
  g.box(px - 1, py - 3, zWall + 4, px + 1, py - 3, zWall + 6, IRON_DARK, 'iron');
}

export function build(opts = {}) {
  const g = setCleanGrid();

  // 1. Grounded cobblestone quay apron & warehouse floor (y = 0..1 across full footprint)
  for (let y = 0; y <= 1; y++) {
    for (let z = 0; z < D; z++) {
      for (let x = 0; x < W; x++) {
        const isEdgeFront = z === D - 1;
        const col = isEdgeFront ? BASALT_DARK : (y === 0 ? BASALT_DARK : ((((x * 13 + z * 7) % 11) === 0) ? COBBLE_B : cobblePaint(x, y, z)));
        g.set(x, y, z, col, y === 0 ? 'stone' : 'ashlar');
      }
    }
  }

  // 2. Main weathered harbor masonry warehouse bay (z = 10..33, y = 2..88)
  for (let y = 2; y <= 88; y++) {
    for (let z = 10; z <= 33; z++) {
      for (let x = 0; x < W; x++) {
        // Carve wide walkable cargo arch
        if (inCargoArch(x, y)) continue;

        // Carve deeply recessed upper loading loft hatch (y = 58..78, x = 29..46)
        const inLoftDoor = y >= 58 && y <= 78 && x >= 29 && x <= 46 && z >= 28;
        if (inLoftDoor) {
          if (z === 28 || z === 29) {
            const isGap = x === 37 || x === 38;
            const isStrap = y === 62 || y === 74;
            const col = isGap ? OAK_DARK : (isStrap ? IRON_DARK : oakBeamPaint(x, y, z));
            g.set(x, y, z, col, isStrap ? 'iron' : 'timber');
          }
          continue;
        }

        const frontFace = z === 33;
        const backFace = z === 10;
        const sideFace = x === 0 || x === W - 1;
        let col;
        let mat = 'ashlar';

        if (y <= 15) {
          // Salt-stained harbor basalt plinth
          col = basaltPaint(x, y, z);
          mat = 'stone';
          const saltBand = (y >= 4 && y <= 10) && ((x * 5 + z * 3 + y * 2) % 13 === 0);
          const lowDamp = y <= 5 && ((x + z) % 3 === 0);
          if (lowDamp) col = BASALT_DARK;
          else if (saltBand && (frontFace || backFace || sideFace)) col = SALT_STAIN;
        } else {
          col = (frontFace || backFace) ? wallXY(x, y, z) : (sideFace ? wallZY(x, y, z) : WALL_DARK);
          // Alternating stone corner quoins limited to corner returns
          if ((x <= 5 || x >= W - 6) && (frontFace || backFace || (sideFace && (z <= 13 || z >= 30)))) {
            const course = Math.floor(y / 6);
            if ((course & 1) === 0 && (x <= 5 || x >= W - 6)) {
              col = VOUSSOIR_A;
            } else if (x <= 3 || x >= W - 4) {
              col = (course & 1) === 0 ? VOUSSOIR_A : BASALT_LIGHT;
            }
          }
        }

        g.set(x, y, z, col, mat);
      }
    }
  }

  // Proud dressed stone voussoir arch ring & brass-bolted keystone on +Z and -Z
  for (let y = 29; y <= 54; y++) {
    for (let x = 12; x <= 63; x++) {
      const dx = x - 37.5;
      const dy = y - 29;
      const rNorm = Math.hypot(dx / 21.5, dy / 21.0);
      if (rNorm >= 0.99 && rNorm <= 1.22) {
        const angle = Math.atan2(dy, dx);
        const seg = Math.floor((angle / Math.PI) * 15);
        const isKeystone = Math.abs(dx) <= 2.2 && dy >= 18;
        const col = isKeystone ? VOUSSOIR_A : ((seg & 1) ? VOUSSOIR_A : VOUSSOIR_B);
        const zOut = isKeystone ? 35 : 34;
        g.box(x, y, 33, x, y, zOut, col, 'ashlar');
        g.box(x, y, 9, x, y, 10, col, 'ashlar');
      }
    }
  }
  // Iron/brass bolt boss on the keystone
  g.box(37, 51, 36, 38, 52, 36, BRASS_MID, 'brass');
  g.set(37, 51, 35, IRON_DARK, 'iron');

  // Heavy oak framing pilasters & horizontal timber stringcourse beam (y = 54..57)
  for (const [px0, px1] of [[2, 5], [70, 73]]) {
    g.box(px0, 16, 33, px1, 86, 34, oakBeamPaint, 'timber');
    g.box(px0, 16, 9, px1, 86, 10, oakBeamPaint, 'timber');
  }
  g.box(1, 54, 33, 74, 57, 35, oakBeamPaint, 'timber');
  g.box(1, 54, 8, 74, 57, 10, oakBeamPaint, 'timber');
  // Wrought-iron star anchor tie plates bolted onto stringcourse
  for (const ax of [12, 24, 51, 63]) {
    g.box(ax, 54, 36, ax + 1, 57, 36, IRON_DARK, 'iron');
    g.box(ax - 1, 55, 36, ax + 2, 56, 36, IRON_MID, 'iron');
  }

  // Upper loading loft heavy timber sill, jambs, lintel & corbel brackets
  g.box(26, 56, 33, 49, 58, 36, oakBeamPaint, 'timber');
  g.box(26, 58, 33, 28, 79, 35, oakBeamPaint, 'timber');
  g.box(47, 58, 33, 49, 79, 35, oakBeamPaint, 'timber');
  g.box(25, 79, 33, 50, 82, 36, oakBeamPaint, 'timber');
  // Corbel knee supports below loft sill
  for (const bx of [28, 46]) {
    g.box(bx, 53, 34, bx + 1, 55, 35, OAK_DARK, 'timber');
  }

  // Swung-back open warehouse cargo doors mounted flush on front masonry piers
  drawSwungDoor(g, 5, 14, 34);
  drawSwungDoor(g, 61, 70, 34);

  // Stone wheel-guard bollards anchored at cargo arch jamb bases (y = 2..11)
  for (const bx of [15, 60]) {
    g.box(bx - 1, 2, 34, bx + 1, 9, 37, basaltPaint, 'stone');
    g.box(bx, 10, 35, bx, 11, 36, BASALT_LIGHT, 'stone');
    g.set(bx, 2, 38, BASALT_DARK, 'stone');
  }

  // Subtle harbor moss tucked into damp basalt plinth seams
  for (const [mx, my, mz] of [[7, 2, 34], [8, 2, 34], [67, 2, 34], [68, 2, 34], [2, 3, 34], [73, 3, 34]]) {
    g.set(mx, my, mz, ((mx + my) & 1) ? MOSS_DARK : MOSS_MID, 'foliage');
  }

  // 3. Projecting Heavy Timber Hoist Gantry Beam, Iron Pulley Block & Taut Rope
  // Main oak gantry beam cantilevered from loft lintel (x = 35..40, y = 80..85, z = 12..50)
  g.box(35, 80, 12, 40, 84, 50, oakBeamPaint, 'timber');
  // Diagonal heavy timber knee brace solidly linking front wall (y=68, z=33) to beam underside (y=80, z=45)
  strand(g, [[37, 68, 33], [37, 79, 45]], OAK_DARK, 1, 'timber');
  strand(g, [[38, 68, 33], [38, 79, 45]], OAK_MID, 1, 'timber');
  // Iron reinforcement collar straps near beam tip
  g.box(34, 79, 46, 41, 85, 48, IRON_DARK, 'iron');
  g.box(34, 79, 49, 41, 85, 50, IRON_MID, 'iron');

  // Hanging iron pulley block bolted underneath beam tip (z = 47, y = 73..79)
  g.box(35, 74, 46, 35, 79, 48, IRON_DARK, 'iron');
  g.box(40, 74, 46, 40, 79, 48, IRON_DARK, 'iron');
  g.box(36, 73, 46, 39, 73, 48, IRON_DARK, 'iron');
  // Circular grooved sheave wheel + brass axle pin
  g.box(36, 75, 45, 39, 78, 49, IRON_MID, 'iron');
  g.box(34, 76, 47, 41, 77, 47, BRASS_MID, 'brass');
  g.set(34, 76, 47, BRASS_DARK, 'brass');

  // Taut hemp hoist rope running straight down continuously from pulley (y=75) to iron hook (y=18)
  for (let y = 18; y <= 75; y++) {
    const col = (y % 3 === 0) ? ROPE_DARK : ROPE_HEMP;
    g.set(37, y, 47, col, 'fabric');
    g.set(38, y, 47, col, 'fabric');
  }

  // Iron hoist hook & crisscrossed rope cargo sling (y = 14..18)
  g.box(36, 16, 46, 39, 18, 48, IRON_DARK, 'iron');
  g.set(37, 15, 47, BRASS_MID, 'brass');
  g.set(38, 15, 47, BRASS_MID, 'brass');

  // 4. Grounded wooden crate pallet on cobblestone apron (x = 31..44, z = 42..52, y = 2..14)
  // Pallet base runners solidly seated at y = 2
  g.box(31, 2, 42, 44, 2, 44, OAK_DARK, 'timber');
  g.box(31, 2, 46, 44, 2, 48, OAK_DARK, 'timber');
  g.box(31, 2, 50, 44, 2, 52, OAK_DARK, 'timber');
  g.box(31, 3, 42, 44, 3, 52, OAK_MID, 'timber');
  // Main stacked cargo crate (y = 4..12) + small top box (y = 13..15? Wait, sling ties to hook at y=15)
  drawCrate(g, 32, 4, 43, 43, 12, 51);
  // Rope sling wrapping tautly from hook (y=15, x=37..38, z=47) down to all 4 top corners of crate
  strand(g, [[37, 15, 47], [32, 12, 43]], ROPE_HEMP, 0, 'fabric');
  strand(g, [[38, 15, 47], [43, 12, 43]], ROPE_HEMP, 0, 'fabric');
  strand(g, [[37, 15, 47], [32, 12, 51]], ROPE_HEMP, 0, 'fabric');
  strand(g, [[38, 15, 47], [43, 12, 51]], ROPE_HEMP, 0, 'fabric');
  // Vertical sling straps gripping crate sides down to pallet
  strand(g, [[32, 12, 47], [32, 4, 47]], ROPE_DARK, 0, 'fabric');
  strand(g, [[43, 12, 47], [43, 4, 47]], ROPE_DARK, 0, 'fabric');
  strand(g, [[37, 12, 43], [37, 4, 43]], ROPE_DARK, 0, 'fabric');
  strand(g, [[37, 12, 51], [37, 4, 51]], ROPE_DARK, 0, 'fabric');

  // Secondary quay barrel beside right pier (x = 63..69, z = 40..46, y = 2..11)
  for (let y = 2; y <= 11; y++) {
    const isBand = y === 4 || y === 9;
    const r = (y === 2 || y === 11) ? 2.5 : 3.1;
    for (let dz = -3; dz <= 3; dz++) {
      for (let dx = -3; dx <= 3; dx++) {
        if (Math.hypot(dx, dz) <= r) {
          g.set(66 + dx, y, 43 + dz, isBand ? IRON_DARK : OAK_LIGHT, isBand ? 'iron' : 'timber');
        }
      }
    }
  }

  // Harbor wrought-iron lantern mounted on left masonry pier (facing +Z quay)
  drawHarborLantern(g, 11, 38, 34);

  // 5. Heavy slate-tile overhanging eave, timber rafters & coping cap (y = 85..95)
  // Projecting oak rafter tails
  for (let rx = 4; rx <= 72; rx += 8) {
    g.box(rx, 85, 34, rx + 2, 87, 38, OAK_DARK, 'timber');
    g.box(rx, 85, 6, rx + 2, 87, 10, OAK_DARK, 'timber');
  }
  // Sloped overhanging slate roof deck
  for (let step = 0; step < 6; step++) {
    const y = 88 + step;
    const z0 = Math.max(4, 5 + step * 2);
    const z1 = Math.min(41, 40 - step * 2);
    for (let z = z0; z <= z1; z++) {
      for (let x = 0; x < W; x++) {
        const isEdge = x === 0 || x === W - 1 || z === z0 || z === z1;
        g.set(x, y, z, isEdge ? SLATE_DARK : slatePaint(x, y, z), 'tile');
      }
    }
  }
  // Lead/iron ridge coping cap
  g.box(0, 94, 21, W - 1, 95, 24, IRON_MID, 'iron');

  g.pruneFloatingVoxels();
  return finish(entryId, g, opts, {
    dryShell: true,
    fluidContainers: [],
    fluidSources: [],
  });
}

export const entry = Object.freeze({
  id: entryId,
  name: 'Harbor Warehouse Loading Bay',
  nameZh: '港区仓库吊臂装卸临街跨',
  category: 'building',
  subGroup: SUB_GROUP,
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
  fluidContainers: Object.freeze([]),
  fluidSources: Object.freeze([]),
  build,
  buildVisual: (ctx = {}) => build(ctx),
});

export default entry;
