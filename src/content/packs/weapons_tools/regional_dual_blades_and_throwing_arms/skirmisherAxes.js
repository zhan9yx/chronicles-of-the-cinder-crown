/**
 * @file src/content/packs/weapons_tools/regional_dual_blades_and_throwing_arms/skirmisherAxes.js
 * Museum-grade procedural micro-voxel builders for the 2 regional 1H throwing hatchets:
 *   1. skm_ironthorn_frost_francisca_axe    (marches_ironthorn, curved throwing francisca)
 *   2. skm_copperanvil_runed_miners_hatchet (commonwealth_copperanvil, bearded throwing hatchet)
 *
 * Craft invariants:
 * - Explicit canonical materialKeys from docs/architecture_research/semantic_material_table.json
 * - Even grid dimensions with symmetric 2x2x2 boundary locks for 0.00% LOD0->LOD1 bounds drift
 * - Grounded minY === 0 with 6-connected anatomy (rawPruned === 0 at LOD0 & LOD1)
 * - Even-aligned emissive_rune inlays for crisp LOD1 survival
 * - Valid VoxelV3SurfaceCraft paint() presets only (via sculptHelpers)
 * - Zero Three.js imports, zero static fluids, zero fallback matte materials
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import {
  MAT,
  boxVox,
  clearBoxVox,
  darken,
  discVox,
  ellipsoidVox,
  mixShade,
  pLeather,
  pMetal,
  pTimber,
  setVox,
} from '../monster_race_arsenal/sculptHelpers.js';

function createScopedGrid(dimX, dimY, dimZ, vs, materialKeys) {
  return new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: vs,
    materialKeys: [...materialKeys],
  });
}

/**
 * Stamps a strictly 6-connected 2x2x2-thick line between integer coordinates `a` and `b`
 * so curved hafts, spurs, and edges survive LOD1 downsampling unbroken.
 */
