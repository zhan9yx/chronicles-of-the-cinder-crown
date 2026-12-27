/**
 * @file src/content/packs/weapons_tools/exotic_martial_weapons_and_flails/exoticA.js
 * Museum-grade procedural micro-voxel builders for Exotic Martial Weapons 1 to 3:
 *   1. wpn_morningstar_sunburst_flail   (Gilded oak-and-steel haft + 6-connected chain + sunburst orb)
 *   2. wpn_copperanvil_runed_war_pick   (Dwarven riveted-bronze curved armor-piercing war-pick / hammer)
 *   3. wpn_ironthorn_spiked_morningstar (Frontier ironwood haft + black-iron flanged spiked orb + wrist loop)
 *
 * Craft invariants:
 * - Explicit canonical materialKeys from docs/architecture_research/semantic_material_table.json
 * - Even grid dimensions with symmetric 2-vox boundary locks for 0.00% LOD1 bounds drift
 * - Grounded minY === 0 with >= 2-vox thick base contact; chain links are strictly 6-connected
 * - Emissive rune inlays aligned on even 2x2x2 cells for guaranteed LOD1 survival
 * - Valid paint() presets only (never 'fabric', 'foliage', or 'stone')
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
  pGlaze,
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
 * so curved picks, chain links, and radiating flail spikes survive LOD1 pooling unbroken.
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
 * Stamps a strictly 6-connected 2-vox-thick forged-iron chain link centered at `(cx, cy, cz)`.
 * Alternates plane (`'xy'` vs `'xz'`) and angle so links visually interlock with clean open
 * interior eyes while staying 100% 6-connected at both LOD0 and downsampled LOD1.
 */
function stampChainLink(g, cx, cy, cz, halfMajor, halfMinor, angleRad, plane, ironFn, highlightHex, matKey = MAT.IRON) {
  const cosA = Math.cos(angleRad);
  const sinA = Math.sin(angleRad);
  const segs = 32;
  let prev = null;
  for (let i = 0; i <= segs; i += 1) {
    const theta = (i / segs) * Math.PI * 2;
    const u = Math.cos(theta) * halfMajor;
    const v = Math.sin(theta) * halfMinor;
    const lu = u * cosA - v * sinA;
    const lv = u * sinA + v * cosA;
    let pt;
    if (plane === 'xy') {
      pt = [Math.round(cx + lu), Math.round(cy + lv), Math.round(cz)];
    } else {
      pt = [Math.round(cx + lu), Math.round(cy), Math.round(cz + lv)];
    }
    if (prev) {
      const colFn = (x, y, z) => (
        Math.abs(Math.sin(theta)) > 0.65 ? highlightHex : ironFn(x, y, z)
      );
      line2Vox(g, prev, pt, colFn, matKey);
    }
    prev = pt;
  }
}

/**
 * Longitudinal oak / ironwood grain painter along +Y.
 */
function woodGrainY(baseHex, seamHex, variance = 0.09) {
  const f = pTimber(baseHex, variance);
  return (x, y, z) => {
    const ring = Math.sin(y * 0.19 + Math.sin(x * 0.85 + z * 0.65) * 1.4) * 0.5 + 0.5;
    return mixShade(f(x, y, z), seamHex, ring * 0.28);
  };
}

/**
 * Continuous helical wrapped leather/wire grip (zero checkerboard noise).
 */
