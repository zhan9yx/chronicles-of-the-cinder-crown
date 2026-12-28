/**
 * @file src/content/packs/buildings_civic/regional_taverns_and_inns/inn_greyharbor_drifting_anchor_pub.js
 * Greyharbor Drifting Anchor Pub (`coastal_saltmarsh_harbor`, `kingdom_greyharbor_south`).
 *
 * Sculpted at VS = 0.05m (7.00m W x 6.20m D x 5.60m H):
 * - Heavy salt-darkened granite quay foundation with three vaulted stone quay arches
 *   (strictly dry cobble recesses beneath, ZERO static water!) & broad front wharf boardwalk
 * - Honest 24-vox wide (1.20m) x 40-vox (2.00m) plank double-doorway opening into a
 *   warmly lit sailor taproom with timber counter & amber glow
 * - Salt-weathered silver-driftwood clapboard & harbor-plaster pub walls framed by
 *   tarred oak pilings, slate-blue louvered shutters & glowing mullioned windows
 * - Steep blue-slate gable roof with bold arched ship-porthole dormer framed in
 *   riveted brass ring (`emissive_rune` cabin light behind `glass`)
 * - Forged-iron crane arm suspending a sculpted brass foul-anchor signboard
 * - Glowing brass sea-lanterns on wharf posts & doorway flanks, plus heavy oak
 *   dockside mooring bollards wrapped in coiled hemp rope (`thatch` + `endgrain` caps)
 * - Full rear elevation with attic hoist-beam pulley, draped canvas awning, rum casks
 *   & dressed harbor granite chimney rising cleanly to exact 5.60m
 *
 * Strict hygiene: zero Three imports, canonical semantic materials only, zero static fluids,
 * zero fallback matte, zero spaced middots, zero Unicode emoji.
 */

import {
  VoxelCraftGrid,
  lerpColorHex,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import { dressedBlockColor, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  VOXEL_SIZE_METERS,
  clamp01,
  drawBarrel,
  drawBeam6,
  drawHorizontalBarrelX,
  drawLantern,
  drawLine6,
  drawWindowXY,
  drawWindowZY,
  finishTavernHandle,
  hash2,
  pinFootprintBounds,
} from './tavern_helpers.js';

export const entryId = 'inn_greyharbor_drifting_anchor_pub';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'coastal_saltmarsh_harbor';
export const ATLAS_BELT_ID = 'eastmere_lowlands';
export const POLITY_ID = 'kingdom_greyharbor_south';
export const forbidStaticWater = true;

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'plaster',
  'timber',
  'endgrain',
  'tile',
  'iron',
  'brass',
  'fabric',
  'thatch',
  'glass',
  'emissive_rune',
]);

