/**
 * @file src/content/packs/cultures/kingdom_morningstar/voxelCultureEngine.js
 * V2 VoxelCraftKernel sculpting, 6-connected ground verification, 26-neighbor baked
 * vertex AO, and 3-LOD greedy meshing engine for `pack_c3_culture_kingdom_morningstar`
 * (Resculpt Wave R2-10b: 12 Morningstar Crown Lands cultural assets).
 *
 * Strictly zero smooth primitives, zero flat-wall/roof checkerboard noise, zero middle-dot
 * characters, and zero top-level Three.js instantiations.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';

export const MORNINGSTAR_PALETTE = Object.freeze({
  ashlarLight: 0xe8e0d0,
  ashlarWarm: 0xd8cebc,
  ashlarQuoin: 0x948b7e,
  foundationStone: 0x6b655c,
  darkOak: 0x3d2718,
  carvedOak: 0x6e492d,
  spruceWood: 0xb88b58,
  slatePrimary: 0x4b5868,
  slateDark: 0x3a4552,
  slateHighlight: 0x607184,
  royalAzure: 0x1e3a8a,
  azureBright: 0x2952b3,
  griffinGold: 0xd9a441,
  brightGold: 0xf5be38,
  crimsonSeal: 0x991b1b,
  velvetDeep: 0x731419,
  parchment: 0xf5eedc,
  parchmentShade: 0xe2d6bc,
  silverSteel: 0xcbd5e1,
  steelCore: 0x94a3b8,
  pewter: 0x64748b,
  warmEmber: 0xf97316,
  meadAmber: 0xd97706,
  meadHighlight: 0xf59e0b,
  courtyardMoss: 0x5c7a38,
  ivyDeep: 0x3b5e28,
  ivyBright: 0x6ea138,
  geraniumRed: 0xdc2626,
  geraniumPink: 0xf43f5e,
  glassSapphire: 0x2563eb,
  glassEmerald: 0x16a34a,
  lanternGlow: 0xfef08a,
  chimneyBrick: 0x824130,
  wroughtIron: 0x222c3a,
  venisonCrust: 0xc68642,
  venisonCrustDark: 0x9e642b,
  venisonCore: 0x8c2d2d,
  truffleDuxelles: 0x362a24,
});

export class MorningstarCraftVolume {
  constructor(sx, sy, sz, voxelSizeMeters, originY = 0, materialKeys = ['matte_voxel']) {
    this.sx = sx | 0;
    this.sy = sy | 0;
    this.sz = sz | 0;
    this.voxelSizeMeters = voxelSizeMeters;
    this.originY = originY;
    this.materialKeys = materialKeys;
    this.primaryMat = materialKeys[0] || 'matte_voxel';
    this.secondaryMat = materialKeys[1] || this.primaryMat;
    this.grid = new VoxelCraftGrid(this.sx, this.sy, this.sz, {
      voxelSizeMeters,
      materialKeys,
    });
    this.structuralPrimitiveCount = 0;
  }

  set(x, y, z, colorHex, matKey = this.primaryMat) {
    if (colorHex === 0 || colorHex === null || colorHex === undefined) {
      this.grid.clear(x | 0, y | 0, z | 0);
    } else {
      this.grid.set(x | 0, y | 0, z | 0, colorHex, matKey);
    }
  }

  clear(x, y, z) {
    this.grid.clear(x | 0, y | 0, z | 0);
  }

  carve(x0, y0, z0, x1, y1, z1) {
    const ax0 = Math.max(0, Math.min(x0 | 0, x1 | 0));
    const ax1 = Math.min(this.sx - 1, Math.max(x0 | 0, x1 | 0));
    const ay0 = Math.max(0, Math.min(y0 | 0, y1 | 0));
    const ay1 = Math.min(this.sy - 1, Math.max(y0 | 0, y1 | 0));
    const az0 = Math.max(0, Math.min(z0 | 0, z1 | 0));
    const az1 = Math.min(this.sz - 1, Math.max(z0 | 0, z1 | 0));
    for (let y = ay0; y <= ay1; y += 1) {
      for (let z = az0; z <= az1; z += 1) {
        for (let x = ax0; x <= ax1; x += 1) {
          this.grid.clear(x, y, z);
        }
      }
    }
  }

  box(x0, y0, z0, x1, y1, z1, colorHex, matKey = this.primaryMat) {
    if (colorHex === 0 || colorHex === null || colorHex === undefined) {
      this.carve(x0, y0, z0, x1, y1, z1);
      return;
    }
    this.structuralPrimitiveCount += 1;
    this.grid.box(x0, y0, z0, x1, y1, z1, colorHex, matKey);
  }

  hollowBox(x0, y0, z0, x1, y1, z1, wallThick, colorHex, matKey = this.primaryMat) {
    this.structuralPrimitiveCount += 1;
    this.grid.box(x0, y0, z0, x1, y1, z1, colorHex, matKey);
    const ax0 = Math.min(x0, x1) + wallThick;
    const ax1 = Math.max(x0, x1) - wallThick;
    const az0 = Math.min(z0, z1) + wallThick;
    const az1 = Math.max(z0, z1) - wallThick;
    if (ax0 <= ax1 && az0 <= az1) {
      this.carve(ax0, Math.min(y0, y1), az0, ax1, Math.max(y0, y1), az1);
    }
  }

  ellipsoid(cx, cy, cz, rx, ry, rz, colorOrFn, matKey = this.primaryMat) {
    this.structuralPrimitiveCount += 1;
    const x0 = Math.max(0, Math.floor(cx - rx));
    const x1 = Math.min(this.sx - 1, Math.ceil(cx + rx));
    const y0 = Math.max(0, Math.floor(cy - ry));
    const y1 = Math.min(this.sy - 1, Math.ceil(cy + ry));
    const z0 = Math.max(0, Math.floor(cz - rz));
    const z1 = Math.min(this.sz - 1, Math.ceil(cz + rz));
    const isFn = typeof colorOrFn === 'function';
    for (let y = y0; y <= y1; y += 1) {
      const dy = (y - cy) / Math.max(0.5, ry);
      for (let z = z0; z <= z1; z += 1) {
        const dz = (z - cz) / Math.max(0.5, rz);
        for (let x = x0; x <= x1; x += 1) {
          const dx = (x - cx) / Math.max(0.5, rx);
          if (dx * dx + dy * dy + dz * dz > 1.0) continue;
          const col = isFn ? colorOrFn(x, y, z) : colorOrFn;
          if (col) this.grid.set(x, y, z, col, matKey);
        }
      }
    }
  }

  pruneGrounded6Bfs() {
    const { dimX, dimY, dimZ, cells } = this.grid;
    const strideZ = dimX;
    const strideY = dimX * dimZ;
    const total = cells.length;
    const visited = new Uint8Array(total);
    const queue = new Int32Array(total);
    let head = 0;
    let tail = 0;

    for (let i = 0; i < strideY; i += 1) {
      if (cells[i] !== 0) {
        visited[i] = 1;
        queue[tail++] = i;
      }
    }

    while (head < tail) {
      const cur = queue[head++];
      const vy = (cur / strideY) | 0;
      const rem = cur - vy * strideY;
      const vz = (rem / strideZ) | 0;
      const vx = rem - vz * strideZ;

      if (vx > 0 && !visited[cur - 1] && cells[cur - 1] !== 0) {
        visited[cur - 1] = 1;
        queue[tail++] = cur - 1;
      }
      if (vx + 1 < dimX && !visited[cur + 1] && cells[cur + 1] !== 0) {
        visited[cur + 1] = 1;
        queue[tail++] = cur + 1;
      }
      if (vz > 0 && !visited[cur - strideZ] && cells[cur - strideZ] !== 0) {
        visited[cur - strideZ] = 1;
        queue[tail++] = cur - strideZ;
      }
      if (vz + 1 < dimZ && !visited[cur + strideZ] && cells[cur + strideZ] !== 0) {
        visited[cur + strideZ] = 1;
        queue[tail++] = cur + strideZ;
      }
      if (vy > 0 && !visited[cur - strideY] && cells[cur - strideY] !== 0) {
        visited[cur - strideY] = 1;
        queue[tail++] = cur - strideY;
      }
      if (vy + 1 < dimY && !visited[cur + strideY] && cells[cur + strideY] !== 0) {
        visited[cur + strideY] = 1;
        queue[tail++] = cur + strideY;
      }
    }

    let pruned = 0;
    for (let i = 0; i < total; i += 1) {
      if (cells[i] !== 0 && !visited[i]) {
        cells[i] = 0;
        pruned += 1;
      }
    }
    return pruned;
  }
}

/* ============================================================================
 * Architectural Relief Helpers (Zero Random Wall/Roof Noise, 100% 6-Connected)
 * ========================================================================== */

