/**
 * @file src/content/packs/buildings_civic/regional_town_shops_and_boutiques/shp_silver_spire_alchemist_apothecary.js
 * Silver Spire Alchemist Apothecary (`wildflower_meadow`, `silver_spire_academy`).
 *
 * Sculpted at VS = 0.05m (6.20m W x 5.20m H x 6.00m D):
 * - Steep blue-slate gable roof with overhanging eaves, ridge cresting & front attic dormer
 * - Limestone ashlar lower walls, corner quoins & pale cream-plaster half-timber upper floor
 * - Bowed glazed bay window glowing with emerald, amber & cerulean elixir vials (emissive_rune)
 * - Honest unobstructed 1.10m x 2.10m arched doorway leading to potion shelves & oak counter
 * - Hanging wrought-iron mortar-and-pestle signboard on forged scrollwork bracket
 * - Raised herb planter boxes teeming with botanicals & crooked stone alembic chimney on +X flank
 *
 * Strict hygiene: zero Three imports, canonical semantic materials only, zero static fluids,
 * zero fallback matte, zero spaced middots, zero Unicode emoji.
 */

import {
  VoxelCraftGrid,
  lerpColorHex,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  VOXEL_SIZE_METERS,
  buildDoorThreshold,
  buildStreetApron,
  clamp,
  drawBeam6,
  drawCasementWindow,
  drawDownspout,
  drawHangingLantern,
  drawLine6,
  drawSideWindow,
  drawWoodenBarrel,
  drawWoodenCrate,
  fillBox,
  finishShopHandle,
  hash2,
} from './shop_helpers.js';

export const entryId = 'shp_silver_spire_alchemist_apothecary';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'wildflower_meadow';
export const CANONICAL_SUB_BIOME_ID = 'dawncrest_alluvial_farmland';
export const POLITY_ID = 'silver_spire_academy';

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'plaster',
  'timber',
  'tile',
  'glaze',
  'glass',
  'brass',
  'iron',
  'emissive_rune',
  'foliage',
  'soil',
]);

export const fluidContainers = Object.freeze([]);

function drawElixirBottle(g, bx, baseY, bz, bodyH, r, glowHex, glazeFn, brassFn) {
  for (let y = baseY; y < baseY + bodyH; y += 1) {
    const t = (y - baseY) / Math.max(1, bodyH - 1);
    const rad = t < 0.72 ? r : Math.max(1, r * (1.0 - (t - 0.72) * 1.8));
    const ir = Math.ceil(rad);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        if (Math.hypot(dx, dz) > rad) continue;
        const bright = shadeColorHex(glowHex, 0.88 + 0.25 * (1 - Math.abs(dx) / Math.max(1, rad)));
        g.set(bx + dx, y, bz + dz, bright, 'emissive_rune');
      }
    }
  }
  // Glazed ceramic neck & brass stopper cap
  fillBox(g, bx - 1, baseY + bodyH, bz - 1, bx + 1, baseY + bodyH + 1, bz + 1, glazeFn, 'glaze');
  fillBox(g, bx - 1, baseY + bodyH + 2, bz - 1, bx + 1, baseY + bodyH + 2, bz + 1, brassFn, 'brass');
}

function drawMortarSign(g, sx, wallZ, yBracket, ironFn, brassFn, glazeFn) {
  // Heavy iron wall backplate & scroll bracket
  fillBox(g, sx - 1, yBracket - 6, wallZ, sx + 1, yBracket + 3, wallZ + 1, ironFn, 'iron');
  drawBeam6(g, sx, yBracket, wallZ, sx, yBracket, wallZ + 16, ironFn, 'iron', 1, 1, 0);
  drawBeam6(g, sx, yBracket - 5, wallZ + 1, sx, yBracket, wallZ + 10, ironFn, 'iron', 1, 0, 1);
  fillBox(g, sx, yBracket + 1, wallZ + 16, sx + 1, yBracket + 2, wallZ + 18, brassFn, 'brass');
  // Twin chains descending to mortar ring
  fillBox(g, sx, yBracket - 5, wallZ + 6, sx + 1, yBracket - 1, wallZ + 7, ironFn, 'iron');
  fillBox(g, sx, yBracket - 5, wallZ + 13, sx + 1, yBracket - 1, wallZ + 14, ironFn, 'iron');
  // 3D Sculpted Iron Mortar Bowl hanging cleanly at z = wallZ + 5..15
  const mCZ = wallZ + 10;
  const mBot = yBracket - 15;
  for (let dy = 0; dy <= 8; dy += 1) {
    const r = dy < 2 ? 2.8 : dy < 4 ? 3.8 : 4.6;
    const ir = Math.ceil(r);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -2; dx <= 2; dx += 1) {
        if (Math.hypot(dx * 1.4, dz) > r) continue;
        const isLip = dy === 8;
        g.set(sx + dx, mBot + dy, mCZ + dz, isLip ? brassFn(sx + dx, mBot + dy, mCZ + dz) : ironFn(sx + dx, mBot + dy, mCZ + dz), isLip ? 'brass' : 'iron');
      }
    }
  }
  // Tilted brass/porcelain pestle emerging diagonally out of the mortar bowl
  drawBeam6(g, sx, mBot + 6, mCZ - 1, sx, mBot + 14, mCZ + 4, glazeFn, 'glaze', 1, 1, 1);
  fillBox(g, sx, mBot + 14, mCZ + 4, sx + 1, mBot + 16, mCZ + 5, brassFn, 'brass');
}

