import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

const ID = 'int_d03_hearth_leather_brass_bellows';
const PACK_ID = 'pack_furnishings_int_d03_lighting_hearth_seating';
const PITCH = 0.03125;
const MATERIAL_KEYS = Object.freeze(['timber', 'fur', 'brass']);
const MAT_PRIORITY = Object.freeze({ brass: 3, fur: 2, timber: 1 });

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
  displayNameZh: '壁炉牛皮黄铜手风箱',
  displayNameEn: 'Hearth Leather and Brass Bellows',
  worldRole: 'decoration',
  voxelPitchM: PITCH,
  dryShell: true,
  dryShellOnly: true,
  materialKeys: MATERIAL_KEYS,
  interiorPlacement: Object.freeze({
    mountType: 'floor_flat',
    wallClearanceM: 0.08,
    roomTypes: Object.freeze(['tavern', 'cottage', 'smithy']),
    cultures: Object.freeze(['universal']),
    wealthTiers: Object.freeze([1, 2]),
    roomCustomizerKind: null,
    surfaceSlots: Object.freeze(['floor_hearth_apron', 'floor_center']),
  }),
  worldTags: Object.freeze(['furnishing', 'decoration', 'interior', 'hearth_accessory', 'universal', 'floor']),
});

function buildGrid() {
  // Crisp hearth bellows silhouette: 13 x 23 x 9 @ 0.03125m -> 0.406m W x 0.719m H x 0.281m D
  const sx = 13, sy = 23, sz = 9;
  const g = grid(sx, sy, sz, PITCH);
  const cx = 6.0;
  const cz = 4.0;

  const setWood = (x, y, z, baseHex, seed = 1) => {
    const grain = 0.93 + Math.sin(y * 0.75 + x * 0.35) * 0.05;
    const n = 0.94 + hash3(x, y, z, seed) * 0.12;
    g.set(x, y, z, shade(baseHex, grain * n), 'timber');
  };

  const setHide = (x, y, z, baseHex, pleat = 1) => {
    const n = 0.93 + hash3(x, y, z, 21) * 0.14;
    g.set(x, y, z, shade(baseHex, pleat * n), 'fur');
  };

  const setBrass = (x, y, z, baseHex = 0xc89e46) => {
    const n = 0.92 + hash3(x, y, z, 37) * 0.16;
    g.set(x, y, z, shade(baseHex, n), 'brass');
  };

  // Tapered turned brass air nozzle resting on hearth apron (y=0..5)
  for (let y = 0; y <= 5; y += 1) {
    const r = y <= 1 ? 0.85 : (y <= 3 ? 1.25 : 1.75);
    for (let z = 0; z < sz; z += 1) {
      for (let x = 0; x < sx; x += 1) {
        const d = Math.hypot(x - cx, z - cz);
        if (d <= r) {
          const isBead = y === 2 || y === 5;
          setBrass(x, y, z, isBead ? 0xdcb45c : (y === 0 ? 0x926e2c : 0xb88f3c));
        }
      }
    }
  }

  // Sculpted brass hinge ferrule collar (y=6)
  for (let z = 2; z <= 6; z += 1) {
    for (let x = 4; x <= 8; x += 1) {
      if (Math.hypot((x - cx) / 2.2, (z - cz) / 1.8) <= 1.0) {
        setBrass(x, 6, z, 0xd4aa52);
      }
    }
  }

  // Classic teardrop carved walnut paddles (y=7..17) + twin turned handles (y=18..22)
  for (let y = 7; y <= 22; y += 1) {
    let halfW = 0;
    let frontZ = 5;
    let backZ = 3;
    if (y <= 17) {
      const t = (y - 7) / 10; // 0 at neck -> 1 at shoulder
      // Classic pear/teardrop width peaking around t=0.58 (y=13)
      halfW = t <= 0.58
        ? 1.9 + Math.sin((t / 0.58) * (Math.PI / 2)) * 3.8
        : 1.5 + 4.2 * Math.cos(((t - 0.58) / 0.42) * (Math.PI / 2) * 0.88);
      // Angled V-wedge opening upward: z=3..5 at bottom -> z=1..7 at top
      const span = y <= 9 ? 1 : (y <= 13 ? 2 : 3);
      frontZ = Math.round(cz + span);
      backZ = Math.round(cz - span);
    } else {
      // Twin turned walnut handles (y=18..22) separated cleanly along Z
      const ht = (y - 18) / 4;
      halfW = (y === 20 || y === 22) ? 1.35 : 1.05; // turned knob pommels
      frontZ = 7;
      backZ = 1;
      // Leather keeper strap loop bridging handles near y=19 on one side for 3D realism
      if (y === 19) {
        for (let z = backZ + 1; z < frontZ; z += 1) {
          setHide(5, 19, z, 0x5c301c, 0.95);
        }
      }
    }

    for (let x = 0; x < sx; x += 1) {
      const dx = Math.abs(x - cx);
      if (dx > halfW) continue;

      if (y <= 17) {
        const isRim = dx >= halfW - 1.05 || y === 7 || y === 17;
        const walnut = isRim ? 0x4e311d : mixHex(0x6b4428, 0x825533, 1 - dx / Math.max(1, halfW));

        // Front & back carved walnut paddles with raised perimeter molding
        setWood(x, y, frontZ, walnut, 5);
        setWood(x, y, backZ, shade(walnut, 0.92), 7);
        if (isRim) {
          // Raised outer relief molding + periodic brass upholstery tacks
          const isTack = ((y + Math.round(x)) % 3 === 0) && y >= 8 && y <= 16;
          if (frontZ + 1 < sz && (isTack || y === 17)) {
            if (isTack) setBrass(x, y, frontZ + 1, 0xe0ba64);
            else setWood(x, y, frontZ + 1, 0x583821, 8);
          }
          if (backZ - 1 >= 0 && (isTack || y === 17)) {
            if (isTack) setBrass(x, y, backZ - 1, 0xc89e46);
            else setWood(x, y, backZ - 1, 0x4e311d, 9);
          }
        }

        // Deep 3D accordion-pleated russet leather gusset ('fur') between paddles
        for (let z = backZ + 1; z < frontZ; z += 1) {
          // Horizontal accordion folds alternating every 2 voxels in Y
          const crest = (Math.floor((y - 7) / 1) % 2) === 0;
          const indent = crest ? 0.2 : 1.15;
          if (dx <= halfW - indent) {
            const isOuterFold = dx >= halfW - indent - 1.0;
            const hideBase = crest ? 0x7a4228 : 0x4a2414;
            setHide(x, y, z, isOuterFold ? hideBase : shade(hideBase, 0.88), crest ? 1.06 : 0.88);
          }
        }
      } else {
        // Turned walnut handles with brass end ferrules at y=18 & y=22
        const colF = y === 22 ? 0xd4aa52 : 0x70472a;
        const colB = y === 22 ? 0xc49a44 : 0x664025;
        if (y === 22) {
          setBrass(x, y, frontZ, colF);
          setBrass(x, y, backZ, colB);
        } else {
          setWood(x, y, frontZ, colF, 13);
          setWood(x, y, backZ, colB, 15);
        }
      }
    }
  }

  // Sculpted brass air-intake clapper rosette medallion on front paddle center (y=11..14)
  for (let y = 11; y <= 14; y += 1) {
    for (let x = 4; x <= 8; x += 1) {
      const d = Math.hypot(x - cx, y - 12.5);
      if (d <= 1.65) {
        const zMed = y <= 13 ? 7 : 8;
        if (zMed < sz) {
          setBrass(x, y, zMed, d <= 0.75 ? 0x8a6426 : 0xdcb45c);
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