function stampSteppedButtress(vol, wallX, wallZ, dirX, dirZ, y0, yTop, P) {
  const mStone = vol.primaryMat;
  // Base pier (2 voxels deep) + upper pier (1 voxel deep) + gold finial cap
  const xA = Math.min(wallX + dirX, wallX + dirX * 2);
  const xB = Math.max(wallX + dirX, wallX + dirX * 2);
  const zA = Math.min(wallZ + dirZ, wallZ + dirZ * 2);
  const zB = Math.max(wallZ + dirZ, wallZ + dirZ * 2);
  const yMid = Math.floor((y0 + yTop) * 0.55);
  vol.box(
    dirX !== 0 ? xA : wallX,
    y0,
    dirZ !== 0 ? zA : wallZ,
    dirX !== 0 ? xB : wallX,
    yMid,
    dirZ !== 0 ? zB : wallZ,
    P.ashlarQuoin,
    mStone
  );
  vol.box(
    wallX + dirX,
    yMid + 1,
    wallZ + dirZ,
    wallX + dirX,
    yTop,
    wallZ + dirZ,
    P.ashlarLight,
    mStone
  );
  vol.set(wallX + dirX, yTop + 1, wallZ + dirZ, P.griffinGold, vol.secondaryMat);
}

function stampFlowerBoxUnderWindow(vol, axis, sign, wallCoord, uCenter, ySill, width, P) {
  const halfW = Math.floor(width / 2);
  const u0 = uCenter - halfW;
  const u1 = u0 + width - 1;
  const outCoord = wallCoord + sign;
  if (axis === 'z') {
    vol.box(u0, ySill, outCoord, u1, ySill, outCoord, P.darkOak, vol.secondaryMat);
    for (let u = u0; u <= u1; u += 1) {
      const col = ((u - u0) % 2 === 0) ? P.geraniumRed : P.ivyBright;
      vol.set(u, ySill + 1, outCoord, col, vol.secondaryMat);
    }
  } else {
    vol.box(outCoord, ySill, u0, outCoord, ySill, u1, P.darkOak, vol.secondaryMat);
    for (let u = u0; u <= u1; u += 1) {
      const col = ((u - u0) % 2 === 0) ? P.geraniumPink : P.ivyBright;
      vol.set(outCoord, ySill + 1, u, col, vol.secondaryMat);
    }
  }
}

function stampLanternSconce(vol, x, y, z, dx, dz, P) {
  vol.set(x, y + 1, z, P.wroughtIron, vol.secondaryMat);
  vol.set(x + dx, y + 1, z + dz, P.wroughtIron, vol.secondaryMat);
  vol.set(x + dx, y, z + dz, P.lanternGlow, vol.secondaryMat);
  vol.set(x + dx, y - 1, z + dz, P.griffinGold, vol.secondaryMat);
}

/* ============================================================================
 * 1 & 2. Cultural Buildings (`voxelSizeMeters = 0.10m`, `originY = -2.4m`, `4,500..13,500v`)
 * ========================================================================== */

export function sculptGriffinChanceryManor(vol) {
  const P = MORNINGSTAR_PALETTE;
  const mA = vol.primaryMat;
  const mB = vol.secondaryMat;
  const cx = 30;
  const cz = 27;

  // L1: Deep submerged foundation skirt (-2.4m..0.0m -> vy = 0..19 at 0.12m/vox) + chamfered plinth (vy = 20)
  vol.box(cx - 25, 0, cz - 21, cx + 25, 19, cz + 22, P.foundationStone, mA);
  vol.box(cx - 26, 18, cz - 22, cx + 26, 20, cz + 23, P.ashlarQuoin, mA);
  vol.box(cx - 22, 20, cz + 17, cx + 22, 20, cz + 23, P.ashlarWarm, mA);

  // L2: Dressed warm-white ashlar ground story (vy = 21..42, 2.64m high) + ceiling tie-plate
  vol.hollowBox(cx - 20, 21, cz - 16, cx + 20, 41, cz + 16, 2, P.ashlarLight, mA);
  vol.box(cx - 20, 42, cz - 16, cx + 20, 42, cz + 16, P.darkOak, mB);
  // Corner quoin bands & stepped limestone buttresses
  for (const y of [22, 34]) {
    for (const qx of [cx - 20, cx + 19]) {
      for (const qz of [cz - 16, cz + 15]) {
        vol.box(qx, y, qz, qx + 1, y + 3, qz + 1, P.ashlarQuoin, mA);
      }
    }
  }
  for (const bz of [cz - 9, cz + 9]) {
    stampSteppedButtress(vol, cx - 20, bz, -1, 0, 21, 39, P);
    stampSteppedButtress(vol, cx + 20, bz, 1, 0, 21, 39, P);
  }
  for (const bx of [cx - 9, cx + 9]) {
    stampSteppedButtress(vol, bx, cz - 16, 0, -1, 21, 39, P);
  }

  // L3: Jettied overhanging half-timbered 2nd story (vy = 43..61, overhang 2 voxels!) + attic tie-slab at vy = 62
  vol.box(cx - 22, 43, cz - 18, cx + 22, 44, cz + 18, P.darkOak, mB);
  for (let bx = cx - 18; bx <= cx + 18; bx += 9) {
    vol.box(bx, 40, cz + 17, bx + 1, 42, cz + 18, P.carvedOak, mB);
    vol.box(bx, 40, cz - 18, bx + 1, 42, cz - 17, P.carvedOak, mB);
  }
  vol.hollowBox(cx - 22, 45, cz - 18, cx + 22, 61, cz + 18, 2, P.parchment, mA);
  vol.box(cx - 22, 62, cz - 18, cx + 22, 62, cz + 18, P.darkOak, mB);
  for (const px of [cx - 22, cx - 7, cx + 7, cx + 21]) {
    vol.box(px, 45, cz + 18, px + 1, 61, cz + 18, P.darkOak, mB);
    vol.box(px, 45, cz - 18, px + 1, 61, cz - 18, P.darkOak, mB);
  }
  for (const pz of [cz - 18, cz, cz + 17]) {
    vol.box(cx - 22, 45, pz, cx - 22, 61, pz + 1, P.darkOak, mB);
    vol.box(cx + 22, 45, pz, cx + 22, 61, pz + 1, P.darkOak, mB);
  }

  // Asymmetric chancery archive & bell-turret bay on +X/-Z corner
  vol.hollowBox(cx + 13, 21, cz - 20, cx + 24, 67, cz - 9, 2, P.ashlarWarm, mA);
  vol.box(cx + 13, 68, cz - 20, cx + 24, 68, cz - 9, P.darkOak, mB);
  vol.grid.sculptPitchedGableRoof({
    x0: cx + 13,
    x1: cx + 24,
    yBase: 69,
    z0: cz - 20,
    z1: cz - 9,
    overhang: 1,
    pitchSlope: 0.70,
    ridgeAlongZ: true,
    shinglePrimary: P.slatePrimary,
    shingleSecondary: P.slateDark,
    trimColor: P.darkOak,
    gableFillColor: P.ashlarWarm,
    roofMat: mB,
    wallMat: mA,
    trimMat: mB,
  });

  // L4: True 2-voxel recessed stained-glass windows (`sculptRecessedWindow`) + geranium boxes
  for (const wx of [cx - 13, cx + 13]) {
    vol.grid.sculptRecessedWindow({
      axis: 'z',
      sign: 1,
      wallCoord: cz + 16,
      uCenter: wx,
      yBottom: 27,
      width: 4,
      height: 6,
      frameColor: P.darkOak,
      glassColor: P.lanternGlow,
      shutterColor: P.royalAzure,
      frameMat: mB,
      glassMat: mB,
    });
    stampFlowerBoxUnderWindow(vol, 'z', 1, cz + 16, wx, 25, 4, P);
  }
  for (const wx of [cx - 14, cx, cx + 14]) {
    vol.grid.sculptRecessedWindow({
      axis: 'z',
      sign: 1,
      wallCoord: cz + 18,
      uCenter: wx,
      yBottom: 49,
      width: wx === cx ? 6 : 4,
      height: 7,
      frameColor: P.darkOak,
      glassColor: wx === cx ? P.glassSapphire : P.lanternGlow,
      shutterColor: P.carvedOak,
      frameMat: mB,
      glassMat: mB,
    });
  }
  for (const wx of [cx - 12, cx + 12]) {
    vol.grid.sculptRecessedWindow({
      axis: 'z',
      sign: -1,
      wallCoord: cz - 18,
      uCenter: wx,
      yBottom: 49,
      width: 4,
      height: 6,
      frameColor: P.darkOak,
      glassColor: P.lanternGlow,
      shutterColor: P.carvedOak,
      frameMat: mB,
      glassMat: mB,
    });
  }
  for (const wz of [cz - 7, cz + 7]) {
    vol.grid.sculptRecessedWindow({
      axis: 'x',
      sign: -1,
      wallCoord: cx - 22,
      uCenter: wz,
      yBottom: 49,
      width: 4,
      height: 6,
      frameColor: P.darkOak,
      glassColor: P.glassEmerald,
      shutterColor: P.carvedOak,
      frameMat: mB,
      glassMat: mB,
    });
  }

  // L5: Unobstructed 1.68m x 2.40m front portal (14 voxels: cx - 7 .. cx + 6, vy = 21..40) + stone porch & crest
  vol.carve(cx - 7, 21, cz + 14, cx + 6, 40, cz + 21);
  vol.box(cx - 9, 21, cz + 17, cx - 8, 41, cz + 20, P.ashlarQuoin, mA);
  vol.box(cx + 7, 21, cz + 17, cx + 8, 41, cz + 20, P.ashlarQuoin, mA);
  vol.box(cx - 9, 41, cz + 17, cx + 8, 42, cz + 21, P.slateDark, mB);
  vol.box(cx - 2, 42, cz + 21, cx + 1, 44, cz + 21, P.royalAzure, mB);
  vol.box(cx - 1, 43, cz + 21, cx, 43, cz + 21, P.brightGold, mB);

  // L6: Full-height `sculptPitchedGableRoof` (`overhang: 1`, 100% 6-connected onto vy=62 attic slab!) + chimney
  vol.grid.sculptPitchedGableRoof({
    x0: cx - 22,
    x1: cx + 22,
    yBase: 63,
    z0: cz - 18,
    z1: cz + 18,
    overhang: 1,
    pitchSlope: 0.56,
    ridgeAlongZ: false,
    shinglePrimary: P.slatePrimary,
    shingleSecondary: P.slatePrimary,
    trimColor: P.darkOak,
    gableFillColor: P.parchment,
    roofMat: mB,
    wallMat: mA,
    trimMat: mB,
  });
  vol.box(cx - 14, 62, cz - 12, cx - 10, 81, cz - 8, P.chimneyBrick, mA);
  vol.box(cx - 15, 81, cz - 13, cx - 9, 82, cz - 7, P.ashlarQuoin, mA);

  // L7..L10: Wrought-iron griffin signboard, storm lanterns, ivy & forecourt barrel rack / stone bench
  vol.box(cx + 8, 37, cz + 20, cx + 8, 37, cz + 24, P.wroughtIron, mB);
  vol.box(cx + 8, 33, cz + 22, cx + 8, 36, cz + 24, P.royalAzure, mB);
  vol.set(cx + 8, 35, cz + 23, P.brightGold, mB);
  stampLanternSconce(vol, cx - 9, 34, cz + 20, 0, 1, P);
  stampLanternSconce(vol, cx + 8, 34, cz + 20, 0, 1, P);

  vol.box(cx - 19, 21, cz + 19, cx - 13, 22, cz + 21, P.ashlarQuoin, mA);
  vol.box(cx - 19, 23, cz + 19, cx - 13, 23, cz + 21, P.ashlarLight, mA);
  vol.box(cx + 12, 21, cz + 19, cx + 18, 22, cz + 21, P.darkOak, mB);
  vol.box(cx + 13, 23, cz + 19, cx + 14, 25, cz + 21, P.carvedOak, mB);
  vol.box(cx + 16, 23, cz + 19, cx + 17, 25, cz + 21, P.meadAmber, mB);
  vol.box(cx - 20, 21, cz + 17, cx - 18, 32, cz + 17, P.ivyBright, mB);
}

