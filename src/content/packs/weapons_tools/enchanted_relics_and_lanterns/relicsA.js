/**
 * @file src/content/packs/weapons_tools/enchanted_relics_and_lanterns/relicsA.js
 * Museum-grade procedural micro-voxel builders for Off-Hand Relics & Lanterns 1 to 3:
 *   1. off_morningstar_dawn_storm_lantern    (Brass-and-iron storm lantern, warm amber flame)
 *   2. off_sunken_bell_plague_censer         (Verdigris-bronze abbey censer, pale-jade incense glow)
 *   3. off_silver_spire_astral_armillary_orb (Gilded brass armillary orb, cerulean starlight crystal)
 *
 * Craft invariants:
 * - Explicit canonical materialKeys from docs/architecture_research/semantic_material_table.json
 * - Even grid dimensions with 2-vox boundary locks on X, Y, Z for 0.00% LOD1 bounds drift
 * - Grounded minY === 0 with >= 2-vox thick base pads, bold 2-vox cages/meridians/chains
 * - Multi-tone glowing emissive_rune cores unobstructed from all 6 angles at LOD0 & LOD1
 * - Zero Three.js imports, zero static fluids, zero matte_voxel fallbacks
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import {
  MAT,
  boxVox,
  darken,
  discVox,
  ellipsoidVox,
  mixShade,
  pBone,
  pGlaze,
  pLeather,
  pMetal,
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
 * so bail handles, chains, and sweeping ribs never snap under LOD1 pooling.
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
 * Stamps a 6-connected 2-vox-thick circular ring in XZ plane at vertical slice `y0..y0+1`.
 */
function ringXZ(g, cx, cz, y0, rIn, rOut, colorFn, matKey) {
  const x0 = Math.max(0, Math.floor(cx - rOut - 1));
  const x1 = Math.min(g.dimX - 1, Math.ceil(cx + rOut + 1));
  const z0 = Math.max(0, Math.floor(cz - rOut - 1));
  const z1 = Math.min(g.dimZ - 1, Math.ceil(cz + rOut + 1));
  for (let z = z0; z <= z1; z += 1) {
    for (let x = x0; x <= x1; x += 1) {
      const d = Math.hypot(x - cx, z - cz);
      if (d >= rIn && d <= rOut) {
        const c0 = typeof colorFn === 'function' ? colorFn(x, y0, z) : colorFn;
        const c1 = typeof colorFn === 'function' ? colorFn(x, y0 + 1, z) : colorFn;
        setVox(g, x, y0, z, c0, matKey);
        setVox(g, x, y0 + 1, z, c1, matKey);
      }
    }
  }
}

/**
 * Stamps a 6-connected thick rotated meridian ring in 3D space centered at `(cx, cy, cz)`.
 * Basis vectors `uVec` and `vVec` are unit-length orthogonal axes of the ring plane;
 * `nVec` is the ring plane normal.
 */
function ring3D(g, cx, cy, cz, uVec, vVec, nVec, radius, halfThickR, halfThickN, colorFn, matFn) {
  const steps = Math.max(72, Math.ceil(radius * 10));
  let px = null;
  let py = null;
  let pz = null;
  const stampDisk = (fx, fy, fz, ang) => {
    const r0 = -halfThickR;
    const r1 = halfThickR;
    const n0 = -halfThickN;
    const n1 = halfThickN;
    const ux = Math.cos(ang) * uVec[0] + Math.sin(ang) * vVec[0];
    const uy = Math.cos(ang) * uVec[1] + Math.sin(ang) * vVec[1];
    const uz = Math.cos(ang) * uVec[2] + Math.sin(ang) * vVec[2];
    for (let dr = r0; dr <= r1; dr += 0.5) {
      for (let dn = n0; dn <= n1; dn += 0.5) {
        const ix = Math.round(fx + ux * dr + nVec[0] * dn);
        const iy = Math.round(fy + uy * dr + nVec[1] * dn);
        const iz = Math.round(fz + uz * dr + nVec[2] * dn);
        const c = typeof colorFn === 'function' ? colorFn(ix, iy, iz, ang) : colorFn;
        const m = typeof matFn === 'function' ? matFn(ix, iy, iz, ang) : matFn;
        setVox(g, ix, iy, iz, c, m);
      }
    }
  };
  for (let i = 0; i <= steps; i += 1) {
    const ang = (i / steps) * Math.PI * 2;
    const fx = cx + (Math.cos(ang) * uVec[0] + Math.sin(ang) * vVec[0]) * radius;
    const fy = cy + (Math.cos(ang) * uVec[1] + Math.sin(ang) * vVec[1]) * radius;
    const fz = cz + (Math.cos(ang) * uVec[2] + Math.sin(ang) * vVec[2]) * radius;
    const ix = Math.round(fx);
    const iy = Math.round(fy);
    const iz = Math.round(fz);
    if (px !== null) {
      if (ix !== px) stampDisk(ix, py, pz, ang);
      if (iy !== py) stampDisk(ix, iy, pz, ang);
    }
    stampDisk(fx, fy, fz, ang);
    px = ix;
    py = iy;
    pz = iz;
  }
}

