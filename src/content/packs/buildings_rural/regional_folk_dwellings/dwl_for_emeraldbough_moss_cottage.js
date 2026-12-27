/**
 * @file src/content/packs/buildings_rural/regional_folk_dwellings/dwl_for_emeraldbough_moss_cottage.js
 * Emeraldbough Storybook Woodland Moss Cottage (`ancient_dense_pinewood`).
 *
 * Sculpted at VS = 0.05m (20 voxels per meter, 6.60m x 5.40m x 5.40m tall):
 * - Rounded mossy river-cobble fieldstone foundation & winding stepping-stone front garden path
 * - Warm buttermilk-cream wattle plaster walls framed by dark aged-oak half-timber studs & braces
 * - Gently curved bell-cast mossy shingle roof blanketed in organic multi-tone emerald moss pillows
 * - Iconic round oak hobbit-style recessed casement windows with radial mullions & glowing warm glass
 * - Charming arched round-topped emerald-oak front door with iron straps & brass ring latch
 * - Blooming cedar window flower boxes packed with dark soil, trailing ivy & storybook blossoms
 * - Climbing ivy arched timber porch supporting woody vine stems, lush canopy & brass garden lantern
 * - Crooked battered fieldstone chimney rising cleanly to 5.40m + detailed rear potting bench nook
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

export const entryId = 'dwl_for_emeraldbough_moss_cottage';
export const VOXEL_SIZE_METERS = 0.05;
export const BIOME_ID = 'ancient_dense_pinewood';
export const ATLAS_BELT_ID = 'eastmere_woods';
export const POLITY_ID = 'concord_emerald_bough';

export const MATERIAL_KEYS = Object.freeze([
  'soil',
  'stone',
  'ashlar',
  'plaster',
  'timber',
  'endgrain',
  'tile',
  'foliage',
  'iron',
  'brass',
  'glass',
  'emissive_rune',
]);

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function hash2(x, z, seed = 41) {
  let h = (Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function drawLine6(g, x0, y0, z0, x1, y1, z1, colorOrFn, matKey, radius = 0.6) {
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

/**
 * Iconic storybook circular oak hobbit-style casement window recessed into wall along Z.
 */
function addRoundWindowZ(g, cx, cy, wz, sign, outerR, oakFn, glassFn, glowFn) {
  const innerR = outerR - 2.3;
  const backZ = wz - sign * 2;
  const ir = Math.ceil(outerR + 0.5);

  // Carved circular oak outer casing
  for (let dy = -ir; dy <= ir; dy += 1) {
    for (let dx = -ir; dx <= ir; dx += 1) {
      const d = Math.hypot(dx, dy);
      if (d <= outerR && d > innerR - 0.5) {
        g.box(cx + dx, cy + dy, backZ, cx + dx, cy + dy, wz + sign * 2, oakFn, 'timber');
      } else if (d <= innerR - 0.5) {
        // Carve recessed interior opening and back with warm honey glow + clear glass
        g.clearBox(cx + dx, cy + dy, wz - sign * 1, cx + dx, cy + dy, wz + sign * 2);
        g.set(cx + dx, cy + dy, backZ, glowFn(cx + dx, cy + dy, backZ), 'emissive_rune');
        g.set(cx + dx, cy + dy, wz - sign * 1, glassFn(cx + dx, cy + dy, wz), 'glass');
      }
    }
  }
  // Crisp radial cross oak mullions inside the circular casement
  g.box(cx, cy - Math.floor(innerR), wz, cx, cy + Math.floor(innerR), wz, oakFn, 'timber');
  g.box(cx - Math.floor(innerR), cy, wz, cx + Math.floor(innerR), cy, wz, oakFn, 'timber');
}

/**
 * Blooming cedar window flower box filled with forest soil, trailing ivy & colorful blossoms.
 */
