/**
 * @file src/content/packs/weapons_tools/regional_heavy_greatweapons/heavyB.js
 * Museum-grade procedural micro-voxel builders for Regional Heavy Greatweapons 4 to 6:
 *   4. hvy_steppe_nomad_curved_nodachi_saber  (Sweeping steppe cavalry war-saber w/ ring-pommel)
 *   5. hvy_cinder_obsidian_executioner_blade  (Jagged notched obsidian cult greatblade w/ ember veins)
 *   6. hvy_silverwoods_heartwood_warstaff_maul (Gnarled birch elven druid maul cradling heartstone)
 *
 * Craft invariants:
 * - Explicit canonical materialKeys from docs/architecture_research/semantic_material_table.json
 * - Even grid dimensions with symmetric 2-vox boundary locks for 0.00% LOD1 bounds drift
 * - Grounded minY === 0 with >= 2-vox thick base contact, 2-vox thick guards, runes & prongs
 * - Bold inlays aligned onto even 2x2 cells so emissive_rune / scale / glaze survive LOD1 pooling
 * - Remember MAT.CHITIN maps to canonical 'scale' in sculptHelpers.js
 * - Zero Three.js imports, zero static fluids, zero fallback solids
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import {
  MAT,
  boxVox,
  darken,
  discVox,
  ellipsoidVox,
  mixShade,
  pEndgrain,
  pFabric,
  pGlaze,
  pLeather,
  pMetal,
  pScale,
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
 * Stamps a strictly 6-connected 2x2x2-thick line between integer coordinates `a` and `b`.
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
 * Sweeps a strictly 6-connected 3D tubular prong along `{ x, y, z, rx, rz }` control points.
 */
function sweepProng(g, pts, colorFn, matFn) {
  for (let seg = 0; seg < pts.length - 1; seg += 1) {
    const a = pts[seg];
    const b = pts[seg + 1];
    const dist = Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z);
    const steps = Math.max(6, Math.ceil(dist * 2.5));
    let px = Math.round(a.x);
    let py = Math.round(a.y);
    let pz = Math.round(a.z);
    for (let s = 0; s <= steps; s += 1) {
      const lt = s / steps;
      const gt = (seg + lt) / Math.max(1, pts.length - 1);
      const fx = a.x + (b.x - a.x) * lt;
      const fy = a.y + (b.y - a.y) * lt;
      const fz = a.z + (b.z - a.z) * lt;
      const r = a.r + (b.r - a.r) * lt;
      const ix = Math.round(fx);
      const iy = Math.round(fy);
      const iz = Math.round(fz);
      const mat = typeof matFn === 'function' ? matFn(gt, ix, iy, iz) : matFn;
      const col = typeof colorFn === 'function' ? colorFn(gt, ix, iy, iz) : colorFn;
      if (ix !== px) ellipsoidVox(g, ix, py, pz, r, r, r, col, mat);
      if (iy !== py) ellipsoidVox(g, ix, iy, pz, r, r, r, col, mat);
      if (iz !== pz) ellipsoidVox(g, ix, iy, iz, r, r, r, col, mat);
      ellipsoidVox(g, fx, fy, fz, r, r, r, col, mat);
      px = ix;
      py = iy;
      pz = iz;
    }
  }
}

/**
 * Pale silver-birch bark painter with authentic dark horizontal lenticel dashes.
 */
function paleBirchBark(baseHex, lenticelHex) {
  const f = pTimber(baseHex, 0.06);
  return (x, y, z) => {
    const band = Math.floor(y / 3);
    const hash = Math.sin(band * 12.9898 + Math.atan2(z - 11.5, x - 16.5) * 3.1) * 43758.5453;
    const frac = hash - Math.floor(hash);
    const c = f(x, y, z);
    if (frac > 0.78 && (y % 3 === 0)) {
      return mixShade(c, lenticelHex, 0.62);
    }
    return mixShade(c, 0xf2ede0, (Math.sin(y * 0.14) * 0.5 + 0.5) * 0.14);
  };
}

/**
 * Damascus/folded saber steel painter with flowing longitudinal temper waves.
 */
function saberSteelY(baseHex, brightHex, darkHex) {
  const f = pMetal(baseHex, 0.05);
  return (x, y, z) => {
    const hamon = Math.sin(y * 0.30 + x * 0.45) * 0.5 + 0.5;
    const c = f(x, y, z);
    if (hamon > 0.76) return mixShade(c, brightHex, 0.35);
    if (hamon < 0.22) return mixShade(c, darkHex, 0.22);
    return c;
  };
}

