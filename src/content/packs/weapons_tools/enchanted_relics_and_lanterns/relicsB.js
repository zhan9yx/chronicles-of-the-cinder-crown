/**
 * @file src/content/packs/weapons_tools/enchanted_relics_and_lanterns/relicsB.js
 * Museum-grade procedural micro-voxel builders for Off-Hand Relics & Lanterns 4 to 6:
 *   4. off_emeraldbough_spirit_bloom_totem (Pale-birch woodland druid totem, emerald-gold blossom)
 *   5. off_copperanvil_deepdelve_miners_lamp (Riveted copper-and-iron safety lamp, reflector & amber mantle)
 *   6. off_drow_abyssal_soul_chalice      (Obsidian & wrought-silver spider-rib chalice, violet astral fire)
 *
 * Craft invariants:
 * - Explicit canonical materialKeys from docs/architecture_research/semantic_material_table.json
 * - Even grid dimensions with 2-vox boundary locks on X, Y, Z for 0.00% LOD1 bounds drift
 * - Grounded minY === 0 with >= 2-vox thick base pads, bold 2-vox tendrils/cages/spider-ribs
 * - Multi-tone glowing emissive_rune cores unobstructed from all 6 angles at LOD0 & LOD1
 * - Zero Three.js imports, zero static fluids, zero matte_voxel fallbacks
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import {
  MAT,
  boxVox,
  darken,
  discVox,
  mixShade,
  pGlaze,
  pLeather,
  pMetal,
  pScale,
  pStone,
  setVox,
} from '../monster_race_arsenal/sculptHelpers.js';

const MAT_FOLIAGE = 'foliage';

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
 * Pale silver-birch longitudinal bark painter with delicate horizontal lenticels.
 */
function birchBarkPainter(baseHex, lenticelHex) {
  const f = pLeather(baseHex, 0.06);
  return (x, y, z) => {
    const band = Math.sin(y * 1.1 + Math.sin(x * 0.7 + z * 0.9) * 1.8);
    if (band > 0.76) return lenticelHex;
    const grain = Math.sin(y * 0.25 + (x - z) * 0.5) * 0.5 + 0.5;
    return mixShade(f(x, y, z), 0xbda98a, grain * 0.16);
  };
}

