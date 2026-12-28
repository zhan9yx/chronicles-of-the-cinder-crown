/**
 * @file src/content/packs/weapons_tools/ceremonial_standards_and_staves/polearmsA.js
 * Museum-grade procedural micro-voxel builders for Regional Polearms 1 to 3 (vs = 0.014m):
 *   1. pol_morningstar_sunblade_halberd   (Morningstar forged-steel crescent axe, back-beak, sunburst spear & crimson silk tassel)
 *   2. pol_copperanvil_runic_forge_bardiche (Copperanvil Dwarven sweeping bronze-riveted bardiche with glowing amber rune fuller)
 *   3. pol_silverwoods_moonleaf_glaive    (Emeraldbough curved silver-steel & emerald-inlaid elven glaive with golden vine filigree)
 *
 * Craft invariants:
 * - Explicit canonical materialKeys from docs/architecture_research/semantic_material_table.json
 * - Even grid dimensions with full edge occupancy for 0.00% LOD1 bounds drift
 * - Grounded minY === 0 with 2-vox thick base shoes, shafts >= 4x4, blades/flukes/tassels >= 2 vox thick
 * - Strictly 6-connected geometry, zero rawPruned voxels and 1 connected component at BOTH LOD0 and LOD1
 * - Zero Three.js imports, zero static fluids, zero fallback solids
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import {
  MAT,
  boxVox,
  clearBoxVox,
  cylY,
  darken,
  discVox,
  mixShade,
  pEndgrain,
  pFabric,
  pGlaze,
  pLeather,
  pMetal,
  pTimber,
  sculptWrappedGrip,
  setVox,
} from '../monster_race_arsenal/sculptHelpers.js';

function createScopedGrid(dimX, dimY, dimZ, vs, materialKeys) {
  return new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: vs,
    materialKeys: [...materialKeys],
  });
}

/**
 * Stamps a strictly 6-connected 2-vox-thick curve/line in integer voxel space
 * so blades, hooks, filigree ribs, and silk strands survive LOD1 2x2x2 pooling cleanly.
 */
function line2Vox(g, a, b, colorFn, matKey, z0Override = null, z1Override = null) {
  const x0 = Math.round(a[0]);
  const y0 = Math.round(a[1]);
  const z0 = Math.round(a[2]);
  const x1 = Math.round(b[0]);
  const y1 = Math.round(b[1]);
  const z1 = Math.round(b[2]);
  const dist = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0));
  const steps = Math.max(1, dist * 2);
  let px = x0;
  let py = y0;
  let pz = z0;

  const stamp = (x, y, z) => {
    const c = typeof colorFn === 'function' ? colorFn(x, y, z) : colorFn;
    const za = z0Override !== null ? z0Override : z;
    const zb = z1Override !== null ? z1Override : z + 1;
    boxVox(g, x, y, za, x + 1, y + 1, zb, c, matKey);
  };

  stamp(px, py, pz);
  for (let i = 1; i <= steps; i += 1) {
    const t = i / steps;
    const nx = Math.round(x0 + (x1 - x0) * t);
    const ny = Math.round(y0 + (y1 - y0) * t);
    const nz = Math.round(z0 + (z1 - z0) * t);
    if (nx !== px) {
      px = nx;
      stamp(px, py, pz);
    }
    if (ny !== py) {
      py = ny;
      stamp(px, py, pz);
    }
    if (nz !== pz) {
      pz = nz;
      stamp(px, py, pz);
    }
  }
}

/**
 * Even-aligned 2x2x2 emissive rune block so VoxelCraftGrid.downsample(2) retains emissive_rune cleanly.
 */
function runeBlock2(g, x, y, z, color) {
  const bx = Math.floor(x / 2) * 2;
  const by = Math.floor(y / 2) * 2;
  const bz = Math.floor(z / 2) * 2;
  boxVox(g, bx, by, bz, bx + 1, by + 1, bz + 1, color, MAT.EMISSIVE);
}

/**
 * Rich aged timber grain oriented vertically along polearm shafts.
 */
function poleWoodY(baseHex, grainHex, ringFreq = 0.24) {
  const f = pTimber(baseHex, 0.09);
  return (x, y, z) => {
    const grain = Math.sin(y * 0.16 + x * 1.15 + z * 0.85) * 0.5 + 0.5;
    const ring = Math.sin(y * ringFreq + (x + z) * 0.35) * 0.5 + 0.5;
    return mixShade(f(x, y, z), grainHex, grain * 0.22 + ring * 0.10);
  };
}

