/**
 * @file src/content/packs/buildings_rural/regional_mills_and_workshops/wrk_silverwoods_glassblower_kiln_pavilion.js
 * Silverwoods Elven Glassblower Kiln Pavilion (`whispering_forest`, `concord_emerald_bough`).
 *
 * Sculpted at VS = 0.05m (20 voxels per meter, 6.20m x 5.40m tall x 5.40m deep):
 * - Pale silver-birch carved columns & cream-brick low dwarf walls over alabaster plinth
 * - Graceful concave curving mossy blue-green slate roof with up-swept leaf-tip eaves,
 *   clerestory glass skylight lantern & delicate brass spire finial
 * - Signature sculpted cream-brick beehive glory-hole furnace emitting warm amber glow
 *   (`emissive_rune`) with brass collar flue, iron blowpipe rack & steel marver table
 * - Sheltered multi-tier pale-timber display racks showcasing cobalt, emerald & honey amber
 *   glazed glass amphorae, flasks & hanging ornaments (`glaze`, LOD1-surviving sizes)
 * - Honest unobstructed 1.20m x 2.10m pointed elven entry archway looking directly at kiln
 * - Detailed rear elevation with DRY carved stone sand-cooling trough (`fluidContainers`
 *   dryShell: true, zero static water), quartz sand bin, birch firewood & climbing ferns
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

export const entryId = 'wrk_silverwoods_glassblower_kiln_pavilion';
export const VOXEL_SIZE_METERS = 0.05;
export const BIOME_ID = 'whispering_forest';
export const CANONICAL_SUB_BIOME_ID = 'birch_sunlit_grove';
export const POLITY_ID = 'concord_emerald_bough';

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'plaster',
  'tile',
  'timber',
  'endgrain',
  'glaze',
  'glass',
  'brass',
  'iron',
  'emissive_rune',
  'foliage',
]);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'trough_silverwoods_sand_cool',
    kind: 'open_basin',
    fluidType: 'water',
    centerMeters: Object.freeze({ x: -1.45, y: 0.4, z: -2.1 }),
    rimY: 0.65,
    capacityLiters: 110,
    closedShell: true,
    dryShell: true,
    forbidStaticWater: true,
    initialMass: 0,
  }),
]);

function hash2(x, z, seed = 67) {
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

function drawGlazedVessel(g, cx, baseY, cz, height, maxR, baseHex, style = 'amphora') {
  for (let dy = 0; dy <= height; dy += 1) {
    const t = dy / Math.max(1, height);
    let r = maxR * 0.6;
    if (style === 'amphora') {
      if (t < 0.2) r = maxR * (0.45 + t * 1.4);
      else if (t < 0.68) r = maxR * (0.73 + Math.sin(((t - 0.2) / 0.48) * Math.PI) * 0.34);
      else if (t < 0.85) r = maxR * 0.42;
      else r = maxR * (0.42 + (t - 0.85) * 1.6);
    } else if (style === 'flask') {
      if (t < 0.62) r = maxR * Math.sin(0.3 + (t / 0.62) * 2.2);
      else r = maxR * 0.36;
    } else {
      // wide bowl / teardrop jar
      r = maxR * (0.55 + Math.sin(t * Math.PI * 0.92) * 0.48);
    }
    const er = Math.max(1.1, r);
    const shade = 0.84 + 0.28 * Math.sin(t * Math.PI);
    const col = shadeColorHex(baseHex, shade);
    for (let dz = -Math.ceil(er); dz <= Math.ceil(er); dz += 1) {
      for (let dx = -Math.ceil(er); dx <= Math.ceil(er); dx += 1) {
        if (Math.hypot(dx, dz) <= er) {
          g.set(cx + dx, baseY + dy, cz + dz, col, 'glaze');
        }
      }
    }
  }
}

function drawDisplayRack(g, x0, z0, x1, z1, baseY, shelfTimber, brassFn) {
  const isLongX = (x1 - x0) >= (z1 - z0);
  // Four corner pale-timber posts grounded cleanly on porch floor
  g.box(x0, baseY, z0, x0 + 1, baseY + 34, z0 + 1, shelfTimber, 'timber');
  g.box(x1 - 1, baseY, z0, x1, baseY + 34, z0 + 1, shelfTimber, 'timber');
  g.box(x0, baseY, z1 - 1, x0 + 1, baseY + 34, z1, shelfTimber, 'timber');
  g.box(x1 - 1, baseY, z1 - 1, x1, baseY + 34, z1, shelfTimber, 'timber');
  // Brass corner finials on top rail
  g.box(x0, baseY + 33, z0, x1, baseY + 35, z1, shelfTimber, 'timber');
  g.box(x0, baseY + 35, z0, x0 + 1, baseY + 36, z0 + 1, brassFn, 'brass');
  g.box(x1 - 1, baseY + 35, z1 - 1, x1, baseY + 36, z1, brassFn, 'brass');
  // Two sturdy shelf tiers (y = +8 and +21)
  for (const sy of [baseY + 8, baseY + 21]) {
    g.box(x0, sy, z0, x1, sy + 1, z1, shelfTimber, 'timber');
  }
  const palette = [
    { hex: 0x2068c9, style: 'amphora' }, // cobalt
    { hex: 0x1ca36c, style: 'flask' },   // emerald
    { hex: 0xe69f24, style: 'bowl' },    // honey amber
    { hex: 0x3582de, style: 'flask' },   // bright cobalt
    { hex: 0x258a5e, style: 'amphora' }, // deep emerald
    { hex: 0xf0b23c, style: 'amphora' }, // glowing amber
  ];
  let idx = 0;
  for (const sy of [baseY + 10, baseY + 23]) {
    if (isLongX) {
      for (let vx = x0 + 5; vx <= x1 - 5; vx += 7) {
        const p = palette[idx % palette.length];
        drawGlazedVessel(g, vx, sy, Math.floor((z0 + z1) * 0.5), idx % 2 === 0 ? 9 : 7, 2.7, p.hex, p.style);
        idx += 1;
      }
    } else {
      for (let vz = z0 + 5; vz <= z1 - 5; vz += 7) {
        const p = palette[idx % palette.length];
        drawGlazedVessel(g, Math.floor((x0 + x1) * 0.5), sy, vz, idx % 2 === 0 ? 9 : 7, 2.7, p.hex, p.style);
        idx += 1;
      }
    }
  }
}

function drawLeafLantern(g, lx, yHook, lz, brassFn, glazeHex, glowFn) {
  drawLine6(g, lx, yHook, lz, lx, yHook - 3, lz, brassFn, 'brass', 0.45);
  const capY = yHook - 4;
  const botY = capY - 7;
  g.box(lx - 2, capY, lz - 2, lx + 2, capY + 1, lz + 2, brassFn, 'brass');
  g.box(lx - 2, botY + 1, lz - 2, lx + 2, capY - 1, lz + 2, shadeColorHex(glazeHex, 1.05), 'glaze');
  g.box(lx - 1, botY + 2, lz - 1, lx + 1, capY - 2, lz + 1, glowFn, 'emissive_rune');
  g.box(lx - 2, botY, lz - 2, lx + 2, botY, lz + 2, brassFn, 'brass');
  g.set(lx, botY - 1, lz, brassFn(lx, botY - 1, lz), 'brass');
}

function buildGrid() {
  // Exact occupied target bounds: X = 4..127 (124 = 6.20m), Y = 0..107 (108 = 5.40m), Z = 4..111 (108 = 5.40m)
  const g = new VoxelCraftGrid(132, 112, 116, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  // Orthogonal botanical elven studio painters
  const stoneXZ = paint('ashlar', 0x9b9d96, { plane: 'xz', blockW: 8, blockD: 8, mortar: true, variance: 0.07 });
  const alabasterXY = paint('ashlar', 0xd5d0c4, { plane: 'xy', courseH: 5, blockW: 9, mortar: true, variance: 0.05 });
  const creamBrick = paint('tile', 0xdcccb0, { plane: 'xy', courseH: 3, blockW: 6, mortar: true, variance: 0.06 });
  const creamBrickZY = paint('tile', 0xd3c2a6, { plane: 'zy', courseH: 3, blockW: 6, mortar: true, variance: 0.06 });
  const plasterWall = paint('plaster', 0xe8e1d2, { plane: 'xy', variance: 0.04 });
  const paleBirch = paint('timber', 0xbda788, { plane: 'xy', plankW: 3, plankLen: 20, variance: 0.06 });
  const paleBirchZY = paint('timber', 0xb29c7d, { plane: 'zy', plankW: 3, plankLen: 20, variance: 0.06 });
  const cutBirch = paint('endgrain', 0xd4c2a3, { variance: 0.06 });
  const elvenBrass = paint('metal', 0xd4ab4c, { variance: 0.05 });
  const darkIron = paint('metal', 0x363d44, { variance: 0.06 });
  const kilnGlow = (x, y, z) => {
    const p = 0.5 + 0.5 * Math.sin(x * 0.4 + y * 0.35 + z * 0.4);
    return p > 0.6 ? 0xffe994 : p > 0.25 ? 0xffae3d : 0xee741c;
  };
  const studioGlass = (x, y, z) => ((x + y + z) & 1) === 0 ? 0xe0f2f4 : 0xb2d8da;
  const mossFn = (x, y, z) => lerpColorHex(0x466d34, 0x739c4d, hash2(x, y + z, 109));
  const mossySlateRoof = (x, y, z) => {
    const row = Math.floor(y / 2);
    const col = Math.floor((x + (row & 1) * 4) / 6);
    const h = hash2(col, row, 83);
    let tone = lerpColorHex(0x2f4d4b, 0x4b706a, h);
    if (hash2(col, row, 97) > 0.66) {
      tone = lerpColorHex(tone, 0x5c8044, 0.62); // lush whispering-forest moss patches
    }
    return y % 2 === 0 ? shadeColorHex(tone, 0.85) : tone;
  };

  const hX0 = 16;
  const hX1 = 108;
  const hZ0 = 20;
  const hZ1 = 88;
  const cx = 62;
  const cz = 54;
  const floorY = 6;
  const eaveY = 58;
  const ridgeY = 96;

  // 1. Grounded pale riverstone & garden stepping-stone terrace (X: 4..127, Z: 4..111)
  for (let z = 4; z <= 111; z += 1) {
    for (let x = 4; x <= 127; x += 1) {
      const inCore = x >= hX0 - 6 && x <= hX1 + 6 && z >= hZ0 - 6 && z <= hZ1 + 6;
      const inPorch = x >= 8 && x <= 124 && z >= hZ1 && z <= 111;
      const inEastDeck = x >= hX1 && x <= 127 && z >= 12 && z <= 104;
      const inRearYard = x >= 10 && x <= 116 && z >= 4 && z <= hZ0;
      const inWestPath = x >= 4 && x <= hX0 && z >= 16 && z <= 100;
      if (!inCore && !inPorch && !inEastDeck && !inRearYard && !inWestPath) continue;

      const topH = inCore ? floorY - 1 : 2;
      for (let y = 0; y <= topH; y += 1) {
        g.set(x, y, z, y === topH ? stoneXZ(x, y, z) : alabasterXY(x, y, z), inCore ? 'ashlar' : 'stone');
      }
    }
  }
  // Exact outer terrace corner curbs locking X:4..127, Z:4..111
  g.box(4, 0, 4, 14, 3, 14, alabasterXY, 'stone');
  g.box(117, 0, 4, 127, 3, 14, alabasterXY, 'stone');
  g.box(4, 0, 101, 14, 3, 111, alabasterXY, 'stone');
  g.box(117, 0, 101, 127, 3, 111, alabasterXY, 'stone');

  // 2. Sculpted Studio Base, Cream-Brick Low Dwarf Walls & Pale-Birch Colonnade Columns
  // Interior warm alabaster floor
  g.box(hX0, floorY, hZ0, hX1, floorY, hZ1, stoneXZ, 'ashlar');
  // Low cream-brick studio dwarf walls (leaving open front porch bay & tall conservatory windows!)
  // Rear (-Z) full cream-brick wall
  g.box(hX0, floorY, hZ0, hX1, eaveY, hZ0 + 3, creamBrick, 'tile');
  // West (-X) dwarf wall + carved birch arches
  g.box(hX0, floorY, hZ0, hX0 + 3, 24, hZ1, creamBrickZY, 'tile');
  // East (+X) studio wall around kiln back
  g.box(hX1 - 3, floorY, hZ0, hX1, 34, hZ1, creamBrickZY, 'tile');
  // Front (+Z) dwarf walls left & right of generous 1.20m open entry arch (x = 40..63 clear!)
  g.box(hX0, floorY, hZ1 - 3, 39, 22, hZ1, creamBrick, 'tile');
  g.box(64, floorY, hZ1 - 3, hX1, 22, hZ1, creamBrick, 'tile');
  // Carved alabaster cap coping atop dwarf walls
  g.box(hX0 - 1, 22, hZ1 - 4, 39, 24, hZ1 + 1, alabasterXY, 'ashlar');
  g.box(64, 22, hZ1 - 4, hX1 + 1, 24, hZ1 + 1, alabasterXY, 'ashlar');
  g.box(hX0 - 1, 24, hZ0, hX0 + 4, 26, hZ1 + 1, alabasterXY, 'ashlar');

  // Tall pale silver-birch pavilion columns supporting curving roof beams
  const colPositions = [
    [hX0 + 1, hZ0 + 1], [39, hZ0 + 1], [63, hZ0 + 1], [hX1 - 2, hZ0 + 1],
    [hX0 + 1, cz], [hX1 - 2, cz],
    [hX0 + 1, hZ1 - 2], [38, hZ1 - 2], [65, hZ1 - 2], [hX1 - 2, hZ1 - 2],
    [122, hZ1 - 2], [122, cz], [122, hZ0 + 12], // outer +X sheltered vessel colonnade posts!
  ];
  for (const [px, pz] of colPositions) {
    g.box(px - 2, floorY, pz - 2, px + 2, floorY + 4, pz + 2, alabasterXY, 'ashlar');
    g.box(px - 1, floorY + 5, pz - 1, px + 1, eaveY - 2, pz + 1, paleBirch, 'timber');
    g.box(px - 2, eaveY - 3, pz - 2, px + 2, eaveY, pz + 2, paleBirchZY, 'timber');
    g.set(px, eaveY - 4, pz + 2, elvenBrass(px, eaveY - 4, pz + 2), 'brass');
  }
  // Curved carved pale-birch arch braces flanking the honest open 1.20m doorway (clear y = 6..43!)
  g.clearBox(40, floorY, hZ1 - 6, 63, 47, hZ1 + 2);
  drawLine6(g, 39, 44, hZ1 - 1, 51, 56, hZ1 - 1, paleBirch, 'timber', 1.35);
  drawLine6(g, 64, 44, hZ1 - 1, 52, 56, hZ1 - 1, paleBirch, 'timber', 1.35);
  g.box(49, 54, hZ1 - 2, 54, 57, hZ1 + 1, elvenBrass, 'brass');
  // Stepped alabaster entrance threshold
  g.box(38, 3, hZ1, 65, 5, hZ1 + 6, alabasterXY, 'ashlar');
  // Hanging amber & emerald blown-glass leaf lanterns framing doorway
  g.box(36, 46, hZ1, 38, 48, hZ1 + 7, elvenBrass, 'brass');
  drawLeafLantern(g, 37, 46, hZ1 + 6, elvenBrass, 0x1ca36c, kilnGlow);
  g.box(65, 46, hZ1, 67, 48, hZ1 + 7, elvenBrass, 'brass');
  drawLeafLantern(g, 66, 46, hZ1 + 6, elvenBrass, 0xe69f24, kilnGlow);

  // Tall arched leaded conservatory glass windows on -X, -Z, and flanking +Z bays
  for (const wz of [30, 62]) {
    g.box(hX0 + 1, 26, wz - 1, hX0 + 1, 52, wz + 16, studioGlass, 'glass');
    g.box(hX0, 39, wz - 1, hX0 + 2, 40, wz + 16, paleBirchZY, 'timber');
    g.box(hX0, 26, wz + 7, hX0 + 2, 52, wz + 8, paleBirchZY, 'timber');
    g.box(hX0, 52, wz - 2, hX0 + 2, 54, wz + 17, paleBirchZY, 'timber');
  }
  // Recessed rear arched botanical windows & pale-birch framing pilasters
  for (const [wx0, wx1] of [[42, 58], [72, 90]]) {
    g.clearBox(wx0 + 1, 24, hZ0 - 1, wx1 - 1, 48, hZ0 + 5);
    g.box(wx0, 22, hZ0 - 1, wx1, 24, hZ0 + 4, alabasterXY, 'ashlar');
    g.box(wx0 + 1, 25, hZ0 + 1, wx1 - 1, 47, hZ0 + 1, studioGlass, 'glass');
    const mx = Math.floor((wx0 + wx1) * 0.5);
    g.box(mx - 1, 25, hZ0, mx + 1, 47, hZ0 + 2, paleBirch, 'timber');
    g.box(wx0 + 1, 35, hZ0, wx1 - 1, 37, hZ0 + 2, paleBirch, 'timber');
    g.box(wx0, 47, hZ0 - 1, wx1, 49, hZ0 + 3, paleBirch, 'timber');
  }
  for (const px of [28, 65, 98]) {
    g.box(px, floorY, hZ0 - 1, px + 2, eaveY - 1, hZ0 + 1, paleBirch, 'timber');
  }

  // 3. Signature Beehive Cream-Brick Glory-Hole Furnace (centered inside right-east studio bay!)
  const kx = 86;
  const kz = 52;
  // Circular alabaster hearth plinth
  for (let y = floorY; y <= floorY + 2; y += 1) {
    g.ellipsoid(kx, y, kz, 21, 0.8, 21, alabasterXY, 'ashlar');
  }
  // Sculpted cream-brick beehive dome kiln tapering up into tall brass-collared chimney flue
  for (let y = floorY + 3; y <= 66; y += 1) {
    const t = (y - (floorY + 3)) / 60;
    const outerR = t < 0.72
      ? 18.5 * Math.cos(t * 1.18)
      : 18.5 * Math.cos(0.72 * 1.18) * (1 - (t - 0.72) * 0.45);
    const r = Math.max(6.2, outerR);
    for (let dz = -Math.ceil(r); dz <= Math.ceil(r); dz += 1) {
      for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d > r || d < r - 3.6) continue;
        g.set(kx + dx, y, kz + dz, creamBrick(kx + dx, y, kz + dz), 'tile');
      }
    }
    // Delicate bronze tension hoop bands around beehive kiln
    if (y === 24 || y === 42 || y === 58) {
      for (let a = 0; a < 96; a += 1) {
        const ang = (a / 96) * Math.PI * 2;
        g.set(Math.round(kx + Math.cos(ang) * (r + 0.4)), y, Math.round(kz + Math.sin(ang) * (r + 0.4)), elvenBrass(kx, y, kz), 'brass');
      }
    }
  }
  // Kiln flue rising out through curving slate roof to y = 104
  for (let y = 67; y <= 104; y += 1) {
    const r = 6.2;
    for (let dz = -7; dz <= 7; dz += 1) {
      for (let dx = -7; dx <= 7; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d > r || d < r - 2.2) continue;
        g.set(kx + dx, y, kz + dz, y >= 99 ? elvenBrass(kx, y, kz) : creamBrick(kx, y, kz), y >= 99 ? 'brass' : 'tile');
      }
    }
  }
  // Radiant internal amber firebed floor + glowing core inside beehive dome
  g.ellipsoid(kx, floorY + 5, kz, 12, 3.0, 12, kilnGlow, 'emissive_rune');
  g.ellipsoid(kx, floorY + 12, kz, 10, 8.0, 10, kilnGlow, 'emissive_rune');
  // Dramatic arched glory-hole furnace mouth facing WEST (-X) & secondary small front (+Z) gather port!
  g.clearBox(kx - 20, floorY + 7, kz - 7, kx - 5, floorY + 25, kz + 7);
  g.box(kx - 19, floorY + 7, kz - 8, kx - 14, floorY + 26, kz - 7, plasterWall, 'plaster');
  g.box(kx - 19, floorY + 7, kz + 7, kx - 14, floorY + 26, kz + 8, plasterWall, 'plaster');
  g.box(kx - 19, floorY + 25, kz - 8, kx - 14, floorY + 27, kz + 8, elvenBrass, 'brass');
  g.box(kx - 13, floorY + 8, kz - 6, kx - 8, floorY + 23, kz + 6, kilnGlow, 'emissive_rune');
  // Front-facing (+Z) glowing glory-hole gather port visible through open pavilion front!
  g.clearBox(kx - 6, floorY + 9, kz + 7, kx + 6, floorY + 24, kz + 20);
  g.box(kx - 7, floorY + 23, kz + 13, kx + 7, floorY + 26, kz + 19, elvenBrass, 'brass');
  g.box(kx - 5, floorY + 10, kz + 10, kx + 5, floorY + 22, kz + 14, kilnGlow, 'emissive_rune');
  // Iron blowpipe stand with angled brass blowpipes & glowing amber gathers
  g.box(kx - 26, floorY, kz + 4, kx - 23, floorY + 14, kz + 14, darkIron, 'iron');
  drawLine6(g, kx - 25, floorY + 14, kz + 7, kx - 12, floorY + 16, kz + 2, darkIron, 'iron', 0.65);
  g.ellipsoid(kx - 12, floorY + 16, kz + 2, 2.2, 2.0, 2.2, kilnGlow, 'emissive_rune');
  // Steel glass-rolling marver bench facing entry arch
  g.box(34, floorY, 44, 52, floorY + 11, 56, paleBirch, 'timber');
  g.box(33, floorY + 12, 43, 53, floorY + 13, 57, darkIron, 'iron');
  drawGlazedVessel(g, 42, floorY + 14, 50, 7, 2.5, 0x2068c9, 'amphora');

  // 4. Sweeping Concave Curving Mossy-Slate Roof with Up-Swept Leaf-Tip Eaves & Spire Finial (y = 107!)
  const rX0 = hX0 - 8;
  const rX1 = hX1 + 18; // sweeping extension sheltering +X vessel colonnade!
  const rZ0 = hZ0 - 10;
  const rZ1 = hZ1 + 10;
  const halfZ = cz - rZ0;
  const rCenter = Math.floor((rX0 + rX1) * 0.5);
  for (let z = rZ0; z <= rZ1; z += 1) {
    const t = Math.abs(z - cz) / halfZ; // 0 at ridge, 1 at eave
    // Graceful concave elven pagodic sweep: steeper near ridge, gently flaring at eaves!
    const roofY = Math.round(eaveY - 4 + Math.pow(1 - t, 1.45) * (ridgeY - eaveY + 4));
    for (let x = rX0; x <= rX1; x += 1) {
      // Gentle upward curl toward corner eaves
      const endCurl = Math.pow(Math.abs(x - rCenter) / ((rX1 - rX0) * 0.5), 2.2) * t * 5;
      const fy = Math.round(roofY + endCurl);
      // Leave clean circular cutout for beehive kiln flue stack
      if (Math.hypot(x - kx, z - kz) <= 5.4) continue;
      g.box(x, fy - 2, z, x, fy + 1, z, mossySlateRoof, 'tile');
      if (x === rX0 || x === rX1 || z === rZ0 || z === rZ1) {
        g.set(x, fy - 2, z, paleBirchZY(x, fy - 2, z), 'timber');
      }
    }
    // Carved gable rafters filling triangular open attic ends softly
    if (z >= hZ0 && z <= hZ1 && t < 0.85) {
      g.box(hX0 + 1, eaveY, z, hX0 + 2, roofY - 1, z, paleBirchZY, 'timber');
      g.box(hX1 - 2, eaveY, z, hX1 - 1, roofY - 1, z, paleBirchZY, 'timber');
    }
  }
  // Exposed eave fascia beam over +X colonnade with angled leaf brackets
  g.box(hX1, eaveY - 2, hZ0 + 10, 123, eaveY + 1, hZ1, paleBirch, 'timber');
  for (const pz of [hZ0 + 12, cz, hZ1 - 2]) {
    drawLine6(g, 114, eaveY - 8, pz, 122, eaveY - 2, pz, elvenBrass, 'brass', 0.85);
  }
  // Ornate mossy ridge spine + central glass skylight lantern dormer + brass finial reaching exact y = 107!
  g.box(rX0, ridgeY + 1, cz - 2, rX1, ridgeY + 3, cz + 2, elvenBrass, 'brass');
  g.box(46, ridgeY - 2, cz - 7, 68, ridgeY + 4, cz + 7, paleBirch, 'timber');
  g.box(48, ridgeY, cz - 6, 66, ridgeY + 3, cz + 6, studioGlass, 'glass');
  g.box(44, ridgeY + 4, cz - 8, 70, ridgeY + 6, cz + 8, mossySlateRoof, 'tile');
  // Delicate brass finial spires on gable ridge peaks (reaching exact y = 107 = 5.40m!)
  g.box(56, ridgeY + 6, cz - 1, 58, 107, cz + 1, elvenBrass, 'brass');
  g.box(55, 104, cz - 2, 59, 105, cz + 2, elvenBrass, 'brass');
  g.box(rX0 + 1, ridgeY + 3, cz - 1, rX0 + 3, ridgeY + 9, cz + 1, elvenBrass, 'brass');
  g.box(rX1 - 3, ridgeY + 3, cz - 1, rX1 - 1, ridgeY + 9, cz + 1, elvenBrass, 'brass');

  // 5. Sheltered Glazed Vessel Display Racks (+Z porch clear of kiln glory-hole sightline & +X colonnade)
  drawDisplayRack(g, 8, 92, 34, 99, 2, paleBirch, elvenBrass);
  drawDisplayRack(g, 99, 92, 121, 99, 2, paleBirch, elvenBrass);
  drawDisplayRack(g, 113, 36, 120, 74, 2, paleBirchZY, elvenBrass);
  // Extra large floor amphorae flanking entry steps & outer east rack (keeps kiln view wide open!)
  drawGlazedVessel(g, 28, 3, 104, 15, 4.4, 0x2068c9, 'amphora');
  drawGlazedVessel(g, 97, 3, 105, 13, 4.0, 0x1ca36c, 'flask');
  drawGlazedVessel(g, 106, 3, 106, 11, 3.8, 0xe69f24, 'bowl');

  // 6. Rear Yard (-Z): DRY Sand-Cooling Trough, Quartz Sand Bin, Birch Firewood & Forest Moss
  // DRY carved stone cooling trough (`fluidContainers` dryShell: true, zero static water!)
  g.box(24, 2, 6, 46, 12, 17, alabasterXY, 'ashlar');
  g.clearBox(27, 5, 9, 43, 12, 14);
  g.box(23, 12, 5, 47, 13, 18, alabasterXY, 'ashlar');
  g.clearBox(27, 12, 9, 43, 13, 14);
  // Timber quartz-sand storage bin filled with cream glassmaker silica
  g.box(68, 2, 6, 86, 11, 16, paleBirch, 'timber');
  g.box(70, 5, 8, 84, 10, 14, plasterWall, 'plaster');
  // Split birch firewood stack
  g.box(92, 2, 7, 112, 4, 16, paleBirch, 'timber');
  for (let ry = 5; ry <= 13; ry += 3) {
    for (let rx = 94; rx <= 110; rx += 4) {
      g.box(rx, ry, 8, rx + 2, ry + 2, 15, cutBirch, 'endgrain');
    }
  }
  // Lush moss & fern clumps softening stone corners & curved roof edges
  const mossPts = [
    [12, 6, 22, 4.5], [10, 8, 92, 3.8], [116, 6, 20, 4.2], [118, 6, 86, 3.8],
    [18, 56, 16, 4.0], [50, 56, 94, 3.6], [96, 56, 15, 4.0], [122, 56, 54, 3.6],
    [20, 5, 10, 3.5], [112, 5, 10, 3.5],
  ];
  for (const [mx, my, mz, mr] of mossPts) {
    g.ellipsoid(mx, my, mz, mr, mr * 0.72, mr, mossFn, 'foliage');
  }

  return g;
}

export function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_front_display_porch`,
      minX: -2.8,
      maxX: 2.8,
      minZ: 1.5,
      maxZ: 2.7,
      topY: 0.15,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'stone',
    }),
    Object.freeze({
      id: `span_${entryId}_studio_floor`,
      minX: -2.3,
      maxX: 0.3,
      minZ: -1.6,
      maxZ: 1.4,
      topY: 0.35,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_east_vessel_colonnade`,
      minX: 2.2,
      maxX: 3.0,
      minZ: -1.6,
      maxZ: 1.6,
      topY: 0.15,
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
    heightGroundShade: 0.1,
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
  name: '银林琉璃吹制窑亭',
  nameEn: 'Silverwoods Glassblower Kiln Pavilion',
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
