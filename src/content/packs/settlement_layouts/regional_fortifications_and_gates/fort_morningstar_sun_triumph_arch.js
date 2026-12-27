/**
 * @file src/content/packs/settlement_layouts/regional_fortifications_and_gates/fort_morningstar_sun_triumph_arch.js
 * Kingdom of Morningstar Sun Triumph Arch (`alluvial` / `dawncrest_alluvial_farmland`).
 *
 * Sculpted at VS = 0.05m (20 voxels per meter, 8.40m x 4.00m x 7.40m tall):
 * - Stepped dressed white-limestone triumphal plinth framing a 3.70m wide royal carriage road
 * - Twin masonry piers dressed with 8 fluted pilasters, Attic bases, gilded capitals,
 *   recessed arched honor niches with bronze urns, and carved side-flank blind medallions
 * - Monumental semicircular archway with projecting voussoirs and recessed coffered barrel vault
 *   studded with gilded-brass rosette bosses
 * - Twin proud gilded-brass sunburst keystone medallions with 16 alternating sculpted sun-rays
 *   and glowing amber sun-core jewels on both front and rear elevations
 * - Twin draped crimson-and-gold royal standards hung from bracketed brass crossbars with
 *   swallowtail fringes and heraldic sunburst crests
 * - Classical entablature with recessed laurel frieze, repeating dentil corbels, attic tablet
 *   story, glowing corner laurel braziers, and radiant Morningstar crown crest peaking at 7.40m
 *
 * Strict hygiene: zero Three imports, canonical semantic materials only, zero static water,
 * zero fallback matte, zero spaced middots, zero Unicode emoji.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'fort_morningstar_sun_triumph_arch';
export const VOXEL_SIZE_METERS = 0.05;
export const BIOME_ID = 'dawncrest_alluvial_farmland';
export const ATLAS_BELT_ID = 'alluvial';
export const POLITY_ID = 'kingdom_morningstar';

export const MATERIAL_KEYS = Object.freeze([
  'ashlar',
  'stone',
  'plaster',
  'brass',
  'iron',
  'fabric',
  'silk',
  'foliage',
  'glass',
  'emissive_rune',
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

function drawSunburstMedallionZ(g, mx, my, zWall, dirZ, outerR, brassFn, sunGlowFn) {
  const zBack = zWall + dirZ;
  const zFace = zWall + dirZ * 2;
  const zTip = zWall + dirZ * 3;
  const ri = Math.ceil(outerR);
  // Base circular disc solidly backed against the keystone wall
  for (let dy = -ri; dy <= ri; dy += 1) {
    for (let dx = -ri; dx <= ri; dx += 1) {
      const dist = Math.hypot(dx, dy);
      if (dist > outerR) continue;
      const ang = Math.atan2(dy, dx);
      const raySector = ((ang / (Math.PI * 2)) * 16 + 16) % 16;
      const rayIdx = Math.floor(raySector);
      const rayFrac = raySector - rayIdx;
      const isRayCenter = rayFrac > 0.24 && rayFrac < 0.76;
      const maxRayLen = (rayIdx & 1) === 0 ? outerR : outerR * 0.78;
      if (dist <= outerR * 0.56) {
        g.set(mx + dx, my + dy, zBack, brassFn(mx + dx, my + dy, zBack), 'brass');
        g.set(mx + dx, my + dy, zFace, shadeColorHex(brassFn(mx + dx, my + dy, zFace), 1.08), 'brass');
      }
      if (isRayCenter && dist >= outerR * 0.42 && dist <= maxRayLen) {
        g.set(mx + dx, my + dy, zBack, brassFn(mx + dx, my + dy, zBack), 'brass');
        if (dist <= maxRayLen - 1.2) {
          g.set(mx + dx, my + dy, zFace, shadeColorHex(brassFn(mx + dx, my + dy, zFace), 1.12), 'brass');
        }
      }
      if (dist <= outerR * 0.56 && dist >= outerR * 0.41) {
        g.set(mx + dx, my + dy, zTip, 0xf2c95f, 'brass');
      }
      if (dist <= outerR * 0.27) {
        g.set(mx + dx, my + dy, zTip, sunGlowFn(mx + dx, my + dy, zTip), 'emissive_rune');
      }
    }
  }
}

function drawRoyalStandard(g, bx, yTop, zWall, dirZ, halfW, length, brassFn, ironFn, crimsonFn, goldSilkFn) {
  const zBar = zWall + dirZ * 3;
  // Twin heavy iron wall-anchor brackets (>= 2 vox thick, zero LOD1 pruning)
  for (const sx of [bx - halfW + 1, bx + halfW - 1]) {
    g.box(sx - 1, yTop - 1, Math.min(zWall, zBar), sx + 1, yTop + 1, Math.max(zWall, zBar), ironFn, 'iron');
  }
  // Ornate gilded brass crossbar with capped finial orbs
  g.box(bx - halfW - 2, yTop - 1, zBar - 1, bx + halfW + 2, yTop + 1, zBar + 1, brassFn, 'brass');
  for (const endX of [bx - halfW - 3, bx + halfW + 3]) {
    g.ellipsoid(endX, yTop, zBar, 1.8, 1.8, 1.8, brassFn, 'brass');
  }
  // Solid crimson-and-gold royal standard with gentle cloth wave & swallowtail notch
  for (let row = 0; row < length; row += 1) {
    const y = yTop - 1 - row;
    const t = row / Math.max(1, length - 1);
    const waveOff = Math.round(Math.sin(t * Math.PI * 1.4) * 1.1);
    const zMid = zBar + dirZ * (waveOff > 0 ? waveOff : 0);
    for (let dx = -halfW; dx <= halfW; dx += 1) {
      const adx = Math.abs(dx);
      // Swallowtail bottom cutout
      if (t > 0.78) {
        const cutHalf = ((t - 0.78) / 0.22) * (halfW * 0.85);
        if (adx < cutHalf) continue;
      }
      const isBorder = adx >= halfW - 1 || row <= 1;
      const isSunCenter = Math.hypot(dx, row - length * 0.38) <= 3.6;
      const isRay =
        Math.hypot(dx, row - length * 0.38) <= 5.8 &&
        (Math.abs(dx) <= 0.8 || Math.abs(row - length * 0.38) <= 0.8 ||
          Math.abs(Math.abs(dx) - Math.abs(row - length * 0.38)) <= 0.9);
      const isFringe = t > 0.78 && Math.abs(adx - ((t - 0.78) / 0.22) * (halfW * 0.85)) <= 1.2;
      let col;
      let mat;
      if (isBorder || isSunCenter || isRay || isFringe) {
        col = goldSilkFn(bx + dx, y, zMid);
        mat = 'silk';
      } else {
        col = crimsonFn(bx + dx, y, zMid);
        mat = 'fabric';
      }
      // 2-voxel thick cloth slab so LOD1 preserves crisp continuous heraldry
      g.set(bx + dx, y, zMid, col, mat);
      g.set(bx + dx, y, zMid - dirZ, col, mat);
    }
  }
}

function drawRoyalBrazierUrn(g, ux, yBase, uz, brassFn, stoneFn, ironFn, amberGlassFn, flameFn) {
  g.box(ux - 4, yBase, uz - 4, ux + 4, yBase + 2, uz + 4, stoneFn, 'ashlar');
  g.box(ux - 3, yBase + 3, uz - 3, ux + 3, yBase + 4, uz + 3, brassFn, 'brass');
  g.box(ux - 2, yBase + 5, uz - 2, ux + 2, yBase + 6, uz + 2, ironFn, 'iron');
  g.ellipsoid(ux, yBase + 8, uz, 4.2, 2.4, 4.2, brassFn, 'brass');
  g.ellipsoid(ux, yBase + 11, uz, 2.9, 3.0, 2.9, amberGlassFn, 'glass');
  g.ellipsoid(ux, yBase + 11, uz, 1.9, 2.2, 1.9, flameFn, 'emissive_rune');
  g.box(ux - 3, yBase + 13, uz - 3, ux + 3, yBase + 14, uz + 3, brassFn, 'brass');
  g.box(ux - 1, yBase + 15, uz - 1, ux + 1, yBase + 15, uz + 1, brassFn, 'brass');
}

function buildGrid() {
  const dimX = 176;
  const dimY = 156;
  const dimZ = 88;
  const cx = 88;
  const cz = 44;

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  // Orthogonal cause-driven Morningstar limestone, gold-brass, crimson & silk painters
  const limeXY = paint('ashlar', 0xe5ddc9, { plane: 'xy', courseH: 6, blockW: 12, mortar: true, variance: 0.06 });
  const limeZY = paint('ashlar', 0xdcd3be, { plane: 'zy', courseH: 6, blockW: 12, mortar: true, variance: 0.06 });
  const limeXZ = paint('ashlar', 0xe2dac6, { plane: 'xz', blockW: 10, blockD: 10, mortar: true, variance: 0.06 });
  const plinthStone = paint('ashlar', 0x9f9686, { plane: 'xy', courseH: 5, blockW: 11, mortar: true, variance: 0.08 });
  const plinthRoadXZ = paint('ashlar', 0xbab1a1, { plane: 'xz', blockW: 8, blockD: 8, mortar: true, variance: 0.08 });
  const creamPlaster = paint('plaster', 0xd9cfb8, { plane: 'xy', variance: 0.06 });
  const royalBrass = paint('metal', 0xdfb149, { variance: 0.07 });
  const bronzeIron = paint('metal', 0x3b3f47, { variance: 0.07 });
  const crimsonCloth = paint('silk', 0x9f1e28, { variance: 0.08 });
  const goldSilk = paint('silk', 0xe6bc54, { variance: 0.06 });
  const laurelLeaf = (x, y, z) => {
    const h = hash2(x, z, 71);
    const w = Math.sin(x * 0.35 + y * 0.25) + Math.cos(z * 0.35 - y * 0.2);
    if (w > 0.65 || h > 0.78) return 0x678f46;
    if (w > -0.15) return 0x456b2e;
    return 0x2e4c20;
  };
  const amberGlass = (x, y, z) => ((x + y + z) & 1) === 0 ? 0xffcf7a : 0xe59d3f;
  const sunGlow = (x, y, z) => {
    const p = Math.sin(x * 0.35 + y * 0.4 + z * 0.35) * 0.5 + 0.5;
    if (p > 0.66) return 0xfff5c0;
    if (p > 0.3) return 0xffbc42;
    return 0xe67e1c;
  };

  // Exact bounds: x in [4..171] (168 vox = 8.40m), z in [4..83] (80 vox = 4.00m), y in [0..147] (148 vox = 7.40m)
  const archHalfInner = 37; // 3.70m wide royal carriage clearance!
  const archSpringY = 54;
  const pierOuterX = 83;
  const pierInnerX = archHalfInner + 1;
  const mainHalfZ = 32;
  const plinthHalfZ = 39; // z = cz - 39 .. cz + 39 (span 79, flare curb to cz - 40 .. cz + 39 = 80 vox = 4.00m)

  // 1. Continuous Grounded Royal Flagstone Roadbed + Stepped Monumental Plinth (y = 0..16)
  for (let z = cz - 40; z <= cz + 39; z += 1) {
    for (let x = cx - 84; x <= cx + 83; x += 1) {
      const dx = Math.abs(x - (cx - 0.5));
      const dz = Math.abs(z - (cz - 0.5));
      // Full-width flush royal carriageway apron grounded at y = 0..1
      if (dz <= 37.5) {
        g.set(x, 0, z, plinthRoadXZ(x, 0, z), 'stone');
        g.set(x, 1, z, dx <= 37.5 ? plinthRoadXZ(x, 1, z) : plinthStone(x, 1, z), 'ashlar');
      }
      // Massive twin limestone pier plinths (exact 8.40m x 4.00m envelope!)
      if (dx >= 38 && dx <= pierOuterX + 0.5 && dz <= plinthHalfZ + 0.5) {
        for (let y = 0; y <= 14; y += 1) {
          if (y >= 11 && (dx > pierOuterX - 1.5 || dz > plinthHalfZ - 1.5)) continue;
          if (y >= 13 && (dx > pierOuterX - 3.5 || dz > plinthHalfZ - 3.5)) continue;
          const isTop = y === 14;
          const mat = y <= 5 ? 'stone' : 'ashlar';
          const col = isTop
            ? limeXZ(x, y, z)
            : y <= 7
              ? plinthStone(x, y, z)
              : (Math.abs(dx - 83) <= 2 ? limeZY(x, y, z) : limeXY(x, y, z));
          g.set(x, y, z, col, mat);
        }
      }
    }
  }
  // Subtle stone carriage wheel-guards flanking the inner road edge
  for (const side of [-1, 1]) {
    const gx = cx + side * 36;
    for (const wz of [cz - 24, cz + 23]) {
      g.box(gx - 2, 2, wz - 3, gx + 2, 7, wz + 3, plinthStone, 'stone');
      g.ellipsoid(gx, 8, wz, 2.2, 1.8, 2.6, limeXZ, 'ashlar');
    }
  }
  // Brass centerline royal way-marker inlaid flush in the road slab
  for (let z = cz - 26; z <= cz + 25; z += 1) {
    if (((z - cz + 40) % 6) < 4) {
      g.set(cx - 1, 1, z, 0xd9af4c, 'brass');
      g.set(cx, 1, z, 0xd9af4c, 'brass');
    }
  }

  // 2. Main Limestone Pier Shafts, Spandrels & Arch Wall Mass (y = 15..94)
  for (let y = 15; y <= 94; y += 1) {
    for (let z = cz - mainHalfZ; z <= cz + mainHalfZ - 1; z += 1) {
      for (let x = cx - 78; x <= cx + 77; x += 1) {
        const dx = x - (cx - 0.5);
        const adx = Math.abs(dx);
        const distArch = Math.hypot(dx, y - archSpringY);
        if (y >= archSpringY && distArch < archHalfInner) continue;
        if (y < archSpringY && adx < pierInnerX - 0.5) continue;
        // Trim exterior slightly on sides for layered pilaster depth
        if (adx > 78.5) continue;
        const isSideFace = adx > 75.5;
        const isPassageFace = (y < archSpringY && adx < pierInnerX + 1.5) || (y >= archSpringY && distArch < archHalfInner + 2.2);
        let col;
        if (isPassageFace) {
          col = creamPlaster(x, y, z);
        } else if (isSideFace) {
          col = limeZY(x, y, z);
        } else {
          col = limeXY(x, y, z);
        }
        g.set(x, y, z, col, isPassageFace ? 'plaster' : 'ashlar');
      }
    }
  }

  // 3. Recessed Coffered Barrel Vault with Gilded Rosette Bosses
  // Carve coffer pockets along inner intrados, keeping 2-vox thick solid ribs between them
  const ribZCoords = [cz - 30, cz - 16, cz - 2, cz + 12, cz + 26];
  for (let z = cz - mainHalfZ; z <= cz + mainHalfZ - 1; z += 1) {
    const isRibZ = ribZCoords.some((rz) => Math.abs(z - rz) <= 2);
    for (let angDeg = 0; angDeg <= 180; angDeg += 2) {
      const ang = (angDeg * Math.PI) / 180;
      const isRibAng = (angDeg % 30) <= 5 || (angDeg % 30) >= 25;
      const rx = cx - 0.5 + Math.cos(ang) * (archHalfInner + 0.5);
      const ry = archSpringY + Math.sin(ang) * (archHalfInner + 0.5);
      if (!isRibZ && !isRibAng) {
        // Carve 3-vox deep recessed coffer pocket
        for (let depth = 0; depth <= 2; depth += 1) {
          const px = Math.round(cx - 0.5 + Math.cos(ang) * (archHalfInner + 0.5 + depth));
          const py = Math.round(archSpringY + Math.sin(ang) * (archHalfInner + 0.5 + depth));
          g.clear(px, py, z);
        }
        // Darkened ochre backing inside coffer + central gilded rosette boss
        const bx = Math.round(cx - 0.5 + Math.cos(ang) * (archHalfInner + 3.5));
        const by = Math.round(archSpringY + Math.sin(ang) * (archHalfInner + 3.5));
        g.set(bx, by, z, shadeColorHex(creamPlaster(bx, by, z), 0.84), 'plaster');
      } else {
        const ix = Math.round(rx);
        const iy = Math.round(ry);
        g.set(ix, iy, z, limeXZ(ix, iy, z), 'ashlar');
      }
    }
  }
  // Rosette brass bosses centered inside every coffer panel
  for (let i = 0; i < ribZCoords.length - 1; i += 1) {
    const zMid = Math.round((ribZCoords[i] + ribZCoords[i + 1]) * 0.5);
    for (let angDeg = 15; angDeg <= 165; angDeg += 30) {
      const ang = (angDeg * Math.PI) / 180;
      const bx = Math.round(cx - 0.5 + Math.cos(ang) * (archHalfInner + 2.5));
      const by = Math.round(archSpringY + Math.sin(ang) * (archHalfInner + 2.5));
      g.ellipsoid(bx, by, zMid, 1.8, 1.8, 1.8, royalBrass, 'brass');
    }
  }

  // 4. Molded Archway Voussoir Rings & Brass Trim Fillet (Front +Z and Rear -Z)
  for (const dirZ of [-1, 1]) {
    const zRing = dirZ > 0 ? cz + mainHalfZ : cz - mainHalfZ - 1;
    for (let angDeg = 0; angDeg <= 180; angDeg += 1) {
      const ang = (angDeg * Math.PI) / 180;
      const blockIdx = Math.floor(angDeg / 10);
      const isKeystone = angDeg >= 83 && angDeg <= 97;
      const outer = isKeystone ? archHalfInner + 8.5 : archHalfInner + 6.2 + (blockIdx & 1 ? 0.6 : 0);
      for (let r = archHalfInner; r <= outer; r += 0.6) {
        const px = Math.round(cx - 0.5 + Math.cos(ang) * r);
        const py = Math.round(archSpringY + Math.sin(ang) * r);
        if (r >= archHalfInner + 5.2 && r <= archHalfInner + 6.2 && !isKeystone) {
          g.set(px, py, zRing + dirZ, royalBrass(px, py, zRing + dirZ), 'brass');
        } else {
          const tone = isKeystone ? 0xefe7d4 : shadeColorHex(limeXY(px, py, zRing), (blockIdx & 1) ? 1.04 : 0.96);
          g.set(px, py, zRing, tone, 'ashlar');
          g.set(px, py, zRing + dirZ, shadeColorHex(tone, 1.02), 'ashlar');
        }
      }
    }
    // Impost moldings where the arch springs from inner piers
    for (const side of [-1, 1]) {
      const xStart = side < 0 ? cx - 78 : cx + 38;
      const xEnd = side < 0 ? cx - 38 : cx + 77;
      g.box(xStart, archSpringY - 3, zRing - (dirZ > 0 ? 1 : 2), xEnd, archSpringY, zRing + (dirZ > 0 ? 2 : 1), limeXY, 'ashlar');
      g.box(xStart, archSpringY - 1, zRing + dirZ * 2, xEnd, archSpringY - 1, zRing + dirZ * 2, royalBrass, 'brass');
    }
  }

  // 4b. Recessed Framed Honor Panels along both inner carriageway pier cheeks (y = 16..48)
  for (const side of [-1, 1]) {
    const xInner = side < 0 ? cx - 38 : cx + 37;
    for (const panelZ of [cz - 16, cz + 14]) {
      for (let y = 16; y <= 46; y += 1) {
        for (let dz = -10; dz <= 10; dz += 1) {
          g.clear(xInner, y, panelZ + dz);
          g.clear(xInner + side, y, panelZ + dz);
          g.set(xInner + side * 2, y, panelZ + dz, shadeColorHex(creamPlaster(xInner, y, panelZ + dz), 0.88), 'plaster');
        }
      }
      // Ashlar border frame & subtle gilded diamond center medallion inside each inner panel
      g.box(xInner, 15, panelZ - 11, xInner, 16, panelZ + 11, limeZY, 'ashlar');
      g.box(xInner, 46, panelZ - 11, xInner, 47, panelZ + 11, limeZY, 'ashlar');
      g.box(xInner, 16, panelZ - 11, xInner, 46, panelZ - 10, limeZY, 'ashlar');
      g.box(xInner, 16, panelZ + 10, xInner, 46, panelZ + 11, limeZY, 'ashlar');
      g.ellipsoid(xInner + side, 31, panelZ, 1.3, 4.2, 4.2, royalBrass, 'brass');
      g.ellipsoid(xInner + side, 31, panelZ, 1.6, 1.8, 1.8, sunGlow, 'emissive_rune');
    }
  }

  // 5. Eight Fluted Twin Pilasters (4 Front + 4 Rear) with Attic Bases & Gilded Capitals
  const pilasterOffsets = [-71, -46, 45, 70];
  for (const dirZ of [-1, 1]) {
    const zWall = dirZ > 0 ? cz + mainHalfZ - 1 : cz - mainHalfZ;
    for (const pxOff of pilasterOffsets) {
      const px = cx + pxOff;
      // Attic stepped pedestal base (y = 15..22)
      g.box(px - 6, 15, zWall + dirZ, px + 6, 18, zWall + dirZ * 5, plinthStone, 'ashlar');
      g.box(px - 5, 19, zWall + dirZ, px + 5, 22, zWall + dirZ * 4, limeXY, 'ashlar');
      g.box(px - 5, 22, zWall + dirZ * 4, px + 5, 22, zWall + dirZ * 4, royalBrass, 'brass');
      // Fluted shaft (y = 23..81): 3 raised ribs separated by 2 crisp shadow grooves
      for (let y = 23; y <= 81; y += 1) {
        for (let dx = -4; dx <= 4; dx += 1) {
          const isFluteGroove = dx === -2 || dx === 2;
          const depth = isFluteGroove ? 2 : 3;
          for (let d = 1; d <= depth; d += 1) {
            const gz = zWall + dirZ * d;
            g.set(
              px + dx,
              y,
              gz,
              isFluteGroove ? shadeColorHex(limeXY(px + dx, y, gz), 0.86) : limeXY(px + dx, y, gz),
              'ashlar'
            );
          }
        }
      }
      // Flared gilded brass Corinthian capital & limestone abacus (y = 82..91)
      g.box(px - 5, 82, zWall + dirZ, px + 5, 84, zWall + dirZ * 4, royalBrass, 'brass');
      g.box(px - 6, 85, zWall + dirZ, px + 6, 88, zWall + dirZ * 5, royalBrass, 'brass');
      g.box(px - 7, 89, zWall + dirZ, px + 7, 91, zWall + dirZ * 6, limeXY, 'ashlar');
    }
  }

  // 6. Recessed Arched Pier Honor Niches + Royal Laurel Planters & Side Medallions
  for (const dirZ of [-1, 1]) {
    const zFace = dirZ > 0 ? cz + mainHalfZ - 1 : cz - mainHalfZ;
    for (const pierCenterOff of [-58, 57]) {
      const nx = cx + pierCenterOff;
      // Carve 4-vox deep arched honor niche between twin pilasters
      for (let y = 32; y <= 62; y += 1) {
        for (let dx = -6; dx <= 6; dx += 1) {
          if (y > 55 && Math.hypot(dx, y - 55) > 6.5) continue;
          for (let d = 0; d <= 3; d += 1) {
            g.clear(nx + dx, y, zFace - dirZ * d);
          }
          g.set(nx + dx, y, zFace - dirZ * 4, shadeColorHex(creamPlaster(nx + dx, y, zFace), 0.88), 'plaster');
        }
      }
      // Niche sill ledge + gilded miniature sun-urn inside each recessed niche
      g.box(nx - 7, 29, zFace - dirZ * 3, nx + 7, 31, zFace + dirZ * 2, limeXZ, 'ashlar');
      g.box(nx - 3, 32, zFace - dirZ * 3, nx + 3, 36, zFace - dirZ, plinthStone, 'ashlar');
      g.ellipsoid(nx, 41, zFace - dirZ * 2, 2.8, 3.8, 2.2, royalBrass, 'brass');
      g.box(nx - 2, 45, zFace - dirZ * 3, nx + 2, 46, zFace - dirZ, royalBrass, 'brass');
      // Gilded laurel crest above niche
      g.ellipsoid(nx, 66, zFace + dirZ, 3.5, 2.2, 1.5, royalBrass, 'brass');
      // Draped royal crimson-and-gold standards hanging proudly from the inner attic bar on front & rear
      drawRoyalStandard(g, nx, 84, zFace, dirZ, 6, 30, royalBrass, bronzeIron, crimsonCloth, goldSilk);
    }
    // Twin clipped royal bay-laurel urns grounded squarely on front/rear pier plinth wings
    for (const urnX of [cx - 72, cx + 71]) {
      const uz = zFace + dirZ * 4;
      g.box(urnX - 4, 15, uz - 3, urnX + 4, 21, uz + 3, plinthStone, 'ashlar');
      g.box(urnX - 5, 21, uz - 4, urnX + 5, 22, uz + 4, royalBrass, 'brass');
      g.ellipsoid(urnX, 28, uz, 4.6, 5.4, 3.8, laurelLeaf, 'foliage');
      g.ellipsoid(urnX, 34, uz, 3.2, 3.6, 2.8, laurelLeaf, 'foliage');
    }
  }
  // Carved blind arches & brass rosettes on outer -X / +X pier flanks for 360-degree craft
  for (const side of [-1, 1]) {
    const xFace = side > 0 ? cx + 77 : cx - 78;
    for (let y = 30; y <= 70; y += 1) {
      for (let dz = -14; dz <= 14; dz += 1) {
        if (y > 56 && Math.hypot(dz, y - 56) > 14) continue;
        for (let d = 0; d <= 2; d += 1) {
          g.clear(xFace - side * d, y, cz + dz);
        }
        g.set(xFace - side * 3, y, cz + dz, shadeColorHex(creamPlaster(xFace, y, cz + dz), 0.9), 'plaster');
      }
    }
    g.box(xFace - side * 3, 28, cz - 15, xFace + side * 2, 29, cz + 15, limeXZ, 'ashlar');
    // Hanging brass royal plaque medallion centered inside side blind arch
    for (let dy = -6; dy <= 6; dy += 1) {
      for (let dz = -6; dz <= 6; dz += 1) {
        const dist = Math.hypot(dy, dz);
        if (dist <= 6.2) {
          g.set(xFace - side * 2, 48 + dy, cz + dz, royalBrass(xFace, 48 + dy, cz + dz), 'brass');
        }
        if (dist <= 2.4) {
          g.set(xFace - side, 48 + dy, cz + dz, sunGlow(xFace, 48 + dy, cz + dz), 'emissive_rune');
        }
      }
    }
  }

  // 7. Twin Gilded-Brass Sunburst Keystone Medallions (Front +Z & Rear -Z)
  for (const dirZ of [-1, 1]) {
    const zFace = dirZ > 0 ? cz + mainHalfZ : cz - mainHalfZ - 1;
    drawSunburstMedallionZ(g, cx - 1, 95, zFace, dirZ, 12.5, royalBrass, sunGlow);
  }

  // 8. Classical Entablature, Recessed Laurel Frieze, Dentils & Overhanging Cornice (y = 92..116)
  for (let y = 92; y <= 116; y += 1) {
    let extX;
    let extZ;
    if (y <= 95) { extX = 79; extZ = 34; }
    else if (y <= 106) { extX = 78; extZ = 33; }
    else if (y <= 110) { extX = 81; extZ = 36; }
    else if (y <= 114) { extX = 83; extZ = 39; }
    else { extX = 82; extZ = 38; }

    for (let z = cz - extZ; z <= cz + extZ - 1; z += 1) {
      for (let x = cx - extX; x <= cx + extX - 1; x += 1) {
        const isFriezeBand = y >= 97 && y <= 105;
        const isOuter = Math.abs(x - (cx - 0.5)) >= extX - 1.5 || Math.abs(z - (cz - 0.5)) >= extZ - 1.5;
        if (isFriezeBand && isOuter && y >= 98 && y <= 104) {
          g.set(x, y, z, shadeColorHex(creamPlaster(x, y, z), 0.92), 'plaster');
        } else if (y === 96 || y === 106) {
          g.set(x, y, z, isOuter ? royalBrass(x, y, z) : limeXZ(x, y, z), isOuter ? 'brass' : 'ashlar');
        } else {
          g.set(x, y, z, y >= 111 ? limeXZ(x, y, z) : limeXY(x, y, z), 'ashlar');
        }
      }
    }
  }
  // Crisp projecting dentil blocks along front, rear, and sides under the main cornice (y = 108..110)
  for (let x = cx - 80; x <= cx + 79; x += 4) {
    for (const dirZ of [-1, 1]) {
      g.box(x, 108, cz + dirZ * 35, x + 1, 110, cz + dirZ * 37, limeXY, 'ashlar');
    }
  }
  for (let z = cz - 34; z <= cz + 33; z += 4) {
    for (const side of [-1, 1]) {
      g.box(cx + side * 79, 108, z, cx + side * 81, 110, z + 1, limeZY, 'ashlar');
    }
  }
  // Raised gilded triglyph studs spaced across the entablature frieze
  for (const fx of [-72, -56, -40, -24, 24, 40, 56, 72]) {
    for (const dirZ of [-1, 1]) {
      g.box(cx + fx - 2, 98, cz + dirZ * 33, cx + fx + 2, 104, cz + dirZ * 34, royalBrass, 'brass');
    }
  }

  // 9. Attic Inscription Story, Corner Royal Braziers & Morningstar Crown Crest (y = 117..147)
  // Recessed central attic parapet deck
  g.box(cx - 72, 117, cz - 26, cx + 71, 128, cz + 25, limeXY, 'ashlar');
  // Recessed attic gilded inscription tablets (front & rear)
  for (const dirZ of [-1, 1]) {
    const zTab = dirZ > 0 ? cz + 25 : cz - 26;
    g.box(cx - 40, 119, zTab, cx + 39, 126, zTab, shadeColorHex(creamPlaster(cx, 122, zTab), 0.85), 'plaster');
    // Brass tablet molding frame + sculpted heraldic script bars
    g.box(cx - 42, 118, zTab + dirZ, cx + 41, 118, zTab + dirZ, royalBrass, 'brass');
    g.box(cx - 42, 127, zTab + dirZ, cx + 41, 127, zTab + dirZ, royalBrass, 'brass');
    g.box(cx - 42, 118, zTab + dirZ, cx - 41, 127, zTab + dirZ, royalBrass, 'brass');
    g.box(cx + 40, 118, zTab + dirZ, cx + 41, 127, zTab + dirZ, royalBrass, 'brass');
    for (let tx = -32; tx <= 30; tx += 7) {
      g.box(cx + tx, 121, zTab + dirZ, cx + tx + 4, 122, zTab + dirZ, royalBrass, 'brass');
      g.box(cx + tx + 1, 124, zTab + dirZ, cx + tx + 3, 125, zTab + dirZ, royalBrass, 'brass');
    }
  }
  // Attic coping rim
  g.box(cx - 75, 129, cz - 28, cx + 74, 131, cz + 27, limeXZ, 'ashlar');
  // Twin flanking attic pedestals crowned proudly with glowing amber royal brazier urns atop the coping deck
  for (const bx of [cx - 62, cx + 61]) {
    drawRoyalBrazierUrn(g, bx, 132, cz, royalBrass, limeXY, bronzeIron, amberGlass, sunGlow);
  }
  // Central stepped crown pediment & radiant Morningstar crest peaking cleanly at y = 147 (7.40m!)
  g.box(cx - 24, 132, cz - 14, cx + 23, 136, cz + 13, limeXY, 'ashlar');
  g.box(cx - 18, 137, cz - 10, cx + 17, 139, cz + 9, royalBrass, 'brass');
  g.ellipsoid(cx - 0.5, 141, cz - 0.5, 10, 4.5, 5.5, royalBrass, 'brass');
  g.ellipsoid(cx - 0.5, 141, cz - 0.5, 5.0, 3.0, 6.2, sunGlow, 'emissive_rune');
  // Sculpted radiating golden crown spikes reaching exact y = 147 (148 vox = 7.40m)
  drawLine6(g, cx, 140, cz, cx, 147, cz, royalBrass, 'brass', 1.2);
  drawLine6(g, cx - 1, 140, cz - 1, cx - 1, 146, cz - 1, royalBrass, 'brass', 1.1);
  drawLine6(g, cx - 10, 139, cz, cx - 15, 145, cz, royalBrass, 'brass', 1.0);
  drawLine6(g, cx + 9, 139, cz, cx + 14, 145, cz, royalBrass, 'brass', 1.0);
  drawLine6(g, cx - 5, 140, cz, cx - 8, 146, cz, royalBrass, 'brass', 1.0);
  drawLine6(g, cx + 4, 140, cz, cx + 7, 146, cz, royalBrass, 'brass', 1.0);

  return g;
}

export function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_royal_road`,
      minX: -1.9,
      maxX: 1.9,
      minZ: -1.9,
      maxZ: 1.9,
      topY: 0.1,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_west_pier_plinth`,
      minX: -4.2,
      maxX: -1.9,
      minZ: -2.0,
      maxZ: 2.0,
      topY: 0.75,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_east_pier_plinth`,
      minX: 1.9,
      maxX: 4.2,
      minZ: -2.0,
      maxZ: 2.0,
      topY: 0.75,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_attic_walkway`,
      minX: -3.75,
      maxX: 3.75,
      minZ: -1.4,
      maxZ: 1.4,
      topY: 6.6,
      bottomY: 5.85,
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
  handle.rawPruned = prunedCount;
  handle.surfaceSpans = SURFACE_SPANS;
  if (handle.stats && typeof handle.stats === 'object' && Object.isExtensible(handle.stats)) {
    handle.stats.rawPruned = prunedCount;
  }
  if (handle.object3D) {
    handle.object3D.name = entryId;
    handle.object3D.craftTier = 'v3_mastercraft';
    if (handle.object3D.userData) {
      handle.object3D.userData.craftTier = 'v3_mastercraft';
      handle.object3D.userData.biomeId = BIOME_ID;
      handle.object3D.userData.atlasBeltId = ATLAS_BELT_ID;
      handle.object3D.userData.polityId = POLITY_ID;
      handle.object3D.userData.prunedFloatingVoxels = prunedCount;
      handle.object3D.userData.rawPruned = prunedCount;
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
  name: '晨辉日冕凯旋拱门',
  nameEn: 'Morningstar Sun Triumph Arch',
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
