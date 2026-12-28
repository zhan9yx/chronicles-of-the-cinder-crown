/**
 * @file src/content/packs/buildings_civic/regional_monasteries_and_libraries/mon_astral_cliffside_meditation_pavilion.js
 * Astral Cliffside Meditation Pavilion (`highland_windswept_larch`, `neutral_astral_monastic_order`).
 *
 * Sculpted at VS = 0.05m (6.00m W x 6.40m H x 5.60m D -> 120 x 128 x 112 vox):
 * - Stepped octagonal cream-marble & highland slate cliffside terrace with larch tufts & dry stone boulders
 * - Open octagonal colonnade with tapered cream-marble pillars, gilded-bronze lotus capitals,
 *   unobstructed >= 1.45m cardinal archways (1.65m front/rear!), and bronze prayer-wheel colonnade racks
 * - Sweeping double-tier indigo-slate pagoda eaves with upturned gilded corner tips, hanging wind-bells,
 *   exposed warm cedar rafters & lattice clerestory drum
 * - Glowing cerulean celestial hourglass lantern inside gilded bronze meridian arcs beneath the coffered ceiling
 * - Multi-tiered gilded astral spire finial cradling a cerulean star pearl at 6.40m
 *
 * Strict hygiene: zero Three.js imports, canonical semantic materials only, zero static fluids,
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
  clamp,
  drawBeam6,
  drawDryBasin,
  drawLine6,
  fillBox,
  fillCylinder,
  fillEllipsoid,
  finishMonasteryHandle,
  hash2,
  hash3,
  octNorm,
  pinFootprintBounds,
} from './monastery_helpers.js';

export const entryId = 'mon_astral_cliffside_meditation_pavilion';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'highland_windswept_larch';
export const CANONICAL_SUB_BIOME_ID = 'highland_windswept_larch';
export const ATLAS_BELT_ID = 'white_horn_foothills';
export const POLITY_ID = 'neutral_astral_monastic_order';
export const DOOR_CLEAR_WIDTH_M = 1.65; // 33+ vox unobstructed cardinal arch opening

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'plaster',
  'timber',
  'tile',
  'brass',
  'iron',
  'fabric',
  'glass',
  'foliage',
  'emissive_rune',
]);

export const fluidContainers = Object.freeze([]);

function buildGrid() {
  // Exact occupied target bounds: X = 4..123 (120 = 6.00m), Y = 0..127 (128 = 6.40m), Z = 4..115 (112 = 5.60m)
  const g = new VoxelCraftGrid(128, 136, 120, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  const xMin = 4;
  const xMax = 123;
  const zMin = 4;
  const zMax = 115;
  const cx = 64;
  const cz = 60;

  // Orthogonal cause-driven Astral Monastic painters
  const cliffSlateXZ = dressedBlockColor.bind(null);
  const slateBase = (x, y, z) => {
    const n = hash3(x >> 1, y >> 1, z >> 1, 101);
    return n > 0.68 ? 0x626b78 : n > 0.32 ? 0x4c5460 : 0x3a414c;
  };
  const marbleXZ = (x, y, z) => {
    const vein = Math.sin(x * 0.14 + z * 0.11 + Math.sin(z * 0.08) * 1.6) * 0.5 + 0.5;
    const block = dressedBlockColor(x, y, z, {
      baseHex: 0xe6dfd0,
      plane: 'xz',
      blockW: 8,
      blockD: 8,
      mortarHex: 0xb7ae9c,
      variation: 0.05,
      seed: 211,
    });
    return vein > 0.84 ? lerpColorHex(block, 0xc9c2b2, 0.35) : block;
  };
  const marbleXY = (x, y, z) => {
    const vein = Math.sin(x * 0.18 + y * 0.12) * 0.5 + 0.5;
    const block = dressedBlockColor(x, y, z, {
      baseHex: 0xeae4d6,
      plane: 'xy',
      courseH: 6,
      blockW: 10,
      mortarHex: 0xb8af9d,
      variation: 0.05,
      seed: 223,
    });
    return vein > 0.82 ? lerpColorHex(block, 0xc6bfb0, 0.32) : block;
  };
  const marbleZY = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0xe2dcd0,
    plane: 'zy',
    courseH: 6,
    blockW: 10,
    mortarHex: 0xb2a997,
    variation: 0.05,
    seed: 227,
  });
  const lotusPlaster = paint('plaster', 0xf0eadb, { plane: 'xy', variance: 0.04 });
  const cedarFn = paint('timber', 0x6b3e28, { plane: 'xy', plankW: 3, plankLen: 16, variance: 0.07 });
  const indigoSlate = (x, y, z) => {
    const r = Math.hypot(x - cx, z - cz);
    const course = Math.floor(r / 3);
    const ang = Math.floor(((Math.atan2(z - cz, x - cx) + Math.PI) / (Math.PI * 2)) * 48 + (course & 1) * 0.5);
    const h = hash2(ang, course, 307);
    const base = h < 0.34 ? 0x263859 : h < 0.72 ? 0x334b74 : 0x415f8f;
    return shadeColorHex(base, (Math.floor(r) % 3 === 0) ? 0.85 : 1.04);
  };
  const giltBronze = (x, y, z) => {
    const patina = Math.sin(x * 0.16 + y * 0.21 + z * 0.19) * 0.5 + 0.5;
    const base = lerpColorHex(0xae7f2d, 0xebd073, patina * 0.76 + 0.18);
    return patina > 0.93 && y < 48 ? lerpColorHex(base, 0x5f8f88, 0.38) : base;
  };
  const darkIron = paint('metal', 0x2b313b, { variance: 0.06 });
  const ceruleanSilk = (x, y, z) => {
    const fold = Math.sin(x * 0.35 + z * 0.3 + y * 0.2) * 0.5 + 0.5;
    return lerpColorHex(0x1f5682, 0x3b86b8, fold * 0.75 + 0.18);
  };
  const crimsonSilk = (x, y, z) => {
    const fold = Math.sin(x * 0.4 + z * 0.35) * 0.5 + 0.5;
    return lerpColorHex(0x8c2a3a, 0xbf4b57, fold * 0.75 + 0.15);
  };
  const clearGlass = (x, y, z) => lerpColorHex(0x8fd7f2, 0xd8f4ff, 0.45 + 0.4 * Math.sin(y * 0.32 + x * 0.24));
  const ceruleanGlow = (x, y, z) => {
    const p = Math.sin(x * 0.36 + y * 0.42 + z * 0.34) * 0.5 + 0.5;
    return p > 0.65 ? 0xe0fcff : p > 0.28 ? 0x55d8ff : 0x1e8ec9;
  };
  const larchFoliage = (x, y, z) => {
    const h = hash3(x >> 1, y >> 1, z >> 1, 419);
    return h > 0.66 ? 0x587d4b : h > 0.32 ? 0x3d6238 : 0x294626;
  };
  const goldLarchTip = (x, y, z) => {
    const h = hash3(x, y, z, 431);
    return h > 0.62 ? 0x8ea047 : larchFoliage(x, y, z);
  };

  void cliffSlateXZ;

  // ---------------------------------------------------------------------------
  // 1. Stepped Cliffside Slate Retaining Apron & Octagonal Marble Terrace (y = 0..14)
  // ---------------------------------------------------------------------------
  for (let z = zMin; z <= zMax; z += 1) {
    for (let x = xMin; x <= xMax; x += 1) {
      const dx = x - cx;
      const dz = z - cz;
      const rOct = octNorm(dx / 59, dz / 55, 1.0);
      const keepCardinal = (Math.abs(dx) >= 56 && Math.abs(dz) <= 7) || (Math.abs(dz) >= 52 && Math.abs(dx) <= 7);
      if (rOct > 1.0 && !keepCardinal) continue;

      g.set(x, 0, z, slateBase(x, 0, z), 'stone');
      g.set(x, 1, z, slateBase(x, 1, z), 'stone');

      if (rOct > 0.85) {
        // Outer highland slate ledge rim
        const rocky = hash2(x >> 1, z >> 1, 131);
        const h = (dz > 32 && Math.abs(dx) < 22) ? 2 : (rocky > 0.55 ? 4 : 3);
        for (let y = 2; y <= h; y += 1) {
          g.set(x, y, z, y === h && rocky > 0.72 && dz < 28 ? larchFoliage(x, y, z) : slateBase(x, y, z), y === h && rocky > 0.72 && dz < 28 ? 'foliage' : 'stone');
        }
      } else {
        // Lower octagonal slate-and-marble platform (y = 2..8)
        fillBox(g, x, 2, z, x, 7, z, slateBase, 'stone');
        g.set(x, 8, z, rOct > 0.79 ? giltBronze(x, 8, z) : marbleXZ(x, 8, z), rOct > 0.79 ? 'brass' : 'ashlar');
      }
    }
  }
  pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, slateBase, 'stone');

  // Upper octagonal cream-marble sanctuary deck (y = 9..14, topY = 0.75m)
  for (let z = cz - 42; z <= cz + 40; z += 1) {
    for (let x = cx - 44; x <= cx + 44; x += 1) {
      const dx = x - cx;
      const dz = z - cz;
      const rOct = octNorm(dx / 43, dz / 40, 1.0);
      if (rOct > 1.0) continue;
      fillBox(g, x, 9, z, x, 13, z, Math.abs(dx) > Math.abs(dz) ? marbleZY : marbleXY, 'ashlar');
      // Embedded 8-point astral compass star inlay on upper marble deck!
      const ang = Math.atan2(dz, dx);
      const r = Math.hypot(dx, dz);
      const starRay = Math.abs(Math.sin(ang * 4)) < 0.14 && r >= 8 && r <= 30;
      const outerRing = Math.abs(r - 28.5) < 1.35;
      const innerRing = Math.abs(r - 13.0) < 1.35;
      if (starRay && r >= 15 && r <= 26) {
        g.set(x, 14, z, ceruleanGlow(x, 14, z), 'emissive_rune');
      } else if (outerRing || innerRing || starRay || rOct > 0.94) {
        g.set(x, 14, z, giltBronze(x, 14, z), 'brass');
      } else {
        g.set(x, 14, z, marbleXZ(x, 14, z), 'ashlar');
      }
    }
  }

  // Ceremonial front approach stairs (+Z) flanked by low bronze-capped marble balustrades
  for (let step = 0; step < 3; step += 1) {
    const syTop = 5 + step * 3;
    const sz1 = cz + 50 - step * 4;
    fillBox(g, cx - 19, 2, sz1 - 5, cx + 19, syTop, sz1, marbleXZ, 'ashlar');
    fillBox(g, cx - 19, syTop, sz1 - 1, cx + 19, syTop, sz1, giltBronze, 'brass');
  }
  for (const sx of [-1, 1]) {
    const bx = cx + sx * 21;
    fillBox(g, bx - 2, 2, cz + 40, bx + 2, 16, cz + 50, marbleXY, 'ashlar');
    fillBox(g, bx - 2, 16, cz + 39, bx + 2, 18, cz + 51, giltBronze, 'brass');
    // Carved lotus newel finial
    fillBox(g, bx - 2, 18, cz + 48, bx + 2, 24, cz + 51, marbleXY, 'ashlar');
    fillEllipsoid(g, bx, 26, cz + 49, 2.2, 2.2, 2.2, giltBronze, 'brass');
  }

  // Highland windswept larch saplings & mossy cliffside boulders flanking rear corners
  for (const [bx, bz, side] of [[-46, -24, -1], [46, -22, 1], [-45, 22, -1], [45, 22, 1]]) {
    fillEllipsoid(g, cx + bx, 4, cz + bz, 5.5, 4.0, 5.0, slateBase, 'stone');
    fillEllipsoid(g, cx + bx + side * 2, 7, cz + bz, 3.8, 2.0, 3.6, larchFoliage, 'foliage');
    if (bz < 0) {
      // Miniature wind-sculpted larch shrub rising gracefully off corner cliff rock
      drawBeam6(g, cx + bx, 6, cz + bz, cx + bx - side * 2, 22, cz + bz - 1, cedarFn, 'timber', 1, 0, 1);
      fillEllipsoid(g, cx + bx - side * 2, 18, cz + bz, 6.5, 3.2, 5.5, goldLarchTip, 'foliage');
      fillEllipsoid(g, cx + bx - side * 3, 24, cz + bz - 1, 5.0, 2.8, 4.2, goldLarchTip, 'foliage');
      fillEllipsoid(g, cx + bx - side * 2, 29, cz + bz - 1, 3.2, 2.2, 2.8, goldLarchTip, 'foliage');
    }
  }

  // Dry carved marble & gilded bronze meditation incense bowls near front flanking stairs
  for (const sx of [-1, 1]) {
    drawDryBasin(g, cx + sx * 29, 9, cz + 38, 7, 4.2, marbleXY, 'ashlar', giltBronze, 'brass');
  }

  // ---------------------------------------------------------------------------
  // 2. Open Octagonal Colonnade (8 Marble Columns, >= 1.45m Cardinal Arches!)
  // ---------------------------------------------------------------------------
  // Exact column coordinates guaranteeing:
  //   Front/Rear clear X span: (cx+19-2) - (cx-19+2) = 34 vox = 1.70m (>= 1.40m!)
  //   Left/Right clear Z span: (cz+17-2) - (cz-17+2) = 30 vox = 1.50m (>= 1.40m!)
  const cols = [
    { x: cx - 19, z: cz + 33 }, // 0: front-left
    { x: cx + 19, z: cz + 33 }, // 1: front-right
    { x: cx + 35, z: cz + 17 }, // 2: east-front
    { x: cx + 35, z: cz - 17 }, // 3: east-rear
    { x: cx + 19, z: cz - 33 }, // 4: rear-right
    { x: cx - 19, z: cz - 33 }, // 5: rear-left
    { x: cx - 35, z: cz - 17 }, // 6: west-rear
    { x: cx - 35, z: cz + 17 }, // 7: west-front
  ];
  const colTopY = 55;

  for (const c of cols) {
    // Stepped bronze & marble plinth collar
    fillBox(g, c.x - 3, 15, c.z - 3, c.x + 3, 18, c.z + 3, giltBronze, 'brass');
    fillCylinder(g, c.x, c.z, 19, 20, 3.1, marbleXY, 'ashlar');
    // Slightly tapered fluted cream-marble shaft
    for (let y = 21; y <= colTopY - 4; y += 1) {
      const r = y < 38 ? 2.6 : 2.3;
      fillCylinder(g, c.x, c.z, y, y, r, (px, py, pz) => (
        Math.abs(px - c.x) === Math.abs(pz - c.z) ? shadeColorHex(marbleXY(px, py, pz), 0.93) : marbleXY(px, py, pz)
      ), 'ashlar');
    }
    // Gilded bronze neck ring & flared dougong lotus capital
    fillCylinder(g, c.x, c.z, colTopY - 4, colTopY - 3, 3.0, giltBronze, 'brass');
    fillBox(g, c.x - 4, colTopY - 2, c.z - 4, c.x + 4, colTopY, c.z + 4, cedarFn, 'timber');
    fillBox(g, c.x - 5, colTopY + 1, c.z - 5, c.x + 5, colTopY + 3, c.z + 5, giltBronze, 'brass');
  }

  // Ring tie-beams uniting all 8 column capitals + cedar coffered eave ring
  for (let i = 0; i < cols.length; i += 1) {
    const a = cols[i];
    const b = cols[(i + 1) % cols.length];
    drawBeam6(g, a.x, colTopY - 1, a.z, b.x, colTopY - 1, b.z, cedarFn, 'timber', 1, 2, 1);
    drawBeam6(g, a.x, colTopY + 2, a.z, b.x, colTopY + 2, b.z, giltBronze, 'brass', 1, 1, 1);
    // Decorative lotus-spandrel carved cream fascia on cardinal openings (stays above y = 51 -> 1.85m headroom!)
    if (i % 2 === 0) {
      drawBeam6(g, a.x, colTopY - 4, a.z, b.x, colTopY - 4, b.z, lotusPlaster, 'plaster', 1, 2, 1);
    }
  }

  // Diagonal bays (1-2, 3-4, 5-6, 7-0): Carved marble parapet + Gilded Bronze Prayer-Wheel Colonnade!
  const diagBays = [[1, 2], [3, 4], [5, 6], [7, 0]];
  for (const [ia, ib] of diagBays) {
    const a = cols[ia];
    const b = cols[ib];
    // Low marble parapet curb (y = 15..22)
    drawBeam6(g, a.x, 15, a.z, b.x, 15, b.z, marbleXY, 'ashlar', 1, 6, 1);
    drawBeam6(g, a.x, 22, a.z, b.x, 22, b.z, giltBronze, 'brass', 1, 1, 1);
    // Upper iron-and-timber prayer-wheel axle rail (y = 38..40)
    drawBeam6(g, a.x, 38, a.z, b.x, 38, b.z, cedarFn, 'timber', 1, 1, 1);
    drawBeam6(g, a.x, 40, a.z, b.x, 40, b.z, giltBronze, 'brass', 1, 0, 1);

    // Three turned cylindrical gilded-bronze prayer wheels along each diagonal colonnade bay!
    for (let k = 1; k <= 3; k += 1) {
      const t = k / 4;
      const wx = Math.round(a.x + (b.x - a.x) * t);
      const wz = Math.round(a.z + (b.z - a.z) * t);
      // Solid 2-vox forged-iron axle connecting lower parapet to upper rail (6-connected!)
      drawBeam6(g, wx, 22, wz, wx, 39, wz, darkIron, 'iron', 1, 0, 1);
      // Turned ribbed prayer-wheel drum
      fillCylinder(g, wx, wz, 25, 35, 2.3, (px, py, pz) => (
        py === 25 || py === 30 || py === 35
          ? giltBronze(px, py, pz)
          : (py % 2 === 0 ? ceruleanSilk(px, py, pz) : giltBronze(px, py, pz))
      ), 'brass');
      fillCylinder(g, wx, wz, 28, 32, 2.55, (px, py, pz) => (
        py === 30 ? ceruleanGlow(px, py, pz) : giltBronze(px, py, pz)
      ), 'brass');
    }
  }

  // Serene silk meditation cushions tucked neatly near the 4 diagonal prayer-wheel bays
  for (const [qx, qz] of [[-18, -16], [18, -16], [-18, 16], [18, 16]]) {
    fillCylinder(g, cx + qx, cz + qz, 15, 16, 4.2, crimsonSilk, 'fabric');
    fillCylinder(g, cx + qx, cz + qz, 17, 17, 3.4, ceruleanSilk, 'fabric');
    fillBox(g, cx + qx - 1, 17, cz + qz - 1, cx + qx + 1, 18, cz + qz + 1, giltBronze, 'brass');
  }

  // ---------------------------------------------------------------------------
  // 3. Central Glowing Cerulean Celestial Hourglass Lantern (y = 15..57)
  // ---------------------------------------------------------------------------
  // Stepped octagonal marble & gilded-bronze lotus altar plinth
  for (let y = 15; y <= 22; y += 1) {
    const r = y < 18 ? 10.5 : y < 21 ? 8.2 : 9.2;
    for (let dz = -Math.ceil(r); dz <= Math.ceil(r); dz += 1) {
      for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx += 1) {
        if (octNorm(dx, dz, r) > 1.0) continue;
        const isTrim = y === 17 || y >= 21;
        g.set(cx + dx, y, cz + dz, isTrim ? giltBronze(cx + dx, y, cz + dz) : marbleXZ(cx + dx, y, cz + dz), isTrim ? 'brass' : 'ashlar');
      }
    }
  }

  // Twin clear-glass hourglass bulbs (y = 23..47) filled with glowing cerulean astral sand!
  for (let y = 23; y <= 47; y += 1) {
    const waist = Math.abs(y - 35) / 12; // 0 at waist, 1 at base/cap
    const rGlass = 1.65 + Math.pow(waist, 0.72) * 4.4;
    const rSand = Math.max(0, rGlass - 1.15);
    fillCylinder(g, cx, cz, y, y, rGlass, clearGlass, 'glass');
    // Upper bulb drains glowing cerulean sand through narrow luminous waist onto lower mound
    const hasGlow = (y >= 33 && y <= 42 && rSand > 0) || (y >= 24 && y <= 31 && (y < 29 || rSand > 1.2)) || (Math.abs(y - 35) <= 10 && rSand <= 1.25);
    if (hasGlow) {
      fillCylinder(g, cx, cz, y, y, Math.max(1.0, rSand), ceruleanGlow, 'emissive_rune');
    }
  }
  // Hourglass bronze top & waist collars
  fillCylinder(g, cx, cz, 23, 24, 6.8, giltBronze, 'brass');
  fillCylinder(g, cx, cz, 34, 36, 2.5, giltBronze, 'brass');
  fillCylinder(g, cx, cz, 46, 47, 6.8, giltBronze, 'brass');

  // Four 6-connected curved gilded bronze meridian arcs caging the hourglass cleanly floor-to-cap
  for (let aIdx = 0; aIdx < 4; aIdx += 1) {
    const ang = aIdx * (Math.PI * 0.5) + Math.PI * 0.25;
    const ca = Math.cos(ang);
    const sa = Math.sin(ang);
    for (let y = 23; y <= 47; y += 1) {
      const t = (y - 35) / 12;
      const rArc = 7.4 - t * t * 1.1;
      const px = Math.round(cx + ca * rArc);
      const pz = Math.round(cz + sa * rArc);
      fillBox(g, px, y, pz, px + 1, y, pz + 1, giltBronze, 'brass');
    }
    // Bridge meridian top gracefully inward to overhead suspension shaft & halo ring
    drawBeam6(g, cx + ca * 6.3, 47, cz + sa * 6.3, cx, 50, cz, giltBronze, 'brass', 1, 1, 1);
    drawBeam6(g, cx + ca * 6.0, 34, cz + sa * 6.0, cx + ca * 8.2, 34, cz + sa * 8.2, giltBronze, 'brass', 1, 1, 1);
  }
  // Central bronze astrolabe halo ring (2 vox thick!) + solid ceiling hanger into coffered roof beams
  fillCylinder(g, cx, cz, 34, 35, 8.6, giltBronze, 'brass', 7.1);
  drawBeam6(g, cx, 47, cz, cx, 62, cz, darkIron, 'iron', 1, 0, 1);
  // Coffered warm cedar cross-beams uniting hourglass ceiling anchor to all 8 columns
  for (let i = 0; i < 4; i += 1) {
    drawBeam6(g, cols[i].x, 58, cols[i].z, cols[i + 4].x, 58, cols[i + 4].z, cedarFn, 'timber', 1, 2, 1);
  }

  // ---------------------------------------------------------------------------
  // 4. Sweeping Tier 1 Indigo-Slate Pagoda Eaves (y = 54..81)
  // ---------------------------------------------------------------------------
  const t1MaxRx = 52;
  const t1MaxRz = 48;
  const t1MinR = 23;
  // Underside warm cedar rafter deck sealing ceiling smoothly
  for (let z = cz - 39; z <= cz + 39; z += 1) {
    for (let x = cx - 42; x <= cx + 42; x += 1) {
      const rNorm = octNorm((x - cx) / 41, (z - cz) / 38, 1.0);
      if (rNorm <= 1.0 && rNorm >= 0.45) {
        g.set(x, 58, z, cedarFn(x, 58, z), 'timber');
        g.set(x, 59, z, cedarFn(x, 59, z), 'timber');
      }
    }
  }
  // Sweeping concave pagoda roof shell with upturned corner tips!
  for (let dz = -t1MaxRz; dz <= t1MaxRz; dz += 1) {
    for (let dx = -t1MaxRx; dx <= t1MaxRx; dx += 1) {
      const rNorm = octNorm(dx / t1MaxRx, dz / t1MaxRz, 1.0);
      if (rNorm > 1.0 || rNorm < t1MinR / t1MaxRx) continue;
      const t = clamp((rNorm - t1MinR / t1MaxRx) / (1.0 - t1MinR / t1MaxRx), 0, 1);
      // Concave sweep + subtle upturned corner lift at octagon ridges
      const ang = Math.atan2(dz, dx);
      const ridgeFactor = Math.pow(Math.abs(Math.cos(ang * 4 - Math.PI * 0.5)), 4.0);
      const lift = t > 0.66 ? Math.pow((t - 0.66) / 0.34, 1.6) * (3.5 + ridgeFactor * 4.5) : 0;
      const ySurf = Math.round(79 - Math.pow(t, 0.78) * 21 + lift);
      const isHipRib = Math.abs(Math.sin(ang * 4 - Math.PI * 0.5)) < 0.085;
      const isEaveEdge = rNorm > 0.945;
      const px = cx + dx;
      const pz = cz + dz;
      for (let th = 0; th < 3; th += 1) {
        const yy = ySurf - th;
        const isTrim = (isEaveEdge && th === 0) || (isHipRib && th === 0);
        g.set(px, yy, pz, isTrim ? giltBronze(px, yy, pz) : (th === 2 ? cedarFn(px, yy, pz) : indigoSlate(px, yy, pz)), isTrim ? 'brass' : (th === 2 ? 'timber' : 'tile'));
      }
      if (isHipRib) {
        g.set(px, ySurf + 1, pz, giltBronze(px, ySurf + 1, pz), 'brass');
      }
    }
  }
  // 8 Hanging gilded-bronze pagoda eave wind-bells under the upturned corners!
  for (let i = 0; i < 8; i += 1) {
    const a = i * (Math.PI * 0.25) + Math.PI * 0.125;
    const bx = Math.round(cx + Math.cos(a) * 44);
    const bz = Math.round(cz + Math.sin(a) * 41);
    // Anchor solidly upward into the upturned corner underside (y = 66)
    drawBeam6(g, bx, 55, bz, bx, 67, bz, giltBronze, 'brass', 1, 0, 1);
    fillBox(g, bx - 1, 52, bz - 1, bx + 2, 55, bz + 2, giltBronze, 'brass');
    fillBox(g, bx, 50, bz, bx + 1, 51, bz + 1, ceruleanGlow, 'emissive_rune');
  }

  // ---------------------------------------------------------------------------
  // 5. Recessed Clerestory Meditation Drum (y = 75..90)
  // ---------------------------------------------------------------------------
  for (let y = 75; y <= 90; y += 1) {
    for (let dz = -24; dz <= 24; dz += 1) {
      for (let dx = -24; dx <= 24; dx += 1) {
        const rn = octNorm(dx / 23, dz / 21.5, 1.0);
        if (rn > 1.0 || rn < 0.72) continue;
        const isRing = y === 78 || y === 89 || y === 90;
        const ang = Math.atan2(dz, dx);
        const isPilaster = Math.abs(Math.sin(ang * 4 - Math.PI * 0.5)) < 0.11;
        const isVent = !isRing && !isPilaster && y >= 81 && y <= 86 && rn > 0.9;
        if (isVent) {
          g.set(cx + dx, y, cz + dz, ceruleanGlow(cx + dx, y, cz + dz), 'emissive_rune');
        } else if (isRing || isPilaster) {
          g.set(cx + dx, y, cz + dz, giltBronze(cx + dx, y, cz + dz), 'brass');
        } else {
          g.set(cx + dx, y, cz + dz, lotusPlaster(cx + dx, y, cz + dz), 'plaster');
        }
      }
    }
  }
  // Solid inner drum cap floor so roof never shows gaps
  for (let dz = -20; dz <= 20; dz += 1) {
    for (let dx = -21; dx <= 21; dx += 1) {
      if (octNorm(dx / 21, dz / 19.5, 1.0) <= 1.0) {
        g.set(cx + dx, 88, cz + dz, cedarFn(cx + dx, 88, cz + dz), 'timber');
        g.set(cx + dx, 89, cz + dz, cedarFn(cx + dx, 89, cz + dz), 'timber');
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 6. Sweeping Tier 2 Upper Pagoda Roof (y = 85..111)
  // ---------------------------------------------------------------------------
  const t2MaxRx = 35;
  const t2MaxRz = 32;
  for (let dz = -t2MaxRz; dz <= t2MaxRz; dz += 1) {
    for (let dx = -t2MaxRx; dx <= t2MaxRx; dx += 1) {
      const rNorm = octNorm(dx / t2MaxRx, dz / t2MaxRz, 1.0);
      if (rNorm > 1.0) continue;
      const t = clamp(rNorm, 0, 1);
      const ang = Math.atan2(dz, dx);
      const ridgeFactor = Math.pow(Math.abs(Math.cos(ang * 4 - Math.PI * 0.5)), 4.0);
      const lift = t > 0.68 ? Math.pow((t - 0.68) / 0.32, 1.6) * (2.6 + ridgeFactor * 3.8) : 0;
      const ySurf = Math.round(110 - Math.pow(t, 0.80) * 23 + lift);
      const isHipRib = Math.abs(Math.sin(ang * 4 - Math.PI * 0.5)) < 0.11;
      const isEaveEdge = rNorm > 0.92;
      const px = cx + dx;
      const pz = cz + dz;
      for (let th = 0; th < 3; th += 1) {
        const yy = ySurf - th;
        const isTrim = (isEaveEdge && th === 0) || (isHipRib && th === 0);
        g.set(px, yy, pz, isTrim ? giltBronze(px, yy, pz) : (th === 2 ? cedarFn(px, yy, pz) : indigoSlate(px, yy, pz)), isTrim ? 'brass' : (th === 2 ? 'timber' : 'tile'));
      }
      if (isHipRib && rNorm > 0.14) {
        g.set(px, ySurf + 1, pz, giltBronze(px, ySurf + 1, pz), 'brass');
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 7. Crowning Gilded Celestial Lotus Spire & Cerulean Star Pearl (y = 109..127!)
  // ---------------------------------------------------------------------------
  fillCylinder(g, cx, cz, 108, 112, 6.2, giltBronze, 'brass');
  fillCylinder(g, cx, cz, 113, 114, 4.2, giltBronze, 'brass');
  fillCylinder(g, cx, cz, 115, 116, 2.8, giltBronze, 'brass');
  // Thick 2x2 gilded spire shaft reaching exact y = 127 (6.40m!)
  fillBox(g, cx - 1, 116, cz - 1, cx, 126, cz, giltBronze, 'brass');
  fillCylinder(g, cx, cz, 118, 118, 3.3, giltBronze, 'brass');
  fillCylinder(g, cx, cz, 121, 121, 2.4, giltBronze, 'brass');
  // Luminous cerulean star pearl & crisp gilded crown cap at exact y = 127!
  fillBox(g, cx - 1, 123, cz - 1, cx, 125, cz, ceruleanGlow, 'emissive_rune');
  fillBox(g, cx - 1, 126, cz - 1, cx, 127, cz, giltBronze, 'brass');

  return g;
}

export function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_cliff_terrace`,
      minX: -2.9,
      maxX: 2.9,
      minZ: -2.7,
      maxZ: 2.7,
      topY: 0.45,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'stone',
    }),
    Object.freeze({
      id: `span_${entryId}_approach_steps`,
      minX: -0.95,
      maxX: 0.95,
      minZ: 1.9,
      maxZ: 2.55,
      topY: 0.6,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_sanctuary_deck`,
      minX: -1.9,
      maxX: 1.9,
      minZ: -1.8,
      maxZ: 1.8,
      topY: 0.75,
      bottomY: 0.45,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
  ]);
}

export const SURFACE_SPANS = buildSurfaceSpans();

export function buildVisual(ctx = {}) {
  const g = buildGrid();
  return finishMonasteryHandle(entryId, g, ctx, {
    biomeId: BIOME_ID,
    canonicalSubBiomeId: CANONICAL_SUB_BIOME_ID,
    atlasBeltId: ATLAS_BELT_ID,
    polityId: POLITY_ID,
    surfaceSpans: SURFACE_SPANS,
    fluidContainers,
    aoStrength: 1.0,
    heightGroundShade: 0.09,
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
  name: '星界悬崖禅修亭',
  nameEn: 'Astral Cliffside Meditation Pavilion',
  biomeId: BIOME_ID,
  canonicalSubBiomeId: CANONICAL_SUB_BIOME_ID,
  atlasBeltId: ATLAS_BELT_ID,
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
