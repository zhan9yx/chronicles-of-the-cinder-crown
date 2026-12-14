/**
 * @file src/content/packs/buildings_civic/civicLandmarks.js
 * 12 specialized royal-capital and harbor civic/commercial micro-voxel landmarks
 * for pack_c1_buildings_civic_landmarks.
 *
 * All 12 landmarks feature:
 * - -3.25m anti-floating stepped masonry foundation plinth (allowSubmergedBelowZero: true)
 * - Non-matchbox multi-subvolume massing (porticos, stepped octagonal vaults, cantilevered
 *   galleries, drydock gantry cranes, twin belfries, blast furnaces, glazed skylights,
 *   brass armillary frames, octagonal corner turrets, and U-courtyard coach archways)
 * - Multi-story walkable SurfaceSpan[] floors (2 to 4 stories, explicit integer floorId)
 * - Split wall colliders keeping wide civic doorways (>= 1.5m) unobstructed
 * - 4-state prosperity/decay support with provable 0 floating voxels and deterministic dispose()
 */

import {
  ArchitecturalBuildingBase,
  ArchitecturalComplexBase,
  ArchitecturalMassingAndDecayBase,
  PROSPERITY_STATES,
  normalizeProsperityState,
} from '../../../registry/PolymorphicBaseClasses.js';
import { resolveCivicPolityPalette } from './palettes.js';
import {
  CIVIC_VOXEL_SIZE,
  CIVIC_FOUNDATION_VOXELS,
  CIVIC_FOUNDATION_MIN_Y,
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
  applyCivicProsperityAndDecay,
  buildCivicAssetVisualHandle,
} from './voxelMesher.js';

const SURFACE_FLAG_WALKABLE = 1;
const SURFACE_FLAG_INDOOR = 16;

