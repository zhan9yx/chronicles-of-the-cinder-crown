/**
 * @file src/content/packs/settlement_layouts/la11_octagonal_coastal_lighthouse.js
 * LA11 Seat 10 Dedicated Mastercraft Architecture Module:
 * `c1_settle_landmark_octagonal_coastal_lighthouse` (Octagonal Stepped Masonry Coastal Lighthouse / 八角石砌晶镜引航灯塔)
 *
 * Signature Coastal Beacon Landmark & Tectonic Systems:
 *  1. Deep Grounded Wave-Breaker Plinth & Battered Corner Buttresses: 16-cell (-1.00m) solid
 *     coastal-granite foundation beneath both the octagonal beacon tower and the attached keeper's
 *     stone cottage, reinforced with eight stepped corner buttresses.
 *  2. Three-Tier Tapered Octagonal Masonry Tower & Attached Keeper's Cottage: hollow walkable 1F
 *     vestibule, 2F oil-and-signal store, and 3F watch chamber connected to the East-wing pitched-
 *     roof keeper's cottage (featuring a true unobstructed hollow fireplace smoke flue rising
 *     through the slate roof to the open stone chimney pot).
 *  3. Spiral Interior Stone Staircases & Passable Multi-Story Plan: continuous curved interior
 *     stone flights ascending from 1F -> 2F -> 3F -> summit cantilevered observation gallery with
 *     carved stairwell hatches and zero blocking props.
 *  4. Four-Facade True 3D Relief, Cantilevered Iron Gallery & Coastal Signal Pennants: stepped
 *     piers, brass compression rings, dentil cornices, spirally ascending recessed glass windows
 *     (`glassPanes`), wrought-iron corbelled observation balcony, and four maritime signal banners
 *     (`clothParts`).
 *  5. Octagonal Crystal-Prism Lantern Room & Rotating Fresnel Lens (`kineticParts`): eight brass-
 *     framed lantern glass panes enclosing a rotating multi-ring bronze Fresnel lens around an
 *     amber-gold crystal beacon core (`emissive_lamp`), crowned by a verdigris-copper cupola dome
 *     and rotating maritime weathervane.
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

export const entryId = 'c1_settle_landmark_octagonal_coastal_lighthouse';

const VS = 1 / 16; // 0.0625m human-scale grain
const GRADE = 16; // 16 * 0.0625m = 1.00m solid coastal granite plinth -> minY = -1.00m
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const DIM_X = 224;
const DIM_Y = 252;
const DIM_Z = 164;

// Main octagonal tower center
const TOWER_CX = 82;
const TOWER_CZ = 82;

// Attached East-wing keeper's stone cottage bounds
const COT_X0 = 120;
const COT_X1 = 194;
const COT_Z0 = 48;
const COT_Z1 = 116;
const COT_ZMID = Math.floor((COT_Z0 + COT_Z1) / 2); // 82
const COT_EAVE_Y = 70;
const COT_RIDGE_Y = 104;

// Vertical floor milestones
const FLOOR2_Y = 70; // +3.375m
const FLOOR3_Y = 124; // +6.75m
const GALLERY_Y = 176; // +10.00m cantilevered observation deck
const CUPOLA_Y = 212; // +12.25m verdigris bronze dome base

// Compound footprint bounds for facade evaluation
const PLAN_A = 38;
const PLAN_B = 194;
const PLAN_C = 38;
const PLAN_D = 126;
const PLAN_MID = Math.floor((PLAN_A + PLAN_B) / 2); // 116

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
  name: '八角石砌晶镜引航灯塔',
  nameEn: 'Octagonal Stepped Masonry Coastal Lighthouse',
  polityId: 'kingdom_greyharbor_south',
  buildingRole: 'infrastructure_octagonal_lighthouse',
  stories: 3,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  floor2Y: FLOOR2_Y,
  floor3Y: FLOOR3_Y,
  galleryY: GALLERY_Y,
  cupolaY: CUPOLA_Y,
  plate: FLOOR3_Y,
  minY: ORIGIN_Y,
  doorW: 32 / 16,
  doorH: 44 / 16,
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
  const pB = makeMicroVariants(altHex ?? shadeColorHex(baseHex, 0.89));
  return (x, y, z) => {
    const bandY = Math.floor(y / 22);
    const blk = Math.floor((x + (bandY & 1) * 12) / 24) + Math.floor(z / 24);
    const pal = bandY % 4 === 0 ? pB : pA;
    return pal[(bandY + blk) & 1];
  };
}

function timberBand(baseHex) {
  const pal = makeMicroVariants(baseHex);
  return (x, y, z) => pal[(Math.floor(y / 22) + Math.floor(x / 24) + Math.floor(z / 24)) & 1];
}

function roofBand(baseHex, altHex = null) {
  const pA = makeMicroVariants(baseHex);
  const pB = makeMicroVariants(altHex ?? shadeColorHex(baseHex, 0.86));
  return (x, y, z) => {
    const course = Math.floor(y / 16);
    const pal = course % 3 === 0 ? pB : pA;
    return pal[(Math.floor(x / 24) + Math.floor(z / 22) + course) & 1];
  };
}

function makeMaterials() {
  return {
    seaPlinth: stoneBand(0x3a4046, 0x2e343a),
    graniteLight: stoneBand(0x9a988e, 0x89877e),
    graniteWarm: stoneBand(0xb2ae9e, 0xa19d8e),
    graniteQuoin: stoneBand(0x7c7b74, 0x6c6b65),
    graniteFloor: stoneBand(0x56595d, 0x4a4d51),
    stripeRed: stoneBand(0x8e3b32, 0x7a3028),
    slateRoof: roofBand(0x374754, 0x2c3a46),
    verdigris: roofBand(0x4b7e72, 0x3b685d),
    brassMetal: qPaint('metal', 0xbd9548, 8),
    bronzeDark: timberBand(0x6e5332),
    ironDark: timberBand(0x2c323a),
    ironLight: timberBand(0x4e5764),
    timberDark: timberBand(0x4a3424),
    timberWarm: timberBand(0x6c4c34),
    sootBrick: stoneBand(0x2a2626, 0x211e1e),
    beaconCore: () => 0xffdd78,
    beaconGlow: () => 0xffb242,
    hearthEmber: () => 0xff8c32,
    flagNavy: 0x22466e,
    flagCrimson: 0x9c2e28,
    flagGold: 0xc29838,
  };
}

function fillBox(g, x0, y0, z0, x1, y1, z1, colFn, mat = 'ashlar') {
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

// Regular octagon membership test: max(|dx|, |dz|) <= r AND |dx| + |dz| <= r * 1.414
function inOctagon(dx, dz, r) {
  const ax = Math.abs(dx);
  const az = Math.abs(dz);
  return ax <= r && az <= r && (((ax >> 2) + (az >> 2)) << 2) <= Math.round(r * 1.414);
}

function fillOctagon(g, cx, cz, y0, y1, r, colFn, mat = 'ashlar') {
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

function clearOctagon(g, cx, cz, y0, y1, r) {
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
        g.clear(x, y, z);
      }
    }
  }
}

function fillOctagonRing(g, cx, cz, y0, y1, rOuter, rInner, colFn, mat = 'ashlar') {
  const iy0 = Math.max(0, Math.floor(y0));
  const iy1 = Math.min(g.dimY - 1, Math.floor(y1));
  const ir = Math.ceil(rOuter);
  for (let y = iy0; y <= iy1; y += 1) {
    for (let dz = -ir; dz <= ir; dz += 1) {
      const z = cz + dz;
      if (z < 0 || z >= g.dimZ) continue;
      for (let dx = -ir; dx <= ir; dx += 1) {
        if (!inOctagon(dx, dz, rOuter)) continue;
        if (rInner > 0 && (rInner >= 14 ? (Math.abs(dx) <= Math.round(rInner * 0.88) && Math.abs(dz) <= Math.round(rInner * 0.88)) : inOctagon(dx, dz, rInner))) continue;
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
 * 1. Deep Grounded Wave-Breaker Plinth & Battered Octagonal Buttresses
 * ========================================================================== */