function line2Vox(g, a, b, colorFn, matKey) {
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
    boxVox(g, x, y, z, x + 1, y + 1, z + 1, c, matKey);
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
 * Longitudinal ash / oak wood grain painter along +Y.
 */
function woodGrainY(baseHex, seamHex, variance = 0.09) {
  const f = pTimber(baseHex, variance);
  return (x, y, z) => {
    const ring = Math.sin(y * 0.22 + Math.sin(x * 0.78 + z * 0.65) * 1.45) * 0.5 + 0.5;
    return mixShade(f(x, y, z), seamHex, ring * 0.30);
  };
}

/**
 * Continuous helical wrapped leather/wire grip (zero checkerboard noise).
 */
function sculptHelicalGrip(g, cx, cz, y0, y1, rx, rz, opts) {
  const {
    baseFn,
    wrapFn,
    trimFn,
    baseMat = MAT.LEATHER,
    wrapMat = MAT.BRASS,
    trimMat = MAT.BRASS,
    pitch = 3.6,
    midBand = false,
  } = opts;
  for (let y = y0; y <= y1; y += 1) {
    if (y === y0 || y === y1) {
      discVox(g, cx, y, cz, rx + 0.55, rz + 0.55, trimFn, trimMat);
      continue;
    }
    if (midBand && Math.abs(y - (y0 + y1) * 0.5) <= 0.55) {
      discVox(g, cx, y, cz, rx + 0.55, rz + 0.55, trimFn, trimMat);
      continue;
    }
    const x0 = Math.floor(cx - rx - 0.5);
    const x1 = Math.ceil(cx + rx + 0.5);
    const z0 = Math.floor(cz - rz - 0.5);
    const z1 = Math.ceil(cz + rz + 0.5);
    for (let z = z0; z <= z1; z += 1) {
      for (let x = x0; x <= x1; x += 1) {
        const dx = (x - cx) / Math.max(0.5, rx);
        const dz = (z - cz) / Math.max(0.5, rz);
        const d2 = dx * dx + dz * dz;
        if (d2 <= 1.08) {
          const ang = Math.atan2(dz, dx);
          const wave = Math.sin((y / pitch) * Math.PI * 2 + ang * 1.5);
          if (d2 >= 0.34 && wave > 0.52) {
            const wc = typeof wrapFn === 'function' ? wrapFn(x, y, z) : wrapFn;
            setVox(g, x, y, z, wc, wrapMat);
          } else {
            const bc = typeof baseFn === 'function' ? baseFn(x, y, z) : baseFn;
            setVox(g, x, y, z, bc, baseMat);
          }
        }
      }
    }
  }
}

/**
 * Smooth piecewise linear curve interpolation for Nordic S-curved hafts.
 */
function sampleCurveX(y, pts) {
  if (y <= pts[0][0]) return pts[0][1];
  for (let i = 0; i < pts.length - 1; i += 1) {
    const [y0, x0] = pts[i];
    const [y1, x1] = pts[i + 1];
    if (y <= y1) {
      const t = (y - y0) / Math.max(1e-6, y1 - y0);
      const s = t * t * (3 - 2 * t);
      return x0 + (x1 - x0) * s;
    }
  }
  return pts[pts.length - 1][1];
}

// ============================================================================
// 1. skm_ironthorn_frost_francisca_axe (marches_ironthorn, 1H axe, vs=0.010m)
//    Occupied bounds: W=34 (0.340m), H=62 (0.620m), D=14 (0.140m)
// ============================================================================
function ironthornFrostFranciscaAxe(vs) {
  const matKeys = [
    MAT.IRON,
    MAT.STEEL,
    MAT.BRASS,
    MAT.TIMBER,
    MAT.LEATHER,
    MAT.ICE,
    MAT.EMISSIVE,
  ];
  const g = createScopedGrid(34, 62, 14, vs, matKeys);
  const cz = 6.5;

  const darkSteel = pMetal(0x2f3a48, 0.08);
  const ironDark = darken(0x1c232d, 0.86);
  const steelFrost = pMetal(0x96b0c8, 0.06);
  const edgeFrost = 0xe8f6ff;
  const brass = pMetal(0xa88a50, 0.08);
  const brassBright = 0xdcc07a;
  const ash = woodGrainY(0x8e765a, 0x4f3e2b, 0.09);
  const wolfFur = pLeather(0xbcc6d0, 0.11);
  const wolfDark = pLeather(0x6d7782, 0.10);
  const rawhide = pLeather(0x4b3121, 0.09);
  const rimeIce = pMetal(0x94d8f6, 0.06);
  const frostRune = 0x3fc6ff;
  const frostCore = 0xd8f6ff;

  // Classic Nordic S-curved francisca throwing haft centerline
  const haftPts = [
    [0, 11.5],
    [10, 12.2],
    [22, 10.6],
    [35, 9.2],
    [47, 11.8],
    [57, 13.0],
  ];

  // 1. Grounded forged-iron pommel foot & lanyard collar (y = 0..7, flush y = 0..1)
  boxVox(g, 8, 0, 4, 15, 1, 9, ironDark, MAT.IRON);
  boxVox(g, 8, 2, 4, 15, 4, 9, darkSteel, MAT.IRON);
  boxVox(g, 9, 3, 3, 14, 3, 10, brass, MAT.BRASS);
  // Subtle rear pommel hook-spur locking sturdy base silhouette
  boxVox(g, 6, 1, 5, 8, 4, 8, ironDark, MAT.IRON);
  boxVox(g, 9, 4, 4, 14, 7, 9, brass, MAT.BRASS);

  // 2. Curved ashwood haft (y = 6..56) with crisp ergonomic oval cross-section
  for (let y = 6; y <= 56; y += 1) {
    const cx = sampleCurveX(y, haftPts);
    const rx = y < 10 ? 2.6 : (y >= 42 ? 2.75 : 2.15);
    const rz = y < 10 ? 2.3 : (y >= 42 ? 2.5 : 2.0);
    discVox(g, cx, y, cz, rx, rz, ash, MAT.TIMBER);
  }

  // 3. Thick wolf-fur grip wrap with rawhide lacing & brass ferrules (y = 8..24)
  for (let y = 8; y <= 24; y += 1) {
    const cx = sampleCurveX(y, haftPts);
    if (y === 8 || y === 9 || y === 23 || y === 24) {
      discVox(g, cx, y, cz, 2.85, 2.75, y === 9 || y === 23 ? brassBright : brass, MAT.BRASS);
      continue;
    }
    const tuft = Math.sin(y * 1.15) * 0.45;
    const rx = 2.9 + tuft;
    const rz = 2.8 + tuft * 0.85;
    for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z += 1) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x += 1) {
        const dx = (x - cx) / rx;
        const dz = (z - cz) / rz;
        const d2 = dx * dx + dz * dz;
        if (d2 > 1.06) continue;
        const ang = Math.atan2(dz, dx);
        const lacing = Math.sin(y * 0.95 + ang * 2.0);
        const crossLace = Math.sin(y * 0.95 - ang * 2.0);
        const shag = Math.sin(y * 1.8 + Math.round(ang * 3) * 1.3);
        if (d2 >= 0.45 && (lacing > 0.72 || crossLace > 0.78)) {
          setVox(g, x, y, z, rawhide(x, y, z), MAT.LEATHER);
        } else if (shag > 0.25) {
          setVox(g, x, y, z, wolfFur(x, y, z), MAT.LEATHER);
        } else {
          setVox(g, x, y, z, wolfDark(x, y, z), MAT.LEATHER);
        }
      }
    }
  }
  // Small sculpted wolf-fur collar tufts blended snugly into top edge of grip
  boxVox(g, 7, 19, 5, 8, 22, 8, wolfFur, MAT.LEATHER);
  boxVox(g, 13, 19, 5, 14, 22, 8, wolfFur, MAT.LEATHER);

  // Mid-haft decorative Nordic ash grip-ring & brass band
  boxVox(g, 7, 31, 4, 12, 33, 9, ironDark, MAT.IRON);
  boxVox(g, 8, 32, 3, 11, 32, 10, brassBright, MAT.BRASS);

  // 4. Forged-iron riveted axe eye socket, cheek langets & top wedge (y = 40..57)
  //    Eye cheek armor plates lock exact z = 0..1 and z = 12..13!
  boxVox(g, 8, 42, 2, 17, 54, 11, darkSteel, MAT.IRON);
  boxVox(g, 9, 44, 0, 16, 53, 1, ironDark, MAT.IRON);
  boxVox(g, 9, 44, 12, 16, 53, 13, ironDark, MAT.IRON);
  // Corner brass socket rivets on both eye cheeks
  for (const rx of [9, 15]) {
    for (const ry of [44, 52]) {
      boxVox(g, rx, ry, 0, rx + 1, ry + 1, 1, brassBright, MAT.BRASS);
      boxVox(g, rx, ry, 12, rx + 1, ry + 1, 13, brassBright, MAT.BRASS);
    }
  }
  // Reinforced iron cheek-langets hugging ash haft downward
  boxVox(g, 8, 35, 5, 9, 43, 8, ironDark, MAT.IRON);
  boxVox(g, 13, 35, 5, 14, 43, 8, ironDark, MAT.IRON);
  setVox(g, 8, 38, 6, brassBright, MAT.BRASS);
  setVox(g, 14, 38, 7, brassBright, MAT.BRASS);
  // Sleek tapered haft crown & dark-iron locking wedge tipped with frost bevel (y = 54..57)
  boxVox(g, 10, 54, 4, 15, 55, 9, ash, MAT.TIMBER);
  boxVox(g, 11, 55, 5, 14, 56, 8, ironDark, MAT.IRON);
  boxVox(g, 12, 56, 5, 13, 57, 8, steelFrost, MAT.STEEL);

  // 5. Rear balance counter-poll lug & frost-etched ice-spur (locks x = 0..1!)
  boxVox(g, 4, 45, 3, 8, 52, 10, ironDark, MAT.IRON);
  boxVox(g, 2, 46, 4, 5, 51, 9, darkSteel, MAT.IRON);
  boxVox(g, 2, 47, 3, 3, 50, 10, brass, MAT.BRASS);
  // Crisp tapered frost-steel back spike locking x = 0..1
  boxVox(g, 0, 47, 5, 2, 50, 8, steelFrost, MAT.STEEL);
  boxVox(g, 0, 48, 5, 1, 49, 8, edgeFrost, MAT.STEEL);

  // 6. Signature sweeping curved Nordic francisca axe head (x = 16..33, y = 34..61)
  //    Upper spine arches steeply upward into a fierce throwing horn;
  //    lower belly cuts sharply upward then flares dramatically forward!
  for (let x = 16; x <= 33; x += 1) {
    const t = (x - 16) / 17; // 0 = eye throat, 1 = curved edge center/tips
    // Sweeping upward curve of classic Frankish/Nordic francisca profile
    const yTop = 53.0 + Math.pow(t, 0.85) * 9.0;
    const yBot = t < 0.35
      ? 43.0 - t * 6.0
      : 40.9 - Math.pow((t - 0.35) / 0.65, 1.15) * 9.5;
    // Slight convex curve forward on cutting edge
    const edgeShift = 1.0 - Math.pow((t - 0.5), 2) * 2.0;

    const iy0 = Math.max(30, Math.round(yBot));
    const iy1 = Math.min(61, Math.round(yTop));
    const halfThick = t < 0.25 ? 4.4 - t * 5.0 : Math.max(1.0, 3.1 * (1 - t * 0.72));

    for (let y = iy0; y <= iy1; y += 1) {
      const vt = (y - iy0) / Math.max(1, iy1 - iy0);
      // Hollow arc scoop near upper belly creates authentic dynamic curve
      const edgeCurveX = 33.4 - Math.pow(vt - 0.56, 2) * 7.8;
      if (x > edgeCurveX + 0.35) continue;

      const distToEdge = edgeCurveX - x;
      const isEdge = distToEdge <= 1.85;
      const isFrostBand = distToEdge > 1.85 && distToEdge <= 4.3;
      const isSpineRim = y >= iy1 - 1 && t <= 0.78;
      const isLowerBeardTrim = y <= iy0 + 1 && t <= 0.68;

      const zSpan = isEdge
        ? 0.55
        : (isFrostBand ? 1.5 : Math.max(1.5, halfThick * (1 - 0.25 * Math.abs(vt - 0.5))));
      const z0 = Math.max(1, Math.round(cz - zSpan));
      const z1 = Math.min(12, Math.round(cz + zSpan));

      if (isEdge) {
        boxVox(g, x, y, 5, x, y, 8, distToEdge <= 0.9 ? edgeFrost : steelFrost(x, y, 6), MAT.STEEL);
      } else if (isFrostBand) {
        boxVox(g, x, y, z0, x, y, z1, (edgeShift > 0.6 && vt > 0.22 && vt < 0.85) ? rimeIce(x, y, 6) : steelFrost(x, y, 6),
          (Math.abs(vt - 0.5) < 0.16 && distToEdge > 2.6) ? MAT.ICE : MAT.STEEL);
      } else if (isSpineRim || isLowerBeardTrim) {
        boxVox(g, x, y, z0, x, y, z1, steelFrost(x, y, 6), MAT.STEEL);
      } else {
        boxVox(g, x, y, z0, x, y, z1, darkSteel(x, y, 6), MAT.IRON);
      }
    }
  }

  // Smooth curved upper forward throwing horn locking y = 60..61 gracefully
  line2Vox(g, [18, 54, 6], [28, 59, 6], steelFrost, MAT.STEEL);
  boxVox(g, 28, 58, 5, 30, 61, 8, steelFrost, MAT.STEEL);
  boxVox(g, 29, 60, 5, 30, 61, 8, edgeFrost, MAT.STEEL);
  // Tapered convex francisca edge peak locking x = 32..33 strictly at belly center
  boxVox(g, 31, 45, 5, 32, 54, 8, steelFrost, MAT.STEEL);
  boxVox(g, 32, 47, 5, 33, 52, 8, edgeFrost, MAT.STEEL);
  // Swept lower francisca beard point
  line2Vox(g, [20, 41, 6], [27, 36, 6], darkSteel, MAT.IRON);
  boxVox(g, 27, 34, 5, 29, 37, 8, edgeFrost, MAT.STEEL);

  // 7. Glowing pale-blue frost rune inlay on BOTH blade cheeks (even 2x2x2 aligned for LOD1!)
  for (const fz of [2, 10]) {
    // Dark recessed frame channel
    boxVox(g, 18, 44, fz, 25, 53, fz + 1, ironDark, MAT.IRON);
    // Vertical rune stave (x=20..21)
    boxVox(g, 20, 44, fz, 21, 53, fz + 1, frostRune, MAT.EMISSIVE);
    // Diagonal rune branches forming crisp Nordic Hagalaz / Frost-Spear glyph
    boxVox(g, 22, 48, fz, 23, 51, fz + 1, frostRune, MAT.EMISSIVE);
    boxVox(g, 24, 50, fz, 25, 51, fz + 1, frostCore, MAT.EMISSIVE);
    boxVox(g, 22, 46, fz, 23, 47, fz + 1, frostCore, MAT.EMISSIVE);
    boxVox(g, 24, 44, fz, 25, 45, fz + 1, frostRune, MAT.EMISSIVE);
    // Bright icy core node
    boxVox(g, 20, 48, fz, 21, 49, fz + 1, frostCore, MAT.EMISSIVE);
  }
  // Rime ice frost-crystal accent on the rear eye shoulder
  boxVox(g, 10, 48, 0, 13, 49, 1, frostRune, MAT.EMISSIVE);
  boxVox(g, 10, 48, 12, 13, 49, 13, frostRune, MAT.EMISSIVE);

  return {
    grid: g,
    gripVox: [11, 16, 6],
    tipVox: [30, 60, 6],
    axis: [0, 1, 0],
    face: [0, 0, 1],
  };
}

