/**
 * @file src/content/packs/settlement_layouts/ancient_overworld_ruins/ruin_forest_broken_aqueduct_arch.js
 * Ancient Forest Broken Twin-Arch Aqueduct Ruin (`silverwoods` / `ancient_dense_pinewood`).
 *
 * Sculpted at VS = 0.05m (20 voxels per meter, 8.80m x 3.00m x 6.40m tall):
 * - Three mossy buttressed limestone piers with stepped cutwater plinths & rising forest moss bands
 * - West intact semi-circular masonry arch with voussoir ring, carved keystone boss & cornice
 * - East twin arch dramatically broken mid-span leaving an open sunlit gap & fractured haunch stub
 * - Upper dry recessed limestone conduit trough (`forbidStaticWater: true`, zero water voxels!)
 *   partially lined with dry pebble silt & leaf-duff pockets, plus a weathered brass sluice plaque
 * - Thick woody emerald hanging ivy vines draping from broken arch rims & parapet coping (2 vox thick)
 * - Radial arched fern tufts sprouting around pier cutwaters, moss cushions & fallen arch voussoirs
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

export const entryId = 'ruin_forest_broken_aqueduct_arch';
export const VOXEL_SIZE_METERS = 0.05;
export const BIOME_ID = 'ancient_dense_pinewood';
export const ATLAS_BELT_ID = 'silverwoods';
export const POLITY_ID = 'concord_emerald_bough';
export const forbidStaticWater = true;

export const MATERIAL_KEYS = Object.freeze([
  'ashlar',
  'stone',
  'soil',
  'foliage',
  'timber',
  'endgrain',
  'sand',
  'iron',
  'brass',
]);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'ancient_aqueduct_conduit_trough_dry',
    closedShell: false,
    dryShell: true,
    forbidStaticWater: true,
    initialMass: 0,
    shape: 'aqueduct_flume_dry_remnant',
    floorY: 5.2,
    rimY: 6.2,
  }),
]);

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function hash2(x, z, seed = 53) {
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

function drawFernTuft(g, bx, by, bz, fernCol, count = 6, len = 8) {
  for (let i = 0; i < count; i += 1) {
    const ang = (i / count) * Math.PI * 2 + hash2(bx, bz, 17 + i) * 0.4;
    const ex = bx + Math.cos(ang) * len;
    const ez = bz + Math.sin(ang) * len;
    const mx = bx + Math.cos(ang) * (len * 0.55);
    const mz = bz + Math.sin(ang) * (len * 0.55);
    const my = by + 4 + (i % 2) * 2;
    drawLine6(g, bx, by, bz, mx, my, mz, fernCol, 'foliage', 0.8);
    drawLine6(g, mx, my, mz, ex, by + 1 + (i % 2), ez, fernCol, 'foliage', 0.65);
  }
  g.ellipsoid(bx, by, bz, 2.0, 1.2, 2.0, fernCol, 'foliage');
}

function buildGrid() {
  const dimX = 188;
  const dimY = 136;
  const dimZ = 72;
  const cx = 94;
  const cz = 36;

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  // Mossy limestone ashlar, weathered core rubble, damp soil, emerald ivy & dry conduit silt painters
  const limeXY = (x, y, z) => {
    const damp = clamp(1 - (y - 6) / 26, 0, 1);
    const col = dressedBlockColor(x, y, z, {
      baseHex: 0xbcb7a4,
      plane: 'xy',
      courseH: 6,
      blockW: 12,
      mortarHex: 0x6f6e60,
      variation: 0.08,
      seed: 311,
    });
    const mossWave = Math.sin(x * 0.14 + y * 0.09) + Math.cos(z * 0.21);
    if (y < 22 && mossWave > 0.35 - damp * 0.55) {
      return lerpColorHex(col, 0x4c6e3b, 0.38 + damp * 0.22);
    }
    return col;
  };
  const limeZY = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0xb0ab98,
    plane: 'zy',
    courseH: 6,
    blockW: 10,
    mortarHex: 0x68675a,
    variation: 0.08,
    seed: 317,
  });
  const limeXZ = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0xc2bdab,
    plane: 'xz',
    blockW: 8,
    blockD: 8,
    mortarHex: 0x737364,
    variation: 0.07,
    seed: 331,
  });
  const coreStone = (x, y, z) => {
    const n = hash2(Math.floor(x / 3) + Math.floor(y / 3) * 5, Math.floor(z / 3), 347);
    return n > 0.62 ? 0x8d8b7d : n > 0.3 ? 0x6d6c61 : 0x56594f;
  };
  const drySilt = (x, y, z) => {
    const wave = Math.sin(x * 0.18) * 0.5 + 0.5;
    return lerpColorHex(0x9a8c6c, 0xb8a884, wave * 0.7 + hash2(x, z, 353) * 0.3);
  };
  const forestLoam = paint('plaster', 0x483b2a, { plane: 'xz', variance: 0.09 });
  const ivyEmerald = (x, y, z) => {
    const w = Math.sin(x * 0.18 + y * 0.16) + Math.cos(z * 0.22 - y * 0.12);
    if (w > 0.85) return 0x6eb55e;
    if (w > 0.1) return 0x44853f;
    if (w > -0.65) return 0x2c5e2d;
    return 0x1f4522;
  };
  const fernJade = (x, y, z) => {
    const w = Math.sin(x * 0.24 - y * 0.18 + z * 0.2);
    return w > 0.35 ? 0x69ab52 : w > -0.25 ? 0x417d38 : 0x2b5927;
  };
  const vineBark = paint('timber', 0x4d3a27, { plane: 'xy', plankW: 2, plankLen: 12, variance: 0.09 });
  const cutEndgrain = paint('endgrain', 0x8a6d4b, { variance: 0.08 });
  const rustIron = paint('metal', 0x463d37, { variance: 0.08 });
  const agedBrass = paint('metal', 0xb8964c, { variance: 0.07 });

  // ---------------------------------------------------------------------------
  // 1. Continuous Grounded Forest Loam & Mossy Stone Apron (exact 8.80m x 3.00m)
  // ---------------------------------------------------------------------------
  const xMin = cx - 88;
  const xMax = cx + 87;
  const zMin = cz - 30;
  const zMax = cz + 29;

  for (let z = zMin; z <= zMax; z += 1) {
    for (let x = xMin; x <= xMax; x += 1) {
      const dx = x - cx;
      const dz = z - cz;
      const edgeX = Math.min(x - xMin, xMax - x);
      const edgeZ = Math.min(z - zMin, zMax - z);
      const cornerCut = edgeX < 8 && edgeZ < 6 && (8 - edgeX) + (6 - edgeZ) > 9;
      if (cornerCut) continue;

      const nearPier = (dx >= -86 && dx <= -54) || (dx >= -22 && dx <= 16) || (dx >= 52 && dx <= 85);
      const h = nearPier && Math.abs(dz) < 22 ? 3 : Math.abs(dz) > 22 ? 1 : 2;
      for (let y = 0; y <= h; y += 1) {
        if (y === 0) {
          g.set(x, y, z, forestLoam(x, y, z), 'soil');
        } else if (y === h && Math.abs(dz) > 19) {
          g.set(x, y, z, hash2(x, z, 373) > 0.35 ? ivyEmerald(x, y, z) : forestLoam(x, y, z), hash2(x, z, 373) > 0.35 ? 'foliage' : 'soil');
        } else if (nearPier && Math.abs(dz) < 20) {
          g.set(x, y, z, limeXZ(x, y, z), 'ashlar');
        } else {
          g.set(x, y, z, coreStone(x, y, z), 'stone');
        }
      }
    }
  }

  // Exact cardinal grounding anchors guaranteeing 8.80m x 3.00m at both LOD0 & LOD1!
  for (const [bx0, bx1, bz0, bz1] of [
    [xMin, xMin + 3, cz - 8, cz + 8],
    [xMax - 3, xMax, cz - 8, cz + 8],
    [cx - 10, cx + 10, zMin, zMin + 3],
    [cx - 10, cx + 10, zMax - 3, zMax],
  ]) {
    g.box(bx0, 0, bz0, bx1, 1, bz1, coreStone, 'stone');
  }

  // ---------------------------------------------------------------------------
  // 2. Three Massive Buttressed Limestone Piers with Cutwaters
  // ---------------------------------------------------------------------------
  const piers = [
    { x0: cx - 82, x1: cx - 60, topY: 102, hasCutwater: true, isWestEnd: true },
    { x0: cx - 16, x1: cx + 8, topY: 102, hasCutwater: true, isWestEnd: false },
    { x0: cx + 56, x1: cx + 80, topY: 88, hasCutwater: true, isEastEnd: true },
  ];

  for (const p of piers) {
    // Stepped lower plinth (y = 2..14)
    g.box(p.x0 - 3, 2, cz - 22, p.x1 + 3, 7, cz + 21, coreStone, 'stone');
    g.box(p.x0 - 2, 8, cz - 20, p.x1 + 2, 13, cz + 19, limeXY, 'ashlar');

    // Main pier shaft with subtle recessed pilaster bays
    for (let y = 14; y <= p.topY; y += 1) {
      const topLimit = p.isEastEnd
        ? (y > 76 ? 88 : 88)
        : p.topY;
      if (y > topLimit) continue;
      for (let z = cz - 18; z <= cz + 17; z += 1) {
        for (let x = p.x0; x <= p.x1; x += 1) {
          // Jagged shattered top across east pier above y = 76
          if (p.isEastEnd && y > 72) {
            const slope = 72 + ((x - p.x0) / (p.x1 - p.x0)) * 16 + Math.sin(z * 0.25) * 3.0;
            if (y > slope) continue;
          }
          const isFaceX = x === p.x0 || x === p.x1;
          const isBelt = y === 34 || y === 35 || y === 62 || y === 63;
          if (isBelt) {
            g.set(x, y, z, limeXZ(x, y, z), 'ashlar');
          } else {
            g.set(x, y, z, isFaceX ? limeZY(x, y, z) : limeXY(x, y, z), 'ashlar');
          }
        }
      }

      // Projecting triangular/trapezoidal cutwater buttresses on both +-Z faces!
      if (p.hasCutwater && y <= 62) {
        const taper = clamp((62 - y) / 48, 0, 1);
        const depth = Math.round(3 + taper * 7);
        const midX = Math.round((p.x0 + p.x1) * 0.5);
        for (const sz of [-1, 1]) {
          for (let d = 1; d <= depth; d += 1) {
            const halfW = Math.max(2, Math.round(6 * (1 - d / (depth + 2))));
            const bz = (sz > 0 ? cz + 17 : cz - 18) + sz * d;
            for (let bx = midX - halfW; bx <= midX + halfW; bx += 1) {
              g.set(bx, y, bz, y === 62 ? limeXZ(bx, y, bz) : limeZY(bx, y, bz), 'ashlar');
            }
          }
        }
      }
    }

    // Impost cornice cap where arches spring (y = 62..66)
    g.box(p.x0 - 2, 62, cz - 20, p.x1 + 2, 65, cz + 19, limeXZ, 'ashlar');
  }

  // Tarnished brass imperial sluice plaque mounted on the front face of the central pier
  const cpMid = cx - 4;
  g.box(cpMid - 4, 42, cz + 18, cpMid + 4, 52, cz + 20, agedBrass, 'brass');
  g.box(cpMid - 3, 44, cz + 20, cpMid + 3, 50, cz + 20, limeXY, 'ashlar');
  g.box(cpMid - 1, 45, cz + 20, cpMid + 1, 49, cz + 21, agedBrass, 'brass');

  // ---------------------------------------------------------------------------
  // 3. West Intact Romanesque Arch & East Mid-Span Broken Arch Remnant
  // ---------------------------------------------------------------------------
  // Bay 1 (West, INTACT): spans inner face cx - 60 .. cx - 16 (center cx - 38, rIn = 22)
  const archCY = 65;
  const wArchCX = cx - 38;
  const archRIn = 22;
  const archROut = 28;
  const spandrelTopY = 103;

  for (let x = cx - 64; x <= cx - 12; x += 1) {
    const dx = x - wArchCX;
    for (let y = archCY; y <= spandrelTopY; y += 1) {
      const dy = y - archCY;
      const dist = Math.hypot(dx, dy);
      if (dist < archRIn) continue; // Clear sunlit daylight opening under west arch!
      const isVoussoir = dist <= archROut;
      for (let z = cz - 17; z <= cz + 16; z += 1) {
        const isEdgeZ = z === cz - 17 || z === cz + 16;
        // Project voussoir ring & central keystone boss proud on +-Z faces
        if (isVoussoir && isEdgeZ) {
          g.set(x, y, z + (z < cz ? -1 : 1), shadeColorHex(limeXY(x, y, z), 1.07), 'ashlar');
          if (Math.abs(dx) <= 2 && dy >= archRIn) {
            g.set(x, y, z + (z < cz ? -2 : 2), shadeColorHex(limeXY(x, y, z), 1.12), 'ashlar');
          }
        }
        g.set(x, y, z, limeXY(x, y, z), isVoussoir ? 'ashlar' : (z > cz - 15 && z < cz + 14 ? 'stone' : 'ashlar'));
      }
    }
  }

  // Rusted iron tie-rod clamp bars pinning ancient voussoir joints on west arch
  for (const [tx, ty] of [[wArchCX - 14, archCY + 25], [wArchCX + 14, archCY + 25]]) {
    g.box(tx - 2, ty, cz + 17, tx + 2, ty + 1, cz + 18, rustIron, 'iron');
    g.box(tx - 2, ty, cz - 19, tx + 2, ty + 1, cz - 18, rustIron, 'iron');
  }

  // Bay 2 (East, DRAMATICALLY BROKEN MID-SPAN!):
  // Spans cx + 8 .. cx + 56 (center cx + 32, rIn = 24), open sky gap ~1.1m wide!
  const eArchCX = cx + 32;
  const eRIn = 24;
  const eROut = 30;
  for (let x = cx + 5; x <= cx + 60; x += 1) {
    const dx = x - eArchCX;
    for (let y = archCY; y <= spandrelTopY; y += 1) {
      const dy = y - archCY;
      const dist = Math.hypot(dx, dy);
      if (dist < eRIn) continue;

      // West cantilevered broken overhang reaches x = cx + 28 (dx = -4)
      // East opposing stub breaks off around x = cx + 46 (dx = +14)
      const jagW = Math.sin(y * 0.28) * 3.2;
      const jagE = Math.cos(y * 0.24) * 2.6;
      const inWestStub = x <= cx + 24 + (y - archCY) * 0.16 + jagW;
      const inEastStub = x >= cx + 46 - (y - archCY) * 0.08 + jagE && y <= 90 + (x - (cx + 46)) * 0.8;
      if (!inWestStub && !inEastStub) continue;
      // Leave dramatic fractured upper silhouette tapering cleanly toward gap
      if (inWestStub && y > 103 - Math.max(0, (x - (cx + 8)) * 0.65)) continue;

      const isFracture = (inWestStub && x >= cx + 21 + (y - archCY) * 0.16 + jagW)
        || (inEastStub && x <= cx + 49 - (y - archCY) * 0.08 + jagE);
      const isVoussoir = dist <= eROut;
      for (let z = cz - 17; z <= cz + 16; z += 1) {
        if (isFracture && (z === cz - 17 || z === cz + 16)) {
          g.set(x, y, z, coreStone(x, y, z), 'stone');
        } else {
          if (isVoussoir && !isFracture && (z === cz - 17 || z === cz + 16)) {
            g.set(x, y, z + (z < cz ? -1 : 1), shadeColorHex(limeXY(x, y, z), 1.06), 'ashlar');
          }
          g.set(x, y, z, isFracture ? coreStone(x, y, z) : limeXY(x, y, z), isFracture ? 'stone' : 'ashlar');
        }
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 4. Upper DRY Recessed Stone Conduit Trough (ZERO static water voxels!)
  //    y = 104..127 (6.40m crest!) across intact west wing + jagged east break
  // ---------------------------------------------------------------------------
  // Continuous projecting cornice under trough bed
  for (let x = cx - 84; x <= cx + 16; x += 1) {
    const breakDrop = x > cx + 4 ? Math.round((x - (cx + 4)) * 0.4) : 0;
    const cyTop = 104 - breakDrop;
    if (cyTop < 94) continue;
    g.box(x, cyTop - 3, cz - 20, x, cyTop, cz + 19, limeXZ, 'ashlar');
  }

  // Recessed U-channel stone conduit floor (y = 104) & thick flanking parapet curbs (y = 105..124)
  for (let x = cx - 82; x <= cx + 12; x += 1) {
    const isBrokenTip = x > cx + 2;
    const wallTop = isBrokenTip
      ? Math.round(122 - (x - (cx + 2)) * 1.4 + Math.sin(x * 0.7) * 2.5)
      : (x <= cx - 64 ? 127 : 124); // Intact west terminal parapet crowns at exact y = 127 (6.40m!)

    // Trough bed (y = 104) with dry pebble silt & leaf-duff pockets (NO water!)
    for (let z = cz - 12; z <= cz + 11; z += 1) {
      g.set(x, 103, z, coreStone(x, 103, z), 'stone');
      g.set(x, 104, z, limeXZ(x, 104, z), 'ashlar');
      const siltPatch = hash2(Math.floor(x / 4), Math.floor(z / 4), 401);
      if (!isBrokenTip && siltPatch > 0.32) {
        g.set(x, 105, z, siltPatch > 0.72 ? forestLoam(x, 105, z) : drySilt(x, 105, z), siltPatch > 0.72 ? 'soil' : 'sand');
      } else if (!isBrokenTip && Math.abs(z - cz) > 8 && siltPatch < 0.25) {
        g.set(x, 105, z, ivyEmerald(x, 105, z), 'foliage');
      }
    }

    // Thick flanking conduit parapet walls (z = cz-19..cz-13 and z = cz+12..cz+18)
    for (const [z0, z1] of [[cz - 19, cz - 13], [cz + 12, cz + 18]]) {
      for (let y = 105; y <= wallTop; y += 1) {
        const isCoping = y >= wallTop - 2 && !isBrokenTip;
        for (let z = z0; z <= z1; z += 1) {
          g.set(
            x,
            y,
            z,
            isBrokenTip && y >= wallTop - 2 ? coreStone(x, y, z) : (isCoping ? limeXZ(x, y, z) : limeXY(x, y, z)),
            isBrokenTip && y >= wallTop - 2 ? 'stone' : 'ashlar'
          );
        }
      }
      // Molded projecting coping cap on intact parapet crest
      if (!isBrokenTip) {
        g.box(x, wallTop - 2, z0 - 1, x, wallTop, z1 + 1, limeXZ, 'ashlar');
      }
    }

    // West solid headwall closing the westernmost dry intake niche cleanly
    if (x >= cx - 82 && x <= cx - 78) {
      g.box(x, 104, cz - 13, x, 127, cz + 12, limeZY, 'ashlar');
    }
  }

  // East pier shattered upper dry conduit U-channel remnant matching west trough profile!
  for (let x = cx + 56; x <= cx + 80; x += 1) {
    const capH = 90 + Math.round(((x - (cx + 56)) / 24) * 16 + Math.cos(x * 0.4) * 1.8);
    // Solid base support up to y = 89
    g.box(x, 82, cz - 18, x, 89, cz + 17, x < cx + 61 ? coreStone : limeXY, x < cx + 61 ? 'stone' : 'ashlar');
    // Dry recessed bed lining (zero static water!)
    for (let z = cz - 12; z <= cz + 11; z += 1) {
      if (hash2(Math.floor(x / 3), Math.floor(z / 3), 433) > 0.35) {
        g.set(x, 90, z, drySilt(x, 90, z), 'sand');
      }
    }
    // Flanking ruined parapet walls echoing west conduit cross-section
    if (capH > 90) {
      g.box(x, 90, cz - 18, x, Math.min(106, capH), cz - 13, x < cx + 62 ? coreStone : limeXY, x < cx + 62 ? 'stone' : 'ashlar');
      g.box(x, 90, cz + 12, x, Math.min(104, capH - 1), cz + 17, x < cx + 62 ? coreStone : limeXY, x < cx + 62 ? 'stone' : 'ashlar');
    }
  }

  // ---------------------------------------------------------------------------
  // 5. Fallen Arch Voussoirs, Mossy Rubble & Fallen Timber Log in the Gap!
  // ---------------------------------------------------------------------------
  const fallenBlocks = [
    [cx + 30, 3, cz + 2, 7.5, 4.5, 6.2],
    [cx + 42, 2, cz - 6, 6.8, 3.8, 5.8],
    [cx + 22, 2, cz + 10, 5.5, 3.2, 4.8],
    [cx + 38, 2, cz + 12, 4.8, 2.8, 4.2],
    [cx + 48, 2, cz + 4, 5.2, 3.0, 4.6],
    [cx - 38, 2, cz + 16, 4.2, 2.6, 3.6],
  ];
  for (let i = 0; i < fallenBlocks.length; i += 1) {
    const [bx, by, bz, wx, wy, wz] = fallenBlocks[i];
    g.ellipsoid(bx, by, bz, wx, wy, wz, i % 2 === 0 ? coreStone : limeXY, i % 2 === 0 ? 'stone' : 'ashlar');
    g.ellipsoid(bx, by + wy * 0.72, bz, wx * 0.7, 1.4, wz * 0.7, ivyEmerald, 'foliage');
    g.ellipsoid(bx, 0, bz, wx * 0.9, 1.6, wz * 0.9, coreStone, 'stone');
  }
  // Distinct squared fallen keystone slab resting solidly in the clearing
  g.box(cx + 28, 0, cz - 14, cx + 39, 9, cz - 4, limeXY, 'ashlar');
  g.box(cx + 29, 9, cz - 13, cx + 38, 10, cz - 5, ivyEmerald, 'foliage');

  // Weathered fallen mossy timber beam resting diagonally across lower east rubble
  drawLine6(g, cx + 18, 2, cz - 18, cx + 52, 6, cz - 10, vineBark, 'timber', 1.6);
  g.box(cx + 50, 4, cz - 12, cx + 53, 7, cz - 9, cutEndgrain, 'endgrain');

  // ---------------------------------------------------------------------------
  // 6. Thick Emerald Hanging Ivy Curtains (2 vox thick!) & Fern-Tufted Piers
  // ---------------------------------------------------------------------------
  // Climbing woody ivy trunk climbing up the front of the central pier
  drawLine6(g, cx - 8, 2, cz + 20, cx - 4, 48, cz + 19, vineBark, 'timber', 1.25);
  drawLine6(g, cx - 4, 48, cz + 19, cx + 2, 104, cz + 19, vineBark, 'timber', 1.1);
  drawLine6(g, cx - 64, 2, cz + 19, cx - 62, 104, cz + 19, vineBark, 'timber', 1.15);

  // Dense lush emerald hanging ivy drapes cascading from broken rim & intact parapet!
  const drapes = [
    { x: cx - 54, yTop: 123, z: cz + 19, drop: 36, w: 3 },
    { x: cx - 42, yTop: 123, z: cz + 19, drop: 26, w: 2 },
    { x: cx - 30, yTop: 123, z: cz + 19, drop: 44, w: 3 },
    { x: cx - 18, yTop: 123, z: cz + 19, drop: 32, w: 2 },
    { x: cx + 2, yTop: 118, z: cz + 19, drop: 38, w: 3 },
    { x: cx + 14, yTop: 99, z: cz + 18, drop: 28, w: 2 },
    { x: cx + 22, yTop: 92, z: cz + 16, drop: 24, w: 2 },
    { x: cx + 58, yTop: 84, z: cz + 18, drop: 28, w: 2 },
    { x: cx + 70, yTop: 92, z: cz + 18, drop: 22, w: 2 },
    // Back face (-Z) drapes so rear 360° silhouette is equally lush!
    { x: cx - 48, yTop: 123, z: cz - 20, drop: 32, w: 3 },
    { x: cx - 24, yTop: 123, z: cz - 20, drop: 40, w: 3 },
    { x: cx + 6, yTop: 108, z: cz - 19, drop: 30, w: 2 },
    { x: cx + 64, yTop: 86, z: cz - 19, drop: 24, w: 2 },
    // Hanging curtain peeking down inside west arch soffit
    { x: cx - 44, yTop: 87, z: cz + 12, drop: 18, w: 2 },
    { x: cx - 30, yTop: 87, z: cz - 12, drop: 16, w: 2 },
  ];

  for (let di = 0; di < drapes.length; di += 1) {
    const dr = drapes[di];
    // Lush anchor cushion hugging parapet coping stone (6-connected solid attachment)
    g.ellipsoid(dr.x, dr.yTop + 1, dr.z, dr.w + 1.5, 2.8, 2.4, ivyEmerald, 'foliage');
    const dirZ = dr.z < cz ? -1 : 1;
    // Bridge anchor inward by 2 vox so zero chance of 1-vox air gap on overhanging coping
    g.box(dr.x - 1, dr.yTop - 1, dr.z - dirZ * 3, dr.x + 1, dr.yTop + 1, dr.z, ivyEmerald, 'foliage');

    for (let d = 0; d <= dr.drop; d += 1) {
      const swayX = Math.round(Math.sin(d * 0.24 + di * 1.3) * 1.2);
      const y = dr.yTop - d;
      const vx = dr.x + swayX;
      // 2-vox thick & 2..3-vox wide so zero breakup at LOD1 downsample(2)!
      const curW = d > dr.drop * 0.72 ? 1 : dr.w;
      for (let ox = 0; ox < curW; ox += 1) {
        g.set(vx + ox, y, dr.z, ivyEmerald(vx + ox, y, dr.z), 'foliage');
        g.set(vx + ox, y, dr.z + dirZ, ivyEmerald(vx + ox, y, dr.z + dirZ), 'foliage');
      }
      if (d > 0) {
        // Vertical 6-connected continuity bridge on sway step
        const prevSwayX = Math.round(Math.sin((d - 1) * 0.24 + di * 1.3) * 1.2);
        if (prevSwayX !== swayX) {
          g.set(dr.x + prevSwayX, y, dr.z, ivyEmerald(dr.x + prevSwayX, y, dr.z), 'foliage');
          g.set(dr.x + prevSwayX, y, dr.z + dirZ, ivyEmerald(dr.x + prevSwayX, y, dr.z + dirZ), 'foliage');
        }
      }
      if (d % 8 === 4 && d < dr.drop - 3) {
        g.ellipsoid(vx + 1, y, dr.z + dirZ, 2.5, 2.0, 1.8, ivyEmerald, 'foliage');
      }
    }
  }

  // Thick moss cap pillows draped gently across parapet tops and cutwater shoulders (clamped <= y=127!)
  for (const [mx, my, mz, rx, ry, rz] of [
    [cx - 72, 126, cz + 15, 6.0, 1.1, 3.6],
    [cx - 38, 124, cz + 15, 7.5, 1.8, 3.4],
    [cx - 12, 124, cz - 15, 6.5, 1.8, 3.4],
    [cx - 4, 65, cz + 23, 5.2, 2.0, 3.4],
    [cx - 71, 65, cz - 23, 4.8, 1.8, 3.2],
    [cx + 68, 65, cz + 23, 4.8, 1.8, 3.2],
  ]) {
    g.ellipsoid(mx, my, mz, rx, ry, rz, ivyEmerald, 'foliage');
  }

  // Radial arched fern tufts nestled cleanly inside footprint bounds around pier cutwaters & rubble
  const ferns = [
    [cx - 58, 3, cz + 21], [cx - 78, 3, cz - 19], [cx - 18, 3, cz + 21],
    [cx + 12, 3, cz - 20], [cx + 54, 3, cz + 21], [cx + 76, 3, cz - 18],
    [cx + 26, 3, cz + 18], [cx + 46, 3, cz - 18],
  ];
  for (const [fx, fy, fz] of ferns) {
    drawFernTuft(g, fx, fy, fz, fernJade, 6, 6);
  }

  return g;
}

/**
 * Walkable SurfaceSpan descriptors for the ground clearing pass-through & dry upper conduit trough.
 */
