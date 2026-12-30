import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'prop_univ_wood_mug_turned';
export const VOXEL_SIZE = 0.00625;
export const dryShell = true;
export const dryShellOnly = true;
export const initialVolumeLiters = 0;
export const defaultRecipe = 'amber_tavern_ale';
export const fluidContainers = Object.freeze([
  {
    "id": "primary_cavity",
    "shape": "cylinder",
    "capacity_ml": 350,
    "closedShell": true,
    "initialMass": 0,
    "initialVolumeLiters": 0,
    "rim_y": 0.13125,
    "min": [
      -0.05,
      0.01875,
      -0.05
    ],
    "max": [
      0.05,
      0.125,
      0.05
    ],
    "defaultRecipe": "amber_tavern_ale"
  }
].map((c) => Object.freeze(c)));

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['prop', 'common_everyday', 'wood_tableware']),
    mounts: Object.freeze(['hand_r', 'surface']),
  }),
});

export const furnishingMeta = Object.freeze({
  category: 'prop',
  subKind: 'wood_tableware',
  dryShell: true,
  dryShellOnly: true,
  initialVolumeLiters: 0,
  defaultRecipe: 'amber_tavern_ale',
  fluidContainers,
});

const ALLOWED_MATERIALS = Object.freeze(["timber", "endgrain"]);

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function hash3(x, y, z, seed = 17) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function mixHex(a, b, t) {
  const k = clamp(t, 0, 1);
  const ar = (a >> 16) & 255, ag = (a >> 8) & 255, ab = a & 255;
  const br = (b >> 16) & 255, bg = (b >> 8) & 255, bb = b & 255;
  return (Math.round(ar + (br - ar) * k) << 16) | (Math.round(ag + (bg - ag) * k) << 8) | Math.round(ab + (bb - ab) * k);
}

function createCleanGrid(w, h, d, vs) {
  const g = grid(w, h, d, vs);
  const primary = ALLOWED_MATERIALS[0];
  g.materialKeys = [primary];
  g._matIndexByKey = new Map([[primary, 1]]);
  return g;
}

function downsampleLod1(src) {
  const nw = Math.max(1, Math.ceil(src.dimX / 2));
  const nh = Math.max(1, Math.ceil(src.dimY / 2));
  const nd = Math.max(1, Math.ceil(src.dimZ / 2));
  const dst = createCleanGrid(nw, nh, nd, src.voxelSizeMeters * 2);
  const dx = src.dimX, dz = src.dimZ, dy = src.dimY;
  for (let y = 0; y < nh; y++) {
    for (let z = 0; z < nd; z++) {
      for (let x = 0; x < nw; x++) {
        let pickRgb = 0;
        let pickMat = null;
        let bestCount = 0;
        const matCounts = new Map();
        for (let oy = 0; oy < 2; oy++) {
          const sy = y * 2 + oy;
          if (sy >= dy) continue;
          for (let oz = 0; oz < 2; oz++) {
            const sz = z * 2 + oz;
            if (sz >= dz) continue;
            for (let ox = 0; ox < 2; ox++) {
              const sx = x * 2 + ox;
              if (sx >= dx) continue;
              const v = src.cells[sx + sz * dx + sy * dx * dz];
              if (!v) continue;
              const mId = v >>> 24;
              if (!mId) continue;
              const mKey = src.materialKeys[mId - 1];
              const c = (matCounts.get(mKey) || 0) + 1;
              matCounts.set(mKey, c);
              if (c > bestCount) {
                bestCount = c;
                pickMat = mKey;
                pickRgb = v & 0xFFFFFF;
              }
            }
          }
        }
        if (pickMat) dst.set(x, y, z, pickRgb, pickMat);
      }
    }
  }
  dst.pruneFloatingVoxels();
  return dst;
}

function groundToZero(g) {
  const dx = g.dimX, dy = g.dimY, dz = g.dimZ;
  let minY = dy;
  for (let y = 0; y < dy; y++) {
    for (let z = 0; z < dz; z++) {
      for (let x = 0; x < dx; x++) {
        if (g.cells[x + z * dx + y * dx * dz]) {
          minY = y;
          y = dy; z = dz; break;
        }
      }
    }
  }
  if (minY > 0 && minY < dy) {
    const ng = createCleanGrid(dx, dy, dz, g.voxelSizeMeters);
    for (let y = minY; y < dy; y++) {
      for (let z = 0; z < dz; z++) {
        for (let x = 0; x < dx; x++) {
          const v = g.cells[x + z * dx + y * dx * dz];
          if (!v) continue;
          const mId = v >>> 24;
          const mKey = g.materialKeys[mId - 1];
          ng.set(x, y - minY, z, v & 0xFFFFFF, mKey);
        }
      }
    }
    return ng;
  }
  return g;
}

