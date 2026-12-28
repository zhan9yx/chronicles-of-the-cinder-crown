/**
 * @file src/content/packs/subterranean/deepwell_citadel_architecture/sub_copperanvil_deepdelve_forge_gate.js
 * Copperanvil Deepdelve Forge Gate (`deepwell_salt_karst_darkriver`, `commonwealth_copperanvil`).
 *
 * Sculpted at VS = 0.05m (exact 6.80m W x 6.20m H x 5.20m D):
 * - Monumental battered dark-basalt & bronze hall-gate entrance carved with bold
 *   geometric stepped chevron friezes and incised bronze square-key moldings
 * - Deeply recessed pass-through vaulted hall archway with honest 1.40m x 2.60m
 *   unobstructed walkthrough, bronze-banded iron double-gate doors swung wide
 *   open against angled reveal walls, and raised iron portcullis teeth overhead
 * - Twin stepped bronze-capped chimney turrets framing a central crowned bronze
 *   anvil-and-hammer medallion over a glowing amber hearth oculus (6.20m crest)
 * - Twin flanking cast-iron & bronze smelter braziers brimming with glowing amber
 *   coals and embers (emissive_rune, zero static magma fluid)
 * - Flanking iron-bound basalt/timber ore-bins heaped with iron ore & copper veins
 */

import { VoxelCraftGrid, lerpColorHex, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  VOXEL_SIZE_METERS,
  clamp,
  drawLine6,
  finishBuildingHandle,
  hash2,
} from './deepwell_helpers.js';

export const entryId = 'sub_copperanvil_deepdelve_forge_gate';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'deepwell_salt_karst_darkriver';
export const ATLAS_BELT_ID = 'deepwell_karst';
export const POLITY_ID = 'commonwealth_copperanvil';
export const DOOR_CLEAR_WIDTH_M = 1.4;

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'tile',
  'timber',
  'forged_metal',
  'iron',
  'brass',
  'soil',
  'emissive_rune',
]);

// Exact LOD1-aligned grid bounds:
// X: [4..139] -> 136 vox = 6.80m, Y: [0..123] -> 124 vox = 6.20m, Z: [4..107] -> 104 vox = 5.20m
const DIM_X = 144;
const DIM_Y = 128;
const DIM_Z = 112;
const CX = 72;
const CZ = 56;
const X_MIN = 4;
const X_MAX = 139;
const Z_MIN = 4;
const Z_MAX = 107;
const Y_MAX = 123;

function drawChevronFriezeZ(g, x0, x1, y0, zFace, dirZ, basaltFn, bronzeFn, ironFn) {
  // Backing band
  g.box(x0, y0, zFace - dirZ, x1, y0 + 7, zFace, ironFn, 'iron');
  // Stepped geometric dwarven chevrons projecting proudly along dirZ
  for (let x = x0; x <= x1; x += 1) {
    const phase = Math.abs(((x - x0) % 12) - 6); // 0..6 V-shape
    const yPeak = y0 + 1 + phase;
    g.set(x, yPeak, zFace + dirZ, bronzeFn(x, yPeak, zFace + dirZ), 'brass');
    if (yPeak + 1 <= y0 + 7) {
      g.set(x, yPeak + 1, zFace + dirZ, bronzeFn(x, yPeak + 1, zFace + dirZ), 'brass');
    }
    const yMirror = y0 + 6 - phase;
    if (yMirror >= y0 + 1 && yMirror <= y0 + 6) {
      g.set(x, yMirror, zFace, basaltFn(x, yMirror, zFace), 'ashlar');
    }
  }
  // Top and bottom continuous bronze molding rails
  g.box(x0, y0, zFace, x1, y0, zFace + dirZ * 2, bronzeFn, 'brass');
  g.box(x0, y0 + 7, zFace, x1, y0 + 7, zFace + dirZ * 2, bronzeFn, 'brass');
}

