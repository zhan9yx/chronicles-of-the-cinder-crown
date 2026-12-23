import { VoxelCraftGrid, buildCraftAssetHandle, lerpColorHex, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';

export const entryId = 'drop_skull_beast_trophy';
const VS = 0.012;
const MAT_KEYS = ['plaster', 'stone', 'endgrain'];

export const lootMetadata = {
  taxonomyTags: ['apex', 'beast', 'undead', 'predator'],
  dropDimension: 'hard_trophy',
  tierHint: 'high_apex',
  tierTintSupported: true,
  cookingCategory: null,
  forgingCategory: 'trophy_skull',
  baseStackMax: 20,
  elementTintChannels: ['stone'],
};

function ellipDist(x, y, z, cx, cy, cz, rx, ry, rz) {
  return ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 + ((z - cz) / rz) ** 2;
}

function carveSkullShell(grid) {
  const boneLight = 0xe3dcc9;
  const boneMid = 0xcfc4ac;
  const boneDark = 0x8e836f;
  const stoneTrim = 0x6f685c;

  for (let y = 1; y < 22; y++) {
    for (let z = 3; z < 34; z++) {
      for (let x = 3; x < 29; x++) {
        const dx = x - 16;
        const brain = ellipDist(x, y, z, 16, 11.2, 13.5, 8.2, 7.2, 8.8);
        const brow = ellipDist(x, y, z, 16, 12.8, 19.8, 7.6, 4.4, 5.2);
        const snout = ellipDist(x, y, z, 16, 6.2, 24.5, 5.4, 4.2, 8.0);
        const muzzleTip = ellipDist(x, y, z, 16, 5.2, 29.8, 4.1, 3.0, 4.2);

        const solid = brain <= 1.0 || brow <= 1.0 || snout <= 1.0 || muzzleTip <= 1.0;
        if (!solid) continue;

        // Cleanly hollowed inner cranial cavity so sockets show dark depth
        const innerCavity = ellipDist(x, y, z, 16, 10.6, 13.8, 5.4, 4.8, 5.6) <= 1.0;
        if (innerCavity) continue;

        // Prominent sagittal crest along top centerline of braincase
        const crest = Math.abs(dx) < 1.2 && y > 15 && z > 7 && z < 19;
        // Raised nasal bridge ridge along top of snout
        const nasalBridge = Math.abs(dx) < 1.6 && y >= 8 && y <= 11 && z >= 20 && z <= 29;
        // Suture shading lines
        const suture = Math.abs(z - 15) <= 0.5 && y > 13 && Math.abs(dx) < 5;

        let col = lerpColorHex(boneMid, boneLight, Math.min(1, Math.max(0, (y - 3) / 14)));
        let mat = 'plaster';
        if (crest || nasalBridge) {
          col = shadeColorHex(boneLight, 1.06, 0.12);
          mat = 'plaster';
        } else if (suture) {
          col = stoneTrim;
          mat = 'stone';
        } else if (y < 6 && z < 19) {
          col = boneDark;
          mat = 'stone';
        }
        grid.set(x, y, z, col, mat);
      }
    }
  }

  // Hollowed twin orbital sockets carved deeply into brow/cheeks
  for (const side of [-1, 1]) {
    const ox = 16 + side * 5.6;
    const oy = 10.8;
    const oz = 21.2;
    for (let y = 6; y <= 16; y++) {
      for (let z = 16; z <= 26; z++) {
        for (let x = 3; x <= 29; x++) {
          const d = ellipDist(x, y, z, ox, oy, oz, 3.1, 3.0, 3.8);
          if (d <= 0.92) {
            if (grid.inBounds(x, y, z)) grid.cells[grid._idx(x, y, z)] = 0;
          } else if (d <= 1.28 && grid.isSolid(x, y, z)) {
            grid.set(x, y, z, 0x5c5347, 'stone');
          }
        }
      }
    }
  }

  // Hollowed piriform nasal cavity at snout front
  for (let y = 3; y <= 9; y++) {
    for (let z = 28; z <= 34; z++) {
      for (let x = 13; x <= 19; x++) {
        const d = ellipDist(x, y, z, 16, 6.4, 32.0, 2.2, 2.1, 3.2);
        if (d <= 0.95) {
          if (grid.inBounds(x, y, z)) grid.cells[grid._idx(x, y, z)] = 0;
        } else if (d <= 1.3 && grid.isSolid(x, y, z)) {
          grid.set(x, y, z, 0x5a5045, 'stone');
        }
      }
    }
  }

  // Flared zygomatic arches (cheekbones) framing orbital sockets
  for (const side of [-1, 1]) {
    const steps = 28;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const arcX = 16 + side * (7.2 + Math.sin(t * Math.PI) * 3.1);
      const arcY = 7.2 + Math.sin(t * Math.PI) * 1.1;
      const arcZ = 14.5 + t * 9.5;
      const c = lerpColorHex(boneMid, boneLight, Math.sin(t * Math.PI) * 0.65);
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          if (dx * dx + dy * dy <= 1.4) {
            grid.set(Math.round(arcX + dx), Math.round(arcY + dy), Math.round(arcZ), c, 'plaster');
          }
        }
      }
    }
  }
}

