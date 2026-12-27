/**
 * @file src/content/packs/settlement_layouts/tournament_pavilions_and_caravan_wagons/trn_sunspire_nomad_banquet_pavilion.js
 * Sunspire Nomad Banquet Pavilion (`amber_canyon_badlands`, `sunspire_sultanate`).
 *
 * Sculpted at VS = 0.05m (7.40m W x 6.20m H x 6.20m D -> 148 x 124 x 124 vox):
 * - Red-mesa desert oasis sandstone apron with terracotta tile border & sage planters (ZERO static fluids!)
 * - Woven nomadic saffron, indigo, crimson & ivory geometric kilim carpet courtyard
 * - Twin-peaked scalloped saffron-and-indigo silk banquet tent on 8 brass-tipped cedar poles & guy-ropes
 * - Wide open carpeted entrance promenade (>= 1.60m clear, 1.80m probed!) with tied-back silk drapes
 * - Low inlaid brass feast tables with dry ceramic spice bowls, goblets & plump stitched floor cushions
 * - Hanging pierced brass oasis lanterns (`emissive_rune`) & twin standing entrance brazier beacons
 *
 * Strict hygiene: zero Three imports, canonical semantic materials only,
 * zero static fluids, zero spaced middots, zero Unicode emoji.
 */

import { VoxelCraftGrid, lerpColorHex, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  VOXEL_SIZE_METERS,
  drawBeaconCage,
  drawBeam6,
  drawCushion,
  drawGlazedJar,
  drawHangingLantern,
  drawRoundPost,
  finishTournamentHandle,
  hash2,
  hash3,
  pinFootprintBounds,
} from './tournament_helpers.js';

export const entryId = 'trn_sunspire_nomad_banquet_pavilion';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'amber_canyon_badlands';
export const ATLAS_BELT_ID = 'red_mesa';
export const POLITY_ID = 'sunspire_sultanate';
export const DOOR_CLEAR_WIDTH_M = 1.8; // 36 vox wide open carpeted banquet entrance promenade
export const forbidStaticWater = true;

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'sand',
  'timber',
  'tile',
  'foliage',
  'brass',
  'iron',
  'fabric',
  'silk',
  'glaze',
  'emissive_rune',
]);

// Unobstructed carpeted banquet promenade along Z across x in [60..95] (cx = 78 -> -18..+17 = 36 vox = 1.80m)
export const DOOR_PROBE = Object.freeze({
  floorYVox: 4,
  xMinOff: -18,
  xMaxOff: 17,
  minClearHeightVox: 52, // y = 5..56 (2.60m clear headroom under scalloped silk entrance valance!)
  zMinOff: -22, // z = 44..122 (front courtyard straight into banquet carpet center)
  zMaxOff: 56,
});

export const SURFACE_SPANS = Object.freeze([
  Object.freeze({
    id: 'span_nomad_banquet_entry_carpet',
    kind: 'hallway',
    walkable: true,
    bounds: Object.freeze({ min: { x: -0.9, y: 0.2, z: -1.1 }, max: { x: 0.9, y: 0.2, z: 2.8 } }),
    topY: 0.2,
  }),
  Object.freeze({
    id: 'span_nomad_banquet_west_lounge',
    kind: 'platform',
    walkable: true,
    bounds: Object.freeze({ min: { x: -2.9, y: 0.2, z: -1.5 }, max: { x: -1.0, y: 0.2, z: 1.5 } }),
    topY: 0.2,
  }),
  Object.freeze({
    id: 'span_nomad_banquet_east_lounge',
    kind: 'platform',
    walkable: true,
    bounds: Object.freeze({ min: { x: 1.0, y: 0.2, z: -1.5 }, max: { x: 2.9, y: 0.2, z: 1.5 } }),
    topY: 0.2,
  }),
]);

