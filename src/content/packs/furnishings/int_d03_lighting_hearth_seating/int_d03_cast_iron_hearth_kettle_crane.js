import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

const ID = 'int_d03_cast_iron_hearth_kettle_crane';
const PACK_ID = 'pack_furnishings_int_d03_lighting_hearth_seating';
const PITCH = 0.03125;
const MATERIAL_KEYS = Object.freeze(['forged_metal', 'iron', 'brass']);
const MAT_PRIORITY = Object.freeze({ brass: 3, iron: 2, forged_metal: 1 });
const DEFAULT_RECIPE = 'hearth_boiling_water';
const FLUID_CONTAINERS = Object.freeze([
  Object.freeze({
    id: 'kettle_cavity',
    shape: 'cylinder',
    closedShell: true,
    capacity_ml: 2400,
    initialMass: 0,
    initialVolumeLiters: 0,
  }),
]);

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
  displayNameZh: '壁炉悬臂铸铁烧水壶',
  displayNameEn: 'Cast-Iron Hearth Kettle and Crane',
  worldRole: 'workstation',
  voxelPitchM: PITCH,
  dryShell: true,
  dryShellOnly: true,
  defaultRecipe: DEFAULT_RECIPE,
  fluidContainers: FLUID_CONTAINERS,
  materialKeys: MATERIAL_KEYS,
  interiorPlacement: Object.freeze({
    mountType: 'floor_flat',
    wallClearanceM: 0.05,
    roomTypes: Object.freeze(['cottage', 'kitchen', 'tavern']),
    cultures: Object.freeze(['universal']),
    wealthTiers: Object.freeze([1, 2]),
    roomCustomizerKind: null,
    surfaceSlots: Object.freeze(['floor_hearth_apron', 'floor_center']),
  }),
  worldTags: Object.freeze(['furnishing', 'workstation', 'interior', 'hearth_accessory', 'universal', 'floor']),
});

