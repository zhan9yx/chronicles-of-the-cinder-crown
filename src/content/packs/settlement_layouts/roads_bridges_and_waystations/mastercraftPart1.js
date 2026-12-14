/**
 * @file src/content/packs/settlement_layouts/roads_bridges_and_waystations/mastercraftPart1.js
 * Session 2 Voxel V3 Mastercraft Wave 01 (Carbon-08):
 * Part 1/2 (16 entries in pack_c10_roads_bridges_and_waystations):
 * - 14 non-residential civil & highway structures at 0.0625m (1/16m) carrying verified
 *   civicStructureMeta (9 bridge_aqueduct, 4 plaza_pavilion_stall, 1 tower_belfry_scaffold)
 * - 2 micro-voxel streamside garden crossings at 0.0075m (small_props_culinary_relics)
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import {
  drape,
  finish,
  grid,
  lathe,
  lockRoof,
  paint,
  relief,
  strand,
  upgrade,
} from '../../../../core/VoxelV3SurfaceCraft.js';

const VS_CIVIC = 1 / 16; // 0.0625m architectural pitch
const BASE_Y = 12; // 12 * 0.0625m = 0.75m submerged riverbed / road-footing below y=0
const VS_PROP = 0.0075; // <= 0.008m small_props_culinary_relics pitch

const MAT_METAL = 'forged_metal';
const MAT_GLASS = 'emissive_glass';
const MAT_LAMP = 'emissive_lamp';

// Breaks y % 5 === 0 horizontal masonry planes into staggered 11x9 cut-stone flagstones (< 0.7m << 1.5m)
function paintMasonry(base) {
  const ashlar = paint('ashlar', base);
  const dark = shadeColorHex(base, 0.75);
  const mid = shadeColorHex(base, 0.84);
  return (x, y, z) => {
    if (y % 5 === 0) {
      const row = Math.floor(z / 9);
      const col = Math.floor((x + (row % 2) * 5) / 11);
      if (z % 9 === 0 || (x + (row % 2) * 5) % 11 === 0) return dark;
      return (row + col) % 2 === 0 ? mid : ashlar(x, y + 1, z);
    }
    return ashlar(x, y, z);
  };
}

function makeCivicPalette(cfg = {}) {
  return {
    riverbed: paintMasonry(cfg.riverbed || 0x3b424c),
    bluestone: paintMasonry(cfg.bluestone || 0x5c6b7d),
    bluestoneLight: paintMasonry(cfg.bluestoneLight || 0x7c8b9e),
    granite: paintMasonry(cfg.granite || 0xb5bec9),
    quoin: paintMasonry(cfg.quoin || 0x8d97a3),
    cobble: paint('tile', cfg.cobble || 0x766f68),
    roadDeck: paint('tile', cfg.roadDeck || 0x677587),
    brick: paintMasonry(cfg.brick || 0x993e2e),
    plaster: paint('plaster', cfg.plaster || 0xe8dfd0),
    timber: paint('timber', cfg.timber || 0x472f1f),
    oak: paint('timber', cfg.oak || 0x754e31),
    plank: paint('timber', cfg.plank || 0x9c6f47),
    birch: paint('timber', cfg.birch || 0xdcd1be),
    tile: paint('tile', cfg.tile || 0x3d4b59),
    tileAlt: paint('tile', cfg.tileAlt || 0x526475),
    thatch: paint('thatch', cfg.thatch || 0xc49747),
    iron: paint('metal', cfg.iron || 0x30353d),
    brass: paint('metal', cfg.brass || 0xcf9e46),
    copper: paint('metal', cfg.copper || 0x3e7a70),
    silkRed: paint('silk', cfg.silkRed || 0xa6322d),
    silkBlue: paint('silk', cfg.silkBlue || 0x2c4b75),
    silkCream: paint('silk', cfg.silkCream || 0xe8dcc2),
    water: paint('glaze', cfg.water || 0x3da6c4),
    foam: paint('glaze', cfg.foam || 0xaee6f5),
    moss: paintMasonry(cfg.moss || 0x4c7542),
  };
}

function finalizeCivic(id, g, ctx, civicStructureMeta, baseCells = BASE_Y) {
  g.pruneFloatingVoxels({ policy: 'ground' });
  const h = finish(id, g, ctx, { civicStructureMeta });
  const shiftY = +(baseCells * VS_CIVIC).toFixed(4);
  if (shiftY !== 0) {
    for (const buf of h.object3D.buffers) {
      for (let i = 1; i < buf.positions.length; i += 3) {
        buf.positions[i] -= shiftY;
      }
    }
    h.bounds.min.y = -shiftY;
    h.bounds.max.y = +(h.bounds.max.y - shiftY).toFixed(4);
  }
  return h;
}

function stampLanternPillar(g, cx, y0, cz, height, m, withBanner = false) {
  g.box(cx - 2, y0, cz - 2, cx + 2, y0 + 5, cz + 2, m.quoin);
  g.box(cx - 1, y0 + 6, cz - 1, cx + 1, y0 + height - 8, cz + 1, m.timber);
  g.box(cx - 3, y0 + height - 8, cz - 3, cx + 3, y0 + height - 7, cz + 3, m.granite);
  g.box(cx - 2, y0 + height - 6, cz - 2, cx + 2, y0 + height - 2, cz + 2, 0xffd278, MAT_LAMP);
  for (const dx of [-2, 2]) {
    for (const dz of [-2, 2]) {
      g.box(cx + dx, y0 + height - 6, cz + dz, cx + dx, y0 + height - 2, cz + dz, m.iron, MAT_METAL);
    }
  }
  g.box(cx - 4, y0 + height - 2, cz - 4, cx + 4, y0 + height - 1, cz + 4, m.tile);
  g.box(cx - 2, y0 + height, cz - 2, cx + 2, y0 + height + 1, cz + 2, m.brass, MAT_METAL);
  if (withBanner) {
    g.box(cx + 2, y0 + height - 16, cz, cx + 9, y0 + height - 15, cz, m.timber);
    drape(
      g,
      6,
      14,
      (u, v) => [cx + 3 + u, y0 + height - 16 - v, cz + Math.round(Math.sin((v / 7) * Math.PI) * 1)],
      m.silkRed
    );
  }
}

function stampRiverbedAndBanksZ(g, x0, x1, z0, z1, bankEndNorth, bankStartSouth, m) {
  // Continuous river gorge stone bed y = 0..5 + rippling water y = 6..9
  g.box(x0, 0, z0, x1, 5, z1, m.riverbed);
  g.box(x0 + 2, 6, bankEndNorth + 1, x1 - 2, 9, bankStartSouth - 1, m.water, MAT_GLASS);
  for (let fx = x0 + 10; fx <= x1 - 10; fx += 18) {
    strand(g, [[fx, 9, bankEndNorth + 6], [fx + 3, 9, Math.round((z0 + z1) * 0.5)], [fx - 2, 9, bankStartSouth - 6]], m.foam, 0, MAT_GLASS);
  }
  // Stepped mossy riverbanks on North & South approaches
  g.box(x0, 6, z0, x1, BASE_Y + 4, bankEndNorth, m.bluestone);
  g.box(x0, 6, bankStartSouth, x1, BASE_Y + 4, z1, m.bluestone);
  g.box(x0 + 2, 10, bankEndNorth - 2, x1 - 2, 12, bankEndNorth + 1, m.moss);
  g.box(x0 + 2, 10, bankStartSouth - 1, x1 - 2, 12, bankStartSouth + 2, m.moss);
}

/* ============================================================================
 * A1. 9 Bridges, Aqueducts & Waterwheels (archetype: 'bridge_aqueduct')
 * ========================================================================== */

// 1. Bluestone Single-Arch Bridge (青石单拱桥)
function buildBluestoneSingleArchBridge(id, ctx) {
  const g = grid(144, 114, 216, VS_CIVIC);
  const m = makeCivicPalette({ bluestone: 0x56677a, roadDeck: 0x6a7b8f, granite: 0xc2ccd6 });
  stampRiverbedAndBanksZ(g, 8, 135, 8, 207, 50, 165, m);

  const zMid = 107.5;
  const archHalf = 52; // arch clear span z = 56..159 (6.50m)
  // Solid abutments + cambered bluestone bridge spandrels & stepped road deck
  for (let z = 14; z <= 201; z += 1) {
    const u = Math.abs(z - zMid) / 94;
    const deckY = 44 + Math.round(10 * Math.max(0, 1 - u * u)); // y = 44..54
    const dz = Math.abs(z - zMid);
    let archBottom = 6;
    if (dz < archHalf) {
      const archCurve = Math.sqrt(Math.max(0, archHalf * archHalf - dz * dz));
      archBottom = 10 + Math.round(archCurve * 0.66); // rises up to y = 44 at crown!
    }
    const yStart = dz < archHalf ? Math.min(deckY - 4, archBottom) : 6;
    g.box(36, yStart, z, 107, deckY, z, m.bluestone);
    // Walkable stepped camber roadway inlaid between parapets (x = 44..99)
    g.box(44, deckY, z, 99, deckY, z, z % 6 === 0 ? m.granite : m.roadDeck);
    // Radiating dressed granite arch voussoir ring on East & West spandrel faces
    if (dz <= archHalf + 3) {
      g.box(35, Math.max(10, yStart - 1), z, 37, Math.min(deckY, yStart + 4), z, dz % 5 === 0 ? m.quoin : m.granite);
      g.box(106, Math.max(10, yStart - 1), z, 108, Math.min(deckY, yStart + 4), z, dz % 5 === 0 ? m.quoin : m.granite);
    }
    // Carved stone balustrade panels & coping rails strictly at x = 38..42 and x = 101..105
    g.box(39, deckY + 1, z, 41, deckY + 11, z, m.bluestoneLight);
    g.box(102, deckY + 1, z, 104, deckY + 11, z, m.bluestoneLight);
    if (z % 12 >= 4 && z % 12 <= 8) {
      g.clearBox(39, deckY + 4, z, 41, deckY + 8, z);
      g.clearBox(102, deckY + 4, z, 104, deckY + 8, z);
    }
    g.box(38, deckY + 11, z, 42, deckY + 12, z, m.granite);
    g.box(101, deckY + 11, z, 105, deckY + 12, z, m.granite);
  }

  // Carved newel posts (望柱) every 18 cells + water-beast keystone & drain spouts (吸水兽挑梁)
  for (let z = 18; z <= 198; z += 18) {
    const u = Math.abs(z - zMid) / 94;
    const deckY = 44 + Math.round(10 * Math.max(0, 1 - u * u));
    for (const px of [38, 101]) {
      g.box(px, deckY + 1, z - 1, px + 4, deckY + 16, z + 2, m.granite);
      lathe(g, px + 2, z, [[deckY + 17, 2.5], [deckY + 20, 1.5]], m.copper, MAT_METAL);
    }
  }
  for (const sx of [31, 109]) {
    g.box(sx, 45, 105, sx + 4, 49, 110, m.granite);
    g.ellipsoid(sx + (sx < 50 ? 0 : 4), 47, 107, 2, 2, 3, m.copper, MAT_METAL);
  }

  // Drum-stones (抱鼓石) & 4 tall bluestone bridgehead lantern steles rising to y = 104
  for (const bz of [16, 199]) {
    for (const bx of [37, 101]) {
      g.ellipsoid(bx + 2, 49, bz, 3, 6, 5, m.granite);
    }
    stampLanternPillar(g, 28, 16, bz, 86, m, false);
    stampLanternPillar(g, 115, 16, bz, 86, m, false);
  }

  // Approach stone ramps at ends
  for (let s = 0; s < 10; s += 1) {
    const ry = 16 + s * 3;
    g.box(44, 12, 8 + s, 99, ry, 14, m.roadDeck);
    g.box(44, 12, 201, 99, ry, 207 - s, m.roadDeck);
  }

  return finalizeCivic(id, g, ctx, {
    archetype: 'bridge_aqueduct',
    purpose: 'Single-arch dressed bluestone highway bridge with voussoir vault and carved balustrades',
    deck: { x0: 46, x1: 97, z0: 22, z1: 193, y: 49 },
    archRiseCells: 10,
    underVoid: { x0: 42, x1: 101, y0: 11, y1: 37, z0: 78, z1: 137 },
  });
}