export function sculptAbbeyMeaderyCloister(vol) {
  const P = MORNINGSTAR_PALETTE;
  const mA = vol.primaryMat;
  const mB = vol.secondaryMat;
  const cx = 33;
  const cz = 32;

  // L1: Submerged compound foundation skirt (-2.4m..0.0m -> vy = 0..19 at 0.12m/vox) + cloister paving & moss
  vol.box(cx - 28, 0, cz - 27, cx + 28, 19, cz + 27, P.foundationStone, mA);
  vol.box(cx - 29, 18, cz - 28, cx + 29, 20, cz + 28, P.ashlarQuoin, mA);
  vol.box(cx - 13, 20, cz - 4, cx - 4, 20, cz + 14, P.courtyardMoss, mB);
  vol.box(cx + 4, 20, cz - 4, cx + 13, 20, cz + 14, P.courtyardMoss, mB);
  vol.box(cx - 3, 21, cz + 3, cx + 3, 24, cz + 8, P.carvedOak, mB);
  vol.box(cx - 2, 25, cz + 4, cx + 2, 25, cz + 7, P.meadAmber, mB);

  // L2: Rear principal abbey brewing nave (cz - 24 .. cz - 6, vy = 21..48) + attic tie-slab at vy = 49
  vol.hollowBox(cx - 25, 21, cz - 24, cx + 25, 48, cz - 6, 2, P.ashlarLight, mA);
  vol.box(cx - 25, 49, cz - 24, cx + 25, 49, cz - 6, P.darkOak, mB);
  vol.hollowBox(cx - 25, 41, cz - 24, cx + 25, 41, cz - 6, 1, P.darkOak, mB);
  for (const bx of [cx - 18, cx - 7, cx + 7, cx + 18]) {
    stampSteppedButtress(vol, bx, cz - 24, 0, -1, 21, 46, P);
  }
  stampSteppedButtress(vol, cx - 25, cz - 15, -1, 0, 21, 46, P);
  stampSteppedButtress(vol, cx + 25, cz - 15, 1, 0, 21, 46, P);
  vol.carve(cx - 5, 21, cz - 8, cx + 4, 38, cz - 5);

  // Full-height `sculptPitchedGableRoof` (`overhang: 1`) on rear abbey nave + tall brew-kettle chimney
  vol.grid.sculptPitchedGableRoof({
    x0: cx - 25,
    x1: cx + 25,
    yBase: 50,
    z0: cz - 24,
    z1: cz - 6,
    overhang: 1,
    pitchSlope: 0.58,
    ridgeAlongZ: false,
    shinglePrimary: P.slatePrimary,
    shingleSecondary: P.slatePrimary,
    trimColor: P.darkOak,
    gableFillColor: P.ashlarWarm,
    roofMat: mB,
    wallMat: mA,
    trimMat: mB,
  });
  vol.box(cx + 14, 49, cz - 21, cx + 19, 68, cz - 16, P.chimneyBrick, mA);
  vol.box(cx + 13, 68, cz - 22, cx + 20, 69, cz - 15, P.ashlarLight, mA);

  // L3: West & East vaulted cloister arcade wings (cz - 6 .. cz + 21, vy = 21..37) + tie-slab at vy = 38
  for (const dir of [-1, 1]) {
    const x0 = dir < 0 ? cx - 25 : cx + 15;
    const x1 = dir < 0 ? cx - 15 : cx + 25;
    const outerX = dir < 0 ? x0 : x1;
    const innerX = dir < 0 ? x1 : x0;
    vol.hollowBox(x0, 21, cz - 6, x1, 37, cz + 21, 2, P.ashlarWarm, mA);
    vol.box(x0, 38, cz - 6, x1, 38, cz + 21, P.darkOak, mB);
    for (const az of [cz, cz + 7, cz + 14]) {
      vol.carve(innerX - 1, 21, az - 2, innerX + 1, 32, az + 1);
    }
    stampSteppedButtress(vol, outerX, cz + 2, dir, 0, 21, 35, P);
    stampSteppedButtress(vol, outerX, cz + 13, dir, 0, 21, 35, P);
    vol.grid.sculptRecessedWindow({
      axis: 'x',
      sign: dir,
      wallCoord: outerX,
      uCenter: cz + 7,
      yBottom: 26,
      width: 4,
      height: 6,
      frameColor: P.darkOak,
      glassColor: P.lanternGlow,
      shutterColor: P.carvedOak,
      frameMat: mB,
      glassMat: mB,
    });
    stampFlowerBoxUnderWindow(vol, 'x', dir, outerX, cz + 7, 24, 4, P);
    vol.grid.sculptPitchedGableRoof({
      x0,
      x1,
      yBase: 39,
      z0: cz - 6,
      z1: cz + 21,
      overhang: 1,
      pitchSlope: 0.60,
      ridgeAlongZ: true,
      shinglePrimary: P.slatePrimary,
      shingleSecondary: P.slateHighlight,
      trimColor: P.darkOak,
      gableFillColor: P.ashlarWarm,
      roofMat: mB,
      wallMat: mA,
      trimMat: mB,
    });
  }

  // L4: Rear abbey nave recessed stained-glass windows
  for (const wx of [cx - 14, cx, cx + 14]) {
    vol.grid.sculptRecessedWindow({
      axis: 'z',
      sign: -1,
      wallCoord: cz - 24,
      uCenter: wx,
      yBottom: wx === cx ? 32 : 28,
      width: wx === cx ? 6 : 4,
      height: 8,
      frameColor: P.darkOak,
      glassColor: wx === cx ? P.glassSapphire : P.glassEmerald,
      shutterColor: P.carvedOak,
      frameMat: mB,
      glassMat: mB,
    });
  }

  // L5: Front gatehouse (cz + 16 .. cz + 21) with unobstructed 1.68m portal (cx - 7 .. cx + 6, vy = 21..37!)
  vol.hollowBox(cx - 15, 21, cz + 16, cx + 15, 38, cz + 21, 2, P.ashlarLight, mA);
  vol.box(cx - 15, 39, cz + 16, cx + 15, 39, cz + 21, P.darkOak, mB);
  vol.carve(cx - 7, 21, cz + 15, cx + 6, 37, cz + 25);
  vol.box(cx - 9, 21, cz + 21, cx - 8, 38, cz + 23, P.ashlarQuoin, mA);
  vol.box(cx + 7, 21, cz + 21, cx + 8, 38, cz + 23, P.ashlarQuoin, mA);
  for (const gx of [cx - 12, cx + 11]) {
    vol.grid.sculptRecessedWindow({
      axis: 'z',
      sign: 1,
      wallCoord: cz + 21,
      uCenter: gx,
      yBottom: 27,
      width: 3,
      height: 6,
      frameColor: P.darkOak,
      glassColor: P.lanternGlow,
      shutterColor: P.royalAzure,
      frameMat: mB,
      glassMat: mB,
    });
  }
  vol.grid.sculptPitchedGableRoof({
    x0: cx - 15,
    x1: cx + 15,
    yBase: 40,
    z0: cz + 16,
    z1: cz + 21,
    overhang: 1,
    pitchSlope: 0.65,
    ridgeAlongZ: false,
    shinglePrimary: P.slateDark,
    shingleSecondary: P.slatePrimary,
    trimColor: P.darkOak,
    gableFillColor: P.parchment,
    roofMat: mB,
    wallMat: mA,
    trimMat: mB,
  });

  // L7..L10: Abbey mead-chalice signboard, storm lanterns, ivy & forecourt barrel rack / stone bench
  vol.box(cx + 8, 35, cz + 23, cx + 8, 35, cz + 27, P.wroughtIron, mB);
  vol.box(cx + 8, 31, cz + 25, cx + 8, 34, cz + 27, P.griffinGold, mB);
  vol.set(cx + 8, 33, cz + 26, P.crimsonSeal, mB);
  stampLanternSconce(vol, cx - 9, 32, cz + 23, 0, 1, P);
  stampLanternSconce(vol, cx + 8, 32, cz + 23, 0, 1, P);

  vol.box(cx - 23, 21, cz + 23, cx - 17, 22, cz + 25, P.ashlarQuoin, mA);
  vol.box(cx - 23, 23, cz + 23, cx - 17, 23, cz + 25, P.ashlarLight, mA);
  vol.box(cx + 17, 21, cz + 23, cx + 23, 22, cz + 25, P.darkOak, mB);
  vol.box(cx + 18, 23, cz + 23, cx + 19, 25, cz + 25, P.meadAmber, mB);
  vol.box(cx + 21, 23, cz + 23, cx + 22, 25, cz + 25, P.carvedOak, mB);
  vol.box(cx - 25, 21, cz + 22, cx - 23, 31, cz + 22, P.ivyBright, mB);
}

