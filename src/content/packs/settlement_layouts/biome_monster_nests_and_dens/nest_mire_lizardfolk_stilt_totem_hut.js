/**
 * @file src/content/packs/settlement_layouts/biome_monster_nests_and_dens/nest_mire_lizardfolk_stilt_totem_hut.js
 * Mistfen Lizardfolk Stilt Totem Hut (`mist_marsh` / `mistfen_willow_mire`, `T2_camp`).
 *
 * Sculpted at VS = 0.05m (20 voxels per meter, 5.60m x 5.20m x 5.20m tall):
 * - Dry peat-and-silt marsh hummock bank with mossy fieldstones, cypress root knees,
 *   marsh cattail reed clusters & dry woven willow wicker fish-traps (ZERO static water!)
 * - Six mossy cypress pilings with rope-lashing collars supporting a timber plank deck
 *   at y = 24..26 (1.35m topY), reached via a wide notched-log stair ramp from +Z
 * - Open-front wattle-and-daub mud-plaster stilt hut with bamboo structural ribs,
 *   lizardfolk emerald scale trim & wide unobstructed doorway (1.20m clear width)
 * - Tiered overhanging conical reed-thatch roof with scalloped eaves & crossed bamboo smoke-crown
 * - Tall carved bone-and-feather serpent totem pole flanking front-left with glowing amber
 *   eyes (`emissive_rune`), brass collar rings, fanned emerald/ochre plumes & bone charms
 * - Stone tripod swamp-amber fire-bowl (`emissive_rune`) & skull trophy post flanking front-right
 *
 * Strict hygiene: zero Three imports, canonical semantic materials only, zero static fluids,
 * zero fallback untagged slots, zero spaced middots, zero Unicode emoji.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  lerpColorHex,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'nest_mire_lizardfolk_stilt_totem_hut';
export const VOXEL_SIZE_METERS = 0.05;
export const BIOME_ID = 'mistfen_willow_mire';
export const ATLAS_BELT_ID = 'mist_marsh';
export const POLITY_ID = 'neutral_mistfen_apothecary_coven';
export const LAIR_TIER = 'T2_camp';
export const forbidStaticWater = true;

export const MATERIAL_KEYS = Object.freeze([
  'soil',
  'stone',
  'foliage',
  'timber',
  'endgrain',
  'thatch',
  'scale',
  'plaster',
  'feather',
  'emissive_rune',
  'brass',
]);

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function hash2(x, z, seed = 41) {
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
          g.set(qx, qy, qz, typeof colorOrFn === 'function' ? colorOrFn(qx, qy, qz) : colorOrFn, matKey);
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

function drawSkull(g, sx, sy, sz, faceDirX, faceDirZ, boneCol, cavityCol) {
  // Grounded 6-connected stylized reptile/beast skull (cranium + snout + eye hollows + jaw)
  g.ellipsoid(sx, sy + 1, sz, 2.7, 2.4, 2.6, boneCol, 'plaster');
  const fx = sx + faceDirX * 2;
  const fz = sz + faceDirZ * 2;
  g.ellipsoid(fx, sy, fz, 1.9, 1.4, 1.9, boneCol, 'plaster');
  // Recessed eye hollows (dark shadow bone voxels, never air gaps leaving detached jaw)
  const px = -faceDirZ;
  const pz = faceDirX;
  for (const s of [-1, 1]) {
    const ex = Math.round(sx + faceDirX * 1.9 + px * s * 1.4);
    const ez = Math.round(sz + faceDirZ * 1.9 + pz * s * 1.4);
    g.set(ex, sy + 1, ez, cavityCol, 'stone');
    g.set(ex, sy + 2, ez, boneCol, 'plaster');
  }
  // Curved brow/horn nubs on skull crown
  for (const s of [-1, 1]) {
    drawLine6(
      g,
      sx + px * s * 1.8,
      sy + 2.5,
      sz + pz * s * 1.8,
      sx + px * s * 3.2 - faceDirX * 1.2,
      sy + 4.4,
      sz + pz * s * 3.2 - faceDirZ * 1.2,
      boneCol,
      'plaster',
      0.85
    );
  }
}

function drawWickerFishTrap(g, bx, by, bz, yaw, wickerCol, ribCol) {
  // Dry conical woven willow fish-trap resting solidly on marsh bank (zero static fluid)
  const cos = Math.cos(yaw);
  const sin = Math.sin(yaw);
  const len = 14;
  const toWorld = (lx, ly, lz) => [
    bx + lx * cos - lz * sin,
    Math.max(1, by + ly),
    bz + lx * sin + lz * cos,
  ];
  // 8 continuous 6-connected longitudinal wicker ribs
  const ribCount = 8;
  for (let k = 0; k < ribCount; k += 1) {
    const ang = (k / ribCount) * Math.PI * 2;
    let prev = null;
    for (let i = 0; i <= len; i += 2) {
      const t = i / len;
      const rad = 1.6 + Math.sin(t * Math.PI * 0.78) * 3.4;
      const cur = toWorld(i - len * 0.4, Math.sin(ang) * rad + 2.6, Math.cos(ang) * rad);
      if (prev) drawLine6(g, prev[0], prev[1], prev[2], cur[0], cur[1], cur[2], wickerCol, 'thatch', 0.65);
      prev = cur;
    }
  }
  // 5 continuous 6-connected hoops wrapping the ribs
  for (let i = 0; i <= len; i += 3) {
    const t = i / len;
    const rad = 1.6 + Math.sin(t * Math.PI * 0.78) * 3.4;
    const segs = 14;
    let prev = null;
    for (let k = 0; k <= segs; k += 1) {
      const ang = (k / segs) * Math.PI * 2;
      const cur = toWorld(i - len * 0.4, Math.sin(ang) * rad + 2.6, Math.cos(ang) * rad);
      if (prev) drawLine6(g, prev[0], prev[1], prev[2], cur[0], cur[1], cur[2], ribCol, 'timber', 0.65);
      prev = cur;
    }
  }
  // Grounded timber cradles anchoring trap belly straight down to y = 0
  for (const frac of [-0.3, 0.0, 0.35]) {
    const [wx, , wz] = toWorld(frac * len, 0, 0);
    g.box(Math.round(wx) - 2, 0, Math.round(wz) - 2, Math.round(wx) + 2, by + 1, Math.round(wz) + 2, ribCol, 'timber');
  }
}

function buildGrid() {
  const dimX = 124;
  const dimY = 112;
  const dimZ = 116;
  const cx = 62;
  const cz = 58;

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  // Mistfen palette: dark peat humus, olive cypress bark, mossy stone, swamp reed thatch,
  // woven ochre mud-daub, lizardfolk emerald scales, warm ivory bone, glowing swamp-amber embers
  const peatSoil = (x, y, z) => {
    const damp = Math.sin(x * 0.17 + z * 0.19) * 0.5 + 0.5;
    const n = hash2(x >> 1, z >> 1, 101);
    return lerpColorHex(0x302920, 0x4b4031, clamp(damp * 0.6 + n * 0.4, 0, 1));
  };
  const mireStone = (x, y, z) => {
    const strata = Math.sin(y * 0.2 + x * 0.08 + z * 0.07) * 0.5 + 0.5;
    const base = lerpColorHex(0x4b534e, 0x6c756c, strata);
    if (y <= 10 && hash2(x >> 1, z >> 1, 107) > 0.45) {
      return lerpColorHex(base, 0x3b5834, 0.45);
    }
    return base;
  };
  const mossFoliage = (x, y, z) => {
    const w = Math.sin(x * 0.21 + z * 0.17) + Math.cos(y * 0.25 - x * 0.14);
    if (w > 0.8) return 0x6d9141;
    if (w > 0.0) return 0x47692f;
    return 0x2d4822;
  };
  const cypressTimber = (x, y, z) => {
    const grain = Math.sin(x * 0.6 + z * 0.55 + Math.sin(y * 0.14) * 1.4) * 0.5 + 0.5;
    const base = lerpColorHex(0x3e3226, 0x634f3a, grain);
    // Damp moss-stained lower piling band (y = 0..11)
    if (y <= 11 && hash2(x >> 1, z >> 1, 113) > 0.3) {
      return lerpColorHex(base, 0x38542e, clamp(1 - y / 13, 0.18, 0.55));
    }
    return base;
  };
  const plankDeck = (x, y, z) => {
    const plank = Math.floor(z / 3) % 3;
    const seam = (z % 3 === 0) ? 0.72 : 1.0;
    const base = plank === 0 ? 0x72563a : plank === 1 ? 0x654b32 : 0x7a5d3f;
    const gNoise = (hash2(x >> 2, z, 127) - 0.5) * 0.1;
    return shadeColorHex(base, seam + gNoise);
  };
  const endgrainCol = paint('timber', 0x8d6e4a, { variance: 0.09 });
  const mudPlaster = (x, y, z) => {
    const band = Math.sin(y * 0.15 + Math.atan2(z - cz, x - cx) * 3.0) * 0.5 + 0.5;
    const base = lerpColorHex(0x7c6a4a, 0x9b865f, band);
    if (y < 34) return lerpColorHex(base, 0x4b4a34, clamp((34 - y) / 14, 0, 0.38));
    return base;
  };
  const reedThatch = (x, y, z) => {
    const ang = Math.atan2(z - (cz - 4), x - cx);
    const rib = Math.sin(ang * 24.0 + y * 0.15) * 0.5 + 0.5;
    const tier = Math.floor(y / 6) % 2;
    const base = tier === 0 ? lerpColorHex(0x7e6d3f, 0xa89253, rib) : lerpColorHex(0x6e5f36, 0x9a8347, rib);
    // Subtle moss streaks clinging to shaded damp thatch ridges
    if (Math.sin(ang * 5.0 - 0.8) > 0.55 && y > 54 && y < 86 && rib > 0.45) {
      return lerpColorHex(base, 0x4e6c32, 0.42);
    }
    return base;
  };
  const scaleTrim = (x, y, z) => {
    const diamond = Math.abs((x + y) % 4 - 2) + Math.abs((z - y) % 4 - 2);
    return diamond <= 1 ? 0x2f7668 : 0x1c4a46;
  };
  const boneIvory = (x, y, z) => {
    const w = Math.sin(x * 0.25 + y * 0.18 + z * 0.22) * 0.5 + 0.5;
    return lerpColorHex(0xcabca0, 0xe7dcc2, w);
  };
  const skullCavity = 0x23201c;
  const ropeCol = 0x9c8252;
  const bambooCol = (x, y, z) => lerpColorHex(0x6f7c46, 0x9aa05c, (Math.sin(y * 0.55) * 0.5 + 0.5));
  const swampAmber = (x, y, z) => {
    const pulse = Math.sin(x * 0.35 + y * 0.4 + z * 0.3) * 0.5 + 0.5;
    if (pulse > 0.72) return 0xffe48a;
    if (pulse > 0.35) return 0xffa829;
    return 0xd96b14;
  };
  const agedBrass = paint('metal', 0xb68d3f, { variance: 0.08 });
  const featherPlume = (x, y, z) => {
    const stripe = Math.floor((x + z) / 2 + y / 3) % 3;
    if (stripe === 0) return 0x2f8a76;
    if (stripe === 1) return 0xc26c2d;
    return 0xd9b84d;
  };

  // ---------------------------------------------------------------------------
  // 1. Dry Peat-and-Moss Marsh Bank Hummock (5.60m x 5.20m exact footprint!)
  //    Zero static water voxels: elevated dry silty peat mound with boulders & reeds.
  // ---------------------------------------------------------------------------
  const minX = cx - 56;
  const maxX = cx + 55;
  const minZ = cz - 52;
  const maxZ = cz + 51;

  for (let z = minZ; z <= maxZ; z += 1) {
    for (let x = minX; x <= maxX; x += 1) {
      const dx = x - cx;
      const dz = z - cz;
      const nd = Math.hypot(dx / 53, dz / 49);
      const ang = Math.atan2(dz, dx);
      const lobe = Math.sin(ang * 4.0 + 0.4) * 0.06 + Math.cos(ang * 7.0) * 0.04;
      const keepCardinal = (Math.abs(dx) >= 51 && Math.abs(dz) <= 7) || (Math.abs(dz) >= 47 && Math.abs(dx) <= 7);
      if (!keepCardinal && nd > 1.0 + lobe) continue;

      const h = Math.max(
        1,
        Math.round(
          6.8 * Math.pow(clamp(1 - nd * 0.88, 0, 1), 1.3) +
          Math.sin(dx * 0.13) * Math.cos(dz * 0.14) * 1.1
        )
      );
      for (let y = 0; y <= h; y += 1) {
        if (y === h) {
          const isMoss = nd > 0.36 && Math.sin(dx * 0.19 - dz * 0.16) > -0.05;
          const isStone = Math.abs(dx) <= 14 && dz >= 24 && dz <= 42;
          if (isStone) g.set(x, y, z, mireStone(x, y, z), 'stone');
          else if (isMoss) g.set(x, y, z, mossFoliage(x, y, z), 'foliage');
          else g.set(x, y, z, peatSoil(x, y, z), 'soil');
        } else if (y === 0) {
          g.set(x, y, z, peatSoil(x, y, z), 'soil');
        } else {
          g.set(x, y, z, nd < 0.4 ? mireStone(x, y, z) : peatSoil(x, y, z), nd < 0.4 ? 'stone' : 'soil');
        }
      }
    }
  }

  // Ground-flush mossy hummock anchor boulders pinning exact 5.60m x 5.20m bounds (2 vox thick!)
  g.box(minX, 0, cz - 3, minX + 4, 1, cz + 3, mireStone, 'stone');
  g.box(maxX - 4, 0, cz - 3, maxX, 1, cz + 3, mireStone, 'stone');
  g.box(cx - 3, 0, minZ, cx + 3, 1, minZ + 4, mireStone, 'stone');
  g.box(cx - 3, 0, maxZ - 4, cx + 3, 1, maxZ, mireStone, 'stone');

  // Sculpted marsh boulders framing bank margins
  for (const [bx, bz, rx, ry, rz] of [
    [cx - 42, cz + 14, 7.5, 4.2, 6.2],
    [cx + 43, cz + 4, 6.8, 3.8, 6.0],
    [cx - 38, cz - 30, 8.2, 4.8, 6.8],
    [cx + 36, cz - 32, 7.6, 4.4, 6.4],
  ]) {
    g.ellipsoid(bx, 2, bz, rx, ry, rz, mireStone, 'stone');
    g.ellipsoid(bx, 0, bz, rx * 0.9, 1.8, rz * 0.9, mireStone, 'stone');
    g.ellipsoid(bx, 2 + ry * 0.65, bz, rx * 0.72, 1.4, rz * 0.68, mossFoliage, 'foliage');
  }

  // ---------------------------------------------------------------------------
  // 2. Six Fluted Mossy Cypress Pilings & Elevated Timber Deck (y = 24..26)
  // ---------------------------------------------------------------------------
  const hutCZ = cz - 4;
  const pilings = [
    [cx - 24, hutCZ - 22],
    [cx + 24, hutCZ - 22],
    [cx - 28, hutCZ + 2],
    [cx + 28, hutCZ + 2],
    [cx - 22, hutCZ + 24],
    [cx + 22, hutCZ + 24],
  ];
  for (const [px, pz] of pilings) {
    for (let y = 0; y <= 28; y += 1) {
      const r = y < 8 ? 3.8 - (y / 8) * 0.6 : 3.2;
      const ri = Math.ceil(r);
      for (let dz = -ri; dz <= ri; dz += 1) {
        for (let dx = -ri; dx <= ri; dx += 1) {
          if (dx * dx + dz * dz > r * r) continue;
          const isLashing = y >= 21 && y <= 23 && Math.hypot(dx, dz) > r - 1.1;
          g.set(
            px + dx,
            y,
            pz + dz,
            isLashing ? ropeCol : cypressTimber(px + dx, y, pz + dz),
            isLashing ? 'thatch' : 'timber'
          );
        }
      }
    }
    // Gnarled cypress root buttresses anchoring each piling into peat bank
    for (let k = 0; k < 3; k += 1) {
      const ang = (k / 3) * Math.PI * 2 + hash2(px, pz, 200 + k);
      drawLine6(
        g,
        px,
        9,
        pz,
        px + Math.cos(ang) * 9,
        2,
        pz + Math.sin(ang) * 9,
        cypressTimber,
        'timber',
        1.15
      );
      g.box(
        Math.round(px + Math.cos(ang) * 9) - 1,
        0,
        Math.round(pz + Math.sin(ang) * 9) - 1,
        Math.round(px + Math.cos(ang) * 9) + 1,
        2,
        Math.round(pz + Math.sin(ang) * 9) + 1,
        cypressTimber,
        'timber'
      );
    }
  }

  // Diagonal timber X-braces connecting pilings underneath the deck
  drawLine6(g, cx - 24, 9, hutCZ - 22, cx + 24, 21, hutCZ - 22, cypressTimber, 'timber', 1.1);
  drawLine6(g, cx + 24, 9, hutCZ - 22, cx - 24, 21, hutCZ - 22, cypressTimber, 'timber', 1.1);
  drawLine6(g, cx - 28, 8, hutCZ + 2, cx - 22, 22, hutCZ + 24, cypressTimber, 'timber', 1.0);
  drawLine6(g, cx + 28, 8, hutCZ + 2, cx + 22, 22, hutCZ + 24, cypressTimber, 'timber', 1.0);
  drawLine6(g, cx - 24, 8, hutCZ - 22, cx - 28, 22, hutCZ + 2, cypressTimber, 'timber', 1.0);
  drawLine6(g, cx + 24, 8, hutCZ - 22, cx + 28, 22, hutCZ + 2, cypressTimber, 'timber', 1.0);

  // Heavy deck joists (y = 22..24) + projecting timber plank platform (y = 25..26, 1.35m topY)
  for (let x = cx - 28; x <= cx + 28; x += 8) {
    g.box(x - 1, 22, hutCZ - 26, x + 1, 24, hutCZ + 28, cypressTimber, 'timber');
    g.box(x - 1, 22, hutCZ + 27, x + 1, 24, hutCZ + 29, endgrainCol, 'endgrain');
    g.box(x - 1, 22, hutCZ - 27, x + 1, 24, hutCZ - 25, endgrainCol, 'endgrain');
  }
  for (let z = hutCZ - 27; z <= hutCZ + 29; z += 1) {
    for (let x = cx - 32; x <= cx + 32; x += 1) {
      const dist = Math.hypot((x - cx) / 33, (z - (hutCZ + 1)) / 30);
      if (dist > 1.02) continue;
      // Front-entry plank porch projects cleanly forward (+Z)
      g.set(x, 25, z, plankDeck(x, 25, z), 'timber');
      g.set(x, 26, z, plankDeck(x, 26, z), 'timber');
    }
  }
  // Low carved bamboo deck railing flanking the front porch sides (clearing central stair!)
  for (const side of [-1, 1]) {
    for (const dx of [18, 26]) {
      g.box(cx + side * dx - 1, 26, hutCZ + 22, cx + side * dx + 1, 38, hutCZ + 24, bambooCol, 'timber');
      g.set(cx + side * dx, 39, hutCZ + 23, boneIvory, 'plaster');
    }
    drawLine6(g, cx + side * 18, 35, hutCZ + 23, cx + side * 26, 35, hutCZ + 23, bambooCol, 'timber', 0.9);
  }

  // Wide notched-log stair ramp from bank landing (z = cz+40, y = 4) up to porch (z = hutCZ+25, y = 26)
  for (let i = 0; i <= 10; i += 1) {
    const t = i / 10;
    const sz = Math.round(cz + 40 - t * 18);
    const sy = Math.round(4 + t * 22);
    g.box(cx - 12, sy - 2, sz - 2, cx + 12, sy, sz + 1, plankDeck, 'timber');
    // Solid support cheeks down to bank so zero floating stair treads!
    if (i % 3 === 0) {
      g.box(cx - 11, 0, sz - 1, cx - 9, sy, sz + 1, cypressTimber, 'timber');
      g.box(cx + 9, 0, sz - 1, cx + 11, sy, sz + 1, cypressTimber, 'timber');
    }
  }
  // Side stair stringer beams grounded cleanly into stone bank
  for (const side of [-1, 1]) {
    drawLine6(g, cx + side * 12, 4, cz + 40, cx + side * 12, 26, hutCZ + 22, cypressTimber, 'timber', 1.3);
    g.box(cx + side * 12 - 1, 0, cz + 39, cx + side * 12 + 1, 5, cz + 41, cypressTimber, 'timber');
  }

  // ---------------------------------------------------------------------------
  // 3. Curved Wattle-and-Daub Mud-Plaster Hut Walls & Lizardfolk Scale Trim
  // ---------------------------------------------------------------------------
  const wallR = 23;
  const wallY0 = 27;
  const wallY1 = 56;
  for (let y = wallY0; y <= wallY1; y += 1) {
    const t = (y - wallY0) / (wallY1 - wallY0);
    // Subtle organic outward flare near eaves
    const rOuter = wallR - Math.sin(t * Math.PI * 0.7) * 1.4 + t * 1.8;
    const rInner = rOuter - 3.6;
    for (let z = hutCZ - 28; z <= hutCZ + 28; z += 1) {
      for (let x = cx - 28; x <= cx + 28; x += 1) {
        const dx = x - cx;
        const dz = z - hutCZ;
        const d = Math.hypot(dx, dz);
        if (d < rInner || d > rOuter) continue;
        // Leave wide unobstructed open doorway facing +Z (doorClearWidthM = 1.20m -> 24 vox)
        if (dz > 10 && Math.abs(dx) <= 12 && y <= 55) continue;
        // Leave flanking shuttered diamond ventilation windows on +-X walls
        if (Math.abs(dz) <= 5 && Math.abs(dx) > 15 && y >= 37 && y <= 46) continue;
        const isScaleBand = (y >= 31 && y <= 34) || (y >= 51 && y <= 53);
        const isRib = y === 42;
        if (isScaleBand) {
          g.set(x, y, z, scaleTrim(x, y, z), 'scale');
        } else if (isRib) {
          g.set(x, y, z, bambooCol(x, y, z), 'timber');
        } else {
          g.set(x, y, z, mudPlaster(x, y, z), 'plaster');
        }
      }
    }
  }
  // Vertical bamboo frame posts around doorway & perimeter
  for (let k = 0; k < 10; k += 1) {
    const ang = (k / 10) * Math.PI * 2 + 0.18;
    const px = Math.round(cx + Math.cos(ang) * wallR);
    const pz = Math.round(hutCZ + Math.sin(ang) * wallR);
    if (pz > hutCZ + 14 && Math.abs(px - cx) <= 12) continue;
    g.box(px - 1, wallY0, pz - 1, px + 1, wallY1 + 2, pz + 1, bambooCol, 'timber');
  }
  // Framed arched front doorway lintel + carved green-scale shield crest above door
  for (const side of [-1, 1]) {
    g.box(cx + side * 12 - 1, wallY0, hutCZ + 18, cx + side * 12 + 1, 56, hutCZ + 24, cypressTimber, 'timber');
  }
  g.box(cx - 14, 54, hutCZ + 19, cx + 14, 57, hutCZ + 24, cypressTimber, 'timber');
  // Dark interior floor mat & glowing interior brazier bowl visible through open doorway!
  g.ellipsoid(cx, 27, hutCZ - 2, 13.0, 1.1, 13.0, reedThatch, 'thatch');
  g.ellipsoid(cx, 28, hutCZ - 6, 4.5, 2.0, 4.5, mireStone, 'stone');
  g.ellipsoid(cx, 30, hutCZ - 6, 2.8, 2.2, 2.8, swampAmber, 'emissive_rune');
  // Side wooden awning shutters over ventilation openings
  for (const side of [-1, 1]) {
    g.box(cx + side * 22, 47, hutCZ - 6, cx + side * 29, 49, hutCZ + 6, reedThatch, 'thatch');
    drawLine6(g, cx + side * 22, 40, hutCZ - 5, cx + side * 28, 47, hutCZ - 5, bambooCol, 'timber', 0.7);
    drawLine6(g, cx + side * 22, 40, hutCZ + 5, cx + side * 28, 47, hutCZ + 5, bambooCol, 'timber', 0.7);
  }

  // ---------------------------------------------------------------------------
  // 4. Steep Tiered Conical Reed-Thatch Roof & Crossed Bamboo Finial (y = 50..103 -> 5.20m!)
  // ---------------------------------------------------------------------------
  for (let y = 50; y <= 92; y += 1) {
    const t = (y - 50) / 42;
    // Graceful concave conical swamp-hut silhouette with scalloped overhanging eaves
    const baseR = 35.5 * Math.pow(1 - t, 0.88) + 2.2;
    const tierStep = (y % 6 === 0 && y < 86) ? 1.4 : 0;
    const rOuter = baseR + tierStep;
    const rInner = Math.max(0, rOuter - 4.4);
    for (let z = hutCZ - 38; z <= hutCZ + 38; z += 1) {
      for (let x = cx - 38; x <= cx + 38; x += 1) {
        const dx = x - cx;
        const dz = z - hutCZ;
        const ang = Math.atan2(dz, dx);
        const scallop = y < 58 ? Math.sin(ang * 14.0) * 1.6 : Math.sin(ang * 10.0) * 0.6;
        const d = Math.hypot(dx, dz);
        if (d > rOuter + scallop || (y < 88 && d < rInner)) continue;
        // Front awning pitch stays raised clear over doorway arch
        if (y < 55 && dz > 16 && Math.abs(dx) <= 13) continue;
        g.set(x, y, z, reedThatch(x, y, z), 'thatch');
      }
    }
  }
  // Raised decorative doorway canopy eyebrow
  for (let dy = 0; dy <= 5; dy += 1) {
    const w = 16 - dy * 1.2;
    g.box(Math.round(cx - w), 55 + dy, hutCZ + 21, Math.round(cx + w), 56 + dy, hutCZ + 30 - dy, reedThatch, 'thatch');
  }
  // Emerald scale crest shield over front roof eyebrow
  g.ellipsoid(cx, 62, hutCZ + 24, 4.2, 5.2, 2.0, scaleTrim, 'scale');
  g.ellipsoid(cx, 62, hutCZ + 25.5, 2.0, 2.8, 1.0, agedBrass, 'brass');
  // Crossed bamboo finial poles crowning exact 5.20m apex (y = 103!)
  drawLine6(g, cx - 2, 86, hutCZ - 2, cx - 9, 100, hutCZ + 4, bambooCol, 'timber', 1.1);
  drawLine6(g, cx + 2, 86, hutCZ - 2, cx + 9, 100, hutCZ + 4, bambooCol, 'timber', 1.1);
  drawLine6(g, cx, 86, hutCZ + 2, cx, 100, hutCZ - 7, bambooCol, 'timber', 1.1);
  g.box(cx - 2, 88, hutCZ - 2, cx + 2, 95, hutCZ + 2, ropeCol, 'thatch');
  g.ellipsoid(cx, 97, hutCZ, 2.6, 2.6, 2.6, boneIvory, 'plaster');
  // Feather crest fans perched on apex poles (capped cleanly at y = 103 -> 5.20m!)
  drawLine6(g, cx - 9, 100, hutCZ + 4, cx - 14, 101, hutCZ + 6, featherPlume, 'feather', 0.9);
  drawLine6(g, cx + 9, 100, hutCZ + 4, cx + 14, 101, hutCZ + 6, featherPlume, 'feather', 0.9);
  g.box(cx - 1, 99, hutCZ - 7, cx + 1, 103, hutCZ - 5, featherPlume, 'feather');
  g.clearBox(0, 104, 0, dimX - 1, dimY - 1, dimZ - 1);

  // ---------------------------------------------------------------------------
  // 5. Carved Bone-and-Feather Serpent Totem Pole (front-left, cx-36, cz+28)
  // ---------------------------------------------------------------------------
  const tx = cx - 36;
  const tz = cz + 28;
  // Base cairn & timber post core rising solidly from y = 0..86
  g.ellipsoid(tx, 3, tz, 6.5, 4.0, 6.5, mireStone, 'stone');
  for (let y = 0; y <= 84; y += 1) {
    const rad = y < 14 ? 3.5 : 2.8 - (y / 84) * 0.4;
    const ri = Math.ceil(rad);
    for (let dz = -ri; dz <= ri; dz += 1) {
      for (let dx = -ri; dx <= ri; dx += 1) {
        if (dx * dx + dz * dz > rad * rad) continue;
        // Coiled carved emerald serpent relief spiral wrapping around pole
        const spiralAng = Math.atan2(dz, dx) + y * 0.16;
        const onSerpentCoil = Math.sin(spiralAng) > 0.68 && Math.hypot(dx, dz) > rad - 1.2;
        const onBrassBand = (y === 24 || y === 46 || y === 68) && Math.hypot(dx, dz) > rad - 1.0;
        if (onBrassBand) g.set(tx + dx, y, tz + dz, agedBrass, 'brass');
        else if (onSerpentCoil) g.set(tx + dx, y, tz + dz, scaleTrim(tx + dx, y, tz + dz), 'scale');
        else g.set(tx + dx, y, tz + dz, cypressTimber(tx + dx, y, tz + dz), 'timber');
      }
    }
  }
  // Fierce open-jaw carved bone serpent head crowning totem pole (y = 73..90) with glowing amber eyes!
  g.ellipsoid(tx, 80, tz + 3, 3.8, 4.4, 5.2, boneIvory, 'plaster');
  // Tapered reptilian upper & lower jaws with curved corner fangs
  drawLine6(g, tx - 2.4, 83, tz + 3, tx - 1.2, 82, tz + 10.5, boneIvory, 'plaster', 1.15);
  drawLine6(g, tx + 2.4, 83, tz + 3, tx + 1.2, 82, tz + 10.5, boneIvory, 'plaster', 1.15);
  g.box(tx - 2, 82, tz + 6, tx + 2, 83, tz + 11, boneIvory, 'plaster');
  drawLine6(g, tx - 2.2, 76, tz + 3, tx - 1.0, 77, tz + 9.5, boneIvory, 'plaster', 1.0);
  drawLine6(g, tx + 2.2, 76, tz + 3, tx + 1.0, 77, tz + 9.5, boneIvory, 'plaster', 1.0);
  g.box(tx - 1, 79, tz + 9, tx - 1, 82, tz + 9, boneIvory, 'plaster');
  g.box(tx + 1, 79, tz + 9, tx + 1, 82, tz + 9, boneIvory, 'plaster');
  // Dark orbital sockets framing 2-vox deep glowing swamp-amber serpent eyes!
  for (const s of [-1, 1]) {
    g.box(tx + s * 3, 81, tz + 3, tx + s * 4, 83, tz + 6, skullCavity, 'stone');
    g.box(tx + s * 3, 81, tz + 4, tx + s * 4, 82, tz + 6, swampAmber, 'emissive_rune');
  }
  // Fanned feather crest plumes & bone cross-arm
  for (let i = -3; i <= 3; i += 1) {
    const yawAng = i * 0.28;
    const fx = tx + Math.sin(yawAng) * 11;
    const fy = 86 + (3 - Math.abs(i)) * 2.2;
    const fz = tz - Math.cos(yawAng) * 4;
    drawLine6(g, tx, 82, tz, fx, fy, fz, featherPlume, 'feather', 1.15);
  }
  drawLine6(g, tx - 10, 56, tz, tx + 10, 56, tz, boneIvory, 'plaster', 1.15);
  // Sculpted tapered 2-vox bone fang charms tipped with feather tufts (6-connected!)
  for (const off of [-9, -5, 5, 9]) {
    const len = Math.abs(off) === 9 ? 10 : 8;
    drawLine6(g, tx + off, 56, tz, tx + off, 56 - len, tz, boneIvory, 'plaster', 0.85);
    g.box(tx + off - 1, 56 - len - 2, tz - 1, tx + off, 56 - len, tz, featherPlume, 'feather');
    g.set(tx + off, 55, tz + 1, ropeCol, 'thatch');
  }

  // ---------------------------------------------------------------------------
  // 6. Glowing Swamp-Amber Stone Fire-Bowl (front-right, cx+32, cz+28)
  // ---------------------------------------------------------------------------
  const fx = cx + 32;
  const fz = cz + 28;
  // Grounded stone tripod base ring + sculpted basin
  g.ellipsoid(fx, 3, fz, 7.2, 4.0, 7.2, mireStone, 'stone');
  for (let k = 0; k < 3; k += 1) {
    const ang = (k / 3) * Math.PI * 2 + 0.3;
    drawLine6(
      g,
      fx + Math.cos(ang) * 5.8,
      3,
      fz + Math.sin(ang) * 5.8,
      fx + Math.cos(ang) * 3.8,
      14,
      fz + Math.sin(ang) * 3.8,
      mireStone,
      'stone',
      1.6
    );
  }
  g.ellipsoid(fx, 15, fz, 6.8, 3.2, 6.8, mireStone, 'stone');
  g.clearBox(fx - 4, 16, fz - 4, fx + 4, 19, fz + 4);
  // Glowing amber coal mound + flickering swamp flame tongues (`emissive_rune`, zero static oil/water!)
  g.ellipsoid(fx, 16.5, fz, 4.4, 2.2, 4.4, swampAmber, 'emissive_rune');
  drawLine6(g, fx, 16, fz, fx + 1, 24, fz - 1, swampAmber, 'emissive_rune', 1.4);
  drawLine6(g, fx - 2, 16, fz + 1, fx - 3, 21, fz + 2, swampAmber, 'emissive_rune', 1.0);
  drawLine6(g, fx + 2, 16, fz + 2, fx + 2, 20, fz + 1, swampAmber, 'emissive_rune', 0.95);
  // Decorative brass rim studs around bowl
  for (let k = 0; k < 6; k += 1) {
    const ang = (k / 6) * Math.PI * 2;
    g.box(
      Math.round(fx + Math.cos(ang) * 6.4),
      16,
      Math.round(fz + Math.sin(ang) * 6.4),
      Math.round(fx + Math.cos(ang) * 6.4) + 1,
      17,
      Math.round(fz + Math.sin(ang) * 6.4) + 1,
      agedBrass,
      'brass'
    );
  }

  // ---------------------------------------------------------------------------
  // 7. Skull Trophy Post (front-right flank), Dry Wicker Fish-Traps & Cattails
  // ---------------------------------------------------------------------------
  const sx = cx + 44;
  const sz = cz + 18;
  drawLine6(g, sx, 0, sz, sx, 56, sz, cypressTimber, 'timber', 1.45);
  drawLine6(g, sx, 40, sz, sx - 9, 48, sz + 3, cypressTimber, 'timber', 1.05);
  drawLine6(g, sx, 42, sz, sx + 7, 50, sz - 2, cypressTimber, 'timber', 1.05);
  drawSkull(g, sx, 57, sz, 0, 1, boneIvory, skullCavity);
  drawSkull(g, sx - 9, 49, sz + 3, -0.4, 0.9, boneIvory, skullCavity);
  drawSkull(g, sx + 7, 51, sz - 2, 0.4, 0.9, boneIvory, skullCavity);
  drawLine6(g, sx, 48, sz + 2, sx, 43, sz + 4, featherPlume, 'feather', 1.0);

  // Two dry woven wicker fish-traps resting solidly on bank margins
  drawWickerFishTrap(g, cx - 28, 3, cz + 40, 0.42, reedThatch, cypressTimber);
  drawWickerFishTrap(g, cx + 38, 3, cz - 14, -0.68, reedThatch, cypressTimber);

  // Lush marsh cattail reed clusters around peat bank edge (zero water voxels!)
  const reedClusters = [
    [cx - 48, cz + 2],
    [cx - 45, cz - 16],
    [cx + 47, cz + 2],
    [cx + 42, cz - 24],
    [cx - 18, cz - 42],
    [cx + 18, cz - 44],
  ];
  for (const [rx, rz] of reedClusters) {
    for (let k = 0; k < 5; k += 1) {
      const ox = Math.round((hash2(rx, rz, 300 + k) - 0.5) * 9);
      const oz = Math.round((hash2(rz, rx, 350 + k) - 0.5) * 9);
      const topH = 14 + Math.round(hash2(rx + ox, rz + oz, 400 + k) * 14);
      const leanX = Math.round((hash2(rx, oz, 420 + k) - 0.5) * 4);
      const leanZ = Math.round((hash2(ox, rz, 440 + k) - 0.5) * 4);
      drawLine6(g, rx + ox, 0, rz + oz, rx + ox + leanX, topH, rz + oz + leanZ, mossFoliage, 'foliage', 0.75);
      // Brown velvety cattail spike on tall stalks
      if (k % 2 === 0) {
        g.box(
          rx + ox + leanX - 1,
          topH - 5,
          rz + oz + leanZ - 1,
          rx + ox + leanX,
          topH - 1,
          rz + oz + leanZ,
          0x4c3020,
          'timber'
        );
      }
    }
  }

  return g;
}

/**
 * Walkable SurfaceSpan metadata describing the approach ramp, deck platform, and hut interior floor.
 */