// 2. Twin-Pier Covered Timber Bridge (双墩木廊桥)
function buildTwinpierCoveredBridge(id, ctx) {
  const g = grid(152, 138, 228, VS_CIVIC);
  const m = makeCivicPalette({ plank: 0x94663f, oak: 0x6e4729, tile: 0x374554 });
  stampRiverbedAndBanksZ(g, 8, 143, 8, 219, 36, 191, m);

  // Twin sharp triangular cutwater bluestone piers (破水尖青石双墩) + bank abutments
  for (const pz of [76, 152]) {
    g.box(32, 6, pz - 10, 119, 36, pz + 10, m.quoin);
    for (let s = 0; s < 10; s += 1) {
      g.box(22 + s, 6, pz - s, 31 + s, 34, pz + s, m.granite);
      g.box(120 - s, 6, pz - s, 129 - s, 34, pz + s, m.granite);
    }
  }
  g.box(34, 6, 12, 117, 38, 36, m.bluestone);
  g.box(34, 6, 191, 117, 38, 215, m.bluestone);

  // Cantilevered corbel timber girders (卧木挑梁) & level oak bridge deck at y = 39..41
  for (let gx = 40; gx <= 111; gx += 11) {
    g.box(gx, 36, 18, gx + 3, 38, 209, m.timber);
  }
  g.box(38, 39, 14, 113, 41, 213, m.plank);
  // Approach ramps down to riverbanks
  for (let s = 0; s < 9; s += 1) {
    g.box(46, 14, 8 + s, 105, 16 + s * 3, 14, m.cobble);
    g.box(46, 14, 213, 105, 16 + s * 3, 219 - s, m.cobble);
  }

  // Corridor pillars & curved-backrest benches (美人靠) strictly on outer margins x = 38..48 & 103..113
  // Leaving inner clear walkway x = 50..101 (52 cells = 3.25m wide) completely clear up to y = 84 (2.68m > 2.35m)!
  const roofPlate = 85; // 85 - 41 = 44 cells = 2.75m clear headroom above deck y = 41!
  for (let z = 20; z <= 208; z += 18) {
    g.box(39, 42, z - 1, 42, roofPlate + 10, z + 2, m.timber);
    g.box(109, 42, z - 1, 112, roofPlate + 10, z + 2, m.timber);
    // Overhead transverse tie-beam + king-post truss connecting tie-beam up into pitched gallery roof!
    g.box(38, roofPlate - 2, z - 1, 113, roofPlate, z + 1, m.oak);
    g.box(74, roofPlate + 1, z - 1, 77, roofPlate + 27, z + 1, m.timber);
    strand(g, [[42, roofPlate - 10, z], [50, roofPlate - 2, z]], m.timber, 1);
    strand(g, [[109, roofPlate - 10, z], [101, roofPlate - 2, z]], m.timber, 1);
  }
  g.box(39, roofPlate, 16, 42, roofPlate + 9, 211, m.oak);
  g.box(109, roofPlate, 16, 112, roofPlate + 9, 211, m.oak);
  for (const pz of [93, 134]) {
    g.box(39, roofPlate + 9, pz, 43, 106, pz + 3, m.timber);
    g.box(108, roofPlate + 9, pz, 112, 106, pz + 3, m.timber);
  }
  // Hanging corridor lanterns high along central ridge (y = roofPlate + 2..6, well above 2.0m deck headroom!)
  for (const lz of [56, 114, 172]) {
    g.box(75, roofPlate - 5, lz, 76, roofPlate - 3, lz + 1, 0xffd278, MAT_LAMP);
  }
  // Continuous beauty-backrest benches (美人靠) along both sides
  g.box(42, 42, 22, 47, 48, 205, m.oak);
  g.box(41, 48, 22, 48, 49, 205, m.plank);
  g.box(38, 49, 22, 40, 58, 205, m.birch);
  g.box(104, 42, 22, 109, 48, 205, m.oak);
  g.box(103, 48, 22, 110, 49, 205, m.plank);
  g.box(111, 49, 22, 113, 58, 205, m.birch);

  // Long hipped-gable overhanging grey-tile gallery roof (ridge along Z) + raised central pavilion cupola!
  const cx = 75.5;
  for (let z = 12; z <= 215; z += 1) {
    for (let x = 30; x <= 121; x += 1) {
      const u = Math.abs(x - cx) / 45.5;
      const kick = Math.round(5 * Math.pow(u, 4));
      const h = roofPlate + 2 + Math.round(24 * Math.max(0, 1 - u)) + kick;
      g.box(x, Math.max(roofPlate, h - 2), z, x, h, z, (Math.floor(x / 6) + Math.floor(z / 6)) % 5 === 0 ? m.tileAlt : m.tile);
    }
  }
  // Raised central hexagonal/hipped bridge-pavilion roof tier (z = 92..136, y = 104..132)
  lockRoof(g, {
    x0: 36,
    x1: 115,
    z0: 92,
    z1: 136,
    plate: 104,
    rise: 24,
    hip: true,
    kick: 6,
    cover: m.tile,
    wall: m.timber,
    over: 6,
  });
  lathe(g, 76, 114, [[128, 3], [133, 1.5], [135, 2.5]], m.brass, MAT_METAL);

  return finalizeCivic(id, g, ctx, {
    archetype: 'bridge_aqueduct',
    purpose: 'Twin-pier covered timber gallery bridge with cutwater piers, benches, and elevated 2.75m roof',
    deck: { x0: 50, x1: 101, z0: 20, z1: 207, y: 41 },
    archRiseCells: 4,
    underVoid: { x0: 42, x1: 109, y0: 11, y1: 35, z0: 88, z1: 140 },
  });
}

// 3. Gorge Hemp-Rope Plank Bridge (峡谷绳吊桥)
function buildGorgeRopePlankBridge(id, ctx) {
  const g = grid(148, 126, 236, VS_CIVIC);
  const m = makeCivicPalette({ plank: 0x996d43, thatch: 0xc99c49, riverbed: 0x383d45 });

  // Deep rocky gorge floor & foaming canyon stream linking North & South cliff anchorages
  g.box(8, 0, 8, 139, 5, 227, m.riverbed);
  g.box(12, 6, 46, 135, 8, 189, m.water, MAT_GLASS);
  g.box(54, 8, 50, 83, 8, 185, m.foam, MAT_GLASS);

  // North & South cliff stone anchorages + riveted iron-and-oak suspension portal towers (y up to 118)
  for (const [z0, z1, towerZ] of [[8, 45, 36], [190, 227, 199]]) {
    g.box(12, 6, z0, 135, 48, z1, m.bluestone);
    g.box(24, 46, z0 + 2, 113, 50, z1 - 2, m.roadDeck);
    // Anchor iron capstans behind towers
    for (const ax of [34, 102]) {
      g.box(ax - 5, 50, z0 + 6, ax + 5, 58, z0 + 16, m.quoin);
      g.box(ax - 3, 59, z0 + 8, ax + 3, 64, z0 + 14, m.iron, MAT_METAL);
    }
    // Twin heavy portal towers & crossbeam lintel
    for (const tx of [38, 96]) {
      g.box(tx, 50, towerZ - 3, tx + 5, 112, towerZ + 3, m.timber);
      g.box(tx - 1, 78, towerZ - 4, tx + 6, 81, towerZ + 4, m.iron, MAT_METAL);
      g.box(tx + 1, 113, towerZ - 1, tx + 4, 118, towerZ + 1, m.brass, MAT_METAL);
      g.box(tx + 2, 119, towerZ, tx + 3, 121, towerZ, 0xffd478, MAT_LAMP);
    }
    // High overhead portal cross-beam at y = 104..108 (56 cells = 3.50m above deck -> 100% clear!)
    g.box(34, 104, towerZ - 3, 105, 108, towerZ + 3, m.oak);
  }

  // Suspended catenary oak-plank bridge deck (z = 36..199, x = 44..93)
  const zMid = 117.5;
  let prevY = null;
  const cableLeft = [];
  const cableRight = [];
  const railLeft = [];
  const railRight = [];

  for (let z = 36; z <= 199; z += 1) {
    const u = (z - zMid) / 81.5;
    const dy = 40 + Math.round(10 * u * u); // sags smoothly from y=50 at towers to y=40 at mid-gorge
    const cy = 60 + Math.round(42 * u * u); // main cable sags from y=102 at towers to y=60 at mid-gorge
    const yLo = prevY === null ? dy - 1 : Math.min(prevY - 1, dy - 1);
    const yHi = prevY === null ? dy : Math.max(prevY, dy);

    // Longitudinal bottom rope-cradle beams & transverse oak planks
    g.box(43, yLo, z, 46, yHi + 1, z, m.timber);
    g.box(91, yLo, z, 94, yHi + 1, z, m.timber);
    g.box(45, yLo + 1, z, 92, yHi, z, z % 4 === 0 ? m.oak : m.plank);

    cableLeft.push([41, cy, z]);
    cableRight.push([96, cy, z]);
    railLeft.push([42, dy + 15, z]);
    railRight.push([95, dy + 15, z]);

    // Vertical hemp suspender ropes every 8 cells anchoring main cables & handrails solidly into deck beams
    if ((z - 36) % 8 === 0 || z === 199) {
      strand(g, [[44, dy, z], [42, dy + 15, z], [41, cy, z]], m.thatch, 1);
      strand(g, [[93, dy, z], [95, dy + 15, z], [96, cy, z]], m.thatch, 1);
    }
    prevY = dy;
  }

  // Supercovered thick main cables & handrail ropes anchored into both portal towers & stone capstans
  strand(g, [[34, 62, 20], [40, 102, 36], ...cableLeft, [40, 102, 199], [34, 62, 214]], m.thatch, 1);
  strand(g, [[102, 62, 20], [97, 102, 36], ...cableRight, [97, 102, 199], [102, 62, 214]], m.thatch, 1);
  strand(g, railLeft, m.thatch, 1);
  strand(g, railRight, m.thatch, 1);

  return finalizeCivic(id, g, ctx, {
    archetype: 'bridge_aqueduct',
    purpose: 'Gorge suspension plank bridge with iron-braced portal towers and catenary rope cables',
    deck: { x0: 49, x1: 88, z0: 32, z1: 203, y: 45 },
    archRiseCells: 8,
    underVoid: { x0: 42, x1: 95, y0: 10, y1: 37, z0: 66, z1: 169 },
  });
}

