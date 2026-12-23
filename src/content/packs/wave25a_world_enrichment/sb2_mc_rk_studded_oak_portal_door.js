import { VoxelCraftGrid } from '../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing } from '../../../core/ArchitecturalRelief.js';

export const entryId = 'mc_rk_studded_oak_portal_door';
export const category = 'building';
export const voxelSizeMeters = 0.03125;

export const roomKit = Object.freeze({
  kind: 'door',
  sizeM: Object.freeze([2.0, 3.0, 0.625]),
  mountPlane: 'xy',
  opening: Object.freeze({
    at: Object.freeze([0, 1.5, 0]),
    yaw: 0,
    sizeM: Object.freeze([1.25, 2.35, 0.35]),
  }),
  finishes: Object.freeze({
    frame: 'ashlar',
    leaf: 'timber',
    hardware: 'iron',
    trim: 'brass',
  }),
  snapGridM: 0.0625,
  clearanceM: Object.freeze([2.0, 3.0, 1.2]),
  kineticParts: Object.freeze([
    Object.freeze({
      id: 'portal_door_leaf',
      role: 'hinged_leaf',
      pivotLocalM: Object.freeze([-0.625, 0.125, 0.0]),
      axis: 'y',
      swingRad: Object.freeze([-1.75, 0]),
      note: 'Hinged on west jamb iron strap pivots swinging inward into opening.',
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: 'Studded Oak Portal Door',
  category,
  voxelSizeMeters,
  roomKit,
});

function buildGrid() {
  const SX = 68;
  const SY = 100;
  const SZ = 24;
  const g = new VoxelCraftGrid(SX, SY, SZ, {
    voxelSizeMeters,
    materialKeys: ['ashlar', 'stone', 'timber', 'iron', 'brass'],
  });

  const cx = 34;
  const x0 = 2;
  const x1 = 65;
  const y0 = 0;
  const y1 = 96;
  const zBack = 2;
  const zFront = 19;

  const stoneXY = paint('ashlar', 0x8f887d, { plane: 'xy', blockW: 12, courseH: 6 });
  const stoneZY = paint('ashlar', 0x857e73, { plane: 'zy', blockD: 10, courseH: 6 });
  const stoneXZ = paint('ashlar', 0x9c9487, { plane: 'xz', blockW: 12, blockD: 8 });
  const trimXY = paint('ashlar', 0xb0a798, { plane: 'xy', blockW: 10, courseH: 5 });
  const trimXZ = paint('ashlar', 0xbab1a1, { plane: 'xz', blockW: 10, blockD: 6 });
  const mortarStone = paint('ashlar', 0x5c554b, { plane: 'xy', blockW: 6, courseH: 3 });

  const oakPlank = (x, y) => {
    const plank = Math.floor((x - (cx - 20)) / 5);
    const edge = ((x - (cx - 20)) % 5 === 0);
    const grain = Math.sin(y * 0.22 + plank * 2.1) * 0.5 + 0.5;
    if (edge) return 0x2c1b0f;
    const palette = [0x4c301c, 0x593922, 0x664228, 0x70492d];
    const idx = Math.min(palette.length - 1, Math.floor((grain * 0.7 + ((plank * 17) % 10) * 0.03) * palette.length));
    return palette[idx];
  };
  const oakTrim = paint('timber', 0x452c19, { plane: 'xy', plankW: 4, plankLen: 16 });
  const ironPaint = paint('metal', 0x23272b, { variance: 0.07 });
  const brassPaint = paint('metal', 0xc49c4f, { variance: 0.05 });

  // Outer dressed stone wall surround grounded at y=0
  g.box(x0, y0, zBack + 2, x1, y1, zFront - 3, stoneXY, 'ashlar');
  g.box(x0, y0, zBack + 2, x0 + 2, y1, zFront - 3, stoneZY, 'ashlar');
  g.box(x1 - 2, y0, zBack + 2, x1, y1, zFront - 3, stoneZY, 'ashlar');
  g.box(x0, y1 - 2, zBack + 2, x1, y1, zFront - 2, stoneXZ, 'ashlar');

  // Arched portal opening
  const halfOpen = 20;
  const springY = 58;
  const rad = halfOpen;
  const threshTop = 4;

  g.clearBox(cx - halfOpen, threshTop + 1, 0, cx + halfOpen, springY, SZ - 1);
  for (let dx = -rad; dx <= rad; dx++) {
    const dyMax = Math.floor(Math.sqrt(Math.max(0, rad * rad - dx * dx)));
    g.clearBox(cx + dx, springY, 0, cx + dx, springY + dyMax, SZ - 1);
  }

  // Stepped stone threshold grounded at y=0
  g.box(cx - halfOpen - 6, 0, zBack, cx + halfOpen + 6, 2, zFront + 2, stoneXZ, 'stone');
  g.box(cx - halfOpen - 4, 3, zBack + 1, cx + halfOpen + 4, threshTop, zFront, trimXZ, 'stone');

  // Dressed ashlar jambs with stepped chamfered reveal and quoins
  for (let y = threshTop + 1; y <= springY; y++) {
    const course = Math.floor((y - threshTop) / 6);
    const wide = (course % 2 === 0) ? 8 : 6;
    g.box(cx - halfOpen - wide, y, zFront - 3, cx - halfOpen - 1, y, zFront - 1, trimXY, 'ashlar');
    g.box(cx + halfOpen + 1, y, zFront - 3, cx + halfOpen + wide, y, zFront - 1, trimXY, 'ashlar');
    // Inner stepped reveal
    g.box(cx - halfOpen - 2, y, zBack + 2, cx - halfOpen - 1, y, zFront - 2, stoneZY, 'ashlar');
    g.box(cx + halfOpen + 1, y, zBack + 2, cx + halfOpen + 2, y, zFront - 2, stoneZY, 'ashlar');
  }

  // Impost caps at arch springing
  for (const s of [-1, 1]) {
    const ix = cx + s * (halfOpen + 4);
    g.box(ix - 5, springY - 2, zBack + 1, ix + 5, springY, zFront, trimXZ, 'stone');
  }

  // Arch voussoirs and projecting keystone
  const frontStamp = wallFrame(g, 'front', zFront - 4);
  archRing(frontStamp, {
    center: cx,
    spring: springY,
    radius: rad,
    thickness: 7,
    depth: 3,
    stone: trimXY,
    joint: mortarStone,
    key: trimXZ,
  });

  // Heavy recessed oak portal door leaf
  const zDoorBack = 7;
  const zDoorFront = 11;
  for (let y = threshTop + 1; y < springY + rad; y++) {
    for (let x = cx - halfOpen; x <= cx + halfOpen; x++) {
      const dx = x - cx;
      const dy = y - springY;
      const inside = y <= springY || (dx * dx + dy * dy <= rad * rad);
      if (!inside) continue;
      const isEdge = ((x - (cx - halfOpen)) % 5 === 0);
      const zF = isEdge ? zDoorFront - 1 : zDoorFront;
      g.box(x, y, zDoorBack, x, y, zF, oakPlank, 'timber');
    }
  }

  // Horizontal interior oak ledges on rear face
  for (const ly of [18, 42, 60]) {
    const hw = ly <= springY ? halfOpen - 1 : Math.floor(Math.sqrt(Math.max(0, rad * rad - (ly - springY) * (ly - springY)))) - 1;
    g.box(cx - hw, ly, zDoorBack - 2, cx + hw, ly + 3, zDoorBack - 1, oakTrim, 'timber');
  }

  // Heavy hammered iron strap hinges anchored on west side (x = cx - halfOpen)
  for (const hy of [16, 36, 54]) {
    g.box(cx - halfOpen, hy, zDoorFront + 1, cx - halfOpen + 26, hy + 2, zDoorFront + 1, ironPaint, 'iron');
    // Arrow/fleur-de-lis spearhead tip on strap hinge
    g.box(cx - halfOpen + 27, hy - 1, zDoorFront + 1, cx - halfOpen + 29, hy + 3, zDoorFront + 1, ironPaint, 'iron');
    g.box(cx - halfOpen + 30, hy, zDoorFront + 1, cx - halfOpen + 31, hy + 2, zDoorFront + 1, ironPaint, 'iron');
    // Hinge barrel knuckle along west jamb
    g.box(cx - halfOpen - 1, hy - 1, zDoorFront + 1, cx - halfOpen + 1, hy + 3, zDoorFront + 2, ironPaint, 'iron');
    // Rivet heads on strap
    for (let rx = cx - halfOpen + 4; rx <= cx - halfOpen + 24; rx += 5) {
      g.set(rx, hy + 1, zDoorFront + 2, ironPaint(rx, hy + 1, zDoorFront + 2), 'iron');
    }
  }

  // Clavos forged iron studs in arched rows across door face
  const studRows = [10, 26, 46, 62];
  for (const sy of studRows) {
    const hw = sy <= springY ? halfOpen - 3 : Math.floor(Math.sqrt(Math.max(0, (rad - 2) * (rad - 2) - (sy - springY) * (sy - springY)))) - 1;
    for (let sx = cx - hw; sx <= cx + hw; sx += 5) {
      g.box(sx, sy, zDoorFront + 1, sx + 1, sy + 1, zDoorFront + 1, ironPaint, 'iron');
    }
  }

  // Brass ring knocker & rosette plate centered on upper door
  const ky = 44;
  g.ellipsoid(cx, ky, zDoorFront + 1, 3.2, 3.2, 1.0, brassPaint, 'brass');
  for (let a = 0; a < 24; a++) {
    const ang = (a / 24) * Math.PI * 2;
    const rx = Math.round(cx + Math.cos(ang) * 3.2);
    const ry = Math.round(ky - 3 + Math.sin(ang) * 3.2);
    g.set(rx, ry, zDoorFront + 2, brassPaint(rx, ry, zDoorFront + 2), 'brass');
  }

  // Brass lock escutcheon & keyhole plate on east side
  const lx = cx + 13;
  const ly = 32;
  g.box(lx - 1, ly - 3, zDoorFront + 1, lx + 2, ly + 4, zDoorFront + 1, brassPaint, 'brass');
  g.set(lx, ly, zDoorFront + 1, ironPaint(lx, ly, zDoorFront + 1), 'iron');
  g.set(lx, ly - 1, zDoorFront + 1, ironPaint(lx, ly - 1, zDoorFront + 1), 'iron');
  g.box(lx + 1, ly + 1, zDoorFront + 2, lx + 1, ly + 3, zDoorFront + 2, brassPaint, 'brass');

  // Subtle decorative keystone boss above arch
  g.box(cx - 2, springY + rad + 2, zFront - 1, cx + 2, springY + rad + 5, zFront, brassPaint, 'brass');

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
