/**
 * @file src/content/packs/settlement_layouts/ancient_overworld_ruins/ruin_coastal_broken_beacon_tower.js
 * Storm-Shattered Coastal Cliffstone Beacon Tower (`mist_marsh` / `coastal_saltmarsh_harbor`).
 *
 * Sculpted at VS = 0.05m (20 voxels per meter, 5.40m x 5.40m x 7.60m tall):
 * - Craggy dark coastal cliffstone foundation mound grounded at y = 0 with salt-crust shingle sand
 *   pockets, kelp-green sea-moss cushions, and curving dark mossy rubble entry steps
 * - Battered tapering maritime lighthouse shaft alternating dark cliffstone & pale salt-bleached
 *   ashlar beacon bands, buttressed corners, and narrow recessed embrasure portholes
 * - Dramatic seaward (+X, +Z) storm breach shearing open the tower from plinth through gallery
 *   cornice to reveal smoky hollowed masonry core & 3 tiers of exposed charred timber floor joists
 *   with pale splintered endgrain breaks & a broken climbing ladder stub
 * - Corroded iron lantern-house crown ribs curving over the partial gallery parapet (2 snapped ribs
 *   bent seaward, 4 intact holding a tilted cupola ring & crooked brass storm vane at exact 7.60m)
 * - Cracked translucent sea-green glass shard remnants & empty cold brass beacon brazier pedestal
 *
 * Strict hygiene: zero Three imports, canonical semantic materials only, zero static water,
 * zero fallback matte, zero spaced middots, zero Unicode emoji.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  lerpColorHex,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import { dressedBlockColor, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'ruin_coastal_broken_beacon_tower';
export const VOXEL_SIZE_METERS = 0.05;
export const BIOME_ID = 'coastal_saltmarsh_harbor';
export const ATLAS_BELT_ID = 'mist_marsh';
export const POLITY_ID = 'kingdom_greyharbor_south';

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'timber',
  'endgrain',
  'iron',
  'forged_metal',
  'brass',
  'foliage',
  'sand',
  'glass',
]);

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function hash2(x, z, seed = 67) {
  let h = (Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function angleDiff(a, b) {
  let d = a - b;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return d;
}

function drawLine6(g, x0, y0, z0, x1, y1, z1, colorOrFn, matKey, radius = 0.8) {
  let ix = Math.round(x0);
  let iy = Math.round(y0);
  let iz = Math.round(z0);
  const tx = Math.round(x1);
  const ty = Math.round(y1);
  const tz = Math.round(z1);

  const stamp = (px, py, pz) => {
    if (radius <= 0.1) {
      if (g.inBounds(px, py, pz)) {
        g.set(px, py, pz, typeof colorOrFn === 'function' ? colorOrFn(px, py, pz) : colorOrFn, matKey);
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

function beaconOuterR(y) {
  if (y < 20) return 35;
  if (y < 108) return 30.5 - ((y - 20) / 88) * 7.8;
  if (y < 117) return 22.7 + (y - 108) * 0.68; // Corbeled gallery flare
  return 21.5;
}

/**
 * Storm shear opening faces seaward (+X, +Z at ~+0.25*PI) exposing charred interior joists.
 */
function beaconShearTopY(ang) {
  const shearCenter = Math.PI * 0.25;
  const d = Math.abs(angleDiff(ang, shearCenter));
  const jag = Math.sin(ang * 10.0) * 5.0 + Math.cos(ang * 17.0) * 3.0;
  if (d < 0.78) {
    return 24 + Math.max(0, Math.round(Math.cos(ang * 11.0) * 5.0));
  }
  if (d < 1.55) {
    const t = (d - 0.78) / 0.77;
    return Math.round(30 + Math.pow(t, 1.05) * 86 + jag);
  }
  return 118;
}