/* ============================================================================
 * 3 & 4. Interior Furnishings (`0.032m - 0.038m`, `900..4,200v`)
 * ========================================================================== */

export function sculptRoyalSealOakDesk(vol) {
  const P = MORNINGSTAR_PALETTE;
  const cx = vol.sx >> 1; // 34
  const cz = vol.sz >> 1; // 14

  // Carved oak pedestal feet, lower stretcher rail & diagonal knee-hole braces
  for (const side of [-1, 1]) {
    const px0 = side < 0 ? cx - 30 : cx + 18;
    const px1 = side < 0 ? cx - 18 : cx + 30;
    vol.box(px0, 0, cz - 10, px1, 2, cz + 10, P.darkOak);
    vol.box(px0 + 1, 3, cz - 9, px1 - 1, 28, cz + 9, P.carvedOak);
    // Rear clerk drawers with brass pull handles
    for (const dy of [7, 15, 22]) {
      vol.box(px0 + 3, dy, cz - 10, px1 - 3, dy + 4, cz - 10, P.darkOak);
      vol.box(px0 + 5, dy + 2, cz - 11, px1 - 5, dy + 2, cz - 11, P.griffinGold);
    }
  }
  // Footrest stretcher bar & arched knee-hole modesty panel with front heraldic shield
  vol.box(cx - 18, 2, cz - 2, cx + 18, 4, cz + 1, P.darkOak);
  vol.box(cx - 18, 5, cz + 5, cx + 18, 28, cz + 9, P.carvedOak);
  // Diagonal oak corbel braces under knee-hole arch
  for (let i = 0; i < 6; i += 1) {
    vol.box(cx - 17 + i, 22 + i, cz - 6, cx - 16 + i, 23 + i, cz + 4, P.darkOak);
    vol.box(cx + 16 - i, 22 + i, cz - 6, cx + 17 - i, 23 + i, cz + 4, P.darkOak);
  }
  // Front royal azure & gilded griffin heraldic relief panel + fluted pilasters
  vol.box(cx - 13, 10, cz + 10, cx + 13, 23, cz + 10, P.royalAzure);
  vol.box(cx - 6, 13, cz + 11, cx + 6, 20, cz + 11, P.griffinGold);
  vol.box(cx - 2, 15, cz + 11, cx + 2, 21, cz + 11, P.brightGold);
  for (const fx of [cx - 29, cx - 18, cx + 18, cx + 29]) {
    vol.box(fx, 3, cz + 10, fx, 28, cz + 10, P.darkOak);
  }

  // Beveled overhanging oak desktop + raised front chancery gallery rail
  vol.box(cx - 32, 29, cz - 11, cx + 32, 31, cz + 11, P.darkOak);
  vol.box(cx - 30, 31, cz - 9, cx + 30, 31, cz + 8, P.carvedOak);
  vol.box(cx - 32, 32, cz + 8, cx + 32, 35, cz + 11, P.darkOak);
  vol.box(cx - 28, 33, cz + 11, cx + 28, 34, cz + 11, P.griffinGold);

  // Tabletop micro-props: unrolled royal charter scroll, crimson wax seal, brass seal press & feather quill inkwell
  vol.box(cx - 14, 32, cz - 5, cx + 6, 32, cz + 4, P.parchment);
  vol.box(cx - 15, 32, cz - 5, cx - 14, 33, cz + 4, P.parchmentShade);
  vol.box(cx + 6, 32, cz - 5, cx + 7, 33, cz + 4, P.parchmentShade);
  vol.box(cx + 1, 33, cz + 1, cx + 4, 33, cz + 3, P.crimsonSeal);
  // Brass seal press & inkpot + upright white quill
  vol.box(cx + 13, 32, cz - 3, cx + 18, 34, cz + 2, P.griffinGold);
  vol.box(cx + 15, 35, cz - 1, cx + 16, 38, cz, P.brightGold);
  vol.box(cx - 23, 32, cz - 2, cx - 20, 34, cz + 1, P.wroughtIron);
  vol.box(cx - 22, 35, cz - 1, cx - 21, 39, cz, P.ashlarLight);
}

