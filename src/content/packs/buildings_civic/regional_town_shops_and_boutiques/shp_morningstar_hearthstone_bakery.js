/**
 * @file src/content/packs/buildings_civic/regional_town_shops_and_boutiques/shp_morningstar_hearthstone_bakery.js
 * Morningstar Hearthstone Bakery (`wildflower_meadow`, `kingdom_morningstar`).
 *
 * Sculpted at VS = 0.05m (6.40m W x 5.20m H x 5.80m D):
 * - Half-timber & warm cream-brick village storefront over dressed riverstone plinth
 * - Iconic curved brick bread-oven dome projecting on +X flank with arched glowing amber
 *   oven window (emissive_rune) and tapered brick chimney rising to exact 5.20m crown
 * - Striped saffron-and-cream canvas awning over oak sill displays heaped with golden boules,
 *   braided loaves & crescent rolls, plus a gabled timber porch hood over the open doorway
 * - Honest unobstructed 1.10m x 2.10m doorway opening into a cozy baker's counter interior
 * - Hanging wrought-iron bracket signboard embossed with a gilded brass wheat-sheaf emblem
 * - Grounded tied flour sacks, coopered dry grain barrel, firewood lean-to & detailed rear yard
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
  drawStripedAwning,
  drawTiedSack,
  drawWoodenBarrel,
  drawWoodenCrate,
  fillBox,
  finishShopHandle,
  hash2,
} from './shop_helpers.js';

export const entryId = 'shp_morningstar_hearthstone_bakery';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'wildflower_meadow';
export const CANONICAL_SUB_BIOME_ID = 'dawncrest_alluvial_farmland';
export const POLITY_ID = 'kingdom_morningstar';

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'plaster',
  'timber',
  'endgrain',
  'tile',
  'fabric',
  'iron',
  'brass',
  'glass',
  'emissive_rune',
  'foliage',
]);

export const fluidContainers = Object.freeze([]);

function drawBreadLoaf(g, bx, by, bz, lenX, lenZ, h, crustFn, scoreFn, isBraided = false) {
  for (let dy = 0; dy < h; dy += 1) {
    const ty = dy / Math.max(1, h - 1);
    const shrink = Math.sqrt(Math.max(0.15, 1 - ty * ty * 0.85));
    const rx = Math.max(1, lenX * 0.5 * shrink);
    const rz = Math.max(1, lenZ * 0.5 * shrink);
    for (let dz = -Math.ceil(rz); dz <= Math.ceil(rz); dz += 1) {
      for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx += 1) {
        const d = (dx * dx) / (rx * rx) + (dz * dz) / (rz * rz);
        if (d > 1.0) continue;
        const score = isBraided
          ? Math.sin(dx * 1.4 + (dz >= 0 ? 0.8 : -0.8)) > 0.35
          : (dy === h - 1 && (dx === 0 || (lenX >= 6 && Math.abs(dx) === 2)));
        const col = score ? scoreFn(bx + dx, by + dy, bz + dz) : shadeColorHex(crustFn(bx + dx, by + dy, bz + dz), 0.92 + ty * 0.18);
        g.set(bx + dx, by + dy, bz + dz, col, score && !isBraided ? 'plaster' : 'tile');
      }
    }
  }
}

function drawWheatSign(g, sx, wallZ, yBracket, ironFn, oakFn, brassFn) {
  // Heavy wrought-iron wall backplate & scroll arm anchored cleanly into front pier
  fillBox(g, sx - 1, yBracket - 6, wallZ, sx + 1, yBracket + 3, wallZ + 1, ironFn, 'iron');
  drawBeam6(g, sx, yBracket, wallZ, sx, yBracket, wallZ + 15, ironFn, 'iron', 1, 1, 0);
  drawBeam6(g, sx, yBracket - 5, wallZ + 1, sx, yBracket, wallZ + 10, ironFn, 'iron', 1, 0, 1);
  // Decorative curled finial tip
  fillBox(g, sx, yBracket + 1, wallZ + 15, sx + 1, yBracket + 2, wallZ + 17, brassFn, 'brass');
  // Twin hanging chains (2-vox thick surviving LOD1)
  fillBox(g, sx, yBracket - 3, wallZ + 4, sx + 1, yBracket - 1, wallZ + 5, ironFn, 'iron');
  fillBox(g, sx, yBracket - 3, wallZ + 11, sx + 1, yBracket - 1, wallZ + 12, ironFn, 'iron');
  // Dark oak signboard framed in gilded brass
  const y0 = yBracket - 16;
  const y1 = yBracket - 3;
  const z0 = wallZ + 2;
  const z1 = wallZ + 14;
  fillBox(g, sx, y0, z0, sx + 1, y1, z1, oakFn, 'timber');
  // Brass border trim
  fillBox(g, sx, y0, z0, sx + 1, y0, z1, brassFn, 'brass');
  fillBox(g, sx, y1, z0, sx + 1, y1, z1, brassFn, 'brass');
  fillBox(g, sx, y0, z0, sx + 1, y1, z0, brassFn, 'brass');
  fillBox(g, sx, y0, z1, sx + 1, y1, z1, brassFn, 'brass');
  // Embossed gilded wheat sheaf on both faces (proud by 1 vox on -X and +X faces)
  const midZ = Math.floor((z0 + z1) * 0.5);
  for (const faceX of [sx - 1, sx + 2]) {
    // Rich central golden stems & narrow waist tie
    fillBox(g, faceX, y0 + 2, midZ - 1, faceX, y1 - 2, midZ + 1, brassFn, 'brass');
    fillBox(g, faceX, y0 + 5, midZ - 1, faceX, y0 + 5, midZ + 1, ironFn, 'iron');
    // Plump splayed golden wheat heads forming an unmistakable sheaf silhouette
    fillBox(g, faceX, y1 - 6, midZ - 3, faceX, y1 - 2, midZ - 2, brassFn, 'brass');
    fillBox(g, faceX, y1 - 6, midZ + 2, faceX, y1 - 2, midZ + 3, brassFn, 'brass');
    fillBox(g, faceX, y1 - 4, midZ - 4, faceX, y1 - 2, midZ - 4, brassFn, 'brass');
    fillBox(g, faceX, y1 - 4, midZ + 4, faceX, y1 - 2, midZ + 4, brassFn, 'brass');
    // Base splayed stalks
    fillBox(g, faceX, y0 + 2, midZ - 3, faceX, y0 + 4, midZ - 2, brassFn, 'brass');
    fillBox(g, faceX, y0 + 2, midZ + 2, faceX, y0 + 4, midZ + 3, brassFn, 'brass');
  }
}

function drawFlowerBox(g, x0, x1, yTop, zWall, dir, oakFn, leafFn, petalFn) {
  const z0 = Math.min(zWall + dir, zWall + dir * 4);
  const z1 = Math.max(zWall + dir, zWall + dir * 4);
  fillBox(g, x0, yTop - 3, z0, x1, yTop, z1, oakFn, 'timber');
  fillBox(g, x0, yTop + 1, z0, x1, yTop + 2, z1, leafFn, 'foliage');
  for (let x = x0 + 1; x <= x1 - 1; x += 2) {
    const pz = zWall + dir * 2;
    g.set(x, yTop + 3, pz, petalFn(x, yTop + 3, pz), 'foliage');
    g.set(x + 1, yTop + 2, pz + dir, leafFn(x + 1, yTop + 2, pz + dir), 'foliage');
  }
}

function buildGrid() {
  // Exact occupied target bounds: X = 4..131 (128 = 6.40m), Y = 0..103 (104 = 5.20m), Z = 4..119 (116 = 5.80m)
  const g = new VoxelCraftGrid(136, 112, 124, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  const xMin = 4;
  const xMax = 131;
  const zMin = 4;
  const zMax = 119;
  const cx = 68;
  const cz = 62;

  // Orthogonal cause-driven painters
  const cobbleXZ = paint('ashlar', 0x80796d, { plane: 'xz', blockW: 7, blockD: 7, mortar: true, variance: 0.08 });
  const curbXZ = paint('ashlar', 0x9c9282, { plane: 'xz', blockW: 9, blockD: 6, mortar: true, variance: 0.06 });
  const plinthXY = paint('ashlar', 0x79736a, { plane: 'xy', courseH: 5, blockW: 8, mortar: true, variance: 0.08 });
  const plinthZY = paint('ashlar', 0x706a62, { plane: 'zy', courseH: 5, blockW: 8, mortar: true, variance: 0.08 });
  const creamBrickXY = paint('ashlar', 0xe6d4b3, { plane: 'xy', courseH: 4, blockW: 7, mortar: true, variance: 0.06 });
  const creamBrickZY = paint('ashlar', 0xdac7a5, { plane: 'zy', courseH: 4, blockW: 7, mortar: true, variance: 0.06 });
  const plasterXY = paint('plaster', 0xf0e4cb, { plane: 'xy', variance: 0.05 });
  const plasterZY = paint('plaster', 0xe5d8be, { plane: 'zy', variance: 0.05 });
  const oakTimber = paint('timber', 0x5d3d24, { plane: 'xy', plankW: 4, plankLen: 20, variance: 0.07 });
  const lightOakXZ = paint('timber', 0x8f6239, { plane: 'xz', plankW: 4, plankLen: 18, variance: 0.06 });
  const warmFloorXZ = paint('ashlar', 0xc9b493, { plane: 'xz', blockW: 6, blockD: 6, mortar: true, variance: 0.06 });
  const logEndgrain = paint('endgrain', 0xb68b58, { variance: 0.08 });
  const ovenBrick = paint('ashlar', 0xb45c38, { plane: 'xy', courseH: 3, blockW: 6, mortar: true, variance: 0.09 });
  const ovenSootBrick = (x, y, z) => {
    const base = ovenBrick(x, y, z);
    const soot = clamp((y - 68) / 36, 0, 0.5);
    return lerpColorHex(base, 0x3b2d26, soot);
  };
  const terraRoof = (x, y, z) => {
    const row = Math.floor(z / 3);
    const col = Math.floor((x + (row & 1) * 2) / 4);
    const h = hash2(col, row, 19);
    const base = h < 0.34 ? 0xb44f2e : h < 0.72 ? 0xc8603a : 0xd7774c;
    const ridge = (y % 3 === 0) ? 0.87 : 1.04;
    return shadeColorHex(base, ridge);
  };
  const crustGold = (x, y, z) => lerpColorHex(0xc47a2c, 0xebb14d, hash2(x, z, 29));
  const flourDust = (x, y, z) => lerpColorHex(0xf1e7cc, 0xdfc99b, hash2(x, z, 31));
  const saffronStripe = paint('silk', 0xde9d28, { variance: 0.05 });
  const creamStripe = paint('silk', 0xe8dcc2, { variance: 0.04 });
  const sackFabric = paint('plaster', 0xc9b086, { plane: 'xy', variance: 0.07 });
  const ropeCol = (x, y, z) => lerpColorHex(0x82633c, 0x624829, (y % 2) * 0.6);
  const ironFn = paint('metal', 0x363a40, { variance: 0.07 });
  const brassFn = (x, y, z) => lerpColorHex(0xc4942e, 0xf0c95e, 0.5 + 0.45 * Math.sin(x * 0.3 + y * 0.35 + z * 0.25));
  const glassFn = (x, y, z) => lerpColorHex(0x8db9c4, 0xcde6ec, 0.4 + 0.35 * Math.sin((x + y) * 0.4));
  const warmGlow = (x, y, z) => lerpColorHex(0xff9b28, 0xffdf7a, 0.5 + 0.45 * Math.sin(x * 0.4 + y * 0.3 + z * 0.3));
  const ovenGlow = (x, y, z) => lerpColorHex(0xff6b14, 0xffcf54, clamp(0.45 + 0.5 * Math.sin(y * 0.5 + z * 0.4), 0, 1));
  const leafFn = (x, y, z) => lerpColorHex(0x4b7434, 0x739c4c, hash2(x, z, 53));
  const flowerFn = (x, y, z) => (hash2(x, z, 61) > 0.5 ? 0xf2c54a : 0xe4746b);

  // ---------------------------------------------------------------------------
  // 1. Cobblestone Village Street Apron (y = 0..1)
  // ---------------------------------------------------------------------------
  buildStreetApron(g, xMin, xMax, zMin, zMax, cx, cz, cobbleXZ, curbXZ, 7);

  // ---------------------------------------------------------------------------
  // 2. Main Shop Footprint, Plinth, Walls & Warm Interior
  // ---------------------------------------------------------------------------
  const wx0 = 26;
  const wx1 = 96;
  const wz0 = 28;
  const wz1 = 88;
  const floorY = 4;
  const yJetty = 46;
  const yPlate = 60;

  // Raised stone plinth & interior tiled floor
  fillBox(g, wx0, 2, wz0, wx1, floorY, wz1, warmFloorXZ, 'ashlar');
  fillBox(g, wx0 - 1, 2, wz0 - 1, wx1 + 1, 13, wz1 + 1, (x, y, z) => (
    x <= wx0 || x >= wx1 ? plinthZY(x, y, z) : plinthXY(x, y, z)
  ), 'stone');
  // Hollow shop interior
  g.clearBox(wx0 + 4, floorY + 1, wz0 + 4, wx1 - 4, yJetty - 1, wz1 - 4);
  // 1F Cream-brick walls (y = 14..yJetty - 1)
  for (let y = 14; y < yJetty; y += 1) {
    for (let x = wx0; x <= wx1; x += 1) {
      for (const z of [wz0, wz1]) {
        const dz = z === wz0 ? 1 : -1;
        for (let t = 0; t < 4; t += 1) {
          g.set(x, y, z + dz * t, creamBrickXY(x, y, z + dz * t), 'tile');
        }
      }
    }
    for (let z = wz0; z <= wz1; z += 1) {
      for (const x of [wx0, wx1]) {
        const dx = x === wx0 ? 1 : -1;
        for (let t = 0; t < 4; t += 1) {
          g.set(x + dx * t, y, z, creamBrickZY(x + dx * t, y, z), 'tile');
        }
      }
    }
  }
  // 1F dressed stone quoins at corners
  for (let y = 2; y < yJetty; y += 1) {
    const longX = Math.floor(y / 5) % 2 === 0 ? 5 : 3;
    const longZ = Math.floor(y / 5) % 2 === 0 ? 3 : 5;
    for (const sx of [wx0 - 1, wx1 + 1]) {
      const ix = sx < wx0 ? wx0 : wx1;
      const dx = sx < wx0 ? 1 : -1;
      for (const sz of [wz0 - 1, wz1 + 1]) {
        const iz = sz < wz0 ? wz0 : wz1;
        const dz = sz < wz0 ? 1 : -1;
        fillBox(g, ix, y, sz, ix + dx * longX, y, sz, curbXZ, 'ashlar');
        fillBox(g, sx, y, iz, sx, y, iz + dz * longZ, curbXZ, 'ashlar');
        g.set(sx, y, sz, curbXZ(sx, y, sz), 'ashlar');
      }
    }
  }

  // Timber bressummer jetty overhang beam ring (2F projects +2 vox outward!)
  const jx0 = wx0 - 2;
  const jx1 = wx1 + 2;
  const jz0 = wz0 - 2;
  const jz1 = wz1 + 2;
  fillBox(g, jx0, yJetty - 1, jz0, jx1, yJetty + 1, jz1, oakTimber, 'timber');
  // Carved timber jetty corbel brackets along front and rear
  for (let x = wx0 + 2; x <= wx1 - 2; x += 11) {
    for (const [zWall, dir] of [[wz1, 1], [wz0, -1]]) {
      fillBox(g, x, yJetty - 5, zWall + dir, x + 2, yJetty - 2, zWall + dir * 2, oakTimber, 'timber');
      fillBox(g, x, yJetty - 3, zWall + dir, x + 2, yJetty - 2, zWall + dir * 3, oakTimber, 'timber');
    }
  }
  // 2F interior wooden plank floor
  fillBox(g, wx0 + 3, yJetty, wz0 + 3, wx1 - 3, yJetty + 1, wz1 - 3, lightOakXZ, 'timber');

  // 2F Half-timbered walls (y = yJetty + 2 .. yPlate) over warm cream plaster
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
  // Half-timber vertical posts, wall plate & diagonal braces (proud +1 vox)
  fillBox(g, jx0 - 1, yPlate - 1, jz0 - 1, jx1 + 1, yPlate + 1, jz1 + 1, oakTimber, 'timber');
  g.clearBox(jx0 + 3, yPlate - 1, jz0 + 3, jx1 - 3, yPlate + 1, jz1 - 3);
  for (const px of [jx0, jx0 + 24, jx0 + 49, jx1 - 1]) {
    fillBox(g, px, yJetty + 2, jz1, px + 2, yPlate, jz1 + 1, oakTimber, 'timber');
    fillBox(g, px, yJetty + 2, jz0 - 1, px + 2, yPlate, jz0, oakTimber, 'timber');
  }
  for (const pz of [jz0, jz0 + 21, jz0 + 42, jz1 - 1]) {
    fillBox(g, jx0 - 1, yJetty + 2, pz, jx0, yPlate, pz + 2, oakTimber, 'timber');
    fillBox(g, jx1, yJetty + 2, pz, jx1 + 1, yPlate, pz + 2, oakTimber, 'timber');
  }
  // Diagonal oak braces on upper corners
  drawLine6(g, jx0 + 2, yJetty + 2, jz1 + 1, jx0 + 14, yPlate - 1, jz1 + 1, oakTimber, 'timber', 0.85);
  drawLine6(g, jx1 - 2, yJetty + 2, jz1 + 1, jx1 - 14, yPlate - 1, jz1 + 1, oakTimber, 'timber', 0.85);
  drawLine6(g, jx0 + 2, yJetty + 2, jz0 - 1, jx0 + 14, yPlate - 1, jz0 - 1, oakTimber, 'timber', 0.85);
  drawLine6(g, jx1 - 2, yJetty + 2, jz0 - 1, jx1 - 14, yPlate - 1, jz0 - 1, oakTimber, 'timber', 0.85);

  // ---------------------------------------------------------------------------
  // 3. Steep Terracotta Gable Roof (slopes along X, front/rear gables along Z)
  // ---------------------------------------------------------------------------
  const roofHalfX = Math.floor((jx1 - jx0) * 0.5) + 6; // overhanging eaves along X
  const roofCenterX = Math.floor((jx0 + jx1) * 0.5);
  const yRidge = 98;
  const roofZ0 = jz0 - 6;
  const roofZ1 = jz1 + 6;

  // Fill recessed front & rear cream-plaster gable triangles first
  for (let y = yPlate + 1; y <= yRidge - 2; y += 1) {
    const t = (y - yPlate) / Math.max(1, yRidge - yPlate);
    const halfW = Math.round((1 - t) * ((jx1 - jx0) * 0.5));
    if (halfW <= 0) break;
    fillBox(g, roofCenterX - halfW, y, jz0, roofCenterX + halfW, y, jz0 + 3, plasterXY, 'plaster');
    fillBox(g, roofCenterX - halfW, y, jz1 - 3, roofCenterX + halfW, y, jz1, plasterXY, 'plaster');
  }
  // Timber kingpost & collar beam trusses inside gables (proud +1 vox)
  fillBox(g, roofCenterX - 1, yPlate + 1, jz1 + 1, roofCenterX + 1, yRidge - 4, jz1 + 1, oakTimber, 'timber');
  fillBox(g, roofCenterX - 1, yPlate + 1, jz0 - 1, roofCenterX + 1, yRidge - 4, jz0 - 1, oakTimber, 'timber');
  fillBox(g, roofCenterX - 18, yPlate + 14, jz1 + 1, roofCenterX + 18, yPlate + 16, jz1 + 1, oakTimber, 'timber');
  fillBox(g, roofCenterX - 18, yPlate + 14, jz0 - 1, roofCenterX + 18, yPlate + 16, jz0 - 1, oakTimber, 'timber');

  // Sloped 3-vox thick roof shells (watertight, leaving recessed gable windows clear!)
  for (let z = roofZ0; z <= roofZ1; z += 1) {
    for (let dx = -roofHalfX; dx <= roofHalfX; dx += 1) {
      const adx = Math.abs(dx);
      const t = adx / roofHalfX;
      const ry = Math.round(yRidge - t * (yRidge - (yPlate - 4)));
      const rx = roofCenterX + dx;
      const isBarge = z <= roofZ0 + 1 || z >= roofZ1 - 1;
      for (let th = 0; th < 3; th += 1) {
        const mat = isBarge ? 'timber' : 'tile';
        const col = isBarge ? oakTimber(rx, ry - th, z) : terraRoof(rx, ry - th, z);
        g.set(rx, ry - th, z, col, mat);
      }
      // Exposed oak rafter tails protruding beneath eaves
      if (adx >= roofHalfX - 4 && (z % 8 === 0 || z % 8 === 1)) {
        g.set(rx, ry - 3, z, oakTimber(rx, ry - 3, z), 'timber');
        g.set(rx, ry - 4, z, oakTimber(rx, ry - 4, z), 'timber');
      }
    }
  }
  // Bold ridge tile cap beam + decorative brass gable finials
  fillBox(g, roofCenterX - 2, yRidge - 1, roofZ0, roofCenterX + 2, yRidge + 1, roofZ1, (x, y, z) => shadeColorHex(terraRoof(x, y, z), 0.78), 'tile');
  for (const fz of [roofZ0 + 1, roofZ1 - 1]) {
    fillBox(g, roofCenterX - 1, yRidge + 1, fz - 1, roofCenterX + 1, yRidge + 4, fz + 1, brassFn, 'brass');
  }
  // Front & rear gable attic windows
  drawCasementWindow(g, roofCenterX - 7, roofCenterX + 7, yPlate + 4, yPlate + 12, jz1, 1, oakTimber, curbXZ, glassFn, warmGlow, 'timber', 'timber');
  drawCasementWindow(g, roofCenterX - 7, roofCenterX + 7, yPlate + 4, yPlate + 12, jz0, -1, oakTimber, curbXZ, glassFn, warmGlow, 'timber', 'timber');

  // ---------------------------------------------------------------------------
  // 4. Curved Brick Bread-Oven Flank (+X) & Chimney Soaring to Exact 5.20m (y = 103)
  // ---------------------------------------------------------------------------
  const ovCX = 108;
  const ovCZ = 56;
  // Coursed stone oven hearth pedestal grounded on street apron
  fillBox(g, wx1, 2, ovCZ - 16, 121, 17, ovCZ + 16, plinthZY, 'stone');
  fillBox(g, wx1, 17, ovCZ - 17, 122, 19, ovCZ + 17, curbXZ, 'ashlar');
  // Beehive domed terracotta-brick bread oven shell
  for (let y = 20; y <= 46; y += 1) {
    const ty = (y - 20) / 26;
    const rx = Math.round(14 * Math.sqrt(Math.max(0.08, 1 - ty * ty * 0.85)));
    const rz = Math.round(15 * Math.sqrt(Math.max(0.08, 1 - ty * ty * 0.85)));
    for (let dz = -rz; dz <= rz; dz += 1) {
      for (let dx = -rx; dx <= rx; dx += 1) {
        if ((dx * dx) / Math.max(1, rx * rx) + (dz * dz) / Math.max(1, rz * rz) > 1.0) continue;
        // Hollow interior chamber near +Z face for recessed glowing oven mouth
        const inMouth = dz >= 5 && Math.abs(dx) <= 5 && y >= 21 && y <= 31;
        if (!inMouth) {
          g.set(ovCX + dx, y, ovCZ + dz, ovenBrick(ovCX + dx, y, ovCZ + dz), 'tile');
        }
      }
    }
  }
  // Arched brick oven-mouth collar facing +Z with glowing amber embers/flame window
  for (let y = 20; y <= 33; y += 1) {
    for (let dx = -7; dx <= 7; dx += 1) {
      const archDist = Math.hypot(dx / 6.5, (y - 26) / 6.5);
      if (y >= 26 && archDist > 1.1) continue;
      if (Math.abs(dx) >= 5 || y >= 31) {
        g.set(ovCX + dx, y, ovCZ + 14, shadeColorHex(ovenBrick(ovCX + dx, y, ovCZ + 14), 1.08), 'tile');
        g.set(ovCX + dx, y, ovCZ + 15, shadeColorHex(ovenBrick(ovCX + dx, y, ovCZ + 15), 0.94), 'tile');
      }
    }
  }
  // Grounded stone oven shelf lip + warm emissive glowing hearth chamber
  fillBox(g, ovCX - 6, 20, ovCZ + 11, ovCX + 6, 21, ovCZ + 17, curbXZ, 'ashlar');
  fillBox(g, ovCX - 4, 22, ovCZ + 10, ovCX + 4, 30, ovCZ + 13, ovenGlow, 'emissive_rune');
  // Iron oven flue bars crossing the glowing hearth mouth
  fillBox(g, ovCX - 4, 25, ovCZ + 14, ovCX + 4, 25, ovCZ + 14, ironFn, 'iron');
  fillBox(g, ovCX, 22, ovCZ + 14, ovCX, 30, ovCZ + 14, ironFn, 'iron');
  // Small projecting brick chimney shaft rising solidly through roof eave to exact y = 103 (5.20m)
  fillBox(g, ovCX - 8, 38, ovCZ - 9, ovCX + 2, 74, ovCZ + 3, ovenSootBrick, 'tile');
  fillBox(g, ovCX - 7, 74, ovCZ - 7, ovCX + 1, 99, ovCZ + 2, ovenSootBrick, 'tile');
  // Bridge chimney securely back into roof slope at y = 50..72
  fillBox(g, wx1 - 6, 48, ovCZ - 8, ovCX - 6, 68, ovCZ + 2, ovenBrick, 'tile');
  // Corbelled brick chimney crown & clay chimney pots reaching y = 103
  fillBox(g, ovCX - 8, 97, ovCZ - 8, ovCX + 2, 99, ovCZ + 3, curbXZ, 'ashlar');
  fillBox(g, ovCX - 6, 99, ovCZ - 6, ovCX, 101, ovCZ + 1, ovenSootBrick, 'tile');
  // Twin terracotta chimney pots (2x2+ so LOD1 stays exact 5.20m!)
  fillBox(g, ovCX - 5, 101, ovCZ - 5, ovCX - 3, 103, ovCZ - 3, (x, y, z) => shadeColorHex(ovenBrick(x, y, z), 0.72), 'tile');
  fillBox(g, ovCX - 2, 101, ovCZ - 1, ovCX, 103, ovCZ + 1, (x, y, z) => shadeColorHex(ovenBrick(x, y, z), 0.78), 'tile');

  // ---------------------------------------------------------------------------
  // 5. Front Storefront (+Z): Honest 1.10m Open Doorway, Loaves Display & Awning
  // ---------------------------------------------------------------------------
  const dx0 = 36;
  const dx1 = 57; // 22 vox = 1.10m clear walkthrough width!
  const dy0 = floorY + 1;
  const dy1 = 46; // 42 vox = 2.10m clear height!
  buildDoorThreshold(g, dx0, dx1, wz1, floorY, cobbleXZ, curbXZ, 6);
  // Clear unobstructed entrance tunnel all the way into shop interior
  g.clearBox(dx0, dy0, wz1 - 5, dx1, dy1, wz1 + 4);
  // Heavy timber doorway surround jambs & arched lintel header
  fillBox(g, dx0 - 3, dy0, wz1 - 1, dx0 - 1, dy1 + 1, wz1 + 2, oakTimber, 'timber');
  fillBox(g, dx1 + 1, dy0, wz1 - 1, dx1 + 3, dy1 + 1, wz1 + 2, oakTimber, 'timber');
  fillBox(g, dx0 - 3, dy1 + 1, wz1 - 1, dx1 + 3, dy1 + 4, wz1 + 3, oakTimber, 'timber');
  // Carved stone keystone above lintel
  fillBox(g, Math.floor((dx0 + dx1) * 0.5) - 2, dy1 + 1, wz1 + 3, Math.floor((dx0 + dx1) * 0.5) + 2, dy1 + 4, wz1 + 4, curbXZ, 'ashlar');
  // Heavy timber plank door leaf swung open inward against left interior wall (never blocks opening!)
  fillBox(g, dx0, dy0, wz1 - 14, dx0 + 2, dy1 - 1, wz1 - 3, lightOakXZ, 'timber');
  fillBox(g, dx0 + 2, dy0 + 18, wz1 - 12, dx0 + 2, dy0 + 20, wz1 - 10, ironFn, 'iron'); // latch handle

  // Cozy interior furnishings visible right through the open door
  fillBox(g, 40, floorY + 1, 50, 82, 19, 60, oakTimber, 'timber'); // baker's sales counter
  fillBox(g, 39, 20, 49, 83, 21, 61, lightOakXZ, 'timber'); // flour-dusted oak counter top
  drawBreadLoaf(g, 48, 22, 54, 7, 5, 4, crustGold, flourDust, false);
  drawBreadLoaf(g, 58, 22, 54, 8, 4, 3, crustGold, flourDust, true);
  drawBreadLoaf(g, 69, 22, 55, 6, 5, 4, crustGold, flourDust, false);
  // Warm interior hearth glow on back wall visible through entrance
  fillBox(g, 42, 24, wz0 + 4, 56, 36, wz0 + 5, warmGlow, 'emissive_rune');
  fillBox(g, 38, 22, wz0 + 4, 60, 23, wz0 + 6, oakTimber, 'timber');

  // Sloped timber entrance porch hood over doorway (+Z, y = 50..54) separated cleanly from awning
  for (let dz = 1; dz <= 10; dz += 1) {
    const py = Math.round(54 - (dz / 10) * 4);
    fillBox(g, dx0 - 4, py - 1, wz1 + dz, dx1 + 2, py, wz1 + dz, terraRoof, 'tile');
  }
  fillBox(g, dx0 - 4, 49, wz1 + 1, dx0 - 2, 52, wz1 + 8, oakTimber, 'timber');
  fillBox(g, dx1 + 1, 49, wz1 + 1, dx1 + 2, 52, wz1 + 8, oakTimber, 'timber');
  drawHangingLantern(g, dx1 + 2, 48, wz1 + 8, ironFn, brassFn, glassFn, warmGlow, [0, -7]);

  // Right-front recessed bakery showcase window & oak display sill heaped with golden loaves
  const swx0 = 64;
  const swx1 = 91;
  drawCasementWindow(g, swx0, swx1, 21, 39, wz1, 1, oakTimber, curbXZ, glassFn, warmGlow, 'ashlar', 'timber');
  // Projecting oak sill counter shelf supported on carved timber brackets
  fillBox(g, swx0 - 2, 17, wz1 + 1, swx1 + 2, 19, wz1 + 9, lightOakXZ, 'timber');
  for (const bx of [swx0, swx1 - 1]) {
    fillBox(g, bx, 12, wz1 + 1, bx + 1, 16, wz1 + 6, oakTimber, 'timber');
    drawLine6(g, bx, 12, wz1 + 2, bx, 16, wz1 + 7, oakTimber, 'timber', 0.6);
  }
  // Golden loaves, braided challah & flour tray arranged invitingly on oak sill!
  drawBreadLoaf(g, swx0 + 4, 20, wz1 + 5, 7, 5, 4, crustGold, flourDust, false);
  drawBreadLoaf(g, swx0 + 13, 20, wz1 + 5, 9, 5, 4, crustGold, flourDust, true);
  drawBreadLoaf(g, swx0 + 23, 20, wz1 + 5, 6, 5, 4, crustGold, flourDust, false);

  // Iconic Striped Saffron-and-Cream Canvas Awning sheltering the display window!
  drawStripedAwning(g, swx0 - 4, swx1 + 4, wz1, 47, 15, 6, saffronStripe, creamStripe, ironFn, 4);

  // 2F Front Mullioned Casement Windows with blooming meadow flower boxes
  drawCasementWindow(g, 38, 52, yJetty + 4, yJetty + 11, jz1, 1, oakTimber, curbXZ, glassFn, warmGlow, 'timber', 'timber');
  drawFlowerBox(g, 36, 54, yJetty + 3, jz1, 1, oakTimber, leafFn, flowerFn);
  drawCasementWindow(g, 68, 82, yJetty + 4, yJetty + 11, jz1, 1, oakTimber, curbXZ, glassFn, warmGlow, 'timber', 'timber');
  drawFlowerBox(g, 66, 84, yJetty + 3, jz1, 1, oakTimber, leafFn, flowerFn);

  // Hanging Gilded Wheat-Sheaf Iron Sign on left front pier!
  drawWheatSign(g, 28, wz1, 47, ironFn, oakTimber, brassFn);

  // Grounded flour sacks & coopered dry grain barrel on left porch apron
  drawTiedSack(g, 20, 2, 98, 12, 4.4, 4.0, sackFabric, ropeCol);
  drawTiedSack(g, 27, 2, 104, 9, 3.8, 3.5, sackFabric, ropeCol);
  drawWoodenBarrel(g, 13, 2, 92, 14, 4.6, lightOakXZ, ironFn, false);

  // ---------------------------------------------------------------------------
  // 6. Left Flank (-X): Sheltered Firewood Lean-To & Side Window
  // ---------------------------------------------------------------------------
  drawSideWindow(g, 48, 66, 22, 36, wx0, -1, oakTimber, curbXZ, glassFn, warmGlow);
  drawSideWindow(g, 46, 68, yJetty + 4, yJetty + 11, jx0, -1, oakTimber, curbXZ, glassFn, warmGlow);
  // Sloped timber firewood lean-to rack
  for (let i = 0; i <= 10; i += 1) {
    const lx = wx0 - 1 - i;
    const ly = 24 - Math.floor(i * 0.45);
    fillBox(g, lx, ly, 31, lx, ly + 1, 78, terraRoof, 'tile');
  }
  fillBox(g, wx0 - 11, 2, 31, wx0 - 10, 19, 32, oakTimber, 'timber');
  fillBox(g, wx0 - 11, 2, 76, wx0 - 10, 19, 77, oakTimber, 'timber');
  // Stacked split logs showing bright endgrain cut faces
  for (let row = 0; row < 4; row += 1) {
    const ly = 2 + row * 3;
    for (let lz = 34 + (row & 1); lz <= 45; lz += 3) {
      fillBox(g, wx0 - 9, ly, lz, wx0 - 1, ly + 2, lz + 2, oakTimber, 'timber');
      fillBox(g, wx0 - 10, ly, lz, wx0 - 10, ly + 2, lz + 2, logEndgrain, 'endgrain');
    }
  }
  // Stacked crates behind firewood on left apron
  drawWoodenCrate(g, 14, 2, 66, 24, 12, 75, lightOakXZ, oakTimber);

  // ---------------------------------------------------------------------------
  // 7. Rear Elevation (-Z): Service Door, Downspout, Dry Barrels & Garden Shrub
  // ---------------------------------------------------------------------------
  // Rear framed plank service door (not a blank slab!)
  fillBox(g, 44, floorY + 1, wz0 - 1, 59, 40, wz0 + 3, oakTimber, 'timber');
  fillBox(g, 46, floorY + 1, wz0, 57, 38, wz0 + 1, lightOakXZ, 'timber');
  fillBox(g, 42, 40, wz0 - 2, 61, 43, wz0 + 2, curbXZ, 'ashlar');
  fillBox(g, 55, 19, wz0 - 1, 56, 22, wz0, ironFn, 'iron');
  drawCasementWindow(g, 68, 82, 22, 36, wz0, -1, oakTimber, curbXZ, glassFn, warmGlow);
  drawCasementWindow(g, 38, 52, yJetty + 4, yJetty + 11, jz0, -1, oakTimber, curbXZ, glassFn, warmGlow);
  drawCasementWindow(g, 68, 82, yJetty + 4, yJetty + 11, jz0, -1, oakTimber, curbXZ, glassFn, warmGlow);
  drawDownspout(g, wx0 - 2, yPlate - 2, 2, wz0 - 2, ironFn, curbXZ);
  drawWoodenBarrel(g, 76, 2, 16, 14, 4.5, lightOakXZ, ironFn, true);
  drawWoodenCrate(g, 86, 2, 14, 98, 12, 24, lightOakXZ, oakTimber);
  // Baker's doorstep herb shrub beside +X oven hearth apron
  g.ellipsoid(114, 6, 94, 4.8, 3.8, 4.8, leafFn, 'foliage');
  g.ellipsoid(112, 9, 93, 3.2, 2.6, 3.2, leafFn, 'foliage');
  fillBox(g, 111, 2, 91, 117, 4, 97, curbXZ, 'ashlar');
  // Grounded rear corner flour sacks
  drawTiedSack(g, 34, 2, 18, 11, 4.0, 3.8, sackFabric, ropeCol);

  return g;
}

function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_street_apron`,
      minX: -3.2,
      maxX: 3.2,
      minZ: -2.9,
      maxZ: 2.9,
      topY: 0.1,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'stone',
    }),
    Object.freeze({
      id: `span_${entryId}_shop_floor`,
      minX: -1.9,
      maxX: 1.2,
      minZ: -1.5,
      maxZ: 1.1,
      topY: 0.25,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_bakery_loft`,
      minX: -1.9,
      maxX: 1.2,
      minZ: -1.5,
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
  name: '晨星暖炉烘焙坊',
  nameEn: 'Morningstar Hearthstone Bakery',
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
