/**
 * @file src/content/packs/buildings_civic/civicStreetFacilities.js
 * Round C5-07 expansion: 8 high-detail urban fortification and streetscape civic micro-voxel
 * facilities (`c5_civ_*`) sculpted with the 10-layer MagicaVoxel facade relief grammar.
 *
 * Strict hygiene:
 * - Zero Unicode emoji, zero spaced middle-dot strings.
 * - Zero smooth Three.js primitives (100% stepped micro-voxel greedy quad meshes).
 * - Zero top-level geometry/mesh instantiation.
 */

import { PROSPERITY_STATES } from '../../../registry/PolymorphicBaseClasses.js';
import { createCivicLandmarkDescriptor } from './descriptorFactory.js';
import {
  CIVIC_FOUNDATION_VOXELS,
  MAT_MATTE,
  MAT_METAL,
  MAT_EMISSIVE,
  CivicMicroVoxelVolume,
  stampSteppedFoundationPlinth,
  stampMasonryHallShell,
  carveSteppedCivicPortal,
  stampWindowBankZ,
  stampWindowBankX,
  stampSteppedPitchedRoof,
  stampSteppedOctagonalTower,
  stampSteppedOctagonalVault,
  stampStripedAwningZ,
  stampWoodenBench,
  stampCargoCrateCluster,
  stampMerchantHandcart,
} from './voxelMesher.js';

/**
 * 13. Twin-Turret Portcullis Barbican Gatehouse (3F Fortified Complex)
 * Twin crenellated flanking barbican towers + barbican forecourt + raised iron portcullis + >= 2.75m carriage tunnel.
 */
function sculptTwinTurretGatehouse(palette) {
  const vol = new CivicMicroVoxelVolume(72, 74, 66);
  const bVy = CIVIC_FOUNDATION_VOXELS;
  stampSteppedFoundationPlinth(vol, 6, 7, 65, 58, palette);

  // Twin projecting 3-story barbican flanking towers (West x=7..23, East x=48..64)
  for (const tx0 of [7, 48]) {
    const tx1 = tx0 + 16;
    stampMasonryHallShell(vol, tx0, bVy, 12, tx1, bVy + 34, 50, palette, {
      wallThick: 3,
      floorSlabVys: [bVy + 15, bVy + 29],
    });
    // Projecting stone machicolation corbels & crenellated merlons around tower parapets
    vol.box(tx0 - 1, bVy + 34, 11, tx1 + 1, bVy + 35, 51, palette.plinthTrim);
    vol.box(tx0 + 2, bVy + 35, 14, tx1 - 2, bVy + 35, 48, palette.cobbleA);
    for (let vx = tx0 - 1; vx <= tx1 - 1; vx += 6) {
      vol.box(vx, bVy + 36, 11, vx + 2, bVy + 37, 11, palette.wallQuoin);
      vol.box(vx, bVy + 36, 51, vx + 2, bVy + 37, 51, palette.wallQuoin);
    }
    for (let vz = 15; vz <= 46; vz += 7) {
      vol.box(tx0 - 1, bVy + 36, vz, tx0 - 1, bVy + 37, vz + 2, palette.wallQuoin);
      vol.box(tx1 + 1, bVy + 36, vz, tx1 + 1, bVy + 37, vz + 2, palette.wallQuoin);
    }
    // Recessed steep pitched watch-roof atop each barbican turret
    stampSteppedPitchedRoof(vol, tx0 + 2, 16, tx1 - 2, 46, bVy + 36, palette, {
      ridgeAlongZ: true,
      overhang: 1,
      pitchRatio: 0.78,
      chimney: tx0 === 7,
    });
  }

  // Central 3-story winch bridge & portcullis chamber spanning between towers (x=22..49, z=16..46)
  stampMasonryHallShell(vol, 22, bVy, 16, 49, bVy + 29, 46, palette, {
    wallThick: 3,
    useHalfTimber: true,
    floorSlabVys: [bVy + 15, bVy + 29],
  });
  stampSteppedPitchedRoof(vol, 23, 18, 48, 44, bVy + 30, palette, {
    ridgeAlongZ: false,
    overhang: 2,
    pitchRatio: 0.72,
    chimney: false,
  });

  // Outer barbican forecourt screen wall (+Z at z=46..56) forming defensive killing-court
  stampMasonryHallShell(vol, 21, bVy, 46, 50, bVy + 18, 56, palette, {
    wallThick: 2,
    floorSlabVys: [bVy + 15],
  });
  for (let vx = 22; vx <= 48; vx += 6) {
    vol.box(vx, bVy + 19, 56, vx + 2, bVy + 20, 56, palette.wallQuoin);
  }

  // Wide carriage tunnel (>= 2.75m = 11+ voxels clear width, 3.5m = 14 voxels clear height) straight through +Z to -Z
  carveSteppedCivicPortal(vol, '+z', 56, 3, 35, bVy, 6, 14, palette);
  carveSteppedCivicPortal(vol, '+z', 46, 3, 35, bVy, 6, 14, palette, { awning: false, signboard: false });
  carveSteppedCivicPortal(vol, '-z', 16, 3, 35, bVy, 6, 14, palette);
  // Ensure inner barbican courtyard & vaulted carriage roadway between z=14..57 are 100% clear across x=30..41 (3.0m wide)
  vol.box(30, bVy, 14, 41, bVy + 13, 58, 0);

  // Raised wrought-iron portcullis grille & chains suspended ABOVE the 3.5m clear height (vy = bVy + 14..17)
  for (let px = 30; px <= 41; px += 2) {
    vol.box(px, bVy + 14, 56, px, bVy + 17, 56, palette.metalPrimary, MAT_METAL);
    vol.box(px, bVy + 14, 46, px, bVy + 16, 46, palette.metalPrimary, MAT_METAL);
  }
  vol.box(30, bVy + 16, 56, 41, bVy + 16, 56, palette.metalBrass, MAT_METAL);

  // Side garrison portal (+X at x=64, 1.75m clear width)
  carveSteppedCivicPortal(vol, '+x', 64, 3, 31, bVy, 4, 11, palette);

  // Recessed guardroom & winch-hall windows with shutters & flower boxes on upper stories
  stampWindowBankZ(vol, 50, [15, 56], bVy + 6, bVy + 12, palette);
  stampWindowBankZ(vol, 50, [15, 56], bVy + 18, bVy + 25, palette);
  stampWindowBankZ(vol, 46, [27, 44], bVy + 18, bVy + 25, palette);
  stampWindowBankZ(vol, 12, [15, 56], bVy + 6, bVy + 12, palette);
  stampWindowBankZ(vol, 12, [15, 56], bVy + 18, bVy + 25, palette);
  stampWindowBankZ(vol, 16, [27, 44], bVy + 18, bVy + 25, palette);
  stampWindowBankX(vol, 7, [22, 32, 42], bVy + 18, bVy + 25, palette);
  stampWindowBankX(vol, 64, [20, 42], bVy + 18, bVy + 25, palette);

  return { vol, metaSpec: { x0: 7, x1: 64, z0: 12, z1: 56, wallTopVy: bVy + 34, frontDoorX: 35, doorHalfSpan: 7 } };
}

/**
 * Stamps a stepped micro-voxel astronomic clock dial with brass bezel, glowing face, and iron hands.
 */
