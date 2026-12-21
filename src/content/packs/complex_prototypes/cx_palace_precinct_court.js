/**
 * @file src/content/packs/complex_prototypes/cx_palace_precinct_court.js
 * Palace Precinct Ceremonial Court Axis Bay (Skill 19 complex architecture prototype).
 * 8m x 4m x 8m processional courtyard module: grounded imperial stone paving with
 * central carved relief way and flanking herringbone bluestone slabs (bufMinY = 0),
 * 5.6m clear north-south processional avenue (+Z / -Z portals), stepped white-marble
 * and sandstone flanking plinths with lotus newel posts and relief balustrades,
 * midpoint ceremonial bronze tripods (unlit), and four 4.0m tall bronze standard
 * pillars with hanging brocade pennants and cold pierced lantern finials.
 * Builds 3 true resolution LODs (0.10m / 0.20m / 0.25m).
 */

import { grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';
import { buildCraftAssetHandle } from '../../../core/VoxelCraftKernel.js';
import { wallFrame, steppedPier } from '../../../core/ArchitecturalRelief.js';

const MODULE_ID = 'cx_palace_precinct_court';

const COMPLEX_META = Object.freeze({
  planId: 'palace_precinct',
  revision: 1,
  moduleId: 'court',
  interfaceId: 'court',
  sizeM: Object.freeze([8, 4, 8]),
  portals: Object.freeze([
    Object.freeze({
      face: '+Z',
      centerM: Object.freeze([0, 1.5, 4]),
      widthM: 5.6,
      heightM: 3.4,
      role: 'processional_axis',
    }),
    Object.freeze({
      face: '-Z',
      centerM: Object.freeze([0, 1.5, -4]),
      widthM: 5.6,
      heightM: 3.4,
      role: 'processional_axis',
    }),
  ]),
  walkSurfaces: Object.freeze(['ceremonial_court_paving']),
});

function createMapper(g, vs) {
  const gx = (mx) => Math.max(0, Math.min(g.dimX - 1, Math.round((mx + 4.0) / vs)));
  const gy = (my) => Math.max(0, Math.min(g.dimY - 1, Math.round(my / vs)));
  const gz = (mz) => Math.max(0, Math.min(g.dimZ - 1, Math.round((mz + 4.0) / vs)));

  const boxM = (x0, y0, z0, x1, y1, z1, col, mat = 1) => {
    g.box(gx(x0), gy(y0), gz(z0), gx(x1), gy(y1), gz(z1), col, mat);
  };
  const clearM = (x0, y0, z0, x1, y1, z1) => {
    g.clearBox(gx(x0), gy(y0), gz(z0), gx(x1), gy(y1), gz(z1));
  };
  return { gx, gy, gz, boxM, clearM };
}

function buildCeremonialPaving(g, m, vs, lod) {
  const subBase = paint('ashlar', 0x6f6c64);
  const marbleLight = paint('ashlar', 0xe7e1d5);
  const marbleWarm = paint('ashlar', 0xd6cab6);
  const sandCarved = paint('ashlar', 0xc5b293);
  const blueDark = paint('ashlar', 0x4b5560);
  const blueMid = paint('ashlar', 0x616d79);
  const blueLight = paint('ashlar', 0x7b858e);
  const jadeInlay = paint('glaze', 0x5c8578);
  const ochreTile = paint('glaze', 0xc8993b);
  const brassStud = paint('metal', 0xc49c48);

  // Full 8m x 8m grounded foundation slab (LOD0: 0..0.20m, LOD1: 0..0.20m, LOD2: 0..0.25m)
  const yTop = lod === 0 ? 1 : 0;
  g.box(0, 0, 0, g.dimX - 1, yTop, g.dimZ - 1, subBase, 1);

  const xStart = Math.max(0, Math.round(1.0 / vs));
  const xEnd = Math.min(g.dimX - 1, Math.round(7.0 / vs) - 1);
  const zStart = 0;
  const zEnd = g.dimZ - 1;

  for (let z = zStart; z <= zEnd; z += 1) {
    const mz = (z + 0.5) * vs - 4.0;
    for (let x = xStart; x <= xEnd; x += 1) {
      const mx = (x + 0.5) * vs - 4.0;
      const absX = Math.abs(mx);

      if (absX <= 1.25) {
        // Central imperial carved relief way (御路石)
        if (absX >= 1.05) {
          // Flanking marble curb border
          const zBand = Math.abs(Math.sin(mz * Math.PI * 0.5));
          const col = zBand > 0.88 ? ochreTile(x, yTop, z) : marbleLight(x, yTop, z);
          const mat = zBand > 0.88 ? 'glazed_ceramic' : 1;
          g.set(x, yTop, z, col, mat);
        } else {
          // Cloud-scroll and dragon-ridge geometric relief pattern
          const cellZ = ((mz + 4.0) % 2.0 + 2.0) % 2.0;
          const distCenter = Math.hypot(mx, cellZ - 1.0);
          const wave = Math.sin(mx * 5.0) * Math.cos(mz * 3.14);
          if (distCenter < 0.28) {
            g.set(x, yTop, z, ochreTile(x, yTop, z), 'glazed_ceramic');
          } else if (distCenter < 0.52) {
            g.set(x, yTop, z, jadeInlay(x, yTop, z), 'glazed_ceramic');
          } else if (Math.abs(cellZ - 1.0) > 0.86 || absX > 0.88) {
            g.set(x, yTop, z, sandCarved(x, yTop, z), 1);
          } else if (wave > 0.25) {
            g.set(x, yTop, z, marbleLight(x, yTop, z), 1);
          } else {
            g.set(x, yTop, z, marbleWarm(x, yTop, z), 1);
          }
        }
      } else if (absX <= 2.95) {
        // Flanking herringbone bluestone slabs (人字青石板)
        const u = Math.floor((mx + 4.0) / 0.45);
        const v = Math.floor((mz + 4.0) / 0.45);
        const diagA = ((u + v) % 4 + 4) % 4;
        const diagB = ((u - v) % 4 + 4) % 4;
        let col;
        if (absX > 2.75) {
          col = marbleWarm(x, yTop, z);
        } else if (diagA === 0 || diagB === 0) {
          col = blueDark(x, yTop, z);
        } else if ((u + v) % 2 === 0) {
          col = blueMid(x, yTop, z);
        } else {
          col = blueLight(x, yTop, z);
        }
        g.set(x, yTop, z, col, 1);
      }
    }
  }

  // Subtle flush brass corner pins along imperial relief way curbs (LOD0 & LOD1)
  if (lod <= 1) {
    const yPinM = yTop * vs;
    for (const zPin of [-3.0, -1.0, 1.0, 3.0]) {
      for (const s of [-1, 1]) {
        m.boxM(s * 1.15 - 0.06, yPinM, zPin - 0.06, s * 1.15 + 0.06, yPinM, zPin + 0.06, brassStud, 'hammered_brass');
      }
    }
  }
}

function buildFlankingBalustrades(g, m, lod) {
  const marbleWhite = paint('ashlar', 0xebe5da);
  const marbleShade = paint('ashlar', 0xd2c7b4);
  const sandstone = paint('ashlar', 0xc2ab87);
  const vermilion = paint('timber', 0x8f2c22);
  const glazedGold = paint('glaze', 0xd19f38);
  const glazedJade = paint('glaze', 0x4b7768);
  const brass = paint('metal', 0xc79e47);

  for (const side of [-1, 1]) {
    // Stepped Sumi-style stone plinth (须弥座) flush to outer edge X = ±4.0, Z = -4.0..+4.0
    const xInner = side > 0 ? 2.95 : -4.0;
    const xOuter = side > 0 ? 4.0 : -2.95;
    m.boxM(xInner, 0.0, -4.0, xOuter, 0.42, 4.0, marbleShade, 1);

    // Recessed sandstone waist band along inner face of plinth
    const xWaist = side > 0 ? 2.95 : -3.15;
    m.boxM(xWaist, 0.18, -3.9, xWaist + 0.2, 0.32, 3.9, sandstone, 1);

    // Upper marble platform cap
    const xCap0 = side > 0 ? 3.05 : -4.0;
    const xCap1 = side > 0 ? 4.0 : -3.05;
    m.boxM(xCap0, 0.42, -4.0, xCap1, 0.54, 4.0, marbleWhite, 1);

    // Outer low corridor dwarf wall with glazed imperial yellow coping tiles
    const xWall0 = side > 0 ? 3.68 : -4.0;
    const xWall1 = side > 0 ? 4.0 : -3.68;
    m.boxM(xWall0, 0.54, -4.0, xWall1, 0.96, 4.0, vermilion, 1);
    m.boxM(xWall0, 0.96, -4.0, xWall1, 1.12, 4.0, glazedGold, 'glazed_ceramic');

    // Continuous carved stone balustrade rails between posts (|X| ≈ 3.22..3.46)
    const xRail0 = side > 0 ? 3.22 : -3.46;
    const xRail1 = side > 0 ? 3.46 : -3.22;
    // Lower sill & upper handrail
    m.boxM(xRail0, 0.54, -3.9, xRail1, 0.7, 3.9, marbleWhite, 1);
    m.boxM(xRail0, 1.28, -3.9, xRail1, 1.44, 3.9, marbleWhite, 1);

    // Relief balustrade panels (栏板) with sandstone frames & celadon cloud medallions
    const panelSpans = [
      [-3.45, -2.85],
      [-2.05, -1.45],
      [-0.95, -0.45],
      [0.45, 0.95],
      [1.45, 2.05],
      [2.85, 3.45],
    ];
    for (const [z0, z1] of panelSpans) {
      m.boxM(xRail0 + 0.04, 0.7, z0, xRail1 - 0.04, 1.28, z1, sandstone, 1);
      if (lod <= 1) {
        const zMid = (z0 + z1) * 0.5;
        m.boxM(xRail0, 0.86, zMid - 0.14, xRail1, 1.12, zMid + 0.14, glazedJade, 'glazed_ceramic');
      }
    }

    // Carved marble newel posts (望柱) with lotus-bud finials
    const postZs = [-3.72, -1.2, 1.2, 3.72];
    for (const pz of postZs) {
      const px0 = side > 0 ? 3.16 : -3.52;
      const px1 = side > 0 ? 3.52 : -3.16;
      // Post shaft
      m.boxM(px0, 0.54, pz - 0.18, px1, 1.72, pz + 0.18, marbleWhite, 1);
      // Gilded brass collar band
      m.boxM(px0 - 0.02, 1.62, pz - 0.2, px1 + 0.02, 1.72, pz + 0.2, brass, 'hammered_brass');
      // Lotus-bud carved stone finial
      m.boxM(px0 + 0.05, 1.72, pz - 0.13, px1 - 0.05, 1.94, pz + 0.13, marbleShade, 1);
      m.boxM(px0 + 0.1, 1.94, pz - 0.08, px1 - 0.1, 2.08, pz + 0.08, marbleWhite, 1);
    }

    // Midpoint ceremonial bronze tripod urn (礼制青铜鼎, cold/unlit, no smoke) at Z = 0
    const ux0 = side > 0 ? 3.1 : -3.62;
    const ux1 = side > 0 ? 3.62 : -3.1;
    // Marble pedestal
    m.boxM(ux0, 0.54, -0.34, ux1, 0.88, 0.34, marbleWhite, 1);
    m.boxM(ux0 + 0.05, 0.88, -0.28, ux1 - 0.05, 0.96, 0.28, sandstone, 1);
    // Tripod legs & cauldron body
    const bronzeAged = paint('metal', 0x4f5c50);
    const bronzeGilt = paint('metal', 0xb88f3d);
    const cx = side * 3.36;
    m.boxM(cx - 0.18, 0.96, -0.18, cx - 0.06, 1.18, -0.06, bronzeAged, 'hammered_brass');
    m.boxM(cx + 0.06, 0.96, -0.18, cx + 0.18, 1.18, -0.06, bronzeAged, 'hammered_brass');
    m.boxM(cx - 0.06, 0.96, 0.06, cx + 0.06, 1.18, 0.18, bronzeAged, 'hammered_brass');
    // Urn belly and gilded shoulder band
    m.boxM(cx - 0.22, 1.14, -0.22, cx + 0.22, 1.48, 0.22, bronzeAged, 'hammered_brass');
    m.boxM(cx - 0.24, 1.38, -0.24, cx + 0.24, 1.46, 0.24, bronzeGilt, 'hammered_brass');
    // Side handles & domed bronze lid (closed, no flame or smoke)
    m.boxM(cx - 0.12, 1.46, -0.28, cx + 0.12, 1.62, -0.2, bronzeGilt, 'hammered_brass');
    m.boxM(cx - 0.12, 1.46, 0.2, cx + 0.12, 1.62, 0.28, bronzeGilt, 'hammered_brass');
    m.boxM(cx - 0.16, 1.48, -0.16, cx + 0.16, 1.64, 0.16, bronzeAged, 'hammered_brass');
    m.boxM(cx - 0.07, 1.64, -0.07, cx + 0.07, 1.76, 0.07, bronzeGilt, 'hammered_brass');
  }
}

function buildCeremonialPillars(g, m, lod) {
  const marbleBase = paint('ashlar', 0xe6dfd3);
  const sandTrim = paint('ashlar', 0xc3ad8a);
  const bronzeDark = paint('metal', 0x4a574d);
  const bronzeMid = paint('metal', 0x626f5e);
  const brassBright = paint('metal', 0xd1a74b);
  const lacquerRed = paint('timber', 0x8d271e);
  const silkCrimson = paint('silk', 0xa22422);
  const silkGold = paint('silk', 0xd9ae48);
  const silkIndigo = paint('silk', 0x264463);
  const glazedJade = paint('glaze', 0x5c8c7c);
  const glazedAmber = paint('glaze', 0xcf9c3a);

  const pillarZs = [-2.45, 2.45];

  for (const side of [-1, 1]) {
    const cx = side * 3.45;
    for (const cz of pillarZs) {
      // Stepped carved marble drum pedestal (Y = 0.54..1.18m)
      m.boxM(cx - 0.36, 0.54, cz - 0.36, cx + 0.36, 0.86, cz + 0.36, marbleBase, 1);
      m.boxM(cx - 0.3, 0.86, cz - 0.3, cx + 0.3, 1.06, cz + 0.3, sandTrim, 1);
      m.boxM(cx - 0.26, 1.06, cz - 0.26, cx + 0.26, 1.22, cz + 0.26, bronzeDark, 'hammered_brass');

      // Bronze pillar shaft (Y = 1.22..3.42m) with vermilion sleeve and gilded collar rings
      m.boxM(cx - 0.16, 1.22, cz - 0.16, cx + 0.16, 1.85, cz + 0.16, bronzeMid, 'hammered_brass');
      m.boxM(cx - 0.18, 1.85, cz - 0.18, cx + 0.18, 1.98, cz + 0.18, brassBright, 'hammered_brass');
      m.boxM(cx - 0.14, 1.98, cz - 0.14, cx + 0.14, 2.85, cz + 0.14, lacquerRed, 1);
      m.boxM(cx - 0.18, 2.85, cz - 0.18, cx + 0.18, 2.98, cz + 0.18, brassBright, 'hammered_brass');
      m.boxM(cx - 0.14, 2.98, cz - 0.14, cx + 0.14, 3.42, cz + 0.14, bronzeDark, 'hammered_brass');

      // Horizontal bronze standard cross-arm oriented along Z (stays outside |X| >= 3.1m)
      const zSign = cz > 0 ? -1 : 1;
      const zArm0 = Math.min(cz - 0.24, cz + zSign * 0.78);
      const zArm1 = Math.max(cz + 0.24, cz + zSign * 0.78);
      m.boxM(cx - 0.08, 3.14, zArm0, cx + 0.08, 3.26, zArm1, brassBright, 'hammered_brass');

      // Hanging ceremonial brocade pennant (Y = 1.65..3.14m, crimson + gold trim + indigo tail)
      const zBan0 = Math.min(cz + zSign * 0.22, cz + zSign * 0.66);
      const zBan1 = Math.max(cz + zSign * 0.22, cz + zSign * 0.66);
      m.boxM(cx - 0.06, 2.02, zBan0, cx + 0.06, 3.14, zBan1, silkCrimson, 1);
      // Gold embroidered border stripe and central medallion
      m.boxM(cx - 0.07, 2.98, zBan0, cx + 0.07, 3.12, zBan1, silkGold, 1);
      m.boxM(cx - 0.07, 2.02, zBan0, cx + 0.07, 2.14, zBan1, silkGold, 1);
      if (lod <= 1) {
        const zBmid = (zBan0 + zBan1) * 0.5;
        m.boxM(cx - 0.08, 2.42, zBmid - 0.1, cx + 0.08, 2.72, zBmid + 0.1, silkGold, 1);
      }
      // Swallowtail indigo ribbon bottom
      m.boxM(cx - 0.05, 1.68, zBan0 + 0.06, cx + 0.05, 2.02, zBan1 - 0.06, silkIndigo, 1);

      // Cold pierced bronze lantern crown & gilded spire reaching exactly Y = 4.0m (no flame!)
      m.boxM(cx - 0.26, 3.38, cz - 0.26, cx + 0.26, 3.5, cz + 0.26, bronzeDark, 'hammered_brass');
      // Jade & amber glazed stone lantern panels (non-emissive)
      m.boxM(cx - 0.2, 3.5, cz - 0.2, cx + 0.2, 3.74, cz + 0.2, glazedJade, 'glazed_ceramic');
      if (lod <= 1) {
        m.boxM(cx - 0.22, 3.54, cz - 0.08, cx + 0.22, 3.7, cz + 0.08, glazedAmber, 'glazed_ceramic');
        m.boxM(cx - 0.08, 3.54, cz - 0.22, cx + 0.08, 3.7, cz + 0.22, glazedAmber, 'glazed_ceramic');
      }
      // Corner bronze mullions
      for (const sx of [-1, 1]) {
        for (const sz of [-1, 1]) {
          m.boxM(
            cx + sx * 0.18 - 0.04,
            3.48,
            cz + sz * 0.18 - 0.04,
            cx + sx * 0.18 + 0.04,
            3.78,
            cz + sz * 0.18 + 0.04,
            bronzeDark,
            'hammered_brass',
          );
        }
      }
      // Eave cap and lotus finial spire touching Y = 4.0m exactly
      m.boxM(cx - 0.3, 3.74, cz - 0.3, cx + 0.3, 3.84, cz + 0.3, brassBright, 'hammered_brass');
      m.boxM(cx - 0.16, 3.84, cz - 0.16, cx + 0.16, 3.92, cz + 0.16, bronzeDark, 'hammered_brass');
      m.boxM(cx - 0.08, 3.92, cz - 0.08, cx + 0.08, 4.0, cz + 0.08, brassBright, 'hammered_brass');
    }
  }
}

function buildCourtLod2(g) {
  // Lean 0.25m (32x16x32) far-LOD silhouette: flat-shaded bands preserve silhouette,
  // 4.0m bronze standard pillars, flanking balustrades, and full 6.0m clear avenue (y = 0.25m).
  g.box(0, 0, 0, 31, 0, 31, 0x616d79, 1);
  g.box(11, 0, 0, 20, 0, 31, 0xd6cab6, 1);
  g.box(14, 0, 0, 17, 0, 31, 0xc8993b, 1);
  for (const side of [-1, 1]) {
    const xPlinth0 = side > 0 ? 28 : 0;
    const xPlinth1 = side > 0 ? 31 : 3;
    const xWall = side > 0 ? 31 : 0;
    const xRail = side > 0 ? 29 : 2;
    g.box(xPlinth0, 0, 0, xPlinth1, 1, 31, 0xd2c7b4, 1);
    g.box(xWall, 2, 0, xWall, 3, 31, 0x8f2c22, 1);
    g.box(xWall, 4, 0, xWall, 4, 31, 0xd19f38, 1);
    g.box(xRail, 2, 1, xRail, 5, 30, 0xebe5da, 1);
    // Midpoint ceremonial tripod urn at z = 0 (vz = 15..16)
    g.box(xRail, 2, 15, xRail, 6, 16, 0x4f5c50, 1);
    // Four 4.0m bronze standard pillars with crimson/gold pennants reaching y = 4.0m (vy = 15)
    for (const pz of [5, 25]) {
      const zSign = pz > 15 ? -1 : 1;
      g.box(xRail, 2, pz, xRail + (side > 0 ? 1 : -1), 4, pz + 1, 0xe6dfd3, 1);
      g.box(xRail, 5, pz, xRail, 13, pz + 1, 0x626f5e, 1);
      g.box(xRail, 7, pz + zSign * 2, xRail, 12, pz + zSign * 3, 0xa22422, 1);
      g.box(xRail, 14, pz, xRail, 15, pz + 1, 0xd1a74b, 1);
    }
  }
  g.clearBox(4, 1, 0, 27, 15, 31);
}

function buildCourtGrid(lodLevel) {
  const lod = lodLevel === 2 ? 2 : lodLevel === 1 ? 1 : 0;
  const vs = lod === 2 ? 0.25 : lod === 1 ? 0.2 : 0.1;
  const dimX = Math.round(8.0 / vs);
  const dimY = Math.round(4.0 / vs);
  const dimZ = Math.round(8.0 / vs);

  const g = grid(dimX, dimY, dimZ, vs);
  if (lod === 2) {
    buildCourtLod2(g);
    return g;
  }

  const m = createMapper(g, vs);

  buildCeremonialPaving(g, m, vs, lod);
  buildFlankingBalustrades(g, m, lod);
  buildCeremonialPillars(g, m, lod);

  // Guarantee clear 5.6m processional avenue above the paving slab without wiping top paving
  const floorTopY = lod === 0 ? 1 : 0;
  const clearX0 = Math.max(0, Math.round(1.2 / vs));
  const clearX1 = Math.min(dimX - 1, Math.round(6.8 / vs) - 1);
  g.clearBox(clearX0, floorTopY + 1, 0, clearX1, dimY - 1, dimZ - 1);

  // LOD0 portal-safe ArchitecturalRelief pilasters flanking the east/west side dwarf walls (mat = 1)
  if (lod === 0) {
    const stoneCol = paint('ashlar', 0xd2c7b4);
    const trimCol = paint('ashlar', 0xebe5da);
    const westStamp = wallFrame(g, 'left', 4);
    const eastStamp = wallFrame(g, 'right', 75);
    for (const c of [20, 60]) {
      steppedPier(westStamp, { center: c, base: 5, spring: 20, half: 2, stone: stoneCol, trim: trimCol });
      steppedPier(eastStamp, { center: c, base: 5, spring: 20, half: 2, stone: stoneCol, trim: trimCol });
    }
  }

  return g;
}

const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_north_court_portal',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.2, z: -2.2 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.2, z: -3.8 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.2, z: -1.8 }), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'sock_south_court_portal',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.2, z: 2.2 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.2, z: 3.8 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.2, z: 1.8 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_west_ceremonial_urn',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -2.2, y: 0.2, z: 0.0 }), yaw: -Math.PI / 2 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -3.36, y: 0.54, z: 0.0 }), yaw: -Math.PI / 2 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -1.8, y: 0.2, z: 0.0 }), yaw: Math.PI / 2 }),
  }),
  Object.freeze({
    id: 'sock_east_ceremonial_urn',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 2.2, y: 0.2, z: 0.0 }), yaw: Math.PI / 2 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 3.36, y: 0.54, z: 0.0 }), yaw: Math.PI / 2 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 1.8, y: 0.2, z: 0.0 }), yaw: -Math.PI / 2 }),
  }),
]);

