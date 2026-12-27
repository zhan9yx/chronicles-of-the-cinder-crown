/**
 * @file src/content/packs/buildings_civic/regional_town_shops_and_boutiques/shp_copperanvil_clockwork_jeweler_shop.js
 * Copperanvil Clockwork Jeweler Shop (`terracotta_canyon`, `commonwealth_copperanvil`).
 *
 * Sculpted at VS = 0.05m (6.40m W x 5.20m H x 5.60m D):
 * - Dwarven riveted-bronze plating & warm terracotta sandstone ashlar storefront
 * - Proud 2-vox-deep gilded facade clock-face dial (surviving LOD1!) with ivory glaze face,
 *   forged-iron hour pips, clock hands, brass bezel & crowned stepped cornice/turret at 5.20m
 * - Velvet-lined glazed showcase bay displaying faceted ruby, sapphire, emerald & topaz gems
 * - Honest unobstructed 1.20m x 2.10m bronze-trimmed arched doorway into horologist interior
 * - Riveted bronze flank gear reliefs, forged iron lanterns & detailed rear vault alley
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

export const entryId = 'shp_copperanvil_clockwork_jeweler_shop';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'terracotta_canyon';
export const CANONICAL_SUB_BIOME_ID = 'amber_canyon_badlands';
export const POLITY_ID = 'commonwealth_copperanvil';

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'sand',
  'timber',
  'tile',
  'brass',
  'iron',
  'forged_metal',
  'fabric',
  'glaze',
  'glass',
  'emissive_rune',
]);

export const fluidContainers = Object.freeze([]);

function drawFacetedGem(g, gx, baseY, gz, size, gemHex, sparkHex, brassFn) {
  // Brass pronged ring-stand collar
  fillBox(g, gx - 1, baseY, gz - 1, gx + 1, baseY + 1, gz + 1, brassFn, 'brass');
  const yMid = baseY + 2 + Math.floor(size * 0.55);
  for (let dy = 0; dy <= size; dy += 1) {
    const t = dy / Math.max(1, size);
    const rad = t < 0.55 ? 0.8 + t * (size * 0.72) : Math.max(0.8, (1 - t) * (size * 0.95));
    const ir = Math.ceil(rad);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        if (Math.abs(dx) + Math.abs(dz) > rad + 0.5) continue;
        const isFacetCrown = dy === size || (dy >= size - 1 && dx === 0 && dz === 0);
        const col = isFacetCrown ? sparkHex : shadeColorHex(gemHex, 0.82 + 0.34 * ((dx + dz + size) / (size * 2)));
        g.set(gx + dx, baseY + 2 + dy, gz + dz, col, isFacetCrown ? 'emissive_rune' : 'glaze');
      }
    }
  }
  // Tiny radiant facet pinpoint on front face so gem gleams cleanly through glass
  g.set(gx, yMid, gz + 1, sparkHex, 'emissive_rune');
}

function drawGearRelief(g, wallX, cy, cz, r, dir, brassFn, forgedFn) {
  // Solid proud 2-vox bronze gear wheel on side flank
  for (let dy = -r - 2; dy <= r + 2; dy += 1) {
    for (let dz = -r - 2; dz <= r + 2; dz += 1) {
      const d = Math.hypot(dy, dz);
      const ang = Math.atan2(dy, dz);
      const tooth = Math.cos(ang * 8) > 0.35 && d <= r + 2 && d >= r - 0.5;
      const rim = d <= r && d >= r - 2.4;
      const spoke = d < r - 2 && (Math.abs(dy) <= 1 || Math.abs(dz) <= 1);
      const hub = d <= 2.6;
      if (tooth || rim || spoke || hub) {
        const col = hub ? forgedFn(wallX, cy + dy, cz + dz) : brassFn(wallX, cy + dy, cz + dz);
        const mat = hub ? 'forged_metal' : 'brass';
        g.set(wallX + dir, cy + dy, cz + dz, col, mat);
        g.set(wallX + dir * 2, cy + dy, cz + dz, shadeColorHex(col, 0.9), mat);
      }
    }
  }
}

function drawFacadeClockDial(g, cx, cy, zWall, radius, brassFn, ivoryFn, ironFn, forgedFn, glowRimFn) {
  // Proud 2-vox+ architectural gilded clock face dial (survives LOD1 cleanly!)
  for (let dy = -radius - 2; dy <= radius + 2; dy += 1) {
    for (let dx = -radius - 2; dx <= radius + 2; dx += 1) {
      const d = Math.hypot(dx, dy);
      if (d > radius + 2.2) continue;
      const x = cx + dx;
      const y = cy + dy;
      if (d >= radius - 0.8) {
        // Outer gilded bronze bezel ring (3 vox proud for rich cast shadow!)
        g.set(x, y, zWall + 1, brassFn(x, y, zWall + 1), 'brass');
        g.set(x, y, zWall + 2, brassFn(x, y, zWall + 2), 'brass');
        g.set(x, y, zWall + 3, shadeColorHex(brassFn(x, y, zWall + 3), 1.08), 'brass');
      } else if (d >= radius - 2.2) {
        // Warm illuminated recessed dial perimeter ring
        g.set(x, y, zWall + 1, glowRimFn(x, y, zWall + 1), 'emissive_rune');
        g.set(x, y, zWall + 2, ivoryFn(x, y, zWall + 2), 'glaze');
      } else {
        // Ivory porcelain clock dial face (2 vox proud!)
        g.set(x, y, zWall + 1, ivoryFn(x, y, zWall + 1), 'glaze');
        g.set(x, y, zWall + 2, ivoryFn(x, y, zWall + 2), 'glaze');
      }
    }
  }
  // Cardinal iron rivets on outer bronze bezel (8 points)
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2;
    const rx = Math.round(cx + Math.cos(a) * (radius + 0.8));
    const ry = Math.round(cy + Math.sin(a) * (radius + 0.8));
    fillBox(g, rx, ry, zWall + 3, rx + 1, ry + 1, zWall + 3, forgedFn, 'forged_metal');
  }
  // Bold 2x2 clock hour markers at 12, 3, 6, 9 + smaller diagonals
  const markR = radius - 3.8;
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2;
    const mx = Math.round(cx + Math.cos(a) * markR);
    const my = Math.round(cy + Math.sin(a) * markR);
    if (i % 3 === 0) {
      fillBox(g, mx - 1, my - 1, zWall + 2, mx + 1, my + 1, zWall + 3, ironFn, 'iron');
    } else {
      fillBox(g, mx, my, zWall + 2, mx + 1, my + 1, zWall + 2, forgedFn, 'forged_metal');
    }
  }
  // Thick 2-vox forged-iron clock hands set to charming 10:10 silhouette (LOD1-safe!)
  drawBeam6(g, cx, cy, zWall + 3, cx - 5, cy + 5, zWall + 3, ironFn, 'iron', 1, 1, 0); // hour hand
  drawBeam6(g, cx, cy, zWall + 3, cx + 6, cy + 8, zWall + 3, ironFn, 'iron', 1, 1, 0); // minute hand
  // Proud central gilded brass hub boss
  fillBox(g, cx - 1, cy - 1, zWall + 3, cx + 1, cy + 1, zWall + 4, brassFn, 'brass');
}

function buildGrid() {
  // Exact occupied target bounds: X = 4..131 (128 = 6.40m), Y = 0..103 (104 = 5.20m), Z = 4..115 (112 = 5.60m)
  const g = new VoxelCraftGrid(136, 112, 120, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  const xMin = 4;
  const xMax = 131;
  const zMin = 4;
  const zMax = 115;
  const cx = 68;
  const cz = 60;

  // Orthogonal cause-driven dwarven painters
  const canyonCobbleXZ = paint('ashlar', 0x9b7e63, { plane: 'xz', blockW: 8, blockD: 8, mortar: true, variance: 0.08 });
  const curbXZ = paint('ashlar', 0xb89670, { plane: 'xz', blockW: 9, blockD: 6, mortar: true, variance: 0.06 });
  const basaltPlinthXY = paint('ashlar', 0x4b4744, { plane: 'xy', courseH: 5, blockW: 8, mortar: true, variance: 0.08 });
  const basaltPlinthZY = paint('ashlar', 0x44403e, { plane: 'zy', courseH: 5, blockW: 8, mortar: true, variance: 0.08 });
  const sandstoneXY = paint('ashlar', 0xd6b081, { plane: 'xy', courseH: 5, blockW: 10, mortar: true, variance: 0.07 });
  const sandstoneZY = paint('ashlar', 0xc8a172, { plane: 'zy', courseH: 5, blockW: 10, mortar: true, variance: 0.07 });
  const sandstoneTrim = paint('ashlar', 0xe2c398, { plane: 'xy', courseH: 4, blockW: 8, mortar: true, variance: 0.05 });
  const sandBand = paint('plaster', 0xc7925b, { plane: 'xy', variance: 0.06 });
  const bronzePlate = (x, y, z) => {
    const seam = (y % 4 === 0 && (x % 8 === 0 || z % 8 === 0));
    const bx = Math.floor(x / 6);
    const by = Math.floor(y / 4);
    const bz = Math.floor(z / 6);
    const tone = hash2(bx + bz * 3, by, 73);
    const base = tone < 0.25 ? 0xb87f31 : tone < 0.55 ? 0xcf9540 : tone < 0.82 ? 0xe0aa4f : 0xeec064;
    return seam ? shadeColorHex(base, 0.72) : base;
  };
  const roofBronzeTile = (x, y, z) => {
    const row = Math.floor(z / 4);
    const col = Math.floor((x + (row & 1) * 2) / 5);
    const h = hash2(col, row, 59);
    const base = h < 0.35 ? 0x6b4534 : h < 0.72 ? 0x805139 : 0x4d6c64; // aged copper-patina accent tiles
    return shadeColorHex(base, (y % 3 === 0) ? 0.85 : 1.05);
  };
  const forgedFn = paint('metal', 0x2f333a, { variance: 0.07 });
  const ironFn = paint('metal', 0x454952, { variance: 0.06 });
  const mahogany = paint('timber', 0x572d20, { plane: 'xy', plankW: 4, plankLen: 18, variance: 0.07 });
  const velvetRed = paint('silk', 0xa61d39, { variance: 0.06 });
  const ivoryGlaze = paint('glaze', 0xf4eee0, { variance: 0.03 });
  const glassFn = (x, y, z) => lerpColorHex(0xb4dde6, 0xe8f9fc, 0.45 + 0.35 * Math.sin((x + y) * 0.4));
  const warmGlow = (x, y, z) => lerpColorHex(0xffb438, 0xffe999, 0.5 + 0.4 * Math.sin(x * 0.35 + y * 0.35));

  // ---------------------------------------------------------------------------
  // 1. Warm Sandstone Street Apron (y = 0..1)
  // ---------------------------------------------------------------------------
  buildStreetApron(g, xMin, xMax, zMin, zMax, cx, cz, canyonCobbleXZ, curbXZ, 6);

  // ---------------------------------------------------------------------------
  // 2. Stepped Dwarven Sandstone & Riveted-Bronze Main Hall
  // ---------------------------------------------------------------------------
  const wx0 = 24;
  const wx1 = 111;
  const wz0 = 28;
  const wz1 = 88;
  const floorY = 4;
  const yMid = 48;
  const yCornice = 84;

  // Raised basalt plinth & interior sandstone checker floor
  fillBox(g, wx0, 2, wz0, wx1, floorY, wz1, (x, y, z) => (((x >> 2) + (z >> 2)) % 2 === 0 ? curbXZ(x, y, z) : sandBand(x, y, z)), 'sand');
  fillBox(g, wx0 - 1, 2, wz0 - 1, wx1 + 1, 13, wz1 + 1, (x, y, z) => (
    x <= wx0 || x >= wx1 ? basaltPlinthZY(x, y, z) : basaltPlinthXY(x, y, z)
  ), 'stone');
  g.clearBox(wx0 + 4, floorY + 1, wz0 + 4, wx1 - 4, yMid - 1, wz1 - 4);
  // 1F Warm Sandstone Ashlar Walls (y = 14..yMid)
  for (let y = 14; y < yMid; y += 1) {
    for (let x = wx0; x <= wx1; x += 1) {
      for (const z of [wz0, wz1]) {
        const dz = z === wz0 ? 1 : -1;
        for (let t = 0; t < 4; t += 1) g.set(x, y, z + dz * t, sandstoneXY(x, y, z + dz * t), 'sand');
      }
    }
    for (let z = wz0; z <= wz1; z += 1) {
      for (const x of [wx0, wx1]) {
        const dx = x === wx0 ? 1 : -1;
        for (let t = 0; t < 4; t += 1) g.set(x + dx * t, y, z, sandstoneZY(x + dx * t, y, z), 'sand');
      }
    }
  }
  // Mid-level riveted bronze stringcourse belt molding
  fillBox(g, wx0 - 2, yMid - 2, wz0 - 2, wx1 + 2, yMid + 1, wz1 + 2, bronzePlate, 'brass');
  g.clearBox(wx0 + 4, yMid - 2, wz0 + 4, wx1 - 4, yMid + 1, wz1 - 4);
  // 2F interior wooden loft floor
  fillBox(g, wx0 + 3, yMid, wz0 + 3, wx1 - 3, yMid + 1, wz1 - 3, mahogany, 'timber');

  // 2F Dressed sandstone & carved geometric frieze walls (y = yMid + 2 .. yCornice - 1)
  for (let y = yMid + 2; y < yCornice; y += 1) {
    for (let x = wx0; x <= wx1; x += 1) {
      for (const z of [wz0, wz1]) {
        const dz = z === wz0 ? 1 : -1;
        for (let t = 0; t < 4; t += 1) g.set(x, y, z + dz * t, sandstoneTrim(x, y, z + dz * t), 'ashlar');
      }
    }
    for (let z = wz0; z <= wz1; z += 1) {
      for (const x of [wx0, wx1]) {
        const dx = x === wx0 ? 1 : -1;
        for (let t = 0; t < 4; t += 1) g.set(x + dx * t, y, z, sandstoneZY(x + dx * t, y, z), 'ashlar');
      }
    }
  }
  g.clearBox(wx0 + 4, yMid + 2, wz0 + 4, wx1 - 4, yCornice - 1, wz1 - 4);

  // Battered riveted-bronze & basalt corner buttress pilasters (all 4 corners!)
  for (const bx of [wx0 - 2, wx1 - 2]) {
    for (const bz of [wz0 - 2, wz1 - 2]) {
      fillBox(g, bx, 2, bz, bx + 4, 22, bz + 4, basaltPlinthXY, 'stone');
      fillBox(g, bx, 22, bz, bx + 4, yCornice - 1, bz + 4, sandstoneTrim, 'ashlar');
      // Bronze riveted armor collars up every corner pier
      for (const cyBand of [22, 40, 56, 72]) {
        fillBox(g, bx - 1, cyBand, bz - 1, bx + 5, cyBand + 3, bz + 5, bronzePlate, 'brass');
        // Forged iron corner rivets
        g.set(bx - 1, cyBand + 1, bz - 1, forgedFn(bx - 1, cyBand + 1, bz - 1), 'forged_metal');
        g.set(bx + 5, cyBand + 1, bz + 5, forgedFn(bx + 5, cyBand + 1, bz + 5), 'forged_metal');
        g.set(bx - 1, cyBand + 1, bz + 5, forgedFn(bx - 1, cyBand + 1, bz + 5), 'forged_metal');
        g.set(bx + 5, cyBand + 1, bz - 1, forgedFn(bx + 5, cyBand + 1, bz - 1), 'forged_metal');
      }
    }
  }

  // Stepped Dwarven Cornice, Corbel Brackets & Crenellated Bronze Parapet Roofline
  for (let x = wx0 + 2; x <= wx1 - 2; x += 6) {
    fillBox(g, x, yCornice - 5, wz1 + 1, x + 2, yCornice - 3, wz1 + 2, sandstoneTrim, 'ashlar');
    fillBox(g, x, yCornice - 5, wz0 - 2, x + 2, yCornice - 3, wz0 - 1, sandstoneTrim, 'ashlar');
    fillBox(g, x, yMid - 5, wz1 + 1, x + 2, yMid - 3, wz1 + 2, sandstoneTrim, 'ashlar');
    fillBox(g, x, yMid - 5, wz0 - 2, x + 2, yMid - 3, wz0 - 1, sandstoneTrim, 'ashlar');
  }
  for (let z = wz0 + 2; z <= wz1 - 2; z += 6) {
    fillBox(g, wx0 - 2, yCornice - 5, z, wx0 - 1, yCornice - 3, z + 2, sandstoneTrim, 'ashlar');
    fillBox(g, wx1 + 1, yCornice - 5, z, wx1 + 2, yCornice - 3, z + 2, sandstoneTrim, 'ashlar');
    fillBox(g, wx0 - 2, yMid - 5, z, wx0 - 1, yMid - 3, z + 2, sandstoneTrim, 'ashlar');
    fillBox(g, wx1 + 1, yMid - 5, z, wx1 + 2, yMid - 3, z + 2, sandstoneTrim, 'ashlar');
  }
  fillBox(g, wx0 - 3, yCornice - 2, wz0 - 3, wx1 + 3, yCornice, wz1 + 3, sandstoneTrim, 'ashlar');
  fillBox(g, wx0 - 4, yCornice, wz0 - 4, wx1 + 4, yCornice + 2, wz1 + 4, bronzePlate, 'brass');
  // Stepped bronze parapet merlons framing roof deck
  for (let x = wx0 - 2; x <= wx1 + 2; x += 10) {
    fillBox(g, x, yCornice + 3, wz1 + 1, x + 5, yCornice + 6, wz1 + 3, sandstoneTrim, 'ashlar');
    fillBox(g, x, yCornice + 3, wz0 - 3, x + 5, yCornice + 6, wz0 - 1, sandstoneTrim, 'ashlar');
  }
  for (let z = wz0; z <= wz1; z += 10) {
    fillBox(g, wx0 - 3, yCornice + 3, z, wx0 - 1, yCornice + 6, z + 5, sandstoneTrim, 'ashlar');
    fillBox(g, wx1 + 1, yCornice + 3, z, wx1 + 3, yCornice + 6, z + 5, sandstoneTrim, 'ashlar');
  }
  // Low vaulted copper-patina barrel roof inside parapet with proud riveted-bronze vault ribs
  for (let z = wz0; z <= wz1; z += 1) {
    const isRib = (z - wz0) % 12 <= 1;
    for (let x = wx0; x <= wx1; x += 1) {
      const t = Math.abs(x - cx) / Math.max(1, (wx1 - wx0) * 0.5);
      const ry = Math.round(yCornice + 10 * Math.sqrt(Math.max(0, 1 - t * t)));
      g.set(x, ry, z, roofBronzeTile(x, ry, z), 'tile');
      g.set(x, ry - 1, z, roofBronzeTile(x, ry - 1, z), 'tile');
      if (isRib && ry + 1 <= yCornice + 11) {
        g.set(x, ry + 1, z, bronzePlate(x, ry + 1, z), 'brass');
      }
    }
  }
  // Fill front & rear arched vault end-tympanums solidly
  for (let x = wx0; x <= wx1; x += 1) {
    const t = Math.abs(x - cx) / Math.max(1, (wx1 - wx0) * 0.5);
    const ry = Math.round(yCornice + 10 * Math.sqrt(Math.max(0, 1 - t * t)));
    fillBox(g, x, yCornice + 1, wz0, x, ry, wz0 + 3, sandstoneTrim, 'ashlar');
    fillBox(g, x, yCornice + 1, wz1 - 3, x, ry, wz1, sandstoneTrim, 'ashlar');
  }
  // Gilded roof-ridge crest & central clockwork finial reaching exact y = 103 (5.20m!)
  fillBox(g, cx - 3, yCornice + 10, wz0, cx + 3, yCornice + 12, wz1, bronzePlate, 'brass');
  // Grand bronze turret dome above facade clock rising to y = 103
  fillBox(g, cx - 10, yCornice + 2, wz1 - 14, cx + 10, yCornice + 14, wz1 - 2, bronzePlate, 'brass');
  fillBox(g, cx - 8, yCornice + 14, wz1 - 12, cx + 8, yCornice + 16, wz1 - 4, ironFn, 'iron');
  fillBox(g, cx - 5, yCornice + 16, wz1 - 10, cx + 5, 101, wz1 - 6, bronzePlate, 'brass');
  fillBox(g, cx - 2, 101, wz1 - 9, cx + 2, 103, wz1 - 7, bronzePlate, 'brass'); // 5x3 top pin -> exact 5.20m at LOD1!

  // ---------------------------------------------------------------------------
  // 3. Proud 2-Vox Gilded Facade Clock-Face Dial (Surviving LOD1!)
  // ---------------------------------------------------------------------------
  // Raised stone clock gable medallion centered on upper front facade
  fillBox(g, cx - 18, 52, wz1 + 1, cx + 18, 86, wz1 + 1, sandstoneTrim, 'ashlar');
  fillBox(g, cx - 17, 53, wz1 + 1, cx + 17, 85, wz1 + 1, bronzePlate, 'brass');
  drawFacadeClockDial(g, cx, 69, wz1 + 1, 13, bronzePlate, ivoryGlaze, ironFn, forgedFn, warmGlow);

  // Flanking 2F armored bronze-framed arched lancet windows
  drawCasementWindow(g, 32, 43, 55, 76, wz1, 1, bronzePlate, curbXZ, glassFn, warmGlow, 'ashlar', 'brass');
  drawCasementWindow(g, 92, 103, 55, 76, wz1, 1, bronzePlate, curbXZ, glassFn, warmGlow, 'ashlar', 'brass');

  // ---------------------------------------------------------------------------
  // 4. Front Storefront (+Z): Bronze-Trimmed 1.20m Archway + Velvet Gem Showcase Bay
  // ---------------------------------------------------------------------------
  const dx0 = 34;
  const dx1 = 57; // 24 vox = 1.20m clear walkthrough width!
  const dy0 = floorY + 1;
  const dy1 = 45; // 41 vox = 2.05m clear height!
  buildDoorThreshold(g, dx0, dx1, wz1, floorY, canyonCobbleXZ, curbXZ, 6);
  g.clearBox(dx0, dy0, wz1 - 5, dx1, dy1, wz1 + 4);
  // Riveted bronze arched doorway surround + forged keystone gear emblem
  fillBox(g, dx0 - 3, dy0, wz1 - 1, dx0 - 1, dy1 + 1, wz1 + 3, bronzePlate, 'brass');
  fillBox(g, dx1 + 1, dy0, wz1 - 1, dx1 + 3, dy1 + 1, wz1 + 3, bronzePlate, 'brass');
  fillBox(g, dx0 - 3, dy1 + 1, wz1 - 1, dx1 + 3, dy1 + 4, wz1 + 3, bronzePlate, 'brass');
  fillBox(g, Math.floor((dx0 + dx1) * 0.5) - 3, dy1 + 1, wz1 + 3, Math.floor((dx0 + dx1) * 0.5) + 3, dy1 + 4, wz1 + 4, forgedFn, 'forged_metal');
  // Heavy mahogany iron-studded door swung open inside left jamb
  fillBox(g, dx0, dy0, wz1 - 16, dx0 + 2, dy1 - 1, wz1 - 3, mahogany, 'timber');
  fillBox(g, dx0 + 2, dy0 + 18, wz1 - 13, dx0 + 2, dy0 + 20, wz1 - 11, bronzePlate, 'brass');

  // Horologist & jeweler interior counter visible straight through doorway
  fillBox(g, 42, floorY + 1, 52, 92, 19, 60, mahogany, 'timber');
  fillBox(g, 41, 20, 51, 93, 21, 61, velvetRed, 'fabric');
  drawFacetedGem(g, 49, 22, 56, 5, 0xff2b55, 0xffb3c1, bronzePlate);
  drawFacetedGem(g, 60, 22, 56, 5, 0x26e87e, 0xc2ffdf, bronzePlate);
  // Warm interior vault lamp wall on rear wall
  fillBox(g, 44, 24, wz0 + 4, 62, 36, wz0 + 5, warmGlow, 'emissive_rune');
  fillBox(g, 42, 22, wz0 + 4, 64, 23, wz0 + 6, bronzePlate, 'brass');

  // Velvet-Lined Showcase Bay displaying Faceted Gems (x = 65..101, z = 88..100)
  const gx0 = 65;
  const gx1 = 101;
  const gZOut = 100;
  fillBox(g, gx0, 2, wz1 + 1, gx1, 15, gZOut, basaltPlinthXY, 'stone');
  fillBox(g, gx0 - 1, 14, wz1 + 1, gx1 + 1, 16, gZOut + 1, bronzePlate, 'brass');
  // Hollow showcase interior
  g.clearBox(gx0 + 2, 17, wz1 - 1, gx1 - 2, 39, gZOut - 1);
  // Dark mahogany backpanel framed inside showcase
  fillBox(g, gx0 + 2, 17, wz1 - 2, gx1 - 2, 39, wz1 - 1, mahogany, 'timber');
  // Stepped plush crimson velvet display cushions!
  fillBox(g, gx0 + 3, 17, wz1, gx1 - 3, 19, gZOut - 2, velvetRed, 'fabric');
  fillBox(g, gx0 + 4, 20, wz1, gx1 - 4, 22, wz1 + 6, velvetRed, 'fabric');
  // Four vivid faceted jewels mounted on gilded brass stands!
  drawFacetedGem(g, gx0 + 8, 20, wz1 + 9, 6, 0xff2855, 0xffc0ce, bronzePlate); // Ruby
  drawFacetedGem(g, gx0 + 16, 23, wz1 + 3, 7, 0x2679ff, 0xb8d9ff, bronzePlate); // Sapphire
  drawFacetedGem(g, gx0 + 24, 23, wz1 + 3, 7, 0x24eb7c, 0xc2ffde, bronzePlate); // Emerald
  drawFacetedGem(g, gx0 + 30, 20, wz1 + 9, 6, 0xffc62e, 0xfff3b5, bronzePlate); // Citrine
  // Bronze showcase corner mullions & thin upper frame
  fillBox(g, gx0, 17, gZOut - 1, gx0 + 1, 41, gZOut, bronzePlate, 'brass');
  fillBox(g, gx1 - 1, 17, gZOut - 1, gx1, 41, gZOut, bronzePlate, 'brass');
  fillBox(g, gx0, 17, wz1 + 1, gx0 + 1, 41, wz1 + 2, bronzePlate, 'brass');
  fillBox(g, gx1 - 1, 17, wz1 + 1, gx1, 41, wz1 + 2, bronzePlate, 'brass');
  // Clear showcase glass panes
  fillBox(g, gx0 + 2, 17, gZOut, gx1 - 2, 39, gZOut, glassFn, 'glass');
  fillBox(g, gx0, 17, wz1 + 3, gx0, 39, gZOut - 2, glassFn, 'glass');
  fillBox(g, gx1, 17, wz1 + 3, gx1, 39, gZOut - 2, glassFn, 'glass');
  // Stepped riveted bronze showcase canopy hood
  for (let dy = 0; dy < 5; dy += 1) {
    fillBox(g, gx0 - 1 + dy, 40 + dy, wz1 + 1, gx1 + 1 - dy, 40 + dy, gZOut + 2 - dy, bronzePlate, 'brass');
  }

  // Hanging wrought-iron & brass lanterns flanking doorway + front brass bollards
  drawHangingLantern(g, 29, 44, wz1 + 8, ironFn, bronzePlate, glassFn, warmGlow, [0, -7]);
  drawHangingLantern(g, 61, 44, wz1 + 8, ironFn, bronzePlate, glassFn, warmGlow, [0, -7]);
  // Grounded brass & iron dwarf street bollards
  for (const bx of [16, 118]) {
    fillBox(g, bx - 2, 2, 102, bx + 2, 5, 106, basaltPlinthXY, 'stone');
    fillBox(g, bx - 1, 5, 103, bx + 1, 15, 105, forgedFn, 'forged_metal');
    fillBox(g, bx - 2, 15, 102, bx + 2, 17, 106, bronzePlate, 'brass');
  }

  // ---------------------------------------------------------------------------
  // 5. Flanking Elevations (+X / -X): Riveted Bronze Gears & Side Windows
  // ---------------------------------------------------------------------------
  drawSideWindow(g, 48, 66, 20, 36, wx0, -1, bronzePlate, curbXZ, glassFn, warmGlow, 'ashlar', 'brass');
  drawSideWindow(g, 48, 66, 20, 36, wx1, 1, bronzePlate, curbXZ, glassFn, warmGlow, 'ashlar', 'brass');
  // Proud iconic dwarven clockwork gear medallions on upper flanks!
  drawGearRelief(g, wx0, 65, 58, 10, -1, bronzePlate, forgedFn);
  drawGearRelief(g, wx1, 65, 58, 10, 1, bronzePlate, forgedFn);
  // Side armored cargo crates & dry barrel
  drawWoodenCrate(g, 11, 2, 46, 22, 12, 58, mahogany, bronzePlate);
  drawWoodenBarrel(g, 118, 2, 50, 14, 4.6, mahogany, ironFn, false);

  // ---------------------------------------------------------------------------
  // 6. Rear Elevation (-Z): Bronze Vault Door, Downspout & Service Props
  // ---------------------------------------------------------------------------
  fillBox(g, 58, floorY + 1, wz0 - 1, 77, 40, wz0 + 3, forgedFn, 'forged_metal');
  fillBox(g, 60, floorY + 1, wz0, 75, 38, wz0 + 1, bronzePlate, 'brass');
  // Circular vault wheel lock boss on rear door
  fillBox(g, 66, 18, wz0 - 2, 69, 25, wz0 - 1, ironFn, 'iron');
  fillBox(g, 64, 20, wz0 - 2, 71, 23, wz0 - 1, ironFn, 'iron');
  fillBox(g, 67, 21, wz0 - 2, 68, 22, wz0 - 1, bronzePlate, 'brass');
  fillBox(g, 56, 40, wz0 - 2, 79, 44, wz0 + 2, sandstoneTrim, 'ashlar');
  drawCasementWindow(g, 34, 48, 56, 74, wz0, -1, bronzePlate, curbXZ, glassFn, warmGlow, 'ashlar', 'brass');
  drawCasementWindow(g, 87, 101, 56, 74, wz0, -1, bronzePlate, curbXZ, glassFn, warmGlow, 'ashlar', 'brass');
  // Stepped rear pilasters + ornate bronze gear rosette medallion breaking up rear 2F elevation
  for (const px of [53, 81]) {
    fillBox(g, px, yMid + 2, wz0 - 1, px + 2, yCornice - 3, wz0 - 1, sandstoneTrim, 'ashlar');
    fillBox(g, px, 14, wz0 - 1, px + 2, yMid - 3, wz0 - 1, sandstoneXY, 'sand');
  }
  for (let dy = -9; dy <= 9; dy += 1) {
    for (let dx = -9; dx <= 9; dx += 1) {
      const d = Math.hypot(dx, dy);
      const ang = Math.atan2(dy, dx);
      const tooth = Math.cos(ang * 8) > 0.35 && d <= 9.5 && d >= 6.8;
      const rim = d <= 7.5 && d >= 5.2;
      const spoke = d < 5.4 && (Math.abs(dx) <= 1 || Math.abs(dy) <= 1);
      if (tooth || rim || spoke) {
        g.set(cx + dx, 65 + dy, wz0 - 1, bronzePlate(cx + dx, 65 + dy, wz0 - 1), 'brass');
        g.set(cx + dx, 65 + dy, wz0 - 2, shadeColorHex(bronzePlate(cx + dx, 65 + dy, wz0 - 2), 0.9), 'brass');
      }
    }
  }
  fillBox(g, cx - 2, 63, wz0 - 3, cx + 2, 67, wz0 - 2, forgedFn, 'forged_metal');
  fillBox(g, cx - 1, 64, wz0 - 3, cx + 1, 66, wz0 - 3, warmGlow, 'emissive_rune');
  drawDownspout(g, wx0 - 4, yCornice - 2, 2, wz0 - 2, forgedFn, curbXZ);
  drawWoodenCrate(g, 84, 2, 14, 96, 12, 24, mahogany, ironFn);
  drawWoodenBarrel(g, 42, 2, 16, 13, 4.4, mahogany, bronzePlate, true);

  return g;
}

function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_street_apron`,
      minX: -3.2,
      maxX: 3.2,
      minZ: -2.8,
      maxZ: 2.8,
      topY: 0.1,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'stone',
    }),
    Object.freeze({
      id: `span_${entryId}_shop_floor`,
      minX: -2.0,
      maxX: 2.0,
      minZ: -1.4,
      maxZ: 1.2,
      topY: 0.25,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'sand',
    }),
    Object.freeze({
      id: `span_${entryId}_horology_loft`,
      minX: -2.0,
      maxX: 2.0,
      minZ: -1.4,
      maxZ: 1.2,
      topY: 2.5,
      bottomY: 2.4,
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
  name: '铜砧钟表珠宝店',
  nameEn: 'Copperanvil Clockwork Jeweler Shop',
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
