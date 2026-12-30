import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'com_rep_wood_glue_pot_bench';
export const VOXEL_SIZE = 0.0625;
export const CATEGORY = 'furnishing';
export const DISPLAY_NAME_EN = 'Carpentry Repair Vice & Glue Bench';
export const DISPLAY_NAME_ZH = '木工台虎钳修补凳';

export const DEFAULT_RECIPE = 'hide_wood_glue';
export const defaultRecipe = DEFAULT_RECIPE;
export const dryShell = true;
export const dryShellOnly = true;
export const initialVolumeLiters = 0;

const MATERIAL_KEYS = Object.freeze(['timber', 'endgrain', 'iron', 'brass', 'forged_metal']);
const WORLD_TAGS = Object.freeze(['furnishing', 'common_everyday', 'repair_bench', 'carpentry', 'vice', 'hollow_vessel']);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'primary_cavity',
    shape: 'cylinder',
    capacity_ml: 4500,
    closedShell: true,
    initialMass: 0,
    initialVolumeLiters: 0,
    defaultRecipe: DEFAULT_RECIPE,
    rim_y: 0.9375,
    min: Object.freeze([-0.75, 0.6875, -0.25]),
    max: Object.freeze([-0.3125, 0.9375, 0.1875]),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    mounts: Object.freeze(['surface']),
    tags: WORLD_TAGS,
  }),
});

export const furnishingMeta = Object.freeze({
  category: CATEGORY,
  subKind: 'carpentry_repair_bench',
  role: 'workbench',
  interactionType: 'use',
  standardId: 'furnishing.bench',
  dryShell: true,
  dryShellOnly: true,
  defaultRecipe: DEFAULT_RECIPE,
  initialVolumeLiters: 0,
  fluidContainers,
  interactionSockets: Object.freeze([
    Object.freeze({
      socketId: 'use_front',
      kind: 'stand',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.85 }),
      }),
    }),
  ]),
});

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function hash3(x, y, z, seed = 173) {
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
  g.materialKeys = [MATERIAL_KEYS[0]];
  g._matIndexByKey = new Map([[MATERIAL_KEYS[0], 1]]);
  return g;
}

function groundToZero(g) {
  const { dimX, dimY, dimZ, cells, _strideY, _strideZ } = g;
  let minY = dimY;
  for (let y = 0; y < dimY; y++) {
    for (let z = 0; z < dimZ; z++) {
      for (let x = 0; x < dimX; x++) {
        if (cells[x + y * _strideY + z * _strideZ] >>> 24) {
          minY = y;
          y = dimY; z = dimZ; break;
        }
      }
    }
  }
  if (minY === 0 || minY === dimY) return g;
  const out = createCleanGrid(dimX, dimY - minY, dimZ, g.voxelSizeMeters);
  for (let y = minY; y < dimY; y++) {
    for (let z = 0; z < dimZ; z++) {
      for (let x = 0; x < dimX; x++) {
        const c = cells[x + y * _strideY + z * _strideZ];
        const mid = c >>> 24;
        if (!mid) continue;
        out.set(x, y - minY, z, c & 0xffffff, g.materialKeys[mid - 1]);
      }
    }
  }
  return out;
}

function downsampleLod1(src, newVoxelSize) {
  const { dimX, dimY, dimZ, cells, _strideY, _strideZ } = src;
  const nx = Math.max(1, Math.ceil(dimX / 2));
  const ny = Math.max(1, Math.ceil(dimY / 2));
  const nz = Math.max(1, Math.ceil(dimZ / 2));
  const out = createCleanGrid(nx, ny, nz, newVoxelSize);
  for (let y = 0; y < ny; y++) {
    for (let z = 0; z < nz; z++) {
      for (let x = 0; x < nx; x++) {
        let best = 0;
        let bestMat = null;
        for (let dy = 0; dy < 2; dy++) {
          for (let dz = 0; dz < 2; dz++) {
            for (let dx = 0; dx < 2; dx++) {
              const sx = x * 2 + dx, sy = y * 2 + dy, sz = z * 2 + dz;
              if (sx >= dimX || sy >= dimY || sz >= dimZ) continue;
              const v = cells[sx + sy * _strideY + sz * _strideZ];
              if (v >>> 24) {
                best = v & 0xffffff;
                bestMat = src.materialKeys[(v >>> 24) - 1];
              }
            }
          }
        }
        if (bestMat) out.set(x, y, z, best, bestMat);
      }
    }
  }
  out.pruneFloatingVoxels();
  return out;
}