function sculpt(g) {
  const cx = 11, cz = 12, H = 20;
  // Turned barrel-profile wooden mug body with lathe waist rings & 100% dry hollow cavity
  for (let y = 0; y <= H; y++) {
    const f = y / H;
    // Slight barrel belly + two crisp turned grooves/beads
    let rOut = 7.7 + Math.sin(f * Math.PI) * 0.85;
    if (y === 0 || y === 1) rOut = 8.1;
    if (y === 4 || y === 15) rOut += 0.48;
    if (y === 5 || y === 16) rOut -= 0.25;
    if (y === H) rOut = 7.9;
    const rIn = y <= 2 ? 0 : Math.max(5.5, rOut - 1.9);
    const maxR = Math.ceil(rOut) + 1;
    for (let dz = -maxR; dz <= maxR; dz++) {
      for (let dx = -maxR; dx <= maxR; dx++) {
        const r = Math.hypot(dx, dz);
        if (r > rOut + 0.15) continue;
        if (r < rIn - 0.1) continue;
        const ix = cx + dx, iz = cz + dz;
        const ang = Math.atan2(dz, dx);
        const h = hash3(ix, y, iz, 13);
        const grain = Math.sin(ang * 10 + Math.sin(y * 0.28) * 1.1) * 0.5 + 0.5;
        const ring = Math.sin(r * 2.6 + hash3(ix, 0, iz, 7) * 0.6) * 0.5 + 0.5;
        const isEnd = y === 0 || y === 2 || y === H;
        if (isEnd) {
          const endCol = mixHex(mixHex(0x8a5832, 0xb8814d, ring * 0.72 + (r / rOut) * 0.2), 0xcf9b64, h * 0.28);
          g.set(ix, y, iz, endCol, 'endgrain');
        } else {
          const dark = 0x4f2e18;
          const mid = 0x7c4c28;
          const warm = 0xa86f3e;
          let col = mixHex(dark, mid, clamp(grain * 0.72 + (y === 4 || y === 15 ? 0.28 : 0.1), 0, 1));
          if (y === 5 || y === 16) col = mixHex(col, 0x3b2110, 0.42);
          else if (h > 0.55 || r >= rOut - 0.9) col = mixHex(col, warm, clamp(h * 0.35 + (f * 0.2), 0, 0.6));
          g.set(ix, y, iz, col, 'timber');
        }
      }
    }
  }
  // Thick chamfered rectangular wooden ear handle along +X
  for (let y = 4; y <= 17; y++) {
    const f = (y - 4) / 13;
    const isBar = y <= 6 || y >= 15;
    const xStart = 17;
    const xEnd = isBar ? 23 : 24;
    for (let x = xStart; x <= xEnd; x++) {
      if (!isBar && x < 21) continue;
      for (let dz = -1; dz <= 1; dz++) {
        // Chamfer corners on handle outer face
        if (x === xEnd && Math.abs(dz) === 1 && (y === 4 || y === 17)) continue;
        const h = hash3(x, y, cz + dz, 37);
        const isCut = (y === 4 || y === 17) && x >= 20;
        const col = mixHex(mixHex(0x52311b, 0x8a5832, f * 0.45 + Math.sin(x * 1.1) * 0.25 + 0.2), 0xb37c47, h * 0.32);
        g.set(x, y, cz + dz, col, isCut ? 'endgrain' : 'timber');
      }
    }
  }

}

export function build(idOrOpts = ITEM_ID, maybeOpts = {}) {
  const opts = typeof idOrOpts === 'object' && idOrOpts !== null ? idOrOpts : (maybeOpts || {});
  const id = typeof idOrOpts === 'string' ? idOrOpts : ITEM_ID;
  const lod = opts.lodLevel ?? opts.lod ?? 0;
  let g = createCleanGrid(28, 24, 24, VOXEL_SIZE);
  sculpt(g);
  g.pruneFloatingVoxels();
  g = groundToZero(g);
  g.pruneFloatingVoxels();
  if (lod >= 1) {
    g = downsampleLod1(g);
  }
  return finish(id, g, opts, {
    category: 'prop',
    subKind: 'wood_tableware',
    dryShell: true,
    dryShellOnly: true,
    initialVolumeLiters: 0,
    defaultRecipe: 'amber_tavern_ale',
    fluidContainers,
    materialKeys: ALLOWED_MATERIALS,
    atomicSpec,
    furnishingMeta,
  });
}

export function buildVisual(ctx = {}) {
  return build(ITEM_ID, ctx);
}

export function createInstance(ctx = {}) {
  return buildVisual(ctx);
}

export const entry = Object.freeze({
  id: ITEM_ID,
  itemId: ITEM_ID,
  packId: 'pack_props_common_everyday_containers',
  name: '车削粗木酒杯',
  nameEn: 'Turned Wooden Mug',
  category: 'prop',
  subKind: 'wood_tableware',
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
  dryShellOnly: true,
  initialVolumeLiters: 0,
  defaultRecipe: 'amber_tavern_ale',
  fluidContainers,
  materialKeys: ALLOWED_MATERIALS,
  atomicSpec,
  furnishingMeta,
  fluidSources: Object.freeze([]),
  worldTags: Object.freeze(['prop', 'common_everyday', 'wood_tableware']),
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([entry]);
export default entry;
