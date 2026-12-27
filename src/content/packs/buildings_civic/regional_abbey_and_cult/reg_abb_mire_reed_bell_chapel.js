/**
 * @file src/content/packs/buildings_civic/regional_abbey_and_cult/reg_abb_mire_reed_bell_chapel.js
 * Mire Reed Wayside Bell-Chapel (`mistfen_willow_mire`).
 *
 * Sculpted at VS = 0.05m (20 voxels per meter) standing elevated on gnarled cypress
 * stilts and root knees above dark mire peat (zero pre-baked static water). Features
 * weathered stone-and-dark-timber gable walls, steep mossy slate roof with reed-thatch
 * eave stuffing, small verdigris-bronze bell-cote spire, hanging braided rope pull,
 * bone-and-verdigris reliquary alcove, wooden boardwalk porch with crooked landing steps,
 * and wrought-iron mist brazier burning cold pale-teal flame.
 *
 * Strict contract: zero Three imports, explicit semantic materials only, zero static water,
 * zero spaced middots, zero Unicode emoji.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, lerpColorHex, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'reg_abb_mire_reed_bell_chapel';
export const VOXEL_SIZE_METERS = 0.05;

export const MATERIAL_KEYS = Object.freeze([
  'ashlar',
  'stone',
  'timber',
  'tile',
  'thatch',
  'brass',
  'iron',
  'foliage',
  'soil',
  'emissive_rune',
]);

function hash3(x, y, z, seed = 29) {
  let h = (
    Math.imul(x | 0, 374761393) +
    Math.imul(y | 0, 668265263) +
    Math.imul(z | 0, 2147483647) +
    Math.imul(seed | 0, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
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
    const r = Math.round(radius);
    for (let dy = -r; dy <= r; dy += 1) {
      for (let dz = -r; dz <= r; dz += 1) {
        for (let dx = -r; dx <= r; dx += 1) {
          if (dx * dx + dy * dy + dz * dz > radius * radius + 0.35) continue;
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
    if (ady >= adx && ady >= adz) {
      iy += Math.sign(dy);
    } else if (adx >= adz) {
      ix += Math.sign(dx);
    } else {
      iz += Math.sign(dz);
    }
    stamp(ix, iy, iz);
  }
}

function buildGrid() {
  const dimX = 120;
  const dimY = 136;
  const dimZ = 112;
  const cx = 60;
  const cz = 52; // Chapel core shifted slightly back to give a generous front boardwalk porch (+Z)

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  const stoneXY = paint('ashlar', 0x7b7a71, { plane: 'xy', courseH: 5, blockW: 9, mortar: true, variance: 0.04 });
  const stoneZY = paint('ashlar', 0x727269, { plane: 'zy', courseH: 5, blockW: 9, mortar: true, variance: 0.04 });
  const plasterXY = paint('plaster', 0x9b9687, { plane: 'xy', variance: 0.045 });
  const plasterZY = paint('plaster', 0x918d7e, { plane: 'zy', variance: 0.045 });
  const darkTimber = paint('timber', 0x3b2f24, { plane: 'xy', plankW: 3, plankLen: 20, variance: 0.045 });
  const wetCypress = paint('timber', 0x2f2922, { plane: 'xy', plankW: 3, plankLen: 18, variance: 0.04 });
  const deckPlank = paint('timber', 0x564635, { plane: 'xz', plankW: 4, plankLen: 24, variance: 0.04 });
  const slateRoof = paint('tile', 0x344348, { plane: 'xz', courseH: 4, blockW: 5, variance: 0.04 });
  const peatSoil = paint('plaster', 0x342a21, { plane: 'xz', variance: 0.05 });

  const mossHex = (x, y, z) => {
    const w = Math.sin(x * 0.23 + y * 0.14) + Math.cos(z * 0.19 - y * 0.15);
    if (w > 0.72) return 0x617d42;
    if (w > -0.22) return 0x41602f;
    return 0x2a4221;
  };

  // ---------------------------------------------------------------------------
  // 1. Mire Peat Hummock Pad, Cypress Knees & Gnarled Stilts (y = 0..24)
  // ---------------------------------------------------------------------------
  for (let z = 6; z < dimZ - 4; z += 1) {
    for (let x = 4; x < dimX - 4; x += 1) {
      const nx = (x - cx) / 55.5;
      const nz = (z - (cz + 6)) / 50;
      const ang = Math.atan2(nz, nx);
      const lobe = 0.07 * Math.sin(ang * 4 + 0.5) + 0.04 * Math.cos(ang * 7 - 0.6);
      const d = nx * nx + nz * nz;
      if (d > 1.0 + lobe) continue;
      // Low dark mud/peat shoals with raised root hummocks around stilts
      const h = d < 0.62 ? 2 : 1;
      for (let y = 0; y < h; y += 1) {
        const isMoss = y === h - 1 && Math.sin(x * 0.17 + z * 0.19) > 0.24;
        g.set(x, y, z, isMoss ? mossHex(x, y, z) : shadeColorHex(peatSoil(x, y, z), y === 0 ? 0.76 : 0.96), isMoss ? 'foliage' : 'soil');
      }
    }
  }

  // 10 gnarled cypress stilts flaring smoothly into spreading roots at y = 0..10
  const deckY = 23;
  const stiltCoords = [
    // Under chapel body
    [cx - 26, cz - 26], [cx, cz - 26], [cx + 26, cz - 26],
    [cx - 26, cz],                      [cx + 26, cz],
    [cx - 26, cz + 22], [cx + 26, cz + 22],
    // Under front boardwalk porch
    [cx - 30, cz + 40], [cx, cz + 40], [cx + 30, cz + 40],
  ];

  for (let i = 0; i < stiltCoords.length; i += 1) {
    const [sx, sz] = stiltCoords[i];
    const bowX = Math.round((hash3(i, 1, 0, 17) - 0.5) * 4);
    const bowZ = Math.round((hash3(i, 2, 0, 17) - 0.5) * 3);
    g.sculptTaperedSpine([
      { x: sx, y: 0, z: sz, rx: 4.5, ry: 2.0, rz: 4.5 },
      { x: sx + bowX * 0.4, y: 6, z: sz + bowZ * 0.4, rx: 3.1, ry: 2.0, rz: 3.1 },
      { x: sx + bowX * 0.7, y: 14, z: sz + bowZ * 0.7, rx: 2.4, ry: 2.0, rz: 2.4 },
      { x: sx, y: deckY - 1, z: sz, rx: 2.3, ry: 1.5, rz: 2.3 },
    ], {
      matKey: 'timber',
      stepsPerSeg: 8,
      colorFn: (x, y, z) => (y <= 11 ? wetCypress(x, y, z) : lerpColorHex(wetCypress(x, y, z), darkTimber(x, y, z), (y - 11) / 12)),
    });
    // Spreading cypress buttress roots anchored flat onto y = 0
    for (let r = 0; r < 3; r += 1) {
      const ra = (i * 1.1 + r * 2.09);
      const rx1 = sx + Math.cos(ra) * 9;
      const rz1 = sz + Math.sin(ra) * 9;
      drawLine6(g, sx, 7, sz, rx1, 1, rz1, wetCypress, 'timber', 1.1);
      g.box(Math.round(rx1) - 1, 0, Math.round(rz1) - 1, Math.round(rx1) + 1, 1, Math.round(rz1) + 1, wetCypress, 'timber');
    }
    // Iron binding collar just under main joists
    g.box(sx - 3, deckY - 4, sz - 3, sx + 3, deckY - 3, sz + 3, 0x33373d, 'iron');
  }

  // Diagonal cross-bracing between outer stilts
  drawLine6(g, cx - 26, 6, cz - 26, cx - 26, 19, cz, wetCypress, 'timber', 1.0);
  drawLine6(g, cx - 26, 19, cz - 26, cx - 26, 6, cz, wetCypress, 'timber', 1.0);
  drawLine6(g, cx + 26, 6, cz - 26, cx + 26, 19, cz, wetCypress, 'timber', 1.0);
  drawLine6(g, cx + 26, 19, cz - 26, cx + 26, 6, cz, wetCypress, 'timber', 1.0);
  drawLine6(g, cx - 26, 6, cz, cx - 28, 19, cz + 40, wetCypress, 'timber', 1.0);
  drawLine6(g, cx + 26, 6, cz, cx + 28, 19, cz + 40, wetCypress, 'timber', 1.0);
  drawLine6(g, cx - 30, 8, cz + 40, cx, 19, cz + 40, wetCypress, 'timber', 1.0);
  drawLine6(g, cx + 30, 8, cz + 40, cx, 19, cz + 40, wetCypress, 'timber', 1.0);

  // Cypress knees & tall marsh reeds sprouting around base
  const knees = [
    [cx - 42, cz + 14, 10], [cx - 38, cz + 30, 8], [cx + 42, cz + 26, 11],
    [cx + 39, cz - 14, 9], [cx - 39, cz - 22, 12], [cx + 12, cz - 38, 7],
  ];
  for (const [kx, kz, kh] of knees) {
    drawLine6(g, kx, 0, kz, kx, kh, kz, wetCypress, 'timber', 1.1);
    g.set(kx, kh + 1, kz, mossHex(kx, kh + 1, kz), 'foliage');
  }
  const reeds = [
    [16, 48], [20, 74], [98, 78], [102, 42], [28, 22], [92, 24], [48, 92], [18, 60],
  ];
  for (let ri = 0; ri < reeds.length; ri += 1) {
    const [rx, rz] = reeds[ri];
    for (let s = 0; s < 5; s += 1) {
      const ox = rx + Math.round((hash3(ri, s, 1, 71) - 0.5) * 6);
      const oz = rz + Math.round((hash3(ri, s, 2, 71) - 0.5) * 6);
      const h = 8 + Math.floor(hash3(ri, s, 3, 71) * 14);
      drawLine6(g, ox, 1, oz, ox + (s % 2 === 0 ? 1 : -1), h, oz, (x, y) => (y > h - 3 ? 0x624d31 : lerpColorHex(0x2d4924, 0x5c7f41, y / h)), 'foliage', 0);
    }
  }

  // ---------------------------------------------------------------------------
  // 2. Cantilevered Wooden Boardwalk Porch, Railings & Crooked Mire Steps
  // ---------------------------------------------------------------------------
  // Heavy main timber floor bearer joists (y = 20..22)
  g.box(cx - 32, deckY - 3, cz - 28, cx + 32, deckY - 1, cz + 42, (x, y, z) => (
    (x % 14 <= 2 || z === cz - 28 || z === cz + 42 || z === cz + 22) ? darkTimber(x, y, z) : 0x30251c
  ), 'timber');
  // Clear hollow gaps between non-joist under-beams so silhouette stays airy
  for (let x = cx - 28; x <= cx + 28; x += 1) {
    if (x % 14 <= 2) continue;
    for (let z = cz - 25; z <= cz + 39; z += 1) {
      if (z >= cz + 20 && z <= cz + 24) continue;
      g.clearBox(x, deckY - 3, z, x, deckY - 1, z);
    }
  }

  // Boardwalk deck planks (y = 23..24) with authentic weathered plank gaps & uneven front ends
  for (let x = cx - 35; x <= cx + 35; x += 1) {
    const seam = (x % 4 === 0);
    const frontEdge = cz + 44 + (Math.round(Math.sin(x * 0.45) * 1.4));
    for (let z = cz - 30; z <= frontEdge; z += 1) {
      if (seam && z > cz + 24) {
        // Dark joist groove visible between boardwalk planks
        g.set(x, deckY, z, 0x261e16, 'timber');
        continue;
      }
      const wornCenter = Math.abs(x - cx) < 9 && z > cz + 20;
      const base = deckPlank(x, deckY, z);
      const col = wornCenter ? shadeColorHex(base, 1.12) : base;
      g.box(x, deckY, z, x, deckY + 1, z, col, 'timber');
    }
    // Slight mossy edge buildup along deck flanks
    if (Math.abs(x - cx) > 31 && hash3(x, deckY + 1, cz, 81) > 0.45) {
      g.set(x, deckY + 2, cz + 42, mossHex(x, deckY + 2, cz + 42), 'foliage');
    }
  }

  // Porch railing posts & weathered horizontal rails (leaving front entry open at x = cx+2..cx+18)
  const postCoords = [
    [cx - 33, cz + 42], [cx - 33, cz + 22], [cx - 18, cz + 42],
    [cx - 2, cz + 42],  [cx + 18, cz + 42], [cx + 33, cz + 42], [cx + 33, cz + 22],
  ];
  for (const [px, pz] of postCoords) {
    const tallPost = (pz === cz + 42 && (px === cx - 33 || px === cx + 33));
    const topY = tallPost ? deckY + 38 : deckY + 16;
    g.box(px - 1, deckY + 1, pz - 1, px + 1, topY, pz + 1, darkTimber, 'timber');
    // Post cap bevel
    g.box(px - 1, topY + 1, pz - 1, px + 1, topY + 1, pz + 1, 0x4b3b2c, 'timber');
  }
  // Porch roof canopy tie-beams spanning outer porch corner posts back to chapel gable
  drawLine6(g, cx - 33, deckY + 36, cz + 42, cx - 33, deckY + 40, cz + 22, darkTimber, 'timber', 1.2);
  drawLine6(g, cx + 33, deckY + 36, cz + 42, cx + 33, deckY + 40, cz + 22, darkTimber, 'timber', 1.2);
  drawLine6(g, cx - 33, deckY + 36, cz + 42, cx + 33, deckY + 36, cz + 42, darkTimber, 'timber', 1.2);
  // Sloped porch lean-to mossy slate awning roof sheltering the doorway
  for (let z = cz + 23; z <= cz + 45; z += 1) {
    const t = (z - (cz + 23)) / 22;
    const py = Math.round(deckY + 42 - t * 9);
    for (let x = cx - 36; x <= cx + 36; x += 1) {
      g.box(x, py, z, x, py + 1, z, slateRoof(x, py, z), 'tile');
      if (Math.sin(x * 0.21 + z * 0.17) > 0.65) {
        g.set(x, py + 2, z, mossHex(x, py + 2, z), 'foliage');
      }
    }
  }
  // Side and front-left railing horizontal bars + angled balusters
  drawLine6(g, cx - 33, deckY + 14, cz + 22, cx - 33, deckY + 14, cz + 42, darkTimber, 'timber', 0.8);
  drawLine6(g, cx - 33, deckY + 7, cz + 22, cx - 33, deckY + 7, cz + 42, darkTimber, 'timber', 0.6);
  drawLine6(g, cx - 33, deckY + 14, cz + 42, cx - 2, deckY + 14, cz + 42, darkTimber, 'timber', 0.8);
  drawLine6(g, cx - 33, deckY + 7, cz + 42, cx - 2, deckY + 7, cz + 42, darkTimber, 'timber', 0.6);
  drawLine6(g, cx + 18, deckY + 14, cz + 42, cx + 33, deckY + 14, cz + 42, darkTimber, 'timber', 0.8);
  drawLine6(g, cx + 33, deckY + 14, cz + 22, cx + 33, deckY + 14, cz + 42, darkTimber, 'timber', 0.8);
  for (let bx = cx - 27; bx <= cx - 7; bx += 6) {
    g.box(bx, deckY + 2, cz + 42, bx, deckY + 14, cz + 42, darkTimber, 'timber');
  }
  for (let bz = cz + 28; bz <= cz + 38; bz += 5) {
    g.box(cx - 33, deckY + 2, bz, cx - 33, deckY + 14, bz, darkTimber, 'timber');
    g.box(cx + 33, deckY + 2, bz, cx + 33, deckY + 14, bz, darkTimber, 'timber');
  }

  // Crooked wooden entrance steps leading down (+Z) right side into mire landing
  const stepX0 = cx + 1;
  const stepX1 = cx + 15;
  for (let s = 0; s < 6; s += 1) {
    const sy = deckY - 3 - s * 3.5;
    const sz = cz + 46 + s * 2.2;
    const skew = (s % 2 === 0 ? 0 : 1);
    g.box(stepX0 + skew, Math.round(sy), Math.round(sz), stepX1 + skew, Math.round(sy) + 1, Math.round(sz) + 3, deckPlank, 'timber');
  }
  // Solid stair stringers reaching down into mire peat y = 0
  drawLine6(g, stepX0, deckY + 1, cz + 43, stepX0, 0, cz + 59, wetCypress, 'timber', 1.2);
  drawLine6(g, stepX1, deckY + 1, cz + 43, stepX1, 0, cz + 59, wetCypress, 'timber', 1.2);
  // Rickety rope handrail posts beside steps
  drawLine6(g, stepX0, 0, cz + 59, stepX0, 14, cz + 59, wetCypress, 'timber', 1.0);
  drawLine6(g, stepX0, 13, cz + 59, cx - 2, deckY + 14, cz + 42, 0x7c6848, 'thatch', 0.4);
  drawLine6(g, stepX1, 0, cz + 59, stepX1, 14, cz + 59, wetCypress, 'timber', 1.0);
  drawLine6(g, stepX1, 13, cz + 59, cx + 18, deckY + 14, cz + 42, 0x7c6848, 'thatch', 0.4);

  // ---------------------------------------------------------------------------
  // 3. Wrought-Iron Mist Brazier on the Front-Left Boardwalk Porch
  // ---------------------------------------------------------------------------
  const bzX = cx - 20;
  const bzZ = cz + 33;
  const bzBaseY = deckY + 2;
  // Tripod splayed iron legs anchored flat to porch deck planks
  for (let i = 0; i < 3; i += 1) {
    const a = (i / 3) * Math.PI * 2 + 0.4;
    const fx = bzX + Math.cos(a) * 5.2;
    const fz = bzZ + Math.sin(a) * 5.2;
    drawLine6(g, fx, bzBaseY, fz, bzX + Math.cos(a) * 2.5, bzBaseY + 11, bzZ + Math.sin(a) * 2.5, 0x2c3036, 'iron', 0.65);
  }
  // Iron support ring
  for (let a = 0; a < 24; a += 1) {
    const th = (a / 24) * Math.PI * 2;
    g.set(Math.round(bzX + Math.cos(th) * 3.8), bzBaseY + 6, Math.round(bzZ + Math.sin(th) * 3.8), 0x353a40, 'iron');
  }
  // Riveted wrought-iron fire bowl with pierced grate openings
  const bowlY = bzBaseY + 11;
  for (let dy = 0; dy <= 5; dy += 1) {
    const r = 3.2 + dy * 0.65;
    for (let dz = -Math.ceil(r); dz <= Math.ceil(r); dz += 1) {
      for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d > r) continue;
        if (dy === 0 || dy === 5 || d >= r - 1.1) {
          // Pierced vent slots on mid wall
          const ang = Math.atan2(dz, dx);
          if (dy >= 2 && dy <= 3 && Math.abs(Math.sin(ang * 4)) < 0.28) continue;
          g.set(bzX + dx, bowlY + dy, bzZ + dz, dy === 5 ? 0x454c54 : 0x292d33, 'iron');
        } else if (dy <= 3) {
          g.set(bzX + dx, bowlY + dy, bzZ + dz, 0x241f1c, 'soil');
        }
      }
    }
  }
  // Eerie pale-teal burning mist flame core!
  g.ellipsoid(bzX, bowlY + 6, bzZ, 3.0, 2.5, 3.0, (x, y, z) => (
    Math.hypot(x - bzX, z - bzZ) < 1.8 ? 0x9efcf0 : 0x49d4c2
  ), 'emissive_rune');
  g.sculptTaperedSpine([
    { x: bzX, y: bowlY + 6, z: bzZ, rx: 2.3, ry: 1.5, rz: 2.3 },
    { x: bzX + 0.5, y: bowlY + 11, z: bzZ - 0.3, rx: 1.4, ry: 1.4, rz: 1.4 },
    { x: bzX - 0.3, y: bowlY + 15, z: bzZ + 0.4, rx: 0.6, ry: 1.0, rz: 0.6 },
  ], {
    matKey: 'emissive_rune',
    stepsPerSeg: 6,
    colorFn: (x, y, z, t) => (t < 0.45 ? 0xc8fff7 : lerpColorHex(0x63eadc, 0x2aa89f, t)),
  });

  // ---------------------------------------------------------------------------
  // 4. Weathered Stone-and-Dark-Timber Gable Chapel Body (y = 25..72)
  // ---------------------------------------------------------------------------
  const wx0 = cx - 25;
  const wx1 = cx + 25;
  const wz0 = cz - 26;
  const wz1 = cz + 22;
  const wallBaseY = deckY + 2;
  const stoneTopY = wallBaseY + 15; // Lower dwarf stone masonry plinth
  const eaveY = wallBaseY + 45;     // Top plate before steep gable peak

  // Hollow interior box shell
  for (let y = wallBaseY; y <= eaveY; y += 1) {
    const isStoneZone = y <= stoneTopY;
    for (let z = wz0; z <= wz1; z += 1) {
      for (let x = wx0; x <= wx1; x += 1) {
        const onX = (x <= wx0 + 3 || x >= wx1 - 3);
        const onZ = (z <= wz0 + 3 || z >= wz1 - 3);
        if (!onX && !onZ) continue;
        // Subtle damp staining near lower stone course
        const isSideFace = onX && !onZ;
        if (isStoneZone) {
          const baseCol = isSideFace ? stoneZY(x, y, z) : stoneXY(x, y, z);
          const col = y <= wallBaseY + 4 ? lerpColorHex(baseCol, 0x475342, 0.52) : baseCol;
          g.set(x, y, z, col, 'ashlar');
        } else {
          const col = isSideFace ? plasterZY(x, y, z) : plasterXY(x, y, z);
          g.set(x, y, z, col, 'stone');
        }
      }
    }
  }
  // Projecting dressed stone sill ledge capping the dwarf wall
  g.box(wx0 - 1, stoneTopY, wz0 - 1, wx1 + 1, stoneTopY + 1, wz1 + 1, stoneXY, 'ashlar');
  g.clearBox(wx0 + 4, stoneTopY, wz0 + 4, wx1 - 4, stoneTopY + 1, wz1 - 4);

  // Dark half-timber corner posts, belt beams, studs, and diagonal knee braces
  const timberCorners = [[wx0, wz0], [wx1, wz0], [wx0, wz1], [wx1, wz1]];
  for (const [tx, tz] of timberCorners) {
    g.box(tx - 1, wallBaseY, tz - 1, tx + 1, eaveY + 1, tz + 1, darkTimber, 'timber');
  }
  // Horizontal wall plates & mid belt rails proud by 1 voxel
  for (const by of [stoneTopY + 2, eaveY]) {
    g.box(wx0 - 1, by, wz0 - 1, wx1 + 1, by + 2, wz0 + 1, darkTimber, 'timber');
    g.box(wx0 - 1, by, wz1 - 1, wx1 + 1, by + 2, wz1 + 1, darkTimber, 'timber');
    g.box(wx0 - 1, by, wz0 - 1, wx0 + 1, by + 2, wz1 + 1, darkTimber, 'timber');
    g.box(wx1 - 1, by, wz0 - 1, wx1 + 1, by + 2, wz1 + 1, darkTimber, 'timber');
  }
  // Vertical half-timber studs along side walls & front/rear facades
  for (let z = wz0 + 12; z <= wz1 - 12; z += 12) {
    g.box(wx0 - 1, stoneTopY + 2, z - 1, wx0 + 1, eaveY, z + 1, darkTimber, 'timber');
    g.box(wx1 - 1, stoneTopY + 2, z - 1, wx1 + 1, eaveY, z + 1, darkTimber, 'timber');
  }
  for (let x = wx0 + 12; x <= wx1 - 12; x += 12) {
    g.box(x - 1, stoneTopY + 2, wz0 - 1, x + 1, eaveY, wz0 + 1, darkTimber, 'timber');
    g.box(x - 1, stoneTopY + 2, wz1 - 1, x + 1, eaveY, wz1 + 1, darkTimber, 'timber');
  }
  // Diagonal braces near upper corner bays
  drawLine6(g, wx0 - 1, eaveY - 12, wz0 - 1, wx0 - 1, eaveY, wz0 + 11, darkTimber, 'timber', 0.8);
  drawLine6(g, wx0 - 1, eaveY - 12, wz1 + 1, wx0 - 1, eaveY, wz1 - 11, darkTimber, 'timber', 0.8);
  drawLine6(g, wx1 + 1, eaveY - 12, wz0 - 1, wx1 + 1, eaveY, wz0 + 11, darkTimber, 'timber', 0.8);
  drawLine6(g, wx1 + 1, eaveY - 12, wz1 + 1, wx1 + 1, eaveY, wz1 - 11, darkTimber, 'timber', 0.8);

  // Recessed Pointed Gothic Chapel Doorway on +Z facade (slightly ajar!)
  const drCx = cx + 6;
  const drHalfW = 7;
  const drTopY = wallBaseY + 28;
  // Projecting dressed stone pointed arch surround
  for (let x = drCx - drHalfW - 2; x <= drCx + drHalfW + 2; x += 1) {
    const u = Math.abs(x - drCx) / (drHalfW + 2);
    const archY = Math.round(drTopY - 8 + 11 * Math.pow(clamp(1 - u, 0, 1), 0.75));
    g.box(x, wallBaseY, wz1, x, archY, wz1 + 2, stoneXY, 'ashlar');
  }
  // Carve doorway opening
  for (let x = drCx - drHalfW; x <= drCx + drHalfW; x += 1) {
    const u = Math.abs(x - drCx) / drHalfW;
    const archY = Math.round(drTopY - 8 + 8 * Math.pow(clamp(1 - u, 0, 1), 0.75));
    g.clearBox(x, wallBaseY, wz1 - 2, x, archY, wz1 + 3);
  }
  // Interior dim sanctuary floor + recessed glowing altar candle seen inside ajar door
  g.box(wx0 + 4, wallBaseY, wz0 + 4, wx1 - 4, wallBaseY + 1, wz1 - 4, deckPlank, 'timber');
  g.box(cx - 5, wallBaseY + 2, wz0 + 6, cx + 5, wallBaseY + 9, wz0 + 12, stoneXY, 'ashlar');
  g.box(cx - 1, wallBaseY + 10, wz0 + 8, cx + 1, wallBaseY + 13, wz0 + 10, 0x62e8dc, 'emissive_rune');

  // Heavy arched oak plank door swung slightly inward/ajar on left hinge
  for (let y = wallBaseY + 1; y <= drTopY - 4; y += 1) {
    for (let dx = 0; dx <= 10; dx += 1) {
      const px = drCx - drHalfW + dx;
      const pz = wz1 - 1 - Math.floor(dx * 0.45);
      const isStrap = (y === wallBaseY + 7 || y === wallBaseY + 18);
      g.set(px, y, pz, isStrap ? 0x2c3036 : darkTimber(px, y, pz), isStrap ? 'iron' : 'timber');
    }
  }
  // Brass ring knocker visible on ajar door edge
  g.set(drCx - drHalfW + 8, wallBaseY + 12, wz1 - 3, 0x4f7f6c, 'brass');

  // Bone-and-Verdigris Reliquary Alcove (prominent on front-left wall face beside door!)
  const rlCx = cx - 14;
  const rlBotY = wallBaseY + 11;
  const rlTopY = wallBaseY + 30;
  // Verdigris bronze Gothic hood & outer gable frame proud on +Z wall
  g.box(rlCx - 6, rlBotY - 1, wz1 + 1, rlCx + 6, rlTopY + 1, wz1 + 4, 0x3b7667, 'brass');
  g.box(rlCx - 7, rlBotY - 2, wz1 + 1, rlCx + 7, rlBotY - 1, wz1 + 5, 0x5c5b52, 'ashlar');
  // Peaked verdigris alcove gable cap
  for (let dy = 0; dy <= 7; dy += 1) {
    const hw = Math.max(0, 7 - dy);
    g.box(rlCx - hw, rlTopY + 1 + dy, wz1 + 1, rlCx + hw, rlTopY + 1 + dy, wz1 + 4, dy % 2 === 0 ? 0x4b8977 : 0x35685b, 'brass');
  }
  // Carve recessed alcove niche inside wall + bronze frame
  g.clearBox(rlCx - 4, rlBotY, wz1, rlCx + 4, rlTopY - 1, wz1 + 5);
  // Dark interior backing plate so reliquary shadows pop crisply
  g.box(rlCx - 4, rlBotY, wz1 - 1, rlCx + 4, rlTopY - 1, wz1 - 1, 0x2a2725, 'stone');
  // Bleached ivory bone relics: tiny skull crowns + crossed femurs + bronze reliquary box
  g.box(rlCx - 3, rlBotY, wz1 + 1, rlCx + 3, rlBotY + 3, wz1 + 2, 0x4d8272, 'brass');
  g.box(rlCx - 2, rlBotY + 1, wz1 + 3, rlCx + 2, rlBotY + 2, wz1 + 3, 0x32574c, 'brass');
  // Ivory skull resting atop casket
  g.ellipsoid(rlCx, rlBotY + 6, wz1 + 2, 2.0, 2.2, 1.8, (x, y, z) => (
    (y === rlBotY + 6 && (Math.abs(x - rlCx) === 1) && z >= wz1 + 3) ? 0x24211e : 0xd4cbb4
  ), 'ashlar');
  // Crossed femur bones flanking skull
  drawLine6(g, rlCx - 3, rlBotY + 9, wz1 + 1, rlCx + 3, rlBotY + 13, wz1 + 1, 0xc9bfaa, 'ashlar', 0);
  drawLine6(g, rlCx + 3, rlBotY + 9, wz1 + 1, rlCx - 3, rlBotY + 13, wz1 + 1, 0xc9bfaa, 'ashlar', 0);
  // Glowing tiny spirit-votive candle flanking skull inside reliquary
  g.box(rlCx - 3, rlBotY + 4, wz1 + 2, rlCx - 3, rlBotY + 6, wz1 + 2, 0x62e8dc, 'emissive_rune');
  g.box(rlCx + 3, rlBotY + 4, wz1 + 2, rlCx + 3, rlBotY + 6, wz1 + 2, 0x62e8dc, 'emissive_rune');

  // Recessed Gothic lancet side windows on -X and +X walls with iron diamond mullions
  const stampLancetX = (wallX, outSign, czWin) => {
    const wy0 = wallBaseY + 19;
    const wy1 = wallBaseY + 37;
    g.box(wallX, wy0 - 1, czWin - 5, wallX + outSign * 2, wy1 + 1, czWin + 5, 0x3e7566, 'brass');
    g.clearBox(wallX - outSign * 2, wy0, czWin - 3, wallX + outSign * 3, wy1, czWin + 3);
    for (let y = wy0; y <= wy1; y += 1) {
      for (let z = czWin - 3; z <= czWin + 3; z += 1) {
        if (y > wy1 - 4 && Math.abs(z - czWin) > wy1 - y + 1) {
          g.set(wallX, y, z, 0x3e7566, 'brass');
          continue;
        }
        const mullion = (z === czWin || (y + z) % 4 === 0 || (y - z) % 4 === 0);
        g.set(wallX - outSign, y, z, mullion ? 0x2a2f34 : 0x3b8e8b, mullion ? 'iron' : 'emissive_rune');
      }
    }
  };
  stampLancetX(wx0, -1, cz - 2);
  stampLancetX(wx1, 1, cz - 2);
  // Small circular rear rose window above chancel altar (-Z)
  const roseY = eaveY - 11;
  g.clearBox(cx - 4, roseY - 4, wz0 - 2, cx + 4, roseY + 4, wz0 + 3);
  for (let dy = -5; dy <= 5; dy += 1) {
    for (let dx = -5; dx <= 5; dx += 1) {
      const d = Math.hypot(dx, dy);
      if (d <= 5.2 && d >= 3.8) {
        g.set(cx + dx, roseY + dy, wz0 - 1, 0x3b7667, 'brass');
      } else if (d < 3.8) {
        const spoke = dx === 0 || dy === 0;
        g.set(cx + dx, roseY + dy, wz0 + 1, spoke ? 0x2b3035 : 0x4fbdb5, spoke ? 'iron' : 'emissive_rune');
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 5. Steep Mossy Slate Roof, Reed Thatch Eaves & Bronze Bell-Cote Spire
  // ---------------------------------------------------------------------------
  const roofBaseY = eaveY - 5;
  const roofPeakY = 104; // Steep dramatic ~60 deg marsh-chapel pitch!
  const roofRise = roofPeakY - roofBaseY;
  const roofSpanX = 32; // Sweeping overhanging eaves past wx0/wx1 = ±25

  // Fill front & rear gable wall triangles tightly beneath steep roof
  for (let y = eaveY; y <= roofPeakY - 2; y += 1) {
    const t = clamp((y - roofBaseY) / roofRise, 0, 1);
    const hw = Math.max(0, Math.round(roofSpanX * (1 - t)) - 5);
    g.box(cx - hw, y, wz0, cx + hw, y, wz0 + 2, plasterXY, 'stone');
    g.box(cx - hw, y, wz1 - 2, cx + hw, y, wz1, plasterXY, 'stone');
    // Vertical gable kingpost timber beam
    g.box(cx - 1, y, wz0 - 1, cx + 1, y, wz0 + 1, darkTimber, 'timber');
    g.box(cx - 1, y, wz1 - 1, cx + 1, y, wz1 + 1, darkTimber, 'timber');
  }

  // Sweeping pitched slate roof slopes with overlapping tile rows & moss drapes
  const rz0 = wz0 - 5;
  const rz1 = wz1 + 6;
  for (let y = roofBaseY; y <= roofPeakY; y += 1) {
    const t = (y - roofBaseY) / roofRise;
    const hw = Math.max(0, Math.round(roofSpanX * (1 - t)));
    const xL = cx - hw;
    const xR = cx + hw;
    for (let z = rz0; z <= rz1; z += 1) {
      const isBarge = z <= rz0 + 1 || z >= rz1 - 1;
      const isRafter = (z % 9 === 0);
      // Exposed timber rafter tails & scalloped bargeboards
      if (isBarge || (isRafter && y <= roofBaseY + 6)) {
        g.box(xL, y - 1, z, xL + 2, y, z, darkTimber, 'timber');
        g.box(xR - 2, y - 1, z, xR, y, z, darkTimber, 'timber');
      }
      // Steep slate roof courses (2-vox thick solid shell so zero gaps!)
      const tileColL = (y % 4 === 0) ? shadeColorHex(slateRoof(xL, y, z), 0.87) : slateRoof(xL, y, z);
      const tileColR = (y % 4 === 0) ? shadeColorHex(slateRoof(xR, y, z), 0.87) : slateRoof(xR, y, z);
      g.box(xL, y, z, Math.min(xL + 2, xR), y, z, tileColL, 'tile');
      g.box(Math.max(xR - 2, xL), y, z, xR, y, z, tileColR, 'tile');

      // Dried marsh reed thatch tufts tucked beneath lower eaves
      if (y === roofBaseY + 1 && hash3(xL, y, z >> 1, 131) > 0.52) {
        g.set(xL - 1, y - 1, z, 0x7b6a46, 'thatch');
        g.set(xR + 1, y - 1, z, 0x7b6a46, 'thatch');
      }
      // Organic gravity-draped bog moss mats anchored near lower eaves & ridge (zero zebra ovals!)
      if (y < roofPeakY - 2) {
        const edgeBias = clamp(1 - t * 1.45, 0, 1) * 0.65 + (t > 0.72 ? 0.35 : 0);
        const clumpL = hash3(Math.floor(z / 5), Math.floor(y / 6), 1, 151) * 0.55 + hash3(z >> 1, y >> 1, 3, 163) * 0.45;
        const clumpR = hash3(Math.floor(z / 5), Math.floor(y / 6), 2, 151) * 0.55 + hash3(z >> 1, y >> 1, 4, 163) * 0.45;
        if (clumpL + edgeBias > 1.02) {
          g.set(xL, y + 1, z, mossHex(xL, y + 1, z), 'foliage');
        }
        if (clumpR + edgeBias > 1.00) {
          g.set(xR, y + 1, z, mossHex(xR, y + 1, z), 'foliage');
        }
      }
    }
    // Oxidized bronze ridge crest cap
    if (hw <= 1) {
      g.box(cx - 1, y, rz0, cx + 1, y + 1, rz1, 0x457c6d, 'brass');
    }
  }

  // Hanging moss/fen-vine tendrils trailing off steep eaves
  const eaveVines = [
    [cx - 31, roofBaseY, wz0 + 4, 14, 1],
    [cx - 31, roofBaseY, wz1 - 4, 16, 2],
    [cx + 31, roofBaseY, wz0 + 8, 12, 3],
    [cx + 31, roofBaseY, wz1 - 1, 18, 4],
    [cx - 20, deckY + 34, cz + 44, 11, 5],
    [cx + 22, deckY + 34, cz + 44, 14, 6],
  ];
  for (const [vx, vy, vz, len, seed] of eaveVines) {
    drawLine6(g, vx, vy, vz, vx + (vx < cx ? 2 : -2), vy + 1, vz, mossHex, 'foliage', 0);
    for (let dy = 0; dy < len; dy += 1) {
      const sx = vx + Math.round(Math.sin(dy * 0.35 + seed) * 0.6);
      drawLine6(g, vx, vy - dy, vz, sx, vy - dy, vz, mossHex, 'foliage', 0);
    }
  }

  // Small Verdigris-Bronze Bell-Cote Spire crowning the front gable ridge (y = 95..127!)
  const bcZ = wz1 - 5;
  const bcBaseY = 93;
  const bcTopY = 113;
  // Stone-and-timber belfry base saddle straddling steep slate ridge
  g.box(cx - 7, bcBaseY, bcZ - 6, cx + 7, bcBaseY + 7, bcZ + 6, stoneXY, 'ashlar');
  // Four slender corner piers rising open around the wayside bronze bell
  for (const sx of [-6, 6]) {
    for (const sz of [-5, 5]) {
      g.box(cx + sx - 1, bcBaseY + 7, bcZ + sz - 1, cx + sx + 1, bcTopY, bcZ + sz + 1, darkTimber, 'timber');
    }
  }
  // Pointed miniature arch hood framing bell openings
  g.box(cx - 7, bcTopY, bcZ - 6, cx + 7, bcTopY + 1, bcZ + 6, 0x3b7465, 'brass');
  // Steep hipped bronze-and-slate bell-cote spirelet + wheel-cross finial (top y = 128 -> 6.40m!)
  for (let y = bcTopY + 2; y <= 123; y += 1) {
    const t = (y - (bcTopY + 2)) / (123 - (bcTopY + 2));
    const hw = Math.max(1, Math.round(8 * (1 - t)));
    const hd = Math.max(1, Math.round(7 * (1 - t)));
    const col = (y % 3 === 0) ? 0x4b8978 : slateRoof(cx, y, bcZ);
    g.box(cx - hw, y, bcZ - hd, cx + hw, y, bcZ + hd, col, y % 3 === 0 ? 'brass' : 'tile');
  }
  // Iron wheel-cross finial (top y = 127 -> 6.40m exact!)
  drawLine6(g, cx, 122, bcZ, cx, 127, bcZ, 0x30343a, 'iron', 0);
  drawLine6(g, cx - 2, 125, bcZ, cx + 2, 125, bcZ, 0x30343a, 'iron', 0);

  // Wayside Verdigris-Bronze Bell suspended inside the bell-cote
  const bellBaseY = 102;
  const bellCrownY = 111;
  g.box(cx - 5, bellCrownY, bcZ, cx + 5, bellCrownY + 1, bcZ, darkTimber, 'timber'); // Headstock beam
  for (let y = bellBaseY; y <= bellCrownY; y += 1) {
    const t = (y - bellBaseY) / (bellCrownY - bellBaseY);
    const rOuter = t < 0.2 ? 4.4 - t * 6.5 : 3.1 - (t - 0.2) * 2.0;
    const rInner = t > 0.78 ? 0 : Math.max(0, rOuter - 1.1);
    for (let dz = -5; dz <= 5; dz += 1) {
      for (let dx = -5; dx <= 5; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d > rOuter || d < rInner) continue;
        const pCol = Math.sin(dx * 0.7 + y * 0.5) > 0.2 ? 0x589b88 : 0x386e60;
        g.set(cx + dx, y, bcZ + dz, t < 0.16 ? 0x7a6544 : pCol, 'brass');
      }
    }
  }
  // Small iron clapper inside wayside bell
  drawLine6(g, cx, 109, bcZ, cx, 100, bcZ, 0x2c3035, 'iron', 0);

  // ---------------------------------------------------------------------------
  // 6. Hanging Braided Rope Pull Dropping Cleanly Right of Doorway!
  // ---------------------------------------------------------------------------
  const ropeX = cx + 18;
  const ropeZ = wz1 + 2;
  // Bell crank wooden arm sticking out +X toward right rope pulley line
  drawLine6(g, cx + 5, bellCrownY, bcZ, ropeX - 1, bellCrownY - 1, bcZ + 4, darkTimber, 'timber', 0.6);
  // Diagonal transition out past eave face down through iron grommet at porch awning beam
  drawLine6(g, ropeX - 1, bellCrownY - 1, bcZ + 4, ropeX, 90, ropeZ, 0x9b865c, 'thatch', 0.4);
  // Long vertical braided hemp pull-rope clearing doorway frame down to traveler height
  for (let y = 90; y >= deckY + 14; y -= 1) {
    const col = (y % 3 === 0) ? 0x6e5c3e : 0xa38d62;
    g.set(ropeX, y, ropeZ, col, 'thatch');
    if (y % 2 === 0) g.set(ropeX, y, ropeZ + 1, shadeColorHex(col, 0.92), 'thatch');
  }
  // Iron wall rope-guide staple bracket beside doorway
  g.box(ropeX - 1, deckY + 26, wz1 + 1, ropeX + 1, deckY + 26, ropeZ + 1, 0x30353b, 'iron');
  // Oxidized brass pull ring handle at bottom end
  g.box(ropeX - 1, deckY + 12, ropeZ, ropeX + 1, deckY + 14, ropeZ, 0x4f8d7b, 'brass');
  g.clear(ropeX, deckY + 13, ropeZ);

  // Small ground-support safety check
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
    heightGroundShade: 0.14,
    pivotOrigin: 'feet_bottom_center',
  });
  handle.craftTier = 'v3_mastercraft';
  if (handle.object3D) {
    handle.object3D.craftTier = 'v3_mastercraft';
    if (handle.object3D.userData) {
      handle.object3D.userData.craftTier = 'v3_mastercraft';
      handle.object3D.userData.biomeId = 'mistfen_willow_mire';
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
  name: '泥泽芦苇钟龛礼拜堂',
  nameEn: 'Mire Reed Wayside Bell-Chapel',
  biomeId: 'mistfen_willow_mire',
  voxelSizeMeters: VOXEL_SIZE_METERS,
  materialKeys: MATERIAL_KEYS,
  buildVisual,
  build,
});

export default entry;