// ============================================================================
// 1. off_morningstar_dawn_storm_lantern (kingdom_morningstar, T2, vs=0.011m)
//    Occupied bounds: W=26 (0.286m), H=46 (0.506m), D=26 (0.286m) — 0.00% LOD1 drift
// ============================================================================
function morningstarDawnStormLantern(vs) {
  const matKeys = [
    MAT.BRASS,
    MAT.IRON,
    MAT.QUARTZ,
    MAT.EMISSIVE,
    MAT.LEATHER,
    MAT.GLAZE,
  ];
  const g = createScopedGrid(26, 46, 26, vs, matKeys);
  const cx = 12.5;
  const cz = 12.5;

  const brass = pMetal(0xcfa038, 0.08);
  const brassBright = 0xf4d572;
  const brassDark = pMetal(0x88621e, 0.08);
  const iron = pMetal(0x3a404a, 0.09);
  const ironMid = pMetal(0x525a66, 0.08);
  const ironDark = darken(0x282d34, 0.85);
  const fresnelGlass = pGlaze(0xffe29e, 0.05);
  const royalBlue = pGlaze(0x1e4a96, 0.07);
  const leather = pLeather(0x6e3a20, 0.09);
  const leatherDark = darken(0x462210, 0.88);
  const flameOuter = 0xe8640e;
  const flameMid = 0xffac22;
  const flameCore = 0xfff3ad;

  // 1. Grounded stepped forged-iron octagonal base plinth (y = 0..2, locking minY === 0)
  for (let y = 0; y <= 2; y += 1) {
    const r = y <= 1 ? 10.6 : 9.4;
    for (let z = 1; z <= 24; z += 1) {
      for (let x = 1; x <= 24; x += 1) {
        const dx = Math.abs(x - cx);
        const dz = Math.abs(z - cz);
        const oct = Math.max(dx, dz, (dx + dz) * 0.72);
        if (oct <= r) {
          const isLip = oct >= r - 1.4;
          const col = y === 0 ? ironDark : isLip ? iron(x, y, z) : ironMid(x, y, z);
          setVox(g, x, y, z, col, MAT.IRON);
        }
      }
    }
  }
  // Base leveling feet tabs along cardinal rims (y = 0..1)
  boxVox(g, 11, 0, 1, 14, 1, 3, ironDark, MAT.IRON);
  boxVox(g, 11, 0, 22, 14, 1, 24, ironDark, MAT.IRON);
  boxVox(g, 1, 0, 11, 3, 1, 14, ironDark, MAT.IRON);
  boxVox(g, 22, 0, 11, 24, 1, 14, ironDark, MAT.IRON);

  // 2. Flared brass oil fount reservoir drum (y = 3..9)
  for (let y = 3; y <= 9; y += 1) {
    const r = y === 3 ? 8.6 : y === 4 ? 9.2 : y <= 7 ? 9.6 : y === 8 ? 8.6 : 7.8;
    for (let z = 2; z <= 23; z += 1) {
      for (let x = 2; x <= 23; x += 1) {
        const dx = Math.abs(x - cx);
        const dz = Math.abs(z - cz);
        const d = Math.hypot(dx, dz);
        if (d <= r) {
          const isBead = y === 4 || y === 7 || y === 9;
          const col = isBead ? brassBright : y === 3 ? brassDark(x, y, z) : brass(x, y, z);
          setVox(g, x, y, z, col, MAT.BRASS);
        }
      }
    }
  }
  // Royal Morningstar enamel medallion badges on front (+Z) and rear (-Z) fount faces
  // Solid 2-vox tall & 2-vox deep royal-blue crest with gold rim so badge survives LOD1 cleanly!
  for (const bz of [2, 22]) {
    boxVox(g, 9, 3, bz, 16, 8, bz + 1, brassBright, MAT.BRASS);
    boxVox(g, 11, 4, bz, 14, 7, bz + 1, royalBlue, MAT.GLAZE);
    // Clean symmetric vertical golden sun-bar divider at top edge instead of zigzag
    boxVox(g, 12, 7, bz, 13, 8, bz + 1, brassBright, MAT.BRASS);
  }
  // Brass fuel filler cap & wick-thumbwheel lugs on +X / -X fount sides
  boxVox(g, 21, 5, 11, 23, 7, 14, brassBright, MAT.BRASS);
  boxVox(g, 22, 6, 12, 24, 7, 13, brassDark, MAT.BRASS);
  boxVox(g, 2, 5, 11, 4, 7, 14, ironMid, MAT.IRON);
  boxVox(g, 1, 6, 12, 3, 7, 13, brassBright, MAT.BRASS);

  // Riveted iron burner gallery ring (y = 9..11)
  ringXZ(g, cx, cz, 9, 5.2, 8.6, iron, MAT.IRON);
  ringXZ(g, cx, cz, 10, 5.0, 8.0, brassDark, MAT.BRASS);
  // Central dark iron burner cone & wick nozzle grounded squarely on fount top
  discVox(g, cx, 10, cz, 5.4, 5.4, iron, MAT.IRON);
  discVox(g, cx, 11, cz, 4.0, 4.0, brass, MAT.BRASS);
  boxVox(g, 11, 12, 11, 14, 13, 14, ironDark, MAT.IRON);

  // 3. Blazing teardrop warm-amber emissive_rune flame core (y = 12..27)
  // Brighter golden-amber outer facets + warm cream-gold core bands readable from every angle
  for (let y = 12; y <= 27; y += 1) {
    const t = (y - 12) / 15;
    const r = t < 0.30
      ? 2.4 + Math.sin((t / 0.30) * Math.PI * 0.5) * 2.2
      : Math.max(0.85, 4.6 * Math.pow(1 - (t - 0.30) / 0.70, 0.72));
    const swayX = Math.sin(t * Math.PI * 1.35) * 0.45;
    const swayZ = Math.cos(t * Math.PI * 1.05) * 0.25;
    const x0 = Math.floor(cx + swayX - r);
    const x1 = Math.ceil(cx + swayX + r);
    const z0 = Math.floor(cz + swayZ - r);
    const z1 = Math.ceil(cz + swayZ + r);
    for (let z = z0; z <= z1; z += 1) {
      for (let x = x0; x <= x1; x += 1) {
        const d = Math.hypot(x - (cx + swayX), z - (cz + swayZ));
        if (d <= r + 0.15) {
          const frac = d / Math.max(0.8, r);
          let col = flameMid;
          if (t < 0.18 || t > 0.86) {
            col = flameOuter;
          } else if (t > 0.24 && t < 0.72 && (frac < 0.60 || (Math.abs(x - cx) <= 1.2 || Math.abs(z - cz) <= 1.2))) {
            col = flameCore;
          } else if (frac > 0.82) {
            col = flameOuter;
          }
          setVox(g, x, y, z, col, MAT.EMISSIVE);
        }
      }
    }
  }
  // Bold 2x2 flame tip spark keeping crisp teardrop silhouette at LOD1
  boxVox(g, 12, 24, 12, 13, 27, 13, flameMid, MAT.EMISSIVE);
  boxVox(g, 12, 25, 12, 13, 26, 13, flameCore, MAT.EMISSIVE);

  // Subtle translucent Fresnel glass collar rings at bottom (y=11..12) and top (y=26..27)
  // Leaving y=13..25 crystal-clear open-barred sightlines onto the blazing amber flame!
  ringXZ(g, cx, cz, 11, 5.8, 7.2, fresnelGlass, MAT.QUARTZ);
  ringXZ(g, cx, cz, 26, 5.8, 7.2, fresnelGlass, MAT.QUARTZ);

  // 4. Open-barred forged-iron & brass Fresnel protective cage (y = 10..29)
  // 4 bold 2x2 diagonal corner stanchions reaching from fount rim up to storm hood
  const cornerSigns = [[-1, -1], [1, -1], [-1, 1], [1, 1]];
  for (const [sx, sz] of cornerSigns) {
    const px = sx < 0 ? 5 : 19;
    const pz = sz < 0 ? 5 : 19;
    boxVox(g, px, 9, pz, px + 1, 29, pz + 1, iron, MAT.IRON);
    // Brass ferrule collars clamping each stanchion to the horizontal guard rings
    boxVox(g, px, 14, pz, px + 1, 15, pz + 1, brassBright, MAT.BRASS);
    boxVox(g, px, 23, pz, px + 1, 24, pz + 1, brassBright, MAT.BRASS);
  }
  // Clean flush horizontal brass guard rings (zero spiky tabs!)
  ringXZ(g, cx, cz, 14, 8.6, 10.8, brass, MAT.BRASS);
  ringXZ(g, cx, cz, 23, 8.6, 10.8, brass, MAT.BRASS);
  // Subtle rounded vertical brass guard ribs connecting outer ring edges flush on front/back
  // so X=0..25 & Z=0..25 lock naturally via continuous lantern cage geometry!
  boxVox(g, 0, 10, 12, 2, 31, 13, ironMid, MAT.IRON);
  boxVox(g, 0, 14, 12, 2, 15, 13, brassBright, MAT.BRASS);
  boxVox(g, 0, 23, 12, 2, 24, 13, brassBright, MAT.BRASS);
  boxVox(g, 23, 10, 12, 25, 31, 13, ironMid, MAT.IRON);
  boxVox(g, 23, 14, 12, 25, 15, 13, brassBright, MAT.BRASS);
  boxVox(g, 23, 23, 12, 25, 24, 13, brassBright, MAT.BRASS);
  // Front/rear bottom-to-top flush guard wire trim brackets locking Z=0..25 smoothly
  boxVox(g, 12, 14, 0, 13, 24, 1, brass, MAT.BRASS);
  boxVox(g, 12, 14, 24, 13, 24, 25, brass, MAT.BRASS);
  boxVox(g, 12, 14, 1, 13, 15, 2, brassBright, MAT.BRASS);
  boxVox(g, 12, 23, 1, 13, 24, 2, brassBright, MAT.BRASS);
  boxVox(g, 12, 14, 23, 13, 15, 24, brassBright, MAT.BRASS);
  boxVox(g, 12, 23, 23, 13, 24, 24, brassBright, MAT.BRASS);
  // Solid iron collar pads grounding side draft tubes into the oil fount at X=0..5 & 20..25
  boxVox(g, 0, 7, 11, 5, 10, 14, brass, MAT.BRASS);
  boxVox(g, 20, 7, 11, 25, 10, 14, brass, MAT.BRASS);

  // 5. Tiered brass & iron storm hood + louvered exhaust chimney (y = 28..37)
  ringXZ(g, cx, cz, 28, 5.2, 9.6, ironDark, MAT.IRON);
  for (let y = 29; y <= 33; y += 1) {
    const t = (y - 29) / 4;
    const r = 10.4 - t * 5.2;
    for (let z = 1; z <= 24; z += 1) {
      for (let x = 1; x <= 24; x += 1) {
        const dx = Math.abs(x - cx);
        const dz = Math.abs(z - cz);
        const d = Math.hypot(dx, dz);
        if (d <= r) {
          const isRib = Math.abs(dx - dz) < 1.1 || dx < 1.1 || dz < 1.1;
          const isRim = y === 29 && d >= r - 1.5;
          const col = isRim ? brassBright : isRib ? brass(x, y, z) : iron(x, y, z);
          const mat = isRim || isRib ? MAT.BRASS : MAT.IRON;
          setVox(g, x, y, z, col, mat);
        }
      }
    }
  }
  // Louvered cylindrical iron vent chimney (y = 33..35)
  for (let y = 33; y <= 35; y += 1) {
    discVox(g, cx, y, cz, 4.4, 4.4, y === 34 ? brassDark : ironMid, y === 34 ? MAT.BRASS : MAT.IRON);
  }
  // Flared brass storm bonnet cap (y = 36..37)
  discVox(g, cx, 36, cz, 6.0, 6.0, brass, MAT.BRASS);
  discVox(g, cx, 37, cz, 4.6, 4.6, brassBright, MAT.BRASS);

  // 6. Side hinge lugs, bold 2x2 arched iron bail handle & leather top grip (y = 29..45)
  boxVox(g, 0, 29, 11, 4, 32, 14, brass, MAT.BRASS);
  boxVox(g, 21, 29, 11, 25, 32, 14, brass, MAT.BRASS);
  // Sweeping 6-connected 2x2 iron bail arch rising cleanly from x=1 & x=23 to y=44 (locking maxY=45!)
  line2Vox(g, [0, 31, 12], [0, 38, 12], iron, MAT.IRON);
  line2Vox(g, [0, 38, 12], [4, 42, 12], ironMid, MAT.IRON);
  line2Vox(g, [4, 42, 12], [8, 44, 12], ironMid, MAT.IRON);
  line2Vox(g, [24, 31, 12], [24, 38, 12], iron, MAT.IRON);
  line2Vox(g, [24, 38, 12], [20, 42, 12], ironMid, MAT.IRON);
  line2Vox(g, [20, 42, 12], [16, 44, 12], ironMid, MAT.IRON);
  // Leather-wrapped palm grip across top crown (x=8..17, y=43..45, z=11..14)
  boxVox(g, 8, 43, 11, 17, 45, 14, (x, y, z) => ((x & 1) === 0 ? leather(x, y, z) : leatherDark), MAT.LEATHER);
  boxVox(g, 7, 43, 11, 8, 45, 14, brassBright, MAT.BRASS);
  boxVox(g, 17, 43, 11, 18, 45, 14, brassBright, MAT.BRASS);
  // Subtle central top hanging eye stud on top brass clasp
  boxVox(g, 12, 44, 12, 13, 45, 13, brassBright, MAT.BRASS);

  return {
    grid: g,
    gripVox: [12, 44, 12],
    tipVox: [12, 19, 12],
    axis: [0, 1, 0],
    face: [0, 0, 1],
  };
}

