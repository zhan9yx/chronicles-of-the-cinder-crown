/**
 * @file src/content/packs/subterranean/deepwell_citadel_architecture/sub_karst_darkriver_ferry_tollhouse.js
 * Karst Darkriver Ferry Tollhouse (`deepwell_salt_karst_darkriver`, `commonwealth_copperanvil`).
 *
 * Sculpted at VS = 0.05m (exact 6.20m W x 5.40m H x 5.20m D):
 * - Pale salt-crusted karst limestone wharf quay plinth with gypsum-white
 *   crystalline waterline bands (zero static water), fender timbers & stone
 *   mooring bollards bound with iron rings
 * - Broad side stone wharf access stairs (-X) climbing cleanly onto the apron
 * - Battered pale karst-limestone tollhouse with honest 1.20m x 2.30m arched
 *   ferryman doorway (+Z), shuttered toll-clerk bay window with awning, side
 *   cargo hatch opening (+X) & rear cellar vent + slate dock plaque
 * - Steep overhanging dark-slate tiled gabled roof with exposed oak rafters,
 *   cargo-loft lucarne gable, karst stove chimney peaking at exact 5.40m
 * - Projecting heavy-timber braced cargo hoist jib boom extending over the
 *   eastern loading apron, pulley wheel & continuous iron chain grounded to
 *   a slung oak salt-barrel resting cleanly on a loading pallet
 * - Hanging teal fluorite-crystal wharf lanterns (emissive_rune), stacked
 *   salt-barrels & burlap salt sacks
 */

import { VoxelCraftGrid, lerpColorHex } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  VOXEL_SIZE_METERS,
  drawLine6,
  finishBuildingHandle,
  hash2,
} from './deepwell_helpers.js';

export const entryId = 'sub_karst_darkriver_ferry_tollhouse';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'deepwell_salt_karst_darkriver';
export const ATLAS_BELT_ID = 'deepwell_karst';
export const POLITY_ID = 'commonwealth_copperanvil';
export const DOOR_CLEAR_WIDTH_M = 1.2;

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'plaster',
  'timber',
  'tile',
  'iron',
  'brass',
  'fabric',
  'glass',
  'emissive_rune',
]);

// Exact LOD1-aligned grid bounds:
// X: [4..127] -> 124 vox = 6.20m, Y: [0..107] -> 108 vox = 5.40m, Z: [4..107] -> 104 vox = 5.20m
const DIM_X = 132;
const DIM_Y = 112;
const DIM_Z = 112;
const CX = 66;
const CZ = 56;
const X_MIN = 4;
const X_MAX = 127;
const Z_MIN = 4;
const Z_MAX = 107;
const Y_MAX = 107;

function drawSaltBarrel(g, bx, baseY, bz, staveFn, ironFn, saltHex, isOpenTop = false) {
  const height = 13;
  for (let dy = 0; dy <= height; dy += 1) {
    const f = dy / height;
    const bulge = Math.sin(f * Math.PI);
    const rad = 3.2 + bulge * 1.1;
    const ir = Math.ceil(rad);
    const isHoop = dy === 2 || dy === 6 || dy === 11;
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d > rad + 0.25) continue;
        if (isOpenTop && dy >= height - 1 && d < rad - 1.0) {
          // Pale mounded rock-salt heap inside open inspection barrel!
          g.set(bx + dx, baseY + dy, bz + dz, saltHex, 'plaster');
        } else if (isHoop && d >= rad - 0.9) {
          g.set(bx + dx, baseY + dy, bz + dz, ironFn(bx + dx, baseY + dy, bz + dz), 'iron');
        } else {
          g.set(bx + dx, baseY + dy, bz + dz, staveFn(bx + dx, baseY + dy, bz + dz), 'timber');
        }
      }
    }
  }
  if (isOpenTop) {
    g.ellipsoid(bx, baseY + height + 1, bz, 2.5, 1.4, 2.5, saltHex, 'plaster');
  }
}