function stampSteppedClockDialZ(vol, cx, cy, vz, outZ, palette) {
  const dialGlow = palette.state === PROSPERITY_STATES.RUINED ? palette.rubbleStone : palette.sanctumGlow;
  const dialMat = palette.state === PROSPERITY_STATES.RUINED ? MAT_MATTE : MAT_EMISSIVE;
  const handCol = palette.ironSign || palette.metalPrimary;

  for (let dy = -4; dy <= 4; dy += 1) {
    for (let dx = -4; dx <= 4; dx += 1) {
      const manhattan = Math.abs(dx) + Math.abs(dy);
      if (manhattan > 6) continue;
      const isBezel = Math.abs(dx) === 4 || Math.abs(dy) === 4 || manhattan === 6;
      if (isBezel) {
        vol.set(cx + dx, cy + dy, vz + outZ, palette.metalBrass, MAT_METAL);
        vol.set(cx + dx, cy + dy, vz, palette.wallQuoin, MAT_MATTE);
      } else {
        vol.set(cx + dx, cy + dy, vz, dialGlow, dialMat);
        vol.set(cx + dx, cy + dy, vz + outZ, 0);
      }
    }
  }
  // Forged-iron minute hand (+Y) and hour hand (+X) projecting 1 voxel off the recessed dial
  vol.box(cx, cy, vz + outZ, cx, cy + 3, vz + outZ, handCol, MAT_METAL);
  vol.box(cx, cy, vz + outZ, cx + 2, cy, vz + outZ, handCol, MAT_METAL);
}

function stampSteppedClockDialX(vol, vx, cy, cz, outX, palette) {
  const dialGlow = palette.state === PROSPERITY_STATES.RUINED ? palette.rubbleStone : palette.sanctumGlow;
  const dialMat = palette.state === PROSPERITY_STATES.RUINED ? MAT_MATTE : MAT_EMISSIVE;
  const handCol = palette.ironSign || palette.metalPrimary;

  for (let dy = -4; dy <= 4; dy += 1) {
    for (let dz = -4; dz <= 4; dz += 1) {
      const manhattan = Math.abs(dz) + Math.abs(dy);
      if (manhattan > 6) continue;
      const isBezel = Math.abs(dz) === 4 || Math.abs(dy) === 4 || manhattan === 6;
      if (isBezel) {
        vol.set(vx + outX, cy + dy, cz + dz, palette.metalBrass, MAT_METAL);
        vol.set(vx, cy + dy, cz + dz, palette.wallQuoin, MAT_MATTE);
      } else {
        vol.set(vx, cy + dy, cz + dz, dialGlow, dialMat);
        vol.set(vx + outX, cy + dy, cz + dz, 0);
      }
    }
  }
  vol.box(vx + outX, cy, cz, vx + outX, cy + 3, cz, handCol, MAT_METAL);
  vol.box(vx + outX, cy, cz, vx + outX, cy, cz + 2, handCol, MAT_METAL);
}

/**
 * 14. Octagonal Astronomic Carillon Clocktower (4F Civic Landmark Building)
 * Rusticated square 1F base + keeper wing + 4-story octagonal shaft + 4 cardinal stepped clock dials + double eaves & carillon bells.
 */
function sculptCarillonClocktower(palette) {
  const vol = new CivicMicroVoxelVolume(52, 80, 52);
  const bVy = CIVIC_FOUNDATION_VOXELS;
  stampSteppedFoundationPlinth(vol, 7, 7, 45, 44, palette);

  // 1F rusticated square horologist hall + East keeper hearth wing
  stampMasonryHallShell(vol, 11, bVy, 11, 39, bVy + 14, 40, palette, {
    wallThick: 2,
    floorSlabVys: [bVy + 13],
  });
  stampMasonryHallShell(vol, 37, bVy, 14, 45, bVy + 13, 36, palette, {
    wallThick: 2,
    useHalfTimber: true,
  });
  stampSteppedPitchedRoof(vol, 37, 14, 45, 36, bVy + 14, palette, {
    ridgeAlongZ: true,
    overhang: 1,
    pitchRatio: 0.72,
  });

  // Rising 4-story stepped octagonal clock shaft centered at (25, 25)
  stampSteppedOctagonalTower(vol, 25, 25, bVy + 13, bVy + 42, 10, 2, palette, {
    floorSlabVys: [bVy + 26, bVy + 39],
  });

  // Lower overhanging copper-and-timber flying eave skirt (Tier 1 eave above clock dials at bVy + 27)
  stampSteppedOctagonalTower(vol, 25, 25, bVy + 27, bVy + 28, 12, 0, palette, { skipRelief: true });
  for (let d = -10; d <= 10; d += 3) {
    vol.set(25 + d, bVy + 26, 36, palette.timberDark);
    vol.set(25 + d, bVy + 26, 14, palette.timberDark);
    vol.set(36, bVy + 26, 25 + d, palette.timberDark);
    vol.set(14, bVy + 26, 25 + d, palette.timberDark);
  }

  // 4 cardinal stepped astronomic clock dials at 2F-3F clockwork drum (cy = bVy + 20)
  stampSteppedClockDialZ(vol, 25, bVy + 20, 35, 1, palette);
  stampSteppedClockDialZ(vol, 25, bVy + 20, 15, -1, palette);
  stampSteppedClockDialX(vol, 35, bVy + 20, 25, 1, palette);
  stampSteppedClockDialX(vol, 15, bVy + 20, 25, -1, palette);

  // Open 4F carillon bronze-bell gallery (vy = bVy + 31..39)
  vol.box(22, bVy + 31, 14, 28, bVy + 38, 36, 0);
  vol.box(14, bVy + 31, 22, 36, bVy + 38, 28, 0);
  // Solid oak carillon cross-yokes & 3 tiered bronze carillon bells
  vol.box(16, bVy + 38, 25, 34, bVy + 39, 25, palette.timberDark);
  vol.box(25, bVy + 38, 16, 25, bVy + 39, 34, palette.timberDark);
  vol.box(24, bVy + 33, 24, 26, bVy + 37, 26, palette.metalBrass, MAT_METAL);
  vol.box(20, bVy + 35, 25, 21, bVy + 37, 25, palette.metalBrass, MAT_METAL);
  vol.box(29, bVy + 35, 25, 30, bVy + 37, 25, palette.metalBrass, MAT_METAL);

  // Upper overhanging flying eave + ribbed stepped octagonal cupola & weathervane spire
  stampSteppedOctagonalTower(vol, 25, 25, bVy + 42, bVy + 43, 12, 0, palette, { skipRelief: true });
  stampSteppedOctagonalVault(vol, 25, 25, bVy + 44, 11, 13, palette, { finialH: 5 });

  // Portals & recessed shuttered flower-box windows on 1F base
  carveSteppedCivicPortal(vol, '+z', 40, 2, 25, bVy, 4, 11, palette);
  carveSteppedCivicPortal(vol, '+x', 45, 2, 25, bVy, 4, 11, palette);
  stampWindowBankZ(vol, 40, [16, 34], bVy + 4, bVy + 9, palette);
  stampWindowBankZ(vol, 11, [17, 25, 33], bVy + 4, bVy + 9, palette);
  stampWindowBankX(vol, 11, [18, 32], bVy + 4, bVy + 9, palette);
  stampWindowBankX(vol, 45, [18, 32], bVy + 4, bVy + 9, palette);

  return { vol, metaSpec: { x0: 11, x1: 45, z0: 11, z1: 40, wallTopVy: bVy + 41, frontDoorX: 25, doorHalfSpan: 4 } };
}