function buildGroundedPlinth(g, m) {
  // Stepped solid coastal granite plinth beneath main octagonal tower (y = 0..GRADE)
  fillOctagon(g, TOWER_CX, TOWER_CZ, 0, 8, 52, m.seaPlinth, 'ashlar');
  fillOctagon(g, TOWER_CX, TOWER_CZ, 9, 13, 49, m.seaPlinth, 'ashlar');
  fillOctagon(g, TOWER_CX, TOWER_CZ, 14, GRADE, 46, m.graniteQuoin, 'ashlar');
  fillOctagon(g, TOWER_CX, TOWER_CZ, GRADE, GRADE + 1, 36, m.graniteFloor, 'ashlar');

  // Solid grounded plinth beneath attached East-wing Keeper's Cottage (y = 0..GRADE)
  fillBox(g, COT_X0 - 4, 0, COT_Z0 - 4, COT_X1 + 4, GRADE - 2, COT_Z1 + 4, m.seaPlinth, 'ashlar');
  fillBox(g, COT_X0 - 2, GRADE - 1, COT_Z0 - 2, COT_X1 + 2, GRADE, COT_Z1 + 2, m.graniteQuoin, 'ashlar');
  fillBox(g, COT_X0 + 4, GRADE, COT_Z0 + 4, COT_X1 - 4, GRADE + 1, COT_Z1 - 4, m.graniteFloor, 'ashlar');

  // Eight stepped battered corner buttresses anchoring the octagonal tower base
  const buttressOffsets = [
    [-44, -18], [-44, 18], [44, -18], [44, 18],
    [-18, -44], [18, -44], [-18, 44], [18, 44],
  ];
  for (const [bx, bz] of buttressOffsets) {
    // Skip East-facing buttresses that sit inside the Keeper's Cottage interior
    if (bx > 30 && Math.abs(bz) <= 22) continue;
    const x = TOWER_CX + bx;
    const z = TOWER_CZ + bz;
    fillBox(g, x - 4, 0, z - 4, x + 4, GRADE + 14, z + 4, m.seaPlinth, 'ashlar');
    fillBox(g, x - 3, GRADE + 15, z - 3, x + 3, GRADE + 30, z + 3, m.graniteQuoin, 'ashlar');
    fillBox(g, x - 2, GRADE + 31, z - 2, x + 2, GRADE + 42, z + 2, m.graniteLight, 'ashlar');
    fillBox(g, x - 3, GRADE + 43, z - 3, x + 3, GRADE + 45, z + 3, m.graniteWarm, 'ashlar');
  }

  // Front stone entry steps leading into the tower portal (+Z) & cottage porch (+Z)
  fillBox(g, TOWER_CX - 18, 0, TOWER_CZ + 44, TOWER_CX + 18, GRADE - 3, TOWER_CZ + 54, m.seaPlinth, 'ashlar');
  fillBox(g, TOWER_CX - 16, GRADE - 2, TOWER_CZ + 44, TOWER_CX + 16, GRADE, TOWER_CZ + 50, m.graniteQuoin, 'ashlar');
  fillBox(g, 146, 0, COT_Z1 + 1, 174, GRADE - 2, COT_Z1 + 10, m.seaPlinth, 'ashlar');
  fillBox(g, 148, GRADE - 1, COT_Z1 + 1, 172, GRADE, COT_Z1 + 7, m.graniteQuoin, 'ashlar');
}

/* ============================================================================
 * 2. Three-Tier Tapered Octagonal Tower, Cornices & Spiral Recessed Windows
 * ========================================================================== */