function drawLowBrassFeastTable(g, cx, y0, cz, cedarFn, brassFn, turqFn, ivoryFn, fruitFn) {
  // Low carved cedar legs grounded cleanly on carpet (y = y0..y0+6)
  for (const ox of [-9, 7]) {
    for (const oz of [-14, 12]) {
      g.box(cx + ox, y0, cz + oz, cx + ox + 2, y0 + 6, cz + oz + 2, cedarFn, 'timber');
      g.box(cx + ox, y0, cz + oz, cx + ox + 2, y0 + 1, cz + oz + 2, brassFn, 'brass');
    }
  }
  // Apron rails & inlaid octagonal-cornered brass tabletop (y = y0+7..y0+8)
  g.box(cx - 10, y0 + 5, cz - 15, cx + 10, y0 + 6, cz + 15, cedarFn, 'timber');
  for (let dz = -16; dz <= 16; dz += 1) {
    for (let dx = -11; dx <= 11; dx += 1) {
      if (Math.abs(dx) >= 9 && Math.abs(dz) >= 14) continue;
      const isEdge = Math.abs(dx) === 11 || Math.abs(dz) === 16 || (Math.abs(dx) + Math.abs(dz) >= 24);
      g.box(cx + dx, y0 + 7, cz + dz, cx + dx, y0 + 8, cz + dz, isEdge ? cedarFn : brassFn, isEdge ? 'timber' : 'brass');
    }
  }
  // Dry glazed ceramic feast platters, flatbread stack & spice bowls (ZERO static fluids!)
  for (const oz of [-8, 0, 8]) {
    g.box(cx - 4, y0 + 9, cz + oz - 3, cx + 4, y0 + 9, cz + oz + 3, brassFn, 'brass');
    if (oz === 0) {
      drawGlazedJar(g, cx, y0 + 10, cz, 7, 2.3, turqFn, brassFn);
    } else {
      g.box(cx - 2, y0 + 10, cz + oz - 2, cx + 2, y0 + 11, cz + oz + 2, oz < 0 ? ivoryFn : fruitFn, oz < 0 ? 'fabric' : 'foliage');
    }
  }
  // Small golden goblets seated beside outer rim
  for (const [ox, oz] of [[-7, -5], [7, -5], [-7, 5], [7, 5]]) {
    g.box(cx + ox, y0 + 9, cz + oz, cx + ox + 1, y0 + 12, cz + oz + 1, brassFn, 'brass');
  }
}