/**
 * 15. Octagonal Griffin-Basin Fountain Plaza Pavilion (2F Civic Plaza Building)
 * Carved stone octagonal spring fountain basin + water-filter annex + colonnaded drinking pavilion + double eaves.
 */
function sculptFountainPlazaPavilion(palette) {
  const vol = new CivicMicroVoxelVolume(54, 59, 54);
  const bVy = CIVIC_FOUNDATION_VOXELS;
  stampSteppedFoundationPlinth(vol, 7, 7, 46, 46, palette);

  // Colonnaded square-chamfered pavilion shell (x=11..42, z=11..42) with 2F lantern maintenance gallery
  stampMasonryHallShell(vol, 11, bVy, 11, 42, bVy + 15, 42, palette, {
    wallThick: 2,
    useHalfTimber: true,
    floorSlabVys: [bVy + 14],
    atriumWell: true,
    atriumHalfW: 6,
    atriumHalfD: 6,
  });

  // Attached Northwest stone water-filter & steam-pump niche with kiln-brick chimney
  stampMasonryHallShell(vol, 8, bVy, 8, 19, bVy + 17, 19, palette, {
    wallThick: 2,
    floorSlabVys: [bVy + 14],
  });
  stampSteppedPitchedRoof(vol, 8, 8, 19, 19, bVy + 18, palette, {
    ridgeAlongZ: false,
    overhang: 1,
    pitchRatio: 0.72,
  });

  // Open airy pavilion arcade archways on all 4 cardinal sides (2.0m+ clear width) while keeping corner stone piers & balustrades
  carveSteppedCivicPortal(vol, '+z', 42, 2, 27, bVy, 5, 12, palette);
  carveSteppedCivicPortal(vol, '-z', 11, 2, 27, bVy, 5, 12, palette);
  carveSteppedCivicPortal(vol, '+x', 42, 2, 27, bVy, 5, 12, palette);
  carveSteppedCivicPortal(vol, '-x', 11, 2, 27, bVy, 5, 12, palette);

  // Recessed shuttered flower-box windows on pavilion corner bays & filter house
  stampWindowBankZ(vol, 42, [16, 37], bVy + 4, bVy + 10, palette);
  stampWindowBankZ(vol, 11, [37], bVy + 4, bVy + 10, palette);
  stampWindowBankZ(vol, 8, [13], bVy + 4, bVy + 11, palette);
  stampWindowBankX(vol, 42, [16, 37], bVy + 4, bVy + 10, palette);
  stampWindowBankX(vol, 11, [37], bVy + 4, bVy + 10, palette);
  stampWindowBankX(vol, 8, [13], bVy + 4, bVy + 11, palette);

  // Central stepped octagonal carved stone fountain basin & shimmering aqua spring water
  const fx = 27;
  const fz = 27;
  stampSteppedOctagonalTower(vol, fx, fz, bVy, bVy + 2, 6, 1, palette, { skipRelief: true });
  const waterCol = palette.state === PROSPERITY_STATES.RUINED ? palette.mossHex : (palette.waterGlow || palette.glassGlow);
  const waterMat = palette.state === PROSPERITY_STATES.RUINED ? MAT_MATTE : MAT_EMISSIVE;
  for (let dz = -5; dz <= 5; dz += 1) {
    for (let dx = -5; dx <= 5; dx += 1) {
      if (Math.abs(dx) + Math.abs(dz) <= 7) {
        vol.set(fx + dx, bVy + 1, fz + dz, waterCol, waterMat);
      }
    }
  }
  // Central sculpted stone griffin-crest fountain column, brass drinking spigots, and falling water jets
  vol.box(fx - 1, bVy, fz - 1, fx + 1, bVy + 7, fz + 1, palette.plinthTrim);
  vol.box(fx - 2, bVy + 5, fz - 2, fx + 2, bVy + 5, fz + 2, palette.wallQuoin);
  vol.set(fx, bVy + 8, fz, palette.metalBrass, MAT_METAL);
  for (const [sx, sz] of [[2, 0], [-2, 0], [0, 2], [0, -2]]) {
    vol.set(fx + sx, bVy + 4, fz + sz, palette.metalBrass, MAT_METAL);
    if (palette.state !== PROSPERITY_STATES.RUINED) {
      vol.box(fx + sx, bVy + 2, fz + sz, fx + sx, bVy + 3, fz + sz, waterCol, MAT_EMISSIVE);
    }
  }

  // Overhanging pitched pavilion roof with rafter-tail corbels & dormers + crowning octagonal lantern cupola
  stampSteppedPitchedRoof(vol, 11, 11, 42, 42, bVy + 16, palette, {
    ridgeAlongZ: false,
    overhang: 2,
    pitchRatio: 0.56,
    style: 'upturned_eaves',
    chimney: false,
  });
  stampSteppedOctagonalTower(vol, fx, fz, bVy + 23, bVy + 29, 6, 1, palette);
  stampSteppedOctagonalVault(vol, fx, fz, bVy + 30, 7, 8, palette, { finialH: 4 });

  // Flanking plaza wooden benches on front terrace (strictly clear of portals)
  stampWoodenBench(vol, 13, bVy, 44, true, palette);
  stampCargoCrateCluster(vol, 38, bVy, 44, palette);

  return { vol, metaSpec: { x0: 11, x1: 42, z0: 11, z1: 42, wallTopVy: bVy + 15, frontDoorX: 27, doorHalfSpan: 6 } };
}

/**
 * 16. Vaulted Colonnade Striped-Awning Arcade Market (3F Covered Market Complex)
 * 3-story clerestory basilica market hall + flanking vaulted stone colonnades + striped awnings + vendor stalls & handcart.
 */