// 4. Red-Brick Twin-Arch Carriage Bridge (红砖双拱桥)
function buildRedbrickTwinArchBridge(id, ctx) {
  const g = grid(168, 116, 244, VS_CIVIC);
  const m = makeCivicPalette({ brick: 0x9e3b2b, cobble: 0x7c746c, granite: 0xcbd3dc });
  stampRiverbedAndBanksZ(g, 8, 159, 8, 235, 42, 201, m);

  // Central pointed cutwater stone pier (分水金刚墙中墩, z = 110..133)
  g.box(28, 6, 110, 139, 44, 133, m.quoin);
  for (let s = 0; s < 12; s += 1) {
    g.box(16 + s, 6, 121 - s, 27 + s, 40, 122 + s, m.granite);
    g.box(140 - s, 6, 121 - s, 151 - s, 40, 122 + s, m.granite);
  }

  // Twin semicircular red-brick vaults (centers z = 76 and z = 167, half-span = 32)
  for (let z = 14; z <= 229; z += 1) {
    const u = Math.abs(z - 121.5) / 108;
    const deckY = 46 + Math.round(5 * Math.max(0, 1 - u * u)); // y = 46..51
    let yStart = 6;
    for (const cZ of [76, 167]) {
      const dz = Math.abs(z - cZ);
      if (dz < 32) {
        const curve = Math.sqrt(Math.max(0, 32 * 32 - dz * dz));
        yStart = 10 + Math.round(curve * 0.96); // rises up to y = 41
      }
    }
    g.box(32, Math.min(deckY - 4, yStart), z, 135, deckY, z, m.brick);
    // Cream-mortar stone belt course & dual-lane carriage cobble roadway
    g.box(31, deckY - 2, z, 136, deckY - 1, z, m.granite);
    g.box(40, deckY, z, 127, deckY, z, m.cobble);
    // Dual recessed wheel-rut tracks along carriage lanes
    for (const rx of [58, 74, 93, 109]) {
      g.box(rx, deckY, z, rx + 2, deckY, z, m.bluestone);
    }
    // Red-brick parapets with bluestone coping slabs at x = 33..37 and x = 130..134
    g.box(33, deckY + 1, z, 37, deckY + 11, z, m.brick);
    g.box(130, deckY + 1, z, 134, deckY + 11, z, m.brick);
    g.box(32, deckY + 12, z, 38, deckY + 13, z, m.bluestoneLight);
    g.box(129, deckY + 12, z, 135, deckY + 13, z, m.bluestoneLight);
  }

  // Cream granite arch rings on East & West facades
  for (const cZ of [76, 167]) {
    for (let z = cZ - 33; z <= cZ + 33; z += 1) {
      const dz = Math.abs(z - cZ);
      const yArch = 10 + Math.round(Math.sqrt(Math.max(0, 33 * 33 - dz * dz)) * 0.95);
      g.box(31, yArch - 2, z, 33, yArch + 2, z, m.granite);
      g.box(134, yArch - 2, z, 136, yArch + 2, z, m.granite);
    }
  }

  // Central pier pedestrian refuge balconies + 4 tall cast-iron highway lamp posts (y up to 108)
  g.box(24, 48, 114, 33, 62, 129, m.quoin);
  g.box(134, 48, 114, 143, 62, 129, m.quoin);
  for (const bz of [18, 225]) {
    stampLanternPillar(g, 35, 48, bz, 58, m, true);
    stampLanternPillar(g, 132, 48, bz, 58, m, false);
  }
  for (let s = 0; s < 10; s += 1) {
    g.box(40, 12, 8 + s, 127, 16 + s * 3, 14, m.cobble);
    g.box(40, 12, 229, 127, 16 + s * 3, 235 - s, m.cobble);
  }

  return finalizeCivic(id, g, ctx, {
    archetype: 'bridge_aqueduct',
    purpose: 'Twin-arch red-brick imperial carriage highway bridge with central cutwater pier',
    deck: { x0: 42, x1: 125, z0: 22, z1: 221, y: 49 },
    archRiseCells: 6,
    underVoid: { x0: 38, x1: 129, y0: 11, y1: 35, z0: 54, z1: 98 },
  });
}

// 5. Forged-Chain Granite Slab Bridge (铁链石板桥)
function buildIronchainSlabBridge(id, ctx) {
  const g = grid(154, 108, 208, VS_CIVIC);
  const m = makeCivicPalette({ granite: 0xc2cad4, quoin: 0x8994a1, roadDeck: 0xa2adb8 });
  stampRiverbedAndBanksZ(g, 8, 145, 8, 199, 40, 167, m);

  // Wing-wall stepped riverbank staircases + central monolithic pier (z = 97..110)
  g.box(30, 6, 14, 123, 38, 40, m.quoin);
  g.box(30, 6, 167, 123, 38, 193, m.quoin);
  g.box(32, 6, 97, 121, 37, 110, m.quoin);
  for (let s = 0; s < 8; s += 1) {
    g.box(12 + s * 2, 10, 18, 29, 14 + s * 3, 34, m.granite);
    g.box(124, 10, 173, 141 - s * 2, 14 + s * 3, 189, m.granite);
  }

  // Underslung forged-iron box girders + thick monolithic granite slab beams with iron dovetail clamps
  for (const gx of [40, 75, 110]) {
    g.box(gx, 35, 36, gx + 3, 37, 171, m.iron, MAT_METAL);
  }
  g.box(38, 38, 16, 115, 41, 191, m.roadDeck);
  for (let sx = 46; sx <= 106; sx += 12) {
    g.box(sx, 41, 18, sx + 1, 41, 189, m.quoin);
    for (const kz of [54, 103, 152]) {
      g.box(sx - 2, 41, kz - 1, sx + 3, 41, kz + 1, m.iron, MAT_METAL);
    }
  }

  // 4 monumental cast-iron & brass corner anchor pylons (y = 42..100) + chain-link swags
  for (const px of [39, 111]) {
    for (const pz of [22, 185]) {
      g.box(px - 2, 42, pz - 2, px + 5, 52, pz + 5, m.granite);
      g.box(px, 53, pz, px + 3, 94, pz + 3, m.iron, MAT_METAL);
      relief(g, px - 1, 56, pz + 4, 5, 10, m.brass);
      lathe(g, px + 1, pz + 1, [[95, 3], [99, 1.5], [101, 2.5]], m.brass, MAT_METAL);
      g.box(px + 1, 102, pz + 1, px + 2, 103, pz + 2, 0xffd478, MAT_LAMP);
    }
    // Intermediate forged-iron chain stanchions & catenary chains
    const stanchionZs = [23, 55, 87, 120, 152, 186];
    for (const sz of stanchionZs) {
      g.box(px, 42, sz, px + 2, 58, sz + 2, m.iron, MAT_METAL);
      g.box(px, 59, sz, px + 2, 60, sz + 2, m.brass, MAT_METAL);
    }
    for (let i = 0; i < stanchionZs.length - 1; i += 1) {
      const za = stanchionZs[i] + 1;
      const zb = stanchionZs[i + 1] + 1;
      const zm = Math.round((za + zb) * 0.5);
      strand(g, [[px + 1, 56, za], [px + 1, 50, zm], [px + 1, 56, zb]], m.iron, 1, MAT_METAL);
      strand(g, [[px + 1, 49, za], [px + 1, 45, zm], [px + 1, 49, zb]], m.iron, 0, MAT_METAL);
    }
    // Upper diagonal suspension stay-chains from corner pylons
    strand(g, [[px + 1, 88, 23], [px + 1, 58, 56]], m.iron, 1, MAT_METAL);
    strand(g, [[px + 1, 88, 186], [px + 1, 58, 153]], m.iron, 1, MAT_METAL);
  }

  for (let s = 0; s < 9; s += 1) {
    g.box(44, 12, 8 + s, 109, 16 + s * 3, 16, m.cobble);
    g.box(44, 12, 191, 109, 16 + s * 3, 199 - s, m.cobble);
  }

  return finalizeCivic(id, g, ctx, {
    archetype: 'bridge_aqueduct',
    purpose: 'Monolithic dovetailed granite slab bridge with cast-iron anchor pylons and chain parapets',
    deck: { x0: 46, x1: 107, z0: 24, z1: 183, y: 41 },
    archRiseCells: 4,
    underVoid: { x0: 42, x1: 111, y0: 11, y1: 34, z0: 46, z1: 93 },
  });
}