function sculptHelicalGrip(g, cx, cz, y0, y1, rx, rz, opts) {
  const {
    baseFn,
    wrapFn,
    trimHex,
    trimFn,
    baseMat = MAT.LEATHER,
    wrapMat = MAT.BRASS,
    trimMat = MAT.BRASS,
    pitch = 3.8,
    midBand = false,
  } = opts;
  const fTrim = trimFn || pMetal(trimHex, 0.07);
  for (let y = y0; y <= y1; y += 1) {
    if (y === y0 || y === y1) {
      discVox(g, cx, y, cz, rx + 0.6, rz + 0.6, fTrim, trimMat);
      continue;
    }
    if (midBand && Math.abs(y - (y0 + y1) * 0.5) <= 0.6) {
      discVox(g, cx, y, cz, rx + 0.65, rz + 0.65, fTrim, trimMat);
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
          if (d2 >= 0.36 && wave > 0.55) {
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
 * Stamps a stepped flared sunburst spike starting at `(ox, oy, oz)` along unit vector `dir`.
 * Base is brass-collared (2x2x2 thick), body tapers to bright forged-steel tip, strictly 6-connected.
 */
function stampRadialSpike(g, origin, dir, len, brassFn, steelFn, edgeBrightHex) {
  const ox = origin[0];
  const oy = origin[1];
  const oz = origin[2];
  const dLen = Math.hypot(dir[0], dir[1], dir[2]) || 1;
  const ux = dir[0] / dLen;
  const uy = dir[1] / dLen;
  const uz = dir[2] / dLen;

  const mid = [
    Math.round(ox + ux * len * 0.42),
    Math.round(oy + uy * len * 0.42),
    Math.round(oz + uz * len * 0.42),
  ];
  const tip = [
    Math.round(ox + ux * len),
    Math.round(oy + uy * len),
    Math.round(oz + uz * len),
  ];

  // Heavy gilded-brass socket base collar (3x3x3 centered slightly inside sphere wall)
  const bx = Math.max(0, Math.min(g.dimX - 1, Math.round(ox + ux * 0.8)));
  const by = Math.max(0, Math.min(g.dimY - 1, Math.round(oy + uy * 0.8)));
  const bz = Math.max(0, Math.min(g.dimZ - 1, Math.round(oz + uz * 0.8)));
  boxVox(g, bx - 1, by - 1, bz - 1, bx + 1, by + 1, bz + 1, brassFn, MAT.BRASS);

  // Brass mid-collar segment fading to gleaming forged-steel armor-piercing spike
  line2Vox(g, [Math.round(ox), Math.round(oy), Math.round(oz)], mid, brassFn, MAT.BRASS);
  line2Vox(g, mid, tip, (x, y, z) => {
    const distFromTip = Math.hypot(x - tip[0], y - tip[1], z - tip[2]);
    return distFromTip <= 1.8 ? edgeBrightHex : steelFn(x, y, z);
  }, MAT.STEEL);
}

// ============================================================================
// 1. wpn_morningstar_sunburst_flail (kingdom_morningstar, mace/flail, T3, vs=0.012m)
//    Occupied bounds: W=44 (0.528m), H=88 (1.056m), D=24 (0.288m)
// ============================================================================
function morningstarSunburstFlail(vs) {
  const matKeys = [
    MAT.STEEL,
    MAT.IRON,
    MAT.BRASS,
    MAT.TIMBER,
    MAT.LEATHER,
    MAT.GLAZE,
    MAT.EMISSIVE,
  ];
  const g = createScopedGrid(44, 88, 24, vs, matKeys);
  const hx = 5.5;
  const hz = 11.5;

  const steel = pMetal(0xb5c2d0, 0.06);
  const steelBright = 0xeaf2fa;
  const iron = pMetal(0x3a414c, 0.09);
  const ironDark = darken(0x232830, 0.85);
  const ironSheen = 0x626e7e;
  const brass = pMetal(0xd6a33c, 0.08);
  const brassDeep = darken(0x9e6e1e, 0.82);
  const brassBright = 0xf6db78;
  const oak = woodGrainY(0x6e4728, 0x3b2312, 0.09);
  const crimsonLeather = pLeather(0x7c1c26, 0.08);
  const cobaltGlaze = pGlaze(0x1e56b8, 0.07);
  const cobaltBright = 0x5ca0ff;
  const amberGlow = 0xffa61e;
  const amberCore = 0xffea88;

  // 1. Grounded royal gilded-brass urn pommel (y = 0..7, locking x = 2..9, y = 0..1)
  boxVox(g, 3, 0, 9, 8, 1, 14, brassDeep, MAT.BRASS);
  boxVox(g, 2, 2, 8, 9, 5, 15, brass, MAT.BRASS);
  boxVox(g, 3, 3, 7, 8, 4, 16, cobaltGlaze, MAT.GLAZE);
  boxVox(g, 4, 3, 7, 7, 4, 16, cobaltBright, MAT.GLAZE);
  boxVox(g, 3, 5, 9, 8, 7, 14, brassDeep, MAT.BRASS);

  // 2. Crimson-leather & gilded-brass wire helical grip (y = 7..25)
  sculptHelicalGrip(g, hx, hz, 7, 25, 2.35, 2.25, {
    baseFn: crimsonLeather,
    wrapFn: brassBright,
    trimCol: brass,
    trimFn: brass,
    baseMat: MAT.LEATHER,
    wrapMat: MAT.BRASS,
    trimMat: MAT.BRASS,
    pitch: 3.6,
    midBand: true,
  });

  // 3. Flanged gilded oak-and-steel haft (y = 25..62)
  //    Full oak cylinder (r=2.55) with recessed steel rib strips on cardinal flanks so warm oak reads cleanly on LOD0 & LOD1!
  for (let y = 25; y <= 62; y += 1) {
    discVox(g, hx, y, hz, 2.55, 2.55, oak, MAT.TIMBER);
    // Steel reinforcement straps on front/rear/left/right leaving diagonal oak staves visible
    setVox(g, 3, y, 11, steel(3, y, 11), MAT.STEEL);
    setVox(g, 8, y, 12, steel(8, y, 12), MAT.STEEL);
    setVox(g, 5, y, 9, steel(5, y, 9), MAT.STEEL);
    setVox(g, 6, y, 14, steel(6, y, 14), MAT.STEEL);
  }
  // Ornate flanged gilded-brass shaft collars (upper collar locks exact x = 0..1 on left side!)
  for (const cy of [35, 48]) {
    boxVox(g, 2, cy, 8, 9, cy + 2, 15, brass, MAT.BRASS);
    boxVox(g, 3, cy + 1, 7, 8, cy + 1, 16, brassBright, MAT.BRASS);
  }
  // Exposed gilded oak accent bands framing collars (guaranteed LOD1 timber survival!)
  boxVox(g, 4, 30, 10, 7, 33, 13, oak, MAT.TIMBER);
  boxVox(g, 4, 42, 10, 7, 45, 13, oak, MAT.TIMBER);
  // Sculpted upper royal parrying flange / collar locking exact x = 0..11!
  boxVox(g, 0, 56, 8, 11, 59, 15, brass, MAT.BRASS);
  boxVox(g, 0, 57, 9, 1, 59, 14, brassBright, MAT.BRASS);
  boxVox(g, 10, 57, 9, 11, 59, 14, brassBright, MAT.BRASS);
  boxVox(g, 2, 59, 8, 9, 63, 15, iron, MAT.IRON);
  boxVox(g, 3, 60, 7, 8, 62, 16, cobaltGlaze, MAT.GLAZE);
  boxVox(g, 4, 60, 7, 7, 61, 16, cobaltBright, MAT.GLAZE);
  // Top steel clevis / yoke holding the forged chain ring (y = 63..69)
  boxVox(g, 3, 63, 9, 8, 65, 14, brassBright, MAT.BRASS);
  boxVox(g, 4, 65, 10, 7, 69, 13, steelBright, MAT.STEEL);
  boxVox(g, 4, 68, 10, 7, 70, 13, brass, MAT.BRASS);

  // 4. Taut 6-connected forged-iron chain with clean open interlocking link eyes!
  //    Each adjacent oval link overlaps by a solid 2x2x2 forged knuckle at its joint (leaving
  //    hollow interior eyes wide open) and alternates XY / XZ planes.
  const linkSpecs = [
    { cx: 8.5, cy: 73.5, cz: 11, hm: 5.0, hn: 3.1, ang: 1.02, plane: 'xy', hi: steelBright },
    { cx: 14.0, cy: 80.0, cz: 11, hm: 4.8, hn: 2.9, ang: 0.25, plane: 'xz', hi: ironSheen },
    { cx: 21.0, cy: 83.0, cz: 11, hm: 5.2, hn: 3.0, ang: 0.04, plane: 'xy', hi: steelBright },
    { cx: 27.5, cy: 81.5, cz: 11, hm: 4.8, hn: 2.9, ang: -0.35, plane: 'xz', hi: ironSheen },
    { cx: 31.0, cy: 75.0, cz: 11, hm: 5.0, hn: 3.1, ang: -1.12, plane: 'xy', hi: steelBright },
    { cx: 31.0, cy: 67.5, cz: 11, hm: 4.6, hn: 2.8, ang: Math.PI * 0.5, plane: 'xy', hi: ironSheen },
  ];
  for (const lk of linkSpecs) {
    stampChainLink(g, lk.cx, lk.cy, lk.cz, lk.hm, lk.hn, lk.ang, lk.plane, iron, lk.hi, MAT.IRON);
  }
  // Tiny 2x2x2 interlocking forged knuckles strictly at link-to-link touch points (hollow eyes stay open!)
  boxVox(g, 10, 78, 10, 11, 80, 12, ironDark, MAT.IRON);
  boxVox(g, 16, 80, 10, 18, 83, 12, ironDark, MAT.IRON);
  boxVox(g, 24, 81, 10, 26, 83, 12, ironDark, MAT.IRON);
  boxVox(g, 29, 79, 10, 31, 81, 12, ironDark, MAT.IRON);
  boxVox(g, 30, 71, 10, 32, 72, 12, ironDark, MAT.IRON);
  // Brass pivot knuckles connecting clevis -> Link 1 and Link 6 -> orb crown
  boxVox(g, 5, 68, 10, 7, 71, 13, brassBright, MAT.BRASS);
  boxVox(g, 30, 62, 10, 32, 65, 13, ironDark, MAT.IRON);
  boxVox(g, 29, 63, 10, 33, 64, 13, brass, MAT.BRASS);
  // Crisp rounded brass apex accent locking y = 86..87 cleanly along the top link curve
  boxVox(g, 20, 86, 11, 22, 87, 12, brassBright, MAT.BRASS);

  // 5. Radial brass-and-steel spiked sunburst flail head (centered cx=31.5, cy=51.5, cz=11.5)
  const bx = 31.5;
  const by = 51.5;
  const bz = 11.5;

  // Inner dark-iron armored orb shell (radius 5.8)
  ellipsoidVox(g, bx, by, bz, 5.8, 5.8, 5.8, iron, MAT.IRON);
  // Sculpted brass meridian cage straps encircling equator & two vertical great circles
  for (let y = 45; y <= 58; y += 1) {
    for (let z = 5; z <= 18; z += 1) {
      for (let x = 25; x <= 38; x += 1) {
        const dx = x - bx;
        const dy = y - by;
        const dz = z - bz;
        const d = Math.hypot(dx, dy, dz);
        if (d < 4.9 || d > 6.35) continue;
        const onEq = Math.abs(dy) <= 1.25;
        const onMerX = Math.abs(dx) <= 1.25;
        const onMerZ = Math.abs(dz) <= 1.25;
        if (onEq || onMerX || onMerZ) {
          setVox(g, x, y, z, (onEq && (onMerX || onMerZ)) ? brassBright : brass(x, y, z), MAT.BRASS);
        }
      }
    }
  }
  // Upper forged swivel crown collar tying chain straight into orb core
  boxVox(g, 29, 57, 9, 34, 62, 14, brass, MAT.BRASS);
  boxVox(g, 30, 61, 10, 33, 64, 13, steelBright, MAT.STEEL);

  // Warm amber emissive_rune sunburst core glowing flush in 4 quadrant apertures (6-connected inside orb!)
  for (const sx of [27, 34]) {
    for (const sy of [47, 54]) {
      boxVox(g, sx, sy, 8, sx + 1, sy + 1, 9, amberGlow, MAT.EMISSIVE);
      boxVox(g, sx, sy, 14, sx + 1, sy + 1, 15, amberGlow, MAT.EMISSIVE);
    }
  }
  // Bright central amber-sun faces proud on front/back/left/right equator (even 2x2 aligned, inside orb wall!)
  boxVox(g, 30, 50, 6, 33, 53, 7, amberGlow, MAT.EMISSIVE);
  boxVox(g, 30, 50, 16, 33, 53, 17, amberGlow, MAT.EMISSIVE);
  boxVox(g, 31, 51, 5, 32, 52, 6, amberCore, MAT.EMISSIVE);
  boxVox(g, 31, 51, 17, 32, 52, 18, amberCore, MAT.EMISSIVE);
  boxVox(g, 25, 50, 10, 26, 53, 13, amberGlow, MAT.EMISSIVE);
  boxVox(g, 37, 50, 10, 38, 53, 13, amberGlow, MAT.EMISSIVE);
  // Warm amber core glow peering down from lower collar socket
  boxVox(g, 30, 45, 10, 33, 46, 13, amberGlow, MAT.EMISSIVE);

  // 5 Cardinal long sunburst spikes (±X, ±Z, -Y) — +X locks x=42..43, -Z/+Z lock z=0..1 & z=22..23!
  stampRadialSpike(g, [bx - 4.8, by - 0.5, bz - 0.5], [-1, 0, 0], 5.8, brass, steel, steelBright);
  stampRadialSpike(g, [bx + 4.8, by - 0.5, bz - 0.5], [1, 0, 0], 5.8, brass, steel, steelBright);
  stampRadialSpike(g, [bx - 0.5, by - 0.5, bz - 4.8], [0, 0, -1], 6.4, brass, steel, steelBright);
  stampRadialSpike(g, [bx - 0.5, by - 0.5, bz + 4.8], [0, 0, 1], 6.4, brass, steel, steelBright);
  stampRadialSpike(g, [bx - 0.5, by - 4.8, bz - 0.5], [0, -1, 0], 5.8, brass, steel, steelBright);

  // 8 Diagonal sunburst ray spikes around the orb equator & upper/lower shoulders
  const diagDirs = [
    [-0.71, 0.71, 0], [0.71, 0.71, 0], [-0.71, -0.71, 0], [0.71, -0.71, 0],
    [0, 0.71, -0.71], [0, 0.71, 0.71], [0, -0.71, -0.71], [0, -0.71, 0.71],
    [-0.71, 0, -0.71], [0.71, 0, -0.71], [-0.71, 0, 0.71], [0.71, 0, 0.71],
  ];
  for (const d of diagDirs) {
    stampRadialSpike(
      g,
      [bx + d[0] * 4.2 - 0.5, by + d[1] * 4.2 - 0.5, bz + d[2] * 4.2 - 0.5],
      d,
      4.4,
      brassBright,
      steel,
      steelBright
    );
  }

  // Exact even 2x2x2 boundary locks on X=42..43, Z=0..1, Z=22..23 for 0.00% LOD1 drift
  boxVox(g, 42, 50, 10, 43, 52, 12, steelBright, MAT.STEEL);
  boxVox(g, 30, 50, 0, 32, 52, 1, steelBright, MAT.STEEL);
  boxVox(g, 30, 50, 22, 32, 52, 23, steelBright, MAT.STEEL);

  return {
    grid: g,
    gripVox: [5, 16, 11],
    tipVox: [31, 51, 11],
    axis: [0.35, 0.94, 0],
    face: [0, 0, 1],
  };
}

// ============================================================================
// 2. wpn_copperanvil_runed_war_pick (commonwealth_copperanvil, hammer/pick, 2H, T3, vs=0.012m)
//    Occupied bounds: W=48 (0.576m), H=96 (1.152m), D=20 (0.240m)
// ============================================================================
function copperanvilRunedWarPick(vs) {
  const matKeys = [
    MAT.IRON,
    MAT.STEEL,
    MAT.BRASS,
    MAT.TIMBER,
    MAT.LEATHER,
    MAT.EMISSIVE,
  ];
  const g = createScopedGrid(48, 96, 20, vs, matKeys);
  const cx = 23.5;
  const cz = 9.5;

  const iron = pMetal(0x3a404a, 0.09);
  const ironDark = pMetal(0x23272e, 0.08);
  const steel = pMetal(0x9caab8, 0.06);
  const steelBright = 0xe4edf6;
  const bronze = pMetal(0xc48234, 0.08);
  const bronzeDark = darken(0x7c4a1a, 0.78);
  const bronzeBright = 0xf2c25a;
  const leather = pLeather(0x52311f, 0.09);
  const leatherCord = pLeather(0x825232, 0.08);
  const oak = woodGrainY(0x5d3920, 0x2e1b0e);
  const runeAmber = 0xff9b18;
  const runeCore = 0xffe87a;

  // 1. Grounded heavy octagonal dwarven bronze-and-iron butt shoe (y = 0..8, locking y = 0..1)
  boxVox(g, 20, 0, 6, 27, 1, 13, ironDark, MAT.IRON);
  boxVox(g, 19, 1, 5, 28, 3, 14, bronze, MAT.BRASS);
  boxVox(g, 20, 3, 6, 27, 6, 13, iron, MAT.IRON);
  boxVox(g, 21, 6, 7, 26, 8, 12, bronzeDark, MAT.BRASS);
  // Subtle even-aligned amber bead on pommel faces
  boxVox(g, 22, 3, 5, 25, 4, 6, runeAmber, MAT.EMISSIVE);
  boxVox(g, 22, 3, 13, 25, 4, 14, runeAmber, MAT.EMISSIVE);

  // 2. Iron-reinforced oak haft core (y = 8..68)
  for (let y = 8; y <= 68; y += 1) {
    discVox(g, cx, y, cz, 2.55, 2.35, (x, yy, z) => (
      (Math.abs(x - cx) > 1.8) ? iron(x, yy, z) : oak(x, yy, z)
    ), MAT.IRON);
    // Inset visible dark-oak wood grain spine down front & back center
    if (y >= 29 && y <= 35) {
      boxVox(g, 22, y, 7, 25, y, 12, oak, MAT.TIMBER);
    }
    if (y >= 55 && y <= 61) {
      boxVox(g, 22, y, 7, 25, y, 12, oak, MAT.TIMBER);
    }
  }

  // Dual leather-wrapped iron grip zones (2H versatile war-pick)
  sculptHelicalGrip(g, cx, cz, 10, 28, 2.75, 2.6, {
    baseFn: leather,
    wrapFn: leatherCord,
    trimCol: bronze,
    trimFn: bronze,
    baseMat: MAT.LEATHER,
    wrapMat: MAT.LEATHER,
    trimMat: MAT.BRASS,
    pitch: 3.8,
  });
  sculptHelicalGrip(g, cx, cz, 36, 54, 2.75, 2.6, {
    baseFn: leather,
    wrapFn: leatherCord,
    trimCol: bronze,
    trimFn: bronze,
    baseMat: MAT.LEATHER,
    wrapMat: MAT.LEATHER,
    trimMat: MAT.BRASS,
    pitch: 3.8,
  });

  // Heavy riveted bronze shaft collars & long steel cheek-langets strapping head
  for (const by of [31, 57, 62]) {
    boxVox(g, 20, by, 6, 27, by + 2, 13, ironDark, MAT.IRON);
    boxVox(g, 19, by + 1, 7, 28, by + 1, 12, bronze, MAT.BRASS);
    boxVox(g, 21, by + 1, 5, 26, by + 1, 14, bronzeBright, MAT.BRASS);
  }
  boxVox(g, 19, 54, 8, 20, 72, 11, steel, MAT.STEEL);
  boxVox(g, 27, 54, 8, 28, 72, 11, steel, MAT.STEEL);
  boxVox(g, 22, 54, 6, 25, 72, 7, ironDark, MAT.IRON);
  boxVox(g, 22, 54, 12, 25, 72, 13, ironDark, MAT.IRON);

  // 3. Riveted-bronze & dark-steel central eye block (x = 17..30, y = 66..85, locking z = 0..19!)
  boxVox(g, 17, 66, 2, 30, 85, 17, ironDark, MAT.IRON);
  boxVox(g, 18, 67, 1, 29, 84, 18, iron, MAT.IRON);
  // Proud front & back bronze armor cheek-plates locking z = 0..1 and z = 18..19
  boxVox(g, 19, 68, 0, 28, 83, 1, bronze, MAT.BRASS);
  boxVox(g, 19, 68, 18, 28, 83, 19, bronze, MAT.BRASS);
  // Corner forged brass rivets on front/rear plates
  for (const rx of [19, 27]) {
    for (const ry of [68, 82]) {
      boxVox(g, rx, ry, 0, rx + 1, ry + 1, 1, bronzeBright, MAT.BRASS);
      boxVox(g, rx, ry, 18, rx + 1, ry + 1, 19, bronzeBright, MAT.BRASS);
    }
  }
  // Bold geometric dwarven amber rune inlay on both eye faces (even 2x2x2 aligned!)
  for (const fz of [0, 18]) {
    boxVox(g, 21, 72, fz, 26, 79, fz + 1, runeAmber, MAT.EMISSIVE);
    boxVox(g, 22, 74, fz, 25, 77, fz + 1, runeCore, MAT.EMISSIVE);
    // Crisp dark-iron angled geometric rune cut creating distinct anvil-diamond glyph
    boxVox(g, 21, 72, fz, 22, 73, fz + 1, ironDark, MAT.IRON);
    boxVox(g, 25, 72, fz, 26, 73, fz + 1, ironDark, MAT.IRON);
    boxVox(g, 21, 78, fz, 22, 79, fz + 1, ironDark, MAT.IRON);
    boxVox(g, 25, 78, fz, 26, 79, fz + 1, ironDark, MAT.IRON);
    boxVox(g, 23, 75, fz, 24, 76, fz + 1, ironDark, MAT.IRON);
  }

  // 4. Top armor-piercing forged-steel spear finial spike locking y = 94..95 (sleek stepped bevel)
  boxVox(g, 20, 85, 6, 27, 86, 13, bronze, MAT.BRASS);
  boxVox(g, 21, 86, 7, 26, 87, 12, ironDark, MAT.IRON);
  boxVox(g, 21, 87, 7, 26, 89, 12, steel, MAT.STEEL);
  boxVox(g, 22, 89, 8, 25, 92, 11, steelBright, MAT.STEEL);
  boxVox(g, 22, 92, 8, 25, 93, 11, steel, MAT.STEEL);
  boxVox(g, 23, 93, 9, 24, 95, 10, steelBright, MAT.STEEL);
  // Small bronze wing flanges flanking spear collar
  boxVox(g, 19, 86, 8, 20, 88, 11, bronzeBright, MAT.BRASS);
  boxVox(g, 27, 86, 8, 28, 88, 11, bronzeBright, MAT.BRASS);

  // 5. Left (-X, x = 0..17): Beefed-up brutal curved armor-piercing WAR-PICK beak spike!
  const beakCenter = [
    { x: 17, y: 78, rx: 4.5, rz: 4.2 },
    { x: 12, y: 79, rx: 3.9, rz: 3.4 },
    { x: 7, y: 76.5, rx: 3.0, rz: 2.6 },
    { x: 3, y: 71.5, rx: 2.2, rz: 1.9 },
    { x: 1, y: 65, rx: 1.4, rz: 1.3 },
  ];
  for (let seg = 0; seg < beakCenter.length - 1; seg += 1) {
    const a = beakCenter[seg];
    const b = beakCenter[seg + 1];
    const steps = 18;
    for (let s = 0; s <= steps; s += 1) {
      const t = s / steps;
      const fx = a.x + (b.x - a.x) * t;
      const fy = a.y + (b.y - a.y) * t;
      const ry = a.rx + (b.rx - a.rx) * t;
      const rz = a.rz + (b.rz - a.rz) * t;
      const isBase = seg === 0 && t < 0.72;
      const isTip = seg >= 3 || (seg === 2 && t > 0.65);
      const col = isBase ? bronze : (isTip ? steelBright : steel);
      const mat = isBase ? MAT.BRASS : MAT.STEEL;
      ellipsoidVox(g, fx, fy, cz, ry, ry * 0.92, rz, col, mat);
    }
  }
  // Bold bronze upper dorsal spine ridge & rune inlay reinforcing beak shoulder
  line2Vox(g, [17, 82, 9], [10, 82, 9], bronzeBright, MAT.BRASS);
  line2Vox(g, [10, 82, 9], [4, 76, 9], ironDark, MAT.IRON);
  boxVox(g, 12, 76, 6, 15, 77, 7, runeAmber, MAT.EMISSIVE);
  boxVox(g, 12, 76, 12, 15, 77, 13, runeAmber, MAT.EMISSIVE);
  // Crisp hardened armor-piercing crow's-beak point locking x = 0..1 cleanly!
  boxVox(g, 0, 62, 8, 1, 67, 11, steelBright, MAT.STEEL);

  // 6. Right (+X, x = 30..47): Flat octagonal counter-hammer striking block w/ geometric rune inlay
  for (let dx = 0; dx <= 15; dx += 1) {
    const t = dx / 15;
    const x = 30 + dx;
    const flare = 1.0 - 0.14 * Math.sin(t * Math.PI * 0.75) + Math.pow(t, 1.45) * 0.25;
    const halfY = Math.round(7.4 * flare);
    const halfZ = Math.round(6.6 * flare);
    const y0 = Math.max(67, Math.round(75.5 - halfY));
    const y1 = Math.min(84, Math.round(75.5 + halfY));
    const z0 = Math.max(2, Math.round(cz - halfZ));
    const z1 = Math.min(17, Math.round(cz + halfZ));

    for (let y = y0; y <= y1; y += 1) {
      for (let z = z0; z <= z1; z += 1) {
        const dy = Math.abs(y - 75.5) / Math.max(1, halfY);
        const dz = Math.abs(z - cz) / Math.max(1, halfZ);
        if (dy + dz > 1.44) continue;
        const isStrap = dx === 3 || dx === 4 || dx === 10 || dx === 11;
        const isCorner = dy > 0.74 && dz > 0.74;
        if (isStrap && (y === y0 || y === y1 || z === z0 || z === z1)) {
          setVox(g, x, y, z, dx % 2 === 0 ? bronzeBright : bronze(x, y, z), MAT.BRASS);
        } else {
          setVox(g, x, y, z, isCorner ? steel(x, y, z) : iron(x, y, z), isCorner ? MAT.STEEL : MAT.IRON);
        }
      }
    }
  }
  // Geometric amber chevron rune bar on hammer cheeks (even 2x2 aligned!)
  for (const fz of [2, 16]) {
    boxVox(g, 34, 74, fz, 39, 77, fz + 1, runeAmber, MAT.EMISSIVE);
    boxVox(g, 36, 74, fz, 37, 77, fz + 1, runeCore, MAT.EMISSIVE);
  }
  // Intricate 9-stud pyramidal forged dwarven waffle striking face locking exact x = 46..47!
  for (let y = 67; y <= 84; y += 1) {
    for (let z = 3; z <= 16; z += 1) {
      const dy = Math.abs(y - 75.5) / 8.5;
      const dz = Math.abs(z - cz) / 6.8;
      if (dy + dz > 1.44) continue;
      const rim = y <= 68 || y >= 83 || z <= 4 || z >= 15;
      if (rim) {
        boxVox(g, 46, y, z, 47, y, z, bronzeDark, MAT.BRASS);
      } else {
        // 3x3 raised steel pyramid studs separated by crisp dark iron troughs
        const sy = (y === 70 || y === 71 || y === 75 || y === 76 || y === 80 || y === 81);
        const sz = (z === 6 || z === 7 || z === 9 || z === 10 || z === 12 || z === 13);
        const isCenterBoss = (y >= 74 && y <= 77 && z >= 8 && z <= 11);
        if (sy && sz) {
          boxVox(g, 46, y, z, 47, y, z, isCenterBoss ? bronzeBright : steelBright, isCenterBoss ? MAT.BRASS : MAT.STEEL);
        } else {
          boxVox(g, 46, y, z, 47, y, z, ironDark, MAT.IRON);
        }
      }
    }
  }
  // Slight clear check on lower bronze chin gusset
  clearBoxVox(g, 46, 67, 3, 47, 67, 3);
  clearBoxVox(g, 46, 84, 16, 47, 84, 16);

  return {
    grid: g,
    gripVox: [23, 45, 9],
    secondaryVox: [23, 19, 9],
    tipVox: [23, 94, 9],
    axis: [0, 1, 0],
    face: [0, 0, 1],
  };
}

// ============================================================================
// 3. wpn_ironthorn_spiked_morningstar (marches_ironthorn, mace, 1H, T3, vs=0.012m)
//    Occupied bounds: W=32 (0.384m), H=74 (0.888m), D=32 (0.384m)
// ============================================================================
function ironthornSpikedMorningstar(vs) {
  const matKeys = [
    MAT.IRON,
    MAT.STEEL,
    MAT.BRASS,
    MAT.TIMBER,
    MAT.LEATHER,
  ];
  const g = createScopedGrid(32, 74, 32, vs, matKeys);
  const cx = 15.5;
  const cz = 15.5;

  const iron = pMetal(0x282d35, 0.09);
  const ironDark = darken(0x181b21, 0.85);
  const steel = pMetal(0x98a6b6, 0.07);
  const steelBright = 0xdce6f2;
  const brass = pMetal(0x9d7a42, 0.08);
  const ironwood = woodGrainY(0x3a2a20, 0x1d140f, 0.10);
  const rawhide = pLeather(0x523422, 0.09);
  const strap = pLeather(0x7d5336, 0.08);

  // 1. Grounded pierced dark-leather wrist-loop pommel (y = 0..10, flush y = 0..1!)
  //    True hollow wrist-loop eye visible from front/back/3/4 views!
  boxVox(g, 13, 0, 14, 18, 1, 17, rawhide, MAT.LEATHER);
  line2Vox(g, [12, 0, 15], [10, 4, 15], strap, MAT.LEATHER);
  line2Vox(g, [10, 4, 15], [13, 9, 15], rawhide, MAT.LEATHER);
  line2Vox(g, [18, 0, 15], [20, 4, 15], strap, MAT.LEATHER);
  line2Vox(g, [20, 4, 15], [17, 9, 15], rawhide, MAT.LEATHER);
  // Heavy dark-iron knotted pommel cap & bronze collar ring sitting inside top of wrist loop
  boxVox(g, 12, 8, 12, 19, 12, 19, ironDark, MAT.IRON);
  boxVox(g, 13, 9, 11, 18, 11, 20, iron, MAT.IRON);
  boxVox(g, 11, 9, 13, 20, 11, 18, iron, MAT.IRON);
  boxVox(g, 13, 11, 13, 18, 12, 18, brass, MAT.BRASS);

  // 2. Frontier rawhide-wrapped grip (y = 12..28)
  sculptHelicalGrip(g, cx, cz, 12, 28, 2.35, 2.35, {
    baseFn: rawhide,
    wrapFn: strap,
    trimCol: brass,
    trimFn: brass,
    baseMat: MAT.LEATHER,
    wrapMat: MAT.LEATHER,
    trimMat: MAT.BRASS,
    pitch: 3.4,
    midBand: false,
  });

  // 3. Ironwood shaft banded in riveted blackened iron (y = 28..48)
  for (let y = 28; y <= 48; y += 1) {
    discVox(g, cx, y, cz, 2.25, 2.25, ironwood, MAT.TIMBER);
  }
  for (const by of [31, 39]) {
    boxVox(g, 13, by, 13, 18, by + 2, 18, ironDark, MAT.IRON);
    boxVox(g, 12, by + 1, 14, 19, by + 1, 17, iron, MAT.IRON);
    boxVox(g, 14, by + 1, 12, 17, by + 1, 19, iron, MAT.IRON);
    // Frontier bronze band rivets
    setVox(g, 12, by + 1, 15, brass(12, by + 1, 15), MAT.BRASS);
    setVox(g, 19, by + 1, 15, brass(19, by + 1, 15), MAT.BRASS);
    setVox(g, 15, by + 1, 12, brass(15, by + 1, 12), MAT.BRASS);
    setVox(g, 15, by + 1, 19, brass(15, by + 1, 19), MAT.BRASS);
  }
  // Vertical steel cheek-langets reinforcing head socket
  boxVox(g, 12, 37, 14, 13, 50, 17, steel, MAT.STEEL);
  boxVox(g, 18, 37, 14, 19, 50, 17, steel, MAT.STEEL);
  boxVox(g, 14, 37, 12, 17, 50, 13, ironDark, MAT.IRON);
  boxVox(g, 14, 37, 18, 17, 50, 19, ironDark, MAT.IRON);
  // Heavy flared iron socket collar below spherical head
  discVox(g, cx, 46, cz, 3.6, 3.6, ironDark, MAT.IRON);
  discVox(g, cx, 47, cz, 4.2, 4.2, iron, MAT.IRON);
  discVox(g, cx, 48, cz, 4.6, 4.6, brass, MAT.BRASS);

  // 4. Heavy black-iron spherical flanged-and-spiked morningstar head (cy=56.5, r=8.2)
  const by = 56.5;
  ellipsoidVox(g, cx, by, cz, 8.2, 8.2, 8.2, iron, MAT.IRON);

  // 4 proud raised forged-steel meridian flanges + riveted equatorial iron band
  for (let y = 47; y <= 66; y += 1) {
    for (let z = 5; z <= 26; z += 1) {
      for (let x = 5; x <= 26; x += 1) {
        const dx = x - cx;
        const dy = y - by;
        const dz = z - cz;
        const d = Math.hypot(dx, dy, dz);
        if (d < 7.4 || d > 9.3) continue;
        const eqBand = Math.abs(dy) <= 1.3;
        const flangeX = Math.abs(dx) <= 1.15;
        const flangeZ = Math.abs(dz) <= 1.15;
        if (eqBand) {
          setVox(g, x, y, z, ironDark, MAT.IRON);
        } else if ((flangeX || flangeZ) && d <= 9.1) {
          const isEdge = d >= 8.3;
          setVox(g, x, y, z, isEdge ? steelBright : steel(x, y, z), MAT.STEEL);
        }
      }
    }
  }
  // Subtle bronze rivets around equatorial flange intersections
  for (const [rx, rz] of [[7, 15], [23, 15], [15, 7], [15, 23]]) {
    boxVox(g, rx, 56, rz, rx + 1, 57, rz + 1, brass, MAT.BRASS);
  }

  // 4 stout triangular equatorial cardinal armor-piercing spikes locking x=0..31 and z=0..31!
  stampRadialSpike(g, [cx - 7.4, by - 0.5, cz - 0.5], [-1, 0, 0], 6.4, brass, steel, steelBright);
  stampRadialSpike(g, [cx + 7.4, by - 0.5, cz - 0.5], [1, 0, 0], 6.4, brass, steel, steelBright);
  stampRadialSpike(g, [cx - 0.5, by - 0.5, cz - 7.4], [0, 0, -1], 6.4, brass, steel, steelBright);
  stampRadialSpike(g, [cx - 0.5, by - 0.5, cz + 7.4], [0, 0, 1], 6.4, brass, steel, steelBright);
  // Broad stepped dark-iron collars grounding cardinal spikes like real forged medieval spikes
  boxVox(g, 4, 54, 13, 8, 59, 18, ironDark, MAT.IRON);
  boxVox(g, 23, 54, 13, 27, 59, 18, ironDark, MAT.IRON);
  boxVox(g, 13, 54, 4, 18, 59, 8, ironDark, MAT.IRON);
  boxVox(g, 13, 54, 23, 18, 59, 27, ironDark, MAT.IRON);
  // Towering forged-steel top crown spear spike locking y=72..73!
  boxVox(g, 13, 63, 13, 18, 66, 18, brass, MAT.BRASS);
  stampRadialSpike(g, [cx - 0.5, by + 7.2, cz - 0.5], [0, 1, 0], 8.2, brass, steel, steelBright);

  // 12 brutal stocky diagonal spikes (4 upper shoulder + 4 lower belly + 4 mid-equator)
  const diagSpikes = [
    [-0.64, 0.54, -0.54], [0.64, 0.54, -0.54], [-0.64, 0.54, 0.54], [0.64, 0.54, 0.54],
    [-0.64, -0.54, -0.54], [0.64, -0.54, -0.54], [-0.64, -0.54, 0.54], [0.64, -0.54, 0.54],
    [-0.71, 0, -0.71], [0.71, 0, -0.71], [-0.71, 0, 0.71], [0.71, 0, 0.71],
  ];
  for (const d of diagSpikes) {
    stampRadialSpike(
      g,
      [cx + d[0] * 6.5 - 0.5, by + d[1] * 6.5 - 0.5, cz + d[2] * 6.5 - 0.5],
      d,
      5.2,
      ironDark,
      steel,
      steelBright
    );
  }

  // Exact even 2x2x2 boundary locks for 0.00% LOD1 bounds drift (broader tapered bases!)
  boxVox(g, 2, 54, 14, 4, 58, 17, steel, MAT.STEEL);
  boxVox(g, 27, 54, 14, 29, 58, 17, steel, MAT.STEEL);
  boxVox(g, 14, 54, 2, 17, 58, 4, steel, MAT.STEEL);
  boxVox(g, 14, 54, 27, 17, 58, 29, steel, MAT.STEEL);
  boxVox(g, 0, 55, 15, 1, 57, 16, steelBright, MAT.STEEL);
  boxVox(g, 30, 55, 15, 31, 57, 16, steelBright, MAT.STEEL);
  boxVox(g, 15, 55, 0, 16, 57, 1, steelBright, MAT.STEEL);
  boxVox(g, 15, 55, 30, 16, 57, 31, steelBright, MAT.STEEL);
  boxVox(g, 14, 68, 14, 17, 71, 17, steel, MAT.STEEL);
  boxVox(g, 15, 70, 15, 16, 73, 16, steelBright, MAT.STEEL);

  return {
    grid: g,
    gripVox: [15, 20, 15],
    tipVox: [15, 72, 15],
    axis: [0, 1, 0],
    face: [0, 0, 1],
  };
}

export const EXOTIC_BUILDERS_A = Object.freeze({
  wpn_morningstar_sunburst_flail: morningstarSunburstFlail,
  wpn_copperanvil_runed_war_pick: copperanvilRunedWarPick,
  wpn_ironthorn_spiked_morningstar: ironthornSpikedMorningstar,
});