function drawHerbPlanter(g, x0, x1, z0, z1, baseY, timberFn, soilFn, leafFn, herbAccentFn) {
  fillBox(g, x0, baseY, z0, x1, baseY + 6, z1, timberFn, 'timber');
  fillBox(g, x0 - 1, baseY + 6, z0 - 1, x1 + 1, baseY + 7, z1 + 1, (x, y, z) => shadeColorHex(timberFn(x, y, z), 1.12), 'timber');
  fillBox(g, x0 + 1, baseY + 5, z0 + 1, x1 - 1, baseY + 7, z1 - 1, soilFn, 'soil');
  for (let x = x0 + 2; x <= x1 - 2; x += 2) {
    for (let z = z0 + 2; z <= z1 - 2; z += 2) {
      const h = 3 + Math.floor(hash2(x, z, 97) * 5);
      for (let dy = 1; dy <= h; dy += 1) {
        const isTip = dy >= h - 1 && hash2(x, z, 103) > 0.35;
        g.set(x, baseY + 7 + dy, z, isTip ? herbAccentFn(x, baseY + 7 + dy, z) : leafFn(x, baseY + 7 + dy, z), 'foliage');
        if (dy <= 2) {
          g.set(x + 1, baseY + 7 + dy, z, leafFn(x + 1, baseY + 7 + dy, z), 'foliage');
        }
      }
    }
  }
}

