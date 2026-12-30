/**
 * @file src/content/packs/furnishings/int_d01_rugs_curtains_tapestries/int_d01_tavern_plaid_window_curtain.js
 * INT-D01 Slice W4: Tavern Plaid Window Curtains (opaque-pleat upgraded).
 */
import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'int_d01_tavern_plaid_window_curtain';
export const VOXEL_SIZE = 0.03125;
export const CATEGORY = 'furnishing';
export const displayNameZh = '酒馆格纹双开窗帘';
export const displayNameEn = 'Tavern Plaid Window Curtains';

const MATERIAL_KEYS = Object.freeze(['fabric', 'timber', 'iron']);

export const interiorPlacement = Object.freeze({
  mountType: 'wall_mounted',
  wallClearanceM: 0.03,
  roomTypes: Object.freeze(['tavern', 'inn_room']),
  cultures: Object.freeze(['morningstar', 'universal']),
  wealthTiers: Object.freeze([1, 2]),
  roomCustomizerKind: null,
  surfaceSlots: Object.freeze(['wall_mid', 'wall_upper']),
});

export const worldTags = Object.freeze([
  'furnishing',
  'decoration',
  'interior',
  'curtain',
  'kingdom_morningstar',
  'universal',
  'wall',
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

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function mixHex(c0, c1, t) {
  const u = clamp(t, 0, 1);
  const r = Math.round(((c0 >> 16) & 255) * (1 - u) + ((c1 >> 16) & 255) * u);
  const g = Math.round(((c0 >> 8) & 255) * (1 - u) + ((c1 >> 8) & 255) * u);
  const b = Math.round((c0 & 255) * (1 - u) + (c1 & 255) * u);
  return (r << 16) | (g << 8) | b;
}

function fillPleatColumn(g, x, y, z0, prevZ0, minZ, maxZ, col, mat) {
  const zLo = clamp(prevZ0 === null ? z0 : Math.min(z0, prevZ0), minZ, maxZ);
  const zHi = clamp((prevZ0 === null ? z0 : Math.max(z0, prevZ0)) + 1, minZ, maxZ);
  for (let z = zLo; z <= zHi; z++) {
    g.set(x, y, z, col, mat);
  }
}

function tartanShade(x, y, z, pleat) {
  const gx = ((x % 8) + 8) % 8;
  const gy = ((y % 8) + 8) % 8;
  const isRed = gx < 4 || gy < 4;
  const isOchre = gx === 5 || gy === 5;
  const isForest = gx === 2 && gy === 2;
  let base;
  if (isForest) base = 0x264431;
  else if (isOchre) base = 0xc9963d;
  else if (isRed) base = 0x8d2d28;
  else base = 0x3a2a24;
  const weave = Math.sin(x * 1.6 + y * 1.2 + z * 1.4) * 0.5 + 0.5;
  const shade = clamp(0.68 + pleat * 0.36 + weave * 0.14, 0.55, 1.22);
  const r = clamp(Math.round(((base >> 16) & 255) * shade), 0, 255);
  const g = clamp(Math.round(((base >> 8) & 255) * shade), 0, 255);
  const b = clamp(Math.round((base & 255) * shade), 0, 255);
  return (r << 16) | (g << 8) | b;
}

function oakShade(x, y, z) {
  const grain = Math.sin(x * 0.8 + y * 2.1 + z * 1.3) * 0.5 + 0.5;
  return mixHex(0x523620, 0x8c623d, clamp(0.25 + grain * 0.65, 0, 1));
}

function ironShade(x, y, z) {
  const n = Math.sin(x * 1.9 + y * 1.7 + z * 1.5) * 0.5 + 0.5;
  return mixHex(0x282b2e, 0x565c62, clamp(0.28 + n * 0.55, 0, 1));
}

function buildGrid() {
  const W = 44; // 1.375m
  const H = 46; // 1.4375m
  const D = 9;  // 0.28125m real 3D relief
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));

  const rodY = 42;
  const rodZ = 4;

  // Turned oak curtain rod with finials
  for (let x = 1; x <= W - 2; x++) {
    const isFinial = x <= 2 || x >= W - 3;
    for (let dy = -1; dy <= 1; dy++) {
      for (let dz = -1; dz <= 1; dz++) {
        if (!isFinial && Math.abs(dy) + Math.abs(dz) > 1) continue;
        g.set(x, rodY + dy, rodZ + dz, oakShade(x, rodY + dy, rodZ + dz), 'timber');
      }
    }
  }

  // Wrought iron wall-mount brackets (-Z backplate to rod)
  for (const bx of [5, 22, 38]) {
    for (let z = 0; z <= rodZ; z++) {
      g.set(bx, rodY, z, ironShade(bx, rodY, z), 'iron');
      g.set(bx, rodY - 1, z, ironShade(bx, rodY - 1, z), 'iron');
    }
    for (let y = rodY - 3; y <= rodY + 2; y++) {
      g.set(bx, y, 0, ironShade(bx, y, 0), 'iron');
      g.set(bx + 1 <= W - 1 ? bx + 1 : bx, y, 0, ironShade(bx, y, 0), 'iron');
    }
  }

  // Wooden curtain rings threaded along the rod
  for (let rx = 4; rx <= W - 5; rx += 3) {
    if (rx >= 18 && rx <= 25 && rx % 2 === 1) continue;
    g.set(rx, rodY + 2, rodZ, oakShade(rx, rodY + 2, rodZ), 'timber');
    g.set(rx, rodY - 2, rodZ, oakShade(rx, rodY - 2, rodZ), 'timber');
    g.set(rx, rodY - 2, rodZ + 1, oakShade(rx, rodY - 2, rodZ + 1), 'timber');
    g.set(rx, rodY - 1, rodZ + 2, oakShade(rx, rodY - 1, rodZ + 2), 'timber');
    g.set(rx, rodY, rodZ + 2, oakShade(rx, rodY, rodZ + 2), 'timber');
    g.set(rx, rodY + 1, rodZ + 2, oakShade(rx, rodY + 1, rodZ + 2), 'timber');
  }

  // Continuous ruffled plaid valance bridging left & right (comps = 1, zero slits)
  let prevValZ = null;
  for (let x = 3; x <= W - 4; x++) {
    const wave = Math.sin(x * 0.55);
    const hemY = 34 + Math.round(Math.abs(Math.sin(((x - 3) / (W - 7)) * Math.PI * 3)) * 1.8);
    const zFold = clamp(5 + Math.round(wave * 1.35), 2, D - 2);
    const pleat = wave * 0.5 + 0.5;
    for (let y = hemY; y <= rodY - 1; y++) {
      fillPleatColumn(g, x, y, zFold, prevValZ, 2, D - 1, tartanShade(x, y, zFold, pleat), 'fabric');
    }
    g.set(x, rodY - 1, rodZ + 1, tartanShade(x, rodY - 1, rodZ + 1, pleat), 'fabric');
    prevValZ = zFold;
  }

  // Parted left & right tartan side panels with opaque bridged sinusoidal 3D vertical pleats grounded at y=0
  for (const side of [-1, 1]) {
    for (let y = 0; y <= rodY - 1; y++) {
      const tieDist = Math.abs(y - 16);
      const isTieBand = y >= 15 && y <= 17;
      const cinch = Math.exp(-(tieDist * tieDist) / 42);
      const innerX = side < 0
        ? Math.round(14 - cinch * 5.2 + (y < 16 ? (16 - y) * 0.1 : 0))
        : Math.round(W - 1 - 14 + cinch * 5.2 - (y < 16 ? (16 - y) * 0.1 : 0));
      const outerX = side < 0 ? 3 : W - 4;
      const xStart = Math.min(innerX, outerX);
      const xEnd = Math.max(innerX, outerX);

      let prevZ = null;
      for (let x = xStart; x <= xEnd; x++) {
        const u = (x - xStart) / Math.max(1, xEnd - xStart);
        const phase = u * Math.PI * 4.5 + (side < 0 ? 0.3 : -0.3);
        const wave = Math.sin(phase);
        const amp = 1.55 + cinch * 0.55;
        const z0 = clamp(Math.round(4.4 + wave * amp + cinch * 0.5), 1, D - 2);
        const pleat = wave * 0.5 + 0.5;
        const col = isTieBand
          ? mixHex(0x6e4f28, 0xc79a44, pleat * 0.7 + (y === 16 ? 0.2 : 0))
          : tartanShade(x, y, z0, pleat);
        fillPleatColumn(g, x, y, z0, prevZ, 1, D - 1, col, 'fabric');
        if (isTieBand) {
          g.set(x, y, clamp(z0 + 2, 1, D - 1), mixHex(0x7c592a, 0xd4a64a, pleat * 0.6), 'fabric');
        }
        prevZ = z0;
      }
      if (isTieBand) {
        const hx = side < 0 ? 3 : W - 4;
        for (let z = 0; z <= 5; z++) {
          g.set(hx, 16, z, ironShade(hx, 16, z), 'iron');
        }
      }
    }
  }

  g.pruneFloatingVoxels();
  return g;
}