function buildGrid() {
  const dimX = 156;
  const dimY = 132;
  const dimZ = 132;
  const cx = 78;
  const cz = 66;

  // Even min / odd max bounds -> 0.00% drift across LOD0 & LOD1:
  // x: [4..151] = 148 vox = 7.40m, y: [0..123] = 124 vox = 6.20m, z: [4..127] = 124 vox = 6.20m
  const xMin = 4;
  const xMax = 151;
  const zMin = 4;
  const zMax = 127;

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  // Procedural painters (strictly canonical paint() presets)
  const strataRock = (x, y, z) => {
    const layer = Math.floor(y / 2) % 3;
    const base = layer === 0 ? 0x8f4d2e : layer === 1 ? 0xb46d3d : 0x9f5933;
    return shadeColorHex(base, 0.90 + hash3(x >> 1, y, z >> 1, 701) * 0.18);
  };
  const sandstoneAshlar = paint('ashlar', 0xc9a76e, { plane: 'xz', courseH: 4, blockW: 8, variance: 0.08 });
  const sandDrift = (x, y, z) => {
    const ripple = Math.sin(z * 0.36 + x * 0.09) * 0.5 + 0.5;
    return lerpColorHex(0xc8a065, 0xe2bc82, ripple * 0.45 + hash2(x >> 1, z >> 1, 709) * 0.55);
  };
  const terracottaTile = paint('tile', 0xa94a2e, { plane: 'xz', courseH: 4, blockW: 6, variance: 0.09 });
  const cedarTimber = paint('timber', 0x6b4326, { plane: 'xy', plankW: 4, plankLen: 18, variance: 0.08 });
  const cedarDark = paint('timber', 0x4f301a, { plane: 'xy', plankW: 3, plankLen: 16, variance: 0.075 });
  const saffronSilk = paint('silk', 0xd6932b, { variance: 0.07 });
  const indigoSilk = paint('silk', 0x22386c, { variance: 0.07 });
  const crimsonSilk = paint('silk', 0x9f2c2f, { variance: 0.07 });
  const ivorySilk = paint('silk', 0xe6dac0, { variance: 0.055 });
  const turqGlaze = paint('glaze', 0x2c8f92, { variance: 0.08 });
  const cobaltGlaze = paint('glaze', 0x28518b, { variance: 0.08 });
  const oasisPalm = (x, y, z) => lerpColorHex(0x3f6e34, 0x6b9345, hash3(x >> 1, y >> 1, z >> 1, 719));
  const fruitPomegranate = (x, y, z) => lerpColorHex(0x9f2e34, 0xd88838, hash3(x, y, z, 727));
  const brassCol = paint('metal', 0xd6a73e, { variance: 0.065 });
  const ironCol = paint('metal', 0x2e3238, { variance: 0.075 });
  const ropeCol = (x, y, z) => lerpColorHex(0xb8965c, 0xdec287, hash3(x, y, z, 733));
  const lampGlow = (x, y, z) => {
    const p = Math.sin(x * 0.54 + y * 0.46 + z * 0.54) * 0.5 + 0.5;
    return p > 0.62 ? 0xfff0a4 : p > 0.28 ? 0xffb636 : 0xde721e;
  };

  // ---------------------------------------------------------------------------
  // 1. Desert Oasis Sandstone Apron & Nomadic Kilim Carpet Court (y = 0..4)
  // ---------------------------------------------------------------------------
  for (let z = zMin; z <= zMax; z += 1) {
    for (let x = xMin; x <= xMax; x += 1) {
      const edgeX = Math.min(x - xMin, xMax - x);
      const edgeZ = Math.min(z - zMin, zMax - z);
      if (edgeX < 7 && edgeZ < 7 && (7 - edgeX) + (7 - edgeZ) > 8) continue;

      g.set(x, 0, z, strataRock(x, 0, z), 'stone');
      g.set(x, 1, z, strataRock(x, 1, z), 'stone');
      const inCourt = x >= 18 && x <= 137 && z >= 18 && z <= 114;
      if (inCourt) {
        g.set(x, 2, z, sandstoneAshlar(x, 2, z), 'ashlar');
        const isRim = x <= 21 || x >= 134 || z <= 21 || z >= 111;
        g.set(x, 3, z, isRim ? terracottaTile(x, 3, z) : sandstoneAshlar(x, 3, z), isRim ? 'tile' : 'ashlar');
      } else {
        g.set(x, 2, z, sandDrift(x, 2, z), 'sand');
      }
    }
  }
  pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, strataRock, 'stone');

  // Woven geometric nomadic kilim carpet courtyard on y = 4 (x: 24..131, z: 24..108)
  for (let z = 24; z <= 108; z += 1) {
    for (let x = 24; x <= 131; x += 1) {
      const dx = Math.abs(x - cx);
      const dz = Math.abs(z - cz);
      const isOuterBorder = x <= 27 || x >= 128 || z <= 27 || z >= 105;
      const isInnerBorder = x === 30 || x === 31 || x === 124 || x === 125 || z === 30 || z === 31 || z === 101 || z === 102;
      const lozenge = Math.abs(dx / 18 + dz / 16 - 1.0);
      const isAisleRunner = dx <= 16 && z >= 28;
      if (isOuterBorder) {
        g.set(x, 4, z, indigoSilk(x, 4, z), 'fabric');
      } else if (isInnerBorder) {
        g.set(x, 4, z, saffronSilk(x, 4, z), 'fabric');
      } else if (lozenge < 0.14 || (dx <= 6 && dz <= 6)) {
        g.set(x, 4, z, ivorySilk(x, 4, z), 'fabric');
      } else if (dx + dz <= 24) {
        g.set(x, 4, z, indigoSilk(x, 4, z), 'fabric');
      } else if (isAisleRunner) {
        g.set(x, 4, z, (dx >= 14) ? saffronSilk(x, 4, z) : crimsonSilk(x, 4, z), 'fabric');
      } else {
        const checker = ((Math.floor(x / 8) + Math.floor(z / 8)) & 1) === 0;
        g.set(x, 4, z, checker ? crimsonSilk(x, 4, z) : saffronSilk(x, 4, z), 'fabric');
      }
    }
  }
  // Entry runner carpet extending out toward +Z edge (x: 62..93, z: 109..126)
  for (let z = 109; z <= 126; z += 1) {
    g.box(60, 3, z, 95, 3, z, sandstoneAshlar, 'ashlar');
    g.box(62, 4, z, 93, 4, z, crimsonSilk, 'fabric');
    g.box(60, 4, z, 61, 4, z, saffronSilk, 'fabric');
    g.box(94, 4, z, 95, 4, z, saffronSilk, 'fabric');
  }

  // Corner desert sandstone planters with lush agave/date-palm fronds
  for (const [px, pz] of [[15, 16], [140, 16], [15, 114], [140, 114]]) {
    g.box(px - 5, 2, pz - 5, px + 5, 8, pz + 5, sandstoneAshlar, 'ashlar');
    g.box(px - 6, 8, pz - 6, px + 6, 9, pz + 6, terracottaTile, 'tile');
    g.box(px - 4, 8, pz - 4, px + 4, 8, pz + 4, sandDrift, 'sand');
    for (let dy = 0; dy < 10; dy += 1) {
      const rNow = Math.max(1, Math.round(5.5 * (1 - dy / 11)));
      for (let dz = -rNow; dz <= rNow; dz += 1) {
        for (let dx = -rNow; dx <= rNow; dx += 1) {
          if (Math.hypot(dx, dz) > rNow + 0.15) continue;
          if (dy > 2 && g.get(px + dx, 8 + dy, pz + dz) === 0 && hash3(px + dx, 9 + dy, pz + dz, 743) < 0.35) continue;
          g.set(px + dx, 9 + dy, pz + dz, oasisPalm(px + dx, 9 + dy, pz + dz), 'foliage');
        }
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 2. Brass-Tipped Cedar Poles, King-Masts & Twin-Peaked Silk Banquet Canopy
  // ---------------------------------------------------------------------------
  // Eight perimeter poles framing wide open front (+Z: x=54..101 -> 2.40m!) & rear (-Z) entrances!
  const outerPoles = [
    [54, 108], [101, 108], // Front entry poles (clear walkway x: 60..95!)
    [22, 92], [133, 92],   // Front-side corner poles
    [22, 40], [133, 40],   // Rear-side corner poles
    [54, 24], [101, 24],   // Rear entry poles
  ];
  for (const [px, pz] of outerPoles) {
    drawRoundPost(g, px, pz, 3, 74, 2.2, cedarTimber, cedarDark);
    g.box(px - 3, 4, pz - 3, px + 3, 8, pz + 3, sandstoneAshlar, 'ashlar');
    g.box(px - 3, 9, pz - 3, px + 3, 10, pz + 3, brassCol, 'brass');
    g.box(px - 3, 69, pz - 3, px + 3, 73, pz + 3, brassCol, 'brass');
    // Brass spire finial rising slightly above eave corner
    g.box(px - 1, 74, pz - 1, px + 1, 82, pz + 1, brassCol, 'brass');
  }
  // Two taller interior king-masts at x = 50, 105, z = 66 (supporting twin silk tent peaks!)
  for (const kx of [50, 105]) {
    drawRoundPost(g, kx, cz, 3, 110, 2.5, cedarTimber, cedarDark);
    g.box(kx - 4, 4, cz - 4, kx + 4, 9, cz + 4, sandstoneAshlar, 'ashlar');
    g.box(kx - 4, 10, cz - 4, kx + 4, 11, cz + 4, brassCol, 'brass');
    // Burnished brass spire & crescent finial rising to y = 123 (6.20m exact odd!)
    g.box(kx - 2, 110, cz - 2, kx + 1, 115, cz + 1, brassCol, 'brass');
    g.box(kx - 1, 116, cz - 1, kx, 123, cz, brassCol, 'brass');
    g.box(kx - 5, 118, cz - 1, kx + 4, 119, cz, brassCol, 'brass');
    g.box(kx - 5, 120, cz - 1, kx - 4, 122, cz, brassCol, 'brass');
    g.box(kx + 3, 120, cz - 1, kx + 4, 122, cz, brassCol, 'brass');
  }
  // Structural ridgepole linking twin king-masts with festive saffron-indigo bunting swag draped underneath!
  g.box(48, 103, cz - 2, 107, 106, cz + 2, cedarDark, 'timber');
  for (let bx = 54; bx <= 101; bx += 1) {
    const t = (bx - 54) / 47;
    const sag = Math.round(Math.sin(t * Math.PI) * 7);
    const colFn = Math.floor((bx - 54) / 6) % 2 === 0 ? saffronSilk : indigoSilk;
    g.box(bx, 102 - sag, cz - 1, bx, 103, cz + 1, colFn, 'silk');
    g.box(bx, 101 - sag, cz - 1, bx, 101 - sag, cz + 1, brassCol, 'brass');
  }
  g.box(22, 69, 90, 133, 72, 94, cedarDark, 'timber');
  g.box(22, 69, 38, 133, 72, 42, cedarDark, 'timber');
  g.box(20, 69, 40, 24, 72, 92, cedarDark, 'timber');
  g.box(131, 69, 40, 135, 72, 92, cedarDark, 'timber');
  g.box(52, 69, 106, 103, 72, 110, cedarDark, 'timber');
  g.box(52, 69, 22, 103, 72, 26, cedarDark, 'timber');
  // Diagonal structural rafters connecting king-masts cleanly to perimeter eaves
  for (const [kx, px, pz] of [
    [50, 54, 108], [105, 101, 108], [50, 22, 92], [105, 133, 92],
    [50, 22, 40], [105, 133, 40], [50, 54, 24], [105, 101, 24],
  ]) {
    drawBeam6(g, kx, 104, cz, px, 71, pz, cedarDark, 'timber', 1, 1, 1);
  }

  // Twin-peaked scalloped catenary silk canopy (saffron, royal indigo, ivory stripes!)
  const canopyStripe = (x, y, z) => {
    const band = Math.floor((x - 16) / 7) % 3;
    return band === 0 ? saffronSilk(x, y, z) : band === 1 ? indigoSilk(x, y, z) : ivorySilk(x, y, z);
  };
  for (let z = 19; z <= 113; z += 1) {
    for (let x = 16; x <= 139; x += 1) {
      // Trim outer corners slightly into a grand chamfered octagonal tent plan
      const cxDist = Math.max(0, Math.abs(x - cx) - 42);
      const czDist = Math.max(0, Math.abs(z - cz) - 31);
      if (cxDist + czDist > 26) continue;

      const d1 = Math.hypot((x - 50) / 56, (z - cz) / 52);
      const d2 = Math.hypot((x - 105) / 56, (z - cz) / 52);
      const dMin = Math.min(d1, d2);
      const yRidge = 110 - Math.pow(Math.min(1.05, dMin), 0.78) * 40;
      const ySurf = Math.max(69, Math.round(yRidge));

      for (let dy = 0; dy < 3; dy += 1) {
        const py = ySurf - dy;
        if (!g.inBounds(x, py, z)) continue;
        const col = dy === 0 ? canopyStripe(x, py, z) : shadeColorHex(canopyStripe(x, py, z), 0.85);
        g.set(x, py, z, col, 'silk');
      }
      // Scalloped hanging valance fringe strictly at perimeter eaves (`y >= 59` -> clears `y = 56`!)
      const isEdge = z <= 22 || z >= 110 || x <= 19 || x >= 136 || (cxDist + czDist >= 23);
      if (isEdge) {
        const phase = (z <= 22 || z >= 110) ? x : z;
        const drop = 4 + Math.round(Math.sin(phase * 0.56) * 2.5 + 2.5);
        const yBot = Math.max(60, ySurf - drop);
        for (let py = yBot; py < ySurf; py += 1) {
          const isTrim = py === yBot;
          g.set(x, py, z, isTrim ? brassCol(x, py, z) : indigoSilk(x, py, z), isTrim ? 'brass' : 'silk');
        }
      }
    }
  }

  // Tied-back indigo & saffron entrance silk drapes strictly outside x in [60..95]!
  for (const [px, side] of [[54, 1], [101, -1]]) {
    for (let y = 5; y <= 68; y += 1) {
      const flare = y < 34 ? Math.round(((34 - y) / 30) * 3) : Math.round(((y - 34) / 34) * 2);
      const xStart = side > 0 ? px - 2 : px - flare;
      const xEnd = side > 0 ? px + flare : px + 2;
      g.box(xStart, y, 106, xEnd, y, 110, y >= 32 && y <= 35 ? brassCol : indigoSilk, y >= 32 && y <= 35 ? 'brass' : 'silk');
    }
  }
  // Braided guy-ropes anchoring perimeter eaves securely into heavy sandstone stake blocks
  for (const [rx, rz, tx, tz] of [
    [22, 92, 8, 98], [133, 92, 147, 98], [22, 40, 8, 34], [133, 40, 147, 34],
  ]) {
    drawBeam6(g, rx, 70, rz, tx, 4, tz, ropeCol, 'fabric', 1, 1, 0);
    g.box(tx - 3, 2, tz - 3, tx + 3, 6, tz + 3, strataRock, 'stone');
  }

  // ---------------------------------------------------------------------------
  // 3. Low Inlaid Brass Feast Tables, Floor Cushions & Ceramic Vessels
  //    (strictly outside central promenade x in [60..95]!)
  // ---------------------------------------------------------------------------
  // West banquet lounge (`x <= 54`)
  drawLowBrassFeastTable(g, 38, 5, 66, cedarTimber, brassCol, turqGlaze, ivorySilk, fruitPomegranate);
  drawCushion(g, 38, 5, 44, 6, 4, 5, crimsonSilk, brassCol, 'silk');
  drawCushion(g, 38, 5, 88, 6, 4, 5, indigoSilk, brassCol, 'silk');
  drawCushion(g, 24, 5, 58, 4, 6, 5, saffronSilk, brassCol, 'silk');
  drawCushion(g, 24, 5, 74, 4, 6, 5, crimsonSilk, brassCol, 'silk');

  // East banquet lounge (`x >= 101`)
  drawLowBrassFeastTable(g, 117, 5, 66, cedarTimber, brassCol, cobaltGlaze, ivorySilk, fruitPomegranate);
  drawCushion(g, 117, 5, 44, 6, 4, 5, indigoSilk, brassCol, 'silk');
  drawCushion(g, 117, 5, 88, 6, 4, 5, saffronSilk, brassCol, 'silk');
  drawCushion(g, 131, 5, 58, 4, 6, 5, crimsonSilk, brassCol, 'silk');
  drawCushion(g, 131, 5, 74, 4, 6, 5, indigoSilk, brassCol, 'silk');

  // Glazed oasis amphorae tucked beside side corner poles
  drawGlazedJar(g, 31, 5, 34, 13, 3.6, turqGlaze, brassCol);
  drawGlazedJar(g, 124, 5, 34, 13, 3.6, cobaltGlaze, brassCol);
  drawGlazedJar(g, 31, 5, 98, 10, 2.8, cobaltGlaze, saffronSilk);
  drawGlazedJar(g, 124, 5, 98, 10, 2.8, turqGlaze, saffronSilk);

  // Low carved rear divan bench framing the back sanctuary (`z = 26..36`)
  g.box(58, 5, 26, 97, 11, 36, cedarTimber, 'timber');
  g.box(60, 12, 27, 95, 14, 35, crimsonSilk, 'silk');
  g.box(58, 12, 26, 97, 22, 28, cedarDark, 'timber');
  // Ornate brass lattice & indigo silk inlay across rear divan exterior (-Z!)
  g.box(61, 14, 25, 94, 20, 26, indigoSilk, 'silk');
  for (let rx = 62; rx <= 93; rx += 6) {
    g.box(rx, 13, 25, rx + 1, 21, 25, brassCol, 'brass');
  }
  g.box(60, 13, 25, 95, 14, 25, brassCol, 'brass');
  g.box(60, 20, 25, 95, 21, 25, brassCol, 'brass');
  g.box(61, 15, 29, 94, 20, 30, indigoSilk, 'silk');
  drawCushion(g, 66, 15, 32, 4, 3, 4, saffronSilk, brassCol, 'silk');
  drawCushion(g, 90, 15, 32, 4, 3, 4, saffronSilk, brassCol, 'silk');

  // ---------------------------------------------------------------------------
  // 4. Hanging Pierced Brass Oasis Lamps & Standing Front Brazier Beacons
  // ---------------------------------------------------------------------------
  // Grand central chandelier lamp suspended cleanly above y = 56 headroom!
  drawHangingLantern(g, cx, 74, cz, 104, {
    frameFn: ironCol,
    frameMat: 'iron',
    capFn: brassCol,
    capMat: 'brass',
    glowFn: lampGlow,
    halfW: 3,
    halfH: 4,
    chainMat: 'brass',
  });
  // Flanking oasis lanterns anchored directly to solid cedar cross-tie beams (`x = 22..50` & `x = 105..133`)
  g.box(22, 76, cz - 2, 50, 79, cz + 2, cedarDark, 'timber');
  g.box(105, 76, cz - 2, 133, 79, cz + 2, cedarDark, 'timber');
  for (const lx of [38, 117]) {
    drawHangingLantern(g, lx, 52, cz, 78, {
      frameFn: ironCol,
      frameMat: 'iron',
      capFn: brassCol,
      capMat: 'brass',
      glowFn: lampGlow,
      halfW: 2,
      halfH: 3,
      chainMat: 'brass',
    });
  }
  // Twin standing brass beacon pedestals flanking the grand front carpet entrance!
  for (const bx of [54, 101]) {
    g.box(bx - 3, 3, 115, bx + 3, 18, 121, sandstoneAshlar, 'ashlar');
    g.box(bx - 4, 18, 114, bx + 4, 19, 122, terracottaTile, 'tile');
    drawBeaconCage(g, bx, 20, 118, {
      capFn: brassCol,
      capMat: 'brass',
      frameFn: ironCol,
      frameMat: 'iron',
      glowFn: lampGlow,
      halfW: 3,
      coreH: 6,
    });
  }

  return g;
}

export function buildVisual(ctx = {}) {
  const g = buildGrid();
  return finishTournamentHandle(entryId, g, ctx, {
    biomeId: BIOME_ID,
    atlasBeltId: ATLAS_BELT_ID,
    polityId: POLITY_ID,
    surfaceSpans: SURFACE_SPANS,
    aoStrength: 1.0,
    heightGroundShade: 0.14,
  });
}
