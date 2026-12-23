import { VoxelCraftGrid } from '../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'mc_rk_painted_timber_cornice_trim';
export const category = 'building';
export const voxelSizeMeters = 0.03125;

export const roomKit = Object.freeze({
  kind: 'wall',
  trimRole: 'cornice',
  sizeM: Object.freeze([3.0, 0.9, 0.75]),
  mountPlane: 'xy',
  finishes: Object.freeze({
    corbel: 'timber',
    frieze: 'glaze',
    boss: 'brass',
    roof: 'tile',
  }),
  snapGridM: 0.0625,
  clearanceM: Object.freeze([3.0, 0.9, 0.85]),
});

export const spec = Object.freeze({
  id: entryId,
  name: 'Painted Timber Cornice Trim',
  category,
  voxelSizeMeters,
  roomKit,
});

function buildGrid() {
  const SX = 100;
  const SY = 34;
  const SZ = 28;
  const g = new VoxelCraftGrid(SX, SY, SZ, {
    voxelSizeMeters,
    materialKeys: ['timber', 'glaze', 'brass', 'tile'],
  });

  const x0 = 2;
  const x1 = 97;
  const zBack = 2;
  const zWall = 8;

  const timberXY = paint('timber', 0x5c3c24, { plane: 'xy', plankW: 4, plankLen: 24 });
  const timberZY = paint('timber', 0x4f331e, { plane: 'zy', plankW: 4, plankLen: 18 });
  const timberXZ = paint('timber', 0x6b472b, { plane: 'xz', plankW: 4, plankLen: 24 });
  const darkTimber = paint('timber', 0x3f2817, { plane: 'xy', plankW: 4, plankLen: 20 });
  const brassPaint = paint('metal', 0xc79e4f, { variance: 0.05 });

  // Painted glazed frieze motif alternating cobalt blue, ochre gold, and terracotta
  const glazeFrieze = (x, y) => {
    const u = ((x - x0) % 12 + 12) % 12;
    const v = y - 14;
    if (v === 0 || v === 5) return 0x3d2818;
    const diamond = Math.abs(u - 5.5) + Math.abs(v - 2.5);
    if (diamond < 1.8) return 0xd4a448;
    if (diamond < 3.4) return 0x2c5678;
    if (u < 2 || u >= 10) return 0x994a36;
    return 0xc9b48d;
  };
  const glazeDentil = paint('glaze', 0x2d5878, { variance: 0.05 });
  const tilePaint = paint('tile', 0x944834, { plane: 'xz', blockW: 7, courseH: 4 });
  const tileRidge = paint('tile', 0xa8553d, { plane: 'xz', blockW: 7, courseH: 4 });

  // Rear structural mounting ledger board grounded at y=0
  g.box(x0, 0, zBack, x1, 20, zWall, darkTimber, 'timber');
  g.box(x0, 21, zBack, x1, 24, zWall + 2, timberXZ, 'timber');

  // Stepped lower architrave trim rail
  g.box(x0, 0, zWall, x1, 3, zWall + 3, timberXY, 'timber');
  g.box(x0, 4, zWall, x1, 6, zWall + 4, timberXZ, 'timber');

  // Carved scrolled timber corbel brackets (5 evenly spaced across bay)
  const corbelXs = [8, 29, 50, 71, 91];
  for (const cx of corbelXs) {
    // Back spine
    g.box(cx - 2, 1, zWall, cx + 2, 20, zWall + 5, timberZY, 'timber');
    // Lower scroll foot
    g.box(cx - 2, 2, zWall + 5, cx + 2, 6, zWall + 8, timberZY, 'timber');
    g.box(cx - 1, 1, zWall + 6, cx + 1, 3, zWall + 9, darkTimber, 'timber');
    // Curved concave waist
    g.box(cx - 2, 7, zWall + 4, cx + 2, 11, zWall + 7, timberZY, 'timber');
    // Upper projecting volute nose
    g.box(cx - 2, 12, zWall + 5, cx + 2, 17, zWall + 11, timberZY, 'timber');
    g.box(cx - 2, 15, zWall + 11, cx + 2, 20, zWall + 14, timberZY, 'timber');
    // Brass rosette pin on each corbel side cheek
    g.box(cx - 3, 14, zWall + 9, cx - 3, 16, zWall + 11, brassPaint, 'brass');
    g.box(cx + 3, 14, zWall + 9, cx + 3, 16, zWall + 11, brassPaint, 'brass');
    // Brass cap rivet on front nose
    g.box(cx - 1, 16, zWall + 15, cx + 1, 18, zWall + 15, brassPaint, 'brass');
  }

  // Painted glazed frieze band sitting between upper corbels
  g.box(x0, 14, zWall + 1, x1, 19, zWall + 4, glazeFrieze, 'glaze');
  // Brass medallion bosses centered between each pair of corbels
  for (let i = 0; i < corbelXs.length - 1; i++) {
    const mx = Math.floor((corbelXs[i] + corbelXs[i + 1]) / 2);
    g.box(mx - 1, 15, zWall + 5, mx + 1, 18, zWall + 5, brassPaint, 'brass');
    g.set(mx, 16, zWall + 6, brassPaint(mx, 16, zWall + 6), 'brass');
  }

  // Dentil frieze strip projecting beneath the overhang soffit
  for (let dx = x0 + 2; dx <= x1 - 3; dx += 4) {
    const isGlaze = ((Math.floor((dx - x0) / 4)) % 3 === 0);
    g.box(dx, 20, zWall + 8, dx + 1, 21, zWall + 12, isGlaze ? glazeDentil : timberXZ, isGlaze ? 'glaze' : 'timber');
  }

  // Stepped overhang soffit and fascia drip-board
  g.box(x0, 20, zBack, x1, 22, zWall + 15, timberXZ, 'timber');
  g.box(x0, 21, zWall + 15, x1, 23, zWall + 17, timberXY, 'timber');
  g.box(x0, 20, zWall + 17, x1, 22, zWall + 18, darkTimber, 'timber');

  // Overlapping sloped terracotta tile course capping the eaves cornice
  const tileCourses = 5;
  for (let c = 0; c < tileCourses; c++) {
    const cz0 = zBack + c * 4;
    const cz1 = Math.min(SZ - 2, cz0 + 5);
    const cyBase = 28 - c;
    // Solid timber roof deck backing beneath tile
    g.box(x0, 22, cz0, x1, cyBase - 1, Math.min(cz1, zWall + 16), darkTimber, 'timber');
    for (let x = x0; x <= x1; x++) {
      const barrel = (x + (c % 2) * 3) % 6;
      const archLift = (barrel >= 1 && barrel <= 4) ? 1 : 0;
      const ridge = (barrel === 2 || barrel === 3) ? 1 : 0;
      const colFn = ridge ? tileRidge : tilePaint;
      g.box(x, cyBase, cz0, x, cyBase + archLift, cz1, colFn, 'tile');
      if (ridge && c < tileCourses - 1) {
        g.set(x, cyBase + 2, cz0, tileRidge(x, cyBase + 2, cz0), 'tile');
      }
    }
    // Rounded eave drip end-cap tiles at the front edge
    if (c === tileCourses - 1) {
      for (let x = x0; x <= x1; x += 6) {
        g.box(x + 1, cyBase - 1, cz1, x + 4, cyBase + 1, cz1 + 1, tileRidge, 'tile');
      }
    }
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
