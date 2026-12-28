/**
 * @file src/content/packs/buildings_rural/pastoral_vineyards_and_greenhouses/agr_royal_botanical_glass_conservatory.js
 * Royal Botanical Glass Conservatory (`wildflower_meadow`, `kingdom_morningstar`).
 *
 * Sculpted at VS = 0.05m (6.60m W x 5.80m H x 5.40m D -> 132 x 116 x 108 vox):
 * - Cream-limestone dressed ashlar plinth, chamfered garden terrace, corner pilasters & quoins
 * - Arched wrought-iron barrel-vaulted wings + octagonal central drum & soaring dome
 *   clad in smooth horizontal-banded translucent `glass` (zero checkerboard!)
 * - Ornate bronze cupola lantern & finial spire peaking at 5.80m exact
 * - Honest unobstructed 1.40m W x 2.30m H arched bronze double doorway (+Z) with
 *   swung-open glazed double door leaves flanking the jambs
 * - Lush interior revealed through translucent glass: 4 potted/planted citrus trees studded
 *   with glossy golden-orange fruit, flowering rose/lavender shrub beds, DRY octagonal
 *   stone watering basin (`fluidContainers`, initialMass: 0, zero static water), and
 *   warm hanging conservatory lanterns (`emissive_rune`)
 */

import { VoxelCraftGrid, lerpColorHex, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { dressedBlockColor, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  VOXEL_SIZE_METERS,
  drawBeam6,
  drawCitrusTree,
  drawFootprintAnchors,
  drawHangingLantern,
  drawLine6,
  finishPastoralHandle,
  hash2,
  hash3,
} from './pastoral_helpers.js';

export const entryId = 'agr_royal_botanical_glass_conservatory';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'wildflower_meadow';
export const ATLAS_BELT_ID = 'windward_meadows';
export const POLITY_ID = 'kingdom_morningstar';
export const DOOR_CLEAR_WIDTH_M = 1.4; // 28 vox clear arched bronze doorway!
export const forbidStaticWater = true;

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'plaster',
  'timber',
  'iron',
  'brass',
  'glass',
  'soil',
  'foliage',
  'glaze',
  'emissive_rune',
]);

// Clear entry runs straight through Z from approach apron into atrium: x in [56..83] (cx=70 -> -14..+13 = 28 vox = 1.40m)
export const DOOR_PROBE = Object.freeze({
  floorYVox: 4,
  xMinOff: -14,
  xMaxOff: 13,
  minClearHeightVox: 46, // y = 5..50 -> 2.30m clear headroom!
  zMinOff: 16,           // z = 74..108 unobstructed entry corridor from outside apron into atrium
  zMaxOff: 50,
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'basin_conservatory_dry_fountain',
    kind: 'open_basin',
    fluidType: 'water',
    centerMeters: Object.freeze({ x: 0.0, y: 0.45, z: -0.4 }),
    rimY: 0.7,
    capacityLiters: 180,
    closedShell: true,
    dryShell: true,
    forbidStaticWater: true,
    initialMass: 0,
  }),
]);

