/**
 * @file src/content/packs/weapons_tools/ceremonial_standards_and_staves/polearmsB.js
 * Museum-grade procedural micro-voxel builders for Regional Polearms 4 to 6 (vs = 0.014m):
 *   4. pol_blacksail_boarding_harpoon_pike (Black Sail barbed iron whaler harpoon-pike, hemp cord & brass anchor guard)
 *   5. pol_ironthorn_glacial_partisan_spear (Ironthorn alpine winged-blade frosted partisan spear with cyan emissive frost sigil)
 *   6. pol_drow_obsidian_trident_scourge   (Underdark forked obsidian & silver Drow tri-prong war-glaive with violet spiderweb core)
 *
 * Craft invariants:
 * - Explicit canonical materialKeys from docs/architecture_research/semantic_material_table.json
 * - Even grid dimensions with full edge occupancy for 0.00% LOD1 bounds drift
 * - Grounded minY === 0 with 2-vox thick base shoes, shafts >= 4x4, barbs/wings/webs >= 2 vox thick
 * - Strictly 6-connected geometry, zero rawPruned voxels and 1 connected component at BOTH LOD0 and LOD1
 * - Zero Three.js imports, zero static fluids, zero fallback solids
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import {
  MAT,
  boxVox,
  cylY,
  discVox,
  mixShade,
  pFabric,
  pGlaze,
  pMetal,
  pScale,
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
 * so anchor flukes, spiderweb struts, and harpoon barbs survive LOD1 2x2x2 pooling cleanly.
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
 * Even-aligned 2x2x2 emissive rune block guaranteed to survive downsample(2) majority selection.
 */
function runeBlock2(g, x, y, z, color) {
  const bx = Math.floor(x / 2) * 2;
  const by = Math.floor(y / 2) * 2;
  const bz = Math.floor(z / 2) * 2;
  boxVox(g, bx, by, bz, bx + 1, by + 1, bz + 1, color, MAT.EMISSIVE);
}

function saltOakY(baseHex, seamHex) {
  const f = pTimber(baseHex, 0.10);
  return (x, y, z) => {
    const grain = Math.sin(y * 0.18 + x * 1.1) * 0.5 + 0.5;
    const salt = Math.sin(y * 0.08 + z * 0.9) > 0.72 ? 0.18 : 0;
    const c = mixShade(f(x, y, z), seamHex, grain * 0.25);
    return salt > 0 ? mixShade(c, 0x9b9485, salt) : c;
  };
}