function buildGrid() {
  const sx = 24, sy = 30, sz = 18;
  const g = grid(sx, sy, sz, PITCH);

  const setForged = (x, y, z, baseHex = 0x2c3035) => {
    const n = 0.88 + hash3(x, y, z, 5) * 0.24;
    g.set(x, y, z, shade(baseHex, n), 'forged_metal');
  };

  const setIron = (x, y, z, baseHex = 0x454b53) => {
    const n = 0.9 + hash3(x, y, z, 17) * 0.2;
    g.set(x, y, z, shade(baseHex, n), 'iron');
  };

  const setBrass = (x, y, z, baseHex = 0xd2a74f) => {
    const n = 0.9 + hash3(x, y, z, 29) * 0.2;
    g.set(x, y, z, shade(baseHex, n), 'brass');
  };

  const postX = 4;
  const postZ = 9;

  // Heavy footed tripod/cross hearth floor stand base at y=0..2
  for (let x = 1; x <= 7; x += 1) {
    for (let z = 6; z <= 12; z += 1) {
      if (Math.abs(x - postX) <= 1 || Math.abs(z - postZ) <= 1 || (Math.hypot(x - postX, z - postZ) <= 2.4)) {
        setForged(x, 0, z, 0x262a2f);
        if (Math.hypot(x - postX, z - postZ) <= 2.1) {
          setForged(x, 1, z, 0x30353b);
        }
      }
    }
  }
  // Curved forged foot pads at y=0
  for (const [fx, fz] of [[1, 9], [7, 9], [4, 5], [4, 13]]) {
    setForged(fx, 0, fz, 0x3a3f46);
    setForged(fx, 1, fz, 0x343940);
  }

  // Vertical crane post (y=0..28) with wrought collar rings
  for (let y = 0; y <= 28; y += 1) {
    const isRing = y === 3 || y === 17 || y === 26;
    for (let dx = -1; dx <= 0; dx += 1) {
      for (let dz = -1; dz <= 0; dz += 1) {
        if (isRing) {
          setIron(postX + dx, y, postZ + dz, 0x565d67);
        } else {
          setForged(postX + dx, y, postZ + dz, 0x2d3238);
        }
      }
    }
    if (isRing) {
      setIron(postX + 1, y, postZ, 0x525962);
      setIron(postX - 2, y, postZ, 0x4d545d);
      setIron(postX, y, postZ + 1, 0x525962);
      setIron(postX, y, postZ - 2, 0x4d545d);
    }
  }
  // Brass finial cap on top of crane post
  setBrass(postX, 29, postZ, 0xd9b259);
  setBrass(postX - 1, 29, postZ, 0xc79d44);

  // Horizontal swinging jib-crane arm (y=25..26, x=4..16)
  for (let x = 4; x <= 16; x += 1) {
    setForged(x, 26, postZ, 0x31363c);
    setForged(x, 25, postZ, 0x292d33);
    if (x % 4 === 0) setIron(x, 26, postZ - 1, 0x4e555e);
  }
  // Scrolled end stop on jib tip
  setForged(17, 26, postZ, 0x383e45);
  setForged(17, 27, postZ, 0x3f464e);

  // Diagonal triangular crane brace strut (x=4,y=17 -> x=12,y=25)
  for (let i = 0; i <= 12; i += 1) {
    const u = i / 12;
    const bx = Math.round(4 + u * 8);
    const by = Math.round(17 + u * 8);
    setIron(bx, by, postZ, 0x4a515a);
    setForged(bx, Math.max(0, by - 1), postZ, 0x32373e);
  }

  // Notched iron trammel hook hanging from arm at x=14 (y=25 -> y=16)
  const kCx = 14;
  const kCz = 9;
  for (let y = 16; y <= 25; y += 1) {
    if (y % 2 === 0) {
      setIron(kCx, y, kCz, 0x58606a);
      if (y <= 24 && y >= 18) setIron(kCx + 1, y, kCz, 0x444b53);
    } else {
      setIron(kCx, y, kCz, 0x495059);
    }
  }
  // Hook collar link at y=16
  setIron(kCx, 16, kCz - 1, 0x5c646e);
  setIron(kCx, 16, kCz + 1, 0x5c646e);

  // Physically hollow dry cast-iron tea kettle (center kCx=14, kCz=9, y=5..12)
  // Interior cavity (air voxels skipped!) spans roughly radius <= 2.35 inside y=6..10
  // -> watertight shell guarantees >= 16 enclosed internal air voxels!
  const kCy = 8.4;
  for (let y = 5; y <= 12; y += 1) {
    for (let z = 4; z <= 14; z += 1) {
      for (let x = 9; x <= 19; x += 1) {
        const dx = (x - kCx) / 4.2;
        const dy = (y - kCy) / 3.4;
        const dz = (z - kCz) / 4.2;
        const r = Math.hypot(dx, dy, dz);
        if (r <= 1.03 && r >= 0.62) {
          // Flat heavy bottom plate at y=5
          const col = y === 5 ? 0x22262a : (y >= 11 ? 0x3b4149 : 0x2d3239);
          setForged(x, y, z, col);
        }
      }
    }
  }
  // Ensure watertight top lid & bottom floor closure so internal cavity is strictly enclosed
  for (let z = 7; z <= 11; z += 1) {
    for (let x = 12; x <= 16; x += 1) {
      if (Math.hypot(x - kCx, z - kCz) <= 2.4) {
        setForged(x, 5, z, 0x24282d);
        setForged(x, 11, z, 0x343a42);
      }
    }
  }
  // Raised iron lid rim & brass lid knob at top center
  for (let z = 8; z <= 10; z += 1) {
    for (let x = 13; x <= 15; x += 1) {
      setIron(x, 12, z, 0x4b525b);
    }
  }
  setBrass(kCx, 13, kCz, 0xd8b158);
  setBrass(kCx, 14, kCz, 0xe4bf6a);

  // Arched bail handle over kettle connecting directly to trammel hook at y=16
  let prevHx = null;
  let prevHy = null;
  for (let i = 0; i <= 24; i += 1) {
    const ang = Math.PI * (i / 24);
    const hx = Math.round(kCx + Math.cos(ang) * 4.5);
    const hy = Math.round(11 + Math.sin(ang) * 5.2);
    if (prevHx !== null && prevHx !== hx && prevHy !== hy) {
      setIron(prevHx, hy, kCz, 0x4c545e);
    }
    setIron(hx, hy, kCz, 0x525a64);
    if (i === 0 || i === 24) {
      setForged(hx, 10, kCz, 0x363b42);
      setForged(hx, 9, kCz, 0x363b42);
    }
    prevHx = hx;
    prevHy = hy;
  }
  // Ensure bail top is strictly 6-connected to trammel hook at (kCx, 16, kCz)
  setIron(kCx, 15, kCz, 0x525a64);
  setIron(kCx, 16, kCz, 0x58606a);

  // Curved gooseneck spout projecting to +X (solid outer lip, sealed to kettle wall)
  const spoutPts = [
    [18, 7], [19, 8], [20, 9], [20, 10], [21, 11], [22, 11],
  ];
  for (const [sxPt, syPt] of spoutPts) {
    setForged(sxPt, syPt, kCz, 0x343a42);
    setForged(sxPt, syPt - 1, kCz, 0x272b31);
    if (sxPt <= 21) setForged(sxPt, syPt, kCz - 1, 0x2f353d);
  }
  // Decorative brass collar band on kettle spout base
  setBrass(18, 8, kCz, 0xc99f47);
  setBrass(18, 8, kCz - 1, 0xc29740);

  // Grounding rear handle loop on -X side of kettle
  setForged(9, 9, kCz, 0x353b43);
  setForged(8, 10, kCz, 0x3d444d);
  setForged(9, 10, kCz, 0x363c44);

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
    defaultRecipe: DEFAULT_RECIPE,
    fluidContainers: FLUID_CONTAINERS,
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
