import { grid, paint, strand, lathe, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'u_sec_market_awning_anchor_socket';

export const spec = Object.freeze({
  id: entryId,
  nameZh: '集市石座铸铁遮阳篷地锚墩',
  waveId: 'BLD-URBAN-SECTION-32',
  sliceId: 'U08',
  subGroup: 'road_transition',
  worldRole: 'street_prop',
  voxelSizeMeters: 0.05,
  footprintM: Object.freeze([0.85, 0.55, 0.85]),
  zones: Object.freeze(['market', 'plaza', 'commercial']),
  dryShell: true,
});

const VOXEL_SIZE = 0.05;
const W = 17;
const H = 11;
const D = 17;

const GRANITE_LIGHT = 0x8e8d86;
const GRANITE_MID = 0x767670;
const GRANITE_DARK = 0x5c5e5a;
const GRANITE_DAMP = 0x454946;
const MORTAR_DARK = 0x3b3d3a;
const COBBLE_WARM = 0x867d6f;
const COBBLE_COOL = 0x676b6c;
const MOSS_DARK = 0x3e5233;
const MOSS_MID = 0x4e663d;

const IRON_BASE = 0x2c3036;
const IRON_DARK = 0x1f2227;
const IRON_EDGE = 0x484f59;
const IRON_RUST = 0x5b3b2a;
const FORGED_SHEEN = 0x616973;
const BRASS_BASE = 0xb58d46;
const BRASS_DARK = 0x7d5f2c;
const SOCKET_FLOOR = 0x322e29;

const stonePaint = paint('ashlar', GRANITE_MID, { blockW: 5, courseH: 3, blockD: 5, variance: 0.06, mortar: true });
const topStonePaint = paint('ashlar', GRANITE_LIGHT, { plane: 'xz', blockW: 4, blockD: 4, variance: 0.05, mortar: false });
const ironPaint = paint('metal', IRON_BASE, { variance: 0.05 });

function pickCobble(x, z) {
  const bx = Math.floor(x / 3);
  const bz = Math.floor(z / 3);
  const h = ((bx * 37 + bz * 73) & 15);
  if (h < 4) return COBBLE_WARM;
  if (h < 8) return COBBLE_COOL;
  if (h < 12) return GRANITE_DARK;
  return GRANITE_DAMP;
}

function insideOct(x, z, cx, cz, r, cornerCut) {
  const dx = Math.abs(x - cx);
  const dz = Math.abs(z - cz);
  return dx <= r && dz <= r && (dx + dz) <= (r * 2 - cornerCut);
}

export function build(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VOXEL_SIZE);
  const cx = 8;
  const cz = 8;

  // 1. Grounded cobble base rim (y = 0..1)
  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      if (!insideOct(x, z, cx, cz, 8, 3)) continue;
      const isOuter = !insideOct(x, z, cx, cz, 7, 3);
      const mortarJoint = (x % 3 === 0 || z % 3 === 0) && isOuter;
      const col = mortarJoint ? MORTAR_DARK : pickCobble(x, z);
      g.set(x, 0, z, col, 'stone');
      if (insideOct(x, z, cx, cz, 7, 3)) {
        g.set(x, 1, z, isOuter ? GRANITE_DAMP : GRANITE_DARK, 'stone');
      } else if (((x * 13 + z * 29) & 7) === 0) {
        g.set(x, 0, z, ((x + z) & 1) ? MOSS_DARK : MOSS_MID, 'foliage');
      }
    }
  }

  // Subtle moss tufts tucked into cobble-to-plinth corners
  for (const [mx, mz] of [[3, 3], [13, 3], [3, 13], [13, 13], [2, 5], [14, 11]]) {
    if (g.inBounds(mx, 1, mz)) {
      g.set(mx, 1, mz, ((mx + mz) & 1) ? MOSS_DARK : MOSS_MID, 'foliage');
    }
  }

  // 2. Beveled octagonal granite socket block (y = 2..7)
  for (let y = 2; y <= 7; y++) {
    const r = y === 7 ? 5 : y === 2 ? 6 : 6;
    const cut = y === 7 ? 3 : y === 6 ? 3 : 2;
    const isGroove = y === 3;
    for (let z = 0; z < D; z++) {
      for (let x = 0; x < W; x++) {
        if (!insideOct(x, z, cx, cz, r, cut)) continue;
        const onRim = !insideOct(x, z, cx, cz, r - 1, cut);
        if (isGroove && onRim && (Math.abs(x - cx) < r || Math.abs(z - cz) < r)) {
          // Slight carved reveal shadow course around lower waist
          g.set(x, y, z, GRANITE_DAMP, 'stone');
          continue;
        }
        let col;
        if (y === 7) {
          col = onRim ? GRANITE_LIGHT : topStonePaint(x, y, z);
        } else if (y === 2) {
          col = onRim ? GRANITE_DAMP : GRANITE_DARK;
        } else if (y === 6) {
          col = onRim ? GRANITE_LIGHT : GRANITE_MID;
        } else {
          col = stonePaint(x, y, z);
          if (onRim && ((x + z) & 3) === 0) col = GRANITE_LIGHT;
        }
        g.set(x, y, z, col, 'ashlar');
      }
    }
  }

  // 3. Recessed dry socket cavity inside top center (y = 6..7)
  g.clearBox(cx - 1, 7, cz - 1, cx + 1, 7, cz + 1);
  g.box(cx - 1, 6, cz - 1, cx + 1, 6, cz + 1, SOCKET_FLOOR, 'soil');
  g.set(cx, 6, cz, IRON_RUST, 'iron');

  // 4. Cast-iron flanged base plate & collar (y = 8..10)
  for (let z = cz - 3; z <= cz + 3; z++) {
    for (let x = cx - 3; x <= cx + 3; x++) {
      const dx = Math.abs(x - cx);
      const dz = Math.abs(z - cz);
      if (dx + dz > 5) continue;
      const isCornerBolt = dx === 2 && dz === 2;
      if (isCornerBolt) {
        g.set(x, 8, z, BRASS_BASE, 'brass');
      } else if (dx === 3 || dz === 3) {
        g.set(x, 8, z, IRON_EDGE, 'iron');
      } else {
        g.set(x, 8, z, ironPaint(x, 8, z), 'iron');
      }
    }
  }

  // Cylindrical raised cast-iron pole collar (y = 9..10)
  lathe(g, cx, cz, [[9, 2.3], [10, 2.1]], (x, y, z) => (y === 10 ? FORGED_SHEEN : IRON_BASE), 'forged_metal');
  // Hollow center shaft for awning pole (dry socket cavity)
  for (let y = 7; y <= 10; y++) {
    g.clear(cx, y, cz);
    g.clear(cx - 1, y, cz);
    g.clear(cx + 1, y, cz);
    g.clear(cx, y, cz - 1);
    g.clear(cx, y, cz + 1);
  }
  // Keep inner walls dark iron
  for (const [ix, iz] of [[cx - 1, cz - 1], [cx + 1, cz - 1], [cx - 1, cz + 1], [cx + 1, cz + 1]]) {
    g.set(ix, 8, iz, IRON_DARK, 'iron');
    g.set(ix, 9, iz, IRON_DARK, 'iron');
    g.set(ix, 10, iz, IRON_EDGE, 'forged_metal');
  }
  g.set(cx, 6, cz, IRON_DARK, 'iron');
  g.set(cx - 1, 7, cz, IRON_RUST, 'iron');
  g.set(cx + 1, 7, cz, SOCKET_FLOOR, 'soil');

  // 5. Thumb-screw tension pin protruding on +Z side of collar
  g.set(cx, 9, cz + 2, IRON_EDGE, 'forged_metal');
  g.set(cx, 9, cz + 3, FORGED_SHEEN, 'forged_metal');
  g.set(cx, 9, cz + 4, BRASS_BASE, 'brass');
  g.set(cx - 1, 9, cz + 4, BRASS_DARK, 'brass');
  g.set(cx + 1, 9, cz + 4, BRASS_BASE, 'brass');
  g.set(cx, 10, cz + 4, BRASS_BASE, 'brass');

  // 6. Forged tie-down D-rings on opposite faces (-X and +X)
  for (const side of [-1, 1]) {
    const px = cx + side * 6;
    const ox = cx + side * 7;
    // Backing iron mounting plate bolted into granite face
    g.box(px, 4, cz - 1, px, 5, cz + 1, IRON_BASE, 'iron');
    g.set(px, 5, cz - 1, BRASS_DARK, 'brass');
    g.set(px, 5, cz + 1, BRASS_DARK, 'brass');
    // Staple eye
    g.set(ox, 4, cz, FORGED_SHEEN, 'forged_metal');
    // Forged hanging ring loop
    strand(g, [
      [ox, 4, cz - 1],
      [ox, 2, cz - 1],
      [ox, 2, cz + 1],
      [ox, 4, cz + 1],
    ], IRON_EDGE, 0, 'forged_metal');
    // Rust accent beneath ring contact
    g.set(px, 2, cz, IRON_RUST, 'stone');
  }

  return finish(id, g, ctx, {
    entryId,
    spec,
    fluidContainers: Object.freeze([]),
    fluidSources: Object.freeze([]),
  });
}

export function buildVisual(ctx = {}) {
  return build(entryId, ctx);
}

export default build;