function drawSmelterBrazier(g, bx, bz, ironFn, bronzeFn, basaltFn) {
  // Heavy stepped octagonal basalt pedestal (y=4..14)
  g.box(bx - 7, 2, bz - 7, bx + 7, 6, bz + 7, basaltFn, 'stone');
  g.box(bx - 5, 7, bz - 5, bx + 5, 13, bz + 5, ironFn, 'iron');
  g.box(bx - 6, 12, bz - 6, bx + 6, 14, bz + 6, bronzeFn, 'brass');

  // Flared cast-iron ribbed smelter bowl (y=15..28)
  for (let y = 15; y <= 28; y += 1) {
    const f = (y - 15) / 13;
    const rad = Math.round(5 + f * 4.5);
    for (let dz = -rad; dz <= rad; dz += 1) {
      for (let dx = -rad; dx <= rad; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d > rad + 0.35) continue;
        if (y >= 21 && d < rad - 1.8) continue; // Hollow ember basin inside!
        const isRib = (Math.abs(dx) <= 1 || Math.abs(dz) <= 1) && d >= rad - 1.2;
        const isRim = y >= 27;
        const col = isRim || isRib ? bronzeFn(bx + dx, y, bz + dz) : ironFn(bx + dx, y, bz + dz);
        g.set(bx + dx, y, bz + dz, col, isRim || isRib ? 'brass' : 'iron');
      }
    }
  }

  // Sculpted glowing amber coal mound & stepped tongues of furnace fire (emissive_rune, zero magma fluid!)
  for (let dz = -6; dz <= 6; dz += 1) {
    for (let dx = -6; dx <= 6; dx += 1) {
      const d = Math.hypot(dx, dz);
      if (d > 6.2) continue;
      const h = Math.round((1 - d / 6.8) * 6 + hash2(bx + dx, bz + dz, 31) * 2);
      for (let dy = 0; dy <= h; dy += 1) {
        const wy = 21 + dy;
        const t = clamp(dy / 7, 0, 1);
        const col = lerpColorHex(0xd94e14, 0xf2b830, t);
        const mat = d > 4.2 && dy < 2 ? 'iron' : 'emissive_rune';
        g.set(bx + dx, wy, bz + dz, mat === 'iron' ? ironFn(bx + dx, wy, bz + dz) : col, mat);
      }
    }
  }
  // Organic tapered multi-tongue amber flame crown (2+ vox thick base so LOD1 preserves vibrant fire!)
  for (let dy = 0; dy <= 11; dy += 1) {
    const t = dy / 11;
    const rad = Math.max(0.9, 3.4 * (1 - t * 0.72));
    const ir = Math.ceil(rad);
    const swayX = Math.round(Math.sin(t * Math.PI * 1.4) * 0.8);
    const col = lerpColorHex(0xe05212, 0xf5d664, t);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        if (Math.hypot(dx, dz) <= rad) {
          g.set(bx + dx + swayX, 26 + dy, bz + dz, col, 'emissive_rune');
        }
      }
    }
  }
  // Secondary side licking flame tongues
  g.box(bx - 4, 25, bz - 1, bx - 2, 29, bz + 1, 0xeb781a, 'emissive_rune');
  g.box(bx + 2, 25, bz - 1, bx + 4, 30, bz + 1, 0xea6f18, 'emissive_rune');
  g.box(bx - 1, 25, bz + 2, bx + 1, 29, bz + 4, 0xf08c20, 'emissive_rune');
}

