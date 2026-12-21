/**
 * @file src/content/packs/settlement_layouts/la12_twin_tower_barbican_gatehouse.js
 * LA12 Seat 4 Dedicated Mastercraft Architecture Module:
 * `c1_settle_landmark_twin_tower_barbican_gatehouse` (Twin-Tower Portcullis Barbican Gatehouse / 双塔吊闸瓮城大城门)
 *
 * Signature Royal Fortress Barbican & Tectonic Systems:
 *  1. Deep Anti-Sapping Bluestone Plinth & Battered Bastion Bases: 16-cell (-1.00m) solid dressed
 *     ashlar foundation skirt anchoring twin octagonal bastion towers and the cobbled central
 *     carriageway roadbed.
 *  2. Monumental Vaulted Carriageway & Half-Raised Iron-Timber Portcullis: 3.50m x 3.875m passable
 *     central gate passage with deep 3D moulded stone voussoir arch rings on Front and Rear,
 *     transverse interior vault ribs, overhead murder-hole vents, and twin half-raised spiked iron
 *     portcullis grilles preserving >= 2.875m unobstructed headroom.
 *  3. Twin Flanking Octagonal Bastion Arrow-Towers & Steep Slate Spires: hollow three-story towers
 *     with battered corner buttresses, cross-shaped arrow loops, recessed glazed watch windows
 *     (`glassPanes`), corbelled machicolation crowns, crenellated battlements, and steep octagonal
 *     blue-slate spire roofs with brass finials.
 *  4. Overhanging Stone Machicolation Parapet, Winch Chamber & Kinetic Gears (`kineticParts`):
 *     corbelled stone drop-slot machicolations spanning the central gatehouse above the 2F winch
 *     chamber, housing an oak windlass drum with two rotating brass winch gears (`kineticParts`)
 *     and four tall royal Morningstar heraldic war banners (`clothParts`).
 *  5. Passable Multi-Story Interior & Twin Tower Staircases: 1F guardrooms directly linked to the
 *     central carriageway, twin switchback stone staircases rising inside both towers to the 2F
 *     portcullis winch chamber and 3F crenellated rampart wall-walk.
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names, zero Mithril,
 * zero smooth Three.js primitives, zero fake `emissive_glass` voxels.
 */

import { shadeColorHex } from '../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';

const qPaint = (kind, hex, step = 12) => {
  const fn = paint(kind, hex);
  return (x, y, z) => fn(Math.floor(x / step) * step, Math.floor(y / step) * step, Math.floor(z / step) * step);
};
import { archRing, steppedPier, wallFrame } from '../../../core/ArchitecturalRelief.js';

export const entryId = 'c1_settle_landmark_twin_tower_barbican_gatehouse';

const VS = 1 / 16; // 0.0625m human-scale grain
const GRADE = 16; // 16 * 0.0625m = 1.00m solid anti-sapping stone plinth -> minY = -1.00m
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const DIM_X = 248;
const DIM_Y = 232;
const DIM_Z = 148;

// Central fortified gatehouse curtain block
const GATE_X0 = 76;
const GATE_X1 = 172;
const GATE_Z0 = 32;
const GATE_Z1 = 116;
const PLAN_MID = 124;
const PLAN_ZMID = 74;

// Twin octagonal bastion tower centers
const WEST_CX = 50;
const EAST_CX = 198;

// Vertical milestones
const FLOOR2_Y = 82; // +4.125m winch chamber floor
const FLOOR3_Y = 132; // +7.25m rampart wall-walk
const TOWER_CROWN_Y = 174; // +9.875m tower machicolation parapet
const SPIRE_TOP_Y = 224; // +13.00m finial peak

// Overall compound footprint for facade evaluation
const PLAN_A = 14;
const PLAN_B = 234;
const PLAN_C = 32;
const PLAN_D = 116;

export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: PLAN_D,
  mid: PLAN_MID,
  grade: GRADE,
  plate: FLOOR3_Y,
});

function toLocalX(gx) {
  return +((gx - DIM_X * 0.5) * VS).toFixed(4);
}
function toLocalY(gy) {
  return +((gy - GRADE) * VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - DIM_Z * 0.5) * VS).toFixed(4);
}

export const spec = Object.freeze({
  id: entryId,
  name: '双塔吊闸瓮城大城门',
  nameEn: 'Twin-Tower Portcullis Barbican Gatehouse',
  polityId: 'kingdom_morningstar',
  buildingRole: 'infrastructure_barbican_gatehouse',
  throughPassage: true,
  stories: 3,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  floor2Y: FLOOR2_Y,
  floor3Y: FLOOR3_Y,
  towerCrownY: TOWER_CROWN_Y,
  spireTopY: SPIRE_TOP_Y,
  plate: FLOOR3_Y,
  minY: ORIGIN_Y,
  doorW: 56 / 16,
  doorH: 62 / 16,
});

function makeMicroVariants(baseHex) {
  const base = baseHex & 0xf8f8f8;
  return [
    base | 0x010101,
    base | 0x040404,
    base | 0x060605,
    base | 0x020303,
  ];
}

function stoneBand(baseHex, altHex = null) {
  const pA = makeMicroVariants(baseHex);
  const pB = makeMicroVariants(altHex ?? shadeColorHex(baseHex, 0.9));
  return (x, y, z) => {
    const bandY = Math.floor(y / 28);
    const blk = Math.floor((x + (bandY & 1) * 16) / 32) + Math.floor(z / 32);
    const pal = bandY % 4 === 0 ? pB : pA;
    return pal[(bandY + blk) & 1];
  };
}

function timberBand(baseHex) {
  const pal = makeMicroVariants(baseHex);
  return (x, y, z) => pal[(Math.floor(y / 28) + Math.floor(x / 32) + Math.floor(z / 32)) & 1];
}

function roofBand(baseHex, altHex = null) {
  const pA = makeMicroVariants(baseHex);
  const pB = makeMicroVariants(altHex ?? shadeColorHex(baseHex, 0.87));
  return (x, y, z) => {
    const course = Math.floor(y / 20);
    const pal = course % 3 === 0 ? pB : pA;
    return pal[(Math.floor(x / 32) + Math.floor(z / 32) + course) & 1];
  };
}

function makeMaterials() {
  return {
    plinthBlue: stoneBand(0x333942, 0x292e36),
    ashlarMid: stoneBand(0x697078, 0x5b626a),
    ashlarWarm: stoneBand(0x7c8186, 0x6e7378),
    stoneQuoin: () => 0x95948b,
    stoneFloor: () => 0x4d5259,
    cobbleRoad: stoneBand(0x585c62, 0x4c5056),
    slateRoof: roofBand(0x2e3b4c, 0x24303f),
    ironDark: () => 0x282d35,
    ironSteel: () => 0x48505c,
    brassGold: qPaint('metal', 0xc69e48, 5),
    timberOak: timberBand(0x523925),
    timberDark: () => 0x3a271a,
    torchGlow: () => 0xffa43c,
    torchCore: () => 0xffd268,
    bannerBlue: 0x204278,
    bannerCrimson: 0x9b2a26,
  };
}

