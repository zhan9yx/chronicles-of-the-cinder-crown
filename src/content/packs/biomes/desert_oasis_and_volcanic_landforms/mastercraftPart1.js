/**
 * @file src/content/packs/biomes/desert_oasis_and_volcanic_landforms/mastercraftPart1.js
 * Session 2 Wave 10 Carbon-08 V3 Mastercraft Part 1/2 (16 entries):
 * - 7 Desert & Volcanic Mineral Micro-Landscapes (small_props_culinary_relics, vs = 0.0075m..0.0078m, max side <= 1.14m)
 * - 9 Oasis Founts, Date Palms, Golden Poplar & Redrock Arch Landforms (flora_and_landforms, vs = 0.026m..0.040m)
 */

import { finish, grid, paint, strand, upgrade } from '../../../../core/VoxelV3SurfaceCraft.js';

const PROP_VS = 0.0078;
const FLUME_VS = 0.0075;

function duneSand(baseHex, crestHex) {
  const a = paint('tile', baseHex);
  const b = paint('plaster', crestHex);
  return (x, y, z) => {
    const ripple = Math.sin(x * 0.22 + z * 0.14 + Math.sin(z * 0.08) * 1.6);
    return ripple > 0.18 ? b(x, y, z) : a(x, y, z);
  };
}

function canyonStrata(paletteHexes) {
  const shaders = paletteHexes.map((hex, i) => paint(i % 2 === 0 ? 'ashlar' : 'plaster', hex));
  return (x, y, z) => {
    const warp = Math.round(Math.sin(x * 0.07 + z * 0.05) * 2.4 + Math.cos(z * 0.09) * 1.5);
    const band = Math.abs(Math.floor((y + warp) / 6)) % shaders.length;
    return shaders[band](x, y, z);
  };
}

function finalizeGrounded(id, g, ctx) {
  g.pruneFloatingVoxels({ policy: 'ground' });
  return finish(id, g, ctx);
}

// ============================================================================
// Group A: 7 Desert & Volcanic Mineral Micro-Landscapes (rule.index === 1)
// ============================================================================

// 1. c10_dsv_bleached_bone_sand_mound (max side ~0.92m <= 1.12m)
function buildBleachedBoneSandMoundV3(id, ctx) {
  const g = grid(120, 60, 94, PROP_VS);
  const sand = duneSand(0xd9ab5f, 0xf0c984);
  const sandShade = paint('plaster', 0xb3813e);
  const bone = paint('ashlar', 0xf0ebe0);
  const boneOld = paint('plaster', 0xc8beaa);
  const horn = paint('timber', 0xa8987e);
  const scrub = paint('thatch', 0x56823b);

  for (let z = 3; z <= 90; z += 1) {
    for (let x = 3; x <= 116; x += 1) {
      const nx = (x - 60) / 56;
      const nz = (z - 47) / 43;
      const d2 = nx * nx + nz * nz;
      if (d2 > 1.0) continue;
      const h = Math.max(2, Math.round((1 - d2) * 14 + Math.sin(nx * 2.1) * 2));
      g.box(x, 0, z, x, h, z, nx > 0.25 ? sandShade : sand);
    }
  }

  g.ellipsoid(85, 19, 47, 13, 8, 10, bone);
  g.ellipsoid(97, 15, 47, 9, 6, 7, boneOld);
  g.clearBox(86, 18, 36, 92, 23, 41);
  g.clearBox(86, 18, 53, 92, 23, 58);
  g.clearBox(101, 14, 44, 106, 18, 50);
  strand(g, [[80, 22, 39], [73, 31, 26], [79, 41, 17], [90, 47, 15]], horn, 2.5);
  strand(g, [[80, 22, 55], [73, 31, 68], [79, 41, 77], [90, 47, 79]], horn, 2.5);

  strand(g, [[20, 11, 47], [46, 16, 46], [72, 18, 47]], boneOld, 2.6);
  for (let vx = 24; vx <= 68; vx += 11) {
    strand(g, [[vx, 16, 47], [vx - 2, 24, 47]], bone, 1.4);
  }

  for (const [rx, topY, spanZ] of [[29, 44, 22], [41, 52, 26], [53, 56, 27], [65, 48, 24]]) {
    strand(g, [[rx, 13, 47 - spanZ], [rx - 2, Math.round(topY * 0.68), 47 - spanZ - 3], [rx + 1, topY, 47 - 7]], bone, 1.9);
    strand(g, [[rx, 13, 47 + spanZ], [rx - 2, Math.round(topY * 0.68), 47 + spanZ + 3], [rx + 1, topY, 47 + 7]], boneOld, 1.9);
  }

  g.ellipsoid(47, 17, 39, 6, 4, 5, scrub);
  for (const [bx, by, bz, col] of [[45, 21, 37, 0xf25c7f], [49, 22, 40, 0xff9eb5], [47, 20, 43, 0xf7d24c]]) {
    g.ellipsoid(bx, by, bz, 1.8, 1.8, 1.8, col);
  }

  return finalizeGrounded(id, g, ctx);
}

// 2. c10_dsv_desert_rose_gypsum_cluster (max side ~0.88m <= 0.96m)
function buildDesertRoseGypsumClusterV3(id, ctx) {
  const g = grid(120, 70, 114, PROP_VS);
  const saltCrust = paint('ashlar', 0xe8dfd0);
  const sabkhaSand = paint('tile', 0xcfa16b);
  const brineClay = paint('plaster', 0x8f6942);
  const roseDeep = paint('plaster', 0xc47e58);
  const roseMid = paint('plaster', 0xdfa684);
  const roseWarm = paint('ashlar', 0xebc09e);
  const roseRim = paint('ashlar', 0xf6eadb);

  for (let z = 3; z <= 110; z += 1) {
    for (let x = 3; x <= 116; x += 1) {
      const nx = (x - 60) / 56;
      const nz = (z - 57) / 53;
      const d = Math.hypot(nx, nz);
      if (d > 1.0) continue;
      const h = Math.max(2, Math.round((1 - d * d) * 9));
      const fn = d > 0.78 ? saltCrust : d < 0.35 ? brineClay : sabkhaSand;
      g.box(x, 0, z, x, h, z, fn);
    }
  }

  // Watertight implicit grid-space lenticular gypsum petal blade (zero forward-splat Moire pinholes)
  const stampPetal = (cx, cy, cz, radius, yaw, tilt, thick = 2.6, shadeFn = roseMid) => {
    const ca = Math.cos(yaw);
    const sa = Math.sin(yaw);
    const ct = Math.cos(tilt);
    const st = Math.sin(tilt);
    const ux = ca * ct;
    const uy = st;
    const uz = sa * ct;
    const vx = -sa;
    const vz = ca;
    const wx = -ca * st;
    const wy = ct;
    const wz = -sa * st;

    const bound = Math.ceil(radius + thick + 1);
    const x0 = Math.max(1, Math.floor(cx - bound));
    const x1 = Math.min(g.dimX - 2, Math.ceil(cx + bound));
    const y0 = Math.max(2, Math.floor(cy - bound));
    const y1 = Math.min(g.dimY - 2, Math.ceil(cy + bound));
    const z0 = Math.max(1, Math.floor(cz - bound));
    const z1 = Math.min(g.dimZ - 2, Math.ceil(cz + bound));

    for (let py = y0; py <= y1; py += 1) {
      const dy = py - cy;
      for (let pz = z0; pz <= z1; pz += 1) {
        const dz = pz - cz;
        for (let px = x0; px <= x1; px += 1) {
          const dx = px - cx;
          const dw = dx * wx + dy * wy + dz * wz;
          if (Math.abs(dw) > thick) continue;
          const du = dx * ux + dy * uy + dz * uz;
          const dv = dx * vx + dz * vz;
          const rho = Math.hypot(du, dv) / radius;
          if (rho > 1.0) continue;
          const halfT = thick * (1 - rho * rho * 0.55);
          if (Math.abs(dw) <= halfT) {
            const fn = rho > 0.85 ? roseRim : rho < 0.36 ? roseDeep : shadeFn;
            g.set(px, py, pz, fn(px, py, pz));
          }
        }
      }
    }
  };

  for (const ros of [
    { cx: 60, cy: 29, cz: 56, scale: 1.0, petals: 7 },
    { cx: 34, cy: 20, cz: 66, scale: 0.58, petals: 4 },
    { cx: 85, cy: 21, cz: 46, scale: 0.60, petals: 4 },
  ]) {
    g.ellipsoid(ros.cx, Math.round(ros.cy * 0.52), ros.cz, 11 * ros.scale, 8 * ros.scale, 11 * ros.scale, roseDeep);
    for (let i = 0; i < ros.petals; i += 1) {
      const yaw = i * 2.39996;
      const tier = i / ros.petals;
      const tilt = 0.36 + tier * 0.76;
      const rad = (17 - tier * 3.5) * ros.scale;
      const ox = ros.cx + Math.cos(yaw) * 5 * ros.scale;
      const oy = ros.cy + tier * 13 * ros.scale - 4;
      const oz = ros.cz + Math.sin(yaw) * 5 * ros.scale;
      stampPetal(ox, oy, oz, rad, yaw + 0.35, tilt, 2.5 * ros.scale + 0.7, i % 2 === 0 ? roseMid : roseWarm);
    }
  }

  return finalizeGrounded(id, g, ctx);
}