function addUpperToothRowAndFangs(grid) {
  // Grounded palate slab + upper alveolar ridge
  for (let z = 20; z <= 30; z++) {
    const halfW = Math.round(4.6 - Math.max(0, z - 25) * 0.35);
    for (let x = 16 - halfW; x <= 16 + halfW; x++) {
      grid.set(x, 3, z, 0xb6aa93, 'plaster');
      grid.set(x, 4, z, 0x8d806b, 'stone');
    }
  }

  // Incisors across front arc
  for (const ix of [14, 15, 17, 18]) {
    grid.set(ix, 2, 31, 0xf2ede0, 'plaster');
    grid.set(ix, 1, 31, 0xe8e2d0, 'plaster');
  }

  // Prominent curved predator upper canine fangs
  for (const side of [-1, 1]) {
    const fx = 16 + side * 3.6;
    grid.set(fx, 3, 29, 0x8d7b64, 'endgrain');
    grid.set(fx, 2, 29, 0xf2eee2, 'plaster');
    grid.set(fx, 1, 30, 0xf7f5eb, 'plaster');
    grid.set(fx, 0, 30, 0xece8da, 'plaster');
  }

  // Serrated cheek molars along left/right maxilla
  for (const side of [-1, 1]) {
    for (const mz of [22, 24, 26]) {
      const mx = 16 + side * 4;
      grid.set(mx, 2, mz, 0xe6dfd0, 'plaster');
      grid.set(mx, 1, mz, 0xd4cbb6, 'plaster');
    }
  }

  // Solid rear occipital condyle resting base so skull sits cleanly at y = 0
  for (let z = 10; z <= 17; z++) {
    for (let x = 11; x <= 21; x++) {
      if (Math.hypot((x - 16) / 5.5, (z - 13.5) / 3.8) <= 1.0) {
        grid.set(x, 2, z, 0x7b7264, 'stone');
        grid.set(x, 1, z, 0x675f52, 'stone');
        grid.set(x, 0, z, 0x564f45, 'stone');
      }
    }
  }
}

function addSweptTrophyHorns(grid) {
  for (const side of [-1, 1]) {
    const steps = 36;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const hx = 16 + side * (5.2 + t * 8.4 + Math.sin(t * Math.PI) * 1.4);
      const hy = 15.6 + Math.sin(t * Math.PI * 0.72) * 5.2 + t * 2.2;
      const hz = 15.2 - t * 13.5;
      const ring = Math.sin(t * 24) > 0.65 ? 0.28 : 0;
      const r = (1.75 - t * 1.25) + ring;
      const col = lerpColorHex(0x4a392d, 0x9b8366, Math.pow(t, 0.7));
      const tone = ring > 0 ? shadeColorHex(col, 0.80, -0.05) : col;
      const ir = Math.ceil(r);
      for (let dy = -ir; dy <= ir; dy++) {
        for (let dz = -ir; dz <= ir; dz++) {
          for (let dx = -ir; dx <= ir; dx++) {
            if (dx * dx + dy * dy + dz * dz <= r * r + 0.2) {
              grid.set(Math.round(hx + dx), Math.round(hy + dy), Math.round(hz + dz), tone, 'endgrain');
            }
          }
        }
      }
    }
  }
}