function drawBurlapSack(g, sx, baseY, sz, clothFn, saltHex) {
  g.ellipsoid(sx, baseY + 3, sz, 3.8, 3.2, 3.2, clothFn, 'fabric');
  g.box(sx - 1, baseY + 6, sz - 1, sx + 1, baseY + 7, sz + 1, 0x6c5840, 'timber'); // tie cord
  g.set(sx, baseY + 8, sz, clothFn(sx, baseY + 8, sz), 'fabric');
  g.set(sx - 1, baseY + 8, sz, saltHex, 'plaster');
}

function drawMooringBollard(g, bx, baseY, bz, stoneFn, ironFn, brassFn) {
  g.box(bx - 3, baseY, bz - 3, bx + 3, baseY + 2, bz + 3, stoneFn, 'ashlar');
  g.box(bx - 2, baseY + 3, bz - 2, bx + 2, baseY + 9, bz + 2, stoneFn, 'stone');
  g.box(bx - 3, baseY + 8, bz - 3, bx + 3, baseY + 10, bz + 3, stoneFn, 'ashlar');
  // Iron collar & brass tie-ring
  g.box(bx - 3, baseY + 5, bz - 3, bx + 3, baseY + 6, bz + 3, ironFn, 'iron');
  g.box(bx - 1, baseY + 5, bz + 3, bx + 1, baseY + 7, bz + 4, brassFn, 'brass');
}

function drawFluoriteLantern(g, lx, topY, lz, ironFn, glassFn) {
  // Top forged bracket collar -> 2-vox thick suspension rod -> faceted teal fluorite crystal core
  g.box(lx - 2, topY - 1, lz - 2, lx + 2, topY, lz + 2, ironFn, 'iron');
  for (let dy = 1; dy <= 7; dy += 1) {
    const y = topY - dy;
    const t = dy / 7;
    if (dy <= 6) {
      for (let dz = -2; dz <= 2; dz += 1) {
        for (let dx = -2; dx <= 2; dx += 1) {
          const isCorner = Math.abs(dx) === 2 && Math.abs(dz) === 2;
          const isFrame = dy === 1 || dy === 6 || isCorner;
          if (Math.abs(dx) <= 1 && Math.abs(dz) <= 1 && dy >= 2 && dy <= 5) {
            g.set(lx + dx, y, lz + dz, lerpColorHex(0x28b8b4, 0x8ef2ea, 1 - Math.abs(t - 0.5)), 'emissive_rune');
          } else if (isFrame) {
            g.set(lx + dx, y, lz + dz, ironFn(lx + dx, y, lz + dz), 'iron');
          } else {
            g.set(lx + dx, y, lz + dz, glassFn(lx + dx, y, lz + dz), 'glass');
          }
        }
      }
    }
  }
  g.box(lx - 1, topY - 7, lz - 1, lx + 1, topY - 7, lz + 1, ironFn, 'iron');
}