// 6. Cliffside Cantilever Timber Trestle (山崖挑栈桥)
function buildCliffCantileverTrestle(id, ctx) {
  const g = grid(162, 142, 214, VS_CIVIC);
  const m = makeCivicPalette({ riverbed: 0x454952, bluestone: 0x5c626b, plank: 0x996d45 });

  // Gorge floor & mountain torrent along East cliff base + sheer tiered West cliff rockface (y = 0..136)
  g.box(10, 0, 8, 151, 5, 205, m.riverbed);
  g.box(68, 6, 12, 146, 9, 201, m.water, MAT_GLASS);
  for (let y = 6; y <= 135; y += 1) {
    const ledge = Math.floor(y / 28) * 3 + Math.round(Math.sin(y * 0.14) * 2);
    const cliffMaxX = Math.max(26, 52 - ledge);
    g.box(10, y, 8, cliffMaxX, y, 205, y % 19 < 3 ? m.moss : m.bluestone);
  }

  // Cantilevered heavy square oak girders mortised deep into cliff + angled knee-brace A-struts
  for (let z = 18; z <= 196; z += 22) {
    g.box(32, 47, z - 1, 128, 50, z + 2, m.timber);
    // Diagonal timber struts from lower cliff footing (x=48, y=14) up to outer beam (x=122, y=47)
    strand(g, [[48, 14, z], [86, 31, z], [122, 47, z]], m.oak, 1);
    strand(g, [[48, 30, z + 1], [92, 47, z + 1]], m.timber, 1);
    // Outer guardrail posts rising to rockfall canopy at y = 94 (42 cells = 2.625m above deck y=52!)
    g.box(124, 51, z - 1, 127, 94, z + 1, m.timber);
    strand(g, [[44, 98, z], [125, 92, z]], m.oak, 1);
  }

  // Thick timber trestle plank roadway at y = 51..52 (x = 50..127, z = 14..199)
  g.box(50, 51, 14, 127, 52, 199, m.plank);
  // Double timber outer guardrail + hanging storm lanterns (strictly at x = 124..132)
  g.box(124, 58, 16, 126, 60, 197, m.oak);
  g.box(124, 65, 16, 126, 67, 197, m.birch);
  for (const lz of [40, 107, 174]) {
    g.box(127, 82, lz, 133, 83, lz + 1, m.iron, MAT_METAL);
    g.box(131, 77, lz - 1, 133, 81, lz + 2, 0xffd278, MAT_LAMP);
  }

  // Slanted slate rockfall canopy high overhead (y = 92..112 -> 40..60 cells = 2.5m..3.75m above deck!)
  for (let x = 36; x <= 132; x += 1) {
    const cy = 112 - Math.round(((x - 36) / 96) * 20);
    g.box(x, cy, 12, x, cy + 2, 201, x % 7 === 0 ? m.tileAlt : m.tile);
  }

  return finalizeCivic(id, g, ctx, {
    archetype: 'bridge_aqueduct',
    purpose: 'Cliffside cantilevered timber trestle road with diagonal A-struts and high rockfall canopy',
    deck: { x0: 56, x1: 120, z0: 18, z1: 195, y: 52 },
    archRiseCells: 4,
    underVoid: { x0: 66, x1: 124, y0: 11, y1: 44, z0: 26, z1: 188 },
  });
}

// 7. Box-Culvert Masonry Causeway (涵洞石路堤)
function buildCulvertStoneCauseway(id, ctx) {
  const g = grid(176, 104, 220, VS_CIVIC);
  const m = makeCivicPalette({ cobble: 0x7b7369, bluestone: 0x586573, quoin: 0x8e99a6 });

  // Floodplain marsh bed & cross-flowing stream channels y = 0..9
  g.box(8, 0, 8, 167, 5, 211, m.riverbed);
  g.box(10, 6, 20, 165, 9, 199, m.water, MAT_GLASS);

  // Battered dry-stone embankment (y = 6..43, stepping inward from x = 24..151 to x = 40..135)
  for (let y = 6; y <= 43; y += 1) {
    const inset = Math.floor((y - 6) * 0.42);
    g.box(24 + inset, y, 14, 151 - inset, y, 205, y < 14 ? m.moss : m.bluestone);
  }
  // Bank revetment timber-and-stone piles along embankment toes
  for (let z = 22; z <= 198; z += 16) {
    g.box(21, 6, z, 24, 22, z + 3, m.timber);
    g.box(151, 6, z, 154, 22, z + 3, m.timber);
  }

  // Wide cobble carriage deck at y = 44 (x = 40..135) + spaced granite wheel-guard bollards
  g.box(40, 44, 14, 135, 44, 205, m.cobble);
  g.box(64, 44, 16, 67, 44, 203, m.roadDeck);
  g.box(108, 44, 16, 111, 44, 203, m.roadDeck);
  for (let z = 20; z <= 200; z += 15) {
    g.box(40, 45, z, 44, 54, z + 3, m.granite);
    g.box(131, 45, z, 135, 54, z + 3, m.granite);
  }

  // Carve TWO wide arched stone flood-relief culverts completely East-to-West through embankment!
  for (const cz of [72, 148]) {
    for (let z = cz - 15; z <= cz + 15; z += 1) {
      const dz = Math.abs(z - cz);
      const archTop = 24 + Math.round(Math.sqrt(Math.max(0, 15 * 15 - dz * dz)) * 0.85); // up to y = 37
      g.clearBox(20, 10, z, 155, archTop, z);
      g.box(28, archTop + 1, z, 32, archTop + 3, z, m.granite);
      g.box(143, archTop + 1, z, 147, archTop + 3, z, m.granite);
    }
    g.box(22, 9, cz - 12, 153, 9, cz + 12, m.foam, MAT_GLASS);
  }

  // Tall stone flood-gauge watch stele & double lantern mast on NW causeway bastion (y up to 99)
  g.box(26, 44, 18, 43, 52, 34, m.quoin);
  stampLanternPillar(g, 34, 52, 26, 46, m, true);
  stampLanternPillar(g, 138, 44, 194, 48, m, false);

  for (let s = 0; s < 10; s += 1) {
    g.box(46, 10, 8 + s, 129, 14 + s * 3, 14, m.cobble);
    g.box(46, 10, 205, 129, 14 + s * 3, 211 - s, m.cobble);
  }

  return finalizeCivic(id, g, ctx, {
    archetype: 'bridge_aqueduct',
    purpose: 'Battered bluestone floodplain causeway pierced by twin arched masonry storm culverts',
    deck: { x0: 47, x1: 128, z0: 20, z1: 199, y: 44 },
    archRiseCells: 4,
    underVoid: { x0: 36, x1: 139, y0: 11, y1: 34, z0: 59, z1: 85 },
  });
}

// 8. Arched Masonry Elevated Aqueduct (高架引水渠)
function buildMasonryElevatedAqueduct(id, ctx) {
  const g = grid(236, 150, 142, VS_CIVIC);
  const m = makeCivicPalette({ brick: 0x9c4230, plaster: 0xe3d8c4, granite: 0xc2cbd4 });

  // Grounded highway plaza & cross-road passing N-S beneath the giant E-W stone aqueduct
  g.box(10, 0, 10, 225, BASE_Y, 131, m.riverbed);
  g.box(14, BASE_Y, 14, 221, BASE_Y, 127, m.cobble);
  g.box(64, BASE_Y, 12, 171, BASE_Y + 1, 129, m.roadDeck);

  // 3 buttressed stone piers along X: [16..44], [104..132], [192..220], z = 40..101
  for (const [px0, px1] of [[16, 44], [104, 132], [192, 220]]) {
    g.box(px0 - 3, BASE_Y + 1, 38, px1 + 3, 28, 103, m.quoin);
    g.box(px0, 29, 41, px1, 96, 100, m.bluestoneLight);
    g.box(px0 - 2, 56, 39, px1 + 2, 59, 102, m.granite);
    g.box(px0 - 2, 93, 39, px1 + 2, 96, 102, m.granite);
  }

  // Twin high semicircular highway arches spanning x = 45..103 and x = 133..191 (crown y = 88)
  for (const [ax0, ax1] of [[45, 103], [133, 191]]) {
    const cx = (ax0 + ax1) * 0.5;
    const hr = (ax1 - ax0) * 0.5;
    for (let x = ax0; x <= ax1; x += 1) {
      const dx = Math.abs(x - cx);
      const archY = 58 + Math.round(Math.sqrt(Math.max(0, hr * hr - dx * dx)) * 0.96);
      g.box(x, archY, 42, x, 96, 99, m.bluestoneLight);
      g.box(x, archY - 2, 41, x, archY + 2, 43, m.granite);
      g.box(x, archY - 2, 98, x, archY + 2, 100, m.granite);
    }
  }

  // Upper rhythmic brick-and-stone arcade tier (y = 97..124)
  g.box(14, 97, 40, 221, 100, 101, m.brick);
  for (let x = 16; x <= 216; x += 20) {
    g.box(x, 101, 42, x + 6, 123, 99, m.quoin);
  }
  for (let x = 14; x <= 221; x += 1) {
    const local = (x - 16) % 20;
    if (local >= 7 && local <= 19) {
      const dx = Math.abs(local - 13);
      const ay = 114 + Math.round(Math.sqrt(Math.max(0, 36 - dx * dx)) * 1.1);
      g.box(x, ay, 42, x, 123, 99, m.brick);
    }
  }

  // Elevated top flume deck & inspection walkway (y = 124..136, open to sky!)
  // Inspection walkway z = 44..63 (y = 128), shallow water channel z = 66..93 (bed y = 126, water y = 129)
  g.box(12, 124, 39, 223, 128, 102, m.granite);
  g.box(14, 128, 44, 221, 128, 64, m.roadDeck);
  g.box(12, 129, 40, 223, 136, 43, m.plaster);
  g.box(12, 129, 98, 223, 136, 101, m.plaster);
  g.box(14, 129, 64, 221, 131, 66, m.quoin);
  g.box(12, 127, 67, 223, 130, 97, m.water, MAT_GLASS);
  strand(g, [[16, 130, 82], [118, 130, 80], [220, 130, 83]], m.foam, 0, MAT_GLASS);

  // End sluice watch-lantern finials rising to y = 146
  stampLanternPillar(g, 18, 129, 42, 16, m, false);
  stampLanternPillar(g, 217, 129, 42, 16, m, false);

  return finalizeCivic(id, g, ctx, {
    archetype: 'bridge_aqueduct',
    purpose: 'Two-tier arched masonry elevated irrigation aqueduct with inspection walkway over highway',
    deck: { x0: 24, x1: 211, z0: 45, z1: 96, y: 129 },
    archRiseCells: 4,
    underVoid: { x0: 48, x1: 100, y0: 14, y1: 78, z0: 32, z1: 109 },
  });
}