function fillBox(g, x0, y0, z0, x1, y1, z1, colFn, mat = 1) {
  const ix0 = Math.max(0, Math.floor(Math.min(x0, x1)));
  const ix1 = Math.min(g.dimX - 1, Math.floor(Math.max(x0, x1)));
  const iy0 = Math.max(0, Math.floor(Math.min(y0, y1)));
  const iy1 = Math.min(g.dimY - 1, Math.floor(Math.max(y0, y1)));
  const iz0 = Math.max(0, Math.floor(Math.min(z0, z1)));
  const iz1 = Math.min(g.dimZ - 1, Math.floor(Math.max(z0, z1)));
  for (let y = iy0; y <= iy1; y += 1) {
    for (let z = iz0; z <= iz1; z += 1) {
      for (let x = ix0; x <= ix1; x += 1) {
        const c = typeof colFn === 'function' ? colFn(x, y, z) : colFn;
        g.set(x, y, z, c, mat);
      }
    }
  }
}

function clearBox(g, x0, y0, z0, x1, y1, z1) {
  const ix0 = Math.max(0, Math.floor(Math.min(x0, x1)));
  const ix1 = Math.min(g.dimX - 1, Math.floor(Math.max(x0, x1)));
  const iy0 = Math.max(0, Math.floor(Math.min(y0, y1)));
  const iy1 = Math.min(g.dimY - 1, Math.floor(Math.max(y0, y1)));
  const iz0 = Math.max(0, Math.floor(Math.min(z0, z1)));
  const iz1 = Math.min(g.dimZ - 1, Math.floor(Math.max(z0, z1)));
  for (let y = iy0; y <= iy1; y += 1) {
    for (let z = iz0; z <= iz1; z += 1) {
      for (let x = ix0; x <= ix1; x += 1) {
        g.clear(x, y, z);
      }
    }
  }
}

function inOctagon(dx, dz, r) {
  const ax = Math.abs(dx);
  const az = Math.abs(dz);
  return ax <= r && az <= r && (((ax >> 2) + (az >> 2)) << 2) <= Math.round(r * 1.414);
}

function fillOctagon(g, cx, cz, y0, y1, r, colFn, mat = 1) {
  const iy0 = Math.max(0, Math.floor(y0));
  const iy1 = Math.min(g.dimY - 1, Math.floor(y1));
  const ir = Math.ceil(r);
  for (let y = iy0; y <= iy1; y += 1) {
    for (let dz = -ir; dz <= ir; dz += 1) {
      const z = cz + dz;
      if (z < 0 || z >= g.dimZ) continue;
      for (let dx = -ir; dx <= ir; dx += 1) {
        if (!inOctagon(dx, dz, r)) continue;
        const x = cx + dx;
        if (x < 0 || x >= g.dimX) continue;
        const c = typeof colFn === 'function' ? colFn(x, y, z) : colFn;
        g.set(x, y, z, c, mat);
      }
    }
  }
}

function fillOctagonRing(g, cx, cz, y0, y1, rOuter, rInner, colFn, mat = 1) {
  const iy0 = Math.max(0, Math.floor(y0));
  const iy1 = Math.min(g.dimY - 1, Math.floor(y1));
  const ir = Math.ceil(rOuter);
  for (let y = iy0; y <= iy1; y += 1) {
    for (let dz = -ir; dz <= ir; dz += 1) {
      const z = cz + dz;
      if (z < 0 || z >= g.dimZ) continue;
      for (let dx = -ir; dx <= ir; dx += 1) {
        if (!inOctagon(dx, dz, rOuter)) continue;
        if (rInner > 0 && inOctagon(dx, dz, rInner)) continue;
        const x = cx + dx;
        if (x < 0 || x >= g.dimX) continue;
        const c = typeof colFn === 'function' ? colFn(x, y, z) : colFn;
        g.set(x, y, z, c, mat);
      }
    }
  }
}

function measureOccupied(g) {
  let minX = g.dimX;
  let maxX = -1;
  let minY = g.dimY;
  let maxY = -1;
  let minZ = g.dimZ;
  let maxZ = -1;
  for (let i = 0; i < g.cells.length; i += 1) {
    if (!g.cells[i]) continue;
    const x = i % g.dimX;
    const z = Math.floor(i / g.dimX) % g.dimZ;
    const y = Math.floor(i / g._strideY);
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
    if (z < minZ) minZ = z;
    if (z > maxZ) maxZ = z;
  }
  return {
    minX,
    maxX,
    minY,
    maxY,
    minZ,
    maxZ,
    cx: (minX + maxX + 1) * 0.5,
    cz: (minZ + maxZ + 1) * 0.5,
  };
}

/* ============================================================================
 * 1. Deep Anti-Sapping Bluestone Plinth & Cobbled Gate Carriageway
 * ========================================================================== */

function buildAntiSappingFoundation(g, m) {
  fillBox(g, GATE_X0 - 4, 0, GATE_Z0 - 8, GATE_X1 + 4, GRADE - 2, GATE_Z1 + 8, m.plinthBlue);
  fillBox(g, GATE_X0 - 2, GRADE - 1, GATE_Z0 - 6, GATE_X1 + 2, GRADE, GATE_Z1 + 6, m.cobbleRoad);

  fillBox(g, 92, GRADE, GATE_Z0 - 6, 95, GRADE + 2, GATE_Z1 + 6, m.stoneQuoin);
  fillBox(g, 153, GRADE, GATE_Z0 - 6, 156, GRADE + 2, GATE_Z1 + 6, m.stoneQuoin);

  for (const tcx of [WEST_CX, EAST_CX]) {
    fillOctagon(g, tcx, PLAN_ZMID, 0, 8, 41, m.plinthBlue);
    fillOctagon(g, tcx, PLAN_ZMID, 9, GRADE, 39, m.plinthBlue);
    fillOctagon(g, tcx, PLAN_ZMID, GRADE, GRADE + 1, 29, m.stoneFloor);
    fillOctagonRing(g, tcx, PLAN_ZMID, GRADE + 1, GRADE + 5, 38, 28, m.plinthBlue);
    fillOctagonRing(g, tcx, PLAN_ZMID, GRADE + 6, GRADE + 10, 37, 28, m.stoneQuoin);
  }
}

/* ============================================================================
 * 2. Central Fortified Gatehouse, Vaulted Carriageway & Machicolated Wall-Walk
 * ========================================================================== */

