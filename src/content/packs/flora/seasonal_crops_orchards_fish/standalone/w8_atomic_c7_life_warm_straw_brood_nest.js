import { VoxelCraftGrid } from '../../../../../core/VoxelCraftKernel.js';

export const ENTRY_ID = 'c7_life_warm_straw_brood_nest';
export const ITEM_ID = ENTRY_ID;
export const entryId = ENTRY_ID;

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'nest_storage_socket',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.72 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.28, z: 0.22 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.76 }) }),
  }),
  Object.freeze({
    id: 'nest_resource_socket',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.62, y: 0, z: 0.34 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.14, y: 0.26, z: 0.08 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.68, y: 0, z: 0.38 }) }),
  }),
]);

export const ATOMIC_SPEC = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'storage',
      kind: 'storage',
      socket: 'nest_storage_socket',
      at: Object.freeze([0, 0.28, 0.22]),
      accepts: Object.freeze(['egg', 'straw', 'feather']),
      slots: 6,
    }),
    Object.freeze({
      id: 'resource',
      kind: 'resource',
      socket: 'nest_resource_socket',
      at: Object.freeze([0.14, 0.26, 0.08]),
    }),
  ]),
});

export const atomicSpec = ATOMIC_SPEC;
export const spec = ATOMIC_SPEC;

const W = 56;
const H = 30;
const D = 56;
const VS = 0.02;

function hash3(x, y, z) {
  let n = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  n = (n ^ (n >> 13)) * 1274126177;
  return ((n ^ (n >> 16)) >>> 0) / 4294967295;
}

const CANONICAL_MATERIALS = Object.freeze([
  'timber', 'endgrain', 'iron', 'thatch', 'soil', 'feather', 'glaze',
]);

