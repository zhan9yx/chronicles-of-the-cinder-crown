/**
 * @file src/content/packs/settlement_layouts/ancient_overworld_ruins/ruin_steppe_crumbled_watch_minaret.js
 * Steppe Crumbled Signal Watch Minaret (`wind_grassland` / `steppe_windgrass_plateau` / `steppe_grassland`).
 *
 * Sculpted at VS = 0.05m (20 voxels per meter, 5.20m x 5.20m x 7.80m tall):
 * - Weathered river-cobble foundation apron & wind-drifted ochre sand plinth anchored at y = 0
 * - Half-collapsed tapering ochre-sandstone minaret watchtower with horizontal steppe strata bands,
 *   arrow-slit lancets, geometric carved chevron frieze & corbeled muqarnas gallery cornice
 * - Dramatic front-east (+X, +Z) vertical split collapse revealing a central cylindrical sandstone
 *   newel core, winding cantilevered stone spiral stair treads & splintered timber joist stubs
 * - Cascading masonry scree & fallen arch voussoirs spilling out through the breached portal
 * - Fluttering crimson-saffron nomad prayer cord strung from an iron cornice anchor ring down to a
 *   grounded weathered timber wind-staff in the eastern scree (plus a short upper balcony prayer cord)
 * - Intact west-north parapet merlons crowned with a tarnished brass crescent steppe signal finial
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

export const entryId = 'ruin_steppe_crumbled_watch_minaret';
export const VOXEL_SIZE_METERS = 0.05;
export const BIOME_ID = 'steppe_windgrass_plateau';
export const ATLAS_BELT_ID = 'wind_grassland';
export const POLITY_ID = 'neutral_steppe_nomad_khanate';

export const MATERIAL_KEYS = Object.freeze([
  'ashlar',
  'stone',
  'sand',
  'soil',
  'timber',
  'fabric',
  'silk',
  'brass',
  'iron',
  'foliage',
]);

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function hash2(x, z, seed = 37) {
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

function drawLine6(g, x0, y0, z0, x1, y1, z1, colorOrFn, matKey, radius = 0.7) {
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

/**
 * Outer masonry radius of the tapered ochre-sandstone watchtower at height y.
 */
function towerOuterR(y) {
  if (y < 14) return 31;
  if (y < 22) return 30 - (y - 14) * 0.4;
  if (y < 110) return 27 - ((y - 22) / 88) * 6.0;
  if (y < 118) return 21 + (y - 110) * 0.75; // Corbeled balcony flare
  return 21;
}

/**
 * Intact height cap around the tower circumference (collapses diagonally open toward +X/+Z).
 */
function breachTopY(ang) {
  // Collapse center faces southeast (+0.26 * PI) so camera sees straight into spiral stairs!
  const collapseCenter = Math.PI * 0.28;
  const d = Math.abs(angleDiff(ang, collapseCenter));
  const jag = Math.sin(ang * 9.0) * 6.5 + Math.cos(ang * 15.0) * 3.8;
  if (d < 0.72) {
    return 14 + Math.max(0, Math.round(Math.sin(ang * 13.0) * 4.5));
  }
  if (d < 1.55) {
    const t = (d - 0.72) / 0.83;
    return Math.round(22 + Math.pow(t, 1.15) * 104 + jag);
  }
  if (d < 2.15) {
    const t = (d - 1.55) / 0.60;
    return Math.round(126 + t * 18 + jag * 0.45);
  }
  return 144;
}