// ============================================================================
// 2. skm_copperanvil_runed_miners_hatchet (commonwealth_copperanvil, 1H axe, vs=0.010m)
//    Occupied bounds: W=36 (0.360m), H=64 (0.640m), D=16 (0.160m)
// ============================================================================
function copperanvilRunedMinersHatchet(vs) {
  const matKeys = [
    MAT.IRON,
    MAT.STEEL,
    MAT.BRASS,
    MAT.TIMBER,
    MAT.LEATHER,
    MAT.EMISSIVE,
  ];
  const g = createScopedGrid(36, 64, 16, vs, matKeys);
  const cx = 13.5;
  const cz = 7.5;

  const iron = pMetal(0x363d47, 0.08);
  const ironDark = darken(0x1f242c, 0.85);
  const steel = pMetal(0x9caaba, 0.06);
  const steelBright = 0xeaf2fa;
  const bronze = pMetal(0xc48032, 0.08);
  const bronzeDark = darken(0x7c4a1c, 0.80);
  const bronzeBright = 0xf4c65e;
  const oak = woodGrainY(0x5f3a20, 0x2f1b0e, 0.09);
  const leather = pLeather(0x56321e, 0.09);
  const leatherCord = pLeather(0x8c5634, 0.08);
  const runeAmber = 0xff9e1c;
  const runeCore = 0xffea7e;

  // 1. Grounded heavy octagonal iron-shod oak haft butt (y = 0..7, flush y = 0..1)
  boxVox(g, 10, 0, 4, 17, 1, 11, ironDark, MAT.IRON);
  boxVox(g, 9, 2, 3, 18, 4, 12, bronze, MAT.BRASS);
  boxVox(g, 10, 4, 4, 17, 7, 11, iron, MAT.IRON);
  // Corner forged bronze heel studs
  boxVox(g, 9, 2, 3, 10, 3, 4, bronzeBright, MAT.BRASS);
  boxVox(g, 17, 2, 3, 18, 3, 4, bronzeBright, MAT.BRASS);
  boxVox(g, 9, 2, 11, 10, 3, 12, bronzeBright, MAT.BRASS);
  boxVox(g, 17, 2, 11, 18, 3, 12, bronzeBright, MAT.BRASS);

  // 2. Iron-shod oak haft body (y = 7..56)
  for (let y = 7; y <= 56; y += 1) {
    discVox(g, cx, y, cz, 2.7, 2.6, oak, MAT.TIMBER);
    // Steel side reinforcement strips on flanking edges leaving warm oak front/back exposed
    setVox(g, 11, y, 7, iron(11, y, 7), MAT.IRON);
    setVox(g, 11, y, 8, iron(11, y, 8), MAT.IRON);
    setVox(g, 16, y, 7, iron(16, y, 7), MAT.IRON);
    setVox(g, 16, y, 8, iron(16, y, 8), MAT.IRON);
  }

  // 3. Helical wrapped russet leather throwing grip with twin bronze collars (y = 8..24)
  sculptHelicalGrip(g, cx, cz, 8, 24, 2.85, 2.8, {
    baseFn: leather,
    wrapFn: leatherCord,
    trimFn: bronzeBright,
    baseMat: MAT.LEATHER,
    wrapMat: MAT.LEATHER,
    trimMat: MAT.BRASS,
    pitch: 3.4,
    midBand: false,
  });

  // Heavy bronze haft collar rings & cheek-langets strapping axe eye down the oak haft
  for (const cy of [30, 37]) {
    boxVox(g, 10, cy, 4, 17, cy + 2, 11, ironDark, MAT.IRON);
    boxVox(g, 11, cy + 1, 3, 16, cy + 1, 12, bronze, MAT.BRASS);
  }
  boxVox(g, 10, 29, 6, 11, 41, 9, steel, MAT.STEEL);
  boxVox(g, 16, 29, 6, 17, 41, 9, steel, MAT.STEEL);
  boxVox(g, 12, 30, 4, 15, 41, 5, ironDark, MAT.IRON);
  boxVox(g, 12, 30, 10, 15, 41, 11, ironDark, MAT.IRON);

  // 4. Chunky Dwarven Riveted Bronze Eye Collar (x = 9..18, y = 40..57, locking z = 0..15!)
  boxVox(g, 9, 40, 2, 18, 56, 13, ironDark, MAT.IRON);
  boxVox(g, 10, 41, 1, 17, 55, 14, iron, MAT.IRON);
  // Proud front & back riveted bronze armor cheek plates locking z = 0..1 and z = 14..15
  boxVox(g, 9, 42, 0, 18, 54, 1, bronze, MAT.BRASS);
  boxVox(g, 9, 42, 14, 18, 54, 15, bronze, MAT.BRASS);
  // Corner raised gilded-bronze rivets
  for (const rx of [9, 17]) {
    for (const ry of [42, 53]) {
      boxVox(g, rx, ry, 0, rx + 1, ry + 1, 1, bronzeBright, MAT.BRASS);
      boxVox(g, rx, ry, 14, rx + 1, ry + 1, 15, bronzeBright, MAT.BRASS);
    }
  }
  // Center amber hearthstone rivet gem on bronze collar cheeks (even 2x2 aligned!)
  boxVox(g, 13, 47, 0, 14, 49, 1, runeAmber, MAT.EMISSIVE);
  boxVox(g, 13, 47, 14, 14, 49, 15, runeAmber, MAT.EMISSIVE);

  // 5. Rear Counter-Spike Piercing Lug (x = 0..9, y = 43..53, locking x = 0..1!)
  boxVox(g, 6, 43, 4, 9, 53, 11, bronzeDark, MAT.BRASS);
  boxVox(g, 4, 44, 5, 7, 52, 10, bronze, MAT.BRASS);
  boxVox(g, 2, 45, 5, 5, 51, 10, ironDark, MAT.IRON);
  boxVox(g, 2, 46, 6, 4, 50, 9, steel, MAT.STEEL);
  // Armor-piercing diamond rear spike locking exact x = 0..1
  boxVox(g, 0, 47, 6, 2, 49, 9, steelBright, MAT.STEEL);

  // 6. Top Hexagonal Bronze Crown & Thrusting Finial Spike (locking y = 62..63!)
  boxVox(g, 10, 56, 4, 17, 57, 11, bronze, MAT.BRASS);
  boxVox(g, 11, 57, 5, 16, 59, 10, ironDark, MAT.IRON);
  boxVox(g, 12, 59, 6, 15, 61, 9, steel, MAT.STEEL);
  boxVox(g, 13, 61, 6, 14, 63, 9, steelBright, MAT.STEEL);

  // 7. Broad-Cheeked Dwarven Bearded Throwing Hatchet Blade (x = 18..35, y = 26..59)
  //    Deep carved beard cutaway at x = 18..22, y = 26..38 keeps the oak haft silhouette crisp!
  for (let x = 18; x <= 35; x += 1) {
    const t = (x - 18) / 17;
    // Upper edge rises steadily outward; lower beard drops deeply behind the curved front belly
    const yTop = 53.0 + Math.pow(t, 0.78) * 6.4;
    const yBot = t < 0.22
      ? 40.5 - t * 28.0
      : 34.3 - Math.pow((t - 0.22) / 0.78, 0.85) * 8.2;

    const iy0 = Math.max(26, Math.round(yBot));
    const iy1 = Math.min(59, Math.round(yTop));
    const halfZ = t < 0.22 ? 4.8 - t * 4.5 : Math.max(1.2, 3.8 * (1 - t * 0.65));

    for (let y = iy0; y <= iy1; y += 1) {
      const vt = (y - iy0) / Math.max(1, iy1 - iy0);
      // Broad gently convex dwarven chopping edge peaking around x = 35
      const edgeX = 35.4 - Math.pow(vt - 0.50, 2) * 8.6;
      if (x > edgeX + 0.35) continue;

      const dEdge = edgeX - x;
      const isEdge = dEdge <= 1.8;
      const isBevel = dEdge > 1.8 && dEdge <= 4.1;
      const isBronzeRim = (y <= iy0 + 1 || y >= iy1 - 1) && t <= 0.72;

      const z0 = Math.max(2, Math.round(cz - (isEdge ? 0.6 : halfZ)));
      const z1 = Math.min(13, Math.round(cz + (isEdge ? 0.6 : halfZ)));

      if (isEdge) {
        boxVox(g, x, y, 6, x, y, 9, dEdge <= 0.9 ? steelBright : steel(x, y, 7), MAT.STEEL);
      } else if (isBevel) {
        boxVox(g, x, y, z0, x, y, z1, steel(x, y, 7), MAT.STEEL);
      } else if (isBronzeRim) {
        boxVox(g, x, y, z0, x, y, z1, bronze(x, y, 7), MAT.BRASS);
      } else {
        boxVox(g, x, y, z0, x, y, z1, iron(x, y, 7), MAT.IRON);
      }
    }
  }
  // Carve crisp beard notch behind lower hanging axe hook so haft gap shines cleanly
  clearBoxVox(g, 18, 26, 2, 20, 39, 13);
  // Bronze trim lip framing the top horn & lower beard heel
  boxVox(g, 18, 52, 4, 24, 54, 11, bronzeBright, MAT.BRASS);
  boxVox(g, 21, 33, 5, 25, 35, 10, bronze, MAT.BRASS);
  // Curved front cutting-edge lock strictly centered around belly peak (x = 34..35)
  boxVox(g, 33, 38, 6, 34, 48, 9, steel, MAT.STEEL);
  boxVox(g, 34, 40, 6, 35, 46, 9, steelBright, MAT.STEEL);

  // 8. Geometric Amber Rune Edge Inlay across BOTH broad axe cheeks (even 2x2x2 aligned!)
  //    Strictly contained inside solid dark-iron cheek borders (zero hanging protrusions!)
  for (const fz of [3, 11]) {
    // Recessed dark iron rune trough framing bright dwarven anvil-T chevron glyph
    boxVox(g, 20, 37, fz, 29, 50, fz + 1, ironDark, MAT.IRON);
    // Horizontal top anvil brow bar
    boxVox(g, 22, 48, fz, 29, 49, fz + 1, runeAmber, MAT.EMISSIVE);
    // Vertical rune edge ridge toward cutting bevel
    boxVox(g, 28, 38, fz, 29, 49, fz + 1, runeAmber, MAT.EMISSIVE);
    // Crisp lower anvil foot bar
    boxVox(g, 22, 38, fz, 29, 39, fz + 1, runeAmber, MAT.EMISSIVE);
    // Inner glowing anvil diamond core with dark waist notch
    boxVox(g, 24, 42, fz, 25, 45, fz + 1, runeCore, MAT.EMISSIVE);
    boxVox(g, 26, 42, fz, 27, 43, fz + 1, runeAmber, MAT.EMISSIVE);
    // Keep recessed cheek framing sharp around lower beard (replaces dangling orange pip)
    boxVox(g, 26, 36, fz, 27, 37, fz + 1, bronzeDark, MAT.BRASS);
  }

  return {
    grid: g,
    gripVox: [13, 16, 7],
    tipVox: [13, 62, 7],
    axis: [0, 1, 0],
    face: [0, 0, 1],
  };
}

export const SKIRMISHER_AXE_BUILDERS = Object.freeze({
  skm_ironthorn_frost_francisca_axe: ironthornFrostFranciscaAxe,
  skm_copperanvil_runed_miners_hatchet: copperanvilRunedMinersHatchet,
});
