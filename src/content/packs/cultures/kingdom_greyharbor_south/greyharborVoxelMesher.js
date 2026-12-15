/**
 * @file src/content/packs/cultures/kingdom_greyharbor_south/greyharborVoxelMesher.js
 * V2 VoxelCraftKernel (26-neighbor 4-corner Baked Vertex AO + directional face shading)
 * micro-voxel volume sculptor, 6-neighborhood BFS zero-floating verifier, and lazy
 * `BuiltAssetHandle` builder for all 12 assets of `pack_c3_culture_greyharbor_south`.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  lerpColorHex,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import { ArchitecturalBuildingBase } from '../../../../registry/PolymorphicBaseClasses.js';
import {
  MASTER,
  drape,
  finish,
  grid,
  lockRoof,
  paint,
  relief,
  strand,
  windowBay,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export { lerpColorHex, shadeColorHex };

function round4(n) {
  const v = Math.round(Number(n) * 10000) / 10000;
  return Object.is(v, -0) ? 0 : v;
}

function parseDyeHex(rawHex, fallbackHex) {
  if (typeof rawHex === 'number' && Number.isFinite(rawHex)) {
    return (Math.trunc(rawHex) & 0xffffff) >>> 0;
  }
  if (typeof rawHex === 'string') {
    const clean = rawHex.trim().replace(/^#/, '').replace(/^0x/i, '');
    if (/^[0-9a-fA-F]{6}$/.test(clean)) {
      return (Number.parseInt(clean, 16) & 0xffffff) >>> 0;
    }
  }
  return (Number(fallbackHex) & 0xffffff) >>> 0;
}

class GreyharborCraftVolume {
  constructor(sx, sy, sz, voxelSize, materialKeys, foundationVoxels = 0) {
    this.sx = sx | 0;
    this.sy = sy | 0;
    this.sz = sz | 0;
    this.voxelSize = Number(voxelSize);
    this.foundationVoxels = foundationVoxels | 0;
    this.originY = -round4(this.foundationVoxels * this.voxelSize);
    this.materialKeys =
      Array.isArray(materialKeys) && materialKeys.length > 0
        ? [...materialKeys]
        : ['mat_gh_teak_leather_cloth', 'mat_gh_brass_pearl_steel'];
    this.grid = new VoxelCraftGrid(this.sx, this.sy, this.sz, {
      voxelSizeMeters: this.voxelSize,
      materialKeys: this.materialKeys,
    });
    this.strideZ = this.sx;
    this.strideY = this.sx * this.sz;
    this.data = this.grid.cells;
  }

  _matKey(matSlot = 0) {
    const idx = Math.max(0, Math.min(this.materialKeys.length - 1, matSlot | 0));
    return this.materialKeys[idx];
  }

  inBounds(x, y, z) {
    return this.grid.inBounds(x | 0, y | 0, z | 0);
  }

  get(x, y, z) {
    return this.grid.get(x | 0, y | 0, z | 0);
  }

  set(x, y, z, rgbHex, matSlot = 0) {
    const ix = x | 0;
    const iy = y | 0;
    const iz = z | 0;
    if (!this.grid.inBounds(ix, iy, iz)) return;
    if (!rgbHex) {
      this.grid.clear(ix, iy, iz);
    } else {
      this.grid.set(ix, iy, iz, Number(rgbHex) & 0xffffff, this._matKey(matSlot));
    }
  }

  clearBox(x0, y0, z0, x1, y1, z1) {
    this.grid.clearBox(x0, y0, z0, x1, y1, z1);
  }

  box(x0, y0, z0, x1, y1, z1, rgbHex, matSlot = 0) {
    if (!rgbHex) {
      this.grid.clearBox(x0, y0, z0, x1, y1, z1);
      return;
    }
    this.grid.box(x0, y0, z0, x1, y1, z1, Number(rgbHex) & 0xffffff, this._matKey(matSlot));
  }

  ellipsoid(cx, cy, cz, rx, ry, rz, rgbHex, matSlot = 0) {
    this.grid.ellipsoid(cx, cy, cz, rx, ry, rz, Number(rgbHex) & 0xffffff, this._matKey(matSlot));
  }

  sculptTaperedSpine(points, options = {}) {
    this.grid.sculptTaperedSpine(points, {
      ...options,
      matKey: options.matKey || this._matKey(options.matSlot ?? 0),
    });
  }

  sculptThinMembrane(pA, pB, pC, options = {}) {
    this.grid.sculptThinMembrane(pA, pB, pC, {
      ...options,
      matKey: options.matKey || this._matKey(options.matSlot ?? 0),
    });
  }

  sculptTaperedBlade(options = {}) {
    this.grid.sculptTaperedBlade({
      ...options,
      matKey: options.matKey || this._matKey(options.matSlot ?? 1),
    });
  }

  sculptPitchedGableRoof(options = {}) {
    this.grid.sculptPitchedGableRoof({
      ...options,
      roofMat: options.roofMat || this._matKey(options.roofSlot ?? 2),
      wallMat: options.wallMat || this._matKey(options.wallSlot ?? 0),
      trimMat: options.trimMat || this._matKey(options.trimSlot ?? 1),
    });
  }

  sculptRecessedWindow(options = {}) {
    this.grid.sculptRecessedWindow({
      ...options,
      frameMat: options.frameMat || this._matKey(options.frameSlot ?? 1),
      glassMat: options.glassMat || this._matKey(options.glassSlot ?? 3),
    });
  }
}

function pruneAndVerifySixBfs(vol) {
  const prunedCount = ArchitecturalBuildingBase.pruneUnsupportedFloatingVoxels(vol);

  const { sx, sy, sz, strideZ, strideY } = vol;
  const data = vol.grid.cells;
  const total = sx * sy * sz;
  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  const baseLimit = sx * sz;
  for (let i = 0; i < baseLimit; i += 1) {
    if (data[i] !== 0) {
      visited[i] = 1;
      queue[tail] = i;
      tail += 1;
    }
  }

  while (head < tail) {
    const curr = queue[head];
    head += 1;
    const y = (curr / strideY) | 0;
    const rem = curr - y * strideY;
    const z = (rem / strideZ) | 0;
    const x = rem - z * strideZ;

    if (x > 0) {
      const n = curr - 1;
      if (!visited[n] && data[n] !== 0) { visited[n] = 1; queue[tail] = n; tail += 1; }
    }
    if (x + 1 < sx) {
      const n = curr + 1;
      if (!visited[n] && data[n] !== 0) { visited[n] = 1; queue[tail] = n; tail += 1; }
    }
    if (z > 0) {
      const n = curr - strideZ;
      if (!visited[n] && data[n] !== 0) { visited[n] = 1; queue[tail] = n; tail += 1; }
    }
    if (z + 1 < sz) {
      const n = curr + strideZ;
      if (!visited[n] && data[n] !== 0) { visited[n] = 1; queue[tail] = n; tail += 1; }
    }
    if (y > 0) {
      const n = curr - strideY;
      if (!visited[n] && data[n] !== 0) { visited[n] = 1; queue[tail] = n; tail += 1; }
    }
    if (y + 1 < sy) {
      const n = curr + strideY;
      if (!visited[n] && data[n] !== 0) { visited[n] = 1; queue[tail] = n; tail += 1; }
    }
  }

  let solidVoxelCount = 0;
  let floatingVoxelCount = 0;
  let minVy = sy;

  for (let y = 0; y < sy; y += 1) {
    const yOff = y * strideY;
    for (let z = 0; z < sz; z += 1) {
      const zOff = yOff + z * strideZ;
      for (let x = 0; x < sx; x += 1) {
        const idx = zOff + x;
        if (data[idx] !== 0) {
          solidVoxelCount += 1;
          if (!visited[idx]) floatingVoxelCount += 1;
          if (y < minVy) minVy = y;
        }
      }
    }
  }

  if (solidVoxelCount === 0) {
    throw new Error('[greyharborVoxelMesher] Volume has 0 solid voxels');
  }
  if (minVy !== 0) {
    throw new Error(`[greyharborVoxelMesher] Volume must rest on base slice vy=0, got ${minVy}`);
  }
  if (floatingVoxelCount !== 0) {
    throw new Error(`[greyharborVoxelMesher] Detected ${floatingVoxelCount} floating voxels`);
  }

  return {
    prunedCount,
    solidVoxelCount,
    floatingVoxelCount,
    zeroFloatingVerified: floatingVoxelCount === 0,
  };
}

function stampGreyharborWindow(vol, axis, sign, wallCoord, uCenter, yBottom, isRuined, colors) {
  vol.sculptRecessedWindow({
    axis,
    sign,
    wallCoord,
    uCenter,
    yBottom,
    width: 4,
    height: 6,
    frameColor: colors.teak,
    glassColor: isRuined ? colors.teakDark : colors.brassGlow,
    shutterColor: colors.slate,
    frameSlot: 1,
    glassSlot: isRuined ? 1 : 3,
  });
}

function sculptGreyharborAsset(spec, ctx = {}) {
  const sculptKind = spec.sculptKind;
  const matKeys = spec.budget.sharedMaterialKeys;
  const prosperity = ctx.prosperityState || 'flourishing';
  const isRuined = prosperity === 'ruined';

  switch (sculptKind) {
    case 'coral_arcade_customs_house': {
      // L-wing coral-white limestone arcade customs house (`vs=0.10m`, 26 skirt voxels = `-2.60m` exact, ~12,000v!)
      const vs = 0.1;
      const skirtVox = 26;
      const vol = new GreyharborCraftVolume(68, 78, 62, vs, matKeys, skirtVox);
      const colors = {
        coral: 0xe8e2d5,
        limestone: 0xc9c1b2,
        seawall: 0x747a75,
        seawallDark: 0x565c58,
        teak: 0x5e3d28,
        teakDark: 0x3b2517,
        slate: 0x3e5c63,
        brass: 0xd49b3d,
        brassGlow: 0xf5b952,
        crimsonBanner: 0x8f2e2b,
      };

      // 1. -2.6m L-shaped coral-stone seawall plinth skirt (`vy = 0..25`) with stepped tidal breakwater base
      vol.box(7, 0, 7, 60, 13, 37, colors.seawallDark, 0);
      vol.box(37, 0, 35, 60, 13, 53, colors.seawallDark, 0);
      vol.box(8, 14, 8, 59, skirtVox - 1, 36, colors.seawall, 0);
      vol.box(38, 14, 35, 59, skirtVox - 1, 52, colors.seawall, 0);
      vol.box(8, 0, 36, 37, skirtVox - 1, 45, colors.seawall, 0);
      vol.box(8, skirtVox - 1, 8, 59, skirtVox - 1, 45, colors.limestone, 0);
      vol.box(38, skirtVox - 1, 35, 59, skirtVox - 1, 52, colors.limestone, 0);

      // 2. Main transverse 2-story customs hall (`x=9..58, z=9..35, vy=26..52`, solid core = zero interior noise!)
      const wy0 = skirtVox;
      const wy1 = skirtVox + 26;
      vol.box(9, wy0, 9, 58, wy1, 35, colors.coral, 0);
      vol.box(8, wy0 + 12, 8, 59, wy0 + 13, 36, colors.teak, 1);
      vol.box(9, wy0, 9, 58, wy0 + 2, 35, colors.limestone, 0);

      for (const px of [9, 22, 37, 57]) {
        vol.box(px, wy0, 8, px + 1, wy1, 8, colors.limestone, 0);
      }

      // 3. Projecting L-wing customs registry hall (`x=39..58, z=34..51, vy=26..49`)
      const wingTop = skirtVox + 23;
      vol.box(39, wy0, 34, 58, wingTop, 51, colors.coral, 0);
      vol.box(38, wy0 + 11, 34, 59, wy0 + 12, 52, colors.teak, 1);

      // 4. 1.6m wide (16 voxels @ 0.10m) recessed dark customs vestibule doorway at front arcade (`x=17..32`)
      vol.box(15, wy0, 31, 34, wy0 + 17, 33, colors.teakDark, 1);
      vol.clearBox(17, wy0, 33, 32, wy0 + 15, 37);
      vol.box(15, wy0, 35, 16, wy0 + 16, 36, colors.teak, 1);
      vol.box(33, wy0, 35, 34, wy0 + 16, 36, colors.teak, 1);
      vol.box(15, wy0 + 16, 35, 34, wy0 + 17, 37, colors.teak, 1);
      vol.box(22, wy0 + 17, 36, 27, wy0 + 19, 37, colors.brass, 3);

      // 5. Front coral-white colonnade veranda arcade (`x=9..37, z=36..44`)
      for (const px of [10, 18, 29, 36]) {
        vol.box(px, wy0, 42, px + 1, wy0 + 14, 44, colors.limestone, 0);
        vol.box(px, wy0 + 13, 42, px + 1, wy0 + 14, 44, colors.teak, 1);
      }
      vol.box(9, wy0 + 15, 36, 38, wy0 + 16, 44, colors.limestone, 0);
      vol.box(8, wy0 + 17, 36, 38, wy0 + 18, 45, colors.slate, 2);

      // 6. 2-voxel-deep `sculptRecessedWindow` glowing windows on all 4 facades
      stampGreyharborWindow(vol, 'z', 1, 35, 16, wy0 + 18, isRuined, colors);
      stampGreyharborWindow(vol, 'z', 1, 35, 31, wy0 + 18, isRuined, colors);
      for (const wx of [16, 32, 48]) {
        stampGreyharborWindow(vol, 'z', -1, 9, wx, wy0 + 4, isRuined, colors);
        stampGreyharborWindow(vol, 'z', -1, 9, wx, wy0 + 17, isRuined, colors);
      }
      stampGreyharborWindow(vol, 'z', 1, 51, 49, wy0 + 4, isRuined, colors);
      stampGreyharborWindow(vol, 'z', 1, 51, 49, wy0 + 15, isRuined, colors);
      stampGreyharborWindow(vol, 'x', -1, 9, 22, wy0 + 4, isRuined, colors);
      stampGreyharborWindow(vol, 'x', -1, 9, 22, wy0 + 17, isRuined, colors);
      stampGreyharborWindow(vol, 'x', 1, 58, 22, wy0 + 17, isRuined, colors);
      stampGreyharborWindow(vol, 'x', 1, 58, 43, wy0 + 4, isRuined, colors);

      // 7. Full-height pitched sea-slate roofs (`sculptPitchedGableRoof`)
      vol.sculptPitchedGableRoof({
        x0: 9,
        x1: 58,
        yBase: wy1 + 1,
        z0: 9,
        z1: 35,
        overhang: 2,
        pitchSlope: 0.56,
        ridgeAlongZ: false,
        shinglePrimary: colors.slate,
        shingleSecondary: colors.slate,
        trimColor: colors.teak,
        gableFillColor: colors.coral,
        roofSlot: 2,
        wallSlot: 0,
        trimSlot: 1,
      });
      vol.sculptPitchedGableRoof({
        x0: 39,
        x1: 58,
        yBase: wingTop + 1,
        z0: 33,
        z1: 51,
        overhang: 2,
        pitchSlope: 0.58,
        ridgeAlongZ: true,
        shinglePrimary: colors.slate,
        shingleSecondary: colors.slate,
        trimColor: colors.teak,
        gableFillColor: colors.coral,
        roofSlot: 2,
        wallSlot: 0,
        trimSlot: 1,
      });

      // 8. Harbor customs brass bell turret & quay micro-props
      vol.box(13, wy1 + 5, 19, 19, wy1 + 15, 25, colors.limestone, 0);
      vol.box(15, wy1 + 10, 21, 17, wy1 + 13, 23, isRuined ? colors.teak : colors.brassGlow, isRuined ? 1 : 3);
      vol.box(12, wy1 + 16, 18, 20, wy1 + 17, 26, colors.slate, 2);
      vol.box(15, wy1 + 18, 21, 17, wy1 + 20, 23, colors.brass, 3);

      vol.box(12, wy0, 39, 15, wy0 + 7, 40, colors.teak, 1);
      vol.box(13, wy0 + 3, 40, 14, wy0 + 5, 40, colors.brass, 3);
      vol.box(32, wy0, 39, 35, wy0 + 4, 42, colors.teak, 1);
      vol.box(38, wy0, 47, 38, wy0 + 6, 47, colors.crimsonBanner, 0);

      if (prosperity === 'prosperous') {
        vol.box(38, wy0, 46, 38, wy0 + 13, 46, colors.teak, 1);
        vol.box(38, wy0 + 7, 47, 38, wy0 + 12, 50, colors.crimsonBanner, 0);
      }
      return vol;
    }

    case 'shiprib_cantilever_sailor_inn': {
      // Jettied-upper ship-rib cantilevered sailor rum inn (`vs=0.10m`, 26 skirt voxels = `-2.60m` exact, ~11,936v!)
      const vs = 0.1;
      const skirtVox = 26;
      const vol = new GreyharborCraftVolume(74, 82, 66, vs, matKeys, skirtVox);
      const colors = {
        coral: 0xe3dccb,
        limestone: 0xc2baa9,
        quayStone: 0x6e736e,
        quayDark: 0x515753,
        teak: 0x613e26,
        teakLight: 0x7d5335,
        teakDark: 0x3b2416,
        slate: 0x38545c,
        brass: 0xd49b3d,
        brassGlow: 0xf7ad45,
        rumCask: 0x704327,
      };

      vol.box(11, 0, 11, 56, 13, 50, colors.quayDark, 0);
      vol.box(55, 0, 19, 65, 13, 44, colors.quayDark, 0);
      vol.box(12, 14, 12, 55, skirtVox - 1, 49, colors.quayStone, 0);
      vol.box(55, 14, 20, 64, skirtVox - 1, 43, colors.quayStone, 0);
      vol.box(12, skirtVox - 1, 12, 55, skirtVox - 1, 49, colors.limestone, 0);

      const g0 = skirtVox;
      const gTop = skirtVox + 14;
      vol.box(14, g0, 14, 53, gTop, 46, colors.coral, 0);
      vol.box(14, g0, 14, 53, g0 + 2, 46, colors.limestone, 0);

      vol.box(24, g0, 42, 43, g0 + 13, 44, colors.teakDark, 1);
      vol.clearBox(26, g0, 44, 41, g0 + 12, 48);
      vol.box(24, g0, 46, 25, g0 + 13, 47, colors.teak, 1);
      vol.box(42, g0, 46, 43, g0 + 13, 47, colors.teak, 1);

      for (const rx of [15, 24, 43, 51]) {
        vol.box(rx, gTop - 6, 47, rx + 1, gTop - 3, 48, colors.teak, 1);
        vol.box(rx, gTop - 3, 47, rx + 1, gTop, 51, colors.teak, 1);
        vol.box(rx, gTop - 6, 12, rx + 1, gTop - 3, 13, colors.teak, 1);
        vol.box(rx, gTop - 3, 9, rx + 1, gTop, 13, colors.teak, 1);
      }

      const u0 = gTop + 1;
      const uTop = gTop + 16;
      vol.box(11, u0, 10, 56, u0 + 1, 51, colors.teak, 1);
      vol.box(11, u0 + 2, 10, 56, uTop, 51, colors.teakLight, 1);
      for (const px of [11, 23, 34, 45, 55]) {
        vol.box(px, u0, 9, px + 1, uTop, 9, colors.teak, 1);
        vol.box(px, u0, 52, px + 1, uTop, 52, colors.teak, 1);
      }

      vol.box(55, skirtVox, 21, 63, u0 + 2, 42, colors.teak, 1);
      vol.box(55, u0 + 3, 20, 64, u0 + 9, 43, colors.slate, 2);

      stampGreyharborWindow(vol, 'z', 1, 46, 19, g0 + 4, isRuined, colors);
      stampGreyharborWindow(vol, 'z', 1, 46, 48, g0 + 4, isRuined, colors);
      for (const wx of [19, 34, 49]) {
        stampGreyharborWindow(vol, 'z', 1, 51, wx, u0 + 4, isRuined, colors);
        stampGreyharborWindow(vol, 'z', -1, 10, wx, u0 + 4, isRuined, colors);
      }
      stampGreyharborWindow(vol, 'z', -1, 14, 34, g0 + 4, isRuined, colors);
      stampGreyharborWindow(vol, 'x', -1, 11, 24, u0 + 4, isRuined, colors);
      stampGreyharborWindow(vol, 'x', -1, 11, 40, u0 + 4, isRuined, colors);
      stampGreyharborWindow(vol, 'x', 1, 56, 15, u0 + 4, isRuined, colors);

      vol.box(43, gTop - 2, 51, 44, gTop, 54, colors.teak, 1);
      vol.box(43, gTop - 5, 53, 44, gTop - 3, 54, isRuined ? colors.teak : colors.brassGlow, isRuined ? 1 : 3);
      vol.box(16, g0, 47, 21, g0 + 4, 49, colors.rumCask, 1);
      vol.box(17, g0 + 4, 47, 20, g0 + 7, 49, colors.rumCask, 1);

      vol.sculptPitchedGableRoof({
        x0: 11,
        x1: 56,
        yBase: uTop + 1,
        z0: 10,
        z1: 51,
        overhang: 2,
        pitchSlope: 0.54,
        ridgeAlongZ: true,
        shinglePrimary: colors.slate,
        shingleSecondary: colors.slate,
        trimColor: colors.teak,
        gableFillColor: colors.teakLight,
        roofSlot: 2,
        wallSlot: 1,
        trimSlot: 1,
      });
      vol.box(14, g0, 14, 19, uTop + 17, 19, colors.quayStone, 0);
      vol.box(13, uTop + 16, 13, 20, uTop + 17, 20, colors.limestone, 0);
      return vol;
    }

    case 'mahogany_sextant_chart_table': {
      const vol = new GreyharborCraftVolume(62, 32, 40, 0.032, matKeys, 0);
      const MAHOGANY = 0x5e2f21;
      const MAHOGANY_DARK = 0x422016;
      const MAHOGANY_WARM = 0x783e2c;
      const PARCHMENT = 0xe6d7b5;
      const PARCHMENT_SHADOW = 0xcbb993;
      const BRASS = 0xd6a342;
      const TEAL_INK = 0x3b6e75;
      const CORAL_INK = 0xb54b38;

      for (const lx of [5, 53]) {
        for (const lz of [5, 31]) {
          vol.box(lx, 0, lz, lx + 3, 2, lz + 3, BRASS, 1);
          vol.box(lx, 2, lz, lx + 3, 21, lz + 3, MAHOGANY_DARK, 0);
          vol.box(lx - 1, 9, lz - 1, lx + 4, 10, lz + 4, MAHOGANY_WARM, 0);
        }
      }

      vol.box(8, 5, 6, 53, 6, 8, MAHOGANY_DARK, 0);
      vol.box(8, 5, 31, 53, 6, 33, MAHOGANY_DARK, 0);
      vol.box(14, 5, 9, 47, 6, 30, MAHOGANY, 0);
      vol.box(18, 7, 13, 34, 9, 16, PARCHMENT_SHADOW, 0);
      vol.box(18, 7, 19, 36, 9, 22, PARCHMENT, 0);

      vol.box(7, 18, 6, 54, 21, 33, MAHOGANY_DARK, 0);
      vol.box(12, 19, 34, 27, 20, 34, MAHOGANY_WARM, 0);
      vol.box(34, 19, 34, 49, 20, 34, MAHOGANY_WARM, 0);
      vol.box(18, 19, 35, 21, 20, 35, BRASS, 1);
      vol.box(40, 19, 35, 43, 20, 35, BRASS, 1);

      vol.box(3, 22, 3, 58, 24, 36, MAHOGANY, 0);
      vol.box(3, 25, 3, 58, 25, 3, BRASS, 1);
      vol.box(3, 25, 36, 58, 25, 36, BRASS, 1);
      vol.box(3, 25, 4, 3, 25, 35, BRASS, 1);
      vol.box(58, 25, 4, 58, 25, 35, BRASS, 1);

      vol.box(9, 25, 7, 43, 25, 32, PARCHMENT, 0);
      vol.box(14, 25, 11, 34, 25, 26, TEAL_INK, 0);
      vol.box(19, 25, 15, 23, 25, 19, PARCHMENT, 0);
      vol.box(27, 25, 18, 30, 25, 21, CORAL_INK, 0);
      vol.box(46, 25, 9, 53, 27, 16, BRASS, 1);
      vol.box(48, 27, 11, 51, 27, 14, PARCHMENT, 0);
      vol.set(49, 27, 12, CORAL_INK, 0);
      vol.box(46, 25, 22, 53, 26, 28, BRASS, 1);
      vol.box(48, 27, 24, 51, 31, 26, BRASS, 1);
      vol.box(46, 28, 25, 52, 29, 25, MAHOGANY_DARK, 0);
      return vol;
    }

    case 'shipwheel_brass_lantern_chandelier': {
      // 1x1 teak shipwheel & 4-lantern brass storm chandelier stand (`vs=0.025m`, 30x76x30, ~2,550v!)
      const vol = new GreyharborCraftVolume(30, 76, 30, 0.025, matKeys, 0);
      const TEAK = 0x5c3a24;
      const TEAK_LIGHT = 0x7d5134;
      const CORD = 0x38322c;
      const BRASS = 0xcf9b3c;
      const BRASS_DARK = 0x996f26;
      const GLOW = 0xffc85e;

      vol.box(7, 0, 7, 22, 2, 22, BRASS_DARK, 1);
      vol.box(9, 3, 9, 20, 5, 20, BRASS, 1);
      vol.box(11, 6, 11, 18, 10, 18, TEAK, 0);

      vol.box(13, 11, 13, 16, 72, 16, TEAK, 0);
      vol.box(12, 28, 12, 17, 29, 17, BRASS, 1);
      vol.box(12, 30, 12, 17, 38, 17, CORD, 0);
      vol.box(12, 39, 12, 17, 40, 17, BRASS, 1);
      vol.box(12, 70, 12, 17, 73, 17, BRASS, 1);
      vol.box(14, 74, 14, 15, 75, 15, GLOW, 1);

      // Diagonal brass struts & octagonal horizontal teak shipwheel with 8 spokes (`vy = 61..63`)
      vol.box(8, 57, 14, 21, 59, 15, BRASS_DARK, 1);
      vol.box(14, 57, 8, 15, 59, 21, BRASS_DARK, 1);
      vol.box(2, 61, 14, 27, 63, 15, TEAK_LIGHT, 0);
      vol.box(14, 61, 2, 15, 63, 27, TEAK_LIGHT, 0);
      for (const step of [-6, -3, 3, 6]) {
        vol.box(13 + step, 61, 13 + step, 16 + step, 63, 16 + step, TEAK, 0);
        vol.box(13 + step, 61, 13 - step, 16 + step, 63, 16 - step, TEAK, 0);
      }
      vol.box(5, 61, 8, 6, 63, 21, TEAK, 0);
      vol.box(23, 61, 8, 24, 63, 21, TEAK, 0);
      vol.box(8, 61, 5, 21, 63, 6, TEAK, 0);
      vol.box(8, 61, 23, 21, 63, 24, TEAK, 0);

      for (const [lx, lz] of [[2, 13], [25, 13], [13, 2], [13, 25]]) {
        vol.box(lx + 1, 58, lz + 1, lx + 2, 60, lz + 2, BRASS, 1);
        vol.box(lx, 56, lz, lx + 3, 57, lz + 3, BRASS_DARK, 1);
        vol.box(lx, 51, lz, lx + 3, 55, lz + 3, GLOW, 1);
        vol.box(lx, 49, lz, lx + 3, 50, lz + 3, BRASS_DARK, 1);
      }
      return vol;
    }

    case 'corsair_admiral_sea_coat': {
      const vol = new GreyharborCraftVolume(26, 58, 16, 0.024, matKeys, 0);
      const TEAK = 0x5c3b24;
      const NAVY = parseDyeHex(ctx.primaryDyeHex, 0x1e334a);
      const NAVY_DARK = shadeColorHex(NAVY, -0.16);
      const IVORY = parseDyeHex(ctx.secondaryDyeHex, 0xe8e0cf);
      const GOLD = 0xdeb046;
      const BRASS_DARK = 0xa37b28;
      const tailColorFn = (_u, _v, _w, isEdge) => (isEdge ? GOLD : NAVY_DARK);

      vol.box(8, 0, 5, 17, 2, 10, TEAK, 0);
      vol.box(11, 0, 3, 14, 2, 12, TEAK, 0);
      vol.box(12, 3, 7, 13, 32, 8, TEAK, 0);

      vol.sculptThinMembrane(
        { x: 8, y: 29, z: 5 },
        { x: 4, y: 11, z: 4 },
        { x: 4, y: 11, z: 11 },
        { colorFn: tailColorFn, matSlot: 0 }
      );
      vol.sculptThinMembrane(
        { x: 17, y: 29, z: 5 },
        { x: 21, y: 11, z: 4 },
        { x: 21, y: 11, z: 11 },
        { colorFn: tailColorFn, matSlot: 0 }
      );
      vol.box(6, 12, 4, 19, 29, 6, NAVY_DARK, 0);
      vol.box(6, 14, 6, 9, 29, 10, NAVY, 0);
      vol.box(16, 14, 6, 19, 29, 10, NAVY, 0);

      vol.box(7, 29, 5, 18, 47, 10, NAVY, 0);
      vol.box(10, 30, 10, 15, 46, 11, IVORY, 0);
      vol.box(8, 35, 11, 10, 45, 11, IVORY, 0);
      vol.box(15, 35, 11, 17, 45, 11, IVORY, 0);
      for (const by of [32, 36, 40, 44]) {
        vol.set(9, by, 11, GOLD, 1);
        vol.set(16, by, 11, GOLD, 1);
      }
      vol.box(6, 28, 4, 19, 30, 11, BRASS_DARK, 1);
      vol.box(11, 28, 11, 14, 31, 12, GOLD, 1);

      vol.box(8, 48, 4, 17, 53, 9, NAVY_DARK, 0);
      vol.box(9, 48, 9, 16, 51, 10, GOLD, 1);
      vol.box(3, 45, 5, 7, 48, 10, GOLD, 1);
      vol.box(18, 45, 5, 22, 48, 10, GOLD, 1);
      vol.box(3, 25, 6, 6, 44, 9, NAVY, 0);
      vol.box(19, 25, 6, 22, 44, 9, NAVY, 0);
      vol.box(2, 24, 5, 6, 28, 10, IVORY, 0);
      vol.box(19, 24, 5, 23, 28, 10, IVORY, 0);
      vol.box(2, 27, 5, 6, 28, 10, GOLD, 1);
      vol.box(19, 27, 5, 23, 28, 10, GOLD, 1);
      return vol;
    }

    case 'compass_buckle_baldric_sash': {
      const vol = new GreyharborCraftVolume(24, 38, 16, 0.02, matKeys, 0);
      const TEAK = 0x573824;
      const CRIMSON = parseDyeHex(ctx.primaryDyeHex, 0x8f2d2c);
      const CRIMSON_DARK = shadeColorHex(CRIMSON, -0.15);
      const LEATHER = parseDyeHex(ctx.secondaryDyeHex, 0x4d3122);
      const BRASS = 0xd9a745;
      const BRASS_DARK = 0x9e7428;
      const TEAL = 0x3b7a78;
      const sashTailFn = (_u, _v, _w, isEdge) => (isEdge ? BRASS : CRIMSON_DARK);

      vol.box(6, 0, 5, 17, 2, 10, TEAK, 0);
      vol.box(9, 3, 6, 14, 11, 9, TEAK, 0);

      vol.box(5, 10, 4, 18, 19, 11, CRIMSON, 0);
      vol.box(5, 12, 4, 18, 13, 11, CRIMSON_DARK, 0);
      vol.sculptThinMembrane(
        { x: 16, y: 11, z: 9 },
        { x: 19, y: 2, z: 7 },
        { x: 19, y: 2, z: 11 },
        { colorFn: sashTailFn, matSlot: 0 }
      );

      vol.box(4, 13, 3, 19, 16, 12, LEATHER, 0);
      vol.box(9, 12, 12, 14, 17, 13, BRASS, 1);
      vol.box(10, 13, 13, 13, 16, 14, BRASS_DARK, 1);
      vol.box(11, 14, 14, 12, 15, 14, TEAL, 1);

      vol.box(2, 5, 6, 4, 17, 9, BRASS, 1);
      vol.box(2, 5, 6, 4, 6, 9, BRASS_DARK, 1);
      vol.box(2, 16, 6, 4, 17, 9, BRASS_DARK, 1);

      vol.box(5, 19, 4, 9, 25, 11, LEATHER, 0);
      vol.box(8, 24, 4, 13, 30, 11, LEATHER, 0);
      vol.box(12, 29, 4, 17, 36, 11, LEATHER, 0);
      vol.box(13, 31, 11, 16, 34, 12, BRASS, 1);
      vol.box(9, 26, 11, 11, 28, 12, BRASS_DARK, 1);
      return vol;
    }

    case 'whalebone_boarding_harpoon': {
      const vol = new GreyharborCraftVolume(14, 72, 10, 0.018, matKeys, 0);
      const mx = 6;
      const mz = 4;
      const TEAK = 0x634028;
      const TEAK_DARK = 0x452b1a;
      const WHALEBONE = 0xebe5d5;
      const WHALEBONE_CARVED = 0xcfc6b0;
      const CORD = 0x36302a;
      const BRASS = 0xd19d3e;
      const BRASS_DARK = 0x996f26;
      const STEEL = 0xd5dee6;
      const STEEL_SPINE = 0x8d99a6;

      vol.box(mx, 0, mz, mx + 1, 2, mz + 1, BRASS_DARK, 1);
      vol.box(mx - 1, 2, mz - 1, mx + 2, 5, mz + 2, BRASS, 1);
      vol.box(mx + 2, 3, mz, mx + 3, 5, mz + 1, BRASS_DARK, 1);

      vol.box(mx, 5, mz, mx + 1, 49, mz + 1, TEAK, 0);
      vol.box(mx - 1, 14, mz - 1, mx + 2, 23, mz + 2, CORD, 0);
      vol.box(mx - 1, 13, mz - 1, mx + 2, 14, mz + 2, BRASS_DARK, 1);
      vol.box(mx - 1, 23, mz - 1, mx + 2, 24, mz + 2, BRASS_DARK, 1);
      vol.box(mx - 1, 30, mz - 1, mx + 2, 41, mz + 2, WHALEBONE, 0);
      vol.box(mx - 1, 34, mz - 1, mx + 2, 35, mz + 2, WHALEBONE_CARVED, 0);
      vol.box(mx - 1, 38, mz - 1, mx + 2, 39, mz + 2, TEAK_DARK, 0);

      vol.box(mx - 1, 49, mz - 1, mx + 2, 54, mz + 2, BRASS, 1);
      vol.box(mx - 2, 52, mz - 1, mx + 3, 53, mz + 2, BRASS_DARK, 1);

      vol.sculptTaperedBlade({
        baseCenter: { x: mx + 0.5, y: 55, z: mz + 0.5 },
        length: 16,
        axis: 'y',
        widthAxis: 'x',
        baseHalfWidth: 2.3,
        tipHalfWidth: 0.4,
        thickness: 2,
        ridgeColor: STEEL_SPINE,
        edgeColor: STEEL,
        matSlot: 1,
      });
      vol.box(mx - 3, 58, mz, mx - 1, 60, mz + 1, BRASS, 1);
      vol.box(mx - 4, 56, mz, mx - 2, 58, mz + 1, BRASS_DARK, 1);
      vol.box(mx + 2, 62, mz, mx + 4, 64, mz + 1, BRASS, 1);
      vol.box(mx + 3, 60, mz, mx + 5, 62, mz + 1, BRASS_DARK, 1);
      return vol;
    }

    case 'bosun_brass_bell_fife': {
      const vol = new GreyharborCraftVolume(24, 28, 14, 0.015, matKeys, 0);
      const mz = 6;
      const TEAK = 0x5e3c26;
      const TEAK_DARK = 0x402818;
      const SILVER = 0xdce4eb;
      const SILVER_SHADOW = 0x9aa6b2;
      const BRASS = 0xd4a142;
      const CONCH = 0xf0dfd1;
      const CONCH_STRIPE = 0xb8734b;
      const CORAL_PINK = 0xd98a7c;

      vol.box(2, 0, mz - 3, 21, 2, mz + 3, TEAK_DARK, 0);
      vol.box(3, 2, mz - 2, 20, 3, mz + 2, TEAK, 0);
      for (const [cx, cz] of [[2, mz - 3], [20, mz - 3], [2, mz + 2], [20, mz + 2]]) {
        vol.box(cx, 0, cz, cx + 1, 2, cz + 1, BRASS, 1);
      }

      vol.box(5, 4, mz - 1, 7, 26, mz + 1, SILVER, 1);
      vol.box(5, 4, mz - 1, 7, 5, mz + 1, BRASS, 1);
      vol.box(5, 12, mz - 1, 7, 13, mz + 1, BRASS, 1);
      vol.box(5, 24, mz - 1, 7, 26, mz + 1, BRASS, 1);
      vol.box(4, 21, mz, 5, 23, mz + 1, SILVER_SHADOW, 1);
      for (const hy of [8, 10, 15, 17, 19]) {
        vol.set(6, hy, mz + 1, SILVER_SHADOW, 1);
      }

      vol.sculptTaperedSpine(
        [
          { x: 15.5, y: 7, z: mz, rx: 4.0, ry: 3.5, rz: 3.4, color: CONCH },
          { x: 15.5, y: 13, z: mz, rx: 3.4, ry: 3.2, rz: 3.0, color: CONCH_STRIPE },
          { x: 15.5, y: 18, z: mz, rx: 2.3, ry: 2.5, rz: 2.2, color: CONCH },
          { x: 15.5, y: 22, z: mz, rx: 1.4, ry: 2.0, rz: 1.4, color: BRASS },
        ],
        { matSlot: 0, stepsPerSeg: 5 }
      );
      vol.box(12, 6, mz + 2, 18, 13, mz + 3, CORAL_PINK, 0);
      vol.box(13, 7, mz + 3, 17, 11, mz + 3, TEAK_DARK, 0);
      vol.box(14, 22, mz - 1, 16, 25, mz + 1, BRASS, 1);
      return vol;
    }

    case 'charred_octopus_lime_coral_bowl': {
      const vol = new GreyharborCraftVolume(22, 14, 22, 0.015, matKeys, 0);
      const CELADON_DARK = 0x5c8c83;
      const CELADON = 0x99c7bd;
      const CELADON_RIM = 0xc5e3dc;
      const OCTOPUS_CHAR = 0x6e201b;
      const OCTOPUS = 0xa6382e;
      const SUCTION = 0xf0dfd3;
      const LIME_RIND = 0x559430;
      const LIME_PULP = 0xa4db53;

      vol.box(6, 0, 6, 15, 1, 15, CELADON_DARK, 0);
      vol.box(3, 2, 3, 18, 3, 18, CELADON, 0);
      vol.box(2, 4, 2, 19, 5, 19, CELADON_RIM, 0);
      vol.box(4, 4, 4, 17, 5, 17, CELADON_DARK, 0);

      vol.sculptTaperedSpine(
        [
          { x: 6, y: 6.5, z: 7, r: 2.1, color: OCTOPUS },
          { x: 12, y: 7.5, z: 8, r: 1.9, color: OCTOPUS_CHAR },
          { x: 15, y: 9.8, z: 12, r: 1.4, color: OCTOPUS },
        ],
        { matSlot: 0, stepsPerSeg: 4 }
      );
      vol.sculptTaperedSpine(
        [
          { x: 15, y: 6.5, z: 15, r: 2.0, color: OCTOPUS },
          { x: 9, y: 7.5, z: 14, r: 1.8, color: OCTOPUS_CHAR },
          { x: 7, y: 9.5, z: 11, r: 1.3, color: OCTOPUS },
        ],
        { matSlot: 0, stepsPerSeg: 4 }
      );
      for (const [sx, sy, sz] of [[8, 8, 9], [11, 9, 9], [14, 10, 11], [12, 8, 13], [9, 9, 13]]) {
        vol.set(sx, sy, sz, SUCTION, 0);
      }

      vol.box(4, 5, 13, 6, 7, 16, LIME_RIND, 0);
      vol.box(5, 6, 14, 6, 7, 15, LIME_PULP, 0);
      vol.box(15, 5, 5, 17, 7, 7, LIME_RIND, 0);
      vol.set(15, 7, 6, LIME_PULP, 0);
      return vol;
    }

    case 'spiced_black_rum_pewter_flagon': {
      const vol = new GreyharborCraftVolume(22, 22, 18, 0.015, matKeys, 0);
      const TEAK = 0x5e3b24;
      const TEAK_RIM = 0x422817;
      const PEWTER = 0x8e99a3;
      const PEWTER_DARK = 0x586069;
      const BRASS = 0xd6a342;
      const BLACK_RUM = 0x261410;
      const CINNAMON = 0x8c4a27;
      const ORANGE_PEEL = 0xe3882d;

      vol.box(2, 0, 3, 19, 1, 14, TEAK_RIM, 0);
      vol.box(3, 1, 4, 18, 1, 13, TEAK, 0);

      vol.box(5, 2, 6, 12, 16, 11, PEWTER, 0);
      vol.box(6, 2, 5, 11, 16, 12, PEWTER, 0);
      vol.box(5, 3, 5, 12, 4, 12, PEWTER_DARK, 0);
      vol.box(5, 14, 5, 12, 15, 12, PEWTER_DARK, 0);
      vol.box(6, 17, 6, 11, 19, 11, PEWTER_DARK, 0);
      vol.box(8, 20, 8, 9, 21, 9, BRASS, 0);
      vol.box(8, 6, 12, 9, 12, 13, BRASS, 0);
      vol.box(6, 7, 12, 11, 8, 13, BRASS, 0);
      vol.box(7, 11, 12, 10, 11, 13, BRASS, 0);
      vol.box(3, 6, 8, 4, 7, 9, PEWTER_DARK, 0);
      vol.box(2, 6, 8, 3, 15, 9, PEWTER_DARK, 0);
      vol.box(3, 14, 8, 4, 16, 9, PEWTER_DARK, 0);

      vol.box(14, 2, 6, 18, 8, 10, PEWTER, 0);
      vol.box(15, 8, 7, 17, 8, 9, BLACK_RUM, 0);
      vol.set(18, 8, 9, ORANGE_PEEL, 0);
      vol.box(13, 2, 11, 17, 2, 12, CINNAMON, 0);
      return vol;
    }

    case 'spice_clipper_schooner': {
      // Monsoon-class two-mast spice clipper schooner (`vs=0.035m <= 0.035m` prop ceiling, 50 draft voxels = `-1.75m` exact, ~3,600v!)
      const vs = 0.035;
      const draftVox = 50; // 50 * 0.035m = 1.7500m -> computedBounds.min.y === -1.75 exact!
      const vol = new GreyharborCraftVolume(34, 136, 138, vs, matKeys, draftVox);
      const COPPER_KEEL = 0x7d4632;
      const COPPER_DARK = 0x593022;
      const TEAK_HULL = 0x5e3c24;
      const TEAK_LIGHT = 0x7d5335;
      const DECK_PLANK = 0x997049;
      const CORAL_TRIM = 0xe8e1d1;
      const SAIL_CANVAS = 0xf2ead7;
      const SAIL_REEF = 0xd6cab0;
      const BRASS_LANTERN = 0xf7b94d;
      const sailColorFn = (_u, _v, _w, isEdge) => (isEdge ? SAIL_REEF : SAIL_CANVAS);

      // 1. Deep copper-sheathed hydrodynamic keel fin (`vy = 0..29`) & stepped lower underwater hull (`vy = 28..49`)
      vol.box(16, 0, 20, 17, 29, 106, COPPER_DARK, 1);
      vol.box(16, 6, 15, 17, 54, 20, TEAK_HULL, 1); // stern rudder
      vol.box(12, 28, 24, 21, 38, 100, COPPER_KEEL, 1);
      vol.box(9, 39, 20, 24, 49, 108, COPPER_KEEL, 1);
      vol.box(12, 39, 108, 21, 49, 116, COPPER_KEEL, 1);

      // 2. Above-waterline flared teak clipper hull (`vy = 50..60`), coral-white sheer strakes & tapered clipper bow
      vol.box(7, 50, 18, 26, 59, 108, TEAK_HULL, 1);
      vol.box(10, 50, 108, 23, 60, 118, TEAK_HULL, 1);
      vol.box(13, 52, 118, 20, 61, 125, TEAK_LIGHT, 1);
      vol.box(9, 59, 20, 24, 60, 116, DECK_PLANK, 1);
      vol.box(7, 60, 18, 8, 62, 108, CORAL_TRIM, 0);
      vol.box(25, 60, 18, 26, 62, 108, CORAL_TRIM, 0);

      // 3. Raised stern quarterdeck cabin (`z = 15..38, vy = 60..68`), brass helm shipwheel & glowing stern lantern
      vol.box(9, 60, 15, 24, 67, 38, TEAK_LIGHT, 1);
      vol.box(9, 67, 15, 24, 68, 38, DECK_PLANK, 1);
      vol.box(8, 68, 15, 25, 70, 17, CORAL_TRIM, 0);
      vol.box(15, 68, 32, 18, 74, 34, TEAK_HULL, 1);
      vol.box(14, 71, 34, 19, 76, 34, BRASS_LANTERN, 3);
      vol.box(14, 63, 13, 19, 68, 15, BRASS_LANTERN, 3);

      // 4. Midship spice cargo hatch (`z = 58..76`) & raked teak bowsprit (`z = 120..136`)
      vol.box(13, 61, 58, 20, 63, 76, TEAK_LIGHT, 1);
      vol.box(14, 63, 59, 19, 64, 75, CORAL_TRIM, 0);
      vol.box(16, 61, 120, 17, 63, 130, TEAK_HULL, 1);
      vol.box(16, 63, 128, 17, 65, 136, TEAK_HULL, 1);

      // 5. Twin tall clipper masts (mainmast `z = 48`, foremast `z = 90`) with booms & gaffs
      vol.box(16, 60, 47, 17, 133, 49, TEAK_HULL, 1);
      vol.box(16, 60, 89, 17, 122, 91, TEAK_HULL, 1);
      vol.box(16, 73, 21, 17, 74, 47, TEAK_LIGHT, 1);
      vol.box(16, 118, 26, 17, 119, 47, TEAK_LIGHT, 1);
      vol.box(16, 73, 55, 17, 74, 89, TEAK_LIGHT, 1);
      vol.box(16, 110, 62, 17, 111, 89, TEAK_LIGHT, 1);

      // 6. Clean cambered 1-voxel-thin fore-and-aft monsoon sails & flying jib (crisp 2-step windward belly = zero staircase noise!)
      // Main gaff sail (`z = 22..46, vy = 75..117`, windward belly shifted to `x = 18`)
      vol.box(17, 75, 44, 17, 117, 46, SAIL_REEF, 2);
      vol.box(18, 76, 26, 18, 116, 44, SAIL_CANVAS, 2);
      vol.box(17, 75, 22, 17, 115, 26, SAIL_REEF, 2);
      vol.box(18, 94, 26, 18, 95, 44, SAIL_REEF, 2);
      // Fore gaff sail (`z = 56..88, vy = 75..109`, windward belly shifted to `x = 18`)
      vol.box(17, 75, 86, 17, 109, 88, SAIL_REEF, 2);
      vol.box(18, 76, 62, 18, 108, 86, SAIL_CANVAS, 2);
      vol.box(17, 75, 56, 17, 106, 62, SAIL_REEF, 2);
      vol.box(18, 91, 62, 18, 92, 86, SAIL_REEF, 2);
      // Triangular flying jib stay-sail (`sculptThinMembrane` in vertical X=17 plane, zero X staircase!)
      vol.sculptThinMembrane(
        { x: 17, y: 114, z: 91 },
        { x: 17, y: 74, z: 93 },
        { x: 17, y: 65, z: 134 },
        { colorFn: sailColorFn, matSlot: 2 }
      );
      return vol;
    }

    case 'sunken_armada_pearl_crown':
    default: {
      const vol = new GreyharborCraftVolume(24, 24, 24, 0.015, matKeys, 0);
      const CORAL_BASE = 0xd9d2c5;
      const CORAL_WHITE = 0xf0ece1;
      const VELVET = 0x1b3047;
      const VELVET_HIGHLIGHT = 0x2a4869;
      const ARMADA_GOLD = 0xe3b144;
      const GOLD_SHADOW = 0xa87c24;
      const BLACK_PEARL = 0x1a1c26;
      const PEARL_IRIDESCENT = 0x3b7d85;

      vol.box(2, 0, 2, 21, 1, 21, CORAL_BASE, 0);
      vol.box(3, 2, 3, 20, 3, 20, CORAL_WHITE, 0);
      for (const [cx, cz] of [[2, 2], [20, 2], [2, 20], [20, 20]]) {
        vol.box(cx, 0, cz, cx + 1, 2, cz + 1, GOLD_SHADOW, 1);
      }

      vol.box(4, 4, 4, 19, 6, 19, VELVET, 0);
      vol.box(6, 7, 6, 17, 7, 17, VELVET_HIGHLIGHT, 0);

      vol.box(5, 8, 7, 18, 13, 16, ARMADA_GOLD, 1);
      vol.box(7, 8, 5, 16, 13, 18, ARMADA_GOLD, 1);
      vol.clearBox(7, 8, 8, 16, 13, 15);
      vol.clearBox(8, 8, 7, 15, 13, 16);
      vol.box(5, 8, 7, 18, 9, 16, GOLD_SHADOW, 1);
      vol.clearBox(7, 8, 8, 16, 9, 15);

      vol.box(10, 14, 17, 13, 22, 18, ARMADA_GOLD, 1);
      vol.box(11, 20, 17, 12, 23, 18, CORAL_WHITE, 0);
      vol.box(10, 14, 5, 13, 19, 6, ARMADA_GOLD, 1);
      vol.box(5, 14, 10, 6, 20, 13, ARMADA_GOLD, 1);
      vol.box(17, 14, 10, 18, 20, 13, ARMADA_GOLD, 1);
      for (const [sx, sz] of [[6, 16], [16, 16], [6, 6], [16, 6]]) {
        vol.box(sx, 14, sz, sx + 1, 18, sz + 1, CORAL_WHITE, 0);
      }

      vol.box(10, 14, 18, 13, 17, 19, BLACK_PEARL, 1);
      vol.set(11, 16, 19, PEARL_IRIDESCENT, 1);
      vol.box(4, 13, 11, 5, 15, 12, BLACK_PEARL, 1);
      vol.set(4, 15, 11, PEARL_IRIDESCENT, 1);
      vol.box(18, 13, 11, 19, 15, 12, BLACK_PEARL, 1);
      vol.set(19, 15, 11, PEARL_IRIDESCENT, 1);
      vol.box(7, 10, 18, 8, 12, 19, BLACK_PEARL, 1);
      vol.box(15, 10, 18, 16, 12, 19, BLACK_PEARL, 1);
      return vol;
    }
  }
}

export function buildGreyharborVisual(spec, ctx = {}) {
  const vol = sculptGreyharborAsset(spec, ctx);
  const verify = pruneAndVerifySixBfs(vol);

  const craftHandle = buildCraftAssetHandle(spec.id, vol.grid, {
    lodLevel: ctx?.lodLevel ?? 0,
    aoStrength: 0.96,
    heightGroundShade: 0.12,
    pivotOrigin: 'feet_bottom_center',
  });

  const yOffsetM = vol.originY;
  if (Math.abs(yOffsetM) > 1e-6) {
    for (const buf of craftHandle.object3D.buffers) {
      const pos = buf.positions;
      for (let i = 1; i < pos.length; i += 3) {
        pos[i] = round4(pos[i] + yOffsetM);
      }
    }
    craftHandle.bounds.min.y = round4(craftHandle.bounds.min.y + yOffsetM);
    craftHandle.bounds.max.y = round4(craftHandle.bounds.max.y + yOffsetM);
  }

  let minX = Infinity;
  let minY = Infinity;
  let minZ = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let maxZ = -Infinity;

  const activeBuffers = [];
  const children = [];

  for (let idx = 0; idx < craftHandle.object3D.buffers.length; idx += 1) {
    const batch = craftHandle.object3D.buffers[idx];
    if (batch.vertexCount === 0) continue;
    activeBuffers.push(batch);
    const pos = batch.positions;
    for (let i = 0; i < pos.length; i += 3) {
      if (pos[i] < minX) minX = pos[i];
      if (pos[i] > maxX) maxX = pos[i];
      if (pos[i + 1] < minY) minY = pos[i + 1];
      if (pos[i + 1] > maxY) maxY = pos[i + 1];
      if (pos[i + 2] < minZ) minZ = pos[i + 2];
      if (pos[i + 2] > maxZ) maxZ = pos[i + 2];
    }

    children.push({
      isObject3D: true,
      isMesh: true,
      name: `${spec.id}_batch_${idx}_${batch.materialKey}`,
      materialKey: batch.materialKey,
      geometry: {
        isBufferGeometry: true,
        attributes: {
          position: { array: batch.positions, itemSize: 3, count: batch.vertexCount },
          normal: { array: batch.normals, itemSize: 3, count: batch.vertexCount },
          color: { array: batch.colors, itemSize: 3, count: batch.vertexCount },
        },
        index: { array: batch.indices, itemSize: 1, count: batch.indices.length },
      },
    });
  }

  const computedBounds = {
    min: {
      x: round4(minX),
      y: round4(minY),
      z: round4(minZ),
    },
    max: {
      x: round4(maxX),
      y: round4(maxY),
      z: round4(maxZ),
    },
  };

  const primitiveCount = Math.min(
    spec.budget.declaredPrimitives,
    Math.max(children.length, Math.ceil(craftHandle.stats.quadCount / 24))
  );

  let disposed = false;

  const object3D = {
    isObject3D: true,
    isGroup: true,
    name: spec.id,
    assetId: spec.id,
    craftTier: 'v2_sculpted',
    position: { x: 0, y: 0, z: 0 },
    rotation: { x: 0, y: 0, z: 0 },
    scale: { x: 1, y: 1, z: 1 },
    bounds: computedBounds,
    buffers: activeBuffers,
    stats: craftHandle.stats,
    children,
    userData: {
      assetId: spec.id,
      craftTier: 'v2_sculpted',
      hasBakedAO: true,
      stats: craftHandle.stats,
      category: spec.category,
      polityId: 'kingdom_greyharbor_south',
      voxelSizeMeters: vol.voxelSize,
      solidVoxelCount: verify.solidVoxelCount,
      prunedFloatingVoxels: verify.prunedCount,
      floatingVoxelCount: verify.floatingVoxelCount,
      zeroFloatingVoxelsVerified: verify.zeroFloatingVerified,
      computedBounds,
      primitiveCount,
      quadCount: craftHandle.stats.quadCount,
      vertexCount: craftHandle.stats.vertexCount,
      drawCallCount: children.length,
    },
  };

  function dispose() {
    if (disposed) return;
    disposed = true;
    for (const child of object3D.children) {
      child.geometry.attributes.position.array = null;
      child.geometry.attributes.normal.array = null;
      child.geometry.attributes.color.array = null;
      child.geometry.index.array = null;
    }
    object3D.children.length = 0;
    activeBuffers.length = 0;
    craftHandle.dispose();
  }

  if (ctx && ctx.scope) {
    if (typeof ctx.scope.trackDisposable === 'function') {
      ctx.scope.trackDisposable(dispose, { id: `visual_${spec.id}`, category: 'mesh' });
    } else if (typeof ctx.scope.onDispose === 'function') {
      ctx.scope.onDispose(dispose);
    }
  }

  return {
    get assetId() {
      return spec.id;
    },
    get craftTier() {
      return 'v2_sculpted';
    },
    get bounds() {
      return computedBounds;
    },
    get stats() {
      return craftHandle.stats;
    },
    get object3D() {
      return object3D;
    },
    get disposed() {
      return disposed;
    },
    isDisposed() {
      return disposed;
    },
    dispose,
  };
}

/* ============================================================================
 * V3 精雕海港文化大师级重构层（整包十二项全量升级）
 * ========================================================================== */