function sculptArcadeMarket(palette) {
  const vol = new CivicMicroVoxelVolume(72, 67, 64);
  const bVy = CIVIC_FOUNDATION_VOXELS;
  stampSteppedFoundationPlinth(vol, 6, 6, 65, 57, palette);

  // Central high 3-story market nave & guild weight-and-measure clerestory gallery (x=19..52, z=10..53)
  stampMasonryHallShell(vol, 19, bVy, 10, 52, bVy + 28, 53, palette, {
    wallThick: 2,
    useHalfTimber: true,
    floorSlabVys: [bVy + 14, bVy + 27],
    atriumWell: true,
    atriumHalfW: 8,
    atriumHalfD: 12,
  });
  stampSteppedPitchedRoof(vol, 19, 10, 52, 53, bVy + 29, palette, {
    ridgeAlongZ: true,
    overhang: 2,
    pitchRatio: 0.72,
  });

  // Flanking West (x=8..19) & East (x=52..63) vaulted stone-arch colonnade market aisles
  for (const [ax0, ax1] of [[8, 19], [52, 63]]) {
    stampMasonryHallShell(vol, ax0, bVy, 12, ax1, bVy + 14, 51, palette, {
      wallThick: 2,
      floorSlabVys: [bVy + 13],
    });
    // Carve rhythmic open stone-arch colonnade bays along outer street flank (3 bays spaced tightly)
    const outerX = ax0 === 8 ? 8 : 63;
    const innerClear0 = ax0 === 8 ? 7 : 61;
    const innerClear1 = ax0 === 8 ? 10 : 64;
    for (const bayZ of [18, 31, 44]) {
      vol.box(innerClear0, bVy, bayZ - 2, innerClear1, bVy + 9, bayZ + 2, 0);
      vol.box(innerClear0, bVy + 10, bayZ - 1, innerClear1, bVy + 10, bayZ + 1, 0);
      vol.set(outerX, bVy + 11, bayZ, palette.wallQuoin);
    }
    stampSteppedPitchedRoof(vol, ax0, 12, ax1, 51, bVy + 15, palette, {
      ridgeAlongZ: true,
      overhang: 1,
      pitchRatio: 0.65,
      chimney: ax0 === 8,
    });
  }

  // Vibrant striped merchant canvas awnings projecting along +Z and -Z market fronts
  stampStripedAwningZ(vol, 10, 27, bVy + 11, 53, 1, 3, palette);
  stampStripedAwningZ(vol, 44, 61, bVy + 11, 53, 1, 3, palette);
  stampStripedAwningZ(vol, 10, 27, bVy + 11, 10, -1, 3, palette);
  stampStripedAwningZ(vol, 44, 61, bVy + 11, 10, -1, 3, palette);

  // Interior & arcade vendor market stalls stocked with spice crates, produce bins, and brass scales
  const crateCol = palette.crateWood || palette.timberLight;
  for (const sz of [20, 32, 44]) {
    vol.box(22, bVy, sz, 25, bVy + 3, sz + 4, crateCol);
    vol.box(22, bVy + 4, sz + 1, 23, bVy + 4, sz + 2, palette.bloomA);
    vol.set(24, bVy + 4, sz + 3, palette.metalBrass, MAT_METAL);

    vol.box(46, bVy, sz, 49, bVy + 3, sz + 4, crateCol);
    vol.box(47, bVy + 4, sz + 1, 48, bVy + 4, sz + 2, palette.bloomB);
    vol.set(46, bVy + 4, sz + 3, palette.metalBrass, MAT_METAL);
  }

  // Grand through-going vaulted market portals (+Z & -Z, 2.25m clear width) + East portal
  carveSteppedCivicPortal(vol, '+z', 53, 2, 35, bVy, 5, 13, palette);
  carveSteppedCivicPortal(vol, '-z', 10, 2, 35, bVy, 5, 13, palette);
  carveSteppedCivicPortal(vol, '+x', 52, 2, 31, bVy, 4, 11, palette, { awning: false, signboard: false });

  // Upper 2F mezzanine & 3F clerestory recessed shuttered windows with flower boxes
  stampWindowBankZ(vol, 53, [24, 47], bVy + 17, bVy + 23, palette, { halfW: 2 });
  stampWindowBankZ(vol, 10, [24, 47], bVy + 17, bVy + 23, palette, { halfW: 2 });
  stampWindowBankX(vol, 19, [18, 28, 38, 46], bVy + 18, bVy + 24, palette);
  stampWindowBankX(vol, 52, [18, 28, 38, 46], bVy + 18, bVy + 24, palette);

  // Merchant handcart parked on Southeast market apron
  stampMerchantHandcart(vol, 56, bVy, 54, palette);

  return { vol, metaSpec: { x0: 8, x1: 63, z0: 10, z1: 53, wallTopVy: bVy + 28, frontDoorX: 35, doorHalfSpan: 6 } };
}

/**
 * 17. Stone Bridgehead Iron-Grate Customs Guardhouse (2F L_wing Building)
 * Heavy battered stone bridgehead watch-bastion + 2F half-timbered customs ledger house + iron barrier & grate.
 */
function sculptBridgeheadCustoms(palette) {
  const vol = new CivicMicroVoxelVolume(56, 62, 52);
  const bVy = CIVIC_FOUNDATION_VOXELS;
  stampSteppedFoundationPlinth(vol, 7, 7, 48, 44, palette);

  // West L-stem: fortified cut-stone bridgehead watchtower bastion (x=8..25, z=9..40, vy=bVy..bVy+27)
  stampMasonryHallShell(vol, 8, bVy, 9, 25, bVy + 27, 40, palette, {
    wallThick: 2,
    floorSlabVys: [bVy + 13, bVy + 26],
  });
  // Crenellated watchtower stone merlons + pitched guardhouse roof
  for (let vx = 8; vx <= 25; vx += 3) {
    vol.box(vx, bVy + 28, 9, vx + 1, bVy + 29, 9, palette.wallQuoin);
    vol.box(vx, bVy + 28, 40, vx + 1, bVy + 29, 40, palette.wallQuoin);
  }
  stampSteppedPitchedRoof(vol, 10, 11, 23, 38, bVy + 28, palette, {
    ridgeAlongZ: true,
    overhang: 1,
    pitchRatio: 0.78,
    chimney: false,
  });

  // East L-wing: 2-story half-timbered customs tariff & cargo-inspection ledger hall (x=23..47, z=16..42)
  stampMasonryHallShell(vol, 23, bVy, 16, 47, bVy + 20, 42, palette, {
    wallThick: 2,
    useHalfTimber: true,
    floorSlabVys: [bVy + 13],
  });
  stampSteppedPitchedRoof(vol, 23, 16, 47, 42, bVy + 21, palette, {
    ridgeAlongZ: false,
    overhang: 2,
    pitchRatio: 0.74,
  });

  // North (-Z) L-courtyard covered cargo-weighing porch & forged-iron customs inspection grate
  stampStripedAwningZ(vol, 26, 45, bVy + 10, 16, -1, 3, palette);
  for (let gx = 12; gx <= 20; gx += 2) {
    vol.box(gx, bVy + 3, 40, gx, bVy + 9, 41, palette.metalPrimary, MAT_METAL);
  }
  vol.box(11, bVy + 2, 40, 21, bVy + 2, 41, palette.plinthTrim);
  vol.box(11, bVy + 10, 40, 21, bVy + 10, 41, palette.plinthTrim);

  // Raised counterweighted customs toll-barrier arm beside West bastion corner (strictly clear of portals)
  vol.box(9, bVy, 42, 10, bVy + 5, 43, palette.metalPrimary, MAT_METAL);
  vol.box(9, bVy + 5, 42, 10, bVy + 11, 42, palette.bannerMain);
  vol.set(9, bVy + 8, 42, palette.bannerTrim);
  vol.set(9, bVy + 11, 42, palette.metalBrass, MAT_METAL);

  // Main front portal (+Z at z=42, center x=35, 1.75m clear width) & East service portal (+X at x=47)
  carveSteppedCivicPortal(vol, '+z', 42, 2, 35, bVy, 4, 11, palette);
  carveSteppedCivicPortal(vol, '+x', 47, 2, 26, bVy, 4, 11, palette);

  // Recessed shuttered flower-box windows across all 4 facades
  stampWindowBankZ(vol, 42, [27, 43], bVy + 14, bVy + 18, palette);
  stampWindowBankZ(vol, 40, [16], bVy + 16, bVy + 23, palette);
  stampWindowBankZ(vol, 9, [16], bVy + 5, bVy + 11, palette);
  stampWindowBankZ(vol, 9, [16], bVy + 16, bVy + 23, palette);
  stampWindowBankZ(vol, 16, [31, 41], bVy + 4, bVy + 9, palette);
  stampWindowBankZ(vol, 16, [31, 41], bVy + 14, bVy + 18, palette);
  stampWindowBankX(vol, 8, [17, 25, 33], bVy + 5, bVy + 11, palette);
  stampWindowBankX(vol, 8, [17, 33], bVy + 16, bVy + 23, palette);
  stampWindowBankX(vol, 47, [20, 36], bVy + 14, bVy + 18, palette);

  return { vol, metaSpec: { x0: 8, x1: 47, z0: 9, z1: 42, wallTopVy: bVy + 27, frontDoorX: 35, doorHalfSpan: 4 } };
}