function buildGrid() {
  const dimX = 140;
  const dimY = 120;
  const dimZ = 116;
  const cx = 70;
  const cz = 58;

  // Even-aligned bounds -> 0.00% drift at LOD0 & LOD1:
  // x: [4..135] = 132 vox = 6.60m, y: [0..115] = 116 vox = 5.80m, z: [4..111] = 108 vox = 5.40m
  const xMin = 4;
  const xMax = 135;
  const zMin = 4;
  const zMax = 111;
  const yMax = 115;

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  // Cream-limestone ashlar painters (quantized orthogonal courses for rich AO & crisp blocks)
  const limestoneXY = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0xe3dac2,
    plane: 'xy',
    courseH: 6,
    blockW: 12,
    mortarHex: 0xa49982,
    variation: 0.055,
    seed: 211,
  });
  const limestoneZY = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0xdbd1b8,
    plane: 'zy',
    courseH: 6,
    blockW: 12,
    mortarHex: 0x9b9078,
    variation: 0.055,
    seed: 213,
  });
  const floorTileXZ = (x, y, z) => {
    const checker = ((Math.floor(x / 6) + Math.floor(z / 6)) & 1) === 0;
    const base = checker ? 0xdcd3bc : 0xc0b69f;
    return dressedBlockColor(x, y, z, {
      baseHex: base,
      plane: 'xz',
      blockW: 6,
      blockD: 6,
      mortarHex: 0x8b8270,
      variation: 0.045,
      seed: 221,
    });
  };
  const plinthStone = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0xa49c8d,
    plane: 'xy',
    courseH: 4,
    blockW: 10,
    mortarHex: 0x6a6459,
    variation: 0.07,
    seed: 223,
  });
  const quoinCol = (x, y, z) => {
    const n = hash3(x >> 2, y >> 2, z >> 2, 227);
    return n > 0.62 ? 0xefe7d3 : n > 0.28 ? 0xe2d7be : 0xcfc2a5;
  };
  const warmPlaster = paint('plaster', 0xede5d2, { plane: 'xy', variance: 0.035 });
  const oakTimber = paint('timber', 0x6b4728, { plane: 'xy', plankW: 3, plankLen: 16, variance: 0.07 });
  const wroughtIron = paint('metal', 0x293238, { variance: 0.06 });
  const royalBronze = (x, y, z) => {
    const w = Math.sin(y * 0.22 + x * 0.14 + z * 0.14) * 0.5 + 0.5;
    return lerpColorHex(0x9a7228, 0xd9b04c, w * 0.65 + 0.22);
  };
  // Smooth horizontal-banded translucent glass (ZERO checkerboard!)
  const conservatoryGlass = (x, y, z) => {
    const band = Math.sin(y * 0.24) * 0.5 + 0.5;
    const skyDrift = Math.sin((x - z) * 0.045) * 0.5 + 0.5;
    return lerpColorHex(0x9ed4df, 0xe8fafb, band * 0.58 + skyDrift * 0.28);
  };
  const richSoil = (x, y, z) => lerpColorHex(0x47311e, 0x63442a, hash2(x >> 1, z >> 1, 229));
  const citrusLeaf = (x, y, z) => lerpColorHex(0x2e6b2e, 0x5d9d3c, hash3(x >> 1, y >> 1, z >> 1, 233));
  const gardenShrub = (x, y, z) => {
    const h = hash3(x >> 1, y >> 1, z >> 1, 239);
    if (h > 0.87) return 0xe06884; // camellia rose blossom
    if (h > 0.78) return 0xf2e4f0; // pale jasmine bloom
    if (h > 0.71) return 0x8e6ec2; // lavender spike
    return lerpColorHex(0x3a7a38, 0x6aa646, hash2(x >> 1, z >> 1, 241));
  };
  const meadowVerge = (x, y, z) => {
    const h = hash2(x >> 1, z >> 1, 247);
    if (h > 0.88) return 0xf0c946;
    if (h > 0.80) return 0xe9eef0;
    return lerpColorHex(0x497c36, 0x76a84a, hash2(x, z, 251));
  };
  const citrusFruit = (x, y, z) => hash3(x >> 1, y >> 1, z >> 1, 257) > 0.4 ? 0xf28d1d : 0xf4cf38;
  const terracottaPot = (x, y, z) => lerpColorHex(0xa84c2c, 0xcf6a44, (y % 6) / 6);
  const lanternGlow = (x, y, z) => {
    const p = Math.sin(x * 0.4 + y * 0.4 + z * 0.4) * 0.5 + 0.5;
    return p > 0.6 ? 0xfff3b5 : p > 0.25 ? 0xffbc42 : 0xe47e1c;
  };

  // Conservatory footprint core
  const nX0 = 16;
  const nX1 = 123;
  const nZ0 = 26;
  const nZ1 = 89;
  const floorY = 4;
  const dwarfTopY = 20;
  const eaveY = 52;

  // ---------------------------------------------------------------------------
  // 1. Chamfered Cream-Limestone Terrace & Front Entry Steps (y = 0..4)
  // ---------------------------------------------------------------------------
  for (let z = zMin; z <= zMax; z += 1) {
    for (let x = xMin; x <= xMax; x += 1) {
      const edgeX = Math.min(x - xMin, xMax - x);
      const edgeZ = Math.min(z - zMin, zMax - z);
      if (edgeX < 8 && edgeZ < 8 && (8 - edgeX) + (8 - edgeZ) > 9) continue;

      const inCore = x >= nX0 - 4 && x <= nX1 + 4 && z >= nZ0 - 4 && z <= nZ1 + 4;
      const inApse = Math.hypot((x - cx) / 23, (z - 26) / 16) <= 1.0 && z <= nZ0 + 2;
      const inVest = x >= 44 && x <= 95 && z >= nZ1 - 2 && z <= 104;
      const inEntryWalk = x >= 50 && x <= 89 && z >= 96 && z <= zMax;
      const inOuterVerge = x < 12 || x > 127 || z < 11 || z > 105;

      g.set(x, 0, z, plinthStone(x, 0, z), 'stone');
      g.set(x, 1, z, plinthStone(x, 1, z), 'stone');

      if (inCore || inApse || inVest) {
        g.set(x, 2, z, plinthStone(x, 2, z), 'stone');
        g.set(x, 3, z, limestoneXY(x, 3, z), 'ashlar');
        g.set(x, floorY, z, floorTileXZ(x, floorY, z), 'ashlar');
      } else if (inEntryWalk) {
        // Gentle entry apron flush with floorY = 4 for seamless walk-in
        g.set(x, 2, z, plinthStone(x, 2, z), 'stone');
        g.set(x, 3, z, limestoneXY(x, 3, z), 'ashlar');
        g.set(x, floorY, z, floorTileXZ(x, floorY, z), 'ashlar');
      } else if (inOuterVerge) {
        g.set(x, 2, z, meadowVerge(x, 2, z), 'foliage');
        if (hash2(x >> 1, z >> 1, 263) > 0.62) {
          g.set(x, 3, z, meadowVerge(x, 3, z), 'foliage');
        }
      } else {
        g.set(x, 2, z, plinthStone(x, 2, z), 'stone');
        g.set(x, 3, z, floorTileXZ(x, 3, z), 'ashlar');
      }
    }
  }
  drawFootprintAnchors(g, xMin, xMax, zMin, zMax, cx, cz, plinthStone, 'stone');

  // Exterior corner flowering garden beds & flanking limestone urns on apron
  for (const [bx, bz] of [[14, 15], [125, 15], [14, 100], [125, 100]]) {
    g.ellipsoid(bx, 3, bz, 6, 4, 5, gardenShrub, 'foliage');
  }
  for (const ux of [42, 97]) {
    g.box(ux - 3, 4, 101, ux + 3, 6, 107, quoinCol, 'ashlar');
    g.box(ux - 2, 7, 102, ux + 2, 13, 106, terracottaPot, 'glaze');
    g.box(ux - 3, 13, 101, ux + 3, 14, 107, quoinCol, 'ashlar');
    g.ellipsoid(ux, 18, 104, 4, 5, 4, gardenShrub, 'foliage');
  }

  // ---------------------------------------------------------------------------
  // 2. Cream-Limestone Dwarf Walls, Moulded Coping & Corner Pilasters
  // ---------------------------------------------------------------------------
  const wallBox = (x0, y0, z0, x1, y1, z1, fn) => {
    for (let y = y0; y <= y1; y += 1) {
      for (let z = z0; z <= z1; z += 1) {
        for (let x = x0; x <= x1; x += 1) {
          g.set(x, y, z, y <= 7 ? plinthStone(x, y, z) : fn(x, y, z), y <= 7 ? 'stone' : 'ashlar');
        }
      }
    }
  };
  // West & East wing dwarf walls
  wallBox(nX0, floorY + 1, nZ0, nX0 + 3, dwarfTopY, nZ1, limestoneZY);
  wallBox(nX1 - 3, floorY + 1, nZ0, nX1, dwarfTopY, nZ1, limestoneZY);
  // North wall flanks (leaving open curved apse bay x = 49..90)
  wallBox(nX0, floorY + 1, nZ0, 48, dwarfTopY, nZ0 + 3, limestoneXY);
  wallBox(91, floorY + 1, nZ0, nX1, dwarfTopY, nZ0 + 3, limestoneXY);
  // South wall flanks (leaving open arched bronze vestibule x = 48..91)
  wallBox(nX0, floorY + 1, nZ1 - 3, 47, dwarfTopY, nZ1, limestoneXY);
  wallBox(92, floorY + 1, nZ1 - 3, nX1, dwarfTopY, nZ1, limestoneXY);

  // Projecting cream-limestone sill coping around dwarf walls
  g.box(nX0 - 1, dwarfTopY, nZ0 - 1, nX0 + 4, dwarfTopY + 1, nZ1 + 1, quoinCol, 'ashlar');
  g.box(nX1 - 4, dwarfTopY, nZ0 - 1, nX1 + 1, dwarfTopY + 1, nZ1 + 1, quoinCol, 'ashlar');
  g.box(nX0 - 1, dwarfTopY, nZ0 - 1, 48, dwarfTopY + 1, nZ0 + 4, quoinCol, 'ashlar');
  g.box(91, dwarfTopY, nZ0 - 1, nX1 + 1, dwarfTopY + 1, nZ0 + 4, quoinCol, 'ashlar');
  g.box(nX0 - 1, dwarfTopY, nZ1 - 4, 47, dwarfTopY + 1, nZ1 + 1, quoinCol, 'ashlar');
  g.box(92, dwarfTopY, nZ1 - 4, nX1 + 1, dwarfTopY + 1, nZ1 + 1, quoinCol, 'ashlar');

  // Curved North (-Z) glass apse dwarf wall
  const apseCX = cx;
  const apseCZ = nZ0;
  const apseRX = 22;
  const apseRZ = 15;
  for (let a = 0; a <= 180; a += 1) {
    const rad = (a * Math.PI) / 180;
    for (let rOff = -1.5; rOff <= 1.5; rOff += 1) {
      const px = Math.round(apseCX + Math.cos(rad) * (apseRX + rOff));
      const pz = Math.round(apseCZ - Math.sin(rad) * (apseRZ + rOff));
      for (let y = floorY + 1; y <= dwarfTopY + 1; y += 1) {
        g.set(px, y, pz, y >= dwarfTopY ? quoinCol(px, y, pz) : (y <= 7 ? plinthStone(px, y, pz) : limestoneXY(px, y, pz)), y <= 7 ? 'stone' : 'ashlar');
      }
    }
  }

  // Corner & transept dressed cream-limestone pilasters with alternating quoins
  const pilasters = [
    [nX0, nZ0], [nX0, nZ1], [nX1, nZ0], [nX1, nZ1],
    [48, nZ0], [91, nZ0], [48, nZ1], [91, nZ1],
  ];
  for (const [px, pz] of pilasters) {
    for (let y = floorY + 1; y <= eaveY; y += 1) {
      const isBand = y === dwarfTopY + 1 || y === 36 || y >= eaveY - 2;
      const isQuoin = Math.floor(y / 5) % 2 === 0;
      const col = (isBand || isQuoin) ? quoinCol(px, y, pz) : limestoneXY(px, y, pz);
      g.box(px - 2, y, pz - 2, px + 2, y, pz + 2, col, 'ashlar');
    }
    // Decorative bronze capital collar at eave
    g.box(px - 3, eaveY - 1, pz - 3, px + 3, eaveY + 1, pz + 3, royalBronze, 'brass');
  }

  // ---------------------------------------------------------------------------
  // 3. Projecting Arched Bronze Entrance Vestibule (+Z, 1.40m CLEAR doorway!)
  // ---------------------------------------------------------------------------
  const vestX0 = 47;
  const vestX1 = 92;
  const vestZ0 = nZ1 - 2;
  const vestZ1 = 99;
  const doorX0 = 56; // 28 vox clear = 1.40m! (cx = 70 -> -14..+13)
  const doorX1 = 83;
  const archSpringY = 50; // full 2.30m rectangular clear height (y=5..50) before arch curves!
  const archRadius = 14;  // crown at y = 64!

  // Vestibule side cheeks & stone arch surround
  for (let y = floorY + 1; y <= 67; y += 1) {
    for (let z = vestZ0; z <= vestZ1; z += 1) {
      for (let x = vestX0; x <= vestX1; x += 1) {
        const inDoorRect = x >= doorX0 && x <= doorX1 && y <= archSpringY;
        const dxArch = x - (doorX0 + doorX1) * 0.5;
        const dyArch = y - archSpringY;
        const inDoorArch = y > archSpringY && Math.hypot(dxArch, dyArch) <= archRadius - 0.2;
        if (inDoorRect || inDoorArch) continue;

        const isOuter = x <= vestX0 + 3 || x >= vestX1 - 3 || z >= vestZ1 - 2 || y >= 65;
        if (!isOuter && z < vestZ1 - 2) continue;

        const isArchTrim = (x >= doorX0 - 3 && x <= doorX1 + 3 && Math.hypot(dxArch, Math.max(0, dyArch)) <= archRadius + 2.4 && y >= archSpringY - 1)
          || ((x >= doorX0 - 3 && x < doorX0) || (x > doorX1 && x <= doorX1 + 3)) && y <= archSpringY;

        if (isArchTrim && z >= vestZ1 - 3) {
          g.set(x, y, z, royalBronze(x, y, z), 'brass');
        } else if (z >= vestZ1 - 2 || x <= vestX0 + 2 || x >= vestX1 - 2 || y >= 65) {
          g.set(x, y, z, (y === 22 || y === 66) ? quoinCol(x, y, z) : limestoneXY(x, y, z), 'ashlar');
        }
      }
    }
  }
  // Curved arched bronze & glass gable roof crowning entrance vestibule (2-vox thick & 6-connected to cheeks)
  for (let z = vestZ0; z <= vestZ1 + 1; z += 1) {
    let prevY = 66;
    for (let x = vestX0 - 1; x <= vestX1 + 1; x += 1) {
      const t = Math.abs(x - cx) / ((vestX1 - vestX0) * 0.5 + 1.5);
      const ySurf = Math.round(66 + Math.sqrt(Math.max(0, 1 - Math.min(1, t * t))) * 15);
      const yLo = Math.min(ySurf, prevY);
      const yHi = Math.max(ySurf, prevY);
      const isTrim = z === vestZ1 + 1 || z === vestZ0 || Math.abs(x - cx) <= 1;
      for (let yy = yLo - 1; yy <= yHi; yy += 1) {
        if (isTrim) {
          g.set(x, yy, z, royalBronze(x, yy, z), 'brass');
        } else if (yy === ySurf || t > 0.88) {
          g.set(x, yy, z, wroughtIron(x, yy, z), 'iron');
        } else {
          g.set(x, yy, z, conservatoryGlass(x, yy, z), 'glass');
        }
      }
      prevY = ySurf;
    }
  }
  // Bronze finial crest atop vestibule arch gable
  g.box(cx - 1, 80, vestZ1 - 1, cx + 1, 86, vestZ1 + 1, royalBronze, 'brass');
  g.box(cx, 87, vestZ1, cx, 89, vestZ1, royalBronze, 'brass');

  // Swung-open ornate bronze & glass double door leaves resting flush beside doorway jambs (ZERO blocking!)
  for (const [lx, sDir] of [[doorX0 - 2, -1], [doorX1 + 2, 1]]) {
    const xA = Math.min(lx, lx + sDir * 2);
    const xB = Math.max(lx, lx + sDir * 2);
    g.box(xA, floorY + 1, vestZ1 + 1, xB, 46, vestZ1 + 7, royalBronze, 'brass');
    // Inset tall glass panes inside each swung-open leaf
    g.box(lx, 12, vestZ1 + 2, lx, 41, vestZ1 + 6, conservatoryGlass, 'glass');
    // Horizontal bronze door muntins + brass ring-handles facing outward
    g.box(xA, 22, vestZ1 + 2, xB, 23, vestZ1 + 6, royalBronze, 'brass');
    g.box(xA, 34, vestZ1 + 2, xB, 35, vestZ1 + 6, royalBronze, 'brass');
    g.box(lx + sDir, 23, vestZ1 + 7, lx + sDir, 26, vestZ1 + 8, wroughtIron, 'iron');
  }

  // Two warm glowing bronze vestibule lanterns flanking the entrance arch
  for (const lx of [50, 89]) {
    g.box(lx - 1, 38, vestZ1, lx + 1, 39, vestZ1 + 4, wroughtIron, 'iron');
    drawHangingLantern(g, lx, 32, vestZ1 + 4, 38, {
      frameFn: wroughtIron,
      frameMat: 'iron',
      capFn: royalBronze,
      capMat: 'brass',
      glowFn: lanternGlow,
      halfW: 2,
      halfH: 3,
    });
  }

  // ---------------------------------------------------------------------------
  // 4. Smooth Horizontal-Banded Glass Curtain Walls & Wrought-Iron Mullions
  // ---------------------------------------------------------------------------
  const wallGlassY0 = dwarfTopY + 2;
  const wallGlassY1 = eaveY - 1;
  // Horizontal iron transom bands for Victorian conservatory proportion (every 10 vox)
  const isTransom = (y) => y === wallGlassY0 || y === 31 || y === 41 || y === wallGlassY1;

  // West & East wing glass walls + iron vertical ribs
  for (let y = wallGlassY0; y <= wallGlassY1; y += 1) {
    for (let z = nZ0 + 4; z <= nZ1 - 4; z += 1) {
      const isRib = ((z - nZ0) % 10) === 0 || ((z - nZ0) % 10) === 1;
      for (const wx of [nX0 + 1, nX1 - 1]) {
        if (isTransom(y) || isRib) {
          g.set(wx, y, z, wroughtIron(wx, y, z), 'iron');
          g.set(wx + (wx < cx ? -1 : 1), y, z, wroughtIron(wx, y, z), 'iron');
        } else {
          g.set(wx, y, z, conservatoryGlass(wx, y, z), 'glass');
        }
      }
    }
  }
  // North & South wing glass bays (outside central dome span x = 49..90)
  for (let y = wallGlassY0; y <= wallGlassY1; y += 1) {
    for (let x = nX0 + 4; x <= nX1 - 4; x += 1) {
      if (x >= 46 && x <= 93) continue;
      const isRib = ((x - nX0) % 10) === 0 || ((x - nX0) % 10) === 1;
      for (const wz of [nZ0 + 1, nZ1 - 1]) {
        if (isTransom(y) || isRib) {
          g.set(x, y, wz, wroughtIron(x, y, wz), 'iron');
          g.set(x, y, wz + (wz < cz ? -1 : 1), wroughtIron(x, y, wz), 'iron');
        } else {
          g.set(x, y, wz, conservatoryGlass(x, y, wz), 'glass');
        }
      }
    }
  }
  // Curved North apse glass wall + meridian wrought-iron ribs + half-dome cap
  for (let a = 0; a <= 180; a += 1) {
    const rad = (a * Math.PI) / 180;
    const isRib = (a % 30) < 4;
    for (let y = wallGlassY0; y <= wallGlassY1; y += 1) {
      const px = Math.round(apseCX + Math.cos(rad) * apseRX);
      const pz = Math.round(apseCZ - Math.sin(rad) * apseRZ);
      if (isTransom(y) || isRib) {
        g.set(px, y, pz, wroughtIron(px, y, pz), 'iron');
      } else {
        g.set(px, y, pz, conservatoryGlass(px, y, pz), 'glass');
      }
    }
  // Apse curved glass quarter-dome connecting cleanly into main north face (zero seam gap)
    for (let el = 0; el <= 90; el += 1) {
      const elR = (el * Math.PI) / 180;
      const cE = Math.cos(elR);
      const sE = Math.sin(elR);
      const px = Math.round(apseCX + Math.cos(rad) * apseRX * cE);
      const pz = Math.round(apseCZ - Math.sin(rad) * apseRZ * cE);
      const py = Math.round(eaveY + sE * 17);
      const isPurlin = el % 30 < 4;
      if (isRib || isPurlin) {
        g.set(px, py, pz, wroughtIron(px, py, pz), 'iron');
      } else if (g.get(px, py, pz) === 0) {
        g.set(px, py, pz, conservatoryGlass(px, py, pz), 'glass');
      }
    }
  }
  // Solid wrought-iron collar sealing apse quarter-dome crown against main barrel vault
  for (let x = apseCX - apseRX; x <= apseCX + apseRX; x += 1) {
    g.box(x, eaveY + 16, nZ0 - 1, x, eaveY + 18, nZ0 + 1, wroughtIron, 'iron');
  }

  // Moulded wrought-iron eave cornice ring wrapping entire conservatory
  g.box(nX0 - 1, eaveY, nZ0 - 1, nX1 + 1, eaveY + 1, nZ0 + 2, wroughtIron, 'iron');
  g.box(nX0 - 1, eaveY, nZ1 - 2, nX1 + 1, eaveY + 1, nZ1 + 1, wroughtIron, 'iron');
  g.box(nX0 - 1, eaveY, nZ0 - 1, nX0 + 2, eaveY + 1, nZ1 + 1, wroughtIron, 'iron');
  g.box(nX1 - 2, eaveY, nZ0 - 1, nX1 + 1, eaveY + 1, nZ1 + 1, wroughtIron, 'iron');

  // ---------------------------------------------------------------------------
  // 5. Barrel-Vaulted Glass Wing Roofs + Soaring Central Dome & Bronze Cupola
  // ---------------------------------------------------------------------------
  const vaultPeakY = 78;
  const vaultSpanZ = (nZ1 - nZ0) * 0.5;
  for (let x = nX0; x <= nX1; x += 1) {
    // Skip central dome square footprint interior (ribs connect cleanly into drum!)
    const inCenterDrum = x >= 47 && x <= 92;
    const isArchRib = ((x - nX0) % 10) === 0 || ((x - nX0) % 10) === 1 || x === nX0 || x === nX1 || x === nX0 + 1 || x === nX1 - 1;
    for (let z = nZ0; z <= nZ1; z += 1) {
      if (inCenterDrum && z >= 31 && z <= 84) continue;
      const tz = Math.abs(z - (nZ0 + nZ1) * 0.5) / vaultSpanZ;
      const archH = Math.sqrt(Math.max(0, 1 - Math.min(1, tz * tz))) * (vaultPeakY - eaveY);
      const ySurf = Math.round(eaveY + archH);
      const isPurlin = Math.abs(tz - 0.35) < 0.04 || Math.abs(tz - 0.68) < 0.04;
      const isRidge = Math.abs(z - (nZ0 + nZ1) * 0.5) <= 1.2;

      if (isRidge) {
        g.box(x, ySurf - 1, z, x, ySurf + 1, z, wroughtIron, 'iron');
        if (x % 4 === 0 && !inCenterDrum) {
          g.box(x, ySurf + 2, z, x, ySurf + 3, z, royalBronze, 'brass');
        }
      } else if (isArchRib || isPurlin) {
        g.box(x, ySurf, z, x, ySurf + 1, z, wroughtIron, 'iron');
      } else {
        g.set(x, ySurf, z, conservatoryGlass(x, ySurf, z), 'glass');
      }
      // Close gable ends solidly in glass + vertical iron mullions at x = nX0 and x = nX1
      if (x === nX0 || x === nX1) {
        const isMull = ((z - nZ0) % 8) === 0;
        for (let gy = eaveY + 1; gy < ySurf; gy += 1) {
          g.set(x, gy, z, (isMull || gy === eaveY + 10) ? wroughtIron(x, gy, z) : conservatoryGlass(x, gy, z), (isMull || gy === eaveY + 10) ? 'iron' : 'glass');
        }
      }
    }
  }

  // Central octagonal wrought-iron clerestory drum & soaring ribbed glass dome (peaking at y = 104)
  const domeCZ = (nZ0 + nZ1) * 0.5;
  const domeR = 23.5;
  const drumTopY = 74;
  // Base collar linking drum cleanly into barrel vaults
  for (let a = 0; a < 360; a += 1) {
    const rad = (a * Math.PI) / 180;
    const isPost = (a % 45) < 5;
    for (let y = eaveY; y <= drumTopY; y += 1) {
      const px = Math.round(cx + Math.cos(rad) * domeR);
      const pz = Math.round(domeCZ + Math.sin(rad) * domeR);
      if (y === eaveY || y === eaveY + 1 || y === drumTopY || y === drumTopY - 1 || isPost) {
        g.set(px, y, pz, y === drumTopY ? royalBronze(px, y, pz) : wroughtIron(px, y, pz), y === drumTopY ? 'brass' : 'iron');
        g.set(Math.round(cx + Math.cos(rad) * (domeR - 1)), y, Math.round(domeCZ + Math.sin(rad) * (domeR - 1)), wroughtIron(px, y, pz), 'iron');
      } else if (y > eaveY + 1 && y < drumTopY - 1) {
        g.set(px, y, pz, conservatoryGlass(px, y, pz), 'glass');
      }
    }
  }
  // Smooth ribbed dome hemisphere rising from drumTopY (74) -> lantern collar (101)
  const domeH = 27;
  for (let el = 0; el <= 76; el += 1) {
    const elR = (el * Math.PI) / 180;
    const curR = domeR * Math.cos(elR);
    const py = Math.round(drumTopY + Math.sin(elR) * domeH);
    const isPurlin = el % 24 < 3 || el >= 72;
    for (let a = 0; a < 360; a += 1) {
      const rad = (a * Math.PI) / 180;
      const isRib = (a % 30) < 3;
      const px = Math.round(cx + Math.cos(rad) * curR);
      const pz = Math.round(domeCZ + Math.sin(rad) * curR);
      if (isRib || isPurlin) {
        g.set(px, py, pz, el >= 72 ? royalBronze(px, py, pz) : wroughtIron(px, py, pz), el >= 72 ? 'brass' : 'iron');
      } else if (g.get(px, py, pz) === 0) {
        g.set(px, py, pz, conservatoryGlass(px, py, pz), 'glass');
      }
    }
  }

  // Ornate bronze & glass lantern cupola crowned with botanical finial spire (exact yMax = 115!)
  for (let a = 0; a < 360; a += 3) {
    const rad = (a * Math.PI) / 180;
    const isPost = (a % 60) < 10;
    for (let y = 100; y <= 107; y += 1) {
      const px = Math.round(cx + Math.cos(rad) * 5.8);
      const pz = Math.round(domeCZ + Math.sin(rad) * 5.8);
      g.set(px, y, pz, (isPost || y === 100 || y === 107) ? royalBronze(px, y, pz) : conservatoryGlass(px, y, pz), (isPost || y === 100 || y === 107) ? 'brass' : 'glass');
    }
  }
  // Cupola roof dome + spire tip hitting exact y = 115 (5.80m!)
  for (let dy = 0; dy <= 4; dy += 1) {
    const r = Math.max(1.2, 6.4 * (1 - dy / 4.8));
    for (let dz = -Math.ceil(r); dz <= Math.ceil(r); dz += 1) {
      for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx += 1) {
        if (Math.hypot(dx, dz) <= r) {
          g.set(cx + dx, 108 + dy, Math.round(domeCZ) + dz, royalBronze(cx + dx, 108 + dy, Math.round(domeCZ) + dz), 'brass');
        }
      }
    }
  }
  g.box(cx - 1, 111, Math.round(domeCZ) - 1, cx + 1, 113, Math.round(domeCZ) + 1, royalBronze, 'brass');
  g.box(cx, 113, Math.round(domeCZ), cx, yMax, Math.round(domeCZ), royalBronze, 'brass');

  // Solid interior anchor bar connecting cupola dome to hanging central lantern chain
  g.box(cx - 4, 100, Math.round(domeCZ) - 1, cx + 4, 100, Math.round(domeCZ) + 1, wroughtIron, 'iron');

  // ---------------------------------------------------------------------------
  // 6. Lush Interior: DRY Stone Basin, 4 Citrus Trees, Shrub Beds & Hanging Lanterns
  // ---------------------------------------------------------------------------
  // Center DRY octagonal limestone conservatory watering basin (ZERO static water!)
  const basinCX = cx;
  const basinCZ = 50;
  for (let dz = -10; dz <= 10; dz += 1) {
    for (let dx = -10; dx <= 10; dx += 1) {
      const d = Math.max(Math.abs(dx), Math.abs(dz), (Math.abs(dx) + Math.abs(dz)) * 0.72);
      if (d > 9.5) continue;
      const px = basinCX + dx;
      const pz = basinCZ + dz;
      g.box(px, floorY + 1, pz, px, floorY + 2, pz, limestoneXY, 'ashlar');
      if (d >= 7.2) {
        g.box(px, floorY + 3, pz, px, 13, pz, limestoneXY, 'ashlar');
        g.set(px, 14, pz, quoinCol(px, 14, pz), 'ashlar');
      }
    }
  }
  // Sculpted dry central stone pedestal inside empty basin
  g.box(basinCX - 2, floorY + 3, basinCZ - 2, basinCX + 2, 16, basinCZ + 2, quoinCol, 'ashlar');
  g.box(basinCX - 3, 17, basinCZ - 3, basinCX + 3, 18, basinCZ + 3, quoinCol, 'ashlar');
  g.box(basinCX - 1, 19, basinCZ - 1, basinCX + 1, 22, basinCZ + 1, royalBronze, 'brass');

  // Four lush potted/planted citrus trees in raised glazed terracotta & oak planters
  const treeSpots = [
    [32, 40], [32, 74], [108, 40], [108, 74],
  ];
  for (const [tx, tz] of treeSpots) {
    g.box(tx - 6, floorY + 1, tz - 6, tx + 6, 12, tz + 6, oakTimber, 'timber');
    g.box(tx - 6, 6, tz - 6, tx + 6, 7, tz + 6, wroughtIron, 'iron');
    g.box(tx - 6, 11, tz - 6, tx + 6, 12, tz + 6, wroughtIron, 'iron');
    g.box(tx - 5, 11, tz - 5, tx + 5, 12, tz + 5, richSoil, 'soil');
    drawCitrusTree(g, tx, 12, tz, 17, 10, oakTimber, citrusLeaf, citrusFruit);
  }

  // Interior raised flowering shrub borders tucked inside north & side dwarf walls
  for (const [x0, z0, x1, z1] of [
    [21, 31, 46, 36], [94, 31, 118, 36],
    [21, 79, 46, 84], [94, 79, 118, 84],
  ]) {
    g.box(x0, floorY + 1, z0, x1, 9, z1, oakTimber, 'timber');
    g.box(x0 + 1, 8, z0 + 1, x1 - 1, 9, z1 - 1, richSoil, 'soil');
    for (let sx = x0 + 3; sx <= x1 - 3; sx += 5) {
      g.ellipsoid(sx, 12, Math.round((z0 + z1) * 0.5), 3.4, 3.6, 2.8, gardenShrub, 'foliage');
    }
  }
  // Curved apse botanical display bench with terracotta glazed urns
  g.box(cx - 10, floorY + 1, 19, cx + 10, 9, 25, oakTimber, 'timber');
  for (const px of [cx - 7, cx, cx + 7]) {
    g.box(px - 2, 10, 20, px + 2, 15, 24, terracottaPot, 'glaze');
    g.ellipsoid(px, 19, 22, 3.2, 4.2, 3.2, gardenShrub, 'foliage');
  }

  // Small potted botanical shrubs inside vestibule flanks (well clear of doorX0..doorX1 = 56..83!)
  for (const px of [51, 88]) {
    g.box(px - 2, floorY + 1, 92, px + 2, 10, 96, terracottaPot, 'glaze');
    g.ellipsoid(px, 13, 94, 2.5, 3.5, 2.5, gardenShrub, 'foliage');
  }

  // Warm interior hanging conservatory lanterns glowing through translucent glass!
  drawHangingLantern(g, cx, 70, Math.round(domeCZ), 100, {
    frameFn: wroughtIron,
    frameMat: 'iron',
    capFn: royalBronze,
    capMat: 'brass',
    glowFn: lanternGlow,
    halfW: 3,
    halfH: 4,
  });
  for (const wx of [34, 106]) {
    drawHangingLantern(g, wx, 58, Math.round(domeCZ), vaultPeakY - 1, {
      frameFn: wroughtIron,
      frameMat: 'iron',
      capFn: royalBronze,
      capMat: 'brass',
      glowFn: lanternGlow,
      halfW: 2,
      halfH: 3,
    });
  }

  // Cream plaster botanical plaque framed solidly above the entrance arch crown
  g.box(cx - 7, 65, vestZ1 - 2, cx + 7, 67, vestZ1 - 1, warmPlaster, 'plaster');

  return g;
}