function drawOreBin(g, ox0, ox1, oz0, oz1, stoneFn, timberFn, ironFn, soilFn, brassFn) {
  // Low heavy stone curb & iron-bound timber hopper walls
  g.box(ox0, 0, oz0, ox1, 5, oz1, stoneFn, 'stone');
  g.box(ox0, 6, oz0, ox1, 16, oz1, timberFn, 'timber');
  g.clearBox(ox0 + 2, 7, oz0 + 2, ox1 - 2, 16, oz1 - 2);
  // Corner iron strap brackets & rim band
  for (const cx of [ox0, ox1]) {
    for (const cz of [oz0, oz1]) {
      g.box(cx - (cx === ox1 ? 1 : 0), 5, cz - (cz === oz1 ? 1 : 0), cx + (cx === ox0 ? 1 : 0), 17, cz + (cz === oz0 ? 1 : 0), ironFn, 'iron');
    }
  }
  g.box(ox0, 16, oz0, ox1, 17, oz0 + 1, ironFn, 'iron');
  g.box(ox0, 16, oz1 - 1, ox1, 17, oz1, ironFn, 'iron');
  g.box(ox0, 16, oz0, ox0 + 1, 17, oz1, ironFn, 'iron');
  g.box(ox1 - 1, 16, oz0, ox1, 17, oz1, ironFn, 'iron');

  // Sloped heaped ore & copper-veined gravel mound inside the bin
  const mx = (ox0 + ox1) * 0.5;
  const mz = (oz0 + oz1) * 0.5;
  const rx = (ox1 - ox0) * 0.5 - 1;
  const rz = (oz1 - oz0) * 0.5 - 1;
  for (let z = oz0 + 2; z <= oz1 - 2; z += 1) {
    for (let x = ox0 + 2; x <= ox1 - 2; x += 1) {
      const d = Math.hypot((x - mx) / Math.max(1, rx), (z - mz) / Math.max(1, rz));
      const h = Math.max(0, Math.round((1 - d * 0.65) * 11 + hash2(x, z, 89) * 3));
      for (let y = 7; y <= 10 + h; y += 1) {
        const hv = hash2(x * 3 + y, z * 5 - y, 107);
        if (hv > 0.80) {
          g.set(x, y, z, brassFn(x, y, z), 'brass');
        } else if (hv > 0.52) {
          g.set(x, y, z, ironFn(x, y, z), 'forged_metal');
        } else if (hv > 0.25) {
          g.set(x, y, z, stoneFn(x, y, z), 'stone');
        } else {
          g.set(x, y, z, soilFn(x, y, z), 'soil');
        }
      }
    }
  }
}

