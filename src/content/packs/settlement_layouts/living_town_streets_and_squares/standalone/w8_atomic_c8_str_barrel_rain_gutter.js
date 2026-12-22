import { VoxelCraftGrid } from '../../../../../core/VoxelCraftKernel.js';

export const ENTRY_ID = 'c8_str_barrel_rain_gutter';
export const ITEM_ID = ENTRY_ID;
export const entryId = ENTRY_ID;

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'rain_barrel_basin',
    closedShell: true,
    initialMass: 0,
    capacityKg: 180,
    fluidType: 'water',
    boundsLocal: Object.freeze({
      min: Object.freeze([-0.34, 0.08, -0.34]),
      max: Object.freeze([0.34, 0.88, 0.34]),
    }),
  }),
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'barrel_water_socket',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.78 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.52, z: 0.38 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.84 }) }),
  }),
  Object.freeze({
    id: 'barrel_storage_socket',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.76, y: 0, z: 0.16 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.36, y: 0.90, z: 0.02 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.82, y: 0, z: 0.20 }) }),
  }),
]);

export const ATOMIC_SPEC = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'water',
      kind: 'water',
      socket: 'barrel_water_socket',
      at: Object.freeze([0, 0.52, 0.38]),
    }),
    Object.freeze({
      id: 'storage',
      kind: 'storage',
      socket: 'barrel_storage_socket',
      at: Object.freeze([0.36, 0.90, 0.02]),
      accepts: Object.freeze(['water', 'bucket', 'lid']),
      slots: 2,
    }),
  ]),
});

export const atomicSpec = ATOMIC_SPEC;
export const spec = ATOMIC_SPEC;

const W = 68;
const H = 96;
const D = 68;
const VS = 0.02;

function hash3(x, y, z) {
  let n = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  n = (n ^ (n >> 13)) * 1274126177;
  return ((n ^ (n >> 16)) >>> 0) / 4294967295;
}

const CANONICAL_MATERIALS = Object.freeze([
  'stone', 'foliage', 'timber', 'iron', 'endgrain', 'brass', 'metal',
]);