// 3. c10_dsv_oasis_terracotta_flume (max side 1.05m <= 1.14m)
function buildOasisTerracottaFlumeV3(id, ctx) {
  const g = grid(148, 78, 98, FLUME_VS);
  const sand = duneSand(0xd9aa5e, 0xedca87);
  const wetLoam = paint('plaster', 0x59422a);
  const ashlar = paint('ashlar', 0xd69f5c);
  const stoneTrim = paint('ashlar', 0xb37c3e);
  const terracotta = paint('tile', 0xb85535);
  const mortar = paint('plaster', 0xd9ac86);
  const cedar = paint('timber', 0x6b462b);
  const water = paint('glaze', 0x26b3b8);
  const deepWater = paint('glaze', 0x187785);
  const moss = paint('thatch', 0x4d8a3c);

  for (let z = 4; z <= 93; z += 1) {
    for (let x = 4; x <= 143; x += 1) {
      const edge = Math.min(x - 4, 143 - x, z - 4, 93 - z);
      if (edge < 0) continue;
      const taper = Math.min(1, edge / 10);
      const h = Math.max(2, Math.round(8 * taper + Math.sin(x * 0.14 + z * 0.16) * 1.2));
      const inSeep = Math.hypot(x - 84, z - 70) < 22;
      g.box(x, 0, z, x, h, z, inSeep ? wetLoam : sand);
    }
  }

  for (const px of [24, 74, 124]) {
    g.box(px - 11, 6, 30, px + 11, 15, 62, stoneTrim);
    g.box(px - 9, 16, 32, px + 9, 34, 60, ashlar);
    g.box(px - 11, 35, 29, px + 11, 39, 63, mortar);
  }

  g.box(8, 40, 31, 139, 44, 61, terracotta);
  g.box(8, 45, 31, 139, 57, 35, terracotta);
  g.box(8, 45, 57, 139, 57, 61, terracotta);
  g.box(7, 55, 29, 140, 58, 35, terracotta);
  g.box(7, 55, 57, 140, 58, 63, terracotta);
  for (const jx of [48, 99]) {
    g.box(jx - 2, 39, 30, jx + 2, 58, 62, mortar);
  }

  g.box(8, 45, 36, 94, 53, 56, deepWater);
  g.box(95, 45, 36, 139, 50, 56, deepWater);
  for (let x = 10; x <= 137; x += 1) {
    const wy = x <= 94 ? 53 : 50;
    const isFoam = (x + Math.round(Math.sin(x * 0.4) * 3)) % 9 === 0;
    g.box(x, wy, 36, x, wy, 56, isFoam ? 0xdcfaf7 : water);
  }

  g.box(91, 45, 28, 97, 72, 32, cedar);
  g.box(91, 45, 60, 97, 72, 64, cedar);
  g.box(91, 69, 28, 97, 73, 64, cedar);
  g.box(93, 48, 35, 95, 68, 57, cedar);
  g.box(92, 68, 43, 96, 76, 49, cedar);

  g.clearBox(81, 50, 57, 87, 58, 63);
  g.box(79, 48, 57, 89, 52, 70, terracotta);
  g.box(81, 10, 66, 87, 51, 69, water);
  g.box(83, 12, 69, 85, 49, 70, 0xe0fcf9);
  g.ellipsoid(84, 11, 71, 11, 4, 9, stoneTrim);
  g.ellipsoid(74, 11, 67, 7, 4, 6, moss);
  g.ellipsoid(95, 11, 73, 8, 4, 6, moss);

  return finalizeGrounded(id, g, ctx);
}

// 4. c10_dsv_wind_honeycomb_tafoni (max side ~0.89m <= 1.10m)
function buildWindHoneycombTafoniV3(id, ctx) {
  const g = grid(118, 94, 88, PROP_VS);
  const strata = canyonStrata([0x9e3b22, 0xc9552e, 0xd98a3c, 0xe8b66d, 0x66444e]);
  const desertSand = paint('tile', 0xd4a45d);
  const caliche = paint('ashlar', 0xebe3d3);
  const pocketShade = paint('plaster', 0x4f2a22);
  const lichen = paint('thatch', 0x8fa858);

  for (let z = 3; z <= 84; z += 1) {
    for (let x = 3; x <= 114; x += 1) {
      const nx = (x - 59) / 55;
      const nz = (z - 44) / 40;
      const d = Math.hypot(nx, nz);
      if (d > 1.0) continue;
      const h = Math.max(2, Math.round((1 - d * d) * 8));
      g.box(x, 0, z, x, h, z, d > 0.74 ? desertSand : strata);
    }
  }

  for (let y = 7; y <= 91; y += 1) {
    const t = (y - 7) / 84;
    const cx = 58 + Math.round(Math.sin(t * 2.4) * 4);
    const cz = 44 - Math.round(t * 3);
    const hw = Math.max(14, Math.round(40 * (1 - t * 0.45) + Math.sin(y * 0.24) * 2));
    const hd = Math.max(10, Math.round(23 * (1 - t * 0.42)));
    g.box(cx - hw, y, cz - hd, cx + hw, y, cz + hd, strata);
  }

  const cavities = [
    [38, 25, 63, 7, 6, 7],
    [59, 28, 65, 8, 7, 8],
    [80, 25, 62, 7, 6, 7],
    [47, 46, 61, 7, 6, 7],
    [69, 48, 60, 7, 6, 7],
    [58, 68, 56, 7, 6, 6],
    [75, 71, 54, 6, 5, 6],
    [46, 33, 24, 7, 6, 7],
    [68, 37, 25, 7, 6, 7],
    [58, 56, 26, 7, 6, 6],
    [63, 80, 52, 5, 5, 5],
  ];
  for (const [cx, cy, cz, rx, ry, rz] of cavities) {
    g.box(cx - rx - 1, cy - ry - 1, cz - 3, cx + rx + 1, cy + ry + 1, cz + 2, caliche);
    g.box(cx - rx + 1, cy - ry + 1, cz - rz, cx + rx - 1, cy + ry - 1, cz - 2, pocketShade);
    g.clearBox(cx - rx + 1, Math.max(9, cy - ry + 1), cz - rz + 2, cx + rx - 1, cy + ry - 1, cz + rz);
  }

  g.box(34, 58, 36, 46, 61, 46, lichen);
  g.box(49, 89, 34, 70, 92, 48, caliche);

  return finalizeGrounded(id, g, ctx);
}