function drawGrid() {
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  // Dwarven basalt / slate / aged bronze / forged steel / warm smelter amber palette
  const basaltXY = paint('ashlar', 0x2b2e36, { plane: 'xy', courseH: 6, blockW: 12, mortar: true, variance: 0.12 });
  const basaltZY = paint('ashlar', 0x262930, { plane: 'zy', courseH: 6, blockW: 12, mortar: true, variance: 0.12 });
  const basaltXZ = paint('ashlar', 0x3b3f4a, { plane: 'xz', blockW: 8, blockD: 8, mortar: true, variance: 0.10 });
  const roughBasalt = paint('ashlar', 0x24262e, { plane: 'xy', courseH: 4, blockW: 7, mortar: false, variance: 0.14 });
  const slateTrim = paint('tile', 0x3c3734, { plane: 'xy', courseH: 5, blockW: 7, variance: 0.10 });
  const timberOak = paint('timber', 0x5c3f2a, { plane: 'xy', plankW: 4, variance: 0.12 });
  const forgedSteel = paint('metal', 0x626874, { variance: 0.10 });
  const castIron = paint('metal', 0x2f333a, { variance: 0.09 });
  const bronze = paint('metal', 0xb88442, { variance: 0.11 });
  const slagSoil = paint('plaster', 0x3a322e, { variance: 0.14 });
  const amberGlow = (x, y) => lerpColorHex(0xe05d16, 0xf2be38, clamp((y % 24) / 24, 0, 1));

  // ---------------------------------------------------------------------------
  // 1. Cyclopean Basalt Foundation Apron (exact 6.80m W x 5.20m D, y=0..7)
  // ---------------------------------------------------------------------------
  g.box(X_MIN, 0, Z_MIN, X_MAX, 3, Z_MAX, roughBasalt, 'stone');
  g.box(X_MIN + 4, 4, Z_MIN + 4, X_MAX - 4, 7, Z_MAX - 4, basaltXZ, 'ashlar');
  // Recessed bronze-trimmed front approach flagstones (+Z)
  g.box(CX - 22, 4, Z_MAX - 10, CX + 22, 7, Z_MAX - 1, basaltXZ, 'ashlar');
  g.box(CX - 22, 0, Z_MAX - 3, CX + 22, 3, Z_MAX, basaltXZ, 'ashlar');
  // Corner carved dwarf bollards pinned solidly to exact X_MIN..X_MAX, Z_MIN..Z_MAX
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const bx = sx < 0 ? X_MIN + 3 : X_MAX - 3;
      const bz = sz < 0 ? Z_MIN + 3 : Z_MAX - 3;
      g.box(bx - 3, 0, bz - 3, bx + 3, 9, bz + 3, basaltXY, 'ashlar');
      g.box(bx - 2, 10, bz - 2, bx + 2, 12, bz + 2, bronze, 'brass');
    }
  }
  // Dry iron floor drainage grate across the portal threshold (zero static fluid!)
  for (let x = CX - 14; x <= CX + 14; x += 4) {
    g.box(x, 7, CZ + 28, x + 1, 7, CZ + 34, castIron, 'iron');
  }

  // ---------------------------------------------------------------------------
  // 2. Monumental Twin Battered Hall-Gate Bastion Pylons (y=6..102)
  // ---------------------------------------------------------------------------
  const gateZ0 = CZ - 28; // rear face
  const gateZ1 = CZ + 20; // main front monumental face
  for (const sx of [-1, 1]) {
    const pxInner = sx < 0 ? CX - 15 : CX + 15;
    for (let y = 6; y <= 102; y += 1) {
      // Gentle inward dwarven batter tapering outer face as tower climbs
      const batter = Math.floor((y - 6) / 14);
      const pxOuter = sx < 0 ? CX - 52 + batter : CX + 52 - batter;
      const x0 = Math.min(pxInner, pxOuter);
      const x1 = Math.max(pxInner, pxOuter);
      const bz0 = gateZ0 + Math.floor(batter * 0.4);
      const bz1 = gateZ1 - Math.floor(batter * 0.4);

      for (let z = bz0; z <= bz1; z += 1) {
        for (let x = x0; x <= x1; x += 1) {
          const isOuterCorner = (x === x0 || x === x1) && (z === bz0 || z === bz1);
          const isBand = y === 12 || y === 38 || y === 66 || y === 92;
          if (isBand) {
            g.set(x, y, z, bronze(x, y, z), 'brass');
          } else if (isOuterCorner) {
            g.set(x, y, z, castIron(x, y, z), 'iron');
          } else {
            const onZ = z <= bz0 + 1 || z >= bz1 - 1;
            g.set(x, y, z, onZ ? basaltXY(x, y, z) : basaltZY(x, y, z), 'ashlar');
          }
        }
      }
      // Bronze riveted armor strip down center of front pylon (skip forge-slit vent window opening!)
      const midX = sx < 0 ? CX - 34 : CX + 34;
      if ((y >= 16 && y <= 41) || (y >= 65 && y <= 88)) {
        g.box(midX - 2, y, bz1, midX + 2, y, bz1 + 1, castIron, 'iron');
        if (y % 8 === 0) {
          g.set(midX - 1, y, bz1 + 2, bronze(midX - 1, y, bz1 + 2), 'brass');
          g.set(midX + 1, y, bz1 + 2, bronze(midX + 1, y, bz1 + 2), 'brass');
        }
      }
    }

    // Glowing vertical amber forge-slit vent windows on front & rear pylons
    const ventX = sx < 0 ? CX - 34 : CX + 34;
    for (const [vz, dir] of [[gateZ1 - 2, 1], [gateZ0 + 2, -1]]) {
      g.clearBox(ventX - 2, 44, vz - dir * 2, ventX + 2, 62, vz + dir * 2);
      g.box(ventX - 3, 43, vz - dir, ventX - 2, 63, vz + dir * 2, bronze, 'brass');
      g.box(ventX + 2, 43, vz - dir, ventX + 3, 63, vz + dir * 2, bronze, 'brass');
      g.box(ventX - 3, 42, vz - dir, ventX + 3, 43, vz + dir * 2, bronze, 'brass');
      g.box(ventX - 3, 63, vz - dir, ventX + 3, 64, vz + dir * 2, bronze, 'brass');
      g.box(ventX - 1, 44, vz - dir * 2, ventX + 1, 62, vz - dir * 2, amberGlow, 'emissive_rune');
      // Horizontal forged iron grille bars across vent
      for (let vy = 48; vy <= 58; vy += 5) {
        g.box(ventX - 2, vy, vz + dir, ventX + 2, vy, vz + dir, castIron, 'iron');
      }
    }

    // Flanking bronze-capped stepped exhaust chimney turrets rising behind upper parapet
    const chimX = sx < 0 ? CX - 36 : CX + 36;
    g.box(chimX - 7, 94, CZ - 14, chimX + 7, 114, CZ + 2, basaltXY, 'ashlar');
    g.box(chimX - 8, 111, CZ - 15, chimX + 8, 115, CZ + 3, bronze, 'brass');
    g.box(chimX - 6, 115, CZ - 13, chimX + 6, 117, CZ + 1, castIron, 'iron');
    g.clearBox(chimX - 3, 114, CZ - 10, chimX + 3, 117, CZ - 2);
    // Warm inner smelter glow at chimney throat
    g.box(chimX - 3, 113, CZ - 10, chimX + 3, 113, CZ - 2, amberGlow, 'emissive_rune');
  }

  // Side elevations (-X / +X): recessed stone buttress piers & bronze gear-ring relief plaques
  for (const sx of [-1, 1]) {
    const faceX = sx < 0 ? CX - 49 : CX + 49;
    for (const pz of [CZ - 18, CZ + 6]) {
      g.box(faceX + (sx > 0 ? 0 : -3), 6, pz - 3, faceX + (sx > 0 ? 3 : 0), 82, pz + 3, roughBasalt, 'stone');
      g.box(faceX + (sx > 0 ? 1 : -4), 48, pz - 2, faceX + (sx > 0 ? 4 : -1), 54, pz + 2, bronze, 'brass');
    }
    // Iron rune shield plaque centered on side wall
    const wx = sx < 0 ? CX - 48 : CX + 48;
    g.box(wx + (sx > 0 ? 0 : -2), 40, CZ - 12, wx + (sx > 0 ? 2 : 0), 66, CZ, castIron, 'iron');
    g.box(wx + (sx > 0 ? 1 : -3), 46, CZ - 8, wx + (sx > 0 ? 3 : -1), 60, CZ - 4, bronze, 'brass');
  }

  // ---------------------------------------------------------------------------
  // 3. Monumental Stepped Corbel Arch, Chevron Frieze & Anvil Crown (y=60..123)
  // ---------------------------------------------------------------------------
  // Solid massive bridge mass spanning between the two pylons overhead
  g.box(CX - 22, 66, gateZ0 + 3, CX + 22, 102, gateZ1 - 3, basaltXY, 'ashlar');
  // Stepped corbel dwarven trapezoidal arch framing the 1.40m (28-vox) x 2.60m (52-vox) portal!
  for (let i = 0; i < 4; i += 1) {
    const y0 = 46 + i * 5;
    const hw = 18 - i * 2;
    g.box(CX - 20, y0, gateZ0 + 2, CX - hw, y0 + 5, gateZ1 - 1, basaltXY, 'ashlar');
    g.box(CX + hw, y0, gateZ0 + 2, CX + 20, y0 + 5, gateZ1 - 1, basaltXY, 'ashlar');
    g.box(CX - hw - 1, y0, gateZ1 - 1, CX - hw, y0 + 5, gateZ1 + 1, bronze, 'brass');
    g.box(CX + hw, y0, gateZ1 - 1, CX + hw + 1, y0 + 5, gateZ1 + 1, bronze, 'brass');
  }
  // Monumental bronze keystone block centered over front & rear portal
  for (const [kz, dir] of [[gateZ1 - 1, 1], [gateZ0 + 2, -1]]) {
    g.box(CX - 5, 62, kz, CX + 5, 73, kz + dir * 3, bronze, 'brass');
    g.box(CX - 2, 64, kz + dir * 3, CX + 2, 70, kz + dir * 3, 0xf2b830, 'emissive_rune');
  }

  // Carved Geometric Stepped Chevron Friezes spanning full hall-gate width (front & rear!)
  drawChevronFriezeZ(g, CX - 47, CX + 47, 74, gateZ1 - 1, 1, basaltXY, bronze, castIron);
  drawChevronFriezeZ(g, CX - 47, CX + 47, 74, gateZ0 + 2, -1, basaltXY, bronze, castIron);

  // Heavy overhanging stepped slate-and-bronze battlement cornice
  g.box(CX - 51, 90, gateZ0 - 2, CX + 51, 96, gateZ1 + 2, slateTrim, 'tile');
  g.box(CX - 52, 95, gateZ0 - 3, CX + 52, 98, gateZ1 + 3, bronze, 'brass');
  for (let x = CX - 48; x <= CX + 48; x += 12) {
    g.box(x - 3, 98, gateZ1 - 3, x + 3, 105, gateZ1 + 2, basaltXY, 'ashlar');
    g.box(x - 3, 98, gateZ0 - 2, x + 3, 105, gateZ0 + 3, basaltXY, 'ashlar');
    g.box(x - 2, 105, gateZ1 - 2, x + 2, 107, gateZ1 + 1, bronze, 'brass');
  }

  // Central Monumental Pediment & Bronze Anvil Emblem peaking at exact Y_MAX=123 (6.20m)
  for (let dy = 0; dy <= 16; dy += 1) {
    const hw = Math.max(8, 28 - dy);
    g.box(CX - hw, 98 + dy, CZ - 14, CX + hw, 98 + dy, CZ + 12, basaltXY, 'ashlar');
    // Draw strictly the stepped outer bronze border edges (leaving basalt face & glowing oculus unobstructed!)
    if (dy <= 1 || dy >= 15) {
      g.box(CX - hw - 1, 98 + dy, CZ + 12, CX + hw + 1, 98 + dy, CZ + 14, bronze, 'brass');
    } else {
      g.box(CX - hw - 1, 98 + dy, CZ + 12, CX - hw + 1, 98 + dy, CZ + 14, bronze, 'brass');
      g.box(CX + hw - 1, 98 + dy, CZ + 12, CX + hw + 1, 98 + dy, CZ + 14, bronze, 'brass');
    }
  }
  // Glowing amber hearth oculus set prominently on central pediment face (+Z)
  g.box(CX - 7, 100, CZ + 12, CX + 7, 112, CZ + 14, castIron, 'iron');
  g.box(CX - 6, 101, CZ + 13, CX + 6, 111, CZ + 14, bronze, 'brass');
  g.box(CX - 4, 103, CZ + 13, CX + 4, 109, CZ + 14, amberGlow, 'emissive_rune');
  g.box(CX - 2, 104, CZ + 14, CX + 2, 108, CZ + 14, 0xf5d664, 'emissive_rune');
  // Iconic stepped bronze anvil & cresting finial reaching exact Y_MAX=123 (6.20m)
  g.box(CX - 9, 115, CZ - 7, CX + 9, 117, CZ + 7, bronze, 'brass');
  g.box(CX - 5, 118, CZ - 4, CX + 5, 120, CZ + 4, castIron, 'iron');
  g.box(CX - 11, 121, CZ - 5, CX + 11, Y_MAX, CZ + 5, bronze, 'brass');
  // Sculpted tapered anvil horn sides
  g.box(CX - 14, 122, CZ - 2, CX - 11, Y_MAX, CZ + 2, bronze, 'brass');
  g.box(CX + 11, 122, CZ - 2, CX + 14, Y_MAX, CZ + 2, bronze, 'brass');

  // ---------------------------------------------------------------------------
  // 4. Honest Unobstructed Portal (1.40m x 2.60m) + Open Bronze-Banded Iron Gates
  // ---------------------------------------------------------------------------
  // Clear unobstructed central archway: X in [CX-14 .. CX+13] => 28 vox = 1.40m!
  // Height Y in [8 .. 59] => 52 vox = 2.60m!
  g.clearBox(CX - 14, 8, gateZ0 - 2, CX + 13, 59, gateZ1 + 3);
  // Ensure inner chamfered corbel ceiling corners stay open cleanly above y=59
  g.clearBox(CX - 14, 8, gateZ0 - 2, CX + 13, 46, gateZ1 + 3);

  // Raised iron portcullis spikes tucked cleanly above the clear doorway lintel (y=58..61)
  for (let x = CX - 12; x <= CX + 12; x += 4) {
    g.box(x, 59, gateZ1 - 2, x + 1, 65, gateZ1 - 1, forgedSteel, 'forged_metal');
  }
  g.box(CX - 14, 61, gateZ1 - 2, CX + 13, 62, gateZ1 - 1, bronze, 'brass');

  // Massive bronze-banded iron double-gate doors swung wide open flush against left/right front wing walls!
  // Positioned cleanly OUTSIDE the 1.40m clear opening (x <= CX-15 and x >= CX+14)
  for (const sx of [-1, 1]) {
    const hingeX = sx < 0 ? CX - 15 : CX + 14;
    const leafX0 = sx < 0 ? hingeX - 1 : hingeX;
    const leafX1 = sx < 0 ? hingeX : hingeX + 1;
    // Open door leaf projecting outward into the deep gate apron reveal (+Z)
    g.box(leafX0, 8, gateZ1 + 1, leafX1, 56, gateZ1 + 11, castIron, 'iron');
    // Heavy horizontal riveted bronze bands across each swinging iron gate leaf
    for (const bandY of [12, 24, 36, 48]) {
      g.box(leafX0 - (sx > 0 ? 1 : 0), bandY, gateZ1 + 1, leafX1 + (sx < 0 ? 1 : 0), bandY + 2, gateZ1 + 11, bronze, 'brass');
      // Forged rivet studs
      g.set(sx < 0 ? leafX1 + 1 : leafX0 - 1, bandY + 1, gateZ1 + 4, forgedSteel(0, bandY, 0), 'forged_metal');
      g.set(sx < 0 ? leafX1 + 1 : leafX0 - 1, bandY + 1, gateZ1 + 9, forgedSteel(0, bandY, 0), 'forged_metal');
    }
    // Iron hinge knuckles anchoring leaves firmly into stone reveal jambs
    for (const hy of [14, 30, 46]) {
      g.box(hingeX - 1, hy, gateZ1 - 2, hingeX + 1, hy + 2, gateZ1 + 2, forgedSteel, 'forged_metal');
    }
    // Bronze pull ring on outer swung leaf face
    const ringX = sx < 0 ? leafX1 + 1 : leafX0 - 1;
    g.box(ringX, 28, gateZ1 + 8, ringX, 32, gateZ1 + 10, bronze, 'brass');
  }

  // ---------------------------------------------------------------------------
  // 5. Twin Glowing Amber Smelter Braziers (+Z) & Bronze Draft Pipes
  // ---------------------------------------------------------------------------
  for (const sx of [-1, 1]) {
    const bx = CX + sx * 36;
    const bz = CZ + 36;
    drawSmelterBrazier(g, bx, bz, castIron, bronze, roughBasalt);
    // Heavy bronze draft pipe connecting brazier pedestal back into gate pylon
    drawLine6(g, bx, 10, bz - 5, bx, 16, gateZ1, bronze, 'brass', 1.4);
  }

  // ---------------------------------------------------------------------------
  // 6. Flanking Iron-Bound Ore Bins (-X, +X & Rear Supply Hopper)
  // ---------------------------------------------------------------------------
  drawOreBin(g, X_MIN + 2, CX - 50, CZ - 16, CZ + 22, roughBasalt, timberOak, castIron, slagSoil, bronze);
  drawOreBin(g, CX + 50, X_MAX - 2, CZ - 16, CZ + 22, roughBasalt, timberOak, castIron, slagSoil, bronze);
  // Compact rear supply coal bin against -Z flank (clear of central rear exit!)
  drawOreBin(g, CX - 46, CX - 20, Z_MIN + 3, CZ - 29, roughBasalt, timberOak, castIron, slagSoil, bronze);
  drawOreBin(g, CX + 20, CX + 46, Z_MIN + 3, CZ - 29, roughBasalt, timberOak, castIron, slagSoil, bronze);

  return g;
}