// ============================================================================
// 4. pol_blacksail_boarding_harpoon_pike (black_sail_brotherhood, T2, vs = 0.014m)
//    Occupied bounds: W=32 (0.448m), H=148 (2.072m), D=12 (0.168m)
// ============================================================================
function blacksailBoardingHarpoonPike(vs) {
  const matKeys = [
    MAT.TIMBER,
    MAT.IRON,
    MAT.STEEL,
    MAT.BRASS,
    MAT.FABRIC,
    MAT.LEATHER,
  ];
  const g = createScopedGrid(32, 148, 12, vs, matKeys);
  const cx = 15.5;
  const cz = 5.5;

  const oak = saltOakY(0x523925, 0x24170e);
  const iron = pMetal(0x3a4048, 0.10);
  const ironDark = pMetal(0x21252c, 0.09);
  const steel = pMetal(0x9caab8, 0.08);
  const steelEdge = 0xe2ecf6;
  const brass = pMetal(0xc99432, 0.09);
  const brassBright = 0xf2c85e;
  const brassPatina = pMetal(0x4b7768, 0.10);
  const hemp = pFabric(0xc7af80, 0.10);
  const hempDark = pFabric(0x917a50, 0.09);

  // Grounded heavy cast-iron deck ballast shoe & mooring ring cleat (y = 0..13)
  boxVox(g, 13, 0, 3, 18, 2, 8, ironDark, MAT.IRON);
  boxVox(g, 12, 2, 2, 19, 3, 9, brass, MAT.BRASS);
  cylY(g, cx, cz, 3, 12, () => 2.55, iron, MAT.IRON);
  // Nautical mooring eye bracket loop on -X side of butt shoe
  line2Vox(g, [12, 4, 5], [9, 6, 5], brassPatina, MAT.BRASS);
  line2Vox(g, [9, 6, 5], [12, 9, 5], brass, MAT.BRASS);
  discVox(g, cx, 12, cz, 2.8, 2.8, brassBright, MAT.BRASS);

  // Weather-salted shipwreck oak harpoon shaft (y = 12..100, min 4x4 thick!)
  cylY(g, cx, cz, 12, 100, () => 2.2, oak, MAT.TIMBER);

  // Heavy deck barrel-hoops & diagonal hemp deck-cord whip-lashings
  for (const ry of [18, 41, 71, 86]) {
    discVox(g, cx, ry, cz, 2.75, 2.75, ironDark, MAT.IRON);
    discVox(g, cx, ry + 1, cz, 2.8, 2.8, ry === 41 || ry === 86 ? brass : iron, ry === 41 || ry === 86 ? MAT.BRASS : MAT.IRON);
  }
  // Dual hemp-cord wrapped grips over tarred oilskin leather
  sculptWrappedGrip(g, cx, cz, 22, 36, 2.45, {
    baseHex: 0x3b2618,
    wrapHex: 0xc7af80,
    bandHex: 0x876f48,
    ferruleHex: 0xc99432,
    baseMat: MAT.LEATHER,
    wrapMat: MAT.FABRIC,
    ferruleMat: MAT.BRASS,
    wrapPitch: 2.8,
    midBand: true,
  });
  sculptWrappedGrip(g, cx, cz, 50, 66, 2.5, {
    baseHex: 0x3b2618,
    wrapHex: 0xd0ba8a,
    bandHex: 0x876f48,
    ferruleHex: 0xd9a23c,
    baseMat: MAT.LEATHER,
    wrapMat: MAT.FABRIC,
    ferruleMat: MAT.BRASS,
    wrapPitch: 2.6,
    midBand: true,
  });

  // Coiled hemp rigging lanyard tied tightly beneath anchor guard (y = 89..98, locking z = 0..11!)
  boxVox(g, 13, 89, 0, 18, 95, 11, (x, y, z) => ((y + z) % 2 === 0 ? hemp(x, y, z) : hempDark(x, y, z)), MAT.FABRIC);
  // Draped nautical hemp rope lanyard curling naturally along shaft side with brass toggle
  line2Vox(g, [18, 91, 4], [20, 86, 4], hemp, MAT.FABRIC);
  line2Vox(g, [20, 86, 4], [19, 80, 4], hempDark, MAT.FABRIC);
  line2Vox(g, [19, 80, 4], [21, 75, 4], hemp, MAT.FABRIC);
  boxVox(g, 20, 72, 4, 22, 75, 6, brass, MAT.BRASS);

  // Iconic Sweeping Brass Anchor-Fluke Cross-Guard (y = 92..107, spanning x = 0..31!)
  // Thick anchor crown cleat & verdigris bolt collar
  boxVox(g, 12, 92, 0, 19, 98, 11, brass, MAT.BRASS);
  boxVox(g, 13, 93, 0, 18, 97, 11, brassPatina, MAT.BRASS);
  boxVox(g, 14, 94, 0, 17, 96, 11, brassBright, MAT.BRASS);

  for (const dir of [-1, 1]) {
    const xBase = dir < 0 ? 13 : 18;
    const xMid = dir < 0 ? 6 : 25;
    const xTip = dir < 0 ? 1 : 29;
    // Heavy curved brass anchor arm sweeping wide & curving cleanly below harpoon barbs for air separation
    line2Vox(g, [xBase, 95, 5], [xMid, 96, 5], brass, MAT.BRASS, 4, 7);
    line2Vox(g, [xMid, 96, 5], [xTip, 102, 5], brassBright, MAT.BRASS, 4, 7);
    // Flared spade-shaped brass anchor fluke tip locking x = 0..1 and 30..31!
    const fx0 = dir < 0 ? 0 : 28;
    const fx1 = dir < 0 ? 3 : 31;
    boxVox(g, fx0, 101, 4, fx1, 105, 7, brass, MAT.BRASS);
    boxVox(g, dir < 0 ? 0 : 30, 104, 5, dir < 0 ? 1 : 31, 108, 6, brassBright, MAT.BRASS);
    // Inner gusset fluke tooth
    boxVox(g, dir < 0 ? 4 : 26, 99, 4, dir < 0 ? 5 : 27, 103, 7, brassPatina, MAT.BRASS);
  }

  // Heavy forged-iron harpoon socket shank (y = 97..118)
  cylY(g, cx, cz, 97, 118, (t) => 2.6 - t * 0.65, iron, MAT.IRON);
  // Hemp collar cross-wrap tying harpoon base firmly to anchor crown
  boxVox(g, 13, 98, 2, 18, 101, 9, hemp, MAT.FABRIC);
  boxVox(g, 14, 106, 3, 17, 108, 8, brass, MAT.BRASS);

  // Massive Barbed Forged-Iron Whaler Harpoon Spearhead (y = 112..147, crisp gap above anchor tips!)
  // Primary lower sweeping barbed flukes curving sharply downward (y = 112..126)
  for (const dir of [-1, 1]) {
    line2Vox(g, [dir < 0 ? 14 : 17, 125, 5], [dir < 0 ? 7 : 23, 115, 5], ironDark, MAT.IRON, 4, 7);
    line2Vox(g, [dir < 0 ? 6 : 24, 114, 5], [dir < 0 ? 5 : 25, 111, 5], steelEdge, MAT.STEEL, 5, 6);
    // Solid forged barb gusset filling into harpoon blade shoulder
    boxVox(g, dir < 0 ? 9 : 18, 118, 4, dir < 0 ? 14 : 22, 126, 7, iron, MAT.IRON);
    // Honed steel outer barb cutting edge
    boxVox(g, dir < 0 ? 7 : 23, 115, 5, dir < 0 ? 9 : 24, 122, 6, steel, MAT.STEEL);
    // Secondary smaller anti-pullout barb teeth higher up (y = 129..135)
    line2Vox(g, [dir < 0 ? 14 : 17, 135, 5], [dir < 0 ? 10 : 20, 129, 5], steel, MAT.STEEL, 5, 6);
  }

  // Broad diamond-section forged harpoon spear body (y = 116..147)
  for (let y = 116; y <= 147; y += 1) {
    const t = (y - 116) / 31;
    const halfW = t < 0.25 ? 4.8 + t * 5.0 : Math.max(0.8, 6.0 * (1 - (t - 0.25) / 0.75));
    const thickZ = t < 0.68 ? 2.4 : Math.max(0.9, 2.4 - (t - 0.68) * 3.8);
    const x0 = Math.round(cx - halfW);
    const x1 = Math.round(cx + halfW);
    const z0 = Math.max(3, Math.round(cz - thickZ));
    const z1 = Math.min(8, Math.round(cz + thickZ));
    for (let z = z0; z <= z1; z += 1) {
      for (let x = x0; x <= x1; x += 1) {
        const adx = Math.abs(x - cx);
        const adz = Math.abs(z - cz);
        if (adx / Math.max(0.6, halfW) + adz / Math.max(0.6, thickZ) > 1.38) continue;
        if (adx >= halfW - 1.2 || y >= 141) {
          setVox(g, x, y, z, steelEdge, MAT.STEEL);
        } else if (adx <= 1.2) {
          setVox(g, x, y, z, ironDark(x, y, z), MAT.IRON);
        } else {
          setVox(g, x, y, z, adx <= 2.3 ? iron(x, y, z) : steel(x, y, z), adx <= 2.3 ? MAT.IRON : MAT.STEEL);
        }
      }
    }
  }
  // Sharp chisel harpoon tip locking maxY = 147 cleanly
  boxVox(g, 15, 143, 5, 16, 147, 6, steelEdge, MAT.STEEL);

  return {
    grid: g,
    gripVox: [15, 58, 5],
    secondaryVox: [15, 29, 5],
    tipVox: [15, 146, 5],
    axis: [0, 1, 0],
    face: [1, 0, 0],
  };
}

