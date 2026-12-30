import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'int_d01_steppe_felt_arch_curtain';
export const VOXEL_SIZE = 0.03125;
export const CATEGORY = 'furnishing';
export const displayNameZh = '草原彩毡门拱挂帘';
export const displayNameEn = 'Steppe Patterned Felt Arch Curtain';

const MATERIAL_KEYS = Object.freeze(['fabric', 'timber', 'brass', 'fur']);

export const interiorPlacement = Object.freeze({
  mountType: 'wall_mounted',
  wallClearanceM: 0.04,
  roomTypes: Object.freeze(['lodge', 'inn_room', 'shop']),
  cultures: Object.freeze(['sunspire']),
  wealthTiers: Object.freeze([1, 2]),
  roomCustomizerKind: null,
  surfaceSlots: Object.freeze(['wall_mid', 'wall_upper']),
});

export const worldTags = Object.freeze([
  'furnishing', 'decoration', 'interior', 'curtain',
  'neutral_steppe_nomad_khanate', 'wall',
]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    mounts: Object.freeze(['wall']),
    tags: worldTags,
  }),
});

export const furnishingMeta = Object.freeze({
  id: ITEM_ID,
  itemId: ITEM_ID,
  packId: 'pack_furnishings_int_d01_rugs_curtains_tapestries',
  name: displayNameZh,
  nameEn: displayNameEn,
  displayNameZh,
  displayNameEn,
  category: CATEGORY,
  worldRole: 'decoration',
  voxelPitchM: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  materialKeys: MATERIAL_KEYS,
  interiorPlacement,
  worldTags,
  dryShell: true,
  dryShellOnly: true,
});

function clamp(v, lo, hi) { return v < lo ? lo : (v > hi ? hi : v); }
function rgb(hex, dr, dg, db) {
  const r = clamp(((hex >>> 16) & 255) + Math.round(dr), 0, 255);
  const g = clamp(((hex >>> 8) & 255) + Math.round(dg), 0, 255);
  const b = clamp((hex & 255) + Math.round(db), 0, 255);
  return (r << 16) | (g << 8) | b;
}

