/**
 * @file src/content/packs/buildings_rural/regional_alpine_and_canopy/reg_alp_tundra_frost_sled_lodge.js
 * Cozy frost-sealed alpine relay lodge (~7.6m x 6.2m x 5.6m tall) at VS = 0.04m.
 * Steep snow-laden A-frame larch-timber roof reaching nearly to wind-sculpted snowdrifts,
 * heavy stone hearth chimney, warm amber recessed mullioned windows, carved elk-antler
 * gable crown, covered side porch sheltering a wooden runner sled, stacked firewood, and snowshoes.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  lerpColorHex,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import { paint, strand } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'reg_alp_tundra_frost_sled_lodge';
const VS = 0.04;

const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'timber',
  'tile',
  'iron',
  'forged_metal',
  'fabric',
  'fur',
  'emissive_rune',
  'snow',
  'ice',
]);

function hash3(x, y, z, seed = 313) {
  let h = (
    Math.imul(x | 0, 374761393) +
    Math.imul(y | 0, 668265263) +
    Math.imul(z | 0, 2147483647) +
    Math.imul(seed | 0, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function clamp01(v) {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function buildGrid() {
  const dimX = 198;
  const dimY = 148;
  const dimZ = 164;

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });

  const foundationStone = paint('ashlar', 0x62676f, { courseH: 5, blockW: 10, mortar: true, variance: 0.045 });
  const chimneyXY = paint('ashlar', 0x767a82, { plane: 'xy', courseH: 5, blockW: 9, mortar: true, variance: 0.042 });
  const chimneyZY = paint('ashlar', 0x6b7078, { plane: 'zy', courseH: 5, blockW: 9, mortar: true, variance: 0.042 });
  const larchWallXY = paint('timber', 0x6e4729, { plane: 'xy', plankW: 5, plankLen: 26, variance: 0.045 });
  const larchWallZY = paint('timber', 0x603d22, { plane: 'zy', plankW: 5, plankLen: 26, variance: 0.045 });
  const darkBeam = paint('timber', 0x412918, { plane: 'xy', plankW: 3, plankLen: 30, mortar: false, variance: 0.03 });
  const deckPlank = paint('timber', 0x825937, { plane: 'xz', plankW: 3, plankLen: 22, grainAxis: 'z', variance: 0.038 });
  const cedarRoof = paint('tile', 0x4a3b34, { plane: 'zy', courseH: 4, blockW: 6, variance: 0.045 });
  const ironMetal = paint('metal', 0x3b424c, { variance: 0.035 });
  const forgedIron = paint('metal', 0x262a31, { variance: 0.03 });
  const woolBlanket = paint('silk', 0xa6352f, { variance: 0.04 });
  const leatherPack = paint('fur', 0x6a4326, { variance: 0.045 });

  const snowPalette = [0xd2dfec, 0xdee8f2, 0xe8f0f7, 0xf2f6fa];
  const snowPaint = (x, y, z) => {
    const w = 0.5 + 0.5 * Math.sin(Math.floor(x / 4) * 0.48 + Math.cos(Math.floor(z / 4) * 0.42) * 1.2);
    return snowPalette[Math.min(snowPalette.length - 1, Math.floor(w * snowPalette.length))];
  };
  const icePalette = [0x82b3d0, 0xa5cfe6, 0xc8e4f5];
  const icePaint = (x, y, z) => {
    const w = 0.5 + 0.5 * Math.sin(Math.floor(x / 2) * 0.42 + Math.floor(y / 2) * 0.34 - Math.floor(z / 2) * 0.38);
    return icePalette[Math.min(icePalette.length - 1, Math.floor(w * icePalette.length))];
  };

  // Spatial layout (target occupied: X 4..193 -> 7.60m, Z 4..158 -> 6.20m, Y 0..139 -> 5.60m)
  const lodgeCx = 76;
  const cabZ0 = 26;
  const cabZ1 = 136;
  const floorY = 10;

  // 1. Frost-sealed granite cobble foundation & curved snowdrifts wrapping lodge + porch
  for (let z = 4; z <= 158; z += 1) {
    for (let x = 4; x <= 193; x += 1) {
      const inLodge = x >= 22 && x <= 130 && z >= cabZ0 - 2 && z <= cabZ1 + 2;
      const inPorch = x >= 128 && x <= 186 && z >= cabZ0 + 4 && z <= cabZ1 - 2;
      if (inLodge || inPorch) {
        g.box(x, 0, z, x, floorY - 2, z, foundationStone, 'stone');
        if (inPorch) g.set(x, floorY - 1, z, deckPlank(x, floorY - 1, z), 'timber');
        else g.set(x, floorY - 1, z, 0x767c85, 'ashlar');
      } else {
        // Organic curved snowdrift apron spanning X 4..193, Z 4..158
        const dxL = x < 22 ? 22 - x : 0;
        const dxR = x > 186 ? x - 186 : 0;
        const dzN = z < cabZ0 - 2 ? (cabZ0 - 2) - z : 0;
        const dzS = z > cabZ1 + 2 ? z - (cabZ1 + 2) : 0;
        const edge = Math.hypot(dxL || dxR, dzN || dzS);
        const maxApron = 18 + Math.sin(z * 0.08 + x * 0.07) * 4;
        if (edge > maxApron) continue;

        const isPath = x >= 62 && x <= 90 && z > cabZ1 + 2;
        if (isPath) {
          g.set(x, 0, z, 0x6f757e, 'stone');
          if (Math.abs(x - 76) > 8 && hash3(x >> 1, 1, z >> 1, 17) > 0.35) {
            g.box(x, 1, z, x, 3, z, snowPaint, 'snow');
          }
          continue;
        }

        const rise = Math.round(clamp01(1 - edge / maxApron) * (x < 28 ? 17 : 10) + 2 * Math.sin(x * 0.12 - z * 0.1));
        for (let y = 0; y <= Math.max(0, rise); y += 1) {
          g.set(x, y, z, snowPaint(x, y, z), 'snow');
        }
      }
    }
  }

  // Dressed ashlar front threshold steps into lodge doorway
  g.box(62, 0, cabZ1 + 2, 90, 3, cabZ1 + 12, 0x7b818b, 'ashlar');
  g.box(64, 4, cabZ1 + 2, 88, 6, cabZ1 + 8, 0x888f99, 'ashlar');
  g.box(66, 7, cabZ1 + 2, 86, 9, cabZ1 + 4, 0x949ba5, 'ashlar');

  // 2. Main A-frame larch-timber lodge cabin walls (gable ends at Z = 26 and Z = 136)
  const roofPeakY = 124;
  const roofBaseY = 12;
  const halfSpanX = 64; // left eave x = 12, right main slope meets porch eave at x = 140

  for (let y = floorY; y <= roofPeakY - 4; y += 1) {
    const t = (y - roofBaseY) / (roofPeakY - roofBaseY);
    const maxDX = Math.max(0, Math.round((1 - Math.max(0, t)) * (halfSpanX - 10)));
    const xL = lodgeCx - maxDX;
    const xR = lodgeCx + maxDX;
    if (xL > xR) break;

    for (let x = xL; x <= xR; x += 1) {
      // Front & rear chinked timber gable walls
      g.set(x, y, cabZ0, larchWallXY(x, y, cabZ0), 'timber');
      g.set(x, y, cabZ0 + 1, larchWallXY(x, y, cabZ0 + 1), 'timber');
      g.set(x, y, cabZ1, larchWallXY(x, y, cabZ1), 'timber');
      g.set(x, y, cabZ1 - 1, larchWallXY(x, y, cabZ1 - 1), 'timber');
    }
    // Low frost-sealed stone knee walls underneath A-frame eaves (y = 10..26)
    if (y <= 26) {
      for (let z = cabZ0; z <= cabZ1; z += 1) {
        g.set(22, y, z, foundationStone(22, y, z), 'ashlar');
        g.set(23, y, z, foundationStone(23, y, z), 'ashlar');
        g.set(130, y, z, foundationStone(130, y, z), 'ashlar');
        g.set(129, y, z, foundationStone(129, y, z), 'ashlar');
      }
    }
  }
  // Exposed dark timber wall framing inside gable ends & interlocking notch posts
  for (const gz of [cabZ0, cabZ1]) {
    const sign = gz === cabZ1 ? 1 : -1;
    // Mid-height cross tie beam separating ground floor & attic gable
    g.box(38, 60, gz, 114, 63, gz + sign * 2, darkBeam, 'timber');
    g.box(74, 63, gz, 78, 114, gz + sign * 1, darkBeam, 'timber');
  }

  // Heavy recessed oak front doorway on +Z gable
  const doorCx = lodgeCx;
  g.box(doorCx - 11, floorY, cabZ1 - 1, doorCx + 11, 50, cabZ1 + 3, darkBeam, 'timber');
  g.clearBox(doorCx - 8, floorY, cabZ1 - 2, doorCx + 8, 46, cabZ1 + 3);
  g.box(doorCx - 8, floorY, cabZ1 - 2, doorCx + 8, 46, cabZ1 - 2, larchWallXY, 'timber');
  // Iron strap hinges, door studs & glowing warm lantern hanging beside door
  g.box(doorCx - 8, 19, cabZ1 - 1, doorCx + 3, 20, cabZ1 - 1, forgedIron, 'forged_metal');
  g.box(doorCx - 8, 37, cabZ1 - 1, doorCx + 3, 38, cabZ1 - 1, forgedIron, 'forged_metal');
  g.box(doorCx + 5, 27, cabZ1 - 1, doorCx + 6, 30, cabZ1 - 1, 0xb88f4c, 'iron');
  // Mini peaked doorway hood sheltering entrance from falling snow
  for (let s = 0; s < 7; s += 1) {
    g.box(doorCx - 13 + s, 50 + s, cabZ1 + 1, doorCx + 13 - s, 51 + s, cabZ1 + 10, cedarRoof, 'tile');
    g.box(doorCx - 12 + s, 52 + s, cabZ1 + 2, doorCx + 12 - s, 52 + s, cabZ1 + 10, snowPaint, 'snow');
  }
  // Doorway iron wall sconce lantern glowing warm amber
  g.box(doorCx + 12, 36, cabZ1 + 1, doorCx + 15, 38, cabZ1 + 5, forgedIron, 'forged_metal');
  g.box(doorCx + 13, 30, cabZ1 + 3, doorCx + 16, 35, cabZ1 + 6, 0xffc65c, 'emissive_rune');
  g.box(doorCx + 12, 29, cabZ1 + 2, doorCx + 17, 30, cabZ1 + 7, forgedIron, 'forged_metal');

  // Helper: recessed glowing warm amber windows with 6-connected sill backing & timber cross-mullions
  const addWindowZ = (wx, wy, wz, sign, wHalf = 6, h = 14) => {
    const backZ = wz - sign * 2;
    g.box(wx - wHalf - 2, wy - 2, backZ, wx + wHalf + 2, wy + h + 2, wz + sign * 2, darkBeam, 'timber');
    g.clearBox(wx - wHalf, wy, wz - sign * 1, wx + wHalf, wy + h, wz + sign * 2);
    for (let yy = wy; yy <= wy + h; yy += 1) {
      const band = yy < wy + 4 ? 0xf29f38 : yy < wy + 9 ? 0xffcb5c : 0xffe08a;
      for (let xx = wx - wHalf; xx <= wx + wHalf; xx += 1) {
        const edgeDim = (xx === wx - wHalf || xx === wx + wHalf) ? 0xe58a24 : band;
        g.set(xx, yy, backZ, edgeDim, 'emissive_rune');
        g.set(xx, yy, backZ - sign, 0x412918, 'timber');
      }
    }
    g.box(wx, wy, wz, wx, wy + h, wz + sign, darkBeam, 'timber');
    g.box(wx - wHalf, wy + Math.floor(h * 0.5), wz, wx + wHalf, wy + Math.floor(h * 0.5), wz + sign, darkBeam, 'timber');
    g.box(wx - wHalf - 3, wy - 2, backZ, wx + wHalf + 3, wy - 1, wz + sign * 3, darkBeam, 'timber');
    g.box(wx - wHalf - 3, wy + h + 1, backZ, wx + wHalf + 3, wy + h + 2, wz + sign * 3, darkBeam, 'timber');
    g.box(wx - wHalf - 2, wy + h + 3, wz + sign, wx + wHalf + 2, wy + h + 3, wz + sign * 3, snowPaint, 'snow');
  };

  // Front flanking windows, upper attic glowing gable window, rear hearth windows
  addWindowZ(50, 26, cabZ1, 1, 5, 13);
  addWindowZ(102, 26, cabZ1, 1, 5, 13);
  addWindowZ(lodgeCx, 72, cabZ1, 1, 7, 15);
  addWindowZ(52, 28, cabZ0, -1, 6, 14);
  addWindowZ(100, 28, cabZ0, -1, 6, 14);
  addWindowZ(lodgeCx, 72, cabZ0, -1, 6, 14);

  // 3. Steep snow-laden A-frame larch-timber roof reaching nearly down to snowdrifts
  const roofZ0 = cabZ0 - 10;
  const roofZ1 = cabZ1 + 10;

  for (let step = 0; step <= roofPeakY - roofBaseY; step += 1) {
    const t = step / (roofPeakY - roofBaseY);
    const y = roofBaseY + step;
    const dx = Math.round((1 - t) * halfSpanX);
    const xL = lodgeCx - dx;
    const xR = lodgeCx + dx;
    if (xL > xR) break;

    for (let z = roofZ0; z <= roofZ1; z += 1) {
      const isBarge = z <= roofZ0 + 2 || z >= roofZ1 - 2;
      const mat = isBarge ? 'timber' : 'tile';
      const colL = isBarge ? darkBeam(xL, y, z) : cedarRoof(xL, y, z);
      const colR = isBarge ? darkBeam(xR, y, z) : cedarRoof(xR, y, z);

      // Thick 4-vox stepped roof deck for dramatic alpine eaves
      for (let off = 0; off < 4; off += 1) {
        if (xL + off <= xR) g.set(xL + off, y, z, colL, mat);
        if (xR - off >= xL) g.set(xR - off, y, z, colR, mat);
      }

      // Sculpted pillowed thick snow blanket (4-7 vox) draped seamlessly down to ground snowdrifts!
      if (z >= roofZ0 + 2 && z <= roofZ1 - 2) {
        const billow = Math.sin(z * 0.14 + step * 0.09) + 0.5 * Math.cos(z * 0.25 - step * 0.12);
        const snowThickL = 3 + Math.round(clamp01(0.5 + billow * 0.35) * 3.5);
        const snowThickR = 2 + Math.round(clamp01(0.4 + billow * 0.3) * 3.2);
        for (let sy = 1; sy <= snowThickL; sy += 1) {
          if (xL - sy >= 4) g.set(xL - 1, y + sy, z, snowPaint(xL - 1, y + sy, z), 'snow');
          g.set(xL, y + sy, z, snowPaint(xL, y + sy, z), 'snow');
          if (sy <= 2 && xL + 1 <= xR) g.set(xL + 1, y + sy, z, snowPaint(xL + 1, y + sy, z), 'snow');
        }
        for (let sy = 1; sy <= snowThickR; sy += 1) {
          if (xR + 1 < dimX - 4) g.set(xR + 1, y + sy, z, snowPaint(xR + 1, y + sy, z), 'snow');
          g.set(xR, y + sy, z, snowPaint(xR, y + sy, z), 'snow');
          if (sy <= 2 && xR - 1 >= xL) g.set(xR - 1, y + sy, z, snowPaint(xR - 1, y + sy, z), 'snow');
        }
      }
    }
    if (xR - xL <= 3) {
      g.box(lodgeCx - 2, y, roofZ0 - 2, lodgeCx + 2, y + 3, roofZ1 + 2, darkBeam, 'timber');
      g.box(lodgeCx - 2, y + 4, roofZ0 + 3, lodgeCx + 2, y + 6, roofZ1 - 3, snowPaint, 'snow');
      break;
    }
  }

  // Heavy side snow-bank bridge fusing the bottom A-frame left eave smoothly into the snowdrifts
  for (let z = roofZ0 + 2; z <= roofZ1 - 2; z += 1) {
    g.box(6, 0, z, 20, 14, z, snowPaint, 'snow');
  }

  // Icicles dangling from front & rear overhanging gable verges
  for (let s = 12; s <= 102; s += 8) {
    const t = (s - roofBaseY) / (roofPeakY - roofBaseY);
    const dx = Math.round((1 - t) * halfSpanX);
    for (const side of [-1, 1]) {
      const ix = lodgeCx + side * dx;
      if (hash3(ix, s, roofZ1, 73) > 0.35) {
        const len = 3 + Math.floor(hash3(ix, s, roofZ1, 79) * 6);
        for (let d = 1; d <= len; d += 1) {
          g.set(ix, s - d, roofZ1 - 1, icePaint(ix, s - d, roofZ1), 'ice');
        }
      }
    }
  }

  // 4. Covered side porch (+X wing, x = 128..188) with cat-slide snow-laden roof & timber posts
  const porchZ0 = cabZ0 + 4;
  const porchZ1 = cabZ1 - 2;
  // Support posts seated on porch deck with diagonal knee braces
  for (const pz of [porchZ0 + 3, 64, 98, porchZ1 - 3]) {
    g.box(179, floorY, pz - 2, 184, 48, pz + 2, darkBeam, 'timber');
    strand(g, [[181, 36, pz], [166, 52, pz]], darkBeam, 1.3, 'timber');
    strand(g, [[181, 36, pz], [181, 46, pz + (pz < 80 ? 11 : -11)]], darkBeam, 1.1, 'timber');
  }
  // Cat-slide roof sloping gracefully down from main A-frame right face to porch eaves
  for (let x = 122; x <= 191; x += 1) {
    const t = (x - 122) / 69;
    const py = Math.round(64 - t * 20);
    for (let z = porchZ0 - 4; z <= porchZ1 + 4; z += 1) {
      const isBarge = z <= porchZ0 - 2 || z >= porchZ1 + 2;
      g.box(x, py, z, x, py + 2, z, isBarge ? darkBeam : cedarRoof, isBarge ? 'timber' : 'tile');
      if (!isBarge) {
        const snowH = 2 + Math.round(1.5 + Math.sin(z * 0.16 + x * 0.08));
        g.box(x, py + 3, z, x, py + 2 + snowH, z, snowPaint, 'snow');
      }
    }
    if (x === 190) {
      for (let z = porchZ0; z <= porchZ1; z += 7) {
        const len = 3 + Math.floor(hash3(190, py, z, 83) * 5);
        for (let d = 1; d <= len; d += 1) {
          g.set(190, py - d, z, icePaint(190, py - d, z), 'ice');
        }
      }
    }
  }
  // Front & back porch railing bars (leave front east entry open to pull sled out!)
  g.box(130, floorY + 13, porchZ0 + 2, 180, floorY + 15, porchZ0 + 4, darkBeam, 'timber');
  g.box(130, floorY + 7, porchZ0 + 2, 180, floorY + 9, porchZ0 + 4, darkBeam, 'timber');
  // Warm hanging porch lantern suspended from front porch beam above the runner sled
  for (let cy = 38; cy <= 50; cy += 1) g.set(162, cy, 118, forgedIron, 'forged_metal');
  g.box(159, 36, 115, 165, 38, 121, forgedIron, 'forged_metal');
  g.box(160, 30, 116, 164, 35, 120, 0xffca60, 'emissive_rune');
  g.box(159, 29, 115, 165, 30, 121, forgedIron, 'forged_metal');

  // 5. Heavy stone hearth chimney bursting up through the left slope (x = 22..44, z = 44..66)
  for (let y = 0; y <= 130; y += 1) {
    const t = y / 130;
    const pad = y < 48 ? 3 : y < 96 ? 1 : 0;
    g.box(22 - pad, y, 44 - pad, 44 + pad, y, 66 + pad, (y % 8 < 4 ? chimneyXY : chimneyZY), 'ashlar');
  }
  g.box(19, 128, 41, 47, 132, 69, 0x8f97a1, 'ashlar');
  g.box(22, 132, 44, 44, 135, 66, snowPaint, 'snow');
  // Forged iron spark arrestor crown cap
  g.box(25, 132, 47, 27, 138, 49, forgedIron, 'forged_metal');
  g.box(39, 132, 47, 41, 138, 49, forgedIron, 'forged_metal');
  g.box(25, 132, 61, 27, 138, 63, forgedIron, 'forged_metal');
  g.box(39, 132, 61, 41, 138, 63, forgedIron, 'forged_metal');
  g.box(23, 137, 45, 43, 139, 65, forgedIron, 'forged_metal');

  // 6. Carved elk-antler gable crown crowning the front +Z apex (reaching y = 139 = 5.60m!)
  const antZ = roofZ1 + 1;
  const antY = 104;
  // Carved timber shield boss holding antlers
  g.ellipsoid(lodgeCx, antY + 3, antZ, 6.5, 8.5, 3.0, darkBeam, 'timber');
  g.ellipsoid(lodgeCx, antY + 3, antZ + 2, 4.2, 5.8, 1.5, 0xb58d52, 'ashlar');
  // Symmetrical sweeping palmate antler beams & tines (warm bleached bone ashlar)
  const antlerCol = (x, y, z) => lerpColorHex(0xc2b296, 0xe8dfd0, clamp01((y - antY) / 34));
  for (const side of [-1, 1]) {
    // Primary sweeping main beam curling outward and upward to y = 138
    g.sculptTaperedSpine([
      { x: lodgeCx + side * 4, y: antY + 6, z: antZ + 1, rx: 1.9, ry: 1.9, rz: 1.9 },
      { x: lodgeCx + side * 14, y: antY + 12, z: antZ + 2, rx: 1.8, ry: 1.8, rz: 1.7 },
      { x: lodgeCx + side * 24, y: antY + 20, z: antZ + 3, rx: 1.5, ry: 1.7, rz: 1.4 },
      { x: lodgeCx + side * 29, y: antY + 31, z: antZ + 2, rx: 1.0, ry: 1.1, rz: 1.0 },
    ], { matKey: 'ashlar', stepsPerSeg: 10, colorFn: antlerCol });
    // Brow tine forward
    g.sculptCapsule(
      { x: lodgeCx + side * 10, y: antY + 10, z: antZ + 2 },
      { x: lodgeCx + side * 14, y: antY + 19, z: antZ + 7 },
      1.3, 0.7, { matKey: 'ashlar', colorFn: antlerCol }
    );
    // Mid royal tine arcing upward
    g.sculptCapsule(
      { x: lodgeCx + side * 19, y: antY + 16, z: antZ + 3 },
      { x: lodgeCx + side * 20, y: antY + 30, z: antZ + 5 },
      1.2, 0.7, { matKey: 'ashlar', colorFn: antlerCol }
    );
    // High crown fork reaching peak y = 139
    g.sculptCapsule(
      { x: lodgeCx + side * 24, y: antY + 22, z: antZ + 3 },
      { x: lodgeCx + side * 23, y: antY + 35, z: antZ + 1 },
      1.1, 0.65, { matKey: 'ashlar', colorFn: antlerCol }
    );
    // Outer sweeping spur tine
    g.sculptCapsule(
      { x: lodgeCx + side * 26, y: antY + 24, z: antZ + 2 },
      { x: lodgeCx + side * 34, y: antY + 30, z: antZ + 1 },
      1.0, 0.6, { matKey: 'ashlar', colorFn: antlerCol }
    );
  }

  // 7. Porch storytelling props: wooden runner sled, stacked firewood & leaning snowshoes!
  // 7a. Wooden runner sled (x = 148..172, z = 72..126)
  for (const rx of [151, 169]) {
    // Iron ground wear shoe resting flat on porch deck (y = floorY)
    g.box(rx, floorY, 74, rx + 1, floorY, 118, ironMetal, 'iron');
    // Curved ash/larch ski runner bending dramatically upward at front (+Z)
    g.box(rx, floorY + 1, 74, rx + 1, floorY + 2, 117, 0x8f643e, 'timber');
    strand(g, [[rx, floorY + 2, 116], [rx, floorY + 6, 123], [rx, floorY + 11, 126], [rx, floorY + 13, 121]], 0x8f643e, 0.75, 'timber');
    // 3 vertical riser stanchions per runner
    for (const sz of [78, 96, 112]) {
      g.box(rx, floorY + 3, sz, rx + 1, floorY + 8, sz + 1, darkBeam, 'timber');
    }
  }
  // Cross bolsters & slatted wooden sled deck
  for (const sz of [78, 96, 112]) {
    g.box(150, floorY + 8, sz, 171, floorY + 9, sz + 2, darkBeam, 'timber');
  }
  for (let x = 149; x <= 171; x += 3) {
    g.box(x, floorY + 10, 74, x + 1, floorY + 10, 118, deckPlank, 'timber');
  }
  // Side rail handle bars curving back from upturned runners
  for (const rx of [149, 170]) {
    strand(g, [[rx, floorY + 12, 120], [rx, floorY + 14, 112], [rx, floorY + 14, 75]], darkBeam, 0.65, 'timber');
  }
  // Rolled crimson wool blanket & strapped leather expedition pack on sled deck
  g.ellipsoid(160, floorY + 13, 99, 8.2, 3.6, 8.6, woolBlanket, 'fabric');
  g.box(154, floorY + 11, 79, 166, floorY + 17, 91, leatherPack, 'fur');
  g.box(156, floorY + 11, 84, 164, floorY + 18, 86, forgedIron, 'forged_metal');

  // 7b. Stacked split firewood rack nestled under rear porch eaves (x = 132..152, z = 34..62)
  g.box(132, floorY, 34, 150, floorY + 1, 62, darkBeam, 'timber');
  g.box(133, floorY + 1, 34, 135, floorY + 24, 36, darkBeam, 'timber');
  g.box(147, floorY + 1, 34, 149, floorY + 24, 36, darkBeam, 'timber');
  for (let row = 0; row < 4; row += 1) {
    const ly = floorY + 4 + row * 5;
    for (let col = 0; col < 5; col += 1) {
      const lz = 39 + col * 5 + ((row & 1) ? 2 : 0);
      if (lz > 60) continue;
      g.box(134, ly - 1, lz - 1, 148, ly + 2, lz + 2, (x, y, z) => (
        x === 148 || x === 134 ? 0xb89668 : 0x5c3c24
      ), 'timber');
    }
  }

  // 7c. Pair of leaning teardrop wooden snowshoes resting against lodge wall near porch corner
  for (const [sx, tilt] of [[135, 0], [142, 1]]) {
    for (let i = 0; i <= 20; i += 1) {
      const t = i / 20;
      const y = floorY + 1 + i;
      const z = 122 - Math.round(t * 7) + tilt;
      const w = Math.max(0.8, Math.sin(t * Math.PI) * 3.0);
      g.set(sx - Math.round(w), y, z, 0x8d6338, 'timber');
      g.set(sx + Math.round(w), y, z, 0x8d6338, 'timber');
      // Crisscross rawhide webbing
      if (i % 3 === 0 && i > 2 && i < 18) {
        g.box(sx - Math.round(w) + 1, y, z, sx + Math.round(w) - 1, y, z, 0xcab48e, 'fur');
      }
      if (i === 0 || i === 20) {
        g.box(sx - 1, y, z, sx + 1, y, z, 0x8d6338, 'timber');
      }
    }
  }

  g.pruneFloatingVoxels({ policy: 'ground' });
  return g;
}

export const entry = {
  id: entryId,
  name: 'Tundra Frost-Sealed Sled Lodge',
  category: 'building',
  voxelSizeMeters: VS,
  atomicSpec: Object.freeze({
    voxelSizeMeters: VS,
    style: 'alpine_frost_sled_lodge',
  }),
  buildVisual: build,
  build,
};

export function build(ctx = {}) {
  const g = buildGrid();
  return buildCraftAssetHandle(entryId, g, {
    lodLevel: ctx.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
}

export const buildVisual = build;
export const entries = [entry];
export default build;