export function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_bank_forecourt`,
      minX: -1.4,
      maxX: 1.4,
      minZ: 1.35,
      maxZ: 2.35,
      topY: 0.35,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'stone',
    }),
    Object.freeze({
      id: `span_${entryId}_porch_deck`,
      minX: -1.5,
      maxX: 1.5,
      minZ: 0.75,
      maxZ: 1.45,
      topY: 1.35,
      bottomY: 1.2,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'timber',
    }),
    Object.freeze({
      id: `span_${entryId}_hut_interior_floor`,
      minX: -0.95,
      maxX: 0.95,
      minZ: -1.05,
      maxZ: 0.75,
      topY: 1.35,
      bottomY: 1.2,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'thatch',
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
  handle.surfaceSpans = SURFACE_SPANS;
  handle.forbidStaticWater = true;
  if (handle.object3D) {
    handle.object3D.name = entryId;
    handle.object3D.craftTier = 'v3_mastercraft';
    if (handle.object3D.userData) {
      handle.object3D.userData.craftTier = 'v3_mastercraft';
      handle.object3D.userData.biomeId = BIOME_ID;
      handle.object3D.userData.atlasBeltId = ATLAS_BELT_ID;
      handle.object3D.userData.polityId = POLITY_ID;
      handle.object3D.userData.lairTier = LAIR_TIER;
      handle.object3D.userData.forbidStaticWater = true;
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
  name: '雾泽蜥人高脚图腾棚',
  nameEn: 'Mistfen Lizardfolk Stilt Totem Hut',
  biomeId: BIOME_ID,
  atlasBeltId: ATLAS_BELT_ID,
  polityId: POLITY_ID,
  lairTier: LAIR_TIER,
  voxelSizeMeters: VOXEL_SIZE_METERS,
  materialKeys: MATERIAL_KEYS,
  surfaceSpans: SURFACE_SPANS,
  forbidStaticWater: true,
  buildVisual,
  build,
});

export default entry;