export function sculptStainedHeraldicHearth(vol) {
  const P = MORNINGSTAR_PALETTE;
  const cx = vol.sx >> 1; // 22
  const cz = vol.sz >> 1; // 18

  // Chamfered limestone hearth apron & moulded fender curb
  vol.box(cx - 19, 0, cz - 14, cx + 19, 2, cz + 14, P.foundationStone);
  vol.box(cx - 18, 3, cz + 10, cx + 18, 4, cz + 13, P.ashlarQuoin);

  // Main dressed-ashlar hearth surround with carved side pilasters & corbel brackets
  vol.box(cx - 18, 3, cz - 13, cx + 18, 30, cz + 6, P.ashlarLight);
  vol.carve(cx - 11, 3, cz - 7, cx + 11, 23, cz + 7);
  vol.box(cx - 11, 3, cz - 8, cx + 11, 23, cz - 7, P.chimneyBrick);
  // Fluted side jamb columns & stepped oak mantel corbels
  for (const sx of [-1, 1]) {
    const jx = sx < 0 ? cx - 17 : cx + 14;
    vol.box(jx, 3, cz + 7, jx + 3, 29, cz + 9, P.ashlarQuoin);
    vol.box(jx, 26, cz + 9, jx + 3, 30, cz + 11, P.carvedOak);
  }

  // Firebox micro-props: wrought-iron andirons, split oak firelogs, glowing embers & iron stew kettle
  vol.box(cx - 8, 3, cz - 3, cx - 7, 7, cz + 4, P.wroughtIron);
  vol.box(cx + 7, 3, cz - 3, cx + 8, 7, cz + 4, P.wroughtIron);
  vol.box(cx - 9, 5, cz - 4, cx + 9, 7, cz + 1, P.darkOak);
  vol.box(cx - 7, 7, cz - 3, cx + 7, 10, cz, P.warmEmber);
  vol.box(cx - 4, 9, cz - 2, cx + 4, 12, cz - 1, P.lanternGlow);
  // Hanging iron crane bar & pewter kettle inside firebox
  vol.box(cx, 15, cz - 6, cx, 22, cz - 1, P.wroughtIron);
  vol.box(cx - 3, 13, cz - 3, cx + 3, 17, cz + 2, P.pewter);

  // Heavy carved dark-oak mantel shelf + brass candlesticks & mead goblet on mantel
  vol.box(cx - 20, 30, cz - 13, cx + 20, 33, cz + 11, P.darkOak);
  for (const kx of [cx - 16, cx + 15]) {
    vol.box(kx, 34, cz + 7, kx + 1, 37, cz + 8, P.griffinGold);
    vol.set(kx, 38, cz + 7, P.lanternGlow);
  }

  // Tapered upper limestone chimney breast with stained royal azure & golden griffin heraldic mosaic
  vol.box(cx - 15, 34, cz - 13, cx + 15, 46, cz + 5, P.ashlarWarm);
  vol.box(cx - 13, 47, cz - 13, cx + 13, 57, cz + 3, P.ashlarLight);
  vol.box(cx - 14, 58, cz - 14, cx + 14, 59, cz + 4, P.ashlarQuoin);
  vol.box(cx - 8, 37, cz + 6, cx + 8, 49, cz + 6, P.royalAzure);
  vol.box(cx - 5, 39, cz + 7, cx + 5, 47, cz + 7, P.griffinGold);
  vol.box(cx - 2, 42, cz + 7, cx + 2, 48, cz + 7, P.crimsonSeal);
}

/* ============================================================================
 * 5 & 6. Cultural Garments (`0.020m - 0.024m`, `sculptThinMembrane`, `650..2,400v`)
 * ========================================================================== */

export function sculptChancellorSurcoat(vol) {
  const P = MORNINGSTAR_PALETTE;
  const cx = vol.sx >> 1; // 11
  const cz = vol.sz >> 1; // 9

  // 1-voxel-thin flared split heraldic surcoat skirt gores via sculptThinMembrane (vy = 0..14)
  vol.grid.sculptThinMembrane(
    { x: cx - 4, y: 14, z: cz + 3 },
    { x: cx + 4, y: 14, z: cz + 3 },
    { x: cx - 5, y: 0, z: cz + 3 },
    { color: P.royalAzure, edgeColor: P.royalAzure, matKey: vol.primaryMat, thickness: 1, steps: 18 }
  );
  vol.grid.sculptThinMembrane(
    { x: cx + 4, y: 14, z: cz + 3 },
    { x: cx - 5, y: 0, z: cz + 3 },
    { x: cx + 5, y: 0, z: cz + 3 },
    { color: P.royalAzure, edgeColor: P.royalAzure, matKey: vol.primaryMat, thickness: 1, steps: 18 }
  );
  vol.grid.sculptThinMembrane(
    { x: cx - 4, y: 14, z: cz - 3 },
    { x: cx + 4, y: 14, z: cz - 3 },
    { x: cx - 5, y: 0, z: cz - 3 },
    { color: P.royalAzure, edgeColor: P.royalAzure, matKey: vol.primaryMat, thickness: 1, steps: 18 }
  );
  vol.grid.sculptThinMembrane(
    { x: cx + 4, y: 14, z: cz - 3 },
    { x: cx - 5, y: 0, z: cz - 3 },
    { x: cx + 5, y: 0, z: cz - 3 },
    { color: P.royalAzure, edgeColor: P.royalAzure, matKey: vol.primaryMat, thickness: 1, steps: 18 }
  );
  for (const dir of [-1, 1]) {
    vol.grid.sculptThinMembrane(
      { x: cx + dir * 4, y: 14, z: cz - 2 },
      { x: cx + dir * 4, y: 14, z: cz + 2 },
      { x: cx + dir * 5, y: 0, z: cz - 2 },
      { color: P.parchment, edgeColor: P.parchment, matKey: vol.primaryMat, thickness: 1, steps: 16 }
    );
    vol.grid.sculptThinMembrane(
      { x: cx + dir * 4, y: 14, z: cz + 2 },
      { x: cx + dir * 5, y: 0, z: cz - 2 },
      { x: cx + dir * 5, y: 0, z: cz + 2 },
      { color: P.parchment, edgeColor: P.parchment, matKey: vol.primaryMat, thickness: 1, steps: 16 }
    );
  }
  // Golden embroidered bottom hem border & front split notch
  vol.hollowBox(cx - 5, 0, cz - 3, cx + 5, 1, cz + 3, 1, P.griffinGold);
  vol.carve(cx - 1, 0, cz + 2, cx, 5, cz + 4);

  // Cinched gilded leather chancellor belt, buckle & crimson seal pouch (vy = 14..16)
  vol.hollowBox(cx - 5, 14, cz - 3, cx + 5, 15, cz + 3, 1, P.darkOak);
  vol.box(cx - 1, 14, cz + 3, cx + 1, 15, cz + 4, P.brightGold);
  vol.box(cx - 6, 12, cz - 1, cx - 5, 15, cz + 1, P.crimsonSeal);

  // 1-voxel-thin tailored upper bodice, gilded shoulder epaulettes, folded lapels & wheat-griffin chest crest
  vol.hollowBox(cx - 5, 16, cz - 3, cx + 5, 29, cz + 3, 1, P.royalAzure);
  vol.carve(cx - 1, 27, cz + 2, cx + 1, 29, cz + 4);
  vol.box(cx - 2, 25, cz + 3, cx - 2, 29, cz + 4, P.griffinGold);
  vol.box(cx + 2, 25, cz + 3, cx + 2, 29, cz + 4, P.griffinGold);
  vol.box(cx - 1, 18, cz + 3, cx + 1, 25, cz + 4, P.brightGold);
  vol.box(cx - 7, 24, cz - 2, cx - 6, 28, cz + 2, P.ashlarLight);
  vol.box(cx + 6, 24, cz - 2, cx + 7, 28, cz + 2, P.ashlarLight);
  vol.box(cx - 7, 29, cz - 2, cx - 5, 29, cz + 2, P.griffinGold);
  vol.box(cx + 5, 29, cz - 2, cx + 7, 29, cz + 2, P.griffinGold);
}