function drawGrid() {
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  // Salt-karst limestone / gypsum frost / dark river timber / slate-teal roof / fluorite teal glow
  const karstXY = paint('ashlar', 0x9ea2a6, { plane: 'xy', courseH: 5, blockW: 10, mortar: true, variance: 0.12 });
  const karstZY = paint('ashlar', 0x92969c, { plane: 'zy', courseH: 5, blockW: 10, mortar: true, variance: 0.12 });
  const karstXZ = paint('ashlar', 0xb2b6ba, { plane: 'xz', blockW: 8, blockD: 8, mortar: true, variance: 0.11 });
  const dampQuayStone = paint('ashlar', 0x626b72, { plane: 'xy', courseH: 4, blockW: 7, mortar: false, variance: 0.13 });
  const saltCrust = paint('plaster', 0xdcdad2, { variance: 0.08 });
  const wharfTimber = paint('timber', 0x604935, { plane: 'xy', plankW: 4, variance: 0.12 });
  const deckPlank = paint('timber', 0x6c533c, { plane: 'xz', plankW: 4, variance: 0.11 });
  const slateRoof = paint('tile', 0x2f3b46, { plane: 'xy', courseH: 5, blockW: 6, variance: 0.11 });
  const iron = paint('metal', 0x333840, { variance: 0.09 });
  const brass = paint('metal', 0xb9944c, { variance: 0.09 });
  const burlap = paint('plaster', 0x988260, { variance: 0.12 });
  const awningCloth = (x, y, z) => (Math.floor((x - 16) / 4) & 1) === 0 ? 0x356470 : 0xc8c0ae;
  const fluoriteGlass = (x, y, z) => (((x + y + z) & 2) === 0) ? 0x6ed4ce : 0x3a9498;
  const saltWhiteHex = 0xe2e0d8;

  // ---------------------------------------------------------------------------
  // 1. Pale Salt-Crusted Karst Wharf Plinth & Mooring Apron (y=0..11)
  // ---------------------------------------------------------------------------
  for (let y = 0; y <= 11; y += 1) {
    for (let z = Z_MIN; z <= Z_MAX; z += 1) {
      for (let x = X_MIN; x <= X_MAX; x += 1) {
        if (y === 11) {
          // Timber bumper beam edging the riverfront (+Z) and eastern loading lip (+X)
          if (z >= Z_MAX - 2 || (x >= X_MAX - 2 && z >= CZ - 26)) {
            g.set(x, y, z, deckPlank(x, y, z), 'timber');
          } else {
            g.set(x, y, z, karstXZ(x, y, z), 'ashlar');
          }
        } else if (y <= 4) {
          // Crystalline pale salt-crust band creeping unevenly up lower waterline courses (dry!)
          const hSalt = hash2(Math.floor(x / 3), Math.floor(z / 3), 29);
          const isCrust = (x <= X_MIN + 2 || x >= X_MAX - 2 || z <= Z_MIN + 2 || z >= Z_MAX - 2) &&
                          (y <= 2 + Math.round(hSalt * 2.5));
          g.set(x, y, z, isCrust ? saltCrust(x, y, z) : dampQuayStone(x, y, z), isCrust ? 'plaster' : 'stone');
        } else {
          g.set(x, y, z, (z <= Z_MIN + 1 || z >= Z_MAX - 1) ? karstXY(x, y, z) : karstZY(x, y, z), 'ashlar');
        }
      }
    }
  }
  // Cut notched stone drainage scuppers (dry!) along front apron lip & oak fender pilings
  for (const fx of [X_MIN + 8, CX - 20, CX + 14, X_MAX - 10]) {
    g.box(fx - 2, 0, Z_MAX - 2, fx + 2, 12, Z_MAX, wharfTimber, 'timber');
    g.box(fx - 2, 5, Z_MAX, fx + 2, 6, Z_MAX, iron, 'iron');
  }
  // Stone mooring bollards along front darkriver edge (+Z)
  for (const bx of [X_MIN + 18, CX - 30, CX + 28, X_MAX - 18]) {
    drawMooringBollard(g, bx, 12, Z_MAX - 6, karstXY, iron, brass);
  }
  // Tall karst wharf-beacon post on front-right corner holding teal fluorite crystal lamp
  g.box(X_MAX - 10, 12, Z_MAX - 12, X_MAX - 6, 46, Z_MAX - 8, wharfTimber, 'timber');
  g.box(X_MAX - 11, 12, Z_MAX - 13, X_MAX - 5, 16, Z_MAX - 7, karstXY, 'ashlar');
  g.box(X_MAX - 14, 44, Z_MAX - 11, X_MAX - 6, 46, Z_MAX - 9, iron, 'iron');
  drawFluoriteLantern(g, X_MAX - 14, 43, Z_MAX - 10, iron, fluoriteGlass);

  // Broad side stone access stairs carved cleanly into -X wharf corner
  for (let s = 0; s < 5; s += 1) {
    const syTop = 2 + s * 2;
    g.box(X_MIN + 1 + s * 2, 0, CZ + 24, X_MIN + 16, syTop, Z_MAX - 10, karstXZ, 'ashlar');
  }

  // ---------------------------------------------------------------------------
  // 2. Karst Limestone Tollhouse Ground Hall (offset -X for generous +X loading wharf!)
  // ---------------------------------------------------------------------------
  const hx0 = X_MIN + 12; // 16
  const hx1 = CX + 20;    // 86 (width 70 vox = 3.50m)
  const hz0 = Z_MIN + 12; // 16
  const hz1 = CZ + 24;    // 80 (depth 64 vox = 3.20m)
  const hcx = Math.round((hx0 + hx1) * 0.5); // 51
  const hcz = Math.round((hz0 + hz1) * 0.5); // 48
  const wallBaseY = 12;
  const eaveY = 60;

  for (let y = wallBaseY; y <= eaveY; y += 1) {
    for (let z = hz0; z <= hz1; z += 1) {
      for (let x = hx0; x <= hx1; x += 1) {
        const isWall = x <= hx0 + 4 || x >= hx1 - 4 || z <= hz0 + 4 || z >= hz1 - 4;
        if (!isWall) continue;
        const isCorner = (x <= hx0 + 6 || x >= hx1 - 6) && (z <= hz0 + 6 || z >= hz1 - 6);
        const isQuoin = isCorner && (Math.floor(y / 6) % 2 === 0);
        const isSockle = y <= 19;
        const isSaltStreak = y <= 24 && ((x + z) % 13 === 0) && hash2(x, y, 61) > 0.45;
        if (isQuoin) {
          g.set(x, y, z, saltCrust(x, y, z), 'plaster');
        } else if (isSockle) {
          g.set(x, y, z, isSaltStreak ? saltCrust(x, y, z) : dampQuayStone(x, y, z), isSaltStreak ? 'plaster' : 'stone');
        } else {
          const onZ = z <= hz0 + 4 || z >= hz1 - 4;
          g.set(x, y, z, isSaltStreak ? saltCrust(x, y, z) : (onZ ? karstXY(x, y, z) : karstZY(x, y, z)), isSaltStreak ? 'plaster' : 'ashlar');
        }
      }
    }
  }
  // Hollow tollhouse interior floor & clerk timber desk counter tucked cleanly away from doorway
  g.box(hx0 + 5, 11, hz0 + 5, hx1 - 5, 11, hz1 - 5, deckPlank, 'timber');
  g.box(hx0 + 8, 12, hz0 + 10, hx0 + 30, 26, hz0 + 20, wharfTimber, 'timber');
  g.box(hx0 + 14, 27, hz0 + 14, hx0 + 18, 30, hz0 + 17, brass, 'brass');
  // Interior glowing teal desk lantern (grounded directly on desk)
  drawFluoriteLantern(g, hx0 + 25, 36, hz0 + 15, iron, fluoriteGlass);
  g.box(hx0 + 24, 27, hz0 + 14, hx0 + 26, 29, hz0 + 16, iron, 'iron');

  // Honest Arched Ferryman Doorway (+Z): clearWidth = 24 vox (1.20m), clearHeight = 46 vox (2.30m)
  const doorCX = hx0 + 23; // 39
  const doorHalfW = 12;
  const doorSpringY = 44;
  const doorPeakY = 57;
  for (let y = 12; y <= doorPeakY; y += 1) {
    let hw = doorHalfW;
    if (y > doorSpringY) {
      const f = (y - doorSpringY) / Math.max(1, doorPeakY - doorSpringY);
      hw = Math.max(0, Math.round(doorHalfW * Math.sqrt(Math.max(0, 1 - f * f))));
    }
    g.clearBox(doorCX - hw, y, hz1 - 7, doorCX + hw - 1, y, hz1 + 4);
    // Heavy carved karst voussoir arch & dark iron jamb straps
    g.box(doorCX - hw - 3, y, hz1 - 3, doorCX - hw - 1, y, hz1 + 2, saltCrust, 'plaster');
    g.box(doorCX + hw, y, hz1 - 3, doorCX + hw + 2, y, hz1 + 2, saltCrust, 'plaster');
  }
  // Tiny calcite dripstone stalactite relief teeth hanging lightly on outer arch brow (connected!)
  for (const ox of [-7, -3, 2, 6]) {
    g.box(doorCX + ox, doorPeakY - 2, hz1 + 1, doorCX + ox + 1, doorPeakY + 1, hz1 + 2, saltCrust, 'plaster');
  }
  // Twin hanging teal fluorite-crystal wharf lanterns flanking the ferryman doorway
  for (const sx of [-1, 1]) {
    const lx = doorCX + sx * 19;
    g.box(lx - 1, 44, hz1 - 1, lx + 1, 46, hz1 + 6, iron, 'iron');
    drawFluoriteLantern(g, lx, 43, hz1 + 6, iron, fluoriteGlass);
  }

  // Front shuttered toll-clerk bay window (+Z, right side of hall facade)
  const winCX = hx0 + 53;
  g.clearBox(winCX - 7, 28, hz1 - 6, winCX + 7, 45, hz1 + 2);
  g.box(winCX - 9, 25, hz1 - 1, winCX + 9, 27, hz1 + 5, wharfTimber, 'timber'); // counter ledge
  g.box(winCX - 8, 28, hz1 - 3, winCX + 8, 45, hz1 - 3, fluoriteGlass, 'glass');
  g.box(winCX, 28, hz1 - 2, winCX, 45, hz1 - 2, wharfTimber, 'timber');
  g.box(winCX - 8, 36, hz1 - 2, winCX + 8, 36, hz1 - 2, wharfTimber, 'timber');
  g.box(winCX - 3, 28, hz1 + 2, winCX + 3, 30, hz1 + 4, brass, 'brass'); // toll coinbox
  // Striped weathered fabric awning over toll window
  for (let dz = 0; dz <= 8; dz += 1) {
    const ay = 49 - Math.floor(dz * 0.45);
    g.box(winCX - 9, ay, hz1 + dz, winCX + 9, ay + 1, hz1 + dz, awningCloth, 'fabric');
  }
  // Side awning anchor struts connecting awning cleanly back into wall
  for (const sx of [-9, 9]) {
    drawLine6(g, winCX + sx, 40, hz1, winCX + sx, 45, hz1 + 8, wharfTimber, 'timber', 0.8);
  }

  // Wide arched side cargo hatch (+X) opening directly under the projecting hoist boom
  for (let y = 12; y <= 46; y += 1) {
    const hw = y <= 36 ? 11 : Math.max(0, Math.round(11 * Math.sqrt(Math.max(0, 1 - ((y - 36) / 10) ** 2))));
    g.clearBox(hx1 - 6, y, hcz - hw, hx1 + 2, y, hcz + hw);
    g.box(hx1 - 3, y, hcz - hw - 2, hx1 + 1, y, hcz - hw - 1, wharfTimber, 'timber');
    g.box(hx1 - 3, y, hcz + hw + 1, hx1 + 1, y, hcz + hw + 2, wharfTimber, 'timber');
  }

  // Rear elevation (-Z): recessed cellar vent grille, brass tollhouse marker plaque, iron drainpipe, timber stringcourse
  g.clearBox(hcx - 12, 28, hz0 - 1, hcx - 2, 40, hz0 + 6);
  for (let vx = hcx - 11; vx <= hcx - 3; vx += 3) {
    g.box(vx, 28, hz0, vx, 40, hz0 + 1, iron, 'iron');
  }
  g.box(hcx + 6, 30, hz0 - 2, hcx + 22, 46, hz0, iron, 'iron');
  g.box(hcx + 8, 32, hz0 - 2, hcx + 20, 44, hz0 - 1, brass, 'brass');
  g.box(hx0 + 4, 12, hz0 - 3, hx0 + 6, 59, hz0 - 1, iron, 'iron'); // iron downspout
  g.box(hx0 + 1, 56, hz0 - 2, hx1 - 1, 58, hz0, wharfTimber, 'timber'); // rear stringcourse cornice
  // Small glowing teal wharf lantern bracketed over rear service corner
  g.box(hcx - 1, 50, hz0 - 5, hcx + 1, 52, hz0, iron, 'iron');
  drawFluoriteLantern(g, hcx, 49, hz0 - 5, iron, fluoriteGlass);
  // Bracketed weathered-timber ferry toll sign projecting above front window (+Z)
  g.box(winCX - 11, 52, hz1, winCX - 9, 54, hz1 + 8, iron, 'iron');
  g.box(winCX - 10, 48, hz1 + 2, winCX - 10, 52, hz1 + 7, wharfTimber, 'timber');
  g.box(winCX - 10, 49, hz1 + 3, winCX - 10, 51, hz1 + 6, brass, 'brass');

  // ---------------------------------------------------------------------------
  // 3. Steep Dark-Slate Gabled Roof, Cargo-Loft Lucarne & Karst Chimney (5.40m!)
  // ---------------------------------------------------------------------------
  const roofPeakY = 98;
  const roofHalfZ = (hz1 - hz0) * 0.5 + 8; // generous 8-vox overhanging eaves
  for (let y = eaveY; y <= roofPeakY; y += 1) {
    const f = (y - eaveY) / (roofPeakY - eaveY);
    const curHalfZ = Math.round(roofHalfZ * (1 - f));
    for (let x = hx0 - 6; x <= hx1 + 6; x += 1) {
      // Hollow triangular gable end walls at hx0..hx0+4 and hx1-4..hx1
      if (x >= hx0 && x <= hx1 && (x <= hx0 + 3 || x >= hx1 - 3) && curHalfZ >= 6) {
        const gInner = Math.max(0, curHalfZ - 4);
        g.box(x, y, hcz - gInner, x, y, hcz + gInner, karstZY, 'ashlar');
      }
      // Left & right steep roof slopes (4 vox thick so watertight!)
      for (const sz of [-1, 1]) {
        const zOuter = hcz + sz * curHalfZ;
        const zInner = hcz + sz * Math.max(0, curHalfZ - 4);
        g.box(x, y, Math.min(zOuter, zInner), x, y, Math.max(zOuter, zInner), slateRoof, 'tile');
      }
      // Ridge cap beam in weathered brass & dark timber
      if (y === roofPeakY) {
        g.box(x, y, hcz - 2, x, y + 2, hcz + 2, iron, 'iron');
        if ((x % 14) === 0) g.box(x - 1, y + 2, hcz - 1, x + 1, y + 4, hcz + 1, brass, 'brass');
      }
    }
  }
  // Exposed oak rafter tails peeking cleanly beneath front and rear overhanging eaves
  for (let rx = hx0 - 4; rx <= hx1 + 4; rx += 8) {
    g.box(rx, eaveY - 2, hz1 + 2, rx + 2, eaveY, hz1 + 7, wharfTimber, 'timber');
    g.box(rx, eaveY - 2, hz0 - 7, rx + 2, eaveY, hz0 - 2, wharfTimber, 'timber');
  }
  // Timber fascia gable trim beams along +X / -X verges
  for (const fx of [hx0 - 5, hx1 + 4]) {
    drawLine6(g, fx, eaveY - 1, hcz - roofHalfZ, fx, roofPeakY + 1, hcz, wharfTimber, 'timber', 1.35);
    drawLine6(g, fx, eaveY - 1, hcz + roofHalfZ, fx, roofPeakY + 1, hcz, wharfTimber, 'timber', 1.35);
  }

  // East (+X) upper cargo-loft shutter door framed beneath hoist beam
  g.clearBox(hx1 - 5, 62, hcz - 9, hx1 + 2, 82, hcz + 9);
  g.box(hx1 - 1, 61, hcz - 14, hx1 + 1, 82, hcz - 10, wharfTimber, 'timber'); // open shutter L
  g.box(hx1 - 1, 61, hcz + 10, hx1 + 1, 82, hcz + 14, wharfTimber, 'timber'); // open shutter R
  g.box(hx1 - 2, 60, hcz - 11, hx1 + 3, 62, hcz + 11, wharfTimber, 'timber'); // loft sill

  // Tall pale karst-limestone & iron stove chimney rising to exact Y_MAX=107 (5.40m!)
  const chimX = hx0 + 18;
  const chimZ = hz0 + 8;
  g.box(chimX - 5, 58, chimZ - 5, chimX + 5, Y_MAX - 3, chimZ + 5, karstXY, 'ashlar');
  g.box(chimX - 6, Y_MAX - 4, chimZ - 6, chimX + 6, Y_MAX - 1, chimZ + 6, iron, 'iron');
  g.box(chimX - 4, Y_MAX - 1, chimZ - 4, chimX + 4, Y_MAX, chimZ + 4, brass, 'brass');
  g.clearBox(chimX - 2, Y_MAX - 1, chimZ - 2, chimX + 2, Y_MAX, chimZ + 2);

  // ---------------------------------------------------------------------------
  // 4. Projecting Heavy-Timber Cargo Hoist Boom, Pulley & Grounded Salt-Barrel
  // ---------------------------------------------------------------------------
  const boomY = 82;
  const boomEndX = X_MAX - 14; // 113 (extends 27 vox = 1.35m over cargo wharf apron!)
  // Thick main jib timber beam extending cleanly out of the loft gable
  g.box(hx1 - 6, boomY, hcz - 2, boomEndX, boomY + 4, hcz + 2, wharfTimber, 'timber');
  // Forged iron gusset straps & brass end-cap
  g.box(hx1 + 4, boomY - 1, hcz - 3, hx1 + 6, boomY + 5, hcz + 3, iron, 'iron');
  g.box(boomEndX - 2, boomY - 1, hcz - 3, boomEndX + 1, boomY + 5, hcz + 3, iron, 'iron');
  // Angled heavy-timber diagonal knee-brace anchored solidly into masonry wall
  drawLine6(g, hx1, 56, hcz, boomEndX - 8, boomY + 1, hcz, wharfTimber, 'timber', 1.75);
  // Secondary overhead tie brace up to ridge beam
  drawLine6(g, hx1, 93, hcz, boomEndX - 6, boomY + 3, hcz, iron, 'iron', 0.95);

  // Pulley block wheel hanging beneath boom tip
  const cableX = boomEndX - 5;
  g.box(cableX - 3, boomY - 6, hcz - 2, cableX + 3, boomY, hcz + 2, iron, 'iron');
  g.box(cableX - 1, boomY - 4, hcz - 3, cableX + 1, boomY - 2, hcz + 3, brass, 'brass');

  // Continuous 6-connected iron hoist cable descending directly to salt-barrel on loading pallet!
  // (100% physically grounded chain -> zero floating voxels at LOD0 & LOD1!)
  drawLine6(g, cableX, boomY - 5, hcz, cableX, 27, hcz, iron, 'iron', 0.95);
  // Low timber loading pallet resting flush on wharf deck
  g.box(cableX - 7, 12, hcz - 7, cableX + 7, 13, hcz + 7, deckPlank, 'timber');
  // Hoisted oak salt-barrel cradled solidly inside iron lifting sling on the pallet
  drawSaltBarrel(g, cableX, 14, hcz, wharfTimber, iron, saltWhiteHex, false);
  g.box(cableX - 4, 21, hcz - 4, cableX + 4, 22, hcz + 4, iron, 'iron');
  drawLine6(g, cableX - 4, 22, hcz, cableX, 29, hcz, iron, 'iron', 0.8);
  drawLine6(g, cableX + 4, 22, hcz, cableX, 29, hcz, iron, 'iron', 0.8);

  // Hanging teal fluorite wharf lantern suspended cleanly beneath outer hoist jib tip!
  g.box(boomEndX - 1, boomY - 2, hcz - 1, boomEndX + 1, boomY + 1, hcz + 1, iron, 'iron');
  drawFluoriteLantern(g, boomEndX, boomY - 2, hcz, iron, fluoriteGlass);

  // ---------------------------------------------------------------------------
  // 5. Stacked Salt-Barrels & Burlap Salt Cargo Sacks on Wharf Apron
  // ---------------------------------------------------------------------------
  drawSaltBarrel(g, hx1 + 14, 12, hz1 - 12, wharfTimber, iron, saltWhiteHex, true);
  drawSaltBarrel(g, hx1 + 25, 12, hz1 - 10, wharfTimber, iron, saltWhiteHex, false);
  drawSaltBarrel(g, hx1 + 20, 12, hz0 + 8, wharfTimber, iron, saltWhiteHex, false);
  drawBurlapSack(g, hx1 + 13, 12, hz0 + 18, burlap, saltWhiteHex);
  drawBurlapSack(g, hx1 + 21, 12, hz0 + 21, burlap, saltWhiteHex);
  drawBurlapSack(g, hx0 - 4, 12, hz0 + 12, burlap, saltWhiteHex);

  // Stacked timber crate & spare salt barrel on rear wharf corner
  g.box(hx0 - 8, 12, hz0 - 2, hx0, 22, hz0 + 6, wharfTimber, 'timber');
  g.box(hx0 - 8, 12, hz0 - 2, hx0 - 7, 22, hz0 + 6, iron, 'iron');

  return g;
}

