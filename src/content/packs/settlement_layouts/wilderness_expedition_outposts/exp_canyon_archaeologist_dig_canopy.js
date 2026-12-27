/**
 * @file src/content/packs/settlement_layouts/wilderness_expedition_outposts/exp_canyon_archaeologist_dig_canopy.js
 * Canyon Archaeologist Dig Canopy (`amber_canyon_badlands`, `sunspire_sultanate`).
 *
 * Sculpted at VS = 0.05m (7.00m W x 5.60m H x 4.80m D -> 140 x 112 x 96 vox):
 * - Stratified terracotta badlands canyon terraces flanking a dry stepped excavation trench (ZERO static water)
 * - Honest 1.60m W x 2.80m H unobstructed dry dig walkway under a sun-shaded striped desert canvas pavilion
 * - Half-unearthed carved sandstone sun-disc frieze slab, fluted column drum & painted relic tablet
 * - Timber trench shoring planks, survey grid stakes & taught twine markers
 * - West terrace A-frame wooden soil-sifting screen over pale sieved sand mound
 * - East terrace scholar field desk with unrolled parchment site map, scrolls, astrolabe & turquoise amphora
 * - Desert tamarisk scrub, terracotta rim tiles & hanging brass work-lamps (`emissive_rune`)
 *
 * Strict hygiene: zero Three imports, canonical semantic materials only,
 * zero static fluids, zero spaced middots, zero Unicode emoji.
 */

import { VoxelCraftGrid, lerpColorHex, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  VOXEL_SIZE_METERS,
  drawBeam6,
  drawCrate,
  drawGlazedJar,
  drawHangingLantern,
  drawRoundPost,
  finishExpeditionHandle,
  hash2,
  hash3,
  pinFootprintBounds,
} from './expedition_helpers.js';

export const entryId = 'exp_canyon_archaeologist_dig_canopy';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'amber_canyon_badlands';
export const ATLAS_BELT_ID = 'red_mesa';
export const POLITY_ID = 'sunspire_sultanate';
export const DOOR_CLEAR_WIDTH_M = 1.6; // 32 vox clear dry dig trench walkway
export const forbidStaticWater = true;

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'sand',
  'plaster',
  'timber',
  'tile',
  'brass',
  'iron',
  'fabric',
  'glaze',
  'foliage',
  'emissive_rune',
]);

// Open stepped dry trench walkway runs straight along Z across x in [56..87] (cx = 74 -> -18..+13 = 32 vox = 1.60m)
export const DOOR_PROBE = Object.freeze({
  floorYVox: 2,
  xMinOff: -18,
  xMaxOff: 13,
  minClearHeightVox: 56, // y = 3..58 (2.80m clear headroom under scalloped canvas pavilion!)
  zMinOff: -22, // z = 30..96
  zMaxOff: 44,
});

export const SURFACE_SPANS = Object.freeze([
  Object.freeze({
    id: 'span_canyon_dig_trench',
    kind: 'hallway',
    walkable: true,
    bounds: Object.freeze({ min: { x: -0.9, y: 0.1, z: -1.1 }, max: { x: 0.7, y: 0.1, z: 2.2 } }),
    topY: 0.1,
  }),
  Object.freeze({
    id: 'span_canyon_west_terrace',
    kind: 'platform',
    walkable: true,
    bounds: Object.freeze({ min: { x: -3.2, y: 0.6, z: -1.8 }, max: { x: -1.65, y: 0.6, z: 1.8 } }),
    topY: 0.6,
  }),
  Object.freeze({
    id: 'span_canyon_east_terrace',
    kind: 'platform',
    walkable: true,
    bounds: Object.freeze({ min: { x: 1.1, y: 0.6, z: -1.8 }, max: { x: 3.2, y: 0.6, z: 1.8 } }),
    topY: 0.6,
  }),
]);