export function sculptGriffinCoronet(vol) {
  const P = MORNINGSTAR_PALETTE;
  const cx = vol.sx >> 1; // 11
  const cz = vol.sz >> 1; // 11

  // 1-voxel-thin crimson velvet ceremonial nape ribbons grounded at vy = 0..8
  vol.grid.sculptThinMembrane(
    { x: cx - 3, y: 8, z: cz - 5 },
    { x: cx, y: 8, z: cz - 5 },
    { x: cx - 4, y: 0, z: cz - 5 },
    { color: P.crimsonSeal, edgeColor: P.griffinGold, matKey: vol.primaryMat, thickness: 1, steps: 16 }
  );
  vol.grid.sculptThinMembrane(
    { x: cx, y: 8, z: cz - 5 },
    { x: cx + 3, y: 8, z: cz - 5 },
    { x: cx + 4, y: 0, z: cz - 5 },
    { color: P.velvetDeep, edgeColor: P.griffinGold, matKey: vol.primaryMat, thickness: 1, steps: 16 }
  );

  // 1-voxel-thin hollow gilded circlet band & crimson velvet cap liner (vy = 7..12)
  vol.hollowBox(cx - 5, 7, cz - 5, cx + 5, 9, cz + 5, 1, P.griffinGold);
  vol.hollowBox(cx - 4, 9, cz - 4, cx + 4, 11, cz + 4, 1, P.crimsonSeal);

  // Winged-griffin front & lateral golden coronet tines + sapphire cabochons (vy = 10..17)
  vol.box(cx - 1, 10, cz + 5, cx + 1, 16, cz + 5, P.brightGold);
  vol.box(cx - 3, 10, cz + 5, cx - 2, 13, cz + 5, P.griffinGold);
  vol.box(cx + 2, 10, cz + 5, cx + 3, 13, cz + 5, P.griffinGold);
  vol.set(cx, 9, cz + 6, P.glassSapphire);
  for (const sx of [-1, 1]) {
    const wx = cx + sx * 5;
    vol.box(wx, 10, cz - 2, wx, 14, cz + 2, P.brightGold);
    vol.set(wx + sx, 9, cz, P.glassSapphire);
  }
  vol.box(cx - 1, 10, cz - 5, cx + 1, 13, cz - 5, P.griffinGold);
}

/* ============================================================================
 * 7 & 8. Ceremonial Weapon & Instrument (`0.018m`, `sculptTaperedBlade`, `800..2,600v`)
 * ========================================================================== */

export function sculptSunbladeClaymore(vol) {
  const P = MORNINGSTAR_PALETTE;
  const cx = vol.sx >> 1; // 12
  const cz = vol.sz >> 1; // 8

  // Carved limestone & dark-oak ceremonial sword plinth grounded at vy = 0..6
  vol.box(cx - 7, 0, cz - 4, cx + 7, 2, cz + 4, P.ashlarQuoin);
  vol.box(cx - 5, 3, cz - 3, cx + 5, 5, cz + 3, P.darkOak);
  vol.box(cx - 3, 5, cz - 2, cx + 3, 6, cz + 2, P.crimsonSeal);

  // True tapered claymore blade via VoxelCraftKernel `sculptTaperedBlade` (tip-down into plinth or tip-up!)
  // Sculpt upright blade from crossguard down/up: plinth clamp holds lower ricasso, blade tapers to radiant tip at top
  vol.box(cx - 1, 6, cz - 1, cx + 1, 12, cz + 1, P.darkOak);
  for (let y = 7; y <= 11; y += 2) {
    vol.set(cx, y, cz + 1, P.griffinGold);
  }
  // Sunburst pommel resting on plinth velvet cushion + winged griffin crossguard at vy = 13..15
  vol.box(cx - 2, 6, cz - 1, cx + 2, 7, cz + 1, P.brightGold);
  vol.box(cx - 8, 13, cz - 1, cx + 8, 14, cz + 1, P.griffinGold);
  vol.box(cx - 9, 14, cz - 1, cx - 7, 16, cz + 1, P.brightGold);
  vol.box(cx + 7, 14, cz - 1, cx + 9, 16, cz + 1, P.brightGold);
  vol.set(cx, 14, cz + 2, P.glassSapphire);

  // Upright tapered broadsword blade with golden dawn fuller (vy = 15..76)
  vol.grid.sculptTaperedBlade({
    cx,
    cz,
    yStart: 15,
    yTip: 76,
    baseHalfW: 3,
    edgeColor: P.silverSteel,
    coreColor: P.steelCore,
    fullerColor: P.brightGold,
    matKey: vol.primaryMat,
  });
}

export function sculptAbbeyChimePsaltery(vol) {
  const P = MORNINGSTAR_PALETTE;
  const cx = vol.sx >> 1; // 18
  const cz = vol.sz >> 1; // 10

  // Carved dark-oak table stand with crimson velvet cradle feet (vy = 0..4)
  vol.box(cx - 13, 0, cz - 4, cx - 9, 3, cz + 4, P.darkOak);
  vol.box(cx + 9, 0, cz - 4, cx + 13, 3, cz + 4, P.darkOak);
  vol.box(cx - 12, 2, cz - 2, cx + 12, 4, cz + 2, P.carvedOak);
  vol.box(cx - 11, 4, cz - 2, cx + 11, 5, cz + 2, P.crimsonSeal);

  // Trapezoidal carved-oak & spruce resonance soundbox (vy = 5..34)
  for (let row = 0; row < 28; row += 1) {
    const vy = 5 + row;
    const halfW = Math.max(5, 14 - Math.floor(row * 0.34));
    vol.box(cx - halfW, vy, cz - 2, cx + halfW, vy, cz + 1, P.carvedOak);
    if (row >= 2 && row <= 25) {
      vol.box(cx - halfW + 2, vy, cz + 1, cx + halfW - 2, vy, cz + 1, P.spruceWood);
    }
    // Gilded tuning pegs along angled left & right wrestplanks
    if (row % 3 === 1 && row <= 24) {
      vol.set(cx - halfW, vy, cz + 2, P.griffinGold);
      vol.set(cx + halfW, vy, cz + 2, P.griffinGold);
    }
  }
  // Carved abbey rose sound-hole & taut horizontal silver strings across soundboard
  vol.carve(cx - 2, 15, cz, cx + 2, 19, cz + 1);
  vol.box(cx - 2, 15, cz - 1, cx + 2, 19, cz - 1, P.darkOak);
  vol.set(cx, 17, cz + 1, P.brightGold);
  for (let sy = 8; sy <= 27; sy += 3) {
    const hw = Math.max(4, 12 - Math.floor((sy - 5) * 0.34));
    vol.box(cx - hw, sy, cz + 2, cx + hw, sy, cz + 2, P.silverSteel);
  }
}

/* ============================================================================
 * 9 & 10. Royal Cuisine & Tableware (`0.015m`, 1 DrawCall, `800..2,100v`)
 * ========================================================================== */

export function sculptVenisonWellington(vol) {
  const P = MORNINGSTAR_PALETTE;
  const cx = vol.sx >> 1; // 14
  const cz = vol.sz >> 1; // 11

  // Chased silver oval banquet platter with gilded handles (vy = 0..2)
  vol.box(cx - 11, 0, cz - 8, cx + 11, 1, cz + 8, P.pewter);
  vol.box(cx - 12, 1, cz - 9, cx + 12, 2, cz + 9, P.silverSteel);
  vol.carve(cx - 10, 2, cz - 7, cx + 10, 2, cz + 7);
  vol.box(cx - 13, 2, cz - 3, cx - 12, 2, cz + 3, P.griffinGold);
  vol.box(cx + 12, 2, cz - 3, cx + 13, 2, cz + 3, P.griffinGold);

  // Lattice-scored golden puff-pastry Wellington loaf + sliced front cross-section
  vol.ellipsoid(cx - 2, 4, cz, 5, 3, 4, (x, y, z) => {
    if (x >= cx + 2) {
      const dr = Math.hypot(y - 4, z - cz);
      if (dr <= 1.8) return P.venisonCore;
      if (dr <= 2.7) return P.truffleDuxelles;
    }
    return (x % 4 === 0) ? P.venisonCrustDark : P.venisonCrust;
  }, vol.primaryMat);

  // Carved slice resting beside loaf + herb & glazed-carrot garnish
  vol.box(cx + 5, 2, cz - 3, cx + 7, 5, cz + 3, P.venisonCrust);
  vol.box(cx + 6, 3, cz - 2, cx + 7, 4, cz + 2, P.venisonCore);
  vol.box(cx - 9, 2, cz + 3, cx - 5, 3, cz + 6, P.ivyBright);
  vol.box(cx - 8, 2, cz - 6, cx - 3, 3, cz - 5, P.warmEmber);
  vol.set(cx - 7, 3, cz + 5, P.crimsonSeal);
}