function buildGrid() {
  // Exact occupied target bounds: X = 4..127 (124 = 6.20m), Y = 0..103 (104 = 5.20m), Z = 4..123 (120 = 6.00m)
  const g = new VoxelCraftGrid(132, 112, 128, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  const xMin = 4;
  const xMax = 127;
  const zMin = 4;
  const zMax = 123;
  const cx = 66;
  const cz = 64;

  // Orthogonal cause-driven painters
  const cobbleXZ = paint('ashlar', 0x767d85, { plane: 'xz', blockW: 7, blockD: 7, mortar: true, variance: 0.08 });
  const curbXZ = paint('ashlar', 0x9fa5a8, { plane: 'xz', blockW: 9, blockD: 6, mortar: true, variance: 0.06 });
  const plinthStoneXY = paint('ashlar', 0x7c8286, { plane: 'xy', courseH: 5, blockW: 8, mortar: true, variance: 0.08 });
  const plinthStoneZY = paint('ashlar', 0x72787d, { plane: 'zy', courseH: 5, blockW: 8, mortar: true, variance: 0.08 });
  const limeXY = paint('ashlar', 0xd6d2c6, { plane: 'xy', courseH: 5, blockW: 9, mortar: true, variance: 0.06 });
  const limeZY = paint('ashlar', 0xcac6ba, { plane: 'zy', courseH: 5, blockW: 9, mortar: true, variance: 0.06 });
  const plasterXY = paint('plaster', 0xe5e3e8, { plane: 'xy', variance: 0.05 });
  const plasterZY = paint('plaster', 0xd9d7de, { plane: 'zy', variance: 0.05 });
  const darkTimber = paint('timber', 0x3b3440, { plane: 'xy', plankW: 4, plankLen: 20, variance: 0.07 });
  const oakXZ = paint('timber', 0x6f543b, { plane: 'xz', plankW: 4, plankLen: 18, variance: 0.06 });
  const slateRoof = (x, y, z) => {
    const row = Math.floor(z / 3);
    const col = Math.floor((x + (row & 1) * 2) / 4);
    const h = hash2(col, row, 43);
    const base = h < 0.34 ? 0x2f435a : h < 0.72 ? 0x3d5572 : 0x4c688a;
    return shadeColorHex(base, (y % 3 === 0) ? 0.85 : 1.05);
  };
  const silverTrim = (x, y, z) => lerpColorHex(0xadb5bd, 0xdce2e8, 0.5 + 0.4 * Math.sin(x * 0.3 + y * 0.3));
  const brassFn = (x, y, z) => lerpColorHex(0xb8892b, 0xebca60, 0.5 + 0.4 * Math.sin(x * 0.25 + y * 0.35 + z * 0.25));
  const ironFn = paint('metal', 0x2f343c, { variance: 0.06 });
  const glassFn = (x, y, z) => lerpColorHex(0x9fd0dc, 0xdcf4fa, 0.45 + 0.35 * Math.sin((x + y) * 0.38));
  const glazeFn = paint('glaze', 0xd6d2e2, { variance: 0.07 });
  const warmGlow = (x, y, z) => lerpColorHex(0xffc966, 0xfff0b3, 0.5 + 0.4 * Math.sin(x * 0.3 + y * 0.4));
  const leafFn = (x, y, z) => lerpColorHex(0x3a6e43, 0x5f9658, hash2(x, z, 67));
  const herbFlower = (x, y, z) => {
    const n = hash2(x, z, 71);
    return n > 0.65 ? 0x9b6ee2 : n > 0.32 ? 0xf2c549 : 0x5fa89a;
  };
  const soilFn = paint('plaster', 0x4d3c2b, { plane: 'xz', variance: 0.08 });

  // ---------------------------------------------------------------------------
  // 1. Blue-Cobble Apothecary Street Apron (y = 0..1)
  // ---------------------------------------------------------------------------
  buildStreetApron(g, xMin, xMax, zMin, zMax, cx, cz, cobbleXZ, curbXZ, 7);

  // ---------------------------------------------------------------------------
  // 2. Limestone & Timber Main Shop Volume
  // ---------------------------------------------------------------------------
  const wx0 = 26;
  const wx1 = 94;
  const wz0 = 28;
  const wz1 = 88;
  const floorY = 4;
  const yJetty = 46;
  const yPlate = 60;

  // Raised limestone plinth & checkered apothecary interior floor
  fillBox(g, wx0, 2, wz0, wx1, floorY, wz1, (x, y, z) => (((x >> 2) + (z >> 2)) % 2 === 0 ? curbXZ(x, y, z) : cobbleXZ(x, y, z)), 'ashlar');
  fillBox(g, wx0 - 1, 2, wz0 - 1, wx1 + 1, 13, wz1 + 1, (x, y, z) => (
    x <= wx0 || x >= wx1 ? plinthStoneZY(x, y, z) : plinthStoneXY(x, y, z)
  ), 'stone');
  g.clearBox(wx0 + 4, floorY + 1, wz0 + 4, wx1 - 4, yJetty - 1, wz1 - 4);
  // 1F Limestone ashlar walls (y = 14..yJetty - 1)
  for (let y = 14; y < yJetty; y += 1) {
    for (let x = wx0; x <= wx1; x += 1) {
      for (const z of [wz0, wz1]) {
        const dz = z === wz0 ? 1 : -1;
        for (let t = 0; t < 4; t += 1) g.set(x, y, z + dz * t, limeXY(x, y, z + dz * t), 'ashlar');
      }
    }
    for (let z = wz0; z <= wz1; z += 1) {
      for (const x of [wx0, wx1]) {
        const dx = x === wx0 ? 1 : -1;
        for (let t = 0; t < 4; t += 1) g.set(x + dx * t, y, z, limeZY(x + dx * t, y, z), 'ashlar');
      }
    }
  }
  // Corner limestone quoins
  for (let y = 2; y < yJetty; y += 1) {
    const longX = Math.floor(y / 5) % 2 === 0 ? 5 : 3;
    const longZ = Math.floor(y / 5) % 2 === 0 ? 3 : 5;
    for (const sx of [wx0 - 1, wx1 + 1]) {
      const ix = sx < wx0 ? wx0 : wx1;
      const dx = sx < wx0 ? 1 : -1;
      for (const sz of [wz0 - 1, wz1 + 1]) {
        const iz = sz < wz0 ? wz0 : wz1;
        const dz = sz < wz0 ? 1 : -1;
        fillBox(g, ix, y, sz, ix + dx * longX, y, sz, silverTrim, 'ashlar');
        fillBox(g, sx, y, iz, sx, y, iz + dz * longZ, silverTrim, 'ashlar');
        g.set(sx, y, sz, silverTrim(sx, y, sz), 'ashlar');
      }
    }
  }

  // Jettied 2F Dark Indigo-Oak Timber Beam Ring & Half-Timbered Upper Storey
  const jx0 = wx0 - 2;
  const jx1 = wx1 + 2;
  const jz0 = wz0 - 2;
  const jz1 = wz1 + 2;
  fillBox(g, jx0, yJetty - 1, jz0, jx1, yJetty + 1, jz1, darkTimber, 'timber');
  for (let x = wx0 + 2; x <= wx1 - 2; x += 12) {
    for (const [zw, dir] of [[wz1, 1], [wz0, -1]]) {
      fillBox(g, x, yJetty - 4, zw + dir, x + 2, yJetty - 2, zw + dir * 2, darkTimber, 'timber');
    }
  }
  fillBox(g, wx0 + 3, yJetty, wz0 + 3, wx1 - 3, yJetty + 1, wz1 - 3, oakXZ, 'timber');

  for (let y = yJetty + 2; y <= yPlate; y += 1) {
    for (let x = jx0; x <= jx1; x += 1) {
      for (const z of [jz0, jz1]) {
        const dz = z === jz0 ? 1 : -1;
        for (let t = 0; t < 4; t += 1) g.set(x, y, z + dz * t, plasterXY(x, y, z + dz * t), 'plaster');
      }
    }
    for (let z = jz0; z <= jz1; z += 1) {
      for (const x of [jx0, jx1]) {
        const dx = x === jx0 ? 1 : -1;
        for (let t = 0; t < 4; t += 1) g.set(x + dx * t, y, z, plasterZY(x + dx * t, y, z), 'plaster');
      }
    }
  }
  g.clearBox(jx0 + 4, yJetty + 2, jz0 + 4, jx1 - 4, yPlate, jz1 - 4);
  fillBox(g, jx0 - 1, yPlate - 1, jz0 - 1, jx1 + 1, yPlate + 1, jz1 + 1, darkTimber, 'timber');
  g.clearBox(jx0 + 3, yPlate - 1, jz0 + 3, jx1 - 3, yPlate + 1, jz1 - 3);
  for (const px of [jx0, jx0 + 23, jx0 + 46, jx1 - 1]) {
    fillBox(g, px, yJetty + 2, jz1, px + 2, yPlate, jz1 + 1, darkTimber, 'timber');
    fillBox(g, px, yJetty + 2, jz0 - 1, px + 2, yPlate, jz0, darkTimber, 'timber');
  }
  // Short corner diagonal braces strictly flanking windows (never crossing glass!)
  drawLine6(g, jx0 + 2, yJetty + 2, jz1 + 1, jx0 + 8, yJetty + 10, jz1 + 1, darkTimber, 'timber', 0.75);
  drawLine6(g, jx1 - 2, yJetty + 2, jz1 + 1, jx1 - 8, yJetty + 10, jz1 + 1, darkTimber, 'timber', 0.75);
  drawLine6(g, jx0 + 2, yJetty + 2, jz0 - 1, jx0 + 8, yJetty + 10, jz0 - 1, darkTimber, 'timber', 0.75);
  drawLine6(g, jx1 - 2, yJetty + 2, jz0 - 1, jx1 - 8, yJetty + 10, jz0 - 1, darkTimber, 'timber', 0.75);

  // ---------------------------------------------------------------------------
  // 3. Steep Blue-Slate Gable Roof, Front Attic Dormer & Spire Finial (y = 103)
  // ---------------------------------------------------------------------------
  const roofCenterX = Math.floor((jx0 + jx1) * 0.5);
  const roofHalfX = Math.floor((jx1 - jx0) * 0.5) + 6;
  const yRidge = 98;
  const roofZ0 = jz0 - 6;
  const roofZ1 = jz1 + 6;

  // Recessed front & rear gables
  for (let y = yPlate + 1; y <= yRidge - 2; y += 1) {
    const t = (y - yPlate) / Math.max(1, yRidge - yPlate);
    const halfW = Math.round((1 - t) * ((jx1 - jx0) * 0.5));
    if (halfW <= 0) break;
    fillBox(g, roofCenterX - halfW, y, jz0, roofCenterX + halfW, y, jz0 + 3, plasterXY, 'plaster');
    fillBox(g, roofCenterX - halfW, y, jz1 - 3, roofCenterX + halfW, y, jz1, plasterXY, 'plaster');
  }
  // Ornate Silver Spire gothic gable truss trim
  fillBox(g, roofCenterX - 1, yPlate + 1, jz1 + 1, roofCenterX + 1, yRidge - 4, jz1 + 1, darkTimber, 'timber');
  fillBox(g, roofCenterX - 1, yPlate + 1, jz0 - 1, roofCenterX + 1, yRidge - 4, jz0 - 1, darkTimber, 'timber');

  // Steep 3-vox thick blue-slate roof shells
  for (let z = roofZ0; z <= roofZ1; z += 1) {
    for (let dx = -roofHalfX; dx <= roofHalfX; dx += 1) {
      const adx = Math.abs(dx);
      const t = adx / roofHalfX;
      const ry = Math.round(yRidge - t * (yRidge - (yPlate - 5)));
      const rx = roofCenterX + dx;
      const isBarge = z <= roofZ0 + 1 || z >= roofZ1 - 1;
      for (let th = 0; th < 3; th += 1) {
        g.set(rx, ry - th, z, isBarge ? darkTimber(rx, ry - th, z) : slateRoof(rx, ry - th, z), isBarge ? 'timber' : 'tile');
      }
      if (adx >= roofHalfX - 4 && (z % 8 === 0 || z % 8 === 1)) {
        g.set(rx, ry - 3, z, darkTimber(rx, ry - 3, z), 'timber');
      }
    }
  }
  // Brass-crested ridge cap reaching y = 100 and silver-brass spire finial reaching exact y = 103
  fillBox(g, roofCenterX - 2, yRidge - 1, roofZ0, roofCenterX + 2, yRidge + 1, roofZ1, ironFn, 'iron');
  for (let z = roofZ0 + 4; z <= roofZ1 - 4; z += 10) {
    fillBox(g, roofCenterX - 1, yRidge + 1, z, roofCenterX + 1, yRidge + 2, z + 1, brassFn, 'brass');
  }
  fillBox(g, roofCenterX - 2, yRidge, roofZ1 - 2, roofCenterX + 2, yRidge + 1, roofZ1, brassFn, 'brass');
  fillBox(g, roofCenterX - 1, yRidge + 1, roofZ1 - 2, roofCenterX + 1, 103, roofZ1, brassFn, 'brass');
  fillBox(g, roofCenterX - 1, yRidge + 1, roofZ0, roofCenterX + 1, 103, roofZ0 + 2, brassFn, 'brass');

  // Attic rose/lancet windows in both gables
  drawCasementWindow(g, roofCenterX - 7, roofCenterX + 7, yPlate + 4, yPlate + 14, jz1, 1, darkTimber, silverTrim, glassFn, warmGlow, 'ashlar', 'timber');
  drawCasementWindow(g, roofCenterX - 7, roofCenterX + 7, yPlate + 4, yPlate + 14, jz0, -1, darkTimber, silverTrim, glassFn, warmGlow, 'ashlar', 'timber');

  // ---------------------------------------------------------------------------
  // 4. Crooked Stone Alembic Chimney on +X Flank (reaching exact y = 103!)
  // ---------------------------------------------------------------------------
  // Grounded stone chimney base + brass alembic vat housing
  fillBox(g, wx1, 2, 42, 114, 24, 68, plinthStoneZY, 'stone');
  fillBox(g, wx1, 24, 41, 115, 26, 69, silverTrim, 'ashlar');
  // Brass alembic dome peeking out of masonry housing beside crooked flue
  g.ellipsoid(108, 30, 60, 5.5, 5.0, 5.5, brassFn, 'brass');
  drawBeam6(g, 108, 35, 60, 103, 44, 56, brassFn, 'brass', 1, 1, 1);
  // Iconic whimsical crooked leaning stone chimney segments!
  for (let y = 26; y <= 100; y += 1) {
    let shiftX = 0;
    let shiftZ = 0;
    if (y >= 46 && y < 66) {
      shiftX = Math.round(((y - 46) / 20) * 6); // bends dramatically outward +X
      shiftZ = Math.round(((y - 46) / 20) * -2);
    } else if (y >= 66 && y < 86) {
      shiftX = 6 - Math.round(((y - 66) / 20) * 8); // crooks sharply back inward -X
      shiftZ = -2 + Math.round(((y - 66) / 20) * 3);
    } else if (y >= 86) {
      shiftX = -2 + Math.round(((y - 86) / 14) * 3); // straightens up at crown
      shiftZ = 1;
    }
    const chX = 101 + shiftX;
    const chZ = 52 + shiftZ;
    const half = y < 58 ? 6 : 5;
    fillBox(g, chX - half, y, chZ - half, chX + half, y, chZ + half, limeZY, 'ashlar');
    // Iron reinforcement strap bands marking the whimsical crooks
    if (y === 47 || y === 66 || y === 86) {
      fillBox(g, chX - half - 1, y, chZ - half - 1, chX + half + 1, y + 1, chZ + half + 1, ironFn, 'iron');
    }
  }
  // Bridge chimney securely into shop flank at y = 30..62
  fillBox(g, wx1 - 3, 28, 46, 103, 62, 58, limeZY, 'ashlar');
  // Corbelled chimney cap & dark iron smoke hood reaching y = 103 (5.20m)
  fillBox(g, 96, 98, 47, 108, 100, 59, silverTrim, 'ashlar');
  fillBox(g, 98, 100, 49, 106, 103, 57, ironFn, 'iron');
  g.clearBox(99, 101, 50, 105, 102, 56); // open vented smoke cap gap
  fillBox(g, 98, 102, 49, 106, 103, 57, ironFn, 'iron');

  // ---------------------------------------------------------------------------
  // 5. Front Storefront (+Z): Open 1.10m Archway + Bowed Glowing Elixir Bay Window
  // ---------------------------------------------------------------------------
  const dx0 = 35;
  const dx1 = 56; // 22 vox = 1.10m clear width!
  const dy0 = floorY + 1;
  const dy1 = 46; // 2.10m clear height!
  buildDoorThreshold(g, dx0, dx1, wz1, floorY, cobbleXZ, curbXZ, 6);
  g.clearBox(dx0, dy0, wz1 - 5, dx1, dy1, wz1 + 4);
  // Limestone arch jambs & voussoir head with keystone
  fillBox(g, dx0 - 3, dy0, wz1 - 1, dx0 - 1, dy1 + 2, wz1 + 2, silverTrim, 'ashlar');
  fillBox(g, dx1 + 1, dy0, wz1 - 1, dx1 + 3, dy1 + 2, wz1 + 2, silverTrim, 'ashlar');
  fillBox(g, dx0 - 3, dy1 + 1, wz1 - 1, dx1 + 3, dy1 + 4, wz1 + 3, silverTrim, 'ashlar');
  fillBox(g, Math.floor((dx0 + dx1) * 0.5) - 2, dy1 + 1, wz1 + 3, Math.floor((dx0 + dx1) * 0.5) + 2, dy1 + 5, wz1 + 4, brassFn, 'brass');
  // Dark-oak door swung inward against left wall
  fillBox(g, dx0, dy0, wz1 - 15, dx0 + 2, dy1 - 1, wz1 - 3, darkTimber, 'timber');
  fillBox(g, dx0 + 2, dy0 + 18, wz1 - 12, dx0 + 2, dy0 + 21, wz1 - 10, brassFn, 'brass');

  // Cozy potion-rack shop interior visible straight through the open door
  fillBox(g, 40, floorY + 1, 52, 78, 19, 60, darkTimber, 'timber');
  fillBox(g, 39, 20, 51, 79, 21, 61, oakXZ, 'timber');
  drawElixirBottle(g, 46, 22, 56, 6, 2.2, 0x35e88b, glazeFn, brassFn);
  drawElixirBottle(g, 54, 22, 56, 7, 2.0, 0x3ad6ff, glazeFn, brassFn);
  // Warm interior shelf rack anchored solidly flush against rear wall (wz0 + 4)
  fillBox(g, 39, 24, wz0 + 4, 56, 25, wz0 + 7, darkTimber, 'timber');
  fillBox(g, 39, 34, wz0 + 4, 56, 35, wz0 + 7, darkTimber, 'timber');
  drawElixirBottle(g, 43, 26, wz0 + 6, 5, 1.8, 0xffb834, glazeFn, brassFn);
  drawElixirBottle(g, 50, 26, wz0 + 6, 5, 1.8, 0x35e88b, glazeFn, brassFn);

  // Bowed Glazed Bay Window glowing with Emerald, Amber & Cerulean Elixir Vials!
  const bX0 = 63;
  const bX1 = 91;
  const bZOut = 102;
  // Grounded bowed stone plinth base under bay window (zero overhang risk at LOD1)
  fillBox(g, bX0, 2, wz1 + 1, bX1, 15, bZOut - 3, plinthStoneXY, 'stone');
  fillBox(g, bX0 + 3, 2, bZOut - 2, bX1 - 3, 15, bZOut, plinthStoneXY, 'stone');
  fillBox(g, bX0 - 1, 15, wz1 + 1, bX1 + 1, 17, bZOut - 2, silverTrim, 'ashlar');
  fillBox(g, bX0 + 2, 15, bZOut - 2, bX1 - 2, 17, bZOut + 1, silverTrim, 'ashlar');
  // Hollow recessed showcase cavity inside the bow window (extends back inside wz1!)
  g.clearBox(bX0 + 2, 18, wz1 - 2, bX1 - 2, 39, bZOut - 3);
  g.clearBox(bX0 + 5, 18, bZOut - 2, bX1 - 5, 39, bZOut - 1);
  // Display shelf & solid warm wooden back-panel inside bay window so bottles pop against dark oak
  fillBox(g, bX0 + 2, 18, wz1 - 3, bX1 - 2, 39, wz1 - 2, darkTimber, 'timber');
  fillBox(g, bX0 + 2, 18, wz1 - 1, bX1 - 2, 19, bZOut - 2, oakXZ, 'timber');
  fillBox(g, bX0 + 4, 29, wz1 - 1, bX1 - 4, 30, bZOut - 6, oakXZ, 'timber');
  // Lower row vivid glowing potions: EMERALD, AMBER, CERULEAN!
  drawElixirBottle(g, bX0 + 7, 20, wz1 + 8, 8, 2.7, 0x18ff88, glazeFn, brassFn);
  drawElixirBottle(g, bX0 + 14, 20, wz1 + 10, 8, 2.9, 0xffb31c, glazeFn, brassFn);
  drawElixirBottle(g, bX0 + 21, 20, wz1 + 8, 8, 2.7, 0x1cd8ff, glazeFn, brassFn);
  // Upper shelf glowing vials (offset colors for jewel-box richness!)
  drawElixirBottle(g, bX0 + 9, 31, wz1 + 6, 6, 2.1, 0x1cd8ff, glazeFn, brassFn);
  drawElixirBottle(g, bX0 + 15, 31, wz1 + 7, 6, 2.2, 0x18ff88, glazeFn, brassFn);
  drawElixirBottle(g, bX0 + 20, 31, wz1 + 6, 6, 2.1, 0xffb31c, glazeFn, brassFn);
  // Timber bay window corner posts & mullions framing crystal glazing panes
  for (const [px, pz] of [[bX0, wz1 + 1], [bX0 + 3, bZOut - 1], [bX1 - 4, bZOut - 1], [bX1 - 1, wz1 + 1]]) {
    fillBox(g, px, 18, pz, px + 1, 41, pz + 1, darkTimber, 'timber');
  }
  // Front & angled cheek glass panes proud outside elixir vials
  fillBox(g, bX0 + 5, 18, bZOut, bX1 - 5, 39, bZOut, glassFn, 'glass');
  fillBox(g, bX0 + 1, 18, wz1 + 2, bX0 + 2, 39, bZOut - 2, glassFn, 'glass');
  fillBox(g, bX1 - 2, 18, wz1 + 2, bX1 - 1, 39, bZOut - 2, glassFn, 'glass');
  // Mid horizontal muntin bar on front glass
  fillBox(g, bX0 + 4, 29, bZOut, bX1 - 4, 30, bZOut, darkTimber, 'timber');
  // Sloped blue-slate lead hipped hood capping the bowed bay window
  for (let dy = 0; dy < 7; dy += 1) {
    const ry = 40 + dy;
    const inset = Math.floor(dy * 0.8);
    fillBox(g, bX0 - 1 + inset, ry, wz1 + 1, bX1 + 1 - inset, ry, bZOut + 2 - inset, slateRoof, 'tile');
  }
  fillBox(g, bX0 + 8, 47, wz1 + 3, bX1 - 8, 48, wz1 + 7, brassFn, 'brass');

  // 2F Front Mullioned Windows + Herbarium Planter Sill
  drawCasementWindow(g, 37, 51, yJetty + 4, yJetty + 11, jz1, 1, darkTimber, silverTrim, glassFn, warmGlow, 'timber', 'timber');
  drawCasementWindow(g, 67, 81, yJetty + 4, yJetty + 11, jz1, 1, darkTimber, silverTrim, glassFn, warmGlow, 'timber', 'timber');
  drawHerbPlanter(g, 16, 30, 96, 108, 2, darkTimber, soilFn, leafFn, herbFlower);
  drawHerbPlanter(g, 65, 89, 105, 114, 2, darkTimber, soilFn, leafFn, herbFlower);

  // Hanging Wrought-Iron Mortar-and-Pestle Sign & Lantern flanking open doorway
  drawMortarSign(g, 28, wz1, 50, ironFn, brassFn, glazeFn);
  drawHangingLantern(g, dx1 + 4, 49, wz1 + 8, ironFn, brassFn, glassFn, warmGlow, [0, -7]);

  // ---------------------------------------------------------------------------
  // 6. Left Flank (-X): Side Apothecary Window, Herb Drying Rack & Dry Barrel
  // ---------------------------------------------------------------------------
  drawSideWindow(g, 46, 66, 22, 36, wx0, -1, darkTimber, silverTrim, glassFn, warmGlow);
  drawSideWindow(g, 46, 66, yJetty + 4, yJetty + 11, jx0, -1, darkTimber, silverTrim, glassFn, warmGlow);
  // Sheltered herb drying rack beneath slate pent roof
  for (let i = 0; i <= 9; i += 1) {
    fillBox(g, wx0 - 1 - i, 26 - Math.floor(i * 0.45), 72, wx0 - 1 - i, 27 - Math.floor(i * 0.45), 86, slateRoof, 'tile');
  }
  fillBox(g, wx0 - 10, 2, 72, wx0 - 9, 21, 73, darkTimber, 'timber');
  fillBox(g, wx0 - 10, 2, 85, wx0 - 9, 21, 86, darkTimber, 'timber');
  drawHerbPlanter(g, wx0 - 14, wx0 - 2, 36, 48, 2, darkTimber, soilFn, leafFn, herbFlower);
  drawWoodenBarrel(g, wx0 - 8, 2, 79, 13, 4.2, oakXZ, ironFn, true);

  // ---------------------------------------------------------------------------
  // 7. Rear Elevation (-Z): Service Door, Downspout, Bottle Crate & Herb Box
  // ---------------------------------------------------------------------------
  fillBox(g, 44, floorY + 1, wz0 - 1, 58, 40, wz0 + 3, darkTimber, 'timber');
  fillBox(g, 46, floorY + 1, wz0, 56, 38, wz0 + 1, oakXZ, 'timber');
  fillBox(g, 42, 40, wz0 - 2, 60, 43, wz0 + 2, silverTrim, 'ashlar');
  fillBox(g, 54, 19, wz0 - 1, 55, 22, wz0, brassFn, 'brass');
  drawCasementWindow(g, 68, 82, 22, 36, wz0, -1, darkTimber, silverTrim, glassFn, warmGlow);
  drawCasementWindow(g, 37, 51, yJetty + 4, yJetty + 11, jz0, -1, darkTimber, silverTrim, glassFn, warmGlow);
  drawCasementWindow(g, 67, 81, yJetty + 4, yJetty + 11, jz0, -1, darkTimber, silverTrim, glassFn, warmGlow);
  drawDownspout(g, wx0 - 2, yPlate - 2, 2, wz0 - 2, ironFn, silverTrim);
  drawWoodenCrate(g, 68, 2, 14, 80, 12, 24, oakXZ, darkTimber);
  drawHerbPlanter(g, 28, 40, 14, 24, 2, darkTimber, soilFn, leafFn, herbFlower);
  // Extra glazed stoneware jug beside rear crate
  drawElixirBottle(g, 84, 2, 19, 8, 2.8, 0x3ad6ff, glazeFn, brassFn);
  fillBox(g, 82, 2, 17, 86, 4, 21, glazeFn, 'glaze');

  return g;
}

function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_street_apron`,
      minX: -3.1,
      maxX: 3.1,
      minZ: -3.0,
      maxZ: 3.0,
      topY: 0.1,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'stone',
    }),
    Object.freeze({
      id: `span_${entryId}_shop_floor`,
      minX: -1.8,
      maxX: 1.2,
      minZ: -1.6,
      maxZ: 1.1,
      topY: 0.25,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_apothecary_loft`,
      minX: -1.8,
      maxX: 1.2,
      minZ: -1.6,
      maxZ: 1.1,
      topY: 2.4,
      bottomY: 2.3,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'timber',
    }),
  ]);
}

export const SURFACE_SPANS = buildSurfaceSpans();

export function buildVisual(ctx = {}) {
  const g = buildGrid();
  return finishShopHandle(entryId, g, ctx, {
    biomeId: BIOME_ID,
    canonicalSubBiomeId: CANONICAL_SUB_BIOME_ID,
    polityId: POLITY_ID,
    surfaceSpans: SURFACE_SPANS,
    fluidContainers,
    aoStrength: 1.0,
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
  name: '银尖塔炼金药铺',
  nameEn: 'Silver Spire Alchemist Apothecary',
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
