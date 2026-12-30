import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

const ID = 'int_d03_noble_velvet_wingback_armchair';
const PACK_ID = 'pack_furnishings_int_d03_lighting_hearth_seating';
const PITCH = 0.0625;
const MATERIAL_KEYS = Object.freeze(['timber', 'fabric', 'brass']);
const MAT_PRIORITY = Object.freeze({ brass: 3, timber: 2, fabric: 1 });

function hash3(x, y, z, s = 0) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647 + s * 1274126177) | 0;
  h = ((h ^ (h >>> 13)) * 1274126177) | 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function shade(hex, k) {
  const r = Math.max(0, Math.min(255, Math.round(((hex >> 16) & 255) * k)));
  const g = Math.max(0, Math.min(255, Math.round(((hex >> 8) & 255) * k)));
  const b = Math.max(0, Math.min(255, Math.round((hex & 255) * k)));
  return (r << 16) | (g << 8) | b;
}

function mixHex(a, b, t) {
  const u = Math.max(0, Math.min(1, t));
  const ar = (a >> 16) & 255, ag = (a >> 8) & 255, ab = a & 255;
  const br = (b >> 16) & 255, bg = (b >> 8) & 255, bb = b & 255;
  return (Math.round(ar + (br - ar) * u) << 16) | (Math.round(ag + (bg - ag) * u) << 8) | Math.round(ab + (bb - ab) * u);
}

function downsampleLod1(g0) {
  const W = Math.max(1, Math.ceil(g0.dimX / 2));
  const H = Math.max(1, Math.ceil(g0.dimY / 2));
  const D = Math.max(1, Math.ceil(g0.dimZ / 2));
  const g1 = grid(W, H, D, g0.voxelSizeMeters * 2);
  for (let y = 0; y < H; y += 1) {
    for (let z = 0; z < D; z += 1) {
      for (let x = 0; x < W; x += 1) {
        let bestPri = -1;
        let bestCol = 0;
        let bestMat = null;
        for (let dy = 0; dy < 2; dy += 1) {
          for (let dz = 0; dz < 2; dz += 1) {
            for (let dx = 0; dx < 2; dx += 1) {
              const sx = x * 2 + dx;
              const sy = y * 2 + dy;
              const sz = z * 2 + dz;
              if (sx < g0.dimX && sy < g0.dimY && sz < g0.dimZ) {
                const v = g0.get(sx, sy, sz);
                if (v !== 0) {
                  const mk = g0.materialKeys[((v >>> 24) & 0xff) - 1] || null;
                  const pri = MAT_PRIORITY[mk] || 0;
                  if (pri > bestPri) {
                    bestPri = pri;
                    bestCol = v & 0xffffff;
                    bestMat = mk;
                  }
                }
              }
            }
          }
        }
        if (bestMat) g1.set(x, y, z, bestCol, bestMat);
      }
    }
  }
  g1.pruneFloatingVoxels();
  return g1;
}

export const VOXEL_SIZE = PITCH;
export const CATEGORY = 'furnishing';

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    mounts: Object.freeze(['floor']),
    tags: Object.freeze(['furnishing', 'interior', 'floor']),
  }),
});

export const furnishingMeta = Object.freeze({
  id: ID,
  packId: PACK_ID,
  displayNameZh: '贵族天鹅绒高背扶手椅',
  displayNameEn: 'Noble Velvet Wingback Armchair',
  worldRole: 'seat',
  voxelPitchM: PITCH,
  dryShell: true,
  dryShellOnly: true,
  materialKeys: MATERIAL_KEYS,
  interiorPlacement: Object.freeze({
    mountType: 'floor_flat',
    wallClearanceM: 0.2,
    roomTypes: Object.freeze(['parlor', 'study', 'manor_hall']),
    cultures: Object.freeze(['morningstar']),
    wealthTiers: Object.freeze([3]),
    roomCustomizerKind: null,
    surfaceSlots: Object.freeze(['floor_center']),
  }),
  worldTags: Object.freeze(['furnishing', 'seat', 'interior', 'seating_furniture', 'kingdom_morningstar', 'floor']),
});