function buildGrid() {
  const g = new VoxelCraftGrid(W, H, D, {
    voxelSizeMeters: VS,
    materialKeys: CANONICAL_MATERIALS,
  });
  const cx = Math.floor(W / 2);
  const cz = Math.floor(D / 2);

  const pineDark = 0x7c5432;
  const pineMid = 0x9b6d43;
  const pineLight = 0xb88958;
  const endgrainCol = 0xc59a69;
  const ironDark = 0x3b3f44;
  const strawGold = 0xd6b15a;
  const strawWarm = 0xc4983f;
  const strawPale = 0xe5c879;
  const strawDeep = 0xa3782e;
  const featherCream = 0xede6d6;
  const featherSoft = 0xdcd2bc;
  const featherSlate = 0x9e9588;
  const eggCream = 0xf4eee0;
  const eggOchre = 0xe0c89f;
  const eggSpeck = 0x8f6239;
  const soilDark = 0x5c4734;

  const setVox = (x, y, z, col, mat) => {
    if (x < 0 || x >= W || y < 0 || y >= H || z < 0 || z >= D) return;
    g.set(x, y, z, col, mat);
  };

  // Base pine coop box floor (resting on y = 0)
  const bx0 = cx - 22;
  const bx1 = cx + 22;
  const bz0 = cz - 20;
  const bz1 = cz + 20;

  // Low corner skids at y = 0..1
  for (let x = bx0; x <= bx1; x++) {
    for (let z = bz0; z <= bz0 + 3; z++) {
      setVox(x, 0, z, hash3(x, 0, z) > 0.5 ? pineDark : pineMid, 'timber');
      setVox(x, 1, z, pineDark, 'timber');
    }
    for (let z = bz1 - 3; z <= bz1; z++) {
      setVox(x, 0, z, hash3(x, 0, z) > 0.5 ? pineDark : pineMid, 'timber');
      setVox(x, 1, z, pineDark, 'timber');
    }
  }

  // Planked floor at y = 2..3
  for (let x = bx0; x <= bx1; x++) {
    for (let z = bz0; z <= bz1; z++) {
      const plankIdx = Math.floor((z - bz0) / 5);
      const isSeam = (z - bz0) % 5 === 0;
      const base = isSeam
        ? pineDark
        : plankIdx % 2 === 0
          ? pineMid
          : pineLight;
      setVox(x, 2, z, base, 'timber');
      setVox(x, 3, z, hash3(x, 3, z) > 0.72 ? pineDark : base, 'timber');
    }
  }

  // Four stout corner posts (y = 0..19 on back, y = 0..13 on front)
  const posts = [
    [bx0, bz0, 19],
    [bx1 - 3, bz0, 19],
    [bx0, bz1 - 3, 13],
    [bx1 - 3, bz1 - 3, 13],
  ];
  for (const [px, pz, ph] of posts) {
    for (let y = 0; y <= ph; y++) {
      for (let dx = 0; dx < 4; dx++) {
        for (let dz = 0; dz < 4; dz++) {
          const isTop = y === ph;
          const col = isTop
            ? endgrainCol
            : hash3(px + dx, y, pz + dz) > 0.45
              ? pineDark
              : pineMid;
          setVox(px + dx, y, pz + dz, col, isTop ? 'endgrain' : 'timber');
        }
      }
    }
  }

  // Iron corner nails / brackets on posts
  for (const [px, pz, ph] of posts) {
    const nyList = [5, 11, ph - 2];
    for (const ny of nyList) {
      if (ny < 4 || ny > ph) continue;
      setVox(px, ny, pz, ironDark, 'iron');
      setVox(px + 3, ny, pz, ironDark, 'iron');
      setVox(px, ny, pz + 3, ironDark, 'iron');
      setVox(px + 3, ny, pz + 3, ironDark, 'iron');
    }
  }

  // Slatted back wall (higher, z = bz0..bz0+1)
  const backSlats = [
    [4, 7],
    [9, 12],
    [14, 17],
  ];
  for (const [y0, y1] of backSlats) {
    for (let y = y0; y <= y1; y++) {
      for (let x = bx0 + 4; x <= bx1 - 4; x++) {
        const col = hash3(x, y, bz0) > 0.65 ? pineLight : pineMid;
        setVox(x, y, bz0, col, 'timber');
        setVox(x, y, bz0 + 1, hash3(x, y, bz0 + 1) > 0.5 ? pineMid : pineDark, 'timber');
      }
    }
  }

  // Slatted side walls (angled down toward front)
  for (let x of [bx0, bx0 + 1, bx1 - 1, bx1]) {
    for (let z = bz0 + 4; z <= bz1 - 4; z++) {
      const t = (z - bz0) / (bz1 - bz0);
      const maxSl = Math.round(16 - t * 5);
      for (let y = 4; y <= maxSl; y++) {
        if (y === 8 || y === 13) continue; // slats gap
        const col = hash3(x, y, z) > 0.6 ? pineLight : pineMid;
        setVox(x, y, z, col, 'timber');
      }
    }
  }

  // Low slatted front lip (retains straw)
  for (let y = 4; y <= 8; y++) {
    if (y === 6) continue;
    for (let x = bx0 + 4; x <= bx1 - 4; x++) {
      const dip = Math.abs(x - cx) < 8 && y === 8;
      if (dip) continue;
      const col = hash3(x, y, bz1) > 0.6 ? pineLight : pineMid;
      setVox(x, y, bz1 - 1, col, 'timber');
      setVox(x, y, bz1, pineDark, 'timber');
    }
  }

  // Thin bedding layer of scattered straw & soil dust inside box
  for (let x = bx0 + 2; x <= bx1 - 2; x++) {
    for (let z = bz0 + 2; z <= bz1 - 2; z++) {
      const r = Math.hypot((x - cx) / 18, (z - cz) / 16);
      const n = hash3(x, 4, z);
      if (r < 1.1 && n > 0.25) {
        const col = n > 0.78 ? strawPale : n > 0.45 ? strawGold : n > 0.3 ? strawWarm : soilDark;
        const mat = n > 0.3 ? 'thatch' : 'soil';
        setVox(x, 4, z, col, mat);
      }
    }
  }

  // Woven golden-straw brood nest bowl (multi-ring woven mound)
  for (let x = cx - 17; x <= cx + 17; x++) {
    for (let z = cz - 15; z <= cz + 15; z++) {
      const dx = (x - cx) / 1.05;
      const dz = z - cz;
      const dist = Math.hypot(dx, dz);
      if (dist > 16.5) continue;

      const angle = Math.atan2(dz, dx);
      const weave = Math.sin(angle * 10 + dist * 0.6) * 0.7 + (hash3(x, 6, z) - 0.5) * 1.1;

      let topY = 4;
      if (dist < 8.5) {
        // Cozy concave inner cup
        topY = Math.round(5.5 + (dist / 8.5) * 2.2 + weave * 0.4);
      } else if (dist < 13.0) {
        // Thick raised rim
        const u = (dist - 8.5) / 4.5;
        topY = Math.round(8.2 + Math.sin(u * Math.PI) * 3.4 + weave * 0.8);
      } else {
        // Outer tapered skirt
        const u = 1 - (dist - 13.0) / 3.5;
        topY = Math.round(4.5 + u * 4.0 + weave * 0.6);
      }

      for (let y = 4; y <= topY; y++) {
        const hVal = hash3(x, y, z);
        const rimTone = dist >= 8.5 && dist < 13.2 && y >= topY - 1;
        let col = strawGold;
        if (hVal > 0.78 || (rimTone && hVal > 0.55)) col = strawPale;
        else if (hVal > 0.46) col = strawGold;
        else if (hVal > 0.22) col = strawWarm;
        else col = strawDeep;
        setVox(x, y, z, col, 'thatch');
      }
    }
  }

  // Wispy stray straw stalks projecting around the rim & corners
  const stalkSeeds = [
    [-14, -9, -1, -0.4], [-15, 4, -1, 0.2], [-11, 11, -0.6, 0.8],
    [13, -10, 0.9, -0.5], [15, 3, 1, 0.1], [10, 12, 0.7, 0.7],
    [0, -13, 0.1, -1], [-4, 13, -0.3, 0.9], [6, -12, 0.4, -0.9],
  ];
  for (const [ox, oz, vx, vz] of stalkSeeds) {
    for (let s = 0; s < 5; s++) {
      const sx = Math.round(cx + ox + vx * s);
      const sz = Math.round(cz + oz + vz * s);
      const sy = Math.round(9 - s * 0.65);
      setVox(sx, sy, sz, s % 2 === 0 ? strawPale : strawGold, 'thatch');
    }
  }

  // Soft downy feathers lining the inner cup
  for (let x = cx - 9; x <= cx + 9; x++) {
    for (let z = cz - 8; z <= cz + 8; z++) {
      const dist = Math.hypot(x - cx, z - cz);
      if (dist > 8.2) continue;
      const n = hash3(x, 17, z);
      if (n > 0.36) {
        const fy = Math.round(6 + (dist / 8.5) * 1.9);
        const col = n > 0.74 ? featherCream : n > 0.5 ? featherSoft : featherSlate;
        setVox(x, fy, z, col, 'feather');
        if (dist > 4.5 && n > 0.78) {
          setVox(x, fy + 1, z, featherCream, 'feather');
        }
      }
    }
  }

  // A few larger loose wing feathers tucked along the nest rim
  const featherArcs = [
    [cx - 8, 11, cz - 5, 1, 0],
    [cx + 6, 11, cz - 6, -1, 1],
    [cx + 8, 10, cz + 4, -1, -1],
    [cx - 6, 10, cz + 6, 1, -1],
  ];
  for (const [fx, fy, fz, dx, dz] of featherArcs) {
    for (let s = 0; s < 4; s++) {
      setVox(fx + dx * s, fy + (s === 1 ? 1 : 0), fz + dz * s, s < 2 ? featherCream : featherSoft, 'feather');
    }
  }

  // Five speckled cream-and-ochre eggs nestled in the center
  const eggs = [
    { ex: cx - 3, ez: cz - 2, ey: 8.8, rx: 2.3, ry: 2.9, rz: 2.3, tint: 0 },
    { ex: cx + 3, ez: cz - 1, ey: 8.9, rx: 2.2, ry: 2.8, rz: 2.2, tint: 1 },
    { ex: cx - 1, ez: cz + 3, ey: 8.7, rx: 2.3, ry: 2.8, rz: 2.3, tint: 0 },
    { ex: cx + 4, ez: cz + 3, ey: 8.6, rx: 2.0, ry: 2.5, rz: 2.0, tint: 1 },
    { ex: cx - 5, ez: cz + 2, ey: 8.6, rx: 2.0, ry: 2.5, rz: 2.0, tint: 1 },
  ];

  for (const egg of eggs) {
    for (let y = Math.floor(egg.ey - egg.ry); y <= Math.ceil(egg.ey + egg.ry); y++) {
      for (let x = Math.floor(egg.ex - egg.rx - 1); x <= Math.ceil(egg.ex + egg.rx + 1); x++) {
        for (let z = Math.floor(egg.ez - egg.rz - 1); z <= Math.ceil(egg.ez + egg.rz + 1); z++) {
          const ny = (y - egg.ey) / egg.ry;
          const taper = 1 - Math.max(0, ny) * 0.22;
          const nx = (x - egg.ex) / (egg.rx * taper);
          const nz = (z - egg.ez) / (egg.rz * taper);
          if (nx * nx + ny * ny + nz * nz <= 1.0) {
            const sp = hash3(x * 3, y * 5, z * 7);
            const col = sp > 0.86 ? eggSpeck : egg.tint === 0 ? eggCream : eggOchre;
            setVox(x, y, z, col, 'glaze');
          }
        }
      }
    }
  }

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