function addFlowerBoxZ(g, cx, yTop, wz, sign, halfW, woodFn, soilFn, ivyFn, seedBase = 11) {
  const z0 = Math.min(wz + sign * 1, wz + sign * 5);
  const z1 = Math.max(wz + sign * 1, wz + sign * 5);
  // Carved timber planter trough anchored straight against the masonry/plaster wall
  g.box(cx - halfW, yTop - 4, z0, cx + halfW, yTop, z1, woodFn, 'timber');
  g.box(cx - halfW + 1, yTop, z0 + (sign > 0 ? 0 : 1), cx + halfW - 1, yTop + 1, z1 - (sign > 0 ? 1 : 0), soilFn, 'soil');

  const blossomCols = [0xe86b7f, 0xf2ba49, 0xa87de8, 0xf08c54, 0xf5d7de];
  for (let x = cx - halfW + 1; x <= cx + halfW - 1; x += 1) {
    const h = hash2(x, yTop, seedBase);
    const mz = wz + sign * 3;
    // Lush mounded foliage bed
    g.box(x, yTop + 1, mz - 1, x, yTop + (h > 0.45 ? 3 : 2), mz + 1, ivyFn, 'foliage');
    // Colorful storybook wildflower clusters
    if (h > 0.62) {
      const col = blossomCols[Math.floor(hash2(x, seedBase, 37) * blossomCols.length)];
      g.set(x, yTop + 4, mz, col, 'foliage');
      g.set(x, yTop + 3, mz + sign * 1, col, 'foliage');
    }
    // Delicate trailing ivy tendrils draping down front box edge
    if ((x - cx) % 3 === 0) {
      const drop = 2 + Math.floor(hash2(x, z1, 53) * 4);
      g.box(x, yTop - drop, wz + sign * 5, x, yTop + 1, wz + sign * 5, ivyFn, 'foliage');
    }
  }
}