/**
 * 18. Masonry Sewer Arch Iron-Sluice Gate Vault (2F Municipal Infrastructure Building)
 * Sunken masonry canal forebay + stepped sewer arch with forged-iron sluice grate & brass winch gears + 2F keeper house.
 */
function sculptSewerSluiceVault(palette) {
  const vol = new CivicMicroVoxelVolume(54, 59, 52);
  const bVy = CIVIC_FOUNDATION_VOXELS;
  stampSteppedFoundationPlinth(vol, 7, 7, 46, 44, palette);

  // Carve sunken stone sewer/canal forebay into West half of upper plinth (vy=7..12), keeping solid vy=0..6 base
  vol.box(9, 7, 11, 22, 12, 39, 0);
  vol.box(9, 7, 11, 10, 12, 39, palette.plinthB);
  vol.box(9, 7, 11, 22, 12, 12, palette.plinthB);
  vol.box(9, 7, 38, 22, 12, 39, palette.plinthB);

  // Shimmering subterranean canal water stream inside sunken forebay (vy = 7..8)
  const canalCol = palette.state === PROSPERITY_STATES.RUINED ? palette.mossHex : (palette.waterGlow || palette.glassGlow);
  const canalMat = palette.state === PROSPERITY_STATES.RUINED ? MAT_MATTE : MAT_EMISSIVE;
  vol.box(11, 7, 13, 22, 8, 37, canalCol, canalMat);

  // Walkable stone maintenance bridge along +Z front across canal mouth (z=38..44, vy=12) + stone parapet
  vol.box(8, 12, 38, 23, 12, 44, palette.cobbleA);
  vol.box(9, bVy, 38, 21, bVy + 2, 38, palette.plinthTrim);
  vol.box(9, bVy, 11, 21, bVy + 2, 11, palette.plinthTrim);
  vol.box(9, bVy, 11, 9, bVy + 2, 38, palette.plinthTrim);

  // East 2-story cut-stone & half-timbered sluice-keeper control vault (x=21..45, z=10..42)
  stampMasonryHallShell(vol, 21, bVy, 10, 45, bVy + 21, 42, palette, {
    wallThick: 2,
    useHalfTimber: true,
    floorSlabVys: [bVy + 13],
  });
  stampSteppedPitchedRoof(vol, 21, 10, 45, 42, bVy + 22, palette, {
    ridgeAlongZ: true,
    overhang: 2,
    pitchRatio: 0.74,
  });

  // Monumental stepped masonry sewer culvert arch on West headwall (x=21..22, z=18..32) + heavy iron sluice grate
  vol.box(20, 9, 17, 22, bVy + 10, 33, palette.wallQuoin);
  vol.box(20, 9, 20, 22, bVy + 6, 30, 0);
  vol.box(20, bVy + 7, 22, 22, bVy + 7, 28, 0);
  // Forged-iron vertical sluice bars + crossbeam + brass worm-gear lifting winches
  for (let sz = 21; sz <= 29; sz += 2) {
    vol.box(20, 8, sz, 20, bVy + 7, sz, palette.metalPrimary, MAT_METAL);
  }
  vol.box(20, bVy + 4, 20, 20, bVy + 4, 30, palette.metalPrimary, MAT_METAL);
  vol.box(19, bVy + 9, 22, 20, bVy + 12, 23, palette.metalBrass, MAT_METAL);
  vol.box(19, bVy + 9, 27, 20, bVy + 12, 28, palette.metalBrass, MAT_METAL);
  vol.box(19, bVy + 11, 21, 20, bVy + 11, 29, palette.metalPrimary, MAT_METAL);

  // Northwest pressure-relief valve turret anchored on canal corner (x=8..14, z=9..15)
  stampSteppedOctagonalTower(vol, 11, 12, bVy, bVy + 16, 3, 1, palette);
  stampSteppedOctagonalVault(vol, 11, 12, bVy + 17, 3, 4, palette, { finialH: 3 });

  // Portals (+Z at center x=33, 1.75m clear width; +X at x=45, 1.75m clear width)
  carveSteppedCivicPortal(vol, '+z', 42, 2, 33, bVy, 4, 11, palette);
  carveSteppedCivicPortal(vol, '+x', 45, 2, 26, bVy, 4, 11, palette);

  // Recessed shuttered flower-box windows across control house
  stampWindowBankZ(vol, 42, [25, 41], bVy + 14, bVy + 19, palette);
  stampWindowBankZ(vol, 10, [27, 33, 39], bVy + 4, bVy + 10, palette);
  stampWindowBankZ(vol, 10, [27, 39], bVy + 14, bVy + 19, palette);
  stampWindowBankX(vol, 21, [14, 36], bVy + 14, bVy + 19, palette);
  stampWindowBankX(vol, 45, [16, 36], bVy + 4, bVy + 10, palette);
  stampWindowBankX(vol, 45, [16, 36], bVy + 14, bVy + 19, palette);

  return { vol, metaSpec: { x0: 9, x1: 45, z0: 10, z1: 42, wallTopVy: bVy + 21, frontDoorX: 33, doorHalfSpan: 4 } };
}

/**
 * 19. Wrought-Iron Truss Merchant Signboard Archway Arcade (2F T_junction Building)
 * Twin 2F half-timbered guild shop piers + transverse 2F skywalk gallery + ornate wrought-iron signboard archway.
 */
