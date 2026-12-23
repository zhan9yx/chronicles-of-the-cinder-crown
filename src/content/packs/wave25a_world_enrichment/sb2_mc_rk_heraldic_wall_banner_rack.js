import { VoxelCraftGrid } from '../../../core/VoxelCraftKernel.js';
import { finish, paint, strand, drape } from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'mc_rk_heraldic_wall_banner_rack';
export const category = 'building';
export const voxelSizeMeters = 0.02;

export const roomKit = Object.freeze({
  kind: 'sign',
  sizeM: Object.freeze([1.4, 2.4, 0.55]),
  mountPlane: 'xy',
  finishes: Object.freeze({
    board: 'timber',
    bracket: 'iron',
    finial: 'brass',
    banner: 'fabric',
    trim: 'silk',
  }),
  snapGridM: 0.04,
  clearanceM: Object.freeze([1.4, 2.4, 0.65]),
});

export const spec = Object.freeze({
  id: entryId,
  name: 'Heraldic Wall Banner Rack',
  category,
  voxelSizeMeters,
  roomKit,
});

function buildGrid() {
  const SX = 74;
  const SY = 124;
  const SZ = 32;
  const g = new VoxelCraftGrid(SX, SY, SZ, {
    voxelSizeMeters,
    materialKeys: ['timber', 'iron', 'brass', 'fabric', 'silk'],
  });

  const cx = 37;
  const zBack = 2;

  const oakXY = paint('timber', 0x5d3d24, { plane: 'xy', plankW: 5, plankLen: 24 });
  const oakZY = paint('timber', 0x4f331d, { plane: 'zy', plankW: 5, plankLen: 20 });
  const oakXZ = paint('timber', 0x6b482b, { plane: 'xz', plankW: 5, plankLen: 24 });
  const ironPaint = paint('metal', 0x262a30, { variance: 0.06 });
  const brassPaint = paint('metal', 0xd1a752, { variance: 0.05 });

  // Deep crimson wool banner fabric with subtle weave and woven gold chevron emblem
  const bannerFabric = (x, y, z) => {
    const weave = ((x + y) % 3 === 0) ? -1 : 0;
    const dx = Math.abs(x - cx);
    // Gold woven border stripe
    if (dx >= 17 && dx <= 19) return 0xcda046;
    if (dx === 20 || dx === 21) return 0x4f1717;
    // Center heraldic gold chevron (V pointing down around y=48..84)
    const chevDist = Math.abs((y - 52) - dx * 0.85);
    if (chevDist <= 3.2 && dx <= 15) return 0xd9b052;
    const chevInner = Math.abs((y - 66) - dx * 0.85);
    if (chevInner <= 2.2 && dx <= 11) return 0xd9b052;
    // Subtle deep crimson cloth fold shading from z displacement
    const basePalette = [0x6e1f22, 0x7d2428, 0x8d292d, 0x9b3034];
    const zShift = Math.max(0, Math.min(3, Math.round((z - 17) * 0.5) + 1 + weave));
    return basePalette[zShift];
  };

  // Secondary royal navy & gold silk layered pennant
  const silkPennant = (x, y, z) => {
    const dx = Math.abs(x - cx);
    if (dx >= 11 && dx <= 12) return 0xe0ba60;
    const s = Math.sin(y * 0.35 + x * 0.15) * 0.5 + 0.5;
    if (Math.abs((y - 78) - dx * 0.7) < 2.0 && dx < 9) return 0xe0ba60;
    return s > 0.5 ? 0x26446b : 0x1e3758;
  };

  // Oak mounting back-board grounded at y=0 via tall wall-plinth foot
  g.box(cx - 10, 0, zBack, cx + 10, 4, zBack + 6, oakXZ, 'timber');
  g.box(cx - 8, 5, zBack, cx + 8, 114, zBack + 4, oakXY, 'timber');
  g.box(cx - 8, 5, zBack, cx - 7, 114, zBack + 4, oakZY, 'timber');
  g.box(cx + 7, 5, zBack, cx + 8, 114, zBack + 4, oakZY, 'timber');
  // Molded top & bottom chamfer caps on oak back-board
  g.box(cx - 10, 115, zBack, cx + 10, 117, zBack + 5, oakXZ, 'timber');
  g.box(cx - 7, 118, zBack, cx + 7, 120, zBack + 4, oakXY, 'timber');

  // Forged iron scroll wall-plate bolted along oak back-board
  g.box(cx - 4, 14, zBack + 5, cx + 4, 111, zBack + 6, ironPaint, 'iron');
  // Upper and lower iron mounting bolt heads (brass capped)
  for (const by of [20, 45, 75, 106]) {
    g.box(cx - 3, by, zBack + 7, cx - 2, by + 1, zBack + 7, brassPaint, 'brass');
    g.box(cx + 2, by, zBack + 7, cx + 3, by + 1, zBack + 7, brassPaint, 'brass');
  }

  // Twin forged iron projecting scroll arm brackets holding the crossbar
  const barY = 104;
  const barZ = 18;
  for (const bx of [cx - 2, cx + 2]) {
    // Upper horizontal cantilever arm
    g.box(bx - 1, barY - 1, zBack + 5, bx + 1, barY + 1, barZ, ironPaint, 'iron');
    // Curved wrought-iron lower scroll brace anchored back into wall-plate
    strand(g, [
      [bx, 82, zBack + 6],
      [bx, 88, zBack + 10],
      [bx, 96, zBack + 12],
      [bx, barY - 1, barZ - 2],
    ], ironPaint, 1, 'iron');
    // Small curled volute inside brace
    strand(g, [
      [bx, 90, zBack + 9],
      [bx, 93, zBack + 8],
      [bx, 94, zBack + 10],
    ], ironPaint, 0, 'iron');
  }

  // Horizontal brass & iron crossbar spanning width of banner
  g.box(cx - 27, barY, barZ - 1, cx + 27, barY + 2, barZ + 1, ironPaint, 'iron');
  // Brass sleeve rings along crossbar
  for (const rx of [cx - 23, cx - 12, cx, cx + 12, cx + 23]) {
    g.box(rx - 1, barY - 1, barZ - 2, rx + 1, barY + 3, barZ + 2, brassPaint, 'brass');
  }

  // Sculpted brass spear-tip finials on both ends of crossbar
  for (const side of [-1, 1]) {
    const fx = cx + side * 28;
    g.ellipsoid(fx, barY + 1, barZ, 2.2, 2.8, 2.2, brassPaint, 'brass');
    g.box(fx + side * 2, barY, barZ - 1, fx + side * 4, barY + 2, barZ + 1, brassPaint, 'brass');
    g.box(fx + side * 5, barY + 1, barZ, fx + side * 6, barY + 1, barZ, brassPaint, 'brass');
  }

  // Physical iron suspension loops wrapping crossbar down onto main banner hem
  for (let lx = cx - 20; lx <= cx + 20; lx += 5) {
    g.box(lx, barY - 3, barZ - 1, lx + 1, barY + 2, barZ + 2, brassPaint, 'brass');
  }

  // Primary draped swallowtail wool heraldic banner attached directly to crossbar
  const bWidth = 42;
  const bHeight = 76;
  drape(g, bWidth, bHeight, (u, v) => {
    const x = cx - Math.floor(bWidth / 2) + u;
    const dx = Math.abs(x - cx);
    const t = v / bHeight; // 0 = top attached to bar, 1 = bottom swallowtail tips
    // Swallowtail notch deepens near center bottom
    const notch = (1 - dx / 21) * 18;
    const maxLen = bHeight - notch;
    const y = barY - 1 - Math.min(v, maxLen);
    // Gentle vertical wave folds increasing toward bottom
    const wave = Math.sin(u * 0.48) * (1.2 + t * 2.2) + Math.sin(t * Math.PI * 1.4) * 1.6;
    const z = barZ + 1 + wave * (t > 0.05 ? 1 : 0);
    return [x, y, z];
  }, bannerFabric, 'fabric');

  // Give primary banner slight double thickness along front folds for rich silhouette
  for (let u = 0; u <= bWidth; u++) {
    const x = cx - Math.floor(bWidth / 2) + u;
    const dx = Math.abs(x - cx);
    const notch = (1 - dx / 21) * 18;
    const maxLen = Math.floor(bHeight - notch);
    for (let v = 0; v <= maxLen; v++) {
      const t = v / bHeight;
      const y = barY - 1 - v;
      const wave = Math.sin(u * 0.48) * (1.2 + t * 2.2) + Math.sin(t * Math.PI * 1.4) * 1.6;
      const z = Math.round(barZ + 1 + wave * (t > 0.05 ? 1 : 0));
      g.set(x, y, z - 1, bannerFabric(x, y, z - 1), 'fabric');
      // Small brass tassel drops along swallowtail tips
      if (v === maxLen && (u % 7 === 0 || dx === 21)) {
        g.box(x, y - 3, z, x, y - 1, z, brassPaint, 'brass');
      }
    }
  }

  // Secondary layered shorter silk pennant in front of primary banner, attached at barY - 1
  const pWidth = 24;
  const pHeight = 38;
  drape(g, pWidth, pHeight, (u, v) => {
    const x = cx - Math.floor(pWidth / 2) + u;
    const dx = Math.abs(x - cx);
    const t = v / pHeight;
    const maxLen = pHeight - dx * 0.8;
    const y = barY - 1 - Math.min(v, maxLen);
    const z = barZ + 3.6 + Math.sin(u * 0.55) * (0.8 + t * 1.2);
    return [x, y, z];
  }, silkPennant, 'silk');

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
