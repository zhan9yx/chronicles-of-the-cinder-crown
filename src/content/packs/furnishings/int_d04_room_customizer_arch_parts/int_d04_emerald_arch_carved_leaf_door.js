import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'int_d04_emerald_arch_carved_leaf_door';
export const VOXEL_SIZE = 0.0625;
export const CATEGORY = 'furnishing';
export const displayNameZh = '翡翠拱顶雕叶木内门';
export const displayNameEn = 'Emerald Arched Carved-Leaf Interior Door';

const PACK_ID = 'pack_furnishings_int_d04_room_customizer_arch_parts';
const MATERIAL_KEYS = Object.freeze(['timber', 'foliage', 'brass', 'stone']);
const MAT_PRIORITY = Object.freeze({ brass: 4, foliage: 3, stone: 2, timber: 1 });

export const interiorPlacement = Object.freeze({
  mountType: 'wall_mounted',
  wallClearanceM: 0,
  roomTypes: Object.freeze(['sanctuary', 'library', 'parlor']),
  cultures: Object.freeze(['verdant']),
  wealthTiers: Object.freeze([2, 3]),
  roomCustomizerKind: 'door',
  surfaceSlots: Object.freeze(['door_opening']),
});

export const worldTags = Object.freeze([
  'furnishing', 'decoration', 'interior', 'room_customizer', 'door', 'verdant', 'wall',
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
  packId: PACK_ID,
  name: displayNameZh,
  nameEn: displayNameEn,
  displayNameZh,
  displayNameEn,
  category: CATEGORY,
  worldRole: 'decoration',
  subFamily: 'door',
  voxelPitchM: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  materialKeys: MATERIAL_KEYS,
  interiorPlacement,
  worldTags,
  dryShell: true,
  dryShellOnly: true,
});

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
        let bestPri = -1, bestCol = 0, bestMat = null;
        for (let dy = 0; dy < 2; dy += 1) {
          for (let dz = 0; dz < 2; dz += 1) {
            for (let dx = 0; dx < 2; dx += 1) {
              const sx = x * 2 + dx, sy = y * 2 + dy, sz = z * 2 + dz;
              if (sx < g0.dimX && sy < g0.dimY && sz < g0.dimZ) {
                const v = g0.get(sx, sy, sz);
                if (v !== 0) {
                  const mk = g0.materialKeys[((v >>> 24) & 0xff) - 1] || null;
                  const pri = MAT_PRIORITY[mk] || 0;
                  if (pri > bestPri) { bestPri = pri; bestCol = v & 0xffffff; bestMat = mk; }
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

function buildGrid() {
  const W = 20, H = 36, D = 6;
  const g = grid(W, H, D, VOXEL_SIZE);
  const cx = 9.5;

  const setStone = (x, y, z, base = 0x737770) => {
    const n = 0.9 + hash3(x, y, z, 2) * 0.2;
    g.set(x, y, z, shade(base, n), 'stone');
  };

  const setWood = (x, y, z, base = 0x62452b) => {
    const n = 0.92 + hash3(x, y, z, 7) * 0.16;
    g.set(x, y, z, shade(base, n), 'timber');
  };

  const setLeaf = (x, y, z, base = 0x3b6e3c) => {
    const n = 0.88 + hash3(x, y, z, 13) * 0.24;
    g.set(x, y, z, shade(base, n), 'foliage');
  };

  const setBrass = (x, y, z, base = 0xd2a84e) => {
    const n = 0.92 + hash3(x, y, z, 23) * 0.16;
    g.set(x, y, z, shade(base, n), 'brass');
  };

  // Grounded moss-kissed stone threshold sill (y=0..1, z=0..5)
  for (let x = 0; x < W; x += 1) {
    for (let z = 0; z < D; z += 1) {
      setStone(x, 0, z, 0x646962);
      if (z >= 1 && z <= 4) setStone(x, 1, z, 0x7c8178);
    }
  }

  // Pointed/rounded bentwood arch profile function
  const archTopY = (x) => {
    const nx = Math.abs(x - cx) / 9.5;
    return 25 + Math.round(9.5 * Math.pow(Math.max(0, 1 - nx), 0.72));
  };
  const innerArchY = (x) => {
    const nx = Math.abs(x - cx) / 6.8;
    if (nx >= 1) return 0;
    return 23 + Math.round(8.2 * Math.pow(Math.max(0, 1 - nx), 0.72));
  };

  // Outer arched bentwood frame (z=1..4) + foliage vine crest along top arch
  for (let x = 0; x < W; x += 1) {
    const yOut = archTopY(x);
    const yIn = innerArchY(x);
    for (let y = 1; y <= yOut; y += 1) {
      const isFrame = x <= 2 || x >= 17 || y >= yIn;
      if (isFrame) {
        const isRim = x === 0 || x === 19 || y >= yOut - 1;
        for (let z = 1; z <= 4; z += 1) {
          setWood(x, y, z, isRim ? 0x4b321d : 0x6a4b2e);
        }
        // 3D proud relief on inner bentwood architrave bead
        if (x === 2 || x === 17 || (y >= yIn && y <= yIn + 1)) {
          setWood(x, y, 0, 0x5c4026);
          setWood(x, y, 5, 0x5c4026);
        }
      } else {
        // Recessed arched door leaf (z=2..3) with carved vertical leaf-relief panels
        const dx = Math.abs(x - cx);
        const isCenterSeam = dx < 0.8;
        const isLowerPanel = y >= 5 && y <= 14 && dx >= 2.0 && dx <= 5.2;
        const isUpperLeaf = y >= 17 && y <= 26 && dx >= 1.8 && dx <= 5.2;
        const leafRib = isUpperLeaf && (Math.abs((y - 21) * 0.55) + Math.abs(dx - 3.5) < 2.2);
        const col = isCenterSeam ? 0x4a311e : (leafRib ? 0x7c5a37 : (isLowerPanel ? 0x745332 : 0x5f4228));
        setWood(x, y, 2, col);
        setWood(x, y, 3, col);
        if (leafRib || (isLowerPanel && (y === 5 || y === 14 || Math.abs(dx - 2.0) < 0.6 || Math.abs(dx - 5.2) < 0.6))) {
          setWood(x, y, 4, 0x82603c);
          setWood(x, y, 1, 0x7d5c39);
        }
      }
    }

    // 3D foliage vine crest draping across outer arch curve
    if (yOut >= 26 && (x % 2 === 0 || Math.abs(x - cx) < 2.5)) {
      setLeaf(x, yOut, 4, x % 3 === 0 ? 0x4d824b : 0x356436);
      setLeaf(x, yOut, 1, x % 3 === 0 ? 0x487c46 : 0x346135);
      if (yOut + 1 < H && Math.abs(x - cx) <= 6) {
        setLeaf(x, yOut + 1, 3, 0x4e854c);
        setLeaf(x, yOut + 1, 2, 0x3d703c);
      }
    }
  }

  // Vine leaf clusters descending down side jambs at springer heights (y=20..26)
  for (const x of [1, 2, 17, 18]) {
    for (const y of [16, 17, 22, 23, 24]) {
      setLeaf(x, y, 4, (x + y) % 2 === 0 ? 0x4a8249 : 0x376938);
      setLeaf(x, y, 1, (x + y) % 2 === 0 ? 0x467b45 : 0x336234);
    }
  }

  // Brass apex finial leaf-bud crest
  setBrass(9, 35, 2, 0xd8b158);
  setBrass(10, 35, 3, 0xe0ba64);
  setBrass(9, 34, 3, 0xc89e46);
  setBrass(10, 34, 2, 0xc89e46);

  // Brass ring pulls on BOTH +Z (z=4..5) & -Z (z=0..1)
  for (const [zPlate, zRing] of [[4, 5], [1, 0]]) {
    for (const px of [8, 11]) {
      setBrass(px, 14, zPlate, 0xcfa449);
      setBrass(px, 13, zPlate, 0xc89e45);
      setBrass(px, 13, zRing, 0xe2bc67);
      setBrass(px, 12, zRing, 0xd4aa52);
    }
  }

  g.pruneFloatingVoxels();
  return g;
}

export function build(idOrOpts = ITEM_ID, maybeOpts = {}, maybeCtx = {}) {
  const id = typeof idOrOpts === 'string' ? idOrOpts : ITEM_ID;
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
export const entry = Object.freeze({ ...furnishingMeta, atomicSpec, furnishingMeta, build, buildVisual, createInstance });
export const ASSET_ENTRY = entry;
export const ENTRIES = Object.freeze([entry]);
export default entry;