function buildGrid() {
  const sx = 14, sy = 18, sz = 14;
  const g = grid(sx, sy, sz, PITCH);
  const cx = 6.5;

  const setWalnut = (x, y, z, baseHex = 0x4b2f1d, seed = 1) => {
    const n = 0.9 + hash3(x, y, z, seed) * 0.2;
    g.set(x, y, z, shade(baseHex, n), 'timber');
  };

  const setVelvet = (x, y, z, baseHex = 0x7b1e29, seed = 11) => {
    const n = 0.9 + hash3(x, y, z, seed) * 0.2;
    g.set(x, y, z, shade(baseHex, n), 'fabric');
  };

  const setBrass = (x, y, z, baseHex = 0xd2a74d) => {
    const n = 0.9 + hash3(x, y, z, 29) * 0.2;
    g.set(x, y, z, shade(baseHex, n), 'brass');
  };

  // 4 carved dark-walnut cabriole legs (y=0..4)
  const legXs = [2, 11];
  const legZs = [2, 11];
  for (const lx of legXs) {
    for (const lz of legZs) {
      const sgnX = lx < cx ? -1 : 1;
      const sgnZ = lz < 7 ? -1 : 1;
      // Foot pad at y=0
      setWalnut(lx, 0, lz, 0x3b2314, 2);
      setBrass(lx, 0, lz + (lz > 7 ? 0 : 0), 0xbd9440);
      // Slight cabriole curve outward at knee y=3
      setWalnut(lx, 1, lz, 0x4b2e1b, 3);
      setWalnut(lx, 2, lz, 0x56351f, 4);
      setWalnut(lx, 3, lz, 0x5c3922, 5);
      setWalnut(lx + sgnX, 3, lz, 0x492c19, 6);
      setWalnut(lx, 3, lz + sgnZ, 0x492c19, 7);
      setWalnut(lx, 4, lz, 0x452a18, 8);
    }
  }

  // Carved walnut seat apron frame (y=4..5)
  for (let z = 2; z <= 11; z += 1) {
    for (let x = 2; x <= 11; x += 1) {
      const isEdge = x === 2 || x === 11 || z === 2 || z === 11;
      setWalnut(x, 4, z, isEdge ? 0x432817 : 0x382112, 9);
      if (isEdge) setWalnut(x, 5, z, 0x53331e, 10);
    }
  }

  // Brass nailhead trim along front & side lower apron (y=5)
  for (let x = 3; x <= 10; x += 2) setBrass(x, 5, 11, 0xd8b15a);
  for (let z = 3; z <= 10; z += 2) {
    setBrass(2, 5, z, 0xc89e46);
    setBrass(11, 5, z, 0xc89e46);
  }

  // Plush crimson velvet seat cushion (y=5..7, crowned center at y=7)
  for (let z = 3; z <= 11; z += 1) {
    for (let x = 3; x <= 10; x += 1) {
      const isEdge = x === 3 || x === 10 || z === 3 || z === 11;
      const crown = !isEdge && z <= 10 && x >= 4 && x <= 9;
      setVelvet(x, 5, z, 0x671720, 12);
      setVelvet(x, 6, z, isEdge ? 0x711a25 : 0x8b2330, 13);
      if (crown) {
        const plush = mixHex(0x88212e, 0xa22c3b, 1 - Math.hypot(x - cx, z - 7) / 4.5);
        setVelvet(x, 7, z, plush, 14);
      }
    }
  }

  // Rolled armrests (left x=1..2, right x=11..12, z=3..10, y=6..10) facing +Z
  for (const side of [0, 1]) {
    const xInner = side === 0 ? 2 : 11;
    const xOuter = side === 0 ? 1 : 12;
    for (let z = 3; z <= 10; z += 1) {
      for (let y = 6; y <= 9; y += 1) {
        setVelvet(xInner, y, z, y === 9 ? 0x992836 : 0x781c27, 16 + side);
        if (y >= 7 && z >= 3 && z <= 10) {
          setVelvet(xOuter, y, z, y === 9 ? 0x8d2331 : 0x661620, 18 + side);
        }
      }
      // Rolled cushion top lip along arm
      if (z >= 4 && z <= 10) {
        setVelvet(xOuter, 9, z, 0x9c2a38, 20 + side);
      }
    }
    // Walnut front scrolled arm knuckle & brass nailhead border facing +Z
    for (let y = 6; y <= 9; y += 1) {
      setWalnut(xInner, y, 11, 0x4f311d, 22 + side);
      if (y % 2 === 1) setBrass(xOuter, y, 10, 0xd4aa52);
    }
  }

  // High tufted wingback backrest (z=1..3, y=6..17) with domed noble crest
  for (let y = 6; y <= 17; y += 1) {
    const topCurve = y >= 15 ? Math.max(0, y - 14) : 0;
    const xMin = 2 + topCurve;
    const xMax = 11 - topCurve;
    for (let x = xMin; x <= xMax; x += 1) {
      const isBorder = x === xMin || x === xMax || y === 17;
      // Solid mahogany/walnut outer rear shell at z=1
      setWalnut(x, y, 1, isBorder ? 0x573620 : 0x432817, 25);
      // Crimson velvet inner face at z=2..3 with diamond button-tufting!
      const isTuft = (x === 5 || x === 8) && (y === 10 || y === 13);
      const base = isTuft ? 0x4f1018 : mixHex(0x7c1d28, 0x9e2937, (y - 6) / 11);
      setVelvet(x, y, 2, base, 27);
      if (y >= 7 && y <= 15 && x >= 3 && x <= 10) {
        setVelvet(x, y, 3, isTuft ? 0x58131c : shade(base, 1.05), 29);
      }
      if (isTuft) {
        setBrass(x, y, 3, 0xdcb45c); // Brass tuft buttons
      }
      // Subtle brass crest studs along arched top rim
      if (y === 17 && x % 2 === 0) {
        setBrass(x, y, 2, 0xdcb55f);
      }
    }
  }

  // Forward-wrapping side ear-wings (y=10..16, z=3..6 on x=2 & x=11)
  for (const side of [0, 1]) {
    const xWing = side === 0 ? 2 : 11;
    const xOuter = side === 0 ? 1 : 12;
    for (let y = 10; y <= 16; y += 1) {
      const zReach = y <= 13 ? 6 : (y === 14 ? 5 : 4);
      for (let z = 3; z <= zReach; z += 1) {
        const isFrontLip = z === zReach;
        setVelvet(xWing, y, z, isFrontLip ? 0x9b2a38 : 0x7a1c27, 31 + side);
        if (z <= zReach - 1 && y >= 11 && y <= 15) {
          setVelvet(xOuter, y, z, 0x62161f, 33 + side);
        }
        if (isFrontLip && y % 2 === 0) {
          setBrass(xWing, y, z + 1 <= 7 ? z : z, 0xd6ae57);
        }
      }
    }
  }

  g.pruneFloatingVoxels();
  return g;
}

