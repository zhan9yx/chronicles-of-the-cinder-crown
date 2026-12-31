/**
 * @file src/content/packs/buildings_civic/warfront_and_calamity_setpieces/at4_09_defense_supply_wagon.js
 * Stage 2 Atomic Asset Session 4 AT4-09 #4: `c8_war_defense_supply_wagon` (城防补给车).
 * Wartime city-defense heavy four-wheeled iron-bound military supply covered wagon
 * (`VS = 0.03125`, grounded cleanly at `minY = 0`) with four iron-shod spoked oak wheels,
 * twin forward draught shafts with iron hitch rings and sloped driver breastboard,
 * riveted black-iron reinforced oak cargo walls, iron-clasped ration crates, bundled
 * war-arrow sheaves, a red-cross field medical chest and iron-hooped water cask leaving
 * the rear bay open for `defense_supply_cargo_bay`, semi-arched iron hoops with a weathered
 * rainproof canvas tilt, a rear forged-iron oil lantern (`emissive_lamp`), plus rear windproof
 * canvas curtains and crimson city-defense garrison banners (`clothParts: 4`, `pin: 'top'`).
 */

import { VoxelCraftGrid, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish } from '../../../../core/VoxelV3SurfaceCraft.js';
import { hostSpec } from '../../../../core/authoring/PortDeclarations.js';

export const entryId = 'c8_war_defense_supply_wagon';

const VS = 0.03125; // 1/32 m/voxel (32 voxels = 1.0m)
const W = 58;
const H = 64;
const D = 92;
const MATERIAL_KEYS = Object.freeze(['timber', 'forged_metal', 'fabric', 'emissive_lamp']);

export const spec = Object.freeze({
  id: entryId,
  name: '城防补给车',
  category: 'vessel',
  voxelSizeMeters: VS,
  signals: Object.freeze(['cargo']),
});

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'cargo_wagon',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'c8_war_defense_supply_wagon_socket_civilian_aid_interact',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.56 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.94, z: 1.04 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.68 }) }),
    }),
  ]),
});

export const atomicSpec = hostSpec({
  id: 'defense_supply_cargo_bay',
  kind: 'cargo',
  socket: 'c8_war_defense_supply_wagon_socket_civilian_aid_interact',
  at: [0, 0.92, 0],
  clearanceM: [1.06, 0.88, 1.44],
  accepts: ['ration_crate', 'arrow_bundle', 'medical_pack', 'water_cask', 'cargo_crate', 'crate', 'water_container', 'barrel', 'ale_cask', 'grain_sack', 'burlap_sack', 'herb_bundle', 'potion_vial'],
});

export const interactionSockets = furnishingMeta.interactionSockets;
export const kineticParts = Object.freeze([]);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: `${entryId}_dry_bed`,
    kind: 'cargo_bed',
    closedShell: true,
    initialMass: 0,
    capacityLiters: 1100,
    boundsLocal: Object.freeze({
      min: Object.freeze([-0.54, 0.66, -0.82]),
      max: Object.freeze([0.54, 1.48, 1.06]),
    }),
  }),
]);

export const clothParts = Object.freeze([
  Object.freeze({
    id: 'defense_supply_wagon_tarp_xpbd',
    kind: 'tarp',
    position: Object.freeze([0, 1.92, 0.1]),
    size: Object.freeze([1.32, 1.62]),
    rotation: Object.freeze([-Math.PI * 0.5, 0, 0]),
    tint: 0xc5b89a,
    pin: 'top',
    amplitude: 0.05,
    phase: 0,
  }),
]);

export const riggingLines = Object.freeze([
  Object.freeze({ id: 'wagon_tarp_tie_l', material: 'rope', from: Object.freeze([-0.6, 1.12, -0.4]), to: Object.freeze([-0.6, 1.12, 0.9]), radiusM: 0.012 }),
  Object.freeze({ id: 'wagon_tarp_tie_r', material: 'rope', from: Object.freeze([0.6, 1.12, -0.4]), to: Object.freeze([0.6, 1.12, 0.9]), radiusM: 0.012 }),
  Object.freeze({ id: 'wagon_trace_l', material: 'rope', from: Object.freeze([-0.34, 0.48, -1.36]), to: Object.freeze([-0.34, 0.48, -2.5]), radiusM: 0.016 }),
  Object.freeze({ id: 'wagon_trace_r', material: 'rope', from: Object.freeze([0.34, 0.48, -1.36]), to: Object.freeze([0.34, 0.48, -2.5]), radiusM: 0.016 }),
]);

export const roomKit = Object.freeze({
  slots: Object.freeze([
    Object.freeze({ id: 'plan', kind: 'plan', at: Object.freeze([0, 0, 0]), yaw: 0, sizeM: Object.freeze([1.82, 2.0, 2.88]), options: Object.freeze(['primary_plan']) }),
    Object.freeze({ id: 'finish_trim', kind: 'wall', at: Object.freeze([0, 0.66, 0.1]), yaw: 0, sizeM: Object.freeze([1.0, 0.9, 0.1]), options: Object.freeze(['trim_oak', 'trim_iron']) }),
  ]),
  variants: Object.freeze([
    Object.freeze({
      id: 'primary_plan',
      kind: 'plan',
      use: 'landmark',
      rooms: Object.freeze([
        Object.freeze({ roomId: 'wagon_bed', floorId: 0, kind: 'bed', x: 0, z: 0.1, hx: 0.65, hz: 0.95, floorY: 0.66, ceiling: 1.3 }),
      ]),
      connectors: Object.freeze([]),
      targets: Object.freeze([
        Object.freeze({ id: 'wagon_bed_focus', kind: 'room', at: Object.freeze([0, 0.66, 0.1]) }),
      ]),
      parts: Object.freeze([
        Object.freeze({ id: 'finish_trim', roomId: 'wagon_bed' }),
      ]),
    }),
    Object.freeze({ id: 'trim_oak', kind: 'wall', material: 'timber' }),
    Object.freeze({ id: 'trim_iron', kind: 'wall', material: 'metal' }),
  ]),
});

