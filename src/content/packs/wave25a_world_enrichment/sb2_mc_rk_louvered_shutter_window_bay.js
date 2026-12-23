import { VoxelCraftGrid } from '../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'mc_rk_louvered_shutter_window_bay';
export const category = 'building';
export const voxelSizeMeters = 0.03125;

export const roomKit = Object.freeze({
  kind: 'window',
  infill: 'louver',
  sizeM: Object.freeze([2.0, 2.4, 0.625]),
  mountPlane: 'xy',
  opening: Object.freeze({
    at: Object.freeze([0, 1.3, 0]),
    yaw: 0,
    sizeM: Object.freeze([1.1, 1.5, 0.35]),
  }),
  finishes: Object.freeze({
    frame: 'plaster',
    casement: 'timber',
    shutter: 'timber',
    hardware: 'iron',
    infill: 'glass',
    planter: 'timber',
    bed: 'soil',
  }),
  snapGridM: 0.0625,
  clearanceM: Object.freeze([2.0, 2.4, 0.75]),
});

export const spec = Object.freeze({
  id: entryId,
  name: 'Louvered Shutter Window Bay',
  category,
  voxelSizeMeters,
  roomKit,
});

function buildGrid() {
  const SX = 68;
  const SY = 80;
  const SZ = 24;
  const g = new VoxelCraftGrid(SX, SY, SZ, {
    voxelSizeMeters,
    materialKeys: ['plaster', 'timber', 'iron', 'glass', 'soil', 'ashlar', 'brass'],
  });

  const cx = 34;
  const x0 = 2;
  const x1 = 65;
  const y0 = 0;
  const y1 = 76;
  const zBack = 2;
  const zWallFront = 11;

  const plasterXY = paint('plaster', 0xd8cab2, { plane: 'xy', variance: 0.055 });
  const plasterZY = paint('plaster', 0xcabca4, { plane: 'zy', variance: 0.05 });
  const stoneXY = paint('ashlar', 0x8f8677, { plane: 'xy', blockW: 12, courseH: 5 });
  const timberXY = paint('timber', 0x6b472b, { plane: 'xy', plankW: 5, plankLen: 22 });
  const timberZY = paint('timber', 0x5c3d24, { plane: 'zy', plankW: 5, plankLen: 22 });
  const timberXZ = paint('timber', 0x765033, { plane: 'xz', plankW: 5, plankLen: 22 });
  const shutterPaint = paint('timber', 0x3b5946, { plane: 'xy', plankW: 4, plankLen: 20 });
  const shutterSlats = paint('timber', 0x2f4838, { plane: 'xy', plankW: 3, plankLen: 16 });
  const ironPaint = paint('metal', 0x282d32, { variance: 0.06 });
  const brassPaint = paint('metal', 0xb69049, { variance: 0.05 });
  const soilPaint = (x, y, z) => {
    const h = Math.abs(Math.sin(x * 12.9898 + z * 78.233 + y * 3.17)) % 1;
    return h < 0.35 ? 0x3d2d20 : (h < 0.72 ? 0x4c3828 : 0x5c4430);
  };
  const glassPaint = (x, y) => {
    const p = [0x54778c, 0x62879c, 0x4a6c80];
    return p[Math.abs(x * 3 + y * 2) % p.length];
  };

  // Warm plaster wall surround with stone base plinth grounded at y=0
  g.box(x0, y0, zBack, x1, 8, zWallFront, stoneXY, 'ashlar');
  g.box(x0, 9, zBack, x1, y1, zWallFront, plasterXY, 'plaster');
  g.box(x0, 9, zBack, x0 + 1, y1, zWallFront, plasterZY, 'plaster');
  g.box(x1 - 1, 9, zBack, x1, y1, zWallFront, plasterZY, 'plaster');
  // Timber top wall plate beam
  g.box(x0, y1 - 4, zBack, x1, y1, zWallFront + 1, timberXY, 'timber');
  g.box(x0, y1, zBack, x1, y1, zWallFront + 2, timberXZ, 'timber');

  // Window opening bounds
  const wx0 = cx - 17;
  const wx1 = cx + 17;
  const wy0 = 20;
  const wy1 = 67;
  g.clearBox(wx0, wy0, 0, wx1, wy1, zWallFront + 1);

  // Outer timber surround frame & lintel
  g.box(wx0 - 3, wy0 - 2, zBack, wx0 - 1, wy1 + 3, zWallFront + 2, timberZY, 'timber');
  g.box(wx1 + 1, wy0 - 2, zBack, wx1 + 3, wy1 + 3, zWallFront + 2, timberZY, 'timber');
  g.box(wx0 - 4, wy1 + 1, zBack, wx1 + 4, wy1 + 4, zWallFront + 3, timberXY, 'timber');
  g.box(wx0 - 5, wy1 + 4, zBack, wx1 + 5, wy1 + 5, zWallFront + 4, timberXZ, 'timber');

  // Recessed timber casement frame + vertical/horizontal mullions
  const zGlass = 6;
  g.box(wx0, wy0, zGlass - 1, wx1, wy0 + 1, zGlass + 2, timberXZ, 'timber');
  g.box(wx0, wy1 - 1, zGlass - 1, wx1, wy1, zGlass + 2, timberXZ, 'timber');
  g.box(wx0, wy0, zGlass - 1, wx0 + 1, wy1, zGlass + 2, timberZY, 'timber');
  g.box(wx1 - 1, wy0, zGlass - 1, wx1, wy1, zGlass + 2, timberZY, 'timber');
  // Center meeting stile
  g.box(cx - 1, wy0, zGlass - 1, cx + 1, wy1, zGlass + 2, timberXY, 'timber');
  // Casement glass panes
  g.box(wx0 + 2, wy0 + 2, zGlass, cx - 2, wy1 - 2, zGlass, glassPaint, 'glass');
  g.box(cx + 2, wy0 + 2, zGlass, wx1 - 2, wy1 - 2, zGlass, glassPaint, 'glass');
  // Fine horizontal & vertical timber muntins dividing into 6 panes per side
  for (const my of [36, 51]) {
    g.box(wx0 + 2, my, zGlass, cx - 2, my + 1, zGlass + 1, timberXY, 'timber');
    g.box(cx + 2, my, zGlass, wx1 - 2, my + 1, zGlass + 1, timberXY, 'timber');
  }
  for (const mx of [cx - 9, cx + 9]) {
    g.box(mx, wy0 + 2, zGlass, mx, wy1 - 2, zGlass + 1, timberXY, 'timber');
  }

  // Brass casement latch handle
  g.box(cx - 1, 39, zGlass + 3, cx + 1, 42, zGlass + 3, brassPaint, 'brass');

  // Hinged angled louvered timber shutters on left and right sides
  const shutterBack = paint('timber', 0x203428, { plane: 'xy', plankW: 3, plankLen: 16 });
  for (const side of [-1, 1]) {
    const hingeX = side === -1 ? wx0 - 3 : wx1 + 3;
    const shutterW = 13;
    let prevSz = zWallFront + 2;
    for (let u = 0; u < shutterW; u++) {
      // Slight open angle outward (forward Z increases away from hinge)
      const sx = hingeX + side * (1 + u);
      const sz = zWallFront + 2 + Math.floor(u * 0.42);
      const zMin = Math.min(prevSz, sz);
      const isOuterRail = (u <= 1 || u >= shutterW - 2);
      if (isOuterRail) {
        g.box(sx, wy0, zMin, sx, wy1, sz + 1, shutterPaint, 'timber');
      } else {
        // Solid recessed dark-green shadow backing (no see-through holes)
        g.box(sx, wy0, zMin, sx, wy1, sz, shutterBack, 'timber');
        // Top, middle, bottom rails proud of louver field
        g.box(sx, wy0, zMin, sx, wy0 + 3, sz + 1, shutterPaint, 'timber');
        g.box(sx, 42, zMin, sx, 45, sz + 1, shutterPaint, 'timber');
        g.box(sx, wy1 - 3, zMin, sx, wy1, sz + 1, shutterPaint, 'timber');
        // Tight angled louver slats projecting forward for crisp shadow lines
        for (let ly = wy0 + 5; ly <= wy1 - 5; ly += 2) {
          if (ly >= 41 && ly <= 46) continue;
          g.set(sx, ly, sz + 1, shutterSlats(sx, ly, sz + 1), 'timber');
        }
      }
      prevSz = sz;
    }
    // Iron strap hinges anchoring shutter to timber casing
    for (const hy of [wy0 + 8, wy1 - 9]) {
      for (let u = -1; u <= 8; u++) {
        const hx = hingeX + side * u;
        const hz = u <= 0 ? zWallFront + 3 : zWallFront + 3 + Math.floor(u * 0.42);
        g.set(hx, hy, hz, ironPaint(hx, hy, hz), 'iron');
        g.set(hx, hy + 1, hz, ironPaint(hx, hy + 1, hz), 'iron');
      }
      g.box(hingeX, hy - 1, zWallFront + 3, hingeX, hy + 2, zWallFront + 3, ironPaint, 'iron');
    }
    // Iron shutter latch hook against plaster wall
    const dogX = hingeX + side * (shutterW - 1);
    const dogZ = zWallFront + 2 + Math.floor((shutterW - 1) * 0.42);
    g.box(dogX, wy0 + 2, zWallFront + 1, dogX, wy0 + 2, dogZ + 1, ironPaint, 'iron');
    g.box(dogX, wy0 + 1, dogZ + 1, dogX, wy0 + 4, dogZ + 1, ironPaint, 'iron');
  }

  // Sculpted dry wooden window sill & planter ledge box with dark soil bed (zero water)
  const boxX0 = wx0 - 5;
  const boxX1 = wx1 + 5;
  const boxY0 = 11;
  const boxY1 = 19;
  const boxZ0 = zWallFront + 1;
  const boxZ1 = 21;

  // Sill shelf supporting the box
  g.box(boxX0 - 1, wy0 - 1, zBack, boxX1 + 1, wy0 - 1, boxZ1, timberXZ, 'timber');
  // Planter box walls (tapered base to wider rim)
  g.box(boxX0 + 1, boxY0, boxZ0, boxX1 - 1, boxY0 + 3, boxZ1 - 2, timberXY, 'timber');
  g.box(boxX0, boxY0 + 4, boxZ0, boxX1, boxY1 - 1, boxZ1 - 1, timberXY, 'timber');
  // Side panels in ZY plane
  g.box(boxX0, boxY0 + 4, boxZ0, boxX0 + 1, boxY1 - 1, boxZ1 - 1, timberZY, 'timber');
  g.box(boxX1 - 1, boxY0 + 4, boxZ0, boxX1, boxY1 - 1, boxZ1 - 1, timberZY, 'timber');
  // Hollow planter cavity and fill with dry textured soil bed
  g.clearBox(boxX0 + 2, boxY0 + 4, boxZ0 + 1, boxX1 - 2, boxY1 - 1, boxZ1 - 3);
  g.box(boxX0 + 2, boxY0 + 4, boxZ0 + 1, boxX1 - 2, boxY1 - 2, boxZ1 - 3, soilPaint, 'soil');
  // Slight organic mounding of dry soil
  for (let x = boxX0 + 3; x <= boxX1 - 3; x++) {
    for (let z = boxZ0 + 2; z <= boxZ1 - 4; z++) {
      if (Math.sin(x * 0.45) + Math.cos(z * 0.8) > 0.3) {
        g.set(x, boxY1 - 1, z, soilPaint(x, boxY1 - 1, z), 'soil');
      }
    }
  }
  // Iron reinforcement corner straps on planter box
  for (const sx of [boxX0, boxX1 - 1]) {
    g.box(sx, boxY0 + 4, boxZ1 - 1, sx + 1, boxY1 - 1, boxZ1 - 1, ironPaint, 'iron');
  }
  // Two carved timber support brackets beneath planter box
  for (const bx of [wx0 + 2, wx1 - 2]) {
    g.box(bx - 1, 7, zWallFront + 1, bx + 1, 10, boxZ1 - 3, timberZY, 'timber');
    g.box(bx - 1, 9, boxZ1 - 3, bx + 1, 10, boxZ1 - 1, timberZY, 'timber');
    g.box(bx - 1, 4, zWallFront + 1, bx + 1, 6, zWallFront + 3, timberZY, 'timber');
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
