/**
 * @file src/content/packs/buildings_rural/regional_folk_dwellings/dwl_des_oasis_courtyard_adobe.js
 * Sun-Warmed Oasis Courtyard Adobe Dwelling (`amber_canyon_badlands`).
 *
 * Sculpted at VS = 0.05m (20 voxels per meter, 6.80m x 5.60m x 4.80m tall):
 * - Sun-warmed ochre mudbrick walls resting on a grounded sandstone courtyard terrace
 * - Stepped two-tier flat rooftop terrace with crenellated adobe parapets & exterior stair climb
 * - Exposed projecting cedar viga roof beams showing circular endgrain rings along all four walls
 * - Wooden shade pergola crowning the upper roof terrace draped with woven indigo/saffron sun cloth
 * - Bright cobalt-blue recessed arched timber door with glazed geometric lintel & hammered brass studs
 * - Dry burnt-terracotta roof drainage spouts (canales) projecting cleanly from roof-deck level
 * - Clustered wheel-thrown clay water jars & glazed amphorae (strictly dry hollow shells)
 * - Recessed cedar mashrabiya lattice windows glowing warmly inside deep shaded alcoves
 * - Courtyard plastered bench with woven cushion, potted desert aloe & pierced brass lantern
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

export const entryId = 'dwl_des_oasis_courtyard_adobe';
export const VOXEL_SIZE_METERS = 0.05;
export const BIOME_ID = 'amber_canyon_badlands';
export const ATLAS_BELT_ID = 'red_mesa';
export const POLITY_ID = 'neutral_steppe_nomad_khanate';

export const MATERIAL_KEYS = Object.freeze([
  'sand',
  'stone',
  'plaster',
  'timber',
  'endgrain',
  'tile',
  'glaze',
  'fabric',
  'brass',
  'foliage',
  'glass',
  'emissive_rune',
]);

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function hash2(x, z, seed = 23) {
  let h = (Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function drawLine6(g, x0, y0, z0, x1, y1, z1, colorOrFn, matKey, radius = 0.55) {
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
 * Dry hollow wheel-thrown terracotta or glazed clay water jar/amphora (zero static fluids!).
 */
function drawClayJar(g, cx, yBase, cz, height, maxR, bodyColFn, matKey, rimCol) {
  for (let dy = 0; dy < height; dy += 1) {
    const t = dy / Math.max(1, height - 1);
    // Classical desert amphora swell: narrow foot -> wide belly -> cinched neck -> flared lip
    let r = maxR * 0.45;
    if (t < 0.55) {
      r = maxR * (0.48 + Math.sin((t / 0.55) * Math.PI * 0.5) * 0.52);
    } else if (t < 0.85) {
      const k = (t - 0.55) / 0.30;
      r = maxR * (1.0 - k * 0.52);
    } else {
      const k = (t - 0.85) / 0.15;
      r = maxR * (0.48 + k * 0.18);
    }
    const ir = Math.ceil(r + 0.5);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d > r) continue;
        // Hollow interior throat near upper mouth so jars read visibly dry & empty
        if (t > 0.72 && d < Math.max(0.6, r - 1.45)) continue;
        const isRim = t > 0.90;
        const col = isRim
          ? rimCol
          : (typeof bodyColFn === 'function' ? bodyColFn(cx + dx, yBase + dy, cz + dz) : bodyColFn);
        g.set(cx + dx, yBase + dy, cz + dz, col, matKey);
      }
    }
  }
  // Twin curved lug handles anchored onto belly shoulder
  if (height >= 12 && maxR >= 4) {
    for (const s of [-1, 1]) {
      drawLine6(
        g,
        cx + s * Math.round(maxR * 0.55), yBase + Math.round(height * 0.78), cz,
        cx + s * Math.round(maxR * 0.95), yBase + Math.round(height * 0.58), cz,
        rimCol, matKey, 0.45
      );
      drawLine6(
        g,
        cx + s * Math.round(maxR * 0.95), yBase + Math.round(height * 0.58), cz,
        cx + s * Math.round(maxR * 0.85), yBase + Math.round(height * 0.44), cz,
        rimCol, matKey, 0.45
      );
    }
  }
}

