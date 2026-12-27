/**
 * @file src/content/packs/buildings_civic/regional_guild_and_enclaves/reg_enc_rivervale_millpond_waterhouse.js
 * Cozy Rivervale Millpond Waterhouse (`alluvial` / `windward_meadows`).
 *
 * Sculpted at VS = 0.05m (20 voxels per meter, ~7.4m x 5.8m x 5.4m tall):
 * mossy arched dry stone millrace culvert base (ZERO static water baked inside!),
 * warm cream half-timbered plaster walls with jettied upper floor and oak braces,
 * round hobbit-style framed gable window with sunlit sunburst mullions and blooming
 * flower box, steep russet terracotta roof with cozy stone chimney and hoist gable,
 * wooden undershot waterwheel cleanly bolted on a supported side axle, and stacked
 * burlap flour sacks on a planked timber landing.
 *
 * Strict contract: zero Three imports, explicit semantic materials only, zero static water,
 * zero spaced middots, zero Unicode emoji.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  lerpColorHex,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'reg_enc_rivervale_millpond_waterhouse';
export const VOXEL_SIZE_METERS = 0.05;
export const BIOME_ID = 'windward_meadows';
export const ATLAS_BELT_ID = 'alluvial';

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'plaster',
  'timber',
  'endgrain',
  'tile',
  'iron',
  'brass',
  'fabric',
  'foliage',
  'soil',
  'emissive_rune',
]);

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function hash3(x, y, z, seed = 61) {
  let h = (
    Math.imul(x | 0, 374761393) ^
    Math.imul(y | 0, 668265263) ^
    Math.imul(z | 0, 2147483647) ^
    Math.imul(seed | 0, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function drawLine6(g, x0, y0, z0, x1, y1, z1, colorOrFn, matKey, radius = 0) {
  let ix = Math.round(x0);
  let iy = Math.round(y0);
  let iz = Math.round(z0);
  const tx = Math.round(x1);
  const ty = Math.round(y1);
  const tz = Math.round(z1);

  const stamp = (px, py, pz) => {
    if (radius <= 0) {
      const col = typeof colorOrFn === 'function' ? colorOrFn(px, py, pz) : colorOrFn;
      g.set(px, py, pz, col, matKey);
      return;
    }
    const r = Math.ceil(radius);
    const r2 = radius * radius + 0.35;
    for (let dy = -r; dy <= r; dy += 1) {
      for (let dz = -r; dz <= r; dz += 1) {
        for (let dx = -r; dx <= r; dx += 1) {
          if (dx * dx + dy * dy + dz * dz > r2) continue;
          const col = typeof colorOrFn === 'function' ? colorOrFn(px + dx, py + dy, pz + dz) : colorOrFn;
          g.set(px + dx, py + dy, pz + dz, col, matKey);
        }
      }
    }
  };

  stamp(ix, iy, iz);
  let safety = 512;
  while ((ix !== tx || iy !== ty || iz !== tz) && safety > 0) {
    safety -= 1;
    const dx = tx - ix;
    const dy = ty - iy;
    const dz = tz - iz;
    const adx = Math.abs(dx);
    const ady = Math.abs(dy);
    const adz = Math.abs(dz);
    if (ady >= adx && ady >= adz) iy += Math.sign(dy);
    else if (adx >= adz) ix += Math.sign(dx);
    else iz += Math.sign(dz);
    stamp(ix, iy, iz);
  }
}

function drawFlourSack(g, cx, yBase, cz, height, maxR, burlapFn, tieHex) {
  for (let dy = 0; dy <= height; dy += 1) {
    const t = dy / Math.max(1, height);
    // Plump sagging base tapering to pinched tied neck and ruffled collar top
    const r = t < 0.72
      ? maxR * (0.86 + Math.sin((t / 0.72) * Math.PI) * 0.24 - t * 0.25)
      : t < 0.84
        ? maxR * 0.36
        : maxR * (0.36 + (t - 0.84) * 1.4);
    const ir = Math.ceil(r + 0.5);
    const isTie = Math.abs(t - 0.78) < 0.08;
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        if (Math.hypot(dx * 0.94, dz * 1.06) <= r + 0.1) {
          g.set(
            cx + dx,
            yBase + dy,
            cz + dz,
            isTie ? tieHex : burlapFn(cx + dx, yBase + dy, cz + dz),
            'fabric'
          );
        }
      }
    }
  }
}

function drawBarrel(g, cx, yBase, cz, h, maxR, oakFn, ironFn, endgrainFn) {
  for (let dy = 0; dy <= h; dy += 1) {
    const t = dy / Math.max(1, h);
    const r = maxR * (0.82 + Math.sin(t * Math.PI) * 0.18);
    const isHoop = dy === 2 || dy === h - 2 || dy === Math.round(h * 0.5);
    const ir = Math.ceil(r + 0.5);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d <= r + 0.1) {
          const isRim = d >= r - 0.85;
          if (isHoop && isRim) g.set(cx + dx, yBase + dy, cz + dz, ironFn(cx + dx, yBase + dy, cz + dz), 'iron');
          else if (dy === h && !isRim) g.set(cx + dx, yBase + dy - 1, cz + dz, endgrainFn(cx + dx, yBase + dy, cz + dz), 'endgrain');
          else g.set(cx + dx, yBase + dy, cz + dz, oakFn(cx + dx, yBase + dy, cz + dz), 'timber');
        }
      }
    }
  }
}

function drawRectangularWindow(g, wx, wy, wz, hw, hh, axis, dir, oakFn, plasterFn, glowFn) {
  const setL = (u, v, d, col, mat) => {
    if (axis === 'z') g.set(wx + u, wy + v, wz + dir * d, col, mat);
    else g.set(wx + dir * d, wy + v, wz + u, col, mat);
  };
  const clearL = (u0, v0, d0, u1, v1, d1) => {
    if (axis === 'z') g.clearBox(wx + u0, wy + v0, wz + dir * d0, wx + u1, wy + v1, wz + dir * d1);
    else g.clearBox(wx + dir * d0, wy + v0, wz + u0, wx + dir * d1, wy + v1, wz + u1);
  };
  clearL(-hw, -hh, -3, hw, hh, 1);
  // Solid sill & lintel extending inward so glowing pane backing is grounded!
  for (let u = -hw - 1; u <= hw + 1; u += 1) {
    for (let d = -3; d <= 2; d += 1) {
      setL(u, -hh - 1, d, oakFn(wx + u, wy - hh - 1, wz), 'timber');
      setL(u, hh + 1, Math.min(d, 1), oakFn(wx + u, wy + hh + 1, wz), 'timber');
    }
  }
  for (let v = -hh; v <= hh; v += 1) {
    setL(-hw - 1, v, 0, oakFn(wx - hw - 1, wy + v, wz), 'timber');
    setL(hw + 1, v, 0, oakFn(wx + hw + 1, wy + v, wz), 'timber');
    setL(-hw - 1, v, 1, oakFn(wx - hw - 1, wy + v, wz), 'timber');
    setL(hw + 1, v, 1, oakFn(wx + hw + 1, wy + v, wz), 'timber');
    for (let u = -hw; u <= hw; u += 1) {
      setL(u, v, -2, glowFn(wx + u, wy + v, wz), 'emissive_rune');
      // Delicate diamond/cross window mullions
      if (u === 0 || v === 0) setL(u, v, -1, oakFn(wx + u, wy + v, wz), 'timber');
    }
  }
  // Open painted shutters framing window
  for (const s of [-1, 1]) {
    for (let v = -hh; v <= hh; v += 1) {
      for (let w = 0; w <= 2; w += 1) {
        setL(s * (hw + 2 + w), v, 1, shadeColorHex(plasterFn(wx, wy + v, wz), 0.72), 'timber');
      }
    }
  }
}

function buildGrid() {
  const dimX = 162;
  const dimY = 120;
  const dimZ = 128;
  const cz = 60;

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  // Cozy Rivervale alluvial material painters
  const stoneXY = paint('ashlar', 0x828075, { plane: 'xy', courseH: 4, blockW: 8, mortar: true, variance: 0.045 });
  const stoneZY = paint('ashlar', 0x7b796f, { plane: 'zy', courseH: 4, blockW: 8, mortar: true, variance: 0.045 });
  const stoneXZ = paint('ashlar', 0x7e7b70, { plane: 'xz', blockW: 8, blockD: 8, mortar: true, variance: 0.04 });
  const plasterXY = paint('plaster', 0xe5d6b8, { plane: 'xy', variance: 0.032 });
  const plasterZY = paint('plaster', 0xdfd0b2, { plane: 'zy', variance: 0.032 });
  const oakXY = paint('timber', 0x5c3e26, { plane: 'xy', plankW: 3, plankLen: 20, variance: 0.04 });
  const oakZY = paint('timber', 0x563923, { plane: 'zy', plankW: 3, plankLen: 20, variance: 0.04 });
  const deckXZ = paint('timber', 0x87613c, { plane: 'xz', plankW: 3, plankLen: 22, variance: 0.045 });
  const wheelOak = paint('timber', 0x6f4b2b, { plane: 'zy', plankW: 3, plankLen: 16, variance: 0.045 });
  const endgrainFn = paint('endgrain', 0xb68b5a, { variance: 0.05 });
  const terracotta = paint('tile', 0xa84c33, { plane: 'xz', courseH: 4, blockW: 5, variance: 0.05 });
  const brickChimney = paint('ashlar', 0x8f5642, { plane: 'xy', courseH: 3, blockW: 6, mortar: true, variance: 0.045 });
  const ironFn = paint('metal', 0x3b4047, { variance: 0.04 });
  const brassFn = paint('metal', 0xc9a04e, { variance: 0.04 });
  const burlapFn = paint('silk', 0xc6b189, { variance: 0.045 });
  const soilFn = paint('plaster', 0x483828, { plane: 'xz', variance: 0.05 });
  const greenShutter = () => 0x4c6f52;
  const warmGlow = (x, y, z) => (hash3(x, y, z, 37) > 0.45 ? 0xffe08c : 0xffb34e);
  const mossFn = (x, y, z) => {
    const w = Math.sin(x * 0.21 + y * 0.13) + Math.cos(z * 0.17 - y * 0.11);
    return w > 0.4 ? 0x5c7f3b : w > -0.35 ? 0x41602a : 0x2e481e;
  };
  const flowerFn = (x, y, z) => {
    const h = hash3(x, y, z, 113);
    if (h > 0.78) return 0xe86c52; // marigold coral
    if (h > 0.56) return 0xf0cc54; // buttercup gold
    if (h > 0.36) return 0x6f94d8; // cornflower blue
    return mossFn(x, y, z);
  };

  const mossyStone = (x, y, z, axis = 'xy') => {
    const base = axis === 'zy' ? stoneZY(x, y, z) : axis === 'xz' ? stoneXZ(x, y, z) : stoneXY(x, y, z);
    if (y <= 11) {
      const m = clamp((11 - y) / 11, 0, 1);
      if (Math.sin(x * 0.19 + z * 0.17 + y * 0.25) > 0.55) {
        return lerpColorHex(base, 0x46632e, 0.55 + m * 0.25);
      }
      return shadeColorHex(base, 0.85 + (1 - m) * 0.12);
    }
    return base;
  };

  // ---------------------------------------------------------------------------
  // 1. Arched Mossy Dry Stone Millrace Culvert Base (X=7..154 => 148 vox = 7.40m!)
  //    Strictly dry stone riverbed channel — ZERO static water!
  // ---------------------------------------------------------------------------
  // Outer retaining stone wingwalls cradling the dry undershot waterwheel race (x=10..42, z=6..118)
  for (let z = 6; z <= 121; z += 1) {
    const inMainZ = z >= 18 && z <= 104;
    if (!inMainZ && z > 110 && z < 116) continue; // subtle chamfer end
    for (let x = 7; x <= 44; x += 1) {
      // Dry stone riverbed floor across the entire race channel (y = 0..2)
      const isLeftBank = x <= 19;
      const isRightWall = x >= 39;
      if (isLeftBank && z >= 28 && z <= 92) {
        const bankH = x <= 14 ? 22 : 16;
        for (let y = 0; y <= bankH; y += 1) {
          g.set(x, y, z, mossyStone(x, y, z, 'zy'), y < 10 ? 'stone' : 'ashlar');
        }
      } else if (isRightWall && z >= 24 && z <= 96) {
        for (let y = 0; y <= 24; y += 1) {
          g.set(x, y, z, mossyStone(x, y, z, 'zy'), y < 10 ? 'stone' : 'ashlar');
        }
      } else if (z >= 10 && z <= 116 && x >= 11 && x <= 43) {
        // Dry mossy river-cobble floor bed (strictly stone/soil, NO water!)
        for (let y = 0; y <= 2; y += 1) {
          const isSilty = hash3(x >> 1, y, z >> 1, 73) > 0.68;
          g.set(x, y, z, y === 2 && isSilty ? shadeColorHex(soilFn(x, y, z), 0.78) : mossyStone(x, y, z, 'xz'), y === 2 && isSilty ? 'soil' : 'stone');
        }
      }
    }
  }
  // Low stone retaining bank cheek-walls extending front & rear to frame the dry race
  for (let z = 6; z <= 27; z += 1) {
    const h = Math.round(5 + ((z - 6) / 21) * 14);
    g.box(10, 0, z, 18, h, z, (x, y, zz) => mossyStone(x, y, zz, 'zy'), 'stone');
  }
  for (let z = 93; z <= 118; z += 1) {
    const h = Math.round(19 - ((z - 93) / 25) * 14);
    g.box(10, 0, z, 18, h, z, (x, y, zz) => mossyStone(x, y, zz, 'zy'), 'stone');
  }
  // Arched stone culvert bridgeheads spanning over the front (z=93..98) and rear (z=22..27) race ends
  for (const czArch of [25, 95]) {
    for (let x = 18; x <= 40; x += 1) {
      const dx = (x - 29) / 11;
      for (let y = 14; y <= 24; y += 1) {
        const dy = (y - 14) / 8;
        if (dx * dx + dy * dy >= 0.85) {
          g.box(x, y, czArch - 2, x, y, czArch + 2, (xx, yy, zz) => mossyStone(xx, yy, zz, 'xy'), 'ashlar');
        }
      }
    }
  }
  // Main stone cottage basement plinth (x=40..122, z=24..96, y=0..24)
  for (let y = 0; y <= 24; y += 1) {
    for (let z = 24; z <= 96; z += 1) {
      for (let x = 40; x <= 122; x += 1) {
        const dxE = Math.min(x - 40, 122 - x);
        const dzE = Math.min(z - 24, 96 - z);
        if (dxE > 3 && dzE > 3 && y > 2 && y < 24) continue;
        const axis = dzE <= dxE ? 'xy' : 'zy';
        g.set(x, y, z, mossyStone(x, y, z, axis), y < 12 ? 'stone' : 'ashlar');
      }
    }
  }
  // Lush riverside moss pads clinging to stone culvert corners
  for (const [mx, my, mz] of [[14, 22, 42], [14, 22, 82], [29, 25, 95], [40, 25, 96], [120, 2, 97]]) {
    g.ellipsoid(mx, my, mz, 3.2, 1.2, 2.8, mossFn, 'foliage');
  }

  // ---------------------------------------------------------------------------
  // 2. Wooden Undershot Waterwheel (Centered x=29, y=26, z=60, r=21 vox!)
  // ---------------------------------------------------------------------------
  const wx = 29;
  const wy = 26;
  const wheelR = 20.5;
  // Outer stone pillow-block bearing pier anchored securely on left bank (x=13..21, y=0..29)
  g.box(13, 22, cz - 7, 20, 29, cz + 7, stoneZY, 'ashlar');
  g.box(14, 29, cz - 5, 19, 31, cz + 5, oakZY, 'timber');
  g.box(15, 23, cz - 4, 21, 29, cz + 4, ironFn, 'iron');
  // Heavy squared oak axle shaft bolted directly from west cottage wall (x=42) to outer pier (x=15)!
  g.box(15, wy - 3, cz - 3, 43, wy + 3, cz + 3, wheelOak, 'timber');
  g.box(15, wy - 2, cz - 2, 15, wy + 2, cz + 2, endgrainFn, 'endgrain');
  // Iron bearing straps clamping the axle cleanly
  for (const bx of [21, 37, 40]) {
    g.box(bx, wy - 4, cz - 4, bx, wy + 4, cz + 4, ironFn, 'iron');
  }
  // Twin concentric curved oak rims (x=23..25 and x=33..35)
  const rimSegs = 72;
  for (let s = 0; s < rimSegs; s += 1) {
    const a = (s / rimSegs) * Math.PI * 2;
    const ry = wy + Math.sin(a) * wheelR;
    const rz = cz + Math.cos(a) * wheelR;
    for (const rx of [23, 34]) {
      g.box(rx - 1, Math.round(ry - 1), Math.round(rz - 1), rx + 1, Math.round(ry + 1), Math.round(rz + 1), wheelOak, 'timber');
    }
    // Iron bolt bosses spaced around outer rim
    if (s % 9 === 0) {
      g.set(22, Math.round(ry), Math.round(rz), ironFn(22, Math.round(ry), Math.round(rz)), 'iron');
      g.set(35, Math.round(ry), Math.round(rz), ironFn(35, Math.round(ry), Math.round(rz)), 'iron');
    }
  }
  // 8 stout radial oak spokes + 16 angled wooden paddle blades tying both rims together!
  for (let k = 0; k < 8; k += 1) {
    const a = (k / 8) * Math.PI * 2;
    const ey = wy + Math.sin(a) * (wheelR - 0.5);
    const ez = cz + Math.cos(a) * (wheelR - 0.5);
    for (const rx of [24, 34]) {
      drawLine6(g, rx, wy, cz, rx, ey, ez, wheelOak, 'timber', 1.0);
    }
  }
  for (let p = 0; p < 16; p += 1) {
    const a = (p / 16) * Math.PI * 2;
    const y0 = wy + Math.sin(a) * (wheelR - 3.0);
    const z0 = cz + Math.cos(a) * (wheelR - 3.0);
    const y1 = wy + Math.sin(a) * (wheelR + 2.5);
    const z1 = cz + Math.cos(a) * (wheelR + 2.5);
    for (let x = 22; x <= 36; x += 1) {
      drawLine6(g, x, y0, z0, x, y1, z1, (xx, yy, zz) => shadeColorHex(wheelOak(xx, yy, zz), yy < 16 ? 0.78 : 1.0), 'timber', 0.45);
    }
  }

  // ---------------------------------------------------------------------------
  // 3. Warm Half-Timbered Plaster Walls (y = 25..59, jettied upper storey!)
  // ---------------------------------------------------------------------------
  const wX0 = 42;
  const wX1 = 120;
  const wZ0 = 26;
  const wZ1 = 94;

  for (let y = 25; y <= 59; y += 1) {
    const jetty = y >= 50 ? 2 : 0;
    const x0 = wX0 - jetty;
    const x1 = wX1 + jetty;
    const z0 = wZ0 - jetty;
    const z1 = wZ1 + jetty;
    const isTimberBelt = y === 25 || y === 49 || y === 50 || y === 59;

    for (let z = z0; z <= z1; z += 1) {
      for (let x = x0; x <= x1; x += 1) {
        const dxE = Math.min(x - x0, x1 - x);
        const dzE = Math.min(z - z0, z1 - z);
        if (dxE > 2 && dzE > 2 && y !== 50) continue;
        const axis = dzE <= dxE ? 'xy' : 'zy';
        const isPost = (dxE <= 2 && dzE <= 2)
          || (dzE <= 1 && ((x - x0) % 20 <= 1))
          || (dxE <= 1 && ((z - z0) % 22 <= 1));
        if (isTimberBelt || isPost) {
          g.set(x, y, z, axis === 'xy' ? oakXY(x, y, z) : oakZY(x, y, z), 'timber');
        } else {
          g.set(x, y, z, axis === 'xy' ? plasterXY(x, y, z) : plasterZY(x, y, z), 'plaster');
        }
      }
    }
  }
  // Curved diagonal oak timber framing knee-braces on front & rear bays
  drawLine6(g, 43, 27, 94, 59, 48, 94, oakXY, 'timber', 0.75);
  drawLine6(g, 119, 27, 94, 103, 48, 94, oakXY, 'timber', 0.75);
  drawLine6(g, 43, 27, 26, 59, 48, 26, oakXY, 'timber', 0.75);
  drawLine6(g, 119, 27, 26, 103, 48, 26, oakXY, 'timber', 0.75);

  // Half-timbered triangular gable end walls (East x=122 & West x=40, y=60..92!)
  for (let y = 60; y <= 92; y += 1) {
    const t = (y - 60) / 32;
    const hz = Math.round(36 * (1 - t));
    for (let z = cz - hz; z <= cz + hz; z += 1) {
      const isBeam = z === cz || Math.abs(z - cz) === hz || Math.abs(z - cz) === Math.round(hz - 1) || y === 75 || (Math.abs(z - cz) === 18 && y <= 75);
      for (const gx of [40, 41, 121, 122]) {
        g.set(gx, y, z, isBeam ? oakZY(gx, y, z) : plasterZY(gx, y, z), isBeam ? 'timber' : 'plaster');
      }
    }
  }

  // Front arched planked oak mill door (x=72..88, y=25..50, z=94) + porch canopy + brass lantern
  g.clearBox(73, 25, 91, 87, 46, 97);
  for (let y = 25; y <= 46; y += 1) {
    const ah = y > 39 ? Math.round(Math.sqrt(Math.max(0, 49 - (y - 39) * (y - 39)))) : 7;
    for (let x = 80 - ah; x <= 80 + ah; x += 1) {
      const isStrap = y === 31 || y === 39;
      g.set(x, y, 91, isStrap ? ironFn(x, y, 91) : oakXY(x, y, 91), isStrap ? 'iron' : 'timber');
    }
  }
  g.box(85, 34, 92, 85, 36, 92, brassFn, 'brass'); // door ring pull
  // Cozy curved oak porch hood supported on diagonal brackets
  for (let x = 68; x <= 92; x += 1) {
    const drop = Math.round(Math.abs(x - 80) * 0.25);
    g.box(x, 51 - drop, 94, x, 52 - drop, 102, oakXY, 'timber');
    g.box(x, 53 - drop, 94, x, 53 - drop, 103, terracotta, 'tile');
  }
  drawLine6(g, 70, 40, 94, 70, 49, 101, oakXY, 'timber', 0.85);
  drawLine6(g, 90, 40, 94, 90, 49, 101, oakXY, 'timber', 0.85);
  // Warm hanging brass porch lantern
  drawLine6(g, 69, 49, 101, 69, 44, 101, ironFn, 'iron', 0);
  g.box(68, 44, 100, 70, 44, 102, brassFn, 'brass');
  g.box(68, 41, 100, 70, 43, 102, warmGlow, 'emissive_rune');
  g.box(68, 40, 100, 70, 40, 102, brassFn, 'brass');

  // Cozy multi-pane casement windows on front, rear, and lower-east walls
  drawRectangularWindow(g, 56, 39, 94, 5, 6, 'z', 1, oakXY, greenShutter, warmGlow);
  drawRectangularWindow(g, 106, 39, 94, 5, 6, 'z', 1, oakXY, greenShutter, warmGlow);
  drawRectangularWindow(g, 62, 39, 26, 5, 6, 'z', -1, oakXY, greenShutter, warmGlow);
  drawRectangularWindow(g, 94, 39, 26, 5, 6, 'z', -1, oakXY, greenShutter, warmGlow);
  drawRectangularWindow(g, 120, 39, 78, 5, 6, 'x', 1, oakZY, greenShutter, warmGlow);

  // ---------------------------------------------------------------------------
  // 4. Hero Round Hobbit-Style Framed Gable Window + Flower Box (East x=122, y=71, z=60)
  // ---------------------------------------------------------------------------
  const hwY = 71;
  const hwR = 9.5;
  // Carve circular aperture inside east gable plaster wall
  for (let dz = -10; dz <= 10; dz += 1) {
    for (let dy = -10; dy <= 10; dy += 1) {
      const dist = Math.hypot(dz, dy);
      if (dist <= hwR - 0.5) {
        g.clearBox(120, hwY + dy, cz + dz, 124, hwY + dy, cz + dz);
        // Solid glowing golden-amber glass pane at x=120..121 touching outer oak frame (ZERO pruned!)
        g.set(120, hwY + dy, cz + dz, warmGlow(120, hwY + dy, cz + dz), 'emissive_rune');
        g.set(121, hwY + dy, cz + dz, warmGlow(121, hwY + dy, cz + dz), 'emissive_rune');
        // Charming hobbit radial leaf/sunburst mullions proud of glowing glass at x=122!
        const ang = Math.atan2(dy, dz);
        const onSpoke = Math.abs(Math.sin(ang * 3)) < 0.09 && dist > 1.7;
        const onHub = dist <= 2.3;
        if (onSpoke || onHub) {
          g.set(122, hwY + dy, cz + dz, oakZY(122, hwY + dy, cz + dz), 'timber');
        }
      }
      // Thick circular chamfered oak window frame + brass rivet studs welded around glass edge
      if (dist >= hwR - 0.9 && dist <= hwR + 2.2) {
        g.box(120, hwY + dy, cz + dz, 124, hwY + dy, cz + dz, oakZY, 'timber');
        if (dist >= hwR + 0.3 && dist <= hwR + 1.4) {
          const ang = Math.atan2(dy, dz);
          const rivetPhase = ((ang / (Math.PI * 2)) * 12 + 12) % 1;
          if (rivetPhase < 0.14) {
            g.set(125, hwY + dy, cz + dz, brassFn(125, hwY + dy, cz + dz), 'brass');
          }
        }
      }
    }
  }
  // Curved bracketed timber flower box brimming with trailing ivy & colorful wildflowers!
  g.box(122, 57, cz - 10, 128, 61, cz + 10, oakZY, 'timber');
  g.clearBox(123, 59, cz - 9, 127, 61, cz + 9);
  g.box(123, 58, cz - 9, 127, 60, cz + 9, soilFn, 'soil');
  // Support brackets bolted into gable wall
  drawLine6(g, 122, 52, cz - 7, 127, 57, cz - 7, oakZY, 'timber', 0.65);
  drawLine6(g, 122, 52, cz + 7, 127, 57, cz + 7, oakZY, 'timber', 0.65);
  // Wildflower cluster blossoms + trailing ivy vines spilling down!
  for (let dz = -8; dz <= 8; dz += 1) {
    for (let x = 123; x <= 128; x += 1) {
      const h = hash3(x, 61, cz + dz, 127);
      if (h > 0.25) g.set(x, 61, cz + dz, flowerFn(x, 61, cz + dz), 'foliage');
      if (h > 0.55) g.set(x, 62, cz + dz, flowerFn(x, 62, cz + dz), 'foliage');
      if (h > 0.72) g.set(x, 63, cz + dz, flowerFn(x, 63, cz + dz), 'foliage');
    }
    if (dz % 4 === 0) {
      const dropLen = 4 + (Math.abs(dz) % 5);
      drawLine6(g, 128, 60, cz + dz, 129, 60 - dropLen, cz + dz, mossFn, 'foliage', 0);
    }
  }

  // ---------------------------------------------------------------------------
  // 5. Steep Russet Terracotta Roof (y=58..97) + Front Granary Hoist Dormer
  // ---------------------------------------------------------------------------
  const rX0 = 36;
  const rX1 = 129;
  const rZ0 = 18;
  const rZ1 = 102;
  const ridgeY = 96;

  for (let x = rX0; x <= rX1; x += 1) {
    for (let z = rZ0; z <= rZ1; z += 1) {
      const v = Math.abs(z - cz) / (rZ1 - cz);
      // Slight cozy storybook saddle sag in mid-ridge
      const sag = Math.round(Math.sin(((x - rX0) / (rX1 - rX0)) * Math.PI) * 1.4);
      const h = 58 + Math.round((ridgeY - 58) * Math.pow(Math.max(0, 1 - v), 1.06)) - sag;
      const low = Math.max(57, h - 3);
      for (let y = low; y <= h; y += 1) {
        const isRidge = Math.abs(z - cz) <= 1 && y >= h - 1;
        // Subtle damp moss accents tucked softly along lowest shaded eave edge & chimney lee
        const mossWave = Math.sin(x * 0.14 + z * 0.16) + Math.cos(z * 0.21 - x * 0.11);
        const nearEave = v > 0.86 && mossWave > 0.92;
        const nearChimney = Math.hypot(x - 106, z - 34) < 9 && mossWave > 0.85;
        const mossSpot = y === h && !isRidge && (nearEave || nearChimney);
        if (isRidge) {
          g.set(x, y, z, shadeColorHex(terracotta(x, y, z), 0.78), 'tile');
        } else if (mossSpot) {
          g.set(x, y, z, lerpColorHex(terracotta(x, y, z), mossFn(x, y, z), 0.78), 'tile');
        } else {
          g.set(x, y, z, terracotta(x, y, z), 'tile');
        }
      }
      // Exposed carved oak rafter tails under overhanging front/rear eaves
      if (v > 0.85 && v < 0.96 && (x % 7 === 0)) {
        g.box(x, 56, z, x, 58, z, oakXY, 'timber');
      }
    }
  }
  // Decorative brass-capped terracotta ridge finials on both gable peaks
  for (const fx of [rX0 + 1, rX1 - 1]) {
    drawLine6(g, fx, 95, cz, fx, 102, cz, brassFn, 'brass', 0);
    g.ellipsoid(fx, 99, cz, 1.3, 1.6, 1.3, terracotta, 'tile');
  }

  // Front gabled granary loft dormer + projecting hoist pulley beam (x=70..90, z=74..101)
  for (let y = 59; y <= 84; y += 1) {
    const hw = y <= 72 ? 10 : Math.max(0, Math.round(10 - (y - 72) * 0.92));
    g.box(80 - hw, y, 74, 80 + hw, y, 97, (xx, yy, zz) => (Math.abs(xx - 80) >= hw - 1 ? oakXY(xx, yy, zz) : plasterXY(xx, yy, zz)), 'plaster');
    if (y >= 71) {
      g.box(80 - hw - 2, y + 1, 73, 80 + hw + 2, y + 1, 101, terracotta, 'tile');
      g.box(80 - hw - 2, y + 2, 73, 80 + hw + 2, y + 2, 101, terracotta, 'tile');
    }
  }
  // Loft double hatch door + hanging grain-hoist beam & iron pulley hook!
  g.box(74, 60, 97, 86, 71, 98, oakXY, 'timber');
  g.box(80, 60, 98, 80, 71, 98, ironFn, 'iron');
  drawLine6(g, 80, 78, 94, 80, 78, 107, oakZY, 'timber', 1.0);
  drawLine6(g, 80, 72, 97, 80, 77, 103, oakZY, 'timber', 0.6);
  // 6-connected pulley rope & iron hook dangling straight down from hoist beam
  drawLine6(g, 80, 77, 106, 80, 64, 106, burlapFn, 'fabric', 0);
  g.box(79, 63, 105, 81, 64, 107, ironFn, 'iron');
  g.set(80, 62, 107, ironFn(80, 62, 107), 'iron');

  // Cozy tapered brick-and-stone chimney (rear-right corner, y=0..107 => 108 vox = 5.40m!)
  for (let y = 0; y <= 104; y += 1) {
    const rad = y < 56 ? 6.5 : 5.2;
    const ir = Math.floor(rad);
    g.box(106 - ir, y, 22, 106 + ir, y, 34, y < 28 ? stoneXY : brickChimney, y < 28 ? 'stone' : 'ashlar');
  }
  // Stepped chimney crown cap + dual clay flue pots
  g.box(100, 102, 21, 112, 104, 35, stoneXZ, 'stone');
  g.box(102, 105, 25, 105, 107, 29, terracotta, 'tile');
  g.box(107, 105, 25, 110, 107, 29, terracotta, 'tile');

  // ---------------------------------------------------------------------------
  // 6. Timber Loading Landing, Steps & Stacked Flour Sacks (x=66..154, z=94..120)
  // ---------------------------------------------------------------------------
  // Grounded oak piling posts holding the landing deck at y=22..24
  for (const px of [70, 94, 118, 134, 150]) {
    for (const pz of [72, 95, 112]) {
      if (px < 120 && pz < 95) continue;
      g.box(px - 1, 0, pz - 1, px + 1, 22, pz + 1, oakXY, 'timber');
    }
  }
  // Main planked timber landing deck wrapping front door & east loading bay (up to x=154!)
  g.box(66, 22, 95, 154, 24, 115, deckXZ, 'timber');
  g.box(122, 22, 68, 154, 24, 95, deckXZ, 'timber');
  // Timber entrance staircase descending cleanly to y=0 at front right with side stringers
  for (let s = 0; s < 7; s += 1) {
    const sy = 21 - s * 3;
    const sz = 116 + s;
    if (sz < dimZ) {
      g.box(71, 0, sz, 91, Math.max(0, sy), sz, deckXZ, 'timber');
      g.box(70, 0, sz, 70, Math.min(24, sy + 4), sz, oakXY, 'timber');
      g.box(92, 0, sz, 92, Math.min(24, sy + 4), sz, oakXY, 'timber');
    }
  }
  // Diagonal knee-braces supporting outer timber dock pilings cleanly
  for (const px of [118, 134, 150]) {
    drawLine6(g, px, 12, 112, px - 6, 22, 112, oakXY, 'timber', 0);
  }
  drawLine6(g, 150, 12, 95, 150, 22, 102, oakZY, 'timber', 0);
  // Low post-and-rail bollards lining landing edges
  const bollards = [[67, 114], [93, 114], [118, 114], [140, 114], [153, 114], [153, 94], [153, 70]];
  for (const [bx, bz] of bollards) {
    g.box(bx - 1, 24, bz - 1, bx + 1, 35, bz + 1, oakXY, 'timber');
    g.set(bx, 36, bz, brassFn(bx, 36, bz), 'brass');
  }
  drawLine6(g, 93, 32, 114, 153, 32, 114, burlapFn, 'fabric', 0);
  drawLine6(g, 153, 32, 114, 153, 32, 70, burlapFn, 'fabric', 0);

  // Stacked plump burlap flour sacks & coopered grain barrel on the timber landing!
  drawFlourSack(g, 129, 25, 102, 11, 4.2, burlapFn, 0x7b5636);
  drawFlourSack(g, 138, 25, 104, 10, 4.0, burlapFn, 0x7b5636);
  drawFlourSack(g, 133, 25, 95, 12, 4.4, burlapFn, 0x7b5636);
  drawFlourSack(g, 145, 25, 96, 9, 3.8, burlapFn, 0x7b5636);
  // Top stacked flour sack nestled squarely onto lower trio
  drawFlourSack(g, 134, 34, 102, 9, 3.8, burlapFn, 0x7b5636);
  // Single leaning sack beside the cottage doorway
  drawFlourSack(g, 92, 25, 99, 10, 3.9, burlapFn, 0x7b5636);
  // Coopered oak flour barrel with iron hoops on east dock corner
  drawBarrel(g, 142, 25, 78, 14, 5.2, oakZY, ironFn, endgrainFn);

  g.pruneFloatingVoxels({ policy: 'ground' });
  return g;
}

export function buildVisual(ctx = {}) {
  const lodLevel = ctx?.lodLevel ?? ctx?.lod ?? 0;
  const g = buildGrid();
  if (typeof ctx?.inspectGrid === 'function') {
    ctx.inspectGrid(g, 'root');
  }
  const handle = buildCraftAssetHandle(entryId, g, {
    lodLevel,
    aoStrength: 1.0,
    heightGroundShade: 0.12,
    pivotOrigin: 'feet_bottom_center',
  });
  handle.craftTier = 'v3_mastercraft';
  if (handle.object3D) {
    handle.object3D.craftTier = 'v3_mastercraft';
    if (handle.object3D.userData) {
      handle.object3D.userData.craftTier = 'v3_mastercraft';
      handle.object3D.userData.biomeId = BIOME_ID;
      handle.object3D.userData.atlasBeltId = ATLAS_BELT_ID;
    }
  }
  return handle;
}

export function build(idOrCtx = entryId, ctx = {}) {
  if (idOrCtx !== null && typeof idOrCtx === 'object' && !Array.isArray(idOrCtx)) {
    return buildVisual(idOrCtx);
  }
  return buildVisual(ctx);
}

export const entry = Object.freeze({
  id: entryId,
  name: '溪谷磨坊水车屋',
  nameEn: 'Rivervale Millpond Waterhouse',
  biomeId: BIOME_ID,
  atlasBeltId: ATLAS_BELT_ID,
  voxelSizeMeters: VOXEL_SIZE_METERS,
  materialKeys: MATERIAL_KEYS,
  buildVisual,
  build,
});

export default entry;