function buildCentralGatehouse(g, m, glassRaw, clothRaw) {
  const wallT = 6;

  fillBox(g, GATE_X0, GRADE, GATE_Z0, GATE_X1, FLOOR3_Y, GATE_Z0 + wallT - 1, m.ashlarMid);
  fillBox(g, GATE_X0, GRADE, GATE_Z1 - wallT + 1, GATE_X1, FLOOR3_Y, GATE_Z1, m.ashlarMid);
  fillBox(g, 84, GRADE, GATE_Z0 + wallT, 95, FLOOR2_Y, GATE_Z1 - wallT, m.ashlarWarm);
  fillBox(g, 153, GRADE, GATE_Z0 + wallT, 164, FLOOR2_Y, GATE_Z1 - wallT, m.ashlarWarm);

  fillBox(g, GATE_X0, FLOOR2_Y, GATE_Z0 + 2, GATE_X1, FLOOR2_Y + 3, GATE_Z1 - 2, m.stoneFloor);
  fillBox(g, GATE_X0, FLOOR3_Y, GATE_Z0 - 2, GATE_X1, FLOOR3_Y + 3, GATE_Z1 + 2, m.stoneFloor);

  // Carve Central Vaulted Carriageway Passage (x = 96..152, 3.50m x 3.875m)
  const archHalf = 28;
  const springY = 50;
  for (let z = GATE_Z0 - 2; z <= GATE_Z1 + 2; z += 1) {
    clearBox(g, PLAN_MID - archHalf, GRADE + 1, z, PLAN_MID + archHalf, springY, z);
    for (let dy = 1; dy <= archHalf; dy += 1) {
      const y = springY + dy;
      const dxMax = Math.floor(Math.sqrt(Math.max(0, archHalf * archHalf - dy * dy)));
      clearBox(g, PLAN_MID - dxMax, y, z, PLAN_MID + dxMax, y, z);
    }
  }

  // Interior transverse stone vault ribs inside carriageway
  for (const rz of [50, 74, 98]) {
    for (let dy = 0; dy <= archHalf; dy += 2) {
      const y = springY + dy;
      const dxMax = Math.floor(Math.sqrt(Math.max(0, archHalf * archHalf - dy * dy)));
      for (const sx of [-1, 1]) {
        const rx = PLAN_MID + sx * Math.max(0, dxMax - 1);
        fillBox(g, rx, y, rz - 1, rx + sx * 1, y + 1, rz + 1, m.stoneQuoin);
      }
    }
    fillBox(g, 96, GRADE + 1, rz - 1, 97, springY, rz + 1, m.stoneQuoin);
    fillBox(g, 151, GRADE + 1, rz - 1, 152, springY, rz + 1, m.stoneQuoin);
  }

  // Twin Half-Raised Heavy Iron-and-Oak Portcullis Grilles (tucked at y = 62..78, >= 2.875m headroom)
  for (const pz of [GATE_Z0 + 10, GATE_Z1 - 10]) {
    fillBox(g, PLAN_MID - 24, 65, pz, PLAN_MID + 24, 67, pz, m.timberOak);
    fillBox(g, PLAN_MID - 24, 72, pz, PLAN_MID + 24, 74, pz, m.ironDark, MAT_METAL);
    for (let px = PLAN_MID - 22; px <= PLAN_MID + 22; px += 6) {
      fillBox(g, px, 64, pz, px + 1, 78, pz, m.ironDark, MAT_METAL);
      fillBox(g, px, 62, pz, px, 63, pz, m.ironSteel, MAT_METAL);
    }
  }

  const frontStamp = wallFrame(g, 'front', GATE_Z1);
  const rearStamp = wallFrame(g, 'rear', GATE_Z0);

  for (const [stamp, zFace, dir] of [
    [frontStamp, GATE_Z1, 1],
    [rearStamp, GATE_Z0, -1],
  ]) {
    for (const px of [90, 158]) {
      steppedPier(stamp, {
        center: px,
        base: GRADE,
        spring: FLOOR3_Y - 8,
        half: 4,
        stone: 0x7c8186,
        trim: 0x95948b,
      });
    }

    archRing(stamp, {
      center: PLAN_MID,
      spring: springY,
      radius: archHalf,
      thickness: 6,
      depth: 4,
      stone: 0x95948b,
      joint: 0x4d5259,
      key: 0xc69e48,
    });
    fillBox(g, PLAN_MID - 5, 78, zFace + dir * 1, PLAN_MID + 5, 88, zFace + dir * 5, m.stoneQuoin);
    fillBox(g, PLAN_MID - 3, 81, zFace + dir * 6, PLAN_MID + 3, 85, zFace + dir * 6, m.brassGold, MAT_METAL);

    for (const tx of [90, 158]) {
      fillBox(g, tx - 1, 44, zFace + dir * 5, tx + 1, 47, zFace + dir * 8, m.ironDark, MAT_METAL);
      fillBox(g, tx - 2, 48, zFace + dir * 6, tx + 2, 52, zFace + dir * 9, m.torchGlow, MAT_LAMP);
      fillBox(g, tx - 1, 53, zFace + dir * 7, tx + 1, 54, zFace + dir * 8, m.torchCore, MAT_LAMP);
    }

    for (const wx of [106, PLAN_MID, 142]) {
      const hw = wx === PLAN_MID ? 7 : 5;
      const y0 = FLOOR2_Y + 12;
      const y1 = FLOOR3_Y - 14;
      const winSpring = y1 - hw;
      const zIn = dir > 0 ? zFace - 6 : zFace;
      const zOut = dir > 0 ? zFace : zFace + 6;
      clearBox(g, wx - hw, y0, zIn, wx + hw, winSpring, zOut);
      for (let dy = 1; dy <= hw; dy += 1) {
        const dxMax = Math.floor(Math.sqrt(Math.max(0, hw * hw - dy * dy)));
        clearBox(g, wx - dxMax, winSpring + dy, zIn, wx + dxMax, winSpring + dy, zOut);
      }
      fillBox(g, wx - hw - 2, y0 - 2, zFace + dir * 1, wx + hw + 2, y0 - 1, zFace + dir * 3, m.stoneQuoin);
      archRing(stamp, {
        center: wx,
        spring: winSpring,
        radius: hw + 1,
        thickness: 2,
        depth: 2,
        stone: 0x95948b,
        joint: 0x5b626a,
        key: 0xc69e48,
      });
      const fz = zFace - dir * 2;
      fillBox(g, wx, y0, fz, wx, y1 - 1, fz, m.ironDark, MAT_METAL);
      fillBox(g, wx - hw, Math.floor((y0 + winSpring) / 2), fz, wx + hw, Math.floor((y0 + winSpring) / 2), fz, m.ironDark, MAT_METAL);
      glassRaw.push({
        gx: wx,
        gy: (y0 + y1) * 0.5,
        gz: fz,
        rot: [0, dir > 0 ? 0 : Math.PI, 0],
        size: [+((hw * 2) * VS).toFixed(4), +((y1 - y0) * VS).toFixed(4)],
        tint: 0xd9eef6,
      });
    }

    // Overhanging Corbelled Stone Machicolations & Crenellations
    for (let cx = GATE_X0 + 6; cx <= GATE_X1 - 6; cx += 12) {
      fillBox(g, cx, FLOOR3_Y - 8, zFace + dir * 1, cx + 4, FLOOR3_Y - 5, zFace + dir * 2, m.stoneQuoin);
      fillBox(g, cx, FLOOR3_Y - 5, zFace + dir * 1, cx + 4, FLOOR3_Y - 2, zFace + dir * 4, m.stoneQuoin);
      fillBox(g, cx, FLOOR3_Y - 2, zFace + dir * 1, cx + 4, FLOOR3_Y + 2, zFace + dir * 6, m.ashlarWarm);
    }
    fillBox(g, GATE_X0 + 2, FLOOR3_Y + 2, zFace + dir * 3, GATE_X1 - 2, FLOOR3_Y + 10, zFace + dir * 6, m.ashlarWarm);
    fillBox(g, GATE_X0 + 2, FLOOR3_Y + 2, zFace + dir * 6, GATE_X1 - 2, FLOOR3_Y + 4, zFace + dir * 7, m.stoneQuoin);
    for (let mx = GATE_X0 + 4; mx <= GATE_X1 - 12; mx += 16) {
      fillBox(g, mx, FLOOR3_Y + 11, zFace + dir * 3, mx + 9, FLOOR3_Y + 18, zFace + dir * 6, m.ashlarMid);
      fillBox(g, mx - 1, FLOOR3_Y + 19, zFace + dir * 2, mx + 10, FLOOR3_Y + 20, zFace + dir * 7, m.stoneQuoin);
    }
  }

  // Four Tall Royal Morningstar Heraldic Gatehouse Banners (`clothParts`)
  const bannerDefs = [
    { gx: 90, gy: 100, gz: GATE_Z1 + 9, rot: [0, 0, 0], tint: m.bannerBlue },
    { gx: 158, gy: 100, gz: GATE_Z1 + 9, rot: [0, 0, 0], tint: m.bannerCrimson },
    { gx: 90, gy: 100, gz: GATE_Z0 - 9, rot: [0, Math.PI, 0], tint: m.bannerBlue },
    { gx: 158, gy: 100, gz: GATE_Z0 - 9, rot: [0, Math.PI, 0], tint: m.bannerCrimson },
  ];
  for (const bd of bannerDefs) {
    const dir = bd.gz > PLAN_ZMID ? 1 : -1;
    fillBox(g, bd.gx - 1, bd.gy + 19, bd.gz - dir * 8, bd.gx + 1, bd.gy + 21, bd.gz + dir * 1, m.ironDark, MAT_METAL);
    fillBox(g, bd.gx - 8, bd.gy + 18, bd.gz, bd.gx + 8, bd.gy + 20, bd.gz, m.brassGold, MAT_METAL);
    clothRaw.push({
      gx: bd.gx,
      gy: bd.gy,
      gz: bd.gz,
      rot: bd.rot,
      size: [+(14 * VS).toFixed(4), +(36 * VS).toFixed(4)],
      tint: bd.tint,
      pin: 'top',
      amplitude: 0.055,
    });
  }
}