// 5. c10_dsv_obsidian_blade_cluster (max side ~0.95m <= 1.06m)
function buildObsidianBladeClusterV3(id, ctx) {
  const g = grid(116, 124, 108, PROP_VS);
  const scoria = paint('ashlar', 0x22242c);
  const ash = paint('plaster', 0x5c5f69);
  const cinder = paint('ashlar', 0x732d22);
  const obsJet = paint('ashlar', 0x171924);
  const obsBlue = paint('plaster', 0x2f3b5c);
  const obsViolet = paint('ashlar', 0x623f8f);
  const obsCyan = paint('ashlar', 0x63d2e8);

  for (let z = 4; z <= 103; z += 1) {
    for (let x = 4; x <= 111; x += 1) {
      const nx = (x - 58) / 53;
      const nz = (z - 54) / 49;
      const d = Math.hypot(nx, nz);
      if (d > 1.0) continue;
      const h = Math.max(2, Math.round((1 - d * d) * 14));
      const fn = d > 0.78 ? ash : d < 0.3 ? cinder : scoria;
      g.box(x, 0, z, x, h, z, fn);
    }
  }

  const blades = [
    { bx: 58, bz: 54, tx: 60, ty: 122, tz: 54, wx: 13, wz: 4 },
    { bx: 44, bz: 49, tx: 30, ty: 102, tz: 42, wx: 11, wz: 4 },
    { bx: 72, bz: 51, tx: 88, ty: 106, tz: 45, wx: 11, wz: 4 },
    { bx: 53, bz: 64, tx: 44, ty: 94, tz: 80, wx: 4, wz: 11 },
    { bx: 66, bz: 62, tx: 78, ty: 90, tz: 78, wx: 4, wz: 11 },
    { bx: 55, bz: 42, tx: 50, ty: 84, tz: 24, wx: 4, wz: 10 },
    { bx: 38, bz: 58, tx: 20, ty: 72, tz: 62, wx: 9, wz: 3 },
    { bx: 78, bz: 46, tx: 96, ty: 74, tz: 34, wx: 9, wz: 3 },
  ];

  for (let bi = 0; bi < blades.length; bi += 1) {
    const b = blades[bi];
    const edgeFn = bi % 2 === 0 ? obsCyan : obsViolet;
    const steps = b.ty - 9;
    for (let s = 0; s <= steps; s += 1) {
      const t = s / Math.max(1, steps);
      const cx = Math.round(b.bx + (b.tx - b.bx) * t);
      const cy = 9 + s;
      const cz = Math.round(b.bz + (b.tz - b.bz) * t);
      const hx = Math.max(1, Math.round(b.wx * (1 - Math.pow(t, 1.4) * 0.86)));
      const hz = Math.max(1, Math.round(b.wz * (1 - Math.pow(t, 1.4) * 0.86)));
      const bodyFn = Math.floor(s / 12) % 3 === 0 ? obsBlue : obsJet;
      g.box(cx - hx, cy, cz - hz, cx + hx, cy, cz + hz, bodyFn);
      if (hx >= hz) {
        g.box(cx - hx, cy, cz, cx - hx, cy, cz, edgeFn);
        g.box(cx + hx, cy, cz, cx + hx, cy, cz, edgeFn);
      } else {
        g.box(cx, cy, cz - hz, cx, cy, cz - hz, edgeFn);
        g.box(cx, cy, cz + hz, cx, cy, cz + hz, edgeFn);
      }
    }
  }

  return finalizeGrounded(id, g, ctx);
}

// 6. c10_dsv_porous_pumice_scree_heap (max side ~0.90m <= 1.08m)
function buildPorousPumiceScreeHeapV3(id, ctx) {
  const g = grid(118, 56, 104, PROP_VS);
  const tephra = paint('tile', 0x222126);
  const ash = paint('plaster', 0x62646b);
  const pumiceLight = paint('ashlar', 0xd6cec0);
  const pumiceTan = paint('plaster', 0xb3a896);
  const pumiceDark = paint('ashlar', 0x7d7468);
  const redScoria = paint('ashlar', 0x782e24);
  const sulfur = paint('ashlar', 0xebd434);

  for (let z = 3; z <= 100; z += 1) {
    for (let x = 3; x <= 114; x += 1) {
      const nx = (x - 59) / 55;
      const nz = (z - 52) / 48;
      const d = Math.hypot(nx, nz);
      if (d > 1.0) continue;
      const h = Math.max(2, Math.round((1 - d * d) * 9));
      g.box(x, 0, z, x, h, z, d > 0.76 ? ash : tephra);
    }
  }

  const clasts = [
    [57, 25, 51, 20, 17, 17, pumiceLight],
    [36, 19, 47, 15, 12, 14, pumiceTan],
    [79, 21, 55, 16, 13, 15, redScoria],
    [53, 17, 72, 14, 11, 12, pumiceDark],
    [65, 17, 32, 14, 11, 12, pumiceTan],
    [47, 39, 50, 13, 13, 11, pumiceLight],
    [70, 35, 49, 11, 11, 11, pumiceDark],
  ];
  for (const [cx, cy, cz, rx, ry, rz, fn] of clasts) {
    g.ellipsoid(cx, cy, cz, rx, ry, rz, fn);
  }

  for (let i = 0; i < 22; i += 1) {
    const a = i * 2.39996;
    const rad = 5 + (i % 7) * 4.0;
    const px = Math.round(57 + Math.cos(a) * rad * 1.15);
    const pz = Math.round(51 + Math.sin(a) * rad);
    let topY = -1;
    for (let y = 53; y >= 11; y -= 1) {
      if (g.get(px, y, pz)) {
        topY = y;
        break;
      }
    }
    if (topY > 14) {
      const pr = 2 + (i % 2);
      g.clearBox(px - pr, Math.max(10, topY - pr), pz - pr, px + pr, topY + 1, pz + pr);
      if (i % 3 === 0 && g.get(px, topY - pr - 1, pz)) {
        g.box(px - 1, topY - pr - 1, pz - 1, px + 1, topY - pr - 1, pz + 1, sulfur);
      }
    }
  }

  return finalizeGrounded(id, g, ctx);
}

// 7. c10_dsv_hematite_vein_outcrop (max side ~0.90m <= 1.10m)
function buildHematiteVeinOutcropV3(id, ctx) {
  const g = grid(118, 92, 94, PROP_VS);
  const basaltDark = paint('ashlar', 0x252932);
  const basaltMid = paint('plaster', 0x3f4654);
  const hemRed = paint('ashlar', 0x8f251e);
  const hemRust = paint('plaster', 0xb8432a);
  const specSteel = paint('ashlar', 0x758091);
  const specMirror = paint('plaster', 0xb0bccf);
  const ochreDust = paint('tile', 0xc9823c);

  for (let z = 3; z <= 90; z += 1) {
    for (let x = 3; x <= 114; x += 1) {
      const nx = (x - 59) / 55;
      const nz = (z - 47) / 43;
      const d = Math.hypot(nx, nz);
      if (d > 1.0) continue;
      const h = Math.max(2, Math.round((1 - d * d) * 10));
      g.box(x, 0, z, x, h, z, d > 0.76 ? ochreDust : basaltDark);
    }
  }

  g.box(20, 8, 26, 62, 42, 56, basaltDark);
  g.box(58, 8, 40, 98, 38, 70, basaltMid);

  const kidneyNodules = [
    [48, 27, 48, 10], [58, 34, 47, 11], [67, 31, 44, 10],
    [54, 46, 45, 10], [64, 48, 42, 9], [58, 57, 44, 8],
  ];
  for (let i = 0; i < kidneyNodules.length; i += 1) {
    const [kx, ky, kz, kr] = kidneyNodules[i];
    g.ellipsoid(kx, ky, kz, kr, kr * 0.88, kr * 0.92, i % 2 === 0 ? hemRed : hemRust);
  }

  const plates = [
    [[55, 43, 45], [60, 90, 42], 8],
    [[46, 39, 48], [40, 78, 47], 7],
    [[66, 39, 42], [75, 80, 37], 7],
    [[58, 34, 51], [63, 70, 57], 6],
  ];
  for (let i = 0; i < plates.length; i += 1) {
    const [p0, p1, w] = plates[i];
    for (let s = 0; s <= 44; s += 1) {
      const t = s / 44;
      const cx = Math.round(p0[0] + (p1[0] - p0[0]) * t);
      const cy = Math.round(p0[1] + (p1[1] - p0[1]) * t);
      const cz = Math.round(p0[2] + (p1[2] - p0[2]) * t);
      const hw = Math.max(1, Math.round(w * (1 - t * 0.65)));
      const fn = Math.floor(s / 9) % 3 === 0 ? specMirror : i % 2 === 0 ? specSteel : hemRed;
      g.box(cx - hw, cy, cz - 2, cx + hw, cy + 1, cz + 2, fn);
    }
  }

  g.ellipsoid(93, 11, 35, 8, 5, 7, hemRed);
  g.ellipsoid(26, 10, 60, 8, 5, 7, specSteel);

  return finalizeGrounded(id, g, ctx);
}