// ============================================================================
// 4. hvy_steppe_nomad_curved_nodachi_saber (neutral_steppe_nomad_khanate, T3, vs=0.014m)
//    Occupied bounds: W=28 (0.392m), H=132 (1.848m), D=10 (0.140m)
// ============================================================================
function steppeNomadCurvedNodachiSaber(vs) {
  const matKeys = [
    MAT.STEEL,
    MAT.IRON,
    MAT.BRASS,
    MAT.GLAZE,
    MAT.FABRIC,
    MAT.SILK,
    MAT.LEATHER,
  ];
  const g = createScopedGrid(28, 132, 10, vs, matKeys);
  const cz = 4.5;

  const saberSteel = saberSteelY(0xbac6d4, 0xecf2f8, 0x727e8e);
  const razorEdge = pMetal(0xe8f0f8, 0.04);
  const gunmetalSpine = pMetal(0x3a404a, 0.09);
  const gold = pMetal(0xdba53b, 0.08);
  const goldBright = 0xf8da74;
  const bronzeDark = darken(0x936420, 0.76);
  const crimsonLacquer = pGlaze(0x961c1a, 0.07);
  const crimsonBright = 0xc92c28;
  const crimsonCloth = pFabric(0x8e1e1c, 0.08);
  const ochreSilk = pFabric(0xdc9d2e, 0.07);
  const ivorySilk = pFabric(0xeae0c8, 0.06);
  const oxbloodLeather = pLeather(0x4f1816, 0.09);

  // Open gilded-bronze steppe cavalry RING-POMMEL grounded cleanly at y = 0..1 with crisp center void!
  const prCX = 13.5;
  const prCY = 5.5;
  for (let y = 0; y <= 11; y += 1) {
    for (let x = 8; x <= 19; x += 1) {
      const dx = (x - prCX) / 5.2;
      const dy = (y - prCY) / 5.2;
      const d = Math.hypot(dx, dy);
      if (d <= 1.06 && d >= 0.48) {
        const isRim = d >= 0.85 || y <= 1 || y >= 10;
        boxVox(g, x, y, 3, x, y, 6, isRim ? goldBright : gold(x, y, 4), MAT.BRASS);
      }
    }
  }
  // Flat grounded ring-foot plinth (locks y = 0..1, z = 2..7 cleanly!)
  boxVox(g, 11, 0, 3, 16, 1, 6, bronzeDark, MAT.BRASS);
  // Crisp crimson-and-ochre tassel bound seamlessly beneath side of ring collar (zero float!)
  boxVox(g, 18, 5, 4, 21, 9, 5, crimsonCloth, MAT.FABRIC);
  boxVox(g, 19, 2, 4, 21, 4, 5, ochreSilk, MAT.SILK);
  boxVox(g, 19, 0, 4, 20, 1, 5, ivorySilk, MAT.SILK);
  // Scalloped gilded neck collar joining ring-pommel cleanly to grip base (y = 10..13)
  boxVox(g, 11, 10, 2, 16, 13, 7, gold, MAT.BRASS);
  boxVox(g, 11, 11, 2, 16, 12, 7, crimsonLacquer, MAT.GLAZE);

  // Helper: smooth nomadic saber spine centerline curve X(y) sweeping dramatically across 28 voxels!
  // Grip sweeps slightly forward (+X), mid-blade swells wide right (+X=26..27), tip hooks fiercely left (-X=0..1)!
  const saberCenterX = (y) => {
    if (y <= 40) {
      const t = (y - 12) / 28;
      return 13.5 + t * 4.5; // 13.5 -> 18.0
    }
    const t = (y - 40) / 91; // 0..1 across long blade
    // Classic sweeping crescent arch: arches slightly right to peak ~20.5 around t=0.45, then sweeps smoothly to x=5 at tip!
    return 18.0 + Math.sin(t * Math.PI * 0.72) * 3.8 - Math.pow(t, 2.05) * 16.5;
  };

  // Long curved two-handed crimson-and-ochre diamond-wrapped grip (y = 13..40)
  for (let y = 13; y <= 40; y += 1) {
    const gx = saberCenterX(y);
    const isEndCollar = y <= 14 || y >= 39;
    const isMidBand = y === 26 || y === 27;
    const x0 = Math.round(gx - 2.4);
    const x1 = Math.round(gx + 2.4);
    if (isEndCollar || isMidBand) {
      boxVox(g, x0, y, 2, x1, y, 7, isMidBand ? goldBright : gold, MAT.BRASS);
      continue;
    }
    for (let z = 2; z <= 7; z += 1) {
      for (let x = x0; x <= x1; x += 1) {
        const dx = (x - gx) / 2.5;
        const dz = (z - cz) / 2.5;
        if (dx * dx + dz * dz > 1.15) continue;
        // Bold crimson & ochre diagonal diamond tsuka-wrap via continuous helical wave!
        const ang = Math.atan2(dz, dx);
        const h1 = Math.sin((y / 5.0) * Math.PI * 2 + ang * 1.0);
        const h2 = Math.sin((y / 5.0) * Math.PI * 2 - ang * 1.0);
        const isEdge = Math.abs(dz) > 0.65 || Math.abs(dx) > 0.65;
        if (isEdge && h1 > 0.35) {
          setVox(g, x, y, z, ochreSilk(x, y, z), MAT.SILK);
        } else if (isEdge && h2 > 0.45) {
          setVox(g, x, y, z, crimsonCloth(x, y, z), MAT.FABRIC);
        } else {
          setVox(g, x, y, z, oxbloodLeather(x, y, z), MAT.LEATHER);
        }
      }
    }
  }

  // Ornate steppe disc/winged gilded-bronze crossguard locking z = 0..9!
  const guardCX = Math.round(saberCenterX(40));
  boxVox(g, guardCX - 6, 39, 1, guardCX + 6, 42, 8, gold, MAT.BRASS);
  boxVox(g, guardCX - 5, 40, 0, guardCX + 5, 41, 9, goldBright, MAT.BRASS);
  // Upward-curving steppe knuckle horn on cutting side (+X, locks x = 26..27!)
  line2Vox(g, [guardCX + 4, 40, 4], [26, 46, 4], gold, MAT.BRASS);
  boxVox(g, 26, 46, 3, 27, 49, 6, goldBright, MAT.BRASS);
  // Recessed crimson lacquer guard panel
  boxVox(g, guardCX - 4, 39, 2, guardCX + 4, 42, 7, crimsonLacquer, MAT.GLAZE);
  boxVox(g, guardCX - 3, 40, 1, guardCX + 3, 41, 8, goldBright, MAT.BRASS);

  // Sculpted sweeping curved brass SPINE GUARD hugging back arc (-X) upward from y = 41..68!
  for (let y = 41; y <= 68; y += 1) {
    const cx = saberCenterX(y);
    const backX = Math.round(cx - 3.6);
    const thickZ = y <= 56 ? [2, 7] : [3, 6];
    boxVox(g, backX, y, thickZ[0], backX + 2, y, thickZ[1], gold, MAT.BRASS);
    // Scalloped raised bronze dorsal teeth along outer spine guard
    if (y % 4 === 0 || y % 4 === 1) {
      boxVox(g, backX - 1, y, 3, backX, y, 6, y < 56 ? goldBright : bronzeDark, MAT.BRASS);
    }
    // Crimson lacquer decorative seam along spine guard side cheeks
    if (y <= 60) {
      boxVox(g, backX + 1, y, 2, backX + 1, y, 2, crimsonBright, MAT.GLAZE);
      boxVox(g, backX + 1, y, 7, backX + 1, y, 7, crimsonBright, MAT.GLAZE);
    }
  }
  // Habaki blade-collar sleeve anchoring guard tightly into steel blade
  boxVox(g, guardCX - 3, 42, 2, guardCX + 3, 47, 7, gunmetalSpine, MAT.IRON);
  boxVox(g, guardCX - 2, 43, 1, guardCX + 2, 46, 8, goldBright, MAT.BRASS);

  // Monumental sweeping curved nodachi war-saber blade (y = 44..131)
  for (let y = 44; y <= 131; y += 1) {
    const t = (y - 44) / 87;
    const cx = saberCenterX(y);
    // Saber flares slightly at cavalry yelman chopping belly (t=0.68..0.82), then sweeps to razor beak tip!
    let width;
    if (t < 0.72) {
      width = 5.4 + Math.sin(t * Math.PI) * 1.1;
    } else if (t < 0.88) {
      width = 6.2; // iconic widened saber yelman false-edge!
    } else {
      const tipT = (t - 0.88) / 0.12;
      width = 6.2 * (1 - tipT * 0.65);
    }

    const backX = Math.max(0, Math.round(cx - width * 0.45));
    const edgeX = Math.min(27, Math.round(cx + width * 0.55));

    for (let x = backX; x <= edgeX; x += 1) {
      const rel = (x - backX) / Math.max(1, edgeX - backX);
      if (rel <= 0.24) {
        // Thick reinforced gunmetal back-spine (mune)
        const isYelmanFalseEdge = t > 0.78;
        boxVox(
          g,
          x,
          y,
          isYelmanFalseEdge ? 4 : 3,
          x,
          y,
          isYelmanFalseEdge ? 5 : 6,
          isYelmanFalseEdge ? razorEdge : gunmetalSpine,
          isYelmanFalseEdge ? MAT.STEEL : MAT.IRON
        );
      } else if (rel <= 0.36 && t < 0.68) {
        // Thin gilded bronze fuller accent strip along mid-spine
        boxVox(g, x, y, 4, x, y, 5, gold, MAT.BRASS);
      } else if (rel >= 0.78 || x === edgeX) {
        // Gleaming bright-silver curved razor cutting edge (ha)
        boxVox(g, x, y, 4, x, y, 5, razorEdge(x, y, 4), MAT.STEEL);
      } else {
        // Mid brushed Damascus-steel blade cheek
        boxVox(g, x, y, 3, x, y, 6, saberSteel(x, y, 4), MAT.STEEL);
      }
    }
  }

  // Swept razor cavalry tip locking exact x = 0..1 and y = 130..131 (clean gleaming curved arc!)
  boxVox(g, 1, 126, 4, 5, 127, 5, saberSteel, MAT.STEEL);
  boxVox(g, 0, 127, 4, 3, 129, 5, razorEdge, MAT.STEEL);
  boxVox(g, 0, 130, 4, 1, 131, 5, razorEdge, MAT.STEEL);

  return {
    grid: g,
    gripVox: [16, 33, 4],
    secondaryVox: [14, 18, 4],
    tipVox: [1, 130, 4],
    axis: [0, 1, 0],
    face: [0, 0, 1],
  };
}