function buildGrid() {
  const dimX = 148;
  const dimY = 120;
  const dimZ = 104;
  const cx = 74;
  const cz = 52;

  // Even min / odd max bounds -> 0.00% drift across LOD0 & LOD1:
  // x: [4..143] = 140 vox = 7.00m, y: [0..111] = 112 vox = 5.60m, z: [4..99] = 96 vox = 4.80m
  const xMin = 4;
  const xMax = 143;
  const zMin = 4;
  const zMax = 99;

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  // Procedural material painters (strictly canonical paint() presets)
  const strataRock = (x, y, z) => {
    const layer = Math.floor(y / 3) % 4;
    const base = layer === 0 ? 0x8f4c2f : layer === 1 ? 0xb46d3e : layer === 2 ? 0x9c5733 : 0xc68854;
    return shadeColorHex(base, 0.90 + hash3(x >> 1, y, z >> 1, 307) * 0.18);
  };
  const relicAshlar = paint('ashlar', 0xc9a870, { plane: 'xy', courseH: 4, blockW: 8, variance: 0.08 });
  const sandDrift = (x, y, z) => {
    const ripple = Math.sin(z * 0.42 + x * 0.08) * 0.5 + 0.5;
    return lerpColorHex(0xc49c62, 0xdfb97f, ripple * 0.45 + hash2(x >> 1, z >> 1, 311) * 0.55);
  };
  const sievedSand = (x, y, z) => lerpColorHex(0xd4b278, 0xe4c792, hash3(x, y, z, 313));
  const cedarTimber = paint('timber', 0x6b472a, { plane: 'xy', plankW: 4, plankLen: 18, variance: 0.08 });
  const cedarDeckXZ = paint('timber', 0x7a5434, { plane: 'xz', plankW: 3, plankLen: 18, variance: 0.08 });
  const terracottaTile = paint('tile', 0xae4d2f, { plane: 'xz', courseH: 4, blockW: 6, variance: 0.09 });
  const plasterCream = paint('plaster', 0xdac8a4, { plane: 'xy', variance: 0.07 });
  const saffronCanvas = paint('silk', 0xc99238, { variance: 0.07 });
  const rustCanvas = paint('silk', 0xa2432a, { variance: 0.075 });
  const alabasterCanvas = paint('silk', 0xdfd1b2, { variance: 0.06 });
  const turquoiseGlaze = paint('glaze', 0x2f8e92, { variance: 0.08 });
  const ochreGlaze = paint('glaze', 0xc68e3e, { variance: 0.08 });
  const desertSage = (x, y, z) => lerpColorHex(0x4b6b3a, 0x788e4e, hash3(x >> 1, y >> 1, z >> 1, 317));
  const ironCol = paint('metal', 0x2f3338, { variance: 0.075 });
  const brassCol = paint('metal', 0xcfa03e, { variance: 0.065 });
  const lampGlow = (x, y, z) => {
    const p = Math.sin(x * 0.55 + y * 0.45 + z * 0.5) * 0.5 + 0.5;
    return p > 0.62 ? 0xffeb94 : p > 0.25 ? 0xffb336 : 0xe07420;
  };
  const ropeCol = (x, y, z) => lerpColorHex(0x9b8052, 0xc3a670, hash3(x, y, z, 331));

  // ---------------------------------------------------------------------------
  // 1. Stratified Canyon Terraces & Dry Stepped Excavation Trench (y = 0..12)
  // ---------------------------------------------------------------------------
  const trenchX0 = 42;
  const trenchX1 = 95;
  for (let z = zMin; z <= zMax; z += 1) {
    for (let x = xMin; x <= xMax; x += 1) {
      const edgeX = Math.min(x - xMin, xMax - x);
      const edgeZ = Math.min(z - zMin, zMax - z);
      if (edgeX < 6 && edgeZ < 6 && (6 - edgeX) + (6 - edgeZ) > 7) continue;

      const inTrench = x >= trenchX0 && x <= trenchX1 && z >= 22;
      if (inTrench) {
        g.set(x, 0, z, strataRock(x, 0, z), 'stone');
        g.set(x, 1, z, strataRock(x, 1, z), 'stone');
        const patch = hash2(x >> 1, z >> 1, 337);
        if (patch > 0.14) {
          g.set(x, 2, z, sandDrift(x, 2, z), 'sand');
        } else {
          g.set(x, 2, z, relicAshlar(x, 2, z), 'ashlar');
        }
      } else {
        // Raised surrounding badlands terrace (y = 12) with stepped natural erosion near outer edges
        const isRearWall = z < 22;
        const rimDrop = edgeX < 4 ? Math.max(2, 12 - (4 - edgeX) * 2) : (edgeZ < 4 && !isRearWall ? Math.max(2, 12 - (4 - edgeZ) * 2) : 12);
        const terrY = z > 90 && x > 32 && x < 104 ? 6 : rimDrop;
        for (let y = 0; y <= terrY; y += 1) {
          if (y === terrY) {
            const tileWalk = (x >= 98 && x <= 134 && z >= 26 && z <= 78);
            g.set(x, y, z, tileWalk ? terracottaTile(x, y, z) : sandDrift(x, y, z), tileWalk ? 'tile' : 'sand');
          } else {
            g.set(x, y, z, strataRock(x, y, z), 'stone');
          }
        }
      }
    }
  }
  pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, strataRock, 'stone');

  // Timber trench shoring planks & vertical brace posts retaining west & east walls
  for (let z = 24; z <= 88; z += 1) {
    g.box(trenchX0, 3, z, trenchX0 + 1, 11, z, cedarTimber, 'timber');
    g.box(trenchX1 - 1, 3, z, trenchX1, 11, z, cedarTimber, 'timber');
  }
  for (let z = 26; z <= 86; z += 12) {
    g.box(trenchX0 + 1, 2, z, trenchX0 + 3, 13, z + 2, cedarTimber, 'timber');
    g.box(trenchX1 - 3, 2, z, trenchX1 - 1, 13, z + 2, cedarTimber, 'timber');
  }
  // Stepped excavation access stairs along west wall edge stepping down from rear terrace into trench
  for (let step = 0; step < 5; step += 1) {
    const sy = 10 - step * 2;
    const sz = 22 + step * 3;
    g.box(46, 2, sz, 54, sy, sz + 2, relicAshlar, 'ashlar');
  }
  // Subtle terracotta curb edging around east scholar deck
  g.box(96, 13, 26, 98, 13, 78, terracottaTile, 'tile');
  g.box(96, 13, 26, 134, 13, 28, terracottaTile, 'tile');
  // Stepped sandstone excavation curb pavers & dry rubble edging along trench shoulders (strictly outside x: [56..87]!)
  for (let z = 30; z <= 92; z += 6) {
    g.box(44, 3, z, 52, 4, z + 3, relicAshlar, 'ashlar');
    g.box(88, 3, z, 92, 4, z + 3, relicAshlar, 'ashlar');
  }
  // Low timber sawhorse excavation marker grounded on front-west trench shoulder (strictly outside x: [56..87]!)
  g.box(44, 3, 84, 46, 13, 86, cedarTimber, 'timber');
  g.box(51, 3, 84, 53, 13, 86, cedarTimber, 'timber');
  g.box(43, 11, 83, 54, 13, 87, rustCanvas, 'fabric');
  g.box(46, 11, 83, 47, 13, 87, alabasterCanvas, 'fabric');
  g.box(50, 11, 83, 51, 13, 87, alabasterCanvas, 'fabric');
  // Rear-west supply crate & clay shard basket on elevated terrace
  drawCrate(g, 10, 13, 22, 22, 22, 34, cedarTimber, plasterCream, ironCol, { trimMat: 'plaster' });
  g.box(10, 13, 36, 20, 19, 44, cedarTimber, 'timber');
  drawGlazedJar(g, 15, 20, 40, 8, 2.4, turquoiseGlaze);
  // Shovel leaning against west sifting screen
  drawBeam6(g, 35, 13, 62, 32, 32, 56, cedarTimber, 'timber', 1, 0, 0);
  g.box(34, 13, 61, 36, 17, 63, ironCol, 'iron');

  // ---------------------------------------------------------------------------
  // 2. Half-Unearthed Carved Sandstone Relic Fragments (Dry Dig Trench!)
  // ---------------------------------------------------------------------------
  // Hero tilted sun-disc frieze slab emerging from drifted sand against the rear trench wall (z = 12..28)
  for (let dx = -16; dx <= 16; dx += 1) {
    for (let dy = 0; dy <= 24; dy += 1) {
      // Broken diagonal top silhouette
      if (dy > 18 + Math.round(Math.sin(dx * 0.25) * 4) - Math.max(0, dx - 6)) continue;
      const dist = Math.hypot(dx, dy - 12);
      const px = 71 + dx;
      const py = 2 + dy;
      const pz = 22 + Math.round(dy * 0.12); // slight natural excavation tilt
      if (dist >= 7 && dist <= 9.5) {
        // Sunken brass sun-ring segment framing carved disc
        g.box(px, py, pz - 3, px, py, pz, brassCol, 'brass');
      } else if (dist < 7 && dist > 3.5 && ((dx + dy) & 3) === 0) {
        // Faded turquoise glazed mosaic rays
        g.box(px, py, pz - 3, px, py, pz, turquoiseGlaze, 'glaze');
      } else if (dist <= 3.5) {
        g.box(px, py, pz - 3, px, py, pz, plasterCream, 'plaster');
      } else {
        g.box(px, py, pz - 3, px, py, pz, relicAshlar, 'ashlar');
      }
    }
  }
  // Sand drift heaped against the unearthed relic base
  g.ellipsoid(66, 3, 25, 11, 4, 4, sandDrift, 'sand');
  g.ellipsoid(82, 3, 24, 8, 3, 4, sandDrift, 'sand');

  // Half-buried fluted sandstone column drum tucked cleanly along WEST trench floor (x = 43..53, clear of x: 56..87!)
  for (let dy = 0; dy <= 11; dy += 1) {
    for (let dz = -5; dz <= 5; dz += 1) {
      for (let dx = -4; dx <= 4; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d > 4.4) continue;
        const flute = d > 3.7 && ((Math.round(Math.atan2(dz, dx) * 4) & 1) === 0);
        if (flute) continue;
        const py = 3 + dy;
        const px = 48 + dx;
        const pz = 54 + dz;
        g.set(px, py, pz, relicAshlar(px, py, pz), 'ashlar');
      }
    }
  }
  // Small carved sandstone relic tablet leaning on trench east footing (x = 89..91, strictly outside x <= 87!)
  g.box(88, 3, 44, 91, 14, 56, relicAshlar, 'ashlar');
  g.box(88, 6, 47, 88, 11, 53, turquoiseGlaze, 'glaze');
  // Survey grid stakes flanking the column drum (connected by taught twine!)
  g.box(46, 3, 44, 47, 13, 45, cedarTimber, 'timber');
  g.box(46, 3, 64, 47, 13, 65, cedarTimber, 'timber');
  drawBeam6(g, 46, 11, 45, 46, 11, 64, ropeCol, 'fabric', 0, 1, 0);

  // ---------------------------------------------------------------------------
  // 3. Sun-Shaded Striped Desert Canvas Excavation Pavilion
  // ---------------------------------------------------------------------------
  // Corner cedar masts seated squarely onto terraces (y = 11 -> 74)
  const mastCorners = [
    [28, 22], [114, 22], [28, 82], [114, 82],
  ];
  for (const [mx, mz] of mastCorners) {
    drawRoundPost(g, mx, mz, 10, 74, 2.3, cedarTimber, cedarDeckXZ);
    // Stone anchor plinth collar around mast foot
    g.box(mx - 4, 12, mz - 4, mx + 4, 15, mz + 4, relicAshlar, 'ashlar');
    // Brass cap ferrule at mast top
    g.box(mx - 3, 72, mz - 3, mx + 3, 74, mz + 3, brassCol, 'brass');
  }
  // Taller center ridge masts at x = 71 (seated cleanly onto rear terrace z = 18 & tall front arch beam z = 82)
  drawRoundPost(g, 71, 18, 10, 94, 2.5, cedarTimber, cedarDeckXZ);
  // Front high ridge cross-beam spanning x = 28..114 at y = 73..76 with king post rising to y = 94!
  g.box(28, 72, 80, 114, 75, 84, cedarTimber, 'timber');
  g.box(28, 72, 20, 114, 75, 24, cedarTimber, 'timber');
  g.box(69, 75, 80, 73, 94, 84, cedarTimber, 'timber');
  // Diagonal knee braces framing high open arch portals (strictly above y = 58 headroom!)
  drawBeam6(g, 30, 62, 82, 42, 72, 82, cedarTimber, 'timber', 1, 1, 1);
  drawBeam6(g, 112, 62, 82, 100, 72, 82, cedarTimber, 'timber', 1, 1, 1);
  drawBeam6(g, 30, 62, 22, 42, 72, 22, cedarTimber, 'timber', 1, 1, 1);
  drawBeam6(g, 112, 62, 22, 100, 72, 22, cedarTimber, 'timber', 1, 1, 1);
  // Longitudinal ridgepole running z = 16..86
  g.box(69, 91, 16, 73, 94, 86, cedarTimber, 'timber');
  // Longitudinal side eave beams
  g.box(26, 72, 19, 30, 75, 85, cedarTimber, 'timber');
  g.box(112, 72, 19, 116, 75, 85, cedarTimber, 'timber');

  // Sweeping striped desert canvas canopy roof (saffron, rust terracotta, warm cream)
  const canopyStripe = (x, y, z) => {
    const band = Math.floor((z - 16) / 6) % 3;
    return band === 0 ? saffronCanvas(x, y, z) : band === 1 ? rustCanvas(x, y, z) : alabasterCanvas(x, y, z);
  };
  for (let z = 16; z <= 86; z += 1) {
    const inValanceZ = z <= 18 || z >= 84;
    for (let x = 22; x <= 120; x += 1) {
      const dist = Math.abs(x - 71);
      const t = dist / 49;
      // Graceful arched catenary curve rising to ridge at y = 95
      const ySurf = Math.round(95 - Math.pow(t, 1.12) * 23);
      for (let dy = 0; dy < 3; dy += 1) {
        const py = ySurf - dy;
        if (!g.inBounds(x, py, z)) continue;
        g.set(x, py, z, dy === 0 ? canopyStripe(x, py, z) : shadeColorHex(canopyStripe(x, py, z), 0.86), 'fabric');
      }
      // Scalloped hanging valance fringe strictly above y = 60 clear headroom!
      const isSideEave = x === 22 || x === 23 || x === 119 || x === 120;
      if (isSideEave || inValanceZ) {
        const drop = 4 + Math.round(Math.sin((isSideEave ? z : x) * 0.6) * 2 + 2);
        const yFloor = Math.max(62, ySurf - drop);
        for (let py = yFloor; py < ySurf; py += 1) {
          g.set(x, py, z, canopyStripe(x, py, z), 'fabric');
        }
      }
    }
  }
  // Guy-ropes anchoring side eaves cleanly down to heavy sandstone tie-blocks
  for (const [rx, rz, tx, tz] of [
    [24, 28, 10, 28], [24, 76, 10, 76], [118, 28, 134, 28], [118, 76, 134, 76],
  ]) {
    drawBeam6(g, rx, 73, rz, tx, 14, tz, ropeCol, 'fabric', 1, 1, 0);
    g.box(tx - 3, 12, tz - 3, tx + 3, 16, tz + 3, strataRock, 'stone');
  }

  // Tall northeast terracotta expedition pennant mast rising to y = 111 (`5.60m` exact odd top!)
  g.box(112, 74, 20, 115, 111, 23, cedarTimber, 'timber');
  g.box(112, 108, 20, 115, 111, 23, brassCol, 'brass');
  for (let dx = 4; dx <= 24; dx += 1) {
    const waveZ = Math.round(Math.sin(dx * 0.34) * 1.5);
    const hh = Math.max(2, Math.round(8 * (1 - (dx - 4) / 24)));
    for (let dy = -hh; dy <= hh; dy += 1) {
      const py = 99 + dy;
      const col = Math.abs(dy) <= 1 ? saffronCanvas(112 + dx, py, 21 + waveZ) : rustCanvas(112 + dx, py, 21 + waveZ);
      g.set(112 + dx, py, 21 + waveZ, col, 'fabric');
      g.set(112 + dx, py, 21 + waveZ + 1, col, 'fabric');
    }
  }

  // ---------------------------------------------------------------------------
  // 4. West Terrace: Wooden Soil-Sifting Screen & Sieved Sand Mound
  // ---------------------------------------------------------------------------
  // Pitched A-frame timber cradle (x = 12..34, z = 44..66)
  for (const sx of [16, 32]) {
    drawBeam6(g, sx, 13, 46, sx, 38, 56, cedarTimber, 'timber', 1, 1, 1);
    drawBeam6(g, sx, 13, 66, sx, 38, 56, cedarTimber, 'timber', 1, 1, 1);
  }
  // Angled rectangular sifting tray framed in cedar & lined with iron wire mesh
  for (let dz = 0; dz <= 18; dz += 1) {
    const py = 26 + Math.round(dz * 0.45);
    const pz = 46 + dz;
    g.box(15, py, pz, 17, py + 3, pz, cedarTimber, 'timber');
    g.box(31, py, pz, 33, py + 3, pz, cedarTimber, 'timber');
    if (dz === 0 || dz === 18) {
      g.box(15, py, pz, 33, py + 3, pz, cedarTimber, 'timber');
    } else {
      for (let x = 18; x <= 30; x += 1) {
        const isWire = (x % 2 === 0) || (dz % 2 === 0);
        if (isWire) g.set(x, py, pz, ironCol(x, py, pz), 'iron');
      }
    }
  }
  // Conical mound of pale freshly sifted sand resting beneath the screen
  for (let dy = 0; dy <= 7; dy += 1) {
    const r = Math.max(1, 9 - dy * 1.1);
    for (let dz = -9; dz <= 9; dz += 1) {
      for (let dx = -9; dx <= 9; dx += 1) {
        if (Math.hypot(dx, dz) > r) continue;
        g.set(24 + dx, 13 + dy, 55 + dz, sievedSand(24 + dx, 13 + dy, 55 + dz), 'sand');
      }
    }
  }
  // Terracotta sample pots beside sifter
  drawGlazedJar(g, 14, 13, 72, 9, 2.8, ochreGlaze);
  drawGlazedJar(g, 21, 13, 74, 7, 2.2, turquoiseGlaze);

  // ---------------------------------------------------------------------------
  // 5. East Terrace: Scholar Field Desk, Map, Scrolls, Amphora & Desk Lamp
  // ---------------------------------------------------------------------------
  // Solid mortised timber desk (x = 104..132, z = 34..68, top at y = 26)
  for (const lx of [105, 130]) {
    for (const lz of [35, 66]) {
      g.box(lx, 13, lz, lx + 2, 25, lz + 2, cedarTimber, 'timber');
    }
  }
  g.box(103, 25, 33, 134, 27, 68, cedarDeckXZ, 'timber');
  // Unrolled parchment site map resting across center desk (`fabric` + crimson/ochre grid ink)
  for (let z = 42; z <= 58; z += 1) {
    for (let x = 108; x <= 126; x += 1) {
      const isBorder = z === 42 || z === 58 || x === 108 || x === 126;
      const isGrid = (x === 117 || z === 50);
      const isRed = x >= 114 && x <= 120 && z >= 48 && z <= 52 && Math.abs(x - 117) + Math.abs(z - 50) <= 2;
      const col = isRed ? rustCanvas(x, 28, z) : isBorder || isGrid ? cedarTimber(x, 28, z) : alabasterCanvas(x, 28, z);
      g.set(x, 28, z, col, 'fabric');
    }
  }
  // Rolled scrolls stacked neatly at desk rear
  g.box(109, 28, 36, 121, 29, 38, alabasterCanvas, 'fabric');
  g.box(114, 28, 36, 115, 29, 38, rustCanvas, 'fabric');
  g.box(111, 30, 36, 123, 31, 38, alabasterCanvas, 'fabric');
  // Brass surveyor astrolabe ring on wooden base
  g.box(126, 28, 38, 129, 29, 41, brassCol, 'brass');
  g.box(127, 30, 39, 128, 36, 40, brassCol, 'brass');
  g.box(125, 32, 39, 130, 35, 40, brassCol, 'brass');
  // Standing brass scholar desk lamp glowing warm amber
  g.box(107, 28, 61, 112, 29, 66, brassCol, 'brass');
  g.box(108, 30, 62, 111, 35, 65, lampGlow, 'emissive_rune');
  g.box(107, 36, 61, 112, 37, 66, brassCol, 'brass');
  g.box(109, 38, 63, 110, 39, 64, ironCol, 'iron');
  // Turquoise glazed desert amphora standing beside the field desk + artifact crate
  drawGlazedJar(g, 127, 13, 74, 13, 3.6, turquoiseGlaze, ochreGlaze);
  drawCrate(g, 102, 13, 72, 113, 21, 79, cedarTimber, plasterCream, ironCol, { trimMat: 'plaster' });
  // Wooden scholar stool facing the desk
  g.box(99, 13, 47, 102, 19, 55, cedarTimber, 'timber');
  g.box(98, 19, 46, 103, 20, 56, cedarDeckXZ, 'timber');

  // ---------------------------------------------------------------------------
  // 6. Two Hanging Brass Work-Lamps Under Canopy Ridge & Desert Scrub
  // ---------------------------------------------------------------------------
  drawHangingLantern(g, 71, 66, 38, 91, {
    frameFn: ironCol,
    frameMat: 'iron',
    capFn: brassCol,
    capMat: 'brass',
    glowFn: lampGlow,
    halfW: 2,
    halfH: 3,
    chainMat: 'iron',
  });
  drawHangingLantern(g, 71, 66, 66, 91, {
    frameFn: ironCol,
    frameMat: 'iron',
    capFn: brassCol,
    capMat: 'brass',
    glowFn: lampGlow,
    halfW: 2,
    halfH: 3,
    chainMat: 'iron',
  });

  // Hardy desert tamarisk / sage scrub tufts tucked cleanly onto canyon corners
  for (const [tx, tz, rad, h] of [[12, 14, 5, 9], [134, 14, 5, 9], [12, 90, 4, 7], [134, 90, 4, 7]]) {
    for (let dy = 0; dy < h; dy += 1) {
      const rNow = Math.max(1, Math.round(rad * (1 - dy / (h + 2))));
      for (let dz = -rNow; dz <= rNow; dz += 1) {
        for (let dx = -rNow; dx <= rNow; dx += 1) {
          if (Math.hypot(dx, dz) > rNow + 0.15) continue;
          const py = 12 + dy;
          if (dy > 2 && g.get(tx + dx, py - 1, tz + dz) === 0) continue;
          if (dy > 2 && hash3(tx + dx, py, tz + dz, 347) < 0.25) continue;
          g.set(tx + dx, py, tz + dz, desertSage(tx + dx, py, tz + dz), 'foliage');
        }
      }
    }
  }

  return g;
}

export function buildVisual(ctx = {}) {
  const g = buildGrid();
  return finishExpeditionHandle(entryId, g, ctx, {
    biomeId: BIOME_ID,
    atlasBeltId: ATLAS_BELT_ID,
    polityId: POLITY_ID,
    surfaceSpans: SURFACE_SPANS,
    aoStrength: 1.0,
    heightGroundShade: 0.14,
  });
}