// ============================================================================
// Group B: 9 Oasis Founts, Date Palms, Golden Poplar & Redrock Arch (rule.index === 4)
// ============================================================================

// 8. c10_dsv_fruiting_date_palm_clump (y >= 3.2m, min(w,d) >= 0.65 * y)
function buildFruitingDatePalmClumpV3(id, ctx) {
  const vs = 0.032; // 140x124x136 -> ~4.48m x 3.97m x 4.35m (min(w,d)/y = 1.10 >> 0.65!)
  const g = grid(142, 126, 138, vs);
  const sand = duneSand(0xdcae62, 0xf0ca86);
  const loam = paint('plaster', 0x523c26);
  const sandstone = paint('ashlar', 0xc99655);
  const water = paint('glaze', 0x28b5b8);
  const palmBark = (x, y, z) =>
    ((y + ((x + z) & 1) * 2) % 5 === 0 ? paint('ashlar', 0x4d311c) : paint('timber', 0x7a5333))(x, y, z);
  const frondDeep = paint('thatch', 0x2d6b32);
  const frondMid = paint('thatch', 0x4f9c3e);
  const frondLime = paint('thatch', 0x82c44b);
  const dateGold = paint('glaze', 0xe0851f);
  const dateRed = paint('glaze', 0xa62c24);

  // Broad oasis spring-margin hummock with sandstone boulders & turquoise seep puddle (y = 0..13)
  for (let z = 3; z <= 134; z += 1) {
    for (let x = 3; x <= 138; x += 1) {
      const nx = (x - 71) / 67;
      const nz = (z - 69) / 65;
      const d = Math.hypot(nx, nz);
      if (d > 1.02) continue;
      const h = Math.max(2, Math.round((1 - Math.min(1, d * d)) * 10 + Math.sin(x * 0.12 + z * 0.1) * 1.4));
      const inPool = Math.hypot(x - 86, z - 82) < 17;
      if (inPool) {
        g.box(x, 0, z, x, 5, z, loam);
        g.box(x, 6, z, x, 7, z, water);
      } else {
        g.box(x, 0, z, x, h, z, d < 0.45 ? loam : sand);
      }
    }
  }
  g.ellipsoid(104, 10, 74, 10, 5, 8, sandstone);
  g.ellipsoid(52, 11, 88, 9, 5, 7, frondMid);

  // Helper sculpting a diamond-scaled leaning date palm with arching pinnate fronds & ripe date clusters
  const growDatePalm = (pts, crownPt, frondLen, frondCount, rBase) => {
    strand(g, pts, palmBark, rBase);
    // Persistent diamond leaf-base husks below crownheart
    g.ellipsoid(crownPt[0], crownPt[1] - 3, crownPt[2], rBase + 1.8, 3.5, rBase + 1.8, palmBark);

    // Hanging heavy golden-amber & crimson ripe date fruit stalks beneath frond crown
    for (let b = 0; b < 4; b += 1) {
      const ba = b * (Math.PI / 2) + 0.4;
      const fx = Math.round(crownPt[0] + Math.cos(ba) * 6);
      const fz = Math.round(crownPt[2] + Math.sin(ba) * 6);
      strand(g, [crownPt, [fx, crownPt[1] - 3, fz], [fx, crownPt[1] - 11, fz]], b % 2 === 0 ? dateGold : dateRed, 2.2);
    }

    // Arching feather-pinnate palm fronds radiating in 2 tiers
    for (let i = 0; i < frondCount; i += 1) {
      const a = (i / frondCount) * Math.PI * 2 + (frondCount % 2) * 0.25;
      const upper = i % 2 === 0;
      const len = frondLen * (upper ? 0.94 : 1.04);
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      const px = -sa;
      const pz = ca;
      const spineFn = i % 3 === 0 ? frondLime : upper ? frondMid : frondDeep;

      let prev = crownPt;
      const segs = 10;
      for (let s = 1; s <= segs; s += 1) {
        const t = s / segs;
        const r = len * t;
        const rise = Math.sin(t * Math.PI * 0.76) * (upper ? 13 : 8) - t * t * (upper ? 9 : 15);
        const cur = [
          Math.round(crownPt[0] + ca * r),
          Math.round(crownPt[1] + rise),
          Math.round(crownPt[2] + sa * r),
        ];
        strand(g, [prev, cur], spineFn, t < 0.35 ? 1.4 : 1.0);
        // Drooping pinnate V-leaflets along both sides of frond rachis
        if (s >= 2 && s <= 9) {
          const pinLen = Math.max(2, Math.round(7.5 * Math.sin(t * Math.PI)));
          const drop = Math.max(1, Math.round(pinLen * 0.55));
          const leafFn = s % 2 === 0 ? frondMid : frondDeep;
          strand(g, [cur, [Math.round(cur[0] + px * pinLen), cur[1] - drop, Math.round(cur[2] + pz * pinLen)]], leafFn, 0);
          strand(g, [cur, [Math.round(cur[0] - px * pinLen), cur[1] - drop, Math.round(cur[2] - pz * pinLen)]], leafFn, 0);
        }
        prev = cur;
      }
    }
  };

  // Three leaning palms splaying into a broad lush oasis canopy (spanning full ~138 x 124 x 134)
  growDatePalm(
    [[68, 8, 66], [74, 38, 63], [83, 74, 60], [90, 108, 58]],
    [90, 108, 58],
    46,
    12,
    4.2
  );
  growDatePalm(
    [[62, 8, 68], [52, 32, 62], [43, 60, 54], [38, 84, 49]],
    [38, 84, 49],
    35,
    10,
    3.5
  );
  growDatePalm(
    [[67, 8, 73], [70, 26, 84], [73, 48, 94], [75, 66, 99]],
    [75, 66, 99],
    34,
    9,
    3.0
  );

  return finalizeGrounded(id, g, ctx);
}