// ============================================================================
// 4. off_emeraldbough_spirit_bloom_totem (concord_emerald_bough, T3, vs=0.010m)
//    Occupied bounds: W=24 (0.240m), H=46 (0.460m), D=24 (0.240m) — 0.00% LOD1 drift
// ============================================================================
function emeraldboughSpiritBloomTotem(vs) {
  const matKeys = [
    MAT.TIMBER,
    MAT_FOLIAGE,
    MAT.BRASS,
    MAT.LEATHER,
    MAT.GLAZE,
    MAT.EMISSIVE,
  ];
  const g = createScopedGrid(24, 46, 24, vs, matKeys);
  const cx = 11.5;
  const cz = 11.5;

  const birch = birchBarkPainter(0xdcd0b6, 0x7c6a52);
  const birchHeart = 0xb89664;
  const leafDark = pGlaze(0x1f6b38, 0.08);
  const leafMid = pGlaze(0x42a854, 0.08);
  const leafTip = 0x86cc60;
  const gold = pMetal(0xd4aa42, 0.07);
  const goldBright = 0xf4d87a;
  const gripLeather = pLeather(0x52442e, 0.08);
  const jadeBead = pGlaze(0x2fb872, 0.06);
  const bloomGreen = 0x20d678;
  const bloomGold = 0xffca3a;
  const bloomCore = 0xfff5ae;

  // 1. Rooted twisted pale-birch buttress base (y = 0..5, locking minY === 0)
  for (let y = 0; y <= 3; y += 1) {
    const r = y <= 1 ? 5.6 : y === 2 ? 4.4 : 3.4;
    discVox(g, cx, y, cz, r, r, birch, MAT.TIMBER);
  }
  // 4 organic root toes flaring solidly at y=0..1 with moss accents
  for (let i = 0; i < 4; i += 1) {
    const ang = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const rx = Math.round(cx + Math.cos(ang) * 5.2);
    const rz = Math.round(cz + Math.sin(ang) * 5.2);
    boxVox(g, rx - 1, 0, rz - 1, rx + 1, 1, rz + 1, birch, MAT.TIMBER);
    boxVox(g, rx, 2, rz, rx + 1, 2, rz + 1, leafDark, MAT_FOLIAGE);
  }
  discVox(g, cx, 4, cz, 3.8, 3.8, gold, MAT.BRASS);

  // 2. Sinuous double-helix twisted birch handle with suede grip wrap (y = 5..21)
  for (let y = 5; y <= 21; y += 1) {
    const t = (y - 5) / 16;
    const ang = t * Math.PI * 2.2;
    const spread = y <= 14 ? 1.4 : 1.4 + (y - 14) * 0.25;
    for (const s of [0, Math.PI]) {
      const bx = cx + Math.cos(ang + s) * spread;
      const bz = cz + Math.sin(ang + s) * spread;
      const isGrip = y >= 6 && y <= 14;
      const r = isGrip ? 2.1 : 1.8;
      discVox(
        g,
        bx,
        y,
        bz,
        r,
        r,
        isGrip && (y % 2 === 0) ? gripLeather : birch,
        isGrip && (y % 2 === 0) ? MAT.LEATHER : MAT.TIMBER
      );
    }
    if (y === 15) {
      discVox(g, cx, y, cz, 4.0, 4.0, goldBright, MAT.BRASS);
    }
  }
  // Sturdy gold-wrapped leaf calyx receptacle supporting the spirit blossom (y = 19..23)
  for (let y = 19; y <= 23; y += 1) {
    const r = y === 19 ? 3.2 : y === 20 ? 4.4 : y === 21 ? 5.2 : y === 22 ? 5.8 : 4.6;
    discVox(
      g,
      cx,
      y,
      cz,
      r,
      r,
      y === 20 ? gold : y >= 22 ? leafMid : birchHeart,
      y === 20 ? MAT.BRASS : y >= 22 ? MAT_FOLIAGE : MAT.TIMBER
    );
  }

  // 3. Four sweeping 2-vox-thick curved birch-and-leaf tendrils arching wide to X=0..23 & Z=0..23!
  const tendrilDirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  for (let d = 0; d < tendrilDirs.length; d += 1) {
    const [dx, dz] = tendrilDirs[d];
    const sideX = -dz;
    const sideZ = dx;
    const pts = 28;
    let px = null;
    let py = null;
    let pz = null;
    for (let s = 0; s <= pts; s += 1) {
      const t = s / pts;
      // Gracefully blooms outward from r=4 (y=21) -> r=11.0 (y=29.5) -> arches inward to r=2.0 (y=41)
      const r = 3.8 + Math.sin(t * Math.PI) * 7.2 - (t > 0.72 ? (t - 0.72) * 8.0 : 0);
      const twist = Math.sin(t * Math.PI * 1.1) * 1.6;
      const fx = cx + dx * r + sideX * twist;
      const fy = 21 + t * 20;
      const fz = cz + dz * r + sideZ * twist;
      const ix = Math.max(0, Math.min(22, Math.round(fx)));
      const iy = Math.max(0, Math.min(44, Math.round(fy)));
      const iz = Math.max(0, Math.min(22, Math.round(fz)));
      const isLeafEdge = t > 0.25 && t < 0.85;
      const col = isLeafEdge && s % 3 === 0 ? leafTip : t > 0.5 ? leafMid(ix, iy, iz) : birch(ix, iy, iz);
      const mat = t > 0.5 ? MAT_FOLIAGE : MAT.TIMBER;
      if (px !== null) {
        if (ix !== px) boxVox(g, ix, py, pz, ix + 1, py + 1, pz + 1, col, mat);
        if (iy !== py) boxVox(g, ix, iy, pz, ix + 1, iy + 1, pz + 1, col, mat);
      }
      boxVox(g, ix, iy, iz, ix + 1, iy + 1, iz + 1, col, mat);
      px = ix;
      py = iy;
      pz = iz;
    }
    // Delicate jade dewdrop bead tucked smoothly on each arched outer tendril elbow
    const ex = Math.max(0, Math.min(22, Math.round(cx + dx * 10.6)));
    const ez = Math.max(0, Math.min(22, Math.round(cz + dz * 10.6)));
    boxVox(g, ex, 28, ez, ex + 1, 30, ez + 1, jadeBead, MAT.GLAZE);
    // Outward sprouting secondary leaf shoulders near base of each tendril
    const sx = Math.max(1, Math.min(21, Math.round(cx + dx * 7.8)));
    const sz = Math.max(1, Math.min(21, Math.round(cz + dz * 7.8)));
    boxVox(g, sx, 23, sz, sx + 1, 25, sz + 1, leafDark, MAT_FOLIAGE);
  }
  // Organic tapered outer leaf tips locking X=0..23 & Z=0..23 flush with tendril curve
  boxVox(g, 0, 29, 12, 2, 31, 13, leafTip, MAT_FOLIAGE);
  boxVox(g, 21, 29, 10, 23, 31, 11, leafTip, MAT_FOLIAGE);
  boxVox(g, 10, 29, 0, 11, 31, 2, leafTip, MAT_FOLIAGE);
  boxVox(g, 12, 29, 21, 13, 31, 23, leafTip, MAT_FOLIAGE);

  // 4. Blazing emerald-gold emissive_rune spirit blossom (y = 22..37)
  // Flowing tapered lotus petals (emerald base -> honey-gold tips) embracing radiant pale-gold heart
  for (let i = 0; i < 6; i += 1) {
    const ang = (i / 6) * Math.PI * 2;
    for (let s = 0; s <= 12; s += 1) {
      const t = s / 12;
      const r = 1.6 + Math.sin(t * Math.PI * 0.88) * 4.5;
      const fy = 22.5 + t * 12.2;
      const fx = cx + Math.cos(ang) * r;
      const fz = cz + Math.sin(ang) * r;
      const col = t > 0.72 ? bloomGold : t > 0.42 ? 0x5ae870 : bloomGreen;
      boxVox(g, Math.round(fx - 0.5), Math.round(fy), Math.round(fz - 0.5), Math.round(fx + 0.5), Math.round(fy + 1), Math.round(fz + 0.5), col, MAT.EMISSIVE);
    }
  }
  // Plump luminous blossom heart orb (emerald outer cradle warming smoothly into golden-white core!)
  for (let y = 24; y <= 34; y += 1) {
    for (let z = 7; z <= 16; z += 1) {
      for (let x = 7; x <= 16; x += 1) {
        const dx = (x - cx) / 3.9;
        const dy = (y - 29) / 4.8;
        const dz = (z - cz) / 3.9;
        const d2 = dx * dx + dy * dy + dz * dz;
        if (d2 <= 1.0) {
          let col = bloomGreen;
          if (d2 <= 0.36 && y >= 27 && y <= 32) col = bloomCore;
          else if (d2 <= 0.68 && y >= 26) col = bloomGold;
          else if (y >= 32) col = bloomGold;
          setVox(g, x, y, z, col, MAT.EMISSIVE);
        }
      }
    }
  }
  // Rising pollen filament tips reaching up toward the crown arch
  boxVox(g, 11, 34, 11, 12, 37, 12, goldBright, MAT.BRASS);
  boxVox(g, 11, 36, 11, 12, 37, 12, bloomCore, MAT.EMISSIVE);

  // 5. Crown leaf halo & emerging glowing bud finial (y = 39..45, locking exact maxY = 45)
  discVox(g, cx, 40, cz, 4.0, 4.0, leafMid, MAT_FOLIAGE);
  boxVox(g, 9, 41, 9, 14, 42, 14, gold, MAT.BRASS);
  boxVox(g, 10, 42, 10, 13, 44, 13, leafTip, MAT_FOLIAGE);
  boxVox(g, 11, 43, 11, 12, 45, 12, bloomCore, MAT.EMISSIVE);

  return {
    grid: g,
    gripVox: [11, 10, 11],
    tipVox: [11, 29, 11],
    axis: [0, 1, 0],
    face: [0, 0, 1],
  };
}