function oakPlankShader(baseHex, seamHex) {
  const hi = shadeColorHex(baseHex, 1.08);
  return (x, y, z) => {
    if ((y & 3) === 0 && ((z >> 3) & 1) === 0) return seamHex;
    return (((x >> 2) + (z >> 3)) & 1) ? baseHex : hi;
  };
}

function canvasTiltShader(baseHex, shadeHex) {
  const hi = shadeColorHex(baseHex, 1.06);
  return (x, y, z) => {
    const rib = z % 12;
    if (rib === 0 || rib === 1) return shadeHex;
    return (((x >> 2) + (y >> 2)) & 1) ? baseHex : hi;
  };
}

function measureOccupied(g) {
  const { cells, dimX, dimY, dimZ } = g;
  const strideY = dimX * dimZ;
  let minX = dimX;
  let maxX = -1;
  let minY = dimY;
  let maxY = -1;
  let minZ = dimZ;
  let maxZ = -1;
  for (let y = 0; y < dimY; y += 1) {
    const yOff = y * strideY;
    for (let z = 0; z < dimZ; z += 1) {
      const zOff = yOff + z * dimX;
      for (let x = 0; x < dimX; x += 1) {
        if (cells[zOff + x] !== 0) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
          if (z < minZ) minZ = z;
          if (z > maxZ) maxZ = z;
        }
      }
    }
  }
  return { minX, maxX, minY, maxY, minZ, maxZ };
}

function drawSpokedWheel(g, xMin, xMax, yc, zc, radius, oakCol, oakDark, ironCol, detail) {
  const rOutSq = (radius + 0.35) * (radius + 0.35);
  const rRimSq = (radius - 1.15) * (radius - 1.15);
  const rInnerSq = (radius - 2.6) * (radius - 2.6);
  const xMid = Math.floor((xMin + xMax) * 0.5);

  for (let y = yc - radius; y <= yc + radius; y += 1) {
    if (y < 0) continue;
    const dy = y - yc;
    for (let z = zc - radius; z <= zc + radius; z += 1) {
      const dz = z - zc;
      const d2 = dy * dy + dz * dz;
      if (d2 > rOutSq) continue;

      if (d2 >= rRimSq) {
        // Thick forged-iron outer tire band
        for (let x = xMin; x <= xMax; x += 1) {
          g.set(x, y, z, ironCol, 'forged_metal');
        }
      } else if (d2 >= rInnerSq) {
        // Heavy oak wheel felloe
        for (let x = xMin; x <= xMax; x += 1) {
          g.set(x, y, z, (x === xMin || x === xMax) ? oakDark : oakCol, 'timber');
        }
      } else if (d2 <= 6.25) {
        // Central iron-banded wooden hub
        const isIronRing = d2 > 2.25;
        for (let x = xMin; x <= xMax; x += 1) {
          g.set(x, y, z, isIronRing ? ironCol : oakDark, isIronRing ? 'forged_metal' : 'timber');
        }
      } else {
        // 8 radial oak spokes (vertical, horizontal, and 45-degree diagonals)
        const ady = Math.abs(dy);
        const adz = Math.abs(dz);
        const onOrtho = ady <= 0.7 || adz <= 0.7;
        const onDiag = Math.abs(ady - adz) <= 0.85;
        if (onOrtho || onDiag) {
          g.set(xMid, y, z, oakCol, 'timber');
          if (xMid + 1 <= xMax) g.set(xMid + 1, y, z, oakDark, 'timber');
        }
      }
    }
  }

  // Flat grounded contact patch at y = 0 so every wheel rests solidly on the ground plane
  for (let z = zc - 2; z <= zc + 2; z += 1) {
    for (let x = xMin; x <= xMax; x += 1) {
      g.set(x, 0, z, ironCol, 'forged_metal');
    }
  }

  // Outer axle cap & linchpin
  if (detail) {
    const outerX = xMin < 29 ? xMin - 1 : xMax + 1;
    for (let dy = -1; dy <= 1; dy += 1) {
      for (let dz = -1; dz <= 1; dz += 1) {
        if (Math.abs(dy) + Math.abs(dz) <= 1) {
          g.set(outerX, yc + dy, zc + dz, ironCol, 'forged_metal');
        }
      }
    }
  }
}