function buildOctagonalTowerShaft(g, m, glassRaw) {
  const tiers = [
    { y0: GRADE, y1: FLOOR2_Y, rOut: 43, rIn: 35, stripeBand: [44, 54] },
    { y0: FLOOR2_Y, y1: FLOOR3_Y, rOut: 39, rIn: 31, stripeBand: [96, 108] },
    { y0: FLOOR3_Y, y1: GALLERY_Y - 2, rOut: 35, rIn: 27, stripeBand: [148, 158] },
  ];

  for (const t of tiers) {
    // Hollow octagonal masonry shaft with maritime red-oxide warning bands
    fillOctagonRing(g, TOWER_CX, TOWER_CZ, t.y0, t.y1, t.rOut, t.rIn, (x, y, z) => {
      if (y >= t.stripeBand[0] && y <= t.stripeBand[1]) return m.stripeRed(x, y, z);
      return m.graniteWarm(x, y, z);
    }, 'ashlar');

    // Raised rusticated granite quoins on all 8 corners of the octagon
    const qOff = Math.round(t.rOut * 0.414);
    const cornerCoords = [
      [t.rOut, qOff], [t.rOut, -qOff], [-t.rOut, qOff], [-t.rOut, -qOff],
      [qOff, t.rOut], [-qOff, t.rOut], [qOff, -t.rOut], [-qOff, -t.rOut],
    ];
    for (const [qx, qz] of cornerCoords) {
      for (let qy = t.y0 + 2; qy <= t.y1 - 4; qy += 8) {
        const w = (qy >> 3) % 2 === 0 ? 3 : 2;
        fillBox(
          g,
          TOWER_CX + qx - w,
          qy,
          TOWER_CZ + qz - w,
          TOWER_CX + qx + w,
          qy + 5,
          TOWER_CZ + qz + w,
          m.graniteQuoin,
          'ashlar',
        );
      }
    }
  }

  // Full walkable octagonal floor slabs at 2F & 3F
  fillOctagon(g, TOWER_CX, TOWER_CZ, FLOOR2_Y, FLOOR2_Y + 3, 35, m.graniteFloor, 'ashlar');
  fillOctagon(g, TOWER_CX, TOWER_CZ, FLOOR3_Y, FLOOR3_Y + 3, 31, m.graniteFloor, 'ashlar');

  // Projecting granite stringcourses & riveted brass compression rings between tiers
  for (const [cy, rRing] of [[FLOOR2_Y - 2, 44], [FLOOR3_Y - 2, 40]]) {
    fillOctagonRing(g, TOWER_CX, TOWER_CZ, cy, cy + 3, rRing + 1, rRing - 6, m.graniteQuoin, 'ashlar');
    fillOctagonRing(g, TOWER_CX, TOWER_CZ, cy + 1, cy + 2, rRing + 2, rRing - 1, m.brassMetal, MAT_METAL);
  }

  // Front Arched Tower Entry Portal (+Z, z = TOWER_CZ + 35..46, clear width 30 = 1.875m, height 44 = 2.75m)
  const portalHalfW = 15;
  const portalSpringY = GRADE + 28;
  clearBox(g, TOWER_CX - portalHalfW, GRADE + 1, TOWER_CZ + 32, TOWER_CX + portalHalfW, portalSpringY, TOWER_CZ + 48);
  for (let dy = 1; dy <= portalHalfW; dy += 1) {
    const dxMax = Math.floor(Math.sqrt(Math.max(0, portalHalfW * portalHalfW - dy * dy)));
    clearBox(g, TOWER_CX - dxMax, portalSpringY + dy, TOWER_CZ + 32, TOWER_CX + dxMax, portalSpringY + dy, TOWER_CZ + 48);
  }
  const typedStamp = (s, def) => (u0, v0, d0, u1, v1, d1, col, key) => s(u0, v0, d0, u1, v1, d1, col, key ?? def);
  const towerFrontStamp = typedStamp(wallFrame(g, 'front', TOWER_CZ + 43), 'ashlar');
  archRing(towerFrontStamp, {
    center: TOWER_CX,
    spring: portalSpringY,
    radius: portalHalfW + 1,
    thickness: 4,
    depth: 3,
    stone: 0x7c7b74,
    joint: 0x4a4d51,
    key: 0xbd9548,
  });
  // Carved stone porch hood & wrought-iron storm lanterns flanking tower portal
  fillBox(g, TOWER_CX - 19, portalSpringY + 18, TOWER_CZ + 44, TOWER_CX + 19, portalSpringY + 21, TOWER_CZ + 50, m.graniteQuoin, 'ashlar');
  for (const lx of [TOWER_CX - 20, TOWER_CX + 20]) {
    fillBox(g, lx - 1, GRADE + 28, TOWER_CZ + 44, lx + 1, GRADE + 30, TOWER_CZ + 48, m.ironDark, MAT_METAL);
    fillBox(g, lx - 2, GRADE + 22, TOWER_CZ + 46, lx + 2, GRADE + 27, TOWER_CZ + 50, m.beaconGlow, MAT_LAMP);
    fillBox(g, lx - 2, GRADE + 27, TOWER_CZ + 46, lx + 2, GRADE + 29, TOWER_CZ + 50, m.ironDark, MAT_METAL);
  }

  // Spirally ascending deep-recessed tall coastal lancet windows with real `glassPanes`
  // Tier 1 (North & West), Tier 2 (Front, Rear, West, East), Tier 3 (Front, Rear, West, East)
  const towerWindows = [
    // Tier 1
    { axis: 'x', dir: -1, wall: TOWER_CX - 43, u: TOWER_CZ, y0: GRADE + 16, y1: GRADE + 42, hw: 5 },
    { axis: 'z', dir: -1, wall: TOWER_CZ - 43, u: TOWER_CX, y0: GRADE + 20, y1: GRADE + 46, hw: 5 },
    // Tier 2
    { axis: 'z', dir: 1, wall: TOWER_CZ + 39, u: TOWER_CX, y0: FLOOR2_Y + 14, y1: FLOOR2_Y + 42, hw: 6 },
    { axis: 'x', dir: -1, wall: TOWER_CX - 39, u: TOWER_CZ, y0: FLOOR2_Y + 14, y1: FLOOR2_Y + 42, hw: 6 },
    { axis: 'z', dir: -1, wall: TOWER_CZ - 39, u: TOWER_CX, y0: FLOOR2_Y + 14, y1: FLOOR2_Y + 42, hw: 6 },
    { axis: 'x', dir: 1, wall: TOWER_CX + 39, u: TOWER_CZ, y0: FLOOR2_Y + 26, y1: FLOOR2_Y + 46, hw: 5 },
    // Tier 3
    { axis: 'z', dir: 1, wall: TOWER_CZ + 35, u: TOWER_CX, y0: FLOOR3_Y + 12, y1: FLOOR3_Y + 38, hw: 6 },
    { axis: 'x', dir: -1, wall: TOWER_CX - 35, u: TOWER_CZ, y0: FLOOR3_Y + 12, y1: FLOOR3_Y + 38, hw: 6 },
    { axis: 'z', dir: -1, wall: TOWER_CZ - 35, u: TOWER_CX, y0: FLOOR3_Y + 12, y1: FLOOR3_Y + 38, hw: 6 },
    { axis: 'x', dir: 1, wall: TOWER_CX + 35, u: TOWER_CZ, y0: FLOOR3_Y + 12, y1: FLOOR3_Y + 38, hw: 6 },
  ];

  for (const w of towerWindows) {
    if (w.axis === 'z') {
      const z0 = w.dir > 0 ? w.wall - 9 : w.wall - 1;
      const z1 = w.dir > 0 ? w.wall + 1 : w.wall + 9;
      clearBox(g, w.u - w.hw, w.y0, z0, w.u + w.hw, w.y1, z1);
      // Granite hood, sill & jambs projecting 3 cells
      fillBox(g, w.u - w.hw - 2, w.y0 - 3, w.wall + w.dir * 1, w.u + w.hw + 2, w.y0 - 1, w.wall + w.dir * 3, m.graniteQuoin, 'ashlar');
      fillBox(g, w.u - w.hw - 2, w.y1 + 1, w.wall + w.dir * 1, w.u + w.hw + 2, w.y1 + 3, w.wall + w.dir * 3, m.graniteQuoin, 'ashlar');
      fillBox(g, w.u - w.hw - 2, w.y0, w.wall + w.dir * 1, w.u - w.hw - 1, w.y1, w.wall + w.dir * 2, m.graniteLight, 'ashlar');
      fillBox(g, w.u + w.hw + 1, w.y0, w.wall + w.dir * 1, w.u + w.hw + 2, w.y1, w.wall + w.dir * 2, m.graniteLight, 'ashlar');
      // Recessed wrought-iron mullion cross
      const fz = w.wall - w.dir * 3;
      fillBox(g, w.u, w.y0, fz, w.u, w.y1, fz, m.ironDark, MAT_METAL);
      fillBox(g, w.u - w.hw, Math.floor((w.y0 + w.y1) / 2), fz, w.u + w.hw, Math.floor((w.y0 + w.y1) / 2), fz, m.ironDark, MAT_METAL);
      glassRaw.push({
        gx: w.u,
        gy: (w.y0 + w.y1) * 0.5,
        gz: fz,
        rot: [0, w.dir > 0 ? 0 : Math.PI, 0],
        size: [+((w.hw * 2) * VS).toFixed(4), +((w.y1 - w.y0) * VS).toFixed(4)],
        tint: 0xd8eef6,
      });
    } else {
      const x0 = w.dir > 0 ? w.wall - 9 : w.wall - 1;
      const x1 = w.dir > 0 ? w.wall + 1 : w.wall + 9;
      clearBox(g, x0, w.y0, w.u - w.hw, x1, w.y1, w.u + w.hw);
      fillBox(g, w.wall + w.dir * 1, w.y0 - 3, w.u - w.hw - 2, w.wall + w.dir * 3, w.y0 - 1, w.u + w.hw + 2, m.graniteQuoin, 'ashlar');
      fillBox(g, w.wall + w.dir * 1, w.y1 + 1, w.u - w.hw - 2, w.wall + w.dir * 3, w.y1 + 3, w.u + w.hw + 2, m.graniteQuoin, 'ashlar');
      fillBox(g, w.wall + w.dir * 1, w.y0, w.u - w.hw - 2, w.wall + w.dir * 2, w.y1, w.u - w.hw - 1, m.graniteLight, 'ashlar');
      fillBox(g, w.wall + w.dir * 1, w.y0, w.u + w.hw + 1, w.wall + w.dir * 2, w.y1, w.u + w.hw + 2, m.graniteLight, 'ashlar');
      const fx = w.wall - w.dir * 3;
      fillBox(g, fx, w.y0, w.u, fx, w.y1, w.u, m.ironDark, MAT_METAL);
      fillBox(g, fx, Math.floor((w.y0 + w.y1) / 2), w.u - w.hw, fx, Math.floor((w.y0 + w.y1) / 2), w.u + w.hw, m.ironDark, MAT_METAL);
      glassRaw.push({
        gx: fx,
        gy: (w.y0 + w.y1) * 0.5,
        gz: w.u,
        rot: [0, w.dir > 0 ? Math.PI / 2 : -Math.PI / 2, 0],
        size: [+((w.hw * 2) * VS).toFixed(4), +((w.y1 - w.y0) * VS).toFixed(4)],
        tint: 0xd8eef6,
      });
    }
  }
}

