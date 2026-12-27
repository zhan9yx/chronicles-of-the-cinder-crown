/**
 * @file src/content/packs/buildings_rural/regional_bridges_waterways_and_dams/inf_greyharbor_cliff_lighthouse_cottage.js
 * Greyharbor Cliffside Lighthouse & Keeper's Cottage (`coastal_saltmarsh_harbor`, `kingdom_greyharbor_south`).
 *
 * Sculpted at VS = 0.05m (6.60m W x 7.20m H x 5.20m D -> 132 x 144 x 104 vox):
 * - Stratified coastal-granite cliff plinth with stepped ashlar harbor landing & sea-thrift tufts
 * - Iconic red-and-white banded lighthouse tower rising from coastal-granite battered base
 * - Cantilevered gallery walkway with forged-iron & brass railing encircling open glazed lantern room
 * - Blazing amber Fresnel beacon drum (`emissive_rune`) beneath verdigris-brass ribbed dome cupola
 * - Cozy attached whitewashed keeper's cottage with steep blue-slate gable roof, dormer & chimney
 * - Unobstructed 1.15m clear cottage doorway (`x = 34..56`), porch lantern, life-buoy ring,
 *   covered stacked firewood rack (`endgrain` logs) & DRY coastal rain cistern (`initialMass: 0`)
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
  drawBeam6,
  drawDryBarrel,
  drawWallLantern,
  fillBox,
  fillCylinder,
  fillEllipsoid,
  finishInfraHandle,
  hash2,
  hash3,
  pinFootprintBounds,
} from './infra_helpers.js';

export const entryId = 'inf_greyharbor_cliff_lighthouse_cottage';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'coastal_saltmarsh_harbor';
export const CANONICAL_SUB_BIOME_ID = 'coastal_saltmarsh_harbor';
export const ATLAS_BELT_ID = 'coastal_bay';
export const POLITY_ID = 'kingdom_greyharbor_south';
export const DOOR_CLEAR_WIDTH_M = 1.15; // 23 vox unobstructed keeper's cottage doorway!

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'plaster',
  'timber',
  'endgrain',
  'tile',
  'brass',
  'iron',
  'glass',
  'fabric',
  'foliage',
  'emissive_rune',
]);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'cistern_greyharbor_rain_barrel',
    kind: 'open_basin',
    fluidType: 'water',
    centerMeters: Object.freeze({ x: -2.55, y: 0.9, z: 1.35 }),
    rimY: 1.35,
    capacityLiters: 185,
    closedShell: true,
    dryShell: true,
    forbidStaticWater: true,
    initialMass: 0,
  }),
]);

function drawCasementWindow(g, wx0, wx1, wy0, wy1, wallZ, dir, frameFn, glassFn, glowFn, sillFn) {
  fillBox(g, wx0 - 1, wy0 - 1, wallZ, wx1 + 1, wy0, wallZ + dir * 2, sillFn, 'ashlar');
  fillBox(g, wx0 - 1, wy1, wallZ, wx1 + 1, wy1 + 1, wallZ + dir, frameFn, 'timber');
  g.clearBox(wx0, wy0 + 1, wallZ - dir * 2, wx1, wy1 - 1, wallZ + dir);
  fillBox(g, wx0, wy0 + 1, wallZ - dir * 2, wx1, wy1 - 1, wallZ - dir * 2, glowFn, 'emissive_rune');
  fillBox(g, wx0, wy0 + 1, wallZ - dir, wx1, wy1 - 1, wallZ - dir, glassFn, 'glass');
  const mx = Math.round((wx0 + wx1) * 0.5);
  const my = Math.round((wy0 + wy1) * 0.5);
  fillBox(g, mx, wy0 + 1, wallZ, mx + 1, wy1 - 1, wallZ, frameFn, 'timber');
  fillBox(g, wx0, my, wallZ, wx1, my, wallZ, frameFn, 'timber');
}

function buildGrid() {
  // Occupied target bounds: X = 4..135 (132 = 6.60m), Y = 0..143 (144 = 7.20m), Z = 4..107 (104 = 5.20m)
  const g = new VoxelCraftGrid(140, 152, 112, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  const xMin = 4;
  const xMax = 135;
  const zMin = 4;
  const zMax = 107;
  const cx = 70;
  const cz = 56;

  // Cause-driven coastal granite, whitewashed plaster & blue-slate painters
  const graniteXZ = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0x6f767c,
    plane: 'xz',
    blockW: 8,
    blockD: 8,
    mortarHex: 0x484d52,
    variation: 0.11,
    seed: 1601,
  });
  const graniteXY = (x, y, z) => shadeColorHex(dressedBlockColor(x, y, z, {
    baseHex: 0x767e85,
    plane: 'xy',
    courseH: 6,
    blockW: 10,
    mortarHex: 0x464b50,
    variation: 0.11,
    seed: 1607,
  }), y <= 14 ? 0.84 : 1.0);
  const graniteZY = (x, y, z) => shadeColorHex(dressedBlockColor(x, y, z, {
    baseHex: 0x6e757c,
    plane: 'zy',
    courseH: 6,
    blockW: 10,
    mortarHex: 0x43484d,
    variation: 0.11,
    seed: 1613,
  }), y <= 14 ? 0.84 : 1.0);
  const ashlarTrim = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0xc2c6c7,
    plane: 'xy',
    courseH: 5,
    blockW: 8,
    mortarHex: 0x868b8f,
    variation: 0.06,
    seed: 1619,
  });
  const whitePlaster = paint('plaster', 0xedeae1, { plane: 'xy', variance: 0.05 });
  const towerWhite = paint('plaster', 0xf0ede4, { variance: 0.04, mortar: false });
  const towerRed = paint('plaster', 0x9e342d, { variance: 0.04, mortar: false });
  const harborWood = paint('timber', 0x4a5d6e, { plane: 'xy', plankW: 3, plankLen: 16, variance: 0.06 });
  const oakFn = paint('timber', 0x6f4e32, { plane: 'xy', plankW: 3, plankLen: 16, variance: 0.07 });
  const endgrainFn = paint('timber', 0xa87f52, { variance: 0.06 });
  const blueSlateFn = (x, y, z) => {
    const row = Math.floor(y / 3);
    const col = Math.floor((x + (row & 1) * 2) / 4);
    const h = hash2(col, row, 1621);
    const base = h < 0.35 ? 0x2f4357 : h < 0.72 ? 0x3e566f : 0x526d87;
    return shadeColorHex(base, (y % 3 === 0) ? 0.82 : 1.04);
  };
  const ironFn = paint('metal', 0x24292e, { variance: 0.06 });
  const brassFn = (x, y, z) => lerpColorHex(0xb8892c, 0xf2d16b, Math.sin(x * 0.25 + y * 0.3 + z * 0.25) * 0.5 + 0.5);
  const verdiDomeFn = (x, y, z) => lerpColorHex(0x3b7a6c, 0x5da492, Math.sin(y * 0.22 + x * 0.15) * 0.5 + 0.5);
  const clearGlass = (x, y, z) => lerpColorHex(0x88c2dc, 0xd8eff7, Math.sin(x * 0.3 + y * 0.28) * 0.5 + 0.5);
  const fresnelGlow = (x, y, z) => {
    const p = Math.sin(y * 0.65) * 0.5 + 0.5;
    return p > 0.6 ? 0xfff8c8 : p > 0.25 ? 0xffcb4c : 0xe6841c;
  };
  const buoyCloth = (x, y, z) => ((x + y) % 6 < 3 ? 0xc2382e : 0xeae6dc);
  const seaGrass = (x, y, z) => {
    const h = hash3(x >> 1, y >> 1, z >> 1, 1637);
    return h > 0.62 ? 0x557d4d : h > 0.3 ? 0x3c5f3b : 0x284329;
  };

  // ---------------------------------------------------------------------------
  // 1. Stratified Coastal-Granite Cliff Plinth & Harbor Steps (y = 0..13)
  // ---------------------------------------------------------------------------
  for (let z = zMin; z <= zMax; z += 1) {
    for (let x = xMin; x <= xMax; x += 1) {
      const nx = (x - cx) / 66;
      const nz = (z - cz) / 52;
      const edgeNoise = (hash2(x >> 2, z >> 2, 1657) - 0.5) * 0.18;
      const d = Math.hypot(nx * 0.92, nz * 1.02) + edgeNoise;
      if (d > 1.04) continue;
      // Stepped natural granite cliff shelving up to flat landing terrace at y = 13
      const shelfH = d > 0.92 ? 3 : d > 0.80 ? 8 : 13;
      const isCap = d <= 0.80;
      for (let y = 0; y <= shelfH; y += 1) {
        g.set(x, y, z, y === shelfH && isCap ? graniteXZ(x, y, z) : graniteXY(x, y, z), 'stone');
      }
    }
  }
  pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, graniteXZ, 'stone');

  // Front stone approach stairs rising cleanly to keeper's cottage doorway landing
  for (let i = 0; i < 4; i += 1) {
    const sy = 2 + i * 3;
    const sz = 96 - i * 3;
    fillBox(g, 33, sy - 2, sz, 57, sy, sz + 4, ashlarTrim, 'ashlar');
  }
  // Low stone seawall parapet along right cliff edge
  fillBox(g, 118, 13, 28, 122, 18, 84, graniteZY, 'stone');
  fillBox(g, 117, 18, 28, 123, 19, 84, ashlarTrim, 'ashlar');

  // Hardy coastal sea-thrift / saltmarsh grass tufts nestled into cliff ledges
  for (const [gx, gy, gz] of [[18, 13, 84], [12, 8, 64], [116, 13, 80], [122, 8, 38], [62, 13, 92], [108, 13, 24]]) {
    fillEllipsoid(g, gx, gy + 1, gz, 4.5, 2.5, 4.2, seaGrass, 'foliage');
    fillBox(g, gx - 1, Math.max(0, gy - 4), gz - 1, gx + 1, gy, gz + 1, graniteXY, 'stone');
  }

  // ---------------------------------------------------------------------------
  // 2. Banded White-Plaster & Coastal-Granite Lighthouse Tower (Right +X)
  // ---------------------------------------------------------------------------
  const tCx = 96;
  const tCz = 52;
  // Battered granite foundation pedestal (y = 13..34)
  for (let y = 13; y <= 34; y += 1) {
    const t = (y - 13) / 21;
    const r = 24 - t * 3.5;
    fillCylinder(g, tCx, tCz, y, y, r, graniteXY, 'stone');
    if (y === 34) {
      fillCylinder(g, tCx, tCz, y, y + 1, r + 1.2, ashlarTrim, 'ashlar');
    }
  }
  // Iconic horizontal red & white banded lighthouse shaft tapering smoothly (y = 35..99)
  for (let y = 35; y <= 99; y += 1) {
    const t = (y - 35) / 64;
    const r = 20.0 - t * 5.2;
    const bandIdx = Math.floor((y - 35) / 13);
    const isRed = bandIdx === 1 || bandIdx === 3;
    fillCylinder(g, tCx, tCz, y, y, r, isRed ? towerRed : towerWhite, 'plaster');
  }
  // Hollow stairwell shaft inside tower + spiral slit windows facing sea (+Z / +X / -Z)!
  fillCylinder(g, tCx, tCz, 14, 98, 9.5, (x, y, z) => 0x000000, 'stone'); // clear next:
  for (let y = 15; y <= 98; y += 1) {
    for (let dz = -10; dz <= 10; dz += 1) {
      for (let dx = -10; dx <= 10; dx += 1) {
        if (dx * dx + dz * dz <= 95) g.clear(tCx + dx, y, tCz + dz);
      }
    }
  }
  // Recessed dark arched stairwell slit windows
  for (const [wy, angDeg] of [[44, 90], [64, 15], [82, 270]]) {
    const rad = (angDeg * Math.PI) / 180;
    const wx = Math.round(tCx + Math.cos(rad) * 16.5);
    const wz = Math.round(tCz + Math.sin(rad) * 16.5);
    fillBox(g, wx - 2, wy, wz - 2, wx + 2, wy + 7, wz + 2, ironFn, 'iron');
    fillBox(g, wx - 1, wy + 1, wz - 1, wx + 1, wy + 6, wz + 1, fresnelGlow, 'emissive_rune');
  }

  // Stepped flaring granite gallery corbels & cantilevered lookout deck (y = 99..108)
  for (let i = 0; i < 6; i += 1) {
    const r = 15.2 + i * 1.15;
    fillCylinder(g, tCx, tCz, 99 + i, 99 + i, r, ashlarTrim, 'ashlar');
  }
  // Corbel tooth brackets around underside
  for (let a = 0; a < 360; a += 30) {
    const rad = (a * Math.PI) / 180;
    const bx = Math.round(tCx + Math.cos(rad) * 17.5);
    const bz = Math.round(tCz + Math.sin(rad) * 17.5);
    fillBox(g, bx - 1, 96, bz - 1, bx + 1, 102, bz + 1, graniteXY, 'stone');
  }
  fillCylinder(g, tCx, tCz, 105, 108, 22.0, ashlarTrim, 'ashlar');

  // Forged-iron & brass circular gallery parapet railing (2-vox thick posts for LOD1!)
  for (let a = 0; a < 360; a += 30) {
    const rad = (a * Math.PI) / 180;
    const px = Math.round(tCx + Math.cos(rad) * 20.4);
    const pz = Math.round(tCz + Math.sin(rad) * 20.4);
    fillBox(g, px - 1, 109, pz - 1, px, 117, pz, ironFn, 'iron');
    fillBox(g, px - 1, 117, pz - 1, px, 118, pz, brassFn, 'brass');
  }
  fillCylinder(g, tCx, tCz, 112, 113, 21.0, ironFn, 'iron', 19.6);
  fillCylinder(g, tCx, tCz, 116, 117, 21.2, ironFn, 'iron', 19.4);

  // Open brass gallery lantern room with glazing & blazing Fresnel beacon drum (y = 109..126)
  fillCylinder(g, tCx, tCz, 109, 111, 13.5, brassFn, 'brass');
  // Clear glazed ring around blazing inner lantern chamber
  fillCylinder(g, tCx, tCz, 112, 125, 12.2, clearGlass, 'glass', 11.1);
  // 8 vertical ornate brass mullions framing lantern panes
  for (let a = 0; a < 360; a += 45) {
    const rad = (a * Math.PI) / 180;
    const mx = Math.round(tCx + Math.cos(rad) * 12.0);
    const mz = Math.round(tCz + Math.sin(rad) * 12.0);
    fillBox(g, mx - 1, 109, mz - 1, mx + 1, 126, mz + 1, brassFn, 'brass');
  }
  // Central brass pedestal holding blazing concentric Fresnel lens core (`emissive_rune`)!
  fillCylinder(g, tCx, tCz, 109, 113, 7.2, brassFn, 'brass');
  fillCylinder(g, tCx, tCz, 114, 123, 6.2, fresnelGlow, 'emissive_rune');
  fillCylinder(g, tCx, tCz, 116, 116, 6.8, brassFn, 'brass', 5.8);
  fillCylinder(g, tCx, tCz, 120, 120, 6.8, brassFn, 'brass', 5.8);
  fillCylinder(g, tCx, tCz, 124, 126, 7.6, brassFn, 'brass');

  // Ribbed verdigris-brass dome cupola & lightning finial spire peaking exact y = 143 (7.20m!)
  fillCylinder(g, tCx, tCz, 126, 127, 14.0, brassFn, 'brass');
  for (let y = 128; y <= 137; y += 1) {
    const t = (y - 128) / 9;
    const r = Math.max(2.0, Math.sqrt(Math.max(0, 1 - t * t * 0.94)) * 12.5);
    fillCylinder(g, tCx, tCz, y, y, r, verdiDomeFn, 'brass');
  }
  // Solid vertical lantern vent ball & spire reaching exact y = 143
  fillCylinder(g, tCx, tCz, 136, 138, 3.2, brassFn, 'brass');
  fillBox(g, tCx - 1, 138, tCz - 1, tCx + 1, 143, tCz + 1, ironFn, 'iron');
  fillBox(g, tCx - 1, 141, tCz - 1, tCx + 1, 142, tCz + 1, brassFn, 'brass');

  // ---------------------------------------------------------------------------
  // 3. Cozy Blue-Slate Keeper's Cottage (Joined cleanly to Tower Base, Left -X)
  // ---------------------------------------------------------------------------
  const kx0 = 20;
  const kx1 = 82;
  const kz0 = 28;
  const kz1 = 80;
  // Granite dado foundation wall + whitewashed plaster upper walls
  fillBox(g, kx0, 13, kz0, kx1, 23, kz1, (x, y, z) => (
    x <= kx0 + 2 || x >= kx1 - 2 ? graniteZY(x, y, z) : graniteXY(x, y, z)
  ), 'stone');
  fillBox(g, kx0, 24, kz0, kx1, 56, kz1, whitePlaster, 'plaster');
  // Hollow cozy cottage interior cleanly
  g.clearBox(kx0 + 4, 14, kz0 + 4, kx1 - 8, 55, kz1 - 4);
  fillBox(g, kx0 + 4, 13, kz0 + 4, kx1 - 8, 14, kz1 - 4, oakFn, 'timber');
  // Alternating coastal-granite corner quoins
  for (let y = 14; y <= 54; y += 5) {
    fillBox(g, kx0 - 1, y, kz0 - 1, kx0 + 3, y + 3, kz0 + 2, ashlarTrim, 'ashlar');
    fillBox(g, kx0 - 1, y, kz1 - 2, kx0 + 3, y + 3, kz1 + 1, ashlarTrim, 'ashlar');
  }

  // Unobstructed 1.15m clear keeper's cottage front doorway (`x = 34..56`, `y = 14..54`!)
  const dx0 = 34;
  const dx1 = 56; // 23 vox = 1.15m unobstructed clear width!
  g.clearBox(dx0, 14, kz1 - 6, dx1, 51, kz1 + 4);
  // Harbor-blue painted timber doorway frame & dressed stone threshold
  fillBox(g, dx0 - 2, 14, kz1 - 1, dx0 - 1, 52, kz1 + 2, harborWood, 'timber');
  fillBox(g, dx1 + 1, 14, kz1 - 1, dx1 + 2, 52, kz1 + 2, harborWood, 'timber');
  fillBox(g, dx0 - 3, 52, kz1 - 1, dx1 + 3, 55, kz1 + 3, ashlarTrim, 'ashlar');
  fillBox(g, dx0 - 1, 13, kz1 - 1, dx1 + 1, 14, kz1 + 3, ashlarTrim, 'ashlar');

  // Timber entrance porch canopy sheltering doorway + hanging harbor lantern
  for (let dz = 0; dz <= 12; dz += 1) {
    const py = 54 - Math.floor(dz * 0.35);
    fillBox(g, dx0 - 5, py, kz1 + dz, dx1 + 5, py + 1, kz1 + dz, blueSlateFn, 'tile');
  }
  fillBox(g, dx0 - 4, 14, kz1 + 9, dx0 - 2, 50, kz1 + 11, oakFn, 'timber');
  fillBox(g, dx1 + 2, 14, kz1 + 9, dx1 + 4, 50, kz1 + 11, oakFn, 'timber');
  drawWallLantern(g, dx1 + 7, 45, kz1 + 1, 1, ironFn, brassFn, fresnelGlow);
  // Red-and-white maritime life-buoy ring mounted beside left doorway pier!
  for (let a = 0; a < 360; a += 18) {
    const rad = (a * Math.PI) / 180;
    const bx = Math.round(28 + Math.cos(rad) * 3.5);
    const by = Math.round(35 + Math.sin(rad) * 3.5);
    fillBox(g, bx, by, kz1 + 1, bx + 1, by + 1, kz1 + 2, buoyCloth, 'fabric');
  }

  // Front & rear mullioned glowing cottage windows
  drawCasementWindow(g, 62, 71, 27, 41, kz1, 1, harborWood, clearGlass, fresnelGlow, ashlarTrim);
  drawCasementWindow(g, 28, 39, 27, 41, kz0, -1, harborWood, clearGlass, fresnelGlow, ashlarTrim);
  drawCasementWindow(g, 56, 68, 27, 41, kz0, -1, harborWood, clearGlass, fresnelGlow, ashlarTrim);

  // Steep Blue-Slate Gable Roof running East-West into lighthouse tower shaft (`x = 14..88`)
  const rZ0 = 21;
  const rZ1 = 87;
  const rHalfZ = 33;
  const eaveY = 53;
  const ridgeY = 85;
  // Gable wall triangle on -X cottage end
  for (let y = 56; y <= ridgeY - 1; y += 1) {
    const t = (y - eaveY) / (ridgeY - eaveY);
    const half = Math.max(0, Math.round((rHalfZ - 7) * (1 - t)));
    fillBox(g, kx0, y, 54 - half, kx0 + 3, y, 54 + half, whitePlaster, 'plaster');
  }
  // Sloped blue-slate shingle roof shell (4 vox thick!)
  for (let dz = -rHalfZ; dz <= rHalfZ; dz += 1) {
    const t = Math.abs(dz) / rHalfZ;
    const ry = Math.round(ridgeY - t * (ridgeY - eaveY));
    fillBox(g, 15, ry - 2, 54 + dz, 89, ry + 1, 54 + dz, blueSlateFn, 'tile');
    fillBox(g, 14, ry - 3, 54 + dz, 15, ry, 54 + dz, harborWood, 'timber');
  }
  // Exposed rafter tail endgrain along eaves
  for (let rx = 18; rx <= 82; rx += 8) {
    fillBox(g, rx, eaveY - 2, rZ0 - 1, rx + 1, eaveY, rZ0 + 2, endgrainFn, 'endgrain');
    fillBox(g, rx, eaveY - 2, rZ1 - 2, rx + 1, eaveY, rZ1 + 1, endgrainFn, 'endgrain');
  }
  // Ridge tile cap
  fillBox(g, 14, ridgeY, 52, 89, ridgeY + 2, 56, ashlarTrim, 'ashlar');

  // Front blue-slate gabled dormer window breaking cottage roof
  fillBox(g, 40, 62, 65, 58, 76, 82, whitePlaster, 'plaster');
  for (let dx = -11; dx <= 11; dx += 1) {
    const dy = 78 - Math.floor(Math.abs(dx) * 0.55);
    fillBox(g, 49 + dx, dy - 1, 63, 49 + dx, dy + 1, 84, blueSlateFn, 'tile');
  }
  drawCasementWindow(g, 44, 54, 65, 73, 82, 1, harborWood, clearGlass, fresnelGlow, ashlarTrim);

  // Tall coastal-granite cottage chimney stack on -X gable end with twin chimney pots
  fillBox(g, 18, 13, 49, 28, 92, 59, graniteXY, 'stone');
  fillBox(g, 17, 92, 48, 29, 95, 60, ashlarTrim, 'ashlar');
  fillBox(g, 19, 95, 50, 22, 99, 53, blueSlateFn, 'tile');
  fillBox(g, 24, 95, 55, 27, 99, 58, blueSlateFn, 'tile');
  g.clearBox(20, 97, 51, 21, 100, 52);
  g.clearBox(25, 97, 56, 26, 100, 57);
  // Clean West (-X) facing attic window & shutters flanking coastal granite chimney
  fillBox(g, 19, 58, 35, 22, 59, 44, ashlarTrim, 'ashlar');
  fillBox(g, 19, 69, 35, 22, 70, 44, harborWood, 'timber');
  g.clearBox(19, 60, 37, 23, 68, 42);
  fillBox(g, 22, 60, 37, 22, 68, 42, fresnelGlow, 'emissive_rune');
  fillBox(g, 21, 60, 37, 21, 68, 42, clearGlass, 'glass');
  fillBox(g, 20, 60, 39, 20, 68, 40, harborWood, 'timber');
  fillBox(g, 20, 64, 37, 20, 64, 42, harborWood, 'timber');
  fillBox(g, 19, 60, 33, 20, 68, 36, harborWood, 'timber');
  fillBox(g, 19, 60, 43, 20, 68, 46, harborWood, 'timber');

  // ---------------------------------------------------------------------------
  // 4. Stacked Firewood Shelter, DRY Rain Cistern & Coastal Props (-X Flank)
  // ---------------------------------------------------------------------------
  // Sloped lean-to firewood rack shelter attached to cottage left wall
  for (let dx = 0; dx <= 11; dx += 1) {
    const sy = 36 - Math.floor(dx * 0.45);
    fillBox(g, kx0 - dx, sy - 1, 34, kx0 - dx, sy + 1, 66, blueSlateFn, 'tile');
  }
  for (const pz of [36, 63]) {
    fillBox(g, kx0 - 11, 13, pz, kx0 - 9, 30, pz + 2, oakFn, 'timber');
  }
  // Tightly stacked split firewood logs exposing endgrain rings facing out!
  for (let fy = 14; fy <= 26; fy += 3) {
    for (let fz = 39; fz <= 61; fz += 4) {
      fillBox(g, kx0 - 9, fy, fz, kx0 - 1, fy + 2, fz + 2, oakFn, 'timber');
      fillBox(g, kx0 - 10, fy, fz, kx0 - 10, fy + 2, fz + 2, endgrainFn, 'endgrain');
    }
  }

  // Iron gutter downspout leading to DRY coastal rain cistern barrel (`initialMass: 0`!)
  fillBox(g, 18, 27, 79, 20, 52, 81, ironFn, 'iron');
  drawDryBarrel(g, 19, 13, 83, 14, 5.2, oakFn, ironFn);

  // Sturdy mooring bollard & coiled harbor line anchored solidly on granite cliff apron
  fillCylinder(g, 110, 82, 8, 14, 3.6, graniteXY, 'stone');
  fillCylinder(g, 110, 82, 13, 21, 2.8, ironFn, 'iron');
  fillCylinder(g, 110, 82, 21, 23, 3.6, brassFn, 'brass');
  drawBeam6(g, 108, 16, 82, 112, 16, 82, oakFn, 'timber', 1, 1, 1);

  return g;
}

export function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_cliff_terrace`,
      minX: -2.9,
      maxX: 2.9,
      minZ: -2.2,
      maxZ: 2.2,
      topY: 0.7,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'stone',
    }),
    Object.freeze({
      id: `span_${entryId}_cottage_interior`,
      minX: -2.4,
      maxX: 0.3,
      minZ: -1.3,
      maxZ: 1.1,
      topY: 0.75,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'timber',
    }),
    Object.freeze({
      id: `span_${entryId}_lighthouse_gallery`,
      minX: 0.3,
      maxX: 2.3,
      minZ: -1.2,
      maxZ: 0.9,
      topY: 5.45,
      bottomY: 5.25,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
  ]);
}

export const SURFACE_SPANS = buildSurfaceSpans();

export function buildVisual(ctx = {}) {
  const g = buildGrid();
  return finishInfraHandle(entryId, g, ctx, {
    biomeId: BIOME_ID,
    canonicalSubBiomeId: CANONICAL_SUB_BIOME_ID,
    atlasBeltId: ATLAS_BELT_ID,
    polityId: POLITY_ID,
    surfaceSpans: SURFACE_SPANS,
    fluidContainers,
    aoStrength: 1.0,
    heightGroundShade: 0.1,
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
  name: '灰港悬崖灯塔守塔屋',
  nameEn: 'Greyharbor Cliff Lighthouse & Cottage',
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