function oakCol(x, y, z) {
  const g = 0.5 + 0.5 * Math.sin(x * 0.42 + Math.sin(z * 0.35) * 0.8 + y * 0.18);
  return mixHex(0x603f24, 0xa87446, clamp(g * 0.72 + hash3(x, y, z, 17) * 0.22, 0, 1));
}

function darkOakCol(x, y, z) {
  const g = 0.5 + 0.5 * Math.sin(y * 0.45 + x * 0.3);
  return mixHex(0x472d18, 0x7b5130, clamp(g * 0.65 + hash3(x, y, z, 23) * 0.22, 0, 1));
}

function endgrainCol(x, y, z) {
  const r = 0.5 + 0.5 * Math.sin(Math.hypot(z - 8, y - 9) * 1.4 + hash3(x, y, z, 31) * 0.4);
  return mixHex(0x754e2e, 0xc2925f, clamp(r * 0.74 + hash3(x, y, z, 37) * 0.18, 0, 1));
}

function ironCol(x, y, z, bright = 0) {
  return mixHex(0x2a2e34, 0x626872, clamp(0.28 + bright + hash3(x, y, z, 47) * 0.24, 0, 1));
}

function brassCol(x, y, z) {
  return mixHex(0x9b742a, 0xe0b956, clamp(0.35 + hash3(x, y, z, 59) * 0.22, 0, 1));
}

function forgedCol(x, y, z) {
  return mixHex(0x474f5b, 0x9aa4b2, clamp(0.35 + hash3(x, y, z, 67) * 0.24, 0, 1));
}