function downsampleLod1(src) {
  const nx = Math.max(2, Math.ceil(src.dimX / 2));
  const ny = Math.max(2, Math.ceil(src.dimY / 2));
  const nz = Math.max(2, Math.ceil(src.dimZ / 2));
  const dst = grid(nx, ny, nz, VOXEL_SIZE * 2);
  dst.materialKeys = [...MATERIAL_KEYS];
  dst._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));
  for (let y = 0; y < ny; y++) for (let z = 0; z < nz; z++) for (let x = 0; x < nx; x++) {
    let hex = 0, mat = MATERIAL_KEYS[0], best = -1;
    for (let oy = 0; oy < 2; oy++) for (let oz = 0; oz < 2; oz++) for (let ox = 0; ox < 2; ox++) {
      const sx = x * 2 + ox, sy = y * 2 + oy, sz = z * 2 + oz;
      if (sx >= src.dimX || sy >= src.dimY || sz >= src.dimZ) continue;
      const c = src.get(sx, sy, sz); if (!c) continue;
      const mk = src.materialKeys[(c >>> 24) - 1] || MATERIAL_KEYS[0];
      const sc = (mk === 'iron' ? 7 : mk === 'timber' ? 5 : 1) + oz;
      if (sc > best) { best = sc; hex = c & 0xffffff; mat = mk; }
    }
    if (hex) dst.set(x, y, z, hex, mat);
  }
  dst.pruneFloatingVoxels();
  return dst;
}

export function build(idOrOpts = ITEM_ID, maybeOpts = {}, maybeCtx = {}) {
  const id = typeof idOrOpts === 'string' ? idOrOpts : ITEM_ID;
  const opts = typeof idOrOpts === 'object' && idOrOpts ? idOrOpts : { ...maybeCtx, ...maybeOpts };
  const isLod1 = Number(opts?.lodLevel ?? opts?.lod ?? 0) >= 1;
  const g0 = buildGrid();
  const targetGrid = isLod1 ? downsampleLod1(g0) : g0;
  if (typeof opts?.inspectGrid === 'function') opts.inspectGrid(targetGrid);
  return finish(id, targetGrid, { ...opts, lodLevel: 0, lod: 0 }, {
    category: CATEGORY,
    worldRole: 'decoration',
    voxelSizeMeters: targetGrid.voxelSizeMeters,
    materialKeys: MATERIAL_KEYS,
    interiorPlacement,
    worldTags,
    atomicSpec,
    furnishingMeta,
    dryShell: true,
    dryShellOnly: true,
  });
}

export function buildVisual(opts = {}) { return build(ITEM_ID, opts); }
export function createInstance(ctx = {}) { return buildVisual(ctx); }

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