// 9. Stream-Driven Timber Waterwheel & Aqueduct Trestle (溪流大水车)
function buildStreamTimberWaterwheel(id, ctx) {
  const g = grid(190, 158, 216, VS_CIVIC);
  const m = makeCivicPalette({ oak: 0x6e4729, plank: 0x996d45, bluestone: 0x566473 });

  // Stream gorge bed & tailrace channel y = 0..10
  g.box(8, 0, 8, 181, 5, 207, m.riverbed);
  g.box(12, 6, 12, 126, 10, 203, m.water, MAT_GLASS);
  g.box(86, 10, 62, 118, 10, 154, m.foam, MAT_GLASS);
  g.box(124, 6, 12, 178, BASE_Y + 2, 203, m.cobble);

  // West Elevated Stone-Arch Millrace Flume & Inspection Bridge (x = 34..84, z = 14..201, deck y = 84)
  for (const [pz0, pz1] of [[14, 42], [96, 120], [173, 201]]) {
    g.box(34, 6, pz0, 84, 82, pz1, m.quoin);
  }
  for (const [az0, az1] of [[43, 95], [121, 172]]) {
    const cz = (az0 + az1) * 0.5;
    const hr = (az1 - az0) * 0.5;
    for (let z = az0; z <= az1; z += 1) {
      const dz = Math.abs(z - cz);
      const ay = 52 + Math.round(Math.sqrt(Math.max(0, hr * hr - dz * dz)) * 0.92);
      g.box(36, ay, z, 82, 82, z, m.bluestone);
    }
  }
  // Open-sky elevated inspection walkway (x = 40..64, y = 84) + flowing water trough (x = 67..80, y = 85)
  g.box(34, 82, 14, 84, 84, 201, m.granite);
  g.box(39, 84, 16, 65, 84, 199, m.plank);
  g.box(35, 85, 16, 37, 94, 199, m.timber);
  g.box(82, 85, 16, 84, 92, 199, m.quoin);
  g.box(68, 84, 16, 81, 87, 199, m.water, MAT_GLASS);
  // Wooden headrace chute pouring water onto top of overshot wheel at z = 104..112
  g.box(82, 134, 102, 108, 137, 114, m.oak);
  g.box(84, 136, 104, 107, 138, 112, m.foam, MAT_GLASS);
  g.box(80, 85, 102, 84, 136, 114, m.timber);

  // Giant 12-Spoke Double-Rimmed Overshot Timber Waterwheel (x = 92..112, hub y = 78, z = 108, radius = 56!)
  const hy = 78;
  const hz = 108;
  const wr = 56; // diameter 112 cells = 7.00m! Spans y = 22..134, z = 52..164!
  // Heavy forged-iron main axle linking West millrace pier through wheel into East stone gear-house
  g.box(80, hy - 3, hz - 3, 136, hy + 3, hz + 3, m.iron, MAT_METAL);

  for (const wx of [93, 110]) {
    for (let dy = -wr; dy <= wr; dy += 1) {
      for (let dz = -wr; dz <= wr; dz += 1) {
        const d = Math.hypot(dy, dz);
        if (d >= wr - 4 && d <= wr) {
          g.box(wx, hy + dy, hz + dz, wx + 2, hy + dy, hz + dz, m.oak);
        } else if (d >= 26 && d <= 29) {
          g.box(wx, hy + dy, hz + dz, wx + 1, hy + dy, hz + dz, m.timber);
        }
      }
    }
    for (let deg = 0; deg < 180; deg += 30) {
      const rad = (deg * Math.PI) / 180;
      const sy = Math.round(Math.sin(rad) * (wr - 2));
      const sz = Math.round(Math.cos(rad) * (wr - 2));
      strand(g, [[wx + 1, hy - sy, hz - sz], [wx + 1, hy + sy, hz + sz]], m.timber, 1);
    }
  }
  // 16 transverse wooden water-bucket paddles bridging the twin rims
  for (let i = 0; i < 16; i += 1) {
    const rad = (i * Math.PI) / 8;
    const py = hy + Math.round(Math.sin(rad) * (wr - 1));
    const pz = hz + Math.round(Math.cos(rad) * (wr - 1));
    g.box(92, py - 1, pz - 1, 113, py + 1, pz + 1, m.plank);
  }

  // East Bank Stone-and-Timber Mill Gearhouse (x = 128..174, z = 72..144, roof apex y = 112)
  g.box(128, BASE_Y + 2, 72, 174, 34, 144, m.quoin);
  g.box(128, 35, 72, 174, 82, 144, m.plaster);
  lockRoof(g, {
    x0: 128,
    x1: 174,
    z0: 72,
    z1: 144,
    plate: 83,
    rise: 24,
    hip: false,
    kick: 4,
    cover: m.tile,
    wall: m.plaster,
    over: 5,
  });
  stampLanternPillar(g, 42, 85, 20, 66, m, true);

  return finalizeCivic(id, g, ctx, {
    archetype: 'bridge_aqueduct',
    purpose: 'Arched stone millrace flume and inspection walkway driving a 7m overshot timber waterwheel',
    deck: { x0: 40, x1: 79, z0: 26, z1: 190, y: 85 },
    archRiseCells: 4,
    underVoid: { x0: 36, x1: 82, y0: 12, y1: 68, z0: 48, z1: 90 },
  });
}

/* ============================================================================
 * A2. 4 Plazas, Pavilions, Archway & Camp (archetype: 'plaza_pavilion_stall')
 * ========================================================================== */

// 10. Crossroad Twin-Post Timber Archway (三岔木牌坊)
function buildForkTwinpostWoodArch(id, ctx) {
  const g = grid(188, 134, 156, VS_CIVIC);
  const m = makeCivicPalette({ silkRed: 0xa82e28, tile: 0x384654, roadDeck: 0x6c7a8c });

  // Grounded 3-way crossroad bluestone plaza (y = 0..12 => world Y = -0.75..0.00m)
  g.box(12, 0, 14, 175, BASE_Y, 141, m.riverbed);
  g.box(16, BASE_Y, 18, 171, BASE_Y, 137, m.cobble);
  // T-fork dressed bluestone main road & east branch road
  g.box(62, BASE_Y, 16, 125, BASE_Y, 139, m.roadDeck);
  g.box(125, BASE_Y, 56, 173, BASE_Y, 98, m.roadDeck);

  // Grand Paifang Archway spanning x = 24..163, z = 68..88 (clear central carriageway x = 66..121, y = 13..70!)
  for (const px of [56, 126]) {
    // Carved granite drum-stone bases (夹杆抱鼓石)
    g.box(px - 3, BASE_Y + 1, 64, px + 8, BASE_Y + 10, 92, m.granite);
    g.ellipsoid(px + 2, BASE_Y + 14, 65, 3, 7, 5, m.granite);
    g.ellipsoid(px + 2, BASE_Y + 14, 91, 3, 7, 5, m.granite);
    // Tall crimson-lacquered main timber pillars rising to y = 94
    g.box(px, BASE_Y + 11, 75, px + 5, 94, 81, m.timber);
  }

  // Flanking lower side-bay screen walls & side columns (x = 26..55 and x = 132..161)
  for (const [wx0, wx1, postX] of [[26, 55, 27], [132, 161, 155]]) {
    g.box(postX, BASE_Y + 1, 74, postX + 4, 68, 82, m.timber);
    g.box(wx0 + 4, BASE_Y + 1, 76, wx1 - 2, 44, 80, m.plaster);
    g.box(wx0 + 4, BASE_Y + 1, 75, wx1 - 2, BASE_Y + 8, 81, m.quoin);
    lockRoof(g, {
      x0: wx0,
      x1: wx1,
      z0: 71,
      z1: 85,
      plate: 68,
      rise: 14,
      hip: true,
      kick: 5,
      cover: m.tile,
      wall: m.timber,
      over: 5,
    });
  }

  // Multi-tier carved lintel beams (额枋), dougong bracket clusters & inscribed gold-rimmed plaque (y = 74..95)
  g.box(52, 74, 75, 135, 78, 81, m.oak);
  g.box(50, 82, 74, 137, 87, 82, m.timber);
  for (let bx = 54; bx <= 132; bx += 11) {
    g.box(bx, 79, 73, bx + 3, 81, 83, m.plank);
    g.box(bx - 1, 88, 71, bx + 4, 93, 85, m.oak);
  }
  // Inscribed black-and-gold highway plaque at center (x = 80..107, y = 79..91)
  g.box(80, 79, 73, 107, 91, 83, m.iron, MAT_METAL);
  relief(g, 81, 80, 84, 25, 10, m.brass);
  relief(g, 81, 80, 72, 25, 10, m.brass);

  // High upturned main Paifang roof (y = 94..124) + brass ridge finials + hanging red-silk lanterns
  lockRoof(g, {
    x0: 48,
    x1: 139,
    z0: 69,
    z1: 87,
    plate: 94,
    rise: 24,
    hip: true,
    kick: 7,
    cover: m.tile,
    wall: m.timber,
    over: 7,
  });
  lathe(g, 94, 78, [[120, 3], [126, 1.5], [128, 2.5]], m.brass, MAT_METAL);
  for (const lx of [66, 121]) {
    g.box(lx, 66, 77, lx + 1, 73, 79, m.silkRed);
    g.box(lx - 1, 61, 76, lx + 2, 65, 80, 0xffcf70, MAT_LAMP);
  }

  // Wayside directional signpost & traveler stone bench on plaza corner
  g.box(32, BASE_Y + 1, 32, 35, BASE_Y + 38, 35, m.timber);
  g.box(35, BASE_Y + 30, 33, 49, BASE_Y + 34, 34, m.plank);
  g.box(142, BASE_Y + 1, 112, 160, BASE_Y + 8, 120, m.granite);

  return finalizeCivic(id, g, ctx, {
    archetype: 'plaza_pavilion_stall',
    purpose: 'Three-way highway crossroad plaza with twin-pillar carved timber Paifang archway',
    deck: { x0: 20, x1: 167, z0: 22, z1: 133, y: BASE_Y },
    clearPassage: { x0: 72, x1: 115, y0: BASE_Y + 1, y1: 58, z0: 52, z1: 104 },
    focalBox: { x0: 48, x1: 139, y0: BASE_Y + 1, y1: 122, z0: 66, z1: 90 },
  });
}