function buildGrid() {
  // Exact occupied target: X = 4..143 (140 vox = 7.00m), Z = 4..127 (124 vox = 6.20m), Y = 0..111 (112 vox = 5.60m)
  const dimX = 148;
  const dimY = 116;
  const dimZ = 132;
  const xMin = 4;
  const xMax = 143;
  const zMin = 4;
  const zMax = 127;
  const cx = 74;
  const cz = 66;

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  // Maritime palettes
  const quayGraniteXY = (x, y, z) => {
    const base = dressedBlockColor(x, y, z, {
      baseHex: 0x5c646d,
      plane: 'xy',
      courseH: 5,
      blockW: 10,
      mortarHex: 0x333940,
      variation: 0.08,
      seed: 211,
    });
    // Salt & tidal darkening near cobble base
    return y < 7 ? shadeColorHex(base, 0.72 + y * 0.04) : base;
  };
  const quayGraniteZY = (x, y, z) => {
    const base = dressedBlockColor(x, y, z, {
      baseHex: 0x545c65,
      plane: 'zy',
      courseH: 5,
      blockW: 10,
      mortarHex: 0x2f353b,
      variation: 0.08,
      seed: 223,
    });
    return y < 7 ? shadeColorHex(base, 0.72 + y * 0.04) : base;
  };
  const quayCobbleXZ = paint('ashlar', 0x676f76, { plane: 'xz', blockW: 7, blockD: 7, mortar: true, variance: 0.08 });
  const quayTrim = paint('ashlar', 0x7c848c, { plane: 'xy', courseH: 4, blockW: 8, mortar: true, variance: 0.06 });

  const driftwoodXY = (x, y, z) => {
    const plank = Math.floor(x / 3);
    const seam = x % 3 === 0 ? 0.80 : 1.03;
    const base = lerpColorHex(0x636668, 0x87837c, hash2(plank, Math.floor(y / 14), 227));
    return shadeColorHex(base, seam);
  };
  const driftwoodZY = (x, y, z) => {
    const plank = Math.floor(z / 3);
    const seam = z % 3 === 0 ? 0.80 : 1.03;
    const base = lerpColorHex(0x5c5f61, 0x7e7a73, hash2(plank, Math.floor(y / 14), 229));
    return shadeColorHex(base, seam);
  };
  const saltPlasterXY = paint('plaster', 0xd7d4ca, { plane: 'xy', variance: 0.05 });
  const saltPlasterZY = paint('plaster', 0xcfcac0, { plane: 'zy', variance: 0.05 });
  const tarredOak = paint('timber', 0x322b26, { plane: 'xy', plankW: 3, plankLen: 20, variance: 0.06 });
  const deckTimber = paint('timber', 0x6a5b4a, { plane: 'xz', plankW: 3, plankLen: 18, grainAxis: 'x', variance: 0.06 });
  const rumOak = paint('timber', 0x684327, { plane: 'xy', plankW: 2, plankLen: 14, variance: 0.07 });
  const endgrainWood = paint('endgrain', 0xb3946a, { variance: 0.07 });
  const shutterBlue = (x, y, z) => shadeColorHex(0x2a4f6c, (y % 3 === 0) ? 0.84 : 1.05);

  const blueSlate = (x, y, z) => {
    const row = Math.floor((y + Math.abs(z - 55)) / 3);
    const col = Math.floor(x / 5);
    const base = lerpColorHex(0x2e4356, 0x4b6882, hash2(col, row, 241));
    return shadeColorHex(base, (row & 1) === 0 ? 0.94 : 1.04);
  };
  const slateRidge = paint('tile', 0x263747, { plane: 'xz', blockW: 6, blockD: 5, variance: 0.06 });
  const ironPaint = paint('metal', 0x2a2f36, { variance: 0.06 });
  const harborBrass = (x, y, z) => {
    const s = 0.5 + 0.5 * Math.sin(x * 0.28 + y * 0.26 + z * 0.24);
    return lerpColorHex(0xb88f38, 0xe8c464, s * 0.72 + 0.2);
  };
  const sailCanvas = (x, y, z) => {
    const stripe = Math.floor(x / 6) % 3;
    return stripe === 0 ? 0x2e5070 : 0xdccfb4;
  };
  const hempRope = (x, y, z) => {
    const twist = ((x + y + z) & 1) === 0 ? 1.05 : 0.86;
    return shadeColorHex(0xb8965c, twist);
  };
  const seaGlass = (x, y, z) => ((x + y + z) & 1) === 0 ? 0xebf4f0 : 0xcde0dc;
  const seaGlow = (x, y, z) => (y % 4 === 0 ? 0xffb347 : 0xffe49e);

  // Structural layout
  const quayTopY = 20;   // 1.05m raised harbor stone quay deck (dry arches underneath!)
  const bX0 = 26;
  const bX1 = 122;
  const bZ0 = 20;
  const bZ1 = 88;
  const plateY = 64;
  const roofCenterZ = 54;
  const ridgeY = 98;

  // ---------------------------------------------------------------------------
  // 1. Dry Cobble Tidal Apron & Vaulted Stone Quay Arches (y = 0..20)
  // ---------------------------------------------------------------------------
  // Grounded cobble quay apron covering footprint cleanly (ZERO static water!)
  for (let z = zMin; z <= zMax; z += 1) {
    for (let x = xMin; x <= xMax; x += 1) {
      const ex = Math.min(x - xMin, xMax - x);
      const ez = Math.min(z - zMin, zMax - z);
      if (ex + ez < 12) continue;
      g.box(x, 0, z, x, 1, z, quayCobbleXZ, 'stone');
    }
  }
  pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, quayCobbleXZ, 'stone');
  g.box(xMin, 0, 42, 16, 2, 74, quayCobbleXZ, 'stone');
  g.box(130, 0, 42, xMax, 2, 74, quayCobbleXZ, 'stone');
  g.box(50, 0, zMin, 98, 2, 16, quayCobbleXZ, 'stone');

  // Solid raised stone quay pier block (X = 20..128, Z = 16..112, y = 2..19)
  for (let y = 2; y <= quayTopY - 1; y += 1) {
    g.box(20, y, 16, 128, y, 112, quayGraniteXY, 'stone');
  }
  // Carve THREE front vaulted stone quay arches (+Z, Z = 90..113) + side arches
  const frontArchXs = [40, 74, 108];
  for (const ax of frontArchXs) {
    const halfA = 11;
    for (let y = 2; y <= 16; y += 1) {
      for (let x = ax - halfA; x <= ax + halfA; x += 1) {
        if (y > 8) {
          const dx = x - ax;
          const dy = y - 8;
          if (dx * dx + dy * dy > halfA * halfA) continue;
        }
        g.clearBox(x, y, 88, x, y, 114);
      }
    }
    // Dressed arch voussoir trim along +Z face
    for (let y = 2; y <= 18; y += 1) {
      for (let x = ax - halfA - 2; x <= ax + halfA + 2; x += 1) {
        if (y > 8) {
          const d = Math.hypot(x - ax, y - 8);
          if (d >= halfA - 0.1 && d <= halfA + 2.1) {
            g.box(x, y, 111, x, y, 113, quayTrim, 'ashlar');
          }
        }
      }
    }
  }
  // Two vaulted side quay arches on +X and -X walls (strictly dry stone interiors)
  for (const az of [40, 70]) {
    const halfA = 9;
    for (let y = 2; y <= 15; y += 1) {
      for (let z = az - halfA; z <= az + halfA; z += 1) {
        if (y > 7) {
          const dz = z - az;
          const dy = y - 7;
          if (dz * dz + dy * dy > halfA * halfA) continue;
        }
        g.clearBox(18, y, z, 36, y, z);
        g.clearBox(112, y, z, 130, y, z);
      }
    }
  }
  // Broad heavy timber wharf deck crowning quay piers (y = 19..21 -> topY = 1.10m!)
  g.box(17, quayTopY - 1, 13, 131, quayTopY, 115, quayTrim, 'ashlar');
  g.box(18, quayTopY + 1, 14, 130, quayTopY + 1, 114, deckTimber, 'timber');
  // Grounded stone & timber wharf stair leading smoothly from street (Z=127, y=0) to deck (Z=113, y=21)
  for (let s = 0; s < 14; s += 1) {
    const sz = 114 + s;
    const sh = Math.max(1, Math.round(quayTopY + 1 - s * 1.45));
    g.box(58, 0, sz, 90, sh, sz, (s % 2 === 0) ? quayGraniteXY : quayTrim, 'ashlar');
    g.box(58, sh, sz, 90, sh, sz, deckTimber, 'timber');
  }
  // Solid stair cheek stone balustrades
  for (const bx of [54, 91]) {
    for (let s = 0; s < 14; s += 1) {
      const sz = 114 + s;
      const sh = Math.max(4, Math.round(quayTopY + 4 - s * 1.35));
      g.box(bx, 0, sz, bx + 3, sh, sz, quayGraniteZY, 'ashlar');
    }
  }
  // Low wharf railing flanking front boardwalk & right side deck
  for (const [rx0, rx1] of [[20, 52], [96, 128]]) {
    g.box(rx0, quayTopY + 10, 112, rx1, quayTopY + 11, 114, tarredOak, 'timber');
    for (let px = rx0; px <= rx1; px += 10) {
      g.box(px - 1, quayTopY + 1, 111, px + 1, quayTopY + 11, 114, tarredOak, 'timber');
    }
  }

  // Four Coiled Dockside Mooring Bollards (oak + endgrain cap + coiled hemp rope!)
  for (const [bx, bz] of [[23, 110], [49, 110], [99, 110], [125, 110]]) {
    g.box(bx - 3, quayTopY + 2, bz - 3, bx + 3, quayTopY + 13, bz + 3, tarredOak, 'timber');
    g.box(bx - 3, quayTopY + 13, bz - 3, bx + 3, quayTopY + 14, bz + 3, endgrainWood, 'endgrain');
    // Thick coiled hemp mooring rope wrapped cleanly around lower bollard waist
    for (let ry = quayTopY + 4; ry <= quayTopY + 9; ry += 1) {
      const rOff = (ry % 2 === 0) ? 4 : 3;
      g.box(bx - rOff, ry, bz - rOff, bx + rOff, ry, bz + rOff, hempRope, 'thatch');
    }
    // Restored rope tail coil sitting flush on wharf deck
    g.ellipsoid(bx + 5, quayTopY + 2, bz - 2, 3.2, 1.3, 3.2, hempRope, 'thatch');
  }
  // Glowing Brass Sea-Lanterns perched on front wharf corner posts!
  for (const lx of [23, 125]) {
    g.box(lx - 1, quayTopY + 14, 109, lx + 1, quayTopY + 28, 111, tarredOak, 'timber');
    g.box(lx - 2, quayTopY + 27, 108, lx + 2, quayTopY + 28, 112, ironPaint, 'iron');
    drawLantern(g, lx, quayTopY + 29, 110, harborBrass, 'brass', seaGlow, seaGlass, 2, 6);
  }

  // ---------------------------------------------------------------------------
  // 2. Salt-Weathered Pub Walls, Tarred Pilings & Open Lit Sailor Hall (y = 22..64)
  // ---------------------------------------------------------------------------
  const floorY = quayTopY + 1; // 21 (top surface = 1.10m)
  for (let y = floorY + 1; y <= plateY; y += 1) {
    for (let x = bX0; x <= bX1; x += 1) {
      g.box(x, y, bZ0, x, y, bZ0 + 3, driftwoodXY, 'timber');
      g.box(x, y, bZ1 - 3, x, y, bZ1, driftwoodXY, 'timber');
    }
    for (let z = bZ0; z <= bZ1; z += 1) {
      g.box(bX0, y, z, bX0 + 3, y, z, driftwoodZY, 'timber');
      g.box(bX1 - 3, y, z, bX1, y, z, driftwoodZY, 'timber');
    }
  }
  // Corner tarred oak structural pilings + horizontal iron strap bands
  for (const [px, pz] of [[bX0, bZ0], [bX1, bZ0], [bX0, bZ1], [bX1, bZ1]]) {
    g.box(px - 2, floorY + 1, pz - 2, px + 2, plateY + 1, pz + 2, tarredOak, 'timber');
    for (const iy of [26, 44, 60]) {
      g.box(px - 3, iy, pz - 3, px + 3, iy + 1, pz + 3, ironPaint, 'iron');
    }
  }
  // Mid-height band timber girt & ceiling floor plate
  g.box(bX0 - 1, 61, bZ0 - 1, bX1 + 1, plateY + 1, bZ1 + 1, tarredOak, 'timber');
  // Clear interior floor & ceiling so pub room looks deep and welcoming
  g.clearBox(bX0 + 4, floorY + 1, bZ0 + 4, bX1 - 4, 60, bZ1 - 4);
  g.box(bX0 + 4, floorY, bZ0 + 4, bX1 - 4, floorY, bZ1 - 4, deckTimber, 'timber');
  // Sailor tavern wooden bar counter + grounded warm lantern backdrop inside doorway
  g.box(56, floorY + 1, 52, 92, floorY + 13, 59, rumOak, 'timber');
  g.box(54, floorY + 14, 50, 94, floorY + 15, 61, deckTimber, 'timber');
  g.box(58, floorY + 1, 47, 90, 54, 49, tarredOak, 'timber');
  g.box(60, floorY + 16, 48, 88, 52, 50, seaGlow, 'emissive_rune');

  // Honest 24-vox wide (1.20m) x 40-vox (2.00m) recessed pub double-doorway (+Z)
  const dHalf = 12; // 62..85 = 24 clear voxels
  const dTop = floorY + 40; // y = 61 (open y = 22..60)
  g.clearBox(cx - dHalf, floorY + 1, bZ1 - 6, cx + dHalf - 1, dTop - 1, bZ1 + 2);
  // Heavy ship-timber door surround jambs + arched lintel hood
  g.box(cx - dHalf - 3, floorY + 1, bZ1 - 1, cx - dHalf - 1, dTop + 1, bZ1 + 2, tarredOak, 'timber');
  g.box(cx + dHalf, floorY + 1, bZ1 - 1, cx + dHalf + 2, dTop + 1, bZ1 + 2, tarredOak, 'timber');
  g.box(cx - dHalf - 4, dTop, bZ1 - 2, cx + dHalf + 3, dTop + 2, bZ1 + 4, tarredOak, 'timber');
  // Half-open plank door leaves tucked inside jambs with iron straps
  for (const [dx0, dx1] of [[cx - dHalf, cx - dHalf + 1], [cx + dHalf - 2, cx + dHalf - 1]]) {
    g.box(dx0, floorY + 1, bZ1 - 11, dx1, dTop - 2, bZ1 - 2, rumOak, 'timber');
    g.box(dx0, floorY + 10, bZ1 - 11, dx1, floorY + 12, bZ1 - 2, ironPaint, 'iron');
    g.box(dx0, floorY + 26, bZ1 - 11, dx1, floorY + 28, bZ1 - 2, ironPaint, 'iron');
  }
  // Flanking brass doorway sea-lanterns on iron scroll brackets
  for (const lx of [57, 91]) {
    g.box(lx - 1, 51, bZ1 + 1, lx + 1, 53, bZ1 + 6, ironPaint, 'iron');
    drawLine6(g, lx, 52, bZ1 + 5, lx, 47, bZ1 + 5, ironPaint, 'iron', 0.65);
    drawLantern(g, lx, 39, bZ1 + 5, harborBrass, 'brass', seaGlow, seaGlass, 2, 6);
  }

  // Honest 20-vox rear service doorway (-Z)
  g.clearBox(cx - 10, floorY + 1, bZ0 - 2, cx + 9, floorY + 36, bZ0 + 5);
  g.box(cx - 12, floorY + 1, bZ0 - 2, cx - 11, floorY + 37, bZ0 + 1, tarredOak, 'timber');
  g.box(cx + 10, floorY + 1, bZ0 - 2, cx + 11, floorY + 37, bZ0 + 1, tarredOak, 'timber');
  g.box(cx - 13, floorY + 37, bZ0 - 2, cx + 12, floorY + 39, bZ0 + 2, tarredOak, 'timber');
  g.box(cx - 10, floorY + 1, bZ0 + 4, cx + 9, floorY + 36, bZ0 + 5, rumOak, 'timber');
  // Draped rear canvas sail awning
  for (let z = bZ0 - 11; z <= bZ0 - 1; z += 1) {
    const t = (bZ0 - 1 - z) / 10;
    const ay = Math.round(60 - t * 6);
    g.box(cx - 18, ay, z, cx + 18, ay + 1, z, sailCanvas, 'fabric');
  }
  drawBeam6(g, cx - 16, floorY + 1, bZ0 - 10, cx - 16, 54, bZ0 - 10, tarredOak, 'timber', 1, 0, 1);
  drawBeam6(g, cx + 16, floorY + 1, bZ0 - 10, cx + 16, 54, bZ0 - 10, tarredOak, 'timber', 1, 0, 1);

  // Glowing harbor windows on all sides
  for (const wx of [44, 104]) {
    drawWindowXY(g, wx, 33, bZ1, 1, 7, 16, {
      frameFn: tarredOak,
      sillFn: quayTrim,
      glowFn: seaGlow,
      glassCol: seaGlass,
      shutterFn: shutterBlue,
    });
    drawWindowXY(g, wx, 33, bZ0, -1, 7, 16, {
      frameFn: tarredOak,
      sillFn: quayTrim,
      glowFn: seaGlow,
      glassCol: seaGlass,
      shutterFn: shutterBlue,
    });
  }
  drawWindowZY(g, bX1, 1, 33, 54, 7, 16, {
    frameFn: tarredOak,
    sillFn: quayTrim,
    glowFn: seaGlow,
    glassCol: seaGlass,
    shutterFn: shutterBlue,
    arched: true,
  });
  drawWindowZY(g, bX0, -1, 33, 36, 6, 15, {
    frameFn: tarredOak,
    sillFn: quayTrim,
    glowFn: seaGlow,
    glassCol: seaGlass,
    shutterFn: shutterBlue,
  });

  // Wharfside rum casks & crates
  drawBarrel(g, 36, floorY + 1, 98, 15, 5.2, rumOak, ironPaint, endgrainWood);
  drawHorizontalBarrelX(g, 112, floorY + 1, 99, 14, 4.6, rumOak, ironPaint, endgrainWood);
  g.box(106, floorY + 1, 17, 118, floorY + 10, 20, rumOak, 'timber');
  drawBarrel(g, 42, floorY + 1, 16, 14, 4.8, rumOak, ironPaint, endgrainWood);

  // ---------------------------------------------------------------------------
  // 3. Steep Blue-Slate Gable Roof & Arched Ship-Porthole Dormer (y = 63..102)
  // ---------------------------------------------------------------------------
  const roofX0 = 18;
  const roofX1 = 130;
  const roofZ0 = 14;
  const roofZ1 = 96;
  const halfSpan = (roofZ1 - roofZ0) * 0.5;

  // Salt-plaster triangular gable ends with dark timber king posts & iron tie stars
  for (let y = plateY; y <= ridgeY - 1; y += 1) {
    const t = clamp01((y - plateY) / (ridgeY - plateY));
    const hz = Math.round((halfSpan - 7) * (1 - t));
    if (hz < 1) continue;
    g.box(bX0, y, roofCenterZ - hz, bX0 + 3, y, roofCenterZ + hz, saltPlasterZY, 'plaster');
    g.box(bX1 - 3, y, roofCenterZ - hz, bX1, y, roofCenterZ + hz, saltPlasterZY, 'plaster');
  }
  drawWindowZY(g, bX1, 1, 70, roofCenterZ, 5, 11, {
    frameFn: tarredOak,
    sillFn: tarredOak,
    sillMat: 'timber',
    glowFn: seaGlow,
    glassCol: seaGlass,
    arched: true,
  });

  // Sloped blue-slate shingle roof shells
  for (let z = roofZ0; z <= roofZ1; z += 1) {
    const dist = Math.abs(z - roofCenterZ);
    const ry = Math.round(ridgeY - (dist / halfSpan) * (ridgeY - (plateY - 2)));
    for (let x = roofX0; x <= roofX1; x += 1) {
      g.box(x, ry - 2, z, x, ry - 1, z, tarredOak, 'timber');
      g.box(x, ry, z, x, ry + 1, z, blueSlate, 'tile');
    }
  }
  // Exposed rafter tails & slate ridge crest + brass weathervane post
  for (let x = roofX0 + 2; x <= roofX1 - 2; x += 8) {
    g.box(x, plateY - 4, roofZ0, x + 1, plateY - 2, roofZ0 + 5, tarredOak, 'timber');
    g.box(x, plateY - 4, roofZ1 - 5, x + 1, plateY - 2, roofZ1, tarredOak, 'timber');
  }
  g.box(roofX0 - 1, ridgeY + 1, roofCenterZ - 2, roofX1 + 1, ridgeY + 3, roofCenterZ + 2, slateRidge, 'tile');
  for (const gx of [roofX0, roofX1]) {
    drawBeam6(g, gx, plateY - 2, roofZ0, gx, ridgeY + 1, roofCenterZ, tarredOak, 'timber', 1, 2, 1);
    drawBeam6(g, gx, plateY - 2, roofZ1, gx, ridgeY + 1, roofCenterZ, tarredOak, 'timber', 1, 2, 1);
  }
  g.box(roofX1 - 2, ridgeY + 3, roofCenterZ - 1, roofX1, ridgeY + 9, roofCenterZ + 1, harborBrass, 'brass');
  g.ellipsoid(roofX1 - 1, ridgeY + 9, roofCenterZ, 2.0, 2.0, 2.0, harborBrass, 'brass');

  // Bold Arched Ship-Porthole Dormer projecting front-center (+Z, cx = 74)
  const dmZ0 = 64;
  const dmZ1 = 93;
  const portCY = 77;
  const portR = 8.5;
  // Dormer side cheeks & base anchored solidly into main slate slope
  g.box(cx - 12, 62, dmZ0, cx + 12, 78, dmZ1, saltPlasterXY, 'plaster');
  // Curved arched blue-slate barrel roof crowning the dormer
  for (let x = cx - 14; x <= cx + 14; x += 1) {
    const adx = Math.abs(x - cx);
    const dy = Math.round(92 - Math.sqrt(Math.max(0, 1 - Math.pow(adx / 14.5, 2))) * -0);
    const archY = Math.round(77 + Math.sqrt(Math.max(0, 1 - Math.pow(adx / 14.5, 2))) * 14);
    g.box(x, archY - 2, dmZ0 - 2, x, archY + 1, dmZ1 + 3, blueSlate, 'tile');
    if (adx <= 12) {
      g.box(x, 76, dmZ1 - 2, x, archY - 2, dmZ1, saltPlasterXY, 'plaster');
    }
    void dy;
  }
  // Clear circular porthole recess + glowing amber cabin light + brass riveted ring!
  for (let y = portCY - 10; y <= portCY + 10; y += 1) {
    for (let x = cx - 10; x <= cx + 10; x += 1) {
      const d = Math.hypot(x - cx, y - portCY);
      if (d <= portR - 2.0) {
        g.set(x, y, dmZ1 - 2, seaGlow(x, y, dmZ1 - 2), 'emissive_rune');
        g.set(x, y, dmZ1 - 3, seaGlow(x, y, dmZ1 - 3), 'emissive_rune');
        g.set(x, y, dmZ1 - 1, seaGlass(x, y, dmZ1 - 1), 'glass');
        // Ship porthole brass cross-mullion bars
        if (Math.abs(x - cx) <= 0.6 || Math.abs(y - portCY) <= 0.6) {
          g.set(x, y, dmZ1, harborBrass(x, y, dmZ1), 'brass');
        }
      } else if (d <= portR + 1.0) {
        g.box(x, y, dmZ1 - 1, x, y, dmZ1 + 2, harborBrass, 'brass');
      }
    }
  }
  // Brass rivet studs around outer porthole flange
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2;
    const rx = Math.round(cx + Math.cos(a) * (portR - 0.1));
    const ry = Math.round(portCY + Math.sin(a) * (portR - 0.1));
    g.box(rx, ry, dmZ1 + 2, rx + 1, ry + 1, dmZ1 + 3, ironPaint, 'iron');
  }

  // Rear gable attic hoist beam, diagonal timber brace & hemp rope pulley
  g.box(cx - 2, 78, bZ0 - 12, cx + 2, 82, bZ0 + 2, tarredOak, 'timber');
  drawLine6(g, cx, 66, bZ0, cx, 78, bZ0 - 9, tarredOak, 'timber', 1.0);
  g.box(cx - 1, 74, bZ0 - 10, cx + 1, 78, bZ0 - 8, ironPaint, 'iron');
  drawBeam6(g, cx - 1, 60, bZ0 - 10, cx - 1, 74, bZ0 - 10, hempRope, 'thatch', 1, 0, 1);
  // Grounded rear hoist crate sitting directly beneath rope end at wharf level (y = 22..59)
  g.box(cx - 6, floorY + 1, bZ0 - 13, cx + 6, floorY + 12, bZ0 - 5, rumOak, 'timber');
  drawLine6(g, cx, 60, bZ0 - 10, cx, floorY + 12, bZ0 - 9, hempRope, 'thatch', 0.85);

  // ---------------------------------------------------------------------------
  // 4. Dressed Harbor Granite Chimney Rising to Exact 5.60m (y = 111)
  // ---------------------------------------------------------------------------
  for (let y = 1; y <= 107; y += 1) {
    const taper = y > 62 ? 2 : y > 30 ? 1 : 0;
    g.box(14 + taper, y, 42 + taper, 27, y, 66 - taper, quayGraniteZY, 'ashlar');
  }
  g.box(15, 104, 43, 27, 106, 65, quayTrim, 'ashlar');
  // Twin stone cap piers & iron spark hood reaching exact y = 111 (5.60m!)
  for (const [px0, px1] of [[16, 18], [24, 26]]) {
    for (const [pz0, pz1] of [[45, 47], [61, 63]]) {
      g.box(px0, 107, pz0, px1, 109, pz1, quayTrim, 'ashlar');
    }
  }
  g.box(15, 110, 44, 27, 111, 64, ironPaint, 'iron');

  // ---------------------------------------------------------------------------
  // 5. Hanging Brass Foul-Anchor Signboard (+X/+Z corner, x = 123..143)
  // ---------------------------------------------------------------------------
  g.box(bX1, 56, bZ1 - 2, bX1 + 2, 63, bZ1 + 2, ironPaint, 'iron');
  drawBeam6(g, bX1 + 1, 60, bZ1 - 1, xMax - 1, 60, bZ1 - 1, ironPaint, 'iron', 1, 1, 1);
  drawLine6(g, bX1 + 1, 52, bZ1, 134, 60, bZ1, ironPaint, 'iron', 0.9);
  g.ellipsoid(xMax - 1, 61, bZ1, 1.5, 1.5, 1.5, harborBrass, 'brass');
  // Twin sturdy iron suspension chains
  g.box(128, 46, bZ1 - 1, 129, 60, bZ1, ironPaint, 'iron');
  g.box(139, 46, bZ1 - 1, 140, 60, bZ1, ironPaint, 'iron');
  // Deep slate-blue framed pub signboard plaque
  g.box(126, 29, bZ1 - 2, 142, 46, bZ1 + 1, 0x203242, 'tile');
  g.box(126, 29, bZ1 - 2, 142, 30, bZ1 + 1, harborBrass, 'brass');
  g.box(126, 45, bZ1 - 2, 142, 46, bZ1 + 1, harborBrass, 'brass');
  g.box(126, 29, bZ1 - 2, 127, 46, bZ1 + 1, harborBrass, 'brass');
  g.box(141, 29, bZ1 - 2, 142, 46, bZ1 + 1, harborBrass, 'brass');
  // Sculpted brass anchor emblem raised cleanly on BOTH faces!
  for (const fz of [bZ1 - 3, bZ1 + 2]) {
    // Top anchor ring
    g.box(133, 42, fz, 135, 44, fz, harborBrass, 'brass');
    g.clear(134, 43, fz);
    // Horizontal stock bar
    g.box(130, 40, fz, 138, 41, fz, harborBrass, 'brass');
    // Vertical shank
    g.box(133, 32, fz, 135, 42, fz, harborBrass, 'brass');
    // Curved anchor crown & upward barbed fluke tips
    g.box(130, 32, fz, 138, 33, fz, harborBrass, 'brass');
    g.box(129, 33, fz, 131, 36, fz, harborBrass, 'brass');
    g.box(137, 33, fz, 139, 36, fz, harborBrass, 'brass');
  }

  return g;
}