// 9. c10_dsv_oasis_clear_stone_fount
function buildOasisClearStoneFountV3(id, ctx) {
  const vs = 0.034;
  const g = grid(142, 78, 138, vs);
  const sand = duneSand(0xdcae63, 0xf0cb89);
  const travertine = canyonStrata([0xc9934f, 0xe3b36d, 0xf0d5a3]);
  const redrock = canyonStrata([0x8f311b, 0xbd4c2a, 0xd9833b, 0xe8c48e]);
  const deepTeal = paint('glaze', 0x177380);
  const turquoise = paint('glaze', 0x2bb8bd);
  const foam = paint('ashlar', 0xdffaf7);
  const fern = paint('thatch', 0x3b853c);
  const lily = paint('thatch', 0x6abf4b);

  // Rippled desert sand apron + terraced travertine spring basin (y = 0..18)
  for (let z = 3; z <= 134; z += 1) {
    for (let x = 3; x <= 138; x += 1) {
      const nx = (x - 71) / 67;
      const nz = (z - 69) / 65;
      const d = Math.hypot(nx, nz);
      if (d > 1.0) continue;
      const pd = Math.hypot((x - 75) / 44, (z - 73) / 40);
      if (pd < 0.84) {
        g.box(x, 0, z, x, 6, z, travertine);
        g.box(x, 7, z, x, 13, z, pd < 0.52 ? deepTeal : turquoise);
      } else if (pd < 1.04) {
        const rimH = 15 + Math.round(Math.sin(x * 0.18 + z * 0.14) * 2);
        g.box(x, 0, z, x, rimH, z, travertine);
      } else {
        const sandH = Math.max(2, Math.round((1 - d) * 24));
        g.box(x, 0, z, x, sandH, z, sand);
      }
    }
  }

  // Stratified redrock artesian springhead cliff on NW rim (peaking at y = 75)
  g.ellipsoid(42, 28, 42, 26, 24, 22, redrock);
  g.ellipsoid(36, 52, 38, 19, 23, 17, redrock);
  g.box(22, 62, 26, 50, 68, 48, travertine);

  // Two-step cascading turquoise & white-foam waterfall pouring into fount pool
  g.box(43, 34, 42, 53, 52, 52, turquoise);
  g.box(46, 13, 49, 57, 36, 60, turquoise);
  strand(g, [[46, 51, 46], [50, 35, 53], [54, 14, 60]], foam, 2.2);
  g.ellipsoid(56, 13, 62, 9, 2, 8, foam);

  // Floating lotus lily pads with pink blooms & lush waterside fern clusters
  for (const [lx, lz] of [[78, 66], [90, 78], [68, 86]]) {
    g.ellipsoid(lx, 14, lz, 5.5, 1.0, 5.5, lily);
    g.ellipsoid(lx, 15, lz, 2.0, 1.6, 2.0, 0xf5698c);
  }
  for (const [fx, fz, fr] of [[108, 92, 11], [98, 106, 9], [40, 88, 10]]) {
    g.ellipsoid(fx, 18, fz, fr, 7, fr, fern);
  }

  return finalizeGrounded(id, g, ctx);
}

// 10. c10_dsv_dune_columnar_cactus (y >= 3.2m, min(w,d) >= 0.65 * y)
function buildDuneColumnarCactusV3(id, ctx) {
  const vs = 0.030; // 122x120x118 -> ~3.66m x 3.60m x 3.54m (min(w,d)/y = 0.98 >> 0.65!)
  const g = grid(124, 122, 120, vs);
  const sand = duneSand(0xdcae62, 0xf2cc88);
  const redrock = canyonStrata([0x993a22, 0xc7542e, 0xdba058]);
  const cactusBody = paint('scale', 0x2d8246);
  const cactusShade = paint('scale', 0x1b572e);
  const spineRidge = paint('ashlar', 0xe6e2d3);
  const bloomPink = paint('glaze', 0xf2577b);
  const bloomGold = paint('glaze', 0xfad648);

  // Broad rocky desert sand & redrock slab hummock spanning full ~120 x 116 base (y = 0..16)
  for (let z = 3; z <= 116; z += 1) {
    for (let x = 3; x <= 120; x += 1) {
      const nx = (x - 62) / 58;
      const nz = (z - 60) / 56;
      const d = Math.hypot(nx, nz);
      if (d > 1.0) continue;
      const h = Math.max(2, Math.round((1 - d * d) * 14 + Math.sin(x * 0.15 + z * 0.12) * 1.5));
      g.box(x, 0, z, x, h, z, d < 0.35 ? redrock : sand);
    }
  }
  // Flanking desert sandstone boulders & companion golden-crowned barrel cacti near base edge
  g.ellipsoid(26, 14, 34, 14, 9, 12, redrock);
  g.ellipsoid(96, 13, 84, 15, 8, 13, redrock);
  g.ellipsoid(94, 18, 36, 9, 10, 9, cactusBody);
  g.ellipsoid(94, 28, 36, 4, 2, 4, bloomGold);
  g.ellipsoid(30, 17, 84, 8, 9, 8, cactusBody);
  g.ellipsoid(30, 26, 84, 4, 2, 4, bloomPink);

  // Helper sculpting a vertical fluted 8-ribbed saguaro stem segment + crown blossoms
  const stampRibbedColumn = (cx, cz, y0, y1, radius, withCrown = true) => {
    for (let y = y0; y <= y1; y += 1) {
      const taper = y > y1 - 7 ? Math.sqrt(Math.max(0.2, (y1 - y + 1) / 8)) : 1.0;
      const rBase = radius * taper;
      const lim = Math.ceil(rBase + 2);
      for (let dz = -lim; dz <= lim; dz += 1) {
        for (let dx = -lim; dx <= lim; dx += 1) {
          const dist = Math.hypot(dx, dz);
          if (dist > rBase + 1.1) continue;
          const ang = Math.atan2(dz, dx);
          const flute = Math.cos(ang * 8);
          const rEff = rBase + flute * 0.85;
          if (dist <= rEff) {
            const isSpine = dist > rEff - 0.9 && flute > 0.65 && y % 4 === 0;
            const fn = isSpine ? spineRidge : flute < -0.2 ? cactusShade : cactusBody;
            g.set(cx + dx, y, cz + dz, fn(cx + dx, y, cz + dz));
          }
        }
      }
    }
    if (withCrown) {
      for (let b = 0; b < 5; b += 1) {
        const ba = (b / 5) * Math.PI * 2;
        const bx = Math.round(cx + Math.cos(ba) * (radius * 0.48));
        const bz = Math.round(cz + Math.sin(ba) * (radius * 0.48));
        g.ellipsoid(bx, y1 + 1, bz, 2.5, 2.2, 2.5, b % 2 === 0 ? bloomPink : bloomGold);
      }
    }
  };

  // Monarch central ribbed columnar saguaro trunk (y = 11..118) + 4 wide-spreading candelabra arms
  stampRibbedColumn(62, 60, 11, 118, 9.2, true);
  const arms = [
    { yJoint: 44, dx: -1, dz: 0, reach: 28, topY: 96, r: 6.4 },
    { yJoint: 54, dx: 1, dz: 0, reach: 27, topY: 104, r: 6.2 },
    { yJoint: 48, dx: 0, dz: -1, reach: 26, topY: 92, r: 6.0 },
    { yJoint: 60, dx: 0, dz: 1, reach: 25, topY: 100, r: 5.8 },
  ];
  for (const arm of arms) {
    const elbowX = 62 + arm.dx * arm.reach;
    const elbowZ = 60 + arm.dz * arm.reach;
    strand(
      g,
      [
        [62, arm.yJoint, 60],
        [62 + arm.dx * Math.round(arm.reach * 0.6), arm.yJoint - 2, 60 + arm.dz * Math.round(arm.reach * 0.6)],
        [elbowX, arm.yJoint + 6, elbowZ],
      ],
      cactusBody,
      arm.r * 0.82
    );
    stampRibbedColumn(elbowX, elbowZ, arm.yJoint + 5, arm.topY, arm.r, true);
  }

  return finalizeGrounded(id, g, ctx);
}