// ============================================================================
// 1. pol_morningstar_sunblade_halberd (kingdom_morningstar, T3, vs = 0.014m)
//    Occupied bounds: W=40 (0.560m), H=152 (2.128m), D=12 (0.168m)
// ============================================================================
function morningstarSunbladeHalberd(vs) {
  const matKeys = [
    MAT.TIMBER,
    MAT.IRON,
    MAT.STEEL,
    MAT.BRASS,
    MAT.LEATHER,
    MAT.SILK,
  ];
  const g = createScopedGrid(40, 152, 12, vs, matKeys);
  const cx = 17.5;
  const cz = 5.5;

  const oak = poleWoodY(0x563422, 0x2e1a10, 0.22);
  const steel = pMetal(0xb8c4d0, 0.08);
  const steelEdge = 0xeaf2fa;
  const iron = pMetal(0x4a525e, 0.09);
  const ironDark = pMetal(0x2d333c, 0.08);
  const gold = pMetal(0xdba234, 0.09);
  const goldBright = 0xfae07a;
  const crimson = pFabric(0x9e1b28, 0.09);
  const crimsonDeep = pFabric(0x64101a, 0.08);
  const crimsonTrim = pFabric(0xc8303e, 0.07);

  // Grounded octagonal forged-iron knight butt-shoe (y = 0..13)
  boxVox(g, 15, 0, 3, 20, 2, 8, ironDark, MAT.IRON);
  boxVox(g, 14, 2, 2, 21, 3, 9, gold, MAT.BRASS);
  cylY(g, cx, cz, 3, 12, (t) => 2.55 - t * 0.25, steel, MAT.STEEL);
  discVox(g, cx, 7, cz, 2.75, 2.75, gold, MAT.BRASS);
  discVox(g, cx, 12, cz, 2.8, 2.8, gold, MAT.BRASS);
  discVox(g, cx, 13, cz, 2.45, 2.45, ironDark, MAT.IRON);

  // Walnut-oak halberd shaft (y = 13..95, min 4x4+ so LOD1 stays unbroken)
  cylY(g, cx, cz, 13, 95, () => 2.15, oak, MAT.TIMBER);

  // Two royal leather-wrapped grip stations
  sculptWrappedGrip(g, cx, cz, 22, 36, 2.35, {
    baseHex: 0x4b1d1b,
    wrapHex: 0x8b3328,
    bandHex: 0x2c100f,
    ferruleHex: 0xc9922c,
    baseMat: MAT.LEATHER,
    wrapMat: MAT.LEATHER,
    ferruleMat: MAT.BRASS,
    wrapPitch: 3.4,
    midBand: true,
  });
  sculptWrappedGrip(g, cx, cz, 48, 64, 2.4, {
    baseHex: 0x4b1d1b,
    wrapHex: 0x9b362a,
    bandHex: 0x2c100f,
    ferruleHex: 0xd9a034,
    baseMat: MAT.LEATHER,
    wrapMat: MAT.LEATHER,
    ferruleMat: MAT.BRASS,
    wrapPitch: 3.2,
    midBand: true,
  });

  // Forged steel vertical reinforcement langets along +Z/-Z shaft flanks with brass rivets
  for (const lz of [2, 8]) {
    boxVox(g, 16, 70, lz, 19, 98, lz + 1, iron, MAT.IRON);
    boxVox(g, 17, 72, lz, 18, 96, lz + 1, steel, MAT.STEEL);
    for (let ry = 74; ry <= 94; ry += 6) {
      boxVox(g, 17, ry, lz === 2 ? 2 : 9, 18, ry + 1, lz === 2 ? 2 : 9, goldBright, MAT.BRASS);
    }
  }
  // Ornate brass collar bands locking tassel beneath head socket (y = 89..95)
  discVox(g, cx, 89, cz, 3.3, 3.3, gold, MAT.BRASS);
  discVox(g, cx, 90, cz, 3.6, 3.6, goldBright, MAT.BRASS);
  boxVox(g, 14, 91, 2, 21, 95, 9, ironDark, MAT.IRON);
  // Wide tassel tie ring reaching z = 0..11 cleanly (2 vox thick at both extremes!)
  boxVox(g, 14, 90, 0, 21, 93, 11, gold, MAT.BRASS);
  boxVox(g, 15, 91, 0, 20, 92, 11, crimson, MAT.SILK);

  // Lush pleated crimson silk collar tassel draping downward along all 4 sides (y = 74..91)
  // Front (-Z) and rear (+Z) 2-vox thick drapes lock minZ = 0 and maxZ = 11!
  for (const sideZ of [0, 10]) {
    for (let x = 14; x <= 21; x += 1) {
      const distC = Math.abs(x - cx);
      const len = distC <= 1.6 ? 17 : distC <= 2.6 ? 15 : 12;
      const pleat = ((x % 2) === 0) ? crimson : crimsonDeep;
      boxVox(g, x, 90 - len, sideZ, x, 90, sideZ + 1, (xx, yy, zz) => (yy <= 92 - len ? crimsonTrim(xx, yy, zz) : pleat(xx, yy, zz)), MAT.SILK);
    }
    // Gold bullion knot band around upper tassel waist
    boxVox(g, 14, 86, sideZ, 21, 87, sideZ + 1, goldBright, MAT.BRASS);
  }
  // Side flared crimson silk wings bracing under axe heel & back-beak
  for (const sideX of [12, 22]) {
    boxVox(g, sideX, 88, 3, sideX + 1, 92, 8, gold, MAT.BRASS);
    boxVox(g, sideX, 76, 3, sideX + 1, 87, 8, (x, y, z) => (y <= 78 ? crimsonTrim(x, y, z) : (z % 2 === 0 ? crimson(x, y, z) : crimsonDeep(x, y, z))), MAT.SILK);
    boxVox(g, sideX, 85, 3, sideX + 1, 86, 8, goldBright, MAT.BRASS);
  }

  // Heavy forged head socket & raised 3D gilded Morningstar sunburst medallion (y = 95..119)
  boxVox(g, 14, 95, 2, 21, 119, 9, ironDark, MAT.IRON);
  boxVox(g, 15, 97, 1, 20, 117, 10, iron, MAT.IRON);
  // Twin radiating 8-ray sunburst medallions on front (-Z) & back (+Z) reaching z = 0..11!
  for (const sz of [0, 10]) {
    // Dark recessed circular rim halo behind bright sun rays for crisp contrast
    boxVox(g, 14, 103, sz, 21, 110, sz + 1, ironDark, MAT.IRON);
    // Warm golden core disc with radiant bright center boss
    boxVox(g, 16, 105, sz, 19, 108, sz + 1, gold, MAT.BRASS);
    boxVox(g, 17, 106, sz, 18, 107, sz + 1, goldBright, MAT.BRASS);
    // 4 crisp cardinal tapered sun rays (long vertical & horizontal flares)
    boxVox(g, 17, 98, sz, 18, 103, sz + 1, goldBright, MAT.BRASS);
    boxVox(g, 17, 110, sz, 18, 115, sz + 1, goldBright, MAT.BRASS);
    boxVox(g, 11, 106, sz, 14, 107, sz + 1, goldBright, MAT.BRASS);
    boxVox(g, 21, 106, sz, 24, 107, sz + 1, goldBright, MAT.BRASS);
    // 4 crisp stepped diagonal sun rays (2-vox thick each for LOD1 survival!)
    boxVox(g, 13, 101, sz, 14, 102, sz + 1, gold, MAT.BRASS);
    boxVox(g, 14, 102, sz, 15, 103, sz + 1, goldBright, MAT.BRASS);
    boxVox(g, 21, 101, sz, 22, 102, sz + 1, gold, MAT.BRASS);
    boxVox(g, 20, 102, sz, 21, 103, sz + 1, goldBright, MAT.BRASS);
    boxVox(g, 13, 111, sz, 14, 112, sz + 1, gold, MAT.BRASS);
    boxVox(g, 14, 110, sz, 15, 111, sz + 1, goldBright, MAT.BRASS);
    boxVox(g, 21, 111, sz, 22, 112, sz + 1, gold, MAT.BRASS);
    boxVox(g, 20, 110, sz, 21, 111, sz + 1, goldBright, MAT.BRASS);
  }

  // Sweeping Crescent Axe Blade (+X: x = 20..39, y = 89..125)
  // Upper & lower sweeping forged neck bridges connecting blade cleanly to socket
  boxVox(g, 20, 99, 4, 27, 115, 7, iron, MAT.IRON);
  boxVox(g, 20, 102, 3, 25, 112, 8, ironDark, MAT.IRON);
  boxVox(g, 21, 105, 4, 28, 109, 7, gold, MAT.BRASS);

  for (let y = 88; y <= 126; y += 1) {
    const t = (y - 107) / 19; // -1..+1
    if (Math.abs(t) > 1.0) continue;
    // Dramatic bearded crescent curve: outer arc swells to x = 39 at center, tips sweep toward shaft
    const outerX = Math.round(39.0 - 11.0 * (t * t));
    const innerX = Math.abs(t) < 0.36 ? 21 : Math.round(21.0 + 7.5 * ((Math.abs(t) - 0.32) / 0.68) ** 1.15);
    const xStart = Math.max(20, Math.min(outerX - 2, innerX));
    for (let x = xStart; x <= outerX; x += 1) {
      const edgeDist = outerX - x;
      // Thicker dark forged spine near socket, beveled 2-vox razor cutting edge at outer arc
      if (edgeDist <= 1) {
        boxVox(g, x, y, 5, x, y, 6, steelEdge, MAT.STEEL);
      } else if (edgeDist <= 3) {
        boxVox(g, x, y, 4, x, y, 7, steel, MAT.STEEL);
      } else if (edgeDist === 4 && Math.abs(t) <= 0.86) {
        // Gilded brass sunburst fillet arch following crescent bevel
        boxVox(g, x, y, 4, x, y, 7, goldBright, MAT.BRASS);
      } else if (edgeDist <= 6) {
        boxVox(g, x, y, 4, x, y, 7, iron, MAT.IRON);
      } else {
        boxVox(g, x, y, 4, x, y, 7, ironDark, MAT.IRON);
      }
    }
  }
  // Carve genuine light-through pierced gothic cheek windows cleanly after neck + blade stamping
  clearBoxVox(g, 26, 111, 2, 29, 114, 9);
  clearBoxVox(g, 26, 99, 2, 29, 102, 9);
  // Subtle gilded brass bevel framing the inner cutout rim
  boxVox(g, 25, 111, 4, 25, 114, 7, gold, MAT.BRASS);
  boxVox(g, 25, 99, 4, 25, 102, 7, gold, MAT.BRASS);
  // Sharpened upper & lower crescent horns (solid 2x2x2 bevel tips)
  boxVox(g, 26, 124, 5, 29, 127, 6, steel, MAT.STEEL);
  boxVox(g, 26, 87, 5, 29, 90, 6, steel, MAT.STEEL);
  // Crisp outer center apex reaching x = 39 cleanly
  boxVox(g, 38, 103, 5, 39, 111, 6, steelEdge, MAT.STEEL);
  // Brass rivets framing blade neck
  for (const [rx, ry] of [[22, 101], [22, 113], [27, 107]]) {
    boxVox(g, rx, ry, 3, rx + 1, ry + 1, 8, goldBright, MAT.BRASS);
  }

  // Hooked Armor-Piercing Back-Beak (-X: x = 0..15, y = 100..116)
  // Reinforced socket collar at -X
  boxVox(g, 11, 103, 3, 14, 113, 8, gold, MAT.BRASS);
  boxVox(g, 10, 104, 4, 13, 112, 7, iron, MAT.IRON);
  for (let x = 0; x <= 11; x += 1) {
    const t = 1 - x / 11; // 0 at shaft -> 1 at sharp hooked tip
    // Arches slightly outward then hooks boldly downward like a falcon beak
    const cyB = 109.0 - 7.5 * (t ** 1.7);
    const halfH = Math.max(1.2, 3.6 * (1 - t * 0.68));
    const y0 = Math.round(cyB - halfH);
    const y1 = Math.round(cyB + halfH);
    const za = t > 0.65 ? 5 : 4;
    const zb = t > 0.65 ? 6 : 7;
    boxVox(g, x, y0, za, x, y1, zb, (xx, yy) => {
      if (t > 0.72 || yy <= y0 + 1) return steelEdge;
      if (yy >= y1 - 1) return steel(xx, yy, za);
      return iron(xx, yy, za);
    }, x <= 3 ? MAT.STEEL : MAT.IRON);
  }
  // Sharp hooked tip tooth at x = 0..1
  boxVox(g, 0, 99, 5, 1, 103, 6, steelEdge, MAT.STEEL);
  // Subtle dorsal gilded crest ridge along back-beak root
  boxVox(g, 7, 112, 4, 12, 113, 7, goldBright, MAT.BRASS);

  // Gilded Cross-Guard Wings & Tall Sunburst Spear-Spike (y = 117..151)
  boxVox(g, 12, 117, 3, 23, 121, 8, gold, MAT.BRASS);
  boxVox(g, 10, 119, 4, 25, 122, 7, goldBright, MAT.BRASS);
  // Diamond-bevel awl-pike spearhead
  for (let y = 121; y <= 151; y += 1) {
    const t = (y - 121) / 30;
    const halfW = t < 0.14 ? 3.5 + t * 14 : Math.max(0.8, 5.4 * (1 - (t - 0.14) / 0.86));
    const thickZ = t < 0.65 ? 2.4 : Math.max(0.9, 2.4 - (t - 0.65) * 4.0);
    const x0 = Math.round(cx - halfW);
    const x1 = Math.round(cx + halfW);
    const z0 = Math.max(3, Math.round(cz - thickZ));
    const z1 = Math.min(8, Math.round(cz + thickZ));
    for (let z = z0; z <= z1; z += 1) {
      for (let x = x0; x <= x1; x += 1) {
        const adx = Math.abs(x - cx);
        const adz = Math.abs(z - cz);
        if (adx / Math.max(0.6, halfW) + adz / Math.max(0.6, thickZ) > 1.38) continue;
        if (adx <= 0.8 && y <= 140) {
          setVox(g, x, y, z, y % 4 < 2 ? goldBright : gold(x, y, z), MAT.BRASS);
        } else if (adx >= halfW - 1.2 || y >= 145) {
          setVox(g, x, y, z, steelEdge, MAT.STEEL);
        } else {
          setVox(g, x, y, z, adx <= 1.8 ? iron(x, y, z) : steel(x, y, z), adx <= 1.8 ? MAT.IRON : MAT.STEEL);
        }
      }
    }
  }
  // Crisp 2x2x2 needle apex locking maxY = 151 cleanly
  boxVox(g, 17, 148, 5, 18, 151, 6, steelEdge, MAT.STEEL);

  return {
    grid: g,
    gripVox: [17, 56, 5],
    secondaryVox: [17, 29, 5],
    tipVox: [17, 150, 5],
    axis: [0, 1, 0],
    face: [1, 0, 0],
  };
}