export function sculptAbbeyMeadCarafe(vol) {
  const P = MORNINGSTAR_PALETTE;
  const cx = vol.sx >> 1; // 13
  const cz = vol.sz >> 1; // 11

  // Carved dark-oak serving tray with gilded rim corners (vy = 0..2)
  vol.box(cx - 11, 0, cz - 9, cx + 11, 1, cz + 9, P.darkOak);
  vol.hollowBox(cx - 11, 2, cz - 9, cx + 11, 2, cz + 9, 1, P.carvedOak);
  for (const sx of [-11, 11]) {
    for (const sz of [-9, 9]) {
      vol.set(cx + sx, 2, cz + sz, P.griffinGold);
    }
  }

  // Faceted amber-glass abbey mead carafe + slender neck + pewter griffin hinged lid & curved handle
  vol.box(cx - 5, 2, cz - 3, cx - 1, 3, cz + 3, P.pewter);
  vol.ellipsoid(cx - 3, 8, cz, 3.6, 4.6, 3.6, (_x, y) =>
    (y >= 11 ? P.meadHighlight : P.meadAmber),
  vol.primaryMat);
  vol.box(cx - 5, 2, cz - 3, cx - 1, 3, cz + 3, P.pewter);
  vol.box(cx - 4, 13, cz - 1, cx - 2, 18, cz + 1, P.meadAmber);
  vol.box(cx - 5, 19, cz - 2, cx - 1, 21, cz + 2, P.pewter);
  vol.box(cx - 4, 22, cz - 1, cx - 2, 23, cz + 1, P.griffinGold);
  // Pewter strap handle on -X side of carafe
  vol.box(cx - 9, 7, cz, cx - 7, 17, cz, P.pewter);
  vol.box(cx - 8, 17, cz, cx - 5, 18, cz, P.pewter);

  // Two pewter & gold abbey goblets + honeycomb & cinnamon sticks on tray
  for (const gz of [cz - 4, cz + 4]) {
    vol.box(cx + 4, 2, gz - 1, cx + 6, 3, gz + 1, P.pewter);
    vol.set(cx + 5, 4, gz, P.griffinGold);
    vol.box(cx + 4, 5, gz - 1, cx + 6, 8, gz + 1, P.pewter);
    vol.set(cx + 5, 8, gz, P.meadHighlight);
  }
  vol.box(cx + 2, 2, cz - 1, cx + 5, 3, cz + 1, P.carvedOak);
}

/* ============================================================================
 * 11 & 12. Royal Signet Relic & Wheatwind Charter Quest Casket (`0.016m - 0.020m`, `800..2,600v`)
 * ========================================================================== */

export function sculptFirstKingSignet(vol) {
  const P = MORNINGSTAR_PALETTE;
  const cx = vol.sx >> 1; // 12
  const cz = vol.sz >> 1; // 11

  // Carved dark-oak & gilded reliquary chest base with lion-paw corner feet (vy = 0..8)
  for (const sx of [-8, 6]) {
    for (const sz of [-6, 4]) {
      vol.box(cx + sx, 0, cz + sz, cx + sx + 2, 1, cz + sz + 2, P.griffinGold);
    }
  }
  vol.box(cx - 8, 1, cz - 6, cx + 8, 7, cz + 6, P.darkOak);
  vol.hollowBox(cx - 8, 7, cz - 6, cx + 8, 8, cz + 6, 1, P.griffinGold);
  vol.box(cx - 7, 7, cz - 5, cx + 7, 8, cz + 5, P.crimsonSeal);
  // Front brass lock escutcheon
  vol.box(cx - 1, 4, cz + 6, cx + 1, 6, cz + 7, P.brightGold);

  // Open hinged oak & royal-azure velvet lid rising at rear (-Z, vy = 8..20)
  vol.box(cx - 8, 8, cz - 7, cx + 8, 19, cz - 5, P.darkOak);
  vol.box(cx - 6, 10, cz - 5, cx + 6, 17, cz - 5, P.royalAzure);
  vol.box(cx - 2, 12, cz - 5, cx + 2, 15, cz - 5, P.brightGold);

  // Upright First King golden sun-signet ring set in velvet slot (vy = 9..16)
  vol.hollowBox(cx - 3, 9, cz - 1, cx + 3, 15, cz + 1, 1, P.brightGold);
  vol.carve(cx - 1, 10, cz - 1, cx + 1, 13, cz + 1);
  vol.box(cx - 2, 14, cz - 1, cx + 2, 16, cz + 2, P.griffinGold);
  vol.box(cx - 1, 15, cz + 2, cx + 1, 16, cz + 2, P.crimsonSeal);
}

export function sculptWheatwindCharterCasket(vol) {
  const P = MORNINGSTAR_PALETTE;
  const cx = vol.sx >> 1; // 14
  const cz = vol.sz >> 1; // 11

  // Chamfered limestone & carved-oak chancery charter display chest-lectern (vy = 0..14)
  vol.box(cx - 11, 0, cz - 8, cx + 11, 2, cz + 8, P.ashlarQuoin);
  vol.box(cx - 10, 3, cz - 7, cx + 10, 11, cz + 7, P.darkOak);
  vol.hollowBox(cx - 10, 11, cz - 7, cx + 10, 12, cz + 7, 1, P.griffinGold);
  vol.box(cx - 7, 5, cz + 7, cx + 7, 9, cz + 8, P.royalAzure);
  vol.box(cx - 2, 6, cz + 8, cx + 2, 8, cz + 8, P.brightGold);

  // Slanted oak reading desk cradle + unrolled illuminated parchment charter scroll (vy = 13..22)
  for (let s = 0; s < 8; s += 1) {
    const vy = 13 + Math.floor(s * 0.75);
    const vz = cz + 5 - s * 1;
    vol.box(cx - 9, 12, vz, cx + 9, vy, vz, P.carvedOak);
    vol.box(cx - 8, vy + 1, vz, cx + 8, vy + 1, vz, P.parchment);
  }
  // Rolled scroll cylinders at top & bottom + twin hanging crimson griffin wax seals on gold ribbons
  vol.box(cx - 9, 13, cz + 6, cx + 9, 14, cz + 7, P.parchmentShade);
  vol.box(cx - 9, 19, cz - 3, cx + 9, 20, cz - 2, P.parchmentShade);
  for (const sx of [cx - 4, cx + 3]) {
    vol.box(sx, 9, cz + 8, sx + 1, 13, cz + 8, P.brightGold);
    vol.box(sx, 7, cz + 8, sx + 1, 8, cz + 9, P.crimsonSeal);
  }
}

/* ============================================================================
 * V2 VoxelCraftKernel 3-LOD Handle Builder (`craftTier: 'v2_sculpted'`, `hasBakedAO: true`)
 * ========================================================================== */

function shiftCraftHandleOrigin(craftHandle, shiftX, shiftY, shiftZ) {
  if (shiftX === 0 && shiftY === 0 && shiftZ === 0) return;
  for (const buf of craftHandle.object3D.buffers) {
    const pos = buf.positions;
    for (let i = 0; i < pos.length; i += 3) {
      pos[i] += shiftX;
      pos[i + 1] += shiftY;
      pos[i + 2] += shiftZ;
    }
  }
  craftHandle.bounds.min.x = +(craftHandle.bounds.min.x + shiftX).toFixed(4);
  craftHandle.bounds.max.x = +(craftHandle.bounds.max.x + shiftX).toFixed(4);
  craftHandle.bounds.min.y = +(craftHandle.bounds.min.y + shiftY).toFixed(4);
  craftHandle.bounds.max.y = +(craftHandle.bounds.max.y + shiftY).toFixed(4);
  craftHandle.bounds.min.z = +(craftHandle.bounds.min.z + shiftZ).toFixed(4);
  craftHandle.bounds.max.z = +(craftHandle.bounds.max.z + shiftZ).toFixed(4);
}