// 11. c10_dsv_desert_tamarisk_thicket
function buildDesertTamariskThicketV3(id, ctx) {
  const vs = 0.028;
  const g = grid(136, 88, 132, vs);
  const sand = duneSand(0xdcad62, 0xf0ca86);
  const saltFrost = paint('ashlar', 0xebe4d5);
  const redBark = paint('timber', 0x6e2d36);
  const foliage = paint('thatch', 0x567a50);
  const foliageLight = paint('thatch', 0x769c68);

  // Nebkha root-anchored sand mound rimmed with pale alkali salt crust (y = 0..22)
  for (let z = 4; z <= 127; z += 1) {
    for (let x = 4; x <= 131; x += 1) {
      const nx = (x - 68) / 63;
      const nz = (z - 66) / 61;
      const d = Math.hypot(nx, nz);
      if (d > 1.0) continue;
      const h = Math.max(2, Math.round((1 - d * d) * 20 + Math.sin(x * 0.2 + z * 0.18) * 1.5));
      const fn = d > 0.78 && (x + z) % 5 < 3 ? saltFrost : sand;
      g.box(x, 0, z, x, h, z, fn);
    }
  }

  // 11 arching crimson-barked tamarisk branches crowned in grey-green foliage & lilac-pink flower plumes
  for (let i = 0; i < 11; i += 1) {
    const a = (i / 11) * Math.PI * 2;
    const reach = 34 + (i % 3) * 8;
    const topY = 52 + (i % 4) * 7;
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    const mid = [Math.round(68 + ca * reach * 0.52), Math.round(32 + (i % 3) * 5), Math.round(66 + sa * reach * 0.52)];
    const tip = [Math.round(68 + ca * reach), topY, Math.round(66 + sa * reach)];
    strand(g, [[68 + Math.round(ca * 6), 16, 66 + Math.round(sa * 6)], mid, tip], redBark, 2.4);

    // Feathery tamarisk foliage cushion + upright tapering pink-lilac flower spikes
    g.ellipsoid(tip[0], tip[1], tip[2], 12, 7, 12, i % 2 === 0 ? foliage : foliageLight);
    for (let s = -1; s <= 1; s += 1) {
      const px = tip[0] + s * 4;
      const pz = tip[2] + (1 - Math.abs(s)) * 4;
      strand(
        g,
        [[px, tip[1] + 2, pz], [px + Math.round(ca * 4), tip[1] + 16 + (i % 3) * 2, pz + Math.round(sa * 4)]],
        (i + s) % 2 === 0 ? 0xd95b82 : 0xf2a2be,
        1.8
      );
    }
  }
  // Central dense tamarisk crown heart
  g.ellipsoid(68, 56, 66, 18, 10, 18, foliage);
  for (let k = 0; k < 7; k += 1) {
    const ka = k * 0.9;
    strand(
      g,
      [[68 + Math.round(Math.cos(ka) * 7), 60, 66 + Math.round(Math.sin(ka) * 7)], [68 + Math.round(Math.cos(ka) * 9), 78, 66 + Math.round(Math.sin(ka) * 9)]],
      k % 2 === 0 ? 0xe36b92 : 0xf7bfd2,
      2.0
    );
  }

  return finalizeGrounded(id, g, ctx);
}

// 12. c10_dsv_rippled_sand_dune_crest
function buildRippledSandDuneCrestV3(id, ctx) {
  const vs = 0.038;
  const g = grid(154, 72, 134, vs);
  const windwardSand = duneSand(0xdfb164, 0xf5d28e);
  const slipfaceShade = paint('plaster', 0xb07c38);
  const crestGold = paint('ashlar', 0xf7dc9e);
  const redAshlar = canyonStrata([0x9c3b22, 0xc75832, 0xe0a862]);
  const desertGrass = paint('thatch', 0x6c8a3e);

  // Sweeping S-curved barchan sand-dune ridge with rhythmic windward ripples & steep leeward slipface
  for (let x = 3; x <= 150; x += 1) {
    const u = (x - 77) / 73;
    const crestZ = 74 - Math.round(Math.cos(u * Math.PI * 0.85) * 16);
    const peakH = Math.max(10, Math.round(66 * Math.pow(Math.max(0, 1 - u * u * 0.86), 0.75)));
    for (let z = 3; z <= 130; z += 1) {
      const edgeFade = Math.min(1, Math.min(x - 3, 150 - x, z - 3, 130 - z) / 14);
      let h;
      let fn;
      if (z <= crestZ) {
        // Gentle windward slope with crisp sinuous aeolian ripples
        const t = (z - 3) / Math.max(1, crestZ - 3);
        const ripple = Math.round(Math.sin(z * 0.55 + Math.sin(x * 0.08) * 3.5) * 1.4);
        h = Math.round((4 + Math.pow(t, 1.35) * (peakH - 4) + ripple) * edgeFade);
        fn = Math.abs(z - crestZ) <= 2 ? crestGold : windwardSand;
      } else {
        // Knife-sharp steep leeward avalanche slipface
        const t = (z - crestZ) / Math.max(1, 130 - crestZ);
        h = Math.round((peakH * Math.pow(Math.max(0, 1 - t), 1.75) + 3) * edgeFade);
        fn = slipfaceShade;
      }
      if (h >= 2) {
        g.box(x, 0, z, x, Math.min(70, h), z, fn);
      }
    }
  }

  // Half-buried weathered red-sandstone boundary ashlar block & hardy grass tufts at leeward toe
  g.box(96, 2, 98, 120, 24, 116, redAshlar);
  g.box(98, 24, 100, 116, 28, 114, redAshlar);
  g.ellipsoid(52, 12, 106, 9, 7, 8, desertGrass);
  g.ellipsoid(86, 10, 112, 7, 6, 7, desertGrass);

  return finalizeGrounded(id, g, ctx);
}

// 13. c10_dsv_oasis_reed_water_pond
function buildOasisReedWaterPondV3(id, ctx) {
  const vs = 0.036;
  const g = grid(148, 94, 142, vs);
  const sand = duneSand(0xdcae62, 0xf0cb87);
  const darkMud = paint('plaster', 0x4a3724);
  const stepStone = paint('ashlar', 0xd9a862);
  const deepPond = paint('glaze', 0x16707d);
  const shallowPond = paint('glaze', 0x2ab5b8);
  const reedStalk = paint('thatch', 0x628a38);
  const reedPlume = paint('silk', 0xe8dab8);
  const cattail = paint('timber', 0x5c3620);

  // Crescent desert oasis water pond with dark fertile mud bank & sandy south drinking ford (y = 0..14)
  for (let z = 3; z <= 138; z += 1) {
    for (let x = 3; x <= 144; x += 1) {
      const nx = (x - 74) / 70;
      const nz = (z - 71) / 67;
      const d = Math.hypot(nx, nz);
      if (d > 1.0) continue;
      // Crescent pond equation (main ellipse minus south sandbank lobe)
      const inMain = Math.hypot((x - 74) / 48, (z - 68) / 42) < 1.0;
      const inBite = Math.hypot((x - 76) / 28, (z - 104) / 22) < 0.85;
      if (inMain && !inBite) {
        const depth = Math.hypot((x - 74) / 36, (z - 64) / 30);
        g.box(x, 0, z, x, 5, z, darkMud);
        g.box(x, 6, z, x, 10, z, depth < 0.7 ? deepPond : shallowPond);
      } else {
        const nearShore = Math.hypot((x - 74) / 55, (z - 68) / 49) < 1.04;
        const h = Math.max(2, Math.round((1 - d * d) * 15 + (nearShore ? 0 : 2)));
        g.box(x, 0, z, x, h, z, nearShore ? darkMud : sand);
      }
    }
  }

  // Four flat buff-sandstone stepping stones across the shallow southern ford
  for (const [sx, sz] of [[54, 86], [68, 82], [82, 83], [96, 88]]) {
    g.ellipsoid(sx, 11, sz, 6.5, 2.2, 5.5, stepStone);
  }

  // Tall swaying reed & cattail belt framing the northern & western crescent shore (y = 10..92)
  for (let i = 0; i < 34; i += 1) {
    const ang = Math.PI * 0.92 + (i / 33) * Math.PI * 1.18;
    const rad = 44 + (i % 3) * 4;
    const bx = Math.round(74 + Math.cos(ang) * rad * 1.05);
    const bz = Math.round(68 + Math.sin(ang) * rad * 0.92);
    const topY = 64 + (i % 5) * 6;
    const swayX = bx + Math.round(Math.sin(i * 0.7) * 5);
    const swayZ = bz - 3;
    strand(g, [[bx, 9, bz], [Math.round((bx + swayX) / 2), Math.round(topY * 0.55), bz - 1], [swayX, topY, swayZ]], reedStalk, 1.3);
    if (i % 3 === 0) {
      // Dark brown velvet cattail seed head
      g.box(swayX - 1, topY - 10, swayZ - 1, swayX + 1, topY - 3, swayZ + 1, cattail);
    } else {
      // Feathery cream-ivory oasis reed plume
      strand(g, [[swayX, topY - 2, swayZ], [swayX + 3, topY + 8, swayZ - 2]], reedPlume, 1.8);
    }
  }

  return finalizeGrounded(id, g, ctx);
}