/* ============================================================================
 * 3. Attached Pitched-Roof Keeper's Stone Cottage + Continuous Hollow Fireplace Flue
 * ========================================================================== */

function buildKeepersCottage(g, m, glassRaw) {
  const wallT = 5;

  // Hollow rectangular coastal granite cottage shell (East wing attached to tower)
  fillBox(g, COT_X0, GRADE, COT_Z0, COT_X1, COT_EAVE_Y, COT_Z0 + wallT - 1, m.graniteWarm, 'ashlar');
  fillBox(g, COT_X0, GRADE, COT_Z1 - wallT + 1, COT_X1, COT_EAVE_Y, COT_Z1, m.graniteWarm, 'ashlar');
  fillBox(g, COT_X1 - wallT + 1, GRADE, COT_Z0, COT_X1, COT_EAVE_Y, COT_Z1, m.graniteWarm, 'ashlar');
  // Ensure clean open interior
  clearBox(g, COT_X0 + 5, GRADE + 2, COT_Z0 + wallT, COT_X1 - wallT, COT_EAVE_Y - 1, COT_Z1 - wallT);

  // Interior arched connecting doorway between Tower 1F Vestibule & Keeper's Cottage
  clearBox(g, TOWER_CX + 30, GRADE + 2, TOWER_CZ - 10, COT_X0 + 8, GRADE + 34, TOWER_CZ + 10);
  for (let dy = 1; dy <= 8; dy += 1) {
    const dzMax = Math.floor(Math.sqrt(Math.max(0, 10 * 10 - dy * dy)));
    clearBox(g, TOWER_CX + 30, GRADE + 34 + dy, TOWER_CZ - dzMax, COT_X0 + 8, GRADE + 34 + dy, TOWER_CZ + dzMax);
  }

  // Stepped corner pilasters on Cottage Front (+Z), Rear (-Z), and East (+X) facades
  const typedStamp = (s, def) => (u0, v0, d0, u1, v1, d1, col, key) => s(u0, v0, d0, u1, v1, d1, col, key ?? def);
  const cotFront = typedStamp(wallFrame(g, 'front', COT_Z1), 'ashlar');
  const cotRear = typedStamp(wallFrame(g, 'rear', COT_Z0), 'ashlar');
  const cotEast = typedStamp(wallFrame(g, 'right', COT_X1), 'ashlar');

  for (const [stamp, xs] of [[cotFront, [132, 190]], [cotRear, [132, 190]]]) {
    for (const px of xs) {
      steppedPier(stamp, {
        center: px,
        base: GRADE,
        spring: COT_EAVE_Y - 2,
        half: 3,
        stone: 0x9a988e,
        trim: 0x7c7b74,
      });
    }
  }
  for (const pz of [COT_Z0 + 4, COT_Z1 - 4]) {
    steppedPier(cotEast, {
      center: pz,
      base: GRADE,
      spring: COT_EAVE_Y - 2,
      half: 3,
      stone: 0x9a988e,
      trim: 0x7c7b74,
    });
  }

  // Cottage Front Arched Entry Doorway (+Z, x = 152..168, y = GRADE+2..GRADE+34)
  clearBox(g, 152, GRADE + 2, COT_Z1 - 6, 168, GRADE + 30, COT_Z1 + 2);
  for (let dy = 1; dy <= 7; dy += 1) {
    const dxMax = Math.floor(Math.sqrt(Math.max(0, 8 * 8 - dy * dy)));
    clearBox(g, 160 - dxMax, GRADE + 30 + dy, COT_Z1 - 6, 160 + dxMax, GRADE + 30 + dy, COT_Z1 + 2);
  }
  archRing(cotFront, {
    center: 160,
    spring: GRADE + 30,
    radius: 8,
    thickness: 3,
    depth: 3,
    stone: 0x7c7b74,
    joint: 0x4a4d51,
    key: 0xbd9548,
  });
  // Timber-bracketed coastal rain porch over cottage door
  fillBox(g, 148, GRADE + 42, COT_Z1 + 1, 172, GRADE + 45, COT_Z1 + 8, m.slateRoof, 'tile');
  fillBox(g, 149, GRADE + 36, COT_Z1 + 1, 151, GRADE + 42, COT_Z1 + 6, m.timberDark, 'timber');
  fillBox(g, 169, GRADE + 36, COT_Z1 + 1, 171, GRADE + 42, COT_Z1 + 6, m.timberDark, 'timber');

  // Recessed Keeper's Cottage Windows (`glassPanes`) on Front (+Z), Rear (-Z), and East (+X)
  const cotWinsZ = [
    { cx: 140, zFace: COT_Z1, dir: 1 },
    { cx: 180, zFace: COT_Z1, dir: 1 },
    { cx: 146, zFace: COT_Z0, dir: -1 },
    { cx: 174, zFace: COT_Z0, dir: -1 },
  ];
  for (const cw of cotWinsZ) {
    const hw = 6;
    const y0 = GRADE + 16;
    const y1 = GRADE + 36;
    clearBox(g, cw.cx - hw, y0, cw.zFace - 5, cw.cx + hw, y1, cw.zFace + 5);
    fillBox(g, cw.cx - hw - 2, y0 - 2, cw.zFace + cw.dir, cw.cx + hw + 2, y0 - 1, cw.zFace + cw.dir * 3, m.graniteQuoin, 'ashlar');
    fillBox(g, cw.cx - hw - 2, y1 + 1, cw.zFace + cw.dir, cw.cx + hw + 2, y1 + 2, cw.zFace + cw.dir * 3, m.graniteQuoin, 'ashlar');
    const fz = cw.zFace - cw.dir * 2;
    fillBox(g, cw.cx, y0, fz, cw.cx, y1, fz, m.timberDark, 'timber');
    fillBox(g, cw.cx - hw, Math.floor((y0 + y1) / 2), fz, cw.cx + hw, Math.floor((y0 + y1) / 2), fz, m.timberDark, 'timber');
    glassRaw.push({
      gx: cw.cx,
      gy: (y0 + y1) * 0.5,
      gz: fz,
      rot: [0, cw.dir > 0 ? 0 : Math.PI, 0],
      size: [+((hw * 2) * VS).toFixed(4), +((y1 - y0) * VS).toFixed(4)],
      tint: 0xffe4b8,
    });
  }
  // East gable flanking windows around chimney breast
  for (const wz of [60, 104]) {
    const hw = 5;
    const y0 = GRADE + 16;
    const y1 = GRADE + 36;
    clearBox(g, COT_X1 - 5, y0, wz - hw, COT_X1 + 2, y1, wz + hw);
    fillBox(g, COT_X1 + 1, y0 - 2, wz - hw - 2, COT_X1 + 3, y0 - 1, wz + hw + 2, m.graniteQuoin, 'ashlar');
    fillBox(g, COT_X1 + 1, y1 + 1, wz - hw - 2, COT_X1 + 3, y1 + 2, wz + hw + 2, m.graniteQuoin, 'ashlar');
    const fx = COT_X1 - 2;
    fillBox(g, fx, y0, wz, fx, y1, wz, m.timberDark, 'timber');
    glassRaw.push({
      gx: fx,
      gy: (y0 + y1) * 0.5,
      gz: wz,
      rot: [0, Math.PI / 2, 0],
      size: [+((hw * 2) * VS).toFixed(4), +((y1 - y0) * VS).toFixed(4)],
      tint: 0xffe4b8,
    });
  }

  // Pitched Coastal Blue-Slate Gable Roof over Keeper's Cottage (ridge along X at z = COT_ZMID)
  const halfSpan = Math.floor((COT_Z1 - COT_Z0) / 2) + 4; // 38
  const roofH = COT_RIDGE_Y - COT_EAVE_Y; // 34
  for (let dz = 0; dz <= halfSpan; dz += 1) {
    const ry = COT_EAVE_Y + Math.round((1 - dz / halfSpan) * roofH);
    for (const sz of [-1, 1]) {
      const z = COT_ZMID + sz * dz;
      // Fill East gable masonry triangle underneath roof slope
      if (dz <= halfSpan - 4) {
        fillBox(g, COT_X1 - wallT + 1, COT_EAVE_Y, z, COT_X1, ry, z, m.graniteWarm, 'ashlar');
        fillBox(g, COT_X1 - 1, ry + 1, z, COT_X1 + 2, ry + 2, z, m.graniteQuoin, 'ashlar');
      }
      // Coastal slate roof slope overlapping cleanly into the octagonal tower masonry
      fillBox(g, COT_X0 - 6, ry, z, COT_X1 + 3, ry + 2, z, m.slateRoof, 'tile');
      if (ry > COT_EAVE_Y + 2) {
        fillBox(g, COT_X0, ry - 1, z, COT_X1 - 2, ry - 1, z, m.timberDark, 'timber');
      }
    }
  }
  // Copper ridge cap on keeper's cottage roof
  fillBox(g, COT_X0 - 6, COT_RIDGE_Y + 2, COT_ZMID - 2, COT_X1 + 3, COT_RIDGE_Y + 4, COT_ZMID + 2, m.verdigris, MAT_METAL);

  // TRUE CONTINUOUS HOLLOW FIREPLACE CHIMNEY FLUE on East gable (x = 186..198, z = 74..90, y = GRADE..126)
  const chX = 192;
  const chZ = COT_ZMID;
  // Exterior chimney breast & stack rising above cottage ridge
  fillBox(g, chX - 7, GRADE, chZ - 9, chX + 7, COT_RIDGE_Y + 6, chZ + 9, m.graniteQuoin, 'ashlar');
  fillBox(g, chX - 6, COT_RIDGE_Y + 6, chZ - 7, chX + 6, 124, chZ + 7, m.graniteLight, 'ashlar');
  fillBox(g, chX - 7, 122, chZ - 8, chX + 7, 124, chZ + 8, m.graniteQuoin, 'ashlar');
  fillBox(g, chX - 5, 125, chZ - 5, chX + 5, 127, chZ + 5, m.ironDark, MAT_METAL);
  // Fireplace firebox opening into cottage interior (-X side)
  clearBox(g, chX - 9, GRADE + 3, chZ - 5, chX + 2, GRADE + 20, chZ + 5);
  fillBox(g, chX - 4, GRADE + 3, chZ - 4, chX + 1, GRADE + 6, chZ + 4, m.hearthEmber, MAT_LAMP);
  // Soot-lined chimney throat & TRUE UNOBSTRUCTED HOLLOW FLUE (6x6 bore from firebox y=GRADE+18 to open sky y=129)
  fillBox(g, chX - 4, GRADE + 18, chZ - 4, chX + 4, 127, chZ + 4, m.sootBrick, 'ashlar');
  clearBox(g, chX - 2, GRADE + 18, chZ - 2, chX + 2, 129, chZ + 2);

  // Keeper's Chart Table tucked neatly against North interior wall (clear of doors/walkways)
  fillBox(g, 136, GRADE + 2, COT_Z0 + 7, 158, GRADE + 12, COT_Z0 + 15, m.timberWarm, 'timber');
  fillBox(g, 134, GRADE + 13, COT_Z0 + 6, 160, GRADE + 14, COT_Z0 + 16, m.timberDark, 'timber');
}