function buildGrid() {
  const dimX = 124;
  const dimY = 160;
  const dimZ = 124;
  const cx = 62;
  const cz = 62;

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  // Coastal dark cliffstone, salt-bleached beacon stripe ashlar, charred timber & corroded rust iron
  const cliffStoneXY = (x, y, z) => {
    const damp = clamp(1 - y / 30, 0, 1);
    const col = dressedBlockColor(x, y, z, {
      baseHex: 0x525a63,
      plane: 'xy',
      courseH: 6,
      blockW: 10,
      mortarHex: 0x2e343b,
      variation: 0.10,
      seed: 503,
    });
    if (y < 24 && Math.sin(x * 0.18 + z * 0.15) > 0.38 - damp * 0.45) {
      return lerpColorHex(col, 0x3a523c, 0.42);
    }
    return col;
  };
  const cliffStoneZY = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0x49515a,
    plane: 'zy',
    courseH: 6,
    blockW: 10,
    mortarHex: 0x2b3138,
    variation: 0.10,
    seed: 509,
  });
  const saltBeaconXY = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0xc2beb2,
    plane: 'xy',
    courseH: 5,
    blockW: 10,
    mortarHex: 0x7d7d76,
    variation: 0.08,
    seed: 521,
  });
  const saltBeaconXZ = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0xc9c5b9,
    plane: 'xz',
    blockW: 8,
    blockD: 8,
    mortarHex: 0x828179,
    variation: 0.07,
    seed: 523,
  });
  const darkSlateCore = (x, y, z) => {
    const n = hash2(Math.floor(x / 3) + Math.floor(y / 3) * 7, Math.floor(z / 3), 541);
    return n > 0.62 ? 0x61676e : n > 0.28 ? 0x41474f : 0x2c3036;
  };
  const charredTimber = (x, y, z) => {
    const grain = Math.sin(x * 0.35 + z * 0.35 + Math.cos(y * 0.2) * 1.4) * 0.5 + 0.5;
    return lerpColorHex(0x1f1916, 0x3b2d24, grain * 0.72 + hash2(x, z, 547) * 0.28);
  };
  const splinterEnd = paint('endgrain', 0x7a654b, { variance: 0.09 });
  const rustIron = (x, y, z) => {
    const streak = Math.sin(x * 0.22 + y * 0.18 - z * 0.2) * 0.5 + 0.5;
    if (streak > 0.66) return 0x80472a;
    if (streak > 0.32) return 0x51382e;
    return 0x35373c;
  };
  const forgedIron = paint('metal', 0x2b2e33, { variance: 0.07 });
  const verdigrisBrass = (x, y, z) => {
    const s = Math.sin(x * 0.24 + y * 0.2) * 0.5 + 0.5;
    return s > 0.55 ? 0x5d9483 : s > 0.25 ? 0x998047 : 0x467367;
  };
  const seaMoss = (x, y, z) => {
    const w = Math.sin(x * 0.2 + z * 0.22) * 0.5 + 0.5;
    return w > 0.6 ? 0x557544 : w > 0.25 ? 0x385231 : 0x283a24;
  };
  const shingleSand = (x, y, z) => {
    const n = hash2(Math.floor(x / 2), Math.floor(z / 2), 557);
    return n > 0.6 ? 0xb5ab96 : n > 0.25 ? 0x948c7c : 0x736f65;
  };
  const seaGlass = (x, y, z) => ((x + y + z) & 1) === 0 ? 0x89d6cc : 0x54a8a2;

  // ---------------------------------------------------------------------------
  // 1. Craggy Coastal Cliffstone Base & Shingle Apron (exact 5.40m x 5.40m)
  // ---------------------------------------------------------------------------
  const minX = cx - 54;
  const maxX = cx + 53;
  const minZ = cz - 54;
  const maxZ = cz + 53;

  for (let z = minZ; z <= maxZ; z += 1) {
    for (let x = minX; x <= maxX; x += 1) {
      const dx = x - cx;
      const dz = z - cz;
      const dist = Math.hypot(dx, dz);
      const ang = Math.atan2(dz, dx);
      const rockEdge = 46 + Math.sin(ang * 6.0) * 4.5 + Math.cos(ang * 11.0) * 2.5;
      const keepCardinal = (Math.abs(dx) >= 50 && Math.abs(dz) <= 7) || (Math.abs(dz) >= 50 && Math.abs(dx) <= 7);
      if (!keepCardinal && dist > rockEdge) continue;

      const cragH = dist < 34
        ? 8 + Math.round(Math.max(0, 1 - dist / 34) * 8)
        : Math.max(1, Math.round(6.5 * (1 - clamp((dist - 34) / Math.max(8, rockEdge - 34), 0, 1)) + Math.sin(ang * 7.0) * 1.4));

      for (let y = 0; y <= cragH; y += 1) {
        if (y === cragH && dist > 38 && hash2(x, z, 563) > 0.55) {
          g.set(x, y, z, shingleSand(x, y, z), 'sand');
        } else if (y === cragH && dist > 32 && hash2(x, z, 569) > 0.68) {
          g.set(x, y, z, seaMoss(x, y, z), 'foliage');
        } else if (dist > 34 && y < 3) {
          g.set(x, y, z, darkSlateCore(x, y, z), 'stone');
        } else {
          g.set(x, y, z, Math.abs(dx) > Math.abs(dz) ? cliffStoneZY(x, y, z) : cliffStoneXY(x, y, z), 'stone');
        }
      }
    }
  }

  // Natural coastal cliff crag lobes blending exact 5.40m x 5.40m footprint (2 vox thick!)
  for (const [bx, bz, wx, wz] of [
    [minX + 8, cz, 7.2, 8.6],
    [maxX - 8, cz, 7.2, 8.6],
    [cx, minZ + 8, 8.6, 7.2],
    [cx, maxZ - 8, 8.6, 7.2],
  ]) {
    g.ellipsoid(bx, 1, bz, wx, 2.5, wz, cliffStoneXY, 'stone');
    g.ellipsoid(bx, 0, bz, wx * 0.92, 1.5, wz * 0.92, darkSlateCore, 'stone');
    g.ellipsoid(bx, 2, bz, wx * 0.6, 1.1, wz * 0.6, shingleSand, 'sand');
  }
  g.box(minX, 0, cz - 2, minX + 4, 1, cz + 2, darkSlateCore, 'stone');
  g.box(maxX - 4, 0, cz - 2, maxX, 1, cz + 2, darkSlateCore, 'stone');
  g.box(cx - 2, 0, minZ, cx + 2, 1, minZ + 4, darkSlateCore, 'stone');
  g.box(cx - 2, 0, maxZ - 4, cx + 2, 1, maxZ, darkSlateCore, 'stone');

  // Solid ground interior beacon chamber floor (weathered damp slate with dust & moss) at y = 16..18
  for (let dz = -26; dz <= 26; dz += 1) {
    for (let dx = -26; dx <= 26; dx += 1) {
      if (Math.hypot(dx, dz) <= 25.5) {
        g.box(cx + dx, 8, cz + dz, cx + dx, 17, cz + dz, darkSlateCore, 'stone');
        const dust = hash2(Math.floor(dx / 3), Math.floor(dz / 3), 587);
        const col = dust > 0.72 && dx + dz > 2
          ? shingleSand(cx + dx, 18, cz + dz)
          : dust < 0.22
            ? seaMoss(cx + dx, 18, cz + dz)
            : shadeColorHex(cliffStoneXY(cx + dx, 18, cz + dz), 1.12);
        const mat = dust > 0.72 && dx + dz > 2 ? 'sand' : dust < 0.22 ? 'foliage' : 'ashlar';
        g.set(cx + dx, 18, cz + dz, col, mat);
      }
    }
  }

  // Dark mossy rubble steps curving up landward (-X, +Z) side to open threshold doorway!
  for (let i = 0; i < 9; i += 1) {
    const stepY = 2 + i * 2;
    const t = i / 8;
    const a = Math.PI * 0.88 - t * 0.30; // Sweeps smoothly toward +0.58*PI front-west door!
    const r = 44 - t * 14;
    const sx = Math.round(cx + Math.cos(a) * r);
    const sz = Math.round(cz + Math.sin(a) * r);
    // Solid stone riser backing straight to y = 0 (zero floating steps)
    g.box(sx - 5, 0, sz - 5, sx + 5, stepY, sz + 5, cliffStoneXY, 'stone');
    g.box(sx - 4, stepY, sz - 4, sx + 4, stepY + 1, sz + 4, i % 3 === 0 ? saltBeaconXZ : darkSlateCore, i % 3 === 0 ? 'ashlar' : 'stone');
    if (i % 2 === 1) {
      g.ellipsoid(sx - 4, stepY + 1, sz + 3, 2.5, 1.0, 2.2, seaMoss, 'foliage');
    }
  }

  // ---------------------------------------------------------------------------
  // 2. Storm-Shattered Lighthouse Shaft (y = 14..118)
  // ---------------------------------------------------------------------------
  for (let y = 14; y <= 118; y += 1) {
    const rOut = beaconOuterR(y);
    const wallThick = y < 48 ? 6.2 : y < 96 ? 5.2 : 4.8;
    const rIn = rOut - wallThick;
    const isWhiteBand = (y >= 40 && y <= 55) || (y >= 78 && y <= 92);
    const isGallery = y >= 109 && y <= 117;
    const ir = Math.ceil(rOut + 2);

    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const dist = Math.hypot(dx, dz);
        if (dist > rOut || dist < rIn) continue;
        const ang = Math.atan2(dz, dx);
        const capY = beaconShearTopY(ang);
        if (y > capY) continue;

        // Open threshold doorway on landward southwest face (+0.58*PI)
        const doorDiff = Math.abs(angleDiff(ang, Math.PI * 0.58));
        if (doorDiff < 0.24 && y >= 19 && y <= 52 - Math.pow(doorDiff / 0.24, 2) * 8) continue;

        // Narrow recessed maritime embrasure windows on intact rear-north face
        let inWindow = false;
        for (const wa of [-Math.PI * 0.86, -Math.PI * 0.35]) {
          if (Math.abs(angleDiff(ang, wa)) < 0.09 && ((y >= 45 && y <= 56) || (y >= 82 && y <= 92))) {
            inWindow = true;
          }
        }
        if (inWindow) continue;

        const isFracture = y >= capY - 3 && capY < 115;
        const isInterior = dist < rIn + 1.4;
        const useZY = Math.abs(dx) > Math.abs(dz);

        if (isGallery && dist > rOut - 1.5 && y <= 112) {
          // Corbeled coastal stone machicolations supporting gallery ring
          if (Math.cos(ang * 14) < -0.1) continue;
        }

        if (isFracture) {
          g.set(cx + dx, y, cz + dz, darkSlateCore(cx + dx, y, cz + dz), 'stone');
        } else if (isInterior) {
          g.set(cx + dx, y, cz + dz, shadeColorHex(darkSlateCore(cx + dx, y, cz + dz), 0.72), 'stone');
        } else if (isGallery) {
          g.set(cx + dx, y, cz + dz, saltBeaconXZ(cx + dx, y, cz + dz), 'ashlar');
        } else if (isWhiteBand) {
          g.set(cx + dx, y, cz + dz, saltBeaconXY(cx + dx, y, cz + dz), 'ashlar');
        } else {
          g.set(cx + dx, y, cz + dz, useZY ? cliffStoneZY(cx + dx, y, cz + dz) : cliffStoneXY(cx + dx, y, cz + dz), 'stone');
        }
      }
    }
  }

  // Battered corner pilaster ribs hugging intact north/west beacon flanks
  for (const pa of [-Math.PI * 0.96, -Math.PI * 0.62, -Math.PI * 0.25]) {
    for (let y = 16; y <= 108; y += 1) {
      const r = beaconOuterR(y) + 0.6;
      const px = Math.round(cx + Math.cos(pa) * r);
      const pz = Math.round(cz + Math.sin(pa) * r);
      g.box(px - 1, y, pz - 1, px + 1, y, pz + 1, y % 16 < 2 ? saltBeaconXZ : cliffStoneXY, y % 16 < 2 ? 'ashlar' : 'stone');
    }
  }

  // ---------------------------------------------------------------------------
  // 3. Exposed Charred Timber Floor Joists, Plank Remnants & Broken Ladder
  // ---------------------------------------------------------------------------
  const joistTiers = [
    { y: 44, count: 4, startAng: -Math.PI * 0.95, spread: 1.05, reach: 31 },
    { y: 72, count: 4, startAng: -Math.PI * 0.88, spread: 0.95, reach: 26 },
    { y: 98, count: 3, startAng: -Math.PI * 0.82, spread: 0.78, reach: 23 },
  ];

  for (let ti = 0; ti < joistTiers.length; ti += 1) {
    const tier = joistTiers[ti];
    for (let ji = 0; ji < tier.count; ji += 1) {
      const a = tier.startAng + ji * (tier.spread / Math.max(1, tier.count - 1));
      const rWall = beaconOuterR(tier.y) - 2.0;
      const x0 = cx + Math.cos(a) * rWall;
      const z0 = cz + Math.sin(a) * rWall;
      // Beams project across the hollowed tower shaft and snap jaggedly into the open breach!
      const len = tier.reach + (ji % 2 === 0 ? 5 : -3);
      const droop = (ji === 1 && ti === 1) ? -4.5 : -1.5;
      const x1 = x0 - Math.cos(a) * len;
      const z1 = z0 - Math.sin(a) * len;
      drawLine6(g, x0, tier.y, z0, x1, tier.y + droop, z1, charredTimber, 'timber', 1.45);
      // Pale splintered ash-tan endgrain break on snapped seaward tip!
      g.box(Math.round(x1) - 1, Math.round(tier.y + droop) - 1, Math.round(z1) - 1, Math.round(x1) + 1, Math.round(tier.y + droop) + 1, Math.round(z1) + 1, splinterEnd, 'endgrain');
    }

    // Partial blackened floorboard decking resting squarely across intact rear joists
    if (ti < 2) {
      for (let dz = -20; dz <= 6; dz += 1) {
        for (let dx = -22; dx <= 4; dx += 1) {
          const dist = Math.hypot(dx, dz);
          const ang = Math.atan2(dz, dx);
          if (dist > beaconOuterR(tier.y) - 3.5) continue;
          if (dx + dz > -10 + (ti === 0 ? 4 : -4) + Math.sin(dz * 0.45) * 3.5) continue;
          if (beaconShearTopY(ang) < tier.y + 4) continue;
          g.set(cx + dx, tier.y + 2, cz + dz, charredTimber(cx + dx, tier.y + 2, cz + dz), 'timber');
          g.set(cx + dx, tier.y + 1, cz + dz, charredTimber(cx + dx, tier.y + 1, cz + dz), 'timber');
        }
      }
    }
  }

  // Charred wooden ladder stub anchored vertically against the intact NW interior wall
  const ladA = -Math.PI * 0.72;
  const ladBaseX = cx + Math.cos(ladA) * 19.5;
  const ladBaseZ = cz + Math.sin(ladA) * 19.5;
  const tX = -Math.sin(ladA) * 3.2;
  const tZ = Math.cos(ladA) * 3.2;
  drawLine6(g, ladBaseX - tX, 18, ladBaseZ - tZ, ladBaseX - tX, 76, ladBaseZ - tZ, charredTimber, 'timber', 0.8);
  drawLine6(g, ladBaseX + tX, 18, ladBaseZ + tZ, ladBaseX + tX, 68, ladBaseZ + tZ, charredTimber, 'timber', 0.8);
  for (let ry = 24; ry <= 66; ry += 7) {
    drawLine6(g, ladBaseX - tX, ry, ladBaseZ - tZ, ladBaseX + tX, ry, ladBaseZ + tZ, charredTimber, 'timber', 0.65);
  }

  // Fallen charred roof beam wedged diagonally among dark seaward cliff rubble
  drawLine6(g, cx + 16, 4, cz + 26, cx + 38, 18, cz + 14, charredTimber, 'timber', 1.5);
  g.box(cx + 37, 17, cz + 13, cx + 39, 19, cz + 15, splinterEnd, 'endgrain');

  // ---------------------------------------------------------------------------
  // 4. Gallery Floor, Railing, Corroded Iron Lantern-House Crown Ribs (7.60m!)
  // ---------------------------------------------------------------------------
  // Intact rear-west gallery watch deck (y = 115..118)
  for (let dz = -28; dz <= 28; dz += 1) {
    for (let dx = -28; dx <= 28; dx += 1) {
      const dist = Math.hypot(dx, dz);
      const ang = Math.atan2(dz, dx);
      if (dist > 27.5) continue;
      if (beaconShearTopY(ang) < 112 && dist > 14) continue;
      if (dx + dz > 14) continue;
      g.set(cx + dx, 116, cz + dz, darkSlateCore(cx + dx, 116, cz + dz), 'stone');
      g.set(cx + dx, 117, cz + dz, saltBeaconXZ(cx + dx, 117, cz + dz), 'ashlar');
    }
  }

  // Partial corroded forged-iron parapet railing along intact gallery rim
  let prevPost = null;
  for (let a = -Math.PI * 1.25; a <= -Math.PI * 0.14; a += 0.18) {
    const rx = Math.round(cx + Math.cos(a) * 25.5);
    const rz = Math.round(cz + Math.sin(a) * 25.5);
    drawLine6(g, rx, 117, rz, rx, 129, rz, forgedIron, 'forged_metal', 0.85);
    if (prevPost) {
      drawLine6(g, prevPost[0], 128, prevPost[1], rx, 128, rz, rustIron, 'iron', 0.75);
      drawLine6(g, prevPost[0], 122, prevPost[1], rx, 122, rz, rustIron, 'iron', 0.65);
    }
    prevPost = [rx, rz];
  }

  // Empty weathered oxidized brass brazier pedestal anchored cleanly at gallery center (zero static fluid!)
  g.box(cx - 5, 117, cz - 5, cx + 5, 121, cz + 5, darkSlateCore, 'stone');
  g.box(cx - 3, 122, cz - 3, cx + 3, 124, cz + 3, forgedIron, 'forged_metal');
  g.ellipsoid(cx, 126, cz, 6.2, 2.4, 6.2, verdigrisBrass, 'brass');
  g.clearBox(cx - 4, 126, cz - 4, cx + 4, 128, cz + 4);
  g.box(cx - 3, 125, cz - 3, cx + 3, 125, cz + 3, darkSlateCore, 'stone'); // Dry cold ash basin floor

  // 6 Corroded Iron Lantern-House Crown Ribs (4 intact arching to tilted cupola ring, 2 snapped!)
  const crownBaseR = 17.5;
  const crownTopY = 143;
  const ribAngles = [
    { a: -Math.PI * 0.98, intact: true },
    { a: -Math.PI * 0.68, intact: true },
    { a: -Math.PI * 0.36, intact: true },
    { a: Math.PI * 0.80, intact: true },
    { a: -Math.PI * 0.22, intact: false }, // Bent snapped seaward rib on guaranteed-solid NE rim!
    { a: Math.PI * 0.66, intact: false },  // Short jagged snapped stub on SW breach rim!
  ];

  // Solid base ring grounding every iron rib securely onto intact gallery deck y = 117
  for (let a = -Math.PI * 1.28; a <= -Math.PI * 0.16; a += 0.04) {
    const bx = Math.round(cx + Math.cos(a) * crownBaseR);
    const bz = Math.round(cz + Math.sin(a) * crownBaseR);
    g.box(bx - 1, 117, bz - 1, bx + 1, 120, bz + 1, forgedIron, 'forged_metal');
  }
  for (let a = Math.PI * 0.62; a <= Math.PI * 1.02; a += 0.04) {
    const bx = Math.round(cx + Math.cos(a) * crownBaseR);
    const bz = Math.round(cz + Math.sin(a) * crownBaseR);
    g.box(bx - 1, 117, bz - 1, bx + 1, 120, bz + 1, forgedIron, 'forged_metal');
  }
  // Weld snapped breach-rim ribs with iron corbel brackets straight into intact masonry wall (capY=118!)
  for (const rib of ribAngles) {
    if (!rib.intact) {
      const rx = cx + Math.cos(rib.a) * crownBaseR;
      const rz = cz + Math.sin(rib.a) * crownBaseR;
      const wallA = rib.a < 0 ? -Math.PI * 0.36 : Math.PI * 0.82;
      const wx = cx + Math.cos(wallA) * 20.5;
      const wz = cz + Math.sin(wallA) * 20.5;
      drawLine6(g, wx, 112, wz, rx, 118, rz, forgedIron, 'forged_metal', 1.35);
      drawLine6(g, wx, 117, wz, rx, 118, rz, forgedIron, 'forged_metal', 1.15);
      g.box(Math.round(rx) - 1, 116, Math.round(rz) - 1, Math.round(rx) + 1, 120, Math.round(rz) + 1, forgedIron, 'forged_metal');
    }
  }

  for (let ri = 0; ri < ribAngles.length; ri += 1) {
    const rib = ribAngles[ri];
    const maxT = rib.intact ? 1.0 : ri === 4 ? 0.62 : 0.36;
    const steps = 16;
    let prev = null;
    for (let s = 0; s <= steps; s += 1) {
      const t = (s / steps) * maxT;
      // Graceful ogee lantern dome curve (plus seaward bend distortion on broken rib #4)
      const bend = !rib.intact && ri === 4 ? Math.pow(t, 2) * 8.5 : 0;
      const r = t < 0.55
        ? crownBaseR + bend
        : crownBaseR * Math.cos(((t - 0.55) / 0.45) * (Math.PI * 0.42)) + bend;
      const px = cx + Math.cos(rib.a) * r;
      const py = 118 + t * (crownTopY - 118);
      const pz = cz + Math.sin(rib.a) * r;
      if (prev) {
        drawLine6(g, prev[0], prev[1], prev[2], px, py, pz, s % 3 === 0 ? forgedIron : rustIron, 'iron', 1.1);
      }
      prev = [px, py, pz];
    }
  }

  // Surviving cracked translucent sea-green glass shards clamped inside intact rear-west mullions
  for (let s = 0; s < 2; s += 1) {
    const a0 = s === 0 ? -Math.PI * 0.96 : -Math.PI * 0.66;
    const a1 = s === 0 ? -Math.PI * 0.70 : -Math.PI * 0.38;
    const yMax = s === 0 ? 131 : 128;
    for (let y = 120; y <= yMax; y += 1) {
      const t = (y - 120) / (yMax - 120);
      const aEnd = a0 + (a1 - a0) * (1 - t * 0.42);
      for (let a = a0 + 0.05; a <= aEnd; a += 0.05) {
        const gx = Math.round(cx + Math.cos(a) * crownBaseR);
        const gz = Math.round(cz + Math.sin(a) * crownBaseR);
        g.set(gx, y, gz, seaGlass(gx, y, gz), 'glass');
      }
    }
  }

  // Horizontal corroded iron lantern ring + tilted weathered cupola crown & storm-vane finial -> exact y = 151 (7.60m!)
  const cupolaR = Math.cos(Math.PI * 0.42) * crownBaseR;
  for (let a = -Math.PI * 1.1; a <= Math.PI * 0.8; a += 0.07) {
    const ox = Math.round(cx + Math.cos(a) * cupolaR);
    const oz = Math.round(cz + Math.sin(a) * cupolaR);
    drawLine6(g, ox, crownTopY - 1, oz, ox, crownTopY + 1, oz, verdigrisBrass, 'brass', 0.95);
    // Bridge cupola ring directly onto intact apex ribs
    if (a < -Math.PI * 0.3 || a > Math.PI * 0.55) {
      drawLine6(g, ox, crownTopY, oz, cx - 2, crownTopY + 2, cz - 2, rustIron, 'iron', 0.85);
    }
  }
  // Crooked lightning-bent brass wind-vane finial crowning exact y = 151 (7.60m!)
  drawLine6(g, cx - 2, crownTopY + 1, cz - 2, cx - 1, 149, cz - 1, forgedIron, 'forged_metal', 0.85);
  drawLine6(g, cx - 1, 149, cz - 1, cx, 151, cz, verdigrisBrass, 'brass', 0.75);
  drawLine6(g, cx - 5, 148, cz - 1, cx + 4, 149, cz - 1, verdigrisBrass, 'brass', 0.55);

  // Fallen coastal cliff boulders & mossy rubble around seaward breach base
  const rocks = [
    [cx + 30, 3, cz + 30, 6.2, 4.0, 5.4],
    [cx + 40, 2, cz + 18, 5.0, 3.0, 4.5],
    [cx + 18, 3, cz + 38, 4.8, 3.2, 4.4],
    [cx - 38, 3, cz - 24, 5.6, 3.6, 4.8],
    [cx + 34, 2, cz - 28, 4.4, 2.8, 4.0],
  ];
  for (const [rx, ry, rz, wx, wy, wz] of rocks) {
    g.ellipsoid(rx, ry, rz, wx, wy, wz, cliffStoneXY, 'stone');
    g.ellipsoid(rx, 0, rz, wx * 0.9, 1.8, wz * 0.9, darkSlateCore, 'stone');
    g.ellipsoid(rx, ry + wy * 0.65, rz, wx * 0.6, 1.3, wz * 0.6, seaMoss, 'foliage');
  }

  return g;
}

/**
 * Walkable SurfaceSpan metadata describing the mossy rubble steps, entry chamber, charred floor deck, and gallery rim.
 */
export function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_rubble_steps`,
      minX: -2.2,
      maxX: -0.9,
      minZ: 1.0,
      maxZ: 2.3,
      topY: 0.9,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'stone',
    }),
    Object.freeze({
      id: `span_${entryId}_ground_chamber`,
      minX: -1.1,
      maxX: 1.1,
      minZ: -1.1,
      maxZ: 1.1,
      topY: 0.95,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_charred_deck_mid`,
      minX: -1.0,
      maxX: 0.1,
      minZ: -1.0,
      maxZ: 0.1,
      topY: 2.3,
      bottomY: 2.2,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'timber',
    }),
    Object.freeze({
      id: `span_${entryId}_gallery_deck`,
      minX: -1.3,
      maxX: 0.2,
      minZ: -1.3,
      maxZ: 0.2,
      topY: 5.9,
      bottomY: 5.75,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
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
  name: '海岸风暴断碎灯塔',
  nameEn: 'Coastal Broken Beacon Tower',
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
