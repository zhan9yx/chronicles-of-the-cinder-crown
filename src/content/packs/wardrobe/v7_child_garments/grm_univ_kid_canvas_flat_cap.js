/**
 * @file src/content/packs/wardrobe/v7_child_garments/grm_univ_kid_canvas_flat_cap.js
 * V7-PRESET-03 Slice 4: Child Canvas Flat Cap (童装小报童鸭舌帽).
 * Rule #11 pure-human clamp: allowedRaces strictly ['human'].
 * Front visor faces +Z.
 */
import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'grm_univ_kid_canvas_flat_cap';
export const VOXEL_SIZE = 0.03125;

const SLOT = 'headwear';
const MATERIAL_KEYS = Object.freeze(['fabric', 'brass']);
const FIT_SPEC = Object.freeze({ proportionClass: 'child_head', shortBrim: true });
export const allowedAgeCohorts = Object.freeze(['child']);
export const allowedSexes = Object.freeze(['male', 'unisex']);
export const allowedRaces = Object.freeze(['human']);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['garment', SLOT, 'v7_preset', 'teardown_v7_option3']),
    mounts: Object.freeze([SLOT]),
  }),
});

export const garmentMeta = Object.freeze({
  id: ITEM_ID,
  slot: SLOT,
  hostSlot: SLOT,
  targetStandard: 'teardown_v7_option3',
  fitSpec: FIT_SPEC,
  allowedAgeCohorts,
  allowedSexes,
  allowedRaces,
  requiredBones: Object.freeze(['head']),
  bodyMask: Object.freeze(['scalp_crown']),
  shellOffsetMeters: 0.012,
  clearanceByRegion: Object.freeze({ primary: 0.014, trim: 0.016 }),
});

export const GARMENT_DESCRIPTOR = garmentMeta;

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

function canvasShade(x, y, z, panel, isBrim) {
  const n = Math.sin(x * 1.1 + y * 0.9 + z * 1.0) * 0.5 + 0.5;
  const dark = isBrim ? 0x384651 : 0x465765;
  const mid = isBrim ? 0x4f6170 : 0x627788;
  const light = isBrim ? 0x697d8e : 0x849aa9;
  let c = mixHex(dark, mid, clamp(0.25 + n * 0.42 + panel * 0.25, 0, 1));
  c = mixHex(c, light, clamp((y / 8) * 0.52 + panel * 0.22 - 0.14, 0, 1));
  return c;
}

function brassShade(x, y, z) {
  const n = Math.sin(x * 1.7 + y * 1.5 + z * 1.8) * 0.5 + 0.5;
  return mixHex(0x9d7728, 0xe3bb5a, clamp(n * 0.7 + 0.2, 0, 1));
}

function buildItemGrid() {
  const W = 12;
  const H = 9;
  const D = 15;
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));

  const cx = 5.5;
  const cz = 5.6;

  // Grounded elliptical headband at y = 0..1 with open hollow cranial interior
  for (let y = 0; y <= 1; y++) {
    for (let z = 0; z < 11; z++) {
      for (let x = 0; x < W; x++) {
        const dx = x - cx;
        const dz = z - cz;
        const rIn = Math.hypot(dx / 3.4, dz / 3.6);
        const rOut = Math.hypot(dx / 4.85, dz / 5.05);
        if (rIn >= 1.0 && rOut <= 1.0) {
          g.set(x, y, z, canvasShade(x, y, z, 0.15, true), 'fabric');
        }
      }
    }
  }

  // Smoothly domed 8-panel newsboy flat-cap crown sloping forward (+Z) across y = 2..7
  for (let y = 2; y <= 7; y++) {
    const t = (y - 2) / 5; // 0..1
    const shiftZ = (1 - t * 0.55) * 0.95; // full forward drape at y=2..4, centering near apex
    // Smooth ellipsoidal dome taper eliminating any flat circular lid
    const dome = Math.sqrt(Math.max(0.08, 1.0 - Math.pow(Math.max(0, (y - 2.8) / 4.6), 2)));
    const puff = y <= 3 ? 1.04 : 1.0;
    const rxOut = 5.35 * dome * puff;
    const rzOut = 5.85 * dome * puff;
    const rxIn = y <= 4 ? Math.max(1.6, 3.35 - (y - 2) * 0.55) : -1;
    const rzIn = y <= 4 ? Math.max(1.8, 3.55 - (y - 2) * 0.55) : -1;

    for (let z = 0; z < 13; z++) {
      for (let x = 0; x < W; x++) {
        const dx = x - cx;
        const dz = z - (cz + shiftZ);
        const ang = Math.atan2(dz, dx);
        const panelLobe = Math.abs(Math.sin(ang * 4.0));
        const seamRecess = (1 - panelLobe) * 0.16 * (1 - t * 0.6);
        const rOut = Math.hypot(dx / Math.max(1.2, rxOut - seamRecess), dz / Math.max(1.3, rzOut - seamRecess));
        const rIn = rxIn > 0 ? Math.hypot(dx / rxIn, dz / rzIn) : 2.0;
        if (rOut <= 1.0 && rIn >= 1.0) {
          g.set(x, y, z, canvasShade(x, y, z, panelLobe, false), 'fabric');
        }
      }
    }
  }

  // Curved stiff forward visor (+Z) at y = 0..2 arching gently across front brow
  for (let z = 9; z <= 14; z++) {
    const t = (z - 9) / 5;
    const halfW = 4.65 - t * 1.85;
    for (let x = 1; x <= 10; x++) {
      const dx = Math.abs(x - cx);
      if (dx <= halfW) {
        const archY = (dx <= 2.4 && z <= 12) ? 1 : 0;
        g.set(x, archY, z, canvasShade(x, archY, z, 0.4, true), 'fabric');
        if (archY === 1 && (dx >= halfW - 0.9 || z <= 10)) {
          g.set(x, 0, z, canvasShade(x, 0, z, 0.18, true), 'fabric');
        }
      }
    }
  }

  // +1v proud brass top-button at crown apex (y = 8), front visor snap & temple rivets
  g.set(5, 8, 6, brassShade(5, 8, 6), 'brass');
  g.set(6, 8, 6, brassShade(6, 8, 6), 'brass');
  g.set(5, 2, 12, brassShade(5, 2, 12), 'brass');
  g.set(6, 2, 12, brassShade(6, 2, 12), 'brass');
  g.set(1, 1, 6, brassShade(1, 1, 6), 'brass');
  g.set(10, 1, 6, brassShade(10, 1, 6), 'brass');

  g.pruneFloatingVoxels();
  return g;
}