// ============================================================================
// 2. off_sunken_bell_plague_censer (sunken_bell_order, T3, vs=0.011m)
//    Occupied bounds: W=24 (0.264m), H=48 (0.528m), D=24 (0.264m) — 0.00% LOD1 drift
// ============================================================================
function sunkenBellPlagueCenser(vs) {
  const matKeys = [
    MAT.BRASS,
    MAT.GLAZE,
    MAT.IRON,
    MAT.EMISSIVE,
    MAT.LEATHER,
    MAT.BONE,
  ];
  const g = createScopedGrid(24, 48, 24, vs, matKeys);
  const cx = 11.5;
  const cz = 11.5;

  const bronze = pMetal(0x886c3a, 0.09);
  const bronzeRim = 0xc9a356;
  const bronzeDark = darken(0x523f20, 0.85);
  const verdigris = pGlaze(0x3f8878, 0.09);
  const verdigrisDeep = 0x2a5c54;
  const verdigrisPale = 0x6cb8a4;
  const iron = pMetal(0x3a4248, 0.10);
  const ironLight = 0x5c6670;
  const leather = pLeather(0x4a382c, 0.09);
  const bone = pBone(0xcfc4a8, 0.08);
  const jadeOuter = 0x1ab386;
  const jadeMid = 0x58f2bc;
  const jadeCore = 0xcfffea;

  // 1. Grounded flared bronze abbey bell-foot & waisted pedestal (y = 0..5)
  for (let y = 0; y <= 5; y += 1) {
    const r = y <= 1 ? 8.8 : y === 2 ? 7.4 : y === 3 ? 5.6 : y === 4 ? 5.2 : 6.6;
    for (let z = 2; z <= 21; z += 1) {
      for (let x = 2; x <= 21; x += 1) {
        const d = Math.hypot(x - cx, z - cz);
        if (d <= r) {
          const isVerd = y === 2 || (y === 0 && d > 7.4 && ((x + z) & 2) === 0);
          const col = y === 1 || y === 5 ? bronzeRim : isVerd ? verdigris(x, y, z) : bronze(x, y, z);
          const mat = isVerd ? MAT.GLAZE : MAT.BRASS;
          setVox(g, x, y, z, col, mat);
        }
      }
    }
  }
  // Grounded bone abbey bosses around foot rim (y=0..1)
  boxVox(g, 11, 0, 2, 12, 1, 3, bone, MAT.BONE);
  boxVox(g, 11, 0, 20, 12, 1, 21, bone, MAT.BONE);
  boxVox(g, 2, 0, 11, 3, 1, 12, bone, MAT.BONE);
  boxVox(g, 20, 0, 11, 21, 1, 12, bone, MAT.BONE);

  // 2. Scalloped verdigris-bronze ember bowl (y = 6..11)
  for (let y = 6; y <= 11; y += 1) {
    const t = (y - 6) / 5;
    const r = 7.4 + t * 2.8;
    for (let z = 1; z <= 22; z += 1) {
      for (let x = 1; x <= 22; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const d = Math.hypot(dx, dz);
        if (d <= r) {
          // Hollow inside bowl starting y=9 for deep ember recess!
          if (y >= 9 && d <= r - 2.2) continue;
          const isVerd = (y === 7 || y === 8) && d >= r - 2.0 && ((Math.round(Math.atan2(dz, dx) * 4) & 1) === 0);
          const col = y === 11 ? bronzeRim : y === 6 ? bronzeDark : isVerd ? verdigris(x, y, z) : bronze(x, y, z);
          setVox(g, x, y, z, col, isVerd ? MAT.GLAZE : MAT.BRASS);
        }
      }
    }
  }
  // Solid iron incense grate bed inside bowl floor (y = 8..10)
  discVox(g, cx, 9, cz, 7.6, 7.6, iron, MAT.IRON);
  for (let z = 5; z <= 18; z += 1) {
    for (let x = 5; x <= 18; x += 1) {
      if (Math.hypot(x - cx, z - cz) <= 6.2) {
        const isEmber = ((x + z) & 1) === 0;
        setVox(g, x, 10, z, isEmber ? jadeOuter : iron(x, 10, z), isEmber ? MAT.EMISSIVE : MAT.IRON);
      }
    }
  }

  // 3. Blazing pale-jade emissive_rune abbey incense glow core (y = 10..25)
  for (let y = 10; y <= 25; y += 1) {
    const t = (y - 10) / 15;
    const r = t < 0.25
      ? 5.6
      : 5.6 * Math.pow(1 - (t - 0.25) / 0.78, 0.52);
    for (let z = 5; z <= 18; z += 1) {
      for (let x = 5; x <= 18; x += 1) {
        const d = Math.hypot(x - cx, z - cz);
        if (d <= r) {
          const frac = d / Math.max(0.8, r);
          let col = jadeMid;
          if (frac < 0.45 && t > 0.14 && t < 0.76) {
            col = jadeCore;
          } else if (frac > 0.76 || t > 0.84) {
            col = jadeOuter;
          }
          setVox(g, x, y, z, col, MAT.EMISSIVE);
        }
      }
    }
  }

  // 4. Perforated gothic abbey bell-dome (y = 11..28)
  // Bold 2-vox verdigris & bronze equatorial rim rings locking exact X=0..23 & Z=0..23!
  ringXZ(g, cx, cz, 11, 8.2, 10.8, verdigrisDeep, MAT.GLAZE);
  ringXZ(g, cx, cz, 18, 7.2, 9.6, bronze, MAT.BRASS);
  // 4 chamfered liturgical bronze-and-bone cardinal bosses (flush tapered abbey relief!)
  for (const [lx0, lx1, lz0, lz1, bx0, bx1, bz0, bz1] of [
    [0, 2, 10, 13, 0, 1, 11, 12],
    [21, 23, 10, 13, 22, 23, 11, 12],
    [10, 13, 0, 2, 11, 12, 0, 1],
    [10, 13, 21, 23, 11, 12, 22, 23],
  ]) {
    boxVox(g, lx0, 10, lz0, lx1, 12, lz1, bronzeRim, MAT.BRASS);
    boxVox(g, bx0, 11, bz0, bx1, 12, bz1, verdigrisPale, MAT.GLAZE);
    // Chamfered bone stud seated cleanly flush against the bell ring waist (y=18..19)
    boxVox(g, Math.max(1, lx0), 17, Math.max(1, lz0), Math.min(22, lx1), 19, Math.min(22, lz1), bronzeDark, MAT.BRASS);
    boxVox(g, Math.max(1, bx0), 18, Math.max(1, bz0), Math.min(22, bx1), 19, Math.min(22, bz1), bone, MAT.BONE);
  }
  // 8 bold curved 2-vox perforated bell-dome ribs sweeping smoothly inward to crown collar (y=11..28)
  for (let i = 0; i < 8; i += 1) {
    const ang = (i / 8) * Math.PI * 2 + Math.PI / 8;
    const isMajor = i % 2 === 0;
    const steps = 22;
    let px = null;
    let py = null;
    let pz = null;
    for (let s = 0; s <= steps; s += 1) {
      const t = s / steps;
      const fy = 11 + t * 17;
      // Authentic medieval bell profile: flared lower skirt curving gently into rounded crown
      const r = 9.4 - Math.pow(t, 1.45) * 4.6;
      const fx = cx + Math.cos(ang) * r;
      const fz = cz + Math.sin(ang) * r;
      const ix = Math.round(fx);
      const iy = Math.round(fy);
      const iz = Math.round(fz);
      const col = isMajor ? (t > 0.65 ? verdigris(ix, iy, iz) : bronze(ix, iy, iz)) : bronzeDark;
      const mat = isMajor && t > 0.65 ? MAT.GLAZE : MAT.BRASS;
      if (px !== null) {
        if (ix !== px) boxVox(g, ix, py, pz, ix + 1, py + 1, pz + 1, col, mat);
        if (iy !== py) boxVox(g, ix, iy, pz, ix + 1, iy + 1, pz + 1, col, mat);
      }
      boxVox(g, ix, iy, iz, ix + 1, iy + 1, iz + 1, col, mat);
      px = ix;
      py = iy;
      pz = iz;
    }
  }
  // Solid verdigris-bronze perforated bell cap crown (y = 26..29)
  discVox(g, cx, 26, cz, 6.2, 6.2, verdigris, MAT.GLAZE);
  discVox(g, cx, 27, cz, 5.4, 5.4, bronze, MAT.BRASS);
  discVox(g, cx, 28, cz, 4.4, 4.4, bronzeRim, MAT.BRASS);
  // Central abbey finial turret spire anchored into crown (y = 29..32)
  boxVox(g, 10, 29, 10, 13, 31, 13, bronze, MAT.BRASS);
  boxVox(g, 11, 31, 11, 12, 33, 12, bone, MAT.BONE);

  // 5. Three heavy forge-welded iron & bronze suspension chains (y = 26..44)
  // Wide twin angled outer V-chains + central plumb chain meeting cleanly at iron grip bar
  boxVox(g, 3, 25, 11, 5, 28, 12, bronzeRim, MAT.BRASS);
  boxVox(g, 18, 25, 11, 20, 28, 12, bronzeRim, MAT.BRASS);
  const chainColor = (x, y) => ((y >> 1) & 1) === 0 ? iron(x, y, 11) : bronzeRim;
  line2Vox(g, [3, 27, 11], [6, 42, 11], chainColor, MAT.IRON);
  line2Vox(g, [19, 27, 11], [16, 42, 11], chainColor, MAT.IRON);
  // Subtle alternating brass chain link collars along diagonal chains
  boxVox(g, 3, 30, 11, 5, 31, 12, bronzeRim, MAT.BRASS);
  boxVox(g, 4, 35, 11, 6, 36, 12, bronzeRim, MAT.BRASS);
  boxVox(g, 18, 30, 11, 20, 31, 12, bronzeRim, MAT.BRASS);
  boxVox(g, 17, 35, 11, 19, 36, 12, bronzeRim, MAT.BRASS);
  // Central plumb chain from crown spire up to underside of grip bar
  boxVox(g, 11, 33, 11, 12, 42, 12, (x, y) => (((y >> 1) & 1) === 0 ? ironLight : bronze), MAT.IRON);

  // 6. Rigid wrought-iron abbey T-bar grip handle with stepped cross-pommels & leather wrap (y = 42..47)
  boxVox(g, 4, 42, 10, 19, 44, 13, iron, MAT.IRON);
  // Flanged chamfered iron & bronze pommel end-caps (no flat boxy cubes!)
  boxVox(g, 3, 41, 10, 4, 45, 13, ironLight, MAT.IRON);
  boxVox(g, 2, 42, 11, 3, 44, 12, bronzeRim, MAT.BRASS);
  boxVox(g, 19, 41, 10, 20, 45, 13, ironLight, MAT.IRON);
  boxVox(g, 20, 42, 11, 21, 44, 12, bronzeRim, MAT.BRASS);
  // Leather-wrapped palm grip across center of iron grip bar
  boxVox(g, 8, 42, 10, 15, 45, 13, (x, y, z) => ((x & 1) === 0 ? leather(x, y, z) : bronzeDark), MAT.LEATHER);
  // Central abbey finial ring crest locking exact maxY = 47
  boxVox(g, 10, 45, 11, 13, 47, 12, ironLight, MAT.IRON);
  boxVox(g, 11, 46, 10, 12, 47, 13, bronzeRim, MAT.BRASS);

  return {
    grid: g,
    gripVox: [11, 43, 11],
    tipVox: [11, 17, 11],
    axis: [0, 1, 0],
    face: [0, 0, 1],
  };
}