export { MASTER };

const CUSTOMS_BLD_VS = 0.05;
const INN_BLD_VS = 0.052;
const BLD_ORIGIN_Y = -2.6;
const VESSEL_VS = 0.03125;
const VESSEL_ORIGIN_Y = -1.75;

const MAT_SOLID = 1;
const MAT_METAL = 'forged_metal';
const MAT_GLOW = 'emissive_gem';

function clampIdx(v, lo, hi) {
  const n = Math.round(v);
  return n < lo ? lo : n > hi ? hi : n;
}

function coordsOfIndex(g, idx) {
  const x = idx % g.dimX;
  const z = Math.floor(idx / g.dimX) % g.dimZ;
  const y = Math.floor(idx / g._strideY);
  return [x, y, z];
}

function bridgeManhattan6(g, ax, ay, az, bx, by, bz, colorFn, mat = MAT_SOLID) {
  let x = ax;
  let y = ay;
  let z = az;
  while (x !== bx || y !== by || z !== bz) {
    if (x !== bx) x += bx > x ? 1 : -1;
    else if (y !== by) y += by > y ? 1 : -1;
    else if (z !== bz) z += bz > z ? 1 : -1;
    if (!g.isSolid(x, y, z)) {
      const c = typeof colorFn === 'function' ? colorFn(x, y, z) : colorFn;
      g.set(x, y, z, c, mat);
    }
  }
}

