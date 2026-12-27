/**
 * @file src/content/packs/buildings_rural/regional_mills_and_workshops/wrk_steppe_nomad_felt_and_dye_yurt.js
 * Steppe Nomad Felt & Dye Workshop Yurt (`steppe_windgrass_plateau`, `neutral_steppe_nomad_khanate`).
 *
 * Sculpted at VS = 0.05m (20 voxels per meter, 6.40m x 4.40m tall x 5.80m deep):
 * - Circular timber-lattice (`khana`) & thick embroidered cream felt yurt over stone ring
 * - Bold geometric stepped diamond/meander felt frieze bands in indigo, saffron & crimson
 * - Ribbed conical felt dome crowned with carved open timber compression wheel (`toono`) & brass finial
 * - Painted indigo/saffron/crimson doorway projecting at +Z with silk tassel valance,
 *   honest unobstructed 1.00m x 1.90m clear opening & twin hanging brass lanterns
 * - Flanking sunlit steppe sand yard with twin heavy timber drying A-frame racks draped with
 *   2-vox 6-connected colorful dyed wool skeins (indigo, saffron, crimson, teal, ivory)
 * - 4 thick-walled hollow DRY earthenware dye-vats with propped wooden stirring paddles
 *   (`fluidContainers` dryShell: true, zero static water/oil)
 * - Rolled felt bolts, wool basket & compact rear stone brazier hearth ring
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

export const entryId = 'wrk_steppe_nomad_felt_and_dye_yurt';
export const VOXEL_SIZE_METERS = 0.05;
export const BIOME_ID = 'steppe_windgrass_plateau';
export const CANONICAL_SUB_BIOME_ID = 'steppe_windgrass_plateau';
export const POLITY_ID = 'neutral_steppe_nomad_khanate';

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'timber',
  'endgrain',
  'fabric',
  'silk',
  'tile',
  'brass',
  'iron',
  'emissive_rune',
  'sand',
]);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'vat_steppe_dye_indigo',
    kind: 'open_basin',
    fluidType: 'water',
    centerMeters: Object.freeze({ x: 1.45, y: 0.45, z: 2.0 }),
    rimY: 0.85,
    capacityLiters: 95,
    closedShell: true,
    dryShell: true,
    forbidStaticWater: true,
    initialMass: 0,
  }),
  Object.freeze({
    id: 'vat_steppe_dye_crimson',
    kind: 'open_basin',
    fluidType: 'water',
    centerMeters: Object.freeze({ x: 2.15, y: 0.45, z: 2.1 }),
    rimY: 0.85,
    capacityLiters: 95,
    closedShell: true,
    dryShell: true,
    forbidStaticWater: true,
    initialMass: 0,
  }),
  Object.freeze({
    id: 'vat_steppe_dye_saffron',
    kind: 'open_basin',
    fluidType: 'water',
    centerMeters: Object.freeze({ x: -2.4, y: 0.45, z: 1.8 }),
    rimY: 0.85,
    capacityLiters: 95,
    closedShell: true,
    dryShell: true,
    forbidStaticWater: true,
    initialMass: 0,
  }),
]);

function hash2(x, z, seed = 89) {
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

function drawDryDyeVat(g, cx, baseY, cz, height, maxR, outerHex, stainHex, woodFn) {
  for (let dy = 0; dy <= height; dy += 1) {
    const t = dy / Math.max(1, height);
    let r = maxR * 0.72;
    if (t < 0.25) r = maxR * (0.68 + t * 1.15);
    else if (t < 0.80) r = maxR * (0.96 + Math.sin(((t - 0.25) / 0.55) * Math.PI) * 0.14);
    else r = maxR * (0.86 + (t - 0.80) * 1.05); // flared earthenware lip
    const rimOuter = r;
    const rimInner = dy <= 3 ? 0 : Math.max(1.2, r - 2.2);
    for (let dz = -Math.ceil(rimOuter); dz <= Math.ceil(rimOuter); dz += 1) {
      for (let dx = -Math.ceil(rimOuter); dx <= Math.ceil(rimOuter); dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d > rimOuter || (rimInner > 0 && d < rimInner)) continue;
        // Dry stained ceramic interior basin floor & walls (ZERO static fluids!)
        const isInnerStain = dy <= 5 || (d < rimInner + 0.7 && dy < height - 1);
        const base = isInnerStain ? stainHex : outerHex;
        const tone = shadeColorHex(base, 0.90 + 0.16 * (dy / height));
        g.set(cx + dx, baseY + dy, cz + dz, tone, 'tile');
      }
    }
  }
  // Propped wooden dye-stirring paddle resting inside dry vat against flared rim (LOD1-safe thickness)
  drawLine6(g, cx - 1, baseY + 4, cz, cx + 4, baseY + height + 8, cz + 2, woodFn, 'timber', 1.15);
  g.box(cx - 2, baseY + 4, cz - 1, cx, baseY + 9, cz + 1, shadeColorHex(stainHex, 1.05), 'timber');
}

function drawDryingRackWithSkeins(g, rx, rz0, rz1, baseY, rackH, woodFn, stoneFn, skeinColors) {
  // Twin heavy timber A-frame end supports grounded into stone collar blocks
  for (const pz of [rz0, rz1]) {
    g.box(rx - 9, baseY, pz - 2, rx - 5, baseY + 4, pz + 2, stoneFn, 'stone');
    g.box(rx + 5, baseY, pz - 2, rx + 9, baseY + 4, pz + 2, stoneFn, 'stone');
    drawLine6(g, rx - 7, baseY + 3, pz, rx, baseY + rackH, pz, woodFn, 'timber', 1.25);
    drawLine6(g, rx + 7, baseY + 3, pz, rx, baseY + rackH, pz, woodFn, 'timber', 1.25);
    g.box(rx - 5, baseY + 14, pz - 1, rx + 5, baseY + 16, pz + 1, woodFn, 'timber');
  }
  // Sturdy upper crossbar & lower stretcher rail spanning both A-frames
  g.box(rx - 1, baseY + rackH - 2, rz0 - 4, rx + 1, baseY + rackH + 1, rz1 + 4, woodFn, 'timber');
  g.box(rx - 1, baseY + 14, rz0, rx + 1, baseY + 16, rz1, woodFn, 'timber');

  // Thick 2-vox 6-connected colorful dyed wool skeins draped over crossbar!
  const span = rz1 - rz0 - 8;
  const count = skeinColors.length;
  for (let i = 0; i < count; i += 1) {
    const sc = skeinColors[i];
    const szCenter = Math.round(rz0 + 4 + ((i + 0.5) / count) * span);
    const dropLen = 20 + (i % 3) * 4;
    const width = 4; // 5 vox wide per dyed wool skein for crisp LOD1 read!
    for (let dz = -Math.floor(width / 2); dz <= Math.floor(width / 2); dz += 1) {
      const sz = szCenter + dz;
      const bandVar = ((i + dz) & 1) === 0 ? 1.0 : 0.90;
      const col = shadeColorHex(sc, bandVar);
      // Over-top thick wrap touching solid crossbar directly
      g.box(rx - 3, baseY + rackH - 1, sz, rx + 3, baseY + rackH + 2, sz, col, 'fabric');
      // Left & right hanging 2-vox-thick wool sheets gently tapering inward at rounded bottom
      for (let d = 1; d <= dropLen; d += 1) {
        const y = baseY + rackH - d;
        const flare = Math.sin((d / dropLen) * Math.PI) * 1.4;
        const lx = Math.round(rx - 2 - flare);
        const rxx = Math.round(rx + 2 + flare);
        g.box(lx, y, sz, lx + 1, y, sz, shadeColorHex(col, 0.94 + 0.08 * (1 - d / dropLen)), 'fabric');
        g.box(rxx - 1, y, sz, rxx, y, sz, shadeColorHex(col, 0.94 + 0.08 * (1 - d / dropLen)), 'fabric');
      }
      // Tied wool loop joining bottom ends cleanly (6-connected!)
      g.box(rx - 2, baseY + rackH - dropLen, sz, rx + 2, baseY + rackH - dropLen + 1, sz, col, 'fabric');
    }
  }
}

function drawSteppeLantern(g, lx, yHook, lz, brassFn, ironFn, glowFn) {
  drawLine6(g, lx, yHook, lz, lx, yHook - 3, lz, ironFn, 'iron', 0.45);
  const capY = yHook - 4;
  const botY = capY - 6;
  g.box(lx - 2, capY, lz - 2, lx + 2, capY + 1, lz + 2, brassFn, 'brass');
  g.box(lx - 2, botY + 1, lz - 2, lx + 2, capY - 1, lz + 2, glowFn, 'emissive_rune');
  for (const [ox, oz] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) {
    g.box(lx + ox, botY, lz + oz, lx + ox, capY, lz + oz, ironFn, 'iron');
  }
  g.box(lx - 2, botY, lz - 2, lx + 2, botY, lz + 2, brassFn, 'brass');
}

function buildGrid() {
  // Exact occupied target bounds: X = 4..131 (128 = 6.40m), Y = 0..87 (88 = 4.40m), Z = 4..119 (116 = 5.80m)
  const g = new VoxelCraftGrid(136, 92, 124, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  // Orthogonal nomad craft painters & vibrant natural dye palette
  const steppeSand = (x, y, z) => lerpColorHex(0xb99667, 0xd0ae7c, hash2(x >> 1, z >> 1, 29));
  const ringStone = paint('ashlar', 0x7a766d, { plane: 'xz', blockW: 7, blockD: 7, mortar: true, variance: 0.08 });
  const dressedAshlar = paint('ashlar', 0x999284, { plane: 'xy', courseH: 4, blockW: 8, mortar: true, variance: 0.06 });
  const birchPole = paint('timber', 0x9c6e42, { plane: 'xy', plankW: 3, plankLen: 16, variance: 0.07 });
  const latticeRed = paint('timber', 0x8f3a2a, { plane: 'xy', plankW: 2, plankLen: 14, variance: 0.05 });
  const cutEndgrain = paint('endgrain', 0xb88b5a, { variance: 0.06 });

  const INDIGO = 0x223b70;
  const SAFFRON = 0xd99e23;
  const CRIMSON = 0x9e2925;
  const TEAL = 0x247c7e;
  const CREAM_FELT = 0xe3d8c2;

  const feltWall = paint('plaster', CREAM_FELT, { plane: 'xy', variance: 0.05 });
  const roofFelt = (x, y, z) => lerpColorHex(0xd8ccb4, 0xe6dcc8, hash2(x >> 2, z >> 2, 71));
  const brassOrn = paint('metal', 0xd6aa47, { variance: 0.05 });
  const darkIron = paint('metal', 0x33383e, { variance: 0.06 });
  const hearthGlow = (x, y, z) => (Math.sin(x * 0.5 + z * 0.4) > 0.25 ? 0xffe490 : 0xff9f38);

  const cx = 48;
  const cz = 54;
  const rWall = 36; // 1.80m radius => 3.60m diameter yurt workshop!
  const floorY = 5;
  const wallTopY = 47;
  const domeTopY = 75;

  // 1. Grounded Steppe Sand Apron & Stone Foundation Ring (X: 4..131, Z: 4..119)
  for (let z = 4; z <= 119; z += 1) {
    for (let x = 4; x <= 131; x += 1) {
      const dist = Math.hypot(x - cx, z - cz);
      const inCircle = dist <= rWall + 5;
      const inDyeYard = x >= 80 && x <= 131 && z >= 8 && z <= 115;
      const inFrontPath = x >= 4 && x <= 122 && z >= 82 && z <= 119;
      const inWestPad = x >= 4 && x <= 48 && z >= 14 && z <= 115;
      const inRearPad = x >= 10 && x <= 122 && z >= 4 && z <= 28;
      if (!inCircle && !inDyeYard && !inFrontPath && !inWestPad && !inRearPad) continue;

      const topH = dist <= rWall + 2 ? floorY - 1 : 2;
      for (let y = 0; y <= topH; y += 1) {
        if (dist <= rWall + 2) {
          g.set(x, y, z, ringStone(x, y, z), y === topH ? 'ashlar' : 'stone');
        } else {
          g.set(x, y, z, y === topH ? steppeSand(x, y, z) : ringStone(x, y, z), y === topH ? 'sand' : 'stone');
        }
      }
    }
  }
  // Exact boundary anchor stones locking X:4..131, Z:4..119
  g.box(4, 0, 4, 14, 3, 14, ringStone, 'stone');
  g.box(121, 0, 4, 131, 3, 14, ringStone, 'stone');
  g.box(4, 0, 109, 14, 3, 119, ringStone, 'stone');
  g.box(121, 0, 109, 131, 3, 119, ringStone, 'stone');

  // 2. Interior Woven Steppe Carpet Floor & Central Glowing Hearth Brazier
  for (let dz = -rWall + 2; dz <= rWall - 2; dz += 1) {
    for (let dx = -rWall + 2; dx <= rWall - 2; dx += 1) {
      const d = Math.hypot(dx, dz);
      if (d > rWall - 2) continue;
      const pattern = (Math.floor(d / 6) % 2 === 0);
      const col = d < 13 ? CRIMSON : pattern ? INDIGO : SAFFRON;
      g.set(cx + dx, floorY - 1, cz + dz, shadeColorHex(col, 0.92), 'fabric');
    }
  }
  // Central low stone fire-brazier & warm ember core visible through open doorway & crown wheel
  g.ellipsoid(cx, floorY + 1, cz, 8.5, 2.2, 8.5, ringStone, 'stone');
  g.ellipsoid(cx, floorY + 3, cz, 5.2, 2.0, 5.2, hearthGlow, 'emissive_rune');
  g.box(cx - 2, floorY + 3, cz - 2, cx + 2, floorY + 4, cz + 2, darkIron, 'iron');

  // 3. Circular Timber-Lattice (`khana`) Lower Wall & Embroidered Felt Bands (y = 5..47)
  // Smooth polar ring fill guarantees watertight 6-connected walls & zero vertical striping!
  const wallOuter = rWall + 1.0;
  const wallInner = rWall - 2.4;
  for (let dz = -Math.ceil(wallOuter + 1.5); dz <= Math.ceil(wallOuter + 1.5); dz += 1) {
    for (let dx = -Math.ceil(wallOuter + 1.5); dx <= Math.ceil(wallOuter + 1.5); dx += 1) {
      const d = Math.hypot(dx, dz);
      if (d < wallInner || d > wallOuter + 0.9) continue;
      const x = cx + dx;
      const z = cz + dz;
      const a = Math.atan2(dz, dx);
      const deg = ((a * 180) / Math.PI + 360) % 360;
      const arcIdx = ((deg / 360) * 220);
      const u = Math.floor((deg / 360) * 48);
      const isLatticeReveal = (deg > 20 && deg < 46) || (deg > 134 && deg < 160);

      for (let y = floorY; y <= wallTopY; y += 1) {
        // Tension silk belt cords binding yurt exterior & khana lattice seamlessly (6-connected!)
        const isBeltY = y === 16 || y === 17 || y === 34 || y === 35;
        if (isBeltY && d >= rWall - 0.8 && d <= wallOuter + (isLatticeReveal ? 0.1 : 0.85)) {
          g.set(x, y, z, y <= 17 ? SAFFRON : CRIMSON, 'silk');
          continue;
        }
        if (d > wallOuter) continue;

        // Exposed diagonal red-lacquered timber lattice (`khana`) bonded directly into felt backing
        if (isLatticeReveal && y >= floorY + 5 && y <= wallTopY - 8 && d >= rWall - 0.6) {
          const gridA = (arcIdx + y * 1.35) % 9;
          const gridB = ((arcIdx - y * 1.35) % 9 + 9) % 9;
          if (gridA < 2.2 || gridB < 2.2) {
            g.set(x, y, z, latticeRed(x, y, z), 'timber');
          }
          continue;
        }

        // Smooth embroidered geometric felt frieze bands (indigo, saffron, crimson meander!)
        let col = feltWall(x, y, z);
        if (y >= wallTopY - 6 && y <= wallTopY - 1) {
          const tri = Math.abs((u % 4) - 2);
          col = y >= wallTopY - 2 || y <= wallTopY - 5 ? CRIMSON : (y - (wallTopY - 4) >= tri ? SAFFRON : INDIGO);
        } else if (y >= 24 && y <= 31) {
          const dy = Math.abs(y - 27.5);
          const du = Math.abs((arcIdx % 12) - 6) * 0.65;
          col = dy + du < 2.2 ? SAFFRON : dy + du < 3.8 ? CRIMSON : INDIGO;
        } else if (y >= floorY && y <= floorY + 4) {
          col = y % 2 === 0 ? shadeColorHex(INDIGO, 0.9) : shadeColorHex(CRIMSON, 0.92);
        } else {
          col = lerpColorHex(0xdccfb9, 0xe7decb, hash2(Math.floor(arcIdx / 6), Math.floor(y / 6), 43));
        }
        g.set(x, y, z, col, 'fabric');
      }
    }
  }

  // 4. Conical-Domed Embroidered Felt Roof (y = 47..75) with 12 Seam Ribs & Sky-Wheel `toono` (y = 87!)
  const rCrown = 11;
  for (let y = wallTopY; y <= domeTopY; y += 1) {
    const t = (y - wallTopY) / (domeTopY - wallTopY);
    const rad = rWall + 2.5 - (rWall + 2.5 - rCrown) * Math.pow(t, 0.92) + Math.sin(t * Math.PI) * 1.6;
    const innerR = Math.max(1.0, rad - 3.6);
    const lim = Math.ceil(rad + 0.5);
    for (let dz = -lim; dz <= lim; dz += 1) {
      for (let dx = -lim; dx <= lim; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d < innerR || d > rad + 0.2) continue;
        const x = cx + dx;
        const z = cz + dz;
        const a = Math.atan2(dz, dx);
        const deg = ((a * 180) / Math.PI + 360) % 360;
        const ribMod = (deg % 30);
        const isRib = ribMod < 2.8 || ribMod > 27.2;
        let col = isRib ? shadeColorHex(CRIMSON, 0.92) : roofFelt(x, y, z);
        if (t < 0.14) col = (Math.floor(deg / 6) % 2 === 0) ? SAFFRON : INDIGO;
        else if (t > 0.86) col = INDIGO;
        g.set(x, y, z, col, 'fabric');
      }
    }
  }
  // Open carved timber compression wheel (`toono`) at crown (y = 75..81), polar ring fill
  for (let y = domeTopY; y <= domeTopY + 5; y += 1) {
    const lim = rCrown + 2;
    for (let dz = -lim; dz <= lim; dz += 1) {
      for (let dx = -lim; dx <= lim; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d < rCrown - 2.4 || d > rCrown + 0.6) continue;
        const isTopBrass = y === domeTopY + 5;
        const isInnerGlow = y === domeTopY + 1 && d <= rCrown - 1.6;
        if (isInnerGlow) {
          g.set(cx + dx, y, cz + dz, hearthGlow(cx + dx, y, cz + dz), 'emissive_rune');
        } else {
          g.set(cx + dx, y, cz + dz, isTopBrass ? brassOrn : latticeRed, isTopBrass ? 'brass' : 'timber');
        }
      }
    }
  }
  // 6-connected arched crossed sky-wheel timber ribs rising solidly to brass nomad finial (exact y = 87!)
  for (let i = 0; i < 4; i += 1) {
    const a = (i / 4) * Math.PI;
    let prev = null;
    for (let step = -8; step <= 8; step += 1) {
      const f = step / 8;
      const rx = cx + Math.cos(a) * (f * (rCrown - 0.5));
      const rz = cz + Math.sin(a) * (f * (rCrown - 0.5));
      const ry = domeTopY + 5 + Math.cos(f * Math.PI * 0.5) * 4.5;
      if (prev) {
        drawLine6(g, prev[0], prev[1], prev[2], rx, ry, rz, latticeRed, 'timber', 0.9);
      }
      prev = [rx, ry, rz];
    }
  }
  g.box(cx - 2, domeTopY + 8, cz - 2, cx + 2, domeTopY + 10, cz + 2, brassOrn, 'brass');
  g.box(cx - 1, domeTopY + 10, cz - 1, cx + 1, 87, cz + 1, brassOrn, 'brass'); // exact y = 87 = 4.40m!

  // 5. Painted Indigo / Saffron / Crimson Doorway (+Z projecting, clear 1.00m x 1.90m!)
  const dX0 = cx - 10; // 38
  const dX1 = cx + 9;  // 57 => 20 vox = 1.00m clear width!
  const dTop = 42;     // y = 5..42 => 38 vox = 1.90m clear height!
  const dZ = cz + rWall; // 90
  // Clear unobstructed walkthrough from outside all the way into carpeted yurt interior
  g.clearBox(dX0, floorY, dZ - 12, dX1, dTop, dZ + 9);
  // Painted indigo jamb pillars & saffron-gold carved lintel header
  g.box(dX0 - 4, floorY - 1, dZ - 3, dX0 - 1, dTop + 5, dZ + 5, INDIGO, 'timber');
  g.box(dX1 + 1, floorY - 1, dZ - 3, dX1 + 4, dTop + 5, dZ + 5, INDIGO, 'timber');
  g.box(dX0 - 5, dTop + 1, dZ - 4, dX1 + 5, dTop + 7, dZ + 6, SAFFRON, 'timber');
  g.box(dX0 - 3, dTop + 3, dZ + 5, dX1 + 3, dTop + 5, dZ + 6, CRIMSON, 'timber');
  // Brass doorway bosses & carved crimson wooden threshold step
  g.box(dX0 - 4, 2, dZ + 1, dX1 + 4, floorY - 1, dZ + 8, dressedAshlar, 'ashlar');
  g.box(dX0, floorY - 1, dZ - 1, dX1, floorY - 1, dZ + 5, CRIMSON, 'timber');
  for (let bx = dX0 - 2; bx <= dX1 + 2; bx += 6) {
    g.set(bx, dTop + 4, dZ + 6, brassOrn(bx, dTop + 4, dZ + 6), 'brass');
  }
  // Braided silk ceremonial valance pennant frieze across upper doorway header
  for (let sx = dX0; sx <= dX1; sx += 2) {
    const col = ((sx >> 1) % 3 === 0) ? CRIMSON : ((sx >> 1) % 3 === 1) ? SAFFRON : INDIGO;
    g.box(sx, dTop - 2, dZ + 5, sx + 1, dTop, dZ + 5, col, 'silk');
  }
  // Twin hanging brass lanterns flanking doorway
  g.box(dX0 - 7, 38, dZ + 1, dX0 - 4, 40, dZ + 7, darkIron, 'iron');
  drawSteppeLantern(g, dX0 - 6, 38, dZ + 6, brassOrn, darkIron, hearthGlow);
  g.box(dX1 + 4, 38, dZ + 1, dX1 + 7, 40, dZ + 7, darkIron, 'iron');
  drawSteppeLantern(g, dX1 + 6, 38, dZ + 6, brassOrn, darkIron, hearthGlow);

  // 6. Outdoor Heavy Timber Drying Racks Draped with 2-Vox 6-Connected Colorful Wool Skeins (+X yard)
  drawDryingRackWithSkeins(g, 110, 14, 52, 2, 34, birchPole, ringStone, [
    INDIGO, SAFFRON, CRIMSON, TEAL, CREAM_FELT,
  ]);
  drawDryingRackWithSkeins(g, 112, 62, 102, 2, 32, birchPole, ringStone, [
    CRIMSON, TEAL, INDIGO, SAFFRON,
  ]);

  // 7. Four Thick-Walled Hollow DRY Earthenware Dye-Vats (`fluidContainers` dryShell: true!)
  // Right front near drying racks: indigo & crimson vats
  drawDryDyeVat(g, 92, 2, 92, 15, 6.2, 0xa85538, INDIGO, birchPole);
  drawDryDyeVat(g, 106, 2, 112, 15, 6.0, 0x9c4c33, CRIMSON, birchPole);
  // Left front beside yurt entry: saffron vat & mordant jar
  drawDryDyeVat(g, 16, 2, 90, 15, 6.2, 0xb05c3c, SAFFRON, birchPole);
  drawDryDyeVat(g, 12, 2, 106, 11, 4.4, 0x995338, TEAL, birchPole);

  // 8. Grounded Felt Workshop Props: Rolled Dyed Felt Bolts, Stools & Rear Stone Brazier
  // Timber pallet holding stacked colorful rolled felt bolts (front-left)
  g.box(10, 2, 68, 22, 4, 82, birchPole, 'timber');
  const bolts = [
    { x: 14, y: 7, col: INDIGO },
    { x: 20, y: 7, col: CRIMSON },
    { x: 17, y: 12, col: SAFFRON },
  ];
  for (const b of bolts) {
    for (let dz = -5; dz <= 5; dz += 1) {
      g.ellipsoid(b.x, b.y, 75 + dz, 2.8, 2.6, 0.7, b.col, 'fabric');
    }
  }
  // Low cut-timber dyeing stool
  g.ellipsoid(94, 8, 76, 3.8, 1.4, 3.8, cutEndgrain, 'endgrain');
  g.box(92, 2, 74, 96, 7, 78, birchPole, 'timber');
  // Rear stone dyeing brazier hearth pad clamped inside Z >= 4 (zero drift!)
  g.ellipsoid(48, 4, 12, 6.8, 2.6, 6.8, ringStone, 'stone');
  g.ellipsoid(48, 6, 12, 3.8, 1.6, 3.8, hearthGlow, 'emissive_rune');
  g.box(44, 5, 8, 52, 8, 16, darkIron, 'iron');
  g.clearBox(45, 7, 9, 51, 8, 15);

  return g;
}

export function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_yurt_interior_floor`,
      minX: -2.4,
      maxX: 0.7,
      minZ: -1.8,
      maxZ: 1.4,
      topY: 0.25,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'fabric',
    }),
    Object.freeze({
      id: `span_${entryId}_front_entry_apron`,
      minX: -1.9,
      maxX: 1.2,
      minZ: 1.5,
      maxZ: 2.8,
      topY: 0.15,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'sand',
    }),
    Object.freeze({
      id: `span_${entryId}_dye_and_drying_yard`,
      minX: 0.9,
      maxX: 3.1,
      minZ: -2.5,
      maxZ: 2.7,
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
  name: '草原游牧毛毡染坊穹庐',
  nameEn: 'Steppe Nomad Felt & Dye Yurt',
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