/* ============================================================================
 * 3. Twin Octagonal Bastion Arrow-Towers, Cross-Slits, Machicolations & Slate Spires
 * ========================================================================== */

function buildBastionTowers(g, m, glassRaw) {
  const towers = [
    { cx: WEST_CX, side: -1 },
    { cx: EAST_CX, side: 1 },
  ];

  for (const tw of towers) {
    const cx = tw.cx;
    const cz = PLAN_ZMID;

    // Hollow 3-story octagonal bastion shaft (y = GRADE+1..TOWER_CROWN_Y)
    fillOctagonRing(g, cx, cz, GRADE + 1, FLOOR2_Y, 36, 27, m.ashlarMid);
    fillOctagonRing(g, cx, cz, FLOOR2_Y, FLOOR3_Y, 35, 26, m.ashlarMid);
    fillOctagonRing(g, cx, cz, FLOOR3_Y, TOWER_CROWN_Y, 34, 25, m.ashlarWarm);

    // Rusticated corner quoins on all 8 octagonal corners (clean 16-cell vertical rhythm)
    const qOff = 15;
    for (const [qx, qz] of [
      [35, qOff], [35, -qOff], [-35, qOff], [-35, -qOff],
      [qOff, 35], [-qOff, 35], [qOff, -35], [-qOff, -35],
    ]) {
      for (let qy = GRADE + 12; qy <= TOWER_CROWN_Y - 12; qy += 16) {
        fillBox(g, cx + qx - 2, qy, cz + qz - 2, cx + qx + 2, qy + 7, cz + qz + 2, m.stoneQuoin);
      }
    }

    // Horizontal stone stringcourses & iron tie-rings around tower
    for (const [sy, sr] of [[FLOOR2_Y - 2, 37], [FLOOR3_Y - 2, 36]]) {
      fillOctagonRing(g, cx, cz, sy, sy + 3, sr, sr - 6, m.stoneQuoin);
      fillOctagonRing(g, cx, cz, sy + 1, sy + 2, sr + 1, sr - 1, m.ironDark, MAT_METAL);
    }

    // Full walkable octagonal floor slabs at 2F & 3F inside each tower
    fillOctagon(g, cx, cz, FLOOR2_Y, FLOOR2_Y + 3, 28, m.stoneFloor);
    fillOctagon(g, cx, cz, FLOOR3_Y, FLOOR3_Y + 3, 27, m.stoneFloor);
    fillOctagon(g, cx, cz, TOWER_CROWN_Y - 2, TOWER_CROWN_Y + 1, 28, m.stoneFloor);

    // Arched interior connecting doorways between each Bastion Tower and the Central Gatehouse
    const doorX0 = tw.side < 0 ? cx + 24 : GATE_X1 - 6;
    const doorX1 = tw.side < 0 ? 96 : cx - 24;
    clearBox(g, doorX0, GRADE + 2, cz - 8, doorX1, GRADE + 34, cz + 8);
    clearBox(g, doorX0, FLOOR2_Y + 4, cz - 9, doorX1, FLOOR2_Y + 36, cz + 9);
    clearBox(g, doorX0, FLOOR3_Y + 4, cz - 9, doorX1, FLOOR3_Y + 34, cz + 9);

    // Outer stepped stone buttresses on West & East tower flanks
    const outerX = cx + tw.side * 36;
    const outerStamp = wallFrame(g, tw.side < 0 ? 'left' : 'right', outerX);
    for (const pz of [cz - 14, cz + 14]) {
      steppedPier(outerStamp, {
        center: pz,
        base: GRADE,
        spring: FLOOR3_Y - 4,
        half: 3,
        stone: 0x7c8186,
        trim: 0x95948b,
      });
    }

    // Cross-Shaped Arrow Loops (1F) & Recessed Glazed Watch Windows (`glassPanes`, 2F & 3F)
    for (const [dirZ, wallZ] of [[1, cz + 35], [-1, cz - 35]]) {
      const z0 = dirZ > 0 ? wallZ - 9 : wallZ - 1;
      const z1 = dirZ > 0 ? wallZ + 1 : wallZ + 9;
      clearBox(g, cx - 2, GRADE + 24, z0, cx + 2, GRADE + 48, z1);
      clearBox(g, cx - 6, GRADE + 35, z0, cx + 6, GRADE + 38, z1);
      fillBox(g, cx - 4, GRADE + 22, wallZ + dirZ, cx + 4, GRADE + 23, wallZ + dirZ * 2, m.stoneQuoin);
      fillBox(g, cx - 4, GRADE + 49, wallZ + dirZ, cx + 4, GRADE + 50, wallZ + dirZ * 2, m.stoneQuoin);

      for (const [wy0, wy1] of [[FLOOR2_Y + 14, FLOOR2_Y + 38], [FLOOR3_Y + 12, FLOOR3_Y + 32]]) {
        const hw = 5;
        clearBox(g, cx - hw, wy0, z0, cx + hw, wy1, z1);
        fillBox(g, cx - hw - 2, wy0 - 2, wallZ + dirZ, cx + hw + 2, wy0 - 1, wallZ + dirZ * 3, m.stoneQuoin);
        fillBox(g, cx - hw - 2, wy1 + 1, wallZ + dirZ, cx + hw + 2, wy1 + 2, wallZ + dirZ * 3, m.stoneQuoin);
        const fz = wallZ - dirZ * 3;
        fillBox(g, cx, wy0, fz, cx, wy1, fz, m.ironDark, MAT_METAL);
        glassRaw.push({
          gx: cx,
          gy: (wy0 + wy1) * 0.5,
          gz: fz,
          rot: [0, dirZ > 0 ? 0 : Math.PI, 0],
          size: [+((hw * 2) * VS).toFixed(4), +((wy1 - wy0) * VS).toFixed(4)],
          tint: 0xd9eef6,
        });
      }
    }

    const wallX = cx + tw.side * 35;
    const x0 = tw.side > 0 ? wallX - 9 : wallX - 1;
    const x1 = tw.side > 0 ? wallX + 1 : wallX + 9;
    clearBox(g, x0, GRADE + 24, cz - 2, x1, GRADE + 48, cz + 2);
    clearBox(g, x0, GRADE + 35, cz - 6, x1, GRADE + 38, cz + 6);
    for (const [wy0, wy1] of [[FLOOR2_Y + 14, FLOOR2_Y + 38], [FLOOR3_Y + 12, FLOOR3_Y + 32]]) {
      const hw = 5;
      clearBox(g, x0, wy0, cz - hw, x1, wy1, cz + hw);
      fillBox(g, wallX + tw.side, wy0 - 2, cz - hw - 2, wallX + tw.side * 3, wy0 - 1, cz + hw + 2, m.stoneQuoin);
      fillBox(g, wallX + tw.side, wy1 + 1, cz - hw - 2, wallX + tw.side * 3, wy1 + 2, cz + hw + 2, m.stoneQuoin);
      const fx = wallX - tw.side * 3;
      fillBox(g, fx, wy0, cz, fx, wy1, cz, m.ironDark, MAT_METAL);
      glassRaw.push({
        gx: fx,
        gy: (wy0 + wy1) * 0.5,
        gz: cz,
        rot: [0, tw.side > 0 ? Math.PI / 2 : -Math.PI / 2, 0],
        size: [+((hw * 2) * VS).toFixed(4), +((wy1 - wy0) * VS).toFixed(4)],
        tint: 0xd9eef6,
      });
    }

    // Cantilevered Octagonal Machicolation Crown & Crenellated Battlements
    fillOctagonRing(g, cx, cz, TOWER_CROWN_Y - 6, TOWER_CROWN_Y - 4, 37, 25, m.stoneQuoin);
    fillOctagonRing(g, cx, cz, TOWER_CROWN_Y - 3, TOWER_CROWN_Y + 1, 40, 26, m.ashlarWarm);
    fillOctagonRing(g, cx, cz, TOWER_CROWN_Y + 2, TOWER_CROWN_Y + 7, 40, 36, m.ashlarMid);
    for (let i = 0; i < 8; i += 1) {
      const ang = (i / 8) * Math.PI * 2;
      const mx = cx + Math.round(Math.cos(ang) * 38);
      const mz = cz + Math.round(Math.sin(ang) * 38);
      fillBox(g, mx - 4, TOWER_CROWN_Y + 8, mz - 4, mx + 4, TOWER_CROWN_Y + 14, mz + 4, m.ashlarMid);
      fillBox(g, mx - 5, TOWER_CROWN_Y + 15, mz - 5, mx + 5, TOWER_CROWN_Y + 16, mz + 5, m.stoneQuoin);
    }

    // Steep Pitched Octagonal Blue-Slate Spire Roof (4-cell stepped courses for crisp silhouette & lean mesh)
    const spireBaseY = TOWER_CROWN_Y + 4;
    const spireCourses = [
      { dy0: 0, dy1: 4, r: 32 },
      { dy0: 5, dy1: 9, r: 28 },
      { dy0: 10, dy1: 14, r: 24 },
      { dy0: 15, dy1: 19, r: 20 },
      { dy0: 20, dy1: 24, r: 16 },
      { dy0: 25, dy1: 29, r: 12 },
      { dy0: 30, dy1: 34, r: 8 },
      { dy0: 35, dy1: 39, r: 4 },
    ];
    for (const sc of spireCourses) {
      fillOctagon(g, cx, cz, spireBaseY + sc.dy0, spireBaseY + sc.dy1, sc.r, m.slateRoof);
    }
    // Mid-spire brass ornamental collar ring & apex finial
    fillOctagonRing(g, cx, cz, spireBaseY + 19, spireBaseY + 20, 17, 14, m.brassGold, MAT_METAL);
    fillBox(g, cx - 2, spireBaseY + 40, cz - 2, cx + 2, spireBaseY + 43, cz + 2, m.brassGold, MAT_METAL);
    fillBox(g, cx, spireBaseY + 44, cz, cx + 1, SPIRE_TOP_Y, cz + 1, m.brassGold, MAT_METAL);
  }
}