function sculpt(g) {
  const fill = (x0, x1, y0, y1, z0, z1, fn, mat) => {
    for (let y = y0; y <= y1; y++) {
      for (let z = z0; z <= z1; z++) {
        for (let x = x0; x <= x1; x++) {
          g.set(x, y, z, fn(x, y, z), mat);
        }
      }
    }
  };

  // Stout splayed joiner's bench legs (x: 3..5 and 23..25, z: 3..5 and 11..13, y: 0..8)
  for (const lx of [3, 23]) {
    for (const lz of [3, 11]) {
      fill(lx, lx + 2, 0, 8, lz, lz + 2, darkOakCol, 'timber');
    }
    // Lower side trestle stretchers
    fill(lx, lx + 2, 2, 3, 5, 11, darkOakCol, 'timber');
  }
  // Long central lower tie-beam stretcher with wedged endgrain tenons
  fill(2, 26, 2, 3, 7, 9, oakCol, 'timber');
  fill(2, 2, 2, 3, 7, 9, endgrainCol, 'endgrain');
  fill(26, 26, 2, 3, 7, 9, endgrainCol, 'endgrain');
  // Small lower tool shelf planks spanning stretchers
  fill(6, 22, 4, 4, 5, 11, darkOakCol, 'timber');

  // Heavy apron skirt underneath tabletop (y: 7..8)
  fill(3, 25, 7, 8, 3, 13, darkOakCol, 'timber');

  // Thick timber plank benchtop (x: 1..27, y: 9..10, z: 2..14)
  fill(1, 27, 9, 10, 2, 14, oakCol, 'timber');
  // Plank seam dark grooves on top edge + exposed endgrain on left/right sides
  for (let x = 2; x <= 26; x++) {
    g.set(x, 10, 6, darkOakCol(x, 10, 6), 'timber');
    g.set(x, 10, 10, darkOakCol(x, 10, 10), 'timber');
  }
  for (let y = 9; y <= 10; y++) {
    for (let z = 2; z <= 14; z++) {
      g.set(1, y, z, endgrainCol(1, y, z), 'endgrain');
      g.set(27, y, z, endgrainCol(27, y, z), 'endgrain');
    }
  }
  // Bench-dog holes recessed into right tabletop edge
  for (const dx of [17, 21, 25]) {
    g.set(dx, 10, 12, 0x24170d, 'endgrain');
    g.set(dx, 10, 4, 0x24170d, 'endgrain');
  }

  // Front wooden jaw + iron T-bar screw vice mounted on +Z front apron (x: 9..19, z: 14..18)
  // Stationary vice backing bracket flush against apron
  fill(10, 18, 7, 10, 14, 14, darkOakCol, 'timber');
  // Movable proud wooden cheek jaw (+2v proud at z=16..17, lip rising to y=11)
  fill(9, 19, 7, 11, 16, 17, oakCol, 'timber');
  for (let y = 7; y <= 11; y++) {
    g.set(9, y, 16, endgrainCol(9, y, 16), 'endgrain');
    g.set(19, y, 16, endgrainCol(19, y, 16), 'endgrain');
  }
  // Dual parallel iron guide rods connecting movable jaw to bench apron
  for (let z = 14; z <= 17; z++) {
    g.set(11, 8, z, ironCol(11, 8, z, 0.15), 'iron');
    g.set(17, 8, z, ironCol(17, 8, z, 0.15), 'iron');
  }
  // Central threaded iron screw boss + proud shaft + T-bar handle with ball ends
  for (let z = 14; z <= 19; z++) {
    g.set(14, 9, z, ironCol(14, 9, z, z % 2 === 0 ? 0.25 : 0.0), 'iron');
  }
  // Screw collar ring on jaw face
  g.set(13, 9, 18, ironCol(13, 9, 18, 0.2), 'iron');
  g.set(15, 9, 18, ironCol(15, 9, 18, 0.2), 'iron');
  g.set(14, 8, 18, ironCol(14, 8, 18, 0.2), 'iron');
  g.set(14, 10, 18, ironCol(14, 10, 18, 0.2), 'iron');
  // T-bar cross handle at z=19 (x: 11..17)
  for (let x = 11; x <= 17; x++) {
    g.set(x, 9, 19, ironCol(x, 9, 19, 0.3), 'iron');
  }
  g.set(11, 8, 19, brassCol(11, 8, 19), 'brass');
  g.set(17, 10, 19, brassCol(17, 10, 19), 'brass');

  // Wood chisel resting horizontally on right deck (x: 17..25, y: 11..12, z: 7..9)
  for (let x = 17; x <= 20; x++) {
    g.set(x, 11, 7, oakCol(x, 11, 7), 'timber');
    g.set(x, 11, 8, oakCol(x, 11, 8), 'timber');
    if (x >= 18 && x <= 19) g.set(x, 12, 7, oakCol(x, 12, 7), 'timber');
  }
  // Brass ferrule collar
  g.set(21, 11, 7, brassCol(21, 11, 7), 'brass');
  g.set(21, 11, 8, brassCol(21, 11, 8), 'brass');
  // Beveled forged_metal chisel blade
  for (let x = 22; x <= 25; x++) {
    g.set(x, 11, 7, forgedCol(x, 11, 7), 'forged_metal');
    g.set(x, 11, 8, forgedCol(x, 11, 8), 'forged_metal');
  }

  // Hollow dry cast-iron double-boiler glue pot mounted on left benchtop (cx=7, cz=7, y=11..15)
  // Physically carved hollow interior air cavity (cell === 0, ZERO liquid voxels!)
  const cx = 7, cz = 7;
  // Base ring flange seated solidly on tabletop (y=11)
  for (let z = cz - 4; z <= cz + 4; z++) {
    for (let x = cx - 4; x <= cx + 4; x++) {
      const d = Math.hypot(x - cx, z - cz);
      if (d <= 3.7) {
        g.set(x, 11, z, ironCol(x, 11, z, 0.08), 'iron');
      }
    }
  }
  // Hollow cylindrical cast-iron outer jacket & inner boiler collar (y=12..15)
  for (let y = 12; y <= 15; y++) {
    const outerR = y === 15 ? 3.8 : 3.45;
    const innerR = 2.05;
    for (let z = cz - 4; z <= cz + 4; z++) {
      for (let x = cx - 4; x <= cx + 4; x++) {
        const d = Math.hypot(x - cx, z - cz);
        if (d <= outerR && d > innerR) {
          // Brass inner rim lip at top of boiler insert
          const isInnerLip = (y === 15 && d <= 2.65);
          g.set(x, y, z, isInnerLip ? brassCol(x, y, z) : ironCol(x, y, z, y === 15 ? 0.25 : 0.05), isInnerLip ? 'brass' : 'iron');
        }
      }
    }
  }
  // Side loop lifting ears on glue pot (+X and -X)
  for (const sx of [cx - 4, cx + 4]) {
    g.set(sx, 13, cz, ironCol(sx, 13, cz, 0.2), 'iron');
    g.set(sx, 14, cz, ironCol(sx, 14, cz, 0.2), 'iron');
  }
  // Wire bail handle arching over side (resting down on back edge so hollow opening stays clear)
  g.set(cx - 4, 15, cz, ironCol(cx - 4, 15, cz, 0.25), 'iron');
  g.set(cx - 3, 15, cz - 3, ironCol(cx - 3, 15, cz - 3, 0.25), 'iron');
  g.set(cx + 4, 15, cz, ironCol(cx + 4, 15, cz, 0.25), 'iron');
  g.set(cx + 3, 15, cz - 3, ironCol(cx + 3, 15, cz - 3, 0.25), 'iron');
  for (let x = cx - 2; x <= cx + 2; x++) {
    g.set(x, 16, cz - 3, ironCol(x, 16, cz - 3, 0.28), 'iron');
  }
}

