/**
 * @file src/content/packs/buildings_rural/regional_mills_and_workshops/wrk_copperanvil_ore_stamp_foundry.js
 * Copperanvil Dwarven Ore-Stamp Foundry (`terracotta_canyon`, `commonwealth_copperanvil`).
 *
 * Sculpted at VS = 0.05m (20 voxels per meter, 6.60m x 5.80m tall x 5.40m deep):
 * - Battered dark-basalt foundry hall fortified with stepped buttresses & riveted bronze bands
 * - Twin towering charcoal smelter flue stacks with vented glowing slits (`emissive_rune`)
 * - Monumental recessed glowing hearth arch framed in riveted bronze behind forged grate bars
 * - Honest unobstructed 1.10m x 2.00m trapezoidal dwarven portal revealing lit forge floor
 * - Heavy iron ore-cart rail spur on charred oak sleepers over terracotta gravel with ore cart
 * - Projecting stone anvil porch with horned anvil, stacked gleaming copper ingots (`brass`) &
 *   DRY stone quench trough (`fluidContainers` dryShell: true, zero static water/oil)
 * - Detailed rear elevation with ore-crushing chute, coal bunker, bellows pipes & service hatch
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

export const entryId = 'wrk_copperanvil_ore_stamp_foundry';
export const VOXEL_SIZE_METERS = 0.05;
export const BIOME_ID = 'terracotta_canyon';
export const CANONICAL_SUB_BIOME_ID = 'amber_canyon_badlands';
export const POLITY_ID = 'commonwealth_copperanvil';

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'tile',
  'timber',
  'endgrain',
  'brass',
  'iron',
  'forged_metal',
  'glass',
  'emissive_rune',
  'sand',
]);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'trough_copperanvil_dry_quench',
    kind: 'open_basin',
    fluidType: 'water',
    centerMeters: Object.freeze({ x: -0.9, y: 0.45, z: 2.25 }),
    rimY: 0.7,
    capacityLiters: 140,
    closedShell: true,
    dryShell: true,
    forbidStaticWater: true,
    initialMass: 0,
  }),
]);

function hash2(x, z, seed = 41) {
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

function drawSmelterStack(g, sx0, sz0, sx1, sz1, topY, basaltXY, bronzeFn, ironFn, firebrickFn, glowFn) {
  const cx = Math.floor((sx0 + sx1) * 0.5);
  const cz = Math.floor((sz0 + sz1) * 0.5);
  for (let y = 0; y <= topY - 8; y += 1) {
    const taper = y < 56 ? 0 : y < 84 ? 1 : 2;
    const x0 = sx0 + taper;
    const x1 = sx1 - taper;
    const z0 = sz0 + taper;
    const z1 = sz1 - taper;
    g.box(x0, y, z0, x1, y, z1, basaltXY, 'stone');
    g.clearBox(x0 + 3, y, z0 + 3, x1 - 3, y, z1 - 3);
    // Riveted bronze reinforcement bands
    if (y === 46 || y === 68 || y === 88 || y === 102) {
      g.box(x0 - 1, y, z0 - 1, x1 + 1, y + 2, z1 + 1, bronzeFn, 'brass');
      g.clearBox(x0 + 2, y, z0 + 2, x1 - 2, y + 2, z1 - 2);
      // Corner rivets
      for (const rx of [x0 - 1, x1 + 1]) {
        for (const rz of [z0 - 1, z1 + 1]) {
          g.set(rx, y + 1, rz, ironFn(rx, y + 1, rz), 'iron');
        }
      }
    }
  }
  // Glowing charcoal flue slits on all 4 cardinal faces near stack crown
  g.box(cx - 2, 92, sz0 + 2, cx + 2, 102, sz1 - 2, firebrickFn, 'tile');
  g.box(cx - 1, 93, sz0 + 2, cx + 1, 101, sz1 - 2, glowFn, 'emissive_rune');
  g.box(sx0 + 2, 93, cz - 1, sx1 - 2, 101, cz + 1, glowFn, 'emissive_rune');
  // Stepped iron & bronze crown collar + spark arrestor bars reaching exact topY
  g.box(sx0 + 1, topY - 8, sz0 + 1, sx1 - 1, topY - 6, sz1 - 1, bronzeFn, 'brass');
  g.clearBox(sx0 + 4, topY - 8, sz0 + 4, sx1 - 4, topY - 6, sz1 - 4);
  g.box(sx0 + 2, topY - 6, sz0 + 2, sx1 - 2, topY - 5, sz1 - 2, ironFn, 'iron');
  g.clearBox(sx0 + 4, topY - 6, sz0 + 4, sx1 - 4, topY - 5, sz1 - 4);
  // Inner ember bed glow visible from top-down 3/4 view!
  g.box(sx0 + 4, topY - 8, sz0 + 4, sx1 - 4, topY - 6, sz1 - 4, glowFn, 'emissive_rune');
  // Forged iron spark arrestor cage
  for (const [ox, oz] of [[sx0 + 3, sz0 + 3], [sx1 - 3, sz0 + 3], [sx0 + 3, sz1 - 3], [sx1 - 3, sz1 - 3]]) {
    g.box(ox, topY - 5, oz, ox + 1, topY, oz + 1, ironFn, 'iron');
  }
  g.box(sx0 + 3, topY - 1, sz0 + 3, sx1 - 3, topY, sz1 - 3, ironFn, 'iron');
  g.clearBox(sx0 + 5, topY - 1, sz0 + 5, sx1 - 5, topY, sz1 - 5);
}

function drawIngotStack(g, ix, baseY, iz, copperFn, palletFn) {
  // Heavy timber pallet
  g.box(ix - 7, baseY, iz - 5, ix + 7, baseY + 1, iz + 5, palletFn, 'timber');
  // Pyramid rows of gleaming trapezoidal copper ingots (`brass`)
  const layers = [
    { dy: 2, h: 2, xs: [-5, 0, 5], zs: [-2, 2] },
    { dy: 5, h: 2, xs: [-3, 2], zs: [-2, 2] },
    { dy: 8, h: 2, xs: [0], zs: [0] },
  ];
  for (const layer of layers) {
    for (const dx of layer.xs) {
      for (const dz of layer.zs) {
        g.box(ix + dx - 1, baseY + layer.dy, iz + dz - 1, ix + dx + 2, baseY + layer.dy + layer.h, iz + dz + 1, copperFn, 'brass');
      }
    }
  }
}

function drawForgeBrazierLantern(g, lx, yHook, lz, bronzeFn, ironFn, glowFn) {
  drawLine6(g, lx, yHook, lz, lx, yHook - 3, lz, ironFn, 'iron', 0.55);
  const capY = yHook - 4;
  const botY = capY - 7;
  g.box(lx - 3, capY, lz - 3, lx + 3, capY + 1, lz + 3, bronzeFn, 'brass');
  g.box(lx - 2, botY + 1, lz - 2, lx + 2, capY - 1, lz + 2, glowFn, 'emissive_rune');
  for (const [ox, oz] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) {
    g.box(lx + ox, botY, lz + oz, lx + ox, capY, lz + oz, ironFn, 'iron');
  }
  g.box(lx - 3, botY, lz - 3, lx + 3, botY, lz + 3, bronzeFn, 'brass');
  g.box(lx - 1, botY - 1, lz - 1, lx + 1, botY - 1, lz + 1, ironFn, 'iron');
}

function buildGrid() {
  // Exact occupied target bounds: X = 4..135 (132 = 6.60m), Y = 0..115 (116 = 5.80m), Z = 4..111 (108 = 5.40m)
  const g = new VoxelCraftGrid(140, 120, 116, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  // Orthogonal cause-driven dwarven canyon painters
  const basaltXZ = paint('ashlar', 0x3b3e44, { plane: 'xz', blockW: 9, blockD: 9, mortar: true, variance: 0.08 });
  const basaltXY = paint('ashlar', 0x42464d, { plane: 'xy', courseH: 5, blockW: 10, mortar: true, variance: 0.08 });
  const basaltZY = paint('ashlar', 0x3a3d43, { plane: 'zy', courseH: 5, blockW: 10, mortar: true, variance: 0.08 });
  const trimAshlar = paint('ashlar', 0x5c6068, { plane: 'xy', courseH: 4, blockW: 8, mortar: true, variance: 0.06 });
  const firebrick = paint('tile', 0x7e3727, { plane: 'xy', courseH: 3, blockW: 6, mortar: true, variance: 0.07 });
  const roofSlate = (x, y, z) => {
    const row = Math.floor(y / 2);
    const col = Math.floor((x + (row & 1) * 4) / 7);
    const tone = lerpColorHex(0x2a2f36, 0x3e444e, hash2(col, row, 73));
    return y % 2 === 0 ? shadeColorHex(tone, 0.82) : tone;
  };
  const charOak = paint('timber', 0x473225, { plane: 'xy', plankW: 3, plankLen: 18, variance: 0.07 });
  const charOakZY = paint('timber', 0x3f2c20, { plane: 'zy', plankW: 3, plankLen: 18, variance: 0.07 });
  const endgrainWood = paint('endgrain', 0x7d583a, { variance: 0.07 });
  const rivetedBronze = paint('metal', 0xb67b3e, { variance: 0.07 });
  const copperIngot = paint('metal', 0xd67c46, { variance: 0.06 });
  const rawIron = paint('metal', 0x343a42, { variance: 0.06 });
  const forgedSteel = paint('metal', 0x22262c, { variance: 0.05 });
  const slitGlass = (x, y, z) => ((x + y) & 1) === 0 ? 0xf6c27a : 0xd9873e;
  const emberGlow = (x, y, z) => {
    const wave = Math.sin(x * 0.45 + y * 0.5 + z * 0.35);
    return wave > 0.35 ? 0xffe48c : wave > -0.2 ? 0xff922b : 0xd9480f;
  };
  const canyonGravel = (x, y, z) => lerpColorHex(0x9a5638, 0xbd734e, hash2(x >> 1, z >> 1, 97));
  const slagHeap = (x, y, z) => lerpColorHex(0x252427, 0x483834, hash2(x, z, 113));

  const hX0 = 14;
  const hX1 = 94;
  const hZ0 = 18;
  const hZ1 = 78;
  const cz = 48;
  const floorY = 6;
  const eaveY = 64;
  const ridgeY = 92;

  // 1. Grounded canyon rock foundation & terracotta gravel rail yard (X: 4..135, Z: 4..111)
  for (let z = 4; z <= 111; z += 1) {
    for (let x = 4; x <= 135; x += 1) {
      const inHall = x >= hX0 - 6 && x <= hX1 + 6 && z >= hZ0 - 6 && z <= hZ1 + 6;
      const inPorch = x >= 10 && x <= 96 && z >= hZ1 && z <= 111;
      const inRailYard = x >= 94 && x <= 135 && z >= 4 && z <= 111;
      const inWestPad = x >= 4 && x <= hX0 && z >= 12 && z <= 96;
      const inRearPad = x >= 8 && x <= 104 && z >= 4 && z <= hZ0;
      if (!inHall && !inPorch && !inRailYard && !inWestPad && !inRearPad) continue;

      const topH = inHall ? floorY - 1 : inPorch ? 3 : 2;
      for (let y = 0; y <= topH; y += 1) {
        if (inRailYard && !inHall && y === topH) {
          g.set(x, y, z, canyonGravel(x, y, z), 'sand');
        } else if (y === topH) {
          g.set(x, y, z, basaltXZ(x, y, z), inHall || inPorch ? 'ashlar' : 'stone');
        } else {
          g.set(x, y, z, basaltXY(x, y, z), 'stone');
        }
      }
    }
  }
  // Exact boundary anchor stones so X=4..135, Z=4..111 never shrink
  g.box(4, 0, 4, 14, 3, 14, basaltXY, 'stone');
  g.box(125, 0, 4, 135, 3, 14, basaltXY, 'stone');
  g.box(4, 0, 101, 14, 3, 111, basaltXY, 'stone');
  g.box(125, 0, 101, 135, 3, 111, basaltXY, 'stone');

  // 2. Battered Dwarven Basalt Foundry Hall (y = 6..64) with corner buttresses
  g.box(hX0, floorY, hZ0, hX1, eaveY, hZ1, basaltXY, 'stone');
  g.clearBox(hX0 + 5, floorY, hZ0 + 5, hX1 - 5, eaveY, hZ1 - 5);
  for (let y = floorY; y <= eaveY; y += 1) {
    for (let z = hZ0; z <= hZ1; z += 1) {
      g.set(hX0, y, z, basaltZY(hX0, y, z), 'stone');
      g.set(hX1, y, z, basaltZY(hX1, y, z), 'stone');
    }
  }
  // Interior dressed floor + glowing rear forge pit
  g.box(hX0 + 5, floorY, hZ0 + 5, hX1 - 5, floorY + 1, hZ1 - 5, basaltXZ, 'ashlar');
  g.box(58, floorY + 2, hZ0 + 5, 76, floorY + 12, hZ0 + 13, firebrick, 'tile');
  g.box(61, floorY + 3, hZ0 + 11, 73, floorY + 8, hZ0 + 14, emberGlow, 'emissive_rune');

  // Heavy battered corner & mid-wall stepped stone buttresses
  const buttressPts = [
    [hX0 - 4, hZ0 - 4, hX0 + 6, hZ0 + 6],
    [hX1 - 6, hZ0 - 4, hX1 + 4, hZ0 + 6],
    [hX0 - 4, hZ1 - 6, hX0 + 6, hZ1 + 4],
    [hX1 - 6, hZ1 - 6, hX1 + 4, hZ1 + 4],
    [48, hZ1 - 1, 55, hZ1 + 4],
    [48, hZ0 - 4, 55, hZ0 + 1],
  ];
  for (const [bx0, bz0, bx1, bz1] of buttressPts) {
    g.box(bx0, 0, bz0, bx1, 24, bz1, trimAshlar, 'ashlar');
    g.box(bx0 + 1, 25, bz0 + 1, bx1 - 1, 46, bz1 - 1, trimAshlar, 'ashlar');
    g.box(bx0 + 2, 47, bz0 + 2, bx1 - 2, eaveY + 1, bz1 - 2, trimAshlar, 'ashlar');
  }
  // Horizontal riveted bronze band courses & dwarven key-fret cornice wrapping hall
  for (const by of [28, 56]) {
    g.box(hX0 - 1, by, hZ0 - 1, hX1 + 1, by + 2, hZ1 + 1, rivetedBronze, 'brass');
    g.clearBox(hX0 + 4, by, hZ0 + 4, hX1 - 4, by + 2, hZ1 - 4);
    for (let rx = hX0 + 4; rx <= hX1 - 4; rx += 6) {
      g.set(rx, by + 1, hZ1 + 2, rawIron(rx, by + 1, hZ1 + 2), 'iron');
      g.set(rx, by + 1, hZ0 - 2, rawIron(rx, by + 1, hZ0 - 2), 'iron');
    }
  }
  // Geometric dwarven corbel cornice at eave line
  for (let x = hX0 - 2; x <= hX1 + 2; x += 6) {
    g.box(x, eaveY - 4, hZ1 + 1, x + 2, eaveY, hZ1 + 3, trimAshlar, 'ashlar');
    g.box(x, eaveY - 4, hZ0 - 3, x + 2, eaveY, hZ0 - 1, trimAshlar, 'ashlar');
  }

  // 3. Monumental Recessed Glowing Hearth Arch (+Z front left: x = 22..44, y = 6..38)
  const fx0 = 22;
  const fx1 = 44;
  g.clearBox(fx0, floorY, hZ1 - 10, fx1, 36, hZ1 + 3);
  // Firebrick hearth chamber & blazing ember bed seated cleanly on solid stone floor
  g.box(fx0 - 2, floorY, hZ1 - 12, fx1 + 2, floorY + 2, hZ1 + 1, firebrick, 'tile');
  g.box(fx0 - 2, floorY, hZ1 - 12, fx0 - 1, 38, hZ1 - 1, firebrick, 'tile');
  g.box(fx1 + 1, floorY, hZ1 - 12, fx1 + 2, 38, hZ1 - 1, firebrick, 'tile');
  g.box(fx0 - 2, floorY, hZ1 - 12, fx1 + 2, 38, hZ1 - 10, firebrick, 'tile');
  g.box(fx0, floorY + 3, hZ1 - 9, fx1, floorY + 12, hZ1 - 2, emberGlow, 'emissive_rune');
  g.box(fx0 + 2, floorY + 13, hZ1 - 9, fx1 - 2, floorY + 24, hZ1 - 5, emberGlow, 'emissive_rune');
  // Stepped bronze & ashlar arch surround + heavy vertical forged-iron hearth grate bars
  g.box(fx0 - 3, floorY, hZ1 - 1, fx0 - 1, 34, hZ1 + 3, rivetedBronze, 'brass');
  g.box(fx1 + 1, floorY, hZ1 - 1, fx1 + 3, 34, hZ1 + 3, rivetedBronze, 'brass');
  g.box(fx0 - 4, 34, hZ1 - 1, fx1 + 4, 38, hZ1 + 4, rivetedBronze, 'brass');
  g.box(fx0 - 2, 39, hZ1 - 1, fx1 + 2, 42, hZ1 + 3, trimAshlar, 'ashlar');
  // Forged grate bars letting glowing furnace core shine clearly between bars
  for (let gx = fx0 + 2; gx <= fx1 - 2; gx += 4) {
    g.box(gx, floorY + 2, hZ1 + 1, gx + 1, 34, hZ1 + 2, forgedSteel, 'forged_metal');
  }
  g.box(fx0, floorY + 16, hZ1 + 1, fx1, floorY + 17, hZ1 + 2, forgedSteel, 'forged_metal');
  // Projecting iron exhaust hood over hearth arch
  g.box(fx0 - 5, 42, hZ1 + 1, fx1 + 5, 45, hZ1 + 9, rawIron, 'iron');
  g.box(fx0 - 3, 46, hZ1 + 1, fx1 + 3, 48, hZ1 + 6, rivetedBronze, 'brass');

  // 4. Honest Unobstructed Dwarven Entry Portal (+Z right: x = 60..81 => 22 vox = 1.10m wide, y = 6..45 => 2.00m tall!)
  const dX0 = 60;
  const dX1 = 81;
  const dTop = 45;
  g.clearBox(dX0, floorY, hZ1 - 6, dX1, dTop, hZ1 + 4);
  g.box(dX0 - 3, floorY, hZ1 - 1, dX0 - 1, dTop + 2, hZ1 + 3, rivetedBronze, 'brass');
  g.box(dX1 + 1, floorY, hZ1 - 1, dX1 + 3, dTop + 2, hZ1 + 3, rivetedBronze, 'brass');
  g.box(dX0 - 5, dTop + 1, hZ1 - 2, dX1 + 5, dTop + 5, hZ1 + 3, rivetedBronze, 'brass');
  g.box(dX0 - 3, dTop + 6, hZ1 - 1, dX1 + 3, dTop + 8, hZ1 + 2, trimAshlar, 'ashlar');
  // Beveled top corners maintaining full >= 0.95m central clearance
  g.box(dX0, dTop - 2, hZ1 - 1, dX0 + 1, dTop, hZ1 + 2, rivetedBronze, 'brass');
  g.box(dX1 - 1, dTop - 2, hZ1 - 1, dX1, dTop, hZ1 + 2, rivetedBronze, 'brass');
  // Stepped basalt threshold
  g.box(dX0 - 4, 3, hZ1 + 1, dX1 + 4, 5, hZ1 + 6, trimAshlar, 'ashlar');
  // Forge bronze lantern beside portal
  g.box(dX0 - 6, 40, hZ1, dX0 - 4, 42, hZ1 + 7, rawIron, 'iron');
  drawForgeBrazierLantern(g, dX0 - 5, 40, hZ1 + 6, rivetedBronze, rawIron, emberGlow);

  // Armored slit windows on west (-X) and east (+X) foundry walls
  for (const wz of [34, 62]) {
    g.clearBox(hX0 - 1, 34, wz - 3, hX0 + 4, 50, wz + 3);
    g.box(hX0 - 2, 32, wz - 5, hX0 + 1, 52, wz + 5, rivetedBronze, 'brass');
    g.clearBox(hX0 - 2, 34, wz - 3, hX0 + 1, 50, wz + 3);
    g.box(hX0 + 2, 33, wz - 3, hX0 + 2, 50, wz + 3, emberGlow, 'emissive_rune');
    g.box(hX0, 34, wz - 3, hX0, 50, wz + 3, slitGlass, 'glass');
    g.box(hX0 - 1, 34, wz, hX0 - 1, 50, wz, forgedSteel, 'forged_metal');
  }
  g.clearBox(hX1 - 4, 34, cz - 4, hX1 + 1, 50, cz + 4);
  g.box(hX1 - 1, 32, cz - 6, hX1 + 2, 52, cz + 6, rivetedBronze, 'brass');
  g.clearBox(hX1 - 1, 34, cz - 4, hX1 + 2, 50, cz + 4);
  g.box(hX1 - 2, 33, cz - 4, hX1 - 2, 50, cz + 4, emberGlow, 'emissive_rune');
  g.box(hX1, 34, cz - 4, hX1, 50, cz + 4, slitGlass, 'glass');

  // 5. Heavy Stepped Pitched Foundry Roof + Raised Clerestory Vent Monitor
  const rX0 = hX0 - 4;
  const rX1 = hX1 + 4;
  const rZ0 = hZ0 - 5;
  const rZ1 = hZ1 + 5;
  const halfSpan = cz - rZ0;
  for (let z = rZ0; z <= rZ1; z += 1) {
    const dist = Math.abs(z - cz);
    const ry = Math.round(ridgeY - (dist / halfSpan) * (ridgeY - eaveY + 3));
    g.box(rX0, ry - 2, z, rX1, ry + 1, z, roofSlate, 'tile');
    // Bronze fascia rib bands running up slope every 16 vox
    for (let bx = hX0 + 4; bx <= hX1 - 4; bx += 16) {
      g.box(bx, ry + 1, z, bx + 1, ry + 2, z, rivetedBronze, 'brass');
    }
    if (z >= hZ0 && z <= hZ1) {
      for (let y = eaveY + 1; y < ry - 1; y += 1) {
        g.set(hX0, y, z, basaltZY(hX0, y, z), 'stone');
        g.set(hX0 + 1, y, z, basaltZY(hX0 + 1, y, z), 'stone');
        g.set(hX1, y, z, basaltZY(hX1, y, z), 'stone');
        g.set(hX1 - 1, y, z, basaltZY(hX1 - 1, y, z), 'stone');
      }
    }
  }
  // Raised iron-louvered ridge clerestory monitor emitting warm forge glow
  g.box(36, ridgeY - 3, cz - 7, 72, ridgeY + 6, cz + 7, rawIron, 'iron');
  g.box(38, ridgeY - 1, cz - 5, 70, ridgeY + 4, cz + 5, emberGlow, 'emissive_rune');
  for (let lx = 40; lx <= 68; lx += 4) {
    g.box(lx, ridgeY - 1, cz - 7, lx + 1, ridgeY + 5, cz - 6, forgedSteel, 'forged_metal');
    g.box(lx, ridgeY - 1, cz + 6, lx + 1, ridgeY + 5, cz + 7, forgedSteel, 'forged_metal');
  }
  g.box(34, ridgeY + 6, cz - 9, 74, ridgeY + 9, cz + 9, rivetedBronze, 'brass');
  g.box(36, ridgeY + 9, cz - 6, 72, ridgeY + 11, cz + 6, roofSlate, 'tile');

  // 6. Twin Towering Glowing Charcoal Smelter Flue Stacks (reaching exact y = 115 = 5.80m!)
  drawSmelterStack(g, 18, 12, 34, 28, 115, basaltXY, rivetedBronze, rawIron, firebrick, emberGlow);
  drawSmelterStack(g, 74, 12, 90, 28, 115, basaltXY, rivetedBronze, rawIron, firebrick, emberGlow);

  // 7. Projecting Stone Anvil Porch, Stacked Copper Ingots & DRY Quench Trough (+Z front)
  // Heavy stone corner pillars + open bronze-trimmed canopy over workshop porch
  g.box(56, 3, 102, 62, 48, 108, trimAshlar, 'ashlar');
  g.box(88, 3, 102, 94, 48, 108, trimAshlar, 'ashlar');
  g.box(56, 46, hZ1, 94, 50, 109, charOak, 'timber');
  g.box(55, 50, hZ1, 95, 52, 110, roofSlate, 'tile');
  g.box(55, 48, 108, 95, 50, 110, rivetedBronze, 'brass');
  // Angled forged knee braces & stepped bronze guild crest on anvil porch front
  drawLine6(g, 62, 37, 105, 69, 46, 105, charOak, 'timber', 1.15);
  drawLine6(g, 88, 37, 105, 81, 46, 105, charOak, 'timber', 1.15);
  g.box(69, 50, 108, 81, 55, 110, rivetedBronze, 'brass');
  g.box(71, 52, 109, 79, 54, 110, rawIron, 'iron');
  g.box(74, 51, 109, 76, 55, 110, copperIngot, 'brass');
  // Dressed stone anvil plinth + classic horned forged-iron anvil
  const ax = 76;
  const az = 96;
  g.box(ax - 6, 3, az - 5, ax + 6, 13, az + 5, trimAshlar, 'ashlar');
  g.box(ax - 4, 14, az - 3, ax + 4, 16, az + 3, forgedSteel, 'forged_metal');
  g.box(ax - 3, 17, az - 2, ax + 3, 21, az + 2, forgedSteel, 'forged_metal');
  g.box(ax - 7, 22, az - 3, ax + 5, 26, az + 3, rawIron, 'iron'); // broad face & heel
  drawLine6(g, ax + 5, 24, az, ax + 11, 24, az, rawIron, 'iron', 1.45); // tapered horn
  // Hammer resting on anvil & tool rack on pillar
  g.box(ax - 3, 27, az - 1, ax + 2, 28, az, endgrainWood, 'endgrain');
  g.box(ax + 1, 27, az - 2, ax + 3, 29, az + 1, forgedSteel, 'forged_metal');
  // Glowing forging tong stand beside anvil
  g.box(ax - 12, 3, az - 3, ax - 9, 20, az, forgedSteel, 'forged_metal');
  g.box(ax - 12, 20, az - 2, ax - 9, 22, az + 1, copperIngot, 'brass');

  // Stacked gleaming copper ingot pallets (`brass`) left of porch
  drawIngotStack(g, 24, 3, 98, copperIngot, charOak);
  drawIngotStack(g, 39, 3, 100, copperIngot, charOak);

  // DRY stone quench trough beside anvil porch (closed hollow stone shell, ZERO static water!)
  g.box(46, 3, 91, 58, 13, 103, trimAshlar, 'ashlar');
  g.clearBox(48, 6, 93, 56, 13, 101);
  g.box(45, 13, 90, 59, 14, 104, rivetedBronze, 'brass');
  g.clearBox(48, 13, 93, 56, 14, 101);

  // 8. Heavy Iron Ore-Cart Rail Spur & Filled Ore Cart (+X yard: x = 104..132, z = 6..108)
  const rRailL = 110;
  const rRailR = 124;
  // Charred oak sleepers embedded across terracotta gravel bed
  for (let z = 8; z <= 106; z += 6) {
    g.box(106, 2, z, 128, 4, z + 2, charOakZY, 'timber');
  }
  // Twin 2-vox heavy iron rails
  g.box(rRailL, 5, 6, rRailL + 1, 7, 108, rawIron, 'iron');
  g.box(rRailR, 5, 6, rRailR + 1, 7, 108, rawIron, 'iron');
  // Timber end bumper stop at +Z spur end
  g.box(107, 4, 105, 127, 13, 109, charOak, 'timber');
  g.box(109, 9, 104, 125, 11, 106, rivetedBronze, 'brass');
  // Detailed heavy iron-wheeled mine ore cart sitting on rails (z = 48..74)
  for (const wz of [53, 69]) {
    for (const wx of [rRailL + 1, rRailR]) {
      g.ellipsoid(wx, 10, wz, 1.4, 3.6, 3.6, forgedSteel, 'forged_metal');
      g.set(wx, 10, wz, rivetedBronze(wx, 10, wz), 'brass');
    }
    g.box(rRailL, 9, wz - 1, rRailR + 1, 11, wz + 1, rawIron, 'iron');
  }
  // Cart frame & flared riveted iron/oak ore hopper
  g.box(108, 12, 48, 127, 14, 74, charOak, 'timber');
  g.box(107, 15, 47, 128, 25, 75, rawIron, 'iron');
  g.clearBox(109, 17, 49, 126, 25, 73);
  g.box(106, 24, 46, 129, 26, 76, rivetedBronze, 'brass');
  g.clearBox(109, 24, 49, 126, 26, 73);
  // Rich canyon ore chunks & glinting copper veins piled inside cart!
  for (let z = 50; z <= 72; z += 4) {
    for (let x = 110; x <= 125; x += 4) {
      const h = 23 + Math.floor(hash2(x, z, 151) * 6);
      const isCopper = hash2(x, z, 163) > 0.58;
      g.ellipsoid(x, h, z, 3.2, 2.8, 3.2, isCopper ? copperIngot : canyonGravel, isCopper ? 'brass' : 'sand');
    }
  }
  // Rear ore loading hopper chute aligned above rail spur (z = 6..22)
  g.box(104, 2, 6, 107, 36, 22, charOakZY, 'timber');
  g.box(128, 2, 6, 131, 36, 22, charOakZY, 'timber');
  g.box(104, 28, 6, 131, 38, 22, basaltXY, 'stone');
  g.box(108, 22, 18, 127, 29, 26, rivetedBronze, 'brass');
  g.ellipsoid(117, 39, 13, 9, 4, 6, canyonGravel, 'sand');

  // 9. Rear Elevation Details (-Z): Coal Bunker, Blast Bellows Pipes & Service Hatch
  // Low stone coal/slag bunker between smelter stacks
  g.box(40, 2, 4, 68, 14, 17, basaltXY, 'stone');
  g.clearBox(43, 6, 6, 65, 14, 17);
  for (let x = 45; x <= 63; x += 4) {
    g.ellipsoid(x, 10 + Math.floor(hash2(x, 10, 173) * 4), 11, 4.2, 3.6, 4.0, slagHeap, 'stone');
  }
  // Iron blast air ducts coupling west stack & bellows to foundry hall
  drawLine6(g, 11, 22, 34, 15, 22, 34, rawIron, 'iron', 2.0);
  drawLine6(g, 11, 22, 34, 11, 44, 22, rawIron, 'iron', 1.8);
  drawLine6(g, 11, 44, 22, 22, 44, 22, rivetedBronze, 'brass', 2.0);
  // Rear forge service hatch & coal shovel
  g.box(44, floorY, hZ0 - 2, 60, 32, hZ0, rawIron, 'iron');
  g.box(46, floorY + 2, hZ0 - 2, 58, 30, hZ0 - 1, forgedSteel, 'forged_metal');
  g.box(47, 14, hZ0 - 3, 57, 15, hZ0 - 2, rivetedBronze, 'brass');
  // Thick endgrain hammering stump near west corner
  g.ellipsoid(10, 10, 84, 5.2, 7.5, 5.2, endgrainWood, 'endgrain');
  g.box(6, 2, 80, 14, 6, 88, basaltXY, 'stone');

  return g;
}

export function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_anvil_porch`,
      minX: -1.8,
      maxX: 1.5,
      minZ: 1.4,
      maxZ: 2.7,
      topY: 0.2,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_foundry_hall_floor`,
      minX: -2.4,
      maxX: 1.0,
      minZ: -1.6,
      maxZ: 1.1,
      topY: 0.4,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_ore_rail_yard`,
      minX: 1.5,
      maxX: 3.3,
      minZ: -2.6,
      maxZ: 2.6,
      topY: 0.15,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'sand',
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
  name: '铜砧矿石冲压铸造坊',
  nameEn: 'Copperanvil Ore-Stamp Foundry',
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