// 缝合最新一层布料曲面并提供衬里加固，彻底杜绝布面孔洞与孤立体素
function weldLatestDrape(g, uSteps, vSteps, liningOffset, liningColorFn, mat = MAT_SOLID) {
  const sheets = g.drapes;
  if (!sheets || sheets.length === 0) return;
  const sheet = sheets[sheets.length - 1];
  const cols = uSteps + 1;
  const rows = vSteps + 1;
  if (sheet.length !== cols * rows) return;

  for (let iv = 0; iv < rows; iv += 1) {
    for (let iu = 0; iu < cols; iu += 1) {
      const [x, y, z] = coordsOfIndex(g, sheet[iv * cols + iu]);
      if (iu + 1 < cols) {
        const [nx, ny, nz] = coordsOfIndex(g, sheet[iv * cols + iu + 1]);
        if (Math.abs(nx - x) + Math.abs(ny - y) + Math.abs(nz - z) > 1) {
          bridgeManhattan6(g, x, y, z, nx, ny, nz, liningColorFn, mat);
        }
      }
      if (iv + 1 < rows) {
        const [nx, ny, nz] = coordsOfIndex(g, sheet[(iv + 1) * cols + iu]);
        if (Math.abs(nx - x) + Math.abs(ny - y) + Math.abs(nz - z) > 1) {
          bridgeManhattan6(g, x, y, z, nx, ny, nz, liningColorFn, mat);
        }
      }
    }
  }

  if (!liningOffset) return;
  const [ox, oy, oz] = liningOffset;
  for (let i = 0; i < sheet.length; i += 1) {
    const [x, y, z] = coordsOfIndex(g, sheet[i]);
    const lx = clampIdx(x + ox, 1, g.dimX - 2);
    const ly = clampIdx(y + oy, 1, g.dimY - 2);
    const lz = clampIdx(z + oz, 1, g.dimZ - 2);
    if (!g.isSolid(lx, ly, lz)) {
      const c = typeof liningColorFn === 'function' ? liningColorFn(lx, ly, lz) : liningColorFn;
      g.set(lx, ly, lz, c, mat);
    }
  }
}

// 逐层阶梯回转造型辅助函数，用于木柱、壶腹与底座刻画
function revolveSteps(g, cx, cz, profile, color, mat = MAT_SOLID) {
  for (let i = 1; i < profile.length; i += 1) {
    const [y0, r0] = profile[i - 1];
    const [y1, r1] = profile[i];
    const span = Math.max(1, y1 - y0);
    for (let y = y0; y <= y1; y += 1) {
      const r = r0 + ((r1 - r0) * (y - y0)) / span;
      g.ellipsoid(cx, y, cz, r, 0.55, r, color, mat);
    }
  }
}

function ashlarCourse(baseHex) {
  const pal = [
    shadeColorHex(baseHex, 0.86),
    shadeColorHex(baseHex, 0.94),
    baseHex,
    shadeColorHex(baseHex, 1.05),
  ];
  return (x, y, z) => {
    const row = y >> 2;
    const col = ((x + (row & 1) * 7) >> 4) + ((z + (row & 1) * 5) >> 4);
    return pal[(col + row) & 3];
  };
}

function dressedMasonry(loHex, hiHex) {
  const lo = ashlarCourse(loHex);
  const hi = ashlarCourse(hiHex);
  return (x, y, z) => ((((y >> 3) + ((x >> 4) & 1) + ((z >> 4) & 1)) & 1) ? hi(x, y, z) : lo(x, y, z));
}

function teakTimber(baseHex) {
  const pal = [
    shadeColorHex(baseHex, 0.84),
    shadeColorHex(baseHex, 0.93),
    baseHex,
    shadeColorHex(baseHex, 1.06),
  ];
  return (x, y, z) => pal[(((x >> 4) + (y >> 2) * 3 + (z >> 4)) & 3)];
}

function seaSlateRoof(baseHex, accentHex) {
  const s0 = ashlarCourse(baseHex);
  const s1 = ashlarCourse(accentHex);
  return (x, y, z) => ((((x >> 3) + (z >> 2)) % 3 === 0) ? s1(x, y, z) : s0(x, y, z));
}

function chasedBrass(baseHex) {
  const m0 = paint('metal', baseHex);
  const m1 = paint('tile', shadeColorHex(baseHex, 0.88));
  return (x, y, z) => (((x >> 2) + (y >> 2) + (z >> 2)) & 1 ? m0(x, y, z) : m1(x, y, z));
}

function stampBevelPlinth(g, x0, y0, z0, x1, y1, z1, bevel, colorFn, mat = MAT_SOLID) {
  for (let y = y0; y <= y1; y += 1) {
    const topDist = y1 - y;
    const inset = topDist < bevel ? bevel - topDist : 0;
    for (let z = z0 + inset; z <= z1 - inset; z += 1) {
      for (let x = x0 + inset; x <= x1 - inset; x += 1) {
        const corner =
          Math.min(x - (x0 + inset), x1 - inset - x) +
          Math.min(z - (z0 + inset), z1 - inset - z);
        if (corner < bevel) continue;
        g.set(x, y, z, typeof colorFn === 'function' ? colorFn(x, y, z) : colorFn, mat);
      }
    }
  }
}

// 刻画灰港深水海堤珊瑚岩防浪裙基与焦油柚木护岸桩（水下负二点六米）
function sculptGreyharborSeawallFoundation(g, { x0, x1, z0, z1, topY, basaltLo, basaltHi, mossHex, pilingHex }) {
  const seawall = dressedMasonry(basaltLo, basaltHi);
  const coping = ashlarCourse(0xd7cfc0);
  const moss = paint('thatch', mossHex);
  const piling = teakTimber(pilingHex);
  const brass = chasedBrass(0xc9963b);

  g.box(x0 + 3, 0, z0 + 3, x1 - 3, topY - 4, z1 - 3, seawall);
  g.box(x0, topY - 5, z0, x1, topY, z1, coping);
  if (x1 - x0 > 46 && z1 - z0 > 46) {
    g.clearBox(x0 + 14, 6, z0 + 14, x1 - 14, topY - 8, z1 - 14);
  }

  const xStops = [x0, Math.floor((x0 * 2 + x1) / 3), Math.floor((x0 + x1 * 2) / 3), x1 - 5];
  for (const px of xStops) {
    const cx0 = Math.max(0, Math.min(g.dimX - 6, px));
    g.box(cx0, 0, Math.max(0, z0 - 1), cx0 + 5, topY - 1, Math.min(g.dimZ - 1, z0 + 4), piling);
    g.box(cx0, 0, Math.max(0, z1 - 4), cx0 + 5, topY - 1, Math.min(g.dimZ - 1, z1 + 1), piling);
  }

  const zStops = [z0 + 12, Math.floor((z0 + z1) / 2), z1 - 16];
  for (const pz of zStops) {
    const cz0 = Math.max(0, Math.min(g.dimZ - 6, pz));
    g.box(Math.max(0, x0 - 1), 0, cz0, Math.min(g.dimX - 1, x0 + 4), topY - 1, cz0 + 5, piling);
    g.box(Math.max(0, x1 - 4), 0, cz0, Math.min(g.dimX - 1, x1 + 1), topY - 1, cz0 + 5, piling);
  }

  // 潮间带海苔藤壶层与黄铜系缆桩扣
  for (let i = 0; i < 6; i += 1) {
    const mx = x0 + 10 + Math.floor(((x1 - x0 - 26) * i) / 5);
    g.box(mx, topY - 11, z1 - 2, mx + 6, topY - 7, z1, moss);
    g.box(mx, topY - 11, z0, mx + 6, topY - 7, z0 + 2, moss);
    if (i % 2 === 1) {
      g.box(mx + 2, topY - 8, z1, mx + 4, topY - 6, Math.min(g.dimZ - 1, z1 + 1), brass, MAT_METAL);
    }
  }
}

function finalizeSubmergedHandle(id, g, ctx, originY, extra = {}) {
  g.pruneFloatingVoxels({ policy: 'largest_component' });
  const h = finish(id, g, ctx, extra);
  for (const buf of h.object3D.buffers) {
    const pos = buf.positions;
    for (let i = 1; i < pos.length; i += 3) {
      pos[i] += originY;
    }
  }
  const shiftedBounds = {
    min: {
      x: h.bounds.min.x,
      y: +(h.bounds.min.y + originY).toFixed(5),
      z: h.bounds.min.z,
    },
    max: {
      x: h.bounds.max.x,
      y: +(h.bounds.max.y + originY).toFixed(5),
      z: h.bounds.max.z,
    },
  };
  h.bounds = shiftedBounds;
  h.object3D.bounds = shiftedBounds;
  return h;
}

function finalizeGroundedHandle(id, g, ctx) {
  g.pruneFloatingVoxels({ policy: 'largest_component' });
  return finish(id, g, ctx);
}

/* ============================================================================
 * 第一组：两座灰港南洋双层可步入海港文化建筑
 * ========================================================================== */

/**
 * 1. c3_gh_bld_coral_arcade_customs_house（灰港珊瑚白石拱廊海贸税关）
 * 双层可步入珊瑚白灰岩三联拱廊海贸税关：含水下负二点六米防潮海堤裙基、正立面三联遮阳白石柱廊、
 * 首层香料报关验印长柜与天平货箱、十六级实心室内阶梯、二层港务海图厅及东北角黄铜海关报港钟楼。
 */