function sculptMerchantSignArchway(palette) {
  const vol = new CivicMicroVoxelVolume(58, 62, 52);
  const bVy = CIVIC_FOUNDATION_VOXELS;
  stampSteppedFoundationPlinth(vol, 6, 7, 51, 44, palette);

  // Twin flanking 2-story guild-merchant shop piers (West x=8..22, East x=35..49, z=11..41)
  for (const [px0, px1] of [[8, 22], [35, 49]]) {
    stampMasonryHallShell(vol, px0, bVy, 11, px1, bVy + 22, 41, palette, {
      wallThick: 2,
      useHalfTimber: true,
      floorSlabVys: [bVy + 14],
    });
    stampSteppedPitchedRoof(vol, px0, 11, px1, 41, bVy + 23, palette, {
      ridgeAlongZ: true,
      overhang: 1,
      pitchRatio: 0.76,
      chimney: px0 === 8,
    });
  }

  // Transverse T-junction 2F covered skywalk gallery bridging across the street (x=14..43, z=19..33, vy=bVy+14..bVy+24)
  vol.box(21, bVy + 14, 19, 36, bVy + 15, 33, palette.timberDark);
  stampMasonryHallShell(vol, 20, bVy + 15, 19, 37, bVy + 24, 33, palette, {
    wallThick: 2,
    useHalfTimber: true,
  });
  stampSteppedPitchedRoof(vol, 20, 19, 37, 33, bVy + 25, palette, {
    ridgeAlongZ: false,
    overhang: 2,
    pitchRatio: 0.76,
    chimney: false,
  });

  // Ornate stepped wrought-iron lattice truss archway spanning +Z street front (x=22..35, z=39..41, vy=bVy+14..bVy+23)
  const ironCol = palette.ironSign || palette.metalPrimary;
  vol.box(22, bVy + 14, 40, 35, bVy + 15, 41, ironCol, MAT_METAL);
  vol.box(22, bVy + 19, 40, 35, bVy + 20, 41, ironCol, MAT_METAL);
  for (let tx = 23; tx <= 34; tx += 2) {
    vol.box(tx, bVy + 15, 40, tx, bVy + 19, 40, ironCol, MAT_METAL);
  }
  // Stepped wrought-iron pediment crest atop truss arch
  vol.box(25, bVy + 20, 40, 32, bVy + 22, 41, palette.metalBrass, MAT_METAL);
  vol.box(27, bVy + 22, 40, 30, bVy + 24, 41, palette.metalBrass, MAT_METAL);

  // Three suspended 3D guild trade emblems & warm street lanterns hanging under truss (strictly >= 3.25m = 13 voxels high!)
  for (const [ex, col] of [[25, palette.metalBrass], [28, ironCol], [32, palette.metalBrass]]) {
    vol.set(ex, bVy + 13, 40, col, MAT_METAL);
  }
  const lanternGlow = palette.state === PROSPERITY_STATES.RUINED ? palette.emberGlow : palette.windowGlow;
  vol.set(24, bVy + 13, 41, lanternGlow, MAT_EMISSIVE);
  vol.set(33, bVy + 13, 41, lanternGlow, MAT_EMISSIVE);

  // Striped shopfront awnings on both flanking guild boutiques
  stampStripedAwningZ(vol, 9, 21, bVy + 10, 41, 1, 2, palette);
  stampStripedAwningZ(vol, 36, 48, bVy + 10, 41, 1, 2, palette);

  // Ensure central street thoroughfare (x=23..34 = 12 voxels = 3.0m wide, vy=bVy..bVy+12 = 3.25m high) is 100% open +Z to -Z
  vol.box(23, bVy, 9, 34, bVy + 12, 43, 0);
  carveSteppedCivicPortal(vol, '+x', 49, 2, 26, bVy, 4, 11, palette);

  // Recessed shopfront vitrines & upper shuttered flower-box casement windows
  stampWindowBankZ(vol, 41, [15, 42], bVy + 3, bVy + 8, palette, { halfW: 2 });
  stampWindowBankZ(vol, 41, [15, 42], bVy + 16, bVy + 20, palette, { halfW: 2 });
  stampWindowBankZ(vol, 33, [25, 32], bVy + 17, bVy + 22, palette);
  stampWindowBankZ(vol, 19, [25, 32], bVy + 17, bVy + 22, palette);
  stampWindowBankZ(vol, 11, [15, 42], bVy + 4, bVy + 10, palette, { halfW: 2 });
  stampWindowBankZ(vol, 11, [15, 42], bVy + 16, bVy + 20, palette, { halfW: 2 });
  stampWindowBankX(vol, 8, [18, 27, 35], bVy + 4, bVy + 10, palette);
  stampWindowBankX(vol, 8, [18, 35], bVy + 16, bVy + 20, palette);
  stampWindowBankX(vol, 49, [16, 36], bVy + 16, bVy + 20, palette);

  return { vol, metaSpec: { x0: 8, x1: 49, z0: 11, z1: 41, wallTopVy: bVy + 22, frontDoorX: 28, doorHalfSpan: 6 } };
}

/**
 * 20. Copper-Eave Municipal Bulletin and Newsstand Kiosk (2F Streetscape Civic Pavilion)
 * 2F octagonal-trimmed newsstand & town-crier loft + upturned copper flying eaves + streetlamp post & twin oak benches.
 */
function sculptMunicipalBulletinKiosk(palette) {
  const vol = new CivicMicroVoxelVolume(50, 57, 48);
  const bVy = CIVIC_FOUNDATION_VOXELS;
  stampSteppedFoundationPlinth(vol, 7, 7, 42, 40, palette);

  // Main 2-story municipal gazette & edict pavilion (x=11..35, z=10..36)
  stampMasonryHallShell(vol, 11, bVy, 10, 35, bVy + 20, 36, palette, {
    wallThick: 2,
    useHalfTimber: true,
    floorSlabVys: [bVy + 13],
  });

  // Lower 1F overhanging copper reading-eave skirt with exposed timber brackets around pavilion
  vol.box(9, bVy + 12, 8, 37, bVy + 12, 38, palette.roofAccent);
  for (let vx = 11; vx <= 35; vx += 3) {
    vol.set(vx, bVy + 11, 9, palette.timberDark);
    vol.set(vx, bVy + 11, 37, palette.timberDark);
  }
  // Restore interior void inside 1F ceiling after skirt stamp
  vol.box(13, bVy, 12, 33, bVy + 12, 34, 0);

  // Upper 2F upturned verdigris-copper flying-eave roof + dovecote dormer + stove brick chimney + brass bell finial
  const topRoofVy = stampSteppedPitchedRoof(vol, 11, 10, 35, 36, bVy + 21, palette, {
    ridgeAlongZ: false,
    overhang: 2,
    pitchRatio: 0.74,
    style: 'upturned_eaves',
  });
  vol.box(22, topRoofVy, 22, 24, Math.min(vol.sy - 3, topRoofVy + 3), 24, palette.metalBrass, MAT_METAL);

  // Exterior recessed royal-edict & guild-bulletin glazed notice boards along West & Front walls
  for (const bx of [15, 31]) {
    vol.box(bx - 1, bVy + 3, 37, bx + 1, bVy + 8, 37, palette.timberDark);
    vol.box(bx - 1, bVy + 4, 37, bx + 1, bVy + 7, 37, palette.bannerTrim);
    vol.set(bx, bVy + 6, 37, palette.bannerMain);
  }

  // Tall forged-iron municipal streetlamp post & glowing glass lantern cage on East plaza terrace (x=40, z=36)
  const ironCol = palette.ironSign || palette.metalPrimary;
  const lampGlow = palette.state === PROSPERITY_STATES.RUINED ? palette.emberGlow : palette.windowGlow;
  vol.box(39, bVy, 35, 41, bVy + 1, 37, palette.plinthTrim);
  vol.box(40, bVy + 2, 36, 40, bVy + 14, 36, ironCol, MAT_METAL);
  vol.box(39, bVy + 13, 36, 41, bVy + 13, 36, ironCol, MAT_METAL);
  vol.box(40, bVy + 14, 36, 40, bVy + 16, 36, lampGlow, MAT_EMISSIVE);
  vol.set(40, bVy + 17, 36, palette.metalBrass, MAT_METAL);

  // Twin carved oak reading benches & bundled newspaper crate cluster on plaza apron
  stampWoodenBench(vol, 39, bVy, 28, false, palette);
  stampWoodenBench(vol, 12, bVy, 39, true, palette);
  stampCargoCrateCluster(vol, 38, bVy, 14, palette);

  // Portals (+Z at center x=23, 1.75m clear width; +X at x=35, 1.75m clear width)
  carveSteppedCivicPortal(vol, '+z', 36, 2, 23, bVy, 4, 11, palette);
  carveSteppedCivicPortal(vol, '+x', 35, 2, 23, bVy, 4, 11, palette);

  // Recessed glazed newsstand counter windows & 2F shuttered flower-box windows across all 4 facades
  stampWindowBankZ(vol, 36, [16, 30], bVy + 14, bVy + 18, palette);
  stampWindowBankZ(vol, 10, [16, 23, 30], bVy + 4, bVy + 9, palette);
  stampWindowBankZ(vol, 10, [17, 29], bVy + 14, bVy + 18, palette);
  stampWindowBankX(vol, 11, [16, 23, 30], bVy + 4, bVy + 9, palette);
  stampWindowBankX(vol, 11, [17, 29], bVy + 14, bVy + 18, palette);
  stampWindowBankX(vol, 35, [15, 31], bVy + 14, bVy + 18, palette);

  return { vol, metaSpec: { x0: 11, x1: 35, z0: 10, z1: 36, wallTopVy: bVy + 20, frontDoorX: 23, doorHalfSpan: 4 } };
}