export const SURFACE_SPANS = Object.freeze([
  Object.freeze({
    id: `span_${entryId}_wharf_front_apron`,
    minX: -2.4,
    maxX: 2.4,
    minZ: 1.2,
    maxZ: 2.5,
    topY: 0.6,
    bottomY: 0.0,
    normal: Object.freeze({ x: 0, y: 1, z: 0 }),
    walkable: true,
    material: 'ashlar',
  }),
  Object.freeze({
    id: `span_${entryId}_east_cargo_apron`,
    minX: 1.0,
    maxX: 2.9,
    minZ: -1.8,
    maxZ: 1.2,
    topY: 0.6,
    bottomY: 0.0,
    normal: Object.freeze({ x: 0, y: 1, z: 0 }),
    walkable: true,
    material: 'ashlar',
  }),
  Object.freeze({
    id: `span_${entryId}_portal_threshold`,
    minX: -1.95,
    maxX: -0.75,
    minZ: 0.35,
    maxZ: 1.35,
    topY: 0.6,
    bottomY: 0.0,
    normal: Object.freeze({ x: 0, y: 1, z: 0 }),
    walkable: true,
    material: 'timber',
  }),
  Object.freeze({
    id: `span_${entryId}_tollhouse_floor`,
    minX: -2.1,
    maxX: 0.75,
    minZ: -1.5,
    maxZ: 0.45,
    topY: 0.6,
    bottomY: 0.0,
    normal: Object.freeze({ x: 0, y: 1, z: 0 }),
    walkable: true,
    material: 'timber',
  }),
]);

export const BUILDING_META = Object.freeze({
  stories: 2,
  doorClearWidthM: DOOR_CLEAR_WIDTH_M,
  doorClearHeightM: 2.3,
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
    aoStrength: 1.0,
    heightGroundShade: 0.13,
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
  name: '盐岩暗河渡口税关',
  nameEn: 'Karst Darkriver Ferry Tollhouse',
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