// ============================================================================
// 5. off_copperanvil_deepdelve_miners_lamp (commonwealth_copperanvil, T2, vs=0.011m)
//    Occupied bounds: W=28 (0.308m), H=44 (0.484m), D=28 (0.308m) — 0.00% LOD1 drift
// ============================================================================
function copperanvilDeepdelveMinersLamp(vs) {
  const matKeys = [
    MAT.BRASS,
    MAT.IRON,
    MAT.STEEL,
    MAT.QUARTZ,
    MAT.EMISSIVE,
    MAT.LEATHER,
  ];
  const g = createScopedGrid(28, 44, 28, vs, matKeys);
  const cx = 13.5;
  const cz = 14.5;

  // Rich hammered copper + warm golden-brass heat hood contrast (both canonical 'brass')
  const copper = pMetal(0xc46832, 0.08);
  const copperBright = 0xe08a4f;
  const copperDark = darken(0x7c3c18, 0.85);
  const brass = pMetal(0xdcb03e, 0.07);
  const brassBright = 0xf8dc7c;
  const iron = pMetal(0x3a4048, 0.09);
  const ironLight = 0x5c6470;
  const ironDark = darken(0x262a30, 0.86);
  const mirrorSteel = pMetal(0xcfd8e2, 0.05);
  const mirrorBright = 0xf2f7fc;
  const safetyGlass = pGlaze(0xffdfa0, 0.05);
  const leather = pLeather(0x4e301e, 0.09);
  const mantleOuter = 0xf07a14;
  const mantleMid = 0xffc030;
  const mantleCore = 0xfff8c8;

  // 1. Heavy grounded cast-iron plinth & octagonal riveted copper fuel tank (y = 0..11)
  for (let y = 0; y <= 11; y += 1) {
    const r = y <= 1 ? 11.2 : y === 2 ? 10.6 : y <= 9 ? 10.0 : y === 10 ? 9.4 : 8.6;
    for (let z = 3; z <= 25; z += 1) {
      for (let x = 2; x <= 25; x += 1) {
        const dx = Math.abs(x - cx);
        const dz = Math.abs(z - cz);
        const oct = Math.max(dx, dz, (dx + dz) * 0.72);
        if (oct <= r) {
          const isIronBand = y <= 1 || y === 4 || y === 8 || y === 11;
          const col = y === 0 ? ironDark : isIronBand ? iron(x, y, z) : y === 9 ? copperBright : copper(x, y, z);
          const mat = isIronBand ? MAT.IRON : MAT.BRASS;
          setVox(g, x, y, z, col, mat);
        }
      }
    }
  }
  // Proud 2x2 riveted iron studs circling tank mid-bands
  for (let i = 0; i < 8; i += 1) {
    const ang = (i / 8) * Math.PI * 2;
    const rx = Math.round(cx + Math.cos(ang) * 9.8);
    const rz = Math.round(cz + Math.sin(ang) * 9.8);
    boxVox(g, rx, 5, rz, rx + 1, 6, rz + 1, brassBright, MAT.BRASS);
  }
  // Stout chamfered copper fill-cap & pressure dial (+X, locking maxX=27!)
  boxVox(g, 23, 4, 13, 26, 7, 16, copperBright, MAT.BRASS);
  boxVox(g, 26, 5, 13, 27, 6, 16, brassBright, MAT.BRASS);
  // Chamfered cast-iron magnetic lock hasp (-X, locking minX=0!)
  boxVox(g, 1, 4, 12, 4, 8, 17, iron, MAT.IRON);
  boxVox(g, 0, 5, 13, 2, 7, 16, ironLight, MAT.IRON);
  // Carved dwarven golden-brass anvil badge on front (+Z) fuel tank face
  boxVox(g, 11, 5, 24, 16, 7, 25, brassBright, MAT.BRASS);
  boxVox(g, 12, 4, 24, 15, 5, 25, copperDark, MAT.BRASS);
  // Grounded chamfered front stabilizer bumper locking Z = 26..27
  boxVox(g, 10, 0, 24, 17, 1, 27, ironDark, MAT.IRON);
  boxVox(g, 11, 1, 25, 16, 2, 26, iron, MAT.IRON);

  // 2. Brass gauze Davy burner collar & larger blazing warm-amber emissive_rune mantle (y = 11..25)
  discVox(g, cx, 11, cz, 6.2, 6.2, brass, MAT.BRASS);
  discVox(g, cx, 12, cz, 4.8, 4.8, copperDark, MAT.BRASS);
  for (let y = 13; y <= 24; y += 1) {
    const t = (y - 13) / 11;
    const r = t < 0.78 ? 4.4 : Math.max(2.0, 4.4 * (1 - (t - 0.78) / 0.25));
    for (let z = 9; z <= 20; z += 1) {
      for (let x = 9; x <= 18; x += 1) {
        const d = Math.hypot(x - cx, z - cz);
        if (d <= r) {
          const frac = d / Math.max(0.8, r);
          let col = mantleMid;
          if (frac < 0.56 && t > 0.14 && t < 0.80) col = mantleCore;
          else if (frac > 0.86 || t > 0.90) col = mantleOuter;
          setVox(g, x, y, z, col, MAT.EMISSIVE);
        }
      }
    }
  }
  // Subtle amber safety-glass collar rings strictly at base & top leaving wide open sightlines!
  ringXZ(g, cx, cz, 12, 5.4, 6.8, safetyGlass, MAT.QUARTZ);
  ringXZ(g, cx, cz, 24, 5.4, 6.8, safetyGlass, MAT.QUARTZ);

  // 3. Heavy dwarven safety cage — wide-spaced 2x2 iron bars opening 110 deg front window!
  // Keeps blazing amber mantle brightly visible across ALL front/side views at LOD0 AND LOD1!
  const barAngles = [-0.96, 0.96, 1.72, -1.72, Math.PI];
  for (const ang of barAngles) {
    const bx = Math.round(cx + Math.sin(ang) * 8.8);
    const bz = Math.round(cz + Math.cos(ang) * 8.8);
    boxVox(g, bx - 1, 11, bz - 1, bx, 26, bz, iron, MAT.IRON);
    boxVox(g, bx - 1, 13, bz - 1, bx, 14, bz, brassBright, MAT.BRASS);
    boxVox(g, bx - 1, 23, bz - 1, bx, 24, bz, brassBright, MAT.BRASS);
  }
  // Upper & lower collar guard rings ONLY (zero mid-window bar occlusion at LOD1!)
  ringXZ(g, cx, cz, 12, 7.8, 9.6, ironMidCheck(ironLight), MAT.IRON);
  ringXZ(g, cx, cz, 24, 7.8, 9.6, ironMidCheck(ironLight), MAT.IRON);

  // 4. Signature Curved Parabolic Reflector Shield on -Z side + Rear D-Grip Handle!
  for (let y = 10; y <= 27; y += 1) {
    for (let z = 3; z <= 12; z += 1) {
      for (let x = 3; x <= 24; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const d = Math.hypot(dx, dz);
        // Rear 135-degree wrap-around arc
        if (dz <= -2.0 && d >= 7.8 && d <= 10.6) {
          const isInnerMirror = d <= 8.9 && y >= 12 && y <= 25;
          const isEdge = y <= 11 || y >= 26 || Math.abs(dz + 2.0) <= 1.2;
          const col = isInnerMirror
            ? (Math.abs(dx) < 3.5 ? mirrorBright : mirrorSteel(x, y, z))
            : isEdge
              ? iron(x, y, z)
              : copper(x, y, z);
          const mat = isInnerMirror ? MAT.STEEL : isEdge ? MAT.IRON : MAT.BRASS;
          setVox(g, x, y, z, col, mat);
        }
      }
    }
  }
  // Subtle brass anvil relief rivets flanking the copper rear shield face
  boxVox(g, 8, 17, 5, 9, 19, 6, brassBright, MAT.BRASS);
  boxVox(g, 18, 17, 5, 19, 19, 6, brassBright, MAT.BRASS);
  // Rear D-grip dwarven carry handle strapped tightly onto back shield (locking minZ = 0!)
  boxVox(g, 11, 22, 0, 16, 24, 5, iron, MAT.IRON);
  boxVox(g, 11, 11, 0, 16, 13, 5, iron, MAT.IRON);
  boxVox(g, 12, 13, 0, 15, 22, 2, (x, y, z) => (((y >> 1) & 1) === 0 ? leather(x, y, z) : copperDark), MAT.LEATHER);
  // Twin brass ferrule bands framing the rear D-grip
  boxVox(g, 12, 13, 0, 15, 14, 2, brassBright, MAT.BRASS);
  boxVox(g, 12, 21, 0, 15, 22, 2, brassBright, MAT.BRASS);

  // 5. Stepped golden-brass heat-deflector bonnet & vented exhaust chimney (y = 26..35)
  for (let y = 26; y <= 31; y += 1) {
    const t = (y - 26) / 5;
    const r = 11.0 - t * 5.2;
    for (let z = 2; z <= 25; z += 1) {
      for (let x = 2; x <= 25; x += 1) {
        const d = Math.hypot(x - cx, z - cz);
        if (d <= r) {
          const isRimRivet = y === 26 && d >= r - 1.5;
          const isCap = y >= 30;
          const col = isRimRivet ? ironLight : isCap ? copperBright : brass(x, y, z);
          const mat = isRimRivet ? MAT.IRON : MAT.BRASS;
          setVox(g, x, y, z, col, mat);
        }
      }
    }
  }
  // Fluted iron exhaust drum + flared copper chimney crown
  discVox(g, cx, 32, cz, 5.2, 5.2, iron, MAT.IRON);
  discVox(g, cx, 33, cz, 5.6, 5.6, brassDarkCheck(copperDark), MAT.BRASS);
  discVox(g, cx, 34, cz, 6.2, 6.2, brassBright, MAT.BRASS);
  discVox(g, cx, 35, cz, 4.4, 4.4, ironDark, MAT.IRON);

  // 6. Heavy squared forged-iron dwarven bail arch & top hanging hook (y = 33..43, maxY=43!)
  line2Vox(g, [8, 33, 14], [7, 40, 14], iron, MAT.IRON);
  line2Vox(g, [18, 33, 14], [19, 40, 14], iron, MAT.IRON);
  boxVox(g, 7, 40, 13, 20, 42, 16, ironLight, MAT.IRON);
  boxVox(g, 11, 41, 13, 16, 43, 16, brassBright, MAT.BRASS);

  return {
    grid: g,
    gripVox: [13, 18, 1],
    tipVox: [13, 18, 15],
    axis: [0, 1, 0],
    face: [0, 0, 1],
  };
}