// ============================================================================
// 5. hvy_cinder_obsidian_executioner_blade (cinder_abyss_cult, T3, vs=0.014m)
//    Occupied bounds: W=34 (0.476m), H=126 (1.764m), D=12 (0.168m)
// ============================================================================
function cinderObsidianExecutionerBlade(vs) {
  const matKeys = [
    MAT.CHITIN, // canonical 'scale' for glossy fractured volcanic obsidian!
    MAT.IRON,
    MAT.STEEL,
    MAT.BRASS,
    MAT.LEATHER,
    MAT.FABRIC,
    MAT.EMISSIVE,
  ];
  const g = createScopedGrid(34, 126, 12, vs, matKeys);
  const cx = 16.5;
  const cz = 5.5;

  const obsidian = pScale(0x1b1721, 0.09);
  const obsidianEdge = pScale(0x4b425b, 0.08);
  const iron = pMetal(0x282a30, 0.10);
  const ironHighlight = pMetal(0x4a4e58, 0.08);
  const charredSteel = pMetal(0x7c747a, 0.09);
  const scorchedBronze = pMetal(0x8e5d32, 0.09);
  const sootHide = pLeather(0x211b1e, 0.10);
  const ashCrimson = pFabric(0x7c2019, 0.09);
  const emberOrange = 0xff5a12;
  const emberGold = 0xffce54;

  // Spiked blackened-iron ember-cage pommel grounded flat at y = 0..1!
  boxVox(g, 14, 0, 3, 19, 1, 8, iron, MAT.IRON);
  boxVox(g, 13, 1, 2, 20, 3, 9, ironHighlight, MAT.IRON);
  // Central molten-orange glowing ember heart inside cage (even-aligned 2x2!)
  boxVox(g, 15, 4, 4, 18, 7, 7, emberOrange, MAT.EMISSIVE);
  boxVox(g, 16, 4, 4, 17, 7, 7, emberGold, MAT.EMISSIVE);
  // 4 forged vertical blackened-iron cage bars
  boxVox(g, 13, 3, 2, 14, 9, 3, iron, MAT.IRON);
  boxVox(g, 19, 3, 2, 20, 9, 3, iron, MAT.IRON);
  boxVox(g, 13, 3, 8, 14, 9, 9, iron, MAT.IRON);
  boxVox(g, 19, 3, 8, 20, 9, 9, iron, MAT.IRON);
  // Upper crown collar + spiked bronze studs
  boxVox(g, 13, 8, 2, 20, 10, 9, iron, MAT.IRON);
  boxVox(g, 14, 10, 3, 19, 11, 8, scorchedBronze, MAT.BRASS);

  // Brutal charred-hide & ash-crimson two-handed grip with forged mid-knuckle spine bands (y = 11..35)
  for (let y = 11; y <= 35; y += 1) {
    const isBand = y === 12 || y === 23 || y === 24 || y === 34 || y === 35;
    if (isBand) {
      discVox(g, cx, y, cz, 2.8, 2.5, iron, MAT.IRON);
      boxVox(g, 13, y, 5, 20, y, 6, charredSteel, MAT.STEEL); // iron rib lugs
      continue;
    }
    for (let z = 3; z <= 8; z += 1) {
      for (let x = 14; x <= 19; x += 1) {
        const dx = (x - cx) / 2.6;
        const dz = (z - cz) / 2.2;
        if (dx * dx + dz * dz > 1.15) continue;
        const ang = Math.atan2(dz, dx);
        const cord = Math.sin((y / 3.8) * Math.PI * 2 + ang);
        if (cord > 0.56) {
          setVox(g, x, y, z, ashCrimson(x, y, z), MAT.FABRIC);
        } else {
          setVox(g, x, y, z, sootHide(x, y, z), MAT.LEATHER);
        }
      }
    }
  }

  // Horned blackened-iron Abyssal crossguard locking x = 0..33 and z = 0..11!
  boxVox(g, 11, 35, 1, 22, 44, 10, iron, MAT.IRON);
  boxVox(g, 13, 37, 0, 20, 42, 11, ironHighlight, MAT.IRON);
  // Central vertical molten cult-eye sigil glowing fiercely on front (+Z) & back (-Z) (even-aligned 2x2!)
  boxVox(g, 15, 38, 0, 18, 43, 1, emberOrange, MAT.EMISSIVE);
  boxVox(g, 16, 40, 0, 17, 41, 0, emberGold, MAT.EMISSIVE);
  boxVox(g, 15, 38, 10, 18, 43, 11, emberOrange, MAT.EMISSIVE);
  boxVox(g, 16, 40, 11, 17, 41, 11, emberGold, MAT.EMISSIVE);
  // Twin aggressive upward-curving forged demonic iron bull-horns (x = 0..33)
  for (const dir of [-1, 1]) {
    const startX = dir < 0 ? 11 : 21;
    const midX = dir < 0 ? 5 : 27;
    const tipX = dir < 0 ? 1 : 31;
    line2Vox(g, [startX, 38, 5], [midX, 42, 5], iron, MAT.IRON);
    line2Vox(g, [midX, 42, 5], [tipX, 51, 5], ironHighlight, MAT.IRON);
    // Lower serrated iron knuckle tooth beneath horn
    line2Vox(g, [startX, 36, 5], [dir < 0 ? 7 : 25, 35, 5], scorchedBronze, MAT.BRASS);
    // Thick horn root reinforcement & glowing ember vent notch at horn crook
    boxVox(g, dir < 0 ? 8 : 23, 37, 2, dir < 0 ? 10 : 25, 42, 9, iron, MAT.IRON);
    boxVox(g, dir < 0 ? 8 : 24, 40, 4, dir < 0 ? 9 : 25, 41, 7, emberOrange, MAT.EMISSIVE);
    // Outer horn spike lock at exact x = 0..1 & x = 32..33 with bold Z thickness!
    const hx0 = dir < 0 ? 0 : 32;
    boxVox(g, hx0, 49, 3, hx0 + 1, 55, 8, charredSteel, MAT.STEEL);
    boxVox(g, hx0, 54, 4, hx0 + 1, 57, 7, emberOrange, MAT.EMISSIVE);
  }

  // Heavy forged obsidian executioner greatblade (y = 43..125)
  // Asymmetric jagged bite notches carved straight into both edges for ruthless silhouette!
  const leftNotches = [[60, 63], [86, 89], [106, 108]];
  const rightNotches = [[70, 73], [96, 99]];
  const inNotch = (y, list) => list.some(([a, b]) => y >= a && y <= b);

  for (let y = 43; y <= 125; y += 1) {
    const t = (y - 43) / 82;
    // Broad brutal flaring executioner slab ending in dramatic angled guillotine square-chop shear!
    let halfW = 5.4 + t * 2.4;
    let x0 = Math.max(4, Math.round(cx - halfW));
    let x1 = Math.min(29, Math.round(cx + halfW));
    if (y >= 117) {
      // Menacing asymmetric diagonal guillotine bevel (tall hooked back corner + slanted chopping edge!)
      const ct = y - 117;
      x0 = Math.max(4, Math.round(cx - halfW + ct * 0.25));
      x1 = Math.min(29, Math.round(cx + halfW - ct * 1.15));
    }

    // Carve unmistakable deep jagged bite notches (4 vox deep so LOD1 retains brutal serration!)
    if (inNotch(y, leftNotches)) x0 += 4;
    if (inNotch(y, rightNotches)) x1 -= 4;
    // Pronounced hooked back-spur near top chop corner (y = 114..119)
    if (y >= 114 && y <= 119) x0 = Math.max(4, x0 - 2);

    for (let x = x0; x <= x1; x += 1) {
      const dist = Math.abs(x - cx) / Math.max(1, halfW);
      const isOuterEdge = x <= x0 + 1 || x >= x1 - 1 || y >= 122;
      const zLo = isOuterEdge ? 5 : 4;
      const zHi = isOuterEdge ? 6 : 7;
      boxVox(
        g,
        x,
        y,
        zLo,
        x,
        y,
        zHi,
        isOuterEdge ? obsidianEdge(x, y, 5) : obsidian(x, y, 5),
        MAT.CHITIN
      );
      // Slight proud faceted obsidian rib down blade center (z = 3..8)
      if (dist < 0.34 && y < 118) {
        boxVox(g, x, y, 3, x, y, 8, obsidian(x, y, 3), MAT.CHITIN);
      }
    }
  }

  // Heavy blackened-iron spine clamps & bronze bolts riveting obsidian slab above guard (y = 43..58)
  boxVox(g, 11, 44, 2, 22, 49, 9, iron, MAT.IRON);
  boxVox(g, 12, 50, 3, 21, 56, 8, ironHighlight, MAT.IRON);
  boxVox(g, 11, 46, 2, 12, 47, 9, scorchedBronze, MAT.BRASS);
  boxVox(g, 21, 46, 2, 22, 47, 9, scorchedBronze, MAT.BRASS);

  // Branching molten-orange EMBER CRACKS veining dramatically through the obsidian slab!
  // Every crack segment is 2x2 aligned in X/Y and spans front+back faces so zero cracks disappear at LOD1!
  const drawEmberVein = (x0, y0, x1, y1, core = false) => {
    const dist = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
    const steps = Math.max(1, dist * 2);
    for (let i = 0; i <= steps; i += 1) {
      const t = i / steps;
      const vx = Math.round(x0 + (x1 - x0) * t);
      const vy = Math.round(y0 + (y1 - y0) * t);
      boxVox(g, vx, vy, 3, vx + 1, vy + 1, 8, core ? emberGold : emberOrange, MAT.EMISSIVE);
    }
  };

  // Main central fissure meandering from guard eye upward to top chop bevel
  drawEmberVein(16, 48, 14, 66, false);
  drawEmberVein(14, 66, 18, 86, true);
  drawEmberVein(18, 86, 14, 104, false);
  drawEmberVein(14, 104, 16, 118, true);
  // Forking lightning-ember side cracks bleeding straight out toward carved notches!
  drawEmberVein(14, 62, 11, 62, true);
  drawEmberVein(16, 72, 20, 72, false);
  drawEmberVein(18, 86, 22, 92, false);
  drawEmberVein(16, 86, 12, 88, true);
  drawEmberVein(16, 98, 20, 98, true);
  drawEmberVein(14, 106, 11, 108, false);
  // Glowing molten fissure notch accent locking top crown peak at y = 124..125
  boxVox(g, 15, 122, 4, 18, 125, 7, obsidianEdge, MAT.CHITIN);
  boxVox(g, 16, 122, 5, 17, 125, 6, emberOrange, MAT.EMISSIVE);

  return {
    grid: g,
    gripVox: [16, 28, 5],
    secondaryVox: [16, 16, 5],
    tipVox: [16, 124, 5],
    axis: [0, 1, 0],
    face: [0, 0, 1],
  };
}