// ============================================================================
// 2. pol_copperanvil_runic_forge_bardiche (commonwealth_copperanvil, T3, vs = 0.014m)
//    Occupied bounds: W=36 (0.504m), H=140 (1.960m), D=12 (0.168m)
// ============================================================================
function copperanvilRunicForgeBardiche(vs) {
  const matKeys = [
    MAT.TIMBER,
    MAT.ENDGRAIN,
    MAT.IRON,
    MAT.STEEL,
    MAT.BRASS,
    MAT.LEATHER,
    MAT.EMISSIVE,
  ];
  const g = createScopedGrid(36, 140, 12, vs, matKeys);
  const cx = 10.5;
  const cz = 5.5;

  const hearthOak = poleWoodY(0x6b472d, 0x3b2415, 0.20);
  const endgrain = pEndgrain(0x472d1c, 0.10);
  const iron = pMetal(0x444952, 0.10);
  const ironDark = pMetal(0x282b32, 0.09);
  const steel = pMetal(0x9ca9b8, 0.08);
  const steelEdge = 0xdbe6f2;
  const bronze = pMetal(0xb87836, 0.10);
  const bronzeBright = 0xe8a856;
  const amber = 0xff9d1a;
  const amberCore = 0xffea78;

  // Heavy Dwarven flat hammer-cap butt shoe grounded at y = 0..12
  boxVox(g, 7, 0, 2, 14, 2, 9, ironDark, MAT.IRON);
  boxVox(g, 8, 2, 3, 13, 3, 8, bronze, MAT.BRASS);
  boxVox(g, 9, 0, 4, 12, 1, 7, endgrain, MAT.ENDGRAIN);
  cylY(g, cx, cz, 3, 11, () => 2.75, iron, MAT.IRON);
  discVox(g, cx, 6, cz, 3.05, 3.05, bronze, MAT.BRASS);
  discVox(g, cx, 11, cz, 3.05, 3.05, bronzeBright, MAT.BRASS);

  // Stout dwarven banded hearth-oak haft (y = 11..120, thick 5x5 core!)
  cylY(g, cx, cz, 11, 120, () => 2.45, hearthOak, MAT.TIMBER);

  // Bronze-riveted iron barrel bands along oak shaft
  for (const ry of [18, 41, 45, 70, 92, 102]) {
    discVox(g, cx, ry, cz, 2.95, 2.95, ironDark, MAT.IRON);
    discVox(g, cx, ry + 1, cz, 3.05, 3.05, bronze, MAT.BRASS);
    // Cardinal bronze rivets
    boxVox(g, 7, ry, 5, 14, ry + 1, 6, bronzeBright, MAT.BRASS);
    boxVox(g, 10, ry, 2, 11, ry + 1, 9, bronzeBright, MAT.BRASS);
  }

  // Dual heavy Dwarven leather grips
  sculptWrappedGrip(g, cx, cz, 21, 37, 2.65, {
    baseHex: 0x4e2e1a,
    wrapHex: 0x9b6634,
    bandHex: 0x2b180d,
    ferruleHex: 0xb87836,
    baseMat: MAT.LEATHER,
    wrapMat: MAT.LEATHER,
    ferruleMat: MAT.BRASS,
    wrapPitch: 3.3,
    midBand: true,
  });
  sculptWrappedGrip(g, cx, cz, 49, 66, 2.7, {
    baseHex: 0x4e2e1a,
    wrapHex: 0xad7238,
    bandHex: 0x2b180d,
    ferruleHex: 0xc8843c,
    baseMat: MAT.LEATHER,
    wrapMat: MAT.LEATHER,
    ferruleMat: MAT.BRASS,
    wrapPitch: 3.0,
    midBand: true,
  });

  // Lower & Upper riveted bronze-strapped bardiche socket collars (locking z = 0..11 cleanly!)
  // Lower tang collar (y = 74..82)
  boxVox(g, 7, 74, 0, 14, 81, 11, ironDark, MAT.IRON);
  boxVox(g, 7, 75, 0, 14, 76, 11, bronze, MAT.BRASS);
  boxVox(g, 7, 79, 0, 14, 80, 11, bronzeBright, MAT.BRASS);
  boxVox(g, 13, 75, 3, 22, 81, 8, iron, MAT.IRON);
  boxVox(g, 14, 77, 2, 20, 79, 9, bronze, MAT.BRASS);

  // Upper main socket eye & rear anvil-poll crown (y = 108..122)
  boxVox(g, 7, 108, 0, 14, 121, 11, ironDark, MAT.IRON);
  boxVox(g, 8, 109, 0, 13, 120, 11, iron, MAT.IRON);
  boxVox(g, 7, 108, 0, 14, 110, 11, bronze, MAT.BRASS);
  boxVox(g, 7, 119, 0, 14, 121, 11, bronzeBright, MAT.BRASS);
  // Endgrain oak crown cap recessed into top finial socket
  boxVox(g, 9, 121, 4, 12, 123, 7, bronze, MAT.BRASS);
  boxVox(g, 9, 122, 4, 12, 124, 7, endgrain, MAT.ENDGRAIN);
  boxVox(g, 8, 124, 3, 13, 126, 8, ironDark, MAT.IRON);
  boxVox(g, 9, 126, 4, 12, 129, 7, bronzeBright, MAT.BRASS);

  // Rear Octagonal Dwarven Hammer-Poll Lug (-X: x = 0..7, y = 110..120)
  boxVox(g, 2, 111, 2, 7, 119, 9, iron, MAT.IRON);
  // Chamfered striking face corners so poll reads like a forged octagonal anvil-hammer
  boxVox(g, 0, 111, 3, 2, 119, 8, ironDark, MAT.IRON);
  boxVox(g, 0, 112, 2, 2, 118, 9, ironDark, MAT.IRON);
  boxVox(g, 0, 112, 3, 1, 118, 8, steel, MAT.STEEL);
  boxVox(g, 4, 110, 1, 6, 120, 10, bronze, MAT.BRASS);
  // Small glowing amber forge-rune inset on rear poll sides (even 2x2x2 aligned!)
  runeBlock2(g, 4, 114, 2, amber);
  runeBlock2(g, 4, 114, 8, amber);

  // Iconic Sweeping Crescent Bardiche Poleaxe Blade (+X: x = 13..35, y = 74..139)
  // Leaves dramatic open negative-space D-window at x = 14..19, y = 82..107!
  for (let y = 74; y <= 139; y += 1) {
    // Parametric curve: outer sweeping blade arc & curved inner spine edge
    let innerX;
    let outerX;
    if (y < 82) {
      // Lower tang sweeps rapidly from shaft socket (x = 14) out to belly lower horn
      const u = (y - 74) / 8;
      innerX = 14;
      outerX = Math.round(20 + u * 7);
    } else if (y <= 108) {
      // Signature bardiche crescent opening: curved blade spine pulls away from haft leaving clean window!
      const u = (y - 82) / 26;
      const arch = Math.sin(u * Math.PI);
      innerX = Math.round(18 + arch * 5.2);
      outerX = Math.round(27 + Math.sin(u * Math.PI * 0.72) * 8.2);
    } else if (y <= 122) {
      // Broad upper eye bridge fused solidly back into upper haft socket (x = 13..35)
      const u = (y - 108) / 14;
      innerX = 13;
      outerX = Math.round(35.0 - u * 2.0);
    } else {
      // Sweeping tall forward-thrusting dwarven apex beak up to y = 139!
      const u = (y - 122) / 17;
      innerX = Math.round(13 + (u ** 1.15) * 9.0);
      outerX = Math.round(33.0 - (u ** 1.05) * 8.0);
    }

    for (let x = innerX; x <= outerX; x += 1) {
      const edgeDist = outerX - x;
      const spineDist = x - innerX;
      if (edgeDist <= 1) {
        // Gleaming honed crescent steel edge (2 vox thick in Z)
        boxVox(g, x, y, 5, x, y, 6, steelEdge, MAT.STEEL);
      } else if (edgeDist <= 3) {
        boxVox(g, x, y, 4, x, y, 7, steel, MAT.STEEL);
      } else if (spineDist <= 1 && y >= 81 && y <= 132) {
        // Thick bronze-riveted structural iron spine rib framing blade & D-window
        const isRivet = (y % 6) < 2;
        boxVox(g, x, y, 3, x, y, 8, isRivet ? bronzeBright : bronze, MAT.BRASS);
      } else if (edgeDist === 4 && y >= 84 && y <= 131) {
        // Bronze trim bevel flanking blade edge
        boxVox(g, x, y, 4, x, y, 7, bronze, MAT.BRASS);
      } else {
        // Forged iron blade belly plate (4 vox thick)
        boxVox(g, x, y, 4, x, y, 7, (xx, yy, zz) => ((xx + yy) % 7 === 0 ? darken(iron(xx, yy, zz), 0.88) : iron(xx, yy, zz)), MAT.IRON);
      }
    }
  }

  // Deeply riveted bronze arch-straps across upper socket-to-blade cheek
  for (const ry of [110, 118]) {
    boxVox(g, 14, ry, 2, 26, ry + 1, 9, bronze, MAT.BRASS);
    for (const rx of [16, 20, 24]) {
      boxVox(g, rx, ry, 2, rx + 1, ry + 1, 9, bronzeBright, MAT.BRASS);
    }
  }

  // Glowing amber EMISSIVE_RUNE molten fuller channel tracing the crescent belly (even 2x2x2 aligned!)
  const amberHot = 0xff7b14;
  const runePts = [
    [22, 86], [24, 90], [26, 94], [26, 98], [26, 102],
    [26, 106], [26, 110], [26, 114], [26, 118], [24, 122], [22, 126],
  ];
  for (let i = 0; i < runePts.length; i += 1) {
    const [rx, ry] = runePts[i];
    const distMid = Math.abs(i - 5);
    const col = distMid <= 1 ? amberCore : distMid <= 3 ? amber : amberHot;
    // Recessed channel rimmed by iron walls so runes glow continuously like molten forge-fire
    runeBlock2(g, rx, ry, 2, col);
    runeBlock2(g, rx, ry, 4, col);
    runeBlock2(g, rx, ry, 6, col);
    runeBlock2(g, rx, ry, 8, col);
    if (i < runePts.length - 1) {
      const [nx, ny] = runePts[i + 1];
      const mx = Math.round((rx + nx) * 0.5);
      const my = Math.round((ry + ny) * 0.5);
      boxVox(g, mx, my, 3, mx + 1, my + 1, 8, amberHot, MAT.EMISSIVE);
    }
  }
  // Sharp crisp upper bardiche beak apex locking maxY = 139 cleanly
  boxVox(g, 20, 134, 4, 24, 136, 7, steel, MAT.STEEL);
  boxVox(g, 21, 136, 5, 24, 137, 6, steelEdge, MAT.STEEL);
  boxVox(g, 22, 138, 5, 23, 139, 6, steelEdge, MAT.STEEL);

  return {
    grid: g,
    gripVox: [10, 58, 5],
    secondaryVox: [10, 28, 5],
    tipVox: [23, 138, 5],
    axis: [0, 1, 0],
    face: [1, 0, 0],
  };
}