const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'north_court_portal', kind: 'door', socket: 'sock_north_court_portal', at: Object.freeze([0.0, 0.2, -3.8]) }),
    Object.freeze({ id: 'south_court_portal', kind: 'door', socket: 'sock_south_court_portal', at: Object.freeze([0.0, 0.2, 3.8]) }),
    Object.freeze({ id: 'west_ceremonial_urn', kind: 'clue', socket: 'sock_west_ceremonial_urn', at: Object.freeze([-3.36, 0.54, 0.0]) }),
    Object.freeze({ id: 'east_ceremonial_urn', kind: 'clue', socket: 'sock_east_ceremonial_urn', at: Object.freeze([3.36, 0.54, 0.0]) }),
  ]),
});

const roomKit = Object.freeze({
  slots: Object.freeze([
    Object.freeze({ id: 'plan', kind: 'plan', at: Object.freeze([0, 0, 0]), yaw: 0, sizeM: Object.freeze([8, 4, 8]), options: Object.freeze(['court_axis_plan']) }),
    Object.freeze({ id: 'court_balustrade_trim', kind: 'wall', at: Object.freeze([0, 0, 0]), yaw: 0, sizeM: Object.freeze([2, 2, 0.25]), options: Object.freeze(['marble_relief', 'sandstone_relief']) }),
  ]),
  variants: Object.freeze([
    Object.freeze({
      id: 'court_axis_plan',
      kind: 'plan',
      use: 'landmark',
      rooms: Object.freeze([
        Object.freeze({ roomId: 'ceremonial_court', floorId: 0, kind: 'court', x: 0, z: 0, hx: 3.5, hz: 3.5, floorY: 0, ceiling: 3.6 }),
      ]),
      connectors: Object.freeze([]),
      targets: Object.freeze([
        Object.freeze({ id: 'target_court', kind: 'court', at: Object.freeze([0, 0, 0]) }),
      ]),
      parts: Object.freeze([
        Object.freeze({ id: 'court_balustrade_trim', roomId: 'ceremonial_court' }),
      ]),
    }),
    Object.freeze({ id: 'marble_relief', kind: 'wall', material: 'marble_relief' }),
    Object.freeze({ id: 'sandstone_relief', kind: 'wall', material: 'sandstone_relief' }),
  ]),
});

export default Object.freeze({
  id: MODULE_ID,
  name: '宫城御道庭院仪仗跨',
  pack: 'pack_cx_complex_prototypes',
  category: 'complex_prototype',
  groundOffsetY: 0,
  complexMeta: COMPLEX_META,
  interactionSockets,
  atomicSpec,
  roomKit,
  build(options = {}) {
    const rawLod = options?.lod ?? options?.lodLevel ?? 0;
    const lod = Number.isFinite(rawLod) ? (rawLod >= 2 ? 2 : rawLod >= 1 ? 1 : 0) : 0;
    const g = buildCourtGrid(lod);
    options?.inspectGrid?.(g, 'root');
    // Grid is already constructed at exact target LOD resolution
    const handle = buildCraftAssetHandle(MODULE_ID, g, { lodLevel: 0 });
    handle.groundOffsetY = 0;
    handle.complexMeta = COMPLEX_META;
    handle.kineticParts = Object.freeze([]);
    handle.interactionSockets = interactionSockets;
    handle.atomicSpec = atomicSpec;
    handle.roomKit = roomKit;
    return handle;
  },
});