// 14. c10_dsv_twisted_golden_poplar (y >= 3.6m, min(w,d) >= 0.68 * y)
function buildTwistedGoldenPoplarV3(id, ctx) {
  const vs = 0.035; // 150x128x144 -> ~5.25m x 4.48m x 5.04m (min(w,d)/y = 1.125 >> 0.68!)
  const g = grid(152, 130, 146, vs);
  const sand = duneSand(0xdcad62, 0xf0ca86);
  const sandstone = canyonStrata([0xa85e2e, 0xcf8f4a, 0xe6be7e]);
  const bark = paint('timber', 0x573b26);
  const deadSnag = paint('timber', 0xd6cec0);
  const leafPalette = [0x9e5714, 0xc77b1a, 0xeba821, 0xf7cc38, 0xffe675];

  // Wind-sculpted riverine sandbar & sandstone slab mound anchoring gnarled poplar roots (y = 0..12)
  for (let z = 4; z <= 141; z += 1) {
    for (let x = 4; x <= 147; x += 1) {
      const nx = (x - 76) / 71;
      const nz = (z - 73) / 68;
      const d = Math.hypot(nx, nz);
      if (d > 1.0) continue;
      const h = Math.max(2, Math.round((1 - d * d) * 10 + Math.sin(x * 0.12 + z * 0.14) * 1.4));
      g.box(x, 0, z, x, h, z, d < 0.3 ? sandstone : sand);
    }
  }

  // 9 radiating dragon-claw surface roots gripping the desert sandbar
  for (let i = 0; i < 9; i += 1) {
    const a = i * ((Math.PI * 2) / 9) + 0.2;
    const p = (r, y) => [Math.round(76 + r * Math.cos(a)), y, Math.round(73 + r * Math.sin(a))];
    strand(g, [p(44, 4), p(24, 9), p(10, 18), [76, 26, 73]], bark, 3.2);
  }

  // Ancient dragon-twisted S-curved poplar bole (3 distinct directional turns)
  strand(
    g,
    [
      [76, 10, 73],
      [66, 30, 69],
      [81, 52, 76],
      [73, 74, 71],
    ],
    bark,
    7.2
  );

  // Iconic sun-bleached silver-ivory deadwood snag arm jutting from lower trunk crook
  strand(g, [[69, 36, 70], [42, 48, 56], [20, 62, 44]], deadSnag, 3.0);
  strand(g, [[42, 48, 56], [30, 66, 68]], deadSnag, 1.8);

  // 9 sweeping living boughs supporting layered blazing autumn-gold poplar foliage clouds
  const leafColor = (u, v, w, baseY) => {
    const k = Math.floor(u / 4) + Math.floor(w / 5) + Math.floor(v / 3);
    const idx = Math.min(4, Math.max(0, Math.floor((v - baseY + 6) / 5) + (k % 3) - 1));
    return leafPalette[idx];
  };

  for (let i = 0; i < 9; i += 1) {
    const a = i * 2.39996;
    const r = 56 - (i % 3) * 7;
    const y = 80 + i * 3;
    const p = (k, h, t = 0) => [
      Math.round(74 + k * Math.cos(a) - t * Math.sin(a)),
      h,
      Math.round(72 + k * Math.sin(a) + t * Math.cos(a)),
    ];
    strand(g, [[75, 56 + i * 2, 73], p(r * 0.48, y - 18, -6), p(r * 0.82, y - 9, 5), p(r, y)], bark, 3.2);
    for (const s of [-1, 0, 1]) {
      const tip = p(r + s * 4, y + s * 5, s * 13);
      strand(g, [p(r * 0.82, y - 9, 5), tip], bark, 1.6);
      for (let j = 0; j < 3; j += 1) {
        const cx = tip[0] + Math.round(Math.sin(j * 2.3 + i) * 6);
        const cy = Math.min(121, tip[1] + j * 4);
        const cz = tip[2] + Math.round(Math.cos(j * 2.3 + i) * 6);
        g.ellipsoid(cx, cy, cz, 13, 6.5, 12, (u, v, w) => leafColor(u, v, w, tip[1]));
      }
    }
  }

  return finalizeGrounded(id, g, ctx);
}

// 15. c10_dsv_camelthorn_scrub_patch
function buildCamelthornScrubPatchV3(id, ctx) {
  const vs = 0.026;
  const g = grid(132, 62, 126, vs);
  const sand = duneSand(0xdcae62, 0xf0cb87);
  const gravel = paint('ashlar', 0x9c8b73);
  const redPebble = paint('ashlar', 0x9e4229);
  const stem = paint('timber', 0x5e4730);
  const scrubDeep = paint('thatch', 0x486635);
  const scrubOlive = paint('thatch', 0x6b8a4c);
  const scrubSage = paint('thatch', 0x8ca66a);
  const whiteSpine = paint('ashlar', 0xeae6da);

  // Arid gravel-desert pavement & rippled sand bed (y = 0..11)
  for (let z = 3; z <= 122; z += 1) {
    for (let x = 3; x <= 128; x += 1) {
      const nx = (x - 66) / 62;
      const nz = (z - 63) / 59;
      const d = Math.hypot(nx, nz);
      if (d > 1.0) continue;
      const h = Math.max(2, Math.round((1 - d * d) * 9 + Math.sin(x * 0.2 + z * 0.16) * 1.2));
      const fn = (x * 5 + z * 3) % 29 === 0 ? gravel : sand;
      g.box(x, 0, z, x, h, z, fn);
    }
  }
  g.ellipsoid(26, 10, 40, 8, 4, 7, redPebble);
  g.ellipsoid(104, 9, 86, 9, 4, 7, gravel);

  // 5 interlocking low domed camelthorn scrub cushions studded with ivory spines & crimson pea-blooms
  const cushions = [
    [66, 26, 62, 26, 17, 24, scrubOlive],
    [38, 21, 66, 20, 13, 19, scrubDeep],
    [92, 22, 56, 21, 14, 19, scrubSage],
    [60, 20, 90, 19, 12, 17, scrubDeep],
    [72, 20, 34, 18, 12, 16, scrubSage],
  ];
  for (let ci = 0; ci < cushions.length; ci += 1) {
    const [cx, cy, cz, rx, ry, rz, fn] = cushions[ci];
    strand(g, [[cx, 8, cz], [cx, cy, cz]], stem, 4.0);
    g.ellipsoid(cx, cy, cz, rx, ry, rz, fn);
    for (let s = 0; s < 14; s += 1) {
      const a = s * 2.39996 + ci;
      const r = (0.35 + (s % 5) * 0.14) * rx;
      const sx = Math.round(cx + Math.cos(a) * r);
      const sz = Math.round(cz + Math.sin(a) * r * (rz / rx));
      const sy = cy + Math.round(ry * Math.sqrt(Math.max(0.1, 1 - (r / rx) ** 2 * 0.75)));
      strand(g, [[sx, sy - 3, sz], [sx + Math.round(Math.cos(a) * 4), sy + 6, sz + Math.round(Math.sin(a) * 4)]], whiteSpine, 0.8);
      if (s % 3 === 0) {
        g.ellipsoid(sx, sy + 2, sz, 2.2, 2.0, 2.2, s % 2 === 0 ? 0xd63b62 : 0xf27493);
      }
    }
  }

  return finalizeGrounded(id, g, ctx);
}