// ============================================================================
// 5. pol_ironthorn_glacial_partisan_spear (marches_ironthorn, T3, vs = 0.014m)
//    Occupied bounds: W=34 (0.476m), H=152 (2.128m), D=12 (0.168m)
// ============================================================================
function ironthornGlacialPartisanSpear(vs) {
  const matKeys = [
    MAT.TIMBER,
    MAT.IRON,
    MAT.STEEL,
    MAT.LEATHER,
    MAT.GLAZE,
    MAT.ICE,
    MAT.EMISSIVE,
  ];
  const g = createScopedGrid(34, 152, 12, vs, matKeys);
  const cx = 16.5;
  const cz = 5.5;

  const frostAsh = (x, y, z) => {
    const f = pTimber(0x525d66, 0.09);
    const grain = Math.sin(y * 0.17 + x * 0.9) * 0.5 + 0.5;
    return mixShade(f(x, y, z), 0x8ea2b2, grain * 0.24);
  };
  const iron = pMetal(0x3a434e, 0.09);
  const ironDark = pMetal(0x21272e, 0.08);
  const steel = pMetal(0xb2c6d8, 0.08);
  const frostGlaze = pGlaze(0x4eb4de, 0.08);
  const frostDeep = pGlaze(0x2a76a0, 0.08);
  const frostIce = pGlaze(0xcbf6ff, 0.05);
  const cyanGlow = 0x3ce6ff;
  const cyanCore = 0xd2fbff;

  // Grounded alpine crampon forged-iron butt shoe (y = 0..13)
  boxVox(g, 14, 0, 3, 19, 2, 8, ironDark, MAT.IRON);
  boxVox(g, 13, 2, 2, 20, 4, 9, iron, MAT.IRON);
  cylY(g, cx, cz, 4, 13, (t) => 2.45 - t * 0.2, iron, MAT.IRON);
  discVox(g, cx, 8, cz, 2.75, 2.75, steel, MAT.STEEL);
  discVox(g, cx, 12, cz, 2.75, 2.75, frostGlaze, MAT.GLAZE);

  // Frosted charcoal-ash war shaft (y = 12..94, min 4x4 thick!)
  cylY(g, cx, cz, 12, 94, () => 2.15, frostAsh, MAT.TIMBER);

  // Iron thorn reinforcement rings along shaft
  for (const ry of [40, 74, 83]) {
    discVox(g, cx, ry, cz, 2.7, 2.7, ironDark, MAT.IRON);
    boxVox(g, 13, ry, 5, 20, ry + 1, 6, steel, MAT.STEEL);
    boxVox(g, 16, ry, 2, 17, ry + 1, 9, steel, MAT.STEEL);
  }

  // Dual winter leather grips
  sculptWrappedGrip(g, cx, cz, 22, 36, 2.35, {
    baseHex: 0x353c48,
    wrapHex: 0x627386,
    bandHex: 0x1e242c,
    ferruleHex: 0x8ea6bc,
    baseMat: MAT.LEATHER,
    wrapMat: MAT.LEATHER,
    ferruleMat: MAT.STEEL,
    wrapPitch: 3.3,
    midBand: true,
  });
  sculptWrappedGrip(g, cx, cz, 50, 66, 2.4, {
    baseHex: 0x353c48,
    wrapHex: 0x7289a0,
    bandHex: 0x1e242c,
    ferruleHex: 0xa6bed4,
    baseMat: MAT.LEATHER,
    wrapMat: MAT.LEATHER,
    ferruleMat: MAT.STEEL,
    wrapPitch: 3.0,
    midBand: true,
  });

  // Wrought-iron rune cage collar locking z = 0..11 cleanly (y = 88..97)
  boxVox(g, 13, 88, 0, 20, 96, 11, ironDark, MAT.IRON);
  boxVox(g, 14, 90, 0, 19, 94, 11, iron, MAT.IRON);
  // Glowing pale-cyan rune gems on front (-Z) and back (+Z) cage faces (even 2x2x2!)
  runeBlock2(g, 16, 92, 0, cyanGlow);
  runeBlock2(g, 16, 92, 10, cyanGlow);
  // Steel cage corner framing brackets
  boxVox(g, 13, 89, 0, 14, 95, 1, steel, MAT.STEEL);
  boxVox(g, 19, 89, 0, 20, 95, 1, steel, MAT.STEEL);
  boxVox(g, 13, 89, 10, 14, 95, 11, steel, MAT.STEEL);
  boxVox(g, 19, 89, 10, 20, 95, 11, steel, MAT.STEEL);

  // Iconic Upward-Swept Winged-Blade Partisan Side Flanges (spanning x = 0..33, y = 92..118!)
  for (const dir of [-1, 1]) {
    for (let s = 0; s <= 15; s += 1) {
      const t = s / 15; // 0 at neck -> 1 at outer wingtip
      const wx = dir < 0 ? 15 - s : 18 + s;
      // Sleek curved alpine hawk-wing sweeping upward to a sharp tapered tip
      const lowY = Math.round(92 + 16.0 * (t ** 1.35));
      const highY = t < 0.72
        ? Math.round(104 + 13.0 * Math.sin(t * Math.PI * 0.7))
        : Math.round(117 - ((t - 0.72) / 0.28) * 6.0);
      const za = t > 0.65 ? 5 : 4;
      const zb = t > 0.65 ? 6 : 7;
      for (let y = lowY; y <= highY; y += 1) {
        if (y === highY || y === highY - 1 || t > 0.85) {
          boxVox(g, wx, y, 5, wx, y, 6, frostIce, MAT.ICE);
        } else if (y === lowY || y === lowY + 1) {
          boxVox(g, wx, y, za, wx, y, zb, frostGlaze, MAT.GLAZE);
        } else if (t < 0.45) {
          boxVox(g, wx, y, za, wx, y, zb, (xx, yy) => ((xx + yy) % 4 === 0 ? steel(xx, yy, za) : iron(xx, yy, za)), MAT.IRON);
        } else {
          boxVox(g, wx, y, za, wx, y, zb, (xx, yy) => (y >= highY - 3 ? frostGlaze(xx, yy, za) : frostDeep(xx, yy, za)), MAT.GLAZE);
        }
      }
    }
    // Lower thorn spur hanging crisply below each wing mid-rib (fused into curved wing underside)
    const sx = dir < 0 ? 6 : 26;
    boxVox(g, sx, 94, 4, sx + 1, 102, 7, frostIce, MAT.ICE);
    // Razor tapered outer wingtip point locking x = 0..1 and x = 32..33 cleanly
    boxVox(g, dir < 0 ? 0 : 32, 108, 5, dir < 0 ? 1 : 33, 111, 6, frostIce, MAT.ICE);
  }

  // Tall Broad Faceted Partisan War-Spear Blade (y = 95..151)
  for (let y = 95; y <= 151; y += 1) {
    const t = (y - 95) / 56;
    const halfW = t < 0.16 ? 5.5 + (t / 0.16) * 2.5 : Math.max(0.8, 8.0 * (1 - ((t - 0.16) / 0.84) ** 1.04));
    const thickZ = t < 0.72 ? 2.5 - t * 0.4 : Math.max(0.9, 2.2 - (t - 0.72) * 4.0);
    const x0 = Math.round(cx - halfW);
    const x1 = Math.round(cx + halfW);
    const z0 = Math.max(3, Math.round(cz - thickZ));
    const z1 = Math.min(8, Math.round(cz + thickZ));
    for (let z = z0; z <= z1; z += 1) {
      for (let x = x0; x <= x1; x += 1) {
        const adx = Math.abs(x - cx);
        const adz = Math.abs(z - cz);
        if (adx / Math.max(0.6, halfW) + adz / Math.max(0.6, thickZ) > 1.38) continue;
        if (adx >= halfW - 1.35 || y >= 145) {
          // Sharp crystalline frosted ice outer bevels
          setVox(g, x, y, z, frostIce(x, y, z), MAT.ICE);
        } else if (adx >= halfW - 3.0) {
          // Faceted translucent-glaze glacial bevel
          setVox(g, x, y, z, (x + y) % 5 < 2 ? frostGlaze(x, y, z) : frostDeep(x, y, z), MAT.GLAZE);
        } else if (adx <= 1.2) {
          // Forged iron & bright steel central spine rib
          setVox(g, x, y, z, adz >= 1.5 ? steel(x, y, z) : iron(x, y, z), adz >= 1.5 ? MAT.STEEL : MAT.IRON);
        } else {
          setVox(g, x, y, z, frostDeep(x, y, z), MAT.GLAZE);
        }
      }
    }
  }

  // Radiant Pale-Cyan EMISSIVE_RUNE Frost Snowflake Sigil inlaid through blade center (even 2x2x2 aligned!)
  for (let y = 104; y <= 130; y += 2) {
    const col = y === 112 || y === 114 ? cyanCore : cyanGlow;
    runeBlock2(g, 16, y, 2, col);
    runeBlock2(g, 16, y, 4, col);
    runeBlock2(g, 16, y, 6, col);
    runeBlock2(g, 16, y, 8, col);
  }
  // Stepped frost-star chevron arms radiating symmetrically on front/back faces
  for (const dx of [-2, 2]) {
    runeBlock2(g, 16 + dx, 112, 2, cyanGlow);
    runeBlock2(g, 16 + dx, 112, 8, cyanGlow);
    runeBlock2(g, 16 + dx, 114, 4, cyanGlow);
    runeBlock2(g, 16 + dx, 114, 6, cyanGlow);
  }
  for (const dx of [-4, 4]) {
    runeBlock2(g, 16 + dx, 108, 3, cyanGlow);
    runeBlock2(g, 16 + dx, 108, 7, cyanGlow);
    runeBlock2(g, 16 + dx, 116, 4, cyanGlow);
    runeBlock2(g, 16 + dx, 116, 6, cyanGlow);
  }
  // Crisp crystalline apex locking maxY = 151 cleanly
  boxVox(g, 16, 148, 5, 17, 151, 6, frostIce, MAT.ICE);

  return {
    grid: g,
    gripVox: [16, 58, 5],
    secondaryVox: [16, 29, 5],
    tipVox: [16, 150, 5],
    axis: [0, 1, 0],
    face: [1, 0, 0],
  };
}