export function build(idOrOpts = ID, maybeOpts = {}, maybeCtx = {}) {
  const id = typeof idOrOpts === 'string' ? idOrOpts : ID;
  const opts = typeof idOrOpts === 'string' ? (maybeOpts || {}) : (idOrOpts || {});
  const ctx = typeof idOrOpts === 'string' ? (maybeCtx || opts) : (maybeOpts || opts);
  const lodLevel = opts?.lodLevel ?? opts?.lod ?? ctx?.lodLevel ?? 0;
  const g0 = buildGrid();
  const g = lodLevel >= 1 ? downsampleLod1(g0) : g0;
  if (typeof opts?.inspectGrid === 'function') opts.inspectGrid(g);
  if (typeof ctx?.inspectGrid === 'function' && ctx.inspectGrid !== opts?.inspectGrid) ctx.inspectGrid(g);
  const handle = finish(id, g, { ...opts, lodLevel: 0, lod: 0 }, {
    category: CATEGORY,
    voxelSizeMeters: g.voxelSizeMeters,
    materialKeys: MATERIAL_KEYS,
    atomicSpec,
    furnishingMeta,
  });
  return { ...handle, grid: g, furnishingMeta };
}

export const buildVisual = build;
export const createInstance = build;

export const entry = Object.freeze({
  ...furnishingMeta,
  atomicSpec,
  furnishingMeta,
  build,
  buildVisual,
  createInstance,
});

export const ASSET_ENTRY = entry;
export const ENTRIES = Object.freeze([entry]);
export default entry;