function buildGrid() {
  const W = 44, H = 64, D = 8;
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));

  const cx = 21.5;
  const rodY = 58;

  // -Z wall-mount timber brackets
  for (const bx of [6, 37]) {
    for (let y = 55; y <= 61; y++) {
      g.set(bx, y, 0, rgb(0x4a2f1d, (y - 58) * 5, 2, -2), 'timber');
      g.set(bx, y, 1, rgb(0x5d3d26, (y - 58) * 5, 2, -2), 'timber');
    }
    g.set(bx, rodY, 2, rgb(0x6e492e, 8, 4, 0), 'timber');
  }

  // Carved timber crossbar rod + stepped brass finial caps
  for (let x = 2; x <= 41; x++) {
    for (let y = 57; y <= 59; y++) {
      for (let z = 2; z <= 4; z++) {
        if ((y === 57 || y === 59) && (z === 2 || z === 4)) continue;
        const grain = ((x * 3 + y * 5) % 5 - 2) * 5;
        g.set(x, y, z, rgb(0x684227, grain + (y - 58) * 6, grain * 0.7, grain * 0.4), 'timber');
      }
    }
  }
  for (const side of [-1, 1]) {
    const startX = side < 0 ? 1 : 42;
    for (let i = 0; i <= 1; i++) {
      const fx = startX + side * i;
      const r = i === 0 ? 2 : 1;
      for (let dy = -r; dy <= r; dy++) {
        for (let dz = -1; dz <= 1; dz++) {
          if (Math.abs(dy) + Math.abs(dz) > r + 1) continue;
          g.set(fx, rodY + dy, 3 + dz, rgb(0xc89a3d, 10 - i * 4, 8, -4), 'brass');
        }
      }
    }
  }

  // Brass hanging rings connecting rod to curtain valance
  for (let x = 6; x <= 37; x += 3) {
    g.set(x, 57, 4, rgb(0xd4aa4a, 10, 8, 0), 'brass');
    g.set(x, 56, 4, rgb(0xd4aa4a, 10, 8, 0), 'brass');
    g.set(x, 55, 4, rgb(0xb88c34, 4, 2, -2), 'brass');
    g.set(x, 55, 5, rgb(0xc89a3d, 6, 4, 0), 'brass');
    g.set(x + 1, 56, 3, rgb(0xa67c2c, 0, 0, -2), 'brass');
  }

  // Continuous scalloped upper valance across entire doorway width (no isolated icicle strips)
  for (let x = 4; x <= 39; x++) {
    const scallop = Math.round(Math.sin((x - 4) * Math.PI / 6) * 2.0 + 2.0);
    const hemY = 47 + scallop;
    for (let y = hemY; y <= 55; y++) {
      const zFold = 4 + (Math.round(Math.sin((x - 4) * 0.45) * 0.7) > 0 ? 1 : 0);
      const isDiamond = ((x + y) % 6 === 0) || ((x - y + 60) % 6 === 0);
      const c = y <= hemY + 1
        ? rgb(0xd4a442, 8, 6, 0)
        : (isDiamond ? rgb(0xdc9a34, 12, 6, -4) : rgb(0x8e2c22, ((x + y) % 2) * 8 - 4, 0, 0));
      g.set(x, y, zFold, c, 'fabric');
      g.set(x, y, zFold + 1, rgb(c, 6, 4, 2), 'fabric');
    }
  }

  // Grounded twin parted nomadic felt arch drapes with >= 2v opaque sinusoidal pleats
  for (const side of [-1, 1]) {
    let prevZ = 3;
    for (let y = 0; y <= 54; y++) {
      // Smooth curved arch opening that widens toward the bottom
      const t = clamp((48 - y) / 48, 0, 1);
      const innerEdge = y >= 48
        ? Math.round(cx + side * 0.5)
        : Math.round(cx + side * (2 + Math.pow(t, 0.78) * 9.5));
      const xStart = side < 0 ? 4 : Math.min(39, innerEdge);
      const xEnd = side < 0 ? Math.max(4, innerEdge) : 39;

      // Subtle tie-back cinch near y = 20..24
      const cinch = Math.exp(-Math.pow((y - 22) / 4.2, 2)) * 1.4;

      for (let x = xStart; x <= xEnd; x++) {
        const pleatPhase = (x - (side < 0 ? 4 : 28)) * 0.62;
        const zRaw = 3 + Math.round(Math.sin(pleatPhase) * 1.15 + cinch * 0.45);
        const zFold = clamp(zRaw, 2, 5);
        const distInner = Math.abs(x - innerEdge);
        const isEdgeTrim = distInner <= 1;
        const isOuterHem = (side < 0 ? x <= 5 : x >= 38);
        const isSteppeBand = (y >= 10 && y <= 16) || (y >= 32 && y <= 37);
        const isBottomFur = y <= 3;

        let baseColor = 0x9c3224; // steppe crimson felt
        let mat = 'fabric';
        const weave = ((x * 2 + y * 3) % 3 - 1) * 7;

        if (isBottomFur) {
          baseColor = ((x + y) % 2 === 0) ? 0xd8c8b0 : 0xbca68a;
          mat = 'fur';
        } else if (isEdgeTrim || isOuterHem) {
          baseColor = 0x26626a; // turquoise felt border
          if ((y % 4 === 0) && distInner === 0) {
            baseColor = 0xd6a640;
            mat = 'brass';
          }
        } else if (isSteppeBand) {
          const motif = Math.abs(((x % 8) - 3.5)) + Math.abs(((y % 6) - 2.5));
          if (motif <= 2.4) baseColor = 0xe8b848; // ochre gold diamond
          else if (motif <= 3.8) baseColor = 0x2c6e72; // teal halo
          else baseColor = 0xf0e0c4; // cream felt stripe
        } else {
          // Subtle diagonal felt stripe texture
          const diag = (x + y) % 7 === 0;
          baseColor = diag ? 0xb4482a : 0x8e2a20;
        }

        const c = rgb(baseColor, weave + (zFold - 3) * 8, weave * 0.7, weave * 0.5);
        // >= 2 voxels thick in Z so pleats are completely opaque
        g.set(x, y, zFold, c, mat);
        g.set(x, y, zFold + 1, rgb(c, 5, 3, 2), mat);
        // Bridge steep Z transitions between adjacent columns
        if (x > xStart && Math.abs(zFold - prevZ) > 1) {
          const loZ = Math.min(zFold, prevZ);
          const hiZ = Math.max(zFold, prevZ);
          for (let bz = loZ; bz <= hiZ; bz++) {
            g.set(x, y, bz, c, mat);
          }
        }
        prevZ = zFold;
      }

      // Tie-back brass ring clasp + leather-look fur tuft at y = 21..23
      if (y >= 21 && y <= 23) {
        const tieX = side < 0 ? Math.max(4, innerEdge) : Math.min(39, innerEdge);
        g.set(tieX, y, 6, rgb(0xd4a644, 10, 8, -2), 'brass');
        g.set(tieX + side, y, 5, rgb(0xb88c34, 4, 2, -2), 'brass');
        if (y === 22) {
          g.set(tieX + side * 2, y, 5, rgb(0xc8b296, 4, 2, 0), 'fur');
        }
      }
    }
  }

  g.pruneFloatingVoxels();
  return g;
}