/* ============================================================================
 * 8 Round C5-07 Streetscape & Fortification Civic Blueprint Specifications
 * ========================================================================== */

const CIVIC_STREET_FACILITY_SPECS = [
  {
    ownerNum: 513,
    id: 'c5_civ_twin_turret_portcullis_gatehouse',
    name: '双阙雉堞铁闸瓮城城门楼',
    nameEn: 'Twin-Turret Portcullis Barbican Gatehouse',
    lore: '扼守王都与铁荆边镇干道的双阙瓮城城门楼，两翼耸立三层挑出堞口角楼，瓮城内外双重石拱悬吊黑铁千斤闸齿，中央宽阔车马券洞可容重装商队与铁骑并行通过。',
    category: 'complex',
    baseClass: 'ArchitecturalComplexBase',
    polityId: 'marches_ironthorn',
    buildingRole: 'portcullis_barbican_gatehouse',
    tags: ['civic', 'fortification', 'gatehouse', 'barbican', 'portcullis', 'twin_turret', 'carriage_arch'],
    halfW: 9.0,
    halfD: 8.25,
    wallHeightM: 8.75,
    maxTopY: 15.25,
    stories: 3,
    floorElevationsM: [0, 3.75, 7.25],
    doorClearWidthM: 2.75,
    doorClearHeightM: 3.5,
    throughPassage: true,
    declaredPrimitives: 520,
    declaredVertices: 18000,
    sculptFn: sculptTwinTurretGatehouse,
    sockets: [
      { roleKey: 'toll_customs_post', floorId: 0, floorY: 0, actionId: 'inspect_city_gate_pass', cx: -2.2, cz: 3.5, dz: 1.1 },
      { roleKey: 'gate_winch_capstan', floorId: 1, floorY: 3.75, actionId: 'hoist_iron_portcullis', cx: 0, cz: 1.2, dz: 1.0 },
      { roleKey: 'battlement_watch_horn', floorId: 2, floorY: 7.25, actionId: 'sound_gatehouse_watch_horn', cx: -5.4, cz: 2.8, dz: -1.0 },
    ],
  },
  {
    ownerNum: 514,
    id: 'c5_civ_carillon_astronomic_clocktower',
    name: '八角阶梯表盘重檐铜钟报时塔',
    nameEn: 'Octagonal Astronomic Carillon Clocktower',
    lore: '市政广场核心的四层八角重檐天文报时钟塔，四向镶嵌阶梯黄铜刻度星象大表盘与锻铁双针，顶层敞轩悬吊三联编钟组，每逢整点与潮汐交汇鸣响清越铜音。',
    category: 'building',
    baseClass: 'ArchitecturalBuildingBase',
    polityId: 'neutral_clockwork_relic_expedition',
    buildingRole: 'astronomic_carillon_clocktower',
    tags: ['civic', 'clocktower', 'carillon_bells', 'astronomic_dial', 'stepped_octagonal_tower', 'plaza_landmark'],
    halfW: 6.5,
    halfD: 6.5,
    wallHeightM: 10.5,
    maxTopY: 16.75,
    stories: 4,
    floorElevationsM: [0, 3.25, 6.5, 9.75],
    doorClearWidthM: 1.75,
    doorClearHeightM: 2.75,
    declaredPrimitives: 285,
    declaredVertices: 18000,
    sculptFn: sculptCarillonClocktower,
    sockets: [
      { roleKey: 'horologist_escapement_desk', floorId: 0, floorY: 0, actionId: 'synchronize_town_chronometer', cx: 1.8, cz: 0.6, dz: 1.0 },
      { roleKey: 'carillon_chime_keyboard', floorId: 2, floorY: 6.5, actionId: 'ring_carillon_chime_melody', cx: 0, cz: 0.8, dz: 1.0 },
    ],
  },
  {
    ownerNum: 515,
    id: 'c5_civ_griffin_basin_fountain_plaza_pavilion',
    name: '八角石栏涌泉广场饮水凉亭',
    nameEn: 'Octagonal Griffin-Basin Fountain Plaza Pavilion',
    lore: '引高山暗河活水入城的八角石栏涌泉饮水凉亭，亭心雕凿阶梯石池与黄铜狮鹫吐水龙头，西北附设砂滤净水石室，重檐翼角下设木长凳供市民汲水歇脚。',
    category: 'building',
    baseClass: 'ArchitecturalBuildingBase',
    polityId: 'kingdom_morningstar',
    buildingRole: 'fountain_plaza_pavilion',
    tags: ['civic', 'plaza', 'fountain_pavilion', 'drinking_water', 'octagonal_cupola', 'streetscape'],
    halfW: 6.75,
    halfD: 6.75,
    wallHeightM: 4.75,
    maxTopY: 11.5,
    stories: 2,
    floorElevationsM: [0, 3.5],
    doorClearWidthM: 2.0,
    doorClearHeightM: 3.0,
    throughPassage: true,
    declaredPrimitives: 270,
    declaredVertices: 18000,
    sculptFn: sculptFountainPlazaPavilion,
    sockets: [
      { roleKey: 'spring_drinking_spigot', floorId: 0, floorY: 0, actionId: 'draw_fresh_spring_water', cx: 0, cz: 1.6, dz: 1.0 },
      { roleKey: 'plaza_resting_bench', floorId: 0, floorY: 0, actionId: 'rest_at_fountain_plaza', cx: -3.0, cz: 4.2, dz: 0.9 },
    ],
  },
  {
    ownerNum: 516,
    id: 'c5_civ_vaulted_colonnade_arcade_market',
    name: '石拱连廊条纹彩棚有顶市集坊',
    nameEn: 'Vaulted Colonnade Striped-Awning Arcade Market',
    lore: '晴雨无阻的三层高侧窗有顶市集连廊，两侧石拱柱廊外挑红白与靛金条纹遮阳彩棚，廊内排布香料鲜果摊台与公议铜秤，二层挑廊驻有商团度量衡公证席。',
    category: 'complex',
    baseClass: 'ArchitecturalComplexBase',
    polityId: 'kingdom_greyharbor_south',
    buildingRole: 'vaulted_arcade_market',
    tags: ['civic', 'commercial', 'arcade_market', 'colonnade', 'striped_awning', 'bazaar'],
    halfW: 9.0,
    halfD: 8.0,
    wallHeightM: 7.25,
    maxTopY: 13.5,
    stories: 3,
    floorElevationsM: [0, 3.5, 6.75],
    doorClearWidthM: 2.25,
    doorClearHeightM: 3.25,
    throughPassage: true,
    declaredPrimitives: 490,
    declaredVertices: 18000,
    sculptFn: sculptArcadeMarket,
    sockets: [
      { roleKey: 'arcade_spice_stall_counter', floorId: 0, floorY: 0, actionId: 'trade_arcade_market_wares', cx: -2.8, cz: 1.2, dz: 1.1 },
      { roleKey: 'weights_measures_assayer', floorId: 0, floorY: 0, actionId: 'certify_merchant_weights', cx: 2.8, cz: -1.4, dz: 1.1 },
      { roleKey: 'merchant_syndicate_gallery', floorId: 1, floorY: 3.5, actionId: 'negotiate_bulk_trade_charter', cx: 0, cz: 2.6, dz: -1.0 },
    ],
  },
  {
    ownerNum: 517,
    id: 'c5_civ_bridgehead_customs_guardhouse',
    name: '石桥头堡铁栅税关哨所',
    nameEn: 'Stone Bridgehead Iron-Grate Customs Guardhouse',
    lore: '扼守跨河石桥咽喉的L形桥头堡税关哨所，西翼为雉堞切石瞭望墩台与铁栅核验窗，东翼为半木结构商税账房与起落栏杆桩，专司水陆货栈报关与走私缉查。',
    category: 'building',
    baseClass: 'ArchitecturalMassingAndDecayBase',
    massingTopology: 'L_wing',
    polityId: 'kingdom_greyharbor_south',
    buildingRole: 'bridgehead_customs_guardhouse',
    tags: ['civic', 'fortification', 'customs_house', 'bridgehead', 'L_wing', 'tariff_checkpoint'],
    halfW: 7.0,
    halfD: 6.5,
    wallHeightM: 6.5,
    maxTopY: 12.25,
    stories: 2,
    floorElevationsM: [0, 3.25],
    doorClearWidthM: 1.75,
    doorClearHeightM: 2.75,
    declaredPrimitives: 270,
    declaredVertices: 18000,
    sculptFn: sculptBridgeheadCustoms,
    sockets: [
      { roleKey: 'customs_tariff_ledger_desk', floorId: 0, floorY: 0, actionId: 'declare_cargo_customs_duty', cx: 1.8, cz: 1.5, dz: 1.1 },
      { roleKey: 'bridge_watch_signal_bell', floorId: 1, floorY: 3.25, actionId: 'inspect_river_bridge_traffic', cx: -2.8, cz: 0.4, dz: 1.0 },
    ],
  },
  {
    ownerNum: 518,
    id: 'c5_civ_masonry_sewer_sluice_gate_vault',
    name: '石砌下水道拱券铁栅水闸管理亭',
    nameEn: 'Masonry Sewer Arch Iron-Sluice Gate Vault',
    lore: '统管王都地下暗渠与护城河水位调节的石砌拱券水闸管理亭，下沉石槽内嵌锻铁拦污重栅与黄铜蜗轮起闸机，地上二层值守房昼夜巡检暗河水压与防洪闸门。',
    category: 'building',
    baseClass: 'ArchitecturalBuildingBase',
    polityId: 'commonwealth_copperanvil',
    buildingRole: 'sewer_sluice_gate_vault',
    tags: ['civic', 'infrastructure', 'sewer_vault', 'sluice_gate', 'aqueduct', 'iron_grate'],
    halfW: 6.75,
    halfD: 6.5,
    wallHeightM: 6.0,
    maxTopY: 11.5,
    stories: 2,
    floorElevationsM: [0, 3.25],
    doorClearWidthM: 1.75,
    doorClearHeightM: 2.75,
    declaredPrimitives: 265,
    declaredVertices: 18000,
    sculptFn: sculptSewerSluiceVault,
    sockets: [
      { roleKey: 'sluice_handwheel_winch', floorId: 0, floorY: 0, actionId: 'crank_sewer_sluice_gate', cx: 1.2, cz: 0.8, dz: 1.1 },
      { roleKey: 'aqueduct_pressure_gauge', floorId: 1, floorY: 3.25, actionId: 'monitor_underwater_culvert', cx: 1.6, cz: -0.8, dz: 1.0 },
    ],
  },
  {
    ownerNum: 519,
    id: 'c5_civ_wrought_iron_merchant_sign_archway',
    name: '商业街锻铁桁架立体商号牌坊连廊',
    nameEn: 'Wrought-Iron Truss Merchant Signboard Archway Arcade',
    lore: '横跨繁华商业主街入口的T形连廊牌坊建筑，两侧半木商铺托起二层凌空过街花窗廊桥，正面高悬精锻铁艺桁架与鎏金锁钥酒爵商号立体招牌，夜幕下街灯璀璨。',
    category: 'building',
    baseClass: 'ArchitecturalMassingAndDecayBase',
    massingTopology: 'T_junction',
    polityId: 'kingdom_morningstar',
    buildingRole: 'merchant_sign_archway',
    tags: ['civic', 'commercial', 'merchant_archway', 'wrought_iron_sign', 'T_junction', 'streetscape'],
    halfW: 7.25,
    halfD: 6.5,
    wallHeightM: 6.5,
    maxTopY: 12.25,
    stories: 2,
    floorElevationsM: [0, 3.5],
    doorClearWidthM: 2.25,
    doorClearHeightM: 3.25,
    throughPassage: true,
    declaredPrimitives: 275,
    declaredVertices: 18000,
    sculptFn: sculptMerchantSignArchway,
    sockets: [
      { roleKey: 'guild_directory_plaque', floorId: 0, floorY: 0, actionId: 'consult_merchant_street_directory', cx: -3.2, cz: 2.2, dz: 1.0 },
      { roleKey: 'skywalk_banner_winch', floorId: 1, floorY: 3.5, actionId: 'overlook_bazaar_thoroughfare', cx: 0, cz: 0, dz: 1.0 },
    ],
  },
  {
    ownerNum: 520,
    id: 'c5_civ_copper_eave_municipal_bulletin_kiosk',
    name: '铜瓦飞檐市政布告阅报亭配街灯长凳',
    nameEn: 'Copper-Eave Municipal Bulletin and Newsstand Kiosk',
    lore: '遍布街角广场的铜绿飞檐二层市政布告兼邸报售卖亭，一层镶嵌防雨琉璃法令橱窗与售报木台，二层设信鸽传书阁，亭畔配立锻铁煤气暖光街灯与双座橡木阅报长凳。',
    category: 'building',
    baseClass: 'ArchitecturalBuildingBase',
    polityId: 'concord_emerald_bough',
    buildingRole: 'municipal_bulletin_kiosk',
    tags: ['civic', 'streetscape', 'bulletin_kiosk', 'newsstand', 'copper_eaves', 'streetlamp_bench'],
    halfW: 6.25,
    halfD: 6.0,
    wallHeightM: 5.5,
    maxTopY: 11.0,
    stories: 2,
    floorElevationsM: [0, 3.25],
    doorClearWidthM: 1.75,
    doorClearHeightM: 2.75,
    declaredPrimitives: 245,
    declaredVertices: 18000,
    sculptFn: sculptMunicipalBulletinKiosk,
    sockets: [
      { roleKey: 'municipal_edict_bulletin', floorId: 0, floorY: 0, actionId: 'read_municipal_proclamations', cx: -1.8, cz: 3.2, dz: 1.0 },
      { roleKey: 'gazette_newsstand_window', floorId: 0, floorY: 0, actionId: 'purchase_capital_gazette', cx: 0.4, cz: 1.0, dz: 1.0 },
    ],
  },
];

export const CIVIC_STREET_FACILITY_ENTRIES = Object.freeze(
  CIVIC_STREET_FACILITY_SPECS.map((spec) => createCivicLandmarkDescriptor(spec))
);
