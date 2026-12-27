/**
 * @file src/content/packs/buildings_rural/regional_mills_and_workshops/wrk_rivervale_overshot_watermill.js
 * Rivervale Overshot Stone & Half-Timber Watermill (`wildflower_meadow`, `kingdom_morningstar`).
 *
 * Sculpted at VS = 0.05m (20 voxels per meter, 6.80m x 6.00m tall x 5.60m deep):
 * - Coursed riverstone lower storey with dressed granite quoins & moss-creeping sockle
 * - Jettied half-timbered upper loft with diagonal oak X-braces over warm cream lime plaster
 * - Dramatic 1.70m-radius spoked oak overshot waterwheel on +X masonry flank with 2-vox
 *   double-shrouded rims, 12 bold radial spokes, 16 deep buckets & iron-banded endgrain axle
 * - DRY elevated stone mill-race headrace chute on riverstone piers with wooden sluice-gate
 *   frame + DRY sunken stone tailrace trough (`fluidContainers` dryShell: true, zero static water)
 * - Steep shingled gable roof with offset cathead hoist dormer, iron pulley sheave, taut rope
 *   & suspended tied burlap flour sack beside grounded flour sacks, barrels & leaning millstone
 * - Honest unobstructed 1.10m x 2.00m arched plank doorway leading into millstone chamber
 * - Detailed rear elevation with sluice access ladder, firewood rack, dry oak rain barrel & hopper
 *
 * Strict hygiene: zero Three imports, canonical semantic materials only, zero static fluids,
 * zero spaced middots, zero Unicode emoji.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  lerpColorHex,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'wrk_rivervale_overshot_watermill';
export const VOXEL_SIZE_METERS = 0.05;
export const BIOME_ID = 'wildflower_meadow';
export const CANONICAL_SUB_BIOME_ID = 'dawncrest_alluvial_farmland';
export const POLITY_ID = 'kingdom_morningstar';

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'plaster',
  'timber',
  'endgrain',
  'tile',
  'fabric',
  'iron',
  'brass',
  'glass',
  'emissive_rune',
  'foliage',
]);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'chute_rivervale_millrace_headrace',
    kind: 'open_basin',
    fluidType: 'water',
    centerMeters: Object.freeze({ x: 1.95, y: 4.15, z: -1.1 }),
    rimY: 4.35,
    capacityLiters: 420,
    closedShell: true,
    dryShell: true,
    forbidStaticWater: true,
    initialMass: 0,
  }),
  Object.freeze({
    id: 'basin_rivervale_tailrace_trough',
    kind: 'open_basin',
    fluidType: 'water',
    centerMeters: Object.freeze({ x: 2.05, y: 0.25, z: 0.0 }),
    rimY: 0.5,
    capacityLiters: 680,
    closedShell: true,
    dryShell: true,
    forbidStaticWater: true,
    initialMass: 0,
  }),
]);

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function hash2(x, z, seed = 23) {
  let h = (Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function drawLine6(g, x0, y0, z0, x1, y1, z1, colorOrFn, matKey, radius = 0.75) {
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

function drawBrassLantern(g, lx, yHook, lz, brassFn, ironFn, glassFn, glowFn) {
  drawLine6(g, lx, yHook, lz, lx, yHook - 3, lz, ironFn, 'iron', 0.55);
  const capY = yHook - 4;
  const botY = capY - 8;
  g.box(lx - 1, capY + 1, lz - 1, lx + 1, capY + 2, lz + 1, brassFn, 'brass');
  g.box(lx - 3, capY, lz - 3, lx + 3, capY, lz + 3, brassFn, 'brass');
  g.box(lx - 3, capY - 1, lz - 3, lx + 3, capY - 1, lz + 3, ironFn, 'iron');
  for (const [ox, oz] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) {
    drawLine6(g, lx + ox, capY - 1, lz + oz, lx + ox, botY + 1, lz + oz, ironFn, 'iron', 0.35);
  }
  for (let y = botY + 1; y <= capY - 2; y += 1) {
    for (let d = -1; d <= 1; d += 1) {
      g.set(lx + d, y, lz + 2, glassFn(lx + d, y, lz + 2), 'glass');
      g.set(lx + d, y, lz - 2, glassFn(lx + d, y, lz - 2), 'glass');
      g.set(lx + 2, y, lz + d, glassFn(lx + 2, y, lz + d), 'glass');
      g.set(lx - 2, y, lz + d, glassFn(lx - 2, y, lz + d), 'glass');
    }
  }
  g.box(lx - 1, botY + 1, lz - 1, lx + 1, capY - 2, lz + 1, glowFn, 'emissive_rune');
  g.box(lx - 3, botY, lz - 3, lx + 3, botY, lz + 3, brassFn, 'brass');
  g.box(lx - 2, botY - 1, lz - 2, lx + 2, botY - 1, lz + 2, ironFn, 'iron');
}

function drawFlourSack(g, cx, baseY, cz, h, rx, rz, fabricFn, ropeFn) {
  const cy = baseY + h * 0.45;
  for (let y = baseY; y <= baseY + h; y += 1) {
    const t = (y - baseY) / Math.max(1, h);
    let scale = 1.0;
    if (t < 0.18) scale = 0.85 + t * 0.85;
    else if (t < 0.65) scale = 1.0 - (t - 0.18) * 0.28;
    else if (t < 0.82) scale = 0.87 - (t - 0.65) * 3.1; // cinched neck
    else scale = 0.34 + (t - 0.82) * 1.1; // flared tied ruffle top
    const erx = Math.max(1.2, rx * scale);
    const erz = Math.max(1.2, rz * scale);
    for (let dz = -Math.ceil(erz); dz <= Math.ceil(erz); dz += 1) {
      for (let dx = -Math.ceil(erx); dx <= Math.ceil(erx); dx += 1) {
        const d = (dx * dx) / (erx * erx) + (dz * dz) / (erz * erz);
        if (d > 1.0) continue;
        const isTie = t >= 0.76 && t <= 0.84;
        const col = isTie
          ? ropeFn(cx + dx, y, cz + dz)
          : shadeColorHex(fabricFn(cx + dx, y, cz + dz), 0.92 + 0.14 * (1 - Math.abs(y - cy) / Math.max(1, h)));
        g.set(cx + dx, y, cz + dz, col, 'fabric');
      }
    }
  }
}

function drawWoodenBarrel(g, cx, baseY, cz, h, r, oakFn, ironFn, hollowDry = false) {
  for (let y = baseY; y <= baseY + h; y += 1) {
    const t = (y - baseY) / Math.max(1, h);
    const bulge = r + Math.sin(t * Math.PI) * 0.85;
    const isHoop = y === baseY + 1 || y === baseY + h - 1 || (h >= 10 && y === baseY + Math.floor(h * 0.5));
    for (let dz = -Math.ceil(bulge); dz <= Math.ceil(bulge); dz += 1) {
      for (let dx = -Math.ceil(bulge); dx <= Math.ceil(bulge); dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d > bulge) continue;
        if (hollowDry && y > baseY + 2 && d < bulge - 1.35) continue;
        const mat = isHoop && d >= bulge - 1.2 ? 'iron' : 'timber';
        const col = mat === 'iron' ? ironFn(cx + dx, y, cz + dz) : oakFn(cx + dx, y, cz + dz);
        g.set(cx + dx, y, cz + dz, col, mat);
      }
    }
  }
}

function drawCasementWindow(g, wx0, wx1, wy0, wy1, wallZ, dir, frameFn, sillFn, glassFn, glowFn) {
  const depthStart = wallZ;
  const depthEnd = wallZ - dir * 3;
  const zMin = Math.min(depthStart, depthEnd);
  const zMax = Math.max(depthStart, depthEnd);
  // Carve recessed aperture first
  g.clearBox(wx0, wy0, zMin, wx1, wy1, zMax);
  // Dressed sill & lintel
  g.box(wx0 - 2, wy0 - 2, zMin, wx1 + 2, wy0 - 1, wallZ + dir * 2, sillFn, 'ashlar');
  g.box(wx0 - 2, wy1 + 1, zMin, wx1 + 2, wy1 + 2, wallZ + dir * 2, sillFn, 'ashlar');
  // Jamb frame
  g.box(wx0 - 1, wy0, zMin, wx0 - 1, wy1, wallZ + dir, frameFn, 'timber');
  g.box(wx1 + 1, wy0, zMin, wx1 + 1, wy1, wallZ + dir, frameFn, 'timber');
  // Warm backing seated on interior sill for 6-connectivity
  const backZ = wallZ - dir * 3;
  const glassZ = wallZ - dir * 1;
  g.box(wx0, wy0 - 1, backZ, wx1, wy0 - 1, backZ, sillFn, 'ashlar');
  g.box(wx0, wy0, backZ, wx1, wy1, backZ, glowFn, 'emissive_rune');
  // Glass pane
  g.box(wx0, wy0, glassZ, wx1, wy1, glassZ, glassFn, 'glass');
  // 2-vox cross mullions surviving LOD1
  const mx = Math.floor((wx0 + wx1) * 0.5);
  const my = Math.floor((wy0 + wy1) * 0.5);
  g.box(mx, wy0, wallZ, mx + 1, wy1, wallZ, frameFn, 'timber');
  g.box(wx0, my, wallZ, wx1, my + 1, wallZ, frameFn, 'timber');
}

function buildGrid() {
  // Exact occupied target bounds: X = 4..139 (136 = 6.80m), Y = 0..119 (120 = 6.00m), Z = 4..115 (112 = 5.60m)
  const g = new VoxelCraftGrid(144, 124, 120, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  // Orthogonal cause-driven surface painters
  const cobbleXZ = paint('ashlar', 0x76756f, { plane: 'xz', blockW: 8, blockD: 8, mortar: true, variance: 0.08 });
  const riverStoneXY = paint('ashlar', 0x6f726e, { plane: 'xy', courseH: 5, blockW: 8, mortar: true, variance: 0.09 });
  const riverStoneZY = paint('ashlar', 0x666a67, { plane: 'zy', courseH: 5, blockW: 8, mortar: true, variance: 0.09 });
  const dampRiverStoneZY = (x, y, z) => {
    const base = riverStoneZY(x, y, z);
    const damp = clamp((36 - y) / 30, 0, 1);
    return lerpColorHex(base, 0x455046, damp * 0.55);
  };
  const quoinStone = paint('ashlar', 0x908c81, { plane: 'xy', courseH: 5, blockW: 9, mortar: true, variance: 0.06 });
  const chuteStone = paint('ashlar', 0x7a7d79, { plane: 'xy', courseH: 4, blockW: 8, mortar: true, variance: 0.07 });
  const dryBedXZ = (x, y, z) => lerpColorHex(0x4b514c, 0x6c6e66, hash2(x >> 1, z >> 1, 31));

  const plasterXY = paint('plaster', 0xe2d9c4, { plane: 'xy', variance: 0.05 });
  const plasterZY = paint('plaster', 0xd7cdb7, { plane: 'zy', variance: 0.05 });
  const plasterShadeXY = (x, y, z) => {
    const base = plasterXY(x, y, z);
    return y > 72 ? shadeColorHex(base, 0.93) : base;
  };
  const oakBeamXY = paint('timber', 0x5c3e26, { plane: 'xy', plankW: 3, plankLen: 20, variance: 0.06 });
  const oakBeamZY = paint('timber', 0x523721, { plane: 'zy', plankW: 3, plankLen: 20, variance: 0.06 });
  const wheelOak = paint('timber', 0x6f4a2a, { plane: 'zy', plankW: 3, plankLen: 18, variance: 0.07 });
  const wetWheelOak = (x, y, z) => lerpColorHex(wheelOak(x, y, z), 0x3b2a1d, 0.25 + 0.15 * hash2(x, y, 71));
  const doorOak = paint('timber', 0x6e4727, { plane: 'xy', plankW: 4, plankLen: 22, variance: 0.05 });
  const endgrainWood = paint('endgrain', 0xa27e52, { variance: 0.07 });

  const shingleRoof = (x, y, z) => {
    const row = Math.floor(y / 2);
    const col = Math.floor((x + (row & 1) * 4) / 6);
    const h = hash2(col, row, 47);
    const isEdge = y % 2 === 0;
    let tone = lerpColorHex(0x6e4332, 0x91573e, h);
    // Natural meadow moss speckles near lower eaves and north-facing roof
    if (z < 52 && hash2(col, row, 89) > 0.68) {
      tone = lerpColorHex(tone, 0x526a3b, 0.62);
    }
    if (y < 86 && hash2(col, row, 103) > 0.72) {
      tone = lerpColorHex(tone, 0x4c6236, 0.55);
    }
    return isEdge ? shadeColorHex(tone, 0.84) : tone;
  };
  const ridgeTile = paint('tile', 0x523328, { plane: 'xz', blockW: 6, blockD: 5, variance: 0.05 });
  const burlap = paint('plaster', 0xc6ae80, { plane: 'xy', variance: 0.07 });
  const hempRope = (x, y, z) => lerpColorHex(0xa88f63, 0xc3aa7a, hash2(x >> 1, y + z, 53));
  const darkIron = paint('metal', 0x333940, { variance: 0.06 });
  const brassTrim = paint('metal', 0xcfa44a, { variance: 0.05 });
  const windowGlass = (x, y, z) => ((x + y + z) & 1) === 0 ? 0xdcf0f5 : 0xaad0db;
  const warmGlow = (x, y, z) => (Math.sin(y * 0.45 + x * 0.35) > 0.2 ? 0xffe296 : 0xffb347);
  const mossFn = (x, y, z) => lerpColorHex(0x3f642c, 0x678f40, hash2(x, y + z, 131));

  // Mill core: X = 14..90 (77 = 3.85m), Z = 20..88 (69 = 3.45m), ridge along X at cz = 54
  const hX0 = 14;
  const hX1 = 90;
  const hZ0 = 20;
  const hZ1 = 88;
  const cz = 54;
  const floorY = 6;
  const midY = 48; // start of jettied half-timbered upper storey
  const eaveY = 76;
  const ridgeY = 112;

  // 1. Grounded riverstone apron & DRY tailrace masonry floor covering exact X:4..139, Z:4..115
  for (let z = 4; z <= 115; z += 1) {
    for (let x = 4; x <= 139; x += 1) {
      const inCore = x >= hX0 - 4 && x <= hX1 + 4 && z >= hZ0 - 4 && z <= hZ1 + 4;
      const inRaceYard = x >= hX1 && x <= 139 && z >= 4 && z <= 108;
      const inFrontApron = x >= 8 && x <= 122 && z >= hZ1 && z <= 115;
      const inWestPath = x >= 4 && x <= hX0 && z >= 12 && z <= 104;
      const inRearApron = x >= 10 && x <= 128 && z >= 4 && z <= hZ0;
      if (!inCore && !inRaceYard && !inFrontApron && !inWestPath && !inRearApron) continue;

      const inTailrace = x >= 94 && x <= 134 && z >= 10 && z <= 104;
      let topH = inCore ? floorY - 1 : 2;
      if (inTailrace) {
        const isCurb = x <= 96 || x >= 132 || z <= 12 || z >= 102;
        topH = isCurb ? 9 : 1; // DRY enclosed sunken masonry tailrace channel (rimY = 0.50m)
      }
      for (let y = 0; y <= topH; y += 1) {
        if (inTailrace && y === topH && topH === 1) {
          g.set(x, y, z, dryBedXZ(x, y, z), 'stone');
        } else if (y === topH) {
          g.set(x, y, z, cobbleXZ(x, y, z), inCore ? 'ashlar' : 'stone');
        } else {
          g.set(x, y, z, riverStoneXY(x, y, z), 'stone');
        }
      }
    }
  }
  // Exact corner anchor flagstones so X=4..139 and Z=4..115 stay locked at LOD0 & LOD1
  g.box(4, 0, 4, 14, 3, 14, riverStoneXY, 'stone');
  g.box(128, 0, 4, 139, 3, 14, riverStoneXY, 'stone');
  g.box(4, 0, 105, 14, 3, 115, riverStoneXY, 'stone');
  g.box(128, 0, 105, 139, 3, 115, riverStoneXY, 'stone');
  // Subtle dry tailrace stone spillway lip & iron grate bars at front (+Z) outlet
  g.box(98, 2, 102, 130, 5, 104, quoinStone, 'ashlar');
  for (let x = 100; x <= 128; x += 4) {
    g.box(x, 5, 102, x + 1, 9, 103, darkIron, 'iron');
  }

  // 2. Lower Riverstone Storey (y = 6..47) with alternating corner quoins
  g.box(hX0, floorY, hZ0, hX1, midY - 1, hZ1, riverStoneXY, 'stone');
  g.clearBox(hX0 + 4, floorY, hZ0 + 4, hX1 - 4, midY - 1, hZ1 - 4);
  // Damp river-moss darkening on +X wheel-side masonry wall
  for (let y = floorY; y < midY; y += 1) {
    for (let z = hZ0; z <= hZ1; z += 1) {
      g.set(hX1, y, z, dampRiverStoneZY(hX1, y, z), 'stone');
      g.set(hX1 - 1, y, z, dampRiverStoneZY(hX1 - 1, y, z), 'stone');
    }
  }
  // Alternating ashlar quoins on all four corners
  for (let y = floorY; y < midY; y += 5) {
    const longX = ((y - floorY) / 5) % 2 === 0;
    const lx = longX ? 7 : 4;
    const lz = longX ? 4 : 7;
    g.box(hX0 - 1, y, hZ0 - 1, hX0 + lx, y + 4, hZ0 + lz, quoinStone, 'ashlar');
    g.box(hX1 - lx, y, hZ0 - 1, hX1 + 1, y + 4, hZ0 + lz, quoinStone, 'ashlar');
    g.box(hX0 - 1, y, hZ1 - lz, hX0 + lx, y + 4, hZ1 + 1, quoinStone, 'ashlar');
    g.box(hX1 - lx, y, hZ1 - lz, hX1 + 1, y + 4, hZ1 + 1, quoinStone, 'ashlar');
  }
  // Interior timber floor & massive granite millstone runner visible inside doorway
  g.box(hX0 + 4, floorY, hZ0 + 4, hX1 - 4, floorY + 1, hZ1 - 4, oakBeamXY, 'timber');
  // Interior millstone & central timber drive shaft
  for (let y = floorY + 2; y <= floorY + 10; y += 1) {
    g.ellipsoid(56, y, cz, 12, 0.7, 12, quoinStone, 'ashlar');
  }
  g.box(52, floorY + 2, cz - 4, 60, midY + 18, cz + 4, oakBeamXY, 'timber');
  // Wooden mill hopper above millstone
  for (let y = floorY + 13; y <= floorY + 23; y += 1) {
    const r = 4 + Math.floor((y - (floorY + 13)) * 0.7);
    g.box(56 - r, y, cz - r, 56 + r, y, cz + r, doorOak, 'timber');
  }

  // 3. Jettied Half-Timbered Upper Loft (y = 48..76, overhangs front/rear/west by 2 vox!)
  const jX0 = hX0 - 2;
  const jX1 = hX1 + 1;
  const jZ0 = hZ0 - 2;
  const jZ1 = hZ1 + 2;
  // Projecting oak floor joists & corbel brackets supporting jetty
  g.box(jX0, midY - 1, jZ0, jX1, midY + 1, jZ1, oakBeamXY, 'timber');
  for (let x = hX0 + 2; x <= hX1 - 2; x += 8) {
    g.box(x, midY - 4, jZ1 - 3, x + 2, midY - 1, jZ1 - 1, oakBeamZY, 'timber');
    g.box(x, midY - 4, jZ0 + 1, x + 2, midY - 1, jZ0 + 3, oakBeamZY, 'timber');
  }
  for (let z = hZ0 + 4; z <= hZ1 - 4; z += 8) {
    g.box(jX0 + 1, midY - 4, z, jX0 + 3, midY - 1, z + 2, oakBeamXY, 'timber');
  }
  // Lime plaster walls
  g.box(jX0 + 1, midY + 2, jZ0 + 1, jX1 - 1, eaveY, jZ1 - 1, plasterShadeXY, 'plaster');
  g.clearBox(jX0 + 5, midY + 2, jZ0 + 5, jX1 - 5, eaveY, jZ1 - 5);
  for (let y = midY + 2; y <= eaveY; y += 1) {
    for (let z = jZ0 + 1; z <= jZ1 - 1; z += 1) {
      g.set(jX0 + 1, y, z, plasterZY(jX0 + 1, y, z), 'plaster');
      g.set(jX1 - 1, y, z, plasterZY(jX1 - 1, y, z), 'plaster');
    }
  }
  // Half-timbered vertical studs, horizontal rails & diagonal oak braces on front/rear facades
  const postsX = [jX0 + 1, 30, 48, 66, jX1 - 3];
  for (const px of postsX) {
    g.box(px, midY + 1, jZ1 - 1, px + 2, eaveY + 1, jZ1 + 1, oakBeamXY, 'timber');
    g.box(px, midY + 1, jZ0 - 1, px + 2, eaveY + 1, jZ0 + 1, oakBeamXY, 'timber');
  }
  g.box(jX0, midY + 1, jZ1 - 1, jX1, midY + 3, jZ1 + 1, oakBeamXY, 'timber');
  g.box(jX0, eaveY - 2, jZ1 - 1, jX1, eaveY + 1, jZ1 + 1, oakBeamXY, 'timber');
  g.box(jX0, midY + 1, jZ0 - 1, jX1, midY + 3, jZ0 + 1, oakBeamXY, 'timber');
  g.box(jX0, eaveY - 2, jZ0 - 1, jX1, eaveY + 1, jZ0 + 1, oakBeamXY, 'timber');
  // Diagonal X-bracing bays flanking loft features
  drawLine6(g, jX0 + 2, midY + 3, jZ1, 30, eaveY - 2, jZ1, oakBeamXY, 'timber', 0.9);
  drawLine6(g, 30, midY + 3, jZ1, jX0 + 2, eaveY - 2, jZ1, oakBeamXY, 'timber', 0.9);
  drawLine6(g, jX0 + 2, midY + 3, jZ0, 30, eaveY - 2, jZ0, oakBeamXY, 'timber', 0.9);
  drawLine6(g, 66, midY + 3, jZ0, jX1 - 2, eaveY - 2, jZ0, oakBeamXY, 'timber', 0.9);
  // Side half-timber framing (-X and +X)
  for (const pz of [jZ0 + 1, 38, 70, jZ1 - 3]) {
    g.box(jX0 - 1, midY + 1, pz, jX0 + 1, eaveY + 1, pz + 2, oakBeamZY, 'timber');
    g.box(jX1 - 1, midY + 1, pz, jX1 + 1, eaveY + 1, pz + 2, oakBeamZY, 'timber');
  }
  g.box(jX0 - 1, eaveY - 2, jZ0, jX0 + 1, eaveY + 1, jZ1, oakBeamZY, 'timber');
  g.box(jX1 - 1, eaveY - 2, jZ0, jX1 + 1, eaveY + 1, jZ1, oakBeamZY, 'timber');

  // 4. Honest Unobstructed Front Doorway (x = 34..55 => 22 vox = 1.10m wide, y = 6..45 => 40 vox = 2.00m tall)
  const dX0 = 34;
  const dX1 = 55;
  const dTop = 45;
  g.clearBox(dX0, floorY, hZ1 - 5, dX1, dTop, hZ1 + 3);
  // Stepped dressed-stone portal arch surround + loading steps grounded to y = 0
  g.box(dX0 - 3, floorY, hZ1 - 1, dX0 - 1, dTop, hZ1 + 2, quoinStone, 'ashlar');
  g.box(dX1 + 1, floorY, hZ1 - 1, dX1 + 3, dTop, hZ1 + 2, quoinStone, 'ashlar');
  g.box(dX0 - 4, dTop + 1, hZ1 - 2, dX1 + 4, dTop + 4, hZ1 + 2, quoinStone, 'ashlar');
  // Subtle rounded arch shoulder stones inside upper corners (keeps central 1.10m clear width >= 0.95m!)
  g.box(dX0, dTop - 2, hZ1 - 1, dX0 + 1, dTop, hZ1 + 1, quoinStone, 'ashlar');
  g.box(dX1 - 1, dTop - 2, hZ1 - 1, dX1, dTop, hZ1 + 1, quoinStone, 'ashlar');
  // Stone entrance steps
  g.box(dX0 - 4, 0, hZ1 + 1, dX1 + 4, 5, hZ1 + 6, quoinStone, 'ashlar');
  g.box(dX0 - 5, 0, hZ1 + 6, dX1 + 5, 2, hZ1 + 11, cobbleXZ, 'ashlar');
  // Heavy iron-strapped wooden plank door swung back flat against right interior reveal
  g.box(dX1 - 2, floorY, hZ1 - 16, dX1 - 1, dTop - 3, hZ1 - 1, doorOak, 'timber');
  g.box(dX1 - 2, floorY + 8, hZ1 - 15, dX1 - 1, floorY + 10, hZ1 - 2, darkIron, 'iron');
  g.box(dX1 - 2, dTop - 12, hZ1 - 15, dX1 - 1, dTop - 10, hZ1 - 2, darkIron, 'iron');
  // Small timber rain hood protecting doorway
  g.box(dX0 - 5, dTop + 4, hZ1 + 1, dX1 + 5, dTop + 5, hZ1 + 7, oakBeamXY, 'timber');
  g.box(dX0 - 4, dTop + 6, hZ1 + 1, dX1 + 4, dTop + 7, hZ1 + 5, shingleRoof, 'tile');
  // Hanging brass miller lantern beside door left jamb
  g.box(dX0 - 5, 42, hZ1, dX0 - 3, 44, hZ1 + 8, darkIron, 'iron');
  drawBrassLantern(g, dX0 - 4, 42, hZ1 + 7, brassTrim, darkIron, windowGlass, warmGlow);

  // Recessed mullioned casement windows (ground + loft + rear + west)
  drawCasementWindow(g, 19, 27, 20, 36, hZ1, 1, oakBeamXY, quoinStone, windowGlass, warmGlow);
  drawCasementWindow(g, 69, 81, 20, 36, hZ1, 1, oakBeamXY, quoinStone, windowGlass, warmGlow);
  drawCasementWindow(g, 33, 45, 56, 70, jZ1, 1, oakBeamXY, quoinStone, windowGlass, warmGlow);
  // Rear (-Z) windows & rear service plank door
  drawCasementWindow(g, 22, 34, 20, 36, hZ0, -1, oakBeamXY, quoinStone, windowGlass, warmGlow);
  drawCasementWindow(g, 48, 60, 56, 70, jZ0, -1, oakBeamXY, quoinStone, windowGlass, warmGlow);
  g.clearBox(68, floorY, hZ0 - 2, 81, 38, hZ0 + 5);
  g.box(67, floorY, hZ0 - 1, 82, 39, hZ0 + 1, quoinStone, 'ashlar');
  g.clearBox(69, floorY, hZ0 - 1, 80, 37, hZ0 - 1);
  g.box(69, floorY, hZ0, 80, 37, hZ0 + 1, doorOak, 'timber');
  g.box(70, 14, hZ0 - 1, 79, 15, hZ0, darkIron, 'iron');
  g.box(70, 30, hZ0 - 1, 79, 31, hZ0, darkIron, 'iron');
  g.set(71, 22, hZ0 - 1, brassTrim(71, 22, hZ0 - 1), 'brass');
  // West (-X) gable windows
  for (const [wy0, wy1] of [[20, 36], [56, 70]]) {
    const wx = wy0 < 40 ? hX0 : jX0 + 1;
    g.clearBox(wx - 1, wy0, cz - 7, wx + 4, wy1, cz + 7);
    g.box(wx - 2, wy0 - 2, cz - 9, wx + 2, wy0 - 1, cz + 9, quoinStone, 'ashlar');
    g.box(wx - 2, wy1 + 1, cz - 9, wx + 2, wy1 + 2, cz + 9, quoinStone, 'ashlar');
    g.box(wx + 3, wy0 - 1, cz - 7, wx + 3, wy0 - 1, cz + 7, quoinStone, 'ashlar');
    g.box(wx + 3, wy0, cz - 7, wx + 3, wy1, cz + 7, warmGlow, 'emissive_rune');
    g.box(wx + 1, wy0, cz - 7, wx + 1, wy1, cz + 7, windowGlass, 'glass');
    g.box(wx, wy0, cz - 1, wx, wy1, cz, oakBeamZY, 'timber');
    g.box(wx, wy0 + 7, cz - 7, wx, wy0 + 8, cz + 7, oakBeamZY, 'timber');
  }

  // 5. Steep Shingled Gable Roof + Gable End Triangles + Ridge Finial reaching y = 119 (6.00m)
  const rX0 = jX0 - 4;
  const rX1 = jX1 + 4;
  const rZ0 = jZ0 - 6;
  const rZ1 = jZ1 + 6;
  const halfSpan = cz - rZ0;
  for (let z = rZ0; z <= rZ1; z += 1) {
    const dist = Math.abs(z - cz);
    const roofY = Math.round(ridgeY - (dist / halfSpan) * (ridgeY - eaveY + 4));
    // Thick 4-vox shingled slope
    g.box(rX0, roofY - 2, z, rX1, roofY + 1, z, shingleRoof, 'tile');
    // Exposed timber gable verge fascia & rafters
    g.box(rX0, roofY - 3, z, rX0 + 1, roofY, z, oakBeamZY, 'timber');
    g.box(rX1 - 1, roofY - 3, z, rX1, roofY, z, oakBeamZY, 'timber');
    if (z % 8 === 0) {
      g.box(rX0 + 2, roofY - 3, z, rX1 - 2, roofY - 2, z + 1, oakBeamXY, 'timber');
    }
    // Fill gable end walls cleanly inside roof envelope
    if (z >= jZ0 + 1 && z <= jZ1 - 1) {
      for (let y = eaveY + 1; y < roofY - 1; y += 1) {
        g.set(jX0 + 1, y, z, plasterZY(jX0 + 1, y, z), 'plaster');
        g.set(jX0 + 2, y, z, plasterZY(jX0 + 2, y, z), 'plaster');
        g.set(jX1 - 1, y, z, plasterZY(jX1 - 1, y, z), 'plaster');
        g.set(jX1 - 2, y, z, plasterZY(jX1 - 2, y, z), 'plaster');
      }
    }
  }
  // Timber king-post & struts on west/east gables
  g.box(jX0, eaveY + 1, cz - 1, jX0 + 1, ridgeY - 3, cz + 1, oakBeamZY, 'timber');
  g.box(jX1 - 1, eaveY + 1, cz - 1, jX1, ridgeY - 3, cz + 1, oakBeamZY, 'timber');
  // Heavy terracotta-dark ridge cap tiles
  g.box(rX0 - 1, ridgeY + 1, cz - 2, rX1 + 1, ridgeY + 3, cz + 2, ridgeTile, 'tile');
  // Brass miller finial on east & west ridge peaks (west finial reaches exact y = 119 = 6.00m!)
  g.box(rX0, ridgeY + 4, cz - 1, rX0 + 2, ridgeY + 7, cz + 1, brassTrim, 'brass');
  g.box(rX1 - 2, ridgeY + 4, cz - 1, rX1, ridgeY + 7, cz + 1, brassTrim, 'brass');
  // Stone hearth chimney rising on rear-west slope to y = 119
  g.box(16, 48, 22, 28, 114, 34, riverStoneXY, 'stone');
  g.box(15, 113, 21, 29, 116, 35, quoinStone, 'ashlar');
  g.box(18, 117, 24, 26, 119, 32, ridgeTile, 'tile');
  g.clearBox(20, 117, 26, 24, 119, 30);

  // 6. Offset Front (+Z) Cathead Hoist Dormer & Suspended Burlap Flour Sack (x = 67..85, clears front door!)
  const hdX0 = 67;
  const hdX1 = 85;
  const hdCz = 76;
  // Dormer side cheeks & loft shuttered door
  g.box(hdX0, 74, hdCz, hdX0 + 2, 99, jZ1 + 4, oakBeamZY, 'timber');
  g.box(hdX1 - 2, 74, hdCz, hdX1, 99, jZ1 + 4, oakBeamZY, 'timber');
  g.box(hdX0 + 2, 74, hdCz, hdX1 - 2, 96, jZ1 + 1, plasterXY, 'plaster');
  g.box(hdX0 + 4, 76, jZ1 + 1, hdX1 - 4, 92, jZ1 + 3, doorOak, 'timber');
  g.box(hdX0 + 5, 81, jZ1 + 3, hdX1 - 5, 82, jZ1 + 3, darkIron, 'iron');
  // Peaked dormer gable roof projecting out over pulley centered at x = 76
  for (let x = hdX0 - 3; x <= hdX1 + 3; x += 1) {
    const dist = Math.abs(x - 76);
    const dy = Math.round(107 - dist * 0.85);
    g.box(x, dy - 1, hdCz, x, dy + 1, jZ1 + 18, shingleRoof, 'tile');
    // Dark oak verge bargeboard framing pulley dormer gable front
    g.box(x, dy - 2, jZ1 + 17, x, dy - 1, jZ1 + 18, oakBeamXY, 'timber');
  }
  g.box(75, 107, hdCz, 77, 108, jZ1 + 19, ridgeTile, 'tile');
  // Heavy cantilevered oak cathead hoist beam + diagonal knee brace
  g.box(74, 96, hdCz, 78, 99, jZ1 + 20, oakBeamZY, 'timber');
  drawLine6(g, 76, 86, jZ1 + 2, 76, 97, jZ1 + 14, oakBeamZY, 'timber', 1.15);
  // Iron pulley sheave & bracket housing
  g.box(74, 91, jZ1 + 16, 78, 96, jZ1 + 19, darkIron, 'iron');
  g.ellipsoid(76, 92, jZ1 + 17, 2.2, 2.2, 1.5, brassTrim, 'brass');
  // Taut 2-vox hemp rope hanging solidly from pulley down to suspended flour sack (6-connected!)
  g.box(75, 48, jZ1 + 16, 76, 92, jZ1 + 17, hempRope, 'fabric');
  // Iron sling hook & suspended plump flour sack
  g.box(74, 46, jZ1 + 15, 78, 49, jZ1 + 18, darkIron, 'iron');
  drawFlourSack(g, 76, 32, jZ1 + 16, 15, 5.2, 4.8, burlap, hempRope);

  // 7. Dramatic Spoked Oak Overshot Waterwheel (+X masonry flank, R=34 vox = 1.70m, 2-vox LOD1-safe!)
  const wX0 = 100;
  const wX1 = 114;
  const wCx = 107;
  const wCy = 44;
  const wCz = 54;
  const rOuter = 34;
  const rInner = 27;

  // Massive outer riverstone bearing pier anchored in tailrace floor
  g.box(119, 1, wCz - 8, 128, wCy + 6, wCz + 8, riverStoneXY, 'stone');
  g.box(118, wCy - 3, wCz - 5, 129, wCy + 4, wCz + 5, quoinStone, 'ashlar');
  // Heavy iron-banded oak drive axle bridging mill wall, wheel hub & outer pier
  g.box(hX1 - 6, wCy - 3, wCz - 3, 125, wCy + 3, wCz + 3, oakBeamXY, 'timber');
  g.box(124, wCy - 2, wCz - 2, 126, wCy + 2, wCz + 2, endgrainWood, 'endgrain');
  g.box(wX0 - 3, wCy - 4, wCz - 4, wX0 - 1, wCy + 4, wCz + 4, darkIron, 'iron');
  g.box(wX1 + 1, wCy - 4, wCz - 4, wX1 + 3, wCy + 4, wCz + 4, darkIron, 'iron');
  // Octagonal thick wheel hub
  for (let dz = -7; dz <= 7; dz += 1) {
    for (let dy = -7; dy <= 7; dy += 1) {
      if (Math.hypot(dy, dz) <= 7.2) {
        g.box(wX0 - 1, wCy + dy, wCz + dz, wX1 + 1, wCy + dy, wCz + dz, wetWheelOak, 'timber');
      }
    }
  }
  // 12 bold radial 2-vox oak spokes connecting hub to double-shrouded wheel rims (survives LOD1!)
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2;
    const ty = wCy + Math.sin(a) * (rOuter - 2);
    const tz = wCz + Math.cos(a) * (rOuter - 2);
    drawLine6(g, wX0 + 1, wCy, wCz, wX0 + 1, ty, tz, wheelOak, 'timber', 1.25);
    drawLine6(g, wX1 - 1, wCy, wCz, wX1 - 1, ty, tz, wheelOak, 'timber', 1.25);
    if (i % 2 === 0) {
      drawLine6(g, wCx, wCy, wCz, wCx, ty, tz, wetWheelOak, 'timber', 1.0);
    }
  }
  // Double-shrouded oak rims & iron tire bands
  const rimSteps = 180;
  for (let s = 0; s < rimSteps; s += 1) {
    const a = (s / rimSteps) * Math.PI * 2;
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    for (let r = rInner; r <= rOuter; r += 0.5) {
      const y = Math.round(wCy + sa * r);
      const z = Math.round(wCz + ca * r);
      const isBand = r >= rOuter - 1.1;
      const mat = isBand ? 'iron' : 'timber';
      const col = isBand ? darkIron(wX0, y, z) : wetWheelOak(wX0, y, z);
      g.box(wX0, y, z, wX0 + 1, y, z, col, mat);
      g.box(wX1 - 1, y, z, wX1, y, z, col, mat);
    }
    // Inner sole-board drum flooring wheel buckets
    const sy = Math.round(wCy + sa * rInner);
    const sz = Math.round(wCz + ca * rInner);
    g.box(wX0 + 1, sy, sz, wX1 - 1, sy, sz, wetWheelOak, 'timber');
  }
  // 16 deep angled 2-vox thick overshot buckets between both rim shrouds
  for (let i = 0; i < 16; i += 1) {
    const a = (i / 16) * Math.PI * 2;
    const r0 = rInner;
    const r1 = rOuter;
    const aTip = a + 0.14; // forward-angled overshot lip
    const y0 = wCy + Math.sin(a) * r0;
    const z0 = wCz + Math.cos(a) * r0;
    const y1 = wCy + Math.sin(aTip) * r1;
    const z1 = wCz + Math.cos(aTip) * r1;
    for (let x = wX0 + 1; x <= wX1 - 1; x += 1) {
      drawLine6(g, x, y0, z0, x, y1, z1, wetWheelOak, 'timber', 0.85);
    }
  }

  // 8. DRY Elevated Stone Mill-Race Headrace Chute (z = 4..58, ZERO static water!)
  // Massive rear riverstone aqueduct piers grounded firmly at y = 0
  for (const [pz0, pz1] of [[4, 15], [22, 30], [37, 44]]) {
    g.box(96, 1, pz0, 120, 79, pz1, riverStoneXY, 'stone');
    g.box(95, 77, Math.max(4, pz0 - 1), 121, 79, pz1 + 1, quoinStone, 'ashlar');
  }
  // Dry open stone U-channel spanning z = 4..58 over top of wheel (y = 80..87, zero water voxels!)
  g.box(98, 79, 4, 116, 81, 58, chuteStone, 'ashlar'); // solid masonry bed
  g.box(98, 82, 4, 100, 87, 58, chuteStone, 'ashlar'); // west parapet
  g.box(114, 82, 4, 116, 87, 58, chuteStone, 'ashlar'); // east parapet
  g.box(98, 82, 4, 116, 87, 6, chuteStone, 'ashlar'); // closed north headwall
  for (let z = 7; z <= 56; z += 1) {
    for (let x = 101; x <= 113; x += 1) {
      g.set(x, 81, z, dryBedXZ(x, 81, z), 'stone');
    }
  }
  // Angled dry timber apron spout hovering cleanly 2 vox above wheel top (supported by chute end!)
  g.box(100, 80, 56, 114, 81, 61, wetWheelOak, 'timber');
  g.box(98, 82, 56, 100, 85, 61, wetWheelOak, 'timber');
  g.box(114, 82, 56, 116, 85, 61, wetWheelOak, 'timber');
  // Wooden sluice-gate winch frame & lifted plank gate
  g.box(97, 87, 36, 100, 104, 39, oakBeamXY, 'timber');
  g.box(114, 87, 36, 117, 104, 39, oakBeamXY, 'timber');
  g.box(97, 101, 36, 117, 104, 39, oakBeamXY, 'timber');
  g.box(101, 86, 37, 113, 96, 38, doorOak, 'timber'); // lifted gate above dry bed
  g.box(106, 96, 37, 108, 106, 38, darkIron, 'iron');
  g.box(102, 105, 37, 112, 106, 38, brassTrim, 'brass');

  // 9. Creeping River Moss bonded directly onto lower wheel wall (hX1 = 90) & chute piers
  const mossClusters = [
    [91, 18, 30, 3.2], [91, 28, 42, 2.8], [91, 14, 68, 3.6], [91, 22, 82, 2.9],
    [96, 62, 14, 3.0], [120, 52, 28, 3.0], [122, 24, 52, 2.6], [116, 78, 46, 2.4],
    [13, 16, 48, 3.0], [13, 12, 74, 2.6], [88, 10, 90, 2.8],
  ];
  for (const [mx, my, mz, mr] of mossClusters) {
    g.ellipsoid(mx, my, mz, mr * 0.65, mr * 1.1, mr, mossFn, 'foliage');
  }

  // 10. Grounded Economy Props: Flour Sacks, Leaning Millstone, Barrels, Rear Ladder & Firewood
  // Grounded cluster of burlap flour sacks beneath hoist rope & left of steps
  drawFlourSack(g, 76, 3, 102, 15, 5.2, 4.8, burlap, hempRope);
  drawFlourSack(g, 66, 3, 104, 13, 4.6, 4.4, burlap, hempRope);
  drawFlourSack(g, 86, 3, 101, 12, 4.4, 4.4, burlap, hempRope);
  drawFlourSack(g, 24, 3, 99, 14, 4.8, 4.5, burlap, hempRope);
  drawFlourSack(g, 16, 3, 105, 11, 4.2, 4.0, burlap, hempRope);
  // Iconic carved stone millstone wheel leaning against front-west riverstone wall
  for (let a = 0; a < 96; a += 1) {
    const ang = (a / 96) * Math.PI * 2;
    for (let r = 3; r <= 10; r += 0.5) {
      const mx = Math.round(20 + Math.cos(ang) * r);
      const my = Math.round(13 + Math.sin(ang) * r);
      const mz = Math.round(hZ1 + 3 - (my - 3) * 0.12);
      g.box(mx, my, mz, mx, my, mz + 3, quoinStone, 'ashlar');
    }
  }
  // Stacked flour barrels near front porch & rear yard
  drawWoodenBarrel(g, 84, 3, 93, 13, 4.6, doorOak, darkIron, false);
  drawWoodenBarrel(g, 12, 3, 95, 12, 4.4, doorOak, darkIron, false);
  // Dry hollow oak rain barrel at rear-west corner
  drawWoodenBarrel(g, 10, 3, 12, 13, 4.6, doorOak, darkIron, true);
  // Stacked split firewood rack along rear wall (-Z)
  g.box(38, 3, hZ0 - 7, 62, 5, hZ0 - 1, oakBeamXY, 'timber');
  for (let ry = 6; ry <= 14; ry += 3) {
    for (let rx = 40; rx <= 60; rx += 4) {
      g.box(rx, ry, hZ0 - 6, rx + 2, ry + 2, hZ0 - 1, endgrainWood, 'endgrain');
    }
  }
  // Timber sluice access ladder leaning up onto rear-east pier
  drawLine6(g, 126, 2, 14, 121, 80, 14, oakBeamXY, 'timber', 0.85);
  drawLine6(g, 132, 2, 14, 127, 80, 14, oakBeamXY, 'timber', 0.85);
  for (let ly = 10; ly <= 76; ly += 8) {
    const t = ly / 80;
    const lx0 = Math.round(126 - t * 5);
    g.box(lx0, ly, 13, lx0 + 6, ly + 1, 15, oakBeamXY, 'timber');
  }

  // Secondary brass lantern mounted on tailrace curb pier near wheel
  g.box(122, 49, wCz + 4, 124, 51, wCz + 10, darkIron, 'iron');
  drawBrassLantern(g, 123, 49, wCz + 9, brassTrim, darkIron, windowGlass, warmGlow);

  return g;
}

export function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_front_loading_apron`,
      minX: -2.9,
      maxX: 2.3,
      minZ: 1.7,
      maxZ: 2.8,
      topY: 0.15,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'stone',
    }),
    Object.freeze({
      id: `span_${entryId}_mill_chamber_floor`,
      minX: -2.5,
      maxX: 0.8,
      minZ: -1.6,
      maxZ: 1.4,
      topY: 0.4,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'timber',
    }),
    Object.freeze({
      id: `span_${entryId}_millrace_headrace_walk`,
      minX: 1.3,
      maxX: 2.3,
      minZ: -2.6,
      maxZ: -0.2,
      topY: 4.1,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_tailrace_curb`,
      minX: 1.1,
      maxX: 3.1,
      minZ: -2.3,
      maxZ: 2.3,
      topY: 0.5,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'stone',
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
  handle.fluidContainers = fluidContainers;
  handle.forbidStaticWater = true;
  if (handle.object3D) {
    handle.object3D.name = entryId;
    handle.object3D.craftTier = 'v3_mastercraft';
    if (handle.object3D.userData) {
      handle.object3D.userData.craftTier = 'v3_mastercraft';
      handle.object3D.userData.biomeId = BIOME_ID;
      handle.object3D.userData.canonicalSubBiomeId = CANONICAL_SUB_BIOME_ID;
      handle.object3D.userData.polityId = POLITY_ID;
      handle.object3D.userData.prunedFloatingVoxels = prunedCount;
      handle.object3D.userData.surfaceSpans = SURFACE_SPANS;
      handle.object3D.userData.fluidContainers = fluidContainers;
      handle.object3D.userData.forbidStaticWater = true;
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
  name: '河谷上射式水磨坊',
  nameEn: 'Rivervale Overshot Watermill',
  biomeId: BIOME_ID,
  canonicalSubBiomeId: CANONICAL_SUB_BIOME_ID,
  polityId: POLITY_ID,
  voxelSizeMeters: VOXEL_SIZE_METERS,
  materialKeys: MATERIAL_KEYS,
  surfaceSpans: SURFACE_SPANS,
  fluidContainers,
  forbidStaticWater: true,
  buildVisual,
  build,
});

export default entry;