// ============================================================================
// 6. hvy_silverwoods_heartwood_warstaff_maul (concord_emerald_bough, T3, vs=0.014m)
//    Occupied bounds: W=34 (0.476m), H=128 (1.792m), D=24 (0.336m)
// ============================================================================
function silverwoodsHeartwoodWarstaffMaul(vs) {
  const matKeys = [
    MAT.TIMBER,
    MAT.ENDGRAIN,
    MAT.BRASS,
    MAT.GLAZE,
    MAT.FABRIC,
    MAT.LEATHER,
    MAT.EMISSIVE,
  ];
  const g = createScopedGrid(34, 128, 24, vs, matKeys);
  const cx = 16.5;
  const cz = 11.5;

  const birch = paleBirchBark(0xd6cfc0, 0x4c4438);
  const birchHeart = pEndgrain(0xb6a58a, 0.08);
  const bronze = pMetal(0xb58d46, 0.09);
  const bronzeBright = 0xe8c770;
  const bronzeDark = darken(0x785928, 0.74);
  const emeraldGlaze = pGlaze(0x1f8c54, 0.08);
  const mossCloth = pFabric(0x2f5a39, 0.09);
  const russetLeather = pLeather(0x634028, 0.09);
  const heartGold = 0xffb220;
  const heartEmerald = 0x2cd87c;
  const heartCore = 0xffea72;

  // Root-flared bronze-shod druid ferrule butt grounded cleanly at y = 0..14!
  boxVox(g, 13, 0, 8, 20, 2, 15, bronzeDark, MAT.BRASS);
  boxVox(g, 14, 2, 9, 19, 6, 14, bronze, MAT.BRASS);
  // 4 sculpted root-toes fanning slightly to y=0..8 strapped with bronze bands
  for (const [dx, dz] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
    sweepProng(
      g,
      [
        { x: cx + dx * 4.5, y: 1.5, z: cz + dz * 4.5, r: 1.7 },
        { x: cx + dx * 3.0, y: 6.0, z: cz + dz * 3.0, r: 1.9 },
        { x: cx + dx * 1.4, y: 12.0, z: cz + dz * 1.4, r: 2.0 },
      ],
      (gt, x, y, z) => (gt < 0.35 ? bronze(x, y, z) : birch(x, y, z)),
      (gt) => (gt < 0.35 ? MAT.BRASS : MAT.TIMBER)
    );
  }
  boxVox(g, 13, 7, 8, 20, 9, 15, bronzeBright, MAT.BRASS);
  boxVox(g, 15, 0, 10, 18, 2, 13, birchHeart, MAT.ENDGRAIN);

  // Subtle organically gnarled S-twisted pale-birch greatstaff shaft (y = 10..88)
  const shaftX = (y) => cx + Math.sin((y - 10) * 0.085) * 1.35;
  const shaftZ = (y) => cz + Math.cos((y - 10) * 0.075) * 0.9;

  for (let y = 10; y <= 88; y += 1) {
    const sx = shaftX(y);
    const sz = shaftZ(y);
    // Shaft thickens gracefully at upper root-knot chalice (y = 74..88)
    const r = y > 74 ? 2.6 + ((y - 74) / 14) * 2.4 : 2.65 + Math.sin(y * 0.25) * 0.18;
    const isGripLow = y >= 20 && y <= 36;
    const isGripHigh = y >= 48 && y <= 64;
    const isBronzeBand = (y >= 18 && y <= 19) || (y >= 37 && y <= 38) || (y >= 46 && y <= 47) || (y >= 65 && y <= 66) || (y >= 78 && y <= 80);

    for (let z = Math.floor(sz - r - 1); z <= Math.ceil(sz + r + 1); z += 1) {
      for (let x = Math.floor(sx - r - 1); x <= Math.ceil(sx + r + 1); x += 1) {
        const dx = x - sx;
        const dz = z - sz;
        const d = Math.hypot(dx, dz);
        if (d > r + 0.15) continue;
        if (isBronzeBand) {
          setVox(g, x, y, z, y >= 78 ? bronzeBright : bronze(x, y, z), MAT.BRASS);
        } else if (isGripLow || isGripHigh) {
          const ang = Math.atan2(dz, dx);
          const helix = Math.sin((y / 4.0) * Math.PI * 2 + ang);
          if (d >= r - 1.1 && helix > 0.5) {
            setVox(g, x, y, z, russetLeather(x, y, z), MAT.LEATHER);
          } else {
            setVox(g, x, y, z, mossCloth(x, y, z), MAT.FABRIC);
          }
        } else {
          // Living spiral emerald vine coiled snugly around pale-birch bark!
          const ang = Math.atan2(dz, dx);
          const vine = Math.sin(y * 0.22 + ang * 1.0);
          if (d >= r - 0.95 && vine > 0.80) {
            setVox(g, x, y, z, emeraldGlaze(x, y, z), MAT.GLAZE);
          } else {
            setVox(g, x, y, z, birch(x, y, z), MAT.TIMBER);
          }
        }
      }
    }
  }

  // Sculpted flaring birch-and-bronze lotus pedestal chalice beneath heartstone (y = 84..95)
  discVox(g, cx, 85, cz, 5.8, 5.2, bronze, MAT.BRASS);
  discVox(g, cx, 88, cz, 6.2, 5.6, birch, MAT.TIMBER);
  discVox(g, cx, 90, cz, 5.2, 4.8, bronzeBright, MAT.BRASS);
  boxVox(g, 14, 91, 9, 19, 94, 14, bronze, MAT.BRASS);
  boxVox(g, 15, 93, 10, 18, 96, 13, emeraldGlaze, MAT.GLAZE);

  // Monumental 4-PRONG Forged Elven Crown Cage rotated 45 deg (diagonals!) so the radiant
  // emerald-gold amber heartstone blazes UNOBSTRUCTED in FRONT, BACK, LEFT, RIGHT, AND 3/4 views!
  const prongs = [
    [
      { x: 11.5, y: 86, z: 7.5, r: 2.5 },
      { x: 5.5, y: 92, z: 3.5, r: 2.3 },
      { x: 2.2, y: 102, z: 2.2, r: 2.2 },
      { x: 2.8, y: 112, z: 2.6, r: 2.1 },
      { x: 9.0, y: 120, z: 6.5, r: 2.0 },
      { x: 16.0, y: 124.5, z: cz, r: 2.0 },
    ],
    [
      { x: 21.5, y: 86, z: 7.5, r: 2.5 },
      { x: 27.5, y: 92, z: 3.5, r: 2.3 },
      { x: 30.8, y: 102, z: 2.2, r: 2.2 },
      { x: 30.2, y: 112, z: 2.6, r: 2.1 },
      { x: 24.0, y: 120, z: 6.5, r: 2.0 },
      { x: 17.0, y: 124.5, z: cz, r: 2.0 },
    ],
    [
      { x: 11.5, y: 86, z: 15.5, r: 2.5 },
      { x: 5.5, y: 92, z: 19.5, r: 2.3 },
      { x: 2.2, y: 102, z: 20.8, r: 2.2 },
      { x: 2.8, y: 112, z: 20.4, r: 2.1 },
      { x: 9.0, y: 120, z: 16.5, r: 2.0 },
      { x: 16.0, y: 124.5, z: cz, r: 2.0 },
    ],
    [
      { x: 21.5, y: 86, z: 15.5, r: 2.5 },
      { x: 27.5, y: 92, z: 19.5, r: 2.3 },
      { x: 30.8, y: 102, z: 20.8, r: 2.2 },
      { x: 30.2, y: 112, z: 20.4, r: 2.1 },
      { x: 24.0, y: 120, z: 16.5, r: 2.0 },
      { x: 17.0, y: 124.5, z: cz, r: 2.0 },
    ],
  ];

  for (const pts of prongs) {
    sweepProng(
      g,
      pts,
      (gt, x, y, z) => {
        if (gt > 0.72) return bronzeBright;
        if (gt > 0.42 && gt < 0.56) return bronze(x, y, z);
        if (gt > 0.18 && gt < 0.28) return emeraldGlaze(x, y, z);
        return birch(x, y, z);
      },
      (gt) => {
        if (gt > 0.42 && gt < 0.56) return MAT.BRASS;
        if (gt > 0.72) return MAT.BRASS;
        if (gt > 0.18 && gt < 0.28) return MAT.GLAZE;
        return MAT.TIMBER;
      }
    );
  }
  // Forged striking bronze shoulder bosses locking exact x=0..33 & z=0..23 on the 4 diagonal prongs!
  boxVox(g, 0, 102, 0, 3, 107, 3, bronzeBright, MAT.BRASS);
  boxVox(g, 30, 102, 0, 33, 107, 3, bronzeBright, MAT.BRASS);
  boxVox(g, 0, 102, 20, 3, 107, 23, bronzeBright, MAT.BRASS);
  boxVox(g, 30, 102, 20, 33, 107, 23, bronzeBright, MAT.BRASS);

  // Upper bronze crown peak ring locking y = 126..127!
  boxVox(g, 14, 123, 9, 19, 125, 14, bronze, MAT.BRASS);
  boxVox(g, 15, 125, 10, 18, 127, 13, bronzeBright, MAT.BRASS);
  boxVox(g, 16, 126, 11, 17, 127, 12, heartEmerald, MAT.EMISSIVE);

  // Faceted glowing EMERALD-GOLD AMBER HEARTSTONE cradled dramatically inside open diagonal crown!
  // Octahedral crystal bipyramid spanning x=11..22, y=95..114, z=6..17
  for (let y = 95; y <= 114; y += 1) {
    const t = Math.abs(y - 104.5) / 9.5; // 0 at equator -> 1 at tips
    const r = Math.max(1.4, 5.2 * (1 - t * 0.80));
    for (let z = 5; z <= 18; z += 1) {
      for (let x = 10; x <= 23; x += 1) {
        const dx = Math.abs(x - cx) / r;
        const dz = Math.abs(z - cz) / r;
        if (dx + dz <= 1.32) {
          const isEmeraldTip = t > 0.68;
          const isFacetGold = t <= 0.68 && Math.abs(y - 104.5) <= 4.5;
          if (isEmeraldTip) {
            setVox(g, x, y, z, t > 0.84 ? emeraldGlaze(x, y, z) : heartEmerald, t > 0.84 ? MAT.GLAZE : MAT.EMISSIVE);
          } else if (isFacetGold) {
            setVox(g, x, y, z, Math.abs(y - 104.5) <= 2.2 ? heartCore : heartGold, MAT.EMISSIVE);
          } else {
            setVox(g, x, y, z, heartEmerald, MAT.EMISSIVE);
          }
        }
      }
    }
  }
  // 4 dainty 2-vox forged bronze lotus clasp arms anchoring heartstone diagonally onto all 4 prongs!
  line2Vox(g, [3, 104, 3], [13, 104, 9], bronzeBright, MAT.BRASS);
  line2Vox(g, [29, 104, 3], [20, 104, 9], bronzeBright, MAT.BRASS);
  line2Vox(g, [3, 104, 19], [13, 104, 14], bronzeBright, MAT.BRASS);
  line2Vox(g, [29, 104, 19], [20, 104, 14], bronzeBright, MAT.BRASS);

  return {
    grid: g,
    gripVox: [17, 56, 12],
    secondaryVox: [17, 28, 12],
    tipVox: [16, 126, 11],
    axis: [0, 1, 0],
    face: [0, 0, 1],
  };
}

export const HEAVY_BUILDERS_B = Object.freeze({
  hvy_steppe_nomad_curved_nodachi_saber: steppeNomadCurvedNodachiSaber,
  hvy_cinder_obsidian_executioner_blade: cinderObsidianExecutionerBlade,
  hvy_silverwoods_heartwood_warstaff_maul: silverwoodsHeartwoodWarstaffMaul,
});