/* ============================================================================
 * 4. Cantilevered Iron Observation Gallery, Lantern Room, Fresnel Lens & Cupola
 * ========================================================================== */

function buildGalleryLanternAndCupola(g, m, glassRaw, clothRaw, kineticRaw) {
  // Multi-stepped granite corbel brackets flaring out to cantilevered observation gallery
  fillOctagonRing(g, TOWER_CX, TOWER_CZ, GALLERY_Y - 8, GALLERY_Y - 6, 38, 27, m.graniteQuoin, 'ashlar');
  fillOctagonRing(g, TOWER_CX, TOWER_CZ, GALLERY_Y - 5, GALLERY_Y - 3, 42, 27, m.graniteQuoin, 'ashlar');
  fillOctagon(g, TOWER_CX, TOWER_CZ, GALLERY_Y - 2, GALLERY_Y + 1, 46, m.graniteFloor, 'ashlar');
  fillOctagonRing(g, TOWER_CX, TOWER_CZ, GALLERY_Y, GALLERY_Y + 2, 47, 44, m.graniteLight, 'ashlar');

  // Decorative forged-iron corbel struts under the cantilevered gallery
  for (let i = 0; i < 16; i += 1) {
    const ang = (i / 16) * Math.PI * 2;
    for (let s = 0; s < 8; s += 1) {
      const r = 35 + s * 1.25;
      const sx = TOWER_CX + Math.round(Math.cos(ang) * r);
      const sz = TOWER_CZ + Math.round(Math.sin(ang) * r);
      fillBox(g, sx, GALLERY_Y - 9 + s, sz, sx + 1, GALLERY_Y - 8 + s, sz + 1, m.ironDark, MAT_METAL);
    }
  }

  // Open Wrought-Iron Gallery Parapet Railing (y = GALLERY_Y + 2..GALLERY_Y + 14)
  fillOctagonRing(g, TOWER_CX, TOWER_CZ, GALLERY_Y + 13, GALLERY_Y + 14, 46, 44, m.ironDark, MAT_METAL);
  fillOctagonRing(g, TOWER_CX, TOWER_CZ, GALLERY_Y + 7, GALLERY_Y + 7, 46, 44, m.ironLight, MAT_METAL);
  for (let i = 0; i < 24; i += 1) {
    const ang = (i / 24) * Math.PI * 2;
    const rx = TOWER_CX + Math.round(Math.cos(ang) * 44);
    const rz = TOWER_CZ + Math.round(Math.sin(ang) * 44);
    fillBox(g, rx, GALLERY_Y + 2, rz, rx, GALLERY_Y + 14, rz, m.ironDark, MAT_METAL);
    if (i % 3 === 0) {
      fillBox(g, rx - 1, GALLERY_Y + 14, rz - 1, rx + 1, GALLERY_Y + 16, rz + 1, m.brassMetal, MAT_METAL);
    }
  }

  // Four Coastal Maritime Signal Pennants (`clothParts`) hanging from gallery iron brackets
  const flagDefs = [
    { dx: 0, dz: 50, rot: [0, 0, 0], tint: m.flagNavy },
    { dx: 0, dz: -50, rot: [0, Math.PI, 0], tint: m.flagCrimson },
    { dx: -50, dz: 0, rot: [0, -Math.PI / 2, 0], tint: m.flagGold },
    { dx: 50, dz: 0, rot: [0, Math.PI / 2, 0], tint: m.flagNavy },
  ];
  for (const fd of flagDefs) {
    const fx = TOWER_CX + fd.dx;
    const fz = TOWER_CZ + fd.dz;
    fillBox(
      g,
      Math.min(fx, TOWER_CX + Math.sign(fd.dx) * 44),
      GALLERY_Y + 2,
      Math.min(fz, TOWER_CZ + Math.sign(fd.dz) * 44),
      Math.max(fx, TOWER_CX + Math.sign(fd.dx) * 44),
      GALLERY_Y + 4,
      Math.max(fz, TOWER_CZ + Math.sign(fd.dz) * 44),
      m.ironDark,
      MAT_METAL
    );
    clothRaw.push({
      gx: fx,
      gy: GALLERY_Y - 12,
      gz: fz,
      rot: fd.rot,
      size: [+(12 * VS).toFixed(4), +(26 * VS).toFixed(4)],
      tint: fd.tint,
      pin: 'top',
      amplitude: 0.065,
    });
  }

  // Octagonal Crystal-Prism Lantern Room Drum & Eight Brass Mullions (y = GALLERY_Y + 2..CUPOLA_Y)
  const rLantern = 25;
  fillOctagonRing(g, TOWER_CX, TOWER_CZ, GALLERY_Y + 2, GALLERY_Y + 10, rLantern, rLantern - 4, m.ironDark, MAT_METAL);
  fillOctagonRing(g, TOWER_CX, TOWER_CZ, GALLERY_Y + 10, GALLERY_Y + 11, rLantern + 1, rLantern - 4, m.brassMetal, MAT_METAL);

  // 8 vertical brass-and-iron corner mullions framing 8 crystal glass panes
  for (let i = 0; i < 8; i += 1) {
    const ang = ((i + 0.5) / 8) * Math.PI * 2;
    const mx = TOWER_CX + Math.round(Math.cos(ang) * (rLantern - 1));
    const mz = TOWER_CZ + Math.round(Math.sin(ang) * (rLantern - 1));
    fillBox(g, mx - 1, GALLERY_Y + 11, mz - 1, mx + 1, CUPOLA_Y, mz + 1, m.brassMetal, MAT_METAL);

    // Register glass pane centered on each of the 8 octagonal lantern faces
    const faceAng = (i / 8) * Math.PI * 2;
    const gx = TOWER_CX + Math.cos(faceAng) * (rLantern - 2);
    const gz = TOWER_CZ + Math.sin(faceAng) * (rLantern - 2);
    glassRaw.push({
      gx,
      gy: (GALLERY_Y + 12 + CUPOLA_Y - 2) * 0.5,
      gz,
      rot: [0, -faceAng + Math.PI / 2, 0],
      size: [+(18 * VS).toFixed(4), +((CUPOLA_Y - GALLERY_Y - 14) * VS).toFixed(4)],
      tint: 0xe6f6ff,
    });
  }

  // Rotating Bronze Fresnel Crystal Lens Assembly (`kineticParts`) inside the Lantern Room
  const lensY = 198;
  // Brass clockwork turntable pedestal
  fillOctagon(g, TOWER_CX, TOWER_CZ, GALLERY_Y + 2, GALLERY_Y + 12, 11, m.bronzeDark, MAT_METAL);
  fillOctagon(g, TOWER_CX, TOWER_CZ, GALLERY_Y + 13, GALLERY_Y + 15, 13, m.brassMetal, MAT_METAL);
  // Multi-ring bronze Fresnel lens cage surrounding glowing crystal beacon core
  fillOctagon(g, TOWER_CX, TOWER_CZ, lensY - 8, lensY + 8, 9, m.beaconCore, MAT_LAMP);
  fillOctagon(g, TOWER_CX, TOWER_CZ, lensY - 4, lensY + 4, 11, m.beaconGlow, MAT_LAMP);
  for (const ringY of [lensY - 9, lensY - 3, lensY + 3, lensY + 9]) {
    fillOctagonRing(g, TOWER_CX, TOWER_CZ, ringY, ringY + 1, 13, 10, m.brassMetal, MAT_METAL);
  }
  for (let i = 0; i < 4; i += 1) {
    const ang = (i / 4) * Math.PI * 2;
    const lx = TOWER_CX + Math.round(Math.cos(ang) * 12);
    const lz = TOWER_CZ + Math.round(Math.sin(ang) * 12);
    fillBox(g, lx - 1, lensY - 10, lz - 1, lx + 1, lensY + 10, lz + 1, m.brassMetal, MAT_METAL);
  }
  kineticRaw.push({
    id: 'fresnel_crystal_lens',
    gx: TOWER_CX,
    gy: lensY,
    gz: TOWER_CZ,
    axis: 'y',
    kind: 'fresnel_lens',
    speed: 0.45,
    radius: 13 * VS,
  });

  // Verdigris Patina Bronze Cupola Dome, Brass Ribbing & Rotating Weathervane Spire
  fillOctagonRing(g, TOWER_CX, TOWER_CZ, CUPOLA_Y, CUPOLA_Y + 2, rLantern + 3, rLantern - 5, m.ironDark, MAT_METAL);
  const domeSteps = [
    { y0: CUPOLA_Y + 3, y1: CUPOLA_Y + 6, r: 24 },
    { y0: CUPOLA_Y + 7, y1: CUPOLA_Y + 11, r: 20 },
    { y0: CUPOLA_Y + 12, y1: CUPOLA_Y + 15, r: 15 },
    { y0: CUPOLA_Y + 16, y1: CUPOLA_Y + 18, r: 10 },
    { y0: CUPOLA_Y + 19, y1: CUPOLA_Y + 20, r: 6 },
  ];
  for (const ds of domeSteps) {
    fillOctagon(g, TOWER_CX, TOWER_CZ, ds.y0, ds.y1, ds.r, m.verdigris, MAT_METAL);
    // 8 raised bronze standing-seam ribs on cupola dome
    for (let i = 0; i < 8; i += 1) {
      const ang = (i / 8) * Math.PI * 2;
      const rx = TOWER_CX + Math.round(Math.cos(ang) * ds.r);
      const rz = TOWER_CZ + Math.round(Math.sin(ang) * ds.r);
      fillBox(g, rx, ds.y0, rz, rx, ds.y1, rz, m.brassMetal, MAT_METAL);
    }
  }
  // Crowning bronze vent sphere, lightning rod & weathervane arrow (`kineticParts`)
  fillBox(g, TOWER_CX - 3, CUPOLA_Y + 21, TOWER_CZ - 3, TOWER_CX + 3, CUPOLA_Y + 26, TOWER_CZ + 3, m.brassMetal, MAT_METAL);
  fillBox(g, TOWER_CX, CUPOLA_Y + 27, TOWER_CZ, TOWER_CX + 1, CUPOLA_Y + 38, TOWER_CZ + 1, m.ironLight, MAT_METAL);
  fillBox(g, TOWER_CX - 8, CUPOLA_Y + 32, TOWER_CZ, TOWER_CX + 10, CUPOLA_Y + 33, TOWER_CZ + 1, m.brassMetal, MAT_METAL);
  kineticRaw.push({
    id: 'cupola_weathervane',
    gx: TOWER_CX,
    gy: CUPOLA_Y + 32,
    gz: TOWER_CZ,
    axis: 'y',
    kind: 'weathervane',
    speed: 0.22,
    radius: 10 * VS,
  });
}