function buildCoralArcadeCustomsHouseV3(id, ctx) {
  const W = 204;
  const H = 216;
  const D = 176;
  const a = 16;
  const b = 184;
  const c = 16;
  const d = 148;
  const mid = 100;
  const grade = 52;
  const treads = 16;
  const rise = 4;
  const run = 5;
  const floor = grade - 1 + treads * rise; // 115 (3.20m)
  const plate = 170;

  const g = grid(W, H, D, CUSTOMS_BLD_VS);
  const coralWall = dressedMasonry(0xdfd7c7, 0xf1ece0);
  const coralUpper = dressedMasonry(0xe7e0d2, 0xf7f3ea);
  const coralQuoin = ashlarCourse(0xb8ae9c);
  const seaSlate = seaSlateRoof(0x364d59, 0x4b6876);
  const verdigrisTrim = ashlarCourse(0x2d7c74);
  const teak = teakTimber(0x633f27);
  const darkTeak = teakTimber(0x452a19);
  const floorMosaic = dressedMasonry(0xcfc5b3, 0x9e8f79);
  const brass = chasedBrass(0xd6a342);
  const lanternGlow = paint('glaze', 0xffcb6b);
  const cargoCloth = paint('silk', 0x9c3328);

  // 1. 水下负二点六米海堤基座与首层满铺珊瑚石地坪（延伸至南侧柱廊与门阶）
  sculptGreyharborSeawallFoundation(g, {
    x0: 8,
    x1: W - 8,
    z0: 8,
    z1: D - 6,
    topY: grade - 1,
    basaltLo: 0x5d6665,
    basaltHi: 0x798381,
    mossHex: 0x3b6e57,
    pilingHex: 0x3d281a,
  });
  g.box(a, grade - 2, c, b, grade - 1, d + 20, floorMosaic);

  // 2. 双层珊瑚白灰岩主承重外墙、隅石柱与腰线（预留五格厚墙体）
  g.box(a, grade, c, b, floor, d, coralWall);
  g.clearBox(a + 5, grade, c + 5, b - 5, floor - 1, d - 5);
  g.box(a, floor + 1, c, b, plate + 1, d, coralUpper);
  g.clearBox(a + 5, floor + 1, c + 5, b - 5, plate + 1, d - 5);

  // 二层满铺柚木楼板（确保七成六以上实心覆盖率）
  g.box(a + 1, floor - 1, c + 1, b - 1, floor, d - 1, teak);

  // 四角隅石与一二层海蓝陶砖腰线
  for (const [qx, qz] of [
    [a, c],
    [b - 5, c],
    [a, d - 5],
    [b - 5, d - 5],
  ]) {
    g.box(qx, grade, qz, qx + 5, plate, qz + 5, coralQuoin);
  }
  g.box(a - 1, floor - 1, c - 1, b + 1, floor + 1, c, verdigrisTrim);
  g.box(a - 1, floor - 1, d, b + 1, floor + 1, d + 1, verdigrisTrim);
  g.box(a - 1, floor - 1, c, a, floor + 1, d, verdigrisTrim);
  g.box(b, floor - 1, c, b + 1, floor + 1, d, verdigrisTrim);

  // 3. 南立面三联珊瑚白石遮阳拱廊与二层港务露台栏杆（保持正中大门通道完全净空）
  const porchZ = d + 18;
  const pierXs = [a + 4, mid - 30, mid + 22, b - 12];
  for (const px of pierXs) {
    g.box(px, grade, porchZ - 5, px + 8, floor + 1, porchZ, coralWall);
    g.box(px - 1, grade, porchZ - 6, px + 9, grade + 3, porchZ + 1, coralQuoin);
    g.box(px - 1, floor - 2, porchZ - 6, px + 9, floor + 1, porchZ + 1, coralQuoin);
    // 廊柱与主南墙过梁连接
    g.box(px + 1, floor - 3, d, px + 7, floor + 1, porchZ - 5, coralQuoin);
  }
  // 拱廊檐口横梁与三联拱券（拱顶高于大门净高一百零一格以上）
  g.box(a + 4, floor - 2, porchZ - 5, b - 4, floor + 2, porchZ, coralUpper);
  for (const [ax0, ax1] of [
    [a + 12, mid - 30],
    [mid - 22, mid + 22],
    [mid + 30, b - 12],
  ]) {
    const spanW = ax1 - ax0;
    for (let x = ax0; x <= ax1; x += 1) {
      const u = ((x - ax0) / Math.max(1, spanW)) * 2 - 1;
      const archDrop = Math.round(u * u * 7);
      if (archDrop > 0) {
        g.box(x, floor - 2 - archDrop, porchZ - 4, x, floor - 2, porchZ, coralQuoin);
      }
    }
  }
  // 二层港务观海露台地坪与白石宝瓶栏杆
  g.box(a + 4, floor, d + 1, b - 4, floor + 1, porchZ, floorMosaic);
  g.box(a + 4, floor + 10, porchZ - 2, b - 4, floor + 12, porchZ, coralQuoin);
  for (let bx = a + 8; bx <= b - 8; bx += 7) {
    g.box(bx, floor + 2, porchZ - 2, bx + 2, floor + 9, porchZ, coralWall);
  }
  for (const sideX of [a + 4, b - 6]) {
    g.box(sideX, floor + 2, d + 1, sideX + 2, floor + 12, porchZ, coralQuoin);
  }
  // 拱廊双侧悬挂黄铜防风港灯与自由港航路通告铜牌
  for (const lx of [mid - 25, mid + 25]) {
    g.box(lx, floor - 9, porchZ + 1, lx + 1, floor - 2, porchZ + 2, brass, MAT_METAL);
    g.box(lx - 1, floor - 13, porchZ, lx + 2, floor - 9, porchZ + 3, lanternGlow, MAT_GLOW);
  }
  g.box(a + 16, grade + 18, d + 1, a + 30, grade + 30, d + 2, brass, MAT_METAL);
  relief(g, a + 17, grade + 19, d + 2, 12, 10, darkTeak);

  // 4. 四周立面海港百叶拱窗（避开大门与屋檐锁边高度）
  for (const wx of [a + 36, b - 36]) {
    windowBay(g, wx, floor + 14, d, teak, verdigrisTrim, 1);
  }
  for (const wx of [a + 42, mid, b - 42]) {
    windowBay(g, wx, grade + 16, c, teak, verdigrisTrim, -1);
    windowBay(g, wx, floor + 14, c, teak, verdigrisTrim, -1);
  }
  for (const wz of [c + 38, d - 38]) {
    for (let dy = 0; dy < 16; dy += 1) {
      for (let dz = -6; dz <= 6; dz += 1) {
        g.clearBox(a, grade + 16 + dy, wz + dz, a + 5, grade + 16 + dy, wz + dz);
        g.set(a + 2, grade + 16 + dy, wz + dz, dz === 0 || dy === 8 ? teak(a, grade + dy, wz) : 0xffcf78, 'emissive_glass');
        g.clearBox(b - 5, grade + 16 + dy, wz + dz, b, grade + 16 + dy, wz + dz);
        g.set(b - 2, grade + 16 + dy, wz + dz, dz === 0 || dy === 8 ? teak(b, grade + dy, wz) : 0xffcf78, 'emissive_glass');

        g.clearBox(a, floor + 14 + dy, wz + dz, a + 5, floor + 14 + dy, wz + dz);
        g.set(a + 2, floor + 14 + dy, wz + dz, dz === 0 || dy === 8 ? teak(a, floor + dy, wz) : 0xffcf78, 'emissive_glass');
        g.clearBox(b - 5, floor + 14 + dy, wz + dz, b, floor + 14 + dy, wz + dz);
        g.set(b - 2, floor + 14 + dy, wz + dz, dz === 0 || dy === 8 ? teak(b, floor + dy, wz) : 0xffcf78, 'emissive_glass');
      }
    }
    g.box(a - 2, grade + 14, wz - 8, a, grade + 15, wz + 8, teak);
    g.box(b, grade + 14, wz - 8, b + 2, grade + 15, wz + 8, teak);
  }

  // 5. 首层室内陈设：香料报关验印红木长柜、黄铜天平、火漆账册与海贸货箱组
  g.box(76, grade, 76, 144, grade + 17, 88, darkTeak);
  g.box(74, grade + 17, 74, 146, grade + 19, 90, teak);
  g.box(80, grade + 4, 88, 140, grade + 14, 89, brass, MAT_METAL);
  // 柜面黄铜验货天平与报关账册
  g.box(96, grade + 19, 80, 100, grade + 27, 84, brass, MAT_METAL);
  g.box(91, grade + 26, 81, 105, grade + 27, 83, brass, MAT_METAL);
  g.box(116, grade + 19, 78, 130, grade + 21, 86, coralUpper);
  g.box(126, grade + 21, 81, 129, grade + 22, 84, cargoCloth);
  // 东侧待验香料木箱与瓷器捆包
  g.box(148, grade, 32, 168, grade + 16, 52, teak);
  g.box(150, grade + 16, 35, 165, grade + 27, 49, cargoCloth);
  g.box(152, grade, 56, 170, grade + 14, 72, darkTeak);

  // 二层室内陈设：港务长海图大案与航线卷宗柜
  g.box(88, floor + 1, 68, 136, floor + 15, 92, darkTeak);
  g.box(92, floor + 16, 72, 130, floor + 17, 88, coralUpper);
  g.box(112, floor + 17, 78, 118, floor + 22, 84, brass, MAT_METAL);
  g.box(64, floor + 1, 22, 132, floor + 34, 30, teak);

  // 6. 西侧十六级实心步入式楼梯与楼梯井净空（严格对齐楼梯检查规范）
  const sx = a + 8; // 24
  const sw = 22; // 1.10m >= 0.90m
  const sz = d - 22; // 126
  const stairEndZ = sz - (treads - 1) * run - 2; // 49
  g.clearBox(sx, floor - 2, stairEndZ - 3, sx + sw - 1, floor + 2, sz + 1);
  // 楼梯井护栏（置于井口外侧，不侵入踏步上方净空）
  g.box(sx + sw, floor + 1, stairEndZ - 3, sx + sw + 2, floor + 14, sz + 1, darkTeak);

  for (let i = 0; i < treads; i += 1) {
    const yTread = grade - 1 + (i + 1) * rise;
    const zCenter = sz - i * run - 2;
    const yBase = Math.max(grade, yTread - 8);
    g.box(sx, yBase, zCenter - 2, sx + sw - 1, yTread, zCenter + 2, i % 2 === 0 ? teak : coralQuoin);
    if (i < 4) {
      g.box(sx, grade, zCenter - 2, sx + sw - 1, yBase, zCenter + 2, coralWall);
    }
  }
  // 楼梯斜梁落地支撑，确保零悬空
  g.box(sx, grade, stairEndZ - 2, sx + 2, floor, stairEndZ + 2, darkTeak);
  g.box(sx + sw - 3, grade, stairEndZ - 2, sx + sw - 1, floor, stairEndZ + 2, darkTeak);

  // 严格清空每一级踏步正上方两米以上净空
  const headCells = Math.ceil(2.0 / CUSTOMS_BLD_VS) + 2;
  for (let i = 0; i < treads; i += 1) {
    const yTread = grade - 1 + (i + 1) * rise;
    const zCenter = sz - i * run - 2;
    g.clearBox(sx + 1, yTread + 1, zCenter - 2, sx + sw - 2, yTread + headCells, zCenter + 2);
  }

  // 7. 正南双扇敞开海贸税关大门（净宽一点六米、净高二点四米）
  const doorHalf = 16; // 33 * 0.05 = 1.65m >= 1.60m
  const doorHeightCells = 48; // 2.40m >= 2.25m
  g.box(mid - doorHalf - 4, grade, d - 5, mid + doorHalf + 4, grade + doorHeightCells + 5, d + 1, coralQuoin);
  g.box(mid - doorHalf - 2, grade - 2, d - 8, mid + doorHalf + 2, grade - 1, porchZ + 3, floorMosaic);
  g.clearBox(mid - doorHalf, grade, d - 7, mid + doorHalf, grade + doorHeightCells - 1, porchZ + 3);
  // 向两侧外翻固定的柚木包铜大门扇
  g.box(mid - doorHalf - 3, grade, d + 1, mid - doorHalf - 1, grade + doorHeightCells - 2, d + 9, darkTeak);
  g.box(mid + doorHalf + 1, grade, d + 1, mid + doorHalf + 3, grade + doorHeightCells - 2, d + 9, darkTeak);

  // 二层通往南侧港务露台门洞（顶端低于檐口六格，绝不破坏屋檐密封）
  g.clearBox(mid - 10, floor + 1, d - 5, mid + 10, plate - 8, d + 2);

  // 8. 青灰海石坡屋顶锁边与东北角珊瑚白石海关报港黄铜钟楼
  lockRoof(g, {
    x0: a,
    x1: b,
    z0: c,
    z1: d,
    plate,
    rise: 26,
    hip: false,
    kick: 3,
    sag: 1,
    cover: seaSlate,
    wall: coralUpper,
    over: 7,
  });

  // 东北角拔起的海关报港钟楼（在屋面之上砌筑，不挖穿任何屋脊锁边）
  const tx0 = b - 38;
  const tx1 = b - 6;
  const tz0 = c + 6;
  const tz1 = c + 38;
  const tcx = Math.floor((tx0 + tx1) / 2);
  const tcz = Math.floor((tz0 + tz1) / 2);
  g.box(tx0, plate + 2, tz0, tx1, 194, tz1, coralUpper);
  // 四角钟亭石柱与敞开报港拱窗（高度一百九十五至二百零五）
  for (const [px, pz] of [
    [tx0, tz0],
    [tx1 - 5, tz0],
    [tx0, tz1 - 5],
    [tx1 - 5, tz1 - 5],
  ]) {
    g.box(px, 194, pz, px + 5, 205, pz + 5, coralQuoin);
  }
  // 钟亭金字海石攒尖顶与风向铜标（二百零五至二百一十五）
  for (let lv = 0; lv <= 8; lv += 1) {
    const ins = lv * 2;
    g.box(tx0 - 2 + ins, 205 + lv, tz0 - 2 + ins, tx1 + 2 - ins, 205 + lv, tz1 + 2 - ins, seaSlate);
  }
  // 悬吊铸造黄铜报港大钟与钟舌
  g.box(tcx - 1, 201, tcz - 1, tcx + 1, 205, tcz + 1, darkTeak);
  revolveSteps(
    g,
    tcx,
    tcz,
    [
      [196, 5.2],
      [198, 4.0],
      [201, 2.6],
    ],
    brass,
    MAT_METAL
  );
  g.box(tcx, 194, tcz, tcx, 196, tcz, lanternGlow, MAT_GLOW);
  g.box(tcx, 213, tcz, tcx, 215, tcz, brass, MAT_METAL);

  const interiorMeta = {
    plan: { a, b, c, d, grade, mid, plate },
    floors: [0, +((floor - grade + 1) * CUSTOMS_BLD_VS).toFixed(4)],
    storyHeightsMeters: [
      +((floor - grade - 5) * CUSTOMS_BLD_VS).toFixed(4),
      +((plate - floor - 1) * CUSTOMS_BLD_VS).toFixed(4),
    ],
    doorBaseY: 0,
    doorClearanceMeters: {
      width: +(2 * doorHalf * CUSTOMS_BLD_VS).toFixed(4),
      height: +(doorHeightCells * CUSTOMS_BLD_VS).toFixed(4),
    },
    stairwell: {
      x: sx,
      z: sz,
      width: sw,
      treads,
      rise,
      run,
    },
    rooms: [
      { id: 'customs_tariff_hall_1f', floor: 0, role: 'customs_inspection_hall' },
      { id: 'harbormaster_chart_chamber_2f', floor: 1, role: 'harbormaster_archive' },
    ],
    furnitureZones: [
      { id: 'tariff_counter', floor: 0, role: 'counter' },
      { id: 'spice_cargo_stack', floor: 0, role: 'storage' },
      { id: 'harbormaster_desk', floor: 1, role: 'chart_table' },
    ],
  };

  return finalizeSubmergedHandle(id, g, ctx, BLD_ORIGIN_Y, { interiorMeta });
}

/**
 * 2. c3_gh_bld_shiprib_cantilever_sailor_inn（船肋柚木悬挑水手朗姆酒馆）
 * 双层巨型可步入码头酒馆（内部净跨超十米乘八米）：水下负二点六米焦油船桩海堤、弯曲柚木船肋外挑二层木廊、
 * 门楣鎏金海妖船首像招牌与锚形黄铜风灯、倒扣大帆船龙骨坡顶、首层朗姆酒桶吧台与壁炉、十五级木梯及二层船舱卧房。
 */
function buildShipribCantileverSailorInnV3(id, ctx) {
  const W = 244;
  const H = 194;
  const D = 208;
  const a = 18;
  const b = 222; // (222 - 18 - 9) * 0.052 = 10.14m >= 10.0m (满足酒馆大厅净宽红线)
  const c = 18;
  const d = 184; // (184 - 18 - 9) * 0.052 = 8.164m >= 8.0m (满足酒馆大厅净深红线)
  const mid = 120;
  const grade = 50; // 50 * 0.052 = 2.60m 精确水下裙基
  const treads = 15;
  const rise = 4; // 0.208m <= 0.21m
  const run = 5; // 0.26m >= 0.24m
  const floor = grade - 1 + treads * rise; // 109 (3.12m)
  const plate = 161; // (161 - 109 - 1) * 0.052 = 2.652m >= 2.6m

  const g = grid(W, H, D, INN_BLD_VS);
  const coralBaseWall = dressedMasonry(0xd9d0be, 0xebe4d5);
  const coralTrim = ashlarCourse(0xb1a693);
  const shipPlankUpper = teakTimber(0x6e462a);
  const darkKeelWood = teakTimber(0x3f2616);
  const honeyDeck = teakTimber(0x8a5b36);
  const hullRoof = seaSlateRoof(0x2d434e, 0x455b66);
  const crimsonAwning = paint('silk', 0x9e2c25);
  const brass = chasedBrass(0xd9a643);
  const lanternGlow = paint('glaze', 0xffc85e);
  const caskOak = teakTimber(0x59361e);

  // 1. 水下负二点六米防浪海堤与焦油码头木桩 + 首层满铺船板石坪
  sculptGreyharborSeawallFoundation(g, {
    x0: 10,
    x1: W - 10,
    z0: 10,
    z1: D - 10,
    topY: grade - 1,
    basaltLo: 0x525b5c,
    basaltHi: 0x6e7878,
    mossHex: 0x356852,
    pilingHex: 0x362113,
  });
  g.box(a, grade - 2, c, b, grade - 1, d + 12, honeyDeck);

  // 2. 首层珊瑚白石抗风墙与二层船板木构主墙（保持主墙轴线直通檐口确保绝对密闭）
  g.box(a, grade, c, b, floor, d, coralBaseWall);
  g.clearBox(a + 5, grade, c + 5, b - 5, floor - 1, d - 5);
  g.box(a, floor + 1, c, b, plate + 1, d, shipPlankUpper);
  g.clearBox(a + 5, floor + 1, c + 5, b - 5, plate + 1, d - 5);

  // 二层满铺老船板楼层
  g.box(a + 1, floor - 1, c + 1, b - 1, floor, d - 1, honeyDeck);

  // 首层竖向老柚木防撞立柱
  for (const px of [a, a + 46, mid - 24, mid + 24, b - 46, b - 4]) {
    g.box(px, grade, d - 1, px + 4, floor, d + 1, darkKeelWood);
    g.box(px, grade, c - 1, px + 4, floor, c + 1, darkKeelWood);
  }

  // 3. 标志性弯曲柚木船肋悬挑托梁与二层外挂环绕水手木廊（船肋悬挑结构）
  const frontRibXs = [a + 8, a + 36, a + 64, mid - 24, mid + 22, b - 66, b - 38, b - 10];
  for (const rx of frontRibXs) {
    strand(
      g,
      [
        [rx, grade + 22, d],
        [rx, grade + 38, d + 5],
        [rx, floor, d + 12],
        [rx, floor + 22, d + 13],
      ],
      darkKeelWood,
      2.1
    );
    strand(
      g,
      [
        [rx, grade + 22, c],
        [rx, grade + 38, c - 5],
        [rx, floor, c - 10],
      ],
      darkKeelWood,
      1.9
    );
  }
  for (const rz of [c + 24, c + 64, c + 104, d - 24]) {
    strand(
      g,
      [
        [a, grade + 24, rz],
        [a - 5, grade + 40, rz],
        [a - 10, floor, rz],
      ],
      darkKeelWood,
      1.9
    );
    strand(
      g,
      [
        [b, grade + 24, rz],
        [b + 5, grade + 40, rz],
        [b + 10, floor, rz],
      ],
      darkKeelWood,
      1.9
    );
  }

  // 二层南立面悬挑水手观海走马木廊与缆绳栏杆（高于首层大门顶面十三格以上）
  g.box(a + 4, floor - 1, d + 1, b - 4, floor + 1, d + 12, honeyDeck);
  g.box(a + 4, floor + 12, d + 11, b - 4, floor + 14, d + 13, darkKeelWood);
  for (let gx = a + 8; gx <= b - 8; gx += 14) {
    g.box(gx, floor + 1, d + 11, gx + 2, floor + 12, d + 13, darkKeelWood);
  }
  // 东西两侧二层悬挑船舱凸肚舷窗台
  g.box(a - 10, floor - 1, c + 20, a - 1, floor + 34, d - 20, shipPlankUpper);
  g.clearBox(a - 8, floor + 2, c + 24, a - 1, floor + 31, d - 24);
  g.box(b + 1, floor - 1, c + 20, b + 10, floor + 34, d - 20, shipPlankUpper);
  g.clearBox(b + 1, floor + 2, c + 24, b + 8, floor + 31, d - 24);

  // 4. 门楣正中悬挑鎏金船首像酒馆招牌与锚形黄铜大风灯（位于二层悬挑梁前端，完全不遮挡首层大门）
  strand(
    g,
    [
      [mid, floor + 2, d + 12],
      [mid, floor + 10, d + 18],
      [mid, floor + 20, d + 22],
    ],
    brass,
    2.4,
    MAT_METAL
  );
  // 船首像羽翼与绯红披帛装饰
  for (const s of [-1, 1]) {
    strand(
      g,
      [
        [mid, floor + 13, d + 18],
        [mid + s * 8, floor + 18, d + 15],
      ],
      crimsonAwning,
      1.6
    );
    // 锚形黄铜风灯双翼弯钩
    strand(
      g,
      [
        [mid, floor - 3, d + 19],
        [mid + s * 5, floor - 1, d + 19],
      ],
      brass,
      1.1,
      MAT_METAL
    );
  }
  // 锚杆与琥珀亮灯芯（最低点在九十八格，高于大门净空顶九十六格，且处于门洞Z检测区之外）
  g.box(mid - 1, floor - 6, d + 18, mid + 1, floor + 2, d + 20, brass, MAT_METAL);
  g.box(mid - 2, floor - 10, d + 18, mid + 2, floor - 6, d + 21, lanternGlow, MAT_GLOW);

  // 5. 四周立面船舱方窗与舷窗刻画
  for (const wx of [a + 44, b - 44]) {
    windowBay(g, wx, grade + 15, d, darkKeelWood, crimsonAwning, 1);
    windowBay(g, wx, floor + 14, d, darkKeelWood, crimsonAwning, 1);
  }
  for (const wx of [a + 46, mid, b - 46]) {
    windowBay(g, wx, grade + 15, c, darkKeelWood, crimsonAwning, -1);
    windowBay(g, wx, floor + 14, c, darkKeelWood, crimsonAwning, -1);
  }

  // 6. 首层水手朗姆酒馆室内陈设：长弧柚木吧台、六只陈酿橡木朗姆酒桶、三组酒桌长凳与东墙珊瑚石暖炉
  g.box(82, grade, 56, 174, grade + 17, 68, shipPlankUpper);
  g.box(80, grade + 17, 54, 176, grade + 19, 70, darkKeelWood);
  // 吧台锡酒壶与琥珀酒灯
  for (const bx of [94, 118, 142, 162]) {
    g.box(bx, grade + 19, 60, bx + 3, grade + 25, 63, bx % 2 === 0 ? brass : lanternGlow, bx % 2 === 0 ? MAT_METAL : MAT_GLOW);
  }
  // 北墙双层橡木朗姆大酒桶架
  g.box(78, grade, 26, 178, grade + 6, 40, darkKeelWood);
  for (const cxBarrel of [88, 112, 136, 160]) {
    g.ellipsoid(cxBarrel, grade + 12, 33, 8, 7, 7, caskOak);
    g.box(cxBarrel - 6, grade + 6, 28, cxBarrel + 6, grade + 17, 29, brass, MAT_METAL);
  }
  // 大厅三组水手橡木酒桌与长条坐凳
  for (const [tx, tz] of [
    [76, 108],
    [126, 112],
    [172, 108],
  ]) {
    g.box(tx - 10, grade, tz - 7, tx - 8, grade + 12, tz + 7, darkKeelWood);
    g.box(tx + 8, grade, tz - 7, tx + 10, grade + 12, tz + 7, darkKeelWood);
    g.box(tx - 12, grade + 12, tz - 9, tx + 12, grade + 14, tz + 9, honeyDeck);
    g.box(tx - 10, grade, tz - 15, tx + 10, grade + 7, tz - 12, shipPlankUpper);
    g.box(tx - 10, grade, tz + 12, tx + 10, grade + 7, tz + 15, shipPlankUpper);
  }
  // 东侧内墙珊瑚石壁炉与直通屋顶外烟囱
  g.box(b - 18, grade, 82, b - 5, floor - 1, 114, coralTrim);
  g.clearBox(b - 18, grade + 2, 90, b - 10, grade + 20, 106);
  g.box(b - 15, grade + 2, 93, b - 11, grade + 8, 103, lanternGlow, MAT_GLOW);

  // 二层水手船舱客房隔断、吊床木铺与海员木箱
  g.box(116, floor + 1, c + 6, 119, floor + 34, c + 66, shipPlankUpper);
  for (const [bx, bz] of [
    [76, 36],
    [152, 36],
    [186, 78],
  ]) {
    g.box(bx, floor + 1, bz, bx + 26, floor + 11, bz + 14, darkKeelWood);
    g.box(bx + 2, floor + 11, bz + 2, bx + 24, floor + 13, bz + 12, crimsonAwning);
  }

  // 7. 西侧十五级船舱实心伴行木梯与楼梯井两米净空保护
  const sx = a + 8; // 26
  const sw = 22; // 1.144m >= 0.90m
  const sz = d - 22; // 162
  const stairEndZ = sz - (treads - 1) * run - 2; // 90
  g.clearBox(sx, floor - 2, stairEndZ - 3, sx + sw - 1, floor + 2, sz + 1);
  g.box(sx + sw, floor + 1, stairEndZ - 3, sx + sw + 2, floor + 14, sz + 1, darkKeelWood);

  for (let i = 0; i < treads; i += 1) {
    const yTread = grade - 1 + (i + 1) * rise;
    const zCenter = sz - i * run - 2;
    const yBase = Math.max(grade, yTread - 8);
    g.box(sx, yBase, zCenter - 2, sx + sw - 1, yTread, zCenter + 2, i % 2 === 0 ? honeyDeck : darkKeelWood);
    if (i < 4) {
      g.box(sx, grade, zCenter - 2, sx + sw - 1, yBase, zCenter + 2, coralTrim);
    }
  }
  g.box(sx, grade, stairEndZ - 2, sx + 2, floor, stairEndZ + 2, darkKeelWood);
  g.box(sx + sw - 3, grade, stairEndZ - 2, sx + sw - 1, floor, stairEndZ + 2, darkKeelWood);

  const headCells = Math.ceil(2.0 / INN_BLD_VS) + 2;
  for (let i = 0; i < treads; i += 1) {
    const yTread = grade - 1 + (i + 1) * rise;
    const zCenter = sz - i * run - 2;
    g.clearBox(sx + 1, yTread + 1, zCenter - 2, sx + sw - 2, yTread + headCells, zCenter + 2);
  }

  // 8. 正南敞开水手酒馆双扇宽门（净宽一点七六八米、净高二点三九二米）
  const doorHalf = 17; // 35 * 0.052 = 1.82m
  const doorHeightCells = 46; // 46 * 0.052 = 2.392m >= 2.25m
  g.box(mid - doorHalf - 4, grade, d - 5, mid + doorHalf + 4, grade + doorHeightCells + 4, d + 1, darkKeelWood);
  g.box(mid - doorHalf - 2, grade - 2, d - 8, mid + doorHalf + 2, grade - 1, d + 12, honeyDeck);
  g.clearBox(mid - doorHalf, grade, d - 7, mid + doorHalf, grade + doorHeightCells - 1, d + 14);

  // 二层通往悬挑木廊门洞（顶端低于檐口八格）
  g.clearBox(mid - 10, floor + 1, d - 5, mid + 10, plate - 8, d + 2);

  // 9. 倒扣帆船龙骨海石坡顶锁边、外露船龙骨脊梁与珊瑚石壁炉烟囱
  lockRoof(g, {
    x0: a,
    x1: b,
    z0: c,
    z1: d,
    plate,
    rise: 25,
    hip: false,
    kick: 4,
    sag: 2,
    cover: hullRoof,
    wall: shipPlankUpper,
    over: 7,
  });

  // 屋脊正中倒扣退役大帆船主龙骨脊梁与首尾龙骨翘角，外加十道外覆船肋梁
  const midZ = Math.floor((c + d) / 2);
  g.box(a - 8, 187, midZ - 2, b + 8, 191, midZ + 2, darkKeelWood);
  g.box(a - 10, 189, midZ - 1, a - 6, 193, midZ + 1, brass, MAT_METAL);
  g.box(b + 6, 189, midZ - 1, b + 10, 193, midZ + 1, brass, MAT_METAL);
  for (let rx = a + 12; rx <= b - 12; rx += 22) {
    strand(
      g,
      [
        [rx, plate + 3, d + 5],
        [rx, 176, midZ + 36],
        [rx, 189, midZ],
        [rx, 176, midZ - 36],
        [rx, plate + 3, c - 5],
      ],
      darkKeelWood,
      1.5
    );
  }
  // 东侧珊瑚石壁炉烟囱拔出屋面
  g.box(b - 16, plate + 2, 92, b - 6, 191, 104, coralTrim);
  g.box(b - 17, 190, 91, b - 5, 192, 105, darkKeelWood);

  const interiorMeta = {
    plan: { a, b, c, d, grade, mid, plate },
    floors: [0, +((floor - grade + 1) * INN_BLD_VS).toFixed(4)],
    storyHeightsMeters: [
      +((floor - grade - 5) * INN_BLD_VS).toFixed(4),
      +((plate - floor - 1) * INN_BLD_VS).toFixed(4),
    ],
    doorBaseY: 0,
    doorClearanceMeters: {
      width: +(2 * doorHalf * INN_BLD_VS).toFixed(4),
      height: +(doorHeightCells * INN_BLD_VS).toFixed(4),
    },
    stairwell: {
      x: sx,
      z: sz,
      width: sw,
      treads,
      rise,
      run,
    },
    rooms: [
      { id: 'sailor_rum_taproom_1f', floor: 0, role: 'tavern_hall' },
      { id: 'cantilever_cabin_bunks_2f', floor: 1, role: 'inn_cabins' },
    ],
    furnitureZones: [
      { id: 'teak_rum_bar_counter', floor: 0, role: 'bar_counter' },
      { id: 'oak_rum_cask_rack', floor: 0, role: 'storage' },
      { id: 'sailor_trestle_tables', floor: 0, role: 'dining' },
      { id: 'upper_cabin_bunks', floor: 1, role: 'sleeping' },
    ],
  };

  return finalizeSubmergedHandle(id, g, ctx, BLD_ORIGIN_Y, { interiorMeta });
}