export function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_west_arch_clearing`,
      minX: -2.9,
      maxX: -0.9,
      minZ: -1.2,
      maxZ: 1.2,
      topY: 0.15,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'stone',
    }),
    Object.freeze({
      id: `span_${entryId}_east_gap_crossing`,
      minX: 0.6,
      maxX: 2.7,
      minZ: -1.1,
      maxZ: 1.1,
      topY: 0.25,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'stone',
    }),
    Object.freeze({
      id: `span_${entryId}_dry_conduit_trough`,
      minX: -3.9,
      maxX: 0.1,
      minZ: -0.6,
      maxZ: 0.6,
      topY: 5.25,
      bottomY: 5.15,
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
  handle.forbidStaticWater = forbidStaticWater;
  handle.fluidContainers = fluidContainers;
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
      handle.object3D.userData.forbidStaticWater = forbidStaticWater;
      handle.object3D.userData.fluidContainers = fluidContainers;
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
  name: '密林残断双拱引水渠',
  nameEn: 'Forest Broken Aqueduct Arch',
  biomeId: BIOME_ID,
  atlasBeltId: ATLAS_BELT_ID,
  polityId: POLITY_ID,
  voxelSizeMeters: VOXEL_SIZE_METERS,
  materialKeys: MATERIAL_KEYS,
  forbidStaticWater,
  fluidContainers,
  surfaceSpans: SURFACE_SPANS,
  buildVisual,
  build,
});

export default entry;