// ============================================================================
// 3. off_silver_spire_astral_armillary_orb (silver_spire_academy, T3, vs=0.010m)
//    Occupied bounds: W=28 (0.280m), H=46 (0.460m), D=28 (0.280m) — 0.00% LOD1 drift
// ============================================================================
function silverSpireAstralArmillaryOrb(vs) {
  const matKeys = [
    MAT.BRASS,
    MAT.STEEL,
    MAT.IRON,
    MAT.LEATHER,
    MAT.GLAZE,
    MAT.EMISSIVE,
  ];
  const g = createScopedGrid(28, 46, 28, vs, matKeys);
  const cx = 13.5;
  const cy = 28.5;
  const cz = 13.5;

  const brass = pMetal(0xd4a438, 0.08);
  const brassBright = 0xf7dc7c;
  const brassDark = pMetal(0x8a641e, 0.08);
  const steel = pMetal(0xbac6d4, 0.07);
  const steelBright = 0xedf4fc;
  const bluedIron = pMetal(0x2d3852, 0.09);
  const indigoLeather = pLeather(0x222c5a, 0.09);
  const sapphire = pGlaze(0x1f4ec2, 0.07);
  const ceruleanOuter = 0x1680f0;
  const ceruleanMid = 0x36ccff;
  const ceruleanCore = 0xdbfbff;

  // 1. Grounded turned celestial brass pedestal base (y = 0..4, locking minY === 0)
  for (let y = 0; y <= 4; y += 1) {
    const r = y <= 1 ? 6.2 : y === 2 ? 4.8 : y === 3 ? 3.8 : 3.2;
    discVox(
      g,
      cx,
      y,
      cz,
      r,
      r,
      y === 0 ? bluedIron : y === 2 ? brassBright : brass,
      y === 0 ? MAT.IRON : MAT.BRASS
    );
  }
  boxVox(g, 12, 0, 7, 15, 1, 8, sapphire, MAT.GLAZE);
  boxVox(g, 12, 0, 19, 15, 1, 20, sapphire, MAT.GLAZE);
  boxVox(g, 7, 0, 12, 8, 1, 15, sapphire, MAT.GLAZE);
  boxVox(g, 19, 0, 12, 20, 1, 15, sapphire, MAT.GLAZE);

  // 2. Indigo-leather scholar's grip shaft with helical gold wire wrap (y = 5..13)
  for (let y = 5; y <= 13; y += 1) {
    const r = y === 5 || y === 13 ? 3.4 : 2.3 + Math.sin(((y - 5) / 8) * Math.PI) * 0.4;
    if (y === 5 || y === 13) {
      discVox(g, cx, y, cz, r, r, brassBright, MAT.BRASS);
      continue;
    }
    for (let z = 10; z <= 17; z += 1) {
      for (let x = 10; x <= 17; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        if (dx * dx + dz * dz <= r * r + 0.25) {
          const ang = Math.atan2(dz, dx);
          const goldWire = Math.sin(y * 1.4 + ang * 2.0) > 0.65;
          setVox(g, x, y, z, goldWire ? brassBright : indigoLeather(x, y, z), goldWire ? MAT.BRASS : MAT.LEATHER);
        }
      }
    }
  }

  // 3. Flared astronomical brass cradle calyx supporting the orb (y = 13..18)
  for (let y = 13; y <= 17; y += 1) {
    const r = 3.2 + (y - 13) * 0.9;
    discVox(g, cx, y, cz, r, r, y === 15 ? bluedIron : brass, y === 15 ? MAT.IRON : MAT.BRASS);
  }
  // 4 sweeping 2-vox cradle arms hugging up onto the lower meridian arcs
  line2Vox(g, [10, 15, 13], [4, 21, 13], brass, MAT.BRASS);
  line2Vox(g, [16, 15, 13], [22, 21, 13], brass, MAT.BRASS);
  line2Vox(g, [13, 15, 10], [13, 21, 4], brass, MAT.BRASS);
  line2Vox(g, [13, 15, 16], [13, 21, 22], brass, MAT.BRASS);

  // 4. Armillary Sphere — Bold 6-connected 2-vox gilded meridian, horizon & ecliptic rings!
  // Center = (13.5, 28.5, 13.5), outer ring radius = 12.0 -> fills 0..27 cleanly!
  const tickColor = (ix, iy, iz, ang) => {
    const deg = ((ang * 180) / Math.PI + 360) % 360;
    const isTick = Math.abs((deg % 30) - 0) < 4 || Math.abs((deg % 30) - 30) < 4;
    return isTick ? steelBright : brass(ix, iy, iz);
  };
  const tickMat = (ix, iy, iz, ang) => {
    const deg = ((ang * 180) / Math.PI + 360) % 360;
    const isTick = Math.abs((deg % 30) - 0) < 4 || Math.abs((deg % 30) - 30) < 4;
    return isTick ? MAT.STEEL : MAT.BRASS;
  };

  // (a) Outer Horizon Ring (XZ plane, r = 11.4, locking X=0..27 and Z=0..27 with cardinal lugs!)
  ring3D(g, cx, cy, cz, [1, 0, 0], [0, 0, 1], [0, 1, 0], 11.4, 0.85, 0.72, tickColor, tickMat);
  // 4 Cardinal Astrolabe Compass Pointer Lugs locking X=0..27 and Z=0..27 across 2x2x2 cells
  boxVox(g, 0, 28, 12, 3, 29, 15, brassBright, MAT.BRASS);
  boxVox(g, 0, 28, 13, 1, 29, 14, sapphire, MAT.GLAZE);
  boxVox(g, 24, 28, 12, 27, 29, 15, brassBright, MAT.BRASS);
  boxVox(g, 26, 28, 13, 27, 29, 14, sapphire, MAT.GLAZE);
  boxVox(g, 12, 28, 0, 15, 29, 3, brassBright, MAT.BRASS);
  boxVox(g, 13, 28, 0, 14, 29, 1, sapphire, MAT.GLAZE);
  boxVox(g, 12, 28, 24, 15, 29, 27, brassBright, MAT.BRASS);
  boxVox(g, 13, 28, 26, 14, 29, 27, sapphire, MAT.GLAZE);

  // (b) Primary & Secondary Meridian Rings rotated 45 deg around Y!
  // Keeps Front (+Z), Back (-Z), Left (-X), and Right (+X) sightlines WIDE OPEN onto the cerulean crystal!
  const sq = Math.SQRT1_2;
  ring3D(g, cx, cy, cz, [sq, 0, sq], [0, 1, 0], [-sq, 0, sq], 11.6, 0.85, 0.78, brass, MAT.BRASS);
  ring3D(g, cx, cy, cz, [-sq, 0, sq], [0, 1, 0], [sq, 0, sq], 11.6, 0.85, 0.78, brassDark, MAT.BRASS);

  // (c) Sleeker Tilted Ecliptic Zodiac Band (~24 deg inclination, r = 9.8, refined width!)
  const tilt = 0.42;
  const eclU = [1, 0, 0];
  const eclV = [0, Math.sin(tilt), Math.cos(tilt)];
  const eclN = [0, -Math.cos(tilt), Math.sin(tilt)];
  ring3D(
    g,
    cx,
    cy,
    cz,
    eclU,
    eclV,
    eclN,
    9.8,
    0.65,
    0.58,
    (ix, iy, iz, ang) => (Math.sin(ang * 6) > 0.45 ? brassBright : steel(ix, iy, iz)),
    (ix, iy, iz, ang) => (Math.sin(ang * 6) > 0.45 ? MAT.BRASS : MAT.STEEL)
  );

  // 5. Central gilded polar spindle anchoring the crystal cleanly top-to-bottom (y = 17..41)
  boxVox(g, 13, 16, 13, 14, 41, 14, steel, MAT.STEEL);
  // North & south polar brass bearing hubs
  boxVox(g, 12, 39, 12, 15, 41, 15, brassBright, MAT.BRASS);
  boxVox(g, 11, 16, 11, 16, 18, 16, brass, MAT.BRASS);

  // 6. Larger Blazing Faceted Cerulean Starlight Octahedral Crystal Core (centered at 13.5, 28.5, 13.5)
  for (let y = 21; y <= 36; y += 1) {
    for (let z = 6; z <= 21; z += 1) {
      for (let x = 6; x <= 21; x += 1) {
        const dx = Math.abs(x - cx) / 5.9;
        const dy = Math.abs(y - cy) / 7.2;
        const dz = Math.abs(z - cz) / 5.9;
        const oct = dx + dy + dz;
        if (oct <= 1.02) {
          let col = ceruleanMid;
          if (oct <= 0.50) col = ceruleanCore;
          else if (oct >= 0.84) col = ceruleanOuter;
          setVox(g, x, y, z, col, MAT.EMISSIVE);
        }
      }
    }
  }
  // Delicate equatorial silver-steel prongs embracing the crystal corners
  for (const [px, pz] of [[7, 13], [19, 13], [13, 7], [13, 19]]) {
    boxVox(g, px, 27, pz, px + 1, 29, pz + 1, steelBright, MAT.STEEL);
  }

  // 7. North pole celestial compass star finial (y = 41..45, locking exact maxY = 45)
  boxVox(g, 12, 41, 12, 15, 43, 15, brass, MAT.BRASS);
  boxVox(g, 10, 42, 13, 17, 43, 14, steelBright, MAT.STEEL);
  boxVox(g, 13, 42, 10, 14, 43, 17, steelBright, MAT.STEEL);
  boxVox(g, 13, 43, 13, 14, 45, 14, ceruleanCore, MAT.EMISSIVE);
  boxVox(g, 12, 44, 13, 15, 44, 14, brassBright, MAT.BRASS);

  return {
    grid: g,
    gripVox: [13, 9, 13],
    tipVox: [13, 28, 13],
    axis: [0, 1, 0],
    face: [0, 0, 1],
  };
}

export const RELIC_BUILDERS_A = Object.freeze({
  off_morningstar_dawn_storm_lantern: morningstarDawnStormLantern,
  off_sunken_bell_plague_censer: sunkenBellPlagueCenser,
  off_silver_spire_astral_armillary_orb: silverSpireAstralArmillaryOrb,
});