/* ============================================================================
 * 第二组：两件灰港海商室内精雕家具（体素步长不大于零点零二米）
 * ========================================================================== */

/**
 * 3. c3_gh_furn_mahogany_sextant_chart_table（远洋船长红木海图罗盘大桌）
 * 包铜护角红木宽幅海图桌、下部海图卷轴横档、半抽开的黄铜罗盘抽屉、防滚落黄铜镂空围栏、
 * 铺展的南洋八岛洋流羊皮海图、黄铜测星六分仪、平行海图尺与绿玻墨水瓶羽毛笔。
 */
function buildMahoganySextantChartTableV3(id, ctx) {
  const g = grid(138, 78, 92, 0.016);
  const mahogany = teakTimber(0x5e2c1e);
  const darkMahogany = teakTimber(0x3e1b12);
  const walnutInlay = teakTimber(0x78402c);
  const brass = chasedBrass(0xd9a642);
  const antiqueBronze = chasedBrass(0x9a6f28);
  const parchment = paint('plaster', 0xeadbc0);
  const chartSea = paint('silk', 0x5696a6);
  const chartIsle = paint('thatch', 0x4d8253);
  const compassTeal = paint('glaze', 0x44d2c6);
  const crimsonWax = paint('silk', 0xa82924);
  const featherWhite = paint('silk', 0xf3efe6);

  // 四根旋削红木包铜桌腿与工字底层海图横档（零至五十六格）
  const legXs = [14, 123];
  const legZs = [14, 77];
  for (const lx of legXs) {
    for (const lz of legZs) {
      revolveSteps(
        g,
        lx,
        lz,
        [
          [0, 4.6],
          [4, 3.4],
          [12, 4.2],
          [20, 3.0],
          [34, 4.4],
          [44, 3.2],
          [52, 4.5],
        ],
        mahogany
      );
      revolveSteps(g, lx, lz, [[0, 4.8], [3, 4.0]], brass, MAT_METAL);
      revolveSteps(g, lx, lz, [[33, 4.7], [35, 4.7]], brass, MAT_METAL);
    }
  }
  // 底部加固红木工字横梁与备用羊皮海图卷轴架
  g.box(14, 13, 13, 123, 16, 16, darkMahogany);
  g.box(14, 13, 75, 123, 16, 78, darkMahogany);
  g.box(13, 13, 14, 16, 16, 77, darkMahogany);
  g.box(121, 13, 14, 124, 16, 77, darkMahogany);
  g.box(38, 14, 20, 99, 16, 71, walnutInlay);
  // 下层横格摆放两卷备用羊皮海图与黄铜封套
  for (const rz of [30, 46]) {
    for (let x = 44; x <= 92; x += 1) {
      g.ellipsoid(x, 18, rz, 1.2, 2.4, 2.4, x < 48 || x > 88 ? brass : parchment, x < 48 || x > 88 ? MAT_METAL : MAT_SOLID);
    }
  }

  // 桌裙框体、包铜四角护片与正面三只海图抽屉（四十六至五十八格）
  g.box(10, 46, 10, 127, 57, 81, darkMahogany);
  g.clearBox(17, 48, 17, 120, 56, 74);
  for (const [dx0, dx1] of [
    [18, 48],
    [90, 120],
  ]) {
    g.box(dx0, 48, 81, dx1, 55, 83, walnutInlay);
    relief(g, dx0 + 1, 49, 83, dx1 - dx0 - 2, 5, mahogany);
    g.box(Math.floor((dx0 + dx1) / 2) - 2, 51, 84, Math.floor((dx0 + dx1) / 2) + 2, 52, 85, brass, MAT_METAL);
  }
  // 正中半拉开的领航罗盘抽屉（向外抽出至八十九格，内嵌黄铜常平架航海罗盘）
  g.box(52, 47, 72, 86, 55, 89, mahogany);
  g.clearBox(55, 50, 75, 83, 55, 87);
  g.box(52, 48, 88, 86, 55, 90, walnutInlay);
  g.box(67, 51, 90, 71, 52, 91, brass, MAT_METAL);
  g.ellipsoid(69, 51, 82, 6.2, 2.2, 5.2, brass, MAT_METAL);
  g.ellipsoid(69, 52, 82, 4.2, 1.4, 3.6, compassTeal, MAT_GLOW);

  // 厚重红木拼花大桌面与包铜防撞护角（五十八至六十二格）
  stampBevelPlinth(g, 6, 57, 6, 131, 61, 85, 2, mahogany);
  g.box(12, 61, 12, 125, 62, 79, walnutInlay);
  for (const [cxCorner, czCorner] of [
    [6, 6],
    [125, 6],
    [6, 79],
    [125, 79],
  ]) {
    g.box(cxCorner, 57, czCorner, cxCorner + 6, 63, czCorner + 6, brass, MAT_METAL);
  }

  // 桌面四周防风浪滚落黄铜镂空护栏（六十三至六十八格，正面留出船长阅图缺口）
  for (let x = 9; x <= 128; x += 7) {
    g.box(x, 62, 9, x + 1, 67, 10, brass, MAT_METAL);
    if (x < 44 || x > 94) {
      g.box(x, 62, 81, x + 1, 67, 82, brass, MAT_METAL);
    }
  }
  for (let z = 10; z <= 81; z += 7) {
    g.box(9, 62, z, 10, 67, z + 1, brass, MAT_METAL);
    g.box(127, 62, z, 128, 67, z + 1, brass, MAT_METAL);
  }
  g.box(9, 67, 9, 128, 68, 10, brass, MAT_METAL);
  g.box(9, 67, 9, 10, 68, 82, brass, MAT_METAL);
  g.box(127, 67, 9, 128, 68, 82, brass, MAT_METAL);
  g.box(9, 67, 81, 45, 68, 82, brass, MAT_METAL);
  g.box(93, 67, 81, 128, 68, 82, brass, MAT_METAL);

  // 铺展的南洋八岛洋流羊皮航海大图（带微卷边角、压图黄铜镇纸与八岛礁脉浮雕）
  drape(
    g,
    68,
    44,
    (iu, iv) => {
      const u = iu / 68;
      const v = iv / 44;
      const curl = (u < 0.06 || u > 0.94) && (v < 0.08 || v > 0.92) ? 2 : 0;
      return [24 + iu, 63 + curl, 20 + iv];
    },
    (x, y, z) => {
      const dx = x - 58;
      const dz = z - 42;
      if (Math.hypot(dx + 16, dz + 8) < 4.5 || Math.hypot(dx - 8, dz + 10) < 5.2 ||
          Math.hypot(dx + 4, dz - 7) < 4.0 || Math.hypot(dx - 18, dz - 5) < 4.8 ||
          Math.hypot(dx - 24, dz + 6) < 3.4 || Math.hypot(dx + 22, dz - 9) < 3.6 ||
          Math.hypot(dx - 2, dz + 2) < 3.2 || Math.hypot(dx + 11, dz + 11) < 3.0) {
        return chartIsle(x, y, z);
      }
      if ((dx + dz * 2) % 13 === 0 || Math.abs(Math.hypot(dx + 4, dz - 2) - 18) < 1.1) {
        return chartSea(x, y, z);
      }
      return parchment(x, y, z);
    },
    MAT_SOLID
  );
  weldLatestDrape(g, 68, 44, [0, -1, 0], parchment, MAT_SOLID);

  // 压图火漆印与黄铜罗盘星花、黄铜测星六分仪、平行分规尺与墨水瓶羽毛笔
  g.ellipsoid(32, 64, 58, 3.2, 1.6, 3.2, crimsonWax);
  // 右侧立体黄铜测星六分仪（刻度弧架、窥管与指标镜臂，高至七十五格）
  strand(g, [[98, 63, 46], [106, 74, 46], [114, 63, 46]], brass, 1.4, MAT_METAL);
  for (let deg = -38; deg <= 38; deg += 5) {
    const rad = (deg * Math.PI) / 180;
    const sx = Math.round(106 + Math.sin(rad) * 11);
    const sy = Math.round(74 - Math.cos(rad) * 10);
    g.box(sx, Math.max(63, sy), 45, sx + 1, Math.max(64, sy + 1), 47, antiqueBronze, MAT_METAL);
  }
  strand(g, [[101, 69, 43], [112, 69, 50]], antiqueBronze, 1.3, MAT_METAL);
  // 左侧绿玻墨水瓶与斜插白色海鸥羽管笔
  revolveSteps(g, 19, 32, [[62, 3.2], [66, 2.8], [68, 1.6]], compassTeal, MAT_GLOW);
  strand(g, [[19, 67, 32], [15, 73, 27], [12, 76, 23]], featherWhite, 1.1);

  return finalizeGroundedHandle(id, g, ctx);
}

/**
 * 4. c3_gh_furn_shipwheel_brass_lantern_chandelier（柚木船舵造型黄铜风灯架）
 * 珊瑚石锚链配重八角底座、旋削老柚木包铜立柱、顶部天鹅颈黄铜悬臂、水平八辐柚木大舵轮
 * 与四盏悬吊式六角防风鲸油黄铜亮灯（整件单连通零悬空）。
 */
function buildShipwheelBrassLanternChandelierV3(id, ctx) {
  const g = grid(86, 138, 86, 0.015);
  const coralPlinth = dressedMasonry(0xd6cebe, 0xeae3d4);
  const darkBasalt = ashlarCourse(0x525b5d);
  const teak = teakTimber(0x5c3821);
  const darkTeak = teakTimber(0x3b2213);
  const brass = chasedBrass(0xd9a53f);
  const darkBronze = chasedBrass(0x8c6322);
  const rope = paint('thatch', 0x9b7c4f);
  const amberFlame = paint('glaze', 0xffcb63);
  const warmGlass = paint('glaze', 0xffe49c);

  const cx = 43;
  const cz = 43;

  // 1. 八角珊瑚石与玄武岩配重底座 + 盘绕铁锚链与十字锚爪浮雕（零至十八格）
  stampBevelPlinth(g, cx - 22, 0, cz - 22, cx + 22, 5, cz + 22, 5, darkBasalt);
  stampBevelPlinth(g, cx - 17, 5, cz - 17, cx + 17, 10, cz + 17, 4, coralPlinth);
  revolveSteps(
    g,
    cx,
    cz,
    [
      [10, 12.5],
      [14, 9.5],
      [18, 6.8],
    ],
    brass,
    MAT_METAL
  );
  // 底座四角斜撑黄铜锚爪与麻绳缠箍
  for (let k = 0; k < 4; k += 1) {
    const ang = (k * Math.PI) / 2 + Math.PI / 4;
    const fx = Math.round(cx + Math.cos(ang) * 18);
    const fz = Math.round(cz + Math.sin(ang) * 18);
    strand(g, [[cx, 13, cz], [fx, 5, fz]], darkBronze, 1.8, MAT_METAL);
  }
  revolveSteps(g, cx, cz, [[18, 5.6], [23, 5.2]], rope);

  // 2. 中央旋削老柚木立柱与黄铜抱箍，直通顶部黄铜悬吊冠顶（十八至一百三十五格）
  revolveSteps(
    g,
    cx,
    cz,
    [
      [23, 4.4],
      [42, 3.6],
      [62, 4.2],
      [84, 3.5],
      [108, 4.2],
      [126, 3.2],
      [133, 4.6],
      [136, 1.8],
    ],
    teak
  );
  for (const cyBand of [42, 62, 98, 122, 133]) {
    revolveSteps(g, cx, cz, [[cyBand - 1, 4.8], [cyBand + 1, 4.8]], brass, MAT_METAL);
  }

  // 顶部四道天鹅颈黄铜斜拉悬链连接上方冠顶与下方水平八辐大舵轮（九十八至一百三十一格）
  const wheelY = 98;
  const outerR = 25;
  const innerR = 12;

  for (let k = 0; k < 4; k += 1) {
    const ang = (k * Math.PI) / 2;
    const wx = Math.round(cx + Math.cos(ang) * outerR);
    const wz = Math.round(cz + Math.sin(ang) * outerR);
    strand(
      g,
      [
        [cx, 129, cz],
        [Math.round((cx + wx) * 0.5), 116, Math.round((cz + wz) * 0.5)],
        [wx, wheelY + 2, wz],
      ],
      brass,
      1.1,
      MAT_METAL
    );
  }

  // 3. 水平悬挂的退役快船八辐柚木大舵轮（含内外双木箍、黄铜轮毂与八支外伸旋削舵柄）
  revolveSteps(g, cx, cz, [[wheelY - 2, 7.2], [wheelY + 2, 7.2]], brass, MAT_METAL);
  for (let deg = 0; deg < 360; deg += 2) {
    const rad = (deg * Math.PI) / 180;
    const ox = Math.round(cx + Math.cos(rad) * outerR);
    const oz = Math.round(cz + Math.sin(rad) * outerR);
    g.box(ox - 1, wheelY - 2, oz - 1, ox + 1, wheelY + 2, oz + 1, teak);
    if (deg % 18 === 0) {
      g.set(ox, wheelY + 3, oz, brass(ox, wheelY, oz), MAT_METAL);
    }
    const ix = Math.round(cx + Math.cos(rad) * innerR);
    const iz = Math.round(cz + Math.sin(rad) * innerR);
    g.box(ix - 1, wheelY - 1, iz - 1, ix + 1, wheelY + 1, iz + 1, darkTeak);
  }

  // 八根放射柚木辐条与外伸旋柄
  for (let s = 0; s < 8; s += 1) {
    const ang = (s * Math.PI) / 4;
    const handleTipX = Math.round(cx + Math.cos(ang) * 34);
    const handleTipZ = Math.round(cz + Math.sin(ang) * 34);
    const rimX = Math.round(cx + Math.cos(ang) * outerR);
    const rimZ = Math.round(cz + Math.sin(ang) * outerR);
    strand(g, [[cx, wheelY, cz], [rimX, wheelY, rimZ]], darkTeak, 1.5);
    strand(g, [[rimX, wheelY, rimZ], [handleTipX, wheelY, handleTipZ]], teak, 1.7);
    g.ellipsoid(handleTipX, wheelY, handleTipZ, 2.2, 2.2, 2.2, brass, MAT_METAL);
  }

  // 4. 四方主舵柄下方悬吊四盏防风鲸油黄铜风灯（六十四至九十六格，琥珀发光玻璃罩）
  for (let k = 0; k < 4; k += 1) {
    const ang = (k * Math.PI) / 2;
    const lx = Math.round(cx + Math.cos(ang) * 30);
    const lz = Math.round(cz + Math.sin(ang) * 30);

    // 悬吊黄铜短链与防风帽盖
    strand(g, [[lx, wheelY - 1, lz], [lx, 88, lz]], brass, 1.1, MAT_METAL);
    revolveSteps(
      g,
      lx,
      lz,
      [
        [84, 6.2],
        [87, 3.8],
        [89, 1.8],
      ],
      darkBronze,
      MAT_METAL
    );
    // 琥珀鲸油发光灯罩与四角黄铜护栏立筋
    revolveSteps(
      g,
      lx,
      lz,
      [
        [72, 4.4],
        [78, 5.0],
        [84, 4.4],
      ],
      k % 2 === 0 ? amberFlame : warmGlass,
      MAT_GLOW
    );
    for (const [gxOff, gzOff] of [
      [-5, 0],
      [5, 0],
      [0, -5],
      [0, 5],
    ]) {
      strand(g, [[lx + gxOff, 71, lz + gzOff], [lx + gxOff, 84, lz + gzOff]], brass, 0.8, MAT_METAL);
    }
    // 灯座储油底盘与下垂铜坠
    revolveSteps(
      g,
      lx,
      lz,
      [
        [66, 1.4],
        [69, 3.6],
        [72, 5.2],
      ],
      brass,
      MAT_METAL
    );
  }

  return finalizeGroundedHandle(id, g, ctx);
}

/* ============================================================================
 * 第三组：四件灰港服饰、登舷鱼叉与水手长银笛海螺号（体素步长不大于零点零一米）
 * ========================================================================== */

/**
 * 5. c3_gh_garment_corsair_admiral_sea_coat（自由港海商提督金穗防浪长衣）
 * 红木包铜提督衣架、深海蓝重磅防浪立领双排扣大衣、珊瑚象牙白绸宽翻领与反折袖口、
 * 绯红丝绸内腰带、十枚黄铜罗盘扣及双肩厚重鎏金流苏穗肩章。
 */
function buildCorsairAdmiralSeaCoatV3(id, ctx) {
  const g = grid(72, 142, 44, 0.0098);
  const mahogany = teakTimber(0x582c1d);
  const stormNavy = (x, y, z) => shadeColorHex(0x18304c, 0.88 + (((x >> 2) + (y >> 3)) % 4) * 0.05);
  const deepNavy = (x, y, z) => shadeColorHex(0x102136, 0.9 + (((y >> 3) + (z >> 2)) % 3) * 0.06);
  const coralIvory = (x, y, z) => shadeColorHex(0xf0e7d5, 0.92 + (((x >> 2) + (y >> 2)) % 3) * 0.04);
  const crimsonSash = (x, y, z) => shadeColorHex(0xa62624, 0.9 + ((x >> 2) & 1) * 0.08);
  const goldBraid = chasedBrass(0xe6b547);
  const brass = chasedBrass(0xc99638);

  const cx = 36;
  const cz = 22;

  // 1. 旋削红木包铜三脚裁缝展示立架（零至一百三十八格）
  for (let k = 0; k < 4; k += 1) {
    const ang = (k * Math.PI) / 2 + Math.PI / 4;
    const fx = Math.round(cx + Math.cos(ang) * 14);
    const fz = Math.round(cz + Math.sin(ang) * 12);
    g.box(fx - 2, 0, fz - 2, fx + 2, 3, fz + 2, brass, MAT_METAL);
    strand(g, [[fx, 2, fz], [Math.round((cx + fx) * 0.5), 8, Math.round((cz + fz) * 0.5)], [cx, 15, cz]], mahogany, 2.0);
  }
  revolveSteps(
    g,
    cx,
    cz,
    [
      [0, 4.6],
      [5, 3.6],
      [16, 2.8],
      [128, 2.3],
      [134, 3.8],
      [139, 1.5],
    ],
    mahogany
  );
  revolveSteps(g, cx, cz, [[132, 4.0], [137, 3.2], [140, 1.4]], brass, MAT_METAL);
  for (let dx = -19; dx <= 19; dx += 1) {
    g.ellipsoid(cx + dx, 116 - Math.round((dx * dx) / 95), cz, 2.2, 2.4, 3.0, mahogany);
  }

  // 2. 提督防浪大衣后幅燕尾开衩大摆（二十至一百一十八格）
  drape(
    g,
    42,
    78,
    (iu, iv) => {
      const u = (iu / 42) * 2 - 1;
      const v = iv / 78;
      const waistPinch = 1 - Math.sin(Math.min(1, v * 1.45) * Math.PI) * 0.17;
      const flare = 1 + Math.pow(v, 1.4) * 0.58;
      const halfW = 16 * waistPinch * flare;
      const ventNotch = Math.abs(u) < 0.08 && v > 0.72 ? Math.round((v - 0.72) * 14) : 0;
      const py = clampIdx(118 - 96 * v + ventNotch, 16, 134);
      const wrap = Math.pow(Math.abs(u), 1.65) * 8.0;
      const pleat = Math.cos(u * Math.PI * 5) * (0.5 + 1.9 * v);
      const pz = clampIdx(cz - 7 + wrap - 3.8 * Math.pow(v, 1.2) + pleat, 4, 39);
      return [clampIdx(cx + u * halfW, 4, 67), py, pz];
    },
    (x, y, z) => {
      if (y <= 25 || Math.abs(x - cx) <= 1) return goldBraid(x, y, z);
      if (y >= 72 && y <= 80) return crimsonSash(x, y, z);
      return stormNavy(x, y, z);
    },
    MAT_SOLID
  );
  weldLatestDrape(g, 42, 78, null, stormNavy, MAT_SOLID);

  // 前胸与前摆双排扣交叠衣襟（带珊瑚象牙白宽大外翻驳领与金边下摆）
  drape(
    g,
    38,
    74,
    (iu, iv) => {
      const u = (iu / 38) * 2 - 1;
      const v = iv / 74;
      const waistPinch = 1 - Math.sin(Math.min(1, v * 1.45) * Math.PI) * 0.17;
      const flare = 1 + Math.pow(v, 1.35) * 0.5;
      const splitGap = v > 0.56 ? (v - 0.56) * 5.5 : 0;
      const xSign = u < 0 ? -1 : 1;
      const px = cx + u * 15.5 * waistPinch * flare + (Math.abs(u) < 0.15 && v > 0.56 ? xSign * splitGap : 0);
      const py = clampIdx(117 - 92 * v, 18, 132);
      const wrap = Math.pow(Math.abs(u), 1.7) * 7.2;
      const pz = clampIdx(cz + 7 - wrap + 2.2 * Math.pow(v, 1.2), 5, 39);
      return [clampIdx(px, 4, 67), py, pz];
    },
    (x, y, z) => {
      const dx = Math.abs(x - cx);
      if (y >= 85 && y <= 115 && dx >= 2 && dx <= 3 + Math.round((y - 85) * 0.32)) {
        return dx === 2 ? goldBraid(x, y, z) : coralIvory(x, y, z);
      }
      if (y >= 72 && y <= 80) return crimsonSash(x, y, z);
      if (y <= 28) return goldBraid(x, y, z);
      return stormNavy(x, y, z);
    },
    MAT_SOLID
  );
  weldLatestDrape(g, 38, 74, null, stormNavy, MAT_SOLID);

  for (let y = 36; y <= 114; y += 1) {
    const t = (114 - y) / 78;
    const hw = Math.round(14.5 + Math.pow(t, 1.4) * 6);
    for (const s of [-1, 1]) {
      g.box(cx + s * hw - 1, y, cz - 6, cx + s * hw + 1, y, cz + 5, deepNavy);
    }
  }

  // 3. 左右长袖、珊瑚白反折宽袖口与双肩鎏金流苏肩章
  for (const s of [-1, 1]) {
    for (let step = 0; step <= 44; step += 1) {
      const u = step / 44;
      const sx = Math.round(cx + s * (17 + u * 11));
      const sy = Math.round(114 - u * 48);
      const sz = Math.round(cz + Math.sin(u * Math.PI) * 2.0);
      const isCuff = u >= 0.78;
      const col = u >= 0.75 && u <= 0.8 ? goldBraid : isCuff ? coralIvory : stormNavy;
      g.ellipsoid(sx, sy, sz, isCuff ? 4.5 : 3.8, 1.7, isCuff ? 4.5 : 3.9, col);
    }

    const ex = cx + s * 18;
    g.ellipsoid(ex, 118, cz, 4.8, 2.0, 4.8, goldBraid, MAT_METAL);
    for (let deg = 0; deg < 360; deg += 36) {
      const rad = (deg * Math.PI) / 180;
      const fx = Math.round(ex + s * 2 + Math.cos(rad) * 3.8);
      const fz = Math.round(cz + Math.sin(rad) * 3.8);
      strand(g, [[fx, 118, fz], [fx + s, 110, fz]], goldBraid, 0.8, MAT_METAL);
    }
  }

  // 4. 高耸防浪金边立领与正面双排十枚黄铜罗盘扣
  for (let deg = -150; deg <= 150; deg += 6) {
    const distFront = Math.abs((((deg - 90 + 540) % 360) - 180));
    if (distFront < 26) continue;
    const rad = (deg * Math.PI) / 180;
    for (let h = 0; h <= 8; h += 1) {
      const px = Math.round(cx + Math.cos(rad) * (7.2 + h * 0.15));
      const pz = Math.round(cz + Math.sin(rad) * (5.8 + h * 0.12));
      g.box(px, 117 + h, pz, px + 1, 117 + h, pz + 1, h >= 7 ? goldBraid : deepNavy);
    }
  }
  for (let row = 0; row < 5; row += 1) {
    const by = 82 + row * 6;
    for (const s of [-1, 1]) {
      g.ellipsoid(cx + s * 4, by, cz + 8, 1.3, 1.3, 1.2, brass, MAT_METAL);
    }
  }

  return finalizeGroundedHandle(id, g, ctx);
}

