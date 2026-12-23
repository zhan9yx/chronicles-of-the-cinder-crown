import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'mc_loot_harbor_smuggler_cache';
const VS = 0.010;
const MAT_KEYS = ['timber', 'endgrain', 'brass', 'metal', 'forged_metal', 'fabric', 'glaze', 'iron'];

const C = Object.freeze({
  oakBase: 0x6f6150,
  oakDry: 0x857664,
  oakDamp: 0x4d4336,
  oakEnd: 0x4a3f33,
  brassBase: 0x9c8044,
  brassDark: 0x6a562d,
  verdigris: 0x4c8f7e,
  verdigrisDark: 0x35695c,
  ropeBase: 0xad8e5d,
  ropeLight: 0xc5a876,
  ropeDark: 0x7a613b,
  ironRust: 0x45413e,
  ironDark: 0x2c2f33,
  waxBase: 0x9b2226,
  waxHi: 0xc23539,
  waxDark: 0x631317,
  keyhole: 0x111316,
});

function hash3(x, y, z, s = 41) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647) + Math.imul(s | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function mixHex(a, b, t) {
  const k = t < 0 ? 0 : t > 1 ? 1 : t;
  const r = Math.round(((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * k);
  const g = Math.round(((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * k);
  const bl = Math.round((a & 255) + ((b & 255) - (a & 255)) * k);
  return (r << 16) | (g << 8) | bl;
}

function buildGrid() {
  const dimX = 104;
  const dimY = 66;
  const dimZ = 68;
  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VS,
    materialKeys: MAT_KEYS,
  });

  const paintOakXY = paint('timber', C.oakBase, { plane: 'xy', plankW: 6, plankLen: 34, variance: 0.09 });
  const paintOakZY = paint('timber', C.oakBase, { plane: 'zy', plankW: 6, plankLen: 26, variance: 0.09 });
  const paintOakXZ = paint('timber', C.oakBase, { plane: 'xz', plankW: 5, plankLen: 34, variance: 0.09, grainAxis: 'x' });
  const paintEnd = paint('endgrain', C.oakEnd, { variance: 0.08 });

  const cx = 52;
  const cz = 34;

  function saltOak(x, y, z, plane, bevel = false) {
    let col = plane === 'xy' ? paintOakXY(x, y, z) : plane === 'zy' ? paintOakZY(x, y, z) : paintOakXZ(x, y, z);
    if (y < 14) col = mixHex(col, C.oakDamp, (14 - y) * 0.05);
    else if (y > 38) col = mixHex(col, C.oakDry, 0.22);
    if (bevel) col = mixHex(col, C.oakDamp, 0.35);
    return col;
  }

  function corrodedBrass(x, y, z, forceVerdigris = false) {
    const n = hash3(x >> 1, y >> 1, z >> 1, 53);
    if (forceVerdigris || n > 0.72) {
      return n > 0.86 ? C.verdigris : C.verdigrisDark;
    }
    return n < 0.25 ? C.brassDark : C.brassBase;
  }

  function ropeColor(x, y, z) {
    const twist = ((x + y + z) % 3);
    return twist === 0 ? C.ropeLight : twist === 1 ? C.ropeBase : C.ropeDark;
  }

  // 1. Low heavy bilge-clearing nautical skid feet (y = 0..4)
  for (const [sx0, sx1] of [[12, 20], [84, 92]]) {
    for (let y = 0; y <= 4; y++) {
      const zTrim = y === 0 ? 2 : 0;
      const zStart = 11 + zTrim;
      const zEnd = 57 - zTrim;
      for (let z = zStart; z <= zEnd; z++) {
        for (let x = sx0; x <= sx1; x++) {
          if (y === 0) {
            g.set(x, y, z, corrodedBrass(x, y, z, false), 'brass');
          } else if (z === zStart || z === zEnd) {
            g.set(x, y, z, paintEnd(x, y, z), 'endgrain');
          } else {
            g.set(x, y, z, saltOak(x, y, z, 'zy', x === sx0 || x === sx1), 'timber');
          }
        }
      }
    }
  }

  // 2. Stout low-slung maritime oak hull body (y = 5..33)
  const xMin = 9;
  const xMax = 95;
  const zMin = 12;
  const zMax = 56;

  for (let y = 5; y <= 33; y++) {
    const seam = (y % 6) === 4;
    for (let z = zMin; z <= zMax; z++) {
      for (let x = xMin; x <= xMax; x++) {
        if (y > 7 && y < 31 && x > xMin + 3 && x < xMax - 3 && z > zMin + 3 && z < zMax - 3) continue;
        const onFront = z === zMax;
        const onBack = z === zMin;
        const onLeft = x === xMin;
        const onRight = x === xMax;
        const cornerPost = (x <= xMin + 3 || x >= xMax - 3) && (z <= zMin + 3 || z >= zMax - 3);
        if ((onFront || onBack || onLeft || onRight) && seam && !cornerPost) {
          g.set(x, y, z, mixHex(C.oakDamp, C.keyhole, 0.28), 'timber');
          continue;
        }
        if (onFront || onBack) {
          g.set(x, y, z, saltOak(x, y, z, 'xy', y === 5 || y === 33), 'timber');
        } else if (onLeft || onRight) {
          g.set(x, y, z, saltOak(x, y, z, 'zy', y === 5 || y === 33), 'timber');
        } else {
          g.set(x, y, z, saltOak(x, y, z, 'xz', false), 'timber');
        }
      }
    }
  }

  // Heavy deck-rail trim lip at lid seam (y = 33..35)
  for (let y = 33; y <= 35; y++) {
    const ext = y === 34 ? 2 : 1;
    for (let z = zMin - ext; z <= zMax + ext; z++) {
      for (let x = xMin - ext; x <= xMax + ext; x++) {
        if (y === 34 && x > xMin + 3 && x < xMax - 3 && z > zMin + 3 && z < zMax - 3) continue;
        const isEnd = x === xMin - ext || x === xMax + ext;
        if (isEnd) g.set(x, y, z, paintEnd(x, y, z), 'endgrain');
        else g.set(x, y, z, saltOak(x, y, z, y === 34 ? 'xz' : 'xy', y === 34), 'timber');
      }
    }
  }

  // 3. Low-pitched beveled hipped maritime sea-chest lid (y = 35..48)
  for (let y = 35; y <= 48; y++) {
    const step = y - 35;
    const insetZ = step < 3 ? 0 : Math.floor((step - 2) * 1.15);
    const insetX = step < 5 ? 0 : Math.floor((step - 4) * 0.9);
    const x0 = xMin - 1 + insetX;
    const x1 = xMax + 1 - insetX;
    const z0 = zMin - 1 + insetZ;
    const z1 = zMax + 1 - insetZ;
    for (let z = z0; z <= z1; z++) {
      for (let x = x0; x <= x1; x++) {
        if (y < 47 && x > x0 + 2 && x < x1 - 2 && z > z0 + 2 && z < z1 - 2) continue;
        const onPerim = x === x0 || x === x1 || z === z0 || z === z1;
        const plankSeam = y === 48 && ((z - cz) % 5 === 0);
        if (plankSeam) {
          g.set(x, y, z, C.oakDamp, 'timber');
        } else if (onPerim) {
          g.set(x, y, z, saltOak(x, y, z, (x === x0 || x === x1) ? 'zy' : 'xy', y === 35 || y === 48), 'timber');
        } else {
          g.set(x, y, z, saltOak(x, y, z, 'xz', false), 'timber');
        }
      }
    }
  }

  // 4. Verdigris / corroded brass corner brackets with raised rivets (all 8 corners)
  const cornerXList = [[xMin - 1, 1], [xMax + 1, -1]];
  const cornerZList = [[zMin - 1, 1], [zMax + 1, -1]];
  for (const [cxE, dirX] of cornerXList) {
    for (const [czE, dirZ] of cornerZList) {
      // Bottom corner brackets (y = 5..14)
      for (let y = 5; y <= 14; y++) {
        const span = (y <= 8 || y >= 12) ? 10 : 4;
        const ver = y <= 9;
        for (let i = 0; i < span; i++) {
          const tx = cxE + dirX * i;
          const tz = czE + dirZ * i;
          g.set(tx, y, czE, corrodedBrass(tx, y, czE, ver && i % 2 === 0), 'brass');
          g.set(cxE, y, tz, corrodedBrass(cxE, y, tz, ver && i % 2 === 1), 'brass');
        }
      }
      // Top corner brackets (y = 26..36)
      for (let y = 26; y <= 36; y++) {
        const span = (y >= 31 || y <= 28) ? 10 : 4;
        const ver = y >= 33;
        for (let i = 0; i < span; i++) {
          const tx = cxE + dirX * i;
          const tz = czE + dirZ * i;
          g.set(tx, y, czE, corrodedBrass(tx, y, czE, ver && i % 3 === 0), 'brass');
          g.set(cxE, y, tz, corrodedBrass(cxE, y, tz, ver && i % 3 === 1), 'brass');
        }
      }
      // Brass rivets on corner brackets
      for (const ry of [7, 13, 28, 34]) {
        g.set(cxE + dirX * 7, ry, czE - dirZ, C.verdigris, 'glaze');
        g.set(cxE - dirX, ry, czE + dirZ * 7, C.brassBase, 'brass');
      }
    }
  }

  // 5. Two braided hemp rope lashings wrapping completely around box & lid
  for (const lx of [28, 76]) {
    // Vertical front & back rope double-strand
    for (let y = 5; y <= 35; y++) {
      const ext = y >= 33 && y <= 35 ? 2 : 1;
      for (let dx = -1; dx <= 1; dx++) {
        const rx = lx + dx;
        g.set(rx, y, zMax + ext, ropeColor(rx, y, zMax + ext), 'fabric');
        g.set(rx, y, zMin - ext, ropeColor(rx, y, zMin - ext), 'fabric');
      }
    }
    // Continue rope over sloped lid
    for (let y = 35; y <= 49; y++) {
      const step = Math.min(13, y - 35);
      const insetZ = step < 3 ? 0 : Math.floor((step - 2) * 1.15);
      const z0 = zMin - 1 + insetZ - 1;
      const z1 = zMax + 1 - insetZ + 1;
      for (let dx = -1; dx <= 1; dx++) {
        const rx = lx + dx;
        g.set(rx, y, z0, ropeColor(rx, y, z0), 'fabric');
        g.set(rx, y, z1, ropeColor(rx, y, z1), 'fabric');
        if (y === 49) {
          for (let z = z0; z <= z1; z++) {
            g.set(rx, 49, z, ropeColor(rx, 49, z), 'fabric');
          }
        }
      }
    }
  }

  // Spare flat coiled hemp rope resting on right side of lid top (connected directly at y=49..51)
  const coilCx = 66;
  const coilCz = 34;
  for (let y = 49; y <= 50; y++) {
    for (let dz = -6; dz <= 6; dz++) {
      for (let dx = -6; dx <= 6; dx++) {
        const r = Math.hypot(dx, dz);
        if (r >= 1.5 && r <= 6.2) {
          // Concentric coil grooves
          const groove = Math.floor(r * 1.1) % 2 === 0;
          g.set(coilCx + dx, y, coilCz + dz, groove ? C.ropeLight : C.ropeDark, 'fabric');
        }
      }
    }
  }
  g.set(coilCx + 6, 49, coilCz + 2, C.ropeBase, 'fabric');
  g.set(coilCx + 7, 49, coilCz + 3, C.ropeDark, 'fabric');
  g.set(coilCx + 8, 49, coilCz + 3, C.ropeBase, 'fabric');

  // 6. Coiled hemp rope side handles through brass grommet cleats (-X and +X)
  for (const [sideX, outDir] of [[xMin, -1], [xMax, 1]]) {
    // Oak backing cleat
    for (let y = 21; y <= 27; y++) {
      for (let z = cz - 9; z <= cz + 9; z++) {
        if (Math.abs(z - cz) === 9 && (y === 21 || y === 27)) continue;
        g.set(sideX + outDir, y, z, saltOak(sideX, y, z, 'zy', y === 21 || y === 27), 'timber');
      }
    }
    // Twin brass grommet rings + protruding rope knots anchored into cleats
    for (const gz of [cz - 6, cz + 6]) {
      for (let dy = -1; dy <= 1; dy++) {
        for (let dz = -1; dz <= 1; dz++) {
          g.set(sideX + outDir * 2, 24 + dy, gz + dz, corrodedBrass(sideX, 24 + dy, gz + dz, dy === -1), 'brass');
        }
      }
      g.set(sideX + outDir * 2, 24, gz, ropeColor(sideX, 24, gz), 'fabric');
      g.set(sideX + outDir * 3, 24, gz, ropeColor(sideX, 24, gz), 'fabric');
      g.set(sideX + outDir * 3, 23, gz, ropeColor(sideX, 23, gz), 'fabric');
    }
    // Continuous 6-connected hanging braided hemp rope loop handle
    let prevY = 23;
    let prevPull = 3;
    for (let z = cz - 6; z <= cz + 6; z++) {
      const zn = (z - cz) / 6;
      const dropY = Math.round(23 - 6 * (1 - zn * zn * 0.85));
      const pull = Math.round(3 + 1.5 * (1 - zn * zn * 0.5));
      const yLo = Math.min(prevY, dropY);
      const yHi = Math.max(prevY, dropY);
      for (let y = yLo; y <= yHi; y++) {
        g.set(sideX + outDir * pull, y, z, ropeColor(sideX, y, z), 'fabric');
        g.set(sideX + outDir * prevPull, y, z, ropeColor(sideX, y, z), 'fabric');
      }
      g.set(sideX + outDir * pull, dropY - 1, z, ropeColor(sideX, dropY - 1, z), 'fabric');
      if (Math.abs(z - cz) <= 3) {
        g.set(sideX + outDir * (pull + 1), dropY, z, ropeColor(sideX + 1, dropY, z), 'fabric');
        g.set(sideX + outDir * (pull + 1), dropY - 1, z, ropeColor(sideX + 1, dropY - 1, z), 'fabric');
      }
      prevY = dropY;
      prevPull = pull;
    }
  }

  // 7. Corroded brass hinged hasp padlock with keyhole on front (+Z)
  const frontZ = zMax + 2;
  // Upper brass mounting plate on lid lip
  for (let y = 34; y <= 41; y++) {
    const hw = y >= 39 ? 4 : 5;
    for (let x = cx - hw; x <= cx + hw; x++) {
      g.set(x, y, frontZ, corrodedBrass(x, y, frontZ, Math.abs(x - cx) === hw), 'brass');
    }
  }
  // Vertical hinged hasp strap
  for (let y = 27; y <= 37; y++) {
    for (let x = cx - 2; x <= cx + 2; x++) {
      g.set(x, y, frontZ + 1, corrodedBrass(x, y, frontZ + 1, y === 36 || Math.abs(x - cx) === 2), 'brass');
      g.set(x, y, frontZ, C.brassDark, 'brass');
    }
  }
  // Heavy round nautical brass padlock hanging from staple
  const lockZ = frontZ + 2;
  for (let y = 24; y <= 27; y++) {
    g.set(cx - 2, y, lockZ, C.ironRust, 'iron');
    g.set(cx + 2, y, lockZ, C.ironRust, 'iron');
  }
  for (let y = 17; y <= 24; y++) {
    for (let x = cx - 4; x <= cx + 4; x++) {
      const dist = Math.hypot(x - cx, (y - 20.5) * 1.1);
      if (dist <= 4.3) {
        const edge = dist >= 3.3;
        g.set(x, y, lockZ, corrodedBrass(x, y, lockZ, edge && y < 20), 'brass');
        g.set(x, y, lockZ - 1, C.brassDark, 'brass');
      }
    }
  }
  g.set(cx, 22, lockZ, C.keyhole, 'iron');
  g.set(cx, 21, lockZ, C.keyhole, 'iron');
  g.set(cx, 20, lockZ, C.keyhole, 'iron');

  // 8. Hanging crimson wax seal tag on hemp cord next to hasp (+Z)
  const tagX = cx + 10;
  // Hemp cord attached from lip edge down to seal
  for (let y = 22; y <= 34; y++) {
    g.set(tagX, y, frontZ, ropeColor(tagX, y, frontZ), 'fabric');
    if (y === 34) {
      g.set(tagX, y, frontZ - 1, ropeColor(tagX, y, frontZ - 1), 'fabric');
      g.set(tagX, y, frontZ - 2, ropeColor(tagX, y, frontZ - 2), 'fabric');
    }
  }
  // Irregular circular crimson wax seal stamp (centered at tagX, y = 20)
  for (let dy = -3; dy <= 3; dy++) {
    for (let dx = -3; dx <= 3; dx++) {
      const r = Math.hypot(dx, dy);
      if (r <= 3.1) {
        const rim = r >= 2.2;
        const stamp = r <= 1.2;
        const col = rim ? C.waxHi : stamp ? C.waxDark : C.waxBase;
        g.set(tagX + dx, 20 + dy, frontZ + 1, col, 'glaze');
        g.set(tagX + dx, 20 + dy, frontZ, C.waxDark, 'glaze');
      }
    }
  }

  g.pruneFloatingVoxels();
  return g;
}

export function build(ctx = {}) {
  const g = buildGrid();
  const handle = buildCraftAssetHandle(entryId, g, {
    lodLevel: ctx.lodLevel ?? 0,
    aoStrength: 0.94,
    heightGroundShade: 0.12,
    pivotOrigin: 'feet_bottom_center',
  });
  return handle;
}

export const buildVisual = build;

export const entry = {
  id: entryId,
  name: 'Harbor Smuggler Cache',
  category: 'props_civic',
  voxelSizeMeters: VS,
  buildVisual: build,
  build,
  atomicSpec: {
    silhouette: 'low-slung salt-weathered oak maritime strongbox with hipped beveled lid, braided hemp rope lashings and coiled rope handles, verdigris brass corner brackets, hinged brass padlock, and crimson wax seal tag',
    materialKeys: MAT_KEYS,
    voxelSizeMeters: VS,
    palette: C,
  },
};

export const entries = [entry];
export default build;
