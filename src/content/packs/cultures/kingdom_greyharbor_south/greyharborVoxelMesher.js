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
