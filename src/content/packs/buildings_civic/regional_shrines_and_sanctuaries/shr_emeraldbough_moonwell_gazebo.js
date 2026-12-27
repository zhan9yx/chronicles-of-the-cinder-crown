/**
 * @file src/content/packs/buildings_civic/regional_shrines_and_sanctuaries/shr_emeraldbough_moonwell_gazebo.js
 * Emerald Bough Moonwell Gazebo (`whispering_forest`, `concord_emerald_bough`).
 *
 * Sculpted at VS = 0.05m (5.20m W x 5.40m H x 5.20m D):
 * - Hexagonal mossy granite terrace dais anchored inside woodland loam & fern apron
 * - Six graceful carved pale-birch columns with lenticel grain, stone plinths & knee braces
 * - Carved DRY celadon moon-basin at center (`fluidContainers: [{ initialMass: 0, dryShell: true, forbidStaticWater: true }]`,
 *   ZERO pre-baked static fluid voxels!) with crescent brass inlay on its dry inner bowl
 * - Double-tier moss-draped pagoda-style sweeping hexagonal canopy roof with upturned eaves,
 *   clerestory birch lantern neck & turned brass moon-finial orb crowning exact 5.40m
 * - Suspended hexagonal emerald dew-lanterns (emissive_rune behind clear glass panes) & climbing ivy
 */

import { VoxelCraftGrid, lerpColorHex, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { dressedBlockColor, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  VOXEL_SIZE_METERS,
  clamp,
  drawBeam6,
  drawFernTuft,
  drawLine6,
  finishShrineHandle,
  hash2,
  pinFootprintBounds,
} from './shrine_helpers.js';

export const entryId = 'shr_emeraldbough_moonwell_gazebo';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'whispering_forest';
export const ATLAS_BELT_ID = 'silverwoods';
export const POLITY_ID = 'concord_emerald_bough';
export const forbidStaticWater = true;

export const MATERIAL_KEYS = Object.freeze([
  'ashlar',
  'stone',
  'timber',
  'tile',
  'glaze',
  'brass',
  'foliage',
  'soil',
  'glass',
  'emissive_rune',
]);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'emeraldbough_celadon_moon_basin_dry',
    closedShell: true,
    dryShell: true,
    forbidStaticWater: true,
    initialMass: 0,
    shape: 'hexagonal_carved_moon_basin',
    floorY: 0.6,
    rimY: 1.05,
  }),
]);

/**
 * Signed hexagonal radial distance normalized so 1.0 equals hexagon boundary.
 * Flat faces sit along +/-Z (or rotated by 30° so corners point cleanly toward +/-Z).
 */
function hexNorm(dx, dz, radius) {
  const ax = Math.abs(dx);
  const az = Math.abs(dz);
  // Pointy-top along Z axis (matches entrance openings centered on +Z/-Z flat edges if we swap!)
  // Here flat edges sit at +/-Z so front (+Z) entrance stair is square-on & generous.
  return Math.max(az, ax * 0.8660254 + az * 0.5) / radius;
}