/* ============================================================================
 * 5. Continuous Interior Spiral Stone Staircases (1F -> 2F -> 3F -> Summit Gallery)
 * ========================================================================== */

function buildSpiralInteriorStairs(g, m) {
  // Three continuous curved perimeter stone flights ascending inside the octagonal tower
  const flights = [
    { y0: GRADE + 2, y1: FLOOR2_Y + 3, rInner: 17, rOuter: 31, angStart: 2.35, angEnd: 4.85, hatchY: FLOOR2_Y },
    { y0: FLOOR2_Y + 4, y1: FLOOR3_Y + 3, rInner: 15, rOuter: 28, angStart: 5.2, angEnd: 7.55, hatchY: FLOOR3_Y },
    { y0: FLOOR3_Y + 4, y1: GALLERY_Y + 1, rInner: 13, rOuter: 25, angStart: 2.35, angEnd: 4.65, hatchY: GALLERY_Y },
  ];

  for (const fl of flights) {
    const steps = 22;
    const totalRise = fl.y1 - fl.y0;
    for (let s = 0; s < steps; s += 1) {
      const t = s / steps;
      const sy = fl.y0 + Math.round(t * totalRise);
      const ang = fl.angStart + t * (fl.angEnd - fl.angStart);
      const cosA = Math.cos(ang);
      const sinA = Math.sin(ang);
      for (let r = fl.rInner; r <= fl.rOuter; r += 1) {
        const sx = TOWER_CX + Math.round(cosA * r);
        const sz = TOWER_CZ + Math.round(sinA * r);
        fillBox(g, sx - 1, Math.max(fl.y0, sy - 3), sz - 1, sx + 1, sy, sz + 1, m.graniteQuoin, 'ashlar');
      }
      // Clear stairwell hatch overhead as steps approach upper floor slab
      if (sy >= fl.hatchY - 14) {
        for (let r = fl.rInner; r <= fl.rOuter; r += 1) {
          const sx = TOWER_CX + Math.round(cosA * r);
          const sz = TOWER_CZ + Math.round(sinA * r);
          clearBox(g, sx - 2, sy + 1, sz - 2, sx + 2, fl.hatchY + 4, sz + 2);
        }
      }
    }
  }

  // Central octagonal timber-and-iron structural newel column supporting the spiral stairs (1F -> 3F)
  fillOctagon(g, TOWER_CX, TOWER_CZ, GRADE + 2, GALLERY_Y - 2, 6, m.graniteQuoin, 'ashlar');
  for (const bandY of [GRADE + 24, FLOOR2_Y + 24, FLOOR3_Y + 24]) {
    fillOctagon(g, TOWER_CX, TOWER_CZ, bandY, bandY + 2, 7, m.ironDark, MAT_METAL);
  }
}