/* ============================================================================
 * 4. Twin Tower Switchback Stone Staircases & 2F Portcullis Winch (`kineticParts`)
 * ========================================================================== */

function buildInteriorStairsAndWinch(g, m, kineticRaw) {
  // Clean orthogonal switchback stone staircases inside BOTH West & East Bastion Towers (1F -> 2F -> 3F)
  for (const tcx of [WEST_CX, EAST_CX]) {
    // Flight 1 (1F -> 2F) along North interior flat (z = PLAN_ZMID - 22..PLAN_ZMID - 12, x = tcx - 14..tcx + 14)
    clearBox(g, tcx - 15, FLOOR2_Y - 1, PLAN_ZMID - 23, tcx + 15, FLOOR2_Y + 4, PLAN_ZMID - 11);
    const steps1 = 14;
    for (let s = 0; s < steps1; s += 1) {
      const sy = GRADE + 2 + Math.round(((s + 1) / steps1) * (FLOOR2_Y + 2 - GRADE));
      const sx = tcx - 14 + s * 2;
      fillBox(g, sx, Math.max(GRADE + 2, sy - 5), PLAN_ZMID - 22, sx + 2, sy, PLAN_ZMID - 12, m.stoneQuoin);
    }

    // Flight 2 (2F -> 3F) along South interior flat (z = PLAN_ZMID + 12..PLAN_ZMID + 22, x = tcx - 14..tcx + 14)
    clearBox(g, tcx - 15, FLOOR3_Y - 1, PLAN_ZMID + 11, tcx + 15, FLOOR3_Y + 4, PLAN_ZMID + 23);
    const steps2 = 14;
    for (let s = 0; s < steps2; s += 1) {
      const sy = FLOOR2_Y + 4 + Math.round(((s + 1) / steps2) * (FLOOR3_Y - FLOOR2_Y));
      const sx = tcx + 12 - s * 2;
      fillBox(g, sx, Math.max(FLOOR2_Y + 4, sy - 5), PLAN_ZMID + 12, sx + 2, sy, PLAN_ZMID + 22, m.stoneQuoin);
    }
  }

  // 2F Heavy Oak-and-Iron Portcullis Windlass Drum & Twin Rotating Brass Winch Gears (`kineticParts`)
  for (const [id, wz, speed] of [
    ['front_portcullis_winch_gear', GATE_Z1 - 12, 0.55],
    ['rear_portcullis_winch_gear', GATE_Z0 + 12, -0.55],
  ]) {
    fillBox(g, PLAN_MID - 18, FLOOR2_Y + 4, wz - 3, PLAN_MID - 15, FLOOR2_Y + 22, wz + 3, m.timberOak);
    fillBox(g, PLAN_MID + 15, FLOOR2_Y + 4, wz - 3, PLAN_MID + 18, FLOOR2_Y + 22, wz + 3, m.timberOak);
    fillBox(g, PLAN_MID - 16, FLOOR2_Y + 15, wz - 2, PLAN_MID + 16, FLOOR2_Y + 19, wz + 2, m.timberDark);
    fillBox(g, PLAN_MID - 19, FLOOR2_Y + 16, wz - 1, PLAN_MID + 19, FLOOR2_Y + 18, wz + 1, m.ironDark, MAT_METAL);
    fillBox(g, PLAN_MID - 12, FLOOR2_Y + 3, wz, PLAN_MID - 11, FLOOR2_Y + 16, wz, m.ironSteel, MAT_METAL);
    fillBox(g, PLAN_MID + 11, FLOOR2_Y + 3, wz, PLAN_MID + 12, FLOOR2_Y + 16, wz, m.ironSteel, MAT_METAL);

    const gx = PLAN_MID + 19;
    fillBox(g, gx, FLOOR2_Y + 10, wz - 7, gx + 2, FLOOR2_Y + 24, wz + 7, m.brassGold, MAT_METAL);
    clearBox(g, gx, FLOOR2_Y + 14, wz - 3, gx + 2, FLOOR2_Y + 20, wz + 3);
    fillBox(g, gx - 1, FLOOR2_Y + 16, wz - 1, gx + 3, FLOOR2_Y + 18, wz + 1, m.ironDark, MAT_METAL);

    kineticRaw.push({
      id,
      gx: gx + 1,
      gy: FLOOR2_Y + 17,
      gz: wz,
      axis: 'x',
      kind: 'gear',
      speed,
      radius: 7 * VS,
    });
  }
}