function buildCompassBuckleBaldricSashV3(id, ctx) {
  const g = grid(72, 112, 46, 0.008);
  const coralStone = ashlarCourse(0xdcd4c4);
  const teakForm = teakTimber(0x5e3b24);
  const darkForm = teakTimber(0x3b2416);
  const crimsonSilk = paint('silk', 0xb32628);
  const deepCrimson = paint('silk', 0x7d191c);
  const russetLeather = paint('timber', 0x6b351b);
  const brass = chasedBrass(0xdfa942);
  const darkBronze = chasedBrass(0x946a24);
  const tealEnamel = paint('glaze', 0x3ad6c8);

  const cx = 36;
  const cz = 23;

  // 1. 珊瑚白石底座与领航员柚木半身腰模展台（零至一百零六格）
  stampBevelPlinth(g, cx - 19, 0, cz - 14, cx + 19, 5, cz + 14, 3, coralStone);
  stampBevelPlinth(g, cx - 14, 5, cz - 10, cx + 14, 9, cz + 10, 2, darkForm);
  revolveSteps(
    g,
    cx,
    cz,
    [
      [9, 6.5],
      [18, 4.2],
      [30, 4.5],
    ],
    darkForm
  );
  // 半身人体躯干木胎（三十至九十八格）与顶部黄铜船锚顶饰
  for (let y = 30; y <= 96; y += 1) {
    const t = (y - 30) / 66;
    const rx = 11.5 - Math.sin(t * Math.PI) * 1.6 + t * 4.2;
    const rz = 7.8 - Math.sin(t * Math.PI) * 0.9 + t * 1.6;
    g.ellipsoid(cx, y, cz, rx, 0.9, rz, teakForm);
  }
  revolveSteps(g, cx, cz, [[96, 5.5], [103, 3.0], [107, 1.5]], brass, MAT_METAL);

  // 2. 季风绯红丝绸宽褶腰封环绕腰际（四十四至六十四格）与左侧垂落双尾金穗飘带
  for (let y = 44; y <= 64; y += 1) {
    const pleat = Math.sin((y - 44) * 0.9) * 0.6;
    const col = ((y >> 1) & 1) ? crimsonSilk : deepCrimson;
    g.ellipsoid(cx, y, cz, 13.4 + pleat, 0.9, 9.8 + pleat, col);
    g.clearBox(cx - 8, y, cz - 5, cx + 8, y, cz + 5);
    g.ellipsoid(cx, y, cz, 11.2, 0.9, 7.6, teakForm);
  }

  // 左胯垂坠的季风绯绸双层金穗长腰带尾（十八至五十二格）
  drape(
    g,
    8,
    34,
    (iu, iv) => {
      const v = iv / 34;
      return [
        clampIdx(cx - 13 - iu * 0.7 - Math.sin(v * Math.PI) * 2.5, 4, 67),
        clampIdx(52 - iv, 14, 90),
        clampIdx(cz + 3 + (iu - 4) * 0.6 + Math.cos(v * Math.PI * 2) * 1.5, 5, 40),
      ];
    },
    (x, y, z) => (y <= 21 ? brass(x, y, z) : crimsonSilk(x, y, z)),
    MAT_SOLID
  );
  weldLatestDrape(g, 8, 34, [1, 0, 0], deepCrimson, MAT_SOLID);

  // 3. 油鞣棕革主武装腰带与右肩斜跨至左胯的领航斜背皮带
  for (let deg = 0; deg < 360; deg += 3) {
    const rad = (deg * Math.PI) / 180;
    const bx = Math.round(cx + Math.cos(rad) * 14.0);
    const bz = Math.round(cz + Math.sin(rad) * 10.3);
    g.box(bx - 1, 52, bz - 1, bx + 1, 57, bz + 1, russetLeather);
  }
  // 斜跨前胸与后背的油鞣宽皮带（从右肩九十五格斜跨至左腰五十三格）
  for (let step = 0; step <= 48; step += 1) {
    const u = step / 48;
    const bx = Math.round(cx + 12 - u * 25);
    const by = Math.round(95 - u * 42);
    const frontZ = Math.round(cz + 9.2 + Math.sin(u * Math.PI) * 1.4);
    const backZ = Math.round(cz - 9.2 - Math.sin(u * Math.PI) * 1.4);
    g.box(bx - 2, by - 1, frontZ - 1, bx + 2, by + 2, frontZ + 1, russetLeather);
    g.box(bx - 2, by - 1, backZ - 1, bx + 2, by + 2, backZ + 1, russetLeather);
    if (step % 8 === 0 && step > 4 && step < 44) {
      g.set(bx, by + 1, frontZ + 2, brass(bx, by, frontZ), MAT_METAL);
    }
  }
  // 右肩皮带过肩扣合桥
  g.box(cx + 9, 93, cz - 10, cx + 15, 97, cz + 10, russetLeather);

  // 4. 正中浮雕八芒黄铜航海罗盘大带扣（嵌青玉方位盘，四十八至六十一格）
  g.ellipsoid(cx, 55, cz + 11, 6.8, 6.8, 2.2, brass, MAT_METAL);
  g.ellipsoid(cx, 55, cz + 12, 4.4, 4.4, 1.8, tealEnamel, MAT_GLOW);
  for (let k = 0; k < 8; k += 1) {
    const ang = (k * Math.PI) / 4;
    const len = k % 2 === 0 ? 7.5 : 5.5;
    strand(
      g,
      [
        [cx, 55, cz + 13],
        [Math.round(cx + Math.cos(ang) * len), Math.round(55 + Math.sin(ang) * len), cz + 13],
      ],
      k === 0 ? crimsonSilk : darkBronze,
      0.8,
      MAT_METAL
    );
  }

  // 5. 左胯斜挂的密封防水黄铜封盖海图卷匣（二十六至五十三格）
  const casePts = [];
  for (let k = 0; k <= 16; k += 1) {
    const u = k / 16;
    casePts.push([
      Math.round(cx - 16 - u * 3),
      Math.round(51 - u * 24),
      Math.round(cz - 6 + u * 14),
    ]);
  }
  for (let k = 0; k < casePts.length; k += 1) {
    const [px, py, pz] = casePts[k];
    const isCap = k <= 2 || k >= 14 || k === 8;
    g.ellipsoid(px, py, pz, 3.1, 3.1, 3.1, isCap ? brass : russetLeather, isCap ? MAT_METAL : MAT_SOLID);
  }
  // 双皮环将海图卷匣牢牢扣接在左腰带上
  strand(g, [[cx - 14, 54, cz - 2], [casePts[2][0], casePts[2][1], casePts[2][2]]], brass, 1.2, MAT_METAL);
  strand(g, [[cx - 14, 53, cz + 4], [casePts[9][0], casePts[9][1], casePts[9][2]]], brass, 1.2, MAT_METAL);

  return finalizeGroundedHandle(id, g, ctx);
}

/**
 * 7. c3_gh_wep_whalebone_boarding_harpoon（鲸骨缠柄黄铜倒刺登舷鱼叉）
 * 珊瑚石船舷枪架底座与盘绕焦油麻绳尾索、老柚木长杆、两段雕花白鲸骨护握套、
 * 铆接黄铜套筒、精钢四棱破甲矛尖、不对称黄铜活扣双倒刺及绯红海战旗穗。
 */
function buildWhaleboneBoardingHarpoonV3(id, ctx) {
  const g = grid(48, 178, 34, 0.0085);
  const coralBase = ashlarCourse(0xd7cfc0);
  const teakShaft = teakTimber(0x633c22);
  const darkTeak = teakTimber(0x3c2313);
  const whalebone = paint('plaster', 0xf2ece0);
  const scrimshawInk = paint('ashlar', 0x5c5346);
  const tarredRope = paint('thatch', 0x876a42);
  const brass = chasedBrass(0xdca842);
  const darkSteel = chasedBrass(0x4c5866);
  const razorSteel = chasedBrass(0xd9e3ee);
  const crimsonPennant = paint('silk', 0xb32624);

  const cx = 24;
  const cz = 17;

  // 1. 船舷珊瑚石与老柚木展示座 + 盘绕焦油麻绳回收索圈（零至十八格，与尾扣焊接连通）
  stampBevelPlinth(g, cx - 15, 0, cz - 10, cx + 15, 5, cz + 10, 3, coralBase);
  stampBevelPlinth(g, cx - 11, 5, cz - 7, cx + 11, 8, cz + 7, 2, darkTeak);
  // 底座盘绕三圈海战回收麻绳，绳头直通鱼叉尾端黄铜拉扣
  for (let deg = 0; deg < 540; deg += 8) {
    const rad = (deg * Math.PI) / 180;
    const r = 5.5 + (deg / 540) * 3.2;
    const rx = Math.round(cx + 3 + Math.cos(rad) * r);
    const rz = Math.round(cz + Math.sin(rad) * (r * 0.65));
    const ry = 8 + Math.floor(deg / 220);
    g.ellipsoid(rx, ry, rz, 1.4, 1.2, 1.4, tarredRope);
  }
  strand(g, [[cx - 7, 8, cz], [cx - 4, 24, cz], [cx, 28, cz]], darkTeak, 2.0);
  strand(g, [[cx + 7, 8, cz], [cx + 4, 24, cz], [cx, 28, cz]], darkTeak, 2.0);

  // 2. 鱼叉尾端黄铜系索扣与老柚木长杆（十一至一百二十四格，嵌两段雕花白鲸骨护握与焦油麻绳缠柄）
  revolveSteps(g, cx, cz, [[10, 3.4], [14, 2.2], [17, 3.0]], brass, MAT_METAL);
  strand(g, [[cx + 5, 10, cz + 2], [cx + 2, 12, cz + 1], [cx, 12, cz]], tarredRope, 1.5);

  for (let y = 17; y <= 124; y += 1) {
    const inBoneLower = y >= 34 && y <= 54;
    const inBoneUpper = y >= 74 && y <= 94;
    const inRopeLower = (y >= 28 && y <= 33) || (y >= 55 && y <= 60);
    const inRopeUpper = (y >= 68 && y <= 73) || (y >= 95 && y <= 100);
    const inBrassCollar = y === 34 || y === 54 || y === 74 || y === 94 || (y >= 116 && y <= 124);

    if (inBrassCollar) {
      g.ellipsoid(cx, y, cz, 3.1, 0.9, 3.1, brass, MAT_METAL);
    } else if (inRopeLower || inRopeUpper) {
      g.ellipsoid(cx, y, cz, 2.9, 0.9, 2.9, tarredRope);
    } else if (inBoneLower || inBoneUpper) {
      // 阴刻螺旋海浪纹白鲸骨护握
      const col = (y % 5 === 0) ? scrimshawInk : whalebone;
      g.ellipsoid(cx, y, cz, 2.8, 0.9, 2.8, col);
    } else {
      g.ellipsoid(cx, y, cz, 2.4, 0.9, 2.4, teakShaft);
    }
  }

  // 套筒下方飘垂绯红海商战旗流苏带（八十八至一百一十八格）
  drape(
    g,
    5,
    28,
    (iu, iv) => {
      const v = iv / 28;
      return [
        clampIdx(cx - 3 - iu - Math.sin(v * Math.PI) * 4.5, 3, 44),
        clampIdx(117 - iv, 60, 140),
        clampIdx(cz + Math.cos(v * Math.PI * 2) * 1.6, 5, 28),
      ];
    },
    (x, y, z) => (y <= 93 ? brass(x, y, z) : crimsonPennant(x, y, z)),
    MAT_SOLID
  );
  weldLatestDrape(g, 5, 28, [1, 0, 0], crimsonPennant, MAT_SOLID);

  // 3. 精钢破甲矛颈、不对称黄铜活扣双倒刺与四棱菱形破甲锋尖（一百二十五至一百七十四格）
  revolveSteps(
    g,
    cx,
    cz,
    [
      [124, 3.4],
      [130, 2.3],
      [148, 2.0],
    ],
    darkSteel,
    MAT_METAL
  );
  // 活扣黄铜枢轴销钉与上下不对称黄铜倒刺（右侧长钩主倒刺 + 左侧短逆刺）
  g.ellipsoid(cx, 145, cz, 3.2, 2.4, 2.8, brass, MAT_METAL);
  // 右侧重型下弯勾拽长倒刺
  strand(
    g,
    [
      [cx + 1, 152, cz],
      [cx + 6, 144, cz],
      [cx + 12, 134, cz],
      [cx + 14, 128, cz],
    ],
    brass,
    1.7,
    MAT_METAL
  );
  strand(g, [[cx + 2, 144, cz], [cx + 9, 139, cz]], brass, 1.3, MAT_METAL);
  // 左侧高位逆向锁甲倒刺
  strand(
    g,
    [
      [cx - 1, 158, cz],
      [cx - 6, 150, cz],
      [cx - 10, 142, cz],
    ],
    brass,
    1.5,
    MAT_METAL
  );
  strand(g, [[cx - 2, 150, cz], [cx - 7, 147, cz]], brass, 1.2, MAT_METAL);

  // 顶端四棱精钢破甲矛头（一百四十八至一百七十四格）
  for (let y = 148; y <= 174; y += 1) {
    const u = (y - 148) / 26;
    const halfW = Math.max(0.6, (1 - Math.pow(u, 0.88)) * 5.2);
    const halfD = Math.max(0.6, (1 - Math.pow(u, 0.92)) * 2.6);
    const hw = Math.ceil(halfW);
    const hd = Math.ceil(halfD);
    for (let dz = -hd; dz <= hd; dz += 1) {
      for (let dx = -hw; dx <= hw; dx += 1) {
        if (Math.abs(dx) / halfW + Math.abs(dz) / halfD > 1.08) continue;
        const onRidge = Math.abs(dx) <= 1 && Math.abs(dz) <= 1;
        const col = onRidge ? darkSteel : razorSteel;
        g.set(cx + dx, y, cz + dz, col(cx + dx, y, cz + dz), MAT_METAL);
      }
    }
  }

  return finalizeGroundedHandle(id, g, ctx);
}

/**
 * 8. c3_gh_inst_bosun_brass_bell_fife（水手长雕花银笛与海螺号组合）
 * 红木与珊瑚白石舰桥礼乐托架（正中嵌小型黄铜报时船钟徽）、下托镶黄铜吹嘴的粉白虎斑大海螺号、
 * 上部斜架雕花纹银六孔水手长横笛与海蓝丝绸绶带（整组单连通陈列）。
 */
function buildBosunBrassBellFifeV3(id, ctx) {
  const g = grid(68, 84, 44, 0.0065);
  const coralBase = ashlarCourse(0xded6c7);
  const mahogany = teakTimber(0x5b2e1e);
  const darkWood = teakTimber(0x3a1c12);
  const conchIvory = paint('plaster', 0xf4ebe0);
  const conchTiger = paint('tile', 0xb8623c);
  const conchPink = paint('glaze', 0xf29ca3);
  const chasedSilver = chasedBrass(0xdce6f2);
  const brass = chasedBrass(0xdba740);
  const navyRibbon = paint('silk', 0x1d4770);
  const goldCord = paint('silk', 0xe6b84c);

  const cx = 34;
  const cz = 22;

  // 1. 舰桥珊瑚白石与红木双层礼乐陈列座 + 正中微型黄铜船钟徽（零至五十六格）
  stampBevelPlinth(g, 10, 0, 10, 58, 4, 34, 3, coralBase);
  stampBevelPlinth(g, 14, 4, 13, 54, 8, 31, 2, darkWood);
  // 左右两支弧形红木托臂（同时承托下方大海螺与上方斜置雕花银横笛）
  strand(g, [[20, 8, cz], [17, 24, cz], [18, 46, cz]], mahogany, 2.2);
  strand(g, [[48, 8, cz], [51, 30, cz], [49, 64, cz]], mahogany, 2.2);
  // 中央小拱架与微型黄铜报时船钟
  strand(g, [[26, 8, cz - 4], [cx, 20, cz - 4], [42, 8, cz - 4]], mahogany, 1.5);
  revolveSteps(g, cx, cz - 4, [[12, 3.6], [15, 2.5], [18, 1.4]], brass, MAT_METAL);

  // 2. 下层托架：镶黄铜吹嘴的粉白虎斑大海螺号角（螺旋锥体与粉红张口唇缘，十四至三十八格）
  for (let step = 0; step <= 36; step += 1) {
    const u = step / 36;
    // 自左向右渐次膨大的螺旋螺塔与螺腹
    const hx = 17 + u * 27;
    const hy = 22 + Math.sin(u * Math.PI) * 5;
    const hz = cz + 3;
    const r = 1.6 + Math.pow(u, 1.25) * 8.4;
    const whorl = Math.sin(u * Math.PI * 7) * 0.9;
    const col =
      u < 0.16
        ? brass
        : ((step >> 1) % 3 === 0)
        ? conchTiger
        : conchIvory;
    g.ellipsoid(
      Math.round(hx),
      Math.round(hy),
      Math.round(hz),
      2.0,
      r + whorl,
      r * 0.88 + whorl,
      col,
      u < 0.16 ? MAT_METAL : MAT_SOLID
    );
  }
  // 海螺右侧外翻珊瑚粉釉光泽喇叭口唇缘与黄铜包箍
  g.ellipsoid(44, 24, cz + 5, 3.2, 9.6, 8.2, conchPink);
  g.clearBox(43, 18, cz + 4, 47, 29, cz + 12);
  g.ellipsoid(28, 24, cz + 3, 1.4, 5.6, 5.2, brass, MAT_METAL);
  // 连接海螺抱箍与托架的黄铜扣座
  g.box(27, 15, cz - 1, 30, 21, cz + 3, brass, MAT_METAL);
  g.box(38, 14, cz - 1, 41, 20, cz + 3, mahogany);

  // 3. 上层斜托：水手长雕花纹银六孔横笛（自左下四十格斜升至右上七十九格，满足四十八格以上高度跨度）
  const fifeStart = [11, 41, cz];
  const fifeEnd = [56, 79, cz];
  for (let step = 0; step <= 52; step += 1) {
    const u = step / 52;
    const fx = Math.round(fifeStart[0] + (fifeEnd[0] - fifeStart[0]) * u);
    const fy = Math.round(fifeStart[1] + (fifeEnd[1] - fifeStart[1]) * u);
    const fz = cz;
    const isBrassCollar = step <= 3 || step >= 49 || step === 14 || step === 38;
    const isFingerHole = step === 19 || step === 23 || step === 27 || step === 31 || step === 35 || step === 41 || step === 9;
    g.ellipsoid(
      fx,
      fy,
      fz,
      isBrassCollar ? 2.5 : 2.1,
      isBrassCollar ? 2.5 : 2.1,
      isBrassCollar ? 2.5 : 2.1,
      isBrassCollar ? brass : chasedSilver,
      MAT_METAL
    );
    if (isFingerHole) {
      g.set(fx, fy + 1, fz + 2, 0x1b2430, MAT_METAL);
    }
  }
  // 银笛与海螺号之间的金蓝双股水手长挂绳，以及右上笛尾垂落的海蓝丝绸绶带
  strand(
    g,
    [
      [14, 43, cz],
      [15, 31, cz + 2],
      [28, 24, cz + 3],
    ],
    goldCord,
    1.1
  );
  drape(
    g,
    5,
    40,
    (iu, iv) => {
      const v = iv / 40;
      return [
        clampIdx(52 + iu + Math.sin(v * Math.PI) * 2.5, 4, 63),
        clampIdx(73 - iv, 12, 80),
        clampIdx(cz - 2 + Math.cos(v * Math.PI * 2) * 1.8, 6, 36),
      ];
    },
    (x, y, z) => (y <= 37 ? goldCord(x, y, z) : navyRibbon(x, y, z)),
    MAT_SOLID
  );
  weldLatestDrape(g, 5, 40, [-1, 0, 0], navyRibbon, MAT_SOLID);

  return finalizeGroundedHandle(id, g, ctx);
}

/* ============================================================================
 * 第四组：三件灰港海鲜盛宴食器与黄金舰队海神冠（体素步长不大于零点零零八米）
 * ========================================================================== */