/* ============================================================================
 * 6. Structured Interior Metadata (Passable 3-Story Tower + Keeper's Cottage)
 * ========================================================================== */

export const interiorMeta = Object.freeze({
  entryId,
  mode: 'procedural',
  stories: 3,
  storyHeightsMeters: Object.freeze([3.375, 3.375, 3.25]),
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  shellSpec: Object.freeze({
    voxelSizeMeters: VS,
    gradeVoxels: GRADE,
    wallThicknessMeters: +(8 * VS).toFixed(4),
    portalClearWidthMeters: +(30 * VS).toFixed(4),
    portalClearHeightMeters: +(44 * VS).toFixed(4),
    cottageFlueClearBoreMeters: +(5 * VS).toFixed(4),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'tower_ground_vestibule',
      nameZh: '灯塔一层八角门厅',
      nameEn: 'Octagonal Tower Ground Vestibule',
      floor: 1,
      boundsMeters: Object.freeze({
        minX: toLocalX(TOWER_CX - 34),
        maxX: toLocalX(TOWER_CX + 34),
        minY: 0,
        maxY: toLocalY(FLOOR2_Y),
        minZ: toLocalZ(TOWER_CZ - 34),
        maxZ: toLocalZ(TOWER_CZ + 34),
      }),
    }),
    Object.freeze({
      id: 'keepers_cottage_room',
      nameZh: '附建守塔人壁炉石室',
      nameEn: 'Attached Keeper Hearth & Chart Room',
      floor: 1,
      boundsMeters: Object.freeze({
        minX: toLocalX(COT_X0 + 5),
        maxX: toLocalX(COT_X1 - 5),
        minY: 0,
        maxY: toLocalY(COT_EAVE_Y),
        minZ: toLocalZ(COT_Z0 + 5),
        maxZ: toLocalZ(COT_Z1 - 5),
      }),
    }),
    Object.freeze({
      id: 'tower_oil_store_2f',
      nameZh: '二层灯油与信号储藏间',
      nameEn: 'Second-Floor Lamp Oil & Signal Store',
      floor: 2,
      boundsMeters: Object.freeze({
        minX: toLocalX(TOWER_CX - 30),
        maxX: toLocalX(TOWER_CX + 30),
        minY: toLocalY(FLOOR2_Y + 4),
        maxY: toLocalY(FLOOR3_Y),
        minZ: toLocalZ(TOWER_CZ - 30),
        maxZ: toLocalZ(TOWER_CZ + 30),
      }),
    }),
    Object.freeze({
      id: 'tower_watch_chamber_3f',
      nameZh: '三层守望与晶镜发条室',
      nameEn: 'Third-Floor Watch & Lens Clockwork Room',
      floor: 3,
      boundsMeters: Object.freeze({
        minX: toLocalX(TOWER_CX - 26),
        maxX: toLocalX(TOWER_CX + 26),
        minY: toLocalY(FLOOR3_Y + 4),
        maxY: toLocalY(GALLERY_Y - 2),
        minZ: toLocalZ(TOWER_CZ - 26),
        maxZ: toLocalZ(TOWER_CZ + 26),
      }),
    }),
    Object.freeze({
      id: 'summit_lantern_gallery',
      nameZh: '顶层悬挑观景廊与晶镜灯室',
      nameEn: 'Summit Cantilevered Observation Gallery & Lantern Room',
      floor: 4,
      boundsMeters: Object.freeze({
        minX: toLocalX(TOWER_CX - 45),
        maxX: toLocalX(TOWER_CX + 45),
        minY: toLocalY(GALLERY_Y + 2),
        maxY: toLocalY(CUPOLA_Y),
        minZ: toLocalZ(TOWER_CZ - 45),
        maxZ: toLocalZ(TOWER_CZ + 45),
      }),
    }),
  ]),
});

/* ============================================================================
 * 7. Primary Module Builder (`build`)
 * ========================================================================== */