// 11. Thatched Roadside Tea Shed (茅顶歇茶棚)
function buildThatchedRoadsideTeashed(id, ctx) {
  const g = grid(172, 118, 162, VS_CIVIC);
  const m = makeCivicPalette({ thatch: 0xc79a46, cobble: 0x7d7468, silkBlue: 0x284b78 });

  // Grounded roadside bluestone & rammed-earth rest terrace (y = 0..12)
  g.box(12, 0, 12, 159, BASE_Y, 149, m.riverbed);
  g.box(16, BASE_Y, 16, 155, BASE_Y, 145, m.cobble);
  g.box(30, BASE_Y, 28, 134, BASE_Y, 132, m.roadDeck);

  // 6-post open-sided timber tea pavilion (x = 30..134, z = 30..130), eave plate at y = 56 (44 cells = 2.75m above deck!)
  for (const px of [32, 130]) {
    for (const pz of [32, 80, 126]) {
      g.box(px - 1, BASE_Y + 1, pz - 1, px + 4, BASE_Y + 5, pz + 4, m.granite);
      g.box(px, BASE_Y + 6, pz, px + 3, 56, pz + 3, m.timber);
      strand(g, [[px + 1, 46, pz + 1], [px + 1, 55, Math.min(130, pz + 9)]], m.oak, 1);
    }
    g.box(px, 54, 30, px + 3, 56, 130, m.oak);
  }
  g.box(30, 54, 30, 134, 56, 33, m.oak);
  g.box(30, 54, 127, 134, 56, 130, m.oak);

  // Thick layered thatched hip-and-gable roof (y = 57..96) covering >65% of deck
  lockRoof(g, {
    x0: 30,
    x1: 134,
    z0: 30,
    z1: 130,
    plate: 57,
    rise: 34,
    hip: true,
    sag: 3,
    cover: m.thatch,
    wall: m.oak,
    over: 8,
  });

  // West Tea-Stove Bay (x = 36..58, leaving center aisle x = 66..98 100% clear!):
  // Red-brick wind-furnace, glowing embers, tall brick chimney stack (rising to y = 106) & brass tea cauldron
  g.box(38, BASE_Y + 1, 42, 56, BASE_Y + 13, 60, m.brick);
  g.box(44, BASE_Y + 3, 60, 50, BASE_Y + 8, 61, 0xff5e1f, MAT_LAMP);
  lathe(g, 47, 51, [[BASE_Y + 14, 6], [BASE_Y + 21, 7], [BASE_Y + 25, 4]], m.brass, MAT_METAL);
  // Brick stove flue rising cleanly through thatch roof
  g.box(38, BASE_Y + 14, 42, 45, 104, 49, m.brick);
  g.box(37, 103, 41, 46, 105, 50, m.quoin);
  // Celadon herbal tea urn & straw-sandal wooden rack
  lathe(g, 46, 78, [[BASE_Y + 1, 5], [BASE_Y + 9, 7], [BASE_Y + 15, 5]], m.copper, MAT_METAL);
  g.box(38, BASE_Y + 1, 96, 54, BASE_Y + 12, 116, m.plank);

  // East Traveler Tea Seating Bay (x = 104..126): two rustic tables, benches & celadon teacups
  for (const tz of [54, 102]) {
    g.box(108, BASE_Y + 1, tz - 8, 122, BASE_Y + 12, tz + 8, m.plank);
    g.box(102, BASE_Y + 1, tz - 7, 105, BASE_Y + 7, tz + 7, m.oak);
    g.box(125, BASE_Y + 1, tz - 7, 128, BASE_Y + 7, tz + 7, m.oak);
    g.ellipsoid(114, BASE_Y + 13, tz - 3, 2, 1, 2, m.water, MAT_GLASS);
    g.ellipsoid(116, BASE_Y + 13, tz + 3, 2, 1, 2, m.water, MAT_GLASS);
  }

  // Tall roadside bamboo flagpole (y = 13..112) flying indigo "茶" banner
  g.box(144, BASE_Y + 1, 26, 146, 111, 28, m.birch);
  g.box(130, 106, 27, 145, 108, 27, m.birch);
  drape(
    g,
    13,
    26,
    (u, v) => [131 + u, 105 - v, 27 + Math.round(Math.sin((v / 10) * Math.PI) * 1.5)],
    m.silkBlue
  );

  return finalizeCivic(id, g, ctx, {
    archetype: 'plaza_pavilion_stall',
    purpose: 'Open-sided thatched roadside tea shed with clay tea furnace, benches, and indigo pennant',
    deck: { x0: 20, x1: 151, z0: 20, z1: 141, y: BASE_Y },
    clearPassage: { x0: 66, x1: 98, y0: BASE_Y + 1, y1: 52, z0: 32, z1: 128 },
    canopyY: 56,
    focalBox: { x0: 30, x1: 134, y0: BASE_Y + 1, y1: 96, z0: 30, z1: 130 },
  });
}

// 12. Caravan Wagon Campfire Laager (商队围车营)
function buildCaravanCampfireLaager(id, ctx) {
  const g = grid(196, 114, 186, VS_CIVIC);
  const m = makeCivicPalette({ cobble: 0x736b62, silkCream: 0xe6d9be, silkBlue: 0x2d4d78 });

  // Grounded desert/steppe cobble & gravel bivouac circle (y = 0..12)
  g.box(12, 0, 12, 183, BASE_Y, 173, m.riverbed);
  g.box(16, BASE_Y, 16, 179, BASE_Y, 169, m.cobble);
  g.box(46, BASE_Y, 46, 149, BASE_Y, 152, m.roadDeck);

  // Two large full-scale spoked-wheel arched-canvas supply structures enclosing West & East flanks
  for (const [wx0, wx1, cloth] of [[24, 58, m.silkCream], [138, 172, m.silkBlue]]) {
    // 4 spoked iron-rimmed timber wheels resting firmly on ground y = 13
    for (const wz of [56, 116]) {
      for (const sideX of [wx0 - 2, wx1]) {
        for (let dy = 0; dy <= 18; dy += 1) {
          for (let dz = -9; dz <= 9; dz += 1) {
            const d = Math.hypot(dy - 9, dz);
            if (d <= 9.3 && (d >= 7.2 || Math.abs(dy - 9) <= 1 || Math.abs(dz) <= 1)) {
              g.box(sideX, BASE_Y + 1 + dy, wz + dz, sideX + 2, BASE_Y + 1 + dy, wz + dz, d >= 8.2 ? m.iron : m.timber, d >= 8.2 ? MAT_METAL : 1);
            }
          }
        }
      }
      g.box(wx0 - 2, BASE_Y + 9, wz - 1, wx1 + 2, BASE_Y + 11, wz + 1, m.timber);
    }
    // Timber cargo bed & sideboards (y = 22..34)
    g.box(wx0, BASE_Y + 10, 42, wx1, BASE_Y + 22, 130, m.plank);
    g.box(wx0, BASE_Y + 22, 42, wx1, BASE_Y + 24, 130, m.oak);
    // Arched canvas tilt hoops (y = 36..66)
    const wcx = (wx0 + wx1) * 0.5;
    const whr = (wx1 - wx0) * 0.5;
    for (let z = 44; z <= 128; z += 1) {
      for (let x = wx0; x <= wx1; x += 1) {
        const dx = Math.abs(x - wcx);
        const hy = BASE_Y + 24 + Math.round(Math.sqrt(Math.max(0, whr * whr - dx * dx)) * 1.45);
        g.box(x, Math.max(BASE_Y + 24, hy - 2), z, x, hy, z, z % 14 === 0 ? m.timber : cloth);
      }
    }
  }

  // North windbreak cargo-crate wall, hitching rail & tall caravan watch-standard beacon mast (y up to 108)
  g.box(68, BASE_Y + 1, 26, 126, BASE_Y + 18, 44, m.plank);
  g.box(72, BASE_Y + 19, 28, 118, BASE_Y + 30, 42, m.oak);
  g.box(68, BASE_Y + 10, 26, 126, BASE_Y + 11, 44, m.iron, MAT_METAL);
  // Tall timber watch-beacon mast at (128, 34) rising to y = 108
  g.box(126, BASE_Y + 1, 32, 130, 107, 36, m.timber);
  g.box(122, 96, 30, 134, 98, 38, m.oak);
  g.box(125, 99, 32, 131, 105, 36, 0xffd278, MAT_LAMP);
  drape(
    g,
    18,
    24,
    (u, v) => [107 + u, 94 - v, 34 + Math.round(Math.sin((v / 8) * Math.PI) * 1.5)],
    m.silkRed
  );

  // Central stone bonfire ring (x = 86..110, z = 78..102) with blazing embers & iron tripod cauldron
  // Leaving wide South entrance avenue z = 114..164 (51 cells = 3.19m) completely clear!
  lathe(g, 98, 90, [[BASE_Y + 1, 12], [BASE_Y + 6, 11]], m.quoin);
  lathe(g, 98, 90, [[BASE_Y + 3, 8], [BASE_Y + 7, 6]], 0xff5a1f, MAT_LAMP);
  strand(g, [[88, BASE_Y + 1, 82], [98, BASE_Y + 26, 90]], m.iron, 1, MAT_METAL);
  strand(g, [[108, BASE_Y + 1, 82], [98, BASE_Y + 26, 90]], m.iron, 1, MAT_METAL);
  strand(g, [[98, BASE_Y + 1, 100], [98, BASE_Y + 26, 90]], m.iron, 1, MAT_METAL);
  g.box(98, BASE_Y + 16, 90, 98, BASE_Y + 25, 90, m.iron, MAT_METAL);
  lathe(g, 98, 90, [[BASE_Y + 10, 4], [BASE_Y + 14, 5.5], [BASE_Y + 16, 4.5]], m.iron, MAT_METAL);

  return finalizeCivic(id, g, ctx, {
    archetype: 'plaza_pavilion_stall',
    purpose: 'Caravan wagon laager campsite enclosing a stone bonfire tripod cauldron and beacon mast',
    deck: { x0: 20, x1: 175, z0: 20, z1: 165, y: BASE_Y },
    clearPassage: { x0: 74, x1: 121, y0: BASE_Y + 1, y1: 56, z0: 114, z1: 162 },
    focalBox: { x0: 24, x1: 58, y0: BASE_Y + 1, y1: 64, z0: 42, z1: 130 },
  });
}