function buildGrid() {
  const dimX = 112;
  const dimY = 116;
  const dimZ = 112;
  const cx = 56;
  const cz = 56;

  // Exact target footprint: 104 x 108 x 104 voxels = 5.20m W x 5.40m H x 5.20m D
  const xMin = 4;
  const xMax = 107;
  const zMin = 4;
  const zMax = 107;

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  const paleStoneXZ = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0xc8cbbd,
    plane: 'xz',
    blockW: 8,
    blockD: 8,
    mortarHex: 0x7e8374,
    variation: 0.06,
    seed: 201,
  });
  const paleStoneXY = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0xbec2b3,
    plane: 'xy',
    courseH: 5,
    blockW: 10,
    mortarHex: 0x767b6c,
    variation: 0.06,
    seed: 207,
  });
  const mossStone = (x, y, z) => {
    const w = Math.sin(x * 0.16 + z * 0.18) + Math.cos(y * 0.22 - x * 0.14);
    const base = dressedBlockColor(x, y, z, { baseHex: 0x8f9487, plane: 'xz', blockW: 6, blockD: 6, mortarHex: 0x575d51, variation: 0.07, seed: 211 });
    return w > 0.45 ? lerpColorHex(base, 0x4b753b, 0.46) : base;
  };
  const paleBirch = (x, y, z) => {
    const barkBand = (y % 7 === 0 && hash2(Math.floor(x / 3), Math.floor(y / 2) + z, 223) > 0.62);
    if (barkBand) return 0x6f685a;
    const grain = Math.sin(x * 0.35 + z * 0.35 + y * 0.06) * 0.5 + 0.5;
    return lerpColorHex(0xd0c7b2, 0xe7dfd0, grain * 0.7 + 0.2);
  };
  const carvedTrim = paint('timber', 0x9b8f78, { plane: 'xy', plankW: 3, plankLen: 16, variance: 0.06 });
  const pagodaRoof = (x, y, z) => {
    const r = Math.hypot(x - cx, z - cz);
    const rowShade = (Math.floor(r) % 3 === 0) ? 0.87 : 1.04;
    const tone = Math.sin(x * 0.13 + z * 0.17) > 0.1 ? 0x3b6156 : 0x2e4e46;
    return shadeColorHex(tone, rowShade);
  };
  const celadonGlaze = (x, y, z) => {
    const swirl = Math.sin((x - cx) * 0.25 + (z - cz) * 0.25 + y * 0.3) * 0.5 + 0.5;
    return lerpColorHex(0x6e9d8e, 0xa8d1c1, swirl * 0.75 + 0.18);
  };
  const elfBrass = (x, y, z) => {
    const s = Math.sin(x * 0.2 + y * 0.25 + z * 0.22) * 0.5 + 0.5;
    return lerpColorHex(0x9b8544, 0xd8be6b, s * 0.7 + 0.2);
  };
  const forestMoss = (x, y, z) => {
    const w = Math.sin(x * 0.18 + y * 0.14) + Math.cos(z * 0.21 - y * 0.16);
    if (w > 0.75) return 0x6ea84f;
    if (w > 0.0) return 0x477d38;
    return 0x2c5725;
  };
  const ivyLeaf = (x, y, z) => {
    const w = Math.sin(x * 0.24 - y * 0.2 + z * 0.22);
    return w > 0.45 ? 0x64b357 : w > -0.25 ? 0x3a8436 : 0x245925;
  };
  const dewGlow = (x, y, z) => {
    const p = Math.sin(x * 0.4 + y * 0.45 + z * 0.4) * 0.5 + 0.5;
    return p > 0.6 ? 0xb4ffe9 : p > 0.25 ? 0x49f0ab : 0x1fbf7c;
  };
  const woodlandSoil = paint('plaster', 0x433528, { plane: 'xz', variance: 0.09 });

  // ---------------------------------------------------------------------------
  // 1. Woodland Loam Apron, Hexagonal Dais & Mossy Stone Steps (y = 0..10)
  // ---------------------------------------------------------------------------
  const daisTopY = 10; // 0.50m
  for (let z = zMin; z <= zMax; z += 1) {
    for (let x = xMin; x <= xMax; x += 1) {
      const dx = x - cx;
      const dz = z - cz;
      const hOuter = hexNorm(dx, dz, 49);
      const keepCardinal = (Math.abs(dx) >= 48 && Math.abs(dz) <= 7) || (Math.abs(dz) >= 48 && Math.abs(dx) <= 7);
      if (hOuter > 1.04 && !keepCardinal) continue;

      if (hOuter > 0.90) {
        const isMoss = hash2(x >> 1, z >> 1, 241) > 0.42;
        g.set(x, 0, z, woodlandSoil(x, 0, z), 'soil');
        g.set(x, 1, z, isMoss ? forestMoss(x, 1, z) : woodlandSoil(x, 1, z), isMoss ? 'foliage' : 'soil');
      } else {
        g.set(x, 0, z, mossStone(x, 0, z), 'stone');
        g.set(x, 1, z, mossStone(x, 1, z), 'stone');
      }
    }
  }
  pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, mossStone, 'stone');

  // Lower hex terrace step (y = 2..5) & upper pavilion dais (y = 6..10)
  for (let z = cz - 44; z <= cz + 44; z += 1) {
    for (let x = cx - 48; x <= cx + 48; x += 1) {
      const h = hexNorm(x - cx, z - cz, 40);
      if (h <= 1.08) {
        for (let y = 2; y <= 5; y += 1) {
          g.set(x, y, z, y === 5 || h > 1.01 ? paleStoneXZ(x, y, z) : mossStone(x, y, z), y === 5 || h > 1.01 ? 'ashlar' : 'stone');
        }
      }
      if (h <= 0.96) {
        for (let y = 6; y <= daisTopY; y += 1) {
          if (y === daisTopY) {
            // Subtle inlaid brass ring framing the dry moon-basin center
            const r = Math.hypot(x - cx, z - cz);
            if (r >= 19.5 && r <= 21.2) {
              g.set(x, y, z, elfBrass(x, y, z), 'brass');
            } else {
              g.set(x, y, z, paleStoneXZ(x, y, z), 'ashlar');
            }
          } else {
            g.set(x, y, z, h > 0.91 ? paleStoneXY(x, y, z) : mossStone(x, y, z), h > 0.91 ? 'ashlar' : 'stone');
          }
        }
      }
    }
  }

  // Broad welcoming hexagonal entrance steps on both front (+Z) and rear (-Z)
  for (const dir of [-1, 1]) {
    g.box(cx - 14, 2, cz + dir * 37, cx + 14, 5, cz + dir * 47, paleStoneXZ, 'ashlar');
    g.box(cx - 13, 6, cz + dir * 35, cx + 13, 8, cz + dir * 42, paleStoneXZ, 'ashlar');
  }

  // Ground fern clusters tucked around hexagonal base flanks
  const ferns = [
    [cx - 39, 2, cz + 21], [cx + 39, 2, cz + 21],
    [cx - 39, 2, cz - 21], [cx + 39, 2, cz - 21],
    [cx - 23, 2, cz + 39], [cx + 23, 2, cz - 39],
  ];
  for (const [fx, fy, fz] of ferns) {
    drawFernTuft(g, fx, fy, fz, forestMoss, 6, 4);
    g.ellipsoid(fx, fy, fz, 2.8, 1.8, 2.8, forestMoss, 'foliage');
  }

  // ---------------------------------------------------------------------------
  // 2. Carved DRY Celadon Moon-Basin (Center, ZERO Static Water!)
  // ---------------------------------------------------------------------------
  // Lotus-petal carved stone pedestal (y = 11..13)
  for (let y = daisTopY + 1; y <= 13; y += 1) {
    const r = y === 11 ? 11.5 : y === 12 ? 9.5 : 10.5;
    for (let dz = -13; dz <= 13; dz += 1) {
      for (let dx = -13; dx <= 13; dx += 1) {
        if (hexNorm(dx, dz, r) <= 1.0) {
          g.set(cx + dx, y, cz + dz, paleStoneXY(cx + dx, y, cz + dz), 'ashlar');
        }
      }
    }
  }
  // Hollow flared hexagonal celadon ceramic bowl (y = 12..21 -> dry floor at y=12, rim at y=21!)
  for (let y = 13; y <= 21; y += 1) {
    const t = (y - 13) / 8;
    const outerR = 10.5 + t * 5.2;
    const innerR = y <= 13 ? 0 : outerR - 2.6;
    for (let dz = -18; dz <= 18; dz += 1) {
      for (let dx = -18; dx <= 18; dx += 1) {
        const ho = hexNorm(dx, dz, outerR);
        if (ho > 1.0) continue;
        const hi = innerR > 0 ? hexNorm(dx, dz, innerR) : 2.0;
        if (y === 13 || hi >= 1.0) {
          // Ribbed outer lip & subtle brass rim trim
          const isRimTrim = y === 21 && ho > 0.88 && ho <= 0.96;
          g.set(cx + dx, y, cz + dz, isRimTrim ? elfBrass(cx + dx, y, cz + dz) : celadonGlaze(cx + dx, y, cz + dz), isRimTrim ? 'brass' : 'glaze');
        }
      }
    }
  }
  // Dry carved brass crescent-moon inlay flush inside bottom of dry celadon basin (y = 13)
  for (let dz = -6; dz <= 6; dz += 1) {
    for (let dx = -6; dx <= 6; dx += 1) {
      const inOuter = Math.hypot(dx, dz) <= 5.2;
      const inCutout = Math.hypot(dx - 2.0, dz - 0.8) <= 4.3;
      if (inOuter && !inCutout) {
        g.set(cx + dx, 13, cz + dz, elfBrass(cx + dx, 13, cz + dz), 'brass');
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 3. Six Carved Pale-Birch Pavilion Columns, Balustrades & Climbing Ivy
  // ---------------------------------------------------------------------------
  const colR = 36;
  const colTopY = 62;
  const colPositions = [];
  for (let i = 0; i < 6; i += 1) {
    const ang = (i * Math.PI) / 3; // Vertices at +-X, +-60 deg, keeping flat front (+Z) & rear (-Z) bays wide open!
    colPositions.push([Math.round(cx + Math.cos(ang) * colR), Math.round(cz + Math.sin(ang) * colR), ang]);
  }

  for (let i = 0; i < colPositions.length; i += 1) {
    const [px, pz, ang] = colPositions[i];
    // Carved stone plinth shoe
    g.box(px - 3, daisTopY + 1, pz - 3, px + 3, daisTopY + 5, pz + 3, paleStoneXY, 'ashlar');
    // Pale-birch fluted shaft (y = 16..63, seated cleanly inside lower pagoda soffit without poking roof!)
    for (let y = daisTopY + 6; y <= colTopY + 1; y += 1) {
      const r = y < 22 || y > 56 ? 2.6 : 2.2;
      g.ellipsoid(px, y, pz, r, 0.7, r, paleBirch, 'timber');
    }
    // Carved flared lotus capital + brass collar band
    g.box(px - 3, 55, pz - 3, px + 3, 56, pz + 3, elfBrass, 'brass');
    g.box(px - 4, 57, pz - 4, px + 4, 61, pz + 4, carvedTrim, 'timber');

    // Climbing woody ivy spiraling up 3 alternating columns
    if (i % 2 === 0) {
      for (let y = daisTopY + 5; y <= 58; y += 1) {
        const spiralA = ang + (y - daisTopY) * 0.16;
        const vx = Math.round(px + Math.cos(spiralA) * 2.8);
        const vz = Math.round(pz + Math.sin(spiralA) * 2.8);
        drawLine6(g, px, y, pz, vx, y, vz, y % 2 === 0 ? ivyLeaf : carvedTrim, y % 2 === 0 ? 'foliage' : 'timber', 0.9);
        if (y % 5 === 0) {
          g.ellipsoid(vx, y, vz, 2.2, 1.5, 2.2, ivyLeaf, 'foliage');
        }
      }
    }
  }

  // Hexagonal ring tie-beams, graceful knee braces & open side balustrades (keep +Z/-Z bays clear!)
  for (let i = 0; i < 6; i += 1) {
    const [x0, z0] = colPositions[i];
    const [x1, z1] = colPositions[(i + 1) % 6];
    // Upper ring beam connecting every pair of columns (solid 3x3 cross section)
    drawBeam6(g, x0 - 1, 58, z0 - 1, x1 - 1, 58, z1 - 1, carvedTrim, 'timber', 2, 3, 2);
    // Curved diagonal knee braces framing every arch opening overhead
    const mx1 = Math.round(x0 + (x1 - x0) * 0.25);
    const mz1 = Math.round(z0 + (z1 - z0) * 0.25);
    const mx2 = Math.round(x0 + (x1 - x0) * 0.75);
    const mz2 = Math.round(z0 + (z1 - z0) * 0.75);
    drawLine6(g, x0, 47, z0, mx1, 59, mz1, paleBirch, 'timber', 1.2);
    drawLine6(g, x1, 47, z1, mx2, 59, mz2, paleBirch, 'timber', 1.2);

    // Low carved birch bench-balustrade rails on the 4 side bays (i !== 1 front +Z and i !== 4 rear -Z)
    if (i !== 1 && i !== 4) {
      drawBeam6(g, x0, daisTopY + 12, z0, x1, daisTopY + 12, z1, paleBirch, 'timber', 1, 1, 1);
      drawBeam6(g, x0, daisTopY + 6, z0, x1, daisTopY + 6, z1, carvedTrim, 'timber', 1, 1, 1);
      for (const t of [0.25, 0.5, 0.75]) {
        const bx = Math.round(x0 + (x1 - x0) * t);
        const bz = Math.round(z0 + (z1 - z0) * t);
        g.box(bx - 1, daisTopY + 1, bz - 1, bx + 1, daisTopY + 12, bz + 1, paleBirch, 'timber');
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 4. Double-Tier Moss-Draped Pagoda Canopy Roof & Brass Moon Finial (5.40m!)
  // ---------------------------------------------------------------------------
  // Lower sweeping concave upturned hexagonal roof tier (y = 56..75)
  const lowerRMax = 44;
  const lowerRMin = 20;
  for (let z = zMin + 1; z <= zMax - 1; z += 1) {
    for (let x = xMin + 1; x <= xMax - 1; x += 1) {
      const dx = x - cx;
      const dz = z - cz;
      const h = hexNorm(dx, dz, lowerRMax);
      if (h > 1.0 || h < lowerRMin / lowerRMax) continue;
      // Graceful concave pagoda sweep + subtle corner upturn near hex vertices!
      const ang = Math.atan2(dz, dx);
      const vertexPull = Math.pow(Math.abs(Math.cos(ang * 3)), 4);
      const t = clamp((1.0 - h) / (1.0 - lowerRMin / lowerRMax), 0, 1);
      const baseY = 56 + Math.pow(t, 1.35) * 19 + (1 - t) * vertexPull * 3.8;
      const ry = Math.round(baseY);
      // Exposed birch soffit backing under verdigris shingle slope (2-vox thick for airtight column join!)
      g.set(x, ry - 2, z, carvedTrim(x, ry - 2, z), 'timber');
      g.set(x, ry - 1, z, carvedTrim(x, ry - 1, z), 'timber');
      g.set(x, ry, z, pagodaRoof(x, ry, z), 'tile');
      g.set(x, ry + 1, z, pagodaRoof(x, ry + 1, z), 'tile');
      // Soft organic moss drapes hugging outer eaves & ridge joints
      if (t < 0.45 && hash2(Math.floor(x / 3), Math.floor(z / 3), 271) > 0.62) {
        g.set(x, ry + 2, z, forestMoss(x, ry + 2, z), 'foliage');
      }
    }
  }
  // Six carved upturned pagoda hip ridge ribs tying eaves cleanly to upper drum & column tops
  for (let i = 0; i < 6; i += 1) {
    const ang = (i * Math.PI) / 3;
    const tx = cx + Math.cos(ang) * (lowerRMax * 1.11);
    const tz = cz + Math.sin(ang) * (lowerRMax * 1.11);
    const ix = cx + Math.cos(ang) * (lowerRMin * 0.92);
    const iz = cz + Math.sin(ang) * (lowerRMin * 0.92);
    drawLine6(g, ix, 75, iz, tx, 59, tz, elfBrass, 'brass', 1.0);
    drawLine6(g, tx, 59, tz, Math.max(xMin + 1, Math.min(xMax - 1, tx + Math.cos(ang) * 2.0)), 62, Math.max(zMin + 1, Math.min(zMax - 1, tz + Math.sin(ang) * 2.0)), elfBrass, 'brass', 0.9);
  }

  // Airy carved pale-birch clerestory lantern neck bridging lower and upper tiers (y = 71..81)
  for (let y = 71; y <= 81; y += 1) {
    for (let dz = -22; dz <= 22; dz += 1) {
      for (let dx = -22; dx <= 22; dx += 1) {
        const h = hexNorm(dx, dz, 21);
        if (h <= 1.0 && h >= 0.82) {
          const isPost = Math.abs(Math.cos(Math.atan2(dz, dx) * 3)) > 0.88 || y <= 73 || y >= 79;
          g.set(cx + dx, y, cz + dz, isPost ? paleBirch(cx + dx, y, cz + dz) : 0x2f5349, isPost ? 'timber' : 'glass');
        }
      }
    }
  }

  // Upper graceful pagoda cap tier (y = 79..99)
  const upperRMax = 28;
  for (let z = cz - 30; z <= cz + 30; z += 1) {
    for (let x = cx - 32; x <= cx + 32; x += 1) {
      const dx = x - cx;
      const dz = z - cz;
      const h = hexNorm(dx, dz, upperRMax);
      if (h > 1.0) continue;
      const ang = Math.atan2(dz, dx);
      const vertexPull = Math.pow(Math.abs(Math.cos(ang * 3)), 4);
      const t = 1.0 - h;
      const ry = Math.round(79 + Math.pow(t, 1.3) * 19 + (1 - t) * vertexPull * 3.0);
      g.set(x, ry - 1, z, carvedTrim(x, ry - 1, z), 'timber');
      g.set(x, ry, z, pagodaRoof(x, ry, z), 'tile');
      g.set(x, ry + 1, z, pagodaRoof(x, ry + 1, z), 'tile');
      if (t < 0.35 && hash2(Math.floor(x / 3), Math.floor(z / 3), 283) > 0.68) {
        g.set(x, ry + 2, z, forestMoss(x, ry + 2, z), 'foliage');
      }
    }
  }
  // Upper cap solid hip ridge ribs + central brass moon-finial orb (exact y = 107 -> 5.40m!)
  for (let i = 0; i < 6; i += 1) {
    const ang = (i * Math.PI) / 3;
    const tx = cx + Math.cos(ang) * (upperRMax * 1.06);
    const tz = cz + Math.sin(ang) * (upperRMax * 1.06);
    drawLine6(g, cx, 98, cz, tx, 81, tz, elfBrass, 'brass', 0.85);
  }
  // Solid turned finial pedestal & moon-orb crowning exact y = 107 (5.40m)
  g.ellipsoid(cx, 99, cz, 4.2, 1.8, 4.2, elfBrass, 'brass');
  g.box(cx - 1, 99, cz - 1, cx + 1, 105, cz + 1, elfBrass, 'brass');
  g.ellipsoid(cx, 105, cz, 2.2, 2.2, 2.2, elfBrass, 'brass');
  g.ellipsoid(cx, 105, cz, 1.2, 1.2, 1.2, dewGlow, 'emissive_rune');

  // ---------------------------------------------------------------------------
  // 5. Six Hanging Emerald Dew-Lanterns Under Upturned Pagoda Eaves
  // ---------------------------------------------------------------------------
  for (let i = 0; i < 6; i += 1) {
    const ang = (i * Math.PI) / 3;
    const lx = Math.round(cx + Math.cos(ang) * 43);
    const lz = Math.round(cz + Math.sin(ang) * 43);
    // Solid 6-connected brass suspension chain anchored solidly into hip rib underside
    drawLine6(g, lx, 62, lz, lx, 47, lz, elfBrass, 'brass', 0.8);
    // Filigree lotus cap & base ring
    g.box(lx - 2, 46, lz - 2, lx + 2, 47, lz + 2, elfBrass, 'brass');
    g.box(lx - 2, 40, lz - 2, lx + 2, 41, lz + 2, elfBrass, 'brass');
    // Glass lantern shell enclosing bright 2x2x3 emerald dew core (emissive_rune)
    g.box(lx - 2, 42, lz - 2, lx + 2, 45, lz + 2, 0xb8f5df, 'glass');
    g.box(lx - 1, 42, lz - 1, lx + 1, 45, lz + 1, dewGlow, 'emissive_rune');
    // Hanging brass tassel drop
    g.box(lx, 38, lz, lx + 1, 40, lz + 1, elfBrass, 'brass');
  }

  return g;
}

export function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_front_step`,
      minX: -0.7,
      maxX: 0.7,
      minZ: 1.75,
      maxZ: 2.35,
      topY: 0.3,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_hex_terrace`,
      minX: -1.85,
      maxX: 1.85,
      minZ: -1.85,
      maxZ: 1.85,
      topY: 0.55,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_dry_basin_floor`,
      minX: -0.55,
      maxX: 0.55,
      minZ: -0.55,
      maxZ: 0.55,
      topY: 0.65,
      bottomY: 0.55,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'glaze',
    }),
  ]);
}

export const SURFACE_SPANS = buildSurfaceSpans();

export function buildVisual(ctx = {}) {
  const g = buildGrid();
  return finishShrineHandle(entryId, g, ctx, {
    biomeId: BIOME_ID,
    atlasBeltId: ATLAS_BELT_ID,
    polityId: POLITY_ID,
    surfaceSpans: SURFACE_SPANS,
    forbidStaticWater,
    fluidContainers,
    heightGroundShade: 0.11,
  });
}

export function build(idOrCtx = entryId, ctx = {}) {
  if (idOrCtx !== null && typeof idOrCtx === 'object' && !Array.isArray(idOrCtx)) {
    return buildVisual(idOrCtx);
  }
  return buildVisual(ctx);
}

export const entry = Object.freeze({
  id: entryId,
  name: '翡翠枝盟月井凉亭',
  nameEn: 'Emerald Bough Moonwell Gazebo',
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