function finalizeSingleGrounded(grid) {
  const { dimX, dimY, dimZ, cells } = grid;
  const total = cells.length;
  const strideY = dimX * dimZ;
  const mark = new Uint8Array(total);
  const bfs = new Int32Array(total);
  let bestStart = -1;
  let bestCount = 0;
  for (let i = 0; i < total; i++) {
    if (!cells[i] || mark[i]) continue;
    let hd = 0;
    let tl = 0;
    bfs[tl++] = i;
    mark[i] = 1;
    while (hd < tl) {
      const c = bfs[hd++];
      const y = Math.floor(c / strideY);
      const r = c - y * strideY;
      const z = Math.floor(r / dimX);
      const x = r - z * dimX;
      for (let dy = -1; dy <= 1; dy++) {
        const ny = y + dy;
        if (ny < 0 || ny >= dimY) continue;
        for (let dz = -1; dz <= 1; dz++) {
          const nz = z + dz;
          if (nz < 0 || nz >= dimZ) continue;
          for (let dx = -1; dx <= 1; dx++) {
            if (!dx && !dy && !dz) continue;
            const nx = x + dx;
            if (nx < 0 || nx >= dimX) continue;
            const ni = ny * strideY + nz * dimX + nx;
            if (cells[ni] && !mark[ni]) {
              mark[ni] = 1;
              bfs[tl++] = ni;
            }
          }
        }
      }
    }
    if (tl > bestCount) {
      bestCount = tl;
      bestStart = i;
    }
  }
  if (bestStart >= 0 && bestCount < total) {
    const keep = new Uint8Array(total);
    let hd = 0;
    let tl = 0;
    bfs[tl++] = bestStart;
    keep[bestStart] = 1;
    while (hd < tl) {
      const c = bfs[hd++];
      const y = Math.floor(c / strideY);
      const r = c - y * strideY;
      const z = Math.floor(r / dimX);
      const x = r - z * dimX;
      for (let dy = -1; dy <= 1; dy++) {
        const ny = y + dy;
        if (ny < 0 || ny >= dimY) continue;
        for (let dz = -1; dz <= 1; dz++) {
          const nz = z + dz;
          if (nz < 0 || nz >= dimZ) continue;
          for (let dx = -1; dx <= 1; dx++) {
            if (!dx && !dy && !dz) continue;
            const nx = x + dx;
            if (nx < 0 || nx >= dimX) continue;
            const ni = ny * strideY + nz * dimX + nx;
            if (cells[ni] && !keep[ni]) {
              keep[ni] = 1;
              bfs[tl++] = ni;
            }
          }
        }
      }
    }
    for (let i = 0; i < total; i++) {
      if (!keep[i]) cells[i] = 0;
    }
  }

  let minY = dimY;
  for (let y = 0; y < dimY; y++) {
    for (let i = 0; i < strideY; i++) {
      if (cells[y * strideY + i]) {
        minY = y;
        break;
      }
    }
    if (minY < dimY) break;
  }
  if (minY > 0 && minY < dimY) {
    for (let y = 0; y < dimY; y++) {
      const sy = y + minY;
      if (sy < dimY) cells.copyWithin(y * strideY, sy * strideY, (sy + 1) * strideY);
      else cells.fill(0, y * strideY, (y + 1) * strideY);
    }
  }
}

export function build(ctx = {}) {
  const grid = new VoxelCraftGrid(32, 24, 35, {
    voxelSizeMeters: VS,
    materialKeys: MAT_KEYS,
  });

  carveSkullShell(grid);
  addUpperToothRowAndFangs(grid);
  addSweptTrophyHorns(grid);
  finalizeSingleGrounded(grid);

  const lodLevel = ctx.lodLevel ?? 0;
  const activeGrid = lodLevel >= 1 ? grid.downsample(2) : grid;
  activeGrid.voxelSize = activeGrid.voxelSizeMeters;
  activeGrid.originX = 0;
  activeGrid.originY = 0;
  activeGrid.originZ = 0;

  const handle = buildCraftAssetHandle(entryId, activeGrid, {
    lodLevel: 0,
    materialKeys: MAT_KEYS,
    aoStrength: 1.0,
    heightGroundShade: 0.12,
  });

  return {
    ...handle,
    grid: activeGrid,
    materialKeys: MAT_KEYS,
    lootMetadata,
    meta: { ...handle.meta, materialKeys: MAT_KEYS, lootMetadata },
  };
}

export const buildVisual = build;

export const entry = {
  id: entryId,
  name: 'Beast Trophy Skull',
  packId: 'pack_universal_creature_loot_drops',
  category: 'relic',
  subcategory: 'universal_creature_loot_drop',
  voxelSizeMeters: VS,
  buildVisual: build,
  build,
  lootMetadata,
};

export const entries = [entry];
export default build;
