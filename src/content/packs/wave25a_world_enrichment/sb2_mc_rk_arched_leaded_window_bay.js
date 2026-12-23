import { VoxelCraftGrid } from '../../../core/VoxelCraftKernel.js';
import { finish, paint, strand } from '../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing } from '../../../core/ArchitecturalRelief.js';

export const entryId = 'mc_rk_arched_leaded_window_bay';
export const category = 'building';
export const voxelSizeMeters = 0.03125;

export const roomKit = Object.freeze({
  kind: 'window',
  infill: 'glass',
  sizeM: Object.freeze([2.0, 2.8, 0.5]),
  mountPlane: 'xy',
  opening: Object.freeze({
    at: Object.freeze([0, 1.4, 0]),
    yaw: 0,
    sizeM: Object.freeze([1.3, 2.0, 0.35]),
  }),
  finishes: Object.freeze({
    frame: 'ashlar',
    muntin: 'iron',
    infill: 'glass',
  }),
  snapGridM: 0.0625,
  clearanceM: Object.freeze([2.0, 2.8, 0.6]),
});

export const spec = Object.freeze({
  id: entryId,
  name: 'Arched Leaded Window Bay',
  category,
  voxelSizeMeters,
  roomKit,
});

function buildGrid() {
  const SX = 68;
  const SY = 92;
  const SZ = 20;
  const g = new VoxelCraftGrid(SX, SY, SZ, {
    voxelSizeMeters,
    materialKeys: ['ashlar', 'stone', 'iron', 'glass', 'brass'],
  });

  const cx = 34;
  const x0 = 2;
  const x1 = 65;
  const y0 = 0;
  const y1 = 89;
  const zBack = 2;
  const zFront = 17;

  const stoneXY = paint('ashlar', 0x9c9282, { plane: 'xy', blockW: 12, courseH: 6 });
  const stoneZY = paint('ashlar', 0x918778, { plane: 'zy', blockD: 10, courseH: 6 });
  const stoneXZ = paint('ashlar', 0xa69c8b, { plane: 'xz', blockW: 12, blockD: 8 });
  const trimXY = paint('ashlar', 0xb8ae9b, { plane: 'xy', blockW: 10, courseH: 5, variance: 0.05 });
  const trimXZ = paint('ashlar', 0xc2b8a4, { plane: 'xz', blockW: 10, blockD: 6, variance: 0.05 });
  const mortarStone = paint('ashlar', 0x625a4f, { plane: 'xy', blockW: 6, courseH: 3 });
  const ironPaint = paint('metal', 0x262b30, { variance: 0.06 });
  const brassPaint = paint('metal', 0xb5914a, { variance: 0.05 });
  const glassBase = (x, y) => {
    const band = Math.sin(x * 0.25 + y * 0.12) * 0.5 + 0.5;
    const tint = Math.round(band * 2);
    const palette = [0x4c6f82, 0x5c8094, 0x6c90a1];
    const warm = (x + y) % 13 === 0 ? 0x7b9aa8 : palette[tint];
    return y > 58 && (x === cx - 8 || x === cx + 8) ? 0x7ea39e : warm;
  };

  // Full outer stone wall surround with orthogonal face-tangent paint
  g.box(x0, y0, zBack + 2, x1, y1, zFront - 3, stoneXY, 'ashlar');
  // Side returns painted in ZY plane
  g.box(x0, y0, zBack + 2, x0 + 2, y1, zFront - 3, stoneZY, 'ashlar');
  g.box(x1 - 2, y0, zBack + 2, x1, y1, zFront - 3, stoneZY, 'ashlar');
  // Top coping bed painted in XZ plane
  g.box(x0, y1 - 2, zBack + 1, x1, y1, zFront - 2, stoneXZ, 'ashlar');

  // Arched window opening parameters
  const halfOpen = 21;
  const sillTop = 14;
  const springY = 58;
  const rad = halfOpen;

  // Carve straight jamb opening and semicircular arch opening
  g.clearBox(cx - halfOpen, sillTop + 1, 0, cx + halfOpen, springY, SZ - 1);
  for (let dx = -rad; dx <= rad; dx++) {
    const dyMax = Math.floor(Math.sqrt(Math.max(0, rad * rad - dx * dx)));
    g.clearBox(cx + dx, springY, 0, cx + dx, springY + dyMax, SZ - 1);
  }

  // Moulded base apron and stepped chamfered sill grounded at y=0
  g.box(x0, y0, zBack + 1, x1, 4, zFront - 2, stoneXY, 'ashlar');
  g.box(x0 + 1, 5, zBack + 2, x1 - 1, 9, zFront - 2, stoneXY, 'ashlar');
  // Carved projecting sill with chamfered underside and top drip edge
  g.box(cx - halfOpen - 6, 10, zBack, cx + halfOpen + 6, 11, zFront - 1, trimXY, 'stone');
  g.box(cx - halfOpen - 7, 12, zBack - 1, cx + halfOpen + 7, 13, zFront, trimXZ, 'stone');
  g.box(cx - halfOpen - 6, 14, zBack, cx + halfOpen + 6, 14, zFront, trimXZ, 'stone');
  // Two carved corbel brackets under the sill ends
  for (const s of [-1, 1]) {
    const bx = cx + s * (halfOpen + 3);
    g.box(bx - 2, 5, zFront - 2, bx + 2, 9, zFront - 1, trimXY, 'stone');
    g.box(bx - 2, 7, zFront - 1, bx + 2, 9, zFront, trimXZ, 'stone');
    g.box(bx - 1, 3, zFront - 2, bx + 1, 4, zFront - 2, stoneXY, 'stone');
  }

  // Dressed ashlar jamb piers with alternating quoins on front and back
  for (let y = sillTop + 1; y <= springY; y++) {
    const course = Math.floor((y - sillTop) / 6);
    const wide = (course % 2 === 0) ? 7 : 5;
    // Front jamb moulding
    g.box(cx - halfOpen - wide, y, zFront - 3, cx - halfOpen - 1, y, zFront - 1, trimXY, 'ashlar');
    g.box(cx + halfOpen + 1, y, zFront - 3, cx + halfOpen + wide, y, zFront - 1, trimXY, 'ashlar');
    // Inner reveal jambs (ZY plane)
    g.box(cx - halfOpen - 1, y, zBack + 2, cx - halfOpen - 1, y, zFront - 2, stoneZY, 'ashlar');
    g.box(cx + halfOpen + 1, y, zBack + 2, cx + halfOpen + 1, y, zFront - 2, stoneZY, 'ashlar');
    // Rear jamb trim
    g.box(cx - halfOpen - 4, y, zBack + 1, cx - halfOpen - 1, y, zBack + 2, trimXY, 'ashlar');
    g.box(cx + halfOpen + 1, y, zBack + 1, cx + halfOpen + 4, y, zBack + 2, trimXY, 'ashlar');
  }

  // Impost blocks at arch springing line
  for (const s of [-1, 1]) {
    const ix = cx + s * (halfOpen + 3);
    g.box(ix - 4, springY - 2, zBack + 1, ix + 4, springY, zFront, trimXZ, 'stone');
    g.box(ix - 3, springY - 3, zBack + 1, ix + 3, springY - 3, zFront - 1, trimXY, 'stone');
  }

  // Arch voussoirs and projecting keystone using ArchitecturalRelief helpers
  const frontStamp = wallFrame(g, 'front', zFront - 4);
  archRing(frontStamp, {
    center: cx,
    spring: springY,
    radius: rad,
    thickness: 6,
    depth: 3,
    stone: trimXY,
    joint: mortarStone,
    key: trimXZ,
  });

  // Drip hood moulding wrapping over the arch ring
  const hoodInner = rad + 6;
  const hoodOuter = rad + 8;
  for (let dx = -hoodOuter; dx <= hoodOuter; dx++) {
    const yIn = Math.floor(Math.sqrt(Math.max(0, hoodInner * hoodInner - dx * dx)));
    const yOut = Math.ceil(Math.sqrt(Math.max(0, hoodOuter * hoodOuter - dx * dx)));
    for (let dy = yIn; dy <= yOut; dy++) {
      g.set(cx + dx, springY + dy, zFront - 1, trimXZ(cx + dx, springY + dy, zFront - 1), 'stone');
      g.set(cx + dx, springY + dy, zFront, trimXZ(cx + dx, springY + dy, zFront), 'stone');
    }
  }
  // Hood label stops
  for (const s of [-1, 1]) {
    g.box(cx + s * (hoodOuter + 1) - 1, springY - 1, zFront - 2, cx + s * (hoodOuter + 1) + 1, springY + 2, zFront, trimXY, 'stone');
  }

  // Rear arch surround flush for clean interior face
  const rearStamp = wallFrame(g, 'rear', zBack + 3);
  archRing(rearStamp, {
    center: cx,
    spring: springY,
    radius: rad,
    thickness: 4,
    depth: 2,
    stone: stoneXY,
    joint: mortarStone,
    key: trimXY,
  });

  // Stone central mullion and horizontal transom bar
  const zMid = 9;
  g.box(cx - 1, sillTop + 1, zMid - 2, cx + 1, springY + rad - 1, zMid + 2, trimXY, 'stone');
  g.box(cx - halfOpen + 1, 37, zMid - 2, cx + halfOpen - 1, 39, zMid + 2, trimXZ, 'stone');
  g.box(cx - halfOpen + 1, springY - 1, zMid - 2, cx + halfOpen - 1, springY + 1, zMid + 2, trimXZ, 'stone');

  // Translucent tinted glass plane recessed at zMid
  for (let y = sillTop + 1; y < springY + rad; y++) {
    for (let x = cx - halfOpen; x <= cx + halfOpen; x++) {
      const insideArch = y <= springY || ((x - cx) * (x - cx) + (y - springY) * (y - springY) < rad * rad);
      if (!insideArch) continue;
      if (g.isSolid(x, y, zMid)) continue;
      g.set(x, y, zMid, glassBase(x, y), 'glass');
    }
  }

  // Dark iron outer frame & diamond-lattice leaded muntins over both sides of glass
  for (let y = sillTop + 1; y < springY + rad; y++) {
    for (let x = cx - halfOpen; x <= cx + halfOpen; x++) {
      const dy = y - springY;
      const dx = x - cx;
      const insideArch = y <= springY || (dx * dx + dy * dy < rad * rad);
      if (!insideArch) continue;
      if (Math.abs(dx) <= 1 || y === 37 || y === 38 || y === 39 || y === springY || y === springY + 1 || y === springY - 1) continue;
      const onBorder = (Math.abs(dx) === halfOpen - 1) || (y === sillTop + 1) || (y > springY && Math.abs(dx * dx + dy * dy - (rad - 1) * (rad - 1)) <= 28);
      const u1 = ((x + y) % 8 + 8) % 8;
      const u2 = ((x - y) % 8 + 8) % 8;
      const onLattice = (u1 === 0) || (u2 === 0);
      if (onBorder || onLattice) {
        g.set(x, y, zMid, ironPaint(x, y, zMid), 'iron');
        g.set(x, y, zMid + 1, ironPaint(x, y, zMid + 1), 'iron');
      }
    }
  }

  // Decorative brass rose bosses at central transom intersections
  for (const [bx, by] of [[cx, 38], [cx, springY], [cx - 11, 38], [cx + 11, 38]]) {
    g.box(bx - 1, by - 1, zMid + 2, bx + 1, by + 1, zMid + 2, brassPaint, 'brass');
  }

  // Iron tracery scroll bars inside the tympanum arch
  strand(g, [[cx, springY + 2, zMid + 1], [cx - 10, springY + 12, zMid + 1], [cx - 14, springY + 2, zMid + 1]], ironPaint, 0, 'iron');
  strand(g, [[cx, springY + 2, zMid + 1], [cx + 10, springY + 12, zMid + 1], [cx + 14, springY + 2, zMid + 1]], ironPaint, 0, 'iron');

  // Subtle vertical iron storm tie-rods anchoring mullion to jambs
  g.box(cx - halfOpen, 26, zMid + 2, cx + halfOpen, 26, zMid + 2, ironPaint, 'iron');
  g.box(cx - halfOpen, 49, zMid + 2, cx + halfOpen, 49, zMid + 2, ironPaint, 'iron');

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