// 13. Highway Courier Relay Pavilion (换马小驿亭)
function buildHighwayRelayPavilion(id, ctx) {
  const g = grid(180, 128, 168, VS_CIVIC);
  const m = makeCivicPalette({ tile: 0x344656, granite: 0xc2ccd6, roadDeck: 0x6b7a8c });

  // Grounded courtyard & raised 4-step bluestone relay podium (y = 16 => world +0.25m <= 0.75m!)
  g.box(12, 0, 12, 167, BASE_Y, 155, m.riverbed);
  g.box(16, BASE_Y, 16, 163, BASE_Y, 151, m.cobble);
  g.box(24, BASE_Y + 1, 24, 155, BASE_Y + 4, 143, m.roadDeck);
  g.box(24, BASE_Y + 1, 24, 155, BASE_Y + 4, 26, m.granite);
  g.box(24, BASE_Y + 1, 141, 155, BASE_Y + 4, 143, m.granite);
  const podY = BASE_Y + 4; // y = 16

  // 6-pillar Imperial Hip-and-Gable Courier Relay Pavilion (x = 34..145, z = 34..132)
  // Eave plate at y = 62 (62 - 16 = 46 cells = 2.875m >= 2.25m above podium!)
  for (const px of [36, 140]) {
    for (const pz of [36, 82, 128]) {
      g.box(px - 1, podY + 1, pz - 1, px + 4, podY + 6, pz + 4, m.granite);
      g.box(px, podY + 7, pz, px + 3, 62, pz + 3, m.timber);
      strand(g, [[px + 1, 51, pz + 1], [px + 1, 61, Math.min(130, pz + 10)]], m.oak, 1);
    }
    g.box(px, 60, 34, px + 3, 62, 132, m.oak);
    // Low perimeter balustrade benches along East & West sides (leaving N-S center throughway wide open!)
    g.box(px - 1, podY + 1, 42, px + 4, podY + 8, 124, m.oak);
  }
  g.box(34, 60, 34, 145, 62, 37, m.oak);
  g.box(34, 60, 129, 145, 62, 132, m.oak);

  // Double-eave upturned imperial relay roof (lower skirt y = 63..86, upper clerestory & hip roof y = 87..118)
  lockRoof(g, {
    x0: 34,
    x1: 145,
    z0: 34,
    z1: 132,
    plate: 63,
    rise: 22,
    hip: true,
    kick: 6,
    cover: m.tile,
    wall: m.timber,
    over: 8,
  });
  g.box(54, 82, 52, 125, 92, 114, m.timber);
  lockRoof(g, {
    x0: 54,
    x1: 125,
    z0: 52,
    z1: 114,
    plate: 92,
    rise: 22,
    hip: true,
    kick: 6,
    cover: m.tile,
    wall: m.oak,
    over: 6,
  });
  lathe(g, 90, 83, [[116, 3], [122, 1.5], [124, 2.5]], m.brass, MAT_METAL);

  // West bay: courier seal-desk & crimson mail pouches (x = 44..64, keeping center x = 72..108 clear!)
  g.box(46, podY + 1, 66, 62, podY + 13, 98, m.plank);
  g.ellipsoid(54, podY + 16, 76, 4, 3, 5, m.silkRed);
  lathe(g, 54, 90, [[podY + 14, 2], [podY + 18, 1], [podY + 20, 2]], 0xffd072, MAT_LAMP);

  // East bay: carved stone horse-watering trough, hitching bar & hanging bronze courier relay bell
  g.box(118, podY + 1, 64, 134, podY + 10, 102, m.quoin);
  g.box(121, podY + 6, 67, 131, podY + 10, 99, m.water, MAT_GLASS);
  lathe(g, 132, 44, [[46, 5], [52, 3.5], [56, 2]], m.brass, MAT_METAL);
  g.box(132, 57, 44, 132, 61, 44, m.iron, MAT_METAL);

  return finalizeCivic(id, g, ctx, {
    archetype: 'plaza_pavilion_stall',
    purpose: 'Double-eave imperial courier relay pavilion with dispatch desk, horse trough, and alarm bell',
    deck: { x0: 24, x1: 155, z0: 24, z1: 143, y: podY },
    clearPassage: { x0: 72, x1: 107, y0: podY + 1, y1: 58, z0: 36, z1: 130 },
    canopyY: 63,
    focalBox: { x0: 34, x1: 145, y0: podY + 1, y1: 120, z0: 34, z1: 132 },
  });
}

/* ============================================================================
 * A3. 1 Watchtower (archetype: 'tower_belfry_scaffold')
 * ========================================================================== */

// 14. Roadwatch Timber Lookout Tower (守路木望台)
function buildRoadwatchTimberLookout(id, ctx) {
  const g = grid(150, 184, 154, VS_CIVIC);
  const m = makeCivicPalette({ timber: 0x452d1d, oak: 0x734b2e, plank: 0x9c6e46 });

  // Grounded stone bastion courtyard & pass roadway (y = 0..14 => world -0.75..+0.125m)
  g.box(12, 0, 12, 137, BASE_Y + 2, 141, m.riverbed);
  g.box(16, BASE_Y + 2, 16, 133, BASE_Y + 2, 137, m.roadDeck);
  const y0 = BASE_Y + 2; // y = 14 (Platform 0)
  const y1 = 60; // Platform 1: (60 - 14) * 0.0625 = 2.875m >= 2.2m!
  const y2 = 106; // Platform 2: (106 - 60) * 0.0625 = 2.875m >= 2.2m!
  const roofPlate = 144; // (144 - 106) * 0.0625 = 2.375m > 1.8m clear above Platform 2!

  // 4 massive corner stone-footed timber tower legs at x = 36..41 & 108..113, z = 36..41 & 110..115
  // Leaving wide N-S ground highway passage x = 52..97, z = 20..133, y = 15..56 100% unobstructed!
  for (const px of [36, 108]) {
    for (const pz of [36, 110]) {
      g.box(px - 3, y0 + 1, pz - 3, px + 8, y0 + 12, pz + 8, m.quoin);
      g.box(px, y0 + 13, pz, px + 5, roofPlate, pz + 5, m.timber);
    }
    // East & West side X-braces on ground tier & mid tier (never crossing N-S highway passage!)
    strand(g, [[px + 2, y0 + 12, 41], [px + 2, y1 - 2, 110]], m.oak, 1);
    strand(g, [[px + 2, y1 - 2, 41], [px + 2, y0 + 12, 110]], m.oak, 1);
    strand(g, [[px + 2, y1 + 3, 41], [px + 2, y2 - 2, 110]], m.oak, 1);
    strand(g, [[px + 2, y2 - 2, 41], [px + 2, y1 + 3, 110]], m.oak, 1);
  }
  // North & South X-braces ONLY on mid tier (y1..y2) so ground N-S passage stays 100% open!
  for (const pz of [38, 112]) {
    strand(g, [[41, y1 + 3, pz], [108, y2 - 2, pz]], m.oak, 1);
    strand(g, [[108, y1 + 3, pz], [41, y2 - 2, pz]], m.oak, 1);
  }

  // Platform 1 (Mid Patrol Gallery at y = 60, x = 34..115, z = 34..117)
  g.box(34, y1 - 2, 34, 115, y1, 117, m.plank);
  // Perimeter timber parapets strictly on outer ring (outside inner deck [44..104] x [44..106])
  g.box(34, y1 + 1, 34, 115, y1 + 14, 36, m.oak);
  g.box(34, y1 + 1, 115, 115, y1 + 14, 117, m.oak);
  g.box(34, y1 + 1, 34, 36, y1 + 14, 117, m.oak);
  g.box(113, y1 + 1, 34, 115, y1 + 14, 117, m.oak);

  // Platform 2 (Overhanging Top Belfry Lookout Deck at y = 106, x = 30..119, z = 30..121)
  g.box(30, y2 - 2, 30, 119, y2, 121, m.plank);
  g.box(30, y2 + 1, 30, 119, y2 + 15, 32, m.oak);
  g.box(30, y2 + 1, 119, 119, y2 + 15, 121, m.oak);
  g.box(30, y2 + 1, 30, 32, y2 + 15, 121, m.oak);
  g.box(117, y2 + 1, 30, 119, y2 + 15, 121, m.oak);

  // Exterior & upper timber climbing ladders along West outer face (x = 29..33, outside inner platforms!)
  for (const lz of [70, 80]) {
    g.box(29, y0 + 1, lz, 34, y2 + 14, lz + 1, m.timber);
  }
  for (let ry = y0 + 5; ry <= y2 + 4; ry += 5) {
    g.box(29, ry, 71, 31, ry + 1, 79, m.birch);
  }
  g.clearBox(30, y2 + 1, 71, 33, y2 + 15, 79);
  g.clearBox(34, y1 + 1, 71, 37, y1 + 14, 79);

  // Brass alarm gong & iron fire-brazier hung at outer corners of top deck (outside [46..102]!)
  g.box(106, roofPlate - 4, 114, 116, roofPlate - 2, 116, m.timber);
  g.ellipsoid(111, roofPlate - 11, 115, 5, 5, 1, m.brass, MAT_METAL);
  g.box(111, roofPlate - 6, 115, 111, roofPlate - 4, 115, m.iron, MAT_METAL);
  lathe(g, 36, 114, [[y2 + 1, 4], [y2 + 8, 2.5], [y2 + 12, 5]], m.iron, MAT_METAL);
  g.ellipsoid(36, y2 + 14, 114, 3, 2, 3, 0xff6220, MAT_LAMP);

  // Eave tie-beams & overhanging grey-tile hipped watchtower roof + brass finial (y = 144..177)
  g.box(34, roofPlate - 2, 34, 115, roofPlate, 37, m.oak);
  g.box(34, roofPlate - 2, 114, 115, roofPlate, 117, m.oak);
  g.box(34, roofPlate - 2, 34, 37, roofPlate, 117, m.oak);
  g.box(112, roofPlate - 2, 34, 115, roofPlate, 117, m.oak);
  lockRoof(g, {
    x0: 34,
    x1: 115,
    z0: 34,
    z1: 117,
    plate: roofPlate,
    rise: 26,
    hip: true,
    kick: 6,
    cover: m.tile,
    wall: m.timber,
    over: 7,
  });
  lathe(g, 75, 75, [[172, 3], [177, 1.5], [179, 2.5]], m.brass, MAT_METAL);

  return finalizeCivic(id, g, ctx, {
    archetype: 'tower_belfry_scaffold',
    purpose: 'Three-level fortified timber roadwatch tower with ground highway arch, patrol deck, and belfry',
    platforms: [
      { x0: 48, x1: 101, z0: 48, z1: 103, y: y0 },
      { x0: 46, x1: 103, z0: 46, z1: 105, y: y1 },
      { x0: 46, x1: 103, z0: 46, z1: 105, y: y2 },
    ],
    clearPassage: { x0: 54, x1: 95, y0: y0 + 1, y1: y1 - 4, z0: 24, z1: 128 },
  });
}

/* ============================================================================
 * B. 2 Micro-Voxel Garden/Stream Props (small_props_culinary_relics, <= 0.008m, <= 3 DC)
 * ========================================================================== */