function buildGrid() {
  // Occupied target bounds: X = 4..135 (132 vox = 6.60m), Z = 4..111 (108 vox = 5.40m), Y = 0..107 (108 vox = 5.40m)
  const dimX = 140;
  const dimY = 112;
  const dimZ = 116;

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  // Storybook woodland painters: mossy fieldstone, cream wattle plaster, dark aged oak, warm shingles & lush moss
  const forestSoil = paint('plaster', 0x4b3b29, { plane: 'xz', variance: 0.08 });
  const fieldstoneXY = paint('ashlar', 0x767a72, { plane: 'xy', courseH: 4, blockW: 7, mortar: true, variance: 0.09 });
  const fieldstoneZY = paint('ashlar', 0x6c7068, { plane: 'zy', courseH: 4, blockW: 7, mortar: true, variance: 0.09 });
  const flagstoneXZ = paint('ashlar', 0x8f8f82, { plane: 'xz', blockW: 8, blockD: 7, mortar: true, variance: 0.08 });
  const plasterXY = paint('plaster', 0xddd2b8, { plane: 'xy', variance: 0.05 });
  const plasterZY = paint('plaster', 0xd4c9ae, { plane: 'zy', variance: 0.05 });

  const agedOak = paint('timber', 0x4b3422, { plane: 'xy', plankW: 3, plankLen: 20, variance: 0.06 });
  const agedOakZY = paint('timber', 0x442f1e, { plane: 'zy', plankW: 3, plankLen: 20, variance: 0.06 });
  const cedarBox = paint('timber', 0x785334, { plane: 'xy', plankW: 3, plankLen: 14, variance: 0.06 });
  const hobbitDoor = paint('timber', 0x3b6e44, { plane: 'xy', plankW: 4, plankLen: 18, variance: 0.05 });
  const oakEndgrain = paint('endgrain', 0x9b7a52, { variance: 0.08 });

  const warmShingle = (x, y, z) => {
    const row = Math.floor(y / 2);
    const col = Math.floor((x + (row & 1) * 3) / 6);
    const base = lerpColorHex(0x6c4c33, 0x8d6341, hash2(col, row, 29));
    return (y % 2 === 0) ? shadeColorHex(base, 0.84) : base;
  };
  const mossPillows = (x, y, z) => {
    const w = Math.sin(x * 0.16 + z * 0.13) + Math.cos(x * 0.11 - z * 0.19);
    if (w > 0.75) return 0x76aa4c;
    if (w > 0.05) return 0x4e8238;
    if (w > -0.7) return 0x38612b;
    return 0x2b4a22;
  };
  const ivyLeaf = (x, y, z) => {
    const w = Math.sin(x * 0.25 + y * 0.2) + Math.cos(z * 0.22 - y * 0.18);
    if (w > 0.65) return 0x629e4a;
    if (w > -0.15) return 0x3f7836;
    return 0x2b5727;
  };

  const darkIron = paint('metal', 0x2f3532, { variance: 0.06 });
  const warmBrass = paint('metal', 0xd6ad52, { variance: 0.06 });
  const clearGlass = (x, y, z) => ((x + y + z) & 1) === 0 ? 0xf2ebd4 : 0xdccfa8;
  const honeyGlow = (x, y, z) => (y % 4 < 2 ? 0xffe49c : 0xffb84a);

  // Cottage core footprint: X = 22..118 (97 vox), Z = 18..82 (65 vox), cz = 50
  // Curved eaves overhang to X = 8..131, Z = 6..96
  // Climbing ivy porch + garden path extend to Z = 111
  // Crooked chimney hugs left gable X = 4..22
  const cX0 = 22;
  const cX1 = 118;
  const cZ0 = 18;
  const cZ1 = 82;
  const cz = 50;
  const floorY = 6;
  const stoneTopY = 20;
  const eaveY = 56;
  const ridgeY = 98;

  // 1. Organic Forest Garden Apron, Turf Cushions & Stepping-Stone Path (X = 4..135, Z = 4..111)
  for (let z = 4; z <= 111; z += 1) {
    for (let x = 4; x <= 135; x += 1) {
      const inCore = x >= cX0 - 4 && x <= cX1 + 4 && z >= cZ0 - 4 && z <= cZ1 + 4;
      const inPorch = x >= 52 && x <= 88 && z >= cZ1 && z <= 110;
      const nearEdge = Math.hypot(
        Math.max(0, cX0 - 4 - x, x - (cX1 + 4)),
        Math.max(0, cZ0 - 4 - z, z - (cZ1 + 4))
      );
      if (!inCore && !inPorch && nearEdge > 16 + Math.sin(x * 0.14 + z * 0.12) * 3) continue;

      if (inCore) {
        g.box(x, 0, z, x, floorY - 1, z, fieldstoneXY, 'stone');
      } else if (inPorch) {
        g.box(x, 0, z, x, 3, z, flagstoneXZ, 'ashlar');
      } else {
        const isMoss = hash2(x >> 1, z >> 1, 19) > 0.32;
        g.box(x, 0, z, x, 1, z, isMoss ? mossPillows : forestSoil, isMoss ? 'foliage' : 'soil');
      }
    }
  }
  // Exact low garden edging stones / mossy boulders pinning bounds X = 4..135, Z = 4..111
  g.ellipsoid(11, 2, 48, 7.0, 3.2, 7.0, fieldstoneXY, 'stone');
  g.ellipsoid(129, 2, 52, 6.0, 3.0, 7.0, fieldstoneZY, 'stone');
  g.box(58, 0, 100, 82, 2, 111, flagstoneXZ, 'ashlar');
  g.box(46, 0, 4, 92, 2, 15, mossPillows, 'foliage');
  // Winding organic stepping stones along front garden approach
  for (const [sx, sz, rx] of [[70, 99, 7], [68, 107, 6], [76, 105, 4]]) {
    g.ellipsoid(sx, 2, sz, rx, 1.0, 3.8, flagstoneXZ, 'ashlar');
  }

  // 2. Rounded Fieldstone Sockle & Cream Half-Timber Plaster Walls
  for (let y = floorY; y <= eaveY; y += 1) {
    const isStone = y <= stoneTopY;
    for (let x = cX0; x <= cX1; x += 1) {
      g.box(x, y, cZ0, x, y, cZ0 + 2, isStone ? fieldstoneXY : plasterXY, isStone ? 'stone' : 'plaster');
      g.box(x, y, cZ1 - 2, x, y, cZ1, isStone ? fieldstoneXY : plasterXY, isStone ? 'stone' : 'plaster');
    }
    for (let z = cZ0; z <= cZ1; z += 1) {
      g.box(cX0, y, z, cX0 + 2, y, z, isStone ? fieldstoneZY : plasterZY, isStone ? 'stone' : 'plaster');
      g.box(cX1 - 2, y, z, cX1, y, z, isStone ? fieldstoneZY : plasterZY, isStone ? 'stone' : 'plaster');
    }
  }
  // Solid cottage floor & slight fieldstone footing collar
  g.box(cX0 + 2, floorY, cZ0 + 2, cX1 - 2, floorY + 1, cZ1 - 2, cedarBox, 'timber');
  g.box(cX0 - 1, stoneTopY - 1, cZ0 - 1, cX1 + 1, stoneTopY, cZ1 + 1, agedOak, 'timber');

  // Half-timber dark aged-oak posts, horizontal belt rail & diagonal tension braces!
  const postXs = [cX0, 42, 58, 82, 98, cX1];
  for (const px of postXs) {
    g.box(px - 1, stoneTopY, cZ1 - 1, px + 1, eaveY, cZ1 + 1, agedOak, 'timber');
    g.box(px - 1, stoneTopY, cZ0 - 1, px + 1, eaveY, cZ0 + 1, agedOak, 'timber');
  }
  for (const pz of [cZ0, 38, 62, cZ1]) {
    g.box(cX0 - 1, stoneTopY, pz - 1, cX0 + 1, eaveY, pz + 1, agedOakZY, 'timber');
    g.box(cX1 - 1, stoneTopY, pz - 1, cX1 + 1, eaveY, pz + 1, agedOakZY, 'timber');
  }
  // Horizontal mid-rail bressummer & top wall-plate beams
  g.box(cX0 - 1, 38, cZ1, cX1 + 1, 40, cZ1 + 1, agedOak, 'timber');
  g.box(cX0 - 1, 38, cZ0 - 1, cX1 + 1, 40, cZ0, agedOak, 'timber');
  g.box(cX0 - 1, 54, cZ1, cX1 + 1, 56, cZ1 + 1, agedOak, 'timber');
  g.box(cX0 - 1, 54, cZ0 - 1, cX1 + 1, 56, cZ0, agedOak, 'timber');
  // Classic curved diagonal half-timber braces flanking corners
  drawLine6(g, cX0 + 2, 40, cZ1 + 1, cX0 + 14, 54, cZ1 + 1, agedOak, 'timber', 0.9);
  drawLine6(g, cX1 - 2, 40, cZ1 + 1, cX1 - 14, 54, cZ1 + 1, agedOak, 'timber', 0.9);
  drawLine6(g, cX0 + 2, 40, cZ0 - 1, cX0 + 14, 54, cZ0 - 1, agedOak, 'timber', 0.9);
  drawLine6(g, cX1 - 2, 40, cZ0 - 1, cX1 - 14, 54, cZ0 - 1, agedOak, 'timber', 0.9);

  // Gable plaster & timber framing triangles on -X (cX0) and +X (cX1) tucked cleanly beneath curved roof saddle
  const roofCurveY = (dzAbs) => {
    const u = clamp(dzAbs / 44, 0, 1);
    // Bell-cast graceful storybook flare: steep upper pitch gently curving out near eaves!
    return Math.round(ridgeY - Math.pow(u, 0.80) * (ridgeY - eaveY + 8) - Math.pow(u, 2.8) * 3);
  };
  for (let z = cZ0; z <= cZ1; z += 1) {
    const maxY = roofCurveY(Math.abs(z - cz)) - 3;
    for (let y = eaveY + 1; y <= maxY; y += 1) {
      g.box(cX0, y, z, cX0 + 2, y, z, plasterZY, 'plaster');
      g.box(cX1 - 2, y, z, cX1, y, z, plasterZY, 'plaster');
    }
  }
  // Vertical gable king-post timber framing on east & west peaks
  g.box(cX1, 56, cz - 1, cX1 + 1, ridgeY - 6, cz + 1, agedOakZY, 'timber');
  g.box(cX0 - 1, 56, cz - 1, cX0, ridgeY - 6, cz + 1, agedOakZY, 'timber');

  // 3. Round-Topped Hobbit-Style Emerald-Oak Front Door (+Z, 19 vox = 0.95m clear opening) & Round Casement Windows!
  const doorCx = 70;
  // Thick curved fieldstone & aged-oak arch portal
  for (let y = floorY; y <= 40; y += 1) {
    for (let dx = -12; dx <= 12; dx += 1) {
      const inArch = y <= 29 || Math.hypot(dx, y - 29) <= 12.2;
      if (!inArch) continue;
      const inDoor = y <= 29 ? Math.abs(dx) <= 9 : Math.hypot(dx, y - 29) <= 9.5;
      if (inDoor) {
        g.clearBox(doorCx + dx, y, cZ1 - 1, doorCx + dx, y, cZ1 + 2);
        g.set(doorCx + dx, y, cZ1 - 1, hobbitDoor(doorCx + dx, y, cZ1), 'timber');
      } else {
        g.box(doorCx + dx, y, cZ1 - 1, doorCx + dx, y, cZ1 + 2, fieldstoneXY, 'ashlar');
      }
    }
  }
  // Iron curved strap hinges & round centered brass hobbit doorknob
  g.box(doorCx - 9, 16, cZ1, doorCx - 1, 17, cZ1, darkIron, 'iron');
  g.box(doorCx - 9, 27, cZ1, doorCx - 1, 28, cZ1, darkIron, 'iron');
  g.ellipsoid(doorCx + 4, 21, cZ1, 1.4, 1.4, 0.8, warmBrass, 'brass');
  // Small glowing round hobbit porthole window inside upper door!
  for (let dy = -2; dy <= 2; dy += 1) {
    for (let dx = -2; dx <= 2; dx += 1) {
      if (Math.hypot(dx, dy) <= 2.3) {
        g.set(doorCx + dx, 31 + dy, cZ1 - 1, clearGlass(dx, dy, 0), 'glass');
        g.set(doorCx + dx, 31 + dy, cZ1 - 2, honeyGlow(dx, dy, 0), 'emissive_rune');
      }
    }
  }

  // Iconic Round Oak Casement Windows + Blooming Flower Boxes!
  addRoundWindowZ(g, 39, 34, cZ1, 1, 8.8, agedOak, clearGlass, honeyGlow);
  addFlowerBoxZ(g, 39, 24, cZ1, 1, 8, cedarBox, forestSoil, ivyLeaf, 17);
  addRoundWindowZ(g, 101, 34, cZ1, 1, 8.8, agedOak, clearGlass, honeyGlow);
  addFlowerBoxZ(g, 101, 24, cZ1, 1, 8, cedarBox, forestSoil, ivyLeaf, 29);

  // Rear round pantry & bedroom windows + flower boxes
  addRoundWindowZ(g, 42, 34, cZ0, -1, 8.2, agedOak, clearGlass, honeyGlow);
  addFlowerBoxZ(g, 42, 24, cZ0, -1, 7, cedarBox, forestSoil, ivyLeaf, 43);
  addRoundWindowZ(g, 98, 34, cZ0, -1, 8.2, agedOak, clearGlass, honeyGlow);
  addFlowerBoxZ(g, 98, 24, cZ0, -1, 7, cedarBox, forestSoil, ivyLeaf, 57);

  // East gable round attic window glowing warmly out toward the woodland trail!
  for (let dy = -7; dy <= 7; dy += 1) {
    for (let dz = -7; dz <= 7; dz += 1) {
      const d = Math.hypot(dz, dy);
      if (d <= 7.2 && d > 5.0) g.box(cX1 - 1, 66 + dy, cz + dz, cX1 + 2, 66 + dy, cz + dz, agedOakZY, 'timber');
      else if (d <= 5.0) {
        g.clearBox(cX1 - 1, 66 + dy, cz + dz, cX1 + 2, 66 + dy, cz + dz);
        g.set(cX1 - 2, 66 + dy, cz + dz, honeyGlow(cX1, dy, dz), 'emissive_rune');
        g.set(cX1 - 1, 66 + dy, cz + dz, clearGlass(cX1, dy, dz), 'glass');
      }
    }
  }
  g.box(cX1, 61, cz, cX1, 71, cz, agedOakZY, 'timber');
  g.box(cX1, 66, cz - 5, cX1, 66, cz + 5, agedOakZY, 'timber');
  // Ground-floor east side window framed cleanly above rear potting bench
  for (let dy = -6; dy <= 6; dy += 1) {
    for (let dz = -6; dz <= 6; dz += 1) {
      const d = Math.hypot(dz, dy);
      if (d <= 6.2 && d > 4.2) g.box(cX1 - 1, 36 + dy, cz + dz, cX1 + 2, 36 + dy, cz + dz, agedOakZY, 'timber');
      else if (d <= 4.2) {
        g.clearBox(cX1 - 1, 36 + dy, cz + dz, cX1 + 2, 36 + dy, cz + dz);
        g.set(cX1 - 2, 36 + dy, cz + dz, honeyGlow(cX1, dy, dz), 'emissive_rune');
        g.set(cX1 - 1, 36 + dy, cz + dz, clearGlass(cX1, dy, dz), 'glass');
      }
    }
  }
  g.box(cX1, 32, cz, cX1, 40, cz, agedOakZY, 'timber');
  g.box(cX1, 36, cz - 4, cX1, 36, cz + 4, agedOakZY, 'timber');

  // 4. Climbing Ivy Arched Timber Porch (+Z entrance, X = 56..84, Z = 82..98)
  const pX0 = 56;
  const pX1 = 84;
  const pZ1 = 98;
  // Grounded stone post pedestals & thick curved oak posts
  for (const px of [pX0, pX1]) {
    g.box(px - 2, 3, pZ1 - 2, px + 2, 10, pZ1 + 2, fieldstoneXY, 'stone');
    g.box(px - 1, 10, pZ1 - 1, px + 1, 44, pZ1 + 1, agedOak, 'timber');
    // Longitudinal porch tie-beams welded straight back into cottage wall
    g.box(px - 1, 42, cZ1 - 1, px + 1, 45, pZ1 + 1, agedOak, 'timber');
  }
  // Curved oak arched entrance lintel framing front porch
  for (let x = pX0; x <= pX1; x += 1) {
    const t = (x - doorCx) / 14;
    const archY = Math.round(42 + (1 - t * t) * 4);
    g.box(x, archY, pZ1 - 1, x, archY + 3, pZ1 + 1, agedOak, 'timber');
  }
  // Gently pitched mossy shingle porch canopy roof
  for (let z = cZ1; z <= pZ1 + 4; z += 1) {
    const t = (z - cZ1) / (pZ1 + 4 - cZ1);
    const ry = Math.round(54 - Math.pow(t, 0.9) * 11);
    g.box(pX0 - 4, ry, z, pX1 + 4, ry + 2, z, warmShingle, 'tile');
    // Lush draped moss pillows crowning the porch roof edges
    if (z >= cZ1 + 2 && z <= pZ1 + 2) {
      g.box(pX0 - 3, ry + 3, z, pX0 + 8, ry + 4, z, mossPillows, 'foliage');
      g.box(pX1 - 8, ry + 3, z, pX1 + 3, ry + 4, z, mossPillows, 'foliage');
      if (hash2(doorCx, z, 79) > 0.35) {
        g.box(doorCx - 7, ry + 3, z, doorCx + 7, ry + 3, z, mossPillows, 'foliage');
      }
    }
  }
  // Gnarled woody climbing ivy vine spiraling up west porch post & blanketing front arch with emerald leaves!
  const vinePts = [
    [pX0 - 2, 4, pZ1 + 1],
    [pX0 - 2, 16, pZ1 + 2],
    [pX0 + 1, 28, pZ1 + 2],
    [pX0, 41, pZ1 + 2],
    [pX0 + 8, 46, pZ1 + 2],
    [doorCx, 48, pZ1 + 2],
    [pX1 - 7, 46, pZ1 + 2],
    [pX1 + 1, 41, pZ1 + 2],
  ];
  for (let i = 0; i < vinePts.length - 1; i += 1) {
    drawLine6(g, ...vinePts[i], ...vinePts[i + 1], shadeColorHex(0x543c28, 0.94), 'timber', 0.65);
  }
  // Rich asymmetric climbing ivy leaf clusters + delicate wildflower blossoms
  const ivyClusters = [
    [pX0 - 2, 16, pZ1 + 2, 3.0],
    [pX0 + 1, 29, pZ1 + 2, 3.4],
    [pX0, 41, pZ1 + 2, 4.0],
    [pX0 + 7, 47, pZ1 + 2, 3.6],
    [doorCx, 49, pZ1 + 2, 3.4],
    [pX1 - 7, 47, pZ1 + 2, 3.8],
    [pX1 + 1, 41, pZ1 + 2, 3.6],
    [pX1 + 1, 28, pZ1 + 2, 2.8],
  ];
  for (const [ix, iy, iz, r] of ivyClusters) {
    g.ellipsoid(ix, iy, iz, r, r * 0.72, 2.4, ivyLeaf, 'foliage');
    if (r >= 3.4) {
      g.set(ix + 1, iy, iz + 2, ix < doorCx ? 0xf2ba49 : 0xe86b7f, 'foliage');
      g.set(ix - 1, iy + 1, iz + 2, 0xf5d7de, 'foliage');
    }
  }
  // Hanging brass woodland lantern beneath porch front arch right corner
  drawLine6(g, pX1 - 3, 44, pZ1, pX1 - 3, 36, pZ1, darkIron, 'iron', 0.4);
  g.box(pX1 - 5, 35, pZ1 - 2, pX1 - 1, 36, pZ1 + 2, warmBrass, 'brass');
  g.box(pX1 - 4, 29, pZ1 - 1, pX1 - 2, 34, pZ1 + 1, honeyGlow, 'emissive_rune');
  g.box(pX1 - 5, 28, pZ1 - 2, pX1 - 1, 29, pZ1 + 2, warmBrass, 'brass');

  // 5. Gently Curved Bell-Cast Mossy Shingle Roof (X = 12..128, Z = 6..94)
  const rX0 = 12;
  const rX1 = 128;
  for (let z = 6; z <= 94; z += 1) {
    const dzAbs = Math.abs(z - cz);
    const baseRy = roofCurveY(dzAbs);
    for (let x = rX0; x <= rX1; x += 1) {
      // Gentle whimsical storybook ridge saddle dip in center of roof!
      const ridgeDip = Math.round(Math.sin(((x - rX0) / (rX1 - rX0)) * Math.PI) * 3.0);
      const ry = baseRy - (dzAbs < 20 ? ridgeDip : Math.round(ridgeDip * 0.4));
      const isBarge = x <= rX0 + 2 || x >= rX1 - 2;
      const mat = isBarge ? 'timber' : 'tile';
      const fn = isBarge ? agedOak : warmShingle;
      g.box(x, ry - 3, z, x, ry, z, fn, mat);

      // Organic domain-warped woodland moss blankets clustering naturally along eaves, north slope & ridge saddle (zero polka dots!)
      if (!isBarge) {
        const warpX = x + Math.sin(z * 0.09) * 14 + Math.cos(z * 0.05) * 8;
        const warpZ = z + Math.sin(x * 0.075) * 9;
        const eaveHug = clamp((dzAbs - 28) / 14, 0, 1) * 0.55;
        const ridgeHug = clamp((10 - dzAbs) / 10, 0, 1) * 0.42;
        const chimneyHug = clamp(1 - (x - rX0) / 36, 0, 1) * 0.35;
        const northBias = z < cz ? 0.38 : 0.05;
        const sweep =
          Math.sin(warpX * 0.055) * 0.42 +
          Math.cos(warpZ * 0.075 + warpX * 0.025) * 0.34 +
          Math.sin(warpX * 0.14 - warpZ * 0.11) * 0.16;
        const score = sweep + eaveHug + ridgeHug + chimneyHug + northBias;
        if (score > 0.34) {
          const mThick = score > 1.05 ? 3 : 2;
          g.box(x, ry + 1, z, x, ry + mThick, z, mossPillows, 'foliage');
        }
      }
    }
  }
  // Curled dark-oak storybook ridge roll beam
  for (let x = rX0; x <= rX1; x += 1) {
    const ridgeDip = Math.round(Math.sin(((x - rX0) / (rX1 - rX0)) * Math.PI) * 3.0);
    g.box(x, ridgeY - ridgeDip, cz - 2, x, ridgeY - ridgeDip + 3, cz + 2, agedOak, 'timber');
    if (x > rX0 + 4 && x < rX1 - 4 && hash2(x >> 2, cz, 97) > 0.4) {
      g.box(x, ridgeY - ridgeDip + 4, cz - 1, x, ridgeY - ridgeDip + 5, cz + 1, mossPillows, 'foliage');
    }
  }
  // Curved upturned timber gable bargeboard peaks at east & west ridge ends
  g.box(rX0, ridgeY + 2, cz - 2, rX0 + 3, ridgeY + 6, cz + 2, agedOak, 'timber');
  g.box(rX1 - 3, ridgeY + 2, cz - 2, rX1, ridgeY + 6, cz + 2, agedOak, 'timber');

  // 6. Crooked Battered Fieldstone Chimney (-X gable wall, reaching exact y = 107 = 5.40m!)
  for (let y = 0; y <= 98; y += 1) {
    const leanX = Math.round(Math.sin((y / 98) * Math.PI) * 1.4);
    const halfX = y < 34 ? 8 : y < 68 ? 7 : 6;
    const halfZ = y < 34 ? 11 : y < 68 ? 9 : 7;
    const cxCh = 14 + leanX;
    g.box(Math.max(4, cxCh - halfX), y, cz - halfZ, Math.min(cX0 + 2, cxCh + halfX), y, cz + halfZ, (y % 5 < 2 ? fieldstoneXY : fieldstoneZY), 'ashlar');
  }
  // Corbeled mossy stone chimney cap & scalloped clay chimney pot hitting exact y = 107
  g.box(7, 96, cz - 9, 21, 99, cz + 9, fieldstoneXY, 'ashlar');
  g.box(8, 99, cz - 8, 20, 101, cz + 8, mossPillows, 'foliage');
  g.box(10, 99, cz - 4, 18, 107, cz + 4, shadeColorHex(0xa85b3f, 0.96), 'tile');
  g.clearBox(12, 102, cz - 2, 16, 107, cz + 2);
  g.box(9, 106, cz - 5, 19, 107, cz - 4, shadeColorHex(0xb56648, 0.98), 'tile');
  g.box(9, 106, cz + 4, 19, 107, cz + 5, shadeColorHex(0xb56648, 0.98), 'tile');

  // 7. Rear Storytelling Details: Lean-to Herb Potting Bench, Clay Pots & Firewood Stack!
  // East wall wooden herb potting bench
  g.box(cX1, 3, 40, cX1 + 8, 12, 60, cedarBox, 'timber');
  g.box(cX1 + 1, 13, 43, cX1 + 6, 17, 48, shadeColorHex(0xb56648, 0.95), 'tile');
  g.ellipsoid(cX1 + 3, 19, 45, 2.8, 2.2, 2.8, ivyLeaf, 'foliage');
  g.box(cX1 + 2, 13, 52, cX1 + 6, 16, 56, shadeColorHex(0x9e5339, 0.95), 'tile');
  g.ellipsoid(cX1 + 4, 18, 54, 2.4, 2.0, 2.4, ivyLeaf, 'foliage');
  // Small neatly stacked firewood nook under rear (-Z) wall eaves
  g.box(62, 2, cZ0 - 6, 78, 4, cZ0, agedOak, 'timber');
  for (let row = 0; row < 3; row += 1) {
    for (let lx = 63; lx <= 75; lx += 4) {
      g.box(lx, 4 + row * 4, cZ0 - 5, lx + 2, 6 + row * 4, cZ0 - 1, (x, y, z) => (
        z <= cZ0 - 5 ? oakEndgrain(x, y, z) : agedOak(x, y, z)
      ), row % 2 === 0 ? 'endgrain' : 'timber');
    }
  }
  // Tiny storybook wildflower tufts tucked around front & side garden moss edging
  const gardenFlowers = [
    [32, 2, 95, 0xe86b7f], [36, 2, 97, 0xf2ba49], [44, 2, 94, 0xf5d7de],
    [94, 2, 96, 0xa87de8], [102, 2, 95, 0xf2ba49], [112, 2, 92, 0xf08c54],
    [126, 2, 68, 0xe86b7f], [128, 2, 34, 0xf2ba49],
  ];
  for (const [fx, fy, fz, fcol] of gardenFlowers) {
    g.box(fx - 1, fy, fz - 1, fx + 1, fy + 1, fz + 1, ivyLeaf, 'foliage');
    g.set(fx, fy + 2, fz, fcol, 'foliage');
  }

  return g;
}

export function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_garden_path`,
      minX: -0.9,
      maxX: 0.9,
      minZ: 1.7,
      maxZ: 2.7,
      topY: 0.15,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_ivy_porch`,
      minX: -0.7,
      maxX: 0.7,
      minZ: 1.1,
      maxZ: 1.9,
      topY: 0.25,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_cottage_floor`,
      minX: -2.4,
      maxX: 2.4,
      minZ: -1.8,
      maxZ: 1.2,
      topY: 0.4,
      bottomY: 0.0,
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
  name: '翡翠枝苔顶童话木屋',
  nameEn: 'Emeraldbough Moss Cottage',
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