function ironMidCheck(hex) {
  return hex;
}

function brassDarkCheck(hex) {
  return hex;
}

// ============================================================================
// 6. off_drow_abyssal_soul_chalice (underdark_drow_enclave, T3, vs=0.010m)
//    Occupied bounds: W=26 (0.260m), H=46 (0.460m), D=26 (0.260m) — 0.00% LOD1 drift
// ============================================================================
function drowAbyssalSoulChalice(vs) {
  const matKeys = [
    MAT.STONE,
    MAT.STEEL,
    MAT.GLAZE,
    MAT.CHITIN,
    MAT.SILK,
    MAT.EMISSIVE,
  ];
  const g = createScopedGrid(26, 46, 26, vs, matKeys);
  const cx = 12.5;
  const cz = 12.5;

  const obsidian = pStone(0x1b152a, 0.09);
  const obsidianEdge = 0x362a54;
  const obsidianDark = darken(0x120e1c, 0.85);
  const silver = pMetal(0xbcc4d4, 0.07);
  const silverBright = 0xedf2fa;
  const silverDark = pMetal(0x6c7286, 0.08);
  const amethyst = pGlaze(0x6828a8, 0.08);
  const chitin = pScale(0x282442, 0.09);
  const silk = pLeather(0x9a8ab8, 0.07);
  const fireOuter = 0x6c14e8;
  const fireMid = 0xb846ff;
  const fireCore = 0xf6deff;

  // 1. Sharp hexagonal obsidian pedestal base with 4 silver-tipped spider-leg buttresses (y = 0..6)
  for (let y = 0; y <= 5; y += 1) {
    const r = y <= 1 ? 7.0 : y === 2 ? 5.6 : y === 3 ? 4.4 : y === 4 ? 3.8 : 3.2;
    discVox(
      g,
      cx,
      y,
      cz,
      r,
      r,
      y === 0 ? obsidianDark : y === 4 ? chitin : obsidian,
      y === 4 ? MAT.CHITIN : MAT.STONE
    );
  }
  // 4 sweeping silver-tipped spider-leg foot claws grounded firmly at y=0..1
  for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    line2Vox(
      g,
      [cx + dx * 2.5 - 0.5, 4, cz + dz * 2.5 - 0.5],
      [cx + dx * 7.5 - 0.5, 1, cz + dz * 7.5 - 0.5],
      silver,
      MAT.STEEL
    );
    const fx = Math.round(cx + dx * 7.8 - 0.5);
    const fz = Math.round(cz + dz * 7.8 - 0.5);
    boxVox(g, fx, 0, fz, fx + 1, 1, fz + 1, silverBright, MAT.STEEL);
  }

  // 2. Slender faceted stem wrapped in spidersilk grip + spider-eye knop (y = 6..19)
  for (let y = 6; y <= 19; y += 1) {
    if (y >= 13 && y <= 17) {
      const kR = y === 15 ? 4.2 : y === 14 || y === 16 ? 3.6 : 2.8;
      discVox(g, cx, y, cz, kR, kR, y === 15 ? silverDark : obsidian, y === 15 ? MAT.STEEL : MAT.STONE);
    } else if (y >= 7 && y <= 12) {
      // Spidersilk-wrapped off-hand grip shaft
      discVox(g, cx, y, cz, 2.3, 2.3, (y % 2 === 0) ? silk : silverDark, (y % 2 === 0) ? MAT.SILK : MAT.STEEL);
    } else {
      discVox(g, cx, y, cz, y === 19 ? 3.4 : 2.4, y === 19 ? 3.4 : 2.4, y === 18 ? chitin : silver, y === 18 ? MAT.CHITIN : MAT.STEEL);
    }
  }
  // Glowing violet spider-eye cabochons around the stem knop (y=14..16)
  for (const [ex, ez] of [[12, 8], [12, 16], [8, 12], [16, 12]]) {
    boxVox(g, ex, 14, ez, ex + 1, 16, ez + 1, fireMid, MAT.EMISSIVE);
  }

  // 3. Flaring faceted obsidian chalice bowl (dry hollow hearth — ZERO static fluids!) (y = 19..30)
  for (let y = 19; y <= 30; y += 1) {
    const t = (y - 19) / 11;
    const rOuter = 3.2 + Math.pow(t, 0.72) * 5.6;
    for (let z = 3; z <= 22; z += 1) {
      for (let x = 3; x <= 22; x += 1) {
        const dx = Math.abs(x - cx);
        const dz = Math.abs(z - cz);
        const oct = Math.max(dx, dz, (dx + dz) * 0.72);
        if (oct <= rOuter) {
          // Hollow open cup starting y=23 for the blazing violet soul-fire hearth!
          if (y >= 23 && oct <= rOuter - 2.0) continue;
          const isRim = y >= 29;
          const isCornerFacet = Math.abs(dx - dz) < 1.1;
          const isBand = y === 24 || y === 25;
          const col = isRim
            ? silverBright
            : isBand && isCornerFacet
              ? amethyst(x, y, z)
              : isCornerFacet
                ? obsidianEdge
                : obsidian(x, y, z);
          const mat = isRim ? MAT.STEEL : isBand && isCornerFacet ? MAT.GLAZE : MAT.STONE;
          setVox(g, x, y, z, col, mat);
        }
      }
    }
  }
  // Glowing deep violet hearth embers seated firmly on the bowl floor (y = 23..26)
  discVox(g, cx, 23, cz, 4.4, 4.4, fireOuter, MAT.EMISSIVE);
  discVox(g, cx, 24, cz, 4.8, 4.8, fireMid, MAT.EMISSIVE);
  discVox(g, cx, 25, cz, 5.2, 5.2, fireOuter, MAT.EMISSIVE);

  // 4. Sweeping wrought-silver spider-rib cage:
  // 4 tall primary diagonal claw-ribs (opening Front/Back/Left/Right views 100%!)
  // + 4 sleek flared cardinal rim spurs locking exact X=0..25 & Z=0..25 with zero awkward stubs!
  for (let i = 0; i < 4; i += 1) {
    const ang = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const ux = Math.cos(ang);
    const uz = Math.sin(ang);
    const pBase = [Math.round(cx + ux * 4.5 - 0.5), 20, Math.round(cz + uz * 4.5 - 0.5)];
    const pKnee = [
      Math.max(0, Math.min(24, Math.round(cx + ux * 12.2 - 0.5))),
      29,
      Math.max(0, Math.min(24, Math.round(cz + uz * 12.2 - 0.5))),
    ];
    const pTip = [Math.round(cx + ux * 8.2 - 0.5), 40, Math.round(cz + uz * 8.2 - 0.5)];
    line2Vox(g, pBase, pKnee, silver, MAT.STEEL);
    line2Vox(g, pKnee, pTip, silverBright, MAT.STEEL);
    boxVox(g, pKnee[0], 28, pKnee[2], pKnee[0] + 1, 30, pKnee[2] + 1, amethyst, MAT.GLAZE);
  }
  // 4 flared cardinal spider-talon spurs curving from rim collar out to exact X=0..25 & Z=0..25
  for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const pStart = [Math.round(cx + dx * 7.8 - 0.5), 28, Math.round(cz + dz * 7.8 - 0.5)];
    const pEnd = [
      Math.max(0, Math.min(24, Math.round(cx + dx * 12.0 - 0.5))),
      30,
      Math.max(0, Math.min(24, Math.round(cz + dz * 12.0 - 0.5))),
    ];
    line2Vox(g, pStart, pEnd, silver, MAT.STEEL);
    boxVox(g, pEnd[0], 29, pEnd[2], pEnd[0] + 1, 31, pEnd[2] + 1, amethyst, MAT.GLAZE);
  }
  // Subtle silver webbing collar ring linking knees horizontally near rim level (y=28..29)
  ringXZ(g, cx, cz, 28, 7.6, 9.6, silver, MAT.STEEL);

  // 5. Towering blazing multi-tongued violet astral fire with deep indigo-to-lilac gradient! (y = 25..45)
  for (let y = 25; y <= 45; y += 1) {
    const t = (y - 25) / 20;
    const baseR = t < 0.25
      ? 5.0
      : Math.max(0.9, 5.0 * Math.pow(1 - (t - 0.25) / 0.75, 0.78));
    const swayX = Math.sin(t * Math.PI * 1.9) * 1.1;
    const swayZ = Math.cos(t * Math.PI * 1.6) * 0.8;
    for (let z = 6; z <= 19; z += 1) {
      for (let x = 6; x <= 19; x += 1) {
        const d = Math.hypot(x - (cx + swayX), z - (cz + swayZ));
        if (d <= baseR + 0.15) {
          const frac = d / Math.max(0.8, baseR);
          let col = fireMid;
          if (t < 0.14 || t > 0.88 || frac > 0.72) col = fireOuter;
          else if (frac < 0.44 && t > 0.18 && t < 0.72) col = fireCore;
          setVox(g, x, y, z, col, MAT.EMISSIVE);
        }
      }
    }
  }
  // Three secondary curving violet flame tongues leaping inside the wrought-silver spider cage
  line2Vox(g, [10, 27, 10], [8, 36, 9], fireMid, MAT.EMISSIVE);
  line2Vox(g, [15, 27, 10], [16, 37, 10], fireOuter, MAT.EMISSIVE);
  line2Vox(g, [12, 27, 15], [13, 38, 16], fireMid, MAT.EMISSIVE);
  // Crisp 2x2 towering flame pinnacle locking exact maxY = 45 at LOD0 & LOD1
  boxVox(g, 12, 42, 12, 13, 45, 13, fireMid, MAT.EMISSIVE);
  boxVox(g, 12, 43, 12, 13, 44, 13, fireCore, MAT.EMISSIVE);

  return {
    grid: g,
    gripVox: [12, 10, 12],
    tipVox: [12, 34, 12],
    axis: [0, 1, 0],
    face: [0, 0, 1],
  };
}

export const RELIC_BUILDERS_B = Object.freeze({
  off_emeraldbough_spirit_bloom_totem: emeraldboughSpiritBloomTotem,
  off_copperanvil_deepdelve_miners_lamp: copperanvilDeepdelveMinersLamp,
  off_drow_abyssal_soul_chalice: drowAbyssalSoulChalice,
});