// 16. c10_dsv_redrock_natural_arch
function buildRedrockNaturalArchV3(id, ctx) {
  const vs = 0.040;
  const g = grid(162, 118, 110, vs);
  const sand = duneSand(0xdcae62, 0xf0cb87);
  const strata = canyonStrata([0x4d251a, 0x66434e, 0xa33d22, 0xcc5630, 0xd98a3c, 0xe8b56d]);
  const caprock = paint('ashlar', 0xf2d9a6);
  const scrub = paint('thatch', 0x5c7d3b);

  // Continuous canyon floor sand & redrock talus base bridging both arch abutments (y = 0..12)
  for (let z = 3; z <= 106; z += 1) {
    for (let x = 3; x <= 158; x += 1) {
      const nx = (x - 81) / 77;
      const nz = (z - 55) / 51;
      const d = Math.max(Math.abs(nx), Math.abs(nz) * 0.92);
      if (d > 1.0) continue;
      const edge = Math.min(1, (1 - d) * 4.5);
      const h = Math.max(2, Math.round(9 * edge + Math.sin(x * 0.14 + z * 0.16) * 1.4));
      const nearPier = x < 54 || x > 108;
      g.box(x, 0, z, x, h, z, nearPier ? strata : sand);
    }
  }

  // Twin battered stratified sandstone abutment buttresses + soaring wind-carved rainbow arch bridge
  for (let x = 10; x <= 151; x += 1) {
    const u = (x - 80.5) / 70.5; // -1 .. +1
    const absU = Math.abs(u);
    // Arch top crest peaks at y = 115 in middle; open sky window spans |u| < 0.56 up to y = 78
    const topY = Math.round(115 - u * u * 22 + Math.sin(x * 0.11) * 1.8);
    const botY = absU < 0.58
      ? Math.round(79 - Math.pow(absU / 0.58, 2.1) * 69)
      : 6;
    const halfZ = Math.round(18 + absU * absU * 20);
    const cz = 55 + Math.round(Math.sin(u * 2.1) * 5);

    for (let y = Math.max(6, botY); y <= topY; y += 1) {
      const yRatio = (y - botY) / Math.max(1, topY - botY);
      const stepLedge = Math.round(Math.sin(y * 0.26) * 2);
      const wZ = Math.max(8, Math.round(halfZ * (1 - yRatio * 0.28)) + stepLedge);
      const fn = y >= topY - 4 ? caprock : strata;
      g.box(x, y, cz - wZ, x, y, cz + wZ, fn);
    }
  }

  // Talus boulders & hardy canyon scrub tufts anchored along pier bases
  g.ellipsoid(32, 16, 84, 12, 8, 10, strata);
  g.ellipsoid(130, 15, 28, 13, 8, 10, strata);
  g.ellipsoid(48, 12, 76, 8, 5, 7, scrub);
  g.ellipsoid(114, 11, 36, 7, 5, 7, scrub);

  return finalizeGrounded(id, g, ctx);
}

// ============================================================================
// Part 1 Descriptor Upgrade Registry (16 entries; Part 2 entries remain untouched)
// ============================================================================

const V3_PART1_SPECS = Object.freeze({
  // A. 7 Micro-Landscape Props (small_props_culinary_relics)
  c10_dsv_bleached_bone_sand_mound: Object.freeze({ vs: PROP_VS, build: buildBleachedBoneSandMoundV3 }),
  c10_dsv_desert_rose_gypsum_cluster: Object.freeze({ vs: PROP_VS, build: buildDesertRoseGypsumClusterV3 }),
  c10_dsv_oasis_terracotta_flume: Object.freeze({ vs: FLUME_VS, build: buildOasisTerracottaFlumeV3 }),
  c10_dsv_wind_honeycomb_tafoni: Object.freeze({ vs: PROP_VS, build: buildWindHoneycombTafoniV3 }),
  c10_dsv_obsidian_blade_cluster: Object.freeze({ vs: PROP_VS, build: buildObsidianBladeClusterV3 }),
  c10_dsv_porous_pumice_scree_heap: Object.freeze({ vs: PROP_VS, build: buildPorousPumiceScreeHeapV3 }),
  c10_dsv_hematite_vein_outcrop: Object.freeze({ vs: PROP_VS, build: buildHematiteVeinOutcropV3 }),

  // B. 9 Oasis, Flora & Redrock Arch Landforms (flora_and_landforms)
  c10_dsv_fruiting_date_palm_clump: Object.freeze({ vs: 0.032, build: buildFruitingDatePalmClumpV3 }),
  c10_dsv_oasis_clear_stone_fount: Object.freeze({ vs: 0.034, build: buildOasisClearStoneFountV3 }),
  c10_dsv_dune_columnar_cactus: Object.freeze({ vs: 0.030, build: buildDuneColumnarCactusV3 }),
  c10_dsv_desert_tamarisk_thicket: Object.freeze({ vs: 0.028, build: buildDesertTamariskThicketV3 }),
  c10_dsv_rippled_sand_dune_crest: Object.freeze({ vs: 0.038, build: buildRippledSandDuneCrestV3 }),
  c10_dsv_oasis_reed_water_pond: Object.freeze({ vs: 0.036, build: buildOasisReedWaterPondV3 }),
  c10_dsv_twisted_golden_poplar: Object.freeze({ vs: 0.035, build: buildTwistedGoldenPoplarV3 }),
  c10_dsv_camelthorn_scrub_patch: Object.freeze({ vs: 0.026, build: buildCamelthornScrubPatchV3 }),
  c10_dsv_redrock_natural_arch: Object.freeze({ vs: 0.040, build: buildRedrockNaturalArchV3 }),
});

const V3_PART1_PRECOMPUTED_SPANS = Object.freeze({
  c10_dsv_bleached_bone_sand_mound: Object.freeze([113, 50, 87]),
  c10_dsv_desert_rose_gypsum_cluster: Object.freeze([113, 49, 107]),
  c10_dsv_oasis_terracotta_flume: Object.freeze([140, 77, 90]),
  c10_dsv_wind_honeycomb_tafoni: Object.freeze([111, 93, 81]),
  c10_dsv_obsidian_blade_cluster: Object.freeze([107, 123, 99]),
  c10_dsv_porous_pumice_scree_heap: Object.freeze([111, 53, 97]),
  c10_dsv_hematite_vein_outcrop: Object.freeze([111, 92, 87]),
  c10_dsv_fruiting_date_palm_clump: Object.freeze([138, 120, 132]),
  c10_dsv_oasis_clear_stone_fount: Object.freeze([135, 76, 131]),
  c10_dsv_dune_columnar_cactus: Object.freeze([117, 122, 113]),
  c10_dsv_desert_tamarisk_thicket: Object.freeze([127, 88, 123]),
  c10_dsv_rippled_sand_dune_crest: Object.freeze([144, 68, 118]),
  c10_dsv_oasis_reed_water_pond: Object.freeze([141, 94, 135]),
  c10_dsv_twisted_golden_poplar: Object.freeze([147, 124, 145]),
  c10_dsv_camelthorn_scrub_patch: Object.freeze([125, 49, 119]),
  c10_dsv_redrock_natural_arch: Object.freeze([155, 118, 104]),
});
const _measuredSpanCache = new Map();

function resolveMeasuredSpan(id, spec) {
  if (V3_PART1_PRECOMPUTED_SPANS[id]) return V3_PART1_PRECOMPUTED_SPANS[id];
  if (_measuredSpanCache.has(id)) return _measuredSpanCache.get(id);
  const sample = spec.build(id, {});
  const span = Object.freeze([
    Math.round((sample.bounds.max.x - sample.bounds.min.x) / spec.vs),
    Math.round((sample.bounds.max.y - sample.bounds.min.y) / spec.vs),
    Math.round((sample.bounds.max.z - sample.bounds.min.z) / spec.vs),
  ]);
  sample.dispose();
  _measuredSpanCache.set(id, span);
  return span;
}

export function upgradePart1DesertVolcanicEntry(entry) {
  const spec = V3_PART1_SPECS[entry.id];
  if (!spec) return entry;
  const span = resolveMeasuredSpan(entry.id, spec);
  return upgrade(entry, spec.build, spec.vs, span);
}
