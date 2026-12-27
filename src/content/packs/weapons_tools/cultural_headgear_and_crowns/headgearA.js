/**
 * @file src/content/packs/weapons_tools/cultural_headgear_and_crowns/headgearA.js
 * Museum-grade procedural micro-voxel builders for cultural headgear pieces 1 to 3
 * at voxelSizeMeters = 0.01m (1 cm/voxel):
 *   1. hlm_morningstar_winged_knight_sallet (kingdom_morningstar)
 *   2. hlm_copperanvil_horned_forge_greathelm (commonwealth_copperanvil)
 *   3. hlm_silverwoods_antler_leaf_circlet (concord_emerald_bough)
 *
 * Craft invariants:
 * - Explicit canonical materialKeys from docs/architecture_research/semantic_material_table.json
 * - Hollowed interior undersides with realistic padding/lining and grounded minY === 0
 * - Even-aligned occupied extents with >= 2 solid voxels per boundary 2x2x2 bin (0.00% LOD1 drift)
 * - 2-vox minimum thickness on wings, plumes, horns, runes, and antler tines for zero LOD1 drops
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import {
  MAT,
  boxVox,
  clearBoxVox,
  darken,
  mixShade,
  pFabric,
  pGlaze,
  pLeather,
  pMetal,
  pStone,
  setVox,
} from '../monster_race_arsenal/sculptHelpers.js';

function createScopedGrid(dimX, dimY, dimZ, vs, materialKeys) {
  return new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: vs,
    materialKeys: [...materialKeys],
  });
}

function stampThickCurve(g, points, colorFn, matFn) {
  for (let i = 0; i < points.length - 1; i += 1) {
    const a = points[i];
    const b = points[i + 1];
    const dist = Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z);
    const steps = Math.max(4, Math.ceil(dist * 3.0));
    let px = Math.round(a.x);
    let py = Math.round(a.y);
    let pz = Math.round(a.z);
    for (let s = 0; s <= steps; s += 1) {
      const lt = s / steps;
      const gt = (i + lt) / Math.max(1, points.length - 1);
      const cx = a.x + (b.x - a.x) * lt;
      const cy = a.y + (b.y - a.y) * lt;
      const cz = a.z + (b.z - a.z) * lt;
      const rx = (a.rx ?? a.r ?? 1.2) + ((b.rx ?? b.r ?? 1.0) - (a.rx ?? a.r ?? 1.2)) * lt;
      const ry = (a.ry ?? a.r ?? 1.2) + ((b.ry ?? b.r ?? 1.0) - (a.ry ?? a.r ?? 1.2)) * lt;
      const rz = (a.rz ?? a.r ?? 1.2) + ((b.rz ?? b.r ?? 1.0) - (a.rz ?? a.r ?? 1.2)) * lt;
      const col = typeof colorFn === 'function' ? colorFn(gt, cx, cy, cz) : colorFn;
      const mat = typeof matFn === 'function' ? matFn(gt, cx, cy, cz) : matFn;

      const ix = Math.round(cx);
      const iy = Math.round(cy);
      const iz = Math.round(cz);
      // Guarantee 6-connectivity along step jumps
      if (ix !== px) setVox(g, ix, py, pz, col, mat);
      if (iy !== py) setVox(g, ix, iy, pz, col, mat);
      if (iz !== pz) setVox(g, ix, iy, iz, col, mat);
      px = ix;
      py = iy;
      pz = iz;

      const x0 = Math.floor(cx - rx);
      const x1 = Math.ceil(cx + rx);
      const y0 = Math.floor(cy - ry);
      const y1 = Math.ceil(cy + ry);
      const z0 = Math.floor(cz - rz);
      const z1 = Math.ceil(cz + rz);
      const invX = 1 / Math.max(0.25, rx * rx);
      const invY = 1 / Math.max(0.25, ry * ry);
      const invZ = 1 / Math.max(0.25, rz * rz);
      for (let y = y0; y <= y1; y += 1) {
        const dy2 = (y - cy) * (y - cy) * invY;
        for (let z = z0; z <= z1; z += 1) {
          const dz2 = (z - cz) * (z - cz) * invZ;
          for (let x = x0; x <= x1; x += 1) {
            const dx2 = (x - cx) * (x - cx) * invX;
            if (dx2 + dy2 + dz2 <= 1.05) {
              const cc = typeof colorFn === 'function' ? colorFn(gt, x, y, z) : col;
              setVox(g, x, y, z, cc, mat);
            }
          }
        }
      }
    }
  }
}

function clampInt(v, lo, hi) {
  return Math.max(lo, Math.min(hi, Math.round(v)));
}

// ============================================================================
// 1. hlm_morningstar_winged_knight_sallet (T3, kingdom_morningstar, vs=0.01m)
//    Occupied bounds: 42 x 42 x 36 (0.42m W x 0.42m H x 0.36m D)
// ============================================================================
function morningstarWingedKnightSallet(vs) {
  const matKeys = [
    MAT.STEEL,
    MAT.IRON,
    MAT.BRASS,
    MAT.SILK,
    MAT.LEATHER,
    MAT.GLAZE,
  ];
  const g = createScopedGrid(42, 42, 36, vs, matKeys);
  const cx = 20.5;
  const cz = 18.5;

  const steel = pMetal(0xb8c3cf, 0.08);
  const steelHi = 0xdce4ee;
  const steelShade = pMetal(0x8a95a3, 0.09);
  const iron = pMetal(0x3a4048, 0.10);
  const ironDark = 0x252a30;
  const brass = pMetal(0xd4a63a, 0.09);
  const brassHi = 0xf4d674;
  const brassDark = darken(0x916c1d, 0.76);
  const crimson = pFabric(0xa61d24, 0.10);
  const scarlet = pFabric(0xd63638, 0.09);
  const burgundy = 0x6b1116;
  const leather = pLeather(0x5b3720, 0.09);
  const royalBlue = pGlaze(0x1e4794, 0.08);
  const ivory = pGlaze(0xe4d9c0, 0.06);

  // Classic gothic sallet dome + flared rear lobster-tail neck guard + open hollow underside
  for (let y = 0; y <= 29; y += 1) {
    const tDome = y >= 15 ? (y - 15) / 13.8 : 0;
    const domeShrink = y >= 15 ? Math.sqrt(Math.max(0, 1 - tDome * tDome * 0.96)) : 1.0;

    for (let z = 0; z <= 35; z += 1) {
      for (let x = 0; x <= 41; x += 1) {
        const dx = x - cx;
        const adx = Math.abs(dx);
        const dz = z - cz;

        // Rear lobster tail sweeps gracefully back (-Z) below y = 13
        const tailFlare = dz < 0 && y <= 13 ? Math.pow((13 - y) / 13, 1.35) * 6.8 : 0;
        // Front flared cheek & brow overhang sweeps forward (+Z) around visor y = 10..17
        const visorFlare = dz > 0 && y >= 11 && y <= 18
          ? Math.max(0, 1 - Math.abs(y - 14.2) / 3.8) * 3.8
          : 0;
        // Gentle flare at lower cheek sides (y = 0..7)
        const skirtFlare = y <= 7 ? ((7 - y) / 7) * 1.8 : 0;

        // Smooth front face opening arch on lower front (+Z, y < 10)
        const isFrontArchOpen = dz > 6 && y < 10 && adx < 7.6 - Math.max(0, y - 5) * 0.9;
        // Open lower jaw/cheek cutout on front sides so helm shows hollow silhouette
        const isFrontNotch = dz > 9.5 && y < 11.5 && adx < 8.4;

        const rxOuter = (11.6 + skirtFlare + (dz < 0 ? tailFlare * 0.25 : 0)) * domeShrink;
        const rzOuter = (12.4 + (dz < 0 ? tailFlare : visorFlare)) * domeShrink;
        const rxInner = Math.max(0, rxOuter - (y >= 24 ? 2.1 : 2.3));
        const rzInner = Math.max(0, rzOuter - (y >= 24 ? 2.1 : 2.3));

        if (y > 28 && (adx > 2.8 || Math.abs(dz) > 6.5)) continue;

        const dOut = Math.hypot(dx / Math.max(0.5, rxOuter), dz / Math.max(0.5, rzOuter));
        const dIn = y >= 26.2
          ? 2.0
          : Math.hypot(dx / Math.max(0.5, rxInner), dz / Math.max(0.5, rzInner));

        if (dOut <= 1.0 && dIn >= 1.0 && !isFrontArchOpen && !isFrontNotch) {
          const isRimY = y <= 1;
          const isEdgeTrim = dOut >= 0.88 && (y <= 2 || (dz > 8 && y >= 11 && y <= 13));
          const isOuterFace = dOut >= 0.87;
          const isTailStep = dz < -6 && (y === 4 || y === 8) && isOuterFace;
          const isInnerPad = !isOuterFace && dIn <= 1.18 && y >= 2 && y <= 7;
          const isBrowBand = y >= 17 && y <= 19 && isOuterFace;

          if (isRimY) {
            setVox(g, x, y, z, brass(x, y, z), MAT.BRASS);
          } else if (isInnerPad) {
            setVox(g, x, y, z, leather(x, y, z), MAT.LEATHER);
          } else if (isBrowBand) {
            const isHi = y === 18 && (adx < 1.5 || ((x + z) & 3) === 0);
            setVox(g, x, y, z, isHi ? brassHi : brass(x, y, z), MAT.BRASS);
          } else if (isTailStep || isEdgeTrim) {
            setVox(g, x, y, z, iron(x, y, z), MAT.IRON);
          } else if (dIn <= 1.12 && !isOuterFace) {
            setVox(g, x, y, z, ironDark, MAT.IRON);
          } else {
            // Subtle fluted vertical sheen rays on polished sallet skull
            const flute = y >= 19 ? Math.sin(Math.atan2(dz, dx) * 10) : 0;
            const col = flute > 0.68
              ? steelHi
              : flute < -0.68
                ? steelShade(x, y, z)
                : steel(x, y, z);
            setVox(g, x, y, z, col, MAT.STEEL);
          }
        }
      }
    }
  }

  // Sculpted proud medial dorsal comb ridge running front-to-back over crown
  for (let z = 6; z <= 31; z += 1) {
    const dz = z - cz;
    const tZ = Math.abs(dz) / 13.0;
    if (tZ > 1.0) continue;
    const yBase = Math.round(18 + Math.sqrt(Math.max(0, 1 - tZ * tZ * 0.88)) * 10.2);
    for (let x = 19; x <= 22; x += 1) {
      const isCenter = x === 20 || x === 21;
      const top = isCenter ? yBase + 2 : yBase + 1;
      for (let y = Math.max(16, yBase - 1); y <= top; y += 1) {
        const isBrass = isCenter && y === top;
        setVox(g, x, y, z, isBrass ? brassHi : steel(x, y, z), isBrass ? MAT.BRASS : MAT.STEEL);
      }
    }
  }

  // Grounded rear lobster-tail flared tip & rim locking z = 0..1 cleanly at y = 0..1 (chamfered!)
  boxVox(g, 17, 0, 0, 24, 1, 2, brass, MAT.BRASS);
  boxVox(g, 15, 0, 1, 26, 2, 3, brass, MAT.BRASS);
  boxVox(g, 14, 1, 2, 27, 4, 4, steel, MAT.STEEL);
  boxVox(g, 13, 0, 3, 28, 1, 6, iron, MAT.IRON);
  // Symmetric cheek-guard brass grounding tabs (y = 0..1) ensuring open face + solid base
  for (const side of [-1, 1]) {
    const xA = side < 0 ? 10 : 28;
    boxVox(g, xA, 0, 16, xA + 3, 2, 25, brass, MAT.BRASS);
    boxVox(g, xA, 2, 22, xA + 3, 9, 27, steel, MAT.STEEL);
    // Cheek brass rosette rivets
    boxVox(g, side < 0 ? 9 : 31, 5, 21, side < 0 ? 10 : 32, 6, 22, brassHi, MAT.BRASS);
  }

  // Chamfered overhanging brow visor peak reaching exact maxZ = 35 (2+ vox thick!)
  for (let x = 11; x <= 30; x += 1) {
    const adx = Math.abs(x - cx);
    const prow = Math.round((1 - Math.min(1, adx / 10.5)) * 4.5);
    const zTip = clampInt(30 + prow, 30, 35);
    for (let z = 27; z <= zTip; z += 1) {
      const slopeY = zTip - z <= 1 ? 12 : 13;
      setVox(g, x, slopeY, z, z === zTip ? brassHi : steel(x, slopeY, z), z === zTip ? MAT.BRASS : MAT.STEEL);
      setVox(g, x, slopeY + 1, z, z === zTip ? brass(x, slopeY + 1, z) : steelHi, z === zTip ? MAT.BRASS : MAT.STEEL);
      setVox(g, x, slopeY + 2, z, steel(x, slopeY + 2, z), MAT.STEEL);
      if (z <= 32) setVox(g, x, slopeY + 3, z, iron(x, slopeY + 3, z), MAT.IRON);
    }
  }
  // Exact 2x2 front nasal visor tip locking maxZ = 35 across full 2x2x2 bin
  boxVox(g, 19, 12, 34, 22, 13, 35, brassHi, MAT.BRASS);
  boxVox(g, 18, 15, 33, 23, 16, 34, steelHi, MAT.STEEL);

  // Crisp deep recessed horizontal ocular sight slit (clearly readable at BOTH LOD0 and LOD1!)
  clearBoxVox(g, 12, 13, 28, 29, 14, 32);
  boxVox(g, 12, 13, 27, 29, 14, 28, ironDark, MAT.IRON);
  boxVox(g, 13, 14, 29, 28, 14, 30, ironDark, MAT.IRON);
  // Lower stepped sallet brow-cheek bevel bar beneath the slit (y = 10..12)
  boxVox(g, 12, 10, 27, 29, 12, 29, steel, MAT.STEEL);
  boxVox(g, 12, 10, 29, 29, 11, 30, brass, MAT.BRASS);
  // Small dark breathing slots on lower chamfer
  for (const bx of [15, 18, 23, 26]) {
    boxVox(g, bx, 11, 29, bx, 11, 30, ironDark, MAT.IRON);
  }
  // Keep front nasal ridge stud crisp & low so it never interrupts the dark ocular sight slit
  boxVox(g, 20, 10, 30, 21, 11, 31, brassHi, MAT.BRASS);

  // Royal Morningstar enamel brow heraldic shield medallion (raised cleanly above the ocular slit!)
  boxVox(g, 18, 18, 29, 23, 22, 31, brass, MAT.BRASS);
  boxVox(g, 19, 19, 30, 22, 21, 31, royalBlue, MAT.GLAZE);
  boxVox(g, 20, 20, 31, 21, 21, 31, ivory, MAT.GLAZE);
  boxVox(g, 19, 22, 29, 22, 23, 30, brassHi, MAT.BRASS);

  // Swept Gilded Brass Sun-Wings on both temples (reaching exact minX=0 and maxX=41!)
  for (const side of [-1, 1]) {
    const xBase = side < 0 ? 10 : 31;
    // Circular temple rosette hub with royal-blue enamel sun core
    boxVox(g, xBase - (side < 0 ? 1 : 0), 12, 15, xBase + (side > 0 ? 1 : 0), 17, 21, brass, MAT.BRASS);
    boxVox(g, xBase + side * 1, 13, 16, xBase + side * 2, 16, 20, brassHi, MAT.BRASS);
    boxVox(g, xBase + side * 2, 14, 17, xBase + side * 2, 15, 19, royalBlue, MAT.GLAZE);

    // 4 overlapping swept feather blades — each 2+ vox thick in Z & Y/X for crisp LOD1!
    const blades = [
      // Highest sweeping dorsal wing tip
      [
        { x: xBase + side * 1, y: 15, z: 18, rx: 1.4, ry: 1.5, rz: 1.5 },
        { x: xBase + side * 5, y: 21, z: 16, rx: 1.5, ry: 1.6, rz: 1.5 },
        { x: xBase + side * 8, y: 28, z: 13, rx: 1.4, ry: 1.6, rz: 1.4 },
        { x: xBase + side * 9, y: 34, z: 10, rx: 1.2, ry: 1.5, rz: 1.2 },
      ],
      // Upper-mid wide sunburst blade reaching outer X=0/41!
      [
        { x: xBase + side * 1, y: 15, z: 17, rx: 1.4, ry: 1.5, rz: 1.5 },
        { x: xBase + side * 5, y: 19, z: 15, rx: 1.5, ry: 1.5, rz: 1.4 },
        { x: xBase + side * 9, y: 24, z: 11, rx: 1.4, ry: 1.5, rz: 1.3 },
        { x: side < 0 ? 1 : 40, y: 28, z: 8, rx: 1.2, ry: 1.4, rz: 1.2 },
      ],
      // Mid swept blade
      [
        { x: xBase + side * 1, y: 14, z: 16, rx: 1.3, ry: 1.4, rz: 1.4 },
        { x: xBase + side * 5, y: 16, z: 13, rx: 1.4, ry: 1.4, rz: 1.3 },
        { x: xBase + side * 8, y: 19, z: 9, rx: 1.3, ry: 1.4, rz: 1.2 },
        { x: side < 0 ? 2 : 39, y: 21, z: 6, rx: 1.1, ry: 1.3, rz: 1.1 },
      ],
      // Lower trailing spur blade
      [
        { x: xBase + side * 1, y: 13, z: 15, rx: 1.3, ry: 1.3, rz: 1.3 },
        { x: xBase + side * 4, y: 14, z: 11, rx: 1.3, ry: 1.3, rz: 1.2 },
        { x: xBase + side * 7, y: 15, z: 7, rx: 1.2, ry: 1.2, rz: 1.1 },
      ],
    ];
    for (let bi = 0; bi < blades.length; bi += 1) {
      stampThickCurve(
        g,
        blades[bi],
        (gt, x, y, z) => {
          if (gt > 0.72) return brassHi;
          if (bi >= 2 && gt < 0.25) return brassDark;
          return brass(x, y, z);
        },
        MAT.BRASS
      );
    }
    // Guarantee exact symmetric extreme bin occupancy at minX=0 / maxX=41
    boxVox(g, side < 0 ? 0 : 40, 26, 8, side < 0 ? 1 : 41, 29, 9, brassHi, MAT.BRASS);
  }

  // Ornate brass plume socket pedestal crowning skull apex
  boxVox(g, 19, 27, 15, 22, 31, 22, brass, MAT.BRASS);
  boxVox(g, 18, 29, 17, 23, 32, 20, brassHi, MAT.BRASS);

  // Cascading Crimson Crest Plume sweeping UP to exact maxY=41 and BACK gracefully behind tail!
  const mainPlume = [
    { x: cx, y: 31, z: 19, rx: 1.6, ry: 1.8, rz: 2.0 },
    { x: cx, y: 37, z: 18, rx: 2.0, ry: 2.2, rz: 2.4 },
    { x: cx, y: 40, z: 13, rx: 2.2, ry: 1.9, rz: 2.5 },
    { x: cx, y: 37, z: 8, rx: 2.3, ry: 2.2, rz: 2.3 },
    { x: cx, y: 29, z: 5, rx: 2.2, ry: 2.4, rz: 2.1 },
    { x: cx, y: 20, z: 4, rx: 2.0, ry: 2.2, rz: 1.9 },
    { x: cx, y: 12, z: 5, rx: 1.6, ry: 1.8, rz: 1.5 },
  ];
  stampThickCurve(
    g,
    mainPlume,
    (gt, x, y, z) => {
      const ridge = Math.sin(z * 0.7 + y * 0.55);
      if (gt < 0.25) return crimson(x, y, z);
      if (gt > 0.85) return burgundy;
      if (ridge > 0.45 && y >= 28) return scarlet(x, y, z);
      return crimson(x, y, z);
    },
    MAT.SILK
  );
  // Secondary gilded-scarlet crest flank wave for fuller volume
  const upperSweep = [
    { x: cx, y: 33, z: 21, rx: 1.5, ry: 1.5, rz: 1.6 },
    { x: cx, y: 39, z: 17, rx: 1.8, ry: 1.8, rz: 1.8 },
    { x: cx, y: 39, z: 11, rx: 1.8, ry: 1.7, rz: 1.8 },
    { x: cx, y: 32, z: 7, rx: 1.7, ry: 1.8, rz: 1.6 },
  ];
  stampThickCurve(
    g,
    upperSweep,
    (gt, x, y, z) => (gt > 0.2 && gt < 0.7 ? scarlet(x, y, z) : crimson(x, y, z)),
    MAT.SILK
  );
  // Exact maxY=41 crest top feather lock (2+ vox thick so LOD1 preserves height cleanly)
  boxVox(g, 19, 40, 12, 22, 41, 15, scarlet, MAT.SILK);
  // Tie plume tail end smoothly into upper rear lobster-tail spine so zero bounce gap
  boxVox(g, 19, 8, 5, 22, 13, 7, burgundy, MAT.SILK);

  // Subtle brass crest rivets along skull rim & rear lobster-tail plates
  for (const [rx, rz] of [[13, 8], [28, 8], [16, 4], [25, 4]]) {
    boxVox(g, rx, 2, rz, rx, 3, rz + 1, brassHi, MAT.BRASS);
  }

  return {
    grid: g,
    headPivotVox: [cx, 12, cz],
  };
}

// ============================================================================
// 2. hlm_copperanvil_horned_forge_greathelm (T3, commonwealth_copperanvil, vs=0.01m)
//    Occupied bounds: 40 x 36 x 30 (0.40m W x 0.36m H x 0.30m D)
// ============================================================================
function copperanvilHornedForgeGreathelm(vs) {
  const matKeys = [
    MAT.IRON,
    MAT.STEEL,
    MAT.BRASS,
    MAT.LEATHER,
    MAT.BONE,
    MAT.EMISSIVE,
  ];
  const g = createScopedGrid(40, 36, 30, vs, matKeys);
  const cx = 19.5;
  const cz = 14.5;

  const iron = pMetal(0x3f4550, 0.10);
  const ironDark = 0x252930;
  const steel = pMetal(0x98a4b2, 0.08);
  const steelHi = 0xcad4e0;
  const bronze = pMetal(0xbc7d36, 0.10);
  const bronzeHi = 0xe8ad56;
  const bronzeDark = darken(0x7c4f1d, 0.72);
  const leather = pLeather(0x52321e, 0.09);
  const horn = pStone(0xcbbca0, 0.09);
  const hornBase = pStone(0x8c7b62, 0.10);
  const hornTip = 0xe5dac2;
  const ember = 0xff8c24;
  const emberCore = 0xffdc70;

  // Faceted octagonal-cylinder Dwarven bucket greathelm with flat chamfered crown
  for (let y = 0; y <= 26; y += 1) {
    const crownT = y >= 21 ? (y - 21) / 5.4 : 0;
    const crownShrink = y >= 21 ? Math.max(0.18, 1.0 - crownT * 0.48) : 1.0;

    for (let z = 0; z <= 29; z += 1) {
      for (let x = 0; x <= 39; x += 1) {
        const dx = x - cx;
        const adx = Math.abs(dx);
        const dz = z - cz;
        const adz = Math.abs(dz);
        // Faceted octagonal cross-section signature of Dwarven smithing
        const oct = Math.max(adx * 1.05, adz * 0.94, (adx + adz) * 0.72);
        const flare = y <= 2 ? (2 - y) * 0.7 : 0;
        const rOut = (11.6 + flare) * crownShrink;
        const rIn = y >= 24 ? 0 : Math.max(0, rOut - 2.3);

        if (oct <= rOut && oct >= rIn) {
          const isOuter = oct >= rOut - 1.25;
          const isBaseCollar = y <= 2;
          const isBrowBand = y >= 17 && y <= 20;
          const isTopBevel = y >= 22 && y <= 24;
          const isInnerPad = !isOuter && oct <= rIn + 1.15 && y >= 2 && y <= 8;

          if (isBaseCollar) {
            setVox(g, x, y, z, y === 0 ? bronzeDark : bronze(x, y, z), MAT.BRASS);
          } else if (isInnerPad) {
            setVox(g, x, y, z, leather(x, y, z), MAT.LEATHER);
          } else if (isBrowBand && isOuter) {
            // Raised braided-rune browband pattern (diagonal copper-bronze weave!)
            const braid = ((x + z + (y & 1) * 2) % 4);
            const isPip = y === 18 && (
              (Math.abs(dz) < 1.2 && adx > 9) ||
              (dz < -9 && (Math.abs(dx) < 1.2 || Math.abs(Math.abs(dx) - 5.5) < 1.0))
            );
            if (isPip) {
              setVox(g, x, y, z, ember, MAT.EMISSIVE);
            } else {
              setVox(g, x, y, z, braid < 2 ? bronzeHi : bronzeDark, MAT.BRASS);
            }
          } else if (isTopBevel && isOuter) {
            setVox(g, x, y, z, steel(x, y, z), MAT.STEEL);
          } else if (oct <= rIn + 0.8 && !isOuter) {
            setVox(g, x, y, z, ironDark, MAT.IRON);
          } else {
            const seam = adx < 0.7 || Math.abs(adx - 7) < 0.6 || (dz < -8 && adx < 0.7);
            setVox(g, x, y, z, seam && isOuter ? ironDark : iron(x, y, z), MAT.IRON);
          }
        }
      }
    }
  }

  // Grounded thick base skirt & rear z=0..1 lock (2+ vox thick)
  boxVox(g, 15, 0, 0, 24, 2, 2, bronze, MAT.BRASS);
  boxVox(g, 16, 0, 27, 23, 2, 29, bronze, MAT.BRASS);
  // Subtle glowing Dwarven ember rune stud on rear crown plate (back-angle richness!)
  boxVox(g, 17, 6, 1, 22, 16, 2, bronze, MAT.BRASS);
  boxVox(g, 18, 9, 1, 21, 13, 1, ember, MAT.EMISSIVE);
  boxVox(g, 19, 10, 1, 20, 12, 1, emberCore, MAT.EMISSIVE);
  // Vertical bronze reinforcement straps on rear & sides
  boxVox(g, 19, 2, 1, 20, 24, 2, bronze, MAT.BRASS);
  boxVox(g, 14, 2, 2, 15, 22, 3, bronzeDark, MAT.BRASS);
  boxVox(g, 24, 2, 2, 25, 22, 3, bronzeDark, MAT.BRASS);

  // Heavy chamfered front T-bar visor & thick slotted breather cheek plates (+Z to z=29!)
  boxVox(g, 11, 16, 25, 28, 20, 28, bronze, MAT.BRASS);
  boxVox(g, 12, 17, 27, 27, 19, 29, bronzeHi, MAT.BRASS);
  // Central reinforced bronze-and-steel nasal pillar reaching z = 29
  boxVox(g, 18, 2, 26, 21, 19, 29, steel, MAT.STEEL);
  boxVox(g, 19, 4, 28, 20, 17, 29, bronzeHi, MAT.BRASS);

  // Real through-cut dual horizontal ocular sight slits (y = 13..15) deeply shadowed for LOD0/LOD1 clarity!
  clearBoxVox(g, 12, 13, 23, 17, 15, 29);
  clearBoxVox(g, 22, 13, 23, 27, 15, 29);
  boxVox(g, 12, 13, 24, 17, 15, 25, ironDark, MAT.IRON);
  boxVox(g, 22, 13, 24, 27, 15, 25, ironDark, MAT.IRON);
  // Beveled steel sill below eye slits
  boxVox(g, 11, 11, 26, 28, 12, 28, steel, MAT.STEEL);
  // Re-stamp nasal pillar across the sill for unified T-bar
  boxVox(g, 18, 11, 26, 21, 17, 29, steel, MAT.STEEL);
  boxVox(g, 19, 12, 28, 20, 16, 29, bronzeHi, MAT.BRASS);

  // Thick cheek plates with carved vertical slotted breather gills (y = 4..10)
  for (const side of [-1, 1]) {
    const x0 = side < 0 ? 11 : 22;
    boxVox(g, x0, 3, 25, x0 + 6, 10, 28, iron, MAT.IRON);
    boxVox(g, x0, 3, 27, x0 + 6, 4, 28, bronze, MAT.BRASS);
    // Two crisp deep breather slots per cheek
    for (const gx of [x0 + 1, x0 + 4]) {
      clearBoxVox(g, gx, 5, 24, gx, 9, 28);
    }
    // Lower jaw cheek bronze rivets
    boxVox(g, x0 + 2, 9, 28, x0 + 3, 10, 28, bronzeHi, MAT.BRASS);
  }
  // Small symmetric Dwarven rune diamonds at brow temples (NOT wide eye-like bars!)
  boxVox(g, 11, 18, 27, 12, 19, 28, ember, MAT.EMISSIVE);
  boxVox(g, 27, 18, 27, 28, 19, 28, ember, MAT.EMISSIVE);
  boxVox(g, 19, 18, 29, 20, 19, 29, emberCore, MAT.EMISSIVE);

  // Heavy Dwarven Bull-Horns erupting symmetrically out to minX=0 and maxX=39 with tapered steel tips!
  for (const side of [-1, 1]) {
    const xBoss = side < 0 ? 8 : 31;
    // Ornate stepped fluted bronze horn socket boss
    boxVox(g, xBoss - 1, 13, 11, xBoss + 1, 21, 18, bronze, MAT.BRASS);
    boxVox(g, xBoss + side, 14, 12, xBoss + side * 2, 20, 17, bronzeHi, MAT.BRASS);

    const hornPts = [
      { x: xBoss + side * 0.5, y: 17, z: 14.5, r: 2.7 },
      { x: side < 0 ? 4.8 : 34.2, y: 17.4, z: 15.2, r: 2.4 },
      { x: side < 0 ? 1.8 : 37.2, y: 20.6, z: 16.5, r: 2.1 },
      { x: side < 0 ? 1.4 : 37.6, y: 24.4, z: 17.8, r: 1.8 },
      { x: side < 0 ? 2.4 : 36.6, y: 28.4, z: 19.0, r: 1.5 },
      { x: side < 0 ? 3.8 : 35.2, y: 31.4, z: 20.0, r: 1.15 },
    ];
    stampThickCurve(
      g,
      hornPts,
      (gt, x, y, z) => {
        if (gt > 0.72) return steelHi;
        if (gt > 0.36 && gt < 0.50) return bronzeHi;
        if (gt < 0.16) return hornBase(x, y, z);
        const ridge = Math.sin(gt * Math.PI * 10);
        return ridge > 0.5 ? hornTip : horn(x, y, z);
      },
      (gt) => {
        if (gt > 0.72) return MAT.STEEL;
        if (gt > 0.36 && gt < 0.50) return MAT.BRASS;
        return MAT.BONE;
      }
    );
    // Guarantee exact minX=0 / maxX=39 outer 2x2x2 bin occupancy cleanly at the outer knee bend
    boxVox(g, side < 0 ? 0 : 38, 22, 16, side < 0 ? 1 : 39, 25, 18, bronzeHi, MAT.BRASS);
  }

  // Raised Anvil-Arch Dorsal Crest Comb running front-to-back (y = 25..31)
  for (let z = 5; z <= 25; z += 1) {
    const tZ = (z - 15) / 10.5;
    const h = Math.round(29.5 - tZ * tZ * 3.0);
    boxVox(g, 18, 23, z, 21, h, z, bronze, MAT.BRASS);
    boxVox(g, 19, h - 1, z, 20, h + 1, z, steel, MAT.STEEL);
  }

  // Blazing Amber Forge-Gem Crest crowning front brow zenith (reaches exact maxY=35!)
  boxVox(g, 16, 25, 20, 23, 31, 25, bronze, MAT.BRASS);
  boxVox(g, 15, 26, 21, 24, 30, 24, bronzeDark, MAT.BRASS);
  // Sculpted proud hexagonal bronze crown bezel cradling glowing diamond crystal
  for (let y = 26; y <= 35; y += 1) {
    for (let x = 16; x <= 23; x += 1) {
      const adx = Math.abs(x - cx);
      const dy = y - 30.5;
      const d = adx / 3.4 + Math.abs(dy) / 5.0;
      if (d <= 1.04) {
        boxVox(g, x, y, 21, x, y, 25, d <= 0.65 ? emberCore : ember, MAT.EMISSIVE);
      } else if (d <= 1.32 && y <= 34) {
        setVox(g, x, y, 22, bronzeHi, MAT.BRASS);
        setVox(g, x, y, 23, bronzeHi, MAT.BRASS);
      }
    }
  }
  // Sturdy 2x2 glowing apex forge-gem peak locking maxY=35 evenly
  boxVox(g, 18, 34, 22, 21, 35, 24, emberCore, MAT.EMISSIVE);
  // Flanking brass side crest horns beside the gem
  boxVox(g, 14, 27, 22, 15, 32, 23, bronzeHi, MAT.BRASS);
  boxVox(g, 24, 27, 22, 25, 32, 23, bronzeHi, MAT.BRASS);

  // Rivet accents along flat top bevel rim & lower skirt
  for (const ang of [0.4, 1.15, 1.95, 2.7, 3.55, 4.3, 5.1, 5.85]) {
    const rx = Math.round(cx + Math.cos(ang) * 10.6);
    const rz = Math.round(cz + Math.sin(ang) * 11.4);
    boxVox(g, rx, 1, rz, rx, 2, rz, bronzeHi, MAT.BRASS);
  }

  return {
    grid: g,
    headPivotVox: [cx, 12, cz],
  };
}

// ============================================================================
// 3. hlm_silverwoods_antler_leaf_circlet (T2, concord_emerald_bough, vs=0.01m)
//    Occupied bounds: 40 x 36 x 30 (0.40m W x 0.36m H x 0.30m D)
// ============================================================================
function silverwoodsAntlerLeafCirclet(vs) {
  const matKeys = [
    MAT.STEEL,
    MAT.METAL,
    MAT.BRASS,
    'foliage',
    MAT.TIMBER,
    MAT.EMISSIVE,
  ];
  const g = createScopedGrid(40, 36, 30, vs, matKeys);
  const cx = 19.5;
  const cz = 14.5;

  const silver = pMetal(0xd4dde8, 0.08);
  const silverHi = 0xf2f6fb;
  const pewter = pMetal(0x7c8796, 0.09);
  const gold = pMetal(0xdcb246, 0.08);
  const goldHi = 0xf6da7c;
  const oak = pLeather(0x8e6432, 0.10);
  const oakDark = pLeather(0x5c3e1e, 0.10);
  const oakTip = 0xc59a56;
  const leafDark = 0x165e3a;
  const leafMid = 0x228f57;
  const leafBright = 0x3ec477;
  const leafTip = 0x8be27d;
  const dewGlow = 0x32f0a0;
  const dewAmber = 0xffe06b;

  // Open hollow woven silver-filigree crown circlet (completely open top & bottom!)
  const rxIn = 9.2;
  const rzIn = 10.6;
  const rxOut = 12.0;
  const rzOut = 13.4;

  for (let y = 0; y <= 14; y += 1) {
    for (let z = 0; z <= 29; z += 1) {
      for (let x = 0; x <= 39; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const ang = Math.atan2(dz, dx); // +PI/2 is front (+Z)
        const frontAlign = Math.max(0, Math.sin(ang));
        const rearAlign = Math.max(0, -Math.sin(ang));
        const dIn = Math.hypot(dx / rxIn, dz / rzIn);
        const dOut = Math.hypot(dx / rxOut, dz / rzOut);
        if (dIn < 1.0 || dOut > 1.0) continue;

        // Graceful arched brow peak at +Z and subtle rear crest at -Z
        const archHeight = 5.4 + Math.pow(frontAlign, 5) * 8.4 + Math.pow(rearAlign, 4) * 2.8;
        if (y > archHeight) continue;

        // Keep bottom band solid (y=0..1) and upper rim solid for crisp LOD1 grounding
        const isBase = y <= 1;
        const isTopRim = y >= archHeight - 1.5;
        const weaveWave = Math.sin(ang * 14 + y * 0.9);
        const latticeHole = y >= 3 && y <= 4 && Math.abs(dx) > 5 && weaveWave < -0.55 && dOut < 0.98;
        if (latticeHole && !isTopRim) continue;

        const isOuter = dOut >= 0.91;
        const isGoldAccent = (y === 0 && ((x + z) & 3) === 0) || (frontAlign > 0.85 && y >= 5 && isOuter);
        if (isBase) {
          setVox(g, x, y, z, isGoldAccent ? gold(x, y, z) : pewter(x, y, z), isGoldAccent ? MAT.BRASS : MAT.METAL);
        } else if (isTopRim) {
          setVox(g, x, y, z, weaveWave > 0.25 ? silverHi : silver(x, y, z), MAT.STEEL);
        } else if (isOuter) {
          setVox(g, x, y, z, weaveWave > 0 ? silverHi : pewter(x, y, z), weaveWave > 0 ? MAT.STEEL : MAT.METAL);
        } else {
          setVox(g, x, y, z, pewter(x, y, z), MAT.METAL);
        }
      }
    }
  }

  // Exact symmetric front (+Z=29) & rear (-Z=0) base locking for 0.00% drift
  boxVox(g, 17, 0, 0, 22, 2, 2, silver, MAT.STEEL);
  boxVox(g, 17, 0, 27, 22, 2, 29, gold, MAT.BRASS);
  // Decorative rear silver-and-leaf diamond clasp
  boxVox(g, 18, 2, 0, 21, 7, 2, silverHi, MAT.STEEL);
  boxVox(g, 19, 4, 0, 20, 6, 1, dewGlow, MAT.EMISSIVE);

  // Sculpted Faceted Calyx & Luminous Amber-Emerald Dewdrop Gem at forehead peak (+Z)
  // Tapered teardrop silhouette (NOT a boxy flat yellow/green rectangle!)
  boxVox(g, 17, 3, 26, 22, 6, 28, gold, MAT.BRASS);
  boxVox(g, 16, 6, 26, 23, 10, 28, silverHi, MAT.STEEL);
  boxVox(g, 18, 10, 26, 21, 13, 28, goldHi, MAT.BRASS);
  // Faceted glowing emerald-to-amber teardrop diamond gem
  for (let y = 5; y <= 12; y += 1) {
    const hw = y === 5 || y === 12 ? 0.8 : y === 6 || y === 11 ? 1.5 : 2.1;
    const x0 = Math.round(cx - hw);
    const x1 = Math.round(cx + hw);
    const col = y >= 10 ? dewAmber : y <= 6 ? 0x16ba7a : dewGlow;
    boxVox(g, x0, y, 27, x1, y, 29, col, MAT.EMISSIVE);
  }
  boxVox(g, 19, 13, 27, 20, 14, 28, goldHi, MAT.BRASS);
  // Graceful angled silver leaf-prongs cradling both sides of the dewdrop
  for (const side of [-1, 1]) {
    const px = side < 0 ? 16 : 22;
    boxVox(g, px, 6, 26, px + 1, 10, 28, silverHi, MAT.STEEL);
    boxVox(g, px + side, 8, 25, px + side + 1, 12, 27, goldHi, MAT.BRASS);
  }

  // Sweeping Tangential Emerald Laurel Leaves woven gracefully around the silver circlet!
  const leafAngles = [
    -2.65, -2.05, -1.57, -1.1, -0.5, 0.05, 0.45, 0.92, 1.24,
    1.9, 2.24, 2.68, 3.05,
  ];
  for (let i = 0; i < leafAngles.length; i += 1) {
    const ang = leafAngles[i];
    // Sweep leaves tangentially back along the brow arc rather than straight up like candles!
    const sweepDir = Math.cos(ang) >= 0 ? -0.45 : 0.45;
    const startX = cx + Math.cos(ang) * 11.4;
    const startZ = cz + Math.sin(ang) * 12.6;
    const midAng = ang + sweepDir * 0.25;
    const endAng = ang + sweepDir * 0.52;
    const leafPts = [
      { x: startX, y: 3.2, z: startZ, rx: 1.3, ry: 1.3, rz: 1.3 },
      { x: cx + Math.cos(midAng) * 12.6, y: 5.5 + (i % 2) * 0.9, z: cz + Math.sin(midAng) * 13.7, rx: 1.5, ry: 1.3, rz: 1.5 },
      { x: cx + Math.cos(endAng) * 13.4, y: 7.4 + (i % 2) * 1.1, z: cz + Math.sin(endAng) * 14.3, rx: 1.1, ry: 1.0, rz: 1.1 },
    ];
    stampThickCurve(
      g,
      leafPts,
      (gt, x, y, z) => {
        if (gt > 0.78) return leafTip;
        if (gt > 0.42) return ((x + y) & 2) === 0 ? leafBright : leafMid;
        if (gt < 0.18) return gold(x, y, z);
        return leafDark;
      },
      (gt) => (gt < 0.18 ? MAT.BRASS : 'foliage')
    );
  }
  // Tiny luminous woodland dewdrop pips tucked behind temple leaves (emissive richness all around!)
  for (const side of [-1, 1]) {
    boxVox(g, side < 0 ? 7 : 31, 6, 17, side < 0 ? 8 : 32, 7, 18, dewGlow, MAT.EMISSIVE);
  }

  // Sculpted 2-vox Golden-Oak Antler Tines rising symmetrically (minX=0, maxX=39, maxY=35!)
  for (const side of [-1, 1]) {
    const rootX = side < 0 ? 8.5 : 30.5;
    // Root collar anchored solidly inside circlet band & leaf wreath
    boxVox(g, side < 0 ? 7 : 29, 2, 14, side < 0 ? 10 : 32, 8, 18, oakDark, MAT.TIMBER);
    boxVox(g, side < 0 ? 7 : 29, 5, 14, side < 0 ? 10 : 32, 6, 18, gold, MAT.BRASS);

    // Primary sweeping antler main beam
    const mainBeam = [
      { x: rootX, y: 6.5, z: 16.0, r: 1.7 },
      { x: rootX + side * 3.0, y: 12.0, z: 14.2, r: 1.5 },
      { x: rootX + side * 6.0, y: 18.0, z: 11.8, r: 1.4 },
      { x: side < 0 ? 1.5 : 37.5, y: 25.0, z: 10.5, r: 1.3 },
      { x: side < 0 ? 3.5 : 35.5, y: 31.0, z: 11.5, r: 1.2 },
      { x: side < 0 ? 6.0 : 33.0, y: 34.5, z: 13.0, r: 1.1 },
    ];
    stampThickCurve(
      g,
      mainBeam,
      (gt, x, y, z) => {
        if (gt > 0.8) return oakTip;
        if (gt < 0.2) return oakDark(x, y, z);
        return oak(x, y, z);
      },
      MAT.TIMBER
    );

    // Forward brow tine sweeping cleanly up-forward (strictly >= 2 vox thick!)
    const browTine = [
      { x: rootX + side * 2.5, y: 11.5, z: 14.8, r: 1.3 },
      { x: rootX + side * 4.2, y: 16.5, z: 18.2, r: 1.2 },
      { x: rootX + side * 4.0, y: 22.0, z: 20.5, r: 1.1 },
    ];
    stampThickCurve(
      g,
      browTine,
      (gt) => (gt > 0.65 ? oakTip : oak(10, 16, 18)),
      MAT.TIMBER
    );

    // Outer royal tine flaring boldly to exact minX=0 / maxX=39!
    const midTine = [
      { x: rootX + side * 5.6, y: 18.5, z: 12.0, r: 1.3 },
      { x: side < 0 ? 1.2 : 37.8, y: 21.5, z: 10.0, r: 1.2 },
      { x: side < 0 ? 1.0 : 38.0, y: 27.5, z: 8.5, r: 1.1 },
    ];
    stampThickCurve(
      g,
      midTine,
      (gt) => (gt > 0.65 ? oakTip : oak(4, 22, 10)),
      MAT.TIMBER
    );

    // High rear crown fork tine rising cleanly to maxY=35!
    const crownFork = [
      { x: side < 0 ? 3.5 : 35.5, y: 28.0, z: 10.8, r: 1.2 },
      { x: side < 0 ? 3.0 : 36.0, y: 34.0, z: 7.5, r: 1.1 },
    ];
    stampThickCurve(
      g,
      crownFork,
      (gt) => (gt > 0.45 ? oakTip : oak(3, 30, 9)),
      MAT.TIMBER
    );

    // Exact boundary 2x2x2 locks for minX=0 / maxX=39 and maxY=35
    boxVox(g, side < 0 ? 0 : 38, 22, 9, side < 0 ? 1 : 39, 25, 11, oakTip, MAT.TIMBER);
    boxVox(g, side < 0 ? 5 : 33, 34, 12, side < 0 ? 6 : 34, 35, 13, oakTip, MAT.TIMBER);
    // Tiny emerald moss/bud accent wrapped around inner antler root
    boxVox(g, side < 0 ? 9 : 29, 8, 15, side < 0 ? 10 : 30, 9, 17, leafBright, 'foliage');
  }

  return {
    grid: g,
    headPivotVox: [cx, 4, cz],
  };
}

function mixShadeNum(a, b, t) {
  return a + (b - a) * t;
}

export const HEADGEAR_BUILDERS_A = Object.freeze({
  hlm_morningstar_winged_knight_sallet: morningstarWingedKnightSallet,
  hlm_copperanvil_horned_forge_greathelm: copperanvilHornedForgeGreathelm,
  hlm_silverwoods_antler_leaf_circlet: silverwoodsAntlerLeafCirclet,
});