// 15. Shallow-Ford Stepping Stones (浅滩汀步桥): ~1.10m x 0.22m x 0.52m at v = 0.0075m (2 DC)
function buildFordSteppingStoneBridge(id, ctx) {
  const g = grid(154, 34, 76, VS_PROP);
  const bed = paintMasonry(0x47525e);
  const stream = paint('glaze', 0x389eb8);
  const stoneTop = paintMasonry(0x8896a6);
  const stoneSide = paintMasonry(0x5e6c7d);
  const moss = paint('thatch', 0x4e7d40);
  const bank = paintMasonry(0x6e675d);
  const wood = paint('timber', 0x543824);
  const rope = paint('thatch', 0xc99c4a);

  // Oval river-cobble stream bed & rippling shallow ford water (y = 0..4)
  for (let z = 4; z <= 71; z += 1) {
    for (let x = 4; x <= 149; x += 1) {
      const nx = (x - 76.5) / 72.5;
      const nz = (z - 37.5) / 33.5;
      if (nx * nx + nz * nz <= 1.0) {
        g.box(x, 0, z, x, 2, z, bed);
        if (x >= 22 && x <= 131) {
          g.set(x, 3, z, stream(x, 3, z));
        } else {
          const bh = 4 + Math.round((Math.abs(x - 76.5) - 52) * 0.18);
          g.box(x, 3, z, x, Math.min(8, bh), z, Math.abs(z - 37.5) > 20 ? moss : bank);
        }
      }
    }
  }

  // 5 staggered hand-dressed bluestone stepping blocks across the ford with foam wakes & moss cushions
  const stones = [
    [34, 34, 11, 8],
    [54, 41, 12, 9],
    [76, 33, 13, 9],
    [98, 42, 12, 8],
    [118, 35, 11, 8],
  ];
  for (const [cx, cz, rx, rz] of stones) {
    // White water-foam wake ring around stone base
    g.ellipsoid(cx, 3, cz, rx + 3, 1, rz + 3, 0xc8f0fa);
    // Stepped dressed bluestone block with chiselled anti-slip top grooves
    g.ellipsoid(cx, 6, cz, rx, 4, rz, stoneSide);
    g.box(cx - rx + 3, 9, cz - rz + 3, cx + rx - 3, 11, cz + rz - 3, stoneTop);
    for (let gx = cx - rx + 5; gx <= cx + rx - 5; gx += 3) {
      g.box(gx, 11, cz - rz + 4, gx, 11, cz + rz - 4, stoneSide);
    }
    // Emerald moss tuft on upstream corner
    g.ellipsoid(cx - rx + 3, 9, cz - rz + 3, 3, 2, 2, moss);
  }

  // River pebbles, swaying reed clusters & carved oak mooring post with coiled rope & warm lantern
  for (const [px, pz] of [[28, 20], [66, 55], [90, 21], [126, 52]]) {
    g.ellipsoid(px, 4, pz, 3, 2, 2, stoneTop);
  }
  for (const [rx, rz] of [[24, 52], [27, 55], [128, 22], [131, 25]]) {
    strand(g, [[rx, 5, rz], [rx + 1, 14, rz + 1], [rx + 3, 21, rz + 2]], moss, 1);
    g.ellipsoid(rx + 3, 22, rz + 2, 1, 3, 1, rope);
  }
  // West bank mooring post & ford lantern (height up to y = 29 => 29 * 0.0075 = 0.2175m)
  lathe(g, 16, 26, [[6, 3.5], [24, 2.5], [26, 3.5]], wood);
  lathe(g, 16, 26, [[13, 3.8], [16, 3.8]], rope);
  g.box(15, 27, 25, 17, 29, 27, 0xffd275, MAT_LAMP);
  g.box(14, 30, 24, 18, 30, 28, stoneSide);

  g.pruneFloatingVoxels({ policy: 'ground' });
  return finish(id, g, ctx);
}

// 16. Carved-Birch Zigzag Footbridge (白桦曲木桥): ~1.12m x 0.31m x 0.55m at v = 0.0075m (2 DC)
function buildBirchCarvedZigzagBridge(id, ctx) {
  const g = grid(156, 46, 78, VS_PROP);
  const bed = paintMasonry(0x414d57);
  const pond = paint('glaze', 0x3293ab);
  const stone = paintMasonry(0x83919e);
  const moss = paint('thatch', 0x4b7c42);
  const darkWood = paint('timber', 0x4f3523);
  const birch = paint('timber', 0xe3d8c4);
  const birchTrim = paint('timber', 0xc4b397);

  // Lotus-pond shallow stream basin & mossy stone abutments at West & East banks (y = 0..6)
  for (let z = 4; z <= 73; z += 1) {
    for (let x = 4; x <= 151; x += 1) {
      const nx = (x - 77.5) / 73.5;
      const nz = (z - 38.5) / 34.5;
      if (nx * nx + nz * nz <= 1.0) {
        g.box(x, 0, z, x, 2, z, bed);
        g.set(x, 3, z, pond(x, 3, z));
      }
    }
  }
  g.box(8, 3, 14, 22, 13, 34, stone);
  g.box(133, 3, 44, 147, 13, 64, stone);

  // Floating lotus lily pads & pink/gold blossoms on pond water
  for (const [lx, lz, bloom] of [[42, 54, 0xe87496], [112, 22, 0xf29bb4], [82, 62, 0xf5ca5c]]) {
    g.ellipsoid(lx, 4, lz, 7, 1, 6, moss);
    g.ellipsoid(lx, 6, lz, 2.5, 2, 2.5, bloom);
  }

  // Three-bend (九曲三折) white-birch plank bridge segments with trestle piers & openwork leaf balustrades
  const segments = [
    { x0: 16, x1: 64, z0: 16, z1: 32 },
    { x0: 52, x1: 104, z0: 28, z1: 50 },
    { x0: 92, x1: 140, z0: 46, z1: 62 },
  ];
  for (const seg of segments) {
    // Trestle piles grounded into pond bed
    for (const px of [seg.x0 + 4, seg.x1 - 5]) {
      for (const pz of [seg.z0 + 2, seg.z1 - 3]) {
        g.box(px, 2, pz, px + 2, 14, pz + 2, darkWood);
      }
      g.box(px, 13, seg.z0, px + 2, 14, seg.z1, darkWood);
    }
    // White-birch plank deck (y = 15..17)
    g.box(seg.x0, 15, seg.z0, seg.x1, 17, seg.z1, birch);
    for (let jx = seg.x0 + 4; jx <= seg.x1 - 4; jx += 5) {
      g.box(jx, 17, seg.z0 + 1, jx, 17, seg.z1 - 1, birchTrim);
    }
  }

  // Perimeter openwork carved white-birch balustrades along outer edges of the 3-bend deck
  for (let z = 15; z <= 63; z += 1) {
    for (let x = 15; x <= 141; x += 1) {
      if (!g.isSolid(x, 17, z)) continue;
      const edge =
        !g.isSolid(x, 17, z - 1) ||
        !g.isSolid(x, 17, z + 1) ||
        (!g.isSolid(x - 1, 17, z) && x > 22) ||
        (!g.isSolid(x + 1, 17, z) && x < 133);
      if (edge) {
        const isPost = (x + z) % 14 === 0;
        const openLattice = !isPost && (x + z) % 3 !== 0;
        g.box(x, 18, z, x, 20, z, birchTrim);
        if (!openLattice) {
          g.box(x, 21, z, x, 25, z, birch);
        }
        g.box(x, 26, z, x, isPost ? 29 : 27, z, isPost ? birchTrim : birch);
      }
    }
  }

  // Two tall corner lantern posts at the zigzag turns suspending glowing firefly lanterns (y up to 41)
  for (const [lx, lz] of [[63, 17], [93, 61]]) {
    g.box(lx - 1, 18, lz - 1, lx + 1, 39, lz + 1, darkWood);
    g.box(lx - 1, 37, lz - 4, lx + 1, 38, lz + 2, darkWood);
    g.box(lx - 1, 33, lz - 4, lx + 1, 36, lz - 2, 0xffd478, MAT_LAMP);
    g.box(lx - 2, 36, lz - 5, lx + 2, 37, lz - 1, stone);
  }

  g.pruneFloatingVoxels({ policy: 'ground' });
  return finish(id, g, ctx);
}

/* ============================================================================
 * Registry & Descriptor Upgrade Hook
 * ========================================================================== */

export const PART1_C10_SPECS = Object.freeze({
  c10_rdw_bluestone_single_arch_bridge: {
    kind: 'civic',
    build: buildBluestoneSingleArchBridge,
    span: [128, 104, 200],
  },
  c10_rdw_twinpier_covered_bridge: {
    kind: 'civic',
    build: buildTwinpierCoveredBridge,
    span: [136, 136, 212],
  },
  c10_rdw_gorge_rope_plank_bridge: {
    kind: 'civic',
    build: buildGorgeRopePlankBridge,
    span: [132, 122, 220],
  },
  c10_rdw_redbrick_twin_arch_bridge: {
    kind: 'civic',
    build: buildRedbrickTwinArchBridge,
    span: [152, 108, 228],
  },
  c10_rdw_ironchain_slab_bridge: {
    kind: 'civic',
    build: buildIronchainSlabBridge,
    span: [138, 104, 192],
  },
  c10_rdw_cliff_cantilever_trestle: {
    kind: 'civic',
    build: buildCliffCantileverTrestle,
    span: [142, 136, 198],
  },
  c10_rdw_culvert_stone_causeway: {
    kind: 'civic',
    build: buildCulvertStoneCauseway,
    span: [160, 100, 204],
  },
  c10_rdw_masonry_elevated_aqueduct: {
    kind: 'civic',
    build: buildMasonryElevatedAqueduct,
    span: [216, 147, 122],
  },
  c10_rdw_stream_timber_waterwheel: {
    kind: 'civic',
    build: buildStreamTimberWaterwheel,
    span: [174, 153, 200],
  },
  c10_rdw_fork_twinpost_wood_arch: {
    kind: 'civic',
    build: buildForkTwinpostWoodArch,
    span: [164, 134, 128],
  },
  c10_rdw_thatched_roadside_teashed: {
    kind: 'civic',
    build: buildThatchedRoadsideTeashed,
    span: [148, 112, 138],
  },
  c10_rdw_caravan_campfire_laager: {
    kind: 'civic',
    build: buildCaravanCampfireLaager,
    span: [172, 108, 162],
  },
  c10_rdw_highway_relay_pavilion: {
    kind: 'civic',
    build: buildHighwayRelayPavilion,
    span: [156, 125, 144],
  },
  c10_rdw_roadwatch_timber_lookout: {
    kind: 'civic',
    build: buildRoadwatchTimberLookout,
    span: [126, 180, 130],
  },
  c10_rdw_ford_stepping_stone_bridge: {
    kind: 'prop',
    build: buildFordSteppingStoneBridge,
    span: [144, 31, 66],
  },
  c10_rdw_birch_carved_zigzag_bridge: {
    kind: 'prop',
    build: buildBirchCarvedZigzagBridge,
    span: [146, 40, 68],
  },
});

export function upgradePart1RoadwayEntry(entry) {
  const cfg = PART1_C10_SPECS[entry.id];
  if (!cfg) return entry;

  if (cfg.kind === 'prop') {
    return upgrade(entry, cfg.build, VS_PROP, cfg.span, {
      allowSubmergedBelowZero: false,
    });
  }

  const shiftY = +(BASE_Y * VS_CIVIC).toFixed(4);
  const upgraded = upgrade(entry, cfg.build, VS_CIVIC, cfg.span, {
    allowSubmergedBelowZero: true,
  });

  const shiftedBounds = Object.freeze({
    min: Object.freeze({
      x: upgraded.bounds.min.x,
      y: -shiftY,
      z: upgraded.bounds.min.z,
    }),
    max: Object.freeze({
      x: upgraded.bounds.max.x,
      y: +(upgraded.bounds.max.y - shiftY).toFixed(5),
      z: upgraded.bounds.max.z,
    }),
  });

  const buildingMeta = entry.buildingMeta
    ? Object.freeze({
        ...entry.buildingMeta,
        voxelSizeMeters: VS_CIVIC,
        colliders: upgraded.colliders,
      })
    : undefined;

  return Object.freeze({
    ...upgraded,
    bounds: shiftedBounds,
    ...(buildingMeta ? { buildingMeta } : {}),
  });
}