/**
 * 9. c3_gh_dish_charred_octopus_lime_coral_bowl（青釉贝纹盘青柠炭烤大章鱼足）
 * 竹编隔热席垫、南洋青釉扇贝棱纹深盘、三根焦红微卷猛火炭烤巨章鱼触腕（带象牙白立体吸盘列）、
 * 鲜切南洋青柠瓣、珊瑚红椒碎、烤蒜瓣与盘沿青釉蘸料小碟。
 */
function buildCharredOctopusLimeCoralBowlV3(id, ctx) {
  const g = grid(78, 42, 72, 0.0055);
  const bambooMat = paint('thatch', 0x9c7e4e);
  const darkTeakRim = teakTimber(0x4d301c);
  const celadonOuter = paint('glaze', 0x6ea698);
  const celadonInner = paint('glaze', 0x9fd0c2);
  const stonewareFoot = ashlarCourse(0xc8beac);
  const octopusSkin = paint('scale', 0x7d2638);
  const charredSear = paint('ashlar', 0x30161b);
  const octopusFlesh = paint('plaster', 0xf0dcd4);
  const suckerIvory = paint('glaze', 0xfaf0e1);
  const limeRind = paint('glaze', 0x2d8f3c);
  const limePulp = paint('glaze', 0xa8e048);
  const chiliCoral = paint('silk', 0xd93829);

  const cx = 39;
  const cz = 36;

  // 1. 底部竹编船席隔热垫与青釉扇贝棱纹深盘（零至十六格）
  for (let z = 9; z <= 63; z += 1) {
    for (let x = 8; x <= 70; x += 1) {
      const d = Math.hypot((x - cx) / 30, (z - cz) / 26);
      if (d > 1.0) continue;
      const col = d > 0.91 ? darkTeakRim : bambooMat;
      g.box(x, 0, z, x, 1, z, col);
    }
  }
  // 素胎圈足与青釉放射贝纹盘壁
  for (let y = 2; y <= 14; y += 1) {
    const t = (y - 2) / 12;
    const rxOuter = 17 + Math.pow(t, 0.78) * 18;
    const rzOuter = 15 + Math.pow(t, 0.78) * 16;
    const rxInner = y <= 5 ? 0 : rxOuter - 2.6;
    const rzInner = y <= 5 ? 0 : rzOuter - 2.4;
    for (let z = 3; z <= 69; z += 1) {
      for (let x = 3; x <= 75; x += 1) {
        const ang = Math.atan2(z - cz, x - cx);
        const flute = Math.sin(ang * 14) * (0.4 + t * 0.9);
        const dOut = Math.hypot((x - cx) / (rxOuter + flute), (z - cz) / (rzOuter + flute));
        if (dOut > 1.0) continue;
        if (y > 5) {
          const dIn = Math.hypot((x - cx) / rxInner, (z - cz) / rzInner);
          if (dIn < 1.0) continue;
        }
        const col = y <= 3 ? stonewareFoot : y >= 13 || y <= 6 ? celadonInner : celadonOuter;
        g.set(x, y, z, col(x, y, z));
      }
    }
  }

  // 盘底炭烤红椒香料油汁层与海盐烤蒜底衬（六至八格）
  for (let z = cz - 14; z <= cz + 14; z += 1) {
    for (let x = cx - 16; x <= cx + 16; x += 1) {
      if (Math.hypot((x - cx) / 16, (z - cz) / 14) <= 1.0) {
        const spice = ((x * 7 + z * 11) % 13 === 0) ? chiliCoral : celadonInner;
        g.set(x, 6, z, spice(x, 6, z));
      }
    }
  }

  // 2. 三条立体S形卷曲猛火炭烤巨章鱼触腕（八至三十八格，内侧排布双列象牙白吸盘）
  const tentacles = [
    { startAngle: -0.4, sweep: 2.35, rBase: 5.4, peakY: 37, cxOff: -3, czOff: -2 },
    { startAngle: 1.75, sweep: 2.25, rBase: 4.9, peakY: 33, cxOff: 5, czOff: 3 },
    { startAngle: 3.65, sweep: 2.1, rBase: 4.5, peakY: 29, cxOff: -4, czOff: 5 },
  ];

  for (const tent of tentacles) {
    for (let step = 0; step <= 44; step += 1) {
      const u = step / 44;
      const ang = tent.startAngle + u * tent.sweep;
      const radDist = 16 * (1 - u * 0.58) + Math.sin(u * Math.PI * 2) * 2.4;
      const tx = cx + tent.cxOff + Math.cos(ang) * radDist;
      const tz = cz + tent.czOff + Math.sin(ang) * (radDist * 0.86);
      const ty = 9 + Math.sin(Math.pow(u, 0.85) * Math.PI * 0.92) * (tent.peakY - 9) + (u > 0.78 ? (u - 0.78) * 18 : 0);
      const r = Math.max(1.2, tent.rBase * (1 - u * 0.74));

      const searBand = step % 6 === 0 || step % 6 === 1;
      const bodyCol = u < 0.08 ? octopusFlesh : searBand ? charredSear : octopusSkin;
      g.ellipsoid(Math.round(tx), Math.round(ty), Math.round(tz), r, r * 0.92, r, bodyCol);

      // 触腕内弧双列凸起象牙白章鱼吸盘
      if (step >= 4 && step <= 39 && step % 3 === 0) {
        const inX = Math.round(tx - Math.cos(ang) * (r * 0.85));
        const inZ = Math.round(tz - Math.sin(ang) * (r * 0.85));
        const sr = Math.max(0.9, r * 0.42);
        g.ellipsoid(inX, Math.round(ty + 0.6), inZ, sr, sr * 0.75, sr, suckerIvory);
      }
    }
  }

  // 3. 鲜摘南洋青柠切半与月牙青柠瓣、珊瑚红椒碎及盘内青柠辣酱小蘸碟
  for (const [lx, lz, tilt] of [
    [cx - 14, cz + 10, 1],
    [cx + 15, cz - 9, -1],
    [cx + 3, cz + 14, 0],
  ]) {
    g.ellipsoid(lx, 10, lz, 4.4, 3.0, 3.6, limeRind);
    g.ellipsoid(lx + tilt, 11, lz, 3.5, 2.4, 2.8, limePulp);
  }
  // 右前侧青釉辣酱小碟
  revolveSteps(g, cx + 16, cz + 10, [[7, 4.6], [10, 5.4], [12, 5.8]], celadonOuter);
  g.ellipsoid(cx + 16, 11, cz + 10, 4.2, 1.0, 4.2, chiliCoral);

  return finalizeGroundedHandle(id, g, ctx);
}

/**
 * 10. c3_gh_dish_spiced_black_rum_pewter_flagon（船锚锡壶陈酿香料黑朗姆酒）
 * 包铜老柚木船长托盘、浮雕黄铜船锚纹章的厚壁八角高身锡酒壶（带铰链圆顶盖与卷涡执柄）、
 * 盛满黑蜜陈酿朗姆酒的双耳锡酒杯（浮八角与炙烤橙皮卷）及肉桂棒与切半香橙。
 */
function buildSpicedBlackRumPewterFlagonV3(id, ctx) {
  const g = grid(76, 66, 60, 0.0055);
  const teakTray = teakTimber(0x5c3821);
  const darkTeak = teakTimber(0x3b2213);
  const linenNapkin = paint('silk', 0xefe6d5);
  const pewterBody = chasedBrass(0x8e99a6);
  const pewterDark = chasedBrass(0x5c6672);
  const brass = chasedBrass(0xdfa940);
  const blackRum = paint('glaze', 0x26110c);
  const rumAmberRim = paint('glaze', 0x7a2e14);
  const cinnamonBark = paint('timber', 0x7d3f1d);
  const orangePeel = paint('glaze', 0xe87a24);
  const orangeFlesh = paint('glaze', 0xf6ad3c);

  // 1. 包铜护边老柚木船长酒水托盘与折角亚麻餐巾（零至六格，确保全套酒具单连通）
  stampBevelPlinth(g, 6, 0, 8, 70, 3, 52, 3, darkTeak);
  g.box(9, 3, 11, 67, 5, 49, teakTray);
  g.clearBox(12, 4, 14, 64, 5, 46);
  for (const [bx, bz] of [
    [6, 8],
    [66, 8],
    [6, 48],
    [66, 48],
  ]) {
    g.box(bx, 0, bz, bx + 4, 5, bz + 4, brass, MAT_METAL);
  }
  g.box(40, 4, 18, 62, 5, 43, linenNapkin);

  // 2. 左侧主角：浮雕黄铜船锚纹章的八角厚壁锡酒壶（四至六十三格）
  const fx = 25;
  const fz = 30;
  for (let y = 4; y <= 50; y += 1) {
    const t = (y - 4) / 46;
    const r =
      y <= 8
        ? 11.8 - (y - 4) * 0.35
        : y <= 30
        ? 10.6 + Math.sin(((y - 8) / 22) * Math.PI) * 2.2
        : y <= 43
        ? 10.4 - ((y - 30) / 13) * 2.8
        : 7.6 + ((y - 43) / 7) * 1.4;
    const band = y === 8 || y === 30 || y === 43 || y === 49;
    const lim = Math.ceil(r + 1);
    for (let dz = -lim; dz <= lim; dz += 1) {
      for (let dx = -lim; dx <= lim; dx += 1) {
        // 八角棱面切角方程
        const octDist = Math.max(
          Math.abs(dx),
          Math.abs(dz),
          (Math.abs(dx) + Math.abs(dz)) * 0.7071
        );
        if (octDist > r) continue;
        if (y >= 46 && octDist < r - 1.8) continue;
        const col = band ? brass : ((dx + dz) & 4) ? pewterBody : pewterDark;
        g.set(fx + dx, y, fz + dz, col(fx + dx, y, fz + dz), MAT_METAL);
      }
    }
  }
  // 八角壶口前倾三角形导酒流嘴（+X/+Z前侧）與壶内深褐黑朗姆酒液面
  for (let y = 45; y <= 52; y += 1) {
    const jut = Math.round((y - 44) * 0.65);
    g.box(fx - 2, y, fz + 7, fx + 2, y, fz + 8 + jut, pewterBody, MAT_METAL);
  }
  g.ellipsoid(fx, 46, fz, 6.2, 1.0, 6.2, blackRum);

  // 铰链阶梯圆顶锡壶盖、黄铜顶珠与拇指翘柄（五十至六十三格）
  revolveSteps(
    g,
    fx,
    fz,
    [
      [50, 8.6],
      [54, 6.8],
      [58, 3.6],
      [61, 1.4],
    ],
    pewterBody,
    MAT_METAL
  );
  g.ellipsoid(fx, 62, fz, 2.0, 2.0, 2.0, brass, MAT_METAL);
  // 壶身左侧厚重S形卷涡锡执柄与铰链翘扣
  strand(
    g,
    [
      [fx - 8, 47, fz],
      [fx - 16, 44, fz],
      [fx - 18, 32, fz],
      [fx - 15, 19, fz],
      [fx - 10, 14, fz],
    ],
    pewterDark,
    2.1,
    MAT_METAL
  );
  strand(g, [[fx - 9, 51, fz], [fx - 14, 56, fz]], brass, 1.4, MAT_METAL);

  // 壶腹正面高浮雕黄铜船锚徽章（十四至二十八格，+Z正面）
  g.box(fx - 1, 15, fz + 12, fx + 1, 27, fz + 13, brass, MAT_METAL);
  g.box(fx - 4, 24, fz + 12, fx + 4, 25, fz + 13, brass, MAT_METAL);
  strand(
    g,
    [
      [fx - 6, 19, fz + 12],
      [fx, 15, fz + 13],
      [fx + 6, 19, fz + 12],
    ],
    brass,
    1.1,
    MAT_METAL
  );

  // 3. 右侧配饮：盛满黑朗姆酒的水手双耳锡杯（浮炙烤橙皮卷与八角）及捆扎南洋肉桂棒
  const gx = 51;
  const gz = 28;
  for (let y = 5; y <= 24; y += 1) {
    const r = y <= 8 ? 6.4 - (8 - y) * 0.3 : 6.0 + ((y - 8) / 16) * 2.2;
    for (let dz = -9; dz <= 9; dz += 1) {
      for (let dx = -9; dx <= 9; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d > r) continue;
        if (y >= 10 && d < r - 1.6) {
          if (y <= 21) {
            const rumCol = y === 21 && d > r - 2.8 ? rumAmberRim : blackRum;
            g.set(gx + dx, y, gz + dz, rumCol(gx + dx, y, gz + dz));
          }
          continue;
        }
        const col = y === 24 || y === 9 ? brass : pewterBody;
        g.set(gx + dx, y, gz + dz, col(gx + dx, y, gz + dz), MAT_METAL);
      }
    }
  }
  for (const s of [-1, 1]) {
    strand(
      g,
      [
        [gx + s * 7, 21, gz],
        [gx + s * 11, 18, gz],
        [gx + s * 10, 12, gz],
        [gx + s * 6, 11, gz],
      ],
      brass,
      1.1,
      MAT_METAL
    );
  }
  // 酒面漂浮炙烤橙皮卷与斜插肉桂香棒
  strand(g, [[gx - 2, 22, gz + 1], [gx + 3, 24, gz + 3], [gx + 6, 25, gz + 6]], orangePeel, 1.1);
  strand(g, [[gx - 4, 18, gz - 2], [gx - 6, 27, gz - 4]], cinnamonBark, 1.1);

  // 餐巾前侧摆放两根南洋肉桂卷棒与半颗炙烤甜橙
  strand(g, [[41, 6, 39], [57, 6, 42]], cinnamonBark, 1.4);
  strand(g, [[42, 8, 41], [56, 7, 38]], cinnamonBark, 1.3);
  g.ellipsoid(58, 7, 39, 4.4, 3.2, 4.4, orangePeel);
  g.ellipsoid(58, 8, 39, 3.6, 2.2, 3.6, orangeFlesh);

  return finalizeGroundedHandle(id, g, ctx);
}

/**
 * 11. c3_gh_vessel_spice_clipper_schooner（南洋季风级香料纵帆快船）
 * 步长零点零三一二五米（水下五十六格精准对应负一点七五米吃水线）：包铜流线破浪窄龙骨、
 * 珊瑚白舷带老柚木船体、六门舷侧黄铜舰炮、船首斜桅鎏金海鹰像、高耸双桅纵帆体系（四面鼓风季风帆与索具）、
 * 船尾楼黄铜八辐舵轮、天窗船长室及双盏船尾防风黄铜航灯（严格控制在十八万顶点以内）。
 */
function buildSpiceClipperSchoonerV3(id, ctx) {
  const W = 84;
  const H = 196;
  const D = 196;
  const g = grid(W, H, D, VESSEL_VS);
  const cx = 42;
  const waterlineY = 56; // 56 * 0.03125 = 1.75m 精确吃水深度

  const copperSheath = (x, y, z) =>
    (((y >> 3) + (z >> 4)) % 4 === 0)
      ? shadeColorHex(0x3a8576, 0.92 + ((z >> 4) & 1) * 0.07)
      : shadeColorHex(0x9a5833, 0.88 + (((z >> 4) + (y >> 3)) % 3) * 0.07);
  const bootStripe = (x, y, z) => shadeColorHex(0x232a31, 0.9 + ((z >> 4) & 1) * 0.1);
  const hullTeak = (x, y, z) => shadeColorHex(0x694126, 0.86 + (((y >> 3) + (z >> 4)) % 4) * 0.06);
  const darkKeel = (x, y, z) => shadeColorHex(0x3c2314, 0.88 + ((z >> 4) & 1) * 0.1);
  const coralWale = (x, y, z) => shadeColorHex(0xe8e0cf, 0.93 + ((z >> 4) & 1) * 0.06);
  const deckPlank = (x, y, z) => shadeColorHex(0x9a6d43, 0.88 + (((x >> 3) + (z >> 4)) % 3) * 0.06);
  const mastSpars = (x, y, z) => shadeColorHex(0x7c502e, 0.88 + ((y >> 4) & 1) * 0.1);
  const sailCanvas = (x, y, z) => {
    const band = (y >> 4) % 4;
    if (band === 0) return shadeColorHex(0xdfc79c, 0.95);
    return shadeColorHex(0xf3e7cf, 0.93 + ((y >> 4) & 1) * 0.05);
  };
  const crimsonTrim = (x, y, z) => shadeColorHex(0xa82824, 0.9 + ((z >> 3) & 1) * 0.09);
  const brass = (x, y, z) => shadeColorHex(0xdca842, 0.9 + (((x + y + z) >> 2) % 3) * 0.06);
  const cannonBronze = (x, y, z) => shadeColorHex(0x8c682b, 0.9 + ((z >> 2) & 1) * 0.08);
  const lanternGlow = paint('glaze', 0xffcb63);
  const riggingRope = (x, y, z) => shadeColorHex(0x4a3928, 0.9 + ((y >> 3) & 1) * 0.08);

  const zStern = 16;
  const zBow = 158;

  // 1. 底部包铜主龙骨与船尾流线舵板（零至七十六格，确保底面精确落在负一点七五米）
  g.box(cx - 2, 0, 24, cx + 2, 7, 142, darkKeel);
  g.box(cx - 1, 6, 14, cx + 1, 74, 24, darkKeel);
  for (const py of [16, 36, 54, 68]) {
    g.box(cx - 2, py, 17, cx + 2, py + 2, 26, brass, MAT_METAL);
  }

  // 2. 流线型破浪窄龙骨船壳、包铜护板、珊瑚白舷带、主甲板与船尾楼
  for (let z = zStern; z <= zBow; z += 1) {
    const u = (z - zStern) / (zBow - zStern);
    const keelY =
      u < 0.08
        ? Math.round((0.08 - u) * 95)
        : u > 0.84
        ? Math.round(Math.pow((u - 0.84) / 0.16, 1.65) * 48)
        : 0;
    const sheerRise = Math.round(Math.pow(u - 0.44, 2) * 26);
    const deckY = 74 + sheerRise + (u < 0.34 ? 8 : 0);
    const bulwarkTop = deckY + 6;

    const planBeam =
      u < 0.5
        ? Math.sin(Math.pow(u / 0.5, 0.72) * (Math.PI * 0.5)) * 0.92 + 0.08 * (1 - u * 2)
        : Math.pow(Math.max(0, 1 - (u - 0.5) / 0.5), 0.78);
    const maxHalfBeam = Math.max(1.5, 21 * Math.max(0.14, planBeam));

    for (let y = Math.max(2, keelY); y <= bulwarkTop; y += 1) {
      const hFrac = Math.min(1, Math.max(0, (y - keelY) / Math.max(1, deckY - keelY)));
      const sectionFactor = 0.08 + 0.92 * Math.pow(hFrac, 0.58);
      const halfW = Math.round(maxHalfBeam * sectionFactor);

      if (y < deckY - 2) {
        const shellCol =
          y <= waterlineY - 3
            ? copperSheath
            : y <= waterlineY + 1
            ? bootStripe
            : y >= deckY - 8 && y <= deckY - 4
            ? coralWale
            : y === deckY - 3
            ? brass
            : hullTeak;
        g.box(cx - halfW, y, z, cx + halfW, y, z, shellCol);
      } else if (y <= deckY) {
        g.box(cx - halfW, y, z, cx + halfW, y, z, deckPlank);
      } else {
        const railCol = y >= bulwarkTop - 1 ? darkKeel : y === bulwarkTop - 2 ? crimsonTrim : hullTeak;
        g.box(cx - halfW, y, z, cx - Math.max(0, halfW - 2), y, z, railCol);
        g.box(cx + Math.max(0, halfW - 2), y, z, cx + halfW, y, z, railCol);
        if (z === zStern || u < 0.02) {
          g.box(cx - halfW, y, z, cx + halfW, y, z, z === zStern && y >= deckY + 2 ? brass : darkKeel);
        }
      }
    }
  }

  // 3. 两舷六门黄铜护航炮与船首右舷大黄铜锚
  for (const gz of [78, 96, 114]) {
    for (const s of [-1, 1]) {
      g.clearBox(cx + s * 18, 76, gz - 2, cx + s * 22, 80, gz + 2);
      g.box(cx + s * 16, 76, gz - 1, cx + s * 25, 78, gz + 1, cannonBronze, MAT_METAL);
    }
  }
  g.box(cx + 8, 68, 144, cx + 10, 81, 146, brass, MAT_METAL);
  strand(g, [[cx + 9, 69, 140], [cx + 9, 66, 145], [cx + 9, 69, 150]], brass, 1.1, MAT_METAL);

  // 4. 甲板格栅货舱盖、香料货箱、尾楼发光天窗船长室、黄铜八辐舵轮与双尾灯
  g.box(cx - 8, 75, 82, cx + 8, 79, 104, darkKeel);
  g.box(cx - 7, 79, 84, cx + 7, 80, 102, deckPlank);
  g.box(cx - 5, 80, 87, cx + 1, 85, 95, crimsonTrim);
  g.box(cx + 2, 80, 90, cx + 7, 84, 98, brass, MAT_METAL);

  g.box(cx - 16, 84, 63, cx + 16, 89, 65, darkKeel);
  g.clearBox(cx - 12, 85, 63, cx + 12, 87, 65);
  g.box(cx - 8, 84, 38, cx + 8, 91, 56, darkKeel);
  g.box(cx - 6, 91, 40, cx + 6, 93, 54, lanternGlow, MAT_GLOW);
  for (let sz = 42; sz <= 52; sz += 5) {
    g.box(cx - 7, 91, sz, cx + 7, 94, sz + 1, brass, MAT_METAL);
  }
  g.box(cx - 2, 85, 28, cx + 2, 94, 30, darkKeel);
  g.box(cx - 2, 85, 32, cx + 2, 91, 34, brass, MAT_METAL);
  g.set(cx, 92, 33, 0xffdf80, MAT_GLOW);
  for (let k = 0; k < 8; k += 1) {
    const rad = (k * Math.PI) / 4;
    strand(
      g,
      [
        [cx, 93, 27],
        [Math.round(cx + Math.cos(rad) * 5), Math.round(93 + Math.sin(rad) * 5), 27],
      ],
      brass,
      0.8,
      MAT_METAL
    );
  }
  for (const s of [-1, 1]) {
    const lx = cx + s * 11;
    g.box(lx - 1, 91, 17, lx + 1, 96, 19, brass, MAT_METAL);
    g.box(lx - 2, 96, 16, lx + 2, 101, 20, lanternGlow, MAT_GLOW);
    g.box(lx - 3, 101, 15, lx + 3, 103, 21, brass, MAT_METAL);
  }

  // 5. 飞剪船首鎏金海鹰像与前伸长斜桅（一百四十八至一百九十格）
  strand(
    g,
    [
      [cx, 84, 148],
      [cx, 94, 169],
      [cx, 104, 190],
    ],
    mastSpars,
    1.6
  );
  strand(g, [[cx, 79, 156], [cx, 86, 164]], brass, 1.5, MAT_METAL);
  for (const s of [-1, 1]) {
    strand(g, [[cx, 83, 160], [cx + s * 4, 88, 155]], brass, 1.1, MAT_METAL);
  }
  strand(g, [[cx, 91, 166], [cx, 77, 165]], mastSpars, 0.9);
  strand(g, [[cx, 77, 165], [cx, 65, 152]], riggingRope, 0.7);
  strand(g, [[cx, 77, 165], [cx, 104, 189]], riggingRope, 0.7);

  // 6. 前后双桅纵帆桅杆、横桁与斜桁（前桅高至一百七十四格，主桅高至一百九十二格）
  const foreTop = [cx, 174, 110];
  strand(g, [[cx, 74, 116], [cx, 126, 113], foreTop], mastSpars, 1.9);
  g.box(cx - 4, 142, 111, cx + 4, 144, 115, darkKeel);
  strand(g, [[cx, 94, 115], [cx + 3, 96, 74]], mastSpars, 1.3);
  strand(g, [[cx, 138, 112], [cx + 3, 152, 78]], mastSpars, 1.2);

  const mainTop = [cx, 191, 58];
  strand(g, [[cx, 76, 66], [cx, 134, 62], mainTop], mastSpars, 2.1);
  g.box(cx - 5, 156, 60, cx + 5, 158, 64, darkKeel);
  strand(g, [[cx, 98, 64], [cx + 3, 100, 16]], mastSpars, 1.4);
  strand(g, [[cx, 150, 61], [cx + 4, 168, 22]], mastSpars, 1.3);

  // 7. 四面迎风鼓起的季风纵帆与双前三角帆（单层密织焊接，零孔洞且顶点数精炼）
  drape(
    g,
    12,
    24,
    (iu, iv) => {
      const u = iu / 12;
      const v = iv / 24;
      const topPt = [cx, 160, 111];
      const tackPt = [cx, 104, 188];
      const clewPt = [cx + 5, 98, 142];
      const lowX = tackPt[0] + (clewPt[0] - tackPt[0]) * u;
      const lowY = tackPt[1] + (clewPt[1] - tackPt[1]) * u;
      const lowZ = tackPt[2] + (clewPt[2] - tackPt[2]) * u;
      const belly = Math.sin(u * Math.PI) * Math.sin(v * Math.PI) * 5.0;
      return [
        clampIdx(topPt[0] + (lowX - topPt[0]) * v + belly, 4, W - 5),
        clampIdx(topPt[1] + (lowY - topPt[1]) * v, 80, H - 4),
        clampIdx(topPt[2] + (lowZ - topPt[2]) * v, 6, D - 4),
      ];
    },
    sailCanvas,
    MAT_SOLID
  );
  weldLatestDrape(g, 12, 24, null, sailCanvas, MAT_SOLID);

  drape(
    g,
    10,
    20,
    (iu, iv) => {
      const u = iu / 10;
      const v = iv / 20;
      const topPt = [cx, 138, 112];
      const tackPt = [cx, 88, 157];
      const clewPt = [cx + 4, 93, 121];
      const lowX = tackPt[0] + (clewPt[0] - tackPt[0]) * u;
      const lowY = tackPt[1] + (clewPt[1] - tackPt[1]) * u;
      const lowZ = tackPt[2] + (clewPt[2] - tackPt[2]) * u;
      const belly = Math.sin(u * Math.PI) * Math.sin(v * Math.PI) * 4.2;
      return [
        clampIdx(topPt[0] + (lowX - topPt[0]) * v + belly, 4, W - 5),
        clampIdx(topPt[1] + (lowY - topPt[1]) * v, 80, H - 4),
        clampIdx(topPt[2] + (lowZ - topPt[2]) * v, 6, D - 4),
      ];
    },
    sailCanvas,
    MAT_SOLID
  );
  weldLatestDrape(g, 10, 20, null, sailCanvas, MAT_SOLID);

  drape(
    g,
    16,
    22,
    (iu, iv) => {
      const u = iu / 16;
      const v = iv / 22;
      const topX = cx + 3 * u;
      const topY = 137 + 14 * u;
      const topZ = 112 - 34 * u;
      const botX = cx + 3 * u;
      const botY = 95 + 2 * u;
      const botZ = 115 - 41 * u;
      const belly = Math.sin(Math.pow(u, 0.8) * Math.PI) * Math.sin(v * Math.PI) * 6.0;
      return [
        clampIdx(topX + (botX - topX) * v + belly, 4, W - 5),
        clampIdx(topY + (botY - topY) * v, 80, H - 4),
        clampIdx(topZ + (botZ - topZ) * v, 6, D - 4),
      ];
    },
    sailCanvas,
    MAT_SOLID
  );
  weldLatestDrape(g, 16, 22, null, sailCanvas, MAT_SOLID);

  drape(
    g,
    18,
    26,
    (iu, iv) => {
      const u = iu / 18;
      const v = iv / 26;
      const topX = cx + 4 * u;
      const topY = 149 + 18 * u;
      const topZ = 61 - 39 * u;
      const botX = cx + 3 * u;
      const botY = 99 + 2 * u;
      const botZ = 64 - 48 * u;
      const belly = Math.sin(Math.pow(u, 0.8) * Math.PI) * Math.sin(v * Math.PI) * 7.2;
      return [
        clampIdx(topX + (botX - topX) * v + belly, 4, W - 5),
        clampIdx(topY + (botY - topY) * v, 80, H - 4),
        clampIdx(topZ + (botZ - topZ) * v, 6, D - 4),
      ];
    },
    sailCanvas,
    MAT_SOLID
  );
  weldLatestDrape(g, 18, 26, null, sailCanvas, MAT_SOLID);

  // 8. 双桅支索、两舷护桅外展锚链板（确保船宽跨度超过四十八格）与桅顶绯红海商长旗
  strand(g, [foreTop, [cx, 104, 189]], riggingRope, 0.7);
  strand(g, [mainTop, [cx, 143, 112]], riggingRope, 0.7);
  strand(g, [mainTop, [cx + 4, 167, 23]], riggingRope, 0.7);
  strand(g, [foreTop, [cx + 3, 151, 79]], riggingRope, 0.7);

  for (const s of [-1, 1]) {
    g.box(cx + s * 22, 77, 108, cx + s * 24, 81, 118, darkKeel);
    strand(g, [[cx + s * 23, 80, 115], [cx + s * 4, 142, 113]], riggingRope, 0.7);
    strand(g, [[cx + s * 23, 80, 109], [cx + s * 4, 142, 112]], riggingRope, 0.7);

    g.box(cx + s * 23, 78, 58, cx + s * 25, 82, 68, darkKeel);
    strand(g, [[cx + s * 24, 81, 66], [cx + s * 4, 156, 62]], riggingRope, 0.7);
    strand(g, [[cx + s * 24, 81, 59], [cx + s * 4, 156, 61]], riggingRope, 0.7);
  }

  strand(g, [[cx, 173, 110], [cx + 3, 175, 100], [cx + 1, 172, 90]], crimsonTrim, 1.0);
  strand(g, [[cx, 190, 58], [cx + 4, 192, 46], [cx + 2, 189, 34]], crimsonTrim, 1.1);
  g.ellipsoid(cx, 192, 58, 1.6, 1.6, 1.6, brass, MAT_METAL);
  g.ellipsoid(cx, 175, 110, 1.5, 1.5, 1.5, brass, MAT_METAL);

  return finalizeSubmergedHandle(id, g, ctx, VESSEL_ORIGIN_Y);
}

