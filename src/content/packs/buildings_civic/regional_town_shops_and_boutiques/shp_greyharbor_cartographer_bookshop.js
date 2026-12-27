/**
 * @file src/content/packs/buildings_civic/regional_town_shops_and_boutiques/shp_greyharbor_cartographer_bookshop.js
 * Greyharbor Cartographer Bookshop (`coastal_saltmarsh_harbor`, `kingdom_greyharbor_south`).
 *
 * Sculpted at VS = 0.05m (6.20m W x 5.20m H x 5.80m D):
 * - Coastal weathered driftwood-oak weatherboard & granite seawall plinth shopfront
 * - Steep blue-slate gable roof with projecting dormer attic gable & brass finial at 5.20m
 * - Hanging brass 8-point compass-rose signboard on forged wrought-iron scroll bracket
 * - Sheltered exterior timber bookstall lined with colorful bound tomes & rolled parchment charts
 * - Honest unobstructed 1.10m x 2.10m open doorway with glowing brass ship-lantern & chart table
 * - Detailed harbor-alley rear elevation with crate hoist beam, dry barrels & downspout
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
  drawBeam6,
  drawCasementWindow,
  drawDownspout,
  drawHangingLantern,
  drawSideWindow,
  drawWoodenBarrel,
  drawWoodenCrate,
  fillBox,
  finishShopHandle,
  hash2,
} from './shop_helpers.js';

export const entryId = 'shp_greyharbor_cartographer_bookshop';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'coastal_saltmarsh_harbor';
export const CANONICAL_SUB_BIOME_ID = 'coastal_saltmarsh_harbor';
export const POLITY_ID = 'kingdom_greyharbor_south';

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'plaster',
  'timber',
  'tile',
  'fabric',
  'silk',
  'brass',
  'iron',
  'glass',
  'emissive_rune',
  'foliage',
]);

export const fluidContainers = Object.freeze([]);

function drawCompassRoseSign(g, sx, wallZ, yBracket, ironFn, brassFn, navyFn) {
  fillBox(g, sx - 1, yBracket - 6, wallZ, sx + 1, yBracket + 3, wallZ + 1, ironFn, 'iron');
  drawBeam6(g, sx, yBracket, wallZ, sx, yBracket, wallZ + 17, ironFn, 'iron', 1, 1, 0);
  drawBeam6(g, sx, yBracket - 5, wallZ + 1, sx, yBracket, wallZ + 11, ironFn, 'iron', 1, 0, 1);
  fillBox(g, sx, yBracket + 1, wallZ + 17, sx + 1, yBracket + 2, wallZ + 19, brassFn, 'brass');
  // Twin iron chains
  fillBox(g, sx, yBracket - 4, wallZ + 5, sx + 1, yBracket - 1, wallZ + 6, ironFn, 'iron');
  fillBox(g, sx, yBracket - 4, wallZ + 13, sx + 1, yBracket - 1, wallZ + 14, ironFn, 'iron');
  // Circular navy-enamel medallion with gilded brass compass rim
  const cY = yBracket - 11;
  const cZ = wallZ + 10;
  const r = 7;
  for (let dy = -r; dy <= r; dy += 1) {
    for (let dz = -r; dz <= r; dz += 1) {
      const d = Math.hypot(dy, dz);
      if (d > r + 0.3) continue;
      const isRim = d >= r - 1.5;
      const col = isRim ? brassFn(sx, cY + dy, cZ + dz) : navyFn(sx, cY + dy, cZ + dz);
      const mat = isRim ? 'brass' : 'silk';
      g.set(sx, cY + dy, cZ + dz, col, mat);
      g.set(sx + 1, cY + dy, cZ + dz, col, mat);
    }
  }
  // Proud gilded 4-point cardinal + 4-point diagonal compass star on both faces!
  for (const fx of [sx - 1, sx + 2]) {
    fillBox(g, fx, cY - 5, cZ, fx, cY + 5, cZ, brassFn, 'brass');
    fillBox(g, fx, cY, cZ - 5, fx, cY, cZ + 5, brassFn, 'brass');
    for (let i = -3; i <= 3; i += 1) {
      g.set(fx, cY + i, cZ + i, brassFn(fx, cY + i, cZ + i), 'brass');
      g.set(fx, cY + i, cZ - i, brassFn(fx, cY + i, cZ - i), 'brass');
    }
    g.set(fx, cY, cZ, 0xfff0aa, 'emissive_rune'); // gleaming compass jewel center
  }
}

function drawBookRow(g, x0, x1, baseY, zBack, zFront, brassFn) {
  const palette = [0x9e2b36, 0x26548a, 0x2c6e4b, 0x6f397a, 0xc28429, 0x3b6e8c, 0x7d3224];
  let x = x0;
  let idx = 0;
  while (x <= x1 - 1) {
    const bw = (idx % 3 === 0) ? 2 : 1;
    const bh = 4 + (idx % 3);
    const col = palette[idx % palette.length];
    const mat = idx % 2 === 0 ? 'silk' : 'fabric';
    for (let y = baseY; y < baseY + bh; y += 1) {
      const isBand = y === baseY + 1 || y === baseY + bh - 2;
      fillBox(g, x, y, zBack, Math.min(x1, x + bw - 1), y, zFront, isBand ? brassFn : col, isBand ? 'brass' : mat);
    }
    x += bw + (idx % 4 === 3 ? 1 : 0);
    idx += 1;
  }
}

function drawParchmentTub(g, tx, baseY, tz, oakFn, ironFn, parchmentFn, ribbonHex) {
  drawWoodenBarrel(g, tx, baseY, tz, 9, 3.6, oakFn, ironFn, true);
  // Three rolled cream parchment sea-charts sticking out at varied heights & tilts
  const rolls = [
    [-1, 0, 14],
    [1, -1, 16],
    [0, 1, 13],
  ];
  for (const [ox, oz, h] of rolls) {
    fillBox(g, tx + ox, baseY + 4, tz + oz, tx + ox + 1, baseY + h, tz + oz + 1, parchmentFn, 'fabric');
    fillBox(g, tx + ox, baseY + h - 3, tz + oz, tx + ox + 1, baseY + h - 3, tz + oz + 1, ribbonHex, 'silk');
  }
}

function buildGrid() {
  // Exact occupied target bounds: X = 4..127 (124 = 6.20m), Y = 0..103 (104 = 5.20m), Z = 4..119 (116 = 5.80m)
  const g = new VoxelCraftGrid(132, 112, 124, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  const xMin = 4;
  const xMax = 127;
  const zMin = 4;
  const zMax = 119;
  const cx = 66;
  const cz = 62;

  // Orthogonal cause-driven coastal painters
  const harborCobbleXZ = paint('ashlar', 0x6f7479, { plane: 'xz', blockW: 7, blockD: 7, mortar: true, variance: 0.08 });
  const curbXZ = paint('ashlar', 0x93989d, { plane: 'xz', blockW: 9, blockD: 6, mortar: true, variance: 0.06 });
  const seawallXY = paint('ashlar', 0x686e70, { plane: 'xy', courseH: 5, blockW: 8, mortar: true, variance: 0.09 });
  const seawallZY = paint('ashlar', 0x5f6568, { plane: 'zy', courseH: 5, blockW: 8, mortar: true, variance: 0.09 });
  const weatheredOakXY = paint('timber', 0x6b5a4b, { plane: 'xy', plankW: 3, plankLen: 18, variance: 0.08 });
  const weatheredOakZY = paint('timber', 0x615143, { plane: 'zy', plankW: 3, plankLen: 18, variance: 0.08 });
  const darkOak = paint('timber', 0x42352c, { plane: 'xy', plankW: 4, plankLen: 20, variance: 0.07 });
  const warmDeckXZ = paint('timber', 0x7c6348, { plane: 'xz', plankW: 4, plankLen: 18, variance: 0.06 });
  const saltPlasterXY = paint('plaster', 0xe6e1d5, { plane: 'xy', variance: 0.06 });
  const saltPlasterZY = paint('plaster', 0xdcd7cb, { plane: 'zy', variance: 0.06 });
  const slateRoof = (x, y, z) => {
    const row = Math.floor(z / 3);
    const col = Math.floor((x + (row & 1) * 2) / 4);
    const h = hash2(col, row, 83);
    const base = h < 0.34 ? 0x2c4257 : h < 0.72 ? 0x3b5670 : 0x4b6a87;
    return shadeColorHex(base, (y % 3 === 0) ? 0.86 : 1.04);
  };
  const canvasBlue = paint('silk', 0x375f85, { variance: 0.06 });
  const canvasCream = paint('silk', 0xe4dcc8, { variance: 0.05 });
  const navyEnamel = paint('silk', 0x1a314c, { variance: 0.05 });
  const parchmentFn = paint('plaster', 0xebdcb8, { plane: 'xy', variance: 0.05 });
  const brassFn = (x, y, z) => lerpColorHex(0xc49430, 0xf2cd60, 0.5 + 0.45 * Math.sin(x * 0.3 + y * 0.3 + z * 0.25));
  const ironFn = paint('metal', 0x32373e, { variance: 0.06 });
  const glassFn = (x, y, z) => lerpColorHex(0x96c5d4, 0xd4eef5, 0.45 + 0.35 * Math.sin((x + y) * 0.4));
  const shipGlow = (x, y, z) => lerpColorHex(0xffb538, 0xfff0a8, 0.5 + 0.4 * Math.sin(x * 0.35 + y * 0.4));
  const seaMossFn = (x, y, z) => lerpColorHex(0x466b47, 0x678a5b, hash2(x, z, 91));

  // ---------------------------------------------------------------------------
  // 1. Coastal Granite Cobble Street Apron (y = 0..1)
  // ---------------------------------------------------------------------------
  buildStreetApron(g, xMin, xMax, zMin, zMax, cx, cz, harborCobbleXZ, curbXZ, 7);

  // ---------------------------------------------------------------------------
  // 2. Weathered-Oak & Granite Seawall Plinth Main Volume
  // ---------------------------------------------------------------------------
  const wx0 = 26;
  const wx1 = 98;
  const wz0 = 28;
  const wz1 = 88;
  const floorY = 4;
  const yJetty = 46;
  const yPlate = 60;

  // Raised granite plinth & planked bookshop interior floor
  fillBox(g, wx0, 2, wz0, wx1, floorY, wz1, warmDeckXZ, 'timber');
  fillBox(g, wx0 - 1, 2, wz0 - 1, wx1 + 1, 13, wz1 + 1, (x, y, z) => {
    const base = x <= wx0 || x >= wx1 ? seawallZY(x, y, z) : seawallXY(x, y, z);
    return y <= 5 ? lerpColorHex(base, 0x425243, 0.38) : base; // subtle harbor tide-damp moss band!
  }, 'stone');
  g.clearBox(wx0 + 4, floorY + 1, wz0 + 4, wx1 - 4, yJetty - 1, wz1 - 4);
  // 1F Weathered-oak weatherboard siding (y = 14..yJetty - 1)
  for (let y = 14; y < yJetty; y += 1) {
    for (let x = wx0; x <= wx1; x += 1) {
      for (const z of [wz0, wz1]) {
        const dz = z === wz0 ? 1 : -1;
        for (let t = 0; t < 4; t += 1) g.set(x, y, z + dz * t, weatheredOakXY(x, y, z + dz * t), 'timber');
      }
    }
    for (let z = wz0; z <= wz1; z += 1) {
      for (const x of [wx0, wx1]) {
        const dx = x === wx0 ? 1 : -1;
        for (let t = 0; t < 4; t += 1) g.set(x + dx * t, y, z, weatheredOakZY(x + dx * t, y, z), 'timber');
      }
    }
  }
  // Bold corner dark-oak posts
  for (const px of [wx0 - 1, wx1 - 1]) {
    for (const pz of [wz0 - 1, wz1 - 1]) {
      fillBox(g, px, 2, pz, px + 2, yJetty, pz + 2, darkOak, 'timber');
    }
  }

  // Jettied 2F Upper Storey with salt-washed plaster & weathered timber framing
  const jx0 = wx0 - 2;
  const jx1 = wx1 + 2;
  const jz0 = wz0 - 2;
  const jz1 = wz1 + 2;
  fillBox(g, jx0, yJetty - 1, jz0, jx1, yJetty + 1, jz1, darkOak, 'timber');
  fillBox(g, wx0 + 3, yJetty, wz0 + 3, wx1 - 3, yJetty + 1, wz1 - 3, warmDeckXZ, 'timber');
  for (let y = yJetty + 2; y <= yPlate; y += 1) {
    for (let x = jx0; x <= jx1; x += 1) {
      for (const z of [jz0, jz1]) {
        const dz = z === jz0 ? 1 : -1;
        for (let t = 0; t < 4; t += 1) g.set(x, y, z + dz * t, saltPlasterXY(x, y, z + dz * t), 'plaster');
      }
    }
    for (let z = jz0; z <= jz1; z += 1) {
      for (const x of [jx0, jx1]) {
        const dx = x === jx0 ? 1 : -1;
        for (let t = 0; t < 4; t += 1) g.set(x + dx * t, y, z, saltPlasterZY(x + dx * t, y, z), 'plaster');
      }
    }
  }
  g.clearBox(jx0 + 4, yJetty + 2, jz0 + 4, jx1 - 4, yPlate, jz1 - 4);
  fillBox(g, jx0 - 1, yPlate - 1, jz0 - 1, jx1 + 1, yPlate + 1, jz1 + 1, darkOak, 'timber');
  g.clearBox(jx0 + 3, yPlate - 1, jz0 + 3, jx1 - 3, yPlate + 1, jz1 - 3);
  for (const px of [jx0, jx0 + 25, jx0 + 50, jx1 - 1]) {
    fillBox(g, px, yJetty + 2, jz1, px + 2, yPlate, jz1 + 1, darkOak, 'timber');
    fillBox(g, px, yJetty + 2, jz0 - 1, px + 2, yPlate, jz0, darkOak, 'timber');
  }

  // ---------------------------------------------------------------------------
  // 3. Blue-Slate Gable Roof (ridge along X) + Charming Front Dormer Attic Gable!
  // ---------------------------------------------------------------------------
  const roofX0 = jx0 - 6;
  const roofX1 = jx1 + 6;
  const roofHalfZ = Math.floor((jz1 - jz0) * 0.5) + 6;
  const roofCZ = Math.floor((jz0 + jz1) * 0.5);
  const yRidge = 98;

  // Fill left & right (-X / +X) salt-washed plaster gable triangles
  for (let y = yPlate + 1; y <= yRidge - 2; y += 1) {
    const t = (y - yPlate) / Math.max(1, yRidge - yPlate);
    const halfW = Math.round((1 - t) * ((jz1 - jz0) * 0.5));
    if (halfW <= 0) break;
    fillBox(g, jx0, y, roofCZ - halfW, jx0 + 3, y, roofCZ + halfW, saltPlasterZY, 'plaster');
    fillBox(g, jx1 - 3, y, roofCZ - halfW, jx1, y, roofCZ + halfW, saltPlasterZY, 'plaster');
  }
  // Sloped 3-vox thick blue-slate roof shells running East-West so dormer faces street (+Z)!
  for (let x = roofX0; x <= roofX1; x += 1) {
    for (let dz = -roofHalfZ; dz <= roofHalfZ; dz += 1) {
      const adz = Math.abs(dz);
      const t = adz / roofHalfZ;
      const ry = Math.round(yRidge - t * (yRidge - (yPlate - 5)));
      const rz = roofCZ + dz;
      const isBarge = x <= roofX0 + 1 || x >= roofX1 - 1;
      for (let th = 0; th < 3; th += 1) {
        g.set(x, ry - th, rz, isBarge ? darkOak(x, ry - th, rz) : slateRoof(x, ry - th, rz), isBarge ? 'timber' : 'tile');
      }
      if (adz >= roofHalfZ - 4 && (x % 8 === 0 || x % 8 === 1)) {
        g.set(x, ry - 3, rz, darkOak(x, ry - 3, rz), 'timber');
      }
    }
  }
  // Ridge tile cap + gilded brass compass finial pins capping exact y = 103 (5.20m!)
  fillBox(g, roofX0, yRidge - 1, roofCZ - 2, roofX1, yRidge + 1, roofCZ + 2, (x, y, z) => shadeColorHex(slateRoof(x, y, z), 0.78), 'tile');
  fillBox(g, roofX0 + 1, yRidge + 1, roofCZ - 1, roofX0 + 3, 103, roofCZ + 1, brassFn, 'brass');
  fillBox(g, roofX1 - 3, yRidge + 1, roofCZ - 1, roofX1 - 1, 103, roofCZ + 1, brassFn, 'brass');
  // Small coastal brick/ashlar chimney tucked on right-rear roof slope
  fillBox(g, 82, 74, 42, 92, 99, 52, seawallXY, 'stone');
  fillBox(g, 81, 98, 41, 93, 100, 53, curbXZ, 'ashlar');
  fillBox(g, 84, 100, 44, 90, 103, 50, ironFn, 'iron');

  // Front-facing Dormer Attic Gable (+Z) rising prominently from the blue-slate roof slope!
  const dmX0 = 49;
  const dmX1 = 76;
  const dmCX = Math.floor((dmX0 + dmX1) * 0.5);
  const dmZFront = jz1 - 4;
  // Dormer side cheeks grounded solidly into roof deck
  fillBox(g, dmX0, yPlate + 2, dmZFront - 14, dmX1, yPlate + 21, dmZFront, saltPlasterXY, 'plaster');
  // Dormer pitched roof gable (slopes along X, ridge along Z)
  const dmRidge = yPlate + 31;
  for (let z = dmZFront - 16; z <= dmZFront + 4; z += 1) {
    for (let dx = -16; dx <= 16; dx += 1) {
      const ry = Math.round(dmRidge - (Math.abs(dx) / 16) * 12);
      for (let th = 0; th < 2; th += 1) {
        g.set(dmCX + dx, ry - th, z, z >= dmZFront + 3 ? darkOak(dmCX + dx, ry - th, z) : slateRoof(dmCX + dx, ry - th, z), z >= dmZFront + 3 ? 'timber' : 'tile');
      }
    }
  }
  // Fill dormer front gable pediment triangle solidly so roof never detaches
  for (let y = yPlate + 21; y <= dmRidge - 2; y += 1) {
    const halfW = Math.round((1 - (y - (yPlate + 20)) / 12) * 13);
    if (halfW > 0) fillBox(g, dmCX - halfW, y, dmZFront - 2, dmCX + halfW, y, dmZFront, saltPlasterXY, 'plaster');
  }
  drawCasementWindow(g, dmX0 + 5, dmX1 - 5, yPlate + 7, yPlate + 18, dmZFront, 1, darkOak, curbXZ, glassFn, shipGlow, 'timber', 'timber');
  fillBox(g, dmCX - 1, dmRidge + 1, dmZFront + 1, dmCX + 1, dmRidge + 4, dmZFront + 3, brassFn, 'brass');

  // Side attic gable windows
  drawSideWindow(g, roofCZ - 7, roofCZ + 7, yPlate + 5, yPlate + 14, jx0, -1, darkOak, curbXZ, glassFn, shipGlow);
  drawSideWindow(g, roofCZ - 7, roofCZ + 7, yPlate + 5, yPlate + 14, jx1, 1, darkOak, curbXZ, glassFn, shipGlow);

  // ---------------------------------------------------------------------------
  // 4. Front Storefront (+Z): 1.10m Open Door, Ship-Lantern, Bookstall & Compass Sign
  // ---------------------------------------------------------------------------
  const dx0 = 35;
  const dx1 = 56; // 22 vox = 1.10m clear walkthrough width!
  const dy0 = floorY + 1;
  const dy1 = 46; // 42 vox = 2.10m clear height!
  buildDoorThreshold(g, dx0, dx1, wz1, floorY, harborCobbleXZ, curbXZ, 6);
  g.clearBox(dx0, dy0, wz1 - 5, dx1, dy1, wz1 + 4);
  fillBox(g, dx0 - 3, dy0, wz1 - 1, dx0 - 1, dy1 + 1, wz1 + 2, darkOak, 'timber');
  fillBox(g, dx1 + 1, dy0, wz1 - 1, dx1 + 3, dy1 + 1, wz1 + 2, darkOak, 'timber');
  fillBox(g, dx0 - 3, dy1 + 1, wz1 - 1, dx1 + 3, dy1 + 4, wz1 + 3, darkOak, 'timber');
  // Brass transom nameplate above shop door
  fillBox(g, dx0 + 2, dy1 + 2, wz1 + 3, dx1 - 2, dy1 + 3, wz1 + 3, brassFn, 'brass');
  // Weathered door swung open inward against left interior jamb
  fillBox(g, dx0, dy0, wz1 - 15, dx0 + 2, dy1 - 1, wz1 - 3, weatheredOakZY, 'timber');
  fillBox(g, dx0 + 2, dy0 + 18, wz1 - 12, dx0 + 2, dy0 + 20, wz1 - 10, brassFn, 'brass');

  // Cozy interior mapmaker's chart table & back bookshelf visible through open door
  fillBox(g, 42, floorY + 1, 52, 74, 18, 64, darkOak, 'timber');
  fillBox(g, 40, 19, 50, 76, 20, 66, warmDeckXZ, 'timber');
  fillBox(g, 44, 21, 53, 68, 21, 63, parchmentFn, 'fabric'); // unrolled sea chart
  fillBox(g, 60, 21, 57, 63, 22, 60, brassFn, 'brass'); // chart weight / compass
  fillBox(g, 39, 24, wz0 + 4, 58, 25, wz0 + 8, darkOak, 'timber');
  drawBookRow(g, 40, 56, 26, wz0 + 5, wz0 + 7, brassFn);

  // Brass Ship-Lantern hanging warmly beside the open entrance!
  drawHangingLantern(g, dx1 + 4, 48, wz1 + 9, ironFn, brassFn, glassFn, shipGlow, [0, -8]);

  // Antiquarian recessed display window behind exterior timber bookstall
  const bw0 = 63;
  const bw1 = 94;
  drawCasementWindow(g, bw0, bw1, 22, 40, wz1, 1, darkOak, curbXZ, glassFn, shipGlow, 'timber', 'timber');

  // Sheltered Exterior Timber Bookstall lined with colorful bound tomes & rolled charts!
  fillBox(g, bw0 - 1, 2, wz1 + 1, bw1 + 1, 13, wz1 + 11, weatheredOakXY, 'timber');
  // Stall corner posts supporting sloped blue-and-cream canvas canopy
  fillBox(g, bw0 - 1, 13, wz1 + 10, bw0, 38, wz1 + 11, darkOak, 'timber');
  fillBox(g, bw1, 13, wz1 + 10, bw1 + 1, 38, wz1 + 11, darkOak, 'timber');
  for (let dz = 1; dz <= 14; dz += 1) {
    const t = dz / 14;
    const cy = Math.round(47 - t * 9);
    for (let x = bw0 - 2; x <= bw1 + 2; x += 1) {
      const stripe = Math.floor((x - (bw0 - 2)) / 4) % 2 === 0;
      const col = shadeColorHex((stripe ? canvasBlue : canvasCream)(x, cy, wz1 + dz), 1.03 - t * 0.1);
      g.set(x, cy, wz1 + dz, col, 'silk');
      g.set(x, cy - 1, wz1 + dz, shadeColorHex(col, 0.85), 'silk');
    }
  }
  // Two stepped angled oak display tiers on top of bookstall brimming with colorful books!
  fillBox(g, bw0, 14, wz1 + 2, bw1, 18, wz1 + 6, warmDeckXZ, 'timber');
  drawBookRow(g, bw0 + 1, bw1 - 2, 15, wz1 + 7, wz1 + 10, brassFn); // lower row colorful bound tomes
  drawBookRow(g, bw0 + 1, bw1 - 2, 19, wz1 + 2, wz1 + 5, brassFn); // upper row colorful bound tomes
  // Wooden tub bristling with rolled parchment sea-charts right beside bookstall!
  drawParchmentTub(g, 102, 2, 95, warmDeckXZ, ironFn, parchmentFn, 0xa82e36);
  // Subtle brass corner globe/astrolabe ornament seated solidly on the upper oak stall shelf (y = 18)
  fillBox(g, bw1 - 2, 19, wz1 + 2, bw1, 20, wz1 + 4, brassFn, 'brass');
  fillBox(g, bw1 - 1, 21, wz1 + 3, bw1 - 1, 21, wz1 + 3, brassFn, 'brass');
  g.ellipsoid(bw1 - 1, 23, wz1 + 3, 1.8, 1.8, 1.8, canvasBlue, 'silk');

  // Hanging Brass Compass-Rose Signboard on left front pier!
  drawCompassRoseSign(g, 28, wz1, 50, ironFn, brassFn, navyEnamel);
  // Sea-moss coastal stone planter corner & moored harbor bollard
  fillBox(g, 16, 2, 94, 24, 9, 102, seawallXY, 'stone');
  g.ellipsoid(20, 10, 98, 4.2, 2.8, 4.2, seaMossFn, 'foliage');
  fillBox(g, 110, 2, 100, 113, 12, 103, darkOak, 'timber');
  fillBox(g, 109, 12, 99, 114, 14, 104, brassFn, 'brass');

  // ---------------------------------------------------------------------------
  // 5. Flanking Elevations (+X / -X): Side Windows, Map Case & Coastal Crates
  // ---------------------------------------------------------------------------
  drawSideWindow(g, 48, 66, 22, 36, wx0, -1, darkOak, curbXZ, glassFn, shipGlow);
  drawSideWindow(g, 48, 66, 22, 36, wx1, 1, darkOak, curbXZ, glassFn, shipGlow);
  // Grounded exterior shipping crate & chart barrel on +X flank
  drawWoodenCrate(g, 101, 2, 60, 113, 12, 72, warmDeckXZ, darkOak);
  drawWoodenBarrel(g, 108, 2, 46, 13, 4.3, warmDeckXZ, ironFn, true);
  // Left flank wooden timber bin & coastal shrub
  drawWoodenCrate(g, 13, 2, 44, 23, 12, 56, warmDeckXZ, darkOak);
  g.ellipsoid(17, 6, 76, 4.5, 3.6, 4.5, seaMossFn, 'foliage');
  fillBox(g, 15, 2, 74, 19, 4, 78, seawallXY, 'stone');

  // ---------------------------------------------------------------------------
  // 6. Rear Elevation (-Z): Harbor Alley Service Door, Hoist Beam & Dry Barrels
  // ---------------------------------------------------------------------------
  fillBox(g, 44, floorY + 1, wz0 - 1, 59, 40, wz0 + 3, darkOak, 'timber');
  fillBox(g, 46, floorY + 1, wz0, 57, 38, wz0 + 1, weatheredOakXY, 'timber');
  fillBox(g, 42, 40, wz0 - 2, 61, 43, wz0 + 2, curbXZ, 'ashlar');
  fillBox(g, 55, 19, wz0 - 1, 56, 22, wz0, brassFn, 'brass');
  drawCasementWindow(g, 69, 84, 22, 36, wz0, -1, darkOak, curbXZ, glassFn, shipGlow);
  // Framed rear loading dormer shutter & hoist beam grounded cleanly off its gable frame
  const rdX0 = 51;
  const rdX1 = 72;
  const rdCX = 61;
  const rdZF = jz0 + 4;
  fillBox(g, rdX0, yPlate + 2, rdZF, rdX1, yPlate + 20, rdZF + 14, saltPlasterXY, 'plaster');
  for (let z = rdZF - 4; z <= rdZF + 16; z += 1) {
    for (let dx = -13; dx <= 13; dx += 1) {
      const ry = Math.round(yPlate + 29 - (Math.abs(dx) / 13) * 10);
      for (let th = 0; th < 2; th += 1) {
        g.set(rdCX + dx, ry - th, z, z <= rdZF - 3 ? darkOak(rdCX + dx, ry - th, z) : slateRoof(rdCX + dx, ry - th, z), z <= rdZF - 3 ? 'timber' : 'tile');
      }
    }
  }
  for (let y = yPlate + 20; y <= yPlate + 27; y += 1) {
    const hw = Math.round((1 - (y - (yPlate + 19)) / 10) * 10);
    if (hw > 0) fillBox(g, rdCX - hw, y, rdZF, rdCX + hw, y, rdZF + 2, saltPlasterXY, 'plaster');
  }
  fillBox(g, rdCX - 5, yPlate + 5, rdZF - 1, rdCX + 5, yPlate + 17, rdZF + 1, weatheredOakXY, 'timber');
  fillBox(g, rdCX - 6, yPlate + 4, rdZF - 1, rdCX - 5, yPlate + 18, rdZF, darkOak, 'timber');
  fillBox(g, rdCX + 5, yPlate + 4, rdZF - 1, rdCX + 6, yPlate + 18, rdZF, darkOak, 'timber');
  drawBeam6(g, rdCX, yPlate + 21, rdZF, rdCX, yPlate + 21, rdZF - 11, darkOak, 'timber', 1, 1, 0);
  drawBeam6(g, rdCX, yPlate + 14, rdZF, rdCX, yPlate + 21, rdZF - 8, darkOak, 'timber', 1, 0, 1);
  fillBox(g, rdCX, yPlate + 11, rdZF - 11, rdCX + 1, yPlate + 20, rdZF - 10, ironFn, 'iron');
  drawDownspout(g, wx0 - 2, yPlate - 2, 2, wz0 - 2, ironFn, curbXZ);
  drawWoodenBarrel(g, 74, 2, 16, 14, 4.4, warmDeckXZ, ironFn, true);
  drawParchmentTub(g, 35, 2, 18, warmDeckXZ, ironFn, parchmentFn, 0x26548a);

  return g;
}

function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_street_apron`,
      minX: -3.1,
      maxX: 3.1,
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
      minX: -1.8,
      maxX: 1.4,
      minZ: -1.5,
      maxZ: 1.1,
      topY: 0.25,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'timber',
    }),
    Object.freeze({
      id: `span_${entryId}_attic_reading_loft`,
      minX: -1.8,
      maxX: 1.4,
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
  name: '灰港制图师书铺',
  nameEn: 'Greyharbor Cartographer Bookshop',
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
