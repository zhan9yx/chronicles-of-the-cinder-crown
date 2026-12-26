import { VoxelCraftGrid } from '../../../../../core/VoxelCraftKernel.js';

export const ENTRY_ID = 'c8_lnd_deadtree_crow_roost';
export const ITEM_ID = ENTRY_ID;
export const entryId = ENTRY_ID;

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'roost_clue_socket',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.96 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.92, z: 0.36 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.02 }) }),
  }),
  Object.freeze({
    id: 'roost_display_socket',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.88, y: 0, z: 0.42 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.32, y: 1.56, z: 0.06 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.94, y: 0, z: 0.46 }) }),
  }),
]);

export const ATOMIC_SPEC = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'clue',
      kind: 'clue',
      socket: 'roost_clue_socket',
      at: Object.freeze([0, 0.92, 0.36]),
    }),
    Object.freeze({
      id: 'display',
      kind: 'display',
      socket: 'roost_display_socket',
      at: Object.freeze([0.32, 1.56, 0.06]),
      accepts: Object.freeze(['feather', 'token', 'trinket', 'jewelry', 'gold_ring', 'pendant', 'key', 'badge', 'emblem', 'pocket_watch', 'paiza', 'signet']),
      clearanceM: Object.freeze([0.35, 0.35, 0.35]),
    }),
  ]),
});

export const atomicSpec = ATOMIC_SPEC;
export const spec = ATOMIC_SPEC;

const W = 82;
const H = 108;
const D = 82;
const VS = 0.02;

function hash3(x, y, z) {
  let n = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  n = (n ^ (n >> 13)) * 1274126177;
  return ((n ^ (n >> 16)) >>> 0) / 4294967295;
}

const CANONICAL_MATERIALS = Object.freeze([
  'stone', 'foliage', 'soil', 'timber', 'feather', 'glaze',
]);