function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_entry_walk`,
      minX: -1.0,
      maxX: 1.0,
      minZ: 1.4,
      maxZ: 2.6,
      topY: 0.25,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_atrium_floor`,
      minX: -2.2,
      maxX: 2.2,
      minZ: -1.3,
      maxZ: 1.4,
      topY: 0.25,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_garden_apron`,
      minX: -3.0,
      maxX: 3.0,
      minZ: -2.4,
      maxZ: 2.4,
      topY: 0.2,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
  ]);
}

export const SURFACE_SPANS = buildSurfaceSpans();

export function buildVisual(ctx = {}) {
  const g = buildGrid();
  return finishPastoralHandle(entryId, g, ctx, {
    biomeId: BIOME_ID,
    atlasBeltId: ATLAS_BELT_ID,
    polityId: POLITY_ID,
    surfaceSpans: SURFACE_SPANS,
    fluidContainers,
    heightGroundShade: 0.1,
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
  name: '皇家玻璃植物温室',
  nameEn: 'Royal Botanical Glass Conservatory',
  biomeId: BIOME_ID,
  atlasBeltId: ATLAS_BELT_ID,
  polityId: POLITY_ID,
  voxelSizeMeters: VOXEL_SIZE_METERS,
  materialKeys: MATERIAL_KEYS,
  forbidStaticWater,
  fluidContainers,
  surfaceSpans: SURFACE_SPANS,
  doorProbe: DOOR_PROBE,
  buildVisual,
  build,
});

export default entry;