function downsample2x(src) {
  const nx = Math.max(2, Math.ceil(src.dimX / 2));
  const ny = Math.max(2, Math.ceil(src.dimY / 2));
  const nz = Math.max(2, Math.ceil(src.dimZ / 2));
  const dst = grid(nx, ny, nz, src.voxelSizeMeters * 2);
  dst.materialKeys = [...MATERIAL_KEYS];
  dst._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));
  for (let y = 0; y < ny; y++) for (let z = 0; z < nz; z++) for (let x = 0; x < nx; x++) {
    let hex = 0, mat = MATERIAL_KEYS[0], best = -1;
    for (let oy = 0; oy < 2; oy++) for (let oz = 0; oz < 2; oz++) for (let ox = 0; ox < 2; ox++) {
      const sx = x * 2 + ox, sy = y * 2 + oy, sz = z * 2 + oz;
      if (sx >= src.dimX || sy >= src.dimY || sz >= src.dimZ) continue;
      const c = src.get(sx, sy, sz); if (!c) continue;
      const mk = src.materialKeys[(c >>> 24) - 1] || MATERIAL_KEYS[0];
      const sc = (mk === 'brass' ? 4 : 1) + oy;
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
  const g0 = buildItemGrid();
  const targetGrid = isLod1 ? downsample2x(g0) : g0;
  if (typeof opts?.inspectGrid === 'function') opts.inspectGrid(targetGrid);
  return finish(id, targetGrid, { ...opts, lodLevel: 0, lod: 0 }, {
    category: 'garment',
    slot: SLOT,
    targetStandard: 'teardown_v7_option3',
    voxelSizeMeters: targetGrid.voxelSizeMeters,
    materialKeys: MATERIAL_KEYS,
    garmentMeta,
    GARMENT_DESCRIPTOR,
    atomicSpec,
  });
}

export function buildVisual(opts = {}) { return build(ITEM_ID, opts); }
export function createInstance(ctx = {}) { return buildVisual(ctx); }

export const entry = Object.freeze({
  id: ITEM_ID,
  itemId: ITEM_ID,
  packId: 'pack_wardrobe_v7_child_garments',
  name: '童装小报童鸭舌帽',
  nameEn: 'Child Canvas Flat Cap',
  category: 'garment',
  slot: SLOT,
  hostSlot: SLOT,
  targetStandard: 'teardown_v7_option3',
  voxelSizeMeters: VOXEL_SIZE,
  fitSpec: FIT_SPEC,
  materialKeys: MATERIAL_KEYS,
  allowedAgeCohorts,
  allowedSexes,
  allowedRaces,
  atomicSpec,
  garmentMeta,
  GARMENT_DESCRIPTOR,
  build,
  buildVisual,
  createInstance,
});

export const ASSET_ENTRY = entry;
export const ENTRIES = Object.freeze([entry]);
export default entry;