// ============================================================================
// 6. pol_drow_obsidian_trident_scourge (underdark_drow_enclave, T3, vs = 0.014m)
//    Occupied bounds: W=38 (0.532m), H=152 (2.128m), D=12 (0.168m)
// ============================================================================
function drowObsidianTridentScourge(vs) {
  const matKeys = [
    MAT.CHITIN, // 'scale' -> lustrous obsidian carapace!
    MAT.STEEL,
    MAT.IRON,
    MAT.LEATHER,
    MAT.SILK,
    MAT.EMISSIVE,
  ];
  const g = createScopedGrid(38, 152, 12, vs, matKeys);
  const cx = 18.5;
  const cz = 5.5;

  const obsidianBase = pScale(0x1e1828, 0.11);
  const obsidianSheen = pScale(0x3a2a54, 0.10);
  const obsidianTeal = pScale(0x1f2b3a, 0.09);
  const obsidian = (x, y, z) => {
    const band = Math.sin(y * 0.22 + x * 0.65 + z * 0.5);
    if (band > 0.55) return obsidianSheen(x, y, z);
    if (band < -0.58) return obsidianTeal(x, y, z);
    return obsidianBase(x, y, z);
  };
  const obsidianEdge = pScale(0x5b4478, 0.10);
  const silver = pMetal(0xbcc6d4, 0.08);
  const silverBright = 0xeff4fa;
  const darkIron = pMetal(0x282430, 0.09);
  const drowSilk = pFabric(0x705896, 0.09);
  const drowSilkLight = pFabric(0xb09ad4, 0.08);
  const violetGlow = 0xae46ff;
  const violetCore = 0xf0c2ff;

  // Grounded silver-clawed obsidian butt-spike shoe (y = 0..14)
  boxVox(g, 16, 0, 3, 21, 2, 8, silver, MAT.STEEL);
  boxVox(g, 15, 2, 2, 22, 4, 9, obsidian, MAT.CHITIN);
  cylY(g, cx, cz, 4, 14, (t) => 2.45 - t * 0.2, obsidian, MAT.CHITIN);
  for (const [ox, oz] of [[15, 5], [21, 5], [18, 2], [18, 8]]) {
    boxVox(g, ox, 2, oz, ox + 1, 10, oz + 1, silver, MAT.STEEL);
  }
  discVox(g, cx, 13, cz, 2.75, 2.75, silverBright, MAT.STEEL);

  // Faceted obsidian spine shaft wrapped with continuous helical wrought-silver web ribs (y = 13..90)
  cylY(g, cx, cz, 13, 90, () => 2.15, obsidian, MAT.CHITIN);
  for (let y = 14; y <= 88; y += 1) {
    if ((y >= 22 && y <= 36) || (y >= 48 && y <= 64)) continue;
    const ang = y * 0.29;
    const vx = Math.round(cx + Math.cos(ang) * 2.15);
    const vz = Math.round(cz + Math.sin(ang) * 2.15);
    setVox(g, vx, y, vz, y % 4 === 0 ? silverBright : silver(vx, y, vz), MAT.STEEL);
    if (y % 12 === 0) {
      discVox(g, cx, y, cz, 2.65, 2.65, silver, MAT.STEEL);
    }
  }

  // Dual shadow-leather grips with silver ferrule collars
  sculptWrappedGrip(g, cx, cz, 22, 36, 2.35, {
    baseHex: 0x20182a,
    wrapHex: 0x5c4678,
    bandHex: 0x120d1a,
    ferruleHex: 0xbcc6d4,
    baseMat: MAT.LEATHER,
    wrapMat: MAT.LEATHER,
    ferruleMat: MAT.STEEL,
    wrapPitch: 3.3,
    midBand: true,
  });
  sculptWrappedGrip(g, cx, cz, 48, 64, 2.4, {
    baseHex: 0x20182a,
    wrapHex: 0x6f5492,
    bandHex: 0x120d1a,
    ferruleHex: 0xd0d8e4,
    baseMat: MAT.LEATHER,
    wrapMat: MAT.LEATHER,
    ferruleMat: MAT.STEEL,
    wrapPitch: 3.0,
    midBand: true,
  });

  // Ornate wrought-silver collar ring & flowing spider-silk ribbons (y = 74..94, locking z = 0..11!)
  boxVox(g, 15, 88, 0, 22, 93, 11, silver, MAT.STEEL);
  boxVox(g, 16, 89, 0, 21, 92, 11, darkIron, MAT.IRON);
  for (const sz of [0, 10]) {
    boxVox(g, 15, 76, sz, 17, 89, sz + 1, drowSilk, MAT.SILK);
    boxVox(g, 20, 74, sz, 22, 89, sz + 1, drowSilkLight, MAT.SILK);
    // Silver tip bead weights
    boxVox(g, 15, 75, sz, 17, 76, sz + 1, silverBright, MAT.STEEL);
    boxVox(g, 20, 73, sz, 22, 74, sz + 1, silverBright, MAT.STEEL);
  }

  // Sweeping Wrought-Silver Spider-Leg Fork Yoke (y = 92..114, spanning x = 0..37!)
  boxVox(g, 14, 92, 2, 23, 102, 9, obsidian, MAT.CHITIN);
  for (const dir of [-1, 1]) {
    const startX = dir < 0 ? 15 : 21;
    const midX = dir < 0 ? 7 : 29;
    const outerX = dir < 0 ? 2 : 34;
    // Lower sweeping curved yoke arm
    line2Vox(g, [startX, 95, 5], [midX, 99, 5], silver, MAT.STEEL, 3, 8);
    line2Vox(g, [midX, 99, 5], [outerX, 110, 5], silverBright, MAT.STEEL, 3, 8);
    // Gothic lower spider-claw spur
    line2Vox(g, [midX, 98, 5], [dir < 0 ? 4 : 32, 92, 5], obsidianEdge, MAT.CHITIN, 4, 7);

    // Tall S-curved Obsidian Flanking Glaive Prongs (x = 0..9 and x = 28..37, y = 108..141)
    for (let y = 108; y <= 141; y += 1) {
      const t = (y - 108) / 33;
      // Curves smoothly outward then bends gracefully inward toward deadly upper pincer tip
      const offset = 13.5 + Math.sin(t * Math.PI * 0.85) * 4.2 - (t > 0.6 ? ((t - 0.6) / 0.4) * 5.0 : 0);
      const px = Math.round(cx + dir * offset);
      const bw = t < 0.7 ? 2 : 1;
      const xA = Math.max(0, Math.min(37, dir < 0 ? px - bw : px));
      const xB = Math.max(0, Math.min(37, dir < 0 ? px : px + bw));
      for (let x = xA; x <= xB; x += 1) {
        const isOuter = dir < 0 ? x === xA : x === xB;
        const isInner = dir < 0 ? x === xB : x === xA;
        const col = isOuter
          ? silver
          : isInner && y % 4 < 2
            ? obsidianEdge
            : obsidian;
        boxVox(g, x, y, 4, x, y, 7, col, isOuter ? MAT.STEEL : MAT.CHITIN);
      }
      // Glowing violet inner venom vein near mid-prong (even aligned!)
      if (y >= 116 && y <= 128 && y % 4 === 0) {
        const rx = dir < 0 ? xB : xA - 1;
        runeBlock2(g, Math.max(0, Math.min(36, rx)), y, 4, violetGlow);
      }
    }
    // Sculpted outward-sweeping silver-obsidian thorn barb locking x = 0..1 and x = 36..37 cleanly
    line2Vox(g, [dir < 0 ? 3 : 33, 120, 5], [dir < 0 ? 0 : 36, 124, 5], silverBright, MAT.STEEL, 4, 7);
    boxVox(g, dir < 0 ? 0 : 36, 122, 5, dir < 0 ? 1 : 37, 126, 6, silverBright, MAT.STEEL);
    boxVox(g, dir < 0 ? 1 : 35, 119, 4, dir < 0 ? 2 : 36, 123, 7, obsidianEdge, MAT.CHITIN);
    // Razor flanking prong tip
    const tipX = dir < 0 ? 6 : 30;
    boxVox(g, tipX, 139, 5, tipX + 1, 143, 6, silverBright, MAT.STEEL);
  }

  // Blazing Violet EMISSIVE_RUNE Spiderweb Centerpiece & Web Struts (y = 98..118)
  // Heavy silver octagonal frame cradling recessed violet core crossed by wrought-silver web ribs!
  const violetDeep = 0x7620dc;
  boxVox(g, 14, 98, 2, 23, 114, 9, darkIron, MAT.IRON);
  boxVox(g, 15, 97, 2, 22, 115, 9, silver, MAT.STEEL);
  // Recessed blazing violet crystal heart behind web lattice
  for (let y = 100; y <= 112; y += 2) {
    for (let x = 16; x <= 20; x += 2) {
      const isCenter = x === 18 && (y === 104 || y === 106);
      const isMid = Math.abs(x - 18) <= 2 && Math.abs(y - 106) <= 2;
      const col = isCenter ? violetCore : isMid ? violetGlow : violetDeep;
      runeBlock2(g, x, y, 2, col);
      runeBlock2(g, x, y, 4, col);
      runeBlock2(g, x, y, 6, col);
      runeBlock2(g, x, y, 8, col);
    }
  }
  // Crisp outer wrought-silver spiderweb radial spokes & cross-ring across front (-Z=2) and back (+Z=9)
  for (const wz of [2, 9]) {
    boxVox(g, 14, 105, wz, 23, 106, wz, silverBright, MAT.STEEL); // horizontal spoke
    boxVox(g, 18, 97, wz, 19, 115, wz, silverBright, MAT.STEEL);  // vertical spoke
    // Diagonal web spokes bridging corners into center hub
    for (const [dx, dy] of [[15, 99], [16, 101], [17, 103], [22, 99], [21, 101], [20, 103], [15, 112], [16, 110], [17, 108], [22, 112], [21, 110], [20, 108]]) {
      setVox(g, dx, dy, wz, silver, MAT.STEEL);
    }
    // Outer bezel frame rim + luminous center jewel eye
    boxVox(g, 14, 98, wz, 15, 114, wz, silver, MAT.STEEL);
    boxVox(g, 22, 98, wz, 23, 114, wz, silver, MAT.STEEL);
    boxVox(g, 18, 105, wz, 19, 106, wz, violetCore, MAT.EMISSIVE);
  }
  // 2-vox-thick glowing violet spiderweb arc filaments bridging core cleanly into left & right prongs!
  for (const dir of [-1, 1]) {
    line2Vox(g, [dir < 0 ? 14 : 22, 108, 4], [dir < 0 ? 4 : 32, 114, 4], violetGlow, MAT.EMISSIVE, 4, 7);
    line2Vox(g, [dir < 0 ? 14 : 22, 102, 4], [dir < 0 ? 6 : 30, 106, 4], silver, MAT.STEEL, 4, 7);
    line2Vox(g, [dir < 0 ? 10 : 26, 106, 4], [dir < 0 ? 10 : 26, 116, 4], violetGlow, MAT.EMISSIVE, 4, 7);
  }

  // Towering Central Obsidian Trident War-Glaive Prong (y = 112..151)
  // Rear-swept barbed side-fangs just above centerpiece (y = 116..126)
  for (const dir of [-1, 1]) {
    line2Vox(g, [dir < 0 ? 15 : 21, 125, 5], [dir < 0 ? 11 : 25, 118, 5], obsidianEdge, MAT.CHITIN, 4, 7);
    boxVox(g, dir < 0 ? 11 : 25, 117, 5, dir < 0 ? 12 : 26, 121, 6, silverBright, MAT.STEEL);
  }
  for (let y = 113; y <= 151; y += 1) {
    const t = (y - 113) / 38;
    const halfW = t < 0.22 ? 4.2 + (t / 0.22) * 1.4 : Math.max(0.8, 5.6 * (1 - ((t - 0.22) / 0.78) ** 1.05));
    const thickZ = t < 0.72 ? 2.4 : Math.max(0.9, 2.4 - (t - 0.72) * 4.2);
    const x0 = Math.round(cx - halfW);
    const x1 = Math.round(cx + halfW);
    const z0 = Math.max(3, Math.round(cz - thickZ));
    const z1 = Math.min(8, Math.round(cz + thickZ));
    for (let z = z0; z <= z1; z += 1) {
      for (let x = x0; x <= x1; x += 1) {
        const adx = Math.abs(x - cx);
        const adz = Math.abs(z - cz);
        if (adx / Math.max(0.6, halfW) + adz / Math.max(0.6, thickZ) > 1.38) continue;
        if (adx >= halfW - 1.2 || y >= 146) {
          setVox(g, x, y, z, adz >= 0.8 ? obsidianEdge(x, y, z) : silverBright, adz >= 0.8 ? MAT.CHITIN : MAT.STEEL);
        } else if (adx <= 1.0 && adz >= 1.5) {
          setVox(g, x, y, z, silver(x, y, z), MAT.STEEL);
        } else {
          setVox(g, x, y, z, obsidian(x, y, z), MAT.CHITIN);
        }
      }
    }
  }
  // Central blazing violet rune vein running cleanly up spear core (even aligned!)
  for (let y = 116; y <= 136; y += 2) {
    runeBlock2(g, 18, y, 2, y % 4 === 0 ? violetCore : violetGlow);
    runeBlock2(g, 18, y, 8, y % 4 === 0 ? violetCore : violetGlow);
  }
  // Razor central needle tip locking maxY = 151 cleanly
  boxVox(g, 18, 148, 5, 19, 151, 6, silverBright, MAT.STEEL);

  return {
    grid: g,
    gripVox: [18, 56, 5],
    secondaryVox: [18, 29, 5],
    tipVox: [18, 150, 5],
    axis: [0, 1, 0],
    face: [1, 0, 0],
  };
}

export const POLEARM_BUILDERS_B = Object.freeze({
  pol_blacksail_boarding_harpoon_pike: blacksailBoardingHarpoonPike,
  pol_ironthorn_glacial_partisan_spear: ironthornGlacialPartisanSpear,
  pol_drow_obsidian_trident_scourge: drowObsidianTridentScourge,
});