function buildGrid() {
  const g = new VoxelCraftGrid(W, H, D, {
    voxelSizeMeters: VS,
    materialKeys: CANONICAL_MATERIALS,
  });
  const cx = Math.floor(W / 2);
  const cz = Math.floor(D / 2);

  const barkPale = 0xafa798;
  const barkBleached = 0xc2bab0;
  const barkMid = 0x878074;
  const barkDark = 0x5c554c;
  const rockDark = 0x5a5e60;
  const rockMid = 0x767a7b;
  const rockLight = 0x929695;
  const soilDark = 0x4e3e30;
  const mossMid = 0x566b40;
  const mossLight = 0x6f8553;
  const twigDark = 0x473626;
  const twigMid = 0x624b36;
  const crowBlack = 0x1e2026;
  const crowSheen = 0x2e3442;
  const crowBeak = 0x3b3d44;
  const crowEye = 0xc4b078;

  const setVox = (x, y, z, col, mat) => {
    if (x < 0 || x >= W || y < 0 || y >= H || z < 0 || z >= D) return;
    g.set(x, y, z, col, mat);
  };

  const paintSphere = (ox, oy, oz, rx, ry, rz, fn) => {
    for (let x = Math.floor(ox - rx - 1); x <= Math.ceil(ox + rx + 1); x++) {
      for (let y = Math.floor(oy - ry - 1); y <= Math.ceil(oy + ry + 1); y++) {
        for (let z = Math.floor(oz - rz - 1); z <= Math.ceil(oz + rz + 1); z++) {
          const nx = (x - ox) / rx;
          const ny = (y - oy) / ry;
          const nz = (z - oz) / rz;
          if (nx * nx + ny * ny + nz * nz <= 1.0) {
            const [col, mat] = fn(x, y, z);
            setVox(x, y, z, col, mat);
          }
        }
      }
    }
  };

  const paintBranch = (pts, rStart, rEnd) => {
    const segs = pts.length - 1;
    for (let s = 0; s < segs; s++) {
      const a = pts[s];
      const b = pts[s + 1];
      const steps = Math.max(12, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) * 2.5));
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const gt = (s + u) / segs;
        const px = a[0] + (b[0] - a[0]) * u;
        const py = a[1] + (b[1] - a[1]) * u;
        const pz = a[2] + (b[2] - a[2]) * u;
        const r = rStart + (rEnd - rStart) * gt;
        const ir = Math.ceil(r);
        for (let dx = -ir; dx <= ir; dx++) {
          for (let dy = -ir; dy <= ir; dy++) {
            for (let dz = -ir; dz <= ir; dz++) {
              const d = Math.hypot(dx, dy, dz);
              if (d <= r) {
                const vx = Math.round(px + dx);
                const vy = Math.round(py + dy);
                const vz = Math.round(pz + dz);
                const hVal = hash3(vx, vy, vz);
                const col = hVal > 0.72 ? barkBleached : hVal > 0.36 ? barkPale : hVal > 0.14 ? barkMid : barkDark;
                setVox(vx, vy, vz, col, 'timber');
              }
            }
          }
        }
      }
    }
  };

  // Mossy rock and soil mound anchored at y = 0
  for (let x = cx - 24; x <= cx + 24; x++) {
    for (let z = cz - 24; z <= cz + 24; z++) {
      const dist = Math.hypot(x - cx, z - cz);
      if (dist > 22) continue;
      const moundH = Math.max(1, Math.round((1 - dist / 22) * 7 + (hash3(x, 0, z) - 0.5) * 2.2));
      for (let y = 0; y <= moundH; y++) {
        const hVal = hash3(x, y, z);
        if (y === moundH && dist > 7 && hVal > 0.45) {
          setVox(x, y, z, hVal > 0.75 ? mossLight : mossMid, 'foliage');
        } else if (dist > 13) {
          setVox(x, y, z, hVal > 0.5 ? rockDark : rockMid, 'stone');
        } else {
          setVox(x, y, z, hVal > 0.55 ? soilDark : rockDark, hVal > 0.55 ? 'soil' : 'stone');
        }
      }
    }
  }

  // Scattered mossy boulders around the base
  const boulders = [
    [cx - 12, 4, cz + 8, 6.2, 4.5, 5.4],
    [cx + 13, 4, cz - 7, 7.0, 5.2, 5.8],
    [cx - 9, 3, cz - 12, 5.2, 3.8, 4.8],
    [cx + 9, 3, cz + 11, 5.6, 4.0, 4.6],
  ];
  for (const [bx, by, bz, rx, ry, rz] of boulders) {
    paintSphere(bx, by, bz, rx, ry, rz, (x, y, z) => {
      const hVal = hash3(x, y, z);
      if (y > by + ry * 0.4 && hVal > 0.48) {
        return [hVal > 0.78 ? mossLight : mossMid, 'foliage'];
      }
      return [hVal > 0.65 ? rockLight : hVal > 0.25 ? rockMid : rockDark, 'stone'];
    });
  }

  // Flared gnarled roots gripping the mossy stones
  paintBranch([[cx, 12, cz], [cx - 8, 7, cz + 6], [cx - 16, 2, cz + 11]], 4.0, 1.3);
  paintBranch([[cx, 12, cz], [cx + 9, 6, cz - 5], [cx + 17, 2, cz - 10]], 3.8, 1.2);
  paintBranch([[cx, 11, cz], [cx - 7, 6, cz - 8], [cx - 14, 2, cz - 15]], 3.6, 1.1);
  paintBranch([[cx, 10, cz], [cx + 7, 5, cz + 9], [cx + 13, 2, cz + 16]], 3.4, 1.1);

  // Gnarled twisted bleached-oak main trunk (y = 5..70)
  const trunkPts = [
    [cx, 5, cz],
    [cx - 2, 22, cz + 2],
    [cx + 3, 40, cz - 2],
    [cx - 1, 56, cz + 1],
    [cx + 2, 70, cz],
  ];
  paintBranch(trunkPts, 6.8, 3.6);

  // Bark fissure ridges along lower trunk for extra visual craft
  for (let y = 10; y <= 46; y++) {
    const a = y * 0.14;
    const rx = Math.round(cx + Math.cos(a) * 5.8);
    const rz = Math.round(cz + Math.sin(a) * 5.8);
    setVox(rx, y, rz, barkDark, 'timber');
  }

  // Twisted bare primary boughs
  // 1) Left sweeping roost bough (holds woven crow's nest)
  paintBranch([[cx + 1, 52, cz], [cx - 10, 62, cz - 3], [cx - 21, 70, cz + 1], [cx - 28, 79, cz + 3]], 3.2, 1.1);
  paintBranch([[cx - 15, 66, cz - 1], [cx - 18, 77, cz - 10], [cx - 22, 85, cz - 13]], 1.8, 0.7);

  // 2) Right high gnarled bough (perch for glossy-black crows)
  paintBranch([[cx, 56, cz], [cx + 12, 66, cz + 4], [cx + 23, 74, cz + 2], [cx + 31, 86, cz - 4]], 3.0, 1.0);
  paintBranch([[cx + 16, 70, cz + 3], [cx + 14, 83, cz + 13], [cx + 18, 92, cz + 16]], 1.8, 0.65);

  // 3) Rear jagged crown spire
  paintBranch([[cx + 2, 68, cz], [cx - 3, 81, cz - 8], [cx + 2, 95, cz - 12], [cx - 1, 102, cz - 14]], 2.6, 0.6);
  paintBranch([[cx - 1, 84, cz - 9], [cx - 11, 93, cz - 6]], 1.4, 0.55);

  // 4) Low broken stub branch on front
  paintBranch([[cx + 2, 37, cz - 1], [cx + 11, 43, cz + 9], [cx + 15, 48, cz + 13]], 2.2, 0.9);

  // Woven twig crow's nest tucked into the left bough fork
  const nx = cx - 18;
  const ny = 69;
  const nz = cz + 1;
  for (let x = nx - 8; x <= nx + 8; x++) {
    for (let z = nz - 8; z <= nz + 8; z++) {
      const dist = Math.hypot(x - nx, z - nz);
      if (dist > 7.6) continue;
      const top = dist < 4.5 ? ny + 2 : ny + 5;
      const bot = ny - 1;
      for (let y = bot; y <= top; y++) {
        const hVal = hash3(x, y, z);
        if (y === top && dist > 5.0 && hVal > 0.65) continue;
        setVox(x, y, z, hVal > 0.5 ? twigMid : twigDark, 'timber');
      }
    }
  }
  // Stray twigs projecting from crow's nest
  setVox(nx - 8, ny + 3, nz + 2, twigMid, 'timber');
  setVox(nx - 9, ny + 3, nz + 2, twigDark, 'timber');
  setVox(nx + 7, ny + 4, nz - 4, twigMid, 'timber');
  setVox(nx + 8, ny + 5, nz - 5, twigDark, 'timber');

  // Helper to sculpt a glossy-black voxel crow
  const paintCrow = (px, py, pz, dirX, dirZ) => {
    // Feet gripping branch
    setVox(px - dirZ, py, pz + dirX, crowBeak, 'feather');
    setVox(px + dirZ, py, pz - dirX, crowBeak, 'feather');
    // Body
    paintSphere(px, py + 2.8, pz, 2.3, 2.6, 2.0, (x, y, z) => [
      hash3(x, y, z) > 0.62 ? crowSheen : crowBlack,
      'feather',
    ]);
    // Head
    const hx = Math.round(px + dirX * 1.4);
    const hy = py + 6;
    const hz = Math.round(pz + dirZ * 1.4);
    paintSphere(hx, hy, hz, 1.5, 1.5, 1.5, (x, y, z) => [
      hash3(x, y, z) > 0.5 ? crowSheen : crowBlack,
      'feather',
    ]);
    // Eyes
    setVox(hx + dirX - dirZ, hy + 0.5, hz + dirZ + dirX, crowEye, 'glaze');
    setVox(hx + dirX + dirZ, hy + 0.5, hz + dirZ - dirX, crowEye, 'glaze');
    // Pointed beak
    for (let s = 2; s <= 4; s++) {
      setVox(Math.round(hx + dirX * s), hy - (s === 4 ? 1 : 0), Math.round(hz + dirZ * s), crowBeak, 'feather');
    }
    // Swept tail feathers
    for (let s = 1; s <= 5; s++) {
      const tx = Math.round(px - dirX * (1 + s * 0.8));
      const tz = Math.round(pz - dirZ * (1 + s * 0.8));
      const ty = Math.round(py + 2 - s * 0.6);
      setVox(tx, ty, tz, s % 2 === 0 ? crowSheen : crowBlack, 'feather');
    }
  };

  // Two perched glossy-black crows: one on the right bough, one on the nest rim
  paintCrow(cx + 21, 75, cz + 2, -1, 0);
  paintCrow(nx + 4, ny + 5, nz + 3, 1, 0);

  return g;
}