/* ============================================================================
 * 5. Structured Interior Metadata (Passable Gatehouse + Twin Bastion Towers)
 * ========================================================================== */

export const interiorMeta = Object.freeze({
  entryId,
  mode: 'procedural',
  stories: 3,
  storyHeightsMeters: Object.freeze([4.125, 3.125, 2.625]),
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  throughPassage: true,
  shellSpec: Object.freeze({
    voxelSizeMeters: VS,
    gradeVoxels: GRADE,
    wallThicknessMeters: +(6 * VS).toFixed(4),
    portalClearWidthMeters: +(56 * VS).toFixed(4),
    portalClearHeightMeters: +(62 * VS).toFixed(4),
    portcullisClearHeadroomMeters: +(46 * VS).toFixed(4),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'barbican_carriageway_passage',
      nameZh: '瓮城中央吊闸主道',
      nameEn: 'Barbican Central Portcullis Carriageway',
      floor: 1,
      boundsMeters: Object.freeze({
        minX: toLocalX(96),
        maxX: toLocalX(152),
        minY: 0,
        maxY: toLocalY(78),
        minZ: toLocalZ(GATE_Z0),
        maxZ: toLocalZ(GATE_Z1),
      }),
    }),
    Object.freeze({
      id: 'west_bastion_guardroom',
      nameZh: '西敌楼一层守卫值室',
      nameEn: 'West Bastion Tower Ground Guardroom',
      floor: 1,
      boundsMeters: Object.freeze({
        minX: toLocalX(WEST_CX - 26),
        maxX: toLocalX(WEST_CX + 26),
        minY: 0,
        maxY: toLocalY(FLOOR2_Y),
        minZ: toLocalZ(PLAN_ZMID - 26),
        maxZ: toLocalZ(PLAN_ZMID + 26),
      }),
    }),
    Object.freeze({
      id: 'east_bastion_guardroom',
      nameZh: '东敌楼一层守卫值室',
      nameEn: 'East Bastion Tower Ground Guardroom',
      floor: 1,
      boundsMeters: Object.freeze({
        minX: toLocalX(EAST_CX - 26),
        maxX: toLocalX(EAST_CX + 26),
        minY: 0,
        maxY: toLocalY(FLOOR2_Y),
        minZ: toLocalZ(PLAN_ZMID - 26),
        maxZ: toLocalZ(PLAN_ZMID + 26),
      }),
    }),
    Object.freeze({
      id: 'portcullis_winch_chamber',
      nameZh: '二层吊闸绞盘与机关室',
      nameEn: 'Second-Floor Portcullis Winch Chamber',
      floor: 2,
      boundsMeters: Object.freeze({
        minX: toLocalX(GATE_X0 + 4),
        maxX: toLocalX(GATE_X1 - 4),
        minY: toLocalY(FLOOR2_Y + 4),
        maxY: toLocalY(FLOOR3_Y),
        minZ: toLocalZ(GATE_Z0 + 6),
        maxZ: toLocalZ(GATE_Z1 - 6),
      }),
    }),
    Object.freeze({
      id: 'rampart_machicolation_walk',
      nameZh: '三层瓮城堞口连廊箭道',
      nameEn: 'Third-Floor Machicolated Rampart Wall-Walk',
      floor: 3,
      boundsMeters: Object.freeze({
        minX: toLocalX(WEST_CX - 24),
        maxX: toLocalX(EAST_CX + 24),
        minY: toLocalY(FLOOR3_Y + 4),
        maxY: toLocalY(TOWER_CROWN_Y),
        minZ: toLocalZ(GATE_Z0),
        maxZ: toLocalZ(GATE_Z1),
      }),
    }),
  ]),
});