function buildGrid() {
  // Occupied target bounds: X = 4..139 (136 vox = 6.80m), Z = 4..115 (112 vox = 5.60m), Y = 0..95 (96 vox = 4.80m)
  const dimX = 144;
  const dimY = 100;
  const dimZ = 120;

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  // Warm desert ochre mudbrick, sandstone courtyard, terracotta tile, cobalt timber & glazed tile painters
  const sandstoneXZ = paint('ashlar', 0xc9a87c, { plane: 'xz', blockW: 9, blockD: 9, mortar: true, variance: 0.06 });
  const sandstoneXY = paint('ashlar', 0xb89368, { plane: 'xy', courseH: 4, blockW: 10, mortar: true, variance: 0.06 });
  const desertSand = (x, y, z) => {
    const ripple = Math.sin(x * 0.14 + Math.cos(z * 0.12) * 1.4) * 0.5 + 0.5;
    return lerpColorHex(0xd2aa76, 0xe4c496, ripple);
  };

  const ochreBaseXY = paint('plaster', 0xd8a36c, { plane: 'xy', variance: 0.05 });
  const ochreBaseZY = paint('plaster', 0xcd9760, { plane: 'zy', variance: 0.05 });
  const ochreXZ = paint('plaster', 0xd19c64, { plane: 'xz', variance: 0.05 });
  const adobeXY = (x, y, z) => {
    const base = ochreBaseXY(x, y, z);
    if (y < 14) return lerpColorHex(0xb98250, base, clamp((y - 5) / 9, 0, 1));
    return base;
  };
  const adobeZY = (x, y, z) => {
    const base = ochreBaseZY(x, y, z);
    if (y < 14) return lerpColorHex(0xaf7847, base, clamp((y - 5) / 9, 0, 1));
    return base;
  };

  const cedarBeam = paint('timber', 0x5c3e26, { plane: 'xy', plankW: 3, plankLen: 20, variance: 0.05 });
  const vigaEnd = paint('endgrain', 0x8b6542, { variance: 0.07 });
  const cobaltDoor = paint('timber', 0x1d5cb5, { plane: 'xy', plankW: 4, plankLen: 18, variance: 0.05 });
  const cobaltTrim = paint('glaze', 0x2674d6, { variance: 0.05 });
  const creamGlaze = paint('glaze', 0xebe0c7, { variance: 0.04 });
  const turquoiseGlaze = paint('glaze', 0x2c9ea1, { variance: 0.05 });

  const terracotta = paint('tile', 0xb85838, { plane: 'xy', courseH: 4, blockW: 6, variance: 0.06 });
  const terracottaDark = paint('tile', 0x99442a, { plane: 'xz', blockW: 6, blockD: 6, variance: 0.06 });
  const shadeCloth = (x, y, z) => {
    // Striped woven oasis awning: deep indigo, saffron, and warm linen bands
    const stripe = Math.floor(z / 4) % 4;
    if (stripe === 0) return 0x234c8a;
    if (stripe === 2) return 0xd48e2f;
    return 0xe5d3b2;
  };
  const cushionCloth = (x, y, z) => ((Math.floor(x / 3) + Math.floor(z / 3)) & 1) === 0 ? 0xb5442b : 0xd99636;
  const desertBrass = paint('metal', 0xd6ac54, { variance: 0.06 });
  const desertAloe = (x, y, z) => lerpColorHex(0x416e48, 0x6c9c64, hash2(x, y + z, 71));
  const amberGlass = (x, y, z) => ((x + y + z) & 1) === 0 ? 0xf7e1b0 : 0xe3ba6d;
  const warmGlow = (x, y, z) => (y % 4 < 2 ? 0xffdd8f : 0xffb347);

  // 1. Grounded Sandstone & Sand Terrace Compound (X = 4..139, Z = 4..115)
  for (let z = 4; z <= 115; z += 1) {
    for (let x = 4; x <= 139; x += 1) {
      const inMainPad = x >= 8 && x <= 135 && z >= 8 && z <= 111;
      const inRimDrift =
        x <= 12 || x >= 131 || z <= 12 || z >= 107;
      for (let y = 0; y <= (inMainPad ? 4 : 2); y += 1) {
        if (inRimDrift && y === 0) {
          g.set(x, y, z, desertSand(x, y, z), 'sand');
        } else if (y === 4 && x >= 10 && x <= 133 && z >= 10 && z <= 109) {
          g.set(x, y, z, sandstoneXZ(x, y, z), 'stone');
        } else {
          g.set(x, y, z, inRimDrift ? desertSand(x, y, z) : sandstoneXY(x, y, z), inRimDrift ? 'sand' : 'stone');
        }
      }
    }
  }
  // Exact low sandbank lips touching bounds X=4..139, Z=4..115
  g.box(4, 0, 12, 12, 2, 102, desertSand, 'sand');
  g.box(131, 0, 14, 139, 2, 104, desertSand, 'sand');
  g.box(14, 0, 4, 124, 2, 12, desertSand, 'sand');
  g.box(16, 0, 107, 122, 2, 115, desertSand, 'sand');

  // 2. Stepped Adobe Dwelling Massing
  // Lower primary wing: X = 12..126, Z = 10..70, floorY = 5, roofDeckY = 52, parapetTop = 60
  // Taller west tower/alcove room: X = 12..66, Z = 10..62, roofDeckY = 68, parapetTop = 76
  const lowX0 = 12;
  const lowX1 = 126;
  const lowZ0 = 10;
  const lowZ1 = 70;
  const lowRoofY = 52;
  const lowParapetY = 60;

  const hiX0 = 12;
  const hiX1 = 68;
  const hiZ0 = 10;
  const hiZ1 = 62;
  const hiRoofY = 68;
  const hiParapetY = 76;

  // Build lower hall walls & flat roof terrace deck
  for (let y = 5; y <= lowRoofY; y += 1) {
    for (let x = lowX0; x <= lowX1; x += 1) {
      for (const wz of [lowZ0, lowZ0 + 1, lowZ0 + 2, lowZ1 - 2, lowZ1 - 1, lowZ1]) {
        g.set(x, y, wz, adobeXY(x, y, wz), 'plaster');
      }
    }
    for (let z = lowZ0; z <= lowZ1; z += 1) {
      for (const wx of [lowX0, lowX0 + 1, lowX0 + 2, lowX1 - 2, lowX1 - 1, lowX1]) {
        g.set(wx, y, z, adobeZY(wx, y, z), 'plaster');
      }
    }
  }
  // Ground floor interior & lower terrace roof slab
  g.box(lowX0 + 2, 5, lowZ0 + 2, lowX1 - 2, 6, lowZ1 - 2, sandstoneXZ, 'stone');
  g.box(lowX0, lowRoofY - 2, lowZ0, lowX1, lowRoofY, lowZ1, ochreXZ, 'plaster');
  // Subtle terracotta parapet coping & crenellations wrapping lower roof
  for (let y = lowRoofY + 1; y <= lowParapetY; y += 1) {
    const isCap = y === lowParapetY;
    for (let x = lowX0; x <= lowX1; x += 1) {
      if (isCap && x >= hiX1) g.set(x, y, lowZ0, terracotta(x, y, lowZ0), 'tile');
      else if (x >= hiX1) g.box(x, y, lowZ0, x, y, lowZ0 + 2, adobeXY, 'plaster');
      // Leave clean rooftop doorway gap along Z1 where exterior steps arrive (x = 98..112)
      if (!(x >= 98 && x <= 112)) {
        if (isCap) g.box(x, y, lowZ1 - 2, x, y, lowZ1, terracottaDark, 'tile');
        else g.box(x, y, lowZ1 - 2, x, y, lowZ1, adobeXY, 'plaster');
      }
    }
    for (let z = lowZ0; z <= lowZ1; z += 1) {
      if (isCap) g.box(lowX1 - 2, y, z, lowX1, y, z, terracottaDark, 'tile');
      else g.box(lowX1 - 2, y, z, lowX1, y, z, adobeZY, 'plaster');
      if (z >= hiZ1) {
        if (isCap) g.box(lowX0, y, z, lowX0 + 2, y, z, terracottaDark, 'tile');
        else g.box(lowX0, y, z, lowX0 + 2, y, z, adobeZY, 'plaster');
      }
    }
  }
  // Stepped corner adobe parapet merlons on lower wing
  for (const [mx, mz] of [[lowX1 - 1, lowZ0 + 1], [lowX1 - 1, lowZ1 - 1]]) {
    g.box(mx - 2, lowParapetY, mz - 2, mx + 2, lowParapetY + 3, mz + 2, adobeXY, 'plaster');
    g.box(mx - 2, lowParapetY + 4, mz - 2, mx + 2, lowParapetY + 4, mz + 2, terracottaDark, 'tile');
  }

  // Build taller stepped upper west room & roof terrace
  for (let y = lowRoofY; y <= hiRoofY; y += 1) {
    for (let x = hiX0; x <= hiX1; x += 1) {
      for (const wz of [hiZ0, hiZ0 + 1, hiZ0 + 2, hiZ1 - 2, hiZ1 - 1, hiZ1]) {
        g.set(x, y, wz, adobeXY(x, y, wz), 'plaster');
      }
    }
    for (let z = hiZ0; z <= hiZ1; z += 1) {
      for (const wx of [hiX0, hiX0 + 1, hiX0 + 2, hiX1 - 2, hiX1 - 1, hiX1]) {
        g.set(wx, y, z, adobeZY(wx, y, z), 'plaster');
      }
    }
  }
  g.box(hiX0, hiRoofY - 2, hiZ0, hiX1, hiRoofY, hiZ1, ochreXZ, 'plaster');
  for (let y = hiRoofY + 1; y <= hiParapetY; y += 1) {
    const isCap = y === hiParapetY;
    const fn = isCap ? terracottaDark : adobeXY;
    const mat = isCap ? 'tile' : 'plaster';
    g.box(hiX0, y, hiZ0, hiX1, y, hiZ0 + 2, fn, mat);
    g.box(hiX0, y, hiZ1 - 2, hiX1, y, hiZ1, fn, mat);
    g.box(hiX0, y, hiZ0, hiX0 + 2, y, hiZ1, isCap ? terracottaDark : adobeZY, mat);
    g.box(hiX1 - 2, y, hiZ0, hiX1, y, hiZ1, isCap ? terracottaDark : adobeZY, mat);
  }
  // Short masonry steps linking lower terrace deck (y=52) up to upper terrace deck (y=68)
  for (let s = 0; s < 8; s += 1) {
    g.box(hiX1 + 1, lowRoofY, 26 + s * 3, hiX1 + 10, lowRoofY + 2 + s * 2, 29 + s * 3, adobeZY, 'plaster');
    g.box(hiX1 + 1, lowRoofY + 2 + s * 2, 26 + s * 3, hiX1 + 10, lowRoofY + 2 + s * 2, 29 + s * 3, sandstoneXZ, 'stone');
  }
  // Carve access opening cleanly through upper terrace east parapet at z = 44..56
  g.clearBox(hiX1 - 3, hiRoofY + 1, 44, hiX1 + 1, hiParapetY + 2, 56);

  // Subtle battered adobe buttresses on rear (-Z) & west (-X) walls
  for (const bx of [24, 62, 102]) {
    for (let y = 5; y <= 34; y += 1) {
      const depth = Math.max(1, Math.round((1 - (y - 5) / 30) * 4));
      g.box(bx - 3, y, lowZ0 - depth, bx + 3, y, lowZ0, adobeXY, 'plaster');
    }
  }

  // 3. Exposed Projecting Cedar Viga Beams along roof deck friezes
  for (let x = lowX0 + 6; x <= lowX1 - 6; x += 8) {
    // Front lower facade
    g.box(x, lowRoofY - 3, lowZ1, x + 2, lowRoofY - 1, lowZ1 + 5, cedarBeam, 'timber');
    g.box(x, lowRoofY - 3, lowZ1 + 5, x + 2, lowRoofY - 1, lowZ1 + 5, vigaEnd, 'endgrain');
    // Rear lower facade
    if (x > hiX1) {
      g.box(x, lowRoofY - 3, lowZ0 - 5, x + 2, lowRoofY - 1, lowZ0, cedarBeam, 'timber');
      g.box(x, lowRoofY - 3, lowZ0 - 5, x + 2, lowRoofY - 1, lowZ0 - 5, vigaEnd, 'endgrain');
    }
  }
  for (let x = hiX0 + 6; x <= hiX1 - 6; x += 8) {
    // High room front & rear vigas
    g.box(x, hiRoofY - 3, hiZ1, x + 2, hiRoofY - 1, hiZ1 + 5, cedarBeam, 'timber');
    g.box(x, hiRoofY - 3, hiZ1 + 5, x + 2, hiRoofY - 1, hiZ1 + 5, vigaEnd, 'endgrain');
    g.box(x, hiRoofY - 3, hiZ0 - 5, x + 2, hiRoofY - 1, hiZ0, cedarBeam, 'timber');
    g.box(x, hiRoofY - 3, hiZ0 - 5, x + 2, hiRoofY - 1, hiZ0 - 5, vigaEnd, 'endgrain');
  }
  for (let z = lowZ0 + 6; z <= lowZ1 - 6; z += 8) {
    g.box(lowX1, lowRoofY - 3, z, lowX1 + 5, lowRoofY - 1, z + 2, cedarBeam, 'timber');
    g.box(lowX1 + 5, lowRoofY - 3, z, lowX1 + 5, lowRoofY - 1, z + 2, vigaEnd, 'endgrain');
    if (z <= hiZ1 - 4) {
      g.box(hiX0 - 5, hiRoofY - 3, z, hiX0, hiRoofY - 1, z + 2, cedarBeam, 'timber');
      g.box(hiX0 - 5, hiRoofY - 3, z, hiX0 - 5, hiRoofY - 1, z + 2, vigaEnd, 'endgrain');
    }
  }

  // 4. Dry Burnt-Terracotta Roof Drainage Spouts (canales, hollow open tops, zero static fluid!)
  const addSpoutZ = (sx, y, wz, sign) => {
    g.box(sx - 2, y, wz, sx + 2, y, wz + sign * 6, terracottaDark, 'tile');
    g.box(sx - 2, y + 1, wz, sx - 2, y + 2, wz + sign * 6, terracotta, 'tile');
    g.box(sx + 2, y + 1, wz, sx + 2, y + 2, wz + sign * 6, terracotta, 'tile');
    g.clearBox(sx - 1, y + 1, wz - sign * 2, sx + 1, y + 3, wz + sign * 6);
  };
  addSpoutZ(86, lowRoofY + 1, lowZ1, 1);
  addSpoutZ(102, lowRoofY + 1, lowZ0, -1);
  addSpoutZ(38, hiRoofY + 1, hiZ1, 1);
  addSpoutZ(38, hiRoofY + 1, hiZ0, -1);
  // Subtle dry terracotta drainage spouts & horizontal plaster relief bands on side (+X) & rear (-Z) walls
  g.box(lowX1, lowRoofY + 1, 36, lowX1 + 6, lowRoofY + 1, 40, terracottaDark, 'tile');
  g.box(lowX1, lowRoofY + 2, 36, lowX1 + 6, lowRoofY + 3, 36, terracotta, 'tile');
  g.box(lowX1, lowRoofY + 2, 40, lowX1 + 6, lowRoofY + 3, 40, terracotta, 'tile');
  g.clearBox(lowX1 - 2, lowRoofY + 2, 37, lowX1 + 6, lowRoofY + 3, 39);
  for (const bandY of [20, 36]) {
    g.box(lowX1, bandY, lowZ0 + 4, lowX1 + 1, bandY + 1, lowZ1 - 4, shadeColorHex(0xc48b55, 0.96), 'plaster');
    g.box(lowX0 + 4, bandY, lowZ0 - 1, lowX1 - 4, bandY + 1, lowZ0, shadeColorHex(0xc48b55, 0.96), 'plaster');
  }

  // 5. Wooden Shade Pergola crowning Upper Rooftop Terrace (reaching exact y = 95 = 4.80m!)
  const pgX0 = hiX0 + 4;
  const pgX1 = hiX1 - 4;
  const pgZ0 = hiZ0 + 6;
  const pgZ1 = hiZ1 - 6;
  const pgTopY = 93;
  // Four corner cedar posts anchored squarely into upper parapet floor (y=68)
  for (const px of [pgX0, pgX1]) {
    for (const pz of [pgZ0, pgZ1]) {
      g.box(px - 1, hiRoofY, pz - 1, px + 1, pgTopY, pz + 1, cedarBeam, 'timber');
    }
  }
  // Twin heavy longitudinal beams + diagonal knee braces + projecting rafter poles
  g.box(pgX0 - 3, pgTopY - 2, pgZ0 - 1, pgX1 + 3, pgTopY, pgZ0 + 1, cedarBeam, 'timber');
  g.box(pgX0 - 3, pgTopY - 2, pgZ1 - 1, pgX1 + 3, pgTopY, pgZ1 + 1, cedarBeam, 'timber');
  for (const px of [pgX0, pgX1]) {
    const sx = px === pgX0 ? 1 : -1;
    for (const pz of [pgZ0, pgZ1]) {
      drawLine6(g, px, pgTopY - 10, pz, px + sx * 8, pgTopY - 2, pz, cedarBeam, 'timber', 1.15);
    }
  }
  for (let x = pgX0 - 2; x <= pgX1 + 2; x += 6) {
    g.box(x, pgTopY + 1, pgZ0 - 4, x + 1, pgTopY + 2, pgZ1 + 4, shadeColorHex(0x6e4b2e, 0.96), 'timber');
  }
  // Draped striped indigo-saffron woven sun cloth undulating gently across pergola rafters (max y = 95!)
  for (let x = pgX0 + 1; x <= pgX1 - 1; x += 1) {
    for (let z = pgZ0; z <= pgZ1; z += 1) {
      const sag = Math.sin(((x - pgX0) / (pgX1 - pgX0)) * Math.PI * 3) < -0.55 ? 0 : 1;
      const clothY = pgTopY + 2 + (sag === 1 && ((z - pgZ0) % 7 !== 0) ? 0 : 0);
      g.set(x, clothY, z, shadeCloth(x, clothY, z), 'fabric');
      // Small scalloped valance flap along north & south edges
      if (z === pgZ0 || z === pgZ1) {
        const drop = 2 + (Math.floor(x / 4) % 2);
        g.box(x, pgTopY + 1 - drop, z, x, pgTopY + 1, z, shadeCloth, 'fabric');
      }
    }
  }

  // 6. Bright Cobalt-Blue Recessed Timber Front Door & Glazed Mosaic Tile Arch (+Z)
  const doorCx = 46;
  // Glazed turquoise/cobalt/cream mosaic surround (21 vox = 1.05m clear door opening)
  g.box(doorCx - 13, 5, lowZ1 - 2, doorCx + 13, 44, lowZ1 + 2, adobeXY, 'plaster');
  for (let y = 10; y <= 42; y += 1) {
    const colFn = ((Math.floor(y / 3)) % 2 === 0) ? cobaltTrim : creamGlaze;
    g.box(doorCx - 12, y, lowZ1 + 1, doorCx - 11, y, lowZ1 + 2, colFn, 'glaze');
    g.box(doorCx + 11, y, lowZ1 + 1, doorCx + 12, y, lowZ1 + 2, colFn, 'glaze');
  }
  // Stepped glazed tile lintel arch framing the cobalt door
  g.box(doorCx - 12, 41, lowZ1 + 1, doorCx + 12, 43, lowZ1 + 2, cobaltTrim, 'glaze');
  g.box(doorCx - 9, 43, lowZ1 + 1, doorCx + 9, 44, lowZ1 + 2, turquoiseGlaze, 'glaze');
  g.box(doorCx - 6, 45, lowZ1 + 1, doorCx + 6, 45, lowZ1 + 2, creamGlaze, 'glaze');

  // Deeply recessed cobalt-blue studded plank doorway
  g.clearBox(doorCx - 10, 6, lowZ1 - 2, doorCx + 10, 40, lowZ1 + 2);
  g.box(doorCx - 10, 6, lowZ1 - 2, doorCx + 10, 40, lowZ1 - 1, cobaltDoor, 'timber');
  // Recessed brass knockers, strap hinges & decorative domed studs
  for (const sy of [14, 24, 34]) {
    for (const sx of [doorCx - 8, doorCx - 4, doorCx, doorCx + 4, doorCx + 8]) {
      g.set(sx, sy, lowZ1, desertBrass(sx, sy, lowZ1), 'brass');
    }
  }
  g.box(doorCx + 5, 21, lowZ1, doorCx + 7, 25, lowZ1, desertBrass, 'brass');
  // Threshold stone stoop step
  g.box(doorCx - 12, 5, lowZ1, doorCx + 12, 5, lowZ1 + 7, sandstoneXZ, 'stone');
  // Small cedar timber lintel overhang above entry casting crisp desert shadow
  g.box(doorCx - 13, 46, lowZ1 + 1, doorCx + 13, 47, lowZ1 + 6, cedarBeam, 'timber');

  // Brass oasis entry lantern hanging beneath right lintel
  drawLine6(g, doorCx + 10, 46, lowZ1 + 5, doorCx + 10, 39, lowZ1 + 5, desertBrass, 'brass', 0.4);
  g.box(doorCx + 9, 37, lowZ1 + 4, doorCx + 11, 38, lowZ1 + 6, desertBrass, 'brass');
  g.box(doorCx + 9, 33, lowZ1 + 4, doorCx + 11, 36, lowZ1 + 6, warmGlow, 'emissive_rune');
  g.box(doorCx + 8, 32, lowZ1 + 3, doorCx + 12, 32, lowZ1 + 7, desertBrass, 'brass');

  // Helper: recessed arched mashrabiya lattice window with glowing amber core behind glass
  const addMashrabiyaZ = (wx, wy, wz, sign, wHalf = 6, h = 13) => {
    const backZ = wz - sign * 2;
    g.box(wx - wHalf - 2, wy - 2, backZ, wx + wHalf + 2, wy + h + 2, wz + sign * 1, adobeXY, 'plaster');
    g.box(wx - wHalf - 2, wy - 2, wz, wx + wHalf + 2, wy - 1, wz + sign * 2, turquoiseGlaze, 'glaze');
    g.clearBox(wx - wHalf, wy, wz - sign * 1, wx + wHalf, wy + h, wz + sign * 2);
    for (let yy = wy; yy <= wy + h; yy += 1) {
      for (let xx = wx - wHalf; xx <= wx + wHalf; xx += 1) {
        g.set(xx, yy, backZ, warmGlow(xx, yy, backZ), 'emissive_rune');
        g.set(xx, yy, wz - sign * 1, amberGlass(xx, yy, wz), 'glass');
      }
    }
    // Carved cedar wood lattice grille framing the opening
    for (let xx = wx - wHalf + 2; xx <= wx + wHalf - 2; xx += 4) {
      g.box(xx, wy, wz, xx, wy + h, wz, cedarBeam, 'timber');
    }
    for (let yy = wy + 3; yy <= wy + h - 3; yy += 4) {
      g.box(wx - wHalf, yy, wz, wx + wHalf, yy, wz, cedarBeam, 'timber');
    }
    // Small projecting wood sun-hood
    g.box(wx - wHalf - 2, wy + h + 1, wz, wx + wHalf + 2, wy + h + 2, wz + sign * 3, cedarBeam, 'timber');
  };

  addMashrabiyaZ(82, 22, lowZ1, 1, 6, 13);
  addMashrabiyaZ(110, 22, lowZ1, 1, 4, 12);
  addMashrabiyaZ(38, 56, hiZ1, 1, 6, 9);
  addMashrabiyaZ(92, 24, lowZ0, -1, 6, 12);
  addMashrabiyaZ(38, 24, lowZ0, -1, 6, 12);

  // 7. Walled Front Oasis Courtyard (+Z, Z = 70..108, X = 12..126) with arched gate & exterior stair!
  const cyWallY = 24;
  // West courtyard wall (x = 12..14)
  g.box(12, 5, lowZ1, 14, cyWallY, 108, adobeZY, 'plaster');
  g.box(12, cyWallY + 1, lowZ1, 14, cyWallY + 1, 108, terracottaDark, 'tile');
  // East courtyard wall (x = 124..126)
  g.box(124, 5, lowZ1, 126, cyWallY, 108, adobeZY, 'plaster');
  g.box(124, cyWallY + 1, lowZ1, 126, cyWallY + 1, 108, terracottaDark, 'tile');
  // South courtyard front wall (z = 106..108) with generous open arched portal centered at doorCx = 46!
  g.box(12, 5, 106, doorCx - 12, cyWallY, 108, adobeXY, 'plaster');
  g.box(12, cyWallY + 1, 106, doorCx - 12, cyWallY + 1, 108, terracottaDark, 'tile');
  g.box(doorCx + 12, 5, 106, 126, cyWallY, 108, adobeXY, 'plaster');
  g.box(doorCx + 12, cyWallY + 1, 106, 126, cyWallY + 1, 108, terracottaDark, 'tile');
  // Gate pillars crowned with cobalt glazed finials
  for (const gx of [doorCx - 13, doorCx + 13]) {
    g.box(gx - 2, 5, 104, gx + 2, cyWallY + 8, 109, adobeXY, 'plaster');
    g.box(gx - 2, cyWallY + 9, 104, gx + 2, cyWallY + 10, 109, cobaltTrim, 'glaze');
    g.box(gx - 1, cyWallY + 11, 105, gx + 1, cyWallY + 13, 108, terracotta, 'tile');
  }
  // Street-facing cobalt/turquoise glazed ceramic tile frieze & arched blind niche breaking up front courtyard wall
  for (let x = 68; x <= 114; x += 6) {
    g.box(x, 18, 108, x + 3, 21, 109, ((x / 6) & 1) === 0 ? cobaltTrim : turquoiseGlaze, 'glaze');
    g.box(x + 1, 19, 109, x + 2, 20, 109, creamGlaze, 'glaze');
  }
  // Subtle recessed cream-bordered wall niche on wide front courtyard face
  g.box(85, 8, 107, 97, 17, 108, creamGlaze, 'glaze');
  g.clearBox(87, 10, 108, 95, 15, 109);
  g.box(89, 10, 107, 93, 14, 107, terracotta, 'tile');

  // Exterior adobe staircase inside east courtyard climbing straight up to rooftop terrace (x = 112..123)!
  for (let s = 0; s < 16; s += 1) {
    const sy = 5 + s * 3;
    const sz = 103 - s * 2;
    g.box(112, 5, sz - 2, 123, sy + 2, sz, adobeZY, 'plaster');
    g.box(112, sy + 2, sz - 2, 123, sy + 2, sz, sandstoneXZ, 'stone');
  }
  // Low stair parapet wall along inner side (x=111)
  for (let s = 0; s < 16; s += 1) {
    const sy = 11 + s * 3;
    const sz = 103 - s * 2;
    g.box(111, 5, sz - 2, 111, sy, sz, adobeZY, 'plaster');
  }

  // 8. Clustered Dry Clay Water Jars, Glazed Amphorae, Bench & Potted Desert Aloe!
  // Front courtyard jar cluster nestled beside west wall
  drawClayJar(g, 24, 5, 92, 17, 5.2, terracotta, 'tile', 0xc96844);
  drawClayJar(g, 33, 5, 97, 13, 4.2, cobaltTrim, 'glaze', 0xebe0c7);
  drawClayJar(g, 22, 5, 81, 11, 3.6, shadeColorHex(0xc46f48, 0.96), 'tile', 0xd88e64);
  // Roof terrace amphora trio beneath pergola edge
  drawClayJar(g, 82, lowRoofY + 1, 22, 14, 4.6, terracotta, 'tile', 0xc96844);
  drawClayJar(g, 92, lowRoofY + 1, 24, 12, 4.2, creamGlaze, 'glaze', 0x2674d6);
  // Side rear dry amphora pair
  drawClayJar(g, 132, 5, 62, 14, 4.2, terracotta, 'tile', 0xd88e64);
  drawClayJar(g, 132, 5, 48, 11, 3.5, terracottaDark, 'tile', 0xc96844);

  // Built-in plastered adobe courtyard bench with vibrant woven desert cushion
  g.box(68, 5, 76, 98, 12, 85, adobeXY, 'plaster');
  g.box(70, 12, 77, 96, 13, 84, cushionCloth, 'fabric');

  // Glazed terracotta courtyard planter holding spiky desert aloe / agave succulent
  drawClayJar(g, 100, 5, 94, 10, 4.4, creamGlaze, 'glaze', 0x2c9ea1);
  for (let i = 0; i < 6; i += 1) {
    const a = (i / 6) * Math.PI * 2;
    drawLine6(
      g,
      100, 13, 94,
      100 + Math.cos(a) * 5.5, 22 + (i % 2) * 3, 94 + Math.sin(a) * 5.5,
      desertAloe, 'foliage', 0.9
    );
  }
  drawLine6(g, 100, 13, 94, 100, 26, 94, desertAloe, 'foliage', 1.0);

  return g;
}

export function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_courtyard_floor`,
      minX: -2.8,
      maxX: 2.2,
      minZ: 0.9,
      maxZ: 2.4,
      topY: 0.25,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'stone',
    }),
    Object.freeze({
      id: `span_${entryId}_interior_floor`,
      minX: -2.8,
      maxX: 2.6,
      minZ: -2.3,
      maxZ: 0.5,
      topY: 0.35,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'stone',
    }),
    Object.freeze({
      id: `span_${entryId}_lower_roof_terrace`,
      minX: -0.1,
      maxX: 2.6,
      minZ: -2.3,
      maxZ: 0.5,
      topY: 2.65,
      bottomY: 2.5,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'plaster',
    }),
    Object.freeze({
      id: `span_${entryId}_upper_pergola_deck`,
      minX: -2.8,
      maxX: -0.2,
      minZ: -2.3,
      maxZ: 0.1,
      topY: 3.45,
      bottomY: 3.3,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'plaster',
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
    heightGroundShade: 0.1,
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
  name: '绿洲庭院土坯屋',
  nameEn: 'Oasis Courtyard Adobe Dwelling',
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