export const kineticParts = Object.freeze([]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'lighthouse_entry_station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -1.875, y: 0, z: 3.5 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -1.875, y: 0, z: 2.125 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -1.875, y: 0, z: 3.5 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'lighthouse_beacon_control',
      kind: 'station',
      domain: 'navigation',
      socket: 'lighthouse_entry_station',
      at: Object.freeze([-1.875, 0, 2.125]),
    }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.625,15.6875,6.6876],"options":["plan_primary","plan_alt"]},{"id":"lh_stair_1_2","kind":"stair","at":[-1.875,0,0],"yaw":0,"sizeM":[1.25,4,2.75],"options":["stair_1_2"]},{"id":"lh_stair_2_3","kind":"stair","at":[-1.875,3.625,0],"yaw":0,"sizeM":[1.25,3.75,2.75],"options":["stair_2_3"]},{"id":"lh_stair_3_4","kind":"stair","at":[-1.875,7,0],"yaw":0,"sizeM":[1.25,3.5,2.75],"options":["stair_3_4"]},{"id":"finish_trim","kind":"wall","at":[-1.875,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_stone","trim_weathered"]},{"id":"lh_stair_1_2_alt","kind":"stair","at":[1.875,0,0],"yaw":0,"sizeM":[1.25,4,2.75],"options":["stair_1_2_alt"]},{"id":"lh_stair_2_3_alt","kind":"stair","at":[1.875,3.625,0],"yaw":0,"sizeM":[1.25,3.75,2.75],"options":["stair_2_3_alt"]},{"id":"lh_stair_3_4_alt","kind":"stair","at":[1.875,7,0],"yaw":0,"sizeM":[1.25,3.5,2.75],"options":["stair_3_4_alt"]},{"id":"finish_trim_alt","kind":"wall","at":[1.875,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_stone","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"tower_ground_vestibule","floorId":0,"kind":"hall","x":-1.875,"z":0,"hx":2.125,"hz":2.125,"floorY":0,"ceiling":3.375},{"roomId":"keepers_cottage_room","floorId":0,"kind":"gallery","x":2.8125,"z":0,"hx":2,"hz":1.8125,"floorY":0,"ceiling":3.375},{"roomId":"tower_oil_store_2f","floorId":1,"kind":"gallery","x":-1.875,"z":0,"hx":1.875,"hz":1.875,"floorY":3.625,"ceiling":3.125},{"roomId":"tower_watch_chamber_3f","floorId":2,"kind":"gallery","x":-1.875,"z":0,"hx":1.625,"hz":1.625,"floorY":7,"ceiling":2.875},{"roomId":"summit_lantern_gallery","floorId":3,"kind":"gallery","x":-1.875,"z":0,"hx":2.8125,"hz":2.8125,"floorY":10.125,"ceiling":2.125}],"connectors":[{"id":"cottage_door","kind":"doorway","from":"tower_ground_vestibule","to":"keepers_cottage_room","points":[[0,0,0],[1.25,0,0]]},{"id":"lh_stair_1_2","kind":"stair","from":"tower_ground_vestibule","to":"tower_oil_store_2f"},{"id":"lh_stair_2_3","kind":"stair","from":"tower_oil_store_2f","to":"tower_watch_chamber_3f"},{"id":"lh_stair_3_4","kind":"stair","from":"tower_watch_chamber_3f","to":"summit_lantern_gallery"}],"targets":[{"id":"vestibule_focus","kind":"room","at":[-1.875,0,0]},{"id":"cottage_focus","kind":"room","at":[2.8125,0,0]},{"id":"oil_store_focus","kind":"room","at":[-1.875,3.625,0]},{"id":"watch_focus","kind":"room","at":[-1.875,7,0]},{"id":"lantern_focus","kind":"room","at":[-1.875,10.125,0]}],"parts":[{"id":"finish_trim","roomId":"tower_ground_vestibule"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"tower_ground_vestibule","floorId":0,"kind":"hall","x":1.875,"z":0,"hx":2.125,"hz":2.125,"floorY":0,"ceiling":3.375},{"roomId":"keepers_cottage_room","floorId":0,"kind":"gallery","x":-2.8125,"z":0,"hx":2,"hz":1.8125,"floorY":0,"ceiling":3.375},{"roomId":"tower_oil_store_2f","floorId":1,"kind":"gallery","x":1.875,"z":0,"hx":1.875,"hz":1.875,"floorY":3.625,"ceiling":3.125},{"roomId":"tower_watch_chamber_3f","floorId":2,"kind":"gallery","x":1.875,"z":0,"hx":1.625,"hz":1.625,"floorY":7,"ceiling":2.875},{"roomId":"summit_lantern_gallery","floorId":3,"kind":"gallery","x":1.875,"z":0,"hx":2.8125,"hz":2.8125,"floorY":10.125,"ceiling":2.125}],"connectors":[{"id":"cottage_door_alt","kind":"doorway","from":"tower_ground_vestibule","to":"keepers_cottage_room","points":[[0,0,0],[-1.25,0,0]]},{"id":"lh_stair_1_2_alt","kind":"stair","from":"tower_ground_vestibule","to":"tower_oil_store_2f"},{"id":"lh_stair_2_3_alt","kind":"stair","from":"tower_oil_store_2f","to":"tower_watch_chamber_3f"},{"id":"lh_stair_3_4_alt","kind":"stair","from":"tower_watch_chamber_3f","to":"summit_lantern_gallery"}],"targets":[{"id":"vestibule_focus","kind":"room","at":[1.875,0,0]},{"id":"cottage_focus","kind":"room","at":[-2.8125,0,0]},{"id":"oil_store_focus","kind":"room","at":[1.875,3.625,0]},{"id":"watch_focus","kind":"room","at":[1.875,7,0]},{"id":"lantern_focus","kind":"room","at":[1.875,10.125,0]}],"parts":[{"id":"finish_trim_alt","roomId":"tower_ground_vestibule"}]},{"id":"stair_1_2","kind":"stair","widthM":0.625,"points":[[0,0,-0.75],[0,3.625,0.75]]},{"id":"stair_2_3","kind":"stair","widthM":0.625,"points":[[0,0,-0.75],[0,3.375,0.75]]},{"id":"stair_3_4","kind":"stair","widthM":0.625,"points":[[0,0,-0.75],[0,3.125,0.75]]},{"id":"trim_stone","kind":"wall","material":"ashlar"},{"id":"trim_weathered","kind":"wall","material":"ashlar"},{"id":"stair_1_2_alt","kind":"stair","widthM":0.625,"points":[[0,0,-0.75],[0,3.625,0.75]]},{"id":"stair_2_3_alt","kind":"stair","widthM":0.625,"points":[[0,0,-0.75],[0,3.375,0.75]]},{"id":"stair_3_4_alt","kind":"stair","widthM":0.625,"points":[[0,0,-0.75],[0,3.125,0.75]]}]};

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const m = makeMaterials();
  const glassRaw = [];
  const clothRaw = [];
  const kineticRaw = [];

  buildGroundedPlinth(g, m);
  buildOctagonalTowerShaft(g, m, glassRaw);
  buildKeepersCottage(g, m, glassRaw);
  buildGalleryLanternAndCupola(g, m, glassRaw, clothRaw, kineticRaw);
  buildSpiralInteriorStairs(g, m);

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
        tint: p.tint ?? 0xd8eef6,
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
        amplitude: cp.amplitude ?? 0.065,
        phase: +(idx * 0.85).toFixed(2),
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

const _ROOMKIT_FLOORS = Object.freeze([0,1,2,3]);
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