function makeSocketTransform(socketId, x, y, z, yawRad = 0) {
  const half = yawRad * 0.5;
  return Object.freeze({
    socketId,
    parentBoneId: 'root',
    position: Object.freeze({
      x: Math.round(x * 1000) / 1000,
      y: Math.round(y * 1000) / 1000,
      z: Math.round(z * 1000) / 1000,
    }),
    rotation: Object.freeze({
      x: 0,
      y: Math.round(Math.sin(half) * 10000) / 10000,
      z: 0,
      w: Math.round(Math.cos(half) * 10000) / 10000,
    }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
  });
}

function createInteractionSocket(entityId, roleKey, floorId, actionId, floorY, cx, cz, approachDz = 1.0, yawRad = 3.1416) {
  const ax = cx;
  const az = cz + approachDz;
  return Object.freeze({
    id: `${entityId}_socket_${roleKey}`,
    entityId,
    floorId,
    actionId,
    approachLocal: makeSocketTransform(`${entityId}_${roleKey}_approach`, ax, floorY, az, yawRad),
    contactLocal: makeSocketTransform(`${entityId}_${roleKey}_contact`, cx, floorY, cz, yawRad),
    exitLocal: makeSocketTransform(`${entityId}_${roleKey}_exit`, ax, floorY, az + (approachDz >= 0 ? 0.55 : -0.55), yawRad),
    actorAnchor: 'feet',
    approachRadius: 1.45,
    facingTolerance: 0.6,
    alignDuration: 0.25,
    occupancy: 'free',
    occupantId: null,
    revision: 1,
  });
}

function buildMultiStoryFloors(ownerNum, floorElevationsM, halfW, halfD) {
  return Object.freeze(
    floorElevationsM.map((topY, idx) =>
      Object.freeze({
        id: ownerNum * 10 + idx,
        domainId: 0,
        floorId: idx,
        ownerId: ownerNum,
        bottomY: idx === 0 ? CIVIC_FOUNDATION_MIN_Y : Math.round((topY - 0.25) * 100) / 100,
        topY,
        y: topY,
        minX: Math.round((-halfW + 0.75) * 100) / 100,
        maxX: Math.round((halfW - 0.75) * 100) / 100,
        minZ: Math.round((-halfD + 0.75) * 100) / 100,
        maxZ: Math.round((halfD - 0.75) * 100) / 100,
        normalX: 0,
        normalY: 1,
        normalZ: 0,
        flags: idx === 0 ? (SURFACE_FLAG_WALKABLE | SURFACE_FLAG_INDOOR) : (SURFACE_FLAG_WALKABLE | SURFACE_FLAG_INDOOR),
        revision: 1,
      })
    )
  );
}

/**
 * Builds split perimeter wall colliders so both the front main portal (+Z) and side
 * service portal (+X) remain completely clear and walkable.
 */
function buildSplitPerimeterColliders(id, halfW, halfD, wallHeightM, doorClearWidthM, doorClearHeightM) {
  const wallT = 0.5;
  const frontHalfDoor = doorClearWidthM * 0.5;
  const sideClearWidthM = 1.5;
  const sideClearHeightM = 2.65;
  const sideHalfDoor = sideClearWidthM * 0.5;

  const mk = (suffix, tag, floorId, minX, minY, minZ, maxX, maxY, maxZ) =>
    Object.freeze({
      id: `${id}_col_${suffix}`,
      kind: 'aabb',
      layerMask: 1,
      isTrigger: false,
      ownerId: id,
      floorId,
      revision: 1,
      tag,
      bounds: Object.freeze({
        min: Object.freeze({
          x: Math.round(minX * 1000) / 1000,
          y: Math.round(minY * 1000) / 1000,
          z: Math.round(minZ * 1000) / 1000,
        }),
        max: Object.freeze({
          x: Math.round(maxX * 1000) / 1000,
          y: Math.round(maxY * 1000) / 1000,
          z: Math.round(maxZ * 1000) / 1000,
        }),
      }),
    });

  return Object.freeze([
    // Subterranean anti-floating masonry foundation plinth (-3.25m .. 0.0m)
    mk('plinth_base', 'foundation_plinth', 0, -halfW, CIVIC_FOUNDATION_MIN_Y, -halfD, halfW, 0, halfD),
    // Front (+Z) wall split left and right of main doorway, plus overhead lintel
    mk('front_left', 'wall_front_left', 0, -halfW, 0, halfD - wallT, -frontHalfDoor, wallHeightM, halfD),
    mk('front_right', 'wall_front_right', 0, frontHalfDoor, 0, halfD - wallT, halfW, wallHeightM, halfD),
    mk('front_lintel', 'wall_front_lintel', 0, -frontHalfDoor, doorClearHeightM, halfD - wallT, frontHalfDoor, wallHeightM, halfD),
    // Back (-Z) solid wall
    mk('back_wall', 'wall_back', 0, -halfW, 0, -halfD, halfW, wallHeightM, -halfD + wallT),
    // West (-X) solid wall
    mk('west_wall', 'wall_west', 0, -halfW, 0, -halfD + wallT, -halfW + wallT, wallHeightM, halfD - wallT),
    // East (+X) wall split around side service portal, plus overhead lintel
    mk('east_north', 'wall_east_north', 0, halfW - wallT, 0, -halfD + wallT, halfW, wallHeightM, -sideHalfDoor),
    mk('east_south', 'wall_east_south', 0, halfW - wallT, 0, sideHalfDoor, halfW, wallHeightM, halfD - wallT),
    mk('east_lintel', 'wall_east_lintel', 0, halfW - wallT, sideClearHeightM, -sideHalfDoor, halfW, wallHeightM, sideHalfDoor),
  ]);
}

function buildCivicPortals(id, halfW, halfD, doorClearWidthM, doorClearHeightM) {
  return Object.freeze([
    Object.freeze({
      id: `${id}_portal_main_front`,
      fromRoom: 0,
      toRoom: 1,
      center: Object.freeze({ x: 0, y: Math.round(doorClearHeightM * 500) / 1000, z: halfD }),
      normal: Object.freeze({ x: 0, y: 0, z: 1 }),
      width: doorClearWidthM,
      height: doorClearHeightM,
      thresholdY: 0,
      doorState: 'open',
    }),
    Object.freeze({
      id: `${id}_portal_side_east`,
      fromRoom: 0,
      toRoom: 1,
      center: Object.freeze({ x: halfW, y: 1.325, z: 0 }),
      normal: Object.freeze({ x: 1, y: 0, z: 0 }),
      width: 1.5,
      height: 2.65,
      thresholdY: 0,
      doorState: 'open',
    }),
  ]);
}

function buildCivicRooms(id, floorElevationsM, maxTopY, halfW, halfD) {
  return Object.freeze(
    floorElevationsM.map((fY, idx) => {
      const nextY = idx + 1 < floorElevationsM.length ? floorElevationsM[idx + 1] : maxTopY;
      const roomH = Math.max(2.5, nextY - fY);
      return Object.freeze({
        roomId: idx + 1,
        floorId: idx,
        bounds: Object.freeze({
          center: Object.freeze({
            x: 0,
            y: Math.round((fY + roomH * 0.5) * 1000) / 1000,
            z: 0,
          }),
          halfExtents: Object.freeze({
            x: Math.round((halfW - 0.5) * 1000) / 1000,
            y: Math.round((roomH * 0.5) * 1000) / 1000,
            z: Math.round((halfD - 0.5) * 1000) / 1000,
          }),
          orientation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
        }),
        roofIds: Object.freeze([1]),
        wallIds: Object.freeze([1, 2, 3, 4]),
        adjacentPortals:
          idx === 0
            ? Object.freeze([`${id}_portal_main_front`, `${id}_portal_side_east`])
            : Object.freeze([]),
      });
    })
  );
}

/* ============================================================================
 * 12 Specialized Non-Matchbox Micro-Voxel Architectural Builders
 * ========================================================================== */

/**
 * 1. Morningstar Stepped-Vault Royal Auction Hall (3F Complex)
 * Six-column portico colonnade + flanking treasury wings + central stepped octagonal vault cupola.
 */
function sculptAuctionHall(palette) {
  const vol = new CivicMicroVoxelVolume(72, 76, 66);
  const bVy = CIVIC_FOUNDATION_VOXELS; // 13
  stampSteppedFoundationPlinth(vol, 6, 6, 65, 57, palette);
  // Extended portico forecourt plinth
  stampSteppedFoundationPlinth(vol, 18, 52, 53, 61, palette, { skirtOuter: 1, skirtMid: 1 });

  // Central rotunda-hall body + 2F (vy=27) & 3F (vy=41) gallery slabs
  stampMasonryHallShell(vol, 14, bVy, 10, 57, 47, 50, palette, {
    wallThick: 2,
    floorSlabVys: [bVy + 14, bVy + 28],
    atriumWell: true,
    atriumHalfW: 7,
    atriumHalfD: 6,
  });

  // Symmetrical West & East treasury wings
  stampMasonryHallShell(vol, 6, bVy, 16, 15, 36, 44, palette, {
    wallThick: 2,
    floorSlabVys: [bVy + 14],
  });
  stampMasonryHallShell(vol, 56, bVy, 16, 65, 36, 44, palette, {
    wallThick: 2,
    floorSlabVys: [bVy + 14],
  });
  stampSteppedPitchedRoof(vol, 6, 16, 15, 44, 37, palette, { ridgeAlongZ: true, overhang: 1, pitchRatio: 0.75 });
  stampSteppedPitchedRoof(vol, 56, 16, 65, 44, 37, palette, { ridgeAlongZ: true, overhang: 1, pitchRatio: 0.75 });

  // Pitched nave shoulders framing the central octagonal vault
  stampSteppedPitchedRoof(vol, 14, 10, 57, 50, 48, palette, { ridgeAlongZ: false, overhang: 2, pitchRatio: 0.42 });

  // Six-column stone portico colonnade & stepped triangular pediment on +Z front
  const colXs = [20, 26, 32, 39, 45, 51];
  for (const cx of colXs) {
    vol.box(cx, bVy, 58, cx + 1, bVy + 22, 59, palette.wallPrimary);
    vol.box(cx - 1, bVy, 57, cx + 2, bVy + 1, 60, palette.plinthTrim);
    vol.box(cx - 1, bVy + 22, 57, cx + 2, bVy + 23, 60, palette.plinthTrim);
  }
  // Portico entablature & roof bridging back to main hall wall (z=50..60)
  vol.box(18, bVy + 24, 50, 53, bVy + 26, 60, palette.plinthTrim);
  stampSteppedPitchedRoof(vol, 19, 50, 52, 60, bVy + 27, palette, { ridgeAlongZ: true, overhang: 1, pitchRatio: 0.55 });
  // Brass auction gavel-and-scale crest mounted on portico pediment
  vol.box(34, bVy + 28, 60, 37, bVy + 31, 61, palette.metalBrass, MAT_METAL);

  // Central octagonal clerestory drum & stepped octagonal vault dome
  stampSteppedOctagonalTower(vol, 35, 30, 48, 56, 12, 2, palette);
  stampWindowBankZ(vol, 42, [31, 35, 39], 50, 54, palette, { glowHex: palette.windowGlow });
  stampWindowBankZ(vol, 18, [31, 35, 39], 50, 54, palette, { glowHex: palette.windowGlow });
  stampSteppedOctagonalVault(vol, 35, 30, 57, 13, 11, palette, { finialH: 5 });

  // Main front portal (+Z, 2.0m clear width = 8 voxels, 3.25m clear height = 13 voxels) & East portal
  carveSteppedCivicPortal(vol, '+z', 50, 2, 35, bVy, 4, 13, palette);
  carveSteppedCivicPortal(vol, '+x', 65, 2, 30, bVy, 3, 11, palette);
  // Interior auctioneer podium at center-north of hall
  vol.box(32, bVy, 22, 39, bVy + 2, 27, palette.timberDark);
  vol.box(34, bVy + 3, 24, 37, bVy + 4, 26, palette.metalBrass, MAT_METAL);

  // Clerestory & gallery windows
  stampWindowBankZ(vol, 50, [22, 27, 44, 49], bVy + 4, bVy + 9, palette);
  stampWindowBankZ(vol, 50, [22, 27, 44, 49], bVy + 17, bVy + 22, palette);
  stampWindowBankZ(vol, 10, [22, 29, 36, 43, 49], bVy + 5, bVy + 22, palette);
  stampWindowBankX(vol, 6, [22, 30, 38], bVy + 5, bVy + 18, palette);
  stampWindowBankX(vol, 65, [21, 39], bVy + 5, bVy + 18, palette);

  return { vol, metaSpec: { x0: 6, x1: 65, z0: 10, z1: 50, wallTopVy: 47 } };
}

/**
 * 2. Brocade Cloud Silk Couture Atelier (3F Jettied-Upper Building)
 * Recessed 1F display windows + awning + overhanging half-timber 2F/3F + silk drying balcony.
 */
function sculptSilkAtelier(palette) {
  const vol = new CivicMicroVoxelVolume(54, 64, 50);
  const bVy = CIVIC_FOUNDATION_VOXELS;
  stampSteppedFoundationPlinth(vol, 8, 8, 44, 40, palette);

  // 1F stone & timber boutique showroom (vy = 13..25)
  stampMasonryHallShell(vol, 9, bVy, 10, 40, bVy + 12, 38, palette, { wallThick: 2 });

  // 2F jettied cantilevered half-timbered couture workshop (vy = 26..38, overhangs by 2 voxels!)
  vol.box(7, bVy + 12, 8, 42, bVy + 13, 41, palette.timberDark);
  stampMasonryHallShell(vol, 7, bVy + 13, 8, 42, bVy + 25, 41, palette, {
    wallThick: 2,
    useHalfTimber: true,
  });

  // 3F cross-gabled attic & open silk-draping terrace on East half
  vol.box(7, bVy + 25, 10, 42, bVy + 26, 39, palette.timberLight);
  stampMasonryHallShell(vol, 7, bVy + 26, 10, 29, bVy + 35, 39, palette, {
    wallThick: 2,
    useHalfTimber: true,
  });
  // 3F East dye-drying balcony railing & hanging brocade silk bolts
  vol.box(30, bVy + 27, 11, 41, bVy + 28, 11, palette.timberDark);
  vol.box(30, bVy + 27, 38, 41, bVy + 28, 38, palette.timberDark);
  vol.box(41, bVy + 27, 11, 41, bVy + 28, 38, palette.timberDark);
  // Timber drying rack frame rigidly bridged between two balcony posts
  vol.box(32, bVy + 27, 18, 32, bVy + 34, 18, palette.timberDark);
  vol.box(39, bVy + 27, 18, 39, bVy + 34, 18, palette.timberDark);
  vol.box(32, bVy + 34, 18, 39, bVy + 34, 18, palette.timberDark);
  vol.box(33, bVy + 29, 18, 35, bVy + 33, 18, palette.bannerMain);
  vol.box(36, bVy + 29, 18, 38, bVy + 33, 18, palette.bannerTrim);

  // Side external covered stair bay on East flank
  stampMasonryHallShell(vol, 40, bVy, 16, 46, bVy + 22, 32, palette, {
    wallThick: 1,
    useHalfTimber: true,
  });
  stampSteppedPitchedRoof(vol, 40, 16, 46, 32, bVy + 23, palette, { ridgeAlongZ: true, overhang: 1, pitchRatio: 0.6 });

  // Steep cross-gable roof over 3F atelier + lower roof over 2F East bay
  stampSteppedPitchedRoof(vol, 7, 10, 29, 39, bVy + 36, palette, { ridgeAlongZ: true, overhang: 2, pitchRatio: 0.8 });

  // 1F striped silk awning canopy above display windows (z = 39..42)
  for (let vx = 10; vx <= 39; vx += 1) {
    const stripeCol = ((vx >> 1) & 1) === 0 ? palette.bannerMain : palette.bannerTrim;
    vol.box(vx, bVy + 10, 39, vx, bVy + 11, 40, stripeCol);
    vol.box(vx, bVy + 9, 40, vx, bVy + 10, 42, stripeCol);
  }

  // Portals & glowing vitrine windows
  carveSteppedCivicPortal(vol, '+z', 38, 2, 24, bVy, 4, 11, palette);
  carveSteppedCivicPortal(vol, '+x', 46, 1, 24, bVy, 3, 11, palette);
  stampWindowBankZ(vol, 38, [14, 34], bVy + 2, bVy + 8, palette, { halfW: 2 });
  stampWindowBankZ(vol, 41, [14, 24, 34], bVy + 16, bVy + 21, palette, { halfW: 2 });
  stampWindowBankZ(vol, 39, [18], bVy + 29, bVy + 33, palette, { halfW: 2 });
  stampWindowBankX(vol, 7, [16, 25, 33], bVy + 16, bVy + 21, palette);

  return { vol, metaSpec: { x0: 8, x1: 44, z0: 10, z1: 38, wallTopVy: bVy + 25 } };
}

/**
 * 3. Three-Story Eaves Grand Banquet Tavern (3F Complex)
 * Tiered upturned flying eaves + wraparound cantilevered dining galleries + front welcome arch + twin chimneys.
 */
function sculptBanquetTavern(palette) {
  const vol = new CivicMicroVoxelVolume(70, 74, 64);
  const bVy = CIVIC_FOUNDATION_VOXELS;
  stampSteppedFoundationPlinth(vol, 7, 7, 62, 54, palette);

  // 1F grand banquet hall + West kitchen brew-house wing
  stampMasonryHallShell(vol, 13, bVy, 11, 57, bVy + 13, 47, palette, {
    wallThick: 2,
    useHalfTimber: true,
  });
  stampMasonryHallShell(vol, 6, bVy, 11, 14, bVy + 13, 35, palette, { wallThick: 2 });
  stampSteppedPitchedRoof(vol, 6, 11, 14, 35, bVy + 14, palette, { ridgeAlongZ: true, overhang: 1, pitchRatio: 0.65 });

  // 1F roof skirt & 2F wraparound cantilevered balcony deck (vy = bVy + 14)
  vol.box(10, bVy + 13, 8, 60, bVy + 14, 50, palette.timberLight);
  // 2F perimeter wooden balustrade & corner posts
  vol.box(10, bVy + 15, 8, 60, bVy + 16, 8, palette.timberDark);
  vol.box(10, bVy + 15, 50, 60, bVy + 16, 50, palette.timberDark);
  vol.box(10, bVy + 15, 8, 10, bVy + 16, 50, palette.timberDark);
  vol.box(60, bVy + 15, 8, 60, bVy + 16, 50, palette.timberDark);

  // 2F recessed banquet gallery chamber (vy = bVy + 15..27)
  stampMasonryHallShell(vol, 15, bVy + 15, 13, 55, bVy + 27, 45, palette, {
    wallThick: 2,
    useHalfTimber: true,
  });

  // 2F upturned flying-eave skirt & 3F VIP river-view pavilion deck (vy = bVy + 28)
  vol.box(13, bVy + 27, 11, 57, bVy + 28, 47, palette.roofMain);
  vol.box(16, bVy + 28, 14, 54, bVy + 28, 44, palette.timberLight);
  vol.box(16, bVy + 29, 14, 54, bVy + 30, 14, palette.timberDark);
  vol.box(16, bVy + 29, 44, 54, bVy + 30, 44, palette.timberDark);
  vol.box(16, bVy + 29, 14, 16, bVy + 30, 44, palette.timberDark);
  vol.box(54, bVy + 29, 14, 54, bVy + 30, 44, palette.timberDark);

  // 3F upper pavilion hall (vy = bVy + 29..39) + crowning upturned flying-eave roof
  stampMasonryHallShell(vol, 20, bVy + 29, 17, 50, bVy + 39, 41, palette, {
    wallThick: 2,
    useHalfTimber: true,
  });
  stampSteppedPitchedRoof(vol, 20, 17, 50, 41, bVy + 40, palette, {
    ridgeAlongZ: false,
    overhang: 3,
    pitchRatio: 0.72,
    style: 'upturned_eaves',
  });

  // Ceremonial welcome archway in front of +Z entrance with hanging glowing lanterns
  vol.box(27, bVy, 53, 28, bVy + 14, 54, palette.timberDark);
  vol.box(42, bVy, 53, 43, bVy + 14, 54, palette.timberDark);
  vol.box(25, bVy + 14, 52, 45, bVy + 16, 55, palette.roofAccent);
  vol.box(24, bVy + 16, 53, 46, bVy + 17, 54, palette.roofRidge);
  if (palette.state !== PROSPERITY_STATES.RUINED) {
    vol.box(29, bVy + 12, 54, 29, bVy + 13, 54, palette.windowGlow, MAT_EMISSIVE);
    vol.box(41, bVy + 12, 54, 41, bVy + 13, 54, palette.windowGlow, MAT_EMISSIVE);
  }

  // Twin masonry kitchen chimneys rising on West rear
  for (const cz of [15, 27]) {
    vol.box(8, bVy, cz, 11, bVy + 36, cz + 3, palette.plinthA);
    vol.box(7, bVy + 36, cz - 1, 12, bVy + 37, cz + 4, palette.plinthTrim);
  }

  // Portals & warm banquet windows across all 3 stories
  carveSteppedCivicPortal(vol, '+z', 47, 2, 35, bVy, 4, 12, palette);
  carveSteppedCivicPortal(vol, '+x', 57, 2, 29, bVy, 3, 11, palette);
  stampWindowBankZ(vol, 47, [20, 26, 44, 50], bVy + 4, bVy + 9, palette, { halfW: 2 });
  stampWindowBankZ(vol, 45, [22, 30, 40, 48], bVy + 18, bVy + 23, palette, { halfW: 2 });
  stampWindowBankZ(vol, 41, [27, 35, 43], bVy + 32, bVy + 36, palette, { halfW: 2 });
  stampWindowBankZ(vol, 11, [22, 35, 48], bVy + 4, bVy + 23, palette, { halfW: 2 });

  return { vol, metaSpec: { x0: 7, x1: 60, z0: 11, z1: 47, wallTopVy: bVy + 39 } };
}

/**
 * 4. Greyharbor Gantry Drydock Shipyard (3F Complex)
 * Stepped stone drydock slipway + timber ship keel & hull ribs + overhead heavy timber gantry crane + 3F loft house.
 */
function sculptGantryDrydock(palette) {
  const vol = new CivicMicroVoxelVolume(76, 68, 70);
  const bVy = CIVIC_FOUNDATION_VOXELS;
  stampSteppedFoundationPlinth(vol, 5, 5, 70, 64, palette);

  // Carve central stepped drydock basin into upper plinth (vy = 7..12) while keeping solid 7-voxel seabed base (vy=0..6)
  vol.box(14, 7, 10, 44, 12, 58, 0);
  // Stepped stone slipway altars along drydock walls
  vol.box(14, 7, 10, 16, 10, 58, palette.plinthB);
  vol.box(42, 7, 10, 44, 10, 58, palette.plinthB);
  // Timber keel blocks & stepped vessel keel + curved hull ribs under construction inside dock!
  vol.box(28, 7, 16, 30, 9, 52, palette.timberDark);
  for (let rz = 18; rz <= 50; rz += 4) {
    const taper = Math.max(2, Math.round(7 - Math.abs(rz - 34) * 0.22));
    // Lower bilge strake resting on keel
    vol.box(29 - taper, 9, rz, 29 + taper, 10, rz + 1, palette.timberLight);
    // Rising stepped futtock ribs on port and starboard
    vol.box(29 - taper - 1, 10, rz, 29 - taper, 15, rz + 1, palette.timberLight);
    vol.box(29 + taper, 10, rz, 29 + taper + 1, 15, rz + 1, palette.timberLight);
  }
  // Walkable timber gangplank bridge across dock mouth (+Z end at vy = 12)
  vol.box(12, 12, 56, 46, 12, 62, palette.timberLight);

  // West quay 2F rigging & timber catwalk deck (vy = bVy..bVy+13)
  vol.box(6, bVy, 10, 13, bVy + 13, 56, palette.plinthA);
  vol.box(7, bVy + 13, 10, 13, bVy + 13, 56, palette.timberLight);
  vol.box(13, bVy + 14, 10, 13, bVy + 15, 56, palette.timberDark);

  // East quay 3-story harbor master & sail-loft workshop house
  stampMasonryHallShell(vol, 47, bVy, 10, 69, bVy + 27, 58, palette, {
    wallThick: 2,
    useHalfTimber: true,
    floorSlabVys: [bVy + 13, bVy + 27],
  });
  stampSteppedPitchedRoof(vol, 47, 10, 69, 58, bVy + 28, palette, {
    ridgeAlongZ: true,
    overhang: 2,
    pitchRatio: 0.68,
  });

  // Twin monumental heavy-timber & iron-braced gantry crane frames spanning x = 10..48 over drydock!
  for (const gz of [22, 44]) {
    // West & East gantry legs rooted firmly onto quay stone decks
    vol.box(9, bVy + 13, gz - 1, 11, bVy + 34, gz + 1, palette.timberDark);
    vol.box(46, bVy, gz - 1, 48, bVy + 34, gz + 1, palette.timberDark);
    // Overhead cross-girder bridge & catwalk deck (vy = bVy + 27..35)
    vol.box(8, bVy + 32, gz - 1, 49, bVy + 35, gz + 1, palette.timberDark);
    vol.box(9, bVy + 35, gz - 2, 48, bVy + 35, gz + 2, palette.timberLight);
    // Iron knee-brackets & hoist chain hanging down from cross-girder (100% connected!)
    vol.box(11, bVy + 30, gz, 13, bVy + 32, gz, palette.metalPrimary, MAT_METAL);
    vol.box(44, bVy + 30, gz, 46, bVy + 32, gz, palette.metalPrimary, MAT_METAL);
    vol.box(29, bVy + 19, gz, 29, bVy + 32, gz, palette.metalPrimary, MAT_METAL);
    vol.box(28, bVy + 17, gz - 1, 30, bVy + 19, gz + 1, palette.metalBrass, MAT_METAL);
  }
  // Longitudinal crane rail beam connecting the two gantry bents
  vol.box(28, bVy + 34, 21, 30, bVy + 36, 45, palette.timberDark);

  // Portals & harbor workshop windows
  carveSteppedCivicPortal(vol, '+z', 58, 2, 58, bVy, 4, 13, palette);
  carveSteppedCivicPortal(vol, '+x', 69, 2, 34, bVy, 3, 11, palette);
  stampWindowBankX(vol, 47, [18, 28, 38, 48], bVy + 4, bVy + 22, palette);
  stampWindowBankX(vol, 69, [18, 48], bVy + 4, bVy + 22, palette);
  stampWindowBankZ(vol, 10, [53, 63], bVy + 4, bVy + 22, palette);

  return { vol, metaSpec: { x0: 6, x1: 69, z0: 10, z1: 58, wallTopVy: bVy + 27 } };
}

/**
 * 5. Starfall Brass Orrery Alchemical Spire (4F Turret-Gable Building)
 * 4-story stepped octagonal stone spire + 2-story retort annex + rooftop stepped brass armillary frame.
 */
function sculptOrrerySpire(palette) {
  const vol = new CivicMicroVoxelVolume(52, 78, 52);
  const bVy = CIVIC_FOUNDATION_VOXELS;
  stampSteppedFoundationPlinth(vol, 7, 7, 44, 44, palette);

  // 4-story stepped octagonal stone spire centered at (23, 25)
  stampSteppedOctagonalTower(vol, 23, 25, bVy, bVy + 39, 12, 2, palette, {
    floorSlabVys: [bVy + 13, bVy + 26, bVy + 39],
  });
  // Crenellated observatory parapet around 4F deck (vy = bVy + 40..42)
  stampSteppedOctagonalTower(vol, 23, 25, bVy + 40, bVy + 41, 13, 2, palette);
  vol.box(12, bVy + 39, 14, 34, bVy + 39, 36, (vx, _vy, vz) =>
    Math.abs(vx - 23) + Math.abs(vz - 25) <= 17 ? palette.cobbleA : 0
  );

  // Rooftop stepped brass armillary / orrery frame (pure stepped micro-voxel orthogonal arches, 0 smooth rings!)
  const oy = bVy + 40;
  // Central brass pedestal pillar
  vol.box(22, oy, 24, 24, oy + 16, 26, palette.metalBrass, MAT_METAL);
  // Equatorial stepped octagonal brass band supported by 4 cardinal radial arms at oy + 8
  vol.box(16, oy + 8, 24, 30, oy + 9, 26, palette.metalBrass, MAT_METAL);
  vol.box(22, oy + 8, 18, 24, oy + 9, 32, palette.metalBrass, MAT_METAL);
  for (let d = -6; d <= 6; d += 1) {
    vol.box(17, oy + 8, 25 + (d >> 1), 17, oy + 9, 25 + (d >> 1), palette.metalBrass, MAT_METAL);
    vol.box(29, oy + 8, 25 + (d >> 1), 29, oy + 9, 25 + (d >> 1), palette.metalBrass, MAT_METAL);
  }
  // Meridian stepped vertical brass arch spanning X and Z up to pinnacle oy + 18
  for (let s = 0; s <= 6; s += 1) {
    vol.box(16 + s, oy + 9 + s, 25, 17 + s, oy + 10 + s, 25, palette.metalBrass, MAT_METAL);
    vol.box(30 - s, oy + 9 + s, 25, 29 - s, oy + 10 + s, 25, palette.metalBrass, MAT_METAL);
    vol.box(23, oy + 9 + s, 18 + s, 23, oy + 10 + s, 19 + s, palette.metalBrass, MAT_METAL);
    vol.box(23, oy + 9 + s, 32 - s, 23, oy + 10 + s, 31 - s, palette.metalBrass, MAT_METAL);
  }
  // Glowing astral mana core crystal at armillary center
  if (palette.state !== PROSPERITY_STATES.RUINED) {
    vol.box(22, oy + 7, 24, 24, oy + 10, 26, palette.sanctumGlow, MAT_EMISSIVE);
  }

  // Attached East 2-story alchemical furnace & distillation annex + copper flue chimney
  stampMasonryHallShell(vol, 31, bVy, 14, 44, bVy + 18, 38, palette, {
    wallThick: 2,
    floorSlabVys: [bVy + 13],
  });
  stampSteppedPitchedRoof(vol, 31, 14, 44, 38, bVy + 19, palette, {
    ridgeAlongZ: true,
    overhang: 1,
    pitchRatio: 0.72,
  });
  // Copper condenser flue stack rising alongside spire
  vol.box(41, bVy, 16, 43, bVy + 32, 18, palette.metalBrass, MAT_METAL);

  // Front entrance porch on +Z face of octagonal spire
  stampMasonryHallShell(vol, 18, bVy, 35, 28, bVy + 14, 43, palette, { wallThick: 2 });
  stampSteppedPitchedRoof(vol, 18, 35, 28, 43, bVy + 15, palette, { ridgeAlongZ: true, overhang: 1, pitchRatio: 0.7 });

  carveSteppedCivicPortal(vol, '+z', 43, 2, 23, bVy, 3, 11, palette);
  carveSteppedCivicPortal(vol, '+x', 44, 2, 26, bVy, 3, 11, palette);
  // Tall glowing arcane lancet windows along spire tiers
  stampWindowBankZ(vol, 13, [23], bVy + 5, bVy + 34, palette, { glowHex: palette.sanctumGlow });
  stampWindowBankX(vol, 11, [25], bVy + 5, bVy + 34, palette, { glowHex: palette.sanctumGlow });
  stampWindowBankX(vol, 44, [20, 33], bVy + 4, bVy + 15, palette);

  return { vol, metaSpec: { x0: 10, x1: 44, z0: 13, z1: 43, wallTopVy: bVy + 39 } };
}

/**
 * 6. Adventurers Guild Plate Grand Headquarters (3F Complex)
 * T-junction grand guildhall + Southeast octagonal watch turret + covered portico + twin outdoor quest boards.
 */
function sculptAdventurerGuildHq(palette) {
  const vol = new CivicMicroVoxelVolume(72, 74, 66);
  const bVy = CIVIC_FOUNDATION_VOXELS;
  stampSteppedFoundationPlinth(vol, 6, 6, 65, 57, palette);

  // Main transverse 3F guildhall (x = 14..54, z = 14..48)
  stampMasonryHallShell(vol, 14, bVy, 14, 54, bVy + 28, 48, palette, {
    wallThick: 2,
    useHalfTimber: true,
    floorSlabVys: [bVy + 14, bVy + 28],
    atriumWell: true,
    atriumHalfW: 6,
    atriumHalfD: 5,
  });
  stampSteppedPitchedRoof(vol, 14, 14, 54, 48, bVy + 29, palette, {
    ridgeAlongZ: false,
    overhang: 2,
    pitchRatio: 0.68,
  });

  // West monster-appraisal & armory annex wing
  stampMasonryHallShell(vol, 6, bVy, 18, 15, bVy + 18, 44, palette, {
    wallThick: 2,
    floorSlabVys: [bVy + 14],
  });
  stampSteppedPitchedRoof(vol, 6, 18, 15, 44, bVy + 19, palette, {
    ridgeAlongZ: true,
    overhang: 1,
    pitchRatio: 0.72,
  });

  // Southeast octagonal guild watch & signal bell turret
  stampSteppedOctagonalTower(vol, 57, 45, bVy, bVy + 38, 8, 2, palette, {
    floorSlabVys: [bVy + 14, bVy + 28],
  });
  stampSteppedOctagonalVault(vol, 57, 45, bVy + 39, 9, 10, palette, { finialH: 4 });

  // Grand front portico with crossed-sword & guild-plate stepped emblem
  for (const px of [26, 31, 37, 42]) {
    vol.box(px, bVy, 54, px + 1, bVy + 15, 55, palette.plinthTrim);
  }
  vol.box(25, bVy + 16, 48, 44, bVy + 18, 56, palette.timberDark);
  stampSteppedPitchedRoof(vol, 25, 48, 44, 56, bVy + 19, palette, { ridgeAlongZ: true, overhang: 1, pitchRatio: 0.65 });
  // Brass F-to-SSS guild plate shield relief above entrance
  vol.box(33, bVy + 19, 56, 36, bVy + 23, 57, palette.metalBrass, MAT_METAL);

  // Flanking outdoor covered wooden quest bounty boards anchored on front plinth
  for (const qx of [17, 46]) {
    vol.box(qx, bVy, 53, qx, bVy + 7, 53, palette.timberDark);
    vol.box(qx + 4, bVy, 53, qx + 4, bVy + 7, 53, palette.timberDark);
    vol.box(qx, bVy + 2, 53, qx + 4, bVy + 6, 53, palette.timberLight);
    vol.box(qx + 1, bVy + 3, 54, qx + 3, bVy + 5, 54, palette.bannerTrim);
    vol.box(qx - 1, bVy + 7, 52, qx + 5, bVy + 8, 54, palette.roofAccent);
  }

  carveSteppedCivicPortal(vol, '+z', 48, 2, 34, bVy, 4, 13, palette);
  carveSteppedCivicPortal(vol, '+x', 54, 2, 26, bVy, 3, 11, palette);
  stampWindowBankZ(vol, 48, [19, 24, 44], bVy + 4, bVy + 23, palette, { halfW: 2 });
  stampWindowBankZ(vol, 14, [20, 29, 39, 48], bVy + 4, bVy + 23, palette, { halfW: 2 });
  stampWindowBankX(vol, 6, [24, 36], bVy + 4, bVy + 14, palette);

  return { vol, metaSpec: { x0: 6, x1: 64, z0: 14, z1: 48, wallTopVy: bVy + 28 } };
}

/**
 * 7. Dawncrown Twin-Belfry Grand Sanctuary (4F Complex)
 * Symmetrical 4-story twin belfries with hanging bronze bells + stepped stained-glass facade + flying buttresses.
 */
function sculptTwinBelfrySanctuary(palette) {
  const vol = new CivicMicroVoxelVolume(72, 82, 74);
  const bVy = CIVIC_FOUNDATION_VOXELS;
  stampSteppedFoundationPlinth(vol, 6, 6, 65, 66, palette);

  // High vaulted central nave (x = 18..53, z = 14..58)
  stampMasonryHallShell(vol, 18, bVy, 14, 53, bVy + 32, 58, palette, {
    wallThick: 2,
    floorSlabVys: [bVy + 15, bVy + 29],
    atriumWell: true,
    atriumHalfW: 8,
    atriumHalfD: 12,
  });
  stampSteppedPitchedRoof(vol, 18, 14, 53, 58, bVy + 33, palette, {
    ridgeAlongZ: true,
    overhang: 2,
    pitchRatio: 0.82,
  });

  // Rear (-Z) stepped polygonal sanctuary apse + high prayer altar
  stampSteppedOctagonalTower(vol, 35, 14, bVy, bVy + 26, 10, 2, palette);
  stampSteppedOctagonalVault(vol, 35, 14, bVy + 27, 10, 8, palette, { finialH: 4 });
  vol.box(32, bVy, 14, 38, bVy + 3, 18, palette.plinthTrim);
  vol.box(34, bVy + 4, 15, 36, bVy + 6, 17, palette.metalBrass, MAT_METAL);

  // Symmetrical stepped flying buttresses along West & East nave flanks
  for (const bz of [22, 32, 42]) {
    // Outer buttress piers rooted on plinth
    vol.box(10, bVy, bz, 13, bVy + 22, bz + 2, palette.wallQuoin);
    vol.box(58, bVy, bz, 61, bVy + 22, bz + 2, palette.wallQuoin);
    // Stepped stone flyer arches bridging pier to nave clerestory wall
    for (let s = 0; s < 5; s += 1) {
      vol.box(13 + s, bVy + 18 + s, bz, 14 + s, bVy + 20 + s, bz + 2, palette.plinthTrim);
      vol.box(57 - s, bVy + 18 + s, bz, 58 - s, bVy + 20 + s, bz + 2, palette.plinthTrim);
    }
  }

  // Symmetrical 4-story West (x=10..23) & East (x=48..61) Twin Belfry Towers on +Z facade
  for (const tx0 of [10, 48]) {
    const tx1 = tx0 + 13;
    stampMasonryHallShell(vol, tx0, bVy, 48, tx1, bVy + 44, 62, palette, {
      wallThick: 2,
      floorSlabVys: [bVy + 15, bVy + 29, bVy + 42],
    });
    // Carve 4F open belfry bell-chamber arches & hang solid-beam-connected bronze bell!
    const tMidX = (tx0 + tx1) >> 1;
    const tMidZ = 55;
    vol.box(tMidX - 2, bVy + 35, 48, tMidX + 2, bVy + 41, 62, 0);
    vol.box(tx0, bVy + 35, tMidZ - 2, tx1, bVy + 41, tMidZ + 2, 0);
    // Solid oak bell-yoke beam spanning belfry walls + suspended bronze voxel bell
    vol.box(tx0 + 1, bVy + 41, tMidZ, tx1 - 1, bVy + 42, tMidZ, palette.timberDark);
    vol.box(tMidX - 1, bVy + 37, tMidZ - 1, tMidX + 1, bVy + 40, tMidZ + 1, palette.metalBrass, MAT_METAL);

    // Tall stepped octagonal spire crowning each belfry tower
    stampSteppedOctagonalVault(vol, tMidX, tMidZ, bVy + 45, 7, 14, palette, { finialH: 5 });
  }

  // Central stepped stained-glass rose/lancet window above grand front portal (+Z at z=58)
  const glassCol = palette.state === PROSPERITY_STATES.RUINED ? palette.charredTimber : palette.sanctumGlow;
  const glassMat = palette.state === PROSPERITY_STATES.RUINED ? MAT_MATTE : MAT_EMISSIVE;
  for (let dy = -5; dy <= 5; dy += 1) {
    for (let dx = -5; dx <= 5; dx += 1) {
      if (Math.abs(dx) + Math.abs(dy) <= 7) {
        const isTracery = dx === 0 || dy === 0 || Math.abs(dx) + Math.abs(dy) === 7;
        vol.set(
          35 + dx,
          bVy + 24 + dy,
          58,
          isTracery ? palette.plinthTrim : glassCol,
          isTracery ? MAT_MATTE : glassMat
        );
      }
    }
  }

  // Wide sanctuary portals (+Z 2.25m clear width = 9 voxels, 3.5m clear height = 14 voxels)
  carveSteppedCivicPortal(vol, '+z', 58, 2, 35, bVy, 5, 14, palette);
  carveSteppedCivicPortal(vol, '+x', 53, 2, 37, bVy, 3, 11, palette);
  stampWindowBankX(vol, 18, [27, 37], bVy + 8, bVy + 26, palette, { glowHex: palette.sanctumGlow });
  stampWindowBankX(vol, 53, [27], bVy + 8, bVy + 26, palette, { glowHex: palette.sanctumGlow });

  return { vol, metaSpec: { x0: 10, x1: 61, z0: 14, z1: 62, wallTopVy: bVy + 44 } };
}

/**
 * 8. Copperanvil Blast-Furnace Mint and Armory (2F Dwarven Building)
 * Battered basalt buttresses + brass rivet bands + dwarven stepped gable + twin black-iron blast furnaces.
 */
function sculptBlastMintArmory(palette) {
  const vol = new CivicMicroVoxelVolume(58, 60, 54);
  const bVy = CIVIC_FOUNDATION_VOXELS;
  stampSteppedFoundationPlinth(vol, 7, 7, 50, 46, palette);

  // Heavy 2-story basalt mint & armory vault hall
  stampMasonryHallShell(vol, 14, bVy, 10, 49, bVy + 24, 43, palette, {
    wallThick: 3,
    floorSlabVys: [bVy + 15],
  });

  // Battered corner granite buttresses & horizontal forged-brass rivet belt bands
  for (const cx of [13, 48]) {
    for (const cz of [9, 42]) {
      vol.box(cx, bVy, cz, cx + 2, bVy + 18, cz + 2, palette.wallQuoin);
    }
  }
  vol.box(14, bVy + 12, 10, 49, bVy + 13, 10, palette.metalBrass, MAT_METAL);
  vol.box(14, bVy + 12, 43, 49, bVy + 13, 43, palette.metalBrass, MAT_METAL);
  vol.box(14, bVy + 12, 10, 14, bVy + 13, 43, palette.metalBrass, MAT_METAL);
  vol.box(49, bVy + 12, 10, 49, bVy + 13, 43, palette.metalBrass, MAT_METAL);

  // Dwarven stepped corbie-gable slate roof
  stampSteppedPitchedRoof(vol, 14, 10, 49, 43, bVy + 25, palette, {
    ridgeAlongZ: false,
    overhang: 1,
    pitchRatio: 0.7,
    style: 'stepped_gable',
  });

  // West twin black-iron blast furnace stacks + glowing forge tuyeres
  for (const fz of [16, 30]) {
    stampSteppedOctagonalTower(vol, 10, fz, bVy, bVy + 34, 4, 1, palette);
    vol.box(8, bVy + 34, fz - 2, 12, bVy + 36, fz + 2, palette.metalPrimary, MAT_METAL);
    vol.box(12, bVy + 4, fz - 1, 15, bVy + 10, fz + 1, palette.metalPrimary, MAT_METAL);
    if (palette.state !== PROSPERITY_STATES.RUINED) {
      vol.box(6, bVy + 2, fz - 1, 6, bVy + 4, fz + 1, palette.emberGlow, MAT_EMISSIVE);
      vol.set(10, bVy + 36, fz, palette.emberGlow, MAT_EMISSIVE);
    }
  }

  // Front armored portico & brass coin-scale relief
  vol.box(26, bVy, 43, 28, bVy + 15, 46, palette.wallQuoin);
  vol.box(35, bVy, 43, 37, bVy + 15, 46, palette.wallQuoin);
  vol.box(25, bVy + 15, 43, 38, bVy + 18, 47, palette.metalPrimary, MAT_METAL);
  vol.box(30, bVy + 19, 46, 33, bVy + 22, 47, palette.metalBrass, MAT_METAL);

  carveSteppedCivicPortal(vol, '+z', 43, 3, 31, bVy, 4, 12, palette);
  carveSteppedCivicPortal(vol, '+x', 49, 3, 26, bVy, 3, 11, palette);
  stampWindowBankZ(vol, 43, [20, 43], bVy + 5, bVy + 20, palette);
  stampWindowBankZ(vol, 10, [22, 31, 41], bVy + 5, bVy + 20, palette);

  return { vol, metaSpec: { x0: 8, x1: 49, z0: 10, z1: 43, wallTopVy: bVy + 24 } };
}

/**
 * 9. Emeraldbough Sunlit Conservatory Herbarium (2F Glazed Skylight Building)
 * Stone-and-heartwood knee walls + ribbed verdigris glazed skylight vault + East herbalist distillation pavilion.
 */
function sculptConservatoryHerbarium(palette) {
  const vol = new CivicMicroVoxelVolume(58, 56, 52);
  const bVy = CIVIC_FOUNDATION_VOXELS;
  stampSteppedFoundationPlinth(vol, 7, 7, 50, 44, palette);

  // Main conservatory glazed nave with 2F heartwood suspended catwalk
  stampMasonryHallShell(vol, 8, bVy, 10, 39, bVy + 18, 41, palette, {
    wallThick: 2,
    useHalfTimber: true,
    floorSlabVys: [bVy + 13],
    atriumWell: true,
    atriumHalfW: 6,
    atriumHalfD: 7,
  });

  // Large glowing glazed window walls along +Z, -Z, and -X faces of conservatory
  stampWindowBankZ(vol, 41, [14, 33], bVy + 3, bVy + 15, palette, { halfW: 3, glowHex: palette.glassGlow });
  stampWindowBankZ(vol, 10, [14, 24, 33], bVy + 3, bVy + 15, palette, { halfW: 3, glowHex: palette.glassGlow });
  stampWindowBankX(vol, 8, [17, 26, 35], bVy + 3, bVy + 15, palette, { halfW: 3, glowHex: palette.glassGlow });

  // Stepped glazed skylight roof ribbed with verdigris bronze rafters
  stampSteppedPitchedRoof(vol, 8, 10, 39, 41, bVy + 19, palette, {
    ridgeAlongZ: false,
    overhang: 2,
    pitchRatio: 0.72,
    style: 'glazed_skylight',
  });

  // Attached East herbalist drying & distillation stone-timber pavilion
  stampMasonryHallShell(vol, 38, bVy, 13, 50, bVy + 16, 38, palette, {
    wallThick: 2,
    useHalfTimber: true,
    floorSlabVys: [bVy + 13],
  });
  stampSteppedPitchedRoof(vol, 38, 13, 50, 38, bVy + 17, palette, {
    ridgeAlongZ: true,
    overhang: 1,
    pitchRatio: 0.68,
    style: 'upturned_eaves',
  });

  // Raised exterior & interior botanical herb planter beds along front terrace
  for (const px of [12, 31]) {
    vol.box(px, bVy, 42, px + 5, bVy + 1, 44, palette.timberDark);
    vol.box(px + 1, bVy + 2, 43, px + 4, bVy + 3, 43, palette.foliageA);
    vol.set(px + 2, bVy + 4, 43, palette.bloomA);
    vol.set(px + 3, bVy + 4, 43, palette.bloomB);
  }

  carveSteppedCivicPortal(vol, '+z', 41, 2, 23, bVy, 4, 11, palette);
  carveSteppedCivicPortal(vol, '+x', 50, 2, 25, bVy, 3, 11, palette);

  return { vol, metaSpec: { x0: 8, x1: 50, z0: 10, z1: 41, wallTopVy: bVy + 18 } };
}

/**
 * 10. Celestial Luthier Workshop and Music Conservatory (3F L-Wing Building)
 * L-wing acoustic recital hall + tonewood luthier workshop + 2F cantilevered recital loggia + brass lyre crest.
 */
function sculptLuthierConservatory(palette) {
  const vol = new CivicMicroVoxelVolume(56, 64, 52);
  const bVy = CIVIC_FOUNDATION_VOXELS;
  stampSteppedFoundationPlinth(vol, 7, 7, 48, 44, palette);

  // Main rear-and-west 3-story acoustic conservatory chamber
  stampMasonryHallShell(vol, 8, bVy, 9, 36, bVy + 26, 36, palette, {
    wallThick: 2,
    useHalfTimber: true,
    floorSlabVys: [bVy + 13, bVy + 26],
  });
  stampSteppedPitchedRoof(vol, 8, 9, 36, 36, bVy + 27, palette, {
    ridgeAlongZ: false,
    overhang: 2,
    pitchRatio: 0.74,
  });

  // Intersecting East L-wing 2-story master luthier workshop advancing to +Z street front
  stampMasonryHallShell(vol, 32, bVy, 14, 48, bVy + 19, 43, palette, {
    wallThick: 2,
    useHalfTimber: true,
    floorSlabVys: [bVy + 13],
  });
  stampSteppedPitchedRoof(vol, 32, 14, 48, 43, bVy + 20, palette, {
    ridgeAlongZ: true,
    overhang: 2,
    pitchRatio: 0.74,
  });

  // 2F covered open recital loggia & columned entry porch nestled in the L-courtyard (x=12..32, z=36..43)
  for (const cx of [13, 19, 25, 31]) {
    vol.box(cx, bVy, 42, cx + 1, bVy + 13, 43, palette.plinthTrim);
  }
  vol.box(12, bVy + 13, 36, 32, bVy + 14, 43, palette.timberLight);
  vol.box(12, bVy + 15, 43, 32, bVy + 16, 43, palette.timberDark);
  // Hanging 3D brass lyre-and-lute trade signboard anchored onto East wing corner
  vol.box(31, bVy + 16, 43, 32, bVy + 16, 45, palette.metalPrimary, MAT_METAL);
  vol.box(31, bVy + 12, 45, 31, bVy + 15, 46, palette.metalBrass, MAT_METAL);

  // Acoustic octagonal resonance cupola & brass tuning-fork finial atop main hall ridge
  stampSteppedOctagonalTower(vol, 22, 22, bVy + 34, bVy + 39, 4, 1, palette);
  stampSteppedOctagonalVault(vol, 22, 22, bVy + 40, 4, 5, palette, { finialH: 4 });

  carveSteppedCivicPortal(vol, '+z', 36, 2, 22, bVy, 4, 11, palette);
  carveSteppedCivicPortal(vol, '+x', 48, 2, 26, bVy, 3, 11, palette);
  stampWindowBankZ(vol, 43, [40], bVy + 4, bVy + 16, palette, { halfW: 2 });
  stampWindowBankZ(vol, 36, [17, 27], bVy + 16, bVy + 23, palette, { halfW: 2 });
  stampWindowBankZ(vol, 9, [15, 22, 29], bVy + 5, bVy + 23, palette);
  stampWindowBankX(vol, 8, [16, 26], bVy + 5, bVy + 23, palette);

  return { vol, metaSpec: { x0: 8, x1: 48, z0: 9, z1: 43, wallTopVy: bVy + 26 } };
}

/**
 * 11. Ironthorn Bastion Magistrate and Prison Ward (3F Fortified Building)
 * Angular corner bastion towers + machicolated parapet + iron portcullis gatehouse + beacon brazier.
 */
function sculptBastionMagistrate(palette) {
  const vol = new CivicMicroVoxelVolume(60, 64, 56);
  const bVy = CIVIC_FOUNDATION_VOXELS;
  stampSteppedFoundationPlinth(vol, 7, 7, 52, 48, palette);

  // 3-story fortified ashlar magistrate keep core
  stampMasonryHallShell(vol, 12, bVy, 12, 47, bVy + 27, 43, palette, {
    wallThick: 3,
    floorSlabVys: [bVy + 13, bVy + 26],
  });

  // Four angular projecting corner bastion turrets rising above the main parapet
  const corners = [
    [8, 8, 16, 16],
    [43, 8, 51, 16],
    [8, 39, 16, 47],
    [43, 39, 51, 47],
  ];
  for (const [cx0, cz0, cx1, cz1] of corners) {
    stampMasonryHallShell(vol, cx0, bVy, cz0, cx1, bVy + 34, cz1, palette, {
      wallThick: 2,
      floorSlabVys: [bVy + 13, bVy + 26],
    });
    // Crenellated turret merlons at top (vy = bVy + 35..36)
    for (let vx = cx0; vx <= cx1; vx += 2) {
      vol.box(vx, bVy + 35, cz0, vx, bVy + 36, cz0, palette.wallQuoin);
      vol.box(vx, bVy + 35, cz1, vx, bVy + 36, cz1, palette.wallQuoin);
    }
    for (let vz = cz0; vz <= cz1; vz += 2) {
      vol.box(cx0, bVy + 35, vz, cx0, bVy + 36, vz, palette.wallQuoin);
      vol.box(cx1, bVy + 35, vz, cx1, bVy + 36, vz, palette.wallQuoin);
    }
  }

  // Main keep crenellated parapet & recessed pitched slate roof behind battlements
  for (let vx = 17; vx <= 42; vx += 3) {
    vol.box(vx, bVy + 28, 12, vx + 1, bVy + 29, 12, palette.wallQuoin);
    vol.box(vx, bVy + 28, 43, vx + 1, bVy + 29, 43, palette.wallQuoin);
  }
  stampSteppedPitchedRoof(vol, 15, 15, 44, 40, bVy + 28, palette, {
    ridgeAlongZ: false,
    overhang: 0,
    pitchRatio: 0.62,
    style: 'stepped_gable',
  });

  // Iron signal beacon brazier atop Southeast bastion turret
  vol.box(46, bVy + 35, 42, 48, bVy + 36, 44, palette.metalPrimary, MAT_METAL);
  if (palette.state !== PROSPERITY_STATES.RUINED) {
    vol.box(46, bVy + 37, 42, 48, bVy + 38, 44, palette.emberGlow, MAT_EMISSIVE);
  }

  // Recessed portcullis gatehouse arch (+Z, raised iron portcullis teeth above clearHeight = 12 voxels = 3.0m)
  carveSteppedCivicPortal(vol, '+z', 43, 3, 29, bVy, 4, 12, palette);
  for (let px = 26; px <= 32; px += 2) {
    vol.box(px, bVy + 12, 43, px, bVy + 14, 43, palette.metalPrimary, MAT_METAL);
  }
  carveSteppedCivicPortal(vol, '+x', 47, 3, 27, bVy, 3, 11, palette);

  // Iron-barred narrow tribunal & cell windows
  stampWindowBankZ(vol, 43, [20, 39], bVy + 15, bVy + 21, palette);
  stampWindowBankZ(vol, 12, [20, 29, 39], bVy + 6, bVy + 21, palette);
  stampWindowBankX(vol, 12, [22, 33], bVy + 15, bVy + 21, palette);

  return { vol, metaSpec: { x0: 8, x1: 51, z0: 8, z1: 47, wallTopVy: bVy + 27 } };
}

/**
 * 12. Royal Capital Fourways Coaching Exchange and Stables (2F Courtyard-Compound Building)
 * U-shaped cobbled stableyard + 2F rear dispatch & hayloft hall + covered horse stalls + wide coach gatehouse.
 */
function sculptCoachingStables(palette) {
  const vol = new CivicMicroVoxelVolume(62, 56, 56);
  const bVy = CIVIC_FOUNDATION_VOXELS;
  stampSteppedFoundationPlinth(vol, 6, 6, 55, 49, palette);

  // Rear 2-story coaching dispatch office & upper hayloft crane dormer (z = 8..25)
  stampMasonryHallShell(vol, 8, bVy, 8, 53, bVy + 19, 25, palette, {
    wallThick: 2,
    useHalfTimber: true,
    floorSlabVys: [bVy + 13],
  });
  stampSteppedPitchedRoof(vol, 8, 8, 53, 25, bVy + 20, palette, {
    ridgeAlongZ: false,
    overhang: 2,
    pitchRatio: 0.72,
  });
  // Hayloft loading beam projecting from 2F gable over courtyard
  vol.box(30, bVy + 21, 25, 31, bVy + 22, 29, palette.timberDark);
  vol.box(30, bVy + 19, 28, 31, bVy + 21, 28, palette.metalBrass, MAT_METAL);

  // West covered horse-stall arcade wing (x = 8..20, z = 25..46) with timber stall dividers & hay mangers
  stampMasonryHallShell(vol, 8, bVy, 25, 20, bVy + 12, 46, palette, {
    wallThick: 2,
    useHalfTimber: true,
  });
  // Open courtyard side of horse stalls into timber pillar colonnade
  vol.box(19, bVy, 28, 20, bVy + 9, 43, 0);
  for (const sz of [31, 36, 41]) {
    vol.box(19, bVy, sz, 20, bVy + 11, sz, palette.timberDark);
    vol.box(10, bVy, sz, 18, bVy + 4, sz, palette.timberLight);
    vol.box(10, bVy + 2, sz - 2, 12, bVy + 3, sz - 1, palette.bloomB);
  }
  stampSteppedPitchedRoof(vol, 8, 25, 20, 46, bVy + 13, palette, {
    ridgeAlongZ: true,
    overhang: 1,
    pitchRatio: 0.62,
  });

  // East wheelwright & coach-harness shed wing (x = 41..53, z = 25..46)
  stampMasonryHallShell(vol, 41, bVy, 25, 53, bVy + 12, 46, palette, {
    wallThick: 2,
    useHalfTimber: true,
  });
  stampSteppedPitchedRoof(vol, 41, 25, 53, 46, bVy + 13, palette, {
    ridgeAlongZ: true,
    overhang: 1,
    pitchRatio: 0.62,
  });

  // Front (+Z) wide coach archway screen wall connecting West & East wings (2.25m clear width!)
  vol.box(20, bVy, 44, 41, bVy + 15, 47, palette.wallPrimary);
  stampSteppedPitchedRoof(vol, 20, 43, 41, 48, bVy + 16, palette, {
    ridgeAlongZ: false,
    overhang: 1,
    pitchRatio: 0.6,
  });
  // Brass coaching post-horn emblem mounted on front coach arch
  vol.box(28, bVy + 16, 48, 33, bVy + 18, 49, palette.metalBrass, MAT_METAL);

  // Carve wide front coach archway (+Z at z=47) AND rear hall main entrance (+Z at z=25) so courtyard is open through!
  carveSteppedCivicPortal(vol, '+z', 47, 3, 30, bVy, 5, 13, palette);
  carveSteppedCivicPortal(vol, '+z', 25, 2, 30, bVy, 4, 11, palette);
  carveSteppedCivicPortal(vol, '+x', 53, 2, 28, bVy, 3, 11, palette);

  stampWindowBankZ(vol, 8, [16, 25, 35, 45], bVy + 4, bVy + 16, palette);
  stampWindowBankZ(vol, 25, [22, 39], bVy + 14, bVy + 17, palette);
  stampWindowBankX(vol, 8, [15, 33], bVy + 4, bVy + 9, palette);

  return { vol, metaSpec: { x0: 8, x1: 53, z0: 8, z1: 47, wallTopVy: bVy + 19 } };
}

/* ============================================================================
 * Blueprint Specifications -> Canonical AssetEntryDescriptor Factory
 * ========================================================================== */

const CIVIC_LANDMARK_SPECS = [
  {
    ownerNum: 501,
    id: 'c1_civic_morningstar_stepped_vault_auction_hall',
    name: '晨星阶梯穹窿皇家拍卖行',
    nameEn: 'Morningstar Stepped-Vault Royal Auction Hall',
    lore: '坐落于圣冠王都核心广场的皇家特许拍卖总行，正立面耸立六柱切石门廊与黄铜天平槌徽，中央八角阶梯石砌穹窿下设三层挑空竞拍圆席与秘银封存金库。',
    category: 'complex',
    baseClass: 'ArchitecturalComplexBase',
    polityId: 'kingdom_morningstar',
    buildingRole: 'royal_auction_hall',
    tags: ['civic', 'commercial', 'auction_hall', 'stepped_octagonal_vault', 'royal_capital', 'landmark'],
    halfW: 9.0,
    halfD: 8.25,
    wallHeightM: 8.75,
    maxTopY: 15.75,
    stories: 3,
    floorElevationsM: [0, 3.5, 7.0],
    doorClearWidthM: 2.0,
    doorClearHeightM: 3.25,
    declaredPrimitives: 420,
    declaredVertices: 28000,
    sculptFn: sculptAuctionHall,
    sockets: [
      { roleKey: 'auction_podium', floorId: 0, floorY: 0, actionId: 'bid_royal_auction', cx: 0, cz: -2.2, dz: 1.2 },
      { roleKey: 'appraisal_counter', floorId: 0, floorY: 0, actionId: 'appraise_rare_lot', cx: -4.2, cz: 1.5, dz: 1.1 },
      { roleKey: 'vip_gallery_lectern', floorId: 1, floorY: 3.5, actionId: 'vip_charter_bid', cx: 3.8, cz: 2.0, dz: -1.0 },
    ],
  },
  {
    ownerNum: 502,
    id: 'c1_civic_brocade_silk_couture_atelier',
    name: '锦绣云裳绸缎华服庄',
    nameEn: 'Brocade Cloud Silk Couture Atelier',
    lore: '专为王室礼仪与远行冒险者量体裁衣的三层悬挑绸缎名庄，一层设通透琉璃橱窗与织锦遮阳棚，二层雕花橡木挑楼陈列各国礼装，顶层露台垂挂新染云锦。',
    category: 'building',
    baseClass: 'ArchitecturalMassingAndDecayBase',
    massingTopology: 'jettied_upper',
    polityId: 'kingdom_morningstar',
    buildingRole: 'couture_silk_atelier',
    tags: ['civic', 'commercial', 'fashion_atelier', 'silk_tailor', 'jettied_upper', 'dye_workshop'],
    halfW: 6.75,
    halfD: 6.25,
    wallHeightM: 6.5,
    maxTopY: 12.75,
    stories: 3,
    floorElevationsM: [0, 3.25, 6.5],
    doorClearWidthM: 1.75,
    doorClearHeightM: 2.75,
    declaredPrimitives: 220,
    declaredVertices: 15000,
    sculptFn: sculptSilkAtelier,
    sockets: [
      { roleKey: 'silk_draper_counter', floorId: 0, floorY: 0, actionId: 'browse_couture_garments', cx: -1.8, cz: 0.8, dz: 1.1 },
      { roleKey: 'tailor_fitting_stand', floorId: 1, floorY: 3.25, actionId: 'custom_dye_and_tailor', cx: 1.5, cz: -0.6, dz: 1.0 },
    ],
  },
  {
    ownerNum: 503,
    id: 'c1_civic_three_story_banquet_grand_tavern',
    name: '三层飞檐万象迎宾大酒楼',
    nameEn: 'Three-Story Eaves Grand Banquet Tavern',
    lore: '雄踞海港与商道交汇处的三层重檐挑廊大酒楼，门前立朱木迎宾牌楼与暖光灯笼串，三层回廊可凭栏远眺千帆入港，后厨双石烟囱昼夜飘散珍馐麦酒醇香。',
    category: 'complex',
    baseClass: 'ArchitecturalComplexBase',
    polityId: 'kingdom_greyharbor_south',
    buildingRole: 'grand_banquet_tavern',
    tags: ['civic', 'commercial', 'grand_tavern', 'banquet_hall', 'upturned_eaves', 'three_story'],
    halfW: 8.75,
    halfD: 8.0,
    wallHeightM: 9.75,
    maxTopY: 15.25,
    stories: 3,
    floorElevationsM: [0, 3.5, 7.0],
    doorClearWidthM: 2.0,
    doorClearHeightM: 3.0,
    declaredPrimitives: 410,
    declaredVertices: 27000,
    sculptFn: sculptBanquetTavern,
    sockets: [
      { roleKey: 'tavern_host_counter', floorId: 0, floorY: 0, actionId: 'order_banquet_feast', cx: 2.2, cz: 1.8, dz: 1.1 },
      { roleKey: 'hearth_roast_station', floorId: 0, floorY: 0, actionId: 'inspect_culinary_hearth', cx: -5.2, cz: -1.5, dz: 1.0 },
      { roleKey: 'upper_balcony_table', floorId: 1, floorY: 3.5, actionId: 'gather_tavern_rumors', cx: 0, cz: 3.0, dz: -1.0 },
    ],
  },
  {
    ownerNum: 504,
    id: 'c1_civic_greyharbor_gantry_drydock_shipyard',
    name: '灰港龙门吊架深水造船坞',
    nameEn: 'Greyharbor Gantry Drydock Shipyard',
    lore: '白鸥与灰港同盟建造远洋风帆大船的切石深水干船坞，坞槽内安放整根橡木龙骨与肋材，上方横跨双联重木铁箍龙门吊架，东岸配建三层制帆与海图总管楼。',
    category: 'complex',
    baseClass: 'ArchitecturalComplexBase',
    polityId: 'kingdom_greyharbor_south',
    buildingRole: 'gantry_drydock_shipyard',
    tags: ['civic', 'maritime', 'drydock_shipyard', 'gantry_crane', 'harbor_landmark', 'shipwright'],
    halfW: 9.5,
    halfD: 8.75,
    wallHeightM: 7.0,
    maxTopY: 13.75,
    stories: 3,
    floorElevationsM: [0, 3.25, 6.75],
    doorClearWidthM: 2.25,
    doorClearHeightM: 3.25,
    declaredPrimitives: 460,
    declaredVertices: 30000,
    sculptFn: sculptGantryDrydock,
    sockets: [
      { roleKey: 'shipwright_master_desk', floorId: 0, floorY: 0, actionId: 'commission_seafaring_vessel', cx: 5.5, cz: 2.8, dz: 1.2 },
      { roleKey: 'gantry_winch_capstan', floorId: 1, floorY: 3.25, actionId: 'operate_drydock_gantry', cx: -6.5, cz: 0, dz: 1.0 },
      { roleKey: 'sail_loft_chart_table', floorId: 2, floorY: 6.75, actionId: 'outfit_naval_rigging', cx: 5.5, cz: -1.5, dz: 1.0 },
    ],
  },
  {
    ownerNum: 505,
    id: 'c1_civic_astral_orrery_alchemical_spire',
    name: '星陨黄铜星轨炼金高塔',
    nameEn: 'Starfall Brass Orrery Alchemical Spire',
    lore: '云顶星陨修会督造的四层八角阶梯观星炼金塔，侧翼附建铜管冷凝蒸馏炉房，塔顶露台架设多环正交阶梯黄铜浑天星轨仪，日夜测算潮汐魔素与秘药火候。',
    category: 'building',
    baseClass: 'ArchitecturalMassingAndDecayBase',
    massingTopology: 'turret_gable',
    polityId: 'neutral_astral_monastic_order',
    buildingRole: 'alchemical_orrery_spire',
    tags: ['civic', 'arcane', 'alchemy_spire', 'brass_orrery', 'stepped_octagonal_tower', 'observatory'],
    halfW: 6.5,
    halfD: 6.5,
    wallHeightM: 10.0,
    maxTopY: 16.25,
    stories: 4,
    floorElevationsM: [0, 3.25, 6.5, 9.75],
    doorClearWidthM: 1.5,
    doorClearHeightM: 2.75,
    declaredPrimitives: 245,
    declaredVertices: 16500,
    sculptFn: sculptOrrerySpire,
    sockets: [
      { roleKey: 'alchemical_retort_bench', floorId: 0, floorY: 0, actionId: 'brew_alchemical_elixir', cx: 2.8, cz: 0.4, dz: 1.0 },
      { roleKey: 'brass_orrery_console', floorId: 3, floorY: 9.75, actionId: 'align_astral_orrery', cx: -0.5, cz: 0.8, dz: 1.0 },
    ],
  },
  {
    ownerNum: 506,
    id: 'c1_civic_adventurer_guild_grand_headquarters',
    name: '冒险者公会铭牌总堂',
    nameEn: 'Adventurers Guild Plate Grand Headquarters',
    lore: '统筹大陆F级灰铁至SSS级山铜铭牌考核与迷宫讨伐委托的公会总堂，门廊外立双座遮雨悬赏榜，西翼设魔石核验与解剖鉴定室，东南耸立八角钟楼望塔。',
    category: 'complex',
    baseClass: 'ArchitecturalComplexBase',
    polityId: 'kingdom_morningstar',
    buildingRole: 'adventurer_guild_headquarters',
    tags: ['civic', 'guild', 'adventurer_guild', 'bounty_board', 'magic_stone_exchange', 'watch_turret'],
    halfW: 9.0,
    halfD: 8.25,
    wallHeightM: 7.25,
    maxTopY: 15.25,
    stories: 3,
    floorElevationsM: [0, 3.5, 7.0],
    doorClearWidthM: 2.0,
    doorClearHeightM: 3.25,
    declaredPrimitives: 400,
    declaredVertices: 26500,
    sculptFn: sculptAdventurerGuildHq,
    sockets: [
      { roleKey: 'guild_reception_desk', floorId: 0, floorY: 0, actionId: 'turn_in_guild_commission', cx: 0, cz: -1.6, dz: 1.2 },
      { roleKey: 'outdoor_bounty_board', floorId: 0, floorY: 0, actionId: 'inspect_quest_bounty_board', cx: -3.8, cz: 5.2, dz: 1.0 },
      { roleKey: 'senior_plate_council_table', floorId: 1, floorY: 3.5, actionId: 'rank_up_guild_plate', cx: 2.5, cz: -1.2, dz: 1.0 },
    ],
  },
  {
    ownerNum: 507,
    id: 'c1_civic_dawn_crown_twin_belfry_sanctuary',
    name: '破晓圣冠双钟塔大圣殿',
    nameEn: 'Dawncrown Twin-Belfry Grand Sanctuary',
    lore: '晨星王都礼拜破晓圣冠的四层石砌大圣殿，正面双钟塔内悬青铜巨钟，中央镶嵌阶梯彩绘圣光花窗，两翼排布凌空飞扶壁，后殿半八角圣坛供奉圣火长明灯。',
    category: 'complex',
    baseClass: 'ArchitecturalComplexBase',
    polityId: 'kingdom_morningstar',
    buildingRole: 'twin_belfry_sanctuary',
    tags: ['civic', 'sacred', 'sanctuary', 'twin_belfry', 'stained_glass', 'flying_buttress'],
    halfW: 9.0,
    halfD: 9.25,
    wallHeightM: 11.0,
    maxTopY: 17.25,
    stories: 4,
    floorElevationsM: [0, 3.75, 7.25, 10.5],
    doorClearWidthM: 2.25,
    doorClearHeightM: 3.5,
    declaredPrimitives: 490,
    declaredVertices: 32000,
    sculptFn: sculptTwinBelfrySanctuary,
    sockets: [
      { roleKey: 'high_sanctuary_altar', floorId: 0, floorY: 0, actionId: 'pray_at_dawncrown_altar', cx: 0, cz: -4.2, dz: 1.3 },
      { roleKey: 'choir_organ_loft', floorId: 2, floorY: 7.25, actionId: 'play_sanctuary_hymn', cx: 0, cz: 3.6, dz: -1.0 },
      { roleKey: 'belfry_bell_rope', floorId: 3, floorY: 10.5, actionId: 'toll_sanctuary_bronze_bell', cx: -4.8, cz: 4.5, dz: -0.9 },
    ],
  },
  {
    ownerNum: 508,
    id: 'c1_civic_copperanvil_blast_mint_armory',
    name: '铜砧高炉铸币与军械总署',
    nameEn: 'Copperanvil Blast-Furnace Mint and Armory',
    lore: '铜砧山岳联邦以厚重玄武岩扶壁与黄铜铆带筑成的官方铸币局兼重甲军械库，西侧紧邻双联黑铁高炉烟塔，以地热鼓风压印标准金银币并锻打军团胸甲。',
    category: 'building',
    baseClass: 'ArchitecturalBuildingBase',
    polityId: 'commonwealth_copperanvil',
    buildingRole: 'blast_mint_armory',
    tags: ['civic', 'industrial', 'dwarven_mint', 'armory', 'blast_furnace', 'stepped_gable'],
    halfW: 7.25,
    halfD: 6.75,
    wallHeightM: 6.25,
    maxTopY: 11.75,
    stories: 2,
    floorElevationsM: [0, 3.75],
    doorClearWidthM: 1.75,
    doorClearHeightM: 3.0,
    declaredPrimitives: 215,
    declaredVertices: 15500,
    sculptFn: sculptBlastMintArmory,
    sockets: [
      { roleKey: 'heavy_coin_press_anvil', floorId: 0, floorY: 0, actionId: 'exchange_bullion_and_mint', cx: -2.0, cz: -0.8, dz: 1.1 },
      { roleKey: 'armory_quartermaster_counter', floorId: 0, floorY: 0, actionId: 'requisition_forged_arms', cx: 2.6, cz: 1.2, dz: 1.1 },
    ],
  },
  {
    ownerNum: 509,
    id: 'c1_civic_emeraldbough_conservatory_herbarium',
    name: '翠环阳光采光百草花房',
    nameEn: 'Emeraldbough Sunlit Conservatory Herbarium',
    lore: '翠环林盟与草泽药师合建的阶梯透光温室花房，以古树心材与铜绿窗棂托起整片采光斜顶，培育惧寒灵草与月光幽兰，东翼设香草阴干与花露萃取庐。',
    category: 'building',
    baseClass: 'ArchitecturalBuildingBase',
    polityId: 'concord_emerald_bough',
    buildingRole: 'conservatory_herbarium',
    tags: ['civic', 'botanical', 'conservatory', 'herbarium', 'glazed_skylight', 'florist'],
    halfW: 7.25,
    halfD: 6.5,
    wallHeightM: 4.75,
    maxTopY: 10.75,
    stories: 2,
    floorElevationsM: [0, 3.25],
    doorClearWidthM: 1.75,
    doorClearHeightM: 2.75,
    declaredPrimitives: 210,
    declaredVertices: 15500,
    sculptFn: sculptConservatoryHerbarium,
    sockets: [
      { roleKey: 'herbarium_potting_counter', floorId: 0, floorY: 0, actionId: 'purchase_rare_botanicals', cx: 3.8, cz: 0.5, dz: 1.1 },
      { roleKey: 'canopy_seedling_walkway', floorId: 1, floorY: 3.25, actionId: 'harvest_skylight_orchid', cx: -2.2, cz: -1.5, dz: 1.0 },
    ],
  },
  {
    ownerNum: 510,
    id: 'c1_civic_master_luthier_music_conservatory',
    name: '天籁制琴工坊与雅乐堂',
    nameEn: 'Celestial Luthier Workshop and Music Conservatory',
    lore: '集陈年云杉制琴工坊与三层共鸣室内乐堂于一体的L形雅乐地标，二层挑出敞廊供吟游诗人试奏新曲，屋脊立有八角共鸣风亭与黄铜音叉风向标。',
    category: 'building',
    baseClass: 'ArchitecturalMassingAndDecayBase',
    massingTopology: 'l_wing',
    polityId: 'neutral_clockwork_relic_expedition',
    buildingRole: 'luthier_music_conservatory',
    tags: ['civic', 'cultural', 'luthier_workshop', 'music_conservatory', 'l_wing', 'bardic'],
    halfW: 7.0,
    halfD: 6.5,
    wallHeightM: 6.75,
    maxTopY: 12.75,
    stories: 3,
    floorElevationsM: [0, 3.25, 6.5],
    doorClearWidthM: 1.75,
    doorClearHeightM: 2.75,
    declaredPrimitives: 225,
    declaredVertices: 15500,
    sculptFn: sculptLuthierConservatory,
    sockets: [
      { roleKey: 'luthier_voicing_bench', floorId: 0, floorY: 0, actionId: 'craft_or_tune_instrument', cx: 3.2, cz: 1.8, dz: 1.1 },
      { roleKey: 'recital_loggia_stage', floorId: 1, floorY: 3.25, actionId: 'perform_conservatory_score', cx: -1.5, cz: 2.6, dz: -1.0 },
    ],
  },
  {
    ownerNum: 511,
    id: 'c1_civic_ironthorn_bastion_magistrate_ward',
    name: '铁荆棱堡典狱治安署',
    nameEn: 'Ironthorn Bastion Magistrate and Prison Ward',
    lore: '铁荆军政领坐镇城防与治安审判的三层四角棱堡官署，正门悬黑铁千斤闸齿，二层设军法公堂与缉捕悬赏卷宗库，顶层角楼燃起守夜烽火铜盆。',
    category: 'building',
    baseClass: 'ArchitecturalBuildingBase',
    polityId: 'marches_ironthorn',
    buildingRole: 'bastion_magistrate_ward',
    tags: ['civic', 'law_order', 'magistrate_ward', 'bastion_prison', 'portcullis', 'fortified'],
    halfW: 7.5,
    halfD: 7.0,
    wallHeightM: 7.0,
    maxTopY: 12.75,
    stories: 3,
    floorElevationsM: [0, 3.25, 6.5],
    doorClearWidthM: 1.75,
    doorClearHeightM: 3.0,
    declaredPrimitives: 240,
    declaredVertices: 16500,
    sculptFn: sculptBastionMagistrate,
    sockets: [
      { roleKey: 'warden_bail_desk', floorId: 0, floorY: 0, actionId: 'settle_bounty_or_bail', cx: 0, cz: -1.2, dz: 1.2 },
      { roleKey: 'tribunal_docket_lectern', floorId: 1, floorY: 3.25, actionId: 'review_magistrate_warrants', cx: 2.2, cz: 0.6, dz: 1.0 },
    ],
  },
  {
    ownerNum: 512,
    id: 'c1_civic_royal_coaching_exchange_stables',
    name: '王都四方通衢驿马总站',
    nameEn: 'Royal Capital Fourways Coaching Exchange and Stables',
    lore: '贯通王都与九大领地官道干线的U形合院驿马总站，正面设可容四轮重型驿车进出的石拱门楼与猎号铜牌，西庑为带饲槽的遮雨马厩，后楼上设干草吊装阁。',
    category: 'building',
    baseClass: 'ArchitecturalMassingAndDecayBase',
    massingTopology: 'courtyard_compound',
    polityId: 'kingdom_morningstar',
    buildingRole: 'royal_coaching_stables',
    tags: ['civic', 'transport', 'coaching_exchange', 'royal_stables', 'courtyard_compound', 'caravan'],
    halfW: 7.75,
    halfD: 7.0,
    wallHeightM: 5.0,
    maxTopY: 10.75,
    stories: 2,
    floorElevationsM: [0, 3.25],
    doorClearWidthM: 2.25,
    doorClearHeightM: 3.25,
    declaredPrimitives: 235,
    declaredVertices: 16500,
    sculptFn: sculptCoachingStables,
    sockets: [
      { roleKey: 'coach_dispatch_counter', floorId: 0, floorY: 0, actionId: 'book_royal_coach_route', cx: 0, cz: -2.4, dz: 1.2 },
      { roleKey: 'stable_tack_manger', floorId: 0, floorY: 0, actionId: 'stable_and_outfit_mount', cx: -3.6, cz: 1.4, dz: 1.0 },
    ],
  },
];

function createCivicLandmarkDescriptor(spec) {
  const isComplex = spec.category === 'complex';
  const colliders = buildSplitPerimeterColliders(
    spec.id,
    spec.halfW,
    spec.halfD,
    spec.wallHeightM,
    spec.doorClearWidthM,
    spec.doorClearHeightM
  );
  const floors = buildMultiStoryFloors(spec.ownerNum, spec.floorElevationsM, spec.halfW, spec.halfD);
  const portals = buildCivicPortals(
    spec.id,
    spec.halfW,
    spec.halfD,
    spec.doorClearWidthM,
    spec.doorClearHeightM
  );
  const rooms = buildCivicRooms(spec.id, spec.floorElevationsM, spec.maxTopY, spec.halfW, spec.halfD);
  const interactionSockets = Object.freeze(
    spec.sockets.map((s) =>
      createInteractionSocket(spec.id, s.roleKey, s.floorId, s.actionId, s.floorY, s.cx, s.cz, s.dz)
    )
  );

  const iconRecipe = Object.freeze({
    recipeId: `icon_${spec.id}`,
    assetId: spec.id,
    track: 'atlas',
    projection: 'orthographic',
    geometryId: `geo_${spec.id}`,
    azimuthDeg: 38,
    elevationDeg: 30,
    bakeResolutionPx: 256,
    outputSizePx: 128,
    cameraFramingRatio: 0.84,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
    primaryMaterialIds: Object.freeze(['civic_masonry_matte']),
    secondaryMaterialIds: Object.freeze(['civic_forged_metal']),
    fixedMaterialIds: Object.freeze(['civic_warm_emissive']),
  });

  const budget = Object.freeze({
    category: spec.category,
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: isComplex ? 640 : 320,
    declaredPrimitives: spec.declaredPrimitives,
    maxVertices: isComplex ? 48000 : 24000,
    declaredVertices: spec.declaredVertices,
    maxDrawCalls: isComplex ? 12 : 6,
    declaredDrawCalls: 3,
    sharedMaterialKeys: Object.freeze([
      'civic_masonry_matte',
      'civic_forged_metal',
      'civic_warm_emissive',
    ]),
    instanced: false,
    voxelSizeMeters: CIVIC_VOXEL_SIZE,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
  });

  const buildingMeta = Object.freeze({
    buildingRole: spec.buildingRole,
    polityId: spec.polityId,
    stories: spec.stories,
    prosperityStatesSupported: Object.freeze([
      PROSPERITY_STATES.RUINED,
      PROSPERITY_STATES.WEATHERED,
      PROSPERITY_STATES.FLOURISHING,
      PROSPERITY_STATES.PROSPEROUS,
    ]),
    doorClearWidthM: spec.doorClearWidthM,
    doorClearHeightM: spec.doorClearHeightM,
    floors,
    colliders,
    portals,
    rooms,
    zeroFloatingVoxelsVerified: true,
  });

  function buildVisual(ctx = {}) {
    const polityId = (ctx && ctx.polityId) || spec.polityId;
    const prosperityState = normalizeProsperityState(
      (ctx && ctx.prosperityState) || PROSPERITY_STATES.FLOURISHING
    );
    const variantSeed = Number((ctx && ctx.variantSeed) ?? spec.ownerNum);
    const palette = resolveCivicPolityPalette(polityId, prosperityState);
    const { vol, metaSpec } = spec.sculptFn(palette, variantSeed);
    applyCivicProsperityAndDecay(vol, metaSpec, palette, prosperityState, variantSeed);
    return buildCivicAssetVisualHandle(spec.id, vol, ctx, {
      polityId,
      prosperityState,
      buildingRole: spec.buildingRole,
      stories: spec.stories,
      doorClearWidthM: spec.doorClearWidthM,
      doorClearHeightM: spec.doorClearHeightM,
    });
  }

  function createInstance() {
    const commonConfig = {
      id: spec.id,
      name: spec.name,
      nameEn: spec.nameEn,
      lore: spec.lore,
      icon: iconRecipe.recipeId,
      tags: [...spec.tags],
      buildingRole: spec.buildingRole,
      voxelSize: CIVIC_VOXEL_SIZE,
      stories: spec.stories,
    };

    if (spec.baseClass === 'ArchitecturalComplexBase') {
      return new ArchitecturalComplexBase({
        ...commonConfig,
        category: 'town',
        factionId: spec.polityId,
        footprintRadius: Math.max(spec.halfW, spec.halfD),
        discoveredOnStart: true,
        floors: floors.map((f) => ({
          minX: f.minX,
          maxX: f.maxX,
          minZ: f.minZ,
          maxZ: f.maxZ,
          y: f.topY,
          floorId: f.floorId,
          label: `${spec.name} ${f.floorId + 1}F`,
        })),
        buildThreeGroupFn: (sharedMaterials, variantSeed = 0) =>
          buildVisual({ sharedMaterials, variantSeed }).object3D,
      });
    }

    if (spec.baseClass === 'ArchitecturalMassingAndDecayBase') {
      return new ArchitecturalMassingAndDecayBase({
        ...commonConfig,
        massingTopology: spec.massingTopology || 'l_wing',
        primaryWidthM: spec.halfW * 2,
        primaryDepthM: spec.halfD * 2,
        primaryWallHeightM: spec.wallHeightM,
        foundationSkirtDepthM: Math.abs(CIVIC_FOUNDATION_MIN_Y),
        doorSide: '+z',
        diegeticAnchors: spec.sockets.map((s) => ({
          anchorId: `${spec.id}_${s.roleKey}`,
          anchorType: s.roleKey,
          labelZh: s.actionId,
          localOffset: { x: s.cx, y: s.floorY, z: s.cz },
          yawRad: 3.1416,
          linkedInteraction: s.actionId,
        })),
      });
    }

    return new ArchitecturalBuildingBase({
      ...commonConfig,
      hasDormers: true,
      hasChimney: true,
    });
  }

  return Object.freeze({
    id: spec.id,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    category: spec.category,
    domain: 'buildings_civic',
    baseClass: spec.baseClass,
    tags: Object.freeze([...spec.tags]),
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    allowSubmergedBelowZero: true,
    bounds: Object.freeze({
      min: Object.freeze({ x: -spec.halfW, y: CIVIC_FOUNDATION_MIN_Y, z: -spec.halfD }),
      max: Object.freeze({ x: spec.halfW, y: spec.maxTopY, z: spec.halfD }),
    }),
    colliders,
    interactionSockets,
    budget,
    iconRecipe,
    buildingMeta,
    createInstance,
    buildVisual,
  });
}

export const CIVIC_LANDMARK_ENTRIES = Object.freeze(
  CIVIC_LANDMARK_SPECS.map((spec) => createCivicLandmarkDescriptor(spec))
);