function downsampleLod1(src, pitch) {
  const nx = Math.max(1, Math.ceil(src.dimX / 2));
  const ny = Math.max(1, Math.ceil(src.dimY / 2));
  const nz = Math.max(1, Math.ceil(src.dimZ / 2));
  const dst = grid(nx, ny, nz, pitch);
  dst.materialKeys = [...src.materialKeys];
  dst._matIndexByKey = new Map(src.materialKeys.map((k, i) => [k, i + 1]));
  const prioMap = { fabric: 1, fur: 2, timber: 3, brass: 4 };
  for (let y = 0; y < ny; y++) {
    for (let z = 0; z < nz; z++) {
      for (let x = 0; x < nx; x++) {
        let best = 0, bestP = -1;
        for (let oy = 0; oy < 2; oy++) for (let oz = 0; oz < 2; oz++) for (let ox = 0; ox < 2; ox++) {
          const sx = x * 2 + ox, sy = y * 2 + oy, sz = z * 2 + oz;
          if (sx < src.dimX && sy < src.dimY && sz < src.dimZ) {
            const v = src.cells[sy * src.dimX * src.dimZ + sz * src.dimX + sx];
            if (v) {
              const mk = src.materialKeys[((v >>> 24) & 0xff) - 1] || 'fabric';
              const p = prioMap[mk] || 1;
              if (p > bestP) { bestP = p; best = v; }
            }
          }
        }
        if (best) {
          const mk = src.materialKeys[((best >>> 24) & 0xff) - 1] || 'fabric';
          dst.set(x, y, z, best & 0xffffff, mk);
        }
      }
    }
  }
  return dst;
}

export function build(idOrOpts = ITEM_ID, maybeOpts = {}, maybeCtx = {}) {
  const id = typeof idOrOpts === 'string' ? idOrOpts : ITEM_ID;
  const opts = typeof idOrOpts === 'string' ? (maybeOpts || {}) : (idOrOpts || {});
  const ctx = typeof idOrOpts === 'string' ? (maybeCtx || opts) : (maybeOpts || opts);
  const lodLevel = opts?.lodLevel ?? opts?.lod ?? ctx?.lodLevel ?? 0;
  const g0 = buildGrid();
  const g = lodLevel >= 1 ? downsampleLod1(g0, VOXEL_SIZE * 2) : g0;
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
export function buildVisual(opts = {}) { return build(ITEM_ID, opts); }
export function createInstance(opts = {}) { return build(ITEM_ID, opts); }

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
