/**
 * @file src/content/packs/settlement_layouts/regional_fortifications_and_gates/fort_frostgate_ice_arch_barricade.js
 * Frostgate Alpine Pass Defensive Gatehouse (`white_horn_range` / `alpine_frost_ridge`).
 *
 * Sculpted at VS = 0.05m (20 voxels per meter, 8.20m x 4.40m x 6.80m tall):
 * - Continuous frost-rimed mountain flagstone pass roadbed grounded at y = 0
 * - Twin battered blue-grey alpine granite towers with frosted ashlar corner quoins,
 *   sloped glacis spurs, recessed arrow-slit loopholes, and banked wind-drifted snow
 * - Fortified pointed-segmental pass archway (3.10m clear width) armed with a heavy
 *   forged-iron spiked portcullis suspended half-raised with menacing downward teeth
 * - Cantilevered oiled alpine larch timber hoarding gallery supported on bold knee-braces,
 *   hung with Ironthorn slate-blue and frost-white pennant banners
 * - Snow-laden steep pitched charcoal-slate watch-roofs ringed with exposed rafter tails,
 *   thick wind-drifted snow blankets, and solid translucent glacial icicles
 * - Twin approach pedestals crowned with forged-iron & hammered-brass fire braziers burning
 *   with vivid copper-salt blue-teal flames
 *
 * Strict hygiene: zero Three imports, canonical semantic materials only, zero static water,
 * zero fallback matte, zero spaced middots, zero Unicode emoji.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'fort_frostgate_ice_arch_barricade';
export const VOXEL_SIZE_METERS = 0.05;
export const BIOME_ID = 'alpine_frost_ridge';
export const ATLAS_BELT_ID = 'white_horn_range';
export const POLITY_ID = 'marches_ironthorn';

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'timber',
  'tile',
  'iron',
  'forged_metal',
  'brass',
  'snow',
  'ice',
  'fabric',
  'emissive_rune',
]);

function hash2(x, z, seed = 89) {
  let h = (Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function drawLine6(g, x0, y0, z0, x1, y1, z1, colorOrFn, matKey, radius = 0.9) {
  let ix = Math.round(x0);
  let iy = Math.round(y0);
  let iz = Math.round(z0);
  const tx = Math.round(x1);
  const ty = Math.round(y1);
  const tz = Math.round(z1);

  const stamp = (px, py, pz) => {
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

function drawCopperSaltBrazier(g, bx, bz, yBase, stoneFn, ironFn, forgedFn, brassFn, flameFn) {
  // Stepped frost-granite pedestal anchored directly to pass roadbed
  g.box(bx - 7, yBase, bz - 7, bx + 7, yBase + 4, bz + 7, stoneFn, 'stone');
  g.box(bx - 5, yBase + 5, bz - 5, bx + 5, yBase + 16, bz + 5, stoneFn, 'ashlar');
  g.box(bx - 6, yBase + 17, bz - 6, bx + 6, yBase + 18, bz + 6, brassFn, 'brass');
  // Flared forged-iron brazier bowl with riveted brass lip ring
  g.box(bx - 4, yBase + 19, bz - 4, bx + 4, yBase + 22, bz + 4, forgedFn, 'forged_metal');
  g.box(bx - 6, yBase + 23, bz - 6, bx + 6, yBase + 26, bz + 6, ironFn, 'iron');
  g.box(bx - 7, yBase + 26, bz - 7, bx + 7, yBase + 28, bz + 7, brassFn, 'brass');
  // Solid charred fuel bed seated inside bowl
  g.box(bx - 5, yBase + 27, bz - 5, bx + 5, yBase + 29, bz + 5, forgedFn, 'forged_metal');
  // Copper-salt blue-teal fire tongues (6-connected, >= 2 vox thick for zero LOD1 pruning!)
  g.ellipsoid(bx, yBase + 32, bz, 4.4, 4.8, 4.4, flameFn, 'emissive_rune');
  drawLine6(g, bx, yBase + 30, bz, bx, yBase + 42, bz, flameFn, 'emissive_rune', 1.45);
  drawLine6(g, bx - 2, yBase + 30, bz + 1, bx - 3, yBase + 38, bz + 2, flameFn, 'emissive_rune', 1.15);
  drawLine6(g, bx + 2, yBase + 30, bz - 1, bx + 3, yBase + 39, bz - 1, flameFn, 'emissive_rune', 1.15);
  drawLine6(g, bx, yBase + 30, bz + 2, bx + 1, yBase + 37, bz + 3, flameFn, 'emissive_rune', 1.05);
}

function drawIcicle(g, ix, yTop, iz, len, iceFn) {
  for (let i = 0; i < len; i += 1) {
    const r = i < 2 ? 1 : 0;
    const col = iceFn(ix, yTop - i, iz);
    if (r === 1) {
      g.box(ix - 1, yTop - i, iz, ix, yTop - i, iz + 1, col, 'ice');
    } else {
      g.set(ix, yTop - i, iz, col, 'ice');
      g.set(ix, yTop - i, iz + 1, col, 'ice');
    }
  }
}

function buildGrid() {
  const dimX = 172;
  const dimY = 144;
  const dimZ = 96;
  const cx = 86;
  const cz = 48;

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  // Cold Ironthorn blue-grey granite, frosted ashlar quoins, alpine larch timber, charcoal slate,
  // forged blackened iron, brass, wind-drifted snow, glacial ice & copper-salt blue-teal fire
  const graniteXY = paint('ashlar', 0x4d5660, { plane: 'xy', courseH: 5, blockW: 9, mortar: true, variance: 0.09 });
  const graniteZY = paint('ashlar', 0x444c56, { plane: 'zy', courseH: 5, blockW: 9, mortar: true, variance: 0.09 });
  const graniteXZ = paint('ashlar', 0x5d6670, { plane: 'xz', blockW: 8, blockD: 8, mortar: true, variance: 0.08 });
  const frostQuoin = paint('ashlar', 0x8d97a0, { plane: 'xy', courseH: 5, blockW: 7, mortar: true, variance: 0.07 });
  const larchXY = paint('timber', 0x614731, { plane: 'xy', plankW: 3, plankLen: 20, variance: 0.09 });
  const larchZY = paint('timber', 0x563e2a, { plane: 'zy', plankW: 3, plankLen: 20, variance: 0.09 });
  const slateTile = paint('tile', 0x2e353f, { plane: 'xy', courseH: 4, blockW: 6, variance: 0.08 });
  const darkIron = paint('metal', 0x353b42, { variance: 0.07 });
  const forgedMetal = paint('metal', 0x22272c, { variance: 0.07 });
  const oldBrass = paint('metal', 0xc99c4a, { variance: 0.07 });
  const snowBank = (x, y, z) => {
    const h = hash2(x, z, 53);
    if (h > 0.72) return 0xf2f7fc;
    if (h > 0.3) return 0xe1ebf3;
    return 0xcddbe8;
  };
  const glacierIce = (x, y, z) => ((x + y + z) & 1) === 0 ? 0xaee3f7 : 0x7bc2e6;
  const ironthornBlue = paint('silk', 0x243a52, { variance: 0.07 });
  const frostWhite = 0xdbe5ee;
  const copperSaltFire = (x, y, z) => {
    const w = Math.sin(x * 0.45 + y * 0.52 + z * 0.45) * 0.5 + 0.5;
    if (w > 0.74) return 0xd4fffb;
    if (w > 0.42) return 0x2ef2dc;
    if (w > 0.16) return 0x0ab4b8;
    return 0x05728c;
  };

  // Exact bounds: x in [4..167] (164 vox = 8.20m), z in [4..91] (88 vox = 4.40m), y in [0..135] (136 vox = 6.80m)
  const gateHalfW = 31; // 3.10m clear pass width!
  const archSpringY = 38;
  const archCrownY = 58;

  // 1. Frost-Rimed Alpine Pass Roadbed & Twin Glacis-Footed Towers (y = 0..76)
  for (let z = cz - 44; z <= cz + 43; z += 1) {
    for (let x = cx - 82; x <= cx + 81; x += 1) {
      const dx = Math.abs(x - (cx - 0.5));
      const dz = Math.abs(z - (cz - 0.5));
      // Full exact 8.20m x 4.40m grounded base slab
      if (dz <= 43.5) {
        g.set(x, 0, z, graniteXZ(x, 0, z), 'stone');
        g.set(x, 1, z, dx <= 31 ? graniteXZ(x, 1, z) : frostQuoin(x, 1, z), 'ashlar');
      }
      // Twin massive fortified stone tower shells + central arch mass
      const inOuterTowers = dx >= 32 && dx <= 76.5 && dz <= 33.5;
      const inBridgeWall = dx < 32 && dz <= 25.5;
      if (!inOuterTowers && !inBridgeWall) continue;

      for (let y = 2; y <= 76; y += 1) {
        // Battered glacis apron along lower tower flanks
        const batterTrim = Math.floor(y / 26);
        if (inOuterTowers && (dx > 76.5 - batterTrim || dz > 33.5 - batterTrim * 0.6)) continue;
        // Carve pointed-segmental gothic-alpine pass archway opening
        if (inBridgeWall) {
          if (y < archSpringY && dx < gateHalfW) continue;
          if (y >= archSpringY) {
            // Pointed arch formula peaking cleanly at archCrownY = 58
            const normY = (y - archSpringY) / (archCrownY - archSpringY);
            if (normY <= 1) {
              const halfOpen = gateHalfW * Math.pow(1 - normY, 0.72);
              if (dx < halfOpen) continue;
            }
          }
        }
        const isQuoin =
          inOuterTowers &&
          (dx >= 72 || Math.abs(dx - 32) <= 3) &&
          dz >= 29 &&
          ((Math.floor(y / 5)) & 1) === 0;
        const isSideFace = dx > 73;
        let col;
        if (isQuoin) col = frostQuoin(x, y, z);
        else if (isSideFace) col = graniteZY(x, y, z);
        else col = graniteXY(x, y, z);
        g.set(x, y, z, col, isQuoin ? 'ashlar' : 'stone');
      }
    }
  }
  // Sloped alpine glacis buttress spurs facing front (+Z) and rear (-Z)
  for (const side of [-1, 1]) {
    for (const dirZ of [-1, 1]) {
      const bx = cx + side * 66;
      for (let h = 0; h < 22; h += 1) {
        const ext = Math.round((1 - h / 22) * 10);
        const z0 = dirZ > 0 ? cz + 30 : cz - 30 - ext;
        const z1 = dirZ > 0 ? cz + 30 + ext : cz - 30;
        g.box(bx - 6, 1 + h, z0, bx + 6, 1 + h, z1, h < 6 ? frostQuoin : graniteXY, 'stone');
      }
    }
  }
  // Sculpted wind-drifted snowbanks piled naturally along the base & pass road curbs
  const snowSpots = [
    [cx - 72, cz + 36, 9, 4.5, 6],
    [cx + 71, cz + 35, 9, 4.5, 6],
    [cx - 60, cz - 36, 10, 4.2, 6],
    [cx + 58, cz - 36, 10, 4.2, 6],
    [cx - 34, cz - 28, 4.5, 3.0, 5.5],
    [cx + 34, cz - 28, 4.5, 3.0, 5.5],
  ];
  for (const [sx, sz, wx, wy, wz] of snowSpots) {
    g.ellipsoid(sx, 2, sz, wx, wy, wz, snowBank, 'snow');
  }
  // Recessed arrow-slit loopholes on both towers (front + rear)
  for (const side of [-1, 1]) {
    const tx = cx + side * 54;
    for (const dirZ of [-1, 1]) {
      const zFace = dirZ > 0 ? cz + 32 : cz - 33;
      for (let y = 38; y <= 60; y += 1) {
        for (let d = 0; d <= 3; d += 1) {
          g.clear(tx - 1, y, zFace - dirZ * d);
          g.clear(tx, y, zFace - dirZ * d);
          g.clear(tx + 1, y, zFace - dirZ * d);
        }
        g.set(tx, y, zFace - dirZ * 4, 0x1e2228, 'forged_metal');
      }
      g.box(tx - 4, 48, zFace - dirZ * 1, tx + 4, 50, zFace - dirZ * 2, frostQuoin, 'ashlar');
    }
  }
  // Outer side-flank arrow-slit loopholes (-X and +X tower walls) for 360-degree craft
  for (const side of [-1, 1]) {
    const xFace = side > 0 ? cx + 75 : cx - 76;
    for (let y = 36; y <= 58; y += 1) {
      for (let d = 0; d <= 3; d += 1) {
        g.clear(xFace - side * d, y, cz - 1);
        g.clear(xFace - side * d, y, cz);
        g.clear(xFace - side * d, y, cz + 1);
      }
      g.set(xFace - side * 4, y, cz, 0x1e2228, 'forged_metal');
    }
    g.box(xFace - side * 1, 46, cz - 4, xFace - side * 2, 48, cz + 4, frostQuoin, 'ashlar');
    // Framed shuttered attic vent in each overhanging larch gable end
    const gx = side > 0 ? cx + 80 : cx - 81;
    g.box(gx, 98, cz - 7, gx, 111, cz + 6, darkIron, 'iron');
    g.box(gx - side * 1, 99, cz - 5, gx - side * 1, 110, cz + 4, forgedMetal, 'forged_metal');
    for (let ly = 101; ly <= 108; ly += 3) {
      g.box(gx, ly, cz - 5, gx, ly, cz + 4, larchZY, 'timber');
    }
  }
  // Heavy iron-bound timber pass barricade chevrons tucked inside outer arch reveals
  for (const side of [-1, 1]) {
    const ix = cx + side * 29;
    g.box(ix - 2, 2, cz - 14, ix + 2, 36, cz - 10, larchZY, 'timber');
    g.box(ix - 2, 12, cz - 15, ix + 2, 14, cz - 9, darkIron, 'iron');
    g.box(ix - 2, 26, cz - 15, ix + 2, 28, cz - 9, darkIron, 'iron');
  }

  // 2. Heavy Spiked Forged-Iron Portcullis Half-Raised Inside Pointed Archway!
  // Guide channels recessed beside arch piers
  for (const dirZ of [-1, 1]) {
    const zRing = dirZ > 0 ? cz + 25 : cz - 26;
    for (let y = 2; y <= archSpringY; y += 1) {
      g.box(cx - 33, y, zRing - (dirZ > 0 ? 1 : 0), cx - 31, y, zRing + (dirZ > 0 ? 0 : 1), frostQuoin, 'ashlar');
      g.box(cx + 30, y, zRing - (dirZ > 0 ? 1 : 0), cx + 32, y, zRing + (dirZ > 0 ? 0 : 1), frostQuoin, 'ashlar');
    }
    // Arch voussoir dressed trim ring
    for (let step = 0; step <= 40; step += 1) {
      const normY = step / 40;
      const py = Math.round(archSpringY + normY * (archCrownY - archSpringY));
      const halfOpen = gateHalfW * Math.pow(1 - normY, 0.72);
      for (const s of [-1, 1]) {
        const px = Math.round(cx - 0.5 + s * (halfOpen + 2.2));
        g.box(px - 1, py - 1, zRing - 1, px + 1, py + 1, zRing + 1, step % 8 < 4 ? frostQuoin : graniteXY, 'ashlar');
      }
    }
  }
  const pcZ = cz + 15;
  // Horizontal iron transom bars locking portcullis firmly into masonry walls at x = cx +- 33
  for (const barY of [38, 46, 54]) {
    g.box(cx - 34, barY, pcZ - 1, cx + 33, barY + 1, pcZ + 1, forgedMetal, 'forged_metal');
    for (let rx = cx - 28; rx <= cx + 28; rx += 8) {
      g.set(rx, barY, pcZ + 2, 0xc99c4a, 'brass');
      g.set(rx, barY, pcZ - 2, 0xc99c4a, 'brass');
    }
  }
  // Vertical forged-iron bars + menacing downward triangular portcullis teeth (2-vox wide at root!)
  for (let bx = cx - 26; bx <= cx + 26; bx += 7) {
    const adx = Math.abs(bx - (cx - 0.5));
    const normTop = Math.max(0, 1 - Math.pow(Math.min(1, adx / gateHalfW), 1 / 0.72));
    const yTop = Math.round(archSpringY + normTop * (archCrownY - archSpringY)) + 2;
    g.box(bx - 1, 34, pcZ - 1, bx, yTop, pcZ + 1, darkIron, 'iron');
    // Sharp spiked iron tooth extending down to y = 27 (leaving 1.35m..2.7m clear beneath — dramatic raised threat!)
    g.box(bx - 1, 31, pcZ - 1, bx, 33, pcZ + 1, forgedMetal, 'forged_metal');
    g.box(bx - 1, 28, pcZ, bx, 30, pcZ, forgedMetal, 'forged_metal');
  }

  // 3. Cantilevered Oiled Alpine Larch Hoarding Watch-Gallery (y = 74..94)
  // Heavy diagonal timber knee-braces anchored squarely into granite piers
  for (let bx = cx - 72; bx <= cx + 72; bx += 14) {
    for (const dirZ of [-1, 1]) {
      const zWall = dirZ > 0 ? cz + 31 : cz - 32;
      drawLine6(g, bx, 64, zWall, bx, 76, zWall + dirZ * 8, larchXY, 'timber', 1.2);
      g.box(bx - 1, 72, Math.min(zWall, zWall + dirZ * 4), bx + 1, 76, Math.max(zWall, zWall + dirZ * 4), larchXY, 'timber');
    }
  }
  // Overhanging timber-framed gallery box spanning across both towers
  for (let y = 76; y <= 93; y += 1) {
    const isBand = y === 76 || y === 77 || y === 92 || y === 93;
    for (let z = cz - 39; z <= cz + 38; z += 1) {
      for (let x = cx - 79; x <= cx + 78; x += 1) {
        const isWall = Math.abs(x - (cx - 0.5)) >= 76 || Math.abs(z - (cz - 0.5)) >= 36;
        if (!isBand && !isWall) continue;
        const col = Math.abs(x - (cx - 0.5)) >= 76 ? larchZY(x, y, z) : larchXY(x, y, z);
        g.set(x, y, z, y === 76 ? darkIron(x, y, z) : col, y === 76 ? 'iron' : 'timber');
      }
    }
  }
  // Carved timber shuttered watch-slit windows along hoarding front & rear
  for (const wx of [-62, -46, -18, 0, 18, 46, 62]) {
    for (const dirZ of [-1, 1]) {
      const wz = dirZ > 0 ? cz + 38 : cz - 39;
      g.clearBox(cx + wx - 3, 81, wz - (dirZ > 0 ? 2 : 0), cx + wx + 3, 88, wz + (dirZ > 0 ? 0 : 2));
      g.box(cx + wx - 3, 81, wz - dirZ * 2, cx + wx + 3, 88, wz - dirZ * 2, forgedMetal, 'forged_metal');
      g.box(cx + wx - 4, 80, wz + dirZ, cx + wx + 4, 80, wz + dirZ, darkIron, 'iron');
    }
  }
  // Hanging Ironthorn slate-blue & frost-white defensive banners beneath flanking tower eaves
  for (const side of [-1, 1]) {
    const bx = cx + side * 54;
    const bz = cz + 34;
    g.box(bx - 6, 70, bz, bx + 6, 71, bz + 2, oldBrass, 'brass');
    for (let row = 0; row < 20; row += 1) {
      const t = row / 19;
      const hw = t > 0.72 ? Math.max(1, 5 - Math.round((t - 0.72) * 16)) : 5;
      for (let dx = -hw; dx <= hw; dx += 1) {
        const isTrim = Math.abs(dx) === hw || row === 0;
        const isChevron = Math.abs(Math.abs(dx) - (row % 8) + 2) <= 0.8 && row > 3 && row < 15;
        const col = isTrim || isChevron ? frostWhite : ironthornBlue(bx + dx, 69 - row, bz + 2);
        g.set(bx + dx, 69 - row, bz + 1, col, 'fabric');
        g.set(bx + dx, 69 - row, bz + 2, col, 'fabric');
      }
    }
  }

  // 4. Snow-Laden Steep Pitched Slate Watch-Roof, Exposed Rafters & Glacial Icicles (y = 94..135)
  const eaveHalfZ = 43; // Full 4.40m depth alignment
  const ridgeY = 123;
  // Twin side gables + overhanging pitched slate shell
  for (let x = cx - 81; x <= cx + 80; x += 1) {
    const isOuterGable = Math.abs(x - (cx - 0.5)) >= 77;
    const isRafter = ((x - cx + 100) % 8) < 2;
    for (let dz = -eaveHalfZ; dz <= eaveHalfZ - 1; dz += 1) {
      const frac = Math.abs(dz + 0.5) / eaveHalfZ;
      const roofY = Math.round(ridgeY - frac * (ridgeY - 93));
      // Solid timber gable end walls enclosing the attic triangle
      if (isOuterGable) {
        for (let y = 94; y <= roofY; y += 1) {
          g.set(x, y, cz + dz, larchZY(x, y, cz + dz), 'timber');
        }
      }
      // Steep slate shingle shell (3-vox thick)
      for (let t = 0; t <= 2; t += 1) {
        g.set(x, roofY - t, cz + dz, t === 2 && isRafter ? larchXY(x, roofY - t, cz + dz) : slateTile(x, roofY - t, cz + dz), t === 2 && isRafter ? 'timber' : 'tile');
      }
      // Heavy wind-drifted sculpted snow blanket draped across roof slopes (with slate peeks near eaves!)
      const drift = Math.sin(x * 0.14 + dz * 0.08) * 1.1 + Math.cos(x * 0.25) * 0.5;
      const snowThick = Math.max(0, Math.round(2.6 + drift - (frac > 0.88 ? 1.1 : 0)));
      for (let s = 1; s <= snowThick; s += 1) {
        g.set(x, roofY + s, cz + dz, snowBank(x, roofY + s, cz + dz), 'snow');
      }
    }
    // Iron-clad ridge crest cap bar
    g.box(x, ridgeY + 1, cz - 2, x, ridgeY + 3, cz + 1, forgedMetal, 'forged_metal');
  }
  // Exposed stout overhanging icicles suspended solidly along front & rear snowy eaves
  for (let x = cx - 76; x <= cx + 74; x += 9) {
    const lenF = 4 + Math.floor(hash2(x, cz + 42, 31) * 7);
    const lenB = 4 + Math.floor(hash2(x, cz - 42, 47) * 6);
    drawIcicle(g, x, 92, cz + 41, lenF, glacierIce);
    drawIcicle(g, x + 4, 92, cz - 43, lenB, glacierIce);
  }
  // Central fortified bell-watch ridge cupola with corner iron straps & louvered slits peaking at exact y = 135 (6.80m!)
  g.box(cx - 14, 114, cz - 14, cx + 13, 128, cz + 13, larchXY, 'timber');
  for (const [ox, oz] of [[-14, -14], [13, -14], [-14, 13], [13, 13]]) {
    g.box(cx + ox - (ox < 0 ? 0 : 1), 114, cz + oz - (oz < 0 ? 0 : 1), cx + ox + (ox < 0 ? 1 : 0), 128, cz + oz + (oz < 0 ? 1 : 0), darkIron, 'iron');
  }
  for (const dirZ of [-1, 1]) {
    const wz = dirZ > 0 ? cz + 13 : cz - 14;
    g.clearBox(cx - 7, 122, wz - (dirZ > 0 ? 2 : 0), cx + 6, 126, wz + (dirZ > 0 ? 0 : 2));
    g.box(cx - 7, 122, wz - dirZ * 2, cx + 6, 126, wz - dirZ * 2, forgedMetal, 'forged_metal');
    g.box(cx - 1, 122, wz, cx, 126, wz, darkIron, 'iron');
  }
  g.box(cx - 15, 128, cz - 15, cx + 14, 129, cz + 14, darkIron, 'iron');
  // Cupola pyramidal snow-capped slate spire
  for (let y = 130; y <= 135; y += 1) {
    const half = Math.max(1, Math.round(14 * (1 - (y - 129) / 6)));
    g.box(cx - half, y, cz - half, cx + half - 1, y, cz + half - 1, y >= 133 ? snowBank : slateTile, y >= 133 ? 'snow' : 'tile');
  }
  g.box(cx - 1, 134, cz - 1, cx, 135, cz, oldBrass, 'brass');

  // 5. Twin Copper-Salt Blue-Teal Fire Braziers Flanking the Approach Gate!
  for (const side of [-1, 1]) {
    drawCopperSaltBrazier(g, cx + side * 46, cz + 35, 1, graniteXY, darkIron, forgedMetal, oldBrass, copperSaltFire);
    // Flanking upper hoarding iron brazier sconces on rear courtyard parapet
    g.box(cx + side * 46 - 2, 1, cz - 42, cx + side * 46 + 2, 20, cz - 36, graniteXY, 'stone');
    g.box(cx + side * 46 - 3, 21, cz - 43, cx + side * 46 + 3, 23, cz - 35, oldBrass, 'brass');
    g.ellipsoid(cx + side * 46, 26, cz - 39, 2.8, 3.6, 2.8, copperSaltFire, 'emissive_rune');
  }

  return g;
}

export function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_pass_road`,
      minX: -1.55,
      maxX: 1.55,
      minZ: -2.2,
      maxZ: 2.2,
      topY: 0.1,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_west_tower_foot`,
      minX: -4.1,
      maxX: -1.55,
      minZ: -2.2,
      maxZ: 2.2,
      topY: 0.1,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'stone',
    }),
    Object.freeze({
      id: `span_${entryId}_east_tower_foot`,
      minX: 1.55,
      maxX: 4.1,
      minZ: -2.2,
      maxZ: 2.2,
      topY: 0.1,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'stone',
    }),
    Object.freeze({
      id: `span_${entryId}_hoarding_gallery`,
      minX: -3.95,
      maxX: 3.95,
      minZ: -1.95,
      maxZ: 1.95,
      topY: 3.85,
      bottomY: 3.8,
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
    heightGroundShade: 0.12,
    pivotOrigin: 'feet_bottom_center',
  });
  handle.craftTier = 'v3_mastercraft';
  handle.prunedFloatingVoxels = prunedCount;
  handle.rawPruned = prunedCount;
  handle.surfaceSpans = SURFACE_SPANS;
  if (handle.stats && typeof handle.stats === 'object' && Object.isExtensible(handle.stats)) {
    handle.stats.rawPruned = prunedCount;
  }
  if (handle.object3D) {
    handle.object3D.name = entryId;
    handle.object3D.craftTier = 'v3_mastercraft';
    if (handle.object3D.userData) {
      handle.object3D.userData.craftTier = 'v3_mastercraft';
      handle.object3D.userData.biomeId = BIOME_ID;
      handle.object3D.userData.atlasBeltId = ATLAS_BELT_ID;
      handle.object3D.userData.polityId = POLITY_ID;
      handle.object3D.userData.prunedFloatingVoxels = prunedCount;
      handle.object3D.userData.rawPruned = prunedCount;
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
  name: '霜关冰拱拒马门堡',
  nameEn: 'Frostgate Ice Arch Barricade',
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