function buildGrid() {
  const dimX = 120;
  const dimY = 164;
  const dimZ = 120;
  const cx = 60;
  const cz = 60;

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  // Coherent ochre-sandstone, desert terracotta band, river cobble, steppe sand & cloth painters
  const sandAshlarXY = (x, y, z) => {
    const strata = Math.sin(y * 0.14) * 0.04;
    const base = dressedBlockColor(x, y, z, {
      baseHex: 0xc99c66,
      plane: 'xy',
      courseH: 6,
      blockW: 11,
      mortarHex: 0x87623d,
      variation: 0.09,
      seed: 131,
    });
    return shadeColorHex(base, 1.0 + strata);
  };
  const sandAshlarZY = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0xbf915c,
    plane: 'zy',
    courseH: 6,
    blockW: 11,
    mortarHex: 0x7e5a37,
    variation: 0.09,
    seed: 137,
  });
  const sandAshlarXZ = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0xd1a771,
    plane: 'xz',
    blockW: 9,
    blockD: 9,
    mortarHex: 0x8f6b43,
    variation: 0.08,
    seed: 139,
  });
  const terracottaBand = paint('ashlar', 0xa65336, { plane: 'xy', courseH: 4, blockW: 8, mortar: true, variance: 0.07 });
  const warmBuffTrim = paint('ashlar', 0xddc292, { plane: 'xz', blockW: 7, blockD: 7, mortar: true, variance: 0.06 });
  const riverCobble = (x, y, z) => {
    const cellX = Math.floor(x / 5);
    const cellZ = Math.floor(z / 5);
    const cellY = Math.floor(y / 4);
    const n = hash2(cellX + cellY * 7, cellZ - cellY * 5, 191);
    const tone = n > 0.68 ? 0x8e887f : n > 0.36 ? 0x726e68 : 0x5d5a55;
    const isJoint = (x % 5 === 0 && z % 5 < 3) || (y % 4 === 0 && n > 0.5);
    return isJoint ? 0x615241 : shadeColorHex(tone, 0.94 + n * 0.14);
  };
  const coreRubble = (x, y, z) => {
    const n = hash2(Math.floor(x / 3), Math.floor(z / 3) + Math.floor(y / 3) * 11, 211);
    return n > 0.55 ? 0x9c764e : n > 0.25 ? 0x7c5f41 : 0x685745;
  };
  const desertSand = (x, y, z) => {
    const ripple = Math.sin(x * 0.22 + z * 0.11 + Math.cos(z * 0.18) * 1.4) * 0.5 + 0.5;
    return lerpColorHex(0xb89260, 0xd8ba86, ripple * 0.72 + (y < 4 ? 0.1 : 0.24));
  };
  const drySoil = paint('plaster', 0x6e5438, { plane: 'xz', variance: 0.08 });
  const sunTimber = paint('timber', 0x63452d, { plane: 'xy', plankW: 2, plankLen: 14, variance: 0.09 });
  const agedBrass = paint('metal', 0xd1a345, { variance: 0.07 });
  const darkIron = paint('metal', 0x3a3734, { variance: 0.07 });
  const ropeColor = (x, y, z) => ((x + y + z) & 1) === 0 ? 0x9c7c52 : 0x7c5f3b;
  const steppeGrass = (x, y, z) => {
    const w = Math.sin(x * 0.28 + z * 0.24) * 0.5 + 0.5;
    if (y > 4 && w > 0.55) return 0xa89b4b;
    if (w > 0.35) return 0x6c7c3d;
    return 0x4c5a2c;
  };

  // ---------------------------------------------------------------------------
  // 1. River-Cobble Foundation Apron & Wind-Drifted Ochre Sand Plinth (5.20m x 5.20m)
  // ---------------------------------------------------------------------------
  const minFootX = cx - 52;
  const maxFootX = cx + 51;
  const minFootZ = cz - 52;
  const maxFootZ = cz + 51;

  for (let z = minFootZ; z <= maxFootZ; z += 1) {
    for (let x = minFootX; x <= maxFootX; x += 1) {
      const dx = x - cx;
      const dz = z - cz;
      const dist = Math.hypot(dx, dz);
      const ang = Math.atan2(dz, dx);
      // Slightly oval scree bulge toward southeast (+X, +Z) breach
      const seBulge = Math.max(0, Math.cos(angleDiff(ang, Math.PI * 0.25))) * 10;
      const edgeLimit = 44 + seBulge + Math.sin(ang * 5.0) * 3.5;
      const keepCardinal = (Math.abs(dx) >= 48 && Math.abs(dz) <= 7) || (Math.abs(dz) >= 48 && Math.abs(dx) <= 7);
      if (!keepCardinal && dist > edgeLimit) continue;

      const moundH = dist < 32
        ? 4
        : Math.max(1, Math.round(3.6 * (1 - clamp((dist - 32) / Math.max(8, edgeLimit - 32), 0, 1)) + Math.sin(dx * 0.14) * 0.6));

      for (let y = 0; y <= moundH; y += 1) {
        if (y === 0) {
          g.set(x, y, z, dist < 36 ? riverCobble(x, y, z) : drySoil(x, y, z), dist < 36 ? 'stone' : 'soil');
        } else if (dist < 33) {
          g.set(x, y, z, y === moundH ? sandAshlarXZ(x, y, z) : riverCobble(x, y, z), y === moundH ? 'ashlar' : 'stone');
        } else if (y === moundH && dist > 35) {
          g.set(x, y, z, desertSand(x, y, z), 'sand');
        } else {
          g.set(x, y, z, riverCobble(x, y, z), 'stone');
        }
      }
    }
  }

  // Blend outer cardinal lobes seamlessly into 5.20m x 5.20m steppe scree footprint (2 vox thick!)
  for (const [bx, bz, wx, wz] of [
    [minFootX + 8, cz, 7.2, 8.2],
    [maxFootX - 8, cz, 7.2, 8.2],
    [cx, minFootZ + 8, 8.2, 7.2],
    [cx, maxFootZ - 8, 8.2, 7.2],
  ]) {
    g.ellipsoid(bx, 0, bz, wx, 1.8, wz, riverCobble, 'stone');
    g.ellipsoid(bx, 1, bz, wx * 0.78, 1.2, wz * 0.78, desertSand, 'sand');
  }
  g.box(minFootX, 0, cz - 2, minFootX + 4, 1, cz + 2, riverCobble, 'stone');
  g.box(maxFootX - 4, 0, cz - 2, maxFootX, 1, cz + 2, riverCobble, 'stone');
  g.box(cx - 2, 0, minFootZ, cx + 2, 1, minFootZ + 4, riverCobble, 'stone');
  g.box(cx - 2, 0, maxFootZ - 4, cx + 2, 1, maxFootZ, riverCobble, 'stone');

  // Stepped battered river-cobble plinth base ringing the minaret (y = 4..16)
  for (let y = 4; y <= 15; y += 1) {
    const rOut = y < 9 ? 34 : y < 13 ? 32 : 30.5;
    const rIn = y < 6 ? 0 : 21.5;
    const ir = Math.ceil(rOut);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const dist = Math.hypot(dx, dz);
        if (dist > rOut) continue;
        const ang = Math.atan2(dz, dx);
        // Carve crisp wide doorway notch on southwest-front (+Z) leading directly onto stairs
        const inDoor = Math.abs(angleDiff(ang, Math.PI * 0.56)) < 0.25 && y >= 5 && dist > 18;
        if (inDoor) continue;
        if (dist < rIn && y >= 6) continue;
        const isLedge = y === 8 || y === 12 || y === 15;
        g.set(
          cx + dx,
          y,
          cz + dz,
          isLedge ? warmBuffTrim(cx + dx, y, cz + dz) : riverCobble(cx + dx, y, cz + dz),
          isLedge ? 'ashlar' : 'stone'
        );
      }
    }
  }

  // Ground interior flagstones inside tower cavity at y = 4..5
  for (let dz = -23; dz <= 23; dz += 1) {
    for (let dx = -23; dx <= 23; dx += 1) {
      if (Math.hypot(dx, dz) <= 22.5) {
        g.set(cx + dx, 4, cz + dz, riverCobble(cx + dx, 4, cz + dz), 'stone');
        g.set(cx + dx, 5, cz + dz, sandAshlarXZ(cx + dx, 5, cz + dz), 'ashlar');
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 2. Half-Collapsed Ochre-Sandstone Minaret Shaft (y = 14..148)
  // ---------------------------------------------------------------------------
  for (let y = 14; y <= 144; y += 1) {
    const rOut = towerOuterR(y);
    const wallThick = y < 48 ? 6.0 : y < 96 ? 5.2 : 4.6;
    const rIn = rOut - wallThick;
    const isBand = (y >= 34 && y <= 37) || (y >= 68 && y <= 71) || (y >= 98 && y <= 101);
    const isChevron = (y >= 51 && y <= 55) || (y >= 83 && y <= 87);
    const isCornice = y >= 111 && y <= 118;
    const ir = Math.ceil(rOut + 2);

    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const dist = Math.hypot(dx, dz);
        if (dist > rOut || dist < rIn) continue;
        const ang = Math.atan2(dz, dx);
        const capY = breachTopY(ang);
        if (y > capY) continue;

        // Carve recessed doorway opening on south-west front (+0.56*PI) up to y = 46 (2.05m clear)
        const doorAngDiff = Math.abs(angleDiff(ang, Math.PI * 0.56));
        const archTop = 44 - Math.pow(doorAngDiff / 0.25, 2) * 8;
        if (doorAngDiff < 0.25 && y >= 6 && y <= archTop && capY > 18) continue;

        // Carve narrow arrow-slit lancets on intact west & north faces
        let inSlit = false;
        for (const slitA of [-Math.PI * 0.92, -Math.PI * 0.45, Math.PI * 0.92]) {
          const sd = Math.abs(angleDiff(ang, slitA));
          if (sd < 0.065 && ((y >= 40 && y <= 52) || (y >= 74 && y <= 86))) {
            inSlit = true;
          }
        }
        if (inSlit) continue;

        const isFractureEdge = y >= capY - 3 && capY < 140;
        const isInterior = dist < rIn + 1.4;
        const useZY = Math.abs(dx) > Math.abs(dz);

        // Corbeled muqarnas stalactite notches along balcony underside (y = 110..115)
        if (isCornice && dist > rOut - 1.5 && y <= 114) {
          const tooth = Math.cos(ang * 16 + (y % 2) * 0.4);
          if (tooth < -0.15) continue;
        }

        if (isFractureEdge) {
          g.set(cx + dx, y, cz + dz, coreRubble(cx + dx, y, cz + dz), 'stone');
        } else if (isBand && !isInterior) {
          g.set(cx + dx, y, cz + dz, terracottaBand(cx + dx, y, cz + dz), 'ashlar');
        } else if (isChevron && !isInterior && dist > rOut - 1.1) {
          const zig = Math.abs((((ang + Math.PI) / (Math.PI * 2)) * 20) % 1 - 0.5) * 2;
          if (Math.abs((y % 5) / 4 - zig) < 0.32) {
            g.set(cx + dx, y, cz + dz, warmBuffTrim(cx + dx, y, cz + dz), 'ashlar');
          } else {
            g.set(cx + dx, y, cz + dz, terracottaBand(cx + dx, y, cz + dz), 'ashlar');
          }
        } else if (isCornice) {
          g.set(cx + dx, y, cz + dz, warmBuffTrim(cx + dx, y, cz + dz), 'ashlar');
        } else if (isInterior) {
          g.set(cx + dx, y, cz + dz, shadeColorHex(coreRubble(cx + dx, y, cz + dz), 0.92), 'stone');
        } else {
          g.set(
            cx + dx,
            y,
            cz + dz,
            useZY ? sandAshlarZY(cx + dx, y, cz + dz) : sandAshlarXY(cx + dx, y, cz + dz),
            'ashlar'
          );
        }
      }
    }
  }

  // Carved projecting doorway architrave & worn horseshoe arch surround (anchored solidly into shaft wall)
  for (let i = 0; i <= 24; i += 1) {
    const t = i / 24;
    const a = Math.PI * 0.56 - 0.28 + t * 0.56;
    const archY = Math.round(44 - Math.pow((t - 0.5) * 2, 2) * 8 + 1);
    const rWall = towerOuterR(archY);
    const axIn = cx + Math.cos(a) * (rWall - 3.5);
    const axOut = cx + Math.cos(a) * (rWall + 0.8);
    const azIn = cz + Math.sin(a) * (rWall - 3.5);
    const azOut = cz + Math.sin(a) * (rWall + 0.8);
    if (archY <= breachTopY(a)) {
      drawLine6(g, axIn, archY, azIn, axOut, archY, azOut, i % 2 === 0 ? terracottaBand : warmBuffTrim, 'ashlar', 1.15);
      drawLine6(g, axOut, archY, azOut, axOut, archY + 2, azOut, i % 2 === 0 ? terracottaBand : warmBuffTrim, 'ashlar', 0.95);
    }
  }

  // Partial intact scalloped parapet merlons & tarnished brass crescent finial reaching exact y = 155 (7.80m!)
  const merlonAngles = [-Math.PI * 0.96, -Math.PI * 0.72, -Math.PI * 0.48, -Math.PI * 0.24, Math.PI * 0.80];
  for (let mi = 0; mi < merlonAngles.length; mi += 1) {
    const ma = merlonAngles[mi];
    if (breachTopY(ma) < 138) continue;
    for (let da = -0.09; da <= 0.09; da += 0.025) {
      const a = ma + da;
      const mx = Math.round(cx + Math.cos(a) * 19.5);
      const mz = Math.round(cz + Math.sin(a) * 19.5);
      const cap = Math.abs(da) < 0.04 ? 149 : 146;
      drawLine6(g, mx, 140, mz, mx, cap, mz, Math.abs(da) < 0.04 ? warmBuffTrim : sandAshlarXY, 'ashlar', 1.25);
    }
  }
  // Slender brass steppe signal spire + 6-connected crescent moon crest perched atop intact NW merlon -> exact y = 155!
  const spireAng = -Math.PI * 0.72;
  const spX = Math.round(cx + Math.cos(spireAng) * 19.5);
  const spZ = Math.round(cz + Math.sin(spireAng) * 19.5);
  drawLine6(g, spX, 145, spZ, spX, 154, spZ, agedBrass, 'brass', 0.85);
  // 6-connected crescent ring facing outward
  g.set(spX, 155, spZ, agedBrass(spX, 155, spZ), 'brass');
  g.set(spX - 1, 154, spZ, agedBrass(spX - 1, 154, spZ), 'brass');
  g.set(spX + 1, 154, spZ, agedBrass(spX + 1, 154, spZ), 'brass');
  g.set(spX - 2, 154, spZ, agedBrass(spX - 2, 154, spZ), 'brass');
  g.set(spX + 2, 154, spZ, agedBrass(spX + 2, 154, spZ), 'brass');
  g.set(spX - 2, 155, spZ, agedBrass(spX - 2, 155, spZ), 'brass');
  g.set(spX + 2, 155, spZ, agedBrass(spX + 2, 155, spZ), 'brass');

  // Balcony gallery floor slab tucked along intact west-north arc (y = 115..118)
  for (let dz = -27; dz <= 27; dz += 1) {
    for (let dx = -27; dx <= 27; dx += 1) {
      const dist = Math.hypot(dx, dz);
      const ang = Math.atan2(dz, dx);
      if (dist < 14 || dist > 26.5) continue;
      if (breachTopY(ang) < 118) continue;
      g.set(cx + dx, 116, cz + dz, warmBuffTrim(cx + dx, 116, cz + dz), 'ashlar');
      g.set(cx + dx, 117, cz + dz, sandAshlarXZ(cx + dx, 117, cz + dz), 'ashlar');
    }
  }

  // ---------------------------------------------------------------------------
  // 3. Central Sandstone Newel Core & Winding Cantilevered Spiral Stair Treads!
  // ---------------------------------------------------------------------------
  for (let y = 4; y <= 116; y += 1) {
    const r = y > 106 ? 4.2 + Math.sin(y * 0.9) * 0.6 : 5.4;
    const ir = Math.ceil(r);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        if (Math.hypot(dx, dz) > r) continue;
        const isCap = y > 113;
        g.set(
          cx + dx,
          y,
          cz + dz,
          isCap ? coreRubble(cx + dx, y, cz + dz) : sandAshlarXY(cx + dx, y, cz + dz),
          isCap ? 'stone' : 'ashlar'
        );
      }
    }
  }

  // 28 broad cantilevered stone stair treads spiraling upward from doorway (y = 6) to gallery (y = 109)
  const treadCount = 28;
  for (let i = 0; i < treadCount; i += 1) {
    const y = 6 + Math.round(i * 3.7);
    const aStart = Math.PI * 0.56 - i * 0.44;
    const span = 0.48;
    const maxR = Math.min(20.5, towerOuterR(y) - 3.2);
    // Keep top 2 treads slightly chipped for weathered authenticity
    const outerReach = i >= treadCount - 2 ? maxR - 3.5 : maxR;

    for (let a = aStart - span * 0.55; a <= aStart + span * 0.55; a += 0.045) {
      for (let r = 4.2; r <= outerReach; r += 0.7) {
        const px = Math.round(cx + Math.cos(a) * r);
        const pz = Math.round(cz + Math.sin(a) * r);
        // 3-vox thick cantilevered tread + soffit corbel underneath connecting directly into newel
        for (let ty = y - 2; ty <= y; ty += 1) {
          if (ty === y - 2 && r > outerReach * 0.72) continue;
          g.set(
            px,
            ty,
            pz,
            ty === y ? sandAshlarXZ(px, ty, pz) : coreRubble(px, ty, pz),
            ty === y ? 'ashlar' : 'stone'
          );
        }
      }
    }
  }

  // Splintered weathered timber cross-joist stubs jutting from intact interior wall sockets
  const joistHeights = [46, 78, 102];
  for (let ji = 0; ji < joistHeights.length; ji += 1) {
    const jy = joistHeights[ji];
    const baseAng = -Math.PI * 0.85 + ji * 0.32;
    const x0 = cx + Math.cos(baseAng) * 20;
    const z0 = cz + Math.sin(baseAng) * 20;
    const x1 = cx + Math.cos(baseAng) * 6;
    const z1 = cz + Math.sin(baseAng) * 6;
    drawLine6(g, x0, jy, z0, x1, jy - 0.5, z1, sunTimber, 'timber', 1.25);
  }

  // ---------------------------------------------------------------------------
  // 4. Collapsed Masonry Scree Fan & Fallen Arch Voussoirs (+X, +Z Breach)
  // ---------------------------------------------------------------------------
  const screeBlocks = [
    [cx + 26, 3, cz + 26, 5.4, 3.2, 4.6],
    [cx + 34, 2, cz + 18, 4.8, 2.8, 4.2],
    [cx + 22, 5, cz + 18, 4.6, 3.5, 4.4],
    [cx + 38, 2, cz + 32, 4.2, 2.4, 3.8],
    [cx + 16, 2, cz + 36, 4.5, 2.6, 4.0],
    [cx + 42, 1, cz + 10, 3.8, 2.0, 3.4],
    [cx + 30, 7, cz + 24, 3.2, 2.4, 3.0],
    [cx - 34, 2, cz + 30, 3.6, 2.2, 3.2],
    [cx - 38, 2, cz - 24, 4.0, 2.5, 3.6],
  ];
  for (let si = 0; si < screeBlocks.length; si += 1) {
    const [bx, by, bz, wx, wy, wz] = screeBlocks[si];
    g.ellipsoid(bx, by, bz, wx, wy, wz, si % 2 === 0 ? coreRubble : sandAshlarXY, si % 2 === 0 ? 'stone' : 'ashlar');
    // Ground every scree stone solidly down to y = 0
    g.ellipsoid(bx, Math.max(0, by - 2), bz, wx * 0.9, 1.8, wz * 0.9, riverCobble, 'stone');
  }
  // Distinct fallen dressed sandstone block & terracotta frieze fragment
  g.box(cx + 26, 2, cz + 34, cx + 35, 8, cz + 41, sandAshlarXY, 'ashlar');
  g.box(cx + 27, 8, cz + 35, cx + 34, 10, cz + 40, terracottaBand, 'ashlar');
  g.box(cx + 26, 0, cz + 34, cx + 35, 2, cz + 41, riverCobble, 'stone');

  // Dry steppe grass & sagebrush tufts sprouting around scree pockets
  const tufts = [
    [cx + 44, cz + 24], [cx + 22, cz + 44], [cx - 42, cz + 18],
    [cx - 32, cz - 38], [cx + 34, cz - 34], [cx - 18, cz + 42],
  ];
  for (const [tx, tz] of tufts) {
    for (let k = 0; k < 5; k += 1) {
      const a = (k / 5) * Math.PI * 2 + 0.3;
      const ex = tx + Math.cos(a) * 3.5;
      const ez = tz + Math.sin(a) * 3.5;
      drawLine6(g, tx, 2, tz, ex, 6 + (k % 2) * 2, ez, steppeGrass, 'foliage', 0.65);
    }
    g.ellipsoid(tx, 2, tz, 2.8, 1.4, 2.8, steppeGrass, 'foliage');
  }

  // ---------------------------------------------------------------------------
  // 5. Fluttering Crimson-Saffron Nomad Prayer Cord & Grounded Timber Wind-Staff
  // ---------------------------------------------------------------------------
  // Grounded crooked timber wind-staff planted firmly into eastern scree mound (y = 0..56)
  const staffBaseX = cx + 44;
  const staffBaseZ = cz + 20;
  drawLine6(g, staffBaseX, 0, staffBaseZ, staffBaseX - 2, 28, staffBaseZ + 1, sunTimber, 'timber', 1.35);
  drawLine6(g, staffBaseX - 2, 28, staffBaseZ + 1, staffBaseX - 4, 54, staffBaseZ + 2, sunTimber, 'timber', 1.1);
  // Brass ferrule collar at prayer-cord tie-off
  g.ellipsoid(staffBaseX - 4, 52, staffBaseZ + 2, 2.0, 1.6, 2.0, agedBrass, 'brass');
  const staffHook = [staffBaseX - 4, 52, staffBaseZ + 2];

  // Forged iron masonry anchor ring bolted solidly into the intact NW/NE jagged breach wall at y = 84
  const wallAng = -Math.PI * 0.06;
  const wallAnchor = [
    Math.round(cx + Math.cos(wallAng) * 22.5),
    84,
    Math.round(cz + Math.sin(wallAng) * 22.5),
  ];
  drawLine6(g, Math.round(cx + Math.cos(wallAng) * 18.0), 84, Math.round(cz + Math.sin(wallAng) * 18.0), wallAnchor[0], wallAnchor[1], wallAnchor[2], darkIron, 'iron', 1.2);
  g.ellipsoid(wallAnchor[0], wallAnchor[1], wallAnchor[2], 1.6, 1.6, 1.6, agedBrass, 'brass');

  // Catenary hemp prayer cord spanning across the open breach!
  const flagPalette = [
    { hex: 0xa82822, mat: 'fabric' }, // deep crimson
    { hex: 0xd98a1c, mat: 'silk' },   // saffron amber
    { hex: 0xb8362a, mat: 'fabric' }, // vermilion nomad red
    { hex: 0xe3a830, mat: 'silk' },   // warm sunlit saffron
    { hex: 0x356473, mat: 'fabric' }, // faded steppe indigo
    { hex: 0xd4be92, mat: 'fabric' }, // bleached bone-linen
  ];
  const segs = 36;
  let prevP = null;
  for (let i = 0; i <= segs; i += 1) {
    const t = i / segs;
    const sag = Math.sin(t * Math.PI) * 10.5;
    const px = wallAnchor[0] + (staffHook[0] - wallAnchor[0]) * t;
    const py = wallAnchor[1] + (staffHook[1] - wallAnchor[1]) * t - sag;
    const pz = wallAnchor[2] + (staffHook[2] - wallAnchor[2]) * t + Math.sin(t * Math.PI) * 4.5;
    if (prevP) {
      drawLine6(g, prevP[0], prevP[1], prevP[2], px, py, pz, ropeColor, 'fabric', 0.65);
    }
    prevP = [px, py, pz];

    // Hang 9 fluttering crimson-saffron prayer flags (2 voxels thick for crisp LOD1 survival!)
    if (i >= 3 && i <= 33 && i % 4 === 3) {
      const fIdx = Math.floor((i - 3) / 4);
      const spec = flagPalette[fIdx % flagPalette.length];
      const fLen = 8 + (fIdx % 2) * 3;
      const fW = 3;
      for (let d = 0; d <= fLen; d += 1) {
        const dt = d / fLen;
        // Wind whips flags outward toward +X / +Z with gentle sinuous ripple
        const wx = Math.round(px + Math.sin(dt * Math.PI) * 2.4 + dt * 2.2);
        const wy = Math.round(py - d);
        const wz = Math.round(pz + dt * 3.0 + Math.cos(fIdx + dt * 3.1) * 1.1);
        const trimGold = d === fLen - 1;
        const fCol = trimGold ? 0xd9a848 : shadeColorHex(spec.hex, 0.92 + Math.sin(dt * Math.PI) * 0.14);
        for (let fw = 0; fw < fW; fw += 1) {
          g.set(wx + fw - 1, wy, wz, fCol, spec.mat);
          g.set(wx + fw - 1, wy, wz + 1, fCol, spec.mat);
        }
        // Taper notched swallowtail tip at bottom edge
        if (d === fLen) {
          g.clear(wx, wy, wz);
          g.clear(wx, wy, wz + 1);
        }
      }
      // Solid knot binding directly onto cord
      drawLine6(g, px, py, pz, px, py - 1, pz, ropeColor, 'fabric', 0.55);
    }
  }

  // Secondary shorter crimson-saffron prayer cord tied across upper intact balcony merlons
  const pA = [cx + Math.cos(-Math.PI * 0.48) * 19.5, 144, cz + Math.sin(-Math.PI * 0.48) * 19.5];
  const pB = [cx + Math.cos(-Math.PI * 0.96) * 19.5, 144, cz + Math.sin(-Math.PI * 0.96) * 19.5];
  for (let i = 0; i <= 20; i += 1) {
    const t = i / 20;
    const x = pA[0] + (pB[0] - pA[0]) * t;
    const y = pA[1] - Math.sin(t * Math.PI) * 4.5;
    const z = pA[2] + (pB[2] - pA[2]) * t;
    if (i > 0) {
      const pt = (i - 1) / 20;
      const px = pA[0] + (pB[0] - pA[0]) * pt;
      const py = pA[1] - Math.sin(pt * Math.PI) * 4.5;
      const pz = pA[2] + (pB[2] - pA[2]) * pt;
      drawLine6(g, px, py, pz, x, y, z, ropeColor, 'fabric', 0.55);
    }
    if (i >= 4 && i <= 16 && i % 4 === 0) {
      const spec = flagPalette[(i / 4) % 2];
      for (let d = 0; d <= 5; d += 1) {
        const fx = Math.round(x - d * 0.3);
        const fy = Math.round(y - d);
        const fz = Math.round(z - d * 0.45);
        g.box(fx, fy, fz, fx + 1, fy, fz + 1, spec.hex, spec.mat);
      }
    }
  }

  return g;
}

/**
 * Walkable SurfaceSpan metadata describing the approach apron, ground floor, spiral stair landings, and lookout gallery.
 */
export function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_entry_apron`,
      minX: -1.6,
      maxX: 1.6,
      minZ: 1.1,
      maxZ: 2.5,
      topY: 0.25,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_ground_chamber`,
      minX: -1.1,
      maxX: 1.1,
      minZ: -1.1,
      maxZ: 1.1,
      topY: 0.3,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_spiral_mid_landing`,
      minX: -1.0,
      maxX: -0.25,
      minZ: -0.9,
      maxZ: 0.1,
      topY: 2.75,
      bottomY: 2.55,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_upper_gallery`,
      minX: -1.25,
      maxX: 0.35,
      minZ: -1.25,
      maxZ: -0.45,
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
  name: '草原残破瞭望宣礼塔',
  nameEn: 'Steppe Crumbled Watch Minaret',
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