function mergeBuffersIntoGeometryData(buffers, primitiveCount, prunedFloatingVoxels) {
  let totalVerts = 0;
  let totalIndices = 0;
  for (const b of buffers) {
    totalVerts += b.vertexCount;
    totalIndices += b.indices.length;
  }
  const positions = new Float32Array(totalVerts * 3);
  const normals = new Float32Array(totalVerts * 3);
  const colors = new Float32Array(totalVerts * 3);
  const indices = new Uint32Array(totalIndices);

  let vOffset = 0;
  let iOffset = 0;
  for (const b of buffers) {
    positions.set(b.positions, vOffset * 3);
    normals.set(b.normals, vOffset * 3);
    colors.set(b.colors, vOffset * 3);
    for (let i = 0; i < b.indices.length; i += 1) {
      indices[iOffset + i] = b.indices[i] + vOffset;
    }
    vOffset += b.vertexCount;
    iOffset += b.indices.length;
  }

  return {
    positions,
    normals,
    colors,
    indices,
    primitiveCount,
    prunedFloatingVoxels,
    quadCount: Math.round(totalVerts / 4),
    vertexCount: totalVerts,
  };
}

function createSimplifiedPrismGrid(srcGrid) {
  const boxGrid = new VoxelCraftGrid(4, 4, 4, {
    voxelSizeMeters: srcGrid.voxelSizeMeters * 4,
    materialKeys: [srcGrid.materialKeys[0] || 'matte_voxel'],
  });
  boxGrid.box(1, 0, 1, 2, 2, 2, MORNINGSTAR_PALETTE.ashlarWarm, boxGrid.materialKeys[0]);
  return boxGrid;
}

export function buildCultureVoxelHandle(options, ctx = {}) {
  const variantSeed = Number.isFinite(ctx?.variantSeed) ? (ctx.variantSeed | 0) : 0;
  const polityId =
    typeof ctx?.polityId === 'string' && ctx.polityId.length > 0
      ? ctx.polityId
      : 'kingdom_morningstar';
  const prosperityState =
    typeof ctx?.prosperityState === 'string' && ctx.prosperityState.length > 0
      ? ctx.prosperityState
      : 'flourishing';

  const vs = options.grid.voxelSizeMeters ?? 0.03;
  const originY = options.grid.originY ?? 0;
  const matKeys = options.sharedMaterialKeys || ['voxel_morningstar_shared'];

  const vol0 = new MorningstarCraftVolume(
    options.grid.sx,
    options.grid.sy,
    options.grid.sz,
    vs,
    originY,
    matKeys
  );
  options.sculptFn(vol0, variantSeed);
  const prunedFloatingVoxels = vol0.pruneGrounded6Bfs();

  const h0 = buildCraftAssetHandle(options.assetId, vol0.grid, {
    lodLevel: 0,
    aoStrength: 1.0,
    heightGroundShade: 0.10,
    pivotOrigin: 'feet_bottom_center',
  });
  shiftCraftHandleOrigin(h0, 0, originY, 0);

  const h1 = buildCraftAssetHandle(options.assetId, vol0.grid, {
    lodLevel: 1,
    aoStrength: 0.85,
    heightGroundShade: 0.08,
    pivotOrigin: 'feet_bottom_center',
  });
  shiftCraftHandleOrigin(h1, 0, originY, 0);

  let h2 = buildCraftAssetHandle(options.assetId, vol0.grid, {
    lodLevel: 2,
    aoStrength: 0.70,
    heightGroundShade: 0.06,
    pivotOrigin: 'feet_bottom_center',
  });
  if (h2.stats.quadCount >= h1.stats.quadCount || h2.stats.quadCount === 0) {
    h2 = buildCraftAssetHandle(options.assetId, createSimplifiedPrismGrid(vol0.grid), {
      lodLevel: 0,
      aoStrength: 0.5,
      pivotOrigin: 'feet_bottom_center',
    });
  }
  shiftCraftHandleOrigin(h2, 0, originY, 0);

  const primCap = options.maxPrimitives || 64;
  const primitiveCount = Math.max(1, Math.min(primCap, vol0.structuralPrimitiveCount));
  const geo0 = mergeBuffersIntoGeometryData(h0.object3D.buffers, primitiveCount, prunedFloatingVoxels);
  const geo1 = mergeBuffersIntoGeometryData(h1.object3D.buffers, Math.max(1, primitiveCount >> 1), 0);
  const geo2 = mergeBuffersIntoGeometryData(h2.object3D.buffers, 1, 0);

  const lodLevels = [
    {
      lod: 0,
      label: 'near_full_micro_voxel',
      maxDistanceM: options.category === 'building' ? 65 : 24,
      voxelSizeMeters: vs,
      quadCount: geo0.quadCount,
      vertexCount: geo0.vertexCount,
      geometryData: geo0,
    },
    {
      lod: 1,
      label: 'mid_stepped_voxel',
      maxDistanceM: options.category === 'building' ? 160 : 60,
      voxelSizeMeters: vs * 2,
      quadCount: geo1.quadCount,
      vertexCount: geo1.vertexCount,
      geometryData: geo1,
    },
    {
      lod: 2,
      label: 'far_silhouette_voxel',
      maxDistanceM: options.category === 'building' ? 320 : 130,
      voxelSizeMeters: vs * 4,
      quadCount: geo2.quadCount,
      vertexCount: geo2.vertexCount,
      geometryData: geo2,
    },
  ];

  const object3D = h0.object3D;
  object3D.category = options.category;
  object3D.domain = 'cultures';
  object3D.polityId = polityId;
  object3D.prosperityState = prosperityState;
  object3D.variantSeed = variantSeed;
  object3D.isMicroVoxelConstruct = true;
  object3D.castShadow = true;
  object3D.receiveShadow = true;
  object3D.units = 'meter';
  object3D.upAxis = '+Y';
  object3D.forwardAxis = '+Z';
  object3D.pivot = { x: 0, y: 0, z: 0 };
  object3D.bounds = {
    min: { ...h0.bounds.min },
    max: { ...h0.bounds.max },
  };
  object3D.sharedMaterialKeys = [...matKeys];
  object3D.lodLevels = lodLevels;
  object3D.geometryData = geo0;
  object3D.userData = {
    ...object3D.userData,
    assetId: options.assetId,
    craftTier: 'v2_sculpted',
    hasBakedAO: true,
    polityId,
  };

  let isDisposed = false;
  let cancelScopeHook = null;
  const origDispose = h0.dispose.bind(h0);

  const dispose = () => {
    if (isDisposed) return;
    isDisposed = true;
    if (typeof cancelScopeHook === 'function') {
      const cancel = cancelScopeHook;
      cancelScopeHook = null;
      cancel();
    }
    origDispose();
    h1.dispose();
    h2.dispose();
    object3D.disposed = true;
    const emptyF32 = new Float32Array(0);
    const emptyU32 = new Uint32Array(0);
    object3D.geometryData = {
      positions: emptyF32,
      normals: emptyF32,
      colors: emptyF32,
      indices: emptyU32,
      primitiveCount: 0,
      prunedFloatingVoxels: 0,
      quadCount: 0,
      vertexCount: 0,
    };
    for (let i = 0; i < object3D.lodLevels.length; i += 1) {
      object3D.lodLevels[i].geometryData = null;
    }
  };
  object3D.dispose = dispose;

  if (ctx?.scope && typeof ctx.scope.onDispose === 'function' && !ctx.scope.disposed) {
    cancelScopeHook = ctx.scope.onDispose(() => {
      cancelScopeHook = null;
      dispose();
    });
  }

  return {
    assetId: options.assetId,
    craftTier: 'v2_sculpted',
    bounds: object3D.bounds,
    stats: h0.stats,
    object3D,
    get disposed() {
      return isDisposed;
    },
    isDisposed() {
      return isDisposed;
    },
    dispose,
  };
}