// ============================================================================
// 3. pol_silverwoods_moonleaf_glaive (concord_emerald_bough, T3, vs = 0.014m)
//    Occupied bounds: W=30 (0.420m), H=156 (2.184m), D=12 (0.168m)
// ============================================================================
function silverwoodsMoonleafGlaive(vs) {
  const matKeys = [
    MAT.TIMBER,
    MAT.STEEL,
    MAT.IRON,
    MAT.BRASS,
    MAT.GLAZE,
    MAT.SILK,
  ];
  const g = createScopedGrid(30, 156, 12, vs, matKeys);
  const cx = 11.5;
  const cz = 5.5;

  const paleBirch = poleWoodY(0xe6dcc8, 0xbcae92, 0.26);
  const silver = pMetal(0xcad6e2, 0.07);
  const silverEdge = 0xf2f8ff;
  const slateSteel = pMetal(0x637482, 0.08);
  const gold = pMetal(0xdcb044, 0.08);
  const goldBright = 0xfae688;
  const emerald = pGlaze(0x1fb276, 0.08);
  const emeraldBright = pGlaze(0x6af0b2, 0.06);
  const emeraldDark = pGlaze(0x0d6b48, 0.08);
  const sageSilk = pFabric(0x2d8a64, 0.08);
  const sageDeep = pFabric(0x1a543c, 0.08);

  // Grounded tapered silver-leaf butt ferrule with emerald bud tip (y = 0..14)
  boxVox(g, 9, 0, 3, 14, 1, 8, silver, MAT.STEEL);
  boxVox(g, 10, 2, 4, 13, 4, 7, emerald, MAT.GLAZE);
  cylY(g, cx, cz, 4, 14, (t) => 2.25 + t * 0.25, silver, MAT.STEEL);
  discVox(g, cx, 5, cz, 2.55, 2.55, gold, MAT.BRASS);
  discVox(g, cx, 13, cz, 2.65, 2.65, goldBright, MAT.BRASS);

  // Graceful pale-birch elven shaft (y = 14..96, min 4x4 thick!)
  cylY(g, cx, cz, 14, 96, () => 2.05, paleBirch, MAT.TIMBER);

  // Continuous helical golden vine filigree spiraling organically around exposed shaft!
  for (let y = 14; y <= 94; y += 1) {
    if ((y >= 24 && y <= 38) || (y >= 48 && y <= 64)) continue;
    const ang = y * 0.28;
    const vx = Math.round(cx + Math.cos(ang) * 2.1);
    const vz = Math.round(cz + Math.sin(ang) * 2.1);
    setVox(g, vx, y, vz, y % 5 === 0 ? goldBright : gold(vx, y, vz), MAT.BRASS);
    // Secondary leaf bud node every 10 voxels
    if (y % 10 === 0 && y > 16 && y < 90) {
      const lx = Math.round(cx + Math.cos(ang) * 2.6);
      const lz = Math.round(cz + Math.sin(ang) * 2.6);
      boxVox(g, Math.min(vx, lx), y, Math.min(vz, lz), Math.max(vx, lx), y + 1, Math.max(vz, lz), emeraldBright, MAT.GLAZE);
    }
  }

  // Dual emerald-silk wrapped grip stations with gold diamond rings
  sculptWrappedGrip(g, cx, cz, 24, 38, 2.25, {
    baseHex: 0x1d5f44,
    wrapHex: 0xdcb044,
    bandHex: 0x103c2a,
    ferruleHex: 0xdcb044,
    baseMat: MAT.SILK,
    wrapMat: MAT.SILK,
    ferruleMat: MAT.BRASS,
    wrapPitch: 3.4,
    midBand: true,
  });
  sculptWrappedGrip(g, cx, cz, 48, 64, 2.3, {
    baseHex: 0x1d5f44,
    wrapHex: 0x4db888,
    bandHex: 0x103c2a,
    ferruleHex: 0xe6be56,
    baseMat: MAT.SILK,
    wrapMat: MAT.SILK,
    ferruleMat: MAT.BRASS,
    wrapPitch: 3.2,
    midBand: true,
  });

  // Sculpted golden lotus/moonleaf collar & twin curved vine cross-guards (y = 92..106)
  discVox(g, cx, 93, cz, 2.85, 2.85, gold, MAT.BRASS);
  boxVox(g, 8, 94, 0, 15, 97, 11, gold, MAT.BRASS);
  boxVox(g, 9, 95, 0, 14, 96, 11, goldBright, MAT.BRASS);
  // Central collar emerald cabochon gems on +Z/-Z locking z = 0..11 cleanly
  boxVox(g, 10, 97, 0, 13, 101, 1, emerald, MAT.GLAZE);
  boxVox(g, 10, 97, 10, 13, 101, 11, emerald, MAT.GLAZE);
  boxVox(g, 11, 98, 0, 12, 100, 1, emeraldBright, MAT.GLAZE);
  boxVox(g, 11, 98, 10, 12, 100, 11, emeraldBright, MAT.GLAZE);

  // Flowing rear gilded vine scroll & pointed leaf finial (-X reaching x = 0..1 cleanly!)
  line2Vox(g, [9, 96, 5], [3, 99, 5], gold, MAT.BRASS);
  line2Vox(g, [3, 99, 5], [1, 104, 5], goldBright, MAT.BRASS);
  boxVox(g, 0, 102, 4, 2, 105, 7, emerald, MAT.GLAZE);
  boxVox(g, 0, 105, 5, 1, 108, 6, emeraldBright, MAT.GLAZE);
  boxVox(g, 2, 106, 5, 3, 109, 6, emeraldBright, MAT.GLAZE);
  // Lower counter-scroll leaf cradle
  boxVox(g, 3, 95, 4, 7, 97, 7, gold, MAT.BRASS);

  // Graceful trailing sage-emerald silk ribbon streamers draped off front/back collar (y = 74..94)
  for (const sz of [0, 10]) {
    boxVox(g, 9, 80, sz, 11, 93, sz + 1, sageSilk, MAT.SILK);
    boxVox(g, 12, 76, sz, 14, 93, sz + 1, sageDeep, MAT.SILK);
    // Gold ribbon hem bands
    boxVox(g, 9, 80, sz, 11, 81, sz + 1, goldBright, MAT.BRASS);
    boxVox(g, 12, 76, sz, 14, 77, sz + 1, goldBright, MAT.BRASS);
    // Trailing stepped silk swallowtail tips
    boxVox(g, 8, 76, sz, 9, 80, sz + 1, sageDeep, MAT.SILK);
    boxVox(g, 13, 72, sz, 14, 76, sz + 1, sageSilk, MAT.SILK);
  }

  // Sculpted lotus blade socket neck (y = 96..106)
  cylY(g, cx, cz, 96, 105, (t) => 2.5 + t * 0.9, slateSteel, MAT.IRON);
  boxVox(g, 9, 100, 3, 15, 106, 8, gold, MAT.BRASS);

  // Graceful S-curved Elven Moonleaf Glaive Blade (y = 102..155)
  // Sweeps boldly forward to x = 29 around y = 128, then arcs sharply to refined upswept point x = 19..21, y = 155!
  for (let y = 102; y <= 155; y += 1) {
    const t = (y - 102) / 53;
    // Spine curves gracefully forward then hooks subtly straight at apex
    const spineX = 9.0 + Math.sin(t * Math.PI * 0.72) * 8.5 + t * 1.5;
    // Blade belly widens smoothly into an elegant sweeping leaf/crescent
    let bladeWidth;
    if (t < 0.25) {
      bladeWidth = 5.5 + (t / 0.25) * 6.5;
    } else if (t < 0.60) {
      bladeWidth = 12.0 + Math.sin(((t - 0.25) / 0.35) * Math.PI) * 2.2;
    } else {
      bladeWidth = Math.max(1.8, 12.0 * (1 - ((t - 0.60) / 0.40) ** 1.08));
    }
    const xStart = Math.max(6, Math.round(spineX));
    const xEnd = Math.min(29, Math.round(spineX + bladeWidth));

    for (let x = xStart; x <= xEnd; x += 1) {
      const edgeDist = xEnd - x;
      const spineDist = x - xStart;
      if (edgeDist <= 1) {
        // Sweeping razor moon-silver edge (2 vox thick)
        boxVox(g, x, y, 5, x, y, 6, silverEdge, MAT.STEEL);
      } else if (edgeDist <= 3) {
        boxVox(g, x, y, 4, x, y, 7, silver, MAT.STEEL);
      } else if (spineDist <= 1) {
        // Darkened silver-slate spine rib laced with periodic golden vine bands
        const isVine = (y % 7) < 2;
        boxVox(g, x, y, 4, x, y, 7, isVine ? goldBright : slateSteel, isVine ? MAT.BRASS : MAT.IRON);
      } else if (spineDist === 2 && y >= 106 && y <= 146) {
        boxVox(g, x, y, 4, x, y, 7, gold, MAT.BRASS);
      } else if (edgeDist === 4 && y >= 110 && y <= 142) {
        // Crisp glowing emerald-glaze leaf vein inlay running parallel to the silver cutting curve!
        boxVox(g, x, y, 4, x, y, 7, (xx, yy, zz) => (yy % 8 < 3 ? emeraldBright(xx, yy, zz) : emerald(xx, yy, zz)), MAT.GLAZE);
      } else {
        // Dark emerald-tinted steel body framing oval emerald cabochons
        const inGem = Math.abs(x - (spineX + 4.8)) <= 1.2 && (y === 116 || y === 127 || y === 136);
        if (inGem) {
          boxVox(g, x, y, 3, x, y, 8, emeraldBright, MAT.GLAZE);
        } else {
          boxVox(g, x, y, 4, x, y, 7, (xx, yy, zz) => ((xx + yy) % 6 === 0 ? emeraldDark(xx, yy, zz) : slateSteel(xx, yy, zz)), MAT.IRON);
        }
      }
    }
  }

  // Forward-curving golden vine guard hugging lower blade belly (+X)
  line2Vox(g, [14, 100, 4], [22, 106, 4], goldBright, MAT.BRASS, 3, 8);
  // Sculpt razor upswept elven leaf apex (clean curve instead of blunt rectangle!)
  clearBoxVox(g, 19, 149, 3, 24, 155, 8);
  boxVox(g, 19, 149, 4, 22, 151, 7, silver, MAT.STEEL);
  boxVox(g, 21, 149, 5, 22, 151, 6, silverEdge, MAT.STEEL);
  boxVox(g, 19, 152, 5, 21, 153, 6, silverEdge, MAT.STEEL);
  boxVox(g, 18, 154, 5, 19, 155, 6, silverEdge, MAT.STEEL);
  // Belly outer honed rim locking x = 29 cleanly
  boxVox(g, 28, 123, 5, 29, 134, 6, silverEdge, MAT.STEEL);

  return {
    grid: g,
    gripVox: [11, 56, 5],
    secondaryVox: [11, 31, 5],
    tipVox: [18, 154, 5],
    axis: [0, 1, 0],
    face: [1, 0, 0],
  };
}

export const POLEARM_BUILDERS_A = Object.freeze({
  pol_morningstar_sunblade_halberd: morningstarSunbladeHalberd,
  pol_copperanvil_runic_forge_bardiche: copperanvilRunicForgeBardiche,
  pol_silverwoods_moonleaf_glaive: silverwoodsMoonleafGlaive,
});