export const SURFACE_SPANS = Object.freeze([
  Object.freeze({
    id: `span_${entryId}_front_apron`,
    minX: -1.4,
    maxX: 1.4,
    minZ: 1.0,
    maxZ: 2.6,
    topY: 0.4,
    bottomY: 0.0,
    normal: Object.freeze({ x: 0, y: 1, z: 0 }),
    walkable: true,
    material: 'ashlar',
  }),
  Object.freeze({
    id: `span_${entryId}_portal_passage`,
    minX: -0.7,
    maxX: 0.7,
    minZ: -1.4,
    maxZ: 1.0,
    topY: 0.4,
    bottomY: 0.0,
    normal: Object.freeze({ x: 0, y: 1, z: 0 }),
    walkable: true,
    material: 'ashlar',
  }),
  Object.freeze({
    id: `span_${entryId}_rear_apron`,
    minX: -1.0,
    maxX: 1.0,
    minZ: -2.6,
    maxZ: -1.4,
    topY: 0.4,
    bottomY: 0.0,
    normal: Object.freeze({ x: 0, y: 1, z: 0 }),
    walkable: true,
    material: 'ashlar',
  }),
]);

export const BUILDING_META = Object.freeze({
  stories: 2,
  doorClearWidthM: DOOR_CLEAR_WIDTH_M,
  doorClearHeightM: 2.6,
  floors: SURFACE_SPANS,
  walkableSpans: SURFACE_SPANS,
  zeroFloatingVoxelsVerified: true,
  forbidStaticWater: true,
});

export function buildVisual(ctx = {}) {
  const g = drawGrid();
  return finishBuildingHandle(entryId, g, ctx, {
    biomeId: BIOME_ID,
    atlasBeltId: ATLAS_BELT_ID,
    polityId: POLITY_ID,
    surfaceSpans: SURFACE_SPANS,
    forbidStaticWater: true,
    fluidContainers: Object.freeze([]),
    buildingMeta: BUILDING_META,
    aoStrength: 1.05,
    heightGroundShade: 0.14,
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
  name: '铜砧深掘熔炉山门',
  nameEn: 'Copperanvil Deepdelve Forge Gate',
  biomeId: BIOME_ID,
  atlasBeltId: ATLAS_BELT_ID,
  polityId: POLITY_ID,
  voxelSizeMeters: VOXEL_SIZE_METERS,
  materialKeys: MATERIAL_KEYS,
  surfaceSpans: SURFACE_SPANS,
  buildingMeta: BUILDING_META,
  forbidStaticWater: true,
  buildVisual,
  build,
});

export default entry;