export function build(idOrOpts = ITEM_ID, maybeOpts = {}, maybeCtx = {}) {
  const id = typeof idOrOpts === 'string' ? idOrOpts : ITEM_ID;
  const opts = typeof idOrOpts === 'string' ? (maybeOpts || {}) : (idOrOpts || {});
  const ctx = typeof idOrOpts === 'string' ? (maybeCtx || opts) : (maybeOpts || opts);
  const lodLevel = opts?.lodLevel ?? opts?.lod ?? ctx?.lodLevel ?? 0;

  let g = createCleanGrid(29, 18, 21, VOXEL_SIZE);
  sculpt(g);
  g.pruneFloatingVoxels();
  g = groundToZero(g);
  g.pruneFloatingVoxels();

  if (lodLevel >= 1) {
    g = downsampleLod1(g, VOXEL_SIZE * 2);
  }
  if (typeof opts?.inspectGrid === 'function') opts.inspectGrid(g);
  if (typeof ctx?.inspectGrid === 'function' && ctx.inspectGrid !== opts?.inspectGrid) ctx.inspectGrid(g);

  const handle = finish(id, g, { ...opts, lodLevel: 0, lod: 0 }, {
    category: CATEGORY,
    voxelSizeMeters: g.voxelSizeMeters,
    materialKeys: MATERIAL_KEYS,
    atomicSpec,
    furnishingMeta,
  });
  return { ...handle, grid: g, furnishingMeta, fluidContainers, defaultRecipe, dryShell, dryShellOnly, initialVolumeLiters };
}

export const entry = Object.freeze({
  id: ITEM_ID,
  displayNameEn: DISPLAY_NAME_EN,
  displayNameZh: DISPLAY_NAME_ZH,
  category: CATEGORY,
  semanticArchetype: 'common_everyday',
  voxelSizeMeters: VOXEL_SIZE,
  materialKeys: MATERIAL_KEYS,
  dryShell: true,
  dryShellOnly: true,
  defaultRecipe: DEFAULT_RECIPE,
  initialVolumeLiters: 0,
  fluidContainers,
  atomicSpec,
  furnishingMeta,
  build,
});

export function buildVisual(opts = {}) {
  return build(ITEM_ID, opts);
}

export function createInstance(opts = {}) {
  return build(ITEM_ID, opts);
}

export const ENTRIES = Object.freeze([entry]);
export default entry;
