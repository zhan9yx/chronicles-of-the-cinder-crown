/**
 * @file src/content/packs/buildings_rural/regional_folk_dwellings/dwl_alp_larch_carved_chalet.js
 * Cozy Alpine Larch-Log Carved Chalet (`alpine_frost_ridge`).
 *
 * Sculpted at VS = 0.05m (20 voxels per meter, 7.00m x 5.80m x 6.00m tall):
 * - Heavy coursed mountain-granite basement sockle with stone entrance steps & organic snowdrifts
 * - Interlocked horizontal honey-larch log walls with protruding notched corners & cut endgrain rings
 * - Cantilevered carved-balustrade balcony supported by angled timber knee-braces + wool blanket drape
 * - Deep overhanging low-pitched alpine gable roof with exposed purlins, pillowed snow drifts & icicles
 * - Warm golden-amber glowing mullioned casement windows framed by forest-green carved shutters
 * - Massive tapering stone hearth chimney rising cleanly to 6.00m with spark hood & snow rim
 * - Sheltered side woodshed rack neatly packed with split firewood logs showing bright pale endgrain
 * - Hanging brass storm lantern flanking front stone stoop & richly detailed rear elevation
 *
 * Strict hygiene: zero Three imports, canonical semantic materials only, zero static fluids,
 * zero fallback matte, zero spaced middots, zero Unicode emoji.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  lerpColorHex,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'dwl_alp_larch_carved_chalet';
export const VOXEL_SIZE_METERS = 0.05;
export const BIOME_ID = 'alpine_frost_ridge';
export const ATLAS_BELT_ID = 'snow_divide';
export const POLITY_ID = 'marches_ironthorn';

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'timber',
  'endgrain',
  'tile',
  'iron',
  'brass',
  'fabric',
  'glass',
  'emissive_rune',
  'snow',
  'ice',
]);

function clamp01(v) {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function hash2(x, z, seed = 67) {
  let h = (Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function drawLine6(g, x0, y0, z0, x1, y1, z1, colorOrFn, matKey, radius = 0.65) {
  let ix = Math.round(x0);
  let iy = Math.round(y0);
  let iz = Math.round(z0);
  const tx = Math.round(x1);
  const ty = Math.round(y1);
  const tz = Math.round(z1);

  const stamp = (px, py, pz) => {
    if (radius <= 0.15) {
      if (g.inBounds(px, py, pz)) {
        const col = typeof colorOrFn === 'function' ? colorOrFn(px, py, pz) : colorOrFn;
        g.set(px, py, pz, col, matKey);
      }
      return;
    }
    const r = Math.ceil(radius);
    const r2 = radius * radius + 0.35;
    for (let dy = -r; dy <= r; dy += 1) {
      for (let dz = -r; dz <= r; dz += 1) {
        for (let dx = -r; dx <= r; dx += 1) {
          if (dx * dx + dy * dy + dz * dz > r2) continue;
          const qx = px + dx;
          const qy = py + dy;
          const qz = pz + dz;
          if (!g.inBounds(qx, qy, qz)) continue;
          const col = typeof colorOrFn === 'function' ? colorOrFn(qx, qy, qz) : colorOrFn;
          g.set(qx, qy, qz, col, matKey);
        }
      }
    }
  };

  stamp(ix, iy, iz);
  const sx = ix;
  const sy = iy;
  const sz = iz;
  const dxAll = tx - sx;
  const dyAll = ty - sy;
  const dzAll = tz - sz;
  const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dxAll), Math.abs(dyAll), Math.abs(dzAll))));
  for (let i = 1; i <= steps; i += 1) {
    const t = i / steps;
    const nx = Math.round(sx + dxAll * t);
    const ny = Math.round(sy + dyAll * t);
    const nz = Math.round(sz + dzAll * t);
    while (ix !== nx) { ix += Math.sign(nx - ix); stamp(ix, iy, iz); }
    while (iy !== ny) { iy += Math.sign(ny - iy); stamp(ix, iy, iz); }
    while (iz !== nz) { iz += Math.sign(nz - iz); stamp(ix, iy, iz); }
  }
}

function buildGrid() {
  // Occupied target bounds: X = 4..143 (140 vox = 7.00m), Z = 4..119 (116 vox = 5.80m), Y = 0..119 (120 vox = 6.00m)
  const dimX = 148;
  const dimY = 124;
  const dimZ = 124;

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  // Alpine granite, warm honey larch logs, deep cedar shakes, crisp snow drifts & warm hearth glow
  const graniteXZ = paint('ashlar', 0x737982, { plane: 'xz', blockW: 9, blockD: 9, mortar: true, variance: 0.07 });
  const graniteXY = paint('ashlar', 0x676d76, { plane: 'xy', courseH: 4, blockW: 9, mortar: true, variance: 0.07 });
  const graniteZY = paint('ashlar', 0x5f656e, { plane: 'zy', courseH: 4, blockW: 9, mortar: true, variance: 0.07 });
  const quoinStone = paint('ashlar', 0x868c96, { plane: 'xy', courseH: 5, blockW: 10, mortar: true, variance: 0.05 });

  // Horizontal rounded larch logs with chinking grooves every 4 voxels
  const larchLogXY = (x, y, z) => {
    const row = Math.floor(y / 4);
    const localY = y % 4;
    const base = lerpColorHex(0x734625, 0x996438, hash2(row, Math.floor(x / 18), 31));
    if (localY === 0) return shadeColorHex(base, 0.72); // recessed shadow chinking seam
    if (localY === 2) return shadeColorHex(base, 1.07); // sunlit rounded log crown
    return base;
  };
  const larchLogZY = (x, y, z) => {
    const row = Math.floor(y / 4);
    const localY = y % 4;
    const base = lerpColorHex(0x6b4122, 0x8e5c33, hash2(row, Math.floor(z / 18), 37));
    if (localY === 0) return shadeColorHex(base, 0.72);
    if (localY === 2) return shadeColorHex(base, 1.07);
    return base;
  };
  const darkCarvedLarch = paint('timber', 0x4b2f1b, { plane: 'xy', plankW: 3, plankLen: 20, variance: 0.05 });
  const paleEndgrain = paint('endgrain', 0xc7a372, { variance: 0.08 });
  const splitBark = paint('timber', 0x583a24, { plane: 'xy', plankW: 2, plankLen: 12, variance: 0.08 });
  const forestShutter = (x, y, z) => shadeColorHex(0x2a573e, (y % 4 === 0) ? 0.84 : 1.05);
  const deckPlank = paint('timber', 0x7a502d, { plane: 'xz', plankW: 3, plankLen: 18, grainAxis: 'x', variance: 0.05 });
  const cedarShake = paint('tile', 0x4c3a32, { plane: 'xz', blockW: 6, blockD: 5, variance: 0.06 });

  const snowPalette = [0xd4e1ee, 0xe1eaf3, 0xecf3f9, 0xf4f8fc];
  const snowPaint = (x, y, z) => {
    const w = 0.5 + 0.5 * Math.sin(Math.floor(x / 4) * 0.45 + Math.cos(Math.floor(z / 4) * 0.38) * 1.1);
    return snowPalette[Math.min(snowPalette.length - 1, Math.floor(w * snowPalette.length))];
  };
  const iciclePaint = (x, y, z) => ((x + y) & 1) === 0 ? 0xaad4ec : 0x7bb4d6;
  const darkIron = paint('metal', 0x2e343c, { variance: 0.06 });
  const alpineBrass = paint('metal', 0xd6ab52, { variance: 0.06 });
  const woolBlanket = (x, y, z) => {
    const stripe = (Math.floor((y + z) / 2) % 3);
    if (stripe === 0) return 0xb3342c;
    if (stripe === 1) return 0xe5d8bf;
    return 0x8f241f;
  };
  const warmGlass = (x, y, z) => ((x + y + z) & 1) === 0 ? 0xf5e8c8 : 0xdfc490;
  const hearthGlow = (x, y, z) => (y % 4 === 0 ? 0xffae42 : 0xffdf8c);

  // Core cabin footprint: X = 26..118 (93 vox), Z = 22..90 (69 vox), cx = 72
  // Stone chimney hugs -X gable (X = 12..26)
  // Sheltered stacked firewood shed hugs +X side wall (X = 118..136)
  // Deep overhanging eaves & snowdrifts reach exact X = 4..143, Z = 4..119!
  const cX0 = 26;
  const cX1 = 118;
  const cZ0 = 22;
  const cZ1 = 90;
  const cx = 72;
  const cz = 56;
  const baseTopY = 26; // solid stone lower storey (1.3m)
  const balcFloorY = 50; // cantilevered 2F balcony deck (2.5m)
  const eaveY = 74;
  const ridgeY = 109;

  // 1. Grounded Alpine Stone Apron & Sculpted Organic Snowdrifts spanning exact 7.00m x 5.80m
  for (let z = 4; z <= 119; z += 1) {
    for (let x = 4; x <= 143; x += 1) {
      const inCabin = x >= cX0 - 4 && x <= cX1 + 4 && z >= cZ0 - 4 && z <= cZ1 + 4;
      const inWoodApron = x >= cX1 && x <= 139 && z >= 26 && z <= 86;
      const inFrontStoop = x >= 52 && x <= 92 && z >= cZ1 && z <= 116;
      const inCornerDrift =
        Math.hypot(Math.max(0, cX0 - 4 - x, x - (cX1 + 4)), Math.max(0, cZ0 - 4 - z, z - (cZ1 + 4))) <= 19;

      if (inCabin || inWoodApron) {
        g.box(x, 0, z, x, 3, z, graniteXZ, 'stone');
      } else if (inFrontStoop) {
        g.box(x, 0, z, x, 2, z, graniteXZ, 'ashlar');
        if (Math.abs(x - cx) > 13 && hash2(x >> 1, z >> 1, 21) > 0.35) {
          g.box(x, 3, z, x, 5, z, snowPaint, 'snow');
        }
      } else if (inCornerDrift) {
        const d = Math.hypot(Math.max(0, cX0 - 4 - x, x - (cX1 + 4)), Math.max(0, cZ0 - 4 - z, z - (cZ1 + 4)));
        const h = Math.round(clamp01(1 - d / 20) * 9 + 1.5 * Math.sin(x * 0.14 + z * 0.11));
        g.box(x, 0, z, x, Math.max(0, h), z, snowPaint, 'snow');
      }
    }
  }
  // Exact snowbank & curb anchors guaranteeing X = 4..143, Z = 4..119
  g.box(4, 0, 32, 16, 4, 80, snowPaint, 'snow');
  g.box(130, 0, 32, 143, 3, 80, graniteXZ, 'stone');
  g.box(50, 0, 4, 94, 3, 18, snowPaint, 'snow');
  g.box(54, 0, 110, 90, 3, 119, graniteXZ, 'ashlar');

  // 2. Ground-Storey Coursed Mountain Stone Basement & Quoins (y = 3..26)
  for (let y = 3; y <= baseTopY; y += 1) {
    for (let x = cX0; x <= cX1; x += 1) {
      g.box(x, y, cZ0, x, y, cZ0 + 2, graniteXY, 'stone');
      g.box(x, y, cZ1 - 2, x, y, cZ1, graniteXY, 'stone');
    }
    for (let z = cZ0; z <= cZ1; z += 1) {
      g.box(cX0, y, z, cX0 + 2, y, z, graniteZY, 'stone');
      g.box(cX1 - 2, y, z, cX1, y, z, graniteZY, 'stone');
    }
  }
  // Interior stone floor & dressed belt ledge supporting larch logs
  g.box(cX0 + 2, 3, cZ0 + 2, cX1 - 2, 5, cZ1 - 2, graniteXZ, 'ashlar');
  g.box(cX0 - 1, baseTopY - 1, cZ0 - 1, cX1 + 1, baseTopY, cZ1 + 1, quoinStone, 'ashlar');

  // Alternating stone quoins on basement corners
  for (let y = 4; y <= baseTopY - 3; y += 5) {
    const len = ((Math.floor(y / 5)) & 1) === 0 ? 7 : 4;
    for (const bx of [cX0, cX1]) {
      const sx = bx === cX0 ? 1 : -1;
      for (const bz of [cZ0, cZ1]) {
        const sz = bz === cZ0 ? 1 : -1;
        g.box(Math.min(bx - sx, bx + sx * len), y, Math.min(bz - sz, bz + sz * 2), Math.max(bx - sx, bx + sx * len), y + 4, Math.max(bz - sz, bz + sz * 2), quoinStone, 'ashlar');
        g.box(Math.min(bx - sx, bx + sx * 2), y, Math.min(bz - sz, bz + sz * len), Math.max(bx - sx, bx + sx * 2), y + 4, Math.max(bz - sz, bz + sz * len), quoinStone, 'ashlar');
      }
    }
  }

  // 3. Stacked Honey-Larch Interlocked Log Walls & Gable Ends (y = 27..ridgeY)
  for (let y = baseTopY + 1; y <= eaveY; y += 1) {
    for (let x = cX0; x <= cX1; x += 1) {
      g.box(x, y, cZ0, x, y, cZ0 + 2, larchLogXY, 'timber');
      g.box(x, y, cZ1 - 2, x, y, cZ1, larchLogXY, 'timber');
    }
    for (let z = cZ0; z <= cZ1; z += 1) {
      g.box(cX0, y, z, cX0 + 2, y, z, larchLogZY, 'timber');
      g.box(cX1 - 2, y, z, cX1, y, z, larchLogZY, 'timber');
    }
  }
  // Protruding saddle-notched corner log ends with bright pale endgrain rings!
  for (let y = baseTopY + 2; y <= eaveY - 2; y += 4) {
    for (const bx of [cX0, cX1]) {
      const sx = bx === cX0 ? -1 : 1;
      for (const bz of [cZ0, cZ1]) {
        const sz = bz === cZ0 ? -1 : 1;
        // X-projecting log end
        g.box(Math.min(bx, bx + sx * 5), y, bz - 1, Math.max(bx, bx + sx * 5), y + 2, bz + 1, larchLogXY, 'timber');
        g.box(bx + sx * 5, y, bz - 1, bx + sx * 5, y + 2, bz + 1, paleEndgrain, 'endgrain');
        // Z-projecting log end (offset +2 in Y so courses interlace authentically!)
        g.box(bx - 1, y + 1, Math.min(bz, bz + sz * 5), bx + 1, y + 3, Math.max(bz, bz + sz * 5), larchLogZY, 'timber');
        g.box(bx - 1, y + 1, bz + sz * 5, bx + 1, y + 3, bz + sz * 5, paleEndgrain, 'endgrain');
      }
    }
  }
  // Front & rear triangular log gables (+Z and -Z)
  const gableHalfX = cx - cX0; // 46 vox
  for (let y = eaveY + 1; y <= ridgeY; y += 1) {
    const t = (y - eaveY) / (ridgeY - eaveY);
    const halfW = Math.max(0, Math.round((1 - t) * gableHalfX));
    for (let x = cx - halfW; x <= cx + halfW; x += 1) {
      g.box(x, y, cZ0, x, y, cZ0 + 2, larchLogXY, 'timber');
      g.box(x, y, cZ1 - 2, x, y, cZ1, larchLogXY, 'timber');
    }
  }

  // 4. Recessed Ground-Storey Arched Door (+Z, 19 vox = 0.95m clear opening) & Warm Mullioned Windows
  const doorCx = cx;
  g.box(doorCx - 13, 3, cZ1, doorCx + 13, 6, cZ1 + 10, graniteXZ, 'ashlar');
  g.box(doorCx - 12, 6, cZ1 - 1, doorCx + 12, 44, cZ1 + 2, darkCarvedLarch, 'timber');
  g.clearBox(doorCx - 9, 6, cZ1 - 1, doorCx + 9, 40, cZ1 + 3);
  g.box(doorCx - 9, 6, cZ1 - 1, doorCx + 9, 40, cZ1, shadeColorHex(0x633b20, 0.96), 'timber');
  g.box(doorCx - 9, 16, cZ1 + 1, doorCx + 1, 17, cZ1 + 1, darkIron, 'iron');
  g.box(doorCx - 9, 32, cZ1 + 1, doorCx + 1, 33, cZ1 + 1, darkIron, 'iron');
  g.box(doorCx + 5, 22, cZ1 + 1, doorCx + 6, 26, cZ1 + 1, alpineBrass, 'brass');
  // Small glowing door window pane
  g.box(doorCx - 2, 29, cZ1, doorCx + 2, 33, cZ1, warmGlass, 'glass');
  g.box(doorCx - 1, 30, cZ1 - 1, doorCx + 1, 32, cZ1 - 1, hearthGlow, 'emissive_rune');
  // Hanging brass alpine lantern right beside front doorway!
  g.box(doorCx + 13, 35, cZ1 + 1, doorCx + 15, 37, cZ1 + 7, darkIron, 'iron');
  drawLine6(g, doorCx + 14, 35, cZ1 + 6, doorCx + 14, 31, cZ1 + 6, darkIron, 'iron', 0.45);
  g.box(doorCx + 12, 30, cZ1 + 4, doorCx + 16, 31, cZ1 + 8, alpineBrass, 'brass');
  g.box(doorCx + 13, 24, cZ1 + 5, doorCx + 15, 29, cZ1 + 7, hearthGlow, 'emissive_rune');
  g.box(doorCx + 12, 23, cZ1 + 4, doorCx + 16, 24, cZ1 + 8, darkIron, 'iron');

  // Helper: recessed glowing warm mullioned alpine window with forest-green carved shutters & snow hood
  const addAlpineWindowZ = (wx, wy, wz, sign, wHalf = 6, h = 13, withShutters = true) => {
    const backZ = wz - sign * 2;
    g.box(wx - wHalf - 2, wy - 2, backZ, wx + wHalf + 2, wy + h + 2, wz + sign * 1, darkCarvedLarch, 'timber');
    g.box(wx - wHalf - 3, wy - 2, backZ, wx + wHalf + 3, wy - 1, wz + sign * 3, darkCarvedLarch, 'timber');
    g.box(wx - wHalf - 3, wy + h + 1, backZ, wx + wHalf + 3, wy + h + 2, wz + sign * 3, darkCarvedLarch, 'timber');
    g.box(wx - wHalf - 2, wy + h + 3, wz + sign * 1, wx + wHalf + 2, wy + h + 3, wz + sign * 3, snowPaint, 'snow');
    g.clearBox(wx - wHalf, wy, wz - sign * 1, wx + wHalf, wy + h, wz + sign * 2);
    for (let yy = wy; yy <= wy + h; yy += 1) {
      for (let xx = wx - wHalf; xx <= wx + wHalf; xx += 1) {
        g.set(xx, yy, backZ, hearthGlow(xx, yy, backZ), 'emissive_rune');
        g.set(xx, yy, wz - sign * 1, warmGlass(xx, yy, wz), 'glass');
      }
    }
    g.box(wx, wy, wz, wx, wy + h, wz, darkCarvedLarch, 'timber');
    g.box(wx - wHalf, wy + Math.floor(h * 0.5), wz, wx + wHalf, wy + Math.floor(h * 0.5), wz, darkCarvedLarch, 'timber');
    if (withShutters) {
      for (const side of [-1, 1]) {
        const x0 = side < 0 ? wx - wHalf - 6 : wx + wHalf + 3;
        g.box(x0, wy, wz + sign * 1, x0 + 3, wy + h, wz + sign * 2, forestShutter, 'timber');
      }
    }
  };

  // Front windows (basement flanking, 2F balcony doors/windows, high attic gable!)
  addAlpineWindowZ(46, 30, cZ1, 1, 5, 11, true);
  addAlpineWindowZ(98, 30, cZ1, 1, 5, 11, true);
  addAlpineWindowZ(50, 56, cZ1, 1, 5, 13, true);
  addAlpineWindowZ(cx, 54, cZ1, 1, 5, 16, false); // balcony central French window
  addAlpineWindowZ(94, 56, cZ1, 1, 5, 13, true);
  addAlpineWindowZ(cx, 82, cZ1, 1, 5, 11, false);
  // Rear elevation windows & service cellar door
  addAlpineWindowZ(48, 30, cZ0, -1, 5, 12, true);
  addAlpineWindowZ(96, 30, cZ0, -1, 5, 12, true);
  addAlpineWindowZ(cx, 56, cZ0, -1, 6, 13, true);
  addAlpineWindowZ(cx, 82, cZ0, -1, 4, 10, false);

  // 5. Cantilevered Carved-Balustrade Balcony (+Z wall, X = 32..112, Z = 90..108, deck Y = 50)
  const balcX0 = 32;
  const balcX1 = 112;
  const balcZ1 = 108;
  // Projecting log floor joists & diagonal carved knee braces reaching solidly into stone/log wall!
  for (let x = balcX0 + 4; x <= balcX1 - 4; x += 14) {
    g.box(x - 1, balcFloorY - 3, cZ1 - 2, x + 1, balcFloorY - 1, balcZ1, darkCarvedLarch, 'timber');
    g.box(x - 1, balcFloorY - 3, balcZ1, x + 1, balcFloorY - 1, balcZ1, paleEndgrain, 'endgrain');
    // Diagonal timber knee-brace down to stone/larch wall
    drawLine6(g, x, balcFloorY - 16, cZ1 + 1, x, balcFloorY - 2, balcZ1 - 3, darkCarvedLarch, 'timber', 1.15);
  }
  // Solid plank balcony deck + scalloped carved fascia apron
  g.box(balcX0, balcFloorY, cZ1, balcX1, balcFloorY + 1, balcZ1, deckPlank, 'timber');
  for (let x = balcX0; x <= balcX1; x += 1) {
    const scallop = (x % 6 < 3) ? 1 : 0;
    g.box(x, balcFloorY - 2 - scallop, balcZ1, x, balcFloorY + 1, balcZ1, darkCarvedLarch, 'timber');
  }
  // Balcony corner posts, molded handrail & carved alpine cutout balusters!
  for (const px of [balcX0 + 1, balcX1 - 1]) {
    g.box(px - 1, balcFloorY + 1, balcZ1 - 2, px + 1, balcFloorY + 18, balcZ1, darkCarvedLarch, 'timber');
    g.box(px - 1, balcFloorY + 1, cZ1, px + 1, balcFloorY + 18, balcZ1, darkCarvedLarch, 'timber');
    g.box(px - 2, balcFloorY + 18, balcZ1 - 3, px + 2, balcFloorY + 19, balcZ1 + 1, snowPaint, 'snow');
  }
  // Top & bottom horizontal rails wrapping front & sides
  g.box(balcX0, balcFloorY + 15, balcZ1 - 2, balcX1, balcFloorY + 17, balcZ1, larchLogXY, 'timber');
  g.box(balcX0, balcFloorY + 4, balcZ1 - 2, balcX1, balcFloorY + 5, balcZ1, darkCarvedLarch, 'timber');
  g.box(balcX0, balcFloorY + 15, cZ1, balcX0 + 2, balcFloorY + 17, balcZ1, larchLogZY, 'timber');
  g.box(balcX1 - 2, balcFloorY + 15, cZ1, balcX1, balcFloorY + 17, balcZ1, larchLogZY, 'timber');
  // Carved flat-sawn vertical alpine balusters with classic waisted diamond silhouette
  for (let x = balcX0 + 5; x <= balcX1 - 5; x += 4) {
    g.box(x, balcFloorY + 2, balcZ1 - 1, x + 2, balcFloorY + 15, balcZ1 - 1, shadeColorHex(0x8c5a32, 0.96), 'timber');
    // Subtle recessed diamond notch in middle of alternate balusters
    if (((x - balcX0) % 8) === 5) {
      g.clear(x + 1, balcFloorY + 9, balcZ1 - 1);
      g.clear(x + 1, balcFloorY + 10, balcZ1 - 1);
    }
  }
  for (let z = cZ1 + 4; z <= balcZ1 - 4; z += 4) {
    g.box(balcX0 + 1, balcFloorY + 2, z, balcX0 + 1, balcFloorY + 15, z + 2, shadeColorHex(0x8c5a32, 0.94), 'timber');
    g.box(balcX1 - 1, balcFloorY + 2, z, balcX1 - 1, balcFloorY + 15, z + 2, shadeColorHex(0x8c5a32, 0.94), 'timber');
  }
  // Cozy crimson-and-cream striped alpine wool blanket draped cleanly over balcony rail!
  g.box(80, balcFloorY + 9, balcZ1 - 3, 94, balcFloorY + 17, balcZ1 + 1, woolBlanket, 'fabric');
  g.box(80, balcFloorY + 7, balcZ1, 94, balcFloorY + 9, balcZ1 + 1, woolBlanket, 'fabric');
  // Thin snow dusting along balcony rail corners
  g.box(balcX0 + 2, balcFloorY + 18, balcZ1 - 2, 76, balcFloorY + 18, balcZ1, snowPaint, 'snow');
  g.box(96, balcFloorY + 18, balcZ1 - 2, balcX1 - 2, balcFloorY + 18, balcZ1, snowPaint, 'snow');

  // 6. Deep Overhanging Snow-Drifted Alpine Gable Roof (reaching X=4..143? Roof X=10..136, Z=4..119!)
  const roofZ0 = 4;
  const roofZ1 = 119;
  const roofHalfX = 64; // slopes wide beyond log walls & balcony!

  for (let step = 0; step <= 44; step += 1) {
    const t = step / 40;
    const y = ridgeY + 1 - Math.round(t * 40);
    const xOff = Math.round(t * roofHalfX);
    if (cx - xOff < 6 || cx + xOff > dimX - 6) break;
    for (let z = roofZ0; z <= roofZ1; z += 1) {
      const isBarge = z <= roofZ0 + 2 || z >= roofZ1 - 2;
      const mat = isBarge ? 'timber' : 'tile';
      const fn = isBarge ? darkCarvedLarch : cedarShake;
      // Solid 4-vox thick shingle deck
      for (let off = 0; off < 4; off += 1) {
        const xL = cx - xOff + off;
        const xR = cx + xOff - off;
        if (xL <= cx) g.set(xL, y, z, fn(xL, y, z), mat);
        if (xR >= cx) g.set(xR, y, z, fn(xR, y, z), mat);
      }
      // Lush pillowed alpine snow drift blanket (smooth billowing drifts, zero diagonal banding!)
      if (!isBarge) {
        const edgeFade = Math.min(1, step / 5);
        const swell = Math.sin(z * 0.085) * 0.6 + Math.cos(z * 0.17 + step * 0.04) * 0.35;
        const sH = Math.max(2, Math.round(2.5 + edgeFade * (1.8 + swell)));
        g.box(cx - xOff, y + 1, z, Math.min(cx, cx - xOff + 3), y + sH, z, snowPaint, 'snow');
        g.box(Math.max(cx, cx + xOff - 3), y + 1, z, cx + xOff, y + sH, z, snowPaint, 'snow');
      }
    }
  }
  // Exposed carved gable purlins projecting forward past front & rear bargeboards
  for (const frac of [0.28, 0.58, 0.88]) {
    const pxOff = Math.round(frac * gableHalfX);
    const py = ridgeY - Math.round(frac * 36) - 4;
    for (const s of [-1, 1]) {
      g.box(cx + s * pxOff - 1, py, cZ1, cx + s * pxOff + 1, py + 3, roofZ1, darkCarvedLarch, 'timber');
      g.box(cx + s * pxOff - 1, py, roofZ1, cx + s * pxOff + 1, py + 3, roofZ1, paleEndgrain, 'endgrain');
      g.box(cx + s * pxOff - 1, py, roofZ0, cx + s * pxOff + 1, py + 3, cZ0, darkCarvedLarch, 'timber');
    }
  }
  // Thick ridge log cap & alpine carved gable king-post spire (max y = 119 = 6.00m!)
  g.box(cx - 3, ridgeY + 1, roofZ0, cx + 3, ridgeY + 4, roofZ1, darkCarvedLarch, 'timber');
  g.box(cx - 3, ridgeY + 5, roofZ0 + 3, cx + 3, ridgeY + 9, roofZ1 - 3, snowPaint, 'snow');
  g.box(cx - 2, ridgeY + 1, roofZ1 - 2, cx + 2, 119, roofZ1 - 1, darkCarvedLarch, 'timber');
  g.box(cx - 2, ridgeY + 1, roofZ0 + 1, cx + 2, 119, roofZ0 + 2, darkCarvedLarch, 'timber');

  // Crystal icicles dangling from front & rear deep overhanging eaves
  for (let z = roofZ0 + 8; z <= roofZ1 - 8; z += 9) {
    if (hash2(cx - roofHalfX, z, 83) > 0.35) {
      const len = 3 + Math.floor(hash2(10, z, 89) * 6);
      g.box(cx - roofHalfX + 1, ridgeY - 39 - len, z, cx - roofHalfX + 2, ridgeY - 39, z, iciclePaint, 'ice');
      g.box(cx + roofHalfX - 2, ridgeY - 39 - Math.max(2, len - 1), z, cx + roofHalfX - 1, ridgeY - 39, z, iciclePaint, 'ice');
    }
  }

  // 7. Massive Tapered Mountain-Stone Hearth Chimney (-X wall, X = 10..26, hitting y = 119 = 6.00m!)
  for (let y = 0; y <= 112; y += 1) {
    const padX = y < 38 ? 8 : y < 74 ? 7 : 6;
    const padZ = y < 38 ? 12 : y < 74 ? 10 : 8;
    g.box(Math.max(10, 19 - padX), y, cz - padZ, Math.min(cX0 + 2, 19 + padX), y, cz + padZ, (y % 6 < 3 ? graniteXY : graniteZY), 'ashlar');
  }
  g.box(11, 110, cz - 10, 27, 113, cz + 10, quoinStone, 'ashlar');
  g.box(12, 113, cz - 9, 26, 116, cz + 9, snowPaint, 'snow');
  // Iron spark arrestor cap peaking at y = 119
  for (const [ox, oz] of [[-5, -6], [5, -6], [-5, 6], [5, 6]]) {
    g.box(19 + ox, 113, cz + oz, 19 + ox + 1, 118, cz + oz + 1, darkIron, 'iron');
  }
  g.box(13, 118, cz - 7, 25, 119, cz + 7, darkIron, 'iron');

  // 8. Sheltered Stacked Split Firewood Rack under Right Eave (+X wall, X = 118..136, Z = 30..82)
  // Timber floor skids & end upright frames
  g.box(cX1, 3, 30, 134, 5, 82, darkCarvedLarch, 'timber');
  for (const pz of [30, 80]) {
    g.box(cX1 + 1, 4, pz, cX1 + 3, 44, pz + 2, darkCarvedLarch, 'timber');
    g.box(131, 4, pz, 133, 38, pz + 2, darkCarvedLarch, 'timber');
  }
  // Lean-to snow-covered woodshed roof attached firmly to right log wall
  for (let x = cX1; x <= 137; x += 1) {
    const ry = 46 - Math.round(((x - cX1) / 19) * 8);
    g.box(x, ry, 28, x, ry + 2, 84, cedarShake, 'tile');
    g.box(x, ry + 3, 29, x, ry + 4, 83, snowPaint, 'snow');
  }
  // Tightly stacked rows of split firewood logs showing dark bark & bright pale cut endgrain!
  for (let row = 0; row < 5; row += 1) {
    const ly = 7 + row * 5;
    for (let col = 0; col < 8; col += 1) {
      const lz = 34 + col * 5 + ((row & 1) ? 2 : 0);
      if (lz > 76) continue;
      g.box(cX1 + 1, ly, lz, 132, ly + 3, lz + 3, (x, y, z) => (
        x >= 131 ? paleEndgrain(x, y, z) : splitBark(x, y, z)
      ), (row + col) % 2 === 0 ? 'endgrain' : 'timber');
      // Explicitly stamp crisp pale cut log ends facing outward (+X)
      g.box(132, ly, lz, 132, ly + 3, lz + 3, paleEndgrain, 'endgrain');
    }
  }
  // Split firewood chopping block + wooden bench on rear granite terrace
  g.box(38, 3, cZ0 - 6, 56, 9, cZ0 - 1, darkCarvedLarch, 'timber');

  return g;
}

export function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_front_steps`,
      minX: -1.0,
      maxX: 1.0,
      minZ: 1.7,
      maxZ: 2.8,
      topY: 0.25,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_ground_floor`,
      minX: -2.3,
      maxX: 2.2,
      minZ: -1.8,
      maxZ: 1.6,
      topY: 0.35,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_upper_balcony`,
      minX: -2.0,
      maxX: 2.0,
      minZ: 1.5,
      maxZ: 2.4,
      topY: 2.6,
      bottomY: 2.45,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'timber',
    }),
  ]);
}

export const SURFACE_SPANS = buildSurfaceSpans();

export function buildVisual(ctx = {}) {
  const lodLevel = ctx?.lodLevel ?? ctx?.lod ?? 0;
  const g = buildGrid();
  const pruneReport = g.pruneFloatingVoxels({ policy: 'ground' });
  const prunedCount = typeof pruneReport === 'number' ? pruneReport : (pruneReport?.pruned ?? 0);
  if (typeof ctx?.inspectGrid === 'function') {
    ctx.inspectGrid(g, 'root');
  }
  const handle = buildCraftAssetHandle(entryId, g, {
    lodLevel,
    aoStrength: 1.0,
    heightGroundShade: 0.11,
    pivotOrigin: 'feet_bottom_center',
  });
  handle.craftTier = 'v3_mastercraft';
  handle.prunedFloatingVoxels = prunedCount;
  handle.surfaceSpans = SURFACE_SPANS;
  if (handle.object3D) {
    handle.object3D.name = entryId;
    handle.object3D.craftTier = 'v3_mastercraft';
    if (handle.object3D.userData) {
      handle.object3D.userData.craftTier = 'v3_mastercraft';
      handle.object3D.userData.biomeId = BIOME_ID;
      handle.object3D.userData.atlasBeltId = ATLAS_BELT_ID;
      handle.object3D.userData.polityId = POLITY_ID;
      handle.object3D.userData.prunedFloatingVoxels = prunedCount;
      handle.object3D.userData.surfaceSpans = SURFACE_SPANS;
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
  name: '落叶松雕花雪顶木屋',
  nameEn: 'Larch-Log Carved Alpine Chalet',
  biomeId: BIOME_ID,
  atlasBeltId: ATLAS_BELT_ID,
  polityId: POLITY_ID,
  voxelSizeMeters: VOXEL_SIZE_METERS,
  materialKeys: MATERIAL_KEYS,
  surfaceSpans: SURFACE_SPANS,
  buildVisual,
  build,
});

export default entry;