export function build(idOrOpts, maybeOpts) {
  const opts = typeof idOrOpts === 'object' && idOrOpts !== null ? idOrOpts : (maybeOpts || {});
  const lod = Number.isFinite(opts.lodLevel) ? opts.lodLevel : (Number.isFinite(opts.lod) ? opts.lod : (Number.isFinite(opts.lodStep) && opts.lodStep > 1 ? 1 : 0));
  const g = buildGrid();
  opts?.inspectGrid?.(g, 'root');
  let gUse = g;
  if (lod > 0) {
    const nW = Math.max(2, Math.ceil(g.dimX / 2));
    const nH = Math.max(2, Math.ceil(g.dimY / 2));
    const nD = Math.max(2, Math.ceil(g.dimZ / 2));
    gUse = new g.constructor(nW, nH, nD, { voxelSizeMeters: g.voxelSizeMeters * 2, materialKeys: g.materialKeys });
    for (let y = 0; y < nH; y++) {
      for (let z = 0; z < nD; z++) {
        for (let x = 0; x < nW; x++) {
          let found = 0;
          for (let dy = 0; dy < 2 && !found; dy++) {
            const sy = y * 2 + dy;
            if (sy >= g.dimY) continue;
            for (let dz = 0; dz < 2 && !found; dz++) {
              const sz = z * 2 + dz;
              if (sz >= g.dimZ) continue;
              for (let dx = 0; dx < 2 && !found; dx++) {
                const sx = x * 2 + dx;
                if (sx >= g.dimX) continue;
                const v = g.cells[sy * g._strideY + sz * g.dimX + sx];
                if (v) found = v;
              }
            }
          }
          if (found) gUse.cells[y * gUse._strideY + z * gUse.dimX + x] = found;
        }
      }
    }
  }
  const meshed = gUse.meshWithBakedAO();
  return {
    id: ENTRY_ID,
    entryId: ENTRY_ID,
    ...meshed,
    stats: {
      ...meshed.stats,
      voxelSizeMeters: VS,
    },
    interactionSockets,
    atomicSpec: ATOMIC_SPEC,
  };
}

export function buildVisual(idOrOpts, maybeOpts) {
  return build(idOrOpts, maybeOpts);
}

export default {
  ENTRY_ID,
  ITEM_ID,
  entryId,
  ATOMIC_SPEC,
  atomicSpec,
  spec,
  interactionSockets,
  build,
  buildVisual,
};