function buildGrid() {
  const g = new VoxelCraftGrid(W, H, D, {
    voxelSizeMeters: VS,
    materialKeys: CANONICAL_MATERIALS,
  });
  const cx = Math.floor(W / 2);
  const cz = Math.floor(D / 2) + 2;

  const stoneMid = 0x7b7e7f;
  const stoneDark = 0x5c6062;
  const stoneLight = 0x999c9a;
  const mossGreen = 0x5e7447;
  const oakMid = 0x7c5333;
  const oakDark = 0x5c3b22;
  const oakLight = 0x936640;
  const oakDryInner = 0x4b311d;
  const ironDark = 0x34383d;
  const ironRivet = 0x565b61;
  const copperMid = 0xb56d45;
  const copperBright = 0xcf8558;
  const copperPatina = 0x5d8271; // oxidized bronze/copper patina, NOT water
  const brassCol = 0xc29c49;
  const postWood = 0x69462b;
  const postDark = 0x4d321d;
  const endgrainCol = 0xb28759;

  const setVox = (x, y, z, col, mat) => {
    if (x < 0 || x >= W || y < 0 || y >= H || z < 0 || z >= D) return;
    g.set(x, y, z, col, mat);
  };

  // Stone drain pad (y = 0..4), octagonal with subtle mossy joints
  for (let x = cx - 22; x <= cx + 22; x++) {
    for (let z = cz - 26; z <= cz + 20; z++) {
      const dx = Math.abs(x - cx);
      const dz = Math.abs(z - (cz - 3));
      if (dx + dz > 34 || dx > 21 || dz > 22) continue;
      for (let y = 0; y <= 3; y++) {
        const isEdge = dx >= 20 || dz >= 21 || dx + dz >= 33;
        const seam = (x % 8 === 0) || (z % 8 === 0);
        const hVal = hash3(x, y, z);
        let col = stoneMid;
        let mat = 'stone';
        if (seam && y === 3) {
          col = hVal > 0.6 ? mossGreen : stoneDark;
          mat = hVal > 0.6 ? 'foliage' : 'stone';
        } else if (isEdge) {
          col = hVal > 0.5 ? stoneDark : stoneMid;
        } else {
          col = hVal > 0.65 ? stoneLight : hVal > 0.25 ? stoneMid : stoneDark;
        }
        setVox(x, y, z, col, mat);
      }
    }
  }

  // Timber chock blocks supporting the rain barrel (y = 4..5)
  for (const offset of [-11, 11]) {
    for (let x = cx + offset - 2; x <= cx + offset + 2; x++) {
      for (let z = cz - 14; z <= cz + 14; z++) {
        if (Math.hypot(x - cx, z - cz) > 19) continue;
        setVox(x, 4, z, oakDark, 'timber');
        setVox(x, 5, z, oakMid, 'timber');
      }
    }
  }

  // Hollow watertight DRY oak rain barrel (y = 6..47)
  const yBot = 6;
  const yTop = 47;
  const barrelH = yTop - yBot;
  const hoopYs = [9, 17, 29, 39, 45];

  for (let y = yBot; y <= yTop; y++) {
    const t = (y - yBot) / barrelH; // 0..1
    const bulge = Math.sin(t * Math.PI) * 3.0;
    const outerR = 14.2 + bulge;
    const innerR = outerR - 2.2;
    const isBottom = y <= yBot + 2;
    const isHoop = hoopYs.some((hy) => y === hy || y === hy + 1);

    for (let x = cx - 20; x <= cx + 20; x++) {
      for (let z = cz - 20; z <= cz + 20; z++) {
        const dx = x - cx;
        const dz = z - cz;
        const r = Math.hypot(dx, dz);

        if (isBottom) {
          if (r <= outerR) {
            setVox(x, y, z, y === yBot + 2 ? oakDryInner : oakDark, 'timber');
          }
          continue;
        }

        // Completely hollow DRY interior (r < innerR left empty!)
        if (r >= innerR && r <= outerR) {
          const angle = Math.atan2(dz, dx);
          const staveIdx = Math.floor(((angle + Math.PI) / (2 * Math.PI)) * 18);
          const isSeam = Math.abs((((angle + Math.PI) / (2 * Math.PI)) * 18) % 1) < 0.09;
          const isOuterRim = r > outerR - 1.0;

          if (isHoop && isOuterRim) {
            const isRivet = (staveIdx % 3 === 0) && y === Math.floor(hoopYs.find((hy) => y === hy || y === hy + 1) ?? y);
            setVox(x, y, z, isRivet ? ironRivet : ironDark, 'iron');
          } else if (y === yTop) {
            setVox(x, y, z, staveIdx % 2 === 0 ? endgrainCol : oakLight, 'endgrain');
          } else if (r < innerR + 0.9) {
            setVox(x, y, z, hash3(x, y, z) > 0.65 ? oakDark : oakDryInner, 'timber');
          } else {
            const col = isSeam
              ? oakDark
              : staveIdx % 3 === 0
                ? oakLight
                : staveIdx % 2 === 0
                  ? oakMid
                  : oakDark;
            setVox(x, y, z, col, 'timber');
          }
        }
      }
    }
  }

  // Brass spigot tap near bottom front of barrel (z = cz + outerR)
  for (let z = cz + 15; z <= cz + 21; z++) {
    setVox(cx, 12, z, brassCol, 'brass');
    setVox(cx, 13, z, brassCol, 'brass');
    setVox(cx - 1, 12, z, brassCol, 'brass');
  }
  // Spigot nozzle turning down
  for (let y = 9; y <= 11; y++) {
    setVox(cx, y, cz + 21, brassCol, 'brass');
    setVox(cx - 1, y, cz + 21, brassCol, 'brass');
  }
  // Spigot lever handle
  for (let y = 14; y <= 16; y++) {
    setVox(cx, y, cz + 19, ironDark, 'iron');
  }
  setVox(cx - 1, 16, cz + 19, brassCol, 'brass');
  setVox(cx + 1, 16, cz + 19, brassCol, 'brass');

  // Heavy timber wall post behind the barrel (z = cz - 23..-16)
  const postZ0 = cz - 23;
  const postZ1 = cz - 17;
  for (let y = 4; y <= 92; y++) {
    for (let x = cx - 5; x <= cx + 5; x++) {
      for (let z = postZ0; z <= postZ1; z++) {
        const isCap = y === 92;
        const col = isCap
          ? endgrainCol
          : hash3(x, y, z) > 0.62
            ? postDark
            : postWood;
        setVox(x, y, z, col, isCap ? 'endgrain' : 'timber');
      }
    }
  }

  // Crossbeam / roof eave stub at top of wall post
  for (let y = 84; y <= 90; y++) {
    for (let x = cx - 16; x <= cx + 16; x++) {
      for (let z = postZ0 - 2; z <= postZ1 + 3; z++) {
        if (y === 90 && (z === postZ0 - 2 || z === postZ1 + 3)) continue;
        setVox(x, y, z, hash3(x, y, z) > 0.55 ? postWood : postDark, 'timber');
      }
    }
  }

  // Horizontal copper roof gutter trough under the eave (DRY hollow channel)
  for (let x = cx - 16; x <= cx + 16; x++) {
    for (let z = postZ1 + 3; z <= postZ1 + 8; z++) {
      const isBottom = true;
      if (isBottom) setVox(x, 79, z, copperMid, 'metal');
    }
    setVox(x, 80, postZ1 + 3, copperMid, 'metal');
    setVox(x, 81, postZ1 + 3, copperBright, 'metal');
    setVox(x, 80, postZ1 + 8, copperMid, 'metal');
    setVox(x, 81, postZ1 + 8, hash3(x, 81, 0) > 0.72 ? copperPatina : copperBright, 'metal');
  }

  // Vertical riveted copper downspout pipe leading into the dry barrel mouth
  const pipeZ = postZ1 + 5;
  for (let y = 52; y <= 79; y++) {
    const isBand = y === 58 || y === 67 || y === 75;
    for (let dx = -3; dx <= 3; dx++) {
      for (let dz = -2; dz <= 2; dz++) {
        const edge = Math.abs(dx) === 3 || Math.abs(dz) === 2;
        if (!edge) continue; // hollow pipe
        let col = hash3(cx + dx, y, pipeZ + dz) > 0.8 ? copperPatina : copperMid;
        if (isBand) col = ironDark;
        setVox(cx + dx, y, pipeZ + dz, col, isBand ? 'iron' : 'metal');
      }
    }
  }

  // Iron wall brackets securing the downspout to the timber post
  for (const by of [58, 67, 75]) {
    for (let z = postZ1 - 1; z <= pipeZ + 2; z++) {
      setVox(cx - 4, by, z, ironDark, 'iron');
      setVox(cx + 4, by, z, ironDark, 'iron');
    }
    setVox(cx - 4, by, pipeZ + 3, ironRivet, 'iron');
    setVox(cx + 4, by, pipeZ + 3, ironRivet, 'iron');
  }

  // Angled elbow spout curving over the dry barrel rim (y = 52..45)
  for (let s = 0; s <= 7; s++) {
    const ey = 52 - s;
    const ez = pipeZ + s;
    for (let dx = -2; dx <= 2; dx++) {
      for (let dz = -2; dz <= 2; dz++) {
        const edge = Math.abs(dx) === 2 || Math.abs(dz) === 2;
        if (!edge) continue;
        setVox(cx + dx, ey, ez + dz, s === 7 ? copperBright : copperMid, 'metal');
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
    fluidContainers,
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
  fluidContainers,
  interactionSockets,
  build,
  buildVisual,
};