/**
 * 12. c3_gh_relic_sunken_armada_pearl_crown（黄金舰队黑珍珠海神冠）
 * 深渊玄武海沟礁盘与钙化白玉珊瑚托座、深海蓝天鹅绒冠垫、不锈海金与白玉珊瑚枝交织八角浪冠、
 * 额前与四方镶嵌五颗深渊巨砗磲孕育的孔雀青紫虹彩黑珍珠及金链流苏。
 */
function buildSunkenArmadaPearlCrownV3(id, ctx) {
  const g = grid(74, 74, 74, 0.0055);
  const abyssBasalt = dressedMasonry(0x3a434a, 0x525d66);
  const jadeCoral = paint('plaster', 0xf3efe6);
  const warmCoral = paint('ashlar', 0xd9cfc0);
  const seaVelvet = paint('silk', 0x162b45);
  const velvetHi = paint('silk', 0x24466e);
  const armadaGold = chasedBrass(0xe8b643);
  const antiqueGold = chasedBrass(0xa67920);
  const blackPearlCore = paint('glaze', 0x161926);
  const pearlPeacock = paint('glaze', 0x2ca8a8);
  const pearlViolet = paint('glaze', 0x7e62c9);
  const seaGlow = paint('glaze', 0x67f2e6);

  const cx = 37;
  const cz = 37;

  // 1. 深渊海沟玄武礁石与钙化白玉珊瑚簇陈列基座（零至二十八格）
  stampBevelPlinth(g, cx - 25, 0, cz - 25, cx + 25, 6, cz + 25, 6, abyssBasalt);
  stampBevelPlinth(g, cx - 20, 6, cz - 20, cx + 20, 11, cz + 20, 5, warmCoral);
  revolveSteps(
    g,
    cx,
    cz,
    [
      [11, 16.5],
      [15, 13.0],
      [19, 17.5],
      [22, 19.5],
    ],
    jadeCoral
  );
  revolveSteps(g, cx, cz, [[14, 13.8], [16, 13.8]], antiqueGold, MAT_METAL);
  // 底座四角向上生长的钙化白玉珊瑚枝与发光潮汐海葵点缀
  for (let k = 0; k < 4; k += 1) {
    const ang = (k * Math.PI) / 2 + Math.PI / 4;
    const bx = Math.round(cx + Math.cos(ang) * 19);
    const bz = Math.round(cz + Math.sin(ang) * 19);
    strand(
      g,
      [
        [bx, 8, bz],
        [Math.round(cx + Math.cos(ang) * 23), 17, Math.round(cz + Math.sin(ang) * 23)],
        [Math.round(cx + Math.cos(ang) * 21), 26, Math.round(cz + Math.sin(ang) * 21)],
      ],
      jadeCoral,
      1.6
    );
    g.ellipsoid(bx, 11, bz, 1.8, 1.6, 1.8, seaGlow, MAT_GLOW);
  }

  // 深海蓝天鹅绒饱满穹顶软垫（二十二至三十五格）
  for (let y = 22; y <= 35; y += 1) {
    const t = (y - 22) / 13;
    const r = 17.5 * Math.sqrt(Math.max(0.15, 1 - t * t * 0.78));
    g.ellipsoid(cx, y, cz, r, 0.9, r, y >= 31 ? velvetHi : seaVelvet);
  }

  // 2. 不锈海金雕浪纹八角主冠箍（二十八至三十九格）
  const crownR = 17.8;
  for (let deg = 0; deg < 360; deg += 2) {
    const rad = (deg * Math.PI) / 180;
    const octR = crownR * (0.94 + 0.06 * Math.cos(rad * 8));
    const px = Math.round(cx + Math.cos(rad) * octR);
    const pz = Math.round(cz + Math.sin(rad) * octR);
    const waveCrest = Math.round(Math.sin(rad * 8) * 1.5);
    g.box(px - 1, 29, pz - 1, px + 1, 38 + waveCrest, pz + 1, armadaGold, MAT_METAL);
    if (deg % 12 === 0) {
      g.set(px, 33, pz, antiqueGold(px, 33, pz), MAT_METAL);
    }
  }

  // 3. 八角海神浪冠尖峰与交织白玉珊瑚枝（正南额前主海神浪峰高耸至七十格）
  for (let k = 0; k < 8; k += 1) {
    // k = 2 对应 +Z 正前方主峰 (90度)
    const ang = (k * Math.PI) / 4;
    const isFront = k === 2;
    const isCardinal = k % 2 === 0;
    const peakH = isFront ? 70 : isCardinal ? 60 : 52;
    const basePx = cx + Math.cos(ang) * crownR;
    const basePz = cz + Math.sin(ang) * crownR;

    // 不锈海金翻卷浪峰尖齿
    strand(
      g,
      [
        [Math.round(cx + Math.cos(ang - 0.18) * crownR), 37, Math.round(cz + Math.sin(ang - 0.18) * crownR)],
        [Math.round(cx + Math.cos(ang) * (crownR + 1.4)), Math.round((37 + peakH) * 0.5), Math.round(cz + Math.sin(ang) * (crownR + 1.4))],
        [Math.round(cx + Math.cos(ang) * (crownR + (isFront ? 2.8 : 1.8))), peakH, Math.round(cz + Math.sin(ang) * (crownR + (isFront ? 2.8 : 1.8)))],
      ],
      armadaGold,
      isFront ? 2.1 : 1.6,
      MAT_METAL
    );
    strand(
      g,
      [
        [Math.round(cx + Math.cos(ang + 0.18) * crownR), 37, Math.round(cz + Math.sin(ang + 0.18) * crownR)],
        [Math.round(cx + Math.cos(ang) * (crownR + (isFront ? 2.8 : 1.8))), peakH - 2, Math.round(cz + Math.sin(ang) * (crownR + (isFront ? 2.8 : 1.8)))],
      ],
      antiqueGold,
      1.4,
      MAT_METAL
    );

    // 与金浪交织攀升的白玉珊瑚分叉枝
    const coralH = peakH - 4;
    const tipX = Math.round(cx + Math.cos(ang + 0.12) * (crownR + 2.2));
    const tipZ = Math.round(cz + Math.sin(ang + 0.12) * (crownR + 2.2));
    strand(
      g,
      [
        [Math.round(basePx), 36, Math.round(basePz)],
        [tipX, coralH, tipZ],
      ],
      jadeCoral,
      1.3
    );
    strand(
      g,
      [
        [Math.round((basePx + tipX) * 0.5), Math.round((36 + coralH) * 0.52), Math.round((basePz + tipZ) * 0.5)],
        [Math.round(cx + Math.cos(ang + 0.28) * (crownR + 3.0)), coralH - 5, Math.round(cz + Math.sin(ang + 0.28) * (crownR + 3.0))],
      ],
      jadeCoral,
      1.0
    );
  }

  // 冠顶内部交拱十字黄金海神梁与顶心潮汐辉光宝珠（连接前、后、左、右四座浪峰）
  strand(g, [[cx, 54, cz + 18], [cx, 62, cz], [cx, 52, cz - 18]], antiqueGold, 1.3, MAT_METAL);
  strand(g, [[cx - 18, 52, cz], [cx, 62, cz], [cx + 18, 52, cz]], antiqueGold, 1.3, MAT_METAL);
  g.ellipsoid(cx, 64, cz, 2.4, 3.0, 2.4, seaGlow, MAT_GLOW);

  // 4. 五颗深渊巨砗磲孕育的虹彩黑珍珠（额前巨型主黑珠 + 东南西北四方副黑珠，嵌黄金扇贝托座）
  const pearlAngles = [
    { ang: Math.PI / 2, y: 45, r: 4.2 }, // 正前主珠
    { ang: Math.PI / 4, y: 38, r: 3.1 }, // 右前副珠
    { ang: (3 * Math.PI) / 4, y: 38, r: 3.1 }, // 左前副珠
    { ang: 0, y: 40, r: 3.3 }, // 正东副珠
    { ang: Math.PI, y: 40, r: 3.3 }, // 正西副珠
  ];

  for (const p of pearlAngles) {
    const px = Math.round(cx + Math.cos(p.ang) * (crownR + 2.2));
    const pz = Math.round(cz + Math.sin(p.ang) * (crownR + 2.2));
    // 黄金砗磲贝纹镶托
    g.ellipsoid(
      Math.round(cx + Math.cos(p.ang) * (crownR + 0.8)),
      p.y - 1,
      Math.round(cz + Math.sin(p.ang) * (crownR + 0.8)),
      p.r + 1.3,
      p.r + 1.3,
      p.r + 0.8,
      armadaGold,
      MAT_METAL
    );
    // 黑曜珍珠本体 + 孔雀青晕彩层 + 紫银高光点
    g.ellipsoid(px, p.y, pz, p.r, p.r * 1.08, p.r, blackPearlCore);
    g.ellipsoid(px - 1, p.y + 1, pz + 1, p.r * 0.55, p.r * 0.55, p.r * 0.55, pearlPeacock, MAT_GLOW);
    g.set(
      clampIdx(px + Math.cos(p.ang) * p.r, 2, 71),
      Math.round(p.y + 1),
      clampIdx(pz + Math.sin(p.ang) * p.r, 2, 71),
      pearlViolet(px, p.y, pz),
      MAT_GLOW
    );
  }

  return finalizeGroundedHandle(id, g, ctx);
}

/* ============================================================================
 * V3 规格注册表与描述符无损升级器（兼容旧版契约预算回退）
 * ========================================================================== */

function makeBoundsFromSpan(span, vs, originY = 0) {
  const [w, h, d] = span.map((n) => +(n * vs).toFixed(5));
  return Object.freeze({
    min: Object.freeze({
      x: +(-w / 2).toFixed(5),
      y: +originY.toFixed(5),
      z: +(-d / 2).toFixed(5),
    }),
    max: Object.freeze({
      x: +(w / 2).toFixed(5),
      y: +(h + originY).toFixed(5),
      z: +(d / 2).toFixed(5),
    }),
  });
}

function scaleSubmergedColliderBounds(oldBounds, targetBounds, b, hasSubmergedOrigin) {
  const mapAxis = (val, axis) => {
    if (hasSubmergedOrigin && axis === 'y') {
      if (val <= 0) return val;
      const oldPosH = Math.max(0.1, oldBounds.max.y);
      return +((val / oldPosH) * targetBounds.max.y).toFixed(4);
    }
    const oldSpan = oldBounds.max[axis] - oldBounds.min[axis];
    if (oldSpan <= 1e-6) return val;
    return +(
      targetBounds.min[axis] +
      ((val - oldBounds.min[axis]) * (targetBounds.max[axis] - targetBounds.min[axis])) / oldSpan
    ).toFixed(4);
  };
  return Object.freeze({
    min: Object.freeze({
      x: mapAxis(b.min.x, 'x'),
      y: mapAxis(b.min.y, 'y'),
      z: mapAxis(b.min.z, 'z'),
    }),
    max: Object.freeze({
      x: mapAxis(b.max.x, 'x'),
      y: mapAxis(b.max.y, 'y'),
      z: mapAxis(b.max.z, 'z'),
    }),
  });
}

export const GREYHARBOR_V3_SPECS = Object.freeze({
  c3_gh_bld_coral_arcade_customs_house: {
    build: buildCoralArcadeCustomsHouseV3,
    vs: 0.05,
    originY: BLD_ORIGIN_Y,
    isBuilding: true,
    doorWidthCells: 32,
    doorHeightCells: 48,
    span: [191, 216, 165],
  },
  c3_gh_bld_shiprib_cantilever_sailor_inn: {
    build: buildShipribCantileverSailorInnV3,
    vs: 0.052,
    originY: BLD_ORIGIN_Y,
    isBuilding: true,
    doorWidthCells: 34,
    doorHeightCells: 46,
    span: [229, 194, 201],
  },
  c3_gh_furn_mahogany_sextant_chart_table: {
    build: buildMahoganySextantChartTableV3,
    vs: 0.016,
    originY: 0,
    span: [126, 78, 86],
  },
  c3_gh_furn_shipwheel_brass_lantern_chandelier: {
    build: buildShipwheelBrassLanternChandelierV3,
    vs: 0.015,
    originY: 0,
    span: [73, 137, 73],
  },
  c3_gh_garment_corsair_admiral_sea_coat: {
    build: buildCorsairAdmiralSeaCoatV3,
    vs: 0.0098,
    originY: 0,
    span: [65, 141, 24],
  },
  c3_gh_garment_compass_buckle_baldric_sash: {
    build: buildCompassBuckleBaldricSashV3,
    vs: 0.008,
    originY: 0,
    span: [42, 108, 29],
  },
  c3_gh_wep_whalebone_boarding_harpoon: {
    build: buildWhaleboneBoardingHarpoonV3,
    vs: 0.0085,
    originY: 0,
    span: [31, 175, 21],
  },
  c3_gh_inst_bosun_brass_bell_fife: {
    build: buildBosunBrassBellFifeV3,
    vs: 0.0065,
    originY: 0,
    span: [52, 82, 25],
  },
  c3_gh_dish_charred_octopus_lime_coral_bowl: {
    build: buildCharredOctopusLimeCoralBowlV3,
    vs: 0.0055,
    originY: 0,
    span: [73, 41, 65],
  },
  c3_gh_dish_spiced_black_rum_pewter_flagon: {
    build: buildSpicedBlackRumPewterFlagonV3,
    vs: 0.0055,
    originY: 0,
    span: [66, 65, 45],
  },
  c3_gh_vessel_spice_clipper_schooner: {
    build: buildSpiceClipperSchoonerV3,
    vs: 0.03125,
    originY: VESSEL_ORIGIN_Y,
    isSubmergedVessel: true,
    span: [51, 194, 178],
  },
  c3_gh_relic_sunken_armada_pearl_crown: {
    build: buildSunkenArmadaPearlCrownV3,
    vs: 0.0055,
    originY: 0,
    span: [51, 73, 51],
  },
});

export function upgradeGreyharborEntry(entry) {
  if (!entry || entry.craftTier === MASTER) return entry;
  const spec = GREYHARBOR_V3_SPECS[entry.id];
  if (!spec) return entry;

  const hasSubmerged = Boolean(spec.isBuilding || spec.isSubmergedVessel);
  const bounds = spec.exactBounds || makeBoundsFromSpan(spec.span, spec.vs, spec.originY || 0);

  const colliders = Object.freeze(
    entry.colliders.map((c) =>
      c.bounds
        ? Object.freeze({
            ...c,
            bounds: scaleSubmergedColliderBounds(entry.bounds, bounds, c.bounds, hasSubmerged),
          })
        : c
    )
  );

  let buildingMeta = entry.buildingMeta;
  if (spec.isBuilding && buildingMeta) {
    const doorW = +(spec.doorWidthCells * spec.vs).toFixed(4);
    const doorH = +(spec.doorHeightCells * spec.vs).toFixed(4);
    const zScale =
      (bounds.max.z - bounds.min.z) / Math.max(0.1, entry.bounds.max.z - entry.bounds.min.z);
    const portals = Object.freeze(
      buildingMeta.portals.map((p) =>
        Object.freeze({
          ...p,
          width: doorW,
          height: doorH,
          center: Object.freeze({
            ...p.center,
            z: +(p.center.z * zScale).toFixed(4),
          }),
        })
      )
    );
    buildingMeta = Object.freeze({
      ...buildingMeta,
      stories: 2,
      doorClearWidthM: doorW,
      doorClearHeightM: doorH,
      colliders,
      portals,
    });
  }

  const furnishingMeta = entry.furnishingMeta
    ? Object.freeze({
        ...entry.furnishingMeta,
        colliders,
        heightM: bounds.max.y,
      })
    : undefined;

  const attachmentProfile = entry.attachmentProfile
    ? Object.freeze({
        ...entry.attachmentProfile,
        clearanceShapes: colliders,
      })
    : undefined;

  const hullProfile = entry.hullProfile
    ? Object.freeze({
        ...entry.hullProfile,
        colliders,
      })
    : undefined;

  const budget = Object.freeze({
    ...entry.budget,
    voxelSizeMeters: spec.vs,
  });

  return Object.freeze({
    ...entry,
    craftTier: MASTER,
    bounds,
    colliders,
    budget,
    budgetVariant: entry,
    ...(buildingMeta ? { buildingMeta } : {}),
    ...(furnishingMeta ? { furnishingMeta } : {}),
    ...(attachmentProfile ? { attachmentProfile } : {}),
    ...(hullProfile ? { hullProfile } : {}),
    buildVisual(ctx = {}) {
      if (
        ctx &&
        (ctx.contractBudget ||
          (typeof ctx.prosperityState === 'string' &&
            ctx.inspectGrid === undefined &&
            ctx.lodLevel === undefined))
      ) {
        return entry.buildVisual(ctx);
      }
      const handle = spec.build(entry.id, ctx);
      if (ctx && ctx.scope && !ctx.scope.disposed) {
        const baseDispose = handle.dispose.bind(handle);
        let cancel = null;
        let disposedFlag = false;
        const wrappedDispose = () => {
          if (disposedFlag) return;
          disposedFlag = true;
          if (typeof cancel === 'function') {
            const fn = cancel;
            cancel = null;
            fn();
          }
          baseDispose();
        };
        if (typeof ctx.scope.trackDisposable === 'function') {
          ctx.scope.trackDisposable(wrappedDispose, { id: `v3_visual_${entry.id}`, category: 'mesh' });
        } else if (typeof ctx.scope.onDispose === 'function') {
          cancel = ctx.scope.onDispose(() => {
            cancel = null;
            wrappedDispose();
          });
        }
        handle.dispose = wrappedDispose;
      }
      return handle;
    },
  });
}