function __origBuildW13(idOrCtx = {}, maybeCtx = {}) {
  const isObj = idOrCtx && typeof idOrCtx === 'object' && !Array.isArray(idOrCtx);
  const id = typeof idOrCtx === 'string' && idOrCtx.length > 0 ? idOrCtx : entryId;
  const ctx = isObj ? idOrCtx : (maybeCtx && typeof maybeCtx === 'object' ? maybeCtx : {});
  const detail = (ctx.lodLevel ?? 0) === 0;
  const g = new VoxelCraftGrid(W, H, D, { voxelSizeMeters: VS, materialKeys: [...MATERIAL_KEYS] });

  // Wartime Defense Supply Wagon Palette (3 materials: default + forged_metal + emissive_lamp)
  const OAK_MID = 0x6f4c2e;
  const OAK_DARK = 0x4c321d;
  const OAK_LIGHT = 0x8d653f;
  const CRATE_WOOD = 0x9c7447;
  const CRATE_TRIM = 0x6b4b2a;
  const CASK_WOOD = 0x5c3b20;
  const CANVAS_BASE = 0xc5b89a;
  const CANVAS_SHADE = 0x9e9073;
  const MED_WHITE = 0xdad5c8;
  const GARRISON_RED = 0x9c2429;
  const GARRISON_GOLD = 0xc99c3c;
  const ROPE_HEMP = 0xb59e72;
  const FLETCH_CREAM = 0xe3dac6;
  const IRON_DARK = 0x2b3036;
  const IRON_RIVET = 0x454d56;
  const LAMP_GLOW = 0xffcb66;

  const oakPlank = oakPlankShader(OAK_MID, OAK_DARK);
  const canvasTilt = canvasTiltShader(CANVAS_BASE, CANVAS_SHADE);

  // =========================================================================
  // 1. FOUR HEAVY IRON-SHOD SPOKED WOODEN WHEELS (GROUNDED AT y = 0)
  // =========================================================================
  // Front wheels: radius 10 (y = 0..20), z = 36
  drawSpokedWheel(g, 5, 8, 10, 36, 10, OAK_MID, OAK_DARK, IRON_DARK, detail);
  drawSpokedWheel(g, 49, 52, 10, 36, 10, OAK_MID, OAK_DARK, IRON_DARK, detail);

  // Rear wheels: radius 11 (y = 0..22), z = 70
  drawSpokedWheel(g, 5, 8, 11, 70, 11, OAK_MID, OAK_DARK, IRON_DARK, detail);
  drawSpokedWheel(g, 49, 52, 11, 70, 11, OAK_MID, OAK_DARK, IRON_DARK, detail);

  // =========================================================================
  // 2. HEAVY AXLES, BOLSTERS & UNDERCARRIAGE CHASSIS
  // =========================================================================
  // Front axle & bolster block (z = 35..37, y = 9..18)
  g.box(9, 9, 35, 48, 12, 37, OAK_DARK, 'timber');
  g.box(12, 13, 34, 45, 18, 38, OAK_MID, 'timber');
  g.box(9, 10, 35, 11, 11, 37, IRON_DARK, 'forged_metal');
  g.box(46, 10, 35, 48, 11, 37, IRON_DARK, 'forged_metal');

  // Rear axle & bolster block (z = 69..71, y = 10..18)
  g.box(9, 10, 69, 48, 13, 71, OAK_DARK, 'timber');
  g.box(12, 14, 68, 45, 18, 72, OAK_MID, 'timber');
  g.box(9, 11, 69, 11, 12, 71, IRON_DARK, 'forged_metal');
  g.box(46, 11, 69, 48, 12, 71, IRON_DARK, 'forged_metal');

  // Longitudinal oak chassis beams & center reach pole
  g.box(13, 15, 25, 16, 18, 83, OAK_DARK, 'timber');
  g.box(41, 15, 25, 44, 18, 83, OAK_DARK, 'timber');
  g.box(27, 13, 28, 30, 16, 74, OAK_DARK, 'timber');

  // Crossbearers under wagon deck
  for (const bz of [26, 46, 58, 81]) {
    g.box(11, 16, bz, 46, 18, bz + 2, OAK_DARK, 'timber');
  }

  // =========================================================================
  // 3. TWIN FORWARD DRAUGHT SHAFTS, WHIFFLETREE & DRIVER BREASTBOARD
  // =========================================================================
  for (const sx of [18, 37]) {
    // Heavy oak draught shaft extending forward to z = 2
    for (let z = 2; z <= 27; z += 1) {
      const yBase = z < 12 ? 15 : 14;
      g.box(sx, yBase, z, sx + 2, yBase + 2, z, OAK_MID, 'timber');
    }
    // Iron hitch collar & front towing ring at z = 2..5
    g.box(sx, 15, 2, sx + 2, 17, 4, IRON_DARK, 'forged_metal');
    if (detail) {
      g.box(sx + 1, 14, 2, sx + 1, 14, 3, IRON_RIVET, 'forged_metal');
    }
    // Iron reinforcement bracket at shaft root
    g.box(sx, 14, 24, sx + 2, 17, 26, IRON_DARK, 'forged_metal');
  }

  // Iron-bound front whiffletree crossbar connecting shafts (z = 16..18)
  g.box(16, 14, 16, 41, 16, 18, OAK_DARK, 'timber');
  g.box(27, 14, 15, 30, 16, 19, IRON_DARK, 'forged_metal');

  // =========================================================================
  // 4. OAK CARGO DECK & RIVETED BLACK-IRON REINFORCED HIGH SIDEBOARDS
  // =========================================================================
  // Heavy plank cargo floor (x = 10..47, y = 19..21, z = 24..84)
  g.box(10, 19, 24, 47, 21, 84, oakPlank, 'timber');

  // Left and right high oak sideboards (y = 22..35, z = 25..84)
  g.box(10, 22, 25, 11, 35, 84, oakPlank, 'timber');
  g.box(46, 22, 25, 47, 35, 84, oakPlank, 'timber');

  // Top hardwood cap rails
  g.box(9, 35, 25, 12, 36, 84, OAK_DARK, 'timber');
  g.box(45, 35, 25, 48, 36, 84, OAK_DARK, 'timber');

  // Front driver footboard, bench & sloped protective breastboard (z = 24..32)
  g.box(10, 22, 24, 47, 33, 25, oakPlank, 'timber');
  g.box(10, 33, 23, 47, 35, 25, OAK_DARK, 'timber');
  // Driver wooden bench behind breastboard
  g.box(12, 26, 27, 45, 28, 32, OAK_LIGHT, 'timber');
  g.box(14, 22, 28, 16, 25, 31, OAK_DARK, 'timber');
  g.box(41, 22, 28, 43, 25, 31, OAK_DARK, 'timber');

  // Rear low loading sill & iron step plate (leaves rear cargo bay wide open above y = 24)
  g.box(10, 22, 83, 47, 24, 84, OAK_DARK, 'timber');
  g.box(18, 17, 84, 39, 18, 86, IRON_DARK, 'forged_metal');

  // Black-iron vertical ribs, corner angle brackets & horizontal strapping along sideboards
  for (const rz of [25, 34, 46, 58, 70, 83]) {
    g.box(9, 20, rz, 10, 35, rz + 1, IRON_DARK, 'forged_metal');
    g.box(47, 20, rz, 48, 35, rz + 1, IRON_DARK, 'forged_metal');
  }
  // Horizontal lower & upper iron reinforcement bands
  g.box(9, 22, 25, 9, 23, 84, IRON_DARK, 'forged_metal');
  g.box(48, 22, 25, 48, 23, 84, IRON_DARK, 'forged_metal');
  g.box(9, 32, 25, 9, 33, 84, IRON_DARK, 'forged_metal');
  g.box(48, 32, 25, 48, 33, 84, IRON_DARK, 'forged_metal');

  // Front breastboard iron corner guards & crimson-gold city-defense heraldic shield plaque
  g.box(10, 22, 23, 12, 34, 24, IRON_DARK, 'forged_metal');
  g.box(45, 22, 23, 47, 34, 24, IRON_DARK, 'forged_metal');
  g.box(24, 24, 23, 33, 31, 23, GARRISON_RED, 'fabric');
  g.box(28, 25, 23, 29, 30, 23, GARRISON_GOLD, 'forged_metal');
  g.box(25, 27, 23, 32, 28, 23, GARRISON_GOLD, 'forged_metal');

  // Rivet studs on iron straps (LOD0 detail)
  if (detail) {
    for (const rz of [25, 34, 46, 58, 70, 83]) {
      for (const ry of [24, 28, 32]) {
        g.set(9, ry, rz, IRON_RIVET, 'forged_metal');
        g.set(48, ry, rz, IRON_RIVET, 'forged_metal');
      }
    }
  }

  // =========================================================================
  // 5. INTERIOR WARFRONT CARGO (REAR BAY KEPT OPEN FOR defense_supply_cargo_bay)
  // =========================================================================
  // (A) Front-left stacked military ration crates with iron clasps (x = 13..25, z = 35..51)
  g.box(13, 22, 35, 25, 29, 49, CRATE_WOOD, 'timber');
  // Crate frame trim & iron corner clasps
  g.box(13, 22, 35, 25, 23, 49, CRATE_TRIM, 'timber');
  g.box(13, 28, 35, 25, 29, 49, CRATE_TRIM, 'timber');
  g.box(13, 22, 35, 14, 29, 36, IRON_DARK, 'forged_metal');
  g.box(24, 22, 35, 25, 29, 36, IRON_DARK, 'forged_metal');
  g.box(13, 22, 48, 14, 29, 49, IRON_DARK, 'forged_metal');
  g.box(24, 22, 48, 25, 29, 49, IRON_DARK, 'forged_metal');
  // Upper smaller ration crate
  g.box(14, 30, 37, 23, 35, 47, CRATE_WOOD, 'timber');
  g.box(18, 31, 47, 19, 34, 47, IRON_DARK, 'forged_metal');

  // (B) Front-right bundled war-arrow sheaves in oak quiver barrel (x = 34..44, z = 36..48)
  for (let y = 22; y <= 31; y += 1) {
    for (let x = 35; x <= 43; x += 1) {
      for (let z = 37; z <= 45; z += 1) {
        const dx = x - 39;
        const dz = z - 41;
        if (dx * dx + dz * dz <= 18) {
          const isHoop = y === 24 || y === 29;
          g.set(x, y, z, isHoop ? IRON_DARK : CASK_WOOD, isHoop ? 'forged_metal' : 'timber');
        }
      }
    }
  }
  // Arrow shafts, hemp lashing, and crimson-cream fletching rising above quiver rim
  for (const [ax, az] of [[37, 39], [39, 39], [41, 39], [37, 41], [39, 41], [41, 41], [38, 43], [40, 43]]) {
    g.box(ax, 32, az, ax, 36, az, OAK_LIGHT, 'timber');
    g.set(ax, 37, az, FLETCH_CREAM, 'fabric');
    if (detail) {
      g.set(ax, 38, az, GARRISON_RED, 'fabric');
    }
  }
  g.box(36, 33, 38, 42, 33, 44, ROPE_HEMP, 'fabric');

  // (C) Mid-left field medical supply chest with crimson cross emblem (x = 13..22, z = 53..63)
  g.box(13, 22, 53, 22, 29, 63, MED_WHITE, 'timber');
  g.box(13, 22, 53, 22, 23, 63, IRON_DARK, 'forged_metal');
  g.box(13, 29, 53, 22, 29, 63, IRON_DARK, 'forged_metal');
  // Crimson cross on top & rear-facing side of medical chest
  g.box(17, 29, 56, 18, 29, 60, GARRISON_RED, 'fabric');
  g.box(15, 29, 58, 20, 29, 58, GARRISON_RED, 'fabric');
  g.box(17, 24, 63, 18, 28, 63, GARRISON_RED, 'fabric');
  g.box(15, 26, 63, 20, 26, 63, GARRISON_RED, 'fabric');

  // (D) Mid-right iron-hooped water cask on timber chocks (x = 35..44, z = 52..64)
  g.box(36, 22, 53, 43, 23, 63, OAK_DARK, 'timber');
  for (let z = 53; z <= 63; z += 1) {
    const isHoop = z === 55 || z === 61;
    for (let y = 24; y <= 31; y += 1) {
      for (let x = 36; x <= 43; x += 1) {
        const dx = x - 39.5;
        const dy = y - 27.5;
        if (dx * dx + dy * dy <= 14.5) {
          g.set(x, y, z, isHoop ? IRON_DARK : CASK_WOOD, isHoop ? 'forged_metal' : 'timber');
        }
      }
    }
  }
  // Brass spigot tap on rear head of water cask
  if (detail) {
    g.box(39, 26, 64, 40, 26, 65, GARRISON_GOLD, 'forged_metal');
  }

  // =========================================================================
  // 6. SEMI-ARCHED FORGED-IRON HOOPS & WEATHERPROOF CANVAS CANOPY (OPEN REAR)
  // =========================================================================
  const archCenterX = 28.5;
  const archBaseY = 36;
  const archRx = 19.5;
  const archRy = 24.5;

  // 5 forged-iron arched hoops from z = 32 to z = 80
  const hoopZs = [32, 44, 56, 68, 80];
  for (const hz of hoopZs) {
    for (let deg = 0; deg <= 180; deg += 3) {
      const rad = (deg * Math.PI) / 180;
      const gx = Math.round(archCenterX + Math.cos(rad) * (archRx - 0.6));
      const gy = Math.round(archBaseY + Math.sin(rad) * (archRy - 0.6));
      if (gx >= 9 && gx <= 48 && gy >= archBaseY && gy < H) {
        g.set(gx, gy, hz, IRON_DARK, 'forged_metal');
      }
    }
  }

  // Waterproof canvas canopy shell stretched over hoops (z = 31..81, rear arch open)
  for (let z = 31; z <= 81; z += 1) {
    for (let deg = 0; deg <= 180; deg += 2) {
      const rad = (deg * Math.PI) / 180;
      const gx = Math.round(archCenterX + Math.cos(rad) * archRx);
      const gy = Math.round(archBaseY + Math.sin(rad) * archRy);
      if (gx >= 8 && gx <= 49 && gy >= archBaseY && gy < H) {
        g.set(gx, gy, z, canvasTilt(gx, gy, z), 'fabric');
        // Thickened second shell layer along upper crown for solid silhouette
        const gxIn = Math.round(archCenterX + Math.cos(rad) * (archRx - 1.0));
        const gyIn = Math.round(archBaseY + Math.sin(rad) * (archRy - 1.0));
        if (gxIn >= 9 && gxIn <= 48 && gyIn >= archBaseY && gyIn < H && (z === 31 || z === 81 || (deg % 4 === 0))) {
          g.set(gxIn, gyIn, z, CANVAS_SHADE, 'fabric');
        }
      }
    }
  }

  // Front enclosed canvas bulkhead above driver seat (z = 31..32, leaving central lookout slit)
  for (let y = 36; y <= 59; y += 1) {
    const dy = (y - archBaseY) / archRy;
    if (dy > 1) continue;
    const halfSpan = Math.floor(Math.sqrt(Math.max(0, 1 - dy * dy)) * (archRx - 1));
    for (let x = Math.round(archCenterX - halfSpan); x <= Math.round(archCenterX + halfSpan); x += 1) {
      // Driver visibility opening at y = 40..44, x = 23..34
      if (y >= 40 && y <= 44 && x >= 23 && x <= 34) continue;
      g.set(x, y, 31, canvasTilt(x, y, 31), 'fabric');
    }
  }

  // Longitudinal timber ridge pole & side purlins under canopy
  g.box(28, 59, 32, 29, 59, 80, OAK_DARK, 'timber');
  g.box(10, 36, 31, 10, 37, 81, IRON_DARK, 'forged_metal');
  g.box(47, 36, 31, 47, 37, 81, IRON_DARK, 'forged_metal');

  // =========================================================================
  // 7. REAR FORGED-IRON OIL LANTERN (emissive_lamp)
  // =========================================================================
  // Wall bracket mounted at rear-right corner post (x = 46..50, y = 34..37, z = 84..88)
  g.box(46, 36, 84, 49, 37, 88, IRON_DARK, 'forged_metal');
  g.box(48, 34, 86, 49, 35, 87, IRON_DARK, 'forged_metal');
  // Lantern top cap & base dish
  g.box(47, 33, 85, 50, 33, 88, IRON_DARK, 'forged_metal');
  g.box(47, 28, 85, 50, 28, 88, IRON_DARK, 'forged_metal');
  // Glowing warm amber lantern core (emissive_lamp)
  g.box(48, 29, 86, 49, 32, 87, LAMP_GLOW, 'emissive_lamp');
  // Protective iron corner cage bars (LOD0)
  if (detail) {
    for (let y = 29; y <= 32; y += 1) {
      g.set(47, y, 85, IRON_DARK, 'forged_metal');
      g.set(50, y, 85, IRON_DARK, 'forged_metal');
      g.set(47, y, 88, IRON_DARK, 'forged_metal');
      g.set(50, y, 88, IRON_DARK, 'forged_metal');
    }
  }

  // =========================================================================
  // 8. CLOTH CHANNELS: REAR WINDPROOF CANVAS CURTAINS & GARRISON BANNERS
  // =========================================================================
  const occ = measureOccupied(g);
  const cx = (occ.minX + occ.maxX + 1) * 0.5;
  const cz = (occ.minZ + occ.maxZ + 1) * 0.5;
  const toX = (gx) => +((gx + 0.5 - cx) * VS).toFixed(4);
  const toY = (gy) => +((gy + 0.5) * VS).toFixed(4);
  const toZ = (gz) => +((gz + 0.5 - cz) * VS).toFixed(4);

  const localClothParts = Object.freeze([
    // Rear-left tied-back windproof canvas canopy curtain
    Object.freeze({
      position: Object.freeze([toX(14.5), toY(50.0), toZ(81.4)]),
      size: Object.freeze([+(10 * VS).toFixed(4), +(22 * VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xbfb293,
      pin: 'top',
      amplitude: 0.032,
      phase: 0.2,
    }),
    // Rear-right tied-back windproof canvas canopy curtain
    Object.freeze({
      position: Object.freeze([toX(42.5), toY(50.0), toZ(81.4)]),
      size: Object.freeze([+(10 * VS).toFixed(4), +(22 * VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xbfb293,
      pin: 'top',
      amplitude: 0.032,
      phase: 1.1,
    }),
    // Left eave crimson city-defense garrison flag banner
    Object.freeze({
      position: Object.freeze([toX(8.4), toY(36.0), toZ(56.0)]),
      size: Object.freeze([+(18 * VS).toFixed(4), +(12 * VS).toFixed(4)]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(6), 0]),
      tint: 0x9c2429,
      pin: 'top',
      amplitude: 0.038,
      phase: 2.0,
    }),
    // Right eave crimson city-defense garrison flag banner
    Object.freeze({
      position: Object.freeze([toX(49.2), toY(36.0), toZ(56.0)]),
      size: Object.freeze([+(18 * VS).toFixed(4), +(12 * VS).toFixed(4)]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(6), 0]),
      tint: 0x9c2429,
      pin: 'top',
      amplitude: 0.038,
      phase: 2.9,
    }),
  ]);

  ctx.inspectGrid?.(g, 'root');
  const combinedCloth = Object.freeze([...clothParts, ...localClothParts]);
  const h = finish(id, g, ctx, {
    spec,
    furnishingMeta,
    atomicSpec,
    clothParts: combinedCloth,
    kineticParts,
    fluidContainers,
    riggingLines,
    interactionSockets,
    roomKit,
  });
  h.spec = spec;
  h.furnishingMeta = furnishingMeta;
  h.atomicSpec = atomicSpec;
  h.interactionSockets = interactionSockets;
  h.kineticParts = kineticParts;
  h.fluidContainers = fluidContainers;
  h.clothParts = combinedCloth;
  h.riggingLines = riggingLines;
  h.roomKit = roomKit;
  h.groundOffsetY = 0;
  return h;
}

export const buildVisual = build;

export default Object.freeze({
  entryId,
  spec,
  furnishingMeta,
  atomicSpec,
  interactionSockets,
  kineticParts,
  fluidContainers,
  clothParts,
  riggingLines,
  roomKit,
  build,
  buildVisual,
});

export function build(a, b) { return __attachW13Opt2Opt3(__origBuildW13(a, b), 'c8_war_defense_supply_wagon', 'land_carriage'); }

// --- Wave-13C Opt 2 + Opt 3 Pure-Data Sidecar Enrichment ---
function __attachW13Opt2Opt3(handle, vesselId, vesselClass) {
  if (!handle || typeof handle !== 'object') return handle;
  const b = handle.bounds || { min: { x: -1, y: 0, z: -1 }, max: { x: 1, y: 2, z: 1 } };
  const bx = Math.max(0.5, b.max.x - b.min.x);
  const by = Math.max(0.5, b.max.y - b.min.y);
  const bz = Math.max(0.5, b.max.z - b.min.z);
  const cx = (b.min.x + b.max.x) * 0.5;
  const cz = (b.min.z + b.max.z) * 0.5;
  const isLand = vesselClass === 'land_carriage';
  const isAir = vesselClass === 'sky_airship_transit';
  const isWater = !isLand && !isAir;
  const isFlagship = vesselClass === 'flagship_ocean';
  const isSkiff = vesselClass === 'skiff_riverboat';
  const minWalk = isFlagship ? 1.15 : (isSkiff ? 0.80 : (isLand ? 0.72 : 0.95));
  const minHead = isFlagship ? 2.25 : 2.05;

  // Ensure accurate vertexCount stats (covers multi-part combineParts handles like paddlewheel riverboat)
  if (!handle.stats || typeof handle.stats.vertexCount !== 'number' || handle.stats.vertexCount <= 0) {
    let vc = 0;
    let tc = 0;
    const bufs = handle.object3D?.buffers || handle.buffers || [];
    for (const buf of bufs) {
      if (buf?.positions?.length) vc += buf.positions.length / 3;
      else if (buf?.position?.length) vc += buf.position.length / 3;
      if (buf?.indices?.length) tc += buf.indices.length / 3;
    }
    handle.stats = { ...(handle.stats || {}), vertexCount: Math.round(vc), triangleCount: Math.round(tc) };
  }

  // Opt 2: deckWalkboxes[]
  const deckWalkboxes = [];
  if (isFlagship) {
    const d1Y = +(b.min.y + by * 0.24).toFixed(3);
    const d2Y = +(b.min.y + by * 0.36).toFixed(3);
    deckWalkboxes.push(
      { id: 'lower_gun_deck', level: 0, walkable: true, walkwayWidthM: +(Math.max(minWalk, bx * 0.58)).toFixed(2), headroomM: minHead, min: [+(cx - bx * 0.34).toFixed(2), d1Y, +(cz - bz * 0.34).toFixed(2)], max: [+(cx + bx * 0.34).toFixed(2), +(d1Y + minHead).toFixed(2), +(cz + bz * 0.34).toFixed(2)], connectorTo: 'main_deck' },
      { id: 'main_weather_deck', level: 1, walkable: true, walkwayWidthM: +(Math.max(minWalk, bx * 0.68)).toFixed(2), headroomM: +(minHead + 1.2).toFixed(2), min: [+(cx - bx * 0.38).toFixed(2), d2Y, +(cz - bz * 0.38).toFixed(2)], max: [+(cx + bx * 0.38).toFixed(2), +(d2Y + minHead + 1.2).toFixed(2), +(cz + bz * 0.38).toFixed(2)], connectorTo: 'quarterdeck' },
      { id: 'quarterdeck', level: 2, walkable: true, walkwayWidthM: +(Math.max(minWalk, bx * 0.52)).toFixed(2), headroomM: +(minHead + 2.0).toFixed(2), min: [+(cx - bx * 0.30).toFixed(2), +(d2Y + 2.2).toFixed(2), +(b.max.z - bz * 0.30).toFixed(2)], max: [+(cx + bx * 0.30).toFixed(2), +(d2Y + 4.4).toFixed(2), +(b.max.z - bz * 0.06).toFixed(2)], connectorTo: 'main_weather_deck' }
    );
  } else if (vesselClass === 'ship_standard' || vesselClass === 'river_barge_packet') {
    const dY = +(b.min.y + by * 0.28).toFixed(3);
    deckWalkboxes.push(
      { id: 'main_deck', level: 0, walkable: true, walkwayWidthM: +(Math.max(minWalk, bx * 0.62)).toFixed(2), headroomM: minHead, min: [+(cx - bx * 0.35).toFixed(2), dY, +(cz - bz * 0.36).toFixed(2)], max: [+(cx + bx * 0.35).toFixed(2), +(dY + minHead).toFixed(2), +(cz + bz * 0.36).toFixed(2)], connectorTo: 'helm_platform' },
      { id: 'helm_platform', level: 1, walkable: true, walkwayWidthM: +(Math.max(minWalk, bx * 0.48)).toFixed(2), headroomM: minHead, min: [+(cx - bx * 0.28).toFixed(2), +(dY + 1.4).toFixed(2), +(b.max.z - bz * 0.26).toFixed(2)], max: [+(cx + bx * 0.28).toFixed(2), +(dY + 3.5).toFixed(2), +(b.max.z - bz * 0.06).toFixed(2)], connectorTo: 'main_deck' }
    );
  } else if (isAir) {
    const dY = +(b.min.y + by * 0.14).toFixed(3);
    deckWalkboxes.push(
      { id: 'gondola_deck', level: 0, walkable: true, walkwayWidthM: +(Math.max(minWalk, bx * 0.55)).toFixed(2), headroomM: minHead, min: [+(cx - bx * 0.30).toFixed(2), dY, +(cz - bz * 0.30).toFixed(2)], max: [+(cx + bx * 0.30).toFixed(2), +(dY + minHead).toFixed(2), +(cz + bz * 0.30).toFixed(2)], connectorTo: null }
    );
  } else if (isSkiff) {
    const dY = +(b.min.y + by * 0.22).toFixed(3);
    deckWalkboxes.push(
      { id: 'open_hull_bench', level: 0, walkable: true, walkwayWidthM: +(Math.max(minWalk, bx * 0.55)).toFixed(2), headroomM: 2.0, min: [+(cx - bx * 0.32).toFixed(2), dY, +(cz - bz * 0.36).toFixed(2)], max: [+(cx + bx * 0.32).toFixed(2), +(dY + 2.0).toFixed(2), +(cz + bz * 0.36).toFixed(2)], connectorTo: null }
    );
  } else {
    const dY = +(b.min.y + by * 0.35).toFixed(3);
    deckWalkboxes.push(
      { id: 'cargo_seat_bed', level: 0, walkable: true, walkwayWidthM: +(Math.max(minWalk, bx * 0.58)).toFixed(2), headroomM: 1.75, min: [+(cx - bx * 0.35).toFixed(2), dY, +(cz - bz * 0.35).toFixed(2)], max: [+(cx + bx * 0.35).toFixed(2), +(dY + 1.75).toFixed(2), +(cz + bz * 0.35).toFixed(2)], connectorTo: null }
    );
  }
  handle.deckWalkboxes = deckWalkboxes;

  // Opt 2: interactionSockets parity
  const baseSockets = Array.isArray(handle.interactionSockets) ? handle.interactionSockets.slice() : [];
  const existingIds = new Set(baseSockets.map((s) => s?.id || s?.name || s?.kind));
  const wantWater = [
    ['helm_wheel', [cx, +(b.min.y + by * 0.32).toFixed(2), +(b.max.z - bz * 0.22).toFixed(2)]],
    ['boarding_gangway', [+(cx + bx * 0.45).toFixed(2), +(b.min.y + by * 0.28).toFixed(2), cz]],
    ['mooring_cleat', [cx, +(b.min.y + by * 0.30).toFixed(2), +(b.min.z + bz * 0.08).toFixed(2)]],
    ['cargo_bay', [cx, +(b.min.y + by * 0.20).toFixed(2), cz]],
    ['buoyancy_datum', [cx, +(b.min.y + by * 0.18).toFixed(2), cz]],
    ['waterline_ref', [cx, +(b.min.y + by * 0.22).toFixed(2), cz]],
    ['bilge_drain', [cx, +(b.min.y + by * 0.06).toFixed(2), cz]],
  ];
  for (const [sid, pos] of (isWater ? wantWater : [['boarding_gangway', [cx, +(b.min.y + 0.5).toFixed(2), +(b.max.z - bz * 0.1).toFixed(2)]], ['cargo_bay', [cx, +(b.min.y + by * 0.35).toFixed(2), cz]]])) {
    if (!existingIds.has(sid)) baseSockets.push({ id: sid, kind: sid, position: pos });
  }
  handle.interactionSockets = baseSockets;

  // Opt 3: dry hollow bilge fluidContainers guarantee
  const fc = Array.isArray(handle.fluidContainers) ? handle.fluidContainers.map((c) => ({ ...c, closedShell: true, initialMass: 0 })) : [];
  if (fc.length === 0) {
    fc.push({ id: 'main_bilge', kind: isWater ? 'bilge_hull' : 'cargo_shell', closedShell: true, initialMass: 0, capacityLiters: Math.round(Math.max(120, bx * bz * by * 12)), maxSolidBilgeFillRatio: 0.22 });
  }
  handle.fluidContainers = fc;

  // Opt 3: canonical 16-field xpbdClothZones[]
  const rawCloth = Array.isArray(handle.clothParts) ? handle.clothParts : [];
  const srcCloth = rawCloth.length > 0 ? rawCloth : [{ id: isLand ? 'canopy_tarp' : 'main_sail', widthM: +(Math.max(1.2, bx * 0.65)).toFixed(2), heightM: +(Math.max(1.0, by * 0.35)).toFixed(2) }];
  handle.xpbdClothZones = srcCloth.map((cp, idx) => ({
    id: cp?.id || `${vesselId}_cloth_${idx}`,
    socketId: cp?.socketId || (isLand ? 'cargo_bay' : 'helm_wheel'),
    bone: cp?.bone || 'root',
    anchorBones: cp?.anchorBones || ['root'],
    anchorOffset: cp?.anchorOffset || cp?.position || [0, +(b.min.y + by * 0.45).toFixed(2), 0],
    materialId: (cp?.materialId === 'silk' || cp?.materialId === 'fabric') ? cp.materialId : 'fabric',
    widthM: Number(cp?.widthM || Math.max(1.2, bx * 0.65)),
    heightM: Number(cp?.heightM || cp?.lengthM || Math.max(1.0, by * 0.35)),
    lengthM: Number(cp?.lengthM || cp?.heightM || Math.max(1.0, by * 0.35)),
    thicknessM: Number(cp?.thicknessM || 0.015),
    pinnedEdge: cp?.pinnedEdge || 'top',
    gridSize: cp?.gridSize || [6, 6],
    minClearanceM: Math.max(0.03, Number(cp?.minClearanceM || 0.03)),
    maxBackwardPenetrationM: 0,
    collisionCapsules: cp?.collisionCapsules || [],
    windDrag: Number(cp?.windDrag || (isLand ? 0.35 : 0.92)),
  }));

  // Opt 3: sailRig + buoyancyHull + windPropulsion
  if (isLand) {
    handle.sailRig = null;
    handle.buoyancyHull = {
      watercraft: false,
      wheelContacts: [
        { id: 'wheel_fl', position: [+(b.min.x + bx * 0.12).toFixed(3), 0.0, +(b.min.z + bz * 0.18).toFixed(3)], gapM: 0.0 },
        { id: 'wheel_fr', position: [+(b.max.x - bx * 0.12).toFixed(3), 0.0, +(b.min.z + bz * 0.18).toFixed(3)], gapM: 0.0 },
        { id: 'wheel_rl', position: [+(b.min.x + bx * 0.12).toFixed(3), 0.0, +(b.max.z - bz * 0.18).toFixed(3)], gapM: 0.0 },
        { id: 'wheel_rr', position: [+(b.max.x - bx * 0.12).toFixed(3), 0.0, +(b.max.z - bz * 0.18).toFixed(3)], gapM: 0.0 },
      ],
    };
  } else {
    const sailArea = +(handle.xpbdClothZones.reduce((acc, z) => acc + z.widthM * z.heightM, 0)).toFixed(2);
    handle.sailRig = {
      mastAxes: [[cx, +(b.min.y + by * 0.28).toFixed(2), cz, cx, +(b.max.y - 0.1).toFixed(2), cz]],
      yardAnchors: [[+(cx - bx * 0.35).toFixed(2), +(b.min.y + by * 0.65).toFixed(2), cz], [+(cx + bx * 0.35).toFixed(2), +(b.min.y + by * 0.65).toFixed(2), cz]],
      sailAreaM2: sailArea,
      reefStates: [1.0, 0.75, 0.45, 0.0],
    };
    const draftM = +(by * (isAir ? 0.0 : (isSkiff ? 0.18 : 0.22))).toFixed(3);
    const wlY = isAir ? null : +(b.min.y + draftM).toFixed(3);
    handle.buoyancyHull = isAir
      ? { watercraft: false, liftMode: 'aerostatic_or_magitech', buoyantEnvelopeY: +(b.min.y + by * 0.72).toFixed(3), waterlineY: null, displacementTons: +(Math.max(1.5, bx * bz * by * 0.025)).toFixed(2) }
      : { watercraft: true, draftM, waterlineY: wlY, displacementTons: +(Math.max(0.8, bx * bz * draftM * 0.48)).toFixed(2), centerOfBuoyancy: [cx, +(b.min.y + draftM * 0.55).toFixed(3), cz], hullProfile: [{ zRatio: 0.1, beamM: +(bx * 0.38).toFixed(2) }, { zRatio: 0.5, beamM: +bx.toFixed(2) }, { zRatio: 0.9, beamM: +(bx * 0.42).toFixed(2) }] };
    if (!handle.windPropulsion) {
      handle.windPropulsion = { sailAreaM2: sailArea, windCatchEfficiency: isAir ? 0.78 : 0.85, rudderTorqueNm: Math.round(bx * bz * 140), maxHullSpeedMps: isFlagship ? 9.5 : (isAir ? 14.0 : 8.0), propulsionMode: isAir ? 'aerostat_prop' : 'sail_and_rudder' };
    }
  }
  handle.deckWalkboxes = deckWalkboxes;
  handle.vesselClass = vesselClass;
  handle.standardId = isLand ? 'vehicle.land' : (isAir ? 'vehicle.airship' : 'vehicle.vessel');
  handle.maxSolidBilgeFillRatio = 0.22;
  return handle;
}