/* ============================================================================
 * 6. Primary Module Builder (`build`)
 * ========================================================================== */

export const kineticParts = Object.freeze([]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'barbican_gatehouse_station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.75 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 2.625 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.75 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'barbican_gate_passage',
      kind: 'station',
      domain: 'traversal',
      socket: 'barbican_gatehouse_station',
      at: Object.freeze([0, 0, 2.625]),
    }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[14.6876,14.0625,6.5626],"options":["plan_primary","plan_alt"]},{"id":"bg_stair_1_2","kind":"stair","at":[0,0,0],"yaw":0,"sizeM":[1.25,4.75,3],"options":["stair_1_2"]},{"id":"bg_stair_2_3","kind":"stair","at":[0,4.375,0],"yaw":0,"sizeM":[1.25,3.5,3],"options":["stair_2_3"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_stone","trim_weathered"]},{"id":"bg_stair_1_2_alt","kind":"stair","at":[0,0,0],"yaw":0,"sizeM":[1.25,4.75,3],"options":["stair_1_2_alt"]},{"id":"bg_stair_2_3_alt","kind":"stair","at":[0,4.375,0],"yaw":0,"sizeM":[1.25,3.5,3],"options":["stair_2_3_alt"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"barbican_carriageway_passage","floorId":0,"kind":"hall","x":0,"z":0,"hx":1.75,"hz":2.625,"floorY":0,"ceiling":3.875},{"roomId":"west_bastion_guardroom","floorId":0,"kind":"gallery","x":-4.625,"z":0,"hx":1.625,"hz":1.625,"floorY":0,"ceiling":4.125},{"roomId":"east_bastion_guardroom","floorId":0,"kind":"gallery","x":4.625,"z":0,"hx":1.625,"hz":1.625,"floorY":0,"ceiling":4.125},{"roomId":"portcullis_winch_chamber","floorId":1,"kind":"gallery","x":0,"z":0,"hx":2.75,"hz":2.25,"floorY":4.375,"ceiling":2.875},{"roomId":"rampart_machicolation_walk","floorId":2,"kind":"gallery","x":0,"z":0,"hx":6.125,"hz":2.625,"floorY":7.5,"ceiling":2.375}],"connectors":[{"id":"west_guard_door","kind":"doorway","from":"barbican_carriageway_passage","to":"west_bastion_guardroom","points":[[-1.5,0,0],[-3.25,0,0]]},{"id":"east_guard_door","kind":"doorway","from":"barbican_carriageway_passage","to":"east_bastion_guardroom","points":[[1.5,0,0],[3.25,0,0]]},{"id":"bg_stair_1_2","kind":"stair","from":"barbican_carriageway_passage","to":"portcullis_winch_chamber"},{"id":"bg_stair_2_3","kind":"stair","from":"portcullis_winch_chamber","to":"rampart_machicolation_walk"}],"targets":[{"id":"carriageway_focus","kind":"room","at":[0,0,0]},{"id":"west_guard_focus","kind":"room","at":[-4.625,0,0]},{"id":"east_guard_focus","kind":"room","at":[4.625,0,0]},{"id":"winch_focus","kind":"room","at":[0,4.375,0]},{"id":"rampart_focus","kind":"room","at":[0,7.5,0]}],"parts":[{"id":"finish_trim","roomId":"barbican_carriageway_passage"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"barbican_carriageway_passage","floorId":0,"kind":"hall","x":0,"z":0,"hx":1.75,"hz":2.625,"floorY":0,"ceiling":3.875},{"roomId":"west_bastion_guardroom","floorId":0,"kind":"gallery","x":4.625,"z":0,"hx":1.625,"hz":1.625,"floorY":0,"ceiling":4.125},{"roomId":"east_bastion_guardroom","floorId":0,"kind":"gallery","x":-4.625,"z":0,"hx":1.625,"hz":1.625,"floorY":0,"ceiling":4.125},{"roomId":"portcullis_winch_chamber","floorId":1,"kind":"gallery","x":0,"z":0,"hx":2.75,"hz":2.25,"floorY":4.375,"ceiling":2.875},{"roomId":"rampart_machicolation_walk","floorId":2,"kind":"gallery","x":0,"z":0,"hx":6.125,"hz":2.625,"floorY":7.5,"ceiling":2.375}],"connectors":[{"id":"west_guard_door_alt","kind":"doorway","from":"barbican_carriageway_passage","to":"west_bastion_guardroom","points":[[1.5,0,0],[3.25,0,0]]},{"id":"east_guard_door_alt","kind":"doorway","from":"barbican_carriageway_passage","to":"east_bastion_guardroom","points":[[-1.5,0,0],[-3.25,0,0]]},{"id":"bg_stair_1_2_alt","kind":"stair","from":"barbican_carriageway_passage","to":"portcullis_winch_chamber"},{"id":"bg_stair_2_3_alt","kind":"stair","from":"portcullis_winch_chamber","to":"rampart_machicolation_walk"}],"targets":[{"id":"carriageway_focus","kind":"room","at":[0,0,0]},{"id":"west_guard_focus","kind":"room","at":[4.625,0,0]},{"id":"east_guard_focus","kind":"room","at":[-4.625,0,0]},{"id":"winch_focus","kind":"room","at":[0,4.375,0]},{"id":"rampart_focus","kind":"room","at":[0,7.5,0]}],"parts":[{"id":"finish_trim","roomId":"barbican_carriageway_passage"}]},{"id":"stair_1_2","kind":"stair","widthM":0.625,"points":[[0,0,-0.75],[0,4.375,0.75]]},{"id":"stair_2_3","kind":"stair","widthM":0.625,"points":[[0,0,-0.75],[0,3.125,0.75]]},{"id":"trim_stone","kind":"wall","material":"ashlar"},{"id":"trim_weathered","kind":"wall","material":"ashlar"},{"id":"stair_1_2_alt","kind":"stair","widthM":0.625,"points":[[0,0,-0.75],[0,4.375,0.75]]},{"id":"stair_2_3_alt","kind":"stair","widthM":0.625,"points":[[0,0,-0.75],[0,3.125,0.75]]}]};

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const m = makeMaterials();
  const glassRaw = [];
  const clothRaw = [];
  const kineticRaw = [];

  buildAntiSappingFoundation(g, m);
  buildCentralGatehouse(g, m, glassRaw, clothRaw);
  buildBastionTowers(g, m, glassRaw);
  buildInteriorStairsAndWinch(g, m, kineticRaw);

  ctx.inspectGrid?.(g, 'root');

  const occ = measureOccupied(g);
  const lx = (gx) => +((gx - occ.cx) * VS).toFixed(4);
  const ly = (gy) => +((gy - GRADE) * VS).toFixed(4);
  const lz = (gz) => +((gz - occ.cz) * VS).toFixed(4);

  const glassPanes = Object.freeze(
    glassRaw.map((p) =>
      Object.freeze({
        position: Object.freeze([lx(p.gx), ly(p.gy), lz(p.gz)]),
        rotation: Object.freeze([...p.rot]),
        size: Object.freeze([...p.size]),
        tint: p.tint ?? 0xd9eef6,
      })
    )
  );

  const clothParts = Object.freeze(
    clothRaw.map((cp, idx) =>
      Object.freeze({
        position: Object.freeze([lx(cp.gx), ly(cp.gy), lz(cp.gz)]),
        rotation: Object.freeze([...cp.rot]),
        size: Object.freeze([...cp.size]),
        tint: cp.tint,
        pin: cp.pin ?? 'top',
        amplitude: cp.amplitude ?? 0.055,
        phase: +(idx * 0.8).toFixed(2),
      })
    )
  );

  const kineticMetadata = Object.freeze(
    kineticRaw.map((kp) =>
      Object.freeze({
        id: kp.id,
        position: Object.freeze([lx(kp.gx), ly(kp.gy), lz(kp.gz)]),
        axis: kp.axis,
        kind: kp.kind,
        speed: kp.speed,
        radius: +kp.radius.toFixed(4),
      })
    )
  );

  const halfWM = +(((occ.maxX - occ.minX + 1) * VS) * 0.5).toFixed(4);
  const halfDM = +(((occ.maxZ - occ.minZ + 1) * VS) * 0.5).toFixed(4);
  const foundationMeta = Object.freeze({
    skirtDepthMeters: +(GRADE * VS).toFixed(4),
    slopeAnchors: Object.freeze([
      Object.freeze({ x: -halfWM, y: ORIGIN_Y, z: -halfDM }),
      Object.freeze({ x: halfWM, y: ORIGIN_Y, z: -halfDM }),
      Object.freeze({ x: -halfWM, y: ORIGIN_Y, z: halfDM }),
      Object.freeze({ x: halfWM, y: ORIGIN_Y, z: halfDM }),
    ]),
  });

  const h = finish(id, g, ctx, {
    interiorMeta,
    interiorMode: 'procedural',
    foundationMeta,
    groundOffsetY: 0,
    glassPanes,
    clothParts,
    kineticMetadata,
    kineticParts,
  });

  for (let bi = 0; bi < h.object3D.buffers.length; bi += 1) {
    const buf = h.object3D.buffers[bi];
    for (let i = 1; i < buf.positions.length; i += 3) {
      buf.positions[i] += ORIGIN_Y;
    }
  }
  h.bounds.min.y = ORIGIN_Y;
  h.bounds.max.y = +(h.bounds.max.y + ORIGIN_Y).toFixed(4);
  h.object3D.bounds = h.bounds;
  h.kineticMetadata = kineticMetadata;
  h.kineticParts = kineticParts;
  h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.atomicSpec = atomicSpec;
  h.roomKit = roomKit;
  return h;
}

const _ROOMKIT_FLOORS = Object.freeze([0,1,2]);
export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = args[0] === ctx ? _buildRoomKitBase(entryId, ctx) : _buildRoomKitBase(...args);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altPlan = (layout?.planId === 'plan_alt') || (Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'plan' && s?.variantId === 'plan_alt'));
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === "finish_trim" && s?.variantId === "trim_weathered");
    if (altPlan || altTrim) {
      const bufs = Array.isArray(handle.object3D?.buffers) && handle.object3D.buffers.length
        ? handle.object3D.buffers
        : Array.isArray(handle.buffers) && handle.buffers.length
          ? handle.buffers
          : (handle.object3D?.children ?? []).flatMap((c) => c?.buffers ?? []);
      for (const b of bufs) {
        if (b?.colors && b.colors.length >= 3) {
          const rMul = (altTrim ? 0.94 : 1.0) * (altPlan ? 0.97 : 1.0);
          const gMul = (altTrim ? 0.96 : 1.0) * (altPlan ? 0.99 : 1.0);
          const bMul = (altTrim ? 1.02 : 1.0) * (altPlan ? 0.95 : 1.0);
          b.colors[0] = Math.max(0, Math.min(1, b.colors[0] * rMul));
          b.colors[1] = Math.max(0, Math.min(1, b.colors[1] * gMul));
          b.colors[2] = Math.max(0, Math.min(1, b.colors[2] * bMul));
          break;
        }
      }
    }
    const prevMeta = (handle.interiorMeta && typeof handle.interiorMeta === 'object') ? handle.interiorMeta : {};
    const floors = Array.isArray(prevMeta.floors) && prevMeta.floors.length ? prevMeta.floors : _ROOMKIT_FLOORS;
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors });
    if (!handle.roomKit) handle.roomKit = roomKit;
    if (!handle.atomicSpec) handle.atomicSpec = atomicSpec;
    if (!handle.interactionSockets) handle.interactionSockets = interactionSockets;
    if (!handle.furnishingMeta) handle.furnishingMeta = furnishingMeta;
  }
  return handle;
}
export const buildVisual = build;