export function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_quay_apron`,
      minX: -1.1,
      maxX: 1.1,
      minZ: 2.35,
      maxZ: 3.1,
      topY: 0.1,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'stone',
    }),
    Object.freeze({
      id: `span_${entryId}_boardwalk_deck`,
      minX: -2.8,
      maxX: 2.8,
      minZ: 1.1,
      maxZ: 2.35,
      topY: 1.1,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'timber',
    }),
    Object.freeze({
      id: `span_${entryId}_pub_floor`,
      minX: -2.2,
      maxX: 2.2,
      minZ: -2.1,
      maxZ: 1.1,
      topY: 1.1,
      bottomY: 1.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'timber',
    }),
    Object.freeze({
      id: `span_${entryId}_rear_wharf`,
      minX: -2.6,
      maxX: 2.6,
      minZ: -2.6,
      maxZ: -2.1,
      topY: 1.1,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'timber',
    }),
  ]);
}

export const SURFACE_SPANS = buildSurfaceSpans();

export function buildVisual(ctx = {}) {
  const g = buildGrid();
  return finishTavernHandle(entryId, g, ctx, {
    biomeId: BIOME_ID,
    atlasBeltId: ATLAS_BELT_ID,
    polityId: POLITY_ID,
    surfaceSpans: SURFACE_SPANS,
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
  name: '灰港漂锚水手酒馆',
  nameEn: 'Greyharbor Drifting Anchor Pub',
  biomeId: BIOME_ID,
  atlasBeltId: ATLAS_BELT_ID,
  polityId: POLITY_ID,
  voxelSizeMeters: VOXEL_SIZE_METERS,
  materialKeys: MATERIAL_KEYS,
  forbidStaticWater,
  surfaceSpans: SURFACE_SPANS,
  buildVisual,
  build,
});

export default entry;
