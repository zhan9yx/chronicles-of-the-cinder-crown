import { VoxelCraftGrid } from '../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'mc_rk_wainscot_plaster_wall_bay';
export const category = 'building';
export const voxelSizeMeters = 0.03125;

export const roomKit = Object.freeze({
  kind: 'wall',
  sizeM: Object.freeze([3.0, 3.2, 0.375]),
  mountPlane: 'xy',
  finishes: Object.freeze({
    wall: 'plaster',
    wainscot: 'timber',
    trim: 'timber',
    base: 'ashlar',
    accent: 'brass',
  }),
  snapGridM: 0.0625,
  clearanceM: Object.freeze([3.0, 3.2, 0.5]),
});

export const spec = Object.freeze({
  id: entryId,
  name: 'Wainscot Plaster Wall Bay',
  category,
  voxelSizeMeters,
  roomKit,
});

function buildGrid() {
  const SX = 100;
  const SY = 106;
  const SZ = 16;
  const g = new VoxelCraftGrid(SX, SY, SZ, {
    voxelSizeMeters,
    materialKeys: ['plaster', 'timber', 'ashlar', 'brass'],
  });

  const x0 = 2;
  const x1 = 97;
  const y0 = 0;
  const y1 = 102;
  const zBack = 2;
  const zCoreFront = 9;

  const plasterXY = paint('plaster', 0xdccfb8, { plane: 'xy', variance: 0.055 });
  const plasterZY = paint('plaster', 0xcec0a9, { plane: 'zy', variance: 0.05 });
  const wainscotXY = paint('timber', 0x624026, { plane: 'xy', plankW: 5, plankLen: 26 });
  const wainscotPanel = paint('timber', 0x734d30, { plane: 'xy', plankW: 4, plankLen: 20 });
  const timberTrimXY = paint('timber', 0x4c301c, { plane: 'xy', plankW: 4, plankLen: 24 });
  const timberTrimZY = paint('timber', 0x432a18, { plane: 'zy', plankW: 4, plankLen: 20 });
  const timberTrimXZ = paint('timber', 0x593a23, { plane: 'xz', plankW: 4, plankLen: 24 });
  const stoneBase = paint('ashlar', 0x82796c, { plane: 'xy', blockW: 12, courseH: 4 });
  const brassPaint = paint('metal', 0xbe964c, { variance: 0.05 });

  // Core wall slab grounded at y=0
  g.box(x0, y0, zBack, x1, 4, zCoreFront, stoneBase, 'ashlar');
  g.box(x0, 5, zBack, x1, 36, zCoreFront, wainscotXY, 'timber');
  g.box(x0, 37, zBack, x1, y1, zCoreFront, plasterXY, 'plaster');
  // Side return faces painted in ZY plane
  g.box(x0, 37, zBack, x0 + 1, y1, zCoreFront, plasterZY, 'plaster');
  g.box(x1 - 1, 37, zBack, x1, y1, zCoreFront, plasterZY, 'plaster');

  // Stepped baseboard moulding grounded at y=0
  g.box(x0, 0, zCoreFront, x1, 3, zCoreFront + 3, timberTrimXY, 'timber');
  g.box(x0, 4, zCoreFront, x1, 6, zCoreFront + 2, timberTrimXZ, 'timber');
  g.box(x0, 7, zCoreFront, x1, 8, zCoreFront + 1, timberTrimXZ, 'timber');

  // Mirror subtle rear baseboard so interior/exterior reverse looks finished
  g.box(x0, 0, zBack - 1, x1, 4, zBack, timberTrimXY, 'timber');
  g.box(x0, y1 - 3, zBack - 1, x1, y1, zBack, timberTrimXY, 'timber');

  // Carved recessed-panel lower wainscot (4 bays across 96 voxels)
  const bayWidth = 21;
  const bayStart = x0 + 6;
  g.box(x0, 9, zCoreFront, x1, 33, zCoreFront + 1, wainscotXY, 'timber');
  for (let b = 0; b < 4; b++) {
    const bx0 = bayStart + b * bayWidth;
    const bx1 = bx0 + 16;
    // Outer raised frame around recessed panel
    g.box(bx0, 11, zCoreFront + 2, bx1, 12, zCoreFront + 2, timberTrimXZ, 'timber');
    g.box(bx0, 30, zCoreFront + 2, bx1, 31, zCoreFront + 2, timberTrimXZ, 'timber');
    g.box(bx0, 11, zCoreFront + 2, bx0 + 1, 31, zCoreFront + 2, timberTrimZY, 'timber');
    g.box(bx1 - 1, 11, zCoreFront + 2, bx1, 31, zCoreFront + 2, timberTrimZY, 'timber');
    // Raised bevelled center boss panel with vertical carved linenfold flutes
    g.box(bx0 + 3, 14, zCoreFront + 1, bx1 - 3, 28, zCoreFront + 1, wainscotPanel, 'timber');
    for (let fx = bx0 + 4; fx <= bx1 - 4; fx += 2) {
      g.box(fx, 15, zCoreFront + 2, fx, 27, zCoreFront + 2, wainscotPanel, 'timber');
    }
    // Carved inner diamond corner pips
    g.set(bx0 + 2, 13, zCoreFront + 2, timberTrimXY(bx0 + 2, 13, zCoreFront + 2), 'timber');
    g.set(bx1 - 2, 13, zCoreFront + 2, timberTrimXY(bx1 - 2, 13, zCoreFront + 2), 'timber');
    g.set(bx0 + 2, 29, zCoreFront + 2, timberTrimXY(bx0 + 2, 29, zCoreFront + 2), 'timber');
    g.set(bx1 - 2, 29, zCoreFront + 2, timberTrimXY(bx1 - 2, 29, zCoreFront + 2), 'timber');
    // Small brass decorative stud at panel center
    const pmx = Math.floor((bx0 + bx1) / 2);
    g.box(pmx - 1, 20, zCoreFront + 2, pmx + 1, 22, zCoreFront + 2, brassPaint, 'brass');
    g.set(pmx, 21, zCoreFront + 3, brassPaint(pmx, 21, zCoreFront + 3), 'brass');
  }

  // Molded chair rail dividing wainscot from plaster upper wall
  g.box(x0, 34, zCoreFront, x1, 34, zCoreFront + 2, timberTrimXZ, 'timber');
  g.box(x0, 35, zCoreFront, x1, 37, zCoreFront + 3, timberTrimXY, 'timber');
  g.box(x0, 38, zCoreFront, x1, 38, zCoreFront + 2, timberTrimXZ, 'timber');
  // Carved bead course along lower chair rail
  for (let rx = x0 + 3; rx <= x1 - 3; rx += 3) {
    g.set(rx, 36, zCoreFront + 4, brassPaint(rx, 36, zCoreFront + 4), 'brass');
  }

  // Vertical timber pilaster edges framing the wall bay with fluted grooves
  for (const [px0, px1] of [[x0, x0 + 4], [x1 - 4, x1]]) {
    g.box(px0, 0, zCoreFront, px1, y1, zCoreFront + 2, timberTrimXY, 'timber');
    for (let px = px0 + 1; px <= px1 - 1; px += 2) {
      g.box(px, 39, zCoreFront + 3, px, y1 - 10, zCoreFront + 3, wainscotXY, 'timber');
    }
    // Pilaster base collar
    g.box(px0, 0, zCoreFront, px1, 7, zCoreFront + 3, timberTrimXZ, 'timber');
    // Pilaster capital
    g.box(px0, y1 - 9, zCoreFront, px1, y1 - 6, zCoreFront + 3, timberTrimXZ, 'timber');
  }

  // Subtle decorative upper half-timbered plaster dividing stiles & arch brace frieze
  const midX = Math.floor((x0 + x1) / 2);
  g.box(midX - 2, 39, zCoreFront + 1, midX + 2, y1 - 7, zCoreFront + 1, timberTrimXY, 'timber');
  for (let my = 42; my <= y1 - 10; my += 6) {
    g.set(midX, my, zCoreFront + 2, brassPaint(midX, my, zCoreFront + 2), 'brass');
  }
  // Recessed plaster arch accents inside the upper left and right panels
  for (const pcx of [Math.floor((x0 + midX) / 2), Math.floor((midX + x1) / 2)]) {
    g.box(pcx - 14, 84, zCoreFront + 1, pcx + 14, 85, zCoreFront + 1, timberTrimXY, 'timber');
    g.box(pcx - 14, 44, zCoreFront + 1, pcx + 14, 45, zCoreFront + 1, timberTrimXY, 'timber');
    for (const s of [-1, 1]) {
      g.box(pcx + s * 14, 45, zCoreFront + 1, pcx + s * 14, 84, zCoreFront + 1, timberTrimZY, 'timber');
      // Corner diagonal timber knee braces
      for (let d = 0; d < 8; d++) {
        g.set(pcx + s * (13 - d), 83 - d, zCoreFront + 1, timberTrimXY(pcx + s * (13 - d), 83 - d, zCoreFront + 1), 'timber');
        g.set(pcx + s * (13 - d), 46 + d, zCoreFront + 1, timberTrimXY(pcx + s * (13 - d), 46 + d, zCoreFront + 1), 'timber');
      }
    }
    // Fine inner molding picture frame
    g.box(pcx - 10, 80, zCoreFront + 1, pcx + 10, 80, zCoreFront + 1, wainscotPanel, 'timber');
    g.box(pcx - 10, 49, zCoreFront + 1, pcx + 10, 49, zCoreFront + 1, wainscotPanel, 'timber');
    for (const s of [-1, 1]) {
      g.box(pcx + s * 10, 49, zCoreFront + 1, pcx + s * 10, 80, zCoreFront + 1, wainscotPanel, 'timber');
    }
    // Brass rosette in center of upper timber rail
    g.box(pcx - 1, 84, zCoreFront + 2, pcx + 1, 85, zCoreFront + 2, brassPaint, 'brass');
  }

  // Stepped top cornice rail
  g.box(x0, y1 - 7, zCoreFront, x1, y1 - 5, zCoreFront + 2, timberTrimXY, 'timber');
  g.box(x0, y1 - 4, zCoreFront, x1, y1 - 2, zCoreFront + 3, timberTrimXZ, 'timber');
  g.box(x0, y1 - 1, zCoreFront, x1, y1, zCoreFront + 4, timberTrimXZ, 'timber');
  // Dentil blocks tucked beneath top lip
  for (let dx = x0 + 3; dx <= x1 - 3; dx += 3) {
    g.box(dx, y1 - 3, zCoreFront + 3, dx + 1, y1 - 2, zCoreFront + 3, wainscotPanel, 'timber');
  }

  g.pruneFloatingVoxels();
  return g;
}

export function build(idOrOpts, maybeOpts) {
  const opts = (idOrOpts && typeof idOrOpts === 'object') ? idOrOpts : (maybeOpts || {});
  const g = buildGrid();
  return finish(entryId, g, opts, { roomKit, spec });
}

export function buildVisual(idOrOpts, maybeOpts) {
  return build(idOrOpts, maybeOpts);
}

export default {
  id: entryId,
  entryId,
  name: spec.name,
  category,
  voxelSizeMeters,
  roomKit,
  spec,
  build,
  buildVisual,
};
